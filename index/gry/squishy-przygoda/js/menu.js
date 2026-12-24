/* Squishy Przygoda — ekran startowy (prawa autorskie → wybór postaci) i menu główne pod zębatką.
   © 2026 Łukasz Ganczarek, lekcjepianinagdynia.pl. Wszelkie prawa zastrzeżone. */
'use strict';
const SqMenu = (() => {
  const EXIT = '/#gry';
  const FIRST = ['C', 'D', 'E'];                            // na początku można być tylko jednym z tej trójki
  const start = $('#start');
  const me = () => ch(ST.kibic) || ch('C');

  /* ── Ekran startowy: 1) prawa autorskie, 2) wybór postaci, potem zostaje sama mapa ── */
  function step(n) {
    start.classList.remove('hidden', 'out');
    start.querySelectorAll('.st-step').forEach(s => s.classList.toggle('hidden', s.dataset.step !== String(n)));
  }
  function choose() {
    const other = !FIRST.includes(ST.kibic) && ch(ST.kibic);
    $('#stChars').innerHTML = FIRST.map(k => { const c = ch(k);
      return '<button class="st-char' + (k === ST.kibic && ST.seen.pick ? ' sel' : '') + '" data-k="' + k + '" style="--c:' + c.color + '"><img src="' + c.img + '" alt=""><b><i>' + k + '</i>' + esc(c.name) + '</b><small>' + esc(c.kind) + '</small></button>'; }).join('');
    $('#stOther').innerHTML = other ? '<button class="big-btn gray" id="stStay">Graj dalej jako ' + esc(other.name) + ' ▶</button>' : '';
    $('#stChars').querySelectorAll('.st-char').forEach(b => b.onclick = () => pick(b));
    if (other) $('#stStay').onclick = () => { SqAudio.pop(); enter(); };
    step(2);
  }
  let picked = false;
  function pick(b) {
    if (picked) return; picked = true;
    const k = b.dataset.k, c = ch(k);
    ST.kibic = k; ST.seen.pick = true; save(); renderHome();
    $('#stChars').classList.add('done'); b.classList.add('on');
    setPose(b.querySelector('img'), k, 'skacze');
    SqAudio.note(k, 0.8); say('Hura! Idziemy razem!', c);
    setTimeout(() => { picked = false; $('#stChars').classList.remove('done'); enter(); }, 1300);
  }
  function enter() {
    start.classList.add('out');
    setTimeout(() => { start.classList.add('hidden'); start.classList.remove('out'); if (!ST.seen.intro) startIntro(); }, 420);
  }
  $('#stGo').onclick = () => { SqAudio.pop(); choose(); };
  /* pasek wczytywania: gra rusza dopiero, gdy pobrało się wszystko (js/wczytaj.js) */
  function loading() {
    const p = Math.round(SqLoad.progress() * 100), ok = SqLoad.ready(), slow = !ok && SqLoad.stalled();
    $('#stBar').style.width = (ok ? 100 : p) + '%'; $('#stPct').textContent = slow ? 'Internet jest wolny. Można jeszcze poczekać albo zacząć teraz.' : 'Wczytywanie gry… ' + p + '%';
    $('#stLoad').classList.toggle('hidden', ok); $('#stGo').classList.toggle('hidden', !ok && !slow);
    if (!ok) setTimeout(loading, 150);
  }
  loading();

  /* ── Menu główne ── */
  const row = (id, icon, name, sub) => '<button class="mn-row" id="' + id + '"><span class="mn-ic">' + icon + '</span><span class="mn-tx"><b>' + name + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span></button>';
  function card(html) {
    stopTalk(); clearBubbles();
    return openOv('<div class="dlg menu">' + html + '</div>');
  }
  const back = '<div class="btns"><button class="big-btn gray" id="mnBack">← Wróć</button></div>';
  function open() {
    const c = me(), fs = document.documentElement.requestFullscreen;
    const box = card('<button class="mn-x" id="mnX" aria-label="Zamknij menu">✕</button><h2>Menu</h2>' +
      '<div class="mn-list">' +
      row('mnLook', '<img src="' + c.img + '" alt="">', 'Zmień wygląd postaci', 'Teraz grasz jako ' + esc(c.name)) +
      row('mnSet', '⚙️', 'Ustawienia', 'dźwięk, muzyka, mikrofon') +
      row('mnExit', '🚪', 'Wyjście z gry', 'Postęp zapisuje się sam') +
      '</div><div class="mn-stars"><img src="ui/gwiazdka.webp" alt="Gwiazdki:"> <b>' + totalStars() + '</b></div>' +
      '<div class="mn-more"><button id="mnTrain">Trening</button><button id="mnStory">Opowieść od początku</button>' + (fs ? '<button id="mnFs">' + (document.fullscreenElement ? 'Zamknij pełny ekran' : 'Pełny ekran') + '</button>' : '') + '<button id="mnLaw">Prawa autorskie</button></div>');
    const on = (id, f) => { const b = $(id); if (b) b.onclick = () => { SqAudio.pop(); f(); }; };
    on('#mnX', closeOv); on('#mnLook', look); on('#mnSet', openSettings); on('#mnExit', () => { location.href = EXIT; });
    on('#mnTrain', train); on('#mnStory', () => { closeOv(); startIntro(); }); on('#mnLaw', law);
    on('#mnFs', () => { closeOv(); const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); });
    return box;
  }
  /* wygląd postaci: wszyscy odkryci przyjaciele; pozostali jako cienie z podpowiedzią, jak ich zdobyć */
  function look() {
    const keys = SQ_ORDER.split('').concat(SQ_BONUS.map(b => b.key)), tot = totalStars();
    const box = card('<h2>Zmień wygląd postaci</h2><div class="lk-grid">' + keys.map(k => {
      const c = ch(k), has = hasChar(k), b = SQ_BONUS.find(x => x.key === k);
      const how = b ? '⭐ ' + Math.min(tot, b.stars) + '/' + b.stars : 'rozdział ' + (SQ_CHAPTERS.findIndex(x => x.notes.includes(k)) + 1);
      return '<button data-k="' + k + '" class="' + (k === ST.kibic ? 'sel' : '') + (has ? '' : ' locked') + '" aria-label="' + esc(has ? c.name : 'Jeszcze nieodkryta postać, ' + how) + '"><img src="' + c.img + '" alt=""><b>' + (has ? esc(c.name) : how) + '</b></button>';
    }).join('') + '</div>' + back);
    box.querySelectorAll('.lk-grid button').forEach(b => b.onclick = () => {
      const k = b.dataset.k;
      if (!hasChar(k)) { const f = SQ_BONUS.find(x => x.key === k); SqAudio.oops(); bubble(b, f ? 'Zbierz ' + f.stars + ' ⭐, a ktoś nowy dołączy!' : 'Ktoś się tu ukrywa… Szukaj go na górze!', 2200, { tag: 'bonus' }); return; }
      ST.kibic = k; save(); SqAudio.pop(); closeOv(); renderHome(); say(rnd(['Hura! Gramy razem!', 'Super! Idziemy!']), me());
    });
    $('#mnBack').onclick = () => { SqAudio.pop(); open(); };
  }
  /* trening: gry bez gwiazdek na mapie, z odkrytymi już zwierzątkami-nutami */
  function train() {
    const box = card('<h2>Trening</h2><div class="practice-list">' + ['pong', 'skakanka', 'guma'].map(g => { const ps = practiceStation(g), rec = ST.records && ST.records[ps.id];
      return '<button class="practice-item" data-g="' + g + '"><span class="pi-icon">' + btnIcon(g, SQ_GAMES[g].icon) + '</span><b>' + SQ_GAMES[g].title + '</b><small>' + (rec ? 'rekord: ' + rec : 'zagraj!') + '</small></button>'; }).join('') + '</div>' + back);
    box.querySelectorAll('.practice-item').forEach(b => b.onclick = () => { SqAudio.pop(); openStation(practiceStation(b.dataset.g)); });
    $('#mnBack').onclick = () => { SqAudio.pop(); open(); };
  }
  function law() {
    const box = card('<h2>Prawa autorskie</h2><div class="st-law">' + $('#stLaw').innerHTML + '</div>' + back);
    box.querySelectorAll('details').forEach(d => { d.open = true; });
    $('#mnBack').onclick = () => { SqAudio.pop(); open(); };
  }
  $('#btnMenu').onclick = () => { if (ovOpen || startOn()) return; SqAudio.pop(); open(); };
  ov.addEventListener('click', e => { if (e.target === ov && ov.querySelector('.menu')) closeOv(); });   // dotknięcie obok karty zamyka menu
  return { open, choose };
})();
