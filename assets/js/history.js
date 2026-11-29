// Historial local en navegador (últimos 10 fragmentos en localStorage).
const KEY = 'p12.formatter.history';
const MAX = 10;

export const utf8Length = (text) => new TextEncoder().encode(text).length;
export const countLines = (text) =>
  text === '' ? 0 : text.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n').length;

const newId = () =>
  globalThis.crypto?.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

function normalize(entry) {
  if (!entry || typeof entry.code !== 'string' || typeof entry.lang !== 'string') return null;
  return {
    id: typeof entry.id === 'string' ? entry.id : newId(),
    ts: Number.isFinite(entry.ts) ? entry.ts : Date.now(),
    lang: entry.lang,
    code: entry.code,
    bytes: utf8Length(entry.code),
    lines: countLines(entry.code),
  };
}

const save = (list) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* modo privado o cuota llena */
  }
  return list;
};

export function loadHistory() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(data) ? data.map(normalize).filter(Boolean).slice(0, MAX) : [];
  } catch {
    return [];
  }
}

export function pushHistory(code, lang) {
  if (!code.trim()) return loadHistory();
  const list = loadHistory().filter((e) => e.code !== code);
  list.unshift(normalize({ id: newId(), ts: Date.now(), lang, code }));
  return save(list.slice(0, MAX));
}

export function clearHistory() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignorar */
  }
  return [];
}
