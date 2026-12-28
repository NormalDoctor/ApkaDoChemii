// Własna klawiatura zamiast klawiatury telefonu: wzory i równania albo liczby z jednostkami.
// Wzory: cyfra sama trafia we właściwe miejsce, po symbolu lub nawiasie jest indeksem, gdzie indziej współczynnikiem. Ładunki mają osobne klawisze.
// Indeks można też dopisać później: kursor postawiony palcem tuż za substancją wraca do niej, a cyfra dopisana za ładunkiem trafia przed ładunek.
// Liczby: cyfry obok jednostek. Jednostka zawsze staje za liczbą, a następna ją zamienia, więc nic nie trzeba kasować.
// Oba układy są zawsze takie same (bez gotowych reszt kwasowych, zawsze komplet jednostek), żeby klawiatura nie podpowiadała odpowiedzi.
import { h, schowaj } from './dom.js';
import { UKLAD, pozycja } from './uklad.js';
import { ladnie, porzadek, jednostka, ladnaIlosc, porzadekIlosci, podzielIlosc } from './chem.js';
import { LS } from './postep.js';

const CZESTE = 'H O C N S P Cl Na K Mg Ca Ba Al Zn Fe Cu Ag Pb Br I'.split(' ');
const JEDNOSTKI = ['mg', 'g', 'kg', 't', 'cm³', 'dm³', 'm³', 'g/cm³', '%', '°C', 'u', 's', 'min', 'h', 'dni', 'lat'];
const LADUNKI = ['⁺', '²⁺', '³⁺', '⁻', '²⁻', '³⁻'], SUB = '₀₁₂₃₄₅₆₇₈₉';
const PO_SYMBOLU = /[A-Za-z)\]₀-₉]$/;
const LEWA = /( [+→⇄=] |e⁻|[⁰¹²³⁴-⁹]*[⁺⁻]|[A-Z][a-z]|[\s\S])$/, LEWA_TEKST = /( [+→⇄=] |[⁰¹²³⁴-⁹]*[⁺⁻]|[\s\S])$/u, PRAWA = /^( [+→⇄=] |e⁻|[⁰¹²³⁴-⁹]*[⁺⁻]|[A-Z][a-z]|[\s\S])/;
// długość ładunku na końcu zapisu; elektron e⁻ to nie jon
const ladunek = l => /(^|[^A-Z])e⁻$/.test(l) ? 0 : l.match(/[A-Za-z)\]₀-₉]([⁰¹²³⁴-⁹]*[⁺⁻])$/)?.[1].length || 0;
// Miejsce, w którym naprawdę się pisze. Między substancją a znakiem reakcji nic nie może stać: „N |+ 3H₂” to dalej azot, a „N +| 3H₂” to już wodór.
export const wlasciwe = (v, k) => {
  const l = v.slice(0, k), p = v.slice(k); if (/[^\s+→⇄=] +$/.test(l) && /^([+→⇄=]|$)/.test(p)) return l.trimEnd().length;
  return / [+→⇄=]$/.test(l) && p[0] === ' ' ? k + p.match(/^ +/)[0].length : k;
};
let kl = null, pole = null, tryb = '', cyfry = [], gotowy = null, dotyk = 0; // tryb: rownanie, wzor, tekst, ilosc (liczba z jednostką), liczba
// zamyka po wyjściu z pola, chyba że to dotknięcie klawisza zabrało mu kursor (zdarza się na iPhonie)
const poWyjsciu = (p, ms = 0) => setTimeout(() => { if (pole !== p || document.activeElement === p) return; const t = 700 - (Date.now() - dotyk); if (t > 0) poWyjsciu(p, t); else zamknij(); }, ms);

