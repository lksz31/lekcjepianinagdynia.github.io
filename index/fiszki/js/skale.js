/* ═══════════════════════════════════════
   skale.js – "Wyświetl tonacje" → widok "Skale": skale spoza systemu
   dur–moll (modalne, mody molowej melodycznej i harmonicznej,
   pentatoniki, bluesowa, całotonowa, zmniejszone...). Od dowolnego
   dźwięku, kilka naraz (każda na osobnej pięciolinii), z palcowaniem,
   animacją pojawiania się dźwięków, animacją "jak powstała", akordami
   ze skali i opisem zastosowania.
   Korzysta z: tonacje.js (TON_CLEF, tonNoteY, tonAccSymbol,
   tonAccGlyphStyle) i buildchord.js (BC_LETTERS, bcStem, bcSpellNote,
   bcPc, bcPlayMidis, bcAllCandidates, bcRenderLabelHTML...).
   ═══════════════════════════════════════ */

/* Skale macierzyste (do wyprowadzania modów). */
const SK_PARENTS = {
  dur:   {semis:[0,2,4,5,7,9,11], name:function(t){ return skCap(t)+'-dur'; }},
  mel:   {semis:[0,2,3,5,7,9,11], name:function(t){ return t+'-moll melodyczna'; }},
  harm:  {semis:[0,2,3,5,7,8,11], name:function(t){ return t+'-moll harmoniczna'; }},
  moll:  {semis:[0,2,3,5,7,8,10], name:function(t){ return t+'-moll (naturalna)'; }}
};
const SK_DIATONIC_LETTERS = [0,1,2,3,4,5,6];

/* Definicje skal. semis: półtony od toniki; letters: przesunięcie litery
   względem toniki (dla 7-dźwiękowych zawsze 0..6 — każda litera raz).
   origin: jak powstała (mode = od stopnia skali macierzystej; alter =
   zmiana stopni innej skali; remove/add = usunięcie/dodanie dźwięków;
   pattern = budowa z powtarzalnego wzoru). chord: typowy akord (id
   jakości z buildchord.js). */
