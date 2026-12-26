// Vlastna vesmirna grafika. Kazdy tvar kresli do viewBoxu 0 0 100 100.
// Vracia iba vnutorne markup, obal <svg> doplna svg() - ten zaroven
// dogeneruje pouzite gradienty a filtre, takze tvary si o ne nemusia riesit.

export const PALETTE = {
  orange: '#ff6b3d',
  yellow: '#ffcf3f',
  mint: '#5fdcc0',
  blue: '#4bb8f0',
  violet: '#a175e6',
  pink: '#ff86b8',
  cream: '#fff3dd',
  ink: '#2a2258',
};

/* ---------- praca s farbou ---------- */
const rgb = (c) => {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const hex = ([r, g, b]) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));

const lighten = (c, t = 0.35) => mix(c, '#ffffff', t);
const darken = (c, t = 0.28) => mix(c, '#1b1440', t);
// obrysova farba drzi odtien tvaru - kresba potom nevyzera vystrihnuta z jednej sablony
export const ink = (c) => mix(c, '#241c52', 0.72);

const fill = (c) => `url(#g${c.slice(1)})`;
const S = (c, w = 2.6) => `stroke="${ink(c)}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

/* ---------- opakujuce sa detaily ---------- */
function eyes(cx, cy, r = 8, opt = {}) {
  const { look = 0, lid = 0, lash = false } = opt;
  const one = (x) => `
    <ellipse cx="${x}" cy="${cy}" rx="${r}" ry="${r * 1.06}" fill="#ffffff" stroke="#2a2258" stroke-width="1.8"/>
    <circle cx="${x + look}" cy="${cy + r * 0.12}" r="${r * 0.46}" fill="#2a2258"/>
    <circle cx="${x + look - r * 0.22}" cy="${cy - r * 0.26}" r="${r * 0.19}" fill="#ffffff"/>
    <circle cx="${x + look + r * 0.2}" cy="${cy + r * 0.3}" r="${r * 0.1}" fill="#ffffff" opacity=".8"/>
    ${lid ? `<path d="M${x - r} ${cy - r * 0.55} a${r} ${r} 0 0 1 ${r * 2} 0 Z" fill="#2a2258" opacity=".9"/>` : ''}
    ${lash ? `<path d="M${x - r * 0.9} ${cy - r * 0.8} l-${r * 0.5} -${r * 0.45}" stroke="#2a2258" stroke-width="1.6" stroke-linecap="round" fill="none"/>` : ''}`;
  return one(cx - r * 1.15) + one(cx + r * 1.15);
}

const smile = (cx, cy, w = 12, deep = 0.85) =>
  `<path d="M${cx - w} ${cy} q${w} ${w * deep} ${w * 2} 0" fill="none" stroke="#2a2258" stroke-width="2.4" stroke-linecap="round"/>`;

const openSmile = (cx, cy, w = 11) => `
  <path d="M${cx - w} ${cy} q${w} ${w * 1.25} ${w * 2} 0 q-${w} ${w * 0.35} -${w * 2} 0 Z" fill="#7b2a4d" stroke="#2a2258" stroke-width="2" stroke-linejoin="round"/>
  <path d="M${cx - w * 0.4} ${cy + w * 0.62} q${w * 0.4} ${w * 0.4} ${w * 0.8} 0 q-${w * 0.4} -${w * 0.2} -${w * 0.8} 0 Z" fill="#ff8fae"/>`;

const blush = (cx, cy, dx = 22, r = 5) => `
  <ellipse cx="${cx - dx}" cy="${cy}" rx="${r}" ry="${r * 0.7}" fill="#ff7a9c" opacity=".45"/>
  <ellipse cx="${cx + dx}" cy="${cy}" rx="${r}" ry="${r * 0.7}" fill="#ff7a9c" opacity=".45"/>`;

// lesk - jeden mekky pruh cez horny okraj tela
const gloss = (d, o = 0.3) => `<path d="${d}" fill="#ffffff" opacity="${o}"/>`;

const sparkle = (x, y, r, o = 0.9) =>
  `<path d="M${x} ${y - r} q${r * 0.22} ${r * 0.78} ${r} ${r} q-${r * 0.78} ${r * 0.22} -${r} ${r} q-${r * 0.22} -${r * 0.78} -${r} -${r} q${r * 0.78} -${r * 0.22} ${r} -${r} Z" fill="#fff3dd" opacity="${o}"/>`;


// 5-cipa hviezda so zaoblenymi rohmi - rovny mnohouholnik vyzera ostro a strojovo
export function starPath(cx, cy, R, r, tips = 5, round = 0.38) {
  const v = [];
  for (let i = 0; i < tips * 2; i++) {
    const a = (-90 + (180 / tips) * i) * Math.PI / 180;
    const rad = i % 2 ? r : R;
    v.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]);
  }
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  let d = '';
  for (let i = 0; i < v.length; i++) {
    const prev = v[(i - 1 + v.length) % v.length];
    const next = v[(i + 1) % v.length];
    const t = i % 2 ? round * 1.15 : round;
    const inP = lerp(v[i], prev, t);
    const outP = lerp(v[i], next, t);
    d += `${i === 0 ? 'M' : 'L'}${inP[0].toFixed(2)} ${inP[1].toFixed(2)} Q${v[i][0].toFixed(2)} ${v[i][1].toFixed(2)} ${outP[0].toFixed(2)} ${outP[1].toFixed(2)} `;
  }
  return d + 'Z';
}

/* ---------- postavicky ---------- */
export const SHAPES = {
  raketa: (c = PALETTE.mint) => `
    <g filter="url(#soft)">
      <path d="M43 76 q-9 14 -1 24 q2-9 6-12 q0 9 4 12 q9-9 5-24 Z" fill="#ff8b2e"/>
      <path d="M46 78 q-5 10 1 17 q6-6 3-17 Z" fill="${PALETTE.yellow}"/>
    </g>
    <path d="M34 54 L17 72 q-2 3 1 4 l16 -3 Z" fill="${fill(PALETTE.blue)}" ${S(PALETTE.blue)}/>
    <path d="M66 54 L83 72 q2 3 -1 4 l-16 -3 Z" fill="${fill(PALETTE.blue)}" ${S(PALETTE.blue)}/>
    <path d="M50 6 q17 17 17 42 q0 17 -3 28 q-14 4 -28 0 q-3 -11 -3 -28 q0 -25 17 -42 Z" fill="${fill(c)}" ${S(c)}/>
    ${gloss('M42 20 q-5 16 -5 34 q0 12 2 20 q-4 -1 -5 -3 q-3 -11 -3 -25 q0 -18 11 -26 Z', 0.35)}
    <circle cx="50" cy="38" r="15" fill="${darken(c, 0.45)}"/>
    <circle cx="50" cy="38" r="12.6" fill="${fill(PALETTE.pink)}" ${S(PALETTE.pink, 2)}/>
    ${eyes(50, 37, 5)}
    ${smile(50, 46, 4.5)}
    <path d="M39 40 a12 12 0 0 1 6 -10" stroke="#ffffff" stroke-width="2.6" opacity=".55" fill="none" stroke-linecap="round"/>
    <path d="M36 62 q14 4 28 0" fill="none" ${S(c, 2)}/>
    <circle cx="40" cy="68" r="1.6" fill="${ink(c)}" opacity=".5"/>
    <circle cx="60" cy="68" r="1.6" fill="${ink(c)}" opacity=".5"/>`,

  ufo: (c = PALETTE.blue) => `
    <path d="M36 60 L26 92 M64 60 L74 92 M50 62 L50 94" stroke="${PALETTE.yellow}" stroke-width="5" opacity=".35" stroke-linecap="round"/>
    <ellipse cx="50" cy="40" rx="21" ry="19" fill="${lighten(PALETTE.violet, 0.55)}" opacity=".5"/>
    <path d="M30 41 q0-20 20-20 q20 0 20 20 Z" fill="${fill(PALETTE.mint)}" ${S(PALETTE.mint)}/>
    <path d="M36 30 q6-6 13-6" stroke="#ffffff" stroke-width="3" opacity=".6" fill="none" stroke-linecap="round"/>
    ${eyes(50, 33, 6)}
    ${smile(50, 41, 5)}
    <ellipse cx="50" cy="52" rx="38" ry="13" fill="${fill(c)}" ${S(c)}/>
    ${gloss('M18 48 q14 -6 32 -6 q18 0 32 6 q-14 -9 -32 -9 q-18 0 -32 9 Z', 0.35)}
    <circle cx="26" cy="55" r="4.6" fill="${PALETTE.yellow}" stroke="${ink(c)}" stroke-width="1.6"/>
    <circle cx="42" cy="58" r="4.6" fill="${PALETTE.orange}" stroke="${ink(c)}" stroke-width="1.6"/>
    <circle cx="58" cy="58" r="4.6" fill="${PALETTE.pink}" stroke="${ink(c)}" stroke-width="1.6"/>
    <circle cx="74" cy="55" r="4.6" fill="${PALETTE.yellow}" stroke="${ink(c)}" stroke-width="1.6"/>
    ${sparkle(84, 26, 5)}`,

  mimon: (c = PALETTE.mint) => `
    <path d="M32 30 q-6 -12 -12 -18" fill="none" ${S(c, 3)}/>
    <path d="M68 30 q6 -12 12 -18" fill="none" ${S(c, 3)}/>
    <circle cx="19" cy="11" r="5.5" fill="${fill(PALETTE.pink)}" ${S(PALETTE.pink, 2)}/>
    <circle cx="81" cy="11" r="5.5" fill="${fill(PALETTE.pink)}" ${S(PALETTE.pink, 2)}/>
    <path d="M50 22 q27 0 27 31 q0 33 -27 33 q-27 0 -27 -33 q0 -31 27 -31 Z" fill="${fill(c)}" ${S(c)}/>
    ${gloss('M34 34 q-7 10 -7 22 q0 14 5 22 q-9 -8 -9 -24 q0 -14 11 -20 Z', 0.3)}
    <ellipse cx="50" cy="66" rx="17" ry="13" fill="${lighten(c, 0.5)}" opacity=".6"/>
    ${eyes(50, 45, 11)}
    ${openSmile(50, 63, 9)}
    ${blush(50, 58, 24, 6)}`,

  planeta: (c = PALETTE.violet) => `
    <ellipse cx="50" cy="54" rx="45" ry="13" fill="none" stroke="${darken(PALETTE.yellow, 0.35)}" stroke-width="6.5" transform="rotate(-16 50 54)"/>
    <circle cx="50" cy="48" r="30" fill="${fill(c)}" ${S(c)}/>
    ${gloss('M28 34 q-8 10 -8 22 q0 8 3 14 q-9 -9 -9 -20 q0 -12 14 -16 Z', 0.25)}
    <ellipse cx="36" cy="34" rx="8" ry="6" fill="${lighten(c, 0.45)}" opacity=".75"/>
    <ellipse cx="64" cy="60" rx="11" ry="7" fill="${darken(c, 0.22)}" opacity=".55"/>
    <ellipse cx="66" cy="36" rx="5" ry="4" fill="${darken(c, 0.22)}" opacity=".45"/>
    ${eyes(50, 45, 7)}
    ${smile(50, 58, 9)}
    ${blush(50, 55, 18, 5)}
    <path d="M8 56 q20 10 42 10 q22 0 42 -10" fill="none" stroke="${PALETTE.yellow}" stroke-width="6.5" stroke-linecap="round" transform="rotate(-16 50 54)"/>
    ${sparkle(88, 20, 6, 0.8)}`,

  hviezda: (c = PALETTE.yellow) => `
    <g filter="url(#glow)" transform="rotate(-4 50 50)">
      <path d="${starPath(50, 50, 46, 21)}" fill="${fill(c)}" ${S(c)}/>
    </g>
    ${gloss('M38 26 q-8 6 -10 15 q-1 5 1 8 q-6 -4 -5 -12 q1 -9 14 -11 Z', 0.35)}
    ${eyes(50, 47, 7.5)}
    ${smile(50, 61, 7)}
    ${blush(50, 58, 18, 4.5)}`,

  mesiac: (c = PALETTE.cream) => `
    <path d="M64 10 a38 38 0 1 0 22 58 a30 30 0 1 1 -22 -58 Z" fill="${fill(c)}" ${S(c)}/>
    ${gloss('M52 18 q-16 6 -20 22 q-3 12 2 22 q-12 -12 -8 -28 q4 -14 26 -16 Z', 0.45)}
    <circle cx="46" cy="70" r="7" fill="${darken(c, 0.12)}" opacity=".8"/>
    <circle cx="30" cy="46" r="5" fill="${darken(c, 0.12)}" opacity=".8"/>
    <circle cx="52" cy="52" r="3.4" fill="${darken(c, 0.12)}" opacity=".7"/>
    ${eyes(44, 34, 6, { lid: 1 })}
    ${smile(44, 47, 7)}
    ${blush(44, 44, 16, 4.5)}
    ${sparkle(84, 78, 6)}`,

  kometa: (c = PALETTE.orange) => `
    <path d="M10 84 q26 -14 46 -38" stroke="${PALETTE.blue}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".5"/>
    <path d="M8 66 q28 -8 48 -26" stroke="${PALETTE.yellow}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".55"/>
    <path d="M20 88 q20 -10 34 -26" stroke="${PALETTE.pink}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".45"/>
    <circle cx="68" cy="34" r="23" fill="${fill(c)}" ${S(c)}/>
    ${gloss('M54 22 q-8 8 -8 18 q0 7 3 12 q-9 -7 -9 -17 q0 -10 14 -13 Z', 0.3)}
    ${eyes(68, 30, 7, { look: 1 })}
    ${openSmile(68, 43, 7)}
    ${blush(68, 40, 16, 4.5)}
    ${sparkle(90, 12, 6)}`,

  satelit: (c = PALETTE.blue) => `
    <rect x="6" y="37" width="30" height="26" rx="4" fill="${fill(c)}" ${S(c, 2.2)}/>
    <rect x="64" y="37" width="30" height="26" rx="4" fill="${fill(c)}" ${S(c, 2.2)}/>
    <path d="M16 37 v26 M26 37 v26 M74 37 v26 M84 37 v26" stroke="${ink(c)}" stroke-width="1.6" opacity=".45"/>
    <path d="M6 44 h30 M6 56 h30 M64 44 h30 M64 56 h30" stroke="${ink(c)}" stroke-width="1.2" opacity=".3"/>
    <path d="M52 34 L52 16" fill="none" ${S(PALETTE.cream, 2.4)}/>
    <circle cx="52" cy="12" r="6" fill="${fill(PALETTE.orange)}" ${S(PALETTE.orange, 2)}/>
    <rect x="37" y="33" width="30" height="34" rx="9" fill="${fill(PALETTE.cream)}" ${S(PALETTE.cream, 2.4)}/>
    ${gloss('M41 38 q-1 12 0 24 q-3 -2 -3 -12 q0 -10 3 -12 Z', 0.5)}
    ${eyes(52, 46, 5.5)}
    ${smile(52, 55, 5)}
    <rect x="44" y="70" width="16" height="7" rx="3" fill="${fill(PALETTE.yellow)}" ${S(PALETTE.yellow, 2)}/>
    ${sparkle(88, 20, 5, 0.7)}`,

  astronaut: (c = PALETTE.cream) => `
    <rect x="6" y="54" width="26" height="15" rx="7.5" fill="${fill(c)}" ${S(c, 2.4)}/>
    <rect x="68" y="54" width="26" height="15" rx="7.5" fill="${fill(c)}" ${S(c, 2.4)}/>
    <rect x="29" y="50" width="42" height="40" rx="15" fill="${fill(c)}" ${S(c)}/>
    ${gloss('M36 56 q-3 14 -1 28 q-5 -3 -5 -14 q0 -11 6 -14 Z', 0.45)}
    <circle cx="50" cy="36" r="27" fill="${fill(c)}" ${S(c)}/>
    <path d="M30 34 q20 -16 40 0 q0 20 -20 20 q-20 0 -20 -20 Z" fill="${fill(PALETTE.blue)}" ${S(PALETTE.blue, 2.2)}/>
    <path d="M36 30 q7 -7 16 -7" stroke="#ffffff" stroke-width="3.4" opacity=".65" fill="none" stroke-linecap="round"/>
    ${eyes(50, 34, 6)}
    ${smile(50, 44, 5)}
    <rect x="41" y="60" width="18" height="13" rx="4" fill="${fill(PALETTE.orange)}" ${S(PALETTE.orange, 2)}/>
    <circle cx="46" cy="66" r="2.2" fill="${PALETTE.yellow}"/>
    <circle cx="54" cy="66" r="2.2" fill="${PALETTE.mint}"/>`,

  robot: (c = PALETTE.pink) => `
    <path d="M50 20 V7" fill="none" ${S(c, 2.6)}/>
    <circle cx="50" cy="5" r="5" fill="${fill(PALETTE.yellow)}" ${S(PALETTE.yellow, 2)}/>
    <rect x="12" y="60" width="20" height="11" rx="5.5" fill="${fill(c)}" ${S(c, 2.2)}/>
    <rect x="68" y="60" width="20" height="11" rx="5.5" fill="${fill(c)}" ${S(c, 2.2)}/>
    <rect x="33" y="56" width="34" height="32" rx="9" fill="${fill(PALETTE.blue)}" ${S(PALETTE.blue)}/>
    <circle cx="50" cy="72" r="6.5" fill="${fill(PALETTE.yellow)}" ${S(PALETTE.yellow, 2)}/>
    <rect x="25" y="19" width="50" height="36" rx="13" fill="${fill(c)}" ${S(c)}/>
    ${gloss('M32 25 q-4 12 -2 24 q-6 -4 -6 -13 q0 -9 8 -11 Z', 0.35)}
    <rect x="31" y="26" width="38" height="22" rx="9" fill="${darken(c, 0.5)}"/>
    ${eyes(50, 37, 7.5)}
    <path d="M42 46 q8 5 16 0" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>`,
};

export const SHAPE_KEYS = Object.keys(SHAPES);

/* ---------- zvieratka (hry v ambulancii) ---------- */
// Spolocne telo, lisia sa usi. Tvar tvare je v .pet-face, aby ju hra vedela
// po vyliecani vymenit za usmev cez animalFace(true).
const EARS = {
  macka: (c) => `
    <path d="M28 30 L30 6 L48 20 Z" fill="${fill(c)}" ${S(c)}/>
    <path d="M72 30 L70 6 L52 20 Z" fill="${fill(c)}" ${S(c)}/>
    <path d="M32 24 L33 13 L41 20 Z" fill="${PALETTE.pink}" opacity=".8"/>
    <path d="M68 24 L67 13 L59 20 Z" fill="${PALETTE.pink}" opacity=".8"/>`,
  pes: (c) => `
    <path d="M30 22 q-16 -4 -18 14 q-2 16 8 20 q6 -12 12 -24 Z" fill="${fill(PALETTE.orange)}" ${S(PALETTE.orange)}/>
    <path d="M70 22 q16 -4 18 14 q2 16 -8 20 q-6 -12 -12 -24 Z" fill="${fill(PALETTE.orange)}" ${S(PALETTE.orange)}/>`,
  zajac: (c) => `
    <path d="M38 22 q-10 -22 -2 -24 q8 -2 10 24 Z" fill="${fill(c)}" ${S(c)}/>
    <path d="M62 22 q10 -22 2 -24 q-8 -2 -10 24 Z" fill="${fill(c)}" ${S(c)}/>
    <path d="M40 18 q-5 -13 -2 -15 q4 0 5 15 Z" fill="${PALETTE.pink}" opacity=".7"/>
    <path d="M60 18 q5 -13 2 -15 q-4 0 -5 15 Z" fill="${PALETTE.pink}" opacity=".7"/>`,
  mys: (c) => `
    <circle cx="25" cy="20" r="14" fill="${fill(c)}" ${S(c)}/>
    <circle cx="75" cy="20" r="14" fill="${fill(c)}" ${S(c)}/>
    <circle cx="25" cy="20" r="8.5" fill="${PALETTE.pink}" opacity=".75"/>
    <circle cx="75" cy="20" r="8.5" fill="${PALETTE.pink}" opacity=".75"/>`,
  medved: (c) => `
    <circle cx="30" cy="22" r="9.5" fill="${fill(c)}" ${S(c)}/>
    <circle cx="70" cy="22" r="9.5" fill="${fill(c)}" ${S(c)}/>
    <circle cx="30" cy="22" r="4.6" fill="${darken(c, 0.3)}" opacity=".6"/>
    <circle cx="70" cy="22" r="4.6" fill="${darken(c, 0.3)}" opacity=".6"/>`,
};
export const ANIMAL_KINDS = Object.keys(EARS);

const eye = (x, y) => `
  <ellipse cx="${x}" cy="${y}" rx="4.4" ry="4.8" fill="#fff" stroke="#2a2258" stroke-width="1.5"/>
  <circle cx="${x}" cy="${y + 0.8}" r="2.4" fill="#2a2258"/>
  <circle cx="${x - 0.9}" cy="${y - 0.6}" r="0.9" fill="#fff"/>`;

// withMouth = false: bez pusinky (zubky si kreslia vlastnu otvorenu)
export function animalFace(happy, withMouth = true) {
  const mouth = !withMouth ? '' : happy
    ? '<path d="M42 50 q8 8 16 0" fill="none" stroke="#2a2258" stroke-width="2.2" stroke-linecap="round"/>'
    : '<path d="M43 54 q7 -5 14 0" fill="none" stroke="#2a2258" stroke-width="2.2" stroke-linecap="round"/>';
  const brows = happy ? '' : `
    <path d="M35 31 l8 -3" stroke="#2a2258" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M65 31 l-8 -3" stroke="#2a2258" stroke-width="1.8" stroke-linecap="round"/>`;
  const tear = happy ? '' : '<path d="M36 42 q-2 4 0 6 q2 -2 0 -6 Z" fill="#7fd0ff" stroke="#3a7bbf" stroke-width=".7"/>';
  return `${brows}${eye(40, 37)}${eye(60, 37)}
    <ellipse cx="50" cy="45" rx="3.4" ry="2.4" fill="#2a2258"/>
    ${mouth}${tear}
    <ellipse cx="31" cy="47" rx="4" ry="2.6" fill="#ff7a9c" opacity="${happy ? 0.6 : 0.3}"/>
    <ellipse cx="69" cy="47" rx="4" ry="2.6" fill="#ff7a9c" opacity="${happy ? 0.6 : 0.3}"/>`;
}

