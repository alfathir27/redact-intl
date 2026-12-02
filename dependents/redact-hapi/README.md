# @alfathir27/redact-hapi

hapi plugin that masks national identifiers, emails and phone numbers in response payloads
at the `onPreResponse` extension point — before serialisation, after every handler.

## Install

```bash
npm install @alfathir27/redact-hapi
```

## Usage

```js
const Hapi = require('@hapi/hapi');
const redactHapi = require('@alfathir27/redact-hapi');

const server = Hapi.server({ port: 3000 });
await server.register({ plugin: redactHapi, options: { style: 'hash' } });

server.route({
  method: 'GET', path: '/users',
  handler: () => ({ nik: '3171054401230001', nama: 'Budi' }),
});
// response: {"nik":"<id:6f1c2a0b>","nama":"Budi"}
```

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `style` | `'partial' \| 'full' \| 'hash'` | `'partial'` | Masking style, forwarded to `redact-intl` |

## Behaviour

- Hook runs on `onPreResponse`, so every route is covered without touching handlers.
- `Boom` errors pass through untouched — status codes and error payloads stay intact.
- String bodies, `null` sources and streams are skipped.
- Circular payloads do not throw.

## Related

- [`redact-intl`](https://www.npmjs.com/package/@alfathir27/redact-intl) — core rules
- `redact-express`, `redact-koa`, `redact-fastify`, `redact-pino`, `redact-winston`, `redact-cli`

## License

MIT