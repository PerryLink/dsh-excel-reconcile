# dsh-excel-reconcile

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DeepSeek Harness（DSH）的离线双表对账插件，基于 `dsh-table-ingest` 读取 `.xlsx` / `.xlsm` / `.csv` / `.docx` 表格，按声明主键与字段容差执行 BigInt 整数定标比对，输出 Markdown 报告、结构化 JSON 与 5 页差异工作簿。

![dsh-excel-reconcile 工具卡片](docs/assets/dsh-excel-reconcile-tool-card-2026-12-13.png)

## 简介

`dsh-excel-reconcile` 提供核心工具 `excel_reconcile`，针对财务台账、业务明细与跨系统导出表完成确定性离线对账。支持 `full` / `left` / `inner` / `right` 四种主键连接方式，数值字段采用 BigInt 整数定标（避免 IEEE 754 浮点漂移），按 `abs + rel * max(|A|, |B|)` 容差公式识别 8 类差异，并同步生成 Markdown 摘要、`resultJson` 以及包含 5 张工作表（`汇总`、`差异明细`、`仅A存在`、`仅B存在`、`合并结果`）的差异 `.xlsx` 工作簿。

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-excel-reconcile
```

### 装完后第一句试试

> 用自带样例对一次账，告诉我几处差异、分别是什么。

*(自带样例路径：`samples/quickstart/input/ar-ledger-a.csv`，零准备直接可测)*


2. 运行内置快速开始自检脚本：

```bash
node samples/quickstart/run.mjs --check
```

3. 在 `cordis.patch.yml` 中按需配置默认精度与输出文件名，并调用 `excel_reconcile` 指定两张输入表、主键列及比对字段。

**首跑对话示例**：*「用 `excel_reconcile` 按订单号主键比对 `table_a.xlsx` 和 `table_b.csv` 的金额与日期列（数值容差 0.01），输出差异明细并生成 5 页 Excel 差异工作簿。」*


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **多格式表格接入**：复用 `dsh-table-ingest` 读取 `.xlsx`、`.xlsm`、`.csv` 及 `.docx` 表格数据。
- **BigInt 整数定标与双容差公式**：数值先按 `scale`（默认 `2`）缩放为 BigInt 整数再比对，杜绝浮点误差；支持绝对容差与相对容差叠加（`abs + rel * max(|A|, |B|)`）。
- **四类连接模式与 8 种差异分类**：支持 `full`、`left`、`inner`、`right` 连接，精确标注 `number-diff`、`text-diff`、`date-diff`、`not-a-number`、`missing-in-a`、`missing-in-b`、`duplicate-key`、`empty-key` 共 8 类问题。
- **重复键保护**：检测到重复主键时记录 `duplicate-key` 并跳过该键的错误配对，避免笛卡尔积误报。
- **三路产物与回退机制**：同时产出 Markdown 对账报告、`resultJson` 结构化结果以及 5 页差异工作簿（`汇总`、`差异明细`、`仅A存在`、`仅B存在`、`合并结果`）；若目标路径不可写，自动回退在结果中返回 `workbookBase64`。

## 工作原理

![dsh-excel-reconcile 工作流程图](docs/assets/dsh-excel-reconcile-flow-v5-light.svg)

调用 `excel_reconcile` 时，插件先通过 `dsh-table-ingest` 将 A、B 两份文件标准化为行记录，随后按声明的主键列建立索引并识别空键与重复键；匹配成功的主键逐字段按数据类型（数值 BigInt 定标、文本、日期）与容差规则计算差异，最后汇总为 Markdown 报告、`resultJson` 以及 5 页 Excel 差异工作簿。

## 命令、工具与界面

插件注册 1 个核心工具，无独立 Web UI 或斜杠命令：

| 工具名 | 作用 | 主要输出 |
| --- | --- | --- |
| `excel_reconcile` | 按声明主键、连接模式与字段容差比对两份表格（`.xlsx` / `.xlsm` / `.csv` / `.docx`） | Markdown 报告、`resultJson`、5 页差异 `.xlsx`（或回退 `workbookBase64`） |

完整参数定义、8 类差异字段结构与配置项见 [docs/configuration.md](docs/configuration.md)。

## 配置

在 `cordis.patch.yml` 中可配置以下 Schemastery 参数：

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `timeoutMs` | `120000` | 单次对账执行的超时上限（毫秒） |
| `scale` | `2` | BigInt 数值定标小数位（超出位数按截断处理） |
| `diffWorkbook` | `reconcile-diff.xlsx` | 默认输出的 5 页差异工作簿文件名 |

完整配置示例与工具调用参数覆写规则见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯本地离线执行**：对账逻辑完全在本地进程内完成，不向外网传输任何表格数据。
- **定标截断规则**：BigInt 整数定标对超出 `scale` 位数的小数执行截断而非四舍五入，高精度金额或汇率对账前需显式调大 `scale`。
- **重复键不自动猜测配对**：遇到 `duplicate-key` 时直接报告并跳过，不执行模糊行匹配，需先在源表中唯一化主键或增加复合主键列。
- **写入回退**：当差异工作簿目标路径不可写时，工具不中断整体对账，而是将工作簿内容以 `workbookBase64` 形式附带返回。

## 兼容性

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · License: Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**6,667**（2026-10-23 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-excel-reconcile)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

运行期依赖为 `dsh-table-ingest`（`^0.2.1`）。

## 扩展与进阶

- **复合主键与分级容差**：在账实核对、银行回单对账或供应链对账场景中，通过组合主键消除重复键，并对金额字段设置 `abs` / `rel` 容差吸收汇兑尾差。
- **与上游解析与下游审阅联动**：配合 `dsh-table-ingest`、`dsh-pdf-table` 提取非标准报表，再将 `excel_reconcile` 产出的差异工作簿交付给 `dsh-bankrec`、`dsh-ap-three-way` 或 `dsh-finclose-workbench`。

## FAQ

**为什么比对金额时不使用 JavaScript 原生浮点运算？**
原生浮点数在加减与差值比较中容易产生 `0.00000000000001` 级精度漂移。本插件统一按 `scale` 转换为 BigInt 整数计算，确保财务对账结果确定可复现。

**如果输出目录没有写权限，对账会失败吗？**
不会。工具会正常完成比对并返回 Markdown 报告、`resultJson` 以及 `workbookBase64` 回退内容，便于调用方自行保存。

**支持把 `.csv` 和 `.xlsx` 跨格式直接对账吗？**
支持。由于底层统一经 `dsh-table-ingest` 解析，任意组合的 `.xlsx`、`.xlsm`、`.csv` 和 `.docx` 表格均可直接互相对账。

## 生态与互操作

`dsh-excel-reconcile` 是 PerryLink DSH 数据与财务核对体系中的通用双表比对组件，依赖 `dsh-table-ingest`，并可与 `dsh-bankrec`、`dsh-ap-three-way`、`dsh-travel-recon`、`dsh-finclose-workbench` 等插件协同工作。完整插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证发布。

<!-- automd:footer -->
<!-- /automd:footer -->
