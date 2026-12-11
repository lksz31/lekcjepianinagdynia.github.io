/* ═══════════════════════════════════════
   kids.js – tryb dziecięcy
   • pszczółka leci wolno do krawędzi → kwiatek wyrasta
   • kwiaty pojawiają się na bokach strony, nie nachodzą totalnie
   ═══════════════════════════════════════ */

/* ── Pszczółka ── */
let kidMode = false;
const BEE_IMG = new Image();
BEE_IMG.src = 'concept-art/pszczola.png';

let beeOpacity = 0.30;
let _beeAnimPhase = 0;
let _beeAnimFrame = null;

/* ── Lista kwiatów ── */
const KID_FLOWERS = [
  'aster.png','dzwonek.png','frezja.png','gerbera.png',
  'groszek-pachnacy.png','hibiskus.png','lilia.png','mak.png',
  'ostrozen.png','piwonia.png','roza.png',
  'slonecznik.png','stokrotka.png','szafirek.png','tulipan.png'
];
const MAX_FLOWERS = 60;

/* Śledzenie pozycji kwiatów {x, y, size} – do detekcji kolizji */
let placedFlowerPositions = [];

/* ─────────────────────────────────────
   getFlowerPos – pas wzdłuż każdej krawędzi ekranu
   Kwiaty są W PEŁNI widoczne (środek ≥ r od krawędzi),
   rozmieszczone w „pasie" o szerokości ~25 % mniejszego wymiaru.
   ───────────────────────────────────── */
function getFlowerPos(size) {
  const VW = window.innerWidth;
  const VH = window.innerHeight;
  const r  = size / 2;

  /* Szerokość pasa krawędziowego: max(1.2×size, 22% ekranu) */
  const bandW = Math.min(Math.max(size * 1.4, VW * 0.22), VW * 0.38);
  const bandH = Math.min(Math.max(size * 1.4, VH * 0.20), VH * 0.35);

  /* Dozwolone nachodzenie: maks. 18 % sumy promieni dwóch kwiatów */
  const OVERLAP = 0.82;  /* min_dist = (r1+r2) × OVERLAP → 18% overlap */

  let bestCx = null, bestCy = null, bestScore = -Infinity;

  for (let attempt = 0; attempt < 24; attempt++) {
    /* Tylko lewa (0) lub prawa (1) krawędź */
    const edge = Math.floor(Math.random() * 2);
    let cx, cy;

    if (edge === 0) {   /* lewa krawędź */
      cx = r + Math.random() * Math.max(1, bandW - r);
      cy = r + Math.random() * Math.max(1, VH - 2*r);
    } else {            /* prawa krawędź */
      cx = VW - r - Math.random() * Math.max(1, bandW - r);
      cy = r + Math.random() * Math.max(1, VH - 2*r);
    }

    /* Oblicz najmniejszą przerwę do już postawionych kwiatów */
    const minGap = placedFlowerPositions.reduce((g, p) => {
      const dist    = Math.hypot(p.x - cx, p.y - cy);
      const minDist = (p.size / 2 + r) * OVERLAP;
      return Math.min(g, dist - minDist);
    }, Infinity);

    if (minGap >= 0 || placedFlowerPositions.length === 0) {
      return { cx, cy, edge };
    }
    if (minGap > bestScore) { bestScore = minGap; bestCx = cx; bestCy = cy; }
  }
  return { cx: bestCx ?? r, cy: bestCy ?? r, edge: 0 };
}

/* ─────────────────────────────────────
   bloomFlower – wstaw kwiatek do DOM
   ───────────────────────────────────── */
function bloomFlower(bg, flower, pos, size, rot, swayDelay) {
  const img = document.createElement('img');
  img.src = 'concept-art/' + flower;
  img.alt = '';
  img.className = 'kid-flower';
  img.draggable = false;

  img.style.cssText =
    'left:' + (pos.cx - size / 2) + 'px;' +
    'top:'  + (pos.cy - size / 2) + 'px;' +
    'width:' + size + 'px;height:' + size + 'px;';
  img.style.setProperty('--rot', rot + 'deg');
  img.style.setProperty('--sway-delay', swayDelay);

  bg.appendChild(img);

  img.addEventListener('animationend', () => {
    img.style.opacity = '0.88';
    img.style.transform = 'rotate(' + rot + 'deg) scale(1)';
    /* Usuń WŁAŚCIWOŚĆ (nie ustawiaj na 'none') — inline styl 'none' miałby
       wyższy priorytet niż animacja z klasy .swaying dodawanej poniżej i
       trwale by ją blokował, więc kwiatek nigdy by się nie poruszał. */
    img.style.removeProperty('animation');
    setTimeout(() => img.classList.add('swaying'), 50);
  }, { once: true });
}

