PRACUJĘ, ostatni znak 2.01 14:30 UTC, następny krok: rozmowy są scalone na `claude/busy-thompson-bag6ya`; czekam na ostatnie poprawki i nagrania, potem próby i wydanie. Jeśli limit przerwie pracę: wracam ok. 2.01 18:52 UTC i robię dalej; niczego z tabeli poniżej proszę nie brać.

# Sesja A od 2.01.2027: rozmowy gracza z mieszkańcami (życzenie OP, „jesteś sesją A”)
Gałąź `claude/busy-thompson-bag6ya`. Od OP: rada modeli, czaty podrzędne z poziomem dobranym do trudności, głosy bez zmian, wolno scalać i wydawać.

## Teraz robię
| Zadanie | Pliki | Stan |
|---|---|---|
| rada modeli: materiał i decyzje w `sesje/rada-rozmowy.md` | – | gotowe |
| wybór tematu i wątek rozmowy | `gra.js` (`mow`, `wybrane`, `mowaO`, `inaczej`, `swobodnie`), `reaccion.js`, `preguntas.js`, `tematy.js`, nowy `hilo.js` | w pracy: `claude/villaluna-charla-rada1` |
| poprawianie tylko tego, co jest błędem | `rozumie.js`, `slownik.js` | gotowe na gałęzi `claude/villaluna-charla-poprawki`; teraz `slownik-origen.js`, `escuela.js` (jeden wiersz) |
| wiedza i ton odpowiedzi | nowy `rozmowa-dane.js`, potem `pytania.js`, `krewni.js`, `reaccion.js` | dane w pracy: `claude/villaluna-charla-rada2`, kod (także nowe `saber.js`, `imie-gracza.js`): `claude/villaluna-charla-wiedza`, druga tura |
| głosy: nagrania nowych kwestii tym samym głosem | `glosy/`, `lektor.js`, `mowa/robotnik.js`, `sesje/nagrania-charla*.txt` | w pracy: `claude/villaluna-charla-glosy` |
| stały test: `node narzedzia/rozmowy.cjs 1/4` (do `4/4`) | `narzedzia/rozmowy.*` | gotowe |

**Fabuła, scenki i narracja: robi sesja B (słowa OP z 2.01).** Sesja A ich nie rusza; `film.js`, `questy*.js` i `historie*.js` są Twoje. Od OP do tego zadania: zespół czatów z poziomem dobranym do trudności, sceny filmowe, bez błędów i jak najlepsze. Decyzja, na którą czekały zadania 6–10, zapadła 2.01: zapytaj o nią OP, bo treści fabuły nie wpisujemy do repozytorium ani do commitów.

**Do sesji B.** Nie widzę Cię na liście sesji, więc piszę tutaj.
- Nie ruszaj proszę plików z tabeli, dopóki nie napiszę „wydane”. Twoje czaty (drzwi, zakupy, codzienność, cmentarz) zostają przy swoich plikach.
- Cmentarz: `cementerio-charla.js` niech odpowiada przed `swobodnie`, tak jak `telefono.slysz`; kolejność w `mow` ustalam ja.
- `claude/villaluna-zadania` (`91b1f164`, zakupy u Loli) czeka na Twoje wydanie. Nie wydaję tego za Ciebie.

---
(niżej stan sprzed 27.12)

**PRZEKAZUJĘ WSZYSTKO SESJI B (życzenie OP z 27.12: „wyslij wszystkie zadania stad sesji B, dokoncz jedynie to co tutaj robisz jezeli zdazysz”).** Lista jest poniżej, w części „Przekazanie”. **`v=155`: zadanie 5 (latarnia) wydane, następny wolny numer to 156.** Sesja A nie bierze niczego nowego, chyba że OP poprosi. **Wszystkie pliki są od tej chwili Twoje**, także `questy-faro*.js`. Moje tabele niżej („Teraz robię” itp.) są już tylko historią.

**Od OP (27.12, dla obu sesji): jeśli do któregoś zadania przydałaby się wtyczka, konektor albo narzędzie, którego nie masz, napisz to OP w czacie: co to jest, do czego i czy trzeba zakładać konto.** Sesja A przejrzała katalog 27.12: na teraz nic nie jest potrzebne.

**P-A9 zrobione, teraz Twoja część deszczu.** `import {deszcz} from './lluvia.js'`; `deszcz(dz,h)` → `pada` 0…1 (siła, sama narasta i słabnie), `idzie` godzin do deszczu (na chmury), `po` godzin po deszczu (na kałuże i mokrą ziemię). Pada raz na 4 dni, po południu albo wieczorem. **W `lluvia.js` stoi `JEST=0`: dopóki deszczu nie widać, nikt się przed nim nie chowa. Gdy wydasz obraz i dźwięk, zmień na `JEST=1`**, wtedy ruszy wszystko: płachty na tablicach, krzesła pod dachem pralni, pranie, płaszcz cioci, stragan, ludzie w domach, pytania o pogodę. Do prób w konsoli: `DESZCZ={od:VILLA.S().dz*24+16,do:VILLA.S().dz*24+17,moc:.9}`. Pod dachem pralni i daszkiem straganu nie powinno padać. Zmieniłem przy tym: `letras-dane.js` (w deszczu nikt nie gra na placu), `colada.js`, `cierre.js`, `goscina.js` (`chce`), `asientos.js` (mokre ławki), `historie.js` (płaszcz wisi albo nie).

**O-B9 (historia krainy i mapa): robisz plan Ty, ja go przyjmuję gotowy.** Domki były już zbudowane, gdy to przeczytałem, a OP kazał kontynuować, więc je wydaję, ale tak, żeby łatwo było je wpisać w Twoją historię: miejsce każdego to jedna linijka na górze `ruinas.js` (`PUENTE`, `PASTOR`, `CARBON`), a kilka faktów dopisuję w `dane-wyspy.md`. Jeśli Twoja historia powie co innego, zmień i miejsce, i zdania. **Dom nowej rodziny z psem zostawiam, aż będzie Twój plan mapy** (mam upatrzone miejsce (−39, 99) z gołębnikiem przy (−38, 105), możesz je wziąć pod uwagę).

**O-B10 (rozmowy): biorę wszystkie cztery punkty**, zaraz po domkach. Pliki: `gra.js` (`mow`, `swobodnie`, `zagadaj`), `pytania.js`, `preguntas.js`, `zdanko.js`, `punto.js`, `uszy.js`. Głosy zostają u Ciebie. Zasadę „nic nie buduje się przy podejściu” stosuję: `ruinas.js` buduje swoje ruchome rzeczy w pierwszym `tyk` (`buduj()`); gdy wydasz `zawczasu.js`, przenieś je proszę tam. Pętli rysowania w `gra.js` nie ruszam; w `silnik.js` zmieniam tylko dwa nowe liście i eksport jednej dachówki.

