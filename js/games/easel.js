// Spolocny stojan pre malovanie (omalovanky, volne kreslenie).
// Nie je to minihra - nema default export a v SECTIONS nie je.
import { PALETTE } from '../art.js';
import { el } from '../util.js';
import { t } from '../i18n.js';
import { sfx } from '../audio.js';

// Kresli sa do canvasu s pevnym rozlisenim, obrys obrazka je <svg> nad nim.
// Vdaka tomu je rychlost stale rovnaka, aj ked dieta kresli pol hodiny,
// a otocenie tabletu kresbu nezmaze (meni sa len CSS velkost).
const PAGE = 100;          // suradnice stranky, rovnake ako viewBox obrysu
const SCALE = 10;          // bodov canvasu na jednotku
const PX = PAGE * SCALE;
const UNDO_MAX = 10;       // jeden krok = kopia canvasu, cca 4 MB

export const COLORS = {
  red: '#e8353f', orange: '#ff8a2b', yellow: '#ffd23f', lime: '#9bd93c',
  green: '#2fa052', sky: '#5cc8f5', blue: '#2f62d9', violet: '#9256d9',
  pink: '#ff86b8', brown: '#8a5433', white: '#ffffff', black: '#262338',
};

const WIDTH = { brush: 7, pencil: 2.4, rainbow: 7, eraser: 10 };

