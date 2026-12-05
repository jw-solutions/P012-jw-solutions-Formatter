# Manual de Marca — JW Code Formatter

**Producto:** **JW Code Formatter** (*Code Formatter & Auto-Doc AI*)  
**Dominio de Producción:** `https://formatter.jw-solutions.com`  
**Relación con la casa matriz:** Herramienta independiente del ecosistema **JW Solutions**, alineada con la Guía Maestra de Arquitectura, Construcción y QA v2.0.

---

## 1. Personalidad y Principios de Diseño

1. **Precisión de estudio técnico:** Inspirado en la practicidad directa de utilidades de ingeniería como `daxformatter.com` — el editor y el botón de formateo están listos en el primer pantallazo en menos de 2 segundos.
2. **Claridad sin ruido:** Divulgación progresiva (`disclosure.js`) para secciones secundarias, cero modales intrusivos al entrar, cero `style="..."` inline y cero `.innerHTML`.
3. **Respeto por el código:** Superficie de código en obsidiana (`#0B111E`) contrastada contra un lienzo limpio (`#F8FAFC` en modo claro, `#0B111E` en modo oscuro).
4. **Accesibilidad obligatoria WCAG 2.2 AA / AAA:** Todo texto normal cumple relación de contraste `>= 4.5:1` (objetivo AAA `>= 7:1`), controles táctiles `>= 44×44 px`, foco visible `:focus-visible` de 2px y soporte total de `prefers-reduced-motion`.

---

## 2. Paleta de Colores Oficial (Tokens CSS `{CF}`)

### Acentos Oficiales de Marca
| Token | HEX | Uso |
| --- | --- | --- |
| `--cf-obsidian` | `#0B111E` | Fondo de isotipo `{CF}`, editor oscuro y footer ecosistema |
| `--cf-cyan` | `#22D3EE` | Acento primario Cian Eléctrico (`{`, borde isotipo, `+` en footer, modo oscuro: **11.5:1** AAA sobre `#0B111E`) |
| `--cf-cyan-deep` | `#0284C7` | Final del degradado vertical de la llave izquierda `{` |
| `--cf-cobalt` | `#3B82F6` | Acento secundario Azul Cobalto (`}`, `jw-solutions` en footer, botones en modo oscuro: **5.5:1** AA sobre `#0B111E`) |
| `--cf-cobalt-deep` | `#1D4ED8` | Final del degradado vertical de la llave derecha `}` y acción primaria sobre modo claro (**6.7:1** con `#FFFFFF`) |

### Modo Claro (*Studio Paper*)
| Token | HEX | Uso | Contraste WCAG 2.2 |
| --- | --- | --- | --- |
| `--p12-bg` | `#F8FAFC` | Lienzo principal | Base |
| `--p12-surface` | `#FFFFFF` | Tarjetas, toolbar, paneles | Base elevada |
| `--p12-text` | `#0F172A` | Texto principal | **17.4:1** sobre `#FFFFFF` (AAA) |
| `--p12-text-muted` | `#475569` | Texto secundario, metadatos | **7.1:1** sobre `#FFFFFF` (AAA) |
| `--p12-primary` | `#1D4ED8` | Acción primaria (`Formatear`), foco, marca | **6.7:1** con `#FFFFFF` (AA+) |
| `--p12-accent` | `#0E7490` | Motor determinista, Plan Básico (`$0`), éxito | **5.4:1** sobre `#FFFFFF` (AA) |
| `--p12-danger` | `#B91C1C` | Errores de sintaxis / alertas críticas | **6.4:1** sobre `#FFFFFF` (AA) |