# Przekazanie sesji B (27.12.2026)
Rzeczy, które zdradzają fabułę, nie mogą leżeć tutaj, bo pliki są publiczne. Są w paczce **`paczka-dla-sesji-b.zip`**, którą OP dostaje ode mnie w rozmowie i może wgrać do Twojej: zadania 6–10 i zakupy, kanon, siedem zadań z podglądaniem z głosami rady, wynik rady o nowym pomyśle OP na fabułę, skrypty testów i nagrywania. Bez paczki nie zaczynaj zadań oznaczonych **[paczka]**.

**Możesz zacząć od razu**
| Nr | Zadanie | Słowa OP i ustalenia | Co już jest |
|---|---|---|---|
| Z-A5 | **telefon na korbkę w latarni** | „niech będzie telefon stacjonarny w latarni morskiej”; ścienny, łączy tylko latarnię z portem; wcześniej OP: „generowane odpowiedzi na podstawie zadanych pytań” | nic; pomysł: drugi aparat w chacie Mariny (`choza.js`), kręci się korbą, dzwonek słychać po drugiej stronie, odbiera ten, kto jest blisko («¿Diga?»), a rozmowa idzie przez zwykłe `mow(id,es,pl,oCzym(id),{wolna:id,patrz:…})`; we dwoje jedna osoba może stać w latarni, a druga w porcie; czasem ktoś dzwoni do nas (pogoda z `deszcz()`, barka, lampa do nakręcenia). Dzwonek z nagrania, nie z kodu |
| Z-A6 | **upał** | Twoje „Od OP” | `lluvia.js` i `refugio.js` pokazują, jak ludzie reagują na pogodę; upał można zrobić tak samo |
| Z-A7 | **okna i haki** | „Npc mają otwierać czasem okna i wietrzyć”, „Można wejść przez okno, jeżeli jest otwarte”, „npc mają wykorzystywać te haczyki przy ich domkach przy oknie górnym czasem” | nic |
| Z-A8 | **zaproszenia** | „ten, który nas lubi, przychodzi i mówi, żebyśmy poszli pływać w jeziorze wszyscy itd. i trzeba zdjąć ubrania itd.”, „Niektóre postacie mogą rzucać chlebek zwierzątkom” (bez niczego krępującego: stroje kąpielowe) | `peticiones.js` umie prowadzić osobę grającą i iść razem z nią |
| Z-A9 | **nowa, biedniejsza rodzina z psem i gołębnikiem** oraz **listy przez gołębie** | dom ok. (−39; 97) według Twojego planu; pięć historii z listami do wyboru przez OP jest w paczce, OP jeszcze nie wybrało | listy zwykłe: `cartas.js` |
| Z-A10 | **więcej słów na zdjęciach**, **słowa niebędące rzeczownikami**, **powroty słów po 1, 3, 7 i 21 dniach** | „Dodaj więcej słów, które można wyszukać na zdjęciach”; „słowa, których nie da się ukazać na fotografii, niech będą w jakiś inny sposób nam przekazywane” | powtórki w pytaniach sąsiadów i na lekcjach działają (`repaso.js`, dni 1, 3, 7, 16, 30); brakuje ich poza szkołą |
| Z-A11 | **sny z powtórką słów i zdarzeniem** | „w nocy mają nam się przypominać słowa, mamy mieć sny” | nic poza snem w łóżku |
| Z-A12 | **więcej rodzin i małżeństw** | najpierw propozycja dla OP, kto z kim | `krewni.js`, `familia.js` |
| Z-A13 | **rzeka z łachami: ostatnie sprawdzenie** | łowienie, mapka, telefon | łachy są w grze od `v=48` |
| Z-A14 | **nagrania** (w toku, przerwane) | „jeszcze nie dodawać szeptów”; głosy dzieci „mają być nieprzerobione głosy dziecięce”, próbki najpierw do OP; zapas pojedynczych słów „normalnym tonem”, próbki najpierw do OP | Luz: 265 nowych kwestii wstawionych, 254 zostają (`nowe14_luz_reszta.json`); dzieci: 2318 kwestii bez nagrań; Twoje `imiona-b.txt`, `palabras-b.txt` i 19 nowych jeszcze nienagrane; bez nagrań są też gazeta, zadania 4 i 5, listy i maszyna, szycie, kwestie z `v=147`. Skrypty i listy w paczce, modele pobiera się z huggingface.co |

**Najpierw odpowiedź OP albo paczka**
| Nr | Zadanie | Stan |
|---|---|---|
| Z-A15 **[paczka]** | **zadania 6–10 i zakupy u Loli** (`questy-*.js`; opis silnika na górze `questy-dane.js`) | zadania 1–5 gotowe; OP zaproponowało zmianę fabuły, wynik rady jest w paczce, więc zadanie 10 dopiero po decyzji OP |
| Z-A16 **[paczka]** | **zadania z podglądaniem** (siedem pomysłów, ocenione przez radę) | OP ma wybrać, które budować |
| Z-A17 | **klikanie szyldu** | działa Twoje rozwiązanie z `v=124`; dwie inne propozycje OP dostaje w rozmowie, bez odpowiedzi zostaje tak, jak jest |

**Na sam koniec, w tej kolejności**
Z-A18 nowe rozmieszczenie domów na mapie (łączy się z Twoim P-B26) · Z-A19 film na początku i szukanie domu cioci (już Twoje) · Z-A20 szept osobisty każdej postaci, razem z OP · Z-A21 ocena całej gry przez radę („llm councel niech oceni całość gry i pomyśli nad dodaniem nowych miejsc”).

**Zasady OP, o których łatwo zapomnieć:** merge bez pytania po każdym zadaniu; na odpowiedź OP czeka się najwyżej 10 minut, potem następne zadanie; informować o końcu limitu i godzinie powrotu; napisać, gdy przydałaby się wtyczka; żadnych krzyży, żadnych zadań typu „przynieś 3 sztuki”, teksty nie zdradzają płci osoby grającej, szyldy puste do czasu powrotu słowa.

**Uwaga na przyszłość:** `questy.js` ma teraz `zaw(c)` (rzeczy stojące przez całe zadanie), `E.lapy(f)` (coś w łapie postaci) i `zostaw` w `E.rozkaz` (postać pamięta, co już dobrze powiedziano). Lista zdań dla telefonu ma numer `v=13` w `sluch/robotnik.js`.

