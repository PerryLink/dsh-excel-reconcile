# dsh-excel-reconcile

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

Plugin offline de reconciliação de duas tabelas para DeepSeek Harness (DSH): ingere tabelas `.xlsx`, `.xlsm`, `.csv` e `.docx` via `dsh-table-ingest`, reconcilia por chaves primárias declaradas com escalonamento inteiro BigInt e tolerâncias configuráveis, e gera um relatório Markdown, `resultJson` e uma pasta de diferenças de 5 abas.

![dsh-excel-reconcile tool card](docs/assets/dsh-excel-reconcile-tool-card-2026-12-13.png)

## Visão geral

`dsh-excel-reconcile` registra a ferramenta `excel_reconcile` para reconciliação offline determinística de livros contábeis, exportações operacionais e tabelas estruturadas. Suporta junções `full`, `left`, `inner` e `right` sobre chaves primárias declaradas, usa escalonamento inteiro BigInt para evitar erro de ponto flutuante, aplica tolerâncias `abs + rel * max(|A|, |B|)` em 8 tipos de achados e gera relatório Markdown, `resultJson` estruturado e pasta `.xlsx` de 5 abas (`汇总`, `差异明细`, `仅A存在`, `仅B存在`, `合并结果`).

## Início rápido

1. Instale o plugin no seu espaço de trabalho DSH:

```bash
dsh plugin --profile <name> add dsh-excel-reconcile
```

2. Execute a verificação rápida incluída:

```bash
node samples/quickstart/run.mjs --check
```

3. Opcionalmente ajuste os padrões em `cordis.patch.yml` e chame `excel_reconcile` com suas duas tabelas de origem, colunas de chave primária e regras de comparação.

## Principais recursos

- **Ingestão multiformato**: Lê uniformemente tabelas `.xlsx`, `.xlsm`, `.csv` e `.docx` via `dsh-table-ingest`.
- **Escalonamento inteiro BigInt e tolerâncias combinadas**: Escala números para inteiros BigInt usando `scale` (padrão `2`) sem deriva de ponto flutuante, avaliando tolerâncias `abs + rel * max(|A|, |B|)`.
- **Quatro modos de junção e 8 tipos de achados**: Suporta `full`, `left`, `inner` e `right` e classifica `number-diff`, `text-diff`, `date-diff`, `not-a-number`, `missing-in-a`, `missing-in-b`, `duplicate-key` e `empty-key`.
- **Segurança contra chaves duplicadas**: Sinaliza e ignora linhas `duplicate-key` em vez de gerar produtos cartesianos falsos.
- **Saída tripla com fallback**: Produz relatório Markdown, `resultJson` e pasta `.xlsx` de 5 abas, recorrendo a `workbookBase64` se a gravação falhar.

## Como funciona

![dsh-excel-reconcile workflow diagram](docs/assets/dsh-excel-reconcile-flow-v5-light.svg)

`excel_reconcile` normaliza as tabelas A e B via `dsh-table-ingest`, indexa linhas por chaves primárias sinalizando chaves vazias ou duplicadas, compara linha a linha (números BigInt, texto, datas) sob tolerâncias configuradas e emite o resumo Markdown, `resultJson` e a pasta `.xlsx` de 5 abas.

## Comandos, ferramentas e interface

Este plugin registra 1 ferramenta e nenhuma UI web ou comandos slash personalizados:

| Ferramenta | Finalidade | Saídas |
| --- | --- | --- |
| `excel_reconcile` | Reconcilia duas tabelas `.xlsx`/`.xlsm`/`.csv`/`.docx` por chaves primárias, modo de junção e tolerâncias | Relatório Markdown, `resultJson`, `.xlsx` de diferenças de 5 abas (ou fallback `workbookBase64`) |

Consulte [docs/configuration.md](docs/configuration.md) para esquemas completos, definições de achados e opções.

## Configuração

Configure os padrões Schemastery em `cordis.patch.yml`:

| Chave | Padrão | Descrição |
| --- | --- | --- |
| `timeoutMs` | `120000` | Tempo limite de execução por reconciliação (ms) |
| `scale` | `2` | Casas decimais para escalonamento inteiro BigInt (dígitos além de `scale` são truncados) |
| `diffWorkbook` | `reconcile-diff.xlsx` | Nome padrão da pasta de diferenças de 5 abas |

Consulte [docs/configuration.md](docs/configuration.md) para exemplos completos e substituições por chamada.

## Limites de segurança, permissões e limitações conhecidas

- **Execução offline**: Executa totalmente localmente sem chamadas de rede externas.
- **Truncamento além de `scale`**: O escalonamento BigInt trunca dígitos além de `scale` em vez de arredondar; aumente `scale` para taxas ou valores de alta precisão.
- **Sem correspondência difusa de duplicados**: Linhas `duplicate-key` são sinalizadas e ignoradas; remova duplicatas ou use chaves compostas antes.
- **Fallback em falha de gravação**: Se o caminho de saída não for gravável, a reconciliação conclui e retorna `workbookBase64`.

## Compatibilidade

<!-- automd:compat -->
Node >=24.9.0 <25 | DSH >=0.4.0-alpha.1 <0.5.0-0 | License: Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **6,667** (2026-10-23 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-excel-reconcile); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

Dependência em tempo de execução: `dsh-table-ingest` (`^0.2.1`).

## Extensões e uso avançado

- **Chaves compostas e arredondamento FX**: Use chaves primárias multicoluna e combine tolerâncias `abs`/`rel`.
- **Pipelines completos**: Combine com `dsh-table-ingest` ou `dsh-pdf-table` e alimente `dsh-bankrec`, `dsh-ap-three-way` ou `dsh-finclose-workbench`.

## Perguntas frequentes

**Por que usar escalonamento inteiro BigInt em vez de ponto flutuante JavaScript?**
A aritmética IEEE 754 introduz imprecisões em valores decimais monetários. Escalar para inteiros BigInt garante comparações determinísticas.

**O que acontece se o caminho de saída for somente leitura?**
A reconciliação é concluída e retorna o relatório Markdown, `resultJson` e `workbookBase64`.

**Posso reconciliar um `.csv` diretamente contra um `.xlsx`?**
Sim. Ambas as entradas são normalizadas via `dsh-table-ingest`.

## Ecossistema e interoperabilidade

`dsh-excel-reconcile` é o componente geral de reconciliação de tabelas na suíte DSH da PerryLink, integrando-se com `dsh-bankrec`, `dsh-ap-three-way`, `dsh-travel-recon` e `dsh-finclose-workbench`. Veja todos os plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run check
```

Publicado sob a licença [Apache-2.0](LICENSE).

<!-- automd:footer -->
