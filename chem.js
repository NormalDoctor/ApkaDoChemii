// Zapis, parsowanie i sprawdzanie wzorów oraz równań reakcji.
// Znacznik ładunku: SO4^2-   nuklid: ^14_6C   strzałka: -> lub ->[warunek]
import { WG_SYMBOLU, MASY, MASY0 } from './uklad.js';

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const MINUS = '−';

function fmtSpecies(s) {
  let out = '', i = 0, prev = '';
  while (i < s.length) {
    const r = s.slice(i);
    let m;
    if ((m = r.match(/^\^(\d+)_(-?\d+)\s?([A-Z][a-z]?|e|n|p|X|Y|Z)/))) {
      out += `<span class="nuk"><span class="nuk-i"><span>${m[1]}</span><span>${m[2].replace('-', MINUS)}</span></span>${m[3]}</span>`;
      prev = 'a';
    } else if ((m = r.match(/^\^(\d*[+\-−])/))) {
      out += `<sup>${m[1].replace('-', MINUS)}</sup>`; prev = '^';
    } else if ((m = r.match(/^\^(\d+)/))) {
      out += `<sup>${m[1]}</sup>`; prev = '^';
    } else if ((m = r.match(/^_([a-z])/))) {
      out += `<sub><i>${m[1]}</i></sub>`; prev = 'a';
    } else if ((m = r.match(/^\d+/))) {
      if (/[A-Za-z)\]]/.test(prev)) out += `<sub>${m[0]}</sub>`;
      else out += m[0];
      prev = '0';
    } else if ((m = r.match(/^·/))) {
      out += '\u2009·\u2009'; prev = '·';
    } else if (/^[xn](?=[A-Z])/.test(r) && !/[A-Z]/.test(prev)) {
      out += `<i>${r[0]}</i>\u2009`; m = [r[0]]; prev = '·';
    } else { m = [r[0]]; out += esc(r[0]); prev = r[0]; }
    i += m[0].length;
  }
  return out;
}

export function fmt(src) {
  const s = src.replace(/^!/, '').trim();
  const parts = s.split(/(\s*->\[[^\]]*\]\s*|\s*->\s*|\s*<=>\s*|\s+\+\s+)/);
  const html = parts.map((p, k) => {
    if (k % 2 === 0) return p ? `<span class="nb">${fmtSpecies(p)}</span>` : '';
    const c = p.match(/->\[([^\]]*)\]/);
    if (c) return ` <span class="strz war"><small>${c[1].split(' ').map(t => /^[A-Z][A-Za-z()]*\d/.test(t) ? fmtSpecies(t) : esc(t)).join(' ')}</small><i></i></span> `;
    if (p.includes('->')) return ' <span class="strz">→</span> ';
    if (p.includes('<=>')) return ' <span class="strz">⇄</span> ';
    return ' + ';
  }).join('');
  return `<span class="chem">${html}</span>`;
}

// --- parsowanie ---
export function parseFormula(str) {
  let s = str.replace(/\s+/g, '').replace(/[↑↓]/g, '').replace(/−/g, '-');
  let q = 0;
  const m = s.match(/\^(\d*)([+-])$/);
  if (m) { q = (m[1] ? +m[1] : 1) * (m[2] === '+' ? 1 : -1); s = s.slice(0, m.index); }
  const atoms = {};
  if (s === 'e') return { atoms, q: q || -1 };
  if (!s) throw new Error('pusty wzór');
  const add = (body, k) => {
    let i = 0;
    while (i < body.length) {
      const c = body[i];
      if (c === '(' || c === '[') {
        const zam = c === '(' ? ')' : ']';
        let d = 1, j = i + 1;
        for (; j < body.length && d; j++) { if (body[j] === c) d++; else if (body[j] === zam) d--; }
        if (d) throw new Error('brakuje nawiasu');
        const n = body.slice(j).match(/^\d+/);
        add(body.slice(i + 1, j - 1), k * (n ? +n[0] : 1));
        i = j + (n ? n[0].length : 0);
      } else {
        const e = body.slice(i).match(/^([A-Z][a-z]?)(\d*)/);
        if (!e) throw new Error(`nie rozumiem znaku „${body[i]}”`);
        let sym = e[1], num = e[2], len = e[0].length;
        if (!WG_SYMBOLU[sym]) {
          if (sym.length === 2 && WG_SYMBOLU[sym[0]]) throw new Error(`nie ma pierwiastka „${sym}”`);
          throw new Error(`nie ma pierwiastka „${sym}”`);
        }
        atoms[sym] = (atoms[sym] || 0) + k * (num ? +num : 1);
        i += len;
      }
    }
  };
  for (const cz of s.split('·')) {
    const mm = cz.match(/^(\d+)(.+)$/);
    add(mm ? mm[2] : cz, mm ? +mm[1] : 1);
  }
  return { atoms, q };
}

