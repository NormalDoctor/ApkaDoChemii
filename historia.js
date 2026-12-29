// Ostatnio zrobione: lista zestawów zadań, testów i egzaminów oraz podgląd każdego z nich.
// Trzy źródła: zapisane zestawy (s.h), egzaminy (s.e) i starsze wyniki, przy których nie ma odpowiedzi (s.z).
import { h, odm } from './dom.js';
import * as P from './postep.js';
import { pasek, zBledem, przegladZestawu, przegladBledow } from './przeglad.js';
import { suma } from './egzamin.js';
import { MAKS } from './konfiguracja.js';

const NAZWY = { pow: 'Powtórka', test: 'Test diagnostyczny', pop: 'Poprawa' }, TOL = 5000;
export const droga = k => ({ pow: '#/powtorka', test: '#/test', pop: '#/poprawa' })[k] || `#/t/${k}/zadania`;
export const nazwaZestawu = (T, k) => NAZWY[k] || T.tematy.find(t => t.id === k)?.n || 'Zadania';
const godz = t => new Date(t).toLocaleTimeString('pl', { hour: '2-digit', minute: '2-digit' });
const nazwaDnia = t => {
  const d = P.dzien(new Date(t)), w = new Date(); if (d === P.dzien(w)) return 'Dziś'; w.setDate(w.getDate() - 1);
  return d === P.dzien(w) ? 'Wczoraj' : new Date(t).toLocaleDateString('pl', { day: 'numeric', month: 'long' });
};

// Zestawy od najnowszego: { id, k, t: kiedy, w: [[zadanie, odpowiedź, wynik, kiedy]] }. Odpowiedź undefined: nie była zapisana.
function zestawy(A) {
  const S = P.stan(), L = [], pokryte = {}, stare = new Map();
  for (const [id, q] of Object.entries(S.h)) if (!q.x && q.w.length) { L.push({ id, k: q.k, t: q.m, w: q.w, trwa: A.otwarta(q.k)?.h === id }); for (const [z] of q.w) pokryte[z] = Math.max(pokryte[z] || 0, q.m); }
  for (const [id, r] of Object.entries(S.e)) { const E = r.koniec && !r.x && A.T.egz.find(e => e.nr === r.nr); if (E) L.push({ id: 'e-' + id, k: 'egz', nr: r.nr, t: r.koniec, punkty: suma(r), w: E.z.map(z => [z.id, r.o[z.id] ?? null, r.p[z.id] == null ? null : r.p[z.id] / z.p, r.koniec]) }); }
  // Wyniki sprzed zapisywania odpowiedzi: składa je dzień i temat, a test diagnostyczny poznaje się po czasie zakończenia.
  for (const [z, [t, , r]] of Object.entries(S.z)) {
    if (z.startsWith('E') || (pokryte[z] || 0) >= t - TOL) continue;
    const k = S.g?.t >= t && S.g.t - t < 2 * TOL ? 'test' : z.slice(0, z.lastIndexOf('-')), id = `d-${P.dzien(new Date(t))}-${k}`, q = stare.get(id) || { id, k, t: 0, w: [] };
    q.w.push([z, undefined, r, t]); q.t = Math.max(q.t, t); stare.set(id, q);
  }
  for (const q of stare.values()) { q.w.sort((a, b) => a[3] - b[3]); L.push(q); }
  for (const q of L) q.w = q.w.filter(([z]) => A.zad(z)); return L.filter(q => q.w.length).sort((a, b) => b.t - a.t);
}
// Najnowsze podejście do każdego zadania
function najnowsze(A) {
  const M = new Map(); for (const q of zestawy(A)) for (const [z, o, r, t] of q.w) if (!(M.get(z)?.kiedy >= t)) M.set(z, { o, r, kiedy: t });
  return [...M].map(([id, q]) => ({ ...A.zad(id), ...q })).sort((a, b) => b.kiedy - a.kiedy);
}
const doPoprawy = A => najnowsze(A).filter(q => zBledem(q.r)), numer = z => z.id.split('-').pop();

function wiersz(A, q) {
  const zle = q.w.filter(x => zBledem(x[2])).length, czeka = q.w.filter(x => x[2] == null).length, egz = q.k === 'egz';
  const opis = [godz(q.t), q.trwa ? 'w trakcie' : '', zle ? odm(zle, 'zadanie z błędem', 'zadania z błędem', 'zadań z błędem') : czeka ? '' : 'bez błędów', czeka ? `do oceny ${czeka}` : ''].filter(Boolean).join(', ');
  return h('li', {}, h('a', { href: '#/historia/' + q.id }, h('b', {}, egz ? `Egzamin ${q.nr}` : nazwaZestawu(A.T, q.k)), h('span.pr', {}, egz ? `${q.punkty} z ${MAKS} pkt` : `${q.w.filter(x => x[2] >= 1).length} z ${q.w.length}`), h('span.dim.maly', {}, opis), pasek(q.w.map(x => x[2]))));
}
// na ekran „Dziś”: kilka ostatnich
export function ostatnie(A, ile = 3) { const L = zestawy(A); return L.length ? h('section', {}, h('h2', {}, 'Ostatnio zrobione'), h('ul.lista.hist', {}, L.slice(0, ile).map(q => wiersz(A, q))), h('div.rzad', {}, h('a.btn.pod', { href: '#/historia' }, 'Zobacz wszystko'))) : null; }

