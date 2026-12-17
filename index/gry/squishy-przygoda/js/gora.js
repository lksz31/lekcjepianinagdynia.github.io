/* ══ Mapa: Śpiąca Góra (pseudo-3D) ══
   Góra złożona z pięter-panoram (po kilka na piętro) i łączników między biomami, owinięta mgłą.
   Przeciąganie obraca górę; zadanka to kółka „namalowane” na zboczu wzdłuż spiralnej ścieżki;
   kibic leży płasko na zboczu jak pionek. Obiekty (domki, metronomy, groty…) mają po 8 widoków
   i pokazują tę stronę, którą widać z kamery. Gdy WebGL nie działa, gra zostaje przy płaskiej mapie. */
import * as THREE from './lib/three.module.min.js';

let R;
try {
  const test = document.createElement('canvas');
  if (!(test.getContext('webgl2') || test.getContext('webgl'))) throw new Error('brak WebGL');
  R = new THREE.WebGLRenderer({ antialias: true, alpha: false });
} catch (e) { R = null; }

if (R) {
  const A = 'gora/';
  R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); R.outputColorSpace = THREE.SRGBColorSpace;
  const cv = R.domElement; cv.className = 'gora-cv';
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(new THREE.Color('#e6edf0'), 14, 48);
  { const sky = document.createElement('canvas'); sky.width = 4; sky.height = 256;
    const x = sky.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#b9d3e3'); g.addColorStop(0.6, '#e6edf0'); g.addColorStop(1, '#eef2f1'); x.fillStyle = g; x.fillRect(0, 0, 4, 256);
    scene.background = new THREE.CanvasTexture(sky); }
  const cam = new THREE.PerspectiveCamera(55, 1, 0.1, 400);
  const L = new THREE.TextureLoader();
  const M = new THREE.Group(); scene.add(M);
  scene.add(new THREE.HemisphereLight('#f4f7f8', '#8d9a80', 1.35));
  const sun = new THREE.DirectionalLight('#fff6e8', 1.1); sun.position.set(-8, 14, 10); scene.add(sun);
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* piętra i łączniki; wysokość pasa z proporcji panoram, więc nic nie jest spłaszczone */
  const pn = k => A + 'pano/' + k + '.webp', twice = k => [pn(k), { src: pn(k), flip: true }, pn(k), { src: pn(k), flip: true }];
  const PANO_ASP = 2.333 * 0.86, hFor = (rb, rt, n) => 2 * Math.PI * (rb + rt) / 2 / (PANO_ASP * n) * 1.12;
  const meadow = ['p1a', 'p1b', 'p1c', 'p1d'].map(pn), wide = meadow.concat(meadow.map(src => ({ src, flip: true })));
  const TIERS = [
    ['B2', 34, 15, wide, 1.6, 5], ['B1', 15, 8.4, wide, 4.2],            // rozłożyste podnóże: zbocze łagodnie rozlewa się na boki
    ['Ł0', 8.4, 8.0, twice('l0')], ['P1', 8.0, 7.0, ['p1a', 'p1b', 'p1c', 'p1d'].map(pn)],
    ['Ł1', 7.0, 6.5, twice('l1')], ['P2', 6.5, 5.6, ['p2a', 'p2b', 'p2c', 'p2d'].map(pn)],
    ['Ł2', 5.6, 5.1, twice('l2')], ['P3', 5.1, 4.3, ['p3a', 'p3b', 'p3c', 'p3d'].map(pn)],
    ['Ł3', 4.3, 3.9, twice('l3')], ['P4', 3.9, 3.0, ['p4a', 'p4b', 'p4c', 'p4a'].map(pn)],
  ].map(([name, rb, rt, pano, h, rep]) => ({ name, rb, rt, pano, rep: rep || 1, h: h || hFor(rb, rt, pano.length), seam: name[0] === 'P' }));
  const segs = []; let y = -3 - 4.2 - 1.6;
  TIERS.forEach(T => { segs.push({ y0: y, y1: y + T.h, rb: T.rb, rt: T.rt, seam: T.seam }); T.y0 = y; y += T.h; });
  const tierY = n => { const T = TIERS.find(t => t.name === n); return [T.y0, T.y0 + T.h]; };
  const TOP = y; segs.push({ y0: TOP, y1: TOP + 2.4, rb: 3.0, rt: 0.9 });
  const rBase = yy => { for (const s of segs) if (yy <= s.y1) return s.rb + (s.rt - s.rb) * (yy - s.y0) / (s.y1 - s.y0); return 0.9; };
  const bump = (a, yy) => 0.4 * Math.sin(3 * a + 0.25 * yy) + 0.2 * Math.sin(7 * a - 0.4 * yy + 1.7) + 0.1 * Math.sin(13 * a + 0.8 * yy + 0.4);
  const rAt = (yy, a) => rBase(yy) + bump(a, yy);

  const loadImg = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
  const FADE = 0.3;                              // dolne 30% pasa przenika w piętro poniżej
  async function panoTex(list, fade) {           // kilka panoram dookoła, z miękkim przejściem między nimi
    const items = await Promise.all(list.map(async e => ({ img: await loadImg(e.src || e), flip: !!e.flip })));
    const H = Math.max(...items.map(o => o.img.height)), ws = items.map(o => o.img.width * H / o.img.height);
    const ov = Math.round(Math.min(...ws) * 0.14), W = Math.round(ws.reduce((a, b) => a + b, 0) - items.length * ov);
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const seg = (o, w, fade) => {
      const t = document.createElement('canvas'); t.width = Math.ceil(w); t.height = H; const tx = t.getContext('2d');
      if (o.flip) { tx.translate(w, 0); tx.scale(-1, 1); }
      tx.drawImage(o.img, 0, 0, w, H); tx.setTransform(1, 0, 0, 1, 0, 0);
      if (fade) { tx.globalCompositeOperation = 'destination-in'; const g = tx.createLinearGradient(0, 0, w, 0);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(ov / w, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,1)'); tx.fillStyle = g; tx.fillRect(0, 0, w, H); }
      return t;
    };
    let xs = 0; const pos = items.map((o, k) => { const p = xs; xs += ws[k] - ov; return p; }), n = items.length;
    x.drawImage(seg(items[n - 1], ws[n - 1], false), pos[n - 1] - W, 0);
    items.forEach((o, k) => x.drawImage(seg(o, ws[k], true), pos[k], 0));
    if (fade) {                                   // miękko znikający dół: piętro przenika w to niżej, bez ostrej linii
      x.globalCompositeOperation = 'destination-in';
      const g = x.createLinearGradient(0, H, 0, H * (1 - FADE));
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.55, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,1)');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8;
    return t;
  }
  // który rozdział „ożywia” które piętro (podnóże i Polanka – 1., Staw – 2., Las – 3., ramię – całość)
  const CH_OF = { B2: 0, B1: 0, 'Ł0': 0, P1: 0, 'Ł1': 1, P2: 1, 'Ł2': 2, P3: 2, 'Ł3': 2, P4: 3 };
  const lifeU = [0, 1, 2, 3].map(() => ({ value: 0.15 })), lifeWant = [0.15, 0.15, 0.15, 0.15];
  function withLife(mat, ci) {                     // szarość ↔ soczyste kolory zależnie od postępu
    mat.onBeforeCompile = sh => {
      sh.uniforms.uLife = lifeU[ci];
      sh.fragmentShader = 'uniform float uLife;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
        vec3 dry = vec3(lum) * vec3(1.04, 0.98, 0.88);                 // wysuszona, płowa ziemia
        diffuseColor.rgb = mix(dry, diffuseColor.rgb, uLife * 1.3);   // >1 = żywsze niż oryginał
        diffuseColor.rgb *= mix(0.86, 1.05, uLife);`);
    };
    return mat;
  }
  function wall(T, map, idx) {
    // pas sięga w dół na piętro poniżej (zakładka), dokładnie po jego powierzchni, i tam łagodnie znika
    const ov = idx > 0 ? T.h * FADE / (1 - FADE) : 0, H = T.h + ov, cy = T.y0 - ov + H / 2;
    const g = new THREE.CylinderGeometry(T.rt, T.rb, H, 160, 20, true), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i), vz = p.getZ(i), vy = p.getY(i) + cy, a = Math.atan2(vx, vz), r = Math.hypot(vx, vz) || 1;
      const k = (rAt(vy, a) + 0.012 * idx) / r; p.setX(i, vx * k); p.setZ(i, vz * k);
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, withLife(new THREE.MeshLambertMaterial({ map, transparent: idx > 0, polygonOffset: true, polygonOffsetFactor: -idx, polygonOffsetUnits: -idx }), CH_OF[T.name]));
    m.position.y = cy; m.renderOrder = idx; M.add(m);
  }
  let built = false;
  function build() {
    if (built) return; built = true;
    TIERS.forEach((T, i) => panoTex(T.pano, i > 0).then(t => { t.repeat.x = T.rep; wall(T, t, i); }).catch(() => {}));
    const t = L.load(A + 'pano/p4a.webp'); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(2, 0.5);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 3.0, 2.4, 64, 1, false), new THREE.MeshLambertMaterial({ map: t }));
    cap.position.y = TOP + 1.2; M.add(cap);
    scatterAll();
    spr('zator', 0, TOP + 2.1, 2.4, 0.01);
  }

  /* mgła */
  const puff = document.createElement('canvas'); puff.width = puff.height = 128;
  { const x = puff.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.5, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  const puffT = new THREE.CanvasTexture(puff), mists = [], high = [];
  /* chmury w tle: miękkie, puszyste obłoki daleko za górą, powoli płyną */
  function cloudTex(seed) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
    let r = seed; const rn = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    const blobs = Array.from({ length: 9 }, () => [90 + rn() * 330, 150 - rn() * 60, 45 + rn() * 55]);
    blobs.forEach(([bx, by, br]) => { const g = x.createRadialGradient(bx, by + br * 0.35, br * 0.2, bx, by + br * 0.35, br * 1.1); g.addColorStop(0, 'rgba(190,205,218,0.55)'); g.addColorStop(1, 'rgba(190,205,218,0)'); x.fillStyle = g; x.fillRect(0, 0, 512, 256); });
    blobs.forEach(([bx, by, br]) => { const g = x.createRadialGradient(bx - br * 0.2, by - br * 0.25, br * 0.1, bx, by, br); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.7, 'rgba(250,252,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(bx, by, br, 0, 7); x.fill(); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const clouds = Array.from({ length: 4 }, (_, i) => cloudTex(i * 7919 + 13));
  const sky = Array.from({ length: 14 }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: clouds[i % 4], transparent: true, depthWrite: false, fog: false, opacity: 0.95 }));
    const w = 40 + Math.random() * 40; s.scale.set(w, w / 2, 1);
    s.userData = { x: (Math.random() - 0.5) * 260, dy: -6 + Math.random() * 34, z: -70 - Math.random() * 50, sp: 0.4 + Math.random() * 0.8 };
    s.renderOrder = -1; scene.add(s); return s;
  });
  const puffMat = op => new THREE.SpriteMaterial({ map: puffT, transparent: true, opacity: op, depthWrite: false, fog: false });
  function ring(yy, r, n, sc, op) {
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + Math.random() * 0.3, s = new THREE.Sprite(puffMat(op));
      s.position.set(Math.sin(a) * r, yy + (Math.random() - 0.5) * 1.2, Math.cos(a) * r); s.scale.set(sc * (1 + Math.random() * 0.6), sc * 0.55, 1);
      s.userData = { a, r, sp: 0.02 + Math.random() * 0.03 }; s.renderOrder = 40; M.add(s); mists.push(s);
    }
  }
  for (let k = 0; k < 6; k++) for (let i = 0; i < 26; i++) {                                  // mgła ponad bieżącym miejscem
    const s = new THREE.Sprite(puffMat(0.55 + k * 0.08)); s.userData = { a: i / 26 * Math.PI * 2, k }; s.scale.set(14, 7, 1); s.renderOrder = 41; M.add(s); high.push(s);
  }

  /* ścieżka: spirala (3 okrążenia); rozdziały dostają swoje odcinki pięter */
  const PY0 = 0.8, PY1 = TOP + 0.8, pathA = yy => (yy - PY0) / (PY1 - PY0) * Math.PI * 2 * 3;
  const nearPath = (a, yy) => { const d = Math.atan2(Math.sin(a - pathA(yy)), Math.cos(a - pathA(yy))); return Math.abs(d) < 0.32; };
  const CH_Y = [[PY0, tierY('P1')[1]], [tierY('Ł1')[0] + 0.6, tierY('P2')[1]], [tierY('Ł2')[0] + 0.6, tierY('Ł3')[1]]];

  /* obiekty z 8 widokami */
  const ASP = { domek: 1.23, palec: 2.12, schodki: 1.09, dzwonek: 1.0, trzciny: 0.6, metronom: 0.59, metronom2: 0.62, mostek: 1.76,
    paproc: 0.78, bebniak: 0.99, grota: 0.99, grzybki: 0.85, kolejka: 0.87, zator: 1.06 };
  const views = [], atlas = {};
  const loadAtlas = n => atlas[n] || (atlas[n] = new Promise(r => L.load(A + 'spr/' + n + '.webp', t => { t.colorSpace = THREE.SRGBColorSpace; r(t); })));
  function spr(n, a, yy, h, r, ci = 3) {
    loadAtlas(n).then(base => {
      const t = base.clone(); t.repeat.set(1 / 8, 1); t.needsUpdate = true;
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, alphaTest: 0.08, color: n === 'zator' ? '#ffffff' : '#c9cdbd' }));
      h *= 0.95; m.center.set(0.5, 0.12); m.scale.set(h * ASP[n], h, 1);
      m.position.set(Math.sin(a) * r, yy, Math.cos(a) * r); m.userData = { a, r, t, n, ci, h, ph: Math.random() * 6.28 }; m.renderOrder = 25;
      M.add(m); views.push(m);
    });
  }
  function scatterAll() {
    const inT = n => { const [a, b] = tierY(n); return rnd(a + 0.6, b - 0.6); };
    const put = (n, cnt, h, tier) => { for (let i = 0, tries = 0; i < cnt && tries < 60; tries++) {
      const yy = inT(tier), a = rnd(0, 6.28); if (nearPath(a, yy)) continue; spr(n, a, yy, h * rnd(0.9, 1.1), rAt(yy, a) + 0.1, CH_OF[tier]); i++; } };
    [['domek', 3, 1.2], ['palec', 2, 0.8], ['dzwonek', 3, 0.6], ['trzciny', 2, 0.8], ['schodki', 1, 0.9]].forEach(o => put(...o, 'P1'));
    [['metronom', 2, 1.5], ['metronom2', 1, 1.5], ['bebniak', 2, 0.8], ['paproc', 3, 0.6], ['mostek', 1, 0.8]].forEach(o => put(...o, 'P2'));
    [['grota', 3, 1.3], ['grzybki', 3, 0.6], ['kolejka', 2, 1.3], ['bebniak', 1, 0.8]].forEach(o => put(...o, 'P3'));
  }

  /* przyklejanie płaskich rzeczy do zbocza */
  function surf(a, yy) {
    const P = (aa, y2) => { const r = rAt(y2, aa); return new THREE.Vector3(Math.sin(aa) * r, y2, Math.cos(aa) * r); };
    const p = P(a, yy), ta = P(a + 0.01, yy).sub(P(a - 0.01, yy)).normalize(), ty = P(a, yy + 0.05).sub(P(a, yy - 0.05)).normalize();
    return { p, right: ta, up: ty, n: new THREE.Vector3().crossVectors(ta, ty).normalize() };
  }
  function stick(obj, a, yy, off, sc = 1) {
    const s = surf(a, yy); obj.matrixAutoUpdate = false;
    obj.matrix.makeBasis(s.right.clone().multiplyScalar(sc), s.up.clone().multiplyScalar(sc), s.n).setPosition(s.p.addScaledVector(s.n, off));
    return obj;
  }

  /* znaczniki zadanek */
  const texCache = {};
  function markTex(st) {
    const key = st.state + '|' + st.label + '|' + st.stars; if (texCache[key]) return texCache[key];
    const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d');
    const col = { done: ['rgba(255,226,140,0.9)', '#8a5d0c'], cur: ['rgba(255,255,255,0.96)', '#2f6b5a'], open: ['rgba(255,255,255,0.8)', '#2f6b5a'], lock: ['rgba(235,238,232,0.5)', 'rgba(70,80,75,0.7)'] }[st.state];
    const g = x.createRadialGradient(80, 76, 12, 80, 76, 66); g.addColorStop(0, col[0]); g.addColorStop(0.78, col[0]); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.beginPath(); x.arc(80, 76, 66, 0, 7); x.fill();
    x.lineWidth = 6; x.strokeStyle = col[1]; x.globalAlpha = st.state === 'lock' ? 0.5 : 0.9; x.beginPath(); x.arc(80, 76, 48, 0, 7); x.stroke(); x.globalAlpha = 1;
    x.fillStyle = col[1]; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = (/^\d+$/.test(st.label) ? '700 52px' : '46px') + ' system-ui,"Segoe UI Emoji","Apple Color Emoji",sans-serif';
    x.fillText(st.state === 'lock' ? '🔒' : st.label, 80, 80);
    if (st.stars) { x.font = '700 26px system-ui,sans-serif'; x.fillStyle = '#e9a400'; x.fillText('★'.repeat(st.stars), 80, 148); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (texCache[key] = t);
  }
  const markGeo = new THREE.PlaneGeometry(1.35, 1.35), dotGeo = new THREE.CircleGeometry(0.09, 12);
  const dotMat = new THREE.MeshBasicMaterial({ color: '#f4efe2', transparent: true, opacity: 0.75, depthWrite: false });
  let marks = [], dots = [];

  /* kibic: leży płasko nad znacznikiem, przesuwa się po ścieżce */
  const kibMat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.05, depthWrite: false });
  const kib = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), kibMat);
  const kibSh = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24), new THREE.MeshBasicMaterial({ color: '#2a3328', transparent: true, opacity: 0.22, depthWrite: false }));
  kibSh.renderOrder = 31; kib.renderOrder = 32; M.add(kibSh); M.add(kib);
  let kibImg = '', kibU = -1;

  /* stan */
  let far = false, data = null, cur = 0, rot = 0, vel = 0, drag = false, moved = 0, lx = 0, autoRot = true, camY = 3, running = false, last = 0, box = null;
  const wrap = document.createElement('div'); wrap.className = 'gora-wrap';
  wrap.innerHTML = '<div class="gora-hint">Przeciągnij, by obrócić · kliknij kółko</div>';
  wrap.prepend(cv);
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  cv.addEventListener('pointerdown', e => { drag = true; moved = 0; lx = e.clientX; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
  cv.addEventListener('pointermove', e => { if (!drag) return; const d = (e.clientX - lx) / Math.max(320, cv.clientWidth) * 4; moved += Math.abs(e.clientX - lx); rot += d; vel = d; lx = e.clientX; if (moved > 6) autoRot = false; });
  cv.addEventListener('pointerup', e => { drag = false; if (moved <= 6) pick(e); });
  cv.addEventListener('pointercancel', () => { drag = false; });
  function pick(e) {
    if (!data) return;
    const r = cv.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    M.updateMatrixWorld(true); ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(marks, false)[0];
    if (hit) data.onPick(hit.object.userData.idx, e.clientX, e.clientY);
  }

  function layout() {
    marks.forEach(m => M.remove(m)); dots.forEach(d => M.remove(d)); marks = []; dots = [];
    const pos = [];                                  // [a, y] każdego zadanka
    [0, 1, 2].forEach(ci => {
      const list = data.stations.filter(s => s.ch === ci), [y0, y1] = CH_Y[ci];
      list.forEach((s, k) => { const yy = y0 + (y1 - y0) * (k + 0.5) / list.length; pos.push({ s, yy, a: pathA(yy) }); });
    });
    pos.forEach((p, i) => {
      const m = stick(new THREE.Mesh(markGeo, new THREE.MeshBasicMaterial({ map: markTex(p.s), transparent: true, depthWrite: false })), p.a, p.yy, 0.06);
      m.userData = { idx: p.s.idx, a: p.a, yy: p.yy }; m.renderOrder = 30; M.add(m); marks.push(m);
      const nx = pos[i + 1]; if (!nx) return;
      for (let k = 1; k <= 3; k++) { const y2 = p.yy + (nx.yy - p.yy) * k / 4, d = stick(new THREE.Mesh(dotGeo, dotMat), pathA(y2), y2, 0.05); d.renderOrder = 30; M.add(d); dots.push(d); }
    });
    const ci = Math.max(0, marks.findIndex(m => m.userData.idx === data.cur));
    cur = ci; autoRot = true;
    if (kibU < 0) { kibU = ci; camY = marks[ci].userData.yy; rot = -marks[ci].userData.a; }
    if (data.kibicImg !== kibImg) { kibImg = data.kibicImg; L.load(kibImg, t => { t.colorSpace = THREE.SRGBColorSpace; kibMat.map = t; kibMat.needsUpdate = true; }); }
  }
  function size() {
    const w = Math.max(200, wrap.clientWidth), h = Math.max(200, wrap.clientHeight);
    if (cv.width !== Math.round(w * R.getPixelRatio()) || cv.height !== Math.round(h * R.getPixelRatio())) { R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  }
  const visible = () => box && box.isConnected && box.offsetParent !== null && !document.hidden;
  function frame(now) {
    if (!visible()) { running = false; return; }
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    size();
    const st = marks[cur];
    if (st) {
      if (autoRot && !drag) { let d = -st.userData.a - rot; d = Math.atan2(Math.sin(d), Math.cos(d)); rot += d * Math.min(1, dt * 2.5); }
      else if (!drag) { rot += vel; vel *= 0.92; }
      M.rotation.y = rot;
      lifeU.forEach((u, i) => { u.value += (lifeWant[i] - u.value) * Math.min(1, dt * 1.5); });
      views.forEach(m => {
        const u0 = m.userData;
        if (u0.n && u0.n !== 'zator') {
          const life = lifeU[u0.ci].value, sway = { dzwonek: 0.16, trzciny: 0.1, paproc: 0.08, grzybki: 0.03 }[u0.n] || 0;
          if (sway) m.material.rotation = Math.sin(now / 700 + u0.ph) * sway * (0.4 + life);       // kołysanie na wietrze
          const grow = (u0.n === 'dzwonek' || u0.n === 'paproc') ? 0.8 + 0.35 * life : 1;            // rośliny rosną, gdy ziemia ożywa
          m.scale.y = u0.h * 0.95 * grow; m.scale.x = u0.h * 0.95 * ASP[u0.n] * (0.9 + 0.1 * grow);
          m.material.color.setRGB(0.62 + 0.38 * life, 0.64 + 0.36 * life, 0.58 + 0.42 * life);       // przygaszone → pełne kolory
        }
        const u = m.userData, th = u.a + rot, wx = Math.sin(th) * u.r, wz = Math.cos(th) * u.r;
        const phi = Math.atan2(cam.position.x - wx, cam.position.z - wz), rel = Math.atan2(Math.sin(phi - th), Math.cos(phi - th));
        u.t.offset.x = (((Math.round(rel / (Math.PI / 4)) % 8) + 8) % 8) / 8;
      });
      camY += (st.userData.yy - camY) * Math.min(1, dt * 2);
      const dist = rBase(Math.max(0.5, camY)) + 10;
      if (far) { cam.position.set(0, TOP * 0.55, 78); cam.lookAt(0, TOP * 0.4, 0); }
      else { cam.position.set(0, camY + 2.4, dist); cam.lookAt(0, camY + 1.6, 0); }
      kibU += (cur - kibU) * Math.min(1, dt * 3);
      const i0 = Math.max(0, Math.min(marks.length - 1, Math.floor(kibU))), i1 = Math.min(marks.length - 1, i0 + 1), f = kibU - i0;
      const yy = marks[i0].userData.yy + (marks[i1].userData.yy - marks[i0].userData.yy) * f, a = pathA(yy);
      stick(kib, a, yy + 0.8, 0.14); stick(kibSh, a, yy + 0.05, 0.1, 1); kibSh.matrix.scale(new THREE.Vector3(1, 0.45, 1));
      sky.forEach(s => { const u = s.userData; u.x += u.sp * dt; if (u.x > 140) u.x = -140; s.position.set(u.x, camY + u.dy, u.z); });
      mists.forEach(s => { const u = s.userData; u.a += u.sp * dt; s.position.x = Math.sin(u.a) * u.r; s.position.z = Math.cos(u.a) * u.r; });
      const fogBase = Math.min(TOP + 6, st.userData.yy + 6.5);
      high.forEach(s => { const u = s.userData, y2 = fogBase + u.k * 1.6, r = rBase(Math.min(y2, TOP + 2)) + 2.5 + u.k * 0.4; u.a += 0.01 * dt; s.position.set(Math.sin(u.a) * r, y2, Math.cos(u.a) * r); });
    }
    R.render(scene, cam);
    requestAnimationFrame(frame);
  }
  function kick() { if (!running && visible()) { running = true; last = 0; requestAnimationFrame(frame); } }
  document.addEventListener('visibilitychange', kick);
  new MutationObserver(kick).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['class', 'style'] });

  window.SqGora = {
    show(container, d) {
      box = container; data = d; build();
      if (wrap.parentNode !== container) { container.innerHTML = ''; container.appendChild(wrap); }
      (d.life || []).forEach((v, i) => { lifeWant[i] = 0.15 + 0.85 * v; });
      layout(); kick();
    },
    debug: { setRot: r => { autoRot = false; rot = r; vel = 0; }, marks: () => marks.length,
      // czysty podgląd całej góry (np. do programu 3D): bez kółek, kibica, obiektów, mgły i chmur
      clean(on = true) { far = on; [...marks, ...dots, kib, kibSh, ...views, ...mists, ...high, ...sky].forEach(o => o.visible = !on); scene.fog.far = on ? 400 : 48; scene.fog.near = on ? 300 : 14; } },
  };
  if (typeof window.SqMapPending === 'function') window.SqMapPending();
}
