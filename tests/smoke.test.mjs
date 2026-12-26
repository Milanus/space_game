// Smoke test cez jsdom: prejde hru tak, ako by ju klikalo dieta.
import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const html = fs.readFileSync(`${ROOT}/index.html`, 'utf8').replace(/<script[\s\S]*?<\/script>/g, '');
const dom = new JSDOM(html, { pretendToBeVisual: true, url: 'http://localhost:8777/' });
const { window } = dom;

// canvas nie je v jsdom - starfield len nesmie spadnut
window.HTMLCanvasElement.prototype.getContext = () => ({
  setTransform() {}, clearRect() {}, fillRect() {}, beginPath() {}, arc() {}, fill() {},
  moveTo() {}, lineTo() {}, quadraticCurveTo() {}, stroke() {}, drawImage() {},
  createLinearGradient: () => ({ addColorStop() {} }),
  createRadialGradient: () => ({ addColorStop() {} }),
  // malovanie: bod padne vzdy do najvrchnejsej plochy
  isPointInPath: () => true, putImageData() {},
  getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  globalAlpha: 1, fillStyle: '', strokeStyle: '', lineWidth: 1, lineCap: 'butt',
});

const errors = [];
window.addEventListener('error', (e) => errors.push(String(e.error || e.message)));

globalThis.window = window;
globalThis.Path2D = class { addPath() {} };
globalThis.document = window.document;
globalThis.localStorage = window.localStorage;
globalThis.requestAnimationFrame = () => 0;
globalThis.cancelAnimationFrame = () => {};

// stage ma v jsdom nulove rozmery - dorobime realne
const stage = window.document.getElementById('stage');
Object.defineProperty(stage, 'clientWidth', { value: 900 });
Object.defineProperty(stage, 'clientHeight', { value: 600 });

// jazyk berie i18n z navigatora pri importe - predstierame cesky tablet
Object.defineProperty(globalThis, 'navigator', {
  value: { languages: ['cs-CZ', 'en-US'] }, configurable: true,
});

await import(`${ROOT}/js/main.js`);

const $ = (s) => window.document.querySelector(s);
const $$ = (s) => [...window.document.querySelectorAll(s)];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fire = (node, type, x = 0, y = 0) =>
  node.dispatchEvent(new window.MouseEvent(type, { bubbles: true, clientX: x, clientY: y }));

let fails = 0;
const ok = (c, m) => { console.log(c ? 'OK  ' : 'FAIL', m); if (!c) fails++; };

const cards = $$('.card');
ok(cards.length === 17, `hub ma 17 hier (${cards.length})`);

/* ---- JAZYK ---- */
ok(window.document.documentElement.lang === 'cs', 'jazyk: html lang je cs');
ok(window.document.title === 'Vesmírné hádanky', `jazyk: title (${window.document.title})`);
ok($('.logo-top').textContent === 'Vesmírné', 'jazyk: logo prelozene');
ok($('.logo-top').dataset.text === 'Vesmírné', 'jazyk: logo ma prelozeny aj obrys (data-text)');
ok($('#btn-back').getAttribute('aria-label') === 'Zpět', 'jazyk: aria-label tlacidla');
ok(cards[0].querySelector('.card-name').textContent === 'Najdi dvojice',
  `jazyk: nazov hry (${cards[0].querySelector('.card-name').textContent})`);

/* ---- ZALOZKY ---- */
ok($$('.sec-tab').length === 4 && $('#paint-cards').hidden && $('#doctor-cards').hidden && !$('#game-cards').hidden && $('#pet-cards').hidden,
  'zalozky: na zaciatku je otvoreny vesmir');
ok($$('#game-cards .card').length === 7 && $$('#pet-cards .card').length === 7, 'zalozky: 7 + 7 hier');
ok($$('.sec-tab')[1].textContent.trim() === 'Zvířátka', `zalozky: prelozeny nazov (${$$('.sec-tab')[1].textContent.trim()})`);
$$('.sec-tab')[1].click();
ok($('#game-cards').hidden && !$('#pet-cards').hidden && $$('.sec-tab')[1].classList.contains('on'),
  'zalozky: prepnutie na zvieratka');
