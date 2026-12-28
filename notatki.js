// Notatki do zadań: tekst i rysunek, osobno dla każdego zadania. Leżą w IndexedDB, bo rysunki szybko zapełniłyby localStorage.
// Zapis notatki: { a: podejście, t: tekst, mt: kiedy, r: [kreski], mr: kiedy, m: ostatnia zmiana, p: notatka z poprzedniego podejścia }.
// W postępie jest tylko spis: s.n[id] = czas ostatniej zmiany, ujemny, gdy notatka jest pusta. Po nim drugie urządzenie poznaje, co pobrać.
import { stan, zmien, LS } from './postep.js';

const WERSJE = 'chemia.nw'; // id -> [czas tego, co jest na urządzeniu, czas ostatniego uzgodnienia z bazą]
let W; try { W = JSON.parse(LS.get(WERSJE) || '{}'); } catch { W = {}; }
const zapiszW = () => LS.set(WERSJE, JSON.stringify(W));

// --- IndexedDB, a gdy jej nie ma (tryb prywatny), localStorage ---
let db = null; const ZAP = 'chemia.n.';
const otworz = () => db ||= new Promise((ok, nie) => {
  const q = indexedDB.open('chemia', 1); q.onupgradeneeded = () => q.result.createObjectStore('n'); q.onerror = () => nie(q.error);
  q.onsuccess = () => { q.result.onclose = q.result.onversionchange = () => { q.result.close(); db = null; }; ok(q.result); };
});
async function baza(tryb, f, proba = 0) { // iPhone i iPad potrafią zerwać połączenie z bazą w tle, wtedy wystarczy otworzyć je jeszcze raz
  try { const d = await otworz(); return await new Promise((ok, nie) => { const t = d.transaction('n', tryb), q = f(t.objectStore('n')); t.oncomplete = () => ok(q.result); t.onabort = t.onerror = () => nie(t.error || q.error); }); }
  catch (e) { db = null; if (proba) throw e; return baza(tryb, f, 1); }
}
const wez = async id => { try { const n = await baza('readonly', s => s.get(id)); if (n) return n; } catch { } try { return JSON.parse(LS.get(ZAP + id) || 'null'); } catch { return null; } };
const wloz = async (id, n) => { try { await baza('readwrite', s => s.put(n, id)); LS.del(ZAP + id); return true; } catch { return LS.set(ZAP + id, JSON.stringify(n)); } };

// Zapisy idą po kolei, żeby dwa szybko po sobie nie nadpisały się nawzajem.
let kolej = Promise.resolve(); const poKolei = f => { const w = kolej.then(f); kolej = w.catch(() => { }); return w; };
const sluch = new Set(); export const naNotatke = f => sluch.add(f); // f(id, zdalna)
export const czytaj = id => kolej.then(() => wez(id));
export const pusta = n => !n || !((n.t || '').trim() || n.r?.length);
const wersja = n => ({ a: n.a, t: n.t, r: n.r, m: n.m });