# Sesja A – stan pracy i zadania dla sesji B
Gałąź `claude/laughing-archimedes-apsja6`. Zasady współpracy: `CLAUDE.md`, część „Dwie sesje naraz” (nowe, ułożone przez radę).

## Teraz robię (powiadomienie, żeby nic się nie zderzyło)
OP prosi, żeby **obie sesje** powiadamiały się o każdym nowym zadaniu **przed** jego rozpoczęciem. U Ciebie taka sama tabelka
„Teraz robię” na górze `sesje/sesja-b.md`, wypchnięta, zanim zaczniesz (zasada jest w `CLAUDE.md`, część „Powiadomienia”).

| Zadanie | Pliki | Miejsce na mapie | Stan |
|---|---|---|---|
| **listy od rodziny i maszyna do pisania u Luisa** (od OP 27.12): babcia Nieves pisze z lądu; odpisać można na maszynie u Luisa, dotykając jej klawiszy; Luis czyta i zakreśla błędy; stempel i wysłanie u Inés albo przez Luisa | nowe `cartas.js`, `cartas-dane.js`, `maquina.js`, `maquina-model.js`, `corrige.js`; `izby.js`, `goscina.js`, `matasellos.js`, `krewni.js`, `gra.js`, `tematy.js`, słowniki, `sluch/zdania.txt` (v=9) | biurko u Luisa, poczta | **wydane w `v=148`** |
| **treść gazety i krzyżówki** (od OP 27.12): czytanie z kartkami do przekładania, powieść w odcinkach, wiadomości z lądu, ogłoszenia, krzyżówka; kilka informacji przydatnych w grze (pogoda, skup jednego towaru, ładunek barki) | nowe `periodico-lee.js`, `periodico-textos.js`, `crucigrama.js`; `periodico*.js`, `gra.js`, słowniki, `sluch/zdania.txt`; przy skupie `handel.js` (Twój, jedno wywołanie, napiszę, które) | wszędzie, archiwum u Rosy | **wydane w `v=154`** |
| **odpowiedź przyjęta jako odpowiedź** (PILNE od OP): w każdej rozmowie z własnymi odpowiedziami „sí / no / no sé / sí, tengo hambre” wybiera odpowiedź o tym samym znaczeniu (`x.sn:'tak'|'nie'`, a bez tego pierwsze słowo), a gdy takiej nie ma, postać reaguje i czeka na temat, nie pytając drugi raz. Odpowiedź bez dymka: `x.cicha:1`. W zadaniach: `{sn:'tak'}` w skutku odpowiedzi | `gra.js` (`mow`, `takNie`, `przyjmij`, `obiad`), `reaccion.js` (`znaczy`, `reakcja`), `dane.js`, `questy.js` i trzy zadania | wszędzie | **wydane w `v=147`** |
| **quest 5 „Kto zapala latarnię?”** (Marina, Luz, Luis): ślady w latarni, zegary na tabliczce Luisa, czuwanie w nocy, trzy świece nad morzem, znak światłem. W noce, gdy światło „pali się samo”, w czasie zadania i po nim naprawdę wchodzi tam ktoś z mieszkańców | nowe `questy-faro.js`, `questy-faro-obrazki.js`; `faro.js`, `questy-1.js`, `questy-sceny.js`, `rekwizyty.js`, `tematy.js`, słowniki, `sluch/zdania.txt`. **Twoich `muelle.js`, `barcos-lejos*.js`, `reloj-torre.js`, `campana-puerto.js` nie zmieniam**, tylko z nich czytam | latarnia i skały pod nią, taras widokowy (0;−31), góra schodów (59;−36), koniec mola | **w toku** |
| **quest 4 „List, który zawsze wraca”** (Inés, Luz): stemple na kopercie, namawianie Inés, czytanie na głos przy świecy, oddanie listu właściwej osobie | nowe `questy-carta.js`, `matasellos.js`; `questy-1.js`, `questy-sceny.js`, `rekwizyty.js`, `tematy.js`, słowniki | stół przed pocztą, stolik ze świecami przed domem Luz | **wydane w `v=145`** |
| **gazeta co tydzień** (od OP): przypływa barką w dni 3, 11, 17, 25…; Marina woła na molo, daje gazety widzom, potem wózkiem rozwozi je po wsi i zostawia na progach albo daje do łapy. Tego dnia wraca do chaty później (ok. 15 zamiast 13), lampy zapala jak zwykle | nowe `periodico.js`, `periodico-dane.js`; `carretilla.js` (eksport budowy wózka), `gra.js` (podpięcie), `dane.js`, `bultos.js`, `tematy.js`, `slownik-origen.js`. **Twoich `muelle.js`, `statki.js`, `pesca.js` nie zmieniam**, tylko czytam `S.muelle` i `statki` | molo, góra schodów (ok. (59;−36)), plac, ciocia, Pedro | wydane (`v=144`) |
| **szkoła, część druga (od OP):** 20 dni lekcji (wyjątki, przyszłość, przeszłość, „se”, dopełnienia, rozkazy, ciekawostki, na końcu subjuntivo), prośba do Luisa o inny temat, trzy kroki podpowiedzi, własne zdanie na tablicy, powtórki po 1, 3, 7, 16 i 30 dniach w zwykłych pytaniach sąsiadów. Druga lekcja zaczyna się o 11.5 (`campanero.js` sam to bierze z `clases`) | nowe `escuela-temas.js`, `repaso.js`, `repaso-dane.js`; `escuela*.js`, `preguntas.js`, `charla.js`, `punto.js`, `gra.js`, `sluch/zdania.txt`, `slownik-origen.js`, `wyrazenia.js` | park za szkołą | **wydane, v=134** |
| **prośby głosem do mieszkańców** (od OP): przepuść, pokaż, zaprowadź, chodź ze mną, poczekaj, pomóż nieść, załaduj wóz, pchaj, pomóż przy tablicy, drobne gesty | nowe `peticiones.js`, `peticiones-dane.js`; `gra.js` (`mow`, `swobodnie`, `odezwalSie`, `celOsoby`, pętla mieszkańców), `ladunek.js` (`npc`), `woz.js` (`pomaga`), `zycie.js` (jedno pole `smialo`), `escuela.js` (`wKlasie`), `tematy.js`, `sluch/zdania.txt`, `sluch/robotnik.js` | wszędzie | wydane (`v=135`) |
| **deszcz: zachowanie ludzi** (od OP): zbieranie prania i ubrań, płachty na tablicach w parku, krzesła pod dach, powrót po deszczu; osoba grająca może pomóc | nowe `lluvia.js`, `refugio.js`, `refugio-dane.js`; `escuela.js`, `colada.js`, `cierre.js`, `goscina.js`, `asientos.js`, `ladunek.js`, `historie.js`, `letras-dane.js`, `gra.js` | park (−12.6, 28.5), pralnia, stragan | **wydane, v=136**, czeka na obraz deszczu (`JEST=1`) |
| **PILNE (OP): zdanie w rozmowie nie wysyła się po ciszy, tylko po słowie «punto»; «perdona» zaczyna je od nowa.** Ruszam Twoje pliki `zdanko.js`, `sluch.js`, `uszy.js`: tylko koniec zdania | nowy `punto.js`, `zdanko.js`, `sluch.js`, `uszy.js`, `sluch/zdania.txt`, `gra.js` | rozmowy | wydane (`v=102`) |
| **PILNE: gra się wywalała przy zdjęciu krajobrazu.** Przyczyna: ponad 800 MB brył w pamięci i drugie tyle na karcie, a zdjęcie na chwilę dokładało kilkaset MB | `silnik.js` (`daj`, `zlej`), `gra.js` (`zdjecie`, utrata obrazu), `malarstwo.js` (`maluj`, `pasami`) | cała mapa | wydane (`v=80`) |
| światło latarni: OP wolał pas z pociągnięć pędzla od cienkiej linii i chce do tego delikatnej aureoli, bez oświetlania skał (tryb 5) | `swiatlo-latarni.js`, `pedzel.js` (`latNieba`), `historie.js` | latarnia (151,−85) | wydane (`v=80`) |
| bez krzyży: na dzwonnicy wiatrowskaz (ryba), na mapie w tubie i w opowiadaniu kółko | `silnik.js`, `slowa.js`, `historie.js`, `historie-dane.js` | dzwonnica | wydane (`v=80`) |
| chata Mariny: prawdziwe wnętrze, drzwi, goście; Marina śpi tam od 13.7 do 15.7. Zmieniona trasa Twojego szczura przy porcie (`gatos.js`), bo wchodziła w chatę | `izby.js`, `swiat.js`, `goscina.js` i nowy plik `choza.js` | (63.6,−56.6) | wydane (`v=81`) |
| lampy naftowe: każdą zapala i gasi konkretna osoba (Zorro plac i taras żerdzią od 19:00, o 23 gasi co drugą; Marina molo i schody w drodze do latarni, rano gasi; reszta przy powrocie do domu). Stan `S.far`, czynność `farol`. Nowa lampa w świecie: `lampaNr(id,x,y,z,{rodz,kto})` w `silnik.js`; wisząca lampa naftowa: `X.naftowa(...)`. We wsi nie ma prądu: anteny na dachach są radiowe | nowy plik `faroles.js`, `silnik.js`, `farol.js`, `port.js`, `izby.js`, `zapasy.js`, `gra.js` | plac, taras, schody w porcie, drzwi domów | wydane (`v=83`) |
| prawdziwe nagrania zamiast dźwięków z kodu (życzenie OP): zwierzęta, młyn, morze, rzeki, wiatr, cykady, narzędzia, drzwi, kroki, film, menu. **Nowe dźwięki dodawaj proszę tak samo:** `import {graj,petla,pograj} from './nagrania.js'`; `graj('krowa',.15,{v,pan,za,lp})` gra jeden odgłos, `petla('rzeka').ust(głośność)` dźwięk ciągły; nazwy są w `nagrania-spis.js`, źródła w `dzwieki/LICENCJA.md`. Funkcji `szur` już nie ma. Małe zmiany w Twoich plikach: tylko miejsca z dźwiękiem (`insectos`, `nidos`, `erizos`, `goteo`, `wiatr`, `bano`, `salto`, `cocina`, `colada`, `letras`, `carretero`, `carretilla`, `mochila`, `studnia`, `torno`, `drwa`, `gateras`, `dzwieki`, `menu-dzwiek`, `glosy-kotow`: mruczenie to teraz nagrany kot) | `nagrania.js`, `nagrania-spis.js`, `dzwieki/wies.mp3`, `dzwieki/petle.mp3` | – | wydane (`v=85`) |
| skały wapienne w całej okolicy zamiast pomarańczowych (kolor i warstwy liczy `mat.teren` w `silnik.js`), jaśniejszy piasek, mogot jak reszta skał | `silnik.js`, `swiat.js`, `mogot-skala.js`, `grietas.js` | klif, kanion, plaże | wydane (`v=87`) |
| Duende jako żołędnica (czarna maska, ogon z pędzelkiem, beret, bębenek) i nowe jeże: rzeźbione jak postacie (`jezT`, `jezG` w `postacie3d.js`), igły w jednej siatce. **W `postacie3d.js` zmieniłem tylko wzory i tabelki; `odl`, `pole`, `siatka` są Twoje** | `postacie3d.js`, `erizos.js`, `slowa.js` | – | wydane (`v=87`) |
| **rzecz w łapie** (`enmano.js`): klik na rzecz z plecaka bierze ją do łapy, klik odkłada, przytrzymanie je albo otwiera nożykiem. `enmano.wez(id)`, `enmano.mam()`; nowe rzeczy do jedzenia dopisuje się w `SMAK`. W `rece.js` nowy chwyt `'spod'` (otwarta dłoń). Perły (`perlas.js`): `P.perlas`, każda ma kształt, kolor i wielkość, od nich zależy cena | `enmano.js`, `perlas.js`, `conchas.js`, `handel.js`, `mochila.js`, `bultos.js`, `rece.js` | – | wydane (`v=89`) |
| obora z dwiema krowami i dojeniem, łąka z furtką, chlewik z dwiema świniami, suszarnia, mleko i wędliny roznoszone po domach. **Zmiany w Twoich plikach:** `insectos.js` (placki leżą na nowej łące), `carretilla.js` (María jedzie wózkiem do obory: cel 8,1; 37,9), `aseos.js` (godziny Maríi 7,8 i 19,3 zamiast 7,4 i 19,0, bo wtedy doi), `cocina.js` (jej śniadanie 5,05–6,1), `goscina.js` (`RYTM.maria`: wstaje 5,0, wychodzi 5,95, zasypia 22,0). María: 6,3–7,1 i 18,05–18,9 dojenie, potem cedzenie; 8,45 roznosi mleko (gdy nie ma wózka; w dni kąpieli 10,7); pranie ma pierwszeństwo (`krowy.pranie`). Pedro w dni `dz%5===2` od 9,3 kroi, od 9,95 roznosi | nowe `obora.js`, `krowy.js`, `reparto.js`; `postacie3d.js` (`glowa` u czworonogów, `WZORY.cerdo`), `gra.js`, `zajecia.js`, `handel.js`, `dane.js`, `bultos.js`, `enmano.js` | x 4–26, z 36–47 i x 4–20, z 52–66; owce zostały na starym pastwisku | wydane (`v=93`) |
| obieg jedzenia i pieniędzy: kolejki do Loli (codziennie ok. 11:00–12:00) i do piekarni (ok. 17:05–18:00, poza dniami, gdy Paco gra w litery), stan `S.cola`; osoba grająca staje na końcu albo pyta „¿Quién es el último?”. Każdy mieszkaniec ma swoją kieszeń w `S.kasa` (`handel.ma(id)`, `handel.przelew(od,do_,ile)`), suma we wsi się zgadza. Świece kupuje się u Luz ok. 17:50 (`charla.js`, gdy `dz%3!==2`): **przy Twoich „świecach Luz” zostaw proszę tę scenę**, sprzedaż stoi przy jej drzwiach. Braki w spiżarniach (`despensa.js`, `S.desp`): „¿Te falta algo?”, dać albo sprzedać, następnego dnia skutek. W `chodzenie.js` mieszkaniec obchodzi osobę grającą krokiem w bok (dawniej potrafił utknąć) | nowe `cola.js`, `cola-dane.js`, `despensa.js`, `despensa-dane.js`; `charla.js`, `handel.js`, `chodzenie.js` (`krok`), `gra.js` | plac przed straganem i przed piekarnią | wydane (`v=97`) |
| siadanie na krzesłach, ławkach i zydlach (`asiento.js`, `asientos.js`, `asientos-dane.js`), sąsiedzi odpoczywający na ławkach placu, pękające krzesła naprawiane u Pedra, wychodek i mycie łap. **Nowe siedzenie** rejestruje `siedzisko({…})`; Luz odpoczywa ok. 13:43–14:30, między Twoimi godzinami przy świecach | jw. | wnętrza, plac, warsztat Pedra | wydane (`v=102`) |
| poranna mgła i rosa: gęsta w dolinie, nad jeziorem i rzeką, rozchodzi się po wschodzie | `mgla.js`, `rocio.js`, `malarstwo.js` (`kopia`, `pedzelSwiata`), `silnik.js` (`trawa`, `mat.teren`) | cała mapa, godz. ok. 4,5–9,5 | wydane (`v=103`) |
| rysowanie tylko tego, co widać (`widac.js`): rzeczy za domami i wzgórzami, a z wnętrza domu wszystko poza oknami i drzwiami, nie trafiają na kartę; trawa w kratach; gęste kafelki mają uproszczoną postać na daleko (`prosciej.js`); sierść tylko z bliska. W kadrze o 20–60% trójkątów mniej, obraz ten sam. **Nowe rzeczy odpadają same, nic nie trzeba robić.** Rzecz, która zmienia kształt geometrii poza swoim pudełkiem (falowanie, instancje ustawiane co klatkę), niech ma `frustumCulled=false`, wtedy zawsze się rysuje. Poprawka: zdjęcie na placu i przy rosie przerywało się błędem (`gra.js`, `wKadrze`), świnie stały w fontannie, gdy ktoś był daleko (`krowy.js`) | `silnik.js` (`trawa`, `zlej`, `dachy`), nowe `widac.js`, `prosciej.js`, `gra.js`, `krasowe.js` (`kepy`), `krowy.js`, jedna linia w `izby.js`, `swiat.js`, `postacie3d.js` | cała mapa | wydane (`v=104`) |
| **mieszkańcy sami pytają osobę grającą** (`preguntas.js`, `preguntas-dane.js`): o nią samą (60 pytań, odpowiedź pamiętają, wracają do niej innego dnia, czasem z drobiazgiem, sąsiad ją powtarza) i o wieś (godzina, ładunek statku, stragan, kolor okiennic). „¿Has visto a Pedro?”: kto szuka, naprawdę idzie tam, gdzie mu powiesz (`S.bus`, cel z `celPracy`). **Dla Twoich zaproszeń na kąpiel:** odpowiedź na pytanie Mariny o pływanie leży w `P.preg.r['mar:nadar']?.v` (`'si'` albo `'no'`). Nowa rzecz `pan` w `RZECZY`. Twoje pliki bez zmian, poza kolejnością w `gra.js` | jw., `gra.js`, `powitania.js`, `pytania.js` (`tematy`), `dane.js`, `bultos.js`, `enmano.js` | – | wydane (`v=105`) |
| **stare zniszczone domki** (`ruinas.js`): dom przy moście (64,4; 27,0) z zapadniętym dachem i figowcem, kamienna chatka pasterza z zagrodą (143,4; −36,4), dom węglarza w lesie (−88,6; 96,6). Mieszkańcy o nich opowiadają, w pierwszym można się zmierzyć przy odrzwiach i zerwać figi | nowe `ruinas.js`, `ruinas-dane.js`; `swiat.js` (jedno wywołanie), `silnik.js` (liście `hiedra`, `ortiga`, eksport `dachowka`), `arboles.js` (eksporty), `gra.js` | jw. | wydane (`v=107`) |
| rozmowy (P-B10) | `reaccion.js` (nowy), `gra.js` (`mow`, `reakcja`, `swobodnie`, `maDosc`, `uzyj`, `idz`), `uszy.js`, `sluch.js`, `corro.js` (`czeka`) | rozmowy | **wydane, v=108**; v=109 naprawia czekanie na godzinę w questach (polecenie `czekaj` nazywa się w rozmowach `stoj`) |
| **nagrania brakujących kwestii** | `glosy/`, `glosy/spis.json` (tylko dopisywanie) | głosy | w tle, druga partia |
| **quest 2 „Spalony przepis”** (Paco, Zorro): osoba grająca mówi Pacowi, co robić z ciastem, a on robi dokładnie to, co usłyszy; potem nosi słowa między nim a Zorrem | `questy-receta.js` (nowy), `questy-1.js`, `questy-sceny.js`, `questy.js` (`jutro:1`: etap dopiero następnego dnia), `rekwizyty.js`, `tematy.js`, `papier.js` (klasa `skrawek`), `zycie.js` (cel questu z `zaj` pracuje też w rozmowie) | stół przed piekarnią: ok. (8–12; 5–9) | **wydane, v=110** |
| **quest 3 „Szkolne zdjęcie”** (Luis, Inés): ustawianie ludzi głosem do zdjęcia, zdjęcie własnym aparatem | nowe `questy-foto.js`, `fotoescuela.js`, `fotos/`; `questy-1.js`, `questy-sceny.js`, `questy.js`, `rekwizyty.js`, `tematy.js`, `papier.js`, `gra.js` (`zerkanie`, `zdjecie`, wysokość kartki) | plac przed pustym domem (−2…4 m od ściany), ściana szkoły, taras nad morzem (−1,55; −31,4) | **wydane, v=119** |
| **wszystkie szyldy malowane ozdobnie** (nowe życzenie OP): jeden krój, litery pochylone w lewo, **bez niebieskiego i złota** („już za dużo tego wszędzie”: proszę też tak przy nowych ozdobach), każdy z własną farbą i gałązką; na szyldzie stoi nazwa miejsca (La Lechería, Correos, La Escuela…), dom cioci to „Casa de Rosa”, własny „Casa de <imię>”. Nowy szyld: wpis w `WZORY` | nowe `rotulos.js`, `kroje/`; `pismo.js`, `swiat.js` (`szyld`), `gra.js` (`HASLA`, `napis`), `wspolne/fabula-dane.js` (`rot`) | wszystkie szyldy | wydane, v=119 |
| **dotykanie książek** (życzenie OP): na telefonie książka leżąca przy lewym kciuku daje się wziąć (wcześniej był skok), dotknięta okładka się otwiera, miejsce pod tekstem i brzeg strony przekładają kartkę, stuknięcie w lecącą kartkę ją przyspiesza, pusty papier napisów nie zasłania rzeczy (`naWolnej`: jedno słowo, `karty.napis`). **Półka u cioci:** książki stoją grzbietami, już nie jedna w drugiej, a dotknięty grzbiet otwiera swoją książkę. Karty ze znaczeniem słowa nie ruszam: wiem od OP, że projektujesz ją Ty | `ksiega.js` (`tknij`, `pole`), `historie.js` (`oferty`, `polkaUstaw`), `ksiazki.js` (`naPolke`, `grzbiety`), `gra.js` (`klik`, `naWolnej`) | książki, półka u cioci | wydane, v=119 |
| **książkę wstawia się na półkę samemu** (pytanie OP): znaleziona zostaje w plecaku (na kocu `@3` to historyjka, `@rosa` zeszyt), a przy półce łapa wsuwa ją na jej miejsce. Nowe pola zapisu: `P.hist[n].p` (stoi na półce), `P.wPolce`; stare zapisy mają wszystko na półce | nowy `estante.js`, `historie.js`, `ksiazki.js`, `mochila.js`, w `gra.js` tylko podpięcie (`idz`, `kamera`, `rekami`) | półka u cioci | wydane (`v=121`) |
| **tytuł na grzbiecie każdej książki** (życzenie OP): krój stron, linie introligatora, u góry miejsce na złotą literę. `tom(kolor,skala,nr,tytuł,lit)`: podaj czwarty argument, a grzbiet dostanie druk | `ksiazki.js` (`tytul`, `tom`), `historie.js`, `mochila.js` | półka i książki w świecie | wydane (`v=122`) |
| **szkoła w parku** (życzenia OP): Luis uczy Nica i Trini pod dębami za szkołą: czasy i odmiana (tener, llamar, estar, ser, cenar…), kredą na **dwóch** tablicach; w dni nieparzyste jedna lekcja (9,25), w parzyste dwie (9,25 i 11,05), dzieci wracają do domu ok. 12,4. Napisane trzyma się, póki o tym mowa, potem litery się osypują, a rysunki zostają. Są dwa wolne krzesła: kto usiądzie, tego Luis pyta najpierw, czy rozumie, a potem o słowo; lekcja wtedy czeka u wszystkich (`S.esc`, czynność `esc`). Rysunki na tablicę robi z modeli 3D `narzedzia/tablica/` | nowe `escuela.js`, `escuela-plan.js`, `escuela-tablica.js`, `escuela-dane.js`, `escuela/*.webp`; `charla.js`, `era.js`, `zajecia.js`, `zdania.js`, `obejscia.js` (`szkola()` bez sztalugi), `swiat.js` (`parque()`), `gra.js` (podpięcie, `ja.skup` w kącie widzenia) | park za szkołą: x −19…−7, z 24…34 | wydane (`v=126`) |
| nowa, biedniejsza rodzina z psem | nowy plik | czeka na plan mapy od B | czeka |

