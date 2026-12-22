/* Memory hiszpańsko-polskie. Solo albo na dwóch urządzeniach (WebRTC przez PeerJS).
   Zasady liczy tylko gospodarz; gość wysyła „odkryj kartę nr…" i rysuje stan, który dostaje. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const POZIOMY=Object.keys(window.SLOWKA), PARY=[6,8,10,12,15];
const PREFIKS='memo-espl-17ba04-', ZNAKI='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const PODGLAD=1900, CISZA=12000;

const pamiec=(sklad,k,v)=>{try{
  if(v===undefined)return JSON.parse(sklad.getItem('memoes-'+k));
  if(v===null)sklad.removeItem('memoes-'+k);else sklad.setItem('memoes-'+k,JSON.stringify(v));
}catch(e){return null}};
const trwale=(k,v)=>pamiec(localStorage,k,v), sesja=(k,v)=>pamiec(sessionStorage,k,v);
const losuj=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n;
const tasuj=a=>{for(let i=a.length-1;i>0;i--){const j=losuj(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const el=(tag,klasa,tekst)=>{const e=document.createElement(tag);if(klasa)e.className=klasa;if(tekst!=null)e.textContent=tekst;return e};

let ust=Object.assign({poziomy:['A1'],pary:8,imie:''},trwale('ust'));
let rola=null;            // 'solo' | 'host' | 'gosc'
let G=null;               // stan gry
let kod=null, czasomierz=0;

/* ---------- zasady ---------- */
function dobierz(){
  const widziane=trwale('widziane')||{};
  // najpierw słowa najrzadziej widziane, żeby kolejne gry się nie powtarzały
  const pula=tasuj(ust.poziomy.flatMap(p=>window.SLOWKA[p].map(s=>[p,...s])))
    .sort((a,b)=>(widziane[a[1]]||0)-(widziane[b[1]]||0)).slice(0,ust.pary);
  pula.forEach(s=>widziane[s[1]]=(widziane[s[1]]||0)+1);
  trwale('widziane',widziane);
  return pula;
}
function nowaGra(imiona){
  clearTimeout(czasomierz);
  const slowa=dobierz(), runda=G?G.runda+1:1;
  G={id:losuj(1e9),runda,slowa,talia:tasuj(slowa.flatMap((_,i)=>[[i,'pl'],[i,'es']])),
     otwarte:[],czyje:slowa.map(()=>null),kolej:[],tura:(runda-1)%imiona.length,imiona,
     pkt:imiona.map(()=>0),proby:0,blok:false};
  rozglos();
}
const koniec=()=>G.czyje.every(c=>c!==null);
function odkryj(i,gracz){
  if(!G||G.blok||gracz!==G.tura||!Number.isInteger(i)||!G.talia[i])return;
  if(rola==='host'&&!Siec.jest())return;
  const [s]=G.talia[i];
  if(G.czyje[s]!==null||G.otwarte.includes(i))return;
  G.otwarte.push(i);
  if(G.otwarte.length===2){
    G.proby++;
    if(G.talia[G.otwarte[0]][0]===s){
      G.czyje[s]=gracz;G.pkt[gracz]++;G.kolej.push(s);G.otwarte=[];
    }else{G.blok=true;czasomierz=setTimeout(zakryj,PODGLAD)}
  }
  rozglos();
}
function zakryj(){
  if(!G||!G.blok)return;
  G.otwarte=[];G.blok=false;G.tura=(G.tura+1)%G.imiona.length;
  rozglos();
}
function rozglos(){
  sesja('gra',{rola,kod,G});
  if(rola==='host')Siec.wyslij({t:'stan',G});
  rysuj();
}
function ruch(i){
  if(rola==='gosc')Siec.wyslij({t:'karta',i});
  else odkryj(i,0);
}

/* ---------- rysowanie ---------- */
const ja=()=>rola==='gosc'?1:0;
function ekran(id){for(const e of ['start','pokoj','gra'])$(e).hidden=e!==id;window.scrollTo(0,0)}

