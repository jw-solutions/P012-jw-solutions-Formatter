# Guía de Despliegue y Dominio — JW Code Formatter

Guía operativa para publicar **JW Code Formatter** (`https://formatter.jw-solutions.com/`) bajo el modelo **100 % Hybrid-Static** en Cloudflare Pages, con **0 procesos residentes en el VPS `107.172.159.114` (`MemoryHigh=512M` / `MemoryMax=768M`)**.

---

## 1. Configuración Exacta en Cloudflare Pages (Raíz `/`)

El repositorio ya incluye precompilados en la raíz `/` todos los artefactos estáticos (`index.html`, `/tips/<slug>/index.html`, `sitemap.xml`, `robots.txt` y `_headers`). **No utilizar `dist-public/`.**

En **Cloudflare Dashboard → Workers & Pages → Proyecto Formatter → Settings → Builds & deployments**:

| Campo | Valor Exacto |
| :--- | :--- |
| **Production branch** | `main` |
| **Root directory** | *(vacío)* |
| **Build command** | *(vacío)* — o `python3 scripts/build_static_pages.py` |
| **Build output directory** | *(vacío)* o `/` |
| **Custom domain** | `formatter.jw-solutions.com` (`Active`, TLS Full Strict) |

> **Caché de zona:** Si tras un deploy en estado **Success** el dominio personalizado continúa sirviendo un `ETag` anterior (`CF-Cache-Status: HIT`), ejecutar **Cloudflare → `jw-solutions.com` → Caching → Configuration → Purge Everything**.

---

## 2. Compilación y Validación Local Pre-Push

```powershell
$env:PYTHONIOENCODING="utf-8"
python scripts/build_static_pages.py
Get-ChildItem -Path "assets\js" -Recurse -Filter "*.js" | ForEach-Object { node --check $_.FullName }
node --test tests/test_engines.mjs
python tests/test_mvp_integrity.py
python scripts/smoke_local.py
```

---

## 3. Verificación en Vivo Post-Despliegue y SEO IndexNow

```powershell
python scripts/verify_prod_live.py
```

1. Confirmar `200 OK` en `/`, `/tips/dax-var-return-formatting/index.html`, `/sitemap.xml` y `/robots.txt`.
2. Confirmar cabeceras `Content-Security-Policy` (fuente única con hash SHA-256 del `importmap`), `X-Frame-Options: DENY` y `X-Content-Type-Options: nosniff`.
3. Confirmar en móvil (`390×844`): header `< 72 px` en 1 fila, `#cf-mobile-nav` operativo, modal `Vista rápida` con botón Copiar y devolución de foco, `overflow = 0 px` y `0` errores de consola/CSP.
4. **IndexNow:** `.github/workflows/indexnow.yml` envía automáticamente las URLs de `sitemap.xml` en cada `push` a `main` cuando el secreto `INDEXNOW_KEY` está configurado en GitHub Actions.
