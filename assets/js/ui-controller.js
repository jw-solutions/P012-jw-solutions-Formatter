// Controlador de capacidades basado en features.runtime.json (catálogo transparente Freemium -> Pro).
const RUNTIME_URL = new URL('features.runtime.json', document.baseURI);

let active = new Map([
  ['editor', 'free'],
  ['language_detect', 'free'],
  ['format_engines', 'free'],
  ['doc_templates', 'free'],
  ['quick_actions', 'free'],
  ['local_history', 'free'],
  ['diff_view', 'free'],
  ['json_docs', 'free'],
  ['extended_detail', 'pro'],
]);

export const isFeatureOn = (id) => active.has(id);
export const hasProCatalog = () => [...active.values()].some((tier) => tier === 'pro' || tier === 'pay');

async function load() {
  try {
    const res = await fetch(RUNTIME_URL, { cache: 'no-cache' });
    if (!res.ok) return;
    const data = await res.json();
    const list = Array.isArray(data?.features) ? data.features : [];
    if (list.length > 0) {
      active = new Map(list.filter((f) => f.active).map((f) => [f.id, f.tier]));
    }
    document.documentElement.dataset.cfMode = 'hybrid-static';
  } catch {
    document.documentElement.dataset.cfMode = 'hybrid-static';
  }
}

export const featuresReady = load();
