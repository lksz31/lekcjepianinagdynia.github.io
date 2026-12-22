/* Otwarty świat. Mapa powstaje z ziarna, więc jest taka sama na obu urządzeniach.
   Mieszkańcami porusza gospodarz. Słowa, poziom i zadania każdy ma własne, zapisane na swoim urządzeniu. */
window.stworzSwiat=function(api){
'use strict';
const {$,el,losuj,tasuj}=api, G=()=>api.stan();
const OB=window.SWIAT_OBIEKTY,OKOL=window.SWIAT_OKOLICE,TX=window.SWIAT_TEKSTY,L=Object.keys(window.SLOWKA);
const W=72,H=58,START=[33.5,31.5],SZYBKOSC=5,BLISKO=1.7;
const SLOWNIK={};L.forEach(p=>window.SLOWKA[p].forEach(w=>SLOWNIK[w[0]]=[p,...w]));
const MOCE=[
 {id:'teleport',n:'Teleport',e:'✨',lv:2,cd:4},{id:'ogien',n:'Ognista kula',e:'🔥',lv:3,cd:1.2},{id:'mroz',n:'Zamrożenie',e:'❄️',lv:4,cd:8},
 {id:'wstrzas',n:'Małe trzęsienie',e:'💥',lv:5,cd:9},{id:'wielki',n:'Wielkie trzęsienie',e:'🌋',lv:8,cd:22}];
const los=a=>a[losuj(a.length)], odl=(a,b,c,d)=>Math.hypot(a-c,b-d);
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- postęp na tym urządzeniu ---------- */
let P=null;
function wczytaj(){
  P=Object.assign({ziarno:losuj(1e9),slowa:[],xp:0,zad:[],zniszczone:{},poz:null},api.trwale('swiat'));
  P.slowa=P.slowa.filter(x=>SLOWNIK[x]);
}
const zapisz=()=>api.trwale('swiat',P);
const poziom=()=>1+Math.floor(P.xp/30);
const umie=es=>P.slowa.includes(es);

/* ---------- mapa ---------- */
// 0 trawa, 1 ścieżka, 2 piasek, 3 woda, 4 śnieg, 5 pole, 6 las, 7 most, 8 bruk
let M=null,mapaObraz=null,mapaMala=null;
function budujMape(ziarno,poziomy){
  const r=rng(ziarno),kaf=new Uint8Array(W*H),twarde=new Uint8Array(W*H),rzeczy=[],I=(x,y)=>y*W+x;
  const rzeka=y=>47+3*Math.sin(y*.22),wyspa=(x,y)=>odl(x,y,12,52.5)<2.7;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let k=0;
    if(y<13)k=4;else if(x<21&&y<44)k=6;
    if(x>53&&x<68&&(y>17&&y<24||y>30&&y<40)&&x%7<5)k=5;
    if(y>43+Math.sin(x*.3))k=2;
    if(Math.abs(x-rzeka(y))<1.5)k=3;
    if(y>47.5+1.2*Math.sin(x*.35))k=3;
    if(wyspa(x,y))k=2;
    const sc=y===28&&x>5&&x<67||x===33&&y>5&&y<46||x===60&&y>14&&y<41||x===12&&y>17&&y<41||y===14&&x>32&&x<61;
    if(sc)k=k===3?7:1;
    if(x>28&&x<38&&y>24&&y<32)k=8;
    kaf[I(x,y)]=k;
  }
  const blok=(x,y)=>x<0||y<0||x>=W||y>=H||twarde[I(x,y)]||kaf[I(x,y)]===3;
  const daj=(typ,e,x,y,roz,o)=>{const q=Object.assign({typ,e,x:x+.5,y:y+.9,roz,id:typ+x+'_'+y},o);rzeczy.push(q);if(q.twardy)twarde[I(x,y)]=1;return q};
  // domy i fontanna
  for(const [x,y,e] of [[24,20,'🏠'],[29,19,'🏡'],[38,19,'🏠'],[42,23,'🏡'],[23,33,'🏡'],[28,36,'🏠'],[37,38,'⛪'],[42,32,'🏠'],[55,28.0,'🛖'],[64,30,'🏚️'],[17,24,'🛖']]){
    const q=daj('dom',e,x,y,2.75,{});q.x=x+.5;for(let a=-1;a<2;a++)for(let b=-1;b<1;b++)if(kaf[I(x+a,y+b)]!==1)twarde[I(x+a,y+b)]=1;
  }
  daj('ozdoba','⛲',33,28,2.2,{twardy:1});
  // miejsca, w których gra się w pozostałe tryby
  const miejsca=[[30,26,'🎪','memory','Teleturniej'],[36,26,'🏛️','quiz','Quiz'],[31,35,'🏟️','bieg','Arena'],[36,34,'🏰','karty','Bitwa na karty']].map(([x,y,e,tryb,n])=>daj('miejsce',e,x,y,2.1,{twardy:1,tryb,n}));
  // tajemne miejsca: wyspa (teleport), kolczaste krzaki (ogień), głazy (trzęsienie)
  const tajne=[[12,52],[6,20],[41,6]];
  const krag=(cx,cy,typ,e)=>{for(let a=-2;a<3;a++)for(let b=-2;b<3;b++){const k=I(cx+a,cy+b);if(Math.max(Math.abs(a),Math.abs(b))===2){kaf[k]=kaf[k]===1?6:kaf[k];daj(typ,e,cx+a,cy+b,1.25,{twardy:1,brama:1})}else twarde[k]=0}};
  krag(6,20,'krzak','🌵');krag(41,6,'glaz','🪨');
  const przyTajnym=(x,y)=>tajne.some(t=>odl(x,y,t[0],t[1])<4.5);
  // latarnie i głazy
  for(const [x,y] of [[31,24],[35,32],[26,27],[40,29],[34,18],[34,40],[18,29],[52,27],[59,20],[11,36],[34,10]])if(!blok(x,y))daj('latarnia','🏮',x,y,1.1,{twardy:1});
  let n=0;while(n<14){const x=2+r()*(W-4)|0,y=3+r()*38|0;if(kaf[I(x,y)]!==1&&kaf[I(x,y)]!==8&&!blok(x,y)&&!przyTajnym(x,y)&&(y<14||r()<.35)){daj('glaz','🪨',x,y,1.3,{twardy:1});n++}}
  // drzewa: wygląd zależy od okolicy i miejsca
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const k=kaf[I(x,y)];if([1,3,5,7,8].includes(k)||blok(x,y)||przyTajnym(x,y))continue;
    const brzeg=x<1||x>W-2||y<1,p=brzeg?.9:k===6?.19:k===4?.1:k===2?.045:.05;
    if(odl(x,y,START[0],START[1])<4||miejsca.some(m=>odl(x+.5,y+.9,m.x,m.y)<2.7))continue;
    if(r()<p)daj('drzewo',k===4?'🌲':k===2?'🌴':k===6?(r()<.6?'🌲':'🌳'):'🌳',x,y,k===2?2:2.1,{twardy:1});
    else if(k===0&&r()<.05)daj('ozdoba',r()<.5?'🌼':'🌷',x,y,.55,{plaski:1});
    else if(k===6&&r()<.05)daj('ozdoba',r()<.6?'🍄':'🌿',x,y,.55,{plaski:1});
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(kaf[I(x,y)]===5&&(x+y)%2===0)daj('ozdoba',y<30?'🌽':'🥬',x,y,.75,{plaski:1});
  M={kaf,twarde,rzeczy,miejsca,I,wolne:(x,y)=>{x|=0;y|=0;return x>=0&&y>=0&&x<W&&y<H&&!twarde[I(x,y)]&&kaf[I(x,y)]!==3}};
  // pola, do których da się dojść bez mocy
  const osiag=new Uint8Array(W*H),kol=[[START[0]|0,START[1]|0]];osiag[I(...kol[0])]=1;
  while(kol.length){const [x,y]=kol.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(M.wolne(x+a,y+b)&&!osiag[I(x+a,y+b)]){osiag[I(x+a,y+b)]=1;kol.push([x+a,y+b])}}
  M.osiag=osiag;
  // obiekty do zdjęć: zwykłe z wybranych poziomów, rzadkie z następnego, legendarne z najwyższych
  const maks=Math.max(...poziomy.map(p=>L.indexOf(p))),zEm=Object.keys(OB).filter(x=>SLOWNIK[x]),wez=new Map();
  const mieszaj=a=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
  const leg=mieszaj(zEm.filter(x=>L.indexOf(SLOWNIK[x][0])>=Math.min(4,Math.max(2,maks+2)))).slice(0,7);
  leg.forEach(x=>wez.set(x,3));
  zEm.forEach(x=>{if(wez.has(x))return;const p=SLOWNIK[x][0];if(poziomy.includes(p))wez.set(x,1);else if(L.indexOf(p)===maks+1)wez.set(x,2)});
  const strefa=(o,x,y)=>{const k=kaf[I(x,y)];return o==='rynek'?x>25&&x<41&&y>22&&y<34:o==='wies'?x>21&&x<44&&y>14&&y<42:o==='farma'?x>51&&x<70&&y>14&&y<42:o==='las'?k===6:o==='gory'?k===4&&x<66:k===2&&!wyspa(x,y)};
  const zajete=[];
  M.obiekty=[...wez].map(([es,ranga],i)=>{
    let p=null;const li=leg.indexOf(es);
    if(li>=0&&li<3)p=tajne[li];
    for(let proba=0;!p&&proba<4000;proba++){
      const x=1+r()*(W-2)|0,y=1+r()*(H-2)|0,luz=proba<2500?1.9:1.1;
      if(osiag[I(x,y)]&&kaf[I(x,y)]!==1&&kaf[I(x,y)]!==7&&(proba>3000||strefa(OB[es][1],x,y))&&!przyTajnym(x,y)&&odl(x,y,...START)>2&&zajete.every(z=>odl(x,y,...z)>=luz))p=[x,y];
    }
    if(!p)p=[33,40];zajete.push(p);
    return {typ:'obiekt',es,e:OB[es][0],ranga,x:p[0]+.5,y:p[1]+.8,roz:/^(la escuela|la boda|el rascacielos|el barrio)$/.test(es)?1.9:1.15,tajny:li>=0&&li<3?['teleport','ogien','wstrzas'][li]:null};
  });
  malujMape();
}
/* teren w stylu mapy ze Squishy Przygody: miękkie brzegi, piaskowe ścieżki z płaskimi kamieniami */
function malujMape(){
  const K=48,c=mapaObraz=document.createElement('canvas');c.width=W*K;c.height=H*K;const g=c.getContext('2d'),r=rng(7),k=(x,y)=>x<0||y<0||x>=W||y>=H?-1:M.kaf[M.I(x,y)];
  g.fillStyle='#b3cf68';g.fillRect(0,0,c.width,c.height);
  const warstwa=(typy,kolor,rozm,dy=0)=>{g.fillStyle=kolor;g.beginPath();for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(typy.includes(k(x,y))){const X=(x+.5)*K,Y=(y+.5+dy)*K;const R=rozm*K;g.moveTo(X+R,Y);g.arc(X,Y,R,0,7);if(typy.includes(k(x+1,y)))g.rect(X,Y-R,K,R*2);if(typy.includes(k(x,y+1)))g.rect(X-R,Y,R*2,K)}g.fill()};
  const plamy=(ile,typ,kolory)=>{for(let i=0;i<ile;i++){const x=r()*W,y=r()*H;if(!typ.includes(k(x|0,y|0)))continue;const R=(1+r()*2.2)*K,q=g.createRadialGradient(x*K,y*K,0,x*K,y*K,R),kol=kolory[i%kolory.length];q.addColorStop(0,kol+'66');q.addColorStop(1,kol+'00');g.fillStyle=q;g.fillRect(x*K-R,y*K-R,R*2,R*2)}};
  warstwa([6],'#93ba58',1.05);plamy(700,[0,6],['#cfe184','#8db553','#a5c65f']);
  warstwa([4],'#c3d9d6',1);warstwa([4],'#e9f3f5',.82);plamy(260,[4],['#ffffff','#cfe2ea']);
  warstwa([2],'#cfae74',.92);warstwa([2],'#f2ddb0',.78);plamy(260,[2],['#fbeccb','#e3c78f']);
  // woda leży niżej: brązowa skarpa od góry, jaśniejszy brzeg
  warstwa([3,7],'#9dbf5a',1.02);warstwa([3,7],'#a9774f',.9,-.06);warstwa([3,7],'#8d5f3e',.84,-.02);warstwa([3,7],'#a5d8e6',.8,.1);warstwa([3,7],'#6fb1d0',.72,.13);
  warstwa([1],'#c09a62',.68,.05);warstwa([1],'#ecd2a0',.6);
  warstwa([8],'#c09a62',.74,.05);warstwa([8],'#ecd2a0',.66);
  const kamien=(X,Y,a,b)=>{g.fillStyle='#8f8a84';g.beginPath();g.ellipse(X,Y+4,a,b,0,0,7);g.fill();g.fillStyle='#bdb8b1';g.beginPath();g.ellipse(X,Y,a,b,0,0,7);g.fill();g.fillStyle='#cfcac3';g.beginPath();g.ellipse(X-a*.12,Y-b*.2,a*.72,b*.6,0,0,7);g.fill()};
  const kepka=(X,Y,kol)=>{g.fillStyle=kol;for(const [dx,h] of [[-5,9],[0,14],[5,10]]){g.beginPath();g.moveTo(X+dx*.4-2.5,Y);g.quadraticCurveTo(X+dx*.7,Y-h*.6,X+dx*1.4,Y-h);g.quadraticCurveTo(X+dx*.9+2,Y-h*.5,X+dx*.4+2.5,Y);g.fill()}};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const t=k(x,y),X=x*K,Y=y*K;
    if(t===5){g.fillStyle='#9a6a45';g.beginPath();g.roundRect(X-2,Y-1,K+4,K+2,k(x-1,y)===5&&k(x+1,y)===5?0:8);g.fill();for(let i=0;i<3;i++){g.fillStyle='#83583a';g.fillRect(X,Y+10+i*16,K,5);g.fillStyle='#b58358';g.fillRect(X,Y+4+i*16,K,4)}}
    if(t===7){g.fillStyle='#7d5234';g.beginPath();g.roundRect(X-3,Y-3,K+6,K+10,6);g.fill();for(let i=0;i<3;i++){g.fillStyle='#c98f5c';g.beginPath();g.roundRect(X+i*16+1,Y-4,14,K+4,5);g.fill();g.fillStyle='#dca876';g.fillRect(X+i*16+4,Y-1,3,K-4)}}
    if(t===1&&(x+y)%2===0)kamien(X+24+(r()-.5)*8,Y+24+(r()-.5)*8,15+r()*3,10+r()*2);
    if(t===8&&(x+y*3)%2===0)kamien(X+24+(r()-.5)*5,Y+24+(r()-.5)*5,18,12);
    if(t===0||t===6){if(r()<.55)kepka(X+r()*K,Y+10+r()*36,t?'#6f9f45':'#8db84f');if(r()<.12){const a=X+r()*K,b=Y+r()*K;for(let i=0;i<5;i++){g.fillStyle=['#fff','#fbd7dd','#fff0a8'][x%3];g.beginPath();g.arc(a+Math.cos(i*1.257)*3.6,b+Math.sin(i*1.257)*2.8,2.7,0,7);g.fill()}g.fillStyle='#f3bd3c';g.beginPath();g.arc(a,b,2.1,0,7);g.fill()}}
    if(t===2&&r()<.5){g.fillStyle='#dcc08a';g.beginPath();g.ellipse(X+r()*K,Y+r()*K,3.5,2.2,0,0,7);g.fill()}
    if(t===4&&r()<.3){g.fillStyle='#ffffff';g.beginPath();g.ellipse(X+r()*K,Y+r()*K,9,5,0,0,7);g.fill()}
    if(t===3){const otw=[[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>[3,-1].includes(k(x+a,y+b)));
      if(r()<.35){g.strokeStyle='#a9d9ea';g.lineWidth=3;g.lineCap='round';const a=X+r()*26,b=Y+r()*K;g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+9,b-5,a+18,b);g.stroke()}
      if(otw&&r()<.09){const a=X+24,b=Y+24;for(const [dx,dy,s] of [[0,0,13],[17,8,9]]){g.fillStyle='#5f9a4a';g.beginPath();g.ellipse(a+dx,b+dy+2,s,s*.6,0,0,7);g.fill();g.fillStyle='#86bd5f';g.beginPath();g.moveTo(a+dx,b+dy);g.ellipse(a+dx,b+dy,s,s*.6,0,.35,6);g.fill()}
        g.fillStyle='#f8c5d6';for(let i=0;i<6;i++){g.beginPath();g.ellipse(a+Math.cos(i*1.05)*5,b-4+Math.sin(i*1.05)*3,4.5,3,i*1.05,0,7);g.fill()}g.fillStyle='#f7cf55';g.beginPath();g.arc(a,b-4,3,0,7);g.fill()}}
  }
  mapaMala=document.createElement('canvas');mapaMala.width=W*3;mapaMala.height=H*3;mapaMala.getContext('2d').drawImage(c,0,0,W*3,H*3);
}

