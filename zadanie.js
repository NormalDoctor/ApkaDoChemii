// Wyświetlanie i ocenianie pojedynczego zadania.
import { h, tekst, pkt } from './dom.js';
import { fmt, normalizuj, parseEquation, sprawdzRownanie, sprawdzIlosc, sprawdzTekst, sprawdzWzor } from './chem.js';
const LIT = 'ABCD';
export const puste = z => z.typ === 'pf' ? z.z.map(() => null) : z.typ === 'wybor' ? z.l.map(() => null) : z.typ === 'pary' ? z.l.map(() => null) : z.typ === 'pola' ? z.f.map(() => '') : z.typ === 'otwarte' ? '' : null;
export const czyPuste = (z, o) => o == null || (Array.isArray(o) ? o.every(x => x == null || x === '') : o === '');
export const czyPelne = (z, o) => z.typ === 'otwarte' || (o != null && (!Array.isArray(o) || o.every(x => x != null && String(x).trim() !== '')));

function podglad(t) {
  if (!t.trim()) return '';
  try { const e = parseEquation(t); const s = x => x.map(g => (g.n > 1 ? g.n : '') + g.k).join(' + '); return fmt(`${s(e.L)} -> ${s(e.P)}`); } catch { return fmt(normalizuj(t)); }
}
const KL_R = [['→', ' -> '], ['+', ' + '], ['(', '('], [')', ')'], ['ⁿ⁺', ''], ['+', '^+'], ['−', '^-'], ['2+', '^2+'], ['2−', '^2-'], ['3+', '^3+'], ['3−', '^3-'], ['·', '·']];
function klawiatura(pole, bezStrzalki) {
  return h('div.klaw', { role: 'group', 'aria-label': 'Znaki chemiczne' }, KL_R.filter(k => k[1] && !(bezStrzalki && /->| \+ /.test(k[1]))).map(([n, w]) => h('button', { type: 'button', 'aria-label': 'wstaw ' + w.trim(), html: w.startsWith('^') ? `<sup>${n}</sup>` : n, onpointerdown: e => { e.preventDefault(); const a = pole.selectionStart ?? pole.value.length, b = pole.selectionEnd ?? a; pole.focus(); pole.setRangeText(w, a, b, 'end'); pole.dispatchEvent(new Event('input', { bubbles: true })); } })));
}

// zwraca {el, odp(), pokaz(ocena), zablokuj()}
export function zadanie(z, { odp, zmiana = () => { } } = {}) {
  let o = odp ?? puste(z); if (Array.isArray(o)) o = [...o];
  const q = h('div.q.tresc', { html: z.q }), cialo = h('div'), el = h('div.zad', {}, q, cialo); const pokazy = [];
  const radio = (b, grupa) => grupa.forEach(x => x.setAttribute('aria-checked', x === b));
  if (z.typ === 'abcd') {
    const B = z.o.map((t, i) => h('button', { type: 'button', role: 'radio', 'aria-checked': o === i, onclick: e => { o = i; radio(e.currentTarget, B); zmiana(o); } }, h('b', {}, LIT[i]), h('span', { html: t })));
    cialo.append(h('div.opc', { role: 'radiogroup' }, B)); pokazy.push(() => { B[z.d].classList.add('ok'); if (o != null && o !== z.d) B[o].classList.add('nie'); });
  } else if (z.typ === 'pf') {
    cialo.append(h('ul.pf', {}, z.z.map((t, i) => {
      const B = [true, false].map(v => h('button', { type: 'button', role: 'radio', 'aria-label': v ? 'prawda' : 'fałsz', 'aria-checked': o[i] === v, onclick: e => { o[i] = v; radio(e.currentTarget, B); zmiana(o); } }, v ? 'P' : 'F'));
      pokazy.push(() => { B[z.d[i] ? 0 : 1].classList.add('ok'); if (o[i] != null && o[i] !== z.d[i]) B[o[i] ? 0 : 1].classList.add('nie'); });
      return h('li', {}, h('span', { html: t }), h('div', { role: 'radiogroup' }, B));
    })));
  } else if (z.typ === 'wybor') {
    q.querySelectorAll('.luka').forEach(m => {
      const i = +m.dataset.l, l = z.l[i]; const B = l.o.map((t, k) => h('button', { type: 'button', role: 'radio', 'aria-checked': o[i] === k, html: t, onclick: e => { o[i] = k; radio(e.currentTarget, B); zmiana(o); } }));
      m.replaceWith(h('span.wyb', { role: 'radiogroup' }, B, m.dataset.k ? h('span', {}, m.dataset.k) : null)); pokazy.push(() => { B[l.d].classList.add('ok'); if (o[i] != null && o[i] !== l.d) B[o[i]].classList.add('nie'); });
    });
  } else if (z.typ === 'pary') {
    cialo.append(h('div.pary', {}, z.l.map((t, i) => {
      const s = h('select', { 'aria-label': tekst(t), onchange: () => { o[i] = s.value === '' ? null : +s.value; zmiana(o); } }, h('option', { value: '' }, 'wybierz'), z.r.map((r, k) => h('option', { value: k }, tekst(r)))); s.value = o[i] ?? '';
      const k = h('div.oc'); pokazy.push(() => { const d = o[i] === z.d[i]; k.className = 'oc ' + (d ? 'ok' : 'nie'); k.innerHTML = d ? '✓ dobrze' : `✗ powinno być: <b>${z.r[z.d[i]]}</b>`; });
      return h('div', {}, h('label', {}, h('span', { html: t }), s), k);
    })));
  } else if (z.typ === 'pola') {
    cialo.append(h('div.pola', {}, z.f.map((f, i) => {
      const chem = f.k === 'r' || f.k === 'w', p = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', value: o[i] || '', placeholder: f.k === 'l' ? (f.u ? 'liczba i jednostka' : 'liczba') : f.k === 'r' ? 'np. 2H2 + O2 -> 2H2O' : f.k === 'w' ? 'np. H2SO4' : '' });
      const pd = chem ? h('div.podg', { html: podglad(p.value) }) : null, kl = chem ? klawiatura(p, f.k === 'w') : null; if (kl) { kl.hidden = true; kl.style.display = 'none'; p.addEventListener('focus', () => { cialo.querySelectorAll('.klaw').forEach(x => { x.style.display = 'none'; }); kl.style.display = ''; }); }
      p.addEventListener('input', () => { o[i] = p.value; if (pd) pd.innerHTML = podglad(p.value); zmiana(o); });
      const k = h('div.oc'); pokazy.push(oc => { const c = oc.cz[i]; p.disabled = true; if (kl) kl.style.display = 'none'; k.className = 'oc ' + (c.ok ? 'ok' : 'nie'); k.innerHTML = (c.ok ? '✓ dobrze' : '✗ ') + (c.msg ? (c.ok ? '. ' : '') + c.msg.replace(/</g, '&lt;') + ' ' : ' ') + (c.ok ? '' : `Poprawnie: <b>${f.w}</b>`); });
      return h('label', {}, (f.e || z.f.length > 1 || chem) ? h('span', { html: f.e || (f.k === 'r' ? 'Równanie reakcji' : f.k === 'w' ? 'Wzór' : 'Odpowiedź') }) : h('span', {}, f.k === 'l' ? (f.u ? 'Wynik z jednostką' : 'Wynik') : 'Odpowiedź'), p, pd, kl, k);
    })));
  } else if (z.typ === 'otwarte') {
    const a = h('textarea', { 'aria-label': 'Twoje rozwiązanie', placeholder: 'Rozwiąż tutaj albo na kartce', value: o || '' }); a.addEventListener('input', () => { o = a.value; zmiana(o); }); cialo.append(a);
  }
  return { el, odp: () => o, zablokuj: () => el.querySelectorAll('.zad button,.zad select,.zad textarea,.zad input,.q button').forEach(x => { x.disabled = true; }), pokaz(oc) { this.zablokuj(); pokazy.forEach(f => f(oc)); } };
}

