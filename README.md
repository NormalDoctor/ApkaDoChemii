# Apka do chemii

Aplikacja offline do nauki przed etapem rejonowym konkursu chemicznego (woj. mazowieckie, 12 stycznia 2027). Lekcje, notatki, zadania z oceną, próbne egzaminy i tablice jak w arkuszu.

## Uruchomienie

Strona działa z GitHub Pages: **Settings → Pages → Deploy from a branch → `main` / root**. Otwórz ją raz z internetem, a potem dodaj do ekranu głównego (telefon) albo zainstaluj z paska adresu (Chrome, Edge). Od tej chwili działa offline.

Na iPadzie i iPhonie najpierw dodaj ikonę (Safari → Udostępnij → Do ekranu początkowego), a dopiero potem zacznij naukę. Aplikacja z ikony i Safari mają tam osobną pamięć, więc postępu z jednej nie widać w drugiej.

Lokalnie: `python3 -m http.server` w katalogu repo i `http://localhost:8000`.

## Synchronizacja urządzeń

Baza jest podłączona (`konfiguracja.js`). W aplikacji: Postęp → Utwórz kod, a na pozostałych urządzeniach wpisz ten sam kod. Przenoszą się postęp, niedokończone testy i notatki razem z rysunkami.

`firebaseConfig` nie jest tajny, wskazuje tylko projekt. Danych pilnują reguły z `firestore.rules` i 25-znakowy kod, którego nie wolno publikować. Kod nie trafia do repozytorium. Postęp leży w dokumencie `postep/{kod}`, a każda notatka osobno w `postep/{kod}/notatki/{zadanie}`.

Własna baza: nowy projekt w konsoli Firebase, Firestore w trybie produkcyjnym, w zakładce Rules zawartość `firestore.rules`, potem aplikacja webowa i jej `firebaseConfig` w `konfiguracja.js`. Po zmianie `npm run buduj`, żeby zainstalowane aplikacje pobrały nową wersję.

Bez bazy postęp można przenieść ręcznie: Postęp → Przenieś postęp ręcznie. Notatki przechodzą wtedy bez rysunków.

## Notatki przy zadaniach

Przycisk „Notatki” jest przy każdym zadaniu, także w egzaminie, gdzie działa jak brudnopis. Pisze się zwykłą klawiaturą albo klawiaturą wzorów, która ma tam dodatkowo znaki do obliczeń. „Włącz rysik” otwiera pod tekstem kartkę w kratkę z piórem, gumką i cofaniem. Domyślnie jest wyłączona, a urządzenie pamięta ostatni wybór. Dopóki nie pojawi się rysik, rysuje palec, a dwa palce przewijają. Potem rysik pisze, a palec tylko przewija.

Na telefonie i na tablecie pionowo notatki są pod zadaniem, na tablecie poziomo i na laptopie obok. „Ukryj polecenie” oddaje notatkom cały ekran. W zadaniach otwartych tekst notatki można wstawić do odpowiedzi. Przy kolejnym podejściu notatka jest czysta, a poprzednia pokazuje się po sprawdzeniu odpowiedzi. Wszystkie są w Tematy → Moje notatki, skąd można je zapisać jako obraz.

Kod: `notatnik.js` (okno), `kartka.js` (rysowanie), `notatki.js` (zapis w IndexedDB i łączenie urządzeń).

## Wpisywanie odpowiedzi i niedokończone testy

Pola na wzory i równania mają własną klawiaturę (`klawiatura.js`). Cyfra po symbolu staje się indeksem, przed wzorem współczynnikiem, a ładunki mają osobne klawisze. Zapomniany indeks można dopisać później, także gdy kursor stoi za odstępem albo za ładunkiem. „Inne” otwiera cały układ okresowy, „abc” wraca do klawiatury telefonu. Na laptopie można też pisać zwyczajnie: `SO4^2-` i `->` zamieniają się same.

Pola na liczby mają klawiaturę z cyframi i kompletem jednostek. Jednostkę można wybrać przed liczbą albo po niej, a dotknięcie innej ją zamienia. Zestaw jednostek jest zawsze ten sam, żeby niczego nie podpowiadał. Przy nazwach związków są przyciski z wartościowością, w dopasowaniach dotyka się odpowiedzi, a wykres ma linijkę do odczytywania (`linijka.js`).

Wykres rysuje się w aplikacji (`rysuj.js`): wybiera się podpisy osi i skalę, a potem stawia punkty stuknięciem. Punkt można przeciągnąć albo przesunąć strzałkami. Osie i punkty są oceniane osobno, jak w kluczu konkursowym.

„Sprawdź” przy niepełnej odpowiedzi pokazuje, czego brakuje. „Nie wiem” odsłania rozwiązanie i liczy zadanie jako nierozwiązane. Na laptopie Enter sprawdza i przechodzi dalej, a litery A–D zaznaczają odpowiedź.

Testy, zestawy zadań i egzaminy zapisują się po każdej zmianie. Po zamknięciu aplikacji na ekranie „Dziś” czekają przyciski „Kontynuuj test” i „Odrzuć test”. Zegar egzaminu stoi, gdy egzamin jest zamknięty. Wyjście do innej aplikacji na mniej niż 15 minut liczy się do czasu.

## Ostatnio zrobione

Postęp → Ostatnio zrobione pokazuje po dniach zestawy zadań, powtórki, test diagnostyczny i egzaminy, także wcześniejsze podejścia. Trzy ostatnie są na ekranie „Dziś”. Po otwarciu widać numery zadań z wynikiem, wpisaną odpowiedź, poprawną odpowiedź, rozwiązanie i notatkę. Filtr „Z błędem” zostawia same pomyłki, a „Popraw zadania z błędem” układa z nich nowy zestaw. „Zadania do poprawy” zbierają błędy ze wszystkich dni. Rozwiązane zadania z jednego tematu są też na stronie tematu.

Odpowiedzi zapisują się od 29 grudnia 2026 (`s.h` w `postep.js`), ostatnie 1000. Przy starszych zadaniach jest tylko wynik i rozwiązanie. Historia przenosi się między urządzeniami razem z postępem, a w ręcznym kodzie jest z niej ostatnie 200 odpowiedzi.

Kod: `historia.js` (lista i ekrany), `przeglad.js` (karta zadania, numery, filtr, poprawa).

## Treść

Lekcje i zadania są w `tresc/*.md`, format opisuje `docs/FORMAT.md`. Po zmianie:

```
npm run buduj   # tworzy dane/tresc.json i nową wersję pamięci offline
npm test        # bilans równań, przeliczenie wyników, zgodność ocen
node narzedzia/test-dotyk.mjs     # każde zadanie rozwiązane jak na telefonie (wymaga Playwright)
node narzedzia/test-notatki.mjs   # notatki, rysik i synchronizacja dwóch urządzeń z udawaną bazą
node narzedzia/test-wykres.mjs    # rysowanie wykresu dotykiem, myszą i strzałkami
node narzedzia/test-historia.mjs  # ostatnio zrobione: zapis odpowiedzi, przegląd, poprawa, łączenie urządzeń
```

Zadania są własne, wzorowane na układzie arkuszy MKO. Oryginalne arkusze są podlinkowane w zakładce Egzaminy.

Czcionka Fira Sans na licencji SIL OFL (`czcionki/OFL.txt`).
