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
      thisMonthBtn: "本月",
      viewWeek: "週",
      viewMonth: "月",
      thisMonth: "本月事件",
      banked: "存檔重置，要自己使用",
      rulesTitle: "固定規則",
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
      thisMonthBtn: "This month",
      viewWeek: "Week",
      viewMonth: "Month",
      thisMonth: "Events this month",
      banked: "Banked, use it yourself",
      rulesTitle: "Standing rules",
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
      thisMonthBtn: "今月",
      viewWeek: "週",
      viewMonth: "月",
      thisMonth: "今月のイベント",
      banked: "バンク、自分で使用",
      rulesTitle: "固定ルール",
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
      thisMonthBtn: "이번 달",
      viewWeek: "주",
      viewMonth: "월",
      thisMonth: "이번 달 이벤트",
      banked: "적립, 직접 사용",
      rulesTitle: "고정 규칙",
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
  let cursorKey = null; // a "YYYY-MM-DD" inside the week or month shown
  let view = pickView(); // "month" (default) or "week"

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

  function pickView() {
    const forced = new URLSearchParams(location.search).get("view");
    if (forced === "week" || forced === "month") return forced;
    // The page always opens on the month; the week stays one click (or ?view=week) away.
    return "month";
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

  /* ---------- fixed sizes from the longest language ----------
     Every box that holds translated text gets a fixed width or height:
     the largest that any of the four languages needs. Text is never cut,
     and nothing moves when the language changes. */

  const FIT = [];
  const L = (fn) => LANGS.map((l) => fn(I18N[l], l));

  function reserve(node, axis, texts, group) {
    FIT.push({ node, axis, texts: texts.map((x) => (x == null ? "" : String(x))), group });
    return node;
  }

  function measure(f) {
    const m = f.node.cloneNode(false);
    m.removeAttribute("id");
    m.removeAttribute("hidden");
    m.style.position = "absolute";
    m.style.visibility = "hidden";
    m.style.left = "-10000px";
    m.style.top = "0";
    m.style.height = "auto";
    m.style.minHeight = "0";
    if (f.axis === "w") {
      m.style.width = "auto";
      m.style.whiteSpace = "nowrap";
    } else {
      const w = f.node.getBoundingClientRect().width || f.node.parentNode.getBoundingClientRect().width;
      m.style.width = `${w}px`;
    }
    f.node.parentNode.append(m);
    let max = 0;
    for (const text of f.texts) {
      m.textContent = text;
      const r = m.getBoundingClientRect();
      max = Math.max(max, f.axis === "w" ? r.width : r.height);
    }
    m.remove();
    return Math.ceil(max);
  }

  function fitAll() {
    for (const axis of ["w", "h"]) {
      const live = FIT.filter((f) => f.axis === axis && f.node.isConnected);
      live.forEach((f) => (f.node.style[axis === "w" ? "width" : "height"] = ""));
      const groupMax = new Map();
      live.forEach((f) => {
        f.size = measure(f);
        if (f.group) groupMax.set(f.group, Math.max(groupMax.get(f.group) || 0, f.size));
      });
      live.forEach((f) => {
        const v = f.group ? groupMax.get(f.group) : f.size;
        f.node.style[axis === "w" ? "width" : "height"] = `${v}px`;
      });
    }
  }

  function applyStatic() {
    document.documentElement.lang = HTML_LANG[lang];
    document.querySelectorAll("[data-i18n]").forEach((n) => {
      const key = n.getAttribute("data-i18n");
      const v = t(key);
      if (typeof v !== "string") return;
      n.textContent = v;
      const axis = n.getAttribute("data-fit");
      if (axis) reserve(n, axis, L((d) => d[key]));
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((n) => {
      n.setAttribute("aria-label", t(n.getAttribute("data-i18n-aria")));
    });
    document.querySelectorAll("[data-lang]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });
    const viewLabels = [...L((d) => d.viewWeek), ...L((d) => d.viewMonth)];
    document.querySelectorAll("[data-view]").forEach((b) => {
      const v = b.getAttribute("data-view");
      b.textContent = v === "month" ? t("viewMonth") : t("viewWeek");
      b.setAttribute("aria-pressed", String(v === view));
      reserve(b, "w", viewLabels, "viewbtn");
    });
    // The jump-back button says "this week" or "this month"; it keeps one width for both.
    $("today").textContent = view === "month" ? t("thisMonthBtn") : t("today");
    reserve($("today"), "w", [...L((d) => d.today), ...L((d) => d.thisMonthBtn)]);
    const lt = $("listTitle");
    lt.textContent = view === "month" ? t("thisMonth") : t("thisWeek");
    reserve(lt, "h", [...L((d) => d.thisWeek), ...L((d) => d.thisMonth)]);
  }

  function drawLegend() {
    const ul = $("legend");
    ul.replaceChildren();
    const add = (mark, textNow, variants) => {
      const li = el("li");
      li.append(mark, reserve(el("span", "ltext", textNow), "w", variants, "legend"));
      ul.append(li);
    };
    for (const key of Object.keys(data.providers)) {
      const dot = el("span", "dot");
      dot.style.background = providerColor(key);
      const name = data.providers[key].name;
      add(dot, name, [name]);
    }
    add(el("span", "swatch solid"), t("legendPeriod"), L((d) => d.legendPeriod));
    add(el("span", "swatch dashed"), t("legendOffer"), L((d) => d.legendOffer));
  }

  function chipTag(d, ev) {
    const parts = [];
    if (ev.type !== "reset") parts.push(d.types[ev.type]);
    // A banked reset is granted at this time but each user applies it later, so it is not a refill.
    else if (ev.scope === "opt_in") parts.push(d.banked);
    if (ev.status === "predicted") parts.push(d.status.predicted);
    return parts.join(" · ");
  }

  function chip(ev) {
    const c = el("div", `chip type-${ev.type} status-${ev.status} conf-${ev.confidence} scope-${ev.scope}`);
    c.style.setProperty("--pc", providerColor(ev.provider));
    c.style.setProperty("--pt", providerText(ev.provider));
    c.title = `${label(ev.title)} · ${t("status")[ev.status]} · ${t("confidenceLabel")} ${t("confidence")[ev.confidence]}`;
    const line = el("div", "cline");
    line.append(el("span", "pname", providerName(ev.provider)), el("span", "ptime", hhmm(pointTime(ev))));
    if (ev.confidence === "low") line.append(el("span", "pq", "?"));
    c.append(line);
    const tag = chipTag(I18N[lang], ev);
    if (tag) c.append(reserve(el("div", "ptag", tag), "h", L((d) => chipTag(d, ev))));
    return c;
  }

  function barText(d, ev) {
    return `${providerName(ev.provider)} ${ev.type === "reset_offer" ? d.legendOffer : d.types[ev.type]}`;
  }

  function monthLabel(l, prefix) {
    const [y, m] = prefix.split("-").map(Number);
    return new Intl.DateTimeFormat(HTML_LANG[l], { year: "numeric", month: "long", timeZone: "UTC" }).format(
      new Date(Date.UTC(y, m - 1, 15))
    );
  }

  // Rows of seven day keys (Monday first) for the week or month on screen.
  function shownRows() {
    if (view === "week") {
      const start = mondayOf(cursorKey);
      return [Array.from({ length: 7 }, (_, i) => addDays(start, i))];
    }
    const prefix = cursorKey.slice(0, 7);
    const rows = [];
    let start = mondayOf(`${prefix}-01`);
    do {
      const s0 = start;
      rows.push(Array.from({ length: 7 }, (_, i) => addDays(s0, i)));
      start = addDays(start, 7);
    } while (start.slice(0, 7) === prefix);
    return rows;
  }

  // First and last day the event list covers.
  function shownSpan(rows) {
    if (view === "week") return [rows[0][0], rows[0][6]];
    const prefix = cursorKey.slice(0, 7);
    const all = rows.flat().filter((k) => k.startsWith(prefix));
    return [all[0], all[all.length - 1]];
  }

  function drawCalendar() {
    const cal = $("calendar");
    cal.replaceChildren();
    cal.classList.toggle("month", view === "month");
    const todayKey = dayKey(new Date());
    const rows = shownRows();
    const prefix = cursorKey.slice(0, 7);

    const wk = Array.from({ length: 7 }, (_, i) => addDays(mondayOf(cursorKey), i));
    const weekText = (d) => `${shortDate(wk[0])} – ${shortDate(wk[6])} · ${d.tz}`;
    const monthText = (d, l) => `${monthLabel(l, prefix)} · ${d.tz}`;
    $("range").textContent = view === "week" ? weekText(I18N[lang]) : monthText(I18N[lang], lang);
    // Room for both views' wording, so switching week <-> month does not move what follows.
    reserve($("range"), "h", [...L(weekText), ...L(monthText)]);

    if (view === "month") {
      for (let i = 0; i < 7; i++) {
        cal.append(reserve(el("div", "wkhead", t("weekdays")[i]), "h", L((d) => d.weekdays[i]), "wkhead"));
      }
    }

    rows.forEach((row) => {
      // Periods that touch this row keep one lane each, so a bar stays on the same line across days.
      const periods = data.events.filter(
        (ev) => isPeriod(ev) && lastDayKey(ev.end) >= row[0] && dayKey(new Date(ev.start)) <= row[6]
      );
      row.forEach((key, i) => {
        const cell = el("article", "day");
        if (key === todayKey) cell.classList.add("today");
        if (view === "month" && !key.startsWith(prefix)) cell.classList.add("out");
        const head = el("header", "dhead");
        if (view === "week") {
          head.append(
            reserve(el("span", "dname", t("weekdays")[i]), "w", L((d) => d.weekdays[i]), "dname"),
            el("span", "ddate", shortDate(key))
          );
        } else {
          head.append(el("span", "dnum", String(Number(key.slice(8)))));
        }
        if (key === todayKey) head.append(reserve(el("span", "dtoday", t("todayTag")), "w", L((d) => d.todayTag)));
        cell.append(head);

        const list = el("div", "chips");
        data.events
          .filter((ev) => pointKey(ev) === key && ev.type !== "double_usage")
          .sort((a, b) => pointTime(a) - pointTime(b))
          .forEach((ev) => list.append(chip(ev)));
        cell.append(list);

        const bars = el("div", "bars");
        periods.forEach((ev, lane) => {
          const group = `lane-${row[0]}-${lane}`;
          const first = dayKey(new Date(ev.start));
          const last = lastDayKey(ev.end);
          if (key < first || key > last) {
            bars.append(reserve(el("div", "bar spacer"), "h", [""], group));
            return;
          }
          const b = el("div", `bar ${ev.type === "reset_offer" ? "dashed" : "solid"}`);
          b.style.setProperty("--pc", providerColor(ev.provider));
          b.style.setProperty("--pt", providerText(ev.provider));
          if (key === first) b.classList.add("first");
          if (key === last) b.classList.add("last");
          const showText = key === first || i === 0;
          b.textContent = showText ? barText(I18N[lang], ev) : "";
          reserve(b, "h", showText ? L((d) => barText(d, ev)) : [""], group);
          b.title = `${label(ev.title)} · ${shortDate(first)} ${hhmm(new Date(ev.start))} – ${shortDate(dayKey(new Date(ev.end)))} ${hhmm(new Date(ev.end))}`;
          bars.append(b);
        });
        cell.append(bars);
        cal.append(cell);
      });
    });
  }

  function drawList() {
    const ol = $("events");
    ol.replaceChildren();
    const [spanStart, spanEnd] = shownSpan(shownRows());
    const items = data.events
      .filter((ev) => {
        const first = isPeriod(ev) ? dayKey(new Date(ev.start)) : pointKey(ev);
        const last = isPeriod(ev) ? lastDayKey(ev.end) : first;
        return last >= spanStart && first <= spanEnd;
      })
      .sort((a, b) => new Date(a.start) - new Date(b.start));

    const allStatus = LANGS.flatMap((l) => Object.values(I18N[l].status));
    const allConf = LANGS.flatMap((l) => Object.values(I18N[l].confidence).map((v) => `${I18N[l].confidenceLabel} ${v}`));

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
      top.append(reserve(el("span", `badge s-${ev.status}`, t("status")[ev.status]), "w", allStatus, "badge-s"));
      top.append(
        reserve(el("span", `badge c-${ev.confidence}`, `${t("confidenceLabel")} ${t("confidence")[ev.confidence]}`), "w", allConf, "badge-c")
      );
      const title = reserve(el("div", "etitle", label(ev.title)), "h", L((d, l) => ev.title[l] || ev.title.en));
      li.append(top, title);
      if (ev.note) li.append(reserve(el("div", "enote", label(ev.note)), "h", L((d, l) => ev.note[l] || ev.note.en)));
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

  function sourceLinks(urls) {
    const src = el("div", "srcs");
    for (const raw of urls || []) {
      const u = safeUrl(raw);
      if (!u) continue;
      const a = el("a", null, u.hostname.replace(/^www\./, ""));
      a.href = u.href;
      a.rel = "noopener noreferrer nofollow";
      a.target = "_blank";
      src.append(a);
    }
    return src;
  }

  function drawRules() {
    const ul = $("rules");
    ul.replaceChildren();
    const rules = data.rules || [];
    $("rulesSec").hidden = rules.length === 0;
    for (const r of rules) {
      const li = el("li");
      li.style.setProperty("--pc", providerColor(r.provider));
      const head = el("div", "row");
      head.append(el("strong", null, providerName(r.provider)), el("span", "when", r.plans));
      const text = reserve(el("div", "rtext", label(r.text)), "h", L((d, l) => r.text[l] || r.text.en));
      li.append(head, text, sourceLinks(r.source_urls));
      ul.append(li);
    }
  }

  let loadFailed = false;

  function drawAll() {
    FIT.length = 0;
    applyStatic();
    if (!data) {
      if (loadFailed) {
        const p = el("p", "error", t("loadError"));
        $("calendar").replaceChildren(p);
        reserve(p, "h", L((d) => d.loadError));
      }
      fitAll();
      return;
    }
    drawLegend();
    drawCalendar();
    drawList();
    drawRules();
    const up = new Date(data.updated_at);
    $("updated").textContent = `${shortDate(dayKey(up))} ${hhmm(up)} (${t("tz")})`;
    $("updated").dateTime = data.updated_at;
    fitAll();
  }

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(fitAll, 120);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);

  /* ---------- navigation ---------- */

  function cursorFromHash() {
    const m = /^#(\d{4}-\d{2}(?:-\d{2})?)$/.exec(location.hash);
    if (!m) return dayKey(new Date());
    return m[1].length === 7 ? `${m[1]}-01` : m[1];
  }

  function addMonths(key, n) {
    const [y, m] = key.split("-").map(Number);
    const d = new Date(Date.UTC(y, m - 1 + n, 1, 12));
    return d.toISOString().slice(0, 10);
  }

  function isCurrent(key) {
    const now = dayKey(new Date());
    return view === "week" ? mondayOf(key) === mondayOf(now) : key.slice(0, 7) === now.slice(0, 7);
  }

  function go(key) {
    cursorKey = key;
    const params = new URLSearchParams(location.search);
    // Month is the default; keep the week view in the address, so a reload or a shared link stays on the week.
    if (view === "week") params.set("view", "week");
    else params.delete("view");
    const q = params.toString() ? `?${params}` : "";
    const hash = isCurrent(key) ? "" : view === "week" ? `#${mondayOf(key)}` : `#${key.slice(0, 7)}`;
    history.replaceState(null, "", location.pathname + q + hash);
    drawAll();
  }

  $("prev").addEventListener("click", () => go(view === "week" ? addDays(cursorKey, -7) : addMonths(cursorKey, -1)));
  $("next").addEventListener("click", () => go(view === "week" ? addDays(cursorKey, 7) : addMonths(cursorKey, 1)));
  $("today").addEventListener("click", () => go(dayKey(new Date())));
  document.querySelectorAll("[data-view]").forEach((b) => {
    b.addEventListener("click", () => {
      const next = b.getAttribute("data-view");
      if (next === view) return;
      view = next;
      go(cursorKey);
    });
  });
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
      if (!cursorKey) cursorKey = cursorFromHash();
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