// wybór klawiatury zapamiętany na urządzeniu, osobno dla wzorów i dla liczb
const liczbowy = (t = tryb) => t === 'ilosc' || t === 'liczba', klucz = t => liczbowy(t) ? 'chemia.klawl' : 'chemia.klaw';
const wlasna = t => LS.get(klucz(t)) !== 'abc', POLA = t => liczbowy(t) ? '.li' : '.wz';
const wejscie = p => { const t = p.dataset.tr; p.inputMode = wlasna(t) ? 'none' : t === 'liczba' ? 'decimal' : 'text'; };
const oznacz = () => { document.body.classList.toggle('abc', !wlasna('wzor')); document.body.classList.toggle('abcl', !wlasna('ilosc')); };
const zazn = () => [pole.selectionStart ?? pole.value.length, pole.selectionEnd ?? pole.value.length];
const zmieniono = () => pole.dispatchEvent(new Event('input', { bubbles: true }));
const wpisz = (t, a, b) => { pole.setRangeText(t, a, b, 'end'); zmieniono(); };
const dosun = () => { if (!pole || tryb === 'tekst' || liczbowy()) return; const [a, b] = zazn(), k = wlasciwe(pole.value, a); if (a === b && k !== a) pole.setSelectionRange(k, k); };
const nastepne = () => { const L = [...(pole.closest('.zad')?.querySelectorAll('input[type=text]:enabled,textarea:enabled') || [])]; return L[L.indexOf(pole) + 1]; };

// Liczba i jednostka trzymane osobno: kursor zawsze wraca do liczby, więc kolejność wpisywania nie ma znaczenia.
const ustaw = (n, u, k = n.length) => { pole.value = n + (u ? (n ? ' ' : '') + u : ''); pole.setSelectionRange(k, k); zmieniono(); };
const wLiczbie = f => { let [a, b] = zazn(), [n, u] = podzielIlosc(pole.value); const k = n.length; if (a !== b && b > k) u = ''; f(n.slice(0, Math.min(a, k)), n.slice(Math.min(b, k)), u); };

