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
  /* Po polsku: moll (mała litera) + obniżona septyma i obniżona kwinta —
     żeby nie mylił się z m7b5, gdzie septyma jest zwykła (mała). */
  {id:'dim7',    tier:'adv', enSuffix:'dim7', plSuffix:'m7>5>', components:[{idx:0,semi:0},{idx:1,semi:3},{idx:2,semi:6},{idx:3,semi:9}]},
  {id:'m7b5',    tier:'adv', enSuffix:'m7b5',        components:[{idx:0,semi:0},{idx:1,semi:3},{idx:2,semi:6},{idx:3,semi:10}]},
  /* Po polsku wielka septyma to podwyższona 7 ("7<"), więc m(maj7) to
     mała litera prymy + 7< (np. "c" z małym 7<). */
  {id:'mMaj7',   tier:'adv', enSuffix:'m(maj7)', plSuffix:'m7<', components:[{idx:0,semi:0},{idx:1,semi:3},{idx:2,semi:7},{idx:3,semi:11}]},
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
  /* Septyma jest w akordzie, więc jest i w nazwie (bez niej "sus4(b9)"
     brzmiało jak sus4 z dodaną b9, czyli inny akord — z kwintą, bez 7). */
  {id:'susb9',   tier:'adv', enSuffix:'7sus4(b9)',    components:[{idx:0,semi:0},{idx:5,semi:5},{idx:3,semi:10},{idx:4,semi:1}]},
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

/* "Odcisk" zestawu składników — żeby nie losować dostawki, która daje
   dokładnie akord mający już własną nazwę (C7 + add9 to po prostu C9). */
function bcComponentsSig(components){
  return components.map(function(c){ return c.idx+':'+c.semi; }).sort().join(',');
}
const BC_QUALITY_SIGS = new Set(BC_QUALITIES.map(function(q){ return bcComponentsSig(q.components); }));
/* Kwinta czysta jest w akordach opcjonalna, więc C7sus4 z dodaną b9 to
   po prostu C7sus4(b9) — porównujemy też podpisy bez kwinty. */
function bcSigNo5(components){ return bcComponentsSig(components.filter(function(c){ return !(c.idx===2 && c.semi===7); })); }
const BC_QUALITY_SIGS_NO5 = new Set(BC_QUALITIES.map(function(q){ return bcSigNo5(q.components); }));
function bcAddOnDuplicatesQuality(quality, addOn){
  const comps = quality.components.concat([addOn]);
  return BC_QUALITY_SIGS.has(bcComponentsSig(comps)) || BC_QUALITY_SIGS_NO5.has(bcSigNo5(comps));
}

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
/* Podstawowe: pryma akordu musi być toniką istniejącej tonacji — dur tylko
   od tonik tonacji durowych (C…Cis, F…Ces), moll od tonik mollowych
   (a…ais, d…as), zmniejszony/zwiększony od toniki dowolnej tonacji.
   Dzięki temu nie pojawiają się np. Gis-dur, Des-moll, Eis, His czy Fes. */
const BC_MAJOR_TONICS = ['C','G','D','A','E','H','F#','C#','F','Hb','Eb','Ab','Db','Gb','Cb'];
const BC_MINOR_TONICS = ['A','E','H','F#','C#','G#','D#','A#','D','G','C','F','Hb','Eb','Ab'];
function bcBasicRootOk(letter, acc, qualityId){
  const k = letter + acc;
  if(qualityId==='maj') return BC_MAJOR_TONICS.indexOf(k)>=0;
  if(qualityId==='min') return BC_MINOR_TONICS.indexOf(k)>=0;
  return BC_MAJOR_TONICS.indexOf(k)>=0 || BC_MINOR_TONICS.indexOf(k)>=0;
}

