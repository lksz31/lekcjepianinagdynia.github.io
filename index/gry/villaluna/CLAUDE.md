# Villaluna („Miasto bez słów”) – notatki dla osób i agentów pracujących nad grą

Gra 3D w przeglądarce do nauki hiszpańskiego: malowana wieś, widok z pierwszej osoby, mieszkańcy, z którymi rozmawia się
na głos po hiszpańsku. Adres: `/index/gry/villaluna/`. Strona jest publiczna (GitHub Pages), więc ten plik też.
Szczegóły zagadki i zakończenia **nie** są tu opisane: dostaniesz je od osoby prowadzącej projekt. Nie dopisuj ich do repozytorium.

Do osoby prowadzącej pisz po polsku, w formach neutralnych. Krótko mów, co robisz; mów wprost, czego nie sprawdzasz.

## Dwie sesje naraz
- Każda sesja ma **własną gałąź** (`claude/<temat>`) i **własne zadania** (tabela niżej). Nie wypychaj nic na cudzą gałąź.
- Przed pracą i przed prośbą o scalenie: `git fetch origin main && git merge origin/main`. Małe zmiany, częste scalanie.
- Nowe rzeczy pisz w **nowym pliku** (`statki.js`, `drwa.js` …), a w `gra.js` dodaj tylko import, utworzenie i wywołanie.
  `gra.js` ma bardzo długie wiersze, więc dwie osoby zmieniające ten sam wiersz zawsze mają konflikt.
- Przy wydaniu podnieś numer `gra.js?v=…` w `index.html`. Przy konflikcie weź większy numer i dodaj jeden.
- Czy wolno Ci scalać bez pytania, ustal z osobą prowadzącą. Zgoda dana jednej sesji nie przechodzi na drugą.
- Nagrania w `glosy/` robi tylko sesja A. Sesja B zostawia nowe kwestie bez nagrań i wypisuje je w opisie zmian.
- **Przekazywanie zadań.** Każda sesja prowadzi na własnej gałęzi plik ze stanem pracy: `sesje/sesja-a.md` albo `sesje/sesja-b.md`.
  Cudzy tylko się czyta: `git fetch`, potem `git show origin/<gałąź>:index/gry/villaluna/sesje/sesja-a.md`.
  - Osoba prowadząca rozmawia głównie z sesją A, więc to sesja A wpisuje u siebie zadania dla sesji B („Zadania dla sesji B”).
  - Zanim skończy się limit, sesja zapisuje i wypycha, co ma (także niedokończone), wpisuje w stanie „limit się kończy”, godzinę
    powrotu i zadania do przejęcia, i mówi o tym osobie prowadzącej.
  - Tak samo mówi osobie prowadzącej i wpisuje w stanie „zadania skończone, limit jest”, gdy skończy swoje, a może jeszcze pracować.
  - **Najpierw własne zadania.** Cudze bierze się dopiero po skończeniu swoich i tylko, jeśli limit na to pozwala. Także wtedy,
    gdy druga sesja ma limit, ale skończyły jej się zadania, można oddać jej część swoich.
  - **Zanim sesja zacznie nowe zadanie** (także takie, które osoba prowadząca podała dopiero co), wpisuje je u siebie w części „Teraz w robocie”
    razem z plikami, które będzie zmieniać, i od razu wypycha sam ten wpis. Druga sesja czyta go przed wyborem swojego zadania i tych plików nie rusza.
  - Kto bierze zadanie, najpierw wpisuje je u siebie jako wzięte i wypycha, dopiero potem zaczyna. Po powrocie druga sesja sprawdza
    tę listę, żeby nikt nie robił tego samego dwa razy.
  - Nowych zadań szuka się po skończeniu swoich, nie co jakiś czas. Pliki są publiczne: nic o fabule.

| Sesja A (dotychczasowa) | Sesja B (nowa) |
|---|---|
| rozmowy bez gotowych odpowiedzi, dymki z tematami | statki przypływają z ładunkiem, towar jedzie wozem do wsi |
| rzeka z łachami, łóżka u cioci, rodzina z młyna | drzewo: ścięcie, pocięcie na kawałki, załadunek na wóz, przywóz |
| głosy wszystkich postaci, szept | wejście do latarni i na jej górę (najpierw propozycja, czy pasuje do fabuły) |
| questy (także te z podglądaniem) | wyrażenia z kilku słów: tłumaczenie całości i każdego słowa osobno |
| film na początku i menu główne (na sam koniec) | więcej słów na zdjęciach; sny z powtórką słów |

Kto kończy swoje, pyta osobę prowadzącą, co dalej. Ilustracje do książek są wstrzymane.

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
  `wykonaj(kto, co, d)` u gospodarza → `rozglos()`. Godzina gry trwa 50 s (`S.h`, `S.dz`).
