/* Powiedz słowo: na przemian zdjęcie z polską nazwą (mówi się po hiszpańsku) i hiszpańskie słowo (mówi się po polsku).
   Kto pierwszy naciśnie „Wiem!”, ma głos. Gdy nie trafi, głos dostaje następna osoba z kolejki.
   Mowę rozpoznaje przeglądarka osoby, która mówi; gospodarz sprawdza tekst. Bez mikrofonu odpowiedź można wpisać. */
window.stworzMowe=function(api){
'use strict';
const {$,el,losuj,tasuj}=api,G=()=>api.stan(),SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const NA_WYNIK=14,NA_MOWE=15,PROB=2,ZBIORKA=350;
let idGry=null,klucz='',faza='',od=0,ileProb=0,zbiorka=0,zegarBota=0,pisze=!SR,rozp=null,klikniete='',wyslane=false;

/* ---------- porównywanie tego, co usłyszano, ze słowem ---------- */
const bezZnakow=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
/* zapis upraszcza się do brzmienia: b/v, nieme h, z/c/s, ll/y albo ó/u, rz/ż, ch/h */
function brzmienie(t,jez){
  t=String(t).toLowerCase();
  t=jez==='es'?bezZnakow(t).replace(/ch/g,'x').replace(/h/g,'').replace(/ll/g,'y').replace(/v/g,'b').replace(/qu(?=[ei])/g,'k').replace(/gu(?=[ei])/g,'g').replace(/g(?=[ei])/g,'j').replace(/z|c(?=[ei])/g,'s').replace(/c/g,'k')
    :bezZnakow(t.replace(/ł/g,'l').replace(/ó/g,'u')).replace(/rz/g,'z').replace(/ch/g,'h');
  return t.replace(/[^a-z0-9 ]+/g,' ').replace(/([a-z])\1/g,'$1').replace(/\s+/g,' ').trim();
}
const RODZAJNIK=/^(el|la|los|las|un|una|lo) /;
const warianty=(t,jez)=>{const b=t.replace(/\([^)]*\)/g,' ');return[...new Set([b,...b.split(/[,\/]/)].map(x=>{x=x.trim().toLowerCase();return brzmienie(jez==='es'?x.replace(RODZAJNIK,''):x,jez)}).filter(Boolean))]};
function odleglosc(a,b){let w=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++)n[j]=Math.min(w[j]+1,n[j-1]+1,w[j-1]+(a[i-1]!==b[j-1]));w=n}return w[b.length]}
const slownik={};
const inneSlowa=jez=>slownik[jez]=slownik[jez]||new Set(Object.values(window.SLOWKA).flat().flatMap(w=>warianty(w[jez==='es'?0:1],jez)));
function pasuje(tekst,cel,jez){
  const s=brzmienie(tekst,jez),slowa=s.split(' '),cele=warianty(cel,jez);if(!s||slowa.length>10)return false;
  for(const c of cele){
    if((' '+s+' ').includes(' '+c+' '))return true;
    const sklej=c.replace(/ /g,'');if(s.replace(/ /g,'')===sklej||brzmienie(String(tekst).toLowerCase().trim().replace(RODZAJNIK,''),jez).replace(/ /g,'')===sklej)return true;
    // drobna pomyłka rozpoznawania w dłuższym słowie, o ile nie wyszło z tego inne słowo z listy
    const luz=c.length<6?0:c.length<11?1:2,n=c.split(' ').length;
    if(luz)for(let i=0;i+n<=slowa.length;i++){const okno=slowa.slice(i,i+n).join(' ');if(!inneSlowa(jez).has(okno)&&odleglosc(okno,c)<=luz)return true}
  }
  return false;
}
const jezyk=p=>p.kier==='es'?'es':'pl',cel=(g,p)=>g.slowa[p.s][p.kier==='es'?1:2];

