# Villaluna („Miasto bez słów”) – notatki dla osób i agentów pracujących nad grą

Gra 3D w przeglądarce do nauki hiszpańskiego: malowana wieś, widok z pierwszej osoby, mieszkańcy, z którymi rozmawia się
na głos po hiszpańsku. Adres: `/index/gry/villaluna/`. Strona jest publiczna (GitHub Pages), więc ten plik też.
Szczegóły zagadki i zakończenia **nie** są tu opisane: dostaniesz je od osoby prowadzącej projekt. Nie dopisuj ich do repozytorium.

Do osoby prowadzącej pisz po polsku, w formach neutralnych. Krótko mów, co robisz; mów wprost, czego nie sprawdzasz.

## Dwie sesje naraz
Zasady ułożyła rada modeli na prośbę osoby prowadzącej (OP). Sesje nie widzą swoich rozmów, łączy je tylko repozytorium.

**Pliki.** Każda sesja ma własną gałąź i własny plik stanu: `sesje/sesja-a.md`, `sesje/sesja-b.md`. Cudzy plik tylko się czyta:
`git fetch origin <gałąź>`, potem `git show FETCH_HEAD:index/gry/villaluna/sesje/sesja-a.md`. Kiedy: na początku pracy, po streszczeniu
rozmowy, po skończonym zadaniu i przed scaleniem. Nie trzeba zaglądać co jakiś czas. Pliki są publiczne: nic o fabule ani o osobach.

**Zadania**
- OP rozmawia głównie z sesją A, więc to A wpisuje zadania dla B (numer `Z-A1`, wzór na końcu `sesje/sesja-a.md`).
  Życzenie, które OP powie sesji B, B od razu zapisuje u siebie w „Od OP”.
- Zadanie ma jedną sesję. Kto bierze cudze, najpierw wpisuje u siebie „wzięte” i wypycha, dopiero potem zaczyna. Przy dwóch wpisach
  liczy się wcześniejszy commit. Nie bierze się zadań „w trakcie”.
- **Najpierw własne zadania**, cudze dopiero po nich i tylko, gdy limit pozwala.
- Pytanie do drugiej sesji: `P-B1: … | do czasu odpowiedzi robię: …`; odpowiedź w pliku drugiej: `O-B1: …`. Pytanie nie zatrzymuje pracy,
  chyba że chodzi o fabułę, zgodę OP albo coś trudnego do cofnięcia.

**Powiadomienia (życzenie OP).** Zanim zaczniesz nowe zadanie: pobierz plik drugiej sesji i przeczytaj jej „Teraz robię”, dopisz swoje
zadanie do własnej tabelki „Teraz robię” (zadanie | pliki | miejsce na mapie | stan) i wypchnij. Dopiero potem zaczynaj. Gdy pliki albo
miejsce się pokrywają, pierwszeństwo ma wcześniejszy wpis, a druga sesja bierze coś innego albo pyta (`P-A1`, `P-B1`).

**Czekanie na OP (życzenie OP, obie sesje).** Gdy zadanie stoi, bo czeka na odpowiedź OP, i mija 10 minut, zawieś je i zacznij następne.
W „Teraz robię” wpisz przy nim `zawieszone, czeka na OP: <pytanie>`. Wróć do niego, gdy odpowiedź przyjdzie. Pytania zadawaj tak, żeby
nie zatrzymywały pracy: w zwykłej wiadomości, z propozycją, na którą wystarczy krótka odpowiedź.

**Limit.** Pierwsza linia pliku stanu i jedno zdanie do OP:
- `KOŃCZĘ LIMIT, wracam ok. DD.MM GG:MM UTC, do wzięcia: …` (OP chce, żeby druga sesja wiedziała, do kiedy ta nie pracuje) – przedtem wypchnij wszystko, także niedokończone, z opisem, czego brakuje;
- `MAM LIMIT, BRAK ZADAŃ` – proś drugą sesję o zadania, a druga oddaje część swoich czekających;
- `PRACUJĘ, ostatni znak GG:MM UTC, następny krok: …` – wypychaj po każdym sensownym kroku, bo limit może skończyć się nagle. Jeśli druga
  sesja milczy ponad 2 godziny, wolno wziąć tylko jej zadania „czeka”. Po powrocie najpierw czyta się listę „wzięte”.

