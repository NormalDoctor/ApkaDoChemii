// Postęp zapisany w przeglądarce: zapis, łączenie dwóch urządzeń, powtórki, opanowanie tematów, plan dnia.
import { KONKURS } from './konfiguracja.js';
const KLUCZ = 'chemia.postep.v1', DZIEN = 864e5;
const pusty = () => ({ v: 1, z: {}, l: {}, x: {}, d: {}, p: {}, e: {}, s: {}, n: {}, h: {}, g: null });
export const LS = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } }, del: k => { try { localStorage.removeItem(k); } catch { } }, klucze: p => { try { return Object.keys(localStorage).filter(k => k.startsWith(p)); } catch { return []; } } };
let S; try { S = { ...pusty(), ...JSON.parse(LS.get(KLUCZ) || '{}') }; } catch { S = pusty(); }
export const URZ = LS.get('chemia.urz') || (() => { const u = Math.random().toString(36).slice(2, 7); LS.set('chemia.urz', u); return u; })();
const sluch = new Set();
export const naZmiane = f => sluch.add(f);
export const stan = () => S;
export function zmien(f, cicho) { f(S); LS.set(KLUCZ, JSON.stringify(S)); if (!cicho) sluch.forEach(g => g()); }

export const dzien = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const nrDnia = (d = new Date()) => Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - new Date(2026, 0, 1).getTime()) / DZIEN);
export const dniDoKonkursu = (d = new Date()) => nrDnia(KONKURS) - nrDnia(d);

// Historia odpowiedzi: s.h[zestaw] = { k: temat, 'pow', 'test' albo 'pop', m: ostatnia zmiana, w: [[zadanie, odpowiedź, wynik 0..1, kiedy]], x: 1, gdy odrzucony }.
// Zostaje ostatnie 1000 odpowiedzi. Starsze zestawy znikają w całości, a po ich zadaniach zostaje sam wynik w s.z.
const ILE_HIST = 1000; export const przytnij = (H, maks = ILE_HIST) => { let n = 0; return Object.fromEntries(Object.entries(H).sort((a, b) => b[1].m - a[1].m).filter(([, q]) => (n += q.w.length + 1) <= maks)); };
export const nowyZestaw = () => Date.now().toString(36) + '-' + URZ;
export const zapiszOdp = (zest, k, id, o, r) => zmien(s => { const t = Date.now(), q = s.h[zest]?.x ? null : s.h[zest]; s.h[zest] = { k, m: t, w: [...(q?.w || []).filter(x => x[0] !== id), [id, Array.isArray(o) ? [...o] : o ?? null, Math.round(r * 100) / 100, t]] }; s.h = przytnij(s.h); }, true);
export const usunZestaw = zest => zmien(s => { if (s.h[zest]) s.h[zest] = { k: s.h[zest].k, m: Date.now(), w: [], x: 1 }; });
const scalZestaw = (a, b) => { // ten sam zestaw robiony na dwóch urządzeniach
  if (!a || !b) return a || b; const [n, s] = b.m > a.m ? [b, a] : [a, b]; if (n.x) return n;
  const M = new Map(); for (const q of [...s.w, ...n.w].sort((x, y) => x[3] - y[3])) M.set(q[0], q); return { ...n, w: [...M.values()] };
};

// Łączenie: dla każdego wpisu wygrywa nowszy, liczniki dzienne są osobne dla urządzeń.
export function polacz(A, B) {
  const R = { ...pusty(), ...A }; const nowszy = (x, y, k) => !x ? y : !y ? x : (k(y) > k(x) ? y : x);
  R.z = { ...A.z }; for (const i in B.z || {}) { const a = R.z[i], b = B.z[i]; const w = nowszy(a, b, q => q[0]); R.z[i] = a && b ? [w[0], Math.max(a[1], b[1]), w[2], w[3], w[4]] : w; }
  for (const k of ['l', 'x']) { R[k] = { ...A[k] }; for (const i in B[k] || {}) R[k][i] = Math.max(R[k][i] || 0, B[k][i]); }
  R.d = structuredClone(A.d || {}); for (const i in B.d || {}) { R.d[i] ||= {}; for (const u in B.d[i]) { const a = R.d[i][u], b = B.d[i][u]; R.d[i][u] = !a || b[0] > a[0] ? b : a; } }
  R.p = { ...A.p }; for (const i in B.p || {}) { const a = R.p[i], b = B.p[i]; R.p[i] = !a || b.o < a.o ? b : a; }
  R.e = { ...A.e }; for (const i in B.e || {}) R.e[i] = nowszy(R.e[i], B.e[i], q => q.m || 0);
  R.s = { ...A.s }; for (const i in B.s || {}) R.s[i] = nowszy(R.s[i], B.s[i], q => q.m || 0); // niedokończone testy i zestawy
  const H = { ...A.h }; for (const i in B.h || {}) H[i] = scalZestaw(H[i], B.h[i]); R.h = przytnij(H);
  R.n = { ...A.n }; for (const i in B.n || {}) if (Math.abs(B.n[i]) > Math.abs(R.n[i] || 0)) R.n[i] = B.n[i]; // spis notatek, treść leży w notatki.js
  R.g = nowszy(A.g, B.g, q => q.t); return R;
}
export function wczytaj(inny) { const przed = JSON.stringify(S); const R = polacz(S, inny); if (JSON.stringify(R) !== przed) zmien(s => { Object.assign(s, R); }); return R; }
// druga karta w tej samej przeglądarce: przejmij jej zapis, zamiast go nadpisać
globalThis.addEventListener?.('storage', e => { if (e.key !== KLUCZ || !e.newValue) return; try { const n = { ...pusty(), ...JSON.parse(e.newValue) }; S = Object.keys(n.z).length + Object.keys(n.e).length + Object.keys(n.l).length ? polacz(S, n) : n; } catch { } });
export function wyczysc() { S = pusty(); LS.set(KLUCZ, JSON.stringify(S)); sluch.forEach(g => g()); }

