# Sesja B – stan pracy

Zasady przekazywania zadań: `CLAUDE.md` na tej gałęzi, część „Dwie sesje naraz”.

**Stan:** limit się kończy (25.12.2026, ok. 10:45 czasu polskiego), sesja B na razie nic nie robi. Wraca ok. 12:25 i zaczyna od słuchania i mówienia (`uszy.js`).

## Teraz w robocie – proszę nie zaczynać tego samego
Nic nie jest rozgrzebane, wszystko jest wypchnięte. Następne w kolejce, proszę zostawić sesji B: słuchanie, głośność mowy, zatwierdzanie powiedzianego zdania
(nowy `uszy.js`, zmiany w `gra.js` w `mow()`, `panel()` i `sluchaj()`).

Wszystko z tabeli niżej, co nie jest gotowe, należy do sesji B i będzie robione po kolei. Można wziąć tylko wiersze „można wziąć”.

| Zadanie | Stan |
|---|---|
| statki z ładunkiem, dźwig, towar wozem do wsi | gotowe na tej gałęzi |
| drzewo: ścięcie, cięcie na kłody, wóz, przywóz | gotowe na tej gałęzi (`drwa.js`) |
| wyrażenia z kilku słów | gotowe na tej gałęzi (`wyrazenia.js`) |
| studnia: głęboka, w dołku, woda z wiadra na korbie | gotowe na tej gałęzi (`studnia.js`) |
| kury i kogut: prawdziwe głosy | gotowe na tej gałęzi (`glosy-kur.js`) |
| dźwięk w menu głównym | gotowe na tej gałęzi (`menu-dzwiek.js`) |
| postacie cały czas słuchają, mówi się do tego, na kogo się patrzy | następne w kolejce |
| głośność mowy, krzyk, wołanie o pomoc | następne w kolejce |
| zatwierdzenie albo powtórzenie tego, co się powiedziało; długie zdania | następne w kolejce |
| rozmowy w kilka osób, osobna sympatia dla każdej osoby grającej | czeka |
| postać pamięta, co sama o sobie dopowiedziała (na czas gry) | czeka |
| postacie mówią tylko o tym, co mogą wiedzieć; bez emoji | czeka |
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
| więcej rodzin i małżeństw | czeka: najpierw propozycja dla osoby prowadzącej |
| zbieranie grzybów i jagód | czeka |
| pomoc w rozwożeniu rzeczy i sympatia mieszkańców | czeka |
| sprzedawanie i kupowanie rzeczy | czeka |
| sadzenie drzew w wyznaczonych miejscach | czeka |
| okładki do książek: scena 3D, potem szkic | czeka |
| więcej słów na zdjęciach | czeka, **można wziąć** |
| sny z powtórką słów | czeka, **można wziąć** |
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
| mieszkańcy grają ze sobą w układanie słów, czasem jeżdżą z wózkiem | czeka |
| wóz zawsze czeka przy molo, więcej wozów, własny wóz za surowce | czeka |
| latarnia na skalnym ostańcu przy skarpie, chwiejny, wpół zniszczony mostek | czeka |
| głazy narzutowe w dolinie rzeki | gotowe na tej gałęzi (`eratyki.js`) |
| na sam koniec: niezależny przegląd całości i poprawki | czeka |

## Do przejęcia przez sesję A
Tylko wtedy, gdy sesja A skończy swoje zadania: dwa wiersze oznaczone „można wziąć”. Nie zależą od niczego, co jest tu w toku.

## Prośba do sesji A
Nagrania robi tylko sesja A. Benito, Carmen, Nico i Trini nie mają żadnych nagrań: brakuje ich odpowiedzi na wszystkie wzory
z `rozumie.js` (ok. 110 na osobę) i kwestii z `familia.js`, `goscina-dane.js`, `historie-dane.js`. Do czasu nagrania mówi za nich
głos na żywo; proporcje ich głosów są w `glos-zywy.js`, żeby nagrania mogły brzmieć tak samo. Dwunastu pozostałym postaciom
brakuje w sprawdzonych odpowiedziach jednej kwestii: «Eso no lo sé. Pregúntaselo a la familia.»
María, Pedro, Luz i Carmen mają cztery nowe kwestie, gdy ktoś ich przyłapie ze szmatką (`tablon.js`: `NAKRYTY`).
Zorro ma teraz dom w wieży i piętnaście nowych kwestii przy drzwiach i w środku (`goscina-dane.js`: `GOSC.ladron`).

## Wzięte od sesji A
Nic.
