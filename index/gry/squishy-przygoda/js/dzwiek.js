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
  /* Dźwięk pianina: harmoniczne lekko „nieharmoniczne” jak w strunie, wyższe gasną szybciej,
     krótki stuk młoteczka na początku. */
  api.note = (n, dur = 1.6, when = 0, vol = 0.42, oct = 4) => {
    const c = ok(); if (!c || !FREQ[n]) return;
    const t = c.currentTime + when, f = FREQ[n] * Math.pow(2, oct - 4);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; lp.connect(master);
    const g = c.createGain(); g.connect(lp);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(vol * 0.45, t + 0.18);
    g.gain.exponentialRampToValueAtTime(0.0004, t + dur);
    [[1, 1], [2, 0.5], [3, 0.28], [4, 0.13], [5, 0.07], [6, 0.04]].forEach(([m, a]) => {
      const o = c.createOscillator(); o.type = 'sine';
      o.frequency.value = f * m * (1 + 0.00035 * m * m);
      const og = c.createGain(); og.gain.setValueAtTime(a, t);
      og.gain.exponentialRampToValueAtTime(a * 0.01, t + dur / (1 + 0.7 * (m - 1)));
      o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + 0.05);
    });
    // stuk młoteczka
    const len = Math.floor(c.sampleRate * 0.02), nb = c.createBuffer(1, len, c.sampleRate), d = nb.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const ns = c.createBufferSource(); ns.buffer = nb;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(4000, f * 6); bp.Q.value = 1.2;
    const ng = c.createGain(); ng.gain.value = vol * 0.12;
    ns.connect(bp); bp.connect(ng); ng.connect(lp); ns.start(t);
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
  // śledzenie wysokości: nowa nuta zagrana, gdy poprzednia jeszcze brzmi, nie daje dużego skoku głośności —
  // wtedy łapiemy ją po zmianie wysokości (stabilnej przez kilka klatek) połączonej z choćby małym wzrostem głośności
  let trk = { pc: null, n: 0 }, lastPc = null, lastReport = 0, lastRise = 0, hist = [], quietSince = 0;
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
    hist.push(rms); if (hist.length > 14) hist.shift();
    const before = hist.length > 4 ? Math.min.apply(null, hist.slice(0, -3)) : rms;
    if (rms > before * 1.12 + thr * 0.05) lastRise = now;
    if (rms < thr * 0.6) { if (!quietSince) quietSince = now; else if (now - quietSince > 250) lastPc = null; } else quietSince = 0;
    if (!pending && rms > thr && rms > mn * 1.35 + thr * 0.3 && now - lastOnset > 180) {
      lastOnset = now; pending = { t: now, votes: {} };
    }
    if (!pending) {
      if (rms > thr * 0.8) {
        const pc = pcOf(yin(w));
        if (pc && pc === trk.pc) trk.n++; else trk = { pc, n: pc ? 1 : 0 };
        if (trk.pc && trk.n >= 4 && trk.pc !== lastPc && now - lastRise < 260 && now - lastReport > 150) {
          lastPc = trk.pc; lastReport = now; lastOnset = now;
          if (onNote) onNote({ pc: trk.pc, set: present() });
        }
      } else trk = { pc: null, n: 0 };
      return;
    }
    const age = now - pending.t;
    if (age > 30) {
      const pc = pcOf(yin(w));
      if (pc) {
        pending.votes[pc] = (pending.votes[pc] || 0) + 1;
        if (pending.votes[pc] >= 3) { const set = present(); pending = null; lastPc = pc; lastReport = now; trk = { pc, n: 3 }; if (onNote) onNote({ pc, set }); return; }
      }
    }
    // akord (dwa dźwięki naraz) często nie ma jednej wysokości — wtedy zgłaszamy same dźwięki z widma
    if (age > 160 && !Object.keys(pending.votes).length) { pending = null; if (onNote) onNote({ pc: null, set: present() }); return; }
    if (age > 420) {
      let best = null, bv = 0;
      for (const [k, v] of Object.entries(pending.votes)) if (v > bv) { bv = v; best = k; }
      pending = null;
      if (best && bv >= 2) { lastPc = best; lastReport = now; if (onNote) onNote({ pc: best, set: present() }); }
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
    running = true; minWin = []; pending = null; hist = []; trk = { pc: null, n: 0 }; lastPc = null;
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
   łagodna barwa (trójkąt + miękki filtr, bez ostrych ataków); pytanie idzie w górę, wykrzyknik podskakuje. */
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
  /* Plan wypowiedzi (bez dźwięku): czas każdej sylabki i każdego wyrazu.
     Ten sam plan steruje dźwiękiem i pojawianiem się napisów, więc słowa idą równo z głosem.
     opts.max — dla długich tekstów mowa przyspiesza (najwyżej do ~0,55 tempa). */
  api.plan = (text, opts = {}) => {
    const clean = String(text).replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/gi, '_').toLowerCase();
    const chars = [...clean];
    const letters = chars.filter(ch => /[a-z0-9]/.test(PL[ch] || ch)).length;
    const cap = opts.max ? Math.max(opts.max * 1.6, 14) : 70;
    const rate = Math.max(0.55, Math.min(1, cap / Math.max(1, letters)));
    const ends = /[?]\s*$/.test(clean) ? 'up' : /!\s*$/.test(clean) ? 'hop' : '';
    const words = [], syl = [];
    let t = 0.03, n = 0, cur = null;
    chars.forEach((ch0, idx) => {
      const ch = PL[ch0] || ch0;
      if (/\s/.test(ch)) { cur = null; t += 0.035 * rate; return; }
      if (!cur) { cur = { s: t, e: t }; words.push(cur); }
      if (/[.,;:!?—–…-]/.test(ch)) { t += 0.12 * rate; return; }
      if (!/[a-z0-9]/.test(ch)) return;
      n++;
      const left = chars.length - idx;
      let semi = (n % 3 === 0 ? 0.25 : 0) - (n % 5 === 0 ? 0.2 : 0);  // drobne „gadanie”, ale nuta zostaje czytelna
      if (ends === 'up' && left < 5) semi += 3;
      if (ends === 'hop' && left < 4) semi += 2;
      const isVowel = !!VOW[ch], dur = (isVowel ? 0.085 : 0.055) * Math.max(0.8, rate);
      syl.push({ t, dur, semi, isVowel, v: VOW[ch] || LIST[ch.charCodeAt(0) % LIST.length] });
      t += dur + 0.006 * rate;
      cur.e = t;
    });
    return { words, syl, ms: t * 1000 };
  };
  /* note: 'C'…'H'; zwraca plan (słowa i czas) albo null, gdy mowa jest wyłączona */
  api.speak = (text, note, opts = {}) => {
    if (!api.enabled || !SqAudio.enabled || SqAudio.quiet) return null;
    const c = SqAudio.ac(); if (!c) return null;
    stop();
    const plan = api.plan(text, opts);
    const base = (SqAudio.FREQ[note] || SqAudio.FREQ.E);
    const out = c.createGain(); out.gain.value = 0.22;
    const soft = c.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 2000; soft.Q.value = 0.5;
    out.connect(soft); soft.connect(c.destination);
    const t0 = c.currentTime;
    plan.syl.forEach(({ t: ts, dur, semi, isVowel, v }) => {
      const t = t0 + ts, f = base * Math.pow(2, semi / 12);
      const o = c.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t);
      o.frequency.linearRampToValueAtTime(f * (isVowel ? 1.015 : 0.99), t + dur);
      const env = c.createGain();
      env.gain.setValueAtTime(0.0001, t); env.gain.linearRampToValueAtTime(isVowel ? 1 : 0.6, t + 0.022);
      env.gain.exponentialRampToValueAtTime(0.0005, t + dur);
      v.forEach((fr, k) => {
        const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = fr; bp.Q.value = 2.5;
        const g = c.createGain(); g.gain.value = k ? 0.6 : 1;
        o.connect(bp); bp.connect(g); g.connect(env);
      });
      const dry = c.createGain(); dry.gain.value = 0.55; o.connect(dry); dry.connect(env);   // słychać też samą nutę
      env.connect(out);
      o.start(t); o.stop(t + dur + 0.02); nodes.push(o);
    });
    endAt = performance.now() + plan.ms;
    return plan;
  };
  return api;
})();


