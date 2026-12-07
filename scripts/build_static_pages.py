#!/usr/bin/env python3
"""Generador estático determinista y Fuente Única de Verdad para CSP en JW Code Formatter.

Lee content/weekly-tips/manifest.json y compila deterministamente:
- /tips/<slug>/index.html (rutas relativas ../../, canonical, OG/Twitter, 8 hreflang, JSON-LD TechArticle)
- sitemap.xml
- robots.txt
- Sincronización exacta de Content-Security-Policy (incluido hash SHA-256 de importmap) en index.html y _headers.
"""
from __future__ import annotations

import base64
import hashlib
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE_ORIGIN = "https://formatter.jw-solutions.com"
SUPPORTED_LANGS = ("es", "en", "pt-BR", "pt-PT", "fr", "de", "it")


def esc(value: object) -> str:
    return html.escape(str(value or ""), quote=True)


def extract_importmap_sha256(index_html: str) -> str:
    match = re.search(r'<script\s+type="importmap">([\s\S]*?)</script>', index_html)
    if not match:
        raise ValueError("Bloque <script type='importmap'> no encontrado en index.html")
    digest = hashlib.sha256(match.group(1).encode("utf-8")).digest()
    return f"sha256-{base64.b64encode(digest).decode('ascii')}"


def build_csp_policy(importmap_hash: str) -> str:
    """Fuente única de verdad para la política CSP (compatible con CodeMirror 6 y GA4)."""
    return (
        f"default-src 'self'; "
        f"script-src 'self' '{importmap_hash}' https://esm.sh https://www.googletagmanager.com https://www.google-analytics.com; "
        f"style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
        f"font-src 'self' https://fonts.gstatic.com; "
        f"img-src 'self' data: https://www.google-analytics.com https://www.googletagmanager.com; "
        f"connect-src 'self' https://esm.sh https://api.jw-solutions.com https://www.google-analytics.com https://region1.google-analytics.com; "
        f"object-src 'none'; "
        f"base-uri 'self'; "
        f"form-action 'self' https://api.jw-solutions.com"
    )


def get_canonical_csp(root: Path = ROOT) -> str:
    index_html = (root / "index.html").read_text(encoding="utf-8")
    return build_csp_policy(extract_importmap_sha256(index_html))


def sync_csp_sources(root: Path = ROOT) -> str:
    index_path = root / "index.html"
    index_html = index_path.read_text(encoding="utf-8")
    csp = build_csp_policy(extract_importmap_sha256(index_html))

    updated_index = re.sub(
        r'(<meta\s+http-equiv="Content-Security-Policy"\s+content=")[^"]*(")',
        rf"\g<1>{csp}\g<2>",
        index_html,
        count=1,
    )
    if updated_index != index_html:
        index_path.write_text(updated_index, encoding="utf-8")

    headers_content = (
        "# Cabeceras de seguridad para Cloudflare Pages — JW Code Formatter\n"
        "/*\n"
        f"  Content-Security-Policy: {csp}; frame-ancestors 'none'\n"
        "  X-Content-Type-Options: nosniff\n"
        "  X-Frame-Options: DENY\n"
        "  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload\n"
        "  Referrer-Policy: strict-origin-when-cross-origin\n"
        "  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()\n"
    )
    headers_path = root / "_headers"
    if not headers_path.exists() or headers_path.read_text(encoding="utf-8") != headers_content:
        headers_path.write_text(headers_content, encoding="utf-8")

    return csp


def render_hreflang_links(canonical_url: str) -> str:
    lines = [f'  <link rel="alternate" hreflang="es" href="{esc(canonical_url)}">']
    for code in SUPPORTED_LANGS[1:]:
        lines.append(f'  <link rel="alternate" hreflang="{code}" href="{esc(canonical_url)}?lang={code}">')
    lines.append(f'  <link rel="alternate" hreflang="x-default" href="{esc(canonical_url)}">')
    return "\n".join(lines)


