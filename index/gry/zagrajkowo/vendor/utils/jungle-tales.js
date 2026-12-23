/* ══ Dżungla Muzyczna 3D — Kraina baśni braci Grimm ══
   Każdy poziom to inna baśń (opisy w jungle-tales-data.js). Ten plik to silnik:
   - kręta ścieżka (wygładzona przez przystanki), teren z pagórkami, stawami i wzgórzami,
   - bujna roślinność dobrana do baśni, niebo z gradientem, pejzaż w tle, świetliki, mgła, opady,
   - "wskaż i kliknij": przedmioty do zebrania (klucz…), rzeczy do użycia (drzwi, furtka…),
     a po otwarciu — boczna ścieżka do sekretu. Sekrety są dodatkowe: grę da się przejść bez nich,
   - menu baśni na ekranie startowym, zapis ukończonych baśni i znalezionych sekretów.
   Silnik korzysta z globalnych zmiennych gry (scene, camera, character, waypoints, …). */
(function () {
  'use strict';
  const JT = window.JT = {};
  const TALES = [];
  JT.register = t => { TALES.push(t); TALES.sort((a, b) => a.n - b.n); };
  JT.tales = () => TALES;

  const R = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  let coarse = false;
  try { coarse = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900; } catch (e) {}
  try { if (new URLSearchParams(location.search).get('ambient') === '1') coarse = true; } catch (e) {}   // podgląd na banerze: lżejsza scena
  JT.coarse = () => coarse;
  const Q = (pc, mob) => coarse ? mob : pc;          // ilość detali: komputer / telefon

  /* ══ zapis postępów ══ */
  const SAVE = 'dzunglaBasnie';
  let SV = { done: {}, secrets: {}, sel: 0 };
  try { SV = Object.assign(SV, JSON.parse(localStorage.getItem(SAVE) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(SV)); } catch (e) {} };
  let unlockAll = false;
  const unlocked = i => unlockAll || i === 0 || !!SV.done[TALES[i - 1].id];

  /* ══ stan bieżącej baśni ══ */
  let L = null;
  function prepare(t) {
    L = { t, keep: [], side: [], ponds: [], hills: [], taps: [], anim: [], inv: {}, found: 0, total: t.secrets || 0, goal: null, busy: false, sparks: [], waterY: 0.06 };
  }
  JT.L = () => L;

  /* ══ ścieżka: przystanki + wygładzona linia (Catmull-Rom) ══ */
  JT.stations = function () {
    const st = L.t.path.map(p => ({ x: p[0], z: p[1] }));
    L.st = st;
    const c = new THREE.CatmullRomCurve3(st.map(p => new THREE.Vector3(p.x, 0, p.z)), false, 'centripetal');
    L.seg = [null]; L.line = [];
    for (let i = 1; i < st.length; i++) {
      const a = st[i - 1], b = st[i], n = Math.max(6, Math.round(Math.hypot(b.x - a.x, b.z - a.z) / 0.5)), seg = [];
      for (let k = 0; k <= n; k++) { const v = c.getPoint((i - 1 + k / n) / (st.length - 1)); seg.push({ x: v.x, z: v.z }); if (k || i === 1) L.line.push({ x: v.x, z: v.z }); }
      L.seg.push(seg);
    }
    return st;
  };
  JT.line = () => L.line;
  JT.afterWaypoints = wps => { for (let i = 1; i < wps.length; i++) wps[i].line = L.seg[i]; };
  function nearestOnLine(x, z) {
    let best = 0, bd = 1e9;
    L.line.forEach((p, i) => { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; best = i; } });
    return best;
  }
  function dirAt(i) {   // kierunek ścieżki w okolicy przystanku i
    const st = L.st, a = st[Math.max(0, i - 1)], b = st[Math.min(st.length - 1, i + 1)];
    const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1; return { x: dx / l, z: dz / l };
  }
  function distSide(x, z) { let m = 1e9; L.side.forEach(s => { for (let i = 0; i < s.length - 1; i++) { const a = s[i], b = s[i + 1], abx = b.x - a.x, abz = b.z - a.z, ls = abx * abx + abz * abz; let t = ls ? ((x - a.x) * abx + (z - a.z) * abz) / ls : 0; t = clamp(t, 0, 1); m = Math.min(m, Math.hypot(a.x + abx * t - x, a.z + abz * t - z)); } }); return m; }
  const kept = (x, z, pad) => L.keep.some(k => Math.hypot(k.x - x, k.z - z) < k.r + (pad || 0));

  /* chód wzdłuż łamanej (zakręty ścieżki, objazdy do sekretów) */
  JT.walkLine = function (pts, done, speed) {
    const P = pts.map(p => new THREE.Vector3(p.x, 0, p.z));
    if (P.length < 2) { done && done(); return; }
    const acc = [0]; for (let i = 1; i < P.length; i++) acc.push(acc[i - 1] + P[i].distanceTo(P[i - 1]));
    const len = acc[acc.length - 1], dur = clamp(len / (speed || 3.4), 0.9, 9) * 1000, t0 = performance.now();
    const at = s => { let i = 1; while (i < acc.length - 1 && acc[i] < s) i++; const f = (s - acc[i - 1]) / ((acc[i] - acc[i - 1]) || 1); return P[i - 1].clone().lerp(P[i], clamp(f, 0, 1)); };
    (function step(now) {
      const t = Math.min(1, (now - t0) / dur), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, s = e * len;
      const p = at(s), ah = at(Math.min(len, s + 0.6));
      character.position.x = p.x; character.position.z = p.z;
      character.position.y = groundLevelAt(p.x, p.z) + Math.abs(Math.sin(t * len * 2.2)) * 0.08;
      ah.y = character.position.y; if (ah.distanceTo(character.position) > 0.05) character.lookAt(ah);
      if (t < 1) requestAnimationFrame(step); else { character.position.y = groundLevelAt(p.x, p.z); done && done(); }
    })(t0);
  };

  /* ══ teren ══ */
  function hills(x, z) { return Math.sin(x * 0.21 + z * 0.07) * 0.9 + Math.sin(x * 0.083 - z * 0.13) * 1.6 + Math.cos(z * 0.17 + x * 0.05) * 0.6 + Math.sin(x * 0.5 + z * 0.43) * 0.18; }
  JT.height = function (x, z) {
    if (!L) return 0;
    if (L.t.noGround) return 0;
    const d = distToPath(x, z), ds = L.side.length ? distSide(x, z) : 99;
    let h = hills(x, z) * (L.t.relief || 1) * sm(2.2, 12, Math.min(d, ds + 1));
    h += sm(18, 60, d) * 5 * (L.t.relief || 1) * (0.6 + 0.4 * Math.sin(x * 0.05 + z * 0.04));   // dalej teren wznosi się w zalesione wzgórza
    L.hills.forEach(q => { const r = Math.hypot(x - q.x, z - q.z); if (r < q.r) h += q.h * Math.pow(Math.cos(r / q.r * Math.PI / 2), 2); });
    L.ponds.forEach(q => { const r = Math.hypot(x - q.x, z - q.z); if (r < q.r + 1.5) h = h * sm(q.r - 0.2, q.r + 1.5, r) - 0.5 * (1 - sm(q.r * 0.6, q.r + 0.3, r)); });
    if (L.t.height) h = L.t.height(x, z, h, d);
    return h;
  };
  JT.groundAt = function (x, z) { if (L && L.t.groundAt) { const g = L.t.groundAt(x, z); if (g != null) return g; } return JT.height(x, z); };

  /* ══ tekstury z canvasu ══ */
  const TX = {};
  function ctex(key, w, h, draw, rep) {
    if (TX[key]) return TX[key];
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (rep) t.repeat.set(rep[0], rep[1]);
    return (TX[key] = t);
  }
  const noiseFill = (x, w, h, n, a) => { for (let i = 0; i < n; i++) { x.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '0,0,0' : '255,255,255') + ',' + (Math.random() * a) + ')'; x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 3); } };
  const TEX = {
    plaster: col => ctex('pl' + col, 256, 256, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); noiseFill(x, w, h, 1400, 0.08);
      x.fillStyle = '#5b3a22'; [[0, 0, w, 14], [0, h - 16, w, 16], [0, 0, 14, h], [w - 14, 0, 14, h], [w / 2 - 7, 0, 14, h]].forEach(r => x.fillRect(r[0], r[1], r[2], r[3]));   // mur pruski (belki)
      x.save(); x.translate(w / 4, h / 2); x.rotate(0.75); x.fillRect(-90, -6, 180, 12); x.restore(); x.save(); x.translate(w * 3 / 4, h / 2); x.rotate(-0.75); x.fillRect(-90, -6, 180, 12); x.restore(); }),
    wood: col => ctex('wd' + col, 256, 256, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(0,0,0,' + R(0.08, 0.25) + ')'; x.fillRect(0, i * 32, w, 2); for (let k = 0; k < 6; k++) { x.strokeStyle = 'rgba(0,0,0,0.12)'; x.beginPath(); x.moveTo(0, i * 32 + R(6, 28)); x.bezierCurveTo(w * 0.3, i * 32 + R(4, 30), w * 0.6, i * 32 + R(4, 30), w, i * 32 + R(6, 28)); x.stroke(); } } noiseFill(x, w, h, 900, 0.08); }),
    stone: col => ctex('st' + col, 256, 256, (x, w, h) => { const mo = new THREE.Color(col).multiplyScalar(0.62); x.fillStyle = '#' + mo.getHexString(); x.fillRect(0, 0, w, h); const rows = 8, rh = h / rows; for (let r = 0; r < rows; r++) { let cx = r % 2 ? -20 : 0; while (cx < w) { const bw = R(34, 56); const c = new THREE.Color(col); c.offsetHSL(0, 0, R(-0.06, 0.05)); x.fillStyle = '#' + c.getHexString(); x.fillRect(cx + 1.5, r * rh + 1.5, bw - 3, rh - 3); cx += bw; } } noiseFill(x, w, h, 2000, 0.1); }),
    thatch: col => ctex('th' + col, 256, 256, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); for (let i = 0; i < 2200; i++) { const c = new THREE.Color(col); c.offsetHSL(R(-0.02, 0.02), 0, R(-0.15, 0.12)); x.strokeStyle = '#' + c.getHexString(); x.lineWidth = R(1, 2); const px = Math.random() * w, py = Math.random() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + R(-3, 3), py + R(10, 24)); x.stroke(); } for (let r = 0; r < 6; r++) { x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(0, r * 43 + 38, w, 5); } }),
    tiles: col => ctex('tl' + col, 256, 256, (x, w, h) => { x.fillStyle = '#3a2a22'; x.fillRect(0, 0, w, h); for (let r = 0; r < 10; r++) for (let k = -1; k < 9; k++) { const c = new THREE.Color(col); c.offsetHSL(R(-0.02, 0.02), 0, R(-0.08, 0.06)); x.fillStyle = '#' + c.getHexString(); x.beginPath(); const cx = k * 32 + (r % 2) * 16, cy = r * 26; x.moveTo(cx, cy); x.lineTo(cx + 30, cy); x.lineTo(cx + 30, cy + 18); x.quadraticCurveTo(cx + 15, cy + 30, cx, cy + 18); x.fill(); } }),
    ginger: () => ctex('gin', 256, 256, (x, w, h) => { x.fillStyle = '#b8743c'; x.fillRect(0, 0, w, h); noiseFill(x, w, h, 2400, 0.12); x.strokeStyle = '#fffaf0'; x.lineWidth = 6; x.lineCap = 'round'; for (let r = 0; r < 4; r++) { x.beginPath(); for (let k = 0; k <= 16; k++) { const px = k * 16, py = r * 64 + 20 + (k % 2 ? 10 : 0); k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); } ['#e8414a', '#3fbf6a', '#f4c430', '#4a7fe0', '#e66fb3'].forEach(c => { for (let i = 0; i < 6; i++) { x.fillStyle = c; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 7, 0, 7); x.fill(); } }); }),
    candy: () => ctex('cdy', 256, 256, (x, w, h) => { x.fillStyle = '#fff6f2'; x.fillRect(0, 0, w, h); const cs = ['#ff7eb3', '#7ed6ff', '#ffe27a', '#9cf2a0', '#c9a0ff']; for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) { x.fillStyle = cs[(r + k) % cs.length]; x.beginPath(); x.arc(k * 32 + 16 + (r % 2) * 16, r * 32 + 16, 13, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,0.6)'; x.beginPath(); x.arc(k * 32 + 12 + (r % 2) * 16, r * 32 + 11, 4, 0, 7); x.fill(); } }),
    swirl: (a, b) => ctex('sw' + a + b, 128, 128, (x) => { x.fillStyle = a; x.fillRect(0, 0, 128, 128); x.strokeStyle = b; x.lineWidth = 9; x.beginPath(); for (let t = 0; t < 40; t += 0.1) { const r = t * 1.5; x.lineTo(64 + Math.cos(t) * r, 64 + Math.sin(t) * r); } x.stroke(); }),
    stripes: (a, b) => ctex('sp' + a + b, 64, 64, (x) => { x.fillStyle = a; x.fillRect(0, 0, 64, 64); x.fillStyle = b; for (let i = -64; i < 128; i += 22) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 11, 0); x.lineTo(i + 75, 64); x.lineTo(i + 64, 64); x.fill(); } }),
    braid: () => ctex('brd', 64, 256, (x, w, h) => { x.fillStyle = '#e8b84a'; x.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { x.fillStyle = '#f7d77a'; x.beginPath(); x.ellipse(w * 0.33, y + 8, 14, 9, 0.6, 0, 7); x.fill(); x.beginPath(); x.ellipse(w * 0.67, y + 16, 14, 9, -0.6, 0, 7); x.fill(); x.strokeStyle = 'rgba(150,100,20,0.4)'; x.stroke(); } }),
    dirt: (col) => ctex('dt' + col, 128, 512, (x, w, h) => { x.clearRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.18, col); g.addColorStop(0.82, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 700; i++) { const px = R(18, w - 18), py = Math.random() * h; x.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '40,30,20' : '255,245,225') + ',' + R(0.1, 0.35) + ')'; x.beginPath(); x.ellipse(px, py, R(1, 4), R(1, 3), R(0, 3), 0, 7); x.fill(); }
      for (let i = 0; i < 40; i++) { const px = R(24, w - 24), py = Math.random() * h; x.fillStyle = 'rgba(150,140,128,0.9)'; x.beginPath(); x.ellipse(px, py, R(3, 7), R(2, 5), R(0, 3), 0, 7); x.fill(); } }),
    glow: (col) => ctex('gl' + col, 64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, col); g.addColorStop(0.35, col.replace(/[\d.]+\)$/, '0.45)')); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }),
    star: () => ctex('star', 64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,240,1)'); g.addColorStop(0.2, 'rgba(255,230,150,0.8)'); g.addColorStop(1, 'rgba(255,200,80,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); x.fillStyle = 'rgba(255,255,230,0.95)'; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = i % 2 ? 4 : 30; x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } x.fill(); }),
    soft: () => ctex('soft', 128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }),
  };
  JT.TEX = TEX; JT.ctex = ctex; JT.ribbon = (pts, w, col, y) => ribbon(pts, w, col, y);

  /* ══ materiały i małe narzędzia do budowania ══ */
  const MC = {};
  function mat(c, o) { const k = c + JSON.stringify(o || {}); if (MC[k]) return MC[k]; return (MC[k] = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85 }, o || {}))); }
  function tmat(tex, o) { return new THREE.MeshStandardMaterial(Object.assign({ map: tex, roughness: 0.9 }, o || {})); }
  function emis(c, i) { return mat(c, { emissive: c, emissiveIntensity: i == null ? 1.4 : i, roughness: 0.5 }); }
  function M(geo, m, x, y, z, parent) { const o = new THREE.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); if (parent) parent.add(o); return o; }
  function G(parent) { const g = new THREE.Group(); if (parent) parent.add(g); return g; }
  function prism(w, h, d) {                     // dach dwuspadowy: graniastosłup o przekroju trójkąta, kalenica wzdłuż X
    const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, h); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2); return g;
  }
  function roofSlabs(w, h, d, m, parent, y) {   // dwie połacie dachu (z okapem), kalenica wzdłuż X
    const sl = Math.hypot(d / 2 + 0.25, h), ang = Math.atan2(h, d / 2 + 0.25);
    [-1, 1].forEach(s => { const p = M(new THREE.BoxGeometry(w + 0.5, 0.12, sl), m, 0, y + h / 2, s * (d / 4 + 0.06), parent); p.rotation.x = s * ang; });
  }
  JT.B = { mat, tmat, emis, M, G, prism, roofSlabs, R, clamp, sm };

  /* ══ rekwizyty ══ */
  const P = JT.P = {};
  /* chatka z muru pruskiego: drzwi (otwierane) na ścianie +Z, okna z ciepłym światłem, komin z dymem */
  P.cottage = function (o) {
    o = Object.assign({ w: 3.2, d: 2.6, h: 2.0, rh: 1.6, wall: '#f1e4c8', roof: '#b4553a', roofKind: 'tiles', door: '#6b3f22', win: 0xffc870, chimney: true, smoke: true }, o || {});
    const g = G(), wallM = o.wallTex ? tmat(o.wallTex) : tmat(TEX.plaster(o.wall));
    const body = M(new THREE.BoxGeometry(o.w, o.h, o.d), wallM, 0, o.h / 2, 0, g);
    M(new THREE.BoxGeometry(o.w + 0.16, 0.25, o.d + 0.16), tmat(TEX.stone('#8d8479')), 0, 0.12, 0, g);   // kamienna podmurówka
    const gable = M(prism(o.w, o.rh, o.d), wallM, 0, o.h, 0, g);
    const roofM = o.roofTex ? tmat(o.roofTex) : (o.roofKind === 'thatch' ? tmat(TEX.thatch(o.roof)) : tmat(TEX.tiles(o.roof)));
    roofSlabs(o.w, o.rh, o.d, roofM, g, o.h);
    // drzwi: zawias po lewej, łuk u góry
    const dw = 0.8, dh = 1.35, ds = new THREE.Shape(); ds.moveTo(0, 0); ds.lineTo(dw, 0); ds.lineTo(dw, dh - dw / 2); ds.absarc(dw / 2, dh - dw / 2, dw / 2, 0, Math.PI, false); ds.closePath();
    const dg = new THREE.ExtrudeGeometry(ds, { depth: 0.07, bevelEnabled: false });
    const pivot = G(g); pivot.position.set(-dw / 2, 0.22, o.d / 2 + 0.01);
    M(dg, tmat(TEX.wood(o.door)), 0, 0, 0, pivot);
    M(new THREE.SphereGeometry(0.05, 8, 6), mat(0xd9b24a, { metalness: 0.8, roughness: 0.3 }), dw - 0.13, 0.62, 0.09, pivot);
    M(new THREE.PlaneGeometry(dw, dh), mat(0x140c06), 0, 0.22 + dh / 2 - 0.05, o.d / 2 + 0.005, g).scale.set(0.98, 0.98, 1);   // ciemne wnętrze za drzwiami
    // okna
    const winM = emis(o.win, 1.1), frameM = mat(0x4a2e1a);
    const wins = o.windows || [[-o.w / 2 + 0.6, o.h * 0.58, o.d / 2 + 0.02, 0], [o.w / 2 - 0.6, o.h * 0.58, o.d / 2 + 0.02, 0], [o.w / 2 + 0.02, o.h * 0.58, 0, Math.PI / 2], [-o.w / 2 - 0.02, o.h * 0.58, 0, -Math.PI / 2]];
    wins.forEach(w => { const wg = G(g); wg.position.set(w[0], w[1], w[2]); wg.rotation.y = w[3];
      M(new THREE.PlaneGeometry(0.55, 0.6), winM, 0, 0, 0.01, wg); M(new THREE.BoxGeometry(0.06, 0.66, 0.05), frameM, 0, 0, 0.02, wg); M(new THREE.BoxGeometry(0.6, 0.06, 0.05), frameM, 0, 0, 0.02, wg);
      [-1, 1].forEach(s => { const sh = M(new THREE.BoxGeometry(0.28, 0.64, 0.04), tmat(TEX.wood(o.shutter || '#3f6e4a')), s * 0.44, 0, 0.03, wg); sh.rotation.y = s * 0.35; });
      M(new THREE.BoxGeometry(0.7, 0.14, 0.18), tmat(TEX.wood('#6b4a2c')), 0, -0.38, 0.08, wg);
      for (let k = 0; k < 5; k++) M(new THREE.SphereGeometry(0.06, 6, 5), mat([0xff6f91, 0xffd166, 0xffffff, 0xc77dff][k % 4]), -0.26 + k * 0.13, -0.28, 0.1, wg); });
    if (o.chimney) { M(new THREE.BoxGeometry(0.4, 1.2, 0.4), tmat(TEX.stone('#9a8f86')), o.w * 0.28, o.h + o.rh * 0.75, -o.d * 0.18, g);
      if (o.smoke) P.smoke(g, o.w * 0.28, o.h + o.rh * 0.75 + 0.7, -o.d * 0.18); }
    g.userData.door = pivot; g.userData.doorZ = o.d / 2 + 0.6; g.userData.body = body; g.userData.gable = gable;
    return g;
  };
  /* dym z komina: kłęby unoszące się i rozmywające */
  P.smoke = function (parent, x, y, z, col) {
    const tex = TEX.soft(), puffs = [];
    for (let i = 0; i < 7; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col || 0xdddddd, transparent: true, depthWrite: false, opacity: 0.5 })); s.position.set(x, y, z); parent.add(s); puffs.push({ s, ph: i / 7 }); }
    L.anim.push(t => puffs.forEach(p => { const k = (t * 0.12 + p.ph) % 1; p.s.position.set(x + Math.sin(k * 5 + p.ph * 9) * 0.25 + k * 0.6, y + k * 2.6, z); const sc = 0.35 + k * 1.3; p.s.scale.set(sc, sc, 1); p.s.material.opacity = 0.5 * (1 - k); }));
  };
  P.fence = function (pts, col) {
    const g = G(), m = tmat(TEX.wood(col || '#8a6a45'));
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.round(l / 0.7));
      for (let k = 0; k <= n; k++) { const x = a.x + (b.x - a.x) * k / n, z = a.z + (b.z - a.z) * k / n; M(new THREE.BoxGeometry(0.1, 0.8, 0.1), m, x, JT.groundAt(x, z) + 0.4, z, g); }
      [0.3, 0.6].forEach(hh => { const r = M(new THREE.BoxGeometry(l, 0.07, 0.04), m, (a.x + b.x) / 2, (JT.groundAt(a.x, a.z) + JT.groundAt(b.x, b.z)) / 2 + hh, (a.z + b.z) / 2, g); r.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); }); }
    scene.add(g); return g;
  };
  P.lantern = function (col) {
    const g = G(); M(new THREE.CylinderGeometry(0.05, 0.07, 1.8, 6), mat(0x2b2b2b, { metalness: 0.6, roughness: 0.4 }), 0, 0.9, 0, g);
    M(new THREE.BoxGeometry(0.28, 0.34, 0.28), mat(0x2b2b2b, { metalness: 0.6 }), 0, 1.9, 0, g);
    M(new THREE.BoxGeometry(0.22, 0.26, 0.22), emis(col || 0xffc46b, 2.2), 0, 1.9, 0, g);
    M(new THREE.ConeGeometry(0.24, 0.2, 4), mat(0x2b2b2b), 0, 2.15, 0, g).rotation.y = Math.PI / 4;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow('rgba(255,200,120,0.9)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.set(1.6, 1.6, 1); s.position.y = 1.9; g.add(s);
    return g;
  };
  P.mushroom = function (s, cap, glow) {
    const g = G(); s = s || 1; const stem = M(new THREE.CylinderGeometry(0.08 * s, 0.12 * s, 0.4 * s, 10), mat(0xf4ecd8), 0, 0.2 * s, 0, g);
    const c = M(new THREE.SphereGeometry(0.26 * s, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), glow ? emis(cap || 0x58e0d0, 0.9) : mat(cap || 0xd8322b, { roughness: 0.5 }), 0, 0.38 * s, 0, g); c.scale.y = 0.7;
    if (!glow) for (let i = 0; i < 7; i++) { const a = R(0, 6.28), r = R(0.08, 0.2) * s; M(new THREE.SphereGeometry(0.028 * s, 6, 5), mat(0xffffff), Math.cos(a) * r, 0.38 * s + Math.sqrt(Math.max(0, 0.065 * s * s - r * r)) * 0.7, Math.sin(a) * r, g); }
    return g;
  };
  P.rock = function (s, col) {
    const geo = new THREE.DodecahedronGeometry(1, 1), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), k = 1 + 0.18 * Math.sin(v.x * 3.1 + v.z * 2.3) + 0.1 * Math.sin(v.y * 5); v.multiplyScalar(k); v.y *= 0.7; p.setXYZ(i, v.x, v.y, v.z); }
    geo.computeVertexNormals();
    const cols = []; for (let i = 0; i < p.count; i++) { const y = p.getY(i), c = new THREE.Color(col || 0x8d877c); if (y > 0.35) c.lerp(new THREE.Color(0x5f8f3a), 0.6); cols.push(c.r, c.g, c.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    const m = M(geo, mat(0xffffff, { vertexColors: true, flatShading: true, roughness: 0.95 })); m.scale.setScalar(s || 1); return m;
  };
  P.water = function (x, z, r, sx) {                        // staw: woda z odbiciem i kaustykami (JungleFX rozpoznaje kolor 0x3d84ad)
    const m = M(new THREE.CircleGeometry(r, 40), new THREE.MeshStandardMaterial({ color: 0x3d84ad, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.86 }), x, L.waterY, z);
    m.rotation.x = -Math.PI / 2; if (sx) m.scale.x = sx; scene.add(m); return m;
  };
  P.well = function (o) {
    o = o || {}; const g = G(), sm2 = tmat(TEX.stone(o.stone || '#a39a8e'));
    const ring = M(new THREE.CylinderGeometry(0.85, 0.9, 0.8, 20, 1, true), sm2, 0, 0.4, 0, g); ring.material.side = THREE.DoubleSide;
    M(new THREE.TorusGeometry(0.87, 0.1, 6, 24), sm2, 0, 0.8, 0, g).rotation.x = Math.PI / 2;
    M(new THREE.CircleGeometry(0.8, 20), mat(0x0a1420, { roughness: 0.1 }), 0, 0.3, 0, g).rotation.x = -Math.PI / 2;
    const wm = tmat(TEX.wood('#6e4c2e'));
    [-1, 1].forEach(s => M(new THREE.BoxGeometry(0.12, 1.6, 0.12), wm, s * 0.9, 1.1, 0, g));
    const roof = G(g); roof.position.y = 1.9; roofSlabs(2.1, 0.6, 1.4, tmat(TEX.tiles(o.roof || '#8a4a32')), roof, 0);
    const crank = G(g); crank.position.y = 1.55; M(new THREE.CylinderGeometry(0.07, 0.07, 1.8, 8), wm, 0, 0, 0, crank).rotation.z = Math.PI / 2;
    M(new THREE.BoxGeometry(0.06, 0.06, 0.4), wm, 1.0, 0, 0.18, crank);
    const rope = M(new THREE.CylinderGeometry(0.015, 0.015, 0.8, 4), mat(0xc9b07a), 0, 1.15, 0, g);
    const bucket = M(new THREE.CylinderGeometry(0.18, 0.14, 0.26, 12), tmat(TEX.wood('#7b5a3a')), 0, 0.7, 0, g);
    g.userData.crank = crank; g.userData.bucket = bucket; g.userData.rope = rope;
    return g;
  };
  P.chest = function () {
    const g = G(), wm = tmat(TEX.wood('#7a4a26')), gm = mat(0xe0b84a, { metalness: 0.85, roughness: 0.3 });
    M(new THREE.BoxGeometry(0.9, 0.5, 0.6), wm, 0, 0.25, 0, g);
    const lid = G(g); lid.position.set(0, 0.5, -0.3);
    const lg = new THREE.CylinderGeometry(0.3, 0.3, 0.9, 12, 1, false, 0, Math.PI); lg.rotateZ(Math.PI / 2); lg.rotateX(Math.PI / 2);
    M(lg, wm, 0, 0, 0.3, lid);
    [-0.3, 0.3].forEach(x => { M(new THREE.BoxGeometry(0.07, 0.52, 0.62), gm, x, 0.25, 0, g); });
    M(new THREE.BoxGeometry(0.14, 0.16, 0.05), gm, 0, 0.42, 0.31, g);
    const gold = G(g); gold.visible = false;
    for (let i = 0; i < 18; i++) M(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 10), gm, R(-0.35, 0.35), 0.5 + R(0, 0.1), R(-0.2, 0.2), gold).rotation.set(R(0, 1), 0, R(0, 1));
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow('rgba(255,215,120,1)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); glow.scale.set(2.6, 2.6, 1); glow.position.y = 0.8; g.add(glow);
    g.userData.open = () => { gold.visible = true; let t0 = performance.now(); L.anim.push(function f(t) { const k = clamp((performance.now() - t0) / 900, 0, 1); lid.rotation.x = -k * 1.9; glow.material.opacity = k * (0.8 + 0.2 * Math.sin(t * 4)); }); };
    return g;
  };
  P.key = function (col) {
    const g = G(), m = mat(col || 0xf0c040, { metalness: 0.9, roughness: 0.25, emissive: 0x553300, emissiveIntensity: 0.4 });
    M(new THREE.TorusGeometry(0.14, 0.04, 8, 18), m, 0, 0.5, 0, g);
    M(new THREE.CylinderGeometry(0.035, 0.035, 0.45, 8), m, 0, 0.14, 0, g);
    M(new THREE.BoxGeometry(0.12, 0.05, 0.04), m, 0.06, 0.0, 0, g); M(new THREE.BoxGeometry(0.09, 0.05, 0.04), m, 0.05, 0.08, 0, g);
    g.rotation.z = 0.3; return g;
  };
  P.bird = function (col) {   // gołąbek/ptaszek: ciało, głowa, skrzydła (machają)
    const g = G(), m = mat(col || 0xffffff, { roughness: 0.6 });
    const b = M(new THREE.SphereGeometry(0.16, 12, 10), m, 0, 0, 0, g); b.scale.set(1, 0.85, 1.5);
    M(new THREE.SphereGeometry(0.1, 10, 8), m, 0, 0.1, 0.2, g);
    M(new THREE.ConeGeometry(0.03, 0.08, 6), mat(0xf0a030), 0, 0.09, 0.32, g).rotation.x = Math.PI / 2;
    const wings = [-1, 1].map(s => { const w = G(g); w.position.set(s * 0.1, 0.04, 0); const f = M(new THREE.BoxGeometry(0.3, 0.02, 0.18), m, s * 0.15, 0, 0, w); return w; });
    g.userData.flap = t => wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * Math.sin(t * 14) * 0.7; });
    return g;
  };
  /* ptaki krążące nad punktem */
  P.flock = function (x, y, z, n, col, r) {
    const birds = []; for (let i = 0; i < n; i++) { const b = P.bird(col); scene.add(b); birds.push({ b, ph: i / n * 6.28, rr: (r || 4) * R(0.7, 1.2), hh: y + R(-0.6, 0.8) }); }
    L.anim.push(t => birds.forEach(o => { const a = t * 0.5 + o.ph; o.b.position.set(x + Math.cos(a) * o.rr, o.hh + Math.sin(t * 1.3 + o.ph) * 0.3, z + Math.sin(a) * o.rr); o.b.rotation.y = -a; o.b.userData.flap(t + o.ph); }));
    return birds;
  };
  /* latająca wyspa: trawiasta wierzchnia, skalny spód w warstwach, czasem wodospad */
  P.island = function (r, o) {
    o = o || {}; const g = G();
    const top = M(new THREE.CylinderGeometry(r, r * 0.96, 0.5, 40), mat(o.grass || 0x7cc35a, { roughness: 0.9 }), 0, -0.25, 0, g);
    const prof = []; const H = r * (o.depth || 1.4);
    for (let i = 0; i <= 14; i++) { const t = i / 14; prof.push(new THREE.Vector2(Math.max(0.05, r * 0.98 * Math.pow(1 - t, 0.8) * (1 + 0.08 * Math.sin(t * 17))), -0.5 - t * H)); }
    const lg = new THREE.LatheGeometry(prof, 28), lp = lg.attributes.position, col = [];
    for (let i = 0; i < lp.count; i++) { const a = Math.atan2(lp.getZ(i), lp.getX(i)), y = lp.getY(i), k = 1 + 0.12 * Math.sin(a * 5 + y) + 0.06 * Math.sin(a * 11 - y * 2); lp.setX(i, lp.getX(i) * k); lp.setZ(i, lp.getZ(i) * k);
      const c = new THREE.Color(Math.floor(-y * 2.2) % 2 ? 0xa08670 : 0x8a7260); if (y > -0.9) c.lerp(new THREE.Color(0x6b4a30), 0.6); col.push(c.r, c.g, c.b); }
    lg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); lg.computeVertexNormals();
    M(lg, mat(0xffffff, { vertexColors: true, roughness: 0.95 }), 0, 0, 0, g);
    if (o.fall) { const ft = TEX.stripes('rgba(220,240,255,0.9)', 'rgba(255,255,255,0.4)'); const f = M(new THREE.PlaneGeometry(0.6, H * 2.2), new THREE.MeshBasicMaterial({ map: ft, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide }), r * 0.9, -H * 1.1, 0, g); f.rotation.y = Math.PI / 2;
      L.anim.push(t => { ft.offset.y = (t * 0.8) % 1; }); }
    return g;
  };
  P.cloud = function (s, col) {
    const g = G(), m = mat(col || 0xffffff, { roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.12 });
    for (let i = 0; i < 7; i++) { const b = M(new THREE.SphereGeometry(R(0.6, 1.1), 14, 10), m, R(-1.4, 1.4), R(-0.2, 0.4), R(-0.6, 0.6), g); b.scale.y = 0.7; }
    g.scale.setScalar(s || 1); return g;
  };
  P.signpost = function (text, col) {
    const g = G(), wm = tmat(TEX.wood('#7a5534'));
    M(new THREE.CylinderGeometry(0.07, 0.09, 1.9, 7), wm, 0, 0.95, 0, g);
    const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d');
    x.fillStyle = col || '#d9b27a'; x.fillRect(0, 0, 512, 160); noiseFill(x, 512, 160, 800, 0.12); x.strokeStyle = '#5a3a1e'; x.lineWidth = 10; x.strokeRect(5, 5, 502, 150);
    x.fillStyle = '#3d2410'; x.font = 'bold 54px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const words = text.split(' '); let lines = [text]; if (x.measureText(text).width > 470 && words.length > 1) { const h = Math.ceil(words.length / 2); lines = [words.slice(0, h).join(' '), words.slice(h).join(' ')]; x.font = 'bold 46px Georgia, serif'; }
    lines.forEach((l, i) => x.fillText(l, 256, 80 + (i - (lines.length - 1) / 2) * 52));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const b = M(new THREE.BoxGeometry(1.6, 0.5, 0.06), [wm, wm, wm, wm, tmat(t), tmat(t)].map(v => v), 0, 1.6, 0, g);
    return g;
  };
  P.flowerBed = function (n, cx, cz, r, cols) {               // kępa kwiatów (instancje): łodyżka + główka
    const geo = new THREE.SphereGeometry(0.06, 7, 5), stem = new THREE.CylinderGeometry(0.008, 0.008, 0.3, 3).translate(0, 0.15, 0);
    const heads = new THREE.InstancedMesh(geo, mat(0xffffff, { roughness: 0.6 }), n), st = new THREE.InstancedMesh(stem, mat(0x3f8a34), n), m4 = new THREE.Matrix4(), c = new THREE.Color();
    for (let i = 0; i < n; i++) { const a = R(0, 6.28), rr = r * Math.sqrt(Math.random()), x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr, y = JT.groundAt(x, z), s = R(0.7, 1.4);
      m4.makeScale(s, s, s).setPosition(x, y, z); st.setMatrixAt(i, m4); m4.makeScale(s, s * 0.7, s).setPosition(x, y + 0.3 * s, z); heads.setMatrixAt(i, m4); c.set(cols[i % cols.length]); c.offsetHSL(0, 0, R(-0.06, 0.06)); heads.setColorAt(i, c); }
    scene.add(heads); scene.add(st); return heads;
  };
  P.crystal = function (col, s) {
    const g = G(); for (let i = 0; i < 5; i++) { const c = M(new THREE.OctahedronGeometry(R(0.15, 0.32) * (s || 1), 0), mat(col, { emissive: col, emissiveIntensity: 1.2, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.9 }), R(-0.25, 0.25), 0.2, R(-0.25, 0.25), g); c.scale.y = R(1.6, 2.6); c.rotation.set(R(-0.4, 0.4), R(0, 3), R(-0.4, 0.4)); }
    return g;
  };
  P.stoneArch = function (w, h, col) {                        // kamienny łuk/brama (np. wejście do jaskini)
    const g = G(), m = tmat(TEX.stone(col || '#9a9086'));
    for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; const b = M(new THREE.BoxGeometry(0.5, 0.5, 0.7), m, Math.cos(a) * w / 2, h - w / 2 + Math.sin(a) * w / 2, 0, g); b.rotation.z = a; }
    [-1, 1].forEach(s => M(new THREE.BoxGeometry(0.5, h - w / 2, 0.7), m, s * w / 2, (h - w / 2) / 2, 0, g));
    return g;
  };
  P.gate = function (w, col) {                                 // furtka w dwóch skrzydłach (otwierana)
    const g = G(), wm = tmat(TEX.wood(col || '#7b5634')), leaves = [];
    [-1, 1].forEach(s => { const pv = G(g); pv.position.x = s * w / 2; const lf = G(pv);
      for (let k = 0; k < 4; k++) M(new THREE.BoxGeometry(0.1, 1.2, 0.06), wm, -s * (0.12 + k * w / 9), 0.65, 0, lf);
      [0.35, 0.95].forEach(y => M(new THREE.BoxGeometry(w / 2, 0.09, 0.07), wm, -s * w / 4, y, 0.02, lf)); leaves.push({ pv, s }); });
    [-1, 1].forEach(s => M(new THREE.BoxGeometry(0.18, 1.5, 0.18), wm, s * (w / 2 + 0.1), 0.75, 0, g));
    g.userData.open = () => { const t0 = performance.now(); L.anim.push(() => { const k = sm(0, 1, (performance.now() - t0) / 1000); leaves.forEach(l => { l.pv.rotation.y = l.s * k * 1.5; }); }); };
    return g;
  };
  P.figure = function (o) {                                    // prosta postać baśniowa (krasnoludek, strażnik, babcia…)
    o = Object.assign({ body: 0x3b6fb6, skin: 0xf2c9a5, hat: null, beard: null, s: 1 }, o || {});
    const g = G(); const b = M(new THREE.CylinderGeometry(0.22, 0.34, 0.8, 12), mat(o.body), 0, 0.4, 0, g);
    const head = M(new THREE.SphereGeometry(0.22, 14, 12), mat(o.skin), 0, 1.02, 0, g);
    M(new THREE.SphereGeometry(0.05, 8, 6), mat(0xe08a7a), 0, 1.0, 0.21, g);
    [-1, 1].forEach(s => M(new THREE.SphereGeometry(0.03, 6, 5), mat(0x222222), s * 0.08, 1.07, 0.19, g));
    if (o.beard) { const bd = M(new THREE.ConeGeometry(0.17, 0.4, 10), mat(o.beard), 0, 0.78, 0.12, g); bd.rotation.x = Math.PI; }
    if (o.hat) { const h = M(new THREE.ConeGeometry(0.22, 0.6, 12), mat(o.hat), 0, 1.42, -0.04, g); h.rotation.x = -0.2; }
    if (o.helmet) M(new THREE.SphereGeometry(0.24, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xb8bcc4, { metalness: 0.8, roughness: 0.3 }), 0, 1.06, 0, g);
    if (o.scarf) M(new THREE.SphereGeometry(0.25, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(o.scarf), 0, 1.05, -0.02, g).scale.set(1, 1.1, 1.05);
    [-1, 1].forEach(s => { const a = M(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 6), mat(o.body), s * 0.3, 0.55, 0, g); a.rotation.z = s * 0.3; });
    g.scale.setScalar(o.s); g.userData.head = head; return g;
  };
  P.zzz = function (parent, y) {                               // "Zzz" unoszące się nad śpiącym
    const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#e8f0ff'; x.font = 'bold 44px Georgia'; x.textAlign = 'center'; x.fillText('z', 32, 48);
    const t = new THREE.CanvasTexture(c), zs = [];
    for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); parent.add(s); zs.push({ s, ph: i / 3 }); }
    L.anim.push(tt => zs.forEach(z => { const k = (tt * 0.3 + z.ph) % 1; z.s.position.set(0.2 + k * 0.4, y + k * 1.2, 0); z.s.scale.setScalar(0.15 + k * 0.3); z.s.material.opacity = 1 - k; }));
  };

  /* ══ dźwięki (melodyjki przy klikaniu przedmiotów) ══ */
  JT.tone = function (freqs, type, dur, gap) {
    if (typeof soundEnabled !== 'undefined' && !soundEnabled) return;
    let ac; try { ac = getAudioCtx(); } catch (e) { return; } if (!ac) return;
    (Array.isArray(freqs) ? freqs : [freqs]).forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * (gap == null ? 0.12 : gap);
      o.type = type || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.5));
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + (dur || 0.5) + 0.05);
    });
  };
  const NOTE = { C: 261.6, D: 293.7, E: 329.6, F: 349.2, G: 392, A: 440, H: 493.9, C2: 523.3, D2: 587.3, E2: 659.3, G2: 784 };
  JT.NOTE = NOTE;
  const chime = () => JT.tone([NOTE.C2, NOTE.E2, NOTE.G2, 1046.5], 'sine', 0.6, 0.09);
  const nope = () => JT.tone([220, 196], 'square', 0.18, 0.12);

  /* ══ interfejs: napisy, ekwipunek, licznik sekretów ══ */
  function ensureUI() {
    if (document.getElementById('jtStyle')) return;
    const st = document.createElement('style'); st.id = 'jtStyle'; st.textContent = `
      .jt-cap{position:absolute;left:50%;top:96px;transform:translate(-50%,-8px);max-width:min(560px,88%);background:linear-gradient(180deg,#fff9ec,#f6e8c8);color:#4a3118;border:2px solid #c9a56a;border-radius:16px;padding:10px 16px;font:600 15px/1.35 Georgia,serif;box-shadow:0 8px 22px rgba(60,40,10,.25);opacity:0;transition:opacity .45s,transform .45s;pointer-events:none;z-index:30;text-align:center}
      .jt-cap.show{opacity:1;transform:translate(-50%,0)}
      .jt-hud{position:absolute;left:10px;top:52px;display:flex;gap:6px;z-index:25;flex-wrap:wrap;max-width:60%}
      .jt-pill{background:rgba(255,250,235,.92);border:2px solid #d8bd85;border-radius:999px;padding:3px 10px;font:700 14px/1.2 system-ui,sans-serif;color:#5a3a16;box-shadow:0 2px 6px rgba(0,0,0,.15);display:flex;align-items:center;gap:4px}
      .jt-pill.item{animation:jtPop .5s cubic-bezier(.3,1.6,.5,1)}
      @keyframes jtPop{0%{transform:scale(.2)}100%{transform:scale(1)}}
      .tale-menu{width:min(760px,96%);margin:6px auto 4px;position:relative;z-index:2}
      .tale-menu-title{font:800 15px/1.2 system-ui,sans-serif;color:#2d4a1e;margin-bottom:6px;text-align:center}
      .tale-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:7px}
      .tale-card{position:relative;border:2px solid #d9c79a;background:rgba(255,252,240,.95);border-radius:14px;padding:6px 4px 5px;cursor:pointer;font:700 12px/1.15 system-ui,sans-serif;color:#4a3418;text-align:center;transition:transform .15s,box-shadow .15s}
      .tale-card .em{font-size:24px;display:block}
      .tale-card .nr{position:absolute;left:6px;top:4px;font-size:10px;opacity:.6}
      .tale-card .ok{position:absolute;right:5px;top:3px;font-size:11px}
      .tale-card.sel{border-color:#e08a2c;box-shadow:0 0 0 3px rgba(224,138,44,.35);transform:translateY(-2px)}
      .tale-card.locked{opacity:.5;cursor:not-allowed;filter:grayscale(.6)}
      .jt-winbtns{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}
      @media (max-width:560px){ .lb-title{display:none} }`;
    document.head.appendChild(st);
    const wrap = document.getElementById('sceneWrap');
    const cap = document.createElement('div'); cap.className = 'jt-cap'; cap.id = 'jtCap'; wrap.appendChild(cap);
    const hud = document.createElement('div'); hud.className = 'jt-hud'; hud.id = 'jtHud'; wrap.appendChild(hud);
  }
  let capT = 0;
  JT.say = function (text, ms) {
    ensureUI(); const c = document.getElementById('jtCap'); c.textContent = text; c.classList.add('show');
    clearTimeout(capT); capT = setTimeout(() => c.classList.remove('show'), ms || 4200);
  };
  function hud() {
    ensureUI(); const h = document.getElementById('jtHud'); if (!L) { h.innerHTML = ''; return; }
    let s = L.total ? '<span class="jt-pill" title="Sekrety">✨ ' + L.found + ' / ' + L.total + '</span>' : '';
    Object.keys(L.inv).forEach(k => { const it = L.inv[k]; s += '<span class="jt-pill item" title="' + it.name + '">' + it.icon + ' ' + it.name + '</span>'; });
    h.innerHTML = s;
  }
  JT.hideUI = function () { const h = document.getElementById('jtHud'); if (h) h.innerHTML = ''; const c = document.getElementById('jtCap'); if (c) c.classList.remove('show'); const wb = document.getElementById('jtWinBtns'); if (wb) wb.remove(); document.querySelectorAll('#winOverlay > div > .win-btn').forEach(b => { if (!b.id) b.style.display = ''; }); if (window.JungleFX && JungleFX.mood) JungleFX.mood({}); };

  /* ══ przedmioty interaktywne ══ */
  function sparkle(obj, y, col) {                              // migocząca gwiazdka nad przedmiotem — podpowiedź "tu coś jest"
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.star(), color: col || 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.position.y = y; obj.add(s); const ph = Math.random() * 6; L.sparks.push({ s, ph }); return s;
  }
  /* o: { kind: 'fun' | 'pickup' | 'use', id, icon, name, text, needs, locked, use(done), fun(), sparkle, y } */
  JT.tap = function (obj, o) {
    o = Object.assign({ kind: 'fun', y: 1.2 }, o); o.obj = obj;
    /* niewidzialna, większa strefa dotyku — cienkie przedmioty (klucz, kwiatek) łatwo trafić palcem */
    obj.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(obj), c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3());
    if (isFinite(c.x)) {
      const r = Math.max(o.kind === 'fun' ? 0.35 : 0.6, Math.max(sz.x, sz.y, sz.z) * 0.55) / Math.max(1e-3, obj.getWorldScale(new THREE.Vector3()).x);
      const hit = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), new THREE.MeshBasicMaterial()); hit.visible = false;
      hit.position.copy(obj.worldToLocal(c.clone())); obj.add(hit); hit.updateMatrixWorld(true);
    }
    if (o.kind !== 'fun' || o.sparkle) o.sp = sparkle(obj, o.y, o.kind === 'pickup' ? 0xfff2b0 : (o.kind === 'go' ? 0xb0ffd8 : 0xffffff));
    L.taps.push(o); return o;
  };
  function charDist(obj) { const p = obj.getWorldPosition(new THREE.Vector3()); return Math.hypot(p.x - character.position.x, p.z - character.position.z); }
  JT.onTap = function (rc) {
    if (!L || L.busy) return !!(L && L.busy);
    const nx = currentIdx + 1;
    if (nx < waypoints.length && waypoints[nx].markerGroup && waypoints[nx].markerGroup.visible && rc.intersectObject(waypoints[nx].markerGroup, true).length) return false;
    let best = null, bd = 1e9;
    L.taps.forEach(o => { if (o.done || !o.obj.parent) return; const h = rc.intersectObject(o.obj, true); if (h.length && h[0].distance < bd) { bd = h[0].distance; best = o; } });
    if (!best) return false;
    const far = charDist(best.obj) > (best.reach || 20);
    if (best.kind === 'fun') { best.fun && best.fun(best); return true; }
    if (far) { JT.say(best.farText || 'To za daleko — podejdź bliżej ścieżką.', 2600); return true; }
    if (best.kind === 'pickup') { pickup(best); return true; }
    if (best.kind === 'use') {
      if (best.needs && !L.inv[best.needs]) { JT.say(best.locked || 'Zamknięte. Może gdzieś w okolicy jest coś, co pomoże?', 3600); nope(); wobble(best.obj); return true; }
      if (best.needs) { delete L.inv[best.needs]; hud(); }
      best.done = true; if (best.sp) best.sp.visible = false; chime();
      best.use && best.use(best); return true;
    }
    if (best.kind === 'go') { best.go(best); return true; }
    return true;
  };
  function wobble(obj) { const r0 = obj.rotation.z, t0 = performance.now(); L.anim.push(function w() { const k = (performance.now() - t0) / 500; obj.rotation.z = k < 1 ? r0 + Math.sin(k * 25) * 0.06 * (1 - k) : r0; }); }
  function pickup(o) {
    o.done = true; if (o.sp) o.sp.visible = false; chime();
    const ob = o.obj, from = ob.getWorldPosition(new THREE.Vector3()), t0 = performance.now(), s0 = ob.scale.clone();
    if (ob.parent !== scene) { scene.attach(ob); }
    L.anim.push(function f() { const k = clamp((performance.now() - t0) / 800, 0, 1), to = character.position.clone().add(new THREE.Vector3(0, 1.4, 0));
      ob.position.lerpVectors(from, to, k); ob.position.y += Math.sin(k * Math.PI) * 1.5; ob.rotation.y += 0.2; ob.scale.copy(s0).multiplyScalar(1 - k * 0.9); if (k >= 1) ob.visible = false; });
    L.inv[o.id] = { icon: o.icon, name: o.name }; hud();
    JT.say(o.text || ('Masz: ' + o.name + '!'), 3800);
    o.onPick && o.onPick();
  }
  JT.give = (id, icon, name) => { L.inv[id] = { icon, name }; hud(); };
  JT.has = id => !!(L && L.inv[id]);

  /* boczna ścieżka do sekretu: po otwarciu przejścia pojawia się zielona iskierka; dotknięcie = spacer tam i z powrotem */
  JT.detour = function (o) {   // o: { at:{x,z} wejście, pts:[{x,z}…] dalej, reward(done), text }
    const mk = G(scene); mk.position.set(o.at.x, JT.groundAt(o.at.x, o.at.z), o.at.z);
    const ring = M(new THREE.TorusGeometry(0.45, 0.05, 8, 28), emis(0x7dffc4, 1.6), 0, 0.08, 0, mk); ring.rotation.x = -Math.PI / 2;
    L.anim.push(t => { ring.scale.setScalar(1 + 0.12 * Math.sin(t * 3)); });
    const tp = JT.tap(mk, { kind: 'go', y: 1.0, reach: 18, farText: 'Przejście jest otwarte — podejdź bliżej, żeby tam pójść.' });
    tp.go = () => {
      if (walking) return;
      tp.done = true; mk.visible = false; L.busy = true; walking = true;
      const iA = nearestOnLine(character.position.x, character.position.z), iB = nearestOnLine(o.at.x, o.at.z);
      const along = iA <= iB ? L.line.slice(iA, iB + 1) : L.line.slice(iB, iA + 1).reverse();
      const route = [{ x: character.position.x, z: character.position.z }].concat(along, [o.at], o.pts);
      JT.walkLine(route, () => {
        const fin = () => { JT.walkLine(route.slice().reverse().concat([{ x: waypoints[currentIdx].pos.x, z: waypoints[currentIdx].pos.z }]), () => { L.busy = false; walking = false; }); };
        o.reward ? o.reward(() => setTimeout(fin, 2400)) : setTimeout(fin, 1200);
      }, 3.0);
    };
    if (o.text) JT.say(o.text, 4200);
    return tp;
  };
  JT.secret = function (text) {
    L.found++; hud(); chime(); setTimeout(() => JT.tone([NOTE.G, NOTE.C2, NOTE.E2, NOTE.G2, NOTE.C2 * 2], 'triangle', 0.5, 0.1), 300);
    const id = L.t.id; SV.secrets[id] = Math.max(SV.secrets[id] || 0, L.found); save();
    JT.say('✨ Sekret odkryty! ' + (text || ''), 5000);
  };
  /* chodnik do sekretu (węższa, jaśniejsza ścieżka) — rejestrowana przed budową terenu, żeby drzewa jej nie zarosły */
  JT.sideTrail = pts => { L.side.push(pts); };

  /* ══ świat baśni ══ */
  JT.far = () => Q(420, 240);
  JT.setupSky = function () {
    const m = L.t.mood, night = !!m.night;
    scene.background = new THREE.Color(m.horizon);
    scene.fog = new THREE.Fog(m.fogColor || m.horizon, m.fog ? m.fog[0] : 30, (m.fog ? m.fog[1] : 150) * Q(1, 0.7));
    scene.add(new THREE.HemisphereLight(m.skyLight || 0xdff2ff, m.groundLight || 0x5a6b3a, m.hemi != null ? m.hemi : 0.75));
    if (m.ambient) scene.add(new THREE.AmbientLight(m.ambient[0], m.ambient[1]));
    const sun = new THREE.DirectionalLight(m.sun ? m.sun[0] : 0xfff1d6, m.sun ? m.sun[1] : 1.25);
    const sp = m.sunPos || [-30, 40, -60]; sun.position.set(sp[0], sp[1], sp[2]); scene.add(sun);
    // kopuła nieba z gradientem (bez mgły)
    const sky = new THREE.Mesh(new THREE.SphereGeometry(JT.far() * 0.9, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color(m.zenith) }, bot: { value: new THREE.Color(m.horizon) }, sun: { value: new THREE.Vector3(sp[0], sp[1], sp[2]).normalize() }, sc: { value: new THREE.Color(night ? 0x8090c0 : 0xfff0c8) } },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 top, bot, sc, sun; varying vec3 vD; void main(){ float h = clamp(vD.y * 1.6, 0.0, 1.0); vec3 c = mix(bot, top, pow(h, 0.7)); float s = max(dot(vD, sun), 0.0); c += sc * (pow(s, 400.0) * 1.2 + pow(s, 12.0) * 0.25); gl_FragColor = vec4(c, 1.0); }' }));
    sky.renderOrder = -20; sky.onBeforeRender = (r, sc, cam) => sky.position.copy(cam.position); scene.add(sky);
    if (night) {
      const n = 1600, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = R(0, 6.28), e = Math.asin(R(0.05, 1)), r = JT.far() * 0.85; pos.set([Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r], i * 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, depthWrite: false }));
      stars.onBeforeRender = (r, sc, cam) => stars.position.copy(cam.position); scene.add(stars);
      const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow('rgba(255,250,225,1)'), fog: false, depthWrite: false })); moon.scale.set(40, 40, 1);
      moon.onBeforeRender = (r, sc, cam) => moon.position.copy(cam.position).add(new THREE.Vector3(sp[0], sp[1], sp[2]).normalize().multiplyScalar(JT.far() * 0.8)); scene.add(moon);
    }
    if (window.JungleFX && JungleFX.mood) JungleFX.mood(m.fx || {});
  };

  JT.buildWorld = function () {
    const t = L.t, m = t.mood, ctx = makeCtx();
    if (t.layout) t.layout(ctx);                       // stawy, wzgórza, miejsca zarezerwowane — przed terenem
    if (!t.noGround) buildGround(m);
    buildTrail(m);
    t.build(ctx);                                       // budowle, przedmioty, sekrety
    scatterNature(t, ctx);
    buildPanorama(m);
    buildParticles(m);
    hud();
  };
  function buildGround(m) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; L.line.forEach(p => { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); });
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, size = Math.max(x1 - x0, z1 - z0) + Q(260, 150), seg = Q(200, 110);
    L.bounds = { cx, cz, r: size / 2 };
    const geo = new THREE.PlaneGeometry(size, size, seg, seg), p = geo.attributes.position, col = [], base = new THREE.Color(m.ground || 0xe6ffe0), alt = new THREE.Color(m.ground2 || 0xc8e89a), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const wx = p.getX(i) + cx, wz = -p.getY(i) + cz, h = JT.height(wx, wz); p.setX(i, wx); p.setY(i, -wz); p.setZ(i, h);
      const n = 0.5 + 0.25 * Math.sin(wx * 0.13 + wz * 0.09) + 0.25 * Math.sin(wx * 0.31 - wz * 0.27);
      c.copy(base).lerp(alt, clamp(n, 0, 1)); col.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    const tex = getTexture(TEXTURE_DIR + (m.groundTex || 'trawa-tekstura.webp')).clone(); tex.needsUpdate = true; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(size / 5, size / 5);
    const g = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 1 }));
    g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g);
  }
  function ribbon(pts, w, col, yoff) {
    const pos = [], uv = [], idx = []; let acc = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, p = pts[i];
      if (i) acc += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
      const ww = w * (0.85 + 0.15 * Math.sin(i * 0.7));
      [-1, 1].forEach(s => { const x = p.x + nx * ww / 2 * s, z = p.z + nz * ww / 2 * s; pos.push(x, JT.groundAt(x, z) + (yoff || 0.03), z); uv.push(s < 0 ? 0 : 1, acc / 3); });
      if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const mm = new THREE.MeshStandardMaterial({ map: TEX.dirt(col), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const me = new THREE.Mesh(g, mm); me.receiveShadow = true; me.renderOrder = 1; scene.add(me); return me;
  }
  function buildTrail(m) {
    const line = L.line.slice(); const st = L.st, last = st[st.length - 1], d = dirAt(st.length - 1);
    line.push({ x: last.x + d.x * 3, z: last.z + d.z * 3 });
    if (!L.t.noTrail) ribbon(line, m.trailW || 1.9, m.trail || 'rgba(176,140,96,0.95)');
    if (!L.t.noTrail) L.side.forEach(s => ribbon(s, 1.2, m.trail || 'rgba(176,140,96,0.95)', 0.035));
    if (m.stones !== false && !L.t.noGround) {               // kamienie po bokach ścieżki
      for (let i = 0; i < L.line.length; i += 3) { const p = L.line[i]; if (Math.random() < 0.5) continue; const a = L.line[Math.min(L.line.length - 1, i + 1)], dx = a.x - p.x, dz = a.z - p.z, l = Math.hypot(dx, dz) || 1, s = Math.random() < 0.5 ? -1 : 1;
        const x = p.x - dz / l * s * R(1.1, 1.5), z = p.z + dx / l * s * R(1.1, 1.5), r = P.rock(R(0.08, 0.2)); r.position.set(x, JT.groundAt(x, z), z); r.rotation.y = R(0, 6); scene.add(r); }
    }
  }
  function placeOK(x, z, minD) {
    if (L.t.placeOK && !L.t.placeOK(x, z)) return false;
    const s0 = L.st[0]; if (Math.hypot(x - s0.x, z - (s0.z + 4)) < 6.5) return false;   // wolne miejsce na starcie (tam stoi kamera)
    return distToPath(x, z) > minD && (!L.side.length || distSide(x, z) > minD * 0.8) && !kept(x, z);
  }
  function scatterNature(t, ctx) {
    const N = t.nature || {}, B = L.bounds || { cx: 0, cz: -40, r: 60 }, rr = Math.min(B.r - 8, N.radius || 70);
    const pick = () => { const a = R(0, 6.28), r = rr * Math.sqrt(Math.random()); const ni = Math.floor(Math.random() * L.line.length), p = Math.random() < 0.7 ? L.line[ni] : { x: B.cx, z: B.cz }; return { x: p.x + Math.cos(a) * r * (Math.random() < 0.7 ? 0.45 : 1), z: p.z + Math.sin(a) * r * (Math.random() < 0.7 ? 0.45 : 1) }; };
    // drzewa (gęściej dalej od ścieżki — ścieżka biegnie polanami przez las)
    const trees = N.trees || [{ f: 'broadleaf', w: 2 }, { f: 'conifer', w: 1 }], tw = trees.reduce((s, q) => s + (q.w || 1), 0);
    /* dwa pasy lasu: bliżej ścieżki rzadziej (polany), dalej gęsta ściana starych, wysokich drzew */
    const mul = (N.count || 150) / 150, gap = N.gap || 3.2;
    const bands = [{ n: Q(150, 60) * mul, d0: Math.max(gap, 4.3), d1: 12, s0: 1.15, s1: 1.7 }, { n: Q(300, 100) * mul, d0: 12, d1: N.radius ? Math.min(N.radius, 48) : 48, s0: 1.4, s1: 2.3 }];
    bands[1].n = Q(260, 90) * mul;
    bands.forEach(bd => {
      for (let i = 0, tries = 0; i < bd.n && tries < bd.n * 10; tries++) {
        const q = L.line[Math.floor(Math.random() * L.line.length)], a = R(0, 6.28), r = R(bd.d0, bd.d1), p = { x: q.x + Math.cos(a) * r, z: q.z + Math.sin(a) * r };
        const d = distToPath(p.x, p.z); if (d < bd.d0 * 0.95 || !placeOK(p.x, p.z, Math.max(gap, 4.0))) continue;
        if (bd.d0 < 12 && Math.random() > clamp((d - 2.5) / (N.open || 7), 0.25, 1)) continue;
        let rr = Math.random() * tw, qq = trees[0]; for (const k of trees) { rr -= (k.w || 1); if (rr <= 0) { qq = k; break; } }
        const s = R(bd.s0, bd.s1) * (qq.s || 1), crown = (qq.f === 'conifer' ? 1.9 : (qq.f === 'broadleaf' ? 1.35 : 1.0)) * s;
        if (d < crown + 1.7) continue;                       // korona nie może wisieć nad ścieżką (zasłaniałaby postać)
        const tr = typeof qq.f === 'function' ? qq.f() : JungleNature[qq.f](qq.o);
        tr.scale.setScalar(s); tr.position.set(p.x, JT.groundAt(p.x, p.z) - 0.05, p.z); tr.rotation.y = R(0, 6.28); scene.add(tr);
        if (d < 14) potentialOccluders.push(tr);
        L.keep.push({ x: p.x, z: p.z, r: 0.6 * s });
        i++;
      }
    });
    // trawa, paprocie, kwiaty, grzybki, kamienie
    if (!t.noGround || N.grassOn) JungleNature.scatterGrass(scene, Q(N.grass || 16000, (N.grass || 16000) * 0.3), () => { const p = pick(); if (Math.random() < 0.5) { const q = L.line[Math.floor(Math.random() * L.line.length)], a = R(0, 6.28), r = R(1.2, 9); p.x = q.x + Math.cos(a) * r; p.z = q.z + Math.sin(a) * r; } if (distToPath(p.x, p.z) < 1.15 || (L.t.placeOK && !L.t.placeOK(p.x, p.z)) || kept(p.x, p.z, -0.5)) return null; return { x: p.x, y: JT.groundAt(p.x, p.z), z: p.z }; }, N.grassHSL);
    const nF = Q(N.ferns != null ? N.ferns : 70, 25); for (let i = 0; i < nF; i++) { const p = pick(); if (!placeOK(p.x, p.z, 1.8)) continue; const f = JungleNature.fern(R(0.7, 1.2)); f.position.set(p.x, JT.groundAt(p.x, p.z), p.z); f.rotation.y = R(0, 6); scene.add(f); }
    if (N.flowers !== 0) { const cols = N.flowerCols || [0xff6f91, 0xffd166, 0xffffff, 0xc77dff, 0x7fc8ff]; for (let i = 0; i < Q(26, 10); i++) { const p = pick(); if (!placeOK(p.x, p.z, 1.6)) continue; P.flowerBed(Q(40, 18), p.x, p.z, R(0.8, 2.2), cols); } }
    const nM = Q(N.mush != null ? N.mush : 30, 12); for (let i = 0; i < nM; i++) { const p = pick(); if (!placeOK(p.x, p.z, 1.6)) continue; const mm = P.mushroom(R(0.6, 1.4), N.mushCol, N.glowMush && Math.random() < 0.6); mm.position.set(p.x, JT.groundAt(p.x, p.z), p.z); scene.add(mm); }
    for (let i = 0; i < Q(36, 14); i++) { const p = pick(); if (!placeOK(p.x, p.z, 2)) continue; const r = P.rock(R(0.25, 0.9), N.rockCol); r.position.set(p.x, JT.groundAt(p.x, p.z) - 0.1, p.z); r.rotation.y = R(0, 6); scene.add(r); }
  }
  function buildPanorama(m) {
    const cols = m.pano || ['#b8c9e8', '#93add0', '#7d9a9e'];
    const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 512; const x = cv.getContext('2d'), W = 2048;
    cols.forEach((col, li) => { const base = 250 + li * 55, amp = 85 - li * 18, ph = li * 1.9 + 0.3;
      const yAt = px => { const a = px / W * Math.PI * 2; return base - amp * (0.55 + 0.25 * Math.sin(3 * a + ph) + 0.18 * Math.sin(7 * a + ph * 2) + 0.12 * Math.abs(Math.sin(17 * a + ph * 3)) + 0.06 * Math.sin(41 * a)); };
      x.fillStyle = col; x.beginPath(); x.moveTo(0, 512); for (let px = 0; px <= W; px += 4) x.lineTo(px, yAt(px)); x.lineTo(W, 512); x.closePath(); x.fill();
      if (li === 0 && m.snowPeaks !== false && !m.night) { x.fillStyle = 'rgba(255,255,255,0.85)'; for (let px = 0; px <= W; px += 4) { const y = yAt(px); if (y < base - amp * 0.95) x.fillRect(px, y, 4, (base - amp * 0.95 - y) * 0.8 + 2); } }
      if (m.castleSil && li === 1) { x.fillStyle = col; const cx0 = W * 0.62, by = yAt(cx0) + 10; [[0, 70, 22], [40, 110, 26], [90, 80, 20], [130, 60, 34]].forEach(q => { x.fillRect(cx0 + q[0], by - q[1], q[2], q[1]); x.beginPath(); x.moveTo(cx0 + q[0] - 4, by - q[1]); x.lineTo(cx0 + q[0] + q[2] / 2, by - q[1] - 34); x.lineTo(cx0 + q[0] + q[2] + 4, by - q[1]); x.fill(); }); }
    });
    const tex = new THREE.CanvasTexture(cv); tex.wrapS = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace;
    const R0 = JT.far() * 0.6, mesh = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, R0 * 0.5, 96, 1, true), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.BackSide, fog: false, depthWrite: false }));
    mesh.position.y = R0 * 0.08; mesh.renderOrder = -10; mesh.onBeforeRender = (r, sc, cam) => { mesh.position.x = cam.position.x; mesh.position.z = cam.position.z; }; scene.add(mesh);
  }
  /* świetliki / pyłki w świetle / iskry magii + opady (śnieg, płatki, liście) + mgiełka przy ziemi */
  function buildParticles(m) {
    const U = L.U = { t: { value: 0 }, cam: { value: new THREE.Vector3() } };
    if (m.motes) { const n = Q(m.motes.n || 500, (m.motes.n || 500) * 0.4), pos = new Float32Array(n * 3), ph = new Float32Array(n);
      for (let i = 0; i < n; i++) { const q = L.line[Math.floor(Math.random() * L.line.length)]; pos.set([q.x + R(-14, 14), R(0.3, m.motes.h || 3.5), q.z + R(-14, 14)], i * 3); ph[i] = R(0, 100); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
      const mm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.t, col: { value: new THREE.Color(m.motes.col || 0xfff0a0) }, sz: { value: (m.motes.size || 1) * 60 } },
        vertexShader: 'attribute float ph; uniform float uT, sz; varying float vA; void main(){ vec3 p = position + vec3(sin(uT*0.4+ph)*0.9, sin(uT*0.7+ph*1.7)*0.5, cos(uT*0.35+ph)*0.9); vec4 mv = modelViewMatrix * vec4(p,1.0); gl_Position = projectionMatrix * mv; vA = 0.35 + 0.65 * pow(0.5+0.5*sin(uT*2.1+ph*3.0), 3.0); gl_PointSize = sz * vA / -mv.z; }',
        fragmentShader: 'uniform vec3 col; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(col * (1.0 + a), a * vA); }' });
      const pts = new THREE.Points(g, mm); pts.frustumCulled = false; scene.add(pts); }
    if (m.fall) { const n = Q(m.fall.n || 1500, (m.fall.n || 1500) * 0.4), pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([R(-25, 25), R(0, 18), R(-25, 25)], i * 3);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: U.t, uC: U.cam, col: { value: new THREE.Color(m.fall.col || 0xffffff) }, sp: { value: m.fall.speed || 1 }, sz: { value: (m.fall.size || 1) * 70 } },
        vertexShader: 'uniform float uT, sp, sz; uniform vec3 uC; varying float vR; void main(){ vec3 p = position; p.y = mod(p.y - uT * sp * (0.6 + fract(position.x*7.1)*0.6), 18.0); p.x += sin(uT*0.8 + position.z) * 0.8; p.xz = uC.xz + mod(p.xz - uC.xz + 25.0, 50.0) - 25.0; vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = sz / -mv.z; vR = fract(position.z * 3.7); }',
        fragmentShader: 'uniform vec3 col; varying float vR; void main(){ vec2 q = gl_PointCoord - 0.5; float a = smoothstep(0.5, 0.15, length(q * vec2(1.0, 1.0 + vR))); gl_FragColor = vec4(col, a * 0.9); }' });
      const pts = new THREE.Points(g, mm); pts.frustumCulled = false; pts.visible = !m.fall.hidden; scene.add(pts); L.fallPts = pts; }
    if (m.mist) { const tex = TEX.soft(); for (let i = 0; i < Q(26, 10); i++) { const q = L.line[Math.floor(Math.random() * L.line.length)], s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: m.mistCol || 0xffffff, transparent: true, depthWrite: false, opacity: m.mist }));
      let x = q.x + R(-16, 16), z = q.z + R(-16, 16); for (let k = 0; k < 6 && distToPath(x, z) < 4; k++) { x = q.x + R(-16, 16); z = q.z + R(-16, 16); } s.position.set(x, JT.groundAt(x, z) + R(0.4, 1.4), z); s.scale.set(R(8, 14), R(2, 3.2), 1); scene.add(s); const ph = R(0, 6); L.anim.push(t => { s.position.x = x + Math.sin(t * 0.05 + ph) * 3; }); } }
  }

  /* kontekst dla opisów baśni */
  function makeCtx() {
    const ctx = {
      st: i => L.st[i < 0 ? L.st.length + i : i],
      dir: i => dirAt(i < 0 ? L.st.length + i : i),
      side(i, s, dist, along) { const p = ctx.st(i), d = ctx.dir(i); return { x: p.x - d.z * s * dist + d.x * (along || 0), z: p.z + d.x * s * dist + d.z * (along || 0) }; },
      ahead(dist, s, sd) { const p = ctx.st(-1), d = ctx.dir(-1); return { x: p.x + d.x * dist - d.z * (s || 0) * (sd || 0), z: p.z + d.z * dist + d.x * (s || 0) * (sd || 0) }; },
      keep(p, r) { L.keep.push({ x: p.x, z: p.z, r }); },
      pond(p, r) { L.ponds.push({ x: p.x, z: p.z, r }); L.keep.push({ x: p.x, z: p.z, r: r + 0.8 }); },
      hill(p, r, h) { L.hills.push({ x: p.x, z: p.z, r, h }); },
      /* stawia obiekt na terenie; face=true — przodem (+Z) do najbliższego miejsca ścieżki; keep — promień wolny od drzew */
      put(obj, p, face, keep, rotY) {
        obj.position.set(p.x, JT.groundAt(p.x, p.z), p.z);
        if (face) { const q = L.line[nearestOnLine(p.x, p.z)]; obj.rotation.y = Math.atan2(q.x - p.x, q.z - p.z) + (typeof face === 'number' ? face : 0); }
        if (rotY != null) obj.rotation.y = rotY;
        if (keep) L.keep.push({ x: p.x, z: p.z, r: keep });
        scene.add(obj); return obj;
      },
      faceTo(obj, p) { obj.rotation.y = Math.atan2(p.x - obj.position.x, p.z - obj.position.z); },
      /* cel baśni (kadr na końcu cutscenki i miejsce, do którego postać podchodzi po wygranej) */
      goal(obj, front) {
        const f = front || 2.4, ry = obj.rotation.y, door = { x: obj.position.x + Math.sin(ry) * f, z: obj.position.z + Math.cos(ry) * f };
        const cam = { x: door.x + Math.sin(ry) * 6.5 + Math.cos(ry) * 1.5, z: door.z + Math.cos(ry) * 6.5 - Math.sin(ry) * 1.5 };
        L.goal = { door, cam: new THREE.Vector3(cam.x, JT.groundAt(cam.x, cam.z) + 2.6, cam.z), look: new THREE.Vector3(obj.position.x, obj.position.y + 1.6, obj.position.z) };
      },
      line: () => L.line, anim: f => L.anim.push(f), tap: JT.tap, detour: JT.detour, secret: JT.secret, say: JT.say, tone: JT.tone, NOTE, P, B: JT.B, TEX, R, L: () => L,
      hasGround: () => !L.t.noGround,
    };
    return ctx;
  }
  JT.door = () => L.goal ? L.goal.door : { x: L.st[L.st.length - 1].x, z: L.st[L.st.length - 1].z - 1 };
  JT.arrivalShot = () => L.goal ? { camPos: L.goal.cam.clone(), lookAt: L.goal.look.clone() } : { camPos: new THREE.Vector3(L.st[L.st.length - 1].x, 4, L.st[L.st.length - 1].z + 6), lookAt: new THREE.Vector3(L.st[L.st.length - 1].x, 1, L.st[L.st.length - 1].z) };

  let lastT = 0;
  JT.update = function (now) {
    if (!L) return; const t = now / 1000; lastT = t;
    if (L.U) { L.U.t.value = t; if (camera) L.U.cam.value.copy(camera.position); }
    L.sparks.forEach(s => { const k = 0.5 + 0.5 * Math.sin(t * 3 + s.ph); s.s.scale.setScalar(0.35 + 0.35 * k); s.s.material.opacity = 0.45 + 0.55 * k; s.s.material.rotation = t * 0.6; });
    for (let i = 0; i < L.anim.length; i++) L.anim[i](t);
  };
  JT.onStart = function () { JT.say(L.t.intro, 7500); hud(); };

  /* ══ wygrana, menu baśni ══ */
  JT.showWin = function (score) {
    const t = L.t, i = TALES.indexOf(t);
    SV.done[t.id] = true; save();
    const total = waypoints.filter((w, k) => k > 0 && !w.noPuzzle).length;
    document.getElementById('winTitle').textContent = t.win;
    document.getElementById('winText').textContent = 'Zebraliście ' + score + ' / ' + total + ' nutek.' + (L.total ? ' Sekrety: ' + L.found + ' / ' + L.total + '.' : '') + (t.moral ? ' ' + t.moral : '');
    const box = document.querySelector('#winOverlay > div[style*="flex"]');
    box.querySelectorAll('.win-btn').forEach(b => b.style.display = 'none');
    let wb = document.getElementById('jtWinBtns'); if (wb) wb.remove();
    wb = document.createElement('div'); wb.className = 'jt-winbtns'; wb.id = 'jtWinBtns';
    if (i + 1 < TALES.length) { const b = document.createElement('button'); b.className = 'win-btn'; b.textContent = 'Następna baśń: ' + TALES[i + 1].emoji + ' ' + TALES[i + 1].title + ' →'; b.onclick = () => JT.go(i + 1); wb.appendChild(b); }
    const again = document.createElement('button'); again.className = 'win-btn'; again.textContent = 'Jeszcze raz (szukaj sekretów)'; again.onclick = () => JT.go(i); wb.appendChild(again);
    const map = document.createElement('button'); map.className = 'win-btn'; map.textContent = '📖 Wszystkie baśnie'; map.onclick = () => restartGame(); wb.appendChild(map);
    box.parentNode.insertBefore(wb, box.nextSibling);
    document.getElementById('winOverlay').classList.add('show');
    renderMenu();
  };
  JT.go = function (i) {
    const wb = document.getElementById('jtWinBtns'); if (wb) wb.remove();
    SV.sel = i; save(); prepare(TALES[i]); goToLevel(50, TALES[i]);
  };
  JT.startSelected = function () {
    let i = SV.sel || 0; if (!unlocked(i)) i = 0;
    try { if (new URLSearchParams(location.search).get('ambient') === '1') i = Math.floor(Math.random() * TALES.length); } catch (e) {}
    prepare(TALES[i]); TALE = TALES[i]; currentLevel = 50; initScene();
  };
  function renderMenu() {
    ensureUI();
    const cs = document.getElementById('charSelect'); if (!cs || !TALES.length) return;
    let box = document.getElementById('taleMenu');
    if (!box) { box = document.createElement('div'); box.id = 'taleMenu'; box.className = 'tale-menu'; cs.insertBefore(box, cs.querySelector('.char-cards'));
      const h = cs.querySelector('h2'), p = cs.querySelector('p'); if (h) h.textContent = 'Wybierz baśń i towarzysza!'; if (p) p.textContent = 'Wędrujcie przez krainę baśni braci Grimm, rozwiązujcie muzyczne zagadki, dotykajcie przedmiotów i szukajcie sekretów.'; }
    if (!unlocked(SV.sel || 0)) SV.sel = 0;
    box.innerHTML = '<div class="tale-menu-title">📖 Baśnie braci Grimm</div><div class="tale-grid">' + TALES.map((t, i) => {
      const u = unlocked(i), sec = SV.secrets[t.id] || 0;
      return '<div class="tale-card' + (i === SV.sel ? ' sel' : '') + (u ? '' : ' locked') + '" data-i="' + i + '"><span class="nr">' + (i + 1) + '</span><span class="ok">' + (SV.done[t.id] ? '✅' : (u ? '' : '🔒')) + '</span><span class="em">' + t.emoji + '</span>' + t.title + (sec ? '<br><small>✨ ' + sec + '/' + (t.secrets || 0) + '</small>' : '') + '</div>';
    }).join('') + '</div>';
    box.querySelectorAll('.tale-card').forEach(c => c.onclick = () => { const i = +c.dataset.i; if (!unlocked(i)) return; SV.sel = i; save(); renderMenu(); });
    // kod "akord": spis wszystkich baśni (bez kolejności) + klasyczna dżungla
    const lm = document.querySelector('#levelMenu .level-menu-grid');
    if (lm && !lm.dataset.jt) { lm.dataset.jt = 1; lm.querySelectorAll('button').forEach(b => b.textContent = b.textContent.replace('Poziom', 'Dżungla'));
      TALES.forEach((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t.emoji + ' ' + t.title; b.onclick = () => { unlockAll = true; if (!chosenChar) chosenChar = 'cat'; document.getElementById('charSelect').style.display = 'none'; document.getElementById('sceneWrap').style.display = 'block'; stopMenuCritters(); JT.go(i); }; lm.appendChild(b); }); }
  }
  JT.renderMenu = renderMenu;
  function boot() { if (!TALES.length) return setTimeout(boot, 100); if (document.readyState === 'loading') return document.addEventListener('DOMContentLoaded', boot); renderMenu(); }
  setTimeout(boot, 0);
})();
