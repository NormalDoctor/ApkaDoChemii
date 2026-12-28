// Okno notatek przy zadaniu: tekst z klawiatury (zwykłej albo z wzorami) i kartka pod rysik, domyślnie wyłączona.
// Telefon i tablet pionowo: notatki na dole, zadanie nad nimi. Tablet poziomo i laptop: zadanie obok. „Ukryj polecenie” oddaje notatkom cały ekran.
import { h, $, powiadom } from './dom.js';
import { LS } from './postep.js';
import * as N from './notatki.js';
import { kartka, rysunek, naPlotno, wymiary } from './kartka.js';
import { wzoryDoTekstu, zamknij as zamknijKlawiature } from './klawiatura.js';
import { szescienne } from './chem.js';
import { oknoTablic } from './tablice.js';

const RYSIK = 'chemia.rysik'; // ostatni wybór na tym urządzeniu
let O = null, el, prz, pole, tyt, zeg, pol, rys, wst, wsk, dol, kart = null, kreski = [], brudna = false, zegar = 0, straz = null; // O: otwarta notatka { id, a: podejście, tytul, zad: element zadania, wstaw, zegar, guzik, bez: bez polecenia }
const oznacz = (b, jest) => { b?.classList.toggle('ma', jest); b?.setAttribute('aria-label', jest ? 'Notatki, są zapiski' : 'Notatki'); };
const cos = () => !!pole.value.trim() || kreski.length > 0;

// --- zapis: chwilę po ostatnim znaku, po każdej kresce i zawsze przy wychodzeniu ---
const blad = () => powiadom('Nie udało się zapisać notatki. W przeglądarce brakuje miejsca.');
function utrwal() { clearTimeout(zegar); if (!O || !brudna) return; brudna = false; N.zapisz(O.id, O.a, { t: pole.value }).catch(blad); }
const odloz = () => { brudna = true; oznacz(O.guzik, cos()); clearTimeout(zegar); zegar = setTimeout(utrwal, 350); };
const poKresce = L => { kreski = L; oznacz(O.guzik, cos()); N.zapisz(O.id, O.a, { r: L }).catch(blad); };

// --- wygląd ---
const rosnij = () => { const s = prz.scrollTop; pole.style.height = 'auto'; pole.style.height = pole.scrollHeight + 3 + 'px'; prz.scrollTop = s; };
function doKursora() { // pole rośnie razem z tekstem, więc to okno musi dojechać do kursora
  const c = getComputedStyle(pole), k = h('span', {}, '|'), l = h('div', { style: `position:absolute;visibility:hidden;white-space:pre-wrap;overflow-wrap:break-word;width:${pole.offsetWidth}px;padding:${c.padding};border:${c.borderTopWidth} solid;font:${c.font}` }, pole.value.slice(0, pole.selectionStart), k);
  prz.append(l); const y = pole.offsetTop + k.offsetTop, w = k.offsetHeight; l.remove();
  if (y < prz.scrollTop + 8) prz.scrollTop = y - 8; else if (y + w + 14 > prz.scrollTop + prz.clientHeight) prz.scrollTop = y + w + 14 - prz.clientHeight;
}
function uloz() {
  if (!O) return; const v = globalThis.visualViewport, d = document.documentElement, B = document.body, st = (k, x) => B.style.setProperty(k, Math.round(x) + 'px'); if (v?.scale > 1.05) return; // strona powiększona palcami: nic nie przesuwamy
  const W = d.clientWidth, obok = W >= 640 && W > d.clientHeight, kl = B.classList.contains('pisze') ? $('#klawiatura') : null, gora = Math.max(0, v?.offsetTop || 0); // offsetTop: iPad przesuwa stronę, gdy wysuwa klawiaturę
  const H = (v?.height || d.clientHeight) - (kl && (!obok || O.bez || kl.classList.contains('wn')) ? kl.offsetHeight : 0), wys = obok || O.bez ? H : Math.max(H * .56, Math.min(250, H * .72)), y = gora + H - wys;
  st('--nt', y); st('--nh', wys); st('--nd', d.clientHeight - y); st('--vo', gora); B.classList.toggle('obok', obok); B.classList.toggle('bezp', !!O.bez); B.classList.toggle('ciasno', !obok && (W < 640 || H - wys < 360));
  el.classList.toggle('sz', el.clientWidth >= 560); kart?.wysokosc(prz.clientHeight - 74);
}
const polecenie = () => { O.bez = !O.bez; pol.textContent = O.bez ? 'Pokaż polecenie' : 'Ukryj polecenie'; uloz(); if (!O.bez) doZadania(); };
const doZadania = () => { const y = O.zad?.getBoundingClientRect().top; if (y != null && (!document.body.classList.contains('obok') || y < 50 || y > innerHeight * .35)) O.zad.scrollIntoView({ block: 'start' }); };