let narysowana=null, znanych=0;
function rysuj(){
  if($('gra').hidden)ekran('gra');
  const nowa=narysowana!==G.id;
  if(nowa){
    narysowana=G.id;znanych=G.kolej.length;$('arkusz').hidden=true;$('lista').textContent='';
    G.kolej.forEach(s=>$('lista').prepend(wpis(s)));
    $('plansza').replaceChildren(...G.talia.map(([s,j],i)=>{
      const b=el('button','karta '+j),sr=el('span','srodek'),przod=el('span','przod');
      b.type='button';sr.setAttribute('aria-hidden','true');
      const t=el('span','',G.slowa[s][j==='es'?1:2]);t.lang=j;
      przod.append(t);sr.append(el('span','tyl'),przod);b.append(sr);
      b.onclick=()=>{$('arkusz').hidden=true;ruch(i)};
      return b;
    }));
    uloz();window.scrollTo(0,0);
  }
  const moja=G.tura===ja(), online=rola!=='solo', fin=koniec();
  [...$('plansza').children].forEach((b,i)=>{
    const [s,j]=G.talia[i],c=G.czyje[s],widac=c!==null||G.otwarte.includes(i);
    b.classList.toggle('widac',widac);
    b.classList.toggle('para',c!==null);
    b.classList.toggle('moja',c!==null&&c===ja());
    b.classList.toggle('jego',c!==null&&c!==ja());
    b.setAttribute('aria-label',`Karta ${i+1}, ${j==='es'?'hiszpańska':'polska'}: `+(widac?G.slowa[s][j==='es'?1:2]+(c!==null?' (znaleziona)':''):'zakryta'));
  });
  $('plansza').classList.toggle('czeka',online&&!moja&&!fin);

  $('wynik').replaceChildren(...(online?[ja(),1-ja()].map(g=>{
    const d=el('div','gracz '+(g===ja()?'ja':'on')+(g===G.tura&&!fin?' tura':''));
    d.append(el('i','',G.imiona[g]||(g===ja()?'Ty':'Druga osoba')),el('b','',G.pkt[g]));return d;
  }):[(()=>{const d=el('div','gracz ja');d.append(el('b','',`${G.kolej.length}/${G.slowa.length}`),el('i','',`próby: ${G.proby}`));return d})()]));

  if(G.kolej.length>znanych){
    const s=G.kolej[G.kolej.length-1];
    G.kolej.slice(znanych).forEach(x=>{const li=wpis(x);li.classList.add('nowe');$('lista').prepend(li)});
    znanych=G.kolej.length;
    pokazArkusz(s);
    $('glos').textContent=`Para: ${G.slowa[s][1]}, ${G.slowa[s][2]}`;
  }else if(online&&!fin)$('glos').textContent=moja?'Twoja kolej':'Kolej drugiej osoby';
  $('pusto').hidden=G.kolej.length>0;
  const byl=$('koniec').hidden;
  $('koniec').hidden=!fin;
  if(fin&&byl){
    const [a,b]=[G.pkt[ja()],G.pkt[1-ja()]];
    $('koniecTytul').textContent=!online?'Wszystkie pary znalezione':a===b?'Remis':a>b?'Wygrywasz!':`Wygrywa ${G.imiona[1-ja()]||'druga osoba'}`;
    $('koniecOpis').textContent=online?`Wynik ${a} : ${b}. Poniżej możesz powtórzyć wszystkie słowa.`:`Liczba prób: ${G.proby}. Poniżej możesz powtórzyć wszystkie słowa.`;
    document.querySelector('aside').scrollTop=0;
  }
}
const GLOSNIK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/></svg>';
function trescHasla(s){
  const [poziom,es,pl,rodzaj,opis]=G.slowa[s],f=document.createDocumentFragment();
  const h=el('div','haslo'),d=el('div'),st=el('strong','',es);st.lang='es';
  d.append(st,el('em','',`${pl} · ${poziom}`));h.append(d);
  if('speechSynthesis' in window){
    const m=el('button','mow');m.type='button';m.innerHTML=GLOSNIK;m.setAttribute('aria-label','Posłuchaj: '+es);
    m.onclick=()=>powiedz(es);h.append(m);
  }
  const p=el('p','wyj');p.lang='es';
  p.append(el('b','',rodzaj==='t'?'Truco: ':'Origen: '),opis);
  f.append(h,p);return f;
}
function wpis(s){const li=el('li');li.append(trescHasla(s));return li}
function pokazArkusz(s){
  const dalej=el('button','glowny',koniec()?'Zobacz wynik':'Dalej');dalej.type='button';
  dalej.onclick=()=>{$('arkusz').hidden=true;if(koniec())$('koniec').scrollIntoView({behavior:'smooth',block:'start'})};
  $('arkusz').hidden=true;$('arkusz').replaceChildren(trescHasla(s),dalej);
  setTimeout(()=>{$('arkusz').hidden=false},450); // najpierw widać odwróconą kartę
}
function powiedz(tekst){
  const u=new SpeechSynthesisUtterance(tekst),g=speechSynthesis.getVoices();
  u.lang='es-ES';u.rate=.9;
  const v=g.find(x=>/^es[-_]ES/i.test(x.lang))||g.find(x=>/^es/i.test(x.lang));if(v)u.voice=v;
  speechSynthesis.cancel();speechSynthesis.speak(u);
}

