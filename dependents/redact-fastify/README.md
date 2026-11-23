# @alfathir27/redact-fastify

Fastify plugin that redacts national identifiers, emails and phone numbers from the
outbound payload of **selected** routes. Built on
[`@alfathir27/redact-intl`](https://www.npmjs.com/package/@alfathir27/redact-intl).

Use it for endpoints that hand out single-use values — a token response, a debug dump, an
export preview — where the caller should not receive live identifiers, while the rest of
the JSON API keeps returning exact values.

## Install

```bash
npm install @alfathir27/redact-fastify
```

## Use

```js
const fastify = require('fastify')();

await fastify.register(require('@alfathir27/redact-fastify'), {
  routes: ['/token', '/debug/dump'],
  style: 'partial',
});

fastify.get('/token', async () => ({ nik: '3171054401230001' }));
// -> { "nik": "3171********0001" }

fastify.get('/plain', async () => ({ nik: '3171054401230001' }));
// -> { "nik": "3171054401230001" }
```

The plugin also decorates the instance with `fastify.redact`, which masks a string or walks
an object:

```js
fastify.redact('nik 3171054401230001');          // 'nik 3171********0001'
fastify.redact({ nik: '3171054401230001' });     // { nik: '3171********0001' }
```

## Options

| option | required | meaning |
|---|---|---|
| `routes` | yes | route paths to redact, matched on the route pattern without query string |
| `style` | no | `partial` (default), `full`, `hash` |
| `countries` | no | country codes to keep active, e.g. `['id','br']` |

## Behaviour

- Only `onSend` on the listed routes: request bodies, status codes and headers are untouched
  apart from `content-type` being reset to JSON when the payload was JSON.
- Text payloads are masked as text. Invalid JSON is treated as text, never thrown away.
- Registration fails loudly when `routes` is empty or `style` is unknown, so a typo cannot
  silently disable redaction.

## Countries

`id` (NIK), `br` (CPF), `in` (Aadhaar), `pl` (PESEL), plus emails and phone numbers.

## License

MIT
