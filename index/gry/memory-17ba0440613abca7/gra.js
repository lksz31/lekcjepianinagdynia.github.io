/* Memory hiszpańsko-polskie. Solo albo na dwóch urządzeniach (WebRTC przez PeerJS).
   Zasady liczy tylko gospodarz; gość wysyła „odkryj kartę nr…" i rysuje stan, który dostaje. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const POZIOMY=Object.keys(window.SLOWKA), MAKS=15;
const PREFIKS='memo-espl-17ba04-', ZNAKI='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const PODGLAD=1900, CISZA=30000;

const pamiec=(sklad,k,v)=>{try{
  if(v===undefined)return JSON.parse(sklad.getItem('memoes-'+k));
  if(v===null)sklad.removeItem('memoes-'+k);else sklad.setItem('memoes-'+k,JSON.stringify(v));
}catch(e){return null}};
let drugieOkno=false; // gość w tej samej przeglądarce co gospodarz ma osobny album słów
const trwale=(k,v)=>pamiec(localStorage,k==='swiat'&&drugieOkno?'swiat2':k,v), sesja=(k,v)=>pamiec(sessionStorage,k,v);
const losuj=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n;
const tasuj=a=>{for(let i=a.length-1;i>0;i--){const j=losuj(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const el=(tag,klasa,tekst)=>{const e=document.createElement(tag);if(klasa)e.className=klasa;if(tekst!=null)e.textContent=tekst;return e};

const TRYBY={memory:'Memory',bieg:'Bieg do słowa',quiz:'Quiz na czas',mowa:'Powiedz słowo',karty:'Bitwa na karty',swiat:'Otwarty świat',fabula:'Miasto bez słów'};
let ust=Object.assign({tryb:'memory',rund:10,sek:7,poziomy:['A1'],kol:4,wie:4,imie:'',postac:'czesio',zdjecia:true},trwale('ust'));
let rola=null;            // 'solo' | 'host' | 'gosc'
let G=null;               // stan gry
let kod=null, czasomierz=0;

/* ---------- zasady ---------- */
const MAKS_OSOB=6;
/* Gospodarz ma zawsze numer 0, goście kolejne. goscie[nr] zna tylko gospodarz. */
let goscie=[], mojNr=1;
const jestem=i=>!(G.nieobecni||[]).includes(i);
const obecni=()=>G.imiona.map((_,i)=>i).filter(jestem);
const inni=()=>obecni().filter(i=>i!==ja());
const nick=i=>i===ja()?'Ty':G.imiona[i]||(G.imiona.length>2?'Osoba '+(i+1):'Druga osoba');
const wszystkiePostacie=()=>[ust.postac,...goscie.slice(1).map(x=>x.postac)];
/* miejsce w tabeli punktów; w kartach gra dwoje, więc tam numer osoby to nie to samo co numer miejsca */
const slot=i=>G.gracze?G.gracze.indexOf(i):i;
/* mój wynik, najlepszy wynik pozostałych i kto go ma */
function porownaj(){const a=G.pkt[ja()]||0,r=inni().sort((x,y)=>G.pkt[y]-G.pkt[x]);return {a,b:r.length?G.pkt[r[0]]:0,kto:r[0]}}
const tytulKonca=()=>{const {a,b,kto}=porownaj();return a===b?'Remis':a>b?'Wygrywasz!':'Wygrywa '+(G.imiona[kto]||(G.imiona.length>2?nick(kto):'druga osoba'))};
const punktyKonca=()=>{const {a,b}=porownaj();return obecni().length<3?`Punkty ${a} : ${b}.`:'Wyniki: '+obecni().sort((x,y)=>G.pkt[y]-G.pkt[x]).map((i,n)=>`${n+1}. ${nick(i)} ${G.pkt[i]}`).join(', ')+'.'};
/* ktoś dołącza w trakcie: dopisz go do wszystkich tabel bieżącej gry */
function dopisz(i,imie,postac){
  const nowy=i>=G.imiona.length||G.imiona[i]===null;G.imiona[i]=imie;G.postacie[i]=postac;
  if(!nowy||G.gracze)return;
  G.pkt[i]=0;if(G.serie)G.serie[i]=0;if(G.traf)G.traf[i]=[];if(G.odp)G.odp[i]=null;
  if(G.wyniki)G.wyniki[i]={w:-1,ms:null,pole:-1,ok:false,pkt:0};
}
/* gospodarz: ktoś wyszedł, wrócił albo stracił połączenie. We dwoje gra czeka, w większym gronie toczy się dalej. */
function sprawdzObecnosc(){
  if(rola!=='host'||!G)return;
  const n=G.imiona.length>2?G.imiona.map((_,i)=>i).filter(i=>i&&!Siec.jestGracz(i)):[];
  if(JSON.stringify(n)===JSON.stringify(G.nieobecni||[]))return;
  G.nieobecni=n;
  if(obecni().length>1||!n.length){
    if(G.tryb==='memory'){if(G.nauka){if(obecni().every(i=>G.nauka.start.includes(i))&&G.nauka.start.length)return zacznij()}else if(!jestem(G.tura)&&!G.blok&&!koniec()){G.otwarte=[];G.tura=nastepnaTura()}}
    else if(GRY[G.tryb].sprawdz)GRY[G.tryb].sprawdz();
    if(G.prop&&(!jestem(G.prop.kto)||G.prop.z!=null&&!jestem(G.prop.z)))G.prop=null;else if(G.prop&&zgodni())return;
  }
  rozglos();
}
const nastepnaTura=()=>{let t=G.tura;do t=(t+1)%G.imiona.length;while(!jestem(t)&&t!==G.tura);return t};
const parNa=(kol,wie)=>Math.floor(kol*wie/2);
const ileTrzeba=o=>o.tryb==='swiat'||o.tryb==='karty'||o.tryb==='fabula'?0:o.tryb==='bieg'||o.tryb==='quiz'||o.tryb==='mowa'?o.rund:parNa(o.kol,o.wie);
const ileSlow=poziomy=>poziomy.reduce((n,p)=>n+window.SLOWKA[p].length,0);
const zaMalo=(poziomy,par)=>ileSlow(poziomy)<par?`Ta plansza potrzebuje ${par} słów, a wybrane poziomy mają ${ileSlow(poziomy)}. Zaznacz więcej poziomów${par>ileSlow(POZIOMY)?' albo zmniejsz planszę':''}.`:'';
function dobierz(poziomy,par){
  const widziane=trwale('widziane')||{};
  const trudne=Object.assign({},...goscie.map(x=>x&&x.trudne),trwale('trudne'));
  // najpierw słowa najrzadziej widziane, żeby kolejne gry się nie powtarzały
  let pula=tasuj(poziomy.flatMap(p=>window.SLOWKA[p].map(s=>[p,...s])))
    .sort((a,b)=>(widziane[a[1]]||0)-(widziane[b[1]]||0));
  // do 1/3 planszy zajmują słowa, w których ktoś się pomylił
  const zle=pula.filter(s=>trudne[s[1]]>0).sort((a,b)=>trudne[b[1]]-trudne[a[1]]).slice(0,Math.ceil(par/3));
  pula=[...zle,...pula.filter(s=>!zle.includes(s))].slice(0,par);
  pula.forEach(s=>widziane[s[1]]=(widziane[s[1]]||0)+1);
  trwale('widziane',widziane);
  return pula;
}
/* o: {tryb,poziomy,kol,wie,rund,sek} */
function nowaGra(imiona,o){
  clearTimeout(czasomierz);
  // Memory zaczęte w świecie: plansza rośnie z poziomem gracza
  if(G&&G.tryb==='swiat'&&o.tryb==='memory'){const [kol,wie]=Swiat.plansza();if(kol*wie>o.kol*o.wie&&!zaMalo(o.poziomy,parNa(kol,wie)))o={...o,kol,wie}}
  const {tryb,poziomy,kol,wie,rund,sek}=o;
  const slowa=dobierz(poziomy,ileTrzeba(o)), runda=G?G.runda+1:1;
  if(tryb==='swiat'){
    G=Swiat.nowa({id:losuj(1e9),tryb,runda,slowa:[],imiona,pkt:imiona.map(()=>0),proby:0,kolej:[],poziomy,kol,wie,rund,sek,prop:null,odmowa:null,nieobecni:G&&G.nieobecni||[],postacie:wszystkiePostacie()},o);
    return rozglos();
  }
  // gra zaczęta w świecie pamięta, dokąd wrócić
  const zeSwiata=!!G&&(G.tryb==='swiat'||!!G.zeSwiata);
  if(tryb!=='memory'){
    const gra=GRY[tryb];
    G=gra.nowa({id:losuj(1e9),tryb,runda,slowa,imiona,pkt:imiona.map(()=>0),proby:0,poziomy,kol,wie,rund,sek,prop:null,odmowa:null,nieobecni:G&&G.nieobecni||[],postacie:wszystkiePostacie(),zeSwiata},o,[mojeSlowa(),...goscie.slice(1).map(x=>x.slowa)]);
    rozglos();return gra.tik();
  }
  G={tryb,zeSwiata,rund,sek,id:losuj(1e9),runda,slowa,talia:tasuj(slowa.flatMap((_,i)=>[[i,'pl'],[i,'es']])),
     otwarte:[],czyje:slowa.map(()=>null),kolej:[],tura:(runda-1)%imiona.length,imiona,
     pkt:imiona.map(()=>0),proby:0,blok:false,poziomy,kol,wie,prop:null,odmowa:null,seria:0,widziane:[],zdarz:null,nieobecni:G&&G.nieobecni||[],postacie:wszystkiePostacie(),podglad:0};
  // na start wszystkie karty są chwilę odkryte: od 4 s na małej planszy do 15 s na największej
  // najpierw nauka słów; karty pojawiają się dopiero po „Start”
  G.nauka={start:[],sek:0};G.blok=true;if(!jestem(G.tura))G.tura=nastepnaTura();
  rozglos();
}
const CZEKA_NA_START=10;
/* Pierwsze „Start” uruchamia odliczanie, drugie zaczyna od razu. */
function nacisnijStart(kto){
  if(!G||!G.nauka||G.nauka.start.includes(kto))return;
  G.nauka.start.push(kto);
  if(obecni().every(i=>G.nauka.start.includes(i)))return zacznij();
  G.nauka.sek=CZEKA_NA_START;rozglos();odliczajStart();
}
function odliczajStart(){
  clearTimeout(czasomierz);
  czasomierz=setTimeout(()=>{
    if(!G||!G.nauka||!G.nauka.sek)return;
    if(!--G.nauka.sek)return zacznij();
    rozglos();odliczajStart();
  },1000);
}
function zacznij(){
  // na start wszystkie karty są chwilę odkryte: od 4 s na małej planszy do 15 s na największej
  G.nauka=null;G.podglad=Math.round(Math.min(15,3+G.slowa.length*.35));
  rozglos();odliczaj();
}
function odliczaj(){
  clearTimeout(czasomierz);
  czasomierz=setTimeout(()=>{
    if(!G||!G.podglad)return;
    G.podglad--;if(!G.podglad)G.blok=false;
    rozglos();if(G.podglad)odliczaj();
  },1000);
}
const wznow=()=>{if(G.tryb==='swiat')return;if(G.tryb!=='memory')GRY[G.tryb].tik();else if(G.nauka){if(G.nauka.sek)odliczajStart()}else if(G.podglad)odliczaj();else if(G.blok)czasomierz=setTimeout(zakryj,PODGLAD)};
const koniec=()=>G.tryb==='swiat'?false:G.tryb!=='memory'?G.faza==='koniec':G.czyje.every(c=>c!==null);
function odkryj(i,gracz){
  if(!G||G.tryb!=='memory'||G.blok||gracz!==G.tura||!Number.isInteger(i)||!G.talia[i])return;
  if(G.otwarte.length===1&&G.talia[i]&&G.talia[i][1]===G.talia[G.otwarte[0]][1])return; // druga karta tylko w drugim języku
  if(rola==='host'&&!Siec.jest())return;
  const [s]=G.talia[i];
  if(G.czyje[s]!==null||G.otwarte.includes(i))return;
  G.otwarte.push(i);
  if(G.otwarte.length===2){
    G.proby++;
    const pierwsza=G.talia[G.otwarte[0]];
    const partner=G.talia.findIndex((c,k)=>c[0]===pierwsza[0]&&k!==G.otwarte[0]);
    if(G.talia[G.otwarte[0]][0]===s){
      G.czyje[s]=gracz;G.kolej.push(s);G.otwarte=[];G.seria=(G.seria||0)+1;
      G.pkt[gracz]+=Math.min(3,G.seria);G.zdarz={nr:G.proby,kto:gracz,s,ok:true};
    }else{
      // pomyłka liczy się tylko wtedy, gdy druga karta z pary była już wcześniej widoczna
      G.zdarz={nr:G.proby,kto:gracz,s:G.widziane.includes(partner)?pierwsza[0]:null,ok:false};
      G.blok=true;G.seria=0;czasomierz=setTimeout(zakryj,PODGLAD)}
  }
  for(const k of [...G.otwarte,i])if(!G.widziane.includes(k))G.widziane.push(k);
  rozglos();
}
function zakryj(){
  if(!G||!G.blok||G.podglad||G.nauka)return;
  G.otwarte=[];G.blok=false;G.tura=nastepnaTura();
  rozglos();
}
/* Nowe losowanie, zmiana poziomów i trybu. We dwoje: jedna osoba proponuje, druga musi potwierdzić. */
function zaproponuj(lista,tryb,gracz,z){
  if(!G||G.prop||!Array.isArray(lista)||!Object.hasOwn(TRYBY,tryb))return;
  const poziomy=POZIOMY.filter(p=>lista.includes(p));
  if(!poziomy.length||zaMalo(poziomy,ileTrzeba({...G,tryb})))return;
  if(rola==='solo')return nowaGra([G.imiona[0]],{...G,poziomy,tryb});
  if(!Number.isInteger(z)||z===gracz||!obecni().includes(z))z=obecni().find(i=>i!==gracz);
  G.prop={id:losuj(1e9),kto:gracz,poziomy,tryb,z,zgody:[gracz]};G.odmowa=null;rozglos();
}
function odpowiedz(id,zgoda,gracz){
  if(!G)return;
  if(G.odmowa===gracz&&id===0){G.odmowa=null;return rozglos()}
  const p=G.prop;
  if(!p||p.id!==id)return;
  if(p.kto===gracz){if(!zgoda){G.prop=null;rozglos()}return} // autor może tylko wycofać
  if(!zgoda){G.prop=null;G.odmowa=p.kto;return rozglos()}
  if(!p.zgody.includes(gracz))p.zgody.push(gracz);
  if(!zgodni())rozglos();
}
/* nowa gra rusza dopiero, gdy zgodzą się wszyscy obecni */
function zgodni(){
  const p=G.prop;if(!obecni().every(i=>p.zgody.includes(i)))return false;
  nowaGra(G.imiona,{...G,poziomy:p.poziomy,tryb:p.tryb,gracze:[p.kto,p.z].sort((a,b)=>a-b)});return true;
}
const wyslijPropozycje=(poziomy,tryb,z)=>rola==='gosc'?Siec.wyslij({t:'prop',poziomy,tryb,z}):zaproponuj(poziomy,tryb,0,z);
const wyslijOdpowiedz=(id,zgoda)=>rola==='gosc'?Siec.wyslij({t:'odp',id,zgoda}):odpowiedz(id,zgoda,0);
function rozglos(){
  sesja('gra',{rola,kod,G,goscie:rola==='host'?goscie:undefined});
  if(rola==='host')Siec.stan();
  rysuj();
}
function ruch(i){
  if(rola==='gosc')Siec.wyslij({t:'karta',i});
  else odkryj(i,0);
}

