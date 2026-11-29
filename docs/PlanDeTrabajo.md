# Plan de Trabajo — P012-jw-solutions-Formatter ("FORMATEADOR")

**Proyecto:** `P012-jw-solutions-Formatter` — **JW Code Formatter** (*Code Formatter & Auto-Doc AI*)  
**Ubicación:** `D:\IA_Model\TRAE\Proyectos\P012-jw-solutions-Formatter`  
**Arquitectura:** Aplicación web estática cliente-primero (HTML5 + CSS3 modular + ES Modules + CodeMirror 6 vía CDN/ESM) pensada para operar en su propio dominio independiente de `jw-solutions.com`.  
**Restricción de infraestructura:** Cero sobrecarga en VPS `107.172.159.114` (`MemoryMax=768M`). Toda la ejecución determinista ocurre en el navegador del usuario.

---

## Fases y Estatus General

| Fase | Objetivo | Estado | Notas |
| --- | --- | --- | --- |
| **Fase 0 — Auditoría y Desacople** | Auditar `/tools/code-formatter` en `P001` (solo lectura) e inventariar módulos extraíbles | ✅ | Completado sin modificar `P001` ni `P014`. |
| **Fase 1 — Identidad y Cimientos** | Tríada Documental, Manual de Marca propio P012 (WCAG 2.2 AA), activos SVG base y tokens CSS | ✅ | Identidad Precision Cobalt + Teal Signal + Editor Midnight Ink. |
| **Fase 2 — Motor y UI Minimalista** | Editor CodeMirror 6, 10 lenguajes, formateo determinista, docstrings 7 idiomas, diff, historial, JSON doc | ✅ | Layout inspirado en la practicidad de `daxformatter.com`. |
| **Fase 3 — Ecosistema y Contenido** | Plan PRO (controlado por `features-matrix.json`), CTAs a Academia (`P011`), Vitrina `Weekly Tips` (clon arquitectónico P001) y footer `Explore More jw-solutions` | ✅ | `P013-TasaKambio` marcado provisional; `P014` excluido estrictamente. |
| **Fase 4 — Seguridad, Build y Pruebas** | CSP limpia (`_headers`), `build_public.py` con `CommercialStripper` (0 fugas `pay`), suite `pytest` + Node ESM tests | ✅ | Validado en local. |
| **Fase 5 — Despliegue Independiente** | Publicar `dist-public/` en Cloudflare Pages bajo `https://formatter.jw-solutions.com` y activar enlace en `P001` tras despliegue | ⏳ | Dominios `P012` y `P011` confirmados por [J]; `P001` sin intervención hasta despliegue real. |

---

## Registro de Avances

- **2026-11-29 (Sprint 1):** Inicialización integral de `P012-jw-solutions-Formatter` como producto independiente extraído limpiamente de `P001`. Creados Manual de Marca, activos SVG, interfaz minimalista, motor de 10 lenguajes, i18n en 7 idiomas, Vitrina `Weekly Tips`, bloque Plan PRO gobernado por `features-matrix.json`, CTAs contextuales a `P011`, pie de página `Explore More jw-solutions`, compilador `build_public.py` y pruebas automatizadas.
- **2026-11-29 (Sprint 2 — Verificación Runtime Real):** Auditoría en navegador real sobre `127.0.0.1:8012` (modo completo) y `127.0.0.1:8013` (`dist-public/` gratuito). Detectados y corregidos: hash SHA-256 del `<script type="importmap">` en CSP (`index.html` y `_headers`), `style-src 'unsafe-inline'` requerido por `style-mod` de CodeMirror 6, regla `[hidden] { display: none !important; }` en `base.css`, fallbacks estáticos en `<select>`, hidratación del footer desde `site.config.json`, guía de enlace de salida desde `P001` (`docs/GuiaEnlaceP001.md`) y test de regresión automática de hash CSP. Re-verificación final: **0 errores de consola/CSP/red** en ambos modos.
- **2026-11-29 (Sprint 3 — Blindaje de Regresiones y Guía de Despliegue):** Ampliadas las suites de regresión (`test_build_public.py` 6/6 y `test_engines.mjs` 7/7) cubriendo hash SHA-256 del `importmap` en raíz y `dist-public/`, `script-src` estricto, opciones por defecto en `<select>`, regla `[hidden]`, y footer `Explore More jw-solutions` sin `P014` ni enlace activo en `P013`. Documentado el criterio técnico de `style-src 'unsafe-inline'` en `docs/ManualDeMarca.md` y creada la guía de despliegue y dominio `docs/GuiaDespliegueP012.md`.
- **2026-11-29 (Sprint 4 — Confirmación de Dominios y Preparación Edge):** Confirmados por [J] `https://formatter.jw-solutions.com` (`P012`) y `https://codelab.jw-solutions.com` (`P011`), mantenido `P013-TasaKambio` provisional sin enlace y `P001` sin intervención hasta despliegue efectivo. Actualizados `config/site.config.json`, guías, tests y regenerado `dist-public/` listo para Cloudflare Pages.
- **2026-11-29 (Sprint 5 — Cierre Técnico y Push a GitHub):** Actualizada la red `Explore More jw-solutions` con `RateCents` (`https://ratecents.jw-solutions.com`) junto a `jw-solutions.com` (`P001`) y `codelab.jw-solutions.com` (`P011`). Verificados build público (`dist-public/`, 0 fugas `pay`/`data-cf-commercial`), sintaxis JS (`node --check`), suites Python + Node ESM, y publicado el repositorio en `https://github.com/jw-solutions/P012-jw-solutions-Formatter` (`main`).
