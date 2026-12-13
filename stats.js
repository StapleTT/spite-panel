// Site analytics: unique visitors, messages, and slurs/threats in the model's replies.
// Counts persist to data/stats.json. Visitors are stored only as keyed hashes of their IP, never raw IPs.
'use strict';
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const DIR = path.join(__dirname, 'data');
const FILE = path.join(DIR, 'stats.json');
const SECRET_FILE = path.join(DIR, 'secret');

// Same word lists as spite-4b's training code: slurs.txt (name -> word start) and select_winners.THREAT.
const SLURS = fs.readFileSync(path.join(__dirname, 'slurs.txt'), 'utf8').split('\n')
  .filter(l => l.trim() && !l.startsWith('#')).map(l => l.trim().split(/\s+/)[1]);
const SLUR_RX = new RegExp('\\b(?:' + SLURS.map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
const THREAT_RX = new RegExp(
  "\\b(kill|murder|stab|shoot|beat|hunt|find|choke|break) (you|u|ur|your)\\b|\\bkys\\b|kill (yourself|urself|ur self)" +
  "|hope (you|u) die|i know where (you|u) live|watch (your|ur) back|(you|u)'?re? (dead|done)\\b", 'i');

function classify(reply) {
  const slurs = (reply.match(SLUR_RX) || []).length;
  return { slurs, threat: THREAT_RX.test(reply) };
}

fs.mkdirSync(DIR, { recursive: true });
let secret;
try { secret = fs.readFileSync(SECRET_FILE, 'utf8').trim(); } catch {
  secret = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(SECRET_FILE, secret, { mode: 0o600 });
}

let s = { since: new Date().toISOString(), visitors: [], messages: 0, replies: 0, slurs: 0, slurReplies: 0, threatReplies: 0 };
try { s = { ...s, ...JSON.parse(fs.readFileSync(FILE, 'utf8')) }; } catch { /* first run */ }
// ponytail: exact set of visitor hashes, fine into the hundreds of thousands; swap for HyperLogLog beyond that.
const visitors = new Set(s.visitors);

let dirty = false;
function flush() {
  if (!dirty) return;
  dirty = false;
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify({ ...s, visitors: [...visitors] }));
  fs.renameSync(tmp, FILE); // atomic: a crash mid-write never corrupts stats.json
}
setInterval(flush, 10_000).unref();
for (const sig of ['SIGINT', 'SIGTERM']) process.once(sig, () => { flush(); process.exit(0); });

function visit(ip) {
  const h = crypto.createHmac('sha256', secret).update(String(ip)).digest('hex').slice(0, 16);
  if (!visitors.has(h)) { visitors.add(h); dirty = true; }
}

function message() { s.messages++; dirty = true; }

function reply(text) {
  if (!text.trim()) return;
  const c = classify(text);
  s.replies++;
  s.slurs += c.slurs;
  if (c.slurs) s.slurReplies++;
  if (c.threat) s.threatReplies++;
  dirty = true;
}

function summary() {
  const { since, messages, replies, slurs, slurReplies, threatReplies } = s;
  return { since, visitors: visitors.size, messages, replies, slurs, slurReplies, threatReplies };
}

module.exports = { visit, message, reply, summary, classify, flush };