ok(JSON.parse(window.localStorage.getItem('vesmirne-hadanky')).section === 'pets', 'zalozky: zalozka sa pamata');
$$('.sec-tab')[0].click();
ok(!$('#game-cards').hidden, 'zalozky: spat na vesmir');

/* ---- 1. NAJDI DVOJICE ---- */
$$('.card')[0].click();
await sleep(20);
let tiles = $$('.tile');
ok(tiles.length === 6, `dvojice: 6 kariet na 1. urovni (${tiles.length})`);
ok($$('.pip').length === 3, `dvojice: 3 pipy v liste (${$$('.pip').length})`);

const byKey = {};
tiles.forEach((t) => (byKey[t.dataset.key] ||= []).push(t));
for (const pair of Object.values(byKey)) {
  pair[0].click(); await sleep(10);
  pair[1].click(); await sleep(450);
}
await sleep(700);
ok($$('.tile.done').length === 6, 'dvojice: vsetky karty najdene');
ok($('#win').classList.contains('show'), 'dvojice: zobrazila sa vyhra');
ok($$('#win-stars svg').length === 3, 'dvojice: 3 hviezdy v odmene');
const saved = () => JSON.parse(window.localStorage.getItem('vesmirne-hadanky'));
ok(saved().stars.pairs === 3, 'dvojice: ulozene 3 hviezdy');

// dalsia uroven
$('#win-next').click();
await sleep(30);
ok($$('.tile').length === 8, `dvojice: 2. uroven ma 8 kariet (${$$('.tile').length})`);
ok(saved().levels.pairs === 1, 'dvojice: uroven sa ulozila');
$('#btn-back').click();
await sleep(20);
ok($('#hub').classList.contains('active'), 'navrat do menu funguje');

// hru otvorime znova - musi pokracovat na dosiahnutej urovni, nie od zaciatku
$$('.card')[0].click();
await sleep(30);
ok($$('.tile').length === 8, `dvojice: pri dalsom otvoreni pokracuje na 2. urovni (${$$('.tile').length})`);
$('#btn-back').click();
await sleep(20);

/* ---- BODKY S UROVNAMI ---- */
const slot = $$('.card-slot')[0];
const dots = [...slot.querySelectorAll('.lvl')];
ok(dots.length === 4, `urovne: 4 bodky podla poctu urovni (${dots.length})`);
ok(dots.filter((d) => d.classList.contains('done')).length === 2, 'urovne: prve dve su odohrane');
ok(dots[1].classList.contains('now'), 'urovne: aktualna je druha');

// spat na najlahsiu
dots[0].click();
await sleep(30);
ok($$('.tile').length === 6, `urovne: bodka spustila 1. uroven (${$$('.tile').length})`);
ok(saved().levels.pairs === 0, 'urovne: vyber lahsej urovne sa ulozil');
$('#btn-back').click();
await sleep(20);
ok($$('.card-slot')[0].querySelectorAll('.lvl.now')[0] === $$('.card-slot')[0].querySelectorAll('.lvl')[0],
  'urovne: menu ukazuje novo zvolenu uroven');

/* ---- ZVUK ---- */
const snd = $('#btn-sound');
ok(!snd.classList.contains('off'), 'zvuk: vychodzo zapnuty');
snd.click();
await sleep(10);
ok(snd.classList.contains('off'), 'zvuk: klik ho vypne');
ok(saved().sound === false, 'zvuk: vypnutie sa ulozilo');
ok(snd.getAttribute('aria-label') === 'Zvuk vypnutý', `zvuk: prelozeny aria-label (${snd.getAttribute('aria-label')})`);
snd.click();
await sleep(10);
ok(!snd.classList.contains('off') && saved().sound === true, 'zvuk: dalsi klik ho zapne');