/* Spokojna muzyczka w tle (mapa i lot): C – a – F – G, miękki pad, bas i rzadkie, delikatne dźwięki. */
const SqMusic = (() => {
  const PROG = [['C', 'E', 'G'], ['A', 'C', 'E'], ['F', 'A', 'C'], ['G', 'H', 'D']];
  const BEAT = 60 / 66;
  let timer = null, nextT = 0, step = 0, bus = null, on = false;
  const api = { enabled: true };
  const fr = (n, oct) => SqAudio.FREQ[n] * Math.pow(2, oct - 4);
  function voice(c, f, type, t, dur, vol, att, cutoff) {
    const o = c.createOscillator(); o.type = type; o.frequency.value = f;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cutoff;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att);
    g.gain.setValueAtTime(vol, t + Math.max(att, dur - 0.8)); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(lp); lp.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.05);
  }
  function pluck(c, f, t, vol) {
    const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f;
    const o2 = c.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f * 2;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0004, t + 1.6);
    const g2 = c.createGain(); g2.gain.value = 0.15;
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(bus);
    o.start(t); o2.start(t); o.stop(t + 1.7); o2.stop(t + 1.7);
  }
  function schedule() {
    const c = SqAudio.ac(); if (!c || !on) return;
    while (nextT < c.currentTime + 0.7) {
      const bar = Math.floor(step / 4), beat = step % 4, ch = PROG[Math.floor(bar / 2) % 4];
      if (step % 8 === 0) ch.forEach((n, i) => voice(c, fr(n, i ? 4 : 3), 'triangle', nextT, BEAT * 8 + 0.6, 0.045, 1.2, 700));
      if (beat === 0) pluck(c, fr(ch[0], 3), nextT, 0.07);
      if (Math.random() < 0.5) {
        const pool = ch.concat(['D', 'A']);
        pluck(c, fr(pool[Math.floor(Math.random() * pool.length)], 5), nextT + (Math.random() < 0.5 ? 0 : BEAT / 2), 0.03);
      }
      nextT += BEAT; step++;
    }
  }
  api.playing = () => on;
  api.play = () => {
    if (on || !api.enabled || !SqAudio.enabled || SqAudio.quiet) return;
    const c = SqAudio.ac(); if (!c) return;
    bus = c.createGain(); bus.gain.setValueAtTime(0.0001, c.currentTime); bus.gain.linearRampToValueAtTime(0.9, c.currentTime + 2);
    bus.connect(c.destination);
    nextT = c.currentTime + 0.15; step = 0; on = true;
    schedule(); timer = setInterval(schedule, 150);
  };
  api.stop = () => {
    if (!on) return; on = false; clearInterval(timer);
    const c = SqAudio.ac(), b = bus;
    if (c && b) { b.gain.cancelScheduledValues(c.currentTime); b.gain.setValueAtTime(b.gain.value, c.currentTime); b.gain.linearRampToValueAtTime(0.0001, c.currentTime + 0.7); setTimeout(() => b.disconnect(), 900); }
  };
  return api;
})();