export function M(f, tab = MASY) {
  const { atoms } = parseFormula(f);
  return Object.entries(atoms).reduce((a, [s, n]) => a + n * tab[s], 0);
}
export const M0 = f => M(f, MASY0);

const ZNANE = ['NH4^+', 'H3O^+', 'NO3^-', 'NO2^-', 'OH^-', 'HCO3^-', 'HSO3^-', 'HSO4^-', 'HS^-', 'H2PO4^-', 'HPO4^2-', 'PO4^3-', 'SO4^2-', 'SO3^2-', 'CO3^2-', 'SiO3^2-', 'S^2-', 'CH3COO^-', 'MnO4^-'];
const ZNANE_MAPA = Object.fromEntries(ZNANE.map(z => [z.replace('^', ''), z]));

const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export function normalizuj(src, oczekiwane = []) {
  let s = src.replace(/[₀-₉]/g, c => SUB.indexOf(c));
  s = s.replace(/[⁰¹²³⁴-⁹]*[⁺⁻]/g, t => '^' + [...t].map(c => c === '⁺' ? '+' : c === '⁻' ? '-' : SUP.indexOf(c)).join(''));
  s = s.replace(/[−–]/g, '-').replace(/[⟶→⇒⇄⇌]/g, ' -> ').replace(/<=>|<->|=>|=/g, '->').replace(/[*•∙]/g, '·').replace(/[↑↓]/g, '');
  s = s.replace(/([A-Za-z0-9)\]])-->/g, '$1- ->').replace(/-->/g, '->');
  s = s.replace(/([A-Za-z0-9)\]])\s+(\d[+-])(?=\s*(?:\+|->|$))/g, '$1^$2'); // „SO4 2-” to jon, ale „N 2+ 3H2” to azot i wodór
  s = s.replace(/\s+\+(?=\s*\+)/g, '+').replace(/([A-Za-z0-9)\]])\s+-(?!>)/g, '$1-'); // „Ag + + Cl -” to też jony
  s = s.replace(/\((s|c|g|aq|stały|gaz)\)/g, '');
  return s.trim();
}

const wSub = s => s.replace(/\d/g, c => SUB[c]), zSub = s => s.replace(/[₀-₉]/g, c => SUB.indexOf(c)), zSup = s => s.replace(/[⁰¹²³⁴-⁹]/g, c => SUP.indexOf(c)), wSup = s => s.replace(/\d/g, c => SUP[c]).replace('+', '⁺').replace(/[-−]/, '⁻');
// Zapis widoczny w polu: indeksy, ładunki i strzałka jako znaki Unicode. Zmienia tylko to, co jest już jednoznaczne, więc działa też w trakcie pisania.
// Cyfra przy symbolu jest zawsze indeksem na dole: także po spacji („N 2 + …”), wpisana jako ² z klawiatury telefonu i dopisana za ładunkiem.
export function ladnie(src) {
  return src.replace(/\s*\n\s*/g, ' ').replace(/[*•∙]/g, '·').replace(/<=>|<->/g, '⇄').replace(/([A-Za-z)\]])-->/g, '$1⁻→').replace(/([\d₀-₉])-->/g, '$1-→').replace(/⁻>/g, '→').replace(/[-−–]{1,2}>|=>|⟶|⇒/g, '→')
    .replace(/\^(\d*[+\-−])/g, (_, t) => wSup(t))
    .replace(/[⁰¹²³⁴-⁹]+(?![⁰¹²³⁴-⁹]*[⁺⁻])/g, t => zSup(t))
    .replace(/([A-Za-z)\]])( +)([\d₀-₉]+)(?=(\s*)([+→⇄=]|$))/g, (_, a, sp, d, od, po) => a + d + (po && !od ? sp : ''))
    .replace(/(^|[^A-Za-z)\]₀-₉])([₀-₉]+)/g, (_, a, d) => a + zSub(d))
    .replace(/([A-Za-z)\]₀-₉])(\d+)/g, (_, a, d) => a + wSub(d))
    .replace(/([A-Z][a-z]?|[)\]₀-₉])([⁰¹²³⁴-⁹]*[⁺⁻])([\d₀-₉]+)/g, (_, a, q, d) => a + wSub(d) + q)
    .replace(/([A-Za-z)\]₀-₉])\.(?=\d*[A-Z(])/g, '$1·');
}
// „20 cm3” w zwykłym tekście
export const szescienne = s => s.replace(/(^|[\s\d])([cd]?m)\^?3(?![\d\w])/g, '$1$2³');
// Po wyjściu z pola: dokładnie to, co zrozumie sprawdzanie, np. „Ba2+ + SO42-” jako jony.
export function porzadek(t, rownanie = true) {
  if (!t.trim()) return '';
  try {
    const e = parseEquation(rownanie ? t : `${t} -> ${t}`), st = x => x.map(g => (g.n > 1 ? g.n : '') + g.k).join(' + ');
    return ladnie(rownanie ? `${st(e.L)} -> ${st(e.P)}` : st(e.L));
  } catch { return ladnie(t.trim()); }
}

