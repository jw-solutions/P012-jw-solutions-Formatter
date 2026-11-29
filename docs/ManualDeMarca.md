# Manual de Marca — P012 JW Code Formatter

**Producto:** **JW Code Formatter** (*Code Formatter & Auto-Doc AI*)  
**Código de Proyecto:** `P012-jw-solutions-Formatter`  
**Relación con la casa matriz:** Herramienta independiente de la red **JW Solutions**, con dominio e identidad visual propia diferenciada de `jw-solutions.com` (`P001`) y de `SeguBot` (`P014`).

---

## 1. Personalidad y Principios de Diseño

1. **Precisión de estudio técnico:** Inspirado en la practicidad directa de utilidades de ingeniería como `daxformatter.com` — el editor y el botón de formateo son lo primero que el usuario ve y usa en menos de 2 segundos.
2. **Claridad sin ruido:** Cero modales intrusivos al entrar, cero banners chillones, cero dependencias pesadas.
3. **Respeto por el código:** El código vive sobre una superficie oscura de alta legibilidad (`#0F172A`), contrastada contra un lienzo editorial limpio (`#F7F9FC` en modo claro, `#0B1120` en modo oscuro).
4. **Accesibilidad obligatoria WCAG 2.2 AA:** Todo texto normal cumple relación de contraste >= **4.5:1**, texto grande y controles UI >= **3.0:1**, foco visible persistente (`:focus-visible`) de 2px y soporte total de `prefers-reduced-motion`.

---

## 2. Paleta de Colores Oficial (Tokens CSS)

### Modo Claro (Predeterminado — *Studio Paper*)
| Token | HEX | Uso | Contraste WCAG 2.2 AA |
| --- | --- | --- | --- |
| `--p12-bg` | `#F7F9FC` | Lienzo principal | Base |
| `--p12-surface` | `#FFFFFF` | Tarjetas, toolbar, paneles | Base elevada |
| `--p12-surface-alt` | `#EEF2F7` | Fondos secundarios, chips | Base sutil |
| `--p12-border` | `#D4DCE8` | Bordes estructurales | >= 3:1 en inputs activos |
| `--p12-text` | `#0F172A` | Texto principal | **17.4:1** sobre `#FFFFFF` (AAA) |
| `--p12-text-muted` | `#475569` | Texto secundario, metadatos | **7.1:1** sobre `#FFFFFF` (AAA) |
| `--p12-primary` | `#0B5FFF` | Acción primaria (`Formatear`), foco, marca | **5.4:1** con texto `#FFFFFF` (AA) |
| `--p12-primary-hover` | `#0044CC` | Estado hover/activo primario | **8.2:1** con `#FFFFFF` (AAA) |
| `--p12-accent` | `#0F766E` | Motor determinista, éxito, validación | **5.5:1** sobre `#FFFFFF` (AA) |
| `--p12-pro` | `#B45309` | Badge y acento Plan PRO | **5.02:1** sobre `#FFFFFF` (AA) |
| `--p12-danger` | `#B91C1C` | Errores de sintaxis / alertas críticas | **6.4:1** sobre `#FFFFFF` (AA) |
| `--p12-code-bg` | `#0F172A` | Superficie del editor CodeMirror 6 | Contraste >= 11:1 con sintaxis |

### Modo Oscuro (*Studio Midnight*, activado vía `[data-theme="dark"]`)
| Token | HEX | Uso |
| --- | --- | --- |
| `--p12-bg` | `#0B1120` | Lienzo principal oscuro |
| `--p12-surface` | `#111A2E` | Tarjetas y barras |
| `--p12-surface-alt` | `#1A2540` | Chips y fondos secundarios |
| `--p12-border` | `#293856` | Bordes |
| `--p12-text` | `#F1F5F9` | Texto principal (**16.1:1**) |
| `--p12-text-muted` | `#94A3B8` | Texto secundario (**6.8:1**) |
| `--p12-primary` | `#3B82F6` | Acción primaria sobre oscuro |
| `--p12-accent` | `#2DD4BF` | Éxito / determinista |
| `--p12-pro` | `#F59E0B` | Acento Plan PRO |

---

## 3. Tipografía

| Rol | Familia | Pesos | Fallback |
| --- | --- | --- | --- |
| **Display / Wordmark / Títulos** | `Space Grotesk` | 600, 700 | `system-ui, -apple-system, sans-serif` |
| **Interfaz y Prosa** | `Inter` | 400, 500, 600 | `system-ui, -apple-system, sans-serif` |
| **Código, Badges y Métricas** | `JetBrains Mono` | 400, 500, 600 | `ui-monospace, Consolas, monospace` |

---

## 4. Isotipo, Wordmark y Recursos Gráficos

El isotipo de **P012** combina unas llaves tipográficas de precisión `{ }` con un pulso geométrico de formateo (`;`) dentro de un squircle en Precision Cobalt (`#0B5FFF`) y Teal Signal (`#0D9488`).

Activos vectoriales oficiales ubicados en `assets/brand/`:
- `assets/brand/favicon.svg` — Isotipo escalable (16px–512px) para navegador y pestañas.
- `assets/brand/logo-horizontal.svg` — Wordmark completo para fondos claros (`JW Code Formatter`).
- `assets/brand/logo-horizontal-dark.svg` — Wordmark completo para fondos oscuros.
- `assets/brand/og-default.svg` — Tarjeta OpenGraph 1200×630 para redes sociales y previsualizaciones.
- `assets/brand/badge-formatted-with-jw.svg` — Insignia ligera para READMEs y documentación.

### Reglas de Uso (Do's & Don'ts)
- **Sí:** Mantener un área de resguardo mínima equivalente a 25% de la altura del isotipo.
- **Sí:** Usar `logo-horizontal.svg` en modo claro y `logo-horizontal-dark.svg` en modo oscuro.
- **No:** Mezclar la paleta dorada corporativa de `P001` ni el verde esmeralda de `P014` como color primario de `P012`.
- **No:** Usar estilos inline (`style="..."`) para recolorar íconos; usar siempre clases CSS y `currentColor`.

---

## 5. Criterio Técnico de Seguridad y CSP (CodeMirror 6)
- **`script-src` estricto:** `'self' 'sha256-ZCh9uLobU/eLEHs011X4CeRT/9JAjSY8bKMuPaZL1pU=' https://esm.sh` — **cero `'unsafe-inline'`** y **cero `'unsafe-eval'`**. El hash SHA-256 autoriza exclusivamente el bloque `<script type="importmap">` y se verifica automáticamente en `tests/test_build_public.py`.
- **`style-src 'unsafe-inline'` controlado:** Se mantiene exclusivamente porque `@codemirror/view` (`style-mod`) inyecta hojas `<style>` dinámicas en `<head>` en tiempo de ejecución para renderizar el editor y el tema `oneDark`. El código fuente propio de `P012` mantiene **0 atributos `style="..."` inline** en HTML y **0 `style.cssText`** en JS, auditado en cada build por `scripts/build_public.py`.
- **Aislamiento de iframes y objetos:** `frame-ancestors 'none'` y `object-src 'none'` en `_headers`.
