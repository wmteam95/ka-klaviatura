// KA Klaviatura — asosiy ilova
import { ALPHABETS, ALPHA_LABEL, translit, normalizeText, LAYOUTS, KB_ROWS } from './alphabet.js';
import { STAGES, PASS_ACC, allLessons, buildLesson, buildAdaptive, LESSON_COUNT } from './lessons.js';
import { TEXTS, TEXT_SOURCE } from './texts.js';
import { PROJECTS, AUTHOR } from './projects.js';
import { call, isHost } from './bridge.js';
import * as store from './store.js';
import { state, S, setSetting, speed, unitLabel, fmtDate, todayKey, weakChars, streak } from './store.js';
import { h, tr, raw, icon, $, toast, modal, closeModal } from './util.js';
import { createTrainer, renderKeyboard, LAYOUT_NAME } from './typing.js';

const ARTICLE_URL = 'https://umaxmudov.uz/blog/yangi-ozbek-alifbosida-kompyuterda-qanday-yozamiz-eng-oson-yechim';
const REPO_URL = 'https://github.com/wmteam95/ka-klaviatura';
const NEEDED_LAYOUT = { cyr: { lang: '0843', device: '0843' }, new: { lang: '041F', device: '041F' } };

export const THEMES = [
  { id: 'light', name: "Yorug'", note: 'default', bg: '#F6F7F9' },
  { id: 'dark', name: 'Tun', note: "qorong'i xona uchun", bg: '#16181D' },
  { id: 'paper', name: "Qog'oz", note: "ko'z uchun qulay", bg: '#F4ECD8' },
  { id: 'ocean', name: 'Moviy', note: 'tungi ish uchun', bg: '#0F2238' },
  { id: 'terminal', name: 'Terminal', note: 'retro uslub', bg: '#0B0F0C' },
];

let route = 'home';
let trainer = null;
let appVersion = '1.0.0';
let layoutInfo = null; // null = tekshirilmagan
let updateInfo = null;
let projects = PROJECTS;

const app = () => $('#app');

// ======================= Ishga tushirish =======================
async function init() {
  await store.load();
  applyTheme();
  try { appVersion = (await call('appInfo')).version || appVersion; } catch { /* */ }
  await checkLayouts();
  render();
  if (S().autoUpdate) setTimeout(() => checkUpdate(false), 2500);
  refreshProjects();
}

function applyTheme() {
  document.documentElement.dataset.theme = S().theme;
}

async function checkLayouts() {
  try { layoutInfo = await call('layouts'); } catch { layoutInfo = null; }
}

function layoutMissing(alpha = S().alphabet) {
  const need = NEEDED_LAYOUT[alpha];
  if (!need || !layoutInfo || !isHost) return false;
  return !layoutInfo.some((l) => l.lang === need.lang && (l.device === need.device || alpha === 'cyr'));
}

async function checkUpdate(manual) {
  try {
    const r = await call('checkUpdate');
    updateInfo = r;
    if (r.hasUpdate) renderUpdateBanner();
    else if (manual) toast(tr("Sizda eng so'nggi versiya o'rnatilgan") + ` (v${r.current})`, 'ok');
    return r;
  } catch (e) {
    if (manual) toast(tr("Yangilanishni tekshirib bo'lmadi: internet aloqasini tekshiring"), 'err');
    return null;
  }
}

async function installUpdate() {
  if (!updateInfo?.url) return;
  toast(tr('Yangi versiya yuklab olinmoqda…'));
  try { await call('installUpdate', { url: updateInfo.url, version: updateInfo.latest }); }
  catch (e) { toast(tr(e.message), 'err'); }
}

function renderUpdateBanner() {
  const b = $('#updateBanner');
  if (!b || !updateInfo?.hasUpdate) return;
  b.innerHTML = '';
  b.append(h('span', null, tr('Yangi versiya mavjud: ') + 'v' + updateInfo.latest),
    h('button', { class: 'btn small primary', onClick: installUpdate }, 'Yangilash'),
    h('button', { class: 'btn small ghost', onClick: () => b.classList.add('hidden') }, 'Keyinroq'));
  b.classList.remove('hidden');
}

// Ro'yxat bitta joydan olinadi: https://wmteam95.github.io (apps.json + projects.json).
// Oxirgi muvaffaqiyatli nusxa saqlanadi, internet bo'lmasa o'shanisi ko'rsatiladi.
const SITE = 'https://wmteam95.github.io';
const PROJ_CACHE = 'projects-cache-v1';
function appsToGroup(list) {
  const all = { abbr: 'VM', title: 'Barcha dasturlar', desc: 'Windows va Android dasturlari bitta sahifada', color: '#0B0D12', links: [{ label: 'Sahifa', url: SITE }] };
  return [all, ...list.filter((a) => a && a.name && a.url).map((a) => ({
    abbr: a.abbr || a.name.slice(0, 2).toUpperCase(),
    title: a.name,
    desc: [a.tagline, a.platform].filter(Boolean).join(' · '),
    color: a.color || '#3E5BD8',
    links: [{ label: 'Yuklab olish', url: a.url }],
  }))];
}
function applyProjects(g, rerender) {
  if (!g || !Array.isArray(g.apps)) return;
  projects = { channels: g.channels || projects.channels, sites: g.sites || projects.sites, apps: g.apps };
  if (rerender && route === 'projects') render();
}
try { applyProjects(JSON.parse(localStorage.getItem(PROJ_CACHE) || 'null'), false); } catch { /* bo'sh */ }

async function refreshProjects() {
  if (!navigator.onLine) return;
  try {
    const [ra, rp] = await Promise.all([fetch(SITE + '/apps.json', { cache: 'no-store' }), fetch(SITE + '/projects.json', { cache: 'no-store' })]);
    if (!ra.ok) return;
    const apps = await ra.json();
    const pj = rp.ok ? await rp.json() : {};
    if (!Array.isArray(apps) || !apps.length) return;
    const g = { channels: pj.channels, sites: pj.sites, apps: appsToGroup(apps) };
    try { localStorage.setItem(PROJ_CACHE, JSON.stringify(g)); } catch { /* joy yo'q */ }
    applyProjects(g, true);
  } catch { /* oflayn */ }
}

const open = (url) => call('openExternal', { url });