function rozbijStrone(str, oczek) {
  const out = []; let cur = '';
  const s = str.trim();
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '+') {
      const reszta = s.slice(i + 1);
      const nast = reszta.trimStart()[0];
      const poDaszku = /\^\d*$/.test(cur);
      const klei = cur && !/\s$/.test(cur);
      if (poDaszku || nast === undefined || nast === '+' ) { cur += c; continue; }
      if (klei && /^\s*\+/.test(reszta)) { cur += c; continue; }
      out.push(cur); cur = '';
    } else cur += c;
  }
  out.push(cur);
  return out.map(t => t.trim()).filter(Boolean).map(t => gatunek(t, oczek));
}

function gatunek(t, oczek) {
  let s = t.replace(/\s+/g, '');
  const m = s.match(/^(\d+)(?=[A-Z([e])/);
  let n = 1;
  if (m) { n = +m[1]; s = s.slice(m[0].length); }
  if (!s.includes('^') && /[+-]$/.test(s)) {
    const znak = s.slice(-1), rdzen = s.slice(0, -1);
    const war = [];
    const d = rdzen.match(/^(.*?)(\d)$/);
    if (d) war.push(`${d[1]}^${d[2]}${znak}`);
    war.push(`${rdzen}^${znak}`);
    s = war.find(w => oczek.has(w)) || ZNANE_MAPA[s] || (d && /[a-zA-Z\])]$/.test(d[1]) && !/\d$/.test(d[1]) ? war[0] : d ? war[0] : war[war.length - 1]);
  }
  s = s.replace(/\^1([+-])$/, '^$1');
  return { n, k: s, ...parseFormula(s) };
}

export function parseEquation(src, oczekiwane = new Set()) {
  const s = normalizuj(src.replace(/->\[[^\]]*\]/g, '->'));
  const strony = s.split(/\s*->\s*/);
  if (strony.length !== 2 || !strony[0] || !strony[1]) throw new Error('równanie musi mieć lewą i prawą stronę oddzielone strzałką');
  return { L: rozbijStrone(strony[0], oczekiwane), P: rozbijStrone(strony[1], oczekiwane) };
}

const suma = strona => {
  const a = {}; let q = 0;
  for (const g of strona) { for (const [s, n] of Object.entries(g.atoms)) a[s] = (a[s] || 0) + n * g.n; q += g.q * g.n; }
  return { a, q };
};
export function bilans(eq) {
  const l = suma(eq.L), p = suma(eq.P);
  const roz = [...new Set([...Object.keys(l.a), ...Object.keys(p.a)])].filter(s => (l.a[s] || 0) !== (p.a[s] || 0)).map(s => ({ s, l: l.a[s] || 0, p: p.a[s] || 0 }));
  return { ok: !roz.length && l.q === p.q, roz, ql: l.q, qp: p.q };
}
export function bilansJadrowy(src) { // ^226_88Ra -> ^222_86Rn + ^4_2He
  const s = src.split('->').map(st => [...st.matchAll(/(\d*)\s*\^(\d+)_(-?\d+)/g)].reduce((x, m) => [x[0] + (+m[1] || 1) * +m[2], x[1] + (+m[1] || 1) * +m[3]], [0, 0]));
  return s.length === 2 && s[0][0] === s[1][0] && s[0][1] === s[1][1];
}

