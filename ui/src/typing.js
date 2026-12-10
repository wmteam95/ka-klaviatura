// Yozish mashqi: matn, jonli natijalar, ekrandagi klaviatura.
import { LAYOUTS, KB_ROWS, KEY_WIDTH, SPECIAL_LABEL, FINGER, FINGER_NAME, keyFor, charMatches, isLetter } from './alphabet.js';
import { h, tr, raw, icon, modalOpen } from './util.js';
import { S, speed, unitLabel } from './store.js';

export const LAYOUT_NAME = { lat: 'English (US)', cyr: 'Uzbek (Cyrillic)', new: 'Turkish Q' };

// ---------------- Ovoz ----------------
let audio = null;
function beep(kind) {
  if (!S().sound) return;
  try {
    audio = audio || new AudioContext();
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = kind === 'err' ? 'square' : 'sine';
    o.frequency.value = kind === 'err' ? 180 : 900;
    g.gain.value = kind === 'err' ? 0.05 : 0.025;
    o.connect(g).connect(audio.destination);
    const t = audio.currentTime;
    g.gain.exponentialRampToValueAtTime(0.0001, t + (kind === 'err' ? 0.12 : 0.04));
    o.start(t);
    o.stop(t + 0.13);
  } catch { /* */ }
}

// ---------------- Klaviatura ----------------
function keyLabel(alpha, code) {
  if (SPECIAL_LABEL[code] != null) return [SPECIAL_LABEL[code], ''];
  const [n, s] = LAYOUTS[alpha][code] || ['', ''];
  if (isLetter(n)) {
    const up = alpha === 'new' ? n.toLocaleUpperCase('tr') : n.toUpperCase();
    return [up, ''];
  }
  return [n, s];
}

export function renderKeyboard(alpha, heat = null) {
  const kb = h('div', { class: 'kb', 'data-alpha': alpha });
  for (const row of KB_ROWS) {
    const r = h('div', { class: 'kb-row' });
    for (const code of row) {
      const [main, sub] = keyLabel(alpha, code);
      const f = FINGER[code];
      const k = h('div', { class: `key f${f}`, 'data-code': code, style: { flexGrow: KEY_WIDTH[code] || 1 } },
        sub ? h('span', { class: 'sub' }, raw(sub)) : null,
        h('span', { class: 'main' }, raw(main)));
      if (code === 'KeyF' || code === 'KeyJ') k.classList.add('bump');
      if (heat) {
        const v = heat(code);
        if (v != null) { k.classList.add('heat'); k.style.setProperty('--heat', v); }
      }
      r.appendChild(k);
    }
    kb.appendChild(r);
  }
  return kb;
}

// ---------------- Mashq ----------------
/**
 * @param {object} o — { text, alpha, title, subtitle, onFinish(result), onExit(), onRestart(), onOther() }
 */
