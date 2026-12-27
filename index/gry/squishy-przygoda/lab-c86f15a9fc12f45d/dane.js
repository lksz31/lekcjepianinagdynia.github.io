/* Squishy Przygoda — dane: postacie, rozmowy, rozdziały i zadanka.
   Zadania „paski” to te same 30 zadań co w kartach PDF ze squishy. */
'use strict';

const SQ_ORDER = 'CDEFGAH';

/* Postacie główne: każde zwierzątko mieszka na jednym białym klawiszu. */
const SQ_CHARS = {
  C: { name: 'Czesio', kind: 'chomik', color: '#4caf50', pitch: 1.45,
       home: 'tuż przed dwoma czarnymi klawiszami',
       lines: ['Cześć! Jestem Czesio i mieszkam na klawiszu C.',
               'C jak Czesio! Łatwo zapamiętać, prawda?',
               'Szukaj mnie tuż przed dwoma czarnymi klawiszami.',
               'Lubię pestki słonecznika… i dźwięk C!',
               'Jak mnie naciśniesz, robię się płaski jak naleśnik. Hi, hi!'] },
  D: { name: 'Dino', kind: 'dinozaur', color: '#ec4899', pitch: 0.9,
       home: 'pomiędzy dwoma czarnymi klawiszami',
       lines: ['Rrrr! Jestem Dino z klawisza D.',
               'Siedzę pomiędzy dwoma czarnymi klawiszami — jak w hamaku!',
               'D jak Dino! Rrrr… to był mój najgroźniejszy ryk.',
               'Dinozaury też lubią muzykę. Zwłaszcza dźwięk D!'] },
  E: { name: 'Ela', kind: 'słonica', color: '#64748b', pitch: 1.15,
       home: 'zaraz za dwoma czarnymi klawiszami',
       lines: ['Tuuu! Jestem Ela i trąbię na klawiszu E.',
               'Mieszkam zaraz za dwoma czarnymi klawiszami.',
               'Słonie mają świetną pamięć. Ty też zapamiętasz, gdzie jest E!',
               'E jak Ela! Machnę ci uszkiem na powitanie.'] },
  F: { name: 'Fela', kind: 'kaczuszka', color: '#eab308', pitch: 1.6,
       home: 'tuż przed trzema czarnymi klawiszami',
       lines: ['Kwa, kwa! Jestem Fela z klawisza F.',
               'Stoję tuż przed trzema czarnymi klawiszami.',
               'F jak Fela! Kwa!',
               'Uwielbiam pływać w stawie i śpiewać na F.'] },
  G: { name: 'Gucio', kind: 'panda', color: '#1f2937', pitch: 0.8,
       home: 'między pierwszym a drugim z trzech czarnych klawiszy',
       lines: ['Mniam, bambus! Jestem Gucio z klawisza G.',
               'G jak Gucio! Jestem trochę śpiący… ziew.',
               'Szukaj mnie między pierwszym a drugim z trzech czarnych klawiszy.',
               'Pandy grają powoli i spokojnie. Ale dla ciebie się pospieszę!'] },
  A: { name: 'Adaś', kind: 'aligator', color: '#3b82f6', pitch: 0.95,
       home: 'między drugim a trzecim z trzech czarnych klawiszy',
       lines: ['Cześć! Jestem Adaś z klawisza A. Mam dużo zębów, ale tylko się uśmiecham!',
               'A jak Adaś!',
               'Mieszkam między drugim a trzecim z trzech czarnych klawiszy.',
               'Kłap, kłap! To mój rytm.'] },
  H: { name: 'Hania', kind: 'króliczek', color: '#c084fc', pitch: 1.55,
       home: 'zaraz za trzema czarnymi klawiszami',
       lines: ['Hop, hop! Jestem Hania z klawisza H.',
               'H jak Hania! Skaczę najwyżej ze wszystkich.',
               'Mieszkam zaraz za trzema czarnymi klawiszami — a potem znowu jest Czesio!',
               'Marchewka i muzyka — to lubię najbardziej!'] },
};

