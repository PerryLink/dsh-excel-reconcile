# Changelog

## [Unreleased]

## [0.1.21] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.1.20] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.1.19] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.1.18] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.1.17] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.1.16] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.


## [0.1.15] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.14] - 2026-12-15

### Fixed

- Audit follow-ups and release metadata refresh; DSH 0.3.x compatibility documentation alignment.

## [0.1.13] - 2026-12-13

### Changed

- Docs: the five-language README hero is now a **real tool-result-card screenshot** instead of an illustrative banner — `docs/assets/dsh-excel-reconcile-tool-card-2026-12-13.png`, captured with Playwright from the live DeepSeek Harness `dsh-v0.3.0-rc.1` Web UI rendering a fixture session whose tool result is this plugin's genuine `excel_reconcile` output on the shipped sample (3 findings: 1 error, 2 warn; 2 matched rows, 1 only-A, 1 only-B). `capture.json` and `screenshots.json` record the capture as `real: true` together with the session fixture, generation command, selectors and assertions. The old generated hero banner and demo images stay in `docs/assets/` for external deep links. No code/API change.


## [0.1.12] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.1.11] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.1.10] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.9] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.8] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.1.7] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.1.6] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## 0.1.2

- Require `dsh-table-ingest` `^0.2.1`, which adds the ZIP entry-count, per-entry and cumulative output budgets requested in the dshopen review. No rule or report change.

## 0.1.1

**Fixes a silent-failure bug in 0.1.0.** The bundled `shared/yaml.ts` predated the
flow-collection fix, so an inline map in `compare:` — the natural way to write it —

```yaml
compare:
  - {a: 金额, kind: money}
```

was read as the literal string `{a: 金额, kind: money}`. The config then had no
usable comparison entries and **value differences were not reported at all**: a
reconciliation over two invoices differing by 500.00 returned only the missing-key
findings and looked clean.

This is the worst failure mode for a reconciliation tool — silence reads as
agreement. The reader is re-synced, a regression test now asserts that an inline
map is read as a mapping and that the difference is reported, and the bundle that
embeds this package is rebuilt.

No API change. Anyone who reconciled with an inline `compare` list should re-run:
differences they were not shown may exist.


## 0.1.0

First release.

- Reconcile two tables by a declared composite key, comparing declared fields as
  numbers, text or dates with absolute and relative tolerances.
- **Money is compared as integer minor units (BigInt)**, so `12.3` and
  `12.30000000001` are the same amount at two decimal places. Floating-point
  accumulation would drift away from the customer's own total.
- Join modes `full` (default), `left`, `inner`, `right`.
- **A duplicated key is reported and left uncompared**, never paired with the
  first match: pairing hides the difference that matters.
- A non-numeric cell in a numeric field is its own finding rather than being
  coerced to zero, and an empty key is reported rather than matched to another
  empty key.
- Output: markdown report, JSON result, and a five-sheet diff workbook
  (汇总 / 差异明细 / 仅A存在 / 仅B存在 / 合并结果) with a frozen header,
  autofilter and no merged cells — merged header cells disable autofilter.
- The hand-written OOXML writer keeps a long identifier as text, so a 20-digit
  number does not become `2.6E+19`.
- 23 tests, including a write-then-read round trip of the diff workbook.
