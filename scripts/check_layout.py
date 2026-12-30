#!/usr/bin/env python3
"""Check that switching language does not move or resize anything.

Opens the built site in headless Chromium at a desktop and a phone width,
renders it in zh-TW, en, ja and ko, records the box of every layout element,
and compares each language with zh-TW. The footer may change height, so only
its top edge is compared.

Usage: python3 scripts/check_layout.py <site-dir> [--tolerance 0.5]
Exit code 1 if any box differs by more than the tolerance (in CSS pixels).
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from screenshot import serve  # noqa: E402

LANGS = ["zh-TW", "en", "ja", "ko"]
WIDTHS = [1440, 1280, 1101, 1100, 390]
SELECTORS = [
    "header.top", ".brand img", ".brand-text h1", ".brand-text .sub", "#prev", "#today", "#next",
    "[data-lang]", "#range", "#legend", "#legend li", ".ltext", ".day", ".dhead", ".dname", ".ddate", ".dtoday",
    ".chip", ".chip .pname", ".chip .ptime", ".chip .ptag", ".bar", ".list h3", "#events li",
    "#events .row", "#events .when", "#events .badge", "#events .etitle", "#events .enote", "#events .srcs",
    "[data-view]", ".wkhead", ".dnum", "#listTitle", "#rules li", ".rtext",
]

# Any element that clips its content and has more content than room is cut text.
CUT_JS = """() => {
  const cut = [];
  for (const n of document.querySelectorAll("header *, main *")) {
    if (n.closest("footer")) continue;
    if (n.matches(".day, .bars")) continue;
    const cs = getComputedStyle(n);
    const clips = cs.overflowX !== "visible" || cs.overflowY !== "visible" || cs.textOverflow === "ellipsis";
    if (!clips || !n.textContent.trim()) continue;
    if (n.scrollWidth > n.clientWidth + 1 || n.scrollHeight > n.clientHeight + 1) {
      cut.push(`${n.tagName.toLowerCase()}.${[...n.classList].join(".")} "${n.textContent.trim().slice(0, 40)}" ${n.scrollWidth}x${n.scrollHeight} in ${n.clientWidth}x${n.clientHeight}`);
    }
  }
  return cut;
}"""

JS = """(sels) => {
  const out = {};
  for (const s of sels) {
    out[s] = [...document.querySelectorAll(s)].map((n) => {
      const r = n.getBoundingClientRect();
      return [r.x, r.y + window.scrollY, r.width, r.height].map((v) => Math.round(v * 10) / 10);
    });
  }
  const f = document.querySelector("footer.about").getBoundingClientRect();
  out["footer.about (top)"] = [[0, Math.round((f.y + window.scrollY) * 10) / 10, 0, 0]];
  return out;
}"""


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("site")
    ap.add_argument("--tolerance", type=float, default=0.5)
    ap.add_argument("--hash", default="", help="week to show, e.g. #2026-12-21")
    args = ap.parse_args()

    from playwright.sync_api import sync_playwright

    httpd, port = serve(Path(args.site).resolve())
    problems: list[str] = []
    summary = {}
    by_view: dict = {}
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            for view in ["week", "month"]:
              for width in WIDTHS:
                  boxes = {}
                  for lang in LANGS:
                      page = browser.new_page(viewport={"width": width, "height": 900}, locale=lang, timezone_id="Asia/Taipei")
                      page.goto(f"http://127.0.0.1:{port}/index.html?lang={lang}&view={view}{args.hash}", wait_until="networkidle")
                      page.wait_for_function("document.querySelectorAll('#calendar .day').length >= 7", timeout=15000)
                      page.evaluate("document.fonts && document.fonts.ready")
                      page.wait_for_timeout(400)
                      boxes[lang] = page.evaluate(JS, SELECTORS)
                      for c in page.evaluate(CUT_JS):
                          problems.append(f"{view} {width}px {lang} cut text: {c}")
                      page.close()
                  by_view[(view, width)] = boxes
                  base = boxes["zh-TW"]
                  worst = 0.0
                  for lang in LANGS[1:]:
                      for sel, items in base.items():
                          other = boxes[lang].get(sel, [])
                          if len(other) != len(items):
                              problems.append(f"{view} {width}px {lang} {sel}: {len(other)} boxes vs {len(items)} in zh-TW")
                              continue
                          for i, (a, b) in enumerate(zip(items, other)):
                              d = max(abs(x - y) for x, y in zip(a, b))
                              worst = max(worst, d)
                              if d > args.tolerance:
                                  problems.append(f"{view} {width}px {lang} {sel}[{i}]: zh-TW {a} vs {b}")
                  summary[f"{view} {width}px"] = {"boxes_per_language": sum(len(v) for v in base.values()), "max_diff_px": worst}
            # Switching week <-> month must not move the header, the controls, the range line or the legend.
            fixed = ["header.top", "#prev", "#today", "#next", "[data-view]", "[data-lang]", "#range", "#legend"]
            for width in WIDTHS:
                for lang in LANGS:
                    wk, mo = by_view[("week", width)][lang], by_view[("month", width)][lang]
                    for sel in fixed:
                        for i, (a, b) in enumerate(zip(wk.get(sel, []), mo.get(sel, []))):
                            if max(abs(x - y) for x, y in zip(a, b)) > args.tolerance:
                                problems.append(f"week->month {width}px {lang} {sel}[{i}]: {a} vs {b}")
            browser.close()
    finally:
        httpd.shutdown()

    print(json.dumps(summary, ensure_ascii=False))
    if problems:
        for line in problems[:60]:
            print("shift:", line)
        print(f"\n{len(problems)} problem(s): boxes that move or text that is cut")
        return 1
    print("ok: no box moves or resizes between zh-TW, en, ja and ko, and no text is cut")
    return 0


if __name__ == "__main__":
    sys.exit(main())