export function animal(kind, c, happy = false) {
  return `
    <ellipse cx="50" cy="88" rx="25" ry="22" fill="${fill(c)}" ${S(c)}/>
    <ellipse cx="50" cy="92" rx="14" ry="13" fill="${PALETTE.cream}" opacity=".75"/>
    <ellipse cx="38" cy="108" rx="8" ry="5" fill="${fill(c)}" ${S(c)}/>
    <ellipse cx="62" cy="108" rx="8" ry="5" fill="${fill(c)}" ${S(c)}/>
    ${EARS[kind](c)}
    <ellipse cx="50" cy="40" rx="26" ry="23" fill="${fill(c)}" ${S(c)}/>
    <ellipse cx="50" cy="48" rx="11" ry="8" fill="${PALETTE.cream}" opacity=".8"/>
    <path d="M32 26 q6 -6 14 -6" stroke="#fff" stroke-width="2.4" opacity=".5" fill="none" stroke-linecap="round"/>
    <g class="pet-face">${animalFace(happy)}</g>`;
}

/* ---------- jedlo a drobnosti (stred 0 0, velkost cca 20) ---------- */
export const FOODS = {
  ryba: `
    <path d="M8 0 l7 -6 v12 Z" fill="${fill(PALETTE.blue)}" ${S(PALETTE.blue, 1.4)}/>
    <ellipse cx="-2" cy="0" rx="11" ry="6.5" fill="${fill(PALETTE.blue)}" ${S(PALETTE.blue, 1.4)}/>
    <circle cx="-7" cy="-1.5" r="1.6" fill="#2a2258"/>
    <path d="M-1 -4 q3 4 0 8" fill="none" stroke="${ink(PALETTE.blue)}" stroke-width="1"/>`,
  kost: `
    <path d="M-9 -2.5 h18 v5 h-18 Z" fill="${PALETTE.cream}" stroke="#b9a27e" stroke-width="1.2"/>
    <circle cx="-10" cy="-3.5" r="3.6" fill="${PALETTE.cream}" stroke="#b9a27e" stroke-width="1.2"/>
    <circle cx="-10" cy="3.5" r="3.6" fill="${PALETTE.cream}" stroke="#b9a27e" stroke-width="1.2"/>
    <circle cx="10" cy="-3.5" r="3.6" fill="${PALETTE.cream}" stroke="#b9a27e" stroke-width="1.2"/>
    <circle cx="10" cy="3.5" r="3.6" fill="${PALETTE.cream}" stroke="#b9a27e" stroke-width="1.2"/>
    <path d="M-9 -1.6 h18 v3.2 h-18 Z" fill="${PALETTE.cream}"/>`,
  mrkva: `
    <path d="M-3 -6 q-4 -6 -1 -9 q2 3 2.5 7 q1 -5 5 -7 q1 5 -2.5 9 Z" fill="#5cc45a" stroke="#2f7a32" stroke-width="1"/>
    <path d="M-5 -6 h10 q1 2 0 4 l-4.5 15 q-0.5 1.5 -1 0 l-4.5 -15 q-1 -2 0 -4 Z" fill="${fill(PALETTE.orange)}" ${S(PALETTE.orange, 1.3)}/>
    <path d="M-3 -1 h3 M-1.5 4 h3" stroke="${ink(PALETTE.orange)}" stroke-width="1" stroke-linecap="round"/>`,
  syr: `
    <path d="M-11 6 L11 6 L11 -4 L-11 -1 Z" fill="${fill(PALETTE.yellow)}" ${S(PALETTE.yellow, 1.3)}/>
    <path d="M-11 -1 L11 -4 L4 -9 Z" fill="${lighten(PALETTE.yellow, 0.4)}" ${S(PALETTE.yellow, 1.3)}/>
    <circle cx="-5" cy="2.5" r="1.8" fill="${darken(PALETTE.yellow, 0.15)}"/>
    <circle cx="4" cy="1" r="2.3" fill="${darken(PALETTE.yellow, 0.15)}"/>`,
  med: `
    <path d="M-8 -5 q-3 7 0 13 q8 3 16 0 q3 -6 0 -13 Z" fill="${fill(PALETTE.orange)}" ${S(PALETTE.orange, 1.3)}/>
    <rect x="-9.5" y="-8.5" width="19" height="4.5" rx="2" fill="${PALETTE.cream}" stroke="#b9a27e" stroke-width="1"/>
    <path d="M-4 -4 q0 4 1.5 4 q1.5 0 1.5 -3" fill="${PALETTE.yellow}" stroke="${ink(PALETTE.yellow)}" stroke-width=".7"/>
    <text x="0" y="5" font-size="5.5" font-weight="800" text-anchor="middle" fill="${PALETTE.cream}" font-family="Baloo 2, sans-serif">MED</text>`,
};
// co ktore zvieratko je
export const FOOD_OF = { macka: 'ryba', pes: 'kost', zajac: 'mrkva', mys: 'syr', medved: 'med' };


