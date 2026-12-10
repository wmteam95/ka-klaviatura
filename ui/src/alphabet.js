// Alifbolar, transliteratsiya va klaviatura tartiblari.
// Barcha matnlar lotin (ASCII apostrof bilan) yoziladi, kerakli alifboga shu yerda o'giriladi.

export const ALPHABETS = {
  lat: { id: 'lat', name: "O'zbek (lotin)", short: 'Lotin', sample: "o'zbek tili", kb: "Odatiy (inglizcha) klaviatura" },
  cyr: { id: 'cyr', name: "O'zbek (kirill)", short: 'Kirill', sample: 'ўзбек тили', kb: 'Windows: Uzbek (Cyrillic)' },
  new: { id: 'new', name: "Yangi o'zbek alifbosi", short: 'Yangi alifbo', sample: 'özbek tili · ş ç ğ', kb: 'Windows: Turkish Q' },
};

// Alifbo nomi interfeysda transliteratsiya qilinmasin (o'z alifbosida ko'rsatiladi)
export const ALPHA_LABEL = { lat: 'Oʻzbek (lotin)', cyr: 'Ўзбек (кирилл)', new: 'Yangi alifbo' };

export const APOS = "'`ʻʼ‘’";            // tutuq / o' belgisi oilasi
export const OKINA = 'ʻ';                 // o‘, g‘ uchun (U+02BB)
export const TUTUQ = 'ʼ';                 // tutuq belgisi (U+02BC)

const VOWELS = 'aeiouAEIOU';
const isUpper = (s) => s !== s.toLowerCase() && s === s.toUpperCase();
const isLetter = (c) => !!c && c.toLowerCase() !== c.toUpperCase();

// ------------------- Lotin → kirill -------------------
const CYR = {
  a: 'а', b: 'б', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'ҳ', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н',
  o: 'о', p: 'п', q: 'қ', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', x: 'х', y: 'й', z: 'з', c: 'с', w: 'в',
};
// Ruscha o'zlashmalar (ь, я, ц) — faqat matnlarda uchraydiganlari
const CYR_WORDS = {
  kompyuter: 'компьютер', aktyor: 'актёр', million: 'миллион', milliard: 'миллиард',
  sentabr: 'сентябрь', oktabr: 'октябрь', noyabr: 'ноябрь', dekabr: 'декабрь', yanvar: 'январь', fevral: 'февраль',
  aprel: 'апрель', iyun: 'июнь', iyul: 'июль', avgust: 'август', mart: 'март', may: 'май',
  sirk: 'цирк', konsert: 'концерт', stansiya: 'станция', stansiyalar: 'станциялар', tsement: 'цемент',
};

