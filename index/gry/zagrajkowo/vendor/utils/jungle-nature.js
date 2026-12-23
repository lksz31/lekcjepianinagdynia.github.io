/* ══ Dżungla 3D — przyroda (remaster) ══
   Proceduralne, realistyczniejsze drzewa (liściaste z koronami z tysięcy liści, świerki, palmy), paprocie i gęsta trawa.
   Wszystko kołysze się na wietrze (shader: im wyżej, tym mocniej; liście dodatkowo drżą).
   Liście, trawa i paprocie to instancje — tysiące listków w kilku wywołaniach rysowania. */
(function () {
  'use strict';
  const T = window.THREE; if (!T) return;
  const U = { uTime: { value: 0 } };
  (function tick() { U.uTime.value = performance.now() / 1000; requestAnimationFrame(tick); })();
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ── tekstury rysowane w kanwie ── */
  function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; }
  const TEX = {};
  function leafTex() {                                       // kępka 3 liści z żyłkami (na przezroczystym tle)
    return TEX.leaf || (TEX.leaf = canvasTex(128, 128, (x, w, h) => {
      const leaf = (cx, cy, len, wid, ang, col) => {
        x.save(); x.translate(cx, cy); x.rotate(ang);
        const g = x.createLinearGradient(-wid, 0, wid, 0); g.addColorStop(0, col[0]); g.addColorStop(0.5, col[1]); g.addColorStop(1, col[0]);
        x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(wid, -len * 0.25, wid * 0.8, -len * 0.75, 0, -len); x.bezierCurveTo(-wid * 0.8, -len * 0.75, -wid, -len * 0.25, 0, 0); x.fill();
        x.strokeStyle = 'rgba(230,255,200,0.45)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(0, -2); x.lineTo(0, -len * 0.95); x.stroke();
        x.lineWidth = 0.8; for (let i = 1; i < 6; i++) { const yy = -len * i / 6.5; x.beginPath(); x.moveTo(0, yy); x.lineTo(wid * 0.6, yy - len * 0.08); x.moveTo(0, yy); x.lineTo(-wid * 0.6, yy - len * 0.08); x.stroke(); }
        x.restore();
      };
      leaf(64, 120, 70, 22, 0, ['#2f6e2a', '#5aa83e']); leaf(62, 118, 58, 18, -0.75, ['#2a6426', '#4f9a37']); leaf(66, 118, 58, 18, 0.75, ['#336f2b', '#62b044']);
    }));
  }
  function needleTex() {                                     // gałązka świerka
    return TEX.needle || (TEX.needle = canvasTex(64, 128, (x, w, h) => {
      x.strokeStyle = '#4a3420'; x.lineWidth = 2; x.beginPath(); x.moveTo(32, 128); x.lineTo(32, 4); x.stroke();
      for (let y = 8; y < 124; y += 3) { const l = 4 + (1 - y / 128) * 4 + (y / 128) * 14; x.strokeStyle = y % 2 ? '#1f4f2c' : '#2b6a38'; x.lineWidth = 1.6;
        x.beginPath(); x.moveTo(32, y); x.lineTo(32 - l, y - 6); x.moveTo(32, y); x.lineTo(32 + l, y - 6); x.stroke(); }
    }));
  }
  function frondTex() {                                      // liść palmy / paproci (listki po obu stronach osi)
    return TEX.frond || (TEX.frond = canvasTex(64, 256, (x, w, h) => {
      x.strokeStyle = '#6b8a3a'; x.lineWidth = 3; x.beginPath(); x.moveTo(32, 256); x.lineTo(32, 0); x.stroke();
      for (let y = 6; y < 250; y += 7) { const k = Math.sin(Math.PI * y / 256), l = 6 + 24 * k;
        [-1, 1].forEach(s => { const g = x.createLinearGradient(32, y, 32 + s * l, y - 10); g.addColorStop(0, '#3f8a2e'); g.addColorStop(1, '#6cbf45');
          x.fillStyle = g; x.beginPath(); x.moveTo(32, y); x.quadraticCurveTo(32 + s * l * 0.6, y - 2, 32 + s * l, y - 12); x.quadraticCurveTo(32 + s * l * 0.5, y - 7, 32, y - 5); x.fill(); }); }
    }));
  }
  function barkTex() {
    return TEX.bark || (TEX.bark = (() => { const t = canvasTex(128, 256, (x, w, h) => {
      x.fillStyle = '#6a4a2e'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { const xx = Math.random() * w; x.strokeStyle = Math.random() < 0.5 ? 'rgba(40,26,14,0.55)' : 'rgba(150,115,80,0.35)'; x.lineWidth = 1 + Math.random() * 3;
        x.beginPath(); x.moveTo(xx, 0); for (let y = 0; y <= h; y += 16) x.lineTo(xx + Math.sin(y * 0.05 + i) * 4, y); x.stroke(); }
    }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 3); return t; })());
  }
  function palmBarkTex() {
    return TEX.pbark || (TEX.pbark = (() => { const t = canvasTex(64, 128, (x, w, h) => {
      x.fillStyle = '#8a6a44'; x.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) { const g = x.createLinearGradient(0, y, 0, y + 16); g.addColorStop(0, '#a5845a'); g.addColorStop(0.7, '#7a5a38'); g.addColorStop(1, '#5a4028'); x.fillStyle = g; x.fillRect(0, y, w, 16); }
    }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 8); return t; })());
  }

  /* ── wiatr: im wyżej (w układzie obiektu), tym mocniej; liście dodatkowo drżą ── */
  function windify(mat, o) {
    const amp = o.amp || 0.05, H = o.h || 3, flutter = o.flutter || 0;
    mat.onBeforeCompile = sh => {
      sh.uniforms.uTime = U.uTime;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <project_vertex>', `
        vec4 mvPosition = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
        #endif
        vec4 jnW = modelMatrix * mvPosition;
        float jnPh = jnW.x * 0.35 + jnW.z * 0.27;
        float jnK = pow(clamp(mvPosition.y / ${H.toFixed(2)}, 0.0, 1.5), 1.6);
        mvPosition.x += (sin(uTime * 1.3 + jnPh) * 0.7 + sin(uTime * 2.9 + jnPh * 1.7) * 0.3) * ${amp.toFixed(3)} * jnK;
        mvPosition.z += cos(uTime * 1.1 + jnPh * 0.8) * ${(amp * 0.6).toFixed(3)} * jnK;
        ${flutter ? `mvPosition.y += sin(uTime * 7.0 + jnPh * 9.0 + position.x * 20.0) * ${flutter.toFixed(3)} * jnK;` : ''}
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;`);
    };
    mat.customProgramCacheKey = () => 'jnw' + amp + H + flutter;
    return mat;
  }

  /* ── pień / gałąź: zwężająca się rura wzdłuż krzywej ── */
  function taperTube(curve, r0, r1, seg, rad) {
    const g = new T.BufferGeometry(), pos = [], uv = [], idx = [], frames = curve.computeFrenetFrames(seg, false);
    for (let i = 0; i <= seg; i++) {
      const t = i / seg, p = curve.getPointAt(t), N = frames.normals[i], B = frames.binormals[i], r = r0 + (r1 - r0) * t;
      for (let j = 0; j <= rad; j++) { const a = j / rad * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        pos.push(p.x + r * (c * N.x + s * B.x), p.y + r * (c * N.y + s * B.y), p.z + r * (c * N.z + s * B.z)); uv.push(j / rad, t); }
    }
    for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  }
  function mergeGeos(list) {                                 // proste łączenie geometrii (pozycje, uv, normalne, indeksy)
    const pos = [], nor = [], uv = [], idx = []; let off = 0;
    list.forEach(g => { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
      for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); uv.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); }
      const ix = g.index ? g.index.array : [...Array(p.count).keys()]; for (let i = 0; i < ix.length; i++) idx.push(ix[i] + off); off += p.count; });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
  }

  const MAT = {};
  const barkMat = (tint) => { const k = 'bark' + (tint || ''); return MAT[k] || (MAT[k] = windify(new T.MeshStandardMaterial({ map: barkTex(), color: tint || 0xd8c4b0, roughness: 0.95 }), { amp: 0.035, h: 3 })); };
  const palmBarkMat = () => MAT.pbark || (MAT.pbark = windify(new T.MeshStandardMaterial({ map: palmBarkTex(), roughness: 0.9 }), { amp: 0.06, h: 3 }));
  const leafMat = () => MAT.leaf || (MAT.leaf = windify(new T.MeshStandardMaterial({ map: leafTex(), alphaTest: 0.45, side: T.DoubleSide, roughness: 0.75 }), { amp: 0.06, h: 3, flutter: 0.018 }));
  const needleMat = () => MAT.needle || (MAT.needle = windify(new T.MeshStandardMaterial({ map: needleTex(), alphaTest: 0.4, side: T.DoubleSide, roughness: 0.85 }), { amp: 0.04, h: 3.2, flutter: 0.008 }));
  const frondMat = (h) => { const k = 'frond' + h; return MAT[k] || (MAT[k] = windify(new T.MeshStandardMaterial({ map: frondTex(), alphaTest: 0.4, side: T.DoubleSide, roughness: 0.7 }), { amp: h > 1 ? 0.09 : 0.05, h, flutter: 0.012 })); };

  const leafQuad = new T.PlaneGeometry(0.42, 0.42).translate(0, 0.17, 0);
  const tmpM = new T.Matrix4(), tmpQ = new T.Quaternion(), tmpE = new T.Euler(), tmpV = new T.Vector3(), tmpS = new T.Vector3(), tmpC = new T.Color();

  /* liściaste drzewo: lekko pochylony pień, 5–7 konarów, korona z ok. 500 liści w kilku kępach */
  /* o (opcjonalnie): { leaf:[h,s,l] barwa korony, bark: kolor kory (np. 0xf2efe6 brzoza, 0x4a3a35 mroczne), per: liści na kępę, h: wysokość, fruit: kolor owoców } */
  function broadleaf(o) {
    o = o || {};
    const g = new T.Group(), H = (o.h || 1) * rnd(2.3, 2.9), lean = new T.Vector3(rnd(-0.25, 0.25), 0, rnd(-0.25, 0.25));
    const trunkC = new T.CatmullRomCurve3([new T.Vector3(0, 0, 0), new T.Vector3(lean.x * 0.3, H * 0.35, lean.z * 0.3), new T.Vector3(lean.x * 0.7, H * 0.7, lean.z * 0.7), new T.Vector3(lean.x, H, lean.z)]);
    const geos = [taperTube(trunkC, 0.2, 0.07, 10, 8)];
    const flare = new T.CylinderGeometry(0.2, 0.32, 0.25, 8, 1, true).translate(0, 0.12, 0); geos.push(flare);   // rozszerzenie u nasady
    const tips = [];
    const nb = 5 + Math.floor(Math.random() * 3);
    for (let i = 0; i < nb; i++) {
      const t = rnd(0.55, 0.92), p0 = trunkC.getPointAt(t), a = i / nb * Math.PI * 2 + rnd(-0.3, 0.3), len = rnd(0.7, 1.15) * (1.2 - t * 0.5);
      const d = new T.Vector3(Math.cos(a), rnd(0.45, 0.9), Math.sin(a)).normalize();
      const p1 = p0.clone().addScaledVector(d, len * 0.5).add(new T.Vector3(0, 0.1, 0)), p2 = p0.clone().addScaledVector(d, len).add(new T.Vector3(0, 0.25, 0));
      geos.push(taperTube(new T.CatmullRomCurve3([p0, p1, p2]), 0.06, 0.02, 5, 5)); tips.push(p2);
    }
    tips.push(trunkC.getPointAt(1).add(new T.Vector3(0, 0.2, 0)));
    const trunk = new T.Mesh(mergeGeos(geos), barkMat(o.bark)); trunk.castShadow = trunk.receiveShadow = true; g.add(trunk);
    // korona: kępy liści wokół końców konarów (instancje, każda kępa z lekko inną zielenią)
    const per = o.per != null ? o.per : 70, n = tips.length * per;
    if (!n) return g;
    const leaves = new T.InstancedMesh(leafQuad, leafMat(), n);
    let k = 0; const base = o.leaf ? [o.leaf[0] + rnd(-0.02, 0.02), o.leaf[1], o.leaf[2]] : [0.2 + Math.random() * 0.15, 0.85, 0.5];
    tips.forEach((tp, ti) => { const R = rnd(0.55, 0.8);
      for (let j = 0; j < per; j++) {
        const u = Math.random(), v = Math.random(), th = u * Math.PI * 2, ph = Math.acos(2 * v - 1), rr = R * Math.cbrt(Math.random()) ;
        tmpV.set(tp.x + rr * Math.sin(ph) * Math.cos(th), tp.y + rr * Math.cos(ph) * 0.75, tp.z + rr * Math.sin(ph) * Math.sin(th));
        tmpE.set(rnd(-1.2, 1.2), rnd(0, Math.PI * 2), rnd(-1.2, 1.2)); tmpQ.setFromEuler(tmpE); const s = rnd(0.75, 1.25); tmpS.set(s, s, s);
        tmpM.compose(tmpV, tmpQ, tmpS); leaves.setMatrixAt(k, tmpM);
        const outer = (rr / R); tmpC.setHSL(base[0] + rnd(-0.03, 0.03) + ti * 0.005, base[1] * rnd(0.75, 1), base[2] * (0.62 + 0.45 * outer) * rnd(0.9, 1.1)); leaves.setColorAt(k, tmpC); k++;
      } });
    leaves.castShadow = true; leaves.receiveShadow = true; g.add(leaves);
    if (o.fruit) {                                           // owoce (jabłka, pomarańcze…) w koronie
      const fm = new T.MeshStandardMaterial({ color: o.fruit, roughness: 0.35 }), fg = new T.SphereGeometry(0.09, 10, 8);
      for (let i = 0; i < 14; i++) { const tp = tips[i % tips.length], a = Math.random() * 6.28, r = rnd(0.35, 0.7);
        const f = new T.Mesh(fg, fm); f.position.set(tp.x + Math.cos(a) * r, tp.y - rnd(0.1, 0.4), tp.z + Math.sin(a) * r); g.add(f); }
    }
    return g;
  }

  /* świerk: prosty pień i piętra opadających gałązek (karty z igłami) */
  /* o: { h: skala wysokości, light: jasność igieł, snow: true — ośnieżone końce gałązek, hue } */
  function conifer(o) {
    o = o || {};
    const g = new T.Group(), H = (o.h || 1) * rnd(3.0, 3.6);
    const trunk = new T.Mesh(taperTube(new T.CatmullRomCurve3([new T.Vector3(0, 0, 0), new T.Vector3(0, H * 0.5, 0), new T.Vector3(0, H, 0)]), 0.15, 0.03, 6, 7), barkMat()); trunk.castShadow = true; g.add(trunk);
    const card = new T.PlaneGeometry(0.2, 0.62).translate(0, 0.3, 0);   // mniejsze, gęstsze gałązki — czytają się jak igliwie, nie jak płaskie liście
    const tiers = 13, per = 15, n = tiers * per, inst = new T.InstancedMesh(card, needleMat(), n * 2); let k = 0;
    for (let ti = 0; ti < tiers; ti++) {
      const y = 0.55 + ti / tiers * (H - 0.6), len = (1 - ti / tiers) * 1.5 + 0.35;
      for (let j = 0; j < per; j++) for (let dbl = 0; dbl < 2; dbl++) {
        const a = j / per * Math.PI * 2 + ti * 0.4 + dbl * 0.15;
        tmpE.set(0, 0, 0); tmpQ.setFromAxisAngle(new T.Vector3(0, 1, 0), -a);
        const tilt = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), dbl ? 1.6 : 1.25 + ti * 0.02);   // gałązka wychylona na zewnątrz i lekko w dół
        const spin = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), dbl ? Math.PI / 2 : 0);
        const q = tmpQ.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI / 2)).multiply(tilt).multiply(spin);
        tmpV.set(0, y + rnd(-0.05, 0.05), 0); tmpS.set(1, len, 1); tmpM.compose(tmpV, q, tmpS); inst.setMatrixAt(k, tmpM);
        if (o.snow && (dbl || Math.random() < 0.35)) tmpC.setHSL(0.58, 0.25, 0.9 + rnd(-0.04, 0.04));
        else tmpC.setHSL((o.hue != null ? o.hue : 0.37) + rnd(-0.02, 0.02), 0.55, (o.light || 0.42) + ti * 0.02 + rnd(-0.04, 0.04));
        inst.setColorAt(k, tmpC); k++;
      }
    }
    inst.castShadow = true; g.add(inst);
    return g;
  }

  /* palma: wygięty pień w pierścienie i korona długich, łukowatych liści */
  function frondGeo(len, wid, droop) {
    const seg = 10, pos = [], uv = [], idx = [];
    for (let i = 0; i <= seg; i++) { const t = i / seg, z = t * len, y = Math.sin(t * Math.PI * 0.6) * len * 0.25 - droop * t * t * len, w = wid * Math.sin(Math.PI * Math.min(1, t * 1.1 + 0.05));
      pos.push(-w, y, z, w, y, z); uv.push(0, t, 1, t); }
    for (let i = 0; i < seg; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function palm() {
    const g = new T.Group(), H = rnd(2.8, 3.4), bx = rnd(0.3, 0.6);
    const c = new T.CatmullRomCurve3([new T.Vector3(0, 0, 0), new T.Vector3(bx * 0.2, H * 0.4, 0), new T.Vector3(bx * 0.65, H * 0.78, 0), new T.Vector3(bx, H, 0)]);
    const trunk = new T.Mesh(taperTube(c, 0.15, 0.09, 12, 8), palmBarkMat()); trunk.castShadow = true; g.add(trunk);
    const top = c.getPointAt(1), fm = frondMat(H);
    const nF = 10;
    for (let i = 0; i < nF; i++) {
      const f = new T.Mesh(frondGeo(rnd(1.3, 1.7), 0.32, rnd(0.5, 0.8)), fm);
      f.position.copy(top); f.rotation.y = i / nF * Math.PI * 2 + rnd(-0.15, 0.15); f.rotation.x = rnd(-0.5, -0.1);
      f.castShadow = true; g.add(f);
    }
    for (let i = 0; i < 3; i++) { const nut = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), new T.MeshStandardMaterial({ color: 0x5a4022, roughness: 0.6 })); nut.position.copy(top).add(new T.Vector3(rnd(-0.08, 0.08), -0.1, rnd(-0.08, 0.08))); g.add(nut); }
    return g;
  }

  /* paproć: rozeta łukowatych liści (do podszytu) */
  function fern(scale) {
    const g = new T.Group(), fm = frondMat(0.8), n = 8 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) { const f = new T.Mesh(frondGeo(rnd(0.55, 0.8), 0.17, rnd(0.6, 1.0)), fm); f.rotation.y = i / n * Math.PI * 2 + rnd(-0.2, 0.2); f.rotation.x = rnd(-0.7, -0.35); g.add(f); }
    g.scale.setScalar(scale || 1); return g;
  }

  /* gęsta trawa: kępki z zakrzywionych źdźbeł, instancje rozsiane po terenie */
  function tuftGeo() {
    const blades = [];
    for (let i = 0; i < 6; i++) {
      const h = rnd(0.22, 0.42), w = 0.035, seg = 4, pos = [], uv = [], idx = [], a = Math.random() * Math.PI * 2, bend = rnd(0.05, 0.15), ox = rnd(-0.07, 0.07), oz = rnd(-0.07, 0.07);
      for (let j = 0; j <= seg; j++) { const t = j / seg, ww = w * (1 - t), y = h * t, b = bend * t * t;
        const cx = ox + Math.cos(a) * b, cz = oz + Math.sin(a) * b, px = -Math.sin(a) * ww, pz = Math.cos(a) * ww;
        pos.push(cx - px, y, cz - pz, cx + px, y, cz + pz); uv.push(0, t, 1, t); }
      for (let j = 0; j < seg; j++) { const q = j * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); blades.push(g);
    }
    return mergeGeos(blades);
  }
  const grassMat = () => MAT.grass || (MAT.grass = (() => { const m = windify(new T.MeshStandardMaterial({ color: 0xffffff, side: T.DoubleSide, roughness: 0.9 }), { amp: 0.06, h: 0.4 });
    const pv = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { pv(sh, r); sh.vertexShader = 'varying float jnGy;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n jnGy = clamp(position.y / 0.4, 0.0, 1.0);');
      sh.fragmentShader = 'varying float jnGy;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= mix(0.45, 1.15, jnGy);'); };   // ciemniej u nasady, jaśniej na czubkach
    return m; })());
  function scatterGrass(scene, count, place, hsl) {
    const H = hsl || [0.27, 0.55, 0.38];
    const geo = tuftGeo(), mesh = new T.InstancedMesh(geo, grassMat(), count); let k = 0;
    for (let i = 0; i < count * 3 && k < count; i++) { const p = place(); if (!p) continue;
      tmpQ.setFromAxisAngle(new T.Vector3(0, 1, 0), Math.random() * Math.PI * 2); const s = rnd(0.7, 1.4); tmpS.set(s, s * rnd(0.8, 1.3), s); tmpV.set(p.x, p.y, p.z);
      tmpM.compose(tmpV, tmpQ, tmpS); mesh.setMatrixAt(k, tmpM); tmpC.setHSL(H[0] + rnd(-0.04, 0.05), H[1] + rnd(-0.1, 0.15), H[2] + rnd(-0.06, 0.08)); mesh.setColorAt(k, tmpC); k++; }
    mesh.count = k; mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh); return mesh;
  }

  window.JungleNature = { broadleaf, conifer, palm, fern, scatterGrass, windify, U };
})();