/* największe karty, które mieszczą się na ekranie */
function uloz(){
  if(!G||$('gra').hidden)return;
  const p=$('plansza'),n=G.talia.length,luka=8,W=p.clientWidth,
    H=window.innerHeight-p.getBoundingClientRect().top-window.scrollY-14;
  let naj=null;
  for(let k=3;k<=8;k++){
    const r=Math.ceil(n/k),w=Math.min(190,(W-luka*(k-1))/k),h=Math.min(w*1.05,Math.max(64,(H-luka*(r-1))/r));
    if(w<74&&k>3)break;
    const ocena=Math.min(w,h*1.5)*Math.min(h,w)*(n%k?.8:1)*(r*(h+luka)>H+luka+1?.6:1);
    if(!naj||ocena>naj.ocena)naj={ocena,k,w,h};
  }
  p.style.gridTemplateColumns=`repeat(${naj.k},${Math.floor(naj.w)}px)`;
  p.style.gridAutoRows=Math.floor(naj.h)+'px';
  for(const t of p.querySelectorAll('.przod span')){
    const f=t.parentNode;
    let px=Math.min(26,naj.w/5);
    do{t.style.fontSize=px+'px';px-=.5}while(px>8&&(t.scrollWidth>f.clientWidth-10||t.offsetWidth>f.clientWidth-10||t.offsetHeight>f.clientHeight-10));
  }
}
addEventListener('resize',uloz);
if(document.fonts){document.fonts.ready.then(uloz);document.fonts.addEventListener('loadingdone',uloz)}

