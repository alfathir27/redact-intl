'use strict';
// Fastify plugin: redacts the outbound payload of every marked route before it is sent.
//
//   await app.register(require('@alfathir27/redact-fastify'), { routes: ['/token'] })
//
// Only routes listed in `routes` are touched, so JSON APIs that must stay intact keep
// working while debug or single-use endpoints hand out masked values instead.
//
// Wrapped in fastify-plugin: without it the onSend hook stays encapsulated inside the
// plugin scope and never fires on routes registered by the caller.

const fp = require('fastify-plugin');
const { mask, maskObject } = require('@alfathir27/redact-intl');

const STYLES = ['partial', 'full', 'hash'];

function parseBody(payload) {
  if (typeof payload !== 'string') return { kind: 'json', value: payload };
  try {
    return { kind: 'json', value: JSON.parse(payload) };
  } catch {
    return { kind: 'text', value: payload };
  }
}

function routeOf(request) {
  if (request.routeOptions && request.routeOptions.url) return request.routeOptions.url;
  if (request.routerPath) return request.routerPath;
  return String(request.url || '').split('?')[0];
}

function plugin(fastify, opts = {}, done) {
  const style = opts.style || 'partial';
  if (!STYLES.includes(style)) return done(new RangeError(`unknown style: ${style}`));
  const routes = Array.isArray(opts.routes) ? opts.routes : [];
  const countries = opts.countries;
  if (routes.length === 0) return done(new Error('redact-fastify needs at least one route in opts.routes'));

  const clean = (value) => maskObject(value, { style, countries });

  fastify.decorate('redact', (value) =>
    typeof value === 'string' ? mask(value, { style, countries }) : clean(value)
  );

  fastify.addHook('onSend', (request, reply, payload, next) => {
    if (!routes.includes(routeOf(request))) return next(null, payload);

    const parsed = parseBody(payload);
    if (parsed.kind === 'text') return next(null, mask(parsed.value, { style, countries }));

    reply.header('content-type', 'application/json; charset=utf-8');
    return next(null, JSON.stringify(clean(parsed.value)));
  });

  done();
}

module.exports = fp(plugin, { fastify: '>=4', name: 'redact-fastify' });
module.exports.default = module.exports;
