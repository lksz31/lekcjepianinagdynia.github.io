/* ═══════════════════════════════════════
   tonacje.js – koło kwintowe: tonacje, gamy, akordy T-S-D, pasaże z palcowaniem
   ═══════════════════════════════════════ */

const TON_LETTERS = ['C','D','E','F','G','A','H'];

/* Koło kwintowe, 12 pozycji w kierunku zgodnym z ruchem wskazówek zegara,
   zaczynając od C-dur na górze. Każda pozycja niesie tonikę dur i moll
   (ta sama liczba znaków przykluczowych) oraz litery, które dostają
   krzyżyk/bemol. Litery zapisane w prawdziwym systemie 7 liter (C D E F G A H) —
   "B" nie istnieje jako osobna litera: to H obniżone o pół tonu. */
const TON_POSITIONS = [
  {majorTonic:'C', minorTonic:'A', accType:'none',  accLetters:[]},
  {majorTonic:'G', minorTonic:'E', accType:'sharp', accLetters:['F']},
  {majorTonic:'D', minorTonic:'H', accType:'sharp', accLetters:['F','C']},
  {majorTonic:'A', minorTonic:'F', accType:'sharp', accLetters:['F','C','G']},
  {majorTonic:'E', minorTonic:'C', accType:'sharp', accLetters:['F','C','G','D']},
  {majorTonic:'H', minorTonic:'G', accType:'sharp', accLetters:['F','C','G','D','A']},
  {majorTonic:'F', minorTonic:'D', accType:'sharp', accLetters:['F','C','G','D','A','E']},
  {majorTonic:'D', minorTonic:'H', accType:'flat',  accLetters:['H','E','A','D','G']},
  {majorTonic:'A', minorTonic:'F', accType:'flat',  accLetters:['H','E','A','D']},
  {majorTonic:'E', minorTonic:'C', accType:'flat',  accLetters:['H','E','A']},
  {majorTonic:'H', minorTonic:'G', accType:'flat',  accLetters:['H','E']},
  {majorTonic:'F', minorTonic:'D', accType:'flat',  accLetters:['H']}
];

/* Palcowanie gamy durowej/molowej (naturalnej), 1 oktawa w górę, osobno dla
   prawej (RH) i lewej (LH) ręki — wg standardowej, powszechnie uczonej
   zasady: kciuk nigdy nie ląduje na czarnym klawiszu. Indeksy 0–11
   odpowiadają pozycjom w TON_POSITIONS. */
const TON_FINGER_RH_MAJOR = ['1 2 3 1 2 3 4 5','1 2 3 1 2 3 4 5','1 2 3 1 2 3 4 5','1 2 3 1 2 3 4 5','1 2 3 1 2 3 4 5','1 2 3 1 2 3 4 5','2 3 4 1 2 3 1 2','2 3 1 2 3 4 1 2','2 3 1 2 3 1 2 3','2 1 2 3 4 1 2 3','2 1 2 3 1 2 3 4','1 2 3 4 1 2 3 4'];
const TON_FINGER_LH_MAJOR = ['5 4 3 2 1 3 2 1','5 4 3 2 1 3 2 1','5 4 3 2 1 3 2 1','5 4 3 2 1 3 2 1','5 4 3 2 1 3 2 1','4 3 2 1 4 3 2 1','4 3 2 1 3 2 1 2','3 2 1 4 3 2 1 2','3 2 1 4 3 2 1 2','2 1 4 3 2 1 3 2','2 1 4 3 2 1 3 2','5 4 3 2 1 3 2 1'];
const TON_FINGER_RH_MINOR = ['1 2 3 1 2 3 4 5','1 2 3 1 2 3 4 5','1 2 3 1 2 3 4 5','2 3 1 2 3 4 1 2','2 3 1 2 3 4 1 2','2 3 1 2 3 1 2 3','2 1 2 3 4 1 2 3','2 1 2 3 1 2 3 4','1 2 3 4 1 2 3 4','1 2 3 1 2 3 4 5','1 2 3 1 2 3 4 5','1 2 3 1 2 3 4 5'];
const TON_FINGER_LH_MINOR = ['5 4 3 2 1 3 2 1','5 4 3 2 1 3 2 1','4 3 2 1 4 3 2 1','4 3 2 1 3 2 1 2','3 2 1 4 3 2 1 2','3 2 1 3 2 1 3 2','2 1 4 3 2 1 3 2','2 1 3 2 1 4 3 2','5 4 3 2 1 3 2 1','5 4 3 2 1 3 2 1','5 4 3 2 1 3 2 1','5 4 3 2 1 3 2 1'];

/* Akord D (dominanta) w tonacjach molowych budowany jest na gamie molowej
   harmonicznej (podwyższony VII stopień), żeby był durowy — tak jak uczy
   się kadencji T-S-D w szkole muzycznej. T i S zostają z gamy naturalnej.
   Podane wprost jako {l:litera, a:znak('', '#', '##', 'n'=kasownik), o:oktawa}. */
