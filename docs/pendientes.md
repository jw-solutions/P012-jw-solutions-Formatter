# Pendientes — P012-jw-solutions-Formatter

Estándar de Doble Semáforo:
- **Progreso:** ✅ Completado | ⚠️ Atención/Duda | ⏳ En Proceso | 🧊 Pausado | ❓ Por Definir
- **Severidad Técnica:** 🔴 Crítica | 🟡 Media | 🟢 Baja

---

## Cola Táctica — Sprint 1

| ID | Tarea | Progreso | Detalle |
| --- | --- | --- | --- |
| T-01 | Auditar `/tools/code-formatter` y Vitrina Editorial en `P001` (solo lectura) | ✅ | Inventario extraído limpiamente sin intervenir `P001`. |
| T-02 | Crear Tríada Documental y Manual de Marca P012 (WCAG 2.2 AA) | ✅ | `docs/ManualDeMarca.md` + `PlanDeTrabajo.md` + `MapaDelProyecto.md`. |
| T-03 | Crear activos gráficos base SVG (favicon, logos claro/oscuro, OG, badge) | ✅ | `assets/brand/*.svg` ligeros y vectoriales. |
| T-04 | Implementar motor de 10 lenguajes, CodeMirror 6 y soporte i18n 7 idiomas | ✅ | Prettier, sql-formatter, JSON estricto, normalizador, docstrings 7 idiomas. |
| T-05 | Implementar interfaz minimalista estilo `daxformatter.com` + tema claro/oscuro | ✅ | Cero `style="..."` inline y cero `innerHTML`. |
| T-06 | Integrar Plan PRO, CTAs Academia (`P011`), `Weekly Tips` (Bento + Top 5 + Newsletter) y footer `Explore More jw-solutions` | ✅ | `P013` marcado como provisional; `P014` estrictamente excluido. |
| T-07 | Implementar `build_public.py`, `_headers` CSP y suite de pruebas (`pytest` + Node ESM) | ✅ | 0 fugas `data-cf-commercial` / `pay` en `dist-public/`. |
| T-08 | Auditoría runtime y visual real en `8012` (completo) y `8013` (`dist-public/`) | ✅ | Corregidos CSP importmap SHA-256, `[hidden]` CSS y selectores; re-verificación 0 errores. |
| T-09 | Preparar guía de enlace de salida `P001` → `P012` y red configurable `site.config.json` | ✅ | Documentado en `docs/GuiaEnlaceP001.md` sin intervenir `P001` ni `P014`. |
| T-10 | Blindar pruebas de regresión runtime/CSP y crear `docs/GuiaDespliegueP012.md` | ✅ | 6/6 Python + 7/7 Node ESM OK; criterio CSP documentado en `ManualDeMarca.md`. |

---

## Pendientes Técnicos y Siguientes Pasos

| ID | Hallazgo / Acción Pendiente | Severidad | Progreso | Notas |
| --- | --- | --- | --- | --- |
| PT-01 | Confirmar dominio definitivo de `P012` (`https://formatter.jw-solutions.com`) en `config/site.config.json` y metadatos | 🟡 | ✅ | Confirmado por [J] el 2026-11-29 (`domainStatus: "confirmed"`). |
| PT-02 | Confirmar URL final de producción de `P011-jw-solutions-CodeLabStudio` (`https://codelab.jw-solutions.com`) | 🟡 | ✅ | Confirmado por [J] el 2026-11-29 (`status: "confirmed"`). |
| PT-03 | Actualizar `P013` a **RateCents** (`https://ratecents.jw-solutions.com`) en `site.config.json`, footer y tests | 🟢 | ✅ | Completado el 2026-11-29 tras despliegue de `P013` en GitHub (`9ae8091`). |
| PT-04 | Generar versión PNG (1200x630) de `assets/brand/og-default.svg` y `favicon.ico` / `apple-touch-icon.png` para scrapers sociales legacy | 🟢 | ⏳ | SVG listo como fuente maestra; rasterización opcional en pipeline CI. |
| PT-05 | Enlazar `P012` desde `P001` (`https://formatter.jw-solutions.com`) | 🟢 | ✅ | Referencias ya actualizadas en `P001` (`origin/main`). |
