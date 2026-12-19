import { PALETTE, svg, stickered, starPath } from '../art.js';
import { startEasel, COLORS } from './easel.js';

// Omalovanky: kazda uroven je jeden obrazok. Plochy idu zdola nahor, plechovka
// vyfarbi tu najvrchnejsiu pod prstom. Novy obrazok = novy zaznam v PICTURES.

const circle = (x, y, r) => oval(x, y, r, r);
const oval = (x, y, rx, ry) => `M${x - rx} ${y} a${rx} ${ry} 0 1 0 ${rx * 2} 0 a${rx} ${ry} 0 1 0 ${-rx * 2} 0 Z`;
const star = (x, y, r) => starPath(x, y, r, r * 0.46);
const BG = 'M0 0 H100 V100 H0 Z';

const INK = PALETTE.ink;
const eye = (x, y, r = 2.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="#fff"/>`;
const curve = (d, w = 1.5) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>`;

export const PICTURES = [
  { name: 'raketa',
    regions: [BG,
      star(15, 20, 10), star(86, 28, 9),
      'M42 74 q-9 13 8 23 q17 -10 8 -23 Z',
      'M34 50 L17 70 q-3 8 2 8 l16 -4 Z',
      'M66 50 L83 70 q3 8 -2 8 l-16 -4 Z',
      'M50 5 Q68 22 68 48 q0 17 -4 29 h-28 q-4 -12 -4 -29 Q32 22 50 5 Z',
      'M50 5 Q60.1 14.6 64.6 27 Q50 33 35.4 27 Q39.9 14.6 50 5 Z',
      'M32.8 62 H67.2 L65.9 70 H34.1 Z',
      circle(50, 45, 10)],
    lines: eye(46.5, 44, 1.8) + eye(53.5, 44, 1.8) + curve('M46.5 48.5 q3.5 3 7 0', 1.2) },
  { name: 'ryba',
    regions: [BG,
      'M0 90 q25 -8 50 0 t50 0 V100 H0 Z',
      circle(12, 26, 5.5), circle(21, 12, 4.5),
      'M74 50 L95 32 q-5 18 0 36 Z',
      'M36 32 q14 -22 30 -5 l-4 10 Z',
      'M44 68 q6 18 20 13 l-4 -17 Z',
      oval(46, 50, 34, 23),
      'M30 29.7 A34 23 0 0 0 30 70.3 Q40 50 30 29.7 Z',
      'M46 27 A34 23 0 0 1 54 27.65 Q62 50 54 72.35 A34 23 0 0 1 46 73 Q54 50 46 27 Z',
      'M62 29.7 A34 23 0 0 1 69 33.06 Q75 50 69 66.94 A34 23 0 0 1 62 70.3 Q69 50 62 29.7 Z'],
    lines: eye(24, 45, 3) + curve('M15.5 56 q5 4 10 0') },
  { name: 'macka',
    regions: [BG,
      circle(14, 85, 10),
      'M66 86 q26 4 24 -24 q-1 -8 -7 -5 q-4 3 -1 9 q2 9 -13 8 Z',
      'M50 48 q24 4 24 32 q0 14 -10 14 h-28 q-10 0 -10 -14 q0 -28 24 -32 Z',
      oval(50, 78, 12, 13),
      oval(38, 93, 8.5, 5), oval(62, 93, 8.5, 5),
      'M25 32 L25 5 L46 17 Z', 'M75 32 L75 5 L54 17 Z',
      oval(50, 34, 27, 22),
      'M50 59 L37 52 V67 Z', 'M50 59 L63 52 V67 Z'],
    lines: eye(39, 31, 3.2) + eye(61, 31, 3.2) + `<path d="M47 39 h6 l-3 3.4 Z" fill="${INK}"/>`
      + curve('M50 42 q-1 4.5 -6 3.5 M50 42 q1 4.5 6 3.5') + curve('M32 39 l-13 -3 M32 42.5 l-13 2 M68 39 l13 -3 M68 42.5 l13 2', 1)
      + curve('M6.5 81 q7 2 14 10 M10 94 q2 -8 12 -13', 1) },
  { name: 'motyl',
    regions: [BG,
      'M50 42 C40 8 6 6 8 32 C9 50 34 54 50 50 Z', 'M50 42 C60 8 94 6 92 32 C91 50 66 54 50 50 Z',
      'M50 50 C30 50 14 62 20 78 C27 94 46 84 50 62 Z', 'M50 50 C70 50 86 62 80 78 C73 94 54 84 50 62 Z',
      circle(26, 31, 8.5), circle(74, 31, 8.5), circle(32, 70, 7), circle(68, 70, 7),
      oval(50, 56, 5, 21), circle(50, 31, 8)],
    lines: curve('M47 23.5 q-2 -11 -9 -12 M53 23.5 q2 -11 9 -12') + `<circle cx="38" cy="11.5" r="2" fill="${INK}"/><circle cx="62" cy="11.5" r="2" fill="${INK}"/>`
      + eye(47, 30, 1.5) + eye(53, 30, 1.5) + curve('M47 34 q3 2.5 6 0', 1.1) },
  { name: 'ufo',
    regions: [BG,
      star(14, 20, 9), circle(87, 18, 8),
      'M34 60 L20 96 H80 L66 60 Z',
      'M27 52 q0 -36 23 -36 q23 0 23 36 Z',
      oval(50, 35, 12, 13),
      oval(50, 56, 41, 12.5),
      circle(22, 56, 4.5), circle(40, 60, 4.5), circle(60, 60, 4.5), circle(78, 56, 4.5)],
    lines: eye(45, 32, 2.4) + eye(55, 32, 2.4) + curve('M46 38 q4 3 8 0', 1.3) },
  { name: 'domcek',
    regions: [BG,
      'M0 78 q50 -10 100 0 V100 H0 Z',
      circle(84, 16, 10),
      'M12 26 q-8 0 -8 -7 q0 -7 8 -6 q3 -8 11 -6 q8 1 8 8 q7 0 7 6 q0 5 -7 5 Z',
      'M80 56 h7 v28 h-7 Z', circle(83.5, 48, 13),
      'M54 24 h8 v20 h-8 Z',
      'M21 48 H67 V87 H21 Z', 'M13 51 L44 22 L75 51 Z',
      'M38 87 V70 q0 -6 6 -6 q6 0 6 6 V87 Z',
      'M25 57 h10 v10 h-10 Z', 'M53 57 h10 v10 h-10 Z'],
    lines: curve('M30 57 v10 M25 62 h10 M58 57 v10 M53 62 h10', 1) + `<circle cx="47.3" cy="77" r="1" fill="${INK}"/>` },
];

export default {
  id: 'coloring',
  name: 'Omaľovánky',
  color: PALETTE.pink,
  levels: PICTURES.length,
  // motyl napoly vyfarbeny
  icon: () => {
    const fills = ['', COLORS.orange, '#fff', COLORS.violet, '#fff', COLORS.yellow, '#fff', COLORS.sky, '#fff', COLORS.brown, COLORS.yellow];
    const { regions, lines } = PICTURES[3];
    return svg(stickered(regions.slice(1).map((d, i) =>
      `<path d="${d}" fill="${fills[i + 1]}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`).join('') + lines));
  },
  start: (stage, api) => startEasel(stage, api, { picture: PICTURES[api.level], tool: 'bucket' }),
};
