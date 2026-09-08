'use strict';
/**
 * Country contract.
 *
 * Every country module exports:
 *   code      ISO 3166-1 alpha-2, lowercase
 *   name      English display name
 *   patterns  array of global RegExp, always bounded by (?<!\d) and (?!\d)
 *   validate  (value) => { valid: boolean, reason?: string, meta?: object }
 *   mask      (value) => string, partial masking that keeps the type recognisable
 *
 * Checksums come first. `validate()` must be cheap and offline: no network,
 * no national registry lookup.
 */
module.exports = {
  code: 'xx',
  name: 'Exampleland',
  patterns: [/(?<!\d)\d{10}(?!\d)/g],
  validate(value) {
    const n = String(value).replace(/\D/g, '');
    if (n.length !== 10) return { valid: false, reason: 'must be 10 digits' };
    const sum = [...n].reduce((acc, c, i) => acc + Number(c) * (i + 1), 0);
    if (sum % 11 !== 0) return { valid: false, reason: 'checksum mismatch' };
    return { valid: true, meta: {} };
  },
  mask(value) {
    return `${value.slice(0, 3)}${'*'.repeat(4)}${value.slice(-3)}`;
  },
};
