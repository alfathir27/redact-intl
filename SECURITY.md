# Security

## Reporting

Open an issue labelled `security`. Do not paste real identifiers — use samples with the same shape. Mention affected versions when the finding is about leak risk that already shipped.

There is no formal SLA. This package is small and dependency-free; expect an answer within a week.

## Threat model

`redact-intl` is a pure function: text in, text out. No network, no `eval`, no filesystem access outside the files you pass to the CLI.

Classes of bug that matter here:

1. **Missed pattern** — an identifier that survives redaction. This is the main class; report with a failing sample.
2. **Regex backtracking** — slow path on long input. Compare with `npm run bench`.
3. **Length leakage** — partial masking keeps a NIK province prefix and phone suffix. Use `style: 'full'` when that is sensitive.

## Out of scope

- Deciding which data is sensitive under *your* jurisdiction.
- Reversibility: no redaction map is stored. Use `style: 'hash'` and keep the hash column yourself if you need correlation.
- Reading scans, PDFs or images.
