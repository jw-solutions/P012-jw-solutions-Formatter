"""Pruebas de compilación pública, aislamiento Free/Pay, CSP, importmap y regresiones UI para P012.

Compatible con pytest y python -m unittest.
"""
from __future__ import annotations

import base64
import hashlib
import json
import re
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

import build_public  # noqa: E402


def _extract_importmap_sha256(html: str) -> str:
    m = re.search(r'<script\s+type="importmap">([\s\S]*?)</script>', html)
    assert m is not None, "Bloque <script type='importmap'> no encontrado"
    digest = hashlib.sha256(m.group(1).encode("utf-8")).digest()
    return f"sha256-{base64.b64encode(digest).decode('ascii')}"


def _select_options(html: str, select_id: str) -> list[str]:
    m = re.search(rf'<select[^>]*\bid="{re.escape(select_id)}"[^>]*>([\s\S]*?)</select>', html)
    if not m:
        return []
    return re.findall(r'<option[^>]*\bvalue="([^"]*)"', m.group(1))


class TestBuildPublicAndSecurity(unittest.TestCase):
    def test_commercial_stripper_removes_nested_nodes(self) -> None:
        html = (
            '<div><a href="#a">OK</a>'
            '<section data-cf-commercial><h2>PRO</h2><div><span>Oculto</span></div></section>'
            '<p>Visible</p></div>'
        )
        cleaned = build_public.strip_commercial_html(html)
        assert "data-cf-commercial" not in cleaned
        assert "Oculto" not in cleaned
        assert "<p>Visible</p>" in cleaned
        assert '<a href="#a">OK</a>' in cleaned

    def test_public_build_zero_leaks_and_security_audit(self) -> None:
        matrix = build_public.load_matrix()
        with tempfile.TemporaryDirectory() as tmp:
            dist = Path(tmp) / "dist-public"
            rc = build_public.build_public(matrix, root=ROOT, dist_dir=dist)
            assert rc == 0

            # Ningún archivo pay debe existir
            assert not (dist / "assets" / "js" / "pro" / "pro-panel.js").exists()

            # index.html limpio sin data-cf-commercial ni style inline ni P014
            dist_html = (dist / "index.html").read_text(encoding="utf-8")
            dist_headers = (dist / "_headers").read_text(encoding="utf-8")
            assert "data-cf-commercial" not in dist_html
            assert not re.search(r"\sstyle\s*=", dist_html, re.IGNORECASE)
            assert not re.search(r"segubot|p014", dist_html, re.IGNORECASE)

            # Coherencia del hash SHA-256 del importmap también en dist-public/
            dist_hash = _extract_importmap_sha256(dist_html)
            assert f"'{dist_hash}'" in dist_html
            assert f"'{dist_hash}'" in dist_headers

            # En dist-public, #cf-detail (comercial) no existe; #cf-ui-lang y #cf-doc-lang conservan 7 opciones
            assert len(_select_options(dist_html, "cf-ui-lang")) == 7
            assert len(_select_options(dist_html, "cf-doc-lang")) == 7
            assert _select_options(dist_html, "cf-detail") == []

            # features.runtime.json estrictamente free
            runtime = json.loads((dist / "features.runtime.json").read_text(encoding="utf-8"))
            assert runtime["mode"] == "public-free"
            assert len(runtime["features"]) >= 8
            assert all(f["tier"] == "free" for f in runtime["features"])

    def test_csp_importmap_hash_and_script_src_strictness(self) -> None:
        index_html = (ROOT / "index.html").read_text(encoding="utf-8")
        headers = (ROOT / "_headers").read_text(encoding="utf-8")
        expected_hash = _extract_importmap_sha256(index_html)

        assert f"'{expected_hash}'" in index_html, f"Falta {expected_hash} en meta CSP de index.html"
        assert f"'{expected_hash}'" in headers, f"Falta {expected_hash} en _headers"
        assert "frame-ancestors 'none'" in headers
        assert "object-src 'none'" in headers

        # script-src nunca debe permitir unsafe-inline ni unsafe-eval (ni en _headers ni en meta CSP)
        for label, src in [("_headers", headers), ("index.html", index_html)]:
            script_src_match = re.search(r'script-src\s+([^;"]+)', src)
            assert script_src_match is not None, f"script-src ausente en {label}"
            script_src = script_src_match.group(1)
            assert "unsafe-inline" not in script_src, f"unsafe-inline prohibido en script-src ({label})"
            assert "unsafe-eval" not in script_src, f"unsafe-eval prohibido en script-src ({label})"

    def test_default_select_options_in_index_html(self) -> None:
        index_html = (ROOT / "index.html").read_text(encoding="utf-8")
        expected_langs = ["es", "en", "pt-BR", "pt-PT", "fr", "de", "it"]
        assert _select_options(index_html, "cf-ui-lang") == expected_langs
        assert _select_options(index_html, "cf-doc-lang") == expected_langs
        assert _select_options(index_html, "cf-detail") == ["basic", "extended"]

    def test_hidden_attribute_css_and_network_footer_integrity(self) -> None:
        base_css = (ROOT / "assets" / "css" / "base.css").read_text(encoding="utf-8")
        assert re.search(r"\[hidden\]\s*\{\s*display:\s*none\s*!important;\s*\}", base_css)

        cfg = json.loads((ROOT / "config" / "site.config.json").read_text(encoding="utf-8"))
        assert cfg["domain"] == "https://formatter.jw-solutions.com"
        assert cfg["domainStatus"] == "confirmed"
        assert cfg["ecosystem"]["corporate"]["url"] == "https://jw-solutions.com"
        assert cfg["ecosystem"]["academy"]["url"] == "https://codelab.jw-solutions.com"
        assert cfg["ecosystem"]["academy"]["status"] == "confirmed"
        assert cfg["ecosystem"]["fx"]["name"] == "RateCents"
        assert cfg["ecosystem"]["fx"]["url"] == "https://ratecents.jw-solutions.com"
        assert cfg["ecosystem"]["fx"]["status"] == "confirmed"
        assert not re.search(r"segubot|p014", json.dumps(cfg), re.IGNORECASE)

        index_html = (ROOT / "index.html").read_text(encoding="utf-8")
        assert 'class="ecosystem-strip"' in index_html
        assert 'id="eco-link-hub"' in index_html
        assert 'id="eco-link-academy"' in index_html
        assert 'id="eco-link-formatter"' in index_html
        assert 'id="eco-link-calculator"' in index_html
        assert 'class="eco-item is-current"' in index_html
        assert 'aria-current="page"' in index_html
        assert 'role="tooltip"' in index_html
        assert 'href="https://ratecents.jw-solutions.com/"' in index_html
        assert not re.search(r"\bP0\d{2}\b", index_html), "Código interno P0xx expuesto en index.html"

    def test_source_tree_has_no_p014_or_insecure_dom(self) -> None:
        for path in [ROOT / "index.html", *(ROOT / "assets" / "js").rglob("*.js")]:
            txt = path.read_text(encoding="utf-8")
            assert not re.search(r"segubot|p014", txt, re.IGNORECASE), f"Referencia prohibida en {path}"
            assert ".innerHTML" not in txt, f"innerHTML detectado en {path}"
            assert "style.cssText" not in txt, f"style.cssText detectado en {path}"


if __name__ == "__main__":
    unittest.main()
