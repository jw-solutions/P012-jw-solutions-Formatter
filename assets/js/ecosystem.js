/**
 * Franja de ecosistema unificada "+ jw-solutions" (1x4).
 * Construida 100% vía createEl / createSvgEl (document.createElementNS).
 * RateCents activo con enlace a https://ratecents.jw-solutions.com/ e isotipo ¢ ·.
 */
import { createEl, createSvgEl, clearNode, safeUrl } from './dom-safe.js';
import { t } from './i18n.js';

const ECO_SITES = [
  {
    id: 'hub',
    name: 'JW Solutions',
    url: 'https://jw-solutions.com/',
    icon: 'hub',
    tagKey: 'ecoTagHub',
    tipKey: 'ecoTipHub',
    current: false,
    provisional: false,
  },
  {
    id: 'academy',
    name: 'CodeLabStudio',
    url: 'https://codelab.jw-solutions.com/',
    icon: 'academy',
    tagKey: 'ecoTagAcademy',
    tipKey: 'ecoTipAcademy',
    current: false,
    provisional: false,
  },
  {
    id: 'formatter',
    name: 'JW Code Formatter',
    url: 'https://formatter.jw-solutions.com/',
    icon: 'formatter',
    tagKey: 'ecoTagTool',
    tipKey: 'ecoTipTool',
    current: true,
    provisional: false,
  },
  {
    id: 'calculator',
    name: 'RateCents',
    url: 'https://ratecents.jw-solutions.com/',
    icon: 'calculator',
    tagKey: 'ecoTagCalc',
    tipKey: 'ecoTipCalc',
    current: false,
    provisional: false,
  },
];

function createEcoIcon(iconKey) {
  if (iconKey === 'formatter') {
    return createSvgEl(
      'svg',
      {
        class: 'eco-logo',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.6',
        'aria-hidden': 'true',
      },
      createSvgEl('rect', { x: '2', y: '2', width: '20', height: '20', rx: '5' }),
      createSvgEl('path', { d: 'M8 6.5 C6.7 6.5 6.3 7.3 6.3 8.6 V10.5 C6.3 11.4 5.7 11.8 5 12 C5.7 12.2 6.3 12.6 6.3 13.5 V15.4 C6.3 16.7 6.7 17.5 8 17.5', 'stroke-linecap': 'round' }),
      createSvgEl('path', { d: 'M16 6.5 C17.3 6.5 17.7 7.3 17.7 8.6 V10.5 C17.7 11.4 18.3 11.8 19 12 C18.3 12.2 17.7 12.6 17.7 13.5 V15.4 C17.7 16.7 17.3 17.5 16 17.5', 'stroke-linecap': 'round' }),
      createSvgEl('text', {
        x: '12',
        y: '12.4',
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        fill: 'currentColor',
        stroke: 'none',
        'font-family': 'system-ui, sans-serif',
        'font-size': '6.4',
        'font-weight': '800',
        textContent: 'CF',
      }),
    );
  }

  const shapes = {
    hub: [
      ['polygon', { points: '12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2' }],
      ['line', { x1: '12', y1: '22', x2: '12', y2: '15.5' }],
      ['polyline', { points: '22 8.5 12 15.5 2 8.5' }],
    ],
    academy: [
      ['rect', { x: '3', y: '4', width: '18', height: '14', rx: '2' }],
      ['polyline', { points: '9 9 6 11 9 13' }],
      ['polyline', { points: '15 9 18 11 15 13' }],
      ['line', { x1: '8', y1: '21', x2: '16', y2: '21' }],
    ],
    calculator: [
      ['rect', { x: '3', y: '3', width: '18', height: '18', rx: '4' }],
      ['path', { d: 'M11.5 6.8v10.4M14 9.6a3 3 0 1 0 0 4.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }],
      ['circle', { cx: '16.8', cy: '12', r: '1.1', fill: 'currentColor', stroke: 'none' }],
    ],
  }[iconKey] || [];

  return createSvgEl(
    'svg',
    {
      class: 'eco-logo',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'aria-hidden': 'true',
    },
    ...shapes.map(([tag, attrs]) => createSvgEl(tag, attrs)),
  );
}

export function initEcosystem() {
  const stripEl = document.getElementById('ecosystem-strip');
  if (!stripEl) return;

  const homeHref = safeUrl(stripEl.getAttribute('data-home-href') || '#cf-main');

  function render() {
    clearNode(stripEl);
    for (const site of ECO_SITES) {
      const tipId = `eco-tip-${site.id}`;
      const leftGroup = createEl(
        'span',
        { className: 'eco-left' },
        createEcoIcon(site.icon),
        createEl('span', { className: 'eco-name', textContent: site.name }),
      );
      const tagBadge = createEl('span', { className: 'eco-tag', textContent: t(site.tagKey) });

      let cardNode;
      if (site.provisional) {
        cardNode = createEl(
          'div',
          {
            id: `eco-card-${site.id}`,
            className: 'eco-link eco-link--provisional',
            tabindex: '0',
            'aria-describedby': tipId,
          },
          leftGroup,
          tagBadge,
        );
      } else if (site.current) {
        cardNode = createEl(
          'a',
          {
            id: `eco-link-${site.id}`,
            className: 'eco-link',
            href: homeHref,
            'aria-current': 'page',
            'aria-describedby': tipId,
          },
          leftGroup,
          tagBadge,
        );
      } else {
        cardNode = createEl(
          'a',
          {
            id: `eco-link-${site.id}`,
            className: 'eco-link',
            href: safeUrl(site.url),
            target: '_blank',
            rel: 'noopener noreferrer',
            'aria-describedby': tipId,
          },
          leftGroup,
          tagBadge,
          createEl('span', { className: 'sr-only', textContent: ` ${t('opensNewTab')}` }),
        );
      }

      const item = createEl(
        'div',
        { className: site.current ? 'eco-item is-current' : 'eco-item' },
        cardNode,
        createEl('div', {
          className: 'eco-tooltip',
          id: tipId,
          role: 'tooltip',
          textContent: t(site.tipKey),
        }),
      );
      stripEl.appendChild(item);
    }
  }

  render();
  document.addEventListener('cf:lang', render);
}
