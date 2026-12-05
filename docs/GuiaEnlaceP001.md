# Guía de Enlace de Salida desde el Portal Corporativo hacia JW Code Formatter

Este documento mantiene la referencia de integración limpia desde `https://jw-solutions.com/` hacia el dominio confirmado de **JW Code Formatter** (`https://formatter.jw-solutions.com/`) con el nuevo isotipo `{CF}` y arquitectura 100 % Hybrid-Static en Cloudflare Pages.

> **Regla de aislamiento:** No modificar archivos del repositorio corporativo durante despliegues de JW Code Formatter; aplicar únicamente cuando el Comandante **[J]** autorice la intervención en el portal principal.

---

## 1. Enlace Recomendado en el Portal Corporativo (`#herramientas` bilingüe y `#footer`)

```html
<a
  href="https://formatter.jw-solutions.com/"
  target="_blank"
  rel="noopener noreferrer"
>
  JW Code Formatter — Formateo y Auto-Doc en 10 lenguajes
</a>
```

- **Dominio confirmado:** `https://formatter.jw-solutions.com/`
- **Isotipo oficial:** `{CF}` (`#0B111E`, borde `#22D3EE`, llaves `{` `#22D3EE`→`#0284C7` y `}` `#3B82F6`→`#1D4ED8`, monograma `CF` `#FFFFFF`).
- **Ecosistema hermano enlazado:** `https://codelab.jw-solutions.com/` (CodeLabStudio); TasaKambio permanece en estado provisional sin enlace activo.

---

## 2. Redirección Opcional en `_redirects` (Cloudflare Pages del Portal Corporativo)

```text
/tools/code-formatter   https://formatter.jw-solutions.com/ 301
/tools/code-formatter/* https://formatter.jw-solutions.com/ 301
```

---

## 3. Lista de Verificación Pre-Activación
1. Desplegar la raíz estática de JW Code Formatter en Cloudflare Pages (`https://formatter.jw-solutions.com`) verificando HTTP `200 OK` y cabeceras de `_headers`.
2. Confirmar que `python scripts/build_static_pages.py`, `node --check`, `node --test tests/test_engines.mjs` y `python tests/test_mvp_integrity.py` estén en verde.
3. Solicitar autorización explícita a **[J]** para activar la redirección y el isotipo `{CF}` en el portal corporativo.
