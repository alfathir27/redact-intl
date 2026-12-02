# @alfathir27/redact-koa

Koa middleware that masks national identifiers, emails and phone numbers in `ctx.body`
before the response leaves the app.

## Install

```bash
npm install @alfathir27/redact-koa
```

## Usage

```js
const Koa = require('koa');
const redactKoa = require('@alfathir27/redact-koa');

const app = new Koa();
app.use(redactKoa());

app.use(async (ctx) => {
  ctx.body = { nik: '3171054401230001', nama: 'Budi' };
});
// response: {"nik":"3171********0001","nama":"Budi"}
```

Restrict to specific path prefixes and pick a style:

```js
app.use(redactKoa({ paths: ['/api/users'], style: 'hash' }));
```

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `paths` | `string[]` | all paths | Only mask responses whose `ctx.path` starts with one of these prefixes |
| `style` | `'partial' \| 'full' \| 'hash'` | `'partial'` | Masking style, forwarded to `redact-intl` |

## Behaviour

- Runs after `await next()`, so handlers cannot forget it and error paths returning the same object are covered.
- Non-object bodies (string, `Buffer`, `null`, stream) pass through untouched.
- Circular payloads do not throw; the body is left as-is.
- Errors thrown downstream propagate normally.

## Supported identifiers

NIK (Indonesia), CPF (Brazil), Aadhaar (India), PESEL (Poland) — see
[`redact-intl`](https://www.npmjs.com/package/@alfathir27/redact-intl) for the rule contract.

## License

MIT