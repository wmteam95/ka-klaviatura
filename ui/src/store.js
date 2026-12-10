// Foydalanuvchi ma'lumotlari: sozlamalar, darslar natijasi, mashqlar tarixi, xatolar statistikasi.
// %LocalAppData%\KAKlaviatura\data.json da saqlanadi (yangilanishda o'chmaydi).
import { call } from './bridge.js';

const DEFAULTS = {
  settings: {
    alphabet: 'lat',
    theme: 'light',
    unit: 'cpm',          // cpm = belgi/daq, wpm = so'z/daq
    apostropheEq: true,   // tutuq belgilarini teng hisoblash
    showKeyboard: true,
    sound: false,
    autoUpdate: true,
    fontSize: 'm',
  },
  lessons: { lat: {}, cyr: {}, new: {} },   // { "1": { passed, bestCpm, bestAcc, tries } }
  sessions: [],                            // oxirgi mashqlar
  keys: { lat: {}, cyr: {}, new: {} },      // { "a": { n, e } }
  daily: {},                               // { "2026-12-10": soniyalar }
  customTexts: [],                         // [{ id, title, text, added }]
  doneTexts: {},                           // { id: eng yaxshi tezlik }
};

export const state = structuredClone(DEFAULTS);
const listeners = new Set();
export const onChange = (fn) => listeners.add(fn);

function merge(target, src) {
  for (const k in src) {
    if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k]) && target[k] && typeof target[k] === 'object' && !Array.isArray(target[k])) merge(target[k], src[k]);
    else target[k] = src[k];
  }
}

export async function load() {
  try {
    const raw = await call('loadData');
    if (raw) merge(state, JSON.parse(raw));
  } catch (e) { console.warn('loadData', e); }
}

let timer = null;
export function save(now = false) {
  clearTimeout(timer);
  const run = () => call('saveData', { json: JSON.stringify({ ...state, savedAt: new Date().toISOString(), v: 1 }) }).catch((e) => console.warn('saveData', e));
  if (now) return run();
  timer = setTimeout(run, 400);
}

export function setSetting(key, value) {
  state.settings[key] = value;
  save();
  listeners.forEach((fn) => fn(key, value));
}

export const S = () => state.settings;

export function todayKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function fmtDate(iso) {
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** Mashq natijasini saqlash. */
export function recordSession(r) {
  const s = state;
  s.sessions.push({ ...r, date: new Date().toISOString() });
  if (s.sessions.length > 2000) s.sessions.splice(0, s.sessions.length - 2000);
  const day = todayKey();
  s.daily[day] = (s.daily[day] || 0) + Math.round(r.secs);
  const keys = s.keys[r.alpha] || (s.keys[r.alpha] = {});
  for (const [ch, v] of Object.entries(r.keyStats || {})) {
    const k = keys[ch] || (keys[ch] = { n: 0, e: 0 });
    k.n += v.n; k.e += v.e;
  }
  if (r.mode === 'lesson') {
    const L = s.lessons[r.alpha] || (s.lessons[r.alpha] = {});
    const cur = L[r.lesson] || { passed: false, bestCpm: 0, bestAcc: 0, tries: 0 };
    cur.tries++;
    cur.bestCpm = Math.max(cur.bestCpm, r.cpm);
    cur.bestAcc = Math.max(cur.bestAcc, r.acc);
    if (r.passed) cur.passed = true;
    L[r.lesson] = cur;
  }
  if (r.mode === 'text' && r.textId) s.doneTexts[r.textId] = Math.max(s.doneTexts[r.textId] || 0, r.cpm);
  delete s.sessions[s.sessions.length - 1].keyStats;
  save(true);
}

/** Zaif harflar: xato ulushi eng yuqori bo'lganlari. */
export function weakChars(alpha, n = 4) {
  const keys = state.keys[alpha] || {};
  return Object.entries(keys)
    .filter(([ch, v]) => v.n >= 15 && v.e > 0 && ch.trim())
    .map(([ch, v]) => [ch, v.e / v.n])
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([ch]) => ch);
}

export function streak() {
  let n = 0;
  const d = new Date();
  if (!state.daily[todayKey(d)]) d.setDate(d.getDate() - 1);
  while (state.daily[todayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function resetStats() {
  state.lessons = { lat: {}, cyr: {}, new: {} };
  state.sessions = [];
  state.keys = { lat: {}, cyr: {}, new: {} };
  state.daily = {};
  state.doneTexts = {};
  save(true);
}

export function exportJson() {
  return JSON.stringify({ app: 'KA Klaviatura', v: 1, exportedAt: new Date().toISOString(), ...state }, null, 2);
}

export function importJson(text) {
  const obj = JSON.parse(text);
  if (!obj || typeof obj !== 'object' || !obj.settings) throw new Error('Bu fayl KA Klaviatura zaxira nusxasi emas');
  const fresh = structuredClone(DEFAULTS);
  merge(fresh, obj);
  delete fresh.app; delete fresh.exportedAt;
  Object.keys(state).forEach((k) => delete state[k]);
  Object.assign(state, fresh);
  save(true);
}

/** Tezlikni tanlangan birlikda. */
export function speed(cpm) {
  return S().unit === 'wpm' ? Math.round(cpm / 5) : Math.round(cpm);
}
export const unitLabel = () => (S().unit === 'wpm' ? "so'z/daq" : 'belgi/daq');
