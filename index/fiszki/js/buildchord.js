/* ═══════════════════════════════════════
   buildchord.js – podtryb "Zbuduj akord": pokazuje nazwę akordu
   (dur/moll/zmniejszony/zwiększony, po polsku lub angielsku) i każe
   wskazać jego dźwięki — klikając na klawiaturze pianina (sprawdzane
   enharmonicznie, bo klawisz fizyczny nie niesie informacji o pisowni)
   albo wpisując nazwy dźwięków po polsku (sprawdzane z dokładną,
   poprawną pisownią — np. "cis" a nie "des" dla tercji A-dur).
   ═══════════════════════════════════════ */

const BC_LETTERS = ['C','D','E','F','G','A','H'];
const BC_LETTER_PC = {C:0,D:2,E:4,F:5,G:7,A:9,H:11};
const BC_EN_LETTER = {C:'C',D:'D',E:'E',F:'F',G:'G',A:'A',H:'B'};

/* Każdy składnik akordu to {idx, semi}: idx = numer "piętra" w stosie
   tercji licząc literami (0=prymes,1=tercja,2=kwinta,3=septyma,
   4=nona/sekunda,5=undecyma/kwarta,6=tercdecyma/seksta — ta sama litera
   co 2/4/6 stopień, bo w zapisie bez oktaw liczy się tylko wysokość mod
   12), semi = docelowa wysokość w półtonach od prymy (już zredukowana
   mod 12, więc np. nona = taki sam offset jak sekunda). Litera dla idx
   wychodzi zawsze inna (0..6 to pełny, jednorazowy obieg 7 liter). */
const BC_BASIC_QUALITIES = [
  {id:'maj', tier:'basic', components:[{idx:0,semi:0},{idx:1,semi:4},{idx:2,semi:7}], plWord:'dur',          enSuffix:''},
  {id:'min', tier:'basic', components:[{idx:0,semi:0},{idx:1,semi:3},{idx:2,semi:7}], plWord:'moll',         enSuffix:'m'},
  {id:'dim', tier:'basic', components:[{idx:0,semi:0},{idx:1,semi:3},{idx:2,semi:6}], plWord:'zmniejszony',  enSuffix:'dim'},
  {id:'aug', tier:'basic', components:[{idx:0,semi:0},{idx:1,semi:4},{idx:2,semi:8}], plWord:'zwiększony',   enSuffix:'aug'}
];
/* Akordy zaawansowane (septymowe, z napięciami, sus, alt...) — nazwa
   zawsze w formie uniwersalnego symbolu jazzowego (tak samo po polsku
   i angielsku, różni się tylko zapis prymy: cis/C#, h/B...). */
const BC_ADV_QUALITIES = [
  {id:'dom7',    tier:'adv', enSuffix:'7',           components:[{idx:0,semi:0},{idx:1,semi:4},{idx:2,semi:7},{idx:3,semi:10}]},
  {id:'maj7',    tier:'adv', enSuffix:'maj7',        components:[{idx:0,semi:0},{idx:1,semi:4},{idx:2,semi:7},{idx:3,semi:11}]},
  {id:'m7',      tier:'adv', enSuffix:'m7',          components:[{idx:0,semi:0},{idx:1,semi:3},{idx:2,semi:7},{idx:3,semi:10}]},
  {id:'dim7',    tier:'adv', enSuffix:'dim7',        components:[{idx:0,semi:0},{idx:1,semi:3},{idx:2,semi:6},{idx:3,semi:9}]},
  {id:'m7b5',    tier:'adv', enSuffix:'m7b5',        components:[{idx:0,semi:0},{idx:1,semi:3},{idx:2,semi:6},{idx:3,semi:10}]},
  {id:'mMaj7',   tier:'adv', enSuffix:'m(maj7)', noStack:true, components:[{idx:0,semi:0},{idx:1,semi:3},{idx:2,semi:7},{idx:3,semi:11}]},
  {id:'aug7',    tier:'adv', enSuffix:'7#5',         components:[{idx:0,semi:0},{idx:1,semi:4},{idx:2,semi:8},{idx:3,semi:10}]},
  {id:'six',     tier:'adv', enSuffix:'6',           components:[{idx:0,semi:0},{idx:1,semi:4},{idx:2,semi:7},{idx:6,semi:9}]},
  {id:'m6',      tier:'adv', enSuffix:'m6',          components:[{idx:0,semi:0},{idx:1,semi:3},{idx:2,semi:7},{idx:6,semi:9}]},
  {id:'dom9',    tier:'adv', enSuffix:'9',    stackSuffix:'7 9',     components:[{idx:0,semi:0},{idx:1,semi:4},{idx:2,semi:7},{idx:3,semi:10},{idx:4,semi:2}]},
  {id:'maj9',    tier:'adv', enSuffix:'maj9', stackSuffix:'maj7 9',  components:[{idx:0,semi:0},{idx:1,semi:4},{idx:2,semi:7},{idx:3,semi:11},{idx:4,semi:2}]},
  {id:'m9',      tier:'adv', enSuffix:'m9',   stackSuffix:'m7 9',    components:[{idx:0,semi:0},{idx:1,semi:3},{idx:2,semi:7},{idx:3,semi:10},{idx:4,semi:2}]},
  {id:'dom7b9',  tier:'adv', enSuffix:'7b9',         components:[{idx:0,semi:0},{idx:1,semi:4},{idx:2,semi:7},{idx:3,semi:10},{idx:4,semi:1}]},
  {id:'dom7s9',  tier:'adv', enSuffix:'7#9',         components:[{idx:0,semi:0},{idx:1,semi:4},{idx:2,semi:7},{idx:3,semi:10},{idx:4,semi:3}]},
  {id:'maj7s11', tier:'adv', enSuffix:'maj7#11',     components:[{idx:0,semi:0},{idx:1,semi:4},{idx:2,semi:7},{idx:3,semi:11},{idx:5,semi:6}]},
  {id:'dom7s11', tier:'adv', enSuffix:'7#11',        components:[{idx:0,semi:0},{idx:1,semi:4},{idx:2,semi:7},{idx:3,semi:10},{idx:5,semi:6}]},
  {id:'dom7b13', tier:'adv', enSuffix:'7b13',        components:[{idx:0,semi:0},{idx:1,semi:4},{idx:2,semi:7},{idx:3,semi:10},{idx:6,semi:8}]},
  {id:'sus2',    tier:'adv', enSuffix:'sus2',        components:[{idx:0,semi:0},{idx:4,semi:2},{idx:2,semi:7}]},
  {id:'sus4',    tier:'adv', enSuffix:'sus4',        components:[{idx:0,semi:0},{idx:5,semi:5},{idx:2,semi:7}]},
  {id:'dom7sus4',tier:'adv', enSuffix:'7sus4',       components:[{idx:0,semi:0},{idx:5,semi:5},{idx:2,semi:7},{idx:3,semi:10}]},
  {id:'susb9',   tier:'adv', enSuffix:'sus4(b9)',    components:[{idx:0,semi:0},{idx:5,semi:5},{idx:3,semi:10},{idx:4,semi:1}]},
  {id:'sus4add9',tier:'adv', enSuffix:'sus4(add9)',  components:[{idx:0,semi:0},{idx:5,semi:5},{idx:2,semi:7},{idx:4,semi:2}]},
  {id:'alt',     tier:'adv', enSuffix:'7alt',        components:[{idx:0,semi:0},{idx:1,semi:4},{idx:3,semi:10},{idx:4,semi:1},{idx:5,semi:6},{idx:6,semi:8}]}
];
/* Opcjonalna dodatkowa "doczepiona" nuta (jak w "Cmaj7(add13)" albo
   "Bm(maj7)(add9)") — losowana tylko gdy jej idx NIE koliduje z żadnym
   składnikiem bazowego akordu. */
