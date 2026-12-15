/* ═══════════════════════════════════════
   genchords.js – podtryb "Generuj akordy": losowy akord T-S-D (w losowej
   przewrotce) do rozpoznania, w jednym z 3 stylów podpisu — funkcyjnie
   (T/S/D), akordowo (nazwa akordu) albo bas cyfrowany (— / 6 / 6/4).
   Korzysta z teorii zbudowanej w tonacje.js (tonKeyData, tonChordInversions,
   tonKeyName, tonBuildStaffSvg) — nie duplikuje jej.
   ═══════════════════════════════════════ */

let gcStyle = 'funkcyjnie'; /* 'funkcyjnie' | 'akordowo' | 'basCyfrowany' */
let gcCurrent = null; /* {kd, fn, invIdx, chord, correct, options, answered} */
let gcScore = {total:0, correct:0};

const GC_BAS_LABELS = ['— (pozycja zasadnicza)', '6 (sekstakord)', '6/4 (kwartsekstakord)'];

function gcShuffle(arr){
  const a = arr.slice();
  for(let i=a.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    const t = a[i]; a[i]=a[j]; a[j]=t;
  }
  return a;
}
function gcPick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

function gcSetStyle(style){
  gcStyle = style;
  document.querySelectorAll('#gcStyleRow .tonacje-opt-btn').forEach(function(b){
    b.classList.toggle('active', b.dataset.style===style);
  });
  gcNewRound();
}

function gcNewRound(){
  const posIdx = Math.floor(Math.random()*12);
  const isMinor = Math.random()<0.5;
  const fn = gcPick(['T','S','D']);
  const invIdx = Math.floor(Math.random()*3);

  const kd = tonKeyData(posIdx, isMinor);
  const chordMap = {T:kd.chordT, S:kd.chordS, D:kd.chordD};
  const baseChord = chordMap[fn];
  const chord = tonChordInversions(baseChord)[invIdx];
  const chordIsMinorQuality = fn==='D' ? false : isMinor;
  const chordName = tonKeyName(baseChord[0].l, baseChord[0].a, chordIsMinorQuality);

  let correct, options;
  if(gcStyle==='funkcyjnie'){
    correct = fn;
    options = gcShuffle(['T','S','D']);
  } else if(gcStyle==='akordowo'){
    const names = {
      T: tonKeyName(kd.chordT[0].l, kd.chordT[0].a, isMinor),
      S: tonKeyName(kd.chordS[0].l, kd.chordS[0].a, isMinor),
      D: tonKeyName(kd.chordD[0].l, kd.chordD[0].a, false)
    };
    correct = names[fn];
    options = gcShuffle([names.T, names.S, names.D]);
  } else { /* basCyfrowany */
    correct = GC_BAS_LABELS[invIdx];
    options = gcShuffle(GC_BAS_LABELS);
  }

  gcCurrent = {kd, fn, invIdx, chord, chordName, correct, options, answered:false};

  const keySig = {type: kd.accType, letters: kd.accLetters};
  document.getElementById('gcStaff').innerHTML = tonBuildStaffSvg([chord], null, keySig);

  const answersEl = document.getElementById('gcAnswers');
  answersEl.innerHTML = options.map(function(opt, idx){
    return '<button type="button" class="gc-answer-btn" onclick="gcAnswerByIdx(this,'+idx+')">'+opt+'</button>';
  }).join('');

  document.getElementById('gcFeedback').textContent = '';
  document.getElementById('gcFeedback').className = 'gc-feedback';
  document.getElementById('gcNextBtn').style.display = 'none';
  gcRenderScore();
}

function gcAnswerByIdx(btnEl, idx){
  if(!gcCurrent) return;
  gcAnswer(btnEl, gcCurrent.options[idx]);
}

function gcAnswer(btnEl, choice){
  if(!gcCurrent || gcCurrent.answered) return;
  gcCurrent.answered = true;
  const isRight = choice===gcCurrent.correct;
  gcScore.total++;
  if(isRight) gcScore.correct++;

  document.querySelectorAll('#gcAnswers .gc-answer-btn').forEach(function(b){
    b.disabled = true;
    const isThis = b.textContent===choice;
    const isCorrectBtn = b.textContent===gcCurrent.correct;
    if(isCorrectBtn) b.classList.add('gc-correct');
    else if(isThis) b.classList.add('gc-wrong');
  });

  const fbEl = document.getElementById('gcFeedback');
  if(isRight){
    fbEl.textContent = '✓ Dobrze! To '+gcCurrent.correct+'.';
    fbEl.className = 'gc-feedback gc-ok';
  } else {
    fbEl.textContent = '✗ Niepoprawnie. Poprawna odpowiedź: '+gcCurrent.correct+' ('+gcCurrent.kd.name+', akord '+gcCurrent.fn+' — '+gcCurrent.chordName+').';
    fbEl.className = 'gc-feedback gc-bad';
  }
  document.getElementById('gcNextBtn').style.display = 'inline-block';
  gcRenderScore();
}

function gcRenderScore(){
  const el = document.getElementById('gcScore');
  if(!el) return;
  const pct = gcScore.total ? Math.round(100*gcScore.correct/gcScore.total) : 0;
  el.textContent = 'Wynik: '+gcScore.correct+'/'+gcScore.total+(gcScore.total ? ' ('+pct+'%)' : '');
}

/* ── Przełączanie na widok "Generuj akordy" i z powrotem — osobny
   pseudo-tryb, tak jak Wyświetl tonację: nie korzysta z setMode()/mode
   z ui.js (tamto uruchamia losowanie pojedynczej nuty i mikrofon). ── */
function showGenChordsMode(){
  if(typeof hideTonacjeMode==='function') hideTonacjeMode();
  if(typeof hideBuildChordMode==='function') hideBuildChordMode();
  document.querySelectorAll('.mode-btns .mb').forEach(function(b){ b.classList.remove('active'); });
  const btn = document.getElementById('mb-genchords');
  if(btn) btn.classList.add('active');
  const ctrlBody = document.getElementById('ctrlBody');
  if(ctrlBody) ctrlBody.style.display = 'none';
  const card = document.getElementById('card');
  if(card) card.style.display = 'none';
  const scoreBar = document.querySelector('.score-bar');
  if(scoreBar) scoreBar.style.display = 'none';
  const micOuter = document.getElementById('micSettingsOuter');
  if(micOuter) micOuter.style.display = 'none';
  document.getElementById('genChordsView').style.display = 'flex';
  if(!gcCurrent) gcNewRound();
}
function hideGenChordsMode(){
  const view = document.getElementById('genChordsView');
  if(view) view.style.display = 'none';
  const btn = document.getElementById('mb-genchords');
  if(btn) btn.classList.remove('active');
  const ctrlBody = document.getElementById('ctrlBody');
  if(ctrlBody) ctrlBody.style.display = '';
  const card = document.getElementById('card');
  if(card) card.style.display = '';
  const scoreBar = document.querySelector('.score-bar');
  if(scoreBar) scoreBar.style.display = '';
}
