import { PALETTE, svg, stickered } from '../art.js';
import { startEasel, COLORS } from './easel.js';

// Volne kreslenie na prazdny papier; druha uroven je nocna obloha.
const PAPERS = [
  { paper: '#ffffff', color: 'red' },
  { paper: '#1a1f55', color: 'yellow' },
];

export default {
  id: 'drawing',
  name: 'Voľné kreslenie',
  color: PALETTE.blue,
  levels: PAPERS.length,
  icon: () => svg(stickered(`
    <rect x="10" y="14" width="72" height="74" rx="7" fill="#fff" stroke="${PALETTE.ink}" stroke-width="2.4"/>
    <g fill="none" stroke-width="6" stroke-linecap="round">
      <path d="M20 66 a26 26 0 0 1 52 0" stroke="${COLORS.red}"/>
      <path d="M27 66 a19 19 0 0 1 38 0" stroke="${COLORS.yellow}"/>
      <path d="M34 66 a12 12 0 0 1 24 0" stroke="${COLORS.sky}"/></g>
    <path d="M90 14 L70 52" stroke="${PALETTE.ink}" stroke-width="10" stroke-linecap="round"/>
    <path d="M90 14 L70 52" stroke="${PALETTE.orange}" stroke-width="6" stroke-linecap="round"/>
    <path d="M67 48 l9 5 q-1 12 -15 15 q3 -5 1 -10 q-1 -7 5 -10 Z" fill="${COLORS.sky}" stroke="${PALETTE.ink}" stroke-width="2" stroke-linejoin="round"/>`)),
  start: (stage, api) => startEasel(stage, api, { ...PAPERS[api.level], tool: 'brush' }),
};
