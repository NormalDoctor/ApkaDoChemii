# Format treści (`tresc/*.md`)

Pliki `I-01…I-15` i `II-01…II-15` to tematy, `egz-1…4` próbne egzaminy, `doswiadczenia.md` 15 doświadczeń.
Po zmianie: `npm run buduj` (tworzy `dane/tresc.json` i sprawdza bilans równań oraz wyniki).

Nagłówek tematu: `# Nazwa`, `sym:`, `nr:`, `etap:`, `prog:`, `krotko:`; sekcje `== lekcja`, `== notatka`, `== zadania`.

Tekst: `` `H2SO4` `` wzór, `SO4^2-` ładunek, `^14_6C` nuklid, `->` strzałka, `->[temp.]` warunek, `` `!…` `` celowo błędne równanie,
`[[a//b]]` ułamek, `x~s~` indeks, `**…**`, `> ` zapamiętaj, `! ` pułapka, `:::` … `---` … `:::` przykład z ukrytym rozwiązaniem, `%% nazwa arg` rysunek z `narzedzia/figury.mjs`, `\-` miejsce, w którym długie słowo może się złamać (wąskie tabele).

Zadanie: `@ typ punkty poziom` + treść + odpowiedzi + `>> wyjaśnienie`.
- `abcd`: `- zła` / `* dobra` (kolejność tasowana przy budowaniu, `kolej=1` zachowuje)
- `pf`: `P| zdanie` / `F| zdanie`
- `wybor`: luki `{zła|*dobra}` w treści
- `pary`: `lewa => prawa`
- `pola`: `=l [etykieta] 13,3 % ± 0,1` liczba, pod nią `licz: wyrażenie` (kontrola, `M(H2O)` = masa); `=r` równanie; `=w` wzór; `=t` nazwa albo słowo (przy nazwach związków pole dostaje przyciski z wartościowością, jedna literówka nie zabiera punktu); `=o [etykieta] tak | *nie` krótka odpowiedź do dotknięcia, gdy możliwości jest kilka; warianty po ` | `
- `otwarte`: odpowiedź własna, samoocena
- kryteria: `$ 2: …`, `$ 1: …`

W egzaminach zadanie ma dodatkowo `temat=II-03`. Numer zadania to jego identyfikator w zapisanym postępie: nowe dopisuj na końcu pliku.
