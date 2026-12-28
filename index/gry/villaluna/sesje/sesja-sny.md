Do scalenia: 4a57ad5eddbb34a3493f086966f82103374a7b19

# Sny (Z-A11), gałąź `claude/villaluna-sny`

Zadanie od czatu rozdzielającego (sesja B). Na `main` wydaje sesja B. Numer `gra.js?v=` bez zmian; `sluch/zdania.txt?v=25`.

## Co jest
- Po zaśnięciu w łóżku nocą (nie w czasie sjesty) krótki sen, około minuty: do czterech rzeczy ze słowami do powtórki podpływa po kolei i czeka na nazwę (głosem albo pisaną: dotknięcie lub Enter). Po 9 s widać początek słowa, po 14 s więcej, po 19 s całe. Potem jedno spokojne zdarzenie i ranek.
- Cztery sny, co noc następny: pomarańcze jak balony i kot (`naranjas`), bańki na placu i kaczki w powietrzu (`burbujas`), śnieg do góry i krowa na chmurze (`nieve`), świetliki nad jeziorem układają się w kaczkę (`luces`).
- Budzi krok, Escape albo «quiero despertarme». Bez słów do powtórki jest samo zdarzenie. Słowo, przy którym nikt się nie odezwał, nie zmienia terminu.
- We dwoje każda osoba śni swoje; kto obudzi się pierwszy, czeka w łóżku na drugą osobę.
- Pliki: nowe `suenos.js`, `suenos-dane.js`, `suenos-rzeczy.js`; pojedyncze miejsca w `gra.js` i `sen.js`; 53 zwroty w `sluch/zdania.txt`, `la luciérnaga` w `slownik-origen.js`, opis w `CLAUDE.md`.

## Sprawdzone
`start.cjs` i `start.cjs telefon`; wszystkie cztery sny na zrzutach (komputer; pomarańcze, śnieg i świetliki także na telefonie w pionie); pisanie; przerwanie krokiem, Escape i zdaniem; sen bez słów; sjesta; dwie osoby naraz (udawane połączenie między dwiema przeglądarkami).

## Niesprawdzone
- iPad i płynność na prawdziwej karcie graficznej, prawdziwy mikrofon (model głosu nie pobiera się w tym środowisku).
- Nagrania myśli: `nagrania-sny.txt` (S001–S007). Do tego czasu są same napisy.

## Do zrobienia kiedyś
Kolejny sen to wpis w `SNY` (`suenos-dane.js`) i ewentualnie nowy nastrój albo zdarzenie w `suenos.js`.