const SK_GROUPS = [
  {id:'church', name:'Skale kościelne (modalne)'},
  {id:'mel', name:'Mody molowej melodycznej (jazz)'},
  {id:'harm', name:'Mody molowej harmonicznej'},
  {id:'other', name:'Pentatoniki, blues i skale symetryczne'},
  {id:'messiaen', name:'Skale Messiaena (modusy o ograniczonej transpozycji)'}
];
const SK_MESSIAEN_INTRO = 'Olivier Messiaen (1908–1992), francuski kompozytor i organista, opisał 7 takich modusów w książce „Technique de mon langage musical” (1944). Każdy jest zbudowany z powtarzanego wzoru odstępów, więc po kilku transpozycjach wraca do tych samych dźwięków — Messiaen nazywał to „urokiem niemożliwości”. Miał synestezję: modusy kojarzyły mu się z konkretnymi kolorami.';
const SK_SCALES = [
  /* ── kościelne: mody gamy durowej ── */
  {id:'ionian', group:'church', name:'jońska', en:'Ionian', semis:[0,2,4,5,7,9,11], origin:{type:'mode', parent:'dur', degree:0}, chord:'maj7',
   info:['To po prostu gama durowa — punkt odniesienia dla pozostałych modów.',
         'Akordy: I, IV, V — durowe, ii, iii, vi — molowe, vii — zmniejszony. Czterodźwięki: Imaj7, ii7, iii7, IVmaj7, V7, vi7, viiø7.',
         'Ciekawostka: w średniowieczu długo jej unikano — uchodziła za „skalę świecką”, taneczną.']},
  {id:'dorian', group:'church', name:'dorycka', en:'Dorian', semis:[0,2,3,5,7,9,10], origin:{type:'mode', parent:'dur', degree:1}, chord:'m7',
   info:['Molowa, ale jaśniejsza od zwykłego molla — ma wielką sekstę (♮6). Brzmi „jazzowo”, „folkowo”, trochę melancholijnie, ale nie smutno.',
         'Gra się ją na akordzie m7 — np. na II stopniu w kadencji II–V–I (Dm7 → G7 → Cmaj7). Charakterystyczne połączenie: i → IV (Dm → G-dur).',
         'Przykłady: „So What” (Miles Davis), „Oye Como Va” (Santana), „Scarborough Fair”.']},
  {id:'phrygian', group:'church', name:'frygijska', en:'Phrygian', semis:[0,1,3,5,7,8,10], origin:{type:'mode', parent:'dur', degree:2}, chord:'m7',
   info:['Najciemniejsza z „używanych” skal molowych — mała sekunda (♭2) tuż nad toniką daje hiszpański, flamenco, czasem orientalny klimat.',
         'Charakterystyczne połączenie: ♭II → i (np. F-dur → e-moll). Popularna w metalu i flamenco; w jazzie gra się ją na akordach sus4(♭9).',
         'Ciekawostka: od E gra się ją na samych białych klawiszach — tak jak większość mod kościelnych od „swojego” dźwięku.']},
  {id:'lydian', group:'church', name:'lidyjska', en:'Lydian', semis:[0,2,4,6,7,9,11], origin:{type:'mode', parent:'dur', degree:3}, chord:'maj7s11',
   info:['Najjaśniejsza skala — dur z podwyższoną kwartą (♯4). Brzmi „lekko”, marzycielsko, jakby się unosiła; uwielbia ją muzyka filmowa.',
         'Gra się ją na akordach maj7 (szczególnie maj7♯11) — np. na IV stopniu (Fmaj7 w C-dur). Charakterystyczne połączenie: I → II-dur (C → D).',
         'Przykłady: motyw z „Simpsonów”, wiele tematów Johna Williamsa, „Flying in a Blue Dream” (Joe Satriani).']},
  {id:'mixolydian', group:'church', name:'miksolidyjska', en:'Mixolydian', semis:[0,2,4,5,7,9,10], origin:{type:'mode', parent:'dur', degree:4}, chord:'dom7',
   info:['Dur z małą septymą (♭7) — rockowa, bluesowa, folkowa. To naturalna skala akordu dominantowego (7).',
         'Gra się ją na akordach septymowych (G7, C7...). Charakterystyczne połączenie: I → ♭VII (np. D → C → G → D).',
         'Przykłady: „Norwegian Wood” (The Beatles), „Sweet Home Alabama” (Lynyrd Skynyrd), muzyka celtycka i dudy.']},
  {id:'aeolian', group:'church', name:'eolska', en:'Aeolian', semis:[0,2,3,5,7,8,10], origin:{type:'mode', parent:'dur', degree:5}, chord:'m7',
   info:['To gama molowa naturalna — równoległa do gamy durowej o tych samych znakach przykluczowych (a-moll ↔ C-dur).',
         'Akordy: i, iv, v — molowe, III, VI, VII — durowe. Bardzo częsta w popie i rocku: i → VI → III → VII (Am → F → C → G).',
         'W muzyce klasycznej zwykle podwyższa się w niej 7. stopień (moll harmoniczna), żeby dominanta była durowa.']},
  {id:'locrian', group:'church', name:'lokrycka', en:'Locrian', semis:[0,1,3,5,6,8,10], origin:{type:'mode', parent:'dur', degree:6}, chord:'m7b5',
   info:['Jedyna mod kościelna ze zmniejszoną kwintą (♭5) — akord toniki jest zmniejszony, więc skala „nie ma oparcia” i rzadko bywa tonacją utworu.',
         'Przydaje się na akordzie półzmniejszonym m7♭5 (ø) — np. na II stopniu w molowej kadencji IIø–V–i (Bø7 → E7 → Am).',
         'Ciekawostka: teoretycy średniowieczni uważali ją za czysto teoretyczną — trafiła do praktyki dopiero w XX wieku (jazz, metal).']},

  /* ── mody molowej melodycznej ── */
  {id:'melmin', group:'mel', name:'molowa melodyczna (jazzowa)', en:'Melodic minor', semis:[0,2,3,5,7,9,11], origin:{type:'alter', base:'moll'}, chord:'mMaj7',
   info:['Moll naturalna z podwyższonym 6. i 7. stopniem — albo dur z obniżoną tercją. W muzyce klasycznej tak gra się ją tylko w górę (w dół jak naturalną); w jazzie — w obu kierunkach.',
         'Gra się ją na akordach m(maj7) i m6 (tonika molowa). Jej mody to „skarbnica” skal jazzowych — m.in. lidyjska dominantowa i alterowana.',
         'Ciekawostka: wszystkie jej akordy oprócz toniki da się zagrać jako dominanty lub akordy półzmniejszone — stąd jej rola w jazzie.']},
  {id:'dorb2', group:'mel', name:'dorycka ♭2 (frygijska ♮6)', en:'Dorian ♭2', semis:[0,1,3,5,7,9,10], origin:{type:'mode', parent:'mel', degree:1}, chord:'susb9',
   info:['Dorycka z małą sekundą — albo frygijska z wielką sekstą. Ciemna, ale z jasnym „błyskiem” sekst.',
         'Typowy akord: 7sus4(♭9) (tzw. akord frygijski) — modalny jazz (np. utwory McCoya Tynera, Herbiego Hancocka).']},
  {id:'lydaug', group:'mel', name:'lidyjska zwiększona', en:'Lydian augmented', semis:[0,2,4,6,8,9,11], origin:{type:'mode', parent:'mel', degree:2}, chord:null,
   info:['Lidyjska z podwyższoną kwintą (♯4 i ♯5) — bardzo jasna, „kosmiczna”, niestabilna.',
         'Gra się ją na akordzie maj7♯5 (zwiększony z wielką septymą).']},
  {id:'lyddom', group:'mel', name:'lidyjska dominantowa (akustyczna)', en:'Lydian dominant', semis:[0,2,4,6,7,9,10], origin:{type:'mode', parent:'mel', degree:3}, chord:'dom7s11',
   info:['Miksolidyjska z podwyższoną kwartą (♯4) — albo lidyjska z małą septymą. Nazywana też skalą akustyczną (jej dźwięki układają się jak naturalne alikwoty).',
         'Gra się ją na akordach 7♯11, a w jazzie także na zastępstwie trytonowym (♭II7 zamiast V7). Ciekawostka: często pojawia się u Bartóka i Debussy’ego.']},
  {id:'mixob6', group:'mel', name:'miksolidyjska ♭6 (eolska dominantowa)', en:'Mixolydian ♭6', semis:[0,2,4,5,7,8,10], origin:{type:'mode', parent:'mel', degree:4}, chord:'dom7b13',
   info:['Pół dur, pół moll: dolna połowa jak w durze, górna jak w mollu. Brzmi nostalgicznie — bywa nazywana skalą „hinduską”.',
         'Gra się ją na akordzie 7♭13 — np. na dominancie do toniki molowej (E7♭13 → Am).']},
  {id:'loc2', group:'mel', name:'lokrycka ♮2 (półzmniejszona)', en:'Locrian ♮2', semis:[0,2,3,5,6,8,10], origin:{type:'mode', parent:'mel', degree:5}, chord:'m7b5',
   info:['Lokrycka z wielką sekundą — łagodniejsza niż zwykła lokrycka, bo nona nie tworzy ostrego półtonu z prymą.',
         'W jazzie to najczęstszy wybór na akord półzmniejszony m7♭5 (ø), np. Bø7 w kadencji IIø–V–i.']},
  {id:'altered', group:'mel', name:'superlokrycka (alterowana)', en:'Altered (Superlocrian)', semis:[0,1,3,4,6,8,10], origin:{type:'mode', parent:'mel', degree:6}, chord:'alt',
   info:['Zawiera wszystkie alteracje akordu dominantowego naraz: ♭9, ♯9, ♯11 (♭5) i ♭13 (♯5) — obok prymy, wielkiej tercji i małej septymy.',
         'Gra się ją na akordzie 7alt, zwykle tuż przed rozwiązaniem na tonikę (G7alt → Cmaj7) — daje maksymalne napięcie.',
         'Ciekawostka: G alterowana ma te same dźwięki co As-moll melodyczna — wystarczy myśleć „pół tonu wyżej, moll melodyczny”.']},

  /* ── mody molowej harmonicznej ── */
  {id:'harmmin', group:'harm', name:'molowa harmoniczna', en:'Harmonic minor', semis:[0,2,3,5,7,8,11], origin:{type:'alter', base:'moll'}, chord:'mMaj7',
   info:['Moll naturalna z podwyższonym 7. stopniem — dzięki temu dominanta jest durowa (E-dur w a-moll) i ma dźwięk prowadzący do toniki.',
         'Charakterystyczna zwiększona sekunda między 6. a 7. stopniem (f–gis) daje „orientalny” posmak. Akordy: i, iv, V (dur!), VI, vii°7 (zmniejszony septymowy), III+ (zwiększony).',
         'To podstawa harmonii w muzyce klasycznej w tonacjach molowych.']},
  {id:'loc6', group:'harm', name:'lokrycka ♮6', en:'Locrian ♮6', semis:[0,1,3,5,6,9,10], origin:{type:'mode', parent:'harm', degree:1}, chord:'m7b5',
   info:['Lokrycka z wielką sekstą — 2. mod molowej harmonicznej. Pasuje do akordu m7♭5 (IIø w tonacji molowej).']},
  {id:'ionaug', group:'harm', name:'jońska zwiększona (♯5)', en:'Ionian ♯5', semis:[0,2,4,5,8,9,11], origin:{type:'mode', parent:'harm', degree:2}, chord:null,
   info:['Dur z podwyższoną kwintą — 3. mod molowej harmonicznej. Pasuje do akordu maj7♯5 (III+ w tonacji molowej).']},
  {id:'dors4', group:'harm', name:'dorycka ♯4 (ukraińska dorycka)', en:'Dorian ♯4', semis:[0,2,3,6,7,9,10], origin:{type:'mode', parent:'harm', degree:3}, chord:'m7',
   info:['Dorycka z podwyższoną kwartą — brzmi bardzo „wschodnio”. Używana w muzyce klezmerskiej, ukraińskiej, rumuńskiej i romskiej.']},
  {id:'phrdom', group:'harm', name:'frygijska dominantowa (hiszpańska)', en:'Phrygian dominant', semis:[0,1,4,5,7,8,10], origin:{type:'mode', parent:'harm', degree:4}, chord:'dom7b9',
   info:['Frygijska z wielką tercją — 5. mod molowej harmonicznej. Klimat flamenco, muzyki żydowskiej (tzw. freygish, np. „Hava Nagila”) i bliskowschodniej.',
         'Gra się ją na dominancie w tonacji molowej: akord 7♭9 (E7♭9 → Am). Ciekawostka: w metalu to jedna z ulubionych skal do „egzotycznych” riffów.']},
  {id:'lyds2', group:'harm', name:'lidyjska ♯2', en:'Lydian ♯2', semis:[0,3,4,6,7,9,11], origin:{type:'mode', parent:'harm', degree:5}, chord:'maj7s11',
   info:['Lidyjska z podwyższoną sekundą — 6. mod molowej harmonicznej. Bardzo jasna, z „błyskiem” zwiększonej sekundy na samym początku.']},
  {id:'ultraloc', group:'harm', name:'ultralokrycka (superlokrycka 𝄫7)', en:'Ultralocrian', semis:[0,1,3,4,6,8,9], origin:{type:'mode', parent:'harm', degree:6}, chord:'dim7',
   info:['7. mod molowej harmonicznej — prawie wszystko obniżone, septyma nawet podwójnie. Jej dźwięki 1–3–5–7 tworzą akord zmniejszony septymowy (dim7).',
         'Ciekawostka: przez podwójne bemole to jedna z najtrudniejszych skal do zapisania.']},

  /* ── inne ── */
  {id:'harmmaj', group:'other', name:'durowa harmoniczna', en:'Harmonic major', semis:[0,2,4,5,7,8,11], origin:{type:'alter', base:'dur'}, chord:'maj7',
   info:['Dur z obniżonym 6. stopniem — pozwala w tonacji durowej użyć molowej subdominanty (iv: f-moll w C-dur) i zmniejszonego septymowego vii°7.',
         'Ciekawostka: lubili ją romantycy (Chopin, Rimski-Korsakow) — brzmi jak dur „z cieniem”.']},
  {id:'hungmin', group:'other', name:'węgierska molowa (cygańska)', en:'Hungarian minor', semis:[0,2,3,6,7,8,11], origin:{type:'alter', base:'harm'}, chord:'mMaj7',
   info:['Moll harmoniczna z podwyższoną kwartą — aż dwie zwiększone sekundy (es–fis i as–h w c). Bardzo charakterystyczna, „cygańska”.',
         'Pojawia się u Liszta (Rapsodie węgierskie) i w muzyce romskiej.']},
  {id:'dblharm', group:'other', name:'podwójna harmoniczna (arabska)', en:'Double harmonic', semis:[0,1,4,5,7,8,11], origin:{type:'alter', base:'dur'}, chord:'maj7',
   info:['Dur z obniżoną 2. i 6. — dwie zwiększone sekundy symetrycznie po obu stronach. Klimat bliskowschodni (bizantyjska, arabska — maqam Hijaz Kar).',
         'Przykład: „Misirlou” (w wersji Dicka Dale’a, z „Pulp Fiction”).']},
  {id:'pentmaj', group:'other', name:'pentatonika durowa', en:'Major pentatonic', semis:[0,2,4,7,9], letters:[0,1,2,4,5], origin:{type:'remove', base:'dur', remove:[3,6]}, chord:'six',
   info:['Pięć dźwięków bez półtonów — gama durowa bez 4. i 7. stopnia. Nic tu nie „zgrzyta”, więc każda melodia z tych dźwięków brzmi dobrze.',
         'Idealna do pierwszych improwizacji, folku, country, muzyki z Dalekiego Wschodu. Pasuje do akordów dur, 6 i 6/9.',
         'Ciekawostka: same czarne klawisze to pentatonika Fis-dur (Ges-dur)!']},
  {id:'pentmin', group:'other', name:'pentatonika molowa', en:'Minor pentatonic', semis:[0,3,5,7,10], letters:[0,2,3,4,6], origin:{type:'remove', base:'moll', remove:[1,5]}, chord:'m7',
   info:['Moll naturalna bez 2. i 6. stopnia — te same dźwięki co pentatonika durowa od tercji wyżej (a-moll ↔ C-dur).',
         'Podstawa solówek rockowych i bluesowych — od niej zaczyna nauka improwizacji na gitarze. Pasuje do akordów m7, a w bluesie nawet do durowych 7.']},
  {id:'blues', group:'other', name:'bluesowa', en:'Blues', semis:[0,3,5,6,7,10], letters:[0,2,3,3,4,6], origin:{type:'add', base:'pentmin', add:{semi:6, letter:3, acc:'#'}}, chord:'dom7',
   info:['Pentatonika molowa z dodaną „blue note” — zmniejszoną kwintą (♭5 / ♯4) przejściową między 4. a 5. stopniem.',
         'Gra się ją w bluesie na wszystkich akordach 12-taktowego schematu (I7, IV7, V7) — molowa tercja na durowym akordzie daje typowe „bluesowe” tarcie.']},
  {id:'wholetone', group:'other', name:'całotonowa', en:'Whole tone', semis:[0,2,4,6,8,10], letters:[0,1,2,3,4,6], origin:{type:'pattern', pattern:[2]}, chord:'aug7',
   info:['Sześć dźwięków, same całe tony. Nie ma w niej ani jednego półtonu ani czystej kwinty — brzmi „sennie”, rozmyto, bez kierunku.',
         'Ciekawostka: istnieją tylko 2 różne skale całotonowe (od c i od cis) — każda inna jest przesunięciem jednej z nich. Uwielbiał ją Debussy („Voiles”).',
         'Pasuje do akordu 7♯5 (zwiększony z małą septymą).']},
  {id:'dimhw', group:'other', name:'zmniejszona półton–cały ton', en:'Diminished (half–whole)', semis:[0,1,3,4,6,7,9,10], letters:[0,1,2,2,3,4,5,6], origin:{type:'pattern', pattern:[1,2]}, chord:'dom7b9',
   info:['Osiem dźwięków na przemian: półton, cały ton. Symetryczna — istnieją tylko 3 różne skale zmniejszone.',
         'Gra się ją na akordach dominantowych 7♭9 (także 13♭9, 7♯9) — tzw. skala dominantowa zmniejszona.']},
  {id:'dimwh', group:'other', name:'zmniejszona cały ton–półton', en:'Diminished (whole–half)', semis:[0,2,3,5,6,8,9,11], letters:[0,1,2,3,4,5,5,6], origin:{type:'pattern', pattern:[2,1]}, chord:'dim7',
   info:['Osiem dźwięków na przemian: cały ton, półton. Jej dźwięki 1–3–5–7 (i co drugi dźwięk) tworzą akordy zmniejszone septymowe.',
         'Gra się ją na akordzie zmniejszonym septymowym (dim7). Ciekawostka: Rimski-Korsakow używał jej tak często, że w Rosji nazywa się ją „skalą Rimskiego”.']},

  /* ── Messiaen ── */
  {id:'mess1', group:'messiaen', name:'1. modus Messiaena', en:'Messiaen mode 1', semis:[0,2,4,6,8,10], letters:[0,1,2,3,4,5], origin:{type:'pattern', pattern:[2]}, chord:'aug7', transp:2,
   info:['To skala całotonowa: wzór „cały ton” powtórzony 6 razy. Ma tylko 2 różne transpozycje.',
         'Messiaen uważał, że Debussy i Dukas wykorzystali ją już tak bardzo, że sam używał jej rzadko i raczej „ukrytej” w fakturze.', SK_MESSIAEN_INTRO]},
  {id:'mess2', group:'messiaen', name:'2. modus Messiaena', en:'Messiaen mode 2', semis:[0,1,3,4,6,7,9,10], letters:[0,1,2,2,3,4,5,6], origin:{type:'pattern', pattern:[1,2]}, chord:'dom7b9', transp:3,
   info:['To skala zmniejszona (oktatoniczna): półton, cały ton — na przemian. Ma 3 różne transpozycje.',
         'Jeden z ulubionych modusów Messiaena — brzmi m.in. w „Kwartecie na koniec czasu”. Wcześniej używali jej Rimski-Korsakow, Strawiński i Skriabin, a w jazzie gra się ją na akordach 7♭9.']},
  {id:'mess3', group:'messiaen', name:'3. modus Messiaena', en:'Messiaen mode 3', semis:[0,2,3,4,6,7,8,10,11], letters:[0,1,2,2,3,4,5,6,6], origin:{type:'pattern', pattern:[2,1,1]}, chord:null, transp:4,
   info:['Dziewięć dźwięków: cały ton, półton, półton — wzór powtórzony 3 razy. Dzieli oktawę na trzy równe części (co tercję wielką: c – e – gis). Ma 4 różne transpozycje.',
         'Obok 2. modusu najczęściej używany przez Messiaena; zawiera trzy akordy zwiększone i bogate, „opalizujące” współbrzmienia.']},
  {id:'mess4', group:'messiaen', name:'4. modus Messiaena', en:'Messiaen mode 4', semis:[0,1,2,5,6,7,8,11], letters:[0,1,1,3,3,4,5,6], origin:{type:'pattern', pattern:[1,1,3,1]}, chord:null, transp:6,
   info:['Osiem dźwięków: półton, półton, półtora tonu, półton — wzór powtórzony 2 razy (symetria co tryton). Ma 6 różnych transpozycji.',
         'Dużo półtonów obok siebie daje gęste, chromatyczne „klastery” — brzmi mrocznie i tajemniczo.']},
  {id:'mess5', group:'messiaen', name:'5. modus Messiaena', en:'Messiaen mode 5', semis:[0,1,5,6,7,11], letters:[0,1,3,3,4,6], origin:{type:'pattern', pattern:[1,4,1]}, chord:null, transp:6,
   info:['Sześć dźwięków: półton, dwa tony, półton — wzór powtórzony 2 razy. To „odchudzony” 4. modus. Ma 6 różnych transpozycji.',
         'Zawiera dwie kwarty zwiększone i dwie czyste kwinty — surowy, przejrzysty dźwięk.']},
  {id:'mess6', group:'messiaen', name:'6. modus Messiaena', en:'Messiaen mode 6', semis:[0,2,4,5,6,8,10,11], letters:[0,1,2,3,3,4,5,6], origin:{type:'pattern', pattern:[2,2,1,1]}, chord:null, transp:6,
   info:['Osiem dźwięków: cały ton, cały ton, półton, półton — wzór powtórzony 2 razy. Ma 6 różnych transpozycji.',
         'Łączy fragmenty skali całotonowej z półtonami — brzmi jak całotonowa, ale z wyraźniejszymi „punktami oparcia”.']},
  {id:'mess7', group:'messiaen', name:'7. modus Messiaena', en:'Messiaen mode 7', semis:[0,1,2,3,5,6,7,8,9,11], letters:[0,1,1,2,3,3,4,5,5,6], origin:{type:'pattern', pattern:[1,1,1,2,1]}, chord:null, transp:6,
   info:['Dziesięć dźwięków — najbogatszy modus: półton, półton, półton, cały ton, półton — wzór powtórzony 2 razy. Brakuje w nim tylko 2 dźwięków skali chromatycznej. Ma 6 różnych transpozycji.',
         'Daje ogromny wybór współbrzmień; Messiaen używał go rzadziej, bo jest bliski pełnej chromatyce.']}
];
const SK_BY_ID = {};
SK_SCALES.forEach(function(s){ SK_BY_ID[s.id] = s; });

