// Editor CodeMirror 6 vía ESM/CDN (import map en index.html). Límite físico: 16 KB UTF-8.
import { EditorState, Compartment } from '@codemirror/state';
import {
  EditorView,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  drawSelection,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { indentOnInput, bracketMatching } from '@codemirror/language';
import { oneDark } from '@codemirror/theme-one-dark';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { sql } from '@codemirror/lang-sql';
import { json } from '@codemirror/lang-json';
import { java } from '@codemirror/lang-java';
import { php } from '@codemirror/lang-php';
import { yaml } from '@codemirror/lang-yaml';
import { t, MAX_CODE_BYTES } from './i18n.js';

const LANG_EXT = {
  python: () => python(),
  javascript: () => javascript(),
  typescript: () => javascript({ typescript: true }),
  sql: () => sql(),
  json: () => json(),
  java: () => java(),
  php: () => php(),
  yaml: () => yaml(),
  csharp: () => java(),
  dax: () => [],
};

const langCompartment = new Compartment();
let view = null;

export const languageExtension = (key) => (LANG_EXT[key] ? LANG_EXT[key]() : []);

function updateStats(state) {
  const stats = document.getElementById('cf-stats');
  if (!stats) return;
  const n = state.doc.lines;
  stats.textContent = n === 1 ? t('lineOne') : t('lines', { n });
}

export function initEditor(parent, initialDoc = '') {
  if (!parent) return null;
  view = new EditorView({
    parent,
    state: EditorState.create({
      doc: initialDoc,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        drawSelection(),
        indentOnInput(),
        bracketMatching(),
        EditorView.lineWrapping,
        EditorState.transactionFilter.of((tr) => {
          if (!tr.docChanged) return tr;
          if (new TextEncoder().encode(tr.newDoc.toString()).length <= MAX_CODE_BYTES) return tr;
          document.dispatchEvent(new CustomEvent('cf:too-big'));
          return [];
        }),
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
        oneDark,
        langCompartment.of([]),
        EditorView.updateListener.of((u) => {
          if (!u.docChanged) return;
          updateStats(u.state);
          document.dispatchEvent(new CustomEvent('cf:input'));
        }),
      ],
    }),
  });
  updateStats(view.state);
  document.addEventListener('cf:lang', () => view && updateStats(view.state));
  return view;
}

export const getCode = () => (view ? view.state.doc.toString() : '');

export function setCode(code) {
  if (!view) return;
  view.dispatch({
    changes: { from: 0, to: view.state.doc.length, insert: String(code ?? '') },
  });
}

export function setLanguage(key) {
  if (!view) return;
  view.dispatch({ effects: langCompartment.reconfigure(languageExtension(key)) });
}

export const getView = () => view;
