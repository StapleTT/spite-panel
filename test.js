// node test.js — checks the server-side message validation.
const assert = require('node:assert');
const { validate } = require('./server.js');
const u = c => ({ role: 'user', content: c }), a = c => ({ role: 'assistant', content: c });

assert.deepStrictEqual(validate({ messages: [u(' hi\nthere ')] }), [u('hi there')]);
assert.strictEqual(typeof validate({ messages: [] }), 'string');
assert.strictEqual(typeof validate({ messages: [a('x')] }), 'string');             // must start with user
assert.strictEqual(typeof validate({ messages: [u('a'), u('b'), u('c')] }), 'string'); // must alternate
assert.strictEqual(typeof validate({ messages: [u('a'), a('b')] }), 'string');     // must end with user
assert.strictEqual(typeof validate({ messages: [u('x'.repeat(501))] }), 'string');
const ten = Array.from({ length: 19 }, (_, i) => (i % 2 ? a('r') : u('m')));
assert.ok(Array.isArray(validate({ messages: ten })));                              // 10th message allowed
assert.strictEqual(typeof validate({ messages: [...ten, a('r'), u('m')] }), 'string'); // 11th rejected
console.log('ok');

// slur/threat counting (builds a slur-matching word from slurs.txt so no slur is spelled out here)
const fs = require('node:fs');
const { classify } = require('./stats.js');
const start = fs.readFileSync(__dirname + '/slurs.txt', 'utf8').split('\n').find(l => l.trim() && !l.startsWith('#')).trim().split(/\s+/)[1];
assert.deepStrictEqual(classify('nice haircut'), { slurs: 0, threat: false });
assert.deepStrictEqual(classify(`you ${start}x and another ${start.toUpperCase()}y`), { slurs: 2, threat: false });
assert.strictEqual(classify("i'll find you").threat, true);
assert.strictEqual(classify('you are done').threat, false); // regex wants "you're done"/"youre done"
assert.strictEqual(classify("you're done").threat, true);
console.log('ok classify');

// client IP behind a reverse proxy
const { clientIp } = require('./server.js');
const reqFrom = (peer, headers = {}) => ({ socket: { remoteAddress: peer }, headers });
assert.strictEqual(clientIp(reqFrom('127.0.0.1', { 'x-forwarded-for': '9.9.9.9, 1.2.3.4' })), '1.2.3.4'); // local nginx
assert.strictEqual(clientIp(reqFrom('::ffff:192.168.1.2', { 'x-real-ip': '1.2.3.4' })), '1.2.3.4');      // LAN proxy, X-Real-IP only
assert.strictEqual(clientIp(reqFrom('203.0.113.7', { 'x-forwarded-for': '1.2.3.4' })), '203.0.113.7');   // spoof from internet ignored
assert.strictEqual(clientIp(reqFrom('127.0.0.1')), '127.0.0.1');
console.log('ok clientIp');