/* Przyjaciele bonusowi — odblokowują się za zebrane gwiazdki. */
const SQ_BONUS = [
  { voice: 'G', key: 'tymek',  name: 'Tymek',  kind: 'tygrysek',   stars: 6,  pitch: 1.0,
    lines: ['Grrr… tylko żartuję! Jestem Tymek i kibicuję ci z całych sił!', 'Tygryski lubią szybkie melodie!', 'Pokaż mi, jak grasz — ja zamruczę do rytmu.'] },
  { voice: 'E', key: 'jurek',  name: 'Jurek',  kind: 'jeżyk',      stars: 18, pitch: 1.3,
    lines: ['Jestem Jurek. Mam kolce, ale jestem bardzo miły!', 'Jeżyki chodzą tup-tup-tup — zupełnie jak marsz zabawek.', 'Brawo, że ćwiczysz codziennie!'] },
  { voice: 'D', key: 'bablo',  name: 'Bąbel',  kind: 'foczka',     stars: 36, pitch: 1.2,
    lines: ['Bul, bul! Jestem Bąbel, mała foczka. Macham płetwą do rytmu!', 'Foczki klaszczą płetwami — klap, klap, brawo!', 'Bul! To był dźwięk bąbelka.'] },
  { voice: 'C', key: 'smyk',   name: 'Smyk',   kind: 'stegozaurek', stars: 70, pitch: 0.85,
    lines: ['Jestem Smyk, mały stegozaurek! Mam płytki na grzbiecie jak klawisze!', 'Tup, tup — dinozaurowa melodia!', 'Mistrz Squishy w akcji — jestem z ciebie dumny!'] },
];

const SQ_HIT_LINES = ['Juhu!', 'Hop!', 'Wiiii!', 'Udało się!', 'Brawo!', 'Super!', 'Hura!', 'Dziękuję!'];
const SQ_WRONG_LINES = ['Ojej, to nie ja!', 'Hmm, poszukaj mnie!', 'Spróbuj jeszcze raz!'];
const SQ_MISS_LINES = ['Bum! Za późno…', 'Ups! Złap mnie następnym razem!', 'Oj, przeleciałem!'];

/* Opowieść: wstęp i odblokowania. [postać, tekst] */
const SQ_STORY = {
  // Wstęp: coś zgrzyta w głębi góry — dopiero w finale okaże się, że to sama góra niespokojnie śpi
  intro: [
    ['C', 'Cześć! Jestem Czesio, chomik z klawisza C.', 'gora/sceny/wstep-czesio.webp'],
    ['D', 'A ja jestem Dino, z klawisza D. Ciii… słyszysz to zgrzytanie?', 'gora/sceny/wstep-zgrzyt.webp'],
    ['E', 'Jestem Ela, z klawisza E. Coś zgrzyta w głębi tej wielkiej góry… Nikt nie wie, co to jest.', 'gora/sceny/wstep-zgrzyt.webp'],
    ['C', 'Strumyk wysechł, łąka zrobiła się szara, a nasi przyjaciele rozbiegli się po górze. Dlaczego? Tego nie wie nikt!', 'gora/sceny/wstep-dolina.webp'],
    ['D', 'Suche koryto strumyka prowadzi w górę. Pójdźmy jego śladem — może na górze znajdziemy odpowiedź.'],
    ['E', 'Kiedy gramy piękną muzykę, zgrzytanie cichnie, a trawa się zieleni. Graj zadanka!', 'gora/sceny/wstep-muzyka.webp'],
    ['C', 'Za każde zadanko dostaniesz gwiazdki. Do dzieła!', 'gora/sceny/wstep-wyprawa.webp'],
  ],
  // Po każdym ukończonym rozdziale (scenka na mapie). Przyczyna suszy to tajemnica aż do końca 3. rozdziału:
  // dopiero tam wszyscy docierają do koryta zatkanego głazami — i zaczynają śpiewać, żeby je rozbić.
  chapter: [
    [['C', 'Słyszysz? Zgrzytanie trochę ucichło! Polanka znów jest zielona, a dzwonki podnoszą główki.', 'gora/sceny/rozdzial-1.webp'],
     ['E', 'Ale strumyk wciąż jest suchy… Jego koryto ciągnie się dalej w górę.'],
     ['D', 'Idziemy jego śladem, do Stawu!']],
    [['F', 'Kwa! Na tarasach znów robi się zielono, a echo w górach powtarza nasze melodie coraz ładniej…', 'gora/sceny/rozdzial-2.webp'],
     ['C', 'Staw jednak napełnił się tylko deszczówką. Suche koryto biegnie jeszcze wyżej — aż pod sam szczyt.'],
     ['G', 'A ziemia czasem drży, jakby góra przewracała się przez sen… Chodźmy do Lasu!', 'gora/sceny/droga-do-lasu.webp']],
    [['H', 'Hop! Las ożył, grzybki świecą… A tam, pod samym szczytem — patrzcie!', 'gora/sceny/rozdzial-3.webp'],
     ['C', 'To dlatego! Wielki zator z głazów zatkał koryto i źródło. Woda nie może spłynąć, a góra zgrzyta przez sen.', 'gora/sceny/zator-glazy.webp'],
     ['E', 'Zaśpiewajmy wszyscy razem! Dźwięki, które się lubią, rozbiją te głazy!', 'gora/sceny/spiewamy-razem.webp']],
  ],
  finale: [
    ['C', 'Udało się! Wszystkie nuty zagrały razem i Zator pękł na pół. Źródło znów tryska!', 'gora/sceny/zator-rozbity.webp'],
    ['H', 'Patrzcie… mgła się rozstępuje! Widać całą dolinę!', 'gora/sceny/final-mgla.webp'],
    ['G', 'To góra tak niespokojnie spała! Zgrzytała przez sen, bo zatkane źródło nie dawało jej spokoju.', 'gora/sceny/strumyk-wraca.webp'],
    ['E', 'Twoja muzyka ją uspokoiła — słyszysz? Góra już nie zgrzyta, tylko cichutko szumi strumykami.', 'gora/sceny/gora-spokojna.webp'],
    ['D', 'A echo, które uczyło się melodii… to góra nuciła razem z tobą!', 'gora/sceny/gora-spokojna.webp'],
    ['F', 'Znaleźliśmy wszystkich przyjaciół, a dolina znów jest kolorowa. Jesteś Mistrzem Squishy!', 'gora/sceny/mistrz.webp'],
    ['C', 'A prawdziwy szczyt… jest jeszcze wyżej, w chmurach. Ale to już następna przygoda!', 'tla/tlo-jeziorko.webp'],
  ],
  unlock: {
    F: [['F', 'Kwa, kwa! Hura, znalazłam się! Jestem Fela, kaczuszka z klawisza F.', 'gora/sceny/spotkanie-fela.webp'],
        ['F', 'Mieszkam tuż przed trzema czarnymi klawiszami. Teraz gramy w pięcioro!']],
    G: [['G', 'Ziew… Ojej, już ktoś przyszedł? Jestem Gucio, panda z klawisza G.', 'gora/sceny/spotkanie-gucio.webp'],
        ['G', 'Dołączam do gromadki! Na stawie czekają nowe zadanka.']],
    A: [['A', 'Kłap! Cześć! Jestem Adaś, aligator z klawisza A.', 'gora/sceny/spotkanie-adas.webp'],
        ['A', 'Nie bój się, ja tylko się uśmiecham!']],
    H: [['H', 'Hop, hop! A ja jestem Hania, króliczek z klawisza H.', 'gora/sceny/spotkanie-hania.webp'],
        ['H', 'Teraz jest nas siedmioro — cała gromadka! W lesie czekają ostatnie zadanka.']],
  },
  // Szepty na mapie, gdy góra wierci się przez sen (im dalej w przygodzie, tym spokojniej)
  rumble: ['Słyszysz? Coś zgrzyta w głębi góry…', 'Wiatr szepcze: ciii… ktoś tu śpi.', 'Ziemia lekko zadrżała!', 'Brrr… to zgrzytanie dochodzi ze środka góry.', 'Echo powtarza nasze melodie… coraz ładniej.'],
};

