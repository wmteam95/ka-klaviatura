// Darslar: 32 dars, 5 bosqich. Harf darslari tugma joylari (event.code) bo'yicha tuziladi,
// shuning uchun bir xil dars uch alifboda ham to'g'ri ishlaydi.
import { LAYOUTS, LETTERS, translit, APOS } from './alphabet.js';
import { WORDS, PROVERBS, NUMBER_SENTENCES } from './words.js';
import { TEXTS } from './texts.js';

export const PASS_ACC = 95;

export const STAGES = [
  { n: 1, title: 'Asosiy qator', from: 1, to: 6 },
  { n: 2, title: 'Yuqori qator', from: 7, to: 13 },
  { n: 3, title: 'Pastki qator', from: 14, to: 19 },
  { n: 4, title: 'Raqamlar qatori', from: 20, to: 23 },
  { n: 5, title: "Katta harflar, tinish belgilari va gaplar", from: 24, to: 32 },
];

// kind: keys — yangi tugmalar; review — takrorlash; special — maxsus mashq
const DEF = [
  { keys: ['KeyF', 'KeyJ'] },
  { keys: ['KeyD', 'KeyK'] },
  { keys: ['KeyS', 'KeyL'] },
  { keys: ['KeyA', 'Semicolon'] },
  { keys: ['KeyG', 'KeyH'] },
  { keys: ['Quote'], review: true },
  { keys: ['KeyE', 'KeyI'] },
  { keys: ['KeyR', 'KeyU'] },
  { keys: ['KeyT', 'KeyY'] },
  { keys: ['KeyW', 'KeyO'] },
  { keys: ['KeyQ', 'KeyP'] },
  { keys: ['BracketLeft', 'BracketRight', 'Minus', 'Equal'] },
  { keys: [], review: true, title: 'Yuqori qator takrori' },
  { keys: ['KeyV', 'KeyM'] },
  { keys: ['KeyC', 'KeyN'] },
  { keys: ['KeyX', 'KeyB'] },
  { keys: ['KeyZ', 'Comma'] },
  { keys: ['Period', 'Slash', 'Backslash', 'Backquote'] },
  { keys: [], review: true, title: 'Barcha harflar takrori' },
  { special: 'digits1', title: 'Raqamlar: 1 2 3 4 5' },
  { special: 'digits2', title: 'Raqamlar: 6 7 8 9 0' },
  { special: 'numsent', title: 'Raqamli gaplar' },
  { special: 'review-all', title: 'Raqamlar va so\'zlar takrori' },
  { special: 'caps', title: 'Katta harflar (Shift)' },
  { special: 'punct', title: 'Tinish belgilari' },
  { special: 'proverbs', title: 'Maqollar' },
  { special: 'top', title: "Eng ko'p ishlatiladigan so'zlar" },
  { special: 'long', title: "Uzun so'zlar" },
  { special: 'sentences', title: 'Qisqa gaplar' },
  { special: 'speed', title: 'Tezlik mashqi' },
  { special: 'exam', title: 'Yakuniy imtihon' },
];
DEF.push({ special: 'exam2', title: 'Katta imtihon' });
export const LESSON_COUNT = DEF.length; // 32

const CODE_LABEL = (code) => code.replace(/^Key|^Digit/, '');

function lettersOf(codes, alpha) {
  const L = LAYOUTS[alpha];
  const set = new Set();
  for (const c of codes) {
    const ch = L[c]?.[0];
    if (ch && ch !== "'" && LETTERS[alpha].has(ch)) set.add(ch);
  }
  return set;
}

function cumulative(n) {
  const codes = [];
  for (let i = 0; i < Math.min(n, 19); i++) codes.push(...(DEF[i].keys || []));
  return codes;
}

// So'zlar ro'yxati alifbo bo'yicha (kichik harflarda)
const wordCache = {};
export function wordsFor(alpha) {
  if (!wordCache[alpha]) {
    const seen = new Set();
    wordCache[alpha] = WORDS.map((w) => translit(w, alpha).toLowerCase()).filter((w) => !seen.has(w) && seen.add(w));
  }
  return wordCache[alpha];
}

const usable = (w, set) => [...w].every((ch) => set.has(ch) || (APOS.includes(ch) && set.has("'")));

export function lessonInfo(n, alpha) {
  const d = DEF[n - 1];
  const stage = STAGES.find((s) => n >= s.from && n <= s.to);
  if (d.special) return { n, stage, title: d.title, keys: '', special: d.special };
  const newSet = lettersOf(d.keys, alpha);
  let title = d.title;
  let keysLabel = '';
  if (!title) {
    const shown = [...newSet].filter((c) => c !== "'");
    if (shown.length) {
      title = shown.map((c) => (c.length === 1 ? c.toUpperCase() : c)).join(', ') + (shown.length > 1 ? ' harflari' : ' harfi');
      keysLabel = d.keys.map((c) => LAYOUTS[alpha][c]?.[0] || CODE_LABEL(c)).join(' ');
    } else {
      title = 'Takrorlash';
    }
  }
  if (!keysLabel) keysLabel = [...lettersOf(cumulative(n), alpha)].slice(-8).join(' ');
  return { n, stage, title, keys: keysLabel, special: null };
}

