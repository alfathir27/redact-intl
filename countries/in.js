'use strict';
// India — Aadhaar, 12 digits, Verhoeff check digit. Usually grouped 4-4-4.

const D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

function verhoeff(n) {
  let c = 0;
  const digits = [...n].reverse().map(Number);
  for (let i = 0; i < digits.length; i++) c = D[c][P[i % 8][digits[i]]];
  return c === 0;
}

module.exports = {
  code: 'in',
  name: 'India',
  patterns: [/(?<!\d)\d{4}\s?\d{4}\s?\d{4}(?!\d)/g],
  validate(value) {
    const n = String(value).replace(/\D/g, '');
    if (n.length !== 12) return { valid: false, reason: 'must be 12 digits' };
    if (n[0] === '0' || n[0] === '1') return { valid: false, reason: 'first digit must be 2-9' };
    if (/^(\d)\1{11}$/.test(n)) return { valid: false, reason: 'all digits identical' };
    if (!verhoeff(n)) return { valid: false, reason: 'Verhoeff checksum mismatch' };
    return { valid: true, meta: {} };
  },
  mask(value) {
    const n = String(value).replace(/\D/g, '');
    return `XXXX XXXX ${n.slice(-4)}`;
  },
};