// ======================= Asosiy karkas =======================
const NAV = [
  ['home', 'home', 'Bosh sahifa'],
  ['lessons', 'lessons', 'Darslar'],
  ['texts', 'text', 'Real matn'],
  ['stats', 'stats', 'Statistika'],
  ['settings', 'settings', 'Sozlamalar'],
];
const NAV2 = [
  ['about', 'info', 'Dastur haqida'],
  ['author', 'user', 'Muallif'],
  ['projects', 'grid', 'Boshqa loyihalar'],
];

export function go(r) {
  if (trainer) { trainer.destroy(); trainer = null; }
  route = r;
  render();
}

function render() {
  if (trainer) { trainer.destroy(); trainer = null; }
  const root = app();
  root.innerHTML = '';
  const nav = h('nav', { class: 'side', 'aria-label': 'Asosiy menyu' },
    h('div', { class: 'brand' },
      h('img', { src: 'logo.png', alt: '', class: 'brand-logo' }),
      h('div', { class: 'brand-text' }, h('strong', null, raw('KA Klaviatura')), h('span', null, 'tez yozish mashqi'))),
    NAV.map(([id, ic, label]) => h('button', { class: 'nav-item' + (route === id ? ' active' : ''), onClick: () => go(id) }, icon(ic), h('span', null, label))),
    h('div', { class: 'nav-sep' }),
    NAV2.map(([id, ic, label]) => h('button', { class: 'nav-item small' + (route === id ? ' active' : ''), onClick: () => go(id) }, icon(ic, 16), h('span', null, label))),
    h('span', { class: 'spacer' }),
    h('button', { class: 'alpha-box', onClick: () => go('settings'), title: 'Alifboni almashtirish' },
      h('span', { class: 'label' }, 'Alifbo'),
      h('strong', null, raw(ALPHA_LABEL[S().alphabet]))),
    h('span', { class: 'version' }, raw('v' + appVersion)));
  const main = h('main', { class: 'content', id: 'content' });
  root.append(nav, h('div', { class: 'main-col' }, h('div', { class: 'update-banner hidden', id: 'updateBanner' }), main));
  const pages = { home: pageHome, lessons: pageLessons, texts: pageTexts, stats: pageStats, settings: pageSettings, about: pageAbout, author: pageAuthor, projects: pageProjects };
  (pages[route] || pageHome)(main);
  if (updateInfo?.hasUpdate) renderUpdateBanner();
  main.scrollTop = 0;
}

function layoutAlert(alpha = S().alphabet) {
  if (!layoutMissing(alpha)) return null;
  const isNew = alpha === 'new';
  return h('div', { class: 'alert warn', role: 'alert' },
    icon('warn', 22),
    h('div', { class: 'grow' },
      h('strong', null, isNew ? 'Kompyuteringizda Turk (Q) klaviaturasi topilmadi' : "Kompyuteringizda O'zbek (kirill) klaviaturasi topilmadi"),
      h('span', null, isNew
        ? "Yangi alifbodagi ş, ç, ğ, ö harflari shu klaviatura orqali yoziladi. Uni Windows sozlamalaridan qo'shing."
        : "Kirill alifbosida yozish uchun Windows'ga \"Uzbek (Cyrillic)\" klaviaturasini qo'shing: Sozlamalar → Vaqt va til → Til va mintaqa → Til qo'shish → O'zbek (kirill).")),
    isNew ? h('button', { class: 'btn warn-btn', onClick: () => open(ARTICLE_URL) }, "Qo'llanmani ochish") : null,
    h('button', { class: 'btn ghost', onClick: () => call('openLanguageSettings').catch(() => {}) }, 'Til sozlamalari'),
    h('button', { class: 'btn ghost', onClick: async () => { await checkLayouts(); render(); toast(layoutMissing(alpha) ? tr('Hali topilmadi') : tr('Klaviatura topildi!'), layoutMissing(alpha) ? 'err' : 'ok'); } }, 'Qayta tekshirish'));
}

// ======================= Bosh sahifa =======================
function alphaSessions() { return state.sessions.filter((s) => s.alpha === S().alphabet); }

function nextLesson() {
  const L = state.lessons[S().alphabet] || {};
  for (let n = 1; n <= LESSON_COUNT; n++) if (!L[n]?.passed) return n;
  return LESSON_COUNT;
}

function pageHome(m) {
  const ses = alphaSessions();
  const best = ses.reduce((a, s) => Math.max(a, s.cpm), 0);
  const last = ses.slice(-20);
  const acc = last.length ? last.reduce((a, s) => a + s.acc, 0) / last.length : 0;
  const today = Math.round((state.daily[todayKey()] || 0) / 60);
  const passed = Object.values(state.lessons[S().alphabet] || {}).filter((x) => x.passed).length;
  const nl = nextLesson();
  const info = allLessons(S().alphabet)[nl - 1];
  const weak = weakChars(S().alphabet);

  put(m, 
    layoutAlert(),
    h('header', { class: 'page-head row' },
      h('div', null, h('h1', null, 'Xush kelibsiz!'), h('p', { class: 'muted' }, today >= 15 ? "Bugungi maqsad bajarildi. Zo'r!" : 'Bugun ham 15 daqiqa mashq qilamizmi?')),
      h('button', { class: 'btn primary lg', onClick: () => startLesson(nl) }, 'Mashqni davom ettirish')),
    h('section', { class: 'grid2' },
      h('button', { class: 'card mode-card', onClick: () => go('lessons') },
        h('div', { class: 'row between' }, h('span', { class: 'eyebrow' }, '1-rejim'), h('span', { class: 'muted small' }, `${passed} / ${LESSON_COUNT} ` + tr('dars'))),
        h('h2', null, 'Darslar'),
        h('p', { class: 'muted' }, "10 barmoq usulini noldan o'rganing: asosiy qatordan boshlab, harflar asta-sekin qo'shiladi. Xato ko'p bo'lgan harflar alohida mashq qilinadi."),
        h('div', { class: 'bar' }, h('div', { class: 'fill', style: { width: (passed / LESSON_COUNT) * 100 + '%' } })),
        h('span', { class: 'small' }, 'Keyingi: ', h('b', null, `${nl}-` + tr('dars') + ' — ', info.title))),
      h('button', { class: 'card mode-card', onClick: () => go('texts') },
        h('div', { class: 'row between' }, h('span', { class: 'eyebrow' }, '2-rejim'), h('span', { class: 'muted small' }, `${TEXTS.length + state.customTexts.length} ` + tr('ta matn'))),
        h('h2', null, 'Real matn'),
        h('p', { class: 'muted' }, "Haqiqiy matnlarni qayta yozing: tarix, tabiat, kompyuter, hayot haqida. Matn uzunligini tanlang yoki o'z matningizni qo'shing."),
        h('div', { class: 'chips' }, h('span', { class: 'chip' }, 'Qisqa'), h('span', { class: 'chip' }, "O'rta"), h('span', { class: 'chip' }, 'Uzun')),
        h('span', { class: 'small' }, 'Tasodifiy matn bilan boshlash →'))),
    h('section', { class: 'grid4' },
      tile('Eng yaxshi tezlik', best ? speed(best) : '—', best ? unitLabel() : ''),
      tile("O'rtacha aniqlik", last.length ? acc.toFixed(1).replace('.', ',') + '%' : '—', ''),
      tile('Bugungi mashq', String(today), 'daqiqa'),
      tile('Ketma-ket kunlar', String(streak()), 'kun')),
    h('section', { class: 'card row weak' },
      h('strong', null, "Ko'p xato qilinayotgan harflar:"),
      weak.length ? weak.map((c) => h('span', { class: 'kchip' }, raw(c))) : h('span', { class: 'muted' }, "Hali yetarli ma'lumot yo'q — bir necha mashqdan keyin shu yerda ko'rinadi."),
      h('span', { class: 'spacer' }),
      weak.length ? h('button', { class: 'link', onClick: startAdaptive }, 'Shu harflarga mashq →') : null),
  );
}