const mapa = strona => { const m = {}; for (const g of strona) m[g.k] = (m[g.k] || 0) + g.n; return m; };
// „HCl + H₂O → H₃O⁺ + Cl⁻” znaczy to samo co „HCl → H⁺ + Cl⁻”: H₃O⁺ rozpisuje na H⁺ i wodę, a wodę powtórzoną po obu stronach skreśla
function bezH3O(l, p) {
  const [L, P] = [l, p].map(m => { const { 'H3O^+': n = 0, ...r } = m; if (n) { r['H^+'] = (r['H^+'] || 0) + n; r.H2O = (r.H2O || 0) + n; } return r; });
  const w = Math.min(L.H2O || 0, P.H2O || 0); if (w) for (const m of [L, P]) if (!(m.H2O -= w)) delete m.H2O;
  return [L, P];
}
const ladunek = q => q === 0 ? '0' : `${Math.abs(q)}${q > 0 ? '+' : MINUS}`;

// Porównuje wpisane równanie z wzorcem (lub kilkoma dopuszczalnymi).
export function sprawdzRownanie(wpis, wzorce) {
  const oczek = new Set();
  const W = wzorce.map(w => parseEquation(w));
  W.forEach(e => [...e.L, ...e.P].forEach(g => oczek.add(g.k)));
  let u;
  try { u = parseEquation(wpis, oczek); } catch (e) { return { ok: false, msg: `Nie mogę odczytać równania: ${e.message}.` }; }
  for (const w of W) {
    let a = mapa(u.L), b = mapa(u.P), c = mapa(w.L), d = mapa(w.P);
    const hydron = (c['H3O^+'] || d['H3O^+']) && !(a['H3O^+'] || b['H3O^+']); if ([a, b, c, d].some(m => m['H3O^+'])) { [a, b] = bezH3O(a, b); [c, d] = bezH3O(c, d); }
    const kl = (x, y) => Object.keys(x).length === Object.keys(y).length && Object.keys(x).every(k => k in y);
    if (kl(a, c) && kl(b, d)) {
      const r = [...Object.keys(c).map(k => a[k] / c[k]), ...Object.keys(d).map(k => b[k] / d[k])];
      if (r.every(x => Math.abs(x - r[0]) < 1e-9)) {
        if (hydron) return { ok: false, msg: 'To poprawny zapis uproszczony, ale zadanie prosi o zapis z cząsteczką wody i jonem H₃O⁺.' };
        return r[0] === 1 ? { ok: true } : { ok: true, msg: 'Współczynniki da się skrócić. Na konkursie podawaj najmniejsze liczby całkowite.' };
      }
    }
  }
  const bl = bilans(u);
  if (bl.roz.length) return { ok: false, msg: 'Atomy się nie zgadzają: ' + bl.roz.slice(0, 3).map(r => `${r.s} po lewej ${r.l}, po prawej ${r.p}`).join('; ') + '.' };
  if (bl.ql !== bl.qp) return { ok: false, msg: `Ładunki się nie zgadzają: po lewej ${ladunek(bl.ql)}, po prawej ${ladunek(bl.qp)}.` };
  const jonW = W.some(w => [...w.L, ...w.P].some(g => g.q)), jonU = [...u.L, ...u.P].some(g => g.q);
  if (jonW && !jonU) return { ok: false, msg: 'To zapis cząsteczkowy, a zadanie wymaga zapisu jonowego.' };
  if (!jonW && jonU) return { ok: false, msg: 'To zapis jonowy, a zadanie wymaga zapisu cząsteczkowego.' };
  return { ok: false, msg: 'Równanie jest zbilansowane, ale opisuje inną przemianę albo inną formę zapisu niż w zadaniu.' };
}