/* Zadanka „lot”: zwierzątka lecą w twoją stronę. */
const SQ_FLY_LEVELS = {
  1: { title: 'Lecące zwierzątka', icon: '🪽', count: 10, travel: 7.5, gap: 2.7, letters: true,  keyIcons: true,  keyLetters: true,
       desc: 'Zwierzątka lecą w twoją stronę! Naciśnij klawisz zwierzątka, a zeskoczy na bok. Na klawiszach są obrazki — to podpowiedź.' },
  2: { title: 'Bez literek!', icon: '🎯', count: 12, travel: 6.5, gap: 2.3, letters: false, keyIcons: false, keyLetters: true,
       desc: 'Teraz zwierzątka i klawisze nie mają obrazków-podpowiedzi. Pamiętasz, kto mieszka na którym klawiszu?' },
  3: { title: 'Wielki lot', icon: '🚀', count: 14, travel: 5.4, gap: 1.9, letters: false, keyIcons: false, keyLetters: false,
       desc: 'Klawisze nie mają już podpisów — jak na prawdziwym pianinie! Patrz na czarne klawisze. I lecimy szybciej!' },
};

/* Minigry rytmiczne: paletka to dodatkowy przystanek na mapie (nie blokuje drogi),
   ping-pong i skakanka są zawsze dostępne w „Treningu” — z nutami, które już odkryto. */
