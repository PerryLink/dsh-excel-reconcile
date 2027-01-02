# dsh-excel-reconcile

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin hors ligne de rapprochement de deux tableaux pour DeepSeek Harness (DSH) : lit `.xlsx`, `.xlsm`, `.csv` et `.docx` via `dsh-table-ingest`, rapproche par clés primaires avec mise à l'échelle entière BigInt et tolérances configurables, et produit un rapport Markdown, `resultJson` et un classeur d'écarts à 5 onglets.

![Carte dsh-excel-reconcile](docs/assets/dsh-excel-reconcile-tool-card-2026-12-13.png)

## Vue d'ensemble

`dsh-excel-reconcile` enregistre l'outil `excel_reconcile` pour le rapprochement déterministe hors ligne de journaux financiers et d'exports opérationnels. Il gère les jointures `full`, `left`, `inner` et `right`, évite les erreurs flottantes grâce à BigInt, applique `abs + rel * max(|A|, |B|)` et classe 8 types d'écarts.

## Démarrage rapide

1. Installer le plugin dans votre espace DSH :

```bash
dsh plugin --profile <name> add dsh-excel-reconcile
```

### Premier prompt à essayer

> 用自带样例对一次账，告诉我几处差异、分别是什么。

*(Exemple inclus : `samples/quickstart/input/ar-ledger-a.csv`)*

2. Lancer la vérification rapide :

```bash
node samples/quickstart/run.mjs --check
```

3. Ajuster les valeurs par défaut dans `cordis.patch.yml` si besoin, puis appeler `excel_reconcile`.

## Capacités principales

- **Ingestion multiformat** : Lit `.xlsx`, `.xlsm`, `.csv` et `.docx` via `dsh-table-ingest`.
- **Mise à l'échelle BigInt et tolérances combinées** : Met les nombres à l'échelle via `scale` (défaut `2`) et évalue `abs + rel * max(|A|, |B|)`.
- **4 jointures et 8 types d'écarts** : `number-diff`, `text-diff`, `date-diff`, `not-a-number`, `missing-in-a`, `missing-in-b`, `duplicate-key`, `empty-key`.
- **Protection des doublons** : Signale et ignore `duplicate-key` pour éviter les faux produits cartésiens.
- **Triple sortie avec repli** : Génère Markdown, `resultJson` et un `.xlsx` à 5 onglets, ou `workbookBase64` en cas d'échec d'écriture.

## Fonctionnement

![Flux dsh-excel-reconcile](docs/assets/dsh-excel-reconcile-flow-v5-light.svg)

`excel_reconcile` normalise les tables A et B via `dsh-table-ingest`, indexe par clés primaires, compare champ par champ avec BigInt et tolérances, et génère le rapport Markdown, `resultJson` et le `.xlsx` à 5 onglets.

## Commandes, outils et interface

Enregistre 1 outil principal sans UI web ni commande slash :

| Outil | Rôle | Sorties |
| --- | --- | --- |
| `excel_reconcile` | Rapprocher deux tableaux par clés primaires, jointure et tolérances | Rapport Markdown, `resultJson`, `.xlsx` 5 onglets (ou `workbookBase64`) |

Voir [docs/configuration.md](docs/configuration.md) pour les schémas complets.

## Configuration

Configurer les clés Schemastery dans `cordis.patch.yml` :

| Clé | Défaut | Description |
| --- | --- | --- |
| `timeoutMs` | `120000` | Délai d'exécution par rapprochement (ms) |
| `scale` | `2` | Décimales de mise à l'échelle BigInt (troncature au-delà) |
| `diffWorkbook` | `reconcile-diff.xlsx` | Nom par défaut du classeur `.xlsx` à 5 onglets |

Détails dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Exécution hors ligne** : Aucun appel réseau externe.
- **Troncature au-delà de `scale`** : Pas d'arrondi ; augmentez `scale` pour plus de précision.
- **Pas de rapprochement flou des doublons** : `duplicate-key` est signalé et ignoré.
- **Repli d'écriture** : Retourne `workbookBase64` si le chemin est en lecture seule.

## Compatibilité

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` · License: Apache-2.0
<!-- /automd:compat -->

Dépendance d'exécution : `dsh-table-ingest` (`^0.2.1`).

## Extensions et usage avancé

- **Clés composites et tolérances FX** : Éliminez les doublons avec des clés multi-colonnes et absorbez les arrondis avec `abs`/`rel`.
- **Chaînes complètes** : Associez à `dsh-table-ingest`, `dsh-pdf-table`, `dsh-bankrec`, `dsh-ap-three-way` et `dsh-finclose-workbench`.

## FAQ

**Pourquoi BigInt plutôt que les flottants JavaScript ?**
Pour éviter les imprécisions IEEE 754 et garantir des résultats déterministes.

**Le rapprochement échoue-t-il si le dossier de sortie est en lecture seule ?**
Non. Il se termine et retourne Markdown, `resultJson` et `workbookBase64`.

**Peut-on rapprocher un `.csv` directement avec un `.xlsx` ?**
Oui, grâce à la normalisation par `dsh-table-ingest`.

## Écosystème et interopérabilité

Basé sur `dsh-table-ingest` et interopérable avec `dsh-bankrec`, `dsh-ap-three-way`, `dsh-travel-recon` et `dsh-finclose-workbench`. Catalogue dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run check
```

Publié sous licence [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