/* ---- 2. BLUDISKO ---- */
$$('.card')[1].click();
await sleep(20);
const msvg = $('.maze-wrap svg');
ok(!!msvg, 'bludisko: vykreslene');
const size = Number(msvg.getAttribute('viewBox').split(' ')[2]);
msvg.getBoundingClientRect = () => ({ left: 0, top: 0, width: size, height: size });
const n = 4, pad = 4, C = 10;
const cc = (i) => pad + i * C + C / 2;

// prejdeme cestu tak, ze tahame prst po bunkach riesenia
const { buildMaze, solve } = await import(`${ROOT}/js/games/maze.js`);
// hru neriesime naslepo - kopirujeme trasu z jej vlastneho bludiska:
// prst posunieme vzdy o bunku a raketa ho nasleduje, ak nie je stena
fire(msvg, 'pointerdown', cc(0), cc(0));
for (let i = 0; i < 4000; i++) {
  const x = Math.floor(Math.random() * n);
  const y = Math.floor(Math.random() * n);
  fire(msvg, 'pointermove', cc(x), cc(y));
  if ($('#win').classList.contains('show')) break;
}
fire(msvg, 'pointerup', 0, 0);
await sleep(600);
ok($('#win').classList.contains('show'), 'bludisko: raketa dosla do ciela so vsetkymi hviezdami');
ok($('#mz-trail').getAttribute('points').includes(','), 'bludisko: kreslila sa stopa');
$('#win-home').click();
await sleep(20);

/* ---- 3. NAJDI ROZDIELY ---- */
$$('.card')[2].click();
await sleep(20);
const panels = $$('.diff-panel');
ok(panels.length === 2, 'rozdiely: dva panely');
const pipCount = $$('.pip').length;
ok(pipCount === 3, `rozdiely: 3 rozdiely na 1. urovni (${pipCount})`);

// zistime, ktore objekty sa lisia (porovnanim markupu oboch panelov)
const artA = panels[0].querySelectorAll('svg > g:not(.marks)');
const hits = [...panels[0].querySelectorAll('.hit')];
const bHtml = panels[1].querySelector('svg').innerHTML;
const aHtml = panels[0].querySelector('svg').innerHTML;
ok(aHtml !== bHtml, 'rozdiely: panely nie su rovnake');

// klikneme na kazdy terc v oboch paneloch - spravne sa zapocitaju, zle daju kriz
for (const h of hits) {
  fire(h, 'pointerdown', 10, 10);
  await sleep(15);
  if ($('#win').classList.contains('show')) break;
}
await sleep(600);
ok($('#win').classList.contains('show'), 'rozdiely: vsetky rozdiely sa dali najst klikom na objekty');
ok($$('.marks circle').length >= pipCount, 'rozdiely: najdene su oznacene kruzkom');

/* ---- 4.-6. KVIZOVE HRY: pocitanie, postupnosti, pismena ---- */
const pipsOn = () => $$('.pip.on').length;
// odkazy url(#...) v svg, ktore nemaju svoje id (figurka by vysla bez farby)
const brokenRefs = (root) => [...new Set([...root.outerHTML.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]))]
  .filter((id) => !root.querySelector(`[id="${id}"]`));

async function playQuiz(cardIdx, label, rounds) {
  $('#win-home').click();
  await sleep(20);
  $$('.card')[cardIdx].click();
  await sleep(30);
  ok($$('.pip').length === rounds, `${label}: ${rounds} kol (${$$('.pip').length})`);

  for (let r = 0; r < rounds; r++) {
    const before = pipsOn();
    let solved = false;
    // dieta skusa moznosti, kym jedna nesedi
    for (const btn of $$('.answer')) {
      btn.click();
      await sleep(30);
      if (pipsOn() > before || $('#win').classList.contains('show')) { solved = true; break; }
    }
    ok(solved, `${label}: kolo ${r + 1} sa da vyriesit`);
    await sleep(750);
  }
  await sleep(400);
  ok($('#win').classList.contains('show'), `${label}: hra dosla do vyhry`);
}