/* ─────────────────────────────────────
   spawnKidFlower – uruchom tyle pszczółek/kwiatków, ile nut
   właśnie odgadnięto naraz (count, domyślnie 1)
   ───────────────────────────────────── */
function spawnKidFlower(count) {
  if (!kidMode) return;
  const n = Math.max(1, count || 1);
  for (let i = 0; i < n; i++) _spawnOneBeeFlower();
}

function _spawnOneBeeFlower() {
  const bg = document.getElementById('kid-flowers-bg');
  if (!bg) return;
  if (bg.childElementCount >= MAX_FLOWERS) bg.removeChild(bg.firstChild);

  const flower  = KID_FLOWERS[Math.floor(Math.random() * KID_FLOWERS.length)];
  const size    = 130 + Math.random() * 75;   /* 130–205 px */
  const rot     = (Math.random() - 0.5) * 28;
  const swayDel = (Math.random() * 3).toFixed(2) + 's';
  const pos     = getFlowerPos(size);

  /* Zarezerwuj pozycję od razu (przed dotarciem pszczółki), żeby
     kolejne pszczółki z tej samej paczki nie wybierały tego miejsca */
  placedFlowerPositions.push({ x: pos.cx, y: pos.cy, size });
  if (placedFlowerPositions.length > MAX_FLOWERS) placedFlowerPositions.shift();

  /* Pszczółka leci Z ZEWNĄTRZ względem krawędzi docelowej:
     kwiat po lewej/górze → pszcz. wlatuje z prawej (fromRight=true)
     kwiat po prawej/dole → pszcz. wlatuje z lewej  (fromRight=false) */
  if (typeof window.runBeeToFlower === 'function') {
    const fromRight = (pos.edge === 0); /* kwiat po lewej → pszcz. z prawej */
    window.runBeeToFlower(pos.cx, pos.cy, fromRight, () => {
      bloomFlower(bg, flower, pos, size, rot, swayDel);
    });
  } else {
    bloomFlower(bg, flower, pos, size, rot, swayDel);
  }
}

/* ── Włącz / wyłącz tryb dziecięcy ── */
function setKidMode(on) {
  kidMode = on;
  document.body.classList.toggle('kid-mode', on);
  const rowMeadow = document.getElementById('row-meadow-view');
  if (rowMeadow) rowMeadow.style.display = on ? 'flex' : 'none';
  if (on) {
    if (!_beeAnimFrame) _beeAnimate();
  } else {
    if (_beeAnimFrame) { cancelAnimationFrame(_beeAnimFrame); _beeAnimFrame = null; }
    beeOpacity = 1;
    if (notes && notes.length > 0) render(notes);
    /* Wyczyść kwiaty i pozycje */
    const bg = document.getElementById('kid-flowers-bg');
    if (bg) bg.innerHTML = '';
    placedFlowerPositions = [];
    if (typeof window.clearKidBees === 'function') window.clearKidBees();
    document.body.classList.remove('meadow-view');
  }
}

/* ── „Zobacz swoją łąkę" – chowa pięciolinię i panel, odkrywa łąkę ── */
function toggleMeadowView() {
  if (!kidMode) return;
  document.body.classList.toggle('meadow-view');
}

/* Pulsowanie pszczółki na pięciolinii */
function _beeAnimate() {
  if (!kidMode) { _beeAnimFrame = null; return; }
  if (document.hidden) { _beeAnimFrame = requestAnimationFrame(_beeAnimate); return; }
  _beeAnimPhase += 0.025;
  beeOpacity = 0.5 + 0.5 * (1 + Math.sin(_beeAnimPhase)) / 2;
  if (notes && notes.length > 0) render(notes);
  _beeAnimFrame = requestAnimationFrame(_beeAnimate);
}

/* ═══════════════════════════════════════
   Animacja pszczółki – canvas overlay
   ═══════════════════════════════════════ */
