/* AI Reset Radar: draws a Monday-to-Sunday week from data/latest.json (built from the newest raw-data/ snapshot). */
(function () {
  "use strict";

  const DATA_URL = "data/latest.json";
  const REFRESH_MS = 10 * 60 * 1000;

  const LANGS = ["zh-TW", "en", "ja", "ko"];
  const HTML_LANG = { "zh-TW": "zh-Hant-TW", en: "en", ja: "ja", ko: "ko" };

  const I18N = {
    "zh-TW": {
      title: "AI 額度重置雷達",
      subtitle: "Codex · Claude · Gemini（Antigravity）全站重置，台灣時間",
      today: "本週",
      prevWeek: "上一週",
      nextWeek: "下一週",
      thisWeek: "本週事件",
      empty: "這週沒有紀錄的事件。",
      updated: "資料更新",
      disclaimer:
        "只收錄供應商公開宣布的全站事件。你自己帳號的 5 小時或每週滾動視窗不會顯示在這裡，請以各產品內的用量頁為準。本站與 OpenAI、Anthropic、Google 無關。",
      weekdays: ["週一", "週二", "週三", "週四", "週五", "週六", "週日"],
      types: { reset: "重置", double_usage: "雙倍用量", reset_offer: "手動重置截止", announcement: "公告" },
      status: { confirmed: "已確認", announced: "已預告", predicted: "預測" },
      confidence: { high: "高", medium: "中", low: "低" },
      confidenceLabel: "可信度",
      until: "至",
      todayTag: "今天",
      loadError: "讀不到資料，請稍後重新整理。",
      legendPeriod: "雙倍用量期間",
      legendOffer: "可手動重置期間",
      tz: "台灣時間",
    },
    en: {
      title: "AI Reset Radar",
      subtitle: "Provider-wide resets for Codex, Claude and Gemini (Antigravity), in Taiwan time",
      today: "This week",
      prevWeek: "Previous week",
      nextWeek: "Next week",
      thisWeek: "Events this week",
      empty: "No recorded events this week.",
      updated: "Data updated",
      disclaimer:
        "Only provider-wide events that were announced in public. Your own account's 5-hour or weekly rolling window is not shown here; check each product's usage page. Not affiliated with OpenAI, Anthropic or Google.",
      weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      types: { reset: "Reset", double_usage: "2x usage", reset_offer: "Manual reset deadline", announcement: "News" },
      status: { confirmed: "Confirmed", announced: "Announced", predicted: "Predicted" },
      confidence: { high: "high", medium: "medium", low: "low" },
      confidenceLabel: "Confidence",
      until: "to",
      todayTag: "Today",
      loadError: "Could not load the data. Please refresh later.",
      legendPeriod: "2x usage period",
      legendOffer: "Manual reset window",
      tz: "Taiwan time",
    },
    ja: {
      title: "AI リセットレーダー",
      subtitle: "Codex・Claude・Gemini（Antigravity）の全体リセットを台湾時間で表示",
      today: "今週",
      prevWeek: "前の週",
      nextWeek: "次の週",
      thisWeek: "今週のイベント",
      empty: "今週の記録はありません。",
      updated: "データ更新",
      disclaimer:
        "提供元が公開で告知した全体イベントのみを掲載しています。各アカウントの 5 時間・週単位のローリング枠はここには表示されないため、各製品の利用状況ページで確認してください。本サイトは OpenAI、Anthropic、Google とは関係ありません。",
      weekdays: ["月", "火", "水", "木", "金", "土", "日"],
      types: { reset: "リセット", double_usage: "2倍利用", reset_offer: "手動リセット期限", announcement: "お知らせ" },
      status: { confirmed: "確定", announced: "予告", predicted: "予測" },
      confidence: { high: "高", medium: "中", low: "低" },
      confidenceLabel: "確度",
      until: "〜",
      todayTag: "今日",
      loadError: "データを読み込めませんでした。しばらくしてから再読み込みしてください。",
      legendPeriod: "2倍利用期間",
      legendOffer: "手動リセット可能期間",
      tz: "台湾時間",
    },
    ko: {
      title: "AI 리셋 레이더",
      subtitle: "Codex · Claude · Gemini(Antigravity) 전체 리셋을 대만 시간으로 표시",
      today: "이번 주",
      prevWeek: "이전 주",
      nextWeek: "다음 주",
      thisWeek: "이번 주 이벤트",
      empty: "이번 주에 기록된 이벤트가 없습니다.",
      updated: "데이터 업데이트",
      disclaimer:
        "제공사가 공개적으로 발표한 전체 이벤트만 수록합니다. 각 계정의 5시간 또는 주간 롤링 한도는 여기에 표시되지 않으니 각 제품의 사용량 페이지를 확인하세요. 이 사이트는 OpenAI, Anthropic, Google과 관련이 없습니다.",
      weekdays: ["월", "화", "수", "목", "금", "토", "일"],
      types: { reset: "리셋", double_usage: "2배 사용량", reset_offer: "수동 리셋 마감", announcement: "공지" },
      status: { confirmed: "확인됨", announced: "예고됨", predicted: "예측" },
      confidence: { high: "높음", medium: "보통", low: "낮음" },
      confidenceLabel: "신뢰도",
      until: "~",
      todayTag: "오늘",
      loadError: "데이터를 불러오지 못했습니다. 잠시 후 새로고침하세요.",
      legendPeriod: "2배 사용량 기간",
      legendOffer: "수동 리셋 가능 기간",
      tz: "대만 시간",
    },
  };

  let lang = pickLang();
  let data = null;
  let weekStartKey = null; // "YYYY-MM-DD" of the Monday shown

  const $ = (id) => document.getElementById(id);

  function pickLang() {
    const forced = new URLSearchParams(location.search).get("lang");
    if (forced && I18N[forced]) return forced;
    const saved = safeStorage("get", "lang");
    if (saved && I18N[saved]) return saved;
    const nav = (navigator.language || "").toLowerCase();
    if (nav.startsWith("zh")) return "zh-TW";
    if (nav.startsWith("ja")) return "ja";
    if (nav.startsWith("ko")) return "ko";
    return "en";
  }

  function safeStorage(op, key, value) {
    try {
      return op === "get" ? localStorage.getItem(key) : localStorage.setItem(key, value);
    } catch (_) {
      return null;
    }
  }

  function t(key) {
    return I18N[lang][key];
  }

  function tz() {
    return (data && data.display_timezone) || "Asia/Taipei";
  }

  /* ---------- dates, always in the display time zone ---------- */

  function parts(date) {
    const fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: tz(),
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      weekday: "short",
    });
    const out = {};
    for (const p of fmt.formatToParts(date)) out[p.type] = p.value;
    return out;
  }

  function dayKey(date) {
    const p = parts(date);
    return `${p.year}-${p.month}-${p.day}`;
  }

  function hhmm(date) {
    const p = parts(date);
    return `${p.hour}:${p.minute}`;
  }

  function addDays(key, n) {
    const [y, m, d] = key.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + n, 12));
    return dt.toISOString().slice(0, 10);
  }

  function mondayOf(key) {
    const [y, m, d] = key.split("-").map(Number);
    const dow = new Date(Date.UTC(y, m - 1, d, 12)).getUTCDay(); // 0 = Sunday
    return addDays(key, -((dow + 6) % 7));
  }

  function shortDate(key) {
    const [, m, d] = key.split("-");
    return `${Number(m)}/${Number(d)}`;
  }

  function lastDayKey(endIso) {
    // An end at exactly midnight belongs to the day before.
    return dayKey(new Date(new Date(endIso).getTime() - 1));
  }

  /* ---------- data ---------- */

  async function load() {
    const url = `${DATA_URL}?v=${Date.now()}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  function isPeriod(ev) {
    return (ev.type === "double_usage" || ev.type === "reset_offer") && ev.end;
  }

  function pointKey(ev) {
    // A reset_offer is shown as a chip on its deadline day.
    return ev.type === "reset_offer" ? dayKey(new Date(ev.end)) : dayKey(new Date(ev.start));
  }

  function pointTime(ev) {
    return ev.type === "reset_offer" ? new Date(ev.end) : new Date(ev.start);
  }

  function label(obj) {
    if (!obj) return "";
    return obj[lang] || obj.en || obj["zh-TW"] || "";
  }

  function safeUrl(u) {
    try {
      const url = new URL(u);
      return url.protocol === "https:" ? url : null;
    } catch (_) {
      return null;
    }
  }

  /* ---------- drawing ---------- */

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function providerColor(key) {
    const p = data.providers[key];
    return p ? p.color : "#888888";
  }

  // Text color that stays readable on the provider's fill.
  function providerText(key) {
    const hex = providerColor(key).replace("#", "");
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const lin = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    const lum = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    // Pick whichever text color gives more contrast (WCAG formula).
    const white = 1.05 / (lum + 0.05);
    const dark = (lum + 0.05) / (0.0065 + 0.05);
    return dark > white ? "#111318" : "#ffffff";
  }

  function providerName(key) {
    const p = data.providers[key];
    return p ? p.name.replace(/ \(.*\)$/, "") : key;
  }

  function applyStatic() {
    document.documentElement.lang = HTML_LANG[lang];
    document.querySelectorAll("[data-i18n]").forEach((n) => {
      const v = t(n.getAttribute("data-i18n"));
      if (typeof v === "string") n.textContent = v;
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((n) => {
      n.setAttribute("aria-label", t(n.getAttribute("data-i18n-aria")));
    });
    document.querySelectorAll("[data-lang]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });
  }

  function drawLegend() {
    const ul = $("legend");
    ul.replaceChildren();
    for (const key of Object.keys(data.providers)) {
      const li = el("li");
      const dot = el("span", "dot");
      dot.style.background = providerColor(key);
      li.append(dot, el("span", "one-line", data.providers[key].name));
      ul.append(li);
    }
    const bar = el("li");
    bar.append(el("span", "swatch solid"), el("span", "one-line", t("legendPeriod")));
    const dash = el("li");
    dash.append(el("span", "swatch dashed"), el("span", "one-line", t("legendOffer")));
    ul.append(bar, dash);
  }

  function chip(ev) {
    const c = el("div", `chip type-${ev.type} status-${ev.status} conf-${ev.confidence}`);
    c.style.setProperty("--pc", providerColor(ev.provider));
    c.style.setProperty("--pt", providerText(ev.provider));
    c.title = `${label(ev.title)} · ${t("status")[ev.status]} · ${t("confidenceLabel")} ${t("confidence")[ev.confidence]}`;
    c.append(el("span", "pname", providerName(ev.provider)));
    c.append(el("span", "ptime", hhmm(pointTime(ev))));
    if (ev.type !== "reset") c.append(el("span", "ptag", t("types")[ev.type]));
    if (ev.status === "predicted") c.append(el("span", "ptag", t("status").predicted));
    if (ev.confidence === "low") c.append(el("span", "ptag q", "?"));
    return c;
  }

  function drawCalendar() {
    const cal = $("calendar");
    cal.replaceChildren();
    const todayKey = dayKey(new Date());
    const days = Array.from({ length: 7 }, (_, i) => addDays(weekStartKey, i));
    // Periods that touch this week keep one lane each, so a bar stays on the same row across days.
    const periods = data.events.filter(
      (ev) => isPeriod(ev) && lastDayKey(ev.end) >= days[0] && dayKey(new Date(ev.start)) <= days[6]
    );

    $("range").textContent = `${shortDate(days[0])} – ${shortDate(days[6])} · ${t("tz")}`;

    days.forEach((key, i) => {
      const cell = el("article", "day");
      if (key === todayKey) cell.classList.add("today");
      const head = el("header", "dhead");
      head.append(el("span", "dname", t("weekdays")[i]), el("span", "ddate", shortDate(key)));
      if (key === todayKey) head.append(el("span", "dtoday", t("todayTag")));
      cell.append(head);

      const list = el("div", "chips");
      data.events
        .filter((ev) => pointKey(ev) === key && ev.type !== "double_usage")
        .sort((a, b) => pointTime(a) - pointTime(b))
        .forEach((ev) => list.append(chip(ev)));
      cell.append(list);

      const bars = el("div", "bars");
      for (const ev of periods) {
        const first = dayKey(new Date(ev.start));
        const last = lastDayKey(ev.end);
        if (key < first || key > last) {
          bars.append(el("div", "bar spacer"));
          continue;
        }
        const b = el("div", `bar ${ev.type === "reset_offer" ? "dashed" : "solid"}`);
        b.style.setProperty("--pc", providerColor(ev.provider));
        b.style.setProperty("--pt", providerText(ev.provider));
        if (key === first) b.classList.add("first");
        if (key === last) b.classList.add("last");
        const showText = key === first || i === 0;
        const barName = ev.type === "reset_offer" ? t("legendOffer") : t("types")[ev.type];
        b.textContent = showText ? `${providerName(ev.provider)} ${barName}` : "";
        b.title = `${label(ev.title)} · ${shortDate(first)} ${hhmm(new Date(ev.start))} ${t("until")} ${shortDate(dayKey(new Date(ev.end)))} ${hhmm(new Date(ev.end))}`;
        bars.append(b);
      }
      cell.append(bars);
      cal.append(cell);
    });
  }

  function drawList() {
    const ol = $("events");
    ol.replaceChildren();
    const end = addDays(weekStartKey, 6);
    const items = data.events
      .filter((ev) => {
        const first = isPeriod(ev) ? dayKey(new Date(ev.start)) : pointKey(ev);
        const last = isPeriod(ev) ? lastDayKey(ev.end) : first;
        return last >= weekStartKey && first <= end;
      })
      .sort((a, b) => new Date(a.start) - new Date(b.start));

    $("empty").hidden = items.length > 0;
    for (const ev of items) {
      const li = el("li");
      li.style.setProperty("--pc", providerColor(ev.provider));
      // A fixed dash, not t("until"), so the row keeps the same width in every language.
      const when = isPeriod(ev)
        ? `${shortDate(dayKey(new Date(ev.start)))} ${hhmm(new Date(ev.start))} – ${shortDate(dayKey(new Date(ev.end)))} ${hhmm(new Date(ev.end))}`
        : `${shortDate(pointKey(ev))} ${hhmm(pointTime(ev))}`;
      const top = el("div", "row");
      top.append(el("strong", null, providerName(ev.provider)), el("span", "when", when));
      top.append(el("span", `badge s-${ev.status}`, t("status")[ev.status]));
      top.append(el("span", `badge c-${ev.confidence}`, `${t("confidenceLabel")} ${t("confidence")[ev.confidence]}`));
      const title = el("div", "etitle", label(ev.title));
      title.title = label(ev.title);
      const note = el("div", "enote", ev.note ? label(ev.note) : "");
      if (ev.note) note.title = label(ev.note);
      li.append(top, title, note);
      const src = el("div", "srcs");
      for (const raw of ev.source_urls || []) {
        const u = safeUrl(raw);
        if (!u) continue;
        const a = el("a", null, u.hostname.replace(/^www\./, ""));
        a.href = u.href;
        a.rel = "noopener noreferrer nofollow";
        a.target = "_blank";
        src.append(a);
      }
      li.append(src);
      ol.append(li);
    }
  }

  let loadFailed = false;

  function drawAll() {
    applyStatic();
    if (!data) {
      if (loadFailed) $("calendar").replaceChildren(el("p", "error", t("loadError")));
      return;
    }
    drawLegend();
    drawCalendar();
    drawList();
    const up = new Date(data.updated_at);
    $("updated").textContent = `${shortDate(dayKey(up))} ${hhmm(up)} (${t("tz")})`;
    $("updated").dateTime = data.updated_at;
  }

  /* ---------- navigation ---------- */

  function weekFromHash() {
    const m = /^#(\d{4}-\d{2}-\d{2})$/.exec(location.hash);
    return m ? mondayOf(m[1]) : mondayOf(dayKey(new Date()));
  }

  function go(key) {
    weekStartKey = key;
    const current = mondayOf(dayKey(new Date()));
    history.replaceState(null, "", key === current ? location.pathname + location.search : `#${key}`);
    drawAll();
  }

  $("prev").addEventListener("click", () => go(addDays(weekStartKey, -7)));
  $("next").addEventListener("click", () => go(addDays(weekStartKey, 7)));
  $("today").addEventListener("click", () => go(mondayOf(dayKey(new Date()))));
  document.querySelectorAll("[data-lang]").forEach((b) => {
    b.addEventListener("click", () => {
      const next = b.getAttribute("data-lang");
      if (!LANGS.includes(next) || next === lang) return;
      lang = next;
      safeStorage("set", "lang", lang);
      drawAll();
    });
  });

  async function refresh() {
    try {
      data = await load();
      loadFailed = false;
      if (!weekStartKey) weekStartKey = weekFromHash();
      drawAll();
    } catch (err) {
      if (!data) {
        loadFailed = true;
        drawAll();
      }
      console.error(err);
    }
  }

  refresh();
  setInterval(refresh, REFRESH_MS);
})();
