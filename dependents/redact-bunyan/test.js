'use strict';
const assert = require('assert');
const { serializer, serializers } = require('./index');
const core = require('@alfathir27/redact-intl');

const NIK = '3171054401230001';
let passed = 0;
const check = (name, fn) => { fn(); passed += 1; console.log(`ok ${passed} - ${name}`); };

check('masks object fields', () => {
  const s = serializer();
  const out = s({ nik: NIK, nama: 'Budi' });
  assert.strictEqual(out.nik, core.mask(NIK));
  assert.strictEqual(out.nama, 'Budi');
});

check('supports hash style', () => {
  const out = serializer({ style: 'hash' })({ nik: NIK });
  assert.strictEqual(out.nik, core.mask(NIK, { style: 'hash' }));
});

check('passes primitives and buffers through', () => {
  const s = serializer();
  for (const v of ['text', 42, null, undefined, Buffer.from('x')]) {
    assert.strictEqual(s(v), v);
  }
});

check('does not throw on circular objects', () => {
  const o = { nik: NIK };
  o.self = o;
  assert.ok(serializer()(o));
});

check('serializers() wraps an existing map', () => {
  const req = (r) => ({ url: r.url, nik: r.nik });
  const wrapped = serializers({ req });
  const out = wrapped.req({ url: '/users', nik: NIK });
  assert.strictEqual(out.url, '/users');
  assert.strictEqual(out.nik, core.mask(NIK));
});

check('serializers() tolerates a throwing serializer', () => {
  const wrapped = serializers({ bad: () => { throw new Error('nope'); }, plain: undefined });
  assert.ok(wrapped.bad({ nik: NIK }));
  assert.strictEqual(typeof wrapped.plain, 'function');
});

console.log(`\n${passed} assertions passed on node ${process.version}`);