def render_tip_page(tip: dict, csp_policy: str, rel_root: str = "../../") -> str:
    slug = str(tip["slug"])
    title = str(tip["title"])
    excerpt = str(tip["excerpt"])
    category = str(tip.get("category") or "Code Formatting")
    language = str(tip.get("language") or "code")
    published_at = str(tip.get("published_at") or "2026-11-28")
    snippet = str(tip.get("snippet") or "")

    canonical_url = f"{SITE_ORIGIN}/tips/{slug}/"
    hreflangs = render_hreflang_links(canonical_url)

    json_ld = {
        "@context": "https://schema.org",
        "@type": "TechArticle",
        "headline": title,
        "description": excerpt,
        "datePublished": published_at,
        "inLanguage": "es",
        "proficiencyLevel": "Intermediate",
        "articleSection": category,
        "mainEntityOfPage": canonical_url,
        "image": f"{SITE_ORIGIN}/assets/brand/og-default.svg",
        "publisher": {
            "@type": "Organization",
            "name": "JW Solutions",
            "url": "https://jw-solutions.com/",
        },
        "isPartOf": {
            "@type": "SoftwareApplication",
            "name": "JW Code Formatter",
            "url": f"{SITE_ORIGIN}/",
        },
    }
    ld_json_str = json.dumps(json_ld, ensure_ascii=False, indent=2)

    return f"""<!DOCTYPE html>
<html lang="es" data-static-title="1">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{esc(title)} — JW Code Formatter</title>
  <meta name="description" content="{esc(excerpt)}">
  <meta http-equiv="Content-Security-Policy" content="{csp_policy}">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <meta name="theme-color" content="#0B111E">
  <meta name="cf-api-base" content="https://api.jw-solutions.com">
  <link rel="canonical" href="{esc(canonical_url)}">
{hreflangs}
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="JW Code Formatter">
  <meta property="og:title" content="{esc(title)} — JW Code Formatter">
  <meta property="og:description" content="{esc(excerpt)}">
  <meta property="og:url" content="{esc(canonical_url)}">
  <meta property="og:image" content="{SITE_ORIGIN}/assets/brand/og-default.svg">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{esc(title)} — JW Code Formatter">
  <meta name="twitter:description" content="{esc(excerpt)}">
  <meta name="twitter:image" content="{SITE_ORIGIN}/assets/brand/og-default.svg">
  <link rel="icon" type="image/svg+xml" href="{rel_root}assets/brand/favicon.svg">
  <link rel="apple-touch-icon" sizes="180x180" href="{rel_root}assets/brand/apple-touch-icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@600;700;800&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap">
  <link rel="stylesheet" href="{rel_root}assets/css/tokens.css">
  <link rel="stylesheet" href="{rel_root}assets/css/base.css">
  <link rel="stylesheet" href="{rel_root}assets/css/workspace.css">
  <link rel="stylesheet" href="{rel_root}assets/css/editorial.css">
  <link rel="stylesheet" href="{rel_root}assets/css/network-footer.css">

  <script type="application/ld+json">
{ld_json_str}
  </script>
</head>
<body class="cf-body">
  <a class="cf-skip" href="#cf-main" data-i18n="skip">Saltar al contenido</a>

  <header class="cf-header">
    <div class="cf-container cf-header__inner">
      <a class="cf-brand" href="{rel_root}index.html#cf-main" aria-label="JW Code Formatter">
        <img class="cf-brand__logo cf-brand__logo--light" src="{rel_root}assets/brand/logo-formatter.svg" alt="JW Code Formatter" width="240" height="36">
        <img class="cf-brand__logo cf-brand__logo--dark" src="{rel_root}assets/brand/logo-formatter-dark.svg" alt="JW Code Formatter" width="240" height="36">
      </a>

      <div id="cf-mobile-nav" class="cf-mobile-nav" hidden>
        <nav id="cf-nav" class="cf-nav" aria-label="Navegación principal">
          <a class="cf-nav__link" href="{rel_root}index.html#weekly-tips" data-i18n="navTips">Weekly Tips</a>
          <a class="cf-nav__link cf-nav__link--pro" href="{rel_root}index.html#plan-pro" data-i18n="navPlans">Planes</a>
          <a class="cf-nav__link" href="{rel_root}index.html#academy-cta" data-i18n="navAcademy">Academia</a>
          <a class="cf-nav__link" href="#explore-network" data-i18n="navNetwork">Ecosistema</a>
        </nav>
        <div class="cf-account-bar">
          <button type="button" id="cf-btn-account" class="cf-btn cf-btn--small" data-i18n="accountBtn">Cuenta</button>
          <span id="cf-user-badge" class="nav-user-badge" hidden></span>
          <button type="button" id="cf-btn-logout" class="cf-btn cf-btn--small" hidden data-i18n="logoutBtn">Salir</button>
        </div>
      </div>

      <div class="cf-header__actions">
        <select id="cf-ui-lang" class="cf-select cf-select--compact" data-i18n-aria="uiLang" aria-label="Idioma de la interfaz">
          <option value="es" selected>Español</option>
          <option value="en">English</option>
          <option value="pt-BR">Português (BR)</option>
          <option value="pt-PT">Português (PT)</option>
          <option value="fr">Français</option>
          <option value="de">Deutsch</option>
          <option value="it">Italiano</option>
        </select>
        <button type="button" id="cf-theme-toggle" class="cf-btn cf-btn--small" data-i18n-aria="themeToggle" aria-label="Alternar tema claro u oscuro" aria-pressed="false">&#x263E;</button>
        <button type="button" id="cf-nav-toggle" class="cf-nav-toggle" aria-expanded="false" aria-controls="cf-mobile-nav" data-i18n="menuToggle">Menú</button>
      </div>
    </div>
  </header>

  <main id="cf-main" class="cf-main">
    <div class="cf-container">
      <article class="cf-card cf-tip-article">
        <nav class="cf-breadcrumb" aria-label="Ruta de navegación">
          <a id="cf-tip-back" href="{rel_root}index.html" data-i18n="tipsBackHome">&larr; Volver al editor</a>
          <span aria-hidden="true">/</span>
          <span>Weekly Tips</span>
        </nav>

        <div class="p12-meta">
          <span class="cf-badge">{esc(language.upper())}</span>
          <span class="cf-badge cf-badge--neutral">{esc(category)}</span>
          <time datetime="{esc(published_at)}">{esc(published_at)}</time>
        </div>

        <h1 class="cf-title">{esc(title)}</h1>
        <p class="cf-lead">{esc(excerpt)}</p>

        <pre class="cf-tip-pre"><code id="cf-tip-code">{esc(snippet)}</code></pre>

        <div class="cf-actions" role="group">
          <button type="button" id="cf-tip-copy" class="cf-btn cf-btn--primary" data-i18n="copy">Copiar</button>
          <a class="cf-btn" href="{rel_root}index.html?tip={esc(slug)}#cf-workspace" data-i18n="tipsLoadEditor">Probar en editor</a>
        </div>
      </article>
    </div>
  </main>

  <footer id="explore-network" class="p12-network-footer" aria-labelledby="p12-network-title">
    <div class="cf-container">
      <section class="p12-network-block" aria-labelledby="p12-network-title">
        <div class="p12-network-head">
          <h2 id="p12-network-title" class="p12-network-title" aria-label="Más sitios de jw-solutions" data-i18n-aria="netAria">
            <span class="p12-network-plus" aria-hidden="true">+</span>
            <span class="p12-network-brand">jw-solutions</span>
          </h2>
          <p class="p12-network-subtitle" data-i18n="netSubtitle">Sitios y herramientas activas del ecosistema JW Solutions.</p>
        </div>

        <div class="ecosystem-strip" id="ecosystem-strip" data-home-href="{rel_root}index.html">
          <div class="eco-item">
            <a id="eco-link-hub" class="eco-link" href="https://jw-solutions.com/" target="_blank" rel="noopener noreferrer" aria-describedby="eco-tip-hub">
              <span class="eco-left">
                <svg class="eco-logo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"></polygon>
                  <line x1="12" y1="22" x2="12" y2="15.5"></line>
                  <polyline points="22 8.5 12 15.5 2 8.5"></polyline>
                </svg>
                <span class="eco-name">JW Solutions</span>
              </span>
              <span class="eco-tag" data-i18n="ecoTagHub">Hub</span>
            </a>
            <div class="eco-tooltip" id="eco-tip-hub" role="tooltip" data-i18n="ecoTipHub">Portal central de arquitectura, soluciones digitales y productos web.</div>
          </div>

          <div class="eco-item">
            <a id="eco-link-academy" class="eco-link" href="https://codelab.jw-solutions.com/" target="_blank" rel="noopener noreferrer" aria-describedby="eco-tip-academy">
              <span class="eco-left">
                <svg class="eco-logo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="14" rx="2"></rect>
                  <polyline points="9 9 6 11 9 13"></polyline>
                  <polyline points="15 9 18 11 15 13"></polyline>
                  <line x1="8" y1="21" x2="16" y2="21"></line>
                </svg>
                <span class="eco-name">CodeLabStudio</span>
              </span>
              <span class="eco-tag" data-i18n="ecoTagAcademy">Academia</span>
            </a>
            <div class="eco-tooltip" id="eco-tip-academy" role="tooltip" data-i18n="ecoTipAcademy">Rutas prácticas de desarrollo, laboratorios guiados y tips semanales.</div>
          </div>

          <div class="eco-item is-current">
            <a id="eco-link-formatter" class="eco-link" href="{rel_root}index.html" aria-current="page" aria-describedby="eco-tip-formatter">
              <span class="eco-left">
                <svg class="eco-logo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5"></rect>
                  <path d="M8 6.5 C6.7 6.5 6.3 7.3 6.3 8.6 V10.5 C6.3 11.4 5.7 11.8 5 12 C5.7 12.2 6.3 12.6 6.3 13.5 V15.4 C6.3 16.7 6.7 17.5 8 17.5" stroke-linecap="round"></path>
                  <path d="M16 6.5 C17.3 6.5 17.7 7.3 17.7 8.6 V10.5 C17.7 11.4 18.3 11.8 19 12 C18.3 12.2 17.7 12.6 17.7 13.5 V15.4 C17.7 16.7 17.3 17.5 16 17.5" stroke-linecap="round"></path>
                  <text x="12" y="12.4" text-anchor="middle" dominant-baseline="central" fill="currentColor" stroke="none" font-family="system-ui, sans-serif" font-size="6.4" font-weight="800">CF</text>
                </svg>
                <span class="eco-name">JW Code Formatter</span>
              </span>
              <span class="eco-tag" data-i18n="ecoTagTool">Herramienta</span>
            </a>
            <div class="eco-tooltip" id="eco-tip-formatter" role="tooltip" data-i18n="ecoTipTool">Formateador, validador y limpiador de código multi-lenguaje en cliente.</div>
          </div>

          <div class="eco-item">
            <a id="eco-link-calculator" class="eco-link" href="https://ratecents.jw-solutions.com/" target="_blank" rel="noopener noreferrer" aria-describedby="eco-tip-calculator">
              <span class="eco-left">
                <svg class="eco-logo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="4"></rect>
                  <path d="M11.5 6.8v10.4M14 9.6a3 3 0 1 0 0 4.8"></path>
                  <circle cx="16.8" cy="12" r="1.1" fill="currentColor" stroke="none"></circle>
                </svg>
                <span class="eco-name">RateCents</span>
              </span>
              <span class="eco-tag" data-i18n="ecoTagCalc">Calculadora</span>
            </a>
            <div class="eco-tooltip" id="eco-tip-calculator" role="tooltip" data-i18n="ecoTipCalc">Calculadora cambiaria rápida y comparador de tasas en tiempo real.</div>
          </div>
        </div>
      </section>

      <div class="p12-footer-legal">
        <p>&copy; <span data-i18n="footRights">2026 JW Code Formatter</span></p>
      </div>
    </div>
  </footer>

  <div id="cf-toast" class="cf-toast" role="status" aria-live="polite"></div>
  <script type="module" src="{rel_root}assets/js/tip-page.js"></script>
</body>
</html>
"""