/* ---------- rysowanie ---------- */
const ja=()=>rola==='gosc'?mojNr:0;
function ekran(id){for(const e of ['start','pokoj','gra'])$(e).hidden=e!==id;window.scrollTo(0,0)}

let narysowana=null, znanych=0, kafle=[], bylyOtwarte=[];
function rysuj(){
  if($('gra').hidden)ekran('gra');
  $('gra').dataset.tryb=G.tryb;
  $('gra').dataset.popup=G.zeSwiata&&G.tryb!=='swiat'?'1':'';$('popupTytul').textContent=TRYBY[G.tryb];$('pokazPanel').textContent=G.tryb==='swiat'?'Ustawienia':'Zmień grę';
  for(const t in GRY)if(t!==G.tryb)GRY[t].stop();
  $('doSwiata').hidden=!G.zeSwiata;rysujRozmowe();
  if(G.tryb!=='memory')return GRY[G.tryb].rysuj();
  const nowa=narysowana!==G.id,uczySie=!!G.nauka,byloNauki=$('gra').dataset.nauka==='1';
  $('gra').dataset.nauka=uczySie?'1':'';
  if(nowa){
    narysowana=G.id;znanych=G.kolej.length;$('arkusz').hidden=true;$('lista').textContent='';
    G.kolej.forEach(s=>$('lista').prepend(wpis(s)));
    kafle=G.talia.map(([s,j],i)=>{
      const b=el('button','karta '+j),sr=el('span','srodek'),przod=el('span','przod');
      b.type='button';sr.setAttribute('aria-hidden','true');
      const t=el('span','',G.slowa[s][j==='es'?1:2]);t.lang=j;
      przod.append(t);sr.append(el('span','tyl'),przod);b.append(sr);
      if(j==='pl'&&window.FOTO[G.slowa[s][1]]){b.classList.add('zeZdj');przod.prepend(zdjecie(s))}
      b.onclick=()=>{$('arkusz').hidden=true;ruch(i)};
      return b;
    });
    bylyOtwarte=[];ostatnieZdarz=G.proby;zamknijStos();$('stol').classList.remove('fin');$('plansza').classList.toggle('zdjecia',ust.zdjecia);
    G.talia.forEach(([s],i)=>{if(G.czyje[s]!==null)kafle[i].classList.add('zabrana')});
    const pola=[...kafle];
    if(G.kol*G.wie%2){const s=el('div','srodkowy');s.setAttribute('aria-hidden','true');pola.splice(pola.length/2,0,s)} // nieparzysta plansza: ozdobny środek
    $('plansza').replaceChildren(...pola);$('plansza').scrollLeft=0;
    ustawPanel();
    Studio.nowaGra();
    uloz();window.scrollTo(0,0);
  }else if(byloNauki&&!uczySie){uloz();window.scrollTo(0,0)}
  rysujNauke(nowa);
  const moja=G.tura===ja(), online=rola!=='solo', fin=koniec();
  kafle.forEach((b,i)=>{
    const [s,j]=G.talia[i],c=G.czyje[s],widac=c!==null||G.podglad>0||G.otwarte.includes(i);
    // druga karta musi być w drugim języku
    const zla=c===null&&G.otwarte.length===1&&i!==G.otwarte[0]&&j===G.talia[G.otwarte[0]][1];
    b.classList.toggle('zlyJezyk',zla);b.setAttribute('aria-disabled',zla);
    b.classList.toggle('widac',widac);
    b.classList.toggle('para',c!==null);
    b.classList.toggle('moja',c!==null&&c===ja());
    b.classList.toggle('jego',c!==null&&c!==ja());
    b.setAttribute('aria-label',`Karta ${i+1}, ${j==='es'?'hiszpańska':'polska'}: `+(widac?G.slowa[s][j==='es'?1:2]+(c!==null?' (znaleziona)':''):'zakryta'));
  });
  // na dużej planszy pokaż kartę, którą odkryła druga osoba poza ekranem
  const swieza=G.otwarte.find(i=>!bylyOtwarte.includes(i));
  if(online&&!moja&&swieza!==undefined&&!nowa)kafle[swieza].scrollIntoView({behavior:'smooth',block:'nearest',inline:'nearest'});
  if(!nowa){
    if(G.kolej.length>znanych)swietuj(G.kolej[G.kolej.length-1],fin);
    else if(swieza!==undefined){const slychac=!online||moja;if(slychac)Dzwiek.karta();if(G.blok){if(slychac)Dzwiek.pudlo();Studio.pudlo()}} // słychać tylko własne karty
  }
  bylyOtwarte=[...G.otwarte];
  $('odliczanie').hidden=!G.podglad;$('odliczanie').textContent=G.podglad?`Zapamiętaj karty! Zakryją się za ${G.podglad} s`:'';
  rysujPropozycje();
  $('plansza').classList.toggle('czeka',online&&!moja&&!fin&&!G.podglad);

  $('wynik').replaceChildren(...(online?[ja(),...inni()].map(g=>{
    return gracz(g,G.imiona[g]||nick(g),'gracz '+(g===ja()?'ja':'on')+(g===G.tura&&!fin?' tura':''));
  }):[gracz(0,`próby: ${G.proby}`,'gracz ja solo')]));
  $('reakcje').hidden=!online;
  zapiszZdarzenie(nowa);
  if(!nowa&&G.kolej.length>znanych)zabierz(G.kolej.slice(znanych));

  if(G.kolej.length>znanych){
    const s=G.kolej[G.kolej.length-1];
    G.kolej.slice(znanych).forEach(x=>{const li=wpis(x);li.classList.add('nowe');$('lista').prepend(li)});
    znanych=G.kolej.length;
    $('arkusz').hidden=true;Studio.para(s);
    $('glos').textContent=`Para: ${G.slowa[s][1]}, ${G.slowa[s][2]}`;
  }else if(online&&!fin)$('glos').textContent=moja?'Twoja kolej':'Teraz gra: '+nick(G.tura);
  Studio.rysuj(moja,online,fin);
  $('pusto').hidden=G.kolej.length>0;
  const byl=$('koniec').hidden;
  $('koniec').hidden=!fin;
  if(fin&&byl){
    const {a,b}=porownaj(),gra=G.id,rekord=nowa?'':rekordProb();
    setTimeout(()=>{if(G&&G.id===gra&&koniec())$('stol').classList.add('fin')},nowa?0:4500); // chwila na ostatnie objaśnienie w telewizorze
    $('koniecTytul').textContent=!online?'Wszystkie pary znalezione':tytulKonca();
    $('koniecOpis').textContent=online?`${punktyKonca()} Kliknij stosik, żeby powtórzyć słowa.`:`Próby: ${G.proby}, punkty: ${a}. ${rekord}`;
    $('koniecOpis').textContent+=nagrodaSwiata(!online||a>b);
    document.querySelector('aside').scrollTop=0;
  }
}
function ustawPanel(){
  opcje('trybGra','radio',Object.keys(TRYBY),[G.tryb],TRYBY);opcje('poziomyGra','checkbox',POZIOMY,G.poziomy);opisPanelu();panel(false);
  $('zapros').hidden=rola==='solo';$('zaprosKod').textContent=kod||'';
}
let pokazana='';
const czekamyNa=p=>obecni().filter(i=>!p.zgody.includes(i)).map(nick).join(', ');
function rysujPropozycje(){
  const p=G.prop,b=$('propozycja'),klucz=p?'p'+p.id+p.zgody.join():G.odmowa===ja()?'odmowa':'';
  opisPanelu();
  if(klucz===pokazana&&b.hidden===!klucz)return;
  pokazana=klucz;b.hidden=!klucz;
  if(!klucz){b.replaceChildren();return uloz()}
  const guzik=(tekst,klasa,id,zgoda)=>{const g=el('button',klasa,tekst);g.type='button';g.onclick=()=>wyslijOdpowiedz(id,zgoda);return g};
  const opis=t=>el('p','',t);
  if(!p)b.replaceChildren(opis((G.imiona.length>2?'Ktoś':'Druga osoba')+' nie zgadza się na zmianę. Gracie dalej.'),guzik('OK','drugi',0,false));
  else if(p.kto===ja())b.replaceChildren(opis(`Czekam na zgodę${G.imiona.length>2?': '+czekamyNa(p):' drugiej osoby'}. Nowe losowanie: ${TRYBY[p.tryb]}, ${p.poziomy.join(', ')}.`),guzik('Wycofaj','drugi',p.id,false));
  else if(p.zgody.includes(ja()))b.replaceChildren(opis(`Zgoda wysłana. Czekamy jeszcze na: ${czekamyNa(p)}.`));
  else{
    $('arkusz').hidden=true;panel(false);
    b.replaceChildren(opis(`${nick(p.kto)} proponuje nowe losowanie: ${TRYBY[p.tryb]}, ${p.poziomy.join(', ')}.`+(p.tryb==='karty'&&G.imiona.length>2?` Walczą: ${nick(p.kto)} i ${nick(p.z)}, reszta kibicuje.`:'')+(koniec()||G.tryb==='swiat'?'':' Obecna gra i wynik przepadną.')),guzik('Zgadzam się','glowny',p.id,true),guzik('Nie','drugi',p.id,false));
  }
  zamknijStos();uloz();
}
const zaznaczone=gdzie=>[...$(gdzie).querySelectorAll(':checked')].map(i=>i.value);
function opisPanelu(){
  if(!G)return;
  const tryb=zaznaczone('trybGra')[0]||G.tryb,brak=zaMalo(zaznaczone('poziomyGra'),ileTrzeba({...G,tryb}));
  $('panelOpis').textContent=brak||(tryb==='swiat'?'W świecie Twoje słowa i poziom zostają zapisane.'+(rola==='solo'?'':' Zmiana wymaga zgody wszystkich.'):rola==='solo'?'Losowanie zaczyna nową grę.':'Nowa gra ruszy dopiero, gdy wszyscy się zgodzą.');
  $('losuj').textContent=tryb==='swiat'?'Wejdź do świata':'Losuj nowe słowa';
  $('losuj').disabled=!!brak||!!G.prop;$('jeszcze').disabled=!!G.prop;
}
/* wspólny koniec quizu i kart; wygrana: 1, 0 albo -1 */
function finisz(nowa,opis,wygrana,kto){
  if(!$('koniec').hidden)return;
  const {a,b,kto:naj}=porownaj();if(wygrana===undefined){wygrana=Math.sign(a-b);kto=naj}
  $('koniec').hidden=false;$('koniecTytul').textContent=!wygrana?'Remis':wygrana>0?'Wygrywasz!':`Wygrywa ${G.imiona[kto]||(G.imiona.length>2?nick(kto):'druga osoba')}`;
  $('koniecOpis').textContent=opis+nagrodaSwiata(wygrana>0);$('stol').classList.add('fin');if(!nowa)Dzwiek.koniec();window.scrollTo(0,0);
}
/* gra zaczęta w świecie daje tam doświadczenie, raz na grę */
function nagrodaSwiata(wygrana){
  if(!G.zeSwiata||sesja('nagroda')===G.id)return '';
  sesja('nagroda',G.id);const ile=Math.min(20,paryGracza(ja()).length*2)+(wygrana?10:0),p=trwale('swiat');
  if(!p||!ile)return '';p.xp+=ile;trwale('swiat',p);return ` W świecie: +${ile} pkt doświadczenia.`;
}
function panel(otwarty){$('panel').classList.toggle('otwarty',otwarty);$('pokazPanel').setAttribute('aria-expanded',otwarty)}
/* ---------- nauka słów przed grą ---------- */
function rysujNauke(nowa){
  if(!G.nauka)return $('naukaLista').textContent='';
  if(nowa||!$('naukaLista').children.length){
    $('naukaLista').replaceChildren(...G.slowa.map((_,s)=>wpis(s)));
    $('naukaTytul').textContent=`Poznaj ${G.slowa.length} ${/^([2-4]|.*[^1][2-4])$/.test(G.slowa.length)?'słowa':'słów'} z tej gry`;
  }
  const n=G.nauka,moj=n.start.includes(ja()),b=$('naukaStart'),wielu=obecni().length>2,kto=wielu?n.start.map(nick).join(', '):nick(inni()[0]);
  b.disabled=moj;b.textContent=moj?`Start za ${n.sek} s`:n.sek?`Start (${n.sek})`:'Start';
  $('naukaOpis').textContent=rola==='solo'?'Karty rozłożą się, gdy naciśniesz Start.':
    moj&&wielu?`Gotowe osoby: ${n.start.length} z ${obecni().length}. Gdy wszyscy nacisną Start, gra ruszy od razu.`:
    moj?`Czekasz na drugą osobę. Gdy też naciśnie Start, gra ruszy od razu.`:
    n.sek?`${wielu?'Gotowe osoby: '+kto+'.':kto+' już chce grać!'} Gra ruszy za ${n.sek} s albo od razu, gdy naciśniesz Start.`:
    `Gdy jedna osoba naciśnie Start, ${wielu?'reszta ma':'druga ma'} jeszcze ${CZEKA_NA_START} sekund.`;
}

