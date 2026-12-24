/* Squishy Przygoda — wczytywanie wszystkiego PRZED grą: obrazki wszystkich zadań, postaci i opowieści oraz mapa 3D.
   Postęp pokazuje ekran startowy (js/menu.js); przycisk „Zaczynamy” pojawia się dopiero, gdy wszystko jest gotowe.
   Dodajesz nowy obrazek do gry albo zmieniasz mu „?v=” — popraw go też na tej liście (adres musi być ten sam). */
'use strict';
const SqLoad = (() => {
  const names = (dir, list, tail = '.webp') => list.split(' ').map(n => dir + n + tail);
  const FILES = [].concat(
    // zwierzątka we wszystkich pozach i przyjaciele za gwiazdki
    ...SQ_ORDER.split('').map(k => ['', '-skacze', '-leci', '-ups', '-mrug', '-dmucha', '-guma', '-kreci', '-spiewa', '-zdziwiony', '-smutny'].map(p => 'zwierzatka/' + k + p + '.webp' + SQ_IMGV)),
    SQ_BONUS.map(b => 'zwierzatka/' + b.key + '.webp'),
    names('ui/', 'guzik-rozowy guzik-niebieski gwiazdka gwiazdka-pusta klawisz-bialy klawisz-czarny kolowrotek-rama konfetti logo mikrofon paletka-bok paletka-pp pileczka pilka skrzydlo slupek stol-pp stolik-bok wajcha'),
    ['ui/tlo-kawaii.webp?v=2'],
    names('ui/ikony/', 'burza guma krzeselka linie lot1 lot2 lot3 paletka pianino pong skakanka staw tablet'),
    names('tla/', 'tlo-jeziorko tlo-laka tlo-las tlo-lot tlo-polanka tlo-staw tlo-trening tlo-burza-po'), names('tla/', 'tlo-burza tlo-burza-blysk', '.webp?v=2'),
    names('ui/kolejka/', '0 C D E F G A H', '.webp?v=7').map(u => u.replace('kolejka/', 'kolejka/krzeslo-')), ['ui/kolejka/lina.webp?v=2'],
    names('ui/kolejka/', 'lina lina-sople linka-u klamra dzwignia sople-duze choinka choinka-szyszki drzewo-snieg las slup pal ozdoby tlo-jazda tlo-stacja tlo-meta tlo-meta-szeroka widok-1 widok-2 widok-3'),
    names('ui/final/', 'pek-1 pek-2 pek-3 pek-4 pek-5 pek-6 pek-7 polowa-l polowa-r falka fontanna rynna-woda szczyt-suchy dym-klab dym-wybuch'),
    names('gora/spr/', 'chmurka-zla-cala chmurka-wesola-cala stacja-gora kwiatki'), ['gora/spr/zator-glazy.webp?v=3'],
    names('gora/spr/npc-', 'krowa koza jelen los', '.webp?v=1'),
    // obrazki opowieści: dokładnie te, które są w js/dane.js
    [...new Set((JSON.stringify(SQ_STORY).match(/gora\/sceny\/[\w-]+\.webp/g) || []))]);
  const LANES = 8, keep = [], again = new Set(), queue = FILES.slice();
  let done = 0, stamp = performance.now(), best = 0;
  function next() {
    const u = queue.shift(); if (!u) return;
    const im = new Image(); keep.push(im);                       // trzymane w pamięci, więc gra nie pobiera ich drugi raz
    im.onload = () => { done++; stamp = performance.now(); next(); };
    im.onerror = () => { if (again.has(u)) { done++; stamp = performance.now(); } else { again.add(u); queue.push(u); } next(); };   // błąd sieci: jeszcze jedna próba
    im.src = u;
  }
  for (let i = 0; i < LANES; i++) next();
  const fonts = { ok: !document.fonts }; if (document.fonts) document.fonts.load('900 16px Nunito').catch(() => {}).then(() => { fonts.ok = true; });
  const map = () => window.SqGora ? SqGora.progress() : window.SqGoraNoGL ? 1 : 0;
  return {
    files: FILES,
    progress() {                                                 // 0 → 1; pasek nigdy się nie cofa
      const p = Math.min(done / FILES.length * 0.5 + map() * 0.5, fonts.ok ? 1 : 0.99);
      if (p > best + 0.0005) { best = p; stamp = performance.now(); } return best;
    },
    ready: () => done >= FILES.length && map() >= 1 && fonts.ok,
    stalled: () => performance.now() - stamp > 25000,            // 25 s bez żadnego postępu: słaby internet
  };
})();
