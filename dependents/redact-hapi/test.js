'use strict';
const assert = require('assert');
const plugin = require('./index');
const core = require('@alfathir27/redact-intl');

const NIK = '3171054401230001';
let passed = 0;
const check = (name, fn) => { fn(); passed += 1; console.log(`ok ${passed} - ${name}`); };

// minimal fake server that captures the extension handler
const makeServer = () => {
  const box = {};
  return {
    box,
    ext(name, handler) { box[name] = handler; },
  };
};

const fakeRequest = (response) => ({ response });
const h = { continue: Symbol('continue') };

check('registers onPreResponse', () => {
  const s = makeServer();
  plugin.register(s, {});
  assert.strictEqual(typeof s.box.onPreResponse, 'function');
  assert.strictEqual(plugin.name, 'redact-intl');
});

check('masks plain object payloads', () => {
  const s = makeServer();
  plugin.register(s, {});
  const res = { source: { nik: NIK, nama: 'Budi' } };
  const out = s.box.onPreResponse(fakeRequest(res), h);
  assert.strictEqual(out, h.continue);
  assert.strictEqual(res.source.nik, core.mask(NIK));
  assert.strictEqual(res.source.nama, 'Budi');
});

check('supports hash style', () => {
  const s = makeServer();
  plugin.register(s, { style: 'hash' });
  const res = { source: { nik: NIK } };
  s.box.onPreResponse(fakeRequest(res), h);
  assert.strictEqual(res.source.nik, core.mask(NIK, { style: 'hash' }));
});

check('leaves Boom errors untouched', () => {
  const s = makeServer();
  plugin.register(s, {});
  const res = { isBoom: true, output: { payload: { nik: NIK } }, source: null };
  s.box.onPreResponse(fakeRequest(res), h);
  assert.strictEqual(res.source, null);
  assert.strictEqual(res.output.payload.nik, NIK);
});

check('ignores string and stream responses', () => {
  const s = makeServer();
  plugin.register(s, {});
  for (const r of [{ source: 'text' }, { source: null }, null]) {
    assert.strictEqual(s.box.onPreResponse(fakeRequest(r), h), h.continue);
  }
});

console.log(`\n${passed} assertions passed on node ${process.version}`);