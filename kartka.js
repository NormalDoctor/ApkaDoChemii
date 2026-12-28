// Kartka w kratkę do pisania rysikiem, palcem albo myszą. Kreski to łamane, więc rysunek zajmuje mało miejsca, jest ostry na każdym ekranie i daje się przesłać na drugie urządzenie.
// Dopóki nie pojawi się rysik, rysuje palec, a dwa palce przewijają. Po pierwszym dotknięciu rysikiem palec tylko przewija, więc dłoń oparta o ekran nic nie maże.
import { h } from './dom.js';
import { LS } from './postep.js';
const PIORO = 'chemia.pioro'; // brak: rysika tu jeszcze nie było, 1: rysik pisze, a palec przewija, 2: rysują oba, na życzenie
const NS = 'http://www.w3.org/2000/svg', SK = 4, GRUBOSC = 2.3, GUMKA = 11, ZAPAS = 140, DOKLADKA = 320, MAKS_WYS = 7000; // zapis w ćwiartkach piksela
const svgEl = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };

// --- zapis kreski: pierwszy punkt i przesunięcia, np. „120 40 8-3 12 5” ---
const koduj = p => { let x = 0, y = 0; const s = []; for (let i = 0; i < p.length; i += 2) { const a = Math.round(p[i] * SK), b = Math.round(p[i + 1] * SK); s.push(a - x, b - y); x = a; y = b; } return s.join(' ').replace(/ -/g, '-'); };
const dekoduj = s => { const p = []; let x = 0, y = 0; const t = (s.match(/-?\d+/g) || []).map(Number); for (let i = 0; i + 1 < t.length; i += 2) p.push((x += t[i]) / SK, (y += t[i + 1]) / SK); return p; };
const sciezka = p => { let d = `M${+p[0].toFixed(2)} ${+p[1].toFixed(2)}`; if (p.length < 4) return d + 'h.01'; for (let i = 2; i < p.length; i += 2) d += `L${+p[i].toFixed(2)} ${+p[i + 1].toFixed(2)}`; return d; };
const prostokat = K => { let a = Infinity, b = Infinity, c = 0, d = 0; for (const p of K) for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); } return [a, b, c, d]; };

// Ramer, Douglas, Peucker: pomija punkty, które nie zmieniają kształtu kreski o więcej niż e pikseli
function uprosc(p, e = .35) {
  const n = p.length / 2; if (n < 3) return p; const zost = new Uint8Array(n); zost[0] = zost[n - 1] = 1; const stos = [[0, n - 1]];
  while (stos.length) {
    const [a, b] = stos.pop(), ax = p[2 * a], ay = p[2 * a + 1], dx = p[2 * b] - ax, dy = p[2 * b + 1] - ay, L = dx * dx + dy * dy; let naj = e * e, k = -1;
    for (let i = a + 1; i < b; i++) { const x = p[2 * i] - ax, y = p[2 * i + 1] - ay, t = L ? Math.min(1, Math.max(0, (x * dx + y * dy) / L)) : 0, o = (x - t * dx) ** 2 + (y - t * dy) ** 2; if (o > naj) { naj = o; k = i; } }
    if (k > 0) { zost[k] = 1; stos.push([a, k], [k, b]); }
  }
  const w = []; for (let i = 0; i < n; i++) if (zost[i]) w.push(p[2 * i], p[2 * i + 1]); return w;
}
// Gumka ściera to, czego dotyka: zwraca pozostałe kawałki kreski albo null, gdy jej nie dotknęła
function zetrzyj(p, x, y, r) {
  if (p.length < 4) return Math.hypot(p[0] - x, p[1] - y) <= r ? [] : null; let dotyk = false, akt = []; const cz = [];
  const punkt = (a, b) => { if (Math.hypot(a - x, b - y) > r) return akt.push(a, b); dotyk = true; if (akt.length > 2) cz.push(akt); akt = []; };
  punkt(p[0], p[1]); for (let i = 2; i < p.length; i += 2) { const dx = p[i] - p[i - 2], dy = p[i + 1] - p[i - 1], n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 3)); for (let k = 1; k <= n; k++) punkt(p[i - 2] + dx * k / n, p[i - 1] + dy * k / n); }
  if (akt.length > 2) cz.push(akt); return dotyk ? cz.map(c => uprosc(c)) : null;
}

// Rysunek tylko do oglądania, przycięty do tego, co narysowane
export function rysunek(kreski) {
  const K = kreski.map(dekoduj), [, b, c, d] = prostokat(K), W = Math.max(320, c + 14), y = Math.max(0, b - 14), H = d - y + 14;
  const s = svgEl('svg', { viewBox: `0 ${y} ${W} ${H}`, role: 'img', 'aria-label': 'Notatka odręczna' }); s.style.maxWidth = W + 'px'; for (const p of K) s.append(svgEl('path', { d: sciezka(p) })); return h('div.kartka.st', {}, s);
}
// To samo na płótnie, do zapisania jako obraz; zwraca wysokość rysunku
export function naPlotno(c, kreski, x0, y0) {
  const K = kreski.map(dekoduj), [, b, , d] = prostokat(K); c.lineCap = c.lineJoin = 'round'; c.lineWidth = GRUBOSC;
  for (const p of K) { c.beginPath(); c.moveTo(x0 + p[0], y0 + p[1] - b); for (let i = 2; i < p.length; i += 2) c.lineTo(x0 + p[i], y0 + p[i + 1] - b); if (p.length < 4) c.lineTo(x0 + p[0] + .01, y0 + p[1] - b); c.stroke(); } return d - b;
}
export const wymiary = kreski => { const [, b, c, d] = prostokat(kreski.map(dekoduj)); return { w: c, h: d - b }; };

