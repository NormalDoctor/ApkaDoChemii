// Przenoszenie postępu i notatek między urządzeniami przez Firestore (REST, bez logowania, dostęp po kodzie): dokument z postępem i po jednym na notatkę.
import { firebaseConfig } from './konfiguracja.js';
import { stan, wczytaj, naZmiane, przytnij, LS } from './postep.js';
import * as N from './notatki.js';
const K = 'chemia.kod', BAZA = globalThis.CHEMIA_BAZA || 'https://firestore.googleapis.com/v1';
export const dostepna = () => !!(firebaseConfig?.projectId && firebaseConfig?.apiKey) || !!globalThis.CHEMIA_BAZA;
export const kod = () => LS.get(K);
let info = { st: 'brak', t: 0 }; const sl = new Set(); export const naStan = f => sl.add(f); export const stanSync = () => info;
const ustaw = (st, x = {}) => { info = { ...info, st, ...x }; sl.forEach(f => f()); };
const ALF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const nowyKod = () => { const a = crypto.getRandomValues(new Uint8Array(25)); return [...a].map((x, i) => ALF[x % 32] + (i % 5 === 4 && i < 24 ? '-' : '')).join(''); };
const czysty = k => k.toUpperCase().replace(/[^A-Z0-9]/g, '');
export function polaczKodem(k) { const c = czysty(k.match(/kod=([A-Za-z0-9-]+)/)?.[1] || k); if (c.length < 20) return false; LS.set(K, c.match(/.{1,5}/g).join('-')); N.zapomnijWersje(); synchronizuj(); return true; }
export function rozlacz() { LS.del(K); ustaw('brak'); }
const adres = (n = '') => `${BAZA}/projects/${firebaseConfig?.projectId || 'test'}/databases/(default)/documents/postep/${czysty(kod())}${n && '/notatki/' + n}?key=${firebaseConfig?.apiKey || 'x'}`;
// zapis o stałej kolejności kluczy, żeby dwa urządzenia nie nadpisywały się bez potrzeby
const kan = x => Array.isArray(x) ? `[${x.map(kan).join()}]` : x && typeof x === 'object' ? `{${Object.keys(x).sort().filter(k => x[k] !== undefined).map(k => JSON.stringify(k) + ':' + kan(x[k])).join()}}` : JSON.stringify(x ?? null);
// Jeden dokument w bazie: [zawartość albo null, warunek zapisu]. Warunek pilnuje, żeby nie nadpisać tego, co w międzyczasie zapisało drugie urządzenie.
async function pobierz(url) {
  const r = await fetch(url, { cache: 'no-store' }); if (r.ok) { const d = await r.json(); return [d.fields?.dane?.stringValue || null, '&currentDocument.updateTime=' + encodeURIComponent(d.updateTime)]; }
  if (r.status !== 404) throw new Error(r.status === 403 ? 'baza odrzuciła dostęp (sprawdź reguły)' : 'błąd ' + r.status); return [null, '&currentDocument.exists=false'];
}
async function wyslij(url, war, dane) { // false: ktoś był szybszy, trzeba pobrać i połączyć jeszcze raz
  const w = await fetch(url + war, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: { dane: { stringValue: dane }, zmiana: { stringValue: new Date().toISOString() } } }) });
  if (w.ok) return true; if ([400, 409, 412].includes(w.status)) return false; throw new Error(w.status === 403 ? 'baza odrzuciła zapis (sprawdź reguły)' : 'błąd ' + w.status);
}
// Notatki leżą w osobnych dokumentach, bo z rysunkami nie zmieściłyby się w jednym. Wysyłają się przed postępem, w którym jest ich spis.
const LIMIT = 890000;
async function notatka(id) {
  for (let proba = 0; proba < 4; proba++) {
    const [tam, war] = await pobierz(adres(id)), n = await N.przyjmij(id, tam && JSON.parse(tam)); if (!n) return; const dane = kan(n);
    if (dane === tam || dane.length > LIMIT || await wyslij(adres(id), war, dane)) return N.uzgodniona(id, n.m);
  }
}
async function notatki(zdalne) { const L = N.doUzgodnienia(zdalne); while (L.length) await Promise.all(L.splice(0, 4).map(notatka)); }
let trwa = false, jeszcze = false, zegar = 0;
export async function synchronizuj() {
  if (!dostepna() || !kod()) return; if (trwa) { jeszcze = true; return; }
  if (navigator.onLine === false) return ustaw('offline');
  trwa = true; ustaw('trwa'); let moje = '', bladN = '';
  try {
    for (let proba = 0; proba < 4; proba++) {
      const [zdalne, war] = await pobierz(adres()), tam = zdalne ? JSON.parse(zdalne) : {}; if (zdalne) wczytaj(tam);
      try { await notatki(tam.n || {}); bladN = ''; } catch (e) { bladN = e.message; } // kłopot z notatkami nie wstrzymuje postępu
      moje = kan(stan()); if (moje === zdalne || await wyslij(adres(), war, moje)) break; if (proba === 3) throw new Error('drugie urządzenie zapisuje w tej samej chwili');
    }
    if (bladN) ustaw('blad', { e: 'notatki, ' + bladN }); else ustaw('ok', { t: Date.now(), e: '' }); if (kan(stan()) !== moje) jeszcze = true;
  } catch (e) { ustaw(navigator.onLine === false ? 'offline' : 'blad', { e: e.message }); }
  trwa = false; if (jeszcze) { jeszcze = false; zaplanuj(1500); }
}
const zaplanuj = ms => { clearTimeout(zegar); zegar = setTimeout(synchronizuj, ms); };
export function start() {
  const m = location.hash.match(/^#kod=([A-Za-z0-9-]+)/); if (m) { polaczKodem(m[1]); history.replaceState(null, '', location.pathname + '#/postep'); }
  naZmiane(() => { if (info.st !== 'trwa' && kod()) zaplanuj(4000); });
  addEventListener('online', () => zaplanuj(500)); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { clearTimeout(zegar); synchronizuj(); } else zaplanuj(800); });
  synchronizuj();
}
// Ręczne przeniesienie: skompresowany postęp jako tekst.
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
export async function doTekstu() {
  const j = JSON.stringify({ ...stan(), h: przytnij(stan().h, 200), n: {}, nt: await N.teksty() }); // z historii ostatnie 200 odpowiedzi, żeby kod zmieścił się w wiadomości
  if (typeof CompressionStream === 'undefined') return 'CHEMIA0.' + b64(new TextEncoder().encode(j)); // starsze przeglądarki
  return 'CHEMIA1.' + b64(new Uint8Array(await new Response(new Blob([j]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()));
}
export async function zTekstu(t) {
  const m = t.replace(/\s+/g, '').match(/^CHEMIA([01])\.([A-Za-z0-9+/=]+)$/); if (!m) throw new Error('To nie wygląda na kod postępu.');
  const u = Uint8Array.from(atob(m[2]), c => c.charCodeAt(0)); if (m[1] === '1' && typeof DecompressionStream === 'undefined') throw new Error('To nie zadziała w tej przeglądarce. Zaktualizuj ją i spróbuj ponownie.');
  const { nt = {}, ...s } = JSON.parse(m[1] === '0' ? new TextDecoder().decode(u) : await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
  wczytaj(s); for (const id in nt) await N.przyjmij(id, nt[id]);
}
