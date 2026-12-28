// Rysowanie wykresu: prawdziwe stuknięcia, przeciąganie, mysz, strzałki, zmiana skali, zapis i ocena.
// Uruchomienie: python3 -m http.server 8123, a potem node narzedzia/test-wykres.mjs. Playwright: zainstalowany albo wskazany w PLAYWRIGHT.
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const U = process.env.ADRES || 'http://localhost:8123/', b = await chromium.launch(); let ile = 0, zle = 0;
const t = (n, w, o = true) => { ile++; if (JSON.stringify(w) !== JSON.stringify(o)) { zle++; console.log('BŁĄD', n, JSON.stringify(w), 'zamiast', JSON.stringify(o)); } };
async function strona(szer, dotyk, motyw) {
  const c = await b.newContext({ serviceWorkers: 'block', viewport: { width: szer, height: 760 }, hasTouch: dotyk, isMobile: dotyk }), p = await c.newPage(); p.on('pageerror', e => { zle++; console.log('PAGEERR', e.message); });
  await p.goto(U + '#/dzis'); if (motyw) await p.evaluate(m => { document.documentElement.dataset.motyw = m; }, motyw); await p.waitForTimeout(250); return p;
}
const wstaw = (p, id, odp) => p.evaluate(async ([id, odp]) => {
  const { zadanie, ocen } = await import('./zadanie.js'), T = await (await fetch('dane/tresc.json')).json(), z = [...T.tematy, ...T.egz].flatMap(t => t.z).find(z => z.id === id);
  document.querySelector('#nawigacja').style.display = 'none'; window.o = odp || null; window.k = zadanie(z, { odp, zmiana: x => { window.o = [...x]; } }); window.oc = () => ocen(z, window.o); window.z = z; document.querySelector('#ekran').replaceChildren(window.k.el); return z.f[0];
}, [id, odp]);
// piksele na stronie dla wartości (x, y) przy danej skali osi pionowej
const gdzie = (p, f, sk, x, y) => p.evaluate(([f, sk, x, y]) => { const r = document.querySelector('.rysuj').getBoundingClientRect(), s = r.width / 380, D = Math.round((f.y.b - f.y.a) / f.y.k); return [r.left + (54 + (x - f.x.a) / (f.x.b - f.x.a) * 312) * s, r.top + (318 - 46 - (y - f.y.a) / (sk * D) * 260) * s]; }, [f, sk, x, y]);
const chip = async (p, rzad, tekst, dotyk) => { const q = p.locator('.osw').nth(rzad).locator('button', { hasText: tekst }); dotyk ? await q.tap() : await q.click(); };
const stan = p => p.evaluate(() => window.o?.[0]);

