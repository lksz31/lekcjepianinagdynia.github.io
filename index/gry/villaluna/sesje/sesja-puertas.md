PRACUJĘ, ostatni znak 29.12 01:30 UTC, następny krok: próby pukania, dziurki i wizjera; potem słowa, nagrania i sprawdzenie zadań

# Sesja „puertas”: drzwi na klucz, wizjer, dziurka od klucza, pukanie

Gałąź `claude/villaluna-puertas`. Kwestie do nagrania: `sesje/nagrania-puertas.txt`.

| zadanie | pliki | miejsce na mapie | stan |
|---|---|---|---|
| zamykanie na klucz widoczne u wszystkich | `goscina.js`, `goscina-dane.js`, nowe `puertas*.js` | drzwi domów | w trakcie |
| pukanie, „¿Quién es?”, odpowiedź głosem | jw., `tematy.js`, `sluch/` | jw. | czeka |
| dziurka od klucza i wizjer | nowe `puertas*.js` | jw. | czeka |
| słowa przy drzwiach | `slownik-origen.js` | jw. | czeka |
| próba: zadania i zaproszenia nie utykają, także we dwoje | – | – | czeka |

## Ruszane pliki
- nowe: `puertas.js` (zamki, klucz, pukanie, dziurka, wizjer), `puertas-dane.js` (tabele i kwestie)
- `goscina.js`: wywołania `zamki.*`; `izby.js`: zamek i wizjer na skrzydle; `wieza.js`: okrągła maska wizjera; `slowa.js`, `palomeros-dom.js`: po jednym dopisku; `gra.js`: import, przekazanie funkcji, kamera i światło przy dziurce, łapy z kluczem

## Ustalenia
- Zamka nie mają tylko pusty dom (duende) i wieża (ladron). Dom cioci Rosy zostaje otwarty, bo osoba grająca w nim mieszka.
- Kto jak często zamyka w dzień: `W_DZIEN`. Marina nie zamyka w dzień nigdy (jej telefon jest dla całej wsi). U Palomerosów zamek działa od 11. dnia.
- Dla innych modułów: `INTIMO.push(id=>…)` w `puertas.js` zasłania dziurkę, gdy ktoś się w domu myje albo przebiera.