**Scalanie**
- Do `main` scala tylko sesja A. Sesja B po każdej skończonej i sprawdzonej rzeczy wpisuje na górze swojego pliku `Do scalenia: <SHA>`.
  A bierze wskazany commit, a nie czubek gałęzi, uruchamia test startowy i dopiero wtedy wydaje.
- Niedokończona rzecz nie może być widoczna w grze: nie podpinaj jej w `gra.js` albo trzymaj w commicie po tym do scalenia.
- Po wydaniu druga sesja przed następną zmianą robi `git fetch origin main && git merge FETCH_HEAD`.
- Nowa logika idzie do **nowego pliku**, w `gra.js` tylko import, utworzenie i wywołanie, bez porządkowania cudzych wierszy.
  Zanim ruszysz cudzy moduł, wpisz u siebie „ruszam X.js: po co”. Zmieniasz eksport albo parametry: popraw wszystkie użycia (`grep`).
- W `tematy.js` i `slownik-origen.js` przy konflikcie zachowaj obie strony. Numer `gra.js?v=` podnosi tylko A przy wydaniu.
- Przed `Do scalenia` i przed wydaniem: `node index/gry/villaluna/narzedzia/start.cjs` bez błędów, a przy zmianie wyglądu zrzut
  z komputera i z telefonu.

**Nagrania** w `glosy/` robi tylko A. B dopisuje nowe kwestie do `sesje/nagrania-b.txt` (`N001|postać|zdanie dokładnie jak w kodzie|plik`),
a A odpisuje u siebie, które są nagrane. Kolejność głosów w `lektor.js`: nagranie całości albo zdań → głos na żywo → zapas pojedynczych
słów → głos urządzenia → sam napis.

## Zasady gry (decyzje osoby prowadzącej)
- W grze wszystko jest **po hiszpańsku**; polski jest tylko na ekranie startowym i w tłumaczeniach. Każde słowo można kliknąć:
  tłumaczenie i pochodzenie; drugie kliknięcie zapisuje je w trudnych słowach.
- **Brak gotowych odpowiedzi do wyboru.** Przy głowie rozmówcy są dymki z tematami, odpowiada się głosem albo pismem.
  Mieszkańcy rozumieją tylko hiszpański, wybaczają błędy, poprawiają je i dopytują, gdy coś jest niejasne.
- **Głos został, pismo odeszło.** Szyldy i kartki są po prostu puste: żadnych kresek ani luk na litery.
- Pokazuj, nie opowiadaj. Żadnych zadań „przynieś 3 sztuki”. Prawda i kłamstwo mają widoczne skutki.
- Żadnych potworów. Nic nie jest porozrzucane sztucznie: rzecz stoi tam, gdzie by naprawdę stała. Teren zgodny z naturą
  (rzeka, jeziora, skały). Lato około 1983 roku; samochody zostają za mostem.
- Nikt się nie teleportuje, przez nikogo nie da się przejść, mieszkańcy nie wchodzą w siebie. Ruch rąk naprawdę trzyma rzeczy.
- Na ekranie **nic na stałe**. Interfejs jest rzeczą w świecie. Klika się to, na co się patrzy; w marszu nie ma kursora.
- Styl malowany, ale wyraźny; brzegi mniej dokładnie namalowane, bez rozmycia.
- Mikrofon włącza się sam tylko w rozmowie, nie przy klikaniu przedmiotów. Odpowiedzi osób grających nie są czytane na głos.
- Gra działa dla jednej osoby i dla dwóch na osobnych urządzeniach. Słowa i postępy każda osoba ma własne, dźwięki słyszy ta,
  która coś robi. Powitania pasują do pory dnia. Da się grać bez śledzenia fabuły.

## Jak to działa
- Bez budowania: czysty JS (moduły), three.js w `vendor/`, wszystko proceduralne. Nie dodawaj frameworków ani kluczy API.
- `S` to wspólny stan (liczy go gospodarz pokoju), `P` to stan osoby (localStorage). Zmiana wspólna: `zrob(co, d)` →
  `wykonaj(kto, co, d)` u gospodarza → `rozglos()`. Godzina gry trwa 80 s (`S.h`, `S.dz`), liczba stoi w `czas.js` (`GODZ`) i stamtąd biorą ją wszyscy.
