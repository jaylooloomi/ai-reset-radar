<p align="center">
  <img src="assets/logo.svg" alt="AI 리셋 레이더 로고" width="96" height="96">
</p>

<h1 align="center">AI 리셋 레이더</h1>

<p align="center">
  <b>Codex</b>, <b>Claude</b>, <b>Gemini(Antigravity)</b>의 사용량 한도 리셋과 2배 사용량 기간을 대만 시간 기준 주간 캘린더로 추적합니다.
</p>

<p align="center">
  <a href="LICENSE"><img alt="license: MIT" src="https://img.shields.io/badge/license-MIT-blue"></a>
  <img alt="platform: web | GitHub Pages" src="https://img.shields.io/badge/platform-web%20%7C%20GitHub%20Pages-lightgrey">
  <img alt="Python: 3" src="https://img.shields.io/badge/Python-3-3776AB">
  <a href="README.md"><img alt="lang: English" src="https://img.shields.io/badge/lang-English-green"></a>
  <a href="README.zh-TW.md"><img alt="lang: 繁體中文" src="https://img.shields.io/badge/lang-繁體中文-green"></a>
  <a href="README.zh-CN.md"><img alt="lang: 简体中文" src="https://img.shields.io/badge/lang-简体中文-green"></a>
  <a href="README.ja.md"><img alt="lang: 日本語" src="https://img.shields.io/badge/lang-日本語-green"></a>
</p>

<p align="center">
  <img src="docs/images/hero.webp" alt="AI 리셋 레이더: 리셋 캘린더를 훑는 레이더" width="100%">
</p>

<p align="center">
  <a href="https://jaylooloomi.github.io/ai-reset-radar/"><b>라이브 캘린더 열기</b></a>
</p>

<p align="center">
  <a href="https://jaylooloomi.github.io/ai-reset-radar/?view=week&lang=ko"><img src="docs/screenshots/calendar-week.ko.png" alt="이번 주 리셋 캘린더" width="900"></a>
</p>

<p align="center">
  <a href="https://jaylooloomi.github.io/ai-reset-radar/?view=month&lang=ko"><img src="docs/screenshots/calendar-month.ko.png" alt="이번 달 리셋 캘린더" width="900"></a>
</p>

---

## ✨ 페이지 구성

- 📅 **월요일부터 일요일까지의 월간·주간 캘린더(처음엔 월간 보기)**. 각 날짜에 `Codex 08:04` 같은 색상 태그를 표시합니다.
- 🟧 **2배 사용량 기간 바**: Claude 연휴 2배 사용량 같은 기간을 여러 날에 걸친 바로 표시합니다.
- 🔲 **오늘 날짜는 테두리로 강조**합니다.
- 🔗 **모든 이벤트에 공개 출처 링크**가 있습니다.
- 🌐 중국어(번체), 영어, 일본어, 한국어를 지원하며, 언어를 바꿔도 레이아웃이 움직이지 않습니다.

## 🖼️ 캘린더 이미지

배포할 때마다 이번 주·이번 달 캘린더 PNG를 고정 주소에 저장합니다: `calendar-week.png` / `calendar-month.png`(`calendar.png`는 주간 캘린더 그대로)

## 🎯 범위

제공사 담당자가 공개적으로 발표한 전체 이벤트만 다룹니다. 각 계정의 5시간 또는 주간 롤링 한도는 표시하지 않습니다. 리셋은 단계적으로 적용되므로 표시 시각은 공개 게시물의 시각이며, 내 계정에 실제로 적용된 시각이 아닙니다.

## 🗂️ 데이터

수집할 때마다 [`raw-data/`](raw-data/)에 대만 시간으로 이름 붙인 전체 스냅샷을 추가합니다(예: `raw-data/2026-12-29T1030+0800.json`). GitHub Actions가 최신 스냅샷을 검증해 `data/latest.json`을 만들고 Pages를 자동 배포하며, 페이지는 `data/latest.json`을 읽습니다. 스키마는 [`data/resets.schema.json`](data/resets.schema.json)이고, 필드 설명은 [English README](README.md)의 Data 절을 참고하세요.

## 🤝 이벤트 추가·수정

```bash
pip install "jsonschema[format]"
python3 scripts/build_latest.py
```

검사를 통과하면 Pull Request를 보내 주세요. 공개 정보만 기재하고, 계정 스크린샷이나 개인 사용량은 올리지 마세요.

## ⚠️ 면책 조항

이 프로젝트는 OpenAI, Anthropic, Google과 관련이 없습니다. 제품명은 각 회사의 상표입니다.

## 📄 라이선스

[MIT](LICENSE). MIT: 작성자와 출처 링크만 남기면 자유롭게 사용, 수정, 상업적 이용이 가능합니다. MIT는 이 프로젝트 자체 코드에만 적용되며, 제3자 이름·상표·링크된 자료는 각자의 조건을 따릅니다.