// --- liczby z jednostką ---
const JEDN = [[/^(cm3|cm³|ml|mililitr\w*)$/, 'cm³'], [/^(dm3|dm³|l|litr\w*)$/, 'dm³'], [/^(m3|m³)$/, 'm³'], [/^(g\/cm3|g\/cm³|g·cm-3|g\*cm-3|g\/ml)$/, 'g/cm³'], [/^(g\/dm3|g\/dm³|g\/l)$/, 'g/dm³'], [/^(kg\/m3|kg\/m³)$/, 'kg/m³'], [/^(°c|c|st\.?c|stopni\w*)$/, '°C'], [/^(g|gram\w*)$/, 'g'], [/^(kg|kilogram\w*)$/, 'kg'], [/^(mg|miligram\w*)$/, 'mg'], [/^(t|ton\w*)$/, 't'], [/^(u|unit\w*)$/, 'u'], [/^(%|procent\w*)$/, '%'], [/^(dni|dzień|dnia|dob\w*|dób|d)$/, 'dni'], [/^(lat|lata|rok|roku)$/, 'lat'], [/^(h|godz\w*\.?)$/, 'h'], [/^(min|minut\w*\.?)$/, 'min'], [/^(s|sek\w*\.?)$/, 's']];
export function jednostka(u) {
  const znajdz = x => { const t = x.toLowerCase().replace(/[ąćęłńóśźż]/g, c => OGON[c]).replace(/\s+/g, '').replace(/[.,;]$/, ''); return JEDN.find(([r]) => r.test(t))?.[1]; };
  // dopuszcza dopiski: „g wody”, „g na 100 g wody”, „g/100 g”
  const bez = u.replace(/\s*(\/|na|w)\s*100\s*g.*$/i, '').trim();
  return znajdz(u) || znajdz(bez) || (/^\S+\s+[^/]/.test(bez) && znajdz(bez.split(/\s+/)[0])) || u.toLowerCase().replace(/\s+/g, '');
}
// „120 g” to ['120', 'g'], sama jednostka to ['', 'g']
export function podzielIlosc(v) { const m = v.match(/^\s*((?:\D*?\d[\d\s\u00a0.,]*(?:[·*x]\s*10\^?[−-]?\d+)?)|[−-]?)\s*(.*)$/s); return [m[1].trimEnd(), m[2].trim()]; }
// Zapis widoczny w polu: przecinek, cm³ i °C zamiast tego, co łatwo wpisać na zwykłej klawiaturze. Działa w trakcie pisania.
export const ladnaIlosc = s => s.replace(/(\d)\.(?=\d|$)/g, '$1,').replace(/m\^?3(?!\d)/g, 'm³').replace(/(^|[\d\s])[*oº˚] ?[Cc](?![A-Za-z])/g, '$1°C').replace(/^(\s*)-(?=\s*(\d|$))/, '$1−');
export const porzadekIlosci = s => { const [n, u] = podzielIlosc(s); return n + (n && u ? ' ' : '') + u; };
export function parseIlosc(src) {
  const s = src.trim().replace(/[−–]/g, '-').replace(/^(x|m|v|d|c_?p|t|ar?|mr)\s*=\s*/i, '').replace(/^([≈~]|ok\.|ok(?=\s)|około|okolo)\s*/i, '');
  const m = s.match(/^(-?\d[\d\s\u00a0]*(?:[.,]\d+)?)(?:\s*[·*x]\s*10\^?(-?\d+))?\s*(.*)$/);
  if (!m) return null;
  let v = parseFloat(m[1].replace(/[\s\u00a0]/g, '').replace(',', '.'));
  if (m[2]) v *= 10 ** +m[2];
  return { v, u: m[3].trim() };
}
export function sprawdzIlosc(wpis, pole) { // pole: {v, u, tol}
  const x = parseIlosc(wpis);
  if (!x) return { ok: false, msg: !wpis.trim() ? 'Brak odpowiedzi.' : pole.u ? 'Wpisz liczbę, a po niej jednostkę.' : 'Wpisz liczbę.' };
  const tol = pole.tol ?? Math.max(Math.abs(pole.v) * 0.005, 1e-9);
  const dobra = Math.abs(x.v - pole.v) <= tol + 1e-9;
  if (!dobra) return { ok: false, msg: 'Wartość się nie zgadza.' };
  if (pole.u && !x.u) return { ok: false, blisko: true, msg: `Liczba jest dobra, ale brakuje jednostki (${pole.u}). Na konkursie to strata punktu.` };
  if (pole.u && jednostka(x.u) !== jednostka(pole.u)) return { ok: false, blisko: true, msg: `Liczba jest dobra, ale jednostka powinna być: ${pole.u}.` };
  return { ok: true };
}