/* Akordy, które „czekają” na dźwięk: miękki pad brzmi i delikatnie pulsuje,
   dopóki dziecko nie zagra właściwej nuty; potem płynnie zmienia się na następny. */
const SqChords = (() => {
  let bus = null, voices = [], curKey = '', pulse = null, cur = null;
  const api = { enabled: true };
  const fr = (n, oct) => SqAudio.FREQ[n] * Math.pow(2, oct - 4);
  function ensureBus(c) { if (!bus) { bus = c.createGain(); bus.gain.value = 0.8; bus.connect(c.destination); } }
  function fadeOut(c, vs, sec) {
    vs.forEach(v => { v.g.gain.cancelScheduledValues(c.currentTime); v.g.gain.setValueAtTime(v.g.gain.value, c.currentTime);
      v.g.gain.linearRampToValueAtTime(0.0001, c.currentTime + sec); v.o.stop(c.currentTime + sec + 0.05); });
  }
  function pluck(c, f, t, vol) {
    const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0004, t + 1.4);
    o.connect(lp); lp.connect(g); g.connect(bus); o.start(t); o.stop(t + 1.5);
  }
  const mf = m => 440 * Math.pow(2, (m - 69) / 12);
  /* chord: plan z SqHarm ({bass, up:[midi], sus:{i, from}, label}) albo lista nazw (stary format) */
  api.set = (chord) => {
    if (!api.enabled || !SqAudio.enabled || SqAudio.quiet) return;
    const c = SqAudio.ac(); if (!c) return; ensureBus(c);
    const spec = Array.isArray(chord) ? { bass: null, up: null, names: chord } : chord;
    const key = spec.names ? spec.names.join('') : spec.bass + ':' + spec.up.join(',') + (spec.sus ? 's' : '');
    if (key === curKey) return;
    fadeOut(c, voices, 0.35);
    curKey = key; api.current = spec.label || key;
    const t0 = c.currentTime;
    let freqs;                                         // [freq, typ, głośność, (freq startowa opóźnienia)]
    if (spec.names) freqs = spec.names.map((n, i) => [fr(n, i ? 4 : 3), i ? 'sine' : 'triangle', i ? 0.04 : 0.06]);
    else {
      freqs = [[mf(spec.bass), 'triangle', 0.06]].concat(spec.up.map((m, i) => [mf(m), 'sine', 0.032, spec.sus && spec.sus.i === i ? mf(spec.sus.from) : null]));
    }
    cur = freqs.slice(1).map(f => f[0]);
    voices = freqs.map(([f, type, vol, from]) => {
      const o = c.createOscillator(); o.type = type;
      if (from) { o.frequency.setValueAtTime(from, t0); o.frequency.setValueAtTime(from, t0 + 0.85); o.frequency.exponentialRampToValueAtTime(f, t0 + 0.97); }
      else o.frequency.value = f;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.3);
      o.connect(g); g.connect(bus); o.start();
      return { o, g };
    });
    // delikatne „czekanie”: co 2,2 s cichutkie rozłożenie akordu (po rozwiązaniu opóźnienia)
    clearInterval(pulse);
    const arp = () => { if (!cur) return; const t = c.currentTime + 0.02; cur.forEach((f, i) => pluck(c, f < 300 ? f * 2 : f, t + i * 0.16, 0.03)); };
    if (spec.sus) setTimeout(arp, 1000); else arp();
    pulse = setInterval(arp, 2200);
  };
  api.stop = (sec = 0.5) => {
    clearInterval(pulse); pulse = null; cur = null; curKey = ''; api.current = null;
    const c = SqAudio.ac(); if (c) fadeOut(c, voices, sec); voices = [];
  };
  /* zakończenie: akord C rozłożony w górę i wyciszenie */
  api.resolve = () => {
    const c = SqAudio.ac(); if (!c || !api.enabled || SqAudio.quiet || !SqAudio.enabled) { api.stop(); return; }
    ensureBus(c); api.stop(1.2);
    const t = c.currentTime + 0.05; ['C', 'E', 'G'].forEach((n, i) => pluck(c, fr(n, 4), t + i * 0.12, 0.05)); pluck(c, fr('C', 3), t, 0.07);
  };
  return api;
})();

