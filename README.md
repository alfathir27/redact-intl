# redact-intl

[![npm](https://img.shields.io/npm/v/@alfathir27/redact-intl?color=4ade80)](https://www.npmjs.com/package/@alfathir27/redact-intl)
[![npm downloads](https://img.shields.io/npm/dm/@alfathir27/redact-intl)](https://www.npmjs.com/package/@alfathir27/redact-intl)
[![PyPI](https://img.shields.io/pypi/v/redact-intl?color=38bdf8)](https://pypi.org/project/redact-intl/)
[![compatibility](https://img.shields.io/github/actions/workflow/status/alfathir27/deps-check/check.yml?label=compatibility)](https://github.com/alfathir27/deps-check/actions)
[![license](https://img.shields.io/npm/l/@alfathir27/redact-intl)](LICENSE)

Detect and redact national identifiers, emails and phone numbers in text and objects — so records can leave a trust boundary (log files, CSV exports, analytics payloads, ticket attachments) without leaving live identifiers behind.

Zero dependency. Node ≥18, library and CLI. Country rules are pluggable: adding yours is a single file.

```
NIK 3171012301900001   →  NIK 3171********0001
CPF 111.444.777-35     →  CPF 111.***.***-35
Aadhaar 2345 6789 0124 →  Aadhaar XXXX XXXX 0124
```

## Supported

| Code | Country | Identifier | Check |
|---|---|---|---|
| `br` | Brazil | CPF | modulo-11, two check digits |
| `id` | Indonesia | NIK | province code, birth day (+40 for female), month, serial |
| `in` | India | Aadhaar | Verhoeff |
| `pl` | Poland | PESEL | weighted checksum, century offset |
| — | universal | email, phone | shape only |

`npm test` covers 30 assertions, `npm run bench` measures throughput (currently ~5 MB/s). Checksums run offline — no national registry call, so `valid: true` means *structurally plausible*, not *issued*.

## Install

```bash
npm i @alfathir27/redact-intl
```

```js
const { mask, find, maskObject, countries } = require('@alfathir27/redact-intl');

mask('NIK 3171012301900001');                    // 'NIK 3171********0001'
mask('NIK 3171012301900001', { style: 'full' }); // 'NIK [id]'
mask('NIK 3171012301900001', { style: 'hash' }); // 'NIK <id:6f1c2a0b>' — stable, correlatable
mask(text, { countries: ['id', 'br'] });         // restrict countries
mask(text, { kinds: ['email'] });                // restrict kinds
maskObject({ user: 'budi', nik: '3171012301900001' }); // recursive, cycle-safe
```

## CLI

```bash
cat app.log | redact-intl
redact-intl --countries br,pl dump.json > clean.json
redact-intl --kinds email app.log
redact-intl -l app.log          # list findings with validity instead of rewriting
redact-intl -c                  # list supported countries
```

## API

| Function | Purpose |
|---|---|
| `mask(text, opts?)` | redact everything found. `style`: `partial` (default) · `full` · `hash` |
| `find(text, opts?)` | findings with `start`/`end` offsets and validity |
| `maskObject(value, opts?)` | recurse into objects and arrays, cycle-safe |
| `countries()` | supported country codes and names |

Findings are sorted by offset and never overlap. When a country rule and a generic rule match the same span, the country rule wins; when two country rules of equal length match (11-digit CPF and PESEL genuinely overlap), the order you pass in `countries` decides.

## Known limits

- Identifiers glued into longer digit runs can be missed; keep separators.
- Text only — no ID card scans, PDFs or images.
- Partial masking keeps 4 leading NIK digits (province) and the last 3 phone digits. Use `style: 'full'` if that is too much.
- Ambiguous 11-digit values follow your `countries` order, not the checksum winner.

## Adapters

Same rule contract, masking at the boundary of each framework:

| Framework | Package | Hook |
|---|---|---|
| express | `@alfathir27/redact-express` | wraps `res.json` |
| koa | `@alfathir27/redact-koa` | masks `ctx.body` after `next()` |
| hapi | `@alfathir27/redact-hapi` | `onPreResponse` extension |
| fastify | `@alfathir27/redact-fastify` | `onSend` hook |
| pino | `@alfathir27/redact-pino` | `formatters.log` + `secure()` for child bindings |
| winston | `@alfathir27/redact-winston` | format transformer |
| bunyan | `@alfathir27/redact-bunyan` | serializers, wraps existing maps |
| log4js | `@alfathir27/redact-log4js` | layout transformer |
| cli | `@alfathir27/redact-cli` | `cat app.log \| redact-intl` |

Python: `pip install redact-intl` — same rules, same offsets contract.

## Add your country

See [CONTRIBUTING.md](CONTRIBUTING.md#adding-a-country) and `countries/_template.js`. One file, one test block, no registry entry.

## License

MIT — see [LICENSE](LICENSE).
