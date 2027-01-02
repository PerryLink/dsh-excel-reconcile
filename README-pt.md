# dsh-excel-reconcile

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin offline de conciliação de duas tabelas para DeepSeek Harness (DSH): lê `.xlsx`, `.xlsm`, `.csv` e `.docx` via `dsh-table-ingest`, concilia por chaves primárias usando escala inteira BigInt e tolerâncias configuráveis, e gera relatório Markdown, `resultJson` e uma pasta de diferenças com 5 abas.

![Cartão dsh-excel-reconcile](docs/assets/dsh-excel-reconcile-tool-card-2026-12-13.png)

## Visão geral

`dsh-excel-reconcile` registra a ferramenta `excel_reconcile` para conciliação determinística offline de livros financeiros e exportações operacionais. Suporta junções `full`, `left`, `inner` e `right`, elimina erros de ponto flutuante com BigInt, aplica `abs + rel * max(|A|, |B|)` e classifica 8 tipos de divergências.

## Início rápido

1. Instale o plugin no seu workspace DSH:

```bash
dsh plugin --profile <name> add dsh-excel-reconcile
```

### Teste primeiro após instalar

> 用自带样例对一次账，告诉我几处差异、分别是什么。

*(Amostra incluída: `samples/quickstart/input/ar-ledger-a.csv`)*

2. Execute a verificação rápida:

```bash
node samples/quickstart/run.mjs --check
```

3. Opcionalmente ajuste os padrões em `cordis.patch.yml` e chame `excel_reconcile`.

## Recursos principais

- **Ingestão multiformato**: Lê `.xlsx`, `.xlsm`, `.csv` e `.docx` via `dsh-table-ingest`.
- **Escala BigInt e tolerâncias combinadas**: Escala números com `scale` (padrão `2`) e avalia `abs + rel * max(|A|, |B|)`.
- **4 modos de junção e 8 tipos de achados**: `number-diff`, `text-diff`, `date-diff`, `not-a-number`, `missing-in-a`, `missing-in-b`, `duplicate-key`, `empty-key`.
- **Segurança contra chaves duplicadas**: Sinaliza e ignora `duplicate-key` para evitar pares cartesianos falsos.
- **Saída tripla com fallback**: Gera Markdown, `resultJson` e `.xlsx` de 5 abas, ou `workbookBase64` em caso de falha de gravação.

## Como funciona

![Fluxo dsh-excel-reconcile](docs/assets/dsh-excel-reconcile-flow-v5-light.svg)

`excel_reconcile` normaliza as tabelas A e B via `dsh-table-ingest`, indexa pelas chaves primárias, compara campo a campo com BigInt e tolerâncias e emite o resumo Markdown, `resultJson` e o `.xlsx` de 5 abas.

## Comandos, ferramentas e UI

Registra 1 ferramenta principal sem UI web nem comandos slash:

| Ferramenta | Finalidade | Saídas |
| --- | --- | --- |
| `excel_reconcile` | Conciliar duas tabelas por chaves primárias, modo de junção e tolerâncias | Relatório Markdown, `resultJson`, `.xlsx` de 5 abas (ou `workbookBase64`) |

Consulte [docs/configuration.md](docs/configuration.md) para os esquemas completos.

## Configuração

Configure as chaves Schemastery em `cordis.patch.yml`:

| Chave | Padrão | Descrição |
| --- | --- | --- |
| `timeoutMs` | `120000` | Tempo limite por execução de conciliação (ms) |
| `scale` | `2` | Casas decimais da escala BigInt (dígitos extras são truncados) |
| `diffWorkbook` | `reconcile-diff.xlsx` | Nome padrão do arquivo `.xlsx` de 5 abas |

Detalhes em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Execução offline**: Sem chamadas de rede externas.
- **Truncamento além de `scale`**: Não arredonda; aumente `scale` para maior precisão.
- **Sem pareamento difuso de duplicatas**: `duplicate-key` é sinalizado e ignorado.
- **Fallback de escrita**: Retorna `workbookBase64` se o caminho for somente leitura.

## Compatibilidade

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` · License: Apache-2.0
<!-- /automd:compat -->

Dependência em tempo de execução: `dsh-table-ingest` (`^0.2.1`).

## Extensões e uso avançado

- **Chaves compostas e tolerâncias FX**: Use chaves multicoluna e combine `abs`/`rel` para absorver diferenças de arredondamento.
- **Pipelines completos**: Integre com `dsh-table-ingest`, `dsh-pdf-table`, `dsh-bankrec`, `dsh-ap-three-way` e `dsh-finclose-workbench`.

## FAQ

**Por que escala BigInt em vez de floats do JavaScript?**
Para eliminar artefatos IEEE 754 e garantir comparações determinísticas.

**O que acontece se a pasta de saída for somente leitura?**
A conciliação conclui e retorna Markdown, `resultJson` e `workbookBase64`.

**Posso conciliar `.csv` diretamente com `.xlsx`?**
Sim. Ambos são normalizados via `dsh-table-ingest`.

## Ecossistema e interoperabilidade

Baseado em `dsh-table-ingest` e interoperável com `dsh-bankrec`, `dsh-ap-three-way`, `dsh-travel-recon` e `dsh-finclose-workbench`. Veja [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run check
```

Publicado sob a licença [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