/* ══ Instrumenty do minigier: miękka gitara (szarpana struna, Karplus-Strong), miękka harfa i tło (pad) ══
   Muzyka minigier gra W RYTMIE GRY — nuty planujemy na chwile zdarzeń (odbicie, skakanka na dole),
   więc zawsze zgadza się z tym, co dzieje się na ekranie. Pod spodem cicho brzmi tło (pad) z bieżącym akordem.
   Po udanym odbiciu gracza harfa i gitara grają unisono arpeggio albo ozdobnik.
   Nie gra przy mikrofonie (SqAudio.quiet). */
const SqInst = (() => {
  const api = { enabled: true };
  let bus = null, padBus = null, padVoices = [], padKey = '';
  const cache = new Map();
  const mf = m => 440 * Math.pow(2, (m - 69) / 12);
  function ready() {
    if (!api.enabled || !SqAudio.enabled || SqAudio.quiet) return null;
    const c = SqAudio.ac(); if (!c) return null;
    if (!bus) {
      bus = c.createGain(); bus.gain.value = 0.85;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = 0.4;
      bus.connect(lp); lp.connect(c.destination);
      padBus = c.createGain(); padBus.gain.value = 1;
      const plp = c.createBiquadFilter(); plp.type = 'lowpass'; plp.frequency.value = 1100;
      padBus.connect(plp); plp.connect(c.destination);
    }
    return c;
  }
  // miękka struna nylonowa: wygładzony szum na start i ciemniejsze tłumienie
  function stringBuf(c, midi) {
    const key = midi + ':' + c.sampleRate;
    if (cache.has(key)) return cache.get(key);
    const sr = c.sampleRate, f = mf(midi), N = Math.max(2, Math.round(sr / f)), len = Math.round(sr * 2.4);
    const buf = c.createBuffer(1, len, sr), d = buf.getChannelData(0), line = new Float32Array(N);
    for (let i = 0; i < N; i++) line[i] = Math.random() * 2 - 1;
    for (let pass = 0; pass < 3; pass++) for (let i = 1; i < N; i++) line[i] = 0.5 * (line[i] + line[i - 1]);   // miękkie szarpnięcie (palcem, nie kostką)
    let mean = 0; for (let i = 0; i < N; i++) mean += line[i]; mean /= N;
    for (let i = 0; i < N; i++) line[i] -= mean;
    let p = 0, prev = 0;
    const damp = 0.9975 - Math.max(0, midi - 60) * 0.0004;
    for (let i = 0; i < len; i++) {
      const cur = line[p];
      const nx = damp * (0.42 * cur + 0.58 * prev);       // ciemniejszy filtr pętli = cieplejsza barwa
      prev = cur; line[p] = nx; d[i] = cur; p = (p + 1) % N;
    }
    let mx = 0; for (let i = 0; i < Math.min(len, 4000); i++) mx = Math.max(mx, Math.abs(d[i]));
    if (mx > 0) for (let i = 0; i < len; i++) d[i] /= mx;
    cache.set(key, buf);
    return buf;
  }
  api.guitar = (midi, when = 0, vol = 0.12) => {
    const c = ready(); if (!c) return;
    const t = c.currentTime + Math.max(0, when);
    const s = c.createBufferSource(); s.buffer = stringBuf(c, midi);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800 + (midi - 48) * 20;
    s.connect(lp); lp.connect(g); g.connect(bus); s.start(t); s.stop(t + 2.4);
  };
  // akord na gitarze: miękkie brzdąknięcie w dół (od basu) albo w górę
  api.strum = (midis, when = 0, vol = 0.1, up = false) => {
    const list = up ? midis.slice().reverse() : midis;
    list.forEach((m, i) => api.guitar(m, when + i * 0.028, vol * (i === 0 && !up ? 1.1 : 0.9)));
  };
  // miękka harfa: prawie czysty sinus, łagodny atak, długie wybrzmienie
  api.harp = (midi, when = 0, vol = 0.09) => {
    const c = ready(); if (!c) return;
    const t = c.currentTime + Math.max(0, when), f = mf(midi);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.014);
    g.gain.exponentialRampToValueAtTime(vol * 0.45, t + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0004, t + 2.6);
    g.connect(bus);
    [[1, 1], [2, 0.14], [3, 0.03]].forEach(([h, a]) => {
      const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f * h;
      const og = c.createGain(); og.gain.value = a; o.connect(og); og.connect(g);
      o.start(t); o.stop(t + 2.7);
    });
  };
  // harfa + gitara unisono
  const duo = (m, when, vol) => { api.harp(m, when, vol); api.guitar(m, when, vol * 1.1); };
  /* ozdobnik po udanym odbiciu: arpeggio w górę / w dół, obiegnik albo mordent na najwyższym dźwięku akordu.
     tones: dźwięki akordu (MIDI) w średnim rejestrze; step: długość „szesnastki” w sekundach */
  api.flourish = (tones, when = 0, step = 0.075, vol = 0.07) => {
    if (!ready() || !tones || !tones.length) return;
    const tt = tones.slice().sort((a, b) => a - b).map(m => { while (m < 60) m += 12; while (m > 79) m -= 12; return m; })
      .filter((m, i, a) => a.indexOf(m) === i).sort((a, b) => a - b);
    const top = tt[tt.length - 1];
    const scale = [0, 2, 4, 5, 7, 9, 11];
    const nb = (m, dir) => { for (let k = 1; k <= 2; k++) { const x = m + dir * k; if (scale.includes(((x % 12) + 12) % 12)) return x; } return m + dir; };
    const kinds = ['up', 'down', 'turn', 'mordent'];
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    let seq;
    if (kind === 'up') seq = tt.slice(-4).concat([tt[0] + 12]);
    else if (kind === 'down') seq = [tt[0] + 12].concat(tt.slice(-4).reverse());
    else if (kind === 'turn') seq = [nb(top, 1), top, nb(top, -1), top];
    else seq = [top, nb(top, 1), top];
    seq.forEach((m, i) => duo(m, when + i * step * (kind === 'mordent' && i < 2 ? 0.6 : 1), vol * (i === seq.length - 1 ? 1.15 : 1)));
  };
  // tło: cichy, ciepły akord trzymany aż do następnej zmiany (płynne przejście)
  api.pad = (midis) => {
    const c = ready(); if (!c || !midis || !midis.length) return;
    const key = midis.join(',');
    if (key === padKey) return;
    padKey = key;
    const t = c.currentTime;
    padVoices.forEach(v => { v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t); v.g.gain.linearRampToValueAtTime(0.0001, t + 1.4); v.o.forEach(o => o.stop(t + 1.5)); });
    padVoices = midis.map((m, i) => {
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(i === 0 ? 0.024 : 0.015, t + 1.4);   // cicho i z wolnym wejściem
      g.connect(padBus);
      const o = [0, 4].map(det => { const x = c.createOscillator(); x.type = det ? 'triangle' : 'sine'; x.frequency.value = mf(m); x.detune.value = det; x.connect(g); x.start(t); return x; });
      return { g, o };
    });
  };
  api.padOn = () => padVoices.length > 0;
  api.padStop = (sec = 0.8) => {
    padKey = '';
    const c = SqAudio.ac(); if (!c) { padVoices = []; return; }
    const t = c.currentTime;
    padVoices.forEach(v => { v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t); v.g.gain.linearRampToValueAtTime(0.0001, t + sec); v.o.forEach(o => o.stop(t + sec + 0.1)); });
    padVoices = [];
  };
  // pad z akordu gitarowego/harfowego: bas o oktawę wyżej + trzy środkowe dźwięki
  api.padChord = name => { const h = api.CH[name]; if (h) api.pad([h.harp[0] + 12, h.harp[2], h.harp[3], h.harp[4]]); };
  // gotowe akordy (MIDI): gitara w pozycji otwartej, harfa szeroko
  api.CH = {
    C:  { gtr: [48, 52, 55, 60, 64], harp: [36, 48, 55, 60, 64, 67, 72] },
    Am: { gtr: [45, 52, 57, 60, 64], harp: [33, 45, 52, 57, 60, 64, 69] },
    F:  { gtr: [41, 48, 53, 57, 60], harp: [29, 41, 48, 53, 57, 60, 65] },
    G:  { gtr: [43, 47, 50, 55, 59, 67], harp: [31, 43, 50, 55, 59, 62, 67] },
    Dm: { gtr: [50, 57, 62, 65], harp: [38, 50, 57, 62, 65, 69, 74] },
    Em: { gtr: [40, 47, 52, 55, 59, 64], harp: [28, 40, 47, 52, 55, 59, 64] },
  };
  api.PROG = ['C', 'Am', 'F', 'G', 'C', 'Em', 'Dm', 'G'];
  return api;
})();