/* ---------- studio teleturnieju: bohaterowie w fotelach, telewizor i publiczność ---------- */
const Studio=(function(){
  const LUDZIE=[...'👵👴👩👨🧔👱🧕👳🧑👧👦👲'].concat(['👩‍🦰','👨‍🦱','👩‍🦳','👨‍🦲','👩‍🦱','👨‍🦰','👩🏽','👨🏿','👩🏿‍🦱','🧔🏽','👨🏻','👩🏼']);
  let ostatnie=null,czas=0;
  const widz=i=>{const w=el('span','widz');w.append(el('i','',LUDZIE[(i*7+3)%LUDZIE.length]));w.style.setProperty('--z',(i*37%100)/100+'s');return w};
  function sadzaj(id,ile,od){const m=$(id);if(m.children.length!==ile)m.replaceChildren(...Array.from({length:ile},(_,i)=>widz(i+od)))}
  function usadz(szer,boki,wys){ // tylu widzów, ile jest miejsca
    sadzaj('widowniaDol',Math.max(6,Math.floor(szer/46))*(szer>700?2:1),0);
    sadzaj('widowniaTyl',Math.max(4,Math.floor(szer/52)),5);
    const kol=Math.min(3,Math.floor(boki/54)),rz=Math.max(0,Math.floor(wys/56));
    for(const [id,od] of [['widowniaL',11],['widowniaP',29]]){$(id).style.width=kol*54+'px';sadzaj(id,kol*rz,od)}
  }
  function nastroj(k,ms){const s=$('scena');s.classList.remove('brawa','ojej');void s.offsetWidth;s.classList.add(k);clearTimeout(czas);czas=setTimeout(()=>s.classList.remove(k),ms)}
  function fotel(g,klasa){
    const f=el('div','fotel '+klasa);
    if(g===null){const a=el('span','awatar','🤵');a.setAttribute('aria-hidden','true');f.append(a,el('b','','Don Ramón'))}
    else f.append(awatar((G.postacie||[])[g]),el('b','',rola==='solo'?'Ty':nick(g)));
    return f;
  }
  function ekranTv(...t){const e=$('tvEkran');e.replaceChildren(...t);e.scrollTop=0}
  return {
    usadz,
    nowaGra(){ostatnie=G.kolej.length?G.kolej[G.kolej.length-1]:null;$('tvEkran').dataset.co='';if(ostatnie!==null)this.pokaz(ostatnie)},
    pokaz(s){ostatnie=s;$('tvEkran').dataset.co='para';ekranTv(trescHasla(s))},
    para(s){this.pokaz(s);nastroj('brawa',2600);if(mojaPara(s))Dzwiek.oklaski()},
    pudlo(){nastroj('ojej',1500)},
    rysuj(moja,online,fin){
      const j=ja(),chce=(online?[j,...inni()]:[0,null]).map((g,i)=>fotel(g,(i?'on':'ja')+(!fin&&(online?G.tura===g:!i)?' tura':'')));
      const klucz=JSON.stringify([G.imiona,G.postacie,G.tura,fin,j,G.nieobecni]);
      if($('fotele').dataset.k!==klucz){$('fotele').dataset.k=klucz;$('fotelJa').replaceChildren(chce[0]);$('fotelOn').replaceChildren(...chce.slice(1));$('fotelOn').classList.toggle('wielu',chce.length>2)}
      if(ostatnie===null){
        const t=G.podglad?`¡Atención! Karty zakryją się za ${G.podglad} s`:'Szukamy pierwszej pary!';
        if($('tvEkran').dataset.co!==t){$('tvEkran').dataset.co=t;ekranTv(el('p','tvNapis','Memory español'),el('p','tvPod',t))}
      }
    },
    powieksz(){if(ostatnie!==null)pokazArkusz(ostatnie)}
  };
})();

