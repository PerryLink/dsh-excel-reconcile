# dsh-excel-reconcile

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness (DSH) के लिए ऑफ़लाइन दो-तालिका मिलान प्लगइन: `dsh-table-ingest` के माध्यम से `.xlsx`, `.xlsm`, `.csv` और `.docx` तालिकाओं को पढ़ता है, प्राथमिक कुंजियों और सहनशीलता (tolerance) पर BigInt पूर्णांक स्केलिंग से मिलान करता है, और Markdown रिपोर्ट, `resultJson` व 5-शीट अंतर वर्कबुक बनाता है।

![dsh-excel-reconcile टूल कार्ड](docs/assets/dsh-excel-reconcile-tool-card-2026-12-13.png)

## अवलोकन

`dsh-excel-reconcile` वित्तीय खाता-बही और संचालन डेटा के निर्धारणात्मक ऑफ़लाइन मिलान हेतु `excel_reconcile` टूल पंजीकृत करता है। यह `full`, `left`, `inner` और `right` जॉइन का समर्थन करता है, फ्लोटिंग-पॉइंट त्रुटि से बचने के लिए BigInt स्केलिंग का उपयोग करता है, `abs + rel * max(|A|, |B|)` सहनशीलता लागू करता है और 8 प्रकार की असंगतियाँ वर्गीकृत करता है।

## त्वरित शुरुआत

1. अपने DSH वर्कस्पेस में प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile <name> add dsh-excel-reconcile
```

### इंस्टॉल के बाद पहला प्रॉम्प्ट

> 用自带样例对一次账，告诉我几处差异、分别是什么。

*(अंतर्निहित नमूना: `samples/quickstart/input/ar-ledger-a.csv`)*

2. क्विकस्टार्ट सत्यापन चलाएँ:

```bash
node samples/quickstart/run.mjs --check
```

3. आवश्यकतानुसार `cordis.patch.yml` में डिफ़ॉल्ट मान सेट करें और `excel_reconcile` कॉल करें।

## मुख्य क्षमताएँ

- **मल्टी-फ़ॉर्मेट तालिका इनपुट**: `dsh-table-ingest` के जरिए `.xlsx`, `.xlsm`, `.csv` और `.docx` पढ़ता है।
- **BigInt स्केलिंग और दोहरी सहनशीलता**: `scale` (डिफ़ॉल्ट `2`) के साथ पूर्णांक तुलना और `abs + rel * max(|A|, |B|)` सहनशीलता।
- **4 जॉइन मोड और 8 अंतर प्रकार**: `number-diff`, `text-diff`, `date-diff`, `not-a-number`, `missing-in-a`, `missing-in-b`, `duplicate-key`, `empty-key`।
- **डुप्लिकेट कुंजी सुरक्षा**: `duplicate-key` को फ़्लैग कर छोड़ देता है ताकि गलत जोड़ी न बने।
- **त्रि-स्तरीय आउटपुट व फ़ॉलबैक**: Markdown, `resultJson` और 5-शीट `.xlsx`; लिखने में विफलता पर `workbookBase64` लौटता है।

## यह कैसे काम करता है

![dsh-excel-reconcile कार्यप्रवाह](docs/assets/dsh-excel-reconcile-flow-v5-light.svg)

`excel_reconcile` दोनों फ़ाइलों को `dsh-table-ingest` से सामान्य बनाता है, प्राथमिक कुंजी से इंडेक्स करता है, फ़ील्ड दर फ़ील्ड तुलना करता है और Markdown, `resultJson` व 5-शीट अंतर `.xlsx` तैयार करता है।

## कमांड, टूल और UI

यह प्लगइन बिना किसी अलग Web UI या स्लैश कमांड के 1 कोर टूल पंजीकृत करता है:

| टूल | उद्देश्य | आउटपुट |
| --- | --- | --- |
| `excel_reconcile` | प्राथमिक कुंजी, जॉइन मोड और सहनशीलता से दो तालिकाओं का मिलान | Markdown रिपोर्ट, `resultJson`, 5-शीट `.xlsx` (या `workbookBase64`) |

विस्तृत स्कीमा [docs/configuration.md](docs/configuration.md) में देखें।

## कॉन्फ़िगरेशन

`cordis.patch.yml` में निम्नलिखित Schemastery कुंजियाँ कॉन्फ़िगर करें:

| कुंजी | डिफ़ॉल्ट | विवरण |
| --- | --- | --- |
| `timeoutMs` | `120000` | एकल मिलान निष्पादन समय-सीमा (ms) |
| `scale` | `2` | BigInt दशमलव स्केलिंग स्थान (अतिरिक्त अंक काटे जाते हैं) |
| `diffWorkbook` | `reconcile-diff.xlsx` | 5-शीट अंतर वर्कबुक का डिफ़ॉल्ट फ़ाइलनाम |

अधिक जानकारी हेतु [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **ऑफ़लाइन निष्पादन**: कोई बाहरी नेटवर्क कॉल नहीं।
- **काटने का नियम**: `scale` से आगे के दशमलव राउंड नहीं बल्कि ट्रंकेट होते हैं।
- **अस्पष्ट डुप्लिकेट मिलान नहीं**: `duplicate-key` पंक्तियाँ छोड़ दी जाती हैं और रिपोर्ट की जाती हैं।
- **फ़ॉलबैक**: आउटपुट पथ रीड-ओनली होने पर `workbookBase64` लौटता है।

## संगतता

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` · License: Apache-2.0
<!-- /automd:compat -->

रनटाइम निर्भरता: `dsh-table-ingest` (`^0.2.1`)।

## एक्सटेंशन और उन्नत उपयोग

- **मिश्रित कुंजियाँ और सहनशीलता**: डुप्लिकेट हटाने के लिए बहु-स्तंभ कुंजियाँ और FX अंतर हेतु `abs`/`rel` उपयोग करें।
- **पाइपलाइन एकीकरण**: `dsh-table-ingest`/`dsh-pdf-table` के बाद `dsh-bankrec`, `dsh-ap-three-way` या `dsh-finclose-workbench` के साथ जोड़ें।

## FAQ

**JavaScript फ्लोट के बजाय BigInt स्केलिंग क्यों?**
दशमलव मुद्रा गणनाओं में फ्लोटिंग-पॉइंट त्रुटि से बचने और सटीक परिणाम सुनिश्चित करने के लिए।

**क्या लिखने की अनुमति न होने पर मिलान विफल हो जाता है?**
नहीं। Markdown, `resultJson` और `workbookBase64` फिर भी लौटते हैं।

**क्या `.csv` और `.xlsx` की सीधी तुलना संभव है?**
हाँ, `dsh-table-ingest` सभी समर्थित फ़ॉर्मेट को समान रूप में पढ़ता है।

## पारिस्थितिकी तंत्र और अंतरसंचालनीयता

`dsh-excel-reconcile`, `dsh-table-ingest` पर आधारित है और `dsh-bankrec`, `dsh-ap-three-way`, `dsh-travel-recon`, `dsh-finclose-workbench` के साथ काम करता है। पूरी सूची [docs/family.md](docs/family.md) में है।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) लाइसेंस के अंतर्गत जारी।

<!-- automd:footer -->
<!-- /automd:footer -->
