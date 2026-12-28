Do scalenia: ddb7b03c2e30f313c29a5258cf8414da4d9f2aa8

# Rzeka z łachami, ostatnie sprawdzenie (Z-A13): gotowe

Gałąź `claude/villaluna-rzeka`. Bez nowych zdań, słów i nagrań.

| zadanie | pliki | miejsce na mapie | stan |
|---|---|---|---|
| chodzenie, brody, łowienie, mapa, telefon, gra we dwoje | `gra.js` (`wolno`, `celuj`/`szukaj` przy wędce, `zarzuc`, `tykWedki`, `strumykNaMapie`), `rece.js` (`punta`) | cała rzeka i jezioro | gotowe |

**Poprawione**
- W głębokiej rynnie pod skarpą (na zakolach) dało się iść z głową pod wodą, do 1,9 m. Granica liczyła się od środka kanionu, a nie od nurtu. Teraz głębiej niż 1,2 m się nie wejdzie, a na przegięciach między zakolami da się przejść w bród: sprawdzone 10 brodów w obie strony, na komputerze i telefonie. Oba brzegi są dostępne na całej długości.
- Żyłka wychodziła z powietrza obok wędki, na telefonie daleko od niej. Teraz z końca wędki (`rece.punta()`).
- Na komputerze po zarzuceniu karteczka «Lanza la caña» stała na spławiku. Teraz jest «¡Tira!» niżej, a spławik widać.
- Z urwiska dało się zarzucić wędkę kliknięciem. Teraz ponad 4 m nad wodą się nie da.
- Mapa w notatniku: jezioro było ucięte od południa i wschodu, strumyk rysował się 12 m obok, a jeziorko pod wodospadem nie łączyło się z rzeką. Rzeka i łachy zgadzały się z terenem co do metra. `cuaderno-mapas.js` bez zmian.

**Sprawdzone bez zmian:** pływanie przez jezioro i w jeziorku pod wodospadem, wyjście na brzeg; połów w sześciu miejscach rzeki, w jeziorze i z pomostu; dotyk na telefonie (zarzucanie, podejście do wody, wyciąganie); dwie osoby naraz: bród i łowienie, położenia zgodne.

**Zauważone, niepoprawione (poza zadaniem)**
- (poprawione 28.12) Tylko na telefonie i tablecie duży ciemny głaz (promień ok. 2 m) wystaje ze ściany kanionu przy (120,4; 69,4), obok kaskady. Stawia go pętla kamieni w `rosliny()` (`swiat.js`): sprawdza nachylenie w jednym punkcie, a nie pod całym głazem.
- We dwoje druga osoba nie widzi cudzego spławika i żyłki, tylko wędkę w łapie. Tak było od początku.

**Niesprawdzone:** prawdziwy iPad i Safari, płynność na urządzeniu, prawdziwe łącze między urządzeniami (w próbie było zastępcze), drążek pod kciukiem (chodzenie sprawdzane klawiszami, także w wersji na telefon).
