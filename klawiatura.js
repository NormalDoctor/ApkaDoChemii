// Klawiatura wzorów: zastępuje klawiaturę telefonu w polach na wzory i równania.
// Cyfra sama trafia we właściwe miejsce: po symbolu lub nawiasie jest indeksem, gdzie indziej współczynnikiem. Ładunki mają osobne klawisze.
// Układ jest zawsze taki sam i nie ma gotowych reszt kwasowych, żeby klawiatura nie podpowiadała odpowiedzi.
import { h } from './dom.js';
import { UKLAD, pozycja } from './uklad.js';
import { ladnie, porzadek } from './chem.js';
import { LS } from './postep.js';

const CZESTE = 'H O C N S P Cl Na K Mg Ca Ba Al Zn Fe Cu Ag Pb Br I'.split(' ');
const LADUNKI = ['⁺', '²⁺', '³⁺', '⁻', '²⁻', '³⁻'], SUB = '₀₁₂₃₄₅₆₇₈₉';
const PO_SYMBOLU = /[A-Za-z)\]₀-₉]$/;
const LEWA = /( [+→⇄] |[⁰¹²³⁴-⁹]*[⁺⁻]|[A-Z][a-z]|[\s\S])$/, LEWA_TEKST = /( [+→⇄] |[\s\S])$/, PRAWA = /^( [+→⇄] |[⁰¹²³⁴-⁹]*[⁺⁻]|[A-Z][a-z]|[\s\S])/;
let kl = null, pole = null, tryb = '', cyfry = [], gotowy = null, dotyk = 0;
// zamyka po wyjściu z pola, chyba że to dotknięcie klawisza zabrało mu kursor (zdarza się na iPhonie)
const poWyjsciu = (p, ms = 0) => setTimeout(() => { if (pole !== p || document.activeElement === p) return; const t = 700 - (Date.now() - dotyk); if (t > 0) poWyjsciu(p, t); else zamknij(); }, ms);

const wzorami = () => LS.get('chemia.klaw') !== 'abc'; // wybór klawiatury zapamiętany na urządzeniu
const oznacz = () => document.body.classList.toggle('abc', !wzorami());
const zazn = () => [pole.selectionStart ?? pole.value.length, pole.selectionEnd ?? pole.value.length];
const zmieniono = () => pole.dispatchEvent(new Event('input', { bubbles: true }));
const wpisz = (t, a, b) => { pole.setRangeText(t, a, b, 'end'); zmieniono(); };
const nastepne = () => { const L = [...(pole.closest('.zad')?.querySelectorAll('input[type=text]:not(:disabled),textarea:not(:disabled)') || [])]; return L[L.indexOf(pole) + 1]; };