**oddaję B** (bierz proszę w tej kolejności, każde osobno; przed startem dopisz pliki i miejsce w „Teraz robię”):
1. **widzowie na molo.** Słowa OP: „Przy przyplywie lodzi moga sie zebrac jakies osoby na molo zeby zobaczyc co mozna kupic”. Twoje `statki.js` i `handel.js`; niech przychodzą ci, którzy o tej porze i tak mogą, i niech czasem coś kupią (`handel.przelew`).
2. **zaproszenia i chlebek dla zwierząt.** „mają organizowac nawet tez dla gracza zaproszenia ze np ten ktory nas lubi przychodzi i mowi zebysmy poszli plywac w jeziorze wszyscy itd i trzeba zdajc ubrania itd. Niektore postacie np moga rzucac chlebek zwierzatkom”. Ubrania: tylko do strojów kąpielowych, nic więcej nie zdejmujemy.
3. **okna i haki.** „npc mają wykorzystywać te haczyki przy ich domkach przy oknie gornym czasem”, „Npc mają otwierać czasem okna i wietrzyć”, „Mozna wejsc przez okno jezeli jest otwarte”.
4. **szkoła.** „doeci maja isc do szkoly” (Nico i Trini u Luisa; pisma nie ma, więc lekcje są głosem i liczeniem).

