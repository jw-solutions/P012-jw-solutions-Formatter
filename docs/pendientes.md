# Pendientes — JW Code Formatter

Estándar de Doble Semáforo:
- **Progreso:** ✅ Completado | ⚠️ Atención/Duda | ⏳ En Proceso | 🧊 Pausado | ❓ Por Definir
- **Severidad Técnica:** 🔴 Crítica | 🟡 Media | 🟢 Baja

---

## Cola Táctica — Alineación Guía Maestra v2.0

| ID | Tarea | Progreso | Detalle |
| --- | --- | :---: | --- |
| T-01 | Vectorizar nuevo logotipo `{CF}` (`favicon.svg`, `logo-formatter.svg`, `logo-formatter-dark.svg`, `og-default.svg`) y generar `apple-touch-icon.png` (`180×180` sin EXIF) | ✅ | Completado (`2026-12-05`). Tokens Cian `#22D3EE` + Cobalto `#3B82F6` aplicados en `tokens.css` y `ManualDeMarca.md`. |
| T-02 | Aplicar contención del Header (`>= 1080px`), `[hidden]`, `.nav-user-badge:empty` y `#cf-ui-lang` con 7 `<option>` estáticos | ✅ | Completado (`2026-12-05`). |
| T-03 | Centralizar utilidades DOM en `dom-safe.js` y agregar divulgación progresiva (`disclosure.js`) en bloques secundarios | ✅ | Completado (`2026-12-05`). Historial, Planes y Weekly Tips colapsados por defecto (`aria-expanded="false"` + `hidden`). |
| T-04 | Integrar `api-client.js` (CSRF en memoria, `credentials: 'include'`), `account-pro.js` y catálogo transparente Freemium → Pro (`30d/90d/365d` + Trial 7d) | ✅ | Completado (`2026-12-05`). Degradación elegante a `localStorage` sin red. |
| T-05 | Implementar generador estático determinista `scripts/build_static_pages.py` con fuente única CSP, 5 páginas `/tips/<slug>/index.html`, `sitemap.xml` y `robots.txt` | ✅ | Completado (`2026-12-05`). Paridad CSP 1:1 con hash SHA-256 de `importmap`. |
| T-06 | Unificar franja de ecosistema `+ jw-solutions` (`ecosystem.js` vía `createElementNS`, isotipo `{CF}`, TasaKambio provisional sin `<a>`) y re-traducción en vivo (`lastStatusKey`) | ✅ | Completado (`2026-12-05`). Paridad i18n 1:1 en 7 idiomas (`152` claves/locale, carga *lazy*). |
| T-07 | Cerrar cruce bidireccional en `CodeLabStudio` (isotipo `{CF}`, 7 `<option>` estáticos, corte `16 KB UTF-8` en `dom-safe.js`) | ✅ | Completado (`2026-12-05`). `13` estáticos regenerados, `24/24` `node --check`, `24/24` tests OK. |
| T-08 | Consolidar `tests/test_mvp_integrity.py`, validar presupuesto en 4 niveles y actualizar Tríada Documental + `GuiaEnlaceP001.md` | ✅ | Completado (`2026-12-05`). `30/30` `node --check`, `7/7` `test_engines.mjs`, `8/8` `test_mvp_integrity.py`. |
| T-09 | Corregir 6 hallazgos móviles (Edge Android): modal `Vista rápida` + botón copiar + enlace `Leer guía →`, header 1 fila (`57.0px < 72px`) con `#cf-mobile-nav`, desacoplo async de CodeMirror 6, retiro de Newsletter por Cuenta Gratuita, Top Tips móvil sin aplastamiento y verificación en vivo `8012` (`390×844`) | ✅ | Completado (`2026-12-05`). `0px` overflow, `11/11` HTTP 200, foco devuelto en `<dialog>`, `0` `href="#"`, servidor `8012` detenido. |
| T-10 | Configurar y activar **IndexNow** de extremo a extremo (`f199563a49ecdb900eff8984781c5c14.txt`, `.github/workflows/indexnow.yml`, secreto `INDEXNOW_KEY` en GitHub Actions y verificación `200 OK` en producción) | ✅ | Completado (`2026-12-05`). `HTTP 200 OK` verificado en `https://formatter.jw-solutions.com/f199563a49ecdb900eff8984781c5c14.txt`, secreto `INDEXNOW_KEY` registrado vía `gh` y workflow `indexnow.yml` ejecutado en `success` (`run 47573966368`, 9s). |

---

## Pendientes Técnicos y Siguientes Pasos

| ID | Hallazgo / Acción Pendiente | Severidad | Progreso | Notas |
| --- | --- | :---: | :---: | --- |
| PT-01 | Publicar rama raíz estática en Cloudflare Workers (`https://formatter.jw-solutions.com`) | 🟡 | ✅ | Completado (`2026-12-05`). `wrangler.jsonc` + `.assetsignore` + `build_public.py` desplegados (`90a2d28`); verificado en vivo: `200 OK` en `/`, `/tips/*/index.html`, `/sitemap.xml`, `/robots.txt`, `{CF}` activo, `header=57.0px`, `overflow=0px`, `mobile_nav=True`, `quick_modal=True`, `focus_return=True`, `0` errores CSP. |
| PT-02 | Activar enlace de salida en el portal corporativo (`docs/GuiaEnlaceP001.md`) tras confirmar despliegue Edge | 🟢 | 🧊 | Documentado sin modificar el portal corporativo en este turno. |
| PT-03 | Habilitar URL final de RateCents en `.ecosystem-strip` al salir de estado provisional | 🟢 | ✅ | Completado (`2026-12-07`, Fase 8B): enlace activo a `https://ratecents.jw-solutions.com/` con nombre `RateCents`, isotipo `¢ ·` y `/` normalizada en `jw-solutions.com/` y `codelab.jw-solutions.com/`. |
