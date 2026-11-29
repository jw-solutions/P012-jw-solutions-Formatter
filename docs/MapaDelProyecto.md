# Mapa del Proyecto — P012-jw-solutions-Formatter

Inventario total de archivos, capa, responsabilidad y matriz de dependencias (`Depende de` / `Impacta a`).

| Archivo | Capa | Responsabilidad | Depende de | Impacta a |
| --- | --- | --- | --- | --- |
| `index.html` | UI / Entrada | Interfaz minimalista estilo `daxformatter.com`, import map CodeMirror 6, Plan PRO (`data-cf-commercial`), CTA Academia (`P011`), Vitrina `Weekly Tips`, footer `Explore More jw-solutions` | `assets/css/*.css`, `assets/js/app.js`, `assets/brand/*.svg` | Navegador, `scripts/build_public.py` |
| `_headers` | Seguridad / Edge | Cabeceras CSP estricta, HSTS, X-Frame-Options DENY, Referrer-Policy | N/A | Cloudflare Pages / Netlify |
| `config/features-matrix.json` | Configuración | Inventario maestro `free`/`pay` y `shared_files` | N/A | `scripts/build_public.py`, `features.runtime.json` |
| `config/site.config.json` | Configuración | Dominio independiente P012 y URLs ecosistema (`P001`, `P011`, `P013` provisional) | N/A | `assets/js/academy-cta.js` |
| `config/documentation-languages.js` | Configuración | Diccionario de 7 idiomas para docstrings y JSON docs | N/A | `doc-generator.js`, `json-documentation-adapter.js`, `app.js` |
| `assets/brand/*.svg` | Identidad / Marca | Favicon, logos claro/oscuro, tarjeta OG y badge vectorial | N/A | `index.html`, SEO/OG |
| `assets/css/tokens.css` | Estilos | Tokens de color WCAG 2.2 AA (claro/oscuro) y tipografía | N/A | Todos los CSS |
| `assets/css/base.css` | Estilos | Reset, accesibilidad, header, botones, badges, toast, modal | `tokens.css` | `index.html` |
| `assets/css/workspace.css` | Estilos | Toolbar, editor CodeMirror, diff, JSON doc, CTA Academia, historial, Plan PRO | `tokens.css` | `index.html` |
| `assets/css/editorial.css` | Estilos | Vitrina `Weekly Tips` (Bento 60/40 + Top 5 + Sticky Newsletter) | `tokens.css` | `index.html` |
| `assets/css/network-footer.css` | Estilos | Pie de página `Explore More jw-solutions` | `tokens.css` | `index.html` |
| `assets/js/app.js` | Aplicación | Orquestador principal de eventos, formateo, tema y módulos | Todos los módulos JS | `index.html` |
| `assets/js/ui-controller.js` | Control de acceso UI | Lee `features.runtime.json` y elimina `[data-cf-commercial]` si 0 `pay` | `features.runtime.json` | `app.js`, DOM |
| `assets/js/editor.js` | Editor | Instancia CodeMirror 6 (10 lenguajes, límite 16 KB UTF-8) | Import map CM6, `i18n.js` | `app.js`, `diff-view.js` |
| `assets/js/formatters.js` | Motor | Prettier 3.3.3, sql-formatter 15.4.2, JSON RFC 8259, normalizador | CDN `esm.sh` (bajo demanda) | `app.js`, `tests/test_engines.mjs` |
| `assets/js/detect.js` | Motor | Auto-detección de 10 lenguajes por scoring regex | N/A | `app.js`, `actions.js`, `academy-cta.js` |
| `assets/js/doc-generator.js` | Motor | Docstrings Python y JSDoc JS/TS idempotentes en 7 idiomas | `documentation-languages.js` | `app.js`, `tests/test_engines.mjs` |
| `assets/js/json-documentation-adapter.js` | Motor | Análisis JSON RFC 8259 y exportación Markdown/JSON | `documentation-languages.js` | `app.js`, `structured-doc-ui.js` |
| `assets/js/structured-doc-ui.js` | UI | Renderizado DOM seguro del anexo JSON | `i18n.js`, `json-documentation-adapter.js` | `app.js` |
| `assets/js/diff-view.js` | UI | Comparativa Antes/Después (`@codemirror/merge` + fallback DOM) | `editor.js` | `app.js` |
| `assets/js/actions.js` | Utilidades | Copiar, descargar, copiar Markdown, toast (cero style inline) | `detect.js`, `i18n.js` | `app.js`, `weekly-tips.js` |
| `assets/js/history.js` | Estado local | Historial local (últimos 10 en `localStorage`) | N/A | `app.js` |
| `assets/js/academy-cta.js` | Ecosistema | CTAs contextuales hacia `P011-jw-solutions-CodeLabStudio` | `site.config.json`, `detect.js`, `i18n.js` | `app.js` |
| `assets/js/weekly-tips.js` | Editorial | Vitrina `Weekly Tips` (Bento + filtros + Top 5 + modal + newsletter) | `content/weekly-tips/manifest.json`, `i18n.js` | `app.js` |
| `assets/js/i18n.js` + `locales/*.js` | i18n | Motor reactivo de traducción en 7 idiomas (`es`, `en`, `pt-BR`, `pt-PT`, `fr`, `de`, `it`) | `locales/*.js` | Toda la UI |
| `assets/js/pro/pro-panel.js` | Comercial (`pay`) | Inicializador PRO excluido de `dist-public/` gratuito | N/A | `app.js` (solo modo full) |
| `content/weekly-tips/manifest.json` | Contenido | Catálogo inicial de Weekly Tips con snippets ejecutables | N/A | `weekly-tips.js` |
| `scripts/build_public.py` | Build / QA | Compila `dist-public/` free, aplica `CommercialStripper` y audita 0 fugas | `config/features-matrix.json` | `dist-public/`, `features.runtime.json` |
| `tests/test_build_public.py` | Tests | Suite pytest/unittest de aislamiento, CSP, cero `innerHTML`, cero `P014` | `scripts/build_public.py` | CI / QA local |
| `tests/test_engines.mjs` | Tests | Suite Node ESM para detección, formateo, docstrings, JSON y locales | `assets/js/*.js` | CI / QA local |
| `docs/PlanDeTrabajo.md`, `docs/pendientes.md`, `docs/ManualDeMarca.md`, `docs/GuiaEnlaceP001.md`, `docs/GuiaDespliegueP012.md` | Gobierno / Marca / Ops | Tríada documental, Manual de Marca P012 (incl. criterio CSP), guía de enlace desde P001 y guía de despliegue/dominio | N/A | Gobierno y despliegue del proyecto |
| `CLAUDE.md`, `TRAE.md` | Gobierno Espejo | Fuente de verdad técnica local sincronizada | Tríada Documental | Agentes ejecutores |
