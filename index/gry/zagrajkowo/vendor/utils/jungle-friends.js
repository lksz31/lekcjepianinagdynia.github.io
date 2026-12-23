/* ══ Dżungla Muzyczna 3D — leśni przyjaciele, którzy dołączają do nas po każdej zagadce ══
   Miękkie, „pluszowe” zwierzątka w tym samym stylu co kotek i piesek: materiał z połyskiem (sheen),
   duże oczy z błyskiem, rumieńce, mruganie, machanie ogonkiem, łapki ruszające się w marszu.
   window.JungleFriends.list — kolejność, w jakiej dołączają; używane też na ekranie startowym. */
(function () {
  'use strict';
  function ready(cb) { if (window.THREE) cb(); else setTimeout(() => ready(cb), 50); }
  ready(function () {
    const T = THREE;
    const soft = (c, o) => new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: 0.62, sheen: 0.7, sheenRoughness: 0.5, sheenColor: new T.Color(0xffffff) }, o || {}));
    const gloss = c => new T.MeshPhysicalMaterial({ color: c, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.1 });
    const M = (geo, mat, x, y, z, p) => { const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; if (p) p.add(m); return m; };
    const S = (r, w, h) => new T.SphereGeometry(r, w || 18, h || 14);
    const W = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.25 }), BLK = gloss(0x141014), HI = new T.MeshBasicMaterial({ color: 0xffffff });
    const BLUSH = new T.MeshBasicMaterial({ color: 0xff8fa8, transparent: true, opacity: 0.45, depthWrite: false });

    /* oczko: białko, tęczówka, źrenica, dwa błyski; zwraca grupę z powieką do mrugania */
    function eye(p, x, y, z, s, iris, ry) {
      const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry || 0; p.add(g);
      M(S(0.05 * s), W, 0, 0, 0, g).scale.set(1, 1.15, 0.6);
      M(S(0.038 * s), gloss(iris || 0x3a2614), 0, -0.004 * s, 0.022 * s, g).scale.set(1, 1.15, 0.5);
      M(S(0.022 * s), BLK, 0, -0.005 * s, 0.034 * s, g).scale.set(1, 1.2, 0.4);
      M(S(0.011 * s, 8, 6), HI, 0.012 * s, 0.018 * s, 0.045 * s, g);
      M(S(0.005 * s, 6, 5), HI, -0.012 * s, -0.012 * s, 0.045 * s, g);
      return g;
    }
    function blush(p, x, y, z, s) { [-1, 1].forEach(k => { const b = M(new T.CircleGeometry(0.03 * s, 14), BLUSH, k * x, y, z, p); b.rotation.y = k * 0.5; }); }
    function tube(pts, r0, r1, mat) {
      const c = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(q[0], q[1], q[2]))), g = new T.TubeGeometry(c, 16, 1, 10), pos = g.attributes.position, n = new T.Vector3();
      for (let i = 0; i < pos.count; i++) { const seg = Math.floor(i / 11), t = seg / 16, cp = c.getPointAt(t), r = r0 + (r1 - r0) * t; n.set(pos.getX(i), pos.getY(i), pos.getZ(i)).sub(cp).normalize(); pos.setXYZ(i, cp.x + n.x * r, cp.y + n.y * r, cp.z + n.z * r); }
      g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.castShadow = true; return m;
    }
    /* wspólna animacja: mruganie, ogonek, uszka, łapki w marszu, oddech */
    function animate(g, o) {
      let lx = null, lz = null, sp = 0, bt = Math.random() * 3;
      const body = o.body;
      body.onBeforeRender = function () {
        const t = performance.now() / 1000;
        const wp = g.getWorldPosition(new T.Vector3());
        if (lx !== null) { const d = Math.hypot(wp.x - lx, wp.z - lz); sp += (Math.min(1, d * 25) - sp) * 0.2; } lx = wp.x; lz = wp.z;
        (o.legs || []).forEach((l, i) => { l.rotation.x = Math.sin(t * 13 + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI : 0)) * 0.6 * sp; });
        if (o.tail) o.tail.rotation[o.tailAxis || 'y'] = Math.sin(t * (6 + sp * 6)) * (o.tailAmp || 0.35);
        (o.ears || []).forEach((e, i) => { e.rotation.z = (i ? -1 : 1) * (o.earBase || 0) + Math.sin(t * 2.3 + i) * 0.05 + (Math.sin(t * 0.7 + i * 2) > 0.97 ? 0.25 : 0); });
        (o.wings || []).forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (0.2 + Math.sin(t * (o.flies ? 14 : 3)) * (o.flies ? 0.7 : 0.1)); });
        bt -= 1 / 60; const blink = bt < 0.12 ? 0.1 : 1; if (bt < 0) bt = 2 + Math.random() * 3;
        (o.eyes || []).forEach(e => { e.scale.y = blink; });
        body.scale.y = (o.by || 1) * (1 + Math.sin(t * 2.2) * 0.02);
        if (o.head) o.head.rotation.z = Math.sin(t * 1.3) * 0.06;
      };
    }
    function legsOf(g, mat, xs, zs, y, r, h) {
      const legs = []; xs.forEach(x => zs.forEach(z => { const p = new T.Group(); p.position.set(x, y, z); g.add(p); M(new T.CapsuleGeometry(r, h, 4, 8), mat, 0, -h / 2 - r * 0.4, 0, p); legs.push(p); })); return legs;
    }

    /* ── jeżyk ── */
    function hedgehog() {
      const g = new T.Group(), sp = soft(0x7a5a40), face = soft(0xf0dcc0);
      const body = M(S(0.2), sp, 0, 0.2, -0.02, g); body.scale.set(1, 0.85, 1.15);
      const spikes = new T.InstancedMesh(new T.ConeGeometry(0.022, 0.12, 5), soft(0x5a3e2a), 70), m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
      for (let i = 0; i < 70; i++) { const a = Math.random() * Math.PI * 2, e = Math.random() * 1.2 - 0.1, n = new T.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e) + 0.15, Math.sin(a) * Math.cos(e) - 0.35).normalize(); if (n.z > 0.55) continue;
        q.setFromUnitVectors(up, n); m4.compose(new T.Vector3(n.x * 0.19, 0.2 + n.y * 0.17, -0.02 + n.z * 0.22), q, new T.Vector3(1, 1, 1)); spikes.setMatrixAt(i, m4); }
      g.add(spikes);
      const head = new T.Group(); head.position.set(0, 0.2, 0.17); g.add(head);
      M(S(0.12), face, 0, 0, 0, head).scale.set(1, 0.9, 1.1);
      const sn = M(new T.ConeGeometry(0.06, 0.12, 12), face, 0, -0.02, 0.12, head); sn.rotation.x = Math.PI / 2;
      M(S(0.025), BLK, 0, -0.02, 0.185, head);
      const eyes = [-1, 1].map(k => eye(head, k * 0.055, 0.035, 0.085, 0.8, 0x2a1a10, k * 0.3)); blush(head, 0.075, -0.01, 0.09, 1);
      const ears = [-1, 1].map(k => M(S(0.03), face, k * 0.08, 0.08, 0.02, head));
      const legs = legsOf(g, soft(0x5a3e2a), [-0.09, 0.09], [0.09, -0.09], 0.1, 0.025, 0.05);
      animate(g, { body, eyes, ears, legs, head, by: 0.85 }); g.scale.setScalar(1.05); return g;
    }
    /* ── lisek ── */
    function fox() {
      const g = new T.Group(), or = soft(0xe6782e), wh = soft(0xfff4e8), dk = soft(0x3a2418);
      const body = M(new T.CapsuleGeometry(0.11, 0.16, 6, 12), or, 0, 0.22, 0, g); body.rotation.x = Math.PI / 2;
      M(S(0.09), wh, 0, 0.2, 0.08, g).scale.set(0.9, 0.9, 0.8);
      const head = new T.Group(); head.position.set(0, 0.36, 0.13); g.add(head);
      M(S(0.12), or, 0, 0, 0, head).scale.set(1.1, 0.95, 1);
      const sn = M(new T.ConeGeometry(0.06, 0.13, 12), wh, 0, -0.03, 0.12, head); sn.rotation.x = Math.PI / 2;
      M(S(0.022), BLK, 0, -0.03, 0.19, head);
      [-1, 1].forEach(k => M(S(0.06), wh, k * 0.06, -0.04, 0.05, head).scale.set(1, 0.8, 1));
      const eyes = [-1, 1].map(k => eye(head, k * 0.055, 0.03, 0.085, 0.85, 0x6a3a10, k * 0.25)); blush(head, 0.08, -0.02, 0.08, 1);
      const ears = [-1, 1].map(k => { const e = new T.Group(); e.position.set(k * 0.07, 0.09, -0.01); head.add(e); M(new T.ConeGeometry(0.045, 0.11, 10), or, 0, 0.05, 0, e); M(new T.ConeGeometry(0.03, 0.07, 10), dk, 0, 0.07, 0.012, e); return e; });
      const tail = new T.Group(); tail.position.set(0, 0.24, -0.16); g.add(tail);
      tail.add(tube([[0, 0, 0], [0, 0.06, -0.12], [0, 0.14, -0.2]], 0.05, 0.075, or)); M(S(0.07), wh, 0, 0.15, -0.21, tail);
      const legs = legsOf(g, dk, [-0.06, 0.06], [0.08, -0.08], 0.14, 0.025, 0.09);
      animate(g, { body, eyes, ears, legs, tail, head, earBase: 0.15 }); return g;
    }
    /* ── wiewiórka ── */
    function squirrel() {
      const g = new T.Group(), rd = soft(0xc0642c), cr = soft(0xf6e2c4);
      const body = M(S(0.11), rd, 0, 0.2, 0, g); body.scale.set(0.9, 1.15, 0.9);
      M(S(0.075), cr, 0, 0.19, 0.06, g).scale.set(0.9, 1.1, 0.6);
      const head = new T.Group(); head.position.set(0, 0.36, 0.03); g.add(head);
      M(S(0.1), rd, 0, 0, 0, head);
      M(S(0.05), cr, 0, -0.03, 0.07, head).scale.set(1.2, 0.8, 0.8); M(S(0.016), BLK, 0, -0.01, 0.105, head);
      const eyes = [-1, 1].map(k => eye(head, k * 0.045, 0.025, 0.07, 0.8, 0x2a1408, k * 0.3)); blush(head, 0.065, -0.02, 0.07, 0.9);
      const ears = [-1, 1].map(k => { const e = M(new T.ConeGeometry(0.03, 0.08, 8), rd, k * 0.055, 0.09, 0, head); return e; });
      const tail = new T.Group(); tail.position.set(0, 0.12, -0.08); g.add(tail);
      tail.add(tube([[0, 0, 0], [0, 0.12, -0.12], [0, 0.3, -0.08], [0, 0.36, 0.02]], 0.04, 0.085, rd));
      const legs = legsOf(g, rd, [-0.05, 0.05], [0.04], 0.1, 0.025, 0.06);
      animate(g, { body, eyes, ears, legs, tail, head, tailAxis: 'x', tailAmp: 0.18, by: 1.15 }); return g;
    }
    /* ── króliczek ── */
    function bunny() {
      const g = new T.Group(), wh = soft(0xfaf6f2), pk = soft(0xffb6c8);
      const body = M(S(0.13), wh, 0, 0.17, 0, g); body.scale.set(1, 1.05, 1.1);
      const head = new T.Group(); head.position.set(0, 0.34, 0.06); g.add(head);
      M(S(0.11), wh, 0, 0, 0, head).scale.set(1.05, 0.95, 1);
      M(S(0.02), pk, 0, -0.02, 0.105, head);
      const eyes = [-1, 1].map(k => eye(head, k * 0.05, 0.02, 0.08, 0.85, 0x6a2a3a, k * 0.3)); blush(head, 0.07, -0.03, 0.08, 1);
      const ears = [-1, 1].map(k => { const e = new T.Group(); e.position.set(k * 0.045, 0.08, -0.01); head.add(e); M(new T.CapsuleGeometry(0.03, 0.14, 4, 10), wh, 0, 0.09, 0, e); M(new T.CapsuleGeometry(0.016, 0.11, 4, 8), pk, 0, 0.09, 0.016, e); return e; });
      const tail = M(S(0.05), wh, 0, 0.15, -0.14, g);
      const legs = legsOf(g, wh, [-0.06, 0.06], [0.07], 0.07, 0.03, 0.03);
      animate(g, { body, eyes, ears, legs, tail, head, earBase: 0.12, tailAxis: 'z', tailAmp: 0.2 }); return g;
    }
    /* ── sówka (lata nad ziemią) ── */
    function owl() {
      const g = new T.Group(), br = soft(0x8a6a4c), cr = soft(0xf2e2c6), ye = 0xffb92e;
      const body = M(S(0.14), br, 0, 0.2, 0, g); body.scale.set(1, 1.15, 0.95);
      M(S(0.1), cr, 0, 0.17, 0.06, g).scale.set(1, 1.1, 0.6);
      const head = new T.Group(); head.position.set(0, 0.36, 0.01); g.add(head);
      M(S(0.12), br, 0, 0, 0, head).scale.set(1.1, 0.95, 1);
      [-1, 1].forEach(k => M(S(0.055), cr, k * 0.05, 0.0, 0.08, head).scale.set(1, 1, 0.5));
      const eyes = [-1, 1].map(k => eye(head, k * 0.05, 0.005, 0.1, 1.05, ye, k * 0.15));
      const bk = M(new T.ConeGeometry(0.02, 0.05, 8), soft(0xe8a030), 0, -0.04, 0.11, head); bk.rotation.x = Math.PI / 2 + 0.4;
      const ears = [-1, 1].map(k => { const e = M(new T.ConeGeometry(0.03, 0.08, 8), br, k * 0.08, 0.1, 0, head); e.rotation.z = -k * 0.3; return e; });
      const wings = [-1, 1].map(k => { const w = new T.Group(); w.position.set(k * 0.12, 0.25, -0.01); g.add(w); M(S(0.09), br, k * 0.04, -0.04, 0, w).scale.set(0.35, 1, 0.7); return w; });
      animate(g, { body, eyes, ears, wings, head, flies: true, by: 1.15 }); g.userData.flies = true; return g;
    }
    /* ── kaczuszka ── */
    function duckling() {
      const g = new T.Group(), ye = soft(0xffd84a), or = soft(0xff9a2e);
      const body = M(S(0.13), ye, 0, 0.15, 0, g); body.scale.set(1, 0.9, 1.2);
      const tail = M(new T.ConeGeometry(0.05, 0.1, 10), ye, 0, 0.2, -0.16, g); tail.rotation.x = -2.2;
      const head = new T.Group(); head.position.set(0, 0.32, 0.08); g.add(head);
      M(S(0.1), ye, 0, 0, 0, head);
      const bk = M(S(0.05), or, 0, -0.025, 0.09, head); bk.scale.set(1.2, 0.45, 1.1);
      const eyes = [-1, 1].map(k => eye(head, k * 0.045, 0.025, 0.075, 0.75, 0x141014, k * 0.35)); blush(head, 0.065, -0.01, 0.07, 0.9);
      const wings = [-1, 1].map(k => { const w = new T.Group(); w.position.set(k * 0.12, 0.17, 0); g.add(w); M(S(0.07), ye, k * 0.02, 0, 0, w).scale.set(0.35, 0.7, 1); return w; });
      const legs = legsOf(g, or, [-0.05, 0.05], [0.02], 0.06, 0.018, 0.03);
      animate(g, { body, eyes, wings, legs, tail, head, tailAxis: 'z', tailAmp: 0.3, by: 0.9 }); return g;
    }
    /* ── sarenka ── */
    function fawn() {
      const g = new T.Group(), br = soft(0xb87a48), wh = soft(0xfff4e6), dk = soft(0x3a2618);
      const body = M(new T.CapsuleGeometry(0.1, 0.2, 6, 12), br, 0, 0.32, 0, g); body.rotation.x = Math.PI / 2;
      for (let i = 0; i < 7; i++) M(S(0.016, 8, 6), wh, (i % 2 ? 0.06 : -0.06) + (Math.random() - 0.5) * 0.03, 0.4, -0.12 + i * 0.04, g);   // białe kropki na grzbiecie
      const head = new T.Group(); head.position.set(0, 0.52, 0.16); g.add(head);
      M(S(0.09), br, 0, 0, 0, head).scale.set(1, 1, 1.1);
      const sn = M(S(0.05), wh, 0, -0.03, 0.08, head); sn.scale.set(1, 0.8, 1.1); M(S(0.018), BLK, 0, -0.02, 0.13, head);
      const eyes = [-1, 1].map(k => eye(head, k * 0.05, 0.02, 0.065, 0.9, 0x2a1408, k * 0.4)); blush(head, 0.065, -0.02, 0.06, 0.9);
      const ears = [-1, 1].map(k => { const e = new T.Group(); e.position.set(k * 0.07, 0.06, -0.02); head.add(e); const m = M(S(0.045), br, k * 0.04, 0.02, 0, e); m.scale.set(1.4, 0.6, 0.4); return e; });
      M(new T.CylinderGeometry(0.035, 0.05, 0.14, 10), br, 0, 0.45, 0.13, g).rotation.x = -0.5;
      const tail = M(S(0.03), wh, 0, 0.36, -0.2, g);
      const legs = legsOf(g, br, [-0.05, 0.05], [0.12, -0.12], 0.27, 0.02, 0.2);
      legs.forEach(l => M(S(0.022), dk, 0, -0.27, 0, l));
      animate(g, { body, eyes, ears, legs, tail, head, tailAxis: 'x', tailAmp: 0.3, earBase: 0.1 }); g.scale.setScalar(0.9); return g;
    }
    /* ── myszka ── */
    function mouse() {
      const g = new T.Group(), gr = soft(0xb8b0ac), pk = soft(0xffb0c0);
      const body = M(S(0.1), gr, 0, 0.11, 0, g); body.scale.set(1, 0.95, 1.3);
      const head = new T.Group(); head.position.set(0, 0.16, 0.12); g.add(head);
      M(S(0.075), gr, 0, 0, 0, head).scale.set(1, 0.95, 1.15);
      M(S(0.016), pk, 0, -0.005, 0.095, head);
      const eyes = [-1, 1].map(k => eye(head, k * 0.035, 0.02, 0.06, 0.65, 0x141014, k * 0.35)); blush(head, 0.05, -0.01, 0.06, 0.8);
      const ears = [-1, 1].map(k => { const e = new T.Group(); e.position.set(k * 0.055, 0.06, -0.01); head.add(e); M(S(0.04), gr, 0, 0.02, 0, e).scale.set(1, 1, 0.35); M(S(0.028), pk, 0, 0.02, 0.008, e).scale.set(1, 1, 0.3); return e; });
      const tail = new T.Group(); tail.position.set(0, 0.08, -0.12); g.add(tail); tail.add(tube([[0, 0, 0], [0.04, 0.02, -0.12], [-0.03, 0.08, -0.22], [0.02, 0.13, -0.26]], 0.012, 0.006, pk));
      const legs = legsOf(g, pk, [-0.04, 0.04], [0.06, -0.06], 0.04, 0.014, 0.02);
      animate(g, { body, eyes, ears, legs, tail, head, tailAxis: 'y', tailAmp: 0.4, by: 0.95 }); g.scale.setScalar(1.1); return g;
    }

    window.JungleFriends = { list: [hedgehog, fox, squirrel, bunny, owl, duckling, fawn, mouse], hedgehog, fox, squirrel, bunny, owl, duckling, fawn, mouse };
  });
})();
