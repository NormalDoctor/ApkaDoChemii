// Wyświetlanie i ocenianie pojedynczego zadania.
import { h, tekst, pkt } from './dom.js';
import { sprawdzRownanie, sprawdzIlosc, sprawdzTekst, sprawdzWzor, szescienne } from './chem.js';
import { poleWzoru, poleLiczby, poleNazwy, wzoryDoTekstu, zamknij } from './klawiatura.js';
import { linijka } from './linijka.js';
import { poleWykresu, sprawdzWykres, gotowy } from './rysuj.js';
const LIT = 'ABCD';
export const NA_KARTCE = '(rozwiązanie na kartce)';
export const puste = z => z.typ === 'pf' ? z.z.map(() => null) : z.typ === 'wybor' ? z.l.map(() => null) : z.typ === 'pary' ? z.l.map(() => null) : z.typ === 'pola' ? z.f.map(() => '') : z.typ === 'otwarte' ? '' : null;
export const czyPuste = (z, o) => o == null || (Array.isArray(o) ? o.every(x => x == null || x === '') : o === '');
// Zapisana odpowiedź po czasie: treść zadania mogła się zmienić w nowszej wersji, więc najpierw sprawdź, czy ma ten sam kształt.
export const pasuje = (z, o) => {
  if (o == null) return true; if (z.typ === 'abcd') return !!z.o[o]; if (z.typ === 'otwarte') return typeof o === 'string';
  if (!Array.isArray(o) || o.length !== puste(z).length) return false;
  return o.every((x, i) => z.typ === 'pola' ? typeof x === 'string' : x == null || (z.typ === 'pf' ? typeof x === 'boolean' : !!(z.typ === 'wybor' ? z.l[i].o : z.r)[x]));
};
const jest = x => x != null && String(x).trim() !== '';
const pelnePole = (z, i, v) => z.f?.[i]?.k === 'g' ? gotowy(z.f[i], v) : jest(v);
export const czyPelne = (z, o) => z.typ === 'otwarte' || (Array.isArray(o) ? o.every((v, i) => pelnePole(z, i, v)) : jest(o));

