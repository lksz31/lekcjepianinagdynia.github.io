Do scalenia: 4a2157ce97d523f62c3587d28477a26e3ad7bc37 (krok 3: pies Bruno). PRACUJĘ dalej, ostatni znak 28.12 15:31 UTC, następny krok: gołębie przy gołębniku. Kroki 1 i 2 zgłoszone wcześniej.

# Rodzina z psem i gołębnik (Z-A9)
Gałąź `claude/villaluna-rodzina`, założona z `main` v=163.

| zadanie | pliki | miejsce na mapie | stan |
|---|---|---|---|
| dom nr 10 z bliska i jego wnętrze; Salvador i Nuria: figury, plan dnia, jedzenie, rozmowy, zarobki | nowe `palomeros*.js`; `cuesta.js`, `cuesta-uklad.js` (przełącznik `RODZINA`); wiersze w `gra.js` i w tabelach mieszkańców | skarpa, (65,4; −13,4) | dom, wnętrze, figury, plan dnia, spotkania i zakupy są; gotowe |
| Quique i trzecie krzesło w klasie | nowe `escuela-quique.js`, `palomeros-escalones.js`; wiersze w `escuela.js`, `escuela-plan.js`, `refugio.js` | dom nr 10, park za szkołą, La Cuesta | gotowe |
| pies Bruno | nowe `perro.js`, `perro-model.js`, `perro-dane.js`; wiersze w `gra.js`, `gatos-model.js`, `gatos.js`, `en-brazos.js`, `palomeros.js`, `zycie.js`, `peticiones.js` | dom nr 10, park, La Cuesta | gotowe |
| gołębie przy gołębniku | nowe `palomar.js`, `palomar-dane.js`; `palomas.js`, wiersze w `gra.js`, `pytania.js` | dom nr 10, sznur przed domem Remedios | gotowe |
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

## Krok 3: Bruno
- Pies chodzi za Quique przez cały dzień: do szkoły (na lekcji śpi za krzesłem), na plażę i z powrotem przy liczeniu stopni, pod drabinę. Je z miski przy drzwiach, śpi na kocu. Można go pogłaskać (podstawia grzbiet, brzuch, podaje łapę) i zapytać o niego każdą postać.
- Rozmowy: Quique, Nuria, Salvador i sąsiedzi. Nowe kwestie: N595–N642 w `sesje/nagrania-rodzina.txt` (Quique osobno). `zdania.txt` ma numer 27 w `sluch/robotnik.js`.
- Naprawione przy okazji, błędy sprzed tego zadania: `zycie.js` (w dniu roznoszenia gazety, po wejściu do gry w porze pracy Mariny, wszystkie postacie dostawały miejsce NaN i znikały), `peticiones.js` (pytanie «¿Dónde duerme…?» było brane za polecenie «duerme»).
- Niesprawdzone: prawdziwy iPad i telefon, odsłuch szczekania w grze, rozpoznawanie nowych zdań z mikrofonu, gra w kilka osób.
- Pomysł poza opisem zadania, do decyzji OP: polecenia dla psa po hiszpańsku («ven», «siéntate», «quieto»). Nie zrobione.

## Krok 4: gołębie
- Dwanaście gołębi: rano wychodzą na półki, kilka razy dziennie robią trzy koła nad skarpą, siadają na daszku i murku, jedzą na podwórku, gdy Salvador albo Quique sypie ziarno, a na noc i przed deszczem wchodzą do środka. Biegnąca osoba i Bruno je płoszą, spokojny spacer nie.
- Przed domem nr 5 jest sznur z praniem Remedios (samej Remedios nie ma, czeka na decyzję OP); trzy gołębie na nim siadają.
- Rozmowy: Salvador, Quique, Nuria, Marina i odpowiedzi pozostałych. Nowe kwestie: N643–N673 (Quique osobno). `zdania.txt` ma numer 28 w `sluch/robotnik.js`.
- `pytania.js`: pytania o stopnie, psa i gołębie są sprawdzane przed pytaniami o rodzinę, bo «el perro de Quique» albo «la ropa de tu madre» dostawały odpowiedź o krewnych.
- `palomas.js`: ptak i jego ruch wydzielone do `stadoPalom`; stado z placu zachowuje się jak wcześniej (sprawdzony cały dzień gry).
- Listów przez gołębie nie ma, czekają na historię wybraną przez OP.
- Niesprawdzone: prawdziwy iPad i telefon, odsłuch gruchania przy gołębniku, rozpoznawanie nowych zdań z mikrofonu, gra w kilka osób.
