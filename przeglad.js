// Przegląd rozwiązanych zadań: wpisana odpowiedź, poprawne rozwiązanie, numery zadań z wynikiem i filtr „Z błędem”.
import { h, pkt, odm } from './dom.js';
import { zadanie, ocen, pasuje } from './zadanie.js';
import { stan, zmien } from './postep.js';
import * as N from './notatki.js';
import * as Notatnik from './notatnik.js';

const klasa = r => r == null ? '' : r >= 1 ? 'ok' : r > 0 ? 'cz' : 'nie';
export const zBledem = r => r != null && r < 1;
export const pasek = W => h('span.pasek', { 'aria-hidden': 'true' }, W.map(r => h('i', { class: klasa(r) })));

// Nowy zestaw z podanych zadań, np. z tych, w których był błąd
export function popraw(ids) {
  zmien(s => { s.s.pop = { id: ids, i: 0, w: [], o: null, sp: 0, m: Date.now() }; });
  if (location.hash === '#/poprawa') dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = '#/poprawa';
}

// Numery zadań i filtr nad listą. K: [{ nr, el, maks, r() }], gdzie r() to wynik 0..1 albo null, gdy zadanie czeka na ocenę.
export function spis(K, start = 'wsz') {
  let f = start; const FILTR = { wsz: ['Wszystkie', () => true], zle: ['Z błędem', k => zBledem(k.r())], czeka: ['Do oceny', k => k.r() == null] };
  const pokaz = n => { f = n; K.forEach(k => { k.el.hidden = !FILTR[f][1](k); }); rys(); };
  const B = K.map(k => h('button', { type: 'button', onclick: () => { if (k.el.hidden) pokaz('wsz'); k.el.tabIndex = -1; k.el.focus({ preventScroll: true }); k.el.scrollIntoView({ block: 'start', behavior: 'smooth' }); } })), F = h('div.zakl.wiele');
  // po zmianie oceny odświeżają się numery i liczby, ale zadanie nie znika spod palca
  const rys = () => {
    K.forEach((k, i) => { const r = k.r(), p = Math.round(r * k.maks); B[i].className = klasa(r); B[i].setAttribute('aria-label', `Zadanie ${k.nr}, ${r == null ? 'czeka na ocenę' : `${pkt(p)} z ${k.maks}`}`); B[i].replaceChildren(h('b', {}, k.nr), h('small', {}, r == null ? '?' : r >= 1 ? '✓' : r > 0 ? `${p}/${k.maks}` : '✗')); });
    const ile = n => K.filter(FILTR[n][1]).length, L = Object.keys(FILTR).filter(n => n === 'wsz' || n === f || ile(n)); F.hidden = L.length < 2;
    F.replaceChildren(...L.map(n => h('button', { type: 'button', 'aria-pressed': n === f, onclick: () => pokaz(n) }, `${FILTR[n][0]}: ${ile(n)}`)));
  };
  pokaz(K.some(FILTR[f][1]) ? f : 'wsz'); return { el: h('div', {}, h('div.numery', {}, B), F), rys };
}

// q: { z: zadanie, t: temat albo egzamin, tytul, o: odpowiedź (undefined, gdy nie jest zapisana), r: wynik 0..1 }
export function kartaZadania({ z, t, tytul, o, r }, { mieszane, uwaga } = {}) {
  const znana = o !== undefined && pasuje(z, o), k = zadanie(z, { odp: znana ? o : null }), p = Math.round(r * z.p); k.pokaz(ocen(z, znana ? o : null), !znana);
  if (z.typ === 'otwarte' && !(znana && o)) k.el.querySelector('textarea').parentElement.replaceChildren(znana ? h('p.dim', {}, 'Rozwiązanie na kartce albo bez odpowiedzi.') : '');
  const w = h('div.wynik', {}, h('h3', {}, 'Rozwiązanie'), znana || !uwaga ? null : h('p.dim', {}, 'Ta odpowiedź nie jest zapisana. Widać tylko wynik i poprawne rozwiązanie.'), h('div.tresc', { html: z.w }),
    z.k ? h('details', {}, h('summary', {}, 'Za co są punkty'), h('ul', {}, z.k.map(([n, x]) => h('li', { html: `<b>${pkt(n)}</b>: ${x}` })))) : null);
  k.el.prepend(h('div.zn', {}, h('h3', {}, tytul), h('b', { class: 'ocena ' + klasa(r) }, r == null ? 'Czeka na ocenę' : `${pkt(p)} z ${z.p}`)), mieszane ? h('p.maly.skad', {}, t.id ? h('a', { href: `#/t/${t.id}/lekcja` }, t.n) : t.n) : ''); k.el.append(w);
  if (stan().n[z.id] > 0) N.czytaj(z.id).then(n => { const q = [n, n?.p].find(x => !N.pusta(x)); if (q) w.append(h('details.dawna', {}, h('summary', {}, 'Notatka do tego zadania'), Notatnik.podglad(q, z.id, `${t.n}, zadanie ${z.id.split('-').pop()}`))); }).catch(() => { });
  return k.el;
}
const przyciskPoprawy = zle => zle.length ? h('button.btn.mal', { onclick: () => popraw(zle.slice(0, 15).map(q => q.z.id)) }, zle.length > 15 ? 'Popraw 15 najnowszych' : `Popraw ${odm(zle.length, 'zadanie', 'zadania', 'zadań')} z błędem`) : null;

// Cały zestaw: numery, filtr, zadania i ponowne rozwiązanie
export function przegladZestawu(Q, { start, mieszane } = {}) {
  const uwaga = Q.some(q => q.o === undefined), wszystkie = Q.every(q => q.o === undefined), K = Q.map(q => ({ nr: q.nr, maks: q.z.p, r: () => q.r, el: kartaZadania(q, { mieszane, uwaga: uwaga && !wszystkie }) }));
  return h('div', {}, wszystkie ? h('p.dim', {}, 'Tych odpowiedzi aplikacja jeszcze nie zapisywała. Widać wynik i poprawne rozwiązanie, ale nie to, co było wpisane.') : null, Q.length > 1 ? spis(K, start).el : null, h('div.egz', {}, K.map(k => k.el)),
    h('div.rzad', {}, przyciskPoprawy(Q.filter(q => zBledem(q.r))), h('button.btn', { onclick: () => popraw(Q.map(q => q.z.id)) }, Q.length > 1 ? 'Rozwiąż wszystkie jeszcze raz' : 'Rozwiąż jeszcze raz')));
}
// Długa lista błędów z różnych dni, po dziesięć zadań
export function przegladBledow(Q) {
  const L = h('div.egz'), wiecej = h('button.btn', { onclick: () => dodaj() }), dodaj = () => { const n = L.children.length; L.append(...Q.slice(n, n + 10).map(q => kartaZadania(q, { mieszane: true, uwaga: true }))); const z = Q.length - L.children.length; wiecej.hidden = !z; wiecej.textContent = `Pokaż następne ${Math.min(10, z)}`; };
  dodaj(); return h('div', {}, h('div.rzad', {}, przyciskPoprawy(Q)), L, h('div.rzad', {}, wiecej));
}