const TON_DOM_OVERRIDE_MINOR = [
  [{l:'E',a:'',o:0},{l:'G',a:'#',o:0},{l:'H',a:'',o:1}],
  [{l:'H',a:'',o:0},{l:'D',a:'#',o:0},{l:'F',a:'#',o:1}],
  [{l:'F',a:'#',o:0},{l:'A',a:'#',o:0},{l:'C',a:'#',o:1}],
  [{l:'C',a:'#',o:0},{l:'E',a:'#',o:0},{l:'G',a:'#',o:1}],
  [{l:'G',a:'#',o:0},{l:'H',a:'#',o:0},{l:'D',a:'#',o:1}],
  [{l:'D',a:'#',o:0},{l:'F',a:'##',o:0},{l:'A',a:'#',o:1}],
  [{l:'A',a:'#',o:0},{l:'C',a:'##',o:0},{l:'E',a:'#',o:1}],
  [{l:'F',a:'',o:0},{l:'A',a:'n',o:0},{l:'C',a:'',o:1}],
  [{l:'C',a:'',o:0},{l:'E',a:'n',o:0},{l:'G',a:'',o:1}],
  [{l:'G',a:'',o:0},{l:'H',a:'n',o:0},{l:'D',a:'',o:1}],
  [{l:'D',a:'',o:0},{l:'F',a:'#',o:0},{l:'A',a:'',o:1}],
  [{l:'A',a:'',o:0},{l:'C',a:'#',o:0},{l:'E',a:'',o:1}]
];

function tonPitchIndex(letter, octaveIdx){ return octaveIdx*7 + TON_LETTERS.indexOf(letter); }

/* Nazwa nuty w konwencji polskiej (cis, es, as, b...) z oktawowym
   oznaczeniem ¹/²/³ — spójne z resztą serwisu (Zagrajkowo, fiszki). */
function tonNoteLabel(letter, acc, octaveIdx){
  const lower = letter.toLowerCase();
  let stem;
  if(acc==='#') stem = lower+'is';
  else if(acc==='##') stem = lower+'isis';
  else if(acc==='b'){
    if(letter==='H') stem = 'b';
    else if(letter==='E') stem = 'es';
    else if(letter==='A') stem = 'as';
    else stem = lower+'es';
  } else stem = lower; /* '' lub 'n' (kasownik) — sama litera */
  const marks = {'-2':'', '-1':'', '0':'¹', '1':'²', '2':'³', '3':'⁴'};
  const octMark = marks[String(octaveIdx)] || '';
  if(octaveIdx <= -2) return stem.toUpperCase()+octMark;
  return stem+octMark;
}

function tonPluralForm(count, singular, few, many){
  if(count===1) return singular;
  if(count>=2 && count<=4) return few;
  return many;
}

function tonKeyName(letter, acc, isMinor){
  let stem;
  const lower = letter.toLowerCase();
  if(acc==='#') stem = lower+'is';
  else if(acc==='b'){
    if(letter==='H') stem='b'; else if(letter==='E') stem='es'; else if(letter==='A') stem='as'; else stem=lower+'es';
  } else stem = lower;
  if(isMinor) return stem+'-moll';
  return stem.charAt(0).toUpperCase()+stem.slice(1)+'-dur';
}

/* Buduje gamę (tablica nut) zaczynając domyślnie od toniki w oktawie
   razkreślnej (octaveIdx 0) — ujednolicony rejestr do wyświetlania,
   niezależny od prawdziwego, "naturalnego" rejestru danej tonacji.
   baseOctave pozwala przesunąć cały rejestr dla pojedynczej tonacji
   (patrz tonBaseOctave) — np. b-moll zapisywane od małego b. */
function tonBuildScale(tonicLetter, accType, accLetters, steps, baseOctave){
  baseOctave = baseOctave || 0;
  const startIdx = TON_LETTERS.indexOf(tonicLetter);
  const acc = accType==='sharp' ? '#' : (accType==='flat' ? 'b' : '');
  const notes = [];
  for(let i=0;i<=steps;i++){
    const letter = TON_LETTERS[(startIdx+i)%7];
    const octaveIdx = baseOctave + Math.floor((startIdx+i)/7);
    notes.push({l:letter, a: accLetters.indexOf(letter)>=0 ? acc : '', o:octaveIdx});
  }
  return notes;
}

/* Rejestr wyjątkowy dla pojedynczych tonacji, gdzie ujednolicony start
   od toniki razkreślnej wygląda nienaturalnie na pięciolinii — np.
   b-moll ma być zapisywane od małego b (pod pierwszą dodaną linią
   dolną), czyli oktawę niżej niż domyślnie. */
function tonBaseOctave(posIdx, isMinor){
  if(posIdx===7 && isMinor) return -1; /* b-moll */
  return 0;
}

