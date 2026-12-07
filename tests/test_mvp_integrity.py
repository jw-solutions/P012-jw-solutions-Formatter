"""Suite integral de verificación, seguridad, i18n, marca {CF} y presupuesto para JW Code Formatter.

Ejecutable directamente con:
    python tests/test_mvp_integrity.py
Compatible también con pytest.
"""
from __future__ import annotations

import json
import re
import struct
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

import build_static_pages  # noqa: E402

SITE_ORIGIN = "https://formatter.jw-solutions.com"
SUPPORTED_LANGS = ("es", "en", "pt-BR", "pt-PT", "fr", "de", "it")
DELIVERABLE_DIRS = [ROOT / "assets", ROOT / "config", ROOT / "content", ROOT / "tips"]
DELIVERABLE_FILES = [
    ROOT / "index.html",
    ROOT / "_headers",
    ROOT / "features.runtime.json",
    ROOT / "sitemap.xml",
    ROOT / "robots.txt",
]


def _iter_deliverable_files() -> list[Path]:
    files = [p for p in DELIVERABLE_FILES if p.is_file()]
    for folder in DELIVERABLE_DIRS:
        if folder.exists():
            files.extend(
                p
                for p in folder.rglob("*")
                if p.is_file() and "__pycache__" not in p.parts
            )
    return files


def _iter_html_files() -> list[Path]:
    return [p for p in _iter_deliverable_files() if p.suffix.lower() == ".html"]


def _extract_js_locale_keys(js_text: str) -> set[str]:
    return set(re.findall(r"^\s+([a-zA-Z0-9_]+)\s*:", js_text, flags=re.MULTILINE))


def test_required_deliverables_brand_and_triad_exist() -> None:
    expected = [
        "docs/PlanDeTrabajo.md",
        "docs/pendientes.md",
        "docs/MapaDelProyecto.md",
        "docs/ManualDeMarca.md",
        "docs/GuiaEnlaceP001.md",
        "scripts/build_static_pages.py",
        "index.html",
        "_headers",
        "sitemap.xml",
        "robots.txt",
        "features.runtime.json",
        "config/site.config.json",
        "content/weekly-tips/manifest.json",
        "assets/brand/favicon.svg",
        "assets/brand/logo-formatter.svg",
        "assets/brand/logo-formatter-dark.svg",
        "assets/brand/og-default.svg",
        "assets/brand/apple-touch-icon.png",
        "assets/css/tokens.css",
        "assets/css/base.css",
        "assets/css/workspace.css",
        "assets/css/editorial.css",
        "assets/css/network-footer.css",
        "assets/js/dom-safe.js",
        "assets/js/disclosure.js",
        "assets/js/api-client.js",
        "assets/js/ecosystem.js",
        "assets/js/account-pro.js",
        "assets/js/i18n.js",
        "assets/js/app.js",
        "assets/js/tip-page.js",
        "assets/js/weekly-tips.js",
    ]
    for code in SUPPORTED_LANGS:
        expected.append(f"assets/js/locales/{code}.js")
    missing = [rel for rel in expected if not (ROOT / rel).is_file()]
    assert not missing, f"Archivos obligatorios faltantes: {missing}"


def test_brand_cf_isotipo_and_apple_touch_icon_no_exif() -> None:
    favicon = (ROOT / "assets" / "brand" / "favicon.svg").read_text(encoding="utf-8")
    assert 'viewBox="0 0 100 100"' in favicon
    assert "#0B111E" in favicon and "#22D3EE" in favicon and "#3B82F6" in favicon
    assert ">CF<" in favicon

    for svg_name in ("logo-formatter.svg", "logo-formatter-dark.svg", "og-default.svg"):
        svg_txt = (ROOT / "assets" / "brand" / svg_name).read_text(encoding="utf-8")
        assert "viewBox=" in svg_txt, f"Falta viewBox en {svg_name}"

    png = (ROOT / "assets" / "brand" / "apple-touch-icon.png").read_bytes()
    assert png.startswith(b"\x89PNG\r\n\x1a\n"), "apple-touch-icon.png no es PNG válido"
    pos = 8
    chunks: list[bytes] = []
    width = height = 0
    while pos < len(png):
        length = struct.unpack(">I", png[pos : pos + 4])[0]
        ctype = png[pos + 4 : pos + 8]
        cdata = png[pos + 8 : pos + 8 + length]
        chunks.append(ctype)
        if ctype == b"IHDR":
            width, height = struct.unpack(">II", cdata[:8])
        pos += 12 + length
    assert (width, height) == (180, 180), f"Dimensiones esperadas 180x180, obtenido {(width, height)}"
    assert set(chunks) == {b"IHDR", b"IDAT", b"IEND"}, f"Chunks auxiliares/EXIF detectados: {chunks}"