/* ---------- dźwięki i serie ---------- */
const Dzwiek=(function(){
  let ctx=null,mn=1,milczy=false,wl=trwale('dzwiek')!==false;
  const AKORDY=[[60,64,67,72,76],[65,69,72,76,79],[62,65,69,72,77],[67,71,74,76,79],[57,64,69,72,76],[65,69,72,74,77]]; // C, Fmaj7, Dm7, G6, Am, F6
  // przeglądarka pozwala na dźwięk dopiero po dotknięciu strony
  // telefony uznają dopiero puszczenie palca, dlatego kilka zdarzeń
  const obudz=()=>{ctx=window.Glosnia.obudz()};
  for(const z of ['pointerdown','pointerup','touchend','click','keydown'])addEventListener(z,obudz,true);
  function struna(midi,za,glosnosc=.2,dlugo=.9){
    if(!wl||milczy||!ctx||ctx.state!=='running')return;
    glosnosc*=mn;const t=ctx.currentTime+za,f=440*2**((midi-69)/12),g=ctx.createGain(),lp=ctx.createBiquadFilter();
    lp.type='lowpass';lp.frequency.setValueAtTime(f*7,t);lp.frequency.exponentialRampToValueAtTime(f*1.5,t+dlugo*.6);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(glosnosc,t+.006);g.gain.exponentialRampToValueAtTime(.0005,t+dlugo);
    for(const [typ,m,r] of [['triangle',1,1],['sawtooth',1.003,.25]]){
      const o=ctx.createOscillator(),v=ctx.createGain();o.type=typ;o.frequency.value=f*m;v.gain.value=r;
      o.connect(v).connect(lp);o.start(t);o.stop(t+dlugo);
    }
    lp.connect(g).connect(ctx.destination);
  }
  // dzwonek: czysty ton z cichą oktawą, która szybko gaśnie; bez brzęczących składowych
  function dzwonek(midi,za,glosnosc,dlugo,atak=.012){
    if(!wl||milczy||!ctx||ctx.state!=='running')return;
    const t=ctx.currentTime+za,f=440*2**((midi-69)/12);
    for(const [m,r,d] of [[1,1,1],[2,.16,.45]]){
      const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*m;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(glosnosc*mn*r,t+atak);g.gain.exponentialRampToValueAtTime(.0002,t+dlugo*d);
      o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+dlugo*d+.02);
    }
  }
  let szum=null;const szmer=()=>{if(!szum||szum.sampleRate!==ctx.sampleRate){szum=ctx.createBuffer(1,ctx.sampleRate*.5|0,ctx.sampleRate);const d=szum.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return szum};
  return {
    karta(){struna(76,0,.05,.12)},
    pudlo(){struna(53,.25,.12,.5);struna(52,.4,.12,.7)},
    // brawa: krótkie trzaski szumu, najpierw gęste, potem cichnące
    oklaski(){
      if(!wl||milczy||!ctx||ctx.state!=='running')return;
      const sr=ctx.sampleRate,b=ctx.createBuffer(1,sr*1.8,sr),d=b.getChannelData(0);
      for(let k=0;k<230;k++){const t=Math.random()**1.5*1.7,o=t*sr|0,gl=(1-t/1.8)*(.3+Math.random()*.7);for(let i=0;i<sr*.012&&o+i<d.length;i++)d[o+i]+=(Math.random()*2-1)*gl*Math.exp(-i/(sr*.003))}
      const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=1500;f.Q.value=.6;g.gain.value=.09*mn;
      s.connect(f).connect(g).connect(ctx.destination);s.start(ctx.currentTime+.35);
    },
    gra(nuty,co){nuty.forEach((n,i)=>struna(n,i*co,.13,.5))},
    // seria: ciche dzwonki. Każdy krok to następny łagodny akord, a nie wyższy i głośniejszy dźwięk; od trzeciego dochodzi miękkie tło
    para(seria){
      const n=Math.max(1,seria|0),a=AKORDY[(n-1)%AKORDY.length],ile=Math.min(n+1,5);
      for(let i=0;i<ile;i++)dzwonek(a[i]+12,.1+i*.095,.12-i*.01,1.1+i*.12);
      if(n>2)for(const m of a.slice(0,3))dzwonek(m,.1,.03,2.2,.16);
    },
    // kadencja andaluzyjska: a–G–F–E
    koniec(){[[57,60,64],[55,59,62],[53,57,60],[52,56,59,64]].forEach((a,k)=>a.forEach((m,i)=>struna(m+12,.7+k*.34+i*.03,.12,k===3?2:.7)))},
    // miękki krok: krótki, ciemny szmer
    krok(){
      if(!wl||milczy||!ctx||ctx.state!=='running')return;
      const t=ctx.currentTime,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=szmer();f.type='lowpass';f.frequency.value=330+Math.random()*180;
      g.gain.setValueAtTime(.11*mn,t);g.gain.exponentialRampToValueAtTime(.0004,t+.09);s.connect(f).connect(g).connect(ctx.destination);s.start(t,Math.random()*.3);s.stop(t+.1);
    },
    ciszej(ile,f){const byl=mn;mn=ile;try{f()}finally{mn=byl}},
    /* to, co robi inna osoba, widać, ale nie słychać */
    cicho(f){const byl=milczy;milczy=true;try{f()}finally{milczy=byl}},
    milczy:()=>milczy,
    wlaczony:()=>wl,
    przelacz(){wl=!wl;trwale('dzwiek',wl);obudz();return wl}
  };
})();
const spokojnie=matchMedia('(prefers-reduced-motion:reduce)');
let znikanie=0;
const mojaPara=s=>rola==='solo'||G.czyje[s]===ja();
function swietuj(s,fin){
  const n=G.seria||1;
  if(mojaPara(s))Dzwiek.para(n);if(fin)Dzwiek.koniec();
  if(n>1)okrzyk(n,(n<5?'pary':'par')+' z rzędu');
  if(!spokojnie.matches)kafle.forEach((k,i)=>{if(G.talia[i][0]===s)odlamki(k,Math.min(4+n*4,24))});
}
function okrzyk(n,opis,wolanie){
    const b=$('seria');
    b.replaceChildren(el('strong','',wolanie||(n<3?'¡Bien!':n<4?'¡Olé!':n<5?'¡Qué crack!':'¡Imparable!')),el('span','',wolanie?opis:`${n} ${opis}`));
    b.className='';void b.offsetWidth;b.className='gra';
    clearTimeout(znikanie);znikanie=setTimeout(()=>b.className='',1700);
}
/* odłamki kafelków, tym więcej, im dłuższa seria */
function odlamki(k,ile){
  if(spokojnie.matches)return;
  const r=k.getBoundingClientRect(),kolory=['#f6b830','#c2412d','#2456b8','#f7f9ff'];
  k.firstChild.animate([{scale:1},{scale:1.12},{scale:1}],{duration:380,delay:200,easing:'ease-out'});
  if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)return;
  for(let i=0;i<ile;i++){
    const o=el('i','odlamek'),kat=Math.random()*6.28,d=50+Math.random()*(50+ile*5),x=Math.cos(kat)*d,y=Math.sin(kat)*d;
    o.style.left=r.left+r.width/2+'px';o.style.top=r.top+r.height/2+'px';o.style.background=kolory[i%4];
    document.body.append(o);
    o.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:1},{transform:`translate(${x}px,${y}px) rotate(${x*3}deg)`,opacity:1,offset:.55},{transform:`translate(${x*1.2}px,${y+110}px) rotate(${x*6}deg)`,opacity:0}],
      {duration:900+Math.random()*400,delay:200,easing:'cubic-bezier(.2,.7,.4,1)',fill:'backwards'}).onfinish=()=>o.remove();
  }
}
const GLOSNIK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/></svg>';
function trescHasla(s){
  const [poziom,es,pl,rodzaj,opis]=slowo(s),f=document.createDocumentFragment();
  const h=el('div','haslo'),d=el('div'),st=el('strong','',es);st.lang='es';
  d.append(st,el('em','',`${pl} · ${poziom}`));h.append(d);
  if(ust.zdjecia&&window.FOTO[es])f.append(zdjecie(s,true));
  h.append(glosnik(es));
  const p=el('p','wyj');p.lang='es';
  p.append(el('b','',rodzaj==='t'?'Truco: ':'Origen: '),opis);
  f.append(h,p);return f;
}
function glosnik(es){
  if(!('speechSynthesis' in window))return '';
  const m=el('button','mow');m.type='button';m.innerHTML=GLOSNIK;m.setAttribute('aria-label','Posłuchaj: '+es);
  m.onclick=()=>powiedz(es);return m;
}
function wpis(s){const li=el('li');li.append(trescHasla(s));return li}
function pokazArkusz(s,poKliknieciu){
  const dalej=el('button','glowny',koniec()?'Zobacz wynik':'Dalej');dalej.type='button';
  dalej.onclick=poKliknieciu||(()=>{$('arkusz').hidden=true;if(koniec())$('koniec').scrollIntoView({behavior:'smooth',block:'start'})});
  $('arkusz').hidden=true;$('arkusz').replaceChildren(trescHasla(s),dalej);
  setTimeout(()=>{$('arkusz').hidden=false},450); // najpierw widać odwróconą kartę
}
function powiedz(tekst){
  const u=new SpeechSynthesisUtterance(tekst),g=speechSynthesis.getVoices();
  u.lang='es-ES';u.rate=.9;
  const v=g.find(x=>/^es[-_]ES/i.test(x.lang))||g.find(x=>/^es/i.test(x.lang));if(v)u.voice=v;
  speechSynthesis.cancel();speechSynthesis.speak(u);
}

