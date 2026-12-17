/* Akordy, które dopasowują się do zagranego dźwięku (Muzyczny Labirynt, Piano Invaders).
   Każdy zagrany dźwięk wybiera długi, miękki akord, w którym ten dźwięk brzmi —
   raz prosty (C, a, F…), raz bogatszy (Cmaj7, Dm9, G7sus4…).
   Brzmienie jest „bezpieczne dla mikrofonu”: bas w oktawie wielkiej (2), a górne dźwięki
   w oktawach 5–6, czyli z dala od zakresów, których słuchają gry (oktawy 3–4). */
(function () {
  'use strict';
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, H: 11 };
  const FREQ4 = { C: 261.63, D: 293.66, E: 329.63, F: 349.23, G: 392.0, A: 440.0, H: 493.88 };
  const fr = (n, oct) => FREQ4[n] * Math.pow(2, oct - 4);
  // [nazwa, dźwięki od basu, poziom: 0 = prosty, 1 = bogatszy]
  const CHORDS = [
    ['C', 'CEG', 0], ['Dm', 'DFA', 0], ['Em', 'EGH', 0], ['F', 'FAC', 0], ['G', 'GHD', 0], ['Am', 'ACE', 0],
    ['Cmaj7', 'CEGH', 1], ['Cadd9', 'CEGD', 1], ['C6/9', 'CEGAD', 1], ['Csus2', 'CDG', 1],
    ['Dm7', 'DFAC', 1], ['Dm9', 'DFACE', 1], ['Em7', 'EGHD', 1],
    ['Fmaj7', 'FACE', 1], ['Fmaj9', 'FACEG', 1], ['Fadd9', 'FACG', 1], ['Fsus2', 'FGC', 1],
    ['G7', 'GHDF', 1], ['G9', 'GHDFA', 1], ['Gsus4', 'GCD', 1], ['G7sus4', 'GCDF', 1],
    ['Am7', 'ACEG', 1], ['Am9', 'ACEGH', 1], ['Hm7b5', 'HDFA', 1],
  ].map(([name, notes, lvl]) => ({ name, notes: notes.split(''), lvl }));

  const KEY = 'gryAkordy';
  let enabled = true;
  try { enabled = localStorage.getItem(KEY) !== '0'; } catch (e) {}
  let ctx = null, bus = null, voices = [], cur = null, lastChange = 0, pending = null, idleTimer = null, sparkle = null;

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3;
      bus = ctx.createGain(); bus.gain.value = 0.45; bus.connect(comp); comp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function pick(note) {
    const cands = CHORDS.filter(c => c.notes.includes(note) && (!cur || c.name !== cur.name));
    const wantRich = Math.random() < 0.4;              // czasem bogatszy, czasem prostszy
    let pool = cands.filter(c => c.lvl === (wantRich ? 1 : 0));
    if (!pool.length) pool = cands;
    // płynniej: wolimy akordy, które mają wspólne dźwięki z poprzednim
    if (cur) {
      const share = c => c.notes.filter(n => cur.notes.includes(n)).length;
      const best = Math.max(...pool.map(share));
      const smooth = pool.filter(c => share(c) >= Math.max(1, best));
      if (smooth.length) pool = smooth;
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }
  const FADE_IN = 0.9, FADE_OUT = 1.2;                                  // krótkie, ale miękkie przejścia między akordami
  function stopVoices(sec) {
    const c = ctx; if (!c) return;
    voices.forEach(v => fadeOut(v, sec));
    voices = [];
  }
  function fadeOut(v, sec) {
    const c = ctx, t = c.currentTime;
    v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t);
    v.g.gain.linearRampToValueAtTime(0.0001, t + sec);
    v.o.stop(t + sec + 0.1);
  }
  // jeden czysty sinus na dźwięk (bez rozstrojenia — nic nie „pulsuje”), z miękkim filtrem
  function voice(key, f, vol) {
    const c = ctx, t = c.currentTime;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + FADE_IN);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
    const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f;
    o.connect(lp); lp.connect(g); g.connect(bus); o.start(t);
    return { key, g, o, vol };
  }
  function play(ch) {
    const c = ac(); if (!c) return;
    cur = ch; lastChange = performance.now();
    // dźwięki nowego akordu
    const want = [], root = ch.notes[0];
    want.push({ key: root + (root === 'H' ? 1 : 2), f: fr(root, root === 'H' ? 1 : 2), vol: 0.13 });   // bas (oktawa 2; H niżej, żeby nie udawał „c”)
    if (ch.notes[2]) { const n = ch.notes[2], o = n === 'H' ? 1 : 2; want.push({ key: n + o + 'b', f: fr(n, o), vol: 0.05 }); }
    let oct = 5, prev = -1;                                              // górne dźwięki w oktawach 5–6
    ch.notes.slice(1).forEach(n => {
      if (PC[n] <= prev) oct++;
      prev = PC[n];
      const o = Math.min(oct, 6);
      want.push({ key: n + o, f: fr(n, o), vol: o >= 6 ? 0.018 : 0.028 });
    });
    // wspólne dźwięki zostają (brzmią dalej bez przerwy), reszta łagodnie gaśnie, nowe łagodnie wchodzą
    const t = c.currentTime, keep = [];
    voices.forEach(v => {
      const w = want.find(x => x.key === v.key);
      if (w) { v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t); v.g.gain.linearRampToValueAtTime(w.vol, t + FADE_IN); keep.push(v); }
      else fadeOut(v, FADE_OUT);
    });
    voices = keep.concat(want.filter(w => !keep.some(v => v.key === w.key)).map(w => voice(w.key, w.f, w.vol)));
    // rzadkie, ciche „pozytywkowe” dźwięki z akordu
    clearInterval(sparkle);
    sparkle = setInterval(() => {
      if (!cur || !ctx || Math.random() < 0.4) return;
      const n = cur.notes[Math.floor(Math.random() * cur.notes.length)];
      const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = fr(n, 5);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.014, t + 0.06); g.gain.exponentialRampToValueAtTime(0.0003, t + 2.4);
      o.connect(g); g.connect(bus); o.start(t); o.stop(t + 2.5);
    }, 3200 + Math.random() * 1600);
    // po dłuższej ciszy akord sam łagodnie wygasa
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { stopVoices(5); clearInterval(sparkle); cur = null; }, 10000);
    label(ch.name);
  }
  function onNote(note) {
    if (!enabled || !note) return;
    note = String(note).charAt(0).toUpperCase();
    if (note === 'B') note = 'H';
    if (!PC.hasOwnProperty(note)) return;
    const since = performance.now() - lastChange;
    if (cur && cur.notes.includes(note) && since < 2400) {           // dźwięk pasuje — akord trwa dalej
      clearTimeout(idleTimer); idleTimer = setTimeout(() => { stopVoices(5); clearInterval(sparkle); cur = null; }, 10000);
      return;
    }
    if (since < 1400) {                                                // nie zmieniaj akordu za często
      clearTimeout(pending);
      pending = setTimeout(() => play(pick(note)), 1400 - since);
      return;
    }
    play(pick(note));
  }

  /* przycisk wł./wył. */
  let btn = null, nameEl = null;
  function label(n) { if (nameEl) nameEl.textContent = n; }
  function ui() {
    btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Akordy wł./wył.');
    btn.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:9999;border:none;border-radius:999px;padding:7px 13px;font:700 13px Poppins,system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25);display:flex;gap:6px;align-items:center';
    nameEl = document.createElement('span'); nameEl.style.cssText = 'opacity:.75;font-weight:600';
    const txt = document.createElement('span');
    btn.append(txt, nameEl);
    const paint = () => {
      txt.textContent = enabled ? '🎵 Akordy: wł.' : '🎵 Akordy: wył.';
      btn.style.background = enabled ? '#d4af37' : '#e2e8f0'; btn.style.color = enabled ? '#1a1a2e' : '#475569';
      if (!enabled) nameEl.textContent = '';
    };
    btn.onclick = () => {
      enabled = !enabled; try { localStorage.setItem(KEY, enabled ? '1' : '0'); } catch (e) {}
      if (!enabled) { stopVoices(1.5); clearInterval(sparkle); cur = null; if (gameMusic) gameMusic.off(); } else { ac(); if (gameMusic) gameMusic.on(); }
      paint();
    };
    paint();
    document.body.appendChild(btn);
  }

  /* podpięcie do gier: owijamy funkcje, przez które przechodzi każdy zagrany dźwięk */
  function hook() {
    // Muzyczny Labirynt: move(kierunek) — nuta dla kierunku jest w tablicy MN
    if (typeof window.move === 'function' && typeof MN !== 'undefined') {
      const orig = window.move;
      window.move = function (dir) {
        try { const n = MN.find(x => x.dir === dir); if (n) onNote(n.id); } catch (e) {}
        return orig.apply(this, arguments);
      };
    }
    // Piano Invaders: requestMove(kolumna) — dźwięki c–h, shoot(litera) — dźwięki c¹–h¹
    if (typeof window.requestMove === 'function' && typeof MOVE_NOTES !== 'undefined') {
      const origM = window.requestMove;
      window.requestMove = function (col) {
        try { const n = MOVE_NOTES.find(x => x.col === col); if (n) onNote(n.id); } catch (e) {}
        return origM.apply(this, arguments);
      };
    }
    if (typeof window.shoot === 'function') {
      const origS = window.shoot;
      window.shoot = function (letter) { onNote(letter); return origS.apply(this, arguments); };
    }
    // dotychczasowa muzyka gry (techno w Labiryncie, melodia w Invaders) gryzłaby się z akordami:
    // przy włączonych akordach jej nie uruchamiamy, po wyłączeniu wraca
    const startName = typeof window.startTechno === 'function' ? 'startTechno' : (typeof window.startMusic === 'function' ? 'startMusic' : null);
    const stopName = typeof window.stopTechno === 'function' ? 'stopTechno' : (typeof window.stopMusic === 'function' ? 'stopMusic' : null);
    if (startName && stopName) {
      const origStart = window[startName], origStop = window[stopName];
      let wanted = false;
      window[startName] = function () { wanted = true; if (enabled) return; return origStart.apply(this, arguments); };
      window[stopName] = function () { wanted = false; return origStop.apply(this, arguments); };
      gameMusic = {
        on() { try { origStop(); } catch (e) {} },
        off() { if (wanted && (typeof musicEnabled === 'undefined' || musicEnabled)) try { origStart(); } catch (e) {} },
      };
    }
  }
  let gameMusic = null;
  ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { if (enabled) ac(); }, { once: true }));
  window.GryAkordy = { note: onNote, get enabled() { return enabled; }, get current() { return cur && cur.name; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { hook(); ui(); });
  else { hook(); ui(); }
})();
