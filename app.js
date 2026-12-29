import { h, $, pkt, odm, powiadom, schowaj, kopiuj, pytanie, karta } from './dom.js';
import { zadanie, ocen, autoOcena, czyPelne, czyPuste, panelSamo } from './zadanie.js';
import * as P from './postep.js';
import * as Sync from './sync.js';
import * as Egz from './egzamin.js';
import * as N from './notatki.js';
import * as Notatnik from './notatnik.js';
import * as Hist from './historia.js';
import { przegladZestawu } from './przeglad.js';
import { tablice, oknoTablic } from './tablice.js';
import { KONKURS } from './konfiguracja.js';
import { zamknij } from './klawiatura.js';

const IK = { dzis: '<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/><path d="M9 15l2 2 4-4"/>', tematy: '<path d="M3 4h5v7H3zM10 4h5v7h-5zM17 4h4v7h-4zM3 13h5v7H3zM10 13h5v7h-5zM17 13h4v7h-4z"/>', egzaminy: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h5"/>', tablice: '<path d="M3 5h18v14H3zM3 10h18M3 14.5h18M9 5v14M15 5v14"/>', postep: '<path d="M4 20V4M4 20h16M8 16v-4M12.500 16V8M17 16V5"/>' };
const NAW = [['dzis', 'Dziś'], ['tematy', 'Tematy'], ['egzaminy', 'Egzaminy'], ['tablice', 'Tablice'], ['postep', 'Postęp']];
let T; const ekran = $('#ekran'), WZ = {};
const motyw = () => { const m = P.LS.get('chemia.motyw') || 'auto'; const c = m === 'ciemny' || (m === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches); document.documentElement.dataset.motyw = c ? 'ciemny' : 'jasny'; }; motyw(); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', motyw);
const minut = html => Math.max(2, Math.round(html.replace(/<svg.*?<\/svg>/gs, '').replace(/<[^>]+>/g, ' ').split(/\s+/).length / 150));
const wstecz = (href, n) => h('a.wstecz', { href }, '‹ ' + n);

const dziel = n => n.replace('twórczość', '\u00adtwórczość'); // długa nazwa łamie się w dobrym miejscu
const kafelek = (t, duzy) => { const p = P.opanowanie(t), at = { 'data-p': P.poziom(p), 'aria-label': `${t.n}, opanowanie ${p}%` }, dz = [h('span.lp', {}, t.nr), h('span.pr', {}, P.zrobione(t) ? p + '%' : ''), h('span.sy', {}, t.sym), h('span.na', {}, dziel(t.n))]; return duzy ? h('div.kaf.duzy', at, dz.slice(0, 3)) : h('a.kaf', { href: `#/t/${t.id}`, ...at }, dz); };
const skala = () => h('div', {}, h('div.skala', { 'aria-hidden': 'true' }, [['#C9372C', '1%'], ['#EE8A1D', '25%'], ['#F3C81C', '45%'], ['#37802F', '60%'], ['#177F7A', '75%'], ['#2467B3', '85%, próg'], ['#5A3A93', '100%']].map(([c, n]) => h('span', {}, h('i', { style: 'background:' + c }), n))), h('p.maly.dim', {}, 'Kolor kafelka to opanowanie tematu, jak na papierku wskaźnikowym. Biały temat jeszcze czeka.'));
const uklad = e => h('div.uklad', {}, T.tematy.filter(t => t.etap === e).map(t => kafelek(t)));

// --- zachęta do instalacji: znika po instalacji albo po ukryciu ---
let instaluj = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); instaluj = e; const x = $('#instalacja'); if (x) x.replaceWith(instalacja() || ''); });
function instalacja() {
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone || P.LS.get('chemia.inst')) return null;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const ukryj = () => { P.LS.set('chemia.inst', '1'); $('#instalacja')?.remove(); };
  return h('aside.zap', { id: 'instalacja', style: 'margin-top:20px' }, h('p', {}, h('b', {}, 'Zainstaluj aplikację, żeby działała bez internetu. '), ios ? 'W Safari stuknij „Udostępnij”, a potem „Do ekranu początkowego”. Ucz się z ikony, bo na iPadzie i iPhonie postęp z ikony i z Safari zapisuje się osobno.' : instaluj ? 'Dostanie własną ikonę na ekranie.' : 'W menu przeglądarki wybierz „Zainstaluj aplikację” albo „Dodaj do ekranu głównego”.'),
    h('div.rzad', { style: 'margin:0' }, instaluj ? h('button.btn.gl', { onclick: async () => { instaluj.prompt(); const w = await instaluj.userChoice.catch(() => null); if (w?.outcome === 'accepted') ukryj(); } }, 'Zainstaluj') : null, h('button.btn.pod', { onclick: ukryj }, instaluj ? 'Nie teraz' : 'Ukryj')));
}
function dzis() {
  const D = P.dniDoKonkursu(), nd = niedokonczone(), zr = P.dzisZrobione(); // zaczęte testy mają własne karty, więc znikają z planu
  const plan = P.planDnia(T.tematy, T.egz.length).filter(p => !(p.typ === 'diag' && otwarta('test')) && !(p.typ === 'pow' && otwarta('pow')) && !(p.typ === 'egz' && Egz.wToku(p.nr)));
  const w = (t, o, href, b, ok) => h('li' + (ok ? '.ok' : ''), {}, h('div', {}, h('div.t', {}, t), h('div.o', { html: o })), h('a.btn' + (ok ? '.pod' : '.gl'), { href }, b));
  return h('div', {}, h('h1', {}, D > 1 ? `Do rejonowego zostało ${odm(D, 'dzień', 'dni', 'dni')}` : D === 1 ? 'Jutro etap rejonowy' : D === 0 ? 'Dziś etap rejonowy' : 'Po etapie rejonowym'),
    h('p.dim', { style: 'margin:6px 0 0' }, D >= 0 ? 'Wtorek, 12 stycznia, godzina 11:00' : 'Tematy i egzaminy zostają do powtórek.'),
    nd.length ? h('section', {}, h('h2', {}, 'Niedokończone'), nd.map(karta)) : null, instalacja(), h('h2', {}, 'Plan na dziś'), zr ? h('p.dim', { style: 'margin:-4px 0 0' }, `Rozwiązane dziś: ${odm(zr, 'zadanie', 'zadania', 'zadań')}`) : null,
    h('ol.plan', {}, plan.map(p => p.typ === 'diag' ? w('Test diagnostyczny', '25 krótkich zadań, około 30 minut. Ustawi kolejność tematów.', '#/test', 'Zacznij')
      : p.typ === 'pow' ? w('Powtórka', `${odm(p.ile, 'zadanie', 'zadania', 'zadań')} do odświeżenia`, '#/powtorka', 'Powtórz')
      : p.typ === 'egz' ? w(`Próbny egzamin ${p.nr}`, '90 minut, 40 punktów', `#/egzamin/${p.nr}`, 'Otwórz')
      : p.typ === 'notatki' ? w('Notatki i tablice', 'Przejrzyj notatki z obu etapów. Dziś już nic nowego.', '#/notatki', 'Otwórz')
      : w(p.t.n, p.t.krotko, `#/t/${p.t.id}`, p.gotowe ? 'Zajrzyj' : P.stan().l[p.t.id] ? 'Zadania' : 'Lekcja', p.gotowe))), Hist.ostatnie(H),
    h('h2', {}, 'Etap II'), uklad(2), h('h2', {}, 'Etap I'), T.tematy.some(t => t.etap === 1) ? uklad(1) : h('p.dim', {}, 'Lekcje etapu I są w przygotowaniu.'), skala());
}
function tematy() {
  const l = e => h('ul.lista', {}, T.tematy.filter(t => t.etap === e).map(t => h('li', {}, h('a', { href: `#/t/${t.id}` }, h('span', {}, h('b', {}, `${t.nr}. ${t.n}`), h('br'), h('span.dim.maly', { html: t.krotko })), h('span.pr', {}, P.zrobione(t) ? P.opanowanie(t) + '%' : `${t.z.length} zadań`)))));
  return h('div', {}, h('h1', {}, 'Tematy'), h('div.rzad', {}, h('a.btn', { href: '#/notatki' }, 'Notatki do powtórki'), h('a.btn', { href: '#/moje' }, 'Moje notatki')), h('h2', {}, 'Etap II, rejonowy'), l(2), h('h2', {}, 'Etap I, szkolny'), l(1), T.dosw.length ? h('div', {}, h('h2', {}, 'Doświadczenia z programu'), h('ul.lista', {}, T.dosw.map(d => h('li', {}, h('a', { href: `#/d/${d.nr}` }, h('b', { html: `${d.nr}. ${d.n}` }), h('span.pr', {}, P.stan().x[d.nr] ? '✓' : '')))))) : null);
}
function temat(id) {
  const t = T.tematy.find(q => q.id === id); if (!t) return brak(); const ot = otwarta(id), z = P.zrobione(t), dob = t.z.filter(q => P.stan().z[q.id]?.[2] >= 1).length, D = T.dosw.filter(d => d.temat === id);
  return h('div', {}, wstecz('#/tematy', 'Tematy'), h('div.glowa', {}, kafelek(t, 1), h('div', {}, h('h1', {}, dziel(t.n)), h('p.dim', { style: 'margin:8px 0 0', html: t.krotko }))),
    h('ul.lista', {}, h('li', {}, h('a', { href: `#/t/${id}/lekcja` }, h('b', {}, 'Lekcja'), h('span.pr', {}, P.stan().l[id] ? 'przeczytana' : `około ${minut(t.lekcja)} min`))), h('li', {}, h('a', { href: `#/t/${id}/notatka` }, h('b', {}, 'Notatka do powtórki'), h('span.pr', {}, '1 min'))), h('li', {}, h('a', { href: `#/t/${id}/zadania` }, h('b', {}, 'Zadania'), h('span.pr', {}, z ? `dobrze ${dob} z ${t.z.length}` : `${t.z.length} zadań`))), z ? h('li', {}, h('a', { href: `#/t/${id}/przeglad` }, h('b', {}, 'Rozwiązane zadania'), h('span.pr', {}, z))) : null, D.map(d => h('li', {}, h('a', { href: `#/d/${d.nr}` }, h('b', { html: `Doświadczenie ${d.nr}: ${d.n}` }), h('span.pr', {}, P.stan().x[d.nr] ? '✓' : ''))))),
    ot ? h('div.rzad', {}, h('a.btn.mal', { href: `#/t/${id}/zadania` }, `Kontynuuj, zadanie ${ot.i + 1} z ${ot.id.length}`), h('button.btn.pod', { onclick: () => { zamknijSesje(id); idz(); } }, 'Odrzuć zestaw')) : h('div.rzad', {}, h('a.btn.mal', { href: `#/t/${id}/${P.stan().l[id] ? 'zadania' : 'lekcja'}` }, P.stan().l[id] ? (z && z < t.z.length ? 'Rozwiązuj dalej' : 'Rozwiąż zadania') : 'Zacznij od lekcji')));
}
const lekcja = id => { const t = T.tematy.find(q => q.id === id); if (!t) return brak(); return h('div', {}, wstecz(`#/t/${id}`, t.n), h('h1', {}, t.n), h('article.tresc', { style: 'margin-top:16px', html: t.lekcja }), h('div.rzad', {}, h('button.btn.mal', { onclick: () => { P.zmien(s => { s.l[id] = Date.now(); }); location.hash = `#/t/${id}/zadania`; } }, 'Przeczytane, przejdź do zadań'), h('a.btn.pod', { href: `#/t/${id}/notatka` }, 'Notatka'))); };
const notatka = id => { const t = T.tematy.find(q => q.id === id); if (!t) return brak(); return h('div', {}, wstecz(`#/t/${id}`, t.n), h('h1', {}, 'Notatka: ' + t.n), h('article.tresc', { style: 'margin-top:16px', html: t.notatka }), h('div.rzad', {}, h('a.btn.gl', { href: `#/t/${id}/zadania` }, 'Zadania'), h('a.btn.pod', { href: `#/t/${id}/lekcja` }, 'Pełna lekcja'))); };
const notatki = () => h('div', {}, wstecz('#/tematy', 'Tematy'), h('h1', {}, 'Notatki do powtórki'), [2, 1].map(e => [h('h2', {}, e === 2 ? 'Etap II' : 'Etap I'), T.tematy.filter(t => t.etap === e).map(t => h('details', {}, h('summary', {}, `${t.nr}. ${t.n}`), h('article.tresc', { html: t.notatka })))]));
// Własne notatki z zadań, najnowsze na górze. Treść wczytuje się dopiero po rozwinięciu.
const dataSl = m => new Date(m).toLocaleDateString('pl', { day: 'numeric', month: 'long' });
function moje() {
  const L = N.spis().filter(({ id }) => wszystkie().has(id)).map(({ id, m }) => { const { z, t } = wszystkie().get(id); return { id, m, z, n: `${t.n}, zadanie ${id.split('-').pop()}` }; });
  return h('div', {}, wstecz('#/tematy', 'Tematy'), h('h1', {}, 'Moje notatki'), L.length ? h('ul.lista', { style: 'margin-top:14px' }, L.map(({ id, m, z, n }) => {
    const c = h('div'), d = h('details.mn', { ontoggle: async () => {
      if (!d.open || c.firstChild) return; const q = await N.czytaj(id); if (!q) return c.replaceChildren(h('p.dim', {}, 'Ta notatka powstała na innym urządzeniu. Pobierze się po połączeniu z internetem.'));
      c.replaceChildren(h('div.tresc', { html: z.q }), ...[q, q.p].filter(x => !N.pusta(x)).flatMap((x, i, A) => [A.length > 1 ? h('h3', {}, i ? 'Wcześniejsza, ' + dataSl(x.m) : dataSl(x.m)) : null, Notatnik.podglad(x, id, n)]).filter(Boolean));
    } }, h('summary', {}, h('span', {}, n), h('span.pr', {}, dataSl(m))), c); return h('li', {}, d);
  })) : h('p', { style: 'margin-top:12px' }, 'Nie ma tu jeszcze notatek. Zrobisz je przy każdym zadaniu, przyciskiem „Notatki”.'));
}
function dosw(nr) {
  const d = T.dosw.find(q => q.nr === nr); if (!d) return brak(); const b = h('article.tresc', { html: d.b }), c = h('div');
  c.append(h('p', {}, 'Zanim odkryjesz wynik, powiedz na głos, co zobaczysz, i zapisz równania reakcji.'), h('button.btn.gl', { onclick: () => { P.zmien(s => { s.x[nr] = Date.now(); }); c.replaceChildren(b); } }, 'Pokaż obserwacje i wnioski'));
  return h('div', {}, wstecz('#/tematy', 'Tematy'), h('h1', { html: `Doświadczenie\u00a0${d.nr}. ${d.n}` }), h('article.tresc', { style: 'margin-top:14px', html: d.a }), c, h('div.rzad', { style: 'margin-top:26px' }, d.temat ? h('a.btn', { href: `#/t/${d.temat}` }, 'Temat: ' + (T.tematy.find(t => t.id === d.temat)?.n || d.temat)) : null, nr < T.dosw.length ? h('a.btn.pod', { href: `#/d/${nr + 1}` }, 'Następne') : null));
}

