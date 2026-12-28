// Dla każdego zadania: poprawna odpowiedź ma dać komplet punktów, a pusta lub błędna nie.
import fs from 'node:fs'; import { ocen } from '../zadanie.js'; import { PRZYKLAD } from '../klawiatura.js'; import { poprawny } from '../rysuj.js'; import { sprawdzWzor, sprawdzRownanie } from '../chem.js';
const T = JSON.parse(fs.readFileSync(new URL('../dane/tresc.json', import.meta.url))); let zle = 0, n = 0;
const b = (z, m) => { zle++; console.log('BŁĄD', z.id, m); };
for (const z of [...T.tematy, ...T.egz].flatMap(t => t.z)) {
  n++; if (z.typ === 'otwarte') continue;
  const dob = z.typ === 'abcd' ? z.d : z.typ === 'pf' ? z.d : z.typ === 'wybor' ? z.l.map(l => l.d) : z.typ === 'pary' ? z.d : z.f.map(f => f.k === 'g' ? poprawny(f) : f.k === 'l' ? String(+f.v.toPrecision(8)).replace('.', ',') + (f.u ? ' ' + f.u : '') : f.v[0]);
  const o = ocen(z, dob); if (o.p !== z.p) b(z, 'poprawna odpowiedź daje ' + o.p + '/' + z.p + ' ' + JSON.stringify(o.cz));
  if (z.typ === 'pola') { z.f.forEach((f, i) => { // przykład w pustym polu nie może zdradzać odpowiedzi
    if (f.k === 'w' && [PRZYKLAD.wzor, PRZYKLAD.symbol].some(x => sprawdzWzor(x, f.v).ok)) b(z, 'przykład w polu jest odpowiedzią'); if (f.k === 'r' && sprawdzRownanie(PRZYKLAD.rownanie, f.v).ok) b(z, 'przykład równania jest odpowiedzią'); if (f.o && f.o.length !== new Set(f.o).size) b(z, 'powtórzone opcje'); if (f.k === 'g') { const m = [...dob]; m[i] = poprawny(f).replace(/ [^ ]+$/, ''); if (ocen(z, m).p >= z.p) b(z, 'brak punktu na wykresie nic nie kosztuje'); } else if (f.k !== 'l') for (const w of f.v) { const x = [...dob]; x[i] = w; if (ocen(z, x).p !== z.p) b(z, 'wariant odrzucony: ' + w); } }); if (ocen(z, z.f.map(() => 'xyz')).p) b(z, 'punkty za bzdurę'); }
  const pust = z.typ === 'abcd' ? null : z.typ === 'pola' ? z.f.map(() => '') : (Array.isArray(z.d) ? z.d : z.l).map(() => null); if (ocen(z, pust).p) b(z, 'punkty za puste');
}
console.log(zle ? `${zle} błędów` : `oceny: ${n} zadań sprawdzonych`); process.exit(zle ? 1 : 0);