/* ---------- stosiki, zdjęcia, postacie ---------- */
const szeroko=matchMedia('(min-width:900px)');
function zdjecie(s,odRazu){
  const i=el('img','foto');i.alt='';i.decoding='async';i.draggable=false;
  const src='foto/'+window.FOTO[slowo(s)[1]]+'.webp';
  if(odRazu||ust.zdjecia)i.src=src;else i.dataset.src=src;
  i.onerror=()=>i.remove();
  return i;
}
function ustawZdjecia(wl){
  ust.zdjecia=wl;trwale('ust',ust);$('zdjecia').checked=$('zdjeciaGra').checked=wl;
  if(!G)return;
  $('plansza').classList.toggle('zdjecia',wl);
  if(wl)for(const i of $('plansza').querySelectorAll('img[data-src]')){i.src=i.dataset.src;i.removeAttribute('data-src')}
  $('lista').textContent='';G.kolej.forEach(s=>$('lista').prepend(wpis(s)));
  uloz();
}
function awatar(id){
  if(id&&id[0]==='@'){const b=el('span','awatar',id.slice(1));b.setAttribute('aria-hidden','true');return b} // bot
  const p=window.POSTACIE.find(x=>x[0]===id)||window.POSTACIE[0],a=el('span','awatar');a.setAttribute('aria-hidden','true');
  if(p[3]){const i=el('img');i.alt='';i.src='postacie/'+p[3];a.append(i)}else a.textContent=p[2];
  return a;
}
const slowo=s=>typeof s==='number'?G.slowa[s]:s;
const paryGracza=g=>G.tryb==='swiat'?Swiat.slowa(g):G.tryb!=='memory'?[...(G.traf[slot(g)]||[])]:G.kolej.filter(s=>G.czyje[s]===g);
const KOLORY_OSOB=['#f6b830','#7fd6c2','#ff9db0','#b9a4ff','#9fd45f','#8fc8ff'];
function gracz(g,nazwa,klasa){
  const b=el('button',klasa),n=paryGracza(g).length,st=el('span','stosik'+(n?'':' pusty'),n);
  b.type='button';b.dataset.g=g;st.dataset.ile=Math.min(n,3);
  const ile=G.pkt[slot(g)]||0,pkt=el('b','',ile);if(G.imiona.length>2&&g!==ja())b.style.setProperty('--on',KOLORY_OSOB[g]);pkt.append(el('small','',' pkt'));
  b.append(awatar((G.postacie||[])[g]),el('i','',nazwa),pkt,st);
  b.setAttribute('aria-label',`${nazwa}, ${ile} pkt. Pokaż stosik, liczba par: ${n}`);
  b.onclick=()=>pokazStos(g);
  return b;
}
/* znaleziona para po chwili odlatuje na stosik osoby, która ją znalazła */
function zabierz(slowa){
  const gra=G.id;
  setTimeout(()=>{
    if(!G||G.id!==gra)return;
    for(const s of slowa)G.talia.forEach(([x],i)=>{
      if(x!==s)return;
      const k=kafle[i],r=k.getBoundingClientRect(),cel=document.querySelector(`.gracz[data-g="${G.czyje[s]}"] .stosik`);
      if(cel&&!spokojnie.matches&&r.bottom>0&&r.top<innerHeight){
        const c=cel.getBoundingClientRect(),lot=k.querySelector('.przod').cloneNode(true);
        lot.className='przod lot '+G.talia[i][1]+(k.classList.contains('zeZdj')&&ust.zdjecia?' zeZdj':'');
        Object.assign(lot.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
        document.body.append(lot);
        const dx=c.left+c.width/2-r.left-r.width/2,dy=c.top+c.height/2-r.top-r.height/2;
        lot.animate([{transform:'none'},{transform:`translate(${dx*.4}px,${dy*.5-30}px) rotate(-10deg) scale(.8)`,offset:.45},{transform:`translate(${dx}px,${dy}px) rotate(14deg) scale(.16)`,opacity:.5}],{duration:650,easing:'cubic-bezier(.5,0,.3,1)'}).onfinish=()=>lot.remove();
      }
      k.classList.add('zabrana');
    });
  },1150);
}
let otwartyStos=null;
function zamknijStos(){otwartyStos=null;$('stosBok').hidden=true;$('stosBok').parentNode.classList.remove('stos');if($('stosOkno').open)$('stosOkno').close()}
function trescStosu(g){
  const f=document.createDocumentFragment(),gl=el('div','stosGlowa'),x=el('button','drugi','Zamknij'),pary=paryGracza(g).reverse();
  x.type='button';x.onclick=zamknijStos;
  gl.append(awatar((G.postacie||[])[g]),el('h2','',rola==='solo'||g===ja()?'Twój stosik':`Stosik: ${nick(g)}`),x);f.append(gl);
  if(!pary.length)f.append(el('p','pusto','Jeszcze nie ma tu żadnej pary.'));
  const siatka=el('div','pary');
  pary.forEach((s,n)=>{
    const box=el('div','parka'),b=el('button','dwie'),op=el('div','wyjPary');b.type='button';op.hidden=true;b.setAttribute('aria-expanded','false');
    for(const j of ['pl','es']){
      const k=el('span','mini '+j),t=el('span','',slowo(s)[j==='es'?1:2]);t.lang=j;
      if(j==='pl'&&ust.zdjecia&&window.FOTO[slowo(s)[1]]){k.classList.add('zeZdj');k.append(zdjecie(s,true))}
      k.append(t);b.append(k);
    }
    b.onclick=()=>{op.hidden=!op.hidden;b.setAttribute('aria-expanded',!op.hidden);box.classList.toggle('otwarta',!op.hidden);if(!op.firstChild)op.append(trescHasla(s))};
    box.style.setProperty('--n',Math.min(n,14));box.append(b,op);siatka.append(box);
  });
  f.append(siatka);return f;
}
/* z boku, a gdy się tam nie mieści – na środku, na przyciemnionym tle */
function pokazStos(g){
  const byl=otwartyStos===g;zamknijStos();if(byl)return;
  $('arkusz').hidden=true;panel(false);otwartyStos=g;
  const bok=$('stosBok'),aside=bok.parentNode;
  if(szeroko.matches&&G.tryb!=='swiat'&&!$('stol').classList.contains('fin')){
    bok.replaceChildren(trescStosu(g));bok.hidden=false;aside.classList.add('stos');aside.scrollTop=0;
    if(aside.scrollHeight<=aside.clientHeight+2)return;
    bok.hidden=true;aside.classList.remove('stos');
  }
  bok.replaceChildren();$('stosOkno').replaceChildren(trescStosu(g));$('stosOkno').showModal();
}

/* ---------- trudne słowa i rekordy (zapisane na tym urządzeniu) ---------- */
let ostatnieZdarz=0;
function zapiszZdarzenie(nowa){
  const z=G.zdarz;
  if(nowa||!z||z.nr<=ostatnieZdarz)return;
  ostatnieZdarz=z.nr;
  if(z.kto!==ja())return;
  if(z.s!==null)zapamietajTrudne(z.s,z.ok);
  const r=trwale('rekordy')||{};
  if(z.ok&&G.seria>(r.seria||0)){r.seria=G.seria;trwale('rekordy',r)}
}
function zapamietajTrudne(s,ok){
  const t=trwale('trudne')||{},es=typeof s==='number'?G.slowa[s][1]:s;
  t[es]=Math.min(5,(t[es]||0)+(ok?-1:1));if(t[es]<=0)delete t[es];
  trwale('trudne',t);
}
function rekordBiegu(n,traf){
  const r=trwale('rekordy')||{},byl=(r.bieg||{})[n];
  if(byl!==undefined&&byl>=traf)return `Twój rekord: ${byl} z ${n}.`;
  if(!traf)return '';
  r.bieg=Object.assign({},r.bieg,{[n]:traf});trwale('rekordy',r);
  return `To Twój nowy rekord: ${traf} z ${n}!`;
}
function rekordProb(){
  if(rola!=='solo')return '';
  const r=trwale('rekordy')||{},k=G.kol+'×'+G.wie,byl=(r.proby||{})[k];
  if(byl&&byl<=G.proby)return `Rekord planszy ${k}: ${byl}.`;
  r.proby=Object.assign({},r.proby,{[k]:G.proby});trwale('rekordy',r);
  return byl?`Nowy rekord planszy ${k}! Poprzedni: ${byl}.`:`To Twój pierwszy rekord planszy ${k}.`;
}
function osiagniecia(){
  const r=trwale('rekordy')||{},t=Object.entries(trwale('trudne')||{}).sort((a,b)=>b[1]-a[1]).map(x=>x[0]),o=$('osiagniecia');
  o.replaceChildren();
  const proby=Object.entries(r.proby||{}),bieg=Object.entries(r.bieg||{});
  if(r.seria>1||proby.length||bieg.length){
    o.append(el('h2','','Rekordy'));const ul=el('ul');
    if(r.seria>1)ul.append(el('li','',`Najdłuższa seria: ${r.seria}`));
    proby.forEach(([k,n])=>ul.append(el('li','',`Najmniej prób na planszy ${k}: ${n}`)));
    bieg.forEach(([k,n])=>ul.append(el('li','',`Bieg do słowa: ${n} z ${k}`)));
    o.append(ul);
  }
  if(t.length)o.append(el('h2','',`Trudne słowa (${t.length})`),el('p','podpis',t.slice(0,20).join(', ')+(t.length>20?'…':'')+'. Będą się pojawiać częściej, aż je zapamiętasz.'));
}

/* ---------- reakcje ---------- */
const REAKCJE=['¡Olé!','😂','👏'];
let ostatniaReakcja=0;
$('reakcje').append(...REAKCJE.map((r,i)=>{
  const b=el('button','',r);b.type='button';b.setAttribute('aria-label','Wyślij: '+r);
  b.onclick=()=>{if(Date.now()-ostatniaReakcja<700||!Siec.jest())return;ostatniaReakcja=Date.now();Siec.wyslij({t:'reakcja',r:i});dymek(i,ja())};
  return b;
}));
function dymek(i,g){
  const r=REAKCJE[i],przy=G&&document.querySelector(`.gracz[data-g="${g}"]`);
  if(!r||!przy)return;
  const c=przy.getBoundingClientRect(),d=el('div','dymek'+(g===ja()?' moj':''),r);
  d.style.left=Math.max(60,Math.min(innerWidth-70,c.left+c.width/2))+'px';d.style.top=c.bottom+8+'px';
  document.body.append(d);setTimeout(()=>d.remove(),g===ja()?1200:2400);
  if(g!==ja())$('glos').textContent='Reakcja, '+nick(g)+': '+r;
}

/* największe karty, które mieszczą się na ekranie przy wybranym układzie */
function uloz(){
  if(!G||$('gra').hidden)return;
  if(G.tryb!=='memory')return GRY[G.tryb].uloz();
  if(G.nauka)return;
  $('gra').style.setProperty('--glowka',document.querySelector('#gra header').offsetHeight+'px');
  const p=$('plansza'),luka=G.kol>7?5:8,W=p.clientWidth-4,
    H=window.innerHeight-p.getBoundingClientRect().top-window.scrollY-18-(szeroko.matches?70:44);
  // poniżej 72 px słowa są nieczytelne: wtedy plansza się przewija
  const w=Math.floor(Math.max(72,Math.min(190,(W-luka*(G.kol-1))/G.kol)));
  const h=Math.floor(Math.min(w*1.05,Math.max(54,(H-luka*(G.wie-1))/G.wie)));
  p.style.gap=luka+'px';
  p.style.gridTemplateColumns=`repeat(${G.kol},${w}px)`;
  p.style.gridAutoRows=h+'px';
  Studio.usadz(W,(W-w*G.kol-luka*(G.kol-1))/2-10,h*G.wie+luka*(G.wie-1));
  for(const t of p.querySelectorAll('.przod span')){
    const f=t.parentNode,zdj=ust.zdjecia&&f.querySelector('.foto');
    const maxH=zdj?f.clientHeight*.5:f.clientHeight-10;
    let px=Math.min(zdj?20:26,w/5);
    do{t.style.fontSize=px+'px';px-=.5}while(px>7&&(t.scrollWidth>f.clientWidth-10||t.offsetWidth>f.clientWidth-10||t.offsetHeight>maxH));
  }
}
addEventListener('resize',uloz);
if(document.fonts){document.fonts.ready.then(uloz);document.fonts.addEventListener('loadingdone',uloz)}

/* ---------- łączność ---------- */
const Siec=(function(){
  const karta=String(Math.random()),PORCJA=4000; // PeerJS odrzuca wiadomości ponad 16 kB, więc długie idą w kawałkach
  /* gość ma jedno łącze (do gospodarza, numer 0), gospodarz po jednym do każdego gościa */
  let peer=null,lacza=new Map(),czekajace=null,proba=0,straz=0,otwarty=false,zatrzask=0;
  const otwarte=l=>!!(l&&l.c.open),jest=()=>[...lacza.values()].some(otwarte),jestGracz=i=>otwarte(lacza.get(i));
  function stworz(){
    if(peer){const p=peer;peer=null;p.destroy()}
    otwarty=false;zatrzask=Date.now();
    const p=peer=rola==='host'?new Peer(PREFIKS+kod,{debug:0}):new Peer({debug:0});
    p.on('open',()=>{if(p!==peer)return;otwarty=true;proba=0;if(rola==='gosc')polacz();else stan('Czekam na inne osoby…')});
    p.on('connection',c=>{
      if(p!==peer||rola!=='host')return c.close();
      // miejsce dostaje się dopiero po powitaniu, bo w nim są imię i postać
      sluchaj(c,d=>{if(d.t==='czesc'&&c.nr===undefined)posadz(c,d);else if(c.nr!==undefined&&(lacza.get(c.nr)||{}).c===c)odbierz(d,c.nr)});
    });
    p.on('call',c=>{if(p===peer)Glos.dzwonek(c)});
    p.on('disconnected',()=>{if(p===peer)otwarty=false});
    p.on('error',e=>{
      if(p!==peer)return;
      if(e.type==='peer-unavailable'){proba=0;stan('Nie widzę pokoju '+kod+'. Sprawdź kod i czy gra jest otwarta na pierwszym urządzeniu. Próbuję dalej…')}
      else if(e.type==='browser-incompatible')stan('Ta przeglądarka nie obsługuje połączenia między urządzeniami.');
      else if(e.type!=='unavailable-id')stan('Nie udało się połączyć. Sprawdź internet. Próbuję dalej…');
    });
  }
  function polacz(){
    if(!peer||!otwarty||jest()||document.hidden||Date.now()-proba<12000)return;
    proba=Date.now();if(czekajace){const c=czekajace;czekajace=null;c.close()}
    // ten sam numer w każdej karcie przeglądarki, żeby po powrocie z innej aplikacji nie być kolejną osobą
    let kto=trwale('kto');if(!kto)trwale('kto',kto=String(losuj(4e9))+losuj(4e9));
    const c=peer.connect(PREFIKS+kod,{reliable:true,serialization:'json',metadata:{kto,karta}});
    if(!c)return;czekajace=c;
    c.on('open',()=>{if(rola!=='gosc'||c!==czekajace)return c.close();czekajace=null;
      przyjmij(0,c);sluchaj(c,d=>{if((lacza.get(0)||{}).c===c)odbierz(d,0)});
      c.send({t:'czesc',slowa:mojeSlowa(),imie:ust.imie,postac:ust.postac,trudne:Object.keys(trwale('trudne')||{}).slice(0,80)})});
  }
  /* gospodarz wybiera miejsce: dawne tej samej osoby, wolne albo zwolnione przez kogoś, kto przestał dawać znaki życia */
  function posadz(c,d){
    const {kto='',karta:k}=c.metadata||{};let nr=goscie.findIndex((x,i)=>i&&x.kto===kto);
    if(nr>0){const l=lacza.get(nr);if(otwarte(l)&&l.c.metadata.karta!==k)try{l.c.send({t:'przejete'})}catch(e){}}
    else{
      nr=Math.max(1,goscie.length);
      if(nr>=MAKS_OSOB)nr=goscie.findIndex((x,i)=>i&&(x.wyszla||!jestGracz(i)||Date.now()-lacza.get(i).ostatnio>8000));
      if(nr<1){c.send({t:'pelny'});return setTimeout(()=>c.close(),500)}
      if(G&&G.imiona[nr]!==undefined)G.imiona[nr]=null; // nowa osoba na zwolnionym miejscu zaczyna od zera
    }
    const imie=String(d.imie||'').slice(0,14),postac=window.POSTACIE.some(p=>p[0]===d.postac)?d.postac:'lince',trudne={};
    if(Array.isArray(d.trudne))d.trudne.slice(0,80).forEach(x=>{if(typeof x==='string')trudne[x]=1});
    goscie[0]=goscie[0]||{};
    goscie[nr]={kto,postac,trudne,slowa:Array.isArray(d.slowa)?d.slowa.filter(x=>typeof x==='string').slice(0,300):[]};
    const stary=lacza.get(nr);przyjmij(nr,c);c.nr=nr;if(stary&&stary.c!==c)setTimeout(()=>stary.c.close(),400);
    if(!G)return nowaGra([ust.imie,imie],ust);
    dopisz(nr,imie,postac);G.nieobecni=(G.nieobecni||[]).filter(i=>i!==nr);
    if(G.tryb==='fabula')Fabula.doszla();
    rozglos();
  }
  function przyjmij(nr,c){
    lacza.set(nr,{c,ostatnio:Date.now()});
    c.on('close',()=>{if((lacza.get(nr)||{}).c!==c)return;lacza.delete(nr);proba=0;pokazLacze();if(rola==='host')setTimeout(sprawdzObecnosc,5000)});
    pokazLacze();
  }
  function sluchaj(c,f){
    let calosc='';c.on('error',()=>{});
    c.on('data',d=>{
      if(!d||typeof d!=='object')return;
      const l=[...lacza.values()].find(l=>l.c===c);if(l)l.ostatnio=Date.now();
      if(d.t==='kaw'){calosc=(d.i?calosc:'')+d.s;if(!d.o||calosc.length>2e6)return;try{d=JSON.parse(calosc)}catch(e){return}finally{calosc=''}}
      f(d)});
  }
  function odbierz(d,od){
    if(rola==='host'){
      // ruchy postaci, moce, dźwięki i reakcje widzą i słyszą wszyscy, nie tylko gospodarz
      if(d.t==='poz'||d.t==='reakcja'||d.t==='chod'||d.t==='sw'&&DO_WSZYSTKICH.includes(d.k))for(const [i] of lacza)if(i!==od)wyslijDo(i,{...d,od});
      if(d.t==='reakcja')dymek(d.r,od);
      else if(d.t==='karta')odkryj(d.i,od);
      else if(d.t==='start')nacisnijStart(od);
      else if(d.t==='prop')zaproponuj(d.poziomy,d.tryb,od,d.z);
      else if(d.t==='chod')Chodzik.odbierz(d,od);
      else if(d.t==='poz')Bieg.poz(d,od);
      else if(d.t==='sw')Swiat.odbierz(d,od);
      else if(d.t==='dalej'){if(G)G.tryb==='karty'?Karty.dalej(od):G.tryb==='quiz'?Quiz.dalej(od):G.tryb==='mowa'?Mowa.dalej(od):Bieg.dalej(od)}
      else if(d.t==='quiz')Quiz.odpowiedz(od,d);
      else if(d.t==='mowa')Mowa.odbierz(od,d);
      else if(d.t==='fab')Fabula.odbierz(od,d);
      else if(d.t==='glos')Glos.przyjmij(od,d.id);
      else if(d.t==='kruch')Karty.akcja(od,d.d);
      else if(d.t==='doSwiata')wrocDoSwiata();
      else if(d.t==='odp')odpowiedz(d.id,d.zgoda===true,od);
      else if(d.t==='koniec'){
        const l=lacza.get(od);lacza.delete(od);l.c.close();if(goscie[od])goscie[od].wyszla=true;
        pokazLacze('Druga osoba wyszła z gry. Może wrócić tym samym linkiem albo kodem '+kod+'.');
        sprawdzObecnosc();
      }
    }else if(rola==='gosc'){
      const kto=Number.isInteger(d.od)?d.od:0;
      if(d.t==='stan'){if(Number.isInteger(d.ja)&&d.ja>0)mojNr=d.ja;G=d.G;rysuj();pokazLacze()}
      else if(!G&&d.t!=='pelny'&&d.t!=='przejete'&&d.t!=='koniec')return;
      else if(d.t==='glosy')Glos.lista(d.l);
      else if(d.t==='chod')Chodzik.odbierz(d,kto);
      else if(d.t==='poz')Bieg.poz(d,kto);
      else if(d.t==='sw')Swiat.odbierz(d,kto);
      else if(d.t==='reakcja')dymek(d.r,kto);
      else if(d.t==='pelny'){const l=lacza.get(0);lacza.delete(0);l.c.close();stan('W tym pokoju nie ma już wolnego miejsca. Próbuję dalej…');pokazLacze()}
      else if(d.t==='przejete'){wyjdz();blad('Gra jest teraz otwarta w innej karcie albo na innym urządzeniu.')}
      else if(d.t==='koniec'){wyjdz();blad('Osoba, która założyła pokój, zakończyła grę.')}
    }
  }
  const DO_WSZYSTKICH=['ja','poz','moc','najem'];
  // co 3 s: znak życia, a gdy coś padło (uśpiony telefon, zmiana sieci) – łączenie od nowa
  function pilnuj(){
    if(!rola||rola==='solo')return;
    wyslij({t:'zyje'});Glos.tyk();
    for(const [i,l] of [...lacza])if(Date.now()-l.ostatnio>CISZA){lacza.delete(i);proba=0;l.c.close();pokazLacze();if(rola==='host')setTimeout(sprawdzObecnosc,5000)}
    if(!peer||peer.destroyed){if(Date.now()-zatrzask>4000)stworz()}
    else if(!otwarty){
      // przy żywym połączeniu nie wolno niszczyć peera, wystarczy odnowić serwer spotkań
      if(!jest()&&Date.now()-zatrzask>10000)stworz();
      else if(peer.disconnected){try{peer.reconnect()}catch(e){}}
    }
    else {zatrzask=Date.now();if(rola==='gosc')polacz()}
  }
  function nadaj(c,d){
    if(!c.open)return;
    try{
      const s=JSON.stringify(d);if(s.length<=PORCJA)return c.send(d);
      for(let i=0;i<s.length;i+=PORCJA)c.send({t:'kaw',i,o:i+PORCJA>=s.length,s:s.slice(i,i+PORCJA)});
    }catch(e){}
  }
  const wyslijDo=(i,d)=>{const l=lacza.get(i);if(l)nadaj(l.c,d)};
  function wyslij(d){for(const l of lacza.values())nadaj(l.c,d)}
  const rozeslij=()=>{for(const [i] of lacza)wyslijDo(i,{t:'stan',G,ja:i})};
  function start(){stop();stworz();straz=setInterval(pilnuj,3000)}
  function stop(){
    clearInterval(straz);
    const p=peer,byly=[...lacza.values()].filter(otwarte);peer=czekajace=null;lacza=new Map();proba=0;
    for(const l of byly)try{l.c.send({t:'koniec'})}catch(e){}
    if(p)setTimeout(()=>p.destroy(),byly.length?300:0);
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){for(const l of lacza.values())l.ostatnio=Math.max(l.ostatnio,Date.now()-CISZA+10000);pilnuj()}});
  return {jest,jestGracz,wyslij,stan:rozeslij,start,stop,peer:()=>peer};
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
  if(!window.RTCPeerConnection)return blad('Ta przeglądarka nie obsługuje gry na kilka urządzeń.');
  rola='host';G=null;goscie=[];kod=Array.from({length:6},()=>ZNAKI[losuj(ZNAKI.length)]).join('');
  trwale('pokoj',kod);sesja('gra',{rola,kod,G});czekajWPokoju();Siec.start();
}
function dolacz(k){
  k=k.toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(k.length!==6)return blad('Kod pokoju ma 6 znaków.');
  rola='gosc';G=null;kod=k;drugieOkno=trwale('pokoj')===k;narysowana=null;sesja('gra',{rola,kod,G:null});history.replaceState(null,'','#'+k);
  $('pokojTytul').textContent='Dołączam do gry';$('pokojHost').hidden=true;stan('Szukam pokoju '+k+'…');
  ekran('pokoj');Siec.start();
}
function wyjdz(){
  clearTimeout(czasomierz);Glos.stop();Siec.stop();for(const t in GRY)GRY[t].stop();
  rola=null;G=null;kod=null;drugieOkno=false;narysowana=null;sesja('gra',null);
  history.replaceState(null,'',location.pathname+location.search);
  if(blokada){blokada.release().catch(()=>{});blokada=null}
  $('arkusz').hidden=true;$('lacze').hidden=true;$('koniec').hidden=true;blad('');zamknijStos();$('stol').classList.remove('fin');trybGoscia(null);osiagniecia();ekran('start');
}

