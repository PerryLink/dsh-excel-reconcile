# Excel reconcile (dsh-excel-reconcile)

Align two `.xlsx`, `.xlsm`, `.csv`, or `.docx` tables by declared primary keys using BigInt integer scaling and combined tolerances, outputting a Markdown report, `resultJson`, and a 5-sheet diff workbook.

## What It Solves

- **Cross-format reconciliation**: Reconcile Excel workbooks directly against CSV exports with no manual conversion.
- **Zero floating-point drift**: Scales numeric values to BigInt integers using `scale` (default `2`) and applies `abs + rel * max(|A|, |B|)` tolerances.
- **8 finding classifications**: Detects `number-diff`, `text-diff`, `date-diff`, `not-a-number`, `missing-in-a`, `missing-in-b`, `duplicate-key`, and `empty-key`.
- **Duplicate-key safety**: Flags and skips `duplicate-key` entries rather than producing false Cartesian pairings.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-excel-reconcile
```

First prompt to try:

> Run `excel_reconcile` on the bundled samples and summarize how many differences were found and what each one is.

(Bundled samples: `samples/quickstart/input/ar-ledger-a.csv`, `samples/quickstart/input/ar-ledger-b.csv`)

## Core Tool & Configuration

- Tool: `excel_reconcile` (emits Markdown report, `resultJson`, and a 5-sheet diff `.xlsx`, falling back to `workbookBase64` if disk write fails).
- Config keys: `timeoutMs` (default `120000`), `scale` (default `2`), `diffWorkbook` (default `reconcile-diff.xlsx`).

## Privacy & Boundaries

- Runs entirely offline on local files with zero external network calls.
- BigInt scaling truncates digits beyond `scale` instead of rounding.
- Runtime dependency: `dsh-table-ingest` (`^0.2.1`).