// Kartka do pisania. zmiana(kreski) po każdej skończonej kresce, przewijane: element, który przewijają palce
export function kartka({ kreski = [], zmiana, przewijane }) {
  let K = kreski.map(dekoduj).map(p => ({ p })), H = [], narz = 'pioro', W = 320, wys = 360, minWys = 360, kr = null, klatka = 0, ostPioro = 0, typ = '', recznie = false;
  let palec = LS.get(PIORO) !== '1'; const palce = new Map(), glowna = svgEl('svg', { 'aria-hidden': 'true' }), wierzch = svgEl('svg', { class: 'wierzch', 'aria-hidden': 'true' }), kolko = svgEl('circle', { r: GUMKA, class: 'gumka', visibility: 'hidden' });
  const el = h('div.kartka', { role: 'img', 'aria-label': 'Kartka do pisania rysikiem, palcem albo myszą' }, glowna, wierzch), op = h('span.maly.dim'); wierzch.append(kolko);
  const pasek = h('button', { type: 'button', 'aria-pressed': palec, onclick: () => { palec = !palec; LS.set(PIORO, palec ? '2' : '1'); tryb(); } }, 'Rysuj palcem');
  const dane = () => K.map(k => k.s ||= koduj(k.p));

  // Tyle miejsca, ile ma okno, a gdy rysunek powstał na szerszym ekranie, całość się zmniejsza, żeby nic nie uciekło za brzeg.
  function rozmiar() {
    const sz = el.clientWidth || 320, [, , c, d] = K.length ? prostokat(K.map(k => k.p)) : [0, 0, 0, 0]; W = Math.max(sz, c + 8); const sk = sz / W;
    wys = Math.min(MAKS_WYS, Math.max(minWys / sk, wys, d + ZAPAS > wys ? d + DOKLADKA : 0)); for (const s of [glowna, wierzch]) { s.setAttribute('viewBox', `0 0 ${W} ${wys}`); s.style.height = wys * sk + 'px'; } el.style.setProperty('--kr', 18 * sk + 'px');
  }
  const narysuj = () => { glowna.replaceChildren(...K.map(k => k.e = svgEl('path', { d: sciezka(k.p) }))); rozmiar(); };
  const zapamietaj = () => { H.push(K.slice()); if (H.length > 80) H.shift(); };
  const gotowe = () => { rozmiar(); el.dispatchEvent(new Event('zmiana')); zmiana(dane()); };
  const na = e => { const r = glowna.getBoundingClientRect(), s = W / r.width; return [(e.clientX - r.left) * s, (e.clientY - r.top) * s]; };
  function tryb() { // palec rysuje: przeglądarka nie może przewijać; palec przewija: zostawiamy jej przewijanie, a rysik zatrzymujemy niżej
    el.style.touchAction = palec || recznie ? 'none' : 'pan-y pinch-zoom'; pasek.hidden = !LS.get(PIORO); pasek.setAttribute('aria-pressed', palec); op.textContent = !navigator.maxTouchPoints ? '' : palec ? 'Dwa palce przewijają kartkę.' : 'Rysik pisze, palec przewija.';
  }
  const rysik = () => { if (LS.get(PIORO)) return; LS.set(PIORO, '1'); palec = false; tryb(); };

  const rysujBiezaca = () => { klatka = 0; if (kr?.e) kr.e.setAttribute('d', sciezka(kr.p)); };
  function gumuj(x, y) {
    const [a, b] = kr.ost || [x, y], n = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / (GUMKA / 2)));
    for (let i = 1; i <= n; i++) { const gx = a + (x - a) * i / n, gy = b + (y - b) * i / n; K = K.flatMap(k => { const o = k.o ||= prostokat([k.p]); if (gx < o[0] - GUMKA || gx > o[2] + GUMKA || gy < o[1] - GUMKA || gy > o[3] + GUMKA) return [k]; const cz = zetrzyj(k.p, gx, gy, GUMKA); if (!cz) return [k]; const nowe = cz.map(p => ({ p, e: svgEl('path', { d: sciezka(p) }) })); k.e.replaceWith(...nowe.map(q => q.e)); kr.zm = true; return nowe; }); }
    kr.ost = [x, y]; kolko.setAttribute('cx', x); kolko.setAttribute('cy', y);
  }
  function zacznij(e) {
    const gum = narz === 'gumka' || (e.buttons & 32) > 0, [x, y] = na(e); kr = { id: e.pointerId, typ: e.pointerType, gum, p: [x, y], t: Date.now(), przed: K.slice() }; try { el.setPointerCapture(e.pointerId); } catch { }
    if (gum) { kolko.setAttribute('visibility', 'visible'); gumuj(x, y); } else { kr.e = svgEl('path', { d: sciezka(kr.p) }); wierzch.append(kr.e); }
  }
  function zakoncz(porzuc) {
    const k = kr; kr = null; if (!k) return; kolko.setAttribute('visibility', 'hidden'); cancelAnimationFrame(klatka); klatka = 0; k.e?.remove(); if (k.zmienTryb) tryb();
    if (k.gum) { if (porzuc) { K = k.przed; narysuj(); } else if (k.zm) { H.push(k.przed); gotowe(); } return; }
    if (porzuc) return; zapamietaj(); const p = uprosc(k.p), nowa = { p, e: svgEl('path', { d: sciezka(p) }) }; glowna.append(nowa.e); K = [...K, nowa]; gotowe();
  }
  const przewin = dy => { przewijane.scrollTop -= dy; };
  el.addEventListener('pointerenter', e => { if (e.pointerType === 'pen' && !palec) el.style.touchAction = 'none'; }); el.addEventListener('pointerleave', e => { if (e.pointerType === 'pen' && !kr) tryb(); }); // rysik widziany z góry, np. na laptopie
  el.addEventListener('pointerdown', e => {
    typ = e.pointerType; if (typ === 'mouse' && e.button) return; const pole = document.activeElement;
    if (pole?.matches('textarea,input')) { pole.blur(); if (typ !== 'mouse') return; } // pierwsze dotknięcie chowa klawiaturę, bo kartka się wtedy przesuwa
    if (typ === 'touch') { palce.set(e.pointerId, e.clientY); if (palce.size > 1) { if (kr?.typ === 'touch') zakoncz(true); return; } if (!palec || kr || Date.now() - ostPioro < 400) return; }
    if (typ === 'pen') { ostPioro = Date.now(); if (kr?.typ === 'touch') zakoncz(true); rysik(); } if (kr) return; e.preventDefault(); zacznij(e);
  });
  el.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' && palce.has(e.pointerId)) { const dy = e.clientY - palce.get(e.pointerId); palce.set(e.pointerId, e.clientY); if (palce.size > 1) return przewin(dy / palce.size); if (!palec && recznie && !kr) return przewin(dy); }
    if (kr?.id !== e.pointerId) return; if (kr.typ === 'pen') ostPioro = Date.now(); const L = e.getCoalescedEvents?.() || [];
    for (const q of L.length ? L : [e]) { const [x, y] = na(q), n = kr.p.length; if (kr.gum) gumuj(x, y); else if (Math.hypot(x - kr.p[n - 2], y - kr.p[n - 1]) > .5) kr.p.push(x, y); }
    if (!kr.gum) klatka ||= requestAnimationFrame(rysujBiezaca);
  });
  el.addEventListener('pointerup', e => { palce.delete(e.pointerId); if (kr?.id === e.pointerId) zakoncz(); });
  el.addEventListener('pointercancel', e => {
    palce.delete(e.pointerId); if (kr?.id !== e.pointerId) return; const krotka = kr.p.length < 12;
    if (kr.typ === 'pen') { recznie = true; kr.zmienTryb = true; } zakoncz(kr.typ === 'touch' || krotka); // przeglądarka wzięła rysik za przewijanie: od teraz przewijamy sami
  });
  // iPad: bez tego rysik przewijałby stronę albo zamieniał pismo na tekst, a oparta dłoń przesuwałaby kartkę
  for (const t of ['touchstart', 'touchmove']) el.addEventListener(t, e => {
    const D = [...e.changedTouches], pioro = D.some(d => d.touchType) ? D.some(d => d.touchType === 'stylus') : typ === 'pen'; // touchType zna tylko Safari
    if (e.cancelable && (palec || recznie || kr || pioro || Date.now() - ostPioro < 400)) e.preventDefault();
  }, { passive: false });
  el.addEventListener('contextmenu', e => e.preventDefault());
  if (globalThis.ResizeObserver) new ResizeObserver(() => { if (!kr) rozmiar(); }).observe(el);
  tryb(); narysuj();
  return {
    el, pasek, op, dane, pisze: () => !!kr,
    narzedzie: n => { narz = n; el.classList.toggle('gum', n === 'gumka'); },
    cofnij: () => { if (kr || !H.length) return; K = H.pop(); narysuj(); gotowe(); },
    wyczysc: () => { if (kr || !K.length) return; zapamietaj(); K = []; narysuj(); gotowe(); },
    ustaw: L => { if (kr) return; K = L.map(s => ({ p: dekoduj(s) })); H = []; narysuj(); },
    wysokosc: w => { minWys = Math.max(260, w); if (!kr) rozmiar(); }, pusta: () => !K.length, cofalna: () => H.length > 0,
  };
}
