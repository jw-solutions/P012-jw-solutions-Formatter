# Plan de Trabajo — JW Code Formatter

**Producto:** **JW Code Formatter** (*Code Formatter & Auto-Doc AI*)  
**Dominio de Producción:** `https://formatter.jw-solutions.com`  
**Arquitectura:** 100 % Hybrid-Static en Cloudflare Pages (HTML5 + CSS3 modular con tokens WCAG 2.2 AA/AAA + ES Modules nativos + CodeMirror 6 + API central desacoplada `https://api.jw-solutions.com`).  
**Restricción de infraestructura:** Cero procesos residentes en VPS (`107.172.159.114`, `MemoryHigh=512M` / `MemoryMax=768M`).

---

## Fases y Estatus General

| Fase | Objetivo | Estado | Notas |
| --- | --- | :---: | --- |
| **Fase 0 — Desacople Inicial** | Extraer motores y arquitectura cliente independiente | ✅ | Completado con aislamiento total. |
| **Fase 1 — Identidad `{CF}` y Tokens** | Nuevo isotipo `{CF}` (`favicon.svg`, `logo-formatter.svg`, `logo-formatter-dark.svg`, `og-default.svg`, `apple-touch-icon.png` 180×180 sin EXIF) y tokens Cian `#22D3EE` + Cobalto `#3B82F6` (WCAG 2.2 AA/AAA) | ✅ | Completado el 2026-12-05. |
| **Fase 2 — Alineación Guía Maestra v2.0** | Header compacto (`>= 1080px`), `[hidden]`, `dom-safe.js`, `disclosure.js`, `api-client.js`, catálogo transparente Freemium → Pro + pases `30d/90d/365d` + Trial 7d, `build_static_pages.py`, CSP fuente única, footer `+ jw-solutions` 1×4 e i18n 7 idiomas *lazy* | ✅ | Completado el 2026-12-05. |
| **Fase 3 — Cruce Bidireccional con CodeLabStudio** | Isotipo `{CF}` en `.ecosystem-strip`, 7 `<option>` estáticos en `#cls-ui-lang` y límite `16 KB UTF-8` en `dom-safe.js` de `CodeLabStudio` | ✅ | Completado el 2026-12-05 (`24/24` `node --check`, `24/24` tests OK). |
| **Fase 4 — Compilación Estática, QA Integral y Tríada** | 5 páginas `/tips/<slug>/index.html`, `sitemap.xml`, `robots.txt`, `30/30` `node --check`, `7/7` `test_engines.mjs`, `8/8` `test_mvp_integrity.py`, presupuesto en 4 niveles | ✅ | Completado el 2026-12-05. |
| **Fase 5 — Despliegue en Cloudflare Pages** | Publicar raíz estática en `https://formatter.jw-solutions.com` | ⏳ | Listo para despliegue en Edge con 0 impacto en VPS. |

---

## Registro de Avances

- **2026-11-29 (Sprints 1–5):** Inicialización del producto independiente, motor de 10 lenguajes, CodeMirror 6, i18n en 7 idiomas, confirmación de dominio `https://formatter.jw-solutions.com` y pruebas iniciales.
- **2026-12-07 (Fase 8B — Activación de Enlace RateCents y Normalización de URLs del Ecosistema):**
  - Convertida la cuarta tarjeta de `.ecosystem-strip` de provisional (`TasaKambio` sin `<a>`) a enlace activo **`RateCents`** (`https://ratecents.jw-solutions.com/`, `target="_blank" rel="noopener noreferrer"`) con isotipo oficial `¢ ·` en `assets/js/ecosystem.js`, `index.html`, `config/site.config.json` y `scripts/build_static_pages.py`.
  - Normalizada barra final `/` en `https://jw-solutions.com/` y `https://codelab.jw-solutions.com/`; recompilados `tips/*/index.html` y `dist-public/`, actualizada suite `tests/test_mvp_integrity.py` y desplegado en Cloudflare Edge.
- **2026-12-05 (Sprint 6 — Alineación Integral Guía Maestra v2.0 + Logotipo `{CF}` + Cruce CodeLabStudio):**
  - Vectorizado el nuevo isotipo `{CF}` en `favicon.svg`, `logo-formatter.svg`, `logo-formatter-dark.svg`, `og-default.svg` y generado `apple-touch-icon.png` (`180×180`, 0 EXIF).
  - Actualizados `tokens.css`, `base.css` (header `>= 1080px`, `[hidden]`, `.nav-user-badge:empty`, `#cf-ui-lang` 44px) y `network-footer.css` (`#0F172A` / `#1E293B`, `+` `#22D3EE`, `jw-solutions` `#3B82F6`).
  - Incorporados `dom-safe.js`, `disclosure.js`, `api-client.js`, `ecosystem.js`, `account-pro.js`, `tip-page.js` y `scripts/build_static_pages.py` (fuente única CSP + 5 páginas `/tips/<slug>/index.html` + `sitemap.xml` + `robots.txt`).
  - Aplicado catálogo transparente `Plan Básico ($0)` vs. `Plan Pro` con Trial 7 días y pases `30d / 90d / 365d`; TasaKambio mantenido provisional sin `<a>`.
  - Cerrado cruce bidireccional en `CodeLabStudio` (`24/24` `node --check`, `24/24` tests OK) y validada suite completa en `JW Code Formatter` (`30/30` `node --check`, `7/7` `test_engines.mjs`, `8/8` `test_mvp_integrity.py`).