/* ---------- ekran startowy ---------- */
function opcje(gdzie,typ,wartosci,wybrane,nazwy){
  $(gdzie).replaceChildren(...wartosci.map(v=>{
    const l=el('label'),i=el('input');i.type=typ;i.name=gdzie;i.value=v;i.checked=wybrane.includes(v);
    l.append(i,el('span','',nazwy?nazwy[v]:v));return l;
  }));
}
const apiGier={$,el,losuj,tasuj,Dzwiek,okrzyk,odlamki,awatar,gracz,wpis,glosnik,rysujPropozycje,nagrodaSwiata,rekordBiegu,ja,rozglos,
  stan:()=>G,obecni,inni,nick,porownaj,tytulKonca,punktyKonca,
  zegar(f,ms){clearTimeout(czasomierz);czasomierz=setTimeout(f,ms)},
  gotowe:()=>rola!=='host'||Siec.jest(), // bez drugiej osoby czas stoi
  gosc:()=>rola==='gosc',
  wyslij:d=>Siec.wyslij(d),
  nowyEkran(){narysowana=null;kafle=[];$('stol').classList.remove('fin');$('koniec').hidden=true;$('arkusz').hidden=true;zamknijStos();ustawPanel();window.scrollTo(0,0)},
  arkusz(s,dalej){if(!szeroko.matches)pokazArkusz(s,dalej)},
  zapiszWynik(s,ok,seria){
    zapamietajTrudne(s,ok);
    const r=trwale('rekordy')||{};if(ok&&seria>(r.seria||0)){r.seria=seria;trwale('rekordy',r)}
  }
};
const mojeSlowa=()=>(trwale('swiat')||{}).slowa||[];
const wrocDoSwiata=()=>{if(G&&G.zeSwiata&&koniec())nowaGra(rola==='solo'?[G.imiona[0]]:G.imiona,{...G,tryb:'swiat'})};
const Bieg=window.stworzBieg(apiGier);
Object.assign(apiGier,{zdjecie,trescHasla,finisz,pytania:Bieg.pytania,zapamietaj:zapamietajTrudne});
const Quiz=window.stworzQuiz(apiGier),Mowa=window.stworzMowe(apiGier),Karty=window.stworzKarty(apiGier);
const Swiat=window.stworzSwiat(Object.assign({trwale,karty:Karty,tryby:TRYBY,zagraj:(tryb,z)=>wyslijPropozycje(G.poziomy,tryb,z),slowaOsoby(i,s){if(goscie[i])goscie[i].slowa=s},trudne:()=>trwale('trudne')||{},rozglosLokalnie:()=>{if(G&&G.tryb==='swiat')Swiat.rysuj()}},apiGier));
/* rozmowa głosowa działa w każdym trybie, gdy w pokoju jest więcej osób */
const Glos=window.stworzGlos({$,el,ja,host:()=>rola==='host',online:()=>!!rola&&rola!=='solo'&&!!G,peer:()=>Siec.peer(),jestGracz:i=>Siec.jestGracz(i),wyslij:d=>Siec.wyslij(d),zmiana:()=>{rysujRozmowe();if(G&&G.tryb==='fabula')Fabula.glosZmiana()}});
function rysujRozmowe(){
  const b=$('rozmowa'),wl=Glos.wlaczony(),czeka=!wl&&G&&inni().filter(i=>Glos.stan(i));b.hidden=!rola||rola==='solo'||!Glos.moze();b.setAttribute('aria-pressed',wl);b.disabled=Glos.trwa();b.classList.toggle('czeka',!!(czeka&&czeka.length));
  b.title=Glos.blad()||(wl?'Wyłącz rozmowę głosową':czeka&&czeka.length?`${nick(czeka[0])} czeka na rozmowę`:'Włącz rozmowę głosową');b.setAttribute('aria-label',b.title);if(Glos.blad())$('glos').textContent=Glos.blad();
}
$('rozmowa').onclick=()=>Glos.przelacz();
const Fabula=window.stworzFabule(Object.assign({trwale,Glos,pasuje:(...a)=>Mowa.pasuje(...a),rysunek:n=>Swiat.rysunek(n),zagraj:tryb=>wyslijPropozycje(G.poziomy,tryb)},apiGier));
const Chodzik=window.stworzChodzik(Object.assign({trwale,postac:i=>Swiat.postac(i)},apiGier));
const GRY={bieg:Bieg,quiz:Quiz,mowa:Mowa,karty:Karty,swiat:Swiat,fabula:Fabula};
/* ze strony głównej wchodzi się adresem ?swiat: od razu wybrany jest otwarty świat */
if(new URLSearchParams(location.search).has('swiat')){ust={...ust,tryb:'swiat'};document.title='Świat słów: hiszpański za darmo';$('start').querySelector('h1').textContent='Świat słów'}
opcje('tryb','radio',Object.keys(TRYBY),[ust.tryb],TRYBY);
opcje('rund','radio',[5,10,15,20],[ust.rund]);
opcje('sek','radio',[5,7,10,15],[ust.sek]);
opcje('poziomy','checkbox',POZIOMY,ust.poziomy);
for(const id of ['kol','wie']){
  for(let n=2;n<=MAKS;n++)$(id).append(new Option(n,n));
  $(id).value=ust[id];
}
function opisRozmiaru(){
  const n=ust.kol*ust.wie,par=parNa(ust.kol,ust.wie),bieg=ust.tryb==='bieg'||ust.tryb==='quiz'||ust.tryb==='mowa',brak=zaMalo(ust.poziomy,ileTrzeba(ust));
  $('polaMemory').hidden=ust.tryb!=='memory'||!!zaproszenie;$('potworyPole').hidden=ust.tryb!=='swiat'||!!zaproszenie;$('grafikaPole').hidden=ust.tryb!=='swiat';$('polaBieg').hidden=!bieg||!!zaproszenie;
  $('wstep').textContent={
    memory:'Najpierw poznaj słowa, potem znajdź pary: słowo po polsku i to samo po hiszpańsku. Telewizor w studiu objaśni każdą parę.',
    bieg:'Widzisz hiszpańskie słowo i 5 polskich tłumaczeń. Doprowadź swoją postać na dobre pole, zanim skończy się czas.',
    quiz:'Fiszka i cztery odpowiedzi. Kto szybciej wybierze dobrą, dostaje więcej punktów. Solo grasz z botem Luisem.',
    mowa:'Mówisz do mikrofonu: zdjęcie i polską nazwę po hiszpańsku, a hiszpańskie słowo po polsku. Kto pierwszy naciśnie „Wiem!”, ma głos. Solo grasz z botem Luisem.',
    karty:'Pojedynek na karty ze słów zdobytych w otwartym świecie, do dwóch wygranych rund. Trudniejsze słowo to silniejsza karta, ale musisz znać jego tłumaczenie. Rząd wybierasz sam: atak, łucznicy albo obrona.',
    swiat:'Chodź po świecie, fotografuj rzeczy, pomagaj mieszkańcom i zdobywaj słowa. Nowe słowa dają poziomy i moce. Postęp zapisuje się na tym urządzeniu.',
    fabula:'Historia z tajemnicą dla dwóch osób. Z miasteczka zniknęły wszystkie słowa, a każde z Was zna tylko połowę zagadki. Rozmawiacie na głos i mówicie hiszpańskie słowa do mikrofonu.'
  }[ust.tryb];
  $('rozmiarOpis').textContent=brak||`Kafelki: ${par*2}, pary: ${par}.`+(n%2?' Środkowe pole jest puste.':'')+(ust.kol>5?' Na telefonie szeroką planszę przesuwa się palcem.':'');
  $('rozmiarOpis').classList.toggle('uwaga',!!brak);$('zaloz').disabled=!!brak;$('solo').disabled=!!brak||ust.tryb==='fabula';
}
let zaproszenie=null;
opisRozmiaru();
$('imie').value=ust.imie;
$('postacie').append(...window.POSTACIE.map(p=>{
  const l=el('label'),i=el('input');i.type='radio';i.name='postac';i.value=p[0];i.checked=p[0]===ust.postac;
  l.append(i,awatar(p[0]),el('span','nazwa',p[1]));return l;
}));
if(!$('postacie').querySelector(':checked'))$('postacie').querySelector('input').checked=true;
$('zdjecia').checked=$('zdjeciaGra').checked=ust.zdjecia;
$('zdjeciaGra').onchange=e=>ustawZdjecia(e.target.checked);
osiagniecia();
/* wejście z linku: najpierw imię i postać, potem gra */
function trybGoscia(k){
  zaproszenie=k;$('akcjeGosc').hidden=!k;
  document.querySelectorAll('.tylkoGospodarz').forEach(e=>e.hidden=!!k);
  $('wstep').hidden=!!k;opisRozmiaru();
}
$('wejdz').onclick=()=>{zapiszUst();blad('');dolacz(zaproszenie)};
$('nieDolaczam').onclick=()=>{history.replaceState(null,'',location.pathname+location.search);trybGoscia(null)};
$('stosOkno').addEventListener('close',()=>{otwartyStos=null});
$('stosOkno').addEventListener('click',e=>{if(e.target===$('stosOkno'))zamknijStos()});
$('ustawienia').addEventListener('change',e=>{
  if(!zaznaczone('poziomy').length)e.target.checked=true; // co najmniej jeden poziom
  zapiszUst();opisRozmiaru();
});
function zapiszUst(){
  ust={tryb:zaznaczone('tryb')[0],rund:+zaznaczone('rund')[0],sek:+zaznaczone('sek')[0],poziomy:zaznaczone('poziomy'),kol:+$('kol').value,wie:+$('wie').value,postac:$('postacie').querySelector(':checked').value,zdjecia:$('zdjecia').checked,potwory:$('potwory').checked,grafika:$('grafika').checked,imie:$('imie').value.trim().slice(0,14)};
  trwale('ust',ust);
}
$('ustawienia').onsubmit=e=>e.preventDefault();
$('solo').onclick=()=>{zapiszUst();blad('');rola='solo';G=null;goscie=[];nowaGra([ust.imie],ust)};
$('zaloz').onclick=()=>{zapiszUst();blad('');zaloz()};
$('dolacz').onsubmit=e=>{e.preventDefault();zapiszUst();blad('');dolacz($('kod').value)};
$('anuluj').onclick=wyjdz;
$('zPopupu').onclick=()=>{if(!G)return;if(koniec())$('doSwiata').click();else if(!G.proby||confirm('Przerwać tę grę? Wynik przepadnie.'))wyslijPropozycje(G.poziomy,'swiat')};
$('zakoncz').onclick=()=>{if(!G||koniec()||G.tryb==='swiat'||!G.proby||confirm('Zakończyć tę grę? Wynik przepadnie.'))wyjdz()};
$('naukaStart').onclick=()=>rola==='gosc'?Siec.wyslij({t:'start'}):nacisnijStart(0);
$('tv').onclick=e=>{if(!e.target.closest('.mow'))Studio.powieksz()};
$('doSwiata').onclick=()=>rola==='gosc'?Siec.wyslij({t:'doSwiata'}):wrocDoSwiata();
$('jeszcze').onclick=()=>wyslijPropozycje(G.poziomy,G.tryb);
const Muzyka=window.stworzMuzyke({trwale,gram:()=>!Mowa.mowi()&&!Fabula.mowi(), // także na ekranie startowym; cisza, gdy ktoś mówi do mikrofonu
  styl:()=>!G?'swiat':G.tryb==='swiat'?Swiat.nastroj():G.tryb==='memory'?(G.nauka?'nauka':'memory'):G.tryb==='fabula'?'noc':G.tryb,
  // ostatnie sekundy na odpowiedź: 0 spokojnie, 1 tuż przed końcem
  napiecie:()=>G&&(G.faza==='pyt'||G.faza==='ruch')&&G.sek?1-G.czas/G.sek:0});
