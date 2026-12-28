import fs from 'node:fs'; import { wlasciwe } from '../klawiatura.js';
import { ladnaIlosc, podzielIlosc, porzadekIlosci, ladnie, porzadek, fmt, parseEquation, bilans, sprawdzRownanie, sprawdzIlosc, sprawdzTekst, sprawdzWzor, M, M0, bilansJadrowy } from '../chem.js';
let zle = 0; const t = (n, w) => { if (!w) { zle++; console.log('BŁĄD:', n); } };
const b = s => bilans(parseEquation(s)).ok;
t('b1', b('2Na + 2H2O -> 2NaOH + H2')); t('b2', !b('H2 + O2 -> H2O')); t('b3', b('CuSO4·5H2O -> CuSO4 + 5H2O'));
t('b4', b('Ag^+ + Cl^- -> AgCl')); t('b5', b('3Ca^2+ + 2PO4^3- -> Ca3(PO4)2')); t('b6', b('2KMnO4 ->[temp.] K2MnO4 + MnO2 + O2'));
const r = (w, ...x) => sprawdzRownanie(w, x);
t('r1', r('2Na+2H2O=2NaOH+H2', '2Na + 2H2O -> 2NaOH + H2').ok);
t('r2', r('Ag+ + Cl- -> AgCl', 'Ag^+ + Cl^- -> AgCl').ok); t('r3', r('Ag++Cl-->AgCl', 'Ag^+ + Cl^- -> AgCl').ok);
t('r4', r('Ba2+ + SO42- → BaSO4↓', 'Ba^2+ + SO4^2- -> BaSO4').ok); t('r5', r('Ba2+ + SO4 2- -> BaSO4', 'Ba^2+ + SO4^2- -> BaSO4').ok);
t('r6', r('NH4+ + OH- -> NH3 + H2O', 'NH4^+ + OH^- -> NH3 + H2O').ok); t('r7', r('2H+ + CO3^2- -> CO2 + H2O', 'CO3^2- + 2H^+ -> H2O + CO2').ok);
t('r8', r('4Na + 4H2O -> 4NaOH + 2H2', '2Na + 2H2O -> 2NaOH + H2').msg?.includes('skrócić')); t('r9', !r('Na + H2O -> NaOH + H2', '2Na + 2H2O -> 2NaOH + H2').ok);
t('r10', r('Zn + 2H⁺ → Zn²⁺ + H₂', 'Zn + 2H^+ -> Zn^2+ + H2').ok); t('r11', r('Zn+2HCl->ZnCl2+H2', 'Zn + 2H^+ -> Zn^2+ + H2').msg.includes('jonowego'));
t('r12', r('H2SO4 -> H+ + HSO4-', 'H2SO4 -> H^+ + HSO4^-').ok); t('r13', r('Al3+ + 3OH- -> Al(OH)3', 'Al^3+ + 3OH^- -> Al(OH)3').ok);
t('r14', r('Fe + Cu2+ -> Fe2+ + Cu', 'Fe + Cu^2+ -> Fe^2+ + Cu').ok); t('r15', r('Hg + Xx -> A', 'Fe + Cu^2+ -> Fe^2+ + Cu').msg.includes('odczytać'));
t('i1', sprawdzIlosc('13,3 %', { v: 13.3, u: '%', tol: .1 }).ok); t('i2', sprawdzIlosc('13.3', { v: 13.3, u: '%', tol: .1 }).blisko); t('i3', sprawdzIlosc('1 000 cm3', { v: 1000, u: 'cm³' }).ok);
t('i4', sprawdzIlosc('x = 5,0 g', { v: 5, u: 'g' }).ok); t('i5', sprawdzIlosc('3,01·10^23', { v: 3.01e23 }).ok);
t('t1', sprawdzTekst('Siarczan (VI) miedzi (II)', ['siarczan(VI) miedzi(II)']).ok); t('t2', sprawdzTekst('zolty', ['żółty']).ok);
// liczba i jednostka: rozdzielanie i zapis w polu
for (const [w, n, u] of [['120 g', '120', 'g'], ['120g', '120', 'g'], ['g/cm³', '', 'g/cm³'], ['', '', ''], ['−5,5 °C', '−5,5', '°C'], ['2,5 · 10^3 g', '2,5 · 10^3', 'g'], ['17 100 lat', '17 100', 'lat'], ['−', '−', '']]) t('podziel ' + w, JSON.stringify(podzielIlosc(w)) === JSON.stringify([n, u]));
for (const [w, o] of [['1.5 g/cm3', '1,5 g/cm³'], ['120 cm^3', '120 cm³'], ['20 oC', '20 °C'], ['-5', '−5'], ['5.', '5,']]) t('ladnaIlosc ' + w, ladnaIlosc(w) === o); t('odstęp', porzadekIlosci('120cm³') === '120 cm³' && porzadekIlosci('7') === '7');
t('i6', sprawdzIlosc('−5 °C', { v: -5, u: '°C' }).ok); t('i7', sprawdzIlosc('', { v: 5, u: 'g' }).msg === 'Brak odpowiedzi.'); t('i8', sprawdzIlosc('g', { v: 5 }).msg === 'Wpisz liczbę.');
// nazwy: literówka przechodzi, wartościowość musi się zgadzać
const fe = ['tlenek żelaza(III)', 'tritlenek diżelaza']; t('n1', sprawdzTekst('tlenek żleaza (III)', fe).ok && sprawdzTekst('tlenek żelza(III)', fe).msg.includes('pisownię')); t('n2', !sprawdzTekst('tlenek żelaza(II)', fe).ok && !sprawdzTekst('tlenek żelza(II)', fe).ok);
t('n3', sprawdzTekst('tlenek żelaza', fe).msg.includes('Brakuje')); t('n4', !sprawdzTekst('tlenek żelaza III', fe).ok && sprawdzTekst('tlenek żelaza III', fe).msg.includes('nawiasie')); t('n5', !sprawdzTekst('siarczek potasu', ['siarczan potasu']).ok && !sprawdzTekst('tlan', ['tlen']).ok && !sprawdzTekst('wodorosiarczek(VI) sodu', ['wodorosiarczan(VI) sodu']).ok); t('n6', sprawdzTekst('hexahydrat chlorku kobaltu(II)', ['heksahydrat chlorku kobaltu(II)']).ok);
t('w1', sprawdzWzor('CuSO4*5H2O', ['CuSO4·5H2O']).ok); t('w2', sprawdzWzor('so4', ['SO4^2-']).ok === false); t('w3', sprawdzWzor('HPO42-', ['HPO4^2-']).ok);
t('M', Math.abs(M0('CuSO4·5H2O') - 250) < 1e-9 && Math.abs(M('H2O') - 18) < 1e-9); t('j', bilansJadrowy('^226_88Ra -> ^222_86Rn + ^4_2He') && bilansJadrowy('^14_6C -> ^14_7N + ^0_-1e'));
const l = (w, o) => t(`ladnie ${w} → ${ladnie(w)}`, ladnie(w) === o);
l('2Al2(SO4)3', '2Al₂(SO₄)₃'); l('SO4^2-', 'SO₄²⁻'); l('Ag^+ + Cl^- -> AgCl', 'Ag⁺ + Cl⁻ → AgCl'); l('CuSO4*5H2O', 'CuSO₄·5H₂O'); l('CuSO4.5H2O', 'CuSO₄·5H₂O'); l('C6H12O6', 'C₆H₁₂O₆'); l('NaCl->', 'NaCl→'); l('Fe^3', 'Fe^3'); l('₂O', '2O'); l('H₂SO₄ + ₂', 'H₂SO₄ + 2');
// pisanie znak po znaku daje to samo co wklejenie
for (const w of ['2Al2(SO4)3 + 6NaOH -> 2Al(OH)3', 'Ba^2+ + SO4^2- -> BaSO4', 'CO3^2- + 2H^+ -> CO2 + H2O', 'Na2CO3·10H2O', '(NH4)2SO4 -> 2NH4^+ + SO4^2-']) { let p = ''; for (const c of w) p = ladnie(p + c); t(`znak po znaku ${w} → ${p}`, p === ladnie(w)); }
const pz = (w, o, r) => t(`porzadek ${w} → ${porzadek(w, r)}`, porzadek(w, r) === o);
pz('Ba2+ + SO42- -> BaSO4', 'Ba²⁺ + SO₄²⁻ → BaSO₄'); pz('2Na+2H2O=2NaOH+H2', '2Na + 2H₂O → 2NaOH + H₂'); pz('HPO42-', 'HPO₄²⁻', false); pz('H2SO4', 'H₂SO₄', false); pz('Na2CO3*10H2O', 'Na₂CO₃·10H₂O', false); pz('h2so4', 'h₂so₄', false); pz('2Na +', '2Na +');
for (const w of ['2Na + 2H2O -> 2NaOH + H2', 'Al^3+ + 3OH^- -> Al(OH)3', '(CaSO4)2·H2O + 3H2O -> 2CaSO4·2H2O']) { t('ładny zapis rozumiany: ' + w, r(ladnie(w), w).ok && r(porzadek(ladnie(w)), w).ok); }
// indeks zawsze na dole: dopisany później, po spacji, za ładunkiem, jako ² z klawiatury telefonu
l('N 2+ 3H₂ → 2NH₃', 'N₂ + 3H₂ → 2NH₃'); l('H 2 + O 2 → H₂O', 'H₂ + O₂ → H₂O'); pz('H 2 + O 2 → H 2 O', 'H₂ + O₂ → H₂O'); l('H²O', 'H₂O'); l('H²SO⁴', 'H₂SO₄'); l('SO²⁻4', 'SO₄²⁻'); l('Ca²⁺ + 2Cl⁻', 'Ca²⁺ + 2Cl⁻'); l('S + 2e⁻ → S²⁻', 'S + 2e⁻ → S²⁻'); l('²H₂O', '2H₂O'); l('CO + ', 'CO + '); l('CO + 2', 'CO + 2');
pz('N 2+ 3H2 -> 2NH3', 'N₂ + 3H₂ → 2NH₃'); pz('SO4 2-', 'SO₄²⁻', false); pz('Ca 2+ + 2Cl- -> CaCl2', 'Ca²⁺ + 2Cl⁻ → CaCl₂'); pz('Ag + + Cl - -> AgCl', 'Ag⁺ + Cl⁻ → AgCl'); pz('Ag⁺ + Cl⁻→AgCl', 'Ag⁺ + Cl⁻ → AgCl');
const pisz = x => { let p = ''; for (const c of x) p = ladnie(p + c); return porzadek(p); };
{ // wszystkie równania z aplikacji: pisane zwykłą klawiaturą z różnymi odstępami i z indeksem dopisanym na końcu
  const T = JSON.parse(fs.readFileSync(new URL('../dane/tresc.json', import.meta.url))), R = [...T.tematy, ...T.egz].flatMap(q => q.z).flatMap(z => (z.f || []).filter(f => f.k === 'r').map(f => [z.id, f.v])); let n = 0;
  for (const [id, v] of R) {
    const w = v[0].replace(/\^/g, ''); for (const x of [w, w.replace(/ /g, ''), w.replace(/ (\+|->) /g, '$1 '), w.replace(/ (\+|->) /g, ' $1')]) { n++; t(`${id} pisane „${x}” → ${pisz(x)}`, sprawdzRownanie(pisz(x), v).ok); }
    const cel = porzadek(ladnie(v[0])); for (const m of cel.matchAll(/[A-Za-z)]([₂-₉])(?= [+→])/g)) { n++; const i = m.index + 1, bez = cel.slice(0, i) + ' ' + '₀₁₂₃₄₅₆₇₈₉'.indexOf(m[1]) + cel.slice(i + 2); t(`${id} dopisany indeks „${bez}”`, ladnie(bez) === cel); }
  }
  console.log(`zapis równań: ${n} prób`);
}
// H₃O⁺ zamiast H⁺
t('h1', r('HCl + H2O → H3O⁺ + Cl⁻', 'HCl -> H^+ + Cl^-').ok); t('h2', r('H2SO4 + 2H2O -> 2H3O+ + SO42-', 'H2SO4 -> 2H^+ + SO4^2-').ok); t('h3', r('H3O+ + OH- -> 2H2O', 'H^+ + OH^- -> H2O').ok); t('h4', r('CO3^2- + 2H3O^+ -> CO2 + 3H2O', 'CO3^2- + 2H^+ -> CO2 + H2O').ok);
t('h5', !r('HCl -> H3O+ + Cl-', 'HCl -> H^+ + Cl^-').ok && r('HCl -> H3O+ + Cl-', 'HCl -> H^+ + Cl^-').msg.includes('Atomy')); t('h6', !r('H2SO4 + H2O -> H3O+ + HSO4-', 'H2SO4 -> 2H^+ + SO4^2-').ok); t('h7', !r('Na2O + H2O -> 2NaOH', '2Na + 2H2O -> 2NaOH + H2').ok); t('h9', r('HNO3 + H2O -> H3O+ + NO3-', 'HNO3 + H2O -> H3O^+ + NO3^-').ok && !r('HNO3 -> H+ + NO3-', 'HNO3 + H2O -> H3O^+ + NO3^-').ok && r('HNO3 -> H+ + NO3-', 'HNO3 + H2O -> H3O^+ + NO3^-').msg.includes('uproszczony')); t('h8', sprawdzWzor('H3O+', ['H^+']).ok && !sprawdzWzor('H3O+', ['OH^-']).ok);
// kursor postawiony palcem w odstępie wraca do właściwej substancji
for (const [v, k, o] of [['N + 3H₂', 1, 1], ['N + 3H₂', 2, 1], ['N + 3H₂', 3, 4], ['N + 3H₂', 4, 4], ['N ', 2, 1], ['N + ', 4, 4], ['', 0, 0], ['Ba²⁺ + S', 5, 4], ['2Na', 1, 1]]) t(`kursor ${v}|${k} → ${wlasciwe(v, k)}`, wlasciwe(v, k) === o);
console.log(fmt('^226_88Ra -> ^222_86Rn + ^4_2He')); console.log(fmt('CuSO4·5H2O ->[temp.] CuSO4 + 5H2O')); console.log(fmt('SO4^2-'), fmt('Na2CO3·xH2O'), fmt('Fe_xO_y'));
console.log(zle ? `${zle} błędów` : 'chem: wszystkie testy przeszły');
process.exit(zle ? 1 : 0);
