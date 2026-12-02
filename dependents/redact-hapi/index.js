'use strict';
// hapi plugin: mask identifiers in response payloads at onPreResponse, before serialisation.
//
//   await server.register({ plugin: require('@alfathir27/redact-hapi'), options: { style: 'hash' } });
//
// Works with plain object responses (res.source). Boom errors pass through so status codes and
// error payloads stay intact.

const { maskObject } = require('@alfathir27/redact-intl');

const plugin = {
  name: 'redact-intl',
  version: '0.1.0',
  register(server, options) {
    const opts = options || {};
    const style = opts.style || 'partial';

    server.ext('onPreResponse', (request, h) => {
      const res = request.response;
      if (!res || typeof res !== 'object') return h.continue;
      if (res.isBoom || typeof res.source !== 'object' || res.source === null) return h.continue;
      try {
        res.source = maskObject(res.source, { style });
      } catch (err) {
        // circular or exotic payload: leave it alone rather than break the response
      }
      return h.continue;
    });
  }
};

module.exports = plugin;
module.exports.default = plugin;