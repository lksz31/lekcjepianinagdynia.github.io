/* Squishy Przygoda — logika gry: mapa przygody, gromadka, tryb „lot” i tryb „paski”. */
'use strict';

const $ = s => document.querySelector(s);
const rnd = a => a[Math.floor(Math.random() * a.length)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ══ Stan i zapis ══ */
const SAVE_KEY = 'squishyPrzygoda.v1';
const ST = { stars: {}, chars: ['C', 'D', 'E'], seen: {}, kibic: 'C',
             set: { sound: true, music: true, voice: true, voiceMode: 'zwierzaki', micSens: 'mid', teacher: false, fx: 'auto' } };
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (d && typeof d === 'object') {
      Object.assign(ST, d);
      ST.set = Object.assign({ sound: true, music: true, voice: true, voiceMode: 'zwierzaki', micSens: 'mid', teacher: false, fx: 'auto' }, d.set || {});
      if (d.set && d.set.voice === false && !d.set.voiceMode) ST.set.voiceMode = 'cisza';
      ST.chars = (ST.chars || []).filter(k => SQ_CHARS[k] || SQ_BONUS.some(b => b.key === k));   // usunięci przyjaciele znikają z zapisu
      if (!ST.chars.includes(ST.kibic)) ST.kibic = 'C';
    }
  } catch (e) { /* brak dostępu do pamięci — gra działa bez zapisu */ }
  applySettings();
}
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(ST)); } catch (e) {} }
function applySettings() {
  SqAudio.enabled = ST.set.sound;
  SqVoice.enabled = ST.set.voiceMode === 'lektor';
  SqBabble.enabled = ST.set.voiceMode === 'zwierzaki';
  SqMusic.enabled = SqChords.enabled = SqInst.enabled = ST.set.music !== false;
  SqMic.sens = ST.set.micSens;
  window.SQ_FX = ST.set.fx || 'auto';               // efekty graficzne mapy (gora.js czyta to przy starcie i po zmianie)
  if (window.sqFxApply) window.sqFxApply();
}

/* ══ Postacie ══ */
function ch(k) {
  if (SQ_CHARS[k]) return Object.assign({ key: k, note: k, img: 'zwierzatka/' + k + '.webp' + SQ_IMGV }, SQ_CHARS[k]);
  const b = SQ_BONUS.find(x => x.key === k);
  return b ? Object.assign({ img: 'zwierzatka/' + k + '.webp', color: '#ff5fa2' }, b) : null;
}
const hasChar = k => ST.chars.includes(k);
/* Pozy 3D (stoi / skacze / leci / ups) — na razie dla części zwierzątek; reszta ma jeden obrazek. */
const SQ_IMGV = '?v=20261221';   // zmień, gdy podmieniasz obrazki zwierzątek (żeby przeglądarki pobrały nowe)
const SQ_POSED = 'CDEFGAH';
function poseImg(k, pose) {
  return SQ_POSED.includes(k) && pose !== 'stoi' ? 'zwierzatka/' + k + '-' + pose + '.webp' + SQ_IMGV : (ch(k) || {}).img;
}
function setPose(img, k, pose, backMs) {
  if (!img || !SQ_POSED.includes(k)) return;
  clearTimeout(img._pt);
  img.src = poseImg(k, pose);
  if (backMs) { img._pt = setTimeout(() => { if (img.isConnected) img.src = poseImg(k, img.dataset.base || 'stoi'); }, backMs); }
}
SQ_POSED.split('').forEach(k => ['skacze', 'leci', 'ups'].forEach(p => { const im = new Image(); im.src = 'zwierzatka/' + k + '-' + p + '.webp' + SQ_IMGV; }));


/* Mowa zwierzątek: „zwierzęca” (sylabki na nucie zwierzątka) albo lektor przeglądarki. */
function voiceNote(c) { return (c && (c.voice || c.note)) || 'E'; }
/* Mówienie: zwraca plan wypowiedzi (czas każdego wyrazu) — także gdy dźwięk jest wyłączony,
   żeby napisy i tak pojawiały się słowo po słowie. */
function say(text, c, opts) {
  let p = null;
  if (ST.set.voiceMode === 'zwierzaki') p = SqBabble.speak(text, voiceNote(c), opts);
  else if (ST.set.voiceMode === 'lektor') SqVoice.speak(text, c ? c.pitch : 1.2);
  return p || SqBabble.plan(text, opts);
}
/* Napis „pisany ołówkiem”: wyrazy pojawiają się po kolei, równo z głosem;
   wypowiadany wyraz trzęsie się, a cały tekst lekko drży, dopóki postać mówi. */
function writeOut(el, plan, delay = 0) {
  if (!el || !plan) return 0;
  (el._wt || []).forEach(clearTimeout); el._wt = [];
  const words = []; let idx = -1, inWord = false;
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(pt => {
        if (!pt) return;
        if (/^\s+$/.test(pt)) { inWord = false; frag.appendChild(document.createTextNode(pt)); return; }
        if (!inWord) { idx++; inWord = true; }
        const sp = document.createElement('span'); sp.className = 'w'; sp.textContent = pt;
        (words[idx] = words[idx] || []).push(sp); frag.appendChild(sp);
      });
      n.replaceWith(frag);
    } else if (n.nodeName === 'BR') inWord = false;
    else if (n.nodeType === 1 && !(n.classList && n.classList.contains('bub-btn'))) walk(n);
  });
  walk(el);
  const pw = plan.words, lastE = pw.length ? pw[pw.length - 1].e : 0;
  const T = (fn, ms) => el._wt.push(setTimeout(fn, delay + ms));
  el.classList.add('writing');
  T(() => el.classList.add('talking'), 0);
  words.forEach((spans, i) => {
    const w = pw[i] || { s: lastE + (i - pw.length) * 0.15, e: lastE + (i - pw.length + 1) * 0.15 };
    T(() => spans.forEach(sp => sp.classList.add('on', 'now')), w.s * 1000);
    T(() => spans.forEach(sp => sp.classList.remove('now')), Math.max(w.e, w.s + 0.14) * 1000);
  });
  const end = Math.max(plan.ms, (words.length > pw.length ? lastE + (words.length - pw.length) * 0.15 : 0) * 1000) + 120;
  T(() => el.classList.remove('talking'), end);
  return delay + end;
}
/* powiedz i napisz naraz */
function sayWrite(el, text, c, opts) { return writeOut(el, say(text, c, opts)); }
function stopTalk() { SqVoice.stop(); SqBabble.stop(); }

/* ══ Muzyka: spokojne tło (mapa, lot) i akordy czekające na dźwięk (paski) ══ */
const CHORDS = { C: ['C', 'E', 'G'], Dm: ['D', 'F', 'A'], Em: ['E', 'G', 'H'], F: ['F', 'A', 'C'], G: ['G', 'H', 'D'], Am: ['A', 'C', 'E'] };
const CHORD_PREF = { C: ['C', 'F', 'Am'], D: ['G', 'Dm'], E: ['C', 'Em', 'Am'], F: ['F', 'Dm'], G: ['C', 'G', 'Em'], A: ['F', 'Am', 'Dm'], H: ['G', 'Em'] };
function chordFor(notes, prev) {
  const fits = k => notes.every(n => CHORDS[k].includes(n));
  if (prev && fits(prev)) return prev;
  for (const k of (CHORD_PREF[notes[0]] || ['C'])) if (fits(k)) return k;
  for (const k of Object.keys(CHORDS)) if (fits(k)) return k;
  return (CHORD_PREF[notes[0]] || ['C'])[0];
}
function updateMusic() {
  const silent = document.hidden || SqAudio.quiet || !SqAudio.enabled || ST.set.music === false;
  const ride = G && (G.kind === 'chairs' || G.kind === 'lines');
  if (silent || (G && (G.useMic || G.done || G.kind !== 'fly'))) SqMusic.stop();
  else SqMusic.play();
  if (typeof SqMusic9 !== 'undefined') { if (!silent && ride && !G.useMic && !G.done) SqMusic9.play(); else SqMusic9.stop(); }   // kolejka: miękki syntezator 9D
  if (G && G.kind === 'strip' && !G.done && !G.useMic && !silent && !G.chordOn) { G.chordOn = true; stripChord(); } else if (!G || G.useMic || silent) SqChords.stop();
}
function stripChord() {
  if (G.wantMic && !G.micTried) return;
  const tok = flatTokens(G.li)[G.ti]; if (!tok) return;
  const pl = G.plan && G.plan[G.li] && G.plan[G.li][G.ti];
  if (pl) { G.chord = pl.label; SqChords.set(pl); return; }
  G.chord = chordFor(tok.notes, G.chord);
  SqChords.set(CHORDS[G.chord]);
}
/* ══ Zadanka (płaska lista przystanków) ══ */
/* Minigry (s.game) to dodatkowe przystanki: mają własne id i nie blokują dalszej drogi (wyjątek: rozgniewana chmurka),
   więc numeracja i postęp zwykłych zadanek się nie zmieniają. */
