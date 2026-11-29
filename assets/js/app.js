// Orquestador principal de P012 JW Code Formatter (100% cliente, cero innerHTML, cero style inline).
import { featuresReady, isFeatureOn, hasCommercialFeatures } from './ui-controller.js';
import { applyI18n, setupLangSelector, t, MAX_CODE_BYTES } from './i18n.js';
import { initEditor, getCode, setCode, setLanguage } from './editor.js';
import { detectLanguage, LANG_LABELS } from './detect.js';
import { formatCode } from './formatters.js';
import { addDocs, DOC_SUPPORTED } from './doc-generator.js';
import { analyzeJson, buildDocumentation, toMarkdownDoc } from './json-documentation-adapter.js';
import { renderStructuredDoc } from './structured-doc-ui.js';
import { showDiff, closeDiff } from './diff-view.js';
import { copyCode, downloadCode, copyMarkdown, downloadText, toast } from './actions.js';
import { loadHistory, pushHistory, clearHistory } from './history.js';
import { loadAcademyConfig, updateAcademyCta } from './academy-cta.js';
import { initWeeklyTips } from './weekly-tips.js';
import { DOC_LANGUAGES, DEFAULT_DOC_LANGUAGE } from '../../config/documentation-languages.js';
import { initGa4Consent } from './ga4-consent.js';

const SAMPLES = {
  sql: "select c.customer_id, c.full_name, sum(o.total_amount) as total_spent from customers c inner join orders o on o.customer_id = c.customer_id where o.status = 'paid' group by c.customer_id, c.full_name order by total_spent desc;",
  dax: "Ventas YoY = VAR VentasActuales = CALCULATE(SUM(FactVentas[Monto])) VAR VentasPrev = CALCULATE(SUM(FactVentas[Monto]), SAMEPERIODLASTYEAR(DimFecha[Fecha])) RETURN DIVIDE(VentasActuales - VentasPrev, VentasPrev, 0)",
  python: "def calcular_margen(ingresos: float, costos: float) -> float:\n\tif ingresos <= 0:\n\t\treturn 0.0\n\treturn round((ingresos - costos) / ingresos * 100, 2)\n",
  javascript: "export const calcularTotal=(items,tax=0.16)=>{const subtotal=items.reduce((acc,i)=>acc+i.price*i.qty,0);return Number((subtotal*(1+tax)).toFixed(2));};",
  typescript: "interface OrderItem{sku:string;price:number;qty:number}export function summarize(items:OrderItem[]):number{return items.reduce((a,b)=>a+b.price*b.qty,0);}",
  json: '{"service":"jw-code-formatter","version":1,"languages":["python","javascript","typescript","sql","dax","java","csharp","php","json","yaml"],"clientSide":true}',
  yaml: "service: jw-code-formatter\nclient_side: true\nlanguages:\n  - python\n  - sql\n  - dax\n",
  java: "public class FormatterDemo {\n\tpublic static void main(String[] args) {\n\t\tSystem.out.println(\"JW Code Formatter\");\n\t}\n}\n",
  csharp: "using System;\nnamespace Demo {\n\tpublic class Program {\n\t\tpublic static void Main() { Console.WriteLine(\"JW Code Formatter\"); }\n\t}\n}\n",
  php: "<?php\nfunction greet(string $name): string {\n\treturn \"Hola, {$name}\";\n}\n",
};

const THEME_KEY = 'p12.theme';
let lastOriginal = '';
let lastFormatted = '';
let lastLang = 'sql';
let lastJsonDoc = null;

function initTheme() {
  const btn = document.getElementById('cf-theme-toggle');
  const apply = (theme) => {
    document.documentElement.dataset.theme = theme;
    if (btn) {
      btn.setAttribute('aria-pressed', String(theme === 'dark'));
      btn.textContent = theme === 'dark' ? '☀' : '☾';
    }
  };
  let saved = 'light';
  try {
    saved = localStorage.getItem(THEME_KEY) || 'light';
  } catch {
    /* ignorar */
  }
  apply(saved === 'dark' ? 'dark' : 'light');
  btn?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    apply(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* ignorar */
    }
  });
}

function populateDocSelectors() {
  const docLangSel = document.getElementById('cf-doc-lang');
  if (docLangSel) {
    docLangSel.replaceChildren(
      ...Object.entries(DOC_LANGUAGES).map(([code, meta]) =>
        Object.assign(document.createElement('option'), {
          value: code,
          textContent: meta.label,
          selected: code === DEFAULT_DOC_LANGUAGE,
        }),
      ),
    );
  }
  const detailSel = document.getElementById('cf-detail');
  if (detailSel) {
    const opts = [Object.assign(document.createElement('option'), { value: 'basic', textContent: t('detailBasic') })];
    if (isFeatureOn('extended_detail')) {
      opts.push(Object.assign(document.createElement('option'), { value: 'extended', textContent: t('detailExtended') }));
    }
    detailSel.replaceChildren(...opts);
  }
}

