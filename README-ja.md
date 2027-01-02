# dsh-excel-reconcile

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness（DSH）向けオフライン 2 表照合プラグインです。`dsh-table-ingest` で `.xlsx` / `.xlsm` / `.csv` / `.docx` 表を読み込み、主キーと許容誤差に基づき BigInt 整数スケーリングで照合し、Markdown レポート、`resultJson`、5 シートの差分ワークブックを出力します。

![dsh-excel-reconcile ツールカード](docs/assets/dsh-excel-reconcile-tool-card-2026-12-13.png)

## 概要

`dsh-excel-reconcile` は財務台帳や業務エクスポートをオフラインで決定的に照合する `excel_reconcile` ツールを提供します。`full` / `left` / `inner` / `right` 結合に対応し、BigInt 整数スケーリングで浮動小数点誤差を排除、`abs + rel * max(|A|, |B|)` 許容誤差で 8 種類の差分を分類し、Markdown 要約、`resultJson`、5 シート `.xlsx` 差分ワークブック（`汇总`、`差异明细`、`仅A存在`、`仅B存在`、`合并结果`）を生成します。

## クイックスタート

1. DSH ワークスペースにインストールします：

```bash
dsh plugin --profile <name> add dsh-excel-reconcile
```

### インストール後の最初のプロンプト

> 用自带样例对一次账，告诉我几处差异、分别是什么。

*(同梱サンプル：`samples/quickstart/input/ar-ledger-a.csv`)*

2. 同梱サンプルの検証スクリプトを実行します：

```bash
node samples/quickstart/run.mjs --check
```

3. 必要に応じて `cordis.patch.yml` で既定精度と出力ファイル名を調整し、`excel_reconcile` を呼び出します。

## 主な機能

- **複数フォーマット対応**：`dsh-table-ingest` 経由で `.xlsx`、`.xlsm`、`.csv`、`.docx` を統一的に読み込みます。
- **BigInt 整数スケーリングと複合許容誤差**：`scale`（既定 `2`）で整数化して比較し、`abs + rel * max(|A|, |B|)` 許容誤差を評価します。
- **4 つの結合モードと 8 種の差分分類**：`full` / `left` / `inner` / `right` 結合と、`number-diff`、`text-diff`、`date-diff`、`not-a-number`、`missing-in-a`、`missing-in-b`、`duplicate-key`、`empty-key` に対応します。
- **重複キー保護**：`duplicate-key` を検出してスキップし、直積の誤検出を防ぎます。
- **3 系統出力とフォールバック**：Markdown レポート、`resultJson`、5 シート差分ワークブックを生成し、書き込み不可時は `workbookBase64` で返却します。

## 動作の仕組み

![dsh-excel-reconcile ワークフロー図](docs/assets/dsh-excel-reconcile-flow-v5-light.svg)

`excel_reconcile` は `dsh-table-ingest` で A/B ファイルを正規化し、主キーで索引化して空キー・重複キーを検出したうえで、一致行を項目別に比較し、Markdown、`resultJson`、5 シート `.xlsx` 差分ワークブックを出力します。

## コマンド・ツール・UI

独立した Web UI やスラッシュコマンドはなく、1 つのコアツールを登録します：

| ツール名 | 用途 | 主な出力 |
| --- | --- | --- |
| `excel_reconcile` | 主キー・結合モード・許容誤差に基づき 2 表を照合 | Markdown レポート、`resultJson`、5 シート差分 `.xlsx`（または `workbookBase64`） |

引数と差分定義の詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

`cordis.patch.yml` で以下の Schemastery パラメータを設定できます：

| 設定キー | 既定値 | 説明 |
| --- | --- | --- |
| `timeoutMs` | `120000` | 1 回の照合処理のタイムアウト（ミリ秒） |
| `scale` | `2` | BigInt スケーリングの小数桁数（超過分は切り捨て） |
| `diffWorkbook` | `reconcile-diff.xlsx` | 5 シート差分ワークブックの既定ファイル名 |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **完全ローカル・オフライン実行**：表データを外部へ送信しません。
- **切り捨てルール**：`scale` を超える小数は丸めではなく切り捨てとなるため、高精度比較時は `scale` を増やしてください。
- **重複キーの曖昧結合なし**：`duplicate-key` はスキップして報告するため、複合キーの利用または事前の一意化が必要です。
- **書き込み失敗時のフォールバック**：出力先が読み取り専用でも処理は完了し、`workbookBase64` が返ります。

## 互換性

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` · License: Apache-2.0
<!-- /automd:compat -->

ランタイム依存：`dsh-table-ingest`（`^0.2.1`）。

## 拡張と応用

- **複合キーと許容誤差**：複数列キーで重複を防ぎ、`abs` / `rel` で為替端数差を吸収できます。
- **パイプライン連携**：`dsh-table-ingest` や `dsh-pdf-table` で抽出した表を照合し、`dsh-bankrec`、`dsh-ap-three-way`、`dsh-finclose-workbench` へ渡せます。

## FAQ

**JavaScript の浮動小数点を使わない理由は？**
IEEE 754 の丸め誤差を避け、BigInt 整数計算で決定的な財務照合を実現するためです。

**出力先ディレクトリに書き込み権限がないと失敗しますか？**
いいえ。照合は正常に完了し、Markdown、`resultJson`、`workbookBase64` が返されます。

**`.csv` と `.xlsx` を直接クロスフォーマット照合できますか？**
はい。`dsh-table-ingest` で正規化されるため、対応形式の任意の組み合わせで照合できます。

## エコシステムと相互運用

`dsh-excel-reconcile` は `dsh-table-ingest` 上に構築され、`dsh-bankrec`、`dsh-ap-three-way`、`dsh-travel-recon`、`dsh-finclose-workbench` と連携します。一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスで提供されます。

<!-- automd:footer -->
<!-- /automd:footer -->