const SQ_GAMES = {
  pong:     { title: 'Ping-pong', icon: '🏓',
              desc: 'Gramy w ping-ponga! Zwierzątko odbija piłeczkę w twoją stronę — piłeczka ma jego kolor i literkę. <b>Naciśnij jego klawisz dokładnie wtedy, gdy piłeczka doleci do twojej paletki</b> (kiedy kółko się zamknie).' },
  skakanka: { title: 'Skakanka', icon: '🪢',
              desc: 'Skaczemy na skakance — na rekord! Naciśnij klawisz skaczącego zwierzątka <b>tuż przed tym, jak skakanka dotknie ziemi</b>. Skakanka kręci się coraz szybciej. Masz trzy szanse!' },
  paletka:  { title: 'Paletka', icon: '🏸',
              desc: 'Odbijaj piłeczkę paletką! Po drugiej stronie kręci się <b>kołowrotek ze zwierzątkami</b> i zatrzymuje się na tym, kto odbije piłeczkę. Gdy odbije Ela (E), ty też odbijasz klawiszem <b>E</b> — dokładnie wtedy, gdy piłeczka doleci do paletki. Graj w rytm melodii, inaczej piłeczka spadnie!' },
  linie:    { title: 'Podróż kolejką', icon: '🎼', names: ['', 'zwierzątka z literkami', 'zwierzątka bez literek', 'kolorowe nutki'],
              desc: 'Jedziemy kolejką! Liny są jak pięciolinia, a każde zwierzątko ma na niej swoje miejsce: <b>C</b> na dodanej linii pod spodem, <b>D</b> pod 1. linią, <b>E</b> na 1. linii, <b>F</b> między 1. a 2., <b>G</b> na 2. linii, <b>A</b> między 2. a 3., <b>H</b> na 3. linii. Wszędzie indziej drogę zagradzają sople i choinki. <b>Przerzuć krzesełko</b> z pasażerem na jego miejsce: przeciągnij je palcem lub myszką w górę albo w dół, stuknij nad nim lub pod nim albo użyj strzałek.',
              lv: ['', ' Na słupie wiszą tabliczki z literkami — podpowiedź, kto gdzie mieszka.', ' Teraz bez tabliczek i bez literek — pamiętasz, kto gdzie mieszka?', ' Zamiast zwierzątek jadą <b>kolorowe nutki</b>! Każda ma to samo miejsce co jej zwierzątko.'] },
  krzeselka: { title: 'Kolejka', icon: '🚡',
              desc: 'Wsiadamy do kolejki! <b>Przeciągnij</b> zwierzątka z klawiszy na krzesełka. Posłuchaj, co mówią — każde powie, gdzie chce siedzieć! Potem zwierzątka zechcą usiąść <b>od końca</b>. Na koniec pociągnij <b>wajchę</b> i jedziemy: liny są jak pięciolinia, a każdy pasażer musi przejechać przez <b>swoje miejsce</b> (C na dodanej linii, E na 1. linii, G na 2., H na 3.) — wszędzie indziej drogę zagradzają sople i choinki! Krzesełkiem sterujesz palcem albo myszką.' },
};

const SQ_CHAPTERS = [
  { name: 'Polanka Czesia', notes: 'CDE', icon: '🌼', host: 'C', unlocks: ['F', 'G'], img: 'tla/tlo-polanka.webp',
    bg: 'linear-gradient(180deg,#dff3ff 0%,#eafbe2 55%,#c8eec0 100%)',
    stations: [{ fly: 1 }, { ex: 1 }, { ex: 2 }, { ex: 3 }, { fly: 2 }, { ex: 4 }, { ex: 5 }, { ex: 6 }, { game: 'paletka', ex: 1 },
               { ex: 7 }, { ex: 8 }, { ex: 9 }, { ex: 10 }, { fly: 3 }, { game: 'krzeselka', notes: 'CDEFG', ride: 1 }] },
  { name: 'Staw Feli', notes: 'CDEFG', icon: '🪷', host: 'F', unlocks: ['A', 'H'], img: 'tla/tlo-staw.webp',
    bg: 'linear-gradient(180deg,#e0f2fe 0%,#d7f0f7 55%,#bfe3ef 100%)',
    stations: [{ fly: 1 }, { ex: 11 }, { ex: 12 }, { ex: 13 }, { ex: 14 }, { fly: 2 }, { ex: 15 }, { ex: 16 }, { game: 'paletka', ex: 12 },
               { ex: 17 }, { ex: 18 }, { ex: 19 }, { ex: 20 }, { fly: 3 }, { game: 'krzeselka', notes: 'CDEFGAH', ride: 2 }] },
  { name: 'Las Hani', notes: 'CDEFGAH', icon: '🌲', host: 'H', unlocks: [], img: 'tla/tlo-las.webp',
    bg: 'linear-gradient(180deg,#ecfdf5 0%,#d9f5e4 55%,#b9e6c9 100%)',
    stations: [{ fly: 1 }, { ex: 21 }, { ex: 22 }, { ex: 23 }, { ex: 24 }, { fly: 2 }, { ex: 25 }, { ex: 26 }, { game: 'paletka', ex: 22 },
               { ex: 27 }, { ex: 28 }, { ex: 29 }, { ex: 30 }, { fly: 3 }, { game: 'krzeselka', ride: 3 }, { ex: 31, boss: true }] },
];

