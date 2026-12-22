# dsh-excel-reconcile 配置与对账规则参考

本文档汇总 `dsh-excel-reconcile` 的 Schemastery 插件配置键、随请求传入的对账配置字段与差异工作簿结构。

## 1. 插件级 Config（`cordis.patch.yml`）

按 ID 覆盖配置时会替换整行，请同时保留所需键：

```yaml
- insert:
    - id: dsh-excel-reconcile
      name: dsh-excel-reconcile
      config:
        timeoutMs: 120000
        scale: 2
        diffWorkbook: reconcile-diff.xlsx
```

| 配置键 | 默认值 | 说明 |
|---|---|---|
| `timeoutMs` | `120000` | 工具超时预算（毫秒），透传给 `defineTool` |
| `scale` | `2` | 金额比较使用的小数位数（转 BigInt 最小单位，超出部分截断不四舍五入） |
| `diffWorkbook` | `reconcile-diff.xlsx` | 差异工作簿默认输出文件名（相对宿主 cwd）；置空则仅返回 `workbookBase64` |

## 2. 请求级对账配置（YAML / JSON）

| 字段 | 说明 |
|---|---|
| `a.table`、`a.keys` | A 侧表名与主键字段列表 |
| `b.table`、`b.keys` | B 侧表名与主键字段列表（与 A 按位置一一对应） |
| `join` | `full`（默认）、`left`、`inner`、`right` |
| `compare[]` | 比较字段列表：`a`、`b`、`kind`（`number`/`text`/`date`）、`abs`、`rel`、`severity`、`label`；数字容差为 `abs + rel × max(\|A\|, \|B\|)` |
| `duplicates` | `reject`（默认：报 `duplicate-key` 并整键跳过）；`aggregate` 为预留值（当前取首行不聚合） |
| `scale` | 请求级小数位数覆盖，默认 `2` |

## 3. 差异类型与五表工作簿

- **8 类差异**：`number-diff`、`text-diff`、`date-diff`、`not-a-number`、`missing-in-a`、`missing-in-b`、`duplicate-key`、`empty-key`。
- **5 张工作表**：`汇总`、`差异明细`、`仅A存在`、`仅B存在`、`合并结果`。
- **`差异明细` 固定列序**：`序号, 问题类型, 严重程度, 主键, 字段, A 侧, B 侧, 差异, 说明, 建议处理, 处理状态`（冻结前 3 列）。