function tile(label, value, unit) {
  return h('div', { class: 'card tile' }, h('span', { class: 'muted small' }, label), h('span', { class: 'tile-v' }, raw(value), unit ? h('small', null, ' ' + tr(unit)) : null));
}

// ======================= Darslar =======================
function pageLessons(m) {
  const alpha = S().alphabet;
  const L = state.lessons[alpha] || {};
  const list = allLessons(alpha);
  const nl = nextLesson();
  const weak = weakChars(alpha);
  const left = h('div', { class: 'grow col gap20' },
    h('header', { class: 'page-head' }, h('h1', null, 'Darslar'), h('p', { class: 'muted' }, `${LESSON_COUNT} ` + tr(`ta dars, 5 bosqich. Darsdan o'tish uchun: aniqlik ${PASS_ACC}% va undan yuqori.`))),
    STAGES.map((st) => {
      const items = list.slice(st.from - 1, st.to);
      const done = items.filter((l) => L[l.n]?.passed).length;
      return h('section', { class: 'col gap10' },
        h('div', { class: 'row between' }, h('h2', { class: 'h2' }, `${st.n}-` + tr('bosqich') + ': ', st.title), h('span', { class: 'muted small' }, `${done} / ${items.length} ` + tr('bajarildi'))),
        h('div', { class: 'grid-lessons' }, items.map((l) => {
          const r = L[l.n];
          const cur = l.n === nl;
          return h('button', { class: 'lesson' + (cur ? ' current' : '') + (r?.passed ? ' passed' : ''), onClick: () => startLesson(l.n) },
            h('div', { class: 'row between small' }, h('span', { class: 'muted' }, `${l.n}-` + tr('dars')),
              r?.passed ? h('span', { class: 'ok' }, icon('check', 14), raw(` ${speed(r.bestCpm)} · ${Math.round(r.bestAcc)}%`))
                : cur ? h('span', { class: 'pill' }, 'Navbatdagi') : r ? h('span', { class: 'muted' }, raw(Math.round(r.bestAcc) + '%')) : h('span', { class: 'muted' }, 'Ochiq')),
            h('strong', null, l.title),
            l.keys ? h('span', { class: 'mono muted small' }, raw(l.keys)) : null);
        })));
    }));
  const aside = h('aside', { class: 'aside' },
    h('div', { class: 'card accent-card' },
      h('span', { class: 'eyebrow light' }, 'Moslashuvchan mashq'),
      h('strong', { class: 'big' }, 'Zaif harflaringizga maxsus mashq'),
      h('p', null, "Dastur xatolaringizni hisoblab, qiyin harflar ko'p uchraydigan so'zlardan mashq tuzadi."),
      h('div', { class: 'chips' }, (weak.length ? weak : []).map((c) => h('span', { class: 'kchip light' }, raw(c)))),
      h('button', { class: 'btn white', onClick: startAdaptive }, 'Boshlash')),
    h('div', { class: 'card col gap8' },
      h('strong', null, 'Alifboga qarab darslar'),
      h('p', { class: 'muted small' }, "Darslar tugmalar joyi bo'yicha tuzilgan. Lotin: ASDF / JKL qatori. Kirill: ФҚВА / ОЛДЖ qatori. Yangi alifbo: Turk Q klaviaturasi (ş, ğ, ö, ç va i tugmalari alohida darslarda)."),
      h('button', { class: 'link', onClick: () => go('settings') }, 'Alifboni almashtirish →')));
  put(m, layoutAlert(), h('div', { class: 'row top gap24' }, left, aside));
}

// ======================= Real matnlar =======================
let textFilter = 'all';
let topicFilter = 'all';
const lenClass = (n) => (n <= 340 ? 'short' : n <= 440 ? 'mid' : 'long');
const LEN_NAME = { short: 'Qisqa', mid: "O'rta", long: 'Uzun' };

function allTexts() {
  const alpha = S().alphabet;
  const builtin = TEXTS.map((t) => ({ ...t, custom: false, shown: translit(normalizeText(t.text), alpha), titleShown: t.title }));
  const custom = state.customTexts.map((t) => ({ ...t, topic: "O'z matnim", custom: true, shown: normalizeText(t.text), titleShown: t.title }));
  return [...custom, ...builtin];
}

