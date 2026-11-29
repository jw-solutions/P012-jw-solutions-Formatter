// Módulo comercial tier "pay" — Excluido automáticamente de dist-public/ cuando solo hay funciones free.
export function initProPanel() {
  const proCta = document.getElementById('cf-pro-cta');
  if (!proCta) return;
  proCta.dataset.proReady = '1';
}
