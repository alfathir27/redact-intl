'use strict';
// Brazil — CPF, 11 digits, modulo-11 double check digit. Usually written 000.000.000-00.

function checkDigit(head, weights) {
  const sum = head.reduce((acc, c, i) => acc + Number(c) * weights[i], 0);
  const rest = sum % 11;
  return rest < 2 ? 0 : 11 - rest;
}

module.exports = {
  code: 'br',
  name: 'Brazil',
  patterns: [/(?<!\d)\d{3}\.?\d{3}\.?\d{3}-?\d{2}(?!\d)/g],
  validate(value) {
    const n = String(value).replace(/\D/g, '');
    if (n.length !== 11) return { valid: false, reason: 'must be 11 digits' };
    if (/^(\d)\1{10}$/.test(n)) return { valid: false, reason: 'all digits identical' };
    const d = [...n];
    const first = checkDigit(d.slice(0, 9), [10, 9, 8, 7, 6, 5, 4, 3, 2]);
    const second = checkDigit(d.slice(0, 10), [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
    if (Number(d[9]) !== first || Number(d[10]) !== second) return { valid: false, reason: 'checksum mismatch' };
    return { valid: true, meta: { region: `fiscal-${d[8]}` } };
  },
  mask(value) {
    const n = String(value).replace(/\D/g, '');
    return `${n.slice(0, 3)}.***.***-${n.slice(-2)}`;
  },
};