function bcRandomChord(){
  const pool = bcDifficulty==='basic' ? BC_BASIC_QUALITIES : BC_ADV_QUALITIES;
  for(let attempt=0; attempt<300; attempt++){
    const rootLetter = BC_LETTERS[Math.floor(Math.random()*BC_LETTERS.length)];
    const accPool = ['','','#','b']; /* naturalne trafiają się 2x częściej */
    const rootAcc = accPool[Math.floor(Math.random()*accPool.length)];
    const quality = pool[Math.floor(Math.random()*pool.length)];
    if(bcDifficulty==='basic' && !bcBasicRootOk(rootLetter, rootAcc, quality.id)) continue;
    let addOn = null;
    if(bcDifficulty==='adv' && Math.random()<0.35){
      const usedIdx = quality.components.map(function(c){ return c.idx; });
      const compatible = BC_ADD_TENSIONS.filter(function(t){
        return usedIdx.indexOf(t.idx)<0 && !bcAddOnDuplicatesQuality(quality, t);
      });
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

/* Pryma "durowa" wielką literą — także h obniżone: "B" (jak w "B-dur").
   Mała litera oznacza po polsku moll, więc "b" zostaje tylko dla
   akordów molowych (b-moll). */
function bcNoteSymbolPL(note){
  const stem = bcStem(note.l, note.a);
  return stem.charAt(0).toUpperCase()+stem.slice(1);
}
function bcNoteSymbolEN(note){
  /* note.a to już angielski zapis znaku ('', '#', '##', 'b', 'bb') —
     wcześniej podwójne znaki ginęły (Abdim7/Gbb wychodziło jako "/G"). */
  return BC_EN_LETTER[note.l]+note.a;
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
    const symStem = isMinor ? stem : stem.charAt(0).toUpperCase()+stem.slice(1);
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
  /* plSuffix: gotowy polski zapis tam, gdzie nie da się go wyprowadzić
     z angielskiego symbolu (dim7). */
  const parsedBase = q.plSuffix ? {entries:[], remainder:q.plSuffix} : bcParseNumberTokens(q.stackSuffix || q.enSuffix);
  const entries = parsedBase.entries.slice();
  if(chordInfo.addOn) entries.push.apply(entries, bcParseNumberTokens(chordInfo.addOn.label).entries);
  let text = parsedBase.remainder;
  if(lang==='pl'){
    text = bcPolishizeRemainder(text);
    const extra = bcPolishExtractAllDigits(text);
    entries.push.apply(entries, extra.entries);
    text = extra.remainder;
    /* Po polsku "maj7" zapisuje się jako podwyższona septyma: 7< w stosie
       (Cmaj7 → C⁷<, Cmaj9 → C⁹₇<, Cmaj7#11 → C¹¹<₇<). */
    if(/maj/.test(text)){
      text = text.replace('maj','');
      const sev = entries.find(function(e){ return e.num===7 && !e.acc; });
      if(sev) sev.acc = '#';
    }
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

/* Wielkość litery PRYMY (i basu po "/") ma znaczenie — po polsku "a7"
   to a-moll z septymą, a "A7" to akord dominantowy. Wielkość pozostałych
   liter nie ma znaczenia, z wyjątkiem samodzielnego "M" (CM7 = Cmaj7,
   a Cm7 to moll). Spacje, przecinki, nawiasy, myślniki i "add" są
   pomijane. */
function bcNormalizeNameAnswer(s, keepAdd){
  s = s.replace(/[\s,()\-]+/g,'');
  if(!keepAdd) s = s.replace(/add/gi,'');
  s = s.replace(/♭/g,'b').replace(/♯/g,'#');
  let out = '';
  for(let i=0;i<s.length;i++){
    const ch = s[i];
    const keep = i===0 || s[i-1]==='/' || (ch==='M' && s.substr(i+1,2).toLowerCase()!=='aj');
    out += keep ? ch : ch.toLowerCase();
  }
  return out;
}

/* Popularne angielskie zamienniki zapisu (CM7/CΔ7, Cø7, C°7, C+, Cmin7). */
function bcEnSynonyms(str){
  const out = [str];
  [[/m7b5/,'ø7'],[/m7b5/,'ø'],[/dim7/,'°7'],[/dim7/,'o7'],[/dim(?!7)/,'°'],[/dim(?!7)/,'o'],
   [/aug/,'+'],[/maj/,'M'],[/maj/,'Δ'],[/^([A-H][#b]?)m(?!aj)/,'$1min']].forEach(function(r){
    if(r[0].test(str)) out.push(str.replace(r[0], r[1]));
  });
  return out;
}

/* Wszystkie akceptowane zapisy nazwy jednego akordu. ci = porównanie bez
   względu na wielkość liter (tylko polskie nazwy słowne: dur/moll/...,
   gdzie jakość niesie słowo, a nie wielkość litery). */
function bcNameVariantsOf(chord){
  const ci = chord.quality.tier==='basic';
  const v = [];
  [false,true].forEach(function(asc){
    v.push({s:bcChordNameVariant(chord,'pl',asc), ci:ci, lang:'pl'});
    v.push({s:bcChordNameVariant(chord,'pl',asc,true), ci:ci, lang:'pl'});
  });
  /* Krótki polski zapis triad: moll = sama mała litera ("a", "fis"),
     dur = wielka ("A", "Fis", "B" = b-dur) — tu wielkość litery ma
     znaczenie, bo to ona odróżnia dur od moll. */
  if(chord.quality.id==='min' || chord.quality.id==='maj'){
    const stem = bcStem(chord.rootLetter, chord.rootAcc);
    const sym = chord.quality.id==='min' ? stem : stem.charAt(0).toUpperCase()+stem.slice(1);
    v.push({s:sym+bcSlashSuffix(chord,'pl'), ci:false, lang:'pl'});
  }
  /* Dawny polski zapis słowny (Cmaj7, h(maj7)) też się liczy. */
  if(chord.quality.tier!=='basic') v.push({s:bcBasicFullName(chord,'pl'), ci:false, lang:'pl'});
  bcEnSynonyms(bcBasicFullName(chord,'en')).forEach(function(s){ v.push({s:s, ci:false, lang:'en'}); });
  return v;
}

function bcNoteSetKey(notes){ return notes.map(function(n){ return n.l+n.a; }).sort().join(','); }

/* Te same (tak samo zapisane) dźwięki mogą mieć kilka poprawnych nazw —
   np. c e g a to C6 albo Am7. W "Nazwij akord" dźwięki bywają wymieszane,
   więc zaliczamy każdą nazwę akordu o identycznym zestawie dźwięków. Gdy
   akord ma podany bas (slash), alternatywa musi mieć ten sam bas: albo
   ten sam "/bas", albo prymę równą basowi. */
/* Wszystkie akordy, jakie da się nazwać (21 prym × jakości × dostawki,
   bez slasha) — liczone raz, potem z pamięci. */
let bcAllCandidatesCache = null;
function bcAllCandidates(){
  if(bcAllCandidatesCache) return bcAllCandidatesCache;
  const out = [];
  const addOns = [null].concat(BC_ADD_TENSIONS);
  BC_LETTERS.forEach(function(l){ ['','#','b'].forEach(function(a){
    BC_QUALITIES.forEach(function(q){ addOns.forEach(function(ad){
      if(ad && (q.tier==='basic' || q.components.some(function(c){ return c.idx===ad.idx; }) || bcAddOnDuplicatesQuality(q, ad))) return;
      const notes = bcBuildChord(l, a, ad ? q.components.concat([ad]) : q.components);
      if(!notes) return;
      out.push({rootLetter:l, rootAcc:a, quality:q, addOn:ad, slashBass:null, notes:notes, setKey:bcNoteSetKey(notes)});
    }); });
  }); });
  bcAllCandidatesCache = out;
  return out;
}

function bcEquivalentChords(chord){
  const target = bcNoteSetKey(chord.notes);
  const bass = chord.slashBass ? chord.slashBass.note : null;
  const out = [chord];
  bcAllCandidates().forEach(function(cand){
    if(!bass){ if(cand.setKey===target) out.push(cand); return; }
    if(cand.rootLetter===bass.l && cand.rootAcc===bass.a){ if(cand.setKey===target) out.push(cand); return; }
    const inChord = cand.notes.some(function(n){ return n.l===bass.l && n.a===bass.a; });
    const withBass = inChord ? cand.notes : cand.notes.concat([bass]);
    if(bcNoteSetKey(withBass)===target){
      out.push({rootLetter:cand.rootLetter, rootAcc:cand.rootAcc, quality:cand.quality, addOn:cand.addOn, slashBass:{note:bass, foreign:!inChord}, notes:withBass});
    }
  });
  return out;
}

/* Rozpoznaje wpisaną nazwę akordu (po polsku albo po angielsku, z
   ewentualnym "/bas") — do przycisku "Odtwórz wpisaną nazwę". */
function bcParseNoteSymbol(s, lang){
  for(let i=0;i<BC_LETTERS.length;i++){
    const l = BC_LETTERS[i];
    for(const a of ['','#','b','##','bb']){
      const sym = lang==='pl' ? bcStem(l,a) : bcEnglishStem(l,a);
      if(sym===s.toLowerCase()) return {l:l, a:a};
    }
  }
  return null;
}
function bcParseChordName(raw){
  const slashAt = raw.lastIndexOf('/');
  const basePart = slashAt>=0 ? raw.slice(0, slashAt) : raw;
  const bassPart = slashAt>=0 ? raw.slice(slashAt+1).trim() : '';
  if(!bcNormalizeNameAnswer(basePart)) return null;
  const cands = bcAllCandidates();
  /* Niejednoznaczne zapisy (np. "B": po polsku b-dur, po angielsku
     H-dur) czytamy najpierw w notacji wybranej w aplikacji; najpierw
     też dokładnie (z "add"), dopiero potem luźniej (bez "add"). */
  const langOrder = bcNameLang==='en' ? ['en','pl'] : ['pl','en'];
  for(let pass=0;pass<4;pass++){
  const keepAdd = pass<2;
  const cleaned = bcNormalizeNameAnswer(basePart, keepAdd);
  for(let i=0;i<cands.length;i++){
    const vars = bcNameVariantsOf(cands[i]);
    for(let j=0;j<vars.length;j++){
      if(vars[j].lang!==langOrder[pass%2]) continue;
      const norm = bcNormalizeNameAnswer(vars[j].s, keepAdd);
      if(vars[j].ci ? norm.toLowerCase()===cleaned.toLowerCase() : norm===cleaned){
        const chord = cands[i];
        if(!bassPart) return chord;
        const bass = bcParseNoteSymbol(bassPart, vars[j].lang) || bcParseNoteSymbol(bassPart, vars[j].lang==='pl' ? 'en' : 'pl');
        if(!bass) return chord;
        const inChord = chord.notes.some(function(n){ return n.l===bass.l && n.a===bass.a; });
        return Object.assign({}, chord, {slashBass:{note:bass, foreign:!inChord}, notes: inChord ? chord.notes : chord.notes.concat([bass])});
      }
    }
  }
  }
  return null;
}

function bcNameAnswerAccepted(raw, chordInfo){
  const cleaned = bcNormalizeNameAnswer(raw);
  if(!cleaned) return false;
  return bcEquivalentChords(chordInfo).some(function(eq){
    return bcNameVariantsOf(eq).some(function(v){
      const norm = bcNormalizeNameAnswer(v.s);
      if(v.ci ? norm.toLowerCase()===cleaned.toLowerCase() : norm===cleaned) return true;
      /* Polski stos cyfr — kolejność cyfr w zapisie liniowym nie ma
         znaczenia (Es 9< 13> 7 = Es 13> 9< 7). */
      return v.lang==='pl' && !v.ci && bcPlCanon(norm)===bcPlCanon(cleaned);
    });
  });
}
function bcPlCanon(s){
  const slash = s.lastIndexOf('/');
  const base = slash>=0 ? s.slice(0, slash) : s, bass = slash>=0 ? s.slice(slash) : '';
  const tokens = base.match(/\d+[<>]?/g) || [];
  return base.replace(/\d+[<>]?/g,'')+'|'+tokens.sort().join(',')+bass;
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
function bcCleanInput(raw){ return raw.replace(/♯/g,'#').replace(/♭/g,'b').toLowerCase().replace(BC_CLEAN_RE,''); }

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
  /* Bas spod "/" musi być w każdej wersji — także gdy to jedna z
     alteracji (np. A7alt/B: b9 obowiązkowa, reszta dowolna). */
  if(chord.slashBass){
    const b = chord.slashBass.note;
    if(!req.some(function(n){ return bcPc(n.l,n.a)===bcPc(b.l,b.a); })) req.push(b);
  }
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
function bcBuildKeyboardLayout(startLetter, numWhiteKeys, startMidi){
  const whites = [], blacks = [];
  let letterIdx = BC_LETTERS.indexOf(startLetter);
  let pc = BC_LETTER_PC[startLetter];
  const midiOffset = startMidi - pc;
  for(let i=0;i<numWhiteKeys;i++){
    const letter = BC_LETTERS[letterIdx%7];
    whites.push({pc: ((pc%12)+12)%12, l:letter, midi: midiOffset+pc});
    const step = BC_WHITE_STEP[letter];
    if(step===2 && i<numWhiteKeys-1){
      const nextLetter = BC_LETTERS[(letterIdx+1)%7];
      blacks.push({pc: ((pc+1)%12+12)%12, midi: midiOffset+pc+1, afterWhiteIdx:i, sharpOf:[letter,'#'], flatOf:[nextLetter,'b']});
    }
    pc += step;
    letterIdx++;
  }
  return {whites:whites, blacks:blacks};
}
const BC_KB_LAYOUTS = {
  oneOct: bcBuildKeyboardLayout('C', 7, 60),  /* c¹ .. h¹ */
  wide:   bcBuildKeyboardLayout('F', 15, 53) /* f małe .. f² */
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

/* Dźwięk przy klikaniu klawiszy — domyślnie wyłączony (w zadaniu
   trzeba znaleźć dźwięki samemu); można włączyć przełącznikiem. */
let bcKeySound = false;
try { bcKeySound = localStorage.getItem('bcKeySound')==='1'; } catch(e){}
function bcSetKeySound(on){
  bcKeySound = on;
  try { localStorage.setItem('bcKeySound', on ? '1' : '0'); } catch(e){}
  document.querySelectorAll('.bc-keysound-btn').forEach(function(b){
    b.classList.toggle('active', on);
    b.textContent = on ? '🔊 Klawisze grają' : '🔇 Klawisze bez dźwięku';
  });
}
function bcToggleKey(pc, midi){
  if(bcKeySound && typeof midi==='number') bcPlayMidis([midi], 0.7, 0);
  if(bcCurrent && bcCurrent.answered) return;
  if(bcSelectedPcs.has(pc)) bcSelectedPcs.delete(pc); else bcSelectedPcs.add(pc);
  bcRenderPiano();
}

function bcRenderPiano(){
  const layout = BC_KB_LAYOUTS[bcKeyboardSize];
  /* Podstawowe: białe klawisze podpisane, czarne nie (sam trzeba
     rozpoznać krzyżyk/bemol). Trudne: żaden klawisz nie jest podpisany —
     pełny test bez podpowiedzi. */
  const showWhiteLbl = bcDifficulty==='basic';
  /* Po odpowiedzi podświetlamy ten wariant, który uczeń faktycznie trafił
     (przy alt może być inny niż "kanoniczny" zestaw dźwięków). */
  const shownNotes = bcCurrent ? (bcCurrent.matchedNotes || bcCurrent.notes) : [];
  const targetPcs = new Set(shownNotes.map(function(n){ return bcPc(n.l,n.a); }));
  const answered = !!(bcCurrent && bcCurrent.answered);
  /* Po sprawdzeniu: na klawiszach dźwięków akordu — który to składnik (1, 3, 5, 7…). */
  const degrees = answered ? bcDegreeMap(bcCurrent, shownNotes) : null;
  document.getElementById('bcPianoKeys').innerHTML = bcPianoHTML(layout, {
    labels: showWhiteLbl,
    degreeOf: degrees ? function(pc){ return degrees[pc]; } : null,
    keyClass: function(pc){ return bcKeyClass(pc, targetPcs, answered); },
    onclick: function(k){ return 'bcToggleKey('+k.pc+','+k.midi+')'; },
    maxKeyW: 42
  });
}
/* Klawiatura w procentach szerokości — zawsze mieści się w okienku
   (na wąskim ekranie klawisze się zwężają zamiast przewijać). */
function bcPianoHTML(layout, opts){
  const n = layout.whites.length;
  const wPct = 100/n, bPct = wPct*0.6;
  let html = '<div class="bc-piano" style="width:100%;max-width:'+(n*(opts.maxKeyW||42))+'px;">';
  layout.whites.forEach(function(w, idx){
    const deg = opts.degreeOf ? opts.degreeOf(w.pc) : null;
    const lbl = (deg ? '<span class="bc-deg">'+deg+'</span>' : '') + (opts.labels ? '<span class="bc-key-lbl">'+w.l+'</span>' : '');
    html += '<div class="bc-key bc-white'+opts.keyClass(w.pc)+'" style="left:calc('+(idx*wPct)+'% + 1px);width:calc('+wPct+'% - 2px);" onclick="'+opts.onclick(w)+'">'+lbl+'</div>';
  });
  layout.blacks.forEach(function(k){
    const x = (k.afterWhiteIdx+1)*wPct - bPct/2;
    const deg = opts.degreeOf ? opts.degreeOf(k.pc) : null;
    html += '<div class="bc-key bc-black'+opts.keyClass(k.pc)+'" style="left:'+x+'%;width:'+bPct+'%;" onclick="'+opts.onclick(k)+'">'+(deg ? '<span class="bc-deg">'+deg+'</span>' : '')+'</div>';
  });
  return html+'</div>';
}

/* Składnik akordu dla dźwięku (względem prymy): 1, 3, 5, 7, 9, 11, 13 —
   z alteracjami po polsku (3>, 5>, 7<, 9<…) albo po angielsku (b3, b5, maj7,
   #9…), zależnie od wybranego zapisu nazwy. Sus2/sus4/akordy sekstowe
   dostają 2/4/6. Obcy bas ze slasha — "bas". */
function bcDegreeLabel(chord, n){
  const BASE=[0,2,4,5,7,9,11];
  const ri = BC_LETTERS.indexOf(chord.rootLetter), rpc = bcPc(chord.rootLetter, chord.rootAcc);
  const d = (BC_LETTERS.indexOf(n.l)-ri+7)%7;
  const st = ((bcPc(n.l,n.a)-rpc)%12+12)%12;
  const diff = ((st-BASE[d]+6)%12+12)%12-6;
  const q = chord.quality.id;
  const num = d===0 ? 1 : d===1 ? (q==='sus2'?2:9) : d===2 ? 3 :
              d===3 ? (/sus4|susb9|^sus4add9$/.test(q)?4:11) : d===4 ? 5 :
              d===5 ? ((q==='six'||q==='m6')?6:13) : 7;
  const en = bcNameLang==='en';
  if(num===7){
    if(diff===-1) return '7';
    if(diff===0) return en ? 'maj7' : '7<';
    if(diff===-2) return en ? 'bb7' : '7>';
  }
  if(num===1) return '1';
  if(!diff) return String(num);
  if(en) return (diff>0 ? '#'.repeat(diff) : 'b'.repeat(-diff))+num;
  return num+(diff>0 ? '<'.repeat(diff) : '>'.repeat(-diff));
}
function bcDegreeMap(chord, notes){
  const map = {};
  const sb = chord.slashBass;
  notes.forEach(function(n){
    const pc = bcPc(n.l,n.a);
    if(sb && sb.foreign && n.l===sb.note.l && n.a===sb.note.a){ if(!map[pc]) map[pc]='bas'; return; }
    map[pc] = bcDegreeLabel(chord, n);
  });
  return map;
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

/* ── Akord ze slashem zapisany bez slasha ──
   Te same dźwięki czytane od basu (bas = pryma). Jeśli istnieje zwykła
   nazwa (np. G9/H → hm7♭5 z dodaną ♭13) — pokazujemy ją; jeśli nie
   (np. As7/Des), wypisujemy dźwięki od basu z cyframi interwałów. */
function bcNoSlashInfo(chord){
  if(!chord || !chord.slashBass) return null;
  const bass = chord.slashBass.note;
  const key = bcNoteSetKey(chord.notes);
  const cands = bcAllCandidates().filter(function(c){
    return c.rootLetter===bass.l && c.rootAcc===bass.a && c.setKey===key;
  });
  if(cands.length){
    cands.sort(function(a,b){
      return (a.addOn?1:0)-(b.addOn?1:0) || (a.quality.tier==='basic'?0:1)-(b.quality.tier==='basic'?0:1) ||
             bcChordNameEN(a).length-bcChordNameEN(b).length;
    });
    return {chord:cands[0]};
  }
  /* Brak gotowej nazwy — interwały od basu */
  const BASE=[0,2,4,5,7,9,11];
  const bpc = bcPc(bass.l, bass.a), bi = BC_LETTERS.indexOf(bass.l);
  const seen = {}, items = [];
  chord.notes.forEach(function(n){
    const k = n.l+n.a; if(seen[k] || (n.l===bass.l && n.a===bass.a)) return; seen[k]=1;
    const d = (BC_LETTERS.indexOf(n.l)-bi+7)%7, st = ((bcPc(n.l,n.a)-bpc)%12+12)%12;
    let diff = ((st-BASE[d]+6)%12+12)%12-6;
    items.push({n:n, d:d, diff:diff});
  });
  const has7 = items.some(function(it){ return it.d===6; });
  items.forEach(function(it){
    const num = {1:has7?9:2, 2:3, 3:has7?11:4, 4:5, 5:has7?13:6, 6:7}[it.d];
    it.num = num;
    let pl, en;
    if(it.d===6){
      pl = it.diff===-1 ? '7' : it.diff===0 ? '7<' : it.diff===-2 ? '7>' : '7'+(it.diff>0?'<':'>');
      en = it.diff===-1 ? '7' : it.diff===0 ? 'maj7' : it.diff===-2 ? 'bb7' : (it.diff>0?'#':'b')+'7';
    } else {
      const m = it.diff>0 ? '<'.repeat(it.diff) : '>'.repeat(-it.diff);
      pl = num+m; en = (it.diff>0 ? '#'.repeat(it.diff) : 'b'.repeat(-it.diff))+num;
    }
    it.pl=pl; it.en=en;
  });
  items.sort(function(a,b){ return a.num-b.num; });
  return {bass:bass, items:items, inversion:!chord.slashBass.foreign};
}
function bcAppendNoSlash(fb, chord){
  const info = bcNoSlashInfo(chord);
  if(!fb || !info) return;
  const en = bcNameLang==='en';
  const el = document.createElement('div');
  el.className = 'bc-noslash';
  const bassName = en ? bcNoteSymbolEN(chord.slashBass.note) : bcStem(chord.slashBass.note.l, chord.slashBass.note.a);
  if(info.chord){
    el.innerHTML = 'Bez slasha (czytając od basu <b>'+bcEscapeHtml(bassName)+'</b>): <span class="bc-noslash-name">'+bcRenderLabelHTML(info.chord, bcNameLang)+'</span>';
  } else {
    const nm = function(n){ return en ? bcNoteSymbolEN(n) : bcStem(n.l,n.a); };
    const lead = info.inversion
      ? 'Bez slasha to po prostu ten sam akord <b>w przewrocie</b> (w basie jest dźwięk akordu, nie pryma). Od basu <b>'
      : 'Bez slasha nie ma na to jednej standardowej nazwy. Od basu <b>';
    el.innerHTML = lead+bcEscapeHtml(bassName)+'</b>: '+
      info.items.map(function(it){ return bcEscapeHtml(nm(it.n))+' <span class="bc-noslash-fig">('+bcEscapeHtml(en?it.en:it.pl)+')</span>'; }).join(', ')+'.';
  }
  fb.appendChild(el);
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
  bcAppendNoSlash(fb, bcCurrent);
  bcRenderScore();
  document.getElementById('bcNextBtn').style.display = 'inline-block';
}

/* ── Wpisywanie z klawiatury (zawsze po polsku) ──
   bcLastAccLevel: -2..2 (bemole ujemne, krzyżyki dodatnie). ♯ i ♭
   przesuwają ostatnio wpisany dźwięk o pół tonu i przepisują go od nowa
   (c → cis → cisis, a ♭ po ♯ wraca: cis → c). */
const BC_ACC_BY_LEVEL = {'-2':'bb','-1':'b','0':'','1':'#','2':'##'};
/* Klawiatura literowa w dwóch wersjach: polskiej (c d e f g a h, ♯ → -is,
   ♭ → -es) i angielskiej (C D E F G A B, ♯ → #, ♭ → b). Odpowiedź i tak
   jest sprawdzana w obu zapisach — przełącznik zmienia tylko to, co
   wstawiają przyciski. */
let bcKbLang = 'pl';
let bcLastUpper = false;  /* czy ostatnio wpisana litera jest wielka */
let bcNextUpper = false;  /* "⇧" wciśnięte przed literą — następna będzie wielka */
function bcKbToken(letter, acc, upper){
  const t = bcKbLang==='en' ? BC_EN_LETTER[letter].toLowerCase()+acc : bcStem(letter, acc);
  if(upper===undefined) upper = bcLastUpper;
  return upper ? t.charAt(0).toUpperCase()+t.slice(1) : t;
}
/* ⇧ Aa: zmienia wielkość ostatnio wpisanej litery (h → H, heses →
   Heses); bez wpisanej litery — następna litera będzie wielka. Wielkość
   liter nie wpływa na ocenę odpowiedzi. */
function bcKbCase(){
  const input = document.getElementById('bcTypedInput');
  if(bcLastTypedLetter){
    const acc = BC_ACC_BY_LEVEL[String(bcLastAccLevel)];
    const cur = bcKbToken(bcLastTypedLetter, acc, bcLastUpper);
    if(input.value.endsWith(cur)){
      bcLastUpper = !bcLastUpper;
      input.value = input.value.slice(0, -cur.length) + bcKbToken(bcLastTypedLetter, acc, bcLastUpper);
      input.focus();
      return;
    }
  }
  bcNextUpper = !bcNextUpper;
  bcKbUpdateCaseBtn();
  input.focus();
}
function bcKbUpdateCaseBtn(){
  const b = document.getElementById('bcKbCaseBtn');
  if(b) b.classList.toggle('active', bcNextUpper);
}
function bcKbLetter(letter){
  const input = document.getElementById('bcTypedInput');
  /* Każdy nowy dźwięk oddzielamy spacją (w obu zapisach) — czytelniej,
     a po angielsku "bb" (B♭) i "b"+"b" (H, H) przestają się mylić. */
  if(input.value && !/\s$/.test(input.value)) input.value += ' ';
  const upper = bcKbLang==='en' ? !bcNextUpper : bcNextUpper; /* po angielsku domyślnie wielka */
  input.value += bcKbToken(letter, '', upper);
  bcLastTypedLetter = letter;
  bcLastAccLevel = 0;
  bcLastUpper = upper;
  bcNextUpper = false; bcKbUpdateCaseBtn();
  input.focus();
}
function bcKbShiftAcc(delta){
  const input = document.getElementById('bcTypedInput');
  if(!bcLastTypedLetter){
    input.value += bcKbLang==='en' ? (delta>0 ? '#' : 'b') : (delta>0 ? 'is' : 'es');
    input.focus(); return;
  }
  const next = Math.max(-2, Math.min(2, bcLastAccLevel+delta));
  if(next!==bcLastAccLevel){
    const cur = bcKbToken(bcLastTypedLetter, BC_ACC_BY_LEVEL[String(bcLastAccLevel)]);
    input.value = input.value.slice(0, -cur.length) + bcKbToken(bcLastTypedLetter, BC_ACC_BY_LEVEL[String(next)]);
    bcLastAccLevel = next;
  }
  input.focus();
}
function bcKbSharp(){ bcKbShiftAcc(1); }
function bcKbFlat(){ bcKbShiftAcc(-1); }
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
function bcSetKbLang(lang){
  bcKbLang = lang;
  bcLastTypedLetter = null; bcLastAccLevel = 0;
  bcRenderLetterKb();
  const input = document.getElementById('bcTypedInput');
  if(input) input.placeholder = lang==='en' ? 'np. A C# E' : 'np. acise';
}

function bcRenderLetterKb(){
  const letters = ['C','D','E','F','G','A','H'];
  let html = '<div class="bc-kb-row bc-kb-langrow">'+
    '<span class="bc-kb-langlbl">Zapis:</span>'+
    '<button type="button" class="bc-kb-btn bc-kb-lang'+(bcKbLang==='pl'?' active':'')+'" data-kblang="pl" onclick="bcSetKbLang(\'pl\')">polski (cis, es, b)</button>'+
    '<button type="button" class="bc-kb-btn bc-kb-lang'+(bcKbLang==='en'?' active':'')+'" data-kblang="en" onclick="bcSetKbLang(\'en\')">angielski (C#, Eb, Bb)</button>'+
    '</div><div class="bc-kb-row">';
  letters.forEach(function(l){
    const lbl = bcKbLang==='en' ? BC_EN_LETTER[l] : l.toLowerCase();
    html += '<button type="button" class="bc-kb-btn bc-kb-letter" onclick="bcKbLetter(\''+l+'\')">'+lbl+'</button>';
  });
  html += '</div><div class="bc-kb-row">'+
    '<button type="button" class="bc-kb-btn bc-kb-acc" onclick="bcKbSharp()">♯</button>'+
    '<button type="button" class="bc-kb-btn bc-kb-acc" onclick="bcKbFlat()">♭</button>'+
    '<button type="button" class="bc-kb-btn" id="bcKbCaseBtn" onclick="bcKbCase()" title="Wielka/mała litera">⇧ Aa</button>'+
    '<button type="button" class="bc-kb-btn" onclick="bcKbInsert(\' \')">␣ Spacja</button>'+
    '<button type="button" class="bc-kb-btn" onclick="bcKbBackspace()">⌫</button>'+
    '<button type="button" class="bc-kb-btn" onclick="bcKbClear()">Wyczyść</button>'+
    '</div>';
  document.getElementById('bcLetterKb').innerHTML = html;
  /* Ręczne pisanie w polu kasuje "pamięć" ostatniej litery, żeby ♯/♭ nie
     przepisały czegoś, co użytkownik sam zmienił. */
  const input = document.getElementById('bcTypedInput');
  if(input) input.oninput = function(){ bcLastTypedLetter = null; bcLastAccLevel = 0; };
}

/* ── Klawiatura do wpisywania NAZWY akordu ──
   Po polsku: wielkie litery = dur (C, Fis, B), małe = moll (c, fis, b);
   ♯/♭ zaraz po literze zmieniają dźwięk (C → Cis → Cisis), a po cyfrze
   dopisują strzałkę (9 → 9<, 13 → 13>). Po angielsku: C…B, ♯/♭ po
   literze dają C#/Db, a w innym miejscu wstawiają # / b przed cyfrę
   (#9, b13). */
let bcNkLang = 'pl';
let bcNkLast = null; /* {letter, upper, level, text} — ostatnio wpisana litera */
function bcNkInput(){ return document.getElementById('bcNameTypedInput'); }
function bcNkToken(letter, upper, level){
  const acc = BC_ACC_BY_LEVEL[String(level)];
  if(bcNkLang==='en') return BC_EN_LETTER[letter]+acc;
  const st = bcStem(letter, acc);
  return upper ? st.charAt(0).toUpperCase()+st.slice(1) : st;
}
function bcNkLetter(letter, upper, level){
  const input = bcNkInput();
  const text = bcNkToken(letter, upper, level||0);
  input.value += text;
  bcNkLast = {letter:letter, upper:upper, level:level||0, text:text};
  input.focus();
}
function bcNkAcc(delta){
  const input = bcNkInput();
  if(bcNkLast && input.value.endsWith(bcNkLast.text)){
    const next = Math.max(-2, Math.min(2, bcNkLast.level+delta));
    if(next!==bcNkLast.level){
      const text = bcNkToken(bcNkLast.letter, bcNkLast.upper, next);
      input.value = input.value.slice(0, -bcNkLast.text.length) + text;
      bcNkLast.level = next; bcNkLast.text = text;
    }
  } else {
    input.value += bcNkLang==='en' ? (delta>0 ? '#' : 'b') : (delta>0 ? '<' : '>');
    bcNkLast = null;
  }
  input.focus();
}
function bcNkInsert(text){
  const input = bcNkInput();
  input.value += text;
  bcNkLast = null;
  input.focus();
}
function bcNkBackspace(){ const i = bcNkInput(); i.value = i.value.slice(0,-1); bcNkLast = null; i.focus(); }
function bcNkClear(){ const i = bcNkInput(); i.value = ''; bcNkLast = null; i.focus(); }
function bcSetNkLang(lang){
  bcNkLang = lang; bcNkLast = null;
  bcRenderNameKb();
  const input = bcNkInput();
  if(input) input.placeholder = lang==='en' ? 'np. Eb7#9b13' : 'np. Es13>9<7';
}
function bcRenderNameKb(){
  const el = document.getElementById('bcNameKb');
  if(!el) return;
  const btn = function(label, onclick, cls){ return '<button type="button" class="bc-kb-btn'+(cls?' '+cls:'')+'" onclick="'+onclick+'">'+label+'</button>'; };
  const ins = function(t, label, cls){ return btn(label||t, "bcNkInsert('"+t+"')", cls); };
  let html = '<div class="bc-kb-row bc-kb-langrow"><span class="bc-kb-langlbl">Zapis:</span>'+
    btn('polski (Es 13&gt; 9&lt; 7)', "bcSetNkLang('pl')", 'bc-kb-lang'+(bcNkLang==='pl'?' active':''))+
    btn('angielski (Eb7#9b13)', "bcSetNkLang('en')", 'bc-kb-lang'+(bcNkLang==='en'?' active':''))+'</div>';
  const letters = ['C','D','E','F','G','A','H'];
  if(bcNkLang==='pl'){
    html += '<div class="bc-kb-row"><span class="bc-kb-rowlbl">dur</span>'+letters.map(function(l){ return btn(l, "bcNkLetter('"+l+"',true,0)", 'bc-kb-letter'); }).join('')+btn('B', "bcNkLetter('H',true,-1)", 'bc-kb-letter')+'</div>';
    html += '<div class="bc-kb-row"><span class="bc-kb-rowlbl">moll</span>'+letters.map(function(l){ return btn(l.toLowerCase(), "bcNkLetter('"+l+"',false,0)", 'bc-kb-letter'); }).join('')+btn('b', "bcNkLetter('H',false,-1)", 'bc-kb-letter')+'</div>';
    html += '<div class="bc-kb-row">'+btn('♯ / &lt;', 'bcNkAcc(1)', 'bc-kb-acc')+btn('♭ / &gt;', 'bcNkAcc(-1)', 'bc-kb-acc')+
      ['2','4','5','6','7','9','11','13'].map(function(d){ return ins(d, d, 'bc-kb-num'); }).join('')+'</div>';
    html += '<div class="bc-kb-row">'+ins('sus')+ins('alt')+ins('add')+ins('/', '/ bas')+ins('(')+ins(')')+
      btn('⌫', 'bcNkBackspace()')+btn('Wyczyść', 'bcNkClear()')+'</div>';
  } else {
    html += '<div class="bc-kb-row">'+letters.map(function(l){ return btn(BC_EN_LETTER[l], "bcNkLetter('"+l+"',true,0)", 'bc-kb-letter'); }).join('')+'</div>';
    html += '<div class="bc-kb-row">'+ins('m')+ins('maj')+ins('dim')+ins('aug')+ins('ø')+ins('°')+ins('sus')+ins('alt')+ins('add')+'</div>';
    html += '<div class="bc-kb-row">'+btn('♯', 'bcNkAcc(1)', 'bc-kb-acc')+btn('♭', 'bcNkAcc(-1)', 'bc-kb-acc')+
      ['2','4','5','6','7','9','11','13'].map(function(d){ return ins(d, d, 'bc-kb-num'); }).join('')+'</div>';
    html += '<div class="bc-kb-row">'+ins('/', '/ bas')+ins('(')+ins(')')+btn('⌫', 'bcNkBackspace()')+btn('Wyczyść', 'bcNkClear()')+'</div>';
  }
  el.innerHTML = html;
  const input = bcNkInput();
  if(input) input.oninput = function(){ bcNkLast = null; };
}

function bcCheckTypedAnswer(){
  if(!bcCurrent || bcCurrent.answered) return;
  const raw = document.getElementById('bcTypedInput').value;
  const cleaned = bcCleanInput(raw);
  const matched = bcAcceptedVariants(bcCurrent).find(function(v){ return bcAnswerMatchesTarget(cleaned, v); });
  const isRight = !!matched;
  /* Podpowiedź o nierozpoznanych znakach — według zapisu (polski albo
     angielski), który pasuje do wpisu lepiej. */
  const parsed = bcParseTypedNotes(raw);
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
  bcAppendNoSlash(fb, bcCurrent);
  bcRenderScore();
  document.getElementById('bcNextBtn').style.display = 'inline-block';
}

/* ── Odtwarzanie dźwięku ──
   Akord układamy "od dołu do góry" w kolejności składników: pryma w
   oktawie małej (c–h), każdy kolejny dźwięk na najbliższej wyższej
   wysokości (więc 9, 11, 13 lądują nad septymą, jak w prawdziwym
   układzie rozległym). Bas ze slasha — pod prymą. */
function bcMidiToFreq(m){ return 440*Math.pow(2,(m-69)/12); }
function bcVoiceNotes(notes, bassNote){
  const midis = [];
  let prev = null;
  notes.forEach(function(n){
    const pc = bcPc(n.l,n.a);
    let m;
    if(prev===null) m = 48+pc;
    else { m = prev + (((pc-prev)%12)+12)%12; if(m===prev) m += 12; }
    midis.push(m); prev = m;
  });
  if(bassNote && midis.length){
    const bpc = bcPc(bassNote.l, bassNote.a);
    const down = (((midis[0]-bpc)%12)+12)%12 || 12;
    midis.unshift(midis[0]-down);
  }
  return midis;
}
/* stagger: odstęp między kolejnymi dźwiękami (lekkie "arpeggio" na
   początku, potem wszystko brzmi razem). */
function bcPlayMidis(midis, dur, stagger){
  if(!midis.length || typeof getACtx!=='function') return;
  const ac = getACtx();
  if(ac.state==='suspended' && ac.resume) ac.resume();
  const now = ac.currentTime + 0.02;
  const tune = (typeof micTuneSteps!=='undefined') ? micTuneSteps : 0;
  const vol = 0.32/Math.sqrt(midis.length);
  const st = (typeof stagger==='number') ? stagger : 0.07;
  midis.forEach(function(m, i){
    const t0 = now + i*st;
    const end = now + (midis.length-1)*st + dur;
    const osc = ac.createOscillator(), gain = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.value = bcMidiToFreq(m)*Math.pow(2, tune/12);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0+0.02);
    gain.gain.setValueAtTime(vol, end-0.12);
    gain.gain.linearRampToValueAtTime(0, end);
    osc.connect(gain); gain.connect(ac.destination);
    osc.start(t0); osc.stop(end+0.01);
  });
}
function bcPlayChordInfo(chord){
  if(!chord) return;
  /* Po odpowiedzi na alt gramy ten wariant, który uczeń trafił. */
  const notes = chord.matchedNotes || chord.notes;
  const sb = chord.slashBass;
  const upper = (sb && sb.foreign)
    ? notes.filter(function(n){ return !(n.l===sb.note.l && n.a===sb.note.a); })
    : notes;
  bcPlayMidis(bcVoiceNotes(upper, sb ? sb.note : null), 1.6);
}
function bcPlayCurrent(){ bcPlayChordInfo(bcCurrent); }
function bcPlaySelected(){
  const pcs = Array.from(bcSelectedPcs).sort(function(a,b){ return a-b; });
  bcSetPlayHint('bcPianoPlayHint', pcs.length ? '' : 'Najpierw zaznacz klawisze.');
  bcPlayMidis(pcs.map(function(pc){ return 60+pc; }), 1.4);
}
function bcSetPlayHint(id, text){
  const el = document.getElementById(id);
  if(el) el.textContent = text;
}
/* Wpisane dźwięki — po polsku (cis, es, b) albo po angielsku (c#, eb,
   bb). Gdy wpis pasuje do aktualnego akordu, bierzemy dokładnie tę
   pisownię (rozbiór bez zgadywania); inaczej zgadujemy zapis: ten,
   który zostawia mniej nierozpoznanych znaków. */
function bcTokenizeEnglish(cleaned){
  const notes = [], bad = [];
  let i = 0;
  while(i < cleaned.length){
    const m = /^([a-g])(##|#|bb|b)?/.exec(cleaned.slice(i));
    if(m){
      const l = m[1]==='b' ? 'H' : m[1].toUpperCase();
      notes.push({l:l, a:m[2]||''});
      i += m[0].length;
    } else { bad.push(cleaned[i]); i += 1; }
  }
  return {notes:notes, bad:bad};
}
function bcParseTypedNotes(raw){
  const cleaned = bcCleanInput(raw);
  if(!cleaned) return {notes:[], bad:[]};
  if(bcCurrent){
    const variants = bcAcceptedVariants(bcCurrent);
    for(let i=0;i<variants.length;i++){
      if(bcAnswerMatchesTarget(cleaned, variants[i])) return {notes:bcOrderAsTyped(cleaned, variants[i]), bad:[]};
    }
  }
  /* Spacje/przecinki rozdzielają dźwięki — rozbieramy każdy kawałek
     osobno, żeby "c es g" nie zlało się w "ces g". */
  const chunks = raw.replace(/♯/g,'#').replace(/♭/g,'b').toLowerCase().split(BC_CLEAN_RE).filter(Boolean);
  function byChunks(fn){
    const out = {notes:[], bad:[]};
    chunks.forEach(function(c){ const r = fn(c); out.notes = out.notes.concat(r.notes); out.bad = out.bad.concat(r.bad); });
    return out;
  }
  const pl = byChunks(bcTokenize), en = byChunks(bcTokenizeEnglish);
  if(pl.bad.length!==en.bad.length) return pl.bad.length<en.bad.length ? pl : en;
  if(cleaned.indexOf('#')>=0) return en;
  if(/is|es|as/.test(cleaned)) return pl;
  return bcNameLang==='en' ? en : pl;
}
/* Kolejność dźwięków taka, jak w wpisie (dla brzmienia: pierwszy wpisany
   na dole). */
function bcOrderAsTyped(cleaned, notes){
  const sets = [notes.map(function(n){ return bcStem(n.l,n.a); }), notes.map(function(n){ return bcEnglishStem(n.l,n.a); })];
  for(let s=0;s<sets.length;s++){
    const toks = sets[s], used = toks.map(function(){ return false; }), order = [];
    const ok = (function go(pos){
      if(pos===cleaned.length) return order.length===toks.length;
      for(let i=0;i<toks.length;i++){
        if(!used[i] && cleaned.startsWith(toks[i], pos)){
          used[i] = true; order.push(i);
          if(go(pos+toks[i].length)) return true;
          used[i] = false; order.pop();
        }
      }
      return false;
    })(0);
    if(ok) return order.map(function(i){ return notes[i]; });
  }
  return notes;
}
function bcPlayTyped(){
  const parsed = bcParseTypedNotes(document.getElementById('bcTypedInput').value);
  let hint = '';
  if(!parsed.notes.length) hint = 'Najpierw wpisz dźwięki.';
  else if(parsed.bad.length) hint = 'Pominięto nierozpoznane znaki: "'+parsed.bad.join('')+'"';
  bcSetPlayHint('bcTypedPlayHint', hint);
  bcPlayMidis(bcVoiceNotes(parsed.notes, null), 1.6);
}
function bcPlayTypedName(){
  const raw = document.getElementById('bcNameTypedInput').value;
  if(!raw.trim()){ bcSetPlayHint('bcNameTypedPlayHint', 'Najpierw wpisz nazwę akordu.'); return; }
  const chord = bcParseChordName(raw);
  if(!chord){ bcSetPlayHint('bcNameTypedPlayHint', 'Nie rozpoznaję tej nazwy akordu — sprawdź zapis.'); return; }
  bcSetPlayHint('bcNameTypedPlayHint', '♪ '+chord.notes.map(function(n){ return bcStem(n.l,n.a); }).join(' '));
  bcPlayChordInfo(chord);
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
function bcPcSetKey(notes){
  return notes.map(function(n){ return bcPc(n.l,n.a); }).sort(function(a,b){ return a-b; }).join(',');
}
function bcGenerateNameOptions(correct){
  const used = new Set([bcChordKey(correct)]);
  const correctPcs = bcPcSetKey(correct.notes);
  const options = [correct];
  let guard = 0;
  while(options.length<4 && guard<300){
    guard++;
    const cand = bcRandomChord();
    const key = bcChordKey(cand);
    if(used.has(key)) continue;
    /* Odrzucamy opcję brzmiącą tak samo jak poprawna (np. C6 przy Am7) —
       inaczej "błędna" odpowiedź też byłaby poprawną nazwą tych dźwięków. */
    if(bcPcSetKey(cand.notes)===correctPcs) continue;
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
  /* Przy akordzie ze slashem trzeba wiedzieć, co jest w basie — inaczej
     "/bas" byłby nie do odgadnięcia. */
  const bassInfo = bcCurrent.slashBass ? ' (w basie: '+bcStem(bcCurrent.slashBass.note.l, bcCurrent.slashBass.note.a)+')' : '';
  if(given){
    if(bcGivenDisplay==='staff'){
      given.innerHTML = bcChordStaffSvg(bcCurrent);
      given.classList.add('bc-given-staff');
    } else {
      given.textContent = bcGivenNotesShuffled.map(function(n){ return bcStem(n.l,n.a); }).join(' ') + bassInfo;
      given.classList.remove('bc-given-staff');
    }
  }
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
/* ── Dźwięki na pięciolinii (klucz wiolinowy) ──
   Podstawowe: akord zapisany pionowo (wszystkie dźwięki naraz, w
   układzie tercjowym od basu, na jednej lasce). Bas ze slasha jest
   zawsze najniższy. */
let bcGivenDisplay = 'text'; /* 'text' | 'staff' */
function bcSetGivenDisplay(m){
  bcGivenDisplay = m;
  document.querySelectorAll('#bcGivenDisplayRow .tonacje-opt-btn').forEach(function(b){ b.classList.toggle('active', b.dataset.given===m); });
  if(bcCurrent && bcTaskMode==='nameChord'){
    /* Bez losowania nowego akordu — tylko inny sposób pokazania. */
    const given = document.getElementById('bcGivenNotes');
    const bassInfo = bcCurrent.slashBass ? ' (w basie: '+bcStem(bcCurrent.slashBass.note.l, bcCurrent.slashBass.note.a)+')' : '';
    if(m==='staff'){ given.innerHTML = bcChordStaffSvg(bcCurrent); given.classList.add('bc-given-staff'); }
    else { given.textContent = bcGivenNotesShuffled.map(function(n){ return bcStem(n.l,n.a); }).join(' ') + bassInfo; given.classList.remove('bc-given-staff'); }
  }
}
const BC_ACC_SEMI = {'':0,'#':1,'##':2,'b':-1,'bb':-2};
/* Nuty z wysokościami (MIDI) → {l,a,o} dla pięciolinii (o=0: oktawa
   razkreślna, jak w tonacje.js). Litera decyduje o oktawie zapisu, np.
   ces¹ to MIDI 59, ale zapisuje się w oktawie razkreślnej. */
function bcStaffNote(n, midi){
  const natural = midi - BC_ACC_SEMI[n.a];
  return {l:n.l, a:n.a, o:Math.floor(natural/12)-5, midi:midi};
}
/* Układ do zapisu: bas (jeśli jest) na dole, nad nim akord tercjami;
   całość przesunięta tak, by środek wypadł w okolicy h¹ (środkowa
   linia) — jak najmniej linii dodanych. */
function bcStaffVoicing(chord){
  const sb = chord.slashBass;
  let ordered = chord.notes.slice();
  if(sb && sb.foreign) ordered = ordered.filter(function(n){ return !(n.l===sb.note.l && n.a===sb.note.a); });
  if(sb && !sb.foreign){
    const bi = ordered.findIndex(function(n){ return n.l===sb.note.l && n.a===sb.note.a; });
    ordered = ordered.slice(bi).concat(ordered.slice(0, bi));
  } else if(sb){
    ordered = [sb.note].concat(ordered);
  }
  const midis = bcVoiceNotes(ordered, null);
  const shift = Math.round(((71 - (midis[0]+midis[midis.length-1])/2))/12)*12;
  return ordered.map(function(n, i){ return bcStaffNote(n, midis[i]+shift); });
}
/* Akord zawsze zapisany pionowo — wszystkie dźwięki na jednej lasce,
   jak w podręczniku harmonii. */
function bcChordStaffSvg(chord){
  return bcStaffSvg(bcStaffVoicing(chord));
}
function bcStaffStep(n){ return n.o*7 + BC_LETTERS.indexOf(n.l); } /* pozycja na pięciolinii */
const BC_STAFF_MID = 0*7 + 6; /* h¹ — środkowa linia */
function bcStaffSvg(notes){
  if(typeof tonNoteY!=='function' || !notes.length) return '';
  const c = '#1e3a8a', SG = TON_SG, top = TON_STAFF_TOP, bot = TON_STAFF_TOP+4*SG;
  const clefW = SG*TON_CLEF.chMul*TON_CLEF.ratio;
  const sorted = notes.slice().sort(function(x,y){ return bcStaffStep(x)-bcStaffStep(y); });
  const lowSt = bcStaffStep(sorted[0]), highSt = bcStaffStep(sorted[sorted.length-1]);
  /* Kierunek laski: decyduje dźwięk najdalej od środkowej linii —
     jeśli dalej w dół, laska w górę (po prawej), i odwrotnie. */
  const stemUp = (BC_STAFF_MID-lowSt) >= (highSt-BC_STAFF_MID);
  const headW = 13.6;
  /* Sekunda: przy lasce w górę wyższa nuta idzie na prawo od laski,
     przy lasce w dół niższa nuta idzie na lewo. */
  const xoff = sorted.map(function(){ return 0; });
  if(stemUp){
    for(let i=1;i<sorted.length;i++) if(bcStaffStep(sorted[i])-bcStaffStep(sorted[i-1])<=1 && xoff[i-1]===0) xoff[i] = 1;
  } else {
    for(let i=sorted.length-2;i>=0;i--) if(bcStaffStep(sorted[i+1])-bcStaffStep(sorted[i])<=1 && xoff[i+1]===0) xoff[i] = -1;
  }
  /* Ta sama litera dwa razy (np. des i dis w 7alt) — dźwięk bez znaku
     dostaje kasownik. */
  const natural = sorted.map(function(n){
    return !n.a && sorted.some(function(m){ return m!==n && m.l===n.l && m.o===n.o && m.a; });
  });
  /* Znaki chromatyczne w kolumnach od góry: znak trafia do pierwszej
     kolumny, w której najbliższy znak jest co najmniej septymę dalej. */
  const accCol = [], colsLast = [];
  for(let i=sorted.length-1;i>=0;i--){
    if(!sorted[i].a && !natural[i]) continue;
    const st = bcStaffStep(sorted[i]);
    let k = 0;
    while(colsLast[k]!=null && colsLast[k]-st < 6) k++;
    colsLast[k] = st; accCol[i] = k;
  }
  const accW = 13;
  const hasLeft = xoff.some(function(v){ return v<0; }), hasRight = xoff.some(function(v){ return v>0; });
  const cx = clefW + 34 + colsLast.length*accW + (hasLeft ? headW : 0);
  const W = cx + headW*(hasRight ? 2 : 1) + 40;
  let body = '', minY = top, maxY = bot;
  for(let i=0;i<5;i++){ const ly = top+i*SG; body += '<line x1="6" y1="'+ly+'" x2="'+(W-6)+'" y2="'+ly+'" stroke="'+c+'" stroke-width="2"/>'; }
  const ch = SG*TON_CLEF.chMul, cw = ch*TON_CLEF.ratio;
  const cyClef = (top + TON_CLEF.refIdx*SG) - TON_CLEF.pct*ch;
  body += '<image href="'+TON_CLEF.url+'" x="8" y="'+cyClef.toFixed(1)+'" width="'+cw.toFixed(1)+'" height="'+ch.toFixed(1)+'" preserveAspectRatio="none"/>';
  /* Linie dodane — jedna na wysokość, szeroka na wszystkie główki. */
  const ledgerL = cx - headW/2 - 5 + (hasLeft ? -headW : 0), ledgerR = cx + headW/2 + 5 + (hasRight ? headW : 0);
  const yLow = tonNoteY(sorted[0].l, sorted[0].o), yHigh = tonNoteY(sorted[sorted.length-1].l, sorted[sorted.length-1].o);
  for(let ly=bot+SG; ly<=yLow+SG*0.3; ly+=SG) body += '<line x1="'+ledgerL+'" y1="'+ly+'" x2="'+ledgerR+'" y2="'+ly+'" stroke="'+c+'" stroke-width="1.8"/>';
  for(let ly=top-SG; ly>=yHigh-SG*0.3; ly-=SG) body += '<line x1="'+ledgerL+'" y1="'+ly+'" x2="'+ledgerR+'" y2="'+ly+'" stroke="'+c+'" stroke-width="1.8"/>';
  const accBaseX = cx - headW/2 - 9 - (hasLeft ? headW : 0);
  sorted.forEach(function(n, i){
    const y = tonNoteY(n.l, n.o);
    const nx = cx + xoff[i]*headW;
    if(n.a || natural[i]){
      const sym = natural[i] ? '♮' : (n.a==='bb' ? '𝄫' : tonAccSymbol(n.a));
      const gs = tonAccGlyphStyle(n.a==='bb' ? '♭' : sym);
      body += '<text x="'+(accBaseX - (accCol[i]||0)*accW)+'" y="'+(y+gs.dy)+'" font-size="'+gs.size+'" font-weight="700" fill="'+c+'" text-anchor="middle">'+sym+'</text>';
    }
    body += '<ellipse cx="'+nx+'" cy="'+y.toFixed(1)+'" rx="7.2" ry="5.6" fill="'+c+'" transform="rotate(-18,'+nx+','+y.toFixed(1)+')"/>';
    if(y-SG*1.4<minY) minY = y-SG*1.4;
    if(y+SG*1.4>maxY) maxY = y+SG*1.4;
  });
  /* Laska: przez wszystkie główki + 3,5 odstępu poza skrajną nutę
     (i co najmniej do środkowej linii, gdy akord leży daleko od niej). */
  const midY = top + 2*SG;
  if(stemUp){
    const sx = cx + 6.4;
    const yEnd = Math.min(yHigh - SG*3.5, midY);
    body += '<line x1="'+sx+'" y1="'+(yLow-1).toFixed(1)+'" x2="'+sx+'" y2="'+yEnd.toFixed(1)+'" stroke="'+c+'" stroke-width="1.9"/>';
    if(yEnd-SG*0.5<minY) minY = yEnd-SG*0.5;
  } else {
    const sx = cx - 6.4;
    const yEnd = Math.max(yLow + SG*3.5, midY);
    body += '<line x1="'+sx+'" y1="'+(yHigh+1).toFixed(1)+'" x2="'+sx+'" y2="'+yEnd.toFixed(1)+'" stroke="'+c+'" stroke-width="1.9"/>';
    if(yEnd+SG*0.5>maxY) maxY = yEnd+SG*0.5;
  }
  const vbTop = Math.min(0, minY), vbBot = Math.max(bot+24, maxY);
  const H = vbBot-vbTop;
  return '<svg class="bc-staff-svg" viewBox="0 '+vbTop.toFixed(1)+' '+W.toFixed(1)+' '+H.toFixed(1)+'" style="width:'+Math.round(W*1.6)+'px;max-width:100%;height:auto;display:block;margin:0 auto;">'+body+'</svg>';
}

/* ── Pomocnicza mini-klawiatura (Nazwij akord) ──
   Pływające okienko z jedną oktawą c–h bez podpisów: można zaznaczać
   klawisze (np. odtworzyć sobie podane dźwięki), przesuwać okienko
   za pasek tytułu, odsłuchać zaznaczone. */
let bcMiniSel = new Set();
const BC_MINI_LAYOUT = bcBuildKeyboardLayout('C', 7, 60);
function bcToggleMiniPiano(force){
  const el = document.getElementById('bcMiniPiano');
  if(!el) return;
  if(el.parentNode!==document.body) document.body.appendChild(el); /* fixed względem okna, nie karty */
  const show = typeof force==='boolean' ? force : el.style.display==='none';
  el.style.display = show ? 'flex' : 'none';
  if(show){ bcRenderMiniPiano(); bcSetKeySound(bcKeySound); }
}
function bcRenderMiniPiano(){
  const box = document.getElementById('bcMiniKeys');
  if(!box) return;
  box.innerHTML = bcPianoHTML(BC_MINI_LAYOUT, {
    labels:false,
    keyClass: function(pc){ return bcMiniSel.has(pc) ? ' sel' : ''; },
    onclick: function(k){ return 'bcMiniKey('+k.pc+','+k.midi+')'; },
    maxKeyW: 38
  });
}
function bcMiniKey(pc, midi){
  if(bcKeySound) bcPlayMidis([midi], 0.7, 0);
  if(bcMiniSel.has(pc)) bcMiniSel.delete(pc); else bcMiniSel.add(pc);
  bcRenderMiniPiano();
}
function bcMiniPlay(){
  const pcs = Array.from(bcMiniSel).sort(function(a,b){ return a-b; });
  bcPlayMidis(pcs.map(function(pc){ return 60+pc; }), 1.4);
}
function bcMiniClear(){ bcMiniSel = new Set(); bcRenderMiniPiano(); }
(function bcInitMiniDrag(){
  let drag = null;
  document.addEventListener('pointerdown', function(e){
    const head = e.target.closest && e.target.closest('#bcMiniPiano .bc-mini-head');
    if(!head || e.target.closest('button')) return;
    const win = document.getElementById('bcMiniPiano');
    const r = win.getBoundingClientRect();
    drag = {dx:e.clientX-r.left, dy:e.clientY-r.top, win:win};
    head.setPointerCapture && head.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  document.addEventListener('pointermove', function(e){
    if(!drag) return;
    const w = drag.win, W = window.innerWidth, H = window.innerHeight;
    const x = Math.max(0, Math.min(W - w.offsetWidth, e.clientX - drag.dx));
    const y = Math.max(0, Math.min(H - 40, e.clientY - drag.dy));
    w.style.left = x+'px'; w.style.top = y+'px'; w.style.right = 'auto'; w.style.bottom = 'auto';
  });
  document.addEventListener('pointerup', function(){ drag = null; });
})();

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
  bcAppendNoSlash(fb, bcCurrent);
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
  bcAppendNoSlash(fb, bcCurrent);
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
  if(m!=='nameChord') bcToggleMiniPiano(false);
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
  if(document.getElementById('bcLetterKb')) bcSetKbLang(lang);
  if(document.getElementById('bcNameKb')) bcSetNkLang(lang);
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
  ['bcPianoPlayHint','bcTypedPlayHint','bcNameTypedPlayHint'].forEach(function(id){ bcSetPlayHint(id, ''); });
  bcMiniSel = new Set(); bcRenderMiniPiano();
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
  bcSetKeySound(bcKeySound);
  const nk = document.getElementById('bcNameKb');
  if(nk && !nk.innerHTML) bcRenderNameKb();
  if(!bcCurrent) bcNewChord();
}
function hideBuildChordMode(){
  bcToggleMiniPiano(false);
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
