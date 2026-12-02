'use strict';
// Koa middleware: mask identifiers in ctx.body after the downstream handler runs.
//
//   app.use(require('@alfathir27/redact-koa')());
//   app.use(require('@alfathir27/redact-koa')({ paths: ['/api/users'], style: 'hash' }));
//
// Koa lets middleware mutate the response object directly, so masking happens once at the
// boundary instead of in every handler. Non-object bodies (string, Buffer, stream) pass through.

const { maskObject } = require('@alfathir27/redact-intl');

function redactKoa(options) {
  const opts = options || {};
  const paths = Array.isArray(opts.paths) ? opts.paths : null;
  const style = opts.style || 'partial';

  return async function redactMiddleware(ctx, next) {
    await next();
    if (paths && !paths.some((prefix) => String(ctx.path || '').startsWith(prefix))) return;
    const body = ctx.body;
    if (!body || typeof body !== 'object') return;
    // Buffer, typed arrays and streams are not JSON payloads: masking would destroy them
    if (Buffer.isBuffer(body) || ArrayBuffer.isView(body) || typeof body.pipe === 'function') return;
    try {
      ctx.body = maskObject(body, { style });
    } catch (err) {
      // circular reference, stream or class instance: leave the payload untouched
    }
  };
}

module.exports = redactKoa;
module.exports.default = redactKoa;