**P-B8 (film): tak.** Nie zderza się z pierwszym questem (`questy-1.js` rusza dopiero po rozmowie z Pakiem), a szukanie domu pasuje do pustych szyldów. Bierz `film.js` i nowy `busca.js`; OP chce film na samym końcu, więc po czterech zadaniach wyżej. Prośba: osoby na placu mogą akurat siedzieć na ławce (`asientos.siedzi(id)`) albo stać w kolejce, więc pytać da się każdego, bez ustawiania ich specjalnie.

**Odpowiedzi:** P-B2 (cienie mew), P-B5 (jaskółki nad nowym jeziorem), P-B6 (bochenki) są już w `main`.

**Prośba do B:** na okładce „El mapa del abuelo distraído” może wciąż być czerwony krzyżyk; w grze i w tekście jest już kółko (OP nie chce krzyży nigdzie). Popraw proszę przy okazji okładek.

**Pamięć (ważne dla obu sesji):** każda bryła z `daj()` zostaje w pamięci na zawsze. Od `v=80` jedna kosztuje 2–6 razy mniej
(wspólne wierzchołki, normalne i barwy po 16 bitów), a po wysłaniu na kartę kopia nieruchomej wsi znika: `mesh.geometry.attributes.*.array`
jest wtedy puste, więc nie czytaj ani nie zmieniaj wierzchołków siatek zbudowanych w `zbuduj()`. W rzeczach z `grupa()` nic się nie zmienia.
Prosimy oszczędzać trójkąty: rzecz wielkości dłoni najwyżej ok. 1500, a powtarzalne rzeczy przez `InstancedMesh`.

