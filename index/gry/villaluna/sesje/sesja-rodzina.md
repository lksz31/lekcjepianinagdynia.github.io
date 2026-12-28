Do scalenia: 9e1a80180a5d8f233baec725fa2ea980e4df8b0c (krok 2: Quique w klasie i liczenie stopni). PRACUJĘ dalej, ostatni znak 28.12 14:41 UTC, następny krok: pies Bruno, potem gołębie. Krok 1 wydany w v=168.

# Rodzina z psem i gołębnik (Z-A9)
Gałąź `claude/villaluna-rodzina`, założona z `main` v=163.

| zadanie | pliki | miejsce na mapie | stan |
|---|---|---|---|
| dom nr 10 z bliska i jego wnętrze; Salvador i Nuria: figury, plan dnia, jedzenie, rozmowy, zarobki | nowe `palomeros*.js`; `cuesta.js`, `cuesta-uklad.js` (przełącznik `RODZINA`); wiersze w `gra.js` i w tabelach mieszkańców | skarpa, (65,4; −13,4) | dom, wnętrze, figury, plan dnia, spotkania i zakupy są; gotowe |
| Quique i trzecie krzesło w klasie | nowe `escuela-quique.js`, `palomeros-escalones.js`; wiersze w `escuela.js`, `escuela-plan.js`, `refugio.js` | dom nr 10, park za szkołą, La Cuesta | gotowe |
| pies Bruno, gołębie przy gołębniku | nowe pliki; `palomas.js` | dom nr 10 | czeka |
| odnawianie domu dzień po dniu, zupa Rosy | `palomeros.js`, `palomeros-dom.js`, `palomeros-plan.js` | dom nr 10 | gotowe: 15 dni gry, pomaga siedmioro sąsiadów, zupa co trzeci dzień |

## Krok 1: co jest
- W domu nr 10 mieszkają Salvador, Nuria i Quique: figury, łóżka, stół, kuchenka, kolacja o 20.85, mycie, wychodek przy ścieżce, sen, rozmowy, pytania i odpowiedzi.
- Remont trwa 15 dni gry od pierwszego uruchomienia (`S.obra.d`): dachówki, bielenie ścian pasami, malowanie drzwi, słupy, trzcina, winorośl, ławka. Sąsiad przychodzi pomóc, gdy ma wolną chwilę.
- Rosa co trzeci dzień zostawia zupę pod drzwiami (w deszcz czeka, aż przestanie padać), Nuria stawia garnek w oknie i następnego dnia go oddaje.
- Zakupy i zarobki: `handel.js`, `palomeros-plan.js`. Policzone na 90 dni gry: nikt z tej trójki nie zostaje bez pieniędzy.
- Przy okazji: `aseos.js`, osoba po umyciu rąk nie wraca już do miednicy, gdy myje się ktoś następny.
- `zdania.txt` ma numer 19 w `sluch/robotnik.js` (18 zajęły powtórki). Lista nagrań: `sesje/nagrania-rodzina.txt` (N001–N459, kwestie Quique osobno, bez głosu dorosłego).
- Niesprawdzone: prawdziwy iPad i telefon, rozpoznawanie nowych imion z mikrofonu, gra w kilka osób.

## Krok 2: co jest
- Quique siedzi na piątym krześle w klasie, jest na obu lekcjach i wtrąca się przy każdym ćwiczeniu (`escuela-quique.js`). W dni gazety Nico i Trini czekają przy drodze, wtedy na drugiej lekcji bywa tylko on.
- Codziennie ok. 17 schodzi na plażę i liczy stopnie uliczki od dołu do góry. Zwykle gubi jeden; kto idzie z nim od początku i nic nie mówi, temu wychodzi 132. Wynik pamięta się na tym urządzeniu (`P.palomeros.esc`).
- Reszta dnia: szkoła, obiad z rodzicami na murku, trzymanie drabiny przy dachu albo karmienie gołębi, zapisywanie liczb w zeszycie, przerwy z Nico i Trini.
- Krzesła przed deszczem chowają się i wracają wszystkie, także nowe.
- `zdania.txt` ma numer 22 w `sluch/robotnik.js`. Lista nagrań: N001–N594, kwestie Quique osobno (czekają na głos dziecka).
- Niesprawdzone: prawdziwy iPad i telefon, rozpoznawanie nowych zdań z mikrofonu, gra w kilka osób.
