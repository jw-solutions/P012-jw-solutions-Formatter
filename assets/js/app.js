// Orquestador principal de JW Code Formatter (100% cliente, cero innerHTML, cero style inline).
// UI crítica (menú móvil, disclosure, Weekly Tips, Vista rápida, cuenta, ecosistema) arranca sin bloquearse por CDN.
import { featuresReady, isFeatureOn } from './ui-controller.js';
import { applyI18n, setupLangSelector, t, MAX_CODE_BYTES } from './i18n.js';
import { detectLanguage, LANG_LABELS } from './detect.js';
import { formatCode } from './formatters.js';
import { addDocs, DOC_SUPPORTED } from './doc-generator.js';
import { analyzeJson, buildDocumentation, toMarkdownDoc } from './json-documentation-adapter.js';
import { renderStructuredDoc } from './structured-doc-ui.js';
import { copyCode, downloadCode, copyMarkdown, downloadText, toast } from './actions.js';
import { loadHistory, pushHistory, clearHistory } from './history.js';
import { loadAcademyConfig, updateAcademyCta } from './academy-cta.js';
import { initWeeklyTips } from './weekly-tips.js';
import { initEcosystem } from './ecosystem.js';
import { initDisclosures, setDisclosureOpen } from './disclosure.js';
import { initAccountPro } from './account-pro.js';
import { createEl } from './dom-safe.js';
import { DOC_LANGUAGES, DEFAULT_DOC_LANGUAGE } from '../../config/documentation-languages.js';
import { initGa4Consent } from './ga4-consent.js';

const SAMPLES = {
  sql: "select c.customer_id, c.full_name, sum(o.total_amount) as total_spent from customers c inner join orders o on o.customer_id = c.customer_id where o.status = 'paid' group by c.customer_id, c.full_name order by total_spent desc;",
  dax: "Ventas YoY = VAR VentasActuales = CALCULATE(SUM(FactVentas[Monto])) VAR VentasPrev = CALCULATE(SUM(FactVentas[Monto]), SAMEPERIODLASTYEAR(DimFecha[Fecha])) RETURN DIVIDE(VentasActuales - VentasPrev, VentasPrev, 0)",
  python: "def calcular_margen(ingresos: float, costos: float) -> float:\n\tif ingresos <= 0:\n\t\treturn 0.0\n\treturn round((ingresos - costos) / ingresos * 100, 2)\n",
  javascript: "export const calcularTotal=(items,tax=0.16)=>{const subtotal=items.reduce((acc,i)=>acc+i.price*i.qty,0);return Number((subtotal*(1+tax)).toFixed(2));};",
  typescript: "interface OrderItem{sku:string;price:number;qty:number}export function summarize(items:OrderItem[]):number{return items.reduce((a,b)=>a+b.price*b.qty,0);}",
  json: '{"service":"jw-code-formatter","version":2,"languages":["python","javascript","typescript","sql","dax","java","csharp","php","json","yaml"],"clientSide":true}',
  yaml: "service: jw-code-formatter\nclient_side: true\nlanguages:\n  - python\n  - sql\n  - dax\n",
  java: "public class FormatterDemo {\n\tpublic static void main(String[] args) {\n\t\tSystem.out.println(\"JW Code Formatter\");\n\t}\n}\n",
  csharp: "using System;\nnamespace Demo {\n\tpublic class Program {\n\t\tpublic static void Main() { Console.WriteLine(\"JW Code Formatter\"); }\n\t}\n}\n",
  php: "<?php\nfunction greet(string $name): string {\n\treturn \"Hola, {$name}\";\n}\n",
};

const THEME_KEY = 'cf.theme';
let lastOriginal = '';
let lastFormatted = '';
let lastLang = 'sql';
let lastJsonDoc = null;
let lastStatusKey = 'readyStatus';
let lastStatusVars = {};
let lastStatusError = false;
let fallbackCode = SAMPLES.sql;

let editorApi = {
  getCode: () => fallbackCode,
  setCode: (code) => {
    fallbackCode = String(code ?? '');
  },
  setLanguage: () => {},
};
let diffApi = null;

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
    saved = localStorage.getItem(THEME_KEY) || localStorage.getItem('p12.theme') || 'light';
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