export function createTrainer(o) {
  const alpha = o.alpha;
  const T = o.text;
  const L = LAYOUTS[alpha];
  let pos = 0, errors = 0, errAt = false, start = 0, finished = false, layoutWarnShown = false;
  const keyStats = {};
  const errPositions = new Set();

  // Matn: so'zlar bo'yicha guruhlab (so'z o'rtasida qator bo'linmasin)
  const textBox = h('div', { class: 'tt-text fs-' + S().fontSize });
  const chars = [];
  let word = h('span', { class: 'w' });
  for (let i = 0; i < T.length; i++) {
    const c = T[i];
    const sp = h('span', { class: 'c' }, raw(c === ' ' ? ' ' : c));
    if (c === ' ') sp.classList.add('sp');
    chars.push(sp);
    word.appendChild(sp);
    if (c === ' ') { textBox.appendChild(word); word = h('span', { class: 'w' }); }
  }
  textBox.appendChild(word);
  const textWrap = h('div', { class: 'tt-text-wrap' }, textBox);

  const vSpeed = h('b', { class: 'accent' }, raw('0'));
  const vAcc = h('b', null, raw('100%'));
  const vTime = h('b', null, raw('00:00'));
  const vProg = h('span', null, raw('0%'));
  const progFill = h('div', { class: 'fill' });
  const stats = h('section', { class: 'tt-stats' },
    h('div', { class: 'card stat' }, vSpeed, h('span', null, unitLabel())),
    h('div', { class: 'card stat' }, vAcc, h('span', null, 'aniqlik')),
    h('div', { class: 'card stat' }, vTime, h('span', null, 'vaqt')),
    h('div', { class: 'card stat prog' }, h('div', { class: 'prog-head' }, h('span', null, 'Bajarildi'), vProg), h('div', { class: 'bar' }, progFill)));

  const warn = h('div', { class: 'tt-warn hidden', role: 'alert' });
  const kb = S().showKeyboard ? renderKeyboard(alpha) : null;
  const hint = h('div', { class: 'kb-hint' });
  const startHint = h('div', { class: 'tt-start' }, "Yozishni boshlang — vaqt birinchi tugmadan hisoblanadi. Esc — chiqish.");

  const root = h('div', { class: 'trainer' },
    h('header', { class: 'tt-head' },
      h('button', { class: 'btn ghost', onClick: () => o.onExit() }, icon('back', 16), 'Orqaga ', h('span', { class: 'muted' }, '(Esc)')),
      h('div', { class: 'tt-title' }, h('strong', null, o.title), h('span', { class: 'muted small' }, o.subtitle || '')),
      h('span', { class: 'spacer' }),
      o.onOther ? h('button', { class: 'btn ghost', onClick: () => o.onOther() }, o.otherLabel || 'Boshqa matn') : null,
      h('button', { class: 'btn ghost', onClick: () => o.onRestart(), title: 'Ctrl + R' }, icon('refresh', 16), 'Qaytadan')),
    stats,
    warn,
    h('section', { class: 'card tt-card' }, textWrap, startHint),
    kb ? h('section', { class: 'card kb-card' }, kb, hint) : null);

  function setCur() {
    chars.forEach((c) => c.classList.remove('cur'));
    if (pos < chars.length) chars[pos].classList.add('cur');
    // joriy qatorni ko'rinishda ushlash
    const cur = chars[Math.min(pos, chars.length - 1)];
    const lh = parseFloat(getComputedStyle(textBox).lineHeight) || 36;
    const top = cur.offsetTop;
    const want = Math.max(0, top - lh);
    if (Math.abs(textWrap.scrollTop - want) > 2) textWrap.scrollTop = want;
    highlight();
  }

  function highlight() {
    if (!kb) return;
    kb.querySelectorAll('.next').forEach((k) => k.classList.remove('next'));
    if (pos >= T.length) { hint.textContent = ''; return; }
    const ch = T[pos];
    const k = ch === ' ' ? { code: 'Space', shift: false } : keyFor(alpha, ch);
    if (!k) { hint.textContent = tr('Keyingi belgi: ') + ch; return; }
    kb.querySelector(`[data-code="${k.code}"]`)?.classList.add('next');
    if (k.shift) kb.querySelector(`[data-code="${FINGER[k.code] <= 3 ? 'ShiftRight' : 'ShiftLeft'}"]`)?.classList.add('next');
    const label = ch === ' ' ? tr('Probel') : (k.shift ? 'Shift + ' : '') + (keyLabel(alpha, k.code)[0] || ch);
    hint.innerHTML = '';
    hint.append(document.createTextNode(tr('Keyingi tugma: ')), h('b', null, raw(label)), document.createTextNode(' — ' + tr(FINGER_NAME[FINGER[k.code]])));
  }

  function fmtTime(s) {
    const m = Math.floor(s / 60), r = Math.floor(s % 60);
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }
  function elapsed() { return start ? (performance.now() - start) / 1000 : 0; }
  function cpmNow() { const s = elapsed(); return s > 0.5 ? (pos / s) * 60 : 0; }
  function accNow() { return pos ? Math.max(0, ((pos - errPositions.size) / pos) * 100) : 100; }

  function refresh() {
    vSpeed.textContent = speed(cpmNow());
    vAcc.textContent = accNow().toFixed(1).replace('.', ',') + '%';
    vTime.textContent = fmtTime(elapsed());
    const p = Math.round((pos / T.length) * 100);
    vProg.textContent = p + '%';
    progFill.style.width = p + '%';
  }
  const tick = setInterval(() => { if (start && !finished) refresh(); }, 250);

  function showWarn(msg, withHelp) {
    warn.innerHTML = '';
    warn.append(icon('warn', 20), h('span', null, raw(msg)));
    if (withHelp && o.onLayoutHelp) warn.append(h('button', { class: 'btn small', onClick: () => o.onLayoutHelp() }, 'Yordam'));
    warn.classList.remove('hidden');
  }
  function hideWarn() { warn.classList.add('hidden'); }

  function isWrongLayout(e, expected) {
    const phys = L[e.code];
    if (phys) {
      const produced = e.shiftKey ? phys[1] : phys[0];
      if (charMatches(expected, produced, alpha, S().apostropheEq) && e.key !== produced) return true;
    }
    const k = e.key;
    if (!isLetter(k)) return false;
    const cyr = /[Ѐ-ӿ]/.test(k);
    if (alpha === 'cyr' && !cyr) return true;
    if (alpha !== 'cyr' && cyr) return true;
    return false;
  }

  function finish() {
    finished = true;
    clearInterval(tick);
    refresh();
    const secs = elapsed();
    o.onFinish({
      cpm: Math.round((T.length / Math.max(secs, 1)) * 60),
      acc: Math.round(accNow() * 10) / 10,
      secs,
      errors: errPositions.size,
      chars: T.length,
      keyStats,
      errChars: [...errPositions].map((i) => T[i]),
    });
  }

  function onKey(e) {
    if (finished || modalOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); o.onExit(); return; }
    if ((e.ctrlKey || e.metaKey) && (e.key === 'r' || e.key === 'R' || e.code === 'KeyR')) { e.preventDefault(); o.onRestart(); return; }
    if (e.ctrlKey && !e.altKey) return;
    if (e.metaKey) return;
    if (e.key.length !== 1) { if (e.key === 'Backspace' || e.key === 'Tab' || e.key === 'Enter') e.preventDefault(); return; }
    e.preventDefault();
    const expected = T[pos];
    if (!start) { start = performance.now(); startHint.classList.add('hidden'); }
    const statKey = expected.toLowerCase();
    if (charMatches(expected, e.key, alpha, S().apostropheEq)) {
      const ks = keyStats[statKey] || (keyStats[statKey] = { n: 0, e: 0 });
      ks.n++;
      chars[pos].classList.add('done');
      if (errAt) chars[pos].classList.add('was-err');
      chars[pos].classList.remove('err');
      errAt = false;
      pos++;
      if (!layoutWarnShown) hideWarn();
      beep('ok');
      if (pos >= T.length) { setCur(); finish(); return; }
      setCur();
      return;
    }
    if (isWrongLayout(e, expected)) {
      layoutWarnShown = false;
      showWarn(tr('Klaviatura tili mos emas. ') + LAYOUT_NAME[alpha] + tr(' tartibiga o\'ting: Win + Probel (yoki Alt + Shift).'), true);
      return;
    }
    if (alpha === 'new' && e.key === 'ı' && expected === 'i') {
      showWarn(tr("Bu nuqtasiz ı. O'zbekcha i harfi Ş tugmasining o'ng tomonidagi tugmada."));
    }
    if (!errAt) {
      errAt = true;
      errPositions.add(pos);
      errors++;
      const ks = keyStats[statKey] || (keyStats[statKey] = { n: 0, e: 0 });
      ks.e++;
    }
    chars[pos].classList.add('err');
    chars[pos].classList.remove('shake');
    void chars[pos].offsetWidth;
    chars[pos].classList.add('shake');
    beep('err');
    refresh();
  }

  document.addEventListener('keydown', onKey, true);
  requestAnimationFrame(setCur);

  return {
    el: root,
    destroy() { document.removeEventListener('keydown', onKey, true); clearInterval(tick); },
    showWarn,
  };
}
