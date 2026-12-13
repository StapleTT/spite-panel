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
