/**
 * Controlador reutilizable de divulgación progresiva (Progressive Disclosure · WCAG 2.2 AA).
 * - Bloques secundarios inician colapsados (aria-expanded="false" y panel hidden).
 * - Auto-apertura al navegar por #hash o activar filtros de categoría/lenguaje.
 * - Re-traduce etiquetas al cambiar idioma (evento cf:lang).
 */
import { t } from './i18n.js';

function syncToggleUI(btn, isOpen) {
  const panelId = btn.getAttribute('aria-controls');
  const panel = panelId ? document.getElementById(panelId) : null;
  btn.setAttribute('aria-expanded', String(isOpen));
  btn.classList.toggle('is-open', isOpen);
  if (panel) {
    panel.hidden = !isOpen;
    panel.classList.toggle('is-open', isOpen);
  }
  const labelNode = btn.querySelector('.cf-disclosure-label');
  const key = isOpen
    ? btn.getAttribute('data-i18n-collapse')
    : btn.getAttribute('data-i18n-expand');
  if (labelNode && key) {
    labelNode.textContent = t(key);
  }
}

export function setDisclosureOpen(panelId, isOpen, { focus = false } = {}) {
  if (!panelId) return false;
  const btn = document.querySelector(`[data-disclosure-toggle][aria-controls="${panelId}"]`);
  if (!btn) return false;
  syncToggleUI(btn, Boolean(isOpen));
  if (focus) btn.focus();
  return true;
}

export function openDisclosureForHash(rawHash = window.location.hash) {
  const id = String(rawHash || '').replace(/^#/, '').trim();
  if (!id) return false;
  const target = document.getElementById(id);
  if (!target) return false;

  const directBtn = document.querySelector(`[data-disclosure-toggle][aria-controls="${id}"]`);
  if (directBtn) {
    syncToggleUI(directBtn, true);
    directBtn.focus({ preventScroll: true });
    return true;
  }

  const nestedBtns = [...target.querySelectorAll('[data-disclosure-toggle]')];
  if (nestedBtns.length > 0) {
    nestedBtns.forEach((btn) => syncToggleUI(btn, true));
    const heading = target.querySelector('h1, h2, h3');
    if (heading) {
      if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
    return true;
  }
  return false;
}

export function initDisclosures(root = document) {
  const toggles = [...root.querySelectorAll('[data-disclosure-toggle]')];
  for (const btn of toggles) {
    if (btn.dataset.disclosureBound === '1') {
      syncToggleUI(btn, btn.getAttribute('aria-expanded') === 'true');
      continue;
    }
    btn.dataset.disclosureBound = '1';
    const initialOpen = btn.getAttribute('aria-expanded') === 'true';
    syncToggleUI(btn, initialOpen);
    btn.addEventListener('click', () => {
      const nextOpen = btn.getAttribute('aria-expanded') !== 'true';
      syncToggleUI(btn, nextOpen);
    });
  }

  if (!document.documentElement.dataset.disclosureGlobalBound) {
    document.documentElement.dataset.disclosureGlobalBound = '1';
    document.addEventListener('cf:lang', () => {
      document.querySelectorAll('[data-disclosure-toggle]').forEach((btn) => {
        syncToggleUI(btn, btn.getAttribute('aria-expanded') === 'true');
      });
    });
    window.addEventListener('hashchange', () => {
      openDisclosureForHash(window.location.hash);
    });
  }

  if (window.location.hash) {
    openDisclosureForHash(window.location.hash);
  }
}