/* ---------- przebieg gry, liczy gospodarz ---------- */
function nowa(baza){
  if(baza.imiona.length<2){baza.bot=true;baza.imiona=[baza.imiona[0],'Luis'];baza.postacie=[baza.postacie[0],'@👨‍🏫'];baza.pkt=[0,0]}
  // co drugie pytanie w drugą stronę
  const pierwsze=losuj(2);
  return Object.assign(baza,{pyt:baza.slowa.map((_,s)=>({s,kier:(s+pierwsze)%2?'pl':'es'})),nr:0,faza:'start',czas:0,zostalo:0,kolej:[],gotowi:baza.bot?[1]:[],
    zgl:[],mowca:null,uzyte:{},proba:[],kto:null,zdobyte:0,traf:baza.imiona.map(()=>[]),serie:baza.imiona.map(()=>0)});
}
const limit=g=>g.sek+5;
function tik(){
  const g=G();if(!g||g.faza==='koniec'||g.faza==='start')return;
  api.zegar(()=>{
    const g=G();if(!g||g.tryb!=='mowa')return;
    if(api.gotowe()){
      g.czas--;
      if(g.faza==='gotow'&&g.czas<=0)pytaj(limit(g));
      else if(g.faza==='pyt'&&g.czas<=0){if(g.zgl.length)oddajGlos();else return ocen(null)}
      else if(g.faza==='mowi'&&g.czas<=0){if(pudlo(g.mowca,''))return}
      else if(g.faza==='wynik'&&g.czas<=0)return nastepne();
      else api.rozglos();
    }
    tik();
  },1000);
}
function pytaj(czas){const g=G();g.faza='pyt';g.mowca=null;g.czas=Math.max(5,czas);api.rozglos();botuj()}
const maSzanse=(g,i)=>(g.uzyte[i]||0)<PROB;
function zglos(kto,d){
  const g=G();if(!g||g.tryb!=='mowa'||g.faza!=='pyt'&&g.faza!=='mowi'||d.nr!==g.nr||!Number.isFinite(d.ms)||g.mowca===kto||g.zgl.some(z=>z.kto===kto)||!maSzanse(g,kto)||!api.obecni().includes(kto))return;
  g.zgl.push({kto,ms:Math.max(0,d.ms)});
  // chwila na zgłoszenia, które są jeszcze w drodze: liczy się czas naciśnięcia, nie szybkość łącza
  if(g.faza==='pyt'){if(g.zgl.length===1){const id=g.id,nr=g.nr;clearTimeout(zbiorka);zbiorka=setTimeout(()=>{const n=G();if(n&&n.id===id&&n.nr===nr&&n.faza==='pyt'&&n.zgl.length){n.zgl.sort((a,b)=>a.ms-b.ms);oddajGlos();tik()}},ZBIORKA)}}
  else api.rozglos();
}
/* zwraca true, gdy runda się skończyła */
function oddajGlos(){
  const g=G(),tu=api.obecni();clearTimeout(zbiorka);if(g.faza==='pyt')g.zostalo=g.czas;
  let z;do z=g.zgl.shift();while(z&&!tu.includes(z.kto));
  if(z){g.faza='mowi';g.mowca=z.kto;g.czas=NA_MOWE;api.rozglos();if(g.bot&&z.kto===1)botMowi();return false}
  if(tu.some(i=>maSzanse(g,i)&&!(g.bot&&i===1&&g.uzyte[1]))){pytaj(g.zostalo);return false}
  ocen(null);return true;
}
function pudlo(kto,t){const g=G();g.uzyte[kto]=(g.uzyte[kto]||0)+1;g.proba.push({kto,t,ok:false});return oddajGlos()}
function probuj(kto,d){
  const g=G();if(!g||g.tryb!=='mowa'||g.faza!=='mowi'||d.nr!==g.nr||g.mowca!==kto||!Array.isArray(d.teksty))return;
  const t=d.teksty.filter(x=>typeof x==='string').slice(0,6).map(x=>x.slice(0,120)),p=g.pyt[g.nr],ok=t.find(x=>pasuje(x,cel(g,p),jezyk(p)));
  if(ok!==undefined){g.proba.push({kto,t:ok,ok:true});ocen(kto)}else if(!pudlo(kto,t[0]||''))tik();
}
function ocen(kto){
  const g=G();if(!g||g.faza!=='pyt'&&g.faza!=='mowi')return;clearTimeout(zbiorka);clearTimeout(zegarBota);
  const s=g.pyt[g.nr].s,pudla=g.proba.filter(x=>!x.ok).length;g.kto=kto;g.zdobyte=0;
  g.serie=g.serie.map((n,i)=>i===kto?(n||0)+1:0);
  if(kto!==null){g.zdobyte=Math.max(400,1000-200*pudla)+100*Math.min(5,g.serie[kto]-1);g.pkt[kto]+=g.zdobyte;g.traf[kto].push(s)}
  g.kolej.push(s);g.proby++;g.faza='wynik';g.mowca=null;g.zgl=[];g.czas=NA_WYNIK;g.gotowi=g.bot?[1]:[];api.rozglos();tik();
}
function nastepne(){
  const g=G();if(g.nr+1>=g.pyt.length){g.faza='koniec';return api.rozglos()}
  Object.assign(g,{nr:g.nr+1,faza:'gotow',czas:2,zgl:[],mowca:null,uzyte:{},proba:[],kto:null,gotowi:[]});api.rozglos();tik();
}
/* wszyscy gotowi albo osoba przy głosie wyszła */
function sprawdz(){
  const g=G(),tu=api.obecni();if(!g||g.tryb!=='mowa')return false;
  if(g.faza==='start'&&tu.every(i=>g.gotowi.includes(i))){g.faza='gotow';g.czas=2;g.gotowi=[];api.rozglos();tik();return true}
  if(g.faza==='wynik'&&tu.every(i=>g.gotowi.includes(i))){nastepne();return true}
  if(g.faza==='mowi'&&!tu.includes(g.mowca)){if(!oddajGlos())tik();return true}
  return false;
}
function dalej(kto){const g=G();if(!g||g.tryb!=='mowa'||g.faza!=='wynik'&&g.faza!=='start'||g.gotowi.includes(kto))return;g.gotowi.push(kto);if(!sprawdz())api.rozglos()}
function odbierz(kto,d){if(d.co==='zglos')zglos(kto,d);else if(d.co==='probuj')probuj(kto,d)}
/* Luis, przeciwnik w grze solo: daje czas do namysłu i czasem się myli */
function botuj(){
  const g=G();clearTimeout(zegarBota);if(!g||!g.bot||g.faza!=='pyt'||g.uzyte[1])return;const id=g.id,nr=g.nr;
  zegarBota=setTimeout(()=>{const n=G();if(n&&n.id===id&&n.nr===nr&&n.faza==='pyt')zglos(1,{nr,ms:1e6})},(.6+Math.random()*.35)*g.czas*1000);
}
function botMowi(){
  const g=G(),p=g.pyt[g.nr],k=p.kier==='es'?1:2,dobrze=Math.random()<.6,id=g.id,nr=g.nr;let t=g.slowa[p.s][k];if(!dobrze)t=(tasuj(g.slowa.filter((_,i)=>i!==p.s))[0]||['','no lo sé','nie wiem'])[k];
  zegarBota=setTimeout(()=>{const n=G();if(n&&n.id===id&&n.nr===nr)probuj(1,{nr,teksty:[t.replace(/\s*\([^)]*\)/g,'')]})},2200);
}