/* ---------- łączność ---------- */
const Siec=(function(){
  let peer=null,conn=null,ostatnio=0,proba=0,straz=0,otwarty=false,zatrzask=0;
  const jest=()=>!!(conn&&conn.open);
  function stworz(){
    if(peer){const p=peer;peer=null;p.destroy()}
    otwarty=false;zatrzask=Date.now();
    const p=peer=rola==='host'?new Peer(PREFIKS+kod,{debug:0}):new Peer({debug:0});
    p.on('open',()=>{if(p!==peer)return;otwarty=true;proba=0;if(rola==='gosc')polacz();else stan('Czekam na drugie urządzenie…')});
    p.on('connection',c=>{
      if(p!==peer||rola!=='host')return c.close();
      c.on('open',()=>{
        const ten=c.metadata&&c.metadata.kto;
        const obecny=conn&&conn.metadata&&conn.metadata.kto;
        if(jest()&&ten!==obecny){c.send({t:'pelny'});setTimeout(()=>c.close(),500);return}
        const stary=conn;przyjmij(c);if(stary&&stary!==c)stary.close();
      });
    });
    p.on('disconnected',()=>{if(p===peer)otwarty=false});
    p.on('error',e=>{
      if(p!==peer)return;
      if(e.type==='peer-unavailable'){proba=0;stan('Nie widzę pokoju '+kod+'. Sprawdź kod i czy gra jest otwarta na pierwszym urządzeniu. Próbuję dalej…')}
      else if(e.type==='browser-incompatible')stan('Ta przeglądarka nie obsługuje połączenia między urządzeniami.');
      else if(e.type!=='unavailable-id')stan('Nie udało się połączyć. Sprawdź internet. Próbuję dalej…');
    });
  }
  function polacz(){
    if(!peer||!otwarty||jest()||Date.now()-proba<9000)return;
    proba=Date.now();
    let kto=sesja('kto');if(!kto)sesja('kto',kto=String(losuj(4e9))+losuj(4e9));
    const c=peer.connect(PREFIKS+kod,{reliable:true,serialization:'json',metadata:{kto}});
    if(!c)return;
    c.on('open',()=>{if(rola!=='gosc')return c.close();przyjmij(c);c.send({t:'czesc',imie:ust.imie})});
  }
  function przyjmij(c){
    conn=c;ostatnio=Date.now();
    c.on('data',d=>{if(c!==conn||!d||typeof d!=='object')return;ostatnio=Date.now();odbierz(d)});
    c.on('close',()=>{if(c===conn){conn=null;proba=0;pokazLacze()}});
    c.on('error',()=>{});
    pokazLacze();
  }
  function odbierz(d){
    if(rola==='host'){
      if(d.t==='czesc'){
        const imie=String(d.imie||'').slice(0,14);
        if(G){G.imiona[1]=imie;rozglos()}else nowaGra([ust.imie,imie]);
      }else if(d.t==='karta')odkryj(d.i,1);
      else if(d.t==='jeszcze'&&G&&koniec())nowaGra(G.imiona);
      else if(d.t==='koniec'){const c=conn;conn=null;c.close();pokazLacze('Druga osoba wyszła z gry. Może wrócić tym samym linkiem albo kodem '+kod+'.')}
    }else if(rola==='gosc'){
      if(d.t==='stan'){G=d.G;rysuj();pokazLacze()}
      else if(d.t==='pelny'){wyjdz();blad('W tym pokoju grają już dwie osoby.')}
      else if(d.t==='koniec'){wyjdz();blad('Druga osoba zakończyła grę.')}
    }
  }
  // co 3 s: znak życia, a gdy coś padło (uśpiony telefon, zmiana sieci) – łączenie od nowa
  function pilnuj(){
    if(!rola||rola==='solo')return;
    if(jest()){
      wyslij({t:'zyje'});
      if(Date.now()-ostatnio>CISZA){const c=conn;conn=null;proba=0;c.close();pokazLacze()}
    }
    if(!peer||peer.destroyed){if(Date.now()-zatrzask>4000)stworz()}
    else if(!otwarty){
      // przy żywym połączeniu nie wolno niszczyć peera, wystarczy odnowić serwer spotkań
      if(!jest()&&Date.now()-zatrzask>10000)stworz();
      else if(peer.disconnected){try{peer.reconnect()}catch(e){}}
    }
    else {zatrzask=Date.now();if(rola==='gosc')polacz()}
  }
  function wyslij(d){if(jest())try{conn.send(d)}catch(e){}}
  function start(){stop();stworz();straz=setInterval(pilnuj,3000)}
  function stop(){
    clearInterval(straz);
    const p=peer,c=conn;peer=conn=null;proba=0;
    if(c&&c.open)try{c.send({t:'koniec'})}catch(e){}
    if(p)setTimeout(()=>p.destroy(),c?300:0);
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){ostatnio=Math.max(ostatnio,Date.now()-CISZA+4000);pilnuj()}});
  return {jest,wyslij,start,stop};
})();
function stan(t){$('pokojStan').textContent=t}
function pokazLacze(tekst){
  const zle=rola&&rola!=='solo'&&!Siec.jest();
  $('lacze').hidden=!zle;
  $('lacze').textContent=zle?tekst||'Przerwane połączenie. Łączę ponownie, wynik się nie zgubi…':'';
  if(!zle)nieUsypiaj();
  uloz();
}
let blokada=null;
async function nieUsypiaj(){try{if(!blokada||blokada.released)blokada=await navigator.wakeLock.request('screen')}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&rola&&rola!=='solo')nieUsypiaj()});

