# Contributing

This project is deliberately easy to extend: one country = one file. Pull requests adding a country are the most useful contribution you can make, and they get merged fast when the rules below are followed.

## Adding a country

1. Copy `countries/_template.js` to `countries/<iso-3166-alpha2>.js` (lowercase, e.g. `de.js`, `ng.js`, `mx.js`).
2. Fill in:

| Field | Rule |
|---|---|
| `code` | ISO 3166-1 alpha-2, lowercase, matching the filename |
| `name` | English display name |
| `patterns` | array of `RegExp` with the `g` flag, always bounded by `(?<!\d)` and `(?!\d)` so digits inside longer runs are not swallowed |
| `validate(value)` | offline structural check. Return `{ valid: false, reason: '<short english reason>' }` when the shape or checksum fails, `{ valid: true, meta: {...} }` otherwise. **Checksum first** if the country has one |
| `mask(value)` | partial masking that keeps the identifier recognisable (keep a prefix and a suffix, hide the middle) |

3. Add a block to `test.js` following the existing ones: one valid sample, one bad checksum, one bad shape. Use published examples or generate the check digit — never paste a real person's number.
4. Add the country to the table in `README.md`.
5. Run `npm test`. All assertions must pass.

Rules that get a PR rejected:

- Calling an API or a national registry from `validate()`.
- Regex without digit boundaries (`/\d{11}/` alone will match inside longer numbers).
- Accepting every input (a `validate()` that always returns `true` is a detector, not a validator).
- Adding a dependency.
- `patterns` not an array, or a pattern without the `g` flag.

## Everything else

- Zero dependency. Justify any addition.
- No regex that can backtrack catastrophically. Lookbehind/lookahead anchoring, short bounded quantifiers.
- One PR, one thing. Do not mix a refactor with a feature.
- Open an issue before changing default masking output — people diff logs against it.
- For behaviour changes, say in the PR description what changes for existing users.

## Commit style

`feat:`, `fix:`, `test:`, `docs:`, `chore:`. The subject describes the identifier or behaviour, not the file.

## License of contributions

By opening a PR you agree your contribution is licensed MIT, like this repository.