/* ---------- grafiki ze Squishy Przygody ---------- */
const SQ=window.SWIAT_SQ,ATLAS=window.SQUISHY,atlas=new Image(),gotowe=new Map();
let atlasJest=false;atlas.onload=()=>{atlasJest=true;gotowe.clear();obrazki.clear()};
const wczytajAtlas=()=>{if(!atlas.src)atlas.src='squishy/atlas.webp?v=7'};
/* gotowa, przeskalowana grafika o wysokości h pikseli */
function grafikaSq(n,h){
  h=Math.max(8,Math.round(h));const kl=n+h;let c=gotowe.get(kl);
  if(!c){const [x,y,w,H0]=ATLAS[n],s=h/H0;c=document.createElement('canvas');c.width=Math.ceil(w*s*dpr);c.height=Math.ceil(h*dpr);const g=c.getContext('2d');g.imageSmoothingQuality='high';if(atlasJest){g.drawImage(atlas,x,y,w,H0,0,0,c.width,c.height);gotowe.set(kl,c)}}
  return c;
}
/* podstawa grafiki stoi w punkcie x, y */
function sq(n,x,y,h,lustro){const c=grafikaSq(n,h),w=c.width/dpr;if(lustro){ctx.save();ctx.translate(x,y);ctx.scale(-1,1);ctx.drawImage(c,-w/2,-h,w,h);ctx.restore()}else ctx.drawImage(c,x-w/2,y-h,w,h)}
function twarz(n){ // do okien i do kart
  const s=el('span','awatar sq'),c=el('canvas'),[x,y,w,h]=ATLAS[n];s.setAttribute('aria-hidden','true');c.width=c.height=190;
  const maluj=()=>{const k=Math.min(190/w,190/h);c.getContext('2d').drawImage(atlas,x,y,w,h,(190-w*k)/2,190-h*k,w*k,h*k)};if(atlasJest)maluj();else atlas.addEventListener('load',maluj,{once:true});s.append(c);return s;
}
const mojSq=i=>SQ.gracz[G().postacie[i]]||'C';