for (const [szer, dotyk] of [[360, true], [820, true], [1280, false]]) {
  const p = await strona(szer, dotyk), f = await wstaw(p, 'II-02-13'), n = `${szer}: `; const stuk = async ([x, y]) => dotyk ? p.touchscreen.tap(x, y) : p.mouse.click(x, y);
  await p.locator('.rysuj').scrollIntoViewIfNeeded();
  await stuk(await gdzie(p, f, 20, 20, 32)); t(n + 'bez skali nie ma punktu', await stan(p) ?? null, null); t(n + 'podpowiedź o skali', await p.locator('.wsk').textContent(), 'Najpierw wybierz skalę osi pionowej.');
  await chip(p, 0, 'Temperatura', dotyk); await chip(p, 1, 'Rozpuszczalność', dotyk); await chip(p, 2, /^co 20$/, dotyk); await p.locator('.rysuj').scrollIntoViewIfNeeded();
  for (const [x, y] of f.v) await stuk(await gdzie(p, f, 20, x, y));
  t(n + 'punkty', (await stan(p)).split('|')[3], f.v.map(q => q.join(';')).join(' '));
  // przesunięcie punktu: przeciągnięcie albo strzałki i powrót
  const [x1, y1] = await gdzie(p, f, 20, 30, 46), [x2, y2] = await gdzie(p, f, 20, 30, 70);
  if (dotyk) { const s = await p.context().newCDPSession(p); const r = (typ, x, y) => s.send('Input.dispatchTouchEvent', { type: typ, touchPoints: typ === 'touchEnd' ? [] : [{ x, y }] }); const przed = await p.evaluate(() => scrollY); await r('touchStart', x1, y1); for (let i = 1; i <= 8; i++) await r('touchMove', x1, y1 + (y2 - y1) * i / 8); await r('touchEnd'); t(n + 'przeciąganie punktu nie przewija strony', await p.evaluate(() => scrollY), przed); }
  else { await p.mouse.move(x1, y1); await p.mouse.down(); await p.mouse.move((x1 + x2) / 2, (y1 + y2) / 2, { steps: 4 }); await p.mouse.move(x2, y2, { steps: 4 }); await p.mouse.up(); }
  t(n + 'przeciągnięty', (await stan(p)).includes('30;70')); t(n + 'zły punkt zabiera punkt', await p.evaluate(() => window.oc().cz[0].czesci), [true, false]);
  const kol = p.locator('.przes button'); for (let i = 0; i < 12; i++) dotyk ? await kol.nth(2).tap() : i % 2 ? await kol.nth(2).click() : await p.locator('.rysuj').press('ArrowDown'); t(n + 'strzałki', (await stan(p)).includes('30;46'));
  // usunięcie i ponowne postawienie, punkt nad tą samą wartością zastępuje poprzedni
  dotyk ? await kol.nth(4).tap() : await kol.nth(4).click(); t(n + 'usunięty', (await stan(p)).includes('30;'), false); await p.locator('.rysuj').scrollIntoViewIfNeeded(); await stuk(await gdzie(p, f, 20, 30, 90)); await stuk(await gdzie(p, f, 20, 30, 46)); t(n + 'jeden punkt nad wartością', (await stan(p)).split('|')[3].split(' ').length, 7);
  // za mała skala: ostrzeżenie, a punkty wracają po zmianie
  await chip(p, 2, /^co 10$/, dotyk); t(n + 'ostrzeżenie o skali', (await p.locator('.wsk').textContent()).startsWith('Część punktów')); t(n + 'zła skala w ocenie', await p.evaluate(() => window.oc().cz[0].msg.includes('nie mieści się') || window.oc().cz[0].ok)); await chip(p, 2, /^co 20$/, dotyk); t(n + 'komplet', await p.evaluate(() => window.oc().cz[0].ok));
  t(n + 'nic nie wystaje', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); t(n + 'duże przyciski', await p.evaluate(() => [...document.querySelectorAll('.rysw button')].every(b => b.getBoundingClientRect().height >= 42)));
  if (dotyk) { await p.evaluate(() => scrollTo(0, 0)); const r0 = await p.evaluate(() => { document.body.style.minHeight = '2400px'; return document.querySelector('.rysuj').getBoundingClientRect(); }), s = await p.context().newCDPSession(p), ilePkt = (await stan(p)).split(' ').length, X = r0.left + r0.width * .2, Y = Math.min(700, r0.top + r0.height * .5); const r = (typ, x, y) => s.send('Input.dispatchTouchEvent', { type: typ, touchPoints: typ === 'touchEnd' ? [] : [{ x, y }] }); await r('touchStart', X, Y); for (let i = 1; i <= 10; i++) { await r('touchMove', X, Y - i * 20); await p.waitForTimeout(10); } await r('touchEnd'); await p.waitForTimeout(200); t(n + 'przeciągnięcie pustego miejsca nie stawia punktu', (await stan(p)).split(' ').length, ilePkt); }
  // wynik i zapis
  await p.evaluate(() => { window.k.pokaz(window.oc()); }); t(n + 'po sprawdzeniu dobrze', await p.locator('.pole .oc').first().textContent(), '✓ dobrze'); const s1 = await stan(p); await stuk(await gdzie(p, f, 20, 5, 100)); t(n + 'po sprawdzeniu nie da się rysować', await stan(p), s1);
  const w = await stan(p); await wstaw(p, 'II-02-13', [w, '75 g']); t(n + 'wczytany zapis', await p.evaluate(() => window.k.odp()[0]), w); t(n + 'komplet punktów po wczytaniu', await p.evaluate(() => { window.o = window.k.odp(); return window.oc().p === window.z.p; }));
  // zamienione osie i błędny punkt: komunikat i poprawny wykres
  await wstaw(p, 'II-02-13', ['1|2|1|0;14 10;22 20;32 30;60 40;64 50;86 60;110'.replace('1|2|1', `${f.y.t}|${f.x.t}|1`), '75 g']); await p.evaluate(() => { window.o = window.k.odp(); window.k.pokaz(window.oc()); }); t(n + 'zamienione osie', (await p.locator('.pole .oc').first().textContent()).includes('zamienione')); t(n + 'widać poprawny wykres', await p.locator('.rysuj .wz').count(), 1); t(n + 'jeden krzyżyk', await p.locator('.rysuj .zl').count(), 1);
  await p.context().close();
}
console.log(zle ? `${zle} błędów z ${ile}` : `wykres: ${ile} sprawdzeń przeszło`); await b.close(); process.exit(zle ? 1 : 0);