function initMobileNav() {
  const toggleBtn = document.getElementById('cf-nav-toggle');
  const drawer = document.getElementById('cf-mobile-nav');
  if (!toggleBtn || !drawer) return;

  const setOpen = (open) => {
    drawer.hidden = !open;
    toggleBtn.setAttribute('aria-expanded', String(open));
  };

  toggleBtn.addEventListener('click', () => {
    setOpen(drawer.hidden);
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && !drawer.hidden) {
      setOpen(false);
      toggleBtn.focus();
    }
  });
}

function populateDocSelectors() {
  const docLangSel = document.getElementById('cf-doc-lang');
  if (docLangSel) {
    const prev = docLangSel.value || DEFAULT_DOC_LANGUAGE;
    docLangSel.replaceChildren(
      ...Object.entries(DOC_LANGUAGES).map(([code, meta]) =>
        createEl('option', {
          value: code,
          textContent: meta.label,
          selected: code === prev,
        }),
      ),
    );
  }
  const detailSel = document.getElementById('cf-detail');
  if (detailSel) {
    const prev = detailSel.value || 'basic';
    const opts = [
      createEl('option', { value: 'basic', textContent: t('detailBasic'), selected: prev === 'basic' }),
      createEl('option', { value: 'extended', textContent: t('detailExtended'), selected: prev === 'extended' }),
    ];
    detailSel.replaceChildren(...opts);
  }
}

function setStatusKey(key, vars = {}, isError = false) {
  lastStatusKey = key;
  lastStatusVars = vars;
  lastStatusError = isError;
  const bar = document.getElementById('cf-status-bar');
  const msg = document.getElementById('cf-status-msg');
  if (!bar || !msg) return;
  msg.textContent = t(key, vars);
  bar.classList.toggle('cf-status-bar--error', isError);
}

