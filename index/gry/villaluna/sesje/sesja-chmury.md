Do scalenia: 117d80c2 (scalone z main, oba testy startowe przechodzą, 28.12). Zadanie skończone.

# Sesja „chmury”: niebo z nadchodzącym frontem i prawdziwymi rodzajami chmur
Gałąź `claude/villaluna-chmury`. Numer `gra.js?v=` bez zmian.

| Zadanie | Pliki | Miejsce na mapie | Stan |
|---|---|---|---|
| rodzaje chmur, front od morza, burza z wieżami i kowadłem, ładne dni | nowe `nubes.js`, `nubes-dane.js`; `malarstwo.js` (malowanie nieba), `lluvia-obraz.js`, `silnik.js` (tylko `nieboU`/`niebo`) | całe niebo | gotowe |
| słowa o chmurach, myśli, kwestie Mariny, Pedra i Maríi | nowe `nubes-palabras.js`; `tematy.js`, `sluch/zdania.txt`, `sluch/robotnik.js` (`zdania.txt?v=26`), `slownik-origen.js`, `gra.js` (podpięcie), `sesje/nagrania-chmury.txt` | – | gotowe |

Kiedy pada, zostaje bez zmian (`lluvia.js` nietknięty).

**Ruszone poza listą zadania, po jednym wierszu:** `pedzel.js` (`niebo()`: cienkie pociągnięcia na brzegach chmur) i `slowa.js` (`biezace`: „la nube” nie stoi już na pustym niebie).

**Dla sesji „upal”:** gdy `pogoda.baza` spada do −.30, zwykłe chmury dnia same znikają (`nubes.sucho`), nic nie trzeba dopisywać.

**Sprawdzone:** plansza 16 ujęć (osiem rodzajów nieba, dzień i zachód), telefon (Pixel 7) na trzech ujęciach, ruch chmur bez skoków (krycie zmienia się równo co 0,2 s, także przy podmianie mapy), myśli, kwestie i podpisy na zdjęciu, każde słowo z nowych zdań jest w słowniku. Koszt: mapa chmur to ok. 13–17 ms z klatki trwającej ok. 2,5 s na maszynie bez karty graficznej, czyli poniżej 1%; różnica całej klatki przed i po mieści się w rozrzucie pomiaru.

**Niesprawdzone:** prawdziwy iPad i Safari, dwie osoby na dwóch urządzeniach naraz (chmury liczą się tylko z dnia i godziny), odsłuch grzmotów i podmuchu, rozpoznawanie nowych słów mikrofonem.

**Do nagrania:** `sesje/nagrania-chmury.txt`, 22 kwestie.

**Pominięte:** cień chmur na ziemi (miał być tylko, gdy tani).