function tonKeyData(posIdx, isMinor){
  const pos = TON_POSITIONS[posIdx];
  const tonicLetter = isMinor ? pos.minorTonic : pos.majorTonic;
  const rawAcc = pos.accType==='sharp' ? '#' : (pos.accType==='flat' ? 'b' : '');
  const acc = pos.accLetters.indexOf(tonicLetter)>=0 ? rawAcc : '';
  const baseOctave = tonBaseOctave(posIdx, isMinor);
  const scalePool = tonBuildScale(tonicLetter, pos.accType, pos.accLetters, 21, baseOctave); /* zapas pod akordy i 2 oktawy */
  let chordD;
  if(isMinor){
    chordD = TON_DOM_OVERRIDE_MINOR[posIdx].map(n=>({l:n.l, a:n.a, o:n.o+baseOctave}));
  }else{
    chordD = [scalePool[4], scalePool[6], scalePool[8]];
  }
  const chordT = [scalePool[0], scalePool[2], scalePool[4]];
  const chordS = [scalePool[3], scalePool[5], scalePool[7]];
  return {
    posIdx, isMinor,
    tonicLetter, acc,
    name: tonKeyName(tonicLetter, acc, isMinor),
    accType: pos.accType, accCount: pos.accLetters.length, accLetters: pos.accLetters,
    scalePool,
    chordT, chordS, chordD,
    fingerRH: (isMinor?TON_FINGER_RH_MINOR:TON_FINGER_RH_MAJOR)[posIdx].split(' ').map(Number),
    fingerLH: (isMinor?TON_FINGER_LH_MINOR:TON_FINGER_LH_MAJOR)[posIdx].split(' ').map(Number)
  };
}

/* ══ Rysowanie pięciolinii z sekwencją nut (gama / akordy / pasaż) ══ */
const TON_CLEF = {
  url:'concept-art/wiolinowy-fiszki-bez-tla.png',
  ratio: 581/1361, chMul: 6.0, pct: 0.64, refIdx: 3,
  staffY:{C:10,D:9,E:8,F:7,G:6,A:5,H:4}
};
const TON_SG = 13, TON_STAFF_TOP = 24, TON_STEP_X = 46;

function tonNoteY(letter, octaveIdx){
  const staffY = TON_CLEF.staffY[letter] + octaveIdx*(-7);
  return TON_STAFF_TOP + staffY*TON_SG/2;
}

function tonAccSymbol(acc){
  if(acc==='#') return '♯';
  if(acc==='##') return '𝄪';
  if(acc==='b') return '♭';
  if(acc==='n') return '♮';
  return '';
}

/* Różne znaki chromatyczne mają inny "środek optyczny" względem linii
   bazowej SVG <text> — bemol (okrągły brzuszek u dołu znaku) trzeba
   podnieść wyżej i zrobić wyraźnie większym/grubszym, żeby jednoznacznie
   wskazywał obniżoną nutę; krzyżyk jest optycznie wyśrodkowany, więc
   wystarczy go tylko delikatnie powiększyć. baseSize/baseDy dotyczą
   znaków przy samej nucie — w sygnaturze przy kluczu dodajemy +2 do size. */
function tonAccGlyphStyle(sym){
  if(sym==='♭') return {dy:3.2, size:21};
  if(sym==='♮') return {dy:4.5, size:18};
  return {dy:5.5, size:18}; /* ♯ i 𝄪 */
}

/* Pozycje znaków przykluczowych w kluczu wiolinowym (litera → oktawa,
   w której rysuje się dany krzyżyk/bemol) — zweryfikowane względem
   standardowych obrazów sygnatur: Fis na górnej lince, Gis tuż nad
   pięciolinią jak w A-dur, pierwszy bemol (B) na środkowej lince itd. */
const TON_SIG_SHARP_OCT = {F:1,C:1,G:1,D:1,A:1,E:1};
const TON_SIG_FLAT_OCT  = {H:0,E:1,A:0,D:1,G:0};

function tonBuildKeySigGlyphs(accType, accLetters){
  if(accType==='none' || !accLetters.length) return [];
  const octMap = accType==='sharp' ? TON_SIG_SHARP_OCT : TON_SIG_FLAT_OCT;
  const sym = accType==='sharp' ? '♯' : '♭';
  return accLetters.map(function(l){ return {letter:l, octaveIdx: octMap[l], sym: sym}; });
}

/* groups: tablica "kolumn" — każda kolumna to tablica 1..3 nut grających
   jednocześnie (pojedyncza nuta gamy, albo akord). fingerRows: opcjonalnie
   {rh:[...]:per-kolumna, lh:[...]} do podpisania palców nad/pod kolumną.
   keySig: {type:'sharp'|'flat'|'none', letters:[...]} — rysowany raz, zaraz
   po kluczu; nuty, których znak dokładnie odpowiada temu w kluczu, NIE
   dostają już własnego znaku przy nucie (tylko odstępstwa od sygnatury —
   np. kasownik albo podwyższony VII stopień w molu harmonicznym — nadal
   są zaznaczane przy samej nucie, zgodnie z zasadami zapisu nutowego). */