const SQ_EX=[{"level":1,"title":"Schodki","instr":"Poznaj zwierzątka: <b>Czesio (C)</b>, <b>Dino (D)</b> i <b>Ela (E)</b>! Naciskaj je <b>po kolei, od lewej do prawej</b> — najpierw schodki w górę, potem w dół.","lines":["C D E- | E D C-","C D E D C-"],"syl":["Raz","dwa","trzy","trzy","dwa","raz","schod","ki","zna","ją","nas!"]},
{"level":1,"title":"Echo","instr":"Każdy squishy naciśnij <b>dwa razy</b> — jak echo w górach! Drugie naciśnięcie zrób trochę ciszej.","lines":["C C D D E E-","E E D D C C-"],"syl":["Ha","lo!","Ha","lo!","Kto","tam?","E","cho!","E","cho!","To","ja!"]},
{"level":1,"title":"Gorące bułeczki","instr":"Zaśpiewaj słowa i naciskaj squishy razem z każdą sylabą. <b>Szerokie</b> squishy przytrzymaj dłużej.","lines":["E D C- | E D C-","C C C C D D D D","E D C-"],"src":"melodia ludowa","syl":["Go","rą","ce","bu","łecz","ki","raz","i","dwa","i","trzy","i","czte","ry","smacz","ne","są"]},
{"level":1,"title":"Krople deszczu","instr":"Graj lekko i równo, jak spadające krople: kap, kap, kap…","lines":["E E D C | D D E-","E E D C | D D C-"],"syl":["kap","kap","ka","pie","deszcz","pa","da","kap","kap","ka","pie","tę","czy","czas"]},
{"level":1,"title":"Kołysanka misia","instr":"Graj <b>cicho i wolno</b> — misio zasypia. Przytrzymaj szerokie squishy.","lines":["C D E- | E D C-","C E D C | D D C-"],"syl":["Śpij","mi","siu","zmruż","o","czy","księ","życ","świe","ci","do","bra","noc"]},
{"level":1,"title":"Marsz zabawek","instr":"Maszerujemy równo jak żołnierzyki: <b>raz, dwa, raz, dwa!</b> Możesz tupać nogą do rytmu.","lines":["C C E E | D D C-","E E D D | C D C-"],"syl":["Ma","sze","ru","ją","miś","i","smok","tu","pią","no","gą","w rów","ny","krok!"]},
{"level":1,"title":"Paluszki na start","instr":"Teraz ważne jest, <b>którym palcem</b> naciskasz! Połóż prawą rękę na squishy: <b>kciuk (1)</b> na C, <b>wskazujący (2)</b> na D, <b>środkowy (3)</b> na E. Cyfra nad squishy mówi, którego palca użyć.","lines":["C D E D C-","C C D D E-","E D C-"],"fingers":{"C":1,"D":2,"E":3},"syl":["Pal","ce","wsta","wać","czas!","Kon","cert","jest","dla","was!","Trzy","dwa","raz!"]},
{"level":1,"title":"Skaczący kciuk","instr":"Kciuk (1) i środkowy palec (3) skaczą na zmianę. Patrz na cyfry nad squishy i nie zmieniaj ułożenia ręki.","lines":["C E C E D- | C E D C-","E C E C D- | E D C-"],"fingers":{"C":1,"D":2,"E":3},"syl":["Hop","hop","ska","cze","kciuk","raz","stuk","raz","puk!","Pa","trzy","na","to","żuk","stuk","stuk","puk!"]},
{"level":1,"title":"Dwa naraz!","instr":"Gdzie dwa squishy stoją <b>jeden na drugim</b> w złotej ramce — naciśnij je <b>RAZEM</b>, w tej samej chwili: kciukiem (1) i środkowym palcem (3).","lines":["C+E- D C+E- D","C+E D C+E D C+E-"],"fingers":{"C":1,"D":2,"E":3},"syl":["Ty","i","ja","dziś","gra","my","dźwię","ki","dwa!"]},
{"level":1,"title":"Bałwanek","instr":"Lepimy bałwanka! Najpierw dwie małe śnieżki — <b>dwa pojedyncze dźwięki</b>, a potem <b>wielka śniegowa kula</b> — dwa squishy razem.","lines":["E D C+E- | E D C+E-","C D E D | C+E-"],"fingers":{"C":1,"D":2,"E":3},"syl":["Le","pię","śnieg","to","czę","śnieg","a","bał","wa","nek","zbiegł!"]},
{"level":2,"title":"Pięć schodków","instr":"Do zabawy dołączają <b>Fela (F)</b> i <b>Gucio (G)</b> — mamy już <b>pięć zwierzątek</b>! Wejdź po schodkach na samą górę i zejdź na dół. Na końcu skok co drugi schodek.","lines":["C D E F G- | G F E D C-","C E G- | G E C-"],"syl":["W gó","rę","w gó","rę","hop!","W dół","po","schod","kach","stop!","Hop","hop","hop!","Stop","stop","stop!"]},
{"level":2,"title":"Wlazł kotek na płotek","instr":"Śpiewaj i graj! Każda sylaba to jeden squishy.","lines":["G E E | F D D | C E G-","G E E | F D D | C E C-"],"src":"polska piosenka ludowa","syl":["Wlazł","ko","tek","na","pło","tek","i","mru","ga","Ład","na","to","pio","sen","ka","nie","dłu","ga"]},
{"level":2,"title":"Oda do radości","instr":"Jedna z najsłynniejszych melodii świata. Graj spokojnie i dostojnie.","lines":["E E F G | G F E D","C C D E | E D D-","E E F G | G F E D","C C D E | D C C-"],"src":"Ludwig van Beethoven, IX Symfonia","syl":["Dziś","ra","do","ścią","wszyst","ko","śpie","wa","ra","zem","z na","mi","śpie","waj","ty!","Klasz","czą","li","ście","klasz","czą","drze","wa","a","naj","gło","śniej","gra","my","my!"]},
{"level":2,"title":"Mała owieczka","instr":"Wesoła piosenka o owieczce, która chodziła wszędzie za dziewczynką. Szerokie squishy przytrzymaj, wąskie graj krótko.","lines":["E D C D | E E E-","D D D- | E G G-","E D C D | E E E E","D D E D | C-"],"src":"melodia ludowa (ang. „Mary Had a Little Lamb”)","syl":["Ma","ła","ow","ca","mó","wi","mee","mó","wi","mee","mó","wi","mee","i","dzie","za","mną","krok","za","krocz","kiem","bo","się","ba","wić","chce!"]},
{"level":2,"title":"Spacer po parku","instr":"Wesoły spacer: raz idziemy schodkami, raz skaczemy. Graj w równym tempie, jak kroki.","lines":["C E G E | F D D-","E G F D | C-","G F E D | E F G-","G E F D | C-"],"syl":["Mi","ły","spa","cer","cie","pły","dzień","drze","wo","da","je","cień","Kacz","ka","w sta","wie","mó","wi","kwa","a","ja","mó","wię","pa!"]},
{"level":2,"title":"Jaś mały","instr":"Znana piosenka dla dzieci. Szerokie squishy przytrzymaj, wąskie graj krótko.","lines":["G E E- | F D D- | C D E F | G G G-","G E E- | F D D- | C E G G | C-"],"src":"niemiecka piosenka ludowa „Hänschen klein”","syl":["Ma","ły","Jaś","ple","cak","ma","i","we","so","ło","so","bie","gra","Mi","nął","staw","mi","nął","las","ma","ma","wo","ła","Jaś!"]},
{"level":2,"title":"Pięć paluszków","instr":"Każdy palec ma swój squishy: <b>kciuk 1 na C</b>, potem 2, 3, 4 i <b>mały palec 5 na G</b>. Graj, patrząc na cyfry — ręka się nie przesuwa!","lines":["C D E F G- | G F E D C-","C E G- | G E C-"],"fingers":{"C":1,"D":2,"E":3,"F":4,"G":5},"syl":["Pięć","pa","lusz","ków","mam","ład","nie","ni","mi","gram","Raz","trzy","pięć","grać","mam","chęć!"]},
{"level":2,"title":"Oda do radości — palcami","instr":"Ta sama „Oda do radości”, ale teraz pilnuj <b>palców</b>. Środkowy (3) zaczyna melodię!","lines":["E E F G | G F E D","C C D E | E D D-","E E F G | G F E D","C C D E | D C C-"],"src":"Ludwig van Beethoven","fingers":{"C":1,"D":2,"E":3,"F":4,"G":5},"syl":["Trze","ci","pa","lec","już","za","czy","na","za","nim","czwar","ty","pią","ty","gra","Po","tem","scho","dzi","ta","dru","ży","na","aż","do","kciu","ka","raz","i","dwa!"]},
{"level":2,"title":"Podwójne schodki","instr":"Teraz <b>dwa squishy naraz</b> w każdym kroku! Palce 1+3, potem 2+4, potem 3+5 — cała ręka przesuwa się razem jak schodki.","lines":["C+E D+F E+G- | E+G D+F C+E-","C+E E+G C+E- | C+E-"],"fingers":{"C":1,"D":2,"E":3,"F":4,"G":5},"syl":["Ty","i","ja","schod","ki","dwa","hop","sa","sa","ha!"]},
{"level":2,"title":"Kotek z dzwoneczkiem","instr":"Znana melodia, ale na końcu każdej linijki kotek dzwoni dzwoneczkiem — <b>dwa squishy razem</b>!","lines":["G E E | F D D | C E E+G-","G E E | F D D | C E C+E-"],"src":"na melodię „Wlazł kotek na płotek”","syl":["Wlazł","ko","tek","na","pło","tek","i","mru","ga","Ład","na","to","pio","sen","ka","nie","dłu","ga"],"fingers":{"C":1,"D":2,"E":3,"F":4,"G":5}},
{"level":3,"title":"Cała gromadka","instr":"Witamy <b>Adasia (A)</b> i <b>Hanię (H)</b> — to już <b>wszystkie siedem zwierzątek</b>! Przejdź po całej gromadce w górę i z powrotem.","lines":["C D E F G A H- | H A G F E D C-","C E G H- | H G E C-"],"syl":["Sie","dem","squi","shy","sta","je","w rząd","kto","o","stat","ni","scho","dzi","stąd","Gra","my","bez","tchu","wszyst","kie","są","tu!"]},
{"level":3,"title":"Mrugaj, gwiazdko","instr":"Spokojna melodia o gwiazdce. Szerokie squishy przytrzymaj — jakby gwiazdka mrugała.","lines":["C C G G | A A G- | F F E E | D D C-","G G F F | E E D- | G G F F | E E D-","C C G G | A A G- | F F E E | D D C-"],"src":"„Twinkle, Twinkle, Little Star” — melodia ludowa","syl":["Twin","kle","twin","kle","lit","tle","star","how","I","won","der","what","you","are","up","a","bove","the","world","so","high","like","a","dia","mond","in","the","sky","twin","kle","twin","kle","lit","tle","star","how","I","won","der","what","you","are"]},
{"level":3,"title":"Wesoła huśtawka","instr":"Huśtawka w górę i w dół: <b>raz-dwa-trzy, raz-dwa-trzy</b>. Pierwszy squishy w każdej grupie naciśnij trochę mocniej.","lines":["C E G | A G E | F A G | E D C-","E G H | A G F | E D E | C-"],"syl":["Raz","do","chmur","raz","do","róż","bu","jaj","się","z na","mi","już!","Raz","dwa","trzy","raz","dwa","trzy","te","raz","leć","ty!"]},
{"level":3,"title":"Kołysanka gwiazd","instr":"Graj bardzo <b>delikatnie</b>, jakbyś usypiał gwiazdy na niebie.","lines":["E G A G | E D C- | D E G E | D-","E G A H | A G E D | C D E D | C-"],"syl":["Śpią","już","gwiaz","dy","śpi","już","las","sen","o","tu","la","nas","Księ","życ","świe","ci","nam","ci","chut","ko","bo","już","na","sen","czas"]},
{"level":3,"title":"Pociąg","instr":"Pociąg rusza: <b>czuch, czuch, czuch</b>! Powtarzane squishy graj równo i coraz szybciej.","lines":["C C C E | G G G E","A A G E | D D C-","C C C E | G G G E","A A H A | G G C-"],"syl":["Czuch","czuch","czuch","czuch","po","ciąg","ru","sza","mi","ja","po","le","mi","ja","las!","Kon","duk","to","rze","gwizd","nij","gło","śno","bo","już","je","chać","da","lej","czas!"]},
{"level":3,"title":"Kciuk na E","instr":"Przesuwamy rękę! Teraz <b>kciuk (1) kładziemy na E</b>, a mały palec (5) sięga do H. Cyfry pokazują nowe ułożenie.","lines":["E F G A H- | H A G F E-","E G H G | E-"],"fingers":{"E":1,"F":2,"G":3,"A":4,"H":5},"syl":["Kciuk","ma","no","wy","dom","E","to","je","go","tron!","Za","gra","tu","taj","on!"]},
{"level":3,"title":"Przeprowadzka ręki","instr":"W pierwszej linijce kciuk jest na <b>C</b>, w drugiej — <b>przesuń rękę: kciuk na E</b>. W trzeciej wracasz na C.","lines":["C D E F G- | G E C-","E F G A H- | H G E-","C E G- | E D C-"],"fmaps":[{"C":1,"D":2,"E":3,"F":4,"G":5},{"E":1,"F":2,"G":3,"A":4,"H":5},{"C":1,"D":2,"E":3,"F":4,"G":5}],"line_notes":["kciuk na C","kciuk na E","kciuk na C"],"syl":["Tu","jest","pierw","szy","dom","ding","ding","dong!","Tam","jest","dru","gi","dom","ding","ding","dong!","Pu","kam","puk!","To","mój","próg!"]},
{"level":3,"title":"Podwójna tęcza","instr":"Dwa squishy naraz, zawsze <b>kciukiem i środkowym palcem (1+3)</b> — cała ręka wędruje w górę po tęczy i wraca.","lines":["C+E D+F E+G F+A G+H-","G+H F+A E+G D+F C+E-"],"pairfing":true,"syl":["Ko","lo","ro","wy","most","wejdź","i","zejdź","na","wprost!"]},
{"level":3,"title":"Dzwony","instr":"Wielkie dzwony to <b>dwa squishy razem</b> (C+G, D+A) — przytrzymaj je długo. Między nimi gra mała melodia.","lines":["C+G- E D | C+G- E D","D+A- F E | C+G-"],"syl":["Bim","bam","bom","dzwo","nek","gra","tań","czę","z nim","ja!"]},
{"level":3,"title":"Mrugaj, gwiazdko — w parach","instr":"Wszystko, czego się nauczyliśmy! Melodia „Mrugaj, gwiazdko”, a w złotych ramkach — <b>dwa squishy naraz</b>. Najpierw zagraj powoli, potem coraz płynniej. <b>Brawo!</b>","lines":["C+E C G+E G | A+F A G+E- | F+D F E+C E | D+H D C+E-","G+E G F+D F | E+C E D+H- | G+E G F+D F | E+C E D+H-","C+E C G+E G | A+F A G+E- | F+D F E+C E | D+H D C+E-"],"src":"„Twinkle, Twinkle, Little Star”","syl":["Dwie","gwiaz","decz","ki","ty","i","ja","każ","da","w pa","rze","ład","nie","gra","Jed","na","świe","ci","w ciem","ną","noc","dru","ga","da","je","jej","swą","moc","Dwie","gwiaz","decz","ki","ty","i","ja","każ","da","w pa","rze","ład","nie","gra"]},
{"level":3,"title":"Ruszamy głazy!","instr":"Finał! Wszystkie nutki grają razem. Wreszcie wiemy, co zatkało źródło! Graj <b>dźwięki, które się lubią</b> — każda linijka to fala muzyki, która robi rysę w zatorze z głazów. Na końcu wielki akord rozbije go na kawałki!","lines":["C D E F G","G F E D C","C+E D+F E+G","F+A G+H E+G C+E","C E G C+E","E G C+E+G"],"syl":["Wiel","ki","le","ży","głaz","a","le","du","żo","nas!","Raz","dwa","trzy!","Pcham","ja","pchasz","ty!","Wo","da","pły","nie","plum","plum","plum!"]}];

