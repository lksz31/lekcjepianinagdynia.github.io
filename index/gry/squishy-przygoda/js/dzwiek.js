/* Squishy Przygoda — dźwięk (syntezator), czytanie na głos i mikrofon. */
'use strict';

const SqAudio = (() => {
  let ctx = null, master = null;
  const FREQ = { C: 261.63, D: 293.66, E: 329.63, F: 349.23, G: 392.0, A: 440.0, H: 493.88 };
  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const api = { quiet: false, enabled: true };
  function ok() { return api.enabled && !api.quiet && ac(); }
  function env(c, t, vol, att, dur) {
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + att);
    g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    g.connect(master);
    return g;
  }
  function osc(c, type, f, t, dur, dest, f2) {
    const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur * 0.8);
    o.connect(dest); o.start(t); o.stop(t + dur + 0.05);
  }
  /* Dźwięk „pianinka”: kilka harmonicznych z szybkim wybrzmieniem. */
  api.note = (n, dur = 1.1, when = 0, vol = 0.42) => {
    const c = ok(); if (!c || !FREQ[n]) return;
    const t = c.currentTime + when, f = FREQ[n];
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(vol * 0.3, t + 0.22);
    g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    g.connect(master);
    [[1, 1, 'triangle'], [2, 0.32, 'sine'], [3, 0.11, 'sine'], [4, 0.05, 'sine']].forEach(([m, a, type]) => {
      const og = c.createGain(); og.gain.value = a; og.connect(g);
      osc(c, type, f * m, t, dur, og);
    });
  };
  api.boing = () => { const c = ok(); if (!c) return; const t = c.currentTime; osc(c, 'sine', 240, t, 0.28, env(c, t, 0.22, 0.01, 0.3), 760); };
  api.pop = () => { const c = ok(); if (!c) return; const t = c.currentTime; osc(c, 'sine', 520, t, 0.12, env(c, t, 0.2, 0.005, 0.13), 1100); };
  api.bump = () => { const c = ok(); if (!c) return; const t = c.currentTime; osc(c, 'sine', 150, t, 0.3, env(c, t, 0.4, 0.005, 0.32), 55); };
  api.oops = () => {
    const c = ok(); if (!c) return; const t = c.currentTime;
    osc(c, 'triangle', 330, t, 0.16, env(c, t, 0.16, 0.01, 0.17));
    osc(c, 'triangle', 262, t + 0.15, 0.24, env(c, t + 0.15, 0.16, 0.01, 0.26));
  };
  api.fanfare = () => { ['C', 'E', 'G'].forEach((n, i) => api.note(n, 0.6, i * 0.13, 0.32)); api.note('C', 1.2, 0.39, 0.3);
    const c = ok(); if (!c) return; const t = c.currentTime + 0.39; osc(c, 'triangle', 523.25, t, 1.2, env(c, t, 0.25, 0.01, 1.2)); };
  api.sparkle = () => { const c = ok(); if (!c) return; for (let i = 0; i < 6; i++) { const t = c.currentTime + i * 0.07; osc(c, 'sine', 1200 + Math.random() * 1400, t, 0.12, env(c, t, 0.08, 0.005, 0.14)); } };
  api.ac = ac; api.FREQ = FREQ;
  return api;
})();

/* Czytanie dymków na głos (Web Speech API). */
const SqVoice = (() => {
  const has = 'speechSynthesis' in window;
  let voice = null;
  const api = { enabled: true, lastEnd: 0 };
  function pick() {
    if (!has) return;
    const vs = speechSynthesis.getVoices();
    voice = vs.find(v => /^pl(-|_|$)/i.test(v.lang)) || null;
  }
  if (has) { pick(); speechSynthesis.onvoiceschanged = pick; }
  api.available = () => has;
  api.speak = (text, pitch = 1.2) => {
    if (!has || !api.enabled) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text).replace(/<[^>]+>/g, '').replace(/[—–]/g, ','));
      u.lang = 'pl-PL'; if (voice) u.voice = voice;
      u.pitch = Math.max(0.1, Math.min(2, pitch)); u.rate = 1.0;
      u.onend = u.onerror = () => { api.lastEnd = performance.now(); };
      speechSynthesis.speak(u);
    } catch (e) { /* brak syntezy mowy — dymki i tak są widoczne */ }
  };
  api.stop = () => { if (has) try { speechSynthesis.cancel(); } catch (e) {} };
  api.speaking = () => has && (speechSynthesis.speaking || performance.now() - api.lastEnd < 350);
  return api;
})();

