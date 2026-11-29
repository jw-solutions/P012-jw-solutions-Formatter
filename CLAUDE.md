# CLAUDE.md — P012-jw-solutions-Formatter ("FORMATEADOR")

## Identidad y Alcance
- **Proyecto:** `P012-jw-solutions-Formatter` — **JW Code Formatter** (*Code Formatter & Auto-Doc AI*).
- **Independencia:** Opera desacoplado de `P001-jw-solutions-website` y pensado para su propio dominio independiente (`config/site.config.json`).
- **Aislamiento estricto:** Prohibido incluir, enlazar o mencionar `P014-SeguBot` en ningún archivo del producto web. `P013-TasaKambio` permanece en estado provisional hasta validación comercial.
- **VPS `107.172.159.114` (`MemoryMax=768M`):** Cero sobrecarga en servidor. Toda la ejecución determinista corre 100% en el navegador.

## Reglas Técnicas Obligatorias
1. **CSP estricta:** Sin `'unsafe-inline'`, sin `eval`, sin `style="..."` inline y sin `.innerHTML` / `outerHTML`.
2. **Aislamiento Free/Pay:** `config/features-matrix.json` gobierna `scripts/build_public.py` y `assets/js/ui-controller.js`. En compilaciones públicas gratuitas (`dist-public/`), debe haber **0 fugas** de `data-cf-commercial` y archivos `tier: "pay"`.
3. **10 lenguajes y 7 idiomas:** Python, JavaScript, TypeScript, SQL, DAX, Java, C#, PHP, JSON y YAML; UI y docstrings en `es`, `en`, `pt-BR`, `pt-PT`, `fr`, `de`, `it`.
4. **Identidad propia:** Seguir `docs/ManualDeMarca.md` (WCAG 2.2 AA, Precision Cobalt `#0B5FFF`, Teal Signal `#0F766E`, Editor Midnight Ink `#0F172A`).

## Comandos Clave
- Build público gratuito: `python scripts/build_public.py`
- Runtime de desarrollo (con vista Plan PRO): `python scripts/build_public.py --dev`
- Tests de seguridad/build (Python): `python -m unittest discover -s tests -p "test_*.py"` (o `pytest`)
- Tests de motores/locales (Node ESM): `node --test tests/test_engines.mjs`
- Vista previa local: `python -m http.server 8012`