/* ---------- to urządzenie: przycisk, mikrofon, pisanie ---------- */
const doGospodarza=(co,d)=>{const m=Object.assign({co,nr:G().nr},d);if(api.gosc())api.wyslij(Object.assign({t:'mowa'},m));else odbierz(0,m)};
const kliknijDalej=()=>{if(api.gosc())api.wyslij({t:'dalej'});else dalej(0)};
function wiem(){
  const g=G(),ja=api.ja();if(!g||g.tryb!=='mowa'||g.faza!=='pyt'&&g.faza!=='mowi'||g.mowca===ja||!maSzanse(g,ja)||g.zgl.some(z=>z.kto===ja)||klikniete===klucz)return;
  klikniete=klucz;api.Dzwiek.gra([76],.06);doGospodarza('zglos',{ms:performance.now()-od});przyciski();
}
function odpowiedzialem(teksty){if(wyslane)return;wyslane=true;przestan();doGospodarza('probuj',{teksty})}
function przestan(){const r=rozp;rozp=null;if(r){r.onresult=r.onerror=r.onend=null;try{r.abort()}catch(e){}}}
const napisz=(t,kl='')=>{const p=$('mowa').querySelector('.mSlysze');if(p){p.textContent=t;p.className='mSlysze '+kl}};
/* zGestu: nasłuch zaczęty dotknięciem; część telefonów tylko taki dopuszcza */
function sluchaj(zGestu){
  const g=G(),p=g.pyt[g.nr];przestan();if('speechSynthesis' in window)speechSynthesis.cancel();
  const r=rozp=new SR(),b=$('mowa').querySelector('.mMow');r.lang=jezyk(p)==='es'?'es-ES':'pl-PL';r.interimResults=true;r.maxAlternatives=5;r.continuous=false;
  if(b)b.hidden=true;napisz('Słucham…','slucha');
  r.onresult=e=>{
    const w=e.results[e.results.length-1],calosc=[...e.results].map(x=>x[0].transcript).join(' ').trim(),t=[calosc,...[...w].map(x=>x.transcript.trim())].filter(Boolean);if(!t.length)return;
    napisz('„'+t[0]+'”','slucha');const traf=t.find(x=>pasuje(x,cel(g,p),jezyk(p)));
    if(traf)odpowiedzialem([traf]);else if(w.isFinal)odpowiedzialem(t);
  };
  const ponow=t=>{napisz(t);if(b){b.hidden=false;b.focus({preventScroll:true})}};
  r.onerror=e=>{
    if(rozp!==r)return;rozp=null;
    if(e.error==='no-speech'||e.error==='aborted')ponow('Nic nie słychać. Dotknij i powiedz jeszcze raz.');
    else if(!zGestu&&/not-allowed/.test(e.error))ponow('Masz głos! Dotknij i mów.');
    else{pisze=true;moja('Mikrofon nie działa w tej przeglądarce, więc wpisz odpowiedź.')}
  };
  r.onend=()=>{if(rozp===r){rozp=null;ponow('Nic nie słychać. Dotknij i powiedz jeszcze raz.')}};
  try{r.start()}catch(e){rozp=null;ponow('Masz głos! Dotknij i mów.')}
}
/* moja kolej: mikrofon albo pole do pisania */
function moja(opis){
  const g=G(),po=jezyk(g.pyt[g.nr])==='es'?'po hiszpańsku':'po polsku',dol=$('mowa').querySelector('.mDol'),nie=el('button','tekstowy','Jednak nie wiem');nie.type='button';nie.onclick=()=>odpowiedzialem([]);
  if(pisze){
    przestan();const f=el('form','mPisz'),i=el('input'),b=el('button','glowny','Sprawdź');i.lang=jezyk(g.pyt[g.nr]);i.autocomplete='off';i.autocapitalize='off';i.spellcheck=false;i.maxLength=60;i.setAttribute('aria-label','Odpowiedź '+po);i.placeholder='Napisz '+po;
    f.append(i,b);f.onsubmit=e=>{e.preventDefault();if(i.value.trim())odpowiedzialem([i.value.trim()])};dol.replaceChildren(el('p','mSlysze',opis||'Masz głos! Napisz odpowiedź.'),f,nie);i.focus({preventScroll:true});
    if(SR){const m=el('button','tekstowy','Wolę mówić');m.type='button';m.onclick=()=>{pisze=false;moja();sluchaj(true)};dol.append(m)}
  }else{
    const m=el('button','glowny mMow','🎤 Mów '+po),p=el('button','tekstowy','Wolę napisać');m.type=p.type='button';m.hidden=true;m.onclick=()=>sluchaj(true);p.onclick=()=>{pisze=true;moja()};
    const s=el('p','mSlysze');s.setAttribute('role','status');const mik=el('div','mMikrofon','🎤');mik.setAttribute('aria-hidden','true');dol.replaceChildren(mik,s,m,nie,p);
  }
}
/* przed pierwszym słowem: zgoda na mikrofon od razu, żeby nie wyskakiwała w środku rundy */
function proba(b,op){
  b.disabled=true;op.textContent='Zezwól przeglądarce na mikrofon.';let koniec=false;const r=new SR();r.lang='es-ES';
  const gotowe=ok=>{if(koniec)return;koniec=true;r.onerror=r.onend=null;try{r.abort()}catch(e){}if(ok){pisze=false;kliknijDalej()}else{b.disabled=false;op.textContent='Mikrofon jest zablokowany albo ta przeglądarka nie rozpoznaje mowy. Zezwól na mikrofon w ustawieniach strony albo graj, pisząc odpowiedzi.'}};
  r.onaudiostart=()=>gotowe(true);r.onerror=e=>gotowe(e.error==='no-speech');r.onend=()=>gotowe(false);try{r.start()}catch(e){gotowe(false)}
}
function ekranStartu(root){
  const k=el('div','mStart'),op=el('p','mSlysze');op.setAttribute('role','status');
  k.append(el('h2','','Powiedz słowo'),el('p','','Zobaczysz zdjęcie z polską nazwą i powiesz ją po hiszpańsku albo hiszpańskie słowo, które powiesz po polsku.'),el('p','','Kto pierwszy naciśnie „Wiem!”, ma głos. Gdy się pomyli, głos ma następna osoba w kolejce. Każdy ma dwie próby na słowo.'));
  const m=el('button','glowny','🎤 Włącz mikrofon i graj'),p=el('button','drugi','⌨️ Będę pisać');m.type=p.type='button';m.onclick=()=>proba(m,op);p.onclick=()=>{pisze=true;kliknijDalej()};
  if(SR)k.append(m,p,op,el('p','podpis','Mowę rozpoznaje usługa Twojej przeglądarki (na przykład Google albo Apple) i tam trafia nagranie. Gra niczego nie nagrywa ani nie zapisuje.'));
  else{p.className='glowny';op.textContent='Ta przeglądarka nie rozpoznaje mowy, więc odpowiedzi się wpisuje. Mówić można w Chrome, Edge i Safari.';k.append(p,op)}
  root.replaceChildren(k);
}
addEventListener('keydown',e=>{const g=G();if(g&&g.tryb==='mowa'&&e.key===' '&&!e.repeat&&g.faza==='pyt'&&!/^(INPUT|SELECT|BUTTON)$/.test(e.target.tagName)){e.preventDefault();wiem()}});