const BC_ADD_TENSIONS = [
  {idx:4, semi:2, label:'add9'},
  {idx:4, semi:1, label:'addb9'},
  {idx:4, semi:3, label:'add#9'},
  {idx:5, semi:5, label:'add11'},
  {idx:5, semi:6, label:'add#11'},
  {idx:6, semi:9, label:'add13'},
  {idx:6, semi:8, label:'addb13'}
];
const BC_QUALITIES = BC_BASIC_QUALITIES.concat(BC_ADV_QUALITIES);
const BC_QUALITIES_BY_ID = {};
BC_QUALITIES.forEach(function(q){ BC_QUALITIES_BY_ID[q.id]=q; });

/* ── Pisownia dźwięków (litera + znak chromatyczny → stem "cis"/"es"/"b"...) ── */
function bcStem(letter, acc){
  const lower = letter.toLowerCase();
  if(acc==='#') return lower+'is';
  if(acc==='##') return lower+'isis';
  if(acc==='b'){
    if(letter==='H') return 'b';
    if(letter==='E') return 'es';
    if(letter==='A') return 'as';
    return lower+'es';
  }
  if(acc==='bb'){
    if(letter==='H') return 'heses';
    if(letter==='E') return 'eses';
    if(letter==='A') return 'asas';
    return lower+'eses';
  }
  return lower;
}

function bcPc(letter, acc){
  let pc = BC_LETTER_PC[letter];
  if(acc==='#') pc+=1; else if(acc==='##') pc+=2;
  else if(acc==='b') pc-=1; else if(acc==='bb') pc-=2;
  return ((pc%12)+12)%12;
}

/* Dobiera literę + znak tak, żeby trafić w zadaną wysokość (targetPc),
   zachowując poprawny zapis tercjowy (nigdy nie zamienia litery na inną
   enharmonicznie równoważną). Zwraca null, gdy wymagałoby to więcej niż
   podwójnego krzyżyka/bemola — taki akord jest odrzucany przy losowaniu. */
function bcSpellNote(letter, targetPc){
  const naturalPc = BC_LETTER_PC[letter];
  let d = ((targetPc - naturalPc) % 12 + 12) % 12;
  if(d>6) d -= 12;
  const map = {'-2':'bb','-1':'b','0':'','1':'#','2':'##'};
  if(!(String(d) in map)) return null;
  return {l:letter, a:map[String(d)]};
}

function bcBuildChord(rootLetter, rootAcc, components){
  const rootIdx = BC_LETTERS.indexOf(rootLetter);
  const rootPc = bcPc(rootLetter, rootAcc);
  const out = [];
  for(let i=0;i<components.length;i++){
    const comp = components[i];
    const letter = BC_LETTERS[(rootIdx + comp.idx*2) % 7];
    const targetPc = ((rootPc + comp.semi) % 12 + 12) % 12;
    const spelled = bcSpellNote(letter, targetPc);
    if(!spelled) return null;
    out.push(spelled);
  }
  return out;
}

/* Akord "ze slashem" (np. "Bsus4(add9)/A"): bas pod spodem, albo jeden z
   dźwięków, które akord już ma (zwykły przewrót — nic nowego do zagrania,
   tylko inaczej podpisane), albo "obcy" bas spoza akordu (2. albo 4.
   stopień od prymy, pierwszy wolny slot) — wtedy trzeba go też zagrać. */
function bcPickSlashBass(rootLetter, rootAcc, components, notes){
  if(Math.random() >= 0.35) return null;
  const useForeign = Math.random() < 0.4;
  if(useForeign){
    const usedIdx = components.map(function(c){ return c.idx; });
    const rootIdx = BC_LETTERS.indexOf(rootLetter);
    const rootPc = bcPc(rootLetter, rootAcc);
    const candidates = [];
    if(usedIdx.indexOf(4)<0) candidates.push({idx:4, semi:2});
    if(usedIdx.indexOf(5)<0) candidates.push({idx:5, semi:5});
    if(candidates.length){
      const pick = candidates[Math.floor(Math.random()*candidates.length)];
      const letter = BC_LETTERS[(rootIdx + pick.idx*2) % 7];
      const targetPc = ((rootPc + pick.semi) % 12 + 12) % 12;
      const spelled = bcSpellNote(letter, targetPc);
      if(spelled) return {note:spelled, foreign:true};
    }
  }
  const nonRootNotes = notes.slice(1);
  if(!nonRootNotes.length) return null;
  const pick = nonRootNotes[Math.floor(Math.random()*nonRootNotes.length)];
  return {note:pick, foreign:false};
}

let bcDifficulty = 'adv'; /* 'basic' | 'adv' */

function bcRandomChord(){
  const pool = bcDifficulty==='basic' ? BC_BASIC_QUALITIES : BC_ADV_QUALITIES;
  for(let attempt=0; attempt<300; attempt++){
    const rootLetter = BC_LETTERS[Math.floor(Math.random()*BC_LETTERS.length)];
    const accPool = ['','','#','b']; /* naturalne trafiają się 2x częściej */
    const rootAcc = accPool[Math.floor(Math.random()*accPool.length)];
    const quality = pool[Math.floor(Math.random()*pool.length)];
    let addOn = null;
    if(bcDifficulty==='adv' && Math.random()<0.35){
      const usedIdx = quality.components.map(function(c){ return c.idx; });
      const compatible = BC_ADD_TENSIONS.filter(function(t){ return usedIdx.indexOf(t.idx)<0; });
      if(compatible.length) addOn = compatible[Math.floor(Math.random()*compatible.length)];
    }
    const components = addOn ? quality.components.concat([{idx:addOn.idx, semi:addOn.semi}]) : quality.components;
    const notes = bcBuildChord(rootLetter, rootAcc, components);
    /* Odrzuć, jeśli dwa różne "piętra" akordu (np. zmniejszona kwinta i
       dostawiona #11) trafiają enharmonicznie w ten sam klawisz — na
       pianinie nie da się tego pokazać jako dwóch odrębnych dźwięków,
       a w ćwiczeniu tylko myli. */
    if(notes){
      const pcs = notes.map(function(n){ return bcPc(n.l,n.a); });
      const uniquePcs = new Set(pcs);
      if(uniquePcs.size === notes.length){
        let slashBass = bcPickSlashBass(rootLetter, rootAcc, components, notes);
        let finalNotes = notes;
        if(slashBass && slashBass.foreign){
          const withBass = notes.concat([slashBass.note]);
          const bassPcs = withBass.map(function(n){ return bcPc(n.l,n.a); });
          if(new Set(bassPcs).size === withBass.length) finalNotes = withBass;
          else slashBass = null; /* dublowałoby wysokość już obecną — porzuć bas tej rundy */
        }
        return {rootLetter:rootLetter, rootAcc:rootAcc, quality:quality, addOn:addOn, slashBass:slashBass, notes:finalNotes};
      }
    }
  }
  return {rootLetter:'C', rootAcc:'', quality:BC_BASIC_QUALITIES[0], addOn:null, slashBass:null, notes:bcBuildChord('C','',BC_BASIC_QUALITIES[0].components)};
}

