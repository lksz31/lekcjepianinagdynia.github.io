/* ══ Squishy Przygoda — „Basen na szczycie” ══
   Ostatni poziom: jeziorko na czubku góry, do którego po rozbiciu zatoru wróciła ciepła woda. Zwierzątka skaczą z pomostu,
   a w tle gra jazz — po każdym plusku prowadzi inny instrument. Wspólny plik dla gry i wersji testowej; rejestruje się przez MG.add. */
'use strict';
(() => {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const alive = g => G === g && !g.done;
  const later = (g, ms, f) => setTimeout(() => { if (alive(g)) f(); }, ms);
  const score = html => { const e = $('#stScore'); if (e) e.innerHTML = html; };
  const prog = p => { $('#progBar').style.width = Math.min(100, p * 100) + '%'; };
  const starsOf = p => p >= 0.9 ? 3 : p >= 0.7 ? 2 : p >= 0.4 ? 1 : 0;
  const finish = (p, stats) => { G.pct = p; finishStation(starsOf(p), stats); };
  const animal = (k, pose) => '<img src="' + poseImg(k, pose || 'stoi') + '" alt="' + k + '" draggable="false">';
  const color = k => (ch(k) || {}).color || '#64748b';
  const pop = (x, y, text, cls) => MG.tools.popText(x, y, text, cls);
  function scene(cls, html) { stage.innerHTML = '<div class="mg-scene ' + cls + '">' + html + '<div class="mg-score" id="stScore"></div></div>'; return stage.firstChild; }

  /* ── jazzowe combo do basenu: perkusja (ride + hi-hat), kroczący bas, akordy fortepianu i instrument prowadzący,
        który zmienia się za każdym razem, gdy ktoś wskoczy do wody ── */
  const JZ = (() => {
    const LEADS = [
      { id: 'sax', name: '🎷 Saksofon' }, { id: 'vib', name: '🎶 Wibrafon' }, { id: 'tr', name: '🎺 Trąbka z tłumikiem' },
      { id: 'fl', name: '🪈 Flet' }, { id: 'cl', name: '🎵 Klarnet' }, { id: 'gt', name: '🎸 Gitara' } ];
    const PROG = [[2, [2, 5, 9, 0]], [7, [7, 11, 2, 5]], [0, [0, 4, 7, 11]], [9, [9, 1, 4, 7]],
                  [2, [2, 5, 9, 0]], [7, [7, 11, 2, 5]], [0, [0, 4, 7, 9]], [0, [0, 4, 7, 9]]];   // Dm7 G7 Cmaj7 A7 | Dm7 G7 C6 C6
    const SCALE = [0, 2, 4, 5, 7, 9, 11];
    let c = null, bus = null, nb = null, timer = null, me = null, beat = 60 / 112, start = 0, eighth = 0, lead = 0, leadMidi = 72, burst = 0;
    const hz = m => 440 * Math.pow(2, (m - 69) / 12);
    const noise = () => { if (nb) return nb; nb = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return nb; };
    function env(t, a, d, v) { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); g.connect(bus); return g; }
    function hit(t, hp, bp, d, v) { const s = c.createBufferSource(); s.buffer = noise(); const f1 = c.createBiquadFilter(); f1.type = 'highpass'; f1.frequency.value = hp;
      const f2 = c.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = bp; f2.Q.value = 0.8; s.connect(f1); f1.connect(f2); f2.connect(env(t, 0.002, d, v)); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.05); }
    function osc(t, type, f, g, dur) { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(g); o.start(t); o.stop(t + dur + 0.1); return o; }
    function bass(t, m) { const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.connect(env(t, 0.01, beat * 0.95, 0.32));
      osc(t, 'triangle', hz(m), lp, beat); osc(t, 'sine', hz(m), lp, beat); }
    function keys(t, ms, v) { ms.forEach(m => { const g = env(t, 0.006, 0.55, v); osc(t, 'sine', hz(m), g, 0.6); const g2 = env(t, 0.004, 0.18, v * 0.25); osc(t, 'sine', hz(m) * 2, g2, 0.25); }); }
    function vib(o, t, rate, depth) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = rate; lg.gain.value = depth; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + 2); }
    function play(t, m, dur) {                                   // jedna nuta instrumentu prowadzącego
      const id = LEADS[lead].id, f = hz(m);
      if (id === 'gt') { SqInst.guitar(m, Math.max(0, t - c.currentTime), 0.16); return; }
      if (id === 'vib') { const g = env(t, 0.004, 1.1, 0.16); osc(t, 'sine', f, g, 1.2); const g2 = env(t, 0.003, 0.25, 0.05); osc(t, 'sine', f * 4, g2, 0.3); return; }
      const g = env(t, id === 'fl' ? 0.05 : 0.025, dur * 1.1, id === 'tr' ? 0.1 : 0.13);
      const lp = c.createBiquadFilter(); lp.type = id === 'tr' ? 'bandpass' : 'lowpass'; lp.frequency.value = { sax: 1900, tr: 1400, fl: 3000, cl: 1500 }[id]; lp.Q.value = id === 'tr' ? 2.2 : 0.7; lp.connect(g);
      const o = osc(t, { sax: 'sawtooth', tr: 'sawtooth', fl: 'sine', cl: 'square' }[id], f, lp, dur * 1.2);
      if (id === 'sax' || id === 'fl' || id === 'cl') vib(o, t + 0.12, 5.2, f * 0.006);
      if (id === 'sax') { const o2 = osc(t, 'sawtooth', f * 1.004, lp, dur * 1.2); }
    }
    function lick(t, bar) {                                       // krótka improwizacja na tonach akordu i gamy
      const [, q] = PROG[bar % PROG.length], ok = pc => SCALE.includes(pc) || q.includes(pc);
      let m = leadMidi + (Math.random() < 0.5 ? -2 : 2); m = Math.max(67, Math.min(84, m));
      while (!ok(((m % 12) + 12) % 12)) m++;
      if (q.includes(((m % 12) + 12) % 12) || Math.random() < 0.4) leadMidi = m;
      return m;
    }
    function tick() {
      if (!G || G !== me || G.done) { stop(); return; }
      if (typeof ovOpen !== 'undefined' && ovOpen) { eighth = Math.max(eighth, Math.ceil((c.currentTime + 0.2 - start) / (beat / 2))); return; }
      while (true) {
        const k = eighth, bi = Math.floor(k / 2), off = k % 2, t = start + bi * beat + (off ? beat * 0.66 : 0);   // swing
        if (t > c.currentTime + 0.15) break;
        eighth++; if (t < c.currentTime - 0.02) continue;
        const bar = Math.floor(bi / 4), pos = bi % 4, [root, q] = PROG[bar % PROG.length], nextRoot = PROG[(bar + 1) % PROG.length][0];
        if (!off) hit(t, 6500, 3800, 0.32, pos % 2 ? 0.07 : 0.05);                    // ride na każdą ćwierćnutę
        if (off && pos % 2) hit(t, 6500, 3800, 0.22, 0.045);                          // „ding-ding-a-ding”
        if (!off && pos % 2) hit(t, 5000, 7000, 0.05, 0.05);                          // hi-hat nogą na 2 i 4
        if (!off) {                                                                   // kroczący bas
          const b = 36 + root, m = pos === 0 ? b : pos === 1 ? 36 + q[1] + (q[1] < root ? 12 : 0) : pos === 2 ? 36 + q[2] + (q[2] < root ? 12 : 0) : 36 + nextRoot + (Math.random() < 0.5 ? 1 : -1);
          bass(t, m > 50 ? m - 12 : m);
        }
        if ((pos === 0 && !off) || (pos === 1 && off)) keys(t, q.map(pc => 55 + ((pc - 7 + 12) % 12)), 0.045);   // Charleston w lewej ręce
        const solo = burst > 0 || (bar % 4 < 2);                                      // prowadzący gra frazami, z oddechem
        if (solo && Math.random() < (burst > 0 ? 0.85 : 0.5)) { play(t, lick(t, bar), beat * (off ? 0.4 : 0.6)); }
        if (burst > 0) burst--;
      }
    }
    function startJ() {
      if (SqAudio.enabled === false || (typeof ST !== 'undefined' && ST.set && ST.set.sound === false)) return false;
      c = SqAudio.ac && SqAudio.ac(); if (!c) return false;
      bus = c.createGain(); bus.gain.value = 0.9; bus.connect(c.destination);
      me = G; start = c.currentTime + 0.15; eighth = 0; lead = 0; leadMidi = 72; burst = 0;
      clearInterval(timer); timer = setInterval(tick, 30); return true;
    }
    function stop() { clearInterval(timer); timer = null; if (bus && c) { try { bus.gain.setTargetAtTime(0.0001, c.currentTime, 0.3); } catch (e) {} } me = null; }
    return {
      start: startJ, stop,
      running: () => !!timer,
      nextBeat(after) { if (!timer) return null; const now = c.currentTime, k = Math.ceil((now + after - start) / beat); return start + k * beat - now; },   // za ile sekund wypada najbliższa miara
      swap() { if (!timer) return null; lead = (lead + 1) % LEADS.length; burst = 6; return LEADS[lead].name; },   // ktoś wpadł do wody: nowy instrument zaczyna solówkę
      name: () => LEADS[lead].name,
    };
  })();

  /* ═════════ BASEN ═════════ */
  MG.add('staw', 'staw', {
    start(s) {
      scene('staw-scene', '<div class="st-steam"><i></i><i></i><i></i><i></i><i></i></div><div class="st-pier"><u></u><u></u></div><div class="st-actors" id="stA"></div>' +
        '<div class="st-ring" id="stRing"></div><div class="st-fx" id="stF"></div>');
      const total = 16;
      Object.assign(G, { kind: 'staw', total, n: 0, hits: 0, perfect: 0, cur: null, wait: 1.0, actors: {}, pier: [], lastN: null });
      /* każde zwierzątko jest tylko raz: na pomoście (kolejka), w skoku albo w wodzie; pierwsze cztery czekają na pomoście, reszta już pływa */
      const q = stG(), uniq = [...new Set(G.notes)];
      uniq.forEach((n, i) => { const a = stawActor(n); G.actors[n] = a;
        if (i < 4) { a.st = 'pier'; G.pier.push(a); a.x = q.bx - q.s * (0.75 + i * 0.62); a.y = q.by; }
        else { a.st = 'swim'; a.sx = a.x = q.wx0 + Math.random() * (q.wx1 - q.wx0); a.sy = a.y = q.wy0 + Math.random() * (q.wy1 - q.wy0); a.t0 = -20 - i; a.ph = Math.random() * 6; } });
      stawScore(); MG.tools.loop(stawStep); G.jazz = JZ.start();
    },
    press(n, src) {
      const g = G, j = g.cur; if (!j || j.done) return;
      const t = G.t - (src === 'mic' ? 0.12 : 0), dt = t - j.land;
      if (n !== j.n || Math.abs(dt) > 0.32) { if (dt > -0.6) stawMiss(j, n !== j.n ? 'To nie ' + ch(n).name + '!' : dt < 0 ? 'Za wcześnie!' : 'Za późno!'); return; }
      j.done = true; g.hits++; const perfect = Math.abs(dt) < 0.12; if (perfect) g.perfect++;
      stawSplash(j, true, perfect ? 'Idealnie!' : 'Plusk!'); stawScore();
    },
  });
  // pomost z lewej; zwierzątka stoją na nim przodem do wody, skaczą do basenu i w nim zostają.
  // Gdy na pomoście robi się pusto, najdłużej pływające zwierzątko powolutku podpływa do drabinki, wychodzi i wraca na koniec kolejki.
  // Tło (1600×900) leży jak w CSS: cover, 66% 100% — stąd wiadomo, gdzie na ekranie jest woda (wx0–wx1, wy0–wy1), przy każdych proporcjach okna.
  const stG = () => { const W = stage.clientWidth, H = stage.clientHeight, k = Math.max(W / 1600, H / 900), ox = (W - 1600 * k) * 0.66, oy = H - 900 * k, s = Math.min(Math.min(W, H) * 0.19, W * 0.15);
    const by = Math.max(H * 0.42, Math.min(H * 0.62, oy + 645 * k)), wy0 = Math.max(by + s * 0.35, oy + 650 * k), wx0 = Math.max(W * 0.38, ox + 770 * k), wx1 = Math.min(W - s * 0.95, ox + 1370 * k);
    return { W, H, bx: W * 0.25, by, s, wx0, wx1, wy0, wy1: Math.max(wy0 + 6, oy + 768 * k) }; };
  function stawScore() { score('💦 <b>' + G.hits + '</b> / ' + G.total); prog(G.n / G.total); }
  function stawActor(n) {
    const e = document.createElement('div'); e.className = 'st-actor'; e.innerHTML = '<span class="sf">' + animal(n, 'stoi') + '</span>'; $('#stA').appendChild(e);
    return { n, el: e, img: e.querySelector('img'), sf: e.querySelector('.sf'), st: 'pier', x: 0, y: 0, face: 1, pose: 'stoi', t0: 0, ph: Math.random() * 6 };
  }
  function stawPose(a, pose) { if (a.pose === pose) return; a.pose = pose; a.img.src = poseImg(a.n, pose); }
  function stawMove(a, tx, ty, sp, dt) { const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy); if (d < 1) { a.x = tx; a.y = ty; return true; } const k = Math.min(1, sp * dt / d); a.x += dx * k; a.y += dy * k; if (Math.abs(dx) > 1) a.face = dx > 0 ? 1 : -1; return false; }
  function stawStep(dt) {
    const g = G, q = stG(), T = G.t, pier = stage.querySelector('.st-pier'); if (pier) pier.style.top = (q.by - q.H * 0.005).toFixed(1) + 'px';
    // kolejny skok: losowe zwierzątko z pomostu (jeśli się da — inne niż poprzednio)
    if (!g.cur || (g.cur.done && T > g.cur.land + 0.45)) {
      if (g.n >= g.total) { if (!g.fin) { g.fin = true; JZ.stop(); later(g, 900, () => finish(g.hits / g.total, 'Wskoki w rytm: <b>' + g.hits + '</b> z ' + g.total + ' · idealne: ' + g.perfect)); } }
      else if ((g.wait -= dt) <= 0 && g.pier.length && g.pier[0].arrived) {
        const ready = g.pier.filter(a => a.arrived), cand = ready.length > 1 ? ready.filter(a => a.n !== g.lastN) : ready, a = pick(cand.length ? cand : ready);
        g.pier.splice(g.pier.indexOf(a), 1); g.lastN = a.n;
        let D = 1.7 - 0.6 * g.n / g.total; if (g.jazz) { const nb = JZ.nextBeat(D); if (nb) D = nb; }   // plusk wypada na miarę jazzu
        a.st = 'jump'; a.x0 = a.x; a.y0 = a.y;
        let wx = 0, wy = 0, bestD = -1;                       // miejsce lądowania jak najdalej od pływających
        for (let k = 0; k < 8; k++) { const x = q.wx0 + Math.random() * (q.wx1 - q.wx0), y = q.wy0 + Math.random() * (q.wy1 - q.wy0);
          const dmin = Object.values(g.actors).filter(o => o.st === 'swim' || o.st === 'out').reduce((m, o) => Math.min(m, Math.hypot(o.x - x, (o.y - y) * 2)), 1e9);
          if (dmin > bestD) { bestD = dmin; wx = x; wy = y; } }
        g.cur = { n: a.n, a, t0: T, land: T + D, D, done: false, wx, wy }; g.n++; g.wait = 0.25;
        if (g.st.ch === 0) { const b = document.createElement('b'); b.style.background = color(a.n); b.textContent = a.n; a.el.appendChild(b); a.badge = b; }
        stawScore();
      }
    }
    // ktoś musi wrócić na pomost, żeby było kogo wysłać do skoku
    const all = Object.values(g.actors), going = all.filter(a => a.st === 'out' || a.st === 'climb').length;
    if (g.n < g.total && g.pier.length + going < 2) { const sw = all.filter(a => a.st === 'swim').sort((a, b) => a.t0 - b.t0)[0]; if (sw) sw.st = 'out'; }
    const lx = q.bx + q.s * 0.15, ly = q.by + q.s * 0.5;           // drabinka przy końcu pomostu
    all.forEach(a => {
      let rot = 0, swim = false;
      if (a.st === 'pier') { const i = g.pier.indexOf(a); a.arrived = stawMove(a, q.bx - q.s * (0.75 + i * 0.62), q.by, q.s * 1.5, dt); if (a.arrived) a.face = 1; stawPose(a, i === 0 ? 'skacze' : 'stoi'); a.el.classList.toggle('hop', i === 0 && a.arrived); }
      else if (a.st === 'jump') { const j = g.cur, u = Math.min(1, (T - j.t0) / j.D); a.face = 1; stawPose(a, 'skacze'); a.el.classList.remove('hop');
        a.x = a.x0 + (j.wx - a.x0) * u; a.y = a.y0 + (j.wy - a.y0) * u - Math.sin(Math.PI * u) * q.s * 2.0; rot = u * 40 - 10;
        if (u >= 1) { a.st = 'swim'; a.t0 = T; a.sx = j.wx; a.sy = j.wy; if (a.badge) { a.badge.remove(); a.badge = null; } } }
      else if (a.st === 'swim') { swim = true; const k = (T - a.t0) * 0.35 + a.ph, nx = Math.max(q.wx0, Math.min(q.wx1, a.sx + Math.sin(k) * q.s * 0.55)), ny = Math.max(q.wy0, Math.min(q.wy1, a.sy + Math.cos(k * 0.8) * q.s * 0.1));   // także po obróceniu telefonu nikt nie wypłynie na trawę
        if (Math.abs(nx - a.x) > 0.2) a.face = nx > a.x ? 1 : -1; a.x = nx; a.y = ny; stawPose(a, 'skacze'); }
      else if (a.st === 'out') { swim = true; if (stawMove(a, lx, ly, q.s * 0.55, dt)) { a.st = 'climb'; a.t0 = T; } }
      else if (a.st === 'climb') { const u = Math.min(1, (T - a.t0) / 0.9); a.x = lx + (q.bx - q.s * 0.2 - lx) * u; a.y = ly + (q.by - ly) * u - Math.sin(Math.PI * u) * q.s * 0.25; a.face = -1;
        if (u >= 1) { a.st = 'pier'; a.arrived = false; g.pier.push(a); } }
      a.el.classList.toggle('swim', swim);
      a.el.style.cssText = 'left:' + a.x + 'px;top:' + a.y + 'px;width:' + (q.s * 0.85) + 'px;transform:translate(-50%,' + (swim ? '-62%' : '-92%') + ') rotate(' + rot.toFixed(1) + 'deg)';
      a.sf.style.transform = a.face > 0 ? 'scaleX(-1)' : '';       // obrazki patrzą w lewo — w prawo odbijamy
    });
    const j = g.cur; if (!j) return;
    const r = $('#stRing'), left = Math.max(0, j.land - T);
    r.style.cssText = 'left:' + j.wx + 'px;top:' + j.wy + 'px;transform:translate(-50%,-50%) scale(' + (1 + 2.2 * left / j.D).toFixed(3) + ');opacity:' + (j.done ? 0 : 1) + ';border-color:' + (g.st.ch === 0 ? color(j.n) : '#fff');
    if (!j.done && T > j.land + 0.32) stawMiss(j, 'Za późno!');
  }
  function stawMiss(j, why) { if (j.done) return; j.done = true; SqAudio.oops(); stawSplash(j, false, why); stawScore(); }
  function stawSplash(j, ok, text) {
    const nm = G.jazz ? JZ.swap() : null; if (nm) later(G, 450, () => { const q2 = stG(); pop(q2.W * 0.5, q2.H * 0.16, nm + ' prowadzi!', 'good'); });   // wpadł do wody → nowy instrument prowadzący
    const q = stG(), fx = $('#stF'); if (!fx) return;
    const sp = document.createElement('div'); sp.className = 'st-sp' + (ok ? '' : ' bad'); sp.style.left = j.wx + 'px'; sp.style.top = j.wy + 'px';
    let h = '<span class="rg"></span><span class="rg r2"></span>';
    for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.12 + 0.76 * i / 8), v = (ok ? 46 : 30) + Math.random() * 30; h += '<i style="--dx:' + (Math.cos(a) * v).toFixed(0) + 'px;--dy:' + (Math.sin(a) * v * 1.4).toFixed(0) + 'px;animation-delay:' + (Math.random() * 0.06).toFixed(2) + 's"></i>'; }
    sp.innerHTML = h; fx.appendChild(sp); setTimeout(() => sp.remove(), 1000);
    if (ok) SqAudio.pop();
    pop(j.wx, j.wy - q.s, text, ok ? 'good' : 'bad');
  }
})();
