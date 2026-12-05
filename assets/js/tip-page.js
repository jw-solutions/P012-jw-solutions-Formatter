// Script ligero para páginas dedicadas de Weekly Tips (/tips/<slug>/index.html).
import { applyI18n, setupLangSelector, t } from './i18n.js';
import { initEcosystem } from './ecosystem.js';
import { initAccountPro } from './account-pro.js';
import { copyCode } from './actions.js';
import { initGa4Consent } from './ga4-consent.js';

const THEME_KEY = 'cf.theme';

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
  toggleBtn.addEventListener('click', () => setOpen(drawer.hidden));
  drawer.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && !drawer.hidden) {
      setOpen(false);
      toggleBtn.focus();
    }
  });
}

function bootTipPage() {
  initTheme();
  initMobileNav();
  setupLangSelector(document.getElementById('cf-ui-lang'));
  applyI18n();
  initEcosystem();
  initAccountPro();

  const copyBtn = document.getElementById('cf-tip-copy');
  const codeEl = document.getElementById('cf-tip-code');
  copyBtn?.addEventListener('click', () => {
    copyCode(codeEl?.textContent || '');
  });

  const backEl = document.getElementById('cf-tip-back');
  if (backEl) backEl.textContent = t('tipsBackHome');
}

bootTipPage();
initGa4Consent();