// --- odpowiedzi tekstowe ---
const OGON = { 'ą': 'a', 'ć': 'c', 'ę': 'e', 'ł': 'l', 'ń': 'n', 'ó': 'o', 'ś': 's', 'ź': 'z', 'ż': 'z' };
const tn = s => s.toLowerCase().replace(/[ąćęłńóśźż]/g, c => OGON[c]).replace(/x/g, 'ks').replace(/[„”"'.,;:!?]/g, ' ').replace(/[–−]/g, '-').replace(/\s*\(\s*/g, '(').replace(/\s*\)\s*/g, ')').replace(/\s+/g, ' ').trim();
const WART = /\([iv]+\)/g, wartosci = s => (s.match(WART) || []).join(''), bezWart = s => s.replace(WART, ' ').replace(/\s+/g, ' ').trim();
// jedna litera różnicy: zamieniona, dodana, zgubiona albo dwie sąsiednie przestawione
function literowka(a, b) {
  let i = 0; while (i < a.length && a[i] === b[i]) i++; const r = (x, y) => a.slice(i + x) === b.slice(i + y);
  return r(1, 1) || r(1, 0) || r(0, 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && r(2, 2));
}
// Literówka w długim słowie nie zabiera punktu, ale wartościowość w nawiasie musi się zgadzać dokładnie.
export function sprawdzTekst(wpis, warianty) {
  const w = tn(wpis), V = warianty.map(v => [v, tn(v)]); if (!w) return { ok: false, msg: 'Brak odpowiedzi.' };
  if (V.some(([, v]) => v === w)) return { ok: true };
  const podobne = (a, b) => a === b || (b.length >= 6 && literowka(a, b)), lit = V.find(([, v]) => wartosci(v) === wartosci(w) && podobne(bezWart(w), bezWart(v)));
  if (lit) return { ok: true, msg: `Uważaj na pisownię: ${lit[0]}.` };
  const g = w.replace(/ (i{1,3}|iv|vi{0,2})(?= |$)/g, '($1)').replace(/\) /g, ')'); // cyfra rzymska bez nawiasu
  if (V.some(([, v]) => v === g)) return { ok: false, msg: 'Nazwa jest dobra, ale wartościowość zapisuje się w nawiasie.' };
  if (V.some(([, v]) => podobne(bezWart(g), bezWart(v)))) return { ok: false, msg: wartosci(g) ? 'Wartościowość się nie zgadza.' : 'Brakuje wartościowości w nawiasie.' };
  return { ok: false, msg: 'To nie ta odpowiedź.' };
}
export function sprawdzWzor(wpis, warianty) {
  const n = s => gatunekKlucz(normalizuj(s), new Set(warianty.map(x => normalizuj(x).replace(/\s+/g, ''))));
  let w;
  try { w = n(wpis); parseFormula(w); } catch (e) { return { ok: false, msg: wpis.trim() ? `Nie mogę odczytać wzoru: ${e.message}.` : 'Brak odpowiedzi.' }; }
  if (warianty.some(v => normalizuj(v).replace(/\s+/g, '') === w) || (w === 'H3O^+' && warianty.includes('H^+'))) return { ok: true };
  const baza = parseFormula(w);
  const ten = warianty.some(v => { const p = parseFormula(normalizuj(v)); return p.q === baza.q && JSON.stringify(Object.entries(p.atoms).sort()) === JSON.stringify(Object.entries(baza.atoms).sort()); });
  return { ok: false, msg: ten ? 'Skład się zgadza, ale wzór zapisuje się w innej kolejności.' : 'To nie ten wzór.' };
}
const gatunekKlucz = (s, oczek) => gatunek(s, oczek).k;