const TON_ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X'];
/* degreeLabels: opcjonalnie podpis stopnia (cyfra rzymska) pod każdą kolumną. */
function tonBuildStaffSvg(groups, fingerRows, keySig, chordLabels, clickKeys, stepXOverride, degreeLabels){
  const c = '#1e3a8a';
  const stepX = stepXOverride || TON_STEP_X;
  const topLine = TON_STAFF_TOP, botLine = TON_STAFF_TOP+4*TON_SG, ledW = 10;
  const clefW = TON_SG*TON_CLEF.chMul*TON_CLEF.ratio;
  const sigGlyphs = keySig ? tonBuildKeySigGlyphs(keySig.type, keySig.letters) : [];
  const sigW = sigGlyphs.length ? sigGlyphs.length*15 + 14 : 0;
  const leftPad = clefW + 20 + sigW;
  const W = leftPad + groups.length*stepX + 24;
  const sigDefaultAcc = keySig && keySig.type!=='none' ? (keySig.type==='sharp'?'#':'b') : null;

  let ledgerMinY = topLine, ledgerMaxY = botLine;
  let body = '';
  for(let i=0;i<5;i++){
    const ly = TON_STAFF_TOP + i*TON_SG;
    body += '<line x1="6" y1="'+ly+'" x2="'+(W-6)+'" y2="'+ly+'" stroke="'+c+'" stroke-width="2"/>';
  }
  const ch = TON_SG*TON_CLEF.chMul, cw = ch*TON_CLEF.ratio;
  const cy = (TON_STAFF_TOP + TON_CLEF.refIdx*TON_SG) - TON_CLEF.pct*ch;
  body += '<image href="'+TON_CLEF.url+'" x="8" y="'+cy.toFixed(1)+'" width="'+cw.toFixed(1)+'" height="'+ch.toFixed(1)+'" preserveAspectRatio="none"/>';

  sigGlyphs.forEach(function(g, gi){
    const gx = clefW + 20 + gi*15;
    const gy = tonNoteY(g.letter, g.octaveIdx);
    const gs = tonAccGlyphStyle(g.sym);
    body += '<text x="'+gx+'" y="'+(gy+gs.dy)+'" font-size="'+(gs.size+2)+'" font-weight="700" fill="'+c+'" text-anchor="middle">'+g.sym+'</text>';
    if(gy-TON_SG*1.3<ledgerMinY) ledgerMinY = gy-TON_SG*1.3;
    if(gy+TON_SG*1.3>ledgerMaxY) ledgerMaxY = gy+TON_SG*1.3;
  });

  groups.forEach(function(chord, gi){
    const cx = leftPad + gi*stepX + stepX/2;
    let groupMinY = Infinity, groupMaxY = -Infinity;
    let groupBody = '';
    chord.forEach(function(n){
      const noteY = tonNoteY(n.l, n.o);
      if(noteY < groupMinY) groupMinY = noteY;
      if(noteY > groupMaxY) groupMaxY = noteY;
      if(noteY > botLine + TON_SG*0.5){
        let ly = botLine+TON_SG;
        while(ly <= noteY+TON_SG*0.3){ groupBody += '<line x1="'+(cx-ledW)+'" y1="'+ly+'" x2="'+(cx+ledW)+'" y2="'+ly+'" stroke="'+c+'" stroke-width="1.8"/>'; if(ly>ledgerMaxY)ledgerMaxY=ly; ly += TON_SG; }
      }
      if(noteY < topLine - TON_SG*0.5){
        let ly = topLine-TON_SG;
        while(ly >= noteY-TON_SG*0.3){ groupBody += '<line x1="'+(cx-ledW)+'" y1="'+ly+'" x2="'+(cx+ledW)+'" y2="'+ly+'" stroke="'+c+'" stroke-width="1.8"/>'; if(ly<ledgerMinY)ledgerMinY=ly; ly -= TON_SG; }
      }
      if(noteY-TON_SG*1.5<ledgerMinY) ledgerMinY = noteY-TON_SG*1.5;
      if(noteY+TON_SG*1.5>ledgerMaxY) ledgerMaxY = noteY+TON_SG*1.5;
      const impliedBySig = keySig && keySig.letters.indexOf(n.l)>=0 ? sigDefaultAcc : '';
      const needsOwnSymbol = (n.a||'') !== (impliedBySig||'');
      const sym = needsOwnSymbol ? tonAccSymbol(n.a) : '';
      if(sym){
        const gs = tonAccGlyphStyle(sym);
        groupBody += '<text x="'+(cx-16)+'" y="'+(noteY+gs.dy)+'" font-size="'+gs.size+'" font-weight="700" fill="'+c+'" text-anchor="middle">'+sym+'</text>';
      }
      groupBody += '<ellipse cx="'+cx+'" cy="'+noteY.toFixed(1)+'" rx="7.2" ry="5.6" fill="'+c+'" transform="rotate(-18,'+cx+','+noteY+')"/>';
    });
    /* Palcowanie tuż przy SAMEJ nucie (nad najwyższą / pod najniższą
       w tej kolumnie), nie przy stałej wysokości względem pięciolinii —
       inaczej przy gamie na 2 oktawy wysokie nuty "przebijałyby" przez
       numerki umieszczone tylko nad samą pięciolinią. */
    if(fingerRows){
      if(fingerRows.rh && fingerRows.rh[gi]!=null){
        const fy = Math.min(groupMinY, topLine) - TON_SG*1.3;
        groupBody += '<text x="'+cx+'" y="'+fy.toFixed(1)+'" font-size="13" font-weight="800" fill="#d4af37" text-anchor="middle">'+fingerRows.rh[gi]+'</text>';
        if(fy-TON_SG*0.6 < ledgerMinY) ledgerMinY = fy-TON_SG*0.6;
      }
      if(fingerRows.lh && fingerRows.lh[gi]!=null){
        const fy = Math.max(groupMaxY, botLine) + TON_SG*1.6;
        groupBody += '<text x="'+cx+'" y="'+fy.toFixed(1)+'" font-size="13" font-weight="800" fill="#8a6d1a" text-anchor="middle">'+fingerRows.lh[gi]+'</text>';
        if(fy+TON_SG*0.6 > ledgerMaxY) ledgerMaxY = fy+TON_SG*0.6;
      }
    }
    if(degreeLabels && degreeLabels[gi]){
      const allLowest = groups.reduce(function(m, g){ return g.reduce(function(mm, n){ return Math.max(mm, tonNoteY(n.l, n.o)); }, m); }, botLine);
      const dy = allLowest + TON_SG*(fingerRows && fingerRows.lh ? 2.9 : 1.6);
      groupBody += '<text x="'+cx+'" y="'+dy.toFixed(1)+'" font-size="11.5" font-weight="800" fill="#64748b" text-anchor="middle" font-family="Georgia,serif">'+degreeLabels[gi]+'</text>';
      if(dy+TON_SG*0.6 > ledgerMaxY) ledgerMaxY = dy+TON_SG*0.6;
    }
    /* Podpis pod akordem: funkcja (T/S/D) i nazwa akordu (np. "E-dur") —
       dwie linijki pod najniższą nutą kolumny. */
    if(chordLabels && chordLabels[gi]){
      const fn = chordLabels[gi].fn||'';
      const fnSize = fn.length>4 ? 10.5 : 14;
      const baseY = Math.max(groupMaxY, botLine) + TON_SG*1.5;
      groupBody += '<text x="'+cx+'" y="'+baseY.toFixed(1)+'" font-size="'+fnSize+'" font-weight="800" fill="'+c+'" text-anchor="middle">'+fn+'</text>';
      if(chordLabels[gi].name){
        const nameY = baseY + TON_SG*1.15;
        groupBody += '<text x="'+cx+'" y="'+nameY.toFixed(1)+'" font-size="12" fill="#64748b" text-anchor="middle">'+chordLabels[gi].name+'</text>';
        if(nameY+TON_SG*0.5 > ledgerMaxY) ledgerMaxY = nameY+TON_SG*0.5;
      } else if(baseY+TON_SG*0.5 > ledgerMaxY){ ledgerMaxY = baseY+TON_SG*0.5; }
    }
    /* Kolumny akordów T/S/D są klikalne — pokazują przewroty danego akordu. */
    if(clickKeys && clickKeys[gi]!=null){
      body += '<g class="ton-chord-col" style="cursor:pointer" onclick="tonShowInversions(\''+clickKeys[gi]+'\')">'+groupBody+'</g>';
    } else {
      body += groupBody;
    }
  });

  const vbTop = Math.min(0, ledgerMinY-TON_SG*0.5);
  const vbBot = Math.max(TON_STAFF_TOP+4*TON_SG+24, ledgerMaxY+TON_SG*0.5);
  return '<svg viewBox="0 '+vbTop.toFixed(1)+' '+W+' '+(vbBot-vbTop).toFixed(1)+'" style="width:100%;height:auto;display:block;">'+body+'</svg>';
}

