// Vista comparativa Antes/Después con @codemirror/merge (carga bajo demanda) + fallback DOM seguro.
let current = null;
let lastContainer = null;

function renderFallbackDiff(container, original, result) {
  container.replaceChildren();
  const wrap = document.createElement('div');
  wrap.className = 'cf-diff-fallback';

  const mkPane = (cls, text) => {
    const pre = document.createElement('pre');
    pre.className = `cf-diff-fallback__pane ${cls}`;
    const code = document.createElement('code');
    code.textContent = String(text ?? '');
    pre.append(code);
    return pre;
  };

  wrap.append(
    mkPane('cf-diff-fallback__pane--before', original),
    mkPane('cf-diff-fallback__pane--after', result),
  );
  container.append(wrap);
}

export async function showDiff(container, { original, result, lang }) {
  closeDiff();
  if (!container) return false;
  lastContainer = container;
  const before = String(original ?? '');
  const after = String(result ?? '');
  if (before === after) return false;

  container.replaceChildren();
  try {
    const [{ MergeView }, { EditorView, lineNumbers }, { EditorState }, { oneDark }, { languageExtension }] =
      await Promise.all([
        import('@codemirror/merge'),
        import('@codemirror/view'),
        import('@codemirror/state'),
        import('@codemirror/theme-one-dark'),
        import('./editor.js'),
      ]);
    const extensions = [
      lineNumbers(),
      oneDark,
      languageExtension(lang),
      EditorView.lineWrapping,
      EditorState.readOnly.of(true),
      EditorView.editable.of(false),
    ];
    current = new MergeView({
      parent: container,
      a: { doc: before, extensions },
      b: { doc: after, extensions },
      highlightChanges: true,
      gutter: true,
      collapseUnchanged: { margin: 3, minSize: 6 },
    });
  } catch {
    renderFallbackDiff(container, before, after);
  }
  return true;
}

export function closeDiff() {
  if (current) {
    current.destroy();
    current = null;
  }
  if (lastContainer) {
    lastContainer.replaceChildren();
    lastContainer = null;
  }
}
