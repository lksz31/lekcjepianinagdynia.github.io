# Rada: rozmowa osoby grającej z mieszkańcami (2.01.2027)

Życzenie OP: „Ma być jak najlepsza komunikacja, głosy mają się nie zmieniać”. Zwołuje i wprowadza zmiany sesja A.

## Jak zdanie trafia dziś do odpowiedzi
1. `gra.js`, `mow()` → `slysz(t,k)` próbuje po kolei: prośba, lekcja, telefon, Bruno, «Paco, ¿y tú?», prośby głosem (`peticiones`), odpowiedź na pytanie mieszkańca (`preguntas`), krótkie „sí/no” (`reaccion`), **`wybrane()` = temat z dymka**, `reaccion` drugi raz, `inaczej()`.
2. `wybrane()` (`gra.js` ok. 183) bierze dymek, gdy `ocenOdp` ≥ .6 albo gdy `mowaO` znajdzie **jedno** słowo z tematu lub słów pokrewnych (`tematy.js`, trzecia i czwarta kolumna) w zdaniu do trzech ważnych słów. Dymków bywa ponad dwadzieścia naraz.
3. Dopiero potem `swobodnie()` → `Rozum.rozum()` (`rozumie.js`: poprawki, `WZORY`, «¿Quieres decir…?») → `Pytania.odpowiedz()` (`pytania.js`: długa lista warunków, wiedza `WIEDZA`) → `reaccion.luzno` → ogólnik.
4. Wątek: jeden obiekt `ost` w `pytania.js` (temat rzeczy, `bo`, `pyt`), bez osoby, o której mowa, i bez rodzaju ostatniego pytania.

## Zmierzone (`node narzedzia/rozmowy.cjs`, zdania w `narzedzia/rozmowy.txt`)
28 ze 123 zdań dostaje odpowiedź na temat. Zdania dobrano tak, żeby trafiać w słabe miejsca.
- temat z dymka zamiast odpowiedzi: «Me llamo Ola» → «¿Cómo se llama este sitio?», «¿Me das un pan?» → «Huele muy bien», «¿Qué vas a hacer mañana?» → pożegnanie i koniec rozmowy;
- poprawianie dobrego hiszpańskiego: «Mucho gusto» → «Mucho me gusta», «mucho frío» → «muy frío», «divertido» → «vertido», «tipo» → «tío», ginie «también»;
- zły ton: «Mi abuelo murió» → «Qué bien. Dale un abrazo de mi parte»;
- brak wątku: po «¿Dónde está Paco?» nie działa «¿Y Luis?», «¿Cuántos años tiene?»; «Muy bien, gracias. ¿Y tú?» → «De nada»;
- brak zwykłych tematów: wczoraj i jutro, kolor, zawód, zwierzę, «café o té»; ogólniki o sobie sprzeczne z postacią (Marina bez łodzi);
- mieszkaniec wtrąca własne pytanie i potem bierze następne pytanie gracza za odpowiedź na nie.

## Czego nie wolno zmienić
- Bez kluczy API, bez serwera, bez głosu syntezatora. Całość liczy się na urządzeniu (iPad, Safari).
- «punto» kończy zdanie. Nie ma gotowych odpowiedzi do wyboru. Mieszkańcy mówią tylko po hiszpańsku, wybaczają błędy i poprawiają je.
- **Jedna postać to jeden głos, zawsze ten sam.** Przepisy: `GLOSY` (`glos-zywy.js`, `palomeros-dane.js`, `parejas-dane.js`). Na tablecie kwestia bez nagrania jest niema, więc liczba nowych zdań ma znaczenie, a zdania składane z kawałków psują melodię.
- Lato 1983, Hiszpania, tú. Poziom A1–A2. Nic o zagadce. Teksty nie zdradzają płci osoby grającej.

# Opinie i decyzje
| Głos rady | Najważniejsze | Decyzja |
|---|---|---|
| nauka języka | smutne wieści przed wszystkim innym; głośno poprawiać tylko pewne błędy, najwyżej dwa na rozmowę; każdy ma własną odpowiedź o wczoraj, jutrze, jedzeniu, kolorze itd.; puste ogólniki usunąć | przyjęte; dane w `rozmowa-dane.js` |
| głosy | nikt nie dostaje cudzego głosu; na tablecie 32% z 769 odpowiedzi jest niemych, dziurawych albo sklejonych (Salva, Nuria, Remedios: 76%); jedno brakujące zdanie ucisza całą wypowiedź | przyjęte; `lektor.js` i nagrania tym samym przepisem, po porównaniu w liczbach |
| osoba grająca | niezależna próba kontrolna, 100 zdań (poza repozytorium); mieszkaniec uparcie czeka na odpowiedź na swoje pytanie, nawet gdy ktoś pyta o coś innego albo się żegna; temat z dymka zastępuje wypowiedź | przyjęte |
| budowa dialogu | – | czekamy |
