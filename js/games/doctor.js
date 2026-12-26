import { PALETTE, ALL_DEFS, svgDoc, svg, stickered, relink, person, personFace, BODY, DOCTOR, SKINS, HAIRS, HAIR_STYLES } from '../art.js';
import { el, wait, shuffle, pick, loadProgress, saveClinic } from '../util.js';
import { sfx } from '../audio.js';
import { sparkle, shake, starsFor } from './clinic.js';

// Moja ordinacia: pacient caka v cakarni, doktorka si ho zavola, vysetri ho
// (teplomer, fonendoskop, baterka, rontgen, lupa), urci, co mu je, a da mu liek.
// Za kazdeho vylieceneho pacienta pribudne v cakarni dekoracia - ordinacia je "jej".

const W = 140;
const H = 100;
const INK = PALETTE.ink;
const RED = '#e8353f';
export const TIMING = { step: 650, show: 1000, cured: 1400, room: 900 }; // ms, smoke test na ne caka

// pacient na lehatku: postava 0-100 zmensena a posunuta
const P = { s: 0.66, dx: 42, dy: 4 };
const onPatient = (pt) => ({ x: pt.x * P.s + P.dx, y: pt.y * P.s + P.dy });
const inPatient = (p) => p.x > 46 && p.x < 104 && p.y > 4 && p.y < 80;

// co komu je: ktore vysetrenie to odhali, cim sa lieci a kam sa liek dava
export const SICK = {
  fever: { exam: 'thermo', cure: 'syrup', at: 'mouth' },
  cough: { exam: 'stetho', cure: 'inhaler', at: 'mouth' },
  throat: { exam: 'lamp', cure: 'spray', at: 'mouth' },
  broken: { exam: 'xray', cure: 'cast', at: 'arm' },
  splinter: { exam: 'lupa', cure: 'plaster', at: 'hand' },
  spots: { exam: 'lupa', cure: 'cream', at: 'face' },
};
const ALL = Object.keys(SICK);
export const EXAMS = ['thermo', 'stetho', 'lamp', 'xray', 'lupa'];
const EXAM_AT = { thermo: 'mouth', stetho: 'chest', lamp: 'mouth', xray: 'arm', lupa: 'arm' };

const LEVELS = [
  // 1. uroven: spravny nastroj jemne pulzuje, na vyber su 2 moznosti
  { patients: 3, sick: ['fever', 'broken', 'spots'], hint: true, cards: 2, cures: 2 },
  { patients: 4, sick: ALL, hint: false, cards: 3, cures: 3 },
  { patients: 5, sick: ALL, hint: false, cards: 4, cures: 4 },
];