// zwraca {el, odp(), pokaz(ocena), zablokuj(), wskaz(), dopisz}; wskaz() zaznacza puste miejsca i podaje ich liczbę, dopisz(tekst) jest tylko w zadaniach otwartych
export function zadanie(z, { odp, zmiana = () => { }, kartka } = {}) {
  let o = odp ?? puste(z), dopisz = null; if (Array.isArray(o)) o = [...o];
  const q = h('div.q.tresc', { html: z.q }), cialo = h('div'), el = h('div.zad', {}, q, cialo), pokazy = [], miejsca = [];
  const pelne = i => i == null ? jest(o) : pelnePole(z, i, o[i]), miejsce = (i, e) => { miejsca.push([i, e]); return e; };
  const zm = () => { miejsca.forEach(([i, e]) => { if (pelne(i)) e.classList.remove('brak'); }); zmiana(o); };
  // przyciski, z których wybiera się jeden
  const wybor = (opcje, jaki, ustaw, atr = () => ({})) => { const B = opcje.map((t, k) => h('button', { type: 'button', role: 'radio', 'aria-checked': jaki(k), ...atr(k), onclick: () => { ustaw(k); B.forEach((x, n) => x.setAttribute('aria-checked', n === k)); zm(); } }, t)); return B; };
  const html = t => h('span', { html: t }), ocenOpcje = (B, d, w) => { B[d].classList.add('ok'); if (w >= 0 && w !== d) B[w].classList.add('nie'); };
  q.querySelectorAll('figure.wykres').forEach(f => f.after(linijka(f)));
  if (z.typ === 'abcd') {
    const B = wybor(z.o.map((t, i) => [h('b', {}, LIT[i]), html(t)]), k => o === k, k => { o = k; });
    cialo.append(miejsce(null, h('div.opc', { role: 'radiogroup' }, B))); pokazy.push(() => ocenOpcje(B, z.d, o ?? -1));
  } else if (z.typ === 'pf') {
    cialo.append(h('ul.pf', {}, z.z.map((t, i) => {
      const B = wybor(['P', 'F'], k => o[i] === !k, k => { o[i] = !k; }, k => ({ 'aria-label': k ? 'fałsz' : 'prawda' })); pokazy.push(() => ocenOpcje(B, z.d[i] ? 0 : 1, o[i] == null ? -1 : o[i] ? 0 : 1));
      return miejsce(i, h('li', {}, html(t), h('div', { role: 'radiogroup' }, B)));
    })));
  } else if (z.typ === 'wybor') {
    q.querySelectorAll('.luka').forEach(m => {
      const i = +m.dataset.l, l = z.l[i], B = wybor(l.o.map(html), k => o[i] === k, k => { o[i] = k; }), ost = B[B.length - 1]; pokazy.push(() => ocenOpcje(B, l.d, o[i] ?? -1));
      m.replaceWith(miejsce(i, h('span.wyb', { role: 'radiogroup' }, B.slice(0, -1), m.dataset.k ? h('span.zp', {}, ost, m.dataset.k) : ost))); // przecinek i kropka trzymają się ostatniej opcji
    });
  } else if (z.typ === 'pary') pary();
  else if (z.typ === 'pola') {
    cialo.append(h('div.pola', {}, z.f.map((f, i) => {
      const wpis = v => { o[i] = v; zm(); }, k = h('div.oc');
      if (f.k === 'g') { const g = poleWykresu(f, o[i], wpis, wybor); pokazy.push((oc, bez) => { const c = oc.cz[i]; g.pokaz(c); if (bez) return; k.className = 'oc ' + (c.ok ? 'ok' : 'nie'); k.textContent = c.ok ? '✓ dobrze' : '✗ ' + c.msg; }); return miejsce(i, h('div.pole', {}, g.el, k)); }
      const wzor = f.k === 'r' || f.k === 'w';
      const nazwa = h('span', { html: f.e || (f.k === 'r' ? 'Równanie reakcji' : f.k === 'w' ? 'Wzór' : f.k === 'l' ? (f.u ? 'Wynik z jednostką' : 'Wynik') : 'Odpowiedź') });
      const wynik = (oc, bez) => { const c = oc.cz[i]; if (bez) { k.innerHTML = `Poprawnie: <b>${f.w}</b>`; k.parentElement.classList.add('bez'); return; } k.className = 'oc ' + (c.ok ? 'ok' : 'nie'); k.innerHTML = (c.ok ? '✓ dobrze' : '✗ ') + (c.msg ? (c.ok ? '. ' : '') + c.msg.replace(/</g, '&lt;') + ' ' : ' ') + (c.ok ? '' : `Poprawnie: <b>${f.w}</b>`); };
      if (f.o) { // krótka odpowiedź z kilku możliwych: dotknięcie zamiast pisania
        const B = wybor(f.o.map(html), n => tekst(f.o[n]) === o[i], n => { o[i] = tekst(f.o[n]); }); pokazy.push(wynik); return miejsce(i, h('div.pole', { role: 'radiogroup', 'aria-label': tekst(f.e) }, nazwa, h('div.wyb', {}, B), k));
      }
      const sym = f.k === 'w' && (z.f.some(x => /symbol/i.test(x.e)) ? /symbol/i.test(f.e) : /symbol/i.test(z.q));
      const [p, dod] = wzor ? poleWzoru(f.k === 'r' ? 'rownanie' : 'wzor', o[i], wpis, sym) : f.k === 'l' ? poleLiczby(!!f.u, o[i], wpis) : poleNazwy(f.n, o[i], wpis);
      pokazy.push(wynik); return miejsce(i, h('div.pole', {}, h('label', {}, nazwa, p), dod, k));
    })));
  } else if (z.typ === 'otwarte') {
    const a = h('textarea', { 'aria-label': 'Twoje rozwiązanie', placeholder: 'Rozwiąż tutaj albo na kartce', value: o || '' }), rosnij = () => { a.style.height = 'auto'; if (a.scrollHeight) a.style.height = Math.max(132, a.scrollHeight + 3) + 'px'; };
    a.addEventListener('input', e => { const v = szescienne(a.value); if (v !== a.value && !e.isComposing) { const s = a.selectionStart - (a.value.length - v.length); a.value = v; a.setSelectionRange(s, s); } o = a.value; rosnij(); zm(); });
    if (o) requestAnimationFrame(rosnij);
    const nk = kartka ? h('button.wzk.zawsze.nk', { type: 'button', 'aria-pressed': o === NA_KARTCE, onclick: () => { if (o && o !== NA_KARTCE) return; o = a.value = o ? '' : NA_KARTCE; nk.setAttribute('aria-pressed', !!o); zm(); } }, 'Mam na kartce') : null;
    cialo.append(a, h('div.pod-polem', {}, wzoryDoTekstu(a), nk));
    dopisz = t => { if (a.disabled) return false; const w = o === NA_KARTCE ? '' : a.value.trimEnd(); nk?.setAttribute('aria-pressed', false); a.value = w + (w ? '\n' : '') + t; a.dispatchEvent(new Event('input')); return true; }; // tekst z notatek
  }
  // Dopasowywanie: dotknięta odpowiedź trafia do zaznaczonego wiersza, a zaznaczenie przechodzi do następnego pustego.
  function pary() {
    const raz = z.l.length <= z.r.length; let akt = o.indexOf(null); // raz: odpowiedź pasuje do jednego wiersza, więc dotknięcie zajętej ją przenosi
    const W = z.l.map((t, i) => { const s = h('span.pm'), k = h('div.oc'), b = h('button.pw', { type: 'button', onclick: () => { akt = akt === i ? -1 : i; rys(); } }, html(t), s); pokazy.push(() => { const d = o[i] === z.d[i], pusto = o[i] == null; k.className = 'oc ' + (d ? 'ok' : pusto ? '' : 'nie'); k.innerHTML = d ? '✓ dobrze' : `${pusto ? 'poprawnie' : '✗ powinno być'}: <b>${z.r[z.d[i]]}</b>`; }); return { b, s, e: miejsce(i, h('div', {}, b, k)) }; });
    const O = z.r.map((t, k) => h('button', { type: 'button', html: t, onclick: () => {
      if (akt < 0) { akt = o.indexOf(k); return rys(); }
      const byla = o[akt] === k; if (raz) o = o.map(x => x === k ? null : x); o[akt] = byla ? null : k;
      if (!byla) { const n = o.indexOf(null, akt + 1); akt = n < 0 ? o.indexOf(null) : n; } rys(); zm();
    } }));
    const wsk = h('p.maly.dim'), dol = h('div.odp', {}, wsk, h('div', {}, O)); pokazy.push(() => { akt = -1; rys(); dol.remove(); });
    const rys = () => {
      W.forEach(({ b, s }, i) => { b.setAttribute('aria-pressed', i === akt); b.classList.toggle('ma', o[i] != null); s.innerHTML = o[i] == null ? '' : z.r[o[i]]; });
      O.forEach((b, k) => b.classList.toggle('uz', raz && o.includes(k))); wsk.textContent = akt < 0 ? 'Żeby coś zmienić, dotknij wiersza.' : 'Wybierz odpowiedź do zaznaczonego wiersza.';
    };
    rys(); cialo.append(h('div.pary', {}, W.map(w => w.e)), dol); el.zaznacz = i => { akt = i; rys(); };
  }
  return {
    el, odp: () => o, dopisz,
    wskaz() { const B = miejsca.filter(([i]) => !pelne(i)); miejsca.forEach(m => m[1].classList.toggle('brak', B.includes(m))); if (B.length) { el.zaznacz?.(B[0][0]); B[0][1].scrollIntoView({ block: 'center', behavior: 'smooth' }); } return B.length; },
    zablokuj() { zamknij(); el.classList.add('stop'); el.querySelectorAll('.wzk,.rz').forEach(x => x.remove()); el.querySelectorAll('.brak').forEach(x => x.classList.remove('brak')); el.querySelectorAll('button:not(.lin),textarea,input').forEach(x => { x.disabled = true; }); },
    pokaz(oc, bez) { this.zablokuj(); pokazy.forEach(f => f(oc, bez)); }, // bez: nie wiadomo, co było wpisane, więc widać tylko poprawną odpowiedź
  };
}