/* Tonika do wyboru: wszystkie 17 popularnych zapisów. */
const SK_TONICS = [['C',''],['C','#'],['D','b'],['D',''],['D','#'],['E','b'],['E',''],['F',''],['F','#'],['G','b'],['G',''],['G','#'],['A','b'],['A',''],['A','#'],['H','b'],['H','']];

function skCap(s){ return s.charAt(0).toUpperCase()+s.slice(1); }
function skNoteName(n){ return bcStem(n.l, n.a); }
function skLetterAt(rootLetter, off){ return BC_LETTERS[(BC_LETTERS.indexOf(rootLetter)+off)%7]; }

/* Zapis skali od toniki (litera+znak) — null, jeśli wymagałaby
   potrójnych znaków. Zwraca dźwięki jednej oktawy (bez powtórzonej
   toniki). */
function skSpell(rootLetter, rootAcc, semis, letters){
  letters = letters || SK_DIATONIC_LETTERS;
  const rootPc = bcPc(rootLetter, rootAcc);
  const out = [];
  for(let i=0;i<semis.length;i++){
    const n = bcSpellNote(skLetterAt(rootLetter, letters[i]), (rootPc+semis[i])%12);
    if(!n) return null;
    out.push(n);
  }
  return out;
}

/* Rozkład na pięciolinii (o: 0 = oktawa razkreślna) + wysokości MIDI. */
const SK_ACC_SEMI = {'':0,'#':1,'##':2,'b':-1,'bb':-2};
function skLayout(notes, octaves, letters){
  letters = letters || SK_DIATONIC_LETTERS;
  const rootIdx = BC_LETTERS.indexOf(notes[0].l);
  const base = (octaves===2 && rootIdx>=4) ? -1 : 0; /* od g w górę — 2 oktawy zaczynamy niżej */
  const out = [];
  for(let oct=0; oct<octaves; oct++){
    notes.forEach(function(n, i){
      const o = base + oct + Math.floor((rootIdx+letters[i])/7);
      out.push({l:n.l, a:n.a, o:o, deg:i});
    });
  }
  out.push({l:notes[0].l, a:notes[0].a, o:base+octaves+Math.floor(rootIdx/7), deg:0});
  out.forEach(function(n){ n.midi = 60 + n.o*12 + BC_LETTER_PC[n.l] + SK_ACC_SEMI[n.a]; });
  return out;
}

