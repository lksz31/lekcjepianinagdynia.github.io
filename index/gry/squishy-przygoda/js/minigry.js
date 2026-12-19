/* ══ Minigry rytmiczne: ping-pong, skakanka, paletka ══
   Wszystkie trzy uczą trafiania w klawisz W ODPOWIEDNIEJ CHWILI (rytm), a nie tylko „który klawisz”.
   Czas gry G.t liczony jest jak w trybie lotu (dt z requestAnimationFrame, pauza przy oknach).
   Mikrofon wykrywa dźwięk z lekkim opóźnieniem — dlatego jego naciśnięcia cofamy o MIC_LAG. */
const MG = (() => {
  const MIC_LAG = 0.12;
  const api = { kinds: ['pong', 'jump', 'pad', 'lines', 'chairs'] };
  const now = src => G.t - (src === 'mic' ? MIC_LAG : 0);
  const el = (cls, html, parent) => { const d = document.createElement('div'); d.className = cls; if (html) d.innerHTML = html; (parent || stage.firstChild).appendChild(d); return d; };
  const img = (k, pose) => '<img src="' + poseImg(k, pose || 'stoi') + '" alt="">';
  const geo = () => ({ W: stage.clientWidth, H: stage.clientHeight });
  const prog = p => { $('#progBar').style.width = Math.min(100, p * 100) + '%'; };
  const lvl = s => s.ch + 1;
  function popText(x, y, text, cls) {
    const d = el('mg-pop ' + (cls || ''), esc(text));
    d.style.left = x + 'px'; d.style.top = y + 'px';
    setTimeout(() => d.remove(), 900);
  }
  function loop(step) {
    const f = ts => {
      if (!G || G.done || !api.kinds.includes(G.kind)) return;
      rafId = requestAnimationFrame(f);
      const dt = G.last ? Math.min(0.05, (ts - G.last) / 1000) : 0; G.last = ts;
      if (G.paused || ovOpen || document.hidden) return;
      G.t += dt;
      step(dt);
    };
    rafId = requestAnimationFrame(f);
  }

  api.start = s => {
    G.t = 0; G.last = 0;
    if (s.game === 'pong') startPong(s);
    else if (s.game === 'skakanka') startJump(s);
    else if (s.game === 'linie') startLines(s);
    else if (s.game === 'krzeselka') startChairs(s);
    else startPad(s);
  };
  api.press = (n, src, set) => {
    if (!n) return;
    if (G.kind === 'pong') pongPress(n, src);
    else if (G.kind === 'jump') jumpPress(n, src);
    else if (G.kind === 'lines') linesPress(n, src);
    else if (G.kind === 'chairs') chairsPress(n, src);
    else padPress(n, src, set);
  };

  /* ───────── PING-PONG ─────────
     Zwierzątko po drugiej stronie stołu odbija piłeczkę w jego kolorze.
     Trzeba nacisnąć jego klawisz, gdy piłeczka dolatuje do paletki (zamyka się kółko). */
  function startPong(s) {
    stage.innerHTML = '<div class="mg-scene pong-scene"><div class="pong-table" id="pTable"><img src="ui/stol.webp" alt=""></div>' +
      '<div class="pong-opp" id="pOpp"></div><div class="pong-pad" id="pPad"><i></i></div><div class="pong-ring" id="pRing"></div>' +
      '<div class="pong-shadow" id="pSh"></div><div class="pong-ball" id="pBall"></div><div class="mg-score" id="pScore"></div></div>';
    const total = [15, 18, 20][s.ch] || 15;
    Object.assign(G, { kind: 'pong', total, served: 0, hits: 0, miss: 0, perfect: 0, period: [2.7, 2.4, 2.1][s.ch] || 2.4, ball: null, wait: 1.2 });
    pongScore();
    pongLayout();
    loop(pongStep);
  }
  /* stół 3D: daleki brzeg przy przeciwniku (~20% wysokości), linia przy nas (83% obrazka) na wysokości paletki (80%) */
  function pongLayout() {
    const t = $('#pTable'); if (!t) return;
    const g = geo();
    let h = g.H * 0.61 / 0.83, w = h * 900 / 473;
    if (w > g.W * 0.92) { w = g.W * 0.92; h = w * 473 / 900; }          // cały stół zawsze widoczny, z marginesem po bokach
    if (t._w === g.W && t._h === g.H) return; t._w = g.W; t._h = g.H;
    t.style.width = w + 'px'; t.style.height = h + 'px'; t.style.top = (g.H * 0.8 - 0.83 * h) + 'px';
  }
  window.addEventListener('resize', () => { if (G && G.kind === 'pong') pongLayout(); });
  function pongScore() { $('#pScore').innerHTML = '🏓 <b>' + G.hits + '</b> / ' + G.total; prog((G.served - (G.ball && G.ball.state === 'in' ? 1 : 0)) / G.total); }
  function pongServe() {
    const n = rnd(G.notes.filter(x => !G.ball || x !== G.ball.n || G.notes.length === 1));
    const c = ch(n);
    $('#pOpp').innerHTML = img(n, 'skacze') + '<span class="nl" style="background:' + c.color + '">' + n + '</span>';
    $('#pOpp').classList.remove('hit'); void $('#pOpp').offsetWidth; $('#pOpp').classList.add('hit');
    const ball = $('#pBall');
    ball.style.background = 'url(ui/pilka.webp) center/contain no-repeat, ' + c.color;   // biała piłeczka 3D zabarwiona kolorem zwierzątka
    ball.style.backgroundBlendMode = 'multiply';
    ball.textContent = n;
    const fly = G.period * 0.55;
    G.ball = { n, state: 'in', t0: G.t, tArr: G.t + fly, side: (Math.random() - 0.5) * 0.3 };
    // gitara: przeciwnik odbija = brzdąknięcie, odbicie od stołu = bas
    const cname = SqInst.PROG[(G.rally = (G.rally || 0) + 1) % SqInst.PROG.length], chd = SqInst.CH[cname];
    G.chd = chd;
    SqInst.padChord(cname);                                  // tło: akord trwa przez całą wymianę
    SqInst.strum(chd.gtr, 0, 0.07);                          // przeciwnik odbija: miękkie brzdąknięcie
    SqInst.guitar(chd.gtr[0], fly * 0.55, 0.09);              // odbicie od stołu: bas
    G.served++;
    SqAudio.pop();
    pongScore();
  }
  function pongPos(u, g, side, back) {
    // u: 0 = u przeciwnika, 1 = przy naszej paletce; odbicie od stołu w u = 0.55
    const cx = g.W / 2, yTop = g.H * 0.2, yBot = g.H * 0.8;
    const x = cx + side * g.W * (1 - u) * 0.6;
    const y0 = yTop + (yBot - yTop) * u;
    const a = u < 0.55 ? u / 0.55 : (u - 0.55) / 0.45;
    const aa = Math.max(0, a);
    const hgt = (u < 0.55 ? 0.13 : 0.1) * g.H * 4 * aa * (1 - aa);
    const size = g.H * (0.045 + 0.05 * u);
    return { x, y: y0 - hgt, gy: y0, size };
  }
  function pongStep(dt) {
    pongLayout();                                   // tani: przelicza tylko, gdy zmienił się rozmiar sceny
    const g = geo(), b = G.ball, ball = $('#pBall'), ring = $('#pRing'), sh = $('#pSh');
    if (!b) {
      G.wait -= dt;
      if (G.wait <= 0) { if (G.served >= G.total) { pongFinish(); return; } pongServe(); }
      ball.style.opacity = 0; sh.style.opacity = 0; ring.style.opacity = 0;
      return;
    }
    let u;
    if (b.state === 'in') {
      u = (G.t - b.t0) / (b.tArr - b.t0);
      if (u > 1 && G.t > b.tArr + 0.26) { pongMiss('late'); return; }
      const left = b.tArr - G.t;
      ring.style.opacity = left < 0.9 && left > -0.2 ? 1 : 0;
      ring.style.transform = 'translate(-50%,-50%) scale(' + (1 + 1.6 * Math.max(0, left) / 0.9) + ')';
      ring.style.borderColor = ch(b.n).color;
    } else if (b.state === 'out') {
      u = 1 - (G.t - b.t0) / (b.tEnd - b.t0);
      ring.style.opacity = 0;
      if (b.final) {                                  // ostatnia piłeczka: przeciwnik jej nie odbija — punkt dla nas!
        if (u <= 0.05 && !b.passed) {
          b.passed = true;
          const im = $('#pOpp img'); if (im) im.src = poseImg(b.n, 'ups');
          $('#pOpp').classList.add('missed');
          popText(g.W / 2, g.H * 0.3, 'Punkt dla ciebie!', 'good');
          SqAudio.sparkle();
        }
        if (u <= -0.45) { G.ball = null; G.wait = 0.9; return; }
        ball.style.opacity = String(Math.min(1, Math.max(0, 1 + u / 0.45)));
      } else if (u <= 0) { G.ball = null; G.wait = 0.05; return; }
    } else {                                          // upadek po pudle
      const k = (G.t - b.t0) / 0.7;
      ball.style.transform = 'translate(-50%,-50%) translate(0,' + (k * g.H * 0.3) + 'px)';
      ball.style.opacity = String(Math.max(0, 1 - k));
      if (k >= 1) { G.ball = null; G.wait = 0.6; }
      return;
    }
    if (b.state === 'in' && u > 1) u = 1 + (u - 1) * 0.3;
    const p = pongPos(Math.min(1.08, u), g, b.side);
    if (!(b.final && u < 0)) ball.style.opacity = 1;
    ball.style.left = p.x + 'px'; ball.style.top = p.y + 'px';
    ball.style.width = ball.style.height = p.size + 'px'; ball.style.fontSize = (p.size * 0.5) + 'px';
    ball.style.transform = 'translate(-50%,-50%)';
    sh.style.opacity = 0.35; sh.style.left = p.x + 'px'; sh.style.top = p.gy + 'px'; sh.style.width = (p.size * 0.9) + 'px';
  }
  function pongPress(n, src) {
    const b = G.ball;
    if (!b || b.state !== 'in') return;
    const dt = now(src) - b.tArr;
    const g = geo();
    if (dt < -0.45) return;                                         // dużo za wcześnie — nie liczymy
    if (dt < -0.26) { popText(g.W / 2, g.H * 0.68, 'Za wcześnie!', 'meh'); return; }
    if (n !== b.n) { pongMiss('wrong', n); return; }
    // trafienie!
    G.hits++; G.wrongRun = 0;
    const perfect = Math.abs(dt) < 0.12;
    if (perfect) G.perfect++;
    popText(g.W / 2, g.H * 0.66, perfect ? 'Super!' : 'Dobrze!', perfect ? 'good' : 'ok');
    $('#pPad').classList.remove('swing'); void $('#pPad').offsetWidth; $('#pPad').classList.add('swing');
    setTimeout(() => SqAudio.pop(), 20);
    if (G.chd) SqInst.flourish(G.chd.harp.slice(2, 6), 0.02, Math.min(0.09, G.period / 16));   // nasze odbicie: harfa + gitara unisono
    b.state = 'out'; b.t0 = G.t; b.tEnd = G.t + G.period * 0.45; b.final = G.served >= G.total;
    G.period = Math.max(1.35, G.period * 0.975);
    if (G.hits % 5 === 0) kibicSay(rnd(['Ale odbicia!', 'Mistrz ping-ponga!', 'Super seria!']));
    pongScore();
  }
  function pongMiss(why, n) {
    const b = G.ball, g = geo(), c = ch(b.n);
    G.miss++; G.wrong++;
    b.state = 'drop'; b.t0 = G.t;
    $('#pRing').style.opacity = 0;
    const msg = why === 'late' ? 'Za późno!' : 'To był ' + c.name + ' — ' + b.n;
    popText(g.W / 2, g.H * 0.66, msg, 'bad');
    if (why === 'wrong' && n) flashKey(n, 'bad');
    hintKey(b.n);
    if (!G.useMic) SqAudio.bump();
    pongScore();
  }
  function pongFinish() {
    const r = G.hits / G.total;
    const stars = r >= 0.85 ? 3 : r >= 0.65 ? 2 : r >= 0.4 ? 1 : 0;
    ST.records = ST.records || {};
    const s = G.st, rec = ST.records[s.id] || 0, best = G.hits * 10 + G.perfect;          // rekord: odbicia (+ te idealne)
    if (s.practice && best > rec) { ST.records[s.id] = best; save(); }
    finishStation(stars, 'Odbite piłeczki: <b>' + G.hits + '</b> z ' + G.total + ' · idealnie w czas: ' + G.perfect +
      (s.practice ? '<br>Punkty: <b>' + best + '</b> · rekord: ' + Math.max(rec, best) + (best > rec && rec ? ' 🎉 nowy rekord!' : '') : ''));
  }

  /* ───────── SKAKANKA ─────────
     Dwa zwierzątka kręcą skakanką, trzecie skacze. Na starcie skakanka leży na ziemi za skaczącym;
     po odliczaniu 3-2-1 „Hop!” zatacza koło (w górę, nad głową, w dół przed nim) — i gdy wraca na ziemię,
     trzeba nacisnąć klawisz skaczącego. Pierwsze obroty są wolniejsze, potem skakanka nabiera tempa. Co 8 skoków skacze ktoś inny. 3 szanse, gra na rekord. */
  function startJump(s) {
    stage.innerHTML = '<div class="mg-scene jump-scene"><div class="jump-ground"></div>' +
      '<canvas class="rope back" id="rBack"></canvas><div class="jump-hold l" id="jL"></div><div class="jump-hold r" id="jR"></div>' +
      '<img class="rope-h" id="hL" src="ui/raczka.webp" alt=""><img class="rope-h r" id="hR" src="ui/raczka.webp" alt="">' +
      '<div class="jump-kid" id="jKid"><div class="jk-body"></div><span class="nl"></span></div><div class="jump-spot" id="jSpot"></div>' +
      '<canvas class="rope front" id="rFront"></canvas><div class="mg-score" id="jScore"></div><div class="jump-lives" id="jLives"></div></div>';
    ST.records = ST.records || {};
    Object.assign(G, { kind: 'jump', count: 0, lives: 3, period: [1.6, 1.45, 1.3][s.ch] || 1.5, phi: 0, jumper: 0, sinceSwap: 0,
      jumpAt: -9, pauseUntil: 99, record: ST.records[s.id] || 0, tripped: false, spin: 1.45, cd: [] });
    setJumper(0, true);
    ropeRestart(3, 0.9);
    jumpScore();
    loop(jumpStep);
  }
  /* w którą stronę patrzy zwierzątko na obrazku (L = w lewo, R = w prawo) */
  const FACE = { C: 'L', D: 'L', E: 'R', F: 'L', G: 'L', A: 'L', H: 'L' };
  /* pleciony sznurek: tekstura rysowana raz (jaśniejsza góra, cień u dołu, skośne sploty) */
  let ropeTexC = null;
  function ropeTex() {
    if (ropeTexC) return ropeTexC;
    const c = document.createElement('canvas'); c.width = 240; c.height = 24;
    const x = c.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, 24);
    gr.addColorStop(0, '#ffc29c'); gr.addColorStop(0.3, '#f59563'); gr.addColorStop(0.75, '#d9693a'); gr.addColorStop(1, '#a94a22');
    x.fillStyle = gr; x.fillRect(0, 0, 240, 24);
    for (let i = -24; i < 264; i += 8) {               // sploty: skośne „ziarenka” jak w prawdziwej skakance
      x.save(); x.translate(i, 12); x.rotate(-0.75);
      const eg = x.createLinearGradient(0, -6, 0, 6);
      eg.addColorStop(0, 'rgba(255,220,195,0.55)'); eg.addColorStop(0.5, 'rgba(255,255,255,0)'); eg.addColorStop(1, 'rgba(120,45,15,0.45)');
      x.fillStyle = eg; x.beginPath(); x.ellipse(0, 0, 9, 3.6, 0, 0, Math.PI * 2); x.fill(); x.restore();
    }
    const sh = x.createLinearGradient(0, 0, 0, 24);
    sh.addColorStop(0, 'rgba(255,255,255,0.25)'); sh.addColorStop(0.25, 'rgba(255,255,255,0)'); sh.addColorStop(0.8, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(80,25,5,0.35)');
    x.fillStyle = sh; x.fillRect(0, 0, 240, 24);
    ropeTexC = c; return c;
  }
  /* sznurek wzdłuż krzywej: krótkie odcinki tekstury obrócone wzdłuż linii */
  function paintRope(cv, W, H, p0, pc, p1, w, on) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    if (!on) return;
    const tex = ropeTex(), N = 64, k = 24 / w;           // k: pikseli tekstury na piksel ekranu
    const P = t => [(1 - t) * (1 - t) * p0[0] + 2 * t * (1 - t) * pc[0] + t * t * p1[0], (1 - t) * (1 - t) * p0[1] + 2 * t * (1 - t) * pc[1] + t * t * p1[1]];
    // miękki cień pod sznurkiem
    x.strokeStyle = 'rgba(90,40,10,0.18)'; x.lineWidth = w + 2; x.lineCap = 'round';
    x.beginPath(); x.moveTo(p0[0], p0[1] + 1.5); x.quadraticCurveTo(pc[0], pc[1] + 1.5, p1[0], p1[1] + 1.5); x.stroke();
    let dist = 0, a = P(0);
    for (let i = 1; i <= N; i++) {
      const b = P(i / N), dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      if (len > 0.01) {
        let sx = (dist * k) % 200;                        // tekstura powtarza się co 200 px (wielokrotność splotu)
        const sw = Math.min(40, Math.max(1, (len + 1) * k));
        x.save(); x.translate(a[0], a[1]); x.rotate(Math.atan2(dy, dx));
        x.drawImage(tex, sx, 0, sw, 24, -0.5, -w / 2, len + 1, w);
        x.restore();
      }
      dist += len; a = b;
    }
  }
  /* rączka w łapce kręcącego: łapka zatacza małe kółko, rączka przechyla się za sznurkiem;
     zwraca punkt, z którego wychodzi sznurek */
  function placeHandle(el, paw, side, size, phi) {
    const c = Math.cos(phi), s = Math.sin(phi);
    const r = size * 0.16;
    const px = paw[0] + side * r * 0.25 * s, py = paw[1] + r * c;           // kółko łapki (widziane z przodu: głównie góra–dół)
    const th = (-38 + 30 * c) * Math.PI / 180;                              // kąt rączki: przy ziemi bardziej poziomo, na górze stromo
    const cx = px + side * Math.cos(th) * size * 0.3, cy = py + Math.sin(th) * size * 0.3;
    el.style.width = size + 'px';
    el.style.transform = 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%)' + (side < 0 ? ' scaleX(-1)' : '') + ' rotate(' + ((th * 180 / Math.PI) + 43) + 'deg)';
    return [px + side * Math.cos(th) * size * 0.9, py + Math.sin(th) * size * 0.9];
  }
  function drawRope(g) {
    const stR = stage.getBoundingClientRect();
    const L = $('#jL').getBoundingClientRect(), R = $('#jR').getBoundingClientRect(), K = $('#jKid').getBoundingClientRect();
    const hs = Math.max(34, L.height * 0.34);                                // rączka proporcjonalna do zwierzątka
    // łapki: wewnętrzna strona kręcącego, mniej więcej w połowie wysokości
    const pawL = [L.left - stR.left + L.width * 0.7, L.top - stR.top + L.height * 0.58];
    const pawR = [R.left - stR.left + R.width * 0.3, R.top - stR.top + R.height * 0.58];
    const aL = placeHandle($('#hL'), pawL, 1, hs, G.phi), aR = placeHandle($('#hR'), pawR, -1, hs, G.phi);
    const ground = K.bottom - stR.top + 4, top = K.top - stR.top - K.height * 0.25;
    const hy = (aL[1] + aR[1]) / 2, c = Math.cos(G.phi);
    // φ = 0: skakanka leży na ziemi ZA skaczącym; rośnie w górę za plecami, nad głową (π)
    // i opada PRZED nim, aż uderzy o ziemię (2π) — wtedy trzeba skoczyć
    const mid = c > 0 ? hy + c * (ground - hy) : hy + c * (hy - top);
    const pc = [(aL[0] + aR[0]) / 2, 2 * mid - hy];
    const sn = Math.sin(G.phi), inFront = sn < -0.02;
    const w = Math.max(5, Math.min(12, g.H * 0.012));
    paintRope($('#rBack'), g.W, g.H, aL, pc, aR, w * 0.9, !inFront);
    paintRope($('#rFront'), g.W, g.H, aL, pc, aR, w * (1 + 0.45 * Math.max(0, -sn)), inFront);
  }
  function jumpKey() { return G.notes[G.jumper % G.notes.length]; }
  /* skakanka kładzie się na ziemi; odliczanie, a na „Hop!” rusza (najpierw wolniej) */
  function ropeRestart(from, delay) {
    G.phi = 0; G.spin = 1.45;
    const step = 0.6, t0 = G.t + (delay || 0.4);
    G.cd = [];
    for (let i = 0; i < from; i++) G.cd.push({ t: t0 + i * step, txt: String(from - i) });
    G.cd.push({ t: t0 + from * step, txt: 'Hop!', go: true });
    G.pauseUntil = t0 + from * step;
    if (!SqInst.padOn()) SqInst.padChord('C');            // tło gra dalej — bez nowego, głośnego wejścia akordu
  }
  function setJumper(i, first) {
    G.jumper = i;
    const n = jumpKey(), others = G.notes.filter(x => x !== n);
    const l = others.length ? others[(i) % others.length] : n, r = others.length ? others[(i + 1) % others.length] : n;
    $('#jL').innerHTML = img(l); $('#jR').innerHTML = img(r);
    // kręcący patrzą do środka (na skaczącego)
    const fl = $('#jL img'), fr = $('#jR img');
    if (fl) fl.style.transform = FACE[l] === 'R' ? '' : 'scaleX(-1)';
    if (fr) fr.style.transform = FACE[r] === 'R' ? 'scaleX(-1)' : '';
    $('#jKid .jk-body').innerHTML = img(n);
    const nl = $('#jKid .nl'); nl.textContent = n; nl.style.background = ch(n).color;
    if (!first) {
      ropeRestart(2, 0.9);
      const refill = G.lives < 3;
      G.lives = 3;                                           // nowy skoczek = znowu trzy serduszka
      jumpScore();
      if (refill) { const lv = $('#jLives'); lv.classList.remove('refill'); void lv.offsetWidth; lv.classList.add('refill'); }
      bubble($('#jKid'), 'Teraz skacze ' + esc(ch(n).name) + '! Klawisz <b>' + n + '</b>' + (refill ? '<br><small>Serduszka odnowione ❤❤❤</small>' : ''), 1900, { tag: 'jump' });
    } else setTimeout(() => { if (G && G.kind === 'jump') bubble($('#jKid'), 'Skaczę ja — ' + esc(ch(n).name) + '! Klawisz <b>' + n + '</b>', 1800, { tag: 'jump' }); }, 300);
  }
  function jumpScore() {
    $('#jScore').innerHTML = '🪢 <b>' + G.count + '</b>' + (G.record ? ' <small>rekord: ' + Math.max(G.record, G.count) + '</small>' : '');
    $('#jLives').innerHTML = [0, 1, 2].map(i => '<span class="' + (i < G.lives ? '' : 'off') + '">❤</span>').join('');
    prog(Math.min(1, G.count / 45));
  }
  const JUMP_DUR = () => Math.min(0.56, G.period * 0.6);
  function airborne(t) { return t > G.jumpAt + 0.03 && t < G.jumpAt + JUMP_DUR() - 0.02; }
  function jumpStep(dt) {
    const g = geo();
    // odliczanie przed startem skakanki
    G.cd.forEach(c => {
      if (!c.shown && G.t >= c.t) {
        c.shown = true;
        popText(g.W / 2, g.H * 0.32, c.txt, 'cd' + (c.go ? ' good' : ''));
        SqInst.harp(c.go ? 79 : 72, 0, 0.08);
      }
    });
    if (G.t >= G.pauseUntil && !G.tripped) {
      const before = G.phi;
      G.phi += 2 * Math.PI * dt / (G.period * G.spin);
      // skakanka przeszła przez dół (φ = 2πk)
      if (Math.floor(before / (2 * Math.PI)) !== Math.floor(G.phi / (2 * Math.PI))) {
        // harfa: bas, gdy skakanka uderza o ziemię, i rozłożony akord przez cały obrót
        G.turns = (G.turns || 0) + 1;
        const cname = SqInst.PROG[Math.floor(G.turns / 2) % SqInst.PROG.length], hc = SqInst.CH[cname].harp;
        SqInst.padChord(cname);
        const per = G.period * G.spin;
        SqInst.harp(hc[0] + 12, 0, 0.1);
        [hc[3], hc[4], hc[5]].forEach((m, i) => SqInst.harp(m, per * (i + 1) / 4, 0.06));
        G.spin = Math.max(1, G.spin - 0.25);                  // skakanka nabiera tempa
        if (airborne(G.t)) {
          G.count++; G.sinceSwap++;
          G.period = Math.max(0.72, G.period * 0.985);
          SqAudio.pop();
          if (G.count === G.record + 1 && G.record > 0) kibicSay('Nowy rekord!');
          else if (G.count % 10 === 0) kibicSay(rnd(['Ale skacze!', 'Hop, hop, hop!', 'Brawo!']));
          if (G.sinceSwap >= 8 && G.notes.length > 1) { G.sinceSwap = 0; setJumper(G.jumper + 1); }
          jumpScore();
        } else jumpTrip();
      }
    }
    // rysowanie
    drawRope(g);
    // skok
    const kid = $('#jKid');
    const jt = (G.t - G.jumpAt) / JUMP_DUR();
    const lift = jt >= 0 && jt <= 1 ? Math.sin(Math.PI * jt) * g.H * 0.16 : 0;
    kid.style.transform = 'translate(-50%,0) translateY(' + (-lift) + 'px)' + (G.tripped ? ' rotate(-12deg)' : '');
    // podpowiedź: plamka pod nogami świeci, gdy trzeba skakać
    const toBottom = ((2 * Math.PI - (G.phi % (2 * Math.PI))) % (2 * Math.PI)) / (2 * Math.PI) * G.period * G.spin;
    $('#jSpot').style.opacity = G.t >= G.pauseUntil && !G.tripped && toBottom < 0.45 ? String(1 - toBottom / 0.45 * 0.6) : '0.15';
  }
  function jumpPress(n, src) {
    if (G.tripped) return;
    const t = now(src);
    if (n !== jumpKey()) {
      flashKey(n, 'bad');
      bubble($('#jKid'), 'Skacze ' + esc(ch(jumpKey()).name) + ' — klawisz <b>' + jumpKey() + '</b>!', 1300, { tag: 'jump' });
      return;
    }
    if (airborne(t) || t < G.pauseUntil - 0.3) return;
    G.jumpAt = t;
    const im = $('#jKid img'); setPose(im, jumpKey(), 'skacze', Math.round(JUMP_DUR() * 1000));
  }
  function jumpTrip() {
    G.lives--; G.wrong++; G.tripped = true; G.sinceSwap = 0;
    const im = $('#jKid img'); setPose(im, jumpKey(), 'ups', 1200);
    stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
    if (!G.useMic) SqAudio.bump();
    jumpScore();
    bubble($('#jKid'), G.lives > 0 ? rnd(['Ups! Zaplątałem się!', 'Ojej! Jeszcze raz!']) : 'Koniec skakania!', 1300, { tag: 'jump' });
    setTimeout(() => {
      if (!G || G.kind !== 'jump' || G.done) return;
      if (G.lives <= 0) { jumpFinish(); return; }
      G.tripped = false;
      G.period = Math.min(G.period * 1.08, [1.6, 1.45, 1.3][G.st.ch] || 1.5);   // po potknięciu odrobinę wolniej
      ropeRestart(2, 0.2);
    }, 1300);
  }
  function jumpFinish() {
    const s = G.st, rec = ST.records[s.id] || 0, n = G.count;
    if (n > rec) { ST.records[s.id] = n; save(); }
    const stars = n >= 40 ? 3 : n >= 22 ? 2 : n >= 8 ? 1 : 0;
    finishStation(stars, 'Podskoki: <b>' + n + '</b> · rekord: ' + Math.max(rec, n) + (n > rec && rec > 0 ? ' 🎉 nowy rekord!' : '') +
      '<br><small>⭐ 8 · ⭐⭐ 22 · ⭐⭐⭐ 40 podskoków</small>');
  }

  /* ───────── PALETKA ─────────
     Melodia z karty to kolejka zwierzątek. Piłeczka lata na boki: od ściany po lewej do paletki
     po prawej i z powrotem, w równym rytmie;
     przy każdym odbiciu trzeba zagrać kolejne zwierzątko. Długa nuta = piłeczka leci 2 razy dłużej.
     Gdy nie zdążysz, piłeczka czeka przy paletce (podskakuje) — odbijasz, kiedy zagrasz; spada dopiero po długim czekaniu
     albo po złym dźwięku i wtedy podrzucamy ją jeszcze raz od tego samego miejsca. */
  const WIN = 0.24;
  const PAD_WAIT = () => Math.max(5, 5 * G.P);         // tyle sekund piłeczka cierpliwie czeka przy paletce
  function startPad(s) {
    const ex = SQ_EX[s.ex - 1];
    const toks = parseEx(ex).flat(2).map(t => ({ notes: t.notes, long: t.long }));
    stage.innerHTML = '<div class="mg-scene pad-scene" style="background:' + chBg(s.ch) + '"><div class="pad-queue" id="padQ"></div>' +
      '<div class="pad-floor"></div><div class="pad-reel" id="padW"><div class="reel-win" id="reelWin"><div class="reel-strip" id="reelStrip"></div></div><div class="reel-arm"></div></div>' +
      '<div class="pad-ball" id="padBall"></div><div class="pad-shadow" id="padSh"></div><div class="pad-racket" id="padR"><i></i></div>' +
      '<div class="pad-count" id="padCnt"></div><div class="mg-score" id="padScore"></div></div>';
    const P = [1.05, 0.95, 0.85][ex.level - 1] || 1;
    let hplan = null;
    try { hplan = SqHarm.plan(parseEx(ex), ex.level).flat(); } catch (e) { hplan = null; }
    Object.assign(G, { kind: 'pad', ex, toks, k: 0, P, hplan, drops: 0, late: 0, hits: 0, hitSet: new Set(), ok: false, flightFrom: 0, flightTo: 0, apex: 0, dropping: false });
    padQueue();
    padServe(1.0);
    loop(padStep);
  }
  function padQueue() {
    const q = $('#padQ'), k = G.k;
    const from = Math.max(0, k - 1), to = Math.min(G.toks.length, from + 4);
    q.innerHTML = G.toks.slice(from, to).map((t, j) => {
      const i = from + j, st = i < k ? ' done' : i === k ? ' now' : '';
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
    const beats = 3;
    G.flightFrom = G.t + Math.max(lead, 2 * G.P);   // start od ściany (najpierw odliczanie)
    G.flightTo = G.flightFrom + G.P;    // lądowanie = pierwsze uderzenie
    G.apex = 1; G.serve = true; G.dropping = false; G.ok = false; G.hitSet = new Set(); G.waitHint = false;
    G.countIn = [];
    for (let i = 0; i < beats; i++) G.countIn.push(G.flightTo - (beats - i) * G.P);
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
    const w = G.t - G.flightTo, b = Math.abs(Math.sin(w * Math.PI / Math.max(0.35, G.P * 0.5)));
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
    const beats = tok.long ? 2 : 1;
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
    G.apex = beats === 2 ? 1.75 : 1;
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

  /* ───────── LINIE ─────────
     Pięć lin kolejki (sieć trakcyjna) to pięciolinia. Każde zwierzątko ma na niej swoje miejsce:
     C — na dodanej linii pod spodem, D — pod pierwszą linią, E — na 1. linii, F — między 1. a 2., G — na 2. linii,
     A — między 2. a 3., H — na 3. linii. Z prawej nadjeżdża kolumna wagoników-nutek: zajmują wszystkie miejsca
     poza jednym. Lecące zwierzątko trzeba ustawić (klawiszem) dokładnie w tej luce, inaczej bęc w wagonik.
     Poziomy coraz bardziej przypominają nuty: 1 — zwierzątko z literką i podpowiedź w luce, 2 — bez literek,
     3 — leci kolorowa główka nuty, 4 — czarna główka nuty (trzeba odczytać miejsce na pięciolinii). */
  const STEP = { C: -2, D: -1, E: 0, F: 1, G: 2, A: 3, H: 4 };
  function startLines(s) {
    const lv = s.lvl || (G.notes.length >= 7 ? 2 : 1);
    stage.innerHTML = '<div class="mg-scene lines-scene"><svg class="ln-svg" id="lnSvg"></svg><div class="ln-col" id="lnCol"></div>' +
      '<div class="ln-fly" id="lnFly"><i class="ln-ledger"></i><div class="ln-body"></div></div><div class="mg-score" id="lnScore"></div></div>';
    buildKbd(G.notes, { icons: lv <= 2, letters: true });
    Object.assign(G, { kind: 'lines', lv, total: lv === 1 ? 12 : 14, wave: 0, ok: 0, perfect: 0, crash: 0, fix: 0, col: null,
      slot: null, fy: null, wait: 1.2, lastGap: null, old: [] });
    linesLayout(true); linesScore();
    loop(linesStep);
  }
  function lnGeo() {
    // od miejsca czekania nad pięciolinią (y1 − 4,75 sp) po C na dodanej linii (y1 + sp) — wszystko musi się zmieścić
    const g = geo(), sp = Math.max(24, Math.min(66, (g.H - 16) / 7.3));
    return { W: g.W, H: g.H, sp, y1: g.H / 2 + 2.02 * sp, fx: Math.max(70, g.W * 0.2) };
  }
  /* slot null = zwierzątko jeszcze nieustawione: czeka nad liniami, nigdy na cudzym miejscu */
  const slotY = (L, n) => n ? L.y1 - STEP[n] * L.sp / 2 : L.y1 - 4.75 * L.sp;
  function linesLayout(force) {
    const svg = $('#lnSvg'); if (!svg) return;
    const L = lnGeo();
    if (!force && G._lw === L.W && G._lh === L.H) return; G._lw = L.W; G._lh = L.H; G.L = L;
    let h = '';
    for (let i = 0; i < 5; i++) {
      const y = (L.y1 - i * L.sp).toFixed(1);
      h += '<line x1="0" y1="' + y + '" x2="' + L.W + '" y2="' + y + '" class="cab"/><line x1="0" y1="' + (y - 1.2) + '" x2="' + L.W + '" y2="' + (y - 1.2) + '" class="cab-hi"/>';
    }
    // słupy na końcach lin
    [L.W * 0.035, L.W * 0.965].forEach(x => {
      h += '<rect x="' + (x - 5) + '" y="' + (L.y1 - 4 * L.sp - 18) + '" width="10" height="' + (L.H - (L.y1 - 4 * L.sp - 18)) + '" rx="4" class="pole"/>' +
        '<rect x="' + (x - 16) + '" y="' + (L.y1 - 4 * L.sp - 22) + '" width="32" height="9" rx="4" class="pole"/>';
      for (let i = 0; i < 5; i++) h += '<circle cx="' + x + '" cy="' + (L.y1 - i * L.sp) + '" r="5" class="knob"/>';
    });
    svg.setAttribute('viewBox', '0 0 ' + L.W + ' ' + L.H); svg.innerHTML = h;
    const fl = $('#lnFly');
    fl.style.setProperty('--sp', L.sp + 'px'); $('#lnCol').style.setProperty('--sp', L.sp + 'px');
    if (G.fy == null) G.fy = slotY(L, G.slot);
    if (G.col) lnBuildCol();
    lnFlyLook();
  }
  window.addEventListener('resize', () => { if (G && G.kind === 'lines') linesLayout(); });
  function linesScore() { $('#lnScore').innerHTML = '🚡 <b>' + G.ok + '</b> / ' + G.total; prog(G.wave / G.total); }
  /* wygląd lecącego: zależny od poziomu (zwierzątko → kolorowa główka → czarna główka) */
  function lnFlyLook(reveal) {
    const b = $('#lnFly .ln-body'); if (!b) return;
    if (!G.col) { if (!reveal) b.innerHTML = ''; return; }
    const n = G.col.gap, c = ch(n);
    if (G.lv <= 2 || reveal) b.innerHTML = img(n, reveal ? 'skacze' : 'leci') + (G.lv === 1 || reveal ? '<span class="nl" style="background:' + c.color + '">' + n + '</span>' : '');
    else b.innerHTML = '<i class="ln-head" style="background:' + (G.lv === 3 ? c.color : '#1e293b') + '"></i>';
    $('#lnFly').classList.toggle('head', G.lv > 2 && !reveal);
  }
  function lnBuildCol() {
    const L = G.L, col = G.col, box = $('#lnCol');
    const k = L.sp / 150, w = 184 * k, hh = 160 * k, r = 69 * k;   // wagonik-nuta.webp: środek kulki (72, 91), promień 69; haczyk sięga liny powyżej
    let h = '';
    G.notes.forEach(n => {
      const line = STEP[n] % 2 === 0, x = line ? 0 : r * 1.85, y = slotY(L, n);
      if (n === 'C') h += '<i class="ln-led" style="left:' + (-r * 1.7) + 'px;top:' + y + 'px;width:' + (r * 3.4) + 'px"></i>';
      if (n === col.gap) {
        if (G.lv === 1) h += '<div class="ln-ghost" style="left:' + (x - r) + 'px;top:' + (y - r) + 'px;width:' + (2 * r) + 'px;height:' + (2 * r) + 'px;border-color:' + ch(n).color + '">' + n + '</div>';
        return;
      }
      h += '<div class="ln-wag' + (line ? ' on' : ' hang') + '" data-n="' + n + '" style="left:' + (x - 72 * k) + 'px;top:' + (y - 91 * k) + 'px;width:' + w + 'px;height:' + hh + 'px">' +
        '<img src="ui/wagonik-nuta.webp" alt="">' + (line ? '<i class="clamp l" style="left:' + (72 * k - r - 4) + 'px;top:' + (91 * k) + 'px"></i><i class="clamp r" style="left:' + (72 * k + r - 4) + 'px;top:' + (91 * k) + 'px"></i>' : '<i class="hook" style="left:' + (72 * k) + 'px;top:' + (91 * k - L.sp / 2 - 3) + 'px"></i>') + '</div>';
    });
    box.innerHTML = h;
  }
  function lnSpawn() {
    G.slot = null;                                   // nowe zwierzątko startuje nad liniami
    const pool = G.notes.filter(n => n !== G.lastGap);
    const gap = rnd(pool.length ? pool : G.notes);
    const L = G.L, f = G.wave / Math.max(1, G.total - 1);
    const T = [0, [5.2, 3.8], [4.6, 3.4], [4.6, 3.4], [4.3, 3.1]][G.lv];
    const dur = T[0] + (T[1] - T[0]) * f, x0 = L.W + L.sp;
    G.col = { gap, x: x0, v: (x0 - L.fx) / dur, first: null, res: null, hold: 0 };
    G.lastGap = gap;
    lnBuildCol(); lnFlyLook();
    $('#lnFly').classList.remove('bonk', 'pass');
  }
  function linesStep(dt) {
    linesLayout();
    const L = G.L, col = G.col, fl = $('#lnFly');
    if (!col) {
      G.wait -= dt;
      if (G.wait <= 0) { if (G.wave >= G.total) return linesFinish(); lnSpawn(); }
    } else {
      if (col.hold > 0) { col.hold -= dt; if (col.hold <= 0 && col.res === 'crash') { G.slot = col.gap; hintKey(col.gap); } }
      else col.x -= col.v * dt;
      $('#lnCol').style.transform = 'translateX(' + col.x + 'px)';
      if (!col.res && col.x <= L.fx + L.sp * 0.35) lnResolve();
      if (col.retire && G.t > col.retire) {
        // przejechana kolumna odjeżdża sama, a od razu szykujemy następną falę
        const el = $('#lnCol'); el.removeAttribute('id');
        G.old.push({ el, x: col.x, v: col.v * 1.5 });
        const nc = document.createElement('div'); nc.className = 'ln-col'; nc.id = 'lnCol'; nc.style.setProperty('--sp', L.sp + 'px');
        el.parentNode.insertBefore(nc, $('#lnFly'));
        G.col = null; G.wave++; G.wait = 0.45; linesScore();
      }
    }
    G.old = G.old.filter(o => { o.x -= o.v * dt; o.el.style.transform = 'translateX(' + o.x + 'px)'; if (o.x < -L.sp * 3) { o.el.remove(); return false; } return true; });
    const ty = slotY(L, G.slot);
    G.fy += (ty - G.fy) * Math.min(1, dt * 13);
    fl.style.transform = 'translate(' + L.fx + 'px,' + G.fy + 'px)';
    fl.classList.toggle('led', G.slot === 'C' && Math.abs(G.fy - ty) < L.sp * 0.3);
    fl.classList.toggle('wait', !G.slot);
  }
  function lnResolve() {
    const col = G.col, L = G.L, fl = $('#lnFly');
    if (G.slot === col.gap) {
      col.res = 'pass'; G.ok++; col.retire = G.t + 0.35;
      const clean = col.first === col.gap;
      if (clean) G.perfect++; else if (col.first) G.fix++;
      SqAudio.note(col.gap, 0.9, 0, 0.3);
      fl.classList.add('pass');
      if (G.lv > 2) { lnFlyLook(true); setTimeout(() => { if (G && G.kind === 'lines') lnFlyLook(); }, 700); }
      popText(L.fx + L.sp * 1.4, G.fy - L.sp, clean ? rnd(['Brawo!', 'Super!', 'Idealnie!']) : 'Udało się!', clean ? 'good' : 'ok');
    } else {
      col.res = 'crash'; G.crash++; col.hold = 0.75; col.retire = G.t + 1.5;
      SqAudio.bump();
      const w = G.slot && $('#lnCol .ln-wag[data-n="' + G.slot + '"]'); if (w) { w.classList.remove('hit'); void w.offsetWidth; w.classList.add('hit'); }
      fl.classList.remove('bonk'); void fl.offsetWidth; fl.classList.add('bonk');
      if (G.lv <= 2) setPose(fl.querySelector('img'), col.gap, 'ups', 700);
      popText(L.fx + L.sp, G.fy + L.sp * (G.slot ? -1 : 1.2), (G.slot ? 'Bęc! ' : 'Nie zdążyło! ') + 'Miejsce ' + col.gap + ' jest tutaj', 'bad');
    }
    linesScore();
  }
  function linesPress(n, src) {
    if (!G.notes.includes(n) || !G.L) return;
    const col = G.col;
    if (col && !col.res) { if (!col.first) col.first = n; if (n !== col.gap) flashKey(n, 'bad'); }
    if (col && col.res === 'crash') return;          // po zderzeniu sami pokazujemy właściwe miejsce
    G.slot = n;
  }
  function linesFinish() {
    const err = G.crash + G.fix * 0.5;
    const stars = err <= 1 ? 3 : err <= 3 ? 2 : err <= G.total / 2 ? 1 : 0;
    finishStation(stars, 'Przeloty bez zderzenia: <b>' + (G.total - G.crash) + '</b> z ' + G.total + ' · od razu dobrze: ' + G.perfect +
      '<br><small>C — dodana linia · E — 1. linia · G — 2. linia · H — 3. linia</small>');
  }

  /* ───────── KRZESEŁKA ─────────
     Wsiadamy do kolejki krzesełkowej: każde krzesełko wisi osobno na linie (jak wyciąg narciarski) i jedzie
     ciągle, nie zatrzymuje się. Zwierzątka czekają w kolejce na peronie, pomieszane. Trzeba je wsadzać
     PO KOLEI — najpierw od C w górę, potem od końca (od H/G w dół) — naciskając klawisz tego, kto ma teraz wsiąść,
     dokładnie wtedy, gdy krzesełko przejeżdża nad peronem (kółko się zamyka). */
  const SEAT_COL = ['#ef4444', '#0ea5e9', '#f59e0b', '#10b981', '#a855f7', '#f97316', '#14b8a6'];
  function startChairs(s) {
    stage.innerHTML = '<div class="mg-scene chair-scene"><svg class="ch-svg" id="chSvg"></svg><div class="ch-plat" id="chPlat"><i></i></div>' +
      '<div class="ch-spot" id="chSpot"></div><div class="ch-queue" id="chQ"></div><div class="ch-chairs" id="chC"></div>' +
      '<div class="ch-sign" id="chSign"></div><div class="mg-score" id="chScore"></div></div>';
    const up = G.notes.slice();
    Object.assign(G, { kind: 'chairs', rounds: [up, up.slice().reverse()], round: 0, pos: 0, chairs: [], spawn: 0.4, made: 0,
      P: G.notes.length >= 7 ? 2.25 : 2.6, seated: 0, total: up.length * 2, err: 0, perfect: 0, pause: 2.4, queue: [], end: 0 });
    chairsLayout(true); chairsQueue(); chairsSign(); chairsScore();
    loop(chairsStep);
  }
  function chGeo() {
    const g = geo(), W = g.W, H = g.H;
    const cw = Math.min(H * 0.2, W * 0.22), yA = H * 0.4;
    const P0 = { x: -cw * 1.2, y: yA }, P1 = { x: W * 0.5, y: yA }, P2 = { x: W + cw * 1.5, y: -cw * 2.4 };
    const l1 = P1.x - P0.x, l2 = Math.hypot(P2.x - P1.x, P2.y - P1.y);
    const plat = yA + cw * 1.62, bx = W * 0.36;
    return { W, H, cw, yA, P0, P1, P2, l1, len: l1 + l2, plat, bx, sB: bx - P0.x, v: Math.max(W * 0.3, cw * 1.7) / G.P };
  }
  function chAt(C, s) {
    if (s <= C.l1) return { x: C.P0.x + s, y: C.yA };
    const f = (s - C.l1) / (C.len - C.l1);
    return { x: C.P1.x + (C.P2.x - C.P1.x) * f, y: C.P1.y + (C.P2.y - C.P1.y) * f };
  }
  function chairsLayout(force) {
    const svg = $('#chSvg'); if (!svg) return;
    const g = geo();
    if (!force && G._cw === g.W && G._ch === g.H) return; G._cw = g.W; G._ch = g.H;
    const C = G.C = chGeo();
    svg.setAttribute('viewBox', '0 0 ' + C.W + ' ' + C.H);
    const rope = 'M' + C.P0.x + ' ' + C.yA + ' L' + C.P1.x + ' ' + C.yA + ' L' + C.P2.x + ' ' + C.P2.y;
    svg.innerHTML =
      '<rect x="' + (C.P1.x - 7) + '" y="' + (C.yA - 6) + '" width="14" height="' + (C.H - C.yA) + '" rx="5" class="pole"/>' +
      '<rect x="' + (C.P1.x - 26) + '" y="' + (C.yA - 12) + '" width="52" height="12" rx="5" class="pole"/>' +
      '<circle cx="' + C.P1.x + '" cy="' + C.yA + '" r="10" class="wheel"/>' +
      '<path d="' + rope + '" class="rope"/><path d="' + rope + '" class="rope-hi"/>';
    const pl = $('#chPlat'); pl.style.top = C.plat + 'px'; pl.style.width = (C.bx + C.cw * 0.9) + 'px';
    const sp = $('#chSpot'); sp.style.left = C.bx + 'px'; sp.style.top = C.plat + 'px'; sp.style.width = (C.cw * 1.1) + 'px';
    $('#chC').style.setProperty('--cw', C.cw + 'px'); $('#chQ').style.setProperty('--cw', C.cw + 'px');
    chairsQueue();
  }
  window.addEventListener('resize', () => { if (G && G.kind === 'chairs') chairsLayout(); });
  function chairsScore() { $('#chScore').innerHTML = '🚡 <b>' + G.seated + '</b> / ' + G.total; prog(G.seated / G.total); }
  function chairsSign() {
    const seq = G.rounds[G.round];
    $('#chSign').innerHTML = '<b>' + (G.round === 0 ? 'Po kolei w górę' : 'Teraz od końca') + '</b><span>' + seq[0] + ' → ' + seq[seq.length - 1] + '</span>';
  }
  function chairsQueue(fresh) {
    const C = G.C, q = $('#chQ'); if (!C || !q) return;
    if (fresh || !G.queue.length && G.pos === 0) { G.queue = G.rounds[G.round].slice(); for (let i = G.queue.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [G.queue[i], G.queue[j]] = [G.queue[j], G.queue[i]]; } }
    const room = C.bx - C.cw * 0.7, n = G.queue.length, step = Math.min(C.cw * 0.95, room / Math.max(1, n));
    q.innerHTML = G.queue.map((k, i) => {
      const back = i % 2 === 1 && step < C.cw * 0.8;
      return '<div class="ch-wait' + (back ? ' back' : '') + '" data-n="' + k + '" style="left:' + (C.cw * 0.15 + i * step) + 'px;top:' + (C.plat - (back ? C.cw * 0.12 : 0)) + 'px">' + img(k) + '</div>';
    }).join('');
  }
  function chairsStep(dt) {
    chairsLayout();
    const C = G.C, box = $('#chC');
    const need = G.rounds[G.round] && G.rounds[G.round][G.pos];
    if (G.pause > 0) {
      G.pause -= dt;
    } else if (need && G.queue.length) {
      G.spawn -= dt;
      if (G.spawn <= 0) {
        G.spawn += G.P;
        const d = document.createElement('div'); d.className = 'chair';
        const c = SEAT_COL[G.made++ % SEAT_COL.length];
        d.innerHTML = '<svg class="ch-back" viewBox="0 0 100 180"><rect x="42" y="-5" width="16" height="12" rx="3" fill="#334155"/><path d="M50 4 V118" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>' +
          '<path d="M50 60 H22 V150 M50 60 H78 V150" stroke="#94a3b8" stroke-width="4" fill="none" stroke-linecap="round"/>' +
          '<rect x="20" y="92" width="60" height="52" rx="10" fill="' + c + '"/></svg><div class="ch-ride"></div>' +
          '<svg class="ch-front" viewBox="0 0 100 180"><rect x="12" y="142" width="76" height="13" rx="6" fill="' + c + '" stroke="rgba(0,0,0,.18)" stroke-width="2"/>' +
          '<path d="M16 118 H84" stroke="#475569" stroke-width="4" stroke-linecap="round"/><path d="M30 155 V170 H70 V155" stroke="#64748b" stroke-width="3" fill="none"/></svg><i class="ch-ring"></i>';
        box.appendChild(d);
        G.chairs.push({ s: 0, el: d, n: null, tried: false, gone: false });
      }
    }
    const win = C.v * 0.5;
    G.chairs.forEach(c => {
      c.s += C.v * dt;
      const p = chAt(C, c.s);
      c.el.style.transform = 'translate(' + (p.x - C.cw / 2) + 'px,' + p.y + 'px)';
      const dd = c.s - C.sB;
      const ring = c.el.querySelector('.ch-ring');
      if (!c.n && !c.tried && dd > -win * 2.2 && dd < win) { ring.style.opacity = 1; ring.style.transform = 'scale(' + (1 + Math.max(0, -dd) / win * 0.9) + ')'; }
      else ring.style.opacity = 0;
      if (!c.n && !c.tried && !c.gone && dd > win) {
        c.gone = true;
        if (G.queue.length && G.pause <= 0) { G.err += 0.5; popText(C.bx, C.plat - C.cw * 1.3, 'Pojechało puste!', 'meh'); hintKey(need); }
      }
      if (c.s > C.len + C.cw) { c.el.remove(); c.dead = true; }
    });
    G.chairs = G.chairs.filter(c => !c.dead);
    if (G.end && G.t > G.end) chairsFinish();
  }
  function chairsPress(n, src) {
    if (!G.notes.includes(n) || !G.C) return;
    const C = G.C, need = G.rounds[G.round] && G.rounds[G.round][G.pos];
    if (!need) return;
    const lag = src === 'mic' ? MIC_LAG * C.v : 0, win = C.v * 0.5;
    const c = G.chairs.find(c => !c.n && !c.tried && Math.abs(c.s - lag - C.sB) <= win);
    const w = $('#chQ .ch-wait[data-n="' + n + '"]');
    if (!c) {
      const soon = G.chairs.some(c => !c.n && !c.tried && c.s < C.sB);
      if (soon) popText(C.bx, C.plat - C.cw * 1.3, 'Poczekaj na krzesełko…', 'meh');
      return;
    }
    c.tried = true;
    if (n !== need) {
      G.err++; SqAudio.oops();
      if (w) { w.classList.remove('nope'); void w.offsetWidth; w.classList.add('nope'); setPose(w.querySelector('img'), n, 'ups', 800); }
      popText(C.bx, C.plat - C.cw * 1.3, (w ? 'Jeszcze nie ' + n + '!' : 'Ups!') + ' Teraz ' + need, 'bad');
      hintKey(need);
      return;
    }
    c.n = n;
    const exact = Math.abs(c.s - lag - C.sB) < win * 0.4;
    if (exact) G.perfect++;
    c.el.querySelector('.ch-ride').innerHTML = img(n, 'skacze');
    c.el.classList.add('full');
    setTimeout(() => { const im = c.el.querySelector('.ch-ride img'); if (im) im.src = poseImg(n, 'stoi'); }, 650);
    G.queue = G.queue.filter(k => k !== n); chairsQueue();
    SqAudio.note(n, 0.9, 0, 0.32);
    popText(C.bx, C.plat - C.cw * 1.4, exact ? rnd(['Idealnie!', 'Hop!', 'Super!']) : 'Hop, na krzesełko!', exact ? 'good' : 'ok');
    G.pos++; G.seated++; chairsScore();
    if (G.pos >= G.rounds[G.round].length) {
      G.round++; G.pos = 0;
      if (G.round >= G.rounds.length) { G.end = G.t + 2.6; return; }
      G.pause = 3.2; G.spawn = 0.2;
      setTimeout(() => {
        if (!G || G.kind !== 'chairs' || G.done) return;
        chairsSign(); chairsQueue(true);
        popText(geo().W / 2, geo().H * 0.22, 'Jeszcze raz — od końca!', 'ok');
        const sg = $('#chSign'); sg.classList.remove('flash'); void sg.offsetWidth; sg.classList.add('flash');
      }, 1500);
    }
  }
  function chairsFinish() {
    if (!G || G.done) return;
    const stars = G.err <= 1 ? 3 : G.err <= 3 ? 2 : 1;
    finishStation(stars, 'Wsiadło po kolei: <b>' + G.seated + '</b> z ' + G.total + ' · idealnie w czas: ' + G.perfect + ' · pomyłki: ' + G.err);
  }
  return api;
})();