/* ══ Stan widoku tonacji ══ */
let tonSelected = null; /* {posIdx, isMinor} */
let tonOctaves = 1;
let tonHand = 'rh';
let tonInversionFn = null; /* 'T' | 'S' | 'D' | null — który akord ma pokazane przewroty */

function tonBuildCircleSvg(){
  const cx=220, cy=220, rOuter=200, rOuterLabel=175, rInner=120, rInnerLabel=95;
  let s = '<svg id="cofSvg" viewBox="0 0 440 440" xmlns="http://www.w3.org/2000/svg">';
  for(let i=0;i<12;i++){
    const a0 = (i*30-90-15)*Math.PI/180, a1 = (i*30-90+15)*Math.PI/180;
    const outerPath = tonWedgePath(cx,cy,rInner,rOuter,a0,a1);
    const innerPath = tonWedgePath(cx,cy,0,rInner,a0,a1);
    const majorName = tonKeyData(i, false).name;
    const minorName = tonKeyData(i, true).name;
    const selMaj = tonSelected && tonSelected.posIdx===i && !tonSelected.isMinor;
    const selMin = tonSelected && tonSelected.posIdx===i && tonSelected.isMinor;
    const angMid = (i*30-90)*Math.PI/180;
    const lxO = cx+rOuterLabel*Math.cos(angMid), lyO = cy+rOuterLabel*Math.sin(angMid);
    const lxI = cx+rInnerLabel*Math.cos(angMid), lyI = cy+rInnerLabel*Math.sin(angMid);
    s += '<path class="cof-wedge cof-outer'+(selMaj?' sel':'')+'" d="'+outerPath+'" data-pos="'+i+'" data-minor="0" onclick="tonSelectKey('+i+',false)"/>';
    s += '<path class="cof-wedge cof-inner'+(selMin?' sel':'')+'" d="'+innerPath+'" data-pos="'+i+'" data-minor="1" onclick="tonSelectKey('+i+',true)"/>';
    s += '<text class="cof-label-major" x="'+lxO.toFixed(1)+'" y="'+lyO.toFixed(1)+'" text-anchor="middle" dominant-baseline="middle">'+majorName.replace('-dur','')+'</text>';
    s += '<text class="cof-label-minor" x="'+lxI.toFixed(1)+'" y="'+lyI.toFixed(1)+'" text-anchor="middle" dominant-baseline="middle">'+minorName.replace('-moll','')+'</text>';
  }
  s += '</svg>';
  return s;
}