/* Mikrofon: wykrywa początek dźwięku (atak) i jego wysokość (YIN).
   Zgłasza { pc: 'E', set: Set(['C','E']) } — pc to nazwa dźwięku (bez oktawy),
   set to dźwięki, które słychać w widmie (do akordów dwudźwiękowych). */
const SqMic = (() => {
  const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'H'];
  const SENS = { low: 0.03, mid: 0.012, high: 0.005 };
  let an = null, stream = null, buf = null, fbuf = null, sr = 48000, running = false;
  let onNote = null, onLevel = null, minWin = [], lastOnset = 0, pending = null;
  const api = { sens: 'mid', mutedUntil: 0, active: () => running };

  function yin(x) {
    const W = x.length >> 1, tmin = Math.floor(sr / 1250), tmax = Math.min(W - 2, Math.floor(sr / 70));
    const d = new Float32Array(tmax + 2);
    for (let t = 1; t <= tmax + 1; t++) {
      let s = 0;
      for (let i = 0; i < W; i++) { const u = x[i] - x[i + t]; s += u * u; }
      d[t] = s;
    }
    let run = 0; d[0] = 1;
    for (let t = 1; t <= tmax + 1; t++) { run += d[t]; d[t] = run ? d[t] * t / run : 1; }
    let tau = -1;
    for (let t = tmin; t <= tmax; t++) {
      if (d[t] < 0.2) { while (t + 1 <= tmax && d[t + 1] < d[t]) t++; tau = t; break; }
    }
    if (tau < 2) return -1;
    const a = d[tau - 1], b = d[tau], c = d[tau + 1], den = a + c - 2 * b;
    return sr / (tau + (den ? (a - c) / (2 * den) : 0));
  }
  function pcOf(f) {
    if (!(f > 70 && f < 1300)) return null;
    const m = 69 + 12 * Math.log2(f / 440), r = Math.round(m);
    if (Math.abs(m - r) > 0.42) return null;
    return NAMES[((r % 12) + 12) % 12];
  }
  function present() {
    an.getFloatFrequencyData(fbuf);
    const binHz = sr / an.fftSize;
    let max = -Infinity;
    for (let k = Math.floor(70 / binHz); k < 1300 / binHz; k++) if (fbuf[k] > max) max = fbuf[k];
    const set = new Set();
    for (const n of 'CDEFGAH') {
      for (const oct of [0.5, 1, 2]) {
        const k = Math.round(SqAudio.FREQ[n] * oct / binHz);
        const m = Math.max(fbuf[k - 1], fbuf[k], fbuf[k + 1]);
        if (m > max - 14) { set.add(n); break; }
      }
    }
    return set;
  }
  function loop() {
    if (!running) return;
    requestAnimationFrame(loop);
    an.getFloatTimeDomainData(buf);
    const w = buf.subarray(buf.length - 2048);
    let s = 0; for (let i = 0; i < w.length; i++) s += w[i] * w[i];
    const rms = Math.sqrt(s / w.length);
    if (onLevel) onLevel(rms);
    const now = performance.now(), thr = SENS[api.sens] || SENS.mid;
    minWin.push(rms); if (minWin.length > 8) minWin.shift();
    if (now < api.mutedUntil || SqVoice.speaking() || (typeof SqBabble !== 'undefined' && SqBabble.speaking())) { pending = null; return; }
    const mn = Math.min.apply(null, minWin);
    if (!pending && rms > thr && rms > mn * 1.6 + thr * 0.3 && now - lastOnset > 200) {
      lastOnset = now; pending = { t: now, votes: {} };
    }
    if (!pending) return;
    const age = now - pending.t;
    if (age > 30) {
      const pc = pcOf(yin(w));
      if (pc) {
        pending.votes[pc] = (pending.votes[pc] || 0) + 1;
        if (pending.votes[pc] >= 3) { const set = present(); pending = null; if (onNote) onNote({ pc, set }); return; }
      }
    }
    // akord (dwa dźwięki naraz) często nie ma jednej wysokości — wtedy zgłaszamy same dźwięki z widma
    if (age > 160 && !Object.keys(pending.votes).length) { pending = null; if (onNote) onNote({ pc: null, set: present() }); return; }
    if (age > 420) {
      let best = null, bv = 0;
      for (const [k, v] of Object.entries(pending.votes)) if (v > bv) { bv = v; best = k; }
      pending = null;
      if (best && bv >= 2 && onNote) onNote({ pc: best, set: present() });
    }
  }
  api.start = async (noteCb, levelCb) => {
    onNote = noteCb; onLevel = levelCb;
    if (running) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) { return false; }
    const c = SqAudio.ac(); if (!c) return false;
    sr = c.sampleRate;
    const src = c.createMediaStreamSource(stream);
    an = c.createAnalyser(); an.fftSize = 8192; an.smoothingTimeConstant = 0;
    src.connect(an);
    buf = new Float32Array(an.fftSize); fbuf = new Float32Array(an.frequencyBinCount);
    running = true; minWin = []; pending = null;
    requestAnimationFrame(loop);
    return true;
  };
  api.setHandlers = (noteCb, levelCb) => { onNote = noteCb; onLevel = levelCb; };
  api.stop = () => {
    running = false; pending = null;
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null; onNote = onLevel = null;
  };
  return api;
})();

