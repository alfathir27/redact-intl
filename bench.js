'use strict';
// bench.js — throughput check. Run: npm run bench
const { mask } = require('./index');

const line = Array.from({ length: 40 }, (_, i) =>
  `user${i} NIK 31710123019000${String(i).padStart(2, '0')} CPF 111.444.777-35 ` +
  `PESEL 44051401359 aadhaar 2345 6789 0124 email user${i}@example.co.id`,
).join('\n');

const text = line.repeat(150);
const started = process.hrtime.bigint();
const output = mask(text);
const ms = Number(process.hrtime.bigint() - started) / 1e6;
const kb = Buffer.byteLength(text) / 1024;

console.log(`input : ${kb.toFixed(0)} KB`);
console.log(`time  : ${ms.toFixed(1)} ms`);
console.log(`rate  : ${(kb / (ms / 1000)).toFixed(0)} KB/s`);
if (output === text) throw new Error('output identical to input — redaction failed');
