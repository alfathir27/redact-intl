'use strict';
// Express middleware: wrap res.json so identifiers are masked before the body leaves the app.
//
//   app.use(require('@alfathir27/redact-express')());
//   app.use(require('@alfathir27/redact-express')({ routes: ['/api/token'] }));
//
// Masking happens at the response boundary, so a handler cannot forget it, and an error path
// that returns the same object is covered too.

const { maskObject } = require('@alfathir27/redact-intl');

function redactExpress(options) {
  const opts = options || {};
  const routes = Array.isArray(opts.routes) ? opts.routes : null;
  const style = opts.style || 'partial';

  return function redactMiddleware(req, res, next) {
    const path = req.path || req.url || '/';
    if (routes && !routes.some((prefix) => path.startsWith(prefix))) return next();

    const original = res.json.bind(res);
    res.json = function redactedJson(body) {
      let masked = body;
      try {
        masked = maskObject(body, { style });
      } catch (err) {
        // payload yang tidak bisa di-walk (stream, Buffer, circular) diteruskan apa adanya
        masked = body;
      }
      return original(masked);
    };
    return next();
  };
}

module.exports = redactExpress;
module.exports.default = redactExpress;