/* ---------- stan na ekranie ---------- */
let ja=null,on=null,npc=[],kule=[],efekty=[],napisy=[],droga=[],cel=null,klatka=0,czas=0,wstrzas=0,zegarSieci=0,zegarZapisu=0,idGry=null,otwarte=false,gotowaMoc={},bliski=null;
let innySlowa=[],innyXp=0,kl=new Set(),trzyma=null;
const plotno=$('swPlotno'),ctx=plotno.getContext('2d');let T=48,VW=0,VH=0,dpr=1;
const duch=(x,y)=>({x,y,kx:0,ky:1,idzie:false});
let zatrzymajKarty=null;
function nowa(baza,o){wczytaj();zapisz();return Object.assign(baza,{ziarno:P.ziarno,zniszczone:Object.assign({},P.zniszczone)})}
const wyslij=d=>api.wyslij(Object.assign({t:'sw'},d));
const zniszczony=q=>!!G().zniszczone[q.id];
const przejscie=(x,y)=>{if(M.wolne(x,y))return true;const q=M.rzeczy.find(q=>q.twardy&&(q.x|0)===(x|0)&&((q.y-.4)|0)===(y|0));return !!q&&q.typ!=='latarnia'&&zniszczony(q)};
const wejdzie=(x,y)=>[[-.28,-.3],[.28,-.3],[-.28,.08],[.28,.08]].every(([a,b])=>przejscie(Math.floor(x+a),Math.floor(y+b)));

