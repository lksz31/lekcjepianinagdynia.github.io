/* ══ Squishy Przygoda — shadery podróży kolejką (WebGL2) ══
   Dwa płótna w scenie jazdy:
   • tło: woda faluje i błyszczy, trawa i drzewa lekko się kołyszą, po łące płyną cienie chmur, z góry padają smugi słońca,
     a ozdobny las na dole (nie da się w niego uderzyć) jest w cieniu i lekko zamglony,
   • wierzch: błyski wędrujące po soplach przeszkody i drobny śnieg.
   Bez WebGL2 (albo gdy w Ustawieniach efekty są wyłączone) zostają zwykłe obrazki. Gdy urządzenie nie nadąża, płótna
   najpierw zmniejszają rozdzielczość, a potem same się wyłączają. */
'use strict';
const SqShader = (() => {
  const VS = '#version 300 es\nin vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';
  const HEAD = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uR;      // wielkość sceny (px CSS)
uniform float uK;     // ile px CSS przypada na piksel płótna
uniform float uT, uRope;
float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h1(i), h1(i + vec2(1,0)), f.x), mix(h1(i + vec2(0,1)), h1(i + vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ return ns(p) * 0.6 + ns(p * 2.1 + 7.0) * 0.28 + ns(p * 4.3 + 3.0) * 0.12; }
vec2 pos(){ return vec2(gl_FragCoord.x * uK, uR.y - gl_FragCoord.y * uK); }
`;
  const TLO = HEAD + `
uniform sampler2D uBg, uLas;
uniform float uPan, uFh, uFs;      // przesunięcie panoramy, wysokość pasa lasu, wysokość całych drzew
float woda(vec3 c, vec2 uv){
  float gdzie = max(smoothstep(0.76, 0.79, uv.y), smoothstep(0.55, 0.57, uv.y) * step(0.675, fract(uv.x)) * step(fract(uv.x), 0.735));
  return gdzie * smoothstep(0.0, 0.05, c.b - c.r) * smoothstep(-0.09, -0.03, c.b - c.g);
}
void main(){
  vec2 c = pos();
  float W = uR.y * 4.0;                                    // panorama ma proporcje 4:1 i wypełnia wysokość
  vec2 uv = vec2((c.x + uPan) / W, c.y / uR.y);
  vec3 b = texture(uBg, uv).rgb;
  float wat = woda(b, uv), low = smoothstep(0.5, 0.62, uv.y);
  float ziel = low * smoothstep(0.02, 0.14, b.g - b.b) * (1.0 - wat);
  vec2 w = vec2(c.x + uPan, c.y);
  // fale na wodzie i lekki wiatr w zieleni
  vec2 d = wat * vec2(sin(w.y * 0.16 + uT * 1.9) * 2.2 + sin(w.y * 0.07 - uT * 1.2 + w.x * 0.02) * 2.6, sin(w.x * 0.06 + uT * 1.5) * 1.3)
         + ziel * vec2(sin(uT * 1.5 + w.x * 0.018 + ns(w * 0.02) * 6.0) * 1.3, 0.0);
  vec3 col = texture(uBg, uv + d / vec2(W, uR.y)).rgb;
  // odblaski słońca na wodzie
  float fala = ns(vec2(w.x * 0.045, w.y * 0.16 - uT * 0.55)) * ns(vec2(w.x * 0.06 + uT * 0.35, w.y * 0.2 + 9.0));
  col += wat * (smoothstep(0.42, 0.62, fala) * 0.34 + (fala - 0.25) * 0.12) * vec3(1.0, 0.99, 0.92);
  // cienie chmur płynące po ziemi
  float cien = smoothstep(0.46, 0.7, fbm(vec2(w.x * 0.0028 - uT * 0.035, w.y * 0.006)));
  col *= mix(vec3(1.0), vec3(0.80, 0.86, 0.92), cien * low * 0.85);
  // smugi słońca z lewego górnego rogu
  vec2 s = c - vec2(-0.12 * uR.x, -0.35 * uR.y); float kat = atan(s.y, s.x);
  float smuga = smoothstep(0.42, 0.85, ns(vec2(kat * 13.0, uT * 0.10)) * 0.65 + ns(vec2(kat * 29.0 + 4.0, uT * 0.16)) * 0.35);
  col += smuga * (1.0 - smoothstep(0.15, 1.05, c.y / uR.y)) * vec3(1.0, 0.95, 0.80) * 0.20;
  // delikatna perspektywa powietrzna, żeby liny i krzesełko odcinały się od tła
  col = mix(col, vec3(0.86, 0.92, 0.97), 0.10);
  // ozdobny las na dole: w cieniu, chłodny, lekko rozmyty, z jasną krawędzią od strony słońca
  float fy = c.y - (uR.y - uFh);
  if (fy > 0.0) {
    float LW = uFs * 2309.0 / 440.0;
    float buja = sin(uT * 1.2 + (c.x + uRope) * 0.013) * 1.8 * (1.0 - clamp(fy / uFh, 0.0, 1.0));
    vec2 fu = vec2((c.x + uRope + buja) / LW, fy / uFs);
    vec4 f = texture(uLas, fu, 0.9);
    float kraw = clamp(f.a - texture(uLas, fu + vec2(-3.5 / LW, -3.5 / uFs), 0.9).a, 0.0, 1.0);
    float l = dot(f.rgb, vec3(0.30, 0.59, 0.11));
    vec3 fc = mix(vec3(l), f.rgb, 0.62) * mix(vec3(0.60, 0.70, 0.76), vec3(0.34, 0.43, 0.52), fy / uFh);
    fc += kraw * vec3(0.30, 0.28, 0.20) * f.a;
    float mg = fbm(vec2((c.x + uRope) * 0.006 + uT * 0.05, fy * 0.02));
    fc = mix(fc, vec3(0.62, 0.74, 0.80) * f.a, 0.16 * mg);
    col = mix(col * mix(1.0, 0.86, fy / uFh), vec3(0.0), f.a) + fc;
  }
  o = vec4(col, 1.0);
}`;
  const WIERZCH = HEAD + `
uniform sampler2D uSop;
uniform vec3 uG[2];        // przeszkoda: środek x, połowa szerokości, zwis liny
uniform vec3 uI[10];       // oblodzone odcinki: góra, wysokość i połowa szerokości sopli
float gwiazda(vec2 p, float r){ p = abs(p); float k = max(0.0, 1.0 - length(p) / r); return k * k * (0.35 + 1.6 * max(0.0, 1.0 - min(p.x, p.y) * 14.0 / r)); }
void main(){
  vec2 c = pos(); vec3 add = vec3(0.0); float a = 0.0;
  for (int g = 0; g < 2; g++) {
    float lx = c.x - uG[g].x; if (uG[g].y <= 0.0 || abs(lx) > uG[g].y * 1.2) continue;
    for (int i = 0; i < 5; i++) {
      vec3 s = uI[g * 5 + i]; if (s.y <= 0.0 || abs(lx) > s.z) continue;
      float y = c.y - uG[g].z - s.x; if (y < 0.0 || y > s.y) continue;
      vec4 t = texture(uSop, vec2(lx / (s.y * 900.0 / 282.0) + 0.5, y / s.y));
      float m = smoothstep(0.35, 0.95, t.a);
      float f = fract((lx + y * 0.55) / 340.0 - uT * 0.22) - 0.5;                    // pas światła wędrujący po lodzie
      add += m * exp(-f * f * 520.0) * vec3(0.20, 0.26, 0.30);
      add += m * max(0.0, ns(vec2(lx * 0.09, y * 0.035 - uT * 0.25)) - 0.60) * vec3(0.22, 0.36, 0.46);   // przelewające się załamania światła
      vec2 q = vec2(lx, y) / 38.0, id = floor(q); float r = h1(id + float(i) * 3.7);
      if (r > 0.62) { vec2 e = fract(q) - 0.5 - (vec2(h1(id + 1.3), h1(id + 2.9)) - 0.5) * 0.5;
        add += smoothstep(0.2, 0.9, t.a) * gwiazda(e, 0.42) * pow(max(0.0, sin(uT * (1.4 + r * 2.0) + r * 40.0)), 6.0) * vec3(1.0); }
    }
  }
  // drobny śnieg w trzech odległościach
  for (int i = 0; i < 3; i++) {
    float fi = float(i), z = 70.0 + fi * 55.0;
    vec2 q = vec2(c.x + uRope * (0.12 + 0.14 * fi) + sin(uT * 0.6 + c.y * 0.01 + fi) * 14.0, c.y - uT * (16.0 + 11.0 * fi)) / z;
    vec2 id = floor(q); float r = h1(id + fi * 17.0);
    if (r > 0.55) { vec2 e = fract(q) - 0.5 - (vec2(h1(id + 5.1), h1(id + 8.3)) - 0.5) * 0.7; float R = (0.018 + 0.016 * r);
      a += (1.0 - smoothstep(R * 0.35, R, length(e))) * (0.35 + 0.18 * fi); }
  }
  a = min(a, 0.8);
  // przyciemnione rogi
  vec2 v = (c / uR - 0.5) * vec2(1.0, 0.9); float win = smoothstep(0.42, 0.78, length(v)) * 0.20;
  o = vec4(vec3(a) + vec3(0.05, 0.09, 0.18) * win * (1.0 - a) + add, max(a, win));
}`;

  let warstwy = null, zepsute = false;
  const wlaczone = () => !zepsute && String(window.SQ_FX || 'auto') !== '0';

  function program(gl, fs) {
    const pr = gl.createProgram();
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]].forEach(([t, src]) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(s)); gl.attachShader(pr, s); });
    gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('shader: ' + gl.getProgramInfoLog(pr));
    return pr;
  }
  function warstwa(cls, fs, obrazki, alpha) {
    const cv = document.createElement('canvas'); cv.className = cls;
    const gl = cv.getContext('webgl2', { alpha, antialias: false, depth: false, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) throw new Error('brak WebGL2');
    const pr = program(gl, fs); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const w = { cv, gl, loc: {}, brak: obrazki.length };
    w.u = n => (n in w.loc ? w.loc[n] : (w.loc[n] = gl.getUniformLocation(pr, n)));
    obrazki.forEach(([n, src, pow], i) => {
      const im = new Image(); im.onload = () => {
        gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.uniform1i(w.u(n), i); w.brak--;
      }; im.src = src;
    });
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); zepsute = true; schowaj(); });
    return w;
  }
  function schowaj() { document.querySelectorAll('.lines-scene.gl').forEach(e => e.classList.remove('gl')); if (warstwy) warstwy.forEach(w => w.cv.remove()); }
  function rozmiar(w, W, H, s) {
    const cw = Math.max(2, Math.round(W * s)), ch = Math.max(2, Math.round(H * s));
    if (w.cv.width !== cw || w.cv.height !== ch) { w.cv.width = cw; w.cv.height = ch; w.gl.viewport(0, 0, cw, ch); }
    w.gl.uniform2f(w.u('uR'), W, H); w.gl.uniform1f(w.u('uK'), W / cw);
  }

  /* scena jazdy: zwraca obiekt z draw({ L, t, dt, rope, pan, gates }) wołanym w każdej klatce */
  function ride(scene) {
    if (!wlaczone()) return null;
    try {
      warstwy = warstwy || [
        warstwa('ln-gl', TLO, [['uBg', 'ui/kolejka/tlo-jazda.webp'], ['uLas', 'ui/kolejka/las.webp']], false),
        warstwa('ln-glfx', WIERZCH, [['uSop', 'ui/kolejka/sople-duze.webp']], true),
      ];
    } catch (e) { zepsute = true; console.warn('Squishy: shadery wyłączone —', e.message); return null; }
    const [tlo, wierzch] = warstwy;
    scene.querySelector('.ln-bg').after(tlo.cv); scene.appendChild(wierzch.cv);
    let jakosc = String(window.SQ_FX) === '1' ? 0.6 : 1, last = 0, wolno = 0, klatki = 0;
    const G1 = new Float32Array(6), I1 = new Float32Array(30);
    return { draw(f) {
      if (zepsute || !scene.isConnected) return;
      const now = performance.now(), d = now - last; last = now; klatki++;
      if (klatki > 40 && d < 400) {                                   // zbyt wolno przez dłuższą chwilę → mniejsza jakość, potem wyłączenie
        wolno = Math.max(0, wolno + (d > 30 ? 1 : -0.6));
        if (wolno > 90) { wolno = 0; if (jakosc > 0.55) jakosc *= 0.6; else { zepsute = true; schowaj(); return; } }
      }
      const L = f.L, s = Math.min(1, 1500 / L.W) * jakosc, t = f.t % 3600;
      if (!tlo.brak && f.pan !== null) {
        const g = tlo.gl; rozmiar(tlo, L.W, L.H, s);
        g.uniform1f(tlo.u('uT'), t); g.uniform1f(tlo.u('uRope'), f.rope); g.uniform1f(tlo.u('uPan'), f.pan);
        g.uniform1f(tlo.u('uFh'), L.las); g.uniform1f(tlo.u('uFs'), L.cs * 2.2);
        g.drawArrays(g.TRIANGLES, 0, 3); scene.classList.add('gl');
      }
      if (!wierzch.brak) {
        const g = wierzch.gl; rozmiar(wierzch, L.W, L.H, s);
        G1.fill(0); I1.fill(0);
        f.gates.slice(-2).forEach((b, i) => { G1.set([b.x, L.gw / 2, b.y], i * 3); b.ice.slice(0, 5).forEach((z, j) => I1.set(z, (i * 5 + j) * 3)); });
        g.uniform1f(wierzch.u('uT'), t); g.uniform1f(wierzch.u('uRope'), f.rope);
        g.uniform3fv(wierzch.u('uG'), G1); g.uniform3fv(wierzch.u('uI'), I1);
        g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3);
      }
    } };
  }
  return { ride };
})();
