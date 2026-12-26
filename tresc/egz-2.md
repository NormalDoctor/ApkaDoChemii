# Egzamin 2

@ pola 2 2 temat=I-05
Krzem w przyrodzie jest mieszaniną trzech izotopów.

| Liczba masowa | 28 | 29 | 30 |
| Zawartość | 92,2% | 4,7% | 3,1% |

Oblicz średnią masę atomową krzemu. Wynik podaj z dokładnością do 0,1 u.
=l 28,1 u ± 0,05
licz: 28*0.922+29*0.047+30*0.031
$ 2: poprawna metoda, obliczenia i wynik z jednostką
$ 1: poprawnie zapisany wzór na średnią ważoną i błąd rachunkowy albo brak jednostki
>> m = [[28 · 92,2 + 29 · 4,7 + 30 · 3,1//100]] = 28,1 u.

@ abcd 1 1 temat=I-06
W której parze **obie** drobiny mają konfigurację elektronową K²L⁸M⁸?
- `Na^+` i `Mg^2+`
- `S^2-` i `Ne`
* `Cl^-` i `K^+`
- `Ca^2+` i `F^-`
>> Chlor przyjmuje jeden elektron (17 + 1 = 18), a potas jeden oddaje (19 − 1 = 18). Obie drobiny mają tyle elektronów co argon.

@ pola 1 1 temat=I-08
W wyniku przemiany β⁻ izotopu `^90_38Sr` powstaje jądro innego pierwiastka. Podaj jego symbol i liczbę masową.
=w [symbol] Y
=l [liczba masowa] 90
licz: 90
>> W przemianie β⁻ liczba masowa się nie zmienia, a liczba atomowa rośnie o 1: `^90_38Sr -> ^90_39Y + ^0_-1e`

@ pola 1 3 temat=I-09
Czas połowicznego rozpadu jodu-131 wynosi 8 dni. Odpady po badaniach można usunąć, gdy zostanie w nich **mniej niż 1%** początkowej ilości izotopu. Podaj najmniejszą liczbę pełnych okresów połowicznego rozpadu, po której ten warunek jest spełniony, i czas w dniach.
=l [liczba okresów] 7
licz: Math.ceil(Math.log2(100))
=l [czas] 56 dni
licz: 7*8
>> Po 6 okresach zostaje 1/64, czyli 1,56%. Po 7 okresach 1/128, czyli 0,78%. Czas: 7 · 8 dni = 56 dni.

@ pola 2 2 temat=I-02
Sprzedawca twierdzi, że bransoletka jest z czystego złota. Jej masa wynosi 57,9 g. Po zanurzeniu w cylindrze poziom wody podniósł się z 20,0 cm³ do 23,6 cm³. Gęstość złota wynosi 19,3 g/cm³. Oblicz gęstość bransoletki i oceń, czy sprzedawca ma rację.
=l [gęstość bransoletki] 16,1 g/cm³ ± 0,1
licz: 57.9/(23.6-20)
=t [czy to czyste złoto: tak czy nie] nie | nie jest | nie, sprzedawca nie ma racji
>> V = 23,6 cm³ − 20,0 cm³ = 3,6 cm³. d = [[57,9 g//3,6 cm³]] = 16,1 g/cm³. To mniej niż 19,3 g/cm³, więc bransoletka zawiera domieszki lżejszych metali albo jest pusta w środku.

@ abcd 1 2 temat=I-14
Który tlenek reaguje zarówno z kwasem solnym, jak i z zasadą sodową?
- `CaO`
- `CO`
- `SO3`
* `ZnO`
>> Tlenek cynku jest amfoteryczny. `CaO` reaguje tylko z kwasami, `SO3` tylko z zasadami, a `CO` jest obojętny.

@ pola 1 2 temat=I-15
Płonącą wstążkę magnezową włożono do cylindra z tlenkiem węgla(IV). Magnez palił się dalej, a na ściankach pojawiły się biały nalot i czarne drobiny. Napisz równanie tej reakcji.
=r 2Mg + CO2 -> 2MgO + C
>> Magnez odbiera tlen węglowi. Biały nalot to `MgO`, czarne drobiny to węgiel. Dlatego płonącego magnezu nie gasi się gaśnicą śniegową.

@ pola 2 2 temat=II-07
Soda oczyszczona `NaHCO3` jest składnikiem proszku do pieczenia. Podczas ogrzewania rozkłada się na węglan sodu, wodę i tlenek węgla(IV), który spulchnia ciasto. Podaj nazwę systematyczną sody oczyszczonej i napisz równanie jej rozkładu.
=t [nazwa systematyczna] wodorowęglan sodu | wodorowęglan(IV) sodu
=r [równanie reakcji] 2NaHCO3 -> Na2CO3 + H2O + CO2
>> Anion `HCO3^-` to wodorowęglan.
`2NaHCO3 ->[temp.] Na2CO3 + H2O + CO2`

@ pola 3 2 temat=II-15
Wyprażono 14,3 g uwodnionego węglanu sodu i otrzymano 5,3 g soli bezwodnej. Ustal wzór hydratu i oblicz zawartość procentową wody w hydracie. Drugi wynik podaj z dokładnością do 1%.
=w [wzór hydratu] Na2CO3·10H2O
=l [zawartość wody] 63 % ± 0,6
licz: (14.3-5.3)/14.3*100
$ 3: poprawna metoda oraz oba wyniki
$ 2: poprawna metoda, ale jeden błąd rachunkowy albo brak jednego z wyników
$ 1: poprawnie obliczona masa wody (9,0 g) i ułożona proporcja
>> 1. Masa wody: 14,3 g − 5,3 g = 9,0 g.
2. Na 106 u `Na2CO3` przypada [[9,0 · 106//5,3]] = 180 u wody, czyli 180 : 18 = 10 cząsteczek. Wzór: `Na2CO3·10H2O`.
3. [[9,0 g//14,3 g]] · 100% = 63%.

@ pola 2 2 temat=II-13
Pewien związek zawiera 44,9% potasu, 18,4% siarki, a resztę stanowi tlen. Ustal jego wzór elementarny.
=w K2SO4
$ 2: poprawna metoda i poprawny wzór
$ 1: poprawnie obliczona zawartość tlenu (36,7%) i podzielenie procentów przez masy atomowe, ale błąd w ustaleniu stosunku
>> 1. Tlen: 100% − 44,9% − 18,4% = 36,7%.
2. K: 44,9 : 39,1 = 1,15. S: 18,4 : 32,1 = 0,573. O: 36,7 : 16 = 2,29.
3. Po podzieleniu przez 0,573 stosunek wynosi 2 : 1 : 4, czyli `K2SO4`.

@ pf 3 2 temat=II-02
%% gazwoda
Oceń prawdziwość zdań na podstawie wykresu rozpuszczalności tlenku węgla(IV) w wodzie.
P| Po ogrzaniu 1 kg wody nasyconej tym gazem od 10 °C do 40 °C ulotni się więcej niż 1 g gazu.
F| Im cieplejsza woda, tym więcej tlenku węgla(IV) można w niej rozpuścić.
P| W temperaturze 0 °C rozpuszczalność tego gazu jest ponad trzy razy większa niż w 40 °C.
F| Roztwór zawierający 0,2 g tego gazu w 100 g wody w temperaturze 20 °C jest nienasycony.
>> 1. W 100 g wody: 0,23 g − 0,10 g = 0,13 g, więc w 1 kg 1,3 g.
2. Krzywa opada: rozpuszczalność gazów maleje ze wzrostem temperatury.
3. 0,34 : 0,10 jest większe od 3.
4. W 20 °C rozpuszcza się tylko 0,17 g, więc nadmiar gazu uchodzi.

@ pola 2 2 temat=II-03
Jodyna to alkoholowy roztwór jodu o stężeniu 3% i gęstości 0,85 g/cm³. Oblicz, ile gramów jodu zawiera buteleczka o pojemności 40 cm³. Wynik podaj z dokładnością do 0,1 g.
=l 1,0 g ± 0,05
licz: 40*0.85*0.03
$ 2: poprawna metoda, obliczenia i wynik z jednostką
$ 1: poprawnie obliczona masa roztworu (34 g) i błąd w dalszych obliczeniach
>> 1. m(roztworu) = 40 cm³ · 0,85 g/cm³ = 34 g.
2. m(jodu) = 34 g · 0,03 = 1,02 g, czyli około 1,0 g.

@ pola 3 2 temat=II-04
Woda utleniona to roztwór nadtlenku wodoru o stężeniu 3%. Otrzymuje się ją z perhydrolu, czyli roztworu o stężeniu 30% i gęstości 1,11 g/cm³. Chcesz otrzymać 600 g wody utlenionej. Oblicz masę potrzebnego perhydrolu, jego objętość (z dokładnością do 1 cm³) i masę wody.
=l [masa perhydrolu] 60 g ± 0,5
licz: 600*3/30
=l [objętość perhydrolu] 54 cm³ ± 0,6
licz: 60/1.11
=l [masa wody] 540 g ± 1
licz: 600-60
>> 1. Nadtlenku wodoru jest w obu roztworach tyle samo: 600 g · 0,03 = 18 g.
2. m(perhydrolu) = [[18 g · 100%//30%]] = 60 g.
3. V = 60 g : 1,11 g/cm³ = 54 cm³.
4. m(wody) = 600 g − 60 g = 540 g.

@ pola 1 1 temat=II-06
Napisz równanie reakcji otrzymywania kwasu azotowego(V) z odpowiedniego tlenku.
=r N2O5 + H2O -> 2HNO3
>> Azot w kwasie azotowym(V) jest pięciowartościowy, więc tlenkiem kwasowym jest `N2O5`.

@ pary 2 1 temat=II-08
Do czterech substancji dodano wskaźnik. Dopasuj barwę, którą zaobserwowano.
ocet i oranż metylowy => czerwona
roztwór mydła i fenoloftaleina => malinowa
woda destylowana i papierek uniwersalny => żółta
kwas solny i fenoloftaleina => roztwór bezbarwny
>> Ocet ma odczyn kwasowy, a roztwór mydła zasadowy. Fenoloftaleina zmienia barwę tylko w roztworze zasadowym.

@ pola 2 2 temat=II-09
Próbkę nawozu ogrzano z zasadą sodową. Zwilżony papierek uniwersalny trzymany nad probówką zabarwił się na niebiesko. Do roztworu tego samego nawozu dodano chlorek baru i wytrącił się biały osad, który nie rozpuszcza się w kwasach. Podaj wzór nawozu i napisz w formie jonowej skróconej równanie reakcji z chlorkiem baru.
=w [wzór nawozu] (NH4)2SO4
=r [równanie jonowe skrócone] Ba^2+ + SO4^2- -> BaSO4
>> Papierek niebieszczeje od amoniaku, więc nawóz zawiera jony `NH4^+`. Biały osad nierozpuszczalny w kwasach to `BaSO4`, czyli nawóz zawiera jony `SO4^2-`. Jest nim siarczan(VI) amonu.

@ pola 2 2 temat=II-10
Napisz równania dwóch reakcji otrzymywania soli: tlenku wapnia z tlenkiem siarki(IV) oraz tlenku węgla(IV) z nadmiarem zasady potasowej.
=r [tlenek wapnia i tlenek siarki(IV)] CaO + SO2 -> CaSO3
=r [tlenek węgla(IV) i zasada potasowa] CO2 + 2KOH -> K2CO3 + H2O
>> Tlenek zasadowy z tlenkiem kwasowym tworzy samą sól. Tlenek kwasowy z zasadą tworzy sól i wodę. Siarka i węgiel zachowują wartościowość IV.

@ pola 2 3 temat=II-11
Roztwór zawiera jony `Ba^2+`, `Ag^+`, `Na^+` i `NO3^-`. Dodano do niego nadmiar kwasu solnego i odsączono osad. Do przesączu dodano roztwór siarczanu(VI) sodu i ponownie odsączono osad. Podaj wzory pierwszego i drugiego osadu.
=w [pierwszy osad] AgCl
=w [drugi osad] BaSO4
>> `Ag^+ + Cl^- -> AgCl`
`Ba^2+ + SO4^2- -> BaSO4`
Chlorek baru i chlorek sodu są rozpuszczalne, więc jony `Ba^2+` i `Na^+` przeszły do przesączu.

@ abcd 1 2 temat=II-11
Kwas solny dodano do czterech probówek z roztworami soli. W której probówce **nie zaszła** żadna reakcja?
- `K2S`
- `AgNO3`
- `Na2CO3`
* `NaNO3`
>> Z `K2S` wydziela się `H2S`, z `Na2CO3` wydziela się `CO2`, a z `AgNO3` powstaje osad `AgCl`. Z azotanem(V) sodu nie powstaje osad ani gaz.

@ otwarte 2 3 temat=II-14
Na dwóch szalkach wagi stoją jednakowe otwarte zlewki z taką samą ilością kwasu solnego, użytego w nadmiarze. Waga jest w równowadze. Do lewej zlewki wrzucono 6 g magnezu, do prawej 6 g cynku. Która szalka opadnie po zakończeniu obu reakcji? Uzasadnij odpowiedź obliczeniami.
$ 2: wskazanie prawej szalki (z cynkiem) oraz poprawnie obliczone obie masy wodoru
$ 1: wskazanie prawej szalki z uzasadnieniem, że cynk wypiera mniej wodoru, ale bez obliczeń albo z błędem rachunkowym
>> Opadnie szalka prawa, z cynkiem. Każda zlewka staje się lżejsza o masę wodoru, który uciekł.
`Mg + 2HCl -> MgCl2 + H2`: 24 g magnezu wypiera 2 g wodoru, więc 6 g wypiera 0,5 g.
`Zn + 2HCl -> ZnCl2 + H2`: 65 g cynku wypiera 2 g wodoru, więc 6 g wypiera około 0,18 g.
Z prawej zlewki ubyło mniej, więc jest cięższa.

@ pola 1 1 temat=I-11
Podaj wzór tlenku manganu(VII).
=w Mn2O7
>> Mangan jest siedmiowartościowy, tlen dwuwartościowy. Najmniejsza wspólna wielokrotność to 14: dwa atomy manganu i siedem atomów tlenu.

@ pola 1 2 temat=I-10
Podaj, ile wspólnych i ile wolnych par elektronowych ma atom siarki w cząsteczce siarkowodoru.
=l [pary wspólne] 2
licz: 2
=l [pary wolne] 2
licz: (6-2)/2
>> Siarka ma 6 elektronów walencyjnych. Dwa z nich tworzą wspólne pary z atomami wodoru, a cztery pozostałe to dwie wolne pary.

@ abcd 1 1 temat=I-03
Azot i tlen otrzymuje się na dużą skalę ze skroplonego powietrza. Rozdzielenie jest możliwe, bo oba gazy różnią się
* temperaturą wrzenia
- rozpuszczalnością w wodzie
- barwą
- właściwościami magnetycznymi
>> Podczas ogrzewania skroplonego powietrza najpierw wrze azot (−196 °C), a później tlen (−183 °C). To destylacja frakcyjna.

@ abcd 1 2 temat=I-12
Która reakcja jest **jednocześnie** reakcją analizy i procesem endotermicznym?
- `2Mg + O2 -> 2MgO`
- `CaO + H2O -> Ca(OH)2`
* `CaCO3 -> CaO + CO2`
- `C + O2 -> CO2`
>> Rozkład węglanu wapnia wymaga ciągłego ogrzewania do około 900 °C. Pozostałe reakcje to syntezy, które oddają ciepło.