def build_sitemap(tips: list[dict]) -> str:
    urls = [
        f"  <url>\n    <loc>{SITE_ORIGIN}/</loc>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>"
    ]
    for tip in tips:
        slug = esc(tip["slug"])
        lastmod = esc(tip.get("published_at") or "2026-11-28")
        urls.append(
            f"  <url>\n    <loc>{SITE_ORIGIN}/tips/{slug}/</loc>\n    <lastmod>{lastmod}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>"
        )
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(urls)
        + "\n</urlset>\n"
    )


def build_robots() -> str:
    return f"User-agent: *\nAllow: /\n\nSitemap: {SITE_ORIGIN}/sitemap.xml\n"


def build_all(root: Path = ROOT) -> int:
    csp = sync_csp_sources(root)
    manifest = json.loads((root / "content" / "weekly-tips" / "manifest.json").read_text(encoding="utf-8"))
    tips = list(manifest.get("tips", []))

    tips_root = root / "tips"
    tips_root.mkdir(parents=True, exist_ok=True)
    for tip in tips:
        slug = str(tip["slug"])
        out_dir = tips_root / slug
        out_dir.mkdir(parents=True, exist_ok=True)
        out_file = out_dir / "index.html"
        out_file.write_text(render_tip_page(tip, csp), encoding="utf-8")

    (root / "sitemap.xml").write_text(build_sitemap(tips), encoding="utf-8")
    (root / "robots.txt").write_text(build_robots(), encoding="utf-8")
    print(f"build_static_pages OK: {len(tips)} tips, sitemap.xml, robots.txt, CSP sincronizada.")
    return 0


if __name__ == "__main__":
    sys.exit(build_all())