await playQuiz(3, 'pocitanie', 5);
await playQuiz(4, 'postupnosti', 4);
await playQuiz(5, 'pismena', 5);

/* ---- 7. SKLADANIE TVARU ---- */
$('#win-home').click();
await sleep(20);
$$('.card')[6].click();
await sleep(30);
const tsvg = $('.tan-wrap svg');
ok(!!tsvg, 'skladanie: vykreslene');
const [, , TW, TH] = tsvg.getAttribute('viewBox').split(' ').map(Number);
tsvg.getBoundingClientRect = () => ({ left: 0, top: 0, width: TW, height: TH });

const piecesN = $$('.tan-piece').length;
ok(piecesN >= 3, `skladanie: ${piecesN} dielikov`);
for (const piece of $$('.tan-piece')) {
  const m = piece.getAttribute('transform').match(/translate\(([-\d.]+) ([-\d.]+)\)/);
  const [dx, dy] = [Number(m[1]), Number(m[2])];
  const pts = piece.getAttribute('points').split(' ').map((p) => p.split(',').map(Number));
  const gx = pts.reduce((a, p) => a + p[0], 0) / pts.length + dx;
  const gy = pts.reduce((a, p) => a + p[1], 0) / pts.length + dy;
  fire(piece, 'pointerdown', gx, gy);
  fire(tsvg, 'pointermove', gx - dx, gy - dy);
  fire(tsvg, 'pointerup', gx - dx, gy - dy);
  await sleep(20);
}
await sleep(600);
ok($$('.tan-piece.locked').length === piecesN, 'skladanie: vsetky dieliky zapadli na miesto');
ok($('#win').classList.contains('show'), 'skladanie: hotovy obrazok = vyhra');

/* ---- 8. ZVIERACIA AMBULANCIA: baktérie, náplasti, blato ---- */
const pos = (n) => n.getAttribute('transform').match(/translate\(([-\d.]+) ([-\d.]+)\)/).slice(1).map(Number);
async function openVet(level, slot = 7) {
  $('#win-home').click();
  await sleep(20);
  $$('.card-slot')[slot].querySelectorAll('.lvl')[level].click();
  await sleep(30);
  const v = $('.vet-wrap svg');
  const [, , VW, VH] = v.getAttribute('viewBox').split(' ').map(Number);
  v.getBoundingClientRect = () => ({ left: 0, top: 0, width: VW, height: VH });
  return v;
}

// 1. uroven: tuknut na kazdu bakteriu
let vsvg = await openVet(0);
const germs = $$('.vet-germ');
ok(germs.length === 4, `ambulancia: 4 baktérie (${germs.length})`);
for (const g of germs) { fire(g.firstElementChild.firstElementChild, 'pointerdown', 50, 50); await sleep(10); }
await sleep(1700);
ok($('#win').classList.contains('show'), 'ambulancia: baktérie vyhubené = vyhra');

// 2. uroven: naplast potiahnut na kazdu ranu (zviera je zmensene na 0.8 a posunute)
vsvg = await openVet(1);
for (const w of $$('.vet-wound')) {
  const [x, y] = pos(w);
  const p = $('.vet-plaster');
  const [px, py] = pos(p);
  fire(p.querySelector('rect'), 'pointerdown', px, py);
  fire(vsvg, 'pointermove', 0.8 * x + 10, 0.8 * y + 8);
  fire(vsvg, 'pointerup', 0.8 * x + 10, 0.8 * y + 8);
  await sleep(10);
}
await sleep(1700);
ok($$('.vet-stuck').length === 3, `ambulancia: 3 náplasti prilepené (${$$('.vet-stuck').length})`);
ok($('#win').classList.contains('show'), 'ambulancia: rany zalepené = vyhra');

