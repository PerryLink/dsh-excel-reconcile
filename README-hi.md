# dsh-excel-reconcile

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

DeepSeek Harness (DSH) के लिए ऑफ़लाइन दो-तालिका मिलान प्लगइन: `dsh-table-ingest` के माध्यम से `.xlsx`, `.xlsm`, `.csv` और `.docx` तालिकाओं को ग्रहण करता है, BigInt पूर्णांक स्केलिंग और कॉन्फ़िगर करने योग्य सहिष्णुता के साथ मिलान करता है, और Markdown रिपोर्ट, `resultJson` व 5-शीट अंतर कार्यपुस्तिका आउटपुट करता है।

![dsh-excel-reconcile tool card](docs/assets/dsh-excel-reconcile-tool-card-2026-12-13.png)

## अवलोकन

`dsh-excel-reconcile` वित्तीय बही-खातों, परिचालन निर्यात और संरचित तालिकाओं के निर्धारित ऑफ़लाइन मिलान के लिए `excel_reconcile` टूल पंजीकृत करता है। यह घोषित प्राथमिक कुंजियों पर `full`, `left`, `inner` और `right` जॉइन का समर्थन करता है, BigInt स्केलिंग का उपयोग करता है, 8 निष्कर्ष प्रकारों पर `abs + rel * max(|A|, |B|)` सहिष्णुता लागू करता है और 5-शीट `.xlsx` कार्यपुस्तिका (`汇总`, `差异明细`, `仅A存在`, `仅B存在`, `合并结果`) बनाता है।

## त्वरित शुरुआत

