Do scalenia: 5a148b1d7b8f5a81caa634519a21a93231790856 (28.12 UTC, testy startowe na komputerze i telefonie bez błędów)

# Dwie pary: Paco i Inés, Pedro i Remedios
Gałąź `claude/villaluna-pary`. Numer `gra.js?v=` bez zmian. Kwestie do nagrania: `sesje/nagrania-pary.txt` (N001–N474). Zdania do rozpoznawania mowy: `sluch/zdania.txt`, numer 35 w `sluch/robotnik.js`.

| zadanie | pliki | miejsce na mapie | stan |
|---|---|---|---|
| Paco i Inés: odłożona bułeczka, wspólna ławka, spacer na skraj klifu | `parejas.js`, `parejas-plan.js`, `parejas-dane.js`; wiersze w `gra.js`, `charla.js`, `krewni.js` | taboret przed piekarnią, ławka na placu, klif (12; −34,4) | gotowe |
| Pedro i Remedios: kłótnia o pomost, kawa w dni parzyste, puste krzesło; postać Remedios | jak wyżej, `parejas-dom.js`, `cuesta.js` (izba w domu nr 5), wiersze `remedios` w tabelach | stolik przed warsztatem (23; 24,2), dom nr 5 | gotowe |
| zwroty do bliskich, nazwy rodziny, przekazywanie słów dalej, życzenia imieninowe | `parejas-dane.js`, `tematy.js`, `sluch/zdania.txt`, `slownik-origen.js` | cała wieś | gotowe |

## Zmiany poza parami
- `cocina.js`: sąsiad odkłada zakupy także w kuchni, do której nikt jeszcze nie zaglądał. Wcześniej wracał z nimi do domu trzy razy i spóźniał się na spotkania. Dotyczy wszystkich mieszkańców.
- `czas.js` (`naSkarpie`): droga ze wsi do domu nr 5 liczona dookoła, po schodach.
- `handel.js`: Marina co trzeci dzień daje mamie 4 monety, Remedios kupuje chleb u Paca i warzywa u Loli.

## Jak sprawdzać spotkania
Przeskok dnia (`S.dz=…`) w środku próby budzi zaległe gazety i zakupy, więc spotkania sprawdzać w dniu granym od rana bez przeskoku. W deszczu wszyscy są w domach i spotkań nie ma.

## Niesprawdzone
Prawdziwy iPad i telefon (płynność, dotyk), brzmienie głosów (kwestie czekają na nagranie), rozpoznawanie nowych zdań z mikrofonu, gra we dwoje.
