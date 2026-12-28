// Rysowanie wykresu w zadaniu: podpisy osi, skala i punkty stawiane dotknięciem, rysikiem, myszą albo strzałkami.
// Odpowiedź to napis „podpis osi x|podpis osi y|skala|x;y x;y”, np. „0|2|1|0;0 1;110”. Są w nim wartości, nie piksele.
import { h } from './dom.js';
const W = 380, H = 318, L = 54, B = 46, R = 14, G = 12;
const num = v => String(Math.round(v * 1e6) / 1e6), pl = v => num(v).replace('.', ',').replace('-', '−'), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const czytaj = s => { const [x, y, k, p] = (s || '').split('|'); return { x: x ? +x : null, y: y ? +y : null, k: k ? +k : null, p: (p || '').split(' ').filter(Boolean).map(q => q.split(';').map(Number)) }; };
const zapisz = a => a.x == null && a.y == null && a.k == null && !a.p.length ? '' : [a.x ?? '', a.y ?? '', a.k ?? '', [...a.p].sort((u, v) => u[0] - v[0]).map(q => q.map(num).join(';')).join(' ')].join('|');
const skok = (f, a) => f.s ? (a.k == null ? null : f.s[a.k]) : f.y.k; // co ile opisana jest oś pionowa
const kresek = f => Math.round((f.y.b - f.y.a) / f.y.k);
export const gotowy = (f, s) => { const a = czytaj(s); return a.x != null && a.y != null && (!f.s || a.k != null) && a.p.length > 1; };
export const poprawny = f => [f.x.t, f.y.t, f.s ? f.s.indexOf(f.y.k) : '', f.v.map(q => q.map(num).join(';')).join(' ')].join('|');
export const opisWykresu = (f, s) => { if (!s) return '(brak)'; const a = czytaj(s); return `wykres; oś pozioma: ${f.t[a.x] ?? 'bez podpisu'}; oś pionowa: ${f.t[a.y] ?? 'bez podpisu'}; punkty: ${a.p.map(q => `(${q.map(pl).join('; ')})`).join(' ') || 'brak'}`; };

export function sprawdzWykres(s, f) { // osie i punkty oceniane osobno, jak w kluczu konkursowym
  const a = czytaj(s); if (!s) return { ok: false, czesci: [false, false], msg: 'Brak wykresu.' };
  const dx = f.x.k / f.x.n / 2, dy = f.y.k / f.y.n / 2, w = (p, q) => Math.abs(p[0] - q[0]) < dx - 1e-9 && Math.abs(p[1] - q[1]) < dy - 1e-9;
  const osie = a.x === f.x.t && a.y === f.y.t, dobre = f.v.filter(q => a.p.some(p => w(p, q))).length, obok = a.p.filter(p => !f.v.some(q => w(p, q))).length, punkty = dobre === f.v.length && !obok;
  const maks = Math.max(...f.v.map(q => q[1])), sk = skok(f, a), m = [];
  if (!osie) m.push(a.x === f.y.t && a.y === f.x.t ? 'Osie są zamienione miejscami.' : `Podpisy osi: pozioma „${f.t[f.x.t]}”, pionowa „${f.t[f.y.t]}”.`);
  if (sk && f.y.a + sk * kresek(f) < maks) m.push('Przy tej skali największa wartość nie mieści się na osi.');
  else if (!punkty && sk > f.y.k) m.push(`Skala co ${pl(sk)} ściska wykres i punktów nie da się dokładnie nanieść.`);
  if (!punkty) m.push(`Punkty na swoich miejscach: ${dobre} z ${f.v.length}${obok ? `, w złym miejscu: ${obok}` : ''}.`);
  return { ok: osie && punkty, czesci: [osie, punkty], msg: m.join(' ') };
}

const linia = (P, ln) => { let d = `M${P[0].map(n => n.toFixed(1))}`; for (let k = 0; k < P.length - 1; k++) { if (ln === 'o') { d += `L${P[k + 1].map(n => n.toFixed(1))}`; continue; } const p0 = P[k - 1] || P[k], p1 = P[k], p2 = P[k + 1], p3 = P[k + 2] || p2; d += `C${[p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, ...p2].map(n => n.toFixed(1))}`; } return d; };
const T = (x, y, t, a = '') => `<text x="${x}" y="${y}" ${a}>${esc(t)}</text>`;

