<p align="center">
  <img src="assets/logo.svg" alt="AI 額度重置雷達 logo" width="96" height="96">
</p>

<h1 align="center">AI 額度重置雷達</h1>

<p align="center">
  用台灣時間的週曆，追蹤 <b>Codex</b>、<b>Claude</b>、<b>Gemini（Antigravity）</b>的用量額度重置與雙倍用量期間。
</p>

<p align="center">
  <a href="README.md">English</a> ·
  <b>繁體中文</b> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  <a href="https://jaylooloomi.github.io/ai-reset-radar/"><img alt="線上頁面" src="https://img.shields.io/badge/線上頁面-GitHub%20Pages-222?logo=github"></a>
  <a href="../../actions/workflows/pages.yml"><img alt="資料檢查" src="https://github.com/jaylooloomi/ai-reset-radar/actions/workflows/pages.yml/badge.svg"></a>
  <img alt="Codex" src="https://img.shields.io/badge/Codex-追蹤中-10a37f?logo=openai&logoColor=white">
  <img alt="Claude" src="https://img.shields.io/badge/Claude-追蹤中-7c3aed?logo=anthropic&logoColor=white">
  <img alt="Gemini" src="https://img.shields.io/badge/Gemini%20(Antigravity)-追蹤中-f59e0b?logo=googlegemini&logoColor=white">
  <img alt="時區" src="https://img.shields.io/badge/時區-Asia%2FTaipei-555">
  <a href="LICENSE"><img alt="授權 MIT" src="https://img.shields.io/badge/授權-MIT-blue"></a>
</p>

<p align="center">
  <a href="https://jaylooloomi.github.io/ai-reset-radar/?view=week"><img src="https://jaylooloomi.github.io/ai-reset-radar/calendar-week.png" alt="本週重置週曆" width="900"></a>
</p>

<p align="center">
  <a href="https://jaylooloomi.github.io/ai-reset-radar/?view=month"><img src="https://jaylooloomi.github.io/ai-reset-radar/calendar-month.png" alt="本月重置月曆" width="900"></a>
</p>

---

## ✨ 頁面內容

- 📅 **月曆與週曆（週一到週日），可切換，打開預設是月曆**，每天列出有顏色的小標籤，例如 `Codex 08:04`、`Gemini 05:11`。
- 🟧 **雙倍用量底條**：像 Claude 假期雙倍用量這種期間，會畫成橫跨多天的底條。
- 🔲 **今天會框起來**，一眼看出這週已經發生什麼。
- 📚 **歷史紀錄回溯到 2026 年春天**（Codex 約 60 筆、Claude 約 20 筆、Gemini 約 30 筆），時間取自官方貼文。
- 📏 **固定規則**：各方案的 5 小時、每週上限和存檔重置規則，每條附來源。
- 🔗 **每筆事件都附公開來源**（官方說明頁，或供應商員工的公開貼文）。
- 🌐 頁面支援繁中、英文、日文、韓文，版面固定，切換語言不會跳動。

## 🖼️ 週曆截圖

每次發布都會存兩張 PNG（繁中、寬 1280px）：本週週曆和本月月曆，網址固定，方便每天回報使用：

`https://jaylooloomi.github.io/ai-reset-radar/calendar-week.png`、`https://jaylooloomi.github.io/ai-reset-radar/calendar-month.png`（舊網址 `calendar.png` 仍是週曆）

截圖由 Pages workflow 執行 `scripts/screenshot.py`，用 Playwright（headless Chromium）產生。

## 🎯 範圍：收什麼、不收什麼

| 收錄 | 不收錄 |
| --- | --- |
| 供應商人員公開宣布的全站重置 | 你自己帳號的 5 小時或每週滾動視窗 |
| 有官方日期的雙倍用量或提高上限期間 | 外部看不到的個人帳號優惠 |
| 有公開截止時間的一次性重置 | 沒有來源的傳聞 |

重置是分批推送，可能要幾分鐘到幾小時。頁面上的時間是公開貼文的時間，不是你帳號實際補滿的那一刻。

## 🗂️ 資料

每次收集都在 [`raw-data/`](raw-data/) 新增一份**完整快照**，用台灣時間命名，例如 `raw-data/2026-12-29T1030+0800.json`（檔名不用冒號）。格式見 [`data/resets.schema.json`](data/resets.schema.json)。

```
raw-data/2026-12-29T1030+0800.json   ← 寫入端只要新增檔案
        │  push 到 main
        ▼
GitHub Actions：驗證 → scripts/build_latest.py → 發布 Pages
        ▼
data/latest.json  （最新快照的副本，頁面讀這個）
data/index.json   （所有快照清單，新的在前）
```

`data/latest.json` 和 `data/index.json` 在發布時才產生，不進 repo。最新快照沒通過檢查時，發布會中止，網站維持上一版。新快照不能默默刪掉前一份的事件，要刪必須寫在 `removed` 並附理由。

| 欄位 | 值 |
| --- | --- |
| `type` | `reset`（重置）、`double_usage`（雙倍用量）、`reset_offer`（每人要在 `end` 前自己按的重置）、`announcement`（公告，非重置） |
| `status` | `confirmed`（已確認）、`announced`（已預告）、`predicted`（推測） |
| `scope` | `global`（全站）、`per_account`（看各帳號）、`opt_in`（要自己操作） |
| `start`、`end` | ISO 8601 含時區偏移，建議存 UTC。`double_usage` 和 `reset_offer` 必須有 `end` |
| `title`、`note` | 必須有 `zh-TW`、`en`、`ja`、`ko`，`zh-CN` 可選 |
| `timezone` | 來源使用的 IANA 時區，只供參考 |
| `confidence` | `high`、`medium`、`low`（`predicted` 不能是 `high`） |

頁面用相對路徑讀 `data/latest.json`，並加上 `?v=<時間戳>` 和 `cache: "no-store"`，GitHub Pages 一發布就能讀到新資料。

## 🤝 新增或修正事件

1. 複製 `raw-data/` 裡最新的檔案，用現在的台灣時間命名，`updated_at` 改成同一分鐘。
2. 修改事件，依 `start` 排序，至少附一個 `https://` 來源。
3. 執行檢查：

   ```bash
   pip install "jsonschema[format]"
   python3 scripts/build_latest.py
   ```

4. 開 Pull Request，**Validate data** 會檢查所有快照；合併到 `main` 後 **Build and deploy Pages** 會自動發布。

請不要放帳號截圖、Email 或個人用量數字，只放公開資訊。

## 🖥️ 本機預覽

```bash
python3 scripts/build_latest.py   # 產生 data/latest.json 與 data/index.json
python3 -m http.server 8000
# 打開 http://localhost:8000/
```

## ⚠️ 免責聲明

本專案與 OpenAI、Anthropic、Google 無關，產品名稱為各公司商標。規劃使用前，請以各產品自己的用量頁為準。

## 📄 授權

[MIT](LICENSE)