function renderHistory() {
  const listEl = document.getElementById('cf-history-list');
  const countEl = document.getElementById('cf-history-count');
  if (!listEl) return;
  const items = loadHistory();
  if (countEl) countEl.textContent = String(items.length);
  if (!items.length) {
    listEl.replaceChildren(createEl('li', { className: 'cf-muted', textContent: t('historyEmpty') }));
    return;
  }
  listEl.replaceChildren(
    ...items.map((item) => {
      const btn = createEl('button', {
        type: 'button',
        className: 'cf-history__btn',
        textContent: item.code.replace(/\s+/g, ' ').slice(0, 72),
      });
      btn.addEventListener('click', () => {
        loadSnippetInEditor({ lang: item.lang, code: item.code });
      });
      return createEl(
        'li',
        { className: 'cf-history__item' },
        createEl('span', { className: 'cf-badge cf-badge--neutral', textContent: LANG_LABELS[item.lang] || item.lang }),
        btn,
      );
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
    editorApi.setLanguage(codeLang);
    updateAcademyCta(codeLang);
  }
  editorApi.setCode(code);
  setStatusKey('readyStatus');
}

async function runFormat() {
  const raw = editorApi.getCode();
  if (!raw.trim()) {
    toast(t('noCode'));
    return;
  }
  const activeLang = resolveActiveLang(raw);
  lastLang = activeLang;
  editorApi.setLanguage(activeLang);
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
    editorApi.setCode(finalCode);

    const diffBtn = document.getElementById('cf-diff');
    if (diffBtn) diffBtn.disabled = lastOriginal === lastFormatted;

    pushHistory(finalCode, activeLang);
    renderHistory();

    const langName = LANG_LABELS[activeLang] || activeLang;
    if (docCount > 0) {
      setStatusKey('formattedWithDocs', { engine, lang: langName, n: docCount });
    } else {
      setStatusKey('formattedOk', { engine, lang: langName });
    }
  } catch (err) {
    setStatusKey('formatError', { msg: err.message || String(err) }, true);
  }
}

async function mountEditorAsync() {
  const editorMount = document.getElementById('cf-editor');
  if (!editorMount) return;
  try {
    const mod = await import('./editor.js');
    mod.initEditor(editorMount, fallbackCode);
    mod.setLanguage(lastLang);
    editorApi = {
      getCode: mod.getCode,
      setCode: mod.setCode,
      setLanguage: mod.setLanguage,
    };
  } catch {
    /* degradación silenciosa si CDN esm.sh no responde */
  }
}

async function boot() {
  // 1. UI interactiva inmediata (independiente de CDN)
  initTheme();
  initMobileNav();
  setupLangSelector(document.getElementById('cf-ui-lang'));
  applyI18n();
  populateDocSelectors();
  initEcosystem();
  initAccountPro();
  initDisclosures();
  updateAcademyCta('sql');
  setStatusKey('readyStatus');
  renderHistory();

  document.getElementById('cf-language')?.addEventListener('change', (e) => {
    const v = e.target.value;
    if (v !== 'auto') {
      lastLang = v;
      editorApi.setLanguage(v);
      updateAcademyCta(v);
    } else {
      updateAcademyCta(detectLanguage(editorApi.getCode()));
    }
  });

  document.getElementById('cf-format')?.addEventListener('click', runFormat);
  document.getElementById('cf-sample')?.addEventListener('click', () => {
    const chosen = document.getElementById('cf-language')?.value;
    const targetLang = chosen && chosen !== 'auto' ? chosen : 'sql';
    loadSnippetInEditor({ lang: targetLang, code: SAMPLES[targetLang] || SAMPLES.sql });
  });
  document.getElementById('cf-clear')?.addEventListener('click', () => {
    editorApi.setCode('');
    setStatusKey('readyStatus');
  });

  document.getElementById('cf-copy')?.addEventListener('click', () => copyCode(editorApi.getCode()));
  document.getElementById('cf-download')?.addEventListener('click', () => downloadCode(editorApi.getCode(), lastLang));
  document.getElementById('cf-copy-md')?.addEventListener('click', () => copyMarkdown(editorApi.getCode(), lastLang));

  const diffPanel = document.getElementById('cf-diff-panel');
  const diffBody = document.getElementById('cf-diff-body');
  document.getElementById('cf-diff')?.addEventListener('click', async () => {
    if (!diffPanel || !diffBody) return;
    if (!diffApi) diffApi = await import('./diff-view.js');
    const changed = await diffApi.showDiff(diffBody, { original: lastOriginal, result: lastFormatted, lang: lastLang });
    if (!changed) {
      toast(t('noDiff'));
      return;
    }
    diffPanel.hidden = false;
  });
  document.getElementById('cf-diff-restore')?.addEventListener('click', () => {
    editorApi.setCode(lastOriginal);
    diffApi?.closeDiff?.();
    if (diffPanel) diffPanel.hidden = true;
  });
  document.getElementById('cf-diff-apply')?.addEventListener('click', () => {
    editorApi.setCode(lastFormatted);
    diffApi?.closeDiff?.();
    if (diffPanel) diffPanel.hidden = true;
  });
  document.getElementById('cf-diff-close')?.addEventListener('click', () => {
    diffApi?.closeDiff?.();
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
    const selVal = document.getElementById('cf-language')?.value;
    updateAcademyCta(selVal === 'auto' ? lastLang : selVal);
    renderHistory();
    setStatusKey(lastStatusKey, lastStatusVars, lastStatusError);
  });

  // 2. Cargas asíncronas en paralelo (Weekly Tips, config, features, CodeMirror 6)
  await Promise.allSettled([
    featuresReady,
    loadAcademyConfig(),
    initWeeklyTips({ onLoadSnippet: loadSnippetInEditor }),
    mountEditorAsync(),
  ]);

  try {
    const tipParam = new URLSearchParams(location.search).get('tip');
    if (tipParam) setDisclosureOpen('cf-tips-panel', true);
  } catch {
    /* ignorar */
  }
}

boot().catch((err) => {
  setStatusKey('formatError', { msg: err.message || String(err) }, true);
});

initGa4Consent();
