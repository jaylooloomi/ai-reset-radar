<p align="center">
  <img src="assets/logo.svg" alt="AI Reset Radar logo" width="96" height="96">
</p>

<h1 align="center">AI Reset Radar</h1>

<p align="center">
  A weekly calendar of <b>Codex</b>, <b>Claude</b> and <b>Gemini (Antigravity)</b> usage limit resets and double usage promos, shown in Taiwan time.
</p>

<p align="center">
  <a href="LICENSE"><img alt="license: MIT" src="https://img.shields.io/badge/license-MIT-blue"></a>
  <img alt="platform: web | GitHub Pages" src="https://img.shields.io/badge/platform-web%20%7C%20GitHub%20Pages-lightgrey">
  <img alt="Python: 3" src="https://img.shields.io/badge/Python-3-3776AB">
  <a href="README.zh-TW.md"><img alt="lang: 繁體中文" src="https://img.shields.io/badge/lang-繁體中文-green"></a>
  <a href="README.zh-CN.md"><img alt="lang: 简体中文" src="https://img.shields.io/badge/lang-简体中文-green"></a>
  <a href="README.ja.md"><img alt="lang: 日本語" src="https://img.shields.io/badge/lang-日本語-green"></a>
  <a href="README.ko.md"><img alt="lang: 한국어" src="https://img.shields.io/badge/lang-한국어-green"></a>
</p>

<p align="center">
  <img src="docs/images/hero.webp" alt="AI Reset Radar: a radar sweeping over a reset calendar" width="100%">
</p>

<p align="center">
  <a href="https://jaylooloomi.github.io/ai-reset-radar/"><b>Open the live calendar</b></a>
</p>

<p align="center">
  <a href="https://jaylooloomi.github.io/ai-reset-radar/?view=week&lang=en"><img src="docs/screenshots/calendar-week.en.png" alt="This week's reset calendar" width="900"></a>
</p>

<p align="center">
  <a href="https://jaylooloomi.github.io/ai-reset-radar/?view=month&lang=en"><img src="docs/screenshots/calendar-month.en.png" alt="This month's reset calendar" width="900"></a>
</p>

---

## ✨ What it shows

- 📅 **Month and week views, Monday to Sunday; the page opens on the month.** Each day lists small colored tags such as `Codex 08:04`, `Gemini 05:11`.
- 🟧 **Double usage bars.** A promo period, like Claude's holiday 2x usage, is drawn as a bar under the days it covers.
- 🔲 **Today is framed**, so you can see at a glance what already happened this week.
- 📚 **History back to spring 2026** (about 60 Codex, 20 Claude and 30 Gemini events), timed from the official posts.
- 📏 **Standing rules** per plan (5-hour and weekly limits, banked resets), each with its source.
- 🔗 **Every event links to its public source** (an official help page or the provider staff's public post).
- 🌐 Page in Traditional Chinese, English, Japanese and Korean, with a fixed layout so switching language never moves anything.

## 🖼️ Calendar picture

Every deploy also saves two PNGs (Traditional Chinese, 1280px wide), this week's calendar and this month's, at fixed addresses, handy for daily reports:

`https://jaylooloomi.github.io/ai-reset-radar/calendar-week.png` and `https://jaylooloomi.github.io/ai-reset-radar/calendar-month.png` (`calendar.png` stays as the week picture)

It is taken by `scripts/screenshot.py` with Playwright (headless Chromium) during the Pages workflow.

## 🎯 Scope: what this tracks and what it does not

| Tracked | Not tracked |
| --- | --- |
| Provider-wide resets that someone at the provider announced in public | Your own account's 5-hour or weekly rolling window |
| Double usage or raised-limit periods with official dates | Per-account offers you cannot see from the outside |
| One-time reset offers with a public deadline | Rumors with no source |

Resets roll out over minutes to hours. The time shown is the time of the public post, not the moment your account refilled.

## 🗂️ Data

Each collection run adds one **full snapshot** to [`raw-data/`](raw-data/), named by its Taiwan time, for example `raw-data/2026-12-29T1030+0800.json` (no colons in file names). Every snapshot follows [`data/resets.schema.json`](data/resets.schema.json).

```
raw-data/2026-12-29T1030+0800.json   ← writers only add files here
        │  push to main
        ▼
GitHub Actions: validate → scripts/build_latest.py → deploy Pages
        ▼
data/latest.json  (copy of the newest snapshot, read by the page)
data/index.json   (list of all snapshots, newest first)
```

`data/latest.json` and `data/index.json` are built at deploy time and are not committed. If the newest snapshot fails a check, the deploy stops and the site keeps the last good build. A snapshot cannot silently drop an event from the previous one: list it under `removed` with a reason.

```json
{
  "id": "gemini-2026-12-28-reset",
  "provider": "gemini",
  "type": "reset",
  "status": "confirmed",
  "scope": "global",
  "start": "2026-12-28T21:11:00Z",
  "end": null,
  "timezone": "UTC",
  "title": { "zh-TW": "Antigravity Gemini 再次全員重置", "en": "Antigravity Gemini quota reset again for all users", "ja": "Antigravity の Gemini 枠を再び全ユーザーでリセット", "ko": "Antigravity Gemini 한도 다시 전체 리셋" },
  "source_urls": ["https://x.com/_mohansolo/status/2137657618319728735"],
  "confidence": "high"
}
```

| Field | Values |
| --- | --- |
| `type` | `reset`, `double_usage`, `reset_offer` (a reset each user triggers before `end`), `announcement` |
| `status` | `confirmed`, `announced`, `predicted` |
| `scope` | `global`, `per_account`, `opt_in` |
| `start`, `end` | ISO 8601 with an offset (store UTC). `end` is required for `double_usage` and `reset_offer` |
| `title`, `note` | Text in `zh-TW`, `en`, `ja` and `ko` (required; `zh-CN` optional) |
| `timezone` | The IANA zone the source used, for reference |
| `confidence` | `high`, `medium`, `low` (a `predicted` event is never `high`) |

The page fetches `data/latest.json` with a relative path, `?v=<timestamp>` and `cache: "no-store"`, so a new deploy shows up as soon as GitHub Pages serves it.

## 🤝 Add or fix an event

1. Copy the newest file in `raw-data/` to a new file named with the current Taiwan time, and set `updated_at` to the same minute.
2. Edit events. Keep them sorted by `start`, and add at least one `https://` source.
3. Run the check:

   ```bash
   pip install "jsonschema[format]"
   python3 scripts/build_latest.py
   ```

4. Open a pull request. The **Validate data** workflow checks every snapshot; merging to `main` triggers **Build and deploy Pages**.

No account screenshots, emails or personal usage numbers, please. Public information only.

## 🖥️ Run locally

```bash
python3 scripts/build_latest.py   # writes data/latest.json and data/index.json
python3 -m http.server 8000
# open http://localhost:8000/
```

## ⚠️ Disclaimer

This project is not affiliated with OpenAI, Anthropic or Google. Product names are trademarks of their owners. Always check each product's own usage page before you plan around a reset.

## 📄 License

[MIT](LICENSE). MIT: free to use, modify and use commercially, as long as you keep the author and a link to the source. MIT covers this project's own code only; third-party names, marks and linked material keep their own terms.
