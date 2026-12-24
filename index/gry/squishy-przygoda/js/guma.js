/* ══ Squishy Przygoda — minigra „Guma balonowa” ══
   Zwierzątka z kółeczka po kolei dmuchają balony (długa nuta = duży balon, krótka = mały), a reszta bawi się w tle.
   Rejestruje się w minigry.js przez MG.add; w grze bawią się tylko odkryte już zwierzątka. */
'use strict';
const SqGuma = (() => {
  const api = {};
  const ORD = 'CDEFGAH';
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const alive = g => G === g && !g.done;
  const later = (g, ms, f) => setTimeout(() => { if (alive(g)) f(); }, ms);
  const score = html => { const e = $('#dlScore'); if (e) e.innerHTML = html; };
  const prog = p => { $('#progBar').style.width = Math.min(100, p * 100) + '%'; };
  const starsOf = p => p >= 0.9 ? 3 : p >= 0.7 ? 2 : p >= 0.4 ? 1 : 0;
  function finish(p, stats) {
    ST.records = ST.records || {}; ST.records[G.st.id] = Math.max(ST.records[G.st.id] || 0, G.ok);
    G.pct = p; finishStation(starsOf(p), stats);
  }
  const color = k => (ch(k) || {}).color || '#64748b';
  function scene(cls, html) { stage.innerHTML = '<div class="mg-scene ' + cls + '">' + html + '<div class="mg-score" id="dlScore"></div></div>'; return stage.firstChild; }
  const deaf = () => false;
  /* gdy przez 7 s nikt nic nie zagra, podświetla się klawisz tego, kto teraz dmucha */
  setInterval(() => {
    const g = G; if (!g || g.kind !== 'guma' || g.done || g.paused || ovOpen) return;
    const now = performance.now(), n = !g.hold && !g.lock && g.seq[g.pos] ? g.seq[g.pos].n : null;
    if (!n) { g.lastAct = now; return; }
    if (now - (g.lastAct || (g.lastAct = now)) > 7000) { hintKey(n); g.lastAct = now; }
  }, 400);

  /* ═════════ GUMA BALONOWA (długie i krótkie nuty) ═════════
     Trzy zwierzątka stoją w kółeczku na kocyku i po kolei dmuchają balony, a reszta bawi się w tle: skacze na skakance
     i gra w ping-ponga. Kto dmuchnął, idzie się bawić, a ktoś z zabawy wraca do kółeczka; chętny z kółeczka wchodzi na środek.
     Balon jest duży (długa nuta — trzymaj) albo mały (krótka nuta). Za duży pęka i oblepia buzię,
     za mały — „mógł być większy”. Liczy się zielona strefa wokół buzi. */
  // margines błędu: balonik ma być w strefie (nie dużo mniejszy ani dużo większy niż trzeba)
  const DL_WIN = { long: [1.0, 1.75], short: [0.08, 0.5] }, DL_FULL = 2.0;
  const dlWin = q => DL_WIN[q.long ? 'long' : 'short'];
  /* zebrane balony mają fizykę: wypór niesie je do samej góry ekranu, odbijają się od siebie i od ścian;
     można złapać balon palcem/myszką, przesuwać go i rzucać nim w inne balony. Zostają przy „Wróć do rozgrywki”. */
  let DL_KEEP = [], dlRaf = 0, dlDrag = null;
  const DL_HUE = { C: 150, D: 340, E: 210, F: 50, G: 0, A: 230, H: 300 };
  /* gdzie na obrazku „X-dmucha” jest buzia (x, y w ułamkach obrazka) i w którą stronę rośnie balonik (dx, dy) */
  const DL_MOUTH = { A: [0.79, 0.4, 0.35, 0.1], C: [0.425, 0.43, 0, 0.3], D: [0.76, 0.42, 0.35, 0.1], E: [0.61, 0.435, 0.3, 0.35], F: [0.41, 0.385, 0, 0.3], G: [0.64, 0.405, 0.55, 0.2], H: [0.59, 0.405, 0.55, 0.2] };
  function dlMakeEl(k) {
    const e = document.createElement('div'); e.className = 'dl-kept'; e.style.setProperty('--h', k.h); e.style.width = e.style.height = (k.r * 2) + 'px';
    e.innerHTML = '<b>' + k.n + '</b>'; stage.firstChild.appendChild(e); k.el = e;
    e.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); const S = stage.getBoundingClientRect();
      dlDrag = { k, id: ev.pointerId, ox: ev.clientX - S.left - k.x, oy: ev.clientY - S.top - k.y, lx: ev.clientX, ly: ev.clientY, lt: performance.now() }; k.vx = k.vy = 0; e.classList.add('grab');
      try { e.setPointerCapture(ev.pointerId); } catch (x) {} });
    e.addEventListener('pointermove', ev => { if (!dlDrag || dlDrag.k !== k) return; const S = stage.getBoundingClientRect(), now = performance.now(), dt = Math.max(0.008, (now - dlDrag.lt) / 1000);
      const nx = ev.clientX - S.left - dlDrag.ox, ny = ev.clientY - S.top - dlDrag.oy;
      k.vx = (nx - k.x) / dt * 0.6 + k.vx * 0.4; k.vy = (ny - k.y) / dt * 0.6 + k.vy * 0.4; k.x = nx; k.y = ny; dlDrag.lt = now; });
    const up = () => { if (dlDrag && dlDrag.k === k) { dlDrag = null; e.classList.remove('grab'); k.vx = Math.max(-1400, Math.min(1400, k.vx)); k.vy = Math.max(-1400, Math.min(1400, k.vy)); } };
    e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
  }
  function dlPhysics(g) {
    cancelAnimationFrame(dlRaf); let last = performance.now();
    const tick = now => {
      if (G !== g || !stage.firstChild) return;
      const dt = Math.min(0.033, (now - last) / 1000); last = now;
      const W = stage.clientWidth, H = stage.clientHeight, floor = H * 0.97, B = DL_KEEP;
      for (const k of B) {
        if (dlDrag && dlDrag.k === k) continue;
        k.vy -= (k.big ? 260 : 300) * dt;                                  // wypór: do góry
        k.vx += Math.sin(now / 900 + k.ph) * 6 * dt;                        // lekki powiew
        k.vx *= Math.pow(0.6, dt); k.vy *= Math.pow(0.55, dt);              // opór powietrza
        k.x += k.vx * dt; k.y += k.vy * dt;
      }
      for (let it = 0; it < 3; it++) for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {   // zderzenia
        const a = B[i], b = B[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, min = a.r + b.r;
        if (d >= min) continue;
        const nx = dx / d, ny = dy / d, ov = (min - d), ma = dlDrag && dlDrag.k === a ? 0 : 1 / a.r, mb = dlDrag && dlDrag.k === b ? 0 : 1 / b.r, ms = (ma + mb) || 1;
        a.x -= nx * ov * ma / ms; a.y -= ny * ov * ma / ms; b.x += nx * ov * mb / ms; b.y += ny * ov * mb / ms;
        const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (rv < 0) { const imp = -(1 + 0.55) * rv / ms; a.vx -= imp * ma * nx; a.vy -= imp * ma * ny; b.vx += imp * mb * nx; b.vy += imp * mb * ny; }
      }
      for (const k of B) {                                                  // ściany i sufit
        if (k.x < k.r) { k.x = k.r; k.vx = Math.abs(k.vx) * 0.5; } if (k.x > W - k.r) { k.x = W - k.r; k.vx = -Math.abs(k.vx) * 0.5; }
        if (k.y < k.r) { k.y = k.r; k.vy = Math.abs(k.vy) * 0.4; } if (k.y > floor - k.r) { k.y = floor - k.r; k.vy = -Math.abs(k.vy) * 0.4; }
        if (k.el) { k.el.style.left = k.x + 'px'; k.el.style.top = k.y + 'px'; }
      }
      dlRaf = requestAnimationFrame(tick);
    };
    dlRaf = requestAnimationFrame(tick);
  }
  function dlPlaceKept() { document.querySelectorAll('.dl-kept').forEach(e => e.remove()); DL_KEEP.forEach(k => dlMakeEl(k)); }
  function dlFloat(q) {                                     // udany balon odrywa się od buzi i leci w górę
    const src = document.querySelector('#dlB i'); if (!src) return;
    const r = src.getBoundingClientRect(), S = stage.getBoundingClientRect();
    const k = { n: q.n, big: q.long, r: (q.long ? 40 : 25) * Math.max(0.55, Math.min(1, G.L.S / 200)), h: DL_HUE[q.n] || 330, x: r.left - S.left + r.width / 2, y: r.top - S.top + r.height / 2, vx: 40 + Math.random() * 60, vy: -120, ph: Math.random() * 6 };
    DL_KEEP.push(k); dlMakeEl(k);
  }
  /* w którą stronę patrzy zwierzątko na zwykłych obrazkach; w pozach „kreci” i „dmucha” patrzy w prawo */
  const DL_FACE = { C: 'L', D: 'L', E: 'R', F: 'L', G: 'L', A: 'L', H: 'L' };
  /* poza „kreci”: proporcje obrazka i miejsce zaciśniętej łapki (ułamek szerokości, wysokości) */
  const DL_FIST = { C: [0.775, 0.937, 0.533], D: [0.798, 0.978, 0.552], E: [0.884, 0.611, 0.63], F: [0.818, 0.935, 0.576], G: [0.782, 0.927, 0.544], A: [0.786, 0.939, 0.584], H: [0.595, 0.86, 0.665] };
  /* miejsca: K0 dmucha, K1 i K2 czekają w kółeczku; RT kręci skakanką, RJ skacze, PL i PR grają w ping-ponga */
  const DL_PLAY = ['RT', 'RJ', 'PL', 'PR'], DL_ROLE = { RT: ['kreci', 'R'], RJ: ['skacze', 'R'], PL: ['kreci', 'R'], PR: ['kreci', 'L'], K0: ['dmucha', 'R'], K1: ['stoi', 'R'], K2: ['stoi', 'L'] };
  function dlLayout(g) {
    const W = stage.clientWidth, H = stage.clientHeight, tall = W / H < 1.1, low = H < 260;
    const px = (e, o) => { if (e) for (const k in o) e.style[k] = o[k].toFixed(1) + 'px'; };
    const hy = (low ? 0.3 : tall ? 0.36 : 0.45) * H, ih = Math.max((H - hy) / 0.34, W / 1.778), iw = ih * 1.778;   // łąka: horyzont na wysokości hy
    px($('#dlBg'), { left: (W - iw) / 2, top: hy - 0.66 * ih, width: iw, height: ih });
    const S = low ? 0.6 * H : tall ? Math.min(0.42 * W, 0.4 * H) : Math.min(0.5 * H, 0.2 * W, 300), a = low ? 0.36 * H : tall ? 0.155 * W : Math.min(0.215 * H, 0.083 * W);
    const cx = (tall ? 0.45 : 0.49) * W, fy = H - (low ? 24 : tall ? 62 : 54), gy = (low ? 0.62 : tall ? 0.52 : 0.68) * H;
    const rx = tall ? 1.55 * a : 0.5 * (cx - 1.12 * S) + 0.1 * a, qx = tall ? W - 1.62 * a : Math.min(W - 1.66 * a, 0.5 * (cx + 1.3 * S + W));
    g.L = { W, H, S, a, gy, post: [rx + 1.12 * a, gy - 0.04 * a], table: [qx, gy], tw: 1.5 * a };
    g.P = {
      K0: [cx, fy, S], K1: [cx - 0.76 * S, fy - 0.16 * S, 0.68 * S], K2: [cx + (tall ? 0.86 : 0.98) * S, fy - 0.2 * S, 0.66 * S],
      RT: [rx - 1.1 * a, gy, a], RJ: [rx + 0.05 * a, gy + 0.03 * a, 0.95 * a], PL: [qx - (g.slots.includes('PR') ? 1.08 : 0.2) * a, gy + 0.02 * a, a], PR: [qx + 1.08 * a, gy + 0.02 * a, a],
    };
    px($('#dlRug'), { left: cx + 0.06 * S, top: fy - 0.09 * S, width: 2.3 * S, height: 0.5 * S });
    px($('#dlStage'), { left: cx - S / 2, top: fy - S, width: S, height: S }); $('#dlStage').style.setProperty('--u', (S / 300).toFixed(3));
    const post = $('#dlPost'), tab = $('#dlTab');
    px(post, { left: g.L.post[0], top: g.L.post[1], height: 0.92 * a }); post.style.zIndex = Math.round(gy) - 1;
    px(tab, { left: qx, top: gy + 0.05 * a, width: g.L.tw }); tab.style.zIndex = Math.round(gy) - 2;
    const cv = $('#dlRope'), r = Math.min(2, window.devicePixelRatio || 1), cw = 2.9 * a, ch2 = 2.1 * a;
    g.rope = Object.assign(g.rope || { phi: 0 }, { ox: rx - 1.4 * a, oy: gy - 1.8 * a, w: cw, h: ch2, r }); px(cv, { left: g.rope.ox, top: g.rope.oy, width: cw, height: ch2 }); cv.width = Math.round(cw * r); cv.height = Math.round(ch2 * r);
    Object.values(g.act).forEach(o => { if (!o.mv) dlPut(o, g.P[o.at]); else { o.mv.b = g.P[o.at]; } });
  }
  function dlPut(o, p) { o.x = p[0]; o.y = p[1]; o.s = p[2]; }
  function dlPose(o, pose, dir) {
    if (o.pose !== pose) { o.pose = pose; o.img.src = poseImg(o.n, pose); }
    if (dir) o.dir = dir;
    const face = pose === 'kreci' || pose === 'dmucha' ? 'R' : pose === 'guma' ? o.dir : DL_FACE[o.n]; o.img.style.transform = face !== o.dir ? 'scaleX(-1)' : '';
  }
  function dlWalk(g, o, at, then) {                         // spacerek na nowe miejsce; po dojściu przyjmuje pozę roli
    const to = g.P[at], dist = Math.hypot(to[0] - o.x, to[1] - o.y); o.at = at; o.el.classList.remove('on');
    o.mv = { a: [o.x, o.y, o.s], b: to, t: 0, d: Math.max(0.55, Math.min(1.7, dist / (0.34 * g.L.W + 120) * 1.5)), then }; dlPose(o, 'stoi', to[0] > o.x ? 'R' : 'L');
  }
  const dlAt = (g, at) => Object.values(g.act).find(o => o.at === at && !o.mv);
  function dlTick(g, dt) {
    const L = g.L, now = G.t;
    Object.values(g.act).forEach(o => {
      let lift = 0, rot = 0;
      if (o.mv) { const m = o.mv; m.t += dt / m.d; const u = Math.min(1, m.t), e = u * u * (3 - 2 * u);
        for (let i = 0; i < 3; i++) o['xys'[i]] = m.a[i] + (m.b[i] - m.a[i]) * e;
        const st = m.t * m.d * 9; lift = Math.abs(Math.sin(st)) * 0.07 * o.s; rot = Math.sin(st) * 5;                       // drepcze: kołysze się i podskakuje
        if (m.t >= 1) { o.mv = null; dlPose(o, DL_ROLE[o.at][0], DL_ROLE[o.at][1]); if (m.then) m.then(); }
      } else if (o.at === 'RJ') lift = g.rope.lift || 0;
      else if (o.at === 'K1' || o.at === 'K2') { if (o.hop > 0) { o.hop -= dt; lift = Math.abs(Math.sin(o.hop * 9)) * 0.1 * o.s; if (o.hop <= 0) dlPose(o, 'stoi'); } else rot = Math.sin(now * 1.7 + o.ph) * 1.6; }
      else if (o.at === 'PL' || o.at === 'PR') rot = (o.at === 'PL' ? 1 : -1) * 7 * Math.max(0, 1 - (now - (g.pong['h' + o.at] || -9)) / 0.3);
      const st = o.el.style; st.width = st.height = o.s.toFixed(1) + 'px'; st.transform = 'translate(' + (o.x - o.s / 2).toFixed(1) + 'px,' + (o.y - o.s).toFixed(1) + 'px)'; st.zIndex = Math.round(o.y);
      o.body.style.transform = 'translateY(' + (-lift).toFixed(1) + 'px) rotate(' + rot.toFixed(1) + 'deg)'; o.sh.style.opacity = (1 - Math.min(0.6, lift / (0.3 * o.s + 1))).toFixed(2);
    });
    dlRopeDraw(g, dt); dlPong(g, dt);
  }
  function dlFist(o, side) { const f = DL_FIST[o.n], w = o.s * f[0]; return [o.x + side * (f[1] - 0.5) * w, o.y - o.s * (1 - f[2])]; }
  function dlRopeDraw(g, dt) {
    if (!g.slots.includes('RT')) return;
    const R = g.rope, a = g.L.a, T = dlAt(g, 'RT'), J = dlAt(g, 'RJ'), cv = $('#dlRope'), c = cv.getContext('2d'), P1 = [g.L.post[0] - 0.09 * a, g.L.post[1] - 0.5 * a], gy = g.L.gy + 0.03 * a, TAU = Math.PI * 2, per = 1.15;
    if (T) R.phi += TAU * dt / per; else R.phi = 0;                                         // nie ma kto kręcić: skakanka leży
    const u = (R.phi / TAU) % 1, near = Math.min(u, 1 - u) * per; R.lift = T && J && R.phi > 3 && near < 0.27 ? Math.cos(near / 0.27 * Math.PI / 2) * 0.24 * a : 0;
    const P0 = T ? dlFist(T, 1) : [g.P.RT[0] + 0.3 * a, gy], hy = (P0[1] + P1[1]) / 2, co = Math.cos(R.phi), mid = T ? Math.min(gy, hy + (co > 0 ? gy - hy + 0.12 * a : hy - (gy - 1.22 * a)) * co) : gy;
    const front = Math.sin(R.phi) < 0; cv.style.zIndex = Math.round(g.P.RJ[1]) + (T && front ? 1 : -1);
    c.setTransform(R.r, 0, 0, R.r, 0, 0); c.clearRect(0, 0, R.w, R.h); c.translate(-R.ox, -R.oy); c.lineCap = 'round';
    const yc = (4 * mid - hy) / 3, dx = P1[0] - P0[0], pts = []; for (let i = 0; i <= 28; i++) { const t = i / 28, v = 1 - t; pts.push([v * v * v * P0[0] + 3 * v * v * t * (P0[0] + dx * 0.24) + 3 * v * t * t * (P1[0] - dx * 0.24) + t * t * t * P1[0], Math.min(gy, v * v * v * P0[1] + 3 * v * t * (v + t) * yc + t * t * t * P1[1])]); }
    const line = (col, w, oy) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1] + oy) : c.moveTo(q[0], q[1] + oy)); c.stroke(); };
    const w = Math.max(2.6, 0.045 * a); line('#c9584a', w, w * 0.2); line('#f28272', w * 0.8, 0); line('rgba(255,215,205,.8)', w * 0.25, -w * 0.18);
  }
  function dlPong(g, dt) {
    if (!g.slots.includes('PL')) { $('#dlP1').style.display = $('#dlP2').style.display = 'none'; return; }
    const p = g.pong, a = g.L.a, A = dlAt(g, 'PL'), B = dlAt(g, 'PR'), ball = $('#dlBall'), top = g.L.gy - 0.52 * a, now = G.t, solo = !g.slots.includes('PR');
    [['PL', A, 1, '#dlP1'], ['PR', B, -1, '#dlP2']].forEach(([k, o, side, id]) => {              // paletki w łapkach
      const e = $(id); e.style.display = o ? '' : 'none'; if (!o) return; const f = dlFist(o, side), sw = Math.max(0, 1 - (now - (p['h' + k] || -9)) / 0.32);
      e.style.width = (0.3 * a) + 'px'; e.style.height = (0.47 * a) + 'px'; e.style.zIndex = Math.round(o.y) + 1; e.style.transform = 'translate(' + (f[0] - 0.15 * a).toFixed(1) + 'px,' + (f[1] - 0.42 * a).toFixed(1) + 'px) rotate(' + (solo ? 80 - 9 * Math.sin(sw * Math.PI) : side * (14 + 38 * Math.sin(sw * Math.PI))).toFixed(1) + 'deg)'; });
    const r = 0.075 * a; let x, y;
    if (solo) {                                                                                 // gra sam: odbija piłeczkę na paletce
      if (A) { p.t += dt / 0.78; if (p.t >= 1) { p.t -= 1; p.hPL = now; } const f = dlFist(A, 1); x = f[0] + 0.27 * a; y = f[1] - 0.09 * a - r - 0.62 * a * 4 * p.t * (1 - p.t); } else { x = g.P.PL[0] + 0.3 * a; y = g.L.gy - r; p.t = 0; }
    } else if (!A || !B) { x = g.L.table[0] + 0.25 * a; y = top - r; p.t = 0; p.dir = A ? 1 : -1; p.on = false; }                                // brakuje gracza: piłeczka czeka na stole
    else { if (!p.on) { p.on = true; p.t = 0; p['h' + (p.dir > 0 ? 'PL' : 'PR')] = now; } p.t += dt / 0.72;
      if (p.t >= 1) { p.t -= 1; p.dir = -p.dir; p['h' + (p.dir > 0 ? 'PL' : 'PR')] = now; }
      const xa = g.L.table[0] - p.dir * 0.62 * a, xb = -xa + 2 * g.L.table[0], u = p.t, k = 0.66, y0 = g.L.gy - 0.66 * a; x = xa + (xb - xa) * u;
      if (u < k) { const v = u / k; y = y0 + (top - r - y0) * v - 0.62 * a * 4 * v * (1 - v) * 0.6; } else { const v = (u - k) / (1 - k); y = top - r + (y0 - top + r) * v - 0.16 * a * 4 * v * (1 - v); } }
    ball.style.width = ball.style.height = (2 * r).toFixed(1) + 'px'; ball.style.zIndex = Math.round(g.L.gy) + 3; ball.style.transform = 'translate(' + (x - r).toFixed(1) + 'px,' + (y - r).toFixed(1) + 'px)';
  }
  MG.add('guma', 'guma', {
    start(s) {
      const N = 10, seq = Array.from({ length: N }, (_, i) => ({ n: null, long: i % 3 === 1 ? true : Math.random() < 0.4 }));   // kto dmucha, okazuje się po drodze
      scene('guma-scene', '<i class="dl-bg" id="dlBg"></i><i class="dl-rug" id="dlRug"></i><div class="dl-world" id="dlW"><img class="dl-post" id="dlPost" src="ui/slupek.webp" alt=""><img class="dl-tab" id="dlTab" src="ui/stolik-bok.webp" alt=""><canvas class="dl-rope" id="dlRope"></canvas>' +
        '<i class="dl-pad" id="dlP1"></i><i class="dl-pad" id="dlP2"></i><i class="dl-ball" id="dlBall"></i></div>' +
        '<div class="dl-stage" id="dlStage"><div class="dl-balloon gone" id="dlB"><span class="dl-mark hi"></span><span class="dl-mark lo"></span><i></i></div></div><div class="dl-msg" id="dlM"></div>');
      Object.assign(G, { kind: 'guma', seq, pos: 0, ok: 0, hold: null, lock: true, act: {}, pong: { t: 0, dir: 1 }, rope: null });
      ORD.split('').forEach(k => ['dmucha', 'guma', 'kreci'].forEach(p => { const im = new Image(); im.src = poseImg(k, p); }));
      // w kółeczku stoją ci, którzy umieją zagrać (nutki poziomu); jedno z nich na razie się bawi, żeby było się z kim zamieniać
      const cast = G.notes.slice(), can = shuffle(G.notes), rest = shuffle(cast.filter(n => !can.includes(n))), inC = Math.min(3, can.length - 1), circle = can.slice(0, inC).concat(rest.splice(0, 3 - inC)), play = shuffle(can.slice(inC).concat(rest));
      // im więcej zwierzątek, tym więcej zabaw: jedno odbija piłeczkę samo, dwa grają w ping-ponga albo skaczą na skakance, cztery robią jedno i drugie
      G.slots = play.length > 3 ? DL_PLAY : play.length === 3 ? ['RT', 'RJ', 'PL'] : play.length === 2 ? pick([['RT', 'RJ'], ['PL', 'PR']]) : ['PL'];
      [['#dlRope', 'RT'], ['#dlPost', 'RT'], ['#dlTab', 'PR'], ['#dlBall', 'PL']].forEach(([q, at]) => { $(q).style.display = G.slots.includes(at) ? '' : 'none'; });
      circle.concat(play).forEach((n, i) => { const at = i < circle.length ? 'K' + i : G.slots[i - circle.length]; if (!at) return;
        const el = document.createElement('div'); el.className = 'dl-act'; el.innerHTML = '<i class="sh"></i><div class="bd"><img alt="' + n + '" draggable="false"></div><b style="background:' + color(n) + '">' + n + '</b>'; $('#dlW').appendChild(el);
        const o = G.act[n] = { n, el, body: el.querySelector('.bd'), img: el.querySelector('img'), sh: el.querySelector('.sh'), at, dir: 'R', ph: i * 1.3, since: i, hop: 0 }; dlPose(o, DL_ROLE[at][0], DL_ROLE[at][1]); });
      if (!s.cont) DL_KEEP = [];                          // „Wróć do rozgrywki” zostawia zebrane balony
      dlLayout(G); dlTick(G, 0); dlPlaceKept(); dlPhysics(G); G.seq[0].n = circle[0]; dlShow(G); MG.tools.loop(dlStep);
    },
    press(n, src) {
      const g = G; if (g.hold || g.lock || deaf(src)) return;
      const q = g.seq[g.pos]; if (!q || !q.n) return;
      if (n !== q.n) { SqAudio.oops(); $('#dlM').textContent = 'To nie ' + ch(n).name + '! Teraz dmucha ' + ch(q.n).name + '.'; return; }
      g.hold = { n, src, t0: G.t, quietSince: 0 };
    },
  });
  /* zamiana: kto dmuchnął, idzie się bawić; ktoś z zabawy wraca do kółeczka, a chętny z kółeczka wchodzi na środek.
     Czasem ten, kto wraca z zabawy, tak bardzo chce dmuchać, że od razu biegnie na środek. */
  function dlSwap(g) {
    const A = Object.values(g.act), x = A.find(o => o.at === 'K0'), can = o => g.notes.includes(o.n);
    const back = A.filter(o => DL_PLAY.includes(o.at) && can(o)).sort((p, q) => p.since - q.since)[0], wait = A.filter(o => (o.at === 'K1' || o.at === 'K2') && can(o)).sort((p, q) => p.since - q.since);
    const direct = back && (!wait.length || Math.random() < (wait.length < 2 ? 0.4 : 0.2)), next = direct ? back : wait.length > 1 && Math.random() < 0.35 ? wait[1] : wait[0];
    if (!next) { g.seq[g.pos].n = x.n; dlPose(x, 'dmucha', 'R'); dlShow(g); return; }
    const free = next.at, go = () => { if (alive(g)) { g.seq[g.pos].n = next.n; dlShow(g); } };
    x.since = g.pos + 100;
    if (back) { const slot = back.at; dlWalk(g, x, slot); if (!direct) { back.since = g.pos + 100; dlWalk(g, back, free); } } else dlWalk(g, x, free);
    dlWalk(g, next, 'K0', go); $('#dlM').textContent = 'Teraz ' + ch(next.n).name + '!';
  }
  function dlShow(g) {
    const q = g.seq[g.pos], o = q && g.act[q.n]; if (!o) return; g.lock = false; o.el.classList.add('on'); dlPose(o, 'dmucha', 'R');
    const mo = DL_MOUTH[q.n], b = $('#dlB'), w = dlWin(q); b.className = 'dl-balloon' + (q.long ? ' long' : ''); b.style.setProperty('--f', 0);
    b.style.left = (mo[0] * 100) + '%'; b.style.top = (mo[1] * 100) + '%'; b.style.setProperty('--dx', mo[2]); b.style.setProperty('--dy', mo[3]);   // balonik wyrasta z buzi
    b.style.setProperty('--a', (w[0] / DL_FULL).toFixed(3)); b.style.setProperty('--b', (w[1] / DL_FULL).toFixed(3));
    $('#dlM').innerHTML = q.long ? '<b>Duży balon</b>: trzymaj ' + q.n + ' i puść w zielonej strefie!' : '<b>Mały balonik</b>: krótko naciśnij ' + q.n + '!';
    score('🫧 <b>' + g.ok + '</b> / ' + g.seq.length); prog(g.pos / g.seq.length);
  }
  function dlStep(dt) {
    const g = G, h = g.hold; if (g.L.W !== stage.clientWidth || g.L.H !== stage.clientHeight) dlLayout(g);
    dlTick(g, dt); if (!h) return;
    const q = g.seq[g.pos], d = G.t - h.t0;
    const w = dlWin(q), b = $('#dlB');
    b.style.setProperty('--f', Math.min(1, d / DL_FULL).toFixed(3)); b.classList.toggle('inzone', d >= w[0] && d <= w[1]);
    if (d > w[1]) dlJudge(false, 'Pęk! Za duży balon — guma oblepiła buzię!', 'burst');
  }
  function dlRelease(src, n) {
    const g = G; if (!g || g.kind !== 'guma' || !g.hold || g.hold.src !== src || (n && n !== g.hold.n)) return;
    const q = g.seq[g.pos], d = G.t - g.hold.t0;
    const w = dlWin(q);
    if (d < w[0]) dlJudge(false, 'Mógł być większy! Przytrzymaj trochę dłużej.', 'small');
    else dlJudge(true, q.long ? 'Wielki balon — w sam raz!' : 'Mały balonik — w sam raz!', 'ok');
  }
  function dlJudge(ok, text, how) {
    const g = G, q = g.seq[g.pos], o = g.act[q.n]; g.hold = null; g.lock = true;            // krótka przerwa, potem zamiana miejsc
    if (ok) { g.ok++; SqAudio.pop(); dlPose(o, 'skacze'); dlFloat(q); } else { SqAudio.oops(); if (how === 'burst') { SqAudio.pop(); dlPose(o, 'guma'); } else dlPose(o, 'ups'); }   // pękł: cała buzia w gumie (obrazek „X-guma”)
    Object.values(g.act).forEach(w => { if ((w.at === 'K1' || w.at === 'K2') && !w.mv) { dlPose(w, ok ? 'skacze' : how === 'burst' ? 'zdziwiony' : 'stoi'); w.hop = ok ? 0.7 : 1; } });   // kółeczko kibicuje
    $('#dlM').textContent = text; g.pos++; score('🫧 <b>' + g.ok + '</b> / ' + g.seq.length); prog(g.pos / g.seq.length);
    const b = $('#dlB'); b.classList.remove('inzone'); b.classList.add(how === 'burst' ? 'burst' : how === 'small' ? 'shrink' : 'gone');
    if (g.pos >= g.seq.length) later(g, 1200, () => finish(g.ok / g.seq.length, 'Balony w sam raz: <b>' + g.ok + '</b> z ' + g.seq.length));
    else later(g, how === 'burst' ? 1400 : 800, () => dlSwap(g));
  }
  ['pointerup', 'pointercancel'].forEach(ev => document.addEventListener(ev, () => dlRelease('tap')));
  document.addEventListener('keyup', e => { let n = e.key.toUpperCase(); if (n === 'B') n = 'H'; dlRelease('key', n); });
  api.level = rms => {                                     // mikrofon: dźwięk trwa, dopóki jest głośno
    const g = G; if (!g || g.kind !== 'guma' || !g.hold || g.hold.src !== 'mic') return;
    const now = performance.now();
    if (rms > 0.006) g.hold.quietSince = 0; else if (!g.hold.quietSince) g.hold.quietSince = now; else if (now - g.hold.quietSince > 140) dlRelease('mic');
  };

  return api;
})();