def test_static_tip_pages_sitemap_and_robots() -> None:
    manifest = json.loads((ROOT / "content" / "weekly-tips" / "manifest.json").read_text(encoding="utf-8"))
    tips = manifest.get("tips", [])
    assert len(tips) >= 5, "Se requieren al menos 5 Weekly Tips."

    sitemap_xml = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    root_el = ET.fromstring(sitemap_xml)
    ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    locs = {el.text for el in root_el.findall("sm:url/sm:loc", ns)}
    assert f"{SITE_ORIGIN}/" in locs

    for tip in tips:
        slug = tip["slug"]
        page = ROOT / "tips" / slug / "index.html"
        assert page.is_file(), f"Falta página dedicada {page}"
        html_txt = page.read_text(encoding="utf-8")
        assert f'<link rel="canonical" href="{SITE_ORIGIN}/tips/{slug}/">' in html_txt
        assert '"@type": "TechArticle"' in html_txt
        assert html_txt.count('rel="alternate" hreflang=') == 8
        assert "../../assets/brand/favicon.svg" in html_txt
        assert f"{SITE_ORIGIN}/tips/{slug}/" in locs

    robots = (ROOT / "robots.txt").read_text(encoding="utf-8")
    assert f"Sitemap: {SITE_ORIGIN}/sitemap.xml" in robots


def test_csp_single_source_of_truth_parity() -> None:
    canonical_csp = build_static_pages.get_canonical_csp(ROOT)
    expected_hash = build_static_pages.extract_importmap_sha256((ROOT / "index.html").read_text(encoding="utf-8"))
    assert f"'{expected_hash}'" in canonical_csp

    # script-src sin unsafe-inline ni unsafe-eval
    m_script = re.search(r"script-src\s+([^;]+)", canonical_csp)
    assert m_script is not None
    assert "unsafe-inline" not in m_script.group(1)
    assert "unsafe-eval" not in m_script.group(1)

    headers = (ROOT / "_headers").read_text(encoding="utf-8")
    assert f"Content-Security-Policy: {canonical_csp}; frame-ancestors 'none'" in headers
    assert "X-Frame-Options: DENY" in headers
    assert "X-Content-Type-Options: nosniff" in headers
    assert "Referrer-Policy: strict-origin-when-cross-origin" in headers
    assert "Permissions-Policy:" in headers

    for html_file in _iter_html_files():
        text = html_file.read_text(encoding="utf-8")
        m_meta = re.search(r'<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"', text)
        assert m_meta is not None, f"Meta CSP ausente en {html_file.relative_to(ROOT)}"
        assert m_meta.group(1) == canonical_csp, f"CSP desalineada en {html_file.relative_to(ROOT)}"


def test_security_hygiene_zero_innerhtml_inline_style_codes_and_temp_files() -> None:
    excluded_rx = re.compile(r"segu" + r"bot|\bp0" + r"14\b", re.IGNORECASE)
    internal_code_rx = re.compile(r"\bP0\d{2}\b", re.IGNORECASE)
    secret_rx = re.compile(r"sk_live_|AIza[0-9A-Za-z\-_]{35}|ghp_[0-9A-Za-z]{36}|188552430", re.IGNORECASE)

    # Cero archivos temporales en el repo
    temp_hits = [
        p.relative_to(ROOT).as_posix()
        for p in ROOT.rglob("*")
        if p.is_file() and (p.name.endswith((".tmp", ".swp")) or ".bak" in p.name)
    ]
    assert not temp_hits, f"Archivos temporales detectados: {temp_hits}"

    for f in _iter_deliverable_files():
        if f.suffix.lower() in {".png", ".ico", ".jpg", ".webp"}:
            continue
        txt = f.read_text(encoding="utf-8")
        rel = f.relative_to(ROOT).as_posix()
        assert excluded_rx.search(txt) is None, f"Referencia excluida detectada en {rel}"
        assert secret_rx.search(txt) is None, f"Posible secreto/PII detectado en {rel}"
        assert internal_code_rx.search(txt) is None, f"Código interno P0xx expuesto en {rel}"

        if f.suffix.lower() == ".html":
            assert not re.search(r"\sstyle\s*=", txt, re.IGNORECASE), f"style inline detectado en {rel}"
        if f.suffix.lower() == ".js":
            assert ".innerHTML" not in txt, f".innerHTML detectado en {rel}"
            assert "insertAdjacentHTML" not in txt, f"insertAdjacentHTML detectado en {rel}"
            assert "style.cssText" not in txt, f"style.cssText detectado en {rel}"