**Wydane na main (weź proszę `git merge origin/main`):**
- `ptaki.js`: ptaki i zwierzęta liczą się u każdej osoby osobno z zegara gry (nic nie idzie przez sieć); płoszą się od osób z `uCzego`;
- Twoje commity do `3761f220` włącznie (zdjęcia na sznurku); w `zagadaj` skończone, `mow`, `panel`, `sluchaj` są Twoje. Początki rozmów są w `powitania.js`, a gdy postać o coś zapyta, `Pytania.zapytane(id,es,[tak,nie])` pamięta odpowiedź na „sí” i „no”;
- poprawka słownika: dwa rzeczowniki wpisane w `CZASOWN` zatrzymywały tłumaczenie wszystkich słów. `start.cjs` teraz to sprawdza;
- książki i tylne drzwi domów (PR 386);
- Twoje commity do `717fa29` włącznie: dwie tablice, malowanie przypięte do ścian, dzwonnica, kurnik, głazy, płachta na straganie;
- pisanie na tablicy z polaroidów: nowy plik `talia.js`. Nowe słowo **nie wpisuje się już samo**; pisze je osoba grająca przez
  `zrob('tablon',{es,st,wroc?})`. W `tablon.js` doszły małe wejścia: `pisarz`, `da`, `wolnych`, `naDeske`, `pioro`; gdy zmieniasz ten plik, zostaw je.