/* ── Palcowanie ──
   Zasada nauczana na lekcjach: kciuk nie stoi na czarnym klawiszu,
   przekłada się go po 3. albo 4. palcu, grupy palców 1-2-3 i 1-2-3-4.
   Szukamy w cyklu jednej oktawy najlepszego rozmieszczenia kciuków
   (koszt: kciuk na czarnym, zbyt krótkie grupy; premia: kciuk tuż po
   czarnym klawiszu, kciuk na białej tonice), potem rozkładamy to na
   całą drogę. Lewa ręka = to samo w dół (lustrzanie). */
function skFingerCycle(black){
  const n = black.length;
  let best = null;
  for(let mask=1; mask<(1<<n); mask++){
    const S = [];
    for(let d=0; d<n; d++) if(mask & (1<<d)) S.push(d);
    let ok = true, cost = 0;
    for(let i=0;i<S.length;i++){
      const a = S[i], b = S[(i+1)%S.length];
      let g = (b-a+n)%n; if(g===0) g = n;
      if(g<2 || g>4){ ok = false; break; }
      cost += g===2 ? 1.5 : (g===4 ? 0.2 : 0);
      if(black[a]) cost += 10;
      if(black[(a-1+n)%n]) cost -= 0.4;
    }
    if(!ok) continue;
    if(!black[0] && S[0]!==0) cost += 1;
    /* remis: pierwsza grupa od toniki z 3 palców (1-2-3 | 1-2-3-4) */
    if(S[0]===0 && S.length>1) cost += 0.01*Math.abs(S[1]-3);
    if(!best || cost<best.cost) best = {cost:cost, S:S};
  }
  return best ? best.S : null;
}
function skFingerPath(black, total){
  const n = black.length;
  const S = skFingerCycle(black);
  if(!S) return null;
  const isThumb = function(p){ return S.indexOf(p%n)>=0; };
  const f = [];
  for(let p=0;p<=total;p++){
    let q = p, k = 0;
    while(!isThumb(q) && q>0){ q--; k++; }
    f[p] = isThumb(q) ? 1+k : null;
  }
  for(let p=0;p<S[0];p++) f[p] = 2+p; /* początek przed pierwszym kciukiem */
  if(f[total]===1) f[total] = f[total-1]+1;   /* ostatni dźwięk: kolejny palec zamiast kciuka */
  return f;
}
function skFingering(notes, octaves){
  const black = notes.map(function(n){ return [1,3,6,8,10].indexOf(bcPc(n.l,n.a))>=0; });
  const n = black.length, total = n*octaves;
  const rh = skFingerPath(black, total);
  const descBlack = [];
  for(let j=0;j<n;j++) descBlack.push(black[(n-j)%n]);
  const lhDesc = skFingerPath(descBlack, total);
  return {rh:rh, lh: lhDesc ? lhDesc.slice().reverse() : null};
}

/* ── Stan widoku ── */
let skTonic = ['C',''];
let skSelected = ['dorian','lydian','mixolydian'];
let skOctaves = 1;
let skHand = 'rh';
let skTempo = 380; /* ms na dźwięk */
let skAnimToken = 0;
let skDerivState = {}; /* scaleId → numer kroku animacji "jak powstała" */

function skTonicLabel(){ return skCap(bcStem(skTonic[0], skTonic[1])); }

/* ── Pięciolinia ── */
function skStaffSvg(cols, opts){
  opts = opts || {};
  const c = '#1e3a8a', SG = TON_SG, top = TON_STAFF_TOP, bot = TON_STAFF_TOP+4*SG;
  const clefW = SG*TON_CLEF.chMul*TON_CLEF.ratio;
  const stepX = opts.stepX || 40;
  const left = clefW + 30;
  const W = left + cols.length*stepX + 10;
  let body = '', minY = top, maxY = bot;
  for(let i=0;i<5;i++){ const ly = top+i*SG; body += '<line x1="6" y1="'+ly+'" x2="'+(W-6)+'" y2="'+ly+'" stroke="'+c+'" stroke-width="2"/>'; }
  const ch = SG*TON_CLEF.chMul, cw = ch*TON_CLEF.ratio;
  const cyClef = (top + TON_CLEF.refIdx*SG) - TON_CLEF.pct*ch;
  body += '<image href="'+TON_CLEF.url+'" x="8" y="'+cyClef.toFixed(1)+'" width="'+cw.toFixed(1)+'" height="'+ch.toFixed(1)+'" preserveAspectRatio="none"/>';
  /* Wspólna linia dla podpisów stopni — pod najniższą nutą/palcowaniem. */
  const lowestY = cols.reduce(function(m, col){ return Math.max(m, tonNoteY(col.note.l, col.note.o)); }, bot);
  const anyLh = cols.some(function(col){ return col.lh!=null; });
  const labelY = lowestY + SG*(anyLh ? 2.9 : 1.7);
  const lastAcc = {}; /* litera+oktawa → ostatni znak (do kasowników) */
  cols.forEach(function(col, i){
    const n = col.note;
    const cx = left + i*stepX + stepX/2;
    const slot = n.l+n.o;
    const showNatural = !n.a && lastAcc[slot];
    lastAcc[slot] = n.a || '';
    const y = tonNoteY(n.l, n.o);
    const color = col.color || c;
    let g = '';
    const lw = 11;
    if(y > bot + SG*0.5){ for(let ly=bot+SG; ly<=y+SG*0.3; ly+=SG) g += '<line x1="'+(cx-lw)+'" y1="'+ly+'" x2="'+(cx+lw)+'" y2="'+ly+'" stroke="'+c+'" stroke-width="1.8"/>'; }
    if(y < top - SG*0.5){ for(let ly=top-SG; ly>=y-SG*0.3; ly-=SG) g += '<line x1="'+(cx-lw)+'" y1="'+ly+'" x2="'+(cx+lw)+'" y2="'+ly+'" stroke="'+c+'" stroke-width="1.8"/>'; }
    if(n.a || showNatural){
      const sym = showNatural ? '♮' : (n.a==='bb' ? '𝄫' : tonAccSymbol(n.a));
      const gs = tonAccGlyphStyle(n.a==='bb' ? '♭' : sym);
      g += '<text x="'+(cx-15)+'" y="'+(y+gs.dy)+'" font-size="'+gs.size+'" font-weight="700" fill="'+color+'" text-anchor="middle">'+sym+'</text>';
    }
    g += '<ellipse cx="'+cx+'" cy="'+y.toFixed(1)+'" rx="7.2" ry="5.6" fill="'+color+'" transform="rotate(-18,'+cx+','+y.toFixed(1)+')"/>';
    if(col.crossed){
      g += '<line x1="'+(cx-11)+'" y1="'+(y-10)+'" x2="'+(cx+11)+'" y2="'+(y+10)+'" stroke="#dc2626" stroke-width="2.6"/>'+
           '<line x1="'+(cx-11)+'" y1="'+(y+10)+'" x2="'+(cx+11)+'" y2="'+(y-10)+'" stroke="#dc2626" stroke-width="2.6"/>';
    }
    if(col.ring){
      g += '<circle cx="'+cx+'" cy="'+y.toFixed(1)+'" r="12" fill="none" stroke="#d4af37" stroke-width="2.4"/>';
    }
    if(col.rh!=null){
      const fy = Math.min(y, top) - SG*1.3;
      g += '<text x="'+cx+'" y="'+fy.toFixed(1)+'" font-size="13" font-weight="800" fill="#d4af37" text-anchor="middle">'+col.rh+'</text>';
      if(fy-SG*0.8<minY) minY = fy-SG*0.8;
    }
    if(col.lh!=null){
      const fy = Math.max(y, bot) + SG*1.6;
      g += '<text x="'+cx+'" y="'+fy.toFixed(1)+'" font-size="13" font-weight="800" fill="#8a6d1a" text-anchor="middle">'+col.lh+'</text>';
      if(fy+SG*0.6>maxY) maxY = fy+SG*0.6;
    }
    if(col.label){
      const ly = labelY;
      g += '<text x="'+cx+'" y="'+ly.toFixed(1)+'" font-size="11.5" font-weight="800" fill="'+(col.labelColor||'#64748b')+'" text-anchor="middle" font-family="Georgia,serif">'+col.label+'</text>';
      if(ly+SG*0.6>maxY) maxY = ly+SG*0.6;
    }
    if(y-SG*1.6<minY) minY = y-SG*1.6;
    if(y+SG*1.6>maxY) maxY = y+SG*1.6;
    body += '<g class="sk-col" data-i="'+i+'"'+(opts.hidden ? ' style="opacity:0"' : '')+'>'+g+'</g>';
    /* Odstęp (cały ton / półton) między kolejnymi dźwiękami */
    if(opts.steps && i<cols.length-1){
      const st = cols[i+1].note.midi - n.midi;
      const lbl = st===1 ? '½' : (st===2 ? '1' : (st===3 ? '1½' : String(st/2)));
      const sy = Math.min(top, y, tonNoteY(cols[i+1].note.l, cols[i+1].note.o)) - SG*(col.rh!=null ? 2.6 : 1.3);
      body += '<text class="sk-step" data-i="'+i+'" x="'+(cx+stepX/2)+'" y="'+sy.toFixed(1)+'" font-size="11" font-weight="800" fill="'+(st===1?'#dc2626':(st===3?'#7c3aed':'#16a34a'))+'" text-anchor="middle"'+(opts.hidden ? ' style="opacity:0"' : '')+'>'+lbl+'</text>';
      if(sy-SG*0.8<minY) minY = sy-SG*0.8;
    }
  });
  const vbTop = Math.min(0, minY), vbBot = Math.max(bot+24, maxY);
  return '<svg viewBox="0 '+vbTop.toFixed(1)+' '+W.toFixed(1)+' '+(vbBot-vbTop).toFixed(1)+'" style="width:100%;max-width:'+Math.round(W*1.3)+'px;height:auto;display:block;margin:0 auto;">'+body+'</svg>';
}

