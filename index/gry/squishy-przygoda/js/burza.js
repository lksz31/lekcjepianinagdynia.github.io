/* ══ Squishy Przygoda — zadanie „Rozgniewana chmurka” ══
   Stoi na mapie za zadankiem 6 (dane.js: { game: 'burza' }): burzowa chmurka zagradza drogę, zwierzątka z nią rozmawiają
   i łapią krople-nutki, aż się rozpogodzi. Rejestruje się w minigry.js przez MG.add. */
'use strict';
(() => {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const alive = g => G === g && !g.done;
  const later = (g, ms, f) => setTimeout(() => { if (alive(g)) f(); }, ms);
  const score = html => { const e = $('#bzPts'); if (e) e.innerHTML = html; };
  const prog = p => { $('#progBar').style.width = Math.min(100, p * 100) + '%'; };
  const starsOf = p => p >= 0.9 ? 3 : p >= 0.7 ? 2 : p >= 0.4 ? 1 : 0;
  const finish = (p, stats) => { G.pct = p; finishStation(starsOf(p), stats); };
  const animal = (k, pose) => '<img src="' + poseImg(k, pose || 'stoi') + '" alt="' + k + '" draggable="false">';
  const color = k => (ch(k) || {}).color || '#64748b';
  function scene(cls, html) { stage.innerHTML = '<div class="mg-scene ' + cls + '">' + html + '<div class="mg-score" id="bzPts"></div></div>'; return stage.firstChild; }
  // nuty grane przez samą grę: słychać je także przy mikrofonie, a mikrofon w tym czasie „nie słucha”
  function sing(n, dur = 0.8, when = 0, vol = 0.42) {
    const q = SqAudio.quiet; SqAudio.quiet = false; SqAudio.note(n, dur, when, vol); SqAudio.quiet = q;
    if (G) G.deaf = Math.max(G.deaf || 0, performance.now() + (when + Math.min(dur, 0.9)) * 1000 + 250);
  }
  const deaf = src => src === 'mic' && G.deaf && performance.now() < G.deaf;
  /* gdy przez 7 s nikt nic nie zagra, podświetla się klawisz najniższej kropli */
  setInterval(() => {
    const g = G; if (!g || g.kind !== 'burza' || g.done || g.paused || ovOpen) return;
    const now = performance.now(), d = g.intro ? null : g.drops.filter(d => !d.out).sort((a, b) => b.u - a.u)[0];
    if (!d) { g.lastAct = now; return; }
    if (now - (g.lastAct || (g.lastAct = now)) > 7000) { hintKey(d.n); g.lastAct = now; }
  }, 400);

  /* ═════════ ROZGNIEWANA CHMURKA (zadanie przy chmurce na ścieżce) ═════════
     Burzowa chmurka zrzuca krople z nutkami. Zagraj nutę kropli, zanim spadnie — kropla zamienia się w iskierkę,
     a chmurka z każdą złapaną kroplą się uspokaja (jaśnieje, mniej się trzęsie). Na końcu rozpogadza się i wychodzi tęcza.
     Poziom 1: krople z literką i kolorem · 2: tylko kolor · 3: zwykła kropla, chmurka „mruczy” jej dźwięk. */
  MG.add('burza', 'burza', {
    start(s) {
      scene('burza-scene', '<div class="bz-view" id="bzV"><i class="bz-bg"></i><i class="bz-bg po" id="bzD"></i><i class="bz-bg blysk" id="bzB"></i></div><canvas class="bz-pour" id="bzP"></canvas><div class="bz-cloud" id="bzC"><i class="angry"></i><i class="happy"></i></div><div class="bz-flash" id="bzF"></div>' +
        '<div class="bz-row" id="bzW">' + G.notes.map(n => '<div class="bz-ani" data-n="' + n + '">' + animal(n, 'smutny') + '</div>').join('') + '</div><div class="bz-rain" id="bzR"></div><div class="bz-msg" id="bzM"></div>');
      Object.assign(G, { kind: 'burza', total: s.ch === 0 ? 40 : 60,   /* pierwszy rozdział: krótsza ulewa */ n: 0, caught: 0, lost: 0, wrong: 0, drops: [], wait: 1.2, calm: 0, burst: null, intro: true });
      stage.firstChild.insertAdjacentHTML('beforeend', '<button class="fin-skip bz-skip" id="bzSkip">Pomiń ▶▶</button>');
      bzFit(G); bzMood(); bzScore(); MG.tools.loop(bzStep); bzIntro(G);
    },
    press(n, src) {
      G.lastAct = performance.now(); if (G.intro) return;     // w czasie scenki nic nie spada
      const g = G, live = g.drops.filter(d => !d.out && d.n === n).sort((a, b) => b.u - a.u);
      if (!live.length) { if (!deaf(src)) { g.wrong++; SqAudio.oops(); bzThunder(0.5); } return; }
      const d = live[0]; d.out = true; g.caught++; g.calm = g.caught / g.total;
      d.el.classList.add('catch'); setTimeout(() => d.el.remove(), 700); SqAudio.sparkle();
      const a = document.querySelector('.bz-ani[data-n="' + n + '"]'); if (a) { a.innerHTML = animal(n, 'skacze'); a.classList.remove('hop'); void a.offsetWidth; a.classList.add('hop'); }
      bzMood(); bzScore();
    },
  });
  /* sceneria: szerokie tło 3D (2,6 : 1) przycięte do planszy tak, by zawsze było widać chmurę, drogę i zwierzątka.
     tlo-burza = ulewa (chłodne światło), tlo-burza-blysk = to samo w świetle pioruna, tlo-burza-po = złote słońce po burzy. Położenia podane są w ułamkach tła. */
  const BZ_SPOTS = {
    3: [[0.372, 0.912], [0.417, 0.957], [0.487, 0.921]],
    5: [[0.356, 0.946], [0.391, 0.872], [0.437, 0.921], [0.507, 0.968], [0.548, 0.893]],
    7: [[0.355, 0.944], [0.385, 0.866], [0.423, 0.922], [0.468, 0.858], [0.509, 0.968], [0.552, 0.892], [0.589, 0.945]],
  };
  const BZ_SIZE = { C: 1, D: 1.03, E: 1.05, F: 0.88, G: 1.02, A: 1.06, H: 0.95 };
  function bzFit(g) {
    const W = stage.clientWidth, H = stage.clientHeight, vw = Math.max(W, 2.6 * H), vh = vw / 2.6;
    const vx = Math.max(W - vw, Math.min(0, W / 2 - 0.49 * vw)), vy = (H - vh) * 0.55, low = H < 260;
    g.view = { W, H, vw, vh, vx, vy };
    const px = (e, o) => { if (e) for (const k in o) e.style[k] = o[k].toFixed(1) + 'px'; };
    px($('#bzV'), { left: vx, top: vy, width: vw, height: vh });
    const cw = Math.min(0.185 * vw, 0.72 * H, 0.52 * W); px($('#bzC'), { left: vx + 0.506 * vw, top: 0.02 * H, width: cw });
    // swobodna grupka: każde zwierzątko ma swoje miejsce [x, stopa] na tle — nierówne odstępy i głębokość, dalsze są odrobinę mniejsze
    const el = [...document.querySelectorAll('.bz-ani')], P = BZ_SPOTS[el.length] || BZ_SPOTS[7], s0 = (low ? 0.36 : 0.19) * H;
    el.forEach((e, i) => { const q = P[i % P.length], s = s0 * (1 + (q[1] - 0.92) * 1.5) * (BZ_SIZE[e.dataset.n] || 1), x = vx + q[0] * vw;
      const foot = low ? H * (0.985 - (0.97 - q[1]) * 1.1) : Math.min(H * 0.985, vy + vh * q[1]);
      px(e, { left: x - s / 2, top: foot - s, width: s, height: s }); e.style.zIndex = Math.round(q[1] * 100); e.style.setProperty('--id', (-0.7 * i * i % 3).toFixed(2) + 's'); });
    const cv = $('#bzP'), r = Math.min(1.5, window.devicePixelRatio || 1); if (cv) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); g.rainR = r; }
  }
  /* ulewa na drodze: gliniane krople spadają z chmury i rozpryskują się na kałużach; słabnie, gdy chmurka się uspokaja */
  function bzRain(g, dt) {
    const cv = $('#bzP'), v = g.view; if (!cv || !v) return;
    if (!g.rain) { const n = v.W < 700 ? 190 : 340; g.rain = Array.from({ length: n }, (_, i) => ({ i: i / n, u: Math.random(), x: 0, z: 0, hit: 9 })); g.rain.forEach(d => { d.x = Math.random(); d.z = Math.random(); }); g.rings = []; }
    const c = cv.getContext('2d'), k = v.vh / 527, on = g.fin ? 0 : 1 - 0.8 * g.calm; c.setTransform(g.rainR, 0, 0, g.rainR, 0, 0); c.clearRect(0, 0, v.W, v.H); c.lineCap = 'round';
    const X = d => v.vx + (0.428 + 0.158 * d.x) * v.vw, y0 = v.vy + 0.3 * v.vh, y1 = d => v.vy + (0.53 + 0.23 * d.z) * v.vh;
    for (const d of g.rain) {
      if (d.off) { if (d.i < on) { d.off = false; d.u = 0; } else continue; }
      d.u += dt * (1.5 + 0.7 * d.z);
      if (d.u >= 1) { if (g.rings.length < 60) g.rings.push({ x: X(d), y: y1(d), t: 0, z: d.z }); d.u = 0; d.x = Math.random(); d.z = Math.random(); if (d.i >= on) { d.off = true; continue; } }
      const x = X(d), a = y0, y = a + (y1(d) - a) * d.u, len = (9 + 9 * d.z) * k, w = (2.2 + 1.8 * d.z) * k;
      c.globalAlpha = 0.55 + 0.4 * d.z; c.strokeStyle = '#4c9be0'; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 1.2 * k, y + len); c.stroke();
      c.globalAlpha *= 0.8; c.strokeStyle = '#bfe2ff'; c.lineWidth = w * 0.35; c.beginPath(); c.moveTo(x - w * 0.18, y + len * 0.25); c.lineTo(x - w * 0.18 - 0.6 * k, y + len * 0.7); c.stroke();
    }
    g.rings = g.rings.filter(o => (o.t += dt * 2.8) < 1);
    c.strokeStyle = '#eaf6ff'; for (const o of g.rings) { c.globalAlpha = 0.8 * (1 - o.t); c.lineWidth = 1.4 * k; const r = (2 + 9 * o.t) * k * (0.6 + 0.6 * o.z); c.beginPath(); c.ellipse(o.x, o.y, r, r * 0.35, 0, 0, 6.3); c.stroke(); }
    c.globalAlpha = 1;
  }
  /* scenka przed zadaniem: zwierzątka widzą rozgniewaną chmurkę na drodze, ulewa i grzmoty nie dają przejść, więc z nią rozmawiają.
     Chmurka jest zła, bo inne chmurki grały koncert nad szczytem, a ją przegoniły — „za głośno grzmi”. */
  const CLOUD_VOICE = { voice: 'C' };
  function bzTalk(g, who, text, extra) {                 // dymek z głosem i pisanym tekstem; zwraca czas trwania (ms)
    if (!alive(g) || !g.intro) return Promise.resolve();
    const el = who === 'cloud' ? $('#bzC') : document.querySelector('.bz-ani[data-n="' + who + '"]');
    let plan = null; const vo = who === 'cloud' ? 'C' : ((ch(who) && (ch(who).voice || ch(who).note)) || who);   // zawsze swój głos
    if (SqAudio.enabled !== false && !(ST.set && ST.set.sound === false)) { const was = SqBabble.enabled; SqBabble.enabled = true; plan = SqBabble.speak(text, vo, { max: 34 }); SqBabble.enabled = was; }
    plan = plan || SqBabble.plan(text, { max: 34 });
    const head = who === 'cloud' ? '<i class="cl" style="background:#4b5563">⛈️</i> ' : '<i class="cl" style="background:' + color(who) + '">' + who + '</i> ';
    const b = bubble(el, '<span class="ch-say">' + head + '<span class="tx">' + text + '</span></span>', plan.ms + 2600, { tag: 'bz', replace: true });
    writeOut(b.querySelector('.tx'), plan);
    if (extra) extra();
    return new Promise(r => later(g, plan.ms + 1900, r));   // chwila na przeczytanie
  }
  function bzPose(n, pose) { const a = document.querySelector('.bz-ani[data-n="' + n + '"]'); if (a) a.innerHTML = animal(n, pose); }
  async function bzIntro(g) {
    const N = g.notes, pick2 = (a, i) => a[Math.min(i, a.length - 1)];
    const [A1, A2, A3, A4] = [pick2(N, 0), pick2(N, 1), pick2(N, 2), pick2(N, N.length - 1)];
    $('#bzM').textContent = '';
    N.forEach(n => bzPose(n, 'stoi'));
    const thunder = setInterval(() => { if (!alive(g) || !g.intro) { clearInterval(thunder); return; } if (Math.random() < 0.5) bzThunder(0.6); }, 2600);
    $('#bzSkip').onclick = () => { g.introSkip = true; document.querySelectorAll('#bubbles .bub[data-for="bz"]').forEach(b => b.remove()); stopTalk(); bzGo(g); };
    const step = async (who, text, extra) => { if (g.introSkip) return; await bzTalk(g, who, text, extra); };
    await new Promise(r => later(g, 900, r)); bzThunder(1);
    N.forEach(n => bzPose(n, 'zdziwiony'));
    await step(A1, 'Ojej! Co to za chmura na środku drogi?');
    await step(A2, 'Taka ulewa i te grzmoty… Nie przejdziemy!', () => bzThunder(0.8));
    await step(A3, 'Porozmawiajmy z nią. Chmurko, dlaczego się tak złościsz?', () => N.forEach(n => bzPose(n, 'stoi')));
    await step('cloud', 'Bo dziś wszystkie chmurki grały koncert nad szczytem… a mnie przegoniły!', () => bzThunder(1));
    await step('cloud', 'Mówią, że za głośno grzmię. Hmpf!', () => N.forEach(n => bzPose(n, 'smutny')));
    await step(A4, 'Ale twoje krople to przecież nutki! Każda dzwoni inaczej.', () => bzPose(A4, 'spiewa'));
    await step(A1, 'Zagrajmy z tobą! Złapiemy każdą kroplę i zrobimy z nich melodię.', () => N.forEach(n => bzPose(n, 'skacze')));
    await step('cloud', 'Zobaczymy… Łapcie, jeśli potraficie!', () => bzThunder(0.7));
    bzGo(g);
  }
  function bzGo(g) {                                      // koniec scenki: rusza zadanie
    if (!alive(g) || !g.intro) return;
    g.intro = false; const sk = $('#bzSkip'); if (sk) sk.remove();
    g.notes.forEach(n => bzPose(n, 'smutny'));
    $('#bzM').textContent = 'Zagraj nutkę każdej kropli, zanim spadnie!';
    later(g, 4000, () => { const m = $('#bzM'); if (m && m.textContent.startsWith('Zagraj')) m.textContent = ''; });
  }

  function bzScore() { score('💧 <b>' + G.caught + '</b> / ' + G.total); prog((G.caught + G.lost) / G.total); }
  function bzMood() {                                      // im spokojniej, tym jaśniej i mniej się trzęsie
    const c = $('#bzC'), k = G.calm; if (!c) return;
    c.style.setProperty('--calm', k.toFixed(2)); // ulewa słabnie w bzRain; złote światło wychodzi dopiero, gdy chmurka się rozweseli
  }
  function bzThunder(v) {                                  // błysk + grzmot
    ['#bzF', '#bzB'].forEach(q => { const f = $(q); if (f) { f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); } });   // piorun rozświetla krajobraz
    const c = SqAudio.ac && SqAudio.ac(); if (!c || SqAudio.enabled === false || (ST.set && ST.set.sound === false)) return;
    const t = c.currentTime, len = 1.4, b = c.createBuffer(1, c.sampleRate * len, c.sampleRate), dd = b.getChannelData(0);
    for (let i = 0; i < dd.length; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / dd.length, 2);
    const s = c.createBufferSource(); s.buffer = b; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(90, t + len);
    const g = c.createGain(); g.gain.value = 0.5 * v; s.connect(lp); lp.connect(g); g.connect(c.destination); s.start(t);
  }
  function bzStep(dt) {
    const g = G, W = stage.clientWidth, H = stage.clientHeight, lvl = g.st.ch, D = [8, 7.2, 6.6][lvl] - 1.2 * g.n / g.total;   // tyle sekund spada kropla (spokojnie, pod koniec odrobinę szybciej)
    if (!g.view || g.view.W !== W || g.view.H !== H) bzFit(g);
    bzRain(g, dt);
    if (g.intro) return;
    g.wait -= dt;
    if (g.n < g.total && g.wait <= 0 && g.drops.filter(d => !d.out).length < 12) {
      // ulewa: seria wielu kropli z tą samą nutą pod rząd (w jednym strumieniu), potem kolejna seria z inną nutą
      if (!g.burst || g.burst.left <= 0) { const prev = g.burst && g.burst.n, pool = g.notes.length > 1 ? g.notes.filter(x => x !== prev) : g.notes;
        g.burst = { n: pick(pool), left: Math.min(g.total - g.n, 6 + Math.floor(Math.random() * 10)),   /* seria nawet do 15 kropli tej samej nuty */ x: Math.max(0.12, Math.min(0.88, (g.view.vx + (0.39 + Math.random() * 0.26) * g.view.vw) / W)) }; }
      const n = g.burst.n, el = document.createElement('div');
      el.className = 'bz-drop'; el.style.setProperty('--c', lvl < 2 ? color(n) : '#5aa9e6'); el.innerHTML = lvl === 0 ? '<b>' + n + '</b>' : '';
      $('#bzR').appendChild(el); g.drops.push({ n, el, u: 0, D, x: g.burst.x + (Math.random() - 0.5) * 0.04, out: false }); g.n++;
      const first = !g.burst.started; g.burst.started = true; g.burst.left--;
      g.wait = g.burst.left > 0 ? [0.95, 0.8, 0.7][lvl] : D * 0.35 + 1;   // odstęp między kroplami serii i przerwa przed następną serią
      if (lvl === 2 && first) sing(n, 0.7, 0, 0.3);        // poziom 3: chmurka mruczy dźwięk serii
    }
    g.drops.forEach(d => {
      if (d.out) return;
      d.u += dt / d.D;
      d.el.style.left = (d.x * W) + 'px'; d.el.style.top = (H * (0.3 + 0.5 * d.u)) + 'px';
      if (d.u >= 1) { d.out = true; g.lost++; d.el.classList.add('splat'); setTimeout(() => d.el.remove(), 600); bzThunder(1); g.calm = Math.max(0, g.calm - 0.04); bzMood(); bzScore(); }
    });
    if (g.caught + g.lost >= g.total && !g.fin) {
      g.fin = true; const ok = g.caught / g.total;
      if (ok >= 0.4) { later(g, 300, () => { const plan = say('To był najpiękniejszy koncert! Dziękuję!', CLOUD_VOICE, { max: 34 }); const b = bubble($('#bzC'), '<span class="ch-say"><i class="cl" style="background:#38bdf8">🌈</i> <span class="tx">To był najpiękniejszy koncert! Dziękuję!</span></span>', plan.ms + 1600, { tag: 'bz' }); writeOut(b.querySelector('.tx'), plan); });
        $('#bzC').classList.add('sunny'); $('#bzD').closest('.burza-scene').classList.add('po'); SqAudio.fanfare();   // zza chmur wychodzi złote słońce
        $('#bzM').textContent = 'Chmurka się uśmiecha — tęcza!';
        document.querySelectorAll('.bz-ani').forEach(a => { a.innerHTML = animal(a.dataset.n, 'skacze'); a.classList.add('hop'); }); }
      later(g, 4200, () => finish(ok, 'Złapane krople: <b>' + g.caught + '</b> z ' + g.total + ' · pomyłki: ' + g.wrong));
    }
  }
})();