function pokazRysunek() { // kartka do pisania, gdy rysik włączony, a sam obrazek, gdy wyłączony
  const wl = !!LS.get(RYSIK); rys.textContent = wl ? 'Wyłącz rysik' : 'Włącz rysik'; rys.setAttribute('aria-pressed', wl); el.classList.toggle('zr', wl); kart = null;
  if (!wl) return dol.replaceChildren(...(kreski.length ? [rysunek(kreski)] : []));
  kart = kartka({ kreski, zmiana: poKresce, przewijane: prz }); const narz = [['pioro', 'Pióro'], ['gumka', 'Gumka']].map(([k, n], i) => h('button', { type: 'button', role: 'radio', 'aria-checked': !i, onclick: () => { narz.forEach((b, j) => b.setAttribute('aria-checked', j === i)); kart.narzedzie(k); } }, n));
  const cof = h('button', { type: 'button', onclick: () => kart.cofnij() }, 'Cofnij'), wyc = h('button', { type: 'button', onclick: () => { kart.wyczysc(); powiadom('Kartka wyczyszczona. „Cofnij” przywraca rysunek.'); } }, 'Wyczyść'), stan = () => { cof.disabled = !kart.cofalna(); wyc.disabled = kart.pusta(); };
  kart.el.addEventListener('zmiana', stan); stan(); dol.replaceChildren(h('div.nr', {}, h('div', { role: 'radiogroup', 'aria-label': 'Narzędzie' }, narz), cof, wyc, kart.pasek, kart.op), kart.el);
}
function zbuduj() {
  const g = (t, onclick, kl = '') => h('button' + kl, { type: 'button', onclick }, t);
  pole = h('textarea', { 'aria-label': 'Notatki do zadania', placeholder: 'Obliczenia, wzory, skróty', rows: '2' });
  pole.addEventListener('input', e => { const v = szescienne(pole.value); if (v !== pole.value && !e.isComposing) { const s = pole.selectionStart - (pole.value.length - v.length); pole.value = v; pole.setSelectionRange(s, s); } rosnij(); doKursora(); odloz(); });
  pole.addEventListener('kursor', doKursora); pole.addEventListener('focus', () => setTimeout(() => { uloz(); if (O) doKursora(); }, 60));
  el = h('section', { id: 'notatnik', 'aria-label': 'Notatki do zadania' }, h('div.ng', {}, tyt = h('b'), zeg = h('span.zg'), pol = g('Ukryj polecenie', () => polecenie(), '.pk'), g('Zamknij', () => zamknij(), '.zk'), wzoryDoTekstu(pole), rys = g('Włącz rysik', () => { if (LS.get(RYSIK)) LS.del(RYSIK); else LS.set(RYSIK, '1'); pole.blur(); pokazRysunek(); uloz(); rosnij(); if (kart) prz.scrollTop = dol.offsetTop - 6; }), g('Tablice', oknoTablic, '.tb')),
    prz = h('div.nt', {}, pole, wst = g('Wstaw do odpowiedzi', () => { const t = pole.value.trim(); if (!t) return powiadom('Notatka jest pusta.'); if (O.wstaw(t)) powiadom('Dodano do odpowiedzi.'); else powiadom('To zadanie jest już sprawdzone.'); }, '.wzk.zawsze'), wsk = h('p.maly.dim'), dol = h('div')));
  el.addEventListener('keydown', e => { if (e.key === 'Escape' && !globalThis.CloseWatcher) { e.preventDefault(); zamknij(); } });
  document.addEventListener('keydown', e => { if (O && kart && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !document.activeElement?.matches('input,textarea')) { e.preventDefault(); kart.cofnij(); } });
  document.body.append(el); addEventListener('resize', uloz); globalThis.visualViewport?.addEventListener('resize', uloz); globalThis.visualViewport?.addEventListener('scroll', uloz); document.addEventListener('klawiatura', () => { uloz(); if (O && document.activeElement === pole) doKursora(); });
  addEventListener('pagehide', utrwal); document.addEventListener('visibilitychange', () => { if (document.hidden) utrwal(); });
  N.naNotatke((id, zdalna) => { if (zdalna && O?.id === id) wczytaj(true); }); // przyszła nowsza wersja z drugiego urządzenia
}
async function wczytaj(zdalna) {
  const o = O, { teraz, dawna } = N.podejscie(await N.czytaj(o.id), o.a); if (O !== o || (zdalna && (brudna || kart?.pisze()))) return;
  const t = teraz?.t || '', r = teraz?.r || []; if (t !== pole.value) { const s = pole.selectionStart; pole.value = t; if (zdalna && document.activeElement === pole) pole.setSelectionRange(s, s); }
  if (!zdalna || JSON.stringify(r) !== JSON.stringify(kreski)) { kreski = r; pokazRysunek(); } pole.readOnly = false; wsk.textContent = dawna && !cos() ? 'Notatka z poprzedniego razu pokaże się po sprawdzeniu odpowiedzi.' : ''; oznacz(o.guzik, cos()); uloz(); rosnij();
}