export function allLessons(alpha) {
  return DEF.map((_, i) => lessonInfo(i + 1, alpha));
}

// ------------------- Mashq matnini tuzish -------------------
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

function drills(chars, base) {
  const out = [];
  const cs = [...chars];
  for (const c of cs) out.push(c + c + c);
  for (let i = 0; i < 6; i++) {
    const len = 2 + Math.floor(Math.random() * 3);
    let s = '';
    for (let k = 0; k < len; k++) s += Math.random() < 0.6 ? rnd(cs) : rnd(base);
    out.push(s);
  }
  return out;
}

function pseudo(set, prefer, count) {
  const all = [...set].filter((c) => c !== "'");
  const out = [];
  for (let i = 0; i < count; i++) {
    const len = 2 + Math.floor(Math.random() * 4);
    let s = '';
    for (let k = 0; k < len; k++) s += prefer.length && Math.random() < 0.45 ? rnd(prefer) : rnd(all);
    out.push(s);
  }
  return out;
}

function takeWords(list, target) {
  const out = [];
  let len = 0;
  let pool = shuffle(list);
  let i = 0;
  while (len < target && pool.length) {
    if (i && i % pool.length === 0) pool = shuffle(pool);
    const w = pool[i % pool.length];
    out.push(w);
    len += w.length + 1;
    i++;
  }
  return out;
}

function sentencesFromTexts(alpha, maxLen) {
  const out = [];
  for (const t of TEXTS) for (const s of t.text.split(/(?<=[.!?])\s+/)) if (s.length <= maxLen) out.push(translit(s, alpha));
  return out;
}

function joinUntil(list, target) {
  const out = [];
  let len = 0;
  for (const s of shuffle(list)) { if (len > target) break; out.push(s); len += s.length + 1; }
  return out.join(' ');
}

export function buildLesson(n, alpha) {
  const d = DEF[n - 1];
  const words = wordsFor(alpha);
  if (!d.special) {
    const codes = cumulative(n);
    const set = lettersOf(codes, alpha);
    if (alpha === 'lat' && codes.includes('KeyO')) set.add("'");
    const newSet = lettersOf(d.keys, alpha);
    const ok = words.filter((w) => usable(w, set));
    const withNew = ok.filter((w) => [...newSet].some((c) => w.includes(c)));
    const parts = [];
    if (newSet.size && !d.review) parts.push(...drills(newSet, [...set]));
    const target = 190;
    let pool = withNew.length >= 6 ? withNew.concat(ok.slice(0, 30)) : ok;
    if (pool.length < 8) pool = pool.concat(pseudo(set, [...newSet], 24 - pool.length));
    parts.push(...takeWords(pool, target - parts.join(' ').length));
    return parts.join(' ');
  }
  const cap = (w) => w[0].toUpperCase() + w.slice(1);
  switch (d.special) {
    case 'digits1':
    case 'digits2': {
      const ds = d.special === 'digits1' ? '12345' : '67890';
      const nums = [];
      for (let i = 0; i < 14; i++) { let s = ''; const L = 1 + Math.floor(Math.random() * 3); for (let k = 0; k < L; k++) s += rnd([...ds]); nums.push(s); }
      const mix = takeWords(words.slice(0, 200), 70).map((w) => rnd(nums) + ' ' + w);
      return [...[...ds].map((c) => c + c + c), ...nums.slice(0, 6), ...mix].join(' ');
    }
    case 'numsent':
      return joinUntil(NUMBER_SENTENCES.map((s) => translit(s, alpha)), 200);
    case 'review-all': {
      const ws = takeWords(words, 200);
      return ws.map((w, i) => (i % 4 === 3 ? String(10 + Math.floor(Math.random() * 990)) : w)).join(' ');
    }
    case 'caps':
      return takeWords(words, 190).map((w, i) => (i % 2 === 0 ? cap(w) : w)).join(' ');
    case 'punct': {
      const ws = takeWords(words, 190);
      const marks = ['.', ',', '!', '?', ':', ';'];
      return ws.map((w, i) => (i % 3 === 2 ? w + rnd(marks) : w)).join(' ');
    }
    case 'proverbs':
      return joinUntil(PROVERBS.map((s) => translit(s, alpha)), 230);
    case 'top':
      return takeWords(words.slice(0, 80), 220).join(' ');
    case 'long':
      return takeWords(words.filter((w) => w.length >= 7), 220).join(' ');
    case 'sentences':
      return joinUntil(sentencesFromTexts(alpha, 90), 240);
    case 'speed':
      return takeWords(words.filter((w) => w.length <= 5).slice(0, 120), 260).join(' ');
    case 'exam':
      return joinUntil(sentencesFromTexts(alpha, 160), 300);
    case 'exam2':
      return translit(rnd(TEXTS).text, alpha);
    default:
      return takeWords(words, 200).join(' ');
  }
}

// Moslashuvchan mashq: zaif harflar ko'p uchraydigan so'zlar
export function buildAdaptive(alpha, weak) {
  const words = wordsFor(alpha);
  const chars = weak.length ? weak : ['a', 'o', 'e'];
  const pool = words.filter((w) => chars.some((c) => w.includes(c)));
  return takeWords(pool.length > 10 ? pool : words, 240).join(' ');
}