const STATIONS = [];
SQ_CHAPTERS.forEach((c, ci) => { let si = 0; c.stations.forEach(s => {
  const id = s.game ? (ci + 1) + '-' + s.game + (s.lvl || '') : (ci + 1) + '-' + (++si);
  STATIONS.push(Object.assign({ ch: ci, si: si, id, idx: STATIONS.length }, s));
}); });
/* ══ Mapa przygody: zadanka jako kółka na kamieniach ścieżki ══ */
function mapPoints(n0, n1, n2) {
  const P = SQ_MAP.path.map(([x, y]) => [x / 100 * SQ_MAP.w, y / 100 * SQ_MAP.h]);
  const d = [0]; for (let i = 1; i < P.length; i++) d.push(d[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const L = d[d.length - 1];
  const at = s => { let i = 1; while (i < d.length - 1 && d[i] < s) i++; const t = (s - d[i - 1]) / (d[i] - d[i - 1] || 1);
    return [(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t) / SQ_MAP.w * 100, (P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t) / SQ_MAP.h * 100]; };
  const cross = yPct => { const Y = yPct / 100 * SQ_MAP.h; for (let i = 1; i < P.length; i++) if (P[i][1] <= Y) { const t = (P[i - 1][1] - Y) / (P[i - 1][1] - P[i][1]); return d[i - 1] + (d[i] - d[i - 1]) * t; } return L; };
  const bounds = [0, cross(SQ_MAP.areas[0]), cross(SQ_MAP.areas[1]), L];
  return [n0, n1, n2].map((n, c) => { const a = bounds[c], b = bounds[c + 1], st = (b - a) / n; return Array.from({ length: n }, (_, k) => at(a + st * (k + 0.5))); });
}
function renderMap(kc, cur) {
  const box = $('#advMap'); if (!box) return;
  // Śpiąca Góra (pseudo-3D, js/gora.js); dopóki się nie wczyta albo gdy brak WebGL — płaska mapa
  if (window.SqGora) {
    window.SqGora.show(box, {
      cur: cur < 0 ? STATIONS.length - 1 : cur, kibicImg: kc.img,   // wszystko ukończone: kibic zostaje przy basenie
      // żyzność góry: ile zadanek każdego rozdziału już przegrano (ostatnia wartość = cała przygoda)
      life: (() => { const f = SQ_CHAPTERS.map((_, ci) => { const c = STATIONS.filter(s => s.ch === ci && !s.game); return c.filter(s => (ST.stars[s.id] || 0) > 0).length / c.length; });
        return f.concat([f.every(v => v >= 1) ? 1 : 0]); })(),
      finaleSeen: !!ST.seen.finale, cloudOpen: stormCleared(),
      // ptaszek-podpowiadacz ćwierka pierwszą nutę bieżącego zadanka
      hint: (() => { try { const st = STATIONS[cur]; return st && st.ex ? parseEx(SQ_EX[st.ex - 1]).flat(2)[0].notes[0] : (st && st.notes ? st.notes[0] : 'C'); } catch (e) { return 'C'; } })(),
      stations: STATIONS.map(s => {
        const un = stUnlocked(s.idx), stars = ST.stars[s.id] || 0;
        return { idx: s.idx, ch: s.ch, boss: !!s.boss, stars: un ? stars : 0, state: !un ? 'lock' : s.idx === cur ? 'cur' : stars ? 'done' : 'open',
          label: s.game ? SQ_GAMES[s.game].icon : s.fly ? SQ_FLY_LEVELS[s.fly].icon : String(s.ex),
          icon: s.game ? s.game : s.fly ? 'lot' + s.fly : null };   // własna ikonka ui/ikony/<icon>.webp (jeśli jest)
      }),
      extra: [],                                     // ping-pong, skakanka i guma są teraz zwykłymi poziomami na ścieżce; trening jest pod mapą
      onExtra: g => { SqAudio.pop(); openStation(practiceStation(g)); },
      onPick: (i, x, y) => {
        const a = document.createElement('div'); a.style.cssText = 'position:fixed;left:' + x + 'px;top:' + (y - 20) + 'px;width:1px;height:1px';
        document.body.appendChild(a); setTimeout(() => a.remove(), 50);
        if (!stUnlocked(i)) { SqAudio.oops(); bubble(a, lockText(i), 1800, { tag: 'node' }); return; }
        bubble(a, esc(stTitle(STATIONS[i])), 900, { tag: 'node' });
        SqAudio.pop(); openStation(i);
      },
    });
    return;
  }
  window.SqMapPending = () => { window.SqMapPending = null; renderMap(kc, cur); };
  // góra jeszcze się wczytuje: pasek zamiast starej, płaskiej mapy (płaska tylko, gdy przeglądarka nie ma WebGL)
  if (!window.SqGoraNoGL && !renderMap.gaveUp) {
    if (!box.querySelector('.gora-load')) box.innerHTML = '<div class="gora-wrap"><div class="gora-load wait"><div class="gl-t">Wczytywanie góry…</div><div class="gl-bar"><i></i></div></div></div>';
    clearTimeout(renderMap.t); renderMap.t = setTimeout(() => { if (!window.SqGora) { renderMap.gaveUp = true; renderMap(kc, cur); } }, 15000);
    return;
  }
  const byCh = SQ_CHAPTERS.map((_, ci) => STATIONS.filter(s => s.ch === ci));
  const pts = mapPoints(byCh[0].length, byCh[1].length, byCh[2].length);
  let h = '<div class="amap" style="background-image:url(' + SQ_MAP.img + ')">';
  SQ_CHAPTERS.forEach((c, ci) => {
    const first = byCh[ci][0], open = stUnlocked(first.idx);
    h += '<div class="msign' + (open ? '' : ' locked') + '" style="left:' + SQ_MAP.signs[ci][0] + '%;top:' + SQ_MAP.signs[ci][1] + '%">' + c.icon + ' <b>Rozdział ' + (ci + 1) + '</b><small>' + esc(c.name) + '</small></div>';
    byCh[ci].forEach((s, k) => {
      const [x, y] = pts[ci][k], un = stUnlocked(s.idx), stars = ST.stars[s.id] || 0;
      const icon = s.game ? SQ_GAMES[s.game].icon : s.fly ? SQ_FLY_LEVELS[s.fly].icon : '<b>' + s.ex + '</b>';
      h += '<button class="mnode' + (s.fly ? ' fly' : '') + (s.game ? ' game' : '') + (un ? '' : ' locked') + (stars ? ' done' : '') + (s.idx === cur ? ' current' : '') + '" data-i="' + s.idx + '" style="left:' + x + '%;top:' + y + '%" title="' + esc(stTitle(s)) + '">' +
        (s.idx === cur ? '<img class="here" src="' + kc.img + '" alt="">' : '') +
        '<span class="mc">' + (un ? icon : '<img class="lk" src="ui/klodka.webp" alt="🔒">') + '</span>' +
        (un ? '<span class="ms">' + [1, 2, 3].map(n => '<i class="' + (n <= stars ? 'on' : '') + '">★</i>').join('') + '</span>' : '') + '</button>';
    });
  });
  box.innerHTML = h + '</div>';
  box.querySelectorAll('.mnode').forEach(n => n.onclick = () => {
    const i = +n.dataset.i;
    if (!stUnlocked(i)) { SqAudio.oops(); bubble(n, lockText(i), 1800, { tag: 'node' }); return; }
    SqAudio.pop(); openStation(i);
  });
}
$('#mapToggle') && ($('#mapToggle').onclick = () => { const l = $('#chapters'); l.classList.toggle('hidden'); $('#mapToggle').textContent = l.classList.contains('hidden') ? '📋 Pokaż listę zadanek' : '📋 Ukryj listę zadanek'; });

/* Trening (poza mapą): ping-pong, skakanka i guma balonowa z odkrytymi już zwierzątkami-nutami. */
function practiceStation(game) {
  const notes = SQ_ORDER.split('').filter(hasChar).join('') || 'CDE';
  const ch = notes.length >= 7 ? 2 : notes.length >= 5 ? 1 : 0;
  return { practice: true, game, notes, ch, id: 'trening-' + game + '-' + notes.length, idx: -1 };
}
function stTitle(s) { if (s.practice) return SQ_GAMES[s.game].title + ' — trening'; return s.game ? SQ_GAMES[s.game].title + (s.game === 'paletka' ? ': ' + SQ_EX[s.ex - 1].title : s.lvl && SQ_GAMES[s.game].names ? ' ' + s.lvl + ': ' + SQ_GAMES[s.game].names[s.lvl] : '') : s.fly ? SQ_FLY_LEVELS[s.fly].title : SQ_EX[s.ex - 1].title; }
function prevCore(i) { for (let k = i - 1; k >= 0; k--) if (!STATIONS[k].game) return STATIONS[k]; return null; }
function stUnlocked(i) {
  const p = prevCore(i); if (ST.set.teacher || !p || (ST.stars[STATIONS[i].id] || 0) > 0) return true;
  return (ST.stars[p.id] || 0) > 0 && (i <= STORM || stormCleared());   // za chmurkę można przejść dopiero, gdy się rozweseli
}
const lockText = i => i > STORM && stUnlocked(STORM) && !stormCleared() ? 'Chmurka nie daje przejść! Najpierw ją rozwesel.' : 'Najpierw ukończ poprzednie zadanko!';
/* Rozgniewana chmurka stoi na drodze za zadankiem 6 i nie przepuszcza dalej, dopóki się jej nie rozweseli (choć 1 gwiazdka).
   Kto ukończył coś dalej, zanim pojawiło się to zadanie, ma drogę wolną. */
const STORM = STATIONS.findIndex(s => s.game === 'burza');
function stormCleared() { return STORM < 0 || (ST.stars[STATIONS[STORM].id] || 0) > 0 || STATIONS.some((s, i) => i > STORM && !s.game && (ST.stars[s.id] || 0) > 0); }
/* bieżące zadanko: pierwsze nieukończone; przed chmurką zatrzymujemy się na rozmowę z nią */
function currentStation() {
  const core = STATIONS.findIndex((s, i) => !s.game && stUnlocked(i) && !(ST.stars[s.id] > 0));
  if (!stormCleared() && stUnlocked(STORM) && (core < 0 || core > STORM)) return STORM;
  const end = STATIONS.length - 1;                 // po finale kibic idzie do basenu na czubku góry
  if (core < 0) return STATIONS[end].game && stUnlocked(end) && !(ST.stars[STATIONS[end].id] > 0) ? end : core;
  let at = core;                                   // gry na ścieżce (balony, skakanka, ping-pong…) to zwykłe poziomy: kibic staje też przy nich, choć można je ominąć
  for (let k = core - 1; k >= 0 && STATIONS[k].game; k--) if (!(ST.stars[STATIONS[k].id] > 0)) at = k;
  return at;
}
function totalStars() { return Object.values(ST.stars).reduce((a, b) => a + b, 0); }
function chapterDone(ci) { const core = STATIONS.filter(s => s.ch === ci && !s.game); return (ST.stars[core[core.length - 1].id] || 0) > 0; }

/* ══ Dymki ══ */
const bubLayer = $('#bubbles');
function bubble(target, html, ms = 2200, opts = {}) {
  const r = target.getBoundingClientRect();
  if (opts.replace !== false) bubLayer.querySelectorAll('.bub[data-for="' + (opts.tag || '') + '"]').forEach(b => b.remove());
  const b = document.createElement('div');
  b.className = 'bub'; b.dataset.for = opts.tag || '';
  b.innerHTML = html;
  bubLayer.appendChild(b);
  const cx = r.left + r.width / 2, top = Math.max(r.top - 4, b.offsetHeight + 6);
  const half = b.offsetWidth / 2;
  const x = Math.min(window.innerWidth - half - 8, Math.max(half + 8, cx));
  b.style.left = x + 'px'; b.style.top = top + 'px';
  b.style.setProperty('--tail', Math.max(14, Math.min(b.offsetWidth - 14, cx - x + half)) + 'px');
  if (ms) setTimeout(() => { b.classList.add('out'); setTimeout(() => b.remove(), 320); }, ms);
  return b;
}
function clearBubbles() { bubLayer.innerHTML = ''; }

/* ══ Nakładka (okna dialogowe) ══ */
const ov = $('#overlay');
let ovOpen = false;
function openOv(html) { ov.innerHTML = '<div class="card">' + html + '</div>'; ov.classList.remove('hidden'); ovOpen = true; return ov.firstChild; }
function closeOv() { ov.classList.add('hidden'); ov.innerHTML = ''; ovOpen = false; }

/* Rozmowa: sekwencja [postać, tekst]; klik/„Dalej” przechodzi dalej. */
function dialog(seq, done, opts = {}) {
  let i = 0;
  const show = () => {
    const [k, text, scene] = seq[i], c = ch(k), last = i === seq.length - 1;
    const card = openOv(
      '<div class="dlg">' + (opts.tag ? '<div class="tag">' + esc(opts.tag) + '</div>' : '') +
      (scene ? '<div class="dlg-scene"><img src="' + scene + '" alt="" onerror="const d=this.closest(\'.dlg\');this.parentNode.remove();if(d)d.querySelector(\'.portrait\').classList.remove(\'small\')"></div>' : '') +
      '<div class="portrait talk' + (scene ? ' small' : '') + (opts.reveal && i === 0 ? ' reveal' : '') + '"><img src="' + c.img + '" alt=""></div>' +
      '<div class="who">' + esc(c.name) + (c.note ? ' <small>· klawisz ' + c.note + '</small>' : ' <small>· ' + esc(c.kind) + '</small>') + '</div>' +
      '<div class="say">' + text + '</div>' +
      '<div class="btns"><button class="big-btn' + (last ? '' : ' blue') + '" id="dlgNext">' + (last ? (opts.lastLabel || 'Super! ▶') : 'Dalej ▶') + '</button></div></div>');
    if (opts.confetti && i === 0) confetti(card);
    sayWrite(card.querySelector('.say'), text, c);
    $('#dlgNext').onclick = () => { SqAudio.pop(); i++; if (i < seq.length) show(); else { stopTalk(); closeOv(); if (done) done(); } };
  };
  show();
}
function confetti(card) {
  const box = document.createElement('div'); box.className = 'unlock-burst';
  const cols = ['#ff5fa2', '#f5b301', '#4caf50', '#3b82f6', '#c084fc'];
  for (let i = 0; i < 40; i++) {
    const p = document.createElement('i');
    p.style.left = '50%'; p.style.top = '30%'; p.style.background = rnd(cols);
    p.style.setProperty('--dx', (Math.random() * 520 - 260) + 'px');
    p.style.setProperty('--dy', (Math.random() * 420 - 120) + 'px');
    p.style.animationDelay = (Math.random() * 0.2) + 's';
    box.appendChild(p);
  }
  const kf = document.createElement('img'); kf.className = 'kf'; kf.src = 'ui/konfetti.webp'; kf.alt = ''; box.appendChild(kf);
  card.appendChild(box);
  SqAudio.sparkle();
}

/* ══ EKRAN GŁÓWNY ══ */
let ambientTimer = null;
function renderHome() {
  $('#starTotal').textContent = totalStars();
  // gromadka
  const box = $('#critters'); box.innerHTML = '';
  const keys = SQ_ORDER.split('').concat(SQ_BONUS.filter(b => hasChar(b.key)).map(b => b.key));
  keys.forEach(k => {
    const c = ch(k), locked = !hasChar(k);
    const el = document.createElement('button');
    el.className = 'critter' + (locked ? ' locked' : '');
    el.dataset.k = k;
    el.innerHTML = '<div class="cr-body" style="animation-delay:' + (-Math.random() * 2.6).toFixed(2) + 's"><img src="' + c.img + '" alt="' + esc(c.name) + '"></div>' +
      (locked ? '<span class="cr-q">?</span>' : (c.note ? '<span class="cr-note" style="background:' + c.color + '">' + c.note + '</span>' : '')) +
      '<span class="cr-name">' + (locked ? '???' : esc(c.name)) + '</span>';
    el.onclick = () => critterClick(el, k);
    box.appendChild(el);
  });
  critterIdle();
  // kibic
  const kc = ch(ST.kibic) || ch('C');
  $('#kibicRow').innerHTML = 'Twój kibic: <img src="' + kc.img + '" alt=""><b>' + esc(kc.name) + '</b> <button class="chip-btn" id="pickKibic">Zmień kibica</button>';
  $('#pickKibic').onclick = pickKibic;
  // trening: zawsze dostępne minigry z odkrytymi nutami
  const known = SQ_ORDER.split('').filter(hasChar);
  $('#practice').innerHTML = '<h3>🎮 Trening — zawsze dostępny</h3><div class="sub">Ćwicz z odkrytymi zwierzątkami: ' + known.join(' ') + '</div><div class="practice-list">' +
    ['pong', 'skakanka', 'guma'].map(g => { const ps = practiceStation(g), rec = ST.records && ST.records[ps.id];
      return '<button class="practice-item" data-g="' + g + '"><span class="pi-icon">' + btnIcon(g, SQ_GAMES[g].icon) + '</span><b>' + SQ_GAMES[g].title + '</b>' +
        '<small>' + (rec ? 'rekord: ' + rec : 'zagraj!') + '</small></button>'; }).join('') + '</div>';
  $('#practice').querySelectorAll('.practice-item').forEach(b => b.onclick = () => { SqAudio.pop(); openStation(practiceStation(b.dataset.g)); });
  // rozdziały
  const chap = $('#chapters'); chap.innerHTML = '';
  const cur = currentStation();
  SQ_CHAPTERS.forEach((c, ci) => {
    const first = STATIONS.find(s => s.ch === ci);
    const open = stUnlocked(first.idx);
    const chs = STATIONS.filter(s => s.ch === ci);
    const got = chs.reduce((a, s) => a + (ST.stars[s.id] || 0), 0);
    const doneN = chs.filter(s => ST.stars[s.id] > 0).length;
    const div = document.createElement('div');
    div.className = 'chapter' + (open ? '' : ' locked');
    div.style.background = open ? c.bg : '';
    let h = '<div class="chapter-head"><span class="chapter-icon">' + c.icon + '</span><div><h2>Rozdział ' + (ci + 1) + ': ' + esc(c.name) + '</h2>' +
      '<div class="sub">' + c.notes.length + ' zwierzątek: ' + c.notes.split('').join(' ') + ' · ukończone ' + doneN + '/' + c.stations.length + ' · ⭐ ' + got + '/' + (c.stations.length * 3) + '</div></div>' +
      '<div class="chapter-chars">' + c.notes.split('').map(n => '<img src="zwierzatka/' + n + '.webp" alt="' + n + '" style="' + (hasChar(n) ? '' : 'filter:brightness(0) opacity(0.3)') + '">').join('') + '</div></div>';
    if (!open) h += '<div class="lockmsg">🔒 Ukończ poprzedni rozdział, żeby tu wejść i znaleźć nowych przyjaciół.</div>';
    h += '<div class="nodes">';
    STATIONS.filter(s => s.ch === ci).forEach(s => {
      const un = stUnlocked(s.idx), stars = ST.stars[s.id] || 0;
      const icon = s.game ? SQ_GAMES[s.game].icon : s.fly ? SQ_FLY_LEVELS[s.fly].icon : '<img class="nt" src="ui/nutka.webp" alt="🎵"><small>' + s.ex + '</small>';
      h += '<button class="node' + (s.fly ? ' fly' : '') + (s.game ? ' game' : '') + (un ? '' : ' locked') + (s.idx === cur ? ' current' : '') + '" data-i="' + s.idx + '">' +
        (s.idx === cur ? '<img class="here" src="' + kc.img + '" alt="">' : '') +
        '<span class="circle">' + (un ? icon : '<img class="lk" src="ui/klodka.webp" alt="🔒">') + '</span>' +
        '<span class="stars">' + [1, 2, 3].map(n => '<span class="' + (n <= stars ? '' : 'off') + '">★</span>').join('') + '</span>' +
        '<span class="lbl">' + esc(stTitle(s)) + '</span></button>';
    });
    h += '</div>';
    div.innerHTML = h;
    chap.appendChild(div);
  });
  renderMap(kc, cur);
  chap.querySelectorAll('.node').forEach(n => n.onclick = () => {
    const i = +n.dataset.i;
    if (!stUnlocked(i)) { SqAudio.oops(); bubble(n, lockText(i), 1800, { tag: 'node' }); return; }
    SqAudio.pop(); openStation(i);
  });
  // przyjaciele bonusowi
  const tot = totalStars();
  $('#bonus').innerHTML = '<h3><img class="ico" src="ui/prezent.webp" alt="🎁"> Przyjaciele za gwiazdki</h3><div class="bonus-list">' + SQ_BONUS.map(b => {
    const un = hasChar(b.key);
    return '<button class="bonus-item' + (un ? '' : ' locked') + '" data-k="' + b.key + '"><img src="zwierzatka/' + b.key + '.webp" alt="">' +
      (un ? esc(b.name) : '⭐ ' + Math.min(tot, b.stars) + '/' + b.stars) + '</button>';
  }).join('') + '</div>';
  $('#bonus').querySelectorAll('.bonus-item').forEach(el => el.onclick = () => {
    const b = SQ_BONUS.find(x => x.key === el.dataset.k);
    if (hasChar(b.key)) critterTalk(el, b.key);
    else bubble(el, 'Zbierz ' + b.stars + ' ⭐, a ktoś nowy dołączy do gromadki!', 2200, { tag: 'bonus' });
  });
  startAmbient();
}
function critterTalk(el, k) {
  const c = ch(k);
  const line = rnd(c.lines);
  const ms = Math.max(3600, SqBabble.plan(line).ms + 2200);
  const b = bubble(el, esc(line) + (ST.kibic !== k ? '<button class="bub-btn">⭐ Wybierz mnie na kibica</button>' : ''), ms, { tag: 'crit', replace: true });
  const btn = b.querySelector('.bub-btn');
  if (btn) btn.onclick = () => { ST.kibic = k; save(); SqAudio.sparkle(); renderHome(); };
  sayWrite(b, line, c);
  if (c.note) SqAudio.note(c.note, 0.8);
}
/* zwierzątka w gromadce żyją same: co chwilę któreś podskoczy, rozejrzy się, pokiwa, przejdzie kawałek albo mrugnie
   (mruganie, gdy jest obrazek zwierzatka/X-mrug.webp) */
let idleTimer = 0;
const blinkOk = {};
let blinkTimer = 0;
function critterBlink() {                                      // każde zwierzątko mruga samo, co kilka sekund (czasem podwójnie)
  clearInterval(blinkTimer);
  blinkTimer = setInterval(() => {
    const box = $('#critters'); if (!box || $('#home').classList.contains('hidden') || document.hidden) return;
    box.querySelectorAll('.critter:not(.locked)').forEach(el => {
      const k = el.dataset.k; if (!SQ_POSED.includes(k) || blinkOk[k] === false) return;
      el._nb = el._nb || performance.now() + 800 + Math.random() * 3500;
      if (performance.now() < el._nb) return;
      el._nb = performance.now() + 2500 + Math.random() * 3500;
      const img = el.querySelector('.cr-body img'); if (!img || el.classList.contains('hop')) return;
      const src = 'zwierzatka/' + k + '-mrug.webp' + SQ_IMGV, twice = Math.random() < 0.25;
      const go = () => { const old = img.src; img.src = src; setTimeout(() => { if (!img.isConnected) return; img.src = old;
        if (twice) setTimeout(() => { if (!img.isConnected) return; img.src = src; setTimeout(() => { if (img.isConnected) img.src = old; }, 140); }, 160); }, 150); };
      if (blinkOk[k]) go(); else { const t = new Image(); t.onload = () => { blinkOk[k] = true; go(); }; t.onerror = () => { blinkOk[k] = false; }; t.src = src; }
    });
  }, 250);
}
function critterIdle() {
  critterBlink();
  clearInterval(idleTimer);
  idleTimer = setInterval(() => {
    const box = $('#critters'); if (!box || $('#home').classList.contains('hidden') || document.hidden) return;
    const all = [...box.querySelectorAll('.critter:not(.locked)')]; if (!all.length) return;
    const el = all[Math.floor(Math.random() * all.length)], k = el.dataset.k, r = Math.random();
    if (el.classList.contains('hop') || el.classList.contains('idle')) return;
    const img = el.querySelector('.cr-body img');
    if (false) {                                                    // mruganie ma własny zegar (critterBlink)
      const src = 'zwierzatka/' + k + '-mrug.webp' + SQ_IMGV;
      if (blinkOk[k] === false) return;
      const go = () => { const old = img.src; img.src = src; setTimeout(() => { if (img.isConnected) img.src = old; }, 160); };
      if (blinkOk[k]) go(); else { const t = new Image(); t.onload = () => { blinkOk[k] = true; go(); }; t.onerror = () => { blinkOk[k] = false; }; t.src = src; }
      return;
    }
    const kind = r < 0.5 ? 'idle-look' : r < 0.68 ? 'idle-wiggle' : r < 0.84 ? 'idle-walk' : 'hop';
    if (kind === 'idle-look') { el.classList.toggle('flip'); setTimeout(() => el.isConnected && el.classList.toggle('flip'), 1400 + Math.random() * 1200); return; }
    if (kind === 'idle-walk') { const d = (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 14); el.style.setProperty('--wx', d + 'px'); }
    el.classList.add(kind === 'hop' ? 'hop' : 'idle', kind);
    setTimeout(() => el.classList.remove('hop', 'idle', kind), kind === 'idle-walk' ? 2600 : 900);
  }, 1300);
}
function critterClick(el, k) {
  if (!hasChar(k)) {
    const ci = SQ_CHAPTERS.findIndex(c => c.notes.includes(k));
    bubble(el, 'Ktoś tu się ukrywa… Znajdziesz go w rozdziale ' + (ci + 1) + '!', 2200, { tag: 'crit' });
    return;
  }
  el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop');
  setTimeout(() => el.classList.remove('hop'), 650);
  setPose(el.querySelector('.cr-body img'), k, 'skacze', 900);
  critterTalk(el, k);
}
function startAmbient() {
  clearInterval(ambientTimer);
  let n = 0;
  ambientTimer = setInterval(() => {
    if ($('#home').classList.contains('hidden') || ovOpen || document.hidden) return;
    const els = [...document.querySelectorAll('.critter:not(.locked)')];
    if (!els.length) return;
    const el = rnd(els);
    n++;
    if (Math.random() < 0.5) { el.classList.toggle('flip'); }
    else { el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); setTimeout(() => el.classList.remove('hop'), 650); }
    if (n % 4 === 0 && !bubLayer.querySelector('.bub')) {
      const c = ch(el.dataset.k);
      bubble(el, esc(rnd(['Pograsz ze mną?', 'Hej! Tu jestem!', 'Lalala…', 'Ale ładna pogoda!', 'Kliknij mnie!', c.note ? 'Mieszkam na ' + c.note + '!' : 'Kibicuję ci!'])), 1800, { tag: 'amb' });
    }
  }, 1700);
}
function pickKibic() {
  const keys = ST.chars;
  const card = openOv('<div class="dlg"><h2>Wybierz kibica</h2><div class="say" style="font-size:0.95rem">Kibic siedzi w rogu ekranu podczas zadanek i dopinguje cię!</div>' +
    '<div class="picker">' + keys.map(k => { const c = ch(k); return '<button data-k="' + k + '" class="' + (k === ST.kibic ? 'sel' : '') + '"><img src="' + c.img + '" alt="">' + esc(c.name) + '</button>'; }).join('') + '</div>' +
    '<div class="btns"><button class="big-btn gray" id="pkClose">Zamknij</button></div></div>');
  card.querySelectorAll('.picker button').forEach(b => b.onclick = () => {
    ST.kibic = b.dataset.k; save(); SqAudio.pop();
    const c = ch(ST.kibic); say(rnd(['Hura! Będę ci kibicować!', 'Super! Lecimy razem!']), c);
    closeOv(); renderHome();
  });
  $('#pkClose').onclick = closeOv;
}

/* ══ Ustawienia ══ */
function openSettings() {
  const sw = (id, on) => '<button class="switch' + (on ? ' on' : '') + '" id="' + id + '" aria-pressed="' + on + '"></button>';
  openOv('<div class="dlg" style="text-align:left;align-items:stretch"><h2 style="text-align:center">⚙️ Ustawienia</h2>' +
    '<div class="set-row"><div>🔊 Dźwięki gry</div>' + sw('sSound', ST.set.sound) + '</div>' +
    '<div class="set-row"><div>🎵 Muzyczka i akordy<small>Spokojna muzyka na mapie, a w paskach akordy czekające na dźwięk.</small></div>' + sw('sMusic', ST.set.music !== false) + '</div>' +
    '<div class="set-row"><div>🗣️ Głos zwierzątek<small>„Zwierzęcy” — gadają sylabkami, każde na swojej nucie (Czesio na C … Hania na H).</small></div><select id="sVoiceMode"><option value="zwierzaki">zwierzęcy</option><option value="lektor"' + (SqVoice.available() ? '' : ' disabled') + '>lektor czyta słowa</option><option value="cisza">bez głosu</option></select></div>' +
    '<div class="set-row"><div>🎤 Czułość mikrofonu<small>Wyższa — słyszy cichsze pianino, ale też więcej hałasu.</small></div><select id="sMic"><option value="low">niska</option><option value="mid">średnia</option><option value="high">wysoka</option></select></div>' +
    '<div class="set-row"><div>✨ Efekty graficzne mapy<small>Światło, cienie chmur, mgła, poświata. Na słabszym telefonie wybierz „lekkie” albo „wyłączone”.</small></div><select id="sFx"><option value="auto">automatycznie</option><option value="2">pełne</option><option value="1">lekkie</option><option value="0">wyłączone</option></select></div>' +
    '<div class="set-row"><div>👩‍🏫 Tryb nauczyciela<small>Wszystkie zadanka otwarte od razu (gwiazdki i postacie nadal zdobywa się normalnie).</small></div>' + sw('sTeach', ST.set.teacher) + '</div>' +
    '<div class="set-row"><div>🔑 Kod<small>Kod dostępu do wersji testowej.</small></div><span class="code-in"><input id="sCode" type="password" autocomplete="off" autocapitalize="off" placeholder="kod"><button class="chip-btn" id="sCodeOk">OK</button></span></div>' +
    '<div class="set-row" style="border:none"><div>🔄 Resetuj postęp w grze<small>Zeruje gwiazdki, rekordy, fabułę góry i odblokowane postacie. Ustawienia zostają.</small></div><button class="chip-btn" id="sResetMap">Resetuj</button></div>' +
    '<div class="btns"><button class="big-btn blue" id="sClose">Gotowe</button></div></div>');
  $('#sMic').value = ST.set.micSens;
  const tog = (id, key) => $(id).onclick = e => { ST.set[key] = !(ST.set[key] !== false); e.currentTarget.classList.toggle('on', ST.set[key]); applySettings(); save(); updateMusic(); };
  tog('#sSound', 'sound'); tog('#sMusic', 'music'); tog('#sTeach', 'teacher');
  $('#sVoiceMode').value = ST.set.voiceMode;
  $('#sVoiceMode').onchange = e => { ST.set.voiceMode = e.target.value; applySettings(); save(); const c = ch(ST.kibic) || ch('C'); say('Cześć! Tak teraz mówię!', c); };
  $('#sMic').onchange = e => { ST.set.micSens = e.target.value; applySettings(); save(); };
  $('#sFx').value = ST.set.fx || 'auto';
  $('#sFx').onchange = e => { ST.set.fx = e.target.value; applySettings(); save(); };
  $('#sResetMap').onclick = () => {
    if (!confirm('Zresetować cały postęp w grze? Gwiazdki, rekordy, fabuła i odblokowane postacie znikną.')) return;
    Object.assign(ST, { stars: {}, chars: ['C', 'D', 'E'], seen: { intro: true }, kibic: 'C', records: {} }); save();
    closeOv(); renderHome();
  };
  $('#sClose').onclick = () => { closeOv(); if (!$('#home').classList.contains('hidden')) renderHome(); };
  // kod otwiera ukrytą wersję testową; w źródle jest tylko skrót (hash) kodu, a nazwa strony wynika z samego kodu
  const tryCode = async () => {
    const raw = $('#sCode').value.trim().toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (!raw) return;
    try {
      const hx = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
      if ((await hx('squishy-check:' + raw)).slice(0, 24) === 'b0527c5581ab22869d013219') { location.href = 'lab-' + (await hx('squishy-page:' + raw)).slice(0, 16) + '.html'; return; }
    } catch (e) {}
    SqAudio.oops(); $('#sCode').value = ''; $('#sCode').placeholder = 'zły kod';
  };
  $('#sCodeOk').onclick = tryCode;
  $('#sCode').onkeydown = e => { if (e.key === 'Enter') tryCode(); };
}

/* ══ Wstęp do zadanka ══ */
function hostOf(s) {
  if (s.practice) return s.notes.includes(ST.kibic) ? ST.kibic : s.notes[0];
  if (s.game && s.game !== 'paletka') return SQ_CHAPTERS[s.ch].host;
  if (s.ex) { const ex = SQ_EX[s.ex - 1]; const first = ex.lines[0].replace(/[|+\-]/g, ' ').trim().split(/\s+/)[0]; return first; }
  return SQ_CHAPTERS[s.ch].host;
}
/* ikonka przycisku: własna grafika ui/ikony/<nazwa>.webp, a dopóki jej nie ma — emoji */
const btnIcon = (k, emo) => '<i class="bi"><img src="ui/ikony/' + k + '.webp" alt="" onerror="this.parentNode.textContent=\'' + emo + '\'"></i>';
function openStation(i) {
  if (typeof i !== 'object' && !stUnlocked(i)) { SqAudio.oops(); return; }   // zamknięte zadanko (bez trybu nauczyciela) nigdy się nie otwiera
  const s = typeof i === 'object' ? i : STATIONS[i], c = ch(hostOf(s));
  const isEx = !!s.ex && !s.game, ex = s.ex ? SQ_EX[s.ex - 1] : null, L = s.fly ? SQ_FLY_LEVELS[s.fly] : null;
  const rec = ST.records && ST.records[s.id];
  const text = s.game ? SQ_GAMES[s.game].desc + (s.lvl && SQ_GAMES[s.game].lv ? SQ_GAMES[s.game].lv[s.lvl] : '') + (s.practice ? ' Grasz zwierzątkami: <b>' + s.notes.split('').join(' ') + '</b>.' : '') + (rec ? ' Twój rekord: <b>' + rec + '</b>.' : '') : isEx ? ex.instr : L.desc;
  const tag = s.practice ? 'Trening · zawsze dostępny' : 'Rozdział ' + (s.ch + 1) + ' · ' + (s.game ? 'minigra' + (s.game === 'paletka' ? ' · melodia z kart nr ' + s.ex : '') : s.boss ? 'wielki finał' : isEx ? 'melodia z kart nr ' + s.ex : 'lecące zwierzątka');
  openOv('<div class="dlg dlg-st"><div class="tag">' + tag + '</div><h2>' + esc(stTitle(s)) + '</h2>' + (isEx && ex.src ? '<div class="src">' + esc(ex.src) + '</div>' : '') +
    '<div class="portrait talk"><img src="' + c.img + '" alt=""></div>' +
    '<div class="say">' + text + '</div>' +
    '<div class="btns">' +
    // zawsze ta sama kolejność i to samo miejsce: z lewej pianino (mikrofon), z prawej tablet (klikanie)
    '<button class="big-btn go-btn" id="goMic">' + btnIcon('pianino', '🎹') + '<span>Gram na pianinie<small>mikrofon słucha</small></span></button>' +
    '<button class="big-btn blue go-btn" id="goTap">' + btnIcon('tablet', '👆') + '<span>Klikam na tablecie<small>klawisze na ekranie</small></span></button>' +
    '</div><div class="btns"><button class="big-btn gray" id="goBack">← ' + (s.practice ? 'Wróć' : 'Mapa') + '</button></div></div>');
  sayWrite($('#overlay .say'), text, c);
  $('#goTap').onclick = () => { stopTalk(); closeOv(); startPlay(i, false); };
  $('#goMic').onclick = () => { stopTalk(); closeOv(); startPlay(i, true); };
  $('#goBack').onclick = () => { stopTalk(); closeOv(); };
}

/* ══ Ekran gry: wspólne ══ */
let G = null;          // bieżąca rozgrywka
let rafId = 0;
const stage = $('#stage');
function startPlay(i, useMic) {
  const s = typeof i === 'object' ? i : STATIONS[i];
  clearInterval(ambientTimer); clearBubbles();
  $('#home').classList.add('hidden'); $('#play').classList.remove('hidden', 'no-kbd', 'kbd-big');
  window.scrollTo(0, 0);
  const notes = s.notes ? s.notes : s.ex ? ({ 1: 'CDE', 2: 'CDEFG', 3: 'CDEFGAH' })[SQ_EX[s.ex - 1].level] : SQ_CHAPTERS[s.ch].notes;
  const isGame = !!s.game;
  $('#playTitle').textContent = stTitle(s);
  $('#playSub').textContent = s.practice ? 'Trening · zwierzątka: ' + s.notes.split('').join(' ') : 'Rozdział ' + (s.ch + 1) + ': ' + SQ_CHAPTERS[s.ch].name + (s.boss ? ' · finał' : s.ex ? ' · karta nr ' + s.ex : '');
  $('#progBar').style.width = '0%';
  const kc = ch(ST.kibic) || ch('C');
  $('#kibic').innerHTML = '<img src="' + kc.img + '" alt="">';
  G = { st: s, notes: notes.split(''), useMic: false, wantMic: useMic, wrong: 0, wrongRun: 0, streak: 0, done: false, paused: false };
  if (isGame || s.boss) {                                    // finał też jest minigrą: filmik + wspólne śpiewanie
    buildKbd(G.notes, { icons: true, letters: true });
    MG.start(s);
  } else if (s.fly) {
    const L = SQ_FLY_LEVELS[s.fly];
    buildKbd(G.notes, { icons: L.keyIcons, letters: L.keyLetters });
    startFly(s);
  } else {
    buildKbd(G.notes, { icons: true, letters: true });
    startStrips(s);
  }
  setMic(useMic).then(() => { if (G) G.micTried = true; updateMusic(); });
  updateMusic();
  setTimeout(() => kibicSay(rnd(['Dasz radę!', 'Kibicuję ci!', 'Do dzieła!', 'Powodzenia!'])), 500);
}
function stopPlay() {
  cancelAnimationFrame(rafId);
  if (G) G.done = true;
  SqMic.stop(); SqAudio.quiet = false; stopTalk(); SqChords.stop(); SqInst.padStop(0.4); if (typeof SqMusic9 !== 'undefined') SqMusic9.stop();
  $('#micBox').classList.add('hidden'); $('#btnMic').classList.remove('on');
  clearBubbles();
  G = null;
}
function goHome() {
  stopPlay();
  $('#play').classList.add('hidden'); $('#home').classList.remove('hidden');
  renderHome();
  updateMusic();
}
function kibicSay(text, ms = 1900) {
  const k = $('#kibic'); if (!k.firstChild) return;
  k.classList.remove('cheer'); void k.offsetWidth; k.classList.add('cheer');
  setPose(k.querySelector('img'), ST.kibic, 'skacze', 1300);
  const plan = SqBabble.plan(text, { max: 24 });
  const b = bubble(k, esc(text), Math.max(ms, plan.ms + 1100), { tag: 'kibic' });
  writeOut(b, G && !G.useMic ? say(text, ch(ST.kibic) || ch('C'), { max: 24 }) : plan);
}

/* Klawiatura na ekranie (białe klawisze zwierzątek + czarne klawisze dla orientacji). */
let kbdNotes = [];
function buildKbd(notes, o) {
  kbdNotes = notes;
  const box = $('#kbd');
  const w = 100 / notes.length;
  let h = '<div class="kbd-keys" style="--kw:' + w + '%">';
  notes.forEach(n => {
    const c = ch(n);
    h += '<button class="wkey" data-n="' + n + '" aria-label="' + n + ' — ' + esc(c.name) + '">' +
      (o.icons ? '<img src="' + c.img + '" alt="">' : '') + (o.letters ? '<b>' + n + '</b>' : '<b>&nbsp;</b>') + '</button>';
  });
  // czarne klawisze między C-D, D-E, F-G, G-A, A-H
  notes.forEach((n, i) => {
    if (i < notes.length - 1 && 'CDFGA'.includes(n)) h += '<span class="bkey" style="left:' + ((i + 1) * w) + '%"></span>';
  });
  h += '</div>';
  box.innerHTML = h;
  box.querySelectorAll('.wkey').forEach(k => {
    k.addEventListener('pointerdown', e => { e.preventDefault(); press(k.dataset.n, 'tap'); });
  });
}
function keyEl(n) { return $('#kbd .wkey[data-n="' + n + '"]'); }
function flashKey(n, cls) {
  const k = keyEl(n); if (!k) return;
  k.classList.add(cls); setTimeout(() => k.classList.remove(cls), cls === 'down' ? 140 : 450);
}
function hintKey(n) {
  const k = keyEl(n); if (!k) return;
  k.classList.remove('hint'); void k.offsetWidth; k.classList.add('hint');
  setTimeout(() => k.classList.remove('hint'), 1600);
}
document.addEventListener('keydown', e => {
  if (!G || G.done || ovOpen || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  let n = e.key.toUpperCase();
  if (n === 'B') n = 'H';
  if (kbdNotes.includes(n)) { e.preventDefault(); press(n, 'key'); }
});

/* Wejście z dowolnego źródła: klik, klawiatura komputera, mikrofon. */
function press(n, src, set) {
  if (!G || G.done || G.paused) return;
  if (src !== 'mic' && kbdNotes.includes(n)) { flashKey(n, 'down'); SqAudio.note(n, 1.6); }
  if (G.kind === 'fly') { if (n) flyPress(n, src); }
  else if (MG.kinds.includes(G.kind)) MG.press(n, src, set);
  else stripPress(n, src, set);
}

/* Mikrofon */
async function setMic(on) {
  if (!G) return;
  if (!on) {
    SqMic.stop(); G.useMic = false; SqAudio.quiet = false;
    $('#micBox').classList.add('hidden'); $('#btnMic').classList.remove('on');
    return;
  }
  const g = G;
  g.paused = true;
  const ok = await SqMic.start(ev => {
    $('#micNote').textContent = ev.pc || [...ev.set].slice(0, 2).join('+') || '—';
    if (G && !G.done) press(ev.pc, 'mic', ev.set);
  }, rms => { $('#micVu').style.width = Math.min(100, rms * 900) + '%'; holdLevel(rms); });
  if (G !== g) { if (ok) SqMic.stop(); return; }
  g.paused = false;
  if (!ok) {
    kibicSay('Nie mogę włączyć mikrofonu… Klikaj klawisze na ekranie!', 3200);
    return;
  }
  g.useMic = true;
  // przy mikrofonie gra nie wydaje dźwięków nut, żeby sama siebie nie „usłyszała”
  SqAudio.quiet = true; SqInst.padStop(0.3);
  $('#micBox').classList.remove('hidden'); $('#btnMic').classList.add('on');
  kibicSay('Słucham! Graj na pianinie 🎹', 2200);
}
$('#btnMic').onclick = () => { if (G) setMic(!G.useMic).then(updateMusic); };

/* ══ TRYB „LOT”: zwierzątka lecą w naszą stronę ══ */
function startFly(s) {
  const L = SQ_FLY_LEVELS[s.fly], c = SQ_CHAPTERS[s.ch];
  stage.innerHTML = '<div class="fly-scene img" style="background:url(tla/tlo-lot.webp) center bottom/cover no-repeat,linear-gradient(180deg,#bfe7ff 0%,#e9f7ff 40%)">' +
    '<div class="sun"></div><div class="cloud" style="top:10%;animation-delay:-5s"></div><div class="cloud" style="top:22%;animation-delay:-20s"></div>' +
    '<div class="hills"></div><div class="ground"></div><div class="flowers"></div><div class="path"></div>' +
    '<div class="fly-count" id="flyCount">🐾 0 / ' + L.count + '</div></div>';
  Object.assign(G, { kind: 'fly', L, flyers: [], spawned: 0, hits: 0, miss: 0, t: 0, nextSpawn: 1.0, last: 0, benchL: 0, benchR: 0, lastLane: 0 });
  // kolejka nut: każde zwierzątko co najmniej raz, bez trzech takich samych z rzędu
  const q = [];
  while (q.length < L.count) {
    const pool = G.notes.filter(n => !(q.length >= 2 && q[q.length - 1] === n && q[q.length - 2] === n));
    q.push(q.length < G.notes.length ? null : rnd(pool));
  }
  const firsts = G.notes.slice().sort(() => Math.random() - 0.5);
  for (let i = 0; i < firsts.length && i < q.length; i++) q[i] = firsts[i];
  G.queue = q;
  rafId = requestAnimationFrame(flyLoop);
}
function flyGeom() {
  const W = stage.clientWidth, H = stage.clientHeight;
  // horyzont = koniec ścieżki na obrazku tła (65,5% wysokości obrazka; obrazek „cover”, dosunięty do dołu)
  const sc = Math.max(W / 1344, H / 756), ih = 756 * sc, hz = H - ih + 0.655 * ih;
  return { W, H, base: Math.min(W * 0.3, H * 0.5, 230), hy: Math.max(H * 0.3, Math.min(H * 0.7, hz)), by: H * 0.97 };
}
function spawnFlyer() {
  const n = G.queue[G.spawned++], c = ch(n);
  let lane; do { lane = [-1, 0, 1][Math.floor(Math.random() * 3)]; } while (lane === G.lastLane && Math.random() < 0.7);
  G.lastLane = lane;
  const el = document.createElement('div');
  el.className = 'flyer';
  el.innerHTML = '<span class="wing l"></span><span class="wing r"></span><img class="fimg" src="' + poseImg(n, 'leci') + '" alt="">' +
    (G.L.letters ? '<span class="badge" style="background:' + c.color + '">' + n + '</span>' : '');
  const sh = document.createElement('div'); sh.className = 'shadow';
  stage.firstChild.appendChild(sh); stage.firstChild.appendChild(el);
  G.flyers.push({ n, el, sh, p: 0, lane, phase: Math.random() * 6, state: 'fly' });
}
function placeFlyer(f, g) {
  const pe = f.p * f.p;
  const s = 0.14 + 0.92 * pe;
  const size = g.base;
  const x = g.W / 2 + f.lane * g.W * 0.27 * (0.1 + pe);
  const ground = g.hy + (g.by - g.hy) * pe;
  const lift = (40 + 30 * Math.sin(G.t * 2.2 + f.phase)) * s + g.H * 0.08 * (1 - pe);
  f.x = x; f.y = ground - lift; f.s = s;
  f.el.style.width = f.el.style.height = size + 'px';
  f.el.style.setProperty('--sz', size + 'px');
  f.el.style.transform = 'translate(' + (x - size / 2) + 'px,' + (f.y - size) + 'px) scale(' + s + ') rotate(' + (Math.sin(G.t * 3 + f.phase) * 6) + 'deg)';
  f.el.style.zIndex = 10 + Math.round(f.p * 100);
  const sw = size * s * 0.7;
  f.sh.style.width = sw + 'px'; f.sh.style.height = sw * 0.22 + 'px';
  f.sh.style.transform = 'translate(' + (x - sw / 2) + 'px,' + (ground - sw * 0.11) + 'px)';
  f.sh.style.opacity = 0.35 + 0.65 * pe;
}
function flyLoop(ts) {
  if (!G || G.done || G.kind !== 'fly') return;
  rafId = requestAnimationFrame(flyLoop);
  const dt = G.last ? Math.min(0.05, (ts - G.last) / 1000) : 0; G.last = ts;
  if (G.paused || ovOpen || document.hidden) return;
  G.t += dt;
  const g = flyGeom();
  const flying = G.flyers.filter(f => f.state === 'fly');
  if (G.spawned < G.L.count && G.t >= G.nextSpawn && flying.length < 3) {
    spawnFlyer();
    G.nextSpawn = G.t + G.L.gap * (0.85 + Math.random() * 0.3);
  }
  G.flyers.forEach(f => {
    if (f.state === 'fly') {
      f.p += dt / G.L.travel;
      if (f.p >= 1) { f.p = 1; placeFlyer(f, g); flyMiss(f); } else placeFlyer(f, g);
    } else if (f.state === 'back') {
      f.bt = Math.min(1, f.bt + dt / 0.9);
      const e = f.bt * f.bt;
      f.p = Math.max(0, f.p0 * (1 - e));
      placeFlyer(f, g);
      f.el.style.opacity = String(1 - e);
      f.sh.style.opacity = String((1 - e) * 0.5);
      if (f.bt >= 1) { f.state = 'gone'; f.el.remove(); f.sh.remove(); }
    } else if (f.state === 'jump') {
      f.jt = Math.min(1, f.jt + dt / 0.75);
      const t = f.jt, e = t * (2 - t);
      const x = f.x0 + (f.x1 - f.x0) * e, y = f.y0 + (f.y1 - f.y0) * t - 160 * 4 * t * (1 - t) * Math.max(0.4, f.s0);
      const s = f.s0 + (f.s1 - f.s0) * e;
      f.el.style.transform = 'translate(' + (x - g.base / 2) + 'px,' + (y - g.base) + 'px) scale(' + s + ') rotate(' + (f.dir * 360 * e) + 'deg)';
      f.sh.style.opacity = Math.max(0, 1 - t * 2);
      if (t >= 1) { f.state = 'sit'; f.el.classList.add('sit'); f.el.style.zIndex = 5; f.sh.remove(); setPose(f.el.querySelector('.fimg'), f.n, 'stoi');
        if (f.cheer) {                                   // dymek pojawia się tam, gdzie zwierzątko naprawdę siedzi
          const { hl, talk } = f.cheer, hp = SqBabble.plan(hl, { max: 6 }); f.cheer = null;
          const hb = bubble(f.el.querySelector('.fimg'), esc(hl), Math.max(1000, hp.ms + 900), { tag: 'fly' });
          if (talk) { writeOut(hb, hp, 120); setTimeout(() => say(hl, ch(f.n), { max: 6 }), 120); }
        } }
    }
  });
  G.flyers = G.flyers.filter(f => f.state !== 'gone');
  $('#progBar').style.width = ((G.hits + G.miss) / G.L.count * 100) + '%';
  if (G.spawned >= G.L.count && !G.flyers.some(f => f.state === 'fly' || f.state === 'jump' || f.state === 'back') && !G.finishing) {
    G.finishing = true;
    setTimeout(() => { if (G && !G.done) flyFinish(); }, 700);
  }
}
function flyPress(n, src) {
  const cand = G.flyers.filter(f => f.state === 'fly' && f.n === n && f.p > 0.04).sort((a, b) => b.p - a.p);
  if (cand.length) { flyHit(cand[0], src); return; }
  const front = G.flyers.filter(f => f.state === 'fly').sort((a, b) => b.p - a.p)[0];
  if (!front) return;                              // nic nie leci — nie liczymy jako błąd
  if (src === 'mic' && G.lastFlyHit && n === G.lastFlyHit.n && performance.now() - G.lastFlyHit.t < 700) return;   // echo poprzedniego dźwięku
  G.wrong++; G.wrongRun++; G.streak = 0; G.miss++;
  if (src !== 'mic') flashKey(n, 'bad');
  // złe zwierzątko odlatuje do tyłu i już nie wraca
  front.state = 'back'; front.bt = 0; front.p0 = front.p;
  setPose(front.el.querySelector('.fimg'), front.n, 'ups');
  const c = ch(front.n);
  const tmp = document.createElement('div');
  tmp.style.cssText = 'position:absolute;left:' + (front.x - 10) + 'px;top:' + Math.max(40, front.y - flyGeom().base * front.s * 0.9) + 'px;width:20px;height:20px;';
  stage.appendChild(tmp);
  bubble(tmp, esc(rnd(['Ups, to nie mój klawisz! Odlatuję…', 'Ojej! Lecę z powrotem…', 'Pa pa! Następnym razem!'])) + '<br>Jestem ' + esc(c.name) + ' — klawisz <b>' + front.n + '</b>', 1600, { tag: 'fly' });
  setTimeout(() => tmp.remove(), 50);
  if (G.wrongRun >= 2) hintKey(front.n);
  if (G.wrongRun === 3) kibicSay('Popatrz na czarne klawisze — pomagają znaleźć drogę!', 2600);
}
function flyHit(f, src) {
  const g = flyGeom();
  G.hits++; G.streak++; G.wrongRun = 0; G.lastFlyHit = { n: f.n, t: performance.now() };
  if (src !== 'mic') { flashKey(f.n, 'good'); setTimeout(() => SqAudio.boing(), 140); }
  f.state = 'jump'; f.jt = 0;
  f.dir = f.x < g.W / 2 ? -1 : (f.x > g.W / 2 ? 1 : (G.hits % 2 ? -1 : 1));
  const k = f.dir < 0 ? G.benchL++ : G.benchR++;
  const sitSize = Math.min(56, g.W * 0.09);
  const col = k % 3, row = Math.floor(k / 3);
  f.x0 = f.x; f.y0 = f.y; f.s0 = f.s;
  f.x1 = f.dir < 0 ? 12 + sitSize / 2 + col * sitSize * 0.9 : g.W - 12 - sitSize / 2 - col * sitSize * 0.9;
  f.y1 = g.H - 6 - row * sitSize * 0.75;
  f.s1 = sitSize / g.base;
  f.el.querySelectorAll('.wing').forEach(w => w.remove());
  setPose(f.el.querySelector('.fimg'), f.n, 'skacze');
  if (G.hits % 3 === 1 || G.L.count - G.hits < 1) f.cheer = { hl: rnd(SQ_HIT_LINES), talk: src !== 'mic' };   // powie to po wylądowaniu
  $('#flyCount').textContent = '🐾 ' + G.hits + ' / ' + G.L.count;
  if (G.streak === 5 || G.streak === 10) kibicSay(G.streak === 5 ? 'Ale seria! 5 z rzędu!' : 'Niesamowite! 10 z rzędu!');
}
function flyMiss(f) {
  f.state = 'gone'; G.miss++; G.streak = 0;
  f.el.style.transition = 'transform 0.45s, opacity 0.45s';
  f.el.style.transform += ' scale(1.5)';
  f.el.classList.add('bonk'); f.sh.remove();
  setPose(f.el.querySelector('.fimg'), f.n, 'ups');
  setTimeout(() => f.el.remove(), 500);
  if (!G.useMic) SqAudio.bump();
  stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
  const c = ch(f.n);
  const tmp = document.createElement('div');
  tmp.style.cssText = 'position:absolute;left:' + (f.x - 10) + 'px;top:' + (stage.clientHeight * 0.45) + 'px;width:20px;height:20px;';
  stage.appendChild(tmp);
  bubble(tmp, esc(rnd(SQ_MISS_LINES)) + '<br>To był ' + esc(c.name) + ' — <b>' + f.n + '</b>', 1700, { tag: 'fly' });
  setTimeout(() => tmp.remove(), 50);
  hintKey(f.n);
  if (G.miss === 2) kibicSay('Nic nie szkodzi! Próbuj dalej!');
}
function flyFinish() {
  const acc = G.hits / G.L.count;                 // pomyłka = zwierzątko odlatuje, więc już kosztuje punkt
  const stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : acc >= 0.4 ? 1 : 0;
  finishStation(stars, 'Złapane: <b>' + G.hits + '</b> z ' + G.L.count + ' · pomyłki: ' + G.wrong);
}

/* ══ TRYB „PASKI”: paski ze zwierzątkami, mikrofon słyszy granie ══ */
function parseEx(ex) {
  let syl = 0;
  return ex.lines.map((line, li) => {
    const fmap = ex.fmaps ? ex.fmaps[li] : ex.fingers;
    return line.split('|').map(ph => ph.trim().split(/\s+/).map(tok => {
      const long = tok.endsWith('-');
      const notes = tok.replace(/-$/, '').split('+').sort((a, b) => SQ_ORDER.indexOf(a) - SQ_ORDER.indexOf(b));
      let fing = null;
      if (ex.pairfing && notes.length > 1) fing = [1, 3];
      else if (fmap) fing = notes.map(n => fmap[n]).filter(Boolean);
      return { notes, long, fing, syl: ex.syl ? ex.syl[syl++] : '', hit: new Set() };
    }));
  });
}
function chBg(ci) { const c = SQ_CHAPTERS[ci]; return (c.img ? 'url(' + c.img + ') center/cover no-repeat,' : '') + c.bg; }
function startStrips(s) {
  const ex = SQ_EX[s.ex - 1];
  stage.innerHTML = '<div class="strip-scene" style="background:' + chBg(s.ch) + '"><div class="ex-instr">' + ex.instr + '</div><div class="strips" id="strips"></div></div>';
  const lines = parseEx(ex);
  const total = lines.reduce((a, l) => a + l.reduce((b, p) => b + p.length, 0), 0);
  let plan = null;
  try { plan = SqHarm.plan(lines, s.ch + 1); } catch (e) { plan = null; }
  Object.assign(G, { kind: 'strip', ex, lines, li: 0, ti: 0, total, doneTok: 0, lastHit: { n: null, t: 0 }, plan, chord: null });
  if (s.boss) {                                           // finał: Zator stoi z boku i pęka z każdą linijką
    const z = document.createElement('div'); z.className = 'boss-zator'; z.id = 'bossZ';
    z.innerHTML = '<img src="gora/zator-front.webp" alt="Zator"><svg viewBox="0 0 100 100" class="bz-cracks">' +
      ['M50 30 L44 46 L52 55 L46 70', 'M40 40 L28 50 L32 62', 'M60 42 L72 50 L68 64 L78 72', 'M48 56 L60 62 L56 78', 'M36 58 L46 66 L38 80', 'M62 30 L66 40 L58 48', 'M30 36 L40 30 L44 22']
        .map((d, k) => '<path d="' + d + '" data-k="' + k + '"/>').join('') + '</svg><div class="bz-hp"><i></i></div>';
    stage.querySelector('.strip-scene').appendChild(z);
    G.boss = { hits: 0, need: lines.length };
  }
  renderStrips(true);
  window.addEventListener('resize', fitStrips);
}
function flatTokens(li) { return G.lines[li].flat(); }
function stripHTML(li) {
  const ex = G.ex; let i = 0;
  let h = (ex.line_notes ? '<span class="lnote">' + esc(ex.line_notes[li]) + '</span>' : '');
  h += G.lines[li].map((ph, pi) => (pi ? '<span class="bar"></span>' : '') + '<div class="phrase">' + ph.map(t => {
    const idx = i++;
    const c0 = ch(t.notes[0]);
    return '<div class="tok' + (t.long ? ' long' : '') + (t.notes.length > 1 ? ' chord' : '') + '" data-t="' + idx + '" style="--i:' + idx + '">' +
      '<div class="fing">' + (t.fing ? t.fing.map(f => '<span>' + f + '</span>').join('') : '') + '</div>' +
      '<div class="pics">' + (t.long ? '<span class="tail" style="background:repeating-linear-gradient(90deg,' + c0.color + ' 0 8px,' + c0.color + '00 8px 14px)"></span>' : '') +
      t.notes.map(n => { const c = ch(n); return '<div class="pic" data-n="' + n + '"><img src="' + c.img + '" alt="' + n + '"><span class="nl" style="background:' + c.color + '">' + n + '</span></div>'; }).join('') +
      '</div><div class="syl">' + esc(t.syl || '') + '</div></div>';
  }).join('') + '</div>').join('');
  return h;
}
function renderStrips(first) {
  const box = $('#strips');
  box.innerHTML = '';
  const cur = document.createElement('div'); cur.className = 'strip enter'; cur.id = 'stripCur';
  cur.innerHTML = stripHTML(G.li);
  box.appendChild(cur);
  if (G.li + 1 < G.lines.length) {
    const nx = document.createElement('div'); nx.className = 'strip next'; nx.innerHTML = stripHTML(G.li + 1);
    box.appendChild(nx);
  }
  fitStrips();
  markNow();
  if (!first) {
    setTimeout(() => { if (!G || G.done || G.kind !== 'strip') return; const el = curTokEl(); if (el) bubble(el, esc(rnd(['Teraz ten pasek!', 'Następny pasek!', 'Hop, dalej!'])), 1100, { tag: 'strip' }); }, 300);
  }
}
function fitStrips() {
  if (!G || G.kind !== 'strip') return;
  const box = $('#strips'); if (!box) return;
  const W = box.clientWidth - 24, H = box.clientHeight;
  box.querySelectorAll('.strip').forEach((s, k) => {
    const li = G.li + k; if (!G.lines[li]) return;
    // szerokość fraz w jednostkach u, wysokość wiersza zależy od akordów
    const phr = G.lines[li].map(ph => ph.reduce((a, t) => a + (t.long ? 1.6 : 1) + (t.notes.length > 1 ? 0.1 : 0), 0) + (ph.length - 1) * 0.12);
    const chord = G.lines[li].some(ph => ph.some(t => t.notes.length > 1));
    const rowH = chord ? 2.6 : 1.85;
    let u;
    if (k === 0) {
      const withNext = G.li + 1 < G.lines.length ? fitU(phr, rowH, W, H * 0.6) : 0;
      const tight = !(withNext >= 52);
      box.classList.toggle('tight', tight);
      u = tight ? (fitU(phr, rowH, W, H * 0.9) || 36) : withNext;
    } else u = fitU(phr, rowH, W, H * 0.6) || 36;
    s.style.setProperty('--u', u + 'px');
  });
}
function fitU(phr, rowH, W, maxH) {
    for (let u = 110; u >= 36; u -= 2) {
      const inner = W - 0.6 * u;
      if (Math.max.apply(null, phr) * u > inner) continue;
      let rows = 1, x = 0;
      phr.forEach((w, i) => { const add = w * u + (i ? 0.7 * u + 3 : 0); if (x && x + add > inner) { rows++; x = w * u; } else x += add; });
      const h = rows * rowH * u + (rows - 1) * 0.18 * u + 0.5 * u;
      if (h <= maxH) return u;
    }
  return 0;
}
function curTokEl() { return $('#stripCur .tok[data-t="' + G.ti + '"]'); }
function markNow() {
  document.querySelectorAll('#stripCur .tok.now').forEach(e => e.classList.remove('now'));
  const el = curTokEl(); if (el) el.classList.add('now');
  // pierwszy akord brzmi od razu; kolejne dopiero wtedy, gdy zagrasz właściwy dźwięk (żeby nic nie zgrzytało)
  if (!G.chordOn && !G.useMic && !(G.wantMic && !G.micTried)) { G.chordOn = true; stripChord(); }
}
function stripPress(n, src, set) {
  if (G.transit) { G.queued.push([n, src, set]); return; }
  const tok = flatTokens(G.li)[G.ti];
  if (!tok) return;
  if (!n) {                                                   // mikrofon: tylko widmo (akord)
    if (tok.notes.length < 2 || !set) return;
    const hitsSet = tok.notes.filter(x => !tok.hit.has(x) && set.has(x));
    if (hitsSet.length) { hitsSet.forEach(x => tokHit(tok, x, src)); if (tok.notes.every(x => tok.hit.has(x)) && readyTok(tok)) advance(); }
    return;
  }
  const remaining = tok.notes.filter(x => !tok.hit.has(x));
  let hits = [];
  if (remaining.includes(n)) hits = [n];
  if (src === 'mic' && tok.notes.length > 1 && set) hits = remaining.filter(x => x === n || set.has(x));
  if (hits.length) {
    hits.forEach(x => tokHit(tok, x, src));
    if (tok.notes.every(x => tok.hit.has(x)) && readyTok(tok)) advance();
    return;
  }
  if (tok.notes.includes(n)) return;                          // już zagrany dźwięk akordu
  const now = performance.now();
  if (src === 'mic' && n === G.lastHit.n && now - G.lastHit.t < 700) return;   // echo poprzedniego dźwięku
  G.wrong++; G.wrongRun++; G.streak = 0;
  if (src !== 'mic' && kbdNotes.includes(n)) flashKey(n, 'bad');
  const el = curTokEl();
  el.querySelectorAll('.pic:not(.gone)').forEach(p => { p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake'); setPose(p.querySelector('img'), p.dataset.n, 'ups', 650); });
  const want = remaining[0], c = ch(want);
  const heard = n.length > 1 ? 'To był czarny klawisz (' + n.replace('#', '♯') + ')!' : (src === 'mic' ? 'Słyszę ' + n + '…' : rnd(SQ_WRONG_LINES));
  bubble(el, esc(heard) + '<br>Szukamy: ' + esc(c.name) + ' — <b>' + want + '</b>', 1700, { tag: 'strip' });
  if (G.wrongRun >= 2) hintKey(want);
}
/* ══ Długie nuty: falka na ogonku pokazuje, że dźwięk jest naprawdę trzymany ══
   Falka rośnie, dopóki klawisz jest wciśnięty (mikrofon: dopóki dźwięk brzmi),
   a gdy nuta trwała już wystarczająco długo — zatrzymuje się sama. */
const HOLD_MS = 1000;
let HOLD = null;
function startHold(el, n, src) {
  endHold(false);
  const tail = el && el.querySelector('.tail'); if (!tail) return;
  const w = document.createElement('span'); w.className = 'wave live';
  tail.appendChild(w);
  HOLD = { w, n, src, t0: performance.now(), quietSince: 0 };
  const h = HOLD;
  const step = () => {
    if (HOLD !== h) return;
    const p = Math.min(1, (performance.now() - h.t0) / HOLD_MS);
    w.style.width = (p * 100) + '%';
    if (p >= 1) { endHold(true); return; }
    h.raf = requestAnimationFrame(step);
  };
  step();
}
function endHold(full) {
  const h = HOLD; if (!h) return;
  HOLD = null; cancelAnimationFrame(h.raf);
  h.w.classList.remove('live');
  h.w.classList.add(full ? 'full' : 'short');
  // długa nuta zaliczona dopiero, gdy falka dojdzie do końca
  const tok = G && G.kind === 'strip' && !G.done ? flatTokens(G.li)[G.ti] : null;
  if (!tok || !tok.long) return;
  if (full) { tok.held = true; if (tok.notes.every(x => tok.hit.has(x)) && !G.transit) advance(); return; }
  if (tok.held) return;
  tok.hit.clear();                                   // za krótko — gramy tę nutę jeszcze raz
  const el = curTokEl();
  if (el) {
    el.querySelectorAll('.pic.gone').forEach(p => { p.classList.remove('gone'); setPose(p.querySelector('img'), p.dataset.n, 'ups', 650); });
    setTimeout(() => { if (h.w.parentNode) h.w.remove(); }, 700);
    bubble(el, 'Trzymaj dłużej, aż falka dojdzie do końca!', 1700, { tag: 'strip' });
  }
  hintKey(tok.notes[0]);
}
function releaseHold(n, src) { if (HOLD && HOLD.src === src && (!n || HOLD.n === n)) endHold(false); }
document.addEventListener('keyup', e => { let n = e.key.toUpperCase(); if (n === 'B') n = 'H'; releaseHold(n, 'key'); });
['pointerup', 'pointercancel'].forEach(ev => document.addEventListener(ev, () => releaseHold(null, 'tap')));
window.addEventListener('blur', () => endHold(false));
function holdLevel(rms) {                          // mikrofon: falka trwa, dopóki dźwięk brzmi
  if (typeof SqGuma !== 'undefined') SqGuma.level(rms);   // guma balonowa też słucha, jak długo brzmi nuta
  if (!HOLD || HOLD.src !== 'mic') return;
  const now = performance.now();
  if (rms > 0.006) HOLD.quietSince = 0;
  else if (!HOLD.quietSince) HOLD.quietSince = now;
  else if (now - HOLD.quietSince > 140) endHold(false);
}

// krótka nuta: od razu dalej; długa: dopiero po pełnej falce (advance wywoła endHold(true))
function readyTok(tok) { return !tok.long || tok.held || !HOLD; }
function bossHit(final) {                               // fala muzyki uderza w Zator: rysy, wstrząs, pasek wytrzymałości
  const z = $('#bossZ'); if (!z || !G.boss) return;
  G.boss.hits++;
  const k = Math.ceil(G.boss.hits / G.boss.need * 7);
  z.querySelectorAll('.bz-cracks path').forEach(p => p.classList.toggle('on', +p.dataset.k < k));
  z.querySelector('.bz-hp i').style.width = Math.max(0, 100 - G.boss.hits / G.boss.need * 100) + '%';
  z.classList.remove('hit'); void z.offsetWidth; z.classList.add('hit');
  if (!G.useMic) { SqAudio.bump(); setTimeout(() => SqAudio.sparkle(), 120); }
  if (final) { z.classList.add('burst'); setTimeout(() => { if (!G.useMic) SqAudio.fanfare(); }, 500); }
  else kibicSay(rnd(['Pękło!', 'Jeszcze trochę!', 'Zator się trzęsie!', 'Tak trzymaj!']));
}
function tokHit(tok, n, src) {
  tok.hit.add(n);
  if (G.boss) { const z = $('#bossZ'); if (z) { z.classList.remove('tick'); void z.offsetWidth; z.classList.add('tick'); } }
  if (!G.useMic && !(G.wantMic && !G.micTried)) { G.chordOn = true; stripChord(); }   // akord pod właśnie zagraną nutą
  G.lastHit = { n, t: performance.now() };
  G.wrongRun = 0;
  const el = curTokEl();
  if (tok.long && (tok.notes.length === 1 || tok.hit.size === 1)) startHold(el, n, src);
  else if (HOLD && !tok.long) endHold(false);
  const pic = el && el.querySelector('.pic[data-n="' + n + '"]');
  if (pic) { pic.classList.remove('shake'); setPose(pic.querySelector('img'), n, 'skacze'); pic.classList.add('gone'); }
  if (src !== 'mic') flashKey(n, 'good');
}
function advance() {
  G.streak++; G.doneTok++;
  $('#progBar').style.width = (G.doneTok / G.total * 100) + '%';
  if (G.streak === 8) kibicSay(rnd(['Pięknie grasz!', 'Ale równo!', 'Super seria!']));
  const toks = flatTokens(G.li);
  if (G.ti + 1 < toks.length) { G.ti++; markNow(); return; }
  // koniec paska
  document.querySelectorAll('#stripCur .tok.now').forEach(e => e.classList.remove('now'));
  if (!G.useMic) setTimeout(() => SqAudio.sparkle(), 250);
  const g = G;
  g.transit = true; g.queued = [];
  afterHold(() => {
    if (G !== g || g.done) return;
    if (g.li + 1 >= g.lines.length) { if (g.boss) { bossHit(true); setTimeout(() => { if (G === g && !g.done) stripFinish(); }, 1900); } else stripFinish(); return; }
    if (g.boss) bossHit(false);
    $('#stripCur').classList.add('leave');
    const nx = $('#strips .strip.next'); if (nx) nx.style.opacity = 0;
    setTimeout(() => {
      if (G !== g || g.done) return;
      g.li++; g.ti = 0; renderStrips(false);
      g.transit = false;
      const q = g.queued; g.queued = [];
      q.forEach(a => { if (G === g && !g.done) stripPress.apply(null, a); });   // dźwięki zagrane w trakcie zmiany paska
    }, 380);
  });
}
/* koniec paska czeka, aż skończy się trzymana długa nuta (żeby było widać całą falkę) */
function afterHold(cb) {
  const t0 = performance.now();
  const tick = () => {
    if (HOLD && performance.now() - t0 < HOLD_MS + 100) { setTimeout(tick, 50); return; }
    setTimeout(cb, Math.max(performance.now() - t0 > 60 ? 350 : 0, 450 - (performance.now() - t0)));
  };
  tick();
}
function stripFinish() {
  window.removeEventListener('resize', fitStrips);
  const w = G.wrong;
  const stars = w <= 1 ? 3 : w <= 4 ? 2 : 1;
  finishStation(stars, 'Zagrane dźwięki: <b>' + G.total + '</b> · pomyłki: ' + w);
}

/* ══ Koniec zadanka, gwiazdki i odblokowania ══ */
/* jaki procent zadanka się udał: z „<b>7</b> z 10” w podsumowaniu (średnia), albo G.pct, albo z liczby gwiazdek */
function starPct(stars, stats) {
  if (G && typeof G.pct === 'number') return Math.max(0, Math.min(1, G.pct));
  const r = [...String(stats || '').matchAll(/<b>(\d+)<\/b>\s*(?:z|\/)\s*(\d+)/g)].map(m => +m[2] ? +m[1] / +m[2] : null).filter(v => v !== null);
  return r.length ? r.reduce((a, b) => a + b, 0) / r.length : stars / 3;
}
function finishStation(stars, stats) {
  if (!G || G.done) return;
  const s = G.st;
  G.done = true;
  cancelAnimationFrame(rafId);
  SqMic.stop(); SqAudio.quiet = false;
  SqMusic.stop(); if (typeof SqMusic9 !== 'undefined') SqMusic9.stop(); if (G.kind === 'strip' && !G.useMic) SqChords.resolve(); else SqChords.stop(); SqInst.padStop(1.2);
  $('#micBox').classList.add('hidden'); $('#btnMic').classList.remove('on');
  if (!s.practice) { const prev = ST.stars[s.id] || 0; if (stars > prev) ST.stars[s.id] = stars; }
  save();
  const kc = ch(ST.kibic) || ch('C');
  const msg = stars === 3 ? rnd(['Wow! Trzy gwiazdki! Mistrzostwo!', 'Perfekcyjnie! Brawo!', 'Niesamowite! Same gwiazdki!'])
    : stars === 2 ? rnd(['Bardzo dobrze! Spróbujesz zdobyć trzy gwiazdki?', 'Super! Jeszcze troszkę i będą trzy!'])
    : stars === 1 ? rnd(['Udało się! Poćwicz jeszcze, a będzie więcej gwiazdek.', 'Brawo! Następnym razem pójdzie jeszcze lepiej.'])
    : 'Ojej, tym razem się nie udało. Spróbujmy jeszcze raz — dasz radę!';
  const next = s.practice ? null : STATIONS[s.idx + 1];
  const card = openOv('<div class="dlg"><div class="tag">' + (s.practice ? 'Trening' : stars ? 'Zadanko ukończone!' : 'Jeszcze raz?') + '</div><h2>' + esc(stTitle(s)) + '</h2>' +
    '<div class="result-stars">' + [1, 2, 3].map(() => '<span>★<i></i></span>').join('') + '</div>' +
    '<div class="result-stats">' + stats + '</div>' +
    '<div class="portrait talk"><img src="' + kc.img + '" alt=""></div><div class="say">' + esc(msg) + '</div>' +
    '<div class="btns">' + (stars && next ? '<button class="big-btn" id="rNext">Dalej ▶</button>' : '') +
    (s.practice && s.game === 'guma' ? '<button class="big-btn" id="rCont">▶ Graj dalej</button>' : '') + '<button class="big-btn ' + (stars ? 'blue' : '') + '" id="rAgain">↻ Jeszcze raz</button><button class="big-btn gray" id="rMap">Mapa</button></div></div>');
  const sp = card.querySelectorAll('.result-stars span');
  // gwiazdki zapełniają się procentowo: zdobyte są pełne, a następna wypełnia się tyle, ile brakuje do niej w wyniku
  const pct = starPct(stars, stats), fill = Math.max(stars, Math.min(3, pct * 3));
  [0, 1, 2].forEach(i => { const f = Math.max(0, Math.min(1, fill - i)); if (f <= 0.02) return;
    setTimeout(() => { sp[i].classList.add('on'); sp[i].style.setProperty('--f', f.toFixed(3)); if (i < stars) SqAudio.note(['C', 'E', 'G'][i], 0.5, 0, 0.3); }, 350 + i * 420); });
  if (stars) { setTimeout(() => SqAudio.fanfare(), 350 + stars * 320); if (stars === 3) setTimeout(() => confetti(card), 1300); }
  sayWrite(card.querySelector('.say'), msg, kc);
  const usedMic = G.useMic;
  const after = cb => { stopTalk(); closeOv(); runUnlocks(cb); };
  if ($('#rNext')) $('#rNext').onclick = () => after(() => { stopPlay(); showHomeQuiet(); openStation(next.idx); });
  if ($('#rCont')) $('#rCont').onclick = () => after(() => { stopPlay(); startPlay(Object.assign(practiceStation(s.game), { cont: true }), usedMic); });   // guma: zebrane balony zostają
  $('#rAgain').onclick = () => after(() => { stopPlay(); startPlay(s.practice ? practiceStation(s.game) : s.idx, usedMic); });
  $('#rMap').onclick = () => after(() => goHome());
}
function showHomeQuiet() { $('#play').classList.add('hidden'); $('#home').classList.remove('hidden'); renderHome(); updateMusic(); }
function pendingUnlocks() {
  const out = [];
  SQ_CHAPTERS.forEach((c, ci) => {
    if (chapterDone(ci) && ci < SQ_CHAPTERS.length - 1 && !ST.seen['gora' + ci]) out.push({ beat: ci, seq: SQ_STORY.chapter[ci] });   // scenka fabuły
    if (chapterDone(ci)) c.unlocks.forEach(k => { if (!hasChar(k)) out.push({ k, seq: SQ_STORY.unlock[k] }); });
  });
  const tot = totalStars();
  SQ_BONUS.forEach(b => { if (tot >= b.stars && !hasChar(b.key)) out.push({ k: b.key, seq: [[b.key, 'Nowy przyjaciel! ' + b.lines[0]], [b.key, 'Masz już ' + b.stars + ' ⭐, więc dołączam do gromadki!']] }); });
  if (chapterDone(SQ_CHAPTERS.length - 1) && !ST.seen.finale) out.push({ finale: true, seq: SQ_STORY.finale });
  return out;
}
function runUnlocks(done) {
  const q = pendingUnlocks();
  const step = () => {
    const u = q.shift();
    if (!u) { done(); return; }
    if (u.finale) ST.seen.finale = true; else if (u.beat !== undefined) ST.seen['gora' + u.beat] = true; else ST.chars.push(u.k);
    save();
    if (u.beat !== undefined) { dialog(u.seq, step, { tag: 'Rozdział ' + (u.beat + 1) + ' ukończony!', confetti: true, lastLabel: 'Idziemy wyżej! ▶' }); return; }
    if (u.finale && window.SqGora && SqGora.flowFinale) {      // najpierw woda spływa z gór — kamera płynie razem z nią, kwiaty rozkwitają
      stopPlay(); showHomeQuiet();                             // najpierw pokazujemy mapę: schowana się nie rysuje i woda nigdy by nie spłynęła
      const gw = $('.gora-wrap'); if (gw) gw.scrollIntoView({ behavior: 'smooth', block: 'center' });
      let told = false; const tell = () => { if (told) return; told = true; dialog(u.seq, step, { tag: 'Tajemnica góry', confetti: true, lastLabel: 'Hura! ▶' }); };
      setTimeout(() => SqGora.flowFinale(tell), 900); setTimeout(() => { if (!G && !$('#home').classList.contains('hidden')) tell(); }, 30000);   // gdyby mapa nie mogła się narysować, opowieść i tak idzie dalej
      return;
    }
    dialog(u.seq, step, { tag: u.finale ? 'Tajemnica góry' : 'Nowa postać odblokowana!', reveal: !u.finale, confetti: true, lastLabel: 'Hura! ▶' });
  };
  step();
}

/* ══ Start ══ */
function startIntro() {
  dialog(SQ_STORY.intro, () => { ST.seen.intro = true; save(); renderHome(); }, { tag: 'Squishy Przygoda', lastLabel: 'Zaczynamy! ▶' });
}
$('#btnSettings').onclick = openSettings;
$('#btnBack').onclick = () => { if (!G || G.done || confirm('Wrócić na mapę? To zadanko nie zostanie zapisane.')) goHome(); };
$('#replayIntro').onclick = e => { e.preventDefault(); startIntro(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) stopTalk(); updateMusic(); });
// przeglądarka pozwala grać dopiero po pierwszym dotknięciu
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => updateMusic(), { once: true }));
/* Góra wierci się przez sen: niski zgrzyt, drżenie mapy i szept kibica. Im dalej w przygodzie, tym rzadziej i ciszej. */
function storyProgress() { return SQ_CHAPTERS.filter((_, ci) => chapterDone(ci)).length / SQ_CHAPTERS.length; }
function grumble(vol) {
  if (!SqAudio.enabled || SqAudio.quiet || ST.set.sound === false) return;
  const c = SqAudio.ac(); if (!c) return;
  const t = c.currentTime, g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0003, t + 2.6);
  lp.connect(g); g.connect(c.destination);
  [[73.4, 0], [77.8, 0], [146.8, 0.4], [155.6, 0.4]].forEach(([f, d]) => {        // d i es: dwa dźwięki, które się „przepychają”
    const o = c.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t + d); o.frequency.linearRampToValueAtTime(f * 0.97, t + 2.4);
    o.connect(lp); o.start(t + d); o.stop(t + 2.7);
  });
}
let rumbleN = 0;
setInterval(() => {
  if (!window.SqGora || ovOpen || document.hidden || $('#home').classList.contains('hidden')) return;
  const p = storyProgress(); if (p >= 1 || Math.random() > 0.55 - p * 0.3) return;
  const s = 1 - p;
  SqGora.rumble(0.25 + 0.5 * s); grumble(0.05 + 0.07 * s);
  const r = SqGora.kibicScreen && SqGora.kibicScreen();
  if (r) {
    const a = document.createElement('div'); a.style.cssText = 'position:fixed;left:' + r.x + 'px;top:' + r.y + 'px;width:1px;height:1px';
    document.body.appendChild(a); setTimeout(() => a.remove(), 60);
    const lines = SQ_STORY.rumble, line = p > 0.3 && rumbleN % 3 === 2 ? lines[lines.length - 1] : lines[rumbleN % (lines.length - 1)];
    rumbleN++; bubble(a, line, 2600, { tag: 'rumble' });
  }
}, 16000);
load();
renderHome();
if (!ST.seen.intro) setTimeout(startIntro, 400);
