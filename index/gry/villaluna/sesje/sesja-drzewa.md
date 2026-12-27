Do scalenia: 04a1396520a50dcf847debcdbf2954337f04566e

# Sesja „drzewa”: nowe gatunki
Gałąź `claude/villaluna-drzewa`. Numer `gra.js?v=` bez zmian.

| Zadanie | Pliki | Miejsce na mapie | Stan |
|---|---|---|---|
| nowe gatunki drzew: la encina, el álamo, el pino piñonero, el algarrobo, el madroño | nowy `especies.js`; `swiat.js` (tylko `rosliny()` i `wzory()`), `dal.js`, `slowa.js`, `drwa.js`, `maleza.js` (jeden filtr), `gra.js` (podpięcie), `slownik-origen.js`, `tematy.js`, `sluch/` | topole przy wodzie, chleb świętojański przy polach, pinie wyżej, dęby ostrolistne i chruścina na suchych stokach | gotowe |

## Co doszło
- Pięć gatunków, na komputerze 58 drzew, na dotyku 36. Stoją na końcu listy `DRZEWA`; dawne drzewa mają te same numery i miejsca (sprawdzone: 367 i 173).
- Cyprysy już w grze były, dlatego zamiast nich jest el madroño.
- Każde drzewo to słowo z pochodzeniem i zdaniem, do tego owoc, liść albo kora i to, co leży pod drzewem. O drzewo, którego nazwę się zna, można zapytać sąsiadów (pięć pytań).
- Z daleka drzewa mają własne odbitki (`dal.js`, obraz z odbitkami jest wyższy: 1024 × 768).
- Ścięte drzewo daje kłody i gałęzie w swojej barwie. Nowe drzewo, które wypadłoby na czyjejś działce ze starego zapisu, uchodzi za ścięte (`S.esp`).
- `maleza.js` nie był na liście plików zadania: zmieniony jest jeden warunek, żeby pod nowymi drzewami nie leżały szyszki i żołędzie dawnych gatunków.

## Sprawdzone
- `narzedzia/start.cjs` i `start.cjs telefon`: bez błędów, po scaleniu z aktualnym `main`.
- Rysowania, średnio na ujęcie (32 ujęcia): komputer 657,8 → 671,7 (+2,1%), telefon 385,0 → 390,1 (+1,3%).
- Klikanie nazw, rzeczy pod drzewami, pytania do sąsiadów, hasła słownika, ścinanie pinii i topoli, stary zapis z domem na działce; zrzuty z komputera i z telefonu.

## Niesprawdzone
- Prawdziwy iPad z Safari i prawdziwy telefon, także płynność.
- Rozpoznawanie nowych zdań przez mikrofon (słowa są w modelu; „piñonero” w nim nie ma, więc nie ma go na liście zdań).
- Gra we dwoje. Liczba drzew na dotyku i na komputerze jest różna, więc numery ściętych drzew się między nimi nie zgadzają. Tak było już wcześniej.
- Karteczka przy kolcach encina nie była klikana osobno.

## Do zrobienia przez innych
- Nagrać pięć kwestii: `sesje/nagrania-drzewa.txt` (D001–D005).
