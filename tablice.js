import { h, $ } from './dom.js';
import { UKLAD, pozycja, ANIONY, ROZP, SZEREG } from './uklad.js';
import { fmt } from './chem.js';
const p = v => String(v).replace('.', ',');
const NIEMET = new Set('H He C N O F Ne P S Cl Ar Se Br Kr I Xe At Rn B Si As Te Og Ts'.split(' '));
function uklad() {
  const g = h('div.uo'); for (let i = 1; i <= 18; i++) g.append(h('div.gr', { style: `grid-area:1/${i}` }, i));
  for (const e of UKLAD) { const [o, k] = pozycja(e.z); g.append(h('div' + (NIEMET.has(e.s) ? '' : '.met'), { style: `grid-area:${o + 1 + (o > 7 ? 1 : 0)}/${k}` }, h('div', { style: 'all:unset;display:flex;justify-content:space-between;font-size:11px' }, h('span', {}, e.z), h('span', {}, e.e == null ? '' : p(e.e.toFixed(1)))), h('div', { style: 'all:unset;display:block', class: 's' }, h('span.s', {}, e.s)), h('div', { style: 'all:unset;display:block' }, h('span.m', {}, p(e.m)), h('br'), h('span.n', {}, e.n)))); }
  return h('div', {}, h('p.maly.dim', {}, 'Lewy górny róg: liczba atomowa, prawy górny: elektroujemność, pod symbolem masa atomowa w u. Szare tło mają metale. Przesuwaj w bok.'), h('div.przew', {}, g));
}
function rozp() {
  return h('div', {}, h('p.maly.dim', {}, 'R: dobrze rozpuszczalna, T: trudno rozpuszczalna, N: praktycznie nierozpuszczalna, kreska: rozkłada się w wodzie albo nie została otrzymana. Oznaczenia jak w arkuszu rejonowym 2024/2025.'),
    h('div.przew', {}, h('table.roz', {}, h('thead', {}, h('tr', {}, h('th'), ANIONY.map(a => h('th', { html: fmt(a) })))), h('tbody', {}, Object.entries(ROZP).map(([k, w]) => h('tr', {}, h('th', { html: fmt(k) }), [...w].map(c => h('td', { class: c === '-' ? '' : c }, c === '-' ? '–' : c))))))));
}
const szereg = () => h('div', {}, h('p', {}, 'Od najbardziej do najmniej aktywnego:'), h('p', { style: 'font-size:21px;line-height:1.9', html: SZEREG.map(s => s === 'H2' ? `<b style="color:var(--malina)">${fmt(s)}</b>` : `<b>${s}</b>`).join(', ') }), h('ul', { html: '<li>Metale przed wodorem wypierają go z kwasów takich jak HCl.</li><li>Metal wypiera z roztworu soli każdy metal stojący za nim.</li>' }));
const T = [['uklad', 'Układ okresowy', uklad], ['rozp', 'Rozpuszczalność', rozp], ['szereg', 'Szereg aktywności', szereg]];
export function tablice(start = 'uklad') {
  const c = h('div'); const B = T.map(([k, n, f]) => h('button', { type: 'button', role: 'tab', onclick: () => pokaz(k) }, n));
  const pokaz = k => { T.forEach(([q, , f], i) => { B[i].setAttribute('aria-selected', q === k); if (q === k) c.replaceChildren(f()); }); }; pokaz(start);
  return h('div', {}, h('div.zakl', { role: 'tablist' }, B), c);
}
export function oknoTablic() {
  let d = $('#okno-tablic'); if (!d) { d = h('dialog', { id: 'okno-tablic', 'aria-label': 'Tablice' }, h('div.dg', {}, h('b', {}, 'Tablice'), h('button.btn.pod', { onclick: () => d.close() }, 'Zamknij')), h('div.dt', {}, tablice())); d.addEventListener('click', e => { if (e.target === d) d.close(); }); document.body.append(d); }
  d.showModal();
}