/* ── Animacja: kolejne dźwięki pojawiają się (i brzmią) jeden po drugim ── */
function skAnimateStaff(container, midis, onDone){
  const token = ++skAnimToken;
  const cols = container.querySelectorAll('.sk-col');
  const steps = container.querySelectorAll('.sk-step');
  cols.forEach(function(g){ g.style.transition = 'opacity .25s'; g.style.opacity = '0'; });
  steps.forEach(function(g){ g.style.transition = 'opacity .25s'; g.style.opacity = '0'; });
  let i = 0;
  function next(){
    if(token!==skAnimToken) return;
    if(i>=cols.length){ if(onDone) onDone(); return; }
    cols[i].style.opacity = '1';
    if(i>0 && steps[i-1]) steps[i-1].style.opacity = '1';
    if(midis[i]!=null) bcPlayMidis([midis[i]], Math.max(0.25, skTempo/1000*1.3), 0);
    i++;
    setTimeout(next, skTempo);
  }
  next();
}
function skStopAnim(){ skAnimToken++; }

/* ── Akordy ze skali (dla skal 7-dźwiękowych) ── */
const SK_ROMAN = ['I','II','III','IV','V','VI','VII'];
/* Nazwa akordu po strukturze (tercje/kwinty/septymy) — działa też
   dla prymy z podwójnym znakiem (np. fisis w Dis-dur). */
function skFindChord(root, notes){
  const key = notes.map(function(n){ return n.l+n.a; }).sort().join(',');
  for(let i=0;i<BC_QUALITIES.length;i++){
    const q = BC_QUALITIES[i];
    if(q.components.length!==notes.length) continue;
    const built = bcBuildChord(root.l, root.a, q.components);
    if(built && built.map(function(n){ return n.l+n.a; }).sort().join(',')===key){
      return {rootLetter:root.l, rootAcc:root.a, quality:q, addOn:null, slashBass:null, notes:built};
    }
  }
  return null;
}
function skDiatonicChords(notes){
  if(notes.length!==7) return null;
  return notes.map(function(root, d){
    const tri = [0,2,4].map(function(k){ return notes[(d+k)%7]; });
    const sev = [0,2,4,6].map(function(k){ return notes[(d+k)%7]; });
    const triC = skFindChord(root, tri), sevC = skFindChord(root, sev);
    let roman = SK_ROMAN[d];
    if(triC){
      const q = triC.quality.id;
      if(q==='min') roman = roman.toLowerCase();
      else if(q==='dim') roman = roman.toLowerCase()+'°';
      else if(q==='aug') roman = roman+'+';
    } else roman = roman.toLowerCase()+'°°';
    return {roman:roman, tri:tri, sev:sev, triC:triC, sevC:sevC};
  });
}
function skChordLabel(chord, notes){
  if(chord) return bcRenderLabelHTML(chord, 'pl');
  return '<span class="sk-chord-raw">'+notes.map(skNoteName).join('–')+'</span>';
}

/* ── Porównanie z dur / moll od tej samej toniki ── */
function skCompare(scale){
  if(scale.semis.length!==7) return null;
  const isMajor3 = scale.semis[2]===4;
  const ref = isMajor3 ? SK_PARENTS.dur.semis : SK_PARENTS.moll.semis;
  const diffs = [];
  for(let i=0;i<7;i++){
    const d = scale.semis[i]-ref[i];
    if(d!==0) diffs.push({deg:i, sign: d>0 ? (d===1?'♯':'𝄪') : (d===-1?'♭':'𝄫')});
  }
  return {isMajor:isMajor3, diffs:diffs};
}