/* ---------- kresby (stred 0 0, velkost cca 18) ---------- */
const st = (w = 1) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const TOOL_ART = {
  thermo: `<g transform="rotate(35)"><rect x="-2.2" y="-10" width="4.4" height="15" rx="2.2" fill="#fff" ${st()}/>
    <rect x="-.9" y="-5" width="1.8" height="10" fill="${RED}"/><circle cy="6" r="3.2" fill="${RED}" ${st()}/></g>`,
  stetho: `<path d="M-5 -8 v5 q0 6 5 6 q5 0 5 -6 v-5" fill="none" stroke="#56607e" stroke-width="1.9" stroke-linecap="round"/>
    <path d="M0 3 q0 6 5 5" fill="none" stroke="#56607e" stroke-width="1.9"/>
    <circle cx="6" cy="7" r="3.4" fill="#c9d1e6" stroke="#56607e" stroke-width="1.3"/>
    <circle cx="-5" cy="-8" r="1.4" fill="#56607e"/><circle cx="5" cy="-8" r="1.4" fill="#56607e"/>`,
  lamp: `<g transform="rotate(-30)"><path d="M-3 -2 L-8 -12 h16 L3 -2 Z" fill="${PALETTE.yellow}" opacity=".6"/>
    <rect x="-3" y="-2" width="6" height="12" rx="1.5" fill="${PALETTE.blue}" ${st()}/>
    <rect x="-3.8" y="-3.5" width="7.6" height="3" rx="1" fill="#e9edf8" ${st()}/></g>`,
  xray: `<rect x="-8" y="-9.5" width="16" height="19" rx="2" fill="#1d2b55" ${st()}/>
    <path d="M-1.5 -6 h3 v12 h-3 Z" fill="#dfe8ff"/>
    <circle cx="-1.6" cy="-6" r="1.7" fill="#dfe8ff"/><circle cx="1.6" cy="-6" r="1.7" fill="#dfe8ff"/>
    <circle cx="-1.6" cy="6" r="1.7" fill="#dfe8ff"/><circle cx="1.6" cy="6" r="1.7" fill="#dfe8ff"/>`,
  lupa: `<path d="M3.5 3.5 L9 9" stroke="#8a5433" stroke-width="3.6" stroke-linecap="round"/>
    <circle cx="-1.5" cy="-1.5" r="6.8" fill="#dff3ff" fill-opacity=".75" ${st(1.6)}/>
    <path d="M-5.5 -3 a4 4 0 0 1 3 -3" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round"/>`,
};
const CURE_ART = {
  syrup: `<rect x="-2.5" y="-11" width="5" height="3.5" rx="1" fill="#fff" ${st(.8)}/>
    <path d="M-2.5 -7.5 h5 v2 q5 1 5 6 v8 q0 4 -4 4 h-7 q-4 0 -4 -4 v-8 q0 -5 5 -6 Z" fill="#ff86b8" ${st()}/>
    <rect x="-4" y="0" width="8" height="6" rx="1.5" fill="#fff"/><path d="M0 1.2 v3.6 M-1.8 3 h3.6" stroke="${RED}" stroke-width="1.2" stroke-linecap="round"/>`,
  inhaler: `<path d="M-5 -10 h7 v13 h-7 Z" fill="${PALETTE.blue}" ${st()}/><path d="M-5 3 h11 v5 q0 1.5 -1.5 1.5 h-9.5 Z" fill="#7fb6e8" ${st()}/>
    <rect x="-4" y="-12" width="5" height="2.5" rx="1" fill="#fff" ${st(.8)}/>`,
  spray: `<rect x="-4.5" y="-5" width="9" height="15" rx="2" fill="#fff" ${st()}/><rect x="-4.5" y="0" width="9" height="5" fill="${PALETTE.mint}"/>
    <rect x="-2" y="-9.5" width="4" height="4.5" fill="#c9d1e6" ${st(.8)}/><path d="M2 -8 h5" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>`,
  cast: `<path d="M5 2 h8 v6 h-8" fill="#fff" ${st()}/><circle r="8" fill="#fff" ${st()}/><circle r="2.8" fill="#e6e9f5" ${st()}/>`,
  plaster: `<g transform="rotate(-25)"><rect x="-11" y="-4" width="22" height="8" rx="4" fill="#f2c79b" stroke="#b9875a" stroke-width="1"/>
    <rect x="-3.8" y="-2.8" width="7.6" height="5.6" rx="1" fill="#fbe3c6"/></g>`,
  cream: `<g transform="rotate(-30)"><path d="M-4 -10 h8 l1.6 16 h-11.2 Z" fill="${PALETTE.violet}" ${st()}/>
    <rect x="-2.2" y="6" width="4.4" height="4" rx="1" fill="#fff" ${st(.8)}/><path d="M-2 -5 h4" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></g>`,
};

