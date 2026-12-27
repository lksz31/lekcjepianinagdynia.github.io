/* ══ Wielki finał „Ruszamy głazy!” ══
   Wspólny plik dla gry i wersji testowej; rejestruje się w minigry.js przez MG.add (przystanek z s.boss). */
(() => {
  const { loop, popText, geo, prog, qa } = MG.tools;
  /* ───────── WIELKI FINAŁ: filmik ze spritów + wspólne śpiewanie ─────────
     Zwierzątka zbierają się przy zatorze, nie wiedzą, jak ruszyć głazy. Jedno nuci — kamyczki drżą (nikt nie zauważa).
     Wszyscy smutni… wspólne „UGH!” kruszy kamyczki. Śpiewają chaotycznie — nic. Rozumieją: tylko razem, w harmonii!
     Minigra: 6 linijek do zaśpiewania po kolei (klik w zwierzątko albo klawisz), zator kruszy się co linijkę,
     na końcu wybucha, tryska fontanna i woda zalewa koryto. Potem mapa pokazuje wodę płynącą w dół góry. */
  // ta sama melodia co w SQ_EX nr 31 (dane.js); stamtąd są też słowa, po jednej sylabie na nutę
  const FIN_LINES = [['C', 'D', 'E', 'F', 'G'], ['G', 'F', 'E', 'D', 'C'], ['C+E', 'D+F', 'E+G'], ['F+A', 'G+H', 'E+G', 'C+E'], ['C', 'E', 'G', 'C+E'], ['E', 'G', 'C+E+G']];
  const FIN_POSE = { spiewa: 'skacze', smutny: 'ups', zdziwiony: 'skacze', stoi: 'stoi', skacze: 'skacze', ups: 'ups' };
  // poza z własnego obrazka (zwierzatka/X-spiewa.webp itd.), a gdy go nie ma — najbliższa istniejąca
  const finPose = (im, k, pose) => { if (!im) return; const alt = poseImg(k, FIN_POSE[pose] || 'stoi');
    if (FIN_POSE[pose] === pose || pose === 'stoi') { im.src = alt; return; }
    im.onerror = () => { im.onerror = null; im.src = alt; }; im.src = 'zwierzatka/' + k + '-' + pose + '.webp' + SQ_IMGV; };
  function startFinale(s) {
    const notes = G.notes.slice();
    stage.innerHTML = '<div class="mg-scene fin-scene" id="finS"><div class="fin-cam" id="finCam"><div class="fin-bg"></div>' +
      '<canvas class="fin-wat" id="finWat"></canvas><div class="fin-flowers" id="finFl"></div>' +
      '<div class="fin-jam" id="finJam"><img src="' + FIN_STAGE[0] + '" alt=""></div>' +
      '<div class="fin-fount" id="finFount"><i></i><i></i><i></i></div>' +
      '<div class="fin-anis" id="finA">' + notes.map((n, i) => '<div class="fin-ani" data-n="' + n + '" style="' + finPlace(i, notes.length) + '--x:' + (16 + i * (68 / Math.max(1, notes.length - 1))) + '%;--d:' + (i * 0.18) + 's;--off:' + (i < notes.length / 2 ? '-70vw' : '70vw') + '"><img src="' + poseImg(n, 'stoi') + '" alt=""><b style="background:' + ch(n).color + '">' + n + '</b></div>').join('') + '</div>' +
      '<div class="fin-fx" id="finFx"></div></div>' +
      '<div class="fin-seq" id="finSeq" hidden></div><div class="fin-cap" id="finCap"></div><div class="fin-big" id="finBig"></div>' +
      '<button class="fin-skip" id="finSkip">Pomiń ▶▶</button><div class="mg-score" id="finScore" hidden></div></div>';
    Object.assign(G, { kind: 'finale', notes, line: 0, tok: 0, got: new Set(), err: 0, crack: 0, playing: false, skip: false });
    { const t = new Image(); t.onload = () => { const b = $('#finS .fin-bg'); if (b) { b.style.backgroundImage = 'url(' + t.src + ')'; $('#finS').classList.add('has-bg'); } }; t.src = 'ui/final/szczyt-suchy.webp'; }
    { const t = new Image(); t.onload = () => { const S = $('#finS'); if (S) S.classList.add('has-fount'); }; t.src = 'ui/final/fontanna.webp'; }
    { const S = $('#finS'), fit = () => { if (S.isConnected) { S.style.setProperty('--fh', S.clientHeight + 'px'); } else removeEventListener('resize', fit); }; fit(); addEventListener('resize', fit); }   // na niskim ekranie zator i zwierzątka są mniejsze
    finWaterInit();
    FIN_STAGE.concat(FIN_HALF).forEach(src => { const t = new Image(); t.src = src; });   // wczytane z góry — podmiana bez mrugnięcia
    qa('#finA .fin-ani').forEach(a => a.addEventListener('pointerdown', e => { e.preventDefault(); if (G.playing || G.waitKey) finalePress(a.dataset.n, 'tap'); }));
    $('#finSkip').onclick = () => { G.skip = true; $('#finSkip').hidden = true; qa('#bubbles .bub[data-for="fin"]').forEach(b => b.remove()); };
    loop(() => {});
    finWatch(); finStory();
  }
  // czekanie w filmiku: przerywa się (wyjątek), gdy finał został zamknięty — stara scenka nie może ruszać nowego zadanka
  const fWait = ms => { const me = G; return new Promise((r, x) => { const t0 = performance.now(), f = () => { if (!G || G !== me || G.done || G.kind !== 'finale') return x('stop'); if (G.skip || (performance.now() - t0 >= ms && performance.now() >= (G.talkEnd || 0))) return r(); setTimeout(f, ovOpen || document.hidden ? 200 : 60); }; f(); }); };
  const finAni = n => $('#finA .fin-ani[data-n="' + n + '"]');
  // postać mówi swoim głosem (sylabki na jej nucie), a tekst pisze się wyraz po wyrazie równo z głosem;
  // filmik czeka, aż skończy mówić (G.talkEnd), żeby wypowiedzi na siebie nie wchodziły
  // postać ZAWSZE mówi swoim głosem (sylabki na swojej nucie), niezależnie od ustawienia głosu — chyba że dźwięk jest wyłączony
  function finVoice(n, text) {
    const opts = { max: 34 }; let plan = null;
    if (SqAudio.enabled !== false && !(typeof ST !== 'undefined' && ST.set && ST.set.sound === false)) {
      const was = SqBabble.enabled, q = SqAudio.quiet; SqBabble.enabled = true; SqAudio.quiet = false;
      plan = SqBabble.speak(text, (ch(n) && (ch(n).voice || ch(n).note)) || n, opts); SqBabble.enabled = was; SqAudio.quiet = q; }
    if (plan) FSX.duck(plan.ms);
    return plan || SqBabble.plan(text, opts);
  }
  /* rozmowa w scence: dymek zostaje, a scenka idzie dalej dopiero, gdy zagrasz nutkę mówiącego zwierzątka
     (mówiący delikatnie pulsuje; po dłuższej chwili pojawia się podpowiedź) */
  function finTalk(n, text) {
    return new Promise(res => {
      const me = G; if (!G || G.skip || G.done) return res();
      const a = finAni(n); if (!a) return res();
      const plan = finVoice(n, text);
      const b = bubble(a, '<span class="ch-say"><i class="cl" style="background:' + ch(n).color + '">' + n + '</i> <span class="tx">' + text + '</span></span>', 0, { tag: 'fin', replace: true });
      writeOut(b.querySelector('.tx'), plan); a.classList.add('say-wait');
      let hinted = false;
      const hintT = setTimeout(() => { if (G === me && G.waitKey === n) { hinted = true; finCap('Zagraj nutkę <b>' + n + '</b> (' + esc(ch(n).name) + '), żeby posłuchać dalej'); } }, plan.ms + 7000);
      const done = () => { clearTimeout(hintT); a.classList.remove('say-wait'); b.classList.add('out'); setTimeout(() => b.remove(), 320);
        if (G === me) { G.waitKey = null; G.waitRes = null; } if (hinted) finCap(''); res(); };
      G.waitKey = n; G.waitRes = done; G.waitFrom = performance.now() + plan.ms * 0.5;
      const poll = () => { if (!G || G !== me || G.done) { clearTimeout(hintT); return; } if (G.skip) { done(); return; } if (G.waitKey === n) setTimeout(poll, 120); }; poll();
    });
  }
  const finSay = (n, text, ms = 2600) => { const a = finAni(n); if (!a || G.skip) return;
    const plan = finVoice(n, text);
    const b = bubble(a, '<span class="ch-say"><i class="cl" style="background:' + ch(n).color + '">' + n + '</i> <span class="tx">' + text + '</span></span>', Math.max(ms, plan.ms + 2800), { tag: 'fin', replace: false });
    writeOut(b.querySelector('.tx'), plan); G.talkEnd = performance.now() + plan.ms + 1700; };   // po wypowiedzi chwila na przeczytanie
  const finCap = text => { const c = $('#finCap'); if (!c) return; c.classList.remove('on', 'writing', 'talking'); void c.offsetWidth; c.innerHTML = text; if (text) { c.classList.add('on'); writeOut(c, SqBabble.plan(text, { max: 40 })); } };   // napis pisze się po wyrazie (bez głosu)
  function finZoom(n, k) {                                  // kamera: przybliżenie na jedno zwierzątko (albo powrót)
    const cam = $('#finCam'); if (!cam) return;
    if (!n) { cam.style.transform = ''; return; }
    const a = finAni(n), S = $('#finS'); if (!a || !S) return;
    const r = a.getBoundingClientRect(), R = S.getBoundingClientRect(), cx = r.left + r.width / 2 - R.left, cy = r.top + r.height * 0.4 - R.top;
    const K = k || 1.9, W = R.width, H = R.height, cl = (v, lo) => Math.max(lo, Math.min(0, v));   // przybliżenie nie odsłania pustki poza sceną
    cam.style.transformOrigin = '0 0'; cam.style.transform = 'translate(' + cl(W / 2 - K * cx, W - K * W) + 'px,' + cl(H * 0.45 - K * cy, H - K * H) + 'px) scale(' + K + ')';
  }
  /* Etapy kruszenia zatora — jeden zestaw obrazków: ciemne szczeliny jak w prawdziwej skale (bez świecących kresek).
     0 cały, 1 pierwsza rysa (z filmiku), 2–6 po kolejnych linijkach (od 5. sączy się woda), 7 woda rozsadza szczelinę; potem dwie połówki */
  const FIN_STAGE = ['gora/spr/zator-glazy.webp?v=3'].concat([1, 2, 3, 4, 5, 6, 7].map(i => 'ui/final/pek-' + i + '.webp'));
  const FIN_HALF = ['ui/final/polowa-l.webp', 'ui/final/polowa-r.webp'];
  function finStage(k) { const im = $('#finJam > img'); if (!im) return; const src = FIN_STAGE[Math.max(0, Math.min(7, k))]; if (!im.src.endsWith(src)) im.src = src; }
  // po wybuchu zwierzątka odskakują w prawy dolny róg, w dwa rzędy — żeby było widać, jak woda płynie rynną
  function finPlace(i, n) { const b = Math.floor(n / 2), back = i < b, m = back ? b : n - b, k = back ? i : i - b, x = back ? 57 + k * 32 / Math.max(1, m - 1) : 46 + k * 46 / Math.max(1, m - 1); return '--x2:' + x.toFixed(1) + '%;--b2:' + (back ? 14 : 2) + '%;z-index:' + (back ? 1 : 2) + ';'; }
  function finBurst(n, big) {                                // odłamki i pył z zatora
    const fx = $('#finFx'), j = $('#finJam'); if (!fx || !j) return;
    const S = $('#finCam').getBoundingClientRect(), r = j.getBoundingClientRect(), cx = r.left - S.left + r.width / 2, cy = r.top - S.top + r.height * 0.55;
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i'); d.className = 'fin-rock' + (!big && Math.random() < 0.3 ? ' dust' : '');   // przy wybuchu pył robi finSmoke
      const a = -Math.PI * (0.1 + Math.random() * 0.8), v = (big ? 160 : 60) + Math.random() * (big ? 260 : 90), sz = (big ? 10 : 6) + Math.random() * (big ? 22 : 10);
      d.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;width:' + sz + 'px;height:' + sz * 0.8 + 'px;--dx:' + Math.cos(a) * v + 'px;--dy:' + Math.sin(a) * v + 'px;--rt:' + (Math.random() * 540 - 270) + 'deg;animation-duration:' + (0.8 + Math.random() * 0.7) + 's';
      fx.appendChild(d); setTimeout(() => d.remove(), 1600);
    }
  }
  function finSmoke(n) {                                     // miękkie kłęby kurzu: puchną, unoszą się i znikają (bez szarych kulek)
    const fx = $('#finFx'), j = $('#finJam'); if (!fx || !j) return;
    const S = $('#finCam').getBoundingClientRect(), r = j.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i'); d.className = 'fin-smoke';
      const x = r.left - S.left + r.width * (0.2 + 0.6 * Math.random()), y = r.top - S.top + r.height * (0.35 + 0.4 * Math.random()), sz = r.width * (0.22 + 0.18 * Math.random());
      d.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + sz + 'px;height:' + sz + 'px;--dx:' + ((x - (r.left - S.left + r.width / 2)) * 0.8) + 'px;--dy:' + (-40 - Math.random() * 90) + 'px;--s:' + (1.8 + Math.random()) + ';--t:' + (1.6 + Math.random() * 0.9) + 's;animation-delay:' + (Math.random() * 0.25) + 's';
      fx.appendChild(d); setTimeout(() => d.remove(), 3000);
    }
  }
  function finSplit() {                                      // zator pęka na dwie części, które rozsuwają się na boki — głazy zostają
    const j = $('#finJam'), im = j && j.querySelector('img'); if (!j || !im) return;
    im.style.visibility = 'hidden';                          // prawdziwe połówki rozbitego zatora (każda na pełnym kadrze, pasują do siebie)
    j.insertAdjacentHTML('beforeend', '<img class="fin-half real l" src="' + FIN_HALF[0] + '" alt=""><img class="fin-half real r" src="' + FIN_HALF[1] + '" alt="">');
    const f = $('#finFount'); if (f) { f.classList.add('in-jam'); j.insertBefore(f, j.firstChild); const g = finGeo(); if (g) f.style.setProperty('--fb', clamp((j.offsetTop + j.offsetHeight - g.oy - finAt(finS0()).y * g.sc) / j.offsetHeight * 100 - 5, 0, 60) + '%'); }   // fontanna wyrasta spomiędzy głazów (za nimi)
    requestAnimationFrame(() => requestAnimationFrame(() => j.classList.add('split')));
  }
  function finShake(k) { const c = $('#finS'); if (!c) return; c.style.setProperty('--sh', (k || 1) * 6 + 'px'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); }
  function finNote(n) {                                       // nutka leci od zwierzątka do zatora
    const a = finAni(n), j = $('#finJam'), fx = $('#finFx'); if (!a || !j || !fx) return;
    const S = $('#finCam').getBoundingClientRect(), r1 = a.getBoundingClientRect(), r2 = j.getBoundingClientRect(), d = document.createElement('i');
    d.className = 'fin-note'; d.textContent = '♪'; d.style.color = ch(n).color;
    d.style.cssText += ';left:' + (r1.left - S.left + r1.width / 2) + 'px;top:' + (r1.top - S.top) + 'px;--tx:' + (r2.left - r1.left + r2.width * (0.3 + Math.random() * 0.4) - r1.width / 2) + 'px;--ty:' + (r2.top - r1.top + r2.height * 0.4) + 'px';
    fx.appendChild(d); setTimeout(() => d.remove(), 900);
  }
  function finSing(n, pose = 'spiewa', ms = 700) {
    const a = finAni(n); if (!a) return; const im = a.querySelector('img');
    finPose(im, n, pose); a.classList.remove('hop'); void a.offsetWidth; a.classList.add('hop');
    clearTimeout(a._t); a._t = setTimeout(() => finPose(im, n, 'stoi'), ms);
  }
  const allPose = pose => G.notes.forEach(n => finPose(finAni(n) && finAni(n).querySelector('img'), n, pose));
  function finStory() { finStory2().catch(() => {}); }
  async function finStory2() {
    const N = G.notes, S = $('#finS'), T = finTalk, has = n => N.includes(n);
    const solo = async (n, poseCap) => {                     // jedno zwierzątko śpiewa samo… i nic się nie dzieje
      if (!has(n) || G.skip) return;
      [0, 380, 760].forEach(t => setTimeout(() => { if (G && !G.done && !G.skip) SqAudio.note(n, 0.5, 0, 0.24); }, t));
      finSing(n, 'spiewa', 1300); await fWait(1600);
      finCap('<i>' + poseCap + '</i>'); finSing(n, 'smutny', 1400); await fWait(1700); finCap('');
    };
    // 1. zbiórka pod zatorem
    finCap('Jesteśmy pod samym szczytem. Przed nami wielki zator z głazów…'); S.classList.add('gather');
    N.forEach((n, i) => setTimeout(() => finSing(n, 'skacze', 900), 200 + i * 180));
    await fWait(3400);
    // 1b. góra jęczy: kamienie przesuwają się pod naporem wody — dźwięki się kłócą (dysonans)
    const grind = () => { const j = $('#finJam'); if (j) { j.classList.remove('grind'); void j.offsetWidth; j.classList.add('grind'); } FSX.groan(); finSmoke(3); };
    finCap('<i>Nagle… góra zajęczała.</i>'); grind(); allPose('zdziwiony'); await fWait(2600); finCap('');
    await T('G', 'To głazy się przesuwają! Woda chce się wydostać!'); grind();
    await T('E', 'Słyszycie? Te dźwięki się kłócą — aż zgrzyta w uszach!');
    finCap('<i>Woda pcha, głazy zgrzytają. Zatkajcie uszy!</i>'); grind(); await fWait(2800); allPose('stoi'); finCap('');
    // 2. jak ruszyć głazy?
    finZoom('C', 1.9); await fWait(900); finPose(finAni('C').querySelector('img'), 'C', 'zdziwiony');
    await T('C', 'Ojej… Jak my ruszymy te głazy? Są ogromne!');
    finZoom(null); await fWait(600); finSing('D', 'ups', 1600);
    await T('D', 'Pchamy? Ciągniemy? Nic nie drgnie!');
    // 3. smutek
    allPose('smutny');
    await T('E', 'Nie uratujemy doliny…');
    await T('G', 'Bez wody kwiatki całkiem zwiędną…');
    // 4. długie, wspólne westchnienie — i w trakcie nagle pęka stosik
    finCap('Wtedy wszyscy naraz ciężko westchnęli…'); await fWait(1100);
    const big = $('#finBig'); if (big) { big.textContent = 'Eeeech…'; big.classList.remove('on'); void big.offsetWidth; big.classList.add('on', 'long'); }
    N.forEach((n, i) => { SqAudio.note(n, 3.2, i * 0.04, 0.09); finSing(n, 'smutny', 3200); });
    await fWait(1900);
    if (G && !G.done) { G.crack = 1; finStage(1); finBurst(12, false); finShake(1.6); FSX.groan(); FSX.crack(3); finSmoke(5); if (big) { big.classList.remove('on', 'long'); void big.offsetWidth; big.textContent = 'TRZASK!'; big.classList.add('on'); } }
    await fWait(1400); allPose('zdziwiony'); finCap('');
    // 5. co to było?
    await T('D', 'Co… co to było?!');
    await T('G', 'Zator pękł… akurat kiedy westchnęliśmy!');
    await T('E', 'To chyba… nasze głosy!');
    // 6. każdy próbuje sam — i nic
    await T('F', 'To ja zaśpiewam! Kwa-kwa-kwaaa!'); await solo('F', '…i nic się nie dzieje.');
    await T('A', 'To może ja? Laaa-la-la!'); await solo('A', 'Dalej nic…');
    await T('H', 'A teraz ja! Mmm-laaa!'); await solo('H', 'Zator ani drgnie.');
    allPose('smutny'); await fWait(1200);
    // 7. zrozumienie: tylko razem
    allPose('stoi');
    await T('C', 'Hmm… Kiedy westchnęliśmy wszyscy RAZEM — wtedy pękło!');
    await T('G', 'Sami nic nie zdziałamy. Musimy śpiewać razem!');
    allPose('skacze');
    await T('E', 'Pomożesz nam? Zaśpiewaj z nami — po kolei, tak jak pokazują nutki!');
    if (!G || G.done) return;
    G.skip = false; G.waitKey = null; $('#finSkip').hidden = true; finZoom(null); allPose('stoi');
    finCap('Patrz na nutki u góry i naciskaj zwierzątka po kolei. Zaśpiewamy sześć linijek!');
    await fWait(2800); finCap(''); finPlay();
  }
  function finTok() { return FIN_LINES[G.line][G.tok].split('+'); }
  function finSeqDraw() {
    const q = $('#finSeq'); if (!q) return;
    if (G.line >= FIN_LINES.length) { q.hidden = true; prog(1); return; }
    q.hidden = false;
    // linijka wygląda jak pasek w zwykłych utworkach: duże zwierzątka z literkami, bieżąca nuta świeci, akordy w żółtej ramce
    const toks = FIN_LINES[G.line], most = Math.max(...toks.map(t => t.split('+').length)), jam = $('#finJam'), room = (jam ? jam.offsetTop : stage.clientHeight * 0.45) - 46,
      u = Math.round(Math.max(34, Math.min(stage.clientWidth < 600 ? 60 : 82, (room < 150 ? stage.clientWidth * 0.38 - 30 : stage.clientWidth * 0.86) / (toks.length * 1.45), room / (most * 0.88 + 0.62)))), so = 'CDEFGAH',
      syl = (SQ_EX[G.st.ex - 1] || {}).syl || [], from = FIN_LINES.slice(0, G.line).reduce((a, l) => a + l.length, 0);
    q.classList.add('as-strip'); q.classList.toggle('bok', room < 150);          // telefon poziomo: pasek obok zatoru, nie na nim
    q.innerHTML = '<div class="strip fin-strip" style="--u:' + u + 'px"><span class="lnote">Linijka ' + (G.line + 1) + ' z 6</span><div class="phrase">' + toks.map((t, i) => {
      const ns = t.split('+').sort((a, b) => so.indexOf(a) - so.indexOf(b));
      return '<div class="tok' + (ns.length > 1 ? ' chord' : '') + (i < G.tok ? ' done' : i === G.tok ? ' now' : '') + '" style="--i:' + i + '"><div class="fing"></div><div class="pics">' +
        ns.map(n => '<div class="pic' + (i === G.tok && G.got.has(n) ? ' got' : '') + '" data-n="' + n + '"><img src="' + ch(n).img + '" alt="' + n + '"><span class="nl" style="background:' + ch(n).color + '">' + n + '</span></div>').join('') +
        '</div><div class="syl">' + esc(syl[from + i] || '') + '</div></div>'; }).join('') + '</div></div>';
    const sc = $('#finScore'); sc.hidden = true;   // „Linijka x z 6” jest już na pasku
    prog(G.line / 6);
  }
  function finPlay() { G.playing = true; G.line = 0; G.tok = 0; G.got = new Set(); finSeqDraw(); }   // bez podpowiedzi na klawiszach
  function finalePress(n, src) {
    if (G.waitKey) {                                          // scenka czeka na nutkę mówiącego zwierzątka
      if (n === G.waitKey && performance.now() >= G.waitFrom) { SqAudio.note(n, 0.45, 0, 0.26); finSing(n, 'skacze', 500); const r = G.waitRes; if (r) r(); }
      return;
    }
    if (!G.playing || !G.notes.includes(n)) return;
    flashKey && flashKey(n, 'down');
    const need = finTok();
    if (!need.includes(n) || G.got.has(n)) {                // pomyłka: zwierzątko się myli, kamyczki nic
      G.err++; SqAudio.oops(); finSing(n, 'ups', 700); finSay(n, 'Ups! Teraz ' + need.join(' i ') + '!', 1400); return;
    }
    G.got.add(n); SqAudio.note(n, 0.8, 0, 0.3); finSing(n, 'spiewa', 650); finNote(n);
    const j = $('#finJam'); if (j) { j.classList.remove('tremble'); void j.offsetWidth; j.classList.add('tremble'); }
    if (need.every(k => G.got.has(k))) {
      G.got = new Set(); G.tok++;
      if (G.tok >= FIN_LINES[G.line].length) {                // linijka zaśpiewana: zator kruszy się mocniej
        G.line++; G.tok = 0; G.crack = 1 + G.line; finStage(G.crack); finBurst(8 + G.line * 5, G.line > 3); finShake(0.6 + G.line * 0.25); FSX.crack(G.line);
        popText(geo().W / 2, $('#finJam').offsetTop + $('#finJam').offsetHeight + 12, G.line < 6 ? 'Linijka ' + G.line + ' z 6!' : 'Teraz!', 'good');
        if (G.line >= 6) { G.playing = false; finSeqDraw(); $('#finSeq').hidden = true; finBoom(); return; }
      }
    }
    finSeqDraw();
  }
  function finBoom() { finBoom2().catch(() => {}); }
  /* ── WODA WRACA: falka piany toczy się rynną od rozbitego zatoru w dół, a za nią koryto wypełnia się wodą od brzegu do brzegu.
     Tło to suche, spękane koryto (szczyt-suchy.webp), a woda jest osobną warstwą (rynna-woda.webp), odsłanianą na płótnie za czołem fali.
     Suche kwiatki przy brzegach zakwitają, gdy woda do nich dopłynie. ── */
  // środek rynny na obrazku 756×1344 (od źródła za wzgórzem do lewego brzegu): x, y, pół szerokości, kąt „w poprzek” z perspektywą
  const RYNNA = [[541, 839, 9, 35], [530, 843, 10, 35], [515, 848, 10, 35], [498, 854, 11, 35], [480, 860, 12, 35], [463, 866, 12, 35], [446, 872, 13, 34], [430, 878, 14, 34], [413, 884, 14, 33], [396, 891, 15, 32],
    [379, 897, 16, 31], [362, 904, 17, 29], [346, 912, 18, 26], [329, 920, 20, 21], [313, 931, 23, 16], [301, 944, 29, 11], [294, 959, 36, 7], [291, 976, 43, 5], [288, 993, 49, 7], [280, 1007, 50, 12],
    [266, 1020, 48, 18], [250, 1029, 44, 25], [233, 1037, 39, 31], [216, 1043, 36, 37], [199, 1048, 33, 42], [181, 1053, 30, 46], [164, 1056, 28, 50], [146, 1060, 27, 53], [128, 1063, 26, 56], [110, 1066, 25, 58],
    [92, 1068, 25, 61], [75, 1070, 24, 64], [57, 1072, 24, 67], [39, 1074, 24, 69], [21, 1076, 25, 70], [5, 1077, 25, 70], [-70, 1082, 25, 70]];
  const WAT = { x: 0, y: 800, w: 600, h: 330 }, CAN = { x: -30, y: 772, w: 660, h: 380 };   // gdzie leży warstwa wody i płótno (px obrazka)
  // ok. 30 kwiatków po obu stronach koryta, w różnej odległości od wody i w różnych rozmiarach (stałe — bez losowania przy każdym starcie)
  const FIN_FLOWERS = Array.from({ length: 34 }, (_, i) => [0.02 + i * 0.0275, i % 2 ? -1 : 1, 34 + ((i * 37) % 5) * 22, 0.75 + ((i * 53) % 4) * 0.14]);
  const rSum = (() => { const c = [0]; for (let i = 1; i < RYNNA.length; i++) c.push(c[i - 1] + Math.hypot(RYNNA[i][0] - RYNNA[i - 1][0], RYNNA[i][1] - RYNNA[i - 1][1])); return c; })(), rLen = rSum[rSum.length - 1];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  function finAt(s) {                                            // punkt rynny po długości s: x, y, pół szerokości, kierunek w poprzek (nx, ny) i kąt
    s = clamp(s, 0, rLen); let i = 1; while (i < rSum.length - 1 && rSum[i] < s) i++;
    const a = RYNNA[i - 1], b = RYNNA[i], f = (s - rSum[i - 1]) / (rSum[i] - rSum[i - 1]), m = k => a[k] + (b[k] - a[k]) * f, r = m(3) * Math.PI / 180;
    return { x: m(0), y: m(1), hw: m(2), ang: m(3), nx: Math.cos(r), ny: Math.sin(r), dx: (b[0] - a[0]) / (rSum[i] - rSum[i - 1]), dy: (b[1] - a[1]) / (rSum[i] - rSum[i - 1]) };
  }
  function finGeo() {                                            // to samo kadrowanie co tło: cover, 50% / 70%
    const e = $('#finCam'); if (!e || !e.clientWidth) return null;
    const W = e.clientWidth, H = e.clientHeight, sc = Math.max(W / 756, H / 1344); return { W, H, sc, ox: (W - 756 * sc) / 2, oy: (H - 1344 * sc) * 0.7 };
  }
  function finWaterInit() {
    G.wat = null; G.falka = null; const me = G;
    { const t = new Image(); t.onload = () => { me.wat = t; }; t.src = 'ui/final/rynna-woda.webp'; }
    { const t = new Image(); t.onload = () => { me.falka = t; }; t.src = 'ui/final/falka.webp'; }   // 4 klatki grzbietu fali, 300×160 każda
    const box = $('#finFl'); if (!box) return;
    FIN_FLOWERS.forEach(([u, side, off, sz], i) => {             // para: zwiędnięty i żywy kwiatek
      // arkusz z mapy gora/spr/kwiatki.webp: 9 kwiatków, górny wiersz żywe, dolny zwiędnięte
      const k = (i * 4 + 1) % 9, pos = (k / 8 * 100).toFixed(3) + '% ', d = document.createElement('div'); d.className = 'fin-fl'; d.dataset.u = u; d.dataset.side = side; d.dataset.off = off; d.dataset.sz = sz;
      d.innerHTML = '<i class="s" style="background-position:' + pos + '100%"></i><i class="z" style="background-position:' + pos + '0%"></i>';
      box.appendChild(d);
    });
    finPlaceFlowers();
  }
  function finPlaceFlowers() {
    const g = finGeo(), jm = $('#finJam'); if (!g) return; let J = null;
    if (jm) { const w = jm.offsetWidth, h = jm.offsetHeight, l = jm.offsetLeft - w / 2, t = jm.offsetTop; J = { l: l - w * 0.32, r: l + w * 1.32, t: t - h * 0.1, b: t + h * 1.15 }; }   // strefa głazów (z zapasem, bo połówki się rozsuwają)
    qa('#finFl .fin-fl').forEach(d => { const p = finAt(+d.dataset.u * rLen), side = +d.dataset.side, L = Math.hypot(p.dx, p.dy), off = p.hw * 0.9 + (+d.dataset.off);
      const X = p.x - p.dy / L * side * off, Y = p.y + p.dx / L * side * off, x = g.ox + X * g.sc, y = g.oy + Y * g.sc, w = Math.min(84, 70 * (+d.dataset.sz || 1) * g.sc);
      d.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + w + 'px';
      let wet = false; for (let s = 0; s < rLen && !wet; s += 12) { const q = finAt(s); wet = Math.hypot(q.x - X, (q.y - Y) * 1.3) < q.hw + 14; }          // zakole: żeby kwiatek nie wyrósł w wodzie
      d.hidden = wet || !!(J && x + w * 0.5 > J.l && x - w * 0.5 < J.r && y > J.t && y - w < J.b); });   // ani na tle głazów zatoru
  }
  function finS0() {                                             // miejsce rynny dokładnie pod środkiem zatoru — tu stoi wytrysk i stąd rusza falka
    const g = finGeo(), j = $('#finJam'); if (!g || !j) return rLen * 0.35; const ix = (j.offsetLeft - g.ox) / g.sc; let s = 0; while (s < rLen * 0.6 && finAt(s).x > ix) s += 3; return Math.max(s, rLen * 0.08);
  }
  /* wait — ile ms od wywołania falka czeka (opada dym), ms — jak długo toczy się do końca koryta (stała prędkość) */
  function finFlow(wait, ms) {
    const cv = $('#finWat'), S = $('#finS'), me = G; if (!cv || !S || !G.wat) return;
    finPlaceFlowers(); S.classList.add('flowing');
    const c = cv.getContext('2d'), s0 = finS0(), v = (rLen - s0) / ms, t0 = performance.now(), drops = [], buds = qa('#finFl .fin-fl').map(d => ({ d, s: +d.dataset.u * rLen })); let last = 0, W = 0, H = 0, k = 1, bi = 0;
    const size = g => { W = g.W; H = g.H; k = Math.min(2, g.sc * Math.min(1.5, window.devicePixelRatio || 1)); cv.width = Math.round(CAN.w * k); cv.height = Math.round(CAN.h * k);
      cv.style.cssText = 'left:' + (g.ox + CAN.x * g.sc) + 'px;top:' + (g.oy + CAN.y * g.sc) + 'px;width:' + CAN.w * g.sc + 'px;height:' + CAN.h * g.sc + 'px'; };
    const side = (lo, hi, q, wd) => { const pts = []; for (let s = lo; ; s = Math.min(hi, s + 7)) { const p = finAt(s), h = wd(hi - s) * p.hw * q; pts.push([p.x + p.nx * h, p.y + p.ny * h]); if (s >= hi) return pts; } };
    const path = (pts, first = true) => pts.forEach(([x, y], i) => i || !first ? c.lineTo(x, y) : c.moveTo(x, y));
    const crest = (s, q, a, fr) => {                             // jeden grzbiet fali w poprzek rynny
      if (!me.falka || a <= 0.01) return; const p = finAt(s), w = Math.max(74, p.hw * 2.7) * q, h = w * 0.533;
      c.save(); c.globalAlpha = a; c.translate(p.x, p.y); c.rotate(Math.min(40, p.ang) * Math.PI / 180); c.drawImage(me.falka, (fr % 4) * 300, 0, 300, 160, -w / 2, -h * 0.66, w, h); c.restore();
    };
    const step = () => {
      if (!G || G !== me || G.done || !cv.isConnected) return;
      requestAnimationFrame(step);
      const now = performance.now(), t = now - t0, u = clamp((t - wait) / ms, 0, 1); if (now - last < (u >= 1 ? 32 : 15)) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const g = finGeo(); if (!g) return; if (g.W !== W || g.H !== H) { size(g); if (t > 100) finPlaceFlowers(); }
      const hi = s0 + (rLen - s0) * u, run = t > wait && u < 1, fr = Math.floor(now / 120);
      c.setTransform(k, 0, 0, k, -CAN.x * k, -CAN.y * k); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(CAN.x, CAN.y, CAN.w, CAN.h);
      // 1. kształt: górny kawałek (pod dymem) i język wody za czołem fali — najpierw węższy, po chwili od brzegu do brzegu
      const full = () => 1.7, tong = d => (0.5 + 1.2 * smooth(d / 85)) * Math.sqrt(clamp(d / 16, 0.05, 1));
      c.fillStyle = '#000'; c.globalAlpha = smooth(t / 900); c.beginPath(); path(side(0, s0 + 1, 1, full)); path(side(0, s0 + 1, -1, full).reverse(), false); c.fill();
      if (hi > s0 + 2) { c.globalAlpha = 1; c.beginPath(); path(side(s0, hi, 1, tong)); path(side(s0, hi, -1, tong).reverse(), false); c.fill(); }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-in'; c.drawImage(me.wat, WAT.x, WAT.y, WAT.w, WAT.h);
      // 2. błyski płynące z nurtem (tylko na wodzie)
      c.globalCompositeOperation = 'source-atop'; c.lineCap = 'round'; c.strokeStyle = '#fff';
      [[-0.62, 1.6, 0.34, 19], [-0.24, 2.4, 0.42, 0], [0.18, 1.8, 0.34, 33], [0.58, 2.2, 0.38, 50]].forEach(([q, w, a, o]) => { c.globalAlpha = a; c.lineWidth = w; c.setLineDash([9, 23, 15, 38]); c.lineDashOffset = -(t * 0.085 + o); c.beginPath(); path(side(0, Math.max(s0, hi), q, () => 1)); c.stroke(); });
      c.setLineDash([]);
      if (run) {                                                 // piana na bokach języka tuż za falą
        const lo = Math.max(s0, hi - 80); [1, -1].forEach(q => { c.globalAlpha = 0.75; c.lineWidth = 5; c.beginPath(); path(side(lo, hi, q, tong)); c.stroke(); });
      }
      // 3. fale: mniejsze grzbiety doganiają czoło, a na przodzie jedna wyraźna falka
      c.globalCompositeOperation = 'source-over';
      if (t > wait) for (let i = 0; i < 40; i++) { const ti = i * 640, s = s0 + 8 + (t - wait - ti) * v * 1.55; if (s < s0 + 8) break; if (s > hi - 16 || s > rLen - 60) continue; crest(s, 0.72, (u < 1 ? 0.5 : 0.22) * clamp((s - s0) / 50, 0, 1), fr + i); }
      if (t > wait) { const a = clamp((t - wait) / 260, 0, 1); if (u < 1) { crest(hi - 26, 0.86, 0.6 * a * clamp((hi - s0) / 40, 0, 1), fr + 2); crest(hi, 1.06 + 0.05 * Math.sin(t / 110), a, fr); } }
      // 4. kropelki wyskakujące z czoła fali
      if (run && drops.length < 40) { const p = finAt(hi), q = Math.random() * 2 - 1; drops.push({ x: p.x + p.nx * p.hw * q, y: p.y + p.ny * p.hw * q - 8, vx: p.dx * 70 + (Math.random() - 0.5) * 60, vy: -50 - Math.random() * 90, r: 1.2 + Math.random() * 2.2, a: 1 }); }
      for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 330 * dt; d.a -= dt * 1.7; if (d.a <= 0) { drops.splice(i, 1); continue; }
        c.globalAlpha = d.a; c.fillStyle = i % 3 ? '#fff' : '#a8e6f5'; c.beginPath(); c.arc(d.x, d.y, d.r, 0, 7); c.fill(); }
      c.globalAlpha = 1;
      buds.forEach(b => { if (!b.on && (b.s < s0 ? t > 500 + (s0 - b.s) * 4 : t > wait && hi >= b.s)) { b.on = true; if (!b.d.hidden) { b.d.classList.add('bloom'); FSX.bloom(bi++); } } });
    };
    requestAnimationFrame(step);
  }
  /* ── DŹWIĘKI (Web Audio): pękanie, huk, gejzer, falka tocząca się rynną, bulgotanie i cichy strumyk do końca scenki.
     Głośniczek telefonu nie zagra prawie nic poniżej 200 Hz, więc wszystko ma wyraźną warstwę 300–3000 Hz. Całość idzie jedną szyną
     (kompresor + wspólna głośność): można ją przyciszyć pod głosem i wyłączyć jednym ruchem, gdy scenka się kończy. ── */
  const FSX = (() => {
    let nb = null, bus = null;
    const off = () => SqAudio.enabled === false || (typeof ST !== 'undefined' && ST.set && ST.set.sound === false);
    const ctx = () => { if (off()) return null; const c = SqAudio.ac && SqAudio.ac(); return c && c.state !== 'closed' ? c : null; };
    const noise = c => { if (nb && nb.sampleRate === c.sampleRate) return nb; nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return nb; };
    function out(c, water) {
      if (!bus || bus.c !== c) {
        const g = c.createGain(), w = c.createGain(), k = c.createDynamicsCompressor(); k.threshold.value = -16; k.ratio.value = 5; k.attack.value = 0.004; k.release.value = 0.2;
        w.connect(g); g.connect(k); k.connect(c.destination); bus = { c, g, w, k, live: new Set(), brook: false };
      }
      return water ? bus.w : bus.g;
    }
    const keep = (n, t, end) => { const b = bus; b.live.add(n); n.onended = () => b.live.delete(n); n.start(t); if (end) n.stop(end); return n; };
    function burst(c, t, dur, type, f0, f1, q, vol, att = 0.005, water) {   // przefiltrowany szum: szybki atak, potem opada
      const to = out(c, water), s = c.createBufferSource(); s.buffer = noise(c); s.loop = true; s.loopStart = Math.random();
      const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = q;
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(to); keep(s, t, t + dur + 0.05);
    }
    function wash(c, t, dur, type, f0, f1, q, vol, att, rel, surge) {       // szum wody, który TRWA (narasta, płynie, dopiero na końcu cichnie), z przypływami
      const to = out(c, true), s = c.createBufferSource(); s.buffer = noise(c); s.loop = true; s.loopStart = Math.random() * 0.5;
      const f = c.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.linearRampToValueAtTime(f1, t + (dur || 6));
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); const end = dur ? t + dur + rel : 0;
      if (dur) { g.gain.setValueAtTime(vol, t + dur); g.gain.linearRampToValueAtTime(0.0001, end); }
      const m = c.createGain(); m.gain.value = 1; if (surge) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = surge[0]; lg.gain.value = surge[1]; l.connect(lg); lg.connect(m.gain); keep(l, t, end); }
      s.connect(f); f.connect(g); g.connect(m); m.connect(to); keep(s, t, end);
    }
    function tone(c, t, dur, type, f0, f1, vol, water) {
      const to = out(c, water), o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.01, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(to); keep(o, t, t + dur + 0.05);
    }
    // bulgotanie: krótkie „blup” o rosnącej wysokości, n na sekundę
    const bubbles = (c, t, dur, n, vol) => { for (let i = 0, m = Math.round(dur * n); i < m; i++) { const f = 420 + Math.random() * 420, d = 0.05 + Math.random() * 0.06; tone(c, t + Math.random() * dur, d, 'sine', f, f * (1.5 + Math.random() * 0.5), vol * (0.5 + Math.random() * 0.8), true); } };
    return {
      crack(p) { const c = ctx(); if (!c) return; const t = c.currentTime, v = 0.16 + Math.min(6, p) * 0.035;   // pęka głaz: suche trzaśnięcie, chrupnięcie i sypiące się okruchy
        for (let i = 0; i < 2 + Math.min(4, p); i++) { const d = i * (0.035 + Math.random() * 0.05); burst(c, t + d, 0.035, 'highpass', 2300, 0, 0.8, v * 1.3, 0.001); burst(c, t + d, 0.11, 'bandpass', 620 + Math.random() * 500, 330, 1.6, v * 1.7, 0.002); }
        burst(c, t, 0.3, 'lowpass', 300, 110, 0.8, v * 1.4, 0.003);
        for (let i = 0; i < 3 + p; i++) burst(c, t + 0.16 + Math.random() * 0.5, 0.05, 'bandpass', 900 + Math.random() * 1300, 0, 4, v * 0.6, 0.002);
        if (p >= 4) { bubbles(c, t + 0.3, 1.2, 7, 0.06); burst(c, t + 0.25, 1.3, 'bandpass', 1500, 900, 0.8, 0.09, 0.2, true); } },   // od czwartej linijki zza głazów sączy się woda
      rumble() { const c = ctx(); if (!c) return; const t = c.currentTime;                 // narastające dudnienie i trzeszczenie przed wybuchem
        burst(c, t, 0.9, 'lowpass', 130, 320, 0.7, 0.5, 0.7); burst(c, t, 0.85, 'bandpass', 380, 760, 1.2, 0.28, 0.7); tone(c, t, 0.9, 'sine', 48, 58, 0.22); burst(c, t + 0.15, 0.7, 'highpass', 2600, 0, 0.6, 0.12, 0.5, true); },
      boom() { const c = ctx(); if (!c) return; const t = c.currentTime;                   // huk + trzask pękającej skały
        burst(c, t, 0.06, 'highpass', 2200, 0, 0.7, 0.6, 0.001); burst(c, t, 0.55, 'bandpass', 760, 300, 0.7, 0.9, 0.003); burst(c, t + 0.02, 1.4, 'lowpass', 420, 70, 0.8, 0.8);
        tone(c, t, 1.1, 'sine', 95, 38, 0.5); tone(c, t + 0.02, 0.45, 'triangle', 210, 70, 0.25);
        for (let i = 0; i < 11; i++) { const d = 0.22 + Math.random() * 1.2, f = 340 + Math.random() * 800; burst(c, t + d, 0.08 + Math.random() * 0.1, 'bandpass', f, f * 0.7, 3, 0.16 + Math.random() * 0.18, 0.002); } },   // staczające się głazy i kamyki
      gush(dur) { const c = ctx(); if (!c) return; const t = c.currentTime;               // gejzer: głośny wytrysk, potem równy syk fontanny
        burst(c, t, 0.9, 'bandpass', 900, 2500, 0.6, 0.5, 0.08, true); for (let i = 0; i < 5; i++) burst(c, t + 0.05 + i * 0.09, 0.3, 'highpass', 2600, 0, 0.6, 0.14, 0.01, true);
        wash(c, t + 0.1, dur, 'bandpass', 1500, 1900, 0.6, 0.13, 0.5, 1.6, [5.5, 0.18]); },
      wave(dur) { const c = ctx(); if (!c) return; const t = c.currentTime;               // falka toczy się rynną: przelewająca się woda z przypływami, piana i bulgotanie
        wash(c, t, dur, 'bandpass', 620, 980, 0.55, 0.42, 0.45, 0.9, [1.65, 0.32]); wash(c, t, dur, 'bandpass', 1500, 1250, 0.7, 0.24, 0.6, 0.9, [2.3, 0.3]); wash(c, t, dur, 'highpass', 3200, 2800, 0.5, 0.06, 0.3, 0.8, [1.65, 0.45]);
        burst(c, t, 0.5, 'bandpass', 480, 1100, 0.8, 0.4, 0.06, true);                    // pierwsze chluśnięcie
        for (let d = 0.6; d < dur; d += 0.6) burst(c, t + d, 0.42, 'bandpass', 520 + Math.random() * 200, 1150, 0.9, 0.2, 0.09, true);   // kolejne chlupnięcia o brzegi i kamyki
        bubbles(c, t + 0.2, dur, 13, 0.13); },
      brook() { const c = ctx(); if (!c) return; const b = (out(c), bus); if (b.brook) return; b.brook = true; const t = c.currentTime;      // cichy strumyk — gra, dopóki trwa scenka
        wash(c, t, 0, 'bandpass', 760, 900, 0.5, 0.17, 1.4, 0, [0.7, 0.18]); wash(c, t, 0, 'bandpass', 2100, 1900, 0.8, 0.045, 1.4, 0, [1.1, 0.25]);
        const more = () => { if (bus !== b) return; if (!document.hidden) bubbles(c, c.currentTime + 0.05, 1, 6, 0.075); setTimeout(more, 1000); }; more(); },
      groan() { const c = ctx(); if (!c) return; const t = c.currentTime, to = out(c);           // jęk góry: dwie pary dźwięków o pół tonu (dysonans) + zgrzyt kamieni
        const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 650; const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2, t + 0.5); g.gain.setValueAtTime(0.2, t + 1.7); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8); lp.connect(g); g.connect(to);
        [[146.8, 0], [155.6, 0.12], [220, 0.55], [233.1, 0.7]].forEach(([f, d]) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t + d); o.frequency.linearRampToValueAtTime(f * 0.985, t + 2.6);
          const og = c.createGain(); og.gain.value = 0.22; o.connect(og); og.connect(lp); keep(o, t + d, t + 2.9); });
        burst(c, t + 0.2, 2.2, 'bandpass', 420, 260, 3, 0.16, 0.6);                    // zgrzyt przesuwanych głazów
        for (let i = 0; i < 5; i++) burst(c, t + 0.3 + i * 0.42 + Math.random() * 0.1, 0.12, 'bandpass', 600 + Math.random() * 500, 0, 3, 0.12); },   // trzaski
      bloom(i) { const c = ctx(); if (!c) return; const t = c.currentTime + Math.random() * 0.05;   // zakwitnięcie: delikatne „plim” w skali C-dur
        const f = [523.3, 587.3, 659.3, 784, 880, 1046.5][i % 6]; tone(c, t, 0.35, 'sine', f, f, 0.05); tone(c, t, 0.25, 'sine', f * 2, f * 2, 0.02); },
      duck(ms) { if (!bus) return; const t = bus.c.currentTime, g = bus.w.gain, v = g.value; g.cancelScheduledValues(t); g.setValueAtTime(v, t); g.linearRampToValueAtTime(0.5, t + 0.15); g.setValueAtTime(0.5, t + ms / 1000); g.linearRampToValueAtTime(1, t + ms / 1000 + 0.5); },   // ciszej pod głosem
      hush(on) { if (bus && bus.mute !== on) { bus.mute = on; bus.g.gain.setTargetAtTime(on ? 0.0001 : 1, bus.c.currentTime, 0.08); } },
      off, stopAll(fade) { const b = bus; if (!b) return; bus = null; const t = b.c.currentTime, v = b.g.gain.value; b.g.gain.cancelScheduledValues(t); b.g.gain.setValueAtTime(v, t); b.g.gain.linearRampToValueAtTime(0.0001, t + fade);
        setTimeout(() => { b.live.forEach(n => { try { n.stop(); } catch (e) {} }); b.live.clear(); try { b.k.disconnect(); } catch (e) {} }, fade * 1000 + 80); },
    };
  })();
  function finWatch() {                                          // pilnuje dźwięku: koniec scenki — woda cichnie; wyłączony dźwięk — cisza od razu
    const me = G, id = setInterval(() => { if (!G || G !== me || G.done) { clearInterval(id); FSX.stopAll(1.1); return; } if (FSX.off()) FSX.stopAll(0.05); else FSX.hush(!!(ovOpen || document.hidden)); }, 150);
  }
  async function finBoom2() {                                   // wybuch, fontanna, woda zalewa koryto
    finCap(''); const S = $('#finS');
    FSX.rumble(); finStage(7); finShake(1.5); await fWait(650); G.notes.forEach((n, i) => SqAudio.note(n, 0.9, i * 0.05, 0.3));   // woda rozsadza szczelinę, potem rozpad
    S.classList.add('flash'); finShake(3); finBurst(16, true); finSmoke(11); finSplit(); FSX.boom();
    { const j = $('#finJam'); if (j) { const d = document.createElement('i'); d.className = 'fin-boomsmoke'; j.appendChild(d); setTimeout(() => d.remove(), 2400); } }   // kłąb dymu z wybuchu (4 klatki)
    await fWait(450);
    S.classList.add('fountain'); allPose('skacze'); FSX.gush(6.5); finFlow(1300, 4200);             // zwierzątka odskakują na bok, a gdy opadnie dym, rynną rusza falka
    finCap('Źródło znów tryska!');
    await fWait(1300); FSX.wave(4.2); FSX.brook(); finCap('Patrzcie — woda płynie w dół!');
    G.notes.forEach((n, i) => setTimeout(() => finSing(n, 'skacze', 900), 300 + i * 420));
    await fWait(4500);
    // radość na koniec: zwierzątka skaczą falą, wołają z radości i śpiewają razem — dopiero potem wynik
    const N = G.notes, wave = (pose, ms) => N.forEach((n, i) => setTimeout(() => { if (G && !G.done) finSing(n, pose, ms); }, i * 110));
    finCap('Hurra! Dolina znów ożyje!'); SqAudio.fanfare(); wave('skacze', 800); await fWait(1100);
    wave('skacze', 800); await fWait(600);
    finSay('D', 'Hura! Woda wróciła!', 2000); await fWait(300);
    finSay('G', 'Patrzcie, kwiatki znów kwitną!', 2200); wave('skacze', 700); await fWait(300);
    finSay('E', 'Udało się — bo śpiewaliśmy razem!', 2400); await fWait(300);
    finCap('');
    N.forEach((n, i) => { SqAudio.note(n, 0.5, i * 0.16, 0.22); setTimeout(() => { if (G && !G.done) finSing(n, 'spiewa', 900); }, i * 160); });   // wspólna gama na radość
    await fWait(N.length * 160 + 900);
    wave('skacze', 900); SqAudio.note('C', 1.2, 0, 0.26); SqAudio.note('E', 1.2, 0, 0.22); SqAudio.note('G', 1.2, 0, 0.22);
    await fWait(2000); allPose('stoi');
    // na koniec: wszyscy biegną za wodą, w dół ekranu — zaraz potem mapa pokazuje, jak woda spływa do doliny
    finSay('E', 'Biegnijmy za wodą! Zobaczymy, co dzieje się w dolinie!', 2400); await fWait(400);
    finCap('Zwierzątka biegną za wodą…');
    N.forEach((n, i) => setTimeout(() => { const a = finAni(n); if (!a || !G || G.done) return; finSing(n, 'skacze', 2600); a.classList.add('walk-off'); }, 300 + i * 170));
    await fWait(3400);
    const e = G.err, stars = e <= 2 ? 3 : e <= 6 ? 2 : 1;
    finishStation(stars, 'Wspólne śpiewanie: <b>6</b> z 6 linijek · pomyłki: ' + e + '<br><small>Zator rozbity! Zobacz, jak woda spływa po całej górze.</small>');
  }
  MG.add('finale', 'finale', { start: startFinale, press: finalePress });
})();
