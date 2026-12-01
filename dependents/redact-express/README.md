# @alfathir27/redact-express

Express middleware that masks national identifiers, emails and phone numbers in JSON
responses. Built on
[`@alfathir27/redact-intl`](https://www.npmjs.com/package/@alfathir27/redact-intl).

```js
const express = require('express');
const redactExpress = require('@alfathir27/redact-express');

const app = express();
app.use(redactExpress());                       // every JSON response
// app.use(redactExpress({ routes: ['/api'] })); // only matching paths
```

## Why at the response boundary

Masking inside a handler is one `res.json` away from being bypassed — a new route, an error
path, a copy-paste. Wrapping `res.json` means the payload is masked on the way out regardless
of which handler produced it, including error responses.

## API

| Option | Type | Default | Meaning |
|---|---|---|---|
| `routes` | `string[]` | all paths | Only mask responses whose path starts with one of these prefixes |
| `style` | `'partial' \| 'full' \| 'hash'` | `'partial'` | Masking style from the core package |

## Behaviour

- `res.json` is wrapped; status codes, headers and non-JSON responses are untouched.
- Payloads that cannot be walked safely (Buffers, streams, circular structures) pass through
  unchanged instead of throwing.
- Order of keys and arrays is preserved.

Runtime: Node 18+, Express 4 or 5.

## License

MIT
