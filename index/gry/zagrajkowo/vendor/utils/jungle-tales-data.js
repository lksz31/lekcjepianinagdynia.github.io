/* ══ Dżungla Muzyczna 3D — 12 baśni braci Grimm (opisy poziomów) ══
   Każda baśń: ścieżka (przystanki z zagadkami), nastrój (niebo, światło, mgła, efekty), roślinność,
   budowle i przedmioty, rzeczy do dotknięcia oraz jeden sekret (przedmiot → zamknięte przejście → boczna ścieżka).
   Sekret jest dodatkowy — poziom kończy się normalnie po rozwiązaniu zagadek. */
(function () {
  'use strict';
  const J = window.JT; if (!J) return;
  const P = J.P, R = (a, b) => a + Math.random() * (b - a);
  const B = () => J.B;                         // narzędzia dostępne dopiero, gdy THREE jest wczytane
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

  /* ══ wspólne: sekret = przedmiot + zamknięte przejście + boczna ścieżka do skarbu ══ */
  function secretLayout(ctx, S, k, side, gd, sd, along) {
    S.k = k; S.gate = ctx.side(k, side, gd || 4.5, along || 0); S.spot = ctx.side(k, side, sd || 12, (along || 0) * 1.5);
    J.sideTrail([ctx.st(k), S.gate, S.spot]); ctx.keep(S.spot, 4); ctx.keep(S.gate, 1.6);
  }
  /* o: { lock: obiekt zamknięcia (domyślnie furtka), needs, locked, openText, open(), item:{obj, at, id, icon, name, text, y}, reward(ctx,S), secretText, wings } */
  function secretBuild(ctx, S, o) {
    const b = B();
    let lock = o.lock;
    if (!lock) { lock = P.gate(1.7, o.gateCol); }
    ctx.put(lock, S.gate, true);
    if (o.wings !== false) {                                   // płotek / żywopłot po obu stronach furtki
      const dx = S.spot.x - S.gate.x, dz = S.spot.z - S.gate.z, l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l;
      [-1, 1].forEach(s => {
        if (o.wings === 'hedge') { for (let i = 0; i < 5; i++) { const x = S.gate.x + nx * s * (1.4 + i * 0.75), z = S.gate.z + nz * s * (1.4 + i * 0.75); const h = hedgeBlob(0.75); h.position.set(x, J.groundAt(x, z) + 0.6, z); scene.add(h); } }
        else P.fence([{ x: S.gate.x + nx * s * 1.05, z: S.gate.z + nz * s * 1.05 }, { x: S.gate.x + nx * s * 4.2, z: S.gate.z + nz * s * 4.2 }], o.gateCol);
      });
    }
    const chest = P.chest(); ctx.put(chest, S.spot, true);
    const extra = o.reward ? o.reward(ctx, S, chest) : null;
    J.tap(lock, { kind: 'use', needs: o.item.id, y: o.lockY || 1.9, locked: o.locked, use: () => {
      (o.open || (lock.userData.open ? lock.userData.open : () => {}))();
      J.detour({ at: { x: S.gate.x + (S.spot.x - S.gate.x) * 0.12, z: S.gate.z + (S.spot.z - S.gate.z) * 0.12 }, pts: [{ x: S.spot.x + (S.gate.x - S.spot.x) * 0.15, z: S.spot.z + (S.gate.z - S.spot.z) * 0.15 }], text: o.openText,
        reward: done => { chest.userData.open(); if (extra) extra(); J.secret(o.secretText); done(); } });
    } });
    const it = o.item; ctx.put(it.obj, it.at, false);
    if (it.y) it.obj.position.y += it.y;
    const tp = J.tap(it.obj, { kind: 'pickup', id: it.id, icon: it.icon, name: it.name, text: it.text, y: 0.9 });
    if (it.hidden) { it.obj.visible = false; tp.done = true; if (tp.sp) tp.sp.visible = false; }
    return { lock, chest, item: tp, reveal() { it.obj.visible = true; tp.done = false; if (tp.sp) tp.sp.visible = true; } };
  }
  function hedgeBlob(s) {                                       // bujny krzew żywopłotu (zniekształcona kula)
    const g = new THREE.IcosahedronGeometry(s || 1, 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), k = 1 + 0.12 * Math.sin(v.x * 7 + v.y * 5) + 0.08 * Math.sin(v.z * 9); v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return new THREE.Mesh(g, B().mat(0x2f6b34, { roughness: 0.95, flatShading: true }));
  }
  const fun = (obj, f, y, sp) => J.tap(obj, { kind: 'fun', fun: f, y: y || 1.5, sparkle: !!sp });
  function hop(obj, h, ms) { const y0 = obj.position.y, t0 = performance.now(); J.L().anim.push(() => { const k = (performance.now() - t0) / (ms || 500); obj.position.y = k < 1 ? y0 + Math.sin(k * Math.PI) * (h || 0.5) : y0; }); }
  function spin(obj, turns, ms) { const r0 = obj.rotation.y, t0 = performance.now(); J.L().anim.push(() => { const k = Math.min(1, (performance.now() - t0) / (ms || 900)); obj.rotation.y = r0 + (1 - Math.pow(1 - k, 3)) * turns * Math.PI * 2; }); }
  function tube(pts, r, m) { return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 8), m); }
  function candyCane(h) { const g = new THREE.Group(), m = B().tmat(J.TEX.stripes('#ffffff', '#e8313f')); m.map.repeat.set(1, 6);
    g.add(tube([V3(0, 0, 0), V3(0, h * 0.8, 0), V3(0.05, h * 0.97, 0), V3(0.25, h, 0), V3(0.42, h * 0.9, 0)], 0.07, m)); return g; }
  function lollipop(h, a, b) { const g = new THREE.Group(); B().M(new THREE.CylinderGeometry(0.035, 0.035, h, 6), B().mat(0xfaf3e6), 0, h / 2, 0, g);
    const d = B().M(new THREE.CylinderGeometry(0.45, 0.45, 0.1, 28), B().tmat(J.TEX.swirl(a || '#ff6fa8', b || '#ffffff'), { roughness: 0.3 }), 0, h + 0.4, 0, g); d.rotation.x = Math.PI / 2; return g; }
  function gumdrop(c, s) { const m = B().M(new THREE.SphereGeometry(0.18 * (s || 1), 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), B().mat(c, { roughness: 0.25 })); return m; }
  function wolf() {
    const b = B(), g = new THREE.Group(), m = b.mat(0x6d6a72, { roughness: 0.9 }), lm = b.mat(0xb9b4ad);
    const body = b.M(new THREE.CapsuleGeometry(0.32, 0.9, 6, 12), m, 0, 0.75, 0, g); body.rotation.x = Math.PI / 2;
    const head = new THREE.Group(); head.position.set(0, 1.05, 0.72); g.add(head);
    b.M(new THREE.SphereGeometry(0.3, 14, 10), m, 0, 0, 0, head);
    const sn = b.M(new THREE.ConeGeometry(0.15, 0.42, 10), lm, 0, -0.06, 0.3, head); sn.rotation.x = Math.PI / 2;
    b.M(new THREE.SphereGeometry(0.05, 8, 6), b.mat(0x111111), 0, -0.04, 0.52, head);
    [-1, 1].forEach(s => { b.M(new THREE.ConeGeometry(0.09, 0.26, 6), m, s * 0.15, 0.27, -0.03, head); b.M(new THREE.SphereGeometry(0.045, 8, 6), b.emis(0xffd23a, 1.6), s * 0.12, 0.07, 0.24, head); });
    for (let i = 0; i < 4; i++) b.M(new THREE.CylinderGeometry(0.07, 0.06, 0.6, 6), m, (i % 2 ? 0.18 : -0.18), 0.3, i < 2 ? 0.38 : -0.38, g);
    const tail = tube([V3(0, 0.85, -0.6), V3(0, 0.7, -0.95), V3(0, 0.5, -1.15)], 0.09, m); g.add(tail);
    g.userData.head = head; return g;
  }
  function donkey(col) {
    const b = B(), g = new THREE.Group(), m = b.mat(col || 0x8d8a86, { roughness: 0.9 }), dm = b.mat(0x3e3a36);
    const body = b.M(new THREE.CapsuleGeometry(0.38, 0.9, 6, 12), m, 0, 0.95, 0, g); body.rotation.x = Math.PI / 2;
    const neck = b.M(new THREE.CylinderGeometry(0.15, 0.2, 0.6, 8), m, 0, 1.35, 0.55, g); neck.rotation.x = -0.6;
    const head = b.M(new THREE.BoxGeometry(0.28, 0.3, 0.6), m, 0, 1.6, 0.85, g); head.rotation.x = 0.4;
    b.M(new THREE.BoxGeometry(0.26, 0.2, 0.2), b.mat(0xd8d2c8), 0, 1.47, 1.1, g);
    [-1, 1].forEach(s => { const e = b.M(new THREE.ConeGeometry(0.07, 0.5, 6), m, s * 0.1, 1.95, 0.75, g); e.rotation.z = -s * 0.25; b.M(new THREE.SphereGeometry(0.035, 6, 5), b.mat(0x111111), s * 0.14, 1.68, 0.98, g); });
    b.M(new THREE.BoxGeometry(0.06, 0.5, 0.3), dm, 0, 1.6, 0.5, g).rotation.x = -0.6;
    for (let i = 0; i < 4; i++) b.M(new THREE.CylinderGeometry(0.08, 0.07, 0.7, 6), m, (i % 2 ? 0.2 : -0.2), 0.35, i < 2 ? 0.45 : -0.45, g);
    g.add(tube([V3(0, 1.0, -0.8), V3(0, 0.8, -0.95), V3(0, 0.55, -1.0)], 0.04, dm));
    return g;
  }
  function rooster() {
    const b = B(), g = P.bird(0xb5562a); g.scale.setScalar(1.7);
    b.M(new THREE.BoxGeometry(0.03, 0.09, 0.12), b.mat(0xe0242a), 0, 0.22, 0.2, g);
    for (let i = 0; i < 4; i++) { const f = b.M(new THREE.BoxGeometry(0.03, 0.3, 0.1), b.mat([0x1f5e3a, 0x2a2a6a, 0x1f5e3a, 0x6a2a2a][i]), (i - 1.5) * 0.04, 0.16, -0.27, g); f.rotation.x = -0.6 - i * 0.15; }
    return g;
  }
  function gingerHouse() {
    const b = B(), g = P.cottage({ w: 3.8, d: 3.0, h: 2.2, rh: 1.9, wallTex: J.TEX.ginger(), roofTex: J.TEX.candy(), door: '#5b2e14', win: 0xffd9a0, shutter: '#e65a8a' });
    g.traverse(o => { if (o.isMesh && o.material && o.material.map === J.TEX.ginger()) o.material = b.tmat(J.TEX.ginger()); });
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(c => { const cc = candyCane(2.3); cc.position.set(c[0] * 2.05, 0, c[1] * 1.65); cc.rotation.y = c[0] > 0 ? Math.PI : 0; g.add(cc); });
    for (let i = 0; i < 9; i++) { const d = gumdrop([0xff5577, 0x55cc77, 0xffcc33, 0x5599ff, 0xcc66ff][i % 5]); d.position.set(-1.9 + i * 0.48, 2.2 + 1.9 + 0.02, 0); g.add(d); }
    [[-2.1, 1.6], [2.1, 1.6]].forEach(q => { const l = lollipop(1.2, ['#ff6fa8', '#7ad3ff'][q[0] > 0 ? 1 : 0]); l.position.set(q[0] * 1.3, 0, q[1] + 0.6); g.add(l); });
    for (let i = 0; i < 18; i++) { const ic = b.M(new THREE.SphereGeometry(0.09, 8, 6), b.mat(0xffffff, { roughness: 0.4 }), -1.95 + i * 0.23, 2.17, 1.55, g); ic.scale.y = 1.6; }
    return g;
  }
  function chickenHut() {
    const b = B(), root = new THREE.Group(), hut = P.cottage({ w: 2.2, d: 2.0, h: 1.6, rh: 1.3, wall: '#6b5a48', roof: '#8a7a50', roofKind: 'thatch', door: '#3a2414', win: 0xc7ff8a, shutter: '#3a3024', smoke: true });
    hut.position.y = 1.7; root.add(hut);
    const lm = b.mat(0xd8a640, { roughness: 0.6 }), legs = [];
    [-0.55, 0.55].forEach((x, i) => { const hip = new THREE.Group(); hip.position.set(x, 1.75, 0); root.add(hip);
      b.M(new THREE.CapsuleGeometry(0.16, 0.6, 4, 8), b.mat(0x8b5a3a), 0, -0.3, 0, hip);
      const knee = new THREE.Group(); knee.position.y = -0.75; hip.add(knee);
      b.M(new THREE.CylinderGeometry(0.07, 0.06, 0.9, 6), lm, 0, -0.45, 0, knee);
      for (let t = -1; t <= 1; t++) { const toe = b.M(new THREE.ConeGeometry(0.05, 0.4, 5), lm, Math.sin(t * 0.5) * 0.18, -0.9, Math.cos(t * 0.5) * 0.18, knee); toe.rotation.x = Math.PI / 2 - 0.1; toe.rotation.z = -t * 0.5; }
      legs.push({ hip, knee, ph: i * Math.PI }); });
    root.userData.hut = hut; root.userData.legs = legs; return root;
  }
  function tower(h, r, roofCol) {
    const b = B(), g = new THREE.Group(), sm = b.tmat(J.TEX.stone('#b0a596')); sm.map = sm.map.clone(); sm.map.needsUpdate = true; sm.map.repeat.set(3, h / 2.5);
    b.M(new THREE.CylinderGeometry(r * 0.92, r, h, 24), sm, 0, h / 2, 0, g);
    b.M(new THREE.CylinderGeometry(r * 1.12, r * 0.95, 0.5, 24), b.tmat(J.TEX.stone('#a39686')), 0, h + 0.1, 0, g);
    b.M(new THREE.ConeGeometry(r * 1.25, r * 2.2, 24), b.tmat(J.TEX.tiles(roofCol || '#5a4a8a')), 0, h + 0.35 + r * 1.1, 0, g);
    b.M(new THREE.SphereGeometry(0.12, 8, 6), b.mat(0xe0c050, { metalness: 0.8, roughness: 0.3 }), 0, h + 0.4 + r * 2.2, 0, g);
    return g;
  }
  function castle(o) {
    o = Object.assign({ roof: '#d4699a', wall: '#f4ece0', w: 9, d: 6, h: 5 }, o || {});
    const b = B(), g = new THREE.Group(), wm = b.tmat(J.TEX.stone(o.wall)); wm.map = wm.map.clone(); wm.map.needsUpdate = true; wm.map.repeat.set(4, 2);
    b.M(new THREE.BoxGeometry(o.w, o.h, o.d), wm, 0, o.h / 2, 0, g);
    for (let i = 0; i < Math.round(o.w / 0.8); i++) b.M(new THREE.BoxGeometry(0.42, 0.5, 0.5), wm, -o.w / 2 + 0.3 + i * 0.8, o.h + 0.25, o.d / 2 - 0.25, g);
    const keep = new THREE.Group(); keep.position.set(0, o.h, -0.6); g.add(keep);
    b.M(new THREE.BoxGeometry(o.w * 0.45, o.h * 0.9, o.d * 0.55), wm, 0, o.h * 0.45, 0, keep);
    b.M(b.prism(o.w * 0.45, o.h * 0.5, o.d * 0.58), b.tmat(J.TEX.tiles(o.roof)), 0, o.h * 0.9, 0, keep);
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(c => { const t = tower(o.h * 1.6, 1.1, o.roof); t.position.set(c[0] * o.w / 2, 0, c[1] * o.d / 2); g.add(t); });
    const gate = b.M(new THREE.PlaneGeometry(1.8, 2.6), b.mat(0x120a06), 0, 1.3, o.d / 2 + 0.02, g);
    b.M(new THREE.CylinderGeometry(0.9, 0.9, 0.1, 16, 1, false, 0, Math.PI), b.mat(0x120a06), 0, 2.6, o.d / 2 + 0.02, g).rotation.set(Math.PI / 2, 0, Math.PI / 2);
    for (let i = 0; i < 6; i++) { const w = b.M(new THREE.PlaneGeometry(0.5, 0.9), b.emis(0xffd38a, 0.9), -o.w / 2 + 1.2 + i * (o.w - 2.4) / 5, o.h * 0.65, o.d / 2 + 0.02, g); if (i === 2 || i === 3) w.visible = false; }
    [-1, 1].forEach(s => { const pole = b.M(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 4), b.mat(0x555555), s * o.w / 2, o.h * 1.6 + 2.9, o.d / 2, g);
      const flag = b.M(new THREE.PlaneGeometry(0.8, 0.45, 8, 1), b.mat(o.flag || 0xe8414a, { side: THREE.DoubleSide }), s * o.w / 2 + 0.42, o.h * 1.6 + 3.35, o.d / 2, g); flag.userData.flag = true; });
    g.userData.depth = o.d;
    return g;
  }
  function palace(o) {
    o = Object.assign({ w: 14, h: 6, d: 5, wall: '#f2e6d4', roof: '#4a6aa8' }, o || {});
    const b = B(), g = new THREE.Group(), wm = b.mat(new THREE.Color(o.wall).getHex(), { roughness: 0.7 });
    b.M(new THREE.BoxGeometry(o.w, o.h, o.d), wm, 0, o.h / 2, 0, g);
    [0.15, o.h / 2, o.h - 0.1].forEach(y => b.M(new THREE.BoxGeometry(o.w + 0.3, 0.22, o.d + 0.3), b.mat(0xfbf6ee), 0, y, 0, g));   // gzymsy
    b.M(b.prism(o.w, 2.2, o.d + 0.3), b.tmat(J.TEX.tiles(o.roof)), 0, o.h, 0, g);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { if (r === 0 && (i === 4)) continue; b.M(new THREE.PlaneGeometry(0.7, 1.3), b.emis(o.win || 0xffd890, o.winI != null ? o.winI : 1.0), -o.w / 2 + 1 + i * (o.w - 2) / 8, 1.6 + r * 2.4, o.d / 2 + 0.02, g); }
    b.M(new THREE.PlaneGeometry(1.4, 2.4), b.mat(0x2a1a10), 0, 1.2, o.d / 2 + 0.02, g);
    for (let i = 0; i < 6; i++) { const x = -2.5 + i; b.M(new THREE.CylinderGeometry(0.18, 0.2, o.h * 0.75, 12), b.mat(0xfbf6ee), x, o.h * 0.375, o.d / 2 + 1.1, g); }
    b.M(new THREE.BoxGeometry(6.6, 0.4, 1.6), b.mat(0xfbf6ee), 0, o.h * 0.75 + 0.2, o.d / 2 + 1.0, g);
    b.M(b.prism(6.8, 1.0, 1.8), b.mat(0xfbf6ee), 0, o.h * 0.75 + 0.4, o.d / 2 + 1.0, g);
    for (let i = 0; i < 6; i++) b.M(new THREE.BoxGeometry(7 + (5 - i) * 0.8, 0.22, 0.6), b.mat(0xe9e2d6), 0, 0.11 + i * 0.22, o.d / 2 + 2.0 + (5 - i) * 0.6, g);   // schody
    [-1, 1].forEach(s => { const t = tower(o.h + 4, 1.4, o.roof); t.position.set(s * (o.w / 2 + 0.8), 0, 0); g.add(t); });
    g.userData.stairZ = o.d / 2 + 2.0;
    return g;
  }
  function topiary(kind) {
    const b = B(), g = new THREE.Group(); b.M(new THREE.CylinderGeometry(0.08, 0.1, 0.8, 6), b.mat(0x6b4a2c), 0, 0.4, 0, g);
    const h = hedgeBlob(1); h.material = b.mat(0x2e7a3a, { roughness: 0.95, flatShading: true });
    if (kind === 'cone') { h.scale.set(0.7, 1.6, 0.7); h.position.y = 1.9; } else { h.scale.setScalar(0.8); h.position.y = 1.5; }
    g.add(h); return g;
  }
  function fountain() {
    const b = B(), g = new THREE.Group(), sm = b.tmat(J.TEX.stone('#d6d0c4'));
    b.M(new THREE.CylinderGeometry(2.2, 2.3, 0.6, 32, 1, true), sm, 0, 0.3, 0, g).material.side = THREE.DoubleSide;
    b.M(new THREE.TorusGeometry(2.2, 0.14, 8, 40), sm, 0, 0.6, 0, g).rotation.x = Math.PI / 2;
    b.M(new THREE.CircleGeometry(2.15, 32), b.mat(0x4aa6cf, { roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.85 }), 0, 0.45, 0, g).rotation.x = -Math.PI / 2;
    b.M(new THREE.CylinderGeometry(0.2, 0.35, 1.6, 12), sm, 0, 0.8, 0, g);
    b.M(new THREE.CylinderGeometry(0.9, 0.5, 0.25, 20), sm, 0, 1.6, 0, g);
    const drops = []; for (let i = 0; i < 40; i++) { const d = new THREE.Sprite(new THREE.SpriteMaterial({ map: J.TEX.glow('rgba(200,235,255,0.9)'), transparent: true, depthWrite: false })); d.scale.setScalar(0.18); g.add(d); drops.push({ d, ph: Math.random(), a: Math.random() * 6.28 }); }
    J.L().anim.push(t => drops.forEach(q => { const k = (t * 0.6 + q.ph) % 1; q.d.position.set(Math.cos(q.a) * k * 0.9, 1.8 + k * 1.6 - k * k * 2.6, Math.sin(q.a) * k * 0.9); }));
    return g;
  }
  function cage(col) {
    const b = B(), g = new THREE.Group(), m = b.mat(0xc9a74a, { metalness: 0.8, roughness: 0.35 });
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; b.M(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 4), m, Math.cos(a) * 0.25, 0.3, Math.sin(a) * 0.25, g); }
    b.M(new THREE.TorusGeometry(0.25, 0.02, 6, 20), m, 0, 0.02, 0, g).rotation.x = Math.PI / 2;
    b.M(new THREE.SphereGeometry(0.26, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0.58, 0, g).material = b.mat(0xc9a74a, { metalness: 0.8, roughness: 0.35, wireframe: true });
    const bird = P.bird(col || 0xffe066); bird.scale.setScalar(0.8); bird.position.y = 0.25; g.add(bird); g.userData.bird = bird;
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: J.TEX.glow('rgba(255,240,170,0.7)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); gl.scale.setScalar(1.2); gl.position.y = 0.3; g.add(gl);
    return g;
  }
  function windmill() {
    const b = B(), g = new THREE.Group();
    b.M(new THREE.CylinderGeometry(1.0, 1.6, 5, 10), b.tmat(J.TEX.plaster('#efe3c8')), 0, 2.5, 0, g);
    b.M(new THREE.ConeGeometry(1.3, 1.4, 10), b.tmat(J.TEX.thatch('#9a7a48')), 0, 5.6, 0, g);
    const hub = new THREE.Group(); hub.position.set(0, 4.8, 1.25); g.add(hub);
    for (let i = 0; i < 4; i++) { const a = new THREE.Group(); a.rotation.z = i * Math.PI / 2; hub.add(a); b.M(new THREE.BoxGeometry(0.12, 3.2, 0.06), b.tmat(J.TEX.wood('#7a5534')), 0, 1.7, 0, a); b.M(new THREE.BoxGeometry(0.7, 2.6, 0.03), b.mat(0xf3ead8, { side: THREE.DoubleSide }), 0.4, 1.9, 0.02, a); }
    J.L().anim.push(t => { hub.rotation.z = t * 0.6; });
    return g;
  }
  function waterMill() {
    const b = B(), g = P.cottage({ w: 3.4, d: 3.0, h: 2.6, rh: 1.6, wall: '#efe5d0', roof: '#7a4a36' });
    const wheel = new THREE.Group(); wheel.position.set(2.05, 1.4, 0); g.add(wheel);
    const wm = b.tmat(J.TEX.wood('#6e4c2e'));
    [-0.35, 0.35].forEach(x => { const r = b.M(new THREE.TorusGeometry(1.3, 0.07, 6, 28), wm, x, 0, 0, wheel); r.rotation.y = Math.PI / 2; });
    for (let i = 0; i < 12; i++) { const p = new THREE.Group(); p.rotation.x = i / 12 * Math.PI * 2; wheel.add(p); b.M(new THREE.BoxGeometry(0.8, 0.06, 0.45), wm, 0, 1.3, 0, p); b.M(new THREE.BoxGeometry(0.06, 1.3, 0.06), wm, 0, 0.65, 0, p); }
    J.L().anim.push(t => { wheel.rotation.x = -t * 0.8; });
    return g;
  }
  function featherBedWindow(g, x, y, z) {                         // pierzyna wywieszona w oknie (Pani Zima nią trzepie → śnieg)
    const b = B(), bed = b.M(new THREE.BoxGeometry(1.3, 0.16, 0.9, 6, 1, 4), b.mat(0xf4f6ff, { roughness: 0.95 }), x, y, z, g);
    const p = bed.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * (1 + 0.6 * Math.cos(p.getX(i) * 2)));
    bed.geometry.computeVertexNormals(); return bed;
  }
  function oven() {
    const b = B(), g = new THREE.Group(), sm = b.tmat(J.TEX.stone('#c46a4a'));
    const d = b.M(new THREE.SphereGeometry(1.2, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), sm, 0, 0.5, 0, g); d.scale.y = 1.1;
    b.M(new THREE.CylinderGeometry(1.25, 1.3, 0.5, 20), b.tmat(J.TEX.stone('#9a8f86')), 0, 0.25, 0, g);
    b.M(new THREE.CircleGeometry(0.45, 16, 0, Math.PI), b.emis(0xff7a2a, 1.5), 0, 0.55, 1.19, g);
    b.M(new THREE.CylinderGeometry(0.15, 0.18, 0.8, 8), sm, 0, 1.9, -0.4, g);
    const breads = new THREE.Group(); g.add(breads); breads.visible = false;
    for (let i = 0; i < 5; i++) { const br = b.M(new THREE.CapsuleGeometry(0.13, 0.3, 4, 8), b.mat(0xc98a3a, { roughness: 0.7 }), -0.6 + i * 0.3, 0.6, 1.5, breads); br.rotation.z = Math.PI / 2; }
    g.userData.breads = breads; return g;
  }
  function standingStones(n, r) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, s = P.rock(1); s.scale.set(0.5, R(1.6, 2.4), 0.4); s.position.set(Math.cos(a) * r, 0.8, Math.sin(a) * r); s.rotation.y = -a; g.add(s); } return g; }
  function bigStar(col) { const b = B(), s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.45 : 1.1; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }), b.emis(col || 0xffd75a, 2.0)); return m; }
  function glowSprite(col, s) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: J.TEX.glow(col), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(s || 2); return sp; }
  function startSign(ctx, title) { const s = P.signpost(title); ctx.put(s, ctx.side(0, 1, 2.6, 1.5), true); }

  /* ══════════════════ 1. JAŚ I MAŁGOSIA ══════════════════ */
  (function () { const S = {};
    J.register({ n: 1, id: 'jas-malgosia', title: 'Jaś i Małgosia', emoji: '🍭', pl: 1, secrets: 1,
      intro: 'Jaś i Małgosia zgubili się w głębokim lesie. Idźcie za białymi kamyczkami… a może za zapachem pierników?',
      win: 'Znaleźliście chatkę z piernika!', moral: 'Spryt i odwaga pomagają wrócić do domu.',
      path: [[0, 0], [2.5, -8], [-1.5, -16], [-6, -23], [-4, -32], [1.5, -39], [6, -47], [3, -56], [-1, -63]],
      mood: { zenith: 0x5878b0, horizon: 0xf3cf9e, sun: [0xffd49a, 1.35], sunPos: [-40, 22, -80], hemi: 0.7, skyLight: 0xffe8c8, groundLight: 0x3a4a22, fog: [26, 140], fogColor: 0xe8c9a0,
        ground: 0xb9d79a, ground2: 0x9cc480, trail: 'rgba(168,128,86,0.95)', pano: ['#c9b8c8', '#9aa6b8', '#6f8a7a'], motes: { n: 600, col: 0xffe2a0, h: 4 }, mist: 0.22, mistCol: 0xffe8c8,
        fx: { grade: [1.05, 0.99, 0.9], myst: 0.35, rays: 1.0 } },
      nature: { count: 210, gap: 3.0, open: 6, trees: [{ f: 'broadleaf', o: { leaf: [0.26, 0.6, 0.36] }, w: 2 }, { f: 'conifer', o: { light: 0.34 }, w: 2 }, { f: 'broadleaf', o: { leaf: [0.2, 0.7, 0.42], h: 1.2 }, w: 1 }], mush: 45, grassHSL: [0.25, 0.5, 0.34] },
      layout(ctx) { secretLayout(ctx, S, 6, 1, 4.5, 12); ctx.keep(ctx.ahead(6), 6); ctx.keep(ctx.side(3, -1, 3.5), 1.2); },
      build(ctx) {
        const b = J.B; startSign(ctx, 'Jaś i Małgosia');
        // drewutnia taty przy starcie
        const wp = new THREE.Group(); for (let i = 0; i < 12; i++) { const l = b.M(new THREE.CylinderGeometry(0.14, 0.14, 1.2, 8), b.tmat(J.TEX.wood('#8a6a45')), (i % 4) * 0.3 - 0.45, 0.15 + Math.floor(i / 4) * 0.27, 0, wp); l.rotation.z = Math.PI / 2; l.rotation.y = Math.PI / 2; } ctx.put(wp, ctx.side(0, -1, 3), true, 1.5);
        // okruszki chleba i ptaszki, które je wydziobują (pierwsza połowa ścieżki)
        const crumbs = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.05, 0), b.mat(0xe8c890), 160), m4 = new THREE.Matrix4(); const line = ctx.line();
        for (let i = 0; i < 160; i++) { const q = line[Math.floor(i / 160 * line.length * 0.45)]; const x = q.x + R(-0.5, 0.5), z = q.z + R(-0.5, 0.5); m4.makeTranslation(x, J.groundAt(x, z) + 0.05, z); crumbs.setMatrixAt(i, m4); } scene.add(crumbs);
        [1, 2, 3].forEach(k => { const p = ctx.side(k, k % 2 ? 1 : -1, 0.7); const bd = P.bird(0x8a5a3a); bd.scale.setScalar(0.9); ctx.put(bd, p, false); bd.position.y += 0.15; const y0 = bd.position.y;
          ctx.anim(t => { if (!bd.userData.fly) bd.rotation.x = Math.max(0, Math.sin(t * 6 + k)) * 0.5; });
          fun(bd, () => { if (bd.userData.fly) return; bd.userData.fly = 1; ctx.tone([J.NOTE.G2, J.NOTE.E2, J.NOTE.G2], 'sine', 0.15, 0.08); const t0 = performance.now(); ctx.anim(t => { const k2 = (performance.now() - t0) / 2500; if (k2 > 1) { bd.userData.fly = 0; bd.position.y = y0; return; } bd.position.y = y0 + Math.sin(k2 * Math.PI) * 4; bd.userData.flap(t); }); }, 0.6); });
        // świecące białe kamyczki (druga połowa)
        const peb = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.09, 0), b.emis(0xf4f8ff, 0.6), 90);
        for (let i = 0; i < 90; i++) { const q = line[Math.floor(line.length * (0.45 + i / 90 * 0.5))]; const x = q.x + R(-0.6, 0.6), z = q.z + R(-0.6, 0.6); m4.makeTranslation(x, J.groundAt(x, z) + 0.06, z); peb.setMatrixAt(i, m4); } scene.add(peb);
        // coraz więcej słodyczy przy chatce
        for (let i = 0; i < 26; i++) { const k = 5 + Math.random() * 3, s = Math.random() < 0.5 ? -1 : 1, p = ctx.side(Math.min(8, Math.floor(k)), s, R(2.3, 5), R(-3, 3)); const o = Math.random() < 0.5 ? lollipop(R(0.7, 1.6), ['#ff6fa8', '#7ad3ff', '#ffd34d', '#9cf29c'][i % 4]) : candyCane(R(0.8, 1.5));
          ctx.put(o, p, false); o.rotation.y = R(0, 6); const note = [J.NOTE.C2, J.NOTE.D2, J.NOTE.E2, J.NOTE.G2, 1046.5][i % 5]; fun(o, () => { ctx.tone([note], 'sine', 0.6); hop(o, 0.25, 350); }, 1.2); }
        // chatka z piernika — cel
        const house = gingerHouse(); ctx.put(house, ctx.ahead(6.5), true); ctx.goal(house, house.userData.doorZ + 0.8);
        fun(house.userData.body, () => { ctx.say('„Chrup, chrup, chrupeczki, kto mi zjada domeczki?” — „To wiatr, to wiatr, niebieski kwiat!”', 4200); ctx.tone([J.NOTE.E2, J.NOTE.D2, J.NOTE.C2, J.NOTE.D2, J.NOTE.E2, J.NOTE.E2], 'triangle', 0.3, 0.16); });
        // sekret: złoty klucz w dziupli starego pnia → furtka z laski cukrowej → ogród słodkości
        const stump = new THREE.Group(); b.M(new THREE.CylinderGeometry(0.5, 0.65, 0.8, 12), b.tmat(J.TEX.wood('#6b4a2c')), 0, 0.4, 0, stump); b.M(new THREE.CircleGeometry(0.5, 12), b.mat(0xc8a070), 0, 0.81, 0, stump).rotation.x = -Math.PI / 2; ctx.put(stump, ctx.side(3, -1, 3.5), false);
        const gate = P.gate(1.7, '#f4c6d8'); [-1, 1].forEach(s => { const cc = candyCane(1.9); cc.position.set(s * 1.05, 0, 0); gate.add(cc); });
        secretBuild(ctx, S, { lock: gate, gateCol: '#f4c6d8', item: { obj: P.key(), at: ctx.side(3, -1, 3.5), y: 0.75, id: 'klucz', icon: '🗝️', name: 'Złoty kluczyk', text: 'W dziupli starego pnia leżał złoty kluczyk! Gdzie są drzwi, które otwiera?' },
          locked: 'Furtka z cukrowych lasek jest zamknięta na kłódkę. Potrzebny kluczyk…', openText: 'Furtka do ogrodu słodkości stoi otworem! Dotknij zielonego kółka, żeby tam zajrzeć.',
          secretText: 'Ogród słodkości czarownicy — czekoladowy staw i lizakowe drzewa!',
          reward: (ctx2, S2, chest) => { const pond = b.M(new THREE.CircleGeometry(1.8, 28), b.mat(0x5a2e16, { roughness: 0.25, metalness: 0.1 }), S.spot.x + 2.5, J.groundAt(S.spot.x, S.spot.z) + 0.04, S.spot.z, scene); pond.rotation.x = -Math.PI / 2;
            for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28, l = lollipop(R(1.6, 2.6), ['#ff6fa8', '#7ad3ff', '#ffd34d', '#c9a0ff'][i % 4]); ctx.put(l, { x: S.spot.x + Math.cos(a) * 3.4, z: S.spot.z + Math.sin(a) * 3.4 }, false); }
            return null; } });
      } });
  })();

  /* ══════════════════ 2. CZERWONY KAPTUREK ══════════════════ */
  (function () { const S = {};
    J.register({ n: 2, id: 'kapturek', title: 'Czerwony Kapturek', emoji: '🧺', pl: 1, secrets: 1,
      intro: 'Kapturek niesie babci koszyczek z ciastem i winem. Trzymajcie się ścieżki — w lesie czai się wilk!',
      win: 'Dotarliście do chatki babci!', moral: 'Nie zbaczaj ze ścieżki i nie ufaj wilkom.',
      path: [[0, 0], [-3, -8], [-1, -17], [4, -24], [8, -32], [5, -41], [-1, -47], [-4, -56], [0, -64]],
      mood: { zenith: 0x3f8fe0, horizon: 0xd2eeff, sun: [0xfff6e0, 1.3], sunPos: [-30, 50, -40], hemi: 0.85, fog: [40, 170], ground: 0xd2f0b0, ground2: 0xb2de8a, trail: 'rgba(190,150,104,0.95)', pano: ['#c8d8f0', '#a2bfe0', '#86b0a0'],
        motes: { n: 300, col: 0xffffff, h: 3, size: 0.7 }, fx: { grade: [1.0, 1.02, 1.0], myst: 0, rays: 0.6 } },
      nature: { count: 160, open: 9, trees: [{ f: 'broadleaf', o: { leaf: [0.24, 0.75, 0.48] }, w: 3 }, { f: 'broadleaf', o: { leaf: [0.21, 0.7, 0.56], bark: 0xf2efe6, h: 1.15 }, w: 2 }, { f: 'conifer', w: 1 }], mush: 18, flowerCols: [0xff3d5a, 0xffffff, 0xffd166, 0x9b7bff, 0xff8fc8] },
      layout(ctx) { secretLayout(ctx, S, 6, -1, 4.5, 12); ctx.keep(ctx.ahead(6), 7); ctx.keep(ctx.side(4, 1, 6), 3.5); },
      build(ctx) {
        const b = J.B; startSign(ctx, 'Do babci →');
        const kap = P.figure({ body: 0xd8262e, scarf: 0xd8262e, s: 0.9 }); ctx.put(kap, ctx.side(1, 1, 1.6), true);
        const basket = b.M(new THREE.CylinderGeometry(0.16, 0.12, 0.16, 10), b.tmat(J.TEX.wood('#b08850')), 0.36, 0.45, 0.1, kap);
        fun(kap, () => { ctx.say('Kapturek: „Idę do babci z ciastem i winem. Babcia mieszka za lasem, pod trzema dębami!”', 4200); ctx.tone([J.NOTE.C2, J.NOTE.E2, J.NOTE.G2, J.NOTE.E2], 'triangle', 0.25, 0.14); hop(kap, 0.2, 300); });
        // wilk zerka zza drzew
        [3, 5, 7].forEach((k, i) => { const w = wolf(); const p = ctx.side(k, i % 2 ? 1 : -1, R(5, 6.5)); ctx.put(w, p, true, 1.2); const hid = { v: 0 }, y0 = w.position.y;
          const tr = JungleNature.broadleaf({ leaf: [0.24, 0.7, 0.45] }); tr.scale.setScalar(1.3); const dx = Math.sin(w.rotation.y), dz = Math.cos(w.rotation.y); tr.position.set(p.x - dx * 1.2 + dz * 0.8, J.groundAt(p.x, p.z), p.z - dz * 1.2 - dx * 0.8); scene.add(tr);
          ctx.anim(t => { w.userData.head.rotation.y = Math.sin(t * 0.7 + i) * 0.4; w.position.y = y0 - hid.v * 1.5; });
          fun(w, () => { if (hid.v) return; ctx.tone([110, 98, 92], 'sawtooth', 0.35, 0.18); ctx.say('Wilk udaje, że go wcale nie ma… Nie zbaczajcie ze ścieżki!', 3200); const t0 = performance.now(); ctx.anim(() => { const k2 = (performance.now() - t0) / 6000; hid.v = k2 < 0.1 ? k2 * 10 : (k2 < 0.85 ? 1 : (k2 < 1 ? (1 - k2) / 0.15 : 0)); }); }, 1.8); });
        // łąka z kwiatami i motylami
        const mp = ctx.side(4, 1, 6); for (let i = 0; i < 4; i++) P.flowerBed(70, mp.x + R(-3, 3), mp.z + R(-3, 3), 2.2, [0xff3d5a, 0xffffff, 0xffd166, 0x9b7bff]);
        P.flock(mp.x, J.groundAt(mp.x, mp.z) + 1.4, mp.z, 6, 0xffb3e0, 2.5).forEach(o => o.b.scale.setScalar(0.5));
        // chatka drwala z drewutnią
        const wc = P.cottage({ w: 2.8, d: 2.4, h: 1.8, roofKind: 'thatch', roof: '#a08048', wall: '#e9dcc0' }); ctx.put(wc, ctx.side(3, -1, 6.5), true, 3.5);
        // chatka babci — cel, płotek z różami
        const house = P.cottage({ w: 3.6, d: 3.0, h: 2.1, roof: '#b24a3a', wall: '#f6ead2', shutter: '#3c6ea8' }); ctx.put(house, ctx.ahead(6.5), true); ctx.goal(house, house.userData.doorZ + 0.8);
        fun(house.userData.body, () => { ctx.say('„Babciu, babciu, a czemu masz takie duże uszy?” — „Żeby cię lepiej słyszeć!”', 4200); ctx.tone([J.NOTE.G, J.NOTE.C2, J.NOTE.E2, J.NOTE.D2, J.NOTE.C2], 'triangle', 0.3, 0.18); });
        const hp = house.position, ry = house.rotation.y; for (let i = 0; i < 10; i++) { const a = ry + Math.PI / 2 + (i - 4.5) * 0.18; const p = { x: hp.x + Math.sin(a) * 4.4, z: hp.z + Math.cos(a) * 4.4 }; P.flowerBed(10, p.x, p.z, 0.4, [0xe8314a, 0xff8fb0]); }
        // sekret: klucz od sadu na gałęzi przy chatce drwala → furtka sadu → miód i ciasto
        const appleT = () => JungleNature.broadleaf({ leaf: [0.25, 0.7, 0.45], fruit: 0xd8262e });
        secretBuild(ctx, S, { item: { obj: P.key(0xc0c8d0), at: ctx.side(3, -1, 4.2), y: 0.9, id: 'klucz', icon: '🗝️', name: 'Klucz od sadu', text: 'Przy chatce drwala wisiał klucz od sadu babci!' },
          locked: 'Furtka do sadu jest zamknięta. Drwal na pewno ma klucz…', openText: 'Sad babci stoi otworem!', secretText: 'Sad babci: jabłonie, ule i słoik miodu dla Kapturka.',
          reward: () => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28, t = appleT(); ctx.put(t, { x: S.spot.x + Math.cos(a) * 4, z: S.spot.z + Math.sin(a) * 4 }, false); }
            const hive = b.M(new THREE.CylinderGeometry(0.35, 0.45, 0.7, 12), b.tmat(J.TEX.thatch('#d8a840')), S.spot.x - 1.6, J.groundAt(S.spot.x, S.spot.z) + 0.35, S.spot.z, scene); return null; } });
      } });
  })();

  /* ══════════════════ 3. BREMEŃSCY MUZYKANCI ══════════════════ */
  (function () { const S = {};
    J.register({ n: 3, id: 'muzykanci', title: 'Bremeńscy muzykanci', emoji: '🐓', pl: 1, secrets: 1,
      intro: 'Osioł, pies, kot i kogut wyruszyli do Bremy, żeby zostać muzykantami. Dotknijcie ich — każde gra swoją nutę!',
      win: 'Zagraliście zbójcom koncert!', moral: 'Razem gra się najpiękniej.',
      path: [[0, 0], [4, -9], [9, -17], [7, -26], [1, -33], [-5, -40], [-7, -49], [-3, -57], [1, -64]],
      mood: { zenith: 0x34407e, horizon: 0xffb27a, sun: [0xffa860, 1.4], sunPos: [60, 14, -90], hemi: 0.65, skyLight: 0xffd0b0, groundLight: 0x3a3048, fog: [30, 150], fogColor: 0xf0a888,
        ground: 0xc8cf88, ground2: 0xb0a868, trail: 'rgba(170,130,90,0.95)', pano: ['#c89aa8', '#9a7a9a', '#6a5a7a'], snowPeaks: false, motes: { n: 300, col: 0xffc080, h: 4 }, fx: { grade: [1.06, 0.97, 0.92], myst: 0.2, rays: 1.1, rim: 0.6 } },
      nature: { count: 150, open: 8, trees: [{ f: 'broadleaf', o: { leaf: [0.07, 0.85, 0.5] }, w: 2 }, { f: 'broadleaf', o: { leaf: [0.12, 0.8, 0.48] }, w: 2 }, { f: 'broadleaf', o: { leaf: [0.02, 0.7, 0.42] }, w: 1 }, { f: 'conifer', o: { light: 0.3 }, w: 1 }], grassHSL: [0.17, 0.45, 0.42], flowerCols: [0xffb347, 0xffffff, 0xd94a3a] },
      layout(ctx) { secretLayout(ctx, S, 6, 1, 4.5, 12); ctx.keep(ctx.ahead(6.5), 7); ctx.keep(ctx.side(0, -1, 7), 3); },
      build(ctx) {
        const b = J.B; startSign(ctx, 'Do Bremy →');
        ctx.put(windmill(), ctx.side(0, -1, 8), true);
        const N = J.NOTE, sounds = [
          { mk: () => donkey(), k: 1, s: 1, text: 'Osioł: „I-haa! Będę grać na lutni!”', f: () => ctx.tone([N.G, N.C], 'sawtooth', 0.4, 0.3) },
          { mk: () => { const d = buildCharacter('dog'); d.scale.setScalar(0.9); return d; }, k: 3, s: -1, text: 'Pies: „Hau, hau! A ja na bębenku!”', f: () => ctx.tone([N.E, N.E], 'square', 0.15, 0.18) },
          { mk: () => { const c = buildCharacter('cat'); c.scale.setScalar(0.8); return c; }, k: 5, s: 1, text: 'Kot: „Miauuu! Śpiewam nocne serenady!”', f: () => ctx.tone([N.A, N.E2, N.C2], 'sine', 0.35, 0.12) },
          { mk: () => rooster(), k: 7, s: -1, text: 'Kogut: „Kukuryku! Zaśpiewam najgłośniej!”', f: () => ctx.tone([N.C2, N.E2, N.G2, N.C2 * 2], 'square', 0.18, 0.1) }];
        sounds.forEach(q => { const a = q.mk(); ctx.put(a, ctx.side(q.k, q.s, 2.4), true); fun(a, () => { q.f(); ctx.say(q.text, 2800); hop(a, 0.3, 400); }, 1.6, true); });
        // chata zbójców — cel; przed oknem piramida zwierząt
        const house = P.cottage({ w: 4.2, d: 3.2, h: 2.3, roof: '#4a3a2a', roofKind: 'thatch', wall: '#7a6a58', door: '#3a2414', win: 0xffb050, shutter: '#2a2018' }); ctx.put(house, ctx.ahead(7), true); ctx.goal(house, house.userData.doorZ + 1.0);
        const stack = new THREE.Group(); const d1 = donkey(); stack.add(d1); const d2 = buildCharacter('dog'); d2.scale.setScalar(0.75); d2.position.set(0, 1.55, 0); stack.add(d2); const d3 = buildCharacter('cat'); d3.scale.setScalar(0.6); d3.position.set(0, 2.4, 0); stack.add(d3); const d4 = rooster(); d4.position.set(0, 3.15, 0); stack.add(d4);
        const hp = house.position, ry = house.rotation.y; stack.position.set(hp.x + Math.sin(ry) * 2.3 + Math.cos(ry) * 1.2, J.groundAt(hp.x, hp.z), hp.z + Math.cos(ry) * 2.3 - Math.sin(ry) * 1.2); stack.rotation.y = ry + Math.PI; scene.add(stack);
        fun(stack, () => { ctx.say('Wszyscy razem: „I-haa! Hau! Miau! Kukuryku!” — zbójcy uciekają w popłochu!', 3800); ctx.tone([N.C, N.E, N.G, N.C2, N.E2, N.G2], 'square', 0.2, 0.09); hop(stack, 0.25, 450); }, 4.2);
        [-1, 1].forEach(s => { const l = P.lantern(); ctx.put(l, { x: hp.x + Math.sin(ry) * 3.5 + Math.cos(ry) * s * 2.6, z: hp.z + Math.cos(ry) * 3.5 - Math.sin(ry) * s * 2.6 }, false); });
        // sekret: klucz zbójców pod koszem z jabłkami → palisada → skarbiec
        const crate = b.M(new THREE.BoxGeometry(0.8, 0.5, 0.6), b.tmat(J.TEX.wood('#8a6a45')), 0, 0, 0); const cp = ctx.side(4, -1, 2.8); ctx.put(crate, cp, true); crate.position.y += 0.25;
        for (let i = 0; i < 8; i++) b.M(new THREE.SphereGeometry(0.1, 8, 6), b.mat(0xd83a2a), R(-0.3, 0.3), 0.3, R(-0.2, 0.2), crate);
        const pal = P.gate(1.7, '#5a4030');
        secretBuild(ctx, S, { lock: pal, gateCol: '#5a4030', item: { obj: P.key(0x9aa0a8), at: { x: cp.x + 0.9, z: cp.z }, y: 0.2, id: 'klucz', icon: '🗝️', name: 'Klucz zbójców', text: 'Pod koszem z jabłkami ktoś schował żelazny klucz zbójców!' },
          locked: 'Palisada zbójców jest zamknięta na żelazny zamek.', openText: 'Brama do kryjówki zbójców otwarta!', secretText: 'Skarbiec zbójców — oddacie go mieszkańcom Bremy!',
          reward: () => { const t = P.cottage({ w: 2, d: 1.8, h: 1.5, roofKind: 'thatch', roof: '#5a4a32', wall: '#6a5a48', smoke: false, chimney: false }); ctx.put(t, { x: S.spot.x + 2.5, z: S.spot.z + 1 }, true); return null; } });
      } });
  })();

  /* ══════════════════ 4. ŻABI KRÓL ══════════════════ */
  (function () { const S = {};
    J.register({ n: 4, id: 'zabi-krol', title: 'Żabi Król', emoji: '🐸', pl: 2, secrets: 1,
      intro: 'W królewskim ogrodzie królewna bawi się złotą kulą przy starej studni. Uważajcie na żabkę — to może być zaczarowany królewicz!',
      win: 'Dotarliście do pałacu Żabiego Króla!', moral: 'Obietnic trzeba dotrzymywać.',
      path: [[0, 0], [0, -9], [5, -15], [5, -24], [0, -30], [-5, -36], [-5, -45], [0, -51], [0, -60]],
      mood: { zenith: 0x3a88e0, horizon: 0xe0f2ff, sun: [0xfff4dc, 1.35], sunPos: [-40, 55, -30], hemi: 0.85, fog: [40, 180], ground: 0xc6ec9e, ground2: 0xa8dc84, trail: 'rgba(222,212,190,0.97)', trailW: 2.3, stones: false,
        pano: ['#c8d8f0', '#9fb8d8', '#8ab49a'], castleSil: true, motes: { n: 200, col: 0xffffff, h: 3, size: 0.6 }, fx: { grade: [1.0, 1.02, 1.02], myst: 0, rays: 0.4 } },
      nature: { count: 90, open: 10, gap: 4, trees: [{ f: () => topiary('cone'), w: 2 }, { f: () => topiary('ball'), w: 2 }, { f: 'broadleaf', o: { leaf: [0.24, 0.65, 0.42], h: 1.3 }, w: 2 }], mush: 0, ferns: 10, flowerCols: [0xe8314a, 0xffffff, 0xffd166, 0xff8fc8, 0xffa040] },
      layout(ctx) { secretLayout(ctx, S, 6, -1, 5, 13); ctx.keep(ctx.ahead(10), 10); ctx.pond(ctx.side(6, 1, 6), 3); ctx.keep(ctx.side(4, -1, 6), 3.4); ctx.keep(ctx.side(6, -1, 3.6, -4), 2.2); },
      build(ctx) {
        const b = J.B; startSign(ctx, 'Ogród królewski');
        // żywopłoty wzdłuż alejek (z przerwami)
        const line = ctx.line();
        for (let i = 4; i < line.length - 4; i += 3) { if (i % 24 < 3) continue; const a = line[i], c = line[i + 1], dx = c.x - a.x, dz = c.z - a.z, l = Math.hypot(dx, dz) || 1;
          [-1, 1].forEach(s => { const x = a.x - dz / l * s * 2.0, z = a.z + dx / l * s * 2.0; if (distToPath(x, z) < 1.6) return; const h = b.M(new THREE.BoxGeometry(1.5, 0.9, 0.7), b.mat(0x2f6f36, { roughness: 0.95 }), x, J.groundAt(x, z) + 0.45, z, scene); h.rotation.y = -Math.atan2(dz, dx); }); }
        // fontanna, posągi, staw z żabą
        const fnt = fountain(); ctx.put(fnt, ctx.side(4, -1, 6), false); fun(fnt, () => { ctx.tone([J.NOTE.C2, J.NOTE.G2, J.NOTE.E2, 1046.5], 'sine', 0.5, 0.1); ctx.say('Plusk! Fontanna gra kryształowe nuty.', 2400); }, 2.5);
        [[3, 1], [5, 1], [7, -1]].forEach(q => { const st = P.figure({ body: 0xf2eee6, skin: 0xf2eee6, s: 1.1 }); st.traverse(o => { if (o.isMesh) o.material = b.mat(0xf0ece4, { roughness: 0.5 }); }); const ped = b.M(new THREE.BoxGeometry(0.9, 0.8, 0.9), b.mat(0xe0dad0), 0, 0.4, 0); const g = new THREE.Group(); g.add(ped); st.position.y = 0.8; g.add(st); ctx.put(g, ctx.side(q[0], q[1], 3.2), true); });
        const pp = ctx.side(6, 1, 6); P.water(pp.x, pp.z, 3);
        for (let i = 0; i < 6; i++) { const lp = buildLilyPad(); lp.position.set(pp.x + R(-2, 2), J.L().waterY + 0.01, pp.z + R(-2, 2)); scene.add(lp); }
        const frog = buildFrog(); frog.scale.setScalar(1.6); frog.position.set(pp.x, J.L().waterY + 0.05, pp.z); scene.add(frog);
        fun(frog, () => { ctx.tone([196, 147, 196, 147], 'square', 0.12, 0.12); hop(frog, 0.6, 500); ctx.say('Żabka: „Kum, kum! Ucałuj mnie, a zostanę królewiczem!”', 3000); }, 1);
        // pałac — cel
        const pal = palace({ roof: '#3f7a5a' }); ctx.put(pal, ctx.ahead(11), true); ctx.goal(pal, pal.userData.stairZ + 3.5);
        // sekret: złota kula na trawie → wrzuć do studni → żabka pokazuje przejście w żywopłocie
        const well = P.well(); ctx.put(well, ctx.side(6, -1, 3.6, -4), true);
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), b.mat(0xffd34d, { metalness: 0.95, roughness: 0.2, emissive: 0x553300, emissiveIntensity: 0.3 }));
        const hedgeDoor = new THREE.Group(); for (let i = -1; i <= 1; i++) { const hb = hedgeBlob(0.8); hb.position.set(i * 0.7, 0.75, 0); hedgeDoor.add(hb); }
        secretBuild(ctx, S, { lock: hedgeDoor, wings: 'hedge', item: { obj: ball, at: ctx.side(3, -1, 2.6), y: 0.2, id: 'kula', icon: '🟡', name: 'Złota kula', text: 'Złota kula królewny! Dokąd się potoczyła…?' },
          locked: 'Gęsty żywopłot. Może żabka ze studni zna ukryte przejście?', openText: 'Żywopłot rozsuwa się — przejście do groty Żabiego Króla!', secretText: 'Grota Żabiego Króla: korona na liściu lilii!',
          open: () => { const t0 = performance.now(); ctx.anim(() => { const k = Math.min(1, (performance.now() - t0) / 1200); hedgeDoor.position.y = J.groundAt(S.gate.x, S.gate.z) - k * 1.8; }); },
          reward: () => { const crown = new THREE.Group(); b.M(new THREE.CylinderGeometry(0.3, 0.3, 0.25, 16, 1, true), b.mat(0xffd34d, { metalness: 0.9, roughness: 0.2, side: THREE.DoubleSide }), 0, 0, 0, crown); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; b.M(new THREE.ConeGeometry(0.06, 0.2, 5), b.mat(0xffd34d, { metalness: 0.9, roughness: 0.2 }), Math.cos(a) * 0.3, 0.2, Math.sin(a) * 0.3, crown); }
            ctx.put(crown, { x: S.spot.x + 1.6, z: S.spot.z }, false); crown.position.y += 1.2; ctx.anim(t => { crown.rotation.y = t; }); return null; } });
        J.tap(well, { kind: 'fun', y: 2.6, fun: () => { ctx.say(J.has('kula') ? 'Z głębi studni kumka żabka: „Masz złotą kulę? Zanieś ją do żywopłotu za studnią — pokażę wam przejście!”' : 'Głęboka, stara studnia pod lipą. Na dnie coś kumka… Królewna zgubiła tu złotą kulę.', 4200); ctx.tone([196, 147, 196], 'square', 0.12, 0.15); } });
      } });
  })();

  /* ══════════════════ 5. ROSZPUNKA ══════════════════ */
  (function () { const S = {};
    J.register({ n: 5, id: 'roszpunka', title: 'Roszpunka', emoji: '👸', pl: 1, secrets: 1,
      intro: 'Głęboko w zamglonym lesie stoi wieża bez drzwi. Z okna spływa złoty warkocz… Słyszycie, jak ktoś tam śpiewa?',
      win: 'Doszliście do wieży Roszpunki!', moral: 'Miłość i wytrwałość pokonują przeszkody.',
      path: [[0, 0], [-4, -8], [-2, -17], [4, -23], [10, -29], [9, -38], [3, -44], [-3, -49], [-2, -57]],
      mood: { zenith: 0x5f8fb8, horizon: 0xd6e6ea, sun: [0xfff0dc, 1.1], sunPos: [-30, 35, -70], hemi: 0.8, skyLight: 0xe0f0ff, groundLight: 0x3a5038, fog: [18, 110], fogColor: 0xd0e0e4,
        ground: 0xb4d8a8, ground2: 0x94c48c, trail: 'rgba(160,140,110,0.95)', pano: ['#c0ccd8', '#9aacbc', '#7a948e'], motes: { n: 500, col: 0xffffff, h: 5, size: 0.6 }, mist: 0.45, mistCol: 0xeef6f8,
        fx: { grade: [0.98, 1.0, 1.04], myst: 0.4, rays: 0.9 } },
      nature: { count: 200, gap: 3, open: 6, trees: [{ f: 'conifer', o: { h: 1.35, light: 0.36 }, w: 3 }, { f: 'broadleaf', o: { leaf: [0.22, 0.6, 0.55], bark: 0xf0ece2, h: 1.2 }, w: 2 }, { f: 'broadleaf', o: { leaf: [0.28, 0.55, 0.38] }, w: 1 }], ferns: 120, mush: 30 },
      layout(ctx) { secretLayout(ctx, S, 6, 1, 4.5, 13); ctx.hill(S.spot, 8, 3.2); ctx.keep(ctx.ahead(8), 6); ctx.keep(ctx.side(3, -1, 7), 4); },
      build(ctx) {
        const b = J.B; startSign(ctx, 'Wieża Roszpunki');
        // wieża z warkoczem — cel
        const tw = tower(15, 1.7, '#6a4a8a'); const tp = ctx.ahead(8.5); ctx.put(tw, tp, true);
        const win = b.M(new THREE.PlaneGeometry(0.8, 1.1), b.emis(0xffe2a0, 1.2), 0, 13.6, 1.62, tw);
        const by = J.groundAt(tp.x, tp.z), braid = tube([V3(0, 13.2, 1.7), V3(0.2, 10, 2.0), V3(-0.2, 6, 2.1), V3(0.25, 2.5, 2.0), V3(0, 0.1, 2.3)], 0.12, b.tmat(J.TEX.braid())); braid.material.map.repeat.set(1, 18); tw.add(braid);
        ctx.goal(tw, 3.6); J.L().goal.look.y = by + 5; J.L().goal.cam.y += 1.5;
        fun(braid, () => { ctx.say('„Roszpunko, Roszpunko, zrzuć mi swój warkocz!”', 3200); ctx.tone([J.NOTE.C2, J.NOTE.E2, J.NOTE.G2, 1046.5, J.NOTE.G2, J.NOTE.E2], 'sine', 0.5, 0.11); const t0 = performance.now(); ctx.anim(() => { const k = (performance.now() - t0) / 1500; braid.rotation.z = k < 1 ? Math.sin(k * 12) * 0.03 * (1 - k) : 0; }); }, 6, true);
        fun(win, () => { ctx.say('Z okna wieży płynie piosenka Roszpunki…', 3000); ctx.tone([J.NOTE.E2, J.NOTE.G2, J.NOTE.A * 2, J.NOTE.G2, J.NOTE.E2, J.NOTE.D2, J.NOTE.C2], 'sine', 0.45, 0.22); });
        P.flock(tp.x, by + 16, tp.z, 5, 0xffffff, 4);
        // ogród czarownicy z roszponką za kamiennym murem
        const gp = ctx.side(3, -1, 7), sm = b.tmat(J.TEX.stone('#9a9086'));
        for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; const w = b.M(new THREE.BoxGeometry(i === 1 ? 2.5 : 6, 1.1, 0.4), sm, gp.x + Math.cos(a) * 3, J.groundAt(gp.x, gp.z) + 0.55, gp.z + Math.sin(a) * 3, scene); w.rotation.y = -a + Math.PI / 2; if (i === 1) w.position.x += 1.6; }
        for (let r = 0; r < 4; r++) P.flowerBed(30, gp.x - 1.5 + r, gp.z, 0.4, [0x8a6ad8, 0x6a4ab8]);
        // ciernie wokół wieży
        for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; if (Math.cos(a - tw.rotation.y) > 0.6) continue; const th = hedgeBlob(0.6); th.material = b.mat(0x2a3a22, { flatShading: true }); th.position.set(tp.x + Math.sin(a) * 3.2, by + 0.4, tp.z + Math.cos(a) * 3.2); scene.add(th); }
        // sekret: klucz w ogrodzie czarownicy → drzwiczki w skale → ukryte schody na punkt widokowy
        const rockDoor = new THREE.Group(); const rk = P.rock(1.6); rk.scale.set(2.2, 2.4, 1.2); rk.position.y = 1.2; rockDoor.add(rk);
        const dr = b.M(new THREE.PlaneGeometry(0.9, 1.5), b.tmat(J.TEX.wood('#5a3a22')), 0, 0.75, 1.25, rockDoor); rockDoor.userData.open = () => { const t0 = performance.now(); ctx.anim(() => { dr.rotation.y = Math.min(1, (performance.now() - t0) / 900) * 1.6; }); };
        secretBuild(ctx, S, { lock: rockDoor, wings: false, lockY: 2.8, item: { obj: P.key(0x8a6ad8), at: { x: gp.x, z: gp.z + 1 }, y: 0.3, id: 'klucz', icon: '🗝️', name: 'Klucz czarownicy', text: 'Wśród roszponki leżał fioletowy klucz czarownicy!' },
          locked: 'Drzwiczki w skale. Zamknięte na fioletowy zamek…', openText: 'Drzwiczki w skale otwarte — za nimi kręte schody w górę!', secretText: 'Ukryty punkt widokowy — widać stąd okno Roszpunki!',
          reward: () => null });
      } });
  })();

  /* ══════════════════ 6. PANI ZIMA — latające wyspy ══════════════════ */
  (function () { const S = {}; let islands = [];
    const inIsland = (x, z) => islands.some(q => Math.hypot(x - q.x, z - q.z) < q.r - 0.4);
    J.register({ n: 6, id: 'pani-zima', title: 'Pani Zima', emoji: '❄️', pl: 2, secrets: 1, noGround: true, noTrail: true,
      intro: 'Dziewczyna wpadła do studni i obudziła się… w krainie latających wysp ponad chmurami! Tu mieszka Pani Zima.',
      win: 'Dotarliście do domu Pani Zimy!', moral: 'Pracowitość zostaje nagrodzona złotem.',
      path: [[0, 0], [0, -10], [7, -18], [7, -28], [0, -35], [-7, -43], [-6, -53], [1, -60], [1, -70]],
      mood: { zenith: 0x5ea0f0, horizon: 0xf2f7ff, sun: [0xfff6e6, 1.35], sunPos: [-40, 50, -40], hemi: 0.95, skyLight: 0xffffff, groundLight: 0xb8c8e0, fog: [60, 260], fogColor: 0xeaf2ff,
        pano: ['#ffffff', '#eef4ff', '#dde8fa'], snowPeaks: false, motes: { n: 400, col: 0xffffff, h: 6, size: 0.8 }, fall: { n: 2200, col: 0xffffff, speed: 1.4, size: 1.2, hidden: true },
        fx: { grade: [1.0, 1.0, 1.04], myst: 0, rays: 0.7 } },
      nature: { count: 70, gap: 2.2, open: 3, radius: 40, trees: [{ f: 'broadleaf', o: { leaf: [0.27, 0.7, 0.5] }, w: 2 }, { f: 'conifer', o: { snow: true }, w: 1 }], grassOn: true, grass: 6000, mush: 10, ferns: 10, grassHSL: [0.27, 0.6, 0.45] },
      placeOK: (x, z) => inIsland(x, z),
      groundAt: () => 0,
      layout(ctx) { islands = []; const st = ctx.line(); for (let i = 0; i < 9; i++) { const p = ctx.st(i); islands.push({ x: p.x, z: p.z, r: i === 0 || i === 8 ? 7 : 4.8 }); }
        const g = ctx.ahead(7); islands.push({ x: g.x, z: g.z, r: 7.5 });
        secretLayout(ctx, S, 5, 1, 4.6, 14); islands.push({ x: S.spot.x, z: S.spot.z, r: 4.5 }); ctx.keep(g, 4.5); ctx.keep(ctx.side(3, 1, 2.6), 1.5); ctx.keep(ctx.side(2, -1, 2.6), 1.6); },
      build(ctx) {
        const b = J.B;
        islands.forEach((q, i) => { const isl = P.island(q.r, { fall: i % 3 === 1 }); isl.position.set(q.x, 0, q.z); scene.add(isl); });
        // mosty z desek między wyspami
        const line = ctx.line(), pm = b.tmat(J.TEX.wood('#9a7650')), rope = b.mat(0xd8c08a);
        line.forEach((p, i) => { if (i % 2 || inIsland(p.x, p.z)) return; const n = line[Math.min(line.length - 1, i + 1)], a = Math.atan2(n.x - p.x, n.z - p.z); const pl = b.M(new THREE.BoxGeometry(1.5, 0.08, 0.36), pm, p.x, -0.04, p.z, scene); pl.rotation.y = a;
          [-1, 1].forEach(s => { b.M(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 4), rope, p.x + Math.cos(a) * s * 0.75, 0.4, p.z - Math.sin(a) * s * 0.75, scene); }); });
        // morze chmur pod wyspami i chmurki dookoła
        for (let i = 0; i < 40; i++) { const q = line[Math.floor(Math.random() * line.length)], c = P.cloud(R(3, 6)); c.position.set(q.x + R(-40, 40), R(-14, -7), q.z + R(-40, 40)); scene.add(c); }
        for (let i = 0; i < 14; i++) { const q = line[Math.floor(Math.random() * line.length)], c = P.cloud(R(1.2, 2.2)); const x = q.x + R(-30, 30), z = q.z + R(-30, 30); if (inIsland(x, z)) continue; c.position.set(x, R(4, 12), z); scene.add(c); const ph = R(0, 6); ctx.anim(t => { c.position.x = x + Math.sin(t * 0.05 + ph) * 3; }); }
        for (let i = 0; i < 9; i++) { const q = line[Math.floor(Math.random() * line.length)], r = R(2, 4.5), isl = P.island(r, { fall: Math.random() < 0.5 }); const x = q.x + R(-35, 35) + (Math.random() < 0.5 ? -15 : 15), z = q.z + R(-25, 25), y = R(-3, 9); isl.position.set(x, y, z); scene.add(isl);
          for (let k = 0; k < 2; k++) { const t = JungleNature.broadleaf({ leaf: [0.27, 0.7, 0.5] }); t.position.set(x + R(-r / 2, r / 2), y, z + R(-r / 2, r / 2)); scene.add(t); }
          const ph = R(0, 6); ctx.anim(t => { isl.position.y = y + Math.sin(t * 0.4 + ph) * 0.4; }); }
        // studnia, przez którą wpadła — na starcie
        const well = P.well(); ctx.put(well, ctx.side(0, -1, 3), true); fun(well, () => { ctx.say('To ta studnia! Dziewczyna wpadła do niej z wrzecionem… i obudziła się tutaj.', 3400); ctx.tone([J.NOTE.C2, J.NOTE.A, J.NOTE.F, J.NOTE.D], 'sine', 0.4, 0.15); }, 2.6);
        // piec z chlebem
        const ov = oven(); ctx.put(ov, ctx.side(2, -1, 2.6), true); fun(ov, () => { ov.userData.breads.visible = true; ctx.say('Chlebki wołają: „Wyjmij nas, wyjmij, bo się spalimy!” — wyjęte!', 3400); ctx.tone([J.NOTE.C2, J.NOTE.D2, J.NOTE.E2, J.NOTE.F * 2], 'triangle', 0.25, 0.1); }, 2.6, true);
        // jabłoń do otrząśnięcia — spada też klucz
        const apple = JungleNature.broadleaf({ leaf: [0.27, 0.7, 0.45], fruit: 0xe0302a }); apple.scale.setScalar(1.3); ctx.put(apple, ctx.side(3, 1, 2.6), false);
        // dom Pani Zimy — cel, z pierzyną w oknie
        const house = P.cottage({ w: 4, d: 3.2, h: 2.4, roof: '#e8eef8', roofKind: 'thatch', wall: '#f4ecdc', shutter: '#4a7ab8', win: 0xfff0c0 }); ctx.put(house, ctx.ahead(7), true); ctx.goal(house, house.userData.doorZ + 1.2);
        const bed = featherBedWindow(house, -1.2, 1.4, 1.75);
        const holle = P.figure({ body: 0xf0f4ff, skin: 0xf2d4b8, scarf: 0xffffff, s: 1.1 }); holle.position.set(1.3, 0, 2.4); house.add(holle);
        fun(bed, () => { const fp = J.L().fallPts; if (fp) fp.visible = true; ctx.say('Pani Zima trzepie pierzynę… i na ziemi pada śnieg!', 3500); ctx.tone([1046.5, J.NOTE.G2, J.NOTE.E2, J.NOTE.C2, J.NOTE.G2, 1046.5], 'sine', 0.6, 0.12);
          const t0 = performance.now(); ctx.anim(() => { const k = (performance.now() - t0) / 1600; bed.rotation.x = k < 1 ? Math.sin(k * 30) * 0.25 * (1 - k) : 0; }); }, 2.4, true);
        fun(holle, () => { ctx.say('Pani Zima: „Zostań u mnie, dziecko. Trzep pierzynę, aż pióra polecą — wtedy na świecie pada śnieg!”', 4200); ctx.tone([J.NOTE.G, J.NOTE.C2, J.NOTE.E2], 'sine', 0.4, 0.2); });
        // sekret: klucz z jabłoni → złota brama → tęczowy most → wyspa złotego deszczu
        const gate = P.gate(1.7, '#e8c040'); gate.traverse(o => { if (o.isMesh) o.material = b.mat(0xf0c840, { metalness: 0.85, roughness: 0.25 }); });
        const sec = secretBuild(ctx, S, { lock: gate, wings: false, item: { obj: P.key(), at: ctx.side(3, 1, 1.3), y: 0.05, id: 'klucz', icon: '🗝️', name: 'Złoty klucz', text: 'Z jabłoni razem z jabłkami spadł złoty klucz!', hidden: true },
          locked: 'Złota brama. W zamku błyszczy dziurka od klucza…', openText: 'Złota brama otwarta — za nią tęczowy most!', secretText: 'Wyspa złotego deszczu — kto pracuje sumiennie, tego obsypuje złoto!',
          reward: () => () => { const pts = []; for (let i = 0; i < 300; i++) { const s = glowSprite('rgba(255,215,90,1)', 0.25); s.position.set(S.spot.x + R(-3, 3), R(0, 8), S.spot.z + R(-3, 3)); scene.add(s); pts.push(s); } ctx.anim(t => pts.forEach((s, i) => { s.position.y = (8 - ((t * 2 + i * 0.37) % 8)); })); } });
        const rb = []; for (let i = 0; i <= 20; i++) { const k = i / 20; rb.push({ x: S.gate.x + (S.spot.x - S.gate.x) * k, z: S.gate.z + (S.spot.z - S.gate.z) * k }); }
        ['rgba(255,80,80,0.9)', 'rgba(255,200,60,0.9)', 'rgba(90,200,120,0.9)', 'rgba(80,140,255,0.9)'].forEach((c, i) => { const r = J.ribbon(rb, 1.7 - i * 0.35, c, 0.02 + i * 0.005); });
        fun(apple, () => { ctx.say('Jabłoń woła: „Otrząśnij mnie, jabłka już dojrzały!” — spadają jabłka… i coś błyszczy!', 3800); ctx.tone([J.NOTE.E2, J.NOTE.C2, J.NOTE.A, J.NOTE.F], 'triangle', 0.25, 0.09); spin(apple, 0.02, 600); sec.reveal(); }, 3.2, true);
      } });
  })();

  /* ══════════════════ 7. KRÓLEWNA ŚNIEŻKA ══════════════════ */
  (function () { const S = {};
    J.register({ n: 7, id: 'sniezka', title: 'Królewna Śnieżka', emoji: '🍎', pl: 3, secrets: 1,
      intro: 'Za siedmioma górami, za siedmioma lasami stoi chatka krasnoludków. Hej-ho! Krasnoludki wracają z kopalni…',
      win: 'Doszliście do chatki siedmiu krasnoludków!', moral: 'Dobroć jest piękniejsza niż każde lustro.',
      path: [[0, 0], [3, -8], [8, -15], [6, -24], [0, -30], [-6, -36], [-8, -45], [-3, -53], [2, -60]],
      mood: { zenith: 0x4a80d0, horizon: 0xe6f0fa, sun: [0xfff4e4, 1.3], sunPos: [-30, 45, -60], hemi: 0.85, fog: [40, 190], ground: 0xc4e0b0, ground2: 0xe6eef0, trail: 'rgba(150,130,110,0.95)',
        pano: ['#dfe9f6', '#b4c8e0', '#7e9cb0'], motes: { n: 200, col: 0xffffff }, fall: { n: 900, col: 0xffffff, speed: 0.6, size: 0.8 }, fx: { grade: [1.0, 1.0, 1.04], myst: 0.15, rays: 0.6 } },
      nature: { count: 190, trees: [{ f: 'conifer', o: { snow: true, h: 1.2 }, w: 3 }, { f: 'conifer', o: { light: 0.38 }, w: 2 }, { f: 'broadleaf', o: { leaf: [0.25, 0.6, 0.45] }, w: 1 }], relief: 1.4, flowerCols: [0xffffff, 0xd8e8ff, 0xffd8e8] },
      layout(ctx) { secretLayout(ctx, S, 5, -1, 4.5, 11.5); ctx.hill(ctx.side(5, -1, 19), 12, 7); ctx.keep(ctx.ahead(7), 7); ctx.keep(ctx.side(1, -1, 3.5), 2); ctx.keep(ctx.side(7, 1, 3.5), 2); },
      build(ctx) {
        const b = J.B; startSign(ctx, 'Za siedmioma górami');
        // jabłoń z jednym lśniącym jabłkiem
        const at = JungleNature.broadleaf({ leaf: [0.25, 0.65, 0.42] }); ctx.put(at, ctx.side(1, -1, 3.5), false);
        const ap = b.M(new THREE.SphereGeometry(0.18, 16, 12), b.mat(0xd81e2a, { roughness: 0.15, metalness: 0.1 }), 0.6, 1.8, 0.6, at);
        fun(ap, () => { ctx.say('Takie piękne, czerwone jabłko… Lepiej go nie jeść! Królowa coś knuje.', 3400); ctx.tone([J.NOTE.E, J.NOTE.D, 277, J.NOTE.C], 'sine', 0.4, 0.2); }, 0.5, true);
        // magiczne lustro
        const mir = new THREE.Group(); b.M(new THREE.TorusGeometry(0.7, 0.09, 8, 30), b.mat(0xd8b040, { metalness: 0.9, roughness: 0.25 }), 0, 1.6, 0, mir).scale.y = 1.35;
        const glass = b.M(new THREE.CircleGeometry(0.66, 30), b.mat(0xcfe6ff, { metalness: 1, roughness: 0.05, emissive: 0x3060a0, emissiveIntensity: 0.3 }), 0, 1.6, 0.01, mir); glass.scale.y = 1.35;
        b.M(new THREE.BoxGeometry(0.2, 0.8, 0.2), b.mat(0xd8b040, { metalness: 0.9 }), 0, 0.4, 0, mir); ctx.put(mir, ctx.side(7, 1, 3.5), true);
        fun(mir, () => { ctx.say('„Lustereczko, powiedz przecie…” — „Najpiękniejsze jest dobre serce!”', 3800); ctx.tone([J.NOTE.C2, J.NOTE.G2, J.NOTE.E2, 1046.5], 'sine', 0.7, 0.18); const t0 = performance.now(); ctx.anim(() => { const k = Math.min(1, (performance.now() - t0) / 2500); glass.material.emissiveIntensity = 0.3 + Math.sin(k * Math.PI) * 1.8; }); });
        // chatka krasnoludków — cel; 7 kilofów i 7 czapeczek
        const house = P.cottage({ w: 4.6, d: 3.2, h: 1.9, rh: 1.8, roof: '#6a8a4a', roofKind: 'thatch', wall: '#efe0c4', shutter: '#c84a3a', windows: [[-1.6, 1.1, 1.62, 0], [-0.6, 1.1, 1.62, 0], [1.6, 1.1, 1.62, 0], [0.6, 1.1, 1.62, 0]] });
        ctx.put(house, ctx.ahead(7), true); ctx.goal(house, house.userData.doorZ + 1.0);
        const hats = [0xd83a2a, 0x3a7ad8, 0x3aa84a, 0xe8b830, 0x8a4ad8, 0xe86a2a, 0x2ab8b8];
        hats.forEach((c, i) => { const pk = new THREE.Group(); b.M(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 5), b.tmat(J.TEX.wood('#7a5534')), 0, 0.4, 0, pk); b.M(new THREE.BoxGeometry(0.5, 0.06, 0.06), b.mat(0x8a8a90, { metalness: 0.7 }), 0, 0.8, 0, pk); pk.position.set(-1.9 + i * 0.6, 0, 1.75); pk.rotation.z = 0.25; house.add(pk); });
        // krasnoludki maszerują w szeregu (hej-ho!)
        const dw = hats.map((c, i) => { const d = P.figure({ body: [0x7a5a3a, 0x4a6a3a, 0x5a4a7a][i % 3], hat: c, beard: 0xf4f0e8, s: 0.55 }); scene.add(d); return d; });
        const mineP = ctx.side(5, -1, 13), hp = house.position, pts = [{ x: hp.x + Math.sin(house.rotation.y) * 3, z: hp.z + Math.cos(house.rotation.y) * 3 }].concat(J.L().line.slice().reverse().filter((q, i) => i % 6 === 0).slice(0, 26));
        ctx.anim(t => dw.forEach((d, i) => { const s = ((t * 0.035 - i * 0.012) % 1 + 1) % 1, f = s * (pts.length - 1), k = Math.floor(f), w = f - k, a = pts[k], c = pts[Math.min(pts.length - 1, k + 1)];
          const x = a.x + (c.x - a.x) * w + 2.2 * Math.cos(k), z = a.z + (c.z - a.z) * w; d.position.set(x - (c.z - a.z) * 0.6, J.groundAt(x, z) + Math.abs(Math.sin(t * 8 + i)) * 0.06, z + (c.x - a.x) * 0.6); d.rotation.y = Math.atan2(c.x - a.x, c.z - a.z); }));
        dw.forEach(d => fun(d, () => { ctx.say('Krasnoludki: „Hej-ho, hej-ho, do pracy by się szło!”', 3000); ctx.tone([J.NOTE.G, J.NOTE.C2, J.NOTE.C2, J.NOTE.D2, J.NOTE.E2, J.NOTE.C2], 'square', 0.18, 0.14); hop(d, 0.3, 350); }, 1.2));
        // sekret: latarnia na słupku → kopalnia (ciemno!) → grota kryształów
        const post = new THREE.Group(); b.M(new THREE.BoxGeometry(0.14, 1.3, 0.14), b.tmat(J.TEX.wood('#6e4c2e')), 0, 0.65, 0, post); const lp = ctx.side(2, 1, 2.6); ctx.put(post, lp, false);
        const lan = new THREE.Group(); b.M(new THREE.BoxGeometry(0.22, 0.3, 0.22), b.emis(0xffc060, 1.6), 0, 0, 0, lan); b.M(new THREE.ConeGeometry(0.18, 0.15, 4), b.mat(0x333333), 0, 0.22, 0, lan);
        const arch = P.stoneArch(2.0, 2.6, '#8a8278'); const dark = b.M(new THREE.PlaneGeometry(1.6, 2.3), b.mat(0x050403), 0, 1.15, -0.2, arch);
        for (let i = 0; i < 2; i++) b.M(new THREE.BoxGeometry(0.06, 0.05, 6), b.mat(0x6a6a70, { metalness: 0.7 }), i ? 0.4 : -0.4, 0.03, 3, arch);
        const cart = new THREE.Group(); b.M(new THREE.BoxGeometry(0.9, 0.5, 0.7), b.tmat(J.TEX.wood('#5a3a22')), 0, 0.45, 0, cart); for (let i = 0; i < 4; i++) { const c = P.crystal([0xff5ab0, 0x5ad8ff, 0xb05aff, 0x5aff9a][i], 0.6); c.position.set(R(-0.3, 0.3), 0.55, R(-0.2, 0.2)); cart.add(c); } cart.position.set(1.6, 0, 1.4); arch.add(cart);
        secretBuild(ctx, S, { lock: arch, wings: false, lockY: 3.2, item: { obj: lan, at: lp, y: 1.45, id: 'latarnia', icon: '🏮', name: 'Latarenka', text: 'Latarenka krasnoludków! W kopalni na pewno się przyda.' },
          locked: 'Wejście do kopalni. W środku jest zupełnie ciemno — bez światła ani kroku!', openText: 'Latarenka oświetla korytarz kopalni!', secretText: 'Grota kryształów — tu krasnoludki wydobywają klejnoty!',
          open: () => { dark.material = b.emis(0x3a2a10, 0.5); },
          reward: () => { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28, c = P.crystal([0xff5ab0, 0x5ad8ff, 0xb05aff, 0x5aff9a, 0xffe05a][i % 5], R(1, 2)); ctx.put(c, { x: S.spot.x + Math.cos(a) * R(2.5, 4), z: S.spot.z + Math.sin(a) * R(2.5, 4) }, false); } return null; } });
      } });
  })();

  /* ══════════════════ 8. JORINDA I JORINGEL — chatka na kurzej nóżce ══════════════════ */
  (function () { const S = {}; let hutRoot = null;
    J.register({ n: 8, id: 'jorinda', title: 'Jorinda i Joringel', emoji: '🐦', pl: 2, secrets: 1,
      intro: 'O zmierzchu w starym lesie krąży chatka na kurzej nóżce. Czarownica zamyka ptaki w złotych klatkach… Podobno uwolni je czerwony kwiat z perłą.',
      win: 'Doszliście do ruin zamku czarownicy!', moral: 'Prawdziwa przyjaźń przełamuje każdy czar.',
      path: [[0, 0], [-3, -9], [2, -16], [7, -23], [4, -32], [-2, -38], [-7, -46], [-4, -55], [1, -62]],
      mood: { zenith: 0x1c1844, horizon: 0x9a6a9a, sun: [0xff9a7a, 0.7], sunPos: [70, 10, -60], hemi: 0.55, skyLight: 0x9a8ac8, groundLight: 0x1a1a2a, ambient: [0x302848, 0.4], fog: [14, 95], fogColor: 0x6a4a7a,
        ground: 0x7a9a7a, ground2: 0x5a7a6a, trail: 'rgba(120,104,96,0.95)', pano: ['#6a4a7a', '#4a3a62', '#2e2a48'], snowPeaks: false, motes: { n: 700, col: 0xa8ff7a, h: 3, size: 1.2 }, mist: 0.4, mistCol: 0xb0a0d0,
        fx: { grade: [0.96, 0.95, 1.08], myst: 0.75, rays: 0, rim: 0.35 } },
      nature: { count: 200, gap: 3, open: 6, trees: [{ f: 'broadleaf', o: { leaf: [0.36, 0.35, 0.26], bark: 0x5a4a45 }, w: 3 }, { f: 'conifer', o: { light: 0.24 }, w: 2 }, { f: 'broadleaf', o: { leaf: [0.3, 0.3, 0.3], bark: 0x4a3a35, per: 25, h: 1.3 }, w: 1 }], ferns: 110, mush: 60, glowMush: true, mushCol: 0x58e0d0, flowerCols: [0x6a7aff, 0xb07aff, 0x7af0ff], grassHSL: [0.32, 0.35, 0.28] },
      layout(ctx) { secretLayout(ctx, S, 6, 1, 4.5, 13); ctx.keep(ctx.ahead(8), 8); ctx.hill(ctx.side(2, -1, 7), 4.5, 1.6); ctx.keep(ctx.side(4, -1, 8), 5.5); },
      build(ctx) {
        const b = J.B; startSign(ctx, 'Las czarownicy');
        // chatka na kurzej nóżce krąży po polanie (przy przystanku 4)
        const hc = ctx.side(4, -1, 8); hutRoot = chickenHut(); scene.add(hutRoot); const hut = { sit: 0, face: 0 };
        ctx.anim(t => { const a = t * 0.12, rr = 3.2, walk = 1 - hut.sit; const x = hc.x + Math.cos(a) * rr * walk, z = hc.z + Math.sin(a) * rr * walk;
          hutRoot.position.set(x, J.groundAt(x, z) - hut.sit * 1.2 + Math.abs(Math.sin(t * 3)) * 0.12 * walk, z);
          hutRoot.rotation.y = hut.face ? hut.face : -a;
          hutRoot.userData.legs.forEach(l => { l.hip.rotation.x = Math.sin(t * 3 + l.ph) * 0.45 * walk - hut.sit * 0.9; l.knee.rotation.x = Math.max(0, -Math.sin(t * 3 + l.ph)) * 0.6 * walk + hut.sit * 1.6; }); });
        fun(hutRoot, () => { ctx.say('„Chatko, chatko, obróć się do lasu tyłem, a do mnie przodem!”', 3600); ctx.tone([J.NOTE.D, J.NOTE.F, J.NOTE.A, J.NOTE.D2], 'sawtooth', 0.25, 0.14);
          const ry = Math.atan2(character.position.x - hutRoot.position.x, character.position.z - hutRoot.position.z); hut.face = ry; setTimeout(() => { hut.face = 0; }, 5000); }, 4.6, true);
        // złote klatki z ptakami na gałęziach
        for (let i = 0; i < 7; i++) { const k = 1 + i, c = cage([0xffe066, 0xff8a66, 0x66d8ff, 0xffffff][i % 4]); const p = ctx.side(k, i % 2 ? 1 : -1, R(2.4, 3.2)); ctx.put(c, p, false); c.position.y += R(1.6, 2.4);
          const hook = b.M(new THREE.CylinderGeometry(0.01, 0.01, 1.2, 3), b.mat(0x999999), 0, 1.2, 0, c); const y0 = c.position.y, ph = R(0, 6);
          ctx.anim(t => { c.rotation.z = Math.sin(t * 0.8 + ph) * 0.06; c.userData.bird.position.y = 0.25 + Math.abs(Math.sin(t * 2 + ph)) * 0.05; });
          fun(c, () => { ctx.say('Zamknięty ptaszek śpiewa smutno: „Cyt, cyt, cyt…” Czar trzyma go w klatce.', 3000); ctx.tone([J.NOTE.A * 2, J.NOTE.G2, J.NOTE.E2], 'sine', 0.25, 0.15); }, 0.9); }
        // ruiny zamku czarownicy — cel
        const ruin = new THREE.Group(), sm = b.tmat(J.TEX.stone('#7a7488')); const ar = P.stoneArch(3.2, 4.4, '#7a7488'); ruin.add(ar);
        [[-4, 3.5], [4, 2.4], [-6.5, 1.6], [6.5, 3.0]].forEach(q => b.M(new THREE.BoxGeometry(2.8, q[1], 0.8), sm, q[0], q[1] / 2, 0, ruin));
        const twr = tower(7, 1.4, '#3a3048'); twr.position.set(-7.5, 0, -2); ruin.add(twr);
        ctx.put(ruin, ctx.ahead(8), true); ctx.goal(ruin, 3.4);
        const wGlow = glowSprite('rgba(200,140,255,0.9)', 3); wGlow.position.set(0, 2, -1); ruin.add(wGlow); ctx.anim(t => { wGlow.material.opacity = 0.5 + 0.4 * Math.sin(t * 1.7); });
        // sekret: czerwony kwiat z perłą na wzgórzu → uwalnia ptaki z wielkiej klatki → chatka przysiada i otwiera drzwi
        const flower = new THREE.Group(); b.M(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 4), b.mat(0x2a6a2a), 0, 0.3, 0, flower);
        for (let i = 0; i < 6; i++) { const pt = b.M(new THREE.SphereGeometry(0.12, 8, 6), b.emis(0xd8122a, 0.8), Math.cos(i) * 0.12, 0.62, Math.sin(i) * 0.12, flower); pt.scale.set(1, 0.4, 0.6); }
        b.M(new THREE.SphereGeometry(0.06, 12, 8), b.mat(0xfaf6ff, { roughness: 0.1, metalness: 0.3, emissive: 0xffffff, emissiveIntensity: 0.4 }), 0, 0.66, 0, flower);
        const big = cage(0xffffff); big.scale.setScalar(2.6); const bigBirds = [];
        secretBuild(ctx, S, { lock: big, wings: false, lockY: 0.9, item: { obj: flower, at: ctx.side(2, -1, 7), id: 'kwiat', icon: '🌺', name: 'Kwiat z perłą', text: 'Krwistoczerwony kwiat z perłą w środku! Podobno przełamuje czary…' },
          locked: 'Wielka złota klatka pełna ptaków. Zwykłą ręką jej nie otworzysz — potrzebny czarodziejski kwiat.', openText: 'Kwiat dotyka klatki — drzwiczki odskakują, ptaki odlatują! Chatka przysiada na polanie…', secretText: 'Czar prysł! Ptaki znów są wolne, a chatka czarownicy oddała skarb.',
          open: () => { big.userData.bird.visible = false; P.flock(S.gate.x, J.groundAt(S.gate.x, S.gate.z) + 5, S.gate.z, 12, 0xffe066, 5); ctx.tone([J.NOTE.C2, J.NOTE.E2, J.NOTE.G2, 1046.5, 1318.5], 'sine', 0.35, 0.08);
            const sp = { x: S.spot.x + 2.5, z: S.spot.z }; const h2 = chickenHut(); h2.userData.hut.userData.door.rotation.y = -1.6; ctx.put(h2, sp, true); h2.position.y -= 1.2; h2.userData.legs.forEach(l => { l.hip.rotation.x = -0.9; l.knee.rotation.x = 1.6; }); },
          reward: () => null });
      } });
  })();

  /* ══════════════════ 9. ŚPIĄCA KRÓLEWNA ══════════════════ */
  (function () { const S = {};
    J.register({ n: 9, id: 'spiaca-krolewna', title: 'Śpiąca Królewna', emoji: '🌹', pl: 3, secrets: 1,
      intro: 'Od stu lat cały zamek śpi, a wokół wyrósł żywopłot z róż i cierni. Ciii… nie obudźcie strażników!',
      win: 'Dotarliście do zamku Śpiącej Królewny!', moral: 'Na wszystko przychodzi właściwy czas.',
      path: [[0, 0], [2, -9], [-2, -17], [-7, -24], [-5, -33], [1, -39], [6, -46], [4, -55], [0, -61]],
      mood: { zenith: 0x6a5aa8, horizon: 0xffc6c0, sun: [0xffc8a8, 1.25], sunPos: [-50, 20, -80], hemi: 0.75, skyLight: 0xffd8e8, groundLight: 0x3a3048, fog: [28, 150], fogColor: 0xf0c0c8,
        ground: 0xc0d8a0, ground2: 0xa8c490, trail: 'rgba(190,160,140,0.95)', pano: ['#e0b8d0', '#b898c0', '#8a7aa8'], castleSil: true, motes: { n: 500, col: 0xffd0e8, h: 4 }, fall: { n: 900, col: 0xff9ac0, speed: 0.5, size: 1.1 },
        fx: { grade: [1.05, 0.98, 1.0], myst: 0.3, rays: 1.0 } },
      nature: { count: 160, trees: [{ f: 'broadleaf', o: { leaf: [0.93, 0.6, 0.8] }, w: 2 }, { f: 'broadleaf', o: { leaf: [0.97, 0.5, 0.88] }, w: 1 }, { f: 'broadleaf', o: { leaf: [0.26, 0.6, 0.4] }, w: 2 }, { f: 'conifer', w: 1 }], flowerCols: [0xe8314a, 0xff8fb0, 0xffffff, 0xffd0e0] },
      layout(ctx) { secretLayout(ctx, S, 6, -1, 4.5, 13); ctx.keep(ctx.ahead(11), 11); ctx.keep(ctx.side(4, 1, 6), 3); },
      build(ctx) {
        const b = J.B; startSign(ctx, 'Zamek w różach');
        const roseBush = (s) => { const g = new THREE.Group(); const h = hedgeBlob(s || 1); h.material = b.mat(0x24502a, { flatShading: true, roughness: 0.95 }); g.add(h);
          for (let i = 0; i < 10; i++) { const a = R(0, 6.28), e = R(-0.3, 1.2), r = (s || 1) * 1.02; b.M(new THREE.SphereGeometry(0.1 * (s || 1), 8, 6), b.mat([0xd81e3a, 0xff6f91, 0xffffff][i % 3], { roughness: 0.5 }), Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r, g); } return g; };
        // zamek — cel, z pierścieniem żywopłotu z róż (z przejściem przy ścieżce)
        const c = castle({ roof: '#d4699a', wall: '#f6eee4' }); const cp = ctx.ahead(11.5); ctx.put(c, cp, true); ctx.goal(c, c.userData.depth / 2 + 2.6); J.L().goal.cam.y += 1.2;
        ctx.anim(t => c.traverse(o => { if (o.userData.flag) o.rotation.y = Math.sin(t * 2 + o.position.x) * 0.3; }));
        for (let i = 0; i < 26; i++) { const a = c.rotation.y + Math.PI * 0.25 + i / 26 * Math.PI * 1.5; const r = 9.5; const p = { x: cp.x + Math.sin(a) * r, z: cp.z + Math.cos(a) * r }; const rb = roseBush(R(0.9, 1.3)); rb.position.set(p.x, J.groundAt(p.x, p.z) + 0.8, p.z); scene.add(rb); }
        // śpiący strażnicy
        [[2, 1], [5, -1], [8, 1]].forEach(q => { const g = P.figure({ body: 0x5a6a8a, helmet: true, s: 1 }); ctx.put(g, ctx.side(q[0], q[1], 2.2), true); g.rotation.z = 0.35 * q[1]; g.position.y -= 0.1;
          b.M(new THREE.CylinderGeometry(0.02, 0.02, 2, 4), b.mat(0x8a8a90, { metalness: 0.7 }), 0.4, 0.9, 0.1, g).rotation.z = 0.5; P.zzz(g, 1.4);
          fun(g, () => { ctx.say('Strażnik chrapie: „Chrrr… pssss…” Śpi już sto lat!', 2600); ctx.tone([98, 110, 98], 'sawtooth', 0.5, 0.4); }, 1.8); });
        // altanka z kołowrotkiem
        const gz = new THREE.Group(), wm = b.mat(0xf4efe6); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; b.M(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 8), wm, Math.cos(a) * 1.6, 1.2, Math.sin(a) * 1.6, gz); }
        b.M(new THREE.ConeGeometry(2.1, 1.2, 6), b.tmat(J.TEX.tiles('#d4699a')), 0, 3.0, 0, gz); b.M(new THREE.CylinderGeometry(1.8, 1.8, 0.15, 6), b.mat(0xe8e0d4), 0, 0.07, 0, gz);
        const wheel = new THREE.Group(); wheel.position.set(0, 0.9, 0); gz.add(wheel); b.M(new THREE.TorusGeometry(0.45, 0.04, 6, 24), b.tmat(J.TEX.wood('#8a5a3a')), 0, 0, 0, wheel); for (let i = 0; i < 8; i++) { const sp = b.M(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 4), b.mat(0x8a5a3a), 0, 0, 0, wheel); sp.rotation.z = i / 8 * Math.PI; }
        b.M(new THREE.BoxGeometry(0.15, 0.9, 0.6), b.tmat(J.TEX.wood('#6a4a2a')), 0.2, 0.45, 0, gz);
        ctx.put(gz, ctx.side(4, 1, 6), true);
        fun(gz, () => { ctx.say('Kołowrotek z wrzecionem! Lepiej go nie dotykać — to przez niego cały zamek zasnął…', 3800); ctx.tone([J.NOTE.A, J.NOTE.C2, J.NOTE.E2, J.NOTE.A * 2], 'sine', 0.5, 0.15); const t0 = performance.now(); ctx.anim(() => { wheel.rotation.x = Math.min(1, (performance.now() - t0) / 3000) * 20; }); }, 3.6);
        // śpiące ptaszki na gałęziach
        for (let i = 0; i < 4; i++) { const bd = P.bird([0x88aaff, 0xffaa88][i % 2]); ctx.put(bd, ctx.side(1 + i * 2, i % 2 ? -1 : 1, 1.4), false); bd.position.y += 0.9; P.zzz(bd, 0.3); }
        // sekret: magiczna złota róża → ściana cierni rozstępuje się → zaczarowany ogród
        const golden = new THREE.Group(); b.M(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 4), b.mat(0x2a6a2a), 0, 0.25, 0, golden); for (let i = 0; i < 7; i++) { const p = b.M(new THREE.SphereGeometry(0.1, 8, 6), b.mat(0xffd34d, { metalness: 0.8, roughness: 0.2, emissive: 0x6a4000, emissiveIntensity: 0.5 }), Math.cos(i) * 0.07, 0.55 + (i % 3) * 0.03, Math.sin(i) * 0.07, golden); p.scale.set(1, 0.7, 0.6); }
        const thorns = new THREE.Group(); for (let i = -2; i <= 2; i++) { const rb = roseBush(0.9); rb.position.set(i * 0.8, 0.8 + Math.abs(i) * 0.1, 0); rb.children[0].material = b.mat(0x2a3a22, { flatShading: true }); thorns.add(rb); }
        secretBuild(ctx, S, { lock: thorns, wings: 'hedge', lockY: 2.2, item: { obj: golden, at: ctx.side(3, 1, 2.6), id: 'roza', icon: '🌹', name: 'Złota róża', text: 'Złota róża! Podobno ciernie rozstępują się przed nią same.' },
          locked: 'Gęste ciernie — ani kroku dalej. Może jakaś magiczna róża je przekona?', openText: 'Ciernie zakwitają i rozstępują się na boki!', secretText: 'Zaczarowany ogród, w którym czas się zatrzymał sto lat temu.',
          open: () => { const t0 = performance.now(); thorns.children.forEach((rb, i) => { rb.children[0].material = b.mat(0x2f6b34, { flatShading: true }); }); ctx.anim(() => { const k = Math.min(1, (performance.now() - t0) / 1400); thorns.children.forEach((rb, i) => { rb.position.x = (i - 2) * 0.8 + Math.sign(i - 2) * k * 1.8; }); }); },
          reward: () => { const f = fountain(); ctx.put(f, { x: S.spot.x + 2.8, z: S.spot.z }, false); return null; } });
      } });
  })();

  /* ══════════════════ 10. KOPCIUSZEK ══════════════════ */
  (function () { const S = {};
    J.register({ n: 10, id: 'kopciuszek', title: 'Kopciuszek', emoji: '👠', pl: 4, secrets: 1,
      intro: 'W pałacu trwa bal! Biała gołąbka z leszczyny pomoże Kopciuszkowi zdążyć na czas. Pospieszcie się, zanim wybije północ!',
      win: 'Zdążyliście na królewski bal!', moral: 'Dobre serce zawsze znajdzie pomoc.',
      path: [[0, 0], [-2, -9], [3, -16], [8, -22], [6, -31], [0, -37], [-5, -44], [-3, -53], [0, -60]],
      mood: { zenith: 0x1a2462, horizon: 0xd88e88, sun: [0xffa888, 0.75], sunPos: [60, 8, -80], hemi: 0.6, skyLight: 0x8a90d0, groundLight: 0x2a2040, ambient: [0x2a2a50, 0.45], fog: [24, 140], fogColor: 0x8a6a8a,
        ground: 0x98b890, ground2: 0x7a9a80, trail: 'rgba(200,190,170,0.95)', pano: ['#8a6a9a', '#5a4a7a', '#3a3460'], snowPeaks: false, castleSil: true, motes: { n: 500, col: 0xffd88a, h: 4 }, fx: { grade: [1.02, 0.97, 1.05], myst: 0.35, rays: 0, rim: 0.45 } },
      nature: { count: 150, trees: [{ f: 'broadleaf', o: { leaf: [0.3, 0.45, 0.34] }, w: 3 }, { f: 'conifer', o: { light: 0.3 }, w: 1 }], flowerCols: [0xffffff, 0xd8e0ff, 0xffe8a0], mush: 15 },
      layout(ctx) { secretLayout(ctx, S, 7, 1, 4.6, 13); ctx.keep(ctx.ahead(12), 12); ctx.keep(ctx.side(0, -1, 6), 3.5); ctx.keep(ctx.side(2, 1, 4), 3); },
      build(ctx) {
        const b = J.B; startSign(ctx, 'Na bal →');
        // latarnie wzdłuż drogi
        for (let i = 1; i < 9; i++) [-1, 1].forEach(s => { if ((i + (s > 0 ? 1 : 0)) % 2) return; const l = P.lantern(); ctx.put(l, ctx.side(i, s, 1.8, 2), false); });
        // dom macochy z kominkiem i popiołem
        const home = P.cottage({ w: 3.4, d: 2.8, roof: '#5a4a44', wall: '#d8ccb8', shutter: '#5a5a6a', win: 0xffb860 }); ctx.put(home, ctx.side(0, -1, 6.5), true);
        const ash = b.M(new THREE.SphereGeometry(0.5, 10, 6, 0, 6.3, 0, 1.4), b.mat(0x8a8480), 0, 0, 2.1, home); ash.scale.y = 0.35;
        const broom = b.M(new THREE.CylinderGeometry(0.02, 0.02, 1.4, 4), b.tmat(J.TEX.wood('#8a6a45')), 0.8, 0.7, 2.0, home); broom.rotation.z = 0.3;
        fun(home, () => { ctx.say('Kopciuszek musiał przebierać soczewicę z popiołu: „Dobre do garnuszka, złe do woreczka!”', 4200); ctx.tone([J.NOTE.C2, J.NOTE.D2, J.NOTE.C2, J.NOTE.A, J.NOTE.G], 'triangle', 0.25, 0.13); }, 3.8);
        // leszczyna z białymi gołąbkami
        const hz = JungleNature.broadleaf({ leaf: [0.24, 0.55, 0.42], h: 1.1 }); hz.scale.setScalar(1.5); const hp = ctx.side(2, 1, 4); ctx.put(hz, hp, false);
        P.flock(hp.x, J.groundAt(hp.x, hp.z) + 4.5, hp.z, 6, 0xffffff, 2.2);
        // pałac — cel; złoty pantofelek na schodach; fajerwerki
        const pal = palace({ roof: '#3a4a9a', win: 0xffe0a0, winI: 1.6 }); const pp = ctx.ahead(12); ctx.put(pal, pp, true); ctx.goal(pal, pal.userData.stairZ + 4);
        const slip = new THREE.Group(); const sh = b.M(new THREE.SphereGeometry(0.16, 14, 10), b.mat(0xffe27a, { metalness: 0.9, roughness: 0.15, emissive: 0x664400, emissiveIntensity: 0.4 }), 0, 0.1, 0, slip); sh.scale.set(0.7, 0.5, 1.6);
        b.M(new THREE.CylinderGeometry(0.03, 0.02, 0.18, 6), b.mat(0xffe27a, { metalness: 0.9 }), 0, 0.12, -0.2, slip);
        slip.position.set(1.2, 0.6 + 0.05, pal.userData.stairZ + 1.5); pal.add(slip);
        fun(slip, () => { ctx.say('Złoty pantofelek! Pasuje tylko na jedną jedyną stopę…', 3200); ctx.tone([J.NOTE.E2, J.NOTE.G2, 1046.5, J.NOTE.G2, J.NOTE.E2], 'sine', 0.4, 0.12); }, 0.6, true);
        const fw = []; for (let i = 0; i < 4; i++) { const g = new THREE.Group(); scene.add(g); const parts = []; for (let k = 0; k < 40; k++) { const s = glowSprite(['rgba(255,120,160,1)', 'rgba(255,220,100,1)', 'rgba(120,200,255,1)', 'rgba(180,255,140,1)'][i], 0.5); g.add(s); parts.push({ s, d: new THREE.Vector3(R(-1, 1), R(-1, 1), R(-1, 1)).normalize() }); } fw.push({ g, parts, ph: i * 1.7 }); }
        ctx.anim(t => fw.forEach((f, i) => { const k = ((t + f.ph) % 4) / 4; f.g.position.set(pp.x + (i - 1.5) * 6, J.groundAt(pp.x, pp.z) + 14 + i, pp.z - 4); f.parts.forEach(p => { p.s.position.copy(p.d).multiplyScalar(k * 5); p.s.position.y -= k * k * 2; p.s.material.opacity = k < 0.1 ? 0 : 1 - k; }); }));
        // sekret: orzech laskowy z leszczyny → złota brama ogrodu → taras balowy
        const nut = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), b.mat(0x9a6a3a, { roughness: 0.5, emissive: 0x3a2000, emissiveIntensity: 0.3 }));
        const gate = P.gate(1.7); gate.traverse(o => { if (o.isMesh) o.material = b.mat(0xe0c050, { metalness: 0.85, roughness: 0.25 }); });
        const sec = secretBuild(ctx, S, { lock: gate, gateCol: '#d0c0a0', item: { obj: nut, at: { x: hp.x + 1.6, z: hp.z + 0.8 }, y: 0.15, id: 'orzech', icon: '🌰', name: 'Orzech z leszczyny', text: 'Gołąbka zrzuciła z leszczyny złocisty orzech. W środku coś dzwoni…', hidden: true },
          locked: 'Złota brama ogrodu pałacowego. Otwiera się tylko przed kimś, komu pomogły ptaki z leszczyny…', openText: 'Orzech pęka, brama sama się otwiera — z ogrodu dobiega muzyka walca!', secretText: 'Taras balowy pod gwiazdami — tańczące światełka grają walca!',
          reward: () => () => { const ls = []; for (let i = 0; i < 24; i++) { const s = glowSprite(['rgba(255,220,140,1)', 'rgba(255,180,220,1)', 'rgba(180,220,255,1)'][i % 3], 0.6); scene.add(s); ls.push(s); }
            ctx.anim(t => ls.forEach((s, i) => { const a = t * 0.8 + i / 24 * 6.28, r = 2.5 + Math.sin(t * 1.6 + i) * 0.5; s.position.set(S.spot.x + Math.cos(a) * r, J.groundAt(S.spot.x, S.spot.z) + 1.2 + Math.sin(t * 2 + i) * 0.5, S.spot.z + Math.sin(a) * r); }));
            ctx.tone([J.NOTE.C2, J.NOTE.E2, J.NOTE.G2, J.NOTE.E2, J.NOTE.G2, J.NOTE.G2], 'triangle', 0.4, 0.28); } });
        fun(hz, () => { ctx.say('„Drzewko, drzewko, potrząśnij się i otrząśnij!” — gołąbka zrzuca złocisty orzech.', 3800); ctx.tone([J.NOTE.G2, J.NOTE.E2, J.NOTE.C2, J.NOTE.G], 'sine', 0.3, 0.12); sec.reveal(); }, 4.5, true);
      } });
  })();

  /* ══════════════════ 11. STOLICZKU, NAKRYJ SIĘ! ══════════════════ */
  (function () { const S = {};
    J.register({ n: 11, id: 'stoliczku', title: 'Stoliczku, nakryj się!', emoji: '🍗', pl: 3, secrets: 1,
      intro: 'Trzej bracia dostali czarodziejskie prezenty: stoliczek, który sam się nakrywa, osiołka sypiącego złotem i kij, który sam skacze. Ale nieuczciwy karczmarz…',
      win: 'Dotarliście do gospody „Pod Złotym Osiołkiem”!', moral: 'Uczciwość zawsze wychodzi na dobre.',
      path: [[0, 0], [3, -9], [1, -18], [-4, -25], [-4, -34], [1, -41], [6, -48], [4, -57], [0, -64]],
      mood: { zenith: 0x4a8ad6, horizon: 0xffe6b8, sun: [0xffe8c0, 1.35], sunPos: [-50, 35, -50], hemi: 0.8, fog: [36, 170], ground: 0xc8d890, ground2: 0xd8c878, trail: 'rgba(176,136,92,0.95)', pano: ['#d8c8b8', '#b0b8a8', '#8a9a78'], snowPeaks: false,
        motes: { n: 300, col: 0xffe8a0 }, fx: { grade: [1.05, 1.0, 0.94], myst: 0, rays: 0.7 } },
      nature: { count: 140, open: 9, trees: [{ f: 'broadleaf', o: { leaf: [0.1, 0.8, 0.5] }, w: 2 }, { f: 'broadleaf', o: { leaf: [0.2, 0.7, 0.45], fruit: 0xe8a020 }, w: 1 }, { f: 'broadleaf', o: { leaf: [0.25, 0.65, 0.42] }, w: 2 }], grassHSL: [0.2, 0.5, 0.42], flowerCols: [0xffd166, 0xffffff, 0xff8a3a] },
      layout(ctx) { secretLayout(ctx, S, 6, 1, 4.5, 12.5); ctx.pond(ctx.side(2, -1, 8), 4.2); ctx.keep(ctx.ahead(7), 8); ctx.keep(ctx.side(3, 1, 6), 4); ctx.keep(ctx.side(5, -1, 3), 1.6); },
      build(ctx) {
        const b = J.B; startSign(ctx, 'Gospoda →');
        // młyn wodny nad stawem
        const pp = ctx.side(2, -1, 8); P.water(pp.x, pp.z, 4.2); const mill = waterMill(); const mp = ctx.side(2, -1, 3.5); ctx.put(mill, { x: (mp.x + pp.x) / 2, z: (mp.z + pp.z) / 2 }, true);
        for (let i = 0; i < 3; i++) { const d = P.bird(0xffffff); d.position.set(pp.x + R(-2, 2), J.L().waterY + 0.1, pp.z + R(-2, 2)); scene.add(d); const ph = R(0, 6); ctx.anim(t => { d.position.x = pp.x + Math.cos(t * 0.2 + ph) * 2.5; d.position.z = pp.z + Math.sin(t * 0.2 + ph) * 2.5; d.rotation.y = -(t * 0.2 + ph); }); }
        // złoty osiołek na pastwisku (sypie złotem i gubi klucz)
        const pad = ctx.side(3, 1, 6); P.fence([{ x: pad.x - 3, z: pad.z - 3 }, { x: pad.x + 3, z: pad.z - 3 }, { x: pad.x + 3, z: pad.z + 3 }, { x: pad.x - 3, z: pad.z + 3 }, { x: pad.x - 3, z: pad.z - 3 }]);
        const dk = donkey(0xc8a040); dk.traverse(o => { if (o.isMesh && o.material.color && o.material.color.getHex() === 0xc8a040) o.material = b.mat(0xd8b040, { metalness: 0.6, roughness: 0.35 }); }); ctx.put(dk, pad, true);
        // kij w worku
        const sack = new THREE.Group(); const sk = b.M(new THREE.SphereGeometry(0.4, 12, 10), b.mat(0xb89a6a, { roughness: 1 }), 0, 0.35, 0, sack); sk.scale.y = 1.2; const stick = b.M(new THREE.CylinderGeometry(0.05, 0.06, 1.3, 6), b.tmat(J.TEX.wood('#7a5534')), 0, 0.9, 0, sack);
        ctx.put(sack, ctx.side(5, -1, 3), true);
        fun(sack, () => { ctx.say('„Kiju, z worka!” — kij wyskakuje i tańczy po łące!', 3000); ctx.tone([J.NOTE.C, J.NOTE.G, J.NOTE.C, J.NOTE.G, J.NOTE.C2], 'square', 0.12, 0.1); const t0 = performance.now(); ctx.anim(() => { const k = (performance.now() - t0) / 2500; if (k > 1) { stick.position.set(0, 0.9, 0); stick.rotation.set(0, 0, 0); return; } stick.position.set(Math.sin(k * 20) * 0.6, 0.9 + Math.abs(Math.sin(k * 14)) * 1.2, Math.cos(k * 20) * 0.6); stick.rotation.z = k * 30; }); }, 1.8);
        // gospoda — cel, z szyldem i czarodziejskim stoliczkiem
        const inn = P.cottage({ w: 5, d: 3.4, h: 2.6, rh: 1.8, roof: '#8a4a32', wall: '#f2e6cc', shutter: '#7a3a2a' }); ctx.put(inn, ctx.ahead(7.5), true); ctx.goal(inn, inn.userData.doorZ + 2.4);
        const sign = P.signpost('Pod Złotym Osiołkiem', '#e8c870'); sign.position.set(2.2, 0, 2.2); inn.add(sign);
        const tbl = new THREE.Group(), tw = b.tmat(J.TEX.wood('#8a5a32')); b.M(new THREE.BoxGeometry(1.6, 0.08, 1.0), tw, 0, 0.8, 0, tbl); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(c => b.M(new THREE.BoxGeometry(0.08, 0.8, 0.08), tw, c[0] * 0.7, 0.4, c[1] * 0.42, tbl));
        const feast = new THREE.Group(); feast.visible = false; tbl.add(feast); b.M(new THREE.BoxGeometry(1.5, 0.02, 0.9), b.mat(0xffffff), 0, 0.85, 0, feast);
        for (let i = 0; i < 4; i++) { b.M(new THREE.CylinderGeometry(0.14, 0.12, 0.03, 16), b.mat(0xf4f4f4), -0.5 + i * 0.33, 0.87, 0.25, feast); }
        const roast = b.M(new THREE.SphereGeometry(0.2, 12, 10), b.mat(0xa85a2a, { roughness: 0.4 }), 0, 0.98, -0.1, feast); roast.scale.set(1.3, 0.8, 1);
        for (let i = 0; i < 6; i++) b.M(new THREE.SphereGeometry(0.06, 8, 6), b.mat([0xd83a2a, 0xffc030, 0x7ac030][i % 3]), 0.45 + R(-0.1, 0.1), 0.92, -0.15 + R(-0.1, 0.1), feast);
        [-0.6, 0.6].forEach(x => { b.M(new THREE.CylinderGeometry(0.03, 0.03, 0.25, 6), b.mat(0xfff8e0), x, 1.0, -0.2, feast); const f = glowSprite('rgba(255,200,100,1)', 0.4); f.position.set(x, 1.17, -0.2); feast.add(f); });
        const ip = inn.position, ry = inn.rotation.y; tbl.position.set(ip.x + Math.sin(ry) * 3.4 - Math.cos(ry) * 1.8, J.groundAt(ip.x, ip.z), ip.z + Math.cos(ry) * 3.4 + Math.sin(ry) * 1.8); tbl.rotation.y = ry; scene.add(tbl);
        fun(tbl, () => { feast.visible = !feast.visible; ctx.say(feast.visible ? '„Stoliczku, nakryj się!” — i na stole pojawia się uczta!' : 'Stoliczek sam się sprząta. Do następnego razu!', 3000); ctx.tone(feast.visible ? [J.NOTE.C2, J.NOTE.E2, J.NOTE.G2, 1046.5] : [J.NOTE.G2, J.NOTE.E2, J.NOTE.C2], 'triangle', 0.3, 0.1); }, 1.6, true);
        // sekret: osiołek "Bricklebrit!" sypie złotem i klucz → wrota stodoły → sad z prasą do jabłek
        const barnGate = P.gate(1.8, '#8a3a2a');
        const sec = secretBuild(ctx, S, { lock: barnGate, gateCol: '#8a3a2a', item: { obj: P.key(), at: { x: pad.x + 1.2, z: pad.z + 0.6 }, y: 0.05, id: 'klucz', icon: '🗝️', name: 'Klucz od stodoły', text: 'Wśród złotych monet był też klucz od stodoły!', hidden: true },
          locked: 'Wrota stodoły zamknięte. Może osiołek coś wie…', openText: 'Wrota stodoły otwarte — za nimi sad!', secretText: 'Sad za stodołą — skrzynia uczciwie zarobionych dukatów.',
          reward: () => { const barn = P.cottage({ w: 4, d: 3, h: 2.4, roof: '#7a3a2a', wall: '#9a3a2a', smoke: false, chimney: false }); ctx.put(barn, { x: S.spot.x + 3.2, z: S.spot.z - 1 }, true); return null; } });
        const coins = []; for (let i = 0; i < 30; i++) { const c = b.M(new THREE.CylinderGeometry(0.06, 0.06, 0.015, 10), b.mat(0xffd34d, { metalness: 0.9, roughness: 0.2 }), 0, -10, 0, scene); coins.push(c); }
        fun(dk, () => { ctx.say('„Bricklebrit!” — osiołek kicha złotymi monetami… a wśród nich coś brzęknęło!', 3800); ctx.tone([1046.5, 1318.5, 1568, 1318.5, 1046.5, 1568, 2093], 'sine', 0.2, 0.06); sec.reveal();
          const t0 = performance.now(); coins.forEach(c => { c.userData.v = new THREE.Vector3(R(-1.5, 1.5), R(2, 4), R(-1.5, 1.5)); }); ctx.anim(() => { const k = (performance.now() - t0) / 1000; coins.forEach(c => { const y = 1.4 + c.userData.v.y * k - 4.9 * k * k; c.position.set(dk.position.x + c.userData.v.x * k, Math.max(J.groundAt(dk.position.x, dk.position.z) + 0.02, dk.position.y + y), dk.position.z + c.userData.v.z * k); c.rotation.x = k * 8; }); }); }, 2.4, true);
      } });
  })();

  /* ══════════════════ 12. GWIAZDKOWE TALARY ══════════════════ */
  (function () { const S = {};
    J.register({ n: 12, id: 'talary', title: 'Gwiazdkowe talary', emoji: '⭐', pl: 4, secrets: 1,
      intro: 'Dobra dziewczynka oddała innym wszystko, co miała. W nocy na polanę zaczęły spadać gwiazdy — i zamieniały się w srebrne talary…',
      win: 'Dotarliście na Gwiezdną Polanę!', moral: 'Kto dzieli się z innymi, ten zostaje obdarowany.',
      path: [[0, 0], [3, -9], [0, -17], [-5, -24], [-3, -33], [3, -39], [7, -47], [4, -56], [0, -63]],
      mood: { zenith: 0x030820, horizon: 0x18285a, night: true, sun: [0x9ab0ff, 0.55], sunPos: [40, 45, -70], hemi: 0.45, skyLight: 0x6a80c8, groundLight: 0x0a1020, ambient: [0x1a2a50, 0.6], fog: [20, 120], fogColor: 0x16244e,
        ground: 0x6a8aa0, ground2: 0x5a7890, trail: 'rgba(150,150,170,0.9)', pano: ['#1e2a5a', '#162048', '#0e1636'], snowPeaks: false, motes: { n: 900, col: 0xdce8ff, h: 5, size: 1.1 }, fall: { n: 400, col: 0xffe28a, speed: 0.35, size: 1.3 }, mist: 0.18, mistCol: 0x8aa0d0,
        fx: { grade: [1.0, 1.0, 1.08], myst: 0.5, rays: 0, rim: 0.25 } },
      nature: { count: 130, open: 9, trees: [{ f: 'conifer', o: { light: 0.3 }, w: 2 }, { f: 'broadleaf', o: { leaf: [0.4, 0.3, 0.32], bark: 0xeae6e0 }, w: 2 }], glowMush: true, mush: 45, mushCol: 0x8ab8ff, flowerCols: [0xffffff, 0xbad0ff, 0xfff0b0], grassHSL: [0.4, 0.3, 0.3], relief: 1.2 },
      layout(ctx) { secretLayout(ctx, S, 6, -1, 4.5, 13); ctx.hill(S.spot, 9, 4); ctx.keep(ctx.ahead(7), 8); ctx.keep(ctx.side(0, 1, 3), 1.4); },
      build(ctx) {
        const b = J.B; startSign(ctx, 'Gwiezdna Polana');
        const girl = P.figure({ body: 0xf0ece4, skin: 0xf2d0b0, s: 0.85 }); ctx.put(girl, ctx.side(0, 1, 3), true);
        fun(girl, () => { ctx.say('Dziewczynka: „Oddałam chlebek głodnemu, czapeczkę zmarzniętemu dziecku… ale gwiazdy świecą dla wszystkich!”', 4500); ctx.tone([J.NOTE.E2, J.NOTE.D2, J.NOTE.C2, J.NOTE.D2, J.NOTE.E2], 'sine', 0.45, 0.2); }, 1.7, true);
        // srebrne talary błyszczą w trawie
        for (let i = 0; i < 26; i++) { const p = ctx.side(Math.floor(R(1, 8)), Math.random() < 0.5 ? -1 : 1, R(1.4, 4), R(-3, 3)); const c = b.M(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 14), b.mat(0xe8eef8, { metalness: 0.95, roughness: 0.15, emissive: 0x404858, emissiveIntensity: 0.5 }), p.x, J.groundAt(p.x, p.z) + 0.05, p.z, scene); c.rotation.x = R(-0.4, 0.4);
          const g = glowSprite('rgba(220,235,255,0.8)', 0.6); g.position.copy(c.position); g.position.y += 0.1; scene.add(g); const ph = R(0, 6); ctx.anim(t => { g.material.opacity = 0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(t * 2 + ph), 4); });
          const nt = [1046.5, 1174.7, 1318.5, 1568, 1760][i % 5]; fun(c, () => { ctx.tone([nt, nt * 1.5], 'sine', 0.5, 0.06); c.visible = false; g.visible = false; }, 0.3); }
        // spadające gwiazdy (smugi)
        const shoot = []; for (let i = 0; i < 3; i++) { const s = glowSprite('rgba(255,240,200,1)', 1.4); scene.add(s); shoot.push({ s, ph: i * 2.3 }); }
        ctx.anim(t => shoot.forEach((q, i) => { const k = ((t * 0.25 + q.ph) % 3) / 3; const c = camera.position; q.s.position.set(c.x - 30 + k * 70 + i * 10, 40 - k * 25, c.z - 60 - i * 10); q.s.material.opacity = k < 0.6 ? Math.sin(k / 0.6 * Math.PI) : 0; }));
        // Gwiezdna Polana — kamienny krąg z wielką gwiazdą (cel)
        const glade = new THREE.Group(); glade.add(standingStones(9, 4.5)); const star = bigStar(); star.position.y = 4.5; glade.add(star); const sg = glowSprite('rgba(255,225,140,1)', 7); sg.position.y = 4.6; glade.add(sg);
        const gp = ctx.ahead(7.5); ctx.put(glade, gp, true); ctx.goal(glade, 4.8); J.L().goal.look.y += 1.5;
        ctx.anim(t => { star.rotation.y = Math.sin(t * 0.5) * 0.5; star.position.y = 4.5 + Math.sin(t) * 0.2; sg.material.opacity = 0.7 + 0.3 * Math.sin(t * 1.3); });
        fun(star, () => { ctx.say('Gwiazda dzwoni jak srebrny dzwoneczek… i spada deszcz gwiazdkowych talarów!', 3500); ctx.tone([1046.5, 1318.5, 1568, 2093, 1568, 1318.5, 1046.5], 'sine', 0.6, 0.12); }, 6);
        // sekret: spadła gwiazdka → stara brama z runami → wzgórze z gwiazdozbiorem
        const fallen = bigStar(0xfff0a0); fallen.scale.setScalar(0.25); const fg = new THREE.Group(); fg.add(fallen); fallen.position.y = 0.35; const fgl = glowSprite('rgba(255,230,150,1)', 1.6); fgl.position.y = 0.35; fg.add(fgl);
        const arch = P.stoneArch(2.2, 3.0, '#6a7088'); const runes = []; for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; const r = b.M(new THREE.CircleGeometry(0.1, 6), b.mat(0x3a4058, { emissive: 0x88b0ff, emissiveIntensity: 0 }), Math.cos(a) * 1.1, 1.9 + Math.sin(a) * 1.1, 0.37, arch); runes.push(r); }
        secretBuild(ctx, S, { lock: arch, wings: false, lockY: 3.4, item: { obj: fg, at: ctx.side(2, 1, 3.2), id: 'gwiazdka', icon: '🌟', name: 'Spadła gwiazdka', text: 'Mała gwiazdka spadła prosto w trawę! Ciepła i dzwoniąca…' },
          locked: 'Stara kamienna brama z wygasłymi runami. Czeka na światło gwiazdy…', openText: 'Gwiazdka rozpala runy — brama prowadzi na wzgórze!', secretText: 'Wzgórze Gwiazdozbioru — z gwiazd ułożyła się na niebie lutnia!',
          open: () => { runes.forEach((r, i) => setTimeout(() => { r.material = b.emis(0x9ac0ff, 2); ctx.tone([523.3 * Math.pow(2, i / 7)], 'sine', 0.4); }, i * 140)); },
          reward: () => () => { const pts = [[0, 0], [1.2, 0.8], [2.4, 0.4], [3.2, 1.6], [2.2, 2.6], [1.0, 2.2], [0, 0]]; const base = new THREE.Vector3(S.spot.x - 4, J.groundAt(S.spot.x, S.spot.z) + 14, S.spot.z - 8);
            pts.forEach((p, i) => { const s = glowSprite('rgba(220,235,255,1)', 1.2); s.position.set(base.x + p[0] * 2.4, base.y + p[1] * 2.4, base.z); scene.add(s); if (i) { const a = pts[i - 1]; const ln = b.M(new THREE.CylinderGeometry(0.03, 0.03, Math.hypot(p[0] - a[0], p[1] - a[1]) * 2.4, 4), b.emis(0x9ac0ff, 1.2), base.x + (p[0] + a[0]) * 1.2, base.y + (p[1] + a[1]) * 1.2, base.z, scene); ln.rotation.z = -Math.atan2(p[0] - a[0], p[1] - a[1]); } }); } });
      } });
  })();
})();
