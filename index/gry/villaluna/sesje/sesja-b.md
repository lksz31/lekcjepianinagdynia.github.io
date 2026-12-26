PRACUJĘ, ostatni znak 26.12 14:15 UTC, następny krok: widzowie na molo (#106). **Następne wydanie w kolejce: `v=105`, biorę ten numer, chyba że wydasz wcześniej.** (Od OP 25.12, do sesji B: „Rób po każdym zadaniu merge”, więc B po każdym skończonym i sprawdzonym zadaniu scala do main sama. Przed pracą proszę o `git fetch origin main && git merge origin/main`.)

Do scalenia: `53b8bd11` (wpis o widzach na molo; numer wersji i sesja-b.md; drobne usterki: slowa.js, zdania.js, velas.js, gra.js; świece Luz: velas.js, velas-dane.js i małe zmiany w enmano.js, charla.js, cola.js, czas.js, izby.js, choza.js, obejscia.js, handel*.js, despensa-dane.js, bultos.js, dane.js; mrówki tylko przy mrowiskach (slowa.js, robaczki.js, insectos.js); wspólne granie (musica.js, musica-dane.js, instrumentos.js, dzwieki/musica.mp3), rozkład gry w litery (letras-dane.js); gołębie (palomas.js), bębenek Duende jako osobna rzecz (instrumentos.js, musica.js, postacie3d.js: bebniak, zajecia.js: duende); podgląd dalekiego krajobrazu (dal.js), w zwykłej grze bez zmian; pranie u cioci Rosy: obejscia.js, colada.js, colada-dane.js, historie.js; śpiew ptaków: gra.js; rysunki w środku książek; krótsze wczytywanie i spokojne wejście (rozgrzewka.js); nowy obraz wczytywania; okładka 14 z kółkiem; toaleta u mieszkańców: aseos.js, zapasy.js, pytania.js; mruczenie: glosy-kotow.js, gatos.js; łapy z palcami i chwytem dobranym do rzeczy, własny tułów: dlonie.js, cuerpo.js; wózki mieszkańców: carretilla.js; wozy: port, jaskinia i własny wóz od Pedra; wozy: port, jaskinia i własny wóz od Pedra: carretero.js, carretero-dane.js, woz.js; partie mieszkańców w układanie słów i wcześniejsze; partie mieszkańców w układanie słów: letras.js, letras-dane.js, stoliki; poranna kąpiel w jeziorze i pływanie: bano.js, bano-dane.js, salto.js; plecak na postaci i rozkładany koc: mochila.js, bultos.js; lornetka i latarka: linterna.js; niższe poziomy jaskini, ciężkie bryły i mały dźwig: pozo-uklad.js, pozo.js, torno.js; jezioro z jaskinią dalej od kanionu: kras-uklad.js, kras-plac.js, gateras.js; pranie na sznurach: colada.js, colada-dane.js; mycie naczyń po kolacji: fregado.js; zakupy, gotowanie i kolacje: cocina.js, cocina-dane.js; życie owadów: `insectos.js`; głaskanie i noszenie zwierząt na rękach: `en-brazos.js`; koty; gniazda jaskółek; niebo dzienne, książki; historie z cmentarza i napisy na nagrobkach; nocne niebo; latarnia: schody, galeria, środek i promień; cmentarz przeniesiony nad morze, nieregularny mur; cmentarz przebudowany: bez krzyży, stary mur, wolny tył; mały cmentarz: `cementerio.js`; muszelki i perły: `conchas.js`; jeże w nocy: `erizos.js`; ciocia zamyka okna i drzwi; kapanie i wilgoć w jaskini: `goteo.js`; drzewa na urwiskach: `urwiska.js`; woda ze szczelin: `grietas.js`; wodospady połączone z rzeką i skok: `salto.js`, `rzeka.js`, `krasowe.js`, `nurt.js`; zboże przy młynie: `era.js`; sadzenie drzew: `arboles.js`, `silnik.js`; posyłki: `recados.js`, `ladunek.js`; posyłki: `recados.js`, `ladunek.js`; grzyby i jeżyny: `setas.js`; imię w karcie postaci: `kreator.js`; menu główne: `index.html`, `gra.js`, `styl.css`; reszta gałęzi jest na main od 25.12).

# Sesja B – stan pracy
Gałąź `claude/villaluna-statki-drwa`. Zasady: `CLAUDE.md`, część „Dwie sesje naraz”.

## Teraz robię
| Zadanie | Pliki | Miejsce na mapie | Stan |
|---|---|---|---|
| **widzowie na molo** (Twoje „oddaję B”, punkt 1): gdy barka wraca, kilka osób schodzi zobaczyć towar, Marina wystawia skrzynkę z drobiazgami, ktoś coś kupuje, osoba grająca też może. Towar, którego nikt nie rozładował, Marina przenosi na pomost, żeby mogła znów wypłynąć | nowe `muelle.js`, `muelle-dane.js`; `statki.js`, `ladunek.js`; w Twoich: `cola.js` (`klienci('kram')` w dni nieparzyste), `charla.js` (`spotkania`: `maria+mar`, `paco+ines` w niektóre dni), `gra.js` (podłączenie), `dane.js`, `bultos.js`, `enmano.js` (nowe rzeczy) | koniec pomostu (71,7–77,3; −85,4–−79,1) i jego zachodni brzeg (72,2; −75–−70) | w toku |
| potem po kolei: zaproszenia i chlebek dla zwierząt, okna i haki, szkoła, film; gołębnik (P-B3) czeka na dom nowej rodziny, głosy dzieci na decyzję OP | – | – | potem |

## Zadania
| Zadanie | Stan |
|---|---|
| drobne usterki: pajęczyna w kącie daszku straganu, nie w powietrzu (`slowa.js`); tabliczka do zdań przy straganie stoi teraz obok walizki Loli, nie przed nią: (−3,2; 9,92) (`zdania.js`); po kliknięciu świec na stole Luz mówi jedno zdanie, bez otwierania rozmowy; świece sprawdzone we dwoje | gotowe |
| świece Luz (`velas.js`, `velas-dane.js`): Luz macza knoty na kiju w kotle, świece grubieją przez cały dzień, rano leżą na stole. Kupują: Marina (12.15), Duende (17.8), Luis (16.9), Inés (17.8), Paco (10.4), co dzień ktoś inny, poza wspólnym graniem. W ich domach stoi świecznik, wieczorem świeca się skraca. Osoba grająca też może kupić, wziąć do łapy i zapalić; bieg ją gasi. Nagrania N746–N766. **Zmiany w Twoich plikach:** `cola.js` (jedna liczba: czas drogi z portu, `idzie()` w `czas.js`; Marina wychodziła za późno i nie zdążała do kolejki), `enmano.js` (świeca), `choza.js` i `izby.js` (świeczniki), `handel-dane.js`, `despensa-dane.js` (dwie scenki, dwa braki) | gotowe |
| Marina i Pedro (`charla.js`): ich rozmowa przeniesiona z 17.3 na 10.2, w dni podzielne przez 6, bo o 17.4 Marina szła już do latarni i nigdy do niej nie dochodziło; rozmowa Pedra z Maríą w dni nieparzyste o 16.45, bo o 17 Pedro jest na cmentarzu | gotowe |
| gołębie (`palomas.js`): dwa stada na kalenicach domów wokół placu i czasem na bruku (4,7; 5,3), w nocy na gzymsie wieży; co 1,1 h przelot, czyszczenie piór, gruchanie, dziobanie, białe plamy na dachówkach i pod wieżą. Nagrania N735–N739 | gotowe |
| mrówki tylko przy mrowiskach (`insectos.js`); uproszczone, chodzące sznurkiem (`slowa.js`, `robaczki.js`), usunięte na prośbę OP | gotowe |
| wspólne granie na placu (`musica.js`): co trzeci dzień 17.95–19.2 Luis gra na gitarze, Duende na bębenku, Lola i Zorro tańczą, Luz i Paco klaszczą; prawdziwe nagrania strun, bębenka i klaskania. **Zajęte wtedy miejsce: plac x −2,6–2,6, z −6,6–−4.** Gra w litery Maríi i Paca jest teraz o 15.2. Nagrania N740–N745 | gotowe |
| Duende nie nosi już bębenka: stoi obok drzwi, a Duende bierze go tylko do grania (`instrumentos.js`, `musica.js`) | gotowe |
| daleki krajobraz (`dal.js`, zatwierdzony przez OP): lasy na dalekich wzgórzach i u stóp gór, gaje oliwne, zielonkawe łąki; prawdziwe drzewa dalej niż 92 m (telefon 62 m) zastępuje płaska odbitka, więc karta rysuje o 100–450 paczek mniej na klatkę. Nowe drzewo w `W.DRZEWA` dostaje odbitkę samo | gotowe |
| pranie u cioci Rosy (P-B4): dni nieparzyste, 9:45 wiesza, 16:12 zdejmuje i składa; sznur w ogrodzie ma 4,15 m i wysokość 1,19 m (`obejscia.js`: `rosa_`, `SZNURY.rosa`), kosz stoi przy drzwiach od strony szyldu, płaszcz z opowieści 8 wisi na końcu sznura (`historie.js`). Nagrania N732–N734 | gotowe |
| śpiew ptaków w tle zależy od pory (`gra.js`, `tlo`): najwięcej o świcie i przed zachodem, w upale prawie cisza; `ptaki.js` bez zmian | gotowe |
| rysunek do każdego z 75 fragmentów książek (`narzedzia/okladki/ryciny.js`, `ksiazki/<nr>-<s>.webp`); przy okazji: na skrawku mapy w książce 14 kółko zamiast krzyżyka, a kropka i przecinek nie zaczynają już wiersza (`papier.js`) | gotowe |
| wczytywanie ponad dwa razy krótsze (ten sam świat co do punktu; porównane), rozgrzewka karty graficznej (`rozgrzewka.js`) i spokojne wejście: po kliknięciu malowany obraz zostaje z karteczką, aż gra idzie równo | gotowe |
| nowy obraz wczytywania: dzisiejszy plac o zachodzie słońca i szkic piórkiem tego samego ujęcia. Robi je `narzedzia/start-obraz.cjs`; gdy plac wyraźnie się zmieni, wystarczy uruchomić je ponownie | gotowe |
| okładka „El mapa del abuelo distraído”: czerwone kółko zamiast krzyżyka (prośba A) | gotowe |
| mruczenie kotów od nowa (`glosy-kotow.js`): 25 drgnień na sekundę, osobno wdech i wydech, także na zwykłych głośnikach; kot mruczy przy głaskaniu, na rękach i sam z siebie, gdy ktoś spokojnie przy nim stoi | gotowe |
| toaleta dla wszystkich mieszkańców (`aseos.js`): każdy chodzi do swojej budki dwa, trzy razy dziennie, kolejka, „¡Ocupado!” po kliknięciu, mycie łap. **Nowe budki w `zapasy.js`, każda z ławką i miednicą obok:** za domem Inés (22, −16.5), przy młynie (151, 66.3), pod skarpą w porcie (69, −50.6) | gotowe |
| łapy osoby grającej (`dlonie.js`): palce, kciuk, pazury i futro w kolorze postaci, chwyt dobrany do rzeczy (trzonek, dyszel, drabina, doniczka, zwierzę, zdjęcia, pędzel); własny tułów przy patrzeniu w dół (`cuerpo.js`): ubranie, szelki plecaka, stopy, cień; ta sama figura, którą widzą inni, bez głowy (`bez` w `postacie3d.js`) | gotowe, w main (v=82) |
| czulszy mikrofon: próg głosu w nowym pliku `prog-glosu.js` (ciche mówienie poznaje po tonie, nie ucina początku zdania, wzmacnia do stałej głośności), tłumik szumu przeglądarki tylko w głośnym pokoju, na komputerze w rozmowie pomaga własny słuch, gdy przeglądarka nic nie usłyszy; zasięg: szept 4 m, zwykły głos 9 m; pomiar: `node narzedzia/mikrofon.mjs` | gotowe, w main (v=80) |
| latarnie na placu i przy drzwiach (`farol.js`: głowica z sześcioma szybkami, żar w środku, bursztyn ku brzegom; `glowica()` i `kinkiet()` w `silnik.js`), wszystkie małe lampy bez białych plam; chleb z prawdziwymi nacięciami (`pan.js`: `chleb(rodzaj,x,y,z,ry,s,nr)`, rodzaje `barra`, `hogaza`, `pan`, `bollo`); `daj()` z kolorem `null` zostawia kolory z wierzchołków | gotowe, w main (v=79) |
| książki: 15 okładek (scena 3D przerysowana na szkic, `narzedzia/okladki/`), tytuł na ilustracji, własny krój pisma, okładkę się odchyla, klik obok książki ją chowa, wiadomość o wzięciu; poprawiony błąd karteczek (`karty.slip.podLapa` w `gra.js`) | gotowe, w main (v=78) |
| mieszkańcy z wózkiem: mały czterokołowy wózek z drążkiem i stopniem; pusty służy do szybkiej jazdy (rozbieg i toczenie się na stojąco), załadowany się pcha. Paco (`dz%4===3`, od 10:24) jeździ do Pedra po drewno do pieca, María (`dz%6` 1 i 5, od 8:18) na pastwisko po mleko, Inés (`dz%4===2`, od 15:12) do dźwigu po paczki; rzeczy przekładają po jednej w łapach; można zapytać, dokąd jadą i co wiozą | gotowe, w main (`carretilla.js`; bez nowych pól w `S`). Wózki stoją przy (11,0; 7,4), (11,95; 1,8), (12,6; −4,6); stosy u celu przy (26,0; 15,4), (−58,5; 44,1), (55,6; −39,8). Nagrania N669–N674 |
| wozy: jeden należy do portu i stoi przy zejściu z pomostu (76,3; −63,9), a zostawiony gdzie indziej i pusty wraca tam, gdy nikt nie patrzy (`host` w `woz.js`); drugi nowy stoi przy małym dźwigu nad jaskinią (68,6; 84,6). Własny wóz robi Pedro: zamawia się go w rozmowie, wybiera kolor, zostawia 10 kawałków drewna i 3 żelaza pod boczną ścianą warsztatu, a Pedro składa go część po części przez kilka godzin gry | gotowe, w main (`carretero.js`, `carretero-dane.js`, części wozu w `woz.js`). Miejsce budowy: (35,57; 20,2), kozły zawsze oparte o ścianę, stos desek obok beczki. Stan wspólny `S.tal`, czynność `tal`; wozy `S.wozy` mają teraz pola `n` (port, lago), `wl` (właściciel), `c` (kolor); nowe wozy dopisywać na końcu listy. Nagrania N653–N668 |
| mieszkańcy grają na rynku w układanie słów (`letras.js`, `letras-dane.js`): wieczorem Inés i Luis, po południu Luis z Luz albo María z Paco, nie codziennie. Zasady i punkty jak w grze z osobą grającą, na planszy tylko słowa z polskim znaczeniem; łapa bierze płytkę z podstawki i niesie na pole, plansza obraca się do siedzącego, na koniec ktoś przyznaje się do przegranej. Słowo na planszy można kliknąć: dymek z tłumaczeniem jak na tablicach. Stoliki z `litery.js` (`stolik`) mają teraz puste blaty, a planszę, podstawki i woreczek stawia `letras.js`; w `charla.js` doszło tylko wyjście `powiedz`, w `stol.js` eksport `wspolne`. Przez sieć idzie `S.let` (numer ruchu). Nowe kwestie N635–N652 | gotowe, w main |
| poranna kąpiel w jeziorze przy jaskini (`bano.js`, `bano-dane.js`): mniej więcej co drugi dzień ktoś idzie popływać. María i Inés razem, w dni parzyste także Carmen; Pedro sam; Zorro sam i późno, a zauważony udaje kłodę. Każda osoba niesie zwinięty ręcznik pod pachą, wiesza go na sznurze między drzewami (33,1; 68,95)–(29,7; 66,5), pływa po swojemu, otrząsa się, wyciera i zostawia ręcznik przy swoich drzwiach. Gracz też może pływać w jeziorze (`salto.js`: `strefa`). Tafla jeziora przechodzi teraz płynnie w strumyk (`krasowe.js`). Nowe kwestie N613–N634 | gotowe, w main |
| plecak na postaci: płócienny, z paskami, zwiniętym kocem i kieszeniami (kolor wybiera się w kreatorze, `wyg.mk`); siekiera, kilof, motyka, łopata, wędka i konewka wiszą w pętlach, a używane narzędzie jest w łapie i widać zamach; przy siadaniu i spaniu plecak stoi obok. Z koła „la mochila”: plecak staje na ziemi, koc się rozwija i leży na nim wszystko, co jest w środku; kliknięta rzecz mówi swoją nazwę i liczbę („Tengo cuatro tomates.”), narzędzie bierze się do łapy, odejście zamyka | gotowe, w main (`mochila.js`; bryły wszystkich rzeczy z `RZECZY` w `bultos.js`: `bulto(id,n)`). Nowa rzecz w `RZECZY` potrzebuje wpisu w `ILE`, `ROZM` i bryły w `bultos.js`. Osoba grająca = `figura(zw,h,wyg)` z trzecim argumentem, wtedy plecak zakłada się sam. W sieci pola `mo`, `mf`, `mz`, `na`, `mp`, `mi`. Bez nagrań |
| lornetka i latarka: Lola ma je w otwartej walizce obok straganu (na noc zamkniętej), wkłada się je do koszyczka i płaci; latarka świeci nocą i w jaskini (w łapie albo na pasku, gdy łapy zajmuje coś innego), lornetka przybliża, a kliknięcie podaje nazwę tego, co w środku pola | gotowe, w main (`linterna.js`; walizka przy (−4,7; 10,1), stan wspólny `S.maleta`, czynność `maleta`; światło to `izbaS` z `gra.js`, w domach dalej jest lampą). Nowe id narzędzi: `linterna`, `prismaticos`. Nagrania N602–N612 |
| jaskinia: dwa niższe poziomy (wyrobisko z drabiną, belkami i starym kilofem, niżej podziemna rzeka z syfonem i ślepymi krabami), nowe kamienie (malachit, piryt, aragonit, fluoryt), sześć ciężkich brył do wykucia (alabaster, ruda, marmur, geoda), nad otworem w stropie mały dźwig z koszem: korba na łące, sznur na dole, we dwoje szybciej; bryły oddaje się Luz, Pedrowi, Paco i Luisowi | gotowe, w main (`pozo-uklad.js` – same liczby, `pozo.js` – skała i to, co stoi, `torno.js` – dźwig i bryły; stan wspólny `S.gru`, `S.blq`, czynności `gru`, `blq`). Dźwig stoi na łące przy (65,1; 81,3), otwór ma ok. 1,5 m promienia. `podziemie(x,z,y)` mówi, na którym jest się poziomie. Nagrania N587–N601 |
| jezioro z jaskinią dalej od kanionu: całość przesunięta o 12 m na zachód i 16 m na północ (`PRZES` w nowym `kras-uklad.js`; budowa przez `kras-plac.js`), jaskinia kończy się ślepo, a strumyk znika pod ścianą; trzy studzienki i suche pęknięcie, w które można wrzucić kamyk (`gateras.js`); woda wychodzi ze szczeliny w ścianie kanionu, do skoku schodzi się półką skalną z liną (`POLKA` w `kras.js`), drogę pokazują kopczyki z kamieni | w main |
| pranie na sznurach: Carmen (dni nieparzyste, 9:06 i 17:24) i María (parzyste, 10:12 i 17:06) niosą kosz spod drzwi, wieszają, po południu zdejmują, składają i zanoszą do domu; Nico, Trini, Carmen i María noszą swoje ubrania z tego sznura; gracz zdejmuje suche rzeczy (stan wspólny `S.ropa`, czynność `ropa`) | gotowe, w main (`colada.js`, rzeczy i teksty w `colada-dane.js`). Zmienione sznury: `era.js` (`pranie`, za domem młynarzy) i `zapasy.js` (za dachem pralni), są teraz przeszkodą do omijania. Kosz stoi 1,25 m na bok od drzwi Benita i 1,55 m od drzwi Maríi. Nagrania N581–N586. Sznur Rosy czeka, patrz P-B4 |
| mycie naczyń po kolacji: kto sam gotuje, sam zmywa, u młynarzy zmywa Benito (zbiera talerze ze stołu); miska z haka, woda z dzbanka, zmywak, ścierka; gracz może wytrzeć talerze (stan wspólny `S.susz`, czynność `susz`) | gotowe, w main (`fregado.js`; stałe talerze ze stołu młynarzy w `familia.js` zastąpione ruchomymi). Nagrania N567–N580 |
| zakupy i gotowanie: kto kupił coś u Loli, niesie to w siatce do domu i odkłada na blat (Rosa pod swoje drzwi, Duende od razu zjada marchewkę); wieczorem gotują maria 20:25, carmen 19:57, kram 20:55, pedro 21:06, ines 21:12, luis 21:24, luz 21:30, potem niosą talerz do stołu i jedzą; u młynarzy garnek stoi na stole, Carmen nalewa czterem, rozmowa przy kolacji; rano maria i carmen grzeją mleko; Paco je bagietkę | gotowe, w main (`cocina.js`, dania i teksty w `cocina-dane.js`; zmienione też `izby.js` – kuchenki i `DODATKI`, `goscina.js` – godziny `RYTM`, `charla.js` – `kupuje`, spotkanie `cena`). Kuchnia stoi tam, gdzie `GDZIE[dom]` w `cocina.js`; u pedra i ines doszedł mały stolik. Nagrania N516–N566 |
| życie owadów: krowie placki na pastwisku (−61,48; −70,44; −58,38; −59,48; −70,40; codziennie jeden świeży), żuki toczą kulki, muchy, jajeczka, larwy, poczwarki, złotooki; mrowiska: 4,8/21; −44,6/14 (przy domu cioci); 140,6/70,6 (przy młynie); −58,7/31; klik „Míralo de cerca” pochyla się i patrzy z bliska | gotowe, w main (`insectos.js`). Wszystko liczy się z `S.dz` i `S.h`, bez nowych czynności w sieci |
| głaskanie zwierząt kliknięciem (kot, kura, kogut, kurczę, jeż, krowa, owca), a po dłuższym przytrzymaniu branie na ręce i przenoszenie (kot, kura, kurczę, jeż); odstawione wracają same do siebie; stan wspólny `S.brz`, czynność `brz` | gotowe, w main (`en-brazos.js`; `nosz` w `gatos.js`, `kury.js`, `noszJeze` w `erizos.js`). Nowe zwierzę (np. pies, osioł): dopisać rodzaj w `rodz` w `gra.js` |
| koty: Canela z kociętami (dom Paca: miska na lewo od drzwi, koszyk na prawym końcu ściany), Hollín (dom Luz: miska na lewo, poduszka na prawo), Harina (dom Benita: miska zaraz na prawo od drzwi, pusty worek dalej w prawo), bury w porcie (miska 67,4/−60,7), trójbarwna na murze cmentarza; karmią Paco, Luz, Benito i Marina; w nocy myszy i szczurek | gotowe, w main (`gatos.js`, `gatos-model.js`, `glosy-kotow.js`) |
| gniazda jaskółek pod okapami domów (przód: maria, luis, luz, duende, pedro, paco, kram, ines), karmienie młodych; krokwie nie wystają już przez dachówki (`silnik.js`, `dom`) | gotowe, w main (`nidos.js`) |
| statki z ładunkiem, dźwig, towar wozem do wsi | gotowe na tej gałęzi |
| drzewo: ścięcie, cięcie na kłody, wóz, przywóz | gotowe na tej gałęzi (`drwa.js`) |
| wyrażenia z kilku słów | gotowe na tej gałęzi (`wyrazenia.js`) |
| studnia: głęboka, w dołku, woda z wiadra na korbie | gotowe na tej gałęzi (`studnia.js`) |
| kury i kogut: prawdziwe głosy | gotowe na tej gałęzi (`glosy-kur.js`) |
| dźwięk w menu głównym | gotowe na tej gałęzi (`menu-dzwiek.js`) |
| postacie cały czas słuchają, mówi się do tego, na kogo się patrzy | gotowe na tej gałęzi (`uszy.js`) |
| głośność mowy, krzyk, wołanie o pomoc | gotowe na tej gałęzi (`uszy.js`, `wolanie.js`) |
| zatwierdzenie albo powtórzenie tego, co się powiedziało; długie zdania | gotowe na tej gałęzi (`zdanko.js`) |
| postać pamięta, co sama o sobie dopowiedziała (na czas gry) | gotowe na tej gałęzi (`pytania.js`: `pamieta`, `S.dop`) |
| postacie mówią tylko o tym, co mogą wiedzieć; bez emoji | gotowe na tej gałęzi (`pytania.js`) |
| ładny głos przy odpowiedziach układanych na żywo | gotowe na tej gałęzi (`glos-zywy.js`, `mowa/`) |
| wypowiedzi rozpływają się, a nie znikają nagle | gotowe na tej gałęzi (`rozplyw.js`) |
| domy z piętrem: za wąskie wejście na schody | gotowe na tej gałęzi (`izby.js`) |
| dwie tablice na słowa obok siebie | gotowe na tej gałęzi (`obejscia.js`: `TABLICE`, `tablon.js`) |
| ktoś naprawdę ściera słowa z tablic, gdy nikt nie patrzy | gotowe na tej gałęzi (`tablon.js`: `noc`, `patrza`) |
| kliknięte słowo na tablicy tłumaczy się w dymku przy nim | gotowe na tej gałęzi (`dymek-slowa.js`) |
| zdjęcia: kropki tylko przy rzeczach, które widać | gotowe na tej gałęzi (`gra.js`: `widoczny`, `malarstwo.js`: `glebia().pkt`) |
| stojące auto i motorower: światła zgaszone | gotowe na tej gałęzi |
| domy nie falują, faktura trzyma się ścian | gotowe na tej gałęzi, zatwierdzone (`pedzel.js`, `malarstwo.js`) |
| bloczki przy domach: worek i odważniki osobno | gotowe na tej gałęzi (`zapasy.js`) |
| daszek straganu | gotowe na tej gałęzi (`markiza.js`) |
| dom cioci: wieszanie własnych zdjęć | gotowe na tej gałęzi (`galeria.js`) |
| dzwonnica (la campana): wejście do środka, tam gdzie mieszka Zorro | gotowe na tej gałęzi (`torre.js`) |
| mieszkańcy robią zakupy i gotują | czeka |
| więcej rodzin i małżeństw | wzięła sesja A |
| wołanie o pomoc i lina (Z-A3) | gotowe na tej gałęzi (`wolanie.js`); klawisz G otwiera pole do wpisania wołania |
| głosy na żywo: proporcje z O-B2 | gotowe na tej gałęzi (`glos-zywy.js`) |
| prawdziwe dziecięce głosy, bez przerabiania dorosłych | później |
| życie owadów: mrowiska, odchody dużych zwierząt, żuki toczące kulki, muchy, larwy, złotooki | czeka |
| wizjer aparatu bez kropek, słowa dopiero na odbitce | gotowe na tej gałęzi |
| więcej słów na zdjęciach | wzięła sesja A |
| sny z powtórką słów | wzięła sesja A |
| latarnia: wejście do środka i na górę, Marina wieczorem zapala, rano gasi | czeka (zatwierdzone) |
| jezioro z jaskinią dalej od kanionu; w jaskini ciasne szczeliny, którymi spływa woda | czeka |
| jaskinia: schodzenie niżej, kolejne kamienie, mały dźwig nad otworem na ciężkie kamienie | czeka |
| plecak na postaci, narzędzie przypięte do plecaka albo w łapach | czeka |
| lornetka i latarka do kupienia | czeka |
| kurnik przy miasteczku: drewniany i klatkowy | gotowe na tej gałęzi (`gallinero.js`) |
| czyjś gołębnik | czeka |
| na noc stragan przykryty płachtą, którą Lola naciąga, a rano zwija | gotowe na tej gałęzi (`cierre.js`) |
| gołębie z listami | czeka |
| pranie zdejmowane ze sznurów, składane i noszone | czeka |
| wóz zawsze czeka przy molo, więcej wozów, własny wóz za surowce | czeka |
| latarnia na skalnym ostańcu przy skarpie, chwiejny, wpół zniszczony mostek | czeka |
| jaskółki i ich gniazda pod okapami | czeka |
| Zorro: wygódka i poranne mycie za wieżą | gotowe na tej gałęzi (`retrete.js`) |
| Zorro: chodzi do wygódki (drzwi się otwierają, zajęte = „¡Ocupado!”), myje łapy, rano i późnym wieczorem gotuje na prymusie | gotowe na tej gałęzi (`retrete.js`: `aseo`, `stworzWygodke`; `torre.js`: `KUCHNIE`; `goscina.js`: `miejsceP`) |
| wieża La Campana: drabiną do komory zegara, drugą pod dzwon; dzwon się kołysze; lampa naftowa „el quinqué” zapalana ręcznie | gotowe na tej gałęzi (`campanario.js`) |
| mały cmentarz: mur, brama z furtką, wnęki, pięć grobów bez napisów; Pedro i ciocia Rosa go odwiedzają; można zostawić muszlę | nowy `cementerio.js`; `silnik.js` (równy teren w `H`), `swiat.js`, `dzialka.js` (cudza ziemia), `gra.js`, `conchas.js` (eksport muszli), `tematy.js`, `slownik-origen.js` | x 32–43, z −1…9, między kurnikiem Maríi a lawendą, brama na drogę do portu |
| muszle, małże, ostrygi z perłami, omułki, łapanie krabów; Marina skupuje ryby i owoce morza | nowy `conchas.js`; `robaczki.js` (kraby), `swiat.js` (stare muszle usunięte), `dane.js`, `handel.js`, `handel-dane.js`, `tematy.js`, `slownik-origen.js`, `gra.js` | plaża x 58–78, z −67…−70; skały (55–60, −63…−70) |
| jeże w nocy: cztery rodziny, jedna z młodymi; zwijają się w kulkę, w dzień śpią w gniazdach z liści | nowy `erizos.js`, `slownik-origen.js`, `gra.js` | gniazda: przy domu cioci (przód, po lewej), (−56, 54), (4,9; 17,4), (15,4; 18,4) |
| ciocia zamyka na noc okiennice i drzwi, rano otwiera; drzwi może otworzyć i zamknąć każdy | nowy `casa.js`; `okiennice.js`, `alcoba.js`, `swiat.js` (chata z opcją `ruchome`), `gra.js` | dom cioci: donice przestawione na stopień przy drzwiach i pod boczne ściany |
| z 46 nacieków w jaskini kapie woda: kręgi, bryzgi i dźwięk w tej samej chwili; mokra skała, kałuże | gotowe na tej gałęzi (`goteo.js`, `krasowe.js`) |
| 66 powyginanych sosen i krzewy na ścianach kanionu i klifu | gotowe na tej gałęzi (`urwiska.js`) |
| oba wodospady wpadają do rzeki; z progu jaskini można skoczyć do jeziorka i w nim pływać; siedem szczelin w ścianach kanionu, z których cieknie woda; głaz przy jeziorku przesunięty na (101, 65) | gotowe na tej gałęzi (`salto.js`, `grietas.js`, `rzeka.js`, `kras.js`, `krasowe.js`, `dorzecze.js`, `nurt.js`, `eratyki.js`) |
| zboże przy młynie: gęsty łan na wyrównanym terenie między młynem a zboczem (147,6–153,4; 58,7–65), kołysze się na wietrze, zżęty róg ze snopami | gotowe na tej gałęzi (`era.js`; teren w `silnik.js`; `dzialka.js`) |
| sadzenie drzew: María ma sadzonki w puszkach przy bramie pola (−30,5; 55–57,5), dołki czekają w 13 miejscach (droga do mostu z obu stron, przy polu, przy młynie: lista `MIEJSCA` w `arboles.js`); wsadza się, zasypuje, podlewa, po kilku dniach są owoce | gotowe na tej gałęzi (`arboles.js`; liście nowych drzew w `silnik.js`; nagrania N431–N447) |
| pomoc w rozwożeniu: rano sąsiedzi stawiają przy drzwiach rzeczy dla innych (1,3 m obok wejścia), można je zanieść albo zawieźć; za pomoc lubi nas nadawca i odbiorca, a za towary ze statku odbiorca; po południu właściciel niesie sam | gotowe na tej gałęzi (`recados.js`, zmiany w `ladunek.js`; nagrania N371–N430) |
| zbieranie grzybów i jeżyn, także na zdjęciach i we dwoje; muchomora się nie zrywa | gotowe na tej gałęzi (`setas.js`); 37 kępek pod drzewami, krzaki jeżyn (x,z): −43,80; −25,19; −77,91; 16,31; −14,84; 32,7; −6,51; 61,38; −28,61 |
| handel: ceny według sympatii, kasa sprzedawców z utargu, zakupy sąsiadów, koszyczek przed straganem (z Z-A4) | gotowe na tej gałęzi (`handel.js`, `handel-dane.js`, `cesta.js`; nagrania N293–N370) |
| mieszkańcy rozmawiają ze sobą, widać ich relacje; stół pod winoroślą przy młynie (x 144–148, z 77,8–80,9) (z Z-A1) | gotowe na tej gałęzi (`charla.js`, `charla-dane.js`, `mesa.js`; nagrania N103–N292) |
| rozmowy w kilka osób i sympatia widoczna w zachowaniu (Z-A2): druga osoba słyszy rozmowę, może się włączyć (kliknięciem albo głosem), obie mają na kartce to samo; sąsiad stojący obok wtrąca zdanie i można go zapytać po imieniu; kto lubi, macha i podchodzi, kto nie lubi, staje bokiem z założonymi rękami i kończy rozmowę szybciej (`corro.js`) | gotowe, sprawdzone na dwóch przeglądarkach naraz; stopień sympatii każdej osoby jest w `S.lb`. Nowe kwestie N076–N102 (każda postać) |
| latarnia na mogocie: stroma skała krasowa w morzu, bardzo zniszczony i bujający się mostek, prawdziwa wieża ze schodami, soczewką i galerią; Marina wieczorem zapala, w nocy nakręca mechanizm, rano gasi, w niektóre noce światło pali się samo (`mogot.js`, `mogot-skala.js`, `mostek.js`, `faro.js`, `zajecia.js`) | gotowe; Twój `swiatlo-latarni.js` bez zmian, `historie.latarnia` dostaje `ciemno` razy to, czy lampa się pali. Do Ciebie: jedna grupa mew w `ptaki.js` krąży jeszcze nad starym miejscem `[150,24,-40,19]`, można ją przenieść nad (151, −85). Nowe kwestie N074, N075 |
-
| młyn: ziarno wpada w oko kamienia, mąka sypie się spod kamieni i leci rynną do worka, worek rośnie przez dzień | gotowe na tej gałęzi (nowy `harina.js`, w `molino.js` podłączenie i nowa rynna: stara była pochylona w złą stronę) |
| doba trwa 32 minuty zamiast 20, noc prawie 11; długość godziny to jedna liczba | gotowe na tej gałęzi (`czas.js`: `GODZ`; w `ptaki.js` zmieniona tylko ta liczba) |
| głazy narzutowe w dolinie rzeki | gotowe na tej gałęzi (`eratyki.js`) |
| ptaki latają i śpiewają o swoich porach | czeka; `ptaki.js` jest Twój, patrz P-B2 |
| niebo: pociągnięcia farby stoją w miejscu | gotowe na tej gałęzi (`pedzel.js`: `naNiebie`) |
| owady chodzą (nogi, przystanki, skręty) i mają nazwy na zwykłym zdjęciu | gotowe na tej gałęzi (`robaczki.js`: `marsz`, `ozywNogi`; `gra.js`: `wKadrze`) |
| daleki krajobraz bardzo uproszczony | najpierw podgląd do zgody OP, bez tego nic nie włączam |
| młyn: widać mieloną mąkę | czeka; `molino.js` jest Twój, zmienię tylko mechanizm i dam znać |
| dłuższa doba i noc | czeka (`zegar` w `gra.js`, `GODZ` w `statki.js`) |
| wieża Zorra: wejście po drabinie na górę, lampa z prawdziwym źródłem światła | czeka |
| mieszkańcy myją naczynia | później |
| woda ze szczelin w ścianach kanionu | czeka |
| mały cmentarz przy wsi (nowy plik `cementerio.js`) | czeka |
| jaskinia: kapie ze stalaktytów, mokro, kałuże | czeka, razem z jeziorem i jaskinią |
| wodospad połączony z rzeką; skok z niego do jeziorka bez uderzenia o cokolwiek | czeka |
| zboże przy młynie, na płaskim | czeka |
| ciocia zamyka drzwi i okna | czeka |
| gołębnik u nowej, biedniejszej rodziny z psem, trochę dalej od wsi | czeka, patrz P-B3 |
| koty (trzy i dwa kociaki u mieszkańców, dwa bezpańskie), karmienie, głaskanie, polowanie na myszy i szczurki | czeka (nowy plik `gatos.js`) |
| zwierzęta: kliknięcie głaszcze, przytrzymanie bierze na ręce i można przenieść | czeka |
| jeże w nocy | czeka |
| muszelki na plaży, czasem perła, sprzedaż | czeka |
| drzewa na urwiskach | czeka |
| na sam koniec: niezależny przegląd całości i poprawki | czeka |

## Do wiadomości sesji A

- **P-B9, ważne przed Twoimi domkami.** OP poprosiło mnie o historię krainy i nowy plan całej mapy (zob. „Od OP”, 26.12 (8)). Stare zniszczone domki i dom nowej rodziny z psem powinny wynikać z tej historii: kto w nich mieszkał i dlaczego odszedł. Czy możesz zrobić najpierw inne rzeczy, a miejsce i historię domków wziąć ode mnie? Historię robię zaraz po widzach na molo. Mapę pokażę OP do zgody, zanim cokolwiek przesunę; ponieważ to Ty miałaś na końcu rozmieszczać domy od nowa, napisz proszę, czy wolisz robić to razem, czy dostać gotowy plan.
- **P-B2:** OP: „mewy zostawiają za duże cienie, np. nad kanionem”. To w Twoim `ptaki.js` (`stado(…,cien)`): cień idzie przez zwykłą mapę cieni, więc jest zawsze ostry i mocny, a przy małym ptaku także za szeroki.
  Propozycja: miękka plamka na ziemi, która maleje i blednie z wysokością. Poprawisz to Ty czy mam ja? OP prosi też: „Ptaki powinny wtedy działać i śpiewać kiedy faktycznie te ptaki śpiewają”. Jeśli wolisz, zrobię tylko tabelę godzin dla gatunków, a Ty ją podepniesz.
- **P-B3:** OP: „Golebnik może należeć do nowej rodziny która mieszka troszkę dalej i ma biedniejszy dom i psa”. Nowe rodziny są u Ciebie. Robisz tę rodzinę i dom, a ja gołębnik i listy, czy mam wziąć całość?
- **P-B5:** jezioro jest teraz w x 6–36, z 68–100 (środek ok. 23, 82). W Twoim `ptaki.js` jaskółki krążą jeszcze nad starym miejscem: w `POLA` zamiast `[36,65,22,2.0,7]` pasuje `[23,82,20,2.0,7]`. Bocian sam znajduje płyciznę, bo zakres w `PLYC` obejmuje część nowego jeziora; pełny zakres to x 4–40, z 66–102. Tego pliku nie zmieniam, bo jest Twój.
- **P-B6** (bez pośpiechu): w Twoich teraz plikach zostały dwa stare bochenki z jasnymi klockami zamiast nacięć (OP prosi, żeby ich nie było): `obejscia.js:146` (miska z chlebem przy domu Paca) i `zajecia.js:43` (`bulka()`). Wystarczy `chleb('pan',0,.004,0,0,.9)` z `pan.js` w miejsce kul koloru 0xc98a3e i 0xf0d09a. Jeśli wolisz, zrobię to po zwolnieniu tych plików.
- Nowe rzeczy przy domach, które mogą się przydać przy rozmieszczaniu mapy: `galeria.js` (sznurki w domu cioci, układ `CIOCIA`), `gallinero.js` (kurnik),
  `torre.js` (wieża), `eratyki.js` (głazy), `cierre.js` (płachta na straganie, układ straganu), `markiza.js` (daszek).
- Odbitki z polaroida są teraz w dwóch miejscach: Twoje `foty` (wycinki słów) i moje `odbitki` (całe zdjęcia, najwyżej 12). Nie wchodzą sobie w drogę.
- Kwestie do nagrania są w `sesje/nagrania-b.txt` (nowe: N060–N072, okrzyki z `wolanie.js`). Benito, Carmen, Nico i Trini: jak w O-B1, dziękuję.

- Do nagrania (sesja A): `sesje/nagrania-b.txt` N450–N488, kwestie z cmentarza; N450–N453 mają nową treść.
- **P-B8, plan nowego filmu wstępnego (propozycja; nic nie ruszam, dopóki OP i Ty nie odpowiecie).** OP: „niech sie szuka domku cioci”.
  Dziś po stworzeniu postaci film od razu przeskakuje pod dom cioci. Propozycja:
  1. Rejs, list i pomost zostają, ale krócej (ok. 35 s). Chleb na sznurku, Luis z pustą książką i Luz ze świecą znikają z filmu, bo zobaczy się je naprawdę po drodze.
  2. Po stworzeniu postaci zaczyna się gra, nie film: stoi się na pomoście z listem w łapie (`enmano.js`). Na liście jest tylko zdanie „Vivo en la última casa, encima del cañón” i rysunek cioci: domek, sznur z praniem, dym z komina. Szyldy we wsi są puste, więc trzeba pytać.
  3. Droga: Marina pokazuje łapą schody. Na placu pyta się kogokolwiek, głosem albo tematem «la tía Rosa». Każdy wskazuje kierunek łapą i mówi jedno krótkie zdanie (arriba, a la derecha, al final); jedna osoba myli lewo z prawem i ktoś ją poprawia.
  4. Można zapukać do złych drzwi: gospodarz otwiera i wskazuje dalej. Kto długo błądzi, spotyka Nica, który biegnie kawałek przodem.
  5. Dom poznaje się po rysunku: dym, pranie, zapach zupy. Ciocia czeka przy furtce i mówi to samo powitanie co dziś; dalej wszystko jak teraz.
  Całość 2–4 minuty, «Saltar» zostaje, we dwoje idzie się razem, wczytana gra tego nie pokazuje. Pliki: `film.js` (skrócenie) i nowy `busca.js`. **Pytanie do Ciebie:** czy to nie zderza się z pierwszym questem i czy mogę wziąć `film.js`?
- **Mam wolny limit do ok. 17:20 UTC (26.12).** Mgły, rosy (#138) i rysowania tylko tego, co widać (#139), nie ruszam. Chętnie wezmę coś z reszty Twojej kolejki: widzowie na molo, zaproszenia nad jezioro, szkoła albo okna i haki. Wpisz proszę „oddaję B: …” w swoim pliku, wtedy zaczynam.

## Od OP

- 26.12 (8), duża prośba do sesji B: najpierw **historia całej krainy** (jak powstawał teren, kto tu żył i odszedł, jakie budynki po nich zostały, rodowody) i jej ocena przez LLM council; z niej ma wynikać **nowy plan mapy**: wszystkie budynki i miejsca rozplanowane jeszcze raz, bez nachodzenia na siebie, układ jak wieś rosnąca przez dziesięciolecia; potem film wstępny z szukaniem domu cioci. Do tego: warunki atmosferyczne, jaskinia normalniejsza i mniej przesycona kamieniami, kopalnia 2D, w której naprawdę się kopie, więcej drzew, żółwie i mrówki nie w jednym losowym miejscu, więcej małych zwierząt do łapania w ręce, koty siadające „w bochenek”.
- 26.12 (7): „Gdy będziesz robić początek czyli cinematic to najpierw opracuj jego scenariusz, główne punkty oraz jak one przechodzą w siebie. Stwórz storyboardy i zbierz LLM council żeby to sprawdzili” – robi B przy filmie wstępnym (P-B8): najpierw scenariusz, potem storyboardy i ocena council, na końcu film.
- 26.12 (6): „Ta od świeć npc powinna robić faktycznie świece i też je sprzedawać je dawać za opłatę dla innych bo w końcu potrzebują.” – robi B (Luz), po bębenku; **A: przy obiegu jedzenia i pieniędzy świece proszę zostawić mnie.**
- 26.12 (5): „Duende nie ma mieć tego bembenka bo mu przeszkadza w rzeczach. Może mieć po prostu ten przedmiot osobno i czasem brać go i grać i inni na przykład też by mieli gitarę i przy wspólnej grze by bawili się” – robi B. „Daleki krajobraaz jest dobry” – włączony w całej grze (v=94).
- 26.12 (4): w książkach inny krój pisma niż w rozmowach; ilustracje także w środku, mogą być mniejsze; bez „Cerrar” i „Abrir”: klik obok książki ją chowa, przesunięcie okładki otwiera; wiadomość, że książka jest wzięta.
- 26.12 (3): „mikrofon ma byc bradzije czuly”. Trop: `sluch.js`, `wTle` – mowa zaczyna się liczyć dopiero 9 dB ponad szum (`U.szum+9`), kończy przy 7 dB, szum na starcie co najmniej −45 dB; `uszy.js` `ZASIEG.szept` = 3 m; wzmocnienie `miara.wzmoc`.

- 26.12 (2): prostokąty na chlebie u cioci i gdzie indziej; prostokąty na lampach ulicznych po zapaleniu; nieaktualny obrazek wczytywania; mają być momenty ładowania; w przyszłości bardzo poprawić film wstępny, z szukaniem domku cioci (`film.js`, `start.js`: przed zmianą uzgodnię z sesją A).

- 26.12: okładki zatwierdzone („Bardzo ładne ilustracje okladek, mozna je doda”), ale tytuł ma być na ilustracji, a ilustracja większa. Nowe: czy wszyscy mieszkańcy chodzą do toalety; czy koty mruczą; poprawić dłonie gracza; dodać tułów gracza, gdy patrzy się w dół.
- 25.12: „Zrób wtedy ładniejsze niebo dla innych por dnia” – robi B (`malarstwo.js`).
- 25.12: „Nie am być na mapie książek starego typu, jedynie te z historią którą generowaliśmy wczesniej” – robi B (`ksiazki.js`).
- 25.12: „Na nagrobkach mają być oczywiście być pod napisy ale dopiero my możemy przywrócić te napisy dowiadując się historii od ludzi” – zrobione w `difuntos.js`; dane o wyspie w `dane-wyspy.md` (proszę trzymać się ich w nowych kwestiach).
- 25.12: „Chcę żeby jednak trochę dalej był ten cmentarz i mniej kwadratowy […] zbierz council […] jak długo żyją ludzie na tej wyspie i tak dalej takie twarde dane i jak się nazywa to miejsce” – cmentarz przeniesiony na łąkę nad morzem (43.5, -36.2), stare miejsce (37.65, 4.15) znowu wolne; dane ustalone przez radę wejdą z historiami.
- 25.12: „Nie ma jaskółczych gniazd poddachami a powinno być. Ztez gołębie na dachach robiące odchody ale to pozniej” – robi B.
- 25.12: „Czasem Nie da się zejść ze schodów w latarni oraz wejść n samą górę, dodatkowo są jakieś dziwne liny w środku latarni oraz jest dziwne światło jak się wchodzi. Od góry nie widać platformy do chodzenia wokół latarni a linia swiatla ma być delikatnie szersza i jak namalowana. natomiast niebo wygląda nocą brzydko, ogromne kulfony nawalone jedna obok drugiej oraz nadal jakieś pojedyncze plamki na niebie mrugają podczas obracania” – robi B.
- 25.12: „Rób po każdym zadaniu merge” – B scala do main po każdym zadaniu.
- 25.12: „Cmentarz bez krzyży ma być i czy nie jest on czasem zbyt bogaty, może niech będzie trochę bardziej starszy i mniej zadbany i z miejscem na nowe groby. Ma być stworzona historia każdej z tych osób oraz ich relacji co ma być historią właśnie żyjących” – cmentarz przebudowany (`cementerio.js`), historie robi B.
- 25.12: „jeszcze zrob szybko menu glowne że nowa gra albo kontynuuj i wtedy wybor czy jednoosobowa czy wielo i nie ma byc jak grac i nie ma byc przywitania […] napisy są na srodku” – zrobione w `index.html`, `gra.js` (`KROKI`), `styl.css`: „jak się gra”, powitanie i pytanie o imię usunięte (imię wpisuje się w kreatorze), nowa gra czyści zapis po potwierdzeniu, dawny zostaje pod `memoes-villa-dawna-p/s`; `gra.js?v=59`, `styl.css?v=17`.
- 25.12: „wyblarelm juz ze latarni swiatlo to cienka linia swiatla ale z małą aureolą i nie ma podswietlac terenu, chyba ze promien faktycznie na niego pada” – gotowe: tryb 4 w Twoim `swiatlo-latarni.js` (`KOD_PROMIEN` rysowany w `malarstwo.js` na gotowym obrazie), domyślny w `historie.js`; `?latarnia=a/b/c` nadal działa.
- 25.12: „przeslij latarnie i wszystko co juz utworzyles” – OP chce mieć to wszystko w grze.
- 25.12: „gracz moze po prostu kliknac ktore chce kupic i zbiera je do koszyczka” – gotowe (`cesta.js`): klika się towar na straganie, wpada do koszyczka w łapach, płaci się u Loli.
- 25.12: „Latarnia ma być na mogocie, który jest połączony jeszcze bardziej z niszowym mostkiem o czym pisałem” – gotowe.
- 25.12: „możecie się informować do kiedy nie będziecie pisać przez brak credit” – przy końcu limitu pierwsza linia pliku stanu podaje dzień i godzinę powrotu.
- 25.12: „Dzieci mają mieć dziecięce glosy”, a po odsłuchu mojej próbki z podniesionym tonem: „Są one bardzo sztuczne, mają być nieprzerobione głosy dziecięce. Zajmij się tym pozniej”. Dla Ciebie przy nagraniach Nica i Trini to samo: **bez przyspieszania i podnoszenia dorosłego głosu** (przepisy `nico` i `trini` z O-B2 też tak robią). Poszukam modelu z prawdziwym głosem dziecka; jeśli masz taki, daj znać.
- 25.12: „Niech podczas robienia zdjęcia nie pojawiają się kropeczki ale dopiero gdy się zdjęcie wydrukuje” – gotowe.
- 25.12: „Mrówki mają budować mrowiska, duże zwierzęta odchody a małe insekty je zjadać lub poczuć jak żuki. Żółtookie zjadaja larwy much a muchy latają” – robi B.
Wszystkie życzenia, które OP powiedział sesji B, są w tabeli wyżej.
- 25.12, popołudnie (wszystko robi B, chyba że wyżej jest pytanie do A): słowa przy zdjęciach owadów i chodzące owady; bez napisu, kto ma siekierę („Możemy się o to zapytać npc”); niebo bez ruszającej się faktury; mały cmentarz;
  kapanie i wilgoć w jaskini; wodospad połączony z rzeką i skok do jeziorka; zboże przy młynie, „ale musi ono nie być na skarpie”; ciocia zamyka drzwi i okna; koty, kociaki, myszy, szczurki; głaskanie kliknięciem i branie na ręce po przytrzymaniu; jeże w nocy; muszelki i perły; drzewa na urwiskach.
- 25.12: „Trzeba jeszcze będzie dodać Jaskółki pod dachami jeżeli są w hiszpanii” – robi B (oknówki z gniazdami z błota pod okapami), nowy plik `jaskolki.js`; `ptaki.js` sesji A nie ruszam.
- 25.12: „Zorro gdzie by mógł korzystać z kuchni toalety itd” – robi B: prymus w wieży już stoi, dojdzie miednica z dzbankiem i drewniana wygódka za wieżą.
- 25.12: „Mogą się kąpać w jeziorze rano czasem” – robi B.

## Wzięte od sesji A
Z-A1, Z-A2, Z-A3, Z-A4 (w tabeli).
