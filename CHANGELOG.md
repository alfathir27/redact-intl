# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions follow [SemVer](https://semver.org/).

## [Unreleased]

### Changed
- Public API surface is English end to end: `find`, `maskObject`, `countries`, options `style` / `countries` / `kinds`, finding fields `start` / `end` / `kind` / `value` / `reason`, country contract `code` / `name` / `patterns` / `validate` / `mask`. Style values are now `partial` / `full` / `hash`.
- `style` is validated and throws `RangeError` on unknown values.
- Country loader rejects modules whose `patterns` is not a global `RegExp` array.

## [0.1.0] — 2026-11-29

### Added
- Country plugin registry with a documented contract (`countries/_template.js`).
- `br`: CPF with modulo-11 double check digit.
- `id`: NIK with province, birth day (female +40), month and serial checks.
- `in`: Aadhaar with Verhoeff.
- `pl`: PESEL with weighted checksum and century offset decoding.
- Universal email and phone detection.
- `mask()` with partial / full / hash styles, `find()` with offsets, `maskObject()` cycle-safe recursion.
- CLI with stdin, files, `--list`, `--countries`, `--kinds`.
- 30 assertions and a throughput bench.
