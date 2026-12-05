#!/usr/bin/env python3
"""Verificación en vivo de producción para formatter.jw-solutions.com y jw-solutions.com."""
from __future__ import annotations

import re
import urllib.request

P012_BASE = "https://formatter.jw-solutions.com"
P001_BASE = "https://jw-solutions.com"


def check_http(url: str) -> tuple[int, dict[str, str], str]:
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "JW-Prod-Verifier/1.0", "Cache-Control": "no-cache"},
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        headers = {k.lower(): v for k, v in resp.headers.items()}
        body = resp.read().decode("utf-8", errors="replace")
        return resp.status, headers, body


def main() -> None:
    print("=== 1. HTTP & HEADERS: JW Code Formatter ===")
    p012_urls = [
        f"{P012_BASE}/",
        f"{P012_BASE}/tips/dax-var-return-formatting/index.html",
        f"{P012_BASE}/sitemap.xml",
        f"{P012_BASE}/robots.txt",
        f"{P012_BASE}/assets/brand/favicon.svg",
    ]
    for u in p012_urls:
        try:
            st, hdrs, body = check_http(u)
            extra = ""
            if u == f"{P012_BASE}/":
                csp = hdrs.get("content-security-policy", "MISSING")
                xfo = hdrs.get("x-frame-options", "MISSING")
                xcto = hdrs.get("x-content-type-options", "MISSING")
                etag = hdrs.get("etag", "NONE")
                has_nav = 'id="cf-mobile-nav"' in body
                has_logo = "logo-formatter.svg" in body
                extra = (
                    f" | XFO={xfo} | XCTO={xcto} | ETag={etag} | CSP_OK={('esm.sh' in csp)} "
                    f"| mobile_nav={has_nav} | cf_logo={has_logo}"
                )
            print(f"  {st} {u}{extra}")
        except Exception as exc:
            print(f"  ERR {u}: {exc}")

    print("\n=== 2. HTTP & HTML: JW Solutions Hub ===")
    st1, _, body1 = check_http(f"{P001_BASE}/")
    has_herr = 'id="herramientas"' in body1
    has_fmt_links = body1.count("https://formatter.jw-solutions.com/")
    has_cf_eco = ">CF<" in body1 and "JW Code Formatter" in body1
    eco_idx = body1.find('id="ecosystem-strip"')
    eco_slice = body1[eco_idx : body1.find("</section>", eco_idx)] if eco_idx != -1 else ""
    tasa_provisional = ("eco-link--provisional" in eco_slice) and ("ratecents" not in eco_slice.lower())
    zero_excl = re.search(r"segu" + r"bot|\bp0" + r"14\b", body1, re.I) is None
    print(
        f"  {st1} {P001_BASE}/ | #herramientas={has_herr} | formatter_links={has_fmt_links} | "
        f"cf_isotipo={has_cf_eco} | tasa_provisional={tasa_provisional} | zero_excl={zero_excl}"
    )

    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("\nPlaywright no instalado; verificación HTTP completada.")
        return

    print("\n=== 3. BROWSER LIVE CHECK (Edge headless) ===")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge", headless=True)

        p12_errors: list[str] = []
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.on("pageerror", lambda e: p12_errors.append(f"PAGEERROR: {e}"))
        page.on("console", lambda m: p12_errors.append(f"CONSOLE[{m.type}]: {m.text}") if m.type == "error" else None)
        page.goto(f"{P012_BASE}/", wait_until="load", timeout=30000)
        page.wait_for_timeout(1000)

        header_box = page.locator("header.cf-header").bounding_box()
        header_h = header_box["height"] if header_box else -1
        overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        mobile_nav_ok = False
        quick_ok = False
        focus_ok = False
        if page.locator("#cf-nav-toggle").count() > 0:
            page.click("#cf-nav-toggle")
            mobile_nav_ok = page.locator("#cf-mobile-nav").is_visible()
            page.click("#cf-nav-toggle")
        if page.locator('[aria-controls="cf-tips-panel"]').count() > 0:
            page.click('[aria-controls="cf-tips-panel"]')
            page.wait_for_selector('[data-tip-quick]', timeout=8000)
            page.locator('[data-tip-quick]').first.click()
            quick_ok = bool(page.evaluate("document.getElementById('p12-tip-modal')?.open"))
            page.click("#p12-tip-modal [data-cf-close]")
            focus_ok = bool(page.evaluate("Boolean(document.activeElement?.getAttribute('data-tip-quick'))"))

        print(
            f"  FORMATTER_MOBILE_390x844: header={header_h:.1f}px | overflow={overflow}px | "
            f"mobile_nav={mobile_nav_ok} | quick_modal={quick_ok} | focus_return={focus_ok} | errors={len(p12_errors)}"
        )

        p01_errors: list[str] = []
        page1 = browser.new_page(viewport={"width": 1280, "height": 800})
        page1.on("pageerror", lambda e: p01_errors.append(f"PAGEERROR: {e}"))
        page1.goto(f"{P001_BASE}/", wait_until="load", timeout=30000)
        page1.wait_for_timeout(800)
        herr_es = page1.locator('#herramientas a[href="https://formatter.jw-solutions.com/"][data-lang="es"]').is_visible() if page1.locator("#herramientas").count() > 0 else False
        if page1.locator("#lang-toggle").count() > 0:
            page1.click("#lang-toggle")
            page1.wait_for_timeout(300)
        herr_en = page1.locator('#herramientas a[href="https://formatter.jw-solutions.com/"][data-lang="en"]').is_visible() if page1.locator("#herramientas").count() > 0 else False
        cf_svg = page1.locator('#ecosystem-strip [data-eco-icon="formatter"] svg text').text_content() if page1.locator('#ecosystem-strip [data-eco-icon="formatter"] svg text').count() > 0 else ""
        print(
            f"  HUB_LIVE_DESKTOP: #herramientas_ES={herr_es} | #herramientas_EN={herr_en} | "
            f"eco_cf_svg='{cf_svg}' | pageerrors={len(p01_errors)}"
        )
        browser.close()


if __name__ == "__main__":
    main()
