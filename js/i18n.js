// Jazyk berieme z nastavenia zariadenia (navigator.language) - ziadny server ani geo IP.
// Prepinac v menu zatial nie je; ak bude tablet nastaveny inak, jazyk sa neda zmenit rucne.
//
// POZOR: hra "Prve pismeno" ostava slovenska - pyta sa na prve pismeno slovenskych slov
// (hviezda -> H). V cestine to vychadza rovnako, v anglictine nie (star -> S). Viac v HANDOFF.md.

export const DICT = {
  sk: {
    'app.title': 'Vesmírne hádanky',
    'logo.top': 'Vesmírne',
    'logo.bottom': 'Hádanky',
    'btn.back': 'Späť',
    'btn.again': 'Znova',
    'btn.home': 'Domov',
    'btn.next': 'Ďalej',
    'btn.sound': 'Zvuk zapnutý',
    'btn.soundOff': 'Zvuk vypnutý',
    'btn.level': 'Úroveň',
    'game.pairs': 'Nájdi dvojice',
    'game.maze': 'Bludisko',
    'game.diffs': 'Nájdi rozdiely',
    'game.count': 'Koľko ich je?',
    'game.seq': 'Čo nasleduje?',
    'game.letters': 'Prvé písmeno',
    'game.tangram': 'Poskladaj tvar',
    'game.vet': 'Zvieracia ambulancia',
    'game.feed': 'Nakŕm zvieratko',
    'game.xray': 'Röntgen',
    'game.medicine': 'Daj liek',
    'game.teeth': 'Umy zúbky',
    'game.fever': 'Horúčka',
    'game.bandage': 'Obviaž bruško',
    'sec.space': 'Vesmír',
    'sec.pets': 'Zvieratká',
    'sec.paint': 'Maľovanie',
    'sec.doctor': 'Doktorka',
    'game.doctor': 'Moja ordinácia',
    'game.coloring': 'Omaľovánky',
    'game.drawing': 'Voľné kreslenie',
    'paint.bucket': 'Plechovka',
    'paint.brush': 'Štetec',
    'paint.pencil': 'Ceruzka',
    'paint.rainbow': 'Dúhový štetec',
    'paint.eraser': 'Guma',
    'paint.undo': 'Krok späť',
    'paint.done': 'Hotovo',
    'col.red': 'Červená',
    'col.orange': 'Oranžová',
    'col.yellow': 'Žltá',
    'col.lime': 'Svetlozelená',
    'col.green': 'Zelená',
    'col.sky': 'Svetlomodrá',
    'col.blue': 'Modrá',
    'col.violet': 'Fialová',
    'col.pink': 'Ružová',
    'col.brown': 'Hnedá',
    'col.white': 'Biela',
    'col.black': 'Čierna',
  },
  cs: {
    'app.title': 'Vesmírné hádanky',
    'logo.top': 'Vesmírné',
    'logo.bottom': 'Hádanky',
    'btn.back': 'Zpět',
    'btn.again': 'Znovu',
    'btn.home': 'Domů',
    'btn.next': 'Dál',
    'btn.sound': 'Zvuk zapnutý',
    'btn.soundOff': 'Zvuk vypnutý',
    'btn.level': 'Úroveň',
    'game.pairs': 'Najdi dvojice',
    'game.maze': 'Bludiště',
    'game.diffs': 'Najdi rozdíly',
    'game.count': 'Kolik jich je?',
    'game.seq': 'Co následuje?',
    'game.letters': 'První písmeno',
    'game.tangram': 'Poskládej tvar',
    'game.vet': 'Zvířecí ambulance',
    'game.feed': 'Nakrm zvířátko',
    'game.xray': 'Rentgen',
    'game.medicine': 'Dej lék',
    'game.teeth': 'Vyčisti zoubky',
    'game.fever': 'Horečka',
    'game.bandage': 'Obvaž bříško',
    'sec.space': 'Vesmír',
    'sec.pets': 'Zvířátka',
    'sec.paint': 'Malování',
    'sec.doctor': 'Doktorka',
    'game.doctor': 'Moje ordinace',
    'game.coloring': 'Omalovánky',
    'game.drawing': 'Volné kreslení',
    'paint.bucket': 'Plechovka',
    'paint.brush': 'Štětec',
    'paint.pencil': 'Tužka',
    'paint.rainbow': 'Duhový štětec',
    'paint.eraser': 'Guma',
    'paint.undo': 'Krok zpět',
    'paint.done': 'Hotovo',
    'col.red': 'Červená',
    'col.orange': 'Oranžová',
    'col.yellow': 'Žlutá',
    'col.lime': 'Světlezelená',
    'col.green': 'Zelená',
    'col.sky': 'Světlemodrá',
    'col.blue': 'Modrá',
    'col.violet': 'Fialová',
    'col.pink': 'Růžová',
    'col.brown': 'Hnědá',
    'col.white': 'Bílá',
    'col.black': 'Černá',
  },
  en: {
    'app.title': 'Space Puzzles',
    'logo.top': 'Space',
    'logo.bottom': 'Puzzles',
    'btn.back': 'Back',
    'btn.again': 'Again',
    'btn.home': 'Home',
    'btn.next': 'Next',
    'btn.sound': 'Sound on',
    'btn.soundOff': 'Sound off',
    'btn.level': 'Level',
    'game.pairs': 'Find the Pairs',
    'game.maze': 'Maze',
    'game.diffs': 'Spot the Differences',
    'game.count': 'How Many?',
    'game.seq': 'What Comes Next?',
    'game.letters': 'First Letter',
    'game.tangram': 'Build the Shape',
    'game.vet': 'Animal Doctor',
    'game.feed': 'Feed the Pet',
    'game.xray': 'X-ray',
    'game.medicine': 'Give Medicine',
    'game.teeth': 'Brush Teeth',
    'game.fever': 'Fever',
    'game.bandage': 'Bandage',
    'sec.space': 'Space',
    'sec.pets': 'Pets',
    'sec.paint': 'Painting',
    'sec.doctor': 'Doctor',
    'game.doctor': 'My Clinic',
    'game.coloring': 'Coloring Book',
    'game.drawing': 'Free Drawing',
    'paint.bucket': 'Paint bucket',
    'paint.brush': 'Brush',
    'paint.pencil': 'Pencil',
    'paint.rainbow': 'Rainbow brush',
    'paint.eraser': 'Eraser',
    'paint.undo': 'Undo',
    'paint.done': 'Done',
    'col.red': 'Red',
    'col.orange': 'Orange',
    'col.yellow': 'Yellow',
    'col.lime': 'Lime',
    'col.green': 'Green',
    'col.sky': 'Sky blue',
    'col.blue': 'Blue',
    'col.violet': 'Violet',
    'col.pink': 'Pink',
    'col.brown': 'Brown',
    'col.white': 'White',
    'col.black': 'Black',
  },
};

