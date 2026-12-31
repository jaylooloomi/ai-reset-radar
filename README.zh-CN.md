<p align="center">
  <img src="assets/logo.svg" alt="AI 额度重置雷达 logo" width="96" height="96">
</p>

<h1 align="center">AI 额度重置雷达</h1>

<p align="center">
  用台湾时间的周历，追踪 <b>Codex</b>、<b>Claude</b>、<b>Gemini（Antigravity）</b>的用量额度重置与双倍用量期间。
</p>

<p align="center">
  <a href="README.md">English</a> ·
  <a href="README.zh-TW.md">繁體中文</a> ·
  <b>简体中文</b> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  <a href="https://jaylooloomi.github.io/ai-reset-radar/"><img alt="在线页面" src="https://img.shields.io/badge/在线页面-GitHub%20Pages-222?logo=github"></a>
  <a href="../../actions/workflows/pages.yml"><img alt="数据检查" src="https://github.com/jaylooloomi/ai-reset-radar/actions/workflows/pages.yml/badge.svg"></a>
  <img alt="Codex" src="https://img.shields.io/badge/Codex-追踪中-10a37f?logo=openai&logoColor=white">
  <img alt="Claude" src="https://img.shields.io/badge/Claude-追踪中-7c3aed?logo=anthropic&logoColor=white">
  <img alt="Gemini" src="https://img.shields.io/badge/Gemini%20(Antigravity)-追踪中-f59e0b?logo=googlegemini&logoColor=white">
  <a href="LICENSE"><img alt="许可 MIT" src="https://img.shields.io/badge/许可-MIT-blue"></a>
</p>

<p align="center">
  <a href="https://jaylooloomi.github.io/ai-reset-radar/?view=week"><img src="https://jaylooloomi.github.io/ai-reset-radar/calendar-week.png" alt="本周重置周历" width="900"></a>
</p>

<p align="center">
  <a href="https://jaylooloomi.github.io/ai-reset-radar/?view=month"><img src="https://jaylooloomi.github.io/ai-reset-radar/calendar-month.png" alt="本月重置月历" width="900"></a>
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

[MIT](LICENSE)