(function () {
  const canvas = document.getElementById('kid-anim-canvas');
  const ctx    = canvas.getContext('2d');
  let loopId     = null;
  let activeBees = [];   /* kilka pszczółek może latać naraz */

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  /* Jedna wspólna pętla rysująca wszystkie aktywne pszczółki naraz */
  function ensureLoop() {
    if (loopId) return;
    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      activeBees = activeBees.filter(bee => bee.step());
      loopId = activeBees.length > 0 ? requestAnimationFrame(frame) : null;
    }
    loopId = requestAnimationFrame(frame);
  }

  function clearAllBees() {
    activeBees = [];
    if (loopId) { cancelAnimationFrame(loopId); loopId = null; }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  /* ── BŁĘDNA ODPOWIEDŹ: szybki przelot przez ekran ── */
  function runBeeAnim(isCorrect) {
    if (!kidMode) return;
    resize();
    const W = canvas.width, H = canvas.height;
    const BS = 80;
    const TOTAL = 80;
    let t = 0;

    activeBees.push({
      step() {
        const p    = t / TOTAL;
        const beeX = W * 0.5 + p * (W + BS * 2);
        const beeY = H * 0.5 + Math.sin(p * Math.PI) * (-50);
        if (BEE_IMG.complete && BEE_IMG.naturalWidth > 0) {
          ctx.save(); ctx.translate(beeX, beeY); ctx.scale(1, 1);
          ctx.drawImage(BEE_IMG, -BS/2, -BS/2, BS,
            Math.round(BS * BEE_IMG.naturalHeight / Math.max(BEE_IMG.naturalWidth, 1)));
          ctx.restore();
        }
        t++;
        return t <= TOTAL;
      }
    });
    ensureLoop();
  }

  /* ── POPRAWNA ODPOWIEDŹ: pszczółka leci WOLNO do kwiatu ──
     Wlatuje z przeciwnej strony niż kwiat, leci bezierową
     krzywą do pozycji kwiatu, na chwilę zatrzymuje się,
     po czym szybko wylatuje (i wtedy wywołuje onArrived).
     Kilka pszczółek może robić to naraz (np. przy wielu nutach). */
  function runBeeToFlower(flowerCX, flowerCY, fromRight, onArrived) {
    if (!kidMode) { setTimeout(onArrived, 0); return; }
    resize();
    const W  = canvas.width, H = canvas.height;
    const BS = 90;  /* rozmiar pszczółki na canvasie */

    /* Start: wlatuje z zewnątrz, po przeciwnej stronie niż kwiat */
    const startX = fromRight ? W + BS : -BS;
    const startY = H * 0.35 + Math.random() * H * 0.30;

    /* Punkt kontrolny łuku: góra-środek trasy */
    const ctrlX  = (startX + flowerCX) / 2;
    const ctrlY  = Math.min(startY, flowerCY) - H * 0.14;

    /* Wyjście: za krawędzią, po stronie kwiatu */
    const exitX  = fromRight ? -BS * 2 : W + BS * 2;

    /* Kierunek lotu (orientacja pszczółki) */
    const scaleX = fromRight ? 1 : -1;   /* leci w lewo lub w prawo */

    const ARRIVE  = 160;   /* klatka dotarcia do kwiatu (~2.7 s @ 60fps) */
    const HOVER   = 20;    /* chwila unoszenia się przy kwiatu */
    const DEPART  = 35;    /* szybkie odlecenie */
    const TOTAL   = ARRIVE + HOVER + DEPART;

    let t = 0, arrived = false;

    activeBees.push({
      step() {
        let bx, by;

        if (t <= ARRIVE) {
          /* Faza 1: powolny lot krzywą do kwiatu */
          const p = t / ARRIVE;
          const e = p < 0.5 ? 2*p*p : 1 - Math.pow(-2*p+2, 2) / 2; /* ease-in-out */
          bx = (1-e)*(1-e)*startX + 2*(1-e)*e*ctrlX + e*e*flowerCX;
          by = (1-e)*(1-e)*startY + 2*(1-e)*e*ctrlY + e*e*flowerCY;

        } else if (t <= ARRIVE + HOVER) {
          /* Faza 2: unoszenie przy kwiatu (drobne wibrowanie) */
          const phase = (t - ARRIVE) / HOVER;
          bx = flowerCX + Math.sin(phase * Math.PI * 4) * 5;
          by = flowerCY + Math.sin(phase * Math.PI * 6) * 4;

        } else {
          /* Faza 3: szybkie odlecenie + trigger kwiatu */
          const p  = (t - ARRIVE - HOVER) / DEPART;
          const e2 = p * p;              /* ease-in: przyspiesza */
          bx = flowerCX + (exitX - flowerCX) * e2;
          by = flowerCY;

          if (!arrived && p >= 0.12) {
            arrived = true;
            onArrived();              /* kwiatek wyrasta gdy pszcz. odlatuje */
          }
        }

        if (BEE_IMG.complete && BEE_IMG.naturalWidth > 0) {
          ctx.save(); ctx.translate(bx, by); ctx.scale(scaleX, 1);
          ctx.drawImage(BEE_IMG, -BS/2, -BS/2, BS,
            Math.round(BS * BEE_IMG.naturalHeight / Math.max(BEE_IMG.naturalWidth, 1)));
          ctx.restore();
        }

        t++;
        if (t <= TOTAL) return true;
        if (!arrived) onArrived();   /* fallback */
        return false;
      }
    });
    ensureLoop();
  }

  /* Eksportuj funkcje globalnie */
  window.runBeeAnim     = runBeeAnim;
  window.runBeeToFlower = runBeeToFlower;
  window.clearKidBees   = clearAllBees;
})();
