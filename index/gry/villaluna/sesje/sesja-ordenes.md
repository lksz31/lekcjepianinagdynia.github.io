Do scalenia: 8558eed0e0de8dae04ca869669958e01d941cc33

# Bruno słucha poleceń (decyzja OP: „Bruno ma sluchac polecen”)

| zadanie | pliki | miejsce na mapie | stan |
|---|---|---|---|
| polecenia głosem dla psa | nowe `perro-ordenes.js`, `perro-ordenes-dane.js`; `perro.js`, `perro-model.js`, `perro-dane.js`; w `gra.js` import, utworzenie i wywołanie; wiersze w `tematy.js`, `slownik-origen.js`, `sluch/zdania.txt` | tam, gdzie Bruno | gotowe |

## Stan na koniec
Sprawdzone w przeglądarce (komputer i Pixel 7, próby przez `VILLA`): wszystkie osiem poleceń, siéntese / sentarse / quieta i podpowiedzi Quique, obce słowo, pies nieznający osoby, wołanie z daleka, rzut patykiem i przyniesienie, miska, noc, lekcja, odejście Quique, polecenie w środku rozmowy, dymki po dotknięciu (telefon), zmiana mówiącej osoby, to samo miejsce psa po wiadomości z drugiego urządzenia (symulacja na jednej stronie), `start.cjs` na komputerze i telefonie, `punto.mjs`, `prosby.mjs`, `mikrofon.mjs`.

Niesprawdzone: prawdziwy mikrofon i model słuchu (sieć sesji blokuje jego adres), prawdziwy iPad i telefon, dwa urządzenia naprawdę połączone, przytrzymanie psa (dymki przy działającym mikrofonie). Nagrań Quique nie ma: lista w `nagrania-ordenes.txt`, do tego czasu mówi samym napisem.

Zmienione poza plikami psa: `gra.js`, `uszy.js`, `sluch.js`, `sluch/robotnik.js` (wersja listy zdań 36), `sluch/zdania.txt`, `tematy.js`, `slownik-origen.js`. Numer `gra.js?v=` bez zmian.