### Modo Oscuro (*Obsidian `{CF}`*, `[data-theme="dark"]`)
| Token | HEX | Uso | Contraste WCAG 2.2 |
| --- | --- | --- | --- |
| `--p12-bg` | `#0B111E` | Lienzo principal obsidiana | Base |
| `--p12-surface` | `#0F172A` | Tarjetas y barras | Base elevada |
| `--p12-text` | `#F8FAFC` | Texto principal | **17.9:1** (AAA) |
| `--p12-text-muted` | `#94A3B8` | Texto secundario | **7.2:1** (AAA) |
| `--p12-primary` | `#3B82F6` | Acción primaria Azul Cobalto | **5.5:1** (AA) |
| `--p12-accent` | `#22D3EE` | Cian Eléctrico / determinista | **11.5:1** (AAA) |

---

## 3. Tipografía

| Rol | Familia | Pesos | Fallback |
| --- | --- | --- | --- |
| **Display / Wordmark / Títulos** | `Space Grotesk` | 600, 700, 800 | `system-ui, -apple-system, sans-serif` |
| **Interfaz y Prosa** | `Inter` | 400, 500, 600 | `system-ui, -apple-system, sans-serif` |
| **Código, Badges y Métricas** | `JetBrains Mono` | 400, 500, 600 | `ui-monospace, Consolas, monospace` |

---

## 4. Isotipo `{CF}`, Wordmark y Activos Gráficos

El isotipo `{CF}` (`viewBox="0 0 100 100"`) se compone de:
- **Contenedor squircle:** `x="6" y="6" width="88" height="88" rx="22"`, relleno `#0B111E` con trazo luminoso `#22D3EE` (`stroke-width="2.5"`).
- **Llave izquierda `{`:** Degradado vertical cian (`#22D3EE` → `#0284C7`).
- **Monograma central `CF`:** Sans-serif geométrica `font-weight="800"` en blanco puro `#FFFFFF`, centrado ópticamente en `(50, 52)`.
- **Llave derecha `}`:** Degradado vertical cobalto (`#3B82F6` → `#1D4ED8`).

Activos oficiales en `assets/brand/`:
- `assets/brand/favicon.svg` — Isotipo `{CF}` puro (`viewBox="0 0 100 100"`).
- `assets/brand/logo-formatter.svg` — Isotipo `{CF}` + wordmark `JW Code Formatter` para modo claro.
- `assets/brand/logo-formatter-dark.svg` — Isotipo `{CF}` + wordmark `JW Code Formatter` para modo oscuro.
- `assets/brand/og-default.svg` — Portada Open Graph `1200×630` con isotipo `{CF}` y paleta obsidiana/cian/cobalto.
- `assets/brand/apple-touch-icon.png` — Icono raster `180×180` sin EXIF ni bloques auxiliares.

### Reglas de Uso
- **Sí:** Mantener un área de resguardo mínima equivalente al 25 % de la altura del isotipo.
- **Sí:** Usar `logo-formatter.svg` en modo claro y `logo-formatter-dark.svg` en modo oscuro.
- **No:** Usar estilos inline (`style="..."`) para recolorar íconos; usar siempre clases CSS y `currentColor`.

---

## 5. Criterio Técnico de Seguridad y CSP (Fuente Única de Verdad)
- **`script-src` estricto:** `'self' 'sha256-<HASH_EXACTO_IMPORTMAP>' https://esm.sh https://www.googletagmanager.com https://www.google-analytics.com` — **cero `'unsafe-inline'`** y **cero `'unsafe-eval'`**. El hash SHA-256 autoriza exclusivamente el bloque `<script type="importmap">` y se verifica carácter por carácter entre `index.html`, `scripts/build_static_pages.py`, `_headers` y cada `/tips/<slug>/index.html`.
- **`style-src 'unsafe-inline'` controlado:** Documentado exclusivamente porque `@codemirror/view` (`style-mod`) inyecta hojas `<style>` dinámicas en `<head>` en tiempo de ejecución. El código fuente propio mantiene **0 atributos `style="..."` inline** en HTML/JS y **0 `style.cssText`**.
- **Aislamiento y Cabeceras Edge:** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