// priznaky na pacientovi (suradnice postavy 0-100)
const tear = (x, y) => `<path d="M${x} ${y} q-2 4 0 6 q2 -2 0 -6 Z" fill="#7fd0ff" stroke="#3a7bbf" stroke-width=".7"/>`;
const SPOTS = [[40, 22], [58, 21], [36, 41], [63, 40], [45, 37], [55, 26], [28, 66], [73, 67], [24, 78], [76, 78], [44, 62], [57, 80]];
const SYMPTOM = {
  fever: `<ellipse cx="37" cy="36" rx="6" ry="4" fill="#ff4d5e" opacity=".5"/><ellipse cx="63" cy="36" rx="6" ry="4" fill="#ff4d5e" opacity=".5"/>${tear(67, 17)}`,
  cough: `<g class="dr-puff"><circle cx="62" cy="45" r="3" fill="#e6ebf7" stroke="#aab3cf" stroke-width=".8"/>
    <circle cx="67.5" cy="41.5" r="2.5" fill="#e6ebf7" stroke="#aab3cf" stroke-width=".8"/><circle cx="71.5" cy="46" r="2" fill="#e6ebf7" stroke="#aab3cf" stroke-width=".8"/></g>`,
  throat: `<path d="M37 50 q13 8 26 0 v6 q-13 8 -26 0 Z" fill="${PALETTE.orange}" ${st(1.2)}/>
    <path d="M55 55 l2 15 h6 l-2 -16" fill="${PALETTE.orange}" ${st(1.2)}/><path d="M42 54 v5 M48 55.5 v5 M58 56.5 l1 12" stroke="#fff" stroke-width="1.2" opacity=".7"/>`,
  broken: `<ellipse cx="26" cy="71" rx="5" ry="3.8" fill="#9256d9" opacity=".55"/>${tear(37, 33)}`,
  splinter: `<path d="M19.5 85.5 l7 3.5" stroke="#8a5433" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="23" cy="87.5" r="4" fill="none" stroke="#ff4d5e" stroke-width="1.1" opacity=".8"/>`,
  spots: SPOTS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="#ff4d5e"/>`).join(''),
};
// po vylieceni ostane na pacientovi
const AFTER = {
  cast: `<path d="M33 61 Q22 70 23 84" fill="none" stroke="${INK}" stroke-width="11.5" stroke-linecap="round"/>
    <path d="M33 61 Q22 70 23 84" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
    <path d="M24.5 70 q2 -2 4 0 q0 3 -2 4 q-2 -1 -2 -4 Z" fill="${PALETTE.pink}"/>`,
  plaster: `<g transform="translate(23 87) rotate(-25)"><rect x="-6" y="-2.5" width="12" height="5" rx="2.5" fill="#f2c79b" stroke="#b9875a" stroke-width=".8"/></g>`,
};

// pohlad zblizka - co vysetrenie ukazalo (vnutro kruhu s polomerom 12.5)
function closeup(exam, sick, skin) {
  const bad = SICK[sick]?.exam === exam;
  switch (exam) {
    case 'thermo': {
      const c = bad ? RED : '#2fa052';
      return `<rect x="-11" y="2" width="21" height="6" rx="3" fill="#fff" ${st()}/>
        <circle cx="-10" cy="5" r="4" fill="${c}" ${st()}/><rect x="-8" y="3.8" width="${bad ? 16 : 7}" height="2.4" fill="${c}"/>
        <text x="0" y="-2" font-size="9" font-weight="800" text-anchor="middle" fill="${c}" font-family="Baloo 2, sans-serif">${bad ? '39°' : '36°'}</text>`;
    }
    case 'stetho': {
      const lung = (m) => `<path transform="scale(${m} 1)" d="M-1.5 -8 q-9 0 -9 10 q0 7 4 7 q5 0 5 -6 Z" fill="#ff9fb4" ${st()}/>`;
      const sound = bad
        ? `<path d="M-6 -1 q1.5 -2 3 0 t3 0 M1 3 q1.5 -2 3 0 t3 0 M-7 5 q1.5 -2 3 0" fill="none" stroke="${RED}" stroke-width="1.4" stroke-linecap="round"/>`
        : `<path d="M-7 1 h4 M3 1 h4" stroke="#2fa052" stroke-width="1.4" stroke-linecap="round"/>`;
      return `<rect x="-14" y="-14" width="28" height="28" fill="#fff0f3"/>${lung(1)}${lung(-1)}
        <path d="M0 -12 v5" stroke="${INK}" stroke-width="1.6"/>${sound}`;
    }
    case 'lamp':
      return `<rect x="-14" y="-14" width="28" height="28" fill="${skin}"/>
        <ellipse rx="10.5" ry="8.5" fill="#7b2a4d" ${st()}/><path d="M-8 -6.5 h16 v2.5 h-16 Z" fill="#fff"/>
        <ellipse cy="2" rx="6" ry="4.5" fill="${bad ? RED : '#ff9fb4'}"/><path d="M0 -4 v3" stroke="#ff9fb4" stroke-width="2.4" stroke-linecap="round"/>
        ${bad ? '<circle cx="-3" cy="2" r="1" fill="#fff"/><circle cx="2.5" cy="3" r="1" fill="#fff"/><circle cx="0" cy="0.5" r=".8" fill="#fff"/>' : ''}`;
    case 'xray': {
      const bone = bad
        ? `<path d="M-9 -9 l7 7 l1.5 -1 l-1 3 l3 -1 l-1.5 1.5" fill="none" stroke="#dfe8ff" stroke-width="4" stroke-linecap="round"/>
           <path d="M3 3 l6 6" stroke="#dfe8ff" stroke-width="4" stroke-linecap="round"/>
           <path d="M-1 -3 l2 2 l-1.5 1 l2.5 1.5" fill="none" stroke="${RED}" stroke-width="1.2" stroke-linecap="round"/>`
        : '<path d="M-8 -8 L8 8" stroke="#dfe8ff" stroke-width="4" stroke-linecap="round"/>';
      return `<rect x="-14" y="-14" width="28" height="28" fill="#1d2b55"/>${bone}
        <circle cx="-9" cy="-9" r="2.8" fill="#dfe8ff"/><circle cx="9" cy="9" r="2.8" fill="#dfe8ff"/>`;
    }
    case 'lupa': {
      const what = !bad ? '<circle cx="-3" cy="-2" r=".6" fill="#00000022"/><circle cx="4" cy="3" r=".6" fill="#00000022"/>'
        : sick === 'spots'
          ? [[-5, -4], [3, -6], [6, 2], [-2, 4], [-7, 5], [2, 8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#ff4d5e"/>`).join('')
          : `<circle r="6" fill="#ff4d5e" opacity=".35"/><path d="M-8 -3 L6 2" stroke="#8a5433" stroke-width="2.6" stroke-linecap="round"/>`;
      return `<rect x="-14" y="-14" width="28" height="28" fill="${skin}"/>${what}`;
    }
    default: return '';
  }
}

