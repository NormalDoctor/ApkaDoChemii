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

## Wpisywanie odpowiedzi i niedokończone testy

Pola na wzory i równania mają własną klawiaturę (`klawiatura.js`). Cyfra po symbolu staje się indeksem, przed wzorem współczynnikiem, a ładunki mają osobne klawisze. „Inne” otwiera cały układ okresowy, „abc” wraca do klawiatury telefonu. Na laptopie można też pisać zwyczajnie: `SO4^2-` i `->` zamieniają się same.

Pola na liczby mają klawiaturę z cyframi i kompletem jednostek. Jednostkę można wybrać przed liczbą albo po niej, a dotknięcie innej ją zamienia. Zestaw jednostek jest zawsze ten sam, żeby niczego nie podpowiadał. Przy nazwach związków są przyciski z wartościowością, w dopasowaniach dotyka się odpowiedzi, a wykres ma linijkę do odczytywania (`linijka.js`).

„Sprawdź” przy niepełnej odpowiedzi pokazuje, czego brakuje. „Nie wiem” odsłania rozwiązanie i liczy zadanie jako nierozwiązane. Na laptopie Enter sprawdza i przechodzi dalej, a litery A–D zaznaczają odpowiedź.

Testy, zestawy zadań i egzaminy zapisują się po każdej zmianie. Po zamknięciu aplikacji na ekranie „Dziś” czekają przyciski „Kontynuuj test” i „Odrzuć test”. Zegar egzaminu stoi, gdy egzamin jest zamknięty. Wyjście do innej aplikacji na mniej niż 15 minut liczy się do czasu.

## Treść

Lekcje i zadania są w `tresc/*.md`, format opisuje `docs/FORMAT.md`. Po zmianie:

```
npm run buduj   # tworzy dane/tresc.json i nową wersję pamięci offline
npm test        # bilans równań, przeliczenie wyników, zgodność ocen
node narzedzia/test-dotyk.mjs   # każde zadanie rozwiązane jak na telefonie (wymaga Playwright)
```

Zadania są własne, wzorowane na układzie arkuszy MKO. Oryginalne arkusze są podlinkowane w zakładce Egzaminy.

Czcionka Fira Sans na licencji SIL OFL (`czcionki/OFL.txt`).