/* „Zwierzęca mowa” w stylu gier (animalese): każda litera to krótka sylabka.
   Wysokość głosu = nuta zwierzątka (Czesio mówi na C, Dino na D … Hania na H),
   o oktawę wyżej, żeby brzmiało wesoło; pytanie idzie w górę, wykrzyknik podskakuje. */
const SqBabble = (() => {
  const VOW = { a: [800, 1200], e: [500, 1900], i: [320, 2300], o: [520, 900], u: [360, 800], y: [420, 1600] };
  const LIST = Object.values(VOW);
  const PL = { 'ą': 'a', 'ę': 'e', 'ó': 'o', 'ś': 's', 'ć': 'c', 'ż': 'z', 'ź': 'z', 'ń': 'n', 'ł': 'l' };
  let nodes = [], endAt = 0, token = 0;
  const api = { enabled: true };
  function stop() {
    token++;
    nodes.forEach(n => { try { n.stop(); } catch (e) {} });
    nodes = []; endAt = 0;
  }
  api.stop = stop;
  api.speaking = () => performance.now() < endAt + 300;
  /* note: 'C'…'H'; opts.max — maks. liczba sylab; zwraca czas trwania w ms */
  api.speak = (text, note, opts = {}) => {
    if (!api.enabled || !SqAudio.enabled || SqAudio.quiet) return 0;
    const c = SqAudio.ac(); if (!c) return 0;
    stop();
    const base = (SqAudio.FREQ[note] || SqAudio.FREQ.E) * 2;
    const clean = String(text).replace(/<[^>]+>/g, '').toLowerCase();
    const max = opts.max || 70;
    const out = c.createGain(); out.gain.value = 0.3; out.connect(c.destination);
    let t = c.currentTime + 0.03, n = 0;
    const ends = /[?]\s*$/.test(clean) ? 'up' : /!\s*$/.test(clean) ? 'hop' : '';
    const chars = [...clean];
    chars.forEach((ch0, idx) => {
      if (n >= max) return;
      const ch = PL[ch0] || ch0;
      if (ch === ' ') { t += 0.035; return; }
      if (/[.,;:!?—–-]/.test(ch)) { t += 0.12; return; }
      if (!/[a-z0-9]/.test(ch)) return;
      n++;
      const left = chars.length - idx;
      let semi = (n % 3 === 0 ? 0.35 : 0) - (n % 5 === 0 ? 0.3 : 0);  // drobne „gadanie”, ale nuta zostaje czytelna
      if (ends === 'up' && left < 5) semi += 3;
      if (ends === 'hop' && left < 4) semi += 2;
      const f = base * Math.pow(2, semi / 12);
      const v = VOW[ch] || LIST[ch.charCodeAt(0) % LIST.length];
      const isVowel = !!VOW[ch], dur = isVowel ? 0.07 : 0.045;
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t);
      o.frequency.linearRampToValueAtTime(f * (isVowel ? 1.03 : 0.98), t + dur);
      const env = c.createGain();
      env.gain.setValueAtTime(0.0001, t); env.gain.linearRampToValueAtTime(1, t + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0005, t + dur);
      v.forEach((fr, k) => {
        const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = fr; bp.Q.value = 6;
        const g = c.createGain(); g.gain.value = k ? 0.6 : 1;
        o.connect(bp); bp.connect(g); g.connect(env);
      });
      const dry = c.createGain(); dry.gain.value = 0.25; o.connect(dry); dry.connect(env);   // słychać też samą nutę
      env.connect(out);
      o.start(t); o.stop(t + dur + 0.02); nodes.push(o);
      t += dur + 0.012;
    });
    const ms = (t - c.currentTime) * 1000;
    endAt = performance.now() + ms;
    return ms;
  };
  return api;
})();