// kruh s pohladom zblizka; mark = cerveny vykricnik / zelena fajka
function frame(art, mark) {
  const badge = mark === 'bad'
    ? `<circle cx="10" cy="-10" r="4.6" fill="${RED}" ${st(1.2)}/><path d="M10 -13 v3.6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="10" cy="-7.4" r="1" fill="#fff"/>`
    : mark === 'ok'
      ? `<circle cx="10" cy="-10" r="4.6" fill="#2fa052" ${st(1.2)}/><path d="M7.8 -10 l1.6 1.7 l3 -3.4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`
      : '';
  return `<circle r="13.5" fill="#fff" ${st(1.6)}/><g clip-path="url(#dr-clip)">${art}</g>
    <circle r="12.5" fill="none" ${st(1.4)}/>${badge}`;
}

/* ---------- cakaren a jej dekoracie ---------- */
// poradie = poradie, v akom pribudaju
const DECOR = [
  // obraz so slniečkom
  `<g transform="translate(62 22)"><rect x="-9" y="-7" width="18" height="14" rx="1.5" fill="#fff" stroke="#8a5433" stroke-width="2"/>
    <circle cx="-3" cy="-2" r="3" fill="${PALETTE.yellow}"/><path d="M-8 6 l6 -6 l4 4 l3 -3 l4 5 Z" fill="${PALETTE.mint}"/></g>`,
  // kvetina
  `<g transform="translate(130 88)"><path d="M0 -6 q-8 -10 -3 -16 q4 6 3 16 q2 -12 8 -14 q2 8 -8 14" fill="#2fa052" ${st(.8)}/>
    <circle cx="-3" cy="-22" r="3" fill="${PALETTE.pink}"/><circle cx="8" cy="-20" r="2.5" fill="${PALETTE.yellow}"/>
    <path d="M-6 -6 h12 l-2 12 h-8 Z" fill="${PALETTE.orange}" ${st()}/></g>`,
  // macko
  `<g transform="translate(56 89)"><circle cx="-5" cy="-11" r="3" fill="#b07a4f" ${st(.8)}/><circle cx="5" cy="-11" r="3" fill="#b07a4f" ${st(.8)}/>
    <ellipse cy="2" rx="7" ry="7" fill="#b07a4f" ${st()}/><circle cy="-7" r="6" fill="#b07a4f" ${st()}/>
    <ellipse cy="-5.5" rx="2.6" ry="2" fill="#e8c9a6"/><circle cx="-2" cy="-8" r=".9" fill="${INK}"/><circle cx="2" cy="-8" r=".9" fill="${INK}"/>
    <ellipse cy="3" rx="4" ry="3.6" fill="#e8c9a6"/></g>`,
  // hodiny
  `<g transform="translate(84 18)"><circle r="7" fill="#fff" stroke="${PALETTE.blue}" stroke-width="2.4"/>
    <path d="M0 0 V-4.5 M0 0 H3.5" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/></g>`,
  // koberec
  `<g transform="translate(95 92)"><ellipse rx="22" ry="5" fill="${PALETTE.violet}" opacity=".85"/><ellipse rx="15" ry="3" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="2 2"/></g>`,
  // balony
  `<g transform="translate(124 24)"><path d="M-4 6 q2 8 4 14 M4 5 q-1 8 -4 15 M0 7 v13" fill="none" stroke="${INK}" stroke-width=".6"/>
    <ellipse cx="-5" cy="0" rx="5" ry="6" fill="${RED}" ${st(.8)}/><ellipse cx="5" cy="-1" rx="5" ry="6" fill="${PALETTE.yellow}" ${st(.8)}/>
    <ellipse cx="0" cy="-6" rx="5" ry="6" fill="${PALETTE.blue}" ${st(.8)}/></g>`,
  // akvarium
  `<g transform="translate(20 91)"><rect x="-12" y="-7" width="24" height="13" rx="2" fill="#9fdcff" fill-opacity=".8" ${st()}/>
    <path d="M-3 -1 q3 -3 6 0 q-3 3 -6 0 Z M3 -1 l3 -2 v4 Z" fill="${PALETTE.orange}"/><path d="M-8 6 q1 -6 -1 -10 M9 6 q-1 -5 1 -8" stroke="#2fa052" stroke-width="1.4" fill="none"/></g>`,
  // srdce na stene
  `<g transform="translate(104 21)"><rect x="-6.5" y="-8" width="13" height="16" rx="1.5" fill="#fff" ${st()}/>
    <path d="M0 4 q-6 -4 -4.5 -7.5 q2 -2.5 4.5 0.5 q2.5 -3 4.5 -0.5 q1.5 3.5 -4.5 7.5 Z" fill="${RED}"/></g>`,
  // okno s mrakom
  `<g transform="translate(20 15)"><rect x="-11" y="-9" width="22" height="18" rx="2" fill="#bfe6ff" stroke="#fff" stroke-width="2.4"/>
    <path d="M0 -9 V9 M-11 0 H11" stroke="#fff" stroke-width="1.6"/><circle cx="-5" cy="-4" r="2.6" fill="${PALETTE.yellow}"/>
    <path d="M2 5 q-3 0 -3 -2 q0 -3 3 -2 q1 -3 4 -2 q3 0 3 3 q2 0 2 2 q0 1 -2 1 Z" fill="#fff"/></g>`,
  // vlajocky
  `<g>${[46, 58, 70, 82, 94, 106, 118, 130].map((x, i) =>
    `<path d="M${x - 5} 3 L${x + 5} 3 L${x} 10 Z" fill="${[RED, PALETTE.yellow, PALETTE.blue, PALETTE.mint][i % 4]}"/>`).join('')}
    <path d="M40 3 q50 2 100 0" fill="none" stroke="${INK}" stroke-width=".7"/></g>`,
];
export const DECOR_COUNT = DECOR.length;

