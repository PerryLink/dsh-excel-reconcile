# dsh-excel-reconcile

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness(DSH)용 오프라인 2표 대사 플러그인입니다. `dsh-table-ingest`로 `.xlsx` / `.xlsm` / `.csv` / `.docx` 표를 읽고 기본 키와 허용 오차에 따라 BigInt 정수 스케일링으로 비교하여 Markdown 보고서, `resultJson`, 5개 시트 차이 워크북을 출력합니다.

![dsh-excel-reconcile 도구 카드](docs/assets/dsh-excel-reconcile-tool-card-2026-12-13.png)

## 개요

`dsh-excel-reconcile`은 재무 원장과 시스템 내보내기 표를 결정적으로 오프라인 대사하는 `excel_reconcile` 도구를 제공합니다. `full` / `left` / `inner` / `right` 조인을 지원하고 BigInt 정수 스케일링으로 부동소수점 오차를 제거하며 `abs + rel * max(|A|, |B|)` 허용 오차로 8가지 차이를 분류합니다.

## 빠른 시작

1. DSH 워크스페이스에 설치:

```bash
dsh plugin --profile <name> add dsh-excel-reconcile
```

### 설치 후 첫 질문 예시

> 用自带样例对一次账，告诉我几处差异、分别是什么。

*(내장 샘플: `samples/quickstart/input/ar-ledger-a.csv`)*

2. 내장 빠른 시작 검증 실행:

```bash
node samples/quickstart/run.mjs --check
```

3. 필요 시 `cordis.patch.yml`에서 기본 정밀도와 출력 파일명을 설정한 뒤 `excel_reconcile`을 호출하세요.

## 핵심 기능

- **다중 형식 표 수집**: `dsh-table-ingest`를 통해 `.xlsx`, `.xlsm`, `.csv`, `.docx`를 일관되게 읽습니다.
- **BigInt 정수 스케일링 및 복합 허용 오차**: `scale`(기본 `2`)로 정수화하여 `abs + rel * max(|A|, |B|)` 규칙으로 비교합니다.
- **4가지 조인 모드 및 8가지 차이 유형**: `full` / `left` / `inner` / `right` 조인과 `number-diff`, `text-diff`, `date-diff`, `not-a-number`, `missing-in-a`, `missing-in-b`, `duplicate-key`, `empty-key`를 구분합니다.
- **중복 키 보호**: `duplicate-key`를 감지해 건너뛰며 카티전 곱 오탐을 방지합니다.
- **3종 출력 및 폴백**: Markdown 보고서, `resultJson`, 5개 시트 차이 워크북을 생성하며 쓰기 실패 시 `workbookBase64`를 반환합니다.

## 작동 방식

![dsh-excel-reconcile 워크플로](docs/assets/dsh-excel-reconcile-flow-v5-light.svg)

`excel_reconcile`은 `dsh-table-ingest`로 A·B 파일을 정규화하고 기본 키 인덱스를 구축하여 빈 키와 중복 키를 표시한 뒤 일치 행을 필드별로 비교해 Markdown, `resultJson`, 5개 시트 `.xlsx` 워크북을 출력합니다.

## 명령어, 도구 및 UI

별도의 Web UI나 슬래시 명령 없이 핵심 도구 1개를 등록합니다:

| 도구명 | 역할 | 주요 출력 |
| --- | --- | --- |
| `excel_reconcile` | 기본 키·조인 모드·허용 오차 기준으로 두 표 대사 | Markdown 보고서, `resultJson`, 5개 시트 `.xlsx`(또는 `workbookBase64`) |

전체 스키마와 옵션은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 설정

`cordis.patch.yml`에서 아래 Schemastery 키를 설정할 수 있습니다:

| 설정 키 | 기본값 | 설명 |
| --- | --- | --- |
| `timeoutMs` | `120000` | 단일 대사 실행 타임아웃(ms) |
| `scale` | `2` | BigInt 스케일링 소수 자릿수(초과분 절사) |
| `diffWorkbook` | `reconcile-diff.xlsx` | 5개 시트 차이 워크북 기본 파일명 |

자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **오프라인 로컬 실행**: 외부 네트워크로 데이터를 전송하지 않습니다.
- **절사 규칙**: `scale` 초과 자릿수는 반올림이 아닌 절사되므로 고정밀 비교 시 `scale`을 높이세요.
- **중복 키 모호 매칭 없음**: `duplicate-key`는 자동 추측 없이 건너뛰고 보고합니다.
- **쓰기 실패 폴백**: 출력 경로가 읽기 전용이어도 대사는 완료되며 `workbookBase64`가 반환됩니다.

## 호환성

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` · License: Apache-2.0
<!-- /automd:compat -->

런타임 의존성: `dsh-table-ingest` (`^0.2.1`).

## 확장 및 고급 사용법

- **복합 키와 허용 오차**: 복합 기본 키로 중복을 없애고 `abs`/`rel`로 환차 단수를 흡수할 수 있습니다.
- **파이프라인 연계**: `dsh-table-ingest`, `dsh-pdf-table` 결과를 대사한 뒤 `dsh-bankrec`, `dsh-ap-three-way`, `dsh-finclose-workbench`로 전달합니다.

## FAQ

**JavaScript 기본 부동소수점을 쓰지 않는 이유는?**
부동소수점 오차를 방지하고 BigInt 정수 연산으로 재현 가능한 결과를 보장하기 위해서입니다.

**출력 디렉터리에 쓰기 권한이 없으면 실패하나요?**
아니요. Markdown, `resultJson`, `workbookBase64`가 정상 반환됩니다.

**`.csv`와 `.xlsx`를 교차 형식으로 바로 대사할 수 있나요?**
네. `dsh-table-ingest`가 공통 형식으로 정규화하므로 지원 형식 조합 모두 가능합니다.

## 생태계 및 상호 운용성

`dsh-excel-reconcile`은 `dsh-table-ingest` 기반이며 `dsh-bankrec`, `dsh-ap-three-way`, `dsh-travel-recon`, `dsh-finclose-workbench`와 연동됩니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.

<!-- automd:footer -->
<!-- /automd:footer -->
