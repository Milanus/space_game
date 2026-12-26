# Vesmírne hádanky

Detská hra do prehliadača (tablet/mobil, 4-6 rokov). Bez textu, všetko sa ovláda ťukaním a ťahaním prstom.
Inšpirované samolepkovou knižkou z `images/` - grafika je vlastná, kreslená v SVG priamo v kóde.

## Spustenie

```bash
npm start              # http://localhost:8777
```

Stačí statický server, žiadny build. Na tablete otvor adresu notebooku v tej istej wifi
(napr. `http://192.168.0.10:8777`) a pridaj si ju na plochu.

## Minihry

| Hra | Čo dieťa robí | Úrovne |
|-----|---------------|--------|
| Nájdi dvojice | otáča karty a hľadá rovnaké obrázky | 3 → 8 dvojíc |
| Bludisko | prstom vedie raketu k planéte a zbiera 3 hviezdy | 4×4 → 7×7 |
| Nájdi rozdiely | ťuká na to, čo je na druhom obrázku iné | 3 → 5 rozdielov |
| Koľko ich je? | zráta objekty a vyberie kocku so správnym počtom | do 3 → do 8 |
| Čo nasleduje? | doplní chýbajúci obrázok v postupnosti | ABAB → ABBC |
| Prvé písmeno | vyberie hlásku, na ktorú sa obrázok začína | 2 → 4 písmená |
| Poskladaj tvar | ťahá dieliky do obrysu (raketa, ufo, hviezda) | 3 → 6 dielikov |
| Omaľovánky | vyfarbuje obrázok plechovkou alebo štetcom | 6 obrázkov |
| Voľné kreslenie | kreslí na prázdny papier | biely papier, nočná obloha |
| Moja ordinácia | vyšetrí pacienta, určí chorobu a vylieči ho; čakáreň sa zapĺňa dekoráciami | 3 → 5 pacientov |

Za každé kolo sú 1-3 hviezdy podľa počtu chýb, najlepší výsledok sa pamätá v prehliadači.

## Nasadenie na server

Je to statická stránka - stačí hocijaký hosting (Netlify, Vercel, Cloudflare Pages, GitHub Pages,
vlastný nginx/Apache).

```bash
npm run dist      # poskladá dist/ (~600 kB) a dist.zip na nahratie
```

V balíku sú `index.html manifest.json sw.js .htaccess css/ js/ fonts/ icons/`; mimo ostávajú
`node_modules/`, `tests/`, `package*.json` a `images/` (fotky knižky, hra ich nepoužíva).
`dist/` aj `dist.zip` sú v `.gitignore`.

### Hostinger (hPanel, Business plán)

1. `npm run dist`
2. hPanel → **Súbory → Správca súborov** → otvor `public_html` (alebo podpriečinok, ak má hra
   bežať na `/hadanky/` - všetky cesty sú relatívne, funguje to aj tak).
3. Nahraj `dist.zip`, klikni naň pravým a **Extract**, potom zip zmaž.
4. hPanel → **Zabezpečenie → SSL** - nech je certifikát vydaný a zapnuté **Force HTTPS**.
   Bez HTTPS sa nespustí service worker a hra nebude fungovať offline.
5. Otvor adresu na tablete a daj "Pridať na plochu".

`.htaccess` v balíku rieši MIME typ pre ES moduly, presmerovanie na HTTPS a hlavne to,
aby sa `sw.js` a `index.html` necachovali - inak by sa nová verzia neprejavila.

### Netlify / Cloudflare Pages

Obsah `dist/` pretiahni na app.netlify.com/drop - o pár sekúnd máš HTTPS adresu.
`.htaccess` tam nič nerobí, ale neprekáža.

Dve podmienky, inak to nepobeží:
- server musí posielať `.js` ako `text/javascript` (ES moduly),
- musí to byť HTTPS (alebo localhost) - inak sa nespustí service worker.

### Appka na ploche a offline

`manifest.json` + `sw.js` robia z hry PWA: na tablete cez "Pridať na plochu" sa nainštaluje
s vlastnou ikonou a beží na celú obrazovku aj bez internetu (všetko vrátane fontov je v cache).

**Po každej zmene súborov zvýš `VERSION` v `sw.js`** (`v1` → `v2`). Inak deťom ostane
v tablete stará verzia - service worker vracia súbory z cache. Pri novej verzii sa stará
cache zmaže a stránka sa sama obnoví.

Ikony sú v `icons/`, vyrenderované z tej istej SVG grafiky ako hra.

## Štruktúra

```
index.html
manifest.json      PWA - inštalácia na plochu
sw.js              offline cache (pri zmene zvýš VERSION!)
icons/             ikony appky
css/style.css
css/fonts.css      + fonts/ - Baloo 2 (OFL), lokálne, aby hra fungovala offline
js/art.js          všetky SVG postavičky (raketa, ufo, mimoň, planéta...)
                   - gradienty, krémový samolepkový obrys a tiene rieši filter v art.js,
                     každé SVG dostane vlastné id-čka (inak to Chrome v otočenej karte nevykreslí)
js/starfield.js    animované pozadie
js/audio.js        zvuky cez WebAudio (žiadne mp3)
js/main.js         menu, prepínanie hier, odmeny
js/games/*.js      jednotlivé minihry
tests/             logické testy + preklikanie hry cez jsdom
```

## Testy

```bash
npm test
```

`logic.test.mjs` overuje generovanie bludiska (vždy priechodné, hviezdy na ceste) a rozdielov.
`smoke.test.mjs` prejde všetkých sedem hier až do výhry ako reálny hráč.

## Pridanie ďalšej minihry

Nový súbor v `js/games/` s exportom `{ id, name, color, levels, icon(), start(stage, api) }`,
kde `api = { level, setProgress(total, done), win(stars) }`. Potom ho pridaj do `GAMES` v `js/main.js`.
