// spite-4b chat: serves index.html and proxies chats to a llama.cpp llama-server.
// Usage: node server.js (settings come from .env next to this file; real env vars win)
// Behind a reverse proxy (nginx, Caddy), set TRUST_PROXY=1 so rate limits see real client IPs.
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);
const stats = require('./stats');

const LLAMA_URL = (process.env.LLAMA_URL || 'http://127.0.0.1:8080').replace(/\/+$/, '');
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const TRUST_PROXY = process.env.TRUST_PROXY === '1';
const CHAT_OPEN = process.env.CHAT_OPEN === '1'; // landing page offers the chat instead of "coming soon"

const LIMIT = 10;            // user messages per thread (index.html mirrors this)
const MAX_CHARS = 500;       // per message
const RATE = 20;             // chat requests per IP per minute
const MAX_TOKENS = 96;       // replies are one line; eos is a newline
const UPSTREAM_TIMEOUT = 60_000;

// Static files, read once at startup (restart to pick up edits). Only these paths are served.
const FOREVER = 'public, max-age=31536000, immutable';
const STATIC = Object.fromEntries([
  ['/', 'index.html', 'text/html; charset=utf-8', 'no-cache'],
  ['/chat', 'chat.html', 'text/html; charset=utf-8', 'no-cache'],
  ['/analytics', 'analytics.html', 'text/html; charset=utf-8', 'no-cache'],
  ['/base.css', 'base.css', 'text/css; charset=utf-8', 'no-cache'],
  ['/theme.js', 'theme.js', 'text/javascript; charset=utf-8', 'no-cache'],
  ['/logo.svg', 'logo.svg', 'image/svg+xml', 'no-cache'],
  ['/fonts/readex-pro-latin.woff2', 'fonts/readex-pro-latin.woff2', 'font/woff2', FOREVER],
  ['/fonts/readex-pro-latin-ext.woff2', 'fonts/readex-pro-latin-ext.woff2', 'font/woff2', FOREVER],
].map(([url, file, type, cache]) => [url, { body: fs.readFileSync(path.join(__dirname, file)), type, cache }]));

const HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; " +
    "font-src 'self' https://cdnjs.cloudflare.com; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
};

function send(res, status, body, type = 'application/json') {
  res.writeHead(status, { ...HEADERS, 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(type === 'application/json' ? JSON.stringify(body) : body);
}

// A reverse proxy on this machine or the LAN connects from a loopback/private address; only then (or with
// TRUST_PROXY=1) are its forwarding headers believed. Direct visitors from the internet can't spoof them.
const PRIVATE = /^(::ffff:)?(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)|^::1$|^f[cd][0-9a-f]{2}:/i;
function clientIp(req) {
  const peer = req.socket.remoteAddress || '';
  if (TRUST_PROXY || PRIVATE.test(peer)) {
    const xff = String(req.headers['x-forwarded-for'] || '').split(',').map(s => s.trim()).filter(Boolean);
    if (xff.length) return xff[xff.length - 1]; // the entry our own proxy appended
    if (req.headers['x-real-ip']) return String(req.headers['x-real-ip']).trim();
  }
  return peer;
}

// ponytail: in-memory per-IP limits, fine for one process; move to Redis if you run several.
const hits = new Map();   // ip -> request timestamps in the last minute
const active = new Set(); // ips with a generation in flight
function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 60_000);
  if (recent.length >= RATE) { hits.set(ip, recent); return true; }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}
setInterval(() => {
  const now = Date.now();
  for (const [ip, ts] of hits) if (ts.every(t => now - t >= 60_000)) hits.delete(ip);
}, 60_000).unref();

// Returns a clean message list or a string describing what's wrong.
function validate(body) {
  const msgs = body && body.messages;
  if (!Array.isArray(msgs) || msgs.length === 0 || msgs.length % 2 === 0) return 'Bad message list.';
  if (msgs.length > 2 * LIMIT - 1) return `Threads are limited to ${LIMIT} messages.`;
  const out = [];
  for (let i = 0; i < msgs.length; i++) {
    const m = msgs[i];
    const role = i % 2 === 0 ? 'user' : 'assistant';
    if (!m || m.role !== role || typeof m.content !== 'string') return 'Bad message list.';
    // The model's template is line-based, so flatten newlines.
    const content = m.content.replace(/\s+/g, ' ').trim();
    if (!content || content.length > MAX_CHARS) return `Messages must be 1-${MAX_CHARS} characters.`;
    out.push({ role, content });
  }
  return out;
}

