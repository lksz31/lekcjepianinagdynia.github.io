/* ══ Squishy Przygoda — WERSJA TESTOWA (kod „Lukasz”) ══
   Bez mapy: każde zadanie osobno, w oryginalnej wersji, z opisem — plus nowe tryby do przetestowania.
   Ta wersja ma osobny zapis postępu i swoje kopie skryptów (zmiany tutaj nie dotykają gry dla wszystkich). */
'use strict';
const SqLab = (() => {
  const api = {};
  const NOTES = ['CDE', 'CDEFG', 'CDEFGAH'];
  const LV = ['Poziom 1 · C D E', 'Poziom 2 · C D E F G', 'Poziom 3 · C D E F G A H'];
  const ORD = 'CDEFGAH';
  ST.chars = SQ_ORDER.split(''); ST.seen.intro = true; ST.set.teacher = true;

  /* ───────── wspólne narzędzia nowych trybów ───────── */
  const rndI = n => Math.floor(Math.random() * n);
  const pick = a => a[rndI(a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rndI(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const alive = g => G === g && !g.done;
  const later = (g, ms, f) => setTimeout(() => { if (alive(g)) f(); }, ms);
  const score = html => { const e = $('#labScore'); if (e) e.innerHTML = html; };
  const prog = p => { $('#progBar').style.width = Math.min(100, p * 100) + '%'; };
  const starsOf = p => p >= 0.9 ? 3 : p >= 0.7 ? 2 : p >= 0.4 ? 1 : 0;
  const finish = (p, stats) => { G.pct = p; finishStation(starsOf(p), stats); };
  const animal = (k, pose, cls) => '<img class="' + (cls || '') + '" src="' + poseImg(k, pose || 'stoi') + '" alt="' + k + '" draggable="false">';
  const color = k => (ch(k) || {}).color || '#64748b';
  function scene(cls, html) {
    stage.innerHTML = '<div class="mg-scene lab-scene ' + cls + '">' + html + '<div class="mg-score" id="labScore"></div></div>';
    return stage.firstChild;
  }
  // nuty grane przez samą grę: słychać je także przy mikrofonie, a mikrofon w tym czasie „nie słucha”
  function sing(n, dur = 0.8, when = 0, vol = 0.42) {
    const q = SqAudio.quiet; SqAudio.quiet = false; SqAudio.note(n, dur, when, vol); SqAudio.quiet = q;
    if (G) G.deaf = Math.max(G.deaf || 0, performance.now() + (when + Math.min(dur, 0.9)) * 1000 + 250);
  }
  const deaf = src => src === 'mic' && G.deaf && performance.now() < G.deaf;
  const cardNotes = ci => {                       // melodia z losowej karty tego poziomu (pojedyncze nuty, bez pauz)
    const ex = pick(SQ_EX.filter(e => e.level === ci + 1 && !e.lines.join(' ').includes('+')).concat([]));
    return { ex, toks: parseEx(ex).flat(2).map(t => ({ n: t.notes[0], long: t.long })).filter(t => ORD.includes(t.n)) };
  };
  const pop = (x, y, text, cls) => MG.tools.popText(x, y, text, cls);
  /* bez podpowiedzi na klawiszach — dopiero gdy przez 7 s nikt nic nie zagra, świeci klawisz, na który czeka gra */
  const IDLE_MS = 7000, EXPECT = {
    echo: g => g.listen ? g.seq[g.pos] : null,
    ogrod: g => !g.busy ? g.seq[g.pos] : null,
    pociag: g => !g.busy && g.rounds[g.round] ? g.rounds[g.round][g.pos] : null,
    dlugie: g => !g.hold && !g.lock && g.seq[g.pos] ? g.seq[g.pos].n : null,
    burza: g => { const d = g.drops.filter(d => !d.out).sort((a, b) => b.u - a.u)[0]; return d ? d.n : null; },
  };
  setInterval(() => {
    const g = G; if (!g || g.done || g.paused || ovOpen || !EXPECT[g.kind]) return;
    const n = EXPECT[g.kind](g), now = performance.now();
    if (!n) { g.lastAct = now; return; }
    if (now - (g.lastAct || now) > IDLE_MS) { hintKey(n); g.lastAct = now; }
  }, 400);
  document.addEventListener('pointerdown', () => { if (G) G.lastAct = performance.now(); }, true);
  document.addEventListener('keydown', () => { if (G) G.lastAct = performance.now(); }, true);

  /* ═════════ 1. ECHO W GROCIE ═════════ */
  MG.add('echo', 'echo', {
    start(s) {
      scene('echo-scene', '<div class="echo-crystal" id="ecCr"><i></i></div><div class="echo-singer" id="ecS"></div><div class="echo-dots" id="ecD"></div><div class="lab-msg" id="ecM"></div>');
      Object.assign(G, { kind: 'echo', round: 0, total: 6, len: [2, 3, 4][s.ch], seq: [], pos: 0, ok: 0, miss: 0, listen: false, err: 0 });
      echoScore(); later(G, 700, () => echoRound(G));
    },
    press(n, src) {
      const g = G; if (!g.listen || deaf(src)) return;
      const dots = [...document.querySelectorAll('#ecD i')];
      if (n === g.seq[g.pos]) {
        dots[g.pos].className = 'ok'; g.pos++;
        const q = SqAudio.quiet; SqAudio.quiet = false; SqAudio.note(n, 0.6, 0.32, 0.12); SqAudio.quiet = q;   // grota odpowiada cichym echem
        if (g.pos >= g.seq.length) {
          g.listen = false; g.round++; if (!g.err) g.ok++;
          const cr = $('#ecCr'); cr.style.setProperty('--s', (0.45 + 0.11 * g.round).toFixed(2)); cr.classList.remove('glow'); void cr.offsetWidth; cr.classList.add('glow');
          SqAudio.sparkle(); $('#ecM').textContent = g.err ? 'Udało się!' : rnd(['Brawo! Kryształ rośnie!', 'Pięknie powtórzone!', 'Super echo!']);
          echoScore();
          if (g.round >= g.total) later(g, 1300, () => finish((g.ok + 0.5 * (g.total - g.ok)) / g.total, 'Rundy bez pomyłki: <b>' + g.ok + '</b> z ' + g.total));
          else later(g, 1300, () => echoRound(g));
        }
      } else {
        g.listen = false; g.err++; g.miss++; SqAudio.oops();
        dots.forEach(d => d.className = ''); $('#ecM').textContent = 'Ups! Posłuchaj jeszcze raz…';
        const im = $('#ecS img'); if (im) setPose(im, g.singer, 'zdziwiony', 900);
        later(g, 1100, () => echoPlay(g));
      }
    },
  });
  function echoScore() { score('💎 <b>' + G.round + '</b> / ' + G.total); prog(G.round / G.total); }
  function echoRound(g) {
    const L = Math.min(g.len + (g.round >= 3 ? 1 : 0), 5);
    g.seq = Array.from({ length: L }, () => pick(g.notes)); g.err = 0; g.singer = pick(g.notes);
    $('#ecS').innerHTML = animal(g.singer, 'spiewa');
    $('#ecD').innerHTML = g.seq.map(() => '<i></i>').join('');
    echoPlay(g);
  }
  function echoPlay(g) {
    g.listen = false; g.pos = 0; $('#ecM').textContent = 'Posłuchaj…';
    const im = $('#ecS img'); if (im) im.src = poseImg(g.singer, 'spiewa');
    const dots = [...document.querySelectorAll('#ecD i')]; dots.forEach(d => d.className = '');
    g.seq.forEach((n, i) => later(g, i * 650, () => { sing(n, 0.6); dots[i].className = 'on'; }));
    later(g, g.seq.length * 650 + 250, () => { dots.forEach(d => d.className = ''); g.listen = true; g.lastAct = performance.now(); $('#ecM').textContent = 'Teraz ty — powtórz!'; if (im) im.src = poseImg(g.singer, 'stoi'); });
  }

  /* ═════════ 2. KTO MIESZKA WYŻEJ? ═════════ */
  MG.add('wyzej', 'wyzej', {
    start(s) {
      const kc = ST.kibic || 'C';
      scene('wyzej-scene', '<div class="wz-stairs" id="wzSt">' + Array.from({ length: 10 }, (_, i) => '<i style="--i:' + i + '"></i>').join('') + '<div class="wz-climber" id="wzC">' + animal(kc, 'stoi') + '</div></div>' +
        '<div class="wz-pair"><button class="wz-card" id="wzA"></button><button class="wz-card" id="wzB"></button></div><div class="lab-msg" id="wzM"></div><button class="chip-btn wz-again" id="wzR">🔁 Posłuchaj jeszcze raz</button>');
      Object.assign(G, { kind: 'wyzej', round: 0, total: 10, ok: 0, step: 0, listen: false, a: null, b: null });
      $('#wzA').onclick = () => wyzejPick(G, G.a, 'tap'); $('#wzB').onclick = () => wyzejPick(G, G.b, 'tap');
      $('#wzR').onclick = () => { if (G.listen) wyzejPlay(G); };
      wyzejScore(); later(G, 600, () => wyzejRound(G));
    },
    press(n, src) { if (deaf(src)) return; if (n === G.a || n === G.b) wyzejPick(G, n, src); },
  });
  function wyzejScore() { score('🪜 <b>' + G.ok + '</b> / ' + G.total); prog(G.round / G.total); }
  function wyzejRound(g) {
    let a, b; do { a = pick(g.notes); b = pick(g.notes); } while (a === b);
    g.a = a; g.b = b;
    $('#wzA').innerHTML = animal(a) + '<b style="background:' + color(a) + '">' + a + '</b>'; $('#wzB').innerHTML = animal(b) + '<b style="background:' + color(b) + '">' + b + '</b>';
    ['#wzA', '#wzB'].forEach(q => $(q).className = 'wz-card');
    wyzejPlay(g);
  }
  function wyzejPlay(g) {
    g.listen = false; $('#wzM').textContent = 'Posłuchaj: kto zaśpiewa wyżej?';
    [[g.a, '#wzA', 0], [g.b, '#wzB', 900]].forEach(([n, q, t]) => later(g, t, () => { sing(n, 0.8); const c = $(q); c.classList.remove('sing'); void c.offsetWidth; c.classList.add('sing'); }));
    later(g, 1700, () => { g.listen = true; $('#wzM').textContent = 'Kto był wyżej? Kliknij albo zagraj jego nutę.'; });
  }
  function wyzejPick(g, n, src) {
    if (!g.listen || !alive(g)) return; g.listen = false;
    if (src === 'tap') SqAudio.note(n, 0.6);
    const hi = ORD.indexOf(g.a) > ORD.indexOf(g.b) ? g.a : g.b, good = n === hi;
    $(hi === g.a ? '#wzA' : '#wzB').classList.add('right');
    if (good) { g.ok++; g.step++; SqAudio.note('G', 0.3, 0.1, 0.25); SqAudio.note('C', 0.5, 0.22, 0.25, 5); $('#wzM').textContent = 'Tak! ' + ch(hi).name + ' (' + hi + ') mieszka wyżej.'; }
    else { SqAudio.oops(); $('#wzM').textContent = 'Wyżej był ' + ch(hi).name + ' (' + hi + ') — posłuchaj różnicy.'; $(n === g.a ? '#wzA' : '#wzB').classList.add('wrong'); }
    $('#wzC').style.setProperty('--k', g.step);
    g.round++; wyzejScore();
    if (g.round >= g.total) later(g, 1500, () => finish(g.ok / g.total, 'Dobre odpowiedzi: <b>' + g.ok + '</b> z ' + g.total));
    else later(g, 1600, () => wyzejRound(g));
  }

  /* ── jazzowe combo do stawu: perkusja (ride + hi-hat), kroczący bas, akordy fortepianu i instrument prowadzący,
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

  /* ═════════ 3. KĄPIEL W STAWIE ═════════ */
  MG.add('staw', 'staw', {
    start(s) {
      scene('staw-scene', '<div class="st-pier"><i></i><i></i><i></i><u></u><u></u></div><div class="st-actors" id="stA"></div>' +
        '<div class="st-ring" id="stRing"></div><div class="st-fx" id="stF"></div>');
      const total = 16;
      Object.assign(G, { kind: 'staw', total, n: 0, hits: 0, perfect: 0, cur: null, wait: 1.0, actors: {}, pier: [], lastN: null });
      /* każde zwierzątko jest tylko raz: na pomoście (kolejka), w skoku albo w stawie; pierwsze cztery czekają na pomoście, reszta już pływa */
      const q = stG(), uniq = [...new Set(G.notes)];
      uniq.forEach((n, i) => { const a = stawActor(n); G.actors[n] = a;
        if (i < 4) { a.st = 'pier'; G.pier.push(a); a.x = q.bx - q.s * (0.75 + i * 0.62); a.y = q.by; }
        else { a.st = 'swim'; a.sx = a.x = q.W * (0.5 + Math.random() * 0.35); a.sy = a.y = q.H * (0.74 + Math.random() * 0.1); a.t0 = -20 - i; a.ph = Math.random() * 6; } });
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
  // pomost z lewej; zwierzątka stoją na nim przodem do wody, skaczą do stawu i w nim zostają.
  // Gdy na pomoście robi się pusto, najdłużej pływające zwierzątko powolutku podpływa do drabinki, wychodzi i wraca na koniec kolejki.
  const stG = () => { const W = stage.clientWidth, H = stage.clientHeight; return { W, H, bx: W * 0.25, by: H * 0.575, s: Math.min(W, H) * 0.17 }; };
  function stawScore() { score('💦 <b>' + G.hits + '</b> / ' + G.total); prog(G.n / G.total); }
  function stawActor(n) {
    const e = document.createElement('div'); e.className = 'st-actor'; e.innerHTML = '<span class="sf">' + animal(n, 'stoi') + '</span>'; $('#stA').appendChild(e);
    return { n, el: e, img: e.querySelector('img'), sf: e.querySelector('.sf'), st: 'pier', x: 0, y: 0, face: 1, pose: 'stoi', t0: 0, ph: Math.random() * 6 };
  }
  function stawPose(a, pose) { if (a.pose === pose) return; a.pose = pose; a.img.src = poseImg(a.n, pose); }
  function stawMove(a, tx, ty, sp, dt) { const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy); if (d < 1) { a.x = tx; a.y = ty; return true; } const k = Math.min(1, sp * dt / d); a.x += dx * k; a.y += dy * k; if (Math.abs(dx) > 1) a.face = dx > 0 ? 1 : -1; return false; }
  function stawStep(dt) {
    const g = G, q = stG(), T = G.t;
    // kolejny skok: losowe zwierzątko z pomostu (jeśli się da — inne niż poprzednio)
    if (!g.cur || (g.cur.done && T > g.cur.land + 0.45)) {
      if (g.n >= g.total) { if (!g.fin) { g.fin = true; JZ.stop(); later(g, 900, () => finish(g.hits / g.total, 'Wskoki w rytm: <b>' + g.hits + '</b> z ' + g.total + ' · idealne: ' + g.perfect)); } }
      else if ((g.wait -= dt) <= 0 && g.pier.length && g.pier[0].arrived) {
        const ready = g.pier.filter(a => a.arrived), cand = ready.length > 1 ? ready.filter(a => a.n !== g.lastN) : ready, a = pick(cand.length ? cand : ready);
        g.pier.splice(g.pier.indexOf(a), 1); g.lastN = a.n;
        let D = 1.7 - 0.6 * g.n / g.total; if (g.jazz) { const nb = JZ.nextBeat(D); if (nb) D = nb; }   // plusk wypada na miarę jazzu
        a.st = 'jump'; a.x0 = a.x; a.y0 = a.y;
        let wx = 0, wy = 0, bestD = -1;                       // miejsce lądowania jak najdalej od pływających
        for (let k = 0; k < 8; k++) { const x = q.W * (0.42 + Math.random() * 0.4), y = q.H * (0.72 + Math.random() * 0.13);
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
      else if (a.st === 'swim') { swim = true; const k = (T - a.t0) * 0.35 + a.ph, nx = a.sx + Math.sin(k) * q.s * 0.55, ny = a.sy + Math.cos(k * 0.8) * q.s * 0.1;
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

  /* ═════════ 4. OGRÓD NUTEK ═════════ */
  MG.add('ogrod', 'ogrod', {
    start(s) {
      const { ex, toks } = cardNotes(s.ch), notes = toks.slice(0, [8, 10, 12][s.ch]).map(t => t.n);
      scene('ogrod-scene', '<div class="og-title">🎼 ' + esc(ex.title) + '</div><div class="og-beds" id="ogB">' +
        notes.map((n, i) => '<div class="og-bed" data-i="' + i + '"><span class="og-flower">🌱</span><b style="background:' + color(n) + '">' + n + '</b></div>').join('') + '</div><div class="og-can" id="ogC">🚿</div><div class="lab-msg" id="ogM">Zagraj nutę kwiatka, nad którym jest konewka!</div>');
      Object.assign(G, { kind: 'ogrod', seq: notes, pos: 0, miss: 0, busy: false });
      ogrodScore(); later(G, 200, () => ogrodCan(G));
    },
    press(n, src) {
      const g = G; if (g.busy || deaf(src)) return;
      const bed = document.querySelectorAll('.og-bed')[g.pos];
      if (n !== g.seq[g.pos]) { g.miss++; SqAudio.oops(); const c = $('#ogC'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); return; }
      bed.classList.add('bloom'); bed.querySelector('.og-flower').textContent = pick(['🌷', '🌸', '🌼', '🌻', '🌺', '💐']);
      g.pos++; ogrodScore();
      if (g.pos >= g.seq.length) {
        g.busy = true; $('#ogC').classList.add('gone'); $('#ogM').textContent = 'Cały ogród kwitnie! Posłuchaj swojej melodii…';
        document.querySelectorAll('.og-bed').forEach((b, i) => later(g, 500 + i * 420, () => { b.classList.remove('dance'); void b.offsetWidth; b.classList.add('dance'); sing(g.seq[i], 0.5); }));
        later(g, 900 + g.seq.length * 420, () => finish(g.seq.length / (g.seq.length + g.miss), 'Podlane kwiatki: <b>' + g.seq.length + '</b> · pomyłki: ' + g.miss));
      } else ogrodCan(g);
    },
  });
  function ogrodScore() { score('🌷 <b>' + G.pos + '</b> / ' + G.seq.length); prog(G.pos / G.seq.length); }
  function ogrodCan(g) {
    const bed = document.querySelectorAll('.og-bed')[g.pos], r = bed.getBoundingClientRect(), sr = stage.getBoundingClientRect(), c = $('#ogC');
    c.style.left = (r.left - sr.left + r.width * 0.5) + 'px'; c.style.top = (r.top - sr.top - 8) + 'px';
    document.querySelectorAll('.og-bed').forEach((b, i) => b.classList.toggle('now', i === g.pos));
  }

  /* ═════════ 5. POCIĄG Z WAGONIKAMI ═════════ */
  MG.add('pociag', 'pociag', {
    start(s) {
      scene('pociag-scene', '<div class="pc-yard" id="pcY"></div><div class="pc-track"><div class="pc-train" id="pcT"><span class="pc-loco">🚂</span></div></div><div class="lab-msg" id="pcM"></div>');
      const up = G.notes.slice();
      Object.assign(G, { kind: 'pociag', rounds: s.ch === 0 ? [up, up.slice().reverse(), up] : [up, up.slice().reverse()], round: -1, pos: 0, miss: 0, busy: true, done2: 0 });
      pcScore(); later(G, 300, () => pcRound(G));
    },
    press(n, src) { if (!deaf(src)) pcPick(G, n, src); },
  });
  function pcScore() { const tot = G.rounds.reduce((a, r) => a + r.length, 0); score('🚃 <b>' + G.done2 + '</b> / ' + tot); prog(G.done2 / tot); }
  function pcRound(g) {
    g.round++; g.pos = 0; g.busy = false;
    const seq = g.rounds[g.round], dir = g.round === 1 ? 'od końca: od ' + seq[0] + ' w dół do ' + seq[seq.length - 1] : 'po kolei: ' + seq[0] + ', ' + seq[1] + ', ' + seq[2] + '…';
    $('#pcM').textContent = 'Doczep wagoniki ' + dir;
    const t = $('#pcT'); t.className = 'pc-train'; t.innerHTML = '<span class="pc-loco">🚂</span>';
    $('#pcY').innerHTML = shuffle(seq).map(n => '<button class="pc-wagon" data-n="' + n + '" style="--c:' + color(n) + '">' + animal(n) + '<b>' + n + '</b></button>').join('');
    document.querySelectorAll('.pc-wagon').forEach(w => w.onclick = () => pcPick(g, w.dataset.n, 'tap'));
  }
  function pcPick(g, n, src) {
    if (g.busy || !alive(g)) return;
    const seq = g.rounds[g.round], w = document.querySelector('.pc-wagon[data-n="' + n + '"]:not(.on)');
    if (src === 'tap') SqAudio.note(n, 0.7);
    if (n !== seq[g.pos] || !w) { g.miss++; SqAudio.oops(); if (w) { w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); } return; }
    w.classList.add('on'); $('#pcT').appendChild(w); g.pos++; g.done2++; pcScore();
    if (g.pos >= seq.length) {
      g.busy = true; $('#pcM').textContent = 'Wszyscy na pokładzie! Ruszamy! 🎶';
      const t = $('#pcT'); later(g, 500, () => t.classList.add('go'));
      [...t.querySelectorAll('.pc-wagon')].forEach((wg, i) => later(g, 700 + i * 330, () => { wg.classList.add('sing'); sing(wg.dataset.n, 0.45); }));
      const last = g.round >= g.rounds.length - 1;
      later(g, 1300 + seq.length * 330, () => last ? finish(g.done2 / (g.done2 + g.miss), 'Doczepione wagoniki: <b>' + g.done2 + '</b> · pomyłki: ' + g.miss) : pcRound(g));
    }
  }

  /* ═════════ 6. GUMA BALONOWA (długie i krótkie) ═════════
     Trzy zwierzątka stoją w kółeczku na kocyku i po kolei dmuchają balony, a reszta bawi się w tle: skacze na skakance
     i gra w ping-ponga. Kto dmuchnął, idzie się bawić, a ktoś z zabawy wraca do kółeczka; chętny z kółeczka wchodzi na środek.
     Balon jest duży (długa nuta — trzymaj) albo mały (krótka nuta). Za duży pęka i oblepia buzię,
     za mały — „mógł być większy”. Liczy się zielona strefa wokół buzi. */
  // margines błędu: balonik ma być w strefie (nie dużo mniejszy ani dużo większy niż trzeba)
  const DL_WIN = { long: [1.0, 1.75], short: [0.08, 0.5] }, DL_FULL = 2.0;
  const dlWin = q => DL_WIN[q.long ? 'long' : 'short'];
  /* zebrane balony mają fizykę: wypór niesie je do samej góry ekranu, odbijają się od siebie i od ścian;
     można złapać balon palcem/myszką, przesuwać go i rzucać nim w inne balony. Zostają przy „Graj dalej”. */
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
  MG.add('dlugie', 'dlugie', {
    start(s) {
      const N = 10, seq = Array.from({ length: N }, (_, i) => ({ n: null, long: i % 3 === 1 ? true : Math.random() < 0.4 }));   // kto dmucha, okazuje się po drodze
      scene('dlugie-scene', '<i class="dl-bg" id="dlBg"></i><i class="dl-rug" id="dlRug"></i><div class="dl-world" id="dlW"><img class="dl-post" id="dlPost" src="lab-c86f15a9fc12f45d/slupek.webp" alt=""><img class="dl-tab" id="dlTab" src="lab-c86f15a9fc12f45d/stolik-bok.webp" alt=""><canvas class="dl-rope" id="dlRope"></canvas>' +
        '<i class="dl-pad" id="dlP1"></i><i class="dl-pad" id="dlP2"></i><i class="dl-ball" id="dlBall"></i></div>' +
        '<div class="dl-stage" id="dlStage"><div class="dl-balloon gone" id="dlB"><span class="dl-mark hi"></span><span class="dl-mark lo"></span><i></i></div></div><div class="lab-msg" id="dlM"></div>');
      Object.assign(G, { kind: 'dlugie', seq, pos: 0, ok: 0, hold: null, lock: true, act: {}, pong: { t: 0, dir: 1 }, rope: null });
      ORD.split('').forEach(k => ['dmucha', 'guma', 'kreci'].forEach(p => { const im = new Image(); im.src = poseImg(k, p); }));
      // w kółeczku stoją ci, którzy umieją zagrać (nutki poziomu); jedno z nich na razie się bawi, żeby było się z kim zamieniać
      const cast = s.lab ? ORD.split('') : G.notes.slice(), can = shuffle(G.notes), rest = shuffle(cast.filter(n => !can.includes(n))), inC = Math.min(3, can.length - 1), circle = can.slice(0, inC).concat(rest.splice(0, 3 - inC)), play = shuffle(can.slice(inC).concat(rest));
      // im więcej zwierzątek, tym więcej zabaw: jedno odbija piłeczkę samo, dwa grają w ping-ponga albo skaczą na skakance, cztery robią jedno i drugie
      G.slots = play.length > 3 ? DL_PLAY : play.length === 3 ? ['RT', 'RJ', 'PL'] : play.length === 2 ? pick([['RT', 'RJ'], ['PL', 'PR']]) : ['PL'];
      [['#dlRope', 'RT'], ['#dlPost', 'RT'], ['#dlTab', 'PR'], ['#dlBall', 'PL']].forEach(([q, at]) => { $(q).style.display = G.slots.includes(at) ? '' : 'none'; });
      circle.concat(play).forEach((n, i) => { const at = i < circle.length ? 'K' + i : G.slots[i - circle.length]; if (!at) return;
        const el = document.createElement('div'); el.className = 'dl-act'; el.innerHTML = '<i class="sh"></i><div class="bd"><img alt="' + n + '" draggable="false"></div><b style="background:' + color(n) + '">' + n + '</b>'; $('#dlW').appendChild(el);
        const o = G.act[n] = { n, el, body: el.querySelector('.bd'), img: el.querySelector('img'), sh: el.querySelector('.sh'), at, dir: 'R', ph: i * 1.3, since: i, hop: 0 }; dlPose(o, DL_ROLE[at][0], DL_ROLE[at][1]); });
      if (!s.cont) DL_KEEP = [];                          // „Graj dalej” zostawia zebrane balony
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
    const g = G; if (!g || g.kind !== 'dlugie' || !g.hold || g.hold.src !== src || (n && n !== g.hold.n)) return;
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
    const g = G; if (!g || g.kind !== 'dlugie' || !g.hold || g.hold.src !== 'mic') return;
    const now = performance.now();
    if (rms > 0.006) g.hold.quietSince = 0; else if (!g.hold.quietSince) g.hold.quietSince = now; else if (now - g.hold.quietSince > 140) dlRelease('mic');
  };

  /* ═════════ ROZGNIEWANA CHMURKA (zadanie przy chmurce na ścieżce) ═════════
     Burzowa chmurka zrzuca krople z nutkami. Zagraj nutę kropli, zanim spadnie — kropla zamienia się w iskierkę,
     a chmurka z każdą złapaną kroplą się uspokaja (jaśnieje, mniej się trzęsie). Na końcu rozpogadza się i wychodzi tęcza.
     Poziom 1: krople z literką i kolorem · 2: tylko kolor · 3: zwykła kropla, chmurka „mruczy” jej dźwięk. */
  MG.add('burza', 'burza', {
    start(s) {
      scene('burza-scene', '<div class="bz-view" id="bzV"><i class="bz-bg"></i><i class="bz-bg po" id="bzD"></i><i class="bz-bg blysk" id="bzB"></i></div><canvas class="bz-pour" id="bzP"></canvas><div class="bz-cloud" id="bzC"><i class="angry"></i><i class="happy"></i></div><div class="bz-flash" id="bzF"></div>' +
        '<div class="bz-row" id="bzW">' + G.notes.map(n => '<div class="bz-ani" data-n="' + n + '">' + animal(n, 'smutny') + '</div>').join('') + '</div><div class="bz-rain" id="bzR"></div><div class="lab-msg" id="bzM"></div>');
      Object.assign(G, { kind: 'burza', total: 60, n: 0, caught: 0, lost: 0, wrong: 0, drops: [], wait: 1.2, calm: 0, burst: null, intro: true });
      stage.firstChild.insertAdjacentHTML('beforeend', '<button class="fin-skip bz-skip" id="bzSkip">Pomiń ▶▶</button>');
      bzFit(G); bzMood(); bzScore(); MG.tools.loop(bzStep); bzIntro(G);
    },
    press(n, src) {
      if (G.intro) return;                                  // w czasie scenki nic nie spada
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
    const g = G, W = stage.clientWidth, H = stage.clientHeight, lvl = g.st.ch, D = [8, 7.2, 6.6][lvl] - 1.2 * g.n / g.total;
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
      g.wait = g.burst.left > 0 ? [0.95, 0.8, 0.7][lvl] : D * 0.35 + 1;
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

  /* ═════════ 7. CHMURKI-PYTAJKI ═════════ */
  const STEP = { C: -2, D: -1, E: 0, F: 1, G: 2, A: 3, H: 4 };
  function staffSVG(n, lvl) {
    const y0 = 50, gap = 8, y = y0 - STEP[n] * gap / 2, col = lvl < 2 ? color(n) : '#1f2a44';
    let s = '<svg viewBox="0 0 80 64" class="cl-staff">';
    for (let i = 0; i < 5; i++) s += '<line x1="4" x2="76" y1="' + (y0 - i * gap) + '" y2="' + (y0 - i * gap) + '" stroke="#64748b" stroke-width="1.4"/>';
    if (n === 'C') s += '<line x1="30" x2="54" y1="' + (y0 + gap) + '" y2="' + (y0 + gap) + '" stroke="#64748b" stroke-width="1.6"/>';
    s += '<ellipse cx="42" cy="' + y + '" rx="6.2" ry="4.6" transform="rotate(-20 42 ' + y + ')" fill="' + col + '"/>';
    if (lvl === 0) s += '<text x="64" y="' + (y + 4) + '" font-size="11" font-weight="900" fill="' + col + '">' + n + '</text>';
    return s + '</svg>';
  }
  MG.add('chmurki', 'chmurki', {
    start(s) {
      scene('chmurki-scene', '<div class="cl-peak">⛰️</div><div class="cl-sky" id="clS"></div>');
      Object.assign(G, { kind: 'chmurki', total: 12, n: 0, caught: 0, lost: 0, wrong: 0, clouds: [], wait: 0.6 });
      clScore(); MG.tools.loop(clStep);
    },
    press(n, src) {
      const g = G, live = g.clouds.filter(c => !c.out && c.n === n).sort((a, b) => b.u - a.u);
      if (!live.length) { if (!deaf(src)) { g.wrong++; SqAudio.oops(); } return; }
      const c = live[0]; c.out = true; g.caught++; c.el.classList.add('rainbow'); c.el.innerHTML = '<span class="cl-rb">🌈</span>';
      SqAudio.sparkle(); setTimeout(() => c.el.remove(), 900); clScore();
    },
  });
  function clScore() { score('🌈 <b>' + G.caught + '</b> / ' + G.total); prog((G.caught + G.lost) / G.total); }
  function clStep(dt) {
    const g = G, W = stage.clientWidth, H = stage.clientHeight, D = 9 - 3.5 * g.n / g.total;
    g.wait -= dt;
    if (g.n < g.total && g.wait <= 0 && g.clouds.filter(c => !c.out).length < 2) {
      const n = pick(g.notes), el = document.createElement('div'); el.className = 'cl-cloud'; el.innerHTML = staffSVG(n, g.st.ch);
      $('#clS').appendChild(el); g.clouds.push({ n, el, u: 0, D, x: 0.15 + Math.random() * 0.6, out: false }); g.n++; g.wait = D * 0.45;
    }
    g.clouds.forEach(c => {
      if (c.out) return;
      c.u += dt / c.D;
      c.el.style.left = (c.x * W) + 'px'; c.el.style.top = (H * (0.92 - 0.8 * c.u)) + 'px';
      if (c.u >= 1) { c.out = true; g.lost++; c.el.classList.add('rain'); c.el.innerHTML = '<span class="cl-rb">🌧️</span>'; SqAudio.bump(); setTimeout(() => c.el.remove(), 900); clScore(); }
    });
    if (g.caught + g.lost >= g.total && !g.fin) { g.fin = true; later(g, 900, () => finish(g.caught / g.total, 'Złapane chmurki: <b>' + g.caught + '</b> z ' + g.total + ' · pomyłki: ' + g.wrong)); }
  }

  /* ═════════ 8. KONCERT GROMADKI ═════════ */
  MG.add('koncert', 'koncert', {
    start(s) {
      const { ex, toks } = cardNotes(s.ch), mel = toks.slice(0, 16), who = [...new Set(mel.map(t => t.n))].sort((a, b) => ORD.indexOf(a) - ORD.indexOf(b));
      scene('koncert-scene', '<div class="kn-title">🎼 ' + esc(ex.title) + '</div><div class="kn-band" id="knB">' + who.map(n => '<div class="kn-mus" data-n="' + n + '">' + animal(n, 'spiewa') + '</div>').join('') + '</div>' +
        '<div class="kn-beat" id="knP"></div><button class="kn-baton" id="knT">🪄<span>Machnij batutą w rytm!</span></button><div class="lab-msg" id="knM">Machaj batutą na każde uderzenie — wtedy orkiestra gra równo.</div>');
      $('#play').classList.add('no-kbd');
      const beats = []; mel.forEach(t => { beats.push(t.n); if (t.long) beats.push(null); });   // długa nuta = dwa uderzenia
      Object.assign(G, { kind: 'koncert', beats, b: -1, next: 1.6, base: 0.62, iv: 0.62, good: 0, hit: false, lastTap: -9 });
      $('#knT').onpointerdown = e => { e.preventDefault(); knTap(G); };
      knScore(); MG.tools.loop(knStep);
    },
    press(n, src) { knTap(G); },
  });
  document.addEventListener('keydown', e => { if (G && G.kind === 'koncert' && !G.done && !e.repeat && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); knTap(G); } });
  function knScore() { score('🎶 <b>' + G.good + '</b> / ' + G.beats.length); prog((G.b + 1) / G.beats.length); }
  function knTap(g) {
    if (!g || g.kind !== 'koncert' || g.done) return;
    const t = G.t; g.lastTap = t;
    const b = $('#knT'); b.classList.remove('wave'); void b.offsetWidth; b.classList.add('wave');
    if (Math.abs(t - g.beatAt) < 0.2 && !g.hit && g.b >= 0) { g.hit = true; g.good++; knScore(); }
    else if (Math.abs(t - g.next) < 0.2) g.early = true;      // tuż przed kolejnym uderzeniem też się liczy
  }
  function knStep() {
    const g = G;
    if (G.t < g.next) return;
    if (g.b >= 0 && !g.hit) {                                  // nikt nie machnął — orkiestra zwalnia i smutnieje
      g.iv = Math.min(g.base * 1.6, g.iv * 1.1);
      document.querySelectorAll('.kn-mus img').forEach(im => setPose(im, im.parentNode.dataset.n, 'smutny', 500));
      $('#knM').textContent = 'Orkiestra zwalnia… machaj batutą na każde uderzenie!';
    } else if (g.b >= 0) { g.iv = Math.max(g.base, g.iv * 0.93); $('#knM').textContent = rnd(['Równiutko!', 'Pięknie dyrygujesz!', 'Tak trzymaj!']); }
    g.b++;
    if (g.b >= g.beats.length) {
      if (!g.fin) {
        g.fin = true; g.next = Infinity;
        document.querySelectorAll('.kn-mus').forEach(m => { m.classList.add('bow'); const im = m.querySelector('img'); im.src = poseImg(m.dataset.n, 'skacze'); });
        $('#knM').textContent = 'Ukłon! Brawa dla dyrygenta! 👏'; SqAudio.fanfare();
        later(g, 1800, () => finish(g.good / g.beats.length, 'Uderzenia w rytm: <b>' + g.good + '</b> z ' + g.beats.length));
      }
      return;
    }
    g.beatAt = g.next; g.hit = g.early; g.early = false; if (g.hit) { g.good++; }
    g.next += g.iv;
    const n = g.beats[g.b];
    if (n) {
      if (!g.useMic) SqAudio.note(n, Math.min(1.2, g.iv * 1.6), 0, 0.36);       // przy mikrofonie orkiestra gra „po cichu” — słychać twoje pianino
      const m = document.querySelector('.kn-mus[data-n="' + n + '"]'); if (m) { m.classList.remove('play'); void m.offsetWidth; m.classList.add('play'); }
    }
    const p = $('#knP'); p.classList.remove('on'); void p.offsetWidth; p.classList.add('on');
    knScore();
  }

  /* ═════════ 9. WARZYWNE GRZĄDKI (delikatnie jak pięciolinia) ═════════
     Pięć długich grządek to linie, trawa między nimi to pola. Zwierzątko prosi o warzywko „u siebie”:
     sadzimy NA grządce (linia) albo POMIĘDZY grządkami (pole). C ma krótką grządkę pod spodem (linia dodana). */
  const VEG = ['🥕', '🍅', '🥒', '🍓', '🥦', '🌽', '🍆', '🫑', '🍉', '🥬'];
  MG.add('grzadki', 'grzadki', {
    start(s) {
      scene('grzadki-scene', '<div class="gz-ask" id="gzA"></div><div class="gz-field" id="gzF">' + [0, 2, 4, 6, 8].map(p => '<i class="gz-bed" style="top:' + gzY(p) + '"></i>').join('') +
        '<i class="gz-bed gz-short" style="top:' + gzY(-2) + '"></i><div class="gz-signs" id="gzS"></div><div class="gz-plants" id="gzP"></div><div class="gz-hint" id="gzH">👉</div></div><div class="lab-msg" id="gzM"></div>');
      $('#play').classList.add('no-kbd');
      Object.assign(G, { kind: 'grzadki', round: 0, total: 10, ok: 0, miss: 0, busy: true, want: null });
      if (s.ch === 0) $('#gzS').innerHTML = ORD.split('').map(n => '<span style="top:' + gzY(STEP[n]) + ';background:' + color(n) + '">' + n + '</span>').join('');   // poziom 1: tabliczki z literkami
      $('#gzF').onpointerdown = e => gzTap(G, e);
      gzScore(); later(G, 500, () => gzRound(G));
    },
    press() { },                                            // tu sadzimy palcem / myszką
  });
  const GZ_TOP = 0.1, GZ_GAP = 0.155;                                          // grządka górna na 10% pola, odstępy 15,5% (jak w CSS)
  const gzY = p => ((GZ_TOP + (4 - p / 2) * GZ_GAP) * 100).toFixed(2) + '%';   // pozycja (krok pięciolinii) → wysokość na polu
  function gzScore() { score('🧺 <b>' + G.ok + '</b> / ' + G.total); prog(G.round / G.total); }
  function gzRound(g) {
    const pool = g.notes.length > 3 ? g.notes : ['C', 'D', 'E', 'F', 'G'].slice(0, 5);
    let n; do { n = pick(pool); } while (n === g.want && pool.length > 1);
    g.want = n; g.veg = pick(VEG); g.busy = false; $('#gzH').classList.remove('on');
    const lvl = g.st.ch;
    $('#gzA').innerHTML = animal(n, 'spiewa') + '<div class="gz-bubble">' + g.veg + ' Posadź mi ' + (lvl === 2 ? 'warzywko <b>tam, gdzie mieszkam</b> — posłuchaj, kto śpiewa!' : 'warzywko u mnie: <b style="color:' + color(n) + '">' + n + '</b>') + '</div>';
    if (lvl === 2) $('#gzA img').style.filter = 'brightness(0) opacity(0.35)';        // poziom 3: tylko słuch
    sing(n, 0.9);
    $('#gzM').textContent = 'Stuknij miejsce: na grządce czy pomiędzy grządkami?';
  }
  function gzTap(g, e) {
    if (!alive(g) || g.busy) return;
    const F = $('#gzF'), r = F.getBoundingClientRect(), top = GZ_TOP * r.height, gap = GZ_GAP * r.height;
    const y = e.clientY - r.top, p = Math.round((4 - (y - top) / gap) * 2);           // najbliższe miejsce: linia albo pole
    if (p < -3 || p > 9) return;
    g.busy = true;
    const x = Math.max(8, Math.min(92, (e.clientX - r.left) / r.width * 100)), good = p === STEP[g.want];
    const v = document.createElement('span'); v.className = 'gz-veg' + (good ? ' grow' : ' bad'); v.textContent = g.veg;
    v.style.left = x + '%'; v.style.top = gzY(p); $('#gzP').appendChild(v);
    const im = $('#gzA img');
    if (good) {
      g.ok++; sing(g.want, 0.7); SqAudio.sparkle(); if (im) { im.style.filter = ''; setPose(im, g.want, 'skacze', 900); }
      $('#gzM').textContent = rnd(['Rośnie! Dobre miejsce!', 'Pięknie posadzone!', 'Mniam! Brawo!']) + ' (' + g.want + (STEP[g.want] % 2 === 0 ? ' — na grządce)' : ' — pomiędzy grządkami)');
    } else {
      g.miss++; SqAudio.oops(); if (im) { im.style.filter = ''; setPose(im, g.want, 'smutny', 1200); }
      setTimeout(() => v.remove(), 1100);
      const h = $('#gzH'); h.style.top = gzY(STEP[g.want]); h.classList.add('on');
      $('#gzM').textContent = g.want + ' mieszka ' + (STEP[g.want] === -2 ? 'na małej grządce pod spodem' : STEP[g.want] % 2 === 0 ? 'NA grządce' : 'POMIĘDZY grządkami') + ' — tu, gdzie strzałka.';
    }
    g.round++; gzScore();
    if (g.round >= g.total) later(g, 1500, () => finish(g.ok / g.total, 'Dobrze posadzone: <b>' + g.ok + '</b> z ' + g.total));
    else later(g, good ? 1300 : 2000, () => gzRound(g));
  }

  /* ───────── nowe tryby: tytuły i opisy (pokazują się przy starcie) ───────── */
  Object.assign(SQ_GAMES, {
    echo:    { title: 'Echo w grocie', icon: '💎', desc: 'Zwierzątko śpiewa krótką melodię z kilku nut — <b>posłuchaj i zagraj ją tak samo</b>. Grota odpowiada echem, a za każdą powtórzoną melodię rośnie świecący kryształ. Na poziomie 1 klawisze podpowiadają, potem już tylko słuch!' },
    wyzej:   { title: 'Kto mieszka wyżej?', icon: '🪜', desc: 'Dwa zwierzątka zaśpiewają po kolei. <b>Kliknij to, które zaśpiewało wyżej</b> (albo zagraj jego nutę). Za dobrą odpowiedź kibic wchodzi o stopień wyżej po schodkach.' },
    staw:    { title: 'Kąpiel w stawie', icon: '💦', desc: 'Zwierzątka skaczą z pomostu do stawu. <b>Zagraj nutę zwierzątka dokładnie wtedy, gdy dotknie wody</b> — kiedy kółko na wodzie się zamknie. Z każdym skokiem jest trochę szybciej!' },
    ogrod:   { title: 'Ogród nutek', icon: '🌷', desc: 'Na grządkach rosną kwiatki z literkami — to nutki melodii z kart. <b>Zagraj nutę kwiatka, nad którym jest konewka</b>, a zakwitnie. Na koniec cały ogród kwitnie i zagra twoją melodię.' },
    pociag:  { title: 'Pociąg z wagonikami', icon: '🚂', desc: 'Wagoniki z literkami się pomieszały! <b>Doczepiaj je po kolei jak w gamie</b> — C, D, E… (klikaj wagoniki albo graj nuty). W drugiej rundzie od końca. Potem pociąg odjeżdża, a każdy wagonik gra swoją nutę.' },
    dlugie:  { title: 'Guma balonowa', icon: '🫧', desc: 'Zwierzątka stoją w kółeczku i po kolei dmuchają balony z gumy, a reszta skacze na skakance i gra w ping-ponga — potem się zamieniają. Zagraj nutkę tego, kto dmucha. <b>Duży balon</b> (długa nuta): trzymaj klawisz, aż balon trafi w zieloną strefę, i puść. <b>Mały balonik</b> (krótka nuta): krótko naciśnij. Za duży balon pęka i oblepia buzię, a za mały — mógł być większy!' },
    chmurki: { title: 'Chmurki-pytajki', icon: '🌈', desc: 'Nad górą płyną chmurki z nutką na pięciolinii. <b>Zagraj tę nutę, zanim chmurka doleci do szczytu</b> — zamieni się w tęczę! (C na dodanej linii pod spodem, E na 1. linii, G na 2., H na 3.)' },
    grzadki: { title: 'Warzywne grządki', icon: '🥕', desc: 'Pięć długich grządek i trawa między nimi — trochę jak pięciolinia! Zwierzątko prosi o warzywko u siebie: <b>posadź je NA grządce albo POMIĘDZY grządkami</b>. E mieszka na 1. grządce, F między 1. a 2., G na 2., A między 2. a 3., H na 3.; D pod 1. grządką, a C na małej grządce pod spodem. Poziom 1: tabliczki z literkami, poziom 3: tylko słuch.' },
    burza:   { title: 'Rozgniewana chmurka', icon: '⛈️', desc: 'Burzowa chmurka zagradza ścieżkę i zrzuca krople z nutkami. <b>Zagraj nutkę każdej kropli, zanim spadnie</b> — kropla zamienia się w iskierkę, a chmurka z każdą złapaną kroplą się uspokaja. Na końcu rozpogadza się i wychodzi tęcza. Poziom 1: literki na kroplach, 2: tylko kolory, 3: chmurka mruczy dźwięk kropli.' },
    koncert: { title: 'Koncert gromadki', icon: '🪄', desc: 'Jesteś dyrygentem! Gromadka gra melodię, a ty <b>machasz batutą na każde uderzenie</b> (przycisk, spacja albo dowolny dźwięk na pianinie). Gdy nie machasz w rytm, orkiestra zwalnia. Na końcu — ukłon i brawa!' },
  });

  /* ───────── lista zadań (zamiast mapy) ───────── */
  const st = (o, ci, key) => { const lv = o.notes ? 'nuty ' + o.notes.split('').join(' ') : LV[ci];
    return Object.assign({ lab: true, ch: ci, idx: -1, id: 'lab-' + key + '-' + ci, tag: 'Wersja testowa · ' + lv, sub: 'Wersja testowa · ' + lv }, o); };
  const STAW_PO = () => st({ game: 'staw', title: 'Kąpiel w stawie' }, 2, 'staw-po');
  const CAT = [
    { h: 'Zadania z gry (oryginalne wersje)', items: [
      { key: 'paski', icon: '🎵', title: 'Melodia z kart (paski)', desc: 'Paski z nutkami-zwierzątkami — te same melodie co na kartach „Squishy” z lekcji (karty 1–30). Grasz po kolei nutę po nucie, długie nuty trzeba przytrzymać, w tle grają akordy. Mikrofon słyszy pianino.',
        variants: SQ_EX.slice(0, 30).map((e, i) => ({ label: (i + 1) + '. ' + e.title + ' (poz. ' + e.level + ')', make: () => st({ ex: i + 1 }, e.level - 1, 'ex' + (i + 1)) })) },
      { key: 'lot', icon: '🪽', title: 'Lecące zwierzątka', desc: 'Zwierzątka lecą w twoją stronę — naciśnij klawisz zwierzątka, zanim doleci. Trzy wersje: z obrazkami na klawiszach, bez literek i „Wielki lot” (klawisze bez podpisów, szybciej).',
        variants: [1, 2, 3].map(v => ({ label: SQ_FLY_LEVELS[v].icon + ' ' + SQ_FLY_LEVELS[v].title, make: ci => st({ fly: v }, ci, 'fly' + v) })), levels: true },
      { key: 'paletka', icon: '🏸', title: 'Paletka', desc: SQ_GAMES.paletka.desc, make: ci => st({ game: 'paletka', ex: [1, 12, 22][ci] }, ci, 'paletka'), levels: true },
      { key: 'kolejka', icon: '🚡', title: 'Kolejka: wsiadanie + jazda', desc: SQ_GAMES.krzeselka.desc, make: ci => st({ game: 'krzeselka', ride: ci + 1, notes: [ 'CDEFG', 'CDEFGAH', 'CDEFGAH'][ci] }, ci, 'krzeselka'), levels: true },
      { key: 'linie', icon: '🎼', title: 'Podróż kolejką (sama jazda)', desc: SQ_GAMES.linie.desc,
        variants: [1, 2, 3].map(v => ({ label: v + ': ' + SQ_GAMES.linie.names[v], make: ci => st({ game: 'linie', lvl: v, notes: 'CDEFGAH' }, 2, 'linie' + v) })) },
      { key: 'pong', icon: '🏓', title: 'Ping-pong', desc: SQ_GAMES.pong.desc, make: ci => st({ game: 'pong', notes: NOTES[ci] }, ci, 'pong'), levels: true },
      { key: 'skakanka', icon: '🪢', title: 'Skakanka', desc: SQ_GAMES.skakanka.desc, make: ci => st({ game: 'skakanka', notes: NOTES[ci] }, ci, 'skakanka'), levels: true },
      { key: 'burza', icon: '⛈️', title: 'Rozgniewana chmurka (za zadankiem 6)', desc: SQ_GAMES.burza.desc, make: ci => st({ game: 'burza', title: 'Rozgniewana chmurka' }, ci, 'burza'), levels: true, fresh: true },
      { key: 'final', icon: '🏔️', title: 'Wielki finał (Zator)', desc: 'Filmik ze spritów, a potem 6 linijek wspólnego grania — każda linijka robi rysę w Zatorze, a na końcu wielki akord rozbija go i tryska fontanna.', make: () => st({ ex: 31, boss: true, next: () => STAW_PO() }, 2, 'final') },
      { key: 'staw-po', icon: '💦', title: 'Kąpiel w stawie (po finale)', desc: 'Ostatnie zadanie rozdziału, zaraz po rozbiciu Zatora: zwierzątka wskakują do stawu, a w tle gra jazz — po każdym plusku prowadzi inny instrument.', make: () => STAW_PO() },
    ] },
    { h: 'Nowe tryby — do przetestowania', items: ['echo', 'wyzej', 'staw', 'ogrod', 'pociag', 'dlugie', 'chmurki', 'koncert', 'grzadki'].map(g => (
      { key: g, icon: SQ_GAMES[g].icon, title: SQ_GAMES[g].title, desc: SQ_GAMES[g].desc, make: ci => st({ game: g }, ci, g), levels: true, fresh: true })) },
  ];
  const sel = {};
  api.render = () => {
    document.querySelectorAll('#home .wrap > *').forEach(e => { if (e.id !== 'labList') e.classList.add('hidden'); });
    let box = $('#labList'); if (!box) { box = document.createElement('div'); box.id = 'labList'; $('#home .wrap').prepend(box); }
    $('#starTotal').textContent = totalStars();
    box.innerHTML = '<div class="lab-head"><h2>🧪 Wersja testowa</h2><p>Bez mapy — każde zadanie osobno, z opisem. Wybierz poziom i zagraj. Zmiany najpierw trafiają tutaj; postęp zapisuje się osobno.</p></div>' +
      CAT.map((c, ci) => '<h3 class="lab-h">' + c.h + '</h3><div class="lab-grid">' + c.items.map(it => {
        const s0 = sel[it.key] || { v: 0, l: 0 };
        return '<div class="lab-card' + (it.fresh ? ' fresh' : '') + '" data-k="' + it.key + '"><div class="lc-top"><span class="lc-icon">' + (it.fresh ? '' : btnIcon(it.key === 'kolejka' ? 'krzeselka' : it.key, '')) + it.icon + '</span><h4>' + esc(it.title) + '</h4>' + (it.fresh ? '<span class="lc-new">NOWE</span>' : '') + '</div>' +
          '<p>' + it.desc + '</p><div class="lc-ctl">' +
          (it.variants ? '<select class="lc-var">' + it.variants.map((v, i) => '<option value="' + i + '"' + (i === s0.v ? ' selected' : '') + '>' + esc(v.label) + '</option>').join('') + '</select>' : '') +
          (it.levels ? '<span class="lc-lv">' + [0, 1, 2].map(l => '<button class="chip-btn' + (l === s0.l ? ' on' : '') + '" data-l="' + l + '">' + (l + 1) + '</button>').join('') + '</span>' : '') +
          '<button class="big-btn lc-go">▶ Zagraj</button></div></div>';
      }).join('') + '</div>').join('');
    box.querySelectorAll('.lc-icon .bi').forEach(b => b.remove());   // w liście wystarczy emoji
    box.querySelectorAll('.lab-card').forEach(card => {
      const it = CAT.flatMap(c => c.items).find(x => x.key === card.dataset.k), s0 = sel[it.key] = sel[it.key] || { v: 0, l: 0 };
      const v = card.querySelector('.lc-var'); if (v) v.onchange = () => { s0.v = +v.value; };
      card.querySelectorAll('.lc-lv button').forEach(b => b.onclick = () => { s0.l = +b.dataset.l; card.querySelectorAll('.lc-lv button').forEach(x => x.classList.toggle('on', x === b)); });
      card.querySelector('.lc-go').onclick = () => { SqAudio.pop(); const mk = it.variants ? it.variants[s0.v].make : it.make; openStation(mk(s0.l)); };
    });
  };
  return api;
})();