- `gra.js` spina wszystko. `silnik.js`: teren, woda, materiały. `swiat.js`: wieś. `rzeka.js`, `lachy.js`, `krasowe.js`: rzeka i skały.
  `zycie.js`, `zajecia.js`, `chodzenie.js`: rytm dnia i chodzenie. `goscina.js`, `izby.js`: domy. `familia.js`, `krewni.js`,
  `drzewo.js`: rodziny. `molino.js`: młyn i wożenie mąki. `woz.js`, `korba.js`, `klif.js`, `port.js`: wóz, dźwig, port. `carretero.js`: wóz zamawiany u Pedra, robiony część po części (`KROKI`, `S.tal`); `carretilla.js`: wózki Paca, Maríi i Inés; `ladunek.js`: rzeczy do noszenia i wożenia; `statki.js`: rejsy z towarem;
  `drwa.js`: ścięte drzewa, kłody, kozły do piłowania. `studnia.js`: studnia, z której wyciąga się wodę.
  `glosy-kur.js`: prawdziwe głosy kur i koguta z `dzwieki/kury.mp3` (jedyny wyjątek od dźwięków robionych w kodzie, na życzenie
  osoby prowadzącej; źródła i licencje w `dzwieki/LICENCJA.md`). `menu-dzwiek.js`: dźwięk ekranu startowego.
  `glos-zywy.js`, `mowa/`: głos na żywo dla zdań bez nagrania, ten sam model co w `glosy/` (w `glos-zywy.js` jest przepis na głos
  każdej postaci). Model pobiera się z jsDelivr i jest sprawdzany sumą kontrolną. `preguntas.js` + `preguntas-dane.js`: mieszkańcy sami pytają osobę grającą, na początku rozmowy, w jej trakcie albo z daleka; `P.preg` pamięta odpowiedzi (klucz `'paco:pan'`), a nowe pytanie to jeden wiersz w `PYTANIA_DO` (pytanie, wzory z reakcjami, `yo` na „¿Y tú?”, `l` wspomnienie innego dnia, `g` plotka sąsiada). Kto pyta, gdzie jest sąsiad, idzie we wskazane miejsce (`S.bus`, liczy gospodarz); miejsca są w `MIEJSCA`. `window.PREG=1` w próbach wymusza pytanie. `widac.js`: tuż przed każdą klatką odrzuca z niej to, co jest w kadrze, ale zasłania to dom (`DOMY` albo `bryla({m,a,b,y0,y1,otw})`), wzgórze albo ściany pokoju, w którym się stoi, i to, co mniejsze niż półtora piksela; w razie wątpliwości rysuje, cienie zostają. Nowe rzeczy w scenie zauważa samo co 2,5 s. Rzecz, której bryła wychodzi poza swoje pudełko (falowanie, instancje ustawiane co klatkę), musi mieć `frustumCulled=false`. Porównanie obrazu z `VILLA.widac.wlacz=false` ma dawać ten sam obraz. `prosciej.js`: druga, krótsza lista trójkątów gęstych kafelków na odległość ponad 60 m. `mgla.js`: poranna mgła jako prawdziwa objętość (promień od oka zbiera ją po drodze; mapa, gdzie leży, liczy się raz z terenu: zagłębienia, woda, dno kanionu); `mgla.tu(x,z)` mówi, jak gęsta jest w danym miejscu, `pogodaMgly(h,dz)` kiedy; kładzie ją przejście `kopia` w `malarstwo.js`, a przed niebem `pedzelSwiata`. `rocio.js`: rosa do ok. 10:00 (krople i srebrna trawa w `trawa` i `mat.teren`, `silnik.js`) i ślady tych, którzy przez nią przeszli; na ślad można kliknąć. W `powitania.js` kod `g` to zdanie na mgłę. `rozplyw.js`: napisy rozpływają się przy znikaniu. `campanario.js`: wieża nad izbą Zorra – komora zegara (koła i wahadło chodzą), miejsce pod dzwonem i lampa naftowa (`quinque`; prądu w wieży nie ma, `S.quin` pamięta przez trzy godziny gry, kto ją zapalił albo zgasił); szyb to opcja `szyb` w `izba()`. `retrete.js`: wygódka z ruchomymi drzwiami (`WYG`, `S.wyg`), Zorro chodzi do niej trzy razy dziennie i myje potem łapy; `KUCHNIE` w `izby.js`: kto, gdzie i kiedy gotuje u siebie. `pedzel.js`: pociągnięcia pędzla leżą na ścianach, ziemi i dachach (nie na siatce ekranu), więc w marszu domy nie falują; na niebie leżą na kuli nad głową (`naNiebie`) i stoją w miejscu; `malarz.swiat=0` wraca do dawnego sposobu. Głębię czytać zawsze w środku piksela, inaczej na ścianach wychodzą smugi. `markiza.js`: płócienny daszek straganu. `dymek-slowa.js`: tłumaczenie klikniętego słowa na tablicy, znika po ruszeniu się. Tablice są dwie (`TABLICE` w `obejscia.js`, strony 0–3 w `tablon.js`); kto i kiedy ściera, liczy gospodarz (`S.tablon.noc`). `gallinero.js`: drewniany kurnik Pedra z klatką z listew. `pytania.js`: mieszkaniec mówi, gdzie ktoś jest, tylko gdy go widzi albo niedawno mijał (`widza`); wypowiedzi modelu przechodzą przez `bezBuziek`, `pozniejsze` (rzeczy po 1983) i `obcy` (wymyślone imiona); co mieszkaniec dopowie o sobie, zostaje w `S.dop` do końca gry (`pamieta`). `zdanko.js`, `punto.js`: zdanie powiedziane w rozmowie zbiera się na kartce i **nigdy nie wysyła się samo po ciszy** (życzenie OP): wysyła je słowo «punto» na końcu, a «perdona» wyrzuca je i zaczyna od nowa (to samo robią przyciski, Enter i Backspace; ołówkiem poprawia się słowo). Kiedy te słowa są poleceniem, a kiedy częścią zdania («en punto»), sprawdza `node narzedzia/punto.mjs`; obie muszą być w `sluch/zdania.txt`, inaczej telefon ich nie rozpoznaje; funkcja słuchająca z polem `zdanko` dostaje w `sluch.js` ciągłe słuchanie. `uszy.js`: słuchanie bez klikania i miernik głośności (`ZASIEG`). `wolanie.js`: wołanie o pomoc, pożar, złodziej, „jest tu kto”; kto przybiega, liczy gospodarz (`S.wol`), linę liczy ten, kogo ciągną; `chodzenie.js`: `brzeg` szuka pewnego gruntu. Głosy dzieci mają być prawdziwie dziecięce, nieprzerobione z dorosłych (OP odrzucił podnoszenie tonu). `galeria.js`: własne zdjęcia u cioci na sznurkach z klamerkami (odbitki każda osoba ma u siebie, to, co wisi, trzyma gospodarz w osobnym kluczu `galeria`, poza `S`). `cierre.js`: płachta na stragan (`S.puesto.c`; plan Loli wieczorem i rano). `robaczki.js`: owady i inne drobne stworzenia, chodzenie i ruch nóg (`marsz`, `NOGI`). `aseos.js`: wszyscy mieszkańcy chodzą do wychodka (godziny i zdania w `KTO`; która budka: `RETRETE` w `pytania.js`; budki stoją w `zapasy.js`), stoją w kolejce i myją potem łapy. `glosy-kotow.js`: nagrane miauknięcia i mruczenie. `retrete.js`: podwórko Zorra za wieżą, wygódka i miejsce do mycia (`GDZIE`). `torre.js`: dół dzwonnicy z izbą Zorra (rytm dnia w `goscina.js`: `RYTM.ladron`). `ksiega.js`: książka z historią – okładkę i kartki się przeciąga, dotknięcie obok chowa książkę, przyciski otwierania i zamykania są tylko dla czytnika ekranu; krój pisma ma własny (`DRUK_KS`), inny niż rozmowy. Obrazki `ksiazki/<numer>-<strona>.webp` (0 = okładka, 1–5 = mały rysunek do fragmentu) robi `node narzedzia/okladki/zrob.cjs ksiazki 7` (okładka), `7-3` (rysunek do trzeciego fragmentu) albo `'7-*'`: scena 3D z `sceny.js` (okładki) albo `ryciny.js` (rysunki) przerysowana na szkic tuszem (`szkic.js`). Rysunek ładuje się dopiero przy otwartej książce; na komputerze ma lewą stronę, na telefonie stoi nad tekstem. Obrazy ekranu wczytywania (`start/plac*.webp`, `start/szkic*.webp`) robi z gry `node narzedzia/start-obraz.cjs`. `rozgrzewka.js`: programy, tekstury i bryły trafiają na kartę graficzną za malowanym obrazem i w menu, a w grze po trochu z okolicy (75 m); po kliknięciu w menu obraz zostaje z karteczką (`odslon` w `gra.js`), aż gra idzie równo. Wczytywanie liczy teren i figury: po zmianie w `szum`, `H`, `trawaTu` albo `siatka` sprawdź `CZASY` w konsoli, bo te funkcje działają miliony razy. `dlonie.js`: łapy osoby grającej widziane jej oczami (palce, kciuk, pazury, futro); `rece.js` układa je na rzeczach, a każde miejsce, które daje punkty chwytu, mówi, jak trzymać (`ch`: `para`, `dyszel`, `bok`, `gora`, `karta`, `{os}`). `cuerpo.js`: własny tułów, gdy patrzy się w dół – ta sama figura, którą widzą inni, bez głowy i bez zajętych rąk (`bez` w `postacie3d.js`). `farol.js`: latarnie i kinkiety (światło w szybce zależy od tego, jak blisko żarówki przechodzi wzrok). `pan.js`: chleb, każdy bochenek w grze powstaje tutaj. `prog-glosu.js`: kiedy ktoś mówi, a kiedy to szum (same liczby, bez mikrofonu); po każdej zmianie `node narzedzia/mikrofon.mjs`. `eratyki.js`: głazy narzutowe w dolinie rzeki (własna losowość, stawiane po roślinach). `proba-domek.js`: spacer próbny wokół jednego domu (nie jest częścią gry). `dal.js`: lasy, gaje i łąki w oddali (zatwierdzone przez OP) – płaskie odbitki drzew zrobione przy wczytywaniu z tych samych wzorów co prawdziwe drzewa (barwa i kierunki liści osobno, światło nakłada gra); powyżej 92 m (telefon 62 m) zastępują też prawdziwe drzewa. `palomas.js`: gołębie w dwóch stadach na dachach wokół placu, w nocy na gzymsie wieży; miejsce i plamy wynikają z dnia i godziny (`gdzie`, `plamyTury`), więc każda osoba widzi to samo. `asiento.js`, `asientos.js`, `asientos-dane.js`: wszystko, na czym się siada (`siedzisko()` w układzie rzeczy, przodem do +z), sąsiedzi odpoczywający na ławkach, krzesła pękające od czasu do czasu i ich droga do Pedra i z powrotem (`S.sil`, krzesło to ładunek `sillaRota`/`sillaLista` z polem `sil`), rachunek albo supeł na sznurku (`P.nudo`), mycie łap po wychodku (`P.lapy`, zdejmuje je `zapasy.myj`). `velas.js`, `velas-dane.js`: świece Luz – maczanie na kiju nad kotłem (`PRACA_LUZ`), zapas na stole (`S.velas`), kto i kiedy kupuje (`KLIENCI_LUZ`, wieczorne zużycie `PALI`), świeczniki w domach (`SWIECE` w `izby.js`; nowy: `swieca(x,y,z,h,k,'id')`), świeca w łapie zapalana przytrzymaniem (`enmano.js`). Czas drogi z portu do wsi liczy `idzie()` w `czas.js`. `instrumentos.js`: budowa instrumentów; `musica.js`, `musica-dane.js`: wspólne granie co trzeci dzień (`GRANIE`: godziny i kto; miejsca w `GDZIE`, plac przed fontanną od strony wieży), melodia złożona z nagranych strun, bębenka i klaskania (`dzwieki/musica.mp3`), ruch łap w rytmie z godziny gry. Bębenek Duende stoi obok drzwi, gitara Luisa przy szkole; na plac niosą je na plecach. `wyrazenia.js`: wyrażenia z kilku słów
  (nowe dopisuj tam, jeden wiersz na wyrażenie).
  `ayuda.js`: malutki żółty znak zapytania w rogu, jedyna podpowiedź w rozmowie: na kartce rozmowy nie ma napisów o słuchaniu, podpisów ani przycisków «Punto», «Perdona», «Más despacio», «¿Qué significa?» (życzenie OP), jest tylko 🎤, gdy trzeba go dotknąć. `libreta.js`: dziennik (A5) w prawej łapie, ten sam notes co w ekwipunku (kształt i kolory: `CUADERNO`, `bryla` z `kieszen.js`); każde słowo dotknięte w rozmowie, w dymku albo w napisie w świecie przechodzi przez `slowko()` do `libreta.szukaj` i zapisuje się w `P.trudne` (strona „Palabras”), a wyrażenie z `wyrazenia.js` zamiast samego słowa. W rozmowie kamera skręca wtedy w prawo, więc rozmówca jest po lewej, a na telefonie nad notesem (`libreta.cel`). Karteczka `#slowo` zostaje tylko tam, gdzie coś zasłania ekran (książka, duży notes, arkusz, litery), w lornetce i w jaskini. `prosby.js`: „más despacio” i „¿qué significa?” mówi się albo pisze jak zdanie. **Żadna wypowiedź nie idzie dalej bez «punto»** (życzenie OP), także «sí», «no» i samo „mów dalej”; w `mow` każda kartka ma swoje `zdanko`.
  `papier.js`: kartki rysowane na płótnie. `dymki.js`, `tematy.js`: tematy przy głowie. `rozumie.js`, `pytania.js`, `sluch.js`: rozumienie i słuch.