function pageTexts(m) {
  const list = allTexts();
  const topics = ['all', ...new Set(TEXTS.map((t) => t.topic))];
  const filtered = list.filter((t) => (textFilter === 'all' || lenClass(t.shown.length) === textFilter) && (topicFilter === 'all' || t.topic === topicFilter || (topicFilter === 'custom' && t.custom)));
  const seg = (val, label) => h('button', { class: textFilter === val ? 'active' : '', onClick: () => { textFilter = val; render(); } }, label);
  const chip = (val, label) => h('button', { class: 'chip-btn' + (topicFilter === val ? ' active' : ''), onClick: () => { topicFilter = val; render(); } }, label);
  put(m, 
    layoutAlert(),
    h('header', { class: 'page-head row' },
      h('div', null, h('h1', null, 'Real matn'), h('p', { class: 'muted' }, 'Matnni tanlang va uni xatosiz, tez qayta yozishga harakat qiling.')),
      h('div', { class: 'row gap10' },
        h('button', { class: 'btn ghost', onClick: addCustomText }, icon('plus', 16), "O'z matnimni qo'shish"),
        h('button', { class: 'btn primary', onClick: () => startText(pick(filtered.length ? filtered : list)) }, 'Tasodifiy matn'))),
    h('div', { class: 'row gap16 wrap' },
      h('div', { class: 'seg', role: 'group' }, seg('all', 'Hammasi'), seg('short', 'Qisqa'), seg('mid', "O'rta"), seg('long', 'Uzun')),
      h('div', { class: 'chips' }, chip('all', 'Barcha mavzular'), topics.slice(1).map((t) => chip(t, t)), state.customTexts.length ? chip('custom', "O'z matnlarim") : null)),
    h('div', { class: 'grid-texts' }, filtered.map((t) => {
      const best = state.doneTexts[t.id];
      return h('div', { class: 'card text-card' },
        h('div', { class: 'row between small' }, h('span', { class: 'eyebrow' }, t.topic), h('span', { class: 'muted' }, LEN_NAME[lenClass(t.shown.length)] + ' · ' + t.shown.length + ' ' + tr('belgi'))),
        h('strong', null, t.custom ? raw(t.titleShown) : t.titleShown),
        h('p', { class: 'muted small clamp' }, raw(t.shown.slice(0, 140) + '…')),
        h('div', { class: 'row between' },
          best ? h('span', { class: 'ok small' }, icon('check', 14), raw(` ${speed(best)} `), unitLabel()) : h('span', { class: 'muted small' }, 'Hali yozilmagan'),
          h('div', { class: 'row gap8' },
            t.custom ? h('button', { class: 'icon-btn', title: "O'chirish", onClick: () => removeCustom(t.id) }, icon('trash', 16)) : null,
            h('button', { class: 'btn small primary', onClick: () => startText(t) }, 'Yozish'))));
    })),
    h('p', { class: 'muted small' }, 'Manba: ', TEXT_SOURCE, ". Matnlar bazasi dastur yangilanganda to'ldirib boriladi."));
}

const pick = (a) => a[Math.floor(Math.random() * a.length)];

function addCustomText() {
  const title = h('input', { class: 'input', placeholder: 'Matn nomi' });
  const body = h('textarea', { class: 'input', rows: 8, placeholder: "Matnni shu yerga joylashtiring (Ctrl + V). Matn qanday yozilgan bo'lsa, shunday mashq qilinadi." });
  const save = h('button', { class: 'btn primary', onClick: () => {
    const text = normalizeText(body.value);
    if (text.length < 20) { toast(tr('Matn juda qisqa (kamida 20 belgi)'), 'err'); return; }
    state.customTexts.unshift({ id: 'c' + Date.now(), title: title.value.trim() || tr("Mening matnim"), text: text.slice(0, 5000), added: new Date().toISOString() });
    store.save(true);
    closeModal();
    render();
  } }, 'Saqlash');
  modal("O'z matnimni qo'shish", h('div', { class: 'col gap10' }, title, body, h('p', { class: 'muted small' }, 'Matn faqat shu kompyuterda saqlanadi. Eng ko\'pi 5000 belgi.')), [h('button', { class: 'btn ghost', onClick: closeModal }, 'Bekor qilish'), save]);
  setTimeout(() => title.focus(), 50);
}

function removeCustom(id) {
  const ok = h('button', { class: 'btn danger', onClick: () => { state.customTexts = state.customTexts.filter((t) => t.id !== id); store.save(true); closeModal(); render(); } }, "O'chirish");
  modal("Matnni o'chirish", h('p', null, "Bu matn ro'yxatdan o'chiriladi. Davom etamizmi?"), [h('button', { class: 'btn ghost', onClick: closeModal }, 'Bekor qilish'), ok]);
}

// ======================= Mashqni boshlash =======================
function startLesson(n) {
  const alpha = S().alphabet;
  const info = allLessons(alpha)[n - 1];
  runTrainer({
    mode: 'lesson', lesson: n, alpha,
    title: `${n}-` + tr('dars') + ': ' + tr(info.title),
    subtitle: tr(`${info.stage.n}-bosqich: ${info.stage.title}`) + ' · ' + ALPHA_LABEL[alpha],
    makeText: () => buildLesson(n, alpha),
    otherLabel: 'Boshqa variant',
  });
}

function startText(t) {
  if (!t) return;
  const alpha = S().alphabet;
  runTrainer({
    mode: 'text', textId: t.id, alpha,
    title: (t.custom ? t.titleShown : tr(t.titleShown)),
    subtitle: tr('Manba: ') + (t.custom ? tr("o'z matningiz") : TEXT_SOURCE) + ' · ' + tr(LEN_NAME[lenClass(t.shown.length)]),
    makeText: () => t.shown,
    onOther: () => startText(pick(allTexts().filter((x) => x.id !== t.id))),
  });
}

function startAdaptive() {
  const alpha = S().alphabet;
  const weak = weakChars(alpha);
  runTrainer({
    mode: 'adaptive', alpha,
    title: tr('Moslashuvchan mashq'),
    subtitle: weak.length ? tr('Zaif harflar: ') + weak.join(', ') : tr("Hali yetarli ma'lumot yo'q — umumiy so'zlar"),
    makeText: () => buildAdaptive(alpha, weak),
    otherLabel: 'Boshqa variant',
  });
}

function runTrainer(cfg) {
  if (trainer) { trainer.destroy(); trainer = null; }
  const text = cfg.makeText();
  const root = app();
  root.innerHTML = '';
  const wrap = h('div', { class: 'focus' });
  root.appendChild(wrap);
  const restart = () => runTrainer(cfg);
  trainer = createTrainer({
    text, alpha: cfg.alpha, title: cfg.title, subtitle: cfg.subtitle,
    onExit: () => go(cfg.mode === 'lesson' ? 'lessons' : cfg.mode === 'text' ? 'texts' : 'home'),
    onRestart: restart,
    onOther: cfg.onOther || (cfg.mode !== 'text' ? restart : null),
    otherLabel: cfg.otherLabel,
    onLayoutHelp: () => showLayoutHelp(cfg.alpha),
    onFinish: (r) => finishTraining(cfg, r),
  });
  wrap.appendChild(trainer.el);
  if (layoutMissing(cfg.alpha)) trainer.showWarn(tr("Kompyuteringizda ") + LAYOUT_NAME[cfg.alpha] + tr(" klaviaturasi topilmadi. Avval uni Windows sozlamalaridan qo'shing."), true);
}

