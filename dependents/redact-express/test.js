'use strict';
// Real express app on an ephemeral port, real HTTP request, real NIK in the payload.

const assert = require('assert');
const http = require('http');
const express = require('express');
const redactExpress = require('./index');
const core = require('@alfathir27/redact-intl');

const NIK = '3171054401230001';
const masked = '3171********0001';
const emailMasked = core.mask('budi@example.com');

const app = express();
app.use(redactExpress());
app.get('/token', (req, res) => res.json({ user: { nik: NIK, email: 'budi@example.com' }, ok: true }));
app.get('/error', (req, res) => res.status(400).json({ error: 'bad request', nik: NIK }));

const scoped = express();
scoped.use(redactExpress({ routes: ['/api'] }));
scoped.get('/api/x', (req, res) => res.json({ nik: NIK }));
scoped.get('/open', (req, res) => res.json({ nik: NIK }));

const get = (port, path) =>
  new Promise((resolve, reject) => {
    http
      .get({ host: '127.0.0.1', port, path }, (res) => {
        let body = '';
        res.on('data', (c) => (body += c));
        res.on('end', () => resolve({ status: res.statusCode, json: JSON.parse(body) }));
      })
      .on('error', reject);
  });

(async () => {
  const s1 = app.listen(0);
  const p1 = s1.address().port;
  const token = await get(p1, '/token');
  assert.strictEqual(token.json.user.nik, masked, 'NIK di response harus termask');
  assert.strictEqual(token.json.user.email, emailMasked, 'email harus termask');
  assert.strictEqual(token.json.ok, true, 'field lain harus utuh');

  const err = await get(p1, '/error');
  assert.strictEqual(err.status, 400, 'status error tidak boleh berubah');
  assert.strictEqual(err.json.nik, masked, 'payload error ikut termask');
  s1.close();

  const s2 = scoped.listen(0);
  const p2 = s2.address().port;
  const inside = await get(p2, '/api/x');
  const outside = await get(p2, '/open');
  assert.strictEqual(inside.json.nik, masked, 'route terdaftar harus termask');
  assert.strictEqual(outside.json.nik, NIK, 'route lain harus dibiarkan');
  s2.close();

  console.log('redact-express: 6 assertions passed');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
