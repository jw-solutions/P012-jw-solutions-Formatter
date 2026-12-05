// Vitrina Editorial "Weekly Tips" (Bento 60/40 + Top 5 + Bloque Cuenta/Academia)
// 100% DOM seguro vía dom-safe.js: cero innerHTML, cero estilos inline.
import { t, lang, intlLocale } from './i18n.js';
import { LANG_LABELS } from './detect.js';
import { copyCode, toast } from './actions.js';
import { createEl, formatDateLocalized } from './dom-safe.js';
import { setDisclosureOpen } from './disclosure.js';

const MANIFEST_URL = new URL('../../content/weekly-tips/manifest.json', import.meta.url);

function localizeTip(tip) {
  const tr = tip.i18n?.[lang] || tip.i18n?.en || tip.i18n?.es || {};
  return {
    ...tip,
    title: tr.title || tip.title,
    excerpt: tr.excerpt || tip.excerpt,
    category: tr.category || tip.category,
  };
}

export async function initWeeklyTips({ onLoadSnippet } = {}) {
  const filtersEl = document.getElementById('p12-tips-filters');
  const statusEl = document.getElementById('p12-tips-status');
  const bentoEl = document.getElementById('p12-tips-bento');
  const topListEl = document.getElementById('p12-tips-top-list');
  const countBadge = document.getElementById('cf-tips-count');
  const modal = document.getElementById('p12-tip-modal');

  if (!bentoEl || !topListEl) return;

  let tips = [];
  let activeFilter = 'all';
  let lastModalTrigger = null;
  let activeModalTip = null;

  function filtered() {
    if (activeFilter === 'all') return tips;
    if (activeFilter === 'sql-dax') return tips.filter((x) => x.language === 'sql' || x.language === 'dax');
    if (activeFilter === 'js-ts') return tips.filter((x) => x.language === 'javascript' || x.language === 'typescript');
    return tips.filter((x) => x.language === activeFilter);
  }

  function closeModal() {
    if (!modal) return;
    try {
      if (typeof modal.close === 'function' && modal.open) {
        modal.close();
      } else {
        modal.removeAttribute('open');
      }
    } catch {
      modal.removeAttribute('open');
    }
    lastModalTrigger?.focus?.();
  }

  function openModal(tip, trigger) {
    if (!modal || !tip) return;
    activeModalTip = tip;
    lastModalTrigger = trigger || document.activeElement || null;
    const loc = localizeTip(tip);
    const titleEl = document.getElementById('p12-tip-modal-title');
    const langEl = document.getElementById('p12-tip-modal-lang');
    const dateEl = document.getElementById('p12-tip-modal-date');
    const descEl = document.getElementById('p12-tip-modal-desc');
    const codeEl = document.getElementById('p12-tip-modal-code');
    const pageLink = document.getElementById('p12-tip-modal-link');

    if (titleEl) titleEl.textContent = loc.title;
    if (langEl) langEl.textContent = LANG_LABELS[tip.language] || tip.language.toUpperCase();
    if (dateEl) dateEl.textContent = formatDateLocalized(tip.published_at, intlLocale);
    if (descEl) descEl.textContent = loc.excerpt;
    if (codeEl) codeEl.textContent = tip.snippet || '';
    if (pageLink) pageLink.setAttribute('href', `tips/${tip.slug}/index.html`);

    try {
      if (typeof modal.showModal === 'function') {
        if (!modal.open) modal.showModal();
      } else {
        modal.setAttribute('open', '');
      }
    } catch {
      modal.setAttribute('open', '');
    }
  }

  function renderFilters() {
    if (!filtersEl) return;
    const defs = [
      ['all', t('tipsFilterAll')],
      ['python', 'Python'],
      ['js-ts', 'JS / TS'],
      ['sql-dax', 'SQL / DAX'],
      ['json', 'JSON'],
    ];
    filtersEl.replaceChildren(
      ...defs.map(([key, label]) => {
        const btn = createEl('button', {
          type: 'button',
          className: 'p12-pill',
          'aria-pressed': String(activeFilter === key),
          textContent: label,
        });
        btn.addEventListener('click', () => {
          activeFilter = key;
          setDisclosureOpen('cf-tips-panel', true);
          renderFilters();
          renderEditorial();
        });
        return btn;
      }),
    );
  }

  function buildActionRow(tip) {
    const tryBtn = createEl('button', {
      type: 'button',
      className: 'cf-btn cf-btn--primary cf-btn--small',
      textContent: t('tipsLoadEditor'),
    });
    tryBtn.addEventListener('click', () => {
      if (typeof onLoadSnippet === 'function') {
        onLoadSnippet({ lang: tip.language, code: tip.snippet });
      }
      toast(t('tipsLoaded'));
      document.getElementById('cf-workspace')?.scrollIntoView({ behavior: 'smooth' });
    });

    const quickBtn = createEl('button', {
      type: 'button',
      className: 'cf-btn cf-btn--small',
      'data-tip-quick': tip.slug,
      textContent: t('tipsReadQuick'),
    });
    quickBtn.addEventListener('click', () => openModal(tip, quickBtn));

    const pageLink = createEl('a', {
      className: 'cf-btn cf-btn--small',
      href: `tips/${tip.slug}/index.html`,
      textContent: t('tipsReadGuide'),
    });

    return createEl('div', { className: 'p12-card-actions' }, tryBtn, quickBtn, pageLink);
  }

  function renderEditorial() {
    const list = filtered();
    if (statusEl) statusEl.textContent = t('tipsStatusShowing', { n: list.length });
    if (countBadge) countBadge.textContent = String(tips.length);
    if (!list.length) return;

    const [leadRaw, ...rest] = list;
    const lead = localizeTip(leadRaw);
    const leadCode = createEl('pre', { className: 'p12-bento-code' }, createEl('code', { textContent: lead.snippet }));
    const leadCard = createEl(
      'article',
      { className: 'p12-bento-lead' },
      createEl(
        'div',
        {},
        createEl(
          'div',
          { className: 'p12-meta' },
          createEl('span', { className: 'cf-badge', textContent: LANG_LABELS[lead.language] || lead.language }),
          createEl('span', { textContent: lead.category }),
          createEl('time', { datetime: lead.published_at, textContent: formatDateLocalized(lead.published_at, intlLocale) }),
        ),
        createEl('h3', { className: 'p12-lead-title', textContent: lead.title }),
        createEl('p', { className: 'p12-excerpt', textContent: lead.excerpt }),
        leadCode,
      ),
      buildActionRow(leadRaw),
    );

    const stackCards = rest.slice(0, 2).map((itemRaw) => {
      const item = localizeTip(itemRaw);
      return createEl(
        'article',
        { className: 'p12-bento-subcard' },
        createEl(
          'div',
          {},
          createEl(
            'div',
            { className: 'p12-meta' },
            createEl('span', { className: 'cf-badge', textContent: LANG_LABELS[item.language] || item.language }),
            createEl('time', { datetime: item.published_at, textContent: formatDateLocalized(item.published_at, intlLocale) }),
          ),
          createEl('h3', { className: 'p12-sub-title', textContent: item.title }),
          createEl('p', { className: 'p12-excerpt', textContent: item.excerpt }),
        ),
        buildActionRow(itemRaw),
      );
    });

    bentoEl.replaceChildren(leadCard, createEl('div', { className: 'p12-bento-stack' }, ...stackCards));

    topListEl.replaceChildren(
      ...tips.slice(0, 5).map((itemRaw, idx) => {
        const item = localizeTip(itemRaw);
        const btn = createEl('button', {
          type: 'button',
          className: 'cf-btn cf-btn--small',
          textContent: t('tipsLoadEditor'),
        });
        btn.addEventListener('click', () => {
          if (typeof onLoadSnippet === 'function') {
            onLoadSnippet({ lang: itemRaw.language, code: itemRaw.snippet });
          }
          toast(t('tipsLoaded'));
          document.getElementById('cf-workspace')?.scrollIntoView({ behavior: 'smooth' });
        });
        return createEl(
          'li',
          { className: 'p12-insight-item' },
          createEl('span', { className: 'p12-insight-rank', 'aria-hidden': 'true', textContent: String(idx + 1) }),
          createEl(
            'div',
            { className: 'p12-insight-body' },
            createEl('span', { className: 'cf-badge cf-badge--neutral', textContent: LANG_LABELS[item.language] || item.language }),
            createEl(
              'h4',
              { className: 'p12-insight-title' },
              createEl('a', { href: `tips/${itemRaw.slug}/index.html`, textContent: item.title }),
            ),
          ),
          btn,
        );
      }),
    );
  }

  if (modal) {
    modal.querySelectorAll('[data-cf-close]').forEach((b) => b.addEventListener('click', closeModal));
    modal.addEventListener('cancel', (e) => {
      e.preventDefault();
      closeModal();
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.getElementById('p12-tip-modal-copy')?.addEventListener('click', () => {
      if (activeModalTip?.snippet) copyCode(activeModalTip.snippet);
    });
    document.getElementById('p12-tip-modal-load')?.addEventListener('click', () => {
      if (activeModalTip && typeof onLoadSnippet === 'function') {
        onLoadSnippet({ lang: activeModalTip.language, code: activeModalTip.snippet });
      }
      closeModal();
      toast(t('tipsLoaded'));
      document.getElementById('cf-workspace')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  try {
    const res = await fetch(MANIFEST_URL, { cache: 'no-cache' });
    if (res.ok) {
      const data = await res.json();
      tips = Array.isArray(data?.tips) ? data.tips : [];
      renderFilters();
      renderEditorial();
    }
  } catch {
    /* conserva el respaldo HTML estático */
  }

  document.addEventListener('cf:lang', () => {
    renderFilters();
    renderEditorial();
  });
}
