'use strict';
// pino formatter + child-binding guard for national identifiers, emails and phone numbers.
//
//   const pino = require('pino');
//   const { redactPino, secure } = require('@alfathir27/redact-pino');
//   const log = secure(pino(redactPino({ level: 'info' })));
//
// Two surfaces need covering, and pino treats them differently:
//   - `formatters.log` catches everything passed to a log call (and is inherited by children);
//   - bindings passed to `child()` never pass through that formatter in pino 9, so `secure()`
//     wraps `child` and masks the bindings before they are merged into every record.

const { maskObject } = require('@alfathir27/redact-intl');

const log = (object) => maskObject(object);
const bindings = (object) => maskObject(object);

function redactPino(options) {
  const base = options || {};
  const formatters = Object.assign({}, base.formatters, { log, bindings });
  return Object.assign({}, base, { formatters });
}

function secure(logger) {
  if (!logger || typeof logger.child !== 'function') return logger;
  const originalChild = logger.child.bind(logger);
  logger.child = function maskedChild(childBindings, childOptions) {
    return secure(originalChild(maskObject(childBindings || {}), childOptions));
  };
  return logger;
}

module.exports = { log, bindings, redactPino, secure };
module.exports.default = redactPino;