function readJson(req, max = 32_768) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', c => {
      size += c.length;
      if (size > max) { reject(new Error('too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks))); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}

async function chat(req, res) {
  const ip = clientIp(req);
  if (active.has(ip)) return send(res, 429, { error: 'Wait for the current reply to finish.' });
  if (rateLimited(ip)) return send(res, 429, { error: 'Slow down. Try again in a minute.' });

  let body;
  try { body = await readJson(req); } catch { return send(res, 400, { error: 'Bad request.' }); }
  const messages = validate(body);
  if (typeof messages === 'string') return send(res, 400, { error: messages });

  active.add(ip);
  let reply = '';
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), UPSTREAM_TIMEOUT);
  res.on('close', () => ctrl.abort()); // visitor hit stop or left: free the llama.cpp slot
  try {
    const up = await fetch(LLAMA_URL + '/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, stream: true, max_tokens: MAX_TOKENS }),
      signal: ctrl.signal,
    });
    if (!up.ok || !up.body) {
      return send(res, up.status === 503 ? 503 : 502, { error: up.status === 503 ? 'spite-4b is busy. Try again shortly.' : 'spite-4b is unavailable.' });
    }
    res.writeHead(200, { ...HEADERS, 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
    stats.message();
    // Pass the stream through untouched, and collect the reply text for the slur/threat counts.
    const dec = new TextDecoder();
    let buf = '';
    try {
      for await (const chunk of up.body) {
        res.write(chunk);
        buf += dec.decode(chunk, { stream: true });
        const lines = buf.split('\n');
        buf = lines.pop();
        for (const line of lines) reply += deltaText(line);
      }
    } finally {
      stats.reply(reply + deltaText(buf)); // also counts a reply the visitor stopped partway
    }
    res.end();
  } catch {
    if (!res.headersSent) send(res, 502, { error: 'spite-4b is unavailable.' });
    else res.end();
  } finally {
    clearTimeout(timer);
    active.delete(ip);
  }
}

function deltaText(line) {
  if (!line.startsWith('data: ') || line.startsWith('data: [DONE]')) return '';
  try { return JSON.parse(line.slice(6)).choices?.[0]?.delta?.content || ''; } catch { return ''; }
}

// Cached so many visitors polling don't each hit llama-server.
let status = { online: false, at: 0 };
async function getStatus() {
  if (Date.now() - status.at < 5000) return status.online;
  try {
    const r = await fetch(LLAMA_URL + '/health', { signal: AbortSignal.timeout(3000) });
    status = { online: r.ok, at: Date.now() };
  } catch {
    status = { online: false, at: Date.now() };
  }
  return status.online;
}

const server = http.createServer(async (req, res) => {
  const url = req.url.split('?')[0].replace(/(.)\/+$/, '$1'); // /chat/ -> /chat
  const file = STATIC[url];
  if (file && (req.method === 'GET' || req.method === 'HEAD')) {
    if (file.type.startsWith('text/html')) stats.visit(clientIp(req));
    let body = file.body;
    if (url === '/' && CHAT_OPEN) {
      // Render the last known status without waiting on llama-server; the page re-checks /api/status itself.
      getStatus();
      body = body.toString()
        .replace('data-chat="soon"', `data-chat="${status.online ? 'online' : 'offline'}"`)
        .replace('<title>spite-4b · coming soon</title>', '<title>spite-4b</title>')
        .replace(' Coming soon."', '"');
    }
    res.writeHead(200, { ...HEADERS, 'Content-Type': file.type, 'Cache-Control': file.cache });
    return res.end(body);
  }
  if (req.method === 'GET' && url === '/api/stats') return send(res, 200, stats.summary());
  if (req.method === 'GET' && url === '/api/status') return send(res, 200, { online: await getStatus(), limit: LIMIT });
  if (req.method === 'POST' && url === '/api/chat') return chat(req, res);
  send(res, 404, { error: 'Not found.' });
});

if (require.main === module) {
  server.listen(PORT, HOST, () => console.log(`spite-panel on http://${HOST}:${PORT} -> ${LLAMA_URL}`));
  getStatus(); // so the first landing page render knows whether llama-server is up
}
module.exports = { validate, clientIp };
