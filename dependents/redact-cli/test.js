'use strict';
const assert = require('assert');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { redact, countries } = require('./index.js');

const NIK = '3171054401230001';
let n = 0;
const t = (name, fn) => {
  fn();
  n++;
  console.log(`ok ${n} - ${name}`);
};

t('partial mask keeps four and four', () => {
  assert.strictEqual(redact(`NIK ${NIK}`), 'NIK 3171********0001');
});

t('full style replaces with kind', () => {
  assert.strictEqual(redact(`NIK ${NIK}`, { style: 'full' }), 'NIK [id]');
});

t('hash style is stable', () => {
  assert.strictEqual(redact(`NIK ${NIK}`, { style: 'hash' }), redact(`NIK ${NIK}`, { style: 'hash' }));
});

t('country filter drops other rules', () => {
  assert.strictEqual(redact('529.982.247-25', { countries: ['id'] }), '529.982.247-25');
});

t('four countries are exposed', () => {
  assert.deepStrictEqual(countries().map((c) => c.code), ['br', 'id', 'in', 'pl']);
});

t('binary redacts a file', () => {
  const file = path.join(os.tmpdir(), `redact-cli-${process.pid}.txt`);
  fs.writeFileSync(file, `NIK ${NIK}`);
  const out = execFileSync(process.execPath, [path.join(__dirname, 'bin.js'), '-c', 'id', file], { encoding: 'utf8' });
  assert.strictEqual(out, 'NIK 3171********0001');
  fs.unlinkSync(file);
});

t('binary lists countries', () => {
  const out = execFileSync(process.execPath, [path.join(__dirname, 'bin.js'), '--list'], { encoding: 'utf8' });
  assert.ok(out.includes('Indonesia'));
});

console.log(`\n${n} assertions passed`);