function caseLike(src, out) {
  if (src.length > 1 && isUpper(src.replace(/['`ʻʼ‘’]/g, ''))) return out.toUpperCase();
  if (isUpper(src[0])) return out[0].toUpperCase() + out.slice(1);
  return out;
}

function latWordToCyr(w) {
  const low = w.toLowerCase();
  for (const stem in CYR_WORDS) {
    if (low.startsWith(stem)) {
      const rest = w.slice(stem.length);
      return caseLike(w.slice(0, stem.length), CYR_WORDS[stem]) + latWordToCyr(rest);
    }
  }
  let out = '';
  let i = 0;
  const L = w.length;
  const at = (k) => (w[k] || '').toLowerCase();
  const apo = (k) => APOS.includes(w[k] || '\0');
  while (i < L) {
    const c = w[i];
    const lc = c.toLowerCase();
    let piece = null, n = 1;
    if ((lc === 'o' || lc === 'g') && apo(i + 1)) { piece = lc === 'o' ? 'ў' : 'ғ'; n = 2; }
    else if (lc === 's' && at(i + 1) === 'h') { piece = 'ш'; n = 2; }
    else if (lc === 's' && apo(i + 1) && at(i + 2) === 'h') { piece = 'сҳ'; n = 3; }
    else if (lc === 'c' && at(i + 1) === 'h') { piece = 'ч'; n = 2; }
    else if (lc === 'y' && at(i + 1) === 'o' && apo(i + 2)) { piece = 'йў'; n = 3; }
    else if (lc === 'y' && at(i + 1) === 'o') { piece = 'ё'; n = 2; }
    else if (lc === 'y' && at(i + 1) === 'u') { piece = 'ю'; n = 2; }
    else if (lc === 'y' && at(i + 1) === 'a') { piece = 'я'; n = 2; }
    else if (lc === 'y' && at(i + 1) === 'e') { piece = 'е'; n = 2; }
    else if (lc === 'e') {
      const prev = w[i - 1];
      piece = (i === 0 || (prev && VOWELS.includes(prev)) || (prev && APOS.includes(prev))) ? 'э' : 'е';
    }
    else if (APOS.includes(c)) { piece = 'ъ'; }
    else if (CYR[lc]) piece = CYR[lc];
    if (piece == null) { out += c; i++; continue; }
    const src = w.slice(i, i + n);
    out += caseLike(src, piece);
    i += n;
  }
  return out;
}

// ------------------- Lotin → yangi alifbo -------------------
function latWordToNew(w) {
  let out = '';
  let i = 0;
  const at = (k) => (w[k] || '').toLowerCase();
  const apo = (k) => APOS.includes(w[k] || '\0');
  while (i < w.length) {
    const c = w[i];
    const lc = c.toLowerCase();
    let piece = null, n = 1;
    if ((lc === 'o' || lc === 'g') && apo(i + 1)) { piece = lc === 'o' ? 'ö' : 'ğ'; n = 2; }
    else if (lc === 's' && at(i + 1) === 'h') { piece = 'ş'; n = 2; }
    else if (lc === 'c' && at(i + 1) === 'h') { piece = 'ç'; n = 2; }
    else if (APOS.includes(c)) piece = "'";
    if (piece == null) { out += c; i++; continue; }
    out += caseLike(w.slice(i, i + n), piece);
    i += n;
  }
  return out;
}

// ------------------- Lotin (ASCII) → lotin (to'g'ri belgilar) -------------------
function latWordPretty(w) {
  let out = '';
  for (let i = 0; i < w.length; i++) {
    const c = w[i];
    if (APOS.includes(c)) {
      const p = (w[i - 1] || '').toLowerCase();
      out += (p === 'o' || p === 'g') ? OKINA : TUTUQ;
    } else out += c;
  }
  return out;
}

const WORD_RE = /[A-Za-z'`ʻʼ‘’]+/g;

// O'girilmaydigan so'zlar (tugma nomlari, brendlar)
const KEEP = new Set(['Windows', 'Win', 'Alt', 'Shift', 'Enter', 'Esc', 'Ctrl', 'Caps', 'Tab', 'Backspace', 'GitHub', 'English', 'US', 'Turkish', 'Uzbek', 'Cyrillic',
  'Q', 'KA', 'Excel', 'Telegram', 'YouTube', 'JSON', 'ASDF', 'JKL', 'CC', 'BY', 'ExcelDarsBot', 'OfisDarsBot', 'UzIELTSbot', 'SunAI', 'UzAutoCADbot', 'WebView']);

/** Lotin matnni tanlangan alifboga o'giradi. */
export function translit(text, alpha) {
  if (!text) return text;
  const f = alpha === 'cyr' ? latWordToCyr : alpha === 'new' ? latWordToNew : latWordPretty;
  return text.replace(WORD_RE, (w) => (KEEP.has(w.replace(/['`ʻʼ‘’].*$/, '')) ? w : f(w)));
}

/** Har qanday matnni mashq uchun tozalaydi (qo'shtirnoq, tire, bo'sh joylar). */
export function normalizeText(t) {
  return String(t || '')
    .replace(/\r/g, '')
    .replace(/[«»“”„]/g, '"')
    .replace(/[—–−]/g, '-')
    .replace(/…/g, '...')
    .replace(/[   \t]/g, ' ')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/ {2,}/g, ' ')
    .trim();
}

// ------------------- Harflar to'plami -------------------
export const LETTERS = {
  lat: new Set("abdefghijklmnopqrstuvxyzc'ʻʼ".split('')),
  cyr: new Set('абвгдеёжзийклмнопрстуфхцчшъьэюяўқғҳ'.split('')),
  new: new Set("abçdefgğhijklmnoöpqrsştuvxyz'".split('')),
};

// ------------------- Klaviatura tartiblari -------------------
// Har bir tugma: [oddiy, Shift bilan]
const US = {
  Backquote: ['`', '~'], Digit1: ['1', '!'], Digit2: ['2', '@'], Digit3: ['3', '#'], Digit4: ['4', '$'], Digit5: ['5', '%'],
  Digit6: ['6', '^'], Digit7: ['7', '&'], Digit8: ['8', '*'], Digit9: ['9', '('], Digit0: ['0', ')'], Minus: ['-', '_'], Equal: ['=', '+'],
  KeyQ: ['q', 'Q'], KeyW: ['w', 'W'], KeyE: ['e', 'E'], KeyR: ['r', 'R'], KeyT: ['t', 'T'], KeyY: ['y', 'Y'], KeyU: ['u', 'U'],
  KeyI: ['i', 'I'], KeyO: ['o', 'O'], KeyP: ['p', 'P'], BracketLeft: ['[', '{'], BracketRight: [']', '}'], Backslash: ['\\', '|'],
  KeyA: ['a', 'A'], KeyS: ['s', 'S'], KeyD: ['d', 'D'], KeyF: ['f', 'F'], KeyG: ['g', 'G'], KeyH: ['h', 'H'], KeyJ: ['j', 'J'],
  KeyK: ['k', 'K'], KeyL: ['l', 'L'], Semicolon: [';', ':'], Quote: ["'", '"'],
  KeyZ: ['z', 'Z'], KeyX: ['x', 'X'], KeyC: ['c', 'C'], KeyV: ['v', 'V'], KeyB: ['b', 'B'], KeyN: ['n', 'N'], KeyM: ['m', 'M'],
  Comma: [',', '<'], Period: ['.', '>'], Slash: ['/', '?'], Space: [' ', ' '],
};

const UZ_CYR = {
  ...US,
  Backquote: ['ё', 'Ё'], Digit2: ['2', '"'], Digit3: ['3', '№'], Digit4: ['4', ';'], Digit5: ['5', '%'], Digit6: ['6', ':'],
  Digit7: ['7', '?'], Digit8: ['8', '*'], Digit9: ['9', '('], Digit0: ['0', ')'], Minus: ['ғ', 'Ғ'], Equal: ['ҳ', 'Ҳ'],
  KeyQ: ['й', 'Й'], KeyW: ['ц', 'Ц'], KeyE: ['у', 'У'], KeyR: ['к', 'К'], KeyT: ['е', 'Е'], KeyY: ['н', 'Н'], KeyU: ['г', 'Г'],
  KeyI: ['ш', 'Ш'], KeyO: ['ў', 'Ў'], KeyP: ['з', 'З'], BracketLeft: ['х', 'Х'], BracketRight: ['ъ', 'Ъ'], Backslash: ['\\', '/'],
  KeyA: ['ф', 'Ф'], KeyS: ['қ', 'Қ'], KeyD: ['в', 'В'], KeyF: ['а', 'А'], KeyG: ['п', 'П'], KeyH: ['р', 'Р'], KeyJ: ['о', 'О'],
  KeyK: ['л', 'Л'], KeyL: ['д', 'Д'], Semicolon: ['ж', 'Ж'], Quote: ['э', 'Э'],
  KeyZ: ['я', 'Я'], KeyX: ['ч', 'Ч'], KeyC: ['с', 'С'], KeyV: ['м', 'М'], KeyB: ['и', 'И'], KeyN: ['т', 'Т'], KeyM: ['ь', 'Ь'],
  Comma: ['б', 'Б'], Period: ['ю', 'Ю'], Slash: ['.', ','],
};

const TR_Q = {
  ...US,
  Backquote: ['"', 'é'], Digit1: ['1', '!'], Digit2: ['2', "'"], Digit3: ['3', '^'], Digit4: ['4', '+'], Digit5: ['5', '%'],
  Digit6: ['6', '&'], Digit7: ['7', '/'], Digit8: ['8', '('], Digit9: ['9', ')'], Digit0: ['0', '='], Minus: ['*', '?'], Equal: ['-', '_'],
  KeyI: ['ı', 'I'], BracketLeft: ['ğ', 'Ğ'], BracketRight: ['ü', 'Ü'], Backslash: [',', ';'],
  Semicolon: ['ş', 'Ş'], Quote: ['i', 'İ'], Comma: ['ö', 'Ö'], Period: ['ç', 'Ç'], Slash: ['.', ':'],
};

export const LAYOUTS = { lat: US, cyr: UZ_CYR, new: TR_Q };

export const KB_ROWS = [
  ['Backquote', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal', 'Backspace'],
  ['Tab', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight', 'Backslash'],
  ['CapsLock', 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote', 'Enter'],
  ['ShiftLeft', 'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash', 'ShiftRight'],
  ['Space'],
];

export const KEY_WIDTH = { Backspace: 2, Tab: 1.5, Backslash: 1.5, CapsLock: 1.75, Enter: 2.25, ShiftLeft: 2.25, ShiftRight: 2.75, Space: 7 };
export const SPECIAL_LABEL = { Backspace: '⌫', Tab: 'Tab', CapsLock: 'Caps', Enter: 'Enter', ShiftLeft: 'Shift', ShiftRight: 'Shift', Space: '' };

// Barmoqlar: 0 chap kichik ... 3 chap ko'rsatkich, 4 o'ng ko'rsatkich ... 7 o'ng kichik, 8 bosh barmoq
export const FINGER = {};
const F = [
  ['Backquote Digit1 KeyQ KeyA KeyZ Tab CapsLock ShiftLeft', 0],
  ['Digit2 KeyW KeyS KeyX', 1],
  ['Digit3 KeyE KeyD KeyC', 2],
  ['Digit4 Digit5 KeyR KeyT KeyF KeyG KeyV KeyB', 3],
  ['Digit6 Digit7 KeyY KeyU KeyH KeyJ KeyN KeyM', 4],
  ['Digit8 KeyI KeyK Comma', 5],
  ['Digit9 KeyO KeyL Period', 6],
  ['Digit0 Minus Equal Backspace KeyP BracketLeft BracketRight Backslash Semicolon Quote Enter Slash ShiftRight', 7],
  ['Space', 8],
];
for (const [codes, f] of F) for (const c of codes.split(' ')) FINGER[c] = f;

export const FINGER_NAME = [
  "chap qo'l, kichik barmoq", "chap qo'l, nomsiz barmoq", "chap qo'l, o'rta barmoq", "chap qo'l, ko'rsatkich barmoq",
  "o'ng qo'l, ko'rsatkich barmoq", "o'ng qo'l, o'rta barmoq", "o'ng qo'l, nomsiz barmoq", "o'ng qo'l, kichik barmoq", 'bosh barmoq',
];

const REVERSE = {};
export function keyFor(alpha, ch) {
  if (!REVERSE[alpha]) {
    const m = new Map();
    for (const [code, [n, s]] of Object.entries(LAYOUTS[alpha])) {
      if (!m.has(n)) m.set(n, { code, shift: false });
      if (!m.has(s)) m.set(s, { code, shift: true });
    }
    if (alpha === 'lat') for (const a of 'ʻʼ‘’') m.set(a, { code: 'Quote', shift: false });
    if (alpha === 'new') { for (const a of 'ʼ’') m.set(a, { code: 'Digit2', shift: true }); m.set('I', { code: 'KeyI', shift: true }); }
    REVERSE[alpha] = m;
  }
  return REVERSE[alpha].get(ch) || null;
}

/** Kiritilgan belgi kutilgan belgiga mosmi. */
export function charMatches(expected, typed, alpha, apostropheEq) {
  if (typed === expected) return true;
  if (APOS.includes(expected)) {
    if (!APOS.includes(typed)) return false;
    if (apostropheEq) return true;
    // qoidaga qat'iy rioya: oʻ/gʻ uchun ʻ yoki ‘, tutuq uchun ʼ yoki ’
    if (expected === 'ʻ' || expected === '‘') return typed === 'ʻ' || typed === '‘';
    if (expected === 'ʼ' || expected === '’') return typed === 'ʼ' || typed === '’';
    return false;
  }
  if (alpha === 'new' && expected === 'I' && typed === 'İ') return true;
  if (expected === '"' && '«»“”'.includes(typed)) return true;
  return false;
}

export { isLetter };