const AKCJE = {
  znak(t) { const [a, b] = zazn(), q = a === b && LADUNKI.includes(t) ? ladunek(pole.value.slice(0, a)) : 0; wpisz(t, a - q, b); }, // drugi ładunek zamienia pierwszy
  jedt(j) { const [a, b] = zazn(); wpisz((/\d$/.test(pole.value.slice(0, a)) ? ' ' : '') + j, a, b); }, // jednostka w obliczeniach
  cyfra(c) {
    if (liczbowy()) return wLiczbie((l, p, u) => ustaw(l + c + p, u, l.length + 1));
    const [a, b] = zazn(), l = pole.value.slice(0, a), q = a === b ? ladunek(l) : 0;
    if (q) { pole.setRangeText(SUB[c], a - q, a - q, 'preserve'); pole.setSelectionRange(a + 1, a + 1); zmieniono(); } else wpisz(PO_SYMBOLU.test(l) ? SUB[c] : c, a, b);
  },
  przecinek() { wLiczbie((l, p, u) => { if (/[.,]/.test(l + p)) return; const c = /\d$/.test(l) ? ',' : '0,'; ustaw(l + c + p, u, l.length + c.length); }); },
  minus() { const [n, u] = podzielIlosc(pole.value); ustaw(/^[−-]/.test(n) ? n.slice(1) : '−' + n, u); },
  jedn(j) { const [n, u] = podzielIlosc(pole.value), z = u && jednostka(u) === j ? '' : j; ustaw(n, z, n ? n.length + (z ? z.length + 1 : 0) : 0); }, // drugie dotknięcie tej samej jednostki ją zdejmuje
  dzialanie(z) { // „+”, „→” i „=” zawsze ze spacjami, a drugie naciśnięcie zamienia znak zamiast go dokładać; w tekście druga strzałka to reakcja odwracalna
    const [a, b] = zazn(), przed = pole.value.slice(0, a), l = przed.replace(/ *[+→⇄=]? *$/, ''), p = pole.value.slice(b).replace(tryb === 'tekst' ? /^ +/ : /^ *[+→⇄=]? */, ''); if (z === '→' && tryb === 'tekst' && / → $/.test(przed)) z = '⇄';
    const n = `${l}${/\S$/.test(l) ? ' ' : ''}${z} `;
    pole.value = n + p; pole.setSelectionRange(n.length, n.length); zmieniono();
  },
  usun() {
    if (liczbowy()) { const [a, b] = zazn(), [n, u] = podzielIlosc(pole.value); return a === b && u && (a > n.length || !n) ? ustaw(n, '') : wLiczbie((l, p, j) => { if (a === b) l = l.slice(0, -1); ustaw(l + p, j, l.length); }); }
    const [a, b] = zazn(); if (a !== b) return wpisz('', a, b); if (a) wpisz('', a - pole.value.slice(0, a).match(tryb === 'tekst' ? LEWA_TEKST : LEWA)[0].length, a);
  },
  lewo() { const [a] = zazn(), k = liczbowy() ? podzielIlosc(pole.value)[0].length : a, n = a > k ? k : a ? a - pole.value.slice(0, a).match(LEWA)[0].length : 0; pole.setSelectionRange(n, n); },
  prawo() { const [, b] = zazn(); if (liczbowy() && b >= podzielIlosc(pole.value)[0].length) return pole.setSelectionRange(pole.value.length, pole.value.length); const m = pole.value.slice(b).match(PRAWA), n = b + (m ? m[0].length : 0); pole.setSelectionRange(n, n); },
  gotowe() { const n = tryb !== 'tekst' && nastepne(); if (n) { n.focus(); if (pole && pole !== n) zamknij(); } else { const p = pole; zamknij(); p.blur(); } },
  inne() { kl.classList.toggle('calosc'); },
  abc() { // klawiatura telefonu, na życzenie
    const p = pole; if (tryb !== 'tekst') { LS.set(klucz(tryb), 'abc'); oznacz(); document.querySelectorAll(POLA(tryb)).forEach(wejscie); } else p.inputMode = 'text';
    zamknij(); p.blur(); p.focus();
  },
};
function odswiez() {
  if (!pole || !kl) return; if (liczbowy()) { const j = jednostka(podzielIlosc(pole.value)[1]); kl.querySelectorAll('.jed button').forEach(b => b.setAttribute('aria-pressed', b.dataset.x === j)); return; }
  const k = zazn()[0], l = pole.value.slice(0, tryb === 'tekst' ? k : wlasciwe(pole.value, k)), ind = PO_SYMBOLU.test(l) || ladunek(l) > 0; kl.classList.toggle('ind', ind);
  cyfry.forEach((b, i) => b.setAttribute('aria-label', `${ind ? 'indeks' : 'współczynnik'} ${(i + 1) % 10}`));
}
function zbuduj() {
  const k = (akcja, arg, tresc, atr = {}) => h('button', { type: 'button', tabindex: '-1', 'data-a': akcja, 'data-x': arg, ...atr }, tresc);
  const poz = () => h('i.poz'), IK = d => { const s = h('span'); s.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`; return s.firstChild; };
  cyfry = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(c => k('cyfra', c, [poz(), h('span', {}, c)]));
  const tab = h('div.kt', {}, UKLAD.map(e => { const [o, g] = pozycja(e.z); return k('znak', e.s, e.s, { style: `grid-area:${o}/${g}`, title: e.n, 'aria-label': `${e.n}, ${e.s}` }); }));
  gotowy = k('gotowe', '', 'Gotowe', { class: 'gl' });
  kl = h('div', { id: 'klawiatura', role: 'group', 'aria-label': 'Klawiatura wzorów' },
    h('div.ku', {}, h('div.kr.k7', {}, CZESTE.map(s => k('znak', s, s)), k('inne', '', 'Inne', { class: 'fn', 'aria-label': 'Wszystkie pierwiastki' })),
      h('div', {}, h('div.kr.k10.cy', {}, cyfry), h('div.kr.k10', {}, k('znak', '(', '('), k('znak', ')', ')'), k('znak', '·', '·', { class: 'duz', 'aria-label': 'kropka hydratu' }), k('znak', 'e⁻', h('span', {}, 'e', h('sup', {}, '−')), { class: 'el', 'aria-label': 'elektron' }), LADUNKI.map((z, i) => { const n = i % 3 ? i % 3 + 1 : '', m = i > 2; return k('znak', z, [poz(), h('span', {}, n + (m ? '−' : '+'))], { class: 'lad', 'aria-label': `ładunek ${n || 1} ${m ? 'minus' : 'plus'}` }); })),
        h('div.kr.k10.ob', {}, k('dzialanie', '=', '=', { class: 'duz', 'aria-label': 'równa się' }), k('znak', '−', '−', { class: 'duz', 'aria-label': 'minus' }), k('znak', ':', ':', { class: 'duz', 'aria-label': 'podzielić' }), k('znak', ',', ',', { class: 'duz', 'aria-label': 'przecinek' }), k('znak', '%', '%'), k('jedt', 'g', 'g'), k('jedt', 'cm³', 'cm³', { class: 'mn' }), k('znak', ' ', 'spacja', { class: 'fn sp' }), k('znak', '\n', IK('<path d="M19.500 6v7h-14M10 8.500L5.500 13l4.500 4.500"/>'), { class: 'fn', 'aria-label': 'nowy wiersz' })))),
    h('div.lu', {}, h('div.kr.k3', {}, [1, 2, 3, 4, 5, 6, 7, 8, 9].map(c => k('cyfra', c, c)), k('przecinek', '', ',', { class: 'duz', 'aria-label': 'przecinek' }), k('cyfra', 0, 0), k('minus', '', '−', { 'aria-label': 'liczba ujemna' })), h('div.kr.k4.jed', {}, JEDNOSTKI.map(j => k('jedn', j, j)))),
    h('div.kc', {}, h('div.kn', {}, h('b', {}, 'Wszystkie pierwiastki'), k('inne', '', 'Wróć', { class: 'fn' })), h('div.przew', {}, tab)),
    h('div.kr.ko', {}, k('abc', '', 'abc', { class: 'fn', 'aria-label': 'Klawiatura telefonu' }), k('lewo', '', IK('<path d="M14.5 5.5L8 12l6.500 6.500"/>'), { class: 'fn', 'aria-label': 'Kursor w lewo' }), k('prawo', '', IK('<path d="M9.500 5.500L16 12l-6.500 6.500"/>'), { class: 'fn', 'aria-label': 'Kursor w prawo' }),
      k('dzialanie', '+', '+', { class: 'duz', 'aria-label': 'plus między substancjami' }), k('dzialanie', '→', '→', { class: 'duz', 'aria-label': 'strzałka reakcji' }), k('usun', '', IK('<path d="M8.500 5H21v14H8.500L2.500 12zM11.500 9.500l5 5M16.500 9.500l-5 5"/>'), { class: 'fn', 'aria-label': 'Usuń' }), gotowy));
  // pole nie może stracić kursora, gdy palec dotyka klawisza
  for (const t of ['pointerdown', 'mousedown']) kl.addEventListener(t, e => { if (!e.target.classList.contains('przew') && (t === 'mousedown' || e.pointerType === 'mouse')) e.preventDefault(); });
  for (const t of ['pointerdown', 'touchstart']) kl.addEventListener(t, () => { dotyk = Date.now(); }, { capture: true, passive: true });
  let powt = 0, dlugo = false; const stop = () => { clearInterval(powt); clearTimeout(powt); powt = 0; }; // przytrzymane „usuń” kasuje dalej
  kl.addEventListener('pointerdown', e => { dlugo = false; if (e.target.closest('[data-a=usun]')) powt = setTimeout(() => { dlugo = true; powt = setInterval(() => { dosun(); AKCJE.usun(); odswiez(); }, 80); }, 420); });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) kl.addEventListener(t, stop);
  kl.addEventListener('contextmenu', e => e.preventDefault());
  kl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled || dlugo) { dlugo = false; return; } if (!pole?.isConnected) return zamknij();
    const { a, x } = b.dataset; if (document.activeElement !== pole && a !== 'abc') pole.focus({ preventScroll: true });
    if (['znak', 'cyfra', 'usun', 'dzialanie'].includes(a)) dosun(); AKCJE[a](x); if (a === 'znak') kl.classList.remove('calosc'); odswiez(); if (tryb === 'tekst') pole?.dispatchEvent(new Event('kursor'));
  });
  document.addEventListener('selectionchange', odswiez); document.body.append(kl);
}
function otworz(p, t) {
  schowaj(); if (!kl) zbuduj(); pole = p; tryb = kl.dataset.tr = t; kl.setAttribute('aria-label', t === 'ilosc' ? 'Klawiatura liczb i jednostek' : t === 'liczba' ? 'Klawiatura liczb' : 'Klawiatura wzorów'); kl.classList.remove('calosc'); kl.classList.add('jest'); document.body.classList.add('pisze'); kl.classList.toggle('wn', !!p.closest('#notatnik'));
  kl.querySelectorAll('[data-a=dzialanie]').forEach(b => { b.disabled = t === 'wzor'; }); gotowy.textContent = t !== 'tekst' && nastepne() ? 'Dalej' : 'Gotowe'; odswiez();
  const wys = kl.offsetHeight; document.body.style.setProperty('--kl', wys + 'px'); document.dispatchEvent(new Event('klawiatura')); if (p.closest('#notatnik')) return; // notatki układają się same
  requestAnimationFrame(() => { const r = p.getBoundingClientRect(), n = document.querySelector('body.notuje:not(.obok) #notatnik'), dol = (n ? n.getBoundingClientRect().top : innerHeight - wys) - 14, gora = 76; const o = r.bottom > dol ? Math.min(r.bottom - dol, r.top - gora) : r.top < gora ? r.top - gora : 0; if (o) scrollBy({ top: o, behavior: 'smooth' }); });
}
export function zamknij() { if (tryb === 'tekst' && pole) { delete pole.dataset.kl; pole.inputMode = 'text'; } pole = null; tryb = ''; if (!kl) return; const byla = kl.classList.contains('jest'); kl.classList.remove('jest'); document.body.classList.remove('pisze'); if (byla) document.dispatchEvent(new Event('klawiatura')); }

const ZWYKLE = { autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done' };
const enter = p => p.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (pole !== p) { pole = p; tryb = p.dataset.tr || ''; } AKCJE.gotowe(); } else if (e.key === 'Escape') p.blur(); });
// Wspólna część pól z własną klawiaturą: ladny poprawia zapis w trakcie pisania, caly po wyjściu z pola
function podlacz(p, { ladny, caly, zmiana, po = () => { }, nazwa }) {
  const tr = p.dataset.tr, popraw = () => { const v = p.value, n = ladny(v); if (n !== v) { const c = ladny(v.slice(0, p.selectionStart)).length; p.value = n; p.setSelectionRange(c, c); } };
  p.addEventListener('input', e => { if (!e.isComposing) popraw(); po(); zmiana(p.value); });
  p.addEventListener('compositionend', () => { popraw(); po(); zmiana(p.value); });
  p.addEventListener('focus', () => { if (wlasna(tr)) otworz(p, tr); }); p.addEventListener('click', () => { if (pole === p) dosun(); });
  p.addEventListener('blur', () => { const n = caly(p.value); if (n !== p.value) { p.value = n; po(); zmiana(n); } poWyjsciu(p); });
  enter(p); wejscie(p); oznacz();
  return [p, h('button.wzk' + (liczbowy(tr) ? '.l' : ''), { type: 'button', onclick: () => { LS.del(klucz(tr)); oznacz(); document.querySelectorAll(POLA(tr)).forEach(wejscie); p.focus(); otworz(p, tr); } }, nazwa)];
}
// Przykłady w pustych polach. Nie mogą być odpowiedzią w żadnym zadaniu, pilnuje tego test-oceny.
export const PRZYKLAD = { wzor: 'KMnO₄', symbol: 'Au', rownanie: '2H₂ + O₂ → 2H₂O' };
// Pole na wzór albo równanie. tr: 'rownanie' lub 'wzor'
export function poleWzoru(tr, wartosc, zmiana, symbol) {
  const p = h('textarea.wz', { rows: '1', 'data-tr': tr, ...ZWYKLE, placeholder: 'np. ' + PRZYKLAD[symbol ? 'symbol' : tr], value: ladnie(wartosc || '') });
  const rosnij = () => { p.style.height = 'auto'; if (p.scrollHeight) p.style.height = p.scrollHeight + 3 + 'px'; }; if (globalThis.ResizeObserver) new ResizeObserver(rosnij).observe(p);
  return podlacz(p, { ladny: ladnie, caly: v => porzadek(v, tr === 'rownanie'), zmiana, po: rosnij, nazwa: 'Klawiatura wzorów' });
}
// Pole na liczbę. u: czy odpowiedź ma jednostkę
export function poleLiczby(u, wartosc, zmiana) {
  const p = h('input.li', { type: 'text', 'data-tr': u ? 'ilosc' : 'liczba', ...ZWYKLE, placeholder: u ? 'liczba i jednostka' : 'liczba', value: ladnaIlosc(wartosc || '') });
  return podlacz(p, { ladny: ladnaIlosc, caly: porzadekIlosci, zmiana, nazwa: u ? 'Klawiatura z jednostkami' : 'Klawiatura liczb' });
}
// Pole na nazwę. rz: przyciski z wartościowością, żeby nie szukać nawiasów i wielkich liter na klawiaturze telefonu
export function poleNazwy(rz, wartosc, zmiana) {
  const p = h('input', { type: 'text', ...ZWYKLE, value: wartosc || '', oninput: () => zmiana(p.value) }); enter(p); if (!rz) return [p]; let wPolu = false;
  const wstaw = r => {
    const l = p.value.slice(0, p.selectionStart).replace(/\s*(\([IVX]+\))?\s*$/, '') + `(${r})`, d = p.value.slice(p.selectionEnd).replace(/^\s*\([IVX]+\)/, '').replace(/^(?=\S)/, ' ');
    p.value = l + d; if (wPolu) p.focus(); p.setSelectionRange(l.length, l.length); zmiana(p.value);
  };
  const R = h('div.rz', { role: 'group', 'aria-label': 'Wartościowość' }, ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'].map(r => h('button', { type: 'button', tabindex: '-1', onclick: () => wstaw(r) }, `(${r})`)));
  R.addEventListener('pointerdown', () => { wPolu = document.activeElement === p; }); R.addEventListener('mousedown', e => e.preventDefault());
  return [p, R];
}
// Przycisk pod polem na dłuższy tekst: wstawia wzory w miejscu kursora
export function wzoryDoTekstu(a) {
  a.addEventListener('focus', () => { if (a.dataset.kl) otworz(a, 'tekst'); });
  a.addEventListener('blur', () => poWyjsciu(a));
  return h('button.wzk.zawsze', { type: 'button', onclick: () => { if (!a.dataset.byl && document.activeElement !== a) a.setSelectionRange(a.value.length, a.value.length); a.dataset.byl = a.dataset.kl = '1'; a.inputMode = 'none'; a.blur(); a.focus(); otworz(a, 'tekst'); } }, 'Klawiatura wzorów');
}