function tonWedgePath(cx,cy,r0,r1,a0,a1){
  const p = function(r,a){ return [(cx+r*Math.cos(a)).toFixed(2), (cy+r*Math.sin(a)).toFixed(2)]; };
  const P1=p(r1,a0), P2=p(r1,a1), P3=p(r0,a1), P4=p(r0,a0);
  if(r0===0){
    return 'M '+P4[0]+' '+P4[1]+' L '+P1[0]+' '+P1[1]+' A '+r1+' '+r1+' 0 0 1 '+P2[0]+' '+P2[1]+' Z';
  }
  return 'M '+P1[0]+' '+P1[1]+' A '+r1+' '+r1+' 0 0 1 '+P2[0]+' '+P2[1]+' L '+P3[0]+' '+P3[1]+' A '+r0+' '+r0+' 0 0 0 '+P4[0]+' '+P4[1]+' Z';
}

function tonSelectKey(posIdx, isMinor){
  tonSelected = {posIdx, isMinor};
  tonInversionFn = null;
  document.getElementById('cofWrap').innerHTML = tonBuildCircleSvg();
  tonRenderDetail();
}

/* Przewroty triady: pol. zasadnicza [R,3,5]; przewrót 1 [3,5,R+8]; przewrót 2 [5,R+8,3+8]. */
function tonChordInversions(chord){
  const bump = function(n){ return {l:n.l, a:n.a, o:n.o+1}; };
  return [
    chord,
    [chord[1], chord[2], bump(chord[0])],
    [chord[2], bump(chord[0]), bump(chord[1])]
  ];
}

function tonShowInversions(fn){
  tonInversionFn = (tonInversionFn===fn) ? null : fn;
  tonRenderInversions();
}

function tonRenderInversions(){
  const wrap = document.getElementById('tonInversions');
  if(!wrap) return;
  if(!tonInversionFn || !tonSelected){ wrap.innerHTML = ''; wrap.style.display = 'none'; return; }
  const kd = tonKeyData(tonSelected.posIdx, tonSelected.isMinor);
  const chordMap = {T:kd.chordT, S:kd.chordS, D:kd.chordD};
  const chord = chordMap[tonInversionFn];
  if(!chord){ wrap.innerHTML = ''; wrap.style.display = 'none'; return; }
  const isMinorQuality = tonInversionFn==='D' ? false : kd.isMinor;
  const invs = tonChordInversions(chord);
  const invLabels = [
    {fn:'Zasadnicza', name:''},
    {fn:'Przewrót 1', name:''},
    {fn:'Przewrót 2', name:''}
  ];
  const keySig = {type: kd.accType, letters: kd.accLetters};
  wrap.style.display = 'flex';
  wrap.innerHTML = '<h4>Przewroty akordu '+tonInversionFn+' ('+tonKeyName(chord[0].l, chord[0].a, isMinorQuality)+')</h4>'+
    '<div class="ton-staff-wrap">'+tonBuildStaffSvg(invs, null, keySig, invLabels, null, 76)+'</div>';
}

function tonSetOctaves(n){
  tonOctaves = n;
  document.querySelectorAll('#octaveBtnRow .tonacje-opt-btn').forEach(function(b){ b.classList.toggle('active', parseInt(b.dataset.oct,10)===n); });
  tonRenderDetail();
}
function tonSetHand(h){
  tonHand = h;
  document.querySelectorAll('#handBtnRow .tonacje-opt-btn').forEach(function(b){ b.classList.toggle('active', b.dataset.hand===h); });
  tonRenderDetail();
}