/* Dla akordów podstawowych (dur/moll/zmniejszony/zwiększony) — pełne
   polskie słowo, tak jak uczy się tego w szkole muzycznej. Dla
   zaawansowanych — uniwersalny symbol jazzowy, różni się tylko zapis
   prymy (cis/C#, h/B...); prymę "b" (h obniżone) celowo zostawiamy małą
   literą nawet w pozycji "symbolu", żeby nie pomylić jej z angielskim B. */
function bcNoteSymbolPL(note){
  const stem = bcStem(note.l, note.a);
  return stem==='b' ? 'b' : stem.charAt(0).toUpperCase()+stem.slice(1);
}
function bcNoteSymbolEN(note){
  const accSym = note.a==='#' ? '#' : (note.a==='b' ? 'b' : '');
  return BC_EN_LETTER[note.l]+accSym;
}
function bcSlashSuffix(chordInfo, lang){
  if(!chordInfo.slashBass) return '';
  return '/'+(lang==='pl' ? bcNoteSymbolPL(chordInfo.slashBass.note) : bcNoteSymbolEN(chordInfo.slashBass.note));
}

/* Dla akordów podstawowych (dur/moll/zmniejszony/zwiększony — zostają
   pełnym polskim słowem) i dla "noStack" (m(maj7), gdzie nawias znaczy
   coś innego niż napięcie) — cała gotowa nazwa, bez rozkładania na
   stos. Osobna funkcja, żeby bcChordNamePL/EN i bcChordLabelParts nie
   wołały się nawzajem w kółko. */
function bcBasicFullName(chordInfo, lang){
  const stem = bcStem(chordInfo.rootLetter, chordInfo.rootAcc);
  const q = chordInfo.quality;
  const slash = bcSlashSuffix(chordInfo, lang);
  if(lang==='pl'){
    if(q.tier==='basic'){
      if(q.id==='maj') return stem.charAt(0).toUpperCase()+stem.slice(1)+'-dur'+slash;
      if(q.id==='min') return stem+'-moll'+slash;
      return stem+' '+q.plWord+slash;
    }
    /* Po polsku moll = mała litera prymy, bez "m" (np. "h(maj7)"). */
    const isMinor = bcIsMinorSuffix(q.enSuffix);
    const symStem = (isMinor || stem==='b') ? stem : stem.charAt(0).toUpperCase()+stem.slice(1);
    const suffix = (isMinor ? q.enSuffix.slice(1) : q.enSuffix) + (chordInfo.addOn ? '('+chordInfo.addOn.label+')' : '');
    return symStem+suffix+slash;
  }
  const enLetter = BC_EN_LETTER[chordInfo.rootLetter];
  const accSym = chordInfo.rootAcc==='#' ? '#' : (chordInfo.rootAcc==='b' ? 'b' : '');
  const suffix = q.tier==='basic' ? q.enSuffix : q.enSuffix + (chordInfo.addOn ? '('+chordInfo.addOn.label+')' : '');
  return enLetter+accSym+suffix+slash;
}

/* Wersje "płaskiego tekstu" (do zdań z informacją zwrotną, "Nazwij
   akord" itd.) — dla akordów zaawansowanych po prostu spłaszczają ten
   sam, poprawnie zlokalizowany wynik co stos w bcRenderLabelHTML
   (usuwając znaczniki <span>), więc obie wersje zawsze się zgadzają. */
function bcChordNamePL(chordInfo){
  const q = chordInfo.quality;
  if(q.tier==='basic' || q.noStack) return bcBasicFullName(chordInfo, 'pl');
  return bcUnescapeHtml(bcRenderLabelHTML(chordInfo, 'pl').replace(/<[^>]+>/g, ''));
}
function bcChordNameEN(chordInfo){
  return bcBasicFullName(chordInfo, 'en');
}

/* Mały stos cyfr to wyłącznie polska konwencja — angielski symbol
   jazzowy zapisuje wszystko w jednej linii (np. "Cb7(addb13)"). */
function bcUsesStack(chordInfo, lang){
  return lang==='pl' && chordInfo.quality.tier!=='basic' && !chordInfo.quality.noStack;
}

function bcSymbolRootPL(chordInfo){
  return bcNoteSymbolPL({l:chordInfo.rootLetter, a:chordInfo.rootAcc});
}
function bcSymbolRootEN(chordInfo){
  return bcNoteSymbolEN({l:chordInfo.rootLetter, a:chordInfo.rootAcc});
}

/* Wyciąga z tekstu zapisu wszystkie "piętra z cyframi" (7/9/11/13,
   ewentualnie z poprzedzającym krzyżykiem/bemolem) — np. z "7#9" wyjdą
   7 i ♯9, z "maj7#11" wyjdzie "maj" (zostaje w tekście) oraz 7 i ♯11.
   Reszta (słowny człon — m/dim/aug/sus/maj/alt...) zostaje jako zwykły,
   niewielki tekst obok prymy. */