function showLayoutHelp(alpha) {
  const body = h('div', { class: 'col gap10' },
    h('p', null, 'Mashq uchun Windows klaviatura tili ', h('b', null, raw(LAYOUT_NAME[alpha])), ' bo\'lishi kerak.'),
    h('ol', { class: 'steps' },
      h('li', null, "Tilni almashtirish: Win + Probel yoki Alt + Shift. Ekranning pastki o'ng burchagidagi til belgisini ham bosish mumkin."),
      alpha === 'cyr' ? h('li', null, "Agar ro'yxatda O'zbek (kirill) bo'lmasa: Sozlamalar → Vaqt va til → Til va mintaqa → Til qo'shish → O'zbek (kirill).") : null,
      alpha === 'new' ? h('li', null, "Agar ro'yxatda Turk tili bo'lmasa: Sozlamalar → Vaqt va til → Til va mintaqa → Til qo'shish → Turk tili. Windows interfeysi tili turkchaga o'tib ketmasligi uchun tegishli belgini olib tashlang.") : null,
      alpha === 'lat' ? h('li', null, "Lotin alifbosi uchun oddiy inglizcha (English US) klaviatura ishlatiladi.") : null));
  const acts = [h('button', { class: 'btn ghost', onClick: () => call('openLanguageSettings').catch(() => {}) }, 'Til sozlamalari')];
  if (alpha === 'new') acts.push(h('button', { class: 'btn ghost', onClick: () => open(ARTICLE_URL) }, "Qo'llanma (maqola)"));
  acts.push(h('button', { class: 'btn primary', onClick: closeModal }, 'Tushunarli'));
  modal('Klaviatura tili', body, acts);
}

function finishTraining(cfg, r) {
  const passed = cfg.mode === 'lesson' ? r.acc >= PASS_ACC : undefined;
  store.recordSession({
    mode: cfg.mode, alpha: cfg.alpha, lesson: cfg.lesson, textId: cfg.textId,
    title: cfg.title, cpm: r.cpm, acc: r.acc, secs: Math.round(r.secs), errors: r.errors, chars: r.chars, passed, keyStats: r.keyStats,
  });
  const errCount = {};
  for (const c of r.errChars) errCount[c] = (errCount[c] || 0) + 1;
  const topErr = Object.entries(errCount).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const m = Math.floor(r.secs / 60), s = Math.round(r.secs % 60);
  const body = h('div', { class: 'col gap16' },
    cfg.mode === 'lesson' ? h('div', { class: 'result-banner ' + (passed ? 'ok' : 'bad') },
      passed ? tr("Dars muvaffaqiyatli o'tildi!") : tr(`Darsdan o'tish uchun aniqlik kamida ${PASS_ACC}% bo'lishi kerak. Yana bir bor urinib ko'ring.`)) : null,
    h('div', { class: 'grid3' },
      h('div', { class: 'res' }, h('b', null, raw(String(speed(r.cpm)))), h('span', null, unitLabel())),
      h('div', { class: 'res' }, h('b', null, raw(String(r.acc).replace('.', ',') + '%')), h('span', null, 'aniqlik')),
      h('div', { class: 'res' }, h('b', null, raw(`${m}:${String(s).padStart(2, '0')}`)), h('span', null, 'vaqt'))),
    h('p', { class: 'muted' }, tr('Belgilar: ') + r.chars + ' · ' + tr('xatolar: ') + r.errors),
    topErr.length ? h('div', { class: 'row gap8 wrap' }, h('span', { class: 'muted small' }, 'Xato qilingan belgilar:'), topErr.map(([c, n]) => h('span', { class: 'kchip' }, raw((c === ' ' ? '␣' : c) + (n > 1 ? ` ×${n}` : ''))))) : null);
  const acts = [
    h('button', { class: 'btn ghost', onClick: () => { closeModal(); go(cfg.mode === 'lesson' ? 'lessons' : cfg.mode === 'text' ? 'texts' : 'home'); } }, 'Orqaga'),
    h('button', { class: 'btn ghost', onClick: () => { closeModal(); runTrainer(cfg); } }, 'Qaytadan'),
  ];
  if (cfg.mode === 'lesson' && passed && cfg.lesson < LESSON_COUNT) acts.push(h('button', { class: 'btn primary', onClick: () => { closeModal(); startLesson(cfg.lesson + 1); } }, 'Keyingi dars'));
  else if (cfg.mode === 'text') acts.push(h('button', { class: 'btn primary', onClick: () => { closeModal(); cfg.onOther(); } }, 'Boshqa matn'));
  modal(passed === false ? 'Natija' : 'Barakalla!', body, acts);
}