const SHIRTS = [PALETTE.orange, PALETTE.yellow, PALETTE.mint, PALETTE.blue, PALETTE.violet, PALETTE.pink];
function makePatients(L) {
  const sick = [];
  while (sick.length < L.patients) sick.push(...shuffle(L.sick));
  let lastStyle = null;
  return sick.slice(0, L.patients).map((s) => {
    const style = pick(HAIR_STYLES.filter((h) => h !== lastStyle));
    lastStyle = style;
    return { sick: s, look: { skin: pick(SKINS), hair: pick(HAIRS), style, shirt: pick(SHIRTS) } };
  });
}

const QX = (i) => 42 + i * 18;   // miesto na lavicke v cakarni
const trayY = (i, n) => 50 + (i - (n - 1) / 2) * 18;

export default {
  id: 'doctor',
  name: 'Moja ordinácia',
  color: PALETTE.mint,
  levels: LEVELS.length,
  icon: () => svg(stickered(person(DOCTOR, 'happy'))),

  start(stage, api) {
    const L = LEVELS[Math.min(api.level, LEVELS.length - 1)];
    const queue = makePatients(L);
    const total = queue.length;
    let decor = Math.min(loadProgress().clinic, DECOR.length);
    let cured = 0;
    let misses = 0;
    let phase = 'wait';
    let busy = false;
    let over = false;
    let cur = null;
    const found = new Map(); // vysetrenie -> nasiel sa problem?

    const wrap = el(svgDoc(`
      <div class="dr-wrap">
        <svg viewBox="0 0 ${W} ${H}">
          ${ALL_DEFS}
          <defs><clipPath id="dr-clip"><circle r="12.5"/></clipPath></defs>
          <g class="dr-room-wait">
            <rect width="${W}" height="${H}" fill="#cfeee6"/>
            <rect y="79" width="${W}" height="21" fill="#a8d8cb"/>
            <g class="dr-decor"></g>
            <g transform="translate(3 25) scale(.38)"><g filter="url(#sticker)">${person(DOCTOR, 'happy')}</g></g>
            <rect x="2" y="60" width="38" height="23" rx="3" fill="#fff" ${st()}/>
            <circle cx="21" cy="71.5" r="5.5" fill="${RED}"/><path d="M21 68 v7 M17.5 71.5 h7" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
            <rect x="40" y="75" width="100" height="4.5" rx="2" fill="${PALETTE.orange}" ${st()}/>
            <path d="M46 79.5 v6 M134 79.5 v6" stroke="${INK}" stroke-width="2"/>
            <g class="dr-queue"></g>
          </g>
          <g class="dr-room-exam" display="none">
            <rect width="${W}" height="${H}" fill="#e3f1ff"/>
            <rect y="84" width="${W}" height="16" fill="#bcd3ef"/>
            <g transform="translate(36 12)"><circle r="6" fill="#fff" ${st()}/><path d="M0 -3.5 v7 M-3.5 0 h7" stroke="${RED}" stroke-width="2.4" stroke-linecap="round"/></g>
            <rect x="44" y="66" width="62" height="10" rx="3" fill="#fff" ${st()}/>
            <rect x="44" y="70" width="62" height="3" fill="${PALETTE.mint}" opacity=".6"/>
            <path d="M50 76 v10 M100 76 v10" stroke="${INK}" stroke-width="2"/>
            <g class="dr-patient"></g>
            <rect x="2" y="3" width="22" height="94" rx="6" fill="#0d1140" opacity=".14"/>
            <g class="dr-tray"></g>
            <rect x="107" y="4" width="31" height="56" rx="3" fill="#b07a4f" ${st()}/>
            <rect x="109.5" y="8" width="26" height="49" rx="1.5" fill="#fff"/>
            <rect x="117" y="2" width="11" height="4.5" rx="1.5" fill="#c9d1e6" ${st()}/>
            <g class="dr-chart"></g>
            <g class="dr-bubble" transform="translate(122 79)"></g>
          </g>
          <g class="dr-diag" display="none">
            <rect width="${W}" height="${H}" fill="#0b1030" opacity=".55"/>
            <rect x="16" y="20" width="108" height="62" rx="8" fill="#fff8ec" ${st(1.6)}/>
            <circle cx="70" cy="21" r="8" fill="${PALETTE.yellow}" ${st(1.4)}/>
            <text x="70" y="25" font-size="11" font-weight="800" text-anchor="middle" fill="${INK}" font-family="Baloo 2, sans-serif">?</text>
            <g class="dr-cards"></g>
          </g>
          <g class="vet-fx"></g>
        </svg>
      </div>`));
    stage.appendChild(wrap);

    const svgEl = wrap.querySelector('svg');
    const $ = (s) => svgEl.querySelector(s);
    const roomWait = $('.dr-room-wait');
    const roomExam = $('.dr-room-exam');
    const diag = $('.dr-diag');
    const fx = $('.vet-fx');
    const put = (node, markup) => { node.innerHTML = relink(markup, svgEl); };
    api.setProgress(total, 0);

    // pointer -> suradnice viewBoxu; getScreenCTM pocita aj s okrajmi okolo obrazka
    function toSvg(ev) {
      const m = svgEl.getScreenCTM?.();
      if (m && svgEl.createSVGPoint) {
        const pt = svgEl.createSVGPoint();
        pt.x = ev.clientX;
        pt.y = ev.clientY;
        const q = pt.matrixTransform(m.inverse());
        return { x: q.x, y: q.y };
      }
      const r = svgEl.getBoundingClientRect();
      return { x: ((ev.clientX - r.left) / r.width) * W, y: ((ev.clientY - r.top) / r.height) * H };
    }

    /* ---------- cakaren ---------- */
    function showWait(fresh = -1) {
      phase = 'wait';
      roomExam.setAttribute('display', 'none');
      roomWait.removeAttribute('display');
      put($('.dr-decor'), DECOR.slice(0, decor).map((d, i) =>
        `<g class="${i === fresh ? 'dr-pop' : ''}">${d}</g>`).join(''));
      put($('.dr-queue'), queue.map((p, i) => `
        <g class="dr-wait-pt" data-i="${i}" transform="translate(${QX(i)} 46) scale(.3)">
          <g class="${i === 0 ? 'dr-next' : ''}">
            <rect x="15" y="5" width="70" height="95" fill="transparent"/>
            <g filter="url(#sticker)">${person(p.look)}</g>
          </g>
        </g>`).join(''));
      if (fresh >= 0) for (let k = 0; k < 4; k++) setTimeout(() => !over && sparkle(fx, 20 + Math.random() * 110, 10 + Math.random() * 60), k * 130);
    }

    /* ---------- ordinacia ---------- */
    function setFace(mood) {
      const f = $('.dr-patient .pp-face');
      if (f) f.innerHTML = personFace(mood);
    }

    function tray(kind, ids) {
      const art = kind === 'tool' ? TOOL_ART : CURE_ART;
      put($('.dr-tray'), ids.map((id, i) => {
        const y = trayY(i, ids.length);
        const hint = kind === 'tool' && L.hint && id === SICK[cur.sick].exam;
        return `
          <g class="dr-tool" data-id="${id}" data-home="13 ${y}" transform="translate(13 ${y})">
            <g class="dr-inner${hint ? ' dr-hint' : ''}"><circle r="8.4" fill="#fff" opacity=".92"/><g transform="scale(.74)">${art[id]}</g></g>
          </g>`;
      }).join(''));
    }

    function chart() {
      put($('.dr-chart'), [...found].map(([exam, bad], i) => `
        <g transform="translate(116.5 ${16 + i * 9.5}) scale(.32)">${frame(closeup(exam, cur.sick, cur.look.skin), '')}</g>
        <g transform="translate(129 ${16 + i * 9.5}) scale(.5)">
          ${bad ? `<circle r="5" fill="${RED}"/><path d="M0 -3 v3.4" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cy="2.6" r="1" fill="#fff"/>`
    : '<circle r="5" fill="#2fa052"/><path d="M-2.4 0 l1.7 1.8 l3.2 -3.6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>'}
        </g>`).join(''));
    }

    function startExam(i) {
      cur = queue.splice(i, 1)[0];
      found.clear();
      svgEl.dataset.sick = cur.sick; // pre test - dieta to nevidi
      roomWait.setAttribute('display', 'none');
      roomExam.removeAttribute('display');
      put($('.dr-patient'), `
        <g transform="translate(${P.dx} ${P.dy}) scale(${P.s})"><g class="dr-pt">
          <g filter="url(#sticker)">${person(cur.look)}</g>
          <g class="dr-after"></g>
          <g class="dr-sym">${SYMPTOM[cur.sick]}</g>
        </g></g>`);
      $('.dr-bubble').innerHTML = '';
      chart();
      tray('tool', EXAMS);
      phase = 'exam';
      sfx.flip();
    }

    const toolNode = (id) => $(`.dr-tool[data-id="${id}"]`);
    const goHome = (node) => node.setAttribute('transform', `translate(${node.dataset.home})`);

    async function examine(id) {
      busy = true;
      const s = SICK[cur.sick];
      const bad = s.exam === id;
      const spot = id === 'lupa' && bad ? s.at : EXAM_AT[id];
      const pt = onPatient(BODY[spot]);
      const node = toolNode(id);
      node.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) scale(1.25)`);
      if (id === 'lamp') setFace('aah');
      sfx.tap();
      await wait(TIMING.step);
      if (over) return;
      goHome(node);
      setFace('sad');
      put($('.dr-bubble'), `<g class="dr-pop">${frame(closeup(id, cur.sick, cur.look.skin), bad ? 'bad' : 'ok')}</g>`);
      found.set(id, bad);
      chart();
      if (!bad) { sfx.flip(); busy = false; return; }
      sfx.found();
      node.querySelector('.dr-inner').classList.remove('dr-hint');
      await wait(TIMING.show);
      if (over) return;
      showDiag();
      busy = false;
    }

    function showDiag() {
      phase = 'diag';
      const ids = shuffle([cur.sick, ...shuffle(L.sick.filter((x) => x !== cur.sick)).slice(0, L.cards - 1)]);
      const gap = 108 / ids.length;
      put($('.dr-cards'), ids.map((id, i) => `
        <g class="dr-card" data-id="${id}" transform="translate(${16 + gap * (i + 0.5)} 55)">
          <g class="dr-inner"><rect x="-13" y="-15" width="26" height="30" rx="4" fill="transparent"/>
            ${frame(closeup(SICK[id].exam, id, cur.look.skin), '')}</g>
        </g>`).join(''));
      diag.removeAttribute('display');
    }

    function chooseDiag(card) {
      if (card.dataset.id !== cur.sick) {
        misses++;
        sfx.wrong();
        shake(card.querySelector('.dr-inner'));
        return;
      }
      sfx.good();
      diag.setAttribute('display', 'none');
      const right = SICK[cur.sick].cure;
      const others = shuffle(ALL.map((k) => SICK[k].cure).filter((c) => c !== right)).slice(0, L.cures - 1);
      tray('cure', shuffle([right, ...others]));
      phase = 'cure';
    }

    async function treat(id) {
      const s = SICK[cur.sick];
      const node = toolNode(id);
      if (id !== s.cure) {
        misses++;
        sfx.wrong();
        shake(node.querySelector('.dr-inner'));
        return;
      }
      busy = true;
      const pt = onPatient(BODY[s.at]);
      node.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) scale(1.25)`);
      sfx.tap();
      await wait(TIMING.step);
      if (over) return;
      node.style.display = 'none';
      $('.dr-sym').innerHTML = '';
      if (AFTER[id]) $('.dr-after').innerHTML = AFTER[id];
      setFace('happy');
      const hop = $('.dr-pt');
      hop.classList.add('cl-hop');
      sfx.good();
      for (let k = 0; k < 5; k++) setTimeout(() => !over && sparkle(fx, 50 + Math.random() * 52, 8 + Math.random() * 60), k * 120);
      cured++;
      api.setProgress(total, cured);
      await wait(TIMING.cured);
      if (over) return;
      // za kazdeho pacienta nova vec do ordinacie
      let fresh = -1;
      if (decor < DECOR.length) {
        fresh = decor++;
        saveClinic(decor);
      }
      showWait(fresh);
      if (fresh >= 0) sfx.found();
      if (!queue.length) {
        over = true;
        await wait(TIMING.room);
        api.win(starsFor(misses));
      }
      busy = false;
    }

    /* ---------- dotyk ---------- */
    let drag = null;
    function onDown(ev) {
      if (over || busy || drag) return;
      const t = ev.target.closest?.('.dr-tool');
      if (t && (phase === 'exam' || phase === 'cure')) {
        const p = toSvg(ev);
        drag = { node: t, id: t.dataset.id, start: p, at: p, moved: false };
        t.classList.add('dragging');
        svgEl.setPointerCapture?.(ev.pointerId);
        ev.preventDefault();
        return;
      }
      const pt = ev.target.closest?.('.dr-wait-pt');
      if (pt && phase === 'wait' && queue.length) { sfx.tap(); startExam(Number(pt.dataset.i)); return; }
      const card = ev.target.closest?.('.dr-card');
      if (card && phase === 'diag') chooseDiag(card);
    }

    function onMove(ev) {
      if (!drag) return;
      const p = toSvg(ev);
      drag.at = p;
      if (Math.hypot(p.x - drag.start.x, p.y - drag.start.y) > 2.5) drag.moved = true;
      if (drag.moved) drag.node.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(1.2)`);
    }

    function onUp() {
      if (!drag) return;
      const d = drag;
      drag = null;
      d.node.classList.remove('dragging');
      goHome(d.node);
      // tuknutie na nastroj alebo pustenie na pacienta = pouzit
      if (d.moved && !inPatient(d.at)) return;
      if (phase === 'exam') examine(d.id);
      else if (phase === 'cure') treat(d.id);
    }

    svgEl.addEventListener('pointerdown', onDown);
    svgEl.addEventListener('pointermove', onMove);
    svgEl.addEventListener('pointerup', onUp);
    svgEl.addEventListener('pointercancel', onUp);

    showWait();
    return { destroy() { over = true; drag = null; } };
  },
};
