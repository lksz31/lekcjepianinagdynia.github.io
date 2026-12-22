/* Tryb „Bieg do słowa": hiszpańskie słowo, pod nim 5 polskich tłumaczeń. Każdy prowadzi swoją postać
   na wybrane pole; po czasie punkt dostaje ten, kto stoi na dobrym. Może trafić jedna osoba albo obie.
   Pozycje są w procentach planszy, więc na obu urządzeniach pola leżą tak samo. Wynik liczy gospodarz. */
window.stworzBieg=function(api){
'use strict';
const {$,el,losuj,tasuj}=api, G=()=>api.stan();
const POLA=[[3,34,45,29],[52,34,45,29],[2,68,30.5,29],[34.75,68,30.5,29],[67.5,68,30.5,29]]; // x, y, szer., wys.
const START=[[42,29],[58,29],[28,29],[72,29],[15,29],[85,29]], PREDKOSC=52, NA_WYNIK=12;
// znaczenia zbyt bliskie, żeby stały obok siebie jako dobra i zła odpowiedź
const BLISKIE=[['la entelequia','la quimera'],['el intríngulis','el busilis','el quebradero de cabeza'],['el ajetreo','el bullicio'],
  ['el sinsabor','el quebradero de cabeza','el rencor','la zozobra'],['deslumbrar','encandilar','engatusar'],['boquiabierto','patidifuso'],['terco','pertinaz'],
  ['la lluvia','el aguacero'],['menospreciar','ningunear'],['enfadado','el cascarrabias','el rencor'],['pusilánime','amilanarse','rendirse'],
  ['la duermevela','dormir'],['el esbozo','pergeñar'],['la vergüenza','el oprobio'],['la hecatombe','el fracaso'],['el recelo','sospechar','la zozobra'],
  ['la madrugada','amanecer','la víspera'],['el atardecer','la penumbra'],['ahorrar','escatimar','tacaño'],['la desidia','el hastío','apoltronarse','aburrido'],
  ['cabizbajo','cariacontecido'],['el vericueto','el atajo','la encrucijada'],['el retraso','procrastinar']];
const pole=(x,y)=>POLA.findIndex(([a,b,w,h])=>x>=a&&x<=a+w&&y>=b&&y<=b+h);

let mnie=null,cel=null,obcy={},obcyCel={},krokCzas=0,klatka=0,ostatnia=0,wyslano=0,klawisze=new Set();
let idGry=null,runda='',faza='',pola=[],duszki=[],opozniony=0;

/* ---------- zasady (gospodarz) ---------- */
function pytania(slowa,poziomy,ile=4){
  const pula=poziomy.flatMap(p=>window.SLOWKA[p].map(w=>[...w,p])),rzecz=w=>/^(el|la|los) /.test(w);
  return slowa.map((s,i)=>{
    const es=s[1],obok=new Set(BLISKIE.filter(g=>g.includes(es)).flat());
    const inne=tasuj(pula.filter(w=>w[0]!==es&&!obok.has(w[0])));
    // najpierw ta sama część mowy i ten sam poziom, żeby nie dało się zgadnąć bez znajomości słowa
    const obca=w=>(rzecz(w[0])===rzecz(es)?0:2)+(w[4]===s[0]?0:1);
    const zle=inne.sort((a,b)=>obca(a)-obca(b)).slice(0,ile).map(w=>w[1]);
    const odp=tasuj([s[2],...zle]);
    return {s:i,odp,ok:odp.indexOf(s[2])};
  });
}
function nowa(baza,o){
  return Object.assign(baza,{pyt:pytania(baza.slowa,o.poziomy),nr:0,faza:'ruch',czas:o.sek,kolej:[],gotowi:[],wyniki:null,
    traf:baza.imiona.map(()=>[]),serie:baza.imiona.map(()=>0)});
}
function tik(){
  const g=G();if(!g)return;
  if(g.faza==='stop')return api.zegar(ocen,450);
  if(g.faza==='koniec')return;
  api.zegar(()=>{
    const g=G();if(!g)return;
    if(api.gotowe()){
      g.czas--;
      if(g.czas<=0){
        if(g.faza==='wynik')return nastepne();
        g.faza='stop';
      }
      api.rozglos();
    }
    tik();
  },1000);
}
function ocen(){
  const g=G();if(!g||g.faza!=='stop')return;
  const p=g.pyt[g.nr],tu=api.obecni(),gdzie=g.imiona.map((_,i)=>tu.includes(i)?pole(...(i===api.ja()?mnie||START[0]:obcyCel[i]||obcy[i]||START[i])):-1);
  g.wyniki=gdzie.map(k=>({pole:k,ok:k===p.ok}));
  g.wyniki.forEach((w,i)=>{
    g.serie[i]=w.ok?g.serie[i]+1:0;
    w.pkt=Math.min(3,g.serie[i]);g.pkt[i]+=w.pkt;
    if(w.ok)g.traf[i].push(p.s);
  });
  g.kolej.push(p.s);g.proby++;g.faza='wynik';g.czas=NA_WYNIK;g.gotowi=[];
  api.rozglos();tik();
}
function nastepne(){
  const g=G();
  if(g.nr+1>=g.pyt.length){g.faza='koniec';return api.rozglos()}
  g.nr++;g.faza='ruch';g.czas=g.sek;g.wyniki=null;g.gotowi=[];
  api.rozglos();tik();
}
function dalej(kto){
  const g=G();if(!g||g.tryb!=='bieg'||g.faza!=='wynik'||g.gotowi.includes(kto))return;
  g.gotowi.push(kto);
  if(!sprawdz())api.rozglos();
}
const sprawdz=()=>{const g=G();if(g.faza!=='wynik'||!api.obecni().every(i=>g.gotowi.includes(i)))return false;nastepne();return true};
/* pozycja innej osoby */
function poz(d,od=1-api.ja()){
  const g=G();
  if(!g||g.tryb!=='bieg'||d.nr!==g.nr||!Number.isFinite(d.x)||!Number.isFinite(d.y))return;
  if(od===api.ja()||!START[od])return;obcyCel[od]=[Math.max(0,Math.min(100,d.x)),Math.max(0,Math.min(100,d.y))];
  if(d.stop||!obcy[od])obcy[od]=[...obcyCel[od]];
}
const nadaj=stop=>{if(mnie)api.wyslij({t:'poz',x:mnie[0],y:mnie[1],nr:G().nr,stop})};

/* ---------- ruch ---------- */
function petla(t){
  const g=G();
  if(!g||g.tryb!=='bieg'||!mnie){klatka=0;return}
  const dt=Math.min(.05,(t-ostatnia)/1000||0);ostatnia=t;
  let idzie=false;
  if(g.faza==='ruch'){
    let dx=0,dy=0;
    for(const k of klawisze){dx+=k==='l'?-1:k==='r'?1:0;dy+=k==='u'?-1:k==='d'?1:0}
    if(dx||dy){cel=null;const n=Math.hypot(dx,dy);mnie=[mnie[0]+dx/n*PREDKOSC*dt,mnie[1]+dy/n*PREDKOSC*dt];idzie=true}
    else if(cel){
      const a=cel[0]-mnie[0],b=cel[1]-mnie[1],d=Math.hypot(a,b),k=PREDKOSC*dt;
      if(d<=k){mnie=cel;cel=null;nadaj()}else{mnie=[mnie[0]+a/d*k,mnie[1]+b/d*k];idzie=true}
    }
    mnie=[Math.max(4,Math.min(96,mnie[0])),Math.max(24,Math.min(98,mnie[1]))];
    if(idzie&&t-wyslano>80){wyslano=t;nadaj()}
  }
  let inniIda=false;
  for(const i in obcy){
    let onIdzie=false;const o=obcy[i],c=obcyCel[i];
    if(c){const a=c[0]-o[0],b=c[1]-o[1],k=Math.min(1,dt*12);onIdzie=Math.hypot(a,b)>.6;obcy[i]=[o[0]+a*k,o[1]+b*k]}
    inniIda=inniIda||onIdzie;ustaw(duszki[i],obcy[i],onIdzie);
  }
  ustaw(duszki[api.ja()],mnie,idzie);
  if((idzie||inniIda)&&t-krokCzas>270){krokCzas=t;api.Dzwiek.ciszej(idzie?.8:.5,()=>api.Dzwiek.krok())} // słychać kroki każdej osoby
  if(g.faza==='ruch'){const n=pole(...mnie);pola.forEach((p,i)=>p.classList.toggle('tu',i===n))}
  klatka=requestAnimationFrame(petla);
}
function ustaw(d,p,idzie){if(!d||!p)return;d.style.left=p[0]+'%';d.style.top=p[1]+'%';d.classList.toggle('idzie',idzie)}
const arena=$('arena');
function wskaz(e){
  const g=G();if(!g||g.faza!=='ruch'||e.target.closest('.mow,#dalej'))return;
  const r=arena.getBoundingClientRect();
  cel=[Math.max(4,Math.min(96,(e.clientX-r.left)/r.width*100)),Math.max(24,Math.min(98,(e.clientY-r.top)/r.height*100))];
}
let trzyma=false;
arena.addEventListener('pointerdown',e=>{trzyma=true;wskaz(e)});
arena.addEventListener('pointermove',e=>{if(trzyma)wskaz(e)});
addEventListener('pointerup',()=>trzyma=false);addEventListener('pointercancel',()=>trzyma=false);
const KL={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',a:'l',d:'r',w:'u',s:'d'};
addEventListener('keydown',e=>{
  const g=G(),k=KL[e.key]||KL[e.key.toLowerCase()];
  if(!k||!g||g.tryb!=='bieg'||g.faza!=='ruch'||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|SELECT)$/.test(e.target.tagName))return;
  e.preventDefault();klawisze.add(k);
});
addEventListener('keyup',e=>klawisze.delete(KL[e.key]||KL[e.key.toLowerCase()]));
addEventListener('blur',()=>klawisze.clear());

function duszek(i){
  const g=G(),d=el('div','duszek '+(i===api.ja()?'ja':'on')+(g.imiona.length>1?' para'+i:''));d.append(api.awatar(g.postacie[i]));
  if(g.imiona.length>1)d.append(el('span','imie',api.nick(i)));
  return d;
}
/* ---------- rysowanie ---------- */
function rysuj(){
  const g=G(),ja=api.ja(),online=g.imiona.length>1,nowaGra=idGry!==g.id,klucz=g.id+':'+g.nr;
  if(nowaGra){
    idGry=g.id;runda='';faza='';
    api.nowyEkran();
    $('lista').textContent='';(g.faza==='wynik'?g.kolej.slice(0,-1):g.kolej).forEach(s=>$('lista').prepend(api.wpis(s)));
  }
  const nowaRunda=runda!==klucz;
  if(nowaRunda){
    runda=klucz;faza='';clearTimeout(opozniony);$('arkusz').hidden=true;
    const p=g.pyt[g.nr],es=g.slowa[p.s][1];
    mnie=[...START[ja]];cel=null;obcyCel={};obcy=Object.fromEntries(api.inni().map(i=>[i,[...START[i]]]));
    const tabl=el('div','haslo-bieg'),st=el('strong','',es);st.lang='es';tabl.append(st,api.glosnik(es));
    pola=p.odp.map((t,i)=>{
      const b=el('button','pole-odp'),s=el('span','',t),[x,y,w,h]=POLA[i];b.type='button';s.lang='pl';
      b.style.cssText=`left:${x}%;top:${y}%;width:${w}%;height:${h}%`;b.append(s);
      b.onclick=e=>{if(!e.detail)cel=[x+w/2,y+h*.75]}; // z klawiatury; dotyk obsługuje cała plansza
      return b;
    });
    duszki=g.imiona.map((_,i)=>duszek(i));
    const info=el('div','bieg-info');info.append(el('span','bieg-tekst'));
    const dal=el('button','glowny','Dalej');dal.type='button';dal.id='dalej';dal.hidden=true;dal.onclick=kliknijDalej;info.append(dal);
    arena.replaceChildren(tabl,info,...pola,...duszki);
    $('glos').textContent=`Słowo ${g.nr+1}: ${es}. Odpowiedzi: ${p.odp.join('; ')}`;
  }
  // ktoś dołączył albo wyszedł w trakcie rundy
  g.imiona.forEach((_,i)=>{if(!duszki[i]){duszki[i]=duszek(i);arena.append(duszki[i])}if(i!==ja&&!obcy[i])obcy[i]=[...START[i]];duszki[i].hidden=!api.obecni().includes(i)});
  const tekst=arena.querySelector('.bieg-tekst'),dal=$('dalej'),p=g.pyt[g.nr];
  arena.dataset.faza=g.faza;
  if(g.faza==='ruch'){
    tekst.textContent=`${g.nr+1}/${g.pyt.length}  ·  ${g.czas} s`;
    tekst.classList.toggle('malo',g.czas<=3);
    if(!nowaRunda&&g.czas<=3&&g.czas>0)api.Dzwiek.karta();
  }
  if(g.faza==='stop'&&faza!=='stop'){tekst.textContent='Stop!';cel=null;klawisze.clear();nadaj(true)}
  if(g.wyniki&&faza!=='wynik'&&(g.faza==='wynik'||g.faza==='koniec')){
    const w=g.wyniki[ja]||{},swiezo=!nowaRunda&&!nowaGra;
    pola.forEach((b,i)=>{b.classList.remove('tu');b.classList.add(i===p.ok?'dobre':'zle')});
    duszki.forEach((d,i)=>d.classList.add(g.wyniki[i]&&g.wyniki[i].ok?'radosc':'smutek'));
    const kto=g.wyniki.map((x,i)=>x.ok?api.nick(i)+' +'+x.pkt:null).filter(Boolean);
    tekst.classList.remove('malo');tekst.textContent=kto.length?kto.join(', '):'Nikt nie trafił';
    $('glos').textContent=`Dobra odpowiedź: ${p.odp[p.ok]}. ${tekst.textContent}`;
    const li=api.wpis(p.s);li.classList.add('nowe');$('lista').prepend(li);
    if(swiezo){
      api.zapiszWynik(p.s,w.ok,g.serie[ja]);
      if(w.ok){api.Dzwiek.para(g.serie[ja]);if(g.serie[ja]>1)api.okrzyk(g.serie[ja],'z rzędu')}else api.Dzwiek.pudlo();
      if(kto.length)api.odlamki(pola[p.ok],16);
    }
    opozniony=setTimeout(()=>{const n=G();if(n&&n.id+':'+n.nr===klucz&&n.faza==='wynik')api.arkusz(p.s,kliknijDalej)},swiezo?1700:0);
  }
  dal.hidden=g.faza!=='wynik';
  if(g.faza==='wynik'){const juz=g.gotowi.includes(ja);dal.disabled=juz;dal.textContent=juz?'Czekam…':`Dalej (${g.czas})`}
  faza=g.faza==='koniec'?'wynik':g.faza;

  const fin=g.faza==='koniec';
  $('wynik').replaceChildren(...(online?[ja,...api.inni()]:[0]).map(i=>api.gracz(i,online?g.imiona[i]||api.nick(i):`trafione: ${g.traf[0].length}/${g.kolej.length}`,'gracz '+(i===ja?'ja':'on')+(online?'':' solo'))));
  $('reakcje').hidden=!online;$('odliczanie').hidden=true;
  api.rysujPropozycje();
  $('pusto').hidden=g.kolej.length>0;
  const byl=$('koniec').hidden;$('koniec').hidden=!fin;
  if(fin&&byl){
    clearTimeout(opozniony);$('arkusz').hidden=true;
    const {a,b}=api.porownaj(),n=g.pyt.length,dwoje=api.obecni().length<3;
    $('koniecTytul').textContent=!online?`Trafione: ${g.traf[0].length} z ${n}`:api.tytulKonca();
    $('koniecOpis').textContent=(online?api.punktyKonca()+(dwoje?` Trafione słowa ${g.traf[ja].length} : ${g.traf[api.inni()[0]??1-ja].length}. `:` Twoje trafione słowa: ${g.traf[ja].length}. `):`Punkty: ${a}. `)+(nowaGra?'':api.rekordBiegu(n,g.traf[ja].length))+api.nagrodaSwiata(!online||a>b);
    $('stol').classList.add('fin');if(!nowaGra)api.Dzwiek.koniec();window.scrollTo(0,0);
  }
  if(nowaGra)uloz();
  if(!klatka&&!fin){ostatnia=performance.now();klatka=requestAnimationFrame(petla)}
}
function kliknijDalej(){$('arkusz').hidden=true;if(api.gosc())api.wyslij({t:'dalej'});else dalej(0)}
function uloz(){
  const gora=arena.getBoundingClientRect().top+window.scrollY;
  arena.style.height=Math.max(400,Math.min(760,window.innerHeight-gora-14))+'px';
}
function stop(){cancelAnimationFrame(klatka);klatka=0;clearTimeout(opozniony);idGry=null;runda='';mnie=null;klawisze.clear()}
return {pytania,nowa,tik,dalej,poz,rysuj,uloz,stop,sprawdz};
};