// {el, pokaz(ocena)}; wybor to fabryka przycisków z zadanie.js
export function poleWykresu(f, s0, wpis, wybor) {
  const a = czytaj(s0), D = kresek(f), box = h('div'); let akt = -1, og = null, wynik = null;
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="rysuj" role="application" tabindex="0" aria-label="Pole wykresu. Strzałki przesuwają zaznaczony punkt, Delete go usuwa."></svg>`;
  const svg = box.firstChild, wsk = h('p.maly.dim.wsk'), sk = () => wynik ? f.y.k : skok(f, a), yb = () => f.y.a + D * (sk() ?? 1);
  const X = v => L + (v - f.x.a) / (f.x.b - f.x.a) * (W - L - R), Y = v => H - B - (v - f.y.a) / (yb() - f.y.a) * (H - B - G), stop = () => wynik || svg.closest('.stop');
  const zapis = () => { rys(); wpis(zapisz(a)); };
  // najbliższe miejsce na siatce: w poziomie co drobna kreska, w pionie także w połowie między kreskami
  const siatka = (u, v) => { const kx = f.x.k / f.x.n, ky = sk() / f.y.n / 2, g = (w, p, q) => Math.min(q, Math.max(p, w)); return [g(f.x.a + Math.round(((u - L) / (W - L - R) * (f.x.b - f.x.a)) / kx) * kx, f.x.a, f.x.b), g(f.y.a + Math.round(((H - B - v) / (H - B - G) * (yb() - f.y.a)) / ky) * ky, f.y.a, yb())]; };
  const ustaw = (i, [x, y]) => { if (a.p.some((q, n) => n !== i && Math.abs(q[0] - x) < 1e-9)) x = a.p[i][0]; if (a.p[i][0] === x && a.p[i][1] === y) return; a.p[i] = [x, y]; zapis(); };
  const postaw = ([u, v]) => {
    if (u < L - 16 || u > W - R + 14 || v < G - 12 || v > H - B + 16) return false; if (sk() == null) { powiedz('Najpierw wybierz skalę osi pionowej.'); return false; }
    const [x, y] = siatka(u, v); let i = a.p.findIndex(q => Math.abs(q[0] - x) < 1e-9); if (i < 0) i = a.p.push([x, y]) - 1; else a.p[i] = [x, y]; akt = i; zapis(); return true;
  };
  const powiedz = t => { wsk.textContent = t; wsk.classList.add('uwaga'); };
  function rys() {
    const k = sk(), kx = f.x.k / f.x.n, mala = (v, q) => Math.abs(v / q - Math.round(v / q)) > 1e-6; let b = '';
    for (let v = f.x.a; v <= f.x.b + 1e-9; v += kx) b += `<path d="M${X(v)} ${G}V${H - B}" class="siatka${mala(v - f.x.a, f.x.k) ? ' mala' : ''}"/>`;
    for (let n = 0; n <= D * f.y.n; n++) { const y = H - B - n / (D * f.y.n) * (H - B - G); b += `<path d="M${L} ${y}H${W - R}" class="siatka${n % f.y.n ? ' mala' : ''}"/>`; }
    for (let v = f.x.a; v <= f.x.b + 1e-9; v += f.x.k) b += T(X(v), H - B + 17, pl(v), 'text-anchor="middle"');
    for (let n = 0; n <= D; n++) b += k == null ? '' : T(L - 6, Y(f.y.a + n * k) + 4.5, pl(f.y.a + n * k), 'text-anchor="end"');
    const os = (i, d) => wynik ? f.t[d] : i == null ? '?' : f.t[i];
    b += `<path d="M${L} ${G}V${H - B}H${W - R}" class="os"/>` + T((L + W - R) / 2, H - 8, os(a.x, f.x.t), 'text-anchor="middle"') + T(0, 0, os(a.y, f.y.t), `text-anchor="middle" transform="translate(12 ${(H - B + G) / 2}) rotate(-90)"`);
    if (wynik && !wynik.ok) b += `<path d="${linia(f.v.map(q => [X(q[0]), Y(q[1])]), f.ln)}" class="wz"/>`;
    const P = a.p.map((q, i) => [X(q[0]), Y(q[1]), i, q]).filter(q => q[3][1] <= yb() + 1e-9).sort((p, q) => p[0] - q[0]);
    if (f.ln && P.length > 1 && !(wynik && !wynik.ok)) b += `<path d="${linia(P.map(p => p.slice(0, 2)), f.ln)}" class="li"/>`;
    if (akt >= 0 && !wynik) { const p = P.find(q => q[2] === akt); if (p) b += `<path d="M${L} ${p[1]}H${p[0]}V${H - B}" class="do"/>`; }
    const dobry = q => f.v.some(w => Math.abs(w[0] - q[0]) < f.x.k / f.x.n / 2 - 1e-9 && Math.abs(w[1] - q[1]) < f.y.k / f.y.n / 2 - 1e-9);
    if (wynik && !wynik.ok) f.v.forEach(q => { b += `<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="6.5" class="wp"/>`; });
    P.forEach(([x, y, i, q]) => { b += wynik && !dobry(q) ? `<path d="M${x - 4.5} ${y - 4.5}l9 9m0 -9l-9 9" class="zl"/>` : `<circle cx="${x}" cy="${y}" r="${i === akt && !wynik ? 6 : 4.5}" class="pk${i === akt && !wynik ? ' akt' : ''}"/>`; });
    svg.innerHTML = b; pas.querySelectorAll('button').forEach(q => { q.disabled = akt < 0; });
    const poza = a.p.length - P.length; wsk.classList.toggle('uwaga', poza > 0);
    wsk.textContent = poza ? 'Część punktów nie mieści się na osi. Wybierz inną skalę.' : !a.p.length ? 'Dotknij wykresu, żeby postawić punkt.' : akt < 0 ? 'Dotknij punktu, żeby go przesunąć.' : 'Przeciągnij punkt albo przesuń go strzałkami.';
  }
  const krok = (dx, dy) => { if (akt < 0 || stop()) return; let [x, y] = a.p[akt]; const kx = f.x.k / f.x.n, ky = sk() / f.y.n / 2; if (dy) y = Math.min(yb(), Math.max(f.y.a, y + dy * ky)); else do { x += dx * kx; } while (a.p.some((q, n) => n !== akt && Math.abs(q[0] - x) < 1e-9)); if (x < f.x.a - 1e-9 || x > f.x.b + 1e-9) return; ustaw(akt, [Math.round(x * 1e6) / 1e6, Math.round(y * 1e6) / 1e6]); };
  const usun = () => { if (akt < 0 || stop()) return; a.p.splice(akt, 1); akt = -1; zapis(); };
  const pas = h('div.przes.rz', {}, [['←', 'w lewo', -1, 0], ['→', 'w prawo', 1, 0], ['↓', 'w dół', 0, -1], ['↑', 'w górę', 0, 1]].map(([t, n, x, y]) => h('button', { type: 'button', 'aria-label': 'Przesuń punkt ' + n, onclick: () => krok(x, y) }, t)), h('button.us', { type: 'button', onclick: usun }, 'Usuń punkt'));
  const na = e => { const r = svg.getBoundingClientRect(), s = W / r.width; return [(e.clientX - r.left) * s, (e.clientY - r.top) * s]; };
  const blisko = ([u, v]) => { let n = -1, m = 24 * W / svg.getBoundingClientRect().width; if (sk() != null) a.p.forEach((q, i) => { const d = Math.hypot(X(q[0]) - u, Y(q[1]) - v); if (q[1] <= yb() + 1e-9 && d < m) { m = d; n = i; } }); return n; };
  svg.addEventListener('pointerdown', e => {
    if (stop() || e.button > 0) return; const q = na(e), i = blisko(q), mysz = e.pointerType === 'mouse'; og = { id: e.pointerId, q, i, ruch: 0 };
    if (i >= 0) { akt = i; og.od = [X(a.p[i][0]) - q[0], Y(a.p[i][1]) - q[1]]; rys(); } else if (mysz && postaw(q)) { og.i = akt; og.od = [0, 0]; } else if (mysz) og = null;
    if (og?.i >= 0) try { svg.setPointerCapture(e.pointerId); } catch { }
  });
  svg.addEventListener('pointermove', e => { if (!og || e.pointerId !== og.id) return; const q = na(e); if (Math.hypot(q[0] - og.q[0], q[1] - og.q[1]) > 6) og.ruch = 1; if (og.i >= 0 && og.ruch) ustaw(og.i, siatka(q[0] + og.od[0], q[1] + og.od[1])); });
  svg.addEventListener('pointerup', e => { if (og && e.pointerId === og.id && og.i < 0 && !og.ruch) postaw(og.q); og = null; }); // palcem: punkt staje po stuknięciu, a przeciągnięcie pustego miejsca przewija stronę
  svg.addEventListener('pointercancel', () => { og = null; });
  svg.addEventListener('touchstart', e => { if (!stop() && e.touches.length === 1 && blisko(na(e.touches[0])) >= 0) e.preventDefault(); }, { passive: false });
  svg.addEventListener('keydown', e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] }[e.key]; if (stop()) return; if (k && akt >= 0) { e.preventDefault(); krok(...k); } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); usun(); } });
  const rzad = (n, opcje, pole) => h('div.osw', { role: 'radiogroup', 'aria-label': n }, h('span', {}, n), h('div.wyb', {}, wybor(opcje, k => a[pole] === k, k => { a[pole] = k; if (pole === 'k') akt = -1; zapis(); })));
  const el = h('div.rysw', {}, rzad('Oś pozioma', f.t, 'x'), rzad('Oś pionowa', f.t, 'y'), f.s ? rzad('Skala osi pionowej', f.s.map(v => 'co ' + pl(v)), 'k') : null, box, wsk, pas);
  rys();
  return { el, pokaz(c) { wynik = c; akt = -1; [f.x.t, f.y.t].forEach((d, i) => { const B2 = el.querySelectorAll('.osw')[i].querySelectorAll('button'); B2[d].classList.add('ok'); const w = i ? a.y : a.x; if (w != null && w !== d) B2[w].classList.add('nie'); }); rys(); wsk.textContent = c.ok ? '' : 'Zielona linia i okręgi pokazują poprawny wykres.'; wsk.classList.remove('uwaga'); } };
}