// ======================= Statistika =======================
let statPeriod = 7;
function pageStats(m) {
  const alpha = S().alphabet;
  const ses = state.sessions.filter((s) => s.alpha === alpha);
  const seg = (v, label) => h('button', { class: statPeriod === v ? 'active' : '', onClick: () => { statPeriod = v; render(); } }, label);

  // kunlik o'rtacha tezlik
  const days = [];
  const n = statPeriod === 0 ? 30 : statPeriod;
  for (let i = n - 1; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(todayKey(d)); }
  const byDay = {};
  for (const s of ses) { const k = todayKey(new Date(s.date)); (byDay[k] = byDay[k] || []).push(s.cpm); }
  const vals = days.map((d) => (byDay[d] ? byDay[d].reduce((a, b) => a + b, 0) / byDay[d].length : 0));
  const max = Math.max(60, ...vals);
  const inPeriod = statPeriod === 0 ? ses : ses.filter((s) => days.includes(todayKey(new Date(s.date))));
  const avg = (arr, f) => (arr.length ? arr.reduce((a, s) => a + f(s), 0) / arr.length : 0);

  const chart = h('div', { class: 'chart' + (n > 10 ? ' dense' : '') }, days.map((d, i) => h('div', { class: 'col-bar', title: raw(`${d.split('-').reverse().join('/')}: ${vals[i] ? speed(vals[i]) : 0}`) },
    vals[i] && n <= 10 ? h('span', { class: 'v' }, raw(String(speed(vals[i])))) : null,
    h('div', { class: 'b' + (i === days.length - 1 ? ' today' : ''), style: { height: Math.round((vals[i] / max) * 150) + 'px' } }))));
  const labels = h('div', { class: 'chart-labels' + (n > 10 ? ' dense' : '') }, days.map((d, i) => h('span', null, raw(n > 10 && i % 5 !== 4 && i !== days.length - 1 ? '' : d.slice(8) + '/' + d.slice(5, 7)))));

  const keys = state.keys[alpha] || {};
  const L = LAYOUTS[alpha];
  const errOf = (code) => { const ch = L[code]?.[0]; const k = ch && keys[ch.toLowerCase()]; return k ? k.e : 0; };
  const maxErr = Math.max(1, ...KB_ROWS.flat().map(errOf));
  const kb = renderKeyboard(alpha, (code) => { const e = errOf(code); return e ? Math.min(1, e / maxErr) : null; });
  const top = Object.entries(keys).filter(([, v]) => v.e > 0).sort((a, b) => b[1].e - a[1].e).slice(0, 4);

  put(m, 
    h('header', { class: 'page-head row' }, h('h1', null, 'Statistika'),
      h('div', { class: 'seg' }, seg(7, '7 kun'), seg(30, '30 kun'), seg(0, 'Hammasi'))),
    h('section', { class: 'grid4' },
      tile("O'rtacha tezlik", inPeriod.length ? String(speed(avg(inPeriod, (s) => s.cpm))) : '—', inPeriod.length ? unitLabel() : ''),
      tile('Eng yaxshi tezlik', inPeriod.length ? String(speed(Math.max(...inPeriod.map((s) => s.cpm)))) : '—', inPeriod.length ? unitLabel() : ''),
      tile("O'rtacha aniqlik", inPeriod.length ? avg(inPeriod, (s) => s.acc).toFixed(1).replace('.', ',') + '%' : '—', ''),
      tile('Mashq vaqti', String(Math.round(inPeriod.reduce((a, s) => a + s.secs, 0) / 60)), 'daqiqa')),
    h('div', { class: 'grid2' },
      h('section', { class: 'card col gap12' },
        h('div', { class: 'row between' }, h('h2', { class: 'h2' }, "Tezlik o'sishi"), h('span', { class: 'muted small' }, unitLabel(), raw(' · '), "kunlik o'rtacha")),
        chart, labels),
      h('section', { class: 'card col gap12' },
        h('div', { class: 'row between' }, h('h2', { class: 'h2' }, 'Xatolar xaritasi'), h('span', { class: 'muted small' }, "qancha to'q — shuncha ko'p xato")),
        h('div', { class: 'kb-mini' }, kb),
        h('div', { class: 'row gap8 wrap small' }, top.length ? [h('span', null, "Eng ko'p xato:"), top.map(([c, v]) => h('span', { class: 'kchip' }, raw(`${c} — ${v.e}`)))] : h('span', { class: 'muted' }, "Hali xatolar haqida ma'lumot yo'q.")))),
    h('section', { class: 'card col gap10' },
      h('h2', { class: 'h2' }, 'Oxirgi mashqlar'),
      ses.length ? h('div', { class: 'table-wrap' }, h('table', { class: 'table' },
        h('thead', null, h('tr', null, h('th', null, 'Sana'), h('th', null, 'Rejim'), h('th', null, 'Mashq'), h('th', { class: 'r' }, 'Tezlik'), h('th', { class: 'r' }, 'Aniqlik'), h('th', { class: 'r' }, 'Vaqt'))),
        h('tbody', null, ses.slice(-12).reverse().map((s) => h('tr', null,
          h('td', null, raw(fmtDate(s.date))),
          h('td', null, { lesson: 'Dars', text: 'Real matn', adaptive: 'Moslashuvchan' }[s.mode] || s.mode),
          h('td', null, raw(s.title)),
          h('td', { class: 'r b' }, raw(`${speed(s.cpm)} `), unitLabel()),
          h('td', { class: 'r' }, raw(String(s.acc).replace('.', ',') + '%')),
          h('td', { class: 'r' }, raw(`${Math.floor(s.secs / 60)}:${String(s.secs % 60).padStart(2, '0')}`))))))) : h('p', { class: 'muted' }, "Hali mashq qilinmagan. Birinchi mashqdan keyin natijalar shu yerda ko'rinadi.")));
}