function start(){
  const g=G();idGry=g.id;wczytajAtlas();
  if(!P)wczytaj();
  budujMape(g.ziarno,g.poziomy);
  const s=P.poz&&P.poz[2]===g.ziarno&&wejdzie(P.poz[0],P.poz[1])?P.poz:START;
  ja=duch(s[0]+(api.gosc()&&s===START?1:0),s[1]);on=g.imiona.length>1?duch(START[0],START[1]):null;
  npc=window.SWIAT_NPC.map(([id,e,imie,okolica,x,y])=>{
    let p=[x,y];for(let k=0;k<200&&!M.osiag[M.I(...p)];k++)p=[x+losuj(7)-3,y+losuj(7)-3];
    return Object.assign(duch(p[0]+.5,p[1]+.5),{id,e,imie,okolica,dom:p,mroz:0,skok:0,cel:null,czeka:1+losuj(4),sx:p[0]+.5,sy:p[1]+.5});
  });
  P.zad=P.zad.filter(z=>z.typ!=='foto'||M.obiekty.some(o=>o.es===z.cel));
  kule=[];efekty=[];napisy=[];droga=[];cel=null;otwarte=false;zamknijOkno();
  api.nowyEkran();moce();zadania();
  if(!P.slowa.length&&!P.widzialem){P.widzialem=1;zapisz();okno(samouczek())}
}
function graczSq(i,...r){const b=api.gracz(i,...r);b.querySelector('.awatar').replaceWith(twarz(mojSq(i)));return b}
function rysuj(){
  const g=G();
  if(idGry!==g.id)start();
  if(!g.imiona[1])on=null;else if(!on&&g.imiona.length>1)on=duch(...START);
  const online=g.imiona.length>1,j=api.ja();
  g.pkt=online?(j?[innyXp,P.xp]:[P.xp,innyXp]):[P.xp];
  $('wynik').replaceChildren(...(online?[j,1-j]:[0]).map(i=>graczSq(i,(online?(g.imiona[i]||(i===j?'Ty':'Druga osoba'))+', ':'')+'poz. '+(i===j?poziom():1+Math.floor(innyXp/30)),'gracz '+(i===j?'ja':'on')+(online?'':' solo'))));
  $('reakcje').hidden=!online;$('odliczanie').hidden=true;$('koniec').hidden=true;api.rysujPropozycje();
  if(!api.gosc()){P.zniszczone=g.zniszczone;zapisz()}
  uloz();
  if(!klatka){czas=performance.now();klatka=requestAnimationFrame(petla)}
}
function ogloszJa(){wyslij({k:'ja',xp:P.xp,slowa:P.slowa})}
function uloz(){
  const s=$('swiat'),gora=s.getBoundingClientRect().top+window.scrollY,h=Math.max(380,window.innerHeight-gora-10);
  s.style.height=h+'px';const r=s.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);
  if(VW===r.width&&VH===h&&dpr===d)return;
  VW=r.width;VH=h;dpr=d;T=VW<600?46:56;plotno.width=VW*dpr;plotno.height=VH*dpr;obrazki.clear();gotowe.clear();
}
const obrazki=new Map();
function obrazek(e,px){
  px=Math.round(px);const k=e+px;let c=obrazki.get(k);
  if(!c){c=document.createElement('canvas');const s=Math.ceil(px*dpr);c.width=s*1.3;c.height=s*1.3;const g=c.getContext('2d');g.font=`${s*.86}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;g.textAlign='center';g.textBaseline='alphabetic';g.fillText(e,s*.65,s*1.08);obrazki.set(k,c)}
  return c;
}

/* ---------- pętla ---------- */
function petla(t){
  const g=G();if(!g||g.tryb!=='swiat'||!M||$('gra').hidden){klatka=0;return}
  const dt=Math.min(.05,(t-czas)/1000||0);czas=t;
  if(!otwarte)ruszJa(dt);else ja.idzie=false;
  if(on&&on.cx!==undefined){const a=on.cx-on.x,b=on.cy-on.y,d=Math.hypot(a,b);on.idzie=d>.06;if(d>4){on.x=on.cx;on.y=on.cy}else{const k=Math.min(1,dt*11);on.x+=a*k;on.y+=b*k}}
  ruszNpc(dt);ruszKule(dt);
  wstrzas=Math.max(0,wstrzas-dt);
  if(t-zegarSieci>100){zegarSieci=t;siec()}
  if(t-zegarZapisu>3000){zegarZapisu=t;P.poz=[ja.x,ja.y,g.ziarno];zapisz();ogloszJa();if(!api.gosc())odrosnij()}
  szukajBliskiego();maluj(t);odswiezMoce(t);
  klatka=requestAnimationFrame(petla);
}
function siec(){
  wyslij({k:'poz',x:ja.x,y:ja.y,kx:ja.kx,ky:ja.ky});
  if(!api.gosc()&&on)wyslij({k:'npc',a:npc.map(n=>[+n.x.toFixed(2),+n.y.toFixed(2),n.mroz>0?1:0])});
}
function krok(o,dx,dy){ // osobno w poziomie i w pionie: postać ślizga się wzdłuż przeszkód
  if(dx&&wejdzie(o.x+dx,o.y))o.x+=dx;else if(dx)dx=0;
  if(dy&&wejdzie(o.x,o.y+dy))o.y+=dy;else if(dy)dy=0;
  return dx||dy;
}
function ruszJa(dt){
  let dx=0,dy=0;for(const k of kl){dx+=k==='l'?-1:k==='r'?1:0;dy+=k==='u'?-1:k==='d'?1:0}
  if(dx||dy){droga=[];cel=null}
  else{
    if(cel){const [a,b]=cel.typ==='npc'?[cel.o.x,cel.o.y]:[cel.o.x,cel.o.y];if(odl(ja.x,ja.y,a,b)<BLISKO*(cel.typ==='miejsce'?1.15:.85)){const c=cel;cel=null;droga=[];dzialaj(c);return}
      if(cel.typ==='npc'&&!droga.length)droga=trasa(a,b)}
    if(droga.length){dx=droga[0][0]-ja.x;dy=droga[0][1]-ja.y;if(Math.hypot(dx,dy)<.12){droga.shift();if(!droga.length)cel=cel&&cel.typ==='npc'?cel:null;return}}
  }
  const d=Math.hypot(dx,dy);ja.idzie=d>0;
  if(d){
    ja.kx=dx/d;ja.ky=dy/d;const v=Math.min(SZYBKOSC*dt,droga.length?d:9);
    if(!krok(ja,ja.kx*v,ja.ky*v)&&droga.length){ja.zacial=(ja.zacial||0)+dt;if(ja.zacial>.35){droga=[];cel=null;ja.zacial=0}}else ja.zacial=0;
  }
}
/* najkrótsza droga po polach */
function trasa(tx,ty){
  const s=[Math.floor(ja.x),Math.floor(ja.y-.1)],k=[Math.floor(tx),Math.floor(ty-.1)],I=M.I,skad=new Int32Array(W*H).fill(-1),q=[s];skad[I(...s)]=I(...s);
  let naj=s,najD=odl(...s,...k);
  for(let i=0;i<q.length;i++){
    const [x,y]=q[i],d=odl(x,y,...k);if(d<najD){najD=d;naj=q[i]}if(!d)break;
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
      const X=x+a,Y=y+b;if(X<0||Y<0||X>=W||Y>=H||skad[I(X,Y)]>=0||!przejscie(X,Y)||a&&b&&(!przejscie(x+a,y)||!przejscie(x,y+b)))continue;
      skad[I(X,Y)]=I(x,y);q.push([X,Y]);
    }
  }
  const wynik=[];let n=I(...naj);while(n!==I(...s)){wynik.unshift([n%W+.5,(n/W|0)+.6]);n=skad[n]}
  return wynik;
}
function ruszNpc(dt){
  for(const n of npc){
    n.mroz=Math.max(0,n.mroz-dt);n.skok=Math.max(0,n.skok-dt);
    if(api.gosc()){const a=n.sx-n.x,b=n.sy-n.y,k=Math.min(1,dt*8);n.idzie=Math.hypot(a,b)>.05;n.x+=a*k;n.y+=b*k;continue}
    n.idzie=false;if(n.mroz>0)continue;
    const g=[ja,on].filter(Boolean).map(p=>[p,odl(p.x,p.y,n.x,n.y)]).sort((a,b)=>a[1]-b[1])[0];
    if(n.id==='ladron'&&g[1]<5){ // ucieka szybciej, niż da się biec: trzeba go zamrozić
      let naj=null;for(let i=0;i<12;i++){const k=i*Math.PI/6,x=n.x+Math.cos(k)*.5,y=n.y+Math.sin(k)*.5,o=odl(x,y,g[0].x,g[0].y)+(n.kx*Math.cos(k)+n.ky*Math.sin(k))*.25;if(wejdzie(x,y)&&(!naj||o>naj[0]))naj=[o,Math.cos(k),Math.sin(k)]}
      if(naj){n.kx=naj[1];n.ky=naj[2];krok(n,n.kx*6*dt,n.ky*6*dt);n.idzie=true}continue;
    }
    if(g[1]<1.9&&n.id!=='ladron')continue;
    if(n.cel){const a=n.cel[0]-n.x,b=n.cel[1]-n.y,d=Math.hypot(a,b);if(d<.1||!krok(n,a/d*1.3*dt,b/d*1.3*dt)){n.cel=null;n.czeka=2+losuj(5)}else n.idzie=true}
    else if((n.czeka-=dt)<0)n.cel=[n.dom[0]+.5+(losuj(70)-35)/10,n.dom[1]+.5+(losuj(50)-25)/10];
  }
}
function odrosnij(){ // zwykłe głazy wracają, latarnie gasną po 3 minutach
  const g=G(),t=Date.now();let zm=false;
  for(const q of M.rzeczy)if(!q.brama&&g.zniszczone[q.id]&&t-g.zniszczone[q.id]>180000&&odl(q.x,q.y,ja.x,ja.y)>2){delete g.zniszczone[q.id];zm=true}
  if(zm)api.rozglos();
}
function trafiono(q){
  const g=G();if(g.zniszczone[q.id])return false;
  g.zniszczone[q.id]=Date.now();
  for(const z of P.zad)if(!z.gotowe&&(z.typ==='ogien'&&q.typ==='latarnia'||z.typ==='glaz'&&q.typ==='glaz')&&++z.ile>=3)zrobione(z);
  zapisz();zadania();
  if(api.gosc())wyslij({k:'traf',id:q.id});else api.rozglos();
  return true;
}

/* ---------- moce ---------- */
function moce(){
  $('swMoce').replaceChildren(...MOCE.map((m,i)=>{
    const b=el('button','moc'),ma=poziom()>=m.lv;b.type='button';b.disabled=!ma;b.dataset.id=m.id;
    b.append(el('span','',ma?m.e:'🔒'),el('small','',ma?m.n:'poz. '+m.lv),el('i'));b.setAttribute('aria-label',ma?`${m.n}, klawisz ${i+1}`:`${m.n}, od poziomu ${m.lv}`);
    b.onclick=()=>uzyj(m.id);return b;
  }));
}
function odswiezMoce(t){for(const b of $('swMoce').children){const m=MOCE.find(x=>x.id===b.dataset.id),z=Math.max(0,((gotowaMoc[m.id]||0)-t)/1000/m.cd);b.lastChild.style.height=z*100+'%'}}
function uzyj(id){
  const m=MOCE.find(x=>x.id===id),t=performance.now();
  if(otwarte||!m||poziom()<m.lv||(gotowaMoc[id]||0)>t)return;
  if(id==='teleport'){
    let d=Math.min(7,4+Math.floor(poziom()/4)),p=null;const max=d;
    for(;d>=1.5&&!p;d-=.5){const x=ja.x+ja.kx*d,y=ja.y+ja.ky*d;if(wejdzie(x,y))p=[x,y]}
    if(!p)return napis(ja.x,ja.y-1.4,'Tu się nie da');
    blysk(ja.x,ja.y,'#b9a4ff');ja.x=p[0];ja.y=p[1];droga=[];cel=null;blysk(ja.x,ja.y,'#b9a4ff');wyslij({k:'moc',m:id,x:ja.x,y:ja.y});api.Dzwiek.gra([76,81,88],.05);
  }else{
    const d={k:'moc',m:id,x:ja.x,y:ja.y,kx:ja.kx,ky:ja.ky};
    if(id==='mroz'&&!npc.some(n=>odl(n.x,n.y,ja.x,ja.y)<5))return napis(ja.x,ja.y-1.4,'Nikogo tu nie ma');
    wykonaj(d,true);wyslij(d);
  }
  gotowaMoc[id]=t+m.cd*1000;
}
function wykonaj(d,moja){
  if(d.m==='teleport'){blysk(d.x,d.y,'#b9a4ff');return}
  if(d.m==='ogien'){kule.push({x:d.x,y:d.y-.5,kx:d.kx,ky:d.ky,zycie:.95,moja});api.Dzwiek.gra([52,64],.03);return}
  if(d.m==='mroz'){
    const n=npc.map(n=>[n,odl(n.x,n.y,d.x,d.y)]).sort((a,b)=>a[1]-b[1])[0];
    if(n[1]<5){n[0].mroz=5;napis(n[0].x,n[0].y-1.5,los(TX.mroz));blysk(n[0].x,n[0].y,'#bdf1ff')}api.Dzwiek.gra([88,83,80],.06);return;
  }
  const r=d.m==='wielki'?6.5:2.7;
  efekty.push({typ:'fala',x:d.x,y:d.y,r,t:0,max:d.m==='wielki'?.9:.5});wstrzas=Math.max(wstrzas,d.m==='wielki'?1.1:.45);api.Dzwiek.gra(d.m==='wielki'?[40,38,36,33]:[43,40],.09);
  for(const n of npc)if(odl(n.x,n.y,d.x,d.y)<r){n.skok=.5;napis(n.x,n.y-1.5,los(TX.trzesie))}
  for(const q of M.rzeczy)if(q.typ==='glaz'&&!zniszczony(q)&&odl(q.x,q.y,d.x,d.y)<r+.6){okruchy(q.x,q.y,'#8b8f98');efekty.push({typ:'dym',x:q.x,y:q.y,t:0,max:.8});if(moja)trafiono(q)}
}
function ruszKule(dt){
  kule=kule.filter(k=>{
    k.zycie-=dt;k.x+=k.kx*11*dt;k.y+=k.ky*11*dt;if(Math.random()<.6)efekty.push({typ:'iskra',x:k.x,y:k.y,vx:0,vy:-.6,t:0,max:.35,kolor:'#ff9d2e'});
    const bum=()=>{okruchy(k.x,k.y,'#ff8a2b');return false};
    const q=M.rzeczy.find(q=>q.twardy&&!(q.typ!=='latarnia'&&zniszczony(q))&&odl(k.x,k.y,q.x,q.y-.5)<.75);
    if(q){if(k.moja&&(q.typ==='krzak'||q.typ==='latarnia'))trafiono(q);return bum()}
    const n=npc.find(n=>odl(k.x,k.y,n.x,n.y-.5)<.7);
    if(n){n.skok=.5;n.mroz=0;napis(n.x,n.y-1.5,los(TX.auc));return bum()}
    const g=k.moja?on:ja;if(g&&odl(k.x,k.y,g.x,g.y-.5)<.7){napis(g.x,g.y-1.5,'¡Quema!');g.zdziwiony=performance.now()+1200;if(!k.moja)krok(ja,k.kx*.6,k.ky*.6);return bum()}
    return k.zycie>0;
  });
}
function okruchy(x,y,kolor){for(let i=0;i<12;i++)efekty.push({typ:'iskra',x,y:y-.4,vx:(Math.random()-.5)*6,vy:-Math.random()*4,t:0,max:.6,kolor})}
function blysk(x,y,kolor){efekty.push({typ:'fala',x,y,r:1.4,t:0,max:.4,kolor});okruchy(x,y,kolor)}
function napis(x,y,t){napisy.push({x,y,t,czas:0})}

/* ---------- malowanie ---------- */
const lagodnie=matchMedia('(prefers-reduced-motion:reduce)');
function maluj(t){
  const trz=wstrzas>0&&!lagodnie.matches?Math.min(1,wstrzas)*9:0;
  let kx=ja.x*T-VW/2,ky=(ja.y-.4)*T-VH/2;kx=W*T<VW?(W*T-VW)/2:Math.max(0,Math.min(W*T-VW,kx));ky=Math.max(0,Math.min(H*T-VH,ky));M.kam=[kx,ky];
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#3f9fd0';ctx.fillRect(0,0,VW,VH);
  ctx.translate(-kx+(Math.random()-.5)*trz,-ky+(Math.random()-.5)*trz);
  ctx.drawImage(mapaObraz,0,0,W*T,H*T);
  const wid=q=>q.x*T>kx-T*2&&q.x*T<kx+VW+T*2&&q.y*T>ky-T&&q.y*T<ky+VH+T*3;
  const co=[...M.rzeczy.filter(q=>wid(q)&&(q.typ==='latarnia'||!q.twardy||!zniszczony(q))),...M.obiekty.filter(wid),...npc.filter(wid)];
  if(on)co.push(on);co.push(ja);
  co.sort((a,b)=>(a.plaski?-99:0)+a.y-(b.plaski?-99:0)-b.y);
  for(const q of co)postaw(q,t);
  for(const k of kule){const o=obrazek('🔥',T*.8);ctx.drawImage(o,k.x*T-T*.5,k.y*T-T*.6,T*1.04,T*1.04)}
  efekty=efekty.filter(e=>{
    e.t+=1/60;const p=e.t/e.max;if(p>=1)return false;
    if(e.typ==='fala'){ctx.strokeStyle=e.kolor||'#7a5534';ctx.globalAlpha=1-p;ctx.lineWidth=8*(1-p)+2;for(const s of [1,.6]){ctx.beginPath();ctx.ellipse(e.x*T,e.y*T,e.r*T*p*s,e.r*T*p*s*.75,0,0,7);ctx.stroke()}ctx.globalAlpha=1}
    else if(e.typ==='dym'){ctx.globalAlpha=1-p;sq('dym',e.x*T,e.y*T+T*.2-p*T*.5,T*(1.2+(p*6|0)*.16));ctx.globalAlpha=1}
    else{e.x+=e.vx/60;e.y+=e.vy/60;e.vy+=.12;ctx.fillStyle=e.kolor;ctx.globalAlpha=1-p;ctx.fillRect(e.x*T-3,e.y*T-3,7,7);ctx.globalAlpha=1}
    return true;
  });
  noc(kx,ky);
  ctx.textAlign='center';
  if(bliski&&bliski.typ==='obiekt')tabliczka(bliski.o.x,bliski.o.y-1.35,umie(bliski.o.es)?bliski.o.es:'¿?',umie(bliski.o.es));
  for(const m of M.miejsca)if(wid(m))tabliczka(m.x,m.y+.25,m.n,true,true);
  for(const n of npc)if(wid(n))tabliczka(n.x,n.y+.32,n.imie,true,true);
  if(on)tabliczka(on.x,on.y+.32,G().imiona[1-api.ja()]||'Druga osoba',true,true);
  napisy=napisy.filter(n=>{n.czas+=1/60;tabliczka(n.x,n.y-n.czas*.5,n.t,true);return n.czas<1.5});
  mapka();
}
function tabliczka(x,y,t,zna,mala){
  ctx.font=`700 ${mala?13:17}px "Alegreya Sans",sans-serif`;const w=ctx.measureText(t).width+(mala?10:18),h=mala?18:26;
  ctx.fillStyle=mala?'#152a52cc':'#f7f9ff';ctx.beginPath();ctx.roundRect(x*T-w/2,y*T-h/2,w,h,5);ctx.fill();
  ctx.fillStyle=mala?'#f7f9ff':zna?'#9c2f1e':'#14233f';ctx.fillText(t,x*T,y*T+(mala?4.5:6));
}
const los2=(q,n)=>((q.x*73|0)^(q.y*151|0))%n;
/* scenografia: nazwa grafiki i wysokość w polach */
function wyglad(q){
  const m=los2(q,97);
  if(q.typ==='drzewo'){const s=q.e==='🌴'?['trzciny',1.5]:q.y<14?[m%3?'snieg1':'snieg2',2.5]:q.e==='🌲'?[m%2?'iglak1':'iglak2',2.7]:[['drzewo1','drzewo1','drzewo2','drzewo4','drzewo1','drzewo3'][m%6],2.6];return[s[0],s[1]*(.88+(m%7)*.045)]}
  if(q.typ==='dom')return q.e==='🛖'||q.e==='🏚️'?['grota',2.6]:['domek',2.7];
  if(q.typ==='latarnia')return['grzybki',1.35];
  if(q.typ==='krzak')return['trzciny',1.6];
  if(q.typ==='glaz')return q.brama?['zator',1.55]:['kamien',.95];
  if(q.typ==='miejsce')return{memory:['teleturniej',2.3],quiz:['mikrofon',2.2],bieg:['tarcza',2],karty:['grota',2.7]}[q.tryb];
  if(q.e==='⛲')return['zrodlo',1.7];
  return['kwiat'+m%9,.62+(m%4)*.07];
}
function postaw(q,t){
  const x=q.x*T,y=q.y*T,ob=q.typ==='obiekt',ludz=!q.typ;
  if(!atlasJest&&!ob)return;
  const w=ob||ludz?null:wyglad(q),cienR=w?ATLAS[w[0]][2]/ATLAS[w[0]][3]*w[1]*.4:.36;
  if(!q.plaski&&q.e!=='⛲'){ctx.fillStyle='#3d4a1a38';ctx.beginPath();ctx.ellipse(x,y-T*.03,T*cienR,T*Math.min(.24,cienR*.34),0,0,7);ctx.fill()}
  if(ludz)return postawPostac(q,x,y,t);
  if(!ob){
    if(q.typ==='latarnia'){
      const pali=zniszczony(q);
      if(pali){const p=.8+.2*Math.sin(t/260),g=ctx.createRadialGradient(x,y-T*.6,4,x,y-T*.6,T*1.5*p);g.addColorStop(0,'#aef1ffcc');g.addColorStop(1,'#8f8bff00');ctx.fillStyle=g;ctx.fillRect(x-T*1.6,y-T*2.2,T*3.2,T*3.2)}
      else ctx.globalAlpha=.6;
    }
    sq(w[0],x,y+T*.05,w[1]*T,q.typ!=='miejsce'&&los2(q,2)===1);ctx.globalAlpha=1;
    if(q.e==='⛲')sq('fontanna',x-T*.1,y-T*.55,T*(1.5+.06*Math.sin(t/130)));
    if(q.typ==='miejsce')sq('gwiazdka',x,y-w[1]*T-T*.08+Math.sin(t/300)*4,T*.42);
    return;
  }
  if(q.ranga===3&&!umie(q.es)){const p=.5+.5*Math.sin(t/300);const g=ctx.createRadialGradient(x,y-T*.4,4,x,y-T*.4,T*(1+p*.25));g.addColorStop(0,'#fff3b0dd');g.addColorStop(1,'#f6b83000');ctx.fillStyle=g;ctx.fillRect(x-T*1.4,y-T*1.8,T*2.8,T*2.8)}
  const gora=Math.sin(t/420+q.x*3)*2.5+3,s=SQ.slowa[q.es];
  if(s&&atlasJest)sq(s,x,y-gora,T*1.15);else naklejka(q.e,x,y-gora,T*(q.roz||1.15)*.95);
  if(umie(q.es))rys('✅',x+T*.45,y-T*.02,T*.36);
}
function postawPostac(q,x,y,t){
  const gracz=!q.id,ruch=q.idzie?Math.abs(Math.sin(t/95)):0;let gora=ruch*T*.11,n=gracz?mojSq(q===ja?api.ja():1-api.ja()):SQ.npc[q.id],h=T*(gracz?1.28:1.2);
  const lewo=q.px!==undefined&&Math.abs(q.x-q.px)>.004?q.x<q.px:q.lewo;q.lewo=lewo;q.px=q.x;
  if(q.skok>0)gora+=Math.sin(q.skok/.5*Math.PI)*T*.6;
  if(gracz){ // miny: mruganie, radość po zdobyciu słowa, zdziwienie po trafieniu
    ctx.strokeStyle=q===ja?'#f6b830':'#3fb7a2';ctx.lineWidth=3.5;ctx.beginPath();ctx.ellipse(x,y,T*.44,T*.18,0,0,7);ctx.stroke();
    n+=t<(q.zdziwiony||0)?'-zdziwiony':t<(q.radosc||0)?'-skacze':(t+(q===ja?0:900))%3600<150?'-mrug':'';
    if(t<(q.radosc||0))gora+=Math.abs(Math.sin(t/140))*T*.3;
  }else if(q.idzie&&ATLAS[n+'-krok']&&Math.sin(t/110)>0)n+='-krok';
  const sciska=1-ruch*.05; // miękkie jak squishy
  ctx.save();ctx.translate(x,y-gora);ctx.rotate(q.idzie?Math.sin(t/95)*.07:0);ctx.scale(2-sciska,sciska);sq(n,0,0,h,!!lewo);ctx.restore();
  if(q.mroz>0){ctx.globalAlpha=.75;rys('🧊',x,y+T*.1,T*1.5);ctx.globalAlpha=1}
  if(q.id&&q.id!=='ladron'){const z=P.zad.find(z=>z.npc===q.id),zn=z?(z.gotowe?'✅':'💬'):P.zad.length<3?'❗':'';if(zn)rys(zn,x,y-h-T*.08-gora+Math.sin(t/250)*3,T*.5)}
}
/* rzeczy bez grafiki squishy: emoji jako miękka naklejka z kremowym brzegiem */
function naklejka(e,x,y,px){
  px=Math.round(px);const kl='n'+e+px;let c=obrazki.get(kl);
  if(!c){
    const o=obrazek(e,px),b=Math.round(px*.075*dpr);c=document.createElement('canvas');c.width=o.width+b*2;c.height=o.height+b*2;const g=c.getContext('2d');
    for(let i=0;i<20;i++)g.drawImage(o,b+Math.cos(i*.314)*b,b+Math.sin(i*.314)*b);
    g.globalCompositeOperation='source-in';g.fillStyle='#fffaf0';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='source-over';g.drawImage(o,b,b);obrazki.set(kl,c);
  }
  const w=c.width/dpr,h=c.height/dpr;ctx.drawImage(c,x-w/2,y-px*1.1,w,h);
}
function rys(e,x,y,px){const o=obrazek(e,px),s=px*1.3;ctx.drawImage(o,x-s/2,y-px*1.08,s,s)}
let cien=null;
function noc(kx,ky){ // doba trwa 8 minut
  const f=(Date.now()/1000%480)/480,a=Math.max(0,Math.min(.34,(Math.cos(f*Math.PI*2)-.5)*.75));if(a<.02)return;
  const s=.5;cien=cien||document.createElement('canvas');const w=Math.ceil(VW*s),h=Math.ceil(VH*s);if(cien.width!==w||cien.height!==h){cien.width=w;cien.height=h}
  const g=cien.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.fillStyle=`rgba(12,18,60,${a})`;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-out';
  const sw=(x,y,r)=>{const X=(x*T-kx)*s,Y=(y*T-ky)*s,R=r*T*s;if(X<-R||Y<-R||X>w+R||Y>h+R)return;const q=g.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,'#000');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(X-R,Y-R,R*2,R*2)};
  sw(ja.x,ja.y-.4,3);if(on)sw(on.x,on.y-.4,3);kule.forEach(k=>sw(k.x,k.y,2.5));M.rzeczy.forEach(q=>{if(q.typ==='latarnia'&&zniszczony(q))sw(q.x,q.y-.5,5)});
  ctx.drawImage(cien,kx,ky,VW,VH);
}
function mapka(){
  const c=$('swMapa'),g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.drawImage(mapaMala,0,0);
  const k=(x,y,r,kolor)=>{g.fillStyle='#14233f';g.beginPath();g.arc(x*3,y*3,r+1.5,0,7);g.fill();g.fillStyle=kolor;g.beginPath();g.arc(x*3,y*3,r,0,7);g.fill()};
  for(const n of npc)if(n.id!=='ladron'||P.zad.some(z=>z.typ==='zlodziej'&&!z.gotowe)){const z=P.zad.find(z=>z.npc===n.id);k(n.x,n.y,z&&z.gotowe?6:4,z&&z.gotowe?'#3ddc6e':n.id==='ladron'?'#111':'#fff')}
  if(on)k(on.x,on.y,5.5,'#7fd6c2');k(ja.x,ja.y,6,'#f6b830');
}

/* ---------- sterowanie ---------- */
const KL={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',a:'l',d:'r',w:'u',s:'d'};
addEventListener('keydown',e=>{
  const g=G();if(!g||g.tryb!=='swiat'||otwarte||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|SELECT)$/.test(e.target.tagName))return;
  const k=KL[e.key]||KL[e.key.toLowerCase()];
  if(k){e.preventDefault();kl.add(k)}
  else if(/^[1-5]$/.test(e.key))uzyj(MOCE[e.key-1].id);
  else if((e.key===' '||e.key==='e'||e.key==='Enter')&&!e.target.closest('button,a')){e.preventDefault();if(!e.repeat&&bliski)dzialaj(bliski)}
});
addEventListener('keyup',e=>kl.delete(KL[e.key]||KL[e.key.toLowerCase()]));
addEventListener('blur',()=>kl.clear());
function gdzie(e){const r=plotno.getBoundingClientRect();return[(e.clientX-r.left+M.kam[0])/T,(e.clientY-r.top+M.kam[1])/T]}
function idzTam(e,pierwszy){
  const [x,y]=gdzie(e);
  if(pierwszy){
    const kand=[...npc.map(o=>({typ:'npc',o})),...M.miejsca.map(o=>({typ:'miejsce',o})),...(on?[{typ:'gracz',o:on}]:[]),...M.obiekty.map(o=>({typ:'obiekt',o}))].map(k=>[k,odl(x,y,k.o.x,k.o.y-.5)]).sort((a,b)=>a[1]-b[1])[0];
    if(kand&&kand[1]<.85){cel=kand[0];droga=trasa(cel.o.x,cel.o.y);return true}
  }
  cel=null;droga=trasa(x,y);
}
plotno.addEventListener('pointerdown',e=>{if(otwarte||!M||!M.kam)return;trzyma=idzTam(e,true)?null:performance.now()});
plotno.addEventListener('pointermove',e=>{if(trzyma!==null&&!otwarte&&performance.now()-trzyma>90){trzyma=performance.now();idzTam(e)}});
addEventListener('pointerup',()=>trzyma=null);addEventListener('pointercancel',()=>trzyma=null);
function szukajBliskiego(){
  const k=[...npc.filter(n=>n.id!=='ladron'||n.mroz>0).map(o=>({typ:'npc',o})),...M.miejsca.map(o=>({typ:'miejsce',o})),...(on?[{typ:'gracz',o:on}]:[]),...M.obiekty.map(o=>({typ:'obiekt',o}))].map(k=>[k,odl(ja.x,ja.y,k.o.x,k.o.y),k.o.id==='ladron'?-9:k.typ==='gracz'?.4:0]).filter(k=>k[1]<BLISKO+(k[0].typ==='miejsce'?.4:0)).sort((a,b)=>a[1]+a[2]-b[1]-b[2])[0];
  const n=k?k[0]:null;if((n&&n.o)===(bliski&&bliski.o))return;
  bliski=n;const b=$('swAkcja');b.hidden=!n;if(n)b.textContent=n.typ==='npc'?(n.o.id==='ladron'?'✋ Złap':'💬 Porozmawiaj'):n.typ==='miejsce'?'🎮 Zagraj':n.typ==='gracz'?'⚔️ Zmierz się':'📷 Zrób zdjęcie';
}
$('swAkcja').onclick=()=>{if(bliski&&!otwarte)dzialaj(bliski)};
function dzialaj(k){kl.clear();if(k.typ==='npc')rozmowa(k.o);else if(k.typ==='miejsce')miejsce(k.o);else if(k.typ==='gracz')wyzwanie();else foto(k.o)}

/* ---------- okna ---------- */
function okno(...t){otwarte=true;kl.clear();droga=[];cel=null;ja&&(ja.idzie=false);const o=$('swOkno');o.className='';o.replaceChildren(...t);o.hidden=false;const b=o.querySelector('.glowny')||o.querySelector('button');if(b)b.focus({preventScroll:true})}
function zamknijOkno(){if(zatrzymajKarty){zatrzymajKarty();zatrzymajKarty=null}otwarte=false;$('swOkno').hidden=true;$('swOkno').replaceChildren()}
const guzik=(t,klasa,f)=>{const b=el('button',klasa,t);b.type='button';b.onclick=f;return b};
function karta(...t){const k=el('div','swKarta');k.append(...t);return k}
function samouczek(){
  const ul=el('ul');['Chodź, dotykając ekranu albo strzałkami. Dotknij postaci lub rzeczy, żeby do niej podejść.','Rób zdjęcia rzeczom. Trzy pierwsze słowa są za darmo, po kolejne musisz przetłumaczyć znane słowa na sznurkach.','Rozmawiaj z mieszkańcami: dają zadania i uczą słów.','Nowe słowa dają poziomy, a poziomy nowe moce.'].forEach(t=>ul.append(el('li','',t)));
  return karta(el('h2','','Witaj w świecie słów'),ul,guzik('Ruszam','glowny',zamknijOkno));
}
function dymek(n,[es,pl],...guziki){
  const g=el('div','swGlowa');const e=twarz(SQ.npc[n.id]);e.classList.add('swTwarz');const s=el('p','swEs',es);s.lang='es';
  const t=el('div');t.append(el('b','',n.imie),s,el('p','swPl',pl));g.append(e,t);
  const r=el('div','swGuziki');r.append(...guziki);const k=karta(g,r);k.classList.add('dol');return k;
}

/* ---------- zdjęcia i nauka ---------- */
const wpisz=es=>SLOWNIK[es];
function foto(o){
  const b=$('swBlysk');b.className='';void b.offsetWidth;b.className='pstryk';api.Dzwiek.gra([84,79],.05);
  if(umie(o.es)){zaliczFoto(o.es);return pokazSlowo(o.es,'Zdjęcie w albumie')}
  if(P.slowa.length<3)return naucz(o.es,o.ranga);
  const n=o.ranga===3?5:o.ranga===2?4:3;
  const k=karta(el('h2','',o.ranga===3?'Legendarne słowo!':o.ranga===2?'Rzadkie słowo':'Nowe słowo'),zagadka(o),el('p','',`Żeby je poznać, przetłumacz ${n} ${n===5?'słów':'słowa'} na sznurkach.`),guzik('Zaczynam','glowny',()=>sznurki(n,o.es,ok=>ok?naucz(o.es,o.ranga):porazka(()=>foto(o)))),guzik('Nie teraz','tekstowy ciemny',zamknijOkno));
  okno(k);
}
function zagadka(o){const d=el('div','swZagadka');SQ.slowa[o.es]?d.append(twarz(SQ.slowa[o.es])):d.textContent=o.e;return d}
function porazka(jeszcze){okno(karta(el('h2','','Sznurki się zerwały'),el('p','','Za dużo błędów, więc słowo uciekło. Spróbuj jeszcze raz, teraz pójdzie lepiej.'),guzik('Jeszcze raz','glowny',jeszcze),guzik('Wracam do świata','tekstowy ciemny',zamknijOkno)))}
function naucz(es,ranga){
  const przed=poziom();P.slowa.push(es);P.xp+=ranga===3?25:ranga===2?15:10;zaliczFoto(es);zapisz();ogloszJa();api.Dzwiek.para(ranga+1);ja.radosc=performance.now()+4500;
  pokazSlowo(es,ranga===3?'Legendarne słowo zdobyte!':'Nowe słowo!',przed);api.rozglosLokalnie();
}
function pokazSlowo(es,tytul,przed){
  const k=karta(el('h2','',tytul));k.classList.add('polaroid');k.append(api.trescHasla(wpisz(es)));
  if(przed&&poziom()>przed)k.append(awans(przed));
  k.append(guzik('Dalej','glowny',zamknijOkno));okno(k);
}
function awans(przed){
  const n=MOCE.filter(m=>m.lv>przed&&m.lv<=poziom()),d=el('div','swAwans');
  d.append(el('b','',`Poziom ${poziom()}!`));n.forEach(m=>d.append(el('span','',` Nowa moc: ${m.e} ${m.n}.`)));if(!n.length){const nast=MOCE.find(m=>m.lv>poziom());if(nast)d.append(el('span','',` Następna moc na poziomie ${nast.lv}: ${nast.n}.`))}
  moce();api.okrzyk(5,`poziom ${poziom()}`,'¡Nivel!');return d;
}
function nagroda(ile){const przed=poziom();P.xp+=ile;zapisz();ogloszJa();api.rozglosLokalnie();return poziom()>przed?awans(przed):null}

/* Sznurki: z góry spadają hiszpańskie słowa, na nie przeciąga się polskie. Od 30% błędów zrywa się wszystko. */
function sznurki(n,nowe,koniec){
  const trudne=api.trudne(),zna=tasuj(P.slowa.filter(x=>x!==nowe)).sort((a,b)=>(trudne[b]||0)-(trudne[a]||0));
  const trudny=zna.filter(x=>trudne[x]).slice(0,2),wyb=[...trudny,...tasuj(zna.filter(x=>!trudny.includes(x)))].slice(0,n);
  const reszta=tasuj(G().poziomy.flatMap(p=>window.SLOWKA[p].map(w=>w[0])).filter(x=>x!==nowe&&!wyb.includes(x)));
  while(wyb.length<n)wyb.push(reszta.pop());
  const slowa=tasuj(wyb),falsz=[...zna.filter(x=>!wyb.includes(x)),...reszta].slice(0,1);
  let bledy=0,zrobione=0,wybrany=null,koniecGry=false;
  const pole=el('div','swLiny'),dol=el('div','swTlum'),opis=el('p','swOpis','Przeciągnij polskie tłumaczenia na sznurki');
  const liny=slowa.map((es,i)=>{
    const s=el('div','sznurek'),l=el('div','lina'),b=el('button','haslo-lina',es);b.type='button';b.lang='es';b.dataset.es=es;
    s.style.left=17.5+i*65/(n-1)+'%';s.style.setProperty('--dl',(n>3&&i%2?62:n>3?34:50)+'%');s.style.setProperty('--op',i*.12+'s');s.style.setProperty('--szer','31cqw');
    b.onclick=()=>{if(wybrany)sprawdz(wybrany,b)};s.append(l,b);pole.append(s);return b;
  });
  const zaznacz=c=>{wybrany=c===wybrany?null:c;dol.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===wybrany))};
  tasuj([...slowa,...falsz]).forEach(es=>{
    const c=el('button','tlum',wpisz(es)[2]);c.type='button';c.lang='pl';c.dataset.es=es;c.setAttribute('aria-pressed','false');let s=null;
    c.onpointerdown=e=>{if(c.disabled||koniecGry)return;s=[e.clientX,e.clientY,false];c.setPointerCapture(e.pointerId)};
    c.onpointermove=e=>{if(!s)return;const a=e.clientX-s[0],b=e.clientY-s[1];if(Math.hypot(a,b)>7)s[2]=true;if(s[2]){c.classList.add('niesiony');c.style.transform=`translate(${a}px,${b}px) scale(1.06)`;
      const nad=trafiona(e);liny.forEach(l=>l.classList.toggle('nad',l===nad))}};
    const pusc=e=>{if(!s)return;const ciag=s[2];s=null;c.classList.remove('niesiony');c.style.transform='';liny.forEach(l=>l.classList.remove('nad'));if(ciag){c.dataset.ciag=1;setTimeout(()=>delete c.dataset.ciag,50);const l=e.type==='pointerup'&&trafiona(e);if(l)sprawdz(c,l)}};
    c.onpointerup=pusc;c.onpointercancel=pusc;
    c.onclick=()=>{if(!c.dataset.ciag&&!koniecGry)zaznacz(c)}; // zamiast ciągnąć można dotknąć tłumaczenia, a potem sznurka
    dol.append(c);
  });
  function trafiona(e){let naj=null;for(const l of liny){if(l.disabled)continue;const r=l.getBoundingClientRect(),d=odl(e.clientX,e.clientY,Math.max(r.left,Math.min(r.right,e.clientX)),Math.max(r.top,Math.min(r.bottom,e.clientY)));if(d<34&&(!naj||d<naj[0]))naj=[d,l]}return naj&&naj[1]}
  function sprawdz(c,l){
    if(l.disabled||c.disabled||koniecGry)return;
    const ok=c.dataset.es===l.dataset.es;zaznacz(null);zrobione++;l.disabled=true;api.zapamietaj(l.dataset.es,ok);
    if(ok){c.disabled=true;c.classList.add('uzyty');l.classList.add('dobrze');l.append(el('small','',wpisz(l.dataset.es)[2]));api.Dzwiek.para(1)}
    else{bledy++;l.parentNode.classList.add('zerwany');api.Dzwiek.pudlo();opis.textContent=`Zerwany! ${l.dataset.es} to: ${wpisz(l.dataset.es)[2]}`}
    if(bledy/n>=.3){koniecGry=true;setTimeout(()=>liny.forEach(x=>x.parentNode.classList.add('zerwany')),500);setTimeout(()=>koniec(false),1900)}
    else if(zrobione===n){koniecGry=true;if(ok)opis.textContent='Udało się!';setTimeout(()=>koniec(true),1000)}
  }
  okno(opis,pole,dol);$('swOkno').className='sznurki';
}

/* ---------- gry w świecie ---------- */
const OPISY={memory:'Znajdź pary na oczach publiczności.',quiz:'Fiszka, cztery odpowiedzi i zegar. Szybszy bierze więcej.',bieg:'Dobiegnij postacią do dobrego tłumaczenia.',karty:'Pojedynek na karty ze słów, które masz w albumie.'};
const zapro=t=>{const d=!!on;zamknijOkno();api.zagraj(t);if(d)napis(ja.x,ja.y-1.6,'Zaproszenie wysłane')};
function miejsce(m){
  okno(karta(el('h2','',api.tryby[m.tryb]),el('p','',OPISY[m.tryb]+(on?' Druga osoba dostanie zaproszenie.':'')+' Za grę dostaniesz doświadczenie, a potem wrócisz do świata.'),guzik(on?'Zaproś do gry':'Zagraj','glowny',()=>zapro(m.tryb)),guzik('Nie teraz','tekstowy ciemny',zamknijOkno)));
}
function wyzwanie(){
  const r=el('div','swWybor');['quiz','karty','bieg','memory'].forEach((t,i)=>r.append(guzik(api.tryby[t],i?'drugi ciemnyD':'glowny',()=>zapro(t))));
  okno(karta(el('h2','',`Zmierz się: ${G().imiona[1-api.ja()]||'druga osoba'}`),el('p','','W co gracie? Druga osoba musi się zgodzić.'),r,guzik('Nie teraz','tekstowy ciemny',zamknijOkno)));
}
function pojedynek(n){
  okno(el('div'));const o=$('swOkno');o.className='karty';
  zatrzymajKarty=api.karty.pojedynek(o,{npc:n,twarz:k=>twarz(k?SQ.npc[n.id]:mojSq(api.ja())),slowa:[...P.slowa],poziomy:G().poziomy,koniec:w=>{
    const a=nagroda(w>0?15:5),t=[el('h2','',w>0?'¡Victoria! Wygrywasz!':w<0?`Wygrywa ${n.imie}`:'Remis'),el('p','swNagroda',`+${w>0?15:5} pkt doświadczenia`)];if(a)t.push(a);
    if(w>0)api.Dzwiek.koniec();t.push(guzik('Dalej','glowny',zamknijOkno));return t;
  }});
}

/* ---------- mieszkańcy i zadania ---------- */
function zrobione(z){z.gotowe=true;const n=npc.find(n=>n.id===z.npc);napis(ja.x,ja.y-1.6,'Zadanie gotowe!');api.Dzwiek.gra([76,80,83,88],.08);if(n)$('glos').textContent=`Zadanie gotowe. Wróć do: ${n.imie}`}
function zaliczFoto(es){for(const z of P.zad)if(z.typ==='foto'&&z.cel===es&&!z.gotowe)zrobione(z);zapisz();zadania()}
const opisZad=z=>z.typ==='foto'?`📷 ${z.cel}: ${z.gdzie}`:z.typ==='ogien'?`🍄 Zapal grzyby ognistą kulą: ${z.ile}/3`:z.typ==='glaz'?`💥 Rozbij głazy: ${z.ile}/3`:'❄️ Zamroź i złap złodzieja';
function zadania(){
  $('swZad').replaceChildren(...P.zad.map(z=>{const n=npc.find(n=>n.id===z.npc);return el('li',z.gotowe?'gotowe':'',z.gotowe?`✅ Wróć do: ${n?n.imie:''}`:opisZad(z))}));
}
function noweZadanie(n){
  const lv=poziom(),typy=['foto','foto'];if(lv>=3)typy.push('ogien');if(lv>=4&&(n.id==='ines'||losuj(3)===0))typy.push('zlodziej','zlodziej');if(lv>=5)typy.push('glaz');
  let typ=los(typy);if(typ!=='foto'&&P.zad.some(z=>z.typ===typ))typ='foto';
  const z={npc:n.id,typ,ile:0};
  if(typ==='foto'){
    const m=o=>!P.zad.some(z=>z.cel===o.es)&&(!o.tajny||lv>=MOCE.find(m=>m.id===o.tajny).lv),wolne=M.obiekty.filter(m);
    const nowe=wolne.filter(o=>!umie(o.es)&&o.ranga<(lv>3?4:2)),tu=nowe.filter(o=>OB[o.es][1]===n.okolica);
    const o=los(tu.length&&losuj(2)?tu:nowe.length?nowe:wolne);z.cel=o.es;z.gdzie=o.tajny==='teleport'?'na wyspie na południowym zachodzie':o.tajny==='ogien'?'za gęstymi trzcinami w lesie':o.tajny?'za kryształowymi głazami w górach':gdzieOb(o);
  }
  return z;
}
const gdzieOb=o=>OKOL[OB[o.es][1]];
function rozmowa(n){
  const bez=el('span');
  if(n.id==='ladron'){
    const z=P.zad.find(z=>z.typ==='zlodziej'&&!z.gotowe);if(z){zrobione(z);zapisz();zadania()}
    return okno(dymek(n,TX.zlapany,guzik('Puść go','glowny',zamknijOkno)));
  }
  const z=P.zad.find(z=>z.npc===n.id);
  if(z&&z.gotowe){
    P.zad=P.zad.filter(x=>x!==z);const a=nagroda(10);zadania();api.Dzwiek.para(3);
    const k=dymek(n,TX.dzieki,guzik('Super!','glowny',zamknijOkno));k.insertBefore(el('p','swNagroda','+10 pkt doświadczenia'),k.lastChild);if(a)k.insertBefore(a,k.lastChild);return okno(k);
  }
  if(z){
    const k=dymek(n,TX.czekam,guzik('Już idę','glowny',zamknijOkno),guzik('Porzuć zadanie','tekstowy ciemny',()=>{P.zad=P.zad.filter(x=>x!==z);zapisz();zadania();zamknijOkno()}));
    k.insertBefore(el('p','swNagroda',opisZad(z)),k.lastChild);return okno(k);
  }
  const lekcja=guzik(n.id==='luz'?'Naucz mnie legendarnego słowa':'Naucz mnie słowa','drugi ciemnyD',()=>nauka(n));
  okno(dymek(n,n.id==='luz'?TX.maga:los(TX.hej),guzik('Masz zadanie?','glowny',()=>{
    if(P.zad.length>=3)return okno(dymek(n,TX.pelno,guzik('Dobrze','glowny',zamknijOkno)));
    const q=noweZadanie(n),t=q.typ==='foto'?los(TX.foto)(q.cel):TX[q.typ];
    const k=dymek(n,t,guzik('Biorę','glowny',()=>{P.zad.push(q);zapisz();zadania();zamknijOkno()}),guzik('Nie teraz','tekstowy ciemny',zamknijOkno));
    k.insertBefore(el('p','swNagroda',q.typ==='foto'?`Szukaj ${q.gdzie}.`:opisZad(q)),k.lastChild);okno(k);
  }),lekcja,guzik('🃏 Zagrajmy w karty','drugi ciemnyD',()=>pojedynek(n)),guzik('Na razie!','tekstowy ciemny',zamknijOkno)));
}
/* słowa, których nie ma w świecie jako rzeczy, tłumaczą mieszkańcy */
function nauka(n){
  const leg=n.id==='luz',maks=Math.max(...G().poziomy.map(p=>L.indexOf(p))),naMapie=new Set(M.obiekty.map(o=>o.es));
  const pula=Object.keys(SLOWNIK).filter(x=>!umie(x)&&!naMapie.has(x)&&(leg?L.indexOf(SLOWNIK[x][0])>=Math.min(4,Math.max(2,maks+2)):G().poziomy.includes(SLOWNIK[x][0])));
  if(!pula.length)return okno(dymek(n,['¡Ya lo sabes todo!','Znasz już wszystkie moje słowa!'],guzik('Hurra','glowny',zamknijOkno)));
  const es=los(pula),r=leg?3:1;
  if(P.slowa.length<3&&!leg)return naucz(es,r);
  const graj=()=>sznurki(leg?5:3,es,ok=>ok?naucz(es,r):porazka(graj));graj();
}

/* ---------- sieć ---------- */
function odbierz(d){
  const g=G();if(!g||g.tryb!=='swiat'||!M||idGry!==g.id)return;
  const L1=v=>Number.isFinite(v),pkt=()=>L1(d.x)&&L1(d.y)&&d.x>=0&&d.y>=0&&d.x<=W&&d.y<=H;
  if(d.k==='poz'&&pkt()&&on){if(on.cx===undefined){on.x=d.x;on.y=d.y;ogloszJa()}on.cx=d.x;on.cy=d.y}
  else if(d.k==='npc'&&api.gosc()&&Array.isArray(d.a))d.a.forEach((a,i)=>{const n=npc[i];if(n&&L1(a[0])&&L1(a[1])){n.sx=a[0];n.sy=a[1];if(a[2])n.mroz=Math.max(n.mroz,.4);else if(n.mroz>.1&&n.mroz<4.5)n.mroz=0}});
  else if(d.k==='moc'&&pkt()&&MOCE.some(m=>m.id===d.m)&&(d.m==='teleport'||L1(d.kx)&&L1(d.ky)&&Math.hypot(d.kx,d.ky)<1.01)){if(d.m==='teleport'&&on){on.x=on.cx=d.x;on.y=on.cy=d.y}wykonaj(d,false)}
  else if(d.k==='traf'&&!api.gosc()&&typeof d.id==='string'&&M.rzeczy.some(q=>q.id===d.id&&q.twardy)&&!g.zniszczone[d.id]){g.zniszczone[d.id]=Date.now();api.rozglos()}
  else if(d.k==='ja'&&Array.isArray(d.slowa)&&L1(d.xp)){const s=d.slowa.filter(x=>typeof x==='string'&&Object.hasOwn(SLOWNIK,x));if(s.length!==innySlowa.length||d.xp!==innyXp){innySlowa=s;innyXp=d.xp;api.slowaDrugiej(s);rysuj()}}
}
function stop(){if(ja&&P&&idGry){const g=G();if(g)P.poz=[ja.x,ja.y,g.ziarno];zapisz()}cancelAnimationFrame(klatka);klatka=0;idGry=null;kl.clear();if(P)zamknijOkno();otwarte=false;innySlowa=[];innyXp=0;$('swOkno').hidden=true;P=null}
return {nowa,tik(){},rysuj,uloz,stop,odbierz,slowa:g=>(g===api.ja()?P?P.slowa:[]:innySlowa).map(wpisz)};
};