function bcParseNumberTokens(str){
  /* Tylko prawdziwe "napięcia" (7/9/11/13, ew. w nawiasie/"add") trafiają
     do stosu — 2/4/5/6 (sus2, sus4, m7b5, akord sekstowy) to struktura
     akordu, nie napięcie, więc zostają zwykłym tekstem obok prymy. */
  const re = /\(?(?:add)?([#b]?)(13|11|9|7)\)?/g;
  const entries = [];
  let m;
  while((m = re.exec(str))) entries.push({num: parseInt(m[2],10), acc: m[1]});
  return {entries:entries, remainder: str.replace(re,'').replace(/\s+/g,' ').trim()};
}

/* Buduje części do wyświetlenia: pryma (zawsze zwykłym tekstem), reszta
   słowna (zwykły tekst) i stos cyfr napięć (7/9/11/13 + dostawka "add..."),
   malejąco od góry — tak jak w prawdziwym zapisie akordowym/cyfrowanym
   basie, zamiast ciągnącego się "(addb13)" na końcu. */
/* Po polsku alteracje zapisuje się strzałką PO liczbie — "<" podwyższa,
   ">" obniża (np. "13>" = obniżona 13, "9<" = podwyższona 9) — zamiast
   międzynarodowych ♭/♯. Słowo "dim" też nie istnieje po polsku: sama
   zmniejszona jakość to "5>" (obniżona kwinta). */
function bcPolishizeRemainder(text){
  if(text==='dim') return '5>';
  return text.replace(/([#b])(\d+)/g, function(_, acc, num){ return num+(acc==='#'?'<':'>'); });
}

/* Po polsku KAŻDA cyfra jest małą, "stosowaną" figurą — nie tylko
   doczepione napięcia (7/9/11/13), ale też cyfry strukturalne (2 w
   sus2, 4 w sus4, 5 w m7b5, 6 w akordzie sekstowym). Dlatego po
   zbudowaniu zwykłego stosu i zamianie słów na strzałki (bcPolishizeRemainder)
   wyłuskujemy z tego, co zostało w tekście, WSZYSTKIE pozostałe cyfry
   (ewentualnie już ze strzałką z poprzedniego kroku) i też dokładamy je
   do stosu — zostawiając w zwykłym tekście już tylko same litery
   (m/sus/maj/alt...). Po angielsku tego drugiego przebiegu nie ma —
   tam w stosie lądują tylko prawdziwe "dodane" napięcia. */
function bcPolishExtractAllDigits(text){
  const re = /(\d+)([<>]?)/g;
  const entries = [];
  let m;
  while((m = re.exec(text))){
    entries.push({num: parseInt(m[1],10), acc: m[2]==='<' ? '#' : (m[2]==='>' ? 'b' : '')});
  }
  return {entries:entries, remainder: text.replace(re,'').trim()};
}

/* Przyrostek akordu molowego zaczyna się od "m", ale nie od "maj". */
function bcIsMinorSuffix(s){ return /^m(?!aj)/.test(s); }

function bcChordLabelParts(chordInfo, lang, ascending){
  let root = lang==='pl' ? bcSymbolRootPL(chordInfo) : bcSymbolRootEN(chordInfo);
  const q = chordInfo.quality;
  if(!bcUsesStack(chordInfo, lang)){
    return {root: bcBasicFullName(chordInfo, lang), text:'', stack:[]};
  }
  const parsedBase = bcParseNumberTokens(q.stackSuffix || q.enSuffix);
  const entries = parsedBase.entries.slice();
  if(chordInfo.addOn) entries.push.apply(entries, bcParseNumberTokens(chordInfo.addOn.label).entries);
  let text = parsedBase.remainder;
  if(lang==='pl'){
    text = bcPolishizeRemainder(text);
    const extra = bcPolishExtractAllDigits(text);
    entries.push.apply(entries, extra.entries);
    text = extra.remainder;
    /* Po polsku moll = mała litera prymy, bez "m" (np. "a" zamiast "Am"). */
    if(bcIsMinorSuffix(text)){
      text = text.slice(1);
      root = bcStem(chordInfo.rootLetter, chordInfo.rootAcc);
    }
  }
  entries.sort(function(a,b){ return ascending ? a.num-b.num : b.num-a.num; });
  return {root:root, text:text, stack:entries};
}

/* Płaska wersja z liczbami w rosnącej kolejności (np. "Eb7#9b13" zamiast
   "Eb♭13♯97") — niektórzy piszą napięcia właśnie tak, od septymy w górę,
   więc wpisywana odpowiedź w "Nazwij akord" akceptuje obie kolejności. */
function bcChordNameVariant(chordInfo, lang, ascending, plAscii){
  const q = chordInfo.quality;
  if(!bcUsesStack(chordInfo, lang)) return bcBasicFullName(chordInfo, lang);
  const root = bcSymbolRootPL(chordInfo);
  /* plAscii: pryma po polsku, ale reszta zapisana po staremu — jak
     angielski symbol jazzowy (m7b5, sus4, #/b zamiast strzałek, cyfry
     strukturalne zostają w tekście zamiast w stosie) — ktoś może tak
     wpisać z przyzwyczajenia, więc akceptujemy i to. */
  if(lang==='pl' && plAscii){
    const parsedBase = bcParseNumberTokens(q.stackSuffix || q.enSuffix);
    const entries = parsedBase.entries.slice();
    if(chordInfo.addOn) entries.push.apply(entries, bcParseNumberTokens(chordInfo.addOn.label).entries);
    entries.sort(function(a,b){ return ascending ? a.num-b.num : b.num-a.num; });
    let s = root + parsedBase.remainder;
    entries.forEach(function(e){ s += (e.acc||'')+e.num; });
    return s + bcSlashSuffix(chordInfo, lang);
  }
  const parts = bcChordLabelParts(chordInfo, lang, ascending);
  let s = parts.root + parts.text;
  parts.stack.forEach(function(e){
    s += lang==='pl' ? (e.num+(e.acc==='#'?'<':e.acc==='b'?'>':'')) : (bcAccGlyph(e.acc)+e.num);
  });
  return s + bcSlashSuffix(chordInfo, lang);
}

function bcNormalizeNameAnswer(s){
  return s.toLowerCase().replace(/[\s,()]+/g,'').replace(/add/g,'').replace(/♭/g,'b').replace(/♯/g,'#');
}

function bcNameAnswerAccepted(raw, chordInfo){
  const cleaned = bcNormalizeNameAnswer(raw);
  if(!cleaned) return false;
  const variants = [
    bcChordNameVariant(chordInfo,'pl',false), bcChordNameVariant(chordInfo,'pl',true),
    bcChordNameVariant(chordInfo,'pl',false,true), bcChordNameVariant(chordInfo,'pl',true,true),
    bcChordNameVariant(chordInfo,'en',false), bcChordNameVariant(chordInfo,'en',true)
  ].map(bcNormalizeNameAnswer);
  return variants.indexOf(cleaned) >= 0;
}

function bcAccGlyph(acc){ return acc==='#' ? '♯' : (acc==='b' ? '♭' : ''); }

function bcRenderLabelHTML(chordInfo, lang){
  const parts = bcChordLabelParts(chordInfo, lang);
  let html = bcEscapeHtml(parts.root);
  if(parts.text) html += bcEscapeHtml(parts.text);
  if(parts.stack.length){
    html += '<span class="bc-num-stack">'+parts.stack.map(function(e){
      const label = lang==='pl' ? (e.num+(e.acc==='#'?'<':e.acc==='b'?'>':'')) : (bcAccGlyph(e.acc)+e.num);
      return '<span class="bc-num-line">'+bcEscapeHtml(label)+'</span>';
    }).join('')+'</span>';
  }
  /* parts.root dla basic/noStack to już cała gotowa nazwa (łącznie ze
     slashem, z bcChordNamePL/EN) — tu dopisujemy slash tylko wtedy, gdy
     NIE poszliśmy tamtą ścieżką, żeby się nie zdublował. */
  if(bcUsesStack(chordInfo, lang)){
    html += bcEscapeHtml(bcSlashSuffix(chordInfo, lang));
  }
  return html;
}

function bcEscapeHtml(s){
  return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; });
}
function bcUnescapeHtml(s){
  return String(s).replace(/&lt;|&gt;|&amp;|&quot;/g, function(c){ return {'&lt;':'<','&gt;':'>','&amp;':'&','&quot;':'"'}[c]; });
}

/* ── Parser odpowiedzi wpisywanej (zawsze polskie nazwy dźwięków,
   niezależnie od języka wyświetlanej nazwy akordu) ── */
const BC_CLEAN_RE = /[\s,;.\-–—/\\|()]+/g;
function bcCleanInput(raw){ return raw.toLowerCase().replace(BC_CLEAN_RE,''); }

function bcTokenCandidates(letter){
  const lower = letter.toLowerCase();
  let flat, doubleFlat;
  if(letter==='H'){ flat=null; doubleFlat='heses'; }
  else if(letter==='E'){ flat='es'; doubleFlat='eses'; }
  else if(letter==='A'){ flat='as'; doubleFlat='asas'; }
  else { flat=lower+'es'; doubleFlat=lower+'eses'; }
  const list = [{suffix:lower+'isis', acc:'##'}, {suffix:lower+'is', acc:'#'}, {suffix:lower, acc:''}];
  if(doubleFlat) list.push({suffix:doubleFlat, acc:'bb'});
  if(flat) list.push({suffix:flat, acc:'b'});
  list.sort(function(a,b){ return b.suffix.length-a.suffix.length; });
  return list;
}

function bcCandidatesAt(cleaned, pos){
  const ch = cleaned[pos];
  const out = [];
  if(ch==='b') out.push({len:1, note:{l:'H', a:'b'}});
  if('cdefgah'.indexOf(ch) >= 0){
    const letter = ch.toUpperCase();
    bcTokenCandidates(letter).forEach(function(c){
      if(cleaned.startsWith(c.suffix, pos)) out.push({len:c.suffix.length, note:{l:letter, a:c.acc}});
    });
  }
  return out;
}

/* Zachłanne dopasowanie najdłuższego pasującego tokenu — używane TYLKO
   do wyświetlenia podpowiedzi o nierozpoznanych znakach przy błędnej
   odpowiedzi, nigdy do oceny poprawności (patrz bcAnswerMatchesTarget
   poniżej — ciąg bez spacji bywa niejednoznaczny, np. "cesges" dałoby
   się zachłannie rozbić na "ces"+"g"+"es" ZAMIAST zamierzonego
   "c"+"es"+"ges", więc ocena musi iść wprost od znanej pisowni akordu,
   a nie od ogólnego, zgadującego parsera). */
function bcTokenize(cleaned){
  const notes = [], bad = [];
  let i = 0;
  while(i < cleaned.length){
    const candidates = bcCandidatesAt(cleaned, i).sort(function(a,b){ return b.len-a.len; });
    if(candidates.length){ notes.push(candidates[0].note); i += candidates[0].len; }
    else { bad.push(cleaned[i]); i += 1; }
  }
  return {notes:notes, bad:bad};
}

/* Czy ciąg da się złożyć DOKŁADNIE z podanych tokenów (każdy użyty raz,
   w dowolnej kolejności) — przeszukiwanie wsteczne zamiast wszystkich
   permutacji, bo przy alt sprawdzamy kilkadziesiąt wariantów. */
function bcMatchesTokens(cleaned, tokens){
  const used = tokens.map(function(){ return false; });
  function go(pos, count){
    if(pos===cleaned.length) return count===tokens.length;
    for(let i=0;i<tokens.length;i++){
      if(!used[i] && cleaned.startsWith(tokens[i], pos)){
        used[i] = true;
        if(go(pos+tokens[i].length, count+1)) return true;
        used[i] = false;
      }
    }
    return false;
  }
  return go(0, 0);
}

/* Akord alt nie ma jednego poprawnego zestawu dźwięków: obowiązkowe są
   pryma, tercja wielka i septyma mała, a do tego dowolny niepusty wybór
   alteracji — 9>, 9<, 11< (albo ten sam dźwięk zapisany jako 5>), 13>
   (albo 5<). Bez czystej kwinty, nony, undecymy i tercdecymy. */
const BC_ALT_REQUIRED = [{idx:0,semi:0},{idx:1,semi:4},{idx:3,semi:10}];
const BC_ALT_OPTIONAL = [
  {idx:4,semi:1}, {idx:4,semi:3}, /* 9>, 9< */
  {idx:5,semi:6}, {idx:2,semi:6}, /* 11<, 5> */
  {idx:6,semi:8}, {idx:2,semi:8}  /* 13>, 5< */
];
function bcAltVariants(chord){
  const req = bcBuildChord(chord.rootLetter, chord.rootAcc, BC_ALT_REQUIRED);
  if(!req) return [chord.notes];
  if(chord.slashBass && chord.slashBass.foreign) req.push(chord.slashBass.note);
  const opts = BC_ALT_OPTIONAL.map(function(c){ const n = bcBuildChord(chord.rootLetter, chord.rootAcc, [c]); return n ? n[0] : null; });
  const out = [];
  for(let mask=1; mask<(1<<opts.length); mask++){
    const notes = req.slice();
    let ok = true;
    for(let i=0;i<opts.length;i++){
      if(mask & (1<<i)){ if(!opts[i]){ ok=false; break; } notes.push(opts[i]); }
    }
    if(!ok) continue;
    const pcs = notes.map(function(n){ return bcPc(n.l,n.a); });
    if(new Set(pcs).size===pcs.length) out.push(notes);
  }
  return out.length ? out : [chord.notes];
}
/* Wszystkie poprawne zestawy dźwięków dla danego akordu (dla większości
   jakości jeden, dla alt — wiele). */
function bcAcceptedVariants(chord){
  return chord.quality.id==='alt' ? bcAltVariants(chord) : [chord.notes];
}
const BC_ALT_HINT = ' (alt = pryma, tercja wielka, septyma mała + dowolne alteracje: 9>, 9<, 11< lub 5>, 13> lub 5<)';

/* Jedyne właściwe źródło prawdy o poprawności: czy wpisany (oczyszczony)
   ciąg jest DOKŁADNIE konkatenacją pisowni docelowych dźwięków akordu
   w JAKIEJKOLWIEK kolejności — bez zgadywania ogólnego podziału ciągu,
   więc żadna przypadkowa dwuznaczność nie zaniża wyniku. */
/* Angielska pisownia dźwięku (litera + sam znak #/b, bez polskich
   końcówek is/es) — np. H→b "b", Hb→"bb", Cis→"c#". Akcenty # i b już
   mamy zapisane dokładnie w stylu angielskim, więc wystarczy podmienić
   tylko literę (H→B). */
function bcEnglishStem(letter, acc){
  return BC_EN_LETTER[letter].toLowerCase()+acc;
}

/* Odpowiedź może być wpisana CAŁA po polsku (cis, es, b...) ALBO CAŁA
   po angielsku (c#, eb, bb...) — sprawdzamy oba warianty na raz, żeby
   nie zgadywać z góry, którego zapisu użyto (angielskie samo "b" i
   polskie samo "b" znaczą różne dźwięki, więc nie da się ich mieszać
   w jednej odpowiedzi — ale każdy z dwóch spójnych zapisów się liczy). */
function bcAnswerMatchesTarget(cleaned, targetNotes){
  return bcMatchesTokens(cleaned, targetNotes.map(function(n){ return bcStem(n.l,n.a); }))
      || bcMatchesTokens(cleaned, targetNotes.map(function(n){ return bcEnglishStem(n.l,n.a); }));
}

/* ── Klawiatura pianina (klikalna, sprawdzanie enharmoniczne — klawisz
   fizyczny nie niesie informacji o pisowni, liczy się tylko wysokość).
   Układ budowany parametrycznie (litera startowa + liczba białych
   klawiszy), żeby ta sama logika obsłużyła zarówno "1 oktawę" (C–H),
   jak i szerszy zakres "f–f²" (2 oktawy). */
const BC_WHITE_STEP = {C:2,D:2,E:1,F:2,G:2,A:2,H:1}; /* półtonów do następnego białego */
function bcBuildKeyboardLayout(startLetter, numWhiteKeys){
  const whites = [], blacks = [];
  let letterIdx = BC_LETTERS.indexOf(startLetter);
  let pc = BC_LETTER_PC[startLetter];
  for(let i=0;i<numWhiteKeys;i++){
    const letter = BC_LETTERS[letterIdx%7];
    whites.push({pc: ((pc%12)+12)%12, l:letter});
    const step = BC_WHITE_STEP[letter];
    if(step===2 && i<numWhiteKeys-1){
      const nextLetter = BC_LETTERS[(letterIdx+1)%7];
      blacks.push({pc: ((pc+1)%12+12)%12, afterWhiteIdx:i, sharpOf:[letter,'#'], flatOf:[nextLetter,'b']});
    }
    pc += step;
    letterIdx++;
  }
  return {whites:whites, blacks:blacks};
}
const BC_KB_LAYOUTS = {
  oneOct: bcBuildKeyboardLayout('C', 7),
  wide:   bcBuildKeyboardLayout('F', 15) /* f małe .. f² */
};

let bcCurrent = null;
let bcSelectedPcs = new Set();
let bcNameLang = 'pl';
let bcAnswerMode = 'piano';
let bcKeyboardSize = 'oneOct'; /* 'oneOct' | 'wide' */
let bcScore = {total:0, correct:0};
let bcLastTypedLetter = null;
let bcLastAccLevel = 0;

function bcSetKeyboardSize(size){
  bcKeyboardSize = size;
  document.querySelectorAll('#bcKeyboardSizeRow .tonacje-opt-btn').forEach(function(b){ b.classList.toggle('active', b.dataset.size===size); });
  bcRenderPiano();
}

function bcToggleKey(pc){
  if(bcCurrent && bcCurrent.answered) return;
  if(bcSelectedPcs.has(pc)) bcSelectedPcs.delete(pc); else bcSelectedPcs.add(pc);
  bcRenderPiano();
}

function bcRenderPiano(){
  const wkW = 40, wkGap = 2, bkW = 24;
  const layout = BC_KB_LAYOUTS[bcKeyboardSize];
  /* Podstawowe: białe klawisze podpisane, czarne nie (sam trzeba
     rozpoznać krzyżyk/bemol). Trudne: żaden klawisz nie jest podpisany —
     pełny test bez podpowiedzi. */
  const showWhiteLbl = bcDifficulty==='basic';
  const totalW = layout.whites.length*(wkW+wkGap)-wkGap;
  /* Po odpowiedzi podświetlamy ten wariant, który uczeń faktycznie trafił
     (przy alt może być inny niż "kanoniczny" zestaw dźwięków). */
  const shownNotes = bcCurrent ? (bcCurrent.matchedNotes || bcCurrent.notes) : [];
  const targetPcs = new Set(shownNotes.map(function(n){ return bcPc(n.l,n.a); }));
  const answered = !!(bcCurrent && bcCurrent.answered);
  let html = '<div class="bc-piano" style="width:'+totalW+'px;">';
  layout.whites.forEach(function(w, idx){
    const x = idx*(wkW+wkGap);
    const cls = bcKeyClass(w.pc, targetPcs, answered);
    const lbl = showWhiteLbl ? '<span class="bc-key-lbl">'+w.l+'</span>' : '';
    html += '<div class="bc-key bc-white'+cls+'" style="left:'+x+'px;width:'+wkW+'px;" onclick="bcToggleKey('+w.pc+')">'+lbl+'</div>';
  });
  layout.blacks.forEach(function(b){
    const whiteX = b.afterWhiteIdx*(wkW+wkGap);
    const x = whiteX + wkW - bkW/2;
    const cls = bcKeyClass(b.pc, targetPcs, answered);
    html += '<div class="bc-key bc-black'+cls+'" style="left:'+x+'px;width:'+bkW+'px;" onclick="bcToggleKey('+b.pc+')"></div>';
  });
  html += '</div>';
  document.getElementById('bcPianoKeys').innerHTML = html;
}

function bcKeyClass(pc, targetPcs, answered){
  const isSel = bcSelectedPcs.has(pc);
  if(answered){
    const isTarget = targetPcs.has(pc);
    if(isSel && isTarget) return ' bc-correct';
    if(isSel && !isTarget) return ' bc-wrong';
    if(!isSel && isTarget) return ' bc-missed';
    return '';
  }
  return isSel ? ' sel' : '';
}

function bcCheckPiano(){
  if(!bcCurrent || bcCurrent.answered) return;
  const matched = bcAcceptedVariants(bcCurrent).find(function(v){
    const pcs = new Set(v.map(function(n){ return bcPc(n.l,n.a); }));
    if(pcs.size!==bcSelectedPcs.size) return false;
    let all = true;
    pcs.forEach(function(pc){ if(!bcSelectedPcs.has(pc)) all = false; });
    return all;
  });
  const isRight = !!matched;
  if(matched) bcCurrent.matchedNotes = matched;
  bcCurrent.answered = true;
  bcScore.total++; if(isRight) bcScore.correct++;
  bcRenderPiano();
  const fb = document.getElementById('bcPianoFeedback');
  const isAlt = bcCurrent.quality.id==='alt';
  const shown = matched || bcCurrent.notes;
  const correctStr = shown.map(function(n){ return bcStem(n.l,n.a); }).join(' ');
  fb.textContent = isRight
    ? '✓ Dobrze! ' + correctStr
    : '✗ Niepoprawnie. ' + (isAlt ? 'Przykładowe poprawne dźwięki: ' : 'Poprawne dźwięki: ') + correctStr + (isAlt ? BC_ALT_HINT : '');
  fb.className = 'gc-feedback ' + (isRight ? 'gc-ok' : 'gc-bad');
  bcRenderScore();
  document.getElementById('bcNextBtn').style.display = 'inline-block';
}

/* ── Wpisywanie z klawiatury (zawsze po polsku) ── */
function bcFlatSuffix(letter, level){
  const lower = letter.toLowerCase();
  if(letter==='H') return level===1 ? 'b' : 'heses';
  if(letter==='E') return level===1 ? 'es' : 'eses';
  if(letter==='A') return level===1 ? 'as' : 'asas';
  return level===1 ? lower+'es' : lower+'eses';
}

function bcKbLetter(letter){
  const input = document.getElementById('bcTypedInput');
  input.value += letter.toLowerCase();
  bcLastTypedLetter = letter;
  bcLastAccLevel = 0;
  input.focus();
}
function bcKbSharp(){
  const input = document.getElementById('bcTypedInput');
  input.value += 'is';
  if(bcLastTypedLetter && bcLastAccLevel<2) bcLastAccLevel++;
  input.focus();
}
function bcKbFlat(){
  const input = document.getElementById('bcTypedInput');
  if(!bcLastTypedLetter || bcLastAccLevel>=2){ input.value += 'es'; input.focus(); return; }
  const L = bcLastTypedLetter;
  const removeLen = bcLastAccLevel===0 ? 1 : bcFlatSuffix(L,1).length;
  input.value = input.value.slice(0, -removeLen) + bcFlatSuffix(L, bcLastAccLevel+1);
  bcLastAccLevel++;
  input.focus();
}
function bcKbInsert(text){
  const input = document.getElementById('bcTypedInput');
  input.value += text;
  bcLastTypedLetter = null; bcLastAccLevel = 0;
  input.focus();
}
function bcKbClear(){
  document.getElementById('bcTypedInput').value = '';
  bcLastTypedLetter = null; bcLastAccLevel = 0;
  document.getElementById('bcTypedInput').focus();
}
function bcKbBackspace(){
  const input = document.getElementById('bcTypedInput');
  input.value = input.value.slice(0,-1);
  bcLastTypedLetter = null; bcLastAccLevel = 0;
  input.focus();
}

function bcRenderLetterKb(){
  const letters = ['C','D','E','F','G','A','H'];
  let html = '<div class="bc-kb-row">';
  letters.forEach(function(l){
    html += '<button type="button" class="bc-kb-btn bc-kb-letter" onclick="bcKbLetter(\''+l+'\')">'+l.toLowerCase()+'</button>';
  });
  html += '</div><div class="bc-kb-row">'+
    '<button type="button" class="bc-kb-btn bc-kb-acc" onclick="bcKbSharp()">♯</button>'+
    '<button type="button" class="bc-kb-btn bc-kb-acc" onclick="bcKbFlat()">♭</button>'+
    '<button type="button" class="bc-kb-btn" onclick="bcKbInsert(\' \')">␣ Spacja</button>'+
    '<button type="button" class="bc-kb-btn" onclick="bcKbBackspace()">⌫</button>'+
    '<button type="button" class="bc-kb-btn" onclick="bcKbClear()">Wyczyść</button>'+
    '</div>';
  document.getElementById('bcLetterKb').innerHTML = html;
}

function bcCheckTypedAnswer(){
  if(!bcCurrent || bcCurrent.answered) return;
  const raw = document.getElementById('bcTypedInput').value;
  const cleaned = bcCleanInput(raw);
  const matched = bcAcceptedVariants(bcCurrent).find(function(v){ return bcAnswerMatchesTarget(cleaned, v); });
  const isRight = !!matched;
  const parsed = bcTokenize(cleaned);
  bcCurrent.answered = true;
  bcScore.total++; if(isRight) bcScore.correct++;
  const fb = document.getElementById('bcTypedFeedback');
  const isAlt = bcCurrent.quality.id==='alt';
  const correctStr = (matched || bcCurrent.notes).map(function(n){ return bcStem(n.l,n.a); }).join(' ');
  let msg = isRight
    ? '✓ Dobrze! ' + correctStr + '.'
    : '✗ Niepoprawnie. ' + (isAlt ? 'Przykładowe poprawne dźwięki: ' : 'Poprawne dźwięki: ') + correctStr + '.' + (isAlt ? BC_ALT_HINT : '');
  if(!isRight && parsed.bad.length) msg += ' (Nierozpoznane znaki pominięto: "'+parsed.bad.join('')+'")';
  fb.textContent = msg;
  fb.className = 'gc-feedback ' + (isRight ? 'gc-ok' : 'gc-bad');
  bcRenderScore();
  document.getElementById('bcNextBtn').style.display = 'inline-block';
}

function bcRenderScore(){
  const el = document.getElementById('bcScore');
  if(!el) return;
  const score = bcTaskMode==='nameChord' ? bcNameScore : bcScore;
  const pct = score.total ? Math.round(100*score.correct/score.total) : 0;
  el.textContent = 'Wynik: '+score.correct+'/'+score.total+(score.total ? ' ('+pct+'%)' : '');
}

function bcRenderPrompt(){
  const el = document.getElementById('bcPrompt');
  if(!el || !bcCurrent) return;
  el.innerHTML = bcRenderLabelHTML(bcCurrent, bcNameLang);
}

/* ── Podtryb "Nazwij akord": podane są dźwięki (zawsze po polsku,
   tak jak w odpowiadaniu przez wpisywanie), trzeba wybrać poprawną
   nazwę akordu spośród kilku — rozróżniane po (literze+znaku+jakości),
   nigdy po samej etykiecie, bo etykieta zależy od wybranego języka. ── */
let bcTaskMode = 'findNotes'; /* 'findNotes' | 'nameChord' */
let bcNameAnswerMode = 'choice'; /* 'choice' | 'typed' */
let bcNameScore = {total:0, correct:0};
let bcNameOptions = [];
let bcGivenNotesShuffled = [];

function bcChordKey(info){
  const bass = info.slashBass ? info.slashBass.note.l+info.slashBass.note.a : '';
  return info.rootLetter+'|'+info.rootAcc+'|'+info.quality.id+'|'+(info.addOn?info.addOn.label:'')+'|'+bass;
}
function bcShuffle(arr){
  const a = arr.slice();
  for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); const t=a[i]; a[i]=a[j]; a[j]=t; }
  return a;
}
function bcGenerateNameOptions(correct){
  const used = new Set([bcChordKey(correct)]);
  const options = [correct];
  let guard = 0;
  while(options.length<4 && guard<300){
    guard++;
    const cand = bcRandomChord();
    const key = bcChordKey(cand);
    if(used.has(key)) continue;
    used.add(key);
    options.push(cand);
  }
  return bcShuffle(options);
}
function bcRenderNameChordLabels(){
  const wrap = document.getElementById('bcNameAnswers');
  if(!wrap) return;
  wrap.innerHTML = bcNameOptions.map(function(opt, idx){
    return '<button type="button" class="gc-answer-btn" onclick="bcAnswerName('+idx+')">'+bcRenderLabelHTML(opt, bcNameLang)+'</button>';
  }).join('');
}
function bcRenderNameChord(){
  if(!bcCurrent) return;
  /* Podstawowe: dźwięki w naturalnej kolejności (pryma, tercja, kwinta...)
     — łatwiej rozpoznać strukturę. Trudne: w losowej kolejności, więc
     trzeba samemu dociec, który dźwięk jest prymą. */
  bcGivenNotesShuffled = bcDifficulty==='basic' ? bcCurrent.notes.slice() : bcShuffle(bcCurrent.notes);
  const given = document.getElementById('bcGivenNotes');
  if(given) given.textContent = bcGivenNotesShuffled.map(function(n){ return bcStem(n.l,n.a); }).join(' ');
  if(bcNameAnswerMode==='choice'){
    bcNameOptions = bcGenerateNameOptions(bcCurrent);
    bcRenderNameChordLabels();
    const fb = document.getElementById('bcNameFeedback');
    if(fb){ fb.textContent=''; fb.className='gc-feedback'; }
  } else {
    const input = document.getElementById('bcNameTypedInput');
    if(input) input.value = '';
    const fb = document.getElementById('bcNameTypedFeedback');
    if(fb){ fb.textContent=''; fb.className='gc-feedback'; }
  }
}
function bcAnswerName(idx){
  if(!bcCurrent || bcCurrent.answered) return;
  const correctKey = bcChordKey(bcCurrent);
  const isRight = bcChordKey(bcNameOptions[idx])===correctKey;
  bcCurrent.answered = true;
  bcNameScore.total++; if(isRight) bcNameScore.correct++;
  document.querySelectorAll('#bcNameAnswers .gc-answer-btn').forEach(function(b, i){
    b.disabled = true;
    if(bcChordKey(bcNameOptions[i])===correctKey) b.classList.add('gc-correct');
    else if(i===idx) b.classList.add('gc-wrong');
  });
  const correctLabel = bcNameLang==='pl' ? bcChordNamePL(bcCurrent) : bcChordNameEN(bcCurrent);
  const fb = document.getElementById('bcNameFeedback');
  fb.textContent = (isRight ? '✓ Dobrze! ' : '✗ Niepoprawnie. Poprawna odpowiedź: ') + correctLabel + (isRight?'':'.');
  fb.className = 'gc-feedback ' + (isRight ? 'gc-ok' : 'gc-bad');
  bcRenderScore();
  document.getElementById('bcNextBtn').style.display = 'inline-block';
}

function bcCheckNameTypedAnswer(){
  if(!bcCurrent || bcCurrent.answered) return;
  const raw = document.getElementById('bcNameTypedInput').value;
  const isRight = bcNameAnswerAccepted(raw, bcCurrent);
  bcCurrent.answered = true;
  bcNameScore.total++; if(isRight) bcNameScore.correct++;
  const correctLabel = bcNameLang==='pl' ? bcChordNamePL(bcCurrent) : bcChordNameEN(bcCurrent);
  const fb = document.getElementById('bcNameTypedFeedback');
  fb.textContent = (isRight ? '✓ Dobrze! ' : '✗ Niepoprawnie. Poprawna odpowiedź: ') + correctLabel + (isRight?'':'.');
  fb.className = 'gc-feedback ' + (isRight ? 'gc-ok' : 'gc-bad');
  bcRenderScore();
  document.getElementById('bcNextBtn').style.display = 'inline-block';
}

function bcSetNameAnswerMode(m){
  bcNameAnswerMode = m;
  document.querySelectorAll('#bcNameAnswerModeRow .tonacje-opt-btn').forEach(function(b){ b.classList.toggle('active', b.dataset.nameanswer===m); });
  document.getElementById('bcNameChoiceWrap').style.display = m==='choice' ? 'flex' : 'none';
  document.getElementById('bcNameTypedWrap').style.display = m==='typed' ? 'flex' : 'none';
  bcNewChord();
}

function bcSetTaskMode(m){
  bcTaskMode = m;
  document.querySelectorAll('#bcTaskModeRow .tonacje-opt-btn').forEach(function(b){ b.classList.toggle('active', b.dataset.task===m); });
  document.getElementById('bcFindNotesWrap').style.display = m==='findNotes' ? 'flex' : 'none';
  document.getElementById('bcNameChordWrap').style.display = m==='nameChord' ? 'flex' : 'none';
  const answerGroup = document.getElementById('bcAnswerModeGroup');
  if(answerGroup) answerGroup.style.display = m==='findNotes' ? 'flex' : 'none';
  const nameAnswerGroup = document.getElementById('bcNameAnswerModeGroup');
  if(nameAnswerGroup) nameAnswerGroup.style.display = m==='nameChord' ? 'flex' : 'none';
  bcNewChord();
}

function bcSetNameLang(lang){
  bcNameLang = lang;
  document.querySelectorAll('#bcLangRow .tonacje-opt-btn').forEach(function(b){ b.classList.toggle('active', b.dataset.lang===lang); });
  if(bcTaskMode==='nameChord') bcRenderNameChordLabels();
  else bcRenderPrompt();
}

function bcSetDifficulty(level){
  bcDifficulty = level;
  document.querySelectorAll('#bcDifficultyRow .tonacje-opt-btn').forEach(function(b){ b.classList.toggle('active', b.dataset.level===level); });
  bcNewChord();
}

function bcSetAnswerMode(m){
  bcAnswerMode = m;
  document.querySelectorAll('#bcAnswerModeRow .tonacje-opt-btn').forEach(function(b){ b.classList.toggle('active', b.dataset.answer===m); });
  document.getElementById('bcPianoWrap').style.display = m==='piano' ? 'flex' : 'none';
  document.getElementById('bcTypedWrap').style.display = m==='typed' ? 'flex' : 'none';
}

function bcNewChord(){
  bcCurrent = bcRandomChord();
  bcCurrent.answered = false;
  bcSelectedPcs = new Set();
  bcLastTypedLetter = null; bcLastAccLevel = 0;
  document.getElementById('bcNextBtn').style.display = 'none';
  if(bcTaskMode==='nameChord'){
    bcRenderNameChord();
  } else {
    bcRenderPrompt();
    bcRenderPiano();
    const typedInput = document.getElementById('bcTypedInput');
    if(typedInput) typedInput.value = '';
    const pf = document.getElementById('bcPianoFeedback'); if(pf){ pf.textContent=''; pf.className='gc-feedback'; }
    const tf = document.getElementById('bcTypedFeedback'); if(tf){ tf.textContent=''; tf.className='gc-feedback'; }
  }
  bcRenderScore();
}

function showBuildChordMode(){
  if(typeof hideTonacjeMode==='function') hideTonacjeMode();
  if(typeof hideGenChordsMode==='function') hideGenChordsMode();
  document.querySelectorAll('.mode-btns .mb').forEach(function(b){ b.classList.remove('active'); });
  const btn = document.getElementById('mb-buildchord');
  if(btn) btn.classList.add('active');
  const ctrlBody = document.getElementById('ctrlBody');
  if(ctrlBody) ctrlBody.style.display = 'none';
  const card = document.getElementById('card');
  if(card) card.style.display = 'none';
  const scoreBar = document.querySelector('.score-bar');
  if(scoreBar) scoreBar.style.display = 'none';
  const micOuter = document.getElementById('micSettingsOuter');
  if(micOuter) micOuter.style.display = 'none';
  document.getElementById('buildChordView').style.display = 'flex';
  if(!document.getElementById('bcLetterKb').innerHTML) bcRenderLetterKb();
  if(!bcCurrent) bcNewChord();
}
function hideBuildChordMode(){
  const view = document.getElementById('buildChordView');
  if(view) view.style.display = 'none';
  const btn = document.getElementById('mb-buildchord');
  if(btn) btn.classList.remove('active');
  const ctrlBody = document.getElementById('ctrlBody');
  if(ctrlBody) ctrlBody.style.display = '';
  const card = document.getElementById('card');
  if(card) card.style.display = '';
  const scoreBar = document.querySelector('.score-bar');
  if(scoreBar) scoreBar.style.display = '';
}