function tonRenderDetail(){
  const panel = document.getElementById('tonDetail');
  if(!tonSelected){ panel.style.display='none'; return; }
  panel.style.display='flex';
  const kd = tonKeyData(tonSelected.posIdx, tonSelected.isMinor);

  document.getElementById('tonDetailTitle').textContent = kd.name;
  const sigWord = kd.accType==='sharp' ? tonPluralForm(kd.accCount,'krzyżyk','krzyżyki','krzyżyków') : tonPluralForm(kd.accCount,'bemol','bemole','bemoli');
  const sigNames = kd.accLetters.map(function(l){
    if(kd.accType==='sharp') return l+'is';
    if(l==='H') return 'B';
    if(l==='E') return 'Es';
    if(l==='A') return 'As';
    return l+'es';
  });
  const sigText = kd.accCount===0 ? 'Brak znaków przykluczowych' : kd.accCount+' '+sigWord+' przy kluczu ('+sigNames.join(', ')+')';
  document.getElementById('tonDetailSigs').textContent = sigText;

  const keySig = {type: kd.accType, letters: kd.accLetters};

  /* Gama — 1 lub 2 oktawy, z palcowaniem wg wybranej ręki/rąk */
  const steps = tonOctaves*7;
  const scaleNotes = kd.scalePool.slice(0, steps+1);
  const scaleFingerRH = tonOctaves===1 ? kd.fingerRH.slice(0,8) : tonTwoOctaveFingering(kd.fingerRH, 'rh');
  const scaleFingerLH = tonOctaves===1 ? kd.fingerLH.slice(0,8) : tonTwoOctaveFingering(kd.fingerLH, 'lh');
  const scaleRows = {};
  if(tonHand==='rh' || tonHand==='both') scaleRows.rh = scaleFingerRH;
  if(tonHand==='lh' || tonHand==='both') scaleRows.lh = scaleFingerLH;
  const scaleDegrees = scaleNotes.map(function(n, i){ return TON_ROMAN[i%7]; });
  document.getElementById('tonScaleStaff').innerHTML = tonBuildStaffSvg(scaleNotes.map(function(n){ return [n]; }), scaleRows, keySig, null, null, null, scaleDegrees);

  /* Akordy T – S – D, trzy kolumny, każda to triada — pod każdą
     podpisana funkcja i nazwa akordu (np. "E-dur"). D jest zawsze
     durowe (gama molowa harmoniczna), T i S mają jakość tej tonacji. */
  const chordLabels = [
    {fn:'T', name: tonKeyName(kd.chordT[0].l, kd.chordT[0].a, kd.isMinor)},
    {fn:'S', name: tonKeyName(kd.chordS[0].l, kd.chordS[0].a, kd.isMinor)},
    {fn:'D', name: tonKeyName(kd.chordD[0].l, kd.chordD[0].a, false)}
  ];
  document.getElementById('tonChordsStaff').innerHTML = tonBuildStaffSvg([kd.chordT, kd.chordS, kd.chordD], null, keySig, chordLabels, ['T','S','D']);
  tonRenderInversions();

  /* Pasaż — rozłożony akord toniki (R-3-5 na każdą oktawę, kończy się
     górnym prymesem), z uniwersalnym palcowaniem 1-2-3(-1-2-3...)-5 w RP
     i 5-3-2(-5-3-2...)-1 w LR — standardowe, niezależne od tonacji, bo
     przy akordzie łamanym (bez biegu legato) dłoń za każdym razem się
     przestawia, więc unikanie kciuka na czarnym klawiszu nie jest tu
     potrzebne tak jak w gamie. */
  const arp = tonBuildArpeggio(kd, tonOctaves);
  const arpRows = {};
  if(tonHand==='rh' || tonHand==='both') arpRows.rh = arp.fingerRH;
  if(tonHand==='lh' || tonHand==='both') arpRows.lh = arp.fingerLH;
  const arpDegrees = arp.notes.map(function(n, i){ return ['I','III','V'][i%3]; });
  document.getElementById('tonPassage').innerHTML = tonBuildStaffSvg(arp.notes.map(function(n){ return [n]; }), arpRows, keySig, null, null, null, arpDegrees);
}

/* Palcowanie gamy na 2 oktawy z tabeli 1-oktawowej. Ostatni palec w
   tabeli (np. 5 w C-dur PR) to palec KOŃCOWY, a pierwsze palce przed
   pierwszym kciukiem (np. 2-3 w Des-dur) to palce POCZĄTKOWE — w środku
   gamy gra się palcami, które ciągną bieg dalej:
   - tonika w środku: kciuk, jeśli gama zaczyna się kciukiem; inaczej
     kolejny palec po ostatnim z 1. oktawy (Des-dur: …1 → 2),
   - dźwięki przed pierwszym kciukiem w 2. oktawie — dalsze palce tej
     samej grupy (gis-moll: …1 2 | 3 4 | 1…), reszta jak w tabeli.
   Lewa ręka w górę to lustro prawej w dół — liczymy to samo na
   odwróconej tabeli. */
