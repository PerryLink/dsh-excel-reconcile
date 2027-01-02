# dsh-excel-reconcile

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Офлайн-плагин сверки двух таблиц для DeepSeek Harness (DSH): читает `.xlsx`, `.xlsm`, `.csv` и `.docx` через `dsh-table-ingest`, сверяет по первичным ключам с целочисленным масштабированием BigInt и настраиваемыми допусками, формирует Markdown-отчёт, `resultJson` и книгу расхождений на 5 листов.

![Карточка dsh-excel-reconcile](docs/assets/dsh-excel-reconcile-tool-card-2026-12-13.png)

## Обзор

`dsh-excel-reconcile` регистрирует инструмент `excel_reconcile` для детерминированной офлайн-сверки финансовых реестров и операционных выгрузок. Поддерживает соединения `full`, `left`, `inner` и `right`, исключает ошибки с плавающей точкой через BigInt, применяет допуск `abs + rel * max(|A|, |B|)` и классифицирует 8 типов расхождений.

## Быстрый старт

1. Установите плагин в рабочее пространство DSH:

```bash
dsh plugin --profile <name> add dsh-excel-reconcile
```

### Попробуйте после установки

> 用自带样例对一次账，告诉我几处差异、分别是什么。

*(Встроенный пример: `samples/quickstart/input/ar-ledger-a.csv`)*

2. Запустите быструю проверку:

```bash
node samples/quickstart/run.mjs --check
```

3. При необходимости настройте значения по умолчанию в `cordis.patch.yml` и вызовите `excel_reconcile`.

## Основные возможности

- **Чтение разных форматов**: Загружает `.xlsx`, `.xlsm`, `.csv` и `.docx` через `dsh-table-ingest`.
- **Масштабирование BigInt и комбинированные допуски**: Масштабирует числа по `scale` (по умолчанию `2`) и проверяет `abs + rel * max(|A|, |B|)`.
- **4 режима соединения и 8 типов расхождений**: `number-diff`, `text-diff`, `date-diff`, `not-a-number`, `missing-in-a`, `missing-in-b`, `duplicate-key`, `empty-key`.
- **Защита от дублирующихся ключей**: Помечает и пропускает `duplicate-key`, предотвращая ложные пары.
- **Тройной вывод с резервным вариантом**: Markdown-отчёт, `resultJson` и `.xlsx` на 5 листов (или `workbookBase64` при ошибке записи).

## Как это работает

![Схема работы dsh-excel-reconcile](docs/assets/dsh-excel-reconcile-flow-v5-light.svg)

`excel_reconcile` нормализует таблицы A и B через `dsh-table-ingest`, индексирует по первичным ключам, сравнивает поля с BigInt и допусками и выдаёт Markdown, `resultJson` и `.xlsx` на 5 листов.

## Команды, инструменты и интерфейс

Регистрирует 1 основной инструмент без отдельного Web UI и slash-команд:

| Инструмент | Назначение | Вывод |
| --- | --- | --- |
| `excel_reconcile` | Сверка двух таблиц по первичным ключам, режиму соединения и допускам | Отчёт Markdown, `resultJson`, `.xlsx` на 5 листов (или `workbookBase64`) |

Полные схемы см. в [docs/configuration.md](docs/configuration.md).

## Конфигурация

Настройте ключи Schemastery в `cordis.patch.yml`:

| Ключ | По умолчанию | Описание |
| --- | --- | --- |
| `timeoutMs` | `120000` | Лимит времени на одну сверку (мс) |
| `scale` | `2` | Знаки после запятой для BigInt (лишние отбрасываются) |
| `diffWorkbook` | `reconcile-diff.xlsx` | Имя файла книги расхождений на 5 листов по умолчанию |

Подробности в [docs/configuration.md](docs/configuration.md).

## Границы безопасности, права и известные ограничения

- **Офлайн-выполнение**: Нет внешних сетевых запросов.
- **Усечение сверх `scale`**: Округление не выполняется; увеличьте `scale` для высокой точности.
- **Без нечёткого сопоставления дублей**: `duplicate-key` отмечается и пропускается.
- **Резервный вывод**: При недоступности записи возвращается `workbookBase64`.

## Совместимость

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` · License: Apache-2.0
<!-- /automd:compat -->

Зависимость времени выполнения: `dsh-table-ingest` (`^0.2.1`).

## Расширения и продвинутое использование

- **Составные ключи и допуски FX**: Используйте составные ключи и комбинируйте `abs`/`rel` для округления.
- **Сквозные цепочки**: Сочетается с `dsh-table-ingest`, `dsh-pdf-table`, `dsh-bankrec`, `dsh-ap-three-way` и `dsh-finclose-workbench`.

## FAQ

**Почему BigInt вместо чисел с плавающей точкой JavaScript?**
Чтобы исключить артефакты точности IEEE 754 и обеспечить воспроизводимые результаты.

**Завершится ли сверка с ошибкой, если папка вывода только для чтения?**
Нет. Сверка завершится и вернёт Markdown, `resultJson` и `workbookBase64`.

**Можно ли напрямую сверять `.csv` и `.xlsx`?**
Да, оба формата нормализуются через `dsh-table-ingest`.

## Экосистема и совместимость

Построен на базе `dsh-table-ingest` и совместим с `dsh-bankrec`, `dsh-ap-three-way`, `dsh-travel-recon` и `dsh-finclose-workbench`. Каталог: [docs/family.md](docs/family.md).

## Разработка и лицензия

```bash
pnpm install
pnpm run check
```

Лицензия [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