/* ---------- ludia (Moja ordinacia) ---------- */
// Postava od pasa hore vo viewBoxe 0 0 100 100. Plet a vlasy su ploche farby
// (nie su v PALETTE, takze pre ne nie su gradienty), tricko berie gradient z palety.
export const SKINS = ['#f9d9c0', '#eebb94', '#c98c62', '#8d5a3b'];
export const HAIRS = ['#3b2a20', '#7a4a2a', '#e3b14d', '#c2562d', '#1f1b2b'];
export const HAIR_STYLES = ['short', 'pigtails', 'bun', 'curly', 'long', 'grandpa'];
// miesta na tele, kam doktorka priklada nastroje
export const BODY = {
  mouth: { x: 50, y: 41 }, forehead: { x: 50, y: 19 }, face: { x: 50, y: 31 },
  chest: { x: 50, y: 72 }, arm: { x: 26, y: 71 }, hand: { x: 23, y: 88 },
};

const edge = (c, w = 2) => `stroke="${mix(c, '#241c52', 0.6)}" stroke-width="${w}" stroke-linejoin="round"`;
const HAIR_BACK = {
  pigtails: (h) => `<circle cx="26" cy="33" r="8" fill="${h}" ${edge(h)}/><circle cx="74" cy="33" r="8" fill="${h}" ${edge(h)}/>`,
  bun: (h) => `<circle cx="50" cy="9" r="9" fill="${h}" ${edge(h)}/>`,
  long: (h) => `<path d="M29 31 q0 -25 21 -25 q21 0 21 25 v25 h-42 Z" fill="${h}" ${edge(h)}/>`,
};
const FRINGE = 'M31 29 q0 -18 19 -18 q19 0 19 18 q-9 -2 -13 -9 q-9 7 -25 9 Z';
const HAIR_FRONT = {
  short: (h) => `<path d="M31 30 q-1 -19 19 -19 q20 0 19 19 q-5 -9 -19 -10 q-14 1 -19 10 Z" fill="${h}" ${edge(h)}/>`,
  pigtails: (h) => `<path d="${FRINGE}" fill="${h}" ${edge(h)}/>`,
  bun: (h) => `<path d="${FRINGE}" fill="${h}" ${edge(h)}/>`,
  long: (h) => `<path d="${FRINGE}" fill="${h}" ${edge(h)}/>`,
  curly: (h) => [[33, 22], [39, 15], [47, 12], [55, 12], [62, 15], [67, 22]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="${h}" ${edge(h)}/>`).join(''),
  // dedko: sive vlasy po bokoch a fuzy
  grandpa: () => `
    <path d="M31.5 36 q-3 -14 6 -18 M68.5 36 q3 -14 -6 -18" fill="none" stroke="#c9c9d6" stroke-width="5" stroke-linecap="round"/>
    <path d="M43 37.5 q7 -4 14 0 q-7 3.5 -14 0 Z" fill="#c9c9d6" stroke="#8d8da3" stroke-width="1"/>`,
};

export function personFace(mood = 'sad') {
  const ink = '#2a2258';
  const brows = mood === 'sad'
    ? `<path d="M39 24.5 l7 -2 M61 24.5 l-7 -2" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>` : '';
  const mouth = mood === 'happy'
    ? `<path d="M44 39 q6 6.5 12 0 Z" fill="#7b2a4d" stroke="${ink}" stroke-width="1.7" stroke-linejoin="round"/>`
    : mood === 'aah'
      ? `<ellipse cx="50" cy="42" rx="4.2" ry="5" fill="#7b2a4d" stroke="${ink}" stroke-width="1.6"/>`
      : `<path d="M45 42 q5 -4 10 0" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>`;
  return `${brows}
    <ellipse cx="43" cy="30" rx="2.5" ry="3" fill="${ink}"/><ellipse cx="57" cy="30" rx="2.5" ry="3" fill="${ink}"/>
    <circle cx="42.2" cy="29" r=".9" fill="#fff"/><circle cx="56.2" cy="29" r=".9" fill="#fff"/>
    <path d="M50 32 q-2 2.5 0 4" fill="none" stroke="${ink}" stroke-width="1.2" opacity=".45" stroke-linecap="round"/>
    <ellipse cx="37" cy="36" rx="3.5" ry="2.2" fill="#ff7a9c" opacity=".45"/>
    <ellipse cx="63" cy="36" rx="3.5" ry="2.2" fill="#ff7a9c" opacity=".45"/>
    ${mouth}`;
}

// coat = biely plast doktorky so stetoskopom
export function person({ skin, hair, style = 'short', shirt = PALETTE.blue, coat = false }, mood = 'sad') {
  const top = coat ? '#f4f6ff' : shirt;
  const arm = (d) => `<path d="${d}" fill="none" stroke="${ink(top)}" stroke-width="11" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="${top}" stroke-width="7.6" stroke-linecap="round"/>`;
  const coatParts = coat ? `
    <path d="M44 53 L50 66 L56 53 Z" fill="${fill(shirt)}"/>
    <path d="M44 53 L50 66 L56 53" fill="none" stroke="${ink(top)}" stroke-width="1.4"/>
    <path d="M50 66 V98" stroke="${ink(top)}" stroke-width="1.2" opacity=".6"/>
    <path d="M42 55 q-3 14 5 18 M58 55 q3 12 -2 17" fill="none" stroke="#56607e" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="55.5" cy="73.5" r="3" fill="#c9d1e6" stroke="#56607e" stroke-width="1.2"/>
    <rect x="58" y="78" width="8" height="7" rx="1.5" fill="#fff" stroke="${ink(top)}" stroke-width="1"/>
    <path d="M62 79.5 v4 M60 81.5 h4" stroke="${PALETTE.orange}" stroke-width="1.3" stroke-linecap="round"/>` : '';
  return `
    ${HAIR_BACK[style]?.(hair) || ''}
    ${arm('M34 60 Q22 70 23 85')}${arm('M66 60 Q78 70 77 85')}
    <circle cx="23" cy="88" r="5.5" fill="${skin}" ${edge(skin)}/>
    <circle cx="77" cy="88" r="5.5" fill="${skin}" ${edge(skin)}/>
    <rect x="45" y="44" width="10" height="11" fill="${skin}" ${edge(skin, 1.6)}/>
    <path d="M30 99 V67 q0 -15 20 -15 q20 0 20 15 V99 Z" fill="${coat ? top : fill(shirt)}" ${S(top)}/>
    ${coatParts}
    <circle cx="31" cy="32" r="4" fill="${skin}" ${edge(skin)}/>
    <circle cx="69" cy="32" r="4" fill="${skin}" ${edge(skin)}/>
    <circle cx="50" cy="30" r="19" fill="${skin}" ${edge(skin)}/>
    ${HAIR_FRONT[style](hair)}
    <g class="pp-face">${personFace(mood)}</g>`;
}
// doktorka je stale ta ista - je to "ona"
export const DOCTOR = { skin: SKINS[0], hair: HAIRS[1], style: 'bun', shirt: PALETTE.pink, coat: true };

export const ICONS = {
  starPlain: `<path d="${starPath(12, 12.4, 10.6, 4.8, 5, 0.34)}" fill="currentColor"/>`,
  // reproduktor; vlny/skrtnutie sa prepinaju cez CSS triedu .off na tlacidle
  speaker: `
    <path d="M4 9.5h3.6L12 5.5v13l-4.4-4H4z" fill="currentColor"/>
    <g class="snd-on" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <path d="M15.4 9.2a4 4 0 0 1 0 5.6"/>
      <path d="M18.2 6.6a8 8 0 0 1 0 10.8"/>
    </g>
    <path class="snd-off" d="M16 9.5l6 5M22 9.5l-6 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
  questionMark: `
    <path d="M34 36 q0-17 16-17 q17 0 17 16 q0 12-14 15 v7" fill="none" stroke="#fff3dd" stroke-width="10" stroke-linecap="round" opacity=".9"/>
    <circle cx="50" cy="74" r="7" fill="#fff3dd" opacity=".9"/>`,
};

/* ---------- obal ---------- */
// samolepkovy vzhlad: biely obrys + jemny tien, presne ako nalepky v knizke
const DEFS = `
  <filter id="sticker" x="-25%" y="-25%" width="150%" height="150%">
    <feMorphology in="SourceAlpha" operator="dilate" radius="2.6" result="dil"/>
    <feFlood flood-color="#fff3dd"/>
    <feComposite in2="dil" operator="in" result="border"/>
    <feMerge result="all">
      <feMergeNode in="border"/>
      <feMergeNode in="SourceGraphic"/>
    </feMerge>
    <feDropShadow in="all" dx="0" dy="2.4" stdDeviation="1.8" flood-color="#0b1030" flood-opacity=".45"/>
  </filter>
  <filter id="soft" x="-40%" y="-40%" width="180%" height="180%">
    <feGaussianBlur stdDeviation="1.4"/>
  </filter>
  <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
    <feGaussianBlur stdDeviation="3" result="b"/>
    <feFlood flood-color="#ffcf3f" flood-opacity=".55"/>
    <feComposite in2="b" operator="in" result="g"/>
    <feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>`;

// gradienty sa generuju iba pre farby, ktore sa v kresbe naozaj pouzili
function gradsFor(markup) {
  const used = [...new Set([...markup.matchAll(/url\(#g([0-9a-fA-F]{6})\)/g)].map((m) => m[1]))];
  return used.map((h) => {
    const c = `#${h}`;
    return `<linearGradient id="g${h}" x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0" stop-color="${lighten(c, 0.32)}"/>
        <stop offset="0.55" stop-color="${c}"/>
        <stop offset="1" stop-color="${darken(c, 0.2)}"/>
      </linearGradient>`;
  }).join('');
}

// Kazde <svg> dostane vlastne id-cka. Prehliadac inak sparuje odkaz s prvym
// rovnakym id v dokumente a v 3D otocenej karte to prestane kreslit.
let uid = 0;
const ID_RE = /(#)(sticker|soft|glow|g[0-9a-fA-F]{6})(\)|")/g;
export function uniquify(markup) {
  const n = ++uid;
  return markup
    .replace(ID_RE, (_, h, id, tail) => `${h}${id}_${n}${tail}`)
    .replace(/ id="(sticker|soft|glow|g[0-9a-fA-F]{6})"/g, ` id="$1_${n}"`);
}

// gradienty pre celu paletu - to staci pre vsetky tvary v hrach
const ALL_DEFS_RAW = `<defs>${gradsFor(
  Object.values(PALETTE).map((c) => `url(#g${c.slice(1)})`).join(''),
)}${DEFS}</defs>`;
// pozor: v hrach sa ALL_DEFS a tvary skladaju do jedneho <svg>, preto sa
// prefix riesi az na urovni celeho suboru cez svgDoc()
export const ALL_DEFS = ALL_DEFS_RAW;

// kresba sa trochu zmensi, aby sa biely obrys a tien zmestili do ramu
const stickered = (inner) =>
  `<g transform="translate(50 50) scale(0.9) translate(-50 -50)" filter="url(#sticker)">${inner}</g>`;

export function svg(inner, cls = '', vb = '0 0 100 100') {
  return uniquify(`<svg viewBox="${vb}" class="${cls}" aria-hidden="true">
    <defs>${gradsFor(inner)}${DEFS}</defs>${inner}</svg>`);
}

// markup vkladany neskor do hotoveho <svg> (innerHTML) potrebuje ten isty suffix id-ciek,
// aky svg dostal pri svgDoc() - inak gradienty a #sticker nenajde a figurka vyjde bez farby
export function relink(markup, svgEl) {
  const id = svgEl.querySelector('[id^="sticker_"]')?.id;
  if (!id) return markup;
  const suf = id.slice('sticker'.length);
  return markup.replace(ID_RE, (_, h, name, tail) => `${h}${name}${suf}${tail}`);
}

// cele <svg> hry aj s tvarmi - id-cka sa prefixuju naraz, aby sedeli odkazy
export const svgDoc = (markup) => uniquify(markup);

// tvar ako samolepka - do vlastneho <svg>
export function shapeSvg(key, color, cls = '') {
  return svg(stickered(SHAPES[key](color)), cls);
}

// tvar do cudzieho <svg> (scena, bludisko, panely) - rodic musi mat ALL_DEFS
export function shapeGroup(key, color, attrs = '') {
  return `<g ${attrs}>${stickered(SHAPES[key](color))}</g>`;
}

export { lighten, darken, mix, DEFS, gradsFor, stickered };