const wstecz = (href, n) => h('a.wstecz', { href }, '‹ ' + n);
export function lista(A) {
  const L = zestawy(A), ile = doPoprawy(A).length, dni = new Map(); for (const q of L) { const n = nazwaDnia(q.t); dni.set(n, [...(dni.get(n) || []), q]); }
  return h('div', {}, wstecz('#/postep', 'Postęp'), h('h1', {}, 'Ostatnio zrobione'), L.length ? h('p.dim', { style: 'margin-top:10px' }, 'Wybierz zestaw, test albo egzamin, żeby zobaczyć odpowiedzi i rozwiązania.') : h('p', { style: 'margin-top:12px' }, 'Nie ma tu jeszcze zadań. Pojawią się po rozwiązaniu pierwszego zadania.'),
    ile ? h('ul.lista', {}, h('li', {}, h('a', { href: '#/historia/bledy' }, h('span', {}, h('b', {}, 'Zadania do poprawy'), h('br'), h('span.dim.maly', {}, 'Ostatnia odpowiedź była błędna albo niepełna.')), h('span.pr', {}, ile)))) : null,
    [...dni].map(([n, Q]) => [h('h2', {}, n), h('ul.lista.hist', {}, Q.map(q => wiersz(A, q)))]));
}
export function zestaw(A, id) {
  const q = zestawy(A).find(x => x.id === id); if (!q) return h('div', {}, wstecz('#/historia', 'Ostatnio zrobione'), h('h1', {}, 'Nie ma tego zestawu'), h('p', { style: 'margin-top:12px' }, 'W historii zostaje ostatni tysiąc odpowiedzi, a starsze zestawy znikają.'));
  const mieszane = !!NAZWY[q.k], dobrze = q.w.filter(x => x[2] >= 1).length;
  return h('div', {}, wstecz('#/historia', 'Ostatnio zrobione'), h('h1', {}, nazwaZestawu(A.T, q.k)), h('p.dim', { style: 'margin:8px 0 0' }, `${nazwaDnia(q.t)}, ${godz(q.t)}. Dobrze ${dobrze} z ${q.w.length}.`),
    q.trwa || !mieszane ? h('div.rzad', {}, q.trwa ? h('a.btn.gl', { href: droga(q.k) }, 'Rozwiązuj dalej') : null, mieszane ? null : h('a.btn.pod', { href: `#/t/${q.k}/lekcja` }, 'Lekcja'), mieszane ? null : h('a.btn.pod', { href: `#/t/${q.k}/notatka` }, 'Notatka')) : null,
    przegladZestawu(q.w.map(([z, o, r], i) => ({ ...A.zad(z), nr: i + 1, tytul: `Zadanie ${i + 1}`, o, r })), { mieszane }));
}
export function bledy(A) {
  const L = doPoprawy(A);
  return h('div', {}, wstecz('#/historia', 'Ostatnio zrobione'), h('h1', {}, 'Zadania do poprawy'), h('p', { style: 'margin-top:12px' }, L.length ? `${odm(L.length, 'zadanie', 'zadania', 'zadań')}, od najnowszych. Zadanie znika stąd, gdy rozwiążesz je bezbłędnie.` : 'Wszystkie rozwiązane zadania są zrobione dobrze.'),
    L.length ? przegladBledow(L.map(q => ({ ...q, tytul: `Zadanie ${numer(q.z)}` }))) : null);
}
// wszystkie rozwiązane zadania z jednego tematu
export const ileZTematu = (A, id) => A.T.tematy.find(t => t.id === id).z.filter(z => P.stan().z[z.id]).length;
export function zTematu(A, id) {
  const t = A.T.tematy.find(q => q.id === id), L = najnowsze(A).filter(q => q.z.id.startsWith(id + '-')).sort((a, b) => numer(a.z) - numer(b.z));
  return h('div', {}, wstecz(`#/t/${id}`, t.n), h('h1', {}, 'Rozwiązane zadania'), h('p.dim', { style: 'margin:8px 0 0' }, `${t.n}. Przy każdym zadaniu jest ostatnia odpowiedź.`), L.length ? przegladZestawu(L.map(q => ({ ...q, nr: +numer(q.z), tytul: `Zadanie ${numer(q.z)}` })), {}) : h('p', { style: 'margin-top:12px' }, 'W tym temacie nie ma jeszcze rozwiązanych zadań.'));
}
