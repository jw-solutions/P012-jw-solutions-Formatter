// Pruebas unitarias nativas Node (node --test) para motores deterministas, detección, docstrings y locales.
import test from 'node:test';
import assert from 'node:assert/strict';

import { detectLanguage, SUPPORTED_CODE_LANGS } from '../assets/js/detect.js';
import { formatCode, normalizeCode } from '../assets/js/formatters.js';
import { addDocs } from '../assets/js/doc-generator.js';
import { analyzeJson, buildDocumentation, toMarkdownDoc } from '../assets/js/json-documentation-adapter.js';
import { DOC_LANGUAGES } from '../config/documentation-languages.js';
import { readFileSync } from 'node:fs';
import { buildAcademyUrl } from '../assets/js/academy-cta.js';

test('detectLanguage identifica los 10 lenguajes soportados', () => {
  assert.equal(SUPPORTED_CODE_LANGS.length, 10);
  assert.equal(detectLanguage('{"ok": true, "n": 1}'), 'json');
  assert.equal(detectLanguage('SELECT id FROM users WHERE active = 1;'), 'sql');
  assert.equal(detectLanguage('Ventas = VAR x = CALCULATE(SUM(T[M])) RETURN DIVIDE(x, 10, 0)'), 'dax');
  assert.equal(detectLanguage('def suma(a: int, b: int) -> int:\n    return a + b'), 'python');
  assert.equal(detectLanguage('interface User { id: number; name: string; }\nconst x = 1;'), 'typescript');
  assert.equal(detectLanguage('const fn = (a) => console.log(a);'), 'javascript');
  assert.equal(detectLanguage('<?php\n$x = 1;\nfunction foo() { return $x; }'), 'php');
  assert.equal(detectLanguage('using System;\nnamespace App { public class P { public static void Main() {} } }'), 'csharp');
  assert.equal(detectLanguage('import java.util.*;\npublic class Main { public static void main(String[] a) {} }'), 'java');
  assert.equal(detectLanguage('---\nname: formatter\nitems:\n  - one\n'), 'yaml');
});

test('formatCode formatea JSON estricto y rechaza sintaxis inválida', async () => {
  const res = await formatCode('{"a":1,"b":[2,3]}', 'json');
  assert.equal(res.engine, 'JSON (RFC 8259)');
  assert.equal(res.code, '{\n  "a": 1,\n  "b": [\n    2,\n    3\n  ]\n}\n');
  await assert.rejects(() => formatCode('{invalido: true}', 'json'));
});

test('normalizeCode convierte tabs y limpia espacios finales para Python/DAX/Java/C#/PHP', () => {
  const out = normalizeCode('\tdef f():   \r\n\t\treturn 1  \r\n\r\n\r\n');
  assert.equal(out, '    def f():\n        return 1\n');
});

test('addDocs genera docstrings/JSDoc idempotentes en los 7 idiomas', () => {
  assert.equal(Object.keys(DOC_LANGUAGES).length, 7);
  const py = addDocs('def calc(x, y):\n    return x + y\n', 'python', 'es', 'extended');
  assert.equal(py.count, 1);
  assert.match(py.code, /Parámetros:/);
  const pyAgain = addDocs(py.code, 'python', 'es', 'extended');
  assert.equal(pyAgain.count, 0);

  const js = addDocs('export function sum(a, b) {\n  return a + b;\n}\n', 'javascript', 'en', 'basic');
  assert.equal(js.count, 1);
  assert.match(js.code, /\/\*\* Describe what it does\. \*\//);
});

test('analyzeJson y toMarkdownDoc producen documentación estructurada RFC 8259', () => {
  const analysis = analyzeJson('{"user":{"id":1,"active":true},"tags":["a","b"]}');
  assert.equal(analysis.valid, true);
  assert.equal(analysis.stats.objects, 2);
  assert.equal(analysis.stats.arrays, 1);
  const doc = buildDocumentation(analysis, 'es', 'extended');
  const md = toMarkdownDoc(doc, 'es');
  assert.match(md, /# Documentación del JSON/);
  assert.match(md, /`user\.id`/);
});

test('los 7 archivos de locales tienen paridad de claves con es.js', async () => {
  const langs = ['es', 'en', 'pt-BR', 'pt-PT', 'fr', 'de', 'it'];
  const es = (await import('../assets/js/locales/es.js')).default;
  const esKeys = Object.keys(es).sort();
  for (const l of langs) {
    const mod = (await import(`../assets/js/locales/${l}.js`)).default;
    assert.deepEqual(Object.keys(mod).sort(), esKeys, `Desfase de claves en locale ${l}`);
  }
});

test('site.config.json y academy-cta mantienen ecosistema limpio (RateCents activo, 0 códigos internos)', () => {
  const raw = readFileSync(new URL('../config/site.config.json', import.meta.url), 'utf8');
  assert.doesNotMatch(raw, /\bP0\d{2}\b/i);
  const cfg = JSON.parse(raw);
  assert.equal(cfg.domain, 'https://formatter.jw-solutions.com');
  assert.equal(cfg.domainStatus, 'confirmed');
  assert.equal(cfg.ecosystem.corporate.url, 'https://jw-solutions.com/');
  assert.equal(cfg.ecosystem.academy.url, 'https://codelab.jw-solutions.com/');
  assert.equal(cfg.ecosystem.fx.name, 'RateCents');
  assert.equal(cfg.ecosystem.fx.status, 'active');
  assert.equal(cfg.ecosystem.fx.url, 'https://ratecents.jw-solutions.com/');

  const url = buildAcademyUrl('python');
  assert.match(url, /^https:\/\/codelab\.jw-solutions\.com\//);
  assert.match(url, /topic=python/);
  assert.match(url, /utm_source=jw_formatter/);
});
