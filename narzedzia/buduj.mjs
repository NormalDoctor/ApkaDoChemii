// Składa treść z tresc/*.md w dane/tresc.json i sprawdza ją merytorycznie:
// bilans każdego równania, przeliczenie wyników, kompletność odpowiedzi.
import fs from 'node:fs';
import path from 'node:path';
import { fmt, parseEquation, bilans, bilansJadrowy, parseFormula, parseIlosc, M, M0, normalizuj } from '../chem.js';
import { rys } from './figury.mjs';

const KAT = path.resolve(import.meta.dirname, '..');
const bledy = [], uwagi = [], stat = { rown: 0, licz: 0, wzory: 0 };
let gdzie = '';
const blad = m => bledy.push(`${gdzie}: ${m}`);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function sprawdzChem(src) {
  if (src.startsWith('!')) return;
  const s = src.replace(/->\[[^\]]*\]/g, '->');
  if (/\^\d+_/.test(s)) { if (s.includes('->') && !/\?|[XYZ]\b/.test(s)) { stat.rown++; if (!bilansJadrowy(s)) blad(`niezbilansowana przemiana: ${src}`); } return; }
  if (s.includes('->') || s.includes('<=>')) {
    if (/[?…]|_[a-z]|\b[xn][A-Z]/.test(s)) return;
    if (/^\s*->|->\s*$/.test(s)) return;
    try { stat.rown++; const b = bilans(parseEquation(s)); if (!b.ok) blad(`niezbilansowane: ${src} ${JSON.stringify(b.roz)} q:${b.ql}/${b.qp}`); } catch (e) { blad(`${src}: ${e.message}`); }
    return;
  }
  for (const w of s.split(/\s+/)) {
    const t = w.replace(/^\d+(?=[A-Z(])/, '').replace(/[↑↓,;:.]$/g, '');
    if (!/^[A-Z([]/.test(t) || /[_?…]|·[xn]/.test(t) || /^[A-Z]$/.test(t) || /[XREMQ](?![a-z])/.test(t)) continue;
    try { stat.wzory++; parseFormula(t); } catch (e) { blad(`wzór ${t}: ${e.message}`); }
  }
}

export function inline(s) {
  const chem = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => { sprawdzChem(c); chem.push(fmt(c)); return `\u0001${chem.length - 1}\u0001`; });
  s = esc(s).replace(/\\-/g, '\u00ad');
  s = s.replace(/\[\[(.+?)\/\/(.+?)\]\]/g, '<span class="ul"><span>$1</span><span>$2</span></span>');
  s = s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/~([^~\s]+)~/g, '<sub>$1</sub>');
  s = s.replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  s = s.replace(/([\d⁰¹²³⁴⁵⁶⁷⁸⁹]) (?=(?:%|g|kg|mg|u|cm³|dm³|m³|cm|mm|nm|pm|°C|K|eV|t|min|h|s|lat|dni|g\/cm³|g\/dm³)(?![\wąćęłńóśźż]))/g, '$1\u00a0');
  s = s.replace(/(^|[\s(])([AZVmdpct]) = (?=\d)/g, '$1$2\u00a0= ');
  s = s.replace(/(\d) : (?=\d)/g, '$1\u00a0:\u00a0').replace(/ · 10(?=[⁻⁰¹²³⁴⁵⁶⁷⁸⁹])/g, '\u00a0·\u00a010');
  return s.replace(/\u0001(\d+)\u0001/g, (_, i) => chem[+i]);
}

export function bloki(txt) {
  const L = txt.replace(/\r/g, '').split('\n'); let i = 0, out = '';
  const lista = (re, tag) => { let o = ''; while (i < L.length && re.test(L[i])) { let t = L[i].replace(re, ''); i++; while (i < L.length && /^ {2,}\S/.test(L[i])) t += ' ' + L[i++].trim(); o += `<li>${inline(t)}</li>`; } out += `<${tag}>${o}</${tag}>`; };
  while (i < L.length) {
    const l = L[i];
    if (!l.trim()) { i++; continue; }
    if (l.startsWith('%% ')) { const m = l.match(/^%% (\S+)\s*(.*)$/); try { out += rys(m[1], m[2]); } catch (e) { blad('rysunek ' + l + ' ' + e.message); } i++; continue; }
    if (l.startsWith('## ')) { out += `<h2>${inline(l.slice(3))}</h2>`; i++; continue; }
    if (l.startsWith('### ')) { out += `<h3>${inline(l.slice(4))}</h3>`; i++; continue; }
    if (/^- /.test(l)) { lista(/^- /, 'ul'); continue; }
    if (/^\d+\. /.test(l)) { lista(/^\d+\. /, 'ol'); continue; }
    if (/^[!>?] /.test(l)) { const z = l[0]; let t = l.slice(2); i++; while (i < L.length && L[i].startsWith(z + ' ')) { const n = L[i++].slice(2); t += (/^(- |\d+\. |\||%% )/.test(n) ? '\n' : '\n\n') + n; } out += `<aside class="${{ '!': 'pul', '>': 'zap', '?': 'poza' }[z]}">${z === '?' ? '<h3>Poza programem konkursu</h3>' : ''}${bloki(t)}</aside>`; continue; }
    if (l.startsWith('|')) { const W = []; while (i < L.length && L[i].startsWith('|')) W.push(L[i++].slice(1).replace(/\|\s*$/, '').split('|').map(c => inline(c.trim()))); out += `<div class="tab"><table><thead><tr>${W[0].map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${W.slice(1).map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; continue; }
    if (l.startsWith(':::')) { const B = []; i++; while (i < L.length && !L[i].startsWith(':::')) B.push(L[i++]); i++; const [q, a] = B.join('\n').split(/\n---\n/); out += `<section class="prz"><h3>Przykład</h3>${bloki(q)}<details><summary>Pokaż rozwiązanie</summary>${bloki(a || '')}</details></section>`; continue; }
    const R1 = /^`[^`]*(->|<=>)[^`]*`/; if (R1.test(l) && !/^`[^`]*`.*[.:] \S/.test(l) && l.replace(R1, '').length < 60) { out += `<p class="rown">${inline(l)}</p>`; i++; continue; }
    let t = l; i++;
    while (i < L.length && L[i].trim() && !/^(%% |##|- |\d+\. |[!>?] |\||:::)/.test(L[i]) && !R1.test(L[i])) t += ' ' + L[i++].trim();
    out += `<p>${inline(t)}</p>`;
  }
  return out;
}

// --- zadania ---
const los = z => () => (z = (z * 48271) % 2147483647) / 2147483647;
const liczba = s => { const x = parseIlosc(s); if (!x) blad('nie rozumiem liczby: ' + s); return x || { v: NaN, u: '' }; };
function masy(w) { let o = '', i = 0; while (i < w.length) { if (w.startsWith('M(', i)) { let d = 1, j = i + 2; while (d && j < w.length) { if (w[j] === '(') d++; if (w[j] === ')') d--; j++; } o += `M('${w.slice(i + 2, j - 1)}')`; i = j; } else o += w[i++]; } return o; }
function oblicz(w, tab) { try { return Function('M', 'return (' + masy(w) + ')')(f => (tab ? M0(f) : M(f))); } catch (e) { blad(`licz: ${w}: ${e.message}`); return NaN; } }

export function zadania(txt, pref) {
  const out = [];
  txt.split(/^@ /m).slice(1).forEach((b, nr) => {
    const [h, ...rest] = b.split('\n'); const [typ, pkt, poz, ...flg] = h.trim().split(/\s+/);
    const id = `${pref}-${nr + 1}`; gdzie = id;
    const [tr, wyj = ''] = rest.join('\n').split(/^>> ?/m);
    const z = { id, typ, p: +pkt, poz: +poz, q: '', w: '' };
    for (const f of flg) { const [k, v] = f.split('='); if (k === 'temat') z.temat = v; else if (k === 'kolej') z.kolej = 1; }
    const linie = tr.split('\n'), tresc = [], opcje = [], pola = [], krit = [], pary = [], zd = [];
    let wzor = null;
    for (const l of linie) {
      let m;
      if (typ === 'abcd' && (m = l.match(/^([-*]) (.*)$/))) opcje.push([m[1] === '*', m[2]]);
      else if (typ === 'pf' && (m = l.match(/^([PF])\| (.*)$/))) zd.push([m[1] === 'P', m[2]]);
      else if (typ === 'pary' && (m = l.match(/^(.*?) => (.*)$/))) pary.push([m[1].trim(), m[2].trim()]);
      else if (typ === 'pola' && (m = l.match(/^=([ltrwog]) (?:\[([^\]]*)\] )?(.*)$/))) pola.push([m[1], m[2] || '', m[3].trim()]);
      else if (typ === 'pola' && (m = l.match(/^licz: (.*)$/))) pola[pola.length - 1][3] = m[1];
      else if ((m = l.match(/^\$ (\d): (.*)$/))) krit.push([+m[1], m[2]]);
      else tresc.push(l);
    }
    if (typ === 'wybor') { // {a|*b|c}
      const W = []; const t = tresc.join('\n').replace(/\{([^{}]*\|[^{}]*)\}/g, (_, o) => { const op = o.split('|'); const d = op.findIndex(x => x.startsWith('*')); if (d < 0) blad('brak poprawnej opcji w ' + o); W.push({ o: op.map(x => inline(x.replace(/^\*/, ''))), d }); return `\u0002${W.length - 1}\u0002`; });
      z.q = bloki(t).replace(/\u0002(\d+)\u0002([.,;:]?)/g, (_, i, k) => `<span class="luka" data-l="${i}"${k ? ` data-k="${k}"` : ''}></span>`); z.l = W; if (!W.length) blad('brak luk');
    } else z.q = bloki(tresc.join('\n'));
    if (typ === 'abcd') {
      if (opcje.length !== 4 || opcje.filter(o => o[0]).length !== 1) blad(`opcje: ${opcje.length}, poprawne: ${opcje.filter(o => o[0]).length}`);
      if (!z.kolej) { const r = los([...id].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) >>> 1 || 5); for (let k = 0; k < 5; k++) r(); for (let k = opcje.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [opcje[k], opcje[j]] = [opcje[j], opcje[k]]; } }
      z.o = opcje.map(o => inline(o[1])); z.d = opcje.findIndex(o => o[0]);
    } else if (typ === 'pf') { if (zd.length < 3) blad('za mało zdań P/F'); z.z = zd.map(x => inline(x[1])); z.d = zd.map(x => x[0]); if (zd.every(x => x[0] === zd[0][0]) && zd.length > 3) uwagi.push(id + ': wszystkie zdania tego samego rodzaju'); }
    else if (typ === 'pary') { if (pary.length < 3) blad('za mało par'); z.l = pary.map(x => inline(x[0])); const pr = [...new Set(pary.map(x => x[1]))].sort((a, b) => a.localeCompare(b, 'pl')); z.r = pr.map(inline); z.d = pary.map(x => pr.indexOf(x[1])); }
    else if (typ === 'pola') {
      if (!pola.length) blad('brak pól odpowiedzi');
      z.f = pola.map(([k, e, w, li]) => {
        const f = { k, e: inline(e) };
        if (k === 'g') { // wykres do narysowania: „x=Czas, min;0;6;1;1 y=Objętość, cm³;0;300;50;5 skala=20,50,100 inne=Masa, g linia=krzywa | 0,0 1,110”
          const m = w.match(/^x=(.*?) y=(.*?)(?: skala=([\d.,]+))?(?: inne=(.*?))?(?: linia=(krzywa|odcinki|brak))? \| (.*)$/); if (!m) { blad('nie rozumiem wykresu: ' + w); return f; }
          const os = s => { const [t, a, b, kr, n] = s.split(';'); return { t: t.trim(), a: +a, b: +b, k: +kr, n: +(n || 1) }; }; f.x = os(m[1]); f.y = os(m[2]);
          f.t = [...new Set([f.x.t, f.y.t, ...(m[4] || '').split(' / ').filter(Boolean)])].sort((a, b) => a.localeCompare(b, 'pl')); f.x.t = f.t.indexOf(f.x.t); f.y.t = f.t.indexOf(f.y.t);
          if (m[3]) { f.s = m[3].split(',').map(Number); if (!f.s.includes(f.y.k)) blad('wśród skal brakuje poprawnej'); }
          f.ln = { krzywa: 'k', odcinki: 'o', brak: '' }[m[5] || 'krzywa']; f.v = m[6].trim().split(' ').map(q => q.split(',').map(Number));
          const cal = v => Math.abs(v - Math.round(v)) < 1e-6; for (const [x, y] of f.v) if (!cal((x - f.x.a) / (f.x.k / f.x.n)) || !cal((y - f.y.a) / (f.y.k / f.y.n / 2)) || x < f.x.a || x > f.x.b || y < f.y.a || y > f.y.b) blad(`punkt ${x},${y} nie leży na siatce`);
          if (new Set(f.v.map(q => q[0])).size !== f.v.length) blad('dwa punkty nad tą samą wartością'); if (f.t.length < 3) blad('za mało podpisów osi do wyboru'); return f;
        }
        if (k === 'l') {
          const [wart, t] = w.split(/\s*±\s*/); const x = liczba(wart); f.v = x.v; f.u = x.u; if (t) f.tol = +t.replace(',', '.'); f.w = inline(wart);
          if (li) { const tol = f.tol ?? Math.max(Math.abs(f.v) * .005, 1e-9); for (const tab of [0, 1]) { stat.licz++; const y = oblicz(li, tab); if (!(Math.abs(y - f.v) <= tol + 1e-9)) blad(`wynik ${f.v} ≠ ${(+y).toPrecision(6)} (${tab ? 'masy całkowite' : 'masy z tablicy'}), tolerancja ${tol}`); } } else uwagi.push(id + ': liczba bez kontroli');
        } else if (k === 'r') { f.v = w.split(' | '); for (const r of f.v) sprawdzChem(r); f.w = fmt(f.v[0]); }
        else if (k === 'w') { f.v = w.split(' | '); f.v.forEach(x => { try { parseFormula(normalizuj(x)); stat.wzory++; } catch (e) { blad(x + ' ' + e.message); } }); f.w = fmt(f.v[0]); }
        else if (k === 'o') { // kilka możliwych odpowiedzi do dotknięcia: „tak | *nie”
          const O = w.split(' | '), d = O.filter(x => x.startsWith('*')); if (d.length !== 1 || O.length < 2) blad('opcje pola: ' + w); f.k = 't'; f.o = O.map(x => inline(x.replace(/^\*/, ''))); f.v = [d[0].slice(1)]; f.w = inline(f.v[0]); if (/[<`]/.test(f.v[0])) blad('opcja pola musi być zwykłym tekstem');
        } else { f.v = w.split(' | '); f.w = inline(f.v[0]); f.v = f.v.map(x => x.replace(/`/g, '')); if (/kwas|tlen|siarcz|azotan|chlor|węglan|fosforan|hydrat/.test(f.v[0])) f.n = 1; } // n: nazwa związku, pole dostaje przyciski z wartościowością
        return f;
      });
    } else if (typ !== 'otwarte' && typ !== 'wybor') blad('nieznany typ ' + typ);
    if (krit.length) { z.k = krit.map(([p, t]) => [p, inline(t)]); if (krit[0][0] !== z.p) blad('kryteria nie zaczynają się od maksimum'); }
    if (typ === 'otwarte' && !krit.length) blad('zadanie otwarte bez kryteriów');
    if (!wyj.trim()) blad('brak wyjaśnienia');
    z.w = bloki(wyj); if (!z.q) blad('brak treści');
    // surowa treść do promptu
    z.src = tresc.join('\n').replace(/^%% (.*)$/gm, '[rysunek: $1]').replace(/\\-/g, '').replace(/\{([^{}]*\|[^{}]*)\}/g, (_, o) => '(' + o.replace(/\*/g, '').split('|').join(' / ') + ')').trim(); z.odp = wyj.replace(/^%% (.*)$/gm, '[rysunek: $1]').replace(/\\-/g, '').trim();
    out.push(z);
  });
  return out;
}

function temat(plik) {
  const t = fs.readFileSync(plik, 'utf8'), id = path.basename(plik, '.md'); gdzie = id;
  const [glowa, ...sek] = t.split(/^== /m), meta = { id };
  for (const l of glowa.split('\n')) { const m = l.match(/^# (.*)$/); if (m) meta.n = m[1].trim(); const k = l.match(/^(\w+): (.*)$/); if (k) meta[k[1]] = k[2].trim(); }
  const S = Object.fromEntries(sek.map(s => { const i = s.indexOf('\n'); return [s.slice(0, i).trim(), s.slice(i + 1)]; }));
  meta.nr = +meta.nr; meta.etap = +meta.etap;
  for (const k of ['sym', 'nr', 'etap', 'krotko']) if (!meta[k]) blad('brak pola ' + k);
  meta.krotko = inline(meta.krotko || '');
  gdzie = id + ' lekcja'; meta.lekcja = bloki(S.lekcja || (blad('brak lekcji'), ''));
  gdzie = id + ' notatka'; meta.notatka = bloki(S.notatka || (blad('brak notatki'), ''));
  meta.z = zadania(S.zadania || '', id);
  if (meta.z.length < 10) { gdzie = id; blad(`tylko ${meta.z.length} zadań`); }
  return meta;
}

const T = path.join(KAT, 'tresc');
const tematy = fs.readdirSync(T).filter(f => /^I{1,2}-\d\d\.md$/.test(f)).map(f => temat(path.join(T, f))).sort((a, b) => a.nr - b.nr);
const egz = fs.readdirSync(T).filter(f => /^egz-\d\.md$/.test(f)).sort().map(f => {
  const nr = +f.match(/\d/)[0]; gdzie = f; const t = fs.readFileSync(path.join(T, f), 'utf8');
  const z = zadania(t.slice(t.indexOf('\n')), `E${nr}`); const s = z.reduce((a, x) => a + x.p, 0); gdzie = f;
  if (s !== 40) blad(`suma punktów ${s}, powinno być 40`); z.forEach(x => { if (!tematy.some(q => q.id === x.temat)) { gdzie = x.id; blad('nieznany temat ' + x.temat); } });
  return { nr, n: t.match(/^# (.*)$/m)[1], z };
});
let dosw = [];
if (fs.existsSync(path.join(T, 'doswiadczenia.md'))) dosw = fs.readFileSync(path.join(T, 'doswiadczenia.md'), 'utf8').split(/^# /m).slice(1).map(s => {
  const i = s.indexOf('\n'), [nr, n, te] = s.slice(0, i).split(' | ').map(x => x.trim()); gdzie = 'doświadczenie ' + nr;
  const [opis, ukryte = ''] = s.slice(i + 1).split(/^\+\+\+\n/m); if (!ukryte) blad('brak części z obserwacjami');
  return { nr: +nr, n: inline(n), temat: te, a: bloki(opis), b: bloki(ukryte) };
});
// powtórzone treści
const widz = new Map(); for (const z of [...tematy, ...egz].flatMap(t => t.z)) { const k = z.src.toLowerCase().replace(/\W+/g, '').slice(0, 160); if (widz.has(k)) { gdzie = z.id; blad('ta sama treść co ' + widz.get(k)); } widz.set(k, z.id); }
const rozk = [0, 0, 0, 0]; [...tematy, ...egz].flatMap(t => t.z).filter(z => z.typ === 'abcd').forEach(z => rozk[z.d]++);

const wynik = { wersja: new Date().toISOString().slice(0, 16), tematy, egz, dosw };
fs.mkdirSync(path.join(KAT, 'dane'), { recursive: true });
if (!process.argv.includes('--sprawdz')) fs.writeFileSync(path.join(KAT, 'dane', 'tresc.json'), JSON.stringify(wynik));
if (!process.argv.includes('--sprawdz')) { // nowa wersja pamięci offline, zależna od zawartości plików
  const { createHash } = await import('node:crypto'); const swp = path.join(KAT, 'sw.js'), sw = fs.readFileSync(swp, 'utf8'); const H = createHash('sha1');
  for (const f of sw.match(/const PLIKI = \[(.*?)\];/s)[1].split(',').map(x => x.trim().replace(/'/g, '')).filter(x => x !== './')) H.update(fs.readFileSync(path.join(KAT, f)));
  fs.writeFileSync(swp, sw.replace(/const WERSJA = '.*?';/, `const WERSJA = '${H.digest('hex').slice(0, 10)}';`));
}
console.log(`tematy: ${tematy.length}, zadania: ${tematy.reduce((a, t) => a + t.z.length, 0)}, egzaminy: ${egz.length} (${egz.reduce((a, t) => a + t.z.length, 0)} zadań), doświadczenia: ${dosw.length}`);
console.log(`sprawdzono: ${stat.rown} równań, ${stat.licz} przeliczeń, ${stat.wzory} wzorów; poprawne odpowiedzi A/B/C/D: ${rozk.join('/')}`);
if (process.argv.includes('-v')) uwagi.forEach(u => console.log('uwaga', u)); else if (uwagi.length) console.log(`uwagi: ${uwagi.length} (pokaż: -v)`);
if (bledy.length) { console.log(`\nBŁĘDY (${bledy.length}):\n` + bledy.join('\n')); process.exit(1); }
