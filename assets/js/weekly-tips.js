// Vitrina Editorial "Weekly Tips" — Clon arquitectónico de P001 (Bento 60/40 + Top 5 + Sticky Newsletter)
// 100% DOM seguro: cero innerHTML, cero estilos inline.
import { t, lang, intlLocale } from './i18n.js';
import { LANG_LABELS } from './detect.js';
import { toast } from './actions.js';

const MANIFEST_URL = new URL('../../content/weekly-tips/manifest.json', import.meta.url);

const el = (tag, props = {}, ...children) => {
  const node = document.createElement(tag);
  Object.entries(props).forEach(([k, v]) => {
    if (k === 'className') node.className = v;
    else if (k === 'textContent') node.textContent = v;
    else if (v !== undefined && v !== null) node.setAttribute(k, String(v));
  });
  node.append(...children);
  return node;
};

function fmtDate(iso) {
  try {
    return new Intl.DateTimeFormat(intlLocale, { dateStyle: 'medium', timeZone: 'UTC' }).format(
      new Date(`${iso}T00:00:00Z`),
    );
  } catch {
    return iso;
  }
}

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
  const modal = document.getElementById('p12-tip-modal');
  const nlForm = document.getElementById('p12-nl-form');

  if (!bentoEl || !topListEl) return;

  let tips = [];
  let activeFilter = 'all';

  function filtered() {
    if (activeFilter === 'all') return tips;
    if (activeFilter === 'sql-dax') return tips.filter((x) => x.language === 'sql' || x.language === 'dax');
    if (activeFilter === 'js-ts') return tips.filter((x) => x.language === 'javascript' || x.language === 'typescript');
    return tips.filter((x) => x.language === activeFilter);
  }

  function openModal(tip) {
    if (!modal) return;
    const loc = localizeTip(tip);
    const titleEl = document.getElementById('p12-tip-modal-title');
    const langEl = document.getElementById('p12-tip-modal-lang');
    const dateEl = document.getElementById('p12-tip-modal-date');
    const descEl = document.getElementById('p12-tip-modal-desc');
    const codeEl = document.getElementById('p12-tip-modal-code');
    const loadBtn = document.getElementById('p12-tip-modal-load');

    if (titleEl) titleEl.textContent = loc.title;
    if (langEl) langEl.textContent = LANG_LABELS[tip.language] || tip.language.toUpperCase();
    if (dateEl) dateEl.textContent = fmtDate(tip.published_at);
    if (descEl) descEl.textContent = loc.excerpt;
    if (codeEl) codeEl.textContent = tip.snippet || '';
    if (loadBtn) {
      loadBtn.onclick = () => {
        if (typeof onLoadSnippet === 'function') {
          onLoadSnippet({ lang: tip.language, code: tip.snippet });
        }
        modal.close();
        toast(t('tipsLoaded'));
        document.getElementById('cf-workspace')?.scrollIntoView({ behavior: 'smooth' });
      };
    }
    if (!modal.open) modal.showModal();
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
        const btn = el('button', {
          type: 'button',
          className: 'p12-pill',
          'aria-pressed': String(activeFilter === key),
          textContent: label,
        });
        btn.addEventListener('click', () => {
          activeFilter = key;
          renderFilters();
          renderEditorial();
        });
        return btn;
      }),
    );
  }

  function buildActionRow(tip) {
    const quickBtn = el('button', {
      type: 'button',
      className: 'cf-btn cf-btn--small',
      textContent: t('tipsReadQuick'),
    });
    quickBtn.addEventListener('click', () => openModal(tip));

    const tryBtn = el('button', {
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

    return el('div', { className: 'p12-card-actions' }, tryBtn, quickBtn);
  }

  function renderEditorial() {
    const list = filtered();
    if (statusEl) statusEl.textContent = t('tipsStatusShowing', { n: list.length });
    if (!list.length) return;

    const [leadRaw, ...rest] = list;
    const lead = localizeTip(leadRaw);
    const leadCode = el('pre', { className: 'p12-bento-code' }, el('code', { textContent: lead.snippet }));
    const leadCard = el(
      'article',
      { className: 'p12-bento-lead' },
      el(
        'div',
        {},
        el(
          'div',
          { className: 'p12-meta' },
          el('span', { className: 'cf-badge', textContent: LANG_LABELS[lead.language] || lead.language }),
          el('span', { textContent: lead.category }),
          el('time', { datetime: lead.published_at, textContent: fmtDate(lead.published_at) }),
        ),
        el('h3', { className: 'p12-lead-title', textContent: lead.title }),
        el('p', { className: 'p12-excerpt', textContent: lead.excerpt }),
        leadCode,
      ),
      buildActionRow(leadRaw),
    );

    const stackCards = rest.slice(0, 2).map((itemRaw) => {
      const item = localizeTip(itemRaw);
      return el(
        'article',
        { className: 'p12-bento-subcard' },
        el(
          'div',
          {},
          el(
            'div',
            { className: 'p12-meta' },
            el('span', { className: 'cf-badge', textContent: LANG_LABELS[item.language] || item.language }),
            el('time', { datetime: item.published_at, textContent: fmtDate(item.published_at) }),
          ),
          el('h3', { className: 'p12-sub-title', textContent: item.title }),
          el('p', { className: 'p12-excerpt', textContent: item.excerpt }),
        ),
        buildActionRow(itemRaw),
      );
    });

    bentoEl.replaceChildren(leadCard, el('div', { className: 'p12-bento-stack' }, ...stackCards));

    // Top 5 Insights/Tips
    topListEl.replaceChildren(
      ...tips.slice(0, 5).map((itemRaw, idx) => {
        const item = localizeTip(itemRaw);
        const btn = el('button', {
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
        return el(
          'li',
          { className: 'p12-insight-item' },
          el('span', { className: 'p12-insight-rank', 'aria-hidden': 'true', textContent: String(idx + 1) }),
          el(
            'div',
            {},
            el('span', { className: 'cf-badge cf-badge--neutral', textContent: LANG_LABELS[item.language] || item.language }),
            el('h4', { className: 'p12-insight-title', textContent: item.title }),
          ),
          btn,
        );
      }),
    );
  }

  if (modal) {
    modal.querySelectorAll('[data-cf-close]').forEach((b) => b.addEventListener('click', () => modal.close()));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.close();
    });
  }

  if (nlForm) {
    nlForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('p12-nl-email');
      const statusOut = document.getElementById('p12-nl-status');
      const hp = nlForm.querySelector('input[name="_gotcha"]');
      if (hp && hp.value) return;
      const email = String(emailInput?.value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (statusOut) statusOut.textContent = t('nlInvalid');
        return;
      }
      const endpoint = document.querySelector('meta[name="cf-newsletter-endpoint"]')?.content || '';
      if (!endpoint || location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
        if (statusOut) statusOut.textContent = t('nlOffline');
        nlForm.reset();
        return;
      }
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, channel: 'p012-formatter', lang }),
        });
        if (statusOut) statusOut.textContent = res.ok ? t('nlOk') : t('nlOffline');
        if (res.ok) nlForm.reset();
      } catch {
        if (statusOut) statusOut.textContent = t('nlOffline');
      }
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