async function utrwal(id, n, zdalna) {
  if (!await wloz(id, n)) throw new Error('brak miejsca na notatkę');
  W[id] = [n.m, W[id]?.[1] || 0]; zapiszW(); const spis = pusta(n) && pusta(n.p) ? -n.m : n.m;
  if (Math.abs(stan().n[id] || 0) < n.m) zmien(s => { s.n[id] = spis; }, zdalna); sluch.forEach(f => f(id, zdalna)); return n;
}
// Zapis do IndexedDB trwa chwilę, a aplikację można zamknąć zaraz po ostatnim znaku. Dlatego zmiana najpierw trafia od razu do localStorage i znika stamtąd po zapisaniu.
const POCZ = 'chemia.nr.', zabezpiecz = (id, a, co, m) => { const k = POCZ + Object.keys(co)[0], w = JSON.stringify({ id, a, co, m }); if (w.length < 3e5) LS.set(k, w); return () => { if (LS.get(k) === w) LS.del(k); }; };
// co: { t } albo { r }. Pierwsza zmiana w nowym podejściu odkłada starą notatkę do p.
export function zapisz(id, a, co) { const zdejmij = zabezpiecz(id, a, co, Date.now()); return zmiana(id, a, co).then(n => { zdejmij(); return n; }); }
const zmiana = (id, a, co) => poKolei(async () => {
  const s = await wez(id), m = Math.max(Date.now(), (s?.m || 0) + 1), n = s && s.a === a ? { ...s } : { a, t: '', mt: 0, r: [], mr: 0, p: pusta(s) ? s?.p || null : wersja(s) };
  if ('t' in co) Object.assign(n, { t: co.t, mt: m }); if ('r' in co) Object.assign(n, { r: co.r, mr: m }); n.m = m; return utrwal(id, n);
});
for (const k of LS.klucze(POCZ)) try { const { id, a, co, m } = JSON.parse(LS.get(k)); poKolei(() => wez(id)).then(n => (n?.m || 0) < m ? zmiana(id, a, co) : 0).then(() => LS.del(k)).catch(() => { }); } catch { LS.del(k); } // coś zostało z nagłego zamknięcia
// Notatka widziana z podejścia a: teraz to, co należy do niego, dawna to, co zostało z poprzedniego.
export const podejscie = (n, a) => !n ? { teraz: null, dawna: null } : n.a === a ? { teraz: n, dawna: pusta(n.p) ? null : n.p } : { teraz: null, dawna: !pusta(n) ? wersja(n) : pusta(n.p) ? null : n.p };
export const spis = () => Object.entries(stan().n).filter(([, m]) => m > 0).sort((x, y) => y[1] - x[1]).map(([id, m]) => ({ id, m }));

// --- łączenie urządzeń ---
// Dwie wersje tej samej notatki: w obrębie podejścia wygrywa nowszy tekst i osobno nowszy rysunek, więc można pisać na laptopie i rysować na tablecie.
// Gdy z połączenia wychodzi coś, czego nie było w żadnej z nich, notatka dostaje nowy numer wersji. Bez tego drugie urządzenie nie wiedziałoby, że ma ją pobrać.
const tresc = n => JSON.stringify([n.a, n.t, n.mt, n.r, n.mr, n.p && [n.p.a, n.p.t, n.p.r, n.p.m]]);
export function scal(x, y) {
  if (!x || !y) return x || y; const [n, s] = x.m >= y.m ? [x, y] : [y, x], razem = n.a === s.a, w = { ...n };
  if (razem && s.mt > n.mt) Object.assign(w, { t: s.t, mt: s.mt }); if (razem && s.mr > n.mr) Object.assign(w, { r: s.r, mr: s.mr });
  w.p = [n.p, s.p, razem ? null : wersja(s)].filter(q => !pusta(q) && q.a !== w.a).sort((a, b) => b.m - a.m)[0] || null; if (tresc(w) !== tresc(n)) w.m = n.m + 1; return w;
}
// zdalne: spis z drugiego urządzenia. Zwraca notatki, które trzeba wysłać albo pobrać.
export const doUzgodnienia = zdalne => [...new Set([...Object.keys(W), ...Object.keys(zdalne)])].filter(id => { const [m, w] = W[id] || [0, 0]; return m > w || Math.abs(zdalne[id] || 0) > w; });
export const przyjmij = (id, obca) => poKolei(async () => { const s = await wez(id); if (!obca) return s; const n = scal(s, obca); return JSON.stringify(n) === JSON.stringify(s) ? s : utrwal(id, n, true); });
export const uzgodniona = (id, m) => { W[id] = [W[id]?.[0] || m, m]; zapiszW(); };
export const zapomnijWersje = () => { for (const id in W) W[id][1] = 0; zapiszW(); }; // po zmianie kodu synchronizacji wszystko uzgadnia się od nowa

// do ręcznego kodu postępu trafia sam tekst, rysunki byłyby za długie
export async function teksty() { const w = {}; for (const { id } of spis()) { const n = await czytaj(id); if (n?.t.trim()) w[id] = { a: n.a, t: n.t, mt: n.mt, r: [], mr: 0, m: n.mt, p: null }; } return w; }
export async function wyczysc() { W = {}; zapiszW(); await poKolei(async () => { try { await baza('readwrite', s => s.clear()); } catch { } for (const k of LS.klucze(ZAP)) LS.del(k); }); }