def test_i18n_seven_locales_parity() -> None:
    es_keys = _extract_js_locale_keys((ROOT / "assets" / "js" / "locales" / "es.js").read_text(encoding="utf-8"))
    assert len(es_keys) >= 140, f"Claves insuficientes en es.js: {len(es_keys)}"
    for code in SUPPORTED_LANGS[1:]:
        p = ROOT / "assets" / "js" / "locales" / f"{code}.js"
        keys = _extract_js_locale_keys(p.read_text(encoding="utf-8"))
        assert keys == es_keys, f"Desfase i18n en {code}.js: faltan={es_keys - keys}, sobran={keys - es_keys}"


def test_header_disclosure_and_ecosystem_strip() -> None:
    base_css = (ROOT / "assets" / "css" / "base.css").read_text(encoding="utf-8")
    assert re.search(r"\[hidden\]\s*\{\s*display:\s*none\s*!important;\s*\}", base_css)
    assert ".nav-user-badge:empty" in base_css
    assert "@media (min-width: 1080px)" in base_css

    index_html = (ROOT / "index.html").read_text(encoding="utf-8")
    assert 'aria-expanded="false" aria-controls="cf-history-panel"' in index_html
    assert 'id="cf-history-panel" class="cf-disclosure-panel" hidden' in index_html
    assert 'aria-expanded="false" aria-controls="cf-plans-panel"' in index_html
    assert 'id="cf-plans-panel" class="cf-disclosure-panel" hidden' in index_html
    assert 'aria-expanded="false" aria-controls="cf-tips-panel"' in index_html
    assert 'id="cf-tips-panel" class="cf-disclosure-panel" hidden' in index_html
    assert index_html.count('rel="alternate" hreflang=') == 8
    assert '"@type": "SoftwareApplication"' in index_html

    # 7 opciones estáticas en #cf-ui-lang
    m_sel = re.search(r'<select[^>]*id="cf-ui-lang"[^>]*>([\s\S]*?)</select>', index_html)
    assert m_sel is not None
    opts = re.findall(r'<option[^>]*value="([^"]+)"', m_sel.group(1))
    assert opts == list(SUPPORTED_LANGS), f"Opciones #cf-ui-lang inválidas: {opts}"

    # Menú móvil compacto 1 fila y modal Vista rápida + 0 formulario Newsletter + 0 href="#"
    assert 'id="cf-mobile-nav" class="cf-mobile-nav" hidden' in index_html
    assert 'aria-expanded="false" aria-controls="cf-mobile-nav"' in index_html
    assert 'id="cf-history-section"' in index_html
    assert 'id="p12-tip-modal"' in index_html
    assert 'id="p12-tip-modal-copy"' in index_html
    assert 'id="p12-tip-modal-load"' in index_html
    assert 'id="p12-tip-modal-link"' in index_html
    assert 'id="p12-nl-form"' not in index_html
    assert 'class="p12-cloud-card"' in index_html

    weekly_js = (ROOT / "assets" / "js" / "weekly-tips.js").read_text(encoding="utf-8")
    assert "data-tip-quick" in weekly_js
    assert "showModal" in weekly_js
    assert "lastModalTrigger?.focus?.()" in weekly_js

    for html_file in _iter_html_files():
        h_txt = html_file.read_text(encoding="utf-8")
        assert 'href="#"' not in h_txt, f"Enlace muerto href='#' en {html_file.relative_to(ROOT)}"

    # Ecosistema 1x4: RateCents activo con enlace real e isotipo ¢ ·
    assert 'class="ecosystem-strip"' in index_html
    assert 'id="eco-link-hub"' in index_html
    assert 'id="eco-link-academy"' in index_html
    assert 'id="eco-link-formatter"' in index_html
    assert 'aria-current="page"' in index_html
    assert 'id="eco-link-calculator"' in index_html
    assert 'href="https://ratecents.jw-solutions.com/"' in index_html
    assert 'href="https://jw-solutions.com/"' in index_html
    assert 'href="https://codelab.jw-solutions.com/"' in index_html
    assert "TasaKambio" not in index_html


