'use strict';
// Indonesia — NIK (Nomor Induk Kependudukan), 16 digits.
// Structure: 2 province + 2 regency + 2 district + 2 birth day (+40 for female) + 2 month + 2 year + 4 serial.

const PROVINCES = new Set([
  '11', '12', '13', '14', '15', '16', '17', '18', '19', '21',
  '31', '32', '33', '34', '35', '36',
  '51', '52', '53',
  '61', '62', '63', '64', '65',
  '71', '72', '73', '74', '75', '76',
  '81', '82',
  '91', '92', '93', '94',
]);

module.exports = {
  code: 'id',
  name: 'Indonesia',
  patterns: [/(?<![\d.])(\d{16})(?![\d.])/g],
  validate(value) {
    const n = String(value).replace(/\D/g, '');
    if (n.length !== 16) return { valid: false, reason: 'must be 16 digits' };
    const province = n.slice(0, 2);
    if (!PROVINCES.has(province)) return { valid: false, reason: `unknown province code ${province}` };
    let day = Number(n.slice(6, 8));
    const female = day > 40;
    if (female) day -= 40;
    if (day < 1 || day > 31) return { valid: false, reason: 'birth day outside 01-31' };
    const month = Number(n.slice(8, 10));
    if (month < 1 || month > 12) return { valid: false, reason: 'month outside 01-12' };
    if (Number(n.slice(12, 16)) === 0) return { valid: false, reason: 'serial 0000' };
    return { valid: true, meta: { sex: female ? 'F' : 'M', province } };
  },
  mask(value) {
    const n = String(value);
    return `${n.slice(0, 4)}${'*'.repeat(8)}${n.slice(12)}`;
  },
};
