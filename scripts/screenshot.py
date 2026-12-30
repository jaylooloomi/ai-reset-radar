#!/usr/bin/env python3
"""Take a PNG of the weekly calendar for the morning report.

Serves the built site folder on a local port, opens it in headless Chromium
with Playwright at a fixed width, waits until the seven day cells are drawn,
and saves the header + week bar + calendar as calendar.png.

Usage: python3 scripts/screenshot.py <site-dir> [--out <site-dir>/calendar.png] [--lang zh-TW] [--width 1280] [--view week|month]
Needs: pip install playwright && python -m playwright install --with-deps chromium
"""
from __future__ import annotations

import argparse
import functools
import http.server
import socketserver
import sys
import threading
from pathlib import Path


def serve(directory: Path) -> tuple[socketserver.TCPServer, int]:
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(directory))
    handler.log_message = lambda *a, **k: None  # type: ignore[assignment]
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, port


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("site", help="folder that holds index.html, assets/ and data/latest.json")
    ap.add_argument("--out", default=None)
    ap.add_argument("--lang", default="zh-TW", choices=["zh-TW", "en", "ja", "ko"])
    ap.add_argument("--width", type=int, default=1280)
    ap.add_argument("--view", default="week", choices=["week", "month"])
    args = ap.parse_args()

    site = Path(args.site).resolve()
    out = Path(args.out) if args.out else site / "calendar.png"
    if not (site / "data" / "latest.json").is_file():
        print("error: data/latest.json is missing; run scripts/build_latest.py first")
        return 1

    from playwright.sync_api import sync_playwright

    httpd, port = serve(site)
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(
                viewport={"width": args.width, "height": 900},
                device_scale_factor=2,
                locale=args.lang,
                timezone_id="Asia/Taipei",
                color_scheme="light",
            )
            page.goto(f"http://127.0.0.1:{port}/index.html?lang={args.lang}&view={args.view}", wait_until="networkidle")
            page.wait_for_function("document.querySelectorAll('#calendar .day').length >= 7", timeout=15000)
            page.evaluate("document.fonts && document.fonts.ready")
            page.wait_for_timeout(400)
            top = page.locator("header.top").bounding_box()
            cal = page.locator("#calendar").bounding_box()
            if not top or not cal:
                print("error: calendar not found on the page")
                return 1
            clip = {
                "x": 0,
                "y": top["y"],
                "width": args.width,
                "height": cal["y"] + cal["height"] + 16 - top["y"],
            }
            page.screenshot(path=str(out), clip=clip)
            browser.close()
    finally:
        httpd.shutdown()

    print(f"ok: wrote {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
