# dsh-excel-reconcile

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

Complemento sin conexión de conciliación de dos tablas para DeepSeek Harness (DSH): ingiere tablas `.xlsx`, `.xlsm`, `.csv` y `.docx` mediante `dsh-table-ingest`, concilia por claves primarias declaradas con escalado entero BigInt y tolerancias configurables, y genera un informe Markdown, `resultJson` y un libro de diferencias de 5 hojas.

![dsh-excel-reconcile tool card](docs/assets/dsh-excel-reconcile-tool-card-2026-12-13.png)

## Descripción general

`dsh-excel-reconcile` registra la herramienta `excel_reconcile` para la conciliación determinista sin conexión de libros contables, exportaciones operativas y tablas estructuradas. Admite uniones `full`, `left`, `inner` y `right` sobre claves primarias declaradas, utiliza escalado entero BigInt para evitar errores de punto flotante, aplica tolerancias `abs + rel * max(|A|, |B|)` en 8 tipos de hallazgos y genera un informe Markdown, `resultJson` estructurado y un libro `.xlsx` de 5 hojas (`汇总`, `差异明细`, `仅A存在`, `仅B存在`, `合并结果`).

## Inicio rápido

1. Instale el complemento en su espacio de trabajo DSH:

```bash
dsh plugin --profile <name> add dsh-excel-reconcile
```

2. Ejecute la verificación rápida incluida:

```bash
node samples/quickstart/run.mjs --check
```

3. Opcionalmente ajuste los valores predeterminados en `cordis.patch.yml` y llame a `excel_reconcile` con sus dos tablas de origen, columnas de clave primaria y reglas de comparación de campos.

## Capacidades principales

- **Ingesta multiformato**: Lee de forma uniforme tablas `.xlsx`, `.xlsm`, `.csv` y `.docx` mediante `dsh-table-ingest`.
- **Escalado entero BigInt y tolerancias combinadas**: Escala valores numéricos a enteros BigInt usando `scale` (predeterminado `2`) sin deriva de punto flotante, evaluando tolerancias `abs + rel * max(|A|, |B|)`.
- **Cuatro modos de unión y 8 tipos de hallazgos**: Admite `full`, `left`, `inner` y `right` y clasifica `number-diff`, `text-diff`, `date-diff`, `not-a-number`, `missing-in-a`, `missing-in-b`, `duplicate-key` y `empty-key`.
- **Seguridad ante claves duplicadas**: Marca y omite filas `duplicate-key` en lugar de crear falsos cruces cartesianos.
- **Triple salida con respaldo**: Produce un informe Markdown, `resultJson` y un libro `.xlsx` de 5 hojas, usando `workbookBase64` si falla la escritura en disco.

## Cómo funciona

![dsh-excel-reconcile workflow diagram](docs/assets/dsh-excel-reconcile-flow-v5-light.svg)

`excel_reconcile` normaliza las tablas A y B mediante `dsh-table-ingest`, indexa filas por claves primarias declaradas marcando claves vacías o duplicadas, compara fila por fila (números escalados BigInt, texto, fechas) bajo tolerancias configuradas y emite el resumen Markdown, `resultJson` y el libro `.xlsx` de 5 hojas.

## Comandos, herramientas e interfaz

Este complemento registra 1 herramienta y ninguna interfaz web ni comandos de barra personalizados:

| Herramienta | Propósito | Salidas |
| --- | --- | --- |
| `excel_reconcile` | Concilia dos tablas `.xlsx`/`.xlsm`/`.csv`/`.docx` por claves primarias, modo de unión y tolerancias | Informe Markdown, `resultJson`, `.xlsx` de diferencias de 5 hojas (o respaldo `workbookBase64`) |

Consulte [docs/configuration.md](docs/configuration.md) para los esquemas completos, definiciones de hallazgos y opciones.

## Configuración

Configure los valores predeterminados de Schemastery en `cordis.patch.yml`:

| Clave | Predeterminado | Descripción |
| --- | --- | --- |
| `timeoutMs` | `120000` | Tiempo límite de ejecución por conciliación (ms) |
| `scale` | `2` | Decimales para el escalado entero BigInt (los dígitos más allá de `scale` se truncan) |
| `diffWorkbook` | `reconcile-diff.xlsx` | Nombre de archivo predeterminado para el libro de diferencias de 5 hojas |

Consulte [docs/configuration.md](docs/configuration.md) para ejemplos completos y anulaciones por llamada.

## Límites de seguridad, permisos y limitaciones conocidas

- **Ejecución sin conexión**: Se ejecuta localmente sin llamadas de red externas.
- **Truncamiento más allá de `scale`**: El escalado BigInt trunca los dígitos más allá de `scale` en lugar de redondear; aumente `scale` explícitamente para tasas o importes de alta precisión.
- **Sin coincidencia difusa de duplicados**: Las filas con `duplicate-key` se marcan y omiten; desduplique claves o use claves compuestas antes.
- **Respaldo ante fallo de escritura**: Si la ruta de salida no permite escritura, la conciliación igualmente finaliza y devuelve `workbookBase64`.

## Compatibilidad

<!-- automd:compat -->
Node >=24.9.0 <25 | DSH >=0.4.0-alpha.1 <0.5.0-0 | License: Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **6,667** (2026-10-23 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-excel-reconcile); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

Dependencia en tiempo de ejecución: `dsh-table-ingest` (`^0.2.1`).

## Extensiones y uso avanzado

- **Claves compuestas y redondeo FX**: Use claves primarias multicolumna para eliminar duplicados y combine tolerancias `abs`/`rel`.
- **Canalizaciones integrales**: Combine con `dsh-table-ingest` o `dsh-pdf-table` aguas arriba y alimente `dsh-bankrec`, `dsh-ap-three-way` o `dsh-finclose-workbench`.

## Preguntas frecuentes

**¿Por qué usar escalado entero BigInt en lugar de flotantes de JavaScript?**
La aritmética IEEE 754 introduce imprecisiones en valores decimales monetarios. Escalar a enteros BigInt garantiza comparaciones deterministas.

**¿Qué ocurre si la ruta de salida del libro es de solo lectura?**
La conciliación finaliza y devuelve el informe Markdown, `resultJson` y `workbookBase64`.

**¿Puedo conciliar un `.csv` directamente con un libro `.xlsx`?**
Sí. Ambas entradas se normalizan mediante `dsh-table-ingest`.

## Ecosistema e interoperabilidad

`dsh-excel-reconcile` es el componente general de conciliación de tablas en la suite DSH de PerryLink, compatible con `dsh-bankrec`, `dsh-ap-three-way`, `dsh-travel-recon` y `dsh-finclose-workbench`. Consulte todos los complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run check
```

Publicado bajo la licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