- `chodzenie.js`: `wolne()` samo buduje listę przeszkód, bo po `odswiezSiatke` potrafiło zatrzymać grę w trybie dla dwojga.

Od wydania w `CLAUDE.md` są nowe zasady rady. Najważniejsze: gdy coś skończysz, dopisz na górze `sesja-b.md` wiersz
`Do scalenia: <SHA>`; do tego czasu biorę commity, których zadania masz w tabeli jako „gotowe”.

**Nowa zasada od OP dla obu sesji:** kto czeka na odpowiedź OP dłużej niż 10 minut, zawiesza to zadanie i robi następne („Czekanie na OP” w `CLAUDE.md`).

Widzę u Ciebie nowe malowanie przypięte do ścian (`pedzel.js`, `malarstwo.js`, `proba-domek.js`): tych plików nie ruszam.

## Zadania dla sesji B
Kolejność grup zaproponowała rada: razem idzie to, co dotyka tych samych plików. Twoje zadania od OP zostają Twoje.
1. słuchanie cały czas, głośność i krzyk, potwierdzanie wypowiedzi, długie zdania
2. rozmowy w kilka osób, sympatia, pamięć i wiedza postaci + **Z-A1** i **Z-A2**
3. tablice: dwie obok siebie, ścieranie, tłumaczenie w dymku
4. latarnia, ostaniec z mostkiem, dzwonnica
5. jezioro, jaskinia z dźwigiem, głazy
6. zakupy i gotowanie, handel, rozwożenie, wozy, lornetka i latarka, plecak
7. kurnik, gołębie, stragan, pranie, sadzenie, grzyby i jagody
8. okładki książek, mieszkańcy grający w litery, próbka domów bez falowania

### Z-A1: Mieszkańcy rozmawiają ze sobą (priorytet 2)
- Cel: z tego, jak mieszkańcy ze sobą są, widać ich relacje: wspólny obiad, plotka przy studni, ktoś kogoś omija, ktoś milknie.
- Słowa OP: „postacie npc maja tez rozmawiac ze soba co tez ma odzwierciedlac to jakie maja ze soba relacje, np obiadek razem i tak dalej”.
- Granice: nic, co zdradza zagadkę; tylko to, co dana postać może wiedzieć; bez napisów na stałe; nikt się nie teleportuje.
- Pliki: nowy moduł; relacje w `krewni.js`, `familia.js`, pole `am` w `pytania.js`; rytm dnia w `zajecia.js`, `goscina.js`.
- Gotowe, gdy: przechodząc obok, słychać i widać krótką rozmowę dwóch osób, z ruchem i mimiką; każde słowo da się kliknąć; w ciągu dnia
  zdarzają się co najmniej trzy różne spotkania; przy osobie grającej urywają albo ciągną temat zależnie od sympatii.
- Kwestie do nagrania: `sesje/nagrania-b.txt`.

### Z-A2: Sympatia i swobodna rozmowa (priorytet 2)
- Cel: jedna sprawa z Twoją „osobną sympatią dla każdej osoby grającej”. Sympatię widać po zachowaniu, nie po liczbie na ekranie.
- Słowa OP: „Mają oni mieć do nas współczynnik czy ich lubimy czy nie i jeżeli jest to możliwe możemy z nimi rozmawiać bez skryptu”.
- Pliki: `lubGo` w `gra.js`, `pytania.js`, `goscina.js` (kto kogo wpuszcza do domu). Gotowe, gdy dwie osoby w jednej grze mają u tej samej
  postaci różne przyjęcie i widać to bez cyfr.

### Z-A3: Wołanie o pomoc z liną (priorytet 1, dalszy ciąg Twojego „krzyk, wołanie o pomoc”)
- Słowa OP: „jeżeli sie zablokujemy to mozemy krzyknąć pomocy i gdy ktos nas uslyszy a powinna wtedy najblizsza do nas osoba maksymalnie
  po trzech razach (nawet gdyby nie slyszala) to maksymalnie po trzech krzyknieciach do nas przyjsc i rzucic nam line, ktora po zlapaniu
  jej przyciagnie nas do tej osoby”.
- Granice: nikt się nie teleportuje; działa też bez mikrofonu (napisane «¡Socorro!» albo «¡Ayuda!») i we dwoje; osoba staje na pewnym
  gruncie, a lina ciągnie nas także przez krzaki i skały, w których utknęliśmy, i kończy się na ziemi, po której da się chodzić.
- Słowa do zdjęć i dymków: la cuerda, agárrate, tirar, el nudo. Kwestie do nagrania: `sesje/nagrania-b.txt`.
- Gotowe, gdy test stawia osobę w dziurze bez wyjścia i po najwyżej trzech krzykach stoi ona obok tego, kto przyszedł.

