/* ══ Planista harmonii dla pasków ══
   Przed zadaniem komputer „czyta” całą melodię i układa pod nią akordy:
   - frazy (oddzielone kreską) dostają kadencje: w środku otwarte, na końcu linijki
     półkadencja albo tonika, na samym końcu G(7) → C,
   - akordy zmieniają się w rytmie taktów, nie co nutę: w środku taktu akord zwykle
     trwa (ta sama nuta = ten sam akord), a na początku nowego taktu przychodzi nowa
     funkcja — zawsze, gdy melodia powtarza tę samą nutę przez kreskę taktową,
   - tonika nie wraca co chwilę: zamiast niej często TVI (Am), TIII (Em), S (F), SII (Dm),
     a przed dominantą w kadencji bywa kwartsekstakord kadencyjny D64 (C/G → G),
   - oprócz zwykłych trójdźwięków pojawiają się septymy (G7, Dm7, Am7, Fmaj7…),
     dodane nony, Gsus4, dominanty poboczne (D7→G, A7→Dm, E7→Am, C7→F, H7→Em)
     i mollowa subdominanta (Fm→C),
   - powtórzona fraza zwykle dostaje te same akordy (czasem w innym przewrocie),
   - bas prowadzony płynnie (przewroty), a przy kadencjach bywają opóźnienia
     (4–3, 9–8), które rozwiązują się po chwili.
   Akord nigdy nie zawiera dźwięku o pół tonu od granej nuty, więc nic nie zgrzyta.
   Wynik jest trochę losowy — za każdym razem harmonia może wyjść inaczej. */
