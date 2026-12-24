/* „Miasto bez słów”: historia dla dwóch osób. Oczy widzą ślady liter, Uszy słyszą opis mieszkańca, a słowo wraca, gdy oboje powiedzą je na głos.
   Przebieg liczy gospodarz; gość wysyła {t:'fab'}. Pozostałe osoby w pokoju patrzą. */
window.stworzFabule=function(api){
'use strict';
const {$,el}=api,D=window.FABULA,G=()=>api.stan(),SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let klucz='',idGry=null,pisze=!SR,rozp=null,wyslane=false,notes=false,ostatni='';

/* ---------- przebieg, liczy gospodarz ---------- */
const wpisSlowa=s=>{const w=Object.values(window.SLOWKA).flat().find(x=>x[0]===s.es);return['A1',...(w||[s.es,s.pl,'o',s.op])]};
const obecnych=g=>g.imiona.map((_,i)=>i).filter(i=>g.imiona[i]!==null&&!(g.nieobecni||[]).includes(i));
function dobierz(g){ // para zostaje ta sama; brakujące miejsce zajmuje kolejna obecna osoba
  const tu=obecnych(g);g.para=g.para.filter(i=>g.imiona[i]!==undefined&&g.imiona[i]!==null);
  for(let k=0;k<2;k++)if(g.para[k]===undefined||!tu.includes(g.para[k])){const n=tu.find(i=>!g.para.includes(i));if(n!==undefined){const stary=g.para[k];g.para[k]=n;for(const p of ['powiedz','gotowi'])g[p]=g[p].filter(i=>i!==stary);delete g.wybor[stary]}}
  if(g.faza==='czeka'&&g.para.length===2)g.faza='wstep';
}
function nowa(baza,o){
  const g=Object.assign(baza,{slowa:D.slowa.map(wpisSlowa),para:(o.gracze||[]).slice(0,2),nr:0,faza:'czeka',powiedz:[],gotowi:[],wybor:{},litery:0,runda2:0,blad:0,kolej:[],traf:baza.imiona.map(()=>[])});
  dobierz(g);return g;
}
const faza=(g,f)=>{g.faza=f;g.powiedz=[];g.gotowi=[];g.wybor={};g.runda2=0};
const odslon=(s,n)=>{let i=0;return[...s.maska].map((c,k)=>c==='_'&&i++<n?s.es[k]:c).join('')};
const luk=s=>s.maska.split('_').length-1;
function odbierz(od,d){
  const g=G();if(!g||g.tryb!=='fabula'||d.f!==g.faza||d.nr!==g.nr||!g.para.includes(od))return;
  const oboje=l=>g.para.length===2&&g.para.every(i=>l.includes(i)),s=D.slowa[g.nr];
  if(d.co==='gotowe'&&(g.faza==='wstep'||g.faza==='wspomnienie')){
    if(!g.gotowi.includes(od))g.gotowi.push(od);
    if(oboje(g.gotowi)){
      if(g.faza==='wstep')faza(g,'slowo');
      else if(g.nr===4)faza(g,'rozmowa');else if(g.nr===D.slowa.length-1)faza(g,'wniosek');else{g.nr++;g.litery=0;faza(g,'slowo')}
    }
  }else if(d.co==='litera'&&g.faza==='slowo'){if(g.litery<luk(s))g.litery++;else return}
  else if(d.co==='mow'&&g.faza==='slowo'&&Array.isArray(d.teksty)){
    if(g.powiedz.includes(od))return;
    if(!d.teksty.slice(0,8).some(t=>typeof t==='string'&&api.pasuje(t.slice(0,80),s.es,'es')))g.blad={kto:od,t:String(d.teksty[0]||'').slice(0,40),n:(g.blad&&g.blad.n||0)+1};
    else{g.powiedz.push(od);if(oboje(g.powiedz)){g.kolej.push(g.nr);g.proby++;for(const i of g.para){(g.traf[i]=g.traf[i]||[]).push(g.nr);g.pkt[i]=(g.pkt[i]||0)+1}faza(g,'wspomnienie')}}
  }else if(d.co==='wybor'&&Number.isInteger(d.w)){
    if(g.faza==='rozmowa'){
      const r=D.rozmowa[g.runda2];if(!r||!r.odp[0][d.w])return;const dobrze=g.para[r.dobra[0]]===od&&r.dobra[1]===d.w;
      if(!dobrze)g.blad={kto:od,t:r.odp[g.para.indexOf(od)][d.w][0],n:(g.blad&&g.blad.n||0)+1};
      else if(g.runda2+1<D.rozmowa.length)g.runda2++;else{g.nr++;g.litery=0;faza(g,'slowo');g.blad={inf:1,n:(g.blad&&g.blad.n||0)+1}}
    }else if(g.faza==='wniosek'){
      const q=D.wnioski[g.runda2];if(!q||!q.odp[d.w])return;g.wybor[od]=d.w;const [a,b]=g.para.map(i=>g.wybor[i]);
      if(a!==undefined&&b!==undefined){g.wybor={};
        if(a!==b||a!==q.dobra)g.blad={wn:a!==b?'rozne':'zle',n:(g.blad&&g.blad.n||0)+1};
        else if(g.runda2+1<D.wnioski.length)g.runda2++;else faza(g,'sekret')}
    }else if(g.faza==='sekret'&&(d.w===0||d.w===1)&&g.wybor[od]===undefined){
      g.wybor[od]=d.w;const [a,b]=g.para.map(i=>g.wybor[i]);if(a!==undefined&&b!==undefined)g.faza='koniec'}
    else return;
  }else return;
  api.rozglos();
}

/* ---------- to urządzenie ---------- */
const zrob=(co,d)=>{const g=G(),m=Object.assign({co,f:g.faza,nr:g.nr},d);if(api.gosc())api.wyslij(Object.assign({t:'fab'},m));else odbierz(0,m)};
/* rola zmienia się po piątym słowie; -1 to widz */
const rola=g=>{const k=g.para.indexOf(api.ja());return k<0?-1:(k+(g.nr>4?1:0))%2}; // 0 Oczy, 1 Uszy
const guzik=(t,k,f)=>{const b=el('button',k,t);b.type='button';b.onclick=f;return b};
const dwa=(p,k='')=>{const d=el('div','fDwa '+k),b=el('b','',p[0]);b.lang='es';d.append(b,el('span','',p[1]));return d};
const druga=g=>api.nick(g.para.find(i=>i!==api.ja()));
const napisz=(t,k='')=>{const p=$('fabula').querySelector('.fStan');if(p){p.textContent=t;p.className='fStan '+k}};
function przestan(){const r=rozp;rozp=null;if(r){r.onresult=r.onerror=r.onend=null;try{r.abort()}catch(e){}api.Glos.odzyskaj()}}
function mow(teksty){if(wyslane)return;wyslane=true;przestan();setTimeout(()=>{wyslane=false},400);zrob('mow',{teksty})}
function sluchaj(){
  const cel=D.slowa[G().nr].es,b=$('fabula').querySelector('.fMow');przestan();if('speechSynthesis' in window)speechSynthesis.cancel();
  api.Glos.oddaj();const r=rozp=new SR();r.lang='es-ES';r.interimResults=true;r.maxAlternatives=5;r.continuous=false;if(b)b.disabled=true;napisz('Słucham… powiedz całe słowo po hiszpańsku.','slucha');
  const ponow=t=>{if(rozp===r){rozp=null;api.Glos.odzyskaj()}napisz(t);if(b)b.disabled=false};
  r.onresult=e=>{
    const w=e.results[e.results.length-1],t=[[...e.results].map(x=>x[0].transcript).join(' ').trim(),...[...w].map(x=>x.transcript.trim())].filter(Boolean);if(!t.length)return;
    const traf=t.find(x=>api.pasuje(x,cel,'es'));if(traf)mow([traf]);else if(w.isFinal){if(b)b.disabled=false;mow(t)}else napisz('„'+t[0]+'”','slucha');
  };
  r.onerror=e=>{if(rozp!==r)return;if(e.error==='no-speech'||e.error==='aborted')ponow('Nic nie słychać. Dotknij i powiedz jeszcze raz.');else{ponow('');pisze=true;poleMowy('Mikrofon nie rozpoznaje tu słów, więc wpisz słowo.')}};
  r.onend=()=>{if(rozp===r)ponow('Nic nie słychać. Dotknij i powiedz jeszcze raz.')};
  try{r.start()}catch(e){ponow('Dotknij i powiedz jeszcze raz.')}
}
function poleMowy(opis){
  const p=$('fabula').querySelector('.fPole');if(!p)return;const st=el('p','fStan',opis||'');st.setAttribute('role','status');
  if(pisze){
    const f=el('form','mPisz'),i=el('input');i.lang='es';i.autocomplete='off';i.autocapitalize='off';i.spellcheck=false;i.maxLength=60;i.placeholder='Słowo po hiszpańsku';i.setAttribute('aria-label','Słowo po hiszpańsku');f.append(i,el('button','glowny','Sprawdź'));
    f.onsubmit=e=>{e.preventDefault();if(i.value.trim())mow([i.value.trim()])};p.replaceChildren(f);if(SR)p.append(guzik('Wolę mówić','tekstowy',()=>{pisze=false;poleMowy()}));p.append(st);
  }else p.replaceChildren(guzik('🎤 Powiedz słowo','glowny fMow',sluchaj),guzik('Wolę napisać','tekstowy',()=>{pisze=true;poleMowy();p.querySelector('input').focus({preventScroll:true})}),st);
}

/* ---------- widok ---------- */
function scena(g,r,znane){
  const s=D.slowa[g.nr],npc=window.SWIAT_NPC.find(n=>n[0]===s.kto),q=el('div','fScena'),dom=el('div','fDom'),dach=el('div','fDach'),szyld=el('div','fSzyld'),rzecz=el('div','fRzecz'+(znane?' jest':''),znane?s.e:'?');
  q.style.setProperty('--sciana',s.kol);q.style.setProperty('--szary',1-g.kolej.length/D.slowa.length);
  const kto=el('div','fKto');kto.append(api.rysunek(window.SWIAT_SQ.npc[s.kto]),el('i','',npc[2]));
  const m=el('p','fMiejsce');const mb=el('b','',s.m[0]);mb.lang='es';m.append(mb,` · ${s.m[1]}`);
  szyld.lang='es';dom.append(dach,el('div','fOkno'),el('div','fDrzwi'),el('div','fOkno'));q.append(el('div','fNiebo'),dom,szyld,el('div','fBruk'),kto,rzecz,m);
  const d=el('div','fDymek');
  if(znane)d.append(dwa([`¡${s.es[0].toUpperCase()+s.es.slice(1)}!`,g.slowa[g.nr][2]]));
  else if(r===1)d.append(dwa(s.opis));else d.append(el('b','','… … …'),el('span','',r?'Nie słychać słów.':`Nie słyszysz słów. Zapytaj, co słyszy ${druga(g)}.`));
  q.append(d);return q;
}
function rysujSzyld(g,r,znane){
  const s=D.slowa[g.nr],z=$('fabula').querySelector('.fSzyld');if(!z)return;
  const t=znane?s.es:r===0?odslon(s,g.litery):'';z.textContent=t.replace(/_/g,'＿');z.className='fSzyld'+(znane?' jest':t?' slad':'');z.setAttribute('aria-label',znane?s.es:t?'Ślad liter: '+t.replace(/_/g,' brak '):'Pusty szyld');
}
/* notes: tylko to, co widziała albo słyszała ta osoba */
function notesik(g){
  const k=g.para.indexOf(api.ja()),u=el('ul','fNotes');
  for(const n of g.kolej){if(n===g.nr&&g.faza==='slowo')continue;const s=D.slowa[n],r=(k+(n>4?1:0))%2,li=el('li');li.append(el('strong','',(r?'👂 ':'👁️ ')+s.m[1]),dwa(r?s.wsp:s.slad));u.append(li)}
  return u;
}
function przyciskNotesu(g,dol){
  if(!g.kolej.length||rola(g)<0)return;const b=guzik(notes?'📓 Zamknij notes':'📓 Mój notes','drugi fNotesB',()=>{notes=!notes;klucz='';rysuj()});b.setAttribute('aria-expanded',notes);dol.append(b);if(notes)dol.append(notesik(g));
}
function karta(...t){const k=el('div','fKarta');k.append(...t);return k}
const ROLE=[['👁️ Oczy','Widzisz ślady liter na szyldach, ale mieszkańcy mówią do Ciebie niezrozumiale.'],['👂 Uszy','Słyszysz, co mówią mieszkańcy, ale szyldy są dla Ciebie puste.']];
function przyciskGlosu(){const b=guzik('','drugi fGlos',()=>api.Glos.przelacz());return b}
function rysuj(){
  const g=G(),root=$('fabula'),ja=api.ja(),nowaGra=idGry!==g.id;
  if(nowaGra){idGry=g.id;klucz='';notes=false;ostatni=JSON.stringify(g.blad);api.nowyEkran();$('lista').textContent='';g.kolej.slice(0,g.faza==='wspomnienie'?-1:undefined).forEach(x=>$('lista').prepend(api.wpis(x)))}
  const r=rola(g),znane=g.faza==='wspomnienie',moje=g.powiedz.includes(ja)||g.gotowi.includes(ja),k=[g.id,g.nr,g.faza,g.runda2,r,moje,g.faza==='wniosek'||g.faza==='sekret'?g.wybor[ja]:'',g.para.join()].join(':'),zmiana=k!==klucz;root.dataset.faza=g.faza;
  if(zmiana){
    const wczesniej=klucz;let swieto=false;klucz=k;wyslane=false;przestan();
    const gora=el('div','fGora'),post=el('ol','fPostep');post.setAttribute('aria-label',`Przywrócone słowa: ${g.kolej.length} z ${D.slowa.length}`);D.slowa.forEach((s,i)=>post.append(el('li',g.kolej.includes(i)?'jest':i===g.nr?'teraz':'',g.kolej.includes(i)?s.e:'')));
    gora.append(post);if(r>=0&&!['czeka','wstep','koniec'].includes(g.faza))gora.append(el('b','fRola',ROLE[r][0]));else if(r<0&&g.para.length===2)gora.append(el('b','fRola','Patrzysz'));
    const dol=el('div','fDol'),czesci=[gora];
    if(g.faza==='czeka')czesci.push(karta(el('h2','','Miasto bez słów'),el('p','','To historia dla dwóch osób. Druga osoba jest potrzebna, bo każda zna tylko połowę zagadki.'),el('p','','Wyjdź do ustawień, wybierz „Graj z innymi” i wyślij link.')));
    else if(g.faza==='wstep'){
      const o=el('p','fStan');o.setAttribute('role','status');
      const w=karta(el('h2','','Miasto bez słów'),el('p','fRozdz','Rozdział 1: Puste szyldy'),el('p','','Rano z Villaluny zniknęły wszystkie napisy. Mieszkańcy pamiętają, do czego służą rzeczy, ale nie wiedzą, jak się nazywają. Tylko Wy umiecie przywrócić słowa.'));
      if(r>=0){const b=el('div','fRolaOpis');b.append(el('strong','','Twoja rola: '+ROLE[r][0]),el('p','',ROLE[r][1]),el('p','',`Mów, co widzisz lub słyszysz: ${druga(g)} zna drugą połowę. Gdy odgadniecie słowo, oboje powiedzcie je na głos.`));
        w.append(b,przyciskGlosu(),el('p','podpis fGlosOpis'),guzik(moje?'Czekam…':'Gotowe, zaczynamy','glowny fGotowe',()=>zrob('gotowe')),o,el('p','podpis','Rozmowa idzie prosto między Waszymi urządzeniami i nie jest nagrywana. Hiszpańskie słowa rozpoznaje usługa Twojej przeglądarki (na przykład Google albo Apple).'));w.querySelector('.fGotowe').disabled=moje}
      czesci.push(w);
    }else if(g.faza==='slowo'||znane){
      czesci.push(scena(g,r,znane),dol);
      if(znane){
        const s=D.slowa[g.nr];
        if(r>=0){dol.append(el('p','fTytul',r?'👂 Mieszkaniec coś sobie przypomina. Słyszysz to tylko Ty:':'👁️ Na odzyskanym szyldzie widzisz coś, czego nie widzi druga osoba:'),dwa(r?s.wsp:s.slad,'fSekret'));
          const b=guzik(moje?'Czekam…':'Opowiedziane, idziemy dalej','glowny fGotowe',()=>zrob('gotowe'));b.disabled=moje;dol.append(b)}
        const st=el('p','fStan');st.setAttribute('role','status');dol.append(st);
        if(wczesniej){const li=api.wpis(g.nr);li.classList.add('nowe');$('lista').prepend(li);$('glos').textContent=`${s.es}: ${g.slowa[g.nr][2]}`;if(r>=0){api.Dzwiek.para(Math.min(5,1+g.nr%5));swieto=true;api.zapiszWynik(g.nr,true,0)}}else if(nowaGra)$('lista').prepend(api.wpis(g.nr));
      }else if(r>=0){
        dol.append(el('p','fTytul',r?'Opowiedz drugiej osobie, o czym mówi mieszkaniec.':'Powiedz drugiej osobie, jakie litery widzisz.'));
        if(moje)dol.append(el('p','fStan'));else dol.append(el('div','fPole'));
        dol.append(guzik('💡 Odsłoń literę','tekstowy fLitera',()=>zrob('litera')));
      }else dol.append(el('p','fStan'));
      przyciskNotesu(g,dol);
    }else if(g.faza==='rozmowa'){
      const q=D.rozmowa[g.runda2],w=el('div','fRozmowa'),kto=el('div','fKto');kto.append(api.rysunek(window.SWIAT_SQ.npc.ines),el('i','','Inés'));const d=el('div','fDymek');d.append(dwa(q.q));w.append(kto,d);czesci.push(w,dol);
      if(r>=0){dol.append(el('p','fTytul','Macie razem cztery odpowiedzi, a pasuje jedna. Przeczytajcie je sobie i niech wybierze osoba, która ją ma.'));q.odp[g.para.indexOf(ja)].forEach((o,i)=>{const b=guzik('','fOdp',()=>zrob('wybor',{w:i}));b.append(dwa(o));dol.append(b)})}
      const st=el('p','fStan');st.setAttribute('role','status');dol.append(st);
    }else if(g.faza==='wniosek'){
      const q=D.wnioski[g.runda2];czesci.push(dol);dol.append(el('h2','',q.q),el('p','fTytul','Porównajcie notesy i wybierzcie to samo.'));
      if(r>=0)q.odp.forEach((o,i)=>{const b=guzik(o,'fOdp'+(g.wybor[ja]===i?' moja':''),()=>zrob('wybor',{w:i}));dol.append(b)});const st=el('p','fStan');st.setAttribute('role','status');dol.append(st);if(nowaGra||g.runda2===0&&!wczesniej.includes(':wniosek:'))notes=true;przyciskNotesu(g,dol);
    }else if(g.faza==='sekret'){
      const t=el('div','fTablica','A');t.lang='es';const w=karta(t,el('p','','Na rynku stoi ostatnia tablica. Nikt jej nie dotykał, a pojawia się na niej jedna litera. Farba jest jeszcze mokra.'));
      if(r>=0){w.append(el('p','fTytul','Wybierz w tajemnicy. Nie mów drugiej osobie.'));['Zostaw literę','Zetrzyj literę'].forEach((o,i)=>{const b=guzik(o,'fOdp'+(g.wybor[ja]===i?' moja':''),()=>zrob('wybor',{w:i}));b.disabled=g.wybor[ja]!==undefined;w.append(b)})}
      w.append(el('p','fStan'));czesci.push(w);
    }else czesci.push(koniec(g,r));
    root.replaceChildren(...czesci);if(swieto)api.odlamki(root.querySelector('.fScena'),16);if(root.querySelector('.fPole'))poleMowy();if(wczesniej&&!moje)root.scrollTop=0;
    if(g.faza==='koniec'&&wczesniej)api.Dzwiek.koniec();
  }
  if(g.faza==='slowo'||znane){rysujSzyld(g,r,znane);const l=root.querySelector('.fLitera');if(l)l.disabled=g.litery>=luk(D.slowa[g.nr])}
  // to, co robi druga osoba, zmienia tylko podpis, żeby nie przerywać mówienia ani pisania
  if(!rozp&&g.para.length===2){
    const inna=g.para.find(i=>i!==ja),n=api.nick(inna);let t=null;
    if(r<0)t=`Historię prowadzą: ${g.para.map(api.nick).join(' i ')}.`;
    else if(g.faza==='wstep'||znane)t=moje?`Czekamy na osobę: ${n}.`:g.gotowi.includes(inna)?`${n}: gotowe.`:'';
    else if(g.faza==='slowo')t=moje?`Dobrze! Teraz to samo słowo mówi ${n}.`:g.powiedz.includes(inna)?`${n} już zna słowo. Teraz Ty.`:null;
    else if(g.faza==='wniosek')t=g.wybor[ja]!==undefined?`Czekamy na odpowiedź: ${n}.`:'';
    else if(g.faza==='sekret')t=g.wybor[ja]!==undefined?'Wybór zapisany. Czekamy na drugą osobę.':'';
    if(t)napisz(t);
    const b=JSON.stringify(g.blad);
    if(b!==ostatni){ostatni=b;const e=g.blad;if(e&&r>=0){
      if(e.inf)napisz(`Inés: ${D.poRozmowie[0]} (${D.poRozmowie[1]}) Teraz zamieniacie się rolami!`);
      else if(e.wn){napisz(e.wn==='rozne'?'Macie różne odpowiedzi. Porozmawiajcie i wybierzcie jeszcze raz.':'Coś tu nie pasuje. Zajrzyjcie do notesów.');api.Dzwiek.pudlo()}
      else if(g.faza==='rozmowa')napisz(`„${e.t}” Inés: ${D.nie[0]} (${D.nie[1]})`),e.kto===ja&&api.Dzwiek.pudlo();
      else if(e.kto===ja){napisz(e.t?`Słychać „${e.t}”. To jeszcze nie to słowo.`:'To jeszcze nie to słowo.');api.Dzwiek.pudlo()}else if(!moje)napisz(`${n} próbuje: „${e.t}”. To jeszcze nie to.`)}}
  }
  glosZmiana();
  $('wynik').replaceChildren(...[ja,...api.inni()].map(i=>api.gracz(i,api.nick(i),'gracz '+(i===ja?'ja':'on'))));
  $('reakcje').hidden=g.imiona.length<2;$('odliczanie').hidden=true;api.rysujPropozycje();$('pusto').hidden=g.kolej.length>0;
  if(nowaGra)uloz();
}
function koniec(g,r){
  const [a,b]=g.para.map(i=>g.wybor[i]),f=a!==b?D.finaly.roznie:a?D.finaly.zetrzyj:D.finaly.zostaw,m=r<0?0:g.wybor[api.ja()],t=el('div','fTablica'+(a!==b&&m?' pusta':''),a===b?a?'A':'Al':m?'':'A');
  const k=karta(t,el('h2','',f.t),...(f.moje?f.moje[m]:[]).map(x=>el('p','',x)),...f.p.map(x=>el('p','',x)),el('p','fRozdz','Koniec rozdziału 1. Wiecie już, że wszystkie szyldy malowała jedna osoba i że miasteczko na kogoś czekało.'));
  if(r>=0)api.trwale('fabula',{rozdzial:1,wybor:m,razem:a===b});
  k.append(guzik('Zagraj rozdział jeszcze raz','glowny',()=>api.zagraj('fabula')));if(g.zeSwiata)k.append(guzik('Wróć do świata','drugi',()=>$('doSwiata').click()));return k;
}
/* przycisk rozmowy we wstępie i jego opis */
function glosZmiana(){
  const g=G(),b=$('fabula').querySelector('.fGlos'),o=$('fabula').querySelector('.fGlosOpis');if(!b||!g)return;const gl=api.Glos,inna=g.para.find(i=>i!==api.ja()),s=gl.stan(inna);
  b.hidden=!gl.moze();b.disabled=gl.trwa();b.textContent=gl.wlaczony()?'🎙️ Wyłącz rozmowę':'🎙️ Włącz rozmowę głosową';
  o.textContent=gl.blad()||(gl.wlaczony()?s==='slychac'?`Słyszycie się z: ${api.nick(inna)}.`:s==='czeka'?'Łączę rozmowę…':`Czekam, aż ${api.nick(inna)} też włączy rozmowę.`:s?`${api.nick(inna)} czeka na rozmowę.`:'Jeśli siedzicie obok siebie, rozmowa w grze nie jest potrzebna. Osobno najlepiej grać w słuchawkach.');
}
function uloz(){const r=$('fabula'),t=r.getBoundingClientRect().top+window.scrollY;r.style.height=Math.max(460,Math.min(800,window.innerHeight-t-12))+'px'}
function stop(){przestan();idGry=null;klucz=''}
return {nowa,tik(){},odbierz,rysuj,uloz,stop,glosZmiana,mowi:()=>!!rozp,
  doszla(){const g=G();dobierz(g)},sprawdz(){const g=G();dobierz(g)}};
};
