'use strict';
// Real pino instance, real stream, real NIK in the payload. If the formatter were a no-op
// the assertion below would see the raw number and fail.

const assert = require('assert');
const pino = require('pino');
const { redactPino, secure, log } = require('./index');
const core = require('@alfathir27/redact-intl');

const NIK = '3171054401230001';
const masked = '3171********0001';
const emailMasked = core.mask('budi@example.com');
const lines = [];
const stream = { write: (line) => lines.push(line) };

const logger = secure(pino(redactPino({ level: 'info' }), stream));
logger.info({ user: { nik: NIK, email: 'budi@example.com' } }, 'login attempt');

const out = JSON.parse(lines[0]);
assert.strictEqual(out.user.nik, masked, 'NIK harus termask di payload pino');
assert.strictEqual(out.user.email, emailMasked, 'email harus termask');
assert.strictEqual(out.msg, 'login attempt', 'pesan tidak boleh berubah');

// bindings lewat child() juga harus kena
lines.length = 0;
logger.child({ tenant: { nik: NIK } }).info('child call');
const child = JSON.parse(lines[0]);
assert.strictEqual(child.tenant.nik, masked, 'binding child harus termask');

// formatter langsung, tanpa pino
assert.strictEqual(log({ nik: NIK }).nik, masked);
assert.strictEqual(typeof redactPino().formatters.log, 'function');
assert.strictEqual(typeof secure({ child: () => ({}) }).child, 'function');

console.log('redact-pino: 6 assertions passed');