/* ── Animacja "jak powstała" — lista kroków ── */
function skDerivation(scale, rootLetter, rootAcc){
  const notes = skSpell(rootLetter, rootAcc, scale.semis, scale.letters);
  if(!notes) return null;
  const tonicName = skCap(skNoteName(notes[0]));
  const scaleName = tonicName+' '+scale.name;
  const steps = [];
  const fullCols = function(ns, extra){
    const lay = skLayout(ns, 1, extra && extra.letters);
    return lay.map(function(n, i){
      const col = {note:n, label: TON_ROMAN[i%ns.length]};
      if(extra && extra.colorOf) col.color = extra.colorOf(n, i);
      if(extra && extra.crossOf) col.crossed = extra.crossOf(n, i);
      if(extra && extra.ringOf) col.ring = extra.ringOf(n, i);
      return col;
    });
  };
  const o = scale.origin;
  if(o.type==='mode'){
    const par = SK_PARENTS[o.parent];
    const k = o.degree;
    const parentLetter = BC_LETTERS[(BC_LETTERS.indexOf(rootLetter)-k+7)%7];
    const parentRoot = bcSpellNote(parentLetter, (bcPc(rootLetter, rootAcc)-par.semis[k]+12)%12);
    const parentNotes = parentRoot ? skSpell(parentRoot.l, parentRoot.a, par.semis) : null;
    if(parentNotes){
      const parentName = par.name(skNoteName(parentNotes[0]));
      if(k===0){
        steps.push({caption:'Weź gamę '+parentName+'.', cols:fullCols(parentNotes), play:true});
        steps.push({caption:scaleName+' to dokładnie te same dźwięki — '+scale.name+' to po prostu inna nazwa tej skali.', cols:fullCols(notes, {colorOf:function(n,i){ return i===0||i===7 ? '#d4af37' : null; }}), play:false});
      } else {
        steps.push({caption:'Weź gamę '+parentName+'.', cols:fullCols(parentNotes), play:true});
        steps.push({caption:'Jej '+(k+1)+'. stopień to '+skNoteName(notes[0])+'. Zaznaczamy go…', cols:fullCols(parentNotes, {ringOf:function(n,i){ return i===k; }, colorOf:function(n,i){ return i===k ? '#d4af37' : null; }}), play:false});
        steps.push({caption:'…i gramy te same dźwięki, ale od '+skNoteName(notes[0])+' do '+skNoteName(notes[0])+'. Tak powstaje '+scaleName+'.', cols:fullCols(notes, {colorOf:function(n,i){ return i===0||i===7 ? '#d4af37' : null; }}), play:true, steps:true});
      }
    }
  } else if(o.type==='alter'){
    const baseSemis = o.base==='harm' ? SK_PARENTS.harm.semis : SK_PARENTS[o.base].semis;
    const baseName = o.base==='dur' ? tonicName+'-dur' : (o.base==='harm' ? skNoteName(notes[0])+'-moll harmoniczna' : skNoteName(notes[0])+'-moll naturalna');
    const baseNotes = skSpell(rootLetter, rootAcc, baseSemis);
    if(baseNotes){
      const changed = [];
      for(let i=0;i<7;i++) if(baseSemis[i]!==scale.semis[i]) changed.push(i);
      const desc = changed.map(function(i){
        return (scale.semis[i]>baseSemis[i] ? 'podwyższ ' : 'obniż ')+(i+1)+'. stopień ('+skNoteName(baseNotes[i])+' → '+skNoteName(notes[i])+')';
      }).join(', ');
      steps.push({caption:'Weź gamę '+baseName+'.', cols:fullCols(baseNotes), play:true});
      steps.push({caption:skCap(desc)+'.', cols:fullCols(baseNotes, {ringOf:function(n,i){ return changed.indexOf(i)>=0; }, colorOf:function(n,i){ return changed.indexOf(i)>=0 ? '#dc2626' : null; }}), play:false});
      steps.push({caption:'Tak powstaje '+scaleName+'.', cols:fullCols(notes, {colorOf:function(n,i){ return changed.indexOf(i%7)>=0 && i<7 ? '#dc2626' : null; }}), play:true, steps:true});
    }
  } else if(o.type==='remove'){
    const baseSemis = SK_PARENTS[o.base].semis;
    const baseNotes = skSpell(rootLetter, rootAcc, baseSemis);
    if(baseNotes){
      const baseName = o.base==='dur' ? tonicName+'-dur' : skNoteName(notes[0])+'-moll naturalna';
      steps.push({caption:'Weź gamę '+baseName+'.', cols:fullCols(baseNotes), play:true});
      steps.push({caption:'Usuń '+o.remove.map(function(i){ return (i+1)+'. ('+skNoteName(baseNotes[i])+')'; }).join(' i ')+' stopień — to dźwięki, które tworzą półtony.', cols:fullCols(baseNotes, {crossOf:function(n,i){ return o.remove.indexOf(i)>=0; }}), play:false});
      steps.push({caption:'Zostaje pięć dźwięków bez półtonów: '+scaleName+'.', cols:fullCols(notes, {letters:scale.letters}), play:true, steps:true});
    }
  } else if(o.type==='add'){
    const base = SK_BY_ID[o.base];
    const baseNotes = skSpell(rootLetter, rootAcc, base.semis, base.letters);
    if(baseNotes){
      const blueIdx = scale.semis.indexOf(o.add.semi);
      steps.push({caption:'Weź '+skNoteName(notes[0])+' '+base.name+'.', cols:fullCols(baseNotes, {letters:base.letters}), play:true});
      steps.push({caption:'Dodaj „blue note” — zmniejszoną kwintę ('+skNoteName(notes[blueIdx])+') między 4. a 5. stopniem. Tak powstaje '+scaleName+'.', cols:fullCols(notes, {letters:scale.letters, colorOf:function(n,i){ return i===blueIdx ? '#2563eb' : null; }, ringOf:function(n,i){ return i===blueIdx; }}), play:true, steps:true});
    }
  } else if(o.type==='pattern'){
    const stepWord = function(v){ return v===1 ? 'półton' : (v===2 ? 'cały ton' : (v===3 ? 'półtora tonu' : (v===4 ? 'dwa tony' : v/2+' tonu'))); };
    const pat = o.pattern.map(stepWord).join(', ');
    const reps = 12/o.pattern.reduce(function(a,b){ return a+b; }, 0);
    steps.push({caption:'Zaczynamy od '+skNoteName(notes[0])+' i idziemy w górę według stałego wzoru: '+pat+(o.pattern.length>1 ? ' — powtórzonego '+reps+' razy' : ' — i tak w kółko')+'.', cols:fullCols(notes, {letters:scale.letters}), play:true, steps:true});
    /* Granice powtórzeń wzoru — złote nuty */
    const patLen = o.pattern.length;
    steps.push({caption:'Złote nuty to początki kolejnych powtórzeń wzoru — dzielą oktawę na '+reps+' równe części. Dlatego skala jest symetryczna'+(scale.transp ? ' i ma tylko '+scale.transp+(scale.transp<=4 ? ' różne transpozycje' : ' różnych transpozycji') : '')+' — od tych złotych dźwięków wychodzą dokładnie te same dźwięki.', cols:fullCols(notes, {letters:scale.letters, colorOf:function(n,i){ return i%patLen===0 ? '#d4af37' : null; }, ringOf:function(n,i){ return i%patLen===0; }}), play:false, steps:true});
  }
  /* Ostatni krok: porównanie z dur/moll od tej samej toniki */
  const cmp = skCompare(scale);
  if(cmp && cmp.diffs.length){
    const refName = cmp.isMajor ? tonicName+'-dur' : skNoteName(notes[0])+'-moll';
    const refSemis = cmp.isMajor ? SK_PARENTS.dur.semis : SK_PARENTS.moll.semis;
    const refNotes = skSpell(rootLetter, rootAcc, refSemis);
    const diffDegs = cmp.diffs.map(function(d){ return d.deg; });
    const txt = cmp.diffs.map(function(d){ return d.sign+(d.deg+1)+(refNotes ? ' ('+skNoteName(notes[d.deg])+' zamiast '+skNoteName(refNotes[d.deg])+')' : ''); }).join(', ');
    steps.push({caption:'W porównaniu z '+refName+': '+txt+'. To te dźwięki nadają skali charakter.', cols:fullCols(notes, {colorOf:function(n,i){ return i<7 && diffDegs.indexOf(i)>=0 ? '#dc2626' : null; }, ringOf:function(n,i){ return i<7 && diffDegs.indexOf(i)>=0; }}), play:false});
  }
  return steps;
}

/* ── Render całego widoku ── */
function skRenderControls(){
  const tonics = document.getElementById('skTonicRow');
  if(tonics){
    tonics.innerHTML = SK_TONICS.map(function(t){
      const lbl = skCap(bcStem(t[0], t[1]));
      const act = t[0]===skTonic[0] && t[1]===skTonic[1];
      return '<button type="button" class="tonacje-opt-btn sk-tonic-btn'+(act?' active':'')+'" onclick="skSetTonic(\''+t[0]+'\',\''+t[1]+'\')">'+lbl+'</button>';
    }).join('');
  }
  const groups = document.getElementById('skScaleGroups');
  if(groups){
    groups.innerHTML = SK_GROUPS.map(function(g){
      const list = SK_SCALES.filter(function(s){ return s.group===g.id; });
      const allOn = list.every(function(s){ return skSelected.indexOf(s.id)>=0; });
      return '<div class="sk-group"><div class="sk-group-head"><span>'+g.name+'</span>'+
        '<button type="button" class="sk-mini-btn" onclick="skToggleGroup(\''+g.id+'\')">'+(allOn?'odznacz grupę':'zaznacz grupę')+'</button></div>'+
        '<div class="sk-chips">'+list.map(function(s){
          const on = skSelected.indexOf(s.id)>=0;
          return '<button type="button" class="sk-chip'+(on?' active':'')+'" onclick="skToggleScale(\''+s.id+'\')">'+s.name+'</button>';
        }).join('')+'</div></div>';
    }).join('');
  }
}

function skRenderCards(){
  const wrap = document.getElementById('skCards');
  if(!wrap) return;
  skStopAnim();
  if(!skSelected.length){ wrap.innerHTML = '<p class="ton-hint">Zaznacz co najmniej jedną skalę.</p>'; return; }
  const order = SK_SCALES.filter(function(s){ return skSelected.indexOf(s.id)>=0; });
  wrap.innerHTML = order.map(function(s){ return skCardHTML(s); }).join('');
  order.forEach(function(s){ if(skDerivState[s.id]!=null) skRenderDeriv(s.id, false); });
}

function skCardHTML(scale){
  const notes = skSpell(skTonic[0], skTonic[1], scale.semis, scale.letters);
  const title = skTonicLabel()+' '+scale.name;
  if(!notes){
    return '<div class="ton-detail-section sk-card"><h4>'+title+'</h4><p class="ton-hint">Od tego dźwięku ta skala wymagałaby potrójnych znaków chromatycznych — wybierz jego enharmoniczny odpowiednik (np. Cis zamiast Des).</p></div>';
  }
  const lay = skLayout(notes, skOctaves, scale.letters);
  const fing = skFingering(notes, skOctaves);
  const cols = lay.map(function(n, i){
    const col = {note:n};
    if(fing.rh && (skHand==='rh' || skHand==='both')) col.rh = fing.rh[i];
    if(fing.lh && (skHand==='lh' || skHand==='both')) col.lh = fing.lh[i];
    if(n.deg===0) col.color = '#1e3a8a';
    col.label = TON_ROMAN[n.deg] || String(n.deg+1);
    return col;
  });
  const stepsTxt = notes.map(function(n, i){
    const nextSemi = i<notes.length-1 ? scale.semis[i+1] : 12;
    const st = nextSemi - scale.semis[i];
    return st===1 ? '½' : (st===2 ? '1' : (st===3 ? '1½' : String(st/2)));
  }).join(' – ');
  const cmp = skCompare(scale);
  let cmpTxt = '';
  if(cmp){
    cmpTxt = cmp.diffs.length
      ? 'W porównaniu z '+(cmp.isMajor ? skTonicLabel()+'-dur' : skNoteName(notes[0])+'-moll')+': <b>'+cmp.diffs.map(function(d){ return d.sign+(d.deg+1); }).join(', ')+'</b>'
      : 'Identyczna z '+(cmp.isMajor ? skTonicLabel()+'-dur' : skNoteName(notes[0])+'-moll (naturalną)');
  }
  let chordHtml = '';
  if(scale.chord && BC_QUALITIES_BY_ID[scale.chord]){
    const q = BC_QUALITIES_BY_ID[scale.chord];
    const cn = bcBuildChord(notes[0].l, notes[0].a, q.components);
    if(cn){
      const chordInfo = {rootLetter:notes[0].l, rootAcc:notes[0].a, quality:q, addOn:null, slashBass:null, notes:cn};
      chordHtml = '<div class="sk-row"><span class="sk-row-lbl">Typowy akord:</span> <span class="sk-chord-lbl">'+bcRenderLabelHTML(chordInfo,'pl')+'</span> <span class="sk-dim">('+cn.map(skNoteName).join(' ')+')</span> '+
        '<button type="button" class="play-btn sk-play-small" onclick="skPlayTypicalChord(\''+scale.id+'\')">▶</button></div>';
    }
  }
  const diat = skDiatonicChords(notes);
  let chordsTable = '';
  if(diat){
    chordsTable = '<details class="sk-details"><summary>Akordy zbudowane z tej skali</summary><div class="sk-chord-grid">'+
      diat.map(function(d, i){
        return '<div class="sk-chord-cell" onclick="skPlayDiatonic(\''+scale.id+'\','+i+')" title="Kliknij, żeby usłyszeć">'+
          '<div class="sk-roman">'+d.roman+'</div>'+
          '<div class="sk-c3">'+skChordLabel(d.triC, d.tri)+'</div>'+
          '<div class="sk-c4">'+skChordLabel(d.sevC, d.sev)+'</div></div>';
      }).join('')+'</div><p class="ton-hint">Górny wiersz: trójdźwięki, dolny: czterodźwięki (z septymą). Kliknij akord, żeby go usłyszeć.</p></details>';
  }
  const info = scale.info.map(function(p){ return '<p>'+p+'</p>'; }).join('');
  return '<div class="ton-detail-section sk-card" id="sk-card-'+scale.id+'">'+
    '<div class="ton-section-head"><h4>'+title+' <span class="sk-en">'+skEnTonic()+' '+scale.en+'</span></h4></div>'+
    '<div class="bc-btn-row">'+
      '<button type="button" class="play-btn" onclick="skPlayScale(\''+scale.id+'\')">▶ Zagraj (animacja)</button>'+
      '<button type="button" class="play-btn sk-deriv-btn" onclick="skStartDeriv(\''+scale.id+'\')">✨ Jak powstała?</button>'+
    '</div>'+
    '<div class="sk-deriv" id="sk-deriv-'+scale.id+'" style="display:none;"></div>'+
    '<div class="ton-staff-wrap sk-staff" id="sk-staff-'+scale.id+'">'+skStaffSvg(cols)+'</div>'+
    '<div class="sk-facts">'+
      '<div class="sk-row"><span class="sk-row-lbl">Dźwięki:</span> '+notes.map(skNoteName).join(' ')+' '+skNoteName(notes[0])+'</div>'+
      '<div class="sk-row"><span class="sk-row-lbl">Budowa (tony):</span> '+stepsTxt+'</div>'+
      (cmpTxt ? '<div class="sk-row">'+cmpTxt+'</div>' : '')+
      chordHtml+
    '</div>'+
    chordsTable+
    '<div class="sk-info">'+info+'</div>'+
    skUsageHTML(scale, notes)+
  '</div>';
}