const PRZERWA = [0, 1, 2, 4, 8, 16];
export function zapiszWynik(id, r, licz = true) { // r: 0..1; licz=false przy zmianie oceny tego samego podejścia
  zmien(s => {
    const a = s.z[id], t = nrDnia(); const b = r >= 1 ? (a ? Math.min(5, a[3] + 1) : 3) : r >= .5 ? 2 : 1;
    let nast = t + PRZERWA[b]; const k = nrDnia(KONKURS) - 1; if (b < 5 && t < k && nast > k) nast = Math.max(t + 1, k);
    s.z[id] = [Date.now(), (a?.[1] || 0) + 1, Math.round(r * 100) / 100, b, nast];
    if (!licz) return;
    const d = (s.d[dzien()] ||= {}), u = (d[URZ] ||= [0, 0]); u[0]++; if (r >= 1) u[1]++;
  });
}
export const doPowtorki = () => { const t = nrDnia(); return Object.entries(S.z).filter(([i, a]) => a[4] <= t && !i.startsWith('E')).sort((a, b) => a[1][3] - b[1][3] || a[1][4] - b[1][4]).map(a => a[0]); };
export const opanowanie = t => Math.round(100 * t.z.reduce((a, z) => a + (S.z[z.id]?.[2] || 0), 0) / t.z.length);
export const zrobione = t => t.z.filter(z => S.z[z.id]).length;
export const poziom = p => p === 0 ? 0 : p < 25 ? 1 : p < 45 ? 2 : p < 60 ? 3 : p < 75 ? 4 : p < 85 ? 5 : p < 100 ? 6 : 7;
export const dzisZrobione = () => Object.values(S.d[dzien()] || {}).reduce((a, u) => a + u[0], 0);

const EGZ_DNI = { 13: 1, 11: 2, 9: 3, 7: 4, 4: 5, 2: 6 }; // ile dni przed konkursem: który próbny egzamin
export function planDnia(tematy, ileEgz) {
  const D = dniDoKonkursu(), k = dzien(), out = [];
  const pow = doPowtorki(); const zrobEgz = nr => Object.values(S.e).some(e => e.nr === nr && e.koniec);
  if (!S.g) out.push({ typ: 'diag' });
  if (pow.length) out.push({ typ: 'pow', ile: Math.min(pow.length, 15) });
  let nrE = 0; if (D > 0) for (const [d, nr] of Object.entries(EGZ_DNI)) if (+d >= D && nr <= ileEgz && !zrobEgz(nr) && (!nrE || nr < nrE)) nrE = nr;
  if (nrE) out.push({ typ: 'egz', nr: nrE });
  if (D === 1) out.push({ typ: 'notatki' });
  if (D !== 1) {
    let p = S.p[k];
    if (!p) {
      const zost = tematy.filter(t => opanowanie(t) < 85 || zrobione(t) < t.z.length * .7);
      const w = t => (S.g?.w?.[t.id] ?? .5) * 2 + (t.etap === 2 ? 0 : 1.2) + opanowanie(t) / 100;
      zost.sort((a, b) => w(a) - w(b) || a.nr - b.nr);
      const n = D > 1 ? Math.min(4, Math.max(1, Math.ceil(zost.length / Math.max(1, D - 2)))) : 2;
      p = { o: Date.now(), t: zost.slice(0, nrE ? Math.max(1, n - 1) : n).map(t => t.id) };
      if (S.g || Object.keys(S.z).length) zmien(s => { s.p[k] = p; }, true);
    }
    for (const id of p.t) { const t = tematy.find(q => q.id === id); if (t) out.push({ typ: 'temat', t, gotowe: zrobione(t) === t.z.length && !!S.l[id] }); }
  }
  return out;
}
