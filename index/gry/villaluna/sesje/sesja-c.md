PRACUJĘ, ostatni znak 27.12 22:55 UTC, następny krok: osoba grająca sama ciągnie linę (`polea.js`, wiersze w `gra.js`), potem haki przy pozostałych domach z gospodarzem (`zapasy.js`).

# Sesja C (pomocnicza)

Skarpa i płaskowyż zostają przy sesji B. Nie ruszam plików skarpy poza jednym wierszem w `swiat.js` i oknem w `silnik.js`.

## Zrobione: Z-A7, część druga – haki z bloczkami (v=157)
- `polea.js`, `polea-dane.js`: Paco (worek mąki) i María (bela siana) w wybrane dni opuszczają ładunek na podest, a pod wieczór albo przed deszczem wciągają go, dłoń za dłonią; odważniki jadą w przeciwną stronę.
- Stan wynika z dnia, godziny i pogody, więc nic nie idzie przez `S`. Godziny Maríi (ok. 13:20 i 16:10) omijają rozwożenie mleka i dojenie.
- `zapasy.js`: `HAKI` i `hak()`; u Benita, Inés, Luisa, Pedra i na `kram` lina jest nadal nieruchoma.
- Pytanie «¿Para qué usas la polea?» w `tematy.js` i `sluch/zdania.txt`; kwestie do nagrania C037–C044.

## Zrobione: Z-A7, część pierwsza – okna (v=156)
- `ventanas.js`: w domach z wnętrzem okna mają dwa skrzydła na zawiasach, otwierane do środka. Miejsca zbiera `okno()` w `silnik.js` do `X.OKNA`.
- Stan jest w `S.ven` (`{'paco:0':1}`), zmienia go gospodarz gry (`zrob('ven',{o,v})`). Osoba grająca otwiera i zamyka okna od środka.
- Mieszkańcy wietrzą rano (cztery dni na pięć), zamykają przed snem i przed deszczem. Wołane z `goscina.js` (`G.okna`), bo to część ich pobytu w domu.
- `ventanas-dane.js`: kwestie, pytanie «¿Por qué abres las ventanas?», słowa. Wiersz w `tematy.js`.
- `izby.js`: `stanieWDomu(D,p,o)` mówi, czy w danym miejscu domu da się stanąć; `D.okO` włącza wnętrze, gdy ktoś z bliska patrzy w otwarte okno.

## Niezrobione
- Drzwiczki stryszków się nie otwierają: ładunek wisi wysoko, ale nie znika w środku (z dołu nie da się go tam wsunąć, potrzebna byłaby druga osoba na strychu).
- Osoba grająca nie ciągnie liny sama.
- Wchodzenie przez okno.
- Okna u Rosy mają osobny kod (`swiat.js`, `casa.js`) i dalej się nie otwierają.
- Nagrania: 44 kwestie w `sesje/nagrania-c.txt`. Zdań o oknach nie ma w `sluch/zdania.txt`.
- Do poprawy przy okazji: w `questy-1.js` María mówi «Rosa no tiene primas», a w `krewni.js` Rosa ma kuzynkę. Zmienić tekst i nagranie.

## Dla sesji B
- Przed pracą `git fetch` i scalenie `main`. Następny wolny numer: 158.
