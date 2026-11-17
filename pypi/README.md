# redact-intl

Detect and redact national identifiers, emails and phone numbers before records leave a
trust boundary — logs, CSV exports, analytics payloads. Zero runtime dependencies.

Python port of [`@alfathir27/redact-intl`](https://www.npmjs.com/package/@alfathir27/redact-intl);
the JS and Python packages share the same rule contract and the same test corpus.

## Install

```bash
pip install redact-intl
```

## Use

```python
import redact_intl as r

r.mask("NIK 3171054401230001, CPF 529.982.247-25")
# 'NIK 3171********0001, CPF 529.***.***-25'
```

Styles:

| style | output for a NIK |
|---|---|
| `partial` (default) | `3171********0001` |
| `full` | `[id]` |
| `hash` | `<id:a4234810>` |

Walk a payload:

```python
r.mask_object({"user": {"nik": "3171054401230001"}, "tags": ["529.982.247-25"]})
```

Inspect instead of replace — every hit carries a validity verdict:

```python
r.find("CPF 529.982.247-26")
# [{'kind': 'br', 'value': '529.982.247-26', 'start': 4, 'end': 21,
#   'valid': False, 'reason': 'checksum mismatch'}]
```

Restrict the rules:

```python
r.find(text, countries=["id"])      # only Indonesia
r.find(text, kinds=["email"])       # only emails
```

## CLI

```bash
redact-intl access.log
redact-intl --style hash --countries id,br dump.csv
redact-intl --json access.log | jq '.[].kind'
redact-intl --list
```

## Countries

| code | identifier | check |
|---|---|---|
| `id` | NIK, 16 digits | province, birth date, serial |
| `br` | CPF, 11 digits | modulo-11 double check digit |
| `in` | Aadhaar, 12 digits | Verhoeff |
| `pl` | PESEL, 11 digits | weighted checksum, century offset |

Emails and phone numbers are always active and cannot be switched off per country.

## Adding a country

Copy `countries/id.py`, rename to your two-letter code, implement `PATTERNS`, `validate`
and `mask`, register it in `countries/__init__.py`. Run `pytest`. Rules are one file and
carry no dependency — see `CONTRIBUTING.md` in the repository.

## Guarantees and limits

- Detection is regex plus a per-country structural or checksum check. A string that
  passes the check is treated as an identifier; a string that looks like one but fails
  is still reported, with `valid: False`.
- Masking is stable per input: the same value always yields the same hash.
- Nothing is sent anywhere. No network, no telemetry.

## License

MIT
