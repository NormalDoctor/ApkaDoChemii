// Rozwiązuje każde zadanie w przeglądarce tak jak na telefonie: klawiaturą aplikacji i przyciskami, bez wpisywania z zewnątrz.
// Sprawdza, że odpowiedź daje komplet punktów, na klawiaturze jest każdy potrzebny znak, nic nie wystaje, a przyciski są dość duże.
// Uruchomienie: python3 -m http.server 8123, a potem node narzedzia/test-dotyk.mjs [szerokość]. Playwright: zainstalowany albo wskazany w PLAYWRIGHT.
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const b = await chromium.launch(); const U = process.env.ADRES || 'http://localhost:8123/'; const SZ = +(process.argv[2] || 360);
const c = await b.newContext({ serviceWorkers: 'block', viewport: { width: SZ, height: 740 }, hasTouch: true, isMobile: true }); const p = await c.newPage(); p.on('pageerror', e => console.log('PAGEERR', e.message, e.stack?.split('\n')[1])); await p.goto(U + '#/dzis'); await p.waitForTimeout(400);
const R = await p.evaluate(async () => {
  const { zadanie, ocen, czyPelne } = await import('./zadanie.js'), { ladnie, porzadek } = await import('./chem.js'), { tekst } = await import('./dom.js'); const T = await (await fetch('dane/tresc.json')).json();
  const E = document.querySelector('#ekran'), zle = [], st = { zad: 0, klaw: 0, wst: 0, wpisane: 0, naj: 99 }; document.querySelector('#nawigacja').style.display = 'none'; const B = (id, m) => zle.push(id + ': ' + m); const spij = ms => new Promise(r => setTimeout(r, ms));
  const klik = (id, a, x) => { const K = document.querySelector('#klawiatura'); let e = [...K.querySelectorAll(`[data-a="${a}"]`)].filter(q => (x == null || q.dataset.x === String(x)) && q.offsetParent && !q.disabled)[0]; if (!e && a === 'znak') { klik(id, 'inne'); e = [...K.querySelectorAll('.kt button')].find(q => q.dataset.x === x); } if (!e) { B(id, `brak klawisza ${a} ${x}`); return; } st.klaw++; e.click(); };
  const cele = (id, w) => w.querySelectorAll('button,input,textarea,label').forEach(e => { if (!e.offsetParent) return; const r = e.getBoundingClientRect(); if (e.tagName !== 'LABEL') { if (r.height < 39.5 || r.width < 38) B(id, `mały cel ${Math.round(r.width)}×${Math.round(r.height)} ${e.className || e.textContent}`); st.naj = Math.min(st.naj, r.height); } if (r.right > innerWidth + 1) B(id, 'wystaje ' + e.textContent); });
  for (const z of [...T.tematy.flatMap(t => t.z), ...T.egz.flatMap(t => t.z)]) {
    st.zad++; let o = null; const k = zadanie(z, { zmiana: x => { o = x; }, kartka: true }); E.replaceChildren(k.el); cele(z.id, k.el); if (document.documentElement.scrollWidth > innerWidth) B(z.id, 'strona szersza niż ekran');
    if (z.typ !== 'otwarte') { const n = k.wskaz(), ile = z.typ === 'abcd' ? 1 : (z.z || z.l || z.f).length; if (n !== ile || k.el.querySelectorAll('.brak').length !== ile) B(z.id, `wskaż braki: ${n} z ${ile}`); }
    if (z.typ === 'abcd') k.el.querySelectorAll('.opc button')[z.d].click();
    else if (z.typ === 'pf') k.el.querySelectorAll('.pf li').forEach((l, i) => l.querySelectorAll('button')[z.d[i] ? 0 : 1].click());
    else if (z.typ === 'wybor') { const W = [...k.el.querySelectorAll('.wyb')]; W.forEach((w, i) => w.querySelectorAll('button')[z.l[i].d].click()); }
    else if (z.typ === 'pary') z.d.forEach(d => k.el.querySelectorAll('.odp button')[d].click());
    else if (z.typ === 'otwarte') { k.el.querySelector('.nk').click(); if (o !== '(rozwiązanie na kartce)') B(z.id, 'na kartce'); k.el.querySelector('.nk').click(); if (o !== '') B(z.id, 'na kartce, cofnięcie'); }
    else for (const [i, f] of z.f.entries()) {
      const pole = k.el.querySelectorAll('.pole')[i];
      if (f.o) { [...pole.querySelectorAll('.wyb button')].find(x => x.textContent.replace('−', '-') === f.v[0].replace('−', '-')).click(); continue; }
      if (f.k === 'g') { // wykres: podpisy osi, skala i stuknięcie w każdy punkt
        const O = [...pole.querySelectorAll('.osw')]; O[0].querySelectorAll('button')[f.x.t].click(); O[1].querySelectorAll('button')[f.y.t].click(); if (f.s) O[2].querySelectorAll('button')[f.s.indexOf(f.y.k)].click();
        const s = pole.querySelector('.rysuj'), r = s.getBoundingClientRect(), m = r.width / 380; for (const [x, y] of f.v) { const q = { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', clientX: r.left + (54 + (x - f.x.a) / (f.x.b - f.x.a) * 312) * m, clientY: r.top + (272 - (y - f.y.a) / (f.y.b - f.y.a) * 260) * m }; s.dispatchEvent(new PointerEvent('pointerdown', q)); s.dispatchEvent(new PointerEvent('pointerup', q)); } st.wykresy = (st.wykresy || 0) + 1; continue;
      }
      const p = pole.querySelector('input,textarea'); p.focus();
      if (f.k === 't') { // litery z klawiatury telefonu, wartościowość z przycisków
        st.wst++; for (const cz of f.v[0].split(/(\([IVX]+\))/)) { if (!cz) continue; if (/^\(/.test(cz)) { const r = [...pole.querySelectorAll('.rz button')].find(x => x.textContent === cz); if (r) r.click(); else B(z.id, 'brak przycisku ' + cz); } else { p.value += cz; p.dispatchEvent(new Event('input', { bubbles: true })); } } if (p.value !== f.v[0]) B(z.id, `nazwa „${p.value}” zamiast „${f.v[0]}”`); continue;
      }
      if (f.k === 'l') { const t = String(+f.v.toPrecision(8)).replace('.', ','), u = f.u; for (const x of t) x === ',' ? klik(z.id, 'przecinek') : x === '-' ? klik(z.id, 'minus') : klik(z.id, 'cyfra', x); if (u) klik(z.id, 'jedn', u); const cel = t.replace('-', '−') + (u ? ' ' + u : ''); if (p.value !== cel) B(z.id, `liczba „${p.value}” zamiast „${cel}”`); st.wpisane++; continue; }
      const cel = porzadek(ladnie(f.v[0]), f.k === 'r'); // wzory i równania
      for (const m of cel.matchAll(/ ([+→⇄]) |e⁻|[⁰¹²³⁴-⁹]*[⁺⁻]|[A-Z][a-z]?|[₀-₉]|\d|\S/g)) { const s = m[0]; if (m[1]) klik(z.id, 'dzialanie', m[1] === '⇄' ? '→' : m[1]); else if (/^[₀-₉]$/.test(s)) klik(z.id, 'cyfra', '₀₁₂₃₄₅₆₇₈₉'.indexOf(s)); else if (/^\d$/.test(s)) klik(z.id, 'cyfra', s); else klik(z.id, 'znak', s); }
      if (p.value !== cel) B(z.id, `wzór „${p.value}” zamiast „${cel}”`); st.wpisane++;
      for (const m of cel.matchAll(/(?<=[A-Za-z)])[₀-₉](?![₀-₉])([⁰¹²³⁴-⁹]*[⁺⁻])?( ?)/g)) { // zapomniany indeks: kursor tuż za symbolem, za ładunkiem i za odstępem
        const bez = cel.slice(0, m.index) + cel.slice(m.index + 1), q = (m[1] || '').length; for (const k of new Set([m.index, m.index + q, m.index + q + m[2].length])) { p.value = bez; p.setSelectionRange(k, k); klik(z.id, 'cyfra', '₀₁₂₃₄₅₆₇₈₉'.indexOf(m[0][0])); st.indeksy = (st.indeksy || 0) + 1; if (p.value !== cel) B(z.id, `indeks dopisany w ${k}: „${p.value}” zamiast „${cel}”`); }
      }
      p.value = cel; p.dispatchEvent(new Event('input', { bubbles: true }));
    }
    document.activeElement?.blur?.();
    if (z.typ !== 'otwarte') { if (!czyPelne(z, o)) B(z.id, 'niepełne ' + JSON.stringify(o)); if (k.wskaz()) B(z.id, 'wskazuje braki przy pełnej odpowiedzi'); const w = ocen(z, o); if (w.p !== z.p) B(z.id, `punkty ${w.p} z ${z.p} ${JSON.stringify(o)} ${JSON.stringify(w.cz)}`); k.pokaz(w); if (k.el.querySelector('.nie,.oc.nie')) B(z.id, 'oznaczone jako błąd'); if (document.documentElement.scrollWidth > innerWidth) B(z.id, 'po sprawdzeniu szersza niż ekran'); }
    if (st.zad % 40 === 0) await spij(0);
  }
  return { zle, st };
});
console.log(JSON.stringify(R.st)); console.log(R.zle.length ? R.zle.length + ' problemów\n' + R.zle.slice(0, 60).join('\n') : 'wszystkie zadania da się rozwiązać dotykiem'); await b.close(); process.exit(R.zle.length ? 1 : 0);
