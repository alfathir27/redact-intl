# @alfathir27/redact-bunyan

bunyan serializers that mask national identifiers, emails and phone numbers in the fields
you attach to a log record.

## Install

```bash
npm install @alfathir27/redact-bunyan
```

## Usage

```js
const bunyan = require('bunyan');
const { serializer, serializers } = require('@alfathir27/redact-bunyan');

const log = bunyan.createLogger({
  name: 'app',
  serializers: serializers({
    req: serializer({ style: 'hash' }),
    user: serializer(),
  }),
});

log.info({ user: { nik: '3171054401230001' } }, 'profile loaded');
// {"user":{"nik":"3171********0001"},...}
```

Wrap serializers you already have instead of replacing them:

```js
const log = bunyan.createLogger({
  name: 'app',
  serializers: serializers(bunyan.stdSerializers),   // err, req, res …
});
```

## API

| Export | Purpose |
| --- | --- |
| `serializer(opts?)` | returns a serializer that masks objects. `style`: `partial` (default) · `full` · `hash` |
| `serializers(map)` | takes an existing `{name: fn}` map and returns the same shape with masking applied after each original serializer runs |

## Behaviour

- Primitives, `null`, `undefined` and `Buffer` values are returned unchanged.
- A serializer that throws does not break logging: the raw value is returned.
- Circular objects do not throw.

## Related

- [`redact-intl`](https://www.npmjs.com/package/@alfathir27/redact-intl) — core rules
- `redact-pino`, `redact-winston`, `redact-cli`

## License

MIT