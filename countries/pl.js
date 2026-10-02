'use strict';
// Poland — PESEL, 11 digits. Weights 1,3,7,9,1,3,7,9,1,3 on the first ten, check = (10 - sum % 10) % 10.
// Digits 3-4 encode the century offset: +0 1900s, +20 2000s, +40 2100s, +60 2200s, +80 1800s.

const WEIGHTS = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3];

// raw month range -> [century, offset]
function century(rawMonth) {
  if (rawMonth >= 81 && rawMonth <= 92) return [1800, 80];
  if (rawMonth >= 1 && rawMonth <= 12) return [1900, 0];
  if (rawMonth >= 21 && rawMonth <= 32) return [2000, 20];
  if (rawMonth >= 41 && rawMonth <= 52) return [2100, 40];
  if (rawMonth >= 61 && rawMonth <= 72) return [2200, 60];
  return null;
}

module.exports = {
  code: 'pl',
  name: 'Poland',
  patterns: [/(?<!\d)\d{11}(?!\d)/g],
  validate(value) {
    const n = String(value).replace(/\D/g, '');
    if (n.length !== 11) return { valid: false, reason: 'must be 11 digits' };
    const d = [...n].map(Number);
    const sum = WEIGHTS.reduce((acc, w, i) => acc + w * d[i], 0);
    if ((10 - (sum % 10)) % 10 !== d[10]) return { valid: false, reason: 'checksum mismatch' };
    const rawMonth = d[2] * 10 + d[3];
    const shift = century(rawMonth);
    if (!shift) return { valid: false, reason: 'month offset not recognised' };
    const [centuryBase, offset] = shift;
    const year = centuryBase + d[0] * 10 + d[1];
    const month = rawMonth - offset;
    const day = d[4] * 10 + d[5];
    if (day < 1 || day > 31) return { valid: false, reason: 'day outside 01-31' };
    if (month < 1 || month > 12) return { valid: false, reason: 'month outside 01-12' };
    return {
      valid: true,
      meta: {
        sex: d[9] % 2 === 0 ? 'F' : 'M',
        born: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      },
    };
  },
  mask(value) {
    const n = String(value);
    return `${n.slice(0, 2)}${'*'.repeat(6)}${n.slice(-3)}`;
  },
};
