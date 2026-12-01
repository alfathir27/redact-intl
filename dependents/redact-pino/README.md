# @alfathir27/redact-pino

[pino](https://getpino.io) formatter that masks national identifiers, emails and phone numbers
before they reach the transport. Built on
[`@alfathir27/redact-intl`](https://www.npmjs.com/package/@alfathir27/redact-intl).

```js
const pino = require('pino');
const { redactPino, secure } = require('@alfathir27/redact-pino');

const log = secure(pino(redactPino({ level: 'info' })));
log.info({ user: { nik: '3171054401230001' } }, 'login');
// {"level":30,"time":...,"user":{"nik":"3171********0001"},"msg":"login"}

log.child({ tenant: { nik: '3171054401230001' } }).info('child');
// bindings lewat child() juga termask
```

## Kenapa butuh dua hook

`formatters.log` menangkap semua objek yang dikirim ke pemanggilan log dan diwarisi oleh child.
Bindings yang dikirim ke `child()` tidak melewati formatter itu di pino 9 — sudah diuji dan
gagal sebelum `secure()` ditambahkan. `secure()` membungkus `child` sehingga bindings dimask
sebelum digabung ke setiap record.

Existing formatters keep working:

```js
pino(redactPino({ formatters: { level: (label) => ({ level: label }) } }));
```

## API

| Export | Purpose |
|---|---|
| `redactPino(options)` | Returns pino options with `formatters.log` + `formatters.bindings` set |
| `secure(logger)` | Wraps `logger.child` so child bindings are masked too |
| `log(object)` / `bindings(object)` | The formatters themselves, for custom wiring |

## Behaviour

- Strings, numbers and nested objects are walked; arrays keep their order.
- Fields that are not recognisable as identifiers pass through untouched.
- The log message (`msg`) is never modified.

Runtime: Node 18+. Zero runtime dependencies beyond the core package.

## License

MIT
