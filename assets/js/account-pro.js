/**
 * Gestión de cuenta, sincronización con https://api.jw-solutions.com,
 * Trial de 7 días y pases prepago (30d / 90d / 365d) con degradación elegante.
 */
import { getJson, postJson } from './api-client.js';
import { cleanInput } from './dom-safe.js';
import { t } from './i18n.js';
import { toast } from './actions.js';

let activeUser = null;
let authMode = 'register';
let lastTrigger = null;

function syncAccountUI() {
  const accountBtn = document.getElementById('cf-btn-account');
  const logoutBtn = document.getElementById('cf-btn-logout');
  const badge = document.getElementById('cf-user-badge');
  const syncBanner = document.getElementById('cf-sync-banner');

  if (activeUser?.email) {
    if (badge) {
      badge.textContent = activeUser.email;
      badge.setAttribute('title', activeUser.email);
      badge.hidden = false;
    }
    if (accountBtn) accountBtn.hidden = true;
    if (logoutBtn) logoutBtn.hidden = false;
    if (syncBanner) syncBanner.textContent = t('syncCloudActive');
  } else {
    if (badge) {
      badge.textContent = '';
      badge.removeAttribute('title');
      badge.hidden = true;
    }
    if (accountBtn) accountBtn.hidden = false;
    if (logoutBtn) logoutBtn.hidden = true;
    if (syncBanner) syncBanner.textContent = t('syncLocalActive');
  }
}

export function initAccountPro() {
  const modal = document.getElementById('cf-auth-modal');
  const accountBtn = document.getElementById('cf-btn-account');
  const logoutBtn = document.getElementById('cf-btn-logout');
  const authForm = document.getElementById('cf-auth-form');
  const statusEl = document.getElementById('cf-auth-status');
  const submitBtn = document.getElementById('cf-auth-submit');

  function openAuth(trigger) {
    if (!modal) return;
    lastTrigger = trigger || accountBtn;
    if (statusEl) statusEl.textContent = '';
    if (!modal.open) modal.showModal();
  }

  function closeAuth() {
    if (modal?.open) modal.close();
    lastTrigger?.focus?.();
  }

  accountBtn?.addEventListener('click', () => openAuth(accountBtn));
  document.querySelectorAll('[data-cf-open-account]').forEach((btn) => {
    btn.addEventListener('click', () => openAuth(btn));
  });

  modal?.querySelectorAll('[data-cf-auth-close]').forEach((btn) => {
    btn.addEventListener('click', closeAuth);
  });
  modal?.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeAuth();
  });
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeAuth();
  });

  modal?.querySelectorAll('[data-cf-auth-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      authMode = tab.getAttribute('data-cf-auth-tab') || 'register';
      modal.querySelectorAll('[data-cf-auth-tab]').forEach((btn) => {
        btn.setAttribute('aria-selected', String(btn === tab));
      });
      if (submitBtn) {
        submitBtn.textContent = t(authMode === 'login' ? 'authSubmitLogin' : 'authSubmitRegister');
      }
    });
  });

  authForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(authForm);
    const email = cleanInput(fd.get('email'), 254).toLowerCase();
    const password = String(fd.get('password') || '');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 10) {
      if (statusEl) statusEl.textContent = t('authInvalid');
      return;
    }
    try {
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const res = await postJson(endpoint, { email, password });
      if (res.ok) {
        activeUser = res.data?.user || { email };
        try { localStorage.setItem('cf.has_session', '1'); } catch { /* ignorar */ }
        syncAccountUI();
        closeAuth();
        toast(t('authSuccess'));
      } else if (statusEl) {
        statusEl.textContent = t('authOffline');
      }
    } catch {
      if (statusEl) statusEl.textContent = t('authOffline');
    }
  });

  logoutBtn?.addEventListener('click', async () => {
    try {
      await postJson('/api/auth/logout', {});
    } catch {
      /* degradación elegante */
    }
    activeUser = null;
    try { localStorage.removeItem('cf.has_session'); } catch { /* ignorar */ }
    syncAccountUI();
    toast(t('logoutDone'));
  });

  document.querySelectorAll('[data-cf-pass]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!activeUser) {
        openAuth(btn);
      } else {
        toast(t('passSelected', { pass: btn.getAttribute('data-cf-pass') || '' }));
      }
    });
  });

  syncAccountUI();
  document.addEventListener('cf:lang', syncAccountUI);

  let hasSessionHint = false;
  try { hasSessionHint = localStorage.getItem('cf.has_session') === '1'; } catch { /* ignorar */ }

  if (hasSessionHint && typeof location !== 'undefined' && !['localhost', '127.0.0.1'].includes(location.hostname)) {
    getJson('/api/auth/me')
      .then((res) => {
        if (res.ok && res.data?.user?.email) {
          activeUser = res.data.user;
          syncAccountUI();
        }
      })
      .catch(() => {
        /* modo local sin red */
      });
  }
}