const AKCJE = {
  znak(t) { const [a, b] = zazn(); wpisz(t, a, b); },
  cyfra(c) { const [a, b] = zazn(); wpisz(PO_SYMBOLU.test(pole.value.slice(0, a)) ? SUB[c] : c, a, b); },
  dzialanie(z) { // „+” i „→” zawsze ze spacjami, a drugie naciśnięcie zamienia znak zamiast go dokładać
    const [a, b] = zazn(), l = pole.value.slice(0, a).replace(/\s*[+→⇄]?\s*$/, ''), p = pole.value.slice(b).replace(/^ +/, ''), n = `${l}${l ? ' ' : ''}${z} `;
    pole.value = n + p; pole.setSelectionRange(n.length, n.length); zmieniono();
  },
  usun() { const [a, b] = zazn(); if (a !== b) return wpisz('', a, b); if (a) wpisz('', a - pole.value.slice(0, a).match(tryb === 'tekst' ? LEWA_TEKST : LEWA)[0].length, a); },
  lewo() { const [a] = zazn(), n = a ? a - pole.value.slice(0, a).match(LEWA)[0].length : 0; pole.setSelectionRange(n, n); },
  prawo() { const [, b] = zazn(), m = pole.value.slice(b).match(PRAWA), n = b + (m ? m[0].length : 0); pole.setSelectionRange(n, n); },
  gotowe() { const n = tryb !== 'tekst' && nastepne(); if (n) n.focus(); else { const p = pole; zamknij(); p.blur(); } },
  inne() { kl.classList.toggle('calosc'); },
  abc() { // klawiatura telefonu, na życzenie
    const p = pole; if (tryb !== 'tekst') { LS.set('chemia.klaw', 'abc'); oznacz(); document.querySelectorAll('.wz').forEach(x => { x.inputMode = 'text'; }); }
    p.inputMode = 'text'; zamknij(); p.blur(); p.focus();
  },
};
function odswiez() {
  if (!pole || !kl) return; const ind = PO_SYMBOLU.test(pole.value.slice(0, zazn()[0])); kl.classList.toggle('ind', ind);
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
      h('div', {}, h('div.kr.k10.cy', {}, cyfry), h('div.kr.k9', {}, k('znak', '(', '('), k('znak', ')', ')'), k('znak', '·', '·', { class: 'duz', 'aria-label': 'kropka hydratu' }), LADUNKI.map((z, i) => { const n = i % 3 ? i % 3 + 1 : '', m = i > 2; return k('znak', z, [poz(), h('span', {}, n + (m ? '−' : '+'))], { class: 'lad', 'aria-label': `ładunek ${n || 1} ${m ? 'minus' : 'plus'}` }); })))),
    h('div.kc', {}, h('div.kn', {}, h('b', {}, 'Wszystkie pierwiastki'), k('inne', '', 'Wróć', { class: 'fn' })), h('div.przew', {}, tab)),
    h('div.kr.ko', {}, k('abc', '', 'abc', { class: 'fn', 'aria-label': 'Klawiatura telefonu' }), k('lewo', '', IK('<path d="M14.5 5.5L8 12l6.500 6.500"/>'), { class: 'fn', 'aria-label': 'Kursor w lewo' }), k('prawo', '', IK('<path d="M9.500 5.500L16 12l-6.500 6.500"/>'), { class: 'fn', 'aria-label': 'Kursor w prawo' }),
      k('dzialanie', '+', '+', { class: 'duz', 'aria-label': 'plus między substancjami' }), k('dzialanie', '→', '→', { class: 'duz', 'aria-label': 'strzałka reakcji' }), k('usun', '', IK('<path d="M8.500 5H21v14H8.500L2.500 12zM11.500 9.500l5 5M16.500 9.500l-5 5"/>'), { class: 'fn', 'aria-label': 'Usuń' }), gotowy));
  // pole nie może stracić kursora, gdy palec dotyka klawisza
  for (const t of ['pointerdown', 'mousedown']) kl.addEventListener(t, e => { if (!e.target.classList.contains('przew') && (t === 'mousedown' || e.pointerType === 'mouse')) e.preventDefault(); });
  for (const t of ['pointerdown', 'touchstart']) kl.addEventListener(t, () => { dotyk = Date.now(); }, { capture: true, passive: true });
  let powt = 0, dlugo = false; const stop = () => { clearInterval(powt); clearTimeout(powt); powt = 0; }; // przytrzymane „usuń” kasuje dalej
  kl.addEventListener('pointerdown', e => { dlugo = false; if (e.target.closest('[data-a=usun]')) powt = setTimeout(() => { dlugo = true; powt = setInterval(() => { AKCJE.usun(); odswiez(); }, 80); }, 420); });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) kl.addEventListener(t, stop);
  kl.addEventListener('contextmenu', e => e.preventDefault());
  kl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled || dlugo) { dlugo = false; return; } if (!pole?.isConnected) return zamknij();
    const { a, x } = b.dataset; if (document.activeElement !== pole && a !== 'abc') pole.focus({ preventScroll: true });
    AKCJE[a](x); if (a === 'znak') kl.classList.remove('calosc'); odswiez();
  });
  document.addEventListener('selectionchange', odswiez); document.body.append(kl);
}
function otworz(p, t) {
  if (!kl) zbuduj(); pole = p; tryb = t; kl.classList.remove('calosc'); kl.classList.add('jest'); document.body.classList.add('pisze');
  kl.querySelectorAll('[data-a=dzialanie]').forEach(b => { b.disabled = t === 'wzor'; }); gotowy.textContent = t !== 'tekst' && nastepne() ? 'Dalej' : 'Gotowe'; odswiez();
  const wys = kl.offsetHeight; document.body.style.setProperty('--kl', wys + 'px');
  requestAnimationFrame(() => { const r = p.getBoundingClientRect(), dol = innerHeight - wys - 14, gora = 76; const o = r.bottom > dol ? Math.min(r.bottom - dol, r.top - gora) : r.top < gora ? r.top - gora : 0; if (o) scrollBy({ top: o, behavior: 'smooth' }); });
}
export function zamknij() { if (tryb === 'tekst' && pole) { delete pole.dataset.kl; pole.inputMode = 'text'; } pole = null; tryb = ''; if (!kl) return; kl.classList.remove('jest'); document.body.classList.remove('pisze'); }

// Pole na wzór albo równanie. tryb: 'rownanie' lub 'wzor'
export function poleWzoru(tr, wartosc, zmiana) {
  const p = h('textarea.wz', { rows: '1', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', inputmode: wzorami() ? 'none' : 'text', placeholder: tr === 'rownanie' ? 'np. 2H₂ + O₂ → 2H₂O' : 'np. H₂SO₄', value: ladnie(wartosc || '') });
  const rosnij = () => { p.style.height = 'auto'; if (p.scrollHeight) p.style.height = p.scrollHeight + 3 + 'px'; };
  const popraw = () => { const v = p.value, n = ladnie(v); if (n !== v) { const c = ladnie(v.slice(0, p.selectionStart)).length; p.value = n; p.setSelectionRange(c, c); } };
  p.addEventListener('input', e => { if (!e.isComposing) popraw(); rosnij(); zmiana(p.value); });
  p.addEventListener('compositionend', () => { popraw(); rosnij(); zmiana(p.value); });
  p.addEventListener('focus', () => { if (wzorami()) otworz(p, tr); });
  p.addEventListener('blur', () => { const n = porzadek(p.value, tr === 'rownanie'); if (n !== p.value) { p.value = n; rosnij(); zmiana(n); } poWyjsciu(p); });
  p.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); pole = p; tryb = tr; AKCJE.gotowe(); } else if (e.key === 'Escape') p.blur(); });
  if (globalThis.ResizeObserver) new ResizeObserver(rosnij).observe(p);
  oznacz(); return [p, h('button.wzk', { type: 'button', onclick: () => { LS.del('chemia.klaw'); oznacz(); document.querySelectorAll('.wz').forEach(x => { x.inputMode = 'none'; }); p.focus(); otworz(p, tr); } }, 'Klawiatura wzorów')];
}
// Przycisk pod polem na dłuższy tekst: wstawia wzory w miejscu kursora
export function wzoryDoTekstu(a) {
  a.addEventListener('focus', () => { if (a.dataset.kl) otworz(a, 'tekst'); });
  a.addEventListener('blur', () => poWyjsciu(a));
  return h('button.wzk.zawsze', { type: 'button', onclick: () => { if (!a.dataset.byl && document.activeElement !== a) a.setSelectionRange(a.value.length, a.value.length); a.dataset.byl = a.dataset.kl = '1'; a.inputMode = 'none'; a.blur(); a.focus(); otworz(a, 'tekst'); } }, 'Klawiatura wzorów');
}
