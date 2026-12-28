Do scalenia: 604f041019553c6d6b770d32e9791d5cdd24afa3 (część A i wskazywanie całym ciałem). PRACUJĘ dalej nad częścią B, ostatni znak 28.12 09:34 UTC

# Powtórki poza szkołą i słowa bez fotografii (Z-A10, części 2 i 3), gałąź `claude/villaluna-repaso`

Zadanie od czatu rozdzielającego (sesja B). Na `main` wydaje sesja B.

## Teraz robię
| zadanie | pliki | miejsce na mapie | stan |
|---|---|---|---|
| A. powroty słów (`P.slowa`, `P.trudne`) po 1, 3, 7 i 21 dniach, poza szkołą | nowe `vuelven.js` i `vuelven-dane.js`, pojedyncze wiersze w `gra.js` i `preguntas.js`, `sluch/zdania.txt` (`v=18`) | rozmowy w całej wsi | gotowe |
| życzenie OP z 28.12: kto wskazuje, obraca się całym ciałem w tamtą stronę i na nas najwyżej zerka | `peticiones.js`, `zycie.js`, `gra.js` (`zerkanie`) | cała wieś | gotowe |
| B. 60 słów, których nie da się sfotografować | nowe `sin-foto.js`, `sin-foto-dane.js`, pojedyncze wiersze w `gra.js` i `vuelven.js`, `slownik-origen.js`, `sluch/zdania.txt` | przy pracy mieszkańców w całej wsi | gotowe |

Nie ruszam: `slowa-widoki.js` i słów na zdjęciach (czat „słowa”).

## Dla snów i innych scen
- `vuelven.paraVolver(ile=5)` → lista słów, którym najbardziej pora wrócić, najpilniejsze pierwsze: `{es, pl, pora, dificil, rzecz}`. `pora`: czy termin już minął. `rzecz`: `{x,y,z,r,wn}` najbliższej takiej rzeczy na świecie albo `null`.
- `vuelven.wynik(es,v)`: `2` albo `true` nazwane od razu (przerwa rośnie), `1` z podpowiedzią (przerwa zostaje), `0` albo `false` nie (słowo wraca po dziesięciu godzinach gry).
- Obie funkcje dotyczą słów tej osoby, która gra na tym urządzeniu (`P.vue`). Do prób: `VUELVEN=1` w konsoli znosi przerwy między pytaniami, `VUELVEN='nazwa'` dodatkowo wyłącza prośby o samo spojrzenie.

## Jak to działa
Sąsiad pokazuje na rzecz obok i nie pamięta nazwy, myli ją z podobną, prosi, żeby spojrzeć w jej stronę (tylko pierwszy powrót, tylko z daleka), albo pyta, co robi on sam lub ktoś obok. Najwyżej jedno pytanie na pięć minut i nigdy w cudzej rozmowie. Podpowiedź to początek słowa, potem sąsiad sam sobie przypomina. Pytanie bez odpowiedzi nie jest pomyłką.

## Słowa bez fotografii
Mieszkaniec mówi takie słowo zamiast zwykłej zaczepki, gdy osoba grająca przechodzi obok i widać, co ono znaczy: przy pracy (15 cech, 4 sposoby, 11 czasowników, „dentro”, „detrás”, „abajo”), gestem (8), wskazując na rzecz (7) albo z powodu pory, pogody i samopoczucia (14). Najwyżej jedno na cztery minuty, tylko od osób już poznanych i tylko gdy tę postać widać. Słowo i zdanie trafiają do dziennika. Gdy wraca, sąsiad jest w tej samej sytuacji i brakuje mu właśnie tego słowa. Do prób: `SIN_FOTO=1` w konsoli znosi przerwy, `VILLA.sinFoto.stan('paco')` pokazuje, co mógłby teraz powiedzieć.
Niektóre słowa trafiają się rzadko, bo wymagają konkretnej pracy (np. „ligero” i „juntos” w co czwarty dzień gry).
`tematy.js` bez zmian: osoba grająca nie dostała nowych tematów do wyboru.

## Naprawione po drodze
`P.pocz` było naraz licznikiem zdjęć na pocztówki i pamięcią o tym, kogo się poznało. Po sfotografowaniu nowego słowa rozmowa z sąsiadem kończyła się błędem. Licznik nazywa się teraz `P.pocztN` (także cztery miejsca w `handel.js`), stare zapisy przechodzą same.

## Nagrania
`sesje/nagrania-repaso.txt`: 388 kwestii ze stałym tekstem. Zdania, w które wchodzi nazwa rzeczy, czyta zwykły lektor.

## Nieobejrzane
Mikrofon z prawdziwym głosem i iPad. Do `sluch/zdania.txt` doszło około dwustu nazw rzeczy, których tablet dotąd nie mógł usłyszeć.
