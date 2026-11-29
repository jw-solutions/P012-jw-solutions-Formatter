// Acciones rápidas: toast, copiar, descargar, copiar como Markdown (cero estilos inline).
import { LANG_EXT } from './detect.js';
import { t } from './i18n.js';

let toastTimer;
export function toast(msg, ms = 2200) {
  const el = document.getElementById('cf-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('cf-toast--show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('cf-toast--show'), ms);
}

export async function writeClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.className = 'cf-sr-only';
    (document.querySelector('dialog[open]') || document.body).appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    if (!ok) throw new Error('clipboard');
  }
}

export async function copyCode(code) {
  if (!code.trim()) return toast(t('noCode'));
  try {
    await writeClipboard(code);
    toast(t('copied'));
  } catch {
    toast(t('copyFail'));
  }
}

export function downloadText(text, name, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function downloadCode(code, lang) {
  if (!code.trim()) return toast(t('noCodeDl'));
  const name = `formatted.${LANG_EXT[lang] || 'txt'}`;
  downloadText(code, name);
  toast(t('downloaded', { name }));
}

export function toMarkdown(code, lang) {
  const longest = Math.max(2, ...(code.match(/`+/g) || []).map((s) => s.length));
  const fence = '`'.repeat(longest + 1);
  return `${fence}${lang || ''}\n${code.replace(/\n$/, '')}\n${fence}\n`;
}

export async function copyMarkdown(code, lang) {
  if (!code.trim()) return toast(t('noCode'));
  try {
    await writeClipboard(toMarkdown(code, lang));
    toast(t('mdCopied'));
  } catch {
    toast(t('copyFail'));
  }
}
