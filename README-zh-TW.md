# dsh-excel-reconcile

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DeepSeek Harness（DSH）的離線雙表對帳外掛，基於 `dsh-table-ingest` 讀取 `.xlsx` / `.xlsm` / `.csv` / `.docx` 表格，按宣告主鍵與欄位容差執行 BigInt 整數定標比對，輸出 Markdown 報告、結構化 JSON 與 5 頁差異工作簿。

![dsh-excel-reconcile 工具卡片](docs/assets/dsh-excel-reconcile-tool-card-2026-12-13.png)

## 簡介

`dsh-excel-reconcile` 提供核心工具 `excel_reconcile`，針對財務台帳、業務明細與跨系統匯出表完成確定性離線對帳。支援 `full` / `left` / `inner` / `right` 四種主鍵連接方式，數值欄位採用 BigInt 整數定標（避免 IEEE 754 浮點漂移），按 `abs + rel * max(|A|, |B|)` 容差公式識別 8 類差異，並同步產生 Markdown 摘要、`resultJson` 以及包含 5 張工作表（`汇总`、`差异明细`、`仅A存在`、`仅B存在`、`合并结果`）的差異 `.xlsx` 工作簿。

## 快速上手

1. 在 DSH 工作區安裝外掛：

```bash
dsh plugin --profile <name> add dsh-excel-reconcile
```

### 裝完後第一句試試

> 用自带样例对一次账，告诉我几处差异、分别是什么。

*(內建範例路徑：`samples/quickstart/input/ar-ledger-a.csv`)*

2. 執行內建快速開始自檢腳本：

```bash
node samples/quickstart/run.mjs --check
```

3. 在 `cordis.patch.yml` 中按需設定預設精度與輸出檔名，並呼叫 `excel_reconcile` 指定兩張輸入表、主鍵欄及比對欄位。

## 核心能力

- **多格式表格接入**：重用 `dsh-table-ingest` 讀取 `.xlsx`、`.xlsm`、`.csv` 及 `.docx` 表格資料。
- **BigInt 整數定標與雙容差公式**：數值先按 `scale`（預設 `2`）縮放為 BigInt 整數再比對，杜絕浮點誤差；支援絕對與相對容差疊加（`abs + rel * max(|A|, |B|)`）。
- **四類連接模式與 8 種差異分類**：支援 `full`、`left`、`inner`、`right` 連接，精確標註 `number-diff`、`text-diff`、`date-diff`、`not-a-number`、`missing-in-a`、`missing-in-b`、`duplicate-key`、`empty-key`。
- **重複鍵保護**：偵測到重複主鍵時記錄 `duplicate-key` 並略過錯誤配對，避免笛卡兒積誤報。
- **三路產物與回退機制**：同時產出 Markdown 報告、`resultJson` 與 5 頁差異工作簿；目標路徑不可寫時自動回退傳回 `workbookBase64`。

## 工作原理

![dsh-excel-reconcile 工作流程圖](docs/assets/dsh-excel-reconcile-flow-v5-light.svg)

呼叫 `excel_reconcile` 時，外掛先透過 `dsh-table-ingest` 將 A、B 兩份檔案標準化為列紀錄，隨後按宣告主鍵建立索引並識別空鍵與重複鍵；匹配成功的主鍵逐欄位按資料型別與容差規則計算差異，最後彙整為 Markdown 報告、`resultJson` 與 5 頁 `.xlsx` 差異工作簿。

## 命令、工具與介面

外掛註冊 1 個核心工具，無獨立 Web UI 或斜線命令：

| 工具名 | 作用 | 主要輸出 |
| --- | --- | --- |
| `excel_reconcile` | 按宣告主鍵、連接模式與欄位容差比對兩份表格（`.xlsx` / `.xlsm` / `.csv` / `.docx`） | Markdown 報告、`resultJson`、5 頁差異 `.xlsx`（或回退 `workbookBase64`） |

完整參數定義與 8 類差異結構見 [docs/configuration.md](docs/configuration.md)。

## 設定

在 `cordis.patch.yml` 中可設定以下 Schemastery 參數：

| 設定項 | 預設值 | 說明 |
| --- | --- | --- |
| `timeoutMs` | `120000` | 單次對帳執行的逾時上限（毫秒） |
| `scale` | `2` | BigInt 數值定標小數位（超出位數按截斷處理） |
| `diffWorkbook` | `reconcile-diff.xlsx` | 預設輸出的 5 頁差異工作簿檔名 |

詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純本地離線執行**：對帳邏輯完全在本地行程內完成，不向外網傳輸任何表格資料。
- **定標截斷規則**：BigInt 整數定標對超出 `scale` 位數的小數執行截斷而非四捨五入，高精度對帳前請明確調大 `scale`。
- **重複鍵不自動猜測配對**：遇到 `duplicate-key` 時直接報告並略過，需先在來源表唯一化主鍵或改用複合主鍵。
- **寫入回退**：輸出路徑不可寫時不中斷整體對帳，改以 `workbookBase64` 附帶傳回。

## 相容性

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` · License: Apache-2.0
<!-- /automd:compat -->

執行期相依為 `dsh-table-ingest`（`^0.2.1`）。

## 擴充與進階

- **複合主鍵與分級容差**：透過組合主鍵消除重複鍵，並搭配 `abs` / `rel` 容差吸收匯兌尾差。
- **上下游串接**：配合 `dsh-table-ingest`、`dsh-pdf-table` 提取報表，並將差異工作簿交給 `dsh-bankrec`、`dsh-ap-three-way` 或 `dsh-finclose-workbench`。

## FAQ

**為何比對金額時不使用 JavaScript 原生浮點運算？**
原生浮點數易產生精度漂移。本外掛統一按 `scale` 轉為 BigInt 整數計算，確保結果確定且可重現。

**若輸出目錄沒有寫入權限，對帳會失敗嗎？**
不會。工具仍會傳回 Markdown 報告、`resultJson` 及 `workbookBase64`。

**支援把 `.csv` 和 `.xlsx` 跨格式直接對帳嗎？**
支援。底層統一經 `dsh-table-ingest` 解析，四種支援格式可任意組合互對。

## 生態與互通

`dsh-excel-reconcile` 建構於 `dsh-table-ingest` 之上，並可與 `dsh-bankrec`、`dsh-ap-three-way`、`dsh-travel-recon`、`dsh-finclose-workbench` 協同運作。完整外掛目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```bash
pnpm install
pnpm run check
```

採用 [Apache-2.0](LICENSE) 授權條款發布。

<!-- automd:footer -->
<!-- /automd:footer -->