function skEnTonic(){
  const t = skTonic;
  return BC_EN_LETTER[t[0]]+(t[1]==='#'?'♯':(t[1]==='b'?'♭':''));
}

/* ── "Jak wykorzystać tę skalę" — praktyczne opracowanie ──
   Nad jakim akordem ją grać (z odsłuchem: akord trzymany + skala),
   skąd ją wziąć w zwykłej tonacji (dla modów), który dźwięk ją
   charakteryzuje, ćwiczenia (tercje, motyw) i wskazówki do improwizacji. */
function skBackingChord(scale, notes){
  if(scale.chord && BC_QUALITIES_BY_ID[scale.chord]){
    const cn = bcBuildChord(notes[0].l, notes[0].a, BC_QUALITIES_BY_ID[scale.chord].components);
    if(cn) return cn;
  }
  if(notes.length===7) return [0,2,4,6].map(function(k){ return notes[k]; });
  return [notes[0]];
}
function skCharDegrees(scale){
  const cmp = skCompare(scale);
  return cmp ? cmp.diffs.map(function(d){ return d.deg; }) : [];
}
function skMotifDegrees(scale, n){
  if(n===7){
    const ch = skCharDegrees(scale);
    const c = ch.length ? ch[ch.length-1] : 2;
    return [0,2,4,c+(c<4?7:0),4,2,1,0];
  }
  const up = []; for(let i=0;i<Math.min(n,5);i++) up.push(i);
  const down = up.slice(0,-1).reverse();
  return up.concat(down);
}
function skThirdsDegrees(n){
  const out = [];
  for(let i=0;i<n;i++){ out.push(i, i+2); }
  out.push(n);
  return out;
}
function skUsageHTML(scale, notes){
  const id = scale.id;
  const tonic = skNoteName(notes[0]);
  const backing = skBackingChord(scale, notes);
  const backingInfo = skFindChord(backing[0], backing);
  const backingLbl = backingInfo ? bcRenderLabelHTML(backingInfo,'pl') : backing.map(skNoteName).join('–');
  const items = [];
  items.push('<li><b>Posłuchaj koloru.</b> Lewa ręka trzyma akord <span class="sk-chord-lbl sk-inline">'+backingLbl+'</span> ('+backing.map(skNoteName).join(' ')+'), prawa gra skalę. '+
    '<button type="button" class="play-btn sk-play-small" onclick="skPlayOverChord(\''+id+'\',\'scale\')">▶ Akord + skala</button></li>');
  /* Mody: skąd je wziąć w zwykłej tonacji */
  const o = scale.origin;
  if(o.type==='mode' && o.degree>0){
    const par = SK_PARENTS[o.parent];
    const parentLetter = BC_LETTERS[(BC_LETTERS.indexOf(notes[0].l)-o.degree+7)%7];
    const parentRoot = bcSpellNote(parentLetter, (bcPc(notes[0].l, notes[0].a)-par.semis[o.degree]+12)%12);
    if(parentRoot){
      const parentName = par.name(skNoteName(parentRoot));
      items.push('<li><b>Skąd ją wziąć?</b> To te same dźwięki co '+parentName+'. Gdy grasz utwór w '+parentName+', a harmonia zatrzymuje się na akordzie z <b>'+(o.degree+1)+'. stopnia</b> ('+tonic+'), te same dźwięki grane „od '+tonic+'” to właśnie '+skCap(tonic)+' '+scale.name+' — nie musisz uczyć się nowych dźwięków, tylko innego „środka ciężkości”.'+
        (o.parent==='dur' && o.degree===1 ? ' Klasyczny przykład: kadencja II–V–I — na II gra się dorycką, na V miksolidyjską, na I jońską.' : '')+'</li>');
    }
  }
  /* Dźwięk charakterystyczny */
  const ch = skCharDegrees(scale);
  if(ch.length){
    items.push('<li><b>Podkreślaj dźwięk charakterystyczny:</b> '+ch.map(function(d){ return '<b>'+skNoteName(notes[d])+'</b> ('+(d+1)+'. stopień)'; }).join(', ')+
      ' — to on odróżnia tę skalę od zwykłego '+(skCompare(scale).isMajor ? 'duru' : 'molla')+'. Zatrzymuj się na nim w melodii, zaczynaj od niego frazy; bez niego skala brzmi jak zwykły dur/moll.</li>');
  } else if(scale.id==='blues'){
    items.push('<li><b>Blue note</b> ('+skNoteName(notes[3])+') graj przejściowo — w drodze między '+skNoteName(notes[2])+' a '+skNoteName(notes[4])+', nie zatrzymuj się na niej długo.</li>');
  } else if(o.type==='pattern'){
    items.push('<li><b>Myśl wzorem, nie dźwiękami:</b> skala jest symetryczna, więc ten sam motyw przesunięty o '+(o.pattern.reduce(function(a,b){ return a+b; },0)/2)+' '+(o.pattern.reduce(function(a,b){ return a+b; },0)===2 ? 'ton' : 'tony')+' w górę dalej pasuje — to typowy chwyt w jazzie i u Messiaena.</li>');
  } else if(o.type==='remove'){
    items.push('<li><b>Bez obaw o „złe” dźwięki:</b> w pentatonice nie ma półtonów, więc każdy dźwięk pasuje do akordu. Zacznij improwizację od samych tych dźwięków, w dowolnej kolejności i rytmie.</li>');
  }
  items.push('<li><b>Ćwiczenie 1 — w górę i w dół</b> z palcowaniem powyżej, najpierw każdą ręką osobno, potem razem; zacznij wolno (suwak tempa), równo jak metronom.</li>');
  const thirdsTxt = skThirdsDegrees(Math.min(notes.length,7)).slice(0,8).map(function(d){ return skNoteName(notes[d%notes.length]); });
  items.push('<li><b>Ćwiczenie 2 — tercjami:</b> '+thirdsTxt.slice(0,2).join('–')+', '+thirdsTxt.slice(2,4).join('–')+', '+thirdsTxt.slice(4,6).join('–')+'… — uczy „widzieć” akordy w skali. '+
    '<button type="button" class="play-btn sk-play-small" onclick="skPlayExercise(\''+id+'\',\'thirds\')">▶ Posłuchaj</button></li>');
  items.push('<li><b>Ćwiczenie 3 — motyw:</b> krótka fraza oparta na dźwiękach skali'+(ch.length ? ' z dźwiękiem charakterystycznym' : '')+', zagrana na tle akordu. Powtórz ją, potem zmieniaj rytm i kolejność dźwięków. '+
    '<button type="button" class="play-btn sk-play-small" onclick="skPlayExercise(\''+id+'\',\'motif\')">▶ Motyw na tle akordu</button></li>');
  items.push('<li><b>Improwizacja:</b> lewa ręka powtarza akord (albo sam bas '+tonic+'), prawa improwizuje dźwiękami skali. Zaczynaj i kończ frazy na '+tonic+' albo na dźwiękach akordu; dźwięki spoza akordu traktuj jak „przejścia”.</li>');
  return '<details class="sk-details sk-usage"><summary>Jak wykorzystać tę skalę — ćwiczenia i wskazówki</summary>'+
    '<ol class="sk-usage-list">'+items.join('')+'</ol>'+
    '<div class="ton-staff-wrap sk-ex-staff" id="sk-ex-'+id+'"></div></details>';
}
function skPlayOverChord(id, kind){
  const s = SK_BY_ID[id];
  const notes = skScaleNotes(id);
  if(!s || !notes) return;
  const backing = skBackingChord(s, notes);
  const len = skOctaves*notes.length+1;
  bcPlayMidis(bcVoiceNotes(backing, null).map(function(m){ return m-12; }), len*skTempo/1000+0.8, 0.02);
  setTimeout(function(){ skPlayScale(id); }, 350);
}
function skPlayExercise(id, kind){
  const s = SK_BY_ID[id];
  const notes = skScaleNotes(id);
  const box = document.getElementById('sk-ex-'+id);
  if(!s || !notes || !box) return;
  const lay = skLayout(notes, 2, s.letters);
  const n = notes.length;
  const degs = kind==='thirds' ? skThirdsDegrees(Math.min(n,7)).filter(function(d){ return d<=n+2; }) : skMotifDegrees(s, n);
  const cols = degs.map(function(d){ return {note: lay[Math.min(d, lay.length-1)]}; });
  box.innerHTML = skStaffSvg(cols, {hidden:true});
  if(kind==='motif'){
    const backing = skBackingChord(s, notes);
    bcPlayMidis(bcVoiceNotes(backing, null).map(function(m){ return m-12; }), cols.length*skTempo/1000+0.8, 0.02);
  }
  setTimeout(function(){ skAnimateStaff(box, cols.map(function(c){ return c.note.midi; })); }, kind==='motif' ? 350 : 0);
}