const SqHarm = (() => {
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, H: 11 };
  const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'B', 'H'];
  // [nazwa, pryma, składniki, poziom trudności, akord docelowy (dla dominant pobocznych)]
  const LIST = [
    ['C', 0, [0, 4, 7], 1], ['C64', 0, [0, 4, 7], 1], ['Cmaj7', 0, [0, 4, 7, 11], 2], ['Cadd9', 0, [0, 4, 7, 2], 2],
    ['Dm', 2, [2, 5, 9], 1], ['Dm7', 2, [2, 5, 9, 0], 2],
    ['Em', 4, [4, 7, 11], 1], ['Em7', 4, [4, 7, 11, 2], 2],
    ['F', 5, [5, 9, 0], 1], ['Fmaj7', 5, [5, 9, 0, 4], 2], ['Fadd9', 5, [5, 9, 0, 7], 3],
    ['G', 7, [7, 11, 2], 1], ['G7', 7, [7, 11, 2, 5], 1], ['Gsus4', 7, [7, 0, 2], 2],
    ['Am', 9, [9, 0, 4], 1], ['Am7', 9, [9, 0, 4, 7], 2],
    ['D7', 2, [2, 6, 9, 0], 2, 7], ['A7', 9, [9, 1, 4, 7], 2, 2], ['E7', 4, [4, 8, 11, 2], 2, 9],
    ['C7', 0, [0, 4, 7, 10], 3, 5], ['H7', 11, [11, 3, 6, 9], 3, 4],
    ['Fm', 5, [5, 8, 0], 3, 0],
  ].map(([name, root, pcs, lvl, target]) => ({ name, root, pcs, lvl, target, triad: pcs.slice(0, 3) }));
  const BY = {}; LIST.forEach(c => BY[c.name] = c);
  const isTonic = c => c && c.root === 0 && c.target === undefined && c.name !== 'C64';
  const isDom = c => c && c.root === 7 && c.target === undefined;
  const MINOR_TARGET = { 2: 'Dm', 9: 'Am', 4: 'Em' };   // dominanta poboczna → do jakiego akordu prowadzi
  // dobre następstwa (wg pryma): toniki, subdominanty, dominanty
  const GOOD = {
    0: { 5: 1, 9: 1.1, 7: .7, 2: .8, 4: .8 }, 2: { 7: 1.2, 4: .3, 5: .3, 9: .3 }, 4: { 9: 1.1, 5: .9, 0: .2, 2: .5 },
    5: { 7: 1, 0: .6, 2: .7, 4: .3, 9: .4 }, 7: { 0: 1, 9: 1, 5: .3, 4: .5 }, 9: { 2: 1, 5: 1, 4: .5, 7: .5, 0: .2 }, 11: { 4: 1, 0: .2 },
  };
  const isTargetOf = (sec, b) => sec.target !== undefined && b.root === sec.target && !b.target &&
    (MINOR_TARGET[sec.target] ? b.name.startsWith(MINOR_TARGET[sec.target]) : !b.name.startsWith(NAMES[sec.target] + 'm'));

  function emit(c, mel, passing) {             // jak akord pasuje do granej nuty (−Infinity = zgrzyt)
    let s = 0;
    for (const m of mel) {
      for (const p of c.pcs) { const d = Math.abs(p - m) % 12; if (d === 1 || d === 11) return -Infinity; }
      if (c.triad.includes(m)) s += (m === c.root ? 0.25 : m === c.triad[1] ? 0.2 : 0);
      else if (c.pcs.includes(m)) s += 0.05;     // nuta = septyma / nona akordu — ładny kolor
      else s -= passing ? 0.35 : 1.2;            // dźwięk obcy: w przejściu w środku taktu nie szkodzi
    }
    return s;
  }
  function trans(a, b, hold) {
    if (!a) return 0;
    if (a === b) return 0;                                                  // trzymanie akordu ocenia rytm harmonii
    if (a.name === 'C64') return isDom(b) && !b.name.includes('sus') ? 2.2 : -3;   // D64 → D
    if (b.name === 'C64') return ({ 5: 1, 2: 1, 9: .6, 4: .4 })[a.root] || (isTonic(a) ? -0.6 : -0.3);
    if (a.target !== undefined) return isTargetOf(a, b) ? 2.2 : -3;
    if (a.name === 'Fm') return b.name === 'C' || b.name === 'Cadd9' ? 1.6 : -2;
    if (a.name === 'Gsus4') return b.root === 7 && b !== a ? 1.3 : b.root === 0 ? 0.9 : a === b ? -0.5 : -1;
    if (a.root === b.root) return 0.35;                                   // np. G → G7 (ten sam akord, nowy kolor)
    if (b.target !== undefined || b.name === 'Fm') return 0.4;
    return (GOOD[a.root] && GOOD[a.root][b.root]) || -0.4;
  }
  // jedna fraza → najlepszy ciąg akordów (Viterbi); stan = (akord, ile razy już trzymany)
  function planPhrase(toks, prev, prevHold, opt) {
    const cands = LIST.filter(c => c.lvl <= opt.lvl);
    const H = 4, N = toks.length;
    let layer = new Map();
    layer.set(prev ? prev.name + '|' + Math.min(prevHold, H) : '-', { s: 0, c: prev, hold: prevHold, path: [] });
    toks.forEach((t, i) => {
      const mel = t.notes.map(n => PC[n]).filter(x => x !== undefined);
      const next = new Map();
      const last = i === N - 1;
      const m = (opt.meta && opt.meta[i]) || { bar: i === 0, half: false, same: false };
      const passing = !m.bar && !m.half && !t.long;
      for (const st of layer.values()) for (const c of cands) {
        let e = emit(c, mel, passing); if (e === -Infinity) continue;
        const hold = st.c === c ? st.hold + 1 : 0;
        let s = st.s + e + trans(st.c, c, st.hold) + (opt.noise() - 0.5) * opt.spice;
        if (c.lvl > 1) s -= opt.plain;                 // na łatwych poziomach częściej zwykłe trójdźwięki
        if (c.target !== undefined) s -= 0.6;          // dominanty poboczne rzadziej (mocniej „ciągną”)
        // rytm harmonii: zmiana na początku taktu, w środku taktu akord trwa
        if (st.c) {
          const change = st.c !== c;
          if (m.bar) s += change ? 0.4 : (m.same ? -4 : -1.6);          // nowy takt → nowa funkcja
          else if (m.half) s += change ? (m.same ? -2.5 : -0.5) : 0.2;
          else if (change) s -= m.same ? 3 : 1.8;                        // ta sama nuta w takcie → ten sam akord
        }
        if (isTonic(c) && st.c !== c && !(opt.start && i === 0) && !(last && opt.end === 'final')) {
          const dist = [];                                               // ostatnie różne akordy
          for (let k = st.path.length - 1; k >= 0 && dist.length < 2; k--) if (!dist.length || dist[dist.length - 1] !== st.path[k]) dist.push(st.path[k]);
          s -= 0.45 + 0.6 * dist.filter(n => isTonic(BY[n])).length;    // tonika nie co chwilę
        }
        if (c.name === 'C64') {                        // D64 tylko w kadencji na końcu linijki, i nie zawsze
          if (!opt.allow64 || opt.end === 'mid' || i < N - 4 || last) continue;
          s += 0.3 - 0.5 * st.path.slice(-2).filter(n => isTonic(BY[n])).length;
        }
        if (i === 0 && st.c === c) s -= 0.5;           // nowa fraza — raczej nowy akord
        if (t.long && st.c !== c) s += 0.2;
        if (opt.start && i === 0) s += c.name === 'C' ? 2 : c.name === 'Am' ? 0.6 : c.target !== undefined || c.name === 'Fm' ? -2 : -0.4;
        if (opt.anchor && opt.anchor[i] === c.name) s += 0.9;   // powtórka frazy: trzymaj się wcześniejszych akordów
        if (last) {
          if (opt.end === 'final') { if (c.name !== 'C') continue; s += 1; if (st.c && st.c.root === 7) s += 1.5; else if (st.c && (st.c.root === 5)) s += 0.8; }
          else if (opt.end === 'line') s += c.root === 7 && !c.target ? 0.9 : c.name === 'C' ? 0.7 : c.name === 'Am' ? 0.3 : -0.3;
          else s += (c.root === 7 || c.name === 'C') ? 0.3 : 0;
          if (c.target !== undefined || c.name === 'Fm' || c.name === 'Gsus4' || c.name === 'C64') s -= 3;   // fraza nie kończy się „w zawieszeniu” bez rozwiązania
        }
        if (opt.end === 'final' && i === N - 2 && c.root === 7) s += 0.6;
        const key = c.name + '|' + Math.min(hold, H);
        const old = next.get(key);
        if (!old || old.s < s) next.set(key, { s, c, hold, path: st.path.concat(c.name) });
      }
      if (!next.size) {                                // awaryjnie: trójdźwięk zawierający nutę albo C
        const c = LIST.find(c => c.lvl === 1 && mel.every(m => c.triad.includes(m))) || BY.C;
        for (const st of layer.values()) next.set(c.name + '|0', { s: st.s, c, hold: 0, path: st.path.concat(c.name) });
      }
      layer = next;
    });
    let best = null; for (const st of layer.values()) if (!best || st.s > best.s) best = st;
    return { names: best.path, last: best.c, hold: best.hold };
  }

  /* głosy: bas (oktawa wielka/mała) + górne głosy w okolicy oktawy razkreślnej,
     prowadzone najkrótszą drogą; czasem przewrót w basie, czasem opóźnienie */
  function voice(seq, opt) {
    let prevUp = [55, 60, 64], prevBass = 48;
    const out = [];
    seq.forEach((it, i) => {
      const c = BY[it.name], prev = i ? BY[seq[i - 1].name] : null;
      const mel = it.mel;
      const rootB = 36 + ((c.root - 36 % 12 + 12) % 12) + (c.root < 4 ? 12 : 0);   // E2…D#3
      let bass = rootB;
      const third = c.triad[1];
      const thirdB = [36, 48].map(o => o + third).filter(x => x >= 38 && x <= 54).sort((a, b) => Math.abs(a - prevBass) - Math.abs(b - prevBass))[0];
      const sameAsPrev = prev && prev.name === c.name;
      if (i === seq.length - 1 && !it.name.includes('sus')) bass = rootB;          // ostatni akord utworu w postaci zasadniczej
      else if (c.name === 'C64') bass = 43;                                       // kwartsekstakord: G w basie
      else if (sameAsPrev) bass = out[i - 1].bass;
      else if (c.name.includes('sus')) bass = rootB;
      else if (thirdB && Math.abs(thirdB - prevBass) <= 2 && Math.abs(rootB - prevBass) > 4 && opt.noise() < 0.65) bass = thirdB;   // płynny bas (przewrót)
      else if (it.invert && thirdB && !c.name.includes('sus')) bass = thirdB;
      else if (c.name === 'G7' && seq[i + 1] && seq[i + 1].name === 'C' && opt.noise() < 0.3) bass = 41;                         // G7 z septymą w basie → C
      // górne głosy: wszystkie składniki w zakresie 53–72, najbliżej poprzednich
      const pcs = c.pcs.length > 3 ? c.pcs : c.pcs;
      let bestV = null, bestD = 1e9;
      for (let base = 52; base <= 64; base++) {
        const v = pcs.map(p => { let m = base + ((p - base) % 12 + 12) % 12; return m; }).sort((a, b) => a - b);
        if (v[v.length - 1] > 74) continue;
        const d = v.reduce((a, m) => a + Math.min(...prevUp.map(q => Math.abs(q - m))), 0) + (v[0] < 55 ? 3 : 0);
        if (d < bestD) { bestD = d; bestV = v; }
      }
      // opóźnienie: przy zmianie akordu, gdy poprzedni akord przygotował dźwięk
      let sus = null;
      if (!sameAsPrev && prev && !c.target && !c.name.includes('sus') && c.name !== 'C64' && !(prev && prev.name === 'C64')) {
        const r = c.root, q3 = c.triad[1], susPc = (r + 5) % 12, ninePc = (r + 2) % 12;
        const near = (pc) => mel.some(m => { const d = Math.abs(m - pc) % 12; return d <= 1 || d >= 11; });
        const cad = it.cad;
        const i3 = bestV.findIndex(m => m % 12 === q3);
        const iR = bestV.findIndex((m, k) => m % 12 === r && k > 0);
        if (i3 >= 0 && prev.pcs.includes(susPc) && !near(susPc) && !near(q3) && opt.noise() < (cad ? 0.7 : 0.2) * opt.susP) {
          const from = bestV[i3] + (((susPc - q3) % 12 + 12) % 12); sus = { i: i3, from: from > bestV[i3] + 2 ? from - 12 : from };
        } else if (iR >= 0 && prev.pcs.includes(ninePc) && !near(ninePc) && !near(r) && opt.noise() < 0.15 * opt.susP) {
          sus = { i: iR, from: bestV[iR] + 2 };
        }
      }
      prevUp = bestV; prevBass = bass;
      out.push({ name: c.name, bass, up: bestV, sus, label: (c.name === 'C64' ? 'C' : c.name) + (bass % 12 !== c.root ? '/' + NAMES[bass % 12] : '') + (c.name === 'C64' ? ' (D64)' : '') + (sus ? ' (opóźnienie)' : '') });
    });
    return out;
  }

  /* lines: [[fraza: [tok]]]; level 1–3 (rozdział). Zwraca plan[li][ti] — zgodny z flatTokens(li). */
  function plan(lines, level, rand) {
    const noise = rand || Math.random;
    // spokojniej: ciekawe, ale bez mocno dysonujących barw (bez C7, H7, Fm, Fadd9), mniej septym i opóźnień
    const opt0 = { lvl: Math.max(1, Math.min(2, level)), noise,
      spice: level >= 3 ? 0.75 : level === 2 ? 0.6 : 0.45, plain: level >= 3 ? 0.45 : level === 2 ? 0.65 : 0.9, susP: level >= 2 ? 0.4 : 0.25 };
    // takty: krótka nuta = 1 miara, długa (z „-”) = 2; kreska „|” zaczyna nowy takt
    const segBeats = [];
    lines.forEach(line => line.forEach(ph => { if (line.length > 1) segBeats.push(ph.reduce((a, t) => a + (t.long ? 2 : 1), 0)); }));
    const meter = segBeats.filter(b => b === 3).length > segBeats.filter(b => b === 4).length ? 3 : 4;
    const metaOf = (ph, prevTok) => {
      let beat = 0, prev = prevTok;
      return ph.map(t => {
        const pos = beat % meter, sig = t.notes.join('+');
        const m = { bar: pos === 0, half: meter === 4 && pos === 2, same: !!prev && prev === sig };
        beat += t.long ? 2 : 1; prev = sig;
        return m;
      });
    };
    let prevSig = null;
    const seen = new Map();             // podpis frazy → akordy (powtórki)
    const flat = [];                    // [{name, mel, cad, li}]
    let prev = null, hold = 0;
    lines.forEach((line, li) => line.forEach((ph, pi) => {
      const sig = ph.map(t => t.notes.join('+') + (t.long ? '-' : '')).join(' ');
      const end = li === lines.length - 1 && pi === line.length - 1 ? 'final' : pi === line.length - 1 ? 'line' : 'mid';
      const opt = Object.assign({}, opt0, { end, start: li === 0 && pi === 0, allow64: noise() < 0.45, meta: metaOf(ph, prevSig) });
      prevSig = ph[ph.length - 1].notes.join('+');
      const old = seen.get(sig);
      let names;
      if (old && old.end === end && noise() < 0.75) names = old.names.slice();                 // dokładna powtórka
      else {
        if (old) opt.anchor = old.names;                                                      // powtórka z inną kadencją / wariant
        const r = planPhrase(ph, prev, hold, opt); names = r.names;
      }
      if (!old) seen.set(sig, { names, end });
      names.forEach((n, ti) => {
        const p = flat.length ? flat[flat.length - 1].name : null;
        hold = p === n ? hold + 1 : 0;
        flat.push({ name: n, mel: ph[ti].notes.map(x => PC[x]), cad: ti === names.length - 1 || ti === names.length - 2, li, invert: !!old && noise() < 0.3 });
      });
      prev = BY[names[names.length - 1]];
    }));
    const voiced = voice(flat, opt0);
    const res = lines.map(() => []);
    voiced.forEach((v, k) => res[flat[k].li].push(v));
    return res;
  }
  return { plan, BY };
})();