export const DEFAULT_LANG = 'sk';
export const LANGS = Object.keys(DICT);

// z 'cs-CZ' spravime 'cs'; berieme prvy jazyk zo zoznamu, ktory pozname
export function detectLang(navigator = globalThis.navigator) {
  const list = navigator?.languages?.length ? navigator.languages : [navigator?.language];
  for (const tag of list) {
    const code = String(tag || '').toLowerCase().split('-')[0];
    if (DICT[code]) return code;
  }
  return DEFAULT_LANG;
}

export const lang = detectLang();

export const t = (key) => DICT[lang][key] ?? DICT[DEFAULT_LANG][key] ?? key;

// Prelozi staticke texty v HTML: data-i18n = obsah, data-i18n-aria = aria-label.
// Logo si obrys kresli cez ::before z data-text, takze ten treba prepisat tiez.
export function applyStaticText(doc = document) {
  doc.documentElement.lang = lang;
  doc.title = t('app.title');
  for (const node of doc.querySelectorAll('[data-i18n]')) {
    const text = t(node.dataset.i18n);
    node.textContent = text;
    if (node.hasAttribute('data-text')) node.setAttribute('data-text', text);
  }
  for (const node of doc.querySelectorAll('[data-i18n-aria]')) {
    node.setAttribute('aria-label', t(node.dataset.i18nAria));
  }
}