// --- sesja zadań ---
const wszystkie = () => (WZ.m ||= new Map([...T.tematy, ...T.egz.map(e => ({ id: '', n: `Egzamin ${e.nr}`, z: e.z }))].flatMap(t => t.z.map(z => [z.id, { z, t }]))));
// Zaczęty zestaw zapisuje się po każdej zmianie: lista zadań, miejsce, wyniki i bieżąca odpowiedź (o), także już sprawdzona (sp).
const otwarta = k => { const s = P.stan().s[k]; return s && !s.k && s.id?.length && s.i < s.id.length && s.id.every(i => wszystkie().has(i)) ? s : null; };
const zamknijSesje = k => P.zmien(s => { s.s[k] = { k: 1, m: Date.now() }; });
const H = { get T() { return T; }, zad: id => wszystkie().get(id), otwarta }; // to, czego potrzebuje historia
function niedokonczone() {
  const S = P.stan().s, K = Egz.niedokonczone(T, idz), d = otwarta('test'), opis = s => `Zadanie ${s.i + 1} z ${s.id.length}`;
  if (d) K.push({ tytul: 'Test diagnostyczny', opis: opis(d), m: d.m, dalej: () => { location.hash = '#/test'; }, odrzuc: async () => { if (await pytanie('Odrzucić test?', 'Odpowiedzi z tego testu znikną i nie wpłyną na postęp.', 'Odrzuć test', 'Zostaw')) { P.usunZestaw(d.h); zamknijSesje('test'); powiadom('Test odrzucony.'); idz(); } } });
  const z = Object.keys(S).filter(k => k !== 'test' && otwarta(k)).sort((a, b) => S[b].m - S[a].m)[0]; // z zestawów zadań tylko ostatni, reszta czeka w tematach
  if (z) K.push({ tytul: (z === 'pow' || z === 'pop' ? '' : 'Zadania: ') + Hist.nazwaZestawu(T, z), opis: opis(S[z]) + '. Wyniki rozwiązanych już się liczą.', co: '', dalej: () => { location.hash = Hist.droga(z); }, odrzuc: () => { zamknijSesje(z); idz(); } });
  return K;
}
function sesja(ids, { klucz, tytul, wroc, koniec, diag, mieszane } = {}) {
  let wzn = otwarta(klucz); if (wzn) ids = wzn.id;
  const L = ids.map(i => wszystkie().get(i)).filter(Boolean), wyn = wzn ? [...wzn.w] : []; let i = wzn ? wzn.i : 0; ids = L.map(q => q.z.id); const zest = wzn?.h || P.nowyZestaw();
  const zapamietaj = (o = null, sp = 0) => P.zmien(s => { s.s[klucz] = { id: ids, i, w: [...wyn], o, sp, h: zest, m: Date.now() }; });
  if (!L.length) return h('div', {}, wstecz(wroc, 'Wróć'), h('h1', {}, 'Nic do powtórki'), h('p', { style: 'margin-top:12px' }, 'Wszystkie zadania są odświeżone. Wróć tu jutro albo weź następny temat.'), h('div.rzad', {}, h('a.btn.gl', { href: '#/dzis' }, 'Plan na dziś')));
  document.body.classList.add('skupienie'); const el = h('div'); let klawisze = null;
  const naKlawisz = e => { if (el.isConnected) klawisze?.(e); else document.removeEventListener('keydown', naKlawisz); }; document.addEventListener('keydown', naKlawisz);
  const pokaz = () => {
    if (i >= L.length) return podsum(); const { z, t } = L[i]; let g = false, oc = null, samoP = null;
    const odp = wzn?.o ?? undefined, bylo = wzn?.sp, nr = i; wzn = null;
    const k = zadanie(z, { odp, zmiana: o => { if (g || nr !== i) return; schowaj(); nw.hidden = czyPelne(z, o); zapamietaj(Array.isArray(o) ? [...o] : o); } });
    // „Sprawdź” działa zawsze: przy niepełnej odpowiedzi pokazuje, czego brakuje. „Nie wiem” znika, gdy odpowiedź jest pełna.
    const spr = h('button.btn.mal', { onclick: () => g ? (oc.samo && samoP == null ? doOceny() : dalej()) : probuj() }, z.typ === 'otwarte' ? 'Pokaż rozwiązanie' : 'Sprawdź'), wy = h('div'), nw = h('button.btn.pod', { onclick: () => sprawdz() }, 'Nie wiem'); nw.hidden = czyPelne(z, k.odp());
    const nota = { id: z.id, a: P.stan().z[z.id]?.[1] || 0, zad: k.el, wstaw: k.dopisz }, nazwa = `${t.n}, zadanie ${z.id.split('-').pop()}`, nt = Notatnik.guzik(nota); if (Notatnik.otwarte()) Notatnik.otworz(nota);
    const probuj = () => { const n = k.wskaz(); if (!n || z.typ === 'otwarte') sprawdz(); else powiadom(z.typ === 'abcd' ? 'Zaznacz odpowiedź albo wybierz „Nie wiem”.' : `Uzupełnij jeszcze ${odm(n, 'odpowiedź', 'odpowiedzi', 'odpowiedzi')} albo wybierz „Nie wiem”.`); };
    const doOceny = () => { const s = $('.samo', wy); s.classList.add('brak'); s.scrollIntoView({ block: 'center', behavior: 'smooth' }); powiadom('Zaznacz, ile punktów dajesz za to rozwiązanie.'); };
    const zapisz = p => { samoP = p; schowaj(); }; const dalej = () => { const p = oc.samo ? (samoP ?? oc.p) : oc.p; wyn[i] = p / z.p; P.zapiszOdp(zest, klucz, z.id, k.odp(), p / z.p); if (!diag) P.zapiszWynik(z.id, p / z.p); i++; if (i < L.length) zapamietaj(); pokaz(); scrollTo(0, 0); };
    const sprawdz = () => {
      schowaj(); oc = ocen(z, k.odp()); g = true; nw.remove(); const pusta = z.typ !== 'otwarte' && czyPuste(z, k.odp()); k.pokaz(oc); zapamietaj(k.odp(), 1); const peln = oc.p === z.p; samoP = oc.samo && z.typ === 'otwarte' ? null : oc.p;
      const w = h('div.wynik' + (z.typ === 'otwarte' || pusta ? '' : peln ? '.ok' : oc.p ? '' : '.nie'), {}, h('h3', {}, z.typ === 'otwarte' ? 'Rozwiązanie wzorcowe' : pusta ? 'Rozwiązanie' : peln ? 'Dobrze' : oc.p ? `${pkt(oc.p)} z ${z.p}` : 'Nie tym razem'), h('div.tresc', { html: z.w }), oc.samo && !pusta ? panelSamo(z, z.typ === 'otwarte' ? -1 : oc.p, zapisz) : null);
      Notatnik.dawna(z.id, nota.a, z.id, nazwa).then(d => d && w.append(d)).catch(() => { });
      wy.replaceChildren(w); spr.textContent = i === L.length - 1 ? 'Zakończ' : 'Dalej'; spr.className = 'btn gl'; w.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    el.replaceChildren(h('div', { style: 'display:flex;justify-content:space-between;align-items:center' }, h('a.wstecz', { href: wroc, style: 'margin-top:0' }, '‹ ' + (tytul || 'Wróć')), h('button.btn.pod', { onclick: oknoTablic, style: 'min-height:40px;padding:6px 14px' }, 'Tablice')), h('div.pasek', { role: 'img', 'aria-label': `Zadanie ${i + 1} z ${L.length}` }, L.map((_, q) => h('i', { class: q === i ? 't' : wyn[q] == null ? '' : wyn[q] >= 1 ? 'ok' : wyn[q] > 0 ? 'cz' : 'nie' }))),
      h('div.meta', {}, h('span', {}, `Zadanie ${i + 1} z ${L.length}` + (mieszane ? `: ${t.n}` : '')), h('span', {}, pkt(z.p))), k.el, wy, h('div.dol', {}, nw, nt, spr));
    klawisze = e => { // laptop: Enter sprawdza i przechodzi dalej, A–D zaznacza odpowiedź
      const c = e.target.closest?.('button,a,summary,input,textarea,dialog'), opcja = c?.getAttribute('role') === 'radio'; if ((c && !opcja) || e.ctrlKey || e.metaKey || e.altKey || $('dialog[open]')) return;
      if (e.key === 'Enter' && opcja && !g && c.getAttribute('aria-checked') !== 'true') return; // Enter na niezaznaczonej opcji ją zaznacza
      if (e.key === 'Enter') { e.preventDefault(); spr.click(); } else if (z.typ === 'abcd' && !g) { const n = 'abcd'.indexOf(e.key.toLowerCase()); if (n >= 0 && e.key.length === 1) k.el.querySelectorAll('.opc button')[n].click(); }
    };
    if (bylo) sprawdz();
  };
  const podsum = () => { klawisze = null; Notatnik.zamknij(); document.body.classList.remove('skupienie'); const d = wyn.filter(x => x >= 1).length, zle = L.filter((_, q) => wyn[q] < 1); zamknijSesje(klucz);
    if (diag) { L.forEach(({ z }, q) => P.zapiszWynik(z.id, wyn[q])); diag(L, wyn); } // wyniki testu liczą się dopiero po całości
    const odp = new Map((P.stan().h[zest]?.w || []).map(q => [q[0], q[1]])), wraca = L.some(q => !q.z.id.startsWith('E')); // zadania z egzaminów nie trafiają do powtórek
    el.replaceChildren(h('h1', {}, koniec || 'Koniec zestawu'), h('p.duza', { style: 'margin:18px 0 8px' }, `${d} z ${L.length}`), h('p', {}, !zle.length ? 'Wszystko dobrze.' + (wraca ? ' Te zadania wrócą dopiero za kilka dni.' : '') : zle.some(q => !q.z.id.startsWith('E')) ? 'Zadania z błędem wrócą jutro w powtórce.' : 'Zadania z błędem znajdziesz później w „Ostatnio zrobione”.'),
      h('div.rzad', {}, h('a.btn.gl', { href: '#/dzis' }, 'Plan na dziś'), h('a.btn.pod', { href: wroc }, tytul ? 'Wróć do tematu' : 'Wróć'), zle.length ? null : h('a.btn.pod', { href: `#/historia/${zest}` }, 'Przejrzyj odpowiedzi')),
      zle.length ? h('div', {}, h('h2', {}, 'Twoje odpowiedzi'), przegladZestawu(L.map(({ z, t }, q) => ({ z, t, nr: q + 1, tytul: `Zadanie ${q + 1}`, o: odp.get(z.id), r: wyn[q] })), { start: 'zle', mieszane })) : null); };
  pokaz(); return el;
}
const zadaniaTematu = id => { const t = T.tematy.find(q => q.id === id); if (!t) return brak(); const s = P.stan().z, nowe = t.z.filter(z => !s[z.id]), sl = t.z.filter(z => s[z.id] && s[z.id][2] < 1); const L = nowe.length ? nowe : sl.length ? sl : t.z; return sesja(L.map(z => z.id), { klucz: id, tytul: t.n, wroc: `#/t/${id}`, koniec: t.n }); };
const poprawa = () => otwarta('pop') ? sesja([], { klucz: 'pop', mieszane: true, wroc: '#/historia', koniec: 'Poprawa skończona' }) : (location.replace('#/historia'), h('div'));
const powtorka = () => sesja(P.doPowtorki().slice(0, 15), { klucz: 'pow', mieszane: true, wroc: '#/dzis', koniec: 'Powtórka skończona' });
const DIAG_I = ['I-05', 'I-06', 'I-07', 'I-08', 'I-09', 'I-10', 'I-11', 'I-13', 'I-14', 'I-15']; // z etapu I tylko to, co najczęściej wraca na rejonowym
function test() {
  const wyb = [2, 1].flatMap(e => T.tematy.filter(t => t.etap === e && (e === 2 || DIAG_I.includes(t.id))).map(t => t.z.find(z => autoOcena(z) && z.poz === 2 && z.typ !== 'otwarte') || t.z.find(z => autoOcena(z))).filter(Boolean)).map(z => z.id);
  return sesja(wyb, { klucz: 'test', mieszane: true, wroc: '#/dzis', koniec: 'Test diagnostyczny', diag: (L, w) => P.zmien(s => { s.g = { t: Date.now(), w: Object.fromEntries(L.map(({ t }, i) => [t.id, w[i]])) }; delete s.p[P.dzien()]; }) });
}
// --- postęp i urządzenia ---
function postep() {
  const s = P.stan(), ile = Object.keys(s.z).length, sr = e => { const t = T.tematy.filter(q => q.etap === e); return t.length ? Math.round(t.reduce((a, q) => a + P.opanowanie(q), 0) / t.length) : 0; };
  const slabe = T.tematy.filter(t => P.zrobione(t)).sort((a, b) => P.opanowanie(a) - P.opanowanie(b)).slice(0, 6);
  const sek = h('div'); const rys = () => sek.replaceChildren(urzadzenia()); rys(); if (!postep.s) { postep.s = 1; Sync.naStan(() => { if (location.hash === '#/postep') { const x = $('#urz'); if (x) x.replaceWith(urzadzenia()); } }); }
  const M = P.LS.get('chemia.motyw') || 'auto';
  return h('div', {}, h('h1', {}, 'Postęp'), h('ul.lista', { style: 'margin-top:14px' }, [['Etap II', sr(2) + '%'], ['Etap I', sr(1) + '%'], ['Rozwiązane zadania', ile]].map(([a, b]) => h('li', {}, h('div.w', {}, h('span', {}, a), h('b', {}, b))))), h('div.rzad', {}, h('a.btn', { href: '#/historia' }, 'Ostatnio zrobione')),
    slabe.length ? h('div', {}, h('h2', {}, 'Najsłabsze tematy'), h('ul.lista', {}, slabe.map(t => h('li', {}, h('a', { href: `#/t/${t.id}` }, h('b', {}, t.n), h('span.pr', {}, P.opanowanie(t) + '%')))))) : null,
    h('h2', {}, 'Telefon, tablet i laptop'), sek, h('h2', {}, 'Wygląd'), h('div.zakl', {}, [['auto', 'Jak w systemie'], ['jasny', 'Jasny'], ['ciemny', 'Ciemny']].map(([k, n]) => h('button', { type: 'button', 'aria-selected': M === k, onclick: () => { P.LS.set('chemia.motyw', k); motyw(); idz(); } }, n))),
    h('h2', {}, 'Dane'), h('p.maly.dim', {}, `Wersja treści: ${T.wersja.replace('T', ' ')}. Postęp jest zapisany w tej przeglądarce.`), h('details', {}, h('summary', {}, 'Wyczyść postęp i notatki na tym urządzeniu'), h('p', {}, 'Tej operacji nie da się cofnąć.'), h('button.btn', { onclick: async () => { Sync.rozlacz(); P.wyczysc(); await N.wyczysc(); powiadom('Postęp i notatki wyczyszczone.'); idz(); } }, 'Wyczyść')));
}
function urzadzenia() {
  const k = Sync.kod(), st = Sync.stanSync(), czas = st.t ? new Date(st.t).toLocaleTimeString('pl', { hour: '2-digit', minute: '2-digit' }) : '';
  const recz = h('details', {}, h('summary', {}, 'Przenieś postęp ręcznie'), h('p', {}, 'Skopiuj kod, wyślij go sobie i wklej na drugim urządzeniu. Wyniki z obu się połączą, a notatki przejdą bez rysunków.'), h('div.rzad', {}, h('button.btn', { onclick: () => kopiuj(Sync.doTekstu()) }, 'Skopiuj kod postępu')), (() => { const a = h('textarea', { 'aria-label': 'Kod postępu', placeholder: 'Wklej tu kod z drugiego urządzenia', style: 'min-height:80px' }); return [a, h('div.rzad', {}, h('button.btn', { onclick: async () => { try { await Sync.zTekstu(a.value); powiadom('Postęp wczytany.'); idz(); } catch (e) { powiadom(e.message?.startsWith('To nie') ? e.message : 'Kod jest niepełny albo uszkodzony.'); } } }, 'Wczytaj'))]; })());
  if (!Sync.dostepna()) return h('div', { id: 'urz' }, h('p', {}, 'Automatyczna synchronizacja włączy się po podłączeniu bazy. Do tego czasu możesz przenosić postęp ręcznie.'), recz);
  if (!k) { const p = h('input', { type: 'text', 'aria-label': 'Kod synchronizacji', placeholder: 'XXXXX-XXXXX-XXXXX-XXXXX-XXXXX', autocapitalize: 'characters', autocomplete: 'off' }); return h('div', { id: 'urz' }, h('p', {}, 'Na pierwszym urządzeniu utwórz kod, na pozostałych wpisz ten sam. Potem postęp i notatki przenoszą się same.'), h('div.rzad', {}, h('button.btn.gl', { onclick: () => Sync.polaczKodem(Sync.nowyKod()) }, 'Utwórz kod')), h('p', { style: 'margin-top:18px' }, 'Mam już kod:'), p, h('div.rzad', {}, h('button.btn', { onclick: () => { if (!Sync.polaczKodem(p.value)) powiadom('Kod jest za krótki. Sprawdź, czy jest cały.'); } }, 'Połącz to urządzenie')), recz); }
  const op = { ok: `Zsynchronizowano o ${czas}.`, trwa: 'Synchronizuję…', offline: 'Brak internetu. Postęp zapisuje się tutaj i prześle się po połączeniu.', blad: `Nie udało się zsynchronizować: ${st.e || ''}. Postęp jest bezpieczny na tym urządzeniu.`, brak: 'Synchronizacja włączona.' }[st.st];
  return h('div', { id: 'urz' }, h('p', {}, op), h('p.maly.dim', {}, 'Kod do wpisania na pozostałych urządzeniach:'), h('div.kod', {}, k), h('div.rzad', {}, h('button.btn', { onclick: () => kopiuj(k) }, 'Skopiuj kod'), h('button.btn.pod', { onclick: () => kopiuj(location.href.split('#')[0] + '#kod=' + k) }, 'Skopiuj link'), h('button.btn.pod', { onclick: () => Sync.synchronizuj() }, 'Synchronizuj teraz')), h('p.maly.dim', {}, 'Na iPadzie i iPhonie wpisz kod w aplikacji otwartej z ikony, bo link otworzy się w Safari. Kto zna kod, widzi postęp i notatki, więc nie wklejaj go publicznie.'), h('details', {}, h('summary', {}, 'Odłącz to urządzenie'), h('button.btn', { onclick: () => { Sync.rozlacz(); } }, 'Odłącz')), recz);
}
const brak = () => h('div', {}, h('h1', {}, 'Nie ma takiej strony'), h('div.rzad', {}, h('a.btn.gl', { href: '#/dzis' }, 'Plan na dziś')));

const TR = [[/^#\/dzis$/, dzis, 'dzis'], [/^#\/tematy$/, tematy, 'tematy'], [/^#\/t\/(I{1,2}-\d\d)$/, temat, 'tematy'], [/^#\/t\/(I{1,2}-\d\d)\/lekcja$/, lekcja, 'tematy'], [/^#\/t\/(I{1,2}-\d\d)\/notatka$/, notatka, 'tematy'], [/^#\/t\/(I{1,2}-\d\d)\/zadania$/, zadaniaTematu, 'tematy'], [/^#\/t\/(I{1,2}-\d\d)\/przeglad$/, id => T.tematy.some(t => t.id === id) ? Hist.zTematu(H, id) : brak(), 'tematy'], [/^#\/notatki$/, notatki, 'tematy'], [/^#\/moje$/, moje, 'tematy'], [/^#\/d\/(\d+)$/, n => dosw(+n), 'tematy'], [/^#\/powtorka$/, powtorka, 'dzis'], [/^#\/poprawa$/, poprawa, 'postep'], [/^#\/historia$/, () => Hist.lista(H), 'postep'], [/^#\/historia\/bledy$/, () => Hist.bledy(H), 'postep'], [/^#\/historia\/e-([\w-]+)$/, id => Egz.podejscie(T, id, idz) || brak(), 'postep'], [/^#\/historia\/([\w-]+)$/, id => Hist.zestaw(H, id), 'postep'], [/^#\/test$/, test, 'dzis'], [/^#\/egzaminy$/, () => Egz.lista(T, idz), 'egzaminy'], [/^#\/egzamin\/(\d)$/, n => Egz.ekran(T, +n, idz), 'egzaminy'], [/^#\/tablice$/, () => h('div', {}, h('h1', { style: 'margin-bottom:14px' }, 'Tablice'), tablice()), 'tablice'], [/^#\/postep$/, postep, 'postep']];
function idz() {
  const a = location.hash || '#/dzis'; if (!a.startsWith('#/egzamin/')) Egz.pauza(); document.body.classList.remove('skupienie'); zamknij(); Notatnik.zamknij(); $('#okno-tablic')?.close?.();
  for (const [r, f, n] of TR) { const m = a.match(r); if (m) { ekran.replaceChildren(f(...m.slice(1))); naw(n); const t = $('h1', ekran)?.textContent; document.title = (t && n !== 'dzis' ? t + ' | ' : '') + 'Apka do chemii'; return; } }
  ekran.replaceChildren(brak()); naw('');
}
const naw = akt => $('#nawigacja').replaceChildren(...NAW.map(([k, n]) => h('a', { href: `#/${k}`, 'aria-current': k === akt ? 'page' : null, html: `<svg viewBox="0 0 24 24" aria-hidden="true">${IK[k]}</svg><span>${n}</span>` })));

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').then(r => r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) powiadom('Jest nowa wersja aplikacji.', ['Odśwież', () => { w.postMessage('nowa'); }]); }); })).catch(() => { });
  let od = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (!od && P.LS.get('chemia.sw')) { od = true; location.reload(); } P.LS.set('chemia.sw', '1'); });
}
try { T = await (await fetch('dane/tresc.json')).json(); } catch { ekran.replaceChildren(h('h1', {}, 'Nie udało się wczytać lekcji'), h('p', { style: 'margin-top:12px' }, 'Połącz się z internetem i odśwież stronę. Po pierwszym wczytaniu aplikacja działa offline.')); throw new Error('brak treści'); }
if (typeof KONKURS === 'undefined') throw new Error('konfiguracja');
navigator.storage?.persist?.().catch?.(() => { });
Sync.start(); addEventListener('hashchange', () => { idz(); scrollTo(0, 0); ekran.focus({ preventScroll: true }); }); idz();