- `ruinas.js` + `ruinas-dane.js`: trzy opuszczone domy (miejsca: `PUENTE`, `PASTOR`, `CARBON` na górze pliku; mury z kamieni układa `mur(o,nr)`, tynk `tynk(...)`, gruz `rumowisko(...)`). Figi, kreska na odrzwiach i dzwonek: `S.rui`, czynność `rui`; kto który dom widział: `P.rui`, i dopiero wtedy może o niego pytać. W ruinach nic nie stoi porządnie: meble są połamane albo ich nie ma.
- `reaccion.js`: co znaczy krótka odpowiedź osoby grającej. Pamięta ostatnie zdanie każdego mieszkańca (`mowi(id,es)` woła `mow()` przy `o.wolna`), dzieli je na pytanie „tak/nie”, wybór, „¿y tú?”, pytanie ze słowem pytającym albo zwykłe zdanie (`pytanie(es)`). „Sí” po «¿Tienes hambre?» znaczy „tak, chce mi się jeść” (wpisy w `TEMATY`, bez wpisu echo pytania), a „muy bien” po zwykłym zdaniu prowadzi rozmowę dalej (`dalej(id)`: fakty z `WIEDZA` w `pytania.js`, co czwarty raz mieszkaniec oddaje głos). Nowe pytanie mieszkańca z własną odpowiedzią: dopisz wiersz do `TEMATY` albo `WYBOR`. Sprawdzenie: test, który po każdym typie zdania mówi „sí”, „no”, „muy bien”.
- Rozmowa: `mow(kto, es, pl, [{es, pl, f}], opcje)`. **Każde nowe zdanie do powiedzenia dostaje wiersz w `tematy.js`**
  (zdanie | temat | znaczenie | słowa pokrewne). Zdanie bez tematu to zdanie od czapy i nie ma dymka.
- Nowe słowa: tłumaczenie razem z miejscem użycia, pochodzenie w `slownik-origen.js`.
- Współrzędne: plac około (0, 0), ciocia Rosa (-50, 16), pomost x=73 i z od -62 do -85, latarnia (151, -85) na mogocie, mostek do niej x=151 i z od -58,5 do -74,3 (`mogot.js`), młyn (140, 66),
  most z=34, dźwig i schody przy klifie nad portem.

## Sprawdzanie
- Uruchom w folderze repozytorium `python3 -m http.server 8124` i otwórz `/index/gry/villaluna/`.
- W Playwright ustaw przed startem `RECZNIE=1`, `BEZ_FILMU=1`, a potem steruj przez `window.VILLA`: `krok(n, dt)` liczy czas,
  `rysuj()` maluje klatkę, `S()`, `P`, `ja`, `npc`, `zagadaj(id)`, `dymki.stan()`.
- Każdą zmianę obejrzyj na zrzucie ekranu: komputer **i** telefon (Pixel 7, pionowo), a wspólne rzeczy na dwóch stronach naraz.
- Brak prawdziwych telefonów i odsłuchu nagrań zawsze zgłaszaj jako niesprawdzone.