/* Mapa przygody (tla/mapa-przygody.webp): środki kamieni na ścieżce, od dołu (polanka) do góry (las),
   w procentach szerokości i wysokości obrazka. Zadanka rozkładane są równo wzdłuż tej linii. */
const SQ_MAP = { img: 'tla/mapa-przygody.webp', w: 756, h: 1344,
  path: [[52.22, 96.06], [48.58, 92.52], [41.3, 90.4], [33.23, 88.75], [26.52, 86.45], [23.66, 83.44], [26.34, 80.36], [32.91, 78.09], [41.16, 76.65], [50.21, 75.91], [59.11, 75.06], [67.33, 73.49], [73.8, 71.13], [77.47, 68.07], [77.79, 64.76], [75.44, 61.62], [71.56, 58.76], [65.83, 56.36], [57.58, 54.73], [48.41, 53.58], [39.3, 52.43], [31.65, 50.45], [26.51, 47.37], [25.16, 43.55], [29.1, 40.32], [33.93, 37.55], [41.35, 35.63], [49.76, 34.54], [58.53, 33.52], [66.51, 31.99], [72.95, 29.65], [75.73, 26.48], [73.97, 23.28], [68.24, 20.77], [60.48, 18.94], [53.65, 16.78], [49.84, 13.78]],
  // granice obszarów (wysokość w %): polanka → staw, staw → las
  areas: [72, 35.5],
  // tabliczki rozdziałów (lewy górny róg, %) — w wolnych miejscach obok ścieżki
  signs: [[4, 91], [4, 68], [66, 37]] };
