<p align="center">
  <img src="assets/logo.svg" alt="AI Reset Radar ロゴ" width="96" height="96">
</p>

<h1 align="center">AI Reset Radar</h1>

<p align="center">
  <b>Codex</b>・<b>Claude</b>・<b>Gemini（Antigravity）</b>の利用上限リセットと 2 倍利用期間を、台湾時間の週カレンダーで追跡します。
</p>

<p align="center">
  <a href="README.md">English</a> ·
  <a href="README.zh-TW.md">繁體中文</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <b>日本語</b> ·
  <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  <a href="https://jaylooloomi.github.io/ai-reset-radar/"><img alt="公開ページ" src="https://img.shields.io/badge/公開ページ-GitHub%20Pages-222?logo=github"></a>
  <a href="../../actions/workflows/pages.yml"><img alt="データ検証" src="https://github.com/jaylooloomi/ai-reset-radar/actions/workflows/pages.yml/badge.svg"></a>
  <img alt="Codex" src="https://img.shields.io/badge/Codex-追跡中-ffffff?logo=openai&logoColor=black">
  <img alt="Claude" src="https://img.shields.io/badge/Claude-追跡中-f59e0b?logo=anthropic&logoColor=white">
  <img alt="Gemini" src="https://img.shields.io/badge/Gemini%20(Antigravity)-追跡中-7c3aed?logo=googlegemini&logoColor=white">
  <a href="LICENSE"><img alt="ライセンス MIT" src="https://img.shields.io/badge/ライセンス-MIT-blue"></a>
</p>

<p align="center">
  <a href="https://jaylooloomi.github.io/ai-reset-radar/?view=week"><img src="https://jaylooloomi.github.io/ai-reset-radar/calendar-week.png" alt="今週のリセットカレンダー" width="900"></a>
</p>

<p align="center">
  <a href="https://jaylooloomi.github.io/ai-reset-radar/?view=month"><img src="https://jaylooloomi.github.io/ai-reset-radar/calendar-month.png" alt="今月のリセットカレンダー" width="900"></a>
</p>

---

## ✨ 表示内容

- 📅 **月曜から日曜までの月・週カレンダー（最初は月表示）**。各日に `Codex 08:04` のような色付きタグを表示します。
- 🟧 **2 倍利用期間のバー**：Claude の年末年始 2 倍利用などを、日をまたぐバーで表示します。
- 🔲 **今日の枠を強調**します。
- 🔗 **すべてのイベントに公開ソースへのリンク**があります。

## 🖼️ カレンダー画像

デプロイのたびに今週と今月のカレンダーの PNG を固定 URL に保存します：`calendar-week.png` / `calendar-month.png`（`calendar.png` は週カレンダーのまま）

## 🎯 対象範囲

提供元の担当者が公開で告知した全体イベントのみを扱います。各アカウントの 5 時間・週単位のローリング枠は表示しません。リセットは段階的に反映されるため、表示時刻は公開投稿の時刻です。

## 🗂️ データ

収集のたびに [`raw-data/`](raw-data/) へ台湾時間の名前で完全なスナップショットを追加します（例：`raw-data/2026-12-29T1030+0800.json`）。GitHub Actions が最新スナップショットを検証して `data/latest.json` を生成し、Pages を自動デプロイします。ページは `data/latest.json` を読み込みます。スキーマは [`data/resets.schema.json`](data/resets.schema.json) です。フィールドの説明は [English README](README.md) の Data の節を参照してください。

## 🤝 イベントの追加・修正

```bash
pip install "jsonschema[format]"
python3 scripts/build_latest.py
```

チェックが通ったら Pull Request を送ってください。公開情報のみを記載し、アカウントのスクリーンショットや個人の利用量は載せないでください。

## ⚠️ 免責事項

本プロジェクトは OpenAI、Anthropic、Google とは関係ありません。製品名は各社の商標です。

## 📄 ライセンス

[MIT](LICENSE)