1. अपने DSH कार्यक्षेत्र में प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile <name> add dsh-excel-reconcile
```

2. बंडल की गई त्वरित जांच चलाएँ:

```bash
node samples/quickstart/run.mjs --check
```

3. वैकल्पिक रूप से `cordis.patch.yml` में डिफ़ॉल्ट समायोजित करें और दो स्रोत तालिकाओं के साथ `excel_reconcile` कॉल करें।

## मुख्य क्षमताएँ

- **बहु-प्रारूप तालिका ग्रहण**: `dsh-table-ingest` के माध्यम से `.xlsx`, `.xlsm`, `.csv` और `.docx` तालिकाएँ समान रूप से पढ़ता है।
- **BigInt पूर्णांक स्केलिंग और संयुक्त सहिष्णुता**: `scale` (डिफ़ॉल्ट `2`) के साथ संख्यात्मक मानों को BigInt में स्केल करता है और `abs + rel * max(|A|, |B|)` का मूल्यांकन करता है।
- **चार जॉइन मोड और 8 निष्कर्ष प्रकार**: `full`, `left`, `inner` और `right` का समर्थन करता है और `number-diff`, `text-diff`, `date-diff`, `not-a-number`, `missing-in-a`, `missing-in-b`, `duplicate-key`, `empty-key` को वर्गीकृत करता है।
- **डुप्लिकेट-कुंजी सुरक्षा**: गलत कार्टेशियन मिलान के बजाय `duplicate-key` पंक्तियों को चिह्नित कर छोड़ देता है।
- **फ़ॉलबैक के साथ ट्रिपल आउटपुट**: Markdown रिपोर्ट, `resultJson` और 5-शीट `.xlsx` बनाता है; डिस्क लेखन विफल होने पर `workbookBase64` लौटाता है।

## यह कैसे काम करता है

![dsh-excel-reconcile workflow diagram](docs/assets/dsh-excel-reconcile-flow-v5-light.svg)

`excel_reconcile` तालिकाओं A और B को `dsh-table-ingest` से सामान्यीकृत करता है, प्राथमिक कुंजियों द्वारा अनुक्रमित करता है, सहिष्णुता के तहत मिलान करता है और Markdown सारांश, `resultJson` व 5-शीट `.xlsx` उत्सर्जित करता है।

## कमांड, टूल और UI

यह प्लगइन 1 टूल पंजीकृत करता है और कोई कस्टम Web UI या स्लैश कमांड नहीं देता:

| टूल | उद्देश्य | आउटपुट |
| --- | --- | --- |
| `excel_reconcile` | प्राथमिक कुंजियों, जॉइन मोड और सहिष्णुता के आधार पर दो तालिकाओं का मिलान करें | Markdown रिपोर्ट, `resultJson`, 5-शीट `.xlsx` (या `workbookBase64` फ़ॉलबैक) |

पूर्ण टूल स्कीमा और विकल्पों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

`cordis.patch.yml` में Schemastery डिफ़ॉल्ट कॉन्फ़िगर करें:

| कुंजी | डिफ़ॉल्ट | विवरण |
| --- | --- | --- |
| `timeoutMs` | `120000` | प्रति मिलान निष्पादन टाइमआउट (ms) |
| `scale` | `2` | BigInt पूर्णांक स्केलिंग के लिए दशमलव स्थान (`scale` से अधिक अंक काट दिए जाते हैं) |
| `diffWorkbook` | `reconcile-diff.xlsx` | 5-शीट अंतर कार्यपुस्तिका के लिए डिफ़ॉल्ट फ़ाइल नाम |

पूर्ण उदाहरणों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **ऑफ़लाइन निष्पादन**: बिना बाहरी नेटवर्क कॉल के पूरी तरह स्थानीय रूप से चलता है।
- **`scale` से अधिक ट्रंकेशन**: BigInt स्केलिंग राउंड करने के बजाय अंकों को ट्रंकेट करता है; उच्च परिशुद्धता के लिए `scale` बढ़ाएँ।
- **कोई फ़ज़ी डुप्लिकेट मिलान नहीं**: `duplicate-key` पंक्तियाँ चिह्नित कर छोड़ी जाती हैं।
- **लेखन विफलता फ़ॉलबैक**: आउटपुट पथ लिखने योग्य न होने पर भी `workbookBase64` लौटाया जाता है।

## संगतता

<!-- automd:compat -->
Node >=24.9.0 <25 | DSH >=0.4.0-alpha.1 <0.5.0-0 | License: Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **6,667** (2026-10-23 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-excel-reconcile); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

रनटाइम निर्भरता: `dsh-table-ingest` (`^0.2.1`).

## विस्तार और उन्नत उपयोग

- **मिश्रित कुंजियाँ और FX राउंडिंग**: बहु-कॉलम प्राथमिक कुंजियों और `abs`/`rel` सहिष्णुता का उपयोग करें।
- **एंड-टू-एंड पाइपलाइन**: `dsh-table-ingest` या `dsh-pdf-table` के साथ जोड़ें और `dsh-bankrec`, `dsh-ap-three-way` या `dsh-finclose-workbench` को फीड करें।

## सामान्य प्रश्न

**JavaScript फ़्लोट के बजाय BigInt पूर्णांक स्केलिंग क्यों उपयोग करें?**
IEEE 754 फ़्लोटिंग-पॉइंट गणित दशमलव मुद्रा मानों में सूक्ष्म त्रुटियाँ लाता है; BigInt निर्धारित तुलना सुनिश्चित करता है।

**यदि अंतर कार्यपुस्तिका का आउटपुट पथ केवल-पढ़ने के लिए हो तो क्या होगा?**
मिलान पूरा होता है और Markdown रिपोर्ट, `resultJson` व `workbookBase64` लौटता है।

**क्या मैं `.csv` फ़ाइल का सीधे `.xlsx` के साथ मिलान कर सकता हूँ?**
हाँ। दोनों इनपुट `dsh-table-ingest` द्वारा सामान्यीकृत होते हैं।

## पारिस्थितिकी तंत्र और अंतरसंचालनीयता

`dsh-excel-reconcile` PerryLink DSH सुइट का सामान्य तालिका मिलान घटक है। सभी प्लगइन [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) लाइसेंस के तहत जारी।

<!-- automd:footer -->