/* ── Akcje ── */
function skSetTonic(l, a){ skTonic = [l, a]; skDerivState = {}; skRenderControls(); skRenderCards(); }
function skToggleScale(id){
  const i = skSelected.indexOf(id);
  if(i>=0) skSelected.splice(i,1); else skSelected.push(id);
  skRenderControls(); skRenderCards();
}
function skToggleGroup(gid){
  const ids = SK_SCALES.filter(function(s){ return s.group===gid; }).map(function(s){ return s.id; });
  const allOn = ids.every(function(id){ return skSelected.indexOf(id)>=0; });
  if(allOn) skSelected = skSelected.filter(function(id){ return ids.indexOf(id)<0; });
  else ids.forEach(function(id){ if(skSelected.indexOf(id)<0) skSelected.push(id); });
  skRenderControls(); skRenderCards();
}
function skSelectAll(on){
  skSelected = on ? SK_SCALES.map(function(s){ return s.id; }) : [];
  skRenderControls(); skRenderCards();
}
function skSetOctaves(n){
  skOctaves = n;
  document.querySelectorAll('#skOctRow .tonacje-opt-btn').forEach(function(b){ b.classList.toggle('active', parseInt(b.dataset.oct,10)===n); });
  skRenderCards();
}
function skSetHand(h){
  skHand = h;
  document.querySelectorAll('#skHandRow .tonacje-opt-btn').forEach(function(b){ b.classList.toggle('active', b.dataset.hand===h); });
  skRenderCards();
}
function skSetTempo(v){
  skTempo = 1100 - parseInt(v,10); /* suwak: w prawo = szybciej */
}

function skScaleNotes(id){
  const s = SK_BY_ID[id];
  return s ? skSpell(skTonic[0], skTonic[1], s.semis, s.letters) : null;
}
function skPlayScale(id, onDone){
  const s = SK_BY_ID[id];
  const notes = skScaleNotes(id);
  const staff = document.getElementById('sk-staff-'+id);
  if(!notes || !staff){ if(onDone) onDone(); return; }
  const lay = skLayout(notes, skOctaves, s.letters);
  staff.scrollIntoView({behavior:'smooth', block:'nearest'});
  skAnimateStaff(staff, lay.map(function(n){ return n.midi; }), onDone);
}
/* Wszystkie zaznaczone skale po kolei */
function skPlayAll(){
  const order = SK_SCALES.filter(function(s){ return skSelected.indexOf(s.id)>=0; }).map(function(s){ return s.id; });
  let i = 0;
  function next(){
    if(i>=order.length) return;
    const id = order[i++];
    const tokenBefore = skAnimToken+1;
    skPlayScale(id, function(){ if(skAnimToken===tokenBefore) setTimeout(next, 500); });
  }
  next();
}
function skPlayTypicalChord(id){
  const s = SK_BY_ID[id];
  const notes = skScaleNotes(id);
  if(!s || !notes || !s.chord) return;
  const q = BC_QUALITIES_BY_ID[s.chord];
  const cn = bcBuildChord(notes[0].l, notes[0].a, q.components);
  if(cn) bcPlayMidis(bcVoiceNotes(cn, null).map(function(m){ return m+12; }), 1.6);
}
function skPlayDiatonic(id, d){
  const notes = skScaleNotes(id);
  if(!notes || notes.length!==7) return;
  const sev = [0,2,4,6].map(function(k){ return notes[(d+k)%7]; });
  bcPlayMidis(bcVoiceNotes(sev, null).map(function(m){ return m+12; }), 1.4);
}

/* ── "Jak powstała" ── */
function skStartDeriv(id){
  skDerivState[id] = 0;
  skRenderDeriv(id, true);
}
function skDerivStep(id, delta){
  const steps = skDerivation(SK_BY_ID[id], skTonic[0], skTonic[1]) || [];
  const cur = skDerivState[id]||0;
  skDerivState[id] = Math.max(0, Math.min(steps.length-1, cur+delta));
  skRenderDeriv(id, true);
}
function skCloseDeriv(id){
  delete skDerivState[id];
  skStopAnim();
  const el = document.getElementById('sk-deriv-'+id);
  if(el){ el.style.display = 'none'; el.innerHTML = ''; }
}
function skRenderDeriv(id, animate){
  const el = document.getElementById('sk-deriv-'+id);
  if(!el) return;
  const steps = skDerivation(SK_BY_ID[id], skTonic[0], skTonic[1]);
  if(!steps || !steps.length){ el.style.display = 'none'; return; }
  const k = Math.min(skDerivState[id]||0, steps.length-1);
  const st = steps[k];
  el.style.display = 'flex';
  el.innerHTML =
    '<div class="sk-deriv-head"><b>Jak powstała?</b> <span class="sk-dim">krok '+(k+1)+' z '+steps.length+'</span>'+
      '<button type="button" class="sk-mini-btn" onclick="skCloseDeriv(\''+id+'\')">✕</button></div>'+
    '<p class="sk-deriv-cap">'+st.caption+'</p>'+
    '<div class="ton-staff-wrap sk-deriv-staff">'+skStaffSvg(st.cols, {hidden: animate && st.play, steps: st.steps})+'</div>'+
    '<div class="bc-btn-row">'+
      '<button type="button" class="tonacje-opt-btn" onclick="skDerivStep(\''+id+'\',-1)"'+(k===0?' disabled':'')+'>◀ Wstecz</button>'+
      '<button type="button" class="play-btn" onclick="skReplayDeriv(\''+id+'\')">▶ Zagraj</button>'+
      (k<steps.length-1
        ? '<button type="button" class="tonacje-opt-btn active" onclick="skDerivStep(\''+id+'\',1)">Dalej ▶</button>'
        : '<button type="button" class="tonacje-opt-btn" onclick="skStartDeriv(\''+id+'\')">⟳ Od początku</button>')+
    '</div>';
  if(animate && st.play) skReplayDeriv(id);
}
function skReplayDeriv(id){
  const el = document.getElementById('sk-deriv-'+id);
  const steps = skDerivation(SK_BY_ID[id], skTonic[0], skTonic[1]);
  if(!el || !steps) return;
  const st = steps[Math.min(skDerivState[id]||0, steps.length-1)];
  const staff = el.querySelector('.sk-deriv-staff');
  skAnimateStaff(staff, st.cols.map(function(c){ return c.note.midi; }));
}

/* ── Przełączanie widoku w "Wyświetl tonacje" ── */
let tonPane = 'cof'; /* 'cof' | 'scales' */
function tonSetPane(p){
  tonPane = p;
  document.querySelectorAll('#tonPaneRow .tonacje-opt-btn').forEach(function(b){ b.classList.toggle('active', b.dataset.pane===p); });
  document.getElementById('tonCofPane').style.display = p==='cof' ? 'flex' : 'none';
  document.getElementById('skalePane').style.display = p==='scales' ? 'flex' : 'none';
  if(p==='scales'){ skRenderControls(); skRenderCards(); }
  else skStopAnim();
}
