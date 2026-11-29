// Motores de formateo deterministas en cliente (Prettier 3.3.3, sql-formatter 15.4.2, JSON estricto)
// y normalización limpia para lenguajes sin parser ligero en navegador (Python, DAX, Java, C#, PHP).
const PRETTIER = 'https://esm.sh/prettier@3.3.3';
const SQL_FORMATTER = 'https://esm.sh/sql-formatter@15.4.2';

const PRETTIER_PARSERS = {
  javascript: 'babel',
  typescript: 'typescript',
  yaml: 'yaml',
};

let prettierPromise;
const loadPrettier = () =>
  (prettierPromise ||= Promise.all([
    import(`${PRETTIER}/standalone`),
    import(`${PRETTIER}/plugins/babel`),
    import(`${PRETTIER}/plugins/estree`),
    import(`${PRETTIER}/plugins/typescript`),
    import(`${PRETTIER}/plugins/yaml`),
  ]).then(([std, ...plugins]) => ({
    format: std.format,
    plugins: plugins.map((p) => p.default || p),
  })));

/** Normalización determinista de espacios, tabs y saltos de línea para Python, DAX, Java, C# y PHP. */
export function normalizeCode(code, { tabs = '    ' } = {}) {
  const lines = String(code || '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.replace(/\s+$/, '').replace(/^\t+/, (t) => tabs.repeat(t.length)));
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+/, '').replace(/\n*$/, '\n');
}

/** Formatea `code` según el lenguaje. Devuelve { code, engine, engineKey }. */
export async function formatCode(code, lang) {
  if (lang === 'json') {
    const parsed = JSON.parse(code);
    return {
      code: `${JSON.stringify(parsed, null, 2)}\n`,
      engine: 'JSON (RFC 8259)',
      engineKey: 'engineJson',
    };
  }
  if (PRETTIER_PARSERS[lang]) {
    const { format, plugins } = await loadPrettier();
    const out = await format(code, {
      parser: PRETTIER_PARSERS[lang],
      plugins,
      tabWidth: 2,
      singleQuote: true,
    });
    return { code: out, engine: 'Prettier', engineKey: 'enginePrettier' };
  }
  if (lang === 'sql') {
    const { format } = await import(SQL_FORMATTER);
    return {
      code: `${format(code, { language: 'sql', keywordCase: 'upper', tabWidth: 2 })}\n`,
      engine: 'sql-formatter',
      engineKey: 'engineSql',
    };
  }
  return {
    code: normalizeCode(code),
    engine: 'Normalización limpia',
    engineKey: 'engineBasic',
  };
}
