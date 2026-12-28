# Format treści (`tresc/*.md`)

Pliki `I-01…I-15` i `II-01…II-15` to tematy, `egz-1…6` próbne egzaminy, `doswiadczenia.md` 15 doświadczeń.
Po zmianie: `npm run buduj` (tworzy `dane/tresc.json` i sprawdza bilans równań oraz wyniki).

Nagłówek tematu: `# Nazwa`, `sym:`, `nr:`, `etap:`, `prog:`, `krotko:`; sekcje `== lekcja`, `== notatka`, `== zadania`.

Tekst: `` `H2SO4` `` wzór, `SO4^2-` ładunek, `^14_6C` nuklid, `->` strzałka, `->[temp.]` warunek, `` `!…` `` celowo błędne równanie,
`[[a//b]]` ułamek, `x~s~` indeks, `**…**`, `> ` zapamiętaj, `! ` pułapka, `? ` ramka „Poza programem konkursu”, `:::` … `---` … `:::` przykład z ukrytym rozwiązaniem, `%% nazwa arg` rysunek z `narzedzia/figury.mjs`, `\-` miejsce, w którym długie słowo może się złamać (wąskie tabele).

Rysunki (`%% nazwa arg`), które najczęściej się przydają w zadaniach:
- `wykres x=Czas, min;0;12;2 y=Temperatura, K;260;400;20 punkty bez proste | nazwa: 0,260 2,290 …` osie `tytuł;od;do;krok`; `punkty` rysuje kropki, `bez` pomija linię, `proste` łączy odcinkami; `x,y,Etykieta` podpisuje punkt
- `widmo x=Masa atomowa, u;45;51;1 y=Zawartość, %;0;80;20 | 46:8* 47:7` gwiazdka dopisuje wartość nad kreską
- `kola 100 50 25 | 0 dni ; ; 16 dni` koła rozpadu, puste miejsce to brak podpisu
- `chromat czolo=8 | A:2:zolty ; X:2+4,8:zolty+niebieski` chromatogram w cm
- `pikt plomien / łatwopalne ; czaszka` piktogramy: bomba, plomien, utleniacz, butla, zracy, czaszka, wykrzyknik, zdrowie, srodowisko
- `plomienie Li Na K`, `promienie Na 186 ; Na^+ 102`, `strukt H2SO4 HNO2` (`strukt bez HNO2` bez podpisu), `lewis H2O CO2`
- `aparat elektroliza|nadwoda|mgpara|waga|wata|wodorowe|zanurzenie|…`, `probowki …`, `alotropia`

Zadanie: `@ typ punkty poziom` + treść + odpowiedzi + `>> wyjaśnienie`.
- `abcd`: `- zła` / `* dobra` (kolejność tasowana przy budowaniu, `kolej=1` zachowuje)
- `pf`: `P| zdanie` / `F| zdanie`
- `wybor`: luki `{zła|*dobra}` w treści
- `pary`: `lewa => prawa`
- `pola`: `=l [etykieta] 13,3 % ± 0,1` liczba, pod nią `licz: wyrażenie` (kontrola, `M(H2O)` = masa); `=r` równanie; `=w` wzór; `=t` nazwa albo słowo (przy nazwach związków pole dostaje przyciski z wartościowością, jedna literówka nie zabiera punktu); `=g [wykres] x=Czas, min;0;6;1;1 y=Objętość, cm³;0;300;50;5 skala=20,50,100 inne=Masa, g linia=krzywa | 0,0 1,110` wykres do narysowania (osie: `tytuł;od;do;krok;drobne kreski w kroku`, `skala` i `inne` można pominąć, `linia`: krzywa, odcinki albo brak); osie i punkty liczą się osobno; `=o [etykieta] tak | *nie` krótka odpowiedź do dotknięcia, gdy możliwości jest kilka; warianty po ` | `
- `otwarte`: odpowiedź własna, samoocena
- kryteria: `$ 2: …`, `$ 1: …`

W egzaminach zadanie ma dodatkowo `temat=II-03`. Numer zadania to jego identyfikator w zapisanym postępie: nowe dopisuj na końcu pliku.
