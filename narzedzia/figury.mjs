// Rysunki SVG używane w lekcjach, zadaniach i doświadczeniach (wstawiane podczas budowania).
import { fmt } from '../chem.js';
import { SZEREG } from '../uklad.js';

const K = { blekit: '#4A9BDB', niebieski: '#1F5FA8', bezb: '#DCEAF2', malina: '#D81B6A', zolty: '#F2CF2E', pomarancz: '#F08A24', czerwony: '#D8352A', zielony: '#4C9A3B', jasnoziel: '#A9D18E', rdzawy: '#A5502A', bialy: '#FFFFFF', czarny: '#2B2B30', miedz: '#B4623A', srebro: '#C3C9D3', szary: '#8D94A0', fiolet: '#6A3A93', roz: '#E48FB4', brunat: '#6B3B22', krem: '#F3E7BE', bladozol: '#F7EFA8' };
const kol = c => K[c] || c || 'none';
const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// wzór w SVG: indeksy jako tspan
export function wz(s) {
  let out = '', dy = 0;
  const go = (t, d, sm) => { out += `<tspan dy="${d - dy}"${sm ? ' font-size="72%"' : ''}>${e(t)}</tspan>`; dy = d; };
  let i = 0, prev = '';
  while (i < s.length) {
    const r = s.slice(i); let m;
    if ((m = r.match(/^\^(\d*[+\-−]?\d*)/)) && m[1]) { go(m[1].replace('-', '−'), -5, 1); prev = '^'; }
    else if ((m = r.match(/^\d+/)) && /[A-Za-z)\]]/.test(prev)) { go(m[0], 3, 1); prev = '0'; }
    else { m = [r[0]]; go(r[0], 0, 0); prev = r[0]; }
    i += m[0].length;
  }
  if (dy) go('\u200b', 0, 0);
  return out;
}
const T = (x, y, s, o = '') => `<text x="${x}" y="${y}" ${o}>${s}</text>`;
const svg = (w, h, body, opis = '', cls = '', atr = '', maks = w) => `<figure class="rys ${cls}"><svg viewBox="0 0 ${w} ${h}" style="max-width:${maks}px"${atr} role="img" aria-label="${e(opis)}">${body}</svg></figure>`;
const wart = s => { const o = {}; for (const m of s.matchAll(/(?:^|\s)(\w+)=((?:(?!\s\w+=).)*)/g)) o[m[1]] = m[2].trim(); return o; };
const linie = (s, n = 18) => { const w = s.split(' '); const L = ['']; for (const x of w) { if ((L[L.length - 1] + ' ' + x).trim().length > n) L.push(x); else L[L.length - 1] = (L[L.length - 1] + ' ' + x).trim(); } return L.filter(Boolean); };