/* ---------- widok ---------- */
const FLAGA={es:'Powiedz po hiszpańsku',pl:'Powiedz po polsku'};
function pytanie(g,p){
  const w=g.slowa[p.s],f=el('div','mFiszka '+p.kier);
  if(p.kier==='es'&&window.FOTO[w[1]]){const i=api.zdjecie(p.s,true);i.className='mFoto';f.append(i)}
  const t=el('div','mSlowo'),b=el('strong','',p.kier==='es'?w[2]:w[1]);b.lang=p.kier==='es'?'pl':'es';t.append(el('span','mPolecenie '+p.kier,FLAGA[p.kier]),b);if(p.kier==='pl')t.append(api.glosnik(w[1]));f.append(t);return f;
}
function przyciski(){ // przycisk zgłoszenia i kolejka
  const g=G(),ja=api.ja(),dol=$('mowa').querySelector('.mDol');if(!dol||g.mowca===ja&&g.faza==='mowi')return;
  const nr=g.zgl.findIndex(z=>z.kto===ja),czeka=nr>=0||klikniete===klucz,b=dol.querySelector('.mWiem');if(!b)return;
  b.hidden=g.faza==='gotow';b.disabled=czeka||!maSzanse(g,ja);b.textContent=!maSzanse(g,ja)?'Obie próby wykorzystane':czeka?(g.faza==='mowi'&&nr>=0?`Jesteś w kolejce: ${nr+1}.`:'Zgłoszenie wysłane'):g.faza==='mowi'?'✋ Też wiem!':'✋ Wiem!';
  dol.querySelector('.mKolejka').textContent=g.faza==='mowi'&&g.zgl.length?'W kolejce: '+g.zgl.map(z=>api.nick(z.kto)).join(', '):'';
}
function rysuj(){
  const g=G(),ja=api.ja(),root=$('mowa'),nowaGra=idGry!==g.id,p=g.pyt[g.nr],s=g.slowa[p.s];
  if(nowaGra){idGry=g.id;klucz=faza='';klikniete='';ileProb=g.proba.length;api.nowyEkran();$('lista').textContent='';(g.faza==='wynik'?g.kolej.slice(0,-1):g.kolej).forEach(x=>$('lista').prepend(api.wpis(x)))}
  // jeden klucz na każdą zmianę: słowo, faza, osoba przy głosie, liczba prób
  const k=[g.id,g.nr,g.faza,g.mowca,g.proba.length].join(':'),zmiana=k!==klucz;root.dataset.faza=g.faza;
  if(zmiana){
    klucz=k;klikniete='';wyslane=false;przestan();if(document.activeElement&&root.contains(document.activeElement))document.activeElement.blur();
    if(!nowaGra&&g.proba.length>ileProb&&g.faza!=='wynik')api.Dzwiek.pudlo();ileProb=g.proba.length;
    if(g.faza==='start')ekranStartu(root);
    else{
      const gora=el('div','qGora');gora.append(el('span','qNr'),el('b','qCzas'),el('span','qStan'));
      const proby=el('ul','mProby');for(const x of g.proba){const li=el('li',x.ok?'dobra':'zla');li.append(api.awatar(g.postacie[x.kto]),el('span','',`${api.nick(x.kto)}: ${x.t?'„'+x.t+'”':'bez odpowiedzi'} ${x.ok?'✓':'✗'}`));proby.append(li)}
      const dol=el('div','mDol');
      if(g.faza==='wynik'||g.faza==='koniec'){
        const karta=el('div','qFiszka wynik'),nag=g.kto===null?'Nikt nie trafił':g.kto===ja?`Dobrze! +${g.zdobyte}`:`${api.nick(g.kto)}: dobrze, +${g.zdobyte}`,tresc=el('div','qTresc'),d=el('button','glowny','Dalej');
        d.type='button';d.id='mDalej';d.onclick=kliknijDalej;tresc.append(api.trescHasla(p.s));karta.append(el('p','qNag',nag),proby,tresc,d);root.replaceChildren(gora,karta);$('glos').textContent=`${nag}. ${s[1]}: ${s[2]}`;
        if(g.faza==='wynik'){const li=api.wpis(p.s);li.classList.add('nowe');$('lista').prepend(li)}
        if(g.faza==='wynik'&&!nowaGra){
          const probowalem=g.proba.some(x=>x.kto===ja);if(probowalem||g.kto===null)api.zapiszWynik(p.s,g.kto===ja,g.serie[ja]);
          if(g.kto===ja){api.Dzwiek.para(g.serie[ja]);api.odlamki(karta,16);if(g.serie[ja]>1)api.okrzyk(g.serie[ja],'z rzędu')}else if(g.kto===null)api.Dzwiek.pudlo();else api.Dzwiek.ciszej(.6,()=>api.Dzwiek.para(1));
        }
      }else{
        root.replaceChildren(gora,pytanie(g,p),proby,dol);
        if(g.faza==='mowi'&&g.mowca===ja){moja();if(!pisze)sluchaj(false);api.Dzwiek.ciszej(.5,()=>api.Dzwiek.gra([72,79],.06))}
        else{const b=el('button','glowny mWiem');b.type='button';b.onclick=wiem;const o=el('p','mSlysze');if(g.faza==='mowi')o.append(api.awatar(g.postacie[g.mowca]),` ${api.nick(g.mowca)} ma głos…`);dol.append(o,b,el('p','mKolejka'));if(g.faza==='mowi')api.Dzwiek.ciszej(.5,()=>api.Dzwiek.gra([67],.06))}
        if(g.faza==='pyt'){od=performance.now();if(!g.proba.length){api.Dzwiek.gra([64,69,76],.07);$('glos').textContent=FLAGA[p.kier]+': '+(p.kier==='es'?s[2]:s[1])}}
      }
    }
  }
  const q=x=>root.querySelector(x);
  if(g.faza==='start'){const juz=g.gotowi.includes(ja),czekam=api.obecni().filter(i=>!g.gotowi.includes(i));if(juz){for(const b of root.querySelectorAll('button'))b.disabled=true;q('.mSlysze').textContent='Czekamy: '+czekam.map(api.nick).join(', ')}}
  else{
    q('.qNr').textContent=`${g.nr+1}/${g.pyt.length}`;q('.qCzas').textContent=g.faza==='gotow'?'Uwaga…':g.faza==='pyt'||g.faza==='mowi'?Math.max(0,g.czas):'';
    q('.qStan').textContent=g.faza==='mowi'?'🎤 '+api.nick(g.mowca):'';if(g.faza==='gotow'||g.faza==='pyt'||g.faza==='mowi')przyciski();
    const d=$('mDalej');if(d){const juz=g.gotowi.includes(ja);d.disabled=juz;d.textContent=juz?'Czekam…':`Dalej (${g.czas})`}
  }
  faza=g.faza;
  $('wynik').replaceChildren(...[ja,...api.inni()].map(i=>api.gracz(i,api.nick(i),'gracz '+(i===ja?'ja':'on'))));
  $('reakcje').hidden=!!g.bot;$('odliczanie').hidden=true;api.rysujPropozycje();$('pusto').hidden=g.kolej.length>0;
  if(g.faza==='koniec')api.finisz(nowaGra,api.punktyKonca()+` Twoje dobre odpowiedzi: ${g.traf[ja].length} z ${g.pyt.length}.`);
  if(nowaGra)uloz();
}
function uloz(){const r=$('mowa'),t=r.getBoundingClientRect().top+window.scrollY;r.style.height=Math.max(430,Math.min(780,window.innerHeight-t-12))+'px'}
function stop(){przestan();clearTimeout(zbiorka);clearTimeout(zegarBota);idGry=null;klucz=''}
/* po odświeżeniu strony gospodarza zegar i bot ruszają od nowa */
return {nowa,tik(){tik();const g=G();if(!g)return;if(g.faza==='pyt'){if(g.zgl.length)oddajGlos();else botuj()}else if(g.faza==='mowi'&&g.bot&&g.mowca===1)botMowi()},dalej,odbierz,rysuj,uloz,stop,sprawdz,pasuje,mowi:()=>{const g=G();return !!g&&g.tryb==='mowa'&&g.faza==='mowi'}};
};
