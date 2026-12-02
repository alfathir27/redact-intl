'use strict';
const assert = require('assert');
const layout = require('./index');
const core = require('@alfathir27/redact-intl');

const NIK = '3171054401230001';
let passed = 0;
const check = (name, fn) => { fn(); passed += 1; console.log(`ok ${passed} - ${name}`); };

const event = (data) => ({ startTime: Date.UTC(2026, 11, 2, 12, 0, 0), level: 20000, categoryName: 'user', data });

check('masks identifiers in string messages', () => {
  const out = layout()(event([`login NIK ${NIK}`]));
  assert.ok(out.includes(core.mask(NIK)), out);
  assert.ok(out.includes('[INFO]'), out);
  assert.ok(out.includes('user -'), out);
});

check('masks object data as json', () => {
  const out = layout()(event([{ nik: NIK, nama: 'Budi' }]));
  assert.ok(out.includes(core.mask(NIK)), out);
  assert.ok(out.includes('Budi'), out);
});

check('supports hash style', () => {
  const out = layout({ style: 'hash' })(event([`NIK ${NIK}`]));
  assert.ok(out.includes(core.mask(NIK, { style: 'hash' })), out);
});

check('renders Error without leaking identifiers in the message', () => {
  const out = layout()(event([new Error(`bad NIK ${NIK}`)]));
  assert.ok(out.includes('Error:'), out);
  assert.ok(!out.includes(NIK), out);
});

check('category can be dropped', () => {
  const out = layout({ category: false })(event(['hello']));
  assert.ok(!out.includes('user -'), out);
});

check('handles empty event data', () => {
  const out = layout()({ level: 30000, data: [] });
  assert.ok(out.includes('[WARN]'), out);
});

console.log(`\n${passed} assertions passed on node ${process.version}`);