def test_static_budget_four_levels() -> None:
    # Nivel 1: Carga inicial portada (es) sin paquetes lazy
    initial_files = [
        ROOT / "index.html",
        ROOT / "features.runtime.json",
        ROOT / "config" / "site.config.json",
        ROOT / "config" / "documentation-languages.js",
        ROOT / "content" / "weekly-tips" / "manifest.json",
        ROOT / "assets" / "brand" / "logo-formatter.svg",
        ROOT / "assets" / "brand" / "favicon.svg",
        ROOT / "assets" / "css" / "tokens.css",
        ROOT / "assets" / "css" / "base.css",
        ROOT / "assets" / "css" / "workspace.css",
        ROOT / "assets" / "css" / "editorial.css",
        ROOT / "assets" / "css" / "network-footer.css",
        ROOT / "assets" / "css" / "seasonal-ambient.css",
        ROOT / "assets" / "js" / "app.js",
        ROOT / "assets" / "js" / "ui-controller.js",
        ROOT / "assets" / "js" / "i18n.js",
        ROOT / "assets" / "js" / "locales" / "es.js",
        ROOT / "assets" / "js" / "dom-safe.js",
        ROOT / "assets" / "js" / "disclosure.js",
        ROOT / "assets" / "js" / "api-client.js",
        ROOT / "assets" / "js" / "ecosystem.js",
        ROOT / "assets" / "js" / "account-pro.js",
        ROOT / "assets" / "js" / "editor.js",
        ROOT / "assets" / "js" / "detect.js",
        ROOT / "assets" / "js" / "formatters.js",
        ROOT / "assets" / "js" / "doc-generator.js",
        ROOT / "assets" / "js" / "json-documentation-adapter.js",
        ROOT / "assets" / "js" / "structured-doc-ui.js",
        ROOT / "assets" / "js" / "diff-view.js",
        ROOT / "assets" / "js" / "actions.js",
        ROOT / "assets" / "js" / "history.js",
        ROOT / "assets" / "js" / "academy-cta.js",
        ROOT / "assets" / "js" / "weekly-tips.js",
        ROOT / "assets" / "js" / "ga4-consent.js",
        ROOT / "assets" / "js" / "seasonal-ambient.js",
    ]
    level1_kb = sum(p.stat().st_size for p in initial_files if p.is_file()) / 1024
    assert level1_kb < 250.0, f"Nivel 1 (portada ES) excede 250 KB: {level1_kb:.2f} KB"

    # Nivel 2: Paquete lazy por idioma adicional (< 86 KB)
    lazy_sizes = {
        code: (ROOT / "assets" / "js" / "locales" / f"{code}.js").stat().st_size / 1024
        for code in SUPPORTED_LANGS[1:]
    }
    max_lazy_kb = max(lazy_sizes.values())
    assert max_lazy_kb < 86.0, f"Nivel 2 (paquete lazy idioma) excede 86 KB: {max_lazy_kb:.2f} KB"

    # Nivel 3: Base en disco (sin locales lazy) (< 700 KB)
    all_deliverables = _iter_deliverable_files()
    lazy_paths = {ROOT / "assets" / "js" / "locales" / f"{c}.js" for c in SUPPORTED_LANGS[1:]}
    level3_kb = sum(p.stat().st_size for p in all_deliverables if p not in lazy_paths) / 1024
    assert level3_kb < 700.0, f"Nivel 3 (base en disco) excede 700 KB: {level3_kb:.2f} KB"

    # Nivel 4: Paquete total en disco (< 1180 KB)
    level4_kb = sum(p.stat().st_size for p in all_deliverables) / 1024
    assert level4_kb < 1180.0, f"Nivel 4 (paquete total) excede 1180 KB: {level4_kb:.2f} KB"

    print(
        f"[BUDGET] L1(ES)={level1_kb:.2f}KB (<250) | L2(max lazy)={max_lazy_kb:.2f}KB (<86) | "
        f"L3(base)={level3_kb:.2f}KB (<700) | L4(total)={level4_kb:.2f}KB (<1180)"
    )


def run_all() -> int:
    tests = [fn for name, fn in sorted(globals().items()) if name.startswith("test_") and callable(fn)]
    passed = 0
    for fn in tests:
        fn()
        print(f"PASS {fn.__name__}")
        passed += 1
    print(f"\nALL {passed}/{len(tests)} tests passed.")
    return 0


if __name__ == "__main__":
    sys.exit(run_all())
