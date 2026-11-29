// Controlador de UI basado en features.runtime.json.
//  - [data-cf-feature="id"] -> se elimina si la función no está activa.
//  - [data-cf-commercial]   -> se elimina si NO hay ninguna función activa de tier "pay".
// En modo seguro (sin inventario legible o todo gratuito) se ocultan/eliminan elementos comerciales.
const RUNTIME_URL = new URL('features.runtime.json', document.baseURI);

let active = new Map(); // id -> tier

export const isFeatureOn = (id) => active.has(id);
export const hasCommercialFeatures = () => [...active.values()].includes('pay');

function applyUI() {
  const hasPay = hasCommercialFeatures();
  document.querySelectorAll('[data-cf-feature]').forEach((el) => {
    if (!active.has(el.dataset.cfFeature)) el.remove();
  });
  if (!hasPay) {
    document.querySelectorAll('[data-cf-commercial]').forEach((el) => el.remove());
  }
  document.documentElement.dataset.cfMode = hasPay ? 'full' : 'public-free';
}

async function load() {
  try {
    const res = await fetch(RUNTIME_URL, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const list = Array.isArray(data?.features) ? data.features : [];
    active = new Map(list.filter((f) => f.active).map((f) => [f.id, f.tier]));
    applyUI();
  } catch {
    // Fallback seguro: solo funciones free esenciales, cero elementos comerciales
    active = new Map([
      ['editor', 'free'],
      ['language_detect', 'free'],
      ['format_engines', 'free'],
      ['doc_templates', 'free'],
      ['quick_actions', 'free'],
      ['local_history', 'free'],
      ['diff_view', 'free'],
      ['json_docs', 'free'],
    ]);
    applyUI();
  }
}

export const featuresReady = load();