- `gra.js` spina wszystko. `silnik.js`: teren, woda, materiały. `swiat.js`: wieś. `rzeka.js`, `lachy.js`, `krasowe.js`: rzeka i skały.
  `zycie.js`, `zajecia.js`, `chodzenie.js`: rytm dnia i chodzenie. `goscina.js`, `izby.js`: domy. `familia.js`, `krewni.js`,
  `drzewo.js`: rodziny. `molino.js`: młyn i wożenie mąki. `woz.js`, `korba.js`, `klif.js`, `port.js`: wóz, dźwig, port. `ladunek.js`: rzeczy do noszenia i wożenia; `statki.js`: rejsy z towarem;
  `drwa.js`: ścięte drzewa, kłody, kozły do piłowania. `studnia.js`: studnia, z której wyciąga się wodę.
  `glosy-kur.js`: prawdziwe głosy kur i koguta z `dzwieki/kury.mp3` (jedyny wyjątek od dźwięków robionych w kodzie, na życzenie
  osoby prowadzącej; źródła i licencje w `dzwieki/LICENCJA.md`). `menu-dzwiek.js`: dźwięk ekranu startowego.
  `glos-zywy.js`, `mowa/`: głos na żywo dla zdań bez nagrania, ten sam model co w `glosy/` (w `glos-zywy.js` jest przepis na głos
  każdej postaci). Model pobiera się z jsDelivr i jest sprawdzany sumą kontrolną. `rozplyw.js`: napisy rozpływają się przy znikaniu. `pedzel.js`: pociągnięcia pędzla leżą na ścianach, ziemi i dachach (nie na siatce ekranu), więc w marszu domy nie falują; niebo maluje po staremu `malarstwo.js`; `malarz.swiat=0` wraca do dawnego sposobu. Głębię czytać zawsze w środku piksela, inaczej na ścianach wychodzą smugi. `markiza.js`: płócienny daszek straganu. `dymek-slowa.js`: tłumaczenie klikniętego słowa na tablicy, znika po ruszeniu się. Tablice są dwie (`TABLICE` w `obejscia.js`, strony 0–3 w `tablon.js`); kto i kiedy ściera, liczy gospodarz (`S.tablon.noc`). `gallinero.js`: drewniany kurnik Pedra z klatką z listew. `galeria.js`: własne zdjęcia u cioci na sznurkach z klamerkami (odbitki każda osoba ma u siebie, to, co wisi, trzyma gospodarz w osobnym kluczu `galeria`, poza `S`). `cierre.js`: płachta na stragan (`S.puesto.c`; plan Loli wieczorem i rano). `torre.js`: dół dzwonnicy z izbą Zorra (rytm dnia w `goscina.js`: `RYTM.ladron`). `eratyki.js`: głazy narzutowe w dolinie rzeki (własna losowość, stawiane po roślinach). `proba-domek.js`: spacer próbny wokół jednego domu (nie jest częścią gry). `wyrazenia.js`: wyrażenia z kilku słów
  (nowe dopisuj tam, jeden wiersz na wyrażenie).
  `papier.js`: kartki rysowane na płótnie. `dymki.js`, `tematy.js`: tematy przy głowie. `rozumie.js`, `pytania.js`, `sluch.js`: rozumienie i słuch.
- Rozmowa: `mow(kto, es, pl, [{es, pl, f}], opcje)`. **Każde nowe zdanie do powiedzenia dostaje wiersz w `tematy.js`**
  (zdanie | temat | znaczenie | słowa pokrewne). Zdanie bez tematu to zdanie od czapy i nie ma dymka.
- Nowe słowa: tłumaczenie razem z miejscem użycia, pochodzenie w `slownik-origen.js`.
- Współrzędne: plac około (0, 0), ciocia Rosa (-50, 16), pomost x=73 i z od -62 do -85, latarnia (152, -34), młyn (140, 66),
  most z=34, dźwig i schody przy klifie nad portem.

## Sprawdzanie
- Uruchom w folderze repozytorium `python3 -m http.server 8124` i otwórz `/index/gry/villaluna/`.
- W Playwright ustaw przed startem `RECZNIE=1`, `BEZ_FILMU=1`, a potem steruj przez `window.VILLA`: `krok(n, dt)` liczy czas,
  `rysuj()` maluje klatkę, `S()`, `P`, `ja`, `npc`, `zagadaj(id)`, `dymki.stan()`.
- Każdą zmianę obejrzyj na zrzucie ekranu: komputer **i** telefon (Pixel 7, pionowo), a wspólne rzeczy na dwóch stronach naraz.
- Brak prawdziwych telefonów i odsłuchu nagrań zawsze zgłaszaj jako niesprawdzone.
