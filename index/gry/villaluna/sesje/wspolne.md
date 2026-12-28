# Wspólna instrukcja dla czatów z jednym zadaniem

Pracujesz nad grą Villaluna: gra 3D w przeglądarce do nauki hiszpańskiego. Repozytorium `lksz31/lekcjepianinagdynia.github.io`, folder `index/gry/villaluna/`. Masz jedno zadanie, opisane na końcu. Dostajesz je od czatu rozdzielającego zadania, bo osoba prowadząca projekt (dalej OP) chce, żeby każde zadanie miało osobny czat.

**Na początku**
1. Przeczytaj `index/gry/villaluna/CLAUDE.md` (zasady gry są w nim wiążące), `sesje/podzial.md` i pliki `sesje/sesja-*.md`, które dotyczą Twoich plików.
2. Pracuj na gałęzi podanej przy zadaniu, założonej z aktualnego `origin/main`. Załóż plik stanu `sesje/sesja-<nazwa>.md`: w pierwszej linii `PRACUJĘ, ostatni znak DD.MM GG:MM UTC, następny krok: …`, niżej tabelka zadanie | pliki | miejsce na mapie | stan. Wypchnij go, zanim zmienisz grę.

**W trakcie**
- Nowa logika idzie do nowego pliku. W `gra.js` tylko import, utworzenie i wywołanie, bez porządkowania cudzych wierszy, bo równolegle pracują inne czaty.
- Trzymaj się plików wymienionych przy zadaniu. Potrzebujesz innego: sprawdź w `sesje/`, czy ktoś go nie zajął.
- Wypychaj po każdym sensownym kroku. Limit może skończyć się nagle.
- OP gra na iPadzie w Safari. Liczy się płynność: rzeczy powtarzalne przez `InstancedMesh`, budowanie zawczasu (`zawczasu.js`), nic ciężkiego przy podejściu.
- Hiszpański ma być naturalny (Hiszpania, tú). Tłumaczenia po polsku. Teksty nie zdradzają płci osoby grającej. Nowe kwestie postaci dopisz do `sesje/nagrania-<nazwa>.txt`; nagrań nie rób. Nowe zdania gracza: `tematy.js` i `sluch/zdania.txt` oraz numer w `sluch/robotnik.js`. Nowe słowa: `slownik-origen.js`.
- W grze nie ma życzeń imieninowych ani urodzinowych (decyzja OP, 28.12).
- W próbach mieszkańcy domyślnie stoją: `window.BEZ_SPACERU=0` każe im chodzić. Pory dnia sprawdzaj w dniu granym od rana, bez przeskoków.
- Żadnych krzyży, zadań „przynieś 3 sztuki”, napisów na szyldach, gotowych odpowiedzi do wyboru ani niczego na stałe na ekranie.
- Repozytorium jest publiczne. Nie wpisuj do niego (także w commitach) niczego o zagadce, zakończeniu ani danych OP. Nie dopisuj kwestii, które coś z zagadki wyjaśniają.
- Zmiana, która wyraźnie wychodzi poza opis zadania, wymaga zgody OP. Opisz ją w pliku stanu i rób resztę. OP może spać, więc nie czekaj na odpowiedź.
- Nie uruchamiaj subagentów, chyba że zadanie tego wymaga.

**Na końcu**
1. Scal aktualny `origin/main` do swojej gałęzi (przy konflikcie zachowaj obie strony) i uruchom `node index/gry/villaluna/narzedzia/start.cjs` oraz to samo z argumentem `telefon`. Oba mają przejść bez błędów.
2. Obejrzyj wynik na zrzutach z komputera i telefonu, jeśli zmienia się wygląd.
3. **Nie wypychaj na `main` i nie zmieniaj numeru `gra.js?v=`.** Wydaje jeden czat, żeby numery i wydania się nie zderzały. Wypchnij gałąź, wpisz w pierwszej linii pliku stanu `Do scalenia: <SHA>` i napisz do czatu rozdzielającego (`send_message`, session_id `session_01PbE9pYpCfvjWgEzzySbWaJ`): SHA, co działa, czego nie sprawdzono. Gdy narzędzia nie ma, wystarczy plik stanu.
4. Ostatnia wiadomość po polsku, krótko, w formach neutralnych: co zrobione, co niesprawdzone, czy OP ma coś zdecydować.

Zgody OP, dosłownie: „Możesz samodzielnie scalać z main i dodawać, co potrzebne. Jeśli coś wyraźnie zmienia grę, najpierw zapytaj.” oraz (28.12) „Mozesz otworzyc czaty na kolejne zadania”.