function setStatus(message, isError = false) {
  const bar = document.getElementById('cf-status-bar');
  const msg = document.getElementById('cf-status-msg');
  if (!bar || !msg) return;
  msg.textContent = message;
  bar.classList.toggle('cf-status-bar--error', isError);
}

function renderHistory() {
  const listEl = document.getElementById('cf-history-list');
  if (!listEl) return;
  const items = loadHistory();
  if (!items.length) {
    const empty = document.createElement('li');
    empty.className = 'cf-muted';
    empty.textContent = t('historyEmpty');
    listEl.replaceChildren(empty);
    return;
  }
  listEl.replaceChildren(
    ...items.map((item) => {
      const li = document.createElement('li');
      li.className = 'cf-history__item';
      const badge = document.createElement('span');
      badge.className = 'cf-badge cf-badge--neutral';
      badge.textContent = LANG_LABELS[item.lang] || item.lang;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cf-history__btn';
      btn.textContent = item.code.replace(/\s+/g, ' ').slice(0, 72);
      btn.addEventListener('click', () => {
        loadSnippetInEditor({ lang: item.lang, code: item.code });
      });
      li.append(badge, btn);
      return li;
    }),
  );
}

function resolveActiveLang(code) {
  const sel = document.getElementById('cf-language');
  const chosen = sel?.value || 'auto';
  const badge = document.getElementById('cf-detected');
  if (chosen !== 'auto') {
    if (badge) badge.hidden = true;
    return chosen;
  }
  const detected = detectLanguage(code) || 'javascript';
  if (badge) {
    badge.textContent = LANG_LABELS[detected] || detected;
    badge.hidden = false;
  }
  return detected;
}

function loadSnippetInEditor({ lang: codeLang, code }) {
  const sel = document.getElementById('cf-language');
  if (sel && codeLang && LANG_LABELS[codeLang]) {
    sel.value = codeLang;
    setLanguage(codeLang);
    updateAcademyCta(codeLang);
  }
  setCode(code);
  setStatus(t('readyStatus'));
}

async function runFormat() {
  const raw = getCode();
  if (!raw.trim()) {
    toast(t('noCode'));
    return;
  }
  const activeLang = resolveActiveLang(raw);
  lastLang = activeLang;
  setLanguage(activeLang);
  updateAcademyCta(activeLang);

  const sdPanel = document.getElementById('cf-structured-doc');
  if (sdPanel) sdPanel.hidden = true;
  lastJsonDoc = null;

  try {
    const { code: formatted, engine } = await formatCode(raw, activeLang);
    let finalCode = formatted;
    let docCount = 0;

    const addComments = document.getElementById('cf-comments')?.checked;
    const docLang = document.getElementById('cf-doc-lang')?.value || DEFAULT_DOC_LANGUAGE;
    const detail = document.getElementById('cf-detail')?.value || 'basic';

    if (addComments && DOC_SUPPORTED.has(activeLang)) {
      const res = addDocs(finalCode, activeLang, docLang, detail);
      finalCode = res.code;
      docCount = res.count;
    }

    if (activeLang === 'json' && isFeatureOn('json_docs') && sdPanel) {
      const analysis = analyzeJson(finalCode);
      if (analysis.valid) {
        lastJsonDoc = buildDocumentation(analysis, docLang, detail);
        renderStructuredDoc(sdPanel, analysis, lastJsonDoc);
      }
    }

    lastOriginal = raw;
    lastFormatted = finalCode;
    setCode(finalCode);

    const diffBtn = document.getElementById('cf-diff');
    if (diffBtn) diffBtn.disabled = lastOriginal === lastFormatted;

    pushHistory(finalCode, activeLang);
    renderHistory();

    const langName = LANG_LABELS[activeLang] || activeLang;
    setStatus(
      docCount > 0
        ? t('formattedWithDocs', { engine, lang: langName, n: docCount })
        : t('formattedOk', { engine, lang: langName }),
    );
  } catch (err) {
    setStatus(t('formatError', { msg: err.message || String(err) }), true);
  }
}

