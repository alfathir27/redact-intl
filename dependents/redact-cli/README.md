# @alfathir27/redact-cli

Command line redaction for national identifiers, emails and phone numbers. Thin wrapper
around [`@alfathir27/redact-intl`](https://www.npmjs.com/package/@alfathir27/redact-intl).

## Use

```bash
npx @alfathir27/redact-cli access.log
cat dump.csv | npx @alfathir27/redact-cli --style hash
npx @alfathir27/redact-cli -c id,br --style full notes.txt
npx @alfathir27/redact-cli --list
```

Options:

| flag | meaning |
|---|---|
| `-s, --style` | `partial` (default), `full`, `hash` |
| `-c, --countries` | comma separated codes, e.g. `id,br` |
| `-l, --list` | supported countries |
| `-v, --version` | package version |

No file argument reads stdin. Multiple files are concatenated.

## Programmatic

```js
const { redact, redactFile, redactStream } = require('@alfathir27/redact-cli');

redact('NIK 3171054401230001');            // 'NIK 3171********0001'
redact('NIK 3171054401230001', { style: 'full' }); // 'NIK [id]'
```

## Countries

`id` (NIK), `br` (CPF), `in` (Aadhaar), `pl` (PESEL). Emails and phone numbers are always on.

## License

MIT
