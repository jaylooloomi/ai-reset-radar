<p align="center">
  <img src="assets/logo.svg" alt="AI 额度重置雷达 logo" width="96" height="96">
</p>

<h1 align="center">AI 额度重置雷达</h1>

<p align="center">
  用台湾时间的周历，追踪 <b>Codex</b>、<b>Claude</b>、<b>Gemini（Antigravity）</b>的用量额度重置与双倍用量期间。
</p>

<p align="center">
  <a href="LICENSE"><img alt="license: MIT" src="https://img.shields.io/badge/license-MIT-blue"></a>
  <img alt="platform: web | GitHub Pages" src="https://img.shields.io/badge/platform-web%20%7C%20GitHub%20Pages-lightgrey">
  <img alt="Python: 3" src="https://img.shields.io/badge/Python-3-3776AB">
  <a href="README.md"><img alt="lang: English" src="https://img.shields.io/badge/lang-English-green"></a>
  <a href="README.zh-TW.md"><img alt="lang: 繁體中文" src="https://img.shields.io/badge/lang-繁體中文-green"></a>
  <a href="README.ja.md"><img alt="lang: 日本語" src="https://img.shields.io/badge/lang-日本語-green"></a>
  <a href="README.ko.md"><img alt="lang: 한국어" src="https://img.shields.io/badge/lang-한국어-green"></a>
</p>

<p align="center">
  <img src="docs/images/hero.webp" alt="AI 额度重置雷达：雷达扫过重置月历" width="100%">
</p>

<p align="center">
  <a href="https://jaylooloomi.github.io/ai-reset-radar/"><b>打开在线月历</b></a>
</p>

---

## ✨ 页面内容

- 📅 **周一到周日的月历与周历（打开默认是月历）**，每天列出带颜色的小标签，例如 `Codex 08:04`、`Gemini 05:11`。
- 🟧 **双倍用量底条**：像 Claude 假期双倍用量这样的期间，会画成横跨多天的底条。
- 🔲 **今天会被框出来**。
- 🔗 **每条事件都附公开来源**。

## 🖼️ 周历截图

每次发布都会生成本周周历和本月月历的 PNG：`calendar-week.png` / `calendar-month.png`（`calendar.png` 仍是周历）

## 🎯 范围

只收录供应商人员公开宣布的全站事件。你自己账号的 5 小时或每周滚动窗口不会显示在这里。重置是分批推送的，页面上的时间是公开帖子的时间，不是你账号实际恢复的那一刻。

## 🗂️ 数据

每次收集在 [`raw-data/`](raw-data/) 新增一份完整快照，用台湾时间命名（例如 `raw-data/2026-12-29T1030+0800.json`）。GitHub Actions 验证最新快照后生成 `data/latest.json` 并自动发布 Pages，页面读取 `data/latest.json`。格式见 [`data/resets.schema.json`](data/resets.schema.json)。字段说明请看 [English README](README.md) 的 Data 一节。

## 🤝 新增或修正事件

```bash
pip install "jsonschema[format]"
python3 scripts/build_latest.py
```

检查通过后提交 Pull Request。只放公开信息，不要放账号截图或个人用量数字。

## ⚠️ 免责声明

本项目与 OpenAI、Anthropic、Google 无关，产品名称为各公司商标。

## 📄 许可

[MIT](LICENSE)。MIT，可自由使用、修改、商用，只要附上作者与来源链接即可。MIT 只适用本项目自有代码，第三方名称、商标与链接内容保留原授权。
