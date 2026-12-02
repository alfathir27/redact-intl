'use strict';
// bunyan serializer: mask identifiers in the fields you attach to a log record.
//
//   const bunyan = require('bunyan');
//   const { serializer, serializers } = require('@alfathir27/redact-bunyan');
//   const log = bunyan.createLogger({ name: 'app', serializers: serializers({ req: serializer() }) });

const { maskObject } = require('@alfathir27/redact-intl');

function serializer(options) {
  const opts = options || {};
  const style = opts.style || 'partial';
  return function redactSerializer(value) {
    if (!value || typeof value !== 'object') return value;
    if (Buffer.isBuffer(value) || ArrayBuffer.isView(value)) return value;
    try {
      return maskObject(value, { style });
    } catch (err) {
      return value;
    }
  };
}

// wrap an existing serializer map: every serializer becomes masking-aware
function serializers(map) {
  const out = {};
  for (const [key, fn] of Object.entries(map || {})) {
    const style = 'partial';
    out[key] = typeof fn === 'function'
      ? (value) => {
          let serialized;
          try {
            serialized = fn(value);
          } catch (err) {
            serialized = value;
          }
          if (!serialized || typeof serialized !== 'object') return serialized;
          try {
            return maskObject(serialized, { style });
          } catch (err) {
            return serialized;
          }
        }
      : serializer();
  }
  return out;
}

module.exports = { serializer, serializers };
module.exports.default = serializer;