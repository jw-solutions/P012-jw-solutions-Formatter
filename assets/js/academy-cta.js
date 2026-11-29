// CTAs contextuales hacia la Academia (P011-jw-solutions-CodeLabStudio) según el lenguaje activo.
import { LANG_LABELS } from './detect.js';
import { t, lang } from './i18n.js';

let academyBaseUrl = 'https://codelab.jw-solutions.com';

export async function loadAcademyConfig() {
  try {
    const res = await fetch(new URL('../../config/site.config.json', import.meta.url), { cache: 'no-cache' });
    if (res.ok) {
      const cfg = await res.json();
      if (cfg?.ecosystem?.academy?.url) academyBaseUrl = cfg.ecosystem.academy.url;
    }
  } catch {
    /* usa URL por defecto */
  }
}

export function buildAcademyUrl(codeLang) {
  const url = new URL(academyBaseUrl);
  url.searchParams.set('utm_source', 'p012_formatter');
  url.searchParams.set('utm_medium', 'contextual_cta');
  url.searchParams.set('lang', lang);
  if (codeLang && codeLang !== 'auto') {
    url.searchParams.set('topic', codeLang);
  }
  return url.toString();
}

export function updateAcademyCta(codeLang) {
  const titleEl = document.getElementById('cf-academy-cta-title');
  const descEl = document.getElementById('cf-academy-cta-desc');
  const btnEl = document.getElementById('cf-academy-cta-link');
  const badgeEl = document.getElementById('cf-academy-cta-lang');
  if (!titleEl || !descEl || !btnEl) return;

  const label = codeLang && LANG_LABELS[codeLang] ? LANG_LABELS[codeLang] : '';
  if (label) {
    titleEl.textContent = t('academyTitleLang', { lang: label });
    descEl.textContent = t('academyDescLang', { lang: label });
    btnEl.textContent = t('academyBtnLang', { lang: label });
    if (badgeEl) {
      badgeEl.textContent = label;
      badgeEl.hidden = false;
    }
  } else {
    titleEl.textContent = t('academyTitleDefault');
    descEl.textContent = t('academyDescDefault');
    btnEl.textContent = t('academyBtnDefault');
    if (badgeEl) badgeEl.hidden = true;
  }
  btnEl.setAttribute('href', buildAcademyUrl(codeLang));
}