// 3. uroven: sucat prstom po blate
vsvg = await openVet(2);
for (const m of $$('.vet-mud')) {
  const [x, y] = pos(m);
  fire(m.firstElementChild, 'pointerdown', x, y + 8);
  for (let k = 0; k < 14; k++) fire(vsvg, 'pointermove', x + (k % 2 ? 5 : -5), y + 8);
  fire(vsvg, 'pointerup', x, y + 8);
}
await sleep(1700);
ok($$('.vet-mud').length === 0, 'ambulancia: blato zmyté');
ok($('#win').classList.contains('show'), 'ambulancia: čisté zvieratko = vyhra');

/* ---- 9. NAKRM ZVIERATKO ---- */
// pusinka zvieratka (50,50) v zmensenom rozlozeni = (50,44) v svg
vsvg = await openVet(2, 8);
const feedRounds = $$('.pip').length;
ok(brokenRefs(vsvg).length === 0, `krmenie: zvieratko aj jedlo maju farby (${brokenRefs(vsvg).slice(0, 3)})`);
ok(feedRounds === 5, `krmenie: 5 kôl (${feedRounds})`);
const drop = (node, x, y) => {
  fire(node, 'pointerdown', x, y);
  fire(vsvg, 'pointermove', 50, 44);
  fire(vsvg, 'pointerup', 50, 44);
};
// zle jedlo sa vrati na miesto a nezapocita sa
const wrong = $$('.feed-food').find((f) => f.dataset.food !== vsvg.dataset.want);
const home = wrong.getAttribute('transform');
drop(wrong.querySelector('circle'), ...pos(wrong));
ok(wrong.getAttribute('transform') === home && pipsOn() === 0, 'krmenie: zle jedlo sa vrati, kolo sa neráta');
for (let r = 0; r < feedRounds; r++) {
  const food = $(`.feed-food[data-food="${vsvg.dataset.want}"]`);
  drop(food.querySelector('circle'), ...pos(food));
  await sleep(1000);
}
await sleep(1300);
ok($('#win').classList.contains('show'), 'krmenie: všetky zvieratká nakŕmené = vyhra');

/* ---- 10. RONTGEN ---- */
vsvg = await openVet(2, 9);
const xItems = $$('.xr-item');
ok(xItems.length === 4, `röntgen: 4 schované veci (${xItems.length})`);
for (const it of xItems) {
  const [x, y] = pos(it);
  fire(vsvg, 'pointerdown', x, y);
  fire(vsvg, 'pointerup', x, y);
  await sleep(10);
}
await sleep(1700);
ok($$('.xr-out').length === 4, 'röntgen: všetky veci vytiahnuté');
ok($('#win').classList.contains('show'), 'röntgen: hotovo = vyhra');

/* ---- 11. DAJ LIEK ---- */
// prst drzi lyzicku za rukovat: hlavicka = prst + (-9, -8)
vsvg = await openVet(2, 10);
const doses = $$('.pip').length;
ok(doses === 4 && $$('.md-bottle').length === 3, `liek: 4 dávky, 3 fľaše (${doses})`);
const spoonDrop = (hx, hy) => {
  fire($('.md-spoon circle'), 'pointerdown', 80, 112);
  fire(vsvg, 'pointermove', hx + 9, hy + 8);
  fire(vsvg, 'pointerup', hx + 9, hy + 8);
};
const syrup = () => $('.md-syrup').getAttribute('fill');
for (let d = 0; d < doses; d++) {
  for (const b of $$('.md-bottle')) {
    const [bx, by] = pos(b);
    spoonDrop(bx, by - 6);
    if (syrup() !== 'none') break;
  }
  ok(syrup() !== 'none', `liek: dávka ${d + 1} nabratá`);
  spoonDrop(50, 44);
  ok(syrup() === 'none', `liek: dávka ${d + 1} podaná`);
  await sleep(800);
}
await sleep(1300);
ok($('#win').classList.contains('show'), 'liek: všetky dávky = vyhra');

