Do scalenia: 3abbb64c (gałąź `claude/villaluna-telefon`, z `main` v=158)

# Telefon na korbkę w latarni (Z-A5)

| zadanie | pliki | miejsce na mapie | stan |
|---|---|---|---|
| aparat ścienny w latarni i drugi w chacie Mariny, dzwonienie, rozmowa, telefony do nas | nowe `telefono.js`, `telefono-dane.js`, `telefono-aparat.js`, `dzwieki/telefono.mp3`; wiersze w `gra.js`, `choza.js`, `faro.js`, `lektor.js`, `nagrania-spis.js`, `tematy.js`, `slownik-origen.js`, `sluch/`, `CLAUDE.md` | wnętrze latarni (151; −85), chata Mariny (63,6; −56,6) | gotowe |

## Jak działa
- Kręci się korbą, w drugim aparacie dzwoni, potem słuchawka idzie do ucha. Dzwoni kilka razy; gdy nikt nie odbierze: «No contesta nadie.»
- Marina odbiera, gdy jest w porcie, w chacie albo na dole w latarni i nie ma nic pilnego. Idzie do aparatu, zdejmuje słuchawkę płetwą i mówi «¿Diga?». Śpi, płynie, sprzedaje ryby albo rozwozi gazety: nie odbiera.
- We dwoje: druga osoba przy dzwoniącym aparacie widzi «Contesta». Co jedna powie, to druga ma na napisie; głos przenosi zwykła rozmowa głosowa.
- Rozłącza się: «Hasta luego», zamknięcie rozmowy, odejście od aparatu.
- Marina dzwoni sama najwyżej raz dziennie, w mniej więcej 6 dniach na 10, i tylko gdy ktoś jest przy drugim aparacie: deszcz, barka, lampa do nakręcenia.
- Dzwonek to prawdziwe nagranie, licencja MIT (`dzwieki/LICENCJA.md`).

## Do wydania
- Nowe kwestie Mariny: 34 w `sesje/nagrania-telefon.txt`. Bez nagrań mówi je głos na żywo, a gdzie go nie ma, zostaje napis.
- `sluch/robotnik.js` ma już `zdania.txt?v=16`.

## Niesprawdzone
- iPad i Safari: głos przez filtry w słuchawce (gdy filtry nie ruszą, gra zwykły głos, trochę ciszej), dotyk, płynność.
- Dwa prawdziwe urządzenia przez sieć: test był na dwóch kartach z udawanym połączeniem, bez rozmowy głosowej.
- Jak brzmi dzwonek i słuchawka: sprawdzone tylko, że grają właściwe pliki przez właściwy odtwarzacz.