// ======================= Sozlamalar =======================
function pageSettings(m) {
  const st = S();
  const toggle = (key, label, sub) => h('label', { class: 'set-row' },
    h('span', null, label, sub ? h('small', null, sub) : null),
    h('input', { type: 'checkbox', checked: st[key], onChange: (e) => { setSetting(key, e.target.checked); } }));
  const seg = (key, opts) => h('div', { class: 'seg small', role: 'group' }, opts.map(([v, label]) => h('button', { class: st[key] === v ? 'active' : '', onClick: () => { setSetting(key, v); render(); } }, label)));

  put(m, 
    h('h1', { class: 'page-title' }, 'Sozlamalar'),
    h('section', { class: 'card col gap14' },
      h('div', { class: 'row between' }, h('h2', { class: 'h2' }, 'Alifbo'), h('span', { class: 'muted small' }, "Interfeys, darslar va matnlar tanlangan alifboga o'tadi")),
      h('div', { class: 'grid3', role: 'radiogroup' }, Object.values(ALPHABETS).map((a) => h('button', {
        class: 'alpha-opt' + (st.alphabet === a.id ? ' active' : ''), role: 'radio', 'aria-checked': String(st.alphabet === a.id),
        onClick: async () => { setSetting('alphabet', a.id); await checkLayouts(); render(); },
      }, h('strong', null, raw(ALPHA_LABEL[a.id])), h('span', { class: 'mono' }, raw(a.sample)), h('span', { class: 'muted small' }, a.kb)))),
      layoutAlert()),
    h('div', { class: 'grid2 top' },
      h('section', { class: 'card col' },
        h('h2', { class: 'h2 pad' }, 'Yozish'),
        toggle('apostropheEq', 'Tutuq belgilarini teng hisoblash', [raw("' ` ʻ ʼ ‘ ’"), " — barchasi to'g'ri qabul qilinadi. O'chirsangiz, o' va g' uchun ", raw('ʻ'), ', tutuq uchun ', raw('ʼ'), ' belgisini yozish talab qilinadi.']),
        h('div', { class: 'set-row' }, h('span', null, 'Tezlik birligi'), seg('unit', [['cpm', 'belgi/daq'], ['wpm', "so'z/daq"]])),
        h('div', { class: 'set-row' }, h('span', null, 'Matn shrifti'), seg('fontSize', [['s', 'Kichik'], ['m', "O'rta"], ['l', 'Katta']])),
        toggle('showKeyboard', "Ekrandagi klaviaturani ko'rsatish"),
        toggle('sound', 'Tugma ovozi')),
      h('div', { class: 'col gap18' },
        h('section', { class: 'card col gap12' },
          h('h2', { class: 'h2' }, 'Mavzu'),
          h('div', { class: 'themes' }, THEMES.map((t) => h('button', {
            class: 'theme-opt' + (st.theme === t.id ? ' active' : ''), title: t.name,
            onClick: () => { setSetting('theme', t.id); applyTheme(); render(); },
          }, h('span', { class: 'sw', style: { background: t.bg } }), h('span', { class: 'small' }, t.name))))),
        h('section', { class: 'card col gap12' },
          h('h2', { class: 'h2' }, 'Yangilanishlar'),
          h('label', { class: 'row gap10' }, h('input', { type: 'checkbox', checked: st.autoUpdate, onChange: (e) => setSetting('autoUpdate', e.target.checked) }), h('span', null, 'Dastur ochilganda yangilanishni avtomatik tekshirish')),
          h('div', { class: 'row gap12 wrap' },
            h('button', { class: 'btn outline', onClick: async (e) => { e.target.disabled = true; const r = await checkUpdate(true); e.target.disabled = false; if (r?.hasUpdate) render(); } }, 'Yangilanishni tekshirish'),
            h('span', { class: 'muted small' }, tr('Joriy versiya: ') + 'v' + appVersion)),
          updateInfo?.hasUpdate ? h('button', { class: 'btn primary', onClick: installUpdate }, tr('Yangi versiyani o\'rnatish') + ' (v' + updateInfo.latest + ')') : null),
        h('section', { class: 'card col gap12' },
          h('h2', { class: 'h2' }, "Ma'lumotlar"),
          h('p', { class: 'muted small' }, "Natijalaringiz shu kompyuterda saqlanadi va dastur yangilanganda o'chmaydi. Boshqa kompyuterga o'tkazish uchun zaxira nusxa oling."),
          h('div', { class: 'row gap10 wrap' },
            h('button', { class: 'btn ghost', onClick: doExport }, 'Zaxira nusxa olish'),
            h('button', { class: 'btn ghost', onClick: doImport }, 'Zaxiradan tiklash'),
            h('button', { class: 'btn ghost danger-text', onClick: confirmReset }, 'Statistikani tozalash'))))));
}

async function doExport() {
  try { const r = await call('exportData', { json: store.exportJson() }); if (r?.path) toast(tr('Saqlandi: ') + r.path, 'ok'); }
  catch (e) { toast(e.message, 'err'); }
}
async function doImport() {
  try {
    const r = await call('importData');
    if (!r?.json) return;
    store.importJson(r.json);
    applyTheme();
    await checkLayouts();
    render();
    toast(tr("Ma'lumotlar tiklandi"), 'ok');
  } catch (e) { toast(tr(e.message), 'err'); }
}
function confirmReset() {
  const ok = h('button', { class: 'btn danger', onClick: () => { store.resetStats(); closeModal(); render(); toast(tr('Statistika tozalandi')); } }, 'Tozalash');
  modal('Statistikani tozalash', h('p', null, "Barcha darslar natijasi, mashqlar tarixi va xatolar statistikasi o'chiriladi. Sozlamalar va o'z matnlaringiz qoladi. Avval zaxira nusxa olishni tavsiya qilamiz."),
    [h('button', { class: 'btn ghost', onClick: closeModal }, 'Bekor qilish'), ok]);
}

