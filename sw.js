// Pliki aplikacji w pamięci urządzenia. WERSJA zmienia się przy każdym budowaniu.
const WERSJA = 'd964961a34';
const PLIKI = ['./', 'index.html', 'styl.css', 'app.js', 'dom.js', 'zadanie.js', 'klawiatura.js', 'linijka.js', 'rysuj.js', 'przeglad.js', 'historia.js', 'notatki.js', 'kartka.js', 'notatnik.js', 'egzamin.js', 'tablice.js', 'postep.js', 'sync.js', 'konfiguracja.js', 'chem.js', 'uklad.js', 'dane/tresc.json', 'manifest.webmanifest', 'czcionki/FiraSans-Regular.woff', 'czcionki/FiraSans-SemiBold.woff', 'czcionki/FiraSans-ExtraBold.woff', 'ikony/ikona.svg', 'ikony/ikona-180.png', 'ikony/ikona-192.png', 'ikony/ikona-512.png', 'ikony/ikona-mask.png'];
const NAZWA = 'chemia-' + WERSJA;
self.addEventListener('install', e => e.waitUntil(caches.open(NAZWA).then(c => c.addAll(PLIKI.map(p => new Request(p, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('chemia-') && n !== NAZWA).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'nowa') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true, cacheName: NAZWA }).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html', { cacheName: NAZWA }).then(x => x || fetch(e.request)) : fetch(e.request))));
});