async function hydrateNetworkLinks() {
  try {
    const res = await fetch(new URL('../../config/site.config.json', import.meta.url), { cache: 'no-cache' });
    if (!res.ok) return;
    const cfg = await res.json();
    const p001 = document.getElementById('p12-net-p001-link');
    const p011 = document.getElementById('p12-net-p011-link');
    const p013 = document.getElementById('p12-net-p013-link');
    if (p001 && cfg?.ecosystem?.corporate?.url) p001.setAttribute('href', cfg.ecosystem.corporate.url);
    if (p011 && cfg?.ecosystem?.academy?.url) p011.setAttribute('href', cfg.ecosystem.academy.url);
    if (p013 && cfg?.ecosystem?.fx?.url) p013.setAttribute('href', cfg.ecosystem.fx.url);
  } catch {
    /* conserva enlaces estáticos del HTML */
  }
}

async function boot() {
  await featuresReady;
  initTheme();
  applyI18n();
  await setupLangSelector(document.getElementById('cf-ui-lang'));
  populateDocSelectors();
  await Promise.all([loadAcademyConfig(), hydrateNetworkLinks()]);

  const editorMount = document.getElementById('cf-editor');
  initEditor(editorMount, SAMPLES.sql);
  setLanguage('sql');
  updateAcademyCta('sql');
  setStatus(t('readyStatus'));
  renderHistory();

  if (hasCommercialFeatures() && isFeatureOn('ai_autodoc')) {
    import('./pro/pro-panel.js')
      .then((m) => m.initProPanel?.())
      .catch(() => {});
  }

  document.getElementById('cf-language')?.addEventListener('change', (e) => {
    const v = e.target.value;
    if (v !== 'auto') {
      setLanguage(v);
      updateAcademyCta(v);
    } else {
      updateAcademyCta(detectLanguage(getCode()));
    }
  });

  document.getElementById('cf-format')?.addEventListener('click', runFormat);
  document.getElementById('cf-sample')?.addEventListener('click', () => {
    const chosen = document.getElementById('cf-language')?.value;
    const targetLang = chosen && chosen !== 'auto' ? chosen : 'sql';
    loadSnippetInEditor({ lang: targetLang, code: SAMPLES[targetLang] || SAMPLES.sql });
  });
  document.getElementById('cf-clear')?.addEventListener('click', () => {
    setCode('');
    setStatus(t('readyStatus'));
  });

  document.getElementById('cf-copy')?.addEventListener('click', () => copyCode(getCode()));
  document.getElementById('cf-download')?.addEventListener('click', () => downloadCode(getCode(), lastLang));
  document.getElementById('cf-copy-md')?.addEventListener('click', () => copyMarkdown(getCode(), lastLang));

  const diffPanel = document.getElementById('cf-diff-panel');
  const diffBody = document.getElementById('cf-diff-body');
  document.getElementById('cf-diff')?.addEventListener('click', async () => {
    if (!diffPanel || !diffBody) return;
    const changed = await showDiff(diffBody, { original: lastOriginal, result: lastFormatted, lang: lastLang });
    if (!changed) {
      toast(t('noDiff'));
      return;
    }
    diffPanel.hidden = false;
  });
  document.getElementById('cf-diff-restore')?.addEventListener('click', () => {
    setCode(lastOriginal);
    closeDiff();
    if (diffPanel) diffPanel.hidden = true;
  });
  document.getElementById('cf-diff-apply')?.addEventListener('click', () => {
    setCode(lastFormatted);
    closeDiff();
    if (diffPanel) diffPanel.hidden = true;
  });
  document.getElementById('cf-diff-close')?.addEventListener('click', () => {
    closeDiff();
    if (diffPanel) diffPanel.hidden = true;
  });

  document.getElementById('cf-sd-md')?.addEventListener('click', () => {
    if (!lastJsonDoc) return;
    const docLang = document.getElementById('cf-doc-lang')?.value || DEFAULT_DOC_LANGUAGE;
    downloadText(toMarkdownDoc(lastJsonDoc, docLang), 'json-documentation.md', 'text/markdown');
  });
  document.getElementById('cf-sd-json')?.addEventListener('click', () => {
    if (!lastJsonDoc) return;
    downloadText(JSON.stringify(lastJsonDoc, null, 2) + '\n', 'json-documentation.json', 'application/json');
  });

  document.getElementById('cf-history-clear')?.addEventListener('click', () => {
    clearHistory();
    renderHistory();
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      runFormat();
    }
  });

  document.addEventListener('cf:too-big', () => {
    toast(t('tooBig', { kb: MAX_CODE_BYTES / 1024 }));
  });

  document.addEventListener('cf:lang', () => {
    populateDocSelectors();
    updateAcademyCta(document.getElementById('cf-language')?.value === 'auto' ? lastLang : document.getElementById('cf-language')?.value);
    renderHistory();
  });

  await initWeeklyTips({ onLoadSnippet: loadSnippetInEditor });
}

boot().catch((err) => {
  setStatus(`Init error: ${err.message}`, true);
});

initGa4Consent();
