Do scalenia: 1d4220c83ca72baf97910a211b4e90cb78e60de3

# Sesja „usterki”: głosy i drobne poprawki
Gałąź `claude/villaluna-usterki`. Zawiera `main` z v=158. `gra.js?v=` bez zmian; `start.js?v=4`.

| zadanie | pliki | miejsce na mapie | stan |
|---|---|---|---|
| jeden głos postaci w rozmowie | `lektor.js`, `glos-zywy.js` | – | gotowe, bez odsłuchu |
| María o kuzynce Rosy | `questy-1.js` (jedno zdanie) | – | gotowe, nagranie U001 |
| karteczka „Otwieram drzwi…” | `start.js`, `index.html`, `gra.js` | – | gotowe |
| „¿Vienes?” za często | `peticiones.js` | – | gotowe: macha jak dawniej, woła co najmniej po 30, 60, 120 s i za każdym razem inaczej |
| Pedro przy wozie | `carretero.js`, `carretero-dane.js` | wóz Pedra | gotowe, nagrania U002–U004 |
| list babci, rok pomostu | `cartas-dane.js` | – | gotowe, nagranie U005 |
| nowy napis na starym | `rozplyw.js`, `gra.js` | – | gotowe |
| owady bez cienia | `cienie-owadow.js` (nowy), `robaczki.js`, `insectos.js` | – | gotowe: taka sama miękka plamka jak pod postaciami |
| koc klikalny przez postać | `zaslania.js` (nowy), `mochila.js` | – | gotowe |
| kropki na zdjęciach w łapie | `dlonie.js` | tablica na placu | gotowe: przebijało futro palców zza zdjęcia |
| słupek na końcu pomostu | `obejscia.js` | 74.4, −79.4 | gotowe: kończy się pod deskami |
| „el árbol” przy korzeniach | `raices.js` (nowy), `gra.js` | – | gotowe: patrząc na korzenie, widać „la raíz”; z siekierą bez zmian |
| „tu animal” → „tú anidas” | – | – | nie występuje: `Rozum.popraw` zostawia „tu animal” w około 15 zdaniach |
| pusta strona pod mapą świata | – | zeszyt, „Mapas” | tylko opis, niżej |
| roślina na skale nad kopalnią | – | −107, 98 | tylko opis, niżej |

## Skąd bierze się głos
Kolejność w `lektor.js`: nagranie całej kwestii albo jej zdań → żywy głos (`glos-zywy.js`, na telefonie i tablecie domyślnie wyłączony) → kwestia sklejona z nagranych kawałków → sam napis.
Głos mógł się zmienić w trzech miejscach, wszystkie są poprawione:
- Nico i Trini nie mają nagrań i dostawali nagrania narratora. Teraz mówią żywym głosem, a gdy go nie ma, jest sam napis.
- Słowa w cudzysłowie w kwestiach postaci (np. Luz) czytał narrator.
- Luz ma nagrania z innego modelu niż żywy głos, więc jej kwestie bez nagrania brzmiałyby inaczej. Teraz mówi tylko z nagrań, a reszta to napis.
Gdy żywy głos jest gotowy, czyta całą kwestię, zamiast mieszać się ze sklejonymi kawałkami.

Zmierzona została wysokość głosu w 16 523 plikach. Każda postać jest równa, poza Lolą (`kram`): część krótkich nagrań jest o ponad 7 półtonów niższa niż jej zwykły głos. To kandydaci do odsłuchu i ewentualnego nagrania od nowa, nic nie jest skasowane:
`c4apzx130fu8n`, `hpp45ty1sz4j`, `1c36eqg44l7og`, `c4peci1lj3gn4`, `eo7h1c1dfxucy`, `2evrgc1aizga2`, `76tmhc1k4mlh8`, `lvo9sbf08mvf`, `wrklvcvsce28`, `a77yvpfq355j`

## Tylko opisane (zmieniłyby wygląd)
- **Pusta strona pod mapą świata.** Pod mapą Villaluny leży suszona stokrotka, a pod mapą świata nie ma nic. Wystarczy dodać `pod:` do arkusza nr 2 w `cuaderno-strony.js`; do wyboru jest, co tam ma być.
- **„Roślina” na skale nad kopalnią.** Na skale nic nie rośnie. To gałąź sosny nr 75 (−100.4, 91.4), która stoi przed wejściem: gałęzie sosen schodzą się w punkcie w powietrzu, nie przy pniu, i z jednego miejsca wygląda to jak roślina na czubku skały. Poprawka zmieniłaby kształt wszystkich sosen.

## Niesprawdzone
- Odsłuch, prawdziwy iPad i Safari.
- Żywy głos w rozmowie na komputerze.
- Odstępy między wołaniami przewodnika na długiej trasie: w próbie woła raz na postój, dłuższe odstępy wynikają z kodu.
- Koc prawdziwej drugiej osoby: próba była na własnym kocu, liczy to ten sam kod.
- `sluch/zdania.txt` ma jeszcze stare zdanie Maríi (plik zajęty przez inną sesję); niczego to nie psuje.
