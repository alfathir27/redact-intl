# @alfathir27/redact-log4js

log4js layout that masks national identifiers, emails and phone numbers in log output.

## Install

```bash
npm install @alfathir27/redact-log4js
```

## Usage

```js
const log4js = require('log4js');
const redactLayout = require('@alfathir27/redact-log4js');

log4js.configure({
  appenders: {
    out: { type: 'stdout', layout: { type: redactLayout, style: 'partial' } },
  },
  categories: { default: { appenders: ['out'], level: 'info' } },
});

const log = log4js.getLogger('user');
log.info(`login NIK 3171054401230001`);
// [2026-12-02T12:00:00.000Z] [INFO] user - login NIK 3171********0001
```

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `style` | `'partial' \| 'full' \| 'hash'` | `'partial'` | Masking style, forwarded to `redact-intl` |
| `category` | `boolean` | `true` | Include `categoryName -` in the rendered line |

## Behaviour

- String arguments are masked before joining.
- Object arguments are masked recursively and serialised as JSON.
- `Error` arguments render as `Name: message`; any identifier inside the message is masked.
- Output shape: `[ISO timestamp] [LEVEL] category - message`.

## Related

- [`redact-intl`](https://www.npmjs.com/package/@alfathir27/redact-intl) — core rules
- `redact-pino`, `redact-winston`, `redact-bunyan`, `redact-cli`

## License

MIT