# dsh-excel-reconcile

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin offline de conciliación de dos tablas para DeepSeek Harness (DSH): ingiere `.xlsx`, `.xlsm`, `.csv` y `.docx` mediante `dsh-table-ingest`, concilia por claves primarias con escalado entero BigInt y tolerancias configurables, y genera informe Markdown, `resultJson` y un libro de diferencias de 5 hojas.

![Tarjeta de dsh-excel-reconcile](docs/assets/dsh-excel-reconcile-tool-card-2026-12-13.png)

## Descripción general

`dsh-excel-reconcile` registra la herramienta `excel_reconcile` para conciliación determinista offline de libros contables y exportaciones operativas. Admite uniones `full`, `left`, `inner` y `right`, evita errores de punto flotante con BigInt, evalúa `abs + rel * max(|A|, |B|)` y clasifica 8 tipos de hallazgos.

## Inicio rápido

1. Instala el plugin en tu espacio de trabajo DSH:

```bash
dsh plugin --profile <name> add dsh-excel-reconcile
```

### Prueba esto primero tras instalar

> 用自带样例对一次账，告诉我几处差异、分别是什么。

*(Muestra incluida: `samples/quickstart/input/ar-ledger-a.csv`)*

2. Ejecuta la verificación rápida:

```bash
node samples/quickstart/run.mjs --check
```

3. Ajusta los valores por defecto en `cordis.patch.yml` si lo necesitas y llama a `excel_reconcile`.

## Capacidades principales

- **Ingesta multiformato**: Lee `.xlsx`, `.xlsm`, `.csv` y `.docx` mediante `dsh-table-ingest`.
- **Escalado BigInt y tolerancias combinadas**: Escala números con `scale` (por defecto `2`) y evalúa `abs + rel * max(|A|, |B|)`.
- **4 modos de unión y 8 tipos de hallazgos**: `number-diff`, `text-diff`, `date-diff`, `not-a-number`, `missing-in-a`, `missing-in-b`, `duplicate-key`, `empty-key`.
- **Protección contra claves duplicadas**: Marca y omite `duplicate-key` para evitar emparejamientos cartesianos falsos.
- **Triple salida con respaldo**: Produce informe Markdown, `resultJson` y libro `.xlsx` de 5 hojas, o `workbookBase64` si no se puede escribir en disco.

## Cómo funciona

![Flujo de trabajo dsh-excel-reconcile](docs/assets/dsh-excel-reconcile-flow-v5-light.svg)

`excel_reconcile` normaliza las tablas A y B con `dsh-table-ingest`, indexa por clave primaria, compara campo por campo con BigInt y tolerancias, y genera el resumen Markdown, `resultJson` y el `.xlsx` de 5 hojas.

## Comandos, herramientas e interfaz

Registra 1 herramienta principal sin UI web ni comandos slash:

| Herramienta | Propósito | Salidas |
| --- | --- | --- |
| `excel_reconcile` | Conciliar dos tablas por claves primarias, modo de unión y tolerancias | Informe Markdown, `resultJson`, `.xlsx` de 5 hojas (o `workbookBase64`) |

Consulta [docs/configuration.md](docs/configuration.md) para los esquemas completos.

## Configuración

Configura las claves Schemastery en `cordis.patch.yml`:

| Clave | Valor por defecto | Descripción |
| --- | --- | --- |
| `timeoutMs` | `120000` | Límite de tiempo por ejecución de conciliación (ms) |
| `scale` | `2` | Decimales para escalado BigInt (trunca los dígitos excedentes) |
| `diffWorkbook` | `reconcile-diff.xlsx` | Nombre por defecto del libro `.xlsx` de 5 hojas |

Más detalles en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Ejecución offline**: Sin llamadas de red externas.
- **Truncamiento más allá de `scale`**: No redondea; aumenta `scale` para alta precisión.
- **Sin emparejamiento difuso de duplicados**: `duplicate-key` se informa y se omite.
- **Respaldo de escritura**: Si la ruta es de solo lectura, devuelve `workbookBase64`.

## Compatibilidad

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` · License: Apache-2.0
<!-- /automd:compat -->

Dependencia en tiempo de ejecución: `dsh-table-ingest` (`^0.2.1`).

## Extensiones y uso avanzado

- **Claves compuestas y tolerancias FX**: Usa claves multicolumna y combina `abs`/`rel` para absorber redondeos.
- **Integración en flujos**: Combina con `dsh-table-ingest`, `dsh-pdf-table`, `dsh-bankrec`, `dsh-ap-three-way` y `dsh-finclose-workbench`.

## FAQ

**¿Por qué escalado BigInt en lugar de flotantes de JavaScript?**
Para evitar artefactos de precisión IEEE 754 y garantizar resultados deterministas.

**¿Qué ocurre si el directorio de salida es de solo lectura?**
La conciliación finaliza y devuelve Markdown, `resultJson` y `workbookBase64`.

**¿Puedo conciliar `.csv` directamente contra `.xlsx`?**
Sí. Ambos pasan por `dsh-table-ingest` y cualquier combinación soportada funciona.

## Ecosistema e interoperabilidad

Construido sobre `dsh-table-ingest` e interoperable con `dsh-bankrec`, `dsh-ap-three-way`, `dsh-travel-recon` y `dsh-finclose-workbench`. Catálogo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run check
```

Publicado bajo licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
