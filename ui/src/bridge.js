// JS <-> C# (WebView2) ko'prigi. Oddiy brauzerda (sinov uchun) — mock javoblar.
const host = window.chrome && window.chrome.webview;
export const isHost = !!host;

const pending = new Map();
let seq = 0;

if (host) {
  host.addEventListener('message', (e) => {
    const m = e.data;
    if (!m) return;
    const p = pending.get(m.id);
    if (!p) return;
    pending.delete(m.id);
    if (m.ok) p.resolve(m.result);
    else p.reject(new Error(m.error || "Noma'lum xato"));
  });
}

export function call(cmd, args = {}) {
  if (!host) return mock(cmd, args);
  return new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    host.postMessage({ id, cmd, args });
  });
}

// ---------------- Mock (brauzerda sinash uchun) ----------------
const KEY = 'ka-klaviatura-data';
async function mock(cmd, args) {
  switch (cmd) {
    case 'appInfo': return { version: '1.1.0', dataDir: '(brauzer)' };
    case 'loadData': try { return localStorage.getItem(KEY); } catch { return null; }
    case 'saveData': try { localStorage.setItem(KEY, args.json); } catch { /* */ } return true;
    case 'layouts': return [{ lang: '0409', device: '0409' }, { lang: '0419', device: '0419' }];
    case 'checkUpdate': return { current: '1.0.0', latest: '1.0.0', hasUpdate: false };
    case 'installUpdate': throw new Error("Brauzerda yangilab bo'lmaydi");
    case 'projects': return (await fetch('portfolio-namuna.json')).text();
    case 'openExternal': window.open(args.url, '_blank'); return true;
    case 'openLanguageSettings': return true;
    case 'exportData': {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([args.json], { type: 'application/json' }));
      a.download = 'KA-Klaviatura-zaxira.json';
      a.click();
      return { path: 'KA-Klaviatura-zaxira.json' };
    }
    case 'importData': return { json: null };
    default: throw new Error("Mock: noma'lum buyruq " + cmd);
  }
}
