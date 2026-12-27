// Linijka do wykresu: dwie proste przez wybrany punkt, jak przyłożenie linijki na papierze. Wartości trzeba odczytać z osi samemu.
// Palec nie zasłania punktu, bo przesuwa go względem miejsca dotknięcia, a krótkie stuknięcie przenosi punkt pod palec.
import { h } from './dom.js';
export function linijka(fig) {
  const svg = fig.querySelector('svg'), [L, T, R, B] = (svg.dataset.p || '0 0 100 100').split(' ').map(Number); let x = (L + R) / 2, y = (T + B) / 2, g = null, od = null;
  const w = (a, b, c) => Math.min(c, Math.max(a, b)), na = e => { const r = svg.getBoundingClientRect(), s = svg.viewBox.baseVal.width / r.width; return [(e.clientX - r.left) * s, (e.clientY - r.top) * s]; };
  const rys = () => { g.innerHTML = `<path d="M${L} ${y}H${R}M${x} ${T}V${B}"/><circle cx="${x}" cy="${y}" r="5"/>`; }, ustaw = (a, b) => { x = w(L, a, R); y = w(T, b, B); rys(); };
  svg.addEventListener('pointerdown', e => { if (!g) return; const [a, b] = na(e); od = { a, b, x, y, ruch: 0 }; svg.setPointerCapture(e.pointerId); if (e.pointerType === 'mouse') ustaw(a, b); e.preventDefault(); });
  svg.addEventListener('pointermove', e => { if (!g || !od) return; const [a, b] = na(e); if (Math.hypot(a - od.a, b - od.b) > 5) od.ruch = 1; if (e.pointerType === 'mouse') ustaw(a, b); else if (od.ruch) ustaw(od.x + a - od.a, od.y + b - od.b); });
  for (const t of ['pointerup', 'pointercancel']) svg.addEventListener(t, () => { if (g && od && !od.ruch && t === 'pointerup') ustaw(od.a, od.b); od = null; });
  svg.addEventListener('keydown', e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (g && k) { e.preventDefault(); ustaw(x + k[0], y + k[1]); } });
  const op = h('span.dim'), b = h('button.lnk.lin', { type: 'button', 'aria-pressed': false, onclick: () => {
    if (g) { g.remove(); g = null; svg.removeAttribute('tabindex'); } else { g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'linie'); svg.append(g); svg.setAttribute('tabindex', '0'); rys(); }
    svg.classList.toggle('mierzy', !!g); b.setAttribute('aria-pressed', !!g); b.textContent = g ? 'Schowaj linijkę' : 'Przyłóż linijkę'; op.textContent = g ? 'Przesuń ją po wykresie.' : '';
  } }, 'Przyłóż linijkę');
  return h('div.przy', {}, b, op);
}
