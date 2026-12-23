/* ══ Mapa: Śpiąca Góra (pseudo-3D) ══
   Zbocze olbrzymiej góry widziane z boku: piętra-panoramy jedno nad drugim, miękko przenikające się.
   Zbocze nie zagina się — idąc w bok cały czas w jednym kierunku, po pełnym okrążeniu wychodzimy z drugiej strony
   (świat zapętla się w poziomie). Ścieżka z zadankami wznosi się po skosie i okrąża górę trzy razy.
   Góra na starcie jest wyschnięta; każde piętro ożywa, gdy przechodzimy zadanka jego rozdziału.
   Gdy WebGL nie działa, gra zostaje przy płaskiej mapie. */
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
  /* ══ PODGLĄD EFEKTÓW (12 shaderów) ══ */
  const FXU = { uTime: { value: 0 }, uFx: { value: 1 } };
  // poziom efektów: 2 — wszystko (z post-processingiem), 1 — materiały + ACES (bez post-processingu); słabsze urządzenia schodzą same
  const FXC = { coarse: false, level: 2, dt: 16, slow: 0, n: 0, last: 0 };
  try { FXC.coarse = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 700; if (FXC.coarse) FXC.level = 1; } catch (e) {}
  // wybór z Ustawień (window.SQ_FX: 'auto' | '2' | '1' | '0'); parametr ?fx= w adresie ma pierwszeństwo
  FXC.url = null; try { const q = new URLSearchParams(location.search).get('fx'); if (q !== null) FXC.url = Math.max(0, Math.min(2, +q || 0)); } catch (e) {}
  function fxPick() {
    const v = FXC.url !== null ? String(FXC.url) : String(window.SQ_FX || 'auto');
    FXC.auto = !(v === '0' || v === '1' || v === '2');
    FXC.level = FXC.auto ? (FXC.coarse ? 1 : 2) : +v; FXC.n = 0; FXC.slow = 0;
  }
  fxPick();
  const NOISE_GLSL = `
    float fxH(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
    float fxN(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
      return mix(mix(fxH(i),fxH(i+vec2(1,0)),f.x), mix(fxH(i+vec2(0,1)),fxH(i+vec2(1,1)),f.x), f.y); }
    float fxF(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<5;i++){ v+=a*fxN(p); p*=2.03; a*=0.5; } return v; }`;
  // 02 + 03: mapa normalnych i chropowatości liczona z jasności panoramy (Sobel)
  function fxMaps(tex) {
    const im = tex.image; if (!im || !im.width) return null;
    const w = Math.min(FXC.coarse ? 1024 : 2048, im.width), h = Math.max(8, Math.round(im.height * w / im.width));
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data, L = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) L[i] = (d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114) / 255;
    const nc = document.createElement('canvas'); nc.width = w; nc.height = h; const nx = nc.getContext('2d'), nd = nx.createImageData(w, h);
    const rc = document.createElement('canvas'); rc.width = w; rc.height = h; const rx = rc.getContext('2d'), rd = rx.createImageData(w, h);
    const at = (X, Y) => L[Math.min(h - 1, Math.max(0, Y)) * w + ((X + w) % w)];
    for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) {
      const gx = (at(X + 1, y - 1) + 2 * at(X + 1, y) + at(X + 1, y + 1)) - (at(X - 1, y - 1) + 2 * at(X - 1, y) + at(X - 1, y + 1));
      const gy = (at(X - 1, y + 1) + 2 * at(X, y + 1) + at(X + 1, y + 1)) - (at(X - 1, y - 1) + 2 * at(X, y - 1) + at(X + 1, y - 1));
      const k = 2.2, vx = -gx * k, vy = gy * k, vz = 1, n = Math.hypot(vx, vy, vz), o = (y * w + X) * 4;
      nd.data[o] = (vx / n * 0.5 + 0.5) * 255; nd.data[o + 1] = (vy / n * 0.5 + 0.5) * 255; nd.data[o + 2] = (vz / n * 0.5 + 0.5) * 255; nd.data[o + 3] = 255;
      const l = at(X, y), sat = Math.max(d[o], d[o + 1], d[o + 2]) - Math.min(d[o], d[o + 1], d[o + 2]);
      const rough = sat < 30 && l > 0.3 ? 0.95 : (d[o + 2] > d[o] + 20 && l > 0.45 ? 0.25 : 0.82);   // skała szorstka, woda gładka, trawa matowa
      rd.data[o] = rd.data[o + 1] = rd.data[o + 2] = rough * 255; rd.data[o + 3] = 255;
    }
    nx.putImageData(nd, 0, 0); rx.putImageData(rd, 0, 0);
    const nt = new THREE.CanvasTexture(nc), rt = new THREE.CanvasTexture(rc);
    [nt, rt].forEach(t => { t.wrapS = tex.wrapS; t.wrapT = tex.wrapT; t.repeat.copy(tex.repeat); t.offset.copy(tex.offset); t.anisotropy = 4; });
    return { nt, rt };
  }
  scene.fog = new THREE.Fog(new THREE.Color('#d6ecff'), 20, 52);
  { const sky = document.createElement('canvas'); sky.width = 4; sky.height = 256;
    const x = sky.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#5fa8e6'); g.addColorStop(0.45, '#9fd0f2'); g.addColorStop(0.78, '#f7e3d2'); g.addColorStop(1, '#ffd9bf'); x.fillStyle = g; x.fillRect(0, 0, 4, 256);
    scene.background = new THREE.CanvasTexture(sky); }
  const cam = new THREE.PerspectiveCamera(55, 1, 0.1, 400);
  const L = new THREE.TextureLoader();
  const M = new THREE.Group(); scene.add(M);
  const hemi = new THREE.HemisphereLight('#f4f7f8', '#8d9a80', 1.55); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff6e8', 1.1); sun.position.set(-8, 14, 10); scene.add(sun);
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* zbocze: x wzdłuż góry (pętla o długości W), y w górę, z w głąb (zbocze odchyla się do tyłu, podnóże rozlewa się do przodu) */
  const W = 128, TAU = Math.PI * 2;   // obszerna góra: 8 panoram dookoła na każdym piętrze
  let YC = 1e9;                                    // od tej wysokości zbocze zwija się do tyłu (szczyt)
  const zBase = y => (y >= 0 ? -0.42 * y : -0.42 * y + 0.16 * y * y) - (y > YC ? 0.2 * (y - YC) * (y - YC) : 0);
  const bump = (x, y) => { const k = TAU * x / W; return 0.35 * Math.sin(3 * k + 0.25 * y) + 0.18 * Math.sin(7 * k - 0.4 * y + 1.7) + 0.1 * Math.sin(13 * k + 0.8 * y + 0.4); };
  const zOf = (x, y) => zBase(y) + bump(x, y);
  const wrapTo = (x, ref) => x + W * Math.round((ref - x) / W);       // ta kopia x, która jest najbliżej ref

  const pn = k => A + 'pano/' + k + '.webp', twice = k => [pn(k), { src: pn(k), flip: true }, pn(k), { src: pn(k), flip: true }];
  const PANO_ASP = 1493 / 640;                     // panoramy 1493×640 — piętra mają dokładnie ich proporcje (bez rozciągania)
  const meadow = ['p1a', 'p1b', 'p1c', 'p1d'].map(pn), wide = meadow.concat(meadow.map(src => ({ src, flip: true })));
  const eight = k => [0, 1, 2, 3, 4, 5, 6, 7].map(i => i % 2 ? { src: pn(k), flip: true } : pn(k));
  // każdy rozdział to jedno szerokie piętro z 8 panoram; panoramy z dróżką (e–h) leżą na zmianę na lewej i prawej połowie,
  // więc trasa przez kolejne rozdziały cały czas idzie w prawo (rozdział 1: x 0–64, 2: 64–128, 3: znowu 0–64 piętro wyżej)
  const TIERS = [
    ['B', wide], ['Ł0', eight('l0')], ['P1', ['p1e', 'p1f', 'p1g', 'p1h', 'p1a', 'p1b', 'p1c', 'p1d'].map(pn)],
    ['Ł1', eight('l1')], ['P2', ['p2a', 'p2b', 'p2c', 'p2d', 'p2e', 'p2f', 'p2g', 'p2h'].map(pn)],
    ['Ł2', eight('l2')], ['P3', ['p3e', 'p3f', 'p3g', 'p3h', 'p3a', 'p3b', 'p3c'].map(pn).concat([{ src: pn('p3b'), flip: true }])],
    ['Ł3', eight('l3')], ['P4', ['p4a', 'p4b', 'p4c', 'p4a', 'p4b', 'p4c', 'p4a', 'p4b'].map(pn)],
  ].map(([name, pano]) => ({ name, pano, h: W / (PANO_ASP * pano.length) }));
  let y = -TIERS[0].h;
  TIERS.forEach(T => { T.y0 = y; y += T.h; });
  const TOP = y; YC = TOP - 5;
  // postrzępiony grzbiet szczytu (okresowy w poziomie, więc pętla się zgadza)
  const ridge = x => { const k = TAU * x / W; return 1.4 * Math.pow(0.5 + 0.5 * Math.sin(3 * k + 0.7), 2) + 0.6 * Math.pow(0.5 + 0.5 * Math.sin(7 * k + 2.1), 3) + 0.25 * Math.sin(17 * k); };
  const tierY = n => { const T = TIERS.find(t => t.name === n); return [T.y0, T.y0 + T.h]; };

  const loadImg = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
  const FADE = 0.3;                              // dolne 30% pasa przenika w piętro poniżej
  async function panoTex(list, fade) {           // kilka panoram dookoła, z miękkim przejściem między nimi
    const items = await Promise.all(list.map(async e => {            // brak nowej grafiki → zastępcza (alt)
      try { return { img: await loadImg(e.src || e), flip: !!e.flip }; } catch (err) { if (!e.alt) throw err; return { img: await loadImg(e.alt.src || e.alt), flip: !!e.alt.flip }; } }));
    const H0 = Math.max(...items.map(o => o.img.height)), w0 = items.reduce((a, o) => a + o.img.width * H0 / o.img.height, 0) * 0.86;
    const H = Math.round(Math.min(H0, H0 * 8192 / w0)), ws = items.map(o => o.img.width * H / o.img.height);   // tekstura najwyżej 8192 px szerokości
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
  const CH_OF = { B: 0, 'Ł0': 0, P1: 0, 'Ł1': 1, P2: 1, 'Ł2': 2, P3: 2, 'Ł3': 2, P4: 3 };
  const lifeU = [0, 1, 2, 3].map(() => ({ value: 0.15 })), lifeWant = [0.15, 0.15, 0.15, 0.15];
  /* Zawijanie pod szczytem: na dole zbocze jest płaskie, wyżej coraz mocniej zawija się w walec wokół szczytu
     (wygląda, jakbyśmy obchodzili górę dookoła). Robi to shader dla wszystkiego, co leży na górze. */
  const BU = { uCamX: { value: 0 }, uYB0: { value: 0 }, uYT: { value: 1 }, uW: { value: W }, uYC: { value: YC }, uRC: { value: W / TAU } };
  BU.uYT.value = TOP - 2.5;
  const CAP_Y0 = TOP - 9.2, CAP_Y1 = TOP - 4.6;   // od CAP_Y0 całą kopułę szczytu pokrywa „czapa” z tekstury skał (bez rozciągania); ściany kończą się na CAP_Y1
  const BEND_GLSL = `uniform float uCamX, uYB0, uYT, uW, uYC, uRC;
    varying float vBA; varying float vBY;
    vec3 bendP(vec3 p) {
      // kształt: podnóże szerokie i prawie płaskie, wyżej coraz węższe (promień r zależy od wysokości)
      float b = 0.42 + 0.58 * smoothstep(uYB0, uYT, p.y);
      vBA = 0.0; vBY = p.y;
      float r = uW / (6.2831853 * b);
      float zs = (p.y >= 0.0 ? -0.42 * p.y : -0.42 * p.y + 0.16 * p.y * p.y) - (p.y > uYC ? 0.2 * (p.y - uYC) * (p.y - uYC) : 0.0);
      // obrót: JEDEN kąt dla całej góry (liczony z promienia na wysokości kamery), więc czubek nie kręci się szybciej niż reszta
      float rr = r + (p.z - zs), ang = (p.x - uCamX) / uRC;
      vBA = ang;
      // czubek domyka się łagodnie i nieregularnie, a na samej górze zbiega się w jeden punkt
      // kopuła: od uYT-3.5 do górnej krawędzi (uYT+2.5) zbocze zaokrągla się jak ćwiartka okręgu i zamyka w punkcie
      float a0 = p.x * 6.2831853 / uW;   // stały kąt (kształt czubka nie zmienia się przy obrocie)
      float n = 0.12 * sin(3.0 * a0 + 1.3) + 0.07 * sin(7.0 * a0 + 0.4) + 0.04 * sin(13.0 * a0 + 2.2);
      float ys = uYT - 3.5, t = clamp((p.y - ys) / 6.0, 0.0, 1.0), ph = t * 1.5707963;
      // nierówności zanikają przy samym wierzchołku: wszystkie pasy schodzą się w JEDEN gładki, zaokrąglony punkt (bez szwów i dziur)
      rr *= pow(max(cos(ph), 0.0), 1.0 + n * cos(ph));
      float yy = p.y < ys ? p.y : ys + sin(ph) * (6.0 + r * 0.22) + r * 0.16 * n * sin(2.0 * ph);
      return vec3(uCamX + rr * sin(ang), yy, zs - r + rr * cos(ang));
    }
  `;
  const smJ = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const radAt = y => W / (TAU * (0.42 + 0.58 * smJ(BU.uYB0.value, BU.uYT.value, y)));   // promień góry na danej wysokości
  function bendJS(x, y, z) {                          // to samo co bendP w shaderze — gdzie punkt naprawdę ląduje na ekranie
    const uYT = BU.uYT.value, r = radAt(y), zs = zBase(y), cx = BU.uCamX.value;
    let rr = r + (z - zs); const ang = (x - cx) / BU.uRC.value, a0 = x * TAU / W;
    const n = 0.12 * Math.sin(3 * a0 + 1.3) + 0.07 * Math.sin(7 * a0 + 0.4) + 0.04 * Math.sin(13 * a0 + 2.2);
    const ys = uYT - 3.5, t = Math.min(1, Math.max(0, (y - ys) / 6)), ph = t * Math.PI / 2;
    rr *= Math.pow(Math.max(Math.cos(ph), 0), 1 + n * Math.cos(ph));
    const yy = y < ys ? y : ys + Math.sin(ph) * (6 + r * 0.22) + r * 0.16 * n * Math.sin(2 * ph);
    return new THREE.Vector3(cx + rr * Math.sin(ang), yy, zs - r + rr * Math.cos(ang));
  }
  function bendify(mat) {
    if (mat.__b) return; mat.__b = true;
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => {
      if (prev) prev.call(mat, sh, r);
      Object.assign(sh.uniforms, BU);
      sh.vertexShader = BEND_GLSL + sh.vertexShader
        .replace('#include <project_vertex>', 'vec4 wpB = modelMatrix * vec4(transformed, 1.0); wpB.xyz = bendP(wpB.xyz); vec4 mvPosition = viewMatrix * wpB; gl_Position = projectionMatrix * mvPosition;')
        .replace('vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );', 'vec4 wcB = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0); wcB.xyz = bendP(wcB.xyz); vec4 mvPosition = viewMatrix * wcB;');
      // zawinięta góra rysowana tylko raz dookoła (bez nakładających się kopii zbocza)
      if (sh.vertexShader.includes('wpB')) sh.fragmentShader = 'varying float vBA; varying float vBY;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n  if (abs(vBA) > 3.14159) discard;' + (mat.userData.cap || !mat.userData.wall ? '' : '\n  if (vBY > ' + (CAP_Y1 + 1.3).toFixed(3) + ') discard;'));
    };
    mat.customProgramCacheKey = () => 'bend|' + mat.type + '|' + (prev ? prev.toString().length : 0);
    mat.needsUpdate = true;
  }
  function withLife(mat, ci) {                     // wyschnięta, płowa ziemia ↔ soczyste kolory (zależnie od postępu)
    mat.onBeforeCompile = sh => {
      sh.uniforms.uLife = lifeU[ci];
      sh.fragmentShader = 'uniform float uLife;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        // świat jest kolorowy od początku (lekko przygaszony i ciepły), a z postępem coraz bardziej soczysty
        float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
        // mocniej nasycone barwy od samego początku (szare skały dostają ciepły odcień), z postępem jeszcze bardziej soczyste
        vec3 warm = vec3(lum) * vec3(1.05, 1.0, 0.9);
        diffuseColor.rgb = max(mix(warm, diffuseColor.rgb, 1.35 + 0.35 * uLife), 0.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.02, 1.06, 0.96), 0.6);   // odrobinę więcej zieleni
        diffuseColor.rgb *= mix(1.05, 1.1, uLife);`);
    };
    return mat;
  }
  const walls = new THREE.Group(); M.add(walls);       // trzy kopie zbocza obok siebie — przesuwane razem z kamerą (pętla)
  function wall(T, map, idx) {
    const ov = idx > 0 ? T.h * FADE / (1 - FADE) : 0, H = T.h + ov, cy = T.y0 - ov + H / 2;
    const g = new THREE.PlaneGeometry(W, H, 220, 24), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + W / 2; let yy = p.getY(i) + cy;
      p.setXYZ(i, x, yy, zOf(x, yy) + 0.012 * idx);
    }
    g.computeVertexNormals();
    const fm = fxMaps(map);
    const mat = withLife(new THREE.MeshStandardMaterial({ map, normalMap: fm && fm.nt, normalScale: new THREE.Vector2(0.7, 0.7), roughnessMap: fm && fm.rt, roughness: 1, metalness: 0, transparent: idx > 0, polygonOffset: true, polygonOffsetFactor: -idx, polygonOffsetUnits: -idx }), CH_OF[T.name]);
    { const pv = mat.onBeforeCompile; mat.onBeforeCompile = (sh, r) => { if (pv) pv.call(mat, sh, r); sh.uniforms.uTime = FXU.uTime;
      sh.fragmentShader = 'uniform float uTime;\n' + NOISE_GLSL + sh.fragmentShader.replace('#include <opaque_fragment>', `
        vec3 fxV = normalize(vViewPosition);
        float fxFr = pow(1.0 - clamp(dot(normalize(normal), fxV), 0.0, 1.0), 3.0);
        outgoingLight += vec3(1.0, 0.85, 0.6) * fxFr * 0.22;                       // 09 Fresnel rim light
        float fxCl = fxF(vMapUv * vec2(30.0, 4.0) + vec2(uTime * 0.012, uTime * 0.004));
        outgoingLight *= 0.86 + 0.2 * smoothstep(0.3, 0.7, fxCl);                     // 01 szum: przesuwające się cienie chmur
        #include <opaque_fragment>`); }; }
    mat.userData.wall = true;
    // wersja bez efektów (jak przed shaderami) — przełączana w Ustawieniach
    const plain = withLife(new THREE.MeshLambertMaterial({ map, transparent: idx > 0, polygonOffset: true, polygonOffsetFactor: -idx, polygonOffsetUnits: -idx }), CH_OF[T.name]);
    plain.userData.wall = true;
    [-1, 0, 1].forEach(k => { const m = new THREE.Mesh(g, FXC.level > 0 ? mat : plain); m.userData.fxM = mat; m.userData.plM = plain; m.position.x = k * W; m.renderOrder = idx; walls.add(m); });
  }
  let built = false, capM = null, pixReady = false;
  function build() {
    if (built) return; built = true;
    let loaded = 0;
    TIERS.forEach((T, i) => panoTex(T.pano, i > 0).then(t => {
      wall(T, t, i);
      // mała kopia pikseli: po niej szukamy na obrazku ziemnych dróżek, na których staną kółka zadanek
      const src = t.image; T.src = src; const w = 1536, h = Math.round(src.height * w / src.width), c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d'); x.drawImage(src, 0, 0, w, h); T.pix = { d: x.getImageData(0, 0, w, h).data, w, h, ov: i > 0 ? T.h * FADE / (1 - FADE) : 0 };
    }).catch(() => {}).finally(() => { ++loaded; setLoad(loaded / TIERS.length); if (loaded === TIERS.length) { pixReady = true; buildTwin(); if (data) layout(); } }));
    { // czapa szczytu
      const tex = L.load(A + 'pano/szczyt.webp'); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      const H = TOP - CAP_Y0, NX = 256, NY = 64, g = new THREE.PlaneGeometry(W, H, NX, NY), p = g.attributes.position, uv = g.attributes.uv, col = [];
      const uYT = TOP - 2.5, sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
      const TILE = 7.5, sAcc = new Float32Array(NX + 1), prev = [], polar = [];
      // tekstura szczytu „rozwinięta” od wierzchołka: odległość liczona po powierzchni kopuły (jak skórka pomarańczy),
      // więc skały nie są ani rozciągnięte na zboczach, ani ściągnięte w punkt na samej górze
      for (let i = 0; i < p.count; i++) {
        const row = Math.floor(i / (NX + 1)), c = i % (NX + 1);
        const x = p.getX(i) + W / 2, yy = p.getY(i) + CAP_Y0 + H / 2, th = TAU * x / W;
        p.setXYZ(i, x, yy, zOf(x, yy) + 0.3);           // trochę nad ścianą, żeby nigdzie jej nie przebijała (brzeg i tak jest przezroczysty)
        const n = 0.12 * Math.sin(3 * th + 1.3) + 0.07 * Math.sin(7 * th + 0.4) + 0.04 * Math.sin(13 * th + 2.2);
        const r = W / (TAU * (0.42 + 0.58 * sm(tierY('Ł2')[0], uYT, yy))), ys = uYT - 3.5;
        const t = Math.min(1, Math.max(0, (yy - ys) / 6)), ph = t * Math.PI / 2;
        const rr = (r + bump(x, yy) + 0.3) * Math.pow(Math.max(Math.cos(ph), 0), 1 + n * Math.cos(ph));           // jak w shaderze (bendP)
        const yb = yy < ys ? yy : ys + Math.sin(ph) * (6 + r * 0.22) + r * 0.16 * n * Math.sin(2 * ph);
        if (row === 0) sAcc[c] = 0; else sAcc[c] += Math.hypot(rr - prev[c][0], yb - prev[c][1]);
        prev[c] = [rr, yb];
        uv.setXY(i, 0.5 + sAcc[c] * Math.sin(th) / TILE, 0.5 + sAcc[c] * Math.cos(th) / TILE);
        polar.push(th, sAcc[c]);
        const jag = 1.1 * Math.sin(5 * th + 0.8) + 0.6 * Math.sin(11 * th + 2.3) + 0.35 * Math.sin(23 * th + 1.1);   // poszarpana granica, jak linia śniegu
        col.push(1, 1, 1, Math.pow(sm(CAP_Y0 + 1.6 + jag, CAP_Y1 - 0.4 + jag * 0.6, yy), 0.8));   // miękkie, nieregularne przejście ze ściany w czapę
      }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.computeVertexNormals();
      const mat = withLife(new THREE.MeshLambertMaterial({ map: tex, transparent: true, vertexColors: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -12, polygonOffsetUnits: -12 }), 3); mat.userData.cap = true;
      [-1, 0, 1].forEach(k => { const m = new THREE.Mesh(g, mat); m.position.x = k * W; m.renderOrder = 12; walls.add(m); });
      // jeśli jest okrągły obrazek całego szczytu z góry (szczyt-kolo.webp), kładziemy go raz na całą kopułę: środek = wierzchołek, brzeg = dół czapy
      L.load(A + 'pano/szczyt-kolo.webp?v=2', t2 => {
        t2.colorSpace = THREE.SRGBColorSpace; t2.anisotropy = 8;
        let sMax = 0; for (let i = 1; i < polar.length; i += 2) sMax = Math.max(sMax, polar[i]);
        for (let i = 0; i < p.count; i++) { const th = polar[2 * i], q = polar[2 * i + 1] / sMax * 0.49; uv.setXY(i, 0.5 + q * Math.sin(th), 0.5 + q * Math.cos(th)); }
        uv.needsUpdate = true; mat.map = t2; mat.needsUpdate = true; sumMat = mat; sumTex.sucha = t2;
        // po finale: ten sam szczyt, ale kupa głazów rozbita i koryto z wodą
        L.load(A + 'pano/szczyt-kolo-woda.webp?v=1', t3 => { t3.colorSpace = THREE.SRGBColorSpace; t3.anisotropy = 8; sumTex.woda = t3; }, undefined, () => {});
      }, undefined, () => {});
    }
    { const t = L.load(A + 'pano/p4b.webp'); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 0.6);
      capM = new THREE.Mesh(new THREE.CylinderGeometry(0.5, W / (2 * Math.PI) + 0.3, 2.2, 64, 1, false), withLife(new THREE.MeshLambertMaterial({ map: t }), 3));
      capM.userData.noBend = true; capM.visible = false; }
    scatterAll();
  }

  /* mgła i chmury */
  const puff = document.createElement('canvas'); puff.width = puff.height = 128;
  { const x = puff.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.5, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  const puffT = new THREE.CanvasTexture(puff), high = [];
  function cloudTex(seed) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
    let r = seed; const rn = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    const blobs = Array.from({ length: 9 }, () => [90 + rn() * 330, 150 - rn() * 60, 45 + rn() * 55]);
    blobs.forEach(([bx, by, br]) => { const g = x.createRadialGradient(bx, by + br * 0.35, br * 0.2, bx, by + br * 0.35, br * 1.1); g.addColorStop(0, 'rgba(190,205,218,0.55)'); g.addColorStop(1, 'rgba(190,205,218,0)'); x.fillStyle = g; x.fillRect(0, 0, 512, 256); });
    blobs.forEach(([bx, by, br]) => { const g = x.createRadialGradient(bx - br * 0.2, by - br * 0.25, br * 0.1, bx, by, br); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.7, 'rgba(250,252,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(bx, by, br, 0, 7); x.fill(); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const clouds = Array.from({ length: 4 }, (_, i) => cloudTex(i * 7919 + 13));
  /* chmury spowijające nieodkryte etapy aż po szczyt; podnoszą się (rozwiewają) z każdym odkrytym zadankiem */
  const cover = [];
  for (let r = 0; r < 18; r++) for (let i = 0; i < 9; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: clouds[(r + i) % 4], transparent: true, depthWrite: false, fog: false, opacity: r ? 0.97 : 0.75 }));
    s.center.set(0.5, 0.0); s.scale.set(rnd(12, 15), rnd(6, 7.5), 1);
    s.userData = { dx: (i / 9 - 0.5) * 64 + rnd(-2, 2), r, sp: rnd(0.15, 0.35), dy: rnd(-0.3, 0.3) }; s.renderOrder = 41; M.add(s); cover.push(s); high.push(s);
  }
  let fogY = null, fogT = 0, lastCur = -1, pending = null, pulse = null;
  const glowMat = new THREE.SpriteMaterial({ map: puffT, color: '#ffd76a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const glow = new THREE.Sprite(glowMat); glow.scale.set(2.4, 2.4, 1); glow.renderOrder = 35; glow.visible = false; M.add(glow);
  const ring = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: '#fff1b8', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  ring.renderOrder = 35; ring.visible = false; M.add(ring);
  function tones(freqs, step, vol, dur = 1.4) {      // delikatne dzwoneczki (fala dźwięku / melodia rozwiewająca chmury)
    try {
      if (typeof SqAudio === 'undefined' || !SqAudio.enabled || SqAudio.quiet) return;
      const c = SqAudio.ac(); if (!c) return; const t = c.currentTime;
      freqs.forEach((f, k) => { const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o2.type = 'sine';
        o.frequency.value = f; o2.frequency.value = f * 2; const g2 = c.createGain(); g2.gain.value = 0.18;
        g.gain.setValueAtTime(0.0001, t + k * step); g.gain.linearRampToValueAtTime(vol, t + k * step + 0.02); g.gain.exponentialRampToValueAtTime(0.0003, t + k * step + dur);
        o.connect(g); o2.connect(g2); g2.connect(g); g.connect(c.destination); o.start(t + k * step); o2.start(t + k * step); o.stop(t + k * step + dur + 0.05); o2.stop(t + k * step + dur + 0.05); });
    } catch (e) {}
  }
  // „ziemistość” miejsca na zboczu: ile wokół jest brązowej, ubitej ziemi (dróżki) na panoramie
  function dirt(x, yy) {
    const T = TIERS.find(t => yy >= t.y0 && yy < t.y0 + t.h); if (!T || !T.pix) return 0;
    const P = T.pix, H = T.h + P.ov; let n = 0, k = 0;
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
      const xx = x + a * 0.16, y2 = yy + b * 0.12, u = (((xx % W) + W) % W) / W, v = (T.y0 + T.h - y2) / H;
      if (v < 0 || v >= 1) continue;
      const i = (Math.floor(v * P.h) * P.w + Math.floor(u * P.w)) * 4, r = P.d[i], g = P.d[i + 1], bl = P.d[i + 2], al = P.d[i + 3];
      if (al < 128) continue; k++;
      const m = (r + g + bl) / 3;
      if (r >= g - 2 && g > bl + 4 && r - bl > 16 && m > 70 && m < 205) n++;
    }
    return k ? n / k : 0;
  }
  /* „chodliwość” miejsca na panoramie: trawa i ziemia są dobre, szare skały i ich pionowe ściany — złe.
     Ściany wykrywamy po ostrym skoku jasności w pionie (krawędź półki skalnej). */
  function lumAt(T, P, H, xx, y2) {
    const u = (((xx % W) + W) % W) / W, v = (T.y0 + T.h - y2) / H; if (v < 0 || v >= 1) return -1;
    const i = (Math.floor(v * P.h) * P.w + Math.floor(u * P.w)) * 4; if (P.d[i + 3] < 128) return -1;
    return (P.d[i] + P.d[i + 1] + P.d[i + 2]) / 3;
  }
  function walk(x, yy) {
    const T = TIERS.find(t => yy >= t.y0 && yy < t.y0 + t.h); if (!T || !T.pix) return 0;
    const P = T.pix, H = T.h + P.ov; let sc = 0, k = 0, edge = 0;
    for (let a = -3; a <= 3; a++) for (let b = -2; b <= 2; b++) {
      const xx = x + a * 0.14, y2 = yy + b * 0.1, u = (((xx % W) + W) % W) / W, v = (T.y0 + T.h - y2) / H;
      if (v < 0 || v >= 1) continue;
      const i = (Math.floor(v * P.h) * P.w + Math.floor(u * P.w)) * 4, r = P.d[i], g = P.d[i + 1], bl = P.d[i + 2];
      if (P.d[i + 3] < 128) continue; k++;
      const m = (r + g + bl) / 3, sat = Math.max(r, g, bl) - Math.min(r, g, bl);
      if (m < 52) sc -= 0.7;                                                   // ciemne szczeliny i cienie pod ścianą
      else if ((g > r + 5 && m < 128) || (g >= r && m < 98)) sc -= 1.2;                          // ciemna zieleń = korony drzew (las) — tędy nie chodzimy
      else if (r >= g - 2 && g > bl + 4 && r - bl > 16 && m < 205) sc += 1;    // ziemna dróżka
      else if (g >= r - 4 && g > bl + 6 && sat > 16) sc += 0.75;               // trawa
      else if (sat < 24 && m > 168) sc += 0.25;                                // jasny żwir — osuwisko, da się przejść
      else if (sat < 24) sc -= 1.2;                                            // szara skała
      const up = lumAt(T, P, H, xx, y2 + 0.3), dn = lumAt(T, P, H, xx, y2 - 0.3);
      if (up >= 0 && dn >= 0) edge += Math.min(1, Math.abs(up - dn) / 60);
    }
    return k ? (sc - 2.0 * edge) / k : 0;
  }
  // punkt ścieżki dla ułamkowej pozycji u (między kółkami)
  let routes = [];
  function routeAt(R, sl) {                           // punkt trasy w odległości sl od jej początku
    const c = R.cum; sl = Math.max(0, Math.min(R.L, sl)); let lo = 0, hi = c.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= sl) lo = m; else hi = m; }
    const f = (sl - c[lo]) / ((c[hi] - c[lo]) || 1), a = R.pts[lo], b = R.pts[hi]; return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
  }
  const posAt = u => { const i0 = Math.max(0, Math.min(marks.length - 1, Math.floor(u))), i1 = Math.min(marks.length - 1, i0 + 1), f = u - i0, a = marks[i0].userData, b = marks[i1].userData;
    if (a.ci === b.ci && routes[a.ci]) { const q = routeAt(routes[a.ci], a.sl + (b.sl - a.sl) * f); return { x: q.x, y: q.y, lift: false, f }; }
    if (a.lift && i1 !== i0 && routes[b.ci]) {            // kolejka do początku trasy, potem pieszo po trasie do kółka
      const R2 = routes[b.ci], S = R2.pts[0], lw = Math.hypot(S.x - a.x, S.y - a.yy), sp = lw / (lw + b.sl * 2.5 + 1e-6);
      if (f < sp) { const g = f / sp; return { x: a.x + (S.x - a.x) * g, y: a.yy + (S.y - a.yy) * g, lift: true, f: g }; }
      const q = routeAt(R2, b.sl * (f - sp) / (1 - sp)); return { x: q.x, y: q.y, lift: false, f }; }
    return { x: a.x + (b.x - a.x) * f, y: a.yy + (b.yy - a.yy) * f, lift: a.lift && i1 !== i0, f }; };
  const uToY = u => { const i0 = Math.max(0, Math.min(marks.length - 1, Math.floor(u))), i1 = Math.min(marks.length - 1, i0 + 1), f = u - i0; return marks[i0].userData.yy + (marks[i1].userData.yy - marks[i0].userData.yy) * f; };
  const sky = Array.from({ length: 12 }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: clouds[i % 4], transparent: true, depthWrite: false, fog: false, opacity: 0.95 }));
    const w = 30 + Math.random() * 30; s.scale.set(w, w / 2, 1);
    s.userData = { x: (Math.random() - 0.5) * 220, dy: 4 + Math.random() * 26, z: -60 - Math.random() * 40, sp: 0.4 + Math.random() * 0.8 };
    s.renderOrder = -1; scene.add(s); return s;
  });

  /* trasy rozdziałów (świat: x w prawo dookoła góry, y w górę). Wyznaczone po namalowanych dróżkach panoram:
     szukanie najtańszej ścieżki, która idzie ZAWSZE w prawo (kamera płynnie sunie w jedną stronę), trzyma się ziemnych
     dróżek i trawy, a omija skały, drzewa i cienie. Rozdział 1: x 2–62, 2: 67–126, 3: 131–190 (piętro wyżej), szczyt: 195–206 (wspina się na czubek, nad zator). */
  const ROUTE_W = [[[2,8.1],[3,7.7],[4,7.61],[5,7.76],[6,7.69],[7,7.47],[8,7.35],[9,7.46],[10,7.84],[11,8.15],[12,8.26],[13,8.25],[14,7.99],[15,7.66],[16,7.73],[17,8.79],[18,9.16],[19,8.83],[20,8.53],[21,8.5],[22,8.67],[23,8.79],[24,8.73],[25,8.59],[26,8.36],[27,8.1],[28,7.78],[29,7.13],[30,6.63],[31,6.5],[32,6.62],[33,7.81],[34,8.89],[35,8.84],[36,8.31],[37,8.03],[38,8.15],[39,8.41],[40,8.44],[41,8.1],[42,7.91],[43,7.9],[44,7.84],[45,7.54],[46,7.31],[47,7.17],[48,7.86],[49,7.97],[50,7.82],[51,7.62],[52,7.38],[53,7.25],[54,7],[55,6.2],[56,5.57],[57,5.37],[58,5.58],[59,6.63],[60,7.71],[61,7.89],[62,8]],[[67,21.7],[68,21.63],[69,21.89],[70,22.19],[71,22.28],[72,22.13],[73,21.5],[74,21.26],[75,21.06],[76,20.93],[77,21.17],[78,21.61],[79,21.71],[80,21.93],[81,22.48],[82,22.84],[83,22.68],[84,22.24],[85,21.95],[86,21.98],[87,21.95],[88,21.55],[89,21.3],[90,21.05],[91,21.01],[92,21.19],[93,21.3],[94,21.36],[95,21.75],[96,22.24],[97,22.9],[98,24.08],[99,23.97],[100,23.6],[101,23.5],[102,23.44],[103,23.16],[104,22.67],[105,21.92],[106,21.64],[107,21.56],[108,21.29],[109,20.98],[110,20.82],[111,20.5],[112,20.89],[113,21.93],[114,22.71],[115,22.74],[116,22.3],[117,21.95],[118,21.88],[119,21.61],[120,21.42],[121,21.5],[122,21.65],[123,21.87],[124,22.03],[125,21.97],[126,21.7]],[[131,36.1],[132,35.87],[133,35.89],[134,35.88],[135,35.74],[136,35.34],[137,35.01],[138,34.92],[139,34.99],[140,34.9],[141,34.76],[142,34.62],[143,34.75],[144,35.1],[145,35.56],[146,36.64],[147,36.96],[148,37.54],[149,37.99],[150,38.27],[151,37.72],[152,37.36],[153,37.3],[154,37.1],[155,36.03],[156,35.44],[157,35.23],[158,35.03],[159,34.84],[160,34.91],[161,35.75],[162,37.09],[163,37.15],[164,36.73],[165,36.66],[166,36.5],[167,36.19],[168,35.67],[169,35.4],[170,35.16],[171,34.91],[172,34.67],[173,34.39],[174,34.38],[175,34.32],[176,34.38],[177,35.24],[178,36.78],[179,37.42],[180,37.1],[181,36.92],[182,36.88],[183,36.68],[184,36.29],[185,35.83],[186,35.49],[187,35.31],[188,35.3],[189,35.22],[190,35]],[[195,47.1],[196,47.22],[197,47.55],[198,48.05],[199,48.66],[200,49.35],[201,50.05],[202,50.74],[203,51.35],[204,51.85],[205,52.18],[206,52.3]]].map(seg => seg.map(([x, y]) => ({ x, y })));
  const ALLP = ROUTE_W.flat();
  const PY0 = ROUTE_W[0][0].y, PY1 = ROUTE_W[3][ROUTE_W[3].length - 1].y;
  const pathX = yy => { let best = ALLP[0], d = 1e9; ALLP.forEach(p => { const e = Math.abs(p.y - yy); if (e < d) { d = e; best = p; } }); return best.x; };
  const SPRING = { x: ROUTE_W[3][ROUTE_W[3].length - 1].x, y: Math.min(TOP - 0.6, PY1 + 1.6) };   // źródło pod szczytem: tu zaczyna się koryto strumyka
  const nearPath = (x, yy) => ALLP.some(p => Math.abs(wrapTo(x, p.x) - p.x) < 1.6 && Math.abs(yy - p.y) < 1.3);   // ozdoby nie stają na trasie
  const yr = pts => [Math.min(...pts.map(p => p.y)), Math.max(...pts.map(p => p.y))];
  const CH_Y = [yr(ROUTE_W[0]), yr(ROUTE_W[1]), [yr(ROUTE_W[2])[0], PY1]];   // wysokości rozdziałów (z narysowanej trasy)   // łączniki między piętrami pokonujemy kolejką

  /* obiekty z 8 widokami (pokazują stronę widzianą z kamery) */
  const ASP = { 'dzwonek-kwiat': 2.28, ptak: 1.02, 'ptak-spiew': 1.11, wagonik: 1.27, 'stacja-gora': 1.095, 'stacja-dol': 0.882, zrodlo: 1.533, echo: 0.72, swietlik: 0.96, mgielka: 0.81, 'chmurka-wesola': 1.275, 'chmurka-smutna': 1.2875,
    domek: 1.23, palec: 2.12, schodki: 1.09, dzwonek: 1.0, trzciny: 0.6, metronom: 0.59, metronom2: 0.62, mostek: 1.76,
    paproc: 0.78, bebniak: 0.99, grota: 0.99, grzybki: 0.85, kolejka: 0.87, zator: 1.06 };
  const views = [], atlas = {};
  const loadAtlas = n => atlas[n] || (atlas[n] = new Promise(r => L.load(A + 'spr/' + n + '.webp?v=3', t => { t.colorSpace = THREE.SRGBColorSpace; r(t); })));
  function spr(n, x, yy, h, ci = 3) {
    loadAtlas(n).then(base => {
      const t = base.clone(); t.repeat.set(1 / 8, 1); t.needsUpdate = true;
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, alphaTest: 0.08, color: n === 'zator' ? '#ffffff' : '#e4e6dc' }));
      m.center.set(0.5, n === 'dzwonek-kwiat' ? 0.04 : 0.12); m.scale.set(h * ASP[n], h, 1);
      m.position.set(x, yy, zOf(x, yy) + 0.15); m.userData = { bx: x, t, n, ci, h, ph: Math.random() * 6.28, side: Math.random() < 0.5 ? -1 : 1, p: lifeU[ci] ? lifeU[ci].value : 0.15, v: 0 }; m.renderOrder = 25;
      M.add(m); views.push(m);
      if (n === 'zator') { zSpr = m; zCrack.position.copy(m.position); zCrack.position.z += 0.25; zCrack.userData.bx = x; }
    });
  }
  /* kwiatki: arkusz 9×2 (wiersz górny — świeże, dolny — zwiędnięte); dwie warstwy przenikają się z postępem */
  let kwT = null;
  const kwLoad = () => kwT || (kwT = new Promise(r => L.load(A + 'spr/kwiatki.webp', t => { t.colorSpace = THREE.SRGBColorSpace;
    const sub = []; for (let row = 0; row < 2; row++) for (let k = 0; k < 9; k++) { const c = t.clone(); c.repeat.set(1 / 9, 1 / 2); c.offset.set(k / 9, row ? 0 : 0.5); c.needsUpdate = true; sub.push(c); }
    r(sub); })));
  function flower(k, x, yy, h, ci) {
    kwLoad().then(sub => {
      const mk = (tex, ro) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, alphaTest: 0.04, depthWrite: false }));
        m.center.set(0.5, 0.03); m.scale.set(h, h, 1); m.position.set(x, yy, zOf(x, yy) + 0.15 + ro); m.renderOrder = 25; M.add(m); return m; };
      const dry = mk(sub[9 + k], 0), fresh = mk(sub[k], 0.01);
      fresh.userData = { bx: x, by: yy, n: 'kwiat', ci, h, dry, ph: Math.random() * 6.28, p: lifeU[ci] ? lifeU[ci].value : 0.15, v: 0, side: Math.random() < 0.5 ? -1 : 1 };
      dry.userData = { bx: x, n: 'kwiat-dry' };
      views.push(fresh);
    });
  }
  /* zwierzęta-NPC na zboczach (owce, krowy, kozy, gęsi, króliki, lisy, sarny, jelenie, łosie) — każde z arkusza 4 klatek.
     Chodzą, skubią trawę, odpoczywają, czasem skaczą. Sprite powstaje dopiero, gdy zwierzę pierwszy raz trafi w pobliże
     kadru; poza kadrem jest ukryte i nie liczone (żadnych obliczeń ani rysowania). */
  const NPC = {   // a: proporcje klatki, h: wysokość, st: stoi, wk: klatki chodu, eat: jedzenie, rest/alert/hop/leap/flap: zachowania
    owca:   { a: 1.345, h: 0.6,  st: 0, wk: [1, 0], eat: [2, 2, 3], sp: 0.22 },
    krowa:  { a: 1.49,  h: 0.92, st: 0, wk: [1, 0], eat: [2], rest: 3, sp: 0.16 },
    koza:   { a: 0.99,  h: 0.62, st: 1, wk: [1, 2], eat: [3], leap: 2, sp: 0.3 },
    ges:    { a: 1.06,  h: 0.46, st: 0, wk: [1, 0], eat: [2], flap: 3, sp: 0.2, alt: 'ges2' },
    krolik: { a: 1.225, h: 0.34, st: 0, hop: [1, 2], eat: [3], sp: 0.55 },
    lis:    { a: 1.48,  h: 0.5,  st: 0, wk: [1, 0], eat: [2], rest: 3, sp: 0.4 },
    sarna:  { a: 1.205, h: 0.82, st: 0, wk: [1, 0], eat: [2], leap: 3, sp: 0.3 },
    jelen:  { a: 0.965, h: 1.05, st: 0, wk: [1, 0], eat: [2], alert: 3, sp: 0.26 },
    los:    { a: 1.22,  h: 1.25, st: 0, wk: [1, 0], eat: [2], alert: 3, sp: 0.2 },
  };
  // gdzie kto mieszka: [gatunek, ile grup, wielkość grupy od–do]
  // gdzie kto mieszka: [gatunek, ile stad, wielkość stada od–do]; duże stada owiec (~20), krów (~15) i saren (~7), reszta w małych grupkach
  const HABITAT = {
    B:    [['owca', 1, 18, 22], ['krowa', 1, 13, 16], ['ges', 1, 4, 6], ['krolik', 2, 1, 2], ['owca', 1, 1, 1]],
    'Ł0': [['owca', 1, 17, 21], ['ges', 1, 3, 5], ['krolik', 1, 1, 2], ['krowa', 1, 1, 1]],
    P1:   [['krowa', 1, 13, 15], ['koza', 1, 3, 5], ['krolik', 2, 1, 1], ['lis', 1, 1, 1], ['owca', 1, 1, 1]],
    'Ł1': [['sarna', 1, 6, 8], ['jelen', 1, 1, 1], ['lis', 1, 1, 1]],
    P2:   [['sarna', 1, 6, 8], ['jelen', 1, 2, 3], ['los', 1, 1, 1], ['lis', 1, 1, 1], ['krolik', 1, 1, 1], ['sarna', 1, 1, 1]],
    P3:   [['koza', 2, 2, 4]],
  };
  const critters = [], crTex = {};
  const crLoad = k => crTex[k] || (crTex[k] = new Promise(r => L.load(A + 'spr/npc-' + k + '.webp?v=1', t => { t.colorSpace = THREE.SRGBColorSpace; r(t); }, undefined, () => r(null))));
  function critterPlace(inT) {
    Object.entries(HABITAT).forEach(([tier, list]) => list.forEach(([kind, groups, g0, g1]) => {
      for (let gi = 0; gi < groups; gi++) for (let tries = 0; tries < 160; tries++) {
        const yy = inT(tier), x = rnd(0, W);
        if (nearPath(x, yy) || blockedAt(x, yy, 0.3) || critters.some(c => Math.abs(wrapTo(x, c.hx) - c.hx) < 4 && Math.abs(c.hy - yy) < 1.5)) continue;
        const n = g0 + Math.floor(Math.random() * (g1 - g0 + 1)), rx = 0.9 + 0.55 * Math.sqrt(n), ry = 0.3 + 0.12 * Math.sqrt(n);   // stado rozłożone na łące
        for (let k = 0; k < n; k++) { let cx = x, cy = yy, ok = !k;
          for (let t = 0; k && t < 10 && !ok; t++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()); cx = x + Math.cos(a) * rx * d; cy = yy + Math.sin(a) * ry * d;
            ok = !nearPath(cx, cy) && !blockedAt(cx, cy, 0.22) && !critters.some(c => c.kind === kind && Math.abs(c.hx - cx) < 0.35 && Math.abs(c.hy - cy) < 0.12); }
          if (!ok) continue;
          const C = NPC[kind], sheet = C.alt && Math.random() < 0.5 ? C.alt : kind;
          critters.push({ kind, sheet, C, hx: cx, hy: cy, x: cx, y: cy, ci: CH_OF[tier], h: C.h * rnd(0.9, 1.08), face: Math.random() < 0.5 ? 1 : -1, ph: rnd(0, 6.3),
            m: null, st: 'eat', until: 0, t0: 0, vx: 0 }); }
        break;
      }
    }));
  }
  function crNext(c, now) {                                 // następne zachowanie
    const C = c.C, r = Math.random(); c.t0 = now; c.vx = 0;
    if (c.turnTo) { /* dokończ obrót: od razu idzie w nową stronę */ }
    else if (r < 0.38) { c.st = 'eat'; c.until = now + rnd(2500, 6000); }
    else if (r < 0.6) { c.st = 'stand'; c.until = now + rnd(1500, 3500); }
    if (c.turnTo || (r >= 0.6 && r < 0.88)) {               // spacer, ale niedaleko od domu
      const off = wrapTo(c.x, c.hx) - c.hx, dir = c.turnTo || (Math.abs(off) > 2.4 ? -Math.sign(off) : (Math.random() < 0.65 ? c.face : -c.face));
      if (dir !== c.face) { c.st = 'stand'; c.face = dir; c.turnTo = dir; c.until = now + rnd(350, 600); return; }   // najpierw się odwraca, potem idzie (nigdy tyłem)
      c.turnTo = 0; c.st = C.hop ? 'hop' : 'walk'; c.vx = dir * C.sp; c.until = now + rnd(1500, 3500);
    } else if (r < 0.6) { /* jedzenie / stanie — ustawione wyżej */ }
    else if (C.rest !== undefined) { c.st = 'rest'; c.until = now + rnd(3500, 7000); }
    else if (C.leap !== undefined) { const dir = Math.abs(wrapTo(c.x, c.hx) - c.hx) > 1.5 ? -Math.sign(wrapTo(c.x, c.hx) - c.hx) : c.face; c.face = dir; c.st = 'leap'; c.vx = dir * C.sp * 3; c.until = now + 650; }
    else if (C.flap !== undefined) { c.st = 'flap'; c.until = now + 900; }
    else if (C.alert !== undefined) { c.st = 'alert'; c.until = now + rnd(1800, 3200); }
    else { c.st = 'stand'; c.until = now + 2000; }
  }
  function critterStep(now, dt) {
    critters.forEach(c => {
      const near = !far && Math.abs(wrapTo(c.x, camX) - camX) < 15 && Math.abs(c.y - camY) < 11;
      if (!near) { if (c.m) c.m.visible = false; if (c.sh) c.sh.visible = false; return; }
      if (!c.m) {                                           // tworzymy dopiero teraz
        const m = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, alphaTest: 0.3 }));
        m.material.onBeforeCompile = sh => { sh.uniforms.uFx = FXU.uFx; sh.fragmentShader = 'uniform float uFx;\n' + sh.fragmentShader.replace('#include <alphatest_fragment>', `
          float fxE = 0.0; vec2 fxD = vec2(0.006, 0.012);
          fxE += 1.0 - texture2D(map, vMapUv + vec2(fxD.x, 0.0)).a; fxE += 1.0 - texture2D(map, vMapUv - vec2(fxD.x, 0.0)).a;
          fxE += 1.0 - texture2D(map, vMapUv + vec2(0.0, fxD.y)).a; fxE += 1.0 - texture2D(map, vMapUv - vec2(0.0, fxD.y)).a;
          diffuseColor.rgb += vec3(1.0, 0.55, 0.35) * clamp(fxE * 0.5, 0.0, 1.0) * 0.45 * uFx;   // 06 SSS: światło przeświecające przez brzegi
          #include <alphatest_fragment>`); };
        m.center.set(0.5, 0.03); m.renderOrder = 26; m.visible = false; M.add(m); c.m = m;
        const shT = fxShadowTex(), sh = new THREE.Sprite(new THREE.SpriteMaterial({ map: shT, transparent: true, depthWrite: false, opacity: 0.55 }));   // 05 miękki cień pod zwierzęciem
        sh.center.set(0.5, 0.5); sh.renderOrder = 25; M.add(sh); c.sh = sh;
        crLoad(c.sheet).then(t => { if (!t) return; const tx = t.clone(); tx.repeat.set(0.25, 1); tx.needsUpdate = true; m.material.map = tx; m.material.needsUpdate = true; c.ready = true; });
      }
      if (!c.ready) return;
      if (now > c.until) crNext(c, now);
      const C = c.C, k = now - c.t0; let f = C.st, lift = 0;
      if (c.st === 'eat') f = C.eat[Math.floor(k / 700 + c.ph) % C.eat.length];
      else if (c.st === 'walk') f = C.wk[Math.floor(k / 170) % C.wk.length];   // szybsze przebieranie nogami
      else if (c.st === 'hop') { const u = (k % 520) / 520; f = u < 0.6 ? C.hop[0] : C.hop[1]; lift = Math.sin(Math.min(1, u / 0.6) * Math.PI) * 0.12; }
      else if (c.st === 'leap') { const u = Math.min(1, k / 650); f = C.leap; lift = Math.sin(u * Math.PI) * 0.35; }
      else if (c.st === 'flap') { f = C.flap; lift = Math.sin(Math.min(1, k / 900) * Math.PI) * 0.08; }
      else if (c.st === 'rest') f = C.rest;
      else if (c.st === 'alert') f = C.alert;
      if (c.vx && !(c.st === 'hop' && lift <= 0.001)) {
        const nx = c.x + c.vx * dt, ahead = nx + Math.sign(c.vx) * c.h * C.a * 0.5;
        if (blockedAt(ahead, c.y, 0.12) || nearPath(ahead, c.y)) { c.vx = 0; c.st = 'stand'; c.until = now + rnd(500, 900); c.turnTo = -c.face; c.face = -c.face; }   // przed drzewem / skałą / ścieżką zawraca
        else c.x = nx;
      }
      const bob = c.st === 'walk' ? Math.abs(Math.sin(k / 130)) * 0.015 : 0, life = lifeU[c.ci] ? lifeU[c.ci].value : 1;
      const tm = c.m.material.map; tm.repeat.x = c.face > 0 ? 0.25 : -0.25; tm.offset.x = c.face > 0 ? f / 4 : (f + 1) / 4;   // w lewo: lustrzane odbicie tekstury (ujemna skala sprite'a nie odwraca)
      c.m.scale.set(c.h * C.a, c.h, 1);
      const x = camX + wrapTo(c.x, camX) - camX;
      c.m.position.set(x, c.y + lift + bob, zOf(x, c.y) + 0.22);
      c.m.material.color.setScalar(0.86 + 0.14 * Math.min(1, life));
      c.m.visible = true;
      if (c.sh) { c.sh.visible = FXC.level > 0; c.sh.scale.set(c.h * C.a * 0.95, c.h * 0.2, 1); c.sh.position.set(x + 0.08, c.y + 0.02, zOf(x, c.y) + 0.2); c.sh.material.opacity = 0.5 - lift; }
    });
  }
  let fxShT = null;
  function fxShadowTex() { if (fxShT) return fxShT; const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(64, 32, 2, 64, 32, 62);
    g.addColorStop(0, 'rgba(20,30,20,0.85)'); g.addColorStop(0.5, 'rgba(20,30,20,0.4)'); g.addColorStop(1, 'rgba(20,30,20,0)'); x.fillStyle = g; x.save(); x.scale(1, 0.5); x.fillRect(0, 0, 128, 128); x.restore(); fxShT = new THREE.CanvasTexture(c); return fxShT; }
  /* pęknięcia Zatora: świecące rysy, coraz więcej z każdym rozdziałem */
  let zSpr = null, story = 0, finaleSeen = false, shakeT = -9, shakeA = 0;
  const crackCv = document.createElement('canvas'); crackCv.width = crackCv.height = 256;
  const crackT = new THREE.CanvasTexture(crackCv); crackT.colorSpace = THREE.SRGBColorSpace;
  const zCrack = new THREE.Sprite(new THREE.SpriteMaterial({ map: crackT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  zCrack.center.set(0.5, 0.12); zCrack.scale.set(2.4, 2.4, 1); zCrack.renderOrder = 27; zCrack.visible = false; M.add(zCrack);
  function drawCracks(level) {                      // level 0..3 (ile rozdziałów ukończono)
    const x = crackCv.getContext('2d'); x.clearRect(0, 0, 256, 256);
    let r = 7; const rn = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    const n = [0, 3, 6, 10][Math.min(3, level)];
    for (let i = 0; i < n; i++) {
      let px = 128 + (rn() - 0.5) * 60, py = 150 + (rn() - 0.5) * 50;
      x.beginPath(); x.moveTo(px, py);
      for (let k = 0; k < 5; k++) { px += (rn() - 0.5) * 46; py += (rn() - 0.65) * 40; x.lineTo(px, py); }
      x.shadowColor = '#ffd36b'; x.shadowBlur = 14; x.strokeStyle = 'rgba(255,226,140,0.95)'; x.lineWidth = 3 + level; x.stroke();
    }
    crackT.needsUpdate = true;
  }
  /* mieszkańcy i elementy fabuły: stoją przy ścieżce (nad nią albo pod nią), widoczne zależnie od postępu */
  const STORY = { story: () => story, fin: () => finaleSeen };
  function deco(n, x, yy, h, o = {}) {              // jak spr(), ale z opcjami: when (kiedy widać), bob (unoszenie), view (stały widok), glow
    return loadAtlas(n).then(base => {
      const t = base.clone(); t.repeat.set(1 / 8, 1); t.needsUpdate = true;
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, alphaTest: 0.05, depthWrite: !o.glow, side: o.flip ? THREE.DoubleSide : THREE.FrontSide }));   // lustrzane odbicie: ujemna skala, więc obie strony
      m.center.set(0.5, 0.12); m.scale.set(h * ASP[n] * (o.wide || 1) * (o.flip ? -1 : 1), h, 1);
      m.position.set(x, yy, zOf(x, yy) + (o.out || 0.3));
      m.userData = Object.assign({ bx: x, by: yy, t, n, ci: 3, h, ph: Math.random() * 6.28, deco: true }, o);
      m.renderOrder = o.glow ? 33 : o.gate ? 44 : 26; if (o.gate) m.material.depthTest = false; M.add(m); views.push(m); return m;   // chmurka-bramka zasłania kropki ścieżki
    });
  }
  const besidePath = (yy, dy, dx = 0) => [pathX(yy) + dx, yy + dy];
  let lift = null, wag = null, mgielki = [];
  const bird = { mode: 'sit', at: -1, from: null, t0: 0, next: 4000, sit: null, sing: null, fly: null };
  function birdSpot(i) { const mk = marks[i].userData; return { x: mk.x + 1.5, y: mk.yy + 0.45 }; }
  function chirp(note) {                              // krótkie ćwierknięcie: dwie szybkie nutki w wysokiej oktawie
    try {
      if (typeof SqAudio === 'undefined' || !SqAudio.enabled || SqAudio.quiet) return;
      const c = SqAudio.ac(); if (!c) return;
      const f = (SqAudio.FREQ[note] || 523.25) * 4, t = c.currentTime;
      [0, 0.13, 0.3].forEach((d, k) => {
        const o = c.createOscillator(), g = c.createGain(); o.type = 'sine';
        o.frequency.setValueAtTime(f * (k === 1 ? 1.12 : 1), t + d); o.frequency.exponentialRampToValueAtTime(f * (k === 1 ? 1.25 : 1.06), t + d + 0.08);
        g.gain.setValueAtTime(0.0001, t + d); g.gain.linearRampToValueAtTime(0.035, t + d + 0.015); g.gain.exponentialRampToValueAtTime(0.0003, t + d + 0.12);
        o.connect(g); g.connect(c.destination); o.start(t + d); o.stop(t + d + 0.14);
      });
    } catch (e) {}
  }
  function birdStep(now, busy) {                   // ptaszek-podpowiadacz: mały, z profilu, krąży nad bieżącym zadankiem i czasem ćwierka pierwszą nutę
    const f = bird.fly; if (!f || !marks[cur]) return;
    const to = birdSpot(cur), t = now / 1000;
    if (bird.at < 0) { bird.at = cur; bird.x = to.x; bird.y = to.y + 1; }
    if (bird.at !== cur && !busy) { bird.from = { x: bird.x, y: bird.y }; bird.at = cur; bird.t0 = now; bird.mode = 'fly'; }
    let x, y;
    if (bird.mode === 'fly') {                         // przelot łukiem do nowego zadanka
      const T = 1300, k = Math.min(1, (now - bird.t0) / T), e = k * k * (3 - 2 * k), dx = wrapTo(to.x, bird.from.x) - bird.from.x;
      x = bird.from.x + dx * e; y = bird.from.y + (to.y + 1 - bird.from.y) * e + Math.sin(k * Math.PI) * 1.6;
      if (k >= 1) { bird.mode = 'sit'; bird.next = now + 2500; }
    } else {                                           // krąży nad zadankiem (sit = leci spokojnie, sing = ćwierka i podskakuje w locie)
      x = to.x + 1.3 * Math.sin(t * 0.7); y = to.y + 1 + 0.3 * Math.sin(t * 1.4) + (bird.mode === 'sing' ? Math.abs(Math.sin(now / 110)) * 0.15 : 0);
      if (bird.mode === 'sit' && now > bird.next && story < 3 && !finaleSeen) { bird.mode = 'sing'; bird.next = now + 1500; chirp(data && data.hint); }
      else if (bird.mode === 'sing' && now > bird.next) { bird.mode = 'sit'; bird.next = now + 7000 + Math.random() * 5000; }
    }
    const dir = wrapTo(x, bird.x) - bird.x; if (Math.abs(dir) > 0.0005) bird.face = dir > 0 ? 1 : -1;
    bird.x = x; bird.y = y;
    f.visible = !far; f.position.set(wrapTo(x, camX), y, zOf(x, y) + 0.9);
    f.material.map.offset.x = ((bird.face < 0 ? 2 : 0) + (Math.floor(now / (bird.mode === 'sing' ? 70 : 120)) % 2)) / 4;
  }
  /* ptaki-NPC jak kawki: małe, z profilu, w grupkach. Grupka lata, ląduje na zboczu, ptaki chodzą, podskakują
     i dziobią ziemię, potem zrywają się i lecą dalej. Czasem grupka przelatuje tuż przed kamerą jak chmurka. */
  const flock = [], frontBirds = [];
  let sitTex = null;
  // arkusz ptak-ruch.webp: 8 kolumn (0–3 w prawo, 4–7 w lewo) × 5 wierszy: lot, chód, dziobanie, start/lądowanie, trzy czwarte od tyłu
  const PR = { lot: 0, chod: 1, dziob: 2, start: 3, tyl: 4 };
  const pFrame = (t, row, c, face) => { t.offset.set(((face < 0 ? 4 : 0) + c) / 8, 1 - (row + 1) / 5); };
  function flockBuild() {
    L.load(A + 'spr/ptak-ruch.webp?v=1', st => { st.colorSpace = THREE.SRGBColorSpace; sitTex = st;
      const mk = (sc, ro, inScene) => { const t = st.clone(); t.repeat.set(1 / 8, 1 / 5); t.needsUpdate = true;
        const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, alphaTest: 0.35, fog: !inScene, depthTest: !inScene }));   // wyższy próg: bez ciemnej obwódki
        m.center.set(0.5, 0.1); m.scale.set(sc, sc, 1); m.renderOrder = ro; (inScene ? scene : M).add(m); m.userData = { t }; return m; };
      for (let g = 0; g < 5; g++) {
        const grp = { mode: 'fly', t0: performance.now() - g * 2500, dur: rnd(5000, 8000), x: camX + rnd(-16, 16), y: camY + rnd(0, 5), vx: rnd(1.3, 2) * (g % 2 ? -1 : 1), birds: [] };
        for (let k = 0; k < 4; k++) { const sc = rnd(0.24, 0.32); grp.birds.push({ m: mk(sc, 34), sc, ox: (k - 1.5) * 0.45 + rnd(-0.15, 0.15), oy: rnd(-0.25, 0.25), ph: rnd(0, 6.3), fl: rnd(60, 85), gx: 0, gv: 0, gvy: 0, gyo: 0, face: 1, peck: -1e9, nextAct: 0, look: 0 }); }
        flock.push(grp);
      }
      for (let k = 0; k < 3; k++) { const m = mk(0.36, 47, true); m.visible = false; frontBirds.push({ m, k }); }
      frontBirds.next = performance.now() + 4000; frontBirds.on = false;
    }, undefined, () => {});
  }
  function flockStep(now, dt) {
    const t = now / 1000;
    flock.forEach(g => {
      let rx = wrapTo(g.x, camX) - camX;
      if (g.mode === 'fly') {
        g.x += g.vx * dt; if (g.up && now - g.t0 < 900) g.y += dt * 1.4;   // zerwanie się z ziemi: najpierw w górę
        rx = wrapTo(g.x, camX) - camX;
        if (Math.abs(rx) > 24) { g.vx = Math.abs(g.vx) * (rx > 0 ? -1 : 1); g.x = camX + (rx > 0 ? 22 : -22); g.y = camY + rnd(0, 5); g.up = false; rx = g.x - camX; }
        if (now - g.t0 > g.dur && Math.abs(rx) < 15) {                     // ląduje na zboczu niedaleko
          g.mode = 'land'; g.t0 = now; g.fx = g.x; g.fy = g.y; g.tx = g.x + g.vx * 1.2; g.ty = Math.max(PY0 - 1, camY + rnd(-2.5, 2)); }
      } else if (g.mode === 'land') {
        const k = Math.min(1, (now - g.t0) / 1200), e = k * k * (3 - 2 * k);
        g.x = g.fx + (g.tx - g.fx) * e; g.y = g.fy + (g.ty - g.fy) * e + Math.sin(k * Math.PI) * 0.4; rx = wrapTo(g.x, camX) - camX;
        if (k >= 1) { g.mode = 'ground'; g.t0 = now; g.dur = rnd(5000, 9000); g.birds.forEach(b => { b.gx = b.ox; b.gyo = 0; b.gv = b.gvy = 0; b.look = 0; b.face = Math.sign(g.tx - g.fx) || 1; b.nextAct = now + rnd(200, 1200); }); }
      } else if (g.mode === 'ground' && now - g.t0 > g.dur) { g.mode = 'fly'; g.up = true; g.t0 = now; g.dur = rnd(5000, 9000); g.vx = rnd(1.3, 2) * (Math.random() < 0.5 ? -1 : 1); }
      g.birds.forEach(b => {
        const m = b.m, tx = m.userData.t; m.visible = !far; m.material.rotation = 0; m.scale.set(b.sc, b.sc, 1);
        if (g.mode === 'ground') {                                       // chodzi, podskakuje i dziobie jak kawka
          if (now > b.nextAct) { const r = Math.random();
            if (r < 0.45) { const a = rnd(0, Math.PI * 2), v = rnd(0.35, 0.7); b.gv = v * Math.cos(a); b.gvy = v * 0.6 * Math.sin(a); b.look = 0; b.nextAct = now + rnd(500, 1300); }   // drepcze w różne strony
            else if (r < 0.8) { b.gv = b.gvy = 0; b.look = 0; b.peck = now; b.nextAct = now + rnd(700, 1100); }        // dziobie
            else { b.gv = b.gvy = 0; b.look = Math.random() < 0.6 ? 1 : 0; b.nextAct = now + rnd(600, 1400); } }      // stoi, czasem odwraca się w głąb zbocza
          b.gx = Math.max(-1.3, Math.min(1.3, b.gx + b.gv * dt)); b.gyo = Math.max(-0.45, Math.min(0.45, b.gyo + b.gvy * dt));
          if (Math.abs(b.gv) > 0.05) b.face = b.gv > 0 ? 1 : -1;
          const moving = b.gv || b.gvy, x = g.x + b.gx, y = g.y + b.oy * 0.5 + b.gyo, pt = now - b.peck;
          // nie zawsze idealnie bokiem: idąc w górę zbocza albo rozglądając się — trzy czwarte od tyłu; nigdy przodem do ekranu
          const away = b.look || (b.gvy > 0.12 && b.gvy > Math.abs(b.gv) * 0.5);
          let hop = 0;
          if (pt < 640) pFrame(tx, PR.dziob, [0, 1, 2, 2, 2, 3, 3, 0][Math.floor(pt / 80)] || 0, b.face);   // pochyla się, dziobie ziarenko, unosi głowę
          else if (away) { pFrame(tx, PR.tyl, 0, b.face); if (moving) hop = Math.abs(Math.sin(now / 90 + b.ph)) * 0.04; }
          else if (moving) pFrame(tx, PR.chod, Math.floor(now / 110 + b.ph) % 4, b.face);
          else pFrame(tx, PR.chod, 3, b.face);
          m.position.set(camX + wrapTo(x, camX) - camX, y + hop, zOf(x, y) + 0.2);
        } else {
          const x = g.x + b.ox + 0.12 * Math.sin(t * 2 + b.ph), y = g.y + b.oy + 0.15 * Math.sin(t * 2.6 + b.ph);
          const dir = g.mode === 'land' ? Math.sign(g.tx - g.fx) || 1 : Math.sign(g.vx), since = now - g.t0;
          if (g.mode === 'land' && since > 850) pFrame(tx, PR.start, 3, dir);                                    // lądowanie: skrzydła w górę, nóżki do przodu
          else if (g.mode === 'fly' && g.up && since < 330) pFrame(tx, PR.start, Math.min(2, Math.floor(since / 110)), dir);   // przysiad, wyskok, skrzydła
          else pFrame(tx, PR.lot, Math.floor(now / b.fl + b.ph) % 4, dir);
          m.position.set(camX + wrapTo(x, camX) - camX, y, zOf(x, y) + 1.4);
        }
      });
    });
    if (!frontBirds.length) return;                                       // grupka 3 ptaków przelatuje tuż przed kamerą
    cam.updateMatrixWorld(); const R = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), U = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1), F = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 2).multiplyScalar(-1);
    const fb = frontBirds;
    if (!fb.on) { fb.forEach(b => { b.m.visible = false; }); if (now > fb.next && !far) { fb.on = true; fb.t0 = now; fb.dir = Math.random() < 0.5 ? 1 : -1; fb.dur = rnd(2800, 3800); fb.yy = rnd(-0.4, 1.2); fb.d = rnd(5, 7); } return; }
    const k = (now - fb.t0) / fb.dur; if (k >= 1) { fb.on = false; fb.next = now + rnd(10000, 18000); fb.forEach(b => { b.m.visible = false; }); return; }
    const half = fb.d * Math.tan(cam.fov * Math.PI / 360) * cam.aspect + 1.5;
    fb.forEach((b, i) => { const kk = k - i * 0.06, X = fb.dir * (-half + 2 * half * kk) - fb.dir * i * 0.3, Y = fb.yy + (i - 1) * 0.28 + 0.3 * Math.sin(kk * Math.PI * 2 + i);
      b.m.visible = true; b.m.position.copy(cam.position).addScaledVector(F, fb.d).addScaledVector(R, X).addScaledVector(U, Y);
      pFrame(b.m.material.map, PR.lot, Math.floor(now / 65 + i * 3) % 4, fb.dir); });
  }


  /* ══ Strumyk: od źródła pod szczytem meandruje w dół zbocza. Do finału suche koryto (kamyki), źródło zatyka
     zator z głazów. Po rozbiciu zatoru tryska gorące źródło (para), a woda spływa korytem aż na sam dół. ══ */
  const riverX0 = y => SPRING.x + 2.2 * Math.sin((SPRING.y - y) * 0.33) + 1.1 * Math.sin((SPRING.y - y) * 0.81 + 1.3);
  // zator stoi na namalowanej kupie głazów na czubku (trochę w lewo i wyżej od dawnego miejsca);
  // koryto zaczyna się przy nim i po kilku jednostkach w dół wraca na swój dawny bieg
  const JAM_Y = SPRING.y - 2.2, JAM_DX = -4.8, JAM_X = riverX0(JAM_Y) + JAM_DX;
  const riverX = y => { const t = Math.max(0, Math.min(1, (JAM_Y - y) / 6)), k = 1 - t * t * (3 - 2 * t); return riverX0(y) + JAM_DX * k; };
  function stripTex(kind) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 512; const x = c.getContext('2d');
    const edge = x.createLinearGradient(0, 0, 128, 0);
    if (kind === 'dry') {
      edge.addColorStop(0, 'rgba(120,98,72,0)'); edge.addColorStop(0.18, 'rgba(128,104,78,0.85)'); edge.addColorStop(0.5, 'rgba(146,124,96,0.95)'); edge.addColorStop(0.82, 'rgba(128,104,78,0.85)'); edge.addColorStop(1, 'rgba(120,98,72,0)');
      x.fillStyle = edge; x.fillRect(0, 0, 128, 512);
      for (let i = 0; i < 420; i++) { const px = 16 + Math.random() * 96, py = Math.random() * 512, r = 2 + Math.random() * 6, l = 150 + Math.random() * 70;
        const g = x.createRadialGradient(px - r * 0.3, py - r * 0.3, 0.5, px, py, r); g.addColorStop(0, 'rgb(' + (l + 30) + ',' + (l + 26) + ',' + (l + 18) + ')'); g.addColorStop(1, 'rgb(' + (l - 60) + ',' + (l - 64) + ',' + (l - 70) + ')');
        x.fillStyle = g; x.beginPath(); x.ellipse(px, py, r * 1.2, r, Math.random() * 3, 0, 7); x.fill(); }
      x.strokeStyle = 'rgba(70,52,36,0.35)'; x.lineWidth = 1.5;
      for (let i = 0; i < 14; i++) { let px = 30 + Math.random() * 68, py = Math.random() * 512; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (Math.random() - 0.5) * 14; py += 6 + Math.random() * 10; x.lineTo(px, py); } x.stroke(); }   // spękana ziemia
    } else if (kind === 'flow') {                                   // same białe smużki nurtu (na obrazek z wodą), tylko środkiem koryta
      x.strokeStyle = 'rgba(255,255,255,0.6)'; x.lineCap = 'round';
      for (let i = 0; i < 60; i++) { const px = 46 + Math.random() * 36, py = Math.random() * 512; x.lineWidth = 1 + Math.random() * 2; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + (Math.random() - 0.5) * 8, py + 10, px + (Math.random() - 0.5) * 5, py + 16 + Math.random() * 18); x.stroke(); }
    } else {
      edge.addColorStop(0, 'rgba(140,190,210,0)'); edge.addColorStop(0.2, 'rgba(110,165,190,0.7)'); edge.addColorStop(0.5, 'rgba(150,200,220,0.85)'); edge.addColorStop(0.8, 'rgba(110,165,190,0.7)'); edge.addColorStop(1, 'rgba(140,190,210,0)');
      x.fillStyle = edge; x.fillRect(0, 0, 128, 512);
      x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineCap = 'round';
      for (let i = 0; i < 60; i++) { const px = 26 + Math.random() * 76, py = Math.random() * 512; x.lineWidth = 1 + Math.random() * 2.5; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + (Math.random() - 0.5) * 10, py + 10, px + (Math.random() - 0.5) * 6, py + 18 + Math.random() * 20); x.stroke(); }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; return t;
  }
  let sumMat = null; const sumTex = {};                 // kopuła szczytu: obrazek z całą kupą głazów / po rozbiciu (z wodą)
  const river = { water: null, colors: null, fill: 0, want: 0, steam: [], jam: null, n: 0 };
  function riverBuild() {
    const y0 = JAM_Y - 0.15, y1 = PY0 - 3, N = 360, SX = 12, Wd = 1.6, XO = -W * Math.floor(riverX(y0) / W);   // XO: przesunięcie do zakresu 0..W (kopie co okrążenie)
    Object.assign(river, { y0, y1, Wd, SX, XO });
    const mk = (tex, lift, op) => {
      const g = new THREE.PlaneGeometry(1, 1, SX, N), p = g.attributes.position, uv = g.attributes.uv, col = [];
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) + 0.5, t = 0.5 - p.getY(i), y = y0 + (y1 - y0) * t, xc = riverX(y) + XO;
        const dx = riverX(y + 0.05) - riverX(y - 0.05), k = 1 / Math.hypot(dx / 0.1, 1);       // szerokość prostopadle do koryta
        const w = Wd * (0.75 + 0.35 * Math.min(1, t * 6)), x = xc + (u - 0.5) * w * k;
        p.setXYZ(i, x, y, zOf(x, y) + lift);
        uv.setXY(i, u, t * (y0 - y1) / 1.6);
        col.push(1, 1, 1, 1);
      }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
      const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, vertexColors: true, opacity: op, polygonOffset: true, polygonOffsetFactor: -14, polygonOffsetUnits: -14 });
      m.onBeforeCompile = sh => { sh.uniforms.uTime = FXU.uTime; sh.uniforms.uFx = FXU.uFx; sh.fragmentShader = 'uniform float uTime, uFx;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        vec2 fxP = vMapUv * vec2(7.0, 26.0); float fxT = uTime * 0.9, fxC = 0.0;
        for (int i = 0; i < 3; i++) { fxP += vec2(sin(fxP.y * 1.3 + fxT), cos(fxP.x * 1.7 - fxT)) * 0.45; fxC += abs(sin(fxP.x) + sin(fxP.y)); }
        fxC = pow(clamp(1.0 - fxC / 4.0, 0.0, 1.0), 3.0);
        diffuseColor.rgb += vec3(0.65, 0.95, 1.0) * fxC * 0.35 * uFx;                  // 08 kaustyki
        float fxSky = 0.5 + 0.5 * sin(vMapUv.y * 9.0 + uTime * 0.6);
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.62,0.8,0.98), vec3(1.0,0.97,0.9), fxSky * 0.4), 0.12 * uFx);   // 07 odbicie nieba (płaskie lustro)
        `); };
      const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 13; mesh.userData.river = true; return mesh;
    };
    const beds = [];
    [-1, 0, 1].forEach(k => {                                  // kopie co okrążenie (pętla), jak ściany
      const bed = mk(stripTex('dry'), 0.36, 1); bed.position.x = k * W; walls.add(bed); beds.push(bed);
    });
    const wt = stripTex('water'), flow = stripTex('flow'), wmesh = []; river.waters = [];
    [-1, 0, 1].forEach(k => { const w = mk(wt, 0.38, 0.95); w.position.x = k * W; w.userData.water = true; walls.add(w); river.waters.push(w); wmesh.push(w);
      const f = mk(flow, 0.385, 0.5); f.position.x = k * W; f.visible = false; f.userData.water = true; walls.add(f); river.waters.push(f); });
    river.tex = wt; river.N = N;
    // malowane koryto (suche i z wodą — ta sama kompozycja brzegów); obrazek 384×1536 ≈ 1.35 × 5.4 jednostki
    const bedImg = (file, meshes, then) => L.load(A + 'spr/' + file, t => { t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.repeat.y = 1.6 / 5.4;
      meshes.forEach(m => { m.material.map = t; m.material.needsUpdate = true; }); if (then) then(); }, undefined, () => {});
    bedImg('koryto-suche.webp', beds);
    bedImg('koryto-woda.webp', wmesh, () => { river.tex = flow; wmesh.forEach(m => { m.material.opacity = 1; }); river.waters.forEach(m => { if (!wmesh.includes(m)) m.visible = true; }); });
    // zator z głazów zatykający źródło (obrazek, jeśli jest; inaczej rysowane głazy)
    const jamTex = () => { const c = document.createElement('canvas'); c.width = 512; c.height = 300; const x = c.getContext('2d');
      const stones = [[110, 220, 80], [250, 230, 95], [390, 222, 82], [180, 150, 70], [320, 150, 74], [250, 85, 60], [60, 255, 45], [455, 258, 44]];
      stones.forEach(([sx, sy, r], i) => { const g = x.createRadialGradient(sx - r * 0.35, sy - r * 0.4, r * 0.1, sx, sy, r * 1.05); const l = 150 + (i * 23) % 40;
        g.addColorStop(0, 'rgb(' + (l + 50) + ',' + (l + 48) + ',' + (l + 44) + ')'); g.addColorStop(0.7, 'rgb(' + l + ',' + (l - 2) + ',' + (l - 8) + ')'); g.addColorStop(1, 'rgb(' + (l - 70) + ',' + (l - 72) + ',' + (l - 76) + ')');
        x.fillStyle = g; x.beginPath(); x.ellipse(sx, sy, r * 1.12, r * 0.9, (i % 3 - 1) * 0.3, 0, 7); x.fill();
        x.fillStyle = 'rgba(120,150,80,0.55)'; x.beginPath(); x.ellipse(sx - r * 0.2, sy - r * 0.75, r * 0.45, r * 0.16, 0, 0, 7); x.fill(); });   // mech na czubkach
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
    const jm = new THREE.Sprite(new THREE.SpriteMaterial({ map: jamTex(), transparent: true, alphaTest: 0.05 }));
    jm.center.set(0.5, 0.1); jm.scale.set(2.4, 2.4 * 300 / 512, 1); jm.renderOrder = 26; M.add(jm); river.jam = jm;
    L.load(A + 'spr/zator-glazy.webp?v=3', t => { t.colorSpace = THREE.SRGBColorSpace; jm.material.map = t; jm.material.needsUpdate = true; jm.scale.set(2.6, 2.6 * t.image.height / t.image.width, 1); }, undefined, () => {});   // mniejszy niż dawniej
    // para gorącego źródła
    for (let i = 0; i < 10; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, transparent: true, depthWrite: false, opacity: 0 })); sp.renderOrder = 34; sp.visible = false; M.add(sp); river.steam.push({ sp, ph: i / 10 }); }
  }
  /* koryto jest wcięte w zbocze: tam, gdzie na panoramie są korony drzew albo większe skały, rzeka chowa się pod nimi
     (maska przezroczystości liczona z pikseli panoram, wzdłuż i w poprzek koryta) */
  // czy w tym miejscu panoramy jest drzewo albo skała (zwierzęta i kwiatki stoją tylko na trawie / ziemi)
  function grassAt(x, yy) {                        // tylko trawa (zielono-żółta, nie ciemna korona drzewa): nie skała, dach, ścieżka ani woda
    const T = TIERS.find(t => yy >= t.y0 && yy < t.y0 + t.h); if (!T || !T.pix) return true;
    const P = T.pix, H = T.h + P.ov, u = (((x % W) + W) % W) / W, v = (T.y0 + T.h - yy) / H; if (v < 0 || v >= 1) return true;
    const i = (Math.floor(v * P.h) * P.w + Math.floor(u * P.w)) * 4, r = P.d[i], g = P.d[i + 1], b = P.d[i + 2];
    const m = (r + g + b) / 3;
    return g > b + 12 && g >= r - 12 && m >= 80 && m <= 205;
  }
  function blockedAt(x, yy, rr = 0.18) {
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const px = x + a * rr, py = yy + b * rr; if (riverCovered(px, py, true) || !grassAt(px, py)) return true; }
    return false;
  }
  function riverCovered(x, yy, rock) {
    const T = TIERS.find(t => yy >= t.y0 && yy < t.y0 + t.h); if (!T || !T.pix) return 0;
    const P = T.pix, H = T.h + P.ov, u = (((x % W) + W) % W) / W, v = (T.y0 + T.h - yy) / H; if (v < 0 || v >= 1) return 0;
    const i = (Math.floor(v * P.h) * P.w + Math.floor(u * P.w)) * 4, r = P.d[i], g = P.d[i + 1], b = P.d[i + 2]; if (P.d[i + 3] < 128) return 0;
    const m = (r + g + b) / 3, sat = Math.max(r, g, b) - Math.min(r, g, b);
    if ((g > r + 5 && m < 128) || (g >= r && m < 98)) return 1;            // korony drzew
    if (m < 52) return 1;                                                  // cień pod drzewem / szczelina
    if (rock && sat < 22 && m >= 60 && m <= 190) return 1;                 // szara skała (dla zwierząt i kwiatków)
    return 0;
  }
  function riverMask() {                          // przezroczystość w wierzchołkach koryta: 0 pod drzewem/skałą, 1 na otwartym zboczu
    river.masked = true;
    walls.children.filter(m => m.userData.river).forEach(m => {
      const p = m.geometry.attributes.position, c = m.geometry.attributes.color, mask = new Float32Array(p.count);
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i); let cv = 0;
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) cv += riverCovered(x + a * 0.06, y + b * 0.06);
        mask[i] = Math.max(0, 1 - cv / 9 * 1.3);
        if (!m.userData.water) c.setW(i, mask[i]);
      }
      m.userData.mask = mask; c.needsUpdate = true;
    });
    river.lastFill = -1;
  }
  const flow = { on: false, done: null };
  function riverStep(now, dt) {
    if (!river.waters) return;
    if (flow.on) {                                          // szybkie, filmowe napełnianie koryta; kwiaty ożywają tam, gdzie dopłynęła woda
      river.fill = Math.min(1, river.fill + dt * 0.065);
      const fy = river.y0 + (river.y1 - river.y0) * river.fill;
      lifeWant[3] = 1; CH_Y.forEach(([a, b], ci) => { if (fy < b) lifeWant[ci] = 1; });
      if (river.fill >= 1) { flow.on = false; const cb = flow.done; flow.done = null; if (cb) setTimeout(cb, 1200); }
    }
    if (pixReady && !river.masked) riverMask();
    river.want = finaleSeen ? 1 : 0;
    if (sumMat) { const want = finaleSeen ? sumTex.woda : sumTex.sucha; if (want && sumMat.map !== want) { sumMat.map = want; sumMat.needsUpdate = true; } }
    river.fill += (river.want - river.fill) * Math.min(1, dt * 0.25) + (river.want > river.fill ? dt * 0.02 : 0);   // woda spływa w dół kilka sekund
    river.fill = Math.max(0, Math.min(1, river.fill));
    river.tex.offset.y -= dt * 0.55;                          // nurt
    if (Math.abs(river.fill - (river.lastFill ?? -1)) > 0.002) {
      river.lastFill = river.fill;
      river.waters.forEach(w => { const c = w.geometry.attributes.color, uv = w.geometry.attributes.uv, n = c.count;
        const mk = w.userData.mask;
        for (let i = 0; i < n; i++) { const row = Math.floor(i / (river.SX + 1)), t = row / river.N, a = Math.max(0, Math.min(1, (river.fill * 1.08 - t) / 0.04)); c.setW(i, a * (mk ? mk[i] : 1)); }
        c.needsUpdate = true; });
    }
    const sx = wrapTo(JAM_X, camX);
    if (river.jam) { river.jam.visible = false; river.jam.position.set(sx, JAM_Y - 0.35, zOf(sx, JAM_Y) + 0.6); }   // zator jest namalowany na czubku — osobna sterta niepotrzebna
    river.steam.forEach(s => {                                 // para unosi się nad gorącym źródłem
      const on = finaleSeen && !far; s.sp.visible = on; if (!on) return;
      const t = ((now / 4200 + s.ph) % 1), r = 0.5 + t * 1.6;
      s.sp.position.set(sx + Math.sin(t * 6 + s.ph * 9) * 0.5 * t, JAM_Y + 0.3 + t * 2.6, zOf(sx, JAM_Y) + 0.9);
      s.sp.scale.set(r, r, 1); s.sp.material.opacity = 0.55 * Math.sin(Math.PI * t);
    });
  }
  /* ══ Góry w tle: pasma coraz bledsze w oddali; obraz przesuwa się wolniej niż góra (głębia) ══ */
  const hills = [];
  function hillTex(seed, col, top, amp) {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 512; const x = c.getContext('2d');
    let r = seed; const rn = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    const ph = [rn() * 6, rn() * 6, rn() * 6, rn() * 6];
    const h = u => top + amp * (0.55 * Math.sin(u * 2 * Math.PI * 3 + ph[0]) + 0.3 * Math.sin(u * 2 * Math.PI * 7 + ph[1]) + 0.15 * Math.abs(Math.sin(u * 2 * Math.PI * 13 + ph[2])) + 0.25 * Math.max(0, Math.sin(u * 2 * Math.PI * 2 + ph[3])) * 1.6);
    const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]);
    x.fillStyle = g; x.beginPath(); x.moveTo(0, 512);
    for (let i = 0; i <= 512; i++) { const u = i / 512; x.lineTo(u * 2048, 512 - h(u)); }
    x.lineTo(2048, 512); x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.75)';                    // śnieżne czapy na najwyższych szczytach
    for (let i = 0; i <= 512; i++) { const u = i / 512, hh = h(u); if (hh > top + amp * 0.85) { x.beginPath(); x.ellipse(u * 2048, 512 - hh + 10, 7, 12, 0, 0, 7); x.fill(); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
  }
  [[11, ['#9db9dd', '#c9dcef'], 330, 130, -150, 0.12], [29, ['#7fa7b9', '#b7d0d6'], 250, 115, -130, 0.2], [47, ['#6f9e6b', '#a9cc93'], 160, 85, -110, 0.3]].forEach(([seed, col, top, amp, z, par], i) => {
    const t = hillTex(seed, col, top, amp);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(420, 105), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));
    m.renderOrder = -3 + i * 0.1; m.userData = { z, par }; scene.add(m); hills.push(m);
  });
  L.load(A + 'pano/tlo-gory.webp', t => {                     // jeśli jest obrazek pasma gór, zastępuje rysowane pasma
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; hills.forEach((h, i) => { h.visible = i === 1; }); hills[1].material.map = t; hills[1].material.needsUpdate = true; }, undefined, () => {});
  /* druga góra w rogu (na kolejną część gry): ta sama „sklejanka” pięter, owinięta na stożek i oddalona w mgiełkę */
  let twin = null; const TWIN_P = { k: 0.8, y: 14, py: 0.18, z: -120, s: 0.6 };   // k: jak daleko w prawo (ułamek połowy szerokości widoku)
  function buildTwin() {
    if (twin) return;
    // mała tekstura = miękko rozmyta (góra daleko w mgle)
    const Wc = 384, k = 24 / 9.798, Hc = Math.round((TOP + TIERS[0].h) * k), c = document.createElement('canvas'); c.width = Wc; c.height = Hc;
    const x = c.getContext('2d');
    TIERS.forEach((T, i) => { if (!T.src) return; const ov = i ? T.h * FADE / (1 - FADE) : 0, top = (TOP - (T.y0 + T.h)) * k;
      x.drawImage(T.src, 0, top, Wc, (T.h + ov) * k); });          // od podnóża w górę, wyższe piętra przenikają w niższe jak na głównej górze
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4;
    // góra stołowa: strome, lekko zaokrąglone zbocza i szeroki, płaski wierzch
    const prof = [[1, 0], [0.97, 0.15], [0.93, 0.34], [0.88, 0.54], [0.83, 0.71], [0.78, 0.83], [0.72, 0.91], [0.62, 0.965], [0.45, 0.99], [0.22, 0.998], [0, 1]];
    const R = 34, H = 62, g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r * R, y * H)), 96);
    const uv = g.attributes.uv, pos = g.attributes.position;          // tekstura wg wysokości (nie wg numeru punktu profilu) — piętra mają swoje proporcje
    for (let i = 0; i < uv.count; i++) uv.setY(i, pos.getY(i) / H);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, fog: false, color: '#e6edf4', transparent: true, opacity: 0.78 }));   // za mgłą: jaśniejsza, chłodniejsza
    m.renderOrder = -2; m.rotation.y = 0.6;
    const grp = new THREE.Group(); grp.add(m);
    // chmury otulające górę: wierzch częściowo schowany, pasy chmur na zboczach
    const pc = document.createElement('canvas'); pc.width = pc.height = 128; { const x2 = pc.getContext('2d');
      for (let i = 0; i < 7; i++) { const cx = 46 + Math.random() * 36, cy = 56 + Math.random() * 16, r = 20 + Math.random() * 14 /* w całości w kanwie: bez ostrych krawędzi */, gr = x2.createRadialGradient(cx, cy, 0, cx, cy, r);
        gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.6, 'rgba(250,252,255,0.6)'); gr.addColorStop(1, 'rgba(245,248,255,0)'); x2.fillStyle = gr; x2.fillRect(0, 0, 128, 128); } }
    const ptex = new THREE.CanvasTexture(pc); ptex.colorSpace = THREE.SRGBColorSpace;
    [[-0.5, 0.97, 26], [0.1, 1.0, 30], [0.62, 0.95, 24], [-0.85, 0.62, 20], [0.9, 0.55, 22], [-0.2, 0.5, 18], [0.4, 0.72, 20], [-0.6, 0.3, 16], [0.75, 0.25, 18]].forEach(([u, v, sz], i) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: ptex, transparent: true, depthWrite: false, fog: false, opacity: v > 0.9 ? 0.95 : 0.8 }));
      sp.scale.set(sz * 1.6, sz * 0.7, 1); sp.position.set(u * R * 1.05, v * H, R * 0.9); sp.renderOrder = -1; sp.userData = { ph: i * 1.7, x0: u * R * 1.05 }; grp.add(sp); });
    scene.add(grp); twin = grp;
  }
  function hillsStep() {
    if (twin) { const P = TWIN_P, narrow = cam.aspect < 1; twin.visible = !far; { const k = P.s * (narrow ? 1.2 : 1); twin.scale.set(k * 2.3, k, k); }   // długa, stołowa   /* na telefonie wyżej i trochę większa, żeby wystawała zza zbocza */
      const d = cam.position.z - P.z, dx = P.dx !== undefined ? P.dx : d * Math.tan(cam.fov * Math.PI / 360) * cam.aspect * P.k;   // zawsze w prawym rogu, też na wąskim ekranie
      twin.position.set(cam.position.x + dx, P.y + (narrow ? 14 : 0) + cam.position.y * P.py, P.z); twin.rotation.y = 0;   // stoi zawsze tak samo, z każdego miejsca
      twin.children.forEach(o => { if (o.isSprite) o.position.x = o.userData.x0 + Math.sin(performance.now() / 9000 + o.userData.ph) * 2.5; }); }
    hills.forEach(h => { const u = h.userData; h.position.set(cam.position.x, cam.position.y - 44 + 0.32 * (-u.z) * 0.32, u.z);
      h.material.map.offset.x = (camX / W) * u.par; h.visible = h.visible !== false && !(far && false); });
  }
  /* świetliki: miękka świecąca plamka (żółto-zielona) */
  const glowC = document.createElement('canvas'); glowC.width = glowC.height = 64;
  { const x = glowC.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,225,1)'); g.addColorStop(0.18, 'rgba(255,246,150,0.95)'); g.addColorStop(0.5, 'rgba(210,240,110,0.3)'); g.addColorStop(1, 'rgba(200,235,100,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
  const glowT = new THREE.CanvasTexture(glowC), flies = [];
  function fliesStep(now) {
    const t = now / 1000;
    flies.forEach(f => {
      const on = !far && f.when(); f.m.visible = on; if (!on) return;
      const dx = 1.1 * Math.sin(t * 0.13 + f.cx), dy = 0.35 * Math.sin(t * 0.21 + f.cx * 1.3);          // cała gromadka powoli wędruje
      const x = wrapTo(f.cx + dx + f.rx * Math.sin(t * f.a + f.ph), camX), y = f.cy + dy + f.ry * Math.sin(t * f.b + f.ph * 1.7);
      f.m.position.set(x, y, zOf(x, y) + 0.9);
      const tw = Math.max(0, Math.sin(t * f.k + f.ph)); f.m.material.opacity = 0.25 + 0.75 * tw * tw;      // migotanie
      const s = f.sc * (0.75 + 0.45 * tw); f.m.scale.set(s, s, 1);
    });
  }
  /* łapki Chmurki: miękkie obłoczki po bokach. Burzowa wygraża piąstkami (a przy błyskawicy podnosi łapki),
     wesoła macha na powitanie. Obracają się wokół „barku” przy ciele chmurki. */
  // geometria w pikselach obrazka ciała (769×603): barki, w których łapki łączą się z ciałem, i rozmiary łapek
  const ARM = { bw: 769, bh: 603, l: { px: 89, py: 355, w: 145, h: 154, cx: 0.8, src: 'chmurka-reka-l' }, r: { px: 683, py: 355, w: 143, h: 154, cx: 0.203, src: 'chmurka-reka-p' }, cy: 0.156 };   // cx, cy: bark na obrazku łapki
  const arms = [];
  function cloudArms(body) {
    [['l', -1], ['r', 1]].forEach(([k, side]) => {
      const g = ARM[k], t = L.load(A + 'spr/' + g.src + '.webp?v=2'); t.colorSpace = THREE.SRGBColorSpace;
      const a = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, alphaTest: 0.05 }));
      a.center.set(g.cx, ARM.cy); a.renderOrder = body.renderOrder + 1; a.material.depthTest = body.material.depthTest; a.visible = false; M.add(a);
      arms.push({ a, body, side, g, ph: Math.random() * 6 });
    });
  }
  function armsStep(now) {
    const t = now / 1000;
    arms.forEach(A => {
      const b = A.body, u = b.userData; A.a.visible = b.visible; if (!b.visible) return;
      const kx = b.scale.x / ARM.bw, ky = b.scale.y / ARM.bh, g = A.g;        // świat na piksel (z „oddychaniem” ciała)
      A.a.scale.set(g.w * kx, g.h * ky, 1);
      A.a.position.set(b.position.x + (g.px - 0.5 * ARM.bw) * kx, b.position.y + ((1 - b.center.y) * ARM.bh - g.py) * ky, b.position.z + 0.02);
      // machanie: prawa łapka żwawo, lewa wolniej i trochę inaczej
      A.a.material.rotation = A.side > 0 ? -0.32 * Math.sin(t * 5.2) - 0.05 : 0.22 * Math.sin(t * 3.1 + 1.3) + 0.04;
      A.a.material.color.copy(b.material.color);
    });
  }
  /* deszcz i błyskawice pod burzową Chmurką */
  const storm = { flash: 0, next: 2500, rain: null, bolt: null };
  function stormFx(x, yy, h, when) {
    const rc = document.createElement('canvas'); rc.width = 128; rc.height = 256; const rx = rc.getContext('2d');
    rx.strokeStyle = 'rgba(70,105,150,0.9)'; rx.lineCap = 'round';
    for (let i = 0; i < 34; i++) { const px = Math.random() * 128, py = Math.random() * 256, l = 14 + Math.random() * 16; rx.lineWidth = 1.5 + Math.random() * 1.5; rx.beginPath(); rx.moveTo(px, py); rx.lineTo(px - 4, py + l); rx.stroke(); }
    const rt = new THREE.CanvasTexture(rc); rt.wrapS = rt.wrapT = THREE.RepeatWrapping;
    const rain = new THREE.Sprite(new THREE.SpriteMaterial({ map: rt, transparent: true, depthWrite: false, opacity: 0.8 }));
    rain.center.set(0.5, 1); rain.scale.set(h * 1.3, h * 1.1, 1); rain.renderOrder = 43;
    const bc = document.createElement('canvas'); bc.width = 128; bc.height = 256; const bx = bc.getContext('2d');
    bx.shadowColor = '#fff3a0'; bx.shadowBlur = 18; bx.strokeStyle = '#fff8c8'; bx.lineWidth = 7; bx.lineJoin = 'round';
    bx.beginPath(); bx.moveTo(70, 6); bx.lineTo(48, 100); bx.lineTo(78, 96); bx.lineTo(52, 200); bx.lineTo(92, 82); bx.lineTo(62, 86); bx.lineTo(84, 6); bx.stroke();
    const bolt = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(bc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    bolt.center.set(0.5, 1); bolt.scale.set(h * 0.45, h * 0.9, 1); bolt.renderOrder = 45;
    [rain, bolt].forEach(o => { o.userData = { bx: x, by: yy + h * 0.32, when }; o.visible = false; o.material.depthTest = false; M.add(o); });
    storm.rain = rain; storm.bolt = bolt;
    // deszcz z pojedynczych kropel: każda spada z innego miejsca pod chmurką i znika na innej wysokości — kształt ciągle się zmienia
    const dc = document.createElement('canvas'); dc.width = 16; dc.height = 64; const dx = dc.getContext('2d');
    const gr = dx.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(120,160,210,0)'); gr.addColorStop(0.6, 'rgba(110,150,205,0.85)'); gr.addColorStop(1, 'rgba(170,205,240,1)');
    dx.fillStyle = gr; dx.beginPath(); dx.moveTo(8, 0); dx.quadraticCurveTo(13, 50, 8, 62); dx.quadraticCurveTo(3, 50, 8, 0); dx.fill();
    const dt = new THREE.CanvasTexture(dc); storm.drops = [];
    for (let i = 0; i < 60; i++) {
      const d = new THREE.Sprite(new THREE.SpriteMaterial({ map: dt, transparent: true, depthWrite: false, depthTest: false, opacity: 0 }));
      d.renderOrder = 43; d.visible = false; d.material.rotation = 0.12; M.add(d);
      storm.drops.push({ d, t: Math.random(), sp: 0, ox: 0, len: 0, fall: 0 });
    }
    storm.h = h;
  }
  function stormStep(now) {
    const { rain, bolt } = storm; if (!rain) return;
    const on = !far && rain.userData.when();
    [rain, bolt].forEach(o => { o.position.set(wrapTo(o.userData.bx, camX), o.userData.by + Math.sin(now / 900) * 0.2, zOf(wrapTo(o.userData.bx, camX), o.userData.by) + 0.9); });
    rain.visible = false;
    const h = storm.h || 3, cx = rain.position.x, top = rain.position.y, z = rain.position.z, dtt = Math.min(0.05, (now - (storm.lastT || now)) / 1000); storm.lastT = now;
    const spread = h * (0.42 + 0.12 * Math.sin(now / 1700));                 // szerokość ulewy „oddycha”
    (storm.drops || []).forEach(q => {
      q.d.visible = on; if (!on) return;
      q.t += dtt * q.sp;
      if (q.t >= 1 || !q.sp) {                                               // nowa kropla: losowe miejsce, długość i jak nisko doleci
        const u = (Math.random() + Math.random() + Math.random()) / 3 - 0.5; q.ox = u * 2 * spread; q.t = q.sp ? 0 : Math.random();
        q.sp = 1.0 + Math.random() * 0.8; q.len = 0.34 + Math.random() * 0.26; q.fall = h * (0.45 + Math.random() * 0.55) * (1 - Math.abs(u) * 0.9);
      }
      const y = top - 0.1 - q.t * q.fall;
      q.d.position.set(cx + q.ox - q.t * q.fall * 0.12, y, z + 0.05); q.d.scale.set(q.len * 0.3, q.len, 1);
      q.d.material.opacity = Math.min(1, q.t * 6) * Math.min(1, (1 - q.t) * 3) * 0.9;
    });
    if (on && now > storm.next) { storm.flash = now; storm.next = now + 2600 + Math.random() * 4200; storm.bx = (Math.random() - 0.5) * 1.6; }
    const f = now - storm.flash;
    bolt.visible = on && (f < 120 || (f > 200 && f < 290));
    bolt.position.x += storm.bx || 0;
    storm.lit = on && f < 320 ? 1 - f / 320 : 0;
  }
  const CLOUD = { x: 0, y: CH_Y[0][0] + 3, px: 0, py: 0, open: false, k: 0 };   // px/py: miejsce na ścieżce; po otwarciu odpływa w bok
  function cloudStep(dt) {
    const tx = CLOUD.open ? CLOUD.px + 1.2 : CLOUD.px, ty = CLOUD.open ? CLOUD.py + 2.6 : CLOUD.py + 0.15;
    if (CLOUD.snap) { CLOUD.x = tx; CLOUD.y = ty; CLOUD.snap = false; }
    CLOUD.x += (tx - CLOUD.x) * Math.min(1, dt * 0.9); CLOUD.y += (ty - CLOUD.y) * Math.min(1, dt * 0.9);
    views.forEach(m => { const u = m.userData; if (u.gate) { u.bx = CLOUD.x; u.by = CLOUD.y; } });
    if (storm.rain) [storm.rain, storm.bolt].forEach(o => { o.userData.bx = CLOUD.x; o.userData.by = CLOUD.y + 2.9 * 0.32; });
  }
  /* chmurki bliżej gracza (przed górą), nad i pod ścieżką — nie zasłaniają kółek */
  const nearClouds = [];
  function nearCloudsBuild() {
    for (let i = 0; i < 18; i++) {
      const u = (i + Math.random() * 0.6) / 18, yy = PY0 + (PY1 - PY0) * u, side = i % 2 ? 1 : -1;
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: clouds[i % 4], transparent: true, depthWrite: false, depthTest: false, opacity: 0.82 }));
      const w = rnd(3.2, 5.2); m.scale.set(w, w / 2, 1); m.renderOrder = 46; M.add(m);   // chmurki zawsze na wierzchu
      nearClouds.push({ m, x: pathX(yy) + rnd(-6, 6), y: yy + side * rnd(2.4, 3.4), sp: rnd(0.15, 0.4) * (Math.random() < 0.5 ? -1 : 1), ph: Math.random() * 6 });
    }
  }
  function nearCloudsStep(now, dt) {
    nearClouds.forEach(c => { c.x += c.sp * dt; const x = wrapTo(c.x, camX);
      c.m.visible = !far; c.m.position.set(x, c.y + Math.sin(now / 2400 + c.ph) * 0.15, zOf(x, c.y) + 3.2); });
  }
  function storyObjects() {
    nearCloudsBuild();
    // Chmurka-Mruczka na przejściu Polanka → Staw: smutna, dopóki 1. rozdział nie jest ukończony, potem wesoła
    // Chmurka-Mruczka zagradza ścieżkę w 1. rozdziale (w dużej przerwie za zadankiem 6).
    // Burzowa stoi na drodze, kibic zatrzymuje się przed nią na kółku z jej zadaniem (js/burza.js); po nim rozpogadza się i odsuwa na bok.
    const cx = CLOUD.x, cy = CLOUD.y;
    deco('chmurka-smutna', cx, cy, 3.4, { when: () => !CLOUD.open, bob: 0.2, out: 0.9, wide: 1.15, storm: true, cloud: true, gate: true });
    deco('chmurka-wesola', cx, cy, 3.3, { when: () => CLOUD.open, bob: 0.35, out: 0.9, cloud: true, gate: true }).then(m => cloudArms(m));
    stormFx(cx, cy, 2.9, () => !CLOUD.open);

    // Świetliki w lesie: drobne plamki światła w gromadkach, krążą i migoczą, gdy las ożyje (po 2. rozdziale)
    const swarm = (fx, fy, n, when, big = 1) => {
      for (let j = 0; j < n; j++) {
        const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false }));
        const sc = rnd(0.14, 0.3) * big; m.scale.set(sc, sc, 1); m.renderOrder = 33; m.visible = false; M.add(m);
        flies.push({ m, when, cx: fx, cy: fy + 0.4, ph: rnd(0, 6.28), a: rnd(0.35, 1.0), b: rnd(0.45, 1.2), rx: rnd(0.25, 1.0), ry: rnd(0.15, 0.55), sc, k: rnd(1.5, 3.2) });
      } };
    // tarasy (po 1. rozdziale, nieliczne), las (po 2. — dużo), źródło na szczycie (po finale)
    for (let i = 0; i < 4; i++) { const yy = CH_Y[1][0] + (CH_Y[1][1] - CH_Y[1][0]) * (i + 0.5) / 4, [fx, fy] = besidePath(yy, (i % 2 ? 1 : -1) * rnd(1.6, 2.8), rnd(-1, 1)); swarm(fx, fy, 5, () => story >= 1, 0.85); }
    for (let i = 0; i < 12; i++) { const yy = CH_Y[2][0] + (CH_Y[2][1] - CH_Y[2][0]) * (i + 0.5) / 12, [fx, fy] = besidePath(yy, (i % 2 ? -1 : 1) * rnd(1.4, 3.0), rnd(-1.5, 1.5)); swarm(fx, fy, 8 + Math.floor(Math.random() * 6), () => story >= 2, 1.1); }
    for (let i = 0; i < 3; i++) swarm(SPRING.x + rnd(-2.5, 2.5), SPRING.y - rnd(0.5, 2), 7, () => finaleSeen, 1.2);
    for (let i = 0; i < 0; i++) { const fx = 0, fy = 0;
      for (let j = 0, nj = 0; j < nj; j++) {
        const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false }));
        const sc = rnd(0.13, 0.28); m.scale.set(sc, sc, 1); m.renderOrder = 33; m.visible = false; M.add(m);
        flies.push({ m, cx: fx, cy: fy + 0.4, ph: rnd(0, 6.28), a: rnd(0.35, 1.0), b: rnd(0.45, 1.2), rx: rnd(0.25, 1.0), ry: rnd(0.15, 0.55), sc, k: rnd(1.5, 3.2) });
      } }
    // Ptaszek-podpowiadacz: siedzi przy bieżącym zadanku, czasem śpiewa podpowiedź, przelatuje do następnego

    L.load(A + 'spr/ptak-lot.webp', t => { t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1 / 4, 1);
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, alphaTest: 0.05 }));
      m.center.set(0.5, 0.3); m.scale.set(0.42 * 1.11, 0.42, 1); m.renderOrder = 34; m.visible = false; M.add(m); bird.fly = m; flockBuild(); });   // mały
    // gdy góra ożyje w całości, w lesie siedzi i śpiewa więcej ptaszków
    for (let i = 0; i < 6; i++) { const yy = CH_Y[2][0] + (CH_Y[2][1] - CH_Y[2][0]) * (i + 0.5) / 6, [bx, by] = besidePath(yy, (i % 2 ? 1 : -1) * rnd(1.6, 2.6), rnd(-1.5, 1.5));
      /* ozdobne siedzące ptaki usunięte — zamiast nich latają ptaki-NPC (flock) */ }
    // Źródło na szczycie: zamiast Zatora po finale
    deco('zrodlo', JAM_X + 0.5, JAM_Y - 0.5, 2.2, { when: () => finaleSeen });   // źródło tryska tam, gdzie stał zator; wodospadzik trafia w koryto
    // jezioro na czubku jest na obrazku szczytu widzianego z góry (pano/szczyt-kolo.webp)
    riverBuild();
  }
  function scatterAll() {
    const inT = n => { const [a, b] = tierY(n); return rnd(a + 0.6, b - 0.8); };
    const put = (n, cnt, h, tier) => { for (let i = 0, tries = 0; i < cnt && tries < 80; tries++) {
      const yy = inT(tier), x = rnd(0, W); if (nearPath(x, yy)) continue; spr(n, x, yy, h * rnd(0.9, 1.1), CH_OF[tier]); i++; } };
    // bez dodatkowych obiektów (domki, rośliny itd.) — tylko panoramy; Zator na szczycie zostaje jako cel wspinaczki
    // (Zator nie siedzi już na samym czubku)
    // jedyne dodatkowe rośliny: kępki dzwonków na łące — więdną i prostują się razem z postępem
    // kwiatki z arkusza (9 rodzajów, świeże i zwiędnięte) — każde piętro ma swoje
    const KIND = { B: [0, 1, 3, 5, 7], 'Ł0': [0, 1, 3, 5, 7], P1: [0, 1, 3, 5, 7, 6], 'Ł1': [2, 4, 0, 7], P2: [2, 4, 0, 7, 1], P3: [8, 6, 2, 7] };
    const flowerAt = (k, x, yy, h, ci) => { if (!blockedAt(x, yy, 0.12)) flower(k, x, yy, h, ci); };   // nie na kamieniach i nie na drzewach
    const clump = (tier, cnt) => { for (let i = 0, tries = 0; i < cnt && tries < cnt * 20; tries++) { const yy = inT(tier), x = rnd(0, W);
      if (nearPath(x, yy) || blockedAt(x, yy)) continue; i++;
      const kinds = KIND[tier], k0 = kinds[Math.floor(Math.random() * kinds.length)];
      for (let j = 0, nj = 2 + Math.floor(Math.random() * 3); j < nj; j++) flowerAt(Math.random() < 0.8 ? k0 : kinds[Math.floor(Math.random() * kinds.length)], x + rnd(-1.1, 1.1), yy + rnd(-0.35, 0.35), rnd(0.5, 0.72), CH_OF[tier]); } };
    const life = () => { if (!pixReady) { setTimeout(life, 250); return; }      // czekamy na piksele panoram (żeby wiedzieć, gdzie są drzewa i skały)
      clump('P1', 100); clump('B', 36); clump('Ł0', 32); clump('Ł1', 24); clump('P2', 34); clump('P3', 36);
      critterPlace(inT); };
    life();   // zwierzęta-NPC (bohaterowie z nutami nie stoją na mapie)
    storyObjects();
  }

  /* płaskie rzeczy „przyklejone” do zbocza */
  function surf(x, yy) {
    const P = (x2, y2) => new THREE.Vector3(x2, y2, zOf(x2, y2));
    const p = P(x, yy), r = P(x + 0.05, yy).sub(P(x - 0.05, yy)).normalize(), u = P(x, yy + 0.05).sub(P(x, yy - 0.05)).normalize();
    return { p, r, u, n: new THREE.Vector3().crossVectors(r, u).normalize() };
  }
  function stick(obj, x, yy, off, sx = 1, sy = 1) {
    const s = surf(x, yy); obj.matrixAutoUpdate = false;
    obj.matrix.makeBasis(s.r.multiplyScalar(sx), s.u.multiplyScalar(sy), s.n).setPosition(s.p.addScaledVector(s.n, off));
    obj.userData.bx = obj.matrix.elements[12]; return obj;
  }
  const texCache = {};
  const iconImg = {};                               // własne ikonki zadanek (ui/ikony/<nazwa>.webp); brak pliku → emoji
  const loadIcon = k => iconImg[k] || (iconImg[k] = new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = 'ui/ikony/' + k + '.webp'; }));
  function markTex(st) {
    const key = st.state + '|' + st.label + '|' + st.stars + '|' + (st.icon || ''); if (texCache[key]) return texCache[key];
    const c = document.createElement('canvas'); c.width = c.height = 160;
    const t = drawMark(c, st, null);
    if (st.icon && st.state !== 'lock') loadIcon(st.icon).then(im => { if (im) { drawMark(c, st, im); t.needsUpdate = true; } });
    return (texCache[key] = t);
  }
  function drawMark(c, st, icon) {
    const x = c.getContext('2d'); x.clearRect(0, 0, 160, 160);
    const col = { done: ['rgba(255,226,140,0.42)', '#8a5d0c'], cur: ['rgba(255,255,255,0.55)', '#2f6b5a'], open: ['rgba(255,255,255,0.32)', '#2f6b5a'], lock: ['rgba(235,238,232,0.18)', 'rgba(70,80,75,0.55)'] }[st.state];
    const g = x.createRadialGradient(80, 76, 12, 80, 76, 66); g.addColorStop(0, col[0]); g.addColorStop(0.78, col[0]); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.beginPath(); x.arc(80, 76, 66, 0, 7); x.fill();
    x.lineWidth = 6; x.strokeStyle = col[1]; x.globalAlpha = st.state === 'lock' ? 0.5 : 0.9; x.beginPath(); x.arc(80, 76, 48, 0, 7); x.stroke(); x.globalAlpha = 1;
    x.fillStyle = col[1]; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = (/^\d+$/.test(st.label) ? '700 52px' : '46px') + ' system-ui,"Segoe UI Emoji","Apple Color Emoji",sans-serif';
    if (icon) x.drawImage(icon, 80 - 40, 76 - 40, 80, 80);
    else x.fillText(st.state === 'lock' ? '🔒' : st.label, 80, 80);
    if (st.stars) { x.font = '700 26px system-ui,sans-serif'; x.fillStyle = '#e9a400'; x.fillText('★'.repeat(st.stars), 80, 148); }
    if (c._t) return c._t;
    const t = c._t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const markGeo = new THREE.PlaneGeometry(1.7, 1.7), dotGeo = new THREE.CircleGeometry(0.09, 12);
  const dotMat = new THREE.MeshBasicMaterial({ color: '#f4efe2', transparent: true, opacity: 0.5, depthWrite: false, depthTest: false });
  let marks = [], dots = [], extras = [];

  /* kibic: leży płasko na zboczu nad zadankiem, przesuwa się po ścieżce */
  const kibMat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.05, depthWrite: false, depthTest: false });
  const kib = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), kibMat);
  const kibSh = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24), new THREE.MeshBasicMaterial({ color: '#2a3328', transparent: true, opacity: 0.22, depthWrite: false, depthTest: false }));
  kibSh.renderOrder = 31; kib.renderOrder = 32; M.add(kibSh); M.add(kib);
  let kibImg = '', kibU = -1;

  /* stan i sterowanie: przeciąganie przesuwa w bok bez końca */
  let far = false, data = null, cur = 0, camU = 0, camX = 0, vel = 0, drag = false, moved = 0, lx = 0, autoPan = true, camY = 3, running = false, last = 0, box = null;
  const wrap = document.createElement('div'); wrap.className = 'gora-wrap';
  wrap.innerHTML = '<div class="gora-hint">Przeciągnij, by iść po ścieżce · kliknij kółko</div>' +
    '<button class="gora-fs" type="button" aria-label="Pełny ekran" title="Pełny ekran">⛶</button>' +
    '<div class="gora-load"><div class="gl-t">Wczytywanie góry…</div><div class="gl-bar"><i></i></div></div>';
  const fsBtn = wrap.querySelector('.gora-fs'), loadEl = wrap.querySelector('.gora-load'), loadBar = wrap.querySelector('.gl-bar i');
  // pełny ekran obejmuje CAŁĄ stronę (a mapa wypełnia okno), więc rozmowy, dymki i zadanka są widoczne także w tym trybie
  const fsOn = () => wrap.classList.contains('fs');
  const fsSet = on => { wrap.classList.toggle('fs', on); fsBtn.textContent = on ? '✕' : '⛶'; setTimeout(kick, 60); };   // rozmiar płótna klatka i tak dopasowuje sama
  fsBtn.onclick = () => {
    if (fsOn()) { fsSet(false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
    else { fsSet(true); const de = document.documentElement; if (de.requestFullscreen) de.requestFullscreen().catch(() => {}); }   // np. iPhone: tylko w obrębie strony
  };
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && fsOn()) fsSet(false); });
  const setLoad = f => { loadBar.style.width = Math.round(f * 100) + '%'; if (f >= 1) setTimeout(() => loadEl.classList.add('done'), 250); };
  wrap.prepend(cv);
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  // przeciąganie przesuwa kamerę WZDŁUŻ ŚCIEŻKI (w lewo/w górę = dalej, w prawo/w dół = wcześniejsze zadanka)
  let ly = 0;
  cv.addEventListener('pointerdown', e => { drag = true; moved = 0; lx = e.clientX; ly = e.clientY; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
  cv.addEventListener('pointermove', e => { if (!drag) return;
    const dx = e.clientX - lx, dy = e.clientY - ly, d = (-dx / Math.max(320, cv.clientWidth) + dy / Math.max(320, cv.clientHeight)) * 7;
    moved += Math.abs(dx) + Math.abs(dy); camU = Math.max(0, Math.min(marks.length - 1, camU + d)); vel = d; lx = e.clientX; ly = e.clientY; if (moved > 6) autoPan = false; });
  cv.addEventListener('wheel', e => { if (!marks.length) return; e.preventDefault(); autoPan = false; camU = Math.max(0, Math.min(marks.length - 1, camU + (e.deltaY + e.deltaX) / 120 * 0.8)); }, { passive: false });
  cv.addEventListener('pointerup', e => { drag = false; if (moved <= 6) pick(e); });
  cv.addEventListener('pointercancel', () => { drag = false; });
  function pick(e) {
    if (!data) return;
    const r = cv.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    M.updateMatrixWorld(true);
    const cx = e.clientX - r.left, cy = e.clientY - r.top;
    let hit = null, best = 1e9;                    // ukryte kółka (za górą) nie przechwytują kliknięć
    marks.concat(extras).filter(o => o.visible).forEach(o => {
      const w = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld), b = bendJS(w.x, w.y + (o.center ? o.scale.y * (0.5 - o.center.y) : 0), w.z), v = b.clone().project(cam);
      const px = (v.x + 1) / 2 * r.width, py = (1 - v.y) / 2 * r.height;
      const rad = Math.max(22, o.scale.y * 0.5 * r.height / (2 * Math.tan(cam.fov * Math.PI / 360) * b.distanceTo(cam.position)));
      const d = Math.hypot(px - cx, py - cy); if (d < rad * 1.15 && d < best) { best = d; hit = { object: o }; }
    });
    if (hit) { if (hit.object.userData.extra) data.onExtra(hit.object.userData.extra); else data.onPick(hit.object.userData.idx, e.clientX, e.clientY); }
  }
  const follow = o => { o.matrix.elements[12] = wrapTo(o.userData.bx, camX); };

  let lifts = [];
  // końce namalowanych lin na ilustracjach (widok 1 z arkusza): u = x / szerokość klatki, v = y / wysokość, od góry obrazka;
  // kolejność: od liny najbardziej „górnej” do najniższej — n-ta lina z dołu łączy się z n-tą liną na górze
  const ROPE_N = 28, ROPE_TIPS = {
    dol: [[197, 3], [214, 4], [234, 4], [234.4, 19.4], [234, 35.6]].map(([x, y]) => [x / 262, y / 297]),          // stacja-dol: obrazek 262×297
    gora: [[7.5, 1038.6], [32.5, 1082], [95, 1101], [157.5, 1118], [222, 1136.8]].map(([x, y]) => [x / 1256, y / 1148])   // stacja-gora: obrazek 1256×1148
  };
  // punkt na obrazku sprite'a → świat (przybliżenie bez zgięcia) i → ekran po zgięciu (dokładnie tak, jak rysuje go shader sprite'a)
  const tipW = (m, [u, v]) => { const d = m.userData; return new THREE.Vector3(m.position.x + (u - 0.5) * m.scale.x, d.by + (1 - v - 0.12) * m.scale.y, m.position.z); };
  const _r = new THREE.Vector3(), _u = new THREE.Vector3(), _f = new THREE.Vector3();
  const tipB = (m, [u, v]) => { const c = bendJS(m.position.x, m.position.y, m.position.z);
    return c.addScaledVector(_r, (u - 0.5) * m.scale.x).addScaledVector(_u, (1 - v - 0.12) * m.scale.y); };
  const ropeSag = (wa, wb) => 0.08 + 0.05 * wa.distanceTo(wb);
  function liftPt(L2, t) {                          // punkt na środkowej linie (świat, bez zgięcia) — po nim jeździ wagonik
    const r = (ROPE_TIPS.dol.length - 1) >> 1, wa = tipW(L2.sa, ROPE_TIPS.dol[r]), wb = tipW(L2.sb, ROPE_TIPS.gora[r]);
    wb.x = wa.x + (L2.sb.userData.bx - L2.sa.userData.bx) + (wb.x - L2.sb.position.x) - (wa.x - L2.sa.position.x);
    const p = wa.clone().lerp(wb, t); p.y -= Math.sin(t * Math.PI) * ropeSag(wa, wb); return p;
  }
  function ropesStep() {
    cam.updateMatrixWorld(); _r.setFromMatrixColumn(cam.matrixWorld, 0); _u.setFromMatrixColumn(cam.matrixWorld, 1); _f.setFromMatrixColumn(cam.matrixWorld, 2);
    lifts.forEach(L2 => {
      L2.g.visible = !far && !!(L2.sa && L2.sb);
      if (!L2.g.visible) return;
      const sa = L2.sa, sb = L2.sb, dxB = (sb.userData.bx - sa.userData.bx) - (sb.position.x - sa.position.x);   // obie stacje po tej samej stronie zawinięcia
      sb.position.x += dxB;
      L2.ropes.forEach((pair, r) => {
        const ta = ROPE_TIPS.dol[r], tb = ROPE_TIPS.gora[r], wa = tipW(sa, ta), wb = tipW(sb, tb), S = ropeSag(wa, wb);
        const ca = tipB(sa, ta).sub(bendJS(wa.x, wa.y, wa.z)), cb = tipB(sb, tb).sub(bendJS(wb.x, wb.y, wb.z));
        const P = [];
        for (let j = 0; j <= ROPE_N; j++) { const t = j / ROPE_N, w = wa.clone().lerp(wb, t); w.y -= Math.sin(t * Math.PI) * S;
          P.push(bendJS(w.x, w.y, w.z).add(ca.clone().lerp(cb, t))); }
        pair.forEach(({ me, w }) => {
          const arr = me.geometry.attributes.position.array;
          for (let j = 0; j <= ROPE_N; j++) {
            const T = P[Math.min(ROPE_N, j + 1)].clone().sub(P[Math.max(0, j - 1)]), sd = T.cross(_f).normalize().multiplyScalar(w / 2);
            arr.set([P[j].x + sd.x, P[j].y + sd.y, P[j].z + sd.z, P[j].x - sd.x, P[j].y - sd.y, P[j].z - sd.z], j * 6);
          }
          me.geometry.attributes.position.needsUpdate = true;
        });
      });
      sb.position.x -= dxB;
    });
  }
  function buildLifts() {
    lifts.forEach(L2 => { M.remove(L2.g); L2.parts.forEach(pr => pr.then(m => { M.remove(m); const i = views.indexOf(m); if (i >= 0) views.splice(i, 1); })); });
    lifts = [];
    marks.forEach((m, i) => {
      if (!m.userData.lift || !marks[i + 1]) return;
      const A = m.userData, S = routes[marks[i + 1].userData.ci].pts[0], B = { x: S.x, yy: S.y }, k = lifts.length, dir = B.x >= A.x ? 1 : -1;   // kolejka do początku ścieżki następnego rozdziału
      // liny nie są rysowane od nowa „gdzieś” — zaczynają się dokładnie tam, gdzie kończą się liny namalowane
      // na ilustracjach stacji (dolnej i górnej), więc wyglądają jak jeden ciągły sznur od domku do domku
      const g = new THREE.Group(); g.renderOrder = 25; M.add(g);
      const ropes = ROPE_TIPS.dol.map(() => {
        const mk = (w, col) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((ROPE_N + 1) * 6), 3));
          const ix = []; for (let j = 0; j < ROPE_N; j++) { const q = j * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } geo.setIndex(ix);
          const me = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, opacity: 0.96 }));
          me.userData.noBend = true; me.frustumCulled = false; me.renderOrder = 25; g.add(me); return { me, w }; };
        return [mk(0.03, '#8f7b5e'), mk(0.016, '#f1e8d4')];   // ciemniejszy brzeg + jasny środek, jak na obrazkach
      });
      const L2 = { g, ropes, bx: A.x, k, i, A, B, parts: [
        deco('stacja-dol', A.x - 0.9 * dir, A.yy - 0.2, 2.2, { view: 1, ci: k, flip: dir < 0 }), deco('stacja-gora', B.x + 0.9 * dir, B.yy - 0.2, 2.1, { view: 1, ci: k + 1, flip: dir < 0 }),
        deco('wagonik', A.x, A.yy, 0.95, { view: 1, ci: k + 1, out: 0.7, flip: dir < 0 }) ] };
      L2.parts[0].then(m => { L2.sa = m; }); L2.parts[1].then(m => { L2.sb = m; });
      L2.parts[2].then(w => { L2.wag = w; });
      lifts.push(L2);
    });
  }
  function layout() {
    marks.forEach(m => M.remove(m)); dots.forEach(d => M.remove(d)); extras.forEach(m => M.remove(m)); marks = []; dots = []; extras = [];
    // treningi (ping-pong, skakanka, guma): zawsze otwarte kółka u podnóża, obok początku ścieżki
    (data.extra || []).forEach((e, k) => {
      const ex = -3.2 - k * 2.6, ey = PY0 + 0.15;   // pozycję i tak ustawia klatka: obok kibica
      const m = stick(new THREE.Mesh(markGeo, new THREE.MeshBasicMaterial({ map: markTex({ state: 'open', label: e.label, icon: e.icon, stars: 0 }), transparent: true, opacity: 0.95, depthWrite: false, depthTest: false })), ex, ey, 0.06);
      Object.assign(m.userData, { extra: e.key }); m.renderOrder = 30; M.add(m); extras.push(m);
    });
    // trasa każdego rozdziału: ciągła linia wzdłuż zbocza, która trzyma się dróżek z panoram (programowanie dynamiczne),
    // a kółka stoją na niej w równych odstępach — kropki biegną po tej samej trasie
    const pos = []; routes = [];
    ROUTE_W.forEach((pts0, ri) => {                   // trasy z rysunku: kółka w równych odstępach, pierwsze i ostatnie na końcach (tam kolejki)
      const pts = pts0.map(p => ({ x: p.x, y: p.y }));
      const cum = [0]; for (let c = 1; c < pts.length; c++) cum.push(cum[c - 1] + Math.hypot(pts[c].x - pts[c - 1].x, pts[c].y - pts[c - 1].y));
      routes[ri] = { pts, cum, L: cum[cum.length - 1] };
    });
    [0, 1, 2].forEach(ci => {
      const all = data.stations.filter(s => s.ch === ci), boss = ci === 2 ? all.filter(s => s.boss) : [], list = all.filter(s => !boss.includes(s));
      const R = routes[ci], n = list.length, gk = ci === 0 ? list.findIndex(s => s.label === '6') : -1, GAP = 4.2, gb = gk >= 0 && list[gk + 1] && list[gk + 1].icon === 'burza' ? gk + 1 : -1;   // za zadankiem 6 stoi chmurka, a tuż przed nią kółko z jej zadaniem
      const tot = Math.max(1, n - 1 - (gb >= 0 ? 1 : 0) + (gk >= 0 ? GAP : 0)), slot = k => k === gb ? gk + 1.15 : k - (gb >= 0 && k > gb ? 1 : 0) + (gk >= 0 && k > gk ? GAP : 0);   // to kółko mieści się w przerwie, więc reszta stoi tam, gdzie stała
      list.forEach((s, k) => { const sl = R.L * slot(k) / tot, q = routeAt(R, sl); pos.push({ s, x: q.x, yy: q.y, ci, sl }); });
      if (gk >= 0) { const q = routeAt(R, R.L * (gk + 0.5 + GAP / 2) / tot), was = CLOUD.open, first = !CLOUD.k++;
        CLOUD.px = q.x; CLOUD.py = q.y; CLOUD.open = data.cloudOpen !== undefined ? data.cloudOpen : list[gk].state === 'done';
        if (first) CLOUD.snap = true; else if (CLOUD.open && !was) { shakeT = performance.now(); shakeA = 0.2; } }
      boss.forEach(s => { const R3 = routes[3], q = routeAt(R3, R3.L); pos.push({ s, x: q.x, yy: q.y, ci: 3, sl: R3.L }); });   // finał na szczycie, na końcu ścieżki
    });
    pos.forEach((p, i) => {
      const m = stick(new THREE.Mesh(markGeo, new THREE.MeshBasicMaterial({ map: markTex(p.s), transparent: true, opacity: p.s.state === 'cur' ? 1 : p.s.state === 'lock' ? 0.7 : 0.92, depthWrite: false, depthTest: false })), p.x, p.yy, 0.06);
      Object.assign(m.userData, { idx: p.s.idx, x: p.x, yy: p.yy, ci: p.ci, sl: p.sl }); m.renderOrder = 30; M.add(m); marks.push(m);
      const nx = pos[i + 1]; if (!nx) return;
      if (nx.ci !== p.ci) { m.userData.lift = true;            // przejście między rozdziałami: kolejka zamiast kropek, potem pieszo do kółka
        const R2 = routes[nx.ci], steps = Math.round(nx.sl / 0.6);
        for (let k = 1; k < steps; k++) { const q = routeAt(R2, nx.sl * k / steps), d = stick(new THREE.Mesh(dotGeo, dotMat.clone()), q.x, q.y, 0.05);
          d.userData.u = i + 0.5 + 0.5 * k / steps; d.userData.lit = -1e9; d.renderOrder = 30; M.add(d); dots.push(d); }
        return; }
      const R = routes[p.ci], steps = Math.max(3, Math.round((nx.sl - p.sl) / 0.6));
      for (let k = 1; k < steps; k++) { const q = routeAt(R, p.sl + (nx.sl - p.sl) * k / steps), d = stick(new THREE.Mesh(dotGeo, dotMat.clone()), q.x, q.y, 0.05);
        d.userData.u = i + k / steps; d.userData.lit = -1e9; d.renderOrder = 30; M.add(d); dots.push(d); }
    });
    buildLifts();
    const ci = Math.max(0, marks.findIndex(m => m.userData.idx === data.cur));
    if (lastCur >= 0 && ci > lastCur) pending = { from: lastCur, to: ci };   // nowe zadanko → fala światła wzdłuż ścieżki
    lastCur = ci; cur = ci; autoPan = true;
    const lock = data.stations.findIndex(s => s.state === 'lock');
    const li = lock < 0 ? -1 : marks.findIndex(m => m.userData.idx === data.stations[lock].idx);
    fogT = li < 0 ? TOP + 12 : Math.max(marks[li].userData.yy - 0.2, marks[ci].userData.yy + 2.0);   // bieżące zadanko i kibic zawsze widoczne
    if (fogY === null) fogY = fogT;
    if (kibU < 0) { kibU = ci; camU = ci; camY = marks[ci].userData.yy; camX = marks[ci].userData.x; }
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
      if (pending && !(typeof ovOpen !== 'undefined' && ovOpen)) {
        pulse = { from: pending.from, to: pending.to, t0: now, dur: Math.min(3000, 1400 + 500 * (pending.to - pending.from)) }; pending = null;
        tones([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.12, 0.05);
      }
      let pU = null;
      if (pulse) { const k = Math.min(1, (now - pulse.t0) / pulse.dur), e = k * k * (3 - 2 * k); pU = pulse.from + (pulse.to - pulse.from) * e;
        if (k >= 1) { const p = pulse; pulse = null; pU = null; ring.userData.t0 = now; ring.userData.u = p.to; if (fogT > fogY + 0.1) { tones([392, 493.88, 587.33, 783.99], 0.18, 0.035, 2.2); } } }
      const goalU = pU !== null ? pU : pending ? pending.from : cur;
      if (autoPan && !drag) camU += (goalU - camU) * Math.min(1, dt * 2.2);
      else if (!drag) { camU = Math.max(0, Math.min(marks.length - 1, camU + vel)); vel *= 0.9; }
      { const i0 = Math.max(0, Math.min(marks.length - 1, Math.floor(camU))), i1 = Math.min(marks.length - 1, i0 + 1), f = camU - i0;
        const cq = posAt(camU); let ty = cq.y, tx = cq.x;   // punkt trasy pod kamerą
        if (flow.on && river.y0 !== undefined) {           // finał: kamera płynie razem z czołem wody w dół koryta
          const fy = river.y0 + (river.y1 - river.y0) * Math.min(1, river.fill * 1.04); ty = fy + 0.4; tx = wrapTo(riverX(fy), camX); }
        camY += (ty - camY) * Math.min(1, dt * 6); camX += (tx - camX) * Math.min(1, dt * 6); }
      if (far) { cam.position.set(camX, TOP * 0.45, 48); cam.lookAt(camX, TOP * 0.42, zBase(TOP * 0.42)); }
      else {   // pod samym szczytem kamera unosi się i patrzy w dół — widać czubek góry z góry
        const tk = Math.max(0, Math.min(1, (camY - (TOP - 7)) / 4.5)), kk = tk * tk * (3 - 2 * tk);
        cam.position.set(camX, camY + 2.6 + 7.5 * kk, zBase(camY) + 12.5 - 3.5 * kk); cam.lookAt(camX, camY + 1.6 + 1.8 * kk, zBase(camY + 1.6 + 1.8 * kk)); }
      walls.position.x = W * Math.round(camX / W);
      lifeU.forEach((u, i) => { u.value += (lifeWant[i] - u.value) * Math.min(1, dt * 1.5); });
      views.forEach(m => {
        const u = m.userData;
        if (u.follow && marks[cur]) { const mk = marks[cur].userData; u.bx = mk.x + u.follow * 2.6; u.by = mk.yy + 1.5; }
        m.position.x = wrapTo(u.bx, camX);
        if (u.deco) {
          m.visible = !far && (!u.when || u.when());
          m.position.y = u.by + (u.bob ? Math.sin(now / 900 + u.ph) * u.bob : 0);
          if (u.cloud) {                                 // chmurka „oddycha”: lekko się rozdyma i przechyla (burzowa nerwowo)
            const k = Math.sin(now / (u.storm ? 230 : 650) + u.ph);
            m.scale.set(u.h * ASP[u.n] * (u.wide || 1) * (1 + 0.035 * k), u.h * (1 - 0.03 * k), 1);
            m.material.rotation = u.storm ? 0.025 * Math.sin(now / 70) * (0.4 + (storm.lit || 0)) : 0.04 * Math.sin(now / 1300 + u.ph);
          }
          if (u.follow || u.bird || u.gate) m.position.z = zOf(m.position.x, u.by) + (u.out || 0.3);   // chmurka-bramka siedzi tuż przy zboczu, tam gdzie deszcz
          const life = lifeU[u.ci].value;
          if (u.fly) {                                  // świetlik lata zakosami: przechylony do przodu, bokiem w stronę lotu
            const T = now / 1000 + u.ph * 3, ox = 1.5 * Math.sin(T * 0.45) + 0.5 * Math.sin(T * 1.3 + u.ph), vx = 0.675 * Math.cos(T * 0.45) + 0.65 * Math.cos(T * 1.3 + u.ph);
            m.position.x = wrapTo(u.bx + ox, camX); m.position.y = u.by + 0.6 * Math.sin(T * 0.8 + u.ph) + 0.12 * Math.sin(T * 9);
            m.position.z = zOf(m.position.x, u.by) + u.out;
            const right = vx > 0; u.t.offset.x = (right ? 2 : 6) / 8;
            m.material.rotation = (right ? -1 : 1) * (0.95 + 0.12 * Math.sin(T * 7));
            m.material.opacity = 0.8 + 0.2 * Math.sin(now / 260 + u.ph);
            return;
          }
          if (u.glow) m.material.opacity = 0.75 + 0.25 * Math.sin(now / 300 + u.ph);
          else if (u.storm) { const l = storm.lit || 0; m.material.color.setRGB(0.86 + 0.14 * l, 0.86 + 0.14 * l, 0.9 + 0.1 * l); }   // obrazek już jest burzowy; przy błysku rozjaśnia się
          else if (u.n === 'mgielka') m.material.opacity = 0.75;
          else m.material.color.setRGB(0.88 + 0.12 * life, 0.88 + 0.12 * life, 0.86 + 0.14 * life);
          if (u.view !== undefined) { u.t.offset.x = u.view / 8; return; }
        } else if (u.n === 'kwiat') {
          if (far || Math.abs(m.position.x - camX) > 16 || Math.abs(u.by - camY) > 12) { m.visible = u.dry.visible = false; return; }   // poza kadrem: nie ma ich (nie rysujemy, nie liczymy)
          // świeży kwiatek pojawia się na zwiędniętym, gdy ziemia ożywa, i prostuje się ze sprężystym podskokiem
          const target = lifeU[u.ci].value, k = Math.min(1, dt * 60);
          u.v += ((target - u.p) * 0.035 - u.v * 0.12) * k; u.p += u.v * k;
          const l = Math.max(0, Math.min(1.15, u.p)), f = Math.max(0, Math.min(1, (l - 0.2) / 0.6));
          const sway = Math.sin(now / 800 + u.ph) * 0.06 * (0.3 + l);
          m.material.opacity = f; m.material.rotation = sway; m.scale.set(u.h * (0.96 + 0.04 * l), u.h * (0.9 + 0.12 * Math.min(1, l)), 1);
          const d = u.dry; d.visible = !far && f < 0.99; d.position.x = m.position.x; d.material.opacity = 1 - f * f; d.material.rotation = sway * 0.5; d.scale.set(u.h, u.h * 0.97, 1);
          m.visible = !far && f > 0.01;
          return;
        } else if (u.n === 'dzwonek-kwiat') {
          // dzwonki: na suchej ziemi zwiędłe (oklapnięte, pochylone, płowe); gdy ziemia ożywa, prostują się ze sprężystym „podskokiem”
          const target = lifeU[u.ci].value, k = Math.min(1, dt * 60);
          u.v += ((target - u.p) * 0.035 - u.v * 0.12) * k; u.p += u.v * k;
          const l = Math.max(0, Math.min(1.15, u.p)), d = Math.max(0, 1 - l);
          m.material.rotation = u.side * 0.55 * d * d + Math.sin(now / 750 + u.ph) * 0.07 * (0.3 + l);
          m.scale.set(u.h * ASP[u.n] * (0.92 + 0.08 * l), u.h * (0.5 + 0.5 * l), 1);
          m.material.color.setRGB(0.88 + 0.12 * l, 0.84 + 0.16 * l, 0.76 + 0.24 * l);
        } else if (u.n !== 'zator') {
          const life = lifeU[u.ci].value, sway = { dzwonek: 0.16, trzciny: 0.1, paproc: 0.08, grzybki: 0.03 }[u.n] || 0;
          if (sway) m.material.rotation = Math.sin(now / 700 + u.ph) * sway * (0.4 + life);
          const grow = (u.n === 'dzwonek' || u.n === 'paproc') ? 0.8 + 0.35 * life : 1;
          m.scale.set(u.h * ASP[u.n] * (0.9 + 0.1 * grow), u.h * grow, 1);
          m.material.color.setRGB(0.86 + 0.14 * life, 0.87 + 0.13 * life, 0.84 + 0.16 * life);
          if (u.n === 'zrodlo') {                         // przemiana po finale: namalowana sterta głazów zmienia się w źródło (sprężyste wyskoczenie)
            if (!m.visible) u.t0 = 0; else { if (!u.t0) { u.t0 = now; shakeT = now; shakeA = 0.18; } const k = Math.min(1, (now - u.t0) / 900), c = 2.2, e = k < 1 ? 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2) : 1;
              m.scale.set(u.h * ASP[u.n] * e, u.h * e, 1); m.material.opacity = Math.min(1, k * 2.5); }
          }
        }
        const rel = Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z);   // obiekty patrzą do przodu (+z)
        u.t.offset.x = (((Math.round(rel / (Math.PI / 4)) % 8) + 8) % 8) / 8;
      });
      marks.forEach(follow); dots.forEach(follow); 
      { // kółka i kropki na odwrotnej stronie zawiniętego szczytu nie prześwitują przez górę
        const front = o => Math.abs((o.matrix.elements[12] - camX) / BU.uRC.value) < 1.25;
        marks.forEach(m => { m.visible = !far && front(m); }); dots.forEach(d => { d.visible = !far && front(d); });
      }
      birdStep(now, pulse || pending); flockStep(now, dt); critterStep(now, dt); cloudStep(dt); nearCloudsStep(now, dt); stormStep(now); fliesStep(now); armsStep(now); riverStep(now, dt); hillsStep();
      lifts.forEach(L2 => {
        if (!L2.wag) return;
        // wagonik wiezie kibica, gdy ten przejeżdża; potem kursuje tam i z powrotem (gdy rozdział jest już przejęty)
        const kq = Math.floor(kibU) === L2.i ? posAt(kibU) : null, kp = kq ? (kq.lift ? kq.f : 1) : null;   // faza jazdy kolejką (potem pieszo)
        if (!L2.sa || !L2.sb) return;
        const t = kp !== null ? kp : story >= L2.k + 1 ? 0.5 - 0.5 * Math.cos(now / 6000 + L2.k) : 0.03, p = liftPt(L2, t);
        p.y -= 0.95;
        L2.wag.userData.bx = p.x; L2.wag.userData.by = p.y; L2.wag.position.z = p.z + 0.1;
      });
      if (zSpr) { zSpr.visible = !finaleSeen && !far; zCrack.visible = zSpr.visible && story > 0;
        zCrack.position.x = wrapTo(zCrack.userData.bx, camX); zCrack.material.opacity = 0.65 + 0.35 * Math.sin(now / 500); }
      const sk = (now - shakeT) / 1000;                 // góra wierci się przez sen
      if (sk < 1.6) { const a = shakeA * (1 - sk / 1.6); cam.position.x += Math.sin(now / 37) * a * 0.25; cam.position.y += Math.sin(now / 29) * a * 0.18; }
      kibU += (goalU - kibU) * Math.min(1, dt * (pU !== null ? 12 : 3));
      glow.visible = pU !== null && !far;
      if (glow.visible) { const gq = posAt(pU), gy = gq.y, gx = gq.x; glow.position.set(wrapTo(gx, camX), gy + 0.2, zOf(gx, gy) + 0.4); const sc = 2.2 + 0.5 * Math.sin(now / 90); glow.scale.set(sc, sc, 1);
        dots.forEach(d => { if (Math.abs(d.userData.u - pU) < 0.15) d.userData.lit = now; }); }
      dots.forEach(d => { const a = Math.max(0, 1 - (now - d.userData.lit) / 2500); d.material.color.setRGB(0.96, 0.94 - 0.1 * a, 0.89 - 0.5 * a); d.material.opacity = 0.5 + 0.5 * a; });
      { const rt = (now - (ring.userData.t0 || -1e9)) / 1000; ring.visible = rt < 1.2 && !far;
        if (ring.visible) { const rq = marks[Math.min(marks.length - 1, ring.userData.u)].userData, ry = rq.yy, rx = rq.x, sc = 1 + rt * 5; ring.position.set(wrapTo(rx, camX), ry, zOf(rx, ry) + 0.5); ring.scale.set(sc, sc, 1); ring.material.opacity = 1 - rt / 1.2; } }
      if (!pulse && !pending) fogY += (fogT - fogY) * Math.min(1, dt * 0.7);   // chmury rozwiewają się dopiero po fali
      const i0 = Math.max(0, Math.min(marks.length - 1, Math.floor(kibU))), i1 = Math.min(marks.length - 1, i0 + 1), f = kibU - i0;
      const kp = posAt(kibU); let ky = kp.y + (kp.lift ? 1.1 - Math.sin(kp.f * Math.PI) * 0.4 : 0), kx = kp.x;
      if (kp.lift) { const L2 = lifts.find(l => l.i === Math.floor(kibU)); if (L2 && L2.sa && L2.sb) { const q = liftPt(L2, kp.f); kx = q.x - (L2.sa.position.x - L2.sa.userData.bx); ky = q.y - 0.8; } }   // w kolejce kibic jedzie wagonikiem po linie
      extras.forEach((e, k) => { const ox = [-2.6, 2.6, 0][k] || 0, oy = k === 2 ? -2.3 : -1.25; stick(e, kx + ox, ky + oy, 0.06); follow(e); e.visible = !far; });   // treningi zawsze obok nas
      stick(kib, kx, ky + 0.8, 0.14); follow(kib); kibSh.visible = !kp.lift && !far; stick(kibSh, kx, ky + 0.05, 0.1, 1, 0.45); follow(kibSh);
      cover.forEach(s => { const u = s.userData; u.dx += u.sp * dt; if (u.dx > 32) u.dx -= 64; const yy = fogY + u.r * 2.6 + u.dy, show = yy < TOP + 6 && !far;
        s.visible = show; if (show) s.position.set(camX + u.dx, yy, zBase(yy) + 0.5 + (u.r % 2) * 0.3); });
      sky.forEach(s => { const u = s.userData; u.x += u.sp * dt; if (u.x > 110) u.x = -110; s.position.set(camX + u.x, camY + u.dy, u.z); });
    }
    BU.uCamX.value = camX; BU.uYB0.value = tierY('Ł2')[0];
    { const yc = far ? TOP * 0.42 : camY + 1.6; BU.uRC.value += (radAt(yc) - BU.uRC.value) * (BU.uRC.value > 5 ? 0.15 : 1); }   // promień obrotu z wysokości kamery (płynnie)
    ropesStep();
    M.traverse(o => { if (o.material && !o.material.__b && !o.userData.noBend) bendify(o.material); });
    if (false && capM) {                                        // czubek: stożek nad zawiniętym szczytem, obraca się razem z kamerą
      const rT = W / (2 * Math.PI); capM.position.set(camX, TOP + 0.5 + 1.1, zBase(TOP + 0.5) - rT); capM.rotation.y = -camX / rT; capM.visible = true;
    }
    FXU.uTime.value = now / 1000;
    fxRender();
    requestAnimationFrame(frame);
  }
  let FX = null;
  function fxInit(w, h) {
    const mk = (W2, H2, depth) => { const t = new THREE.WebGLRenderTarget(W2, H2, { type: THREE.HalfFloatType, samples: depth ? 4 : 0 }); if (depth) { t.depthTexture = new THREE.DepthTexture(W2, H2); t.depthTexture.type = THREE.UnsignedIntType; } return t; };
    const quad = mat => { const sc = new THREE.Scene(); sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)); return sc; };
    const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
    const main = mk(w, h, true), b1 = mk(w >> 2, h >> 2), b2 = mk(w >> 2, h >> 2);
    const bright = new THREE.ShaderMaterial({ uniforms: { tC: { value: main.texture } }, vertexShader: vs, depthTest: false,
      fragmentShader: 'uniform sampler2D tC; varying vec2 vUv; void main(){ vec3 c = texture2D(tC, vUv).rgb; float l = dot(c, vec3(0.299,0.587,0.114)); gl_FragColor = vec4(c * smoothstep(0.78, 1.05, l), 1.0); }' });
    const blur = new THREE.ShaderMaterial({ uniforms: { tC: { value: null }, uD: { value: new THREE.Vector2() } }, vertexShader: vs, depthTest: false,
      fragmentShader: 'uniform sampler2D tC; uniform vec2 uD; varying vec2 vUv; void main(){ vec3 s = texture2D(tC, vUv).rgb * 0.227; float w[4]; w[0]=0.194; w[1]=0.121; w[2]=0.054; w[3]=0.016; for(int i=1;i<5;i++){ s += (texture2D(tC, vUv + uD*float(i)).rgb + texture2D(tC, vUv - uD*float(i)).rgb) * w[i-1]; } gl_FragColor = vec4(s, 1.0); }' });
    const comp = new THREE.ShaderMaterial({ uniforms: { tC: { value: main.texture }, tD: { value: main.depthTexture }, tB: { value: b1.texture }, uRes: { value: new THREE.Vector2(w, h) }, uN: { value: cam.near }, uF: { value: cam.far }, uTime: FXU.uTime },
      vertexShader: vs, depthTest: false, fragmentShader: `
      uniform sampler2D tC, tD, tB; uniform vec2 uRes; uniform float uN, uF, uTime; varying vec2 vUv;
      ${NOISE_GLSL}
      float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * uN * uF / (uF + uN - z * (uF - uN)); }
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0.0, 1.0); }
      void main(){
        vec3 c = texture2D(tC, vUv).rgb; float d = lin(texture2D(tD, vUv).r);
        // 04 SSAO: porównanie głębi z sąsiadami (spirala)
        float occ = 0.0; float rad = 14.0 / max(d, 4.0) * 6.0;
        for (int i = 0; i < 12; i++) { float a = float(i) * 2.399, r = rad * (0.3 + 0.7 * float(i) / 12.0);
          vec2 o = vec2(cos(a), sin(a)) * r / uRes; float ds = lin(texture2D(tD, vUv + o).r);
          occ += clamp((d - ds) * 2.2, 0.0, 1.0) * (1.0 - smoothstep(0.0, 3.0, d - ds)); }
        c *= 1.0 - 0.55 * occ / 12.0;
        // 10 mgła wolumetryczna: gęstość z odległości, kłęby z animowanego szumu, poświata od słońca (lewy górny róg)
        float fog = 1.0 - exp(-pow(max(d - 12.0, 0.0) * 0.02, 1.6));
        float nz = fxF(vUv * vec2(3.0, 2.0) + vec2(uTime * 0.02, -uTime * 0.01));
        fog *= 0.55 + 0.9 * nz;
        float sunG = pow(max(0.0, 1.0 - distance(vUv, vec2(0.15, 0.95)) * 1.2), 3.0);
        vec3 fogC = mix(vec3(0.78, 0.88, 0.98), vec3(1.0, 0.92, 0.75), sunG);
        c = mix(c, fogC, clamp(fog, 0.0, 0.45)) + vec3(1.0, 0.85, 0.6) * sunG * 0.1;
        // 11 bloom (poświata jasnych miejsc)
        c += texture2D(tB, vUv).rgb * 0.6;
        // 12 ACES tone mapping + sRGB
        float lc = dot(c, vec3(0.299,0.587,0.114)); c = max(mix(vec3(lc), c, 1.18), 0.0);   // trochę żywsze barwy przed ACES
        c = aces(c * 0.92);
        c = pow(c, vec3(1.0 / 2.2));
        float vig = smoothstep(1.15, 0.35, distance(vUv, vec2(0.5)));
        gl_FragColor = vec4(c * mix(0.82, 1.0, vig), 1.0);
      }` });
    FX = { w, h, main, b1, b2, bright, blur, comp, sB: quad(bright), sBl: quad(blur), sC: quad(comp), oc: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
  }
  // przełączenie poziomu w trakcie gry (z Ustawień): 0 — bez efektów, 1 — materiały, 2 — wszystko
  function fxApply() {
    fxPick();
    FXU.uFx.value = FXC.level > 0 ? 1 : 0;
    hemi.intensity = FXC.level > 0 ? 1.55 : 1.35;
    walls.children.forEach(m => { if (m.userData.fxM) m.material = FXC.level > 0 ? m.userData.fxM : m.userData.plM; });
    if (FXC.level < 2 && FX) { FX.main.dispose(); FX.b1.dispose(); FX.b2.dispose(); FX = null; }
  }
  window.sqFxApply = fxApply;
  function fxRender() {
    const nowT = performance.now(); if (FXC.last) FXC.dt += (Math.min(200, nowT - FXC.last) - FXC.dt) * 0.05; FXC.last = nowT;
    if (FXC.auto && ++FXC.n > 150 && FXC.level > 1 && FXC.dt > 40) { if (++FXC.slow > 90) { FXC.level = 1; if (FX) { FX.main.dispose(); FX.b1.dispose(); FX.b2.dispose(); FX = null; } } } else FXC.slow = 0;   // za wolno: bez post-processingu
    if (FXC.level < 2) { R.toneMapping = THREE.NoToneMapping; R.render(scene, cam); return; }   // poziom 1: same efekty materiałów (kółka zadań nie bledną)
    R.toneMapping = THREE.NoToneMapping;
    const v = R.getDrawingBufferSize(new THREE.Vector2()), w = v.x | 0, h = v.y | 0;
    if (!FX || FX.w !== w || FX.h !== h) { if (FX) { FX.main.dispose(); FX.b1.dispose(); FX.b2.dispose(); } fxInit(w, h); }
    R.setRenderTarget(FX.main); R.render(scene, cam);
    R.setRenderTarget(FX.b1); R.render(FX.sB, FX.oc);
    for (let k = 0; k < 2; k++) {
      FX.blur.uniforms.tC.value = FX.b1.texture; FX.blur.uniforms.uD.value.set(1.6 / FX.b1.width, 0); R.setRenderTarget(FX.b2); R.render(FX.sBl, FX.oc);
      FX.blur.uniforms.tC.value = FX.b2.texture; FX.blur.uniforms.uD.value.set(0, 1.6 / FX.b1.height); R.setRenderTarget(FX.b1); R.render(FX.sBl, FX.oc);
    }
    FX.comp.uniforms.uRes.value.set(w, h); R.setRenderTarget(null); R.render(FX.sC, FX.oc);
  }
  function kick() { if (!running && visible()) { running = true; last = 0; requestAnimationFrame(frame); } }
  document.addEventListener('visibilitychange', kick);
  new MutationObserver(kick).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['class', 'style'] });

  window.SqGora = {
    show(container, d) {
      box = container; data = d; build();
      if (wrap.parentNode !== container) { container.innerHTML = ''; container.appendChild(wrap); }
      (d.life || []).forEach((v, i) => { lifeWant[i] = 0.15 + 0.85 * v; });
      const lv = (d.life || []).slice(0, 3).filter(v => v >= 1).length;
      if (lv !== story) { story = lv; drawCracks(lv); if (lv > 0) shakeT = performance.now(), shakeA = 0.35; }
      finaleSeen = !!d.finaleSeen;
      layout(); kick();
    },
    birdSing() { bird.next = 0; }, birdMode: () => bird.mode,
    flowFinale(cb) { finaleSeen = true; river.fill = 0; river.lastFill = -1; autoPan = false; flow.on = true; flow.done = cb; kick(); },
    rumble(a = 0.5) { shakeT = performance.now(); shakeA = a; },
    markScreen(i) { const m = marks[i]; if (!m) return null; M.updateMatrixWorld(true); const w = new THREE.Vector3().setFromMatrixPosition(m.matrixWorld), v = bendJS(w.x, w.y, w.z).project(cam), r = cv.getBoundingClientRect();
      return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height, vis: m.visible }; },
    kibicScreen() {                                     // gdzie na ekranie jest kibic (do dymków)
      if (!box || !visible()) return null;
      const w = new THREE.Vector3().setFromMatrixPosition(kib.matrixWorld), v = bendJS(w.x, w.y, w.z).project(cam), r = cv.getBoundingClientRect();
      return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height - 40 };
    },
    debug: { pan: u => { autoPan = false; camU = u; vel = 0; }, riverInfo: () => { const b = walls.children.filter(m => m.userData.river && !m.userData.water); const mk = b[0] && b[0].userData.mask; let s = 0; if (mk) mk.forEach(v => s += v); return { beds: b.length, vis: b.map(m => m.visible), maskAvg: mk ? s / mk.length : null, y0: river.y0, y1: river.y1, x: riverX((river.y0 + river.y1) / 2), fill: river.fill, map: !!(b[0] && b[0].material.map && b[0].material.map.image) }; }, riverHere: () => { const x = camX + wrapTo(riverX(camY), camX) - camX, v = new THREE.Vector3(x, camY, zOf(x, camY)).project(cam); return [v.x, v.y, camX, camY]; }, riverTint: c => { walls.children.filter(m => m.userData.river && !m.userData.water).forEach(m => { m.material.map = null; m.material.color.set(c); m.material.vertexColors = false; m.material.needsUpdate = true; }); }, riverPt: t => { const y = river.y0 + (river.y1 - river.y0) * t; return [riverX(y), y]; }, twinInfo: () => { if (!twin) return null; const v = twin.position.clone().project(cam); return { vis: twin.visible, sx: v.x, sy: v.y, sc: twin.scale.x }; }, flock: () => flock.map(g => ({ mode: g.mode, x: g.x, y: g.y })), critters: () => critters.map(c => ({ n: c.kind, x: c.x, y: c.y, st: c.st, on: !!(c.m && c.m.visible) })), twin: o => Object.assign(TWIN_P, o), project: (x, y) => { const r = cv.getBoundingClientRect(), v = bendJS(wrapTo(x, camX), y, zOf(wrapTo(x, camX), y)).project(cam); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; }, jamXY: () => [JAM_X, JAM_Y, SPRING.x, SPRING.y], walk: (x, y) => walk(x, y), tiers: () => TIERS, FADE, marks: () => marks.length, lifts: () => lifts.map(l => l.i), cloud: () => ({ ...CLOUD, mk: marks.slice(6, 9).map(m => [m.userData.x.toFixed(1), m.userData.yy.toFixed(1)]) }),
      routeImg(ci, tn) {                                 // podgląd trasy na płaskiej panoramie piętra (do sprawdzania)
        const T = TIERS.find(t => t.name === tn), P = T.pix, H = T.h + P.ov, c = document.createElement('canvas'); c.width = P.w; c.height = P.h;
        const x = c.getContext('2d'), im = x.createImageData(P.w, P.h); im.data.set(P.d); x.putImageData(im, 0, 0);
        x.strokeStyle = '#ff2d55'; x.lineWidth = 3; x.beginPath();
        routes[ci].pts.forEach((q, i) => { const u = (((q.x % W) + W) % W) / W * P.w, v = (T.y0 + T.h - q.y) / H * P.h; if (i && Math.abs(u - x._pu) > P.w / 2) x.moveTo(u, v); else if (i) x.lineTo(u, v); else x.moveTo(u, v); x._pu = u; });
        x.stroke(); return c.toDataURL('image/png');
      },
      clean(on = true) { far = on; lifts.forEach(L2 => { L2.g.visible = !on && !!(L2.sa && L2.sb); }); [...marks, ...dots, kib, kibSh, ...views, ...high, ...sky].forEach(o => o.visible = !on); scene.fog.far = on ? 400 : 52; scene.fog.near = on ? 300 : 20; } },
  };
  if (typeof window.SqMapPending === 'function') window.SqMapPending();
} else window.SqGoraNoGL = true;
