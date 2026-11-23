'use strict';
// Winston format: redacts the message and every string field of the info object.
//
//   logger.info('login NIK 3171054401230001', { user: { nik: '3171054401230001' } })
//   -> message and fields both come out masked.
//
// The format is a plain object with `transform`, so it works without winston present.

const { mask, maskObject } = require('@alfathir27/redact-intl');

const LEVEL = Symbol.for('level');
const MESSAGE = Symbol.for('message');

const STYLES = ['partial', 'full', 'hash'];

function redactFormat(opts = {}) {
  const style = opts.style || 'partial';
  if (!STYLES.includes(style)) throw new RangeError(`unknown style: ${style}`);
  const activeCountries = opts.countries;

  const clean = (text) => mask(text, { style, countries: activeCountries });

  return {
    name: 'redact',
    transform(info) {
      const out = maskObject(info, { style, countries: activeCountries });
      if (info.message) out.message = clean(String(info.message));
      if (info[LEVEL]) out[LEVEL] = info[LEVEL];
      const parts = [info.timestamp, info.level, out.message].filter(Boolean);
      if (info.timestamp) out[MESSAGE] = parts.join(' ');
      return out;
    },
  };
}

module.exports = redactFormat;
module.exports.default = redactFormat;
module.exports.redactFormat = redactFormat;
