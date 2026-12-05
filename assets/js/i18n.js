// Motor i18n reactivo en 7 idiomas: es, en, pt-BR, pt-PT, fr, de, it (carga lazy bajo demanda).
export const SUPPORTED_LANGS = ['es', 'en', 'pt-BR', 'pt-PT', 'fr', 'de', 'it'];
export const MAX_CODE_BYTES = 16 * 1024;
const UI_KEY = 'p12.ui_lang';

const LANG_NAMES = {
  es: 'Español',
  en: 'English',
  'pt-BR': 'Português (BR)',
  'pt-PT': 'Português (PT)',
  fr: 'Français',
  de: 'Deutsch',
  it: 'Italiano',
};

export function normalizeLang(raw) {
  const v = String(raw || '').trim().toLowerCase();
  if (!v) return null;
  if (v === 'pt' || v === 'pt-br') return 'pt-BR';
  if (v === 'pt-pt') return 'pt-PT';
  const base = v.split('-')[0];
  return (
    SUPPORTED_LANGS.find((l) => l.toLowerCase() === v) ||
    (['es', 'en', 'fr', 'de', 'it'].includes(base) ? base : null)
  );
}

export function resolveLang() {
  if (typeof location !== 'undefined') {
    try {
      const q = normalizeLang(new URLSearchParams(location.search).get('lang'));
      if (q) return q;
    } catch {
      /* ignorar */
    }
  }
  if (typeof localStorage !== 'undefined') {
    try {
      for (const key of [UI_KEY, 'cls.ui_lang', 'jw_lang']) {
        const saved = normalizeLang(localStorage.getItem(key));
        if (saved) return saved;
      }
    } catch {
      /* ignorar */
    }
  }
  if (typeof navigator !== 'undefined') {
    return normalizeLang(navigator.language) || 'es';
  }
  return 'es';
}

export let lang = resolveLang();
export let intlLocale = lang;

const es = (await import('./locales/es.js')).default;
const initial = lang === 'es' ? es : (await import(`./locales/${lang}.js`)).default;
const messages = { ...es, ...initial };

export const t = (key, vars = {}) =>
  String(messages[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');

export async function setLang(next) {
  const l = normalizeLang(next);
  if (!l || l === lang) return false;
  const bundle = l === 'es' ? es : (await import(`./locales/${l}.js`)).default;
  Object.keys(messages).forEach((k) => delete messages[k]);
  Object.assign(messages, es, bundle);
  lang = l;
  intlLocale = l;
  try {
    localStorage.setItem(UI_KEY, l);
  } catch {
    /* ignorar */
  }
  try {
    const url = new URL(location.href);
    if (l === 'es') url.searchParams.delete('lang');
    else url.searchParams.set('lang', l);
    history.replaceState(history.state, '', url);
  } catch {
    /* ignorar */
  }
  applyI18n();
  document.dispatchEvent(new CustomEvent('cf:lang', { detail: { lang: l } }));
  return true;
}

export function applyI18n(root = document) {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang;
  const titleKey = document.documentElement.dataset.pageTitleKey;
  if (titleKey) {
    document.title = t(titleKey);
  } else if (!document.documentElement.dataset.staticTitle) {
    document.title = t('pageTitle');
  }
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
  });
}

export function setupLangSelector(select) {
  if (!select) return;
  select.replaceChildren(
    ...SUPPORTED_LANGS.map((l) =>
      Object.assign(document.createElement('option'), {
        value: l,
        textContent: LANG_NAMES[l] || l,
        selected: l === lang,
      }),
    ),
  );
  select.addEventListener('change', () => {
    setLang(select.value).catch(() => {});
  });
}
