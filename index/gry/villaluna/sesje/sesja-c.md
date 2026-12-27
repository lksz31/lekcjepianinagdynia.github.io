PRACUJĘ, ostatni znak 27.12 22:40 UTC, następny krok: haki z bloczkami przy strychach (nowy czat sesji C).

# Sesja C (pomocnicza)

Skarpa i płaskowyż zostają przy sesji B. Nie ruszam plików skarpy poza jednym wierszem w `swiat.js` i oknem w `silnik.js`.

## Teraz robię: haki
| zadanie | pliki | miejsce | stan |
|---|---|---|---|
| haki i bloczki przy strychach, mieszkańcy wciągają worek | `polea.js` (nowy), `polea-dane.js` (nowy), `zapasy.js` (`domyWsi`), jeden import i wywołania w `gra.js`, `tematy.js` | szczyty domów Paca i Maríi | w trakcie |

## Zrobione: Z-A7, część pierwsza – okna (v=156)
- `ventanas.js`: w domach z wnętrzem okna mają dwa skrzydła na zawiasach, otwierane do środka. Miejsca zbiera `okno()` w `silnik.js` do `X.OKNA`.
- Stan jest w `S.ven` (`{'paco:0':1}`), zmienia go gospodarz gry (`zrob('ven',{o,v})`). Osoba grająca otwiera i zamyka okna od środka.
- Mieszkańcy wietrzą rano (cztery dni na pięć), zamykają przed snem i przed deszczem. Wołane z `goscina.js` (`G.okna`), bo to część ich pobytu w domu.
- `ventanas-dane.js`: kwestie, pytanie «¿Por qué abres las ventanas?», słowa. Wiersz w `tematy.js`.
- `izby.js`: `stanieWDomu(D,p,o)` mówi, czy w danym miejscu domu da się stanąć; `D.okO` włącza wnętrze, gdy ktoś z bliska patrzy w otwarte okno.

## Niezrobione
- Haki i bloczki przy strychach (`zapasy.js`, `domyWsi`): nadal nieruchome, nikt ich nie używa.
- Wchodzenie przez okno.
- Okna u Rosy mają osobny kod (`swiat.js`, `casa.js`) i dalej się nie otwierają.
- Nagrania: 36 kwestii w `sesje/nagrania-c.txt`. Nowych zdań nie ma w `sluch/zdania.txt`.
- Do poprawy przy okazji: w `questy-1.js` María mówi «Rosa no tiene primas», a w `krewni.js` Rosa ma kuzynkę. Zmienić tekst i nagranie.

## Dla sesji B
- Przed pracą `git fetch` i scalenie `main`. Następny wolny numer: 157.
