/* ══ Dżungla 3D — efekty graficzne (12 shaderów) ══
   01 szum proceduralny (cienie chmur, falowanie wody, kłęby mgły)   07 odbicie w wodzie (prawdziwe lustro płaszczyzny)
   02 mapy normalnych (z tekstur trawy i kamieni)                     08 kaustyki na wodzie
   03 mapy chropowatości                                              09 obwódka Fresnela
   04 okluzja otoczenia (SSAO z głębi)                                10 mgła wolumetryczna
   05 miękkie cienie (PCF soft)                                       11 poświata jasnych miejsc (bloom)
   06 rozpraszanie podpowierzchniowe (ciepłe brzegi zwierzątek)       12 mapowanie tonów ACES
   Działa automatycznie: setup() po zbudowaniu sceny, render() zamiast renderer.render().
   Gdy urządzenie nie wyrabia, efekty same się wyłączają stopniami (2 → 1 → 0). */
(function () {
  'use strict';
  const T = window.THREE; if (!T) return;
  try { if (new URLSearchParams(location.search).get('fx') === '-1') return; } catch (e) {}   // ?fx=-1: bez efektów (porównanie)
  const U = { uTime: { value: 0 }, uRim: { value: 1 } };
  const NOISE = `
    float jxH(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
    float jxN(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
      return mix(mix(jxH(i),jxH(i+vec2(1,0)),f.x), mix(jxH(i+vec2(0,1)),jxH(i+vec2(1,1)),f.x), f.y); }
    float jxF(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<4;i++){ v+=a*jxN(p); p*=2.03; a*=0.5; } return v; }
`;
  const S = { mood: { grade: [1, 1, 1], myst: 0, rays: 0 }, coarse: false, level: 2, renderer: null, scene: null, camera: null, sun: null, waters: [], post: null, refl: null, frames: 0, dtAvg: 16, lastT: 0, slow: 0, waterY: 0.05 };
  try { if (window.matchMedia && matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 700) { S.level = 1; S.coarse = true; } } catch (e) {}   // telefon: bez SSAO i odbić na start
  try { const q = new URLSearchParams(location.search).get('fx'); if (q !== null) S.level = Math.max(0, Math.min(2, +q)); } catch (e) {}

  /* 02 + 03: mapa normalnych i chropowatości z jasności tekstury (Sobel), liczona raz na teksturę */
  const mapCache = new WeakMap();
  function bakeMaps(tex) {
    if (mapCache.has(tex)) return mapCache.get(tex);
    const im = tex.image; if (!im || !im.width) return null;
    const w = Math.min(512, im.width), h = Math.max(4, Math.round(im.height * w / im.width));
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h);
    let d; try { d = x.getImageData(0, 0, w, h).data; } catch (e) { mapCache.set(tex, null); return null; }
    const L = new Float32Array(w * h); for (let i = 0; i < w * h; i++) L[i] = (d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114) / 255;
    const at = (X, Y) => L[((Y + h) % h) * w + ((X + w) % w)];
    const nc = document.createElement('canvas'); nc.width = w; nc.height = h; const nd = nc.getContext('2d').createImageData(w, h);
    const rc = document.createElement('canvas'); rc.width = w; rc.height = h; const rd = rc.getContext('2d').createImageData(w, h);
    for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) {
      const gx = at(X + 1, y - 1) + 2 * at(X + 1, y) + at(X + 1, y + 1) - at(X - 1, y - 1) - 2 * at(X - 1, y) - at(X - 1, y + 1);
      const gy = at(X - 1, y + 1) + 2 * at(X, y + 1) + at(X + 1, y + 1) - at(X - 1, y - 1) - 2 * at(X, y - 1) - at(X + 1, y - 1);
      const k = 2.5, vx = -gx * k, vy = gy * k, n = Math.hypot(vx, vy, 1), o = (y * w + X) * 4;
      nd.data[o] = (vx / n * 0.5 + 0.5) * 255; nd.data[o + 1] = (vy / n * 0.5 + 0.5) * 255; nd.data[o + 2] = (1 / n * 0.5 + 0.5) * 255; nd.data[o + 3] = 255;
      const r = 0.7 + 0.3 * (1 - at(X, y)); rd.data[o] = rd.data[o + 1] = rd.data[o + 2] = r * 255; rd.data[o + 3] = 255;   // ciemniejsze zagłębienia — szorstsze
    }
    nc.getContext('2d').putImageData(nd, 0, 0); rc.getContext('2d').putImageData(rd, 0, 0);
    const mk = cv => { const t = new T.CanvasTexture(cv); t.wrapS = tex.wrapS; t.wrapT = tex.wrapT; t.repeat.copy(tex.repeat); t.offset.copy(tex.offset); return t; };
    const out = { n: mk(nc), r: mk(rc) }; mapCache.set(tex, out); return out;
  }

  const isWater = m => m && m.isMeshStandardMaterial && m.transparent && m.color && m.color.getHex() === 0x3d84ad;
  /* 01 + 06 + 09 dla zwykłych materiałów; 07 + 08 dla wody */
  function patch(mat, mesh) {
    if (!mat || mat.__jx || !mat.isMeshStandardMaterial) return; mat.__jx = true;
    if (isWater(mat)) { patchWater(mat, mesh); return; }
    if (mat.map && S.level >= 1) {
      const apply = () => { const m = bakeMaps(mat.map); if (m && !mat.normalMap) { mat.normalMap = m.n; mat.normalScale = new T.Vector2(0.9, 0.9); if (!mat.roughnessMap) mat.roughnessMap = m.r; mat.needsUpdate = true; } };
      if (mat.map.image && mat.map.image.width) apply(); else { const t = mat.map; const iv = setInterval(() => { if (t.image && t.image.width) { clearInterval(iv); apply(); } }, 300); setTimeout(() => clearInterval(iv), 15000); }
    }
    const big = mesh && mesh.geometry && mesh.geometry.boundingSphere ? mesh.geometry.boundingSphere.radius * Math.max(mesh.scale.x, mesh.scale.y, mesh.scale.z) > 10 : false;
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => {
      if (prev) prev.call(mat, sh, r);
      sh.uniforms.uTime = U.uTime; sh.uniforms.uRim = U.uRim;
      sh.vertexShader = 'varying vec3 jxW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n jxW = (modelMatrix * vec4(transformed, 1.0)).xyz;');   // begin_vertex: działa też z materiałami z wiatrem (własny project_vertex)
      sh.fragmentShader = 'uniform float uTime, uRim; varying vec3 jxW;\n' + NOISE + sh.fragmentShader.replace('#include <opaque_fragment>', `
        vec3 jxV = normalize(vViewPosition); float jxNV = clamp(dot(normalize(normal), jxV), 0.0, 1.0);
        outgoingLight += vec3(1.0, 0.92, 0.78) * pow(1.0 - jxNV, 3.0) * ${big ? '0.06' : '0.28'} * uRim;          // 09 obwódka Fresnela
        ${big ? '' : 'outgoingLight += diffuseColor.rgb * vec3(1.0, 0.55, 0.4) * pow(1.0 - jxNV, 1.6) * 0.22 * uRim;   // 06 SSS: ciepło przeświecające przez brzegi'}
        float jxC = jxF(jxW.xz * 0.07 + vec2(uTime * 0.025, uTime * 0.012));
        outgoingLight *= 0.86 + 0.22 * smoothstep(0.32, 0.68, jxC);                                 // 01 cienie przesuwających się chmur
        #include <opaque_fragment>`);
    };
    mat.customProgramCacheKey = () => 'jx' + (big ? 'B' : 's') + (prev ? prev.toString().length : 0);
    mat.needsUpdate = true;
  }
  function patchWater(mat, mesh) {
    S.waters.push(mesh); if (mesh) S.waterY = mesh.getWorldPosition(new T.Vector3()).y;
    mat.onBeforeCompile = sh => {
      sh.uniforms.uTime = U.uTime; sh.uniforms.tRefl = { value: S.refl ? S.refl.rt.texture : null }; sh.uniforms.uTM = { value: S.refl ? S.refl.tm : new T.Matrix4() }; sh.uniforms.uRefl = { value: S.level >= 2 ? 1 : 0 };
      mat.userData.jxU = sh.uniforms;
      sh.vertexShader = 'uniform mat4 uTM; varying vec4 jxR; varying vec3 jxW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vec4 jxWP = modelMatrix * vec4(transformed, 1.0); jxW = jxWP.xyz; jxR = uTM * jxWP;');
      sh.fragmentShader = 'uniform float uTime, uRefl; uniform sampler2D tRefl; varying vec4 jxR; varying vec3 jxW;\n' + NOISE + sh.fragmentShader.replace('#include <opaque_fragment>', `
        vec2 jxD = vec2(jxF(jxW.xz * 1.3 + uTime * 0.35), jxF(jxW.zx * 1.3 - uTime * 0.3)) - 0.5;         // 01 falowanie
        vec3 jxV = normalize(vViewPosition); float jxFr = pow(1.0 - clamp(abs(dot(vec3(0.0,1.0,0.0), normalize(cameraPosition - jxW))), 0.0, 1.0), 2.0);
        if (uRefl > 0.5) { vec3 jxRf = texture2D(tRefl, jxR.xy / jxR.w + jxD * 0.035).rgb;
          outgoingLight = mix(outgoingLight, jxRf, 0.35 + 0.45 * jxFr); }                              // 07 odbicie w lustrze wody
        else outgoingLight = mix(outgoingLight, vec3(0.75, 0.9, 1.0), 0.25 * jxFr);
        vec2 jxP = jxW.xz * 2.2; float jxT = uTime * 0.9, jxK = 0.0;
        for (int i = 0; i < 3; i++) { jxP += vec2(sin(jxP.y * 1.3 + jxT), cos(jxP.x * 1.7 - jxT)) * 0.45; jxK += abs(sin(jxP.x) + sin(jxP.y)); }
        jxK = pow(clamp(1.0 - jxK / 4.0, 0.0, 1.0), 3.0);
        outgoingLight += vec3(0.7, 0.95, 1.0) * jxK * 0.45;                                          // 08 kaustyki
        #include <opaque_fragment>`);
    };
    mat.customProgramCacheKey = () => 'jxW';
    mat.needsUpdate = true;
  }

  function sweep() {                                        // nowe obiekty (towarzysze, zwierzęta…) też dostają efekty i cienie
    const sc = S.scene; if (!sc) return;
    sc.traverse(o => {
      if (o.isDirectionalLight && !S.sun) { S.sun = o; }
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach(m => patch(m, o));
      if (o.__jxS) return; o.__jxS = true;
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      const r = o.geometry.boundingSphere ? o.geometry.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z) : 1;
      const water = mats.some(isWater);
      o.receiveShadow = !water;
      o.castShadow = !water && r < 8 && !(o.rotation.x < -1.4 && o.geometry.type && /Plane|Circle/.test(o.geometry.type));   // podłoże i płaskie kręgi nie rzucają cieni
    });
    if (S.sun && !S.sun.__jx) {                              // 05 miękkie cienie
      const L = S.sun; L.__jx = true; L.castShadow = true;
      const pc = S.level >= 2 && !S.coarse;                  // komputer: większa i ostrzejsza mapa cieni, szerszy zasięg
      const sz = pc ? 4096 : (S.level >= 2 ? 2048 : 1024); L.shadow.mapSize.set(sz, sz); L.shadow.radius = 4; L.shadow.bias = -0.0006; L.shadow.normalBias = 0.02;
      const e = pc ? 26 : 16, c = L.shadow.camera; c.left = -e; c.right = e; c.top = e; c.bottom = -e; c.near = 0.5; c.far = 110; c.updateProjectionMatrix();
      S.sunOff = L.position.clone(); if (!L.target.parent) S.scene.add(L.target);
    }
  }

  function makeRefl(w, h) {
    const rt = new T.WebGLRenderTarget(Math.max(64, w >> 1), Math.max(64, h >> 1));
    return { rt, cam: new T.PerspectiveCamera(), tm: new T.Matrix4(), plane: new T.Plane(new T.Vector3(0, 1, 0), 0) };
  }
  function reflPass() {
    const R = S.renderer, cam = S.camera, rf = S.refl; if (!rf || !S.waters.length) return;
    const h = S.waterY + 0.01, mc = rf.cam;
    mc.copy(cam); mc.position.set(cam.position.x, 2 * h - cam.position.y, cam.position.z);
    const dir = new T.Vector3(); cam.getWorldDirection(dir); const tgt = cam.position.clone().add(dir); tgt.y = 2 * h - tgt.y;
    mc.up.set(0, -1, 0); mc.lookAt(tgt); mc.updateMatrixWorld(); mc.projectionMatrix.copy(cam.projectionMatrix);
    rf.tm.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);
    rf.plane.constant = -h;
    S.waters.forEach(m => { m.visible = false; });
    const oldClip = R.clippingPlanes; R.clippingPlanes = [rf.plane];
    R.setRenderTarget(rf.rt); R.clear(); R.render(S.scene, mc);
    R.clippingPlanes = oldClip; R.setRenderTarget(null);
    S.waters.forEach(m => { m.visible = true; const u = m.material.userData.jxU; if (u) { u.tRefl.value = rf.rt.texture; u.uTM.value = rf.tm; u.uRefl.value = 1; } });
  }

  function makePost(w, h) {
    const main = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: 4 });
    main.depthTexture = new T.DepthTexture(w, h); main.depthTexture.type = T.UnsignedIntType;
    const b1 = new T.WebGLRenderTarget(Math.max(8, w >> 2), Math.max(8, h >> 2), { type: T.HalfFloatType }), b2 = b1.clone();
    const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
    const quad = m => { const s = new T.Scene(); s.add(new T.Mesh(new T.PlaneGeometry(2, 2), m)); return s; };
    const bright = new T.ShaderMaterial({ uniforms: { tC: { value: main.texture } }, vertexShader: vs, depthTest: false,
      fragmentShader: 'uniform sampler2D tC; varying vec2 vUv; void main(){ vec3 c = texture2D(tC, vUv).rgb; float l = dot(c, vec3(0.299,0.587,0.114)); gl_FragColor = vec4(c * smoothstep(0.8, 1.1, l), 1.0); }' });
    const blur = new T.ShaderMaterial({ uniforms: { tC: { value: null }, uD: { value: new T.Vector2() } }, vertexShader: vs, depthTest: false,
      fragmentShader: 'uniform sampler2D tC; uniform vec2 uD; varying vec2 vUv; void main(){ vec3 s = texture2D(tC, vUv).rgb * 0.227; float w[4]; w[0]=0.194; w[1]=0.121; w[2]=0.054; w[3]=0.016; for(int i=1;i<5;i++){ s += (texture2D(tC, vUv + uD*float(i)).rgb + texture2D(tC, vUv - uD*float(i)).rgb) * w[i-1]; } gl_FragColor = vec4(s, 1.0); }' });
    const comp = new T.ShaderMaterial({ uniforms: { tC: { value: main.texture }, tD: { value: main.depthTexture }, tB: { value: b1.texture }, uRes: { value: new T.Vector2(w, h) }, uN: { value: 0.1 }, uF: { value: 200 }, uTime: U.uTime, uFog: { value: new T.Color(0xa9e6fb) }, uAO: { value: 1 }, uNight: { value: 0 },
        uSun: { value: new T.Vector2(0.2, 0.9) }, uSunOn: { value: 0 }, uRays: { value: 0 }, uGrade: { value: new T.Vector3(1, 1, 1) }, uMyst: { value: 0 } },
      vertexShader: vs, depthTest: false, fragmentShader: `
      uniform sampler2D tC, tD, tB; uniform vec2 uRes, uSun; uniform float uN, uF, uTime, uAO, uNight, uSunOn, uRays, uMyst; uniform vec3 uFog, uGrade; varying vec2 vUv;
      ${NOISE}
      float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * uN * uF / (uF + uN - z * (uF - uN)); }
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0.0, 1.0); }
      void main(){
        vec3 c = texture2D(tC, vUv).rgb; float raw = texture2D(tD, vUv).r, d = lin(raw);
        if (uAO > 0.5 && raw < 0.9999) {                                     // 04 SSAO
          float occ = 0.0, rad = clamp(60.0 / d, 3.0, 26.0);
          for (int i = 0; i < 10; i++) { float a = float(i) * 2.399, r = rad * (0.35 + 0.65 * float(i) / 10.0);
            float ds = lin(texture2D(tD, vUv + vec2(cos(a), sin(a)) * r / uRes).r);
            occ += clamp((d - ds) * 3.0, 0.0, 1.0) * (1.0 - smoothstep(0.0, 1.5, d - ds)); }
          c *= 1.0 - 0.6 * occ / 10.0;
        }
        // 10 mgła wolumetryczna: gęstnieje z odległością, kłębi się (szum) i świeci od słońca
        float fog = (1.0 - exp(-pow(max(d - 14.0, 0.0) * 0.015, 1.5))) * (raw < 0.9999 ? 1.0 : 0.0);
        fog *= 0.6 + 0.8 * jxF(vUv * vec2(3.0, 2.0) + vec2(uTime * 0.02, -uTime * 0.012));
        float sunG = (1.0 - uNight) * pow(max(0.0, 1.0 - distance(vUv, vec2(0.2, 0.92)) * 1.25), 3.0);
        c = mix(c, mix(uFog, vec3(1.0, 0.93, 0.78), sunG), clamp(fog, 0.0, 0.38)) + vec3(1.0, 0.86, 0.62) * sunG * 0.1;
        if (uRays > 0.0 && uSunOn > 0.0) {                                    // 13 promienie słońca: jasne prześwity rozmyte w stronę słońca
          vec2 dv = (vUv - uSun) / 28.0, ru = vUv; float dec = 1.0; vec3 acc = vec3(0.0);
          for (int i = 0; i < 28; i++) { ru -= dv; acc += texture2D(tB, ru).rgb * dec; dec *= 0.95; }
          float flick = 0.8 + 0.2 * jxN(vec2(uTime * 0.4, vUv.x * 3.0));
          c += acc / 28.0 * uRays * uSunOn * flick * smoothstep(1.5, 0.1, distance(vUv, uSun)) * vec3(1.0, 0.92, 0.75);
        }
        c += texture2D(tB, vUv).rgb * 0.55;                                    // 11 bloom
        float lc = dot(c, vec3(0.299,0.587,0.114)); c = max(mix(vec3(lc), c, 1.12), 0.0);
        c = aces(c * 1.0);                                                      // 12 ACES
        c *= uGrade;                                                            // 14 kolorystyka baśni
        float lm = dot(c, vec3(0.299,0.587,0.114));
        c = mix(c, c * vec3(0.72, 0.78, 1.18), uMyst * (1.0 - smoothstep(0.05, 0.55, lm)));   // 15 tajemnicze, chłodne cienie
        c = pow(c, vec3(1.0 / 2.2));
        c += (jxH(vUv * uRes + fract(uTime) * 61.0) - 0.5) * 0.02 * uMyst;     // delikatne ziarno
        gl_FragColor = vec4(c * mix(0.85 - 0.25 * uMyst, 1.0, smoothstep(1.2, 0.4 - 0.1 * uMyst, distance(vUv, vec2(0.5)))), 1.0);
      }` });
    return { w, h, main, b1, b2, bright, blur, comp, sB: quad(bright), sBl: quad(blur), sC: quad(comp), oc: new T.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
  }
  function disposePost() { const p = S.post; if (!p) return; [p.main, p.b1, p.b2].forEach(t => t.dispose()); S.post = null; }

  const api = {
    setup(renderer, scene, camera) {
      S.renderer = renderer; S.scene = scene; S.camera = camera; S.sun = null; S.waters = []; S.frames = 0; S.slow = 0;
      disposePost(); if (S.refl) { S.refl.rt.dispose(); S.refl = null; }
      renderer.shadowMap.enabled = S.level >= 1; renderer.shadowMap.type = T.PCFSoftShadowMap;
      renderer.toneMapping = S.level >= 1 ? T.NoToneMapping : T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
      sweep();
    },
    render(renderer, scene, camera, now) {
      if (S.renderer !== renderer || S.scene !== scene) api.setup(renderer, scene, camera);
      const t = (now || performance.now()); U.uTime.value = t / 1000;
      if (S.lastT) { const dt = t - S.lastT; S.dtAvg += (Math.min(200, dt) - S.dtAvg) * 0.05; } S.lastT = t;
      if (++S.frames % 45 === 0) sweep();
      if (S.frames > 120 && S.dtAvg > 42 && S.level > 0) { if (++S.slow > 90) { S.level--; S.slow = 0; S.frames = 0; disposePost(); if (S.level === 0) { renderer.toneMapping = T.ACESFilmicToneMapping; } } } else S.slow = 0;   // za wolno: mniej efektów
      if (S.sun && S.sunOff && S.sun.castShadow) {             // cienie podążają za kamerą
        const dir = new T.Vector3(); camera.getWorldDirection(dir); const f = camera.position.clone().addScaledVector(dir, 10); f.y = 0;
        S.sun.target.position.copy(f); S.sun.position.copy(f).add(S.sunOff); S.sun.target.updateMatrixWorld();
      }
      if (S.level === 0) { renderer.render(scene, camera); return; }
      const v = renderer.getDrawingBufferSize(new T.Vector2()), w = v.x | 0, h = v.y | 0;
      if (!S.post || S.post.w !== w || S.post.h !== h) { disposePost(); S.post = makePost(w, h); if (S.refl) S.refl.rt.dispose(); S.refl = S.level >= 2 ? makeRefl(w, h) : null; }
      if (S.level >= 2) reflPass();
      const P = S.post;
      renderer.setRenderTarget(P.main); renderer.render(scene, camera);
      renderer.setRenderTarget(P.b1); renderer.render(P.sB, P.oc);
      for (let k = 0; k < 2; k++) {
        P.blur.uniforms.tC.value = P.b1.texture; P.blur.uniforms.uD.value.set(1.6 / P.b1.width, 0); renderer.setRenderTarget(P.b2); renderer.render(P.sBl, P.oc);
        P.blur.uniforms.tC.value = P.b2.texture; P.blur.uniforms.uD.value.set(0, 1.6 / P.b1.height); renderer.setRenderTarget(P.b1); renderer.render(P.sBl, P.oc);
      }
      const cu = P.comp.uniforms; cu.uRes.value.set(w, h); cu.uN.value = camera.near; cu.uF.value = camera.far; cu.uAO.value = S.level >= 2 ? 1 : 0;
      if (scene.background && scene.background.isColor) { cu.uFog.value.copy(scene.background); cu.uNight.value = scene.background.getHSL({}).l < 0.25 ? 1 : 0; }
      const M = S.mood; cu.uGrade.value.set(M.grade[0], M.grade[1], M.grade[2]); cu.uMyst.value = M.myst; cu.uRays.value = M.rays; cu.uSunOn.value = 0;
      if (S.sun && S.sunOff && M.rays > 0) {                    // pozycja słońca na ekranie (dla promieni)
        const dir = S.sunOff.clone().normalize(), cd = new T.Vector3(); camera.getWorldDirection(cd);
        const facing = cd.dot(dir);
        if (facing > 0.05) { const sp = camera.position.clone().addScaledVector(dir, 400).project(camera); cu.uSun.value.set(sp.x * 0.5 + 0.5, sp.y * 0.5 + 0.5); cu.uSunOn.value = Math.min(1, facing * 2.5); }
      }
      renderer.setRenderTarget(null); renderer.render(P.sC, P.oc);
    },
    level: () => S.level,
    coarse: () => S.coarse,
    /* nastrój sceny: grade = mnożnik barw [r,g,b], myst = 0..1 (chłodne cienie, winieta, ziarno), rays = siła promieni słońca */
    mood(m) { m = m || {}; S.mood = { grade: m.grade || [1, 1, 1], myst: m.myst || 0, rays: m.rays || 0 }; U.uRim.value = m.rim != null ? m.rim : 1; },
  };
  window.JungleFX = api;
})();
