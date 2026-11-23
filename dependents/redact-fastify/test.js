'use strict';
const assert = require('assert');
const plugin = require('./index.js');

const NIK = '3171054401230001';

let n = 0;
const t = (name, fn) => {
  fn();
  n++;
  console.log(`ok ${n} - ${name}`);
};

/** Minimal fastify stand-in: collects the hook and exposes what the plugin registered. */
function harness() {
  const app = {
    hooks: [],
    decorators: {},
    addHook(name, fn) {
      assert.strictEqual(name, 'onSend');
      this.hooks.push(fn);
    },
    decorate(name, fn) {
      this.decorators[name] = fn;
    },
  };
  let error = null;
  plugin(app, { routes: ['/token'], style: 'partial' }, (err) => (error = err));
  return { app, error, send: app.hooks[0] };
}

t('registers an onSend hook without error', () => {
  const { app, error } = harness();
  assert.strictEqual(error ?? null, null);
  assert.strictEqual(app.hooks.length, 1);
});

t('non listed route passes through untouched', () => {
  const { send } = harness();
  const payload = JSON.stringify({ nik: NIK });
  let out;
  send({ routerPath: '/health', url: '/health' }, { header() {} }, payload, (_e, p) => (out = p));
  assert.strictEqual(out, payload);
});

t('listed route masks the JSON payload', () => {
  const { send } = harness();
  let out;
  send({ routerPath: '/token', url: '/token' }, { header() {} }, JSON.stringify({ nik: NIK }), (_e, p) => (out = p));
  assert.strictEqual(JSON.parse(out).nik, '3171********0001');
});

t('plain text payload is masked', () => {
  const { send } = harness();
  let out;
  send({ routerPath: '/token', url: '/token' }, { header() {} }, `raw ${NIK}`, (_e, p) => (out = p));
  assert.strictEqual(out, 'raw 3171********0001');
});

t('query string is stripped when matching the route', () => {
  const { send } = harness();
  let out;
  send({ url: `/token?x=1` }, { header() {} }, JSON.stringify({ nik: NIK }), (_e, p) => (out = p));
  assert.strictEqual(JSON.parse(out).nik, '3171********0001');
});

t('content-type header is reset to json', () => {
  const { send } = harness();
  let header = null;
  send({ routerPath: '/token', url: '/token' }, { header: (k, v) => (header = [k, v]) }, '{"a":1}', (_e, p) => p);
  assert.deepStrictEqual(header, ['content-type', 'application/json; charset=utf-8']);
});

t('decorator redacts strings and objects', () => {
  const { app } = harness();
  assert.strictEqual(app.decorators.redact(`nik ${NIK}`), 'nik 3171********0001');
  assert.strictEqual(app.decorators.redact({ nik: NIK }).nik, '3171********0001');
});

t('missing routes option is an error', () => {
  let error = null;
  plugin({ decorate() {}, addHook() {} }, {}, (err) => (error = err));
  assert.ok(error instanceof Error);
});

t('unknown style is an error', () => {
  let error = null;
  plugin({ decorate() {}, addHook() {} }, { routes: ['/x'], style: 'blur' }, (err) => (error = err));
  assert.ok(error instanceof RangeError);
});

(async () => {
  let fastify;
  try {
    fastify = require('fastify');
  } catch {
    console.log('\n(fastify not installed, integration step skipped)');
  }
  if (fastify) {
    const app = fastify();
    await app.register(plugin, { routes: ['/token'] });
    app.get('/token', async () => ({ nik: NIK, nested: { cpf: '529.982.247-25' } }));
    app.get('/plain', async () => ({ nik: NIK }));
    await app.ready();
    const hit = await app.inject({ method: 'GET', url: '/token' });
    const plain = await app.inject({ method: 'GET', url: '/plain' });
    assert.strictEqual(JSON.parse(hit.body).nik, '3171********0001');
    assert.strictEqual(JSON.parse(hit.body).nested.cpf, '529.***.***-25');
    assert.strictEqual(JSON.parse(plain.body).nik, NIK);
    await app.close();
    n++;
    console.log(`ok ${n} - real fastify instance masks only the listed route`);
  }
  console.log(`\n${n} assertions passed`);
})();
