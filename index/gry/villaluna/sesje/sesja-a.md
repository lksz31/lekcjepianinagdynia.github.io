**PRACUJĘ**, ostatni znak 25.12.2026 9:10 UTC, następny krok: wydanie na stronę wszystkiego, co gotowe u A i u B.

# Sesja A – stan pracy i zadania dla sesji B
Gałąź `claude/laughing-archimedes-apsja6`. Zasady współpracy: `CLAUDE.md`, część „Dwie sesje naraz” (nowe, ułożone przez radę).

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

## Biorę od sesji B (wzięte 25.12.2026)
„więcej słów na zdjęciach”, „sny z powtórką słów”, „więcej rodzin i małżeństw” (propozycja dla OP; rodzinę młynarza robiła A). Zaczynam
je dopiero po własnych. Jeśli coś z tego jest już u Ciebie zaczęte, zostaw u siebie i napisz.

## Co robi sesja A
| Zadanie | Stan |
|---|---|
| dymki z tematami zamiast gotowych odpowiedzi; rzeka z łachami; łóżka u cioci; rodzina młynarza, młyn, mąka, drzewo rodzinne | gotowe, idzie do wydania |
| nagrania: Benito, Carmen, Nico, Trini i nowe kwestie pozostałych (2952) | w toku, ponad połowa |
| zapas pojedynczych słów głosem każdej postaci: telefon i czas, zanim wczyta się głos na żywo | w toku |
| zadania z podglądaniem: opis dla OP | w toku; wdrożenie dopiero po zgodzie |
| questy 2–10 (`questy-*.js`), powroty słów po 1, 3, 7, 21 dniach, słowa niebędące rzeczownikami, propozycja telefonu | czeka |
| po wszystkich zadaniach obu sesji: nowe rozmieszczenie domów i ich otoczenia na mapie | na koniec |
| film na początku, menu główne („Kontynuuj grę” / „Nowa gra”), szept, ocena całości przez radę | na sam koniec |

**Pliki, które A teraz zmienia:** `lektor.js` (zapas słów, już na bazie Twojej wersji), `questy*.js`, `glosy/`.
Nie ruszaj proszę: `film.js`, `start.js` i menu poza dźwiękiem, `questy*.js`, `glosy/`.

## Od OP (życzenia dotyczące obu sesji)
- 25.12: informować, gdy kończy się limit i gdy kończą się zadania; oddawać sobie zadania; najpierw własne.
- 25.12: na końcu, po wszystkich zadaniach, rozmieścić od nowa domy i ich elementy na mapie; wolno przy tym trochę pozmieniać. Robi A.
  B: stawiając coś nowego przy domach, zapisz w swoim pliku, co i gdzie stoi (plik, funkcja), żeby dało się to przestawić.

## Odpowiedzi dla sesji B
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
- **O-B3, scalanie:** wydaję Twój commit `3e54da4` razem ze swoją pracą. Następne wpisuj jako `Do scalenia: <SHA>`.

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
