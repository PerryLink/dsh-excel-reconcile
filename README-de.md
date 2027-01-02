# dsh-excel-reconcile

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Offline-Plugin für den Abgleich zweier Tabellen in DeepSeek Harness (DSH): liest `.xlsx`, `.xlsm`, `.csv` und `.docx` über `dsh-table-ingest`, gleicht nach Primärschlüsseln mit ganzzahliger BigInt-Skalierung und konfigurierbaren Toleranzen ab und erstellt einen Markdown-Bericht, `resultJson` sowie eine Differenz-Arbeitsmappe mit 5 Blättern.

![dsh-excel-reconcile Tool-Karte](docs/assets/dsh-excel-reconcile-tool-card-2026-12-13.png)

## Überblick

`dsh-excel-reconcile` registriert das Tool `excel_reconcile` für den deterministischen Offline-Abgleich von Finanzbüchern und operativen Exporten. Es unterstützt `full`, `left`, `inner` und `right` Joins, vermeidet Gleitkommafehler via BigInt, prüft `abs + rel * max(|A|, |B|)` und klassifiziert 8 Abweichungstypen.

## Schnellstart

1. Plugin im DSH-Workspace installieren:

```bash
dsh plugin --profile <name> add dsh-excel-reconcile
```

### Erster Prompt nach der Installation

> 用自带样例对一次账，告诉我几处差异、分别是什么。

*(Mitgeliefertes Beispiel: `samples/quickstart/input/ar-ledger-a.csv`)*

2. Schnellstart-Prüfung ausführen:

```bash
node samples/quickstart/run.mjs --check
```

3. Optional Standardwerte in `cordis.patch.yml` anpassen und `excel_reconcile` aufrufen.

## Kernfunktionen

- **Multiformat-Einlesen**: Liest `.xlsx`, `.xlsm`, `.csv` und `.docx` über `dsh-table-ingest`.
- **BigInt-Skalierung & kombinierte Toleranzen**: Skaliert Zahlen mit `scale` (Standard `2`) und prüft `abs + rel * max(|A|, |B|)`.
- **4 Join-Modi & 8 Abweichungstypen**: `number-diff`, `text-diff`, `date-diff`, `not-a-number`, `missing-in-a`, `missing-in-b`, `duplicate-key`, `empty-key`.
- **Duplikatschutz**: Markiert und überspringt `duplicate-key`, um falsche kartesische Zuordnungen zu verhindern.
- **Dreifache Ausgabe mit Fallback**: Markdown-Bericht, `resultJson` und 5-Blatt-`.xlsx` bzw. `workbookBase64` bei Schreibfehlern.

## Funktionsweise

![dsh-excel-reconcile Ablaufdiagramm](docs/assets/dsh-excel-reconcile-flow-v5-light.svg)

`excel_reconcile` normalisiert Tabelle A und B über `dsh-table-ingest`, indiziert nach Primärschlüsseln, vergleicht Feld für Feld mit BigInt und Toleranzen und erzeugt Markdown, `resultJson` und die 5-Blatt-`.xlsx`-Mappe.

## Befehle, Tools und UI

Registriert 1 Haupt-Tool ohne eigene Web-UI oder Slash-Befehle:

| Tool | Zweck | Ausgaben |
| --- | --- | --- |
| `excel_reconcile` | Zwei Tabellen nach Primärschlüsseln, Join-Modus und Toleranzen abgleichen | Markdown-Bericht, `resultJson`, 5-Blatt-`.xlsx` (oder `workbookBase64`) |

Vollständige Schemas finden Sie in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Schemastery-Schlüssel in `cordis.patch.yml` konfigurieren:

| Schlüssel | Standard | Beschreibung |
| --- | --- | --- |
| `timeoutMs` | `120000` | Zeitlimit pro Abgleichlauf (ms) |
| `scale` | `2` | Dezimalstellen für BigInt-Skalierung (überzählige Stellen werden abgeschnitten) |
| `diffWorkbook` | `reconcile-diff.xlsx` | Standarddateiname der 5-Blatt-Differenzmappe |

Details siehe [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen und bekannte Einschränkungen

- **Offline-Ausführung**: Keine externen Netzwerkaufrufe.
- **Abschneiden ab `scale`**: Kein Runden; für höhere Genauigkeit `scale` explizit erhöhen.
- **Kein unscharfes Duplikat-Matching**: `duplicate-key` wird gemeldet und übersprungen.
- **Schreib-Fallback**: Bei schreibgeschütztem Ziel wird `workbookBase64` zurückgegeben.

## Kompatibilität

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` · License: Apache-2.0
<!-- /automd:compat -->

Laufzeitabhängigkeit: `dsh-table-ingest` (`^0.2.1`).

## Erweiterungen und fortgeschrittene Nutzung

- **Zusammengesetzte Schlüssel & FX-Toleranzen**: Duplikate mit Mehrspaltenschlüsseln vermeiden und Rundungsdifferenzen per `abs`/`rel` abfangen.
- **Pipelines**: Kombinierbar mit `dsh-table-ingest`, `dsh-pdf-table`, `dsh-bankrec`, `dsh-ap-three-way` und `dsh-finclose-workbench`.

## FAQ

**Warum BigInt-Skalierung statt JavaScript-Floats?**
Um IEEE-754-Genauigkeitsartefakte zu vermeiden und deterministische Ergebnisse zu sichern.

**Schlägt der Abgleich bei schreibgeschütztem Zielordner fehl?**
Nein. Es werden Markdown, `resultJson` und `workbookBase64` zurückgegeben.

**Kann man `.csv` direkt mit `.xlsx` abgleichen?**
Ja, beide Formate werden über `dsh-table-ingest` normalisiert.

## Ökosystem und Interoperabilität

Baut auf `dsh-table-ingest` auf und arbeitet mit `dsh-bankrec`, `dsh-ap-three-way`, `dsh-travel-recon` und `dsh-finclose-workbench` zusammen. Katalog: [docs/family.md](docs/family.md).

## Entwicklung und Lizenz

```bash
pnpm install
pnpm run check
```

Veröffentlicht unter [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
