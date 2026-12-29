PRACUJĘ, ostatni znak 29.12 00:45 UTC, następny krok: wspólna tabela zajęć rutina.js + rutina-dane.js

# Codzienne życie każdego mieszkańca, bez wyjątku
Gałąź `claude/villaluna-rutina`. Numer `gra.js?v=` bez zmian. Kwestie do nagrania: `sesje/nagrania-rutina.txt`.

| zadanie | pliki | miejsce na mapie | stan |
|---|---|---|---|
| próba: osoba × czynność przez kilka dni | nowe `narzedzia/rutina.cjs` | cała wieś | gotowe |
| wspólna tabela dnia i uzupełnienie pustych pól | nowe `rutina.js`, `rutina-dane.js`; wiersze w `colada*.js`, `cocina*.js`, `aseos.js`, `bano*.js`, `zapasy.js` | domy, studnia, pralnia, wychodki | czeka |

## Przed zmianami: dni 1–6, każdy grany od 5:00, bez przeskoków
Liczba razy i w ilu dniach. Osoba grająca stoi na placu (9, −13), więc kuchnie po drugiej stronie wsi i we młynie liczą się tylko z godziny, a nie z widocznej pracy.

| osoba | pierze | woda | gotuje | zakupy | myje się | toaleta | je | zmywa | śpi |
|---|---|---|---|---|---|---|---|---|---|
| rosa | 2× (2/6 dni) | – | – | 3× (2/6 dni) | – | 14× (6/6 dni) | – | – | 9× (6/6 dni) |
| paco | – | – | 12× (6/6 dni) | – | – | 16× (6/6 dni) | – | – | 6× (6/6 dni) |
| benito | – | – | – | 1× (1/6 dni) | – | 15× (6/6 dni) | – | – | 9× (6/6 dni) |
| carmen | 3× (3/6 dni) | – | 1× (1/6 dni) | 2× (2/6 dni) | – | 15× (6/6 dni) | – | – | 8× (6/6 dni) |
| nico | – | – | – | – | – | 7× (6/6 dni) | – | – | 9× (6/6 dni) |
| trini | – | – | – | – | – | 5× (4/6 dni) | – | – | 9× (6/6 dni) |
| maria | 2× (2/6 dni) | – | 11× (6/6 dni) | 2× (2/6 dni) | – | 16× (6/6 dni) | – | – | 6× (6/6 dni) |
| ines | – | – | 27× (5/6 dni) | 10× (5/6 dni) | – | 11× (5/6 dni) | – | 4× (4/6 dni) | 7× (5/6 dni) |
| luis | – | – | 9× (5/6 dni) | 2× (2/6 dni) | – | 6× (4/6 dni) | – | – | 5× (5/6 dni) |
| pedro | – | – | 1× (1/6 dni) | 1× (1/6 dni) | – | 17× (6/6 dni) | – | – | 9× (6/6 dni) |
| mar | – | – | – | 1× (1/6 dni) | – | 8× (6/6 dni) | – | – | 4× (4/6 dni) |
| duende | – | – | – | 1× (1/6 dni) | – | 18× (6/6 dni) | – | – | 6× (6/6 dni) |
| luz | – | – | 32× (5/6 dni) | – | – | 14× (5/6 dni) | – | 4× (4/6 dni) | 5× (5/6 dni) |
| ladron | – | – | 12× (6/6 dni) | 4× (4/6 dni) | 16× (6/6 dni) | 17× (6/6 dni) | – | – | 6× (6/6 dni) |
| kram | – | – | 11× (6/6 dni) | – | – | 18× (6/6 dni) | – | – | 9× (6/6 dni) |
| salva | – | – | 1× (1/6 dni) | – | – | 18× (6/6 dni) | 5× (5/6 dni) | – | 9× (6/6 dni) |
| nuria | – | – | – | – | – | 16× (6/6 dni) | – | – | 9× (6/6 dni) |
| quique | – | – | – | – | – | 14× (6/6 dni) | 5× (5/6 dni) | – | 9× (6/6 dni) |
| remedios | – | – | – | – | – | 18× (6/6 dni) | – | – | 9× (6/6 dni) |

Puste pola: 105 ze 171. Wody nie nosi nikt.

Próba: `node narzedzia/rutina.cjs 2 1` (dwa dni od pierwszego); kilka naraz z `WYNIK=plik`, potem `scal`.
