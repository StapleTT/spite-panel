# spite-panel

Website for [spite-9b](https://github.com/StapleTT/spite). `server.js` serves a landing page at `/` (`index.html`),
the chat at `/chat` (`chat.html`), and proxies chats to a llama.cpp
`llama-server`. Shared styles and the theme toggle live in `base.css` and `theme.js`. Files are read once
at startup, so restart the server after editing them. It has no dependencies and needs Node 20.12 or newer (for `.env` loading).

```bash
node server.js # reads .env next to it
node test.js   # validation checks
```

Settings go in `.env` (real environment variables override it). Start from the template with `cp .env.example .env`:

```ini
LLAMA_URL=http://10.0.0.5:8080
PORT=3000
```

| Variable      | Default                 | Notes                                                       |
|---------------|-------------------------|-------------------------------------------------------------|
| `LLAMA_URL`   | `http://127.0.0.1:8080` | Address of the llama-server running the spite-9b GGUF      |
| `PORT`        | `3000`                  |                                                             |
| `HOST`        | `0.0.0.0`               |                                                             |
| `CHAT_OPEN`   | unset                   | `1` puts a "Chat now" button on the landing page (or "spite-9b is offline" while llama-server is down); unset shows "Coming soon" with no link to `/chat`. `/chat` itself is reachable either way |
| `TRUST_PROXY` | unset                   | Proxies on this machine or the LAN are trusted automatically; set to `1` for a proxy on another public host |

The GGUF carries its own chat template and sampling defaults, so start llama-server plainly. Use
`--parallel N` to serve several visitors at once, and don't expose llama-server itself to the internet:

```bash
llama-server -m spite-9b.gguf -ngl 99 --host 127.0.0.1 --port 8080 --parallel 4
```

Server-side limits: 10 visitor messages per thread, 500 characters per message, 20 chats per IP per
minute, one reply in flight per IP. Chat history stays in each visitor's browser.

Behind nginx, turn off buffering for `/api/chat` so replies stream (the server also sends
`X-Accel-Buffering: no`):

```nginx
location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_buffering off;
}
```

The Readex Pro font is self-hosted from `fonts/` (SIL Open Font License, see `fonts/OFL.txt`).

## Analytics

`/analytics` is a public, read-only page backed by `/api/stats`. The server counts unique visitors (page
views of `/`, `/chat` and `/analytics`, by IP), messages sent, replies, and slurs and threats in the
model's replies. Slurs use `slurs.txt` and threats the same regex as spite's `select_winners.py`, so
both are keyword-match estimates.

Counts are saved to `data/stats.json` every 10 seconds and on shutdown. Visitor IPs are never stored:
only a keyed hash, with the key in `data/secret`. Delete `data/` to reset the counts.
