'use strict';
const assert = require('assert');
const redactKoa = require('./index');
const core = require('@alfathir27/redact-intl');

const NIK = '3171054401230001';
let passed = 0;
const check = (name, fn) => { fn(); passed += 1; console.log(`ok ${passed} - ${name}`); };

const makeCtx = (path, body) => ({ path, body });

check('masks identifiers in ctx.body after next()', async () => {
  const ctx = makeCtx('/api/users', { nik: NIK, nama: 'Budi' });
  await redactKoa()(ctx, async () => {});
  assert.strictEqual(ctx.body.nik, core.mask(NIK));
  assert.strictEqual(ctx.body.nama, 'Budi');
});

check('respects the paths allowlist', async () => {
  const inside = makeCtx('/api/users/1', { nik: NIK });
  const outside = makeCtx('/health', { nik: NIK });
  const mw = redactKoa({ paths: ['/api/users'] });
  await mw(inside, async () => {});
  await mw(outside, async () => {});
  assert.strictEqual(inside.body.nik, core.mask(NIK));
  assert.strictEqual(outside.body.nik, NIK);
});

check('supports hash style', async () => {
  const ctx = makeCtx('/x', { nik: NIK });
  await redactKoa({ style: 'hash' })(ctx, async () => {});
  assert.strictEqual(ctx.body.nik, core.mask(NIK, { style: 'hash' }));
});

check('leaves string, buffer and null bodies untouched', async () => {
  for (const body of ['plain text', Buffer.from('x'), null]) {
    const ctx = makeCtx('/x', body);
    await redactKoa()(ctx, async () => {});
    assert.strictEqual(ctx.body, body);
  }
});

check('does not throw on circular payloads', async () => {
  const ctx = { path: '/x', body: { nik: NIK } };
  ctx.body.self = ctx.body;
  await redactKoa()(ctx, async () => {});
  assert.ok(ctx.body, 'body still present');
});

check('propagates errors from downstream middleware', async () => {
  const ctx = makeCtx('/x', {});
  await assert.rejects(
    () => redactKoa()(ctx, async () => { throw new Error('boom'); }),
    /boom/
  );
});

(async () => {
  console.log(`\n${passed} assertions passed on node ${process.version}`);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});