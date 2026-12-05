/**
 * Utilidades centralizadas y seguras de construcción DOM para JW Code Formatter.
 * Política estricta: 0 innerHTML, 0 estilos inline, validación de protocolos y límite UTF-8.
 */

const SAFE_PROTOCOLS = new Set(['https:', 'http:']);
const SVG_NS = 'http://www.w3.org/2000/svg';
const TEXT_ENCODER = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;

export function createEl(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'className') {
      node.className = String(value);
    } else if (key === 'textContent') {
      node.textContent = String(value);
    } else if (key === 'style') {
      continue;
    } else if (value === true) {
      node.setAttribute(key, '');
    } else {
      node.setAttribute(key, String(value));
    }
  }
  for (const child of children) {
    if (child === null || child === undefined) continue;
    if (typeof child === 'string') {
      node.appendChild(document.createTextNode(child));
    } else {
      node.appendChild(child);
    }
  }
  return node;
}

export const el = createEl;

export function createSvgEl(tag, attrs = {}, ...children) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'textContent') {
      node.textContent = String(value);
    } else if (key === 'style') {
      continue;
    } else {
      node.setAttribute(key, String(value));
    }
  }
  for (const child of children) {
    if (child === null || child === undefined) continue;
    if (typeof child === 'string') {
      node.appendChild(document.createTextNode(child));
    } else {
      node.appendChild(child);
    }
  }
  return node;
}

export function clearNode(container) {
  while (container && container.firstChild) {
    container.removeChild(container.firstChild);
  }
}

export function safeUrl(rawUrl) {
  const value = String(rawUrl || '').trim();
  if (!value) return '#';
  if (value.startsWith('#') || value.startsWith('/') || /^[a-zA-Z0-9._-]+\//.test(value)) {
    return value;
  }
  try {
    const parsed = new URL(value, typeof window !== 'undefined' ? window.location.origin : 'https://formatter.jw-solutions.com');
    if (SAFE_PROTOCOLS.has(parsed.protocol)) {
      return parsed.href;
    }
  } catch {
    return '#';
  }
  return '#';
}

export function cleanInput(raw, maxLen = 280) {
  return String(raw || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function utf8ByteLength(str) {
  const text = String(str || '');
  if (TEXT_ENCODER) return TEXT_ENCODER.encode(text).length;
  return unescape(encodeURIComponent(text)).length;
}

export function truncateUtf8Bytes(raw, maxBytes = 16384) {
  const text = String(raw || '');
  if (utf8ByteLength(text) <= maxBytes) return { value: text, truncated: false };
  let low = 0;
  let high = text.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (utf8ByteLength(text.slice(0, mid)) <= maxBytes) low = mid;
    else high = mid - 1;
  }
  return { value: text.slice(0, low), truncated: true };
}

export function loadStoredSet(storageKey) {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

export function saveStoredSet(storageKey, set) {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify([...set]));
  } catch {
    /* almacenamiento bloqueado */
  }
}

export function formatDateLocalized(isoDate, locale = 'es') {
  const raw = String(isoDate || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  try {
    return new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(`${raw}T00:00:00Z`));
  } catch {
    return raw;
  }
}