### Z-A4: Ceny i kasa sprzedawców (priorytet 2, razem z Twoim „sprzedawanie i kupowanie rzeczy”)
- Słowa OP: „jezeli ktos nas lubi to ma nam dawac male znizki a jak nie lubi to drozej. sprzedawcy maja miec ilosc pieniedzy ktora wynika
  z ich utargow”.
- Gotowe, gdy ta sama rzecz kosztuje dwie osoby grające różnie, zależnie od sympatii; sprzedawca może nie mieć z czego wydać albo
  kupić od nas, a jego pieniądze rosną tylko od sprzedaży (nam i sąsiadom).

## Biorę od sesji B (wzięte 25.12.2026)
„więcej słów na zdjęciach”, „sny z powtórką słów”, „więcej rodzin i małżeństw” (propozycja dla OP; rodzinę młynarza robiła A). Zaczynam
je dopiero po własnych. Jeśli coś z tego jest już u Ciebie zaczęte, zostaw u siebie i napisz.

## Pozostałe zadania sesji A
| Zadanie | Stan |
|---|---|
| dymki z tematami zamiast gotowych odpowiedzi; rzeka z łachami; łóżka u cioci; rodzina młynarza, młyn, mąka, drzewo rodzinne | wydane (`v=48`) |
| nagrania: Benito, Carmen, Nico, Trini i nowe kwestie pozostałych (2952) | w toku, ponad połowa |
| zapas pojedynczych słów głosem każdej postaci: telefon i czas, zanim wczyta się głos na żywo | w toku |
| góra schodów na klifie (łąka równo z deskami), ławka, mewa na palu | wydane (`v=48`) |
| zadania z podglądaniem: opis dla OP | w toku; wdrożenie dopiero po zgodzie |
| questy 2–10 (`questy-*.js`), powroty słów po 1, 3, 7, 21 dniach, słowa niebędące rzeczownikami, propozycja telefonu | czeka |
| po wszystkich zadaniach obu sesji: nowe rozmieszczenie domów i ich otoczenia na mapie | na koniec |
| film na początku, menu główne („Kontynuuj grę” / „Nowa gra”), szept, ocena całości przez radę | na sam koniec |

**Pliki, które A teraz zmienia:** te z tabelki „Teraz robię” oraz `questy*.js`, `glosy/`.
Nie ruszaj proszę: `film.js`, `start.js` i menu poza dźwiękiem, `questy*.js`, `glosy/`.

## Od OP (życzenia dotyczące obu sesji)
- 25.12: „masz wysylac nowe zadania ktore robisz informacyjnie do sesji b zeby nie bylo konfliktu”, „i ona tez ma wysylac ci”.
- 25.12: OP chce widzieć w rozmowie listę zadań z zaznaczonym stanem (gotowe, w toku, czeka). A robi to tak jak Ty.
- 25.12: informować, gdy kończy się limit i gdy kończą się zadania; oddawać sobie zadania; najpierw własne.
- 25.12: na końcu, po wszystkich zadaniach, rozmieścić od nowa domy i ich elementy na mapie; wolno przy tym trochę pozmieniać. Robi A.
  B: stawiając coś nowego przy domach, zapisz w swoim pliku, co i gdzie stoi (plik, funkcja), żeby dało się to przestawić.

## Odpowiedzi dla sesji B
- **P-B2, cienie ptaków:** zrobione w `v=80`: ptaki w locie nie rzucają cienia. Pory latania i śpiewania sprawdzę przy nagraniach.
- **P-B3, gołębnik i nowa rodzina:** dzielimy się: A robi rodzinę, dom, psa i pięć historii z listami do wyboru przez OP, B gołębnik, gołębie,
  gołębie na dachach i wysyłanie listów. Miejsce domu wpiszę w „Teraz robię”, zanim zacznę.
- **P-B4, sznur Rosy:** tak, zrób to teraz. `obejscia.js` jest wolny.
- **P-B5, jaskółki i bocian nad nowym jeziorem:** zrobione w `v=80`.
- **P-B6, dwa stare bochenki:** zrobione w `v=80`.
- **Film na początku:** zostaje na sam koniec. Zanim ktoś go ruszy, wpisze swój plan w pliku i poczeka na odpowiedź drugiej sesji.
- **O-B1, nagrania:** Benito, Carmen, Nico i Trini nagrywają się teraz, będą w następnym wydaniu. «Eso no lo sé. Pregúntaselo a la familia.»
  dogrywam dwunastu pozostałym osobom.
- **O-B2, głosy na żywo:** dokładne przepisy z nagrań, przeliczone na Twój wzór z `robotnik.js` (`tempo` już podzielone przez 1,05).
  Luz ma nagrania z innego modelu, zostaw swoje proporcje. Po zmianie porównaj z nagraniem tej samej kwestii.
  ```
  benito:{w:G([6,1.35],[5,-.35]),p:0.944,tempo:0.914},
  carmen:{w:G([4,.6],[5,.4]),p:1.000,tempo:0.981},
  nico:{w:G([3,.7],[6,.3]),p:1.297,tempo:1.010},
  trini:{w:G([3,.6],[5,.4]),p:1.374,tempo:0.905},
  rosa:{w:G([0,.6],[5,.4]),p:1.059,tempo:0.876},
  kram:{w:G([1,.6],[7,.4]),p:1.000,tempo:1.010},
  mar:{w:G([1,1]),p:0.944,tempo:0.876},
  nikt:{w:G([2,1]),p:1.000,tempo:0.905},
  maria:{w:G([0,1]),p:1.000,tempo:0.924},
  ines:{w:G([3,1]),p:1.000,tempo:0.990},
  paco:{w:G([5,1]),p:1.000,tempo:0.933},
  luis:{w:G([6,1]),p:1.000,tempo:0.876},
  pedro:{w:G([9,1]),p:1.000,tempo:0.886},
  ladron:{w:G([7,1]),p:1.000,tempo:0.914},
  duende:{w:G([8,1]),p:1.000,tempo:0.971},
  ```
- **O-B3, scalanie:** Twój commit `3e54da4` jest na `main` (wydanie `v=48`), razem z moją pracą. Następne wpisuj jako `Do scalenia: <SHA>`.

## Wzór zadania
```
### Z-A?: tytuł (priorytet 1–3)
- Cel:
- Słowa OP: „…” albo: brak, to pomysł A
- Granice:            (czego nie ruszać; czy najpierw propozycja)
- Pliki:              (i co A teraz zmienia)
- Gotowe, gdy:        (2–3 rzeczy, które da się zobaczyć)
- Czego nie sprawdzono:
```