export function ocen(z, o) { // {p, samo, cz}
  o ??= puste(z);
  if (z.typ === 'abcd') return { p: o === z.d ? z.p : 0, cz: [] };
  const licz = (dobre) => { const zle = dobre.filter(x => !x).length; return zle === 0 ? z.p : z.p === 1 || zle === dobre.length ? 0 : Math.max(0, z.p - zle); };
  if (z.typ === 'pf') return { p: licz(z.d.map((d, i) => o[i] === d)), cz: [] };
  if (z.typ === 'wybor') return { p: licz(z.l.map((l, i) => o[i] === l.d)), cz: [] };
  if (z.typ === 'pary') return { p: licz(z.d.map((d, i) => o[i] === d)), cz: [] };
  if (z.typ === 'pola') {
    const cz = z.f.map((f, i) => { const w = o[i] || ''; return f.k === 'l' ? sprawdzIlosc(w, f) : f.k === 'r' ? (w.trim() ? sprawdzRownanie(w, f.v) : { ok: false, msg: 'Brak odpowiedzi.' }) : f.k === 'w' ? sprawdzWzor(w, f.v) : sprawdzTekst(w, f.v); });
    const wsz = cz.every(c => c.ok); let p = licz(cz.map(c => c.ok));
    if (z.k && !wsz) { p = cz.some(c => c.blisko) ? Math.max(0, z.p - 1) : Math.min(p, z.p - 1); if (z.f.length === 1 && !cz[0].blisko) p = 0; return { p, cz, samo: z.p > 1 }; }
    return { p, cz };
  }
  return { p: 0, cz: [], samo: true };
}
export const autoOcena = z => !(z.typ === 'otwarte' || (z.typ === 'pola' && z.k));

export function panelSamo(z, start, zmiana) {
  const nm = 'samo-' + z.id; const K = [...(z.k || []), [0, 'żadne z powyższych albo brak rozwiązania']];
  return h('div.samo', { role: 'radiogroup', 'aria-label': 'Ile punktów' }, h('p', {}, h('b', {}, 'Porównaj swój tok rozwiązania z wzorcem. Ile punktów?')), K.map(([p, t]) => h('label', {}, h('input', { type: 'radio', name: nm, value: p, checked: p === start, onchange: () => zmiana(p) }), h('span', { html: `<b>${pkt(p)}</b>: ${t}` }))));
}
