Do scalenia: df387d2f95c00496e58ac3bc4c6ee4f8b49b3622

# Zwierzęta w wielu naturalnych miejscach (życzenie OP)

| zadanie | pliki | miejsce na mapie | stan |
|---|---|---|---|
| każdy gatunek w kilku miejscach, w których naprawdę by żył; miejsce z dnia, godziny i pogody | `robaczki.js`, `insectos.js`, nowe: `siedliska.js`, `siedliska-dane.js`, `tortugas.js`; w `gra.js` import, utworzenie i wywołanie | cała wyspa, bez zmian terenu | gotowe |

Nie ruszam `ptaki.js`, `patos.js`, `palomas.js`, `cuesta*.js`. Żółw jest narysowany w `ptaki.js`; `tortugas.js` tylko mówi mu, gdzie dziś chodzi.

## Spis

| gatunek | było | jest | dlaczego tam |
|---|---|---|---|
| żółw | jedno miejsce | 9 miejsc; danego dnia zajęte są do 4, po deszczu do 6, zawsze ponad 44 m od siebie | gaj oliwny, suche zarośla przy cmentarzu, ruinach i drodze do latarni; po deszczu wychodzi młoda trawa |
| mrówki | 4 kopce | 11 kopców, każdy w innym wieku; w deszczu nikogo na ścieżce, po deszczu więcej kopiących | sucha, płaska ziemia blisko jedzenia: oliwki, sosny (nasiona), kurnik (ziarno), szkoła (okruchy), młyn, dom cioci |
| jaszczurka | dwie na murze tarasu i losowo przy drodze | ok. 40 murów w całej okolicy; siedzi tylko na tym, na który o tej godzinie świeci słońce | grzeje się; w deszczu, na mokrym i nocą jej nie ma |
| ślimak | losowo przy drodze, o każdej porze | trawa, kwiaty, gaj i te same mury, ale po deszczu, w deszczu i w rosie | w suchy dzień siedzi zamknięty |
| ślimak nagi, dżdżownica | losowo | pod drzewami i na ziemi, gdy jest mokro; dżdżownica zawsze w błocie | wysychają na słońcu |
| żaba | fontanna, jezioro, laguna; głos tylko znad jeziora | każdy brzeg słodkiej wody: rzeka, jezioro, laguna, trzcinowisko; głos z najbliższej wody | żyje przy wodzie |
| świerszcz | trzy, jeden na bruku placu | trawa, gaj oliwny i łąka, od zmierzchu | w dzień siedzi w norce, na bruku nie mieszka |
| konik polny, motyl | losowo | trawa i kwiaty w suchy dzień | potrzebują ciepła |
| biedronka | losowo | kwiaty i trawa | tam są mszyce |
| żuk | losowo i przy plackach | łąka krów za oborą (głównie), ziemia pod drzewami; gnojowe jak dotąd przy plackach, w deszczu nie toczą | nawóz i próchno |
| wij, pająk, gąsienica | losowo | pod drzewami i w trawie; wij nocą i gdy jest mokro | cień i wilgoć |
| ważka | jezioro, laguna | brzeg każdej słodkiej wody, za dnia i bez deszczu | poluje nad wodą |
| mucha | losowo | łąka krów, plaża, błoto | placki i wodorosty |
| mysz | dwie, zawsze | 8 miejsc przy ścianach: obora, młyn, kuźnia, dom cioci, dwie ruiny, dom na skarpie; w dzień rzadko, nocą częściej | ziarno i spokój |
| krab | plaża | bez zmian (łapie się je w `conchas.js`) | |
| jeż | cztery rodziny w różnych miejscach | bez zmian, były już dobrze rozłożone | |
| jeleń, krowy, kury, koty, zwierzęta w jaskini | własne miejsca | bez zmian | |

Skrawek trawy ma danego dnia dwóch, trzech stałych bywalców, więc na raz rysuje się mniej gatunków niż dawniej. Zwierzęta zmieniają się po kolei, a nie wszystkie naraz, i chowają się powoli.

## Sprawdzone (28.12)
- `narzedzia/start.cjs` na komputerze i na telefonie po scaleniu bieżącego `main`: przechodzą.
- `narzedzia/zwierzeta.cjs` (nowa próba): 43 mury stoją, ziemia pod mrowiskami, żółwiami i myszami jest sucha i wolna na obu urządzeniach, 354 zwierzęta na komputerze i telefonie takie same, jaszczurki z murów dają się wziąć w łapę.
- Rysowania na klatkę w ośmiu miejscach: różnica od −1% do +2% wobec `main`.
- Zrzuty: 11 mrowisk, żółwie, jaszczurki, ślimaki po deszczu na komputerze; mur i mrowisko na Pixelu 7.

## Niesprawdzone
- Prawdziwy iPad i telefon. Odsłuch żab znad laguny i trzcinowiska.
- Dwie osoby w jednym pokoju przez sieć (porównane były dwie osobne strony o tej samej godzinie i pogodzie gry).

## Do wiadomości
- Drzewa i kwiaty na łąkach stoją na telefonie gdzie indziej niż na komputerze (tak było wcześniej, nie ruszam). Siedliska celowo od nich nie zależą.
- Nowe zdanie przy mrowisku w deszczu: «Cuando llueve, todas se quedan en casa.» Tak jak sąsiednie zdania o mrówkach nie ma nagrania ani tematu, bo tylko opisuje to, co widać.
