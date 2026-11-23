# @alfathir27/redact-winston

A [winston](https://github.com/winstonjs/winston) format that redacts national identifiers,
emails and phone numbers from the log message and from every string field of the entry.
Built on [`@alfathir27/redact-intl`](https://www.npmjs.com/package/@alfathir27/redact-intl).

## Install

```bash
npm install @alfathir27/redact-winston winston
```

## Use

```js
const winston = require('winston');
const redact = require('@alfathir27/redact-winston');

const logger = winston.createLogger({
  format: winston.format.combine(redact(), winston.format.json()),
  transports: [new winston.transports.Console()],
});

logger.info('login NIK 3171054401230001', { user: { nik: '3171054401230001' } });
// {"message":"login NIK 3171********0001","user":{"nik":"3171********0001"}}
```

The message and all nested string fields are masked before any transport sees them, so
file, HTTP and third-party transports all get redacted data.

## Options

| option | values | default |
|---|---|---|
| `style` | `partial`, `full`, `hash` | `partial` |
| `countries` | array of country codes, e.g. `['id','br']` | all four |

```js
redact({ style: 'hash' })          // stable tokens instead of masked values
redact({ countries: ['id'] })      // Indonesia only
```

## Kinds

National identifiers for `id` (NIK), `br` (CPF), `in` (Aadhaar), `pl` (PESEL), plus emails
and phone numbers. `style: 'hash'` is useful for correlating log lines without keeping any
part of the original value.

## License

MIT
