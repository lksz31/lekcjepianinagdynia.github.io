/* ══ Dżungla Muzyczna 3D — tryb „dora1” (tylko po wpisaniu kodu dora1) ══
   Gra z pierwszej osoby, nocą, z latarką. Chodzi się swobodnie po mapie (WASD / strzałki + mysz,
   na telefonie: lewa połowa ekranu = drążek, prawa = rozglądanie się). Świecące nutki to przystanki z zagadkami.
   Coś krąży po lesie: trzaski gałęzi, szepty, wycie, mignięcia sylwetki między drzewami.
   Pomyłki w jednej mapie:
     1 i 2 — cięcie na widok zza krzaka: ktoś obserwuje naszego bohatera,
     3     — dziwna postać ujawnia się i zaczyna nas gonić,
     4     — obraz przełącza się na jej wzrok: biegnie prosto na bohatera… i poziom zaczyna się od nowa.
   Moduł korzysta z globalnych zmiennych gry (scene, camera, character, waypoints, currentIdx, currentPuzzle…). */
(function () {
  'use strict';
  const D = window.DoraFP = { on: false };
  const R = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let coarse = false; try { coarse = matchMedia('(pointer: coarse)').matches; } catch (e) {}

  let S = null;                                   // stan bieżącej mapy

  D._s = () => S;
  D.enable = function () {
    D.on = true;
    let n = document.getElementById('dora1Note');
    if (!n) { n = document.createElement('div'); n.id = 'dora1Note'; n.style.cssText = 'margin:4px auto 0;font:700 12px system-ui;color:#b4161b;text-align:center;letter-spacing:.04em;position:relative;z-index:2';
      const inp = document.getElementById('secretCodeInput'); if (inp && inp.parentNode) inp.parentNode.insertBefore(n, inp.nextSibling); }
    n.textContent = '🌑 dora1 — z pierwszej osoby. Nie graj sam po ciemku…';
  };

  /* ══ dźwięki (syntezowane) ══ */
  function ac() { if (typeof soundEnabled !== 'undefined' && !soundEnabled) return null; try { return getAudioCtx(); } catch (e) { return null; } }
  let noiseBuf = null;
  function noise(c) { if (noiseBuf) return noiseBuf; const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return (noiseBuf = b); }
  function out(c, pan, vol) { const g = c.createGain(); g.gain.value = vol; let node = g; if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(pan || 0, -1, 1); g.connect(p); p.connect(S && S.master ? S.master : c.destination); } else g.connect(S && S.master ? S.master : c.destination); return node; }
  function burst(freq, type, dur, vol, pan, q) {      // krótki szum przefiltrowany (trzask, krok)
    const c = ac(); if (!c || !S) return; const s = c.createBufferSource(); s.buffer = noise(c); const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q || 0.8;
    const g = c.createGain(), t = c.currentTime; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out(c, pan, 1)); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  const SND = {
    twig(pan, vol) { burst(2200, 'highpass', 0.07, vol || 0.5, pan); setTimeout(() => burst(1500, 'bandpass', 0.12, (vol || 0.5) * 0.6, pan, 2), 60); },
    step(pan, vol) { burst(260, 'lowpass', 0.16, vol || 0.25, pan); },
    myStep() { burst(420, 'lowpass', 0.09, 0.07, R(-0.1, 0.1)); },
    whisper(pan) { const c = ac(); if (!c || !S) return; const s = c.createBufferSource(); s.buffer = noise(c); s.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = R(1800, 3200); f.Q.value = 4;
      const g = c.createGain(), t = c.currentTime, d = R(1.2, 2.2); g.gain.setValueAtTime(0.0001, t);
      for (let k = 0; k < d * 7; k++) g.gain.setValueAtTime(Math.random() < 0.6 ? R(0.05, 0.14) : 0.005, t + k / 7);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f); f.connect(g); g.connect(out(c, pan, 1)); s.start(t); s.stop(t + d + 0.1); },
    howl(pan) { const c = ac(); if (!c || !S) return; const o = c.createOscillator(), v = c.createOscillator(), vg = c.createGain(), g = c.createGain(), t = c.currentTime;
      o.type = 'sine'; o.frequency.setValueAtTime(280, t); o.frequency.linearRampToValueAtTime(520, t + 0.8); o.frequency.linearRampToValueAtTime(300, t + 2.4);
      v.frequency.value = 5; vg.gain.value = 9; v.connect(vg); vg.connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 0.5); g.gain.linearRampToValueAtTime(0.0001, t + 2.6);
      const dl = c.createDelay(); dl.delayTime.value = 0.32; const fb = c.createGain(); fb.gain.value = 0.35; o.connect(g); g.connect(dl); dl.connect(fb); fb.connect(dl);
      const o2 = out(c, pan, 1); g.connect(o2); dl.connect(o2); o.start(t); v.start(t); o.stop(t + 2.8); v.stop(t + 2.8); },
    sting(vol) { const c = ac(); if (!c || !S) return; const t = c.currentTime; [233, 247, 262, 277, 466].forEach(fq => { const o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = fq * R(0.99, 1.01);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime((vol || 0.06), t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6); o.connect(g); g.connect(out(c, 0, 1)); o.start(t); o.stop(t + 1.7); }); },
    heart(vol) { const c = ac(); if (!c || !S) return; [0, 0.18].forEach((dt, i) => { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + dt; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime((vol || 0.25) * (i ? 0.7 : 1), t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(g); g.connect(out(c, 0, 1)); o.start(t); o.stop(t + 0.25); }); },
    scream() { const c = ac(); if (!c || !S) return; const t = c.currentTime, ws = c.createWaveShaper(), cv = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 4); } ws.curve = cv;
      [1, 1.5, 2.02].forEach(m => { const o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(700 * m, t); o.frequency.exponentialRampToValueAtTime(260 * m, t + 1.5);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6); o.connect(g); g.connect(ws); o.start(t); o.stop(t + 1.7); });
      ws.connect(out(c, 0, 0.8)); burst(900, 'bandpass', 1.4, 0.12, 0, 0.5); },
  };
  function startAmbience() {
    const c = ac(); if (!c || !S) return;
    S.master = c.createGain(); S.master.gain.value = 1; S.master.connect(c.destination);
    const t = c.currentTime, nodes = [];
    // niski, niepokojący pomruk
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 170; const g = c.createGain(); g.gain.value = 0.0001; g.gain.linearRampToValueAtTime(0.06, t + 4);
    [41, 41.6, 61.8].forEach(fq => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fq; o.connect(f); o.start(); nodes.push(o); });
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 70; lfo.connect(lg); lg.connect(f.frequency); lfo.start(); nodes.push(lfo);
    f.connect(g); g.connect(S.master);
    // wiatr w koronach drzew
    const w = c.createBufferSource(); w.buffer = noise(c); w.loop = true; const wf = c.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 420; wf.Q.value = 0.6;
    const wg = c.createGain(); wg.gain.value = 0.0001; wg.gain.linearRampToValueAtTime(0.05, t + 3); const wl = c.createOscillator(), wlg = c.createGain(); wl.frequency.value = 0.11; wlg.gain.value = 0.03; wl.connect(wlg); wlg.connect(wg.gain);
    w.connect(wf); wf.connect(wg); wg.connect(S.master); w.start(); wl.start(); nodes.push(w, wl);
    S.amb = nodes; S.ambGain = [g, wg];
  }
  function stopAmbience() {
    if (!S || !S.amb) return; const c = ac();
    try { if (c && S.master) { S.master.gain.setTargetAtTime(0, c.currentTime, 0.2); } } catch (e) {}
    const nodes = S.amb, m = S.master; S.amb = null; setTimeout(() => { nodes.forEach(n => { try { n.stop(); } catch (e) {} }); try { m.disconnect(); } catch (e) {} }, 900);
  }
  // kierunek dźwięku względem gracza (−1 lewo … 1 prawo)
  function panOf(p) { const dx = p.x - character.position.x, dz = p.z - character.position.z, a = Math.atan2(dx, dz); const f = { x: -Math.sin(S.yaw), z: -Math.cos(S.yaw) }, r = { x: -f.z, z: f.x }; const l = Math.hypot(dx, dz) || 1; return clamp((dx * r.x + dz * r.z) / l, -1, 1); }

  /* ══ postać: wysoka, wychudzona, z gałęziami zamiast rogów i bladymi oczami ══ */
  function buildCreature() {
    const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0x0d0c10, roughness: 0.95 }), bark = new THREE.MeshStandardMaterial({ color: 0x1b1714, roughness: 1 });
    const tube = (pts, r, mat) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2]))), 16, r, 6), mat);
    const legs = [], arms = [];
    [-1, 1].forEach(s => { const hip = new THREE.Group(); hip.position.set(s * 0.14, 1.25, 0); g.add(hip); hip.add(tube([[0, 0, 0], [s * 0.02, -0.6, 0.06], [0, -1.22, 0]], 0.05, m)); legs.push(hip); });
    const torso = tube([[0, 1.2, 0], [0, 1.65, -0.05], [0, 2.1, 0.06], [0, 2.3, 0.16]], 0.13, m); g.add(torso);
    for (let i = 0; i < 6; i++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(0.15 - i * 0.008, 0.012, 4, 12, Math.PI), m); rib.position.set(0, 1.62 + i * 0.09, 0.02); rib.rotation.x = Math.PI / 2; rib.rotation.z = Math.PI; g.add(rib); }
    [-1, 1].forEach(s => { const sh = new THREE.Group(); sh.position.set(s * 0.22, 2.18, 0.1); g.add(sh);
      sh.add(tube([[0, 0, 0], [s * 0.12, -0.55, 0.12], [s * 0.1, -1.1, 0.2], [s * 0.06, -1.45, 0.28]], 0.035, m));
      for (let k = -1; k <= 1; k++) sh.add(tube([[s * 0.06, -1.45, 0.28], [s * 0.06 + k * 0.05, -1.62, 0.34], [s * 0.05 + k * 0.07, -1.78, 0.32]], 0.012, m));
      arms.push(sh); });
    const head = new THREE.Group(); head.position.set(0, 2.42, 0.2); g.add(head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), m); skull.scale.set(0.85, 1.25, 1); head.add(skull);
    const jaw = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.25, 8), m); jaw.position.set(0, -0.2, 0.05); jaw.rotation.x = Math.PI; head.add(jaw);
    [-1, 1].forEach(s => { head.add(tube([[s * 0.08, 0.15, -0.02], [s * 0.25, 0.45, -0.05], [s * 0.3, 0.75, 0.02]], 0.022, bark)); head.add(tube([[s * 0.22, 0.4, -0.05], [s * 0.42, 0.5, -0.02], [s * 0.52, 0.62, 0.05]], 0.014, bark)); head.add(tube([[s * 0.28, 0.65, 0], [s * 0.18, 0.9, 0.02]], 0.012, bark)); });
    const eyeM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xeef0d8, emissiveIntensity: 2.4 });
    const eyes = [-1, 1].map(s => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), eyeM); e.position.set(s * 0.06, 0.04, 0.15); head.add(e);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xf4f6e0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); gl.scale.setScalar(0.16); gl.position.copy(e.position); head.add(gl); return gl; });
    g.userData = { legs, arms, head, eyes };
    return g;
  }
  let gTex = null;
  function glowTex() { if (gTex) return gTex; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,240,0.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return (gTex = new THREE.CanvasTexture(c)); }
  function animCreature(t, speed) {
    const u = S.cr.userData, w = t * (2 + speed * 2.2);
    u.legs.forEach((l, i) => { l.rotation.x = Math.sin(w + i * Math.PI) * 0.5 * Math.min(1, speed); });
    u.arms.forEach((a, i) => { a.rotation.x = Math.sin(w + i * Math.PI + Math.PI) * 0.35 * Math.min(1, speed) + 0.1; a.rotation.z = Math.sin(t * 0.7 + i) * 0.05; });
    u.head.rotation.z = Math.sin(t * 3.1) * 0.06 + (Math.random() < 0.01 ? R(-0.5, 0.5) : 0) * 0.3;   // nerwowe drgnięcia głowy
    u.head.rotation.y = Math.sin(t * 0.9) * 0.2;
  }

  /* ══ interfejs ══ */
  function ui() {
    const wrap = document.getElementById('sceneWrap');
    if (!document.getElementById('d1Style')) { const st = document.createElement('style'); st.id = 'd1Style'; st.textContent = `
      .d1-cross{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:rgba(255,255,255,.55);z-index:12;pointer-events:none}
      .d1-help{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);font:600 13px system-ui;color:rgba(230,230,235,.85);background:rgba(0,0,0,.45);padding:6px 12px;border-radius:10px;z-index:12;pointer-events:none;transition:opacity 1s;text-align:center;max-width:90%}
      .d1-arrow{position:absolute;left:50%;top:58px;width:34px;height:34px;margin-left:-17px;z-index:12;pointer-events:none;opacity:.75;filter:drop-shadow(0 0 6px rgba(255,220,120,.8))}
      .d1-red{position:absolute;inset:0;z-index:14;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,rgba(120,0,0,0) 30%,rgba(90,0,0,.75) 100%);mix-blend-mode:multiply;transition:opacity .15s}
      .d1-red.on{opacity:1}
      .d1-pov{position:absolute;inset:0;z-index:15;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,rgba(255,0,0,.05) 20%,rgba(40,0,0,.9) 100%),repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 2px,rgba(0,0,0,0) 2px 4px)}
      .d1-pov.on{opacity:1;animation:d1Shake .09s infinite}
      @keyframes d1Shake{0%{transform:translate(0,0)}50%{transform:translate(2px,-2px)}100%{transform:translate(-2px,1px)}}
      .d1-joy{position:absolute;width:110px;height:110px;border-radius:50%;border:2px solid rgba(255,255,255,.35);background:rgba(255,255,255,.06);z-index:13;pointer-events:none;display:none;margin:-55px 0 0 -55px}
      .d1-joy i{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(255,255,255,.35)}
      #sceneWrap.d1 .recenter-view-btn,#sceneWrap.d1 .swipe-hint,#sceneWrap.d1 .hint-badge{display:none!important}`; document.head.appendChild(st); }
    const mk = (cls, html) => { const e = document.createElement('div'); e.className = cls; if (html) e.innerHTML = html; wrap.appendChild(e); S.ui.push(e); return e; };
    wrap.classList.add('d1');
    S.ui = [];
    mk('d1-cross');
    S.help = mk('d1-help', coarse ? 'Lewa strona ekranu — idź · prawa strona — rozglądaj się' : 'Kliknij, żeby rozglądać się myszą · W A S D / strzałki — chodzenie · Shift — bieg · Esc — kursor');
    setTimeout(() => { if (S && S.help) S.help.style.opacity = '0'; }, 9000);
    S.arrow = mk('d1-arrow', '<svg viewBox="0 0 34 34"><path d="M17 3 L28 24 L17 19 L6 24 Z" fill="#ffd77a"/></svg>');
    S.red = mk('d1-red'); S.pov = mk('d1-pov');
    S.joy = mk('d1-joy', '<i></i>');
  }

  /* ══ sterowanie ══ */
  function bind() {
    const cv = renderer.domElement, keys = S.keys = {};
    S.on = [];
    const on = (el, ev, f, o) => { el.addEventListener(ev, f, o); S.on.push([el, ev, f, o]); };
    on(window, 'keydown', e => { const k = e.key.toLowerCase(); keys[k] = true; if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k) && !currentPuzzle) e.preventDefault(); });
    on(window, 'keyup', e => { keys[e.key.toLowerCase()] = false; });
    on(cv, 'click', () => { if (!coarse && !currentPuzzle && !doraEventActive && document.pointerLockElement !== cv) { try { cv.requestPointerLock(); } catch (e) {} } });
    on(document, 'mousemove', e => { if (document.pointerLockElement !== cv || S.lock) return; S.yaw -= e.movementX * 0.0024; S.pitch = clamp(S.pitch - e.movementY * 0.0022, -1.2, 1.1); });
    // dotyk: lewa połowa = drążek, prawa = patrzenie
    const touches = {};
    on(cv, 'pointerdown', e => { if (e.pointerType === 'mouse') return; const r = cv.getBoundingClientRect(), left = e.clientX - r.left < r.width * 0.45;
      touches[e.pointerId] = { left, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY };
      if (left) { S.joy.style.display = 'block'; S.joy.style.left = (e.clientX - r.left) + 'px'; S.joy.style.top = (e.clientY - r.top) + 'px'; }
      try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    on(cv, 'pointermove', e => { const t = touches[e.pointerId]; if (!t) return;
      if (t.left) { const dx = clamp((e.clientX - t.x0) / 50, -1, 1), dy = clamp((e.clientY - t.y0) / 50, -1, 1); S.stick = { x: dx, y: dy }; S.joy.firstChild.style.transform = 'translate(' + dx * 30 + 'px,' + dy * 30 + 'px)'; }
      else if (!S.lock) { S.yaw -= (e.clientX - t.x) * 0.006; S.pitch = clamp(S.pitch - (e.clientY - t.y) * 0.005, -1.1, 1.0); }
      t.x = e.clientX; t.y = e.clientY; });
    const up = e => { const t = touches[e.pointerId]; if (!t) return; if (t.left) { S.stick = null; S.joy.style.display = 'none'; S.joy.firstChild.style.transform = ''; } delete touches[e.pointerId]; };
    on(cv, 'pointerup', up); on(cv, 'pointercancel', up);
  }
  function unbind() { if (!S || !S.on) return; S.on.forEach(a => a[0].removeEventListener(a[1], a[2], a[3])); S.on = []; if (document.pointerLockElement) try { document.exitPointerLock(); } catch (e) {} }

  /* ══ ustawienie mapy ══ */
  D.setup = function () {
    D.teardown();
    S = { scene, yaw: 0, pitch: -0.05, mistakes: 0, phase: 'calm', bob: 0, stepT: 0, last: performance.now(), nextEvent: performance.now() + R(6000, 11000), nextGlimpse: performance.now() + R(18000, 30000), hb: 0, lock: false, stick: null };
    character.visible = false;
    camera.fov = 72; camera.near = 0.05; camera.updateProjectionMatrix(); scene.add(camera);
    const a = waypoints[0].pos, b = waypoints[1] ? waypoints[1].pos : a.clone().add(new THREE.Vector3(0, 0, -5));
    S.yaw = Math.atan2(-(b.x - a.x), -(b.z - a.z));
    // noc: ciemne niebo, gęsta mgła, księżyc zamiast słońca
    const bg = new THREE.Color(0x05070b); scene.background = bg; scene.fog = new THREE.Fog(0x070a10, 3, coarse ? 26 : 34);
    scene.traverse(o => {
      if (o.isDirectionalLight) { o.color.set(0x7d8fc0); o.intensity = 0.16; }
      else if (o.isHemisphereLight) { o.color.set(0x334466); o.groundColor.set(0x0a0a0a); o.intensity = 0.22; }
      else if (o.isAmbientLight) { o.intensity = Math.min(o.intensity, 0.12); o.color.set(0x223040); }
      if (o.material && o.material.uniforms && o.material.uniforms.top && o.material.uniforms.bot) { o.material.uniforms.top.value.set(0x02030a); o.material.uniforms.bot.value.set(0x0a0f1c); if (o.material.uniforms.sc) o.material.uniforms.sc.value.set(0x223355); }
      if (o.isMesh && o.material && o.material.isMeshBasicMaterial && o.material.map && o.material.side === THREE.BackSide) o.material.color.set(0x15182a);   // pejzaż w tle — sylwetki w mroku
      if (o.isPoints && o.material && o.material.uniforms && o.material.uniforms.col) o.visible = Math.random() < 0.5;
    });
    // latarka w dłoni
    const fl = S.flash = new THREE.SpotLight(0xfff0d2, coarse ? 4 : 5, 26, 0.48, 0.6, 1.3); fl.position.set(0.25, -0.2, 0); camera.add(fl); fl.target.position.set(0, -0.6, -6); camera.add(fl.target);
    if (!coarse) { fl.castShadow = true; fl.shadow.mapSize.set(1024, 1024); fl.shadow.bias = -0.0008; }
    const amb = new THREE.PointLight(0x8090b0, 0.35, 7); camera.add(amb);
    if (window.JungleFX && JungleFX.mood) JungleFX.mood({ grade: [0.86, 0.9, 1.02], myst: 0.95, rays: 0, rim: 0.12 });
    // postać w lesie
    S.cr = buildCreature(); S.cr.visible = false; scene.add(S.cr);
    ui(); bind(); startAmbience();
    setTimeout(() => { if (S && window.JT && JT.say) JT.say('Coś tu jest… Znajdź świecące nutki i nie zatrzymuj się za długo.', 5000); }, 8500);
  };
  D.teardown = function () {
    if (!S) return; unbind(); stopAmbience();
    (S.ui || []).forEach(e => e.remove());
    const w = document.getElementById('sceneWrap'); if (w) w.classList.remove('d1');
    S = null;
  };

  /* ══ pomyłki ══ */
  D.mistake = function () {
    if (!S || S.busy) return;
    S.mistakes++;
    if (S.mistakes <= 2) watcherShot();
    else if (S.mistakes === 3) { S.phase = 'chase'; revealChase(); }
    else povRun();
  };
  function freeze(on) { S.lock = on; doraEventActive = on; const pp = document.getElementById('puzzlePanel'); if (pp) pp.style.visibility = on ? 'hidden' : ''; if (on && document.pointerLockElement) try { document.exitPointerLock(); } catch (e) {} }
  function freeSpotAround(p, d0, d1, preferBehind) {          // miejsce w lesie w pobliżu gracza (nie na ścieżce, nie w drzewie)
    let best = null;
    for (let i = 0; i < 30; i++) {
      const a = preferBehind ? S.yaw + R(-0.9, 0.9) : R(0, 6.28), d = R(d0, d1);
      const q = { x: p.x + Math.sin(a) * d, z: p.z + Math.cos(a) * d };
      if (typeof distToPath === 'function' && distToPath(q.x, q.z) < 2.2) continue;
      best = q; break;
    }
    return best || { x: p.x + Math.sin(S.yaw) * d1, z: p.z + Math.cos(S.yaw) * d1 };
  }
  /* 1–2: widok zza krzaka — ktoś obserwuje naszego bohatera */
  function watcherShot() {
    S.busy = true; freeze(true); SND.sting(0.035);
    const p = character.position.clone(), spot = freeSpotAround(p, 7, 10, false), gy = groundLevelAt(spot.x, spot.z);
    character.visible = true; character.rotation.y = S.yaw + Math.PI;
    scene.remove(camera); scene.add(camera);
    const eye = new THREE.Vector3(spot.x, gy + 1.15, spot.z);
    camera.position.copy(eye); camera.lookAt(p.x, p.y + 0.6, p.z);
    // krzak tuż przed obiektywem (liście w kadrze)
    const bush = new THREE.Group(), dir = new THREE.Vector3(p.x - eye.x, 0, p.z - eye.z).normalize();
    for (let i = 0; i < 4; i++) { const f = JungleNature.fern(R(0.7, 1.0)); f.position.set(eye.x + dir.x * 0.9 + R(-0.6, 0.6), gy + R(0.1, 0.6), eye.z + dir.z * 0.9 + R(-0.6, 0.6)); f.rotation.set(R(-0.3, 0.3), R(0, 6), R(-0.3, 0.3)); bush.add(f); }
    scene.add(bush);
    const vg = document.getElementById('doraStalkerVignette'); if (vg) vg.classList.add('show');
    if (typeof playBreathing === 'function') { playBreathing(S.mistakes); setTimeout(() => playBreathing(S.mistakes), 950); }
    SND.twig(panOf(spot), 0.3);
    const t0 = performance.now(), base = camera.quaternion.clone();
    S.shot = () => { const k = (performance.now() - t0) / 1000; camera.position.set(eye.x + Math.sin(k * 1.3) * 0.03, eye.y + Math.sin(k * 2.1) * 0.02, eye.z); camera.quaternion.copy(base); camera.rotateZ(Math.sin(k * 0.9) * 0.02); };
    setTimeout(() => {
      S.shot = null; scene.remove(bush); if (vg) vg.classList.remove('show');
      character.visible = false; freeze(false); S.busy = false;
      if (window.JT && JT.say) JT.say(S.mistakes === 1 ? 'Ktoś cię obserwuje…' : 'Jest coraz bliżej. Jeszcze jedna pomyłka i…', 3200);
    }, 2600);
  }
  /* 3: postać się ujawnia i zaczyna gonić */
  function revealChase() {
    S.busy = true; SND.sting(0.07);
    const p = character.position, fwd = { x: -Math.sin(S.yaw), z: -Math.cos(S.yaw) }, q = { x: p.x + fwd.x * 11, z: p.z + fwd.z * 11 };
    S.cr.position.set(q.x, groundLevelAt(q.x, q.z), q.z); S.cr.visible = true; S.cr.lookAt(p.x, S.cr.position.y, p.z);
    S.red.classList.add('on'); setTimeout(() => S && S.red.classList.remove('on'), 400);
    if (window.JT && JT.say) JT.say('TO cię zobaczyło. Uciekaj… i graj dobrze!', 3600);
    setTimeout(() => { if (!S) return; // znika w mroku i zachodzi od tyłu
      const b = freeSpotAround(character.position, 16, 20, true); S.cr.position.set(b.x, groundLevelAt(b.x, b.z), b.z); S.busy = false; }, 1800);
  }
  /* 4: obraz przełącza się na jej wzrok — biegnie do bohatera */
  function povRun() {
    S.busy = true; freeze(true); currentPuzzle = null; if (typeof hidePuzzle === 'function') hidePuzzle();
    const p = character.position.clone(); character.visible = true; character.rotation.y = S.yaw;
    const st = freeSpotAround(p, 16, 18, false); const start = new THREE.Vector3(st.x, groundLevelAt(st.x, st.z) + 2.3, st.z);
    S.cr.visible = false; S.pov.classList.add('on'); SND.scream(); SND.heart(0.35);
    const t0 = performance.now(), dur = 1900;
    S.flash.intensity = 0.6;
    S.shot = () => { const k = Math.min(1, (performance.now() - t0) / dur), e = k * k * (1.4 - 0.4 * k);
      const pos = start.clone().lerp(new THREE.Vector3(p.x, p.y + 1.6, p.z), Math.min(0.94, e)); pos.y += Math.abs(Math.sin(k * 30)) * 0.25 * (1 - k * 0.5);
      camera.position.copy(pos); camera.lookAt(p.x, p.y + 0.8, p.z); camera.rotateZ(Math.sin(k * 41) * 0.05);
      if (k > 0.85 && !S.turned) { S.turned = true; character.rotation.y = Math.atan2(pos.x - p.x, pos.z - p.z); }
      if (k >= 1 && !S.ended) { S.ended = true; caught(); } };
  }
  function caught() {
    const bo = document.getElementById('doraBlackout'), cap = document.getElementById('doraCaption');
    if (cap) cap.textContent = 'Nie nauczyłeś się…'; if (bo) bo.style.opacity = '1';
    setTimeout(() => {
      doraEventActive = false; if (S) S.pov.classList.remove('on');
      if (typeof TALE !== 'undefined' && TALE && window.JT) JT.go(JT.tales().indexOf(TALE)); else goToLevel(currentLevel);
      setTimeout(() => { if (bo) bo.style.opacity = '0'; }, 700);
    }, 1400);
  }

  /* ══ co klatkę ══ */
  const tmp = new THREE.Vector3();
  D.update = function (now) {
    if (!S) return;
    if (S.scene !== scene) { D.teardown(); return; }
    const dt = Math.min(0.1, (now - S.last) / 1000); S.last = now; const t = now / 1000;
    if (S.shot) { S.shot(); return; }
    // poruszanie się
    const K = S.keys || {}; let mx = 0, mz = 0;
    if (K['w'] || K['arrowup']) mz += 1; if (K['s'] || K['arrowdown']) mz -= 1; if (K['a']) mx -= 1; if (K['d']) mx += 1;
    if (K['arrowleft']) S.yaw += 1.8 * dt; if (K['arrowright']) S.yaw -= 1.8 * dt;
    if (S.stick) { mx += S.stick.x; mz -= S.stick.y; }
    const busy = !!currentPuzzle || walking || doraEventActive || S.busy;
    const winShown = document.getElementById('winOverlay').classList.contains('show');
    if ((currentPuzzle || winShown) && document.pointerLockElement) try { document.exitPointerLock(); } catch (e) {}
    let moving = false;
    if (!busy && !winShown && (mx || mz)) {
      const l = Math.hypot(mx, mz), sp = (K['shift'] ? 5.2 : 3.1) * Math.min(1, l);
      const fx = -Math.sin(S.yaw), fz = -Math.cos(S.yaw), rx = -fz, rz = fx;
      let nx = character.position.x + (fx * mz + rx * mx) / l * sp * dt, nz = character.position.z + (fz * mz + rz * mx) / l * sp * dt;
      // kolizje z drzewami i budynkami (koła z opisu baśni)
      const Lt = window.JT && JT.L && JT.L();
      if (Lt && Lt.keep) Lt.keep.forEach(k => { if (k.r < 0.25 || k.r > 4.5) return; const dx = nx - k.x, dz = nz - k.z, d = Math.hypot(dx, dz), m = Math.min(k.r * 0.55, 1.1) + 0.3; if (d < m && d > 0.001) { nx = k.x + dx / d * m; nz = k.z + dz / d * m; } });
      if (typeof distToPath !== 'function' || distToPath(nx, nz) < 26) { character.position.x = nx; character.position.z = nz; moving = true; }
      S.bob += dt * sp * 2.2; S.stepT -= dt * sp;
      if (S.stepT <= 0) { S.stepT = 1.35; SND.myStep(); }
    }
    if (!walking) character.position.y = groundLevelAt(character.position.x, character.position.z);
    // kamera = oczy bohatera
    camera.position.set(character.position.x, character.position.y + 1.55 + (moving ? Math.sin(S.bob) * 0.045 : 0), character.position.z);
    camera.rotation.set(S.pitch, S.yaw, moving ? Math.sin(S.bob * 0.5) * 0.012 : 0, 'YXZ');
    // latarka lekko się kołysze
    S.flash.target.position.set(Math.sin(t * 0.7) * 0.15, -0.6 + Math.sin(t * 1.1) * 0.08, -6);
    S.flash.intensity = (coarse ? 4 : 5) * (0.94 + 0.06 * Math.sin(t * 13) * Math.sin(t * 7.3));
    // przystanki: wejście w krąg świecącej nutki = zagadka
    const nx = currentIdx + 1, wp = waypoints[nx];
    if (wp && !currentPuzzle && !walking && !doraEventActive && !S.busy) {
      const d = Math.hypot(wp.pos.x - character.position.x, wp.pos.z - character.position.z);
      if (d < 1.8) { currentIdx = nx; onArrive(nx); }
      // strzałka u góry ekranu wskazuje następną nutkę
      const a = Math.atan2(wp.pos.x - character.position.x, wp.pos.z - character.position.z), rel = a - (S.yaw + Math.PI);
      S.arrow.style.transform = 'rotate(' + (-rel) + 'rad)'; S.arrow.style.display = '';
    } else S.arrow.style.display = 'none';
    // zdarzenia w lesie: trzaski, szepty, wycie
    if (now > S.nextEvent && !S.busy) {
      S.nextEvent = now + R(S.phase === 'chase' ? 3500 : 7000, S.phase === 'chase' ? 7000 : 15000);
      const r = Math.random(), pan = R(-1, 1);
      if (r < 0.45) SND.twig(pan, R(0.25, 0.5)); else if (r < 0.75) SND.whisper(pan); else SND.howl(pan);
    }
    // mignięcia sylwetki między drzewami (zanim zacznie gonić)
    if (S.phase === 'calm' && now > S.nextGlimpse && !S.busy && !currentPuzzle) {
      S.nextGlimpse = now + R(22000, 40000);
      const fwd = { x: -Math.sin(S.yaw), z: -Math.cos(S.yaw) }, side = Math.random() < 0.5 ? -1 : 1, d = R(14, 20);
      const q = { x: character.position.x + fwd.x * d - fwd.z * side * R(4, 8), z: character.position.z + fwd.z * d + fwd.x * side * R(4, 8) };
      S.cr.position.set(q.x, groundLevelAt(q.x, q.z), q.z); S.cr.lookAt(character.position.x, S.cr.position.y, character.position.z); S.cr.visible = true; S.glimpse = now + R(1300, 2200);
      SND.twig(panOf(q), 0.35);
    }
    if (S.phase === 'calm' && S.cr.visible && now > (S.glimpse || 0)) S.cr.visible = false;
    if (S.phase === 'calm' && S.cr.visible) animCreature(t, 0);
    // pościg
    if (S.phase === 'chase' && !S.busy) {
      const cr = S.cr; cr.visible = true;
      const dx = character.position.x - cr.position.x, dz = character.position.z - cr.position.z, d = Math.hypot(dx, dz);
      const stop = currentPuzzle ? 5.5 : 1.4, sp = d > 22 ? 0 : (currentPuzzle ? 0.9 : 2.25);
      if (d > 26) { const b = freeSpotAround(character.position, 15, 18, true); cr.position.set(b.x, groundLevelAt(b.x, b.z), b.z); }   // zgubił trop? pojawia się znów za plecami
      else if (d > stop) { cr.position.x += dx / d * sp * dt; cr.position.z += dz / d * sp * dt; cr.position.y = groundLevelAt(cr.position.x, cr.position.z); }
      else if (!currentPuzzle) {                                     // dopadł — skok, krzyk i znika w mroku (do 4. pomyłki nie łapie)
        SND.sting(0.08); S.red.classList.add('on'); setTimeout(() => S && S.red.classList.remove('on'), 350);
        const b = freeSpotAround(character.position, 16, 20, true); cr.position.set(b.x, groundLevelAt(b.x, b.z), b.z);
      }
      cr.lookAt(character.position.x, cr.position.y, character.position.z);
      animCreature(t, d > stop ? sp / 2 : 0);
      S.stepC = (S.stepC || 0) - dt * sp; if (S.stepC <= 0 && sp > 0) { S.stepC = 1.1; SND.step(panOf(cr.position), clamp(0.5 - d / 40, 0.05, 0.45)); }
      // bicie serca szybsze, gdy jest blisko
      S.hb -= dt; if (S.hb <= 0) { S.hb = clamp(d / 14, 0.32, 1.3); SND.heart(clamp(0.45 - d / 50, 0.08, 0.4)); }
      S.red.style.opacity = d < 8 ? String(clamp((8 - d) / 8, 0, 0.8)) : '';
    }
  };
})();