export function ocen(z, o) { // {p, samo, cz}
  o ??= puste(z);
  if (z.typ === 'abcd') return { p: o === z.d ? z.p : 0, cz: [] };
  const licz = (dobre) => { const zle = dobre.filter(x => !x).length; return zle === 0 ? z.p : z.p === 1 || zle === dobre.length ? 0 : Math.max(0, z.p - zle); };
  if (z.typ === 'pf') return { p: licz(z.d.map((d, i) => o[i] === d)), cz: [] };
  if (z.typ === 'wybor') return { p: licz(z.l.map((l, i) => o[i] === l.d)), cz: [] };
  if (z.typ === 'pary') return { p: licz(z.d.map((d, i) => o[i] === d)), cz: [] };
  if (z.typ === 'pola') {
    const cz = z.f.map((f, i) => { const w = o[i] || ''; return f.k === 'g' ? sprawdzWykres(w, f) : f.k === 'l' ? sprawdzIlosc(w, f) : f.k === 'r' ? (w.trim() ? sprawdzRownanie(w, f.v) : { ok: false, msg: 'Brak odpowiedzi.' }) : f.k === 'w' ? sprawdzWzor(w, f.v) : sprawdzTekst(w, f.v); });
    const wsz = cz.every(c => c.ok); let p = licz(cz.flatMap(c => c.czesci || [c.ok]));
    if (z.k && !wsz) { p = cz.some(c => c.blisko) ? Math.max(0, z.p - 1) : Math.min(p, z.p - 1); if (z.f.length === 1 && !cz[0].blisko) p = 0; return { p, cz, samo: z.p > 1 }; }
    return { p, cz };
  }
  return { p: 0, cz: [], samo: true };
}
export const autoOcena = z => !(z.typ === 'otwarte' || (z.typ === 'pola' && z.k));

export function panelSamo(z, start, zmiana) {
  const nm = 'samo-' + z.id; const K = [...(z.k || []), [0, 'żadne z powyższych albo brak rozwiązania']];
  const d = h('div.samo', { role: 'radiogroup', 'aria-label': 'Ile punktów' }, h('p', {}, h('b', {}, 'Porównaj swój tok rozwiązania z wzorcem. Ile punktów?')), K.map(([p, t]) => h('label', {}, h('input', { type: 'radio', name: nm, value: p, checked: p === start, onchange: () => { d.classList.remove('brak'); zmiana(p); } }), h('span', { html: `<b>${pkt(p)}</b>: ${t}` })))); return d;
}
