# Guía de Enlace de Salida desde P001 hacia P012 (Referencia Sin Intervención)

Este documento prepara la referencia de salida limpia desde **`P001-jw-solutions-website`** hacia el dominio independiente de **`P012-jw-solutions-Formatter`** cuando el Comandante **[J]** confirme el dominio definitivo de producción y autorice la actualización en `P001`.

> **Regla de aislamiento:** No modificar `P001` hasta que el dominio final de `P012` esté activo con TLS/Cloudflare Pages. No incluir `P014` en ningún enlace ni directorio.

---

## 1. Enlace Recomendado en `P001` (Sección de Herramientas / Navegación)
Sustituir o complementar el enlace interno `/tools/code-formatter/` con salida limpia hacia el dominio independiente de `P012`:

```html
<a
  href="https://formatter.jw-solutions.com/"
  target="_blank"
  rel="noopener noreferrer"
>
  JW Code Formatter — Formateo y Auto-Doc en 10 lenguajes
</a>
```

*(Dominio definitivo confirmado por [J]: `https://formatter.jw-solutions.com/`. Mantener `P001` sin intervención hasta confirmar el despliegue real en Edge de `P012`.)*

---

## 2. Redirección Opcional de `/tools/code-formatter/` en `P001` (`_redirects` Cloudflare Pages)
Cuando `P012` asuma el tráfico definitivo y se retire la copia embebida en `P001`, añadir en `P001/_redirects`:

```text
/tools/code-formatter   https://formatter.jw-solutions.com/ 301
/tools/code-formatter/* https://formatter.jw-solutions.com/ 301
```

---

## 3. Lista de Verificación Pre-Activación
1. Confirmar DNS y certificado TLS del dominio final de `P012`.
2. Actualizar `domain` en `config/site.config.json`, `canonical`, `hreflang` y `og:url` en `P012/index.html`.
3. Ejecutar `python scripts/build_public.py` y validar pruebas en verde.
4. Solicitar autorización a **[J]** para aplicar el enlace/redirección en `P001`.