// ======================= Dastur haqida =======================
function pageAbout(m) {
  const alpha = S().alphabet;
  const lessons = allLessons(alpha);
  put(m,
    h('section', { class: 'card hero' },
      h('img', { src: 'logo.png', alt: '', class: 'hero-logo' }),
      h('div', { class: 'col gap10 grow' },
        h('span', { class: 'eyebrow' }, 'Bepul · Windows · Internetsiz ishlaydi'),
        h('h1', null, raw('KA Klaviatura')),
        h('p', { class: 'lead' }, "O'zbek tilida tez va to'g'ri yozishni o'rgatadigan dastur. Lotin, kirill va yangi o'zbek alifbosida 10 barmoq usulini noldan o'rganing, keyin haqiqiy o'zbekcha matnlar bilan tezligingizni oshiring."),
        h('div', { class: 'row gap10 wrap' },
          h('button', { class: 'btn primary', onClick: () => startLesson(nextLesson()) }, 'Mashqni boshlash'),
          h('button', { class: 'btn ghost', onClick: () => open(REPO_URL) }, icon('external', 16), 'GitHub sahifasi'),
          h('button', { class: 'btn ghost', onClick: () => open(REPO_URL + '/issues') }, 'Taklif yoki xato haqida yozish')))),
    h('section', { class: 'grid4' },
      tile('Darslar', String(LESSON_COUNT), '5 bosqich'),
      tile('Real matnlar', String(TEXTS.length), 'mavzular bo\'yicha'),
      tile('Alifbolar', '3', 'lotin, kirill, yangi'),
      tile('Mavzular', String(THEMES.length), "ko'z uchun qulay")),
    h('h2', { class: 'h2 sec' }, 'Nega aynan KA Klaviatura?'),
    h('div', { class: 'grid2' },
      why('Yangi alifboga o\'tishda hamma uchun foydali',
        "Yangi o'zbek alifbosida ö, ğ, ş, ç kabi harflar paydo bo'ladi va ular klaviaturada yangi joyda turadi. Maktab o'quvchisidan tortib ofis xodimigacha — hamma bu harflarni yozishni qaytadan o'rganishi kerak bo'ladi. KA Klaviatura shu o'tishni yengillashtiradi: yangi harflar alohida darslarda o'rgatiladi, kerakli klaviaturani o'rnatish bo'yicha qo'llanma ham bor."),
      why("O'zbekcha matnlar — samaraliroq mashq",
        "Mashhur klaviatura trenajorlari ingliz yoki rus tilidagi matnlar asosida ishlaydi. Bunday mashqda o', g', sh, ch, q, x kabi o'zbek tiliga xos harf va birikmalar deyarli uchramaydi, barmoqlar esa boshqa tilning so'zlariga o'rganadi. KA Klaviatura faqat o'zbekcha so'z, maqol va matnlardan foydalanadi, shuning uchun siz har kuni ishda va o'qishda yozadigan so'zlaringizni mashq qilasiz. Natijada o'zbek tilida yozish tezligi boshqa dasturlarga nisbatan ancha tez o'sadi."),
      why('Bitta dasturda uchta alifbo',
        "Lotin, kirill va yangi alifbo o'rtasida bir bosishda o'tasiz. Interfeys, darslar va matnlar tanlangan alifboga avtomatik o'giriladi, ekrandagi klaviatura ham shu alifboning tartibini ko'rsatadi."),
      why('Bepul va internetsiz',
        "Dastur to'liq bepul, reklamasiz va internetsiz ishlaydi. Natijalaringiz faqat shu kompyuterda saqlanadi va dastur yangilanganda o'chmaydi.")),
    h('h2', { class: 'h2 sec' }, 'Dastur tarkibi'),
    h('ol', { class: 'syllabus' },
      STAGES.map((st) => h('li', null,
        h('div', { class: 'col' }, h('strong', null, `${st.n}-` + tr('bosqich') + ': ', st.title),
          h('span', { class: 'muted small' }, raw(lessons.slice(st.from - 1, st.to).map((l) => tr(l.title)).join(' · ')))),
        h('span', { class: 'muted small nowrap' }, `${st.to - st.from + 1} ` + tr('dars')))),
      h('li', null, h('div', { class: 'col' }, h('strong', null, 'Real matn'), h('span', { class: 'muted small' }, "Tarix, tabiat, kompyuter va hayot haqidagi matnlar, o'z matningizni qo'shish imkoni")), h('span', { class: 'muted small nowrap' }, `${TEXTS.length} ` + tr('matn'))),
      h('li', null, h('div', { class: 'col' }, h('strong', null, 'Moslashuvchan mashq'), h('span', { class: 'muted small' }, "Ko'p xato qilinayotgan harflaringiz bo'yicha avtomatik tuziladigan mashq")), h('span', { class: 'muted small nowrap' }, 'cheksiz'))),
    h('h2', { class: 'h2 sec' }, 'Kimlar uchun'),
    h('div', { class: 'chips' }, ["Klaviaturani noldan o'rganayotganlar", "Yangi alifboga o'tayotganlar", "O'quvchi va talabalar", 'Ofis xodimlari', "O'qituvchilar", 'Jurnalistlar va kopirayterlar'].map((t) => h('span', { class: 'chip lg' }, t))),
    h('section', { class: 'card kv' },
      kv('Versiya', raw('v' + appVersion)), kv('Narxi', 'Bepul'), kv('Matnlar', raw('CC BY 4.0')), kv('Loyiha', raw('Kompyuter Akademiyasi')), kv('Muallif', 'Valijon Maxmudov')));
}
const why = (title, text) => h('div', { class: 'card col gap8 why' }, h('strong', { class: 'big' }, title), h('p', { class: 'muted' }, text));

// ======================= Muallif =======================
function pageAuthor(m) {
  const photo = h('div', { class: 'avatar xl' }, raw('VM'));
  photo.appendChild(h('img', { src: AUTHOR.photo, alt: '', class: 'avatar-img', onError: (e) => e.target.remove() }));
  put(m,
    h('section', { class: 'card hero' },
      photo,
      h('div', { class: 'col gap10 grow' },
        h('span', { class: 'eyebrow' }, 'Dastur muallifi'),
        h('h1', null, AUTHOR.name),
        h('p', { class: 'lead' }, AUTHOR.role),
        h('p', { class: 'muted' }, AUTHOR.goal),
        h('div', { class: 'row gap8 wrap' }, AUTHOR.links.map((l) => h('button', { class: 'btn small ghost', onClick: () => open(l.url) }, raw(l.label), raw(' ↗')))))),
    h('h2', { class: 'h2 sec' }, 'Men haqimda'),
    h('section', { class: 'card col gap12 bio' }, AUTHOR.bio.map((p) => h('p', null, p))),
    h('h2', { class: 'h2 sec' }, "Nimalarni o'rgataman"),
    h('div', { class: 'chips' }, AUTHOR.skills.map((t) => h('span', { class: 'chip lg' }, t))));
}

// ======================= Boshqa loyihalar =======================
function pageProjects(m) {
  const col = (title, sub, list) => h('section', { class: 'col gap10' },
    h('div', { class: 'col' }, h('h2', { class: 'h2' }, title), h('span', { class: 'muted small' }, sub)),
    (list || []).map((p) => h('div', { class: 'card proj-card' },
      h('div', { class: 'row gap12 top' },
        h('span', { class: 'proj-logo', style: { background: p.color || '#3E5BD8' } }, raw(p.abbr || p.title.slice(0, 2))),
        h('div', { class: 'col grow' }, h('strong', null, raw(p.title)), h('span', { class: 'muted small' }, p.desc))),
      h('div', { class: 'row gap8 wrap' }, (p.links || []).map((l) => h('button', { class: 'btn small ghost', onClick: () => open(l.url) }, raw(tr(l.label)), raw(' ↗')))))));
  put(m,
    h('header', { class: 'page-head' }, h('h1', null, 'Boshqa loyihalar'),
      h('p', { class: 'muted' }, "Muallifning ta'limiy kanallari, botlari, saytlari va dasturlari. Ro'yxat internet bo'lganda avtomatik yangilanadi.")),
    h('div', { class: 'grid3 top' },
      col('Kanal va botlar', 'Telegram va YouTube', projects.channels),
      col('Saytlar', "Kurslar va xizmatlar", projects.sites),
      col('Dasturlar', 'Bepul, GitHub orqali yuklab olinadi', projects.apps)));
}

function put(m, ...nodes) { for (const n of nodes.flat()) if (n) m.appendChild(n); }
const kv = (k, v) => h('div', { class: 'kv-row' }, h('span', { class: 'muted' }, k), h('b', null, v));

// ======================= Klaviatura yorliqlari =======================
document.addEventListener('keydown', (e) => {
  if (trainer) return;
  if (e.key === 'Escape' && !$('#modal').classList.contains('hidden')) closeModal();
});

init();