// --- otwieranie i zamykanie ---
export async function otworz(o) {
  if (!el) zbuduj(); const nowa = !O; utrwal(); O?.guzik?.setAttribute('aria-expanded', false); o.bez = O?.bez || false; O = o; brudna = false; kreski = []; kart = null;
  pole.value = ''; pole.readOnly = true; tyt.textContent = o.tytul || 'Notatki'; czas(o.zegar?.() || ''); wst.hidden = !o.wstaw; wsk.textContent = ''; dol.replaceChildren(); pol.textContent = o.bez ? 'Pokaż polecenie' : 'Ukryj polecenie'; o.guzik?.setAttribute('aria-expanded', true);
  document.body.classList.add('notuje'); uloz(); doZadania(); if (nowa && globalThis.CloseWatcher) try { straz = new CloseWatcher(); straz.onclose = () => { straz = null; zamknij(); }; } catch { } // przycisk Wstecz na Androidzie i Esc
  await wczytaj(); if (O === o && nowa && !kart && matchMedia('(hover:hover) and (pointer:fine)').matches) { pole.focus({ preventScroll: true }); pole.setSelectionRange(pole.value.length, pole.value.length); }
}
export function zamknij() {
  if (!O) return; utrwal(); const { guzik, zad } = O, y = zad?.isConnected ? zad.getBoundingClientRect().top : null, byl = el.contains(document.activeElement); if (byl) { zamknijKlawiature(); document.activeElement.blur(); } O = null; kart = null; straz?.destroy(); straz = null;
  document.body.classList.remove('notuje', 'obok', 'bezp', 'ciasno'); document.body.style.removeProperty('--vo'); if (y != null) scrollBy(0, zad.getBoundingClientRect().top - y); /* zadanie zostaje w tym samym miejscu ekranu */ guzik?.setAttribute('aria-expanded', false); if (byl && guzik?.isConnected) guzik.focus({ preventScroll: true });
}
export const otwarte = () => !!O;
export const czas = (t, malo) => { if (zeg) { zeg.textContent = t; zeg.classList.toggle('malo', !!malo); } };
// Przycisk przy zadaniu; kropka mówi, że w tej notatce coś już jest
export function guzik(o) {
  const b = h('button.btn.pod.notg', { type: 'button', 'aria-expanded': O?.id === o.id && O.a === o.a, onclick: () => O?.id === o.id && O.a === o.a ? zamknij() : otworz(o) }, 'Notatki'); o.guzik = b;
  N.czytaj(o.id).then(n => oznacz(b, !N.pusta(N.podejscie(n, o.a).teraz))).catch(() => { }); return b;
}

// --- oglądanie ---
export const podglad = (n, nazwa, tytul) => h('div.podn', {}, n.t.trim() ? h('p.tn', {}, n.t) : null, n.r?.length ? rysunek(n.r) : null, h('button.wzk.zawsze', { type: 'button', onclick: () => obraz(n, nazwa, tytul).catch(() => powiadom('Nie udało się zapisać obrazu.')) }, 'Zapisz jako obraz'));
export async function dawna(id, a, nazwa, tytul) { const { dawna: d } = N.podejscie(await N.czytaj(id), a); return d && h('details.dawna', {}, h('summary', {}, 'Notatka z poprzedniego razu'), podglad(d, nazwa, tytul)); }
// Obraz notatki: do wydruku albo do oceny zadania otwartego
async function obraz(n, nazwa, tytul) {
  const M = 28, WR = 25, r = n.r?.length ? wymiary(n.r) : null, W = Math.max(720, Math.ceil(r?.w || 0) + 2 * M), pl = document.createElement('canvas'), c = pl.getContext('2d'), F = '17px Fira, sans-serif'; await document.fonts?.load(F).catch(() => { }); c.font = F;
  const L = []; for (const w of n.t.trim() ? n.t.trimEnd().split('\n') : []) { let l = ''; for (const s of w.split(/(?<= )/)) { if (l && c.measureText(l + s).width > W - 2 * M) { L.push(l); l = ''; } l += s; } L.push(l); }
  const H = M + WR + 14 + L.length * WR + (L.length && r ? 18 : 0) + (r ? r.h : 0) + M, s = Math.min(2, Math.sqrt(15e6 / (W * H))); pl.width = W * s; pl.height = H * s; c.scale(s, s); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#DCE6EF'; c.lineWidth = 1; c.beginPath(); for (let x = 18; x < W; x += 18) { c.moveTo(x + .5, 0); c.lineTo(x + .5, H); } for (let y = 18; y < H; y += 18) { c.moveTo(0, y + .5); c.lineTo(W, y + .5); } c.stroke();
  c.fillStyle = c.strokeStyle = '#17203A'; c.textBaseline = 'top'; c.font = '600 17px Fira, sans-serif'; c.fillText(tytul, M, M); c.font = F; let y = M + WR + 14; for (const l of L) { c.fillText(l, M, y); y += WR; } if (r) naPlotno(c, n.r, M, y + (L.length ? 18 : 0));
  const b = await new Promise(ok => pl.toBlob(ok, 'image/png')), plik = new File([b], `notatka-${nazwa}.png`, { type: 'image/png' });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [plik] })) try { return await navigator.share({ files: [plik] }); } catch (e) { if (e.name === 'AbortError') return; }
  const a = h('a', { href: URL.createObjectURL(b), download: plik.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2e4);
}
