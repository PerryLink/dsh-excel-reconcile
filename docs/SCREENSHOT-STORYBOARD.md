# Screenshot Storyboard — dsh-excel-reconcile

1. **Tool Card (`docs/assets/dsh-excel-reconcile-tool-card-2026-12-13.png`)**: Highlight `excel_reconcile` reconciling `ar-ledger-a.csv` and `ar-ledger-b.csv` with summary counts and key-level findings.
2. **Workflow Diagram (`docs/assets/dsh-excel-reconcile-flow-v5-light.svg`)**: Show `dsh-table-ingest` normalization → primary-key indexing → BigInt scaled field comparison → triple output (Markdown / `resultJson` / 5-sheet `.xlsx`).
3. **Quickstart Diff Sample**: Capture the 5-sheet diff workbook (`汇总`, `差异明细`, `仅A存在`, `仅B存在`, `合并结果`) and highlight `number-diff` / `missing-in-b` rows.
4. **Configuration Snippet**: Show `cordis.patch.yml` overriding `timeoutMs`, `scale`, and `diffWorkbook`.