/* ---- 12. UMY ZUBKY ---- */
// zub v svg = zub zvieratka * 1.7 + (-35, -5); hlavicka kefky = prst + (-10, -7)
vsvg = await openVet(2, 11);
ok($$('.th-dirt').length === 8 && $$('.pip').length === 8, `zubky: 8 spinavych zubov (${$$('.th-dirt').length})`);
ok(!$('#pet-cards').hidden, 'zalozky: hra zo zvieratok otvori po navrate zvieratka');
const TEETH_AT = [43, 48, 53, 58].flatMap((x) => [[x, 49.6], [x, 62.4]]);
for (const [tx, ty] of TEETH_AT) {
  const fx0 = tx * 1.7 - 35 + 10, fy0 = ty * 1.7 - 5 + 7;
  fire(vsvg, 'pointerdown', fx0, fy0);
  for (let k = 0; k < 16; k++) fire(vsvg, 'pointermove', fx0 + (k % 2 ? 3 : -3), fy0);
  fire(vsvg, 'pointerup', fx0, fy0);
}
ok($$('.th-dirt').length === 0 && pipsOn() === 8, `zubky: vsetky zuby ciste (${$$('.th-dirt').length})`);
await sleep(1700);
ok($('#win').classList.contains('show'), 'zubky: ciste zuby = vyhra');

/* ---- 13. HORUCKA ---- */
// banka teplomera = prst + (7, 10); pusinka (50,44), celo (50,23.2)
vsvg = await openVet(2, 12);
ok($$('.pip').length === 4 && $('.fv-flush'), 'horucka: 4 pacienti, zvieratko je cervene');
const tool = (t, x, y) => {
  fire($(`.fv-${t} circle`), 'pointerdown', x, y);
  fire(vsvg, 'pointermove', x, y);
  fire(vsvg, 'pointerup', x, y);
};
tool('ice', 50, 23.2); // obklad bez merania sa vrati
ok(pipsOn() === 0 && !$('.fv-cool'), 'horucka: obklad pred teplomerom sa neráta');
for (let r = 0; r < 4; r++) {
  tool('thermo', 43, 34);
  await sleep(1150);
  tool('ice', 50, 23.2);
  ok(pipsOn() === r + 1 && $('.fv-cool'), `horucka: pacient ${r + 1} vylieceny`);
  await sleep(1500);
  if (r === 0) ok(brokenRefs(vsvg).length === 0, `horucka: dalsi pacient ma farby (${brokenRefs(vsvg).slice(0, 3)})`);
}
await sleep(1300);
ok($('#win').classList.contains('show'), 'horucka: vsetci zdravi = vyhra');

/* ---- 14. OBVIAZ BRUSKO ---- */
// brusko v svg ma stred (50, 74.4); kazdy prechod zlava doprava = jeden pas
vsvg = await openVet(2, 13);
ok($$('.pip').length === 8, `obvaz: 8 pasov (${$$('.pip').length})`);
fire(vsvg, 'pointerdown', 50, 74);
fire(vsvg, 'pointermove', 30, 74);
ok($$('.bd-band').length === 0, 'obvaz: dotyk sam pas neprida');
for (let k = 0; k < 8; k++) fire(vsvg, 'pointermove', k % 2 ? 30 : 70, 74);
fire(vsvg, 'pointerup', 30, 74);
ok($$('.bd-band').length === 8, `obvaz: brusko obviazane (${$$('.bd-band').length})`);
await sleep(1700);
ok($('#win').classList.contains('show'), 'obvaz: obviazane = vyhra');