const R = {};
// kropkowanie, dzięki któremu biały osad widać na białym tle
const ziarna = (x, y, w) => { let o = ''; for (let r = 0; r < w; r++) for (let k = 0; k < 6; k++) { const px = x + 5 + k * 4.8 + (r % 2) * 2.4, py = y + r * 4.6; if (Math.abs(px - x - 17) < 13 - (r >= w - 1 ? 4 : 0)) o += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r=".9" fill="#8A93A6"/>`; } return o; };
// probówki: c=ciecz o=osad g=gaz m=blaszka b=pęcherzyki t=ogrzewanie w=ścianki pokryte wodą p=podpis h=poziom s=ciało stałe (proszek)
R.probowki = a => {
  const P = a.split(' ; ').map(wart), dx = P.length > 4 ? 78 : 96, W = P.length * dx + 8;
  let H = 168, b = '';
  P.forEach((p, i) => {
    const x = 4 + i * dx + dx / 2 - 17, y0 = 12, h = 116, poz = +(p.h || 64), yc = y0 + h - poz;
    if (p.g) b += `<rect x="${x + 2}" y="${y0 + 4}" width="30" height="${h - 20}" fill="${kol(p.g)}" opacity=".55"/>`;
    if (p.c) b += `<path d="M${x + 2} ${yc}h30v${poz - 17}a15 15 0 0 1-30 0z" fill="${p.c === 'bialy' ? '#E4E8EE' : kol(p.c)}"/>`;
    if (p.c === 'bialy') for (let q = 0; q < 34; q++) b += `<circle cx="${x + 5 + (q * 11 + q * q * 3) % 25}" cy="${yc + 5 + ((q * 17 + q * q) % (poz - 16))}" r="1.3" fill="#fff" stroke="#8A93A6" stroke-width=".5"/>`;
    if (p.o) b += `<path d="M${x + 2} ${y0 + h - 30}q15-7 30 0v13a15 15 0 0 1-30 0z" fill="${kol(p.o)}" stroke="var(--rys2)" stroke-width="${p.o === 'bialy' ? 1.2 : .7}"/>` + (p.o === 'bialy' ? ziarna(x, y0 + h - 22, 4) : '');
    if (p.s) b += `<path d="M${x + 2} ${y0 + h - 20}q15-9 30 0v3a15 15 0 0 1-30 0z" fill="${kol(p.s)}" stroke="var(--rys2)" stroke-width="${p.s === 'bialy' ? 1.2 : .7}"/>` + (p.s === 'bialy' ? ziarna(x, y0 + h - 16, 3) : '');
    if (p.m) { b += `<rect x="${x + 12}" y="${yc - 26}" width="10" height="${poz + 8}" fill="${kol(p.m)}" stroke="var(--rys)" stroke-width=".8"/>`; if (p.n) b += `<rect x="${x + 9.5}" y="${yc + 6}" width="15" height="${poz - 22}" rx="3" fill="${kol(p.n)}"/>`; }
    if (p.b) for (const [bx, by, r] of [[8, 14, 2.6], [22, 22, 2], [14, 32, 2.8], [25, 40, 2.2], [9, 44, 2], [18, 6, 2.2]]) if (by < poz - 6) b += `<circle cx="${x + bx}" cy="${yc + by}" r="${r}" fill="#fff" stroke="#17203A" stroke-width=".8"/>`;
    if (p.w) for (const [bx, by] of [[5, 14], [28, 20], [6, 30], [29, 36], [16, 10]]) b += `<ellipse cx="${x + bx}" cy="${y0 + by}" rx="1.8" ry="2.6" fill="#6FB3E0"/>`;
    b += `<path d="M${x - 3} ${y0}h40M${x} ${y0}v${h - 17}a17 17 0 0 0 34 0V${y0}" fill="none" stroke="var(--rys)" stroke-width="1.8"/>`;
    let yt = y0 + h + 20;
    if (p.t) { b += `<path d="M${x + 17} ${y0 + h + 6}c-9 11-7 20 0 24 7-4 9-13 0-24z" fill="#F08A24"/><path d="M${x + 17} ${y0 + h + 16}c-4 6-3 11 0 13 3-2 4-7 0-13z" fill="#3E7CC4"/>`; }
    if (P.some(q => q.t)) yt += 24;
    (p.p || '').split(' / ').forEach((l, k) => { b += T(x + 17, yt + k * 15, wz(l), 'text-anchor="middle"'); H = Math.max(H, yt + k * 15 + 8); });
  });
  return svg(W, H, b, 'Probówki: ' + P.map(p => p.p).join('; '));
};
// atom: model powłokowy, np. "Na 11 2,8,1 ; Cl 17 2,8,7"
R.atom = a => {
  const P = a.split(' ; ').map(s => { const [sy, z, k] = s.split(' '); return { sy, z, k: k.split(',').map(Number) }; });
  const W = P.length * 190; let b = '';
  P.forEach((p, i) => {
    const cx = i * 190 + 95, cy = 92;
    b += `<circle cx="${cx}" cy="${cy}" r="17" fill="var(--malina)" opacity=".16"/>` + T(cx, cy + 5, `+${p.z}`, 'text-anchor="middle" font-weight="600"');
    p.k.forEach((n, j) => {
      const r = 31 + j * (p.k.length > 4 ? 11 : 15);
      b += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--rys2)" stroke-width="1"/>`;
      for (let q = 0; q < n; q++) { const kat = -Math.PI / 2 + q * 2 * Math.PI / n + j * .35; b += `<circle cx="${(cx + r * Math.cos(kat)).toFixed(1)}" cy="${(cy + r * Math.sin(kat)).toFixed(1)}" r="3.1" fill="${j === p.k.length - 1 ? 'var(--malina)' : 'var(--rys)'}"/>`; }
    });
    b += T(cx, 190, `${wz(p.sy)}: ${p.k.map((n, j) => 'KLMNOPQ'[j]).map((l, j) => `${l}<tspan font-size="72%" dy="-5">${p.k[j]}</tspan><tspan dy="5"> </tspan>`).join('')}`, 'text-anchor="middle"');
  });
  return svg(W, 200, b, 'Model powłokowy atomu: ' + P.map(p => `${p.sy} ${p.k.join(', ')}`).join('; '));
};
// wzory elektronowe kreskowe
const LEW = {
  H2: [[['H', 0, 0], ['H', 48, 0]], [[0, 1, 1]], {}], Cl2: [[['Cl', 0, 0], ['Cl', 52, 0]], [[0, 1, 1]], { 0: 'nsw', 1: 'nse' }],
  HCl: [[['H', 0, 0], ['Cl', 50, 0]], [[0, 1, 1]], { 1: 'nse' }], O2: [[['O', 0, 0], ['O', 52, 0]], [[0, 1, 2]], { 0: 'nw,sw', 1: 'ne,se' }],
  N2: [[['N', 0, 0], ['N', 52, 0]], [[0, 1, 3]], { 0: 'w', 1: 'e' }], CO2: [[['O', 0, 0], ['C', 54, 0], ['O', 108, 0]], [[0, 1, 2], [1, 2, 2]], { 0: 'nw,sw', 2: 'ne,se' }],
  H2O: [[['H', 0, 34], ['O', 44, 0], ['H', 88, 34]], [[0, 1, 1], [1, 2, 1]], { 1: 'nw,ne' }], NH3: [[['H', 0, 26], ['N', 46, 0], ['H', 92, 26], ['H', 46, 48]], [[0, 1, 1], [1, 2, 1], [1, 3, 1]], { 1: 'n' }],
  CH4: [[['H', 0, 0], ['C', 46, 0], ['H', 92, 0], ['H', 46, -46], ['H', 46, 46]], [[0, 1, 1], [1, 2, 1], [1, 3, 1], [1, 4, 1]], {}], H2S: [[['H', 0, 34], ['S', 44, 0], ['H', 88, 34]], [[0, 1, 1], [1, 2, 1]], { 1: 'nw,ne' }],
};
R.lewis = a => {
  let x0 = 26, b = ''; const N = a.split(' '); const H = N.includes('CH4') ? 148 : 112;
  for (const n of N) {
    const [at, w, pary] = LEW[n], cy = n === 'CH4' ? 60 : n === 'NH3' ? 34 : n === 'H2O' || n === 'H2S' ? 40 : 52, sz = Math.max(...at.map(q => q[1]));
    for (const [i, j, r] of w) {
      const [, x1, y1] = at[i], [, x2, y2] = at[j], L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, od = 13;
      for (let k = 0; k < r; k++) { const p = (k - (r - 1) / 2) * 6; b += `<line x1="${x0 + x1 + ux * od - uy * p}" y1="${cy + y1 + uy * od + ux * p}" x2="${x0 + x2 - ux * od - uy * p}" y2="${cy + y2 - uy * od + ux * p}" stroke="var(--malina)" stroke-width="2.4"/>`; }
    }
    at.forEach(([s, x, y], i) => {
      b += T(x0 + x, cy + y + 6, s, 'text-anchor="middle" font-size="18" font-weight="600"');
      for (const d of (pary[i] === 'nsw' ? 'n,s,w' : pary[i] === 'nse' ? 'n,s,e' : pary[i] || '').split(',').filter(Boolean)) {
        const kx = (d.includes('e') ? 1 : 0) - (d.includes('w') ? 1 : 0), ky = (d.includes('s') ? 1 : 0) - (d.includes('n') ? 1 : 0), q = d.length > 1 ? 11 : 15;
        const cx = x0 + x + kx * q, c2 = cy + y + ky * q; b += `<line x1="${cx - ky * 6}" y1="${c2 + kx * 6}" x2="${cx + ky * 6}" y2="${c2 - kx * 6}" stroke="var(--rys)" stroke-width="2.4"/>`;
      }
    });
    b += T(x0 + sz / 2, H - 4, wz(n), 'text-anchor="middle" fill-opacity=".75"'); x0 += sz + 62;
  }
  return svg(x0 - 30, H + 2, b, 'Wzory elektronowe: ' + N.join(', '));
};
// wzory strukturalne kwasów: "H2SO4 HNO3 ...", po dwa w wierszu
const HO = [['H', 0, 0], ['O', 38, 0]], OH = [['O', 122, 0], ['H', 160, 0]];
const STR = {
  HF: [[['H', 56, 0], ['F', 104, 0]], [[0, 1, 1]]], HBr: [[['H', 56, 0], ['Br', 104, 0]], [[0, 1, 1]]], HI: [[['H', 56, 0], ['I', 104, 0]], [[0, 1, 1]]],
  SO2: [[['O', 44, 22], ['S', 80, 0], ['O', 116, 22]], [[0, 1, 2], [1, 2, 2]]], SO3: [[['S', 80, 4], ['O', 80, -38], ['O', 44, 28], ['O', 116, 28]], [[0, 1, 2], [0, 2, 2], [0, 3, 2]]],
  Cl2O7: [[['Cl', 48, 0], ['O', 80, 0], ['Cl', 112, 0], ['O', 48, -42], ['O', 48, 42], ['O', 6, 0], ['O', 112, -42], ['O', 112, 42], ['O', 154, 0]], [[0, 1, 1], [1, 2, 1], [0, 3, 2], [0, 4, 2], [0, 5, 2], [2, 6, 2], [2, 7, 2], [2, 8, 2]]],
  HNO2: [[...HO.map(([s, x, y]) => [s, x + 14, y]), ['N', 94, 0], ['O', 130, 24]], [[0, 1, 1], [1, 2, 1], [2, 3, 2]]],
  HCl: [[['H', 56, 0], ['Cl', 104, 0]], [[0, 1, 1]]], H2S: [[['H', 40, 0], ['S', 80, 0], ['H', 120, 0]], [[0, 1, 1], [1, 2, 1]]],
  H2SO4: [[...HO, ['S', 80, 0], ...OH, ['O', 80, -42], ['O', 80, 42]], [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1], [2, 5, 2], [2, 6, 2]]],
  H2SO3: [[...HO, ['S', 80, 0], ...OH, ['O', 80, -42]], [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1], [2, 5, 2]]],
  H2CO3: [[...HO, ['C', 80, 0], ...OH, ['O', 80, -42]], [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1], [2, 5, 2]]],
  HNO3: [[...HO.map(([s, x, y]) => [s, x + 14, y]), ['N', 94, 0], ['O', 126, -32], ['O', 126, 32]], [[0, 1, 1], [1, 2, 1], [2, 3, 2], [2, 4, 2]]],
  H3PO4: [[...HO, ['P', 80, 0], ...OH, ['O', 80, -42], ['O', 80, 42], ['H', 118, 42]], [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1], [2, 5, 2], [2, 6, 1], [6, 7, 1]]],
};
R.strukt = a => {
  const bez = a.startsWith('bez '), N = a.replace(/^bez /, '').split(' '), kol = Math.min(2, N.length), wys = N.some(n => /^(H2SO4|H3PO4|Cl2O7)$/.test(n)) ? 142 : 116; let b = '';
  N.forEach((n, i) => {
    const [at, w] = STR[n], x0 = (i % kol) * 200 + 20, cy = Math.floor(i / kol) * wys + 58;
    for (const [p, q, r] of w) { const [s1, x1, y1] = at[p], [s2, x2, y2] = at[q], L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, od = s => s.length > 1 ? 14 : 12; for (let k = 0; k < r; k++) { const o = (k - (r - 1) / 2) * 5.5; b += `<line x1="${(x0 + x1 + ux * od(s1) - uy * o).toFixed(1)}" y1="${(cy + y1 + uy * od(s1) + ux * o).toFixed(1)}" x2="${(x0 + x2 - ux * od(s2) - uy * o).toFixed(1)}" y2="${(cy + y2 - uy * od(s2) + ux * o).toFixed(1)}" stroke="var(--rys)" stroke-width="2"/>`; } }
    at.forEach(([s, x, y]) => { b += T(x0 + x, cy + y + 6, s, 'text-anchor="middle" font-size="17" font-weight="600"'); });
    if (!bez) b += T(x0 + 80, cy + (wys === 142 ? 74 : 48), wz(n), 'text-anchor="middle" fill-opacity=".75"');
  });
  return svg(kol * 200 - (N.length < 2 ? 20 : 0), Math.ceil(N.length / kol) * wys - (bez ? 18 : 0), b, bez ? 'Wzór strukturalny' : 'Wzory strukturalne: ' + N.join(', '));
};
// wykres: "x=Czas, min;0;12;2 y=Objętość;0;500;100 | nazwa: 0,0 2,10 | nazwa2: ..."
export function wykres({ x, y, s, punkty, bez, proste }) {
  const W = 380, H = 306, L = 52, B = 44, Rr = s.length > 1 || s[0]?.n ? 48 : 14, Tt = 12; // wąski, żeby na telefonie litery były czytelne
  const X = v => L + (v - x.a) / (x.b - x.a) * (W - L - Rr), Y = v => H - B - (v - y.a) / (y.b - y.a) * (H - B - Tt);
  let b = '';
  const f = v => String(Math.round(v * 1000) / 1000).replace('.', ',');
  for (let v = x.a; v <= x.b + 1e-9; v += x.k / 2) b += `<line x1="${X(v)}" x2="${X(v)}" y1="${Tt}" y2="${H - B}" class="siatka${Math.abs(v / x.k - Math.round(v / x.k)) < 1e-6 ? '' : ' mala'}"/>`;
  for (let v = y.a; v <= y.b + 1e-9; v += y.k / 2) b += `<line y1="${Y(v)}" y2="${Y(v)}" x1="${L}" x2="${W - Rr}" class="siatka${Math.abs(v / y.k - Math.round(v / y.k)) < 1e-6 ? '' : ' mala'}"/>`;
  for (let v = x.a; v <= x.b + 1e-9; v += x.k) b += T(X(v), H - B + 17, f(v), 'text-anchor="middle" font-size="13"');
  for (let v = y.a; v <= y.b + 1e-9; v += y.k) b += T(L - 6, Y(v) + 4.5, f(v), 'text-anchor="end" font-size="13"');
  b += `<path d="M${L} ${Tt}V${H - B}H${W - Rr}" fill="none" stroke="var(--rys)" stroke-width="1.4"/>`;
  b += T((L + W - Rr) / 2, H - 6, e(x.t), 'text-anchor="middle" font-size="13"') + T(0, 0, e(y.t), `text-anchor="middle" font-size="13" transform="translate(12 ${(H - B + Tt) / 2}) rotate(-90)"`);
  let zaj = [];
  s.forEach((q, i) => {
    const P = q.p.map(([u, v]) => [X(u), Y(v)]);
    if (!bez) {
      let d = `M${P[0].map(n => n.toFixed(1))}`;
      for (let k = 0; k < P.length - 1; k++) { if (proste) { d += `L${P[k + 1].map(n => n.toFixed(1))}`; continue; } const p0 = P[k - 1] || P[k], p1 = P[k], p2 = P[k + 1], p3 = P[k + 2] || p2; d += `C${[p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, ...p2].map(n => n.toFixed(1))}`; }
      b += `<path d="${d}" fill="none" stroke="var(--s${i + 1})" stroke-width="2.2"/>`;
    }
    if (q.e) P.forEach(([u, v], k) => { if (q.e[k]) { const gora = v < 40 || [P[k - 1], P[k + 1]].every(p => !p || v <= p[1]); b += T(u, v + (gora ? -7 : 16), wz(q.e[k]), 'text-anchor="middle" font-size="12.5" font-weight="600"'); } });
    if (punkty) P.forEach(([u, v]) => { b += `<circle cx="${u.toFixed(1)}" cy="${v.toFixed(1)}" r="4" fill="var(--s${i + 1})" stroke="var(--tlo)" stroke-width="1.5"/>`; });
    if (q.n) { let [u, v] = P[P.length - 1]; v += 4; while (zaj.some(z => Math.abs(z - v) < 14)) v += 5; zaj.push(v); b += T(u + 5, v, wz(q.n), 'font-size="13" font-weight="600"'); }
  });
  return svg(W, H, b, `Wykres: ${y.t} w zależności od: ${x.t}`, 'wykres', ` data-p="${L} ${Tt} ${W - Rr} ${H - B}"`, 440);
}
const os = s => { const [t, a, b, k] = s.split(';'); return { t: t.trim(), a: +a, b: +b, k: +k }; };
R.wykres = a => { const [o, ...ser] = a.split(' | '), m = o.match(/x=(.*?) y=(.*?)( punkty)?( bez)?( proste)?$/); return wykres({ x: os(m[1]), y: os(m[2]), punkty: !!m[3], bez: !!m[4], proste: !!m[5], s: ser.map(q => { const [n, p] = q.includes(':') ? q.split(':') : ['', q], L = p.trim().split(' ').map(z => z.split(',')); return { n: n.trim(), p: L.map(z => z.slice(0, 2).map(Number)), e: L.some(z => z[2]) ? L.map(z => z[2]) : null }; }) }); };
export const ROZPUSZCZALNOSC = { KNO3: [13, 21, 32, 46, 64, 86, 110, 138, 169], KCl: [28, 31, 34, 37, 40, 43, 46, 48, 51], NH4Cl: [29, 33, 37, 41, 46, 50, 55, 60, 66], NaCl: [35.7, 35.8, 36, 36.3, 36.6, 37, 37.3, 37.8, 38.4], CuSO4: [14, 17, 20, 24, 29, 34, 40, 47, 55] };
R.krzywe = a => wykres({ x: { t: 'Temperatura, °C', a: 0, b: 80, k: 10 }, y: { t: 'Rozpuszczalność, g na 100 g wody', a: 0, b: a.includes('KNO3') ? 160 : 80, k: a.includes('KNO3') ? 20 : 10 }, s: a.split(' ').map(n => ({ n, p: ROZPUSZCZALNOSC[n].map((v, i) => [i * 10, v]).filter(p => p[1] <= (a.includes('KNO3') ? 160 : 80)) })) });
R.gazwoda = () => wykres({ x: { t: 'Temperatura, °C', a: 0, b: 60, k: 10 }, y: { t: 'Rozpuszczalność CO₂, g na 100 g wody', a: 0, b: 0.4, k: 0.1 }, s: [{ n: 'CO2', p: [[0, .335], [10, .232], [20, .169], [30, .126], [40, .097], [50, .076], [60, .058]] }] });
R.rozpad = a => { const o = wart(a), t = +o.T, m = +o.m, p = []; for (let i = 0; i <= 20; i++) p.push([i * t / 4, m * 2 ** (-i / 4)]); return wykres({ x: { t: `Czas, ${o.u}`, a: 0, b: 5 * t, k: t }, y: { t: o.y || 'Masa izotopu, mg', a: 0, b: m, k: m / 4 }, s: [{ n: '', p }] }); };
R.ph = () => { const C = ['#C62828', '#D8402F', '#E5662B', '#EE8A1D', '#F0A91C', '#F3C81C', '#C9C32E', '#5FA83A', '#2F8F5B', '#1C8C86', '#1F78A8', '#2467B3', '#3F52A6', '#5A3A93', '#4A2A7D']; const Z = [[1, 'sok żołądkowy'], [2.4, 'cytryna'], [5.6, 'deszcz'], [7, 'woda'], [9, 'soda'], [11.5, 'amoniak'], [13.5, 'kret']]; let b = ''; C.forEach((c, i) => { b += `<rect x="${8 + i * 30}" y="26" width="30" height="34" fill="${c}"/>` + T(23 + i * 30, 48, i, 'text-anchor="middle" fill="#fff" font-weight="600" font-size="13"'); }); b += T(8, 16, 'odczyn kwasowy', 'font-size="13"') + T(233, 16, 'obojętny', 'text-anchor="middle" font-size="13"') + T(458, 16, 'odczyn zasadowy', 'text-anchor="end" font-size="13"'); Z.forEach(([p, t], i) => { const x = 23 + p * 30, y = 80 + (i % 2) * 16; b += `<line x1="${x}" x2="${x}" y1="60" y2="${y - 11}" stroke="var(--rys2)"/>` + T(x, y, t, 'text-anchor="middle" font-size="12"'); }); return svg(466, 104, b, 'Skala pH z barwami papierka uniwersalnego'); };
R.szereg = () => { let b = ''; SZEREG.forEach((s, i) => { const x = 6 + i * 33, h = s === 'H2'; b += `<rect x="${x}" y="30" width="31" height="34" fill="${h ? 'var(--malina)' : 'none'}" stroke="var(--rys)" stroke-width="1"/>` + T(x + 15.5, 52, wz(s), `text-anchor="middle" font-weight="600"${h ? ' fill="#fff"' : ''}`); }); b += T(6, 18, 'aktywniejsze', 'font-size="13"') + T(466, 18, 'mniej aktywne', 'text-anchor="end" font-size="13"') + `<path d="M6 74h134" stroke="var(--s1)" stroke-width="3"/><path d="M6 96h295" stroke="var(--s2)" stroke-width="3"/><path d="M336 74h130" stroke="var(--s3)" stroke-width="3"/>` + T(6, 90, 'reagują z zimną wodą (Mg z gorącą)', 'font-size="12"') + T(6, 112, 'wypierają wodór z kwasów: HCl, rozcieńczony H₂SO₄', 'font-size="12"') + T(336, 90, 'nie wypierają wodoru', 'font-size="12"'); return svg(472, 118, b, 'Szereg aktywności metali'); };
const BUD = { H: ['#F4F6F9', 7], O: ['#D8352A', 10], N: ['#2F62B5', 10], C: ['#3A3D46', 10], Cl: ['#5FA83A', 12], He: ['#F0B64A', 8], S: ['#F2CF2E', 11], Ne: ['#E48FB4', 9], Fe: ['#A5502A', 11], Na: ['#9C86E6', 11] };
const CZ = { H2: [['H', -5.5, 0], ['H', 5.5, 0]], O2: [['O', -8, 0], ['O', 8, 0]], N2: [['N', -8, 0], ['N', 8, 0]], Cl2: [['Cl', -10, 0], ['Cl', 10, 0]], H2O: [['H', -9, 7], ['H', 9, 7], ['O', 0, 0]], CO2: [['O', -15, 0], ['O', 15, 0], ['C', 0, 0]], NH3: [['H', -10, 6], ['H', 10, 6], ['H', 0, 12], ['N', 0, 0]], HCl: [['H', 13, 0], ['Cl', 0, 0]], CO: [['O', 8, 0], ['C', -7, 0]], O3: [['O', -12, 6], ['O', 12, 6], ['O', 0, -4]], CH4: [['H', -10, -7], ['H', 10, -7], ['H', -10, 8], ['H', 10, 8], ['C', 0, 0]] };
// drobiny w naczyniach: "H2*4 O2*2 / podpis ; H2O*4 / podpis"
R.drobiny = a => {
  const P = a.split(' ; '), S = 128; let b = '';
  P.forEach((p, i) => {
    const [sk, pod] = p.split(' / '), x0 = i * (S + 22) + 4; b += `<rect x="${x0}" y="4" width="${S}" height="${S}" fill="none" stroke="var(--rys)" stroke-width="1.4"/>`;
    const L = sk.split(' ').flatMap(q => { const [n, k] = q.split('*'); return Array(+k || 1).fill(n); }), kolu = L.length > 9 ? 4 : 3, wi = Math.ceil(L.length / kolu); let z = (i + 1) * 7919;
    const los = () => (z = (z * 48271) % 2147483647) / 2147483647, kol2 = L.map((n, k) => [los(), n]).sort((u, v) => u[0] - v[0]).map(u => u[1]);
    kol2.forEach((n, k) => { const cx = x0 + (k % kolu + .5) * S / kolu + (los() - .5) * 8, cy = 4 + (Math.floor(k / kolu) + .5) * S / Math.max(wi, 2) + (los() - .5) * 8, r = los() * 6.28, sk2 = kolu === 4 ? .8 : 1; for (const [s, dx, dy] of CZ[n] || [[n, 0, 0]]) { const [c, ra] = BUD[s]; b += `<circle cx="${(cx + (dx * Math.cos(r) - dy * Math.sin(r)) * sk2).toFixed(1)}" cy="${(cy + (dx * Math.sin(r) + dy * Math.cos(r)) * sk2).toFixed(1)}" r="${ra * sk2}" fill="${c}" stroke="#2b2b30" stroke-width=".8"/>`; } });
    if (pod) b += T(x0 + S / 2, S + 22, wz(pod), 'text-anchor="middle"');
  });
  const uz = [...new Set(P.flatMap(p => p.split(' / ')[0].split(' ').flatMap(q => (CZ[q.split('*')[0]] || [[q.split('*')[0]]]).map(z => z[0]))))]; let x = 4;
  uz.forEach(s => { b += `<circle cx="${x + 8}" cy="${S + 42}" r="6" fill="${BUD[s][0]}" stroke="#2b2b30" stroke-width=".8"/>` + T(x + 18, S + 47, s, 'font-size="13"'); x += 46; });
  return svg(P.length * (S + 22) - 14, S + 54, b, 'Model drobin: ' + a);
};
R.trendy = () => { let b = `<path d="M40 40h30v30h32v0h0v30H40z" fill="none"/>`; b += `<path d="M60 50v110h330V50h-26v22H210v22H112V72H86V50z" fill="none" stroke="var(--rys)" stroke-width="1.5"/><path d="M86 178h270" stroke="var(--s1)" stroke-width="2.4" marker-end="url(#g1)"/><path d="M44 150V64" stroke="var(--s1)" stroke-width="2.4" marker-end="url(#g1)"/><path d="M356 34H86" stroke="var(--s2)" stroke-width="2.4" marker-end="url(#g2)"/><path d="M408 60v92" stroke="var(--s2)" stroke-width="2.4" marker-end="url(#g2)"/><defs><marker id="g1" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0l8 4-8 4z" fill="var(--s1)"/></marker><marker id="g2" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0l8 4-8 4z" fill="var(--s2)"/></marker></defs>` + T(222, 196, 'rośnie elektroujemność i aktywność niemetali', 'text-anchor="middle" font-size="13"') + T(222, 24, 'rośnie promień atomu i aktywność metali', 'text-anchor="middle" font-size="13"') + T(66, 150, 'Fr', 'font-size="13"') + T(340, 66, 'F', 'font-size="13"'); return svg(430, 204, b, 'Trendy w układzie okresowym'); };
R.alotropia = () => { let b = ''; const D = [[60, 20], [28, 58], [92, 58], [60, 78], [60, 118], [14, 100], [106, 100]]; [[0, 3], [1, 3], [2, 3], [3, 4], [1, 5], [2, 6]].forEach(([i, j]) => { b += `<line x1="${D[i][0]}" y1="${D[i][1]}" x2="${D[j][0]}" y2="${D[j][1]}" stroke="var(--rys)" stroke-width="2"/>`; }); D.forEach(([x, y]) => { b += `<circle cx="${x}" cy="${y}" r="8" fill="#3A3D46" stroke="var(--tlo)"/>`; }); for (let w = 0; w < 3; w++) { const y = 28 + w * 40; let p = ''; for (let k = 0; k < 7; k++) { const x = 180 + k * 24, yy = y + (k % 2 ? 10 : 0); p += `${k ? 'L' : 'M'}${x} ${yy}`; } b += `<path d="${p}" fill="none" stroke="var(--rys)" stroke-width="2"/>`; for (let k = 0; k < 7; k++) b += `<circle cx="${180 + k * 24}" cy="${y + (k % 2 ? 10 : 0)}" r="7" fill="#3A3D46" stroke="var(--tlo)"/>`; if (w < 2) for (const k of [1, 3, 5]) b += `<line x1="${180 + k * 24}" x2="${180 + k * 24}" y1="${y + 18}" y2="${y + 42}" stroke="var(--rys2)" stroke-dasharray="3 3"/>`; } b += T(60, 150, 'diament: 4 wiązania', 'text-anchor="middle" font-size="13"') + T(252, 150, 'grafit: warstwy słabo związane', 'text-anchor="middle" font-size="13"'); return svg(350, 158, b, 'Budowa diamentu i grafitu'); };
// widmo masowe: "x=Masa atomowa, u;68;78;1 y=Zawartość, %;0;40;10 | 70:20 72:27*", gwiazdka dopisuje wartość nad kreską
R.widmo = a => {
  const [o, d] = a.split(' | '), m = o.match(/x=(.*?) y=(.*?)$/), x = os(m[1]), y = os(m[2]), W = 380, H = 270, L = 52, B = 44, P = 14, G = 12, X = v => L + (v - x.a) / (x.b - x.a) * (W - L - P), Y = v => H - B - (v - y.a) / (y.b - y.a) * (H - B - G); let b = '';
  for (let v = y.a; v <= y.b + 1e-9; v += y.k / (y.k % 5 ? 2 : 5)) { const gl = Math.abs(v / y.k - Math.round(v / y.k)) < 1e-6; b += `<line y1="${Y(v)}" y2="${Y(v)}" x1="${L}" x2="${W - P}" class="siatka${gl ? '' : ' mala'}"/>` + (gl ? T(L - 6, Y(v) + 4.5, String(Math.round(v * 100) / 100).replace('.', ','), 'text-anchor="end" font-size="13"') : ''); }
  for (let v = x.a; v <= x.b + 1e-9; v += x.k) b += `<line x1="${X(v)}" x2="${X(v)}" y1="${H - B}" y2="${H - B + 4}" stroke="var(--rys)"/>` + T(X(v), H - B + 17, v, 'text-anchor="middle" font-size="13"');
  for (const q of d.trim().split(' ')) { const [u, v] = q.replace('*', '').split(':').map(Number); b += `<rect x="${X(u) - 3}" y="${Y(v)}" width="6" height="${Y(0) - Y(v)}" fill="var(--s3)"/>` + (q.endsWith('*') ? T(X(u), Y(v) - 5, String(v).replace('.', ',') + (y.t.includes('%') ? '%' : ''), 'text-anchor="middle" font-size="13" font-weight="600"') : ''); }
  b += `<path d="M${L} ${G}V${H - B}H${W - P}" fill="none" stroke="var(--rys)" stroke-width="1.4"/>` + T((L + W - P) / 2, H - 6, e(x.t), 'text-anchor="middle" font-size="13"') + T(0, 0, e(y.t), `text-anchor="middle" font-size="13" transform="translate(12 ${(H - B + G) / 2}) rotate(-90)"`);
  return svg(W, H, b, 'Widmo masowe: ' + d, 'wykres', ` data-p="${L} ${G} ${W - P} ${H - B}"`, 440);
};
// koła: ile izotopu zostało, w procentach: "100 50 25 | 0 dni ; 8 dni ; ?" (puste miejsce = bez podpisu)
R.kola = a => {
  const [w, p] = a.split(' | '), V = w.trim().split(' ').map(v => +v.replace(',', '.')), N = (p || '').split(';').map(q => q.trim()), D = V.length < 2 ? 150 : 88; let b = '';
  V.forEach((v, i) => { const cx = i * D + D / 2, k = v / 100 * 2 * Math.PI, r = 34; b += `<circle cx="${cx}" cy="42" r="${r}" fill="none" stroke="var(--rys)" stroke-width="1.6"/>` + (v >= 100 ? `<circle cx="${cx}" cy="42" r="${r}" fill="var(--s3)"/>` : v > 0 ? `<path d="M${cx} 42V${42 - r}A${r} ${r} 0 ${v > 50 ? 1 : 0} 1 ${(cx + r * Math.sin(k)).toFixed(2)} ${(42 - r * Math.cos(k)).toFixed(2)}z" fill="var(--s3)"/>` : '') + T(cx, 98, e(N[i] || ''), 'text-anchor="middle"'); });
  return svg(V.length * D, 106, b, 'Koła: część izotopu, która pozostała: ' + V.map(v => v + '%').join(', '), '', '', V.length * D + 40);
};
// chromatogram z podziałką w cm: "czolo=8 | A:2:zolty ; B:5,2+6:niebieski+zolty"
R.chromat = a => {
  const [o, s] = a.split(' | '), c = +wart(o).czolo, P = s.split(' ; '), j = 24, W = 76 + P.length * 58, y0 = 24 + c * j, x0 = 48, sz = P.length * 58 + 6; let b = `<rect x="${x0}" y="8" width="${sz}" height="${y0 + 26 - 8}" fill="none" stroke="var(--rys)" stroke-width="1.6"/>`;
  for (let v = 0; v <= c; v += .5) { const y = y0 - v * j, d = v % 1 ? 5 : 9; b += `<line x1="${x0 - d}" x2="${x0}" y1="${y}" y2="${y}" stroke="var(--rys2)"/>` + (v % 1 ? '' : T(x0 - 13, y + 4.5, v, 'text-anchor="end" font-size="12.5"')); }
  b += `<path d="M${x0} ${y0}h${sz}" stroke="var(--rys)" stroke-width="1.2"/><path d="M${x0} ${y0 - c * j}h${sz}" stroke="var(--s1)" stroke-width="1.6" stroke-dasharray="5 4"/>`;
  P.forEach((q, i) => { const [n, d, k] = q.split(':'), x = x0 + 32 + i * 58, K2 = k.split('+'); d.split('+').forEach((v, r) => { b += `<ellipse cx="${x}" cy="${(y0 - parseFloat(v.replace(',', '.')) * j).toFixed(1)}" rx="10" ry="6.500" fill="${kol(K2[r] || K2[0])}" stroke="var(--rys)" stroke-width=".7"/>`; }); b += `<circle cx="${x}" cy="${y0}" r="2" fill="var(--rys)"/>` + T(x, y0 + 18, wz(n), 'text-anchor="middle" font-weight="600"'); });
  b += T(x0 + sz + 6, y0 - c * j + 4.5, 'czoło', 'font-size="12.5"') + T(x0 + sz + 6, y0 + 4.5, 'start', 'font-size="12.5"') + T(4, 18, 'cm', 'font-size="12.5"');
  return svg(W + 36, y0 + 34, b, 'Chromatogram: ' + s);
};
// barwy płomienia: "Li Na K"
const PLO = { Li: ['#C2183C', 'karminowy'], Na: ['#F6B80F', 'żółty'], K: ['#9A5BC9', 'fioletowy'], Ca: ['#DE5A2B', 'ceglasto-;czerwony'], Sr: ['#DB2147', 'karminowy'], Ba: ['#A9C936', 'żółtozielony'], Cu: ['#2BA36F', 'zielony'] };
R.plomienie = a => {
  const N = a.trim().split(' '), kolu = Math.min(4, N.length), D = 88; let b = '';
  N.forEach((n, i) => { const x = (i % kolu) * D + 44, y = Math.floor(i / kolu) * 138, [k, t] = PLO[n]; b += `<path d="M${x} ${y + 6}c-16 26-15 46-9 58q9 9 18 0c6-12 7-32-9-58z" fill="${k}"/><path d="M${x} ${y + 38}c-6 11-5 20 0 27 5-7 6-16 0-27z" fill="#fff" fill-opacity=".45"/><rect x="${x - 7}" y="${y + 70}" width="14" height="22" fill="var(--rys2)"/>` + T(x, y + 108, n, 'text-anchor="middle" font-weight="600"') + t.split(';').map((l, q) => T(x, y + 122 + q * 13, l, 'text-anchor="middle" font-size="12.5"')).join(''); });
  return svg(kolu * D, Math.ceil(N.length / kolu) * 138 + 4, b, 'Barwy płomienia: ' + N.map(n => `${n} ${PLO[n][1].replace(';', '')}`).join(', '));
};
// porównanie promieni w pm: "Na 186 ; Na^+ 102"
R.promienie = a => {
  const P = a.split(' ; ').map(q => q.split(' ')), mx = Math.max(...P.map(p => +p[1])), R0 = 38; let x = 6, b = '';
  for (const [n, r] of P) { const q = +r / mx * R0, sz = Math.max(2 * q, 46), an = /-/.test(n), ka = /\+/.test(n); b += `<circle cx="${x + sz / 2}" cy="${46}" r="${q.toFixed(1)}" fill="${ka ? '#F0B64A' : an ? '#7FC6A0' : '#C9B8E8'}" stroke="var(--rys)" stroke-width="1.2"/>` + T(x + sz / 2, 102, wz(n), 'text-anchor="middle" font-weight="600"') + T(x + sz / 2, 118, r + ' pm', 'text-anchor="middle" font-size="12.5"'); x += sz + 14; }
  return svg(Math.round(x - 8), 124, b, 'Promienie: ' + a);
};
// piktogramy zagrożeń: "plomien / łatwopalne ; czaszka / toksyczne"
const C0 = '#1B1B1F', PIKT = {
  bomba: `<circle cx="38" cy="54" r="8.500" fill="${C0}"/><path d="M33 44l-7-9 4 1 0-8 5 7 5-10 1 11 9-5-6 9 11-1-10 5 8 7-10-3z" fill="${C0}"/><path d="M58 30l5-3-1 5zM62 42l6 0-4 4zM52 24l2-5 3 4zM60 58l5 3-6 1z" fill="${C0}"/>`,
  plomien: `<path d="M43 22c3 8-10 13-10 24 0 4 2 7 4 9-1-5 1-8 4-10 0 4 2 5 4 8 2 3 1 5 0 7 6-2 10-7 9-14-1-5-4-7-4-12-2 1-3 3-3 6-3-5 0-11-4-18z" fill="${C0}"/><path d="M30 63h26" stroke="${C0}" stroke-width="3.200"/>`,
  utleniacz: `<path d="M43 18c2 6-8 10-8 18 0 3 1 5 3 7 0-4 1-6 3-7 0 3 2 4 3 6 5-1 7-5 7-10-1-4-3-5-3-9-2 1-2 2-3 5-2-4 1-6-2-10z" fill="${C0}"/><circle cx="43" cy="54" r="10" fill="none" stroke="${C0}" stroke-width="4"/><path d="M30 67h26" stroke="${C0}" stroke-width="3"/>`,
  butla: `<g transform="rotate(-24 43 43)"><rect x="24" y="37" width="32" height="13" rx="5" fill="${C0}"/><rect x="56" y="40.500" width="5" height="6" fill="${C0}"/><rect x="61" y="38.500" width="3" height="10" fill="${C0}"/></g>`,
  zracy: `<g fill="none" stroke="${C0}" stroke-width="2"><path d="M22 34l14-6 2 5-14 6zM64 34l-14-6-2 5 14 6z"/></g><path d="M36 37l-2 6M34 45l-1 4M52 37l1 6M53 45l1 4" stroke="${C0}" stroke-width="2"/><path d="M22 55h7l3-3 3 4 4-1v6H22z" fill="${C0}"/><path d="M46 60c3-3 7-4 10-4l-2-4 4 3 3-4-1 5 6 1v3z" fill="${C0}"/><path d="M22 64h17M46 64h20" stroke="${C0}" stroke-width="2"/>`,
  czaszka: `<path d="M43 20c-10 0-15 7-15 14 0 5 2 8 6 10v6h18v-6c4-2 6-5 6-10 0-7-5-14-15-14z" fill="${C0}"/><circle cx="37" cy="35" r="3.800" fill="#fff"/><circle cx="49" cy="35" r="3.800" fill="#fff"/><path d="M43 40l-2.500 4h5z" fill="#fff"/><path d="M39 46v4M43 46v4M47 46v4" stroke="#fff" stroke-width="1.500"/><path d="M27 53l32 13M59 53L27 66" stroke="${C0}" stroke-width="4.200" stroke-linecap="round"/>`,
  wykrzyknik: `<path d="M38 20h10l-2.500 30h-5z" fill="${C0}"/><circle cx="43" cy="59" r="5" fill="${C0}"/>`,
  zdrowie: `<circle cx="43" cy="26" r="7" fill="${C0}"/><path d="M26 66c0-16 3-28 17-31 14 3 17 15 17 31z" fill="${C0}"/><path d="M43 39l2.800 7 7-3-3 7 7 2.800-7 2.800 3 7-7-3-2.800 6-2.800-6-7 3 3-7-7-2.800 7-2.800-3-7 7 3z" fill="#fff"/>`,
  srodowisko: `<path d="M22 60h42" stroke="${C0}" stroke-width="2.400"/><path d="M34 60V32M34 44l-7-7M34 40l8-8M34 50l9-7M34 34l-4-7M27 37l-5 0M42 32l0-6" stroke="${C0}" stroke-width="2.600" fill="none"/><path d="M42 56c6-6 13-6 18-2l5-4v11l-5-4c-5 4-12 4-18-1z" fill="${C0}"/><circle cx="47.500" cy="55.200" r="1.200" fill="#fff"/>`,
};
R.pikt = a => {
  const P = a.split(' ; ').map(q => q.split(' / ')), kolu = P.length === 4 ? 2 : Math.min(3, P.length), D = 122, Hw = P.some(p => p[1]) ? 126 : 96; let b = '';
  P.forEach(([k, t], i) => { const w = Math.floor(i / kolu), wW = Math.min(kolu, P.length - w * kolu), x = (i % kolu) * D + (kolu - wW) * D / 2 + (D - 86) / 2, y = w * Hw; b += `<g transform="translate(${x} ${y})"><path d="M43 4l39 39-39 39L4 43z" fill="#fff" stroke="#D1202B" stroke-width="5" stroke-linejoin="round"/>${PIKT[k]}</g>` + linie(t || '', 17).map((l, q) => T(x + 43, y + 100 + q * 14, e(l), 'text-anchor="middle" font-size="13"')).join(''); });
  return svg(kolu * D, Math.ceil(P.length / kolu) * Hw + (Hw > 100 ? 0 : 2), b, 'Piktogramy' + (P.every(p => p[1] && p[1].length > 1) ? ': ' + P.map(p => p[1]).join(', ') : ''));
};
const ZL = (x, y, w, h, c, poz) => `${c ? `<path d="M${x + 2} ${y + h - poz}h${w - 4}v${poz - 6}q0 4-4 4h-${w - 12}q-4 0-4-4z" fill="${kol(c)}"/>` : ''}<path d="M${x - 4} ${y}h4v${h - 6}q0 6 6 6h${w - 12}q6 0 6-6v-${h - 6}h4" fill="none" stroke="var(--rys)" stroke-width="1.8"/>`;
const AP = {
  gestosc: () => { let b = ''; [[20, 40, 0], [150, 58, 1]].forEach(([x, poz, k]) => { b += `<rect x="${x + 2}" y="${150 - poz - 30}" width="40" height="${poz + 28}" fill="${K.bezb}"/><path d="M${x} 20v130h44V20M${x - 6} 150h56" fill="none" stroke="var(--rys)" stroke-width="1.8"/>`; for (let i = 0; i < 10; i++) b += `<line x1="${x}" x2="${x + (i % 5 ? 8 : 14)}" y1="${140 - i * 11}" y2="${140 - i * 11}" stroke="var(--rys2)"/>`; if (k) b += `<circle cx="${x + 24}" cy="136" r="11" fill="${K.szary}" stroke="var(--rys)"/><line x1="${x + 24}" x2="${x + 24}" y1="8" y2="125" stroke="var(--rys2)"/>`; b += T(x + 54, 150 - poz - 26, k ? 'V₂' : 'V₁'); }); return [240, 176, b + T(42, 172, 'woda', 'text-anchor="middle"') + T(172, 172, 'woda i ciało', 'text-anchor="middle"')]; },
  saczenie: () => [262, 176, `<path d="M60 20h72l-30 38v26h-12V58z" fill="none" stroke="var(--rys)" stroke-width="1.8"/><path d="M68 24h56l-22 28h-12z" fill="${K.bezb}"/><path d="M82 42h28l-8 10h-12z" fill="${K.brunat}"/><path d="M96 86v26" stroke="#6FB3E0" stroke-width="2.4" stroke-dasharray="4 5"/>` + ZL(62, 112, 68, 46, 'bezb', 24) + T(142, 34, 'lejek z sączkiem') + T(120, 54, 'osad') + T(142, 146, 'przesącz')],
  destylacja: () => [380, 176, `<circle cx="70" cy="104" r="32" fill="none" stroke="var(--rys)" stroke-width="1.8"/><path d="M41 108a30 30 0 0 0 58 0z" fill="${K.blekit}"/><path d="M63 73V34h14v39M77 46l40 10" fill="none" stroke="var(--rys)" stroke-width="1.8"/><path d="M70 142c-8 9-6 16 0 19 6-3 8-10 0-19z" fill="#F08A24"/><g transform="rotate(16 200 84)"><rect x="118" y="66" width="150" height="26" rx="6" fill="${K.bezb}" stroke="var(--rys)" stroke-width="1.6"/><path d="M104 75h176M104 83h176" stroke="var(--rys)" stroke-width="1.4"/></g><path d="M286 112v14" stroke="#6FB3E0" stroke-width="2.4" stroke-dasharray="3 4"/>` + ZL(264, 126, 46, 38, 'bezb', 14) + `<line x1="70" x2="70" y1="12" y2="58" stroke="var(--malina)" stroke-width="2.4"/>` + T(82, 22, 'termometr') + T(196, 52, 'chłodnica', 'text-anchor="middle"') + T(318, 150, 'destylat') + T(108, 124, 'kolba')],
  rozdzielacz: () => [230, 176, `<path d="M84 14h20v14c26 14 30 50-6 84v8h-8v-8c-36-34-32-70-6-84z" fill="none" stroke="var(--rys)" stroke-width="1.8"/><path d="M66 58h56c2 8 0 14-3 20H69c-3-6-5-12-3-20z" fill="${K.zolty}"/><path d="M69 79h50c-4 12-12 22-21 31h-8c-9-9-17-19-21-31z" fill="${K.bezb}"/><rect x="82" y="113" width="24" height="6" fill="var(--rys)"/><path d="M94 122v10" stroke="#6FB3E0" stroke-width="2.4" stroke-dasharray="3 4"/>` + ZL(68, 134, 52, 34, 'bezb', 14) + T(134, 70, 'olej') + T(134, 98, 'woda') + T(134, 122, 'kran')],
  elektroliza: () => [250, 190, `<path d="M60 20v110q0 14 14 14h72q14 0 14-14V20h-30v90h-40V20z" fill="${K.bezb}" stroke="var(--rys)" stroke-width="1.8"/><rect x="61" y="21" width="28" height="60" fill="var(--tlo)"/><rect x="131" y="21" width="28" height="30" fill="var(--tlo)"/><path d="M75 100v56M145 100v56" stroke="var(--rys)" stroke-width="2.6"/><path d="M75 156v18h22M145 156v18h-22" fill="none" stroke="var(--rys)" stroke-width="1.4"/>` + T(75, 52, 'H₂', 'text-anchor="middle"') + T(145, 40, 'O₂', 'text-anchor="middle"') + T(110, 179, '−  +', 'text-anchor="middle" font-weight="600"') + T(172, 44, '1 objętość') + T(4, 60, '2 obj.') + T(172, 120, 'woda z dod.') + T(172, 136, 'elektrolitu')],
  nadwoda: () => [290, 168, `<rect x="110" y="96" width="150" height="54" fill="${K.bezb}"/><path d="M110 70v80h150V70" fill="none" stroke="var(--rys)" stroke-width="1.8"/><path d="M180 26a17 17 0 0 1 34 0v92h-34z" fill="var(--tlo)" stroke="var(--rys)" stroke-width="1.8"/><rect x="181" y="76" width="32" height="41" fill="${K.bezb}"/><path d="M20 40l34-10M54 30h44v98h96v-16" fill="none" stroke="var(--rys)" stroke-width="3.2"/><circle cx="195" cy="98" r="3.4" fill="#fff" stroke="var(--rys)"/><circle cx="199" cy="84" r="4" fill="#fff" stroke="var(--rys)"/>` + T(197, 52, 'gaz', 'text-anchor="middle"') + T(4, 60, 'z reakcji') + T(222, 30, 'probówka') + T(240, 164, 'woda', 'text-anchor="middle"')],
  mgpara: () => [270, 178, `<path d="M96 16h28v40l44 86q6 14-10 14H62q-16 0-10-14l44-86z" fill="none" stroke="var(--rys)" stroke-width="1.8"/><path d="M66 118h88l14 26q4 10-8 10H60q-12 0-8-10z" fill="${K.bezb}"/><path d="M112 4v58" stroke="var(--rys)" stroke-width="2"/><circle cx="112" cy="72" r="15" fill="#FFF3B0"/><circle cx="112" cy="72" r="8" fill="#fff" stroke="#F2CF2E" stroke-width="2"/><path d="M84 112q4-8 0-16M100 112q4-8 0-16M128 112q4-8 0-16M144 112q4-8 0-16" fill="none" stroke="#7FB6DC" stroke-width="2"/><path d="M110 160c-8 6-6 12 0 14 6-2 8-8 0-14z" fill="#F08A24"/>` + T(134, 76, 'płonący magnez') + T(156, 108, 'para wodna') + T(176, 140, 'wrząca woda')],
  waga: () => [330, 150, `<path d="M20 112h130v26H20zM180 112h130v26H180z" fill="none" stroke="var(--rys)" stroke-width="1.8"/><path d="M70 40h30v22l18 42q2 6-6 6H58q-8 0-6-6l18-42z" fill="none" stroke="var(--rys)" stroke-width="1.6"/><path d="M58 88h54l7 17q1 4-5 4H56q-6 0-5-4z" fill="${K.bezb}"/><rect x="66" y="32" width="38" height="9" fill="var(--malina)"/><path d="M230 40h30v22l18 42q2 6-6 6h-54q-8 0-6-6l18-42z" fill="none" stroke="var(--rys)" stroke-width="1.6"/><path d="M218 88h54l7 17q1 4-5 4h-58q-6 0-5-4z" fill="${K.bezb}"/><path d="M238 34q6-8 0-16M252 34q6-8 0-16" fill="none" stroke="var(--rys2)" stroke-width="2"/>` + T(85, 130, 'masa stała', 'text-anchor="middle"') + T(245, 130, 'masa maleje', 'text-anchor="middle"') + T(85, 22, 'zamknięte', 'text-anchor="middle"') + T(264, 26, 'gaz ucieka')],
  kontrakcja: () => { let b = ''; const du = [[24, 116], [50, 120], [76, 116], [36, 94], [64, 96], [24, 74], [50, 72], [78, 78]]; du.forEach(([x, y]) => { b += `<circle cx="${x}" cy="${y}" r="13" fill="#F0B64A" stroke="var(--rys)"/>`; }); for (let i = 0; i < 21; i++) b += `<circle cx="${132 + (i % 7) * 11}" cy="${122 - Math.floor(i / 7) * 11}" r="4.6" fill="#4A9BDB" stroke="var(--rys)" stroke-width=".7"/>`; du.forEach(([x, y]) => { b += `<circle cx="${x + 226}" cy="${y}" r="13" fill="#F0B64A" stroke="var(--rys)"/>`; }); [[263, 106], [276, 104], [289, 104], [263, 128], [289, 130], [303, 98], [250, 104], [262, 82], [276, 86], [290, 84], [300, 130], [238, 128], [250, 84]].forEach(([x, y]) => { b += `<circle cx="${x}" cy="${y}" r="4.6" fill="#4A9BDB" stroke="var(--rys)" stroke-width=".7"/>`; }); [[8, 88], [122, 88], [234, 88]].forEach(([x, w]) => { b += `<path d="M${x} 50v84h${w}V50" fill="none" stroke="var(--rys)" stroke-width="1.8"/>`; }); return [334, 160, b + T(105, 98, '+', 'font-size="18"') + T(212, 96, '→', 'font-size="14"') + T(52, 154, 'alkohol', 'text-anchor="middle"') + T(166, 154, 'woda', 'text-anchor="middle"') + T(278, 154, 'mieszanina', 'text-anchor="middle"')]; },
  wata: () => { const pr = (x, poz, k) => `<path d="M${x + 14} 34v78h32V34a16 16 0 0 0-32 0z" fill="var(--tlo)" stroke="none"/><rect x="${x - 6}" y="96" width="72" height="44" fill="${K.bezb}"/><path d="M${x + 15} 118V34a15 15 0 0 1 30 0v84z" fill="var(--tlo)"/><rect x="${x + 15}" y="${118 - poz}" width="30" height="${poz}" fill="${K.bezb}"/><path d="M${x + 14} 118V34a16 16 0 0 1 32 0v84" fill="none" stroke="var(--rys)" stroke-width="1.8"/><path d="M${x - 10} 70h4v66q0 6 6 6h60q6 0 6-6V70h4" fill="none" stroke="var(--rys)" stroke-width="1.8"/><path d="M${x + 20} 34q4-12 9-2t-2 10-5-6 10-6 8 10-9 6-10-5 6-13 12 4-4 12-12-3" fill="none" stroke="${k}" stroke-width="2.2"/>`; return [330, 168, pr(24, 5, K.szary) + pr(226, 24, K.rdzawy) + T(110, 40, 'wata') + T(110, 56, 'żelazna') + T(162, 100, '→', 'text-anchor="middle" font-size="20"') + T(54, 162, 'na początku', 'text-anchor="middle"') + T(256, 162, 'po kilku dniach', 'text-anchor="middle"')]; },
  wodorowe: () => { const cz = (x, y, k) => { const c = Math.cos(k), s2 = Math.sin(k), o = (a, d) => [x + d * Math.cos(k + a), y + d * Math.sin(k + a)], [h1, h2] = [o(.91, 19), o(-.91, 19)]; return [`<circle cx="${h1[0].toFixed(1)}" cy="${h1[1].toFixed(1)}" r="8" fill="#F4F6F9" stroke="#2b2b30"/><circle cx="${h2[0].toFixed(1)}" cy="${h2[1].toFixed(1)}" r="8" fill="#F4F6F9" stroke="#2b2b30"/><circle cx="${x}" cy="${y}" r="13" fill="#D8352A" stroke="#2b2b30"/>`, h1, h2]; }; const [a, a1, a2] = cz(60, 78, 0), [b1, c1] = cz(140, 36, .5), [d, d1] = cz(140, 122, -.6), [f, f1, f2] = cz(226, 84, 3.6), w = (p, q) => `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0]}" y2="${q[1]}" stroke="var(--malina)" stroke-width="2.200" stroke-dasharray="3 4"/>`; return [330, 160, w(a1, [140, 122]) + w(a2, [140, 36]) + w(c1, [226, 84]) + a + b1 + d + f + T(250, 40, 'wiązanie', 'font-size="13"') + T(250, 56, 'wodorowe', 'font-size="13"') + `<path d="M248 46l-46 14" stroke="var(--rys2)"/>` + T(18, 118, 'cząsteczka', 'font-size="13"') + T(18, 134, 'wody', 'font-size="13"')]; },
  zanurzenie: () => [348, 132, [[10, .1, '#D9B77A', '0,1'], [126, .5, '#C98F52', '0,5'], [242, .9, '#8D6A4A', '0,9']].map(([x, f, k, t]) => ZL(x, 14, 96, 86, 'bezb', 54) + `<rect x="${x + 24}" y="${(46 - 34 * (1 - f)).toFixed(1)}" width="48" height="34" fill="${k}" stroke="var(--rys)" fill-opacity=".9"/><path d="M${x + 2} 46h92" stroke="#6FB3E0" stroke-width="1.6"/>` + T(x + 48, 122, t + ' g/cm³', 'text-anchor="middle"')).join('')],
  mieszanie: () => [360, 120, ZL(20, 24, 70, 64, 'blekit', 30) + ZL(140, 24, 70, 64, 'niebieski', 24) + ZL(262, 14, 84, 76, 'blekit', 52) + T(115, 66, '+', 'text-anchor="middle" font-size="20"') + T(236, 66, '→', 'text-anchor="middle" font-size="18"') + T(55, 108, 'roztwór 1', 'text-anchor="middle"') + T(175, 108, 'roztwór 2', 'text-anchor="middle"') + T(304, 108, 'suma mas', 'text-anchor="middle"')],
};
R.aparat = a => { const [w, h, b] = AP[a.trim()](); return svg(w, h, b, 'Schemat: ' + a); };
export function rys(nazwa, arg) { if (!R[nazwa]) throw new Error('nieznany rysunek: ' + nazwa); return R[nazwa](arg || ''); }
