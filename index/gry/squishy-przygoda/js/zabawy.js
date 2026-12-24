/* ══ Squishy Przygoda — ping-pong i skakanka ══
   Obie zabawy mają wspólną gromadkę: jedno zwierzątko gra, a reszta czeka na swoją kolej, kibicuje i widać, jak się zamienia.
   Rejestrują się w minigry.js przez MG.add. Czas liczony jest z G.t (pauza zatrzymuje wszystko). */
'use strict';
(() => {
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = u => u * u * (3 - 2 * u);
  const toward = (v, to, rate, dt) => v + (to - v) * (1 - Math.exp(-rate * dt));      // płynne dochodzenie do celu
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const color = n => (ch(n) || {}).color || '#64748b';
  let T = null;                                                                       // narzędzia z minigry.js

  /* ═════════ GROMADKA ═════════ */
  /* w którą stronę patrzy zwierzątko na zwykłych obrazkach; w pozie „kreci” wszystkie patrzą w prawo */
  const FACE = { C: 'L', D: 'L', E: 'R', F: 'L', G: 'L', A: 'L', H: 'L' };
  /* poza „kreci”: proporcje obrazka i miejsce zaciśniętej łapki (ułamek szerokości, wysokości) */
  const FIST = { C: [0.775, 0.937, 0.533], D: [0.798, 0.978, 0.552], E: [0.884, 0.611, 0.63], F: [0.818, 0.935, 0.576], G: [0.782, 0.927, 0.544], A: [0.786, 0.939, 0.584], H: [0.595, 0.86, 0.665] };
  const reach = n => (FIST[n][1] - 0.5) * FIST[n][0];                                 // jak daleko od środka jest łapka (w wielkościach zwierzątka)
  const loaded = {};                                                                  // obrazki trzymamy w pamięci, żeby pozy zmieniały się bez mrugnięcia
  function troop(world, notes) {
    return notes.map((n, i) => {
      ['stoi', 'kreci', 'skacze', 'leci', 'ups', 'mrug', 'spiewa', 'zdziwiony'].forEach(p => { const k = n + p; if (!loaded[k]) { loaded[k] = new Image(); loaded[k].src = poseImg(n, p); } });
      const e = document.createElement('div'); e.className = 'zb-act';
      e.innerHTML = '<i class="sh"></i><div class="bd"><img alt="" src="' + poseImg(n, 'stoi') + '"><i class="zb-pad"></i></div><b style="background:' + color(n) + '">' + n + '</b>';
      world.appendChild(e);
      return { n, el: e, bd: e.querySelector('.bd'), img: e.querySelector('img'), sh: e.firstChild, pad: e.querySelector('.zb-pad'), x: 0, y: 0, s: 100, dir: 'R', pose: 'stoi',
        ph: i * 1.7, idle: 1 + Math.random() * 3, mood: null, mv: null, turns: 0, lift: 0, rot: 0, sq: 1, padRot: 0 };
    });
  }
  const at = (g, spot) => g.act.find(o => o.at === spot);
  function pose(o, p, dir) {
    if (o.pose !== p) { o.pose = p; o.img.src = poseImg(o.n, p); }
    if (dir) o.dir = dir;
    o.img.style.transform = (p === 'kreci' ? 'R' : FACE[o.n]) !== o.dir ? 'scaleX(-1)' : '';
  }
  /* bieg na nowe miejsce po łuku (bend: ile w dół ekranu, w wielkościach zwierzątka; via: konkretny punkt po drodze) */
  function run(g, o, spot, d, opt = {}) {
    o.at = spot; o.mood = null; o.el.classList.remove('on');
    const b = g.spot(o), a = [o.x, o.y, o.s];
    o.mv = { a, b, c: opt.via || [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2 * (opt.bend || 0) * g.L.s], t: 0, d, then: opt.then };
  }
  const put = (o, p) => { o.x = p[0]; o.y = p[1]; o.s = p[2]; };
  /* chwilowa mina (kibicowanie, zdziwienie), hop: ile razy przy niej podskoczy */
  const feel = (o, p, d, hop = 0, wait = 0) => { if (!o.mv) o.mood = { p, d, hop, t: -wait }; };
  /* czekające zwierzątka żyją: kołyszą się, mrugają, podśpiewują, podskakują i rozglądają się */
  function waiting(g, o, dt, dir) {
    const m = o.mood;
    if (m) {
      m.t += dt;
      if (m.t >= 0) { pose(o, m.p, dir); if (m.hop) { const k = (m.t / m.d * m.hop) % 1; o.lift = 4 * k * (1 - k) * 0.2 * o.s; } }
      if (m.t >= m.d) o.mood = null;
      return;
    }
    o.rot = Math.sin(g.t * 1.8 + o.ph) * 2.6; o.sq = 1 + 0.014 * Math.sin(g.t * 2.6 + o.ph);
    pose(o, 'stoi', o.look || dir);
    if ((o.idle -= dt) > 0) return;
    o.idle = 1.4 + Math.random() * 3; o.look = null;
    const r = Math.random();
    if (r < 0.4) feel(o, 'mrug', 0.16); else if (r < 0.62) feel(o, 'spiewa', 1.1); else if (r < 0.82) feel(o, 'skacze', 0.5, 1); else o.look = dir === 'R' ? 'L' : 'R';
  }
  /* jedna klatka zwierzątka: ruch po łuku i narysowanie */
  function show(g, o, dt) {
    if (o.mv) {
      const m = o.mv, px = o.x; m.t = Math.min(1, m.t + dt / m.d);
      const u = ease(m.t), v = 1 - u;
      for (let i = 0; i < 2; i++) o['xy'[i]] = v * v * m.a[i] + 2 * v * u * m.c[i] + u * u * m.b[i];
      o.s = mix(m.a[2], m.b[2], u);
      const st = m.t * m.d * 11; o.lift = Math.abs(Math.sin(st)) * 0.09 * o.s; o.rot = Math.sin(st) * 5; o.sq = 1;
      pose(o, 'leci', Math.abs(o.x - px) > 0.05 ? (o.x > px ? 'R' : 'L') : o.dir);
      if (m.t >= 1) { o.mv = null; o.rot = o.lift = 0; if (m.then) m.then(); }
    }
    const S = g.L.base, k = o.s / S;
    o.el.style.transform = 'translate(' + (o.x - o.s / 2).toFixed(2) + 'px,' + (o.y - o.s).toFixed(2) + 'px) scale(' + k.toFixed(4) + ')'; o.el.style.zIndex = Math.round(o.y);
    o.bd.style.transform = 'translateY(' + (-o.lift / k).toFixed(2) + 'px) rotate(' + o.rot.toFixed(2) + 'deg) scale(' + (2 - o.sq).toFixed(4) + ',' + o.sq.toFixed(4) + ')';
    const h = clamp(o.lift / (0.6 * o.s), 0, 1); o.sh.style.opacity = (1 - 0.55 * h).toFixed(2); o.sh.style.transform = 'scale(' + (1 - 0.3 * h).toFixed(3) + ')';
  }
  /* miejsce łapki na ekranie, razem z przechyłem i podskokiem ciała */
  function fist(o) {
    const sd = o.dir === 'L' ? -1 : 1, dx = sd * reach(o.n) * o.s, dy = -(1 - FIST[o.n][2]) * o.s, r = o.rot * Math.PI / 180;
    return [o.x + dx * Math.cos(r) - dy * Math.sin(r), o.y - o.lift + dx * Math.sin(r) + dy * Math.cos(r)];
  }
  /* zdarzenia odłożone na później — w czasie gry */
  const later = (g, s, f) => g.ev.push({ t: g.t + s, f });
  function events(g) { const due = g.ev.filter(e => g.t >= e.t); if (due.length) { g.ev = g.ev.filter(e => g.t < e.t); due.forEach(e => e.f()); } }
  /* nowy rozmiar sceny: przelicza miejsca i przestawia gromadkę */
  function relayout(g, layout) {
    const { W, H } = T.geo(); if (g.L && g.L.W === W && g.L.H === H) return;
    layout(g, W, H);
    g.act.forEach(o => { o.el.style.width = o.el.style.height = g.L.base + 'px'; const p = g.spot(o); if (o.mv) o.mv.b = p; else put(o, p); });
  }

  /* ═════════ SKAKANKA ═════════
     Dwa zwierzątka kręcą skakanką, trzecie skacze, a reszta stoi w kolejce. Na starcie skakanka leży za skaczącym;
     po odliczaniu „Hop!” zatacza koło (w górę za plecami, nad głową, w dół przed nim) — i gdy wraca na ziemię, trzeba nacisnąć klawisz skaczącego.
     Po kilku skokach z rzędu jest zmiana: pierwszy z kolejki wchodzi do środka, ten, kto skakał, bierze rączkę skakanki,
     a ten, kto ją kręcił, idzie na koniec kolejki. 3 szanse (odnawiają się przy zmianie), gra na rekord. */
  const TILT = 0.2;                     // na ile widać scenę z góry: głębokość przesuwa punkt w dół ekranu
  const HANDLE = 0.24, SAG = 0.36;      // długość rączki i zwis sznurka (w wielkościach zwierzątka) — stałe, więc skakanka się nie rozciąga
  const HAND_X = 0.92, REST = 0.16;     // łapka kręcącego od środka; kąt, pod którym skakanka spoczywa za skaczącym
  const swapAfter = g => g.act.length > 3 ? 6 : 8;
  const jumpDur = g => Math.min(0.56, g.period * 0.6);
  const airborne = (g, t) => t > g.jumpAt + 0.03 && t < g.jumpAt + jumpDur(g) - 0.02;

  function jumpLayout(g, W, H) {
    const q = g.act.length - 3, tail = q ? 0.68 + q * 0.5 : 0;                        // szerokość kolejki po lewej
    const sWide = Math.min(0.4 * H, 300, W / (3.5 + tail)), sTall = Math.min(0.4 * H, 300, W / 3.5), wide = sWide > 0.72 * sTall;
    const s = wide ? sWide : sTall, gy = H * (H < 260 ? 0.9 : 0.85), cx = wide ? Math.max(W / 2, (1.75 + tail) * s) : W / 2;
    g.L = { W, H, s, gy, cx, wide, base: s };
    const rowS = Math.min(0.66 * s, W / (q + 0.4)), rowY = gy - 1.16 * s;             // wąski ekran: kolejka czeka rzędem z tyłu, na łące
    g.spot = o => {
      const i = o.at[0] === 'Q' ? +o.at[1] : -1;
      if (i >= 0) return wide ? [cx - (2.05 + i * 0.5) * s, gy - (0.1 + 0.03 * i) * s, 0.74 * s] : [W / 2 + (i - (q - 1) / 2) * rowS * 1.02, rowY, rowS];
      if (o.at === 'J') return [cx, gy, 0.85 * s];
      const sd = o.at === 'L' ? -1 : 1; return [cx + sd * (HAND_X + reach(o.n)) * s, gy, s];
    };
    const px = (e, x, y, w, h) => { e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.width = w + 'px'; e.style.height = h + 'px'; };
    px($('#jSpot'), cx - 0.62 * s, gy - 0.1 * s, 1.24 * s, 0.24 * s);
    const r = Math.min(2, window.devicePixelRatio || 1), box = g.box = { x: cx - 1.3 * s, y: gy - 1.5 * s, w: 2.6 * s, h: 1.85 * s, r };
    ['#rBack', '#rFront'].forEach((id, i) => { const c = $(id); px(c, box.x, box.y, box.w, box.h); c.width = Math.round(box.w * r); c.height = Math.round(box.h * r); c.style.zIndex = Math.round(gy) + (i ? 2 : -2); });
  }
  function jumpStart(s, tools) {
    T = tools;
    stage.innerHTML = '<div class="mg-scene jump-scene"><div class="zb-world" id="zbW"><i class="jump-spot" id="jSpot"></i><canvas class="zb-rope" id="rBack"></canvas><canvas class="zb-rope" id="rFront"></canvas></div>' +
      '<div class="mg-score" id="jScore"></div><div class="jump-lives" id="jLives"></div></div>';
    ST.records = ST.records || {};
    const from = (s.cont && s.cont.count) || 0;                                       // „Wróć do rozgrywki”: podskoki liczą się dalej
    const act = troop($('#zbW'), G.notes); act.forEach((o, i) => { o.at = ['J', 'L', 'R'][i] || 'Q' + (i - 3); });
    Object.assign(G, { kind: 'jump', act, ev: [], cd: [], count: from, from, lives: 3, period: [1.6, 1.45, 1.3][s.ch] || 1.5, spin: 1.45, phi: REST, w: 0, next: TAU, still: 9, amp: 0,
      mode: 'count', side: 'L', sinceSwap: 0, jumpAt: -9, landAt: -9, pauseUntil: 99, record: ST.records[s.id] || 0, L: null, hand: { L: { h: 1 }, R: { h: 1 } } });
    relayout(G, jumpLayout);
    countdown(G, 3, 0.9); jumpScore(G); jumpHello(G, 'Skaczę ja — ' + esc(ch(at(G, 'J').n).name) + '!');
    T.loop(jumpStep);
  }
  function jumpHello(g, text) {
    const o = at(g, 'J'); o.el.classList.add('on'); hintKey(o.n);
    later(g, 0.3, () => bubble(o.el, text + ' Klawisz <b>' + o.n + '</b>', 1800, { tag: 'jump' }));
  }
  /* skakanka leży na ziemi; odliczanie, a na „Hop!” rusza (najpierw wolniej) */
  function countdown(g, from, delay) {
    const step = 0.6, t0 = g.t + delay; g.mode = 'count'; g.spin = 1.45; g.cd = [];
    for (let i = 0; i < from; i++) g.cd.push({ t: t0 + i * step, txt: String(from - i) });
    g.cd.push({ t: t0 + from * step, txt: 'Hop!', go: true }); g.pauseUntil = t0 + from * step;
    if (!SqInst.padOn()) SqInst.padChord('C');                                        // tło gra dalej — bez nowego, głośnego wejścia akordu
  }
  function jumpScore(g) {
    $('#jScore').innerHTML = '🪢 <b>' + g.count + '</b>' + (g.record ? ' <small>rekord: ' + Math.max(g.record, g.count - g.from) + '</small>' : '');
    $('#jLives').innerHTML = [0, 1, 2].map(i => '<span class="' + (i < g.lives ? '' : 'off') + '">❤</span>').join('');
    T.prog(Math.min(1, (g.count - g.from) / 45));
  }
  /* skakanka przestaje się kręcić i dobuja do końca, zamiast stanąć w miejscu */
  function settle(g) { g.still = 0; g.amp = Math.min(0.75, g.w / 7); g.w = 0; g.bottom = Math.round(g.phi / TAU) * TAU; }

  function jumpStep(dt) {
    const g = G; relayout(g, jumpLayout); events(g);
    g.cd.forEach(c => { if (!c.shown && g.t >= c.t) { c.shown = true; T.popText(g.L.cx, g.L.H * 0.3, c.txt, 'cd' + (c.go ? ' good' : '')); SqInst.harp(c.go ? 79 : 72, 0, 0.08); } });
    if (g.mode === 'count' && g.t >= g.pauseUntil) { g.mode = 'spin'; g.next = (Math.round(g.phi / TAU) + 1) * TAU; }
    if (g.mode === 'spin') {
      g.w = toward(g.w, TAU / (g.period * g.spin), 6, dt); g.phi += g.w * dt;
      if (g.phi >= g.next) { g.next += TAU; ropeDown(g); }
    } else if (g.still < 4) {
      g.still += dt; const e = Math.exp(-3 * g.still);
      g.phi = g.bottom + (g.mode === 'trip' ? -0.6 * g.amp * e * Math.abs(Math.sin(6 * g.still)) : g.amp * e * Math.sin(7 * g.still) + REST * (1 - e));
    }
    if (g.mode === 'swap' && !g.ev.length && !g.act.some(o => o.mv)) swapped(g);
    jumpActors(g, dt); ropeHands(g, dt); ropeDraw(g);
    const left = (g.next - g.phi) / TAU * g.period * g.spin;                          // podpowiedź: plamka pod nogami świeci, gdy trzeba skakać
    $('#jSpot').style.opacity = g.mode === 'spin' && left < 0.45 ? (1 - left / 0.45 * 0.6).toFixed(2) : '0.15';
  }
  function jumpActors(g, dt) {
    const turning = g.mode === 'spin' ? 1 : 0, c = Math.cos(g.phi);
    g.act.forEach(o => {
      if (!o.mv) {
        o.lift = o.rot = 0; o.sq = 1;
        if (o.at === 'J') {
          const u = (g.t - g.jumpAt) / jumpDur(g), hop = (g.t - (g.hopAt || -9)) / 0.4;
          if (g.mode === 'trip') { pose(o, 'ups', FACE[o.n]); o.tilt = toward(o.tilt || 0, -11, 14, dt); }
          else {
            o.tilt = toward(o.tilt || 0, 0, 10, dt);
            if (u >= 0 && u <= 1) { pose(o, 'skacze', FACE[o.n]); o.lift = 4 * u * (1 - u) * 0.42 * g.L.s; o.sq = 1 + 0.05 * Math.sin(Math.PI * u); g.landAt = g.t; }
            else if (hop >= 0 && hop <= 1) o.lift = 4 * hop * (1 - hop) * 0.14 * g.L.s;  // po potknięciu przestępuje skakankę
            else {
              const l = (g.t - g.landAt) / 0.18; pose(o, 'stoi', FACE[o.n]);
              o.sq = l < 1 ? 1 - 0.09 * Math.sin(Math.PI * l) : 1 + 0.014 * Math.sin(g.t * 3);  // miękkie lądowanie, potem oddech
            }
          }
          o.rot = o.tilt;
        } else if (o.at === 'L' || o.at === 'R') {                                    // kręcący: całe ciało pracuje razem z łapką
          const sd = o.at === 'L' ? 1 : -1; pose(o, 'kreci', sd > 0 ? 'R' : 'L');
          o.work = toward(o.work || 0, turning, 5, dt);
          o.lift = (0.022 - 0.022 * c) * o.s * o.work; o.rot = sd * (3.4 * Math.sin(g.phi) - 1.5 * c) * o.work; o.sq = 1 - 0.018 * c * o.work;
        } else waiting(g, o, dt, g.L.wide || o.x < g.L.cx ? 'R' : 'L');
      }
      show(g, o, dt);
    });
  }
  const queue = g => g.act.filter(o => o.at[0] === 'Q').sort((a, b) => a.at < b.at ? -1 : 1);

  /* skakanka uderzyła o ziemię: ktoś jest w powietrzu — skok zaliczony, stoi — potknięcie */
  function ropeDown(g) {
    // harfa: bas, gdy skakanka uderza o ziemię, i rozłożony akord przez cały obrót
    g.turns = (g.turns || 0) + 1; g.spin = Math.max(1, g.spin - 0.25);                 // skakanka nabiera tempa
    const cname = SqInst.PROG[Math.floor(g.turns / 2) % SqInst.PROG.length], hc = SqInst.CH[cname].harp, per = g.period * g.spin;
    SqInst.padChord(cname); SqInst.harp(hc[0] + 12, 0, 0.1);
    if (!airborne(g, g.t)) { trip(g); return; }
    g.count++; g.sinceSwap++; g.period = Math.max(0.72, g.period * 0.985);
    SqAudio.pop();
    if (g.count - g.from === g.record + 1 && g.record > 0) kibicSay('Nowy rekord!');
    else if (g.count % 10 === 0) { kibicSay(rnd(['Ale skacze!', 'Hop, hop, hop!', 'Brawo!'])); queue(g).forEach((o, i) => feel(o, 'skacze', 0.9, 2, i * 0.09)); }
    if (g.sinceSwap >= swapAfter(g)) swap(g); else [hc[3], hc[4], hc[5]].forEach((m, i) => SqInst.harp(m, per * (i + 1) / 4, 0.06));
    jumpScore(g);
  }
  function trip(g) {
    g.lives--; g.wrong++; g.sinceSwap = 0; g.mode = 'trip'; settle(g);
    stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
    if (!g.useMic) SqAudio.bump();
    jumpScore(g); queue(g).forEach((o, i) => feel(o, 'zdziwiony', 1, 0, i * 0.06));
    bubble(at(g, 'J').el, g.lives > 0 ? rnd(['Ups! Skakanka się zaplątała!', 'Ojej! Jeszcze raz!']) : 'Koniec skakania!', 1300, { tag: 'jump' });
    later(g, 1.3, () => {
      if (g.lives <= 0) { jumpFinish(g); return; }
      g.period = Math.min(g.period * 1.08, [1.6, 1.45, 1.3][g.st.ch] || 1.5);          // po potknięciu odrobinę wolniej
      g.hopAt = g.t; g.amp = 0; g.still = 0; countdown(g, 2, 0.35);
    });
  }
  /* zmiana: kolejka → środek → kręcenie skakanką → koniec kolejki (raz lewa, raz prawa strona) */
  function swap(g) {
    g.mode = 'swap'; g.sinceSwap = 0; settle(g);
    const side = g.side, J = at(g, 'J'), H = at(g, side), Q = queue(g), N = Q[0]; g.side = side === 'L' ? 'R' : 'L';
    later(g, 0.45, () => {
      bubble(J.el, 'Zmiana! Teraz ja pokręcę!', 1200, { tag: 'jump' });
      const s = g.L.s, far = (o, p) => clamp(Math.abs(o.x - p) / (2.1 * s), 0.6, 1.7);
      if (N) {
        run(g, H, 'Q' + (Q.length - 1), 0.1, { bend: g.L.wide ? -0.34 : 0 }); H.mv.d = far(H, H.mv.b[0]);
        Q.slice(1).forEach((o, i) => run(g, o, 'Q' + i, 0.7));
        later(g, 0.35, () => { bubble(N.el, 'Moja kolej!', 1000, { tag: 'next' }); run(g, N, 'J', far(N, g.L.cx), { bend: g.L.wide ? 0.2 : 0 }); });
      } else run(g, H, 'J', 0.9, { bend: -0.22 });
      later(g, 0.15, () => run(g, J, side, 0.85, { bend: 0.16 }));
    });
  }
  function swapped(g) {
    const refill = g.lives < 3, J = at(g, 'J'); g.lives = 3; g.jumpAt = -9;             // nowy skoczek = znowu trzy serduszka
    jumpScore(g);
    if (refill) { const lv = $('#jLives'); lv.classList.remove('refill'); void lv.offsetWidth; lv.classList.add('refill'); }
    countdown(g, 2, 0.7); jumpHello(g, 'Teraz skacze ' + esc(ch(J.n).name) + '!');
  }

  /* końce skakanki: w łapkach kręcących, a podczas zmiany odłożone na trawę */
  function ropeHands(g, dt) {
    const { s, cx, gy } = g.L, lead = 0.3 * clamp(g.w / 4, 0, 1), a = g.phi + lead;     // łapki lekko wyprzedzają środek sznurka
    ['L', 'R'].forEach(k => {
      const h = g.hand[k], o = at(g, k), sd = k === 'L' ? 1 : -1, held = o && !o.mv;
      if (held) { const f = fist(o); h.x = f[0]; h.y = f[1]; }
      h.h = toward(h.h, held ? 1 : 0, 9, dt);
      const u = ease(clamp(h.h, 0, 1)), dx = 0.8, dy = 0.6 * Math.cos(a), dz = -0.6 * Math.sin(a);   // rączka zatacza stożek
      const bx = mix(cx - sd * 0.98 * s, h.x, u), by = mix(gy + 0.03 * s, h.y, u);
      h.b = [bx, by]; h.p = [bx + sd * HANDLE * s * mix(1, dx, u), by + HANDLE * s * u * (dy + TILT * dz), HANDLE * s * u * dz];
    });
  }
  /* sznurek: łuk o stałej długości, który obraca się w 3D wokół osi między łapkami; środek trochę zostaje w tyle za końcami */
  function ropeDraw(g) {
    const { s, gy } = g.L, B = g.box, A = g.hand.L.p, C = g.hand.R.p, N = 44, lead = 0.42 * clamp(g.w / 4, 0, 1), P = [];
    const lie = clamp(1 - Math.min(g.hand.L.h, g.hand.R.h), 0, 1);
    for (let i = 0; i <= N; i++) {
      const t = i / N, b = (Math.sin(Math.PI * t) + 0.13 * Math.sin(3 * Math.PI * t)) / 0.87, tt = t - 0.045 * Math.sin(TAU * t), a = g.phi + lead * (1 - b), r = SAG * s * b;
      const z = mix(A[2], C[2], t) - r * Math.sin(a) + lie * 0.07 * s * Math.sin(t * 9) * b, y = mix(A[1], C[1], t) + r * Math.cos(a) + TILT * z, floor = gy + TILT * z;
      P.push([mix(A[0], C[0], tt), Math.min(y, floor), z, floor]);
    }
    const [back, front] = ['#rBack', '#rFront'].map(id => { const c = $(id).getContext('2d'); c.setTransform(B.r, 0, 0, B.r, 0, 0); c.clearRect(0, 0, B.w, B.h); c.translate(-B.x, -B.y); c.lineCap = 'round'; return c; });
    const w = Math.max(4, 0.047 * s), near = z => 1 + 0.32 * z / (SAG * s), over = i => (P[i][2] + P[i + 1][2]) / 2 > 0 || g.mode === 'trip';
    const seg = (c, i, dy) => { c.beginPath(); c.moveTo(P[i][0], P[i][1] + dy); c.lineTo(P[i + 1][0], P[i + 1][1] + dy); c.stroke(); };
    for (let i = 0; i < N; i++) {                                                     // cień na trawie: im niżej skakanka, tym wyraźniejszy
      back.strokeStyle = 'rgba(60,85,25,' + (0.3 * clamp(1 - (P[i][3] - P[i][1]) / (1.3 * s), 0.12, 1)).toFixed(3) + ')'; back.lineWidth = w * 1.15; back.lineCap = 'butt';
      back.beginPath(); back.moveTo(P[i][0], P[i][3] + w * 0.4); back.lineTo(P[i + 1][0], P[i + 1][3] + w * 0.4); back.stroke();
    }
    back.lineCap = 'round';
    [['#b9554b', 1, 0.13], ['#ec8d80', 0.8, 0], ['rgba(255,214,204,.75)', 0.24, -0.2]].forEach(([col, k, dy]) => {
      for (let i = 0; i < N; i++) { const c = over(i) ? front : back, q = w * near(P[i][2]); c.strokeStyle = col; c.lineWidth = q * k; seg(c, i, dy * q); }
    });
    const M = Math.round(2.05 * s / (0.72 * w));                                      // sploty: zawsze te same miejsca na sznurku
    for (let j = 1; j < M; j++) {
      const f = j / M * N, i = Math.min(N - 1, Math.floor(f)), u = f - i, p = P[i], q = P[i + 1], c = over(i) ? front : back, an = Math.atan2(q[1] - p[1], q[0] - p[0]) + 0.85, k = 0.4 * w * near(p[2]);
      const x = mix(p[0], q[0], u), y = mix(p[1], q[1], u); c.strokeStyle = 'rgba(150,58,48,.5)'; c.lineWidth = Math.max(1, w * 0.15);
      c.beginPath(); c.moveTo(x - Math.cos(an) * k, y - Math.sin(an) * k); c.lineTo(x + Math.cos(an) * k, y + Math.sin(an) * k); c.stroke();
    }
    ['L', 'R'].forEach(k => {                                                         // drewniane rączki wystające z łapek
      const { b, p } = g.hand[k], L = Math.hypot(p[0] - b[0], p[1] - b[1]), c = front, H = 0.075 * s, from = 0.03 * s;
      c.save(); c.translate(b[0], b[1]); c.rotate(Math.atan2(p[1] - b[1], p[0] - b[0]));
      const gr = c.createLinearGradient(0, -H / 2, 0, H / 2); gr.addColorStop(0, '#f7e3c6'); gr.addColorStop(0.55, '#e6c79d'); gr.addColorStop(1, '#bd9467');
      c.fillStyle = gr; c.beginPath(); c.moveTo(from, -H * 0.34); c.quadraticCurveTo(L * 0.55, -H * 0.56, L * 0.9, -H * 0.44); c.quadraticCurveTo(L * 1.06, 0, L * 0.9, H * 0.44); c.quadraticCurveTo(L * 0.55, H * 0.56, from, H * 0.34); c.closePath(); c.fill();
      c.restore();
    });
  }
  function jumpPress(n, src) {
    const g = G, o = at(g, 'J'), t = T.now(src);
    if (g.mode !== 'spin' && g.mode !== 'count') return;
    if (n !== o.n) { flashKey(n, 'bad'); bubble(o.el, 'Skacze ' + esc(ch(o.n).name) + ' — klawisz <b>' + o.n + '</b>!', 1300, { tag: 'jump' }); return; }
    if (airborne(g, t) || t < g.pauseUntil - 0.3) return;
    g.jumpAt = t;
  }
  function jumpFinish(g) {
    const s = g.st, rec = ST.records[s.id] || 0, n = g.count - g.from;                 // rekord i gwiazdki: z jednej rundy
    if (n > rec) { ST.records[s.id] = n; save(); }
    const stars = n >= 40 ? 3 : n >= 22 ? 2 : n >= 8 ? 1 : 0;
    finishStation(stars, 'Podskoki: <b>' + n + '</b>' + (g.from ? ' · razem: ' + g.count : '') + ' · rekord: ' + Math.max(rec, n) + (n > rec && rec > 0 ? ' 🎉 nowy rekord!' : '') +
      '<br><small>⭐ 8 · ⭐⭐ 22 · ⭐⭐⭐ 40 podskoków</small>');
  }
  MG.add('jump', 'skakanka', { start: jumpStart, press: jumpPress });

  /* ═════════ PING-PONG ═════════
     Zwierzątko po drugiej stronie stołu odbija piłeczkę w jego kolorze; trzeba nacisnąć jego klawisz, gdy piłeczka dolatuje do paletki
     (zamyka się kółko). Gramy w obiegankę: kto odbił, wybiega zza stołu, a na jego miejsce wbiega następny z czekających obok. */
  /* obrazek stołu (924×584): linia przy nas, miejsce odbicia po naszej i po ich stronie, szerokość dalekiego brzegu */
  const TABLE = { ar: 924 / 584, near: 0.707, ours: 0.46, theirs: 0.075, far: 0.46 };
  function pongLayout(g, W, H) {
    let h = 0.7 * H, w = h * TABLE.ar; if (w > 0.94 * W) { w = 0.94 * W; h = w / TABLE.ar; }
    const top = 0.975 * H - h, cx = W / 2, s = Math.min(0.285 * H, 0.42 * TABLE.far * w * 1.9, 330), y = top + 0.085 * h;
    const half = f => (TABLE.far / 2 + (0.5 - TABLE.far / 2) * f / 0.77) * w;          // pół szerokości blatu na danej wysokości obrazka
    const sides = W / 2 - half(0.28) > 0.95 * s;                                       // czy obok stołu zmieści się reszta gromadki
    const n = g.act.length - 1;
    g.L = { W, H, w, h, top, cx, s, y, base: 1.3 * s };
    g.spot = o => {
      if (o.at === 'O') return [g.hitX - (o.side < 0 ? -1 : 1) * (reach(o.n) + 0.05) * s, y, s];
      const i = +o.at.slice(1), sd = i % 2 ? 1 : -1, row = i >> 1;
      if (sides) { const f = [0.04, 0.27, 0.5][row], k = [1, 1.14, 1.3][row] * 0.94 * s, x = half(f) + 0.62 * k + 0.02 * w; return [cx + sd * Math.min(x, W / 2 - 0.42 * k), top + (f + 0.13 + 0.03 * row) * h, k]; }
      const k = Math.min(0.62 * s, (W / 2 - 0.42 * s) / Math.ceil(n / 2)); return [cx + sd * (0.62 * s + (row + 0.35) * k), y - 0.05 * h - 0.05 * s, k];   // wąski ekran: rząd za stołem
    };
    const px = (id, o) => { const e = $(id); for (const k in o) e.style[k] = o[k] + 'px'; };
    const hor = top + 0.03 * h, ih = Math.max((H - hor) / 0.35, W / 1.778), iw = ih * 1.778;   // łąka sięga za stół, żeby stał na trawie, a nie na tle nieba
    px('#zbBg', { left: (W - iw) / 2, top: hor - 0.65 * ih, width: iw, height: ih });
    px('#pTable', { left: cx, top, width: w, height: h });
    const p = Math.min(0.17 * H, 0.2 * w); g.L.padY = top + (TABLE.near + 0.03) * h;
    ['#pPad', '#pRing'].forEach(id => px(id, { left: cx, top: g.L.padY, width: p, height: p }));
  }
  function pongStart(s, tools) {
    T = tools;
    stage.innerHTML = '<div class="mg-scene pong-scene"><i class="zb-bg" id="zbBg"></i><div class="zb-world" id="zbW"></div><div class="pong-table" id="pTable"><img src="ui/stol-pp.webp" alt=""></div>' +
      '<div class="pong-shadow" id="pSh"></div><div class="pong-ball" id="pBall"></div><div class="pong-pad" id="pPad"><i></i></div><div class="pong-ring" id="pRing"></div><div class="mg-score" id="pScore"></div></div>';
    const first = pick(G.notes), act = troop($('#zbW'), [first].concat(G.notes.filter(n => n !== first)));
    act.forEach((o, i) => { o.at = i ? 'W' + (i - 1) : 'O'; o.side = 0.1; });
    const c = Object.assign({ hits: 0, served: 0, perfect: 0, total: 0 }, s.cont);    // „Wróć do rozgrywki”: kolejne piłeczki do tego samego wyniku
    Object.assign(G, { kind: 'pong', act, ev: [], total: c.total + ([15, 18, 20][s.ch] || 15), served: c.served, hits: c.hits, miss: 0, perfect: c.perfect, period: [2.7, 2.4, 2.1][s.ch] || 2.4, ball: null, wait: 1.4, L: null, hitX: 0 });
    G.hitX = T.geo().W / 2 + 0.1 * 0.7 * T.geo().H;
    relayout(G, pongLayout); aim(G, act[0]); put(act[0], G.spot(act[0])); act[0].el.classList.add('on');
    choose(G); pongScore(G);
    T.loop(pongStep);
  }
  function pongScore(g) { $('#pScore').innerHTML = '🏓 <b>' + g.hits + '</b> / ' + g.total; T.prog((g.served - (g.ball && g.ball.state === 'in' ? 1 : 0)) / g.total); }
  /* skąd zwierzątko odbije piłeczkę (raz z lewej, raz z prawej strony stołu) */
  function aim(g, o) { o.side = (Math.random() < 0.5 ? -1 : 1) * (0.05 + Math.random() * 0.08); g.hitX = g.L.cx + o.side * g.L.w; }
  /* kto następny: losowo, ale tak, żeby każdy grał podobnie często */
  function choose(g) {
    const W = g.act.filter(o => o.at !== 'O'), rest = W.filter(o => o !== g.prev || W.length === 1), few = Math.min(...rest.map(o => o.turns));
    g.nextUp = rest.length ? pick(rest.filter(o => o.turns <= few + (rest.length > 3 ? 1 : 0))) : null;
  }
  /* zamiana: kto grał, wybiega na miejsce następnego, a następny wbiega za stół — obaj dookoła rogu stołu */
  function pongSwap(g, d) {
    const A = at(g, 'O'), B = g.nextUp; if (!B) { aim(g, A); return; }
    const { cx, y, w } = g.L, place = B.at, corner = x => [cx + (x < cx ? -1 : 1) * Math.max(Math.abs(x - cx), 0.34 * w), y - 0.03 * g.L.h];
    aim(g, B); g.prev = A;
    run(g, B, 'O', d * 0.82, { via: corner(B.x), then: () => B.el.classList.add('on') });
    A.at = place; const p = g.spot(A); run(g, A, place, Math.max(0.55, d), { via: corner(p[0]) });
    choose(g);
  }
  function pongServe(g) {
    const o = at(g, 'O'), n = o.n, ball = $('#pBall'); o.mv && (put(o, g.spot(o)), o.mv = null); o.el.classList.add('on');
    o.turns++; o.swing = g.t;
    ball.style.background = 'url(ui/pilka.webp) center/contain no-repeat, ' + color(n);  // biała piłeczka 3D zabarwiona kolorem zwierzątka
    ball.style.backgroundBlendMode = 'multiply'; ball.textContent = n;
    const fly = g.period * 0.55;
    g.ball = { n, state: 'in', t0: g.t, tArr: g.t + fly, x: g.hitX };
    // gitara: przeciwnik odbija = brzdąknięcie, odbicie od stołu = bas
    const cname = SqInst.PROG[(g.rally = (g.rally || 0) + 1) % SqInst.PROG.length], chd = g.chd = SqInst.CH[cname];
    SqInst.padChord(cname);                                                           // tło: akord trwa przez całą wymianę
    SqInst.strum(chd.gtr, 0, 0.07); SqInst.guitar(chd.gtr[0], fly * 0.55, 0.09);
    g.served++; SqAudio.pop(); pongScore(g);
  }
  /* gdzie jest piłeczka: k 0 → 1 to droga od przeciwnika do nas (in) albo od nas do przeciwnika (out); po drodze jedno odbicie od blatu */
  function pongPos(g, k, dir, x) {
    const { H, top, h, cx, s, y, padY } = g.L, far = [x, y - 0.66 * s, top + 0.02 * h, 0.05], us = [cx, padY - 0.03 * h, top + TABLE.near * h, 0.1];
    const inn = dir === 'in', a = inn ? far : us, c = inn ? us : far, at1 = inn ? 0.55 : 0.68, by = top + (inn ? TABLE.ours : TABLE.theirs) * h;
    const b = [mix(a[0], c[0], at1), by, by, inn ? 0.078 : 0.058], one = k < at1, u = one ? k / at1 : (k - at1) / (1 - at1), p = one ? a : b, q = one ? b : c;
    const up = (one ? (inn ? 0.1 : 0.17) : (inn ? 0.09 : 0.05)) * H * 4 * u * (1 - u);
    return { x: mix(p[0], q[0], u), y: mix(p[1], q[1], u) - (u <= 1 ? up : 0), gy: mix(p[2], q[2], u), size: mix(p[3], q[3], u) * H };
  }
  function pongStep(dt) {
    const g = G; relayout(g, pongLayout); events(g); pongActors(g, dt);
    const b = g.ball, ball = $('#pBall'), ring = $('#pRing'), sh = $('#pSh');
    if (!b) {
      ball.style.opacity = sh.style.opacity = ring.style.opacity = 0;
      if ((g.wait -= dt) <= 0) { if (g.served >= g.total) pongFinish(g); else pongServe(g); }
      return;
    }
    let k = (g.t - b.t0) / ((b.state === 'in' ? b.tArr : b.tEnd) - b.t0);
    if (b.state === 'in') {
      if (k > 1 && g.t > b.tArr + 0.26) { pongMiss(g, 'late'); return; }
      const left = b.tArr - g.t;
      ring.style.opacity = left < 0.9 && left > -0.2 ? 1 : 0;
      ring.style.transform = 'translate(-50%,-50%) scale(' + (1 + 1.6 * Math.max(0, left) / 0.9) + ')'; ring.style.borderColor = color(b.n);
      if (k > 1) k = 1 + (k - 1) * 0.3;
    } else if (b.state === 'out') {
      ring.style.opacity = 0;
      if (b.final) {                                                                  // ostatnia piłeczka: przeciwnik jej nie odbija — punkt dla nas!
        if (k >= 0.95 && !b.passed) { b.passed = true; at(g, 'O').lost = true; T.popText(g.L.cx, g.L.H * 0.36, 'Punkt dla ciebie!', 'good'); SqAudio.sparkle(); cheer(g, 2); }
        if (k >= 1.45) { g.ball = null; g.wait = 0.9; return; }
      } else if (k >= 1) { g.ball = null; g.wait = 0; pongServe(g); return; }
    } else {                                                                          // upadek po pudle
      const f = (g.t - b.t0) / 0.7; ball.style.transform = 'translate(-50%,-50%) translate(0,' + (f * g.L.H * 0.3) + 'px)'; ball.style.opacity = String(Math.max(0, 1 - f)); sh.style.opacity = 0;
      if (f >= 1) { g.ball = null; g.wait = 0.7; }
      return;
    }
    const p = pongPos(g, k, b.state, b.x), st = ball.style;
    st.opacity = b.final && k > 1 ? String(Math.max(0, 1 - (k - 1) / 0.45)) : 1;
    st.left = p.x + 'px'; st.top = p.y + 'px'; st.width = st.height = p.size + 'px'; st.fontSize = (p.size * 0.5) + 'px'; st.transform = 'translate(-50%,-50%)';
    sh.style.opacity = k > 1 ? 0 : 0.3; sh.style.left = p.x + 'px'; sh.style.top = p.gy + 'px'; sh.style.width = (p.size * 0.9) + 'px';
  }
  function pongActors(g, dt) {
    const b = g.ball;
    g.act.forEach(o => {
      const player = o.at === 'O', next = o === g.nextUp;
      o.el.classList.toggle('pad', player || next || (!!o.mv && o === g.prev));
      if (!o.mv) {
        o.lift = o.rot = 0; o.sq = 1;
        const sd = player ? (o.side < 0 ? -1 : 1) : o.x < g.L.cx ? 1 : -1, dir = sd > 0 ? 'R' : 'L';
        if (o.lost) pose(o, 'ups', dir);
        else if (o.mood) waiting(g, o, dt, dir);
        else if (player || next) {                                                    // gra albo szykuje się do gry: paletka w łapce, przestępuje z nogi na nogę
          const u = clamp((g.t - (o.swing || -9)) / 0.42, 0, 1), hit = Math.sin(Math.PI * Math.pow(u, 0.6)), beat = g.t * (player ? 6 : 7.5) + o.ph;
          pose(o, 'kreci', dir); o.lift = (Math.abs(Math.sin(beat)) * 0.035 + hit * 0.07) * o.s; o.rot = Math.sin(beat) * 2.4 - sd * hit * 11; o.sq = 1 + 0.02 * Math.cos(beat * 2);
          o.padRot = 16 + 5 * Math.sin(beat) - 74 * hit;
        } else waiting(g, o, dt, dir);
        if (!player && !next && b && !o.mood) o.rot += clamp((parseFloat($('#pBall').style.left) - g.L.cx) / g.L.w, -1, 1) * 6 + (b.state === 'out' ? -sd : sd) * 1.5;   // wodzi wzrokiem za piłeczką
      } else o.padRot = 20;
      show(g, o, dt);
      const f = FIST[o.n], p = o.pad.style, sd = o.dir === 'L' ? -1 : 1, run = o.pose !== 'kreci';
      p.left = (50 + sd * (run ? 0.3 : reach(o.n)) * 100) + '%'; p.top = ((run ? 0.56 : f[2]) * 100) + '%'; p.transform = 'translate(-50%,-88%) rotate(' + (sd * o.padRot).toFixed(1) + 'deg)';
    });
  }
  const cheer = (g, hops) => g.act.forEach(o => { if (o.at !== 'O' && o !== g.nextUp && Math.random() < 0.75) feel(o, pick(['skacze', 'skacze', 'spiewa']), 0.45 * hops, hops, Math.random() * 0.18); });
  function pongPress(n, src) {
    const g = G, b = g.ball; if (!b || b.state !== 'in') return;
    const dt = T.now(src) - b.tArr, { cx, H } = g.L;
    if (dt < -0.45) return;                                                           // dużo za wcześnie — nie liczymy
    if (dt < -0.26) { T.popText(cx, H * 0.68, 'Za wcześnie!', 'meh'); return; }
    if (n !== b.n) { pongMiss(g, 'wrong', n); return; }
    // trafienie!
    g.hits++; g.wrongRun = 0;
    const perfect = Math.abs(dt) < 0.12; if (perfect) g.perfect++;
    T.popText(cx, H * 0.6, perfect ? 'Super!' : 'Dobrze!', perfect ? 'good' : 'ok');
    $('#pPad').classList.remove('swing'); void $('#pPad').offsetWidth; $('#pPad').classList.add('swing');
    setTimeout(() => SqAudio.pop(), 20);
    if (g.chd) SqInst.flourish(g.chd.harp.slice(2, 6), 0.02, Math.min(0.09, g.period / 16));   // nasze odbicie: harfa + gitara unisono
    b.state = 'out'; b.t0 = g.t; b.tEnd = g.t + g.period * 0.45; b.final = g.served >= g.total;
    if (!b.final) { pongSwap(g, b.tEnd - b.t0); b.x = g.hitX; }
    g.period = Math.max(1.35, g.period * 0.975);
    if (g.hits % 5 === 0) { kibicSay(rnd(['Ale odbicia!', 'Mistrz ping-ponga!', 'Super seria!'])); cheer(g, 2); } else if (perfect) cheer(g, 1);
    pongScore(g);
  }
  function pongMiss(g, why, n) {
    const b = g.ball, c = ch(b.n);
    g.miss++; g.wrong++; b.state = 'drop'; b.t0 = g.t; $('#pRing').style.opacity = 0;
    T.popText(g.L.cx, g.L.H * 0.6, why === 'late' ? 'Za późno!' : c.name + ' to klawisz ' + b.n, 'bad');
    if (why === 'wrong' && n) flashKey(n, 'bad');
    hintKey(b.n); if (!g.useMic) SqAudio.bump();
    feel(at(g, 'O'), 'skacze', 0.55, 1); g.act.forEach(o => { if (o.at !== 'O' && o !== g.nextUp) feel(o, 'zdziwiony', 0.8, 0, Math.random() * 0.1); });
    if (g.served < g.total) later(g, 0.58, () => pongSwap(g, 0.78));
    pongScore(g);
  }
  function pongFinish(g) {
    const r = g.hits / g.total, stars = r >= 0.85 ? 3 : r >= 0.65 ? 2 : r >= 0.4 ? 1 : 0;
    ST.records = ST.records || {};
    const s = g.st, rec = ST.records[s.id] || 0, best = g.hits * 10 + g.perfect;       // rekord: odbicia (+ te idealne)
    if (s.practice && best > rec) { ST.records[s.id] = best; save(); }
    finishStation(stars, 'Odbite piłeczki: <b>' + g.hits + '</b> z ' + g.total + ' · idealnie w czas: ' + g.perfect +
      (s.practice ? '<br>Punkty: <b>' + best + '</b> · rekord: ' + Math.max(rec, best) + (best > rec && rec ? ' 🎉 nowy rekord!' : '') : ''));
  }
  MG.add('pong', 'pong', { start: pongStart, press: pongPress });
})();