function tonContinueOctave(f){
  if(f[0]===1) return f.slice(0,7).concat([1], f.slice(1,8));
  const firstThumb = f.indexOf(1);
  const mid = f[6]+1;
  const part = [];
  for(let k=1;k<firstThumb;k++) part.push(mid+k);
  return f.slice(0,7).concat([mid], part, f.slice(firstThumb,8));
}
function tonTwoOctaveFingering(f, hand){
  if(hand==='rh') return tonContinueOctave(f);
  return tonContinueOctave(f.slice().reverse()).reverse();
}

function tonBuildArpeggio(kd, octaves){
  const notes = [], fingerRH = [], fingerLH = [];
  for(let oct=0; oct<octaves; oct++){
    notes.push(kd.scalePool[oct*7+0], kd.scalePool[oct*7+2], kd.scalePool[oct*7+4]);
    fingerRH.push(1,2,3);
    /* LR: 5 tylko na samym dole — tonika w środku pasażu to kciuk
       (5 3 2 1 3 2 1), potem 3. palec przechodzi nad kciukiem. */
    fingerLH.push(oct===0 ? 5 : 1, 3, 2);
  }
  notes.push(kd.scalePool[octaves*7+0]);
  fingerRH.push(5);
  fingerLH.push(1);
  return {notes, fingerRH, fingerLH};
}

function tonInitView(){
  document.getElementById('cofWrap').innerHTML = tonBuildCircleSvg();
  tonRenderDetail();
}

/* ── Przełączanie na widok "Wyświetl tonację" i z powrotem ──
   To osobny, 4. "tryb" w pasku trybów, ale NIE korzysta ze zmiennej
   `mode`/funkcji setMode() z ui.js (tamta uruchamia losowanie nuty do
   ćwiczeń, mikrofon itd. — niepotrzebne i mylące tutaj). Zamiast tego
   po prostu chowa panel ustawień + kartę ćwiczeń i pokazuje koło
   kwintowe w ich miejsce. */
function showTonacjeMode(){
  if(typeof hideGenChordsMode==='function') hideGenChordsMode();
  if(typeof hideBuildChordMode==='function') hideBuildChordMode();
  document.querySelectorAll('.mode-btns .mb').forEach(function(b){ b.classList.remove('active'); });
  const btn = document.getElementById('mb-tonacje');
  if(btn) btn.classList.add('active');
  /* Chowamy TYLKO szczegółowe ustawienia (#ctrlBody) — pasek z przyciskami
     trybów (.ctrl-topbar) musi zostać widoczny, inaczej nie da się wrócić
     do innego trybu z poziomu koła kwintowego. */
  const ctrlBody = document.getElementById('ctrlBody');
  if(ctrlBody) ctrlBody.style.display = 'none';
  const card = document.getElementById('card');
  if(card) card.style.display = 'none';
  const scoreBar = document.querySelector('.score-bar');
  if(scoreBar) scoreBar.style.display = 'none';
  const micOuter = document.getElementById('micSettingsOuter');
  if(micOuter) micOuter.style.display = 'none';
  document.getElementById('tonacjeView').style.display = 'flex';
  if(!tonSelected) tonInitView();
}
function hideTonacjeMode(){
  const view = document.getElementById('tonacjeView');
  if(view) view.style.display = 'none';
  const btn = document.getElementById('mb-tonacje');
  if(btn) btn.classList.remove('active');
  const ctrlBody = document.getElementById('ctrlBody');
  if(ctrlBody) ctrlBody.style.display = '';
  const card = document.getElementById('card');
  if(card) card.style.display = '';
  const scoreBar = document.querySelector('.score-bar');
  if(scoreBar) scoreBar.style.display = '';
  tonCloseAllFullscreen();
}

/* Pełnoekranowy podgląd pojedynczej sekcji (Gama / Akordy) — przełącza
   klasę na kontenerze sekcji, CSS robi resztę (position:fixed na cały
   ekran). Przycisk w nagłówku zmienia etykietę na "Zamknij". */
function tonToggleFullscreen(sectionId){
  const el = document.getElementById(sectionId);
  if(!el) return;
  const isFs = el.classList.toggle('ton-fullscreen');
  const btn = el.querySelector('.ton-fs-btn');
  if(btn) btn.textContent = isFs ? '✕ Zamknij' : '⛶ Pełny ekran';
  document.body.classList.toggle('ton-fs-active', document.querySelectorAll('.ton-detail-section.ton-fullscreen').length>0);
}
function tonCloseAllFullscreen(){
  document.querySelectorAll('.ton-detail-section.ton-fullscreen').forEach(function(el){
    el.classList.remove('ton-fullscreen');
    const btn = el.querySelector('.ton-fs-btn');
    if(btn) btn.textContent = '⛶ Pełny ekran';
  });
  document.body.classList.remove('ton-fs-active');
}
document.addEventListener('keydown', function(e){
  if(e.key==='Escape') tonCloseAllFullscreen();
});