const line = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const TOOLS = {
  bucket: `<path d="M4 12 L11.5 4.5 L19 12 L11.5 19.5 Z" fill="var(--pc)" ${line.replace('fill="none" ', '')}/>
    <path d="M8.5 7.5 L6 3" ${line}/><path d="M21 15.5 q2 3 0 4.5 q-2 -1.5 0 -4.5 Z" fill="var(--pc)" stroke="currentColor" stroke-width="1.2"/>`,
  brush: `<path d="M20.5 3.5 L11 13" ${line.replace('stroke-width="2"', 'stroke-width="4"')}/>
    <path d="M10.5 11.5 q4 1 2.5 4.5 q-2.5 5 -10 4.5 q3 -1.5 3 -4.5 q0.5 -4 4.5 -4.5 Z" fill="var(--pc)" stroke="currentColor" stroke-width="1.4"/>`,
  pencil: `<path d="M3.5 20.5 L5 15 L16 4 L20 8 L9 19 Z" fill="var(--pc)" ${line.replace('fill="none" ', '')}/><path d="M13.5 6.5 L17.5 10.5" ${line}/>`,
  rainbow: `<g fill="none" stroke-width="3"><path d="M3 19 a9 9 0 0 1 18 0" stroke="${COLORS.red}"/>
    <path d="M6 19 a6 6 0 0 1 12 0" stroke="${COLORS.yellow}"/><path d="M9 19 a3 3 0 0 1 6 0" stroke="${COLORS.sky}"/></g>`,
  eraser: `<path d="M3.5 15 L13 5.5 L20 12.5 L13 19.5 H8 Z" fill="${PALETTE.pink}" ${line.replace('fill="none" ', '')}/><path d="M8.5 10 L15.5 17" ${line}/>`,
};
const UNDO = `<path d="M8 5 L4 9 L8 13 M4 9 H14 a5 5 0 0 1 0 10 H9" ${line.replace('stroke-width="2"', 'stroke-width="2.6"')}/>`;
const DONE = `<path d="M5 12.5 L10 17.5 L19.5 7" ${line.replace('stroke-width="2"', 'stroke-width="3.6"')}/>`;
const icon = (body) => `<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;

// Vyplnenie suvislej plochy od bodu (x, y). Vrati masku w*h (1 = vyplnit) rozsirenu
// o `grow` bodov, aby pri vyhladenej hrane ciary neostal svetly prazok.
export function floodMask(data, w, h, x, y, { tol = 48, grow = 2 } = {}) {
  const mask = new Uint8Array(w * h);
  const s = (y * w + x) * 4;
  const ref = [data[s], data[s + 1], data[s + 2], data[s + 3]];
  const same = (i) => {
    for (let k = 0; k < 4; k++) if (Math.abs(data[i * 4 + k] - ref[k]) > tol) return false;
    return true;
  };
  const stack = [y * w + x];
  mask[stack[0]] = 1;
  const visit = (i) => { if (!mask[i] && same(i)) { mask[i] = 1; stack.push(i); } };
  while (stack.length) {
    const i = stack.pop();
    const cx = i % w;
    if (cx > 0) visit(i - 1);
    if (cx < w - 1) visit(i + 1);
    if (i >= w) visit(i - w);
    if (i < w * (h - 1)) visit(i + w);
  }
  // kazdy prechod prida jeden bod dookola (2 = novo pridany v tomto prechode)
  for (let g = 0; g < grow; g++) {
    for (let i = 0; i < mask.length; i++) {
      if (mask[i]) continue;
      const cx = i % w;
      if ((cx > 0 && mask[i - 1] === 1) || (cx < w - 1 && mask[i + 1] === 1)
        || mask[i - w] === 1 || mask[i + w] === 1) mask[i] = 2;
    }
    for (let i = 0; i < mask.length; i++) if (mask[i] === 2) mask[i] = 1;
  }
  return mask;
}

const hexRgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

// picture = { regions: [d, ...], lines: markup } - plochy zdola nahor; bez neho prazdny papier
export function startEasel(stage, api, { picture = null, paper = '#ffffff', tool = 'brush', color = 'red' }) {
  const swatches = Object.entries(COLORS).map(([id, c]) =>
    `<button class="pt-color" data-color="${id}" style="--c:${c}" aria-label="${t(`col.${id}`)}"></button>`).join('');
  const tools = Object.entries(TOOLS).map(([id, body]) =>
    `<button class="pt-tool" data-tool="${id}" aria-label="${t(`paint.${id}`)}">${icon(body)}</button>`).join('');
  const outline = picture ? `
    <svg class="pt-lines" viewBox="0 0 ${PAGE} ${PAGE}" aria-hidden="true">${outlineMarkup(picture)}</svg>` : '';

  const wrap = el(`
    <div class="pt-wrap">
      <div class="pt-tools">${tools}
        <button class="pt-tool pt-undo" aria-label="${t('paint.undo')}" disabled>${icon(UNDO)}</button>
        <button class="pt-tool pt-done" aria-label="${t('paint.done')}" disabled>${icon(DONE)}</button>
      </div>
      <div class="pt-cell"><div class="pt-page" style="background:${paper}">
        <canvas width="${PX}" height="${PX}"></canvas>${outline}
      </div></div>
      <div class="pt-colors">${swatches}</div>
    </div>`);
  stage.appendChild(wrap);
  api.setProgress(0, 0);

  const cell = wrap.querySelector('.pt-cell');
  const page = wrap.querySelector('.pt-page');
  const canvas = wrap.querySelector('canvas');
  const undoBtn = wrap.querySelector('.pt-undo');
  const doneBtn = wrap.querySelector('.pt-done');
  const ctx = canvas.getContext('2d');
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  /* ---------- rozmer stranky: najvacsi stvorec, co sa zmesti ---------- */
  function fit() {
    const side = Math.floor(Math.min(cell.clientWidth, cell.clientHeight));
    if (side > 0) page.style.width = page.style.height = `${side}px`;
  }
  fit();
  window.addEventListener('resize', fit);

  /* ---------- vyber nastroja a farby ---------- */
  function choose(nextTool, nextColor) {
    tool = nextTool;
    color = nextColor;
    wrap.style.setProperty('--pc', COLORS[color]);
    wrap.querySelectorAll('[data-tool]').forEach((b) => {
      b.classList.toggle('on', b.dataset.tool === tool);
      b.setAttribute('aria-pressed', String(b.dataset.tool === tool));
    });
    wrap.querySelectorAll('[data-color]').forEach((b) => {
      b.classList.toggle('on', b.dataset.color === color);
      b.setAttribute('aria-pressed', String(b.dataset.color === color));
    });
  }
  choose(tool, color);

  /* ---------- krok spat ---------- */
  const history = [];
  const newCanvas = () => Object.assign(document.createElement('canvas'), { width: PX, height: PX });
  function refresh() {
    undoBtn.disabled = history.length === 0;
    doneBtn.disabled = history.length === 0;
  }
  function remember() {
    // najstarsiu kopiu recyklujeme, nech sa nealokuje stale nova pamat
    const copy = history.length >= UNDO_MAX ? history.shift() : newCanvas();
    const c = copy.getContext('2d');
    c.clearRect(0, 0, PX, PX);
    c.drawImage(canvas, 0, 0);
    history.push(copy);
    refresh();
  }
  function undo() {
    const copy = history.pop();
    if (!copy) return;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, PX, PX);
    ctx.drawImage(copy, 0, 0);
    copy.width = copy.height = 0; // iOS inak drzi pamat canvasu
    refresh();
  }

  /* ---------- plechovka ---------- */
  // Path2D v suradniciach canvasu
  const areas = (picture?.regions || []).map((d) => {
    const p = new Path2D();
    p.addPath(new Path2D(d), { a: SCALE, b: 0, c: 0, d: SCALE, e: 0, f: 0 });
    return p;
  });

  // omalovanka: vyfarbi celu plochu obrazka, ale nie to, co lezi na nej (okno na rakete)
  function fillArea(p) {
    let i = areas.length - 1;
    while (i > 0 && !ctx.isPointInPath(areas[i], p.x, p.y)) i--;
    const layer = newCanvas();
    const c = layer.getContext('2d');
    c.fillStyle = COLORS[color];
    c.fill(areas[i]);
    c.globalCompositeOperation = 'destination-out';
    for (const above of areas.slice(i + 1)) c.fill(above);
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(layer, 0, 0);
    layer.width = layer.height = 0;
  }

  // volny papier: vyleje sa az po nakreslene ciary
  function fillFlood(p) {
    const img = ctx.getImageData(0, 0, PX, PX);
    const at = (v) => Math.max(0, Math.min(PX - 1, Math.floor(v)));
    const mask = floodMask(img.data, PX, PX, at(p.x), at(p.y));
    const [r, g, b] = hexRgb(COLORS[color]);
    for (let i = 0; i < mask.length; i++) {
      if (mask[i]) img.data.set([r, g, b, 255], i * 4);
    }
    ctx.putImageData(img, 0, 0);
  }

  /* ---------- tahanie stetcom ---------- */
  let stroke = null; // { id, last, mid, hue }
  function point(ev) {
    const r = canvas.getBoundingClientRect();
    return { x: ((ev.clientX - r.left) / r.width) * PX, y: ((ev.clientY - r.top) / r.height) * PX };
  }

  function setPen() {
    ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.lineWidth = WIDTH[tool] * SCALE;
    ctx.strokeStyle = tool === 'rainbow' ? `hsl(${stroke.hue % 360} 90% 58%)` : COLORS[color];
  }

  function moveTo(p) {
    const { last, mid } = stroke;
    const next = { x: (last.x + p.x) / 2, y: (last.y + p.y) / 2 };
    if (tool === 'rainbow') {
      // rychly prst posiela body daleko od seba - krivku delime, aby sa duha prelievala plynulo
      const len = Math.hypot(next.x - mid.x, next.y - mid.y);
      const n = Math.max(1, Math.ceil(len / 10));
      let from = mid;
      for (let i = 1; i <= n; i++) {
        const k = i / n;
        const on = (a, b, c) => (1 - k) ** 2 * a + 2 * k * (1 - k) * b + k ** 2 * c;
        const to = { x: on(mid.x, last.x, next.x), y: on(mid.y, last.y, next.y) };
        stroke.hue += (len / n) * 0.6;
        setPen();
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
        from = to;
      }
    } else {
      setPen();
      ctx.beginPath();
      ctx.moveTo(mid.x, mid.y);
      ctx.quadraticCurveTo(last.x, last.y, next.x, next.y);
      ctx.stroke();
    }
    stroke.last = p;
    stroke.mid = next;
  }

  function onDown(ev) {
    if (stroke) return; // druhy prst alebo dlan na tablete ignorujeme
    ev.preventDefault();
    const p = point(ev);
    remember();
    if (tool === 'bucket') {
      if (picture) fillArea(p); else fillFlood(p);
      sfx.flip();
      return;
    }
    stroke = { id: ev.pointerId, last: p, mid: p, hue: Math.random() * 360 };
    page.setPointerCapture?.(ev.pointerId);
    moveTo(p); // aj obycajne tuknutie spravi bodku
  }

  function onMove(ev) {
    if (!stroke || ev.pointerId !== stroke.id) return;
    const all = ev.getCoalescedEvents?.() || [];
    for (const e of all.length ? all : [ev]) moveTo(point(e));
  }

  function onUp(ev) {
    if (!stroke || ev.pointerId !== stroke.id) return;
    moveTo(stroke.last); // dotiahne ciaru po posledny bod
    stroke = null;
  }

  page.addEventListener('pointerdown', onDown);
  page.addEventListener('pointermove', onMove);
  page.addEventListener('pointerup', onUp);
  page.addEventListener('pointercancel', onUp);

  wrap.addEventListener('click', (ev) => {
    const btn = ev.target.closest('button');
    if (!btn || stroke) return;
    if (btn === doneBtn) { api.win(3); return; } // v malovani nie su chyby
    sfx.tap();
    if (btn === undoBtn) undo();
    else if (btn.dataset.tool) choose(btn.dataset.tool, color);
    // guma a duha farbu nepouzivaju - po vybere farby dieta caka, ze nou bude kreslit
    else choose(tool === 'eraser' || tool === 'rainbow' ? 'brush' : tool, btn.dataset.color);
  });

  return {
    destroy() {
      window.removeEventListener('resize', fit);
      for (const c of [...history, canvas]) c.width = c.height = 0;
      history.length = 0;
    },
  };
}

// ciary obrazka: kazda plocha prekryje ciary pod sebou, preto sa obrys sklada cez masky
function outlineMarkup({ regions, lines }) {
  const shapes = regions.slice(1); // prva plocha je pozadie, to obrys nema
  return shapes.map((d, i) => {
    const above = shapes.slice(i + 1).map((a) => `<path d="${a}" fill="#000"/>`).join('');
    return `
      <mask id="pt-m${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="${PAGE}" height="${PAGE}">
        <rect width="${PAGE}" height="${PAGE}" fill="#fff"/>${above}</mask>
      <g mask="url(#pt-m${i})"><path d="${d}" fill="none" stroke="${PALETTE.ink}" stroke-width="1.5" stroke-linejoin="round"/></g>`;
  }).join('') + lines;
}
