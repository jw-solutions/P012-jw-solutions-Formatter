# Guía de Despliegue y Dominio — P012-jw-solutions-Formatter

Guía operativa para publicar **P012 JW Code Formatter** en su dominio independiente con **cero sobrecarga en el VPS `107.172.159.114` (`MemoryMax=768M`)**.

---

## 1. Arquitectura de Despliegue Recomendada (Cero Carga al VPS)
- **Alojamiento estático en Edge (Cloudflare Pages):** Sirve `dist-public/` (o la raíz en modo completo cuando se habilite Plan PRO con backend) directamente desde CDN global con TLS automático, respetando `_headers` (CSP estricta, HSTS, `X-Frame-Options: DENY`) y compatible con IPs de Venezuela.
- **Impacto en VPS `107.172.159.114`:** **0 MB de RAM y 0% CPU**. Toda la lógica determinista (CodeMirror 6, Prettier 3.3.3, sql-formatter 15.4.2, JSON RFC 8259, docstrings, diff view e historial) corre 100% en el navegador del usuario.
- **Alternativa Nginx estático (solo si se requiere servir localmente sin CDN):** Servir únicamente archivos estáticos sin procesos Node/Python residentes y replicando las cabeceras de `_headers` en la configuración de Nginx.

---

## 2. Dominios Confirmados por [J] (Estado Actual)

### A. Dominio definitivo de `P012`: `https://formatter.jw-solutions.com` (Confirmado ✅)
- Ya configurado en `config/site.config.json` (`domainStatus: "confirmed"`), `index.html` (`canonical`, 8 `hreflang`, `og:url`, `og:image`) y `docs/GuiaEnlaceP001.md`.

### B. URL final de `P011-jw-solutions-CodeLabStudio`: `https://codelab.jw-solutions.com` (Confirmado ✅)
- Ya configurado en `config/site.config.json` (`ecosystem.academy.status: "confirmed"`), `assets/js/academy-cta.js`, `index.html` (`#cf-academy-cta-link`, `#p12-net-p011-link`) y validado en `tests/test_engines.mjs`.

### C. URL final de `P013` (RateCents): `https://ratecents.jw-solutions.com` (Confirmado ✅)
- Configurado en `config/site.config.json` (`ecosystem.fx.status: "confirmed"`), `index.html` (`#p12-net-p013-link`), `assets/js/app.js` y validado en `tests/test_build_public.py` y `tests/test_engines.mjs`.

---

## 3. Selección del Build y Comandos de Verificación

### Modo Público Gratuito (Recomendado para lanzamiento inicial — `dist-public/`)
```powershell
$env:PYTHONIOENCODING="utf-8"
python scripts/build_public.py
python -m unittest discover -s tests -p "test_*.py" -v
node --test tests/test_engines.mjs
```
- Publicar exclusivamente el contenido de **`dist-public/`**.
- Garantía automática: **0 archivos `tier: "pay"`**, **0 nodos `data-cf-commercial`**, `features.runtime.json` en modo `public-free` y hash SHA-256 del `importmap` sincronizado entre `index.html` y `_headers`.

### Modo Completo con Plan PRO (cuando el backend comercial esté activo)
1. Generar `features.runtime.json` con las features autorizadas (`python scripts/build_public.py --dev` o manifiesto de producción).
2. Verificar que `connect-src` y `form-action` en `_headers` e `index.html` incluyan únicamente el dominio API oficial.

---

## 4. Checklist Post-Despliegue
1. Confirmar cabecera HTTP `Content-Security-Policy` activa y sin `'unsafe-inline'` en `script-src`.
2. Confirmar en navegador: 0 errores de consola, carga de CodeMirror 6 y formateo en SQL/JSON/TypeScript.
3. Confirmar `document.documentElement.dataset.cfMode === 'public-free'` en despliegues gratuitos.
4. Solo tras confirmar los puntos 1–3 y recibir orden explícita de **[J]**, aplicar la referencia de salida en `P001` documentada en `docs/GuiaEnlaceP001.md`.