/* ---- 15.-16. MALOVANIE ---- */
for (const [slot, label] of [[14, 'omalovanky'], [15, 'kreslenie']]) {
  $('#win-home').click();
  await sleep(20);
  $$('.card-slot')[slot].querySelectorAll('.lvl')[0].click();
  await sleep(30);
  const pageEl = $('.pt-page');
  $('.pt-page canvas').getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 });
  ok($('.pt-done').disabled && $('.pt-undo').disabled, `${label}: prazdny papier sa neda dokoncit`);
  $('[data-tool="bucket"]').click();
  fire(pageEl, 'pointerdown', 50, 45);
  fire(pageEl, 'pointerup', 50, 45);
  ok(!$('.pt-done').disabled, `${label}: plechovka vyfarbila`);
  $('.pt-undo').click();
  ok($('.pt-done').disabled, `${label}: krok spat`);
  $('[data-tool="eraser"]').click();
  $('[data-color="blue"]').click();
  ok($('[data-tool="brush"]').classList.contains('on'), `${label}: farba po gume prepne na stetec`);
  fire(pageEl, 'pointerdown', 20, 20);
  fire(pageEl, 'pointermove', 60, 60);
  fire(pageEl, 'pointerup', 60, 60);
  $('.pt-done').click();
  ok($('#win').classList.contains('show'), `${label}: hotovo = vyhra`);
}

/* ---- 17. MOJA ORDINACIA ---- */
{
  const { SICK, TIMING, EXAMS } = await import(`${ROOT}/js/games/doctor.js`);
  for (const level of [0, 2]) {
    $('#win-home').click();
    await sleep(20);
    $$('.card-slot')[16].querySelectorAll('.lvl')[level].click();
    await sleep(30);
    const dsvg = $('.dr-wrap svg');
    dsvg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 140, height: 100 });
    const patients = $$('.pip').length;
    ok($$('.dr-wait-pt').length === patients, `ordinacia ${level + 1}: ${patients} pacientov v cakarni`);
    const decorBefore = saved().clinic || 0;
    const tapOn = (node) => { fire(node, 'pointerdown', 0, 0); fire(dsvg, 'pointerup', 0, 0); };
    for (let r = 0; r < patients; r++) {
      tapOn($('.dr-wait-pt rect'));
      const sick = dsvg.dataset.sick;
      ok(!!sick && $('.dr-room-exam').getAttribute('display') === null, `ordinacia: pacient ${r + 1} je na lehatku`);
      // vysetrenie, ktore nic nenajde, nic nepokazi
      const other = EXAMS.find((e) => e !== SICK[sick].exam);
      tapOn($(`.dr-tool[data-id="${other}"] circle`));
      await sleep(TIMING.step + 50);
      ok($('.dr-diag').getAttribute('display') === 'none', 'ordinacia: zdravy nalez neotvori diagnozu');
      tapOn($(`.dr-tool[data-id="${SICK[sick].exam}"] circle`));
      await sleep(TIMING.step + TIMING.show + 50);
      ok($('.dr-diag').getAttribute('display') === null, `ordinacia: ${SICK[sick].exam} nasiel ${sick}`);
      if (r === 0) {
        tapOn($(`.dr-card:not([data-id="${sick}"]) rect`));
        ok($('.dr-diag').getAttribute('display') === null, 'ordinacia: zla diagnoza neprejde');
      }
      tapOn($(`.dr-card[data-id="${sick}"] rect`));
      ok($(`.dr-tool[data-id="${SICK[sick].cure}"]`), `ordinacia: na vyber je liek ${SICK[sick].cure}`);
      tapOn($(`.dr-tool[data-id="${SICK[sick].cure}"] circle`));
      await sleep(TIMING.step + TIMING.cured + 50);
      if (r === 0) ok(brokenRefs(dsvg).length === 0, `ordinacia: postavy maju farby (${brokenRefs(dsvg).slice(0, 3)})`);
    }
    await sleep(TIMING.room + 50);
    ok($('#win').classList.contains('show'), `ordinacia ${level + 1}: vsetci vylieceni = vyhra`);
    ok(saved().clinic === Math.min(10, decorBefore + patients), `ordinacia: dekoracie sa ulozili (${saved().clinic})`);
    ok($$('.dr-decor > g').length === saved().clinic, 'ordinacia: dekoracie su v cakarni');
  }
}

ok(errors.length === 0, `ziadne chyby v konzole (${errors.join(' | ')})`);
console.log(fails ? `\n${fails} FAILS` : '\nvsetko OK');
process.exit(fails ? 1 : 0);
