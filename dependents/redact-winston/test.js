'use strict';
const assert = require('assert');
const format = require('./index.js');

const NIK = '3171054401230001';
const LEVEL = Symbol.for('level');
const MESSAGE = Symbol.for('message');

let n = 0;
const t = (name, fn) => {
  fn();
  n++;
  console.log(`ok ${n} - ${name}`);
};

t('message is masked', () => {
  const info = { message: `login ${NIK}`, [LEVEL]: 'info' };
  const out = format().transform(info);
  assert.strictEqual(out.message, 'login 3171********0001');
});

t('nested fields are masked', () => {
  const info = { message: 'x', user: { nik: NIK }, tags: [`cpf 529.982.247-25`] };
  const out = format().transform(info);
  assert.strictEqual(out.user.nik, '3171********0001');
  assert.strictEqual(out.tags[0], 'cpf 529.***.***-25');
});

t('level symbol survives', () => {
  const info = { message: 'x', [LEVEL]: 'warn' };
  assert.strictEqual(format().transform(info)[LEVEL], 'warn');
});

t('full style uses kind placeholders', () => {
  const out = format({ style: 'full' }).transform({ message: `nik ${NIK}` });
  assert.strictEqual(out.message, 'nik [id]');
});

t('country filter is honoured', () => {
  const out = format({ countries: ['id'] }).transform({ message: 'cpf 529.982.247-25' });
  assert.strictEqual(out.message, 'cpf 529.982.247-25');
});

t('message symbol built when timestamp present', () => {
  const out = format().transform({ message: `nik ${NIK}`, level: 'info', timestamp: '2026-12-01T00:00:00Z', [LEVEL]: 'info' });
  assert.ok(out[MESSAGE].startsWith('2026-12-01T00:00:00Z info nik 3171'));
});

t('unknown style throws', () => {
  assert.throws(() => format({ style: 'blur' }), RangeError);
});

t('numbers and booleans pass through', () => {
  const out = format().transform({ message: 'x', count: 3, ok: true });
  assert.strictEqual(out.count, 3);
  assert.strictEqual(out.ok, true);
});

console.log(`\n${n} assertions passed`);
