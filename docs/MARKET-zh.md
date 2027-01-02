# 表格对账（dsh-excel-reconcile）

按声明主键对齐两份 `.xlsx` / `.xlsm` / `.csv` / `.docx` 表格，以 BigInt 整数定标与双容差规则逐字段比对，输出 Markdown 报告、`resultJson` 与 5 页差异工作簿。

## 解决什么问题

- **跨表/跨格式核对**：直接对账 Excel 与 CSV 台账，无需手工统一格式。
- **消除浮点误差**：数值按 `scale`（默认 `2`）缩放为 BigInt 整数再比对，支持 `abs + rel * max(|A|, |B|)` 容差。
- **8 类差异精准定位**：识别 `number-diff`、`text-diff`、`date-diff`、`not-a-number`、`missing-in-a`、`missing-in-b`、`duplicate-key`、`empty-key`。
- **重复键安全保护**：遇到重复主键不盲目配对，直接标注 `duplicate-key` 供人工确认。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-excel-reconcile
```

装完后第一句试试：

> 用自带样例对一次账，告诉我几处差异、分别是什么。

（自带样例：`samples/quickstart/input/ar-ledger-a.csv`、`samples/quickstart/input/ar-ledger-b.csv`）

## 核心工具与配置

- 工具：`excel_reconcile`（输出 Markdown 报告、`resultJson`、5 页差异 `.xlsx`；不可写时自动回退为 `workbookBase64`）。
- 配置项：`timeoutMs`（默认 `120000`）、`scale`（默认 `2`）、`diffWorkbook`（默认 `reconcile-diff.xlsx`）。

## 隐私与边界

- 纯本地离线执行，不向外部传输表格数据。
- BigInt 定标对超出 `scale` 的小数执行截断而非四舍五入。
- 运行期依赖 `dsh-table-ingest`（`^0.2.1`）。