/* Muzyka kolejki „9D”: miękki syntezator — ciepły pad i kryształkowe arpeggio, które powoli wędrują
   między lewym a prawym uchem (dwa panoramery sterowane wolnymi LFO w przeciwnych fazach) + delikatne echo. */
const SqMusic9 = (() => {
  const PROG = [['C', 'E', 'G', 'H'], ['A', 'C', 'E', 'G'], ['F', 'A', 'C', 'E'], ['G', 'H', 'D', 'F']];
  const BEAT = 60 / 92;
  let timer = null, nextT = 0, step = 0, bus = null, padBus = null, arpBus = null, lfos = [], on = false;
  const api = {};
  const fr = (n, oct) => SqAudio.FREQ[n] * Math.pow(2, oct - 4);
  function pad(c, notes, t, dur) {
    notes.forEach((n, i) => [-7, 7].forEach(det => {
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr(n, i ? 4 : 3); o.detune.value = det;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(380, t); lp.frequency.linearRampToValueAtTime(900, t + dur * 0.5); lp.frequency.linearRampToValueAtTime(420, t + dur); lp.Q.value = 0.6;
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.012, t + 1.4); g.gain.setValueAtTime(0.012, t + dur - 1.2); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.6);
      o.connect(lp); lp.connect(g); g.connect(padBus); o.start(t); o.stop(t + dur + 0.7);
    }));
  }
  function bell(c, f, t, vol) {
    const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f;
    const o2 = c.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f * 2.001;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0003, t + 1.8);
    const g2 = c.createGain(); g2.gain.value = 0.25; o.connect(g); o2.connect(g2); g2.connect(g); g.connect(arpBus);
    o.start(t); o2.start(t); o.stop(t + 1.9); o2.stop(t + 1.9);
  }
  function schedule() {
    const c = SqAudio.ac(); if (!c || !on) return;
    while (nextT < c.currentTime + 0.7) {
      const bar = Math.floor(step / 8), ch = PROG[bar % 4];
      if (step % 16 === 0) pad(c, ch.slice(0, 3), nextT, BEAT * 16);
      const pat = [0, 1, 2, 3, 2, 1, 2, 3], n = ch[pat[step % 8]];
      bell(c, fr(n, step % 8 === 3 ? 6 : 5), nextT, step % 2 ? 0.018 : 0.026);
      if (step % 8 === 0) bell(c, fr(ch[0], 3), nextT, 0.035);
      nextT += BEAT / 2; step++;
    }
  }
  api.playing = () => on;
  api.play = () => {
    if (on || !SqAudio.enabled || SqAudio.quiet) return;
    const c = SqAudio.ac(); if (!c) return;
    bus = c.createGain(); bus.gain.setValueAtTime(0.0001, c.currentTime); bus.gain.linearRampToValueAtTime(1, c.currentTime + 2.5); bus.connect(c.destination);
    const mk = (rate, depth) => {                                   // panorama wędrująca L↔P
      const p = c.createStereoPanner(), l = c.createOscillator(), lg = c.createGain();
      l.frequency.value = rate; lg.gain.value = depth; l.connect(lg); lg.connect(p.pan); l.start(); lfos.push(l);
      p.connect(bus); return p;
    };
    padBus = c.createGain(); padBus.connect(mk(0.07, -0.75));
    arpBus = c.createGain(); const arpPan = mk(0.13, 0.95); arpBus.connect(arpPan);
    const dl = c.createDelay(1); dl.delayTime.value = BEAT * 0.75; const fb = c.createGain(); fb.gain.value = 0.32;
    const dPan = mk(0.11, -0.9); arpBus.connect(dl); dl.connect(fb); fb.connect(dl); fb.connect(dPan);   // echo po przeciwnej stronie
    nextT = c.currentTime + 0.2; step = 0; on = true;
    schedule(); timer = setInterval(schedule, 150);
  };
  api.stop = () => {
    if (!on) return; on = false; clearInterval(timer);
    const c = SqAudio.ac(), b = bus, ls = lfos; lfos = [];
    if (c && b) { b.gain.cancelScheduledValues(c.currentTime); b.gain.setValueAtTime(b.gain.value, c.currentTime); b.gain.linearRampToValueAtTime(0.0001, c.currentTime + 0.8);
      setTimeout(() => { b.disconnect(); ls.forEach(l => { try { l.stop(); } catch (_) {} }); }, 1000); }
  };
  return api;
})();
