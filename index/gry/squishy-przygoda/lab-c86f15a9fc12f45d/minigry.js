/* ══ Minigry rytmiczne: paletka i kolejka (ping-pong i skakanka są w js/zabawy.js) ══
   Uczą trafiania w klawisz W ODPOWIEDNIEJ CHWILI (rytm), a nie tylko „który klawisz”.
   Czas gry G.t liczony jest jak w trybie lotu (dt z requestAnimationFrame, pauza przy oknach).
   Mikrofon wykrywa dźwięk z lekkim opóźnieniem — dlatego jego naciśnięcia cofamy o MIC_LAG. */
const MG = (() => {
  const MIC_LAG = 0.12;
  const api = { kinds: ['pad', 'lines', 'chairs', 'finale'] };
  const now = src => G.t - (src === 'mic' ? MIC_LAG : 0);
  const el = (cls, html, parent) => { const d = document.createElement('div'); d.className = cls; if (html) d.innerHTML = html; (parent || stage.firstChild).appendChild(d); return d; };
  const img = (k, pose) => '<img src="' + poseImg(k, pose || 'stoi') + '" alt="">';
  const geo = () => ({ W: stage.clientWidth, H: stage.clientHeight });
  const qa = q => [...document.querySelectorAll(q)];
  const prog = p => { $('#progBar').style.width = Math.min(100, p * 100) + '%'; };
  const lvl = s => s.ch + 1;
  function popText(x, y, text, cls) {
    const d = el('mg-pop ' + (cls || ''), esc(text));
    d.style.left = x + 'px'; d.style.top = y + 'px';
    setTimeout(() => d.remove(), 900);
  }
  function loop(step) {
    const id = G.loopId = (G.loopId || 0) + 1;                // nowa pętla zastępuje poprzednią (np. wsiadanie → jazda)
    const f = ts => {
      if (!G || G.done || !api.kinds.includes(G.kind) || G.loopId !== id) return;
      rafId = requestAnimationFrame(f);
      const dt = G.last ? Math.min(0.05, (ts - G.last) / 1000) : 0; G.last = ts;
      if (G.paused || ovOpen || document.hidden) return;
      G.t += dt;
      step(dt);
    };
    rafId = requestAnimationFrame(f);
  }

  /* nowe tryby (wersja testowa) rejestrują się tutaj: MG.add('kind', 'gra', { start, press }) */
  const EXT = {}, EXT_KIND = {};
  api.add = (kind, game, impl) => { if (!api.kinds.includes(kind)) api.kinds.push(kind); EXT[game] = impl; EXT_KIND[kind] = impl; };
  api.tools = { loop: s => loop(s), el, img, geo, popText, prog, qa, now };
  api.start = s => {
    G.t = 0; G.last = 0;
    if (s.game && EXT[s.game]) EXT[s.game].start(s, api.tools);
    else if (s.boss) startFinale(s);
    else if (s.game === 'linie') startLines(s);
    else if (s.game === 'krzeselka') startChairs(s);
    else startPad(s);
  };
  api.press = (n, src, set) => {
    if (!n) return;
    if (EXT_KIND[G.kind]) EXT_KIND[G.kind].press(n, src, set);
    else if (G.kind === 'lines') linesPress(n);
    else if (G.kind === 'chairs') chairsPress(n);
    else if (G.kind === 'finale') finalePress(n);
    else padPress(n, src, set);
  };

  /* ───────── PALETKA ─────────
     Melodia z karty to kolejka zwierzątek. Piłeczka lata na boki: od ściany po lewej do paletki
     po prawej i z powrotem, w równym rytmie;
     przy każdym odbiciu trzeba zagrać kolejne zwierzątko. Długa nuta = piłeczka leci wyżej i wyraźnie dłużej.
     Gdy nie zdążysz, piłeczka czeka przy paletce (podskakuje) — odbijasz, kiedy zagrasz; spada dopiero po długim czekaniu
     albo po złym dźwięku i wtedy podrzucamy ją jeszcze raz od tego samego miejsca. */
  const WIN = 0.24;
  const PAD_LONG = 1.6, PAD_BEAT = 0.95;               // długa nuta względem krótkiej; tempo odliczania „3, 2, 1”
  const PAD_WAIT = () => Math.max(5, 5 * G.P);         // tyle sekund piłeczka cierpliwie czeka przy paletce
  function startPad(s) {
    const ex = SQ_EX[s.ex - 1];
    const toks = parseEx(ex).flat(2).map(t => ({ notes: t.notes, long: t.long }));
    stage.innerHTML = '<div class="mg-scene pad-scene" style="background:' + chBg(s.ch) + '"><div class="pad-queue" id="padQ"></div>' +
      '<div class="pad-floor"></div><div class="pad-reel" id="padW"><div class="reel-win" id="reelWin"><div class="reel-strip" id="reelStrip"></div></div><div class="reel-arm"></div></div>' +
      '<div class="pad-ball" id="padBall"></div><div class="pad-shadow" id="padSh"></div><div class="pad-racket" id="padR"><i></i></div>' +
      '<div class="pad-count" id="padCnt"></div><div class="mg-score" id="padScore"></div></div>';
    const P = [2.7, 2.5, 2.3][ex.level - 1] || 2.6;      // spokojny lot: krótka nuta = tyle sekund do ściany i z powrotem
    let hplan = null;
    try { hplan = SqHarm.plan(parseEx(ex), ex.level).flat(); } catch (e) { hplan = null; }
    Object.assign(G, { kind: 'pad', ex, toks, k: 0, P, hplan, drops: 0, late: 0, hits: 0, hitSet: new Set(), ok: false, flightFrom: 0, flightTo: 0, apex: 0, dropping: false });
    padQueue();
    padServe(1.0);
    loop(padStep);
  }
  function padQueue() {
    const q = $('#padQ'), k = G.k;
    const to = Math.min(G.toks.length, k + 4);               // tylko te, które dopiero trzeba zagrać — zagrane od razu znika z kolejki
    const moved = G.qk !== undefined && G.qk !== k; G.qk = k;
    q.classList.remove('step'); if (moved) { void q.offsetWidth; q.classList.add('step'); }
    q.innerHTML = G.toks.slice(k, to).map((t, j) => {
      const st = j === 0 ? ' now' : '';
      return '<div class="pq' + st + (t.long ? ' long' : '') + '">' + t.notes.map(n => '<div class="pqi">' + img(n) + '<span class="nl" style="background:' + ch(n).color + '">' + n + '</span></div>').join('') + '</div>';
    }).join('');
    prog(G.k / G.toks.length);
    $('#padScore').innerHTML = '🏸 <b>' + G.k + '</b> / ' + G.toks.length + (G.drops ? ' · upadki: ' + G.drops : '');
  }
  // podanie: piłeczka czeka przy ścianie (odliczanie w rytmie), potem leci do paletki
  /* kołowrotek po drugiej stronie: kręci się, gdy piłeczka do niego leci, i zatrzymuje na zwierzątku,
     które odbije — to samo zwierzątko (ten sam klawisz) trzeba zagrać, gdy piłeczka wróci */
  function reelCard(t) {
    return '<div class="reel-card' + (t.notes.length > 1 ? ' duo' : '') + '">' + t.notes.map(n => '<div class="rc">' + img(n) + '<span class="nl" style="background:' + ch(n).color + '">' + n + '</span></div>').join('') + '</div>';
  }
  function reelShow(k) {
    const st = $('#reelStrip'); if (!st || !G.toks[k]) return;
    st.style.transition = 'none'; st.style.transform = 'translateY(0)';
    st.innerHTML = reelCard(G.toks[k]);
    st.firstChild.style.height = $('#reelWin').clientHeight + 'px';
  }
  function reelSpin(k, dur) {
    const st = $('#reelStrip'), win = $('#reelWin'); if (!st || !G.toks[k]) return;
    const N = 7, cards = [];
    const last = G.toks[k - 1];
    if (last) cards.push(last);
    for (let i = 0; i < N; i++) cards.push({ notes: [rnd(G.notes)] });
    cards.push(G.toks[k]);
    st.style.transition = 'none'; st.style.transform = 'translateY(0)';
    st.innerHTML = cards.map(reelCard).join('');
    const h = win.clientHeight;
    st.querySelectorAll('.reel-card').forEach(c => c.style.height = h + 'px');   // karta = dokładnie okienko
    void st.offsetWidth;
    const arm = $('#padW .reel-arm');                      // ktoś pociąga za wajchę — kołowrotek rusza
    if (arm) { arm.classList.remove('pull'); void arm.offsetWidth; arm.classList.add('pull'); }
    st.style.transition = 'transform ' + Math.max(0.25, dur).toFixed(2) + 's cubic-bezier(.2,.75,.25,1)';
    st.style.transform = 'translateY(' + (-(cards.length - 1) * h) + 'px)';
  }
  function padServe(lead) {
    const beats = 3, fly = Math.max(1.3, G.P * 0.6);
    G.flightFrom = G.t + Math.max(lead, beats * PAD_BEAT - fly + 0.15);   // start od ściany (najpierw odliczanie)
    G.flightTo = G.flightFrom + fly;    // lądowanie = pierwsze uderzenie
    G.apex = 1; G.serve = true; G.dropping = false; G.ok = false; G.hitSet = new Set(); G.waitHint = false;
    G.countIn = [];
    for (let i = 0; i < beats; i++) G.countIn.push(G.flightTo - (beats - i) * PAD_BEAT);
    G.countShown = -1;
    reelShow(G.k);
  }
  // pozycja piłeczki: ściana po lewej (xw) ↔ paletka po prawej (xp), łuk nad linią yc
  function padPos(g) {
    const re = $('#padW'), rk = $('#padR');
    const r = 31, xw = (re ? re.offsetLeft + re.offsetWidth * 0.86 : g.W * 0.2) + r;          // prawy brzeg ramki kołowrotka
    const xp = (rk ? rk.offsetLeft - rk.offsetWidth / 2 + 3 : g.W * 0.86 - 12) - r, yc = g.H * 0.64;   // zielona okładzina paletki
    const h = g.H * (G.apex > 1.2 ? 0.16 : 0.1);
    if (G.dropping) { const k = (G.t - G.dropT) / 0.7; return { x: xp - k * 40, y: yc + k * k * g.H * 0.45, a: Math.max(0, 1 - k), h: 1 }; }
    if (G.serve) {
      if (G.t < G.flightFrom) return { x: xw, y: yc, a: 0.95, h: 0 };
      const u = (G.t - G.flightFrom) / (G.flightTo - G.flightFrom);
      if (u >= 1) return padWait(xp, yc);
      return { x: xw + (xp - xw) * u, y: yc - h * 4 * u * (1 - u), a: 1, h: u };
    }
    const u = (G.t - G.flightFrom) / (G.flightTo - G.flightFrom);
    if (u >= 1) return padWait(xp, yc);
    const back = u >= 0.5, a = back ? 2 * u - 1 : 2 * u;
    if (back && !G.wallHit) { G.wallHit = true; const w = $('#padW'); w.classList.remove('hit'); void w.offsetWidth; w.classList.add('hit'); SqAudio.pop(); }
    return { x: back ? xw + (xp - xw) * a : xp - (xp - xw) * a, y: yc - h * 4 * a * (1 - a), a: 1, h: a };
  }
  // piłeczka czeka przy paletce: delikatnie podskakuje i stuka o okładzinę
  function padWait(xp, yc) {
    const w = G.t - G.flightTo, b = Math.abs(Math.sin(w * Math.PI / 0.7));
    return { x: xp - 4 * b, y: yc - 14 * b, a: 1, h: 0 };
  }
  function padStep() {
    const g = geo();
    // odliczanie przy podrzucie
    if (G.serve && G.countIn) {
      const i = G.countIn.findIndex((t, j) => j > G.countShown && G.t >= t);
      if (i >= 0) { G.countShown = i; const c = $('#padCnt'); c.textContent = String(G.countIn.length - i); c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); SqAudio.note(G.toks[G.k].notes[0], 0.25, 0, 0.12); }
    }
    // odbicie w chwili lądowania (gdy zagrano wcześniej) albo upadek po oknie trafienia
    if (!G.dropping && G.ok && G.t >= G.flightTo) padBounce();
    else if (!G.dropping && G.t > G.flightTo + PAD_WAIT()) padDrop('tired');
    else if (!G.dropping && !G.ok && !G.waitHint && G.t > G.flightTo + WIN + 0.5 && G.k < G.toks.length) {
      G.waitHint = true;                                  // podpowiedź: piłeczka czeka na ten klawisz
      const tok = G.toks[G.k];
      hintKey(tok.notes[0]);
      bubble($('#padR'), 'Piłeczka czeka! Zagraj <b>' + tok.notes.join('+') + '</b>', 1600, { tag: 'pad' });
    }
    const p = padPos(g);
    const ball = $('#padBall'), sh = $('#padSh');
    ball.style.left = p.x + 'px'; ball.style.top = p.y + 'px'; ball.style.opacity = p.a;
    const lift = (g.H * 0.64 - p.y) / (g.H * 0.16);
    sh.style.left = p.x + 'px';
    sh.style.opacity = G.dropping ? 0 : String(0.4 - 0.25 * lift);
    sh.style.transform = 'translate(-50%,-50%) scale(' + (1 - 0.4 * lift) + ')';
    if (G.dropping && G.t > G.dropT + 1.1) padServe(0.2);
  }
  function padPress(n, src, set) {
    if (G.dropping) return;
    const t = now(src), dt = t - G.flightTo;
    if (dt < -WIN - 0.25) return;                       // dużo za wcześnie — ignorujemy
    const tok = G.toks[G.k];
    const want = tok.notes;
    const hits = src === 'mic' && set ? want.filter(x => x === n || set.has(x)) : (want.includes(n) ? [n] : []);
    if (!hits.length) {
      if (src === 'mic') return;                        // mikrofon: pomyłki-echa pomijamy
      flashKey(n, 'bad'); padDrop('wrong', n); return;
    }
    if (dt < -WIN) { popText(g0().W * 0.74, g0().H * 0.4, 'Za wcześnie!', 'meh'); return; }
    hits.forEach(x => G.hitSet.add(x));
    if (want.every(x => G.hitSet.has(x)) && !G.ok) {
      G.ok = true; G.okDt = dt;
      if (dt >= 0) padBounce();                        // spóźnione (ale w oknie) — odbijamy od razu
    }
  }
  const g0 = geo;
  function padBounce() {
    const tok = G.toks[G.k];
    const late = G.t - G.flightTo > WIN;                 // odbite dopiero po czekaniu — rytm zaczyna się od nowa
    const perfect = !late && Math.abs(G.okDt) < 0.11;
    if (late) G.late++;
    popText(g0().W * 0.74, g0().H * 0.4, late ? 'Odbite!' : perfect ? 'Super!' : 'Dobrze!', late ? 'meh' : perfect ? 'good' : 'ok');
    $('#padR').classList.remove('hit'); void $('#padR').offsetWidth; $('#padR').classList.add('hit');
    G.hits++; G.wrongRun = 0;
    const beats = tok.long ? PAD_LONG : 1;
    const land = late ? G.t : G.flightTo;
    // harfa: akord pod zagraną nutą (z planu harmonii), rozłożony na czas lotu piłeczki
    const hp = G.hplan && G.hplan[G.k];
    if (hp) {
      SqInst.pad([hp.bass].concat(hp.up));                     // tło: akord z planu harmonii
      SqInst.harp(hp.bass, 0, 0.08);
      SqInst.flourish(hp.up, 0.02, Math.min(0.09, G.P / 8));   // ozdobnik harfy i gitary po odbiciu
    }
    G.k++;
    if (G.k >= G.toks.length) { padQueue(); G.dropping = false; G.serve = false; G.flightFrom = G.t; G.flightTo = G.t + 99; setTimeout(padFinish, 600); return; }
    G.serve = false; G.ok = false; G.hitSet = new Set(); G.waitHint = false;
    G.flightFrom = Math.max(land, G.t - 0.02);
    G.flightTo = land + beats * G.P; G.wallHit = false;
    reelSpin(G.k, (G.flightTo - G.flightFrom) / 2 - 0.06);
    G.apex = tok.long ? 1.75 : 1;
    padQueue();
  }
  function padDrop(why, n) {
    if (G.dropping) return;
    G.dropping = true; G.dropT = G.t; G.drops++; G.wrong++;
    const tok = G.toks[G.k], c = ch(tok.notes[0]);
    bubble($('#padR'), (why === 'wrong' ? 'Ojej, to ' + esc(n) + '!' : 'Piłeczka zmęczyła się czekaniem!') + '<br>Teraz: ' + esc(c.name) + ' — <b>' + tok.notes.join('+') + '</b>', 1600, { tag: 'pad' });
    hintKey(tok.notes[0]);
    if (!G.useMic) SqAudio.bump();
    padQueue();
  }
  function padFinish() {
    if (!G || G.done) return;
    const d = G.drops, miss = d + Math.floor(G.late / 2);   // spóźnione odbicia liczą się po połowie
    const stars = miss <= 1 ? 3 : miss <= 3 ? 2 : 1;
    finishStation(stars, 'Odbicia: <b>' + G.toks.length + '</b> · w rytm: ' + (G.toks.length - G.late) + ' · upadki piłeczki: ' + d);
  }

  /* krzesełko wyciągu (SVG): oparcie za zwierzątkiem, siedzisko i barierka przed nim */
  const chairBack = c => '<svg class="kc-back" viewBox="0 0 100 180"><rect x="42" y="-5" width="16" height="12" rx="3" fill="#334155"/><path d="M50 4 V118" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M50 60 H22 V150 M50 60 H78 V150" stroke="#94a3b8" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="20" y="92" width="60" height="52" rx="10" fill="' + c + '"/></svg>';
  const chairFront = c => '<svg class="kc-front" viewBox="0 0 100 180"><rect x="12" y="142" width="76" height="13" rx="6" fill="' + c + '" stroke="rgba(0,0,0,.18)" stroke-width="2"/>' +
    '<path d="M16 118 H84" stroke="#475569" stroke-width="4" stroke-linecap="round"/><path d="M30 155 V170 H70 V155" stroke="#64748b" stroke-width="3" fill="none"/></svg>';
  const SEAT_COL = ['#ef4444', '#0ea5e9', '#f59e0b', '#10b981', '#a855f7', '#f97316', '#14b8a6'];

  /* ───────── LINIE (podróż kolejką) ─────────
     Jedziemy krzesełkiem po linach kolejki, które luźno przypominają pięciolinię. Na krzesełku siedzi zwierzątko
     i trzeba je przerzucić na JEGO miejsce: C — na dodanej linii pod spodem, D — pod 1. linią, E — na 1. linii,
     F — między 1. a 2., G — na 2. linii, A — między 2. a 3., H — na 3. linii. Wszystkie inne miejsca zagradzają
     zaśnieżone sople zwisające z góry i drzewa rosnące od dołu — przejazd jest tylko tam, gdzie mieszka pasażer.
     Krzesełko przesuwa się przeciągnięciem w górę/w dół, strzałkami albo klawiszem pianina (od razu na to miejsce).
     Poziomy: 1 — zwierzątka z literką i tabliczki z adresami na słupie, 2 — bez literek i tabliczek, 3 — zamiast
     zwierzątka jedzie kolorowa nutka. */
  const STEP = { C: -2, D: -1, E: 0, F: 1, G: 2, A: 3, H: 4 };
  /* dodana linia dla C: krótka lina jak spłaszczone „U”, zawieszona na 1. linie (wisi aż do miejsca C) */
  const KOL = (kind, k) => 'ui/kolejka/' + kind + '-' + k + '.webp?v=7';       // obrazki krzesełek
  const LN_U = '<img class="ln-u" src="ui/kolejka/linka-u.webp" alt="">';
  function startLines(s) {
    const lv = Math.min(3, s.ride || s.lvl || (G.notes.length >= 7 ? 2 : 1));
    stage.innerHTML = '<div class="mg-scene lines-scene"><div class="ln-bg" id="lnBg"></div><div class="ln-ropes" id="lnRopes"></div><svg class="ln-svg" id="lnSvg"></svg><div class="ln-col" id="lnCol"></div>' +
      '<div class="ln-uwrap" id="lnU">' + LN_U + '</div><div class="ln-chair" id="lnChair"><div class="lnc-zoom"><i class="lnc-hang"></i><img class="lnc-clamp" src="ui/kolejka/klamra.webp" alt=""><div class="lnc-seat"></div></div></div>' +
      '<div class="ln-arrows"><button id="lnUp" aria-label="w górę">▲</button><button id="lnDn" aria-label="w dół">▼</button></div><div class="mg-score" id="lnScore"></div></div>';
    $('#play').classList.add('no-kbd');                     // w jeździe tylko palec / myszka — bez klawiatury
    const order = G.notes.slice().sort((a, b) => STEP[a] - STEP[b]);
    const total = [0, 8, 10, 12][lv], queue = [];
    while (queue.length < total) { const bag = G.notes.slice().sort(() => Math.random() - 0.5); bag.forEach(n => { if (queue.length < total && n !== queue[queue.length - 1]) queue.push(n); }); }
    Object.assign(G, { kind: 'lines', lv, order, total, queue, wave: 0, ok: 0, crash: 0, col: null, slot: null, fy: null, fv: 0, wait: 0.9, old: [], dragY: null, ropeImg: lnRopeImg,
      speed: 0, ropeX: 0, wheelA: 0, poles: [], started: false, cx: null, ghosts: [] });
    lnBgInit();
    G.slot = rnd(order.filter(n => n !== queue[0]));
    linesLayout(true); linesScore(); lnPassenger();
    const sc = stage.firstChild;
    $('#lnUp').onpointerdown = e => { e.stopPropagation(); lnStep(1); };
    $('#lnDn').onpointerdown = e => { e.stopPropagation(); lnStep(-1); };
    sc.addEventListener('pointerdown', e => { if (!G || G.kind !== 'lines') return; G.dragY = e.clientY; G.dragMoved = false; try { sc.setPointerCapture(e.pointerId); } catch (_) {} });
    sc.addEventListener('pointermove', e => { if (!G || G.kind !== 'lines' || G.dragY == null) return;
      if (Math.abs(e.clientY - G.dragY) > 8) G.dragMoved = true;
      if (G.dragMoved) lnMoveTo(lnNearest(e.clientY - sc.getBoundingClientRect().top)); });
    sc.addEventListener('pointerup', e => { if (!G || G.kind !== 'lines' || G.dragY == null) return;
      if (!G.dragMoved) { const y = e.clientY - sc.getBoundingClientRect().top; lnStep(y < G.fy ? 1 : -1); }   // stuknięcie nad/pod krzesełkiem = o jedno miejsce
      G.dragY = null; });
    G.fx3 = typeof SqShader !== 'undefined' ? SqShader.ride(sc) : null;      // shadery: woda, wiatr, cienie chmur, las w cieniu, błyski na lodzie
    loop(linesStep);
  }
  document.addEventListener('keydown', e => { if (!G || G.done || G.kind !== 'lines') return;
    if (e.key === 'ArrowUp') { e.preventDefault(); lnStep(1); } else if (e.key === 'ArrowDown') { e.preventDefault(); lnStep(-1); } });
  /* tło jazdy: 1) ui/kolejka/tlo-jazda.webp — szeroka, zapętlona panorama przesuwana bez końca;
     2) ui/kolejka/tlo-jazda-1…4.webp — kilka obrazków, które płynnie przechodzą jeden w drugi; inaczej zwykłe tło */
  function lnBgInit() {
    G.bgMode = 'pan';
    const load = src => new Promise(ok => { const t = new Image(); t.onload = () => ok(t); t.onerror = () => ok(null); t.src = src; });
    load('ui/kolejka/tlo-jazda.webp').then(t => {
      const b = $('#lnBg'); if (!b || !G || G.kind !== 'lines') return;
      if (t && t.width / t.height > 1.9) { G.bgMode = 'pano'; b.classList.add('pano'); b.style.backgroundImage = 'url(' + t.src + ')'; return; }
      Promise.all([1, 2, 3, 4].map(i => load('ui/kolejka/tlo-jazda-' + i + '.webp'))).then(list => {
        const ok = list.filter(Boolean); if (!G || G.kind !== 'lines') return;
        if (ok.length < 2) { if (t) b.style.backgroundImage = 'url(' + t.src + ')'; return; }
        b.classList.add('fade'); b.innerHTML = ok.map((im, i) => '<i class="ln-bgl' + (i ? '' : ' on') + '" style="background-image:url(' + im.src + ')"></i>').join('');
        let k = 0; clearInterval(G.bgT);
        G.bgT = setInterval(() => { const ls = qa('#lnBg .ln-bgl'); if (!ls.length || !G || G.kind !== 'lines') return clearInterval(G.bgT);
          ls[k].classList.remove('on'); k = (k + 1) % ls.length; ls[k].classList.add('on'); }, 9000);
      });
    });
  }
  function lnGeo() {
    // duże odstępy między linami; krzesełko ma własny rozmiar (cs), żeby nie rosło razem z odstępami
    // na dole zostaje pas ozdobnego lasu (las): nawet krzesełko na C przejeżdża nad czubkami drzew
    const g = geo(), sp0 = (g.H - 10) / 5.6, cs = Math.max(44, Math.min(96, sp0 * 0.62, g.W * 0.17)), las = Math.round(cs * 0.6);
    const sp = Math.max(34, Math.min(170, (g.H - 0.82 * cs - las - 16) / 5.12));   // górna lina też cała na ekranie
    return { W: g.W, H: g.H, sp, cs, las, px: sp * 0.45, y1: g.H - sp - 0.82 * cs - las - 8, fx: Math.max(cs * 1.6, g.W * 0.24), gw: Math.max(cs * 2.6, Math.min(g.W * 0.36, sp * 3)), sag: sp * 0.1 };
  }
  const slotY = (L, n) => L.y1 - STEP[n] * L.sp / 2;
  function lnNearest(y) { const L = G.L; let best = G.order[0], d = 1e9; G.order.forEach(n => { const dd = Math.abs(slotY(L, n) - y); if (dd < d) { d = dd; best = n; } }); return best; }
  function lnStep(dir) { const i = G.order.indexOf(G.slot); lnMoveTo(G.order[Math.max(0, Math.min(G.order.length - 1, i + dir))]); }
  function lnMoveTo(n) {
    if (!n || n === G.slot || (G.col && G.col.res)) return;   // w środku przeszkody jedzie się prosto — zmiana miejsca dopiero za nią
    G.slot = n; SqAudio.pop();
    const z = $('#lnChair .lnc-zoom'); if (z) { z.classList.remove('zoom'); void z.offsetWidth; z.classList.add('zoom'); }   // „hop” przy każdej zmianie miejsca
  }
  function linesLayout(force) {
    const svg = $('#lnSvg'); if (!svg) return;
    const L = lnGeo();
    if (!force && G._lw === L.W && G._lh === L.H) return; G._lw = L.W; G._lh = L.H; G.L = L;
    // grube plecione liny (obrazek powtarzany w poziomie) i drewniany słup z pięcioma kołami — koła wypadają dokładnie na linach
    const th = Math.max(8, L.sp * 0.2), px = L.px;
    let ropes = '<i class="ln-forest" style="height:' + L.las + 'px;--fs:' + (L.cs * 2.2) + 'px"></i><canvas class="ln-cv" id="lnCv"></canvas><div class="ln-poles" id="lnPoles"></div>';
    // ozdoby na linach: śpiący ptaszek na górnej linie i lampion pod nią
    ropes += '<i class="ln-ozd" style="--sx:2;--sy:0;left:' + (L.W * 0.62) + 'px;top:' + (L.y1 - 4 * L.sp) + 'px;--s:' + L.cs + 'px"></i>' +
      '<i class="ln-ozd hang" style="--sx:1;--sy:0;left:' + (L.W * 0.86) + 'px;top:' + (L.y1 - 3 * L.sp) + 'px;--s:' + L.cs + 'px"></i>';
    $('#lnRopes').innerHTML = ropes;
    G.poles = []; G.poleGap = Math.max(L.W * 0.85, L.sp * 9);
    for (let x = L.fx - L.sp * 1.4; x < L.W + G.poleGap; x += G.poleGap) lnAddPole(x);
    let h = '';
    if (G.lv === 1) G.order.forEach(n => { const y = slotY(L, n), tx = px + L.sp * 0.5; h += '<g class="ln-tag"><rect x="' + tx + '" y="' + (y - 10) + '" width="22" height="20" rx="5" fill="' + ch(n).color + '"/><text x="' + (tx + 11) + '" y="' + (y + 5) + '" text-anchor="middle">' + n + '</text></g>'; });
    svg.setAttribute('viewBox', '0 0 ' + L.W + ' ' + L.H); svg.innerHTML = h;
    const c = $('#lnChair'); c.style.setProperty('--sp', L.sp + 'px'); c.style.setProperty('--cs', L.cs + 'px');
    const u = $('#lnU'); u.style.setProperty('--sp', L.sp + 'px'); u.style.setProperty('--cs', L.cs + 'px'); u.style.left = L.fx + 'px'; u.style.top = L.y1 + 'px';
    if (G.fy == null) G.fy = slotY(L, G.slot);
    if (G.cx == null) G.cx = L.fx;
    if (G.col) lnBuildGate();
  }
  window.addEventListener('resize', () => { if (G && G.kind === 'lines') linesLayout(); });
  /* liny jako plecione pasy rysowane na płótnie: lekko opadają między słupami (zwis), a tuż nad każdą
     biegnie cieńsza, bledsza „powrotna” lina jadąca w przeciwną stronę */
  const lnRopeImg = new Image(); lnRopeImg.src = 'ui/kolejka/lina.webp?v=2';
  function lnSag(x) {
    const L = G.L, P = G.poles; if (!P || !P.length) return 0;
    let a = P[0].x - G.poleGap, b = P[0].x;
    for (let i = 0; i < P.length; i++) { if (P[i].x > x) { b = P[i].x; a = i ? P[i - 1].x : b - G.poleGap; break; } a = P[i].x; b = a + G.poleGap; }
    const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return L.sag * 4 * t * (1 - t);
  }
  function lnDrawRopes() {
    const cv = $('#lnCv'), L = G.L, img = lnRopeImg; if (!cv || !img.complete || !img.naturalWidth) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = L.W, H = L.H;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    const th = Math.max(8, L.sp * 0.2), iw = img.naturalWidth, ih = img.naturalHeight, step = 18;
    const strand = (yb, t, off, alpha) => {
      const tw = iw * t / ih; x.globalAlpha = alpha;
      for (let px = -step; px < W + step; px += step) {
        const y0 = yb + lnSag(px), y1 = yb + lnSag(px + step), ang = Math.atan2(y1 - y0, step);
        let sx = (((px + off) % tw) + tw) % tw, done = 0;
        x.save(); x.translate(px, y0); x.rotate(ang);
        while (done < step + 1) { const w = Math.min(step + 1 - done, tw - sx); x.drawImage(img, sx * ih / t, 0, w * ih / t, ih, done, -t / 2, w, t); done += w; sx = 0; }
        x.restore();
      }
    };
    for (let i = 0; i < 5; i++) {
      const yb = L.y1 - i * L.sp;
      strand(yb - th * 0.95, th * 0.62, -G.ropeX * 0.8 + i * 37, 0.3);   // powrotna lina (bledsza, cieńsza, jedzie w drugą stronę)
      strand(yb, th, G.ropeX, 1);
    }
    x.globalAlpha = 1;
  }
  /* słup wyciągu: drewniany, sięga ziemi, pięć kół kręci się na linach (słupy mijamy po drodze) */
  const GATE_TREES = [['choinka', 490 / 723], ['choinka-szyszki', 412 / 600], ['drzewo-snieg', 427 / 600]];   // zapora: same choinki (spiczaste czubki)
  function lnAddPole(x) {
    // słup składany z kawałków obrazka: każde koło (z całym okuciem) siedzi na swojej linie, a między kołami jest sam pal —
    // dzięki temu duży rozstaw lin nie robi z kół olbrzymów
    const L = G.L, k = Math.min(L.sp, L.cs * 1.5) / 187, el = document.createElement('div'); el.className = 'ln-polebox';
    const WY = [268, 456, 643, 830, 1015], ly = j => L.y1 - (4 - j) * L.sp, top = ly(0) - WY[0] * k;
    const seg = (y0, y1, at) => '<i class="lp-seg" style="left:' + (-216 * k) + 'px;top:' + at + 'px;width:' + (432 * k) + 'px;height:' + ((y1 - y0) * k) + 'px;background-size:' + (432 * k) + 'px auto;background-position:0 ' + (-y0 * k) + 'px"></i>';
    let h = '<i class="lp-post" style="left:' + (-42 * k) + 'px;top:' + (top + 150 * k) + 'px;width:' + (84 * k) + 'px;height:' + (L.H - top - 150 * k + 4) + 'px;background-size:100% ' + (256 * k) + 'px"></i>';
    h += seg(0, WY[0] + 80, top);
    WY.forEach((y, j) => { if (j) { const src = Math.min(y, WY[3]); h += seg(src - 106, src + 80, ly(j) - 106 * k); } });   // piąte koło na obrazku jest ucięte, więc dolne rysujemy tak jak czwarte
    WY.forEach((y, j) => { h += '<i class="lp-wheel" style="left:' + (-75 * k) + 'px;top:' + (ly(j) - 75 * k) + 'px;width:' + (150 * k) + 'px;height:' + (150 * k) + 'px"></i>'; });
    h += '<i class="lp-foot" style="left:' + (-0.65 * L.cs) + 'px;width:' + (1.3 * L.cs) + 'px"></i>';
    el.innerHTML = h; $('#lnPoles').appendChild(el); G.poles.push({ el, x });
  }
  function linesScore() { $('#lnScore').innerHTML = '🚡 <b>' + G.ok + '</b> / ' + G.total; prog((G.chairStats ? 0.5 : 0) + G.wave / G.total * (G.chairStats ? 0.5 : 1)); }
  function lnPassenger(reveal) {
    const seat = $('#lnChair .lnc-seat'); if (!seat) return;
    const n = G.queue[Math.min(G.wave, G.total - 1)], c = ch(n);
    const withAnimal = G.lv <= 2 || reveal;
    seat.innerHTML = '<img src="' + KOL('siedzisko', withAnimal ? n : '0') + '" alt="">' +
      (withAnimal ? (G.lv === 1 || reveal ? '<span class="nl" style="background:' + c.color + '">' + n + '</span>' : '') : '<i class="ln-head" style="background:' + c.color + '"></i>');
  }
  /* brama: od góry zaśnieżone sople aż do luki, od dołu choinki — wolne jest tylko miejsce pasażera */
  function lnBuildGate() {
    const L = G.L, col = G.col, gy = slotY(L, col.gap), gh = L.sp * 0.42;   // luka tylko na jedno miejsce (sąsiednie są o pół odstępu dalej)
    const w = L.gw, topEnd = gy - gh, botStart = gy + 0.82 * L.cs + 5;   // czubki choinek kończą się tuż pod siedziskiem: zagradzają miejsce niżej, ale nie zaczepiają o krzesełko
    let h = '<div class="ln-gate" style="left:' + (-w / 2) + 'px;width:' + w + 'px;height:' + L.H + 'px">';
    // sople wiszą prosto na oblodzonych linach wyciągu, od każdej liny nad luką w dół aż do następnej liny.
    // Gdy pasażer jedzie MIĘDZY liniami, lina tuż nad nim jest zupełnie czysta: ani sopli, ani śniegu, ani małych sopelków
    col.ice = [];
    if (topEnd > 4) for (let i = 4; i >= 0; i--) {
      const y = L.y1 - i * L.sp; if (y > gy - L.sp * 0.75) continue;
      const len = Math.min(topEnd, y + L.sp) - y, th = Math.max(8, L.sp * 0.2);
      // duże sople (obrazek ma własną czapę śniegu — chowa się pod liną), a na wierzchu oblodzony odcinek liny ze śniegiem i soplikami
      // lina-sople: lina ma ~160 px grubości na 376 px wysokości obrazka, środek liny 118 px od góry
      const lh = th * 376 / 160;
      const ih = len + th * 0.35, cw8 = ih * 900 / 282 / 4, iw = cw8 * Math.max(2, Math.floor(1.04 * w / cw8));   // brzeg wypada zawsze w przerwie między soplami
      const lw = Math.max(w * 1.06, iw + th);
      col.ice.push([y - th * 0.35, ih, iw / 2]);
      h += '<i class="g-ice" style="left:' + ((w - iw) / 2) + 'px;width:' + iw + 'px;top:' + (y - th * 0.35) + 'px;height:' + ih + 'px"></i>' +
        '<i class="g-lina" style="left:' + ((w - lw) / 2) + 'px;width:' + lw + 'px;top:' + (y - th * 118 / 160) + 'px;height:' + lh + 'px;background-size:auto ' + lh + 'px"></i>';
    }
    // choinki w naturalnych proporcjach: czubek najwyższej tuż pod luką, niżej gęsty las aż do ziemi
    // szeroka zapora z kilku dużych drzew: widać tylko czubki, środkowe sięgają pod samą lukę
    if (col.gap !== 'C' && botStart < L.H - 4) {             // C to najniższe miejsce — pod nim nie ma już czego zagradzać
      const tw = Math.max(L.cs * 1.7, w * 0.62), n = 4;
      let t = '';
      for (let k = 0; k < n; k++) { const cx = w * (k + 0.5) / n, drop = Math.abs(k - (n - 1) / 2) < 1 ? 0 : L.sp * 0.12, [src, TA] = rnd(GATE_TREES), th = Math.max(tw / TA, (L.H - botStart) * 1.12), tw2 = th * TA;   // pień zawsze poniżej dolnej krawędzi
        t += '<img class="g-tree' + (drop ? ' back' : '') + '" src="ui/kolejka/' + src + '.webp" alt="" style="left:' + (cx - tw2 / 2) + 'px;top:' + (botStart + drop) + 'px;width:' + tw2 + 'px;height:' + th + 'px">'; }
      h += t;
    }
    h += '</div>';
    $('#lnCol').innerHTML = h;
  }
  function lnSpawn() {
    const L = G.L, gap = G.queue[G.wave], f = G.wave / Math.max(1, G.total - 1);
    const T = [0, [5.7, 4.2], [5.2, 3.8], [4.8, 3.5]][G.lv], dur = T[0] + (T[1] - T[0]) * f, x0 = L.W + L.sp * 1.2;
    G.col = { gap, x: x0, v: (x0 - L.fx) / dur, res: null, hold: 0 };
    lnBuildGate(); lnPassenger();
    const c = $('#lnChair'); c.classList.remove('bonk', 'pass');
  }
  function linesStep(dt) {
    linesLayout();
    const L = G.L, col = G.col, c = $('#lnChair');
    if (!G.started && G.t > 0.15) { G.started = true; popText(L.W / 2, L.H * 0.25, 'Ruszamy!', 'cd good'); SqAudio.note('C', 0.5, 0, 0.25); SqAudio.note('G', 0.6, 0.18, 0.25); }
    const base = L.W / 5.2, target = !G.started ? 0 : col ? (col.hold > 0 ? 0 : col.v) : base;
    G.speed += (target - G.speed) * Math.min(1, dt * (G.speed < base * 0.5 && target > 0 ? 0.9 : 3));   // wyciąg rusza powoli, potem jedzie równo
    G.ropeX += G.speed * dt; G.wheelA += G.speed * dt / (75 * L.sp / 187) * 57.3;
    $('#lnRopes').style.setProperty('--rx', (-G.ropeX) + 'px'); $('#lnRopes').style.setProperty('--wa', (-G.wheelA) + 'deg');
    { const b = $('#lnBg'); if (b) {                               // tło przesuwa się powoli (daleko)
      if (G.bgMode === 'pano') b.style.backgroundPositionX = (-G.ropeX * 0.06) + 'px';   // zapętlona panorama — bez końca
      else b.style.transform = 'translateX(' + (-Math.min(L.W * 0.39, G.ropeX * 0.03)) + 'px)'; } }
    G.poles.forEach(p => { p.x -= G.speed * dt; p.el.style.transform = 'translateX(' + p.x + 'px)'; });
    lnDrawRopes();
    if (G.poles.length && G.poles[0].x < -L.sp * 3) { G.poles.shift().el.remove(); lnAddPole(G.poles[G.poles.length - 1].x + G.poleGap); }
    if (!col) {
      G.wait -= dt;
      if (G.wait <= 0) { if (G.wave >= G.total) return linesFinish(); lnSpawn(); }
    } else {
      if (col.hold > 0) { col.hold -= dt; if (col.hold <= 0 && col.res === 'crash') { G.slot = col.gap; hintKey(col.gap); } }
      else col.x -= col.v * dt;
      $('#lnCol').style.transform = 'translate(' + col.x + 'px,' + lnSag(col.x) + 'px)';
      if (!col.res && col.x - L.gw / 2 <= L.fx + L.cs * 0.55) lnResolve();   // przednia krawędź bramy dojechała do krzesełka
      if (col.res && col.hold <= 0 && col.x + L.gw / 2 < L.fx - L.cs * 0.9) {   // zwierzątko przejechało przez całą bramę
        const el = $('#lnCol'); el.removeAttribute('id');
        G.old.push({ el, x: col.x, v: col.v * 1.5, ice: col.ice });
        const nc = document.createElement('div'); nc.className = 'ln-col'; nc.id = 'lnCol';
        el.parentNode.insertBefore(nc, c);
        G.col = null; G.wave++; G.wait = 0.7; linesScore();
        if (G.wave < G.total) lnOvertake();
      }
    }
    G.old = G.old.filter(o => { o.x -= G.speed * dt; o.el.style.transform = 'translate(' + o.x + 'px,' + lnSag(o.x) + 'px)'; if (o.x < -L.sp * 3) { o.el.remove(); return false; } return true; });
    const ty = slotY(L, G.slot);
    G.fv += (ty - G.fy) * 260 * dt; G.fv *= Math.pow(0.0006, dt); G.fy += G.fv * dt;      // sprężysty przeskok z lekkim przeciągnięciem
    if (G.cx < L.fx && !G.ghosts.some(o => o.x > -L.cs * 0.6)) G.cx = Math.min(L.fx, G.cx + Math.max(L.W * 0.16, (L.fx - G.cx) * 3.2) * dt);   // nowe krzesełko nadjeżdża, gdy poprzednie zjechało z ekranu
    const sg = lnSag(G.cx); c.style.transform = 'translate(' + G.cx + 'px,' + (G.fy + sg) + 'px)';
    $('#lnU').style.translate = (G.cx - L.fx) + 'px ' + sg + 'px';
    // przejechane krzesełko zostaje w tyle: nabiera rozpędu w lewo i jest usuwane dopiero, gdy całe jest za krawędzią ekranu
    G.ghosts = G.ghosts.filter(o => {
      o.v += L.W * 0.95 * dt; o.x -= o.v * dt; const os = lnSag(o.x);
      o.el.style.transform = 'translate(' + o.x + 'px,' + (o.y + os) + 'px)'; if (o.u) o.u.style.translate = (o.x - L.fx) + 'px ' + os + 'px';
      if (o.x < -L.cs * 2.6) { o.el.remove(); if (o.u) o.u.remove(); return false; } return true; });
    const z = c.firstChild; if (z) z.style.rotate = Math.max(-14, Math.min(14, -G.fv * 0.025 + Math.sin(G.t * 2.2) * 1.5)) + 'deg';   // przechył w ruchu i lekkie bujanie
    const onLine = STEP[G.slot] % 2 === 0;
    c.classList.toggle('sp', !onLine); c.classList.toggle('led', G.slot === 'C');
    $('#lnU').classList.toggle('on', G.slot === 'C');                 // linka dowiesza się z podskokiem, gdy krzesełko jedzie na C
    if (G.fx3) G.fx3.draw({ L, t: G.t, dt, rope: G.ropeX, pan: G.bgMode === 'pano' ? G.ropeX * 0.06 : null, gates: G.old.concat(col ? [col] : []).map(o => ({ x: o.x, y: lnSag(o.x), ice: o.ice || [] })) });
  }
  function lnResolve() {
    const col = G.col, L = G.L, c = $('#lnChair');
    if (G.slot === col.gap) {
      col.res = 'pass'; G.ok++; col.retire = G.t + 0.45;
      SqAudio.note(col.gap, 0.9, 0, 0.3);
      c.classList.add('pass');
      if (G.lv > 2) lnPassenger(true);
      popText(L.fx + L.sp * 1.5, G.fy - L.sp, rnd(['Brawo!', 'Super!', 'Przejazd!', 'Idealnie!']), 'good');
    } else {
      col.res = 'crash'; G.crash++; col.hold = 0.45; col.retire = G.t + 1.0;
      SqAudio.bump();
      c.classList.remove('bonk'); void c.offsetWidth; c.classList.add('bonk');
      const up = STEP[G.slot] > STEP[col.gap];
      popText(L.fx + L.sp * 1.3, G.fy - L.sp, up ? 'Bęc w sople! ' + col.gap + ' mieszka niżej' : 'Bęc w choinkę! ' + col.gap + ' mieszka wyżej', 'bad');
    }
    linesScore();
  }
  function linesPress(n) { }                               // jazda: sterowanie tylko palcem lub myszką
  function linesFinish() {
    if (G.outro) return; G.outro = true;
    const e = G.crash, lineStars = e === 0 ? 3 : e <= 2 ? 2 : e <= G.total / 2 ? 1 : 0;
    const ch = G.chairStats, stars = ch ? Math.min(ch.stars, Math.max(1, lineStars)) : lineStars;
    const stats = (ch ? 'Wsiadanie: <b>' + ch.seated + '</b> z ' + ch.total + ' · pomyłki: ' + ch.err + '<br>' : '') +
      'Przejazdy bez zderzenia: <b>' + (G.total - G.crash) + '</b> z ' + G.total + '<br><small>C — dodana linia · E — 1. linia · G — 2. linia · H — 3. linia</small>';
    lnOutro(() => finishStation(stars, stats));
  }
  /* po przejeździe przez całą przeszkodę: to krzesełko zostaje w tyle (odjeżdża w lewo poza ekran, nie zanika),
     a potem z tyłu nadjeżdża następne i staje się pierwsze */
  function lnOvertake() {
    const c = $('#lnChair'), L = G.L; if (!c) return;
    const gh = c.cloneNode(true); gh.removeAttribute('id'); gh.classList.add('ln-ghost'); gh.classList.remove('new', 'pass', 'bonk');
    c.parentNode.insertBefore(gh, c);
    let u = null;
    if (G.slot === 'C') { u = $('#lnU').cloneNode(true); u.removeAttribute('id'); u.classList.add('still'); c.parentNode.insertBefore(u, c); }   // zawieszona linka odjeżdża razem z krzesełkiem
    G.ghosts.push({ el: gh, u, x: G.cx, y: G.fy, v: 0 });
    G.fy = slotY(L, G.slot); G.fv = 0; G.cx = -L.cs * 1.8;   // nowe krzesełko wjeżdża na tę samą linię, na której stało poprzednie
    lnPassenger();
  }
  /* koniec jazdy: wszystkie zwierzątka naraz jadą prosto po linie do domku stacji i tam stają,
     a potem widać górę z miejsca, w którym są (ui/kolejka/widok-<poziom>.webp, jeśli jest) */
  // meta: obrazek ui/kolejka/tlo-meta.webp (756×1344) — środkowa lina biegnie od (0,1258) do pomostu domku (429,769)
  const META = { w: 756, h: 1344, a: [0, 1258], b: [429, 769], see: [0.6, 450, 0.55, 850] };   // see: który punkt obrazka ma być gdzie na ekranie
  // pozioma meta (ui/kolejka/tlo-meta-szeroka.webp, 1344×756): liny od lewego dolnego rogu do pomostu domku
  const META_W = { w: 1344, h: 756, a: [0, 735], b: [985, 392], see: [0.66, 985, 0.5, 400] };
  function lnOutro(done) {
    const t = new Image(); let fired = false;
    const f = ok => { if (fired) return; fired = true; lnOutroGo(done, ok ? t : null); };
    const wide = G.L && G.L.W / G.L.H >= 0.95; t.wide = wide;          // szeroki ekran: pozioma meta, wąski: pionowa
    t.onload = () => f(true); t.onerror = () => f(false); setTimeout(() => f(false), 1500); t.src = wide ? 'ui/kolejka/tlo-meta-szeroka.webp' : 'ui/kolejka/tlo-meta.webp';
  }
  function lnOutroGo(done, meta) {
    if (!G || G.done) return;
    const sc = stage.firstChild, L = G.L, box = document.createElement('div'); box.className = 'ln-outro';
    const N = G.notes.length, cs = L.cs, gap = cs * 1.45, ry = Math.round(L.H * 0.34), sh = Math.min(L.H * 0.62, L.W * 0.5);
    const stopX = L.W - sh * 0.62, dur = 4.2;
    box.style.setProperty('--cs', cs + 'px'); box.style.setProperty('--ry', ry + 'px'); box.style.setProperty('--sh', sh + 'px');
    box.innerHTML = '<i class="lo-rope" style="width:' + (stopX + sh * 0.2) + 'px"></i>' +
      '<div class="lo-station"><img src="ui/kolejka/stacja-meta.webp" alt="" onerror="this.remove()"></div>' +
      G.notes.map((n, k) => '<div class="lo-chair" style="transform:translateX(' + (-gap * (k + 1) - cs) + 'px);transition:transform ' + dur + 's cubic-bezier(.25,.1,.3,1) ' + (0.15) + 's" data-to="' + (stopX - k * gap - cs * 1.3) + '">' +
        '<img src="' + KOL('krzeslo', n) + '" alt=""></div>').join('');   // całe krzesełko: klamra obejmuje linę
    sc.appendChild(box); sc.classList.add('outro');
    if (meta) {                                              // krzesełka jadą po linie namalowanej na obrazku mety, aż pod pomost domku
      // ilustracja zawsze wypełnia cały ekran; kadr trzyma się domku stacji i pomostu
      box.classList.add('meta');
      const MT = meta.wide ? META_W : META, s = Math.max(L.W / MT.w, L.H / MT.h);
      const ox = Math.max(L.W - MT.w * s, Math.min(0, L.W * MT.see[0] - MT.see[1] * s)), oy = Math.max(L.H - MT.h * s, Math.min(0, L.H * MT.see[2] - MT.see[3] * s));
      box.insertAdjacentHTML('afterbegin', '<i class="lo-img" style="left:' + ox + 'px;top:' + oy + 'px;width:' + MT.w * s + 'px;height:' + MT.h * s + 'px;background-image:url(' + meta.src + ')"></i>');
      const P = u => [ox + (MT.a[0] + (MT.b[0] - MT.a[0]) * u) * s, oy + (MT.a[1] + (MT.b[1] - MT.a[1]) * u) * s];
      const len = Math.hypot((MT.b[0] - MT.a[0]) * s, (MT.b[1] - MT.a[1]) * s), gu = cs * 1.45 / len;
      box.querySelectorAll('.lo-chair').forEach((e, k) => {
        const u = 0.93 - k * gu, [x0, y0] = P(u - 1.4), [x1, y1] = P(u), hx = 0;
        e.style.transition = 'none'; e.style.transform = 'translate(' + (x0 - hx) + 'px,' + y0 + 'px)';
        e.dataset.to = ''; e.dataset.tx = (x1 - hx) + 'px,' + y1 + 'px';
      });
      requestAnimationFrame(() => requestAnimationFrame(() => box.querySelectorAll('.lo-chair').forEach(e => { e.style.transition = 'transform ' + dur + 's cubic-bezier(.25,.1,.3,1) .15s'; e.style.transform = 'translate(' + e.dataset.tx + ')'; })));
    }
    if (!meta) requestAnimationFrame(() => requestAnimationFrame(() => box.querySelectorAll('.lo-chair').forEach(e => { e.style.transform = 'translateX(' + e.dataset.to + 'px)'; })));
    popText(L.W / 2, L.H * 0.16, 'Jedziemy do domku!', 'ok');
    G.notes.forEach((n, i) => setTimeout(() => { if (G && !G.done) SqAudio.note(n, 0.6, 0, 0.24); }, 500 + i * 330));
    setTimeout(() => {                                       // dojechali: kołyszą się i cieszą
      if (!G || G.done) return;
      box.querySelectorAll('.lo-chair').forEach(e => e.classList.add('stop'));
      popText(L.W / 2, L.H * 0.16, 'Dojechaliśmy!', 'cd good');
      G.notes.forEach((n, i) => SqAudio.note(n, 0.8, i * 0.06, 0.2));
      const v = new Image(), lvl = (G.st && (G.st.ride || G.st.lvl)) || G.lv;
      let shown = false;
      v.onload = () => {                                     // widok góry z górnej stacji
        if (!G || G.done) return; shown = true;
        const w = document.createElement('div'); w.className = 'lo-view'; w.innerHTML = '<img src="' + v.src + '" alt=""><b>Zobacz, jak wygląda góra stąd!</b>';
        box.appendChild(w); const end = () => { if (w._d) return; w._d = 1; done(); }; w.onclick = end; setTimeout(end, 4500);
      };
      v.src = 'ui/kolejka/widok-' + lvl + '.webp';
      setTimeout(() => { if (!shown && G && !G.done) done(); }, 1800);
    }, (dur + 0.4) * 1000);
  }

  /* ───────── KOLEJKA: wsiadanie na stacji, wajcha, a potem od razu jazda ─────────
     Krzesełka stoją na stacji w rzędzie, zwierzątka czekają pomieszane na peronie. Przeciągamy je na krzesełka
     (z peronu albo prosto z klawiatury) po kolei: od lewej C, D, E… Potem wszyscy wysiadają — „chcemy usiąść
     od końca!” — i drugi raz od najwyższego. Na koniec pociągamy wajchę, krzesełka odjeżdżają i zaczyna się
     jazda kolejką (gra „linie”) w tym samym zadanku. Stuknięcie klawisza wsadza na pierwsze wolne krzesełko. */
  const bubLayerClear = () => qa('#bubbles .bub[data-for="chairs-say"]').forEach(b => b.remove());
  function startChairs(s) {
    stage.innerHTML = '<div class="mg-scene chair-scene"><div class="ch-ropes" id="chRopes"></div><svg class="ch-svg" id="chSvg"></svg><div class="ch-plat" id="chPlat"><i></i></div>' +
      '<div class="ch-chairs" id="chC"></div><div class="ch-queue" id="chQ"></div><div class="mg-score" id="chScore"></div>' + LEVER_HTML + '</div>';
    const up = G.notes.slice();
    Object.assign(G, { kind: 'chairs', st: s, rounds: [up, up.slice().reverse()], round: 0, seats: [], queue: [], err: 0, seated: 0, total: up.length * 2, busy: false, hints: {} });
    up.concat('0').forEach(k => { const im = new Image(); im.src = KOL('krzeslo', k); });   // bez mrugania przy wsiadaniu
    $('#play').classList.add('kbd-big');                    // duże zwierzątka na klawiszach — stamtąd się je bierze
    chairsLayout(true); chairsRound(true); chairsScore(); leverInit();
    window.addEventListener('pointermove', chDragMove); window.addEventListener('pointerup', chDragEnd);
    const kb = $('#kbd'); if (kb && !kb._chairs) { kb._chairs = true; kb.addEventListener('pointerdown', chKeyDown, true); }
    loop(() => {});
  }
  function chGeo() {
    const g = geo(), W = g.W, H = g.H, N = G.notes.length, m = 10, top = 96;
    const rows = N > 5 && W < 640 ? 2 : 1, per = Math.ceil(N / rows), slot = (W - 2 * m) / per;
    const qs0 = Math.min(H * 0.17, (W - 2 * m) / N * 1.1) * 0.25;   // bez peronu: krzesełka mogą być większe
    const lev = Math.max(96, Math.min(240, H * 0.33, W * 0.36));      // wysokość wajchy, która stoi pośrodku pod krzesełkami
    const cw = Math.max(34, Math.min(slot * 0.9, (H - top - lev + 6) / (rows * 2.02)));
    const qs = Math.min(qs0, cw * 1.1), rowH = cw * 1.95 + 10;
    const rope = r => top + r * rowH;
    const at = i => { const r = Math.floor(i / per), c = i % per, cnt = r < rows - 1 ? per : N - per * (rows - 1); return { r, x: (W - cnt * slot) / 2 + (c + 0.5) * slot, y: rope(r) }; };
    const plat = rope(rows - 1) + cw * 1.85 + 6;
    return { W, H, N, m, rows, per, slot, cw, qs, rope, at, plat, lev, feet: plat + qs + 16 };
  }
  function chairsLayout(force) {
    const svg = $('#chSvg'); if (!svg) return;
    const g = geo(); if (!force && G._cw === g.W && G._ch === g.H) return; G._cw = g.W; G._ch = g.H;
    const C = G.C = chGeo();
    svg.setAttribute('viewBox', '0 0 ' + C.W + ' ' + C.H); svg.innerHTML = '';
    let h = '';
    for (let r = 0; r < C.rows; r++) h += '<i class="ch-rope" style="top:' + (C.rope(r) - C.cw * 0.09) + 'px;height:' + (C.cw * 0.18) + 'px"></i>';
    $('#chRopes').innerHTML = h;
    const pl = $('#chPlat'); pl.style.display = 'none';
    const lv = $('#chLever'); if (lv) lv.style.setProperty('--lh', C.lev + 'px');
    $('#chC').style.setProperty('--cw', C.cw + 'px'); $('#chQ').style.setProperty('--qs', C.qs + 'px');
    chairsDraw(); chairsQueue();
  }
  window.addEventListener('resize', () => { if (G && G.kind === 'chairs') chairsLayout(); });
  function chairsScore() { $('#chScore').innerHTML = '🚡 <b>' + G.seated + '</b> / ' + G.total; prog(G.seated / G.total * 0.5); }
  /* zwierzątka mówią po kolei i najprościej, jak się da: „Ja chcę być pierwszy!”, „A ja drugi!”, „A ja trzeci!”… „A ja na końcu, piąty!” */
  const chip = n => '<i class="cl" style="background:' + ch(n).color + '">' + n + '</i>';
  const ORDINAL = ['pierwszy', 'drugi', 'trzeci', 'czwarty', 'piąty', 'szósty', 'siódmy'];
  function clueText(n) {
    const seq = G.rounds[G.round], i = seq.indexOf(n), o = '<b>' + ORDINAL[i] + '</b>';
    return i === 0 ? 'Ja chcę być ' + o + '!' : i === seq.length - 1 ? 'A ja na końcu, ' + o + '!' : 'A ja ' + o + '!';
  }
  function chSay(n, el, ms) {                                 // zwierzątko mówi, gdzie chce siedzieć
    const t = el || keyOf(n); if (!t) return;
    bubble(t, '<span class="ch-say">' + chip(n) + ' ' + clueText(n) + '</span>', ms || 2600, { tag: 'chairs-say' });
    SqAudio.note(n, 0.45, 0, 0.18);
  }
  function chIntro() {                                        // każde zwierzątko mówi swoje życzenie: od pierwszego krzesełka do ostatniego
    clearTimeout(G.sayT); const list = G.rounds[G.round].slice(); let k = 0;
    const next = () => { if (!G || G.kind !== 'chairs' || G.done || k >= list.length) return;
      const n = list[k++]; if (G.queue.includes(n) && !G.drag) chSay(n, null, 1900); G.sayT = setTimeout(next, 2000); };
    G.sayT = setTimeout(next, 700);
  }
  function chairsRound(first) {
    const seq = G.rounds[G.round];
    G.seats = seq.map(() => null); G.hints = {};
    G.queue = seq.slice().sort(() => Math.random() - 0.5);
    if (G.queue.join('') === seq.join('')) G.queue.reverse();
    chairsDraw(first); chairsQueue();
    popText(G.C.W / 2, G.C.H * 0.42, first ? 'Posłuchaj, kto gdzie chce siedzieć!' : 'Posłuchaj jeszcze raz!', 'good');
    chIntro();
  }
  const chairImg = n => KOL('krzeslo', n || '0');
  function chairsDraw(arrive) {
    const C = G.C, box = $('#chC'); if (!C || !box) return;
    box.innerHTML = G.seats.map((n, i) => { const a = C.at(i); return '<div class="kchair' + (arrive ? ' arrive' : '') + '" data-i="' + i + '" style="left:' + (a.x - C.cw / 2) + 'px;top:' + (a.y - C.cw * 0.175) + 'px;animation-delay:' + (i * 0.08) + 's">' +
      '<img src="' + chairImg(n) + '" alt=""><span class="kc-hint"' + (!n && G.hints[i] >= 2 ? '' : ' hidden') + '>' + G.rounds[G.round][i] + '</span></div>'; }).join('');
  }
  /* zwierzątka czekają na klawiszach (bez peronu): przeciąga się je prosto z klawisza; kto już siedzi — przygaszony klawisz */
  const keyOf = n => $('#kbd .wkey[data-n="' + n + '"]');
  function chairsQueue() {
    qa('#kbd .wkey').forEach(k => k.classList.toggle('seated', !G.queue.includes(k.dataset.n)));
  }
  function chDragStart(e) {
    if (!G || G.kind !== 'chairs' || G.busy) return;
    e.preventDefault();
    const w = e.currentTarget, r = stage.getBoundingClientRect(), b = w.getBoundingClientRect();
    G.drag = { n: w.dataset.n, el: w, dx: e.clientX - b.left, dy: e.clientY - b.bottom, x0: w.style.left, y0: w.style.top, r, sx: e.clientX, sy: e.clientY };
    w.classList.add('drag'); setPose(w.querySelector('img'), w.dataset.n, 'skacze');
    clearTimeout(G.sayT); chSay(w.dataset.n, w, 2400);
  }
  /* zwierzątko wyciągnięte prosto z klawisza: pojawia się nad klawiszem i leci za palcem */
  function chKeyDown(e) {
    if (!G || G.kind !== 'chairs' || G.busy || G.done) return;
    const key = e.target.closest('.wkey'); if (!key) return;
    e.stopPropagation(); e.preventDefault();
    const n = key.dataset.n; flashKey(n, 'down'); SqAudio.note(n, 0.6, 0, 0.25);
    if (!G.queue.includes(n)) { popText(geo().W / 2, geo().H * 0.5, ch(n).name + ' już siedzi!', 'meh'); return; }
    const r = stage.getBoundingClientRect(), C = G.C, el = document.createElement('div');
    el.className = 'ch-wait drag from-key'; el.dataset.n = n; el.innerHTML = img(n, 'skacze');
    el.style.setProperty('--qs', C.qs + 'px'); $('#chQ').appendChild(el);
    const dx = C.qs / 2, dy = -C.qs * 0.15;
    el.style.left = (e.clientX - r.left - dx) + 'px'; el.style.top = (e.clientY - r.top - dy) + 'px';
    G.drag = { n, el, dx, dy, r, key: true, sx: e.clientX, sy: e.clientY }; key.classList.add('lifting');
    clearTimeout(G.sayT); setTimeout(() => { if (G && G.drag && G.drag.el === el) chSay(n, el, 2400); }, 30);
  }
  function chDragMove(e) {
    const d = G && G.drag; if (!d) return;
    d.el.style.left = (e.clientX - d.r.left - d.dx) + 'px'; d.el.style.top = (e.clientY - d.r.top - d.dy) + 'px';
    const i = chChairAt(e.clientX - d.r.left, e.clientY - d.r.top);
    qa('#chC .kchair').forEach(c => c.classList.toggle('over', +c.dataset.i === i));
  }
  function chChairAt(x, y) {
    const C = G.C; let best = -1, bd = 1e9;
    for (let i = 0; i < C.N; i++) { if (G.seats[i]) continue; const a = C.at(i), cy = a.y + C.cw * 1.25, dx = Math.abs(x - a.x), dy = Math.abs(y - cy);
      if (dx < C.slot * 0.55 && dy < C.cw * 1.0 && dx + dy < bd) { bd = dx + dy; best = i; } }
    return best;
  }
  function chDragEnd(e) {
    const d = G && G.drag; if (!d) return;
    G.drag = null; qa('#chC .kchair').forEach(c => c.classList.remove('over'));
    let i = chChairAt(e.clientX - d.r.left, e.clientY - d.r.top);
    const tap = Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 10;
    if (i < 0 && tap && d.key) {                                          // stuknięcie w klawisz = wskakuje (lotem) na pierwsze wolne krzesełko
      i = G.seats.findIndex(x => !x);
      if (i >= 0) { const k = keyOf(d.n), c = $('#chC .kchair[data-i="' + i + '"]'); d.el.remove();
        if (k && c) { const kr = k.getBoundingClientRect(), cr = c.getBoundingClientRect(); G.busy = true;
          flyBetween(d.n, { x: kr.left + kr.width / 2, y: kr.top + kr.height * 0.4 }, { x: cr.left + cr.width / 2, y: cr.top + cr.height * 0.62 }, cr.width * 0.9,
            () => { G.busy = false; k.classList.remove('lifting'); G.flyFrom = { x: cr.left + cr.width / 2, y: cr.top + cr.height * 0.62, w: cr.width }; chSeat(d.n, i, null); G.flyFrom = null; }); return; } }
    }
    if (i < 0) {
      if (d.key) { const r = d.el.getBoundingClientRect(); d.el.remove(); keyOf(d.n) && keyOf(d.n).classList.remove('lifting'); flyToKey(d.n, { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }); return; }
      d.el.classList.remove('drag'); d.el.style.left = d.x0; d.el.style.top = d.y0; setPose(d.el.querySelector('img'), d.n, 'stoi'); return;
    }
    let fr = null; if (d.key) { const r = d.el.getBoundingClientRect(); fr = { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; d.el.remove(); keyOf(d.n) && keyOf(d.n).classList.remove('lifting'); }
    G.flyFrom = fr; chSeat(d.n, i, d.key ? null : d.el);
  }
  function chSeat(n, i, el) {
    const C = G.C, want = G.rounds[G.round][i];
    if (n !== want) {
      G.err++; SqAudio.oops();
      G.hints[i] = (G.hints[i] || 0) + 1;
      popText(C.at(i).x, C.at(i).y + C.cw * 0.5, 'Nie tutaj!', 'bad');
      if (el) { el.classList.remove('drag'); chairsQueue(); }
      if (G.flyFrom) { flyToKey(n, G.flyFrom); G.flyFrom = null; }
      const w = keyOf(n); if (w) { w.classList.remove('nope'); void w.offsetWidth; w.classList.add('nope'); }
      const c = $('#chC .kchair[data-i="' + i + '"]'); if (c) { c.classList.remove('no'); void c.offsetWidth; c.classList.add('no'); const hn = c.querySelector('.kc-hint'); if (hn && G.hints[i] >= 2) hn.hidden = false; }
      setTimeout(() => { if (G && G.kind === 'chairs' && G.queue.includes(n)) bubble(keyOf(n) || c, '<span class="ch-say">' + chip(n) + ' Nie tu! ' + clueText(n) + '</span>', 2800, { tag: 'chairs-say' }); }, 60);
      return;
    }
    G.seats[i] = n; G.seated++;
    G.queue = G.queue.filter(k => k !== n);
    SqAudio.note(n, 0.9, 0, 0.32);
    popText(C.at(i).x, C.at(i).y + C.cw * 0.4, rnd(['Hop!', 'Super!', 'Siedzi!']), 'good');
    const c = $('#chC .kchair[data-i="' + i + '"]');
    if (c) { const im = c.querySelector('img'); im.src = chairImg(n); const hn = c.querySelector('.kc-hint'); if (hn) hn.hidden = true; c.classList.remove('sit'); void c.offsetWidth; c.classList.add('sit'); }   // podmiana tylko tego krzesełka — bez mrugania
    if (el) el.remove();
    chairsQueue(); chairsScore();
    if (G.seats.every(Boolean)) chairsAllIn();
  }
  function chairsAllIn() {
    G.busy = true;
    const seq = G.rounds[G.round];
    seq.forEach((n, i) => setTimeout(() => {           // każde zwierzątko śpiewa swoją nutkę po kolei
      if (!G || G.kind !== 'chairs' || G.done) return;
      SqAudio.note(n, 0.8, 0, 0.32);
      const c = $('#chC .kchair[data-i="' + i + '"]'); if (c) { c.classList.remove('sit'); void c.offsetWidth; c.classList.add('sit'); }
    }, 400 + i * 300));
    setTimeout(() => {
      if (!G || G.kind !== 'chairs' || G.done) return;
      if (G.round === 0) chairsSwap(); else chairsLever();
    }, 700 + seq.length * 300);
  }
  /* nagle jedno po drugim: „A jednak chcę gdzie indziej!” — zeskakuje z krzesełka; potem układamy jeszcze raz (od końca) */
  const CHANGE = ['A jednak chcę gdzie indziej!', 'Oj, zmieniam zdanie!', 'Chcę usiąść inaczej!', 'Hop — przesiadam się!', 'Tu mi nie pasuje!'];
  /* zwierzątko leci łukiem z punktu (x,y na ekranie) na swój klawisz; klawisz podskakuje, gdy wyląduje */
  function flyBetween(n, from, to, size, done) {
    const el = document.createElement('div'); el.className = 'ch-fly'; el.innerHTML = img(n, 'skacze');
    el.style.cssText = 'left:' + (from.x - size / 2) + 'px;top:' + (from.y - size / 2) + 'px;width:' + size + 'px;height:' + size + 'px';
    document.body.appendChild(el);
    const dx = to.x - from.x, dy = to.y - from.y, up = -Math.max(70, Math.min(170, Math.abs(dx) * 0.35 + 70));
    const a = el.animate([{ transform: 'translate(0,0) scale(.8)' }, { transform: 'translate(' + dx * 0.45 + 'px,' + (dy * 0.45 + up) + 'px) scale(1.15) rotate(' + (dx > 0 ? 15 : -15) + 'deg)', offset: 0.5 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1)' }], { duration: 650, easing: 'cubic-bezier(.3,.1,.4,1)', fill: 'forwards' });
    a.onfinish = () => { el.remove(); if (done) done(); };
  }
  function flyToKey(n, from, done) {
    const k = keyOf(n); if (!k) { if (done) done(); return; }
    const r = k.getBoundingClientRect(), s0 = Math.min(110, Math.max(56, from.w || 80)), el = document.createElement('div');
    el.className = 'ch-fly'; el.innerHTML = img(n, 'skacze'); el.style.cssText = 'left:' + (from.x - s0 / 2) + 'px;top:' + (from.y - s0 / 2) + 'px;width:' + s0 + 'px;height:' + s0 + 'px';
    document.body.appendChild(el);
    const dx = r.left + r.width / 2 - from.x, dy = r.top + r.height * 0.45 - from.y, up = -Math.max(60, Math.min(160, Math.abs(dx) * 0.4 + 60)), sk = Math.max(0.45, (r.width * 0.9) / s0);
    const a = el.animate([                                        // przysiad → wybicie w górę → lot łukiem → lądowanie na klawiszu
      { transform: 'translate(0,0) scale(1,1)' },
      { transform: 'translate(0,6px) scale(1.12,.82)', offset: 0.1 },
      { transform: 'translate(' + dx * 0.05 + 'px,' + (up * 1.1) + 'px) scale(.95,1.12) rotate(' + (dx > 0 ? 8 : -8) + 'deg)', offset: 0.35 },
      { transform: 'translate(' + dx * 0.6 + 'px,' + (dy * 0.45 + up * 0.7) + 'px) scale(' + (0.5 + sk * 0.5) + ') rotate(' + (dx > 0 ? 200 : -200) + 'deg)', offset: 0.72 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sk + ') rotate(' + (dx > 0 ? 360 : -360) + 'deg)' }], { duration: 950 + Math.min(500, Math.hypot(dx, dy)), easing: 'ease-in-out', fill: 'forwards' });
    a.onfinish = () => { el.remove(); k.classList.remove('seated', 'land'); void k.offsetWidth; k.classList.add('land'); SqAudio.pop && SqAudio.pop(); if (done) done(); };
  }
  function chairsSwap() {
    // 1) każde po kolei mówi (dymek tuż nad głową, zostaje); 2) gdy wszyscy powiedzą — po kolei wyskakują i lecą na klawisze
    const C = G.C, idx = G.seats.map((n, i) => i), SAY = 750, HOP = 520, box = $('#chC');
    const lines = CHANGE.slice().sort(() => Math.random() - 0.5);
    idx.forEach((i, k) => setTimeout(() => {
      if (!G || G.done || G.kind !== 'chairs') return;
      const n = G.seats[i], a = C.at(i); if (!n) return;
      const t = document.createElement('div'); t.className = 'ch-talk'; t.dataset.i = i;
      t.style.left = a.x + 'px'; t.style.top = (a.y + C.cw * (k % 2 ? 0.62 : 0.3)) + 'px'; t.style.maxWidth = Math.max(120, C.slot * 1.15) + 'px';   // co drugi dymek wyżej — nie nachodzą na siebie
      t.innerHTML = '<i class="cl" style="background:' + ch(n).color + '">' + n + '</i>' + lines[k % lines.length];
      box.appendChild(t); SqAudio.note(n, 0.5, 0, 0.2);
      const c = $('#chC .kchair[data-i="' + i + '"]'); if (c) { c.classList.remove('sit'); void c.offsetWidth; c.classList.add('sit'); }
    }, 300 + k * SAY));
    // na koniec najwyższe zwierzątko mówi, jak siadamy teraz: od końca — od G (H) do C
    const seq = G.seats.slice(), last = seq[seq.length - 1], tA = 300 + idx.length * SAY + 400;
    setTimeout(() => {
      if (!G || G.done || G.kind !== 'chairs') return;
      qa('#chC .ch-talk').forEach(t => { t.classList.add('out'); setTimeout(() => t.remove(), 300); });
      const t = document.createElement('div'), a = C.at(seq.length - 1); t.className = 'ch-talk big'; t.dataset.i = 'all';
      t.style.left = Math.min(C.W - 150, Math.max(150, C.W / 2)) + 'px'; t.style.top = (a.y + C.cw * 0.3) + 'px';
      t.innerHTML = '<i class="cl" style="background:' + ch(last).color + '">' + last + '</i><span>Usiądźmy <b>od końca</b>: najpierw ' +
        '<i class="cl" style="background:' + ch(last).color + '">' + last + '</i>, a na końcu <i class="cl" style="background:' + ch(seq[0]).color + '">' + seq[0] + '</i>!</span>';
      $('#chC').appendChild(t); SqAudio.note(last, 0.7, 0, 0.25); SqAudio.note(seq[0], 0.7, 0.25, 0.25);
    }, tA);
    const t0 = tA + 2600;
    idx.forEach((i, k) => setTimeout(() => {
      if (!G || G.done || G.kind !== 'chairs') return;
      const c = $('#chC .kchair[data-i="' + i + '"]'), n = G.seats[i]; if (!c || !n) return;
      const tk = $('#chC .ch-talk[data-i="' + i + '"]'); if (tk) { tk.classList.add('out'); setTimeout(() => tk.remove(), 300); }
      c.querySelector('img').src = chairImg(null); c.classList.remove('sit'); void c.offsetWidth; c.classList.add('sit');
      const r = c.getBoundingClientRect(); G.queue.push(n); SqAudio.note(n, 0.6, 0, 0.22);   // puste krzesełko, zwierzątko wyskakuje i leci na swój klawisz
      flyToKey(n, { x: r.left + r.width / 2, y: r.top + r.height * 0.7, w: r.width * 1.1 });
    }, t0 + k * HOP));
    setTimeout(() => {
      if (!G || G.done) return;
      const b = $('#chC .ch-talk.big'); if (b) b.remove();
      G.round = 1; G.busy = false; chairsRound(false);
    }, t0 + idx.length * HOP + 1500);
  }
  /* dźwignia: cały czas w prawym dolnym rogu; działa dopiero, gdy wszyscy siedzą drugi raz. Obrazek ui/kolejka/dzwignia.webp
     (dwie klatki obok siebie: podniesiona | pociągnięta); dopóki go nie ma — stara wajcha obracana w CSS */
  const LEVER_W = 64;
  const LEVER_HTML = '<button class="ch-lever locked" id="chLever" aria-label="wajcha"><span class="lv-box"><img src="ui/wajcha.webp" alt=""></span></button>';
  function leverInit() {
    const lv = $('#chLever'); if (!lv) return;
    const t = new Image(); t.onload = () => { lv.classList.add('sheet'); }; t.src = 'ui/kolejka/dzwignia.webp';
    lv.onclick = () => {
      if (G.leverGo) return G.leverGo();
      bubble(lv, G.round === 0 ? 'Najpierw wszyscy muszą usiąść — dwa razy!' : 'Jeszcze nie wszyscy siedzą!', 1800, { tag: 'chairs-say' }); SqAudio.oops();
    };
  }
  /* gdy długo nikt nie rusza wajchy, jedno ze zwierzątek (za każdym razem inne) przypomina, że trzeba ją przekręcić */
  const LEVER_SAY = ['Halo! Trzeba <b>przekręcić wajchę</b>, żebyśmy pojechali!', 'Siedzimy i czekamy… Przekręć <b>wajchę</b>!', 'Ta wajcha na środku — <b>przekręć ją</b>, proszę!', 'Bez wajchy nie ruszymy! <b>Przekręć ją!</b>'];
  const LEVER_IDLE = 7000;
  function leverRemind() {
    const lv = $('#chLever'); if (!lv || !G || G.kind !== 'chairs' || G.done || !G.leverGo || lv.classList.contains('pulled')) return;
    G.leverT = setTimeout(leverRemind, LEVER_IDLE + 1500);
    if (G.paused || ovOpen || document.hidden) return;
    const free = G.seats.map((n, i) => i).filter(i => i !== G.leverWho), i = rnd(free.length ? free : [0]), n = G.seats[i], c = $('#chC .kchair[data-i="' + i + '"]');
    G.leverWho = i; G.leverSay = ((G.leverSay === undefined ? -1 : G.leverSay) + 1) % LEVER_SAY.length;
    if (!c) return;
    c.classList.remove('sit'); void c.offsetWidth; c.classList.add('sit');
    bubble(c, '<span class="ch-say">' + chip(n) + ' ' + LEVER_SAY[G.leverSay] + '</span>', 4200, { tag: 'chairs-say' });
    SqAudio.note(n, 0.45, 0, 0.2); if (!G.useMic) say('Trzeba przekręcić wajchę!', ch(n), { max: 24 });
    lv.classList.remove('call'); void lv.offsetWidth; lv.classList.add('call');
  }
  function chairsLever() {
    const lv = $('#chLever'); if (!lv) return;
    lv.classList.remove('locked'); lv.classList.add('ready');
    popText(G.C.W / 2, G.C.H * 0.42, 'Wszyscy siedzą! Przekręć wajchę!', 'good');
    const go = () => {
      if (lv.classList.contains('pulled')) return;
      clearTimeout(G.leverT); bubLayerClear();
      lv.classList.remove('ready', 'call'); lv.classList.add('pulled'); SqAudio.note('C', 0.4, 0, 0.3); SqAudio.note('G', 0.6, 0.12, 0.3);
      setTimeout(() => {
        qa('#chC .kchair').forEach((c, i) => { c.style.animationDelay = (i * 0.12) + 's'; c.classList.add('go'); });
        setTimeout(() => chairsFinish(), 1100 + G.notes.length * 80);
      }, 450);
    };
    G.leverGo = go;
    clearTimeout(G.leverT); G.leverT = setTimeout(leverRemind, LEVER_IDLE);
  }
  function chairsPress(n) {
    if (!G.notes.includes(n)) return;
    if (G.leverGo) { G.leverGo(); return; }                   // dowolny klawisz / dźwięk pociąga wajchę
    if (G.busy || !G.queue.includes(n)) return;
    const i = G.seats.findIndex(x => !x); if (i < 0) return;
    chSeat(n, i);
  }
  function chairsFinish() {
    if (!G || G.done) return;
    window.removeEventListener('pointermove', chDragMove); window.removeEventListener('pointerup', chDragEnd);
    const stars = G.err <= 1 ? 3 : G.err <= 3 ? 2 : 1, s = G.st;
    clearTimeout(G.sayT); clearTimeout(G.leverT); bubLayerClear(); $('#play').classList.remove('kbd-big'); qa('#kbd .wkey').forEach(k => k.classList.remove('seated'));
    if (s.ride) {                                            // od razu jazda kolejką w tym samym zadanku
      const stats = { stars, seated: G.seated, total: G.total, err: G.err };
      G.leverGo = null; G.wrong = 0;
      startLines(s); G.chairStats = stats; prog(0.5);
      return;
    }
    finishStation(stars, 'Wsiadło po kolei: <b>' + G.seated + '</b> z ' + G.total + ' · pomyłki: ' + G.err);
  }

  /* ───────── WIELKI FINAŁ: filmik ze spritów + wspólne śpiewanie ─────────
     Zwierzątka zbierają się przy zatorze, nie wiedzą, jak ruszyć głazy. Jedno nuci — kamyczki drżą (nikt nie zauważa).
     Wszyscy smutni… wspólne „UGH!” kruszy kamyczki. Śpiewają chaotycznie — nic. Rozumieją: tylko razem, w harmonii!
     Minigra: 6 linijek do zaśpiewania po kolei (klik w zwierzątko albo klawisz), zator kruszy się co linijkę,
     na końcu wybucha, tryska fontanna i woda zalewa koryto. Potem mapa pokazuje wodę płynącą w dół góry. */
  const FIN_LINES = [['C', 'D', 'E', 'F', 'G'], ['G', 'F', 'E', 'D', 'C'], ['C+E', 'D+F', 'E+G'], ['F+A', 'G+H', 'E+G', 'C+E'], ['C', 'E', 'G', 'C+E'], ['E', 'G', 'C+E+G']];
  const FIN_POSE = { spiewa: 'skacze', smutny: 'ups', zdziwiony: 'skacze', stoi: 'stoi', skacze: 'skacze', ups: 'ups' };
  // poza z własnego obrazka (zwierzatka/X-spiewa.webp itd.), a gdy go nie ma — najbliższa istniejąca
  const finPose = (im, k, pose) => { if (!im) return; const alt = poseImg(k, FIN_POSE[pose] || 'stoi');
    if (FIN_POSE[pose] === pose || pose === 'stoi') { im.src = alt; return; }
    im.onerror = () => { im.onerror = null; im.src = alt; }; im.src = 'zwierzatka/' + k + '-' + pose + '.webp' + SQ_IMGV; };
  function startFinale(s) {
    const notes = G.notes.slice();
    stage.innerHTML = '<div class="mg-scene fin-scene" id="finS"><div class="fin-cam" id="finCam"><div class="fin-bg"></div>' +
      '<div class="fin-wet" id="finWet"></div><div class="fin-flowers" id="finFl"></div><div class="fin-foam" id="finFoam"></div>' +
      '<div class="fin-jam" id="finJam"><img src="gora/spr/zator-glazy.webp?v=3" alt=""><canvas id="finCr" width="380" height="245"></canvas></div>' +
      '<div class="fin-fount" id="finFount"><i></i><i></i><i></i></div>' +
      '<div class="fin-anis" id="finA">' + notes.map((n, i) => '<div class="fin-ani" data-n="' + n + '" style="--x:' + (16 + i * (68 / Math.max(1, notes.length - 1))) + '%;--d:' + (i * 0.18) + 's;--off:' + (i < notes.length / 2 ? '-70vw' : '70vw') + '"><img src="' + poseImg(n, 'stoi') + '" alt=""><b style="background:' + ch(n).color + '">' + n + '</b></div>').join('') + '</div>' +
      '<div class="fin-fx" id="finFx"></div></div>' +
      '<div class="fin-seq" id="finSeq" hidden></div><div class="fin-cap" id="finCap"></div><div class="fin-big" id="finBig"></div>' +
      '<button class="fin-skip" id="finSkip">Pomiń ▶▶</button><div class="mg-score" id="finScore" hidden></div></div>';
    Object.assign(G, { kind: 'finale', notes, line: 0, tok: 0, got: new Set(), err: 0, crack: 0, playing: false, skip: false });
    { const t = new Image(); t.onload = () => { const b = $('#finS .fin-bg'); if (b) { b.style.backgroundImage = 'url(' + t.src + ')'; $('#finS').classList.add('has-bg'); } }; t.src = 'ui/final/tlo-szczyt.webp'; }
    { const t = new Image(); t.onload = () => { const S = $('#finS'); if (S) S.classList.add('has-fount'); }; t.src = 'ui/final/fontanna.webp'; }
    finWaterInit();
    [1, 2, 3].forEach(i => { const t = new Image(); t.src = 'ui/final/zator-' + i + '.webp'; });   // wczytane z góry — podmiana bez mrugnięcia
    qa('#finA .fin-ani').forEach(a => a.addEventListener('pointerdown', e => { e.preventDefault(); if (G.playing || G.waitKey) finalePress(a.dataset.n, 'tap'); }));
    $('#finSkip').onclick = () => { G.skip = true; $('#finSkip').hidden = true; qa('#bubbles .bub[data-for="fin"]').forEach(b => b.remove()); };
    loop(() => {});
    finStory();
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
  // etapy kruszenia zatora (obrazki): 0 cały, 1 jedna rysa, 2 kilka rys, 3 dużo rys i pęknięte głazy, 4 wybuch z wodą; potem dwie połówki
  const FIN_STAGE = ['gora/spr/zator-glazy.webp?v=3', 'lab-c86f15a9fc12f45d/zator/etap-1.webp', 'lab-c86f15a9fc12f45d/zator/etap-2.webp', 'lab-c86f15a9fc12f45d/zator/etap-3.webp', 'lab-c86f15a9fc12f45d/zator/etap-4.webp'];
  const FIN_HALF = ['lab-c86f15a9fc12f45d/zator/polowa-l.webp', 'lab-c86f15a9fc12f45d/zator/polowa-r.webp'];
  FIN_STAGE.concat(FIN_HALF).forEach(src => { const im = new Image(); im.src = src; });   // wczytane z góry, żeby podmiana była natychmiastowa
  function finStage(k) { const im = $('#finJam img'); if (!im) return; const src = FIN_STAGE[Math.max(0, Math.min(4, k))]; if (!im.src.endsWith(src)) im.src = src; }
  function finCracks(level) {                                // rysy na zatorze: obrazek etapu wg liczby rys (1 → etap 1 … 6–7 → etap 3)
    finStage(level <= 2 ? 1 : level <= 4 ? 2 : 3); const cv = $('#finCr'); if (cv) cv.style.opacity = 0; return;
    const c = $('#finCr'); if (!c) return; const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height);
    let r = 11; const rn = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < level * 3; i++) {
      let px = 80 + rn() * 220, py = 60 + rn() * 130; x.beginPath(); x.moveTo(px, py);
      for (let k = 0; k < 5; k++) { px += (rn() - 0.5) * 50; py += (rn() - 0.4) * 34; x.lineTo(px, py); }
      x.shadowColor = '#ffd36b'; x.shadowBlur = 10 + level * 2; x.strokeStyle = 'rgba(255,232,150,' + (0.55 + level * 0.07) + ')'; x.lineWidth = 2 + level * 0.6; x.stroke();
    }
  }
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
    const cr = $('#finCr'); if (cr) cr.style.opacity = 0;
    im.style.visibility = 'hidden';                          // prawdziwe połówki rozbitego zatora (każda na pełnym kadrze, pasują do siebie)
    j.insertAdjacentHTML('beforeend', '<img class="fin-half real l" src="' + FIN_HALF[0] + '" alt=""><img class="fin-half real r" src="' + FIN_HALF[1] + '" alt="">');
    const f = $('#finFount'); if (f) { f.classList.add('in-jam'); j.insertBefore(f, j.firstChild); }   // fontanna wyrasta spomiędzy głazów (za nimi)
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
    finCap('Szczyt góry. Przed nami wielki zator z głazów…'); S.classList.add('gather');
    N.forEach((n, i) => setTimeout(() => finSing(n, 'skacze', 900), 200 + i * 180));
    await fWait(3400);
    // 1b. góra jęczy: kamienie przesuwają się pod naporem wody — dźwięki się kłócą (dysonans)
    const grind = () => { const j = $('#finJam'); if (j) { j.classList.remove('grind'); void j.offsetWidth; j.classList.add('grind'); } FSX.groan(); finSmoke(3); };
    finCap('<i>Nagle… góra zajęczała.</i>'); grind(); allPose('zdziwiony'); await fWait(2600); finCap('');
    await T('G', 'To kamienie! Przesuwają się… pod nimi jest woda i chce się wydostać!'); grind();
    await T('E', 'Słyszycie? Te dźwięki się kłócą — aż zgrzyta w uszach!');
    finCap('<i>Woda naciska, głazy zgrzytają — a każdy zgrzyt to dysonans.</i>'); grind(); await fWait(2800); allPose('stoi'); finCap('');
    // 2. jak ruszyć głazy?
    finZoom('C', 1.9); await fWait(900); finPose(finAni('C').querySelector('img'), 'C', 'zdziwiony');
    await T('C', 'Ojej… Jak my ruszymy te głazy? Są ogromne!');
    finZoom(null); await fWait(600); finSing('D', 'ups', 1600);
    await T('D', 'Pchamy? Ciągniemy? Nic nie drgnie!');
    // 3. smutek
    allPose('smutny');
    await T('E', 'Nie uratujemy krainy…');
    await T('G', 'Bez wody kwiatki całkiem zwiędną…');
    // 4. długie, wspólne westchnienie — i w trakcie nagle pęka stosik
    finCap('Wtedy wszyscy naraz ciężko westchnęli…'); await fWait(1100);
    const big = $('#finBig'); if (big) { big.textContent = 'Eeeech…'; big.classList.remove('on'); void big.offsetWidth; big.classList.add('on', 'long'); }
    N.forEach((n, i) => { SqAudio.note(n, 3.2, i * 0.04, 0.09); finSing(n, 'smutny', 3200); });
    await fWait(1900);
    if (G && !G.done) { G.crack = 1; finCracks(1); finBurst(12, false); finShake(1.6); FSX.groan(); finSmoke(5); if (big) { big.classList.remove('on', 'long'); void big.offsetWidth; big.textContent = 'TRZASK!'; big.classList.add('on'); } }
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
    finCap('Klikaj zwierzątka w kolejności z góry albo naciskaj klawisze. 6 linijek!');
    await fWait(2800); finCap(''); finPlay();
  }
  function finTok() { return FIN_LINES[G.line][G.tok].split('+'); }
  function finSeqDraw() {
    const q = $('#finSeq'); if (!q) return;
    if (G.line >= FIN_LINES.length) { q.hidden = true; prog(1); return; }
    q.hidden = false;
    // linijka wygląda jak pasek w zwykłych utworkach: duże zwierzątka z literkami, bieżąca nuta świeci, akordy w żółtej ramce
    const toks = FIN_LINES[G.line], u = Math.round(Math.max(44, Math.min(82, stage.clientWidth * 0.86 / (toks.length * 1.45), stage.clientHeight * 0.16))), so = 'CDEFGAH';
    q.classList.add('as-strip');
    q.innerHTML = '<div class="strip fin-strip" style="--u:' + u + 'px"><span class="lnote">Linijka ' + (G.line + 1) + ' z 6</span><div class="phrase">' + toks.map((t, i) => {
      const ns = t.split('+').sort((a, b) => so.indexOf(a) - so.indexOf(b));
      return '<div class="tok' + (ns.length > 1 ? ' chord' : '') + (i < G.tok ? ' done' : i === G.tok ? ' now' : '') + '" style="--i:' + i + '"><div class="fing"></div><div class="pics">' +
        ns.map(n => '<div class="pic' + (i === G.tok && G.got.has(n) ? ' got' : '') + '" data-n="' + n + '"><img src="' + ch(n).img + '" alt="' + n + '"><span class="nl" style="background:' + ch(n).color + '">' + n + '</span></div>').join('') +
        '</div><div class="syl"></div></div>'; }).join('') + '</div></div>';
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
        G.line++; G.tok = 0; G.crack = 1 + G.line; finCracks(G.crack); finBurst(8 + G.line * 5, G.line > 3); finShake(0.6 + G.line * 0.25);
        { const stg = [0, 0, 1, 1, 2, 2, 3][G.line], im = $('#finJam img');      // własne obrazki coraz bardziej rozkruszonego zatora (ui/final/zator-1…3.webp)
          if (stg && im) { const t = new Image(); t.onload = () => { if (im.isConnected) { im.src = t.src; const cr = $('#finCr'); if (cr) cr.style.opacity = 0.35; } }; t.src = 'ui/final/zator-' + stg + '.webp'; } }
        popText(geo().W / 2, geo().H * 0.3, G.line < 6 ? 'Linijka ' + G.line + ' z 6!' : 'Teraz!', 'good');
        if (G.line >= 6) { G.playing = false; finSeqDraw(); $('#finSeq').hidden = true; finBoom(); return; }
      }
    }
    finSeqDraw();
  }
  function finBoom() { finBoom2().catch(() => {}); }
  /* ── woda wraca: wersja tła Z WODĄ odsłania się od źródła wzdłuż koryta (maska), na czole wody piana,
     a suche kwiatki przy brzegach zakwitają, gdy dopłynie do nich woda. Bez obrazków ten efekt się pomija. ── */
  // koryto na obrazku tla-szczyt (756×1344): od źródła (prawy górny koniec) w dół w lewo
  const FIN_STREAM = [[610, 805], [540, 830], [470, 855], [400, 880], [330, 905], [275, 945], [215, 1000], [150, 1040], [80, 1070], [0, 1100]];
  // ok. 24 kwiatki po obu stronach koryta, w różnej odległości od wody i w różnych rozmiarach (stałe — bez losowania przy każdym starcie)
  const FIN_FLOWERS = Array.from({ length: 34 }, (_, i) => [0.02 + i * 0.0295, i % 2 ? -1 : 1, 62 + ((i * 37) % 5) * 22, 0.75 + ((i * 53) % 4) * 0.14]);
  function finGeo() {
    const el = $('#finWet'); if (!el) return null;
    const W = el.clientWidth, H = el.clientHeight, sc = Math.max(W / 756, H / 1344);
    return { sc, ox: (W - 756 * sc) / 2, oy: (H - 1344 * sc) * 0.7 };
  }
  const finSum = (() => { const cum = [0]; for (let i = 1; i < FIN_STREAM.length; i++) cum.push(cum[i - 1] + Math.hypot(FIN_STREAM[i][0] - FIN_STREAM[i - 1][0], FIN_STREAM[i][1] - FIN_STREAM[i - 1][1])); return cum; })();
  function finAt(sl) {                                           // punkt i kierunek koryta po długości sl (px obrazka)
    const c = finSum, L = c[c.length - 1]; sl = Math.max(0, Math.min(L, sl)); let i = 1; while (i < c.length - 1 && c[i] < sl) i++;
    const a = FIN_STREAM[i - 1], b = FIN_STREAM[i], f = (sl - c[i - 1]) / ((c[i] - c[i - 1]) || 1);
    return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  }
  function finWaterInit() {
    const wet = new Image(); wet.onload = () => { const e = $('#finWet'); if (e) { e.style.backgroundImage = 'url(' + wet.src + ')'; $('#finS').classList.add('has-wet'); } };
    wet.src = 'ui/final/tlo-szczyt-woda.webp';
    G.foams = [];                                                  // 4 klatki piany — na czole wody zmieniają się jak animacja
    [1, 2, 3, 4].forEach(i => { const f = new Image(); f.onload = () => { if (G && G.foams) G.foams[i - 1] = f.src; }; f.src = 'ui/final/piana-' + i + '.webp'; });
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
    const g = finGeo(); if (!g) return; const L = finSum[finSum.length - 1];
    const jm = $('#finJam'), wt = $('#finWet'); let J = null;
    if (jm && wt) { const r = jm.getBoundingClientRect(), R = wt.getBoundingClientRect(), mx = r.width * 0.25;   // strefa głazów (z zapasem, bo połówki się rozsuwają)
      J = { l: r.left - R.left - mx, r: r.right - R.left + mx, t: r.top - R.top - r.height * 0.1, b: r.bottom - R.top + r.height * 0.15 }; }
    qa('#finFl .fin-fl').forEach(d => { const p = finAt(+d.dataset.u * L), side = +d.dataset.side, nx = -Math.sin(p.ang) * side, ny = Math.cos(p.ang) * side, off = +d.dataset.off || 78;
      const x = g.ox + (p.x + nx * off) * g.sc, y = g.oy + (p.y + ny * off) * g.sc, w = 70 * (+d.dataset.sz || 1) * g.sc;
      d.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + w + 'px';
      // nie na tle głazów zatoru (ani przed, ani po rozbiciu) — tylko po bokach
      d.hidden = !!(J && x + w * 0.5 > J.l && x - w * 0.5 < J.r && y > J.t && y - w < J.b); });
  }
  // gdzie na korycie (długość sl w px obrazka) stoi wytrysk — od tego miejsca woda rozlewa się w górę i w dół koryta
  function finS0() {
    const g = finGeo(), f = $('#finFount') || $('#finJam'), wet = $('#finWet'); if (!g || !f || !wet) return finSum[finSum.length - 1] * 0.4;
    const r = f.getBoundingClientRect(), R = wet.getBoundingClientRect();
    const ix = (r.left + r.width / 2 - R.left - g.ox) / g.sc, iy = (r.bottom - R.top - g.oy) / g.sc;   // podstawa wytrysku
    const L = finSum[finSum.length - 1]; let best = 0, bd = 1e9;
    for (let d = 0; d <= L; d += 4) { const p = finAt(d), q = Math.hypot(p.x - ix, (p.y - iy) * 1.4); if (q < bd) { bd = q; best = d; } }
    return best;
  }
  function finFlow(ms) {                                           // mokry obrazek wyłania się od wytrysku w górę i w dół koryta, czoło wody przykrywa piana
    const S = $('#finS'), wet = $('#finWet'); if (!S || !wet) return;
    finPlaceFlowers(); S.classList.add('flowing');
    const L = finSum[finSum.length - 1], t0 = performance.now(), fm = $('#finFoam'), s0 = finS0();
    const fs = (G.foams || []).filter(Boolean), fronts = [];
    if (fs.length && fm) {
      fm.innerHTML = [0, 1].map(() => '<div class="fin-foam-in">' + fs.map((src, i) => '<img src="' + src + '" alt="" style="opacity:' + (i ? 0 : 1) + '">').join('') + '</div>').join('');
      [...fm.children].forEach((el, k) => fronts.push({ el, frames: [...el.children], k }));
    }
    const FADE = 70;                                               // miękkie czoło wody (px obrazka) — pod pianą
    const step = () => {
      if (!G || G.done || G.kind !== 'finale') return;
      const g = finGeo(); if (!g) return;
      const now = performance.now(), u = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - u, 2);
      const lo = s0 * (1 - e), hi = s0 + (L - s0) * e;              // odcinek koryta, który już ma wodę
      const masks = [];
      for (let d = lo; d <= hi + 0.1; d += 16) {
        const p = finAt(d), r = (50 + 10 * Math.sin(d / 37)) * g.sc;
        const a = Math.min(1, lo <= 0.5 ? 1 : (d - lo) / FADE + 0.15, hi >= L - 0.5 ? 1 : (hi - d) / FADE + 0.15);
        masks.push('radial-gradient(circle at ' + (g.ox + p.x * g.sc).toFixed(1) + 'px ' + (g.oy + p.y * g.sc).toFixed(1) + 'px, rgba(0,0,0,' + a.toFixed(2) + ') ' + (r * 0.6).toFixed(1) + 'px, transparent ' + r.toFixed(1) + 'px)');
      }
      const m = masks.length ? masks.join(',') : 'linear-gradient(transparent,transparent)';
      wet.style.webkitMaskImage = m; wet.style.maskImage = m;
      const fr = Math.floor(now / 130);
      fronts.forEach(F => {                                         // dwie fale piany: jedna płynie w górę koryta, druga w dół
        const at = F.k ? hi : lo, done = F.k ? hi >= L - 1 : lo <= 1, p = finAt(at + (F.k ? -FADE * 0.35 : FADE * 0.35)), w = 118 * g.sc;   // fala tak szeroka jak koryto
        const ang = p.ang * 180 / Math.PI + 90;                     // w poprzek koryta
        F.el.style.cssText = 'left:' + (g.ox + p.x * g.sc) + 'px;top:' + (g.oy + p.y * g.sc) + 'px;width:' + w + 'px;height:' + (w * 0.32) + 'px;transform:translate(-50%,-50%) rotate(' + ang + 'deg)' + (F.k ? ' scaleY(-1)' : '') + ';opacity:' + (done || u >= 1 ? 0 : Math.min(1, e * 6));
        F.frames.forEach((im, i) => { im.style.opacity = i === (fr + F.k * 2) % F.frames.length ? 1 : 0; });
      });
      qa('#finFl .fin-fl:not(.bloom)').forEach((d, i) => { const sl = +d.dataset.u * L; if (sl >= lo - 20 && sl <= hi + 20) { d.classList.add('bloom'); FSX.bloom(i); } });
      if (u < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  /* ── dźwięki wybuchu i wody (Web Audio): dudnienie, huk z trzaskiem, staczające się głazy, syk gejzeru, szum strumienia, krople ── */
  const FSX = (() => {
    let nb = null;
    const ctx = () => { if (SqAudio.enabled === false || (typeof ST !== 'undefined' && ST.set && ST.set.sound === false)) return null; const c = SqAudio.ac && SqAudio.ac(); return c && c.state !== 'closed' ? c : null; };
    const noise = c => { if (nb && nb.sampleRate === c.sampleRate) return nb; nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return nb; };
    const out = (c, vol) => { const g = c.createGain(); g.gain.value = vol; g.connect(c.destination); return g; };
    function burst(c, t, dur, type, f0, f1, q, vol, att = 0.005) {   // przefiltrowany szum o zadanej obwiedni
      const s = c.createBufferSource(); s.buffer = noise(c); s.loop = true;
      const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = q;
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(c.destination); s.start(t, Math.random()); s.stop(t + dur + 0.05);
    }
    function tone(c, t, dur, type, f0, f1, vol) {
      const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
    }
    return {
      rumble() { const c = ctx(); if (!c) return; const t = c.currentTime;                 // narastające dudnienie przed wybuchem
        burst(c, t, 0.9, 'lowpass', 90, 180, 0.7, 0.5, 0.7); tone(c, t, 0.9, 'sine', 48, 58, 0.25); },
      boom() { const c = ctx(); if (!c) return; const t = c.currentTime;                   // huk + trzask pękającej skały
        burst(c, t, 0.08, 'highpass', 1800, 0, 0.7, 0.55); burst(c, t + 0.02, 1.4, 'lowpass', 420, 70, 0.8, 0.9);
        tone(c, t, 1.1, 'sine', 95, 38, 0.6); tone(c, t + 0.03, 0.5, 'triangle', 160, 60, 0.18);
        for (let i = 0; i < 9; i++) { const d = 0.25 + Math.random() * 1.1, f = 260 + Math.random() * 700;   // staczające się głazy i kamyki
          burst(c, t + d, 0.09 + Math.random() * 0.12, 'bandpass', f, f * 0.7, 3, 0.18 + Math.random() * 0.18); } },
      gush(dur) { const c = ctx(); if (!c) return; const t = c.currentTime;               // gejzer: syk wody narasta, trwa i cichnie
        const s = c.createBufferSource(); s.buffer = noise(c); s.loop = true;
        const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.7; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(1900, t + 0.5);
        const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5.5; lg.gain.value = 260; lfo.connect(lg); lg.connect(f.frequency);
        const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.32, t + 0.35); g.gain.setValueAtTime(0.32, t + dur * 0.55); g.gain.linearRampToValueAtTime(0.14, t + dur);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 1.2);
        s.connect(f); f.connect(g); g.connect(c.destination); lfo.start(t); s.start(t); s.stop(t + dur + 1.3); lfo.stop(t + dur + 1.3);
        for (let i = 0; i < 4; i++) burst(c, t + 0.05 + i * 0.07, 0.35, 'highpass', 2500, 0, 0.6, 0.12); },   // pierwsze chlapnięcia
      stream(dur) { const c = ctx(); if (!c) return; const t = c.currentTime;               // szum strumienia + krople
        burst(c, t, dur + 1, 'lowpass', 1300, 700, 0.5, 0.16, 0.6);
        for (let i = 0; i < 14; i++) { const d = Math.random() * dur, f = 700 + Math.random() * 900; tone(c, t + d, 0.12, 'sine', f, f * 0.45, 0.07 + Math.random() * 0.05); } },
      groan() { const c = ctx(); if (!c) return; const t = c.currentTime;           // jęk góry: dwie pary dźwięków o pół tonu (dysonans) + zgrzyt kamieni
        const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 650; const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2, t + 0.5); g.gain.setValueAtTime(0.2, t + 1.7); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8); lp.connect(g); g.connect(c.destination);
        [[146.8, 0], [155.6, 0.12], [220, 0.55], [233.1, 0.7]].forEach(([f, d]) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t + d); o.frequency.linearRampToValueAtTime(f * 0.985, t + 2.6);
          const og = c.createGain(); og.gain.value = 0.22; o.connect(og); og.connect(lp); o.start(t + d); o.stop(t + 2.9); });
        burst(c, t + 0.2, 2.2, 'bandpass', 320, 210, 4, 0.12, 0.6);                    // zgrzyt przesuwanych głazów
        for (let i = 0; i < 5; i++) burst(c, t + 0.3 + i * 0.42 + Math.random() * 0.1, 0.12, 'bandpass', 500 + Math.random() * 400, 0, 3, 0.1); },   // trzaski
      bloom(i) { const c = ctx(); if (!c) return; const t = c.currentTime + Math.random() * 0.05;   // zakwitnięcie: delikatne „plim” w skali C-dur
        const f = [523.3, 587.3, 659.3, 784, 880, 1046.5][i % 6]; tone(c, t, 0.35, 'sine', f, f, 0.05); tone(c, t, 0.25, 'sine', f * 2, f * 2, 0.02); },
    };
  })();
  async function finBoom2() {                                   // wybuch, fontanna, woda zalewa koryto
    finCap(''); const S = $('#finS');
    FSX.rumble(); finStage(4); finShake(1.5); await fWait(650); G.notes.forEach((n, i) => SqAudio.note(n, 0.9, i * 0.05, 0.3));   // etap 4: woda i światło tryskają ze szczeliny, potem rozpad
    S.classList.add('flash'); finShake(3); finBurst(16, true); finSmoke(11); finSplit(); FSX.boom();
    { const j = $('#finJam'); if (j) { const d = document.createElement('i'); d.className = 'fin-boomsmoke'; j.appendChild(d); setTimeout(() => d.remove(), 2400); } }   // kłąb dymu z wybuchu (4 klatki)
    await fWait(700);
    S.classList.add('fountain'); allPose('skacze'); FSX.gush(3.6); finFlow(3400); setTimeout(() => FSX.stream(3.4), 400);
    finCap('Źródło znów tryska! Woda wypełnia koryto…');
    G.notes.forEach((n, i) => setTimeout(() => finSing(n, 'skacze', 900), 300 + i * 150));
    await fWait(3600);
    // radość na koniec: zwierzątka skaczą falą, wołają z radości i śpiewają razem — dopiero potem wynik
    const N = G.notes, wave = (pose, ms) => N.forEach((n, i) => setTimeout(() => { if (G && !G.done) finSing(n, pose, ms); }, i * 110));
    finCap('Hurra! Kraina znów ożyła!'); SqAudio.fanfare(); wave('skacze', 800); await fWait(1100);
    wave('skacze', 800); await fWait(600);
    finSay('D', 'Hura! Woda wróciła!', 2000); await fWait(300);
    finSay('G', 'Patrzcie, kwiatki znów kwitną!', 2200); wave('skacze', 700); await fWait(300);
    finSay('E', 'Udało się — bo śpiewaliśmy razem!', 2400); await fWait(300);
    finCap('');
    N.forEach((n, i) => { SqAudio.note(n, 0.5, i * 0.16, 0.22); setTimeout(() => { if (G && !G.done) finSing(n, 'spiewa', 900); }, i * 160); });   // wspólna gama na radość
    await fWait(N.length * 160 + 900);
    wave('skacze', 900); SqAudio.note('C', 1.2, 0, 0.26); SqAudio.note('E', 1.2, 0, 0.22); SqAudio.note('G', 1.2, 0, 0.22);
    await fWait(2000); allPose('stoi');
    // na koniec: wszyscy biegną w głąb, do stawu — a następne zadanie to skakanie do wody
    finSay('E', 'A teraz… wszyscy do stawu! Kto pierwszy wskoczy?', 2400); await fWait(400);
    finCap('Zwierzątka biegną do stawu…');
    N.forEach((n, i) => setTimeout(() => { const a = finAni(n); if (!a || !G || G.done) return; finSing(n, 'skacze', 2600); a.classList.add('walk-off'); }, 300 + i * 170));
    await fWait(3400);
    const e = G.err, stars = e <= 2 ? 3 : e <= 6 ? 2 : 1;
    finishStation(stars, 'Wspólne śpiewanie: <b>6</b> z 6 linijek · pomyłki: ' + e + '<br><small>Zator rozbity! Zobacz, jak woda spływa po całej górze.</small>');
  }
  return api;
})();
