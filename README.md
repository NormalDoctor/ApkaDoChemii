# Apka do chemii

Aplikacja offline do nauki przed etapem rejonowym konkursu chemicznego (woj. mazowieckie, 12 stycznia 2027). Lekcje, notatki, zadania z oceną, próbne egzaminy i tablice jak w arkuszu.

## Uruchomienie

Strona działa z GitHub Pages: **Settings → Pages → Deploy from a branch → `main` / root**. Otwórz ją raz z internetem, a potem dodaj do ekranu głównego (telefon) albo zainstaluj z paska adresu (Chrome, Edge). Od tej chwili działa offline.

Na iPhonie najpierw dodaj ikonę (Safari → Udostępnij → Do ekranu początkowego), a dopiero potem zacznij naukę. Aplikacja z ikony i Safari mają na iPhonie osobną pamięć, więc postęp z jednej nie widać w drugiej.

Lokalnie: `python3 -m http.server` w katalogu repo i `http://localhost:8000`.

## Synchronizacja telefonu z laptopem

1. W konsoli Firebase utwórz projekt i bazę Firestore w trybie produkcyjnym.
2. W zakładce Rules wklej zawartość `firestore.rules`.
3. Dodaj aplikację webową i wklej jej `firebaseConfig` do `konfiguracja.js`.
4. Uruchom `npm run buduj` i wypchnij zmiany, żeby zainstalowane aplikacje pobrały nową wersję.
5. W aplikacji: Postęp → Utwórz kod, a na drugim urządzeniu wpisz ten sam kod.

Kod synchronizacji nie trafia do repozytorium. Bez Firebase postęp można przenieść ręcznie: Postęp → Przenieś postęp ręcznie.

## Wzory i niedokończone testy

Pola na wzory i równania mają własną klawiaturę (`klawiatura.js`). Cyfra po symbolu staje się indeksem, przed wzorem współczynnikiem, a ładunki mają osobne klawisze. „Inne” otwiera cały układ okresowy, „abc” wraca do klawiatury telefonu. Na laptopie można też pisać zwyczajnie: `SO4^2-` i `->` zamieniają się same.

Testy, zestawy zadań i egzaminy zapisują się po każdej zmianie. Po zamknięciu aplikacji na ekranie „Dziś” czekają przyciski „Kontynuuj test” i „Odrzuć test”. Zegar egzaminu stoi, gdy egzamin jest zamknięty. Wyjście do innej aplikacji na mniej niż 15 minut liczy się do czasu.

## Treść

Lekcje i zadania są w `tresc/*.md`, format opisuje `docs/FORMAT.md`. Po zmianie:

```
npm run buduj   # tworzy dane/tresc.json i nową wersję pamięci offline
npm test        # bilans równań, przeliczenie wyników, zgodność ocen
```

Zadania są własne, wzorowane na układzie arkuszy MKO. Oryginalne arkusze są podlinkowane w zakładce Egzaminy.

Czcionka Fira Sans na licencji SIL OFL (`czcionki/OFL.txt`).
