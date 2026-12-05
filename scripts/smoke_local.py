#!/usr/bin/env python3
"""Smoke-test local sobre http://127.0.0.1:8012 (viewport móvil 390x844) con cierre garantizado."""
from __future__ import annotations

import functools
import http.server
import json
import socketserver
import threading
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PORT = 8012


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: object) -> None:
        pass


def main() -> None:
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    try:
        base = f"http://127.0.0.1:{PORT}"
        manifest = json.loads((ROOT / "content" / "weekly-tips" / "manifest.json").read_text(encoding="utf-8"))
        paths = [
            "/",
            "/sitemap.xml",
            "/robots.txt",
            "/assets/brand/favicon.svg",
            "/assets/brand/apple-touch-icon.png",
            "/assets/js/weekly-tips.js",
        ] + [f"/tips/{t['slug']}/index.html" for t in manifest["tips"]]

        for p in paths:
            with urllib.request.urlopen(base + p, timeout=5) as resp:
                assert resp.status == 200, f"HTTP {resp.status} en {p}"
                if p == "/" or p.endswith(".html"):
                    assert 'href="#"' not in resp.read().decode("utf-8"), f"Enlace muerto href='#' en {p}"
        print(f"HTTP_OK: {len(paths)}/{len(paths)} rutas 200 OK, 0 href='#'")

        try:
            from playwright.sync_api import sync_playwright

            with sync_playwright() as pw:
                browser = pw.chromium.launch(channel="msedge", headless=True)
                page = browser.new_page(viewport={"width": 390, "height": 844})
                page.goto(base + "/", wait_until="load")
                page.wait_for_selector("#cf-nav-toggle")
                page.wait_for_timeout(600)

                header_h = page.locator("header.cf-header").bounding_box()["height"]
                overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
                assert header_h < 72, f"Header móvil demasiado alto: {header_h}px"
                assert overflow <= 0, f"Desbordamiento horizontal en 390x844: +{overflow}px"

                assert page.locator("#cf-mobile-nav").is_hidden()
                page.click("#cf-nav-toggle")
                assert page.locator("#cf-mobile-nav").is_visible()
                page.click("#cf-nav-toggle")
                assert page.locator("#cf-mobile-nav").is_hidden()

                page.click('[aria-controls="cf-tips-panel"]')
                page.wait_for_selector('[data-tip-quick]')
                page.locator('[data-tip-quick]').first.click()
                assert page.evaluate("document.getElementById('p12-tip-modal').open") is True
                assert page.locator("#p12-tip-modal-copy").is_visible()
                page.click("#p12-tip-modal [data-cf-close]")
                assert page.evaluate("document.getElementById('p12-tip-modal').open") is False
                assert page.evaluate("Boolean(document.activeElement?.getAttribute('data-tip-quick'))") is True
                browser.close()
                print(f"SMOKE_390x844_OK: header={header_h:.1f}px (<72), overflow={overflow}px, modal+focus=OK")
        except ImportError:
            print("PLAYWRIGHT_NOT_INSTALLED")
    finally:
        httpd.shutdown()
        httpd.server_close()
        print("SERVER_8012_STOPPED")


if __name__ == "__main__":
    main()