/* ---------- przejścia między ekranami ---------- */
function blad(t){$('bladStart').textContent=t}
function link(){return location.href.split('#')[0]+'#'+kod}
function czekajWPokoju(){
  $('pokojTytul').textContent='Połącz drugie urządzenie';$('pokojHost').hidden=false;
  $('kodPokoju').textContent=kod;stan('Otwieram pokój…');
  const q=qrcode(0,'M');q.addData(link());q.make();
  $('qr').innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true});
  ekran('pokoj');
}
function zaloz(){
  if(!window.RTCPeerConnection)return blad('Ta przeglądarka nie obsługuje gry na dwa urządzenia.');
  rola='host';G=null;kod=Array.from({length:6},()=>ZNAKI[losuj(ZNAKI.length)]).join('');
  sesja('gra',{rola,kod,G});czekajWPokoju();Siec.start();
}
function dolacz(k){
  k=k.toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(k.length!==6)return blad('Kod pokoju ma 6 znaków.');
  rola='gosc';G=null;kod=k;narysowana=null;history.replaceState(null,'','#'+k);
  $('pokojTytul').textContent='Dołączam do gry';$('pokojHost').hidden=true;stan('Szukam pokoju '+k+'…');
  ekran('pokoj');Siec.start();
}
function wyjdz(){
  clearTimeout(czasomierz);Siec.stop();
  rola=null;G=null;kod=null;narysowana=null;sesja('gra',null);
  history.replaceState(null,'',location.pathname+location.search);
  if(blokada){blokada.release().catch(()=>{});blokada=null}
  $('arkusz').hidden=true;$('lacze').hidden=true;$('koniec').hidden=true;blad('');ekran('start');
}

/* ---------- ekran startowy ---------- */
function opcje(gdzie,typ,wartosci,wybrane){
  $(gdzie).replaceChildren(...wartosci.map(v=>{
    const l=el('label'),i=el('input');i.type=typ;i.name=gdzie;i.value=v;i.checked=wybrane.includes(v);
    l.append(i,el('span','',v));return l;
  }));
}
opcje('poziomy','checkbox',POZIOMY,ust.poziomy);
opcje('pary','radio',PARY,[ust.pary]);
$('imie').value=ust.imie;
$('ustawienia').addEventListener('change',e=>{
  const zazn=[...$('poziomy').querySelectorAll(':checked')].map(i=>i.value);
  if(!zazn.length)e.target.checked=true; // co najmniej jeden poziom
  zapiszUst();
});
function zapiszUst(){
  ust={poziomy:[...$('poziomy').querySelectorAll(':checked')].map(i=>i.value),
       pary:+$('pary').querySelector(':checked').value,imie:$('imie').value.trim().slice(0,14)};
  trwale('ust',ust);
}
$('ustawienia').onsubmit=e=>e.preventDefault();
$('solo').onclick=()=>{zapiszUst();blad('');rola='solo';G=null;nowaGra([ust.imie])};
$('zaloz').onclick=()=>{zapiszUst();blad('');zaloz()};
$('dolacz').onsubmit=e=>{e.preventDefault();zapiszUst();blad('');dolacz($('kod').value)};
$('anuluj').onclick=wyjdz;
$('zakoncz').onclick=()=>{if(!G||koniec()||!G.proby||confirm('Zakończyć tę grę? Wynik przepadnie.'))wyjdz()};
$('jeszcze').onclick=()=>{if(rola==='gosc')Siec.wyslij({t:'jeszcze'});else nowaGra(G.imiona)};
$('udostepnij').onclick=async()=>{
  try{
    if(navigator.share)await navigator.share({title:'Memory ES–PL',url:link()});
    else{await navigator.clipboard.writeText(link());stan('Link skopiowany. Czekam na drugie urządzenie…')}
  }catch(e){if(e.name!=='AbortError')stan('Nie udało się wysłać linku. Przepisz kod: '+kod)}
};

/* ---------- wejście z linku albo powrót po odświeżeniu ---------- */
const zapis=sesja('gra'), zHasha=location.hash.slice(1);
if(zHasha&&!(zapis&&zapis.rola==='host'&&zapis.kod===zHasha))dolacz(zHasha);
else if(zapis&&zapis.rola==='solo'&&zapis.G){rola='solo';G=zapis.G;rysuj();if(G.blok)czasomierz=setTimeout(zakryj,PODGLAD)}
else if(zapis&&zapis.rola==='host'){
  rola='host';kod=zapis.kod;G=zapis.G;
  if(G){rysuj();if(G.blok)czasomierz=setTimeout(zakryj,PODGLAD)}else czekajWPokoju();
  Siec.start();pokazLacze();
}
addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(k&&k!==kod){if(rola)wyjdz();dolacz(k)}});
})();
