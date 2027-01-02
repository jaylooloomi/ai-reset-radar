<p align="center">
  <img src="assets/logo.svg" alt="AI Reset Radar ロゴ" width="96" height="96">
</p>

<h1 align="center">AI Reset Radar</h1>

<p align="center">
  <b>Codex</b>・<b>Claude</b>・<b>Gemini（Antigravity）</b>の利用上限リセットと 2 倍利用期間を、台湾時間の週カレンダーで追跡します。
</p>

<p align="center">
  <a href="LICENSE"><img alt="license: MIT" src="https://img.shields.io/badge/license-MIT-blue"></a>
  <img alt="platform: web | GitHub Pages" src="https://img.shields.io/badge/platform-web%20%7C%20GitHub%20Pages-lightgrey">
  <img alt="Python: 3" src="https://img.shields.io/badge/Python-3-3776AB">
  <a href="README.md"><img alt="lang: English" src="https://img.shields.io/badge/lang-English-green"></a>
  <a href="README.zh-TW.md"><img alt="lang: 繁體中文" src="https://img.shields.io/badge/lang-繁體中文-green"></a>
  <a href="README.zh-CN.md"><img alt="lang: 简体中文" src="https://img.shields.io/badge/lang-简体中文-green"></a>
  <a href="README.ko.md"><img alt="lang: 한국어" src="https://img.shields.io/badge/lang-한국어-green"></a>
</p>

<p align="center">
  <img src="docs/images/hero.webp" alt="AI Reset Radar：リセットカレンダーを走査するレーダー" width="100%">
</p>

<p align="center">
  <a href="https://jaylooloomi.github.io/ai-reset-radar/"><b>公開カレンダーを開く</b></a>
</p>

<p align="center">
  <a href="https://jaylooloomi.github.io/ai-reset-radar/?view=week&lang=ja"><img src="docs/screenshots/calendar-week.ja.png" alt="今週のリセットカレンダー" width="900"></a>
</p>

<p align="center">
  <a href="https://jaylooloomi.github.io/ai-reset-radar/?view=month&lang=ja"><img src="docs/screenshots/calendar-month.ja.png" alt="今月のリセットカレンダー" width="900"></a>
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

[MIT](LICENSE)。MIT：作者名とソースへのリンクを残せば、自由に利用・改変・商用利用できます。MIT が適用されるのは本プロジェクト独自のコードのみで、第三者の名称・商標・リンク先はそれぞれの条件に従います。