const stanMuzyki=wl=>{$('muzyka').setAttribute('aria-pressed',wl);$('muzykaStart').checked=wl};stanMuzyki(Muzyka.wlaczona());
$('muzyka').onclick=$('muzykaStart').onchange=()=>stanMuzyki(Muzyka.przelacz());
$('grafika').checked=$('grafikaGra').checked=ust.grafika!==false;
for(const id of ['grafika','grafikaGra'])$(id).onchange=e=>{ust.grafika=$('grafika').checked=$('grafikaGra').checked=e.target.checked;trwale('ust',ust);Swiat.grafika(ust.grafika)};
$('potwory').checked=ust.potwory!==false;
for(const id of ['potwory','potworyGra'])$(id).onchange=e=>{ust.potwory=$('potwory').checked=$('potworyGra').checked=e.target.checked;trwale('ust',ust);if(G&&G.tryb==='swiat')Swiat.potwory(ust.potwory)};
$('dzwiek').setAttribute('aria-pressed',Dzwiek.wlaczony());
$('dzwiek').onclick=()=>$('dzwiek').setAttribute('aria-pressed',Dzwiek.przelacz());
$('pokazPanel').onclick=()=>{$('arkusz').hidden=true;panel(!$('panel').classList.contains('otwarty'))};
$('panel').addEventListener('change',e=>{if(!zaznaczone('poziomyGra').length)e.target.checked=true;opisPanelu()});
$('panel').onsubmit=e=>{
  e.preventDefault();
  if(rola==='solo'&&G.proby&&!koniec()&&!confirm('Wylosować nową grę? Ta gra przepadnie.'))return;
  panel(false);wyslijPropozycje(zaznaczone('poziomyGra'),zaznaczone('trybGra')[0]);
};
$('zaprosLink').onclick=$('udostepnij').onclick=async e=>{
  const stan=t=>{$('pokojStan').textContent=t;if(e.target.id==='zaprosLink')$('zaprosStan').textContent=t};
  try{
    if(navigator.share)await navigator.share({title:'Memory ES–PL',url:link()});
    else{await navigator.clipboard.writeText(link());stan('Link skopiowany. Wyślij go kolejnym osobom.')}
  }catch(e){if(e.name!=='AbortError')stan('Nie udało się wysłać linku. Przepisz kod: '+kod)}
};

/* ---------- wejście z linku albo powrót po odświeżeniu ---------- */
const zapis=sesja('gra');
if(zapis&&zapis.G&&!zapis.G.tryb)zapis.G=null; // gra zapisana przez starszą wersję strony
const zHasha=location.hash.slice(1);
if(zHasha&&!(zapis&&zapis.rola!=='solo'&&zapis.kod===zHasha))trybGoscia(zHasha);
else if(zapis&&zapis.rola==='gosc'&&zapis.kod===zHasha)dolacz(zHasha);
else if(zapis&&zapis.rola==='solo'&&zapis.G){rola='solo';G=zapis.G;rysuj();wznow()}
else if(zapis&&zapis.rola==='host'){
  rola='host';kod=zapis.kod;G=zapis.G;goscie=Array.isArray(zapis.goscie)?zapis.goscie.map(x=>x||{}):[];
  if(G){rysuj();wznow()}else czekajWPokoju();
  Siec.start();pokazLacze();
}
addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(k&&k!==kod){if(rola)wyjdz();history.replaceState(null,'','#'+k);trybGoscia(k)}});
})();
