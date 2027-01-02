# dsh-excel-reconcile

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Offline two-table reconciliation plugin for DeepSeek Harness (DSH): ingests `.xlsx`, `.xlsm`, `.csv`, and `.docx` tables via `dsh-table-ingest`, reconciles by declared primary keys using BigInt integer scaling and configurable tolerances, and outputs a Markdown report, `resultJson`, and a 5-sheet diff workbook.

![dsh-excel-reconcile tool card](docs/assets/dsh-excel-reconcile-tool-card-2026-12-13.png)

## Overview

`dsh-excel-reconcile` registers the `excel_reconcile` tool for deterministic offline reconciliation of financial ledgers, operational exports, and structured tables. It supports `full`, `left`, `inner`, and `right` joins over declared primary keys, uses BigInt integer scaling to avoid floating-point drift, applies `abs + rel * max(|A|, |B|)` field tolerances across 8 finding types, and generates a Markdown report, structured `resultJson`, and a 5-sheet `.xlsx` diff workbook (`汇总`, `差异明细`, `仅A存在`, `仅B存在`, `合并结果`).

## Quick Start

1. Install the plugin in your DSH workspace:

```bash
dsh plugin --profile <name> add dsh-excel-reconcile
```

### Try this first after install

> 用自带样例对一次账，告诉我几处差异、分别是什么。

*(Bundled sample: `samples/quickstart/input/ar-ledger-a.csv`)*


2. Run the bundled quickstart verification:

```bash
node samples/quickstart/run.mjs --check
```

3. Optionally tune defaults in `cordis.patch.yml` and call `excel_reconcile` with your two source tables, primary key columns, and field comparison rules.

**First-run chat prompt:** *"Run `excel_reconcile` to compare `table_a.xlsx` and `table_b.csv` on the order-ID key (amount tolerance 0.01) and export the 5-sheet diff workbook."*

## Core Capabilities

- **Multi-Format Table Ingestion**: Reads `.xlsx`, `.xlsm`, `.csv`, and `.docx` tables uniformly via `dsh-table-ingest`.
- **BigInt Integer Scaling & Combined Tolerances**: Scales numeric values to BigInt integers using `scale` (default `2`) with zero floating-point drift, evaluating `abs + rel * max(|A|, |B|)` tolerances.
- **Four Join Modes & 8 Finding Types**: Supports `full`, `left`, `inner`, and `right` joins and classifies `number-diff`, `text-diff`, `date-diff`, `not-a-number`, `missing-in-a`, `missing-in-b`, `duplicate-key`, and `empty-key`.
- **Duplicate-Key Safety**: Flags and skips `duplicate-key` rows instead of creating false Cartesian matches.
- **Triple Output with Fallback**: Produces a Markdown report, `resultJson`, and a 5-sheet diff workbook (`汇总`, `差异明细`, `仅A存在`, `仅B存在`, `合并结果`), falling back to `workbookBase64` if disk write fails.

## How It Works

![dsh-excel-reconcile workflow diagram](docs/assets/dsh-excel-reconcile-flow-v5-light.svg)

`excel_reconcile` normalizes tables A and B through `dsh-table-ingest`, indexes rows by declared primary keys while flagging empty or duplicate keys, compares matched rows field by field (BigInt-scaled numbers, text, dates) under configured tolerances, and emits the Markdown summary, `resultJson`, and 5-sheet `.xlsx` workbook.

## Commands, Tools & UI

This plugin registers 1 tool and no custom Web UI or slash commands:

| Tool | Purpose | Outputs |
| --- | --- | --- |
| `excel_reconcile` | Reconcile two `.xlsx`/`.xlsm`/`.csv`/`.docx` tables by primary keys, join mode, and tolerances | Markdown report, `resultJson`, 5-sheet diff `.xlsx` (or `workbookBase64` fallback) |

See [docs/configuration.md](docs/configuration.md) for full tool schemas, finding definitions, and options.

## Configuration

Configure Schemastery defaults in `cordis.patch.yml`:

| Key | Default | Description |
| --- | --- | --- |
| `timeoutMs` | `120000` | Execution timeout per reconciliation run (ms) |
| `scale` | `2` | Decimal places for BigInt integer scaling (digits beyond `scale` are truncated) |
| `diffWorkbook` | `reconcile-diff.xlsx` | Default filename for the 5-sheet diff workbook |

See [docs/configuration.md](docs/configuration.md) for complete examples and per-call overrides.

## Security Boundaries, Permissions & Known Limitations

- **Offline Execution**: Runs entirely locally without external network calls.
- **Truncation Beyond `scale`**: BigInt scaling truncates digits beyond `scale` rather than rounding; increase `scale` explicitly when reconciling high-precision rates or amounts.
- **No Fuzzy Duplicate Matching**: Rows with `duplicate-key` are flagged and skipped; deduplicate keys or supply composite keys upstream.
- **Write Failure Fallback**: If the output workbook path is not writable, reconciliation still succeeds and returns `workbookBase64`.

## Compatibility

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` · License: Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **6,667** (2026-10-23 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-excel-reconcile); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

Runtime dependency: `dsh-table-ingest` (`^0.2.1`).

## Extensions & Advanced Usage

- **Composite Keys & FX Rounding**: Use multi-column primary keys to eliminate duplicates and combine `abs`/`rel` tolerances to absorb minor rounding or FX variances.
- **End-to-End Reconciliation Pipelines**: Pair with `dsh-table-ingest` or `dsh-pdf-table` upstream and feed diff workbooks into `dsh-bankrec`, `dsh-ap-three-way`, or `dsh-finclose-workbench`.

## FAQ

**Why use BigInt integer scaling instead of JavaScript floats?**
IEEE 754 floating-point math introduces small precision artifacts on decimal currency values. Scaling to BigInt integers guarantees deterministic comparisons.

**What happens if the output path for the diff workbook is read-only?**
Reconciliation still completes and returns the Markdown report, `resultJson`, and `workbookBase64` so the caller can persist the file elsewhere.

**Can I reconcile a `.csv` file directly against an `.xlsx` workbook?**
Yes. Both inputs are normalized via `dsh-table-ingest`, so any combination of `.xlsx`, `.xlsm`, `.csv`, and `.docx` tables works seamlessly.

## Ecosystem & Interoperability

`dsh-excel-reconcile` is the general-purpose table reconciliation component in the PerryLink DSH suite, building on `dsh-table-ingest` and interoperating with `dsh-bankrec`, `dsh-ap-three-way`, `dsh-travel-recon`, and `dsh-finclose-workbench`. Browse all plugins in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm run check
```

Released under the [Apache-2.0](LICENSE) license.

<!-- automd:footer -->
