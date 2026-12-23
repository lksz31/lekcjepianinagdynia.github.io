/* Otwarty świat. Mapa powstaje z ziarna, więc jest taka sama na obu urządzeniach.
   Mieszkańcami porusza gospodarz. Słowa, poziom i zadania każdy ma własne, zapisane na swoim urządzeniu. */
window.stworzSwiat=function(api){
'use strict';
const {$,el,losuj,tasuj}=api, G=()=>api.stan();
const GAT=window.SWIAT_ZWIERZETA,ETAPY=window.SWIAT_DOM,MEBLE=window.SWIAT_MEBLE,OB=window.SWIAT_OBIEKTY,SCENY=window.SWIAT_SCENY,TX=window.SWIAT_TEKSTY,L=Object.keys(window.SLOWKA);
const W=150,H=100,START=[54.5,47.5],SZYBKOSC=6,BLISKO=1.7;
const SLOWNIK={};L.forEach(p=>window.SLOWKA[p].forEach(w=>SLOWNIK[w[0]]=[p,...w]));
const MOCE=[
 {id:'teleport',n:'Teleport',e:'✨',lv:2,cd:4},{id:'ogien',n:'Ognista kula',e:'🔥',lv:3,cd:1.2},{id:'mroz',n:'Mróz',e:'❄️',lv:4,cd:8},
 {id:'wstrzas',n:'Małe trzęsienie',e:'💥',lv:5,cd:9},{id:'wielki',n:'Wielkie trzęsienie',e:'🌋',lv:8,cd:22},
 {id:'sprint',n:'Sprint',e:'💨',lv:6,cd:14},{id:'tarcza',n:'Tarcza',e:'🛡️',lv:7,cd:18},{id:'kompas',n:'Kompas słów',e:'🧭',lv:9,cd:20},
 {id:'blysk',n:'Piorun',e:'⚡',lv:10,cd:10},{id:'flamenco',n:'Flamenco',e:'💃',lv:11,cd:20}];
const klawisz=i=>(i+1)%10;
const los=a=>a[losuj(a.length)], odl=(a,b,c,d)=>Math.hypot(a-c,b-d);
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- postęp na tym urządzeniu ---------- */
let P=null;
function wczytaj(){
  P=Object.assign({ziarno:losuj(1e9),slowa:[],xp:0,zad:[],zniszczone:{},poz:null,dom:null,zw:[],monety:30},api.trwale('swiat'));
  if(P.mapa!==3)Object.assign(P,{mapa:3,poz:null,zniszczone:{}}); // stare położenie dotyczy poprzedniej, mniejszej mapy
  Z.uzupelnij(P);
  P.slowa=P.slowa.filter(x=>SLOWNIK[x]);
}
const zapisz=()=>api.trwale('swiat',P);
const poziom=()=>1+Math.floor(P.xp/30);
const umie=es=>P.slowa.includes(es);

/* ---------- mapa ---------- */
// 0 trawa, 1 ścieżka, 2 piasek, 3 woda, 4 śnieg, 5 pole, 6 las, 7 most, 8 bruk
let M=null,mapaMala=null;
/* sześć działek: lewy górny róg domu 7 × 5 pól, drzwi pośrodku dolnej ściany, tabliczka przed domem; obok ogród 4 × 4, od pola gx */
const DZIALKI=[[41,61,8],[60,61,-5],[37,27,-5],[27,71,-5],[79,72,8],[103,72,8]].map(([x,y,g],nr)=>({nr,x0:x,y0:y,gx:x+g,x:x+5.6,y:y+6.6,alfa:1}));
const JEZIORA=[[19,62,8.5,5.5],[88,33,8,4.6],[38,11,6.5,3.2],[107,65,5,3.6]];
const wJeziorze=(x,y,d=0)=>JEZIORA.some(([a,b,p,q],i)=>Math.hypot((x-a)/(p+d),(y-b)/(q+d))<1+.09*Math.sin(Math.atan2(y-b,x-a)*3+i*2));
const naDzialce=(x,y,d=2)=>DZIALKI.some(q=>x>=Math.min(q.x0,q.gx)-d&&x<Math.max(q.x0+7,q.gx+4)+d&&y>=q.y0-d&&y<q.y0+6+d);
/* miasteczko Villaluna na wschodzie i kopalnia nad nim: domy [x, y, znak, kolor] */
const DOMY_M=[[125,43,'🥐',0],[139,43,'🌷',1],[125,53,'✉️',2],[139,53,'⏰',3]],RATUSZ=[131,43],KOPALNIA=[136,29];
const wMiescie=(x,y)=>x>119&&x<145&&y>36&&y<60||Math.abs(x-KOPALNIA[0])<5&&y>22&&y<38;
/* miejsca, którym można się przyjrzeć: scena, pole, czy to dom; pierwsze miejsce danej sceny jest tym, do którego prowadzą zadania */
const MIEJSCA=[['drzewo',27,43],['stragan',51,43],['kuchnia',50,36,1],['salon',66,48,1],['sypialnia',43,52,1],['ulica',57,56],['teatr',66,43],['farma',103,58],['polana',15,42],['jezioro',29,58],['gory',57,15],['magia',48,16,1],['plaza',50,83],['drzewo',45,56],['jezioro',84,39]];
const IKONY={drzewo:'🌳',stragan:'🍎',kuchnia:'🍳',salon:'🛋️',sypialnia:'🛏️',ulica:'🚏',teatr:'🎪',farma:'🚜',polana:'⛺',jezioro:'🦆',gory:'⛰️',magia:'🔮',plaza:'🏖️'};
function budujMape(ziarno,poziomy){
  const r=rng(ziarno),kaf=new Uint8Array(W*H),twarde=new Uint8Array(W*H),rzeczy=[],I=(x,y)=>y*W+x;
  const rzeka=y=>74+4*Math.sin(y*.16),wyspa=(x,y)=>odl(x,y,20,94)<2.7;
  // place przed budynkami z grami: x, y wejścia
  const GRY=[[61,31,'memory','Teleturniej'],[84,44,'quiz','Quiz'],[61,79,'bieg','Arena'],[36,44,'karty','Bitwa na karty'],[105,33,'mowa','Powiedz słowo']];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let k=0;
    if(y<20+1.5*Math.sin(x*.25))k=4;
    else if(x<33+2.5*Math.sin(y*.3)&&y<80||x>79&&x<112&&y<42+2*Math.sin(x*.4)||odl(x,y*1.3,112,107)<11)k=6;
    if((x>81&&x<95||x>101&&x<112&&y<60)&&(y>50&&y<57||y>60&&y<69)&&x%7<5)k=5;
    if(y>82+1.5*Math.sin(x*.3))k=2;
    if(Math.abs(x-rzeka(y))<1.6||wJeziorze(x,y))k=3;
    if(y>88+1.2*Math.sin(x*.35))k=3;
    if(wyspa(x,y))k=2;
    const sc=y===46&&x>9&&x<123||x===136&&y>29&&y<42||x===54&&y>9&&y<86||x===10&&y>29&&y<=46||y===22&&x>54&&x<101||x===100&&y>=22&&y<75||y===69&&x>40&&x<69;
    if(sc)k=k===3?7:1;
    if(x>47&&x<62&&y>40&&y<53)k=8;
    if(x>121&&x<143&&y>40&&y<57)k=8;
    if(GRY.some(([a,b])=>Math.abs(x-a)<5&&y>b-4&&y<b+3))k=8;
    kaf[I(x,y)]=k;
  }
  const wolnePole=(x,y)=>!(x<0||y<0||x>=W||y>=H||twarde[I(x,y)]||kaf[I(x,y)]===3||kaf[I(x,y)]===7||naDzialce(x,y));
  const blok=(x,y)=>!wolnePole(x,y);
  const daj=(typ,e,x,y,o)=>{const q=Object.assign({typ,e,x:x+.5,y:y+.9,id:typ+x+'_'+y,k:kaf[I(x,y)]},o);rzeczy.push(q);if(q.twardy)twarde[I(x,y)]=1;return q};
  for(const [x,y,e] of [[43,37],[50,36],[66,37],[43,52],[42,57],[66,55],[49,75],[47,28],[66,48],[38,72],[97,48],[88,59],[106,47],[22,44,'🛖'],[27,28,'🛖'],[95,27,'🛖'],[48,16,'🛖'],[76,16,'🛖']]){
    daj('dom',e||'🏠',x,y);for(let a=-1;a<2;a++)for(let b=-1;b<1;b++)twarde[I(x+a,y+b)]=1;
  }
  daj('ozdoba','⛲',54,45,{twardy:1});twarde[I(53,45)]=twarde[I(55,45)]=1;
  daj('ozdoba','⛲',132,49,{twardy:1});twarde[I(131,49)]=twarde[I(133,49)]=1;
  for(const [x,y,znak,kol] of DOMY_M){daj('kamienica','',x,y,{znak,kol});for(let a=-1;a<2;a++)for(let b=-1;b<1;b++)twarde[I(x+a,y+b)]=1}
  daj('kamienica','',...RATUSZ,{ratusz:1});for(let a=-2;a<3;a++)for(let b=-1;b<1;b++)twarde[I(RATUSZ[0]+a,RATUSZ[1]+b)]=1;
  const kopalnia=daj('kopalnia','',...KOPALNIA);for(let a=-2;a<3;a++)for(let b=-2;b<1;b++)twarde[I(KOPALNIA[0]+a,KOPALNIA[1]+b)]=1;
  // duże budynki, w których gra się w pozostałe tryby; wejście jest z dołu
  const miejsca=GRY.map(([x,y,tryb,n])=>{for(let a=-3;a<4;a++)for(let b=-2;b<1;b++)twarde[I(x+a,y+b)]=1;return daj('miejsce','',x,y,{tryb,n})});
  // tajemne miejsca: wyspa (teleport), gęste trzciny (ogień), kryształowe głazy (trzęsienie)
  const tajne=[[20,94],[7,24],[66,6]];
  const krag=(cx,cy,typ)=>{for(let a=-2;a<3;a++)for(let b=-2;b<3;b++){const k=I(cx+a,cy+b);if(Math.max(Math.abs(a),Math.abs(b))===2)daj(typ,'',cx+a,cy+b,{twardy:1,brama:1});else twarde[k]=0}};
  krag(7,24,'krzak');krag(66,6,'glaz');
  const przyTajnym=(x,y)=>tajne.some(t=>odl(x,y,t[0],t[1])<4.5),przyGrze=(x,y)=>GRY.some(([a,b])=>Math.abs(x-a)<5.5&&y>b-7&&y<b+4);
  for(const [x,y] of [[49,42],[60,42],[49,51],[60,51],[53,57],[55,35],[53,26],[45,47],[30,45],[20,47],[11,38],[70,47],[80,47],[92,45],[99,38],[101,56],[63,21],[82,23],[53,14],[55,73],[57,67],[53,84],[123,47],[129,51],[136,47],[142,48],[138,33]])if(!blok(x,y))daj('latarnia','',x,y,{twardy:1});
  let n=0;while(n<34){const x=2+r()*(W-4)|0,y=3+r()*78|0,k=kaf[I(x,y)];if(k!==1&&k!==8&&k!==5&&!blok(x,y)&&!przyTajnym(x,y)&&!przyGrze(x,y)&&!wMiescie(x,y)&&(k===4||r()<.35)){daj('glaz','',x,y,{twardy:1});n++}}
  // drzewa rosną kępami: gęstwiny i polany
  const gestosc=(x,y)=>.5+.5*Math.sin(x*.47+ziarno%7)*Math.cos(y*.41+ziarno%5)+.25*Math.sin((x+y)*.9);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const k=kaf[I(x,y)];if([1,3,5,7,8].includes(k)||blok(x,y)||przyTajnym(x,y)||przyGrze(x,y)||wMiescie(x,y))continue;
    const brzeg=x<1||x>W-2||y<1,g=gestosc(x,y),woda=wJeziorze(x,y,1.3),p=brzeg?.9:woda?.03:k===6?(g>.62?.42:g>.35?.17:.03):k===4?(g>.7?.24:.045):k===2?.03:(g>.95?.2:.028);
    if(woda&&k!==4&&r()<.42)daj('ozdoba','🌾',x,y,{plaski:1});
    else if(r()<p)daj('drzewo',k===4?'🌲':k===2?'🌴':k===6?(x>70?(r()<.85?'🌲':'🌳'):r()<.45?'🌲':'🌳'):'🌳',x,y,{twardy:1});
    else if((k===0||k===6)&&r()<.07)daj('ozdoba','🌼',x,y,{plaski:1});
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(kaf[I(x,y)]===5&&(x+y)%2===0)daj('ozdoba',y<58?'🌽':'🥬',x,y,{plaski:1});
  const naPolu=new Map(rzeczy.filter(q=>q.twardy).map(q=>[I(q.x|0,(q.y-.4)|0),q]));
  M={wGore:0,kopalnia,ziarno,kaf,twarde,rzeczy,miejsca,naPolu,I,wolne:(x,y)=>{x|=0;y|=0;return x>=0&&y>=0&&x<W&&y<H&&!twarde[I(x,y)]&&kaf[I(x,y)]!==3}};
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
  // miejsca do obejrzenia z bliska: domy stoją na mapie, reszta szuka wolnego pola przy swoim punkcie
  const wolno=(x,y)=>![-1,0,1].some(a=>[-1,0,1].some(b=>!osiag[I(x+a,y+b)]))&&![1,7].includes(kaf[I(x,y)])&&!naDzialce(x,y)&&!przyGrze(x,y)&&!przyTajnym(x,y)&&!window.SWIAT_NPC.some(n=>odl(n[4],n[5],x,y)<1.5);
  M.punkty=MIEJSCA.map(([sc,X,Y,dom])=>{
    if(dom)return {typ:'punkt',sc,dom,x:X+.5,y:Y+.9};
    let p=null;for(let k=1;k<14&&!p;k++)for(let y=Y-k;y<=Y+k&&!p;y++)for(let x=X-k;x<=X+k&&!p;x++)if(x>1&&y>1&&x<W-2&&y<H-2&&wolno(x,y))p=[x,y];
    const [x,y]=p||[X,Y];twarde[I(x,y)]=1;return {typ:'punkt',sc,x:x+.5,y:y+.9};
  });
  M.obiekty=[...wez].map(([es,ranga])=>{
    const li=leg.indexOf(es),tajny=li>=0&&li<3?['teleport','ogien','wstrzas'][li]:null,m=tajny?{x:tajne[li][0]+.5,y:tajne[li][1]+.8}:M.punkty.find(p=>p.sc===OB[es][1]);
    return {typ:'obiekt',es,e:OB[es][0],ranga,x:m.x,y:m.y,sc:OB[es][1],tajny};
  });
  // zwierzęta: gatunek, ile, gdzie
  M.zwierzaki=[];
  for(const [g,ile,ok] of [['jelen',4,k=>k===6],['sarna',5,k=>k===6],['los',3,(k,x,y)=>k===6&&x>70||k===4&&y>9],['lis',3,k=>k===6],['krolik',5,k=>k===6||k===0],['krolik',3,(k,x)=>k===0&&x<72],['krowa',5,(k,x,y)=>k===0&&x>79&&y>47],['owca',6,(k,x,y)=>k===0&&x>79&&y>47],['koza',4,k=>k===4],['koza',2,(k,x,y)=>k===0&&x>79&&y>47],['ges',9,(k,x,y)=>k!==4&&wJeziorze(x,y,3)]])
    for(let i=0,proba=0;i<ile&&proba<3000;proba++){const x=2+r()*(W-4)|0,y=2+r()*(H-20)|0;if(!osiag[I(x,y)]||naDzialce(x,y,3)||przyGrze(x,y)||wMiescie(x,y)||kaf[I(x,y)]===1||!ok(kaf[I(x,y)],x,y)||M.zwierzaki.some(z=>odl(z.dx,z.dy,x,y)<3))continue;i++;M.zwierzaki.push({typ:'zwierz',g,x:x+.5,y:y+.6,dx:x+.5,dy:y+.6,s:r()*1e6|0})}
  malujMape();
}
/* teren w stylu mapy ze Squishy Przygody: miękkie brzegi, piaskowe ścieżki z płaskimi kamieniami */
/* Mapa jest za duża na jeden obraz, więc teren powstaje kawałkami po 10 × 10 pól, gdy się do nich zbliżasz. */
const K=48,KW=10,MS=4,kawalki=new Map();let plamyT=[];
function malujMape(){
  kawalki.clear();plamyT=[];const r=rng(7);
  const dodaj=(ile,w,typ,kolory)=>{for(let i=0;i<ile;i++){const x=r()*W,y=r()*H;if(typ.includes(M.kaf[M.I(x|0,y|0)]))plamyT.push({w,x,y,R:1+r()*2.2,kol:kolory[i%kolory.length]})}};
  dodaj(1900,0,[0,6],['#cfe184','#8db553','#a5c65f']);dodaj(700,1,[4],['#ffffff','#cfe2ea']);dodaj(700,2,[2],['#fbeccb','#e3c78f']);
  mapaMala=document.createElement('canvas');mapaMala.width=W*MS;mapaMala.height=H*MS;const g=mapaMala.getContext('2d'),kol=['#b3cf68','#ecd2a0','#f2ddb0','#6fb1d0','#e9f3f5','#a87a50','#7fae4c','#c98f5c','#e6bf86'];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){g.fillStyle=kol[M.kaf[M.I(x,y)]];g.fillRect(x*MS,y*MS,MS,MS)}
  for(const q of M.rzeczy)if(q.typ==='drzewo'){g.fillStyle=q.k===4?'#7fa39a':'#5b8f3d';g.beginPath();g.arc(q.x*MS,(q.y-.6)*MS,3,0,7);g.fill()}else if(q.typ==='dom'||q.typ==='kamienica'){g.fillStyle='#c9695a';g.fillRect((q.x-1)*MS,(q.y-2)*MS,8,7)}
}
function kawalek(cx,cy){
  const kl=cx+','+cy;let c=kawalki.get(kl);if(c){kawalki.delete(kl);kawalki.set(kl,c);return c}
  c=document.createElement('canvas');c.width=c.height=KW*K;const g=c.getContext('2d'),k=(x,y)=>x<0||y<0||x>=W||y>=H?-1:M.kaf[M.I(x,y)];
  const x0=cx*KW,y0=cy*KW;g.translate(-x0*K,-y0*K);
  g.fillStyle='#b3cf68';g.fillRect(x0*K,y0*K,c.width,c.height);
  const pola=(m,f)=>{for(let y=y0-m;y<y0+KW+m;y++)for(let x=x0-m;x<x0+KW+m;x++)f(x,y,k(x,y))};
  const warstwa=(typy,kolor,rozm,dy=0)=>{g.fillStyle=kolor;g.beginPath();pola(2,(x,y,t)=>{if(!typy.includes(t))return;const X=(x+.5)*K,Y=(y+.5+dy)*K,R=rozm*K;g.moveTo(X+R,Y);g.arc(X,Y,R,0,7);if(typy.includes(k(x+1,y)))g.rect(X,Y-R,K,R*2);if(typy.includes(k(x,y+1)))g.rect(X-R,Y,R*2,K)});g.fill()};
  const plamy=w=>{for(const p of plamyT){if(p.w!==w||p.x+p.R<x0||p.y+p.R<y0||p.x-p.R>x0+KW||p.y-p.R>y0+KW)continue;const X=p.x*K,Y=p.y*K,R=p.R*K,q=g.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,p.kol+'66');q.addColorStop(1,p.kol+'00');g.fillStyle=q;g.fillRect(X-R,Y-R,R*2,R*2)}};
  warstwa([6],'#93ba58',1.05);plamy(0);
  warstwa([4],'#c3d9d6',1);warstwa([4],'#e9f3f5',.82);plamy(1);
  warstwa([2],'#cfae74',.92);warstwa([2],'#f2ddb0',.78);plamy(2);
  // woda leży niżej: brązowa skarpa od góry, jaśniejszy brzeg
  warstwa([3,7],'#9dbf5a',1.02);warstwa([3,7],'#a9774f',.9,-.06);warstwa([3,7],'#8d5f3e',.84,-.02);warstwa([3,7],'#a5d8e6',.8,.1);warstwa([3,7],'#6fb1d0',.72,.13);
  warstwa([1],'#c09a62',.68,.05);warstwa([1],'#ecd2a0',.6);
  warstwa([8],'#b98a55',.78,.06);warstwa([8],'#f7e6c4',.72);warstwa([8],'#e6bf86',.6);
  const kamien=(X,Y,a,b)=>{g.fillStyle='#8f8a84';g.beginPath();g.ellipse(X,Y+4,a,b,0,0,7);g.fill();g.fillStyle='#bdb8b1';g.beginPath();g.ellipse(X,Y,a,b,0,0,7);g.fill();g.fillStyle='#cfcac3';g.beginPath();g.ellipse(X-a*.12,Y-b*.2,a*.72,b*.6,0,0,7);g.fill()};
  const kepka=(X,Y,kol)=>{g.fillStyle=kol;for(const [dx,h] of [[-5,9],[0,14],[5,10]]){g.beginPath();g.moveTo(X+dx*.4-2.5,Y);g.quadraticCurveTo(X+dx*.7,Y-h*.6,X+dx*1.4,Y-h);g.quadraticCurveTo(X+dx*.9+2,Y-h*.5,X+dx*.4+2.5,Y);g.fill()}};
  pola(1,(x,y,t)=>{
    const X=x*K,Y=y*K,r=rng(x*7919+y*104729);
    if(t===5){g.fillStyle='#9a6a45';g.beginPath();g.roundRect(X-2,Y-1,K+4,K+2,k(x-1,y)===5&&k(x+1,y)===5?0:8);g.fill();for(let i=0;i<3;i++){g.fillStyle='#83583a';g.fillRect(X,Y+10+i*16,K,5);g.fillStyle='#b58358';g.fillRect(X,Y+4+i*16,K,4)}}
    if(t===7){g.fillStyle='#7d5234';g.beginPath();g.roundRect(X-3,Y-3,K+6,K+10,6);g.fill();for(let i=0;i<3;i++){g.fillStyle='#c98f5c';g.beginPath();g.roundRect(X+i*16+1,Y-4,14,K+4,5);g.fill();g.fillStyle='#dca876';g.fillRect(X+i*16+4,Y-1,3,K-4)}}
    if(t===1&&(x+y)%2===0)kamien(X+24+(r()-.5)*8,Y+24+(r()-.5)*8,15+r()*3,10+r()*2);
    if(t===8){g.fillStyle=(x+y)%2?'#f0cf9c':'#dcb078';g.beginPath();g.roundRect(X+3,Y+3,K-6,K-6,9);g.fill();g.fillStyle='#ffffff30';g.beginPath();g.roundRect(X+7,Y+6,K-18,6,3);g.fill()}
    if(t===0||t===6){if(r()<.55)kepka(X+r()*K,Y+10+r()*36,t?'#6f9f45':'#8db84f');if(r()<.12){const a=X+r()*K,b=Y+r()*K;for(let i=0;i<5;i++){g.fillStyle=['#fff','#fbd7dd','#fff0a8'][(x%3+3)%3];g.beginPath();g.arc(a+Math.cos(i*1.257)*3.6,b+Math.sin(i*1.257)*2.8,2.7,0,7);g.fill()}g.fillStyle='#f3bd3c';g.beginPath();g.arc(a,b,2.1,0,7);g.fill()}}
    if(t===2&&r()<.5){g.fillStyle='#dcc08a';g.beginPath();g.ellipse(X+r()*K,Y+r()*K,3.5,2.2,0,0,7);g.fill()}
    if(t===4&&r()<.3){g.fillStyle='#ffffff';g.beginPath();g.ellipse(X+r()*K,Y+r()*K,9,5,0,0,7);g.fill()}
    if(t===3){const otw=[[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>[3,-1].includes(k(x+a,y+b)));
      if(r()<.3){g.strokeStyle='#a9d9ea';g.lineWidth=3;g.lineCap='round';const a=X+r()*26,b=Y+r()*K;g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+9,b-5,a+18,b);g.stroke()}
      if(otw&&y>20&&r()<(wJeziorze(x,y)?.2:.03)){const a=X+24,b=Y+24;for(const [dx,dy,s] of [[0,0,13],[17,8,9]]){g.fillStyle='#5f9a4a';g.beginPath();g.ellipse(a+dx,b+dy+2,s,s*.6,0,0,7);g.fill();g.fillStyle='#86bd5f';g.beginPath();g.moveTo(a+dx,b+dy);g.ellipse(a+dx,b+dy,s,s*.6,0,.35,6);g.fill()}
        g.fillStyle='#f8c5d6';for(let i=0;i<6;i++){g.beginPath();g.ellipse(a+Math.cos(i*1.05)*5,b-4+Math.sin(i*1.05)*3,4.5,3,i*1.05,0,7);g.fill()}g.fillStyle='#f7cf55';g.beginPath();g.arc(a,b-4,3,0,7);g.fill()}}
  });
  kawalki.set(kl,c);if(kawalki.size>40)kawalki.delete(kawalki.keys().next().value);return c;
}

/* ---------- grafiki ze Squishy Przygody ---------- */
const SQ=window.SWIAT_SQ,ATLAS=window.SQUISHY,atlas=new Image(),gotowe=new Map();
let atlasJest=false;atlas.addEventListener('load',()=>{atlasJest=true;gotowe.clear();obrazki.clear()});
const poAtlasie=f=>atlas.addEventListener('load',f,{once:true});
const wczytajAtlas=()=>{if(!atlas.src)atlas.src='squishy/atlas.webp?v=8'};
/* gotowa, przeskalowana grafika o wysokości h pikseli */
function grafikaSq(n,h){
  h=Math.max(8,Math.round(h));const kl=n+h;let c=gotowe.get(kl);
  if(!c){const [x,y,w,H0]=ATLAS[n],s=h/H0;c=document.createElement('canvas');c.width=Math.ceil(w*s*dpr);c.height=Math.ceil(h*dpr);const g=c.getContext('2d');g.imageSmoothingQuality='high';if(atlasJest){g.drawImage(atlas,x,y,w,H0,0,0,c.width,c.height);gotowe.set(kl,c)}}
  return c;
}
/* podstawa grafiki stoi w punkcie x, y */
function sq(n,x,y,h,lustro){const c=grafikaSq(n,h),w=c.width/dpr;if(!lustro)odbij(c,x-w/2,y-h,w,h);if(lustro){ctx.save();ctx.translate(x,y);ctx.scale(-1,1);odbij(c,-w/2,-h,w,h);ctx.drawImage(c,-w/2,-h,w,h);ctx.restore()}else ctx.drawImage(c,x-w/2,y-h,w,h)}
function twarz(n){ // do okien i do kart
  const s=el('span','awatar sq'),c=el('canvas'),[x,y,w,h]=ATLAS[n];s.setAttribute('aria-hidden','true');c.width=c.height=190;
  const maluj=()=>{const k=Math.min(190/w,190/h);c.getContext('2d').drawImage(atlas,x,y,w,h,(190-w*k)/2,190-h*k,w*k,h*k)};if(atlasJest)maluj();else atlas.addEventListener('load',maluj,{once:true});s.append(c);return s;
}
const mojSq=i=>SQ.gracz[G().postacie[i]]||'C';

/* ---------- stan na ekranie ---------- */
let ja=null,inni={},npc=[],kule=[],efekty=[],napisy=[],droga=[],cel=null,klatka=0,czas=0,wstrzas=0,zegarSieci=0,zegarZapisu=0,idGry=null,otwarte=false,gotowaMoc={},bliski=null;
const obcy=()=>Object.values(inni),duchKogos=nr=>Object.assign(duch(...START),{nr,xp:0,slowa:[],dom:-1,meble:null,barwa:0,lok:null,cena:0,gosc:-1}); // inni gracze: numer → postać
const najXp=()=>Math.max(0,...obcy().map(p=>p.xp));
let kl=new Set(),trzyma=null;
const plotno=$('swPlotno'),ctx=plotno.getContext('2d');let T=48,VW=0,VH=0,dpr=1;
const duch=(x,y)=>({x,y,kx:0,ky:1,idzie:false});
let zatrzymajKarty=null;
function nowa(baza,o){wczytaj();zapisz();return Object.assign(baza,{potwory:(api.trwale('ust')||{}).potwory!==false,ziarno:P.ziarno,zniszczone:Object.assign({},P.zniszczone)})}
const wyslij=d=>api.wyslij(Object.assign({t:'sw'},d));
const zniszczony=q=>!!G().zniszczone[q.id];
const przejscie=(x,y)=>{x|=0;y|=0;for(const d of DZIALKI){const a=x-d.x0,b=y-d.y0;if(a>=0&&b>=0&&a<7&&b<5)return wDomu(d,a,b)}if(M.wolne(x,y))return true;const q=M.naPolu.get(M.I(x,y));return !!q&&q.typ!=='latarnia'&&zniszczony(q)};
const wejdzie=(x,y)=>[[-.28,-.3],[.28,-.3],[-.28,.08],[.28,.08]].every(([a,b])=>przejscie(Math.floor(x+a),Math.floor(y+b)));

function start(){
  const g=G();idGry=g.id;wczytajAtlas();
  if(!P)wczytaj();
  budujMape(g.ziarno,g.poziomy);
  const s=P.poz&&P.poz[2]===g.ziarno&&wejdzie(P.poz[0],P.poz[1])?P.poz:START;
  ja=duch(s[0]+(api.gosc()&&s===START?api.ja()*.8:0),s[1]);if(!wejdzie(ja.x,ja.y))[ja.x,ja.y]=s;inni={};for(const i of api.inni())inni[i]=duchKogos(i);
  npc=window.SWIAT_NPC.map(([id,e,imie,okolica,x,y])=>{
    let p=[x,y];for(let k=0;k<200&&!M.osiag[M.I(...p)];k++)p=[x+losuj(7)-3,y+losuj(7)-3];
    return Object.assign(duch(p[0]+.5,p[1]+.5),{id,e,imie,okolica,dom:p,mroz:0,skok:0,cel:null,czeka:1+losuj(4),sx:p[0]+.5,sy:p[1]+.5});
  });
  // dom urządzony po swojemu przed zmianą: brakujące meble z wyposażenia czekają w magazynie
  if(P.dom&&P.dom.cegly>=45&&!P.dom.pelny){if(P.dom.meble){const ma=[...P.dom.meble.map(m=>m[0]),...(P.dom.magazyn||[])];P.dom.magazyn=[...(P.dom.magazyn||[]),...MEBLE.map(m=>m[1]).filter(x=>!ma.includes(x))]}P.dom.pelny=1}
  P.zad=P.zad.filter(z=>z.typ!=='foto'||M.obiekty.some(o=>o.es===z.cel));
  kule=[];efekty=[];napisy=[];wrogowie=[];serca=SERC;byloCiemno=false;droga=[];cel=null;otwarte=false;zamknijOkno();
  api.nowyEkran();moce();zadania();
  if(!P.slowa.length&&!P.widzialem){P.widzialem=1;zapisz();okno(samouczek())}
}
function graczSq(i,...r){const b=api.gracz(i,...r);b.querySelector('.awatar').replaceWith(twarz(mojSq(i)));return b}
function rysuj(){
  const g=G();
  if(idGry!==g.id)start();
  const tu=api.inni();for(const i in inni)if(!tu.includes(+i))delete inni[i];
  for(const i of tu)if(!inni[i]){inni[i]=duchKogos(i);ogloszJa()}
  const online=g.imiona.length>1,j=api.ja();
  g.pkt=g.imiona.map((_,i)=>i===j?P.xp:inni[i]?inni[i].xp:0);
  $('wynik').replaceChildren(...(online?[j,...tu]:[0]).map(i=>graczSq(i,(online?(g.imiona[i]||api.nick(i))+', ':'')+'poz. '+(i===j?poziom():1+Math.floor(inni[i].xp/30)),'gracz '+(i===j?'ja':'on')+(online?'':' solo'))));
  $('potworyGra').checked=g.potwory!==false;
  $('reakcje').hidden=!online;$('odliczanie').hidden=true;$('koniec').hidden=true;api.rysujPropozycje();
  if(!api.gosc()){P.zniszczone=g.zniszczone;zapisz()}
  uloz();
  if(!klatka){czas=performance.now();klatka=requestAnimationFrame(petla)}
}
function ogloszJa(){wyslij({k:'ja',xp:P.xp,slowa:P.slowa,dom:P.dom?P.dom.cegly:-1,...(P.dom?{meble:P.dom.meble||null,barwa:P.dom.barwa||0,lok:P.dom.lok?P.dom.lok.id:null,cena:P.dom.cena||0,gosc:goscDomu(),...Z.wyglad()}:{})})}
function uloz(){
  const s=$('swiat'),gora=s.getBoundingClientRect().top+window.scrollY,h=Math.max(380,window.innerHeight-gora-10);
  s.style.height=h+'px';const r=s.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);
  if(P)$('swAkcja').style.bottom=$('swMoce').offsetHeight+18+'px';
  if(VW===r.width&&VH===h&&dpr===d)return;
  VW=r.width;VH=h;dpr=d;T=VW<600?46:56;plotno.width=VW*dpr;plotno.height=VH*dpr;obrazki.clear();gotowe.clear();
}
const obrazki=new Map();
function obrazek(e,px){
  px=Math.round(px);const k=e+px;let c=obrazki.get(k);
  if(!c){c=document.createElement('canvas');const s=Math.ceil(px*dpr);c.width=s*1.3;c.height=s*1.3;const g=c.getContext('2d');g.font=`${s*.86}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;g.textAlign='center';g.textBaseline='alphabetic';g.fillText(e,s*.65,s*1.08);obrazki.set(k,c)}
  return c;
}

/* ---------- noc i potwory ----------
   Potworami rusza gospodarz, tak jak mieszkańcami. Serca każdy liczy u siebie. */
const POTWORY=window.SWIAT_POTWORY,SERC=5,NA_NOC=10,NARAZ=3;
let wrogowie=[],nrWroga=1,zegarWroga=0,byloCiemno=false,serca=SERC,zegarSerca=0;
const pora=()=>(Date.now()/1000%480)/480; // doba trwa 8 minut
const ciemno=()=>Math.cos(pora()*Math.PI*2)>.6;
const nrNocy=()=>Math.floor((Date.now()/1000+240)/480); // zmienia się w południe, więc jedna noc ma jeden numer
const groznie=()=>ciemno()&&G().potwory!==false; // potwory można wyłączyć w ustawieniach, dla wszystkich naraz
const wDomuJest=p=>DZIALKI.some(d=>p.x>d.x0&&p.x<d.x0+7&&p.y>d.y0&&p.y<d.y0+5);
const przySwietle=(x,y)=>M.rzeczy.some(q=>q.typ==='latarnia'&&zniszczony(q)&&odl(q.x,q.y,x,y)<3.2);
const ruszaSie=w=>!(w.mroz>0||w.taniec>0||w.walka>0);
function ruszWrogow(dt){
  const c=groznie();
  if(c!==byloCiemno){byloCiemno=c;if(poziom()>1){napis(ja.x,ja.y-1.8,c?'¡Es de noche! Nadchodzą potwory':ciemno()?'Potwory wyłączone':'¡Buenos días! Potwory uciekły');$('glos').textContent=c?'Zapadła noc, nadchodzą potwory':ciemno()?'Potwory wyłączone':'Nastał dzień, potwory uciekły';if(c)api.Dzwiek.gra([52,51,48],.18)}zadania()}
  if(serca<SERC&&(zegarSerca+=dt)>9){zegarSerca=0;serca++;zadania()}
  for(const w of wrogowie){w.mroz=Math.max(0,w.mroz-dt);w.taniec=Math.max(0,w.taniec-dt);w.walka=Math.max(0,w.walka-dt)}
  if(!otwarte&&!wDomuJest(ja)&&performance.now()>(ja.odporny||0)){
    const w=wrogowie.find(w=>ruszaSie(w)&&odl(w.x,w.y,ja.x,ja.y)<.75);
    if(w){ja.odporny=performance.now()+1800;if(performance.now()<(ja.tarcza||0)){okruchy(ja.x,ja.y,'#8fd3ff');napis(ja.x,ja.y-1.5,'¡Clonc!')}
      else{const d=odl(ja.x,ja.y,w.x,w.y)||1;for(let i=0;i<5;i++)krok(ja,(ja.x-w.x)/d*.2,(ja.y-w.y)/d*.2);droga=[];cel=null;ranny()}}
  }
  if(api.gosc()){for(const w of wrogowie){const k=Math.min(1,dt*8);w.idzie=Math.hypot(w.sx-w.x,w.sy-w.y)>.05;w.x+=(w.sx-w.x)*k;w.y+=(w.sy-w.y)*k}return}
  if(!c){if(wrogowie.length){wrogowie.forEach(w=>efekty.push({typ:'dym',x:w.x,y:w.y,t:0,max:.8}));wrogowie=[]}return}
  const cele=[otwarte?null:ja,...obcy()].filter(p=>p&&!wDomuJest(p)),lv=Math.max(poziom(),1+Math.floor(najXp()/30));
  if(lv<2||otwarte&&!obcy().length)return;
  // najwyżej 10 potworów na noc, licząc też te sprzed odświeżenia strony
  if(!P.noc||P.noc.nr!==nrNocy())P.noc={nr:nrNocy(),ile:0};
  if((zegarWroga-=dt)<0&&cele.length&&P.noc.ile<NA_NOC&&wrogowie.length<NARAZ){
    zegarWroga=12;const p=los(cele);
    for(let i=0;i<20;i++){const k=Math.random()*6.28,r=8+Math.random()*3,x=p.x+Math.cos(k)*r,y=p.y+Math.sin(k)*r;
      if(x<1||y<1||x>W-1||y>H-1||!M.osiag[M.I(x|0,y|0)]||naDzialce(x,y)||przySwietle(x,y)||!wejdzie(x,y))continue;
      const rodz=los(Object.keys(POTWORY).filter(r=>POTWORY[r][4]<=lv));wrogowie.push(nowyWrog(nrWroga++,rodz,x,y,POTWORY[rodz][2]));P.noc.ile++;zapisz();efekty.push({typ:'dym',x,y,t:0,max:.8});break}
  }
  for(const w of wrogowie){
    w.idzie=false;if(!ruszaSie(w))continue;
    const p=cele.map(p=>[p,odl(p.x,p.y,w.x,w.y)]).sort((a,b)=>a[1]-b[1])[0];if(!p||p[1]>13||p[1]<.4)continue;
    const v=POTWORY[w.r][3]*dt,dx=(p[0].x-w.x)/p[1],dy=(p[0].y-w.y)/p[1],bok=Math.sin(performance.now()/900+w.id)*.7; // idzie lekkim zygzakiem i omija przeszkody
    for(const [a,b] of [[dx-dy*bok,dy+dx*bok],[dx,dy],[-dy,dx],[dy,-dx]]){const x=w.x+a*v,y=w.y+b*v;if(wejdzie(x,y)&&!naDzialce(x,y,0)&&!przySwietle(x,y)){w.x=x;w.y=y;w.idzie=true;break}}
  }
}
const nowyWrog=(id,r,x,y,hp)=>({typ:'wrog',id,r,x,y,sx:x,sy:y,hp,mroz:0,taniec:0,walka:0});
function ranny(){
  serca--;zegarSerca=0;ja.zdziwiony=performance.now()+1200;napis(ja.x,ja.y-1.5,'¡Ay! −1 ❤️');glosno('pudlo');
  if(serca<1){ // nic się nie traci: budzisz się w domu albo na rynku
    const noc=P.nocleg&&P.nocleg.do>Date.now()&&inni[P.nocleg.nr],d=DZIALKI[noc?P.nocleg.nr:api.ja()],dom=etap(cegly(d))>=GOTOWY;serca=SERC;ja.x=dom?d.x0+3.5:START[0];ja.y=dom?d.y0+2.7:START[1];ja.odporny=performance.now()+4000;droga=[];cel=null;napis(ja.x,ja.y-1.8,dom?(noc?'Budzisz się w wynajętym domu':'Budzisz się we własnym łóżku'):'Budzisz się na rynku');
  }
  zadania();
}
/* cios liczy gospodarz; za pokonanego potwora doświadczenie dostają wszyscy w pobliżu */
function cios(w,ile,nr=api.ja()){
  if(api.gosc())return wyslij({k:'cios',id:w.id,ile});
  w.hp-=ile;w.trafiony=performance.now()+350;
  if(w.hp<=0){wrogowie=wrogowie.filter(x=>x!==w);const d={k:'padl',x:w.x,y:w.y,r:w.r,nr};wyslij(d);padl(d)}
}
function padl(w){efekty.push({typ:'dym',x:w.x,y:w.y,t:0,max:.9});okruchy(w.x,w.y,'#ffd76a');if(w.nr===api.ja())api.Dzwiek.para(2);if(odl(w.x,w.y,ja.x,ja.y)<14){P.pokonane=(P.pokonane||0)+1;napis(w.x,w.y-1.2,'+5 pkt');nagroda(5)}}
/* walka: hiszpańskie słowo i cztery tłumaczenia; dobra odpowiedź zadaje cios */
function walka(w){
  const zyje=()=>wrogowie.find(x=>x.id===w.id);if(!zyje())return zamknijOkno();
  w=zyje();w.walka=9;wyslij({k:'walka',id:w.id});
  const [es,pl]=POTWORY[w.r],pula=P.slowa.length>3?P.slowa:G().poziomy.flatMap(p=>window.SLOWKA[p].map(q=>q[0])),h=los(pula),dobre=wpisz(h)[2];
  const inne=[...new Set(G().poziomy.flatMap(p=>window.SLOWKA[p].map(q=>q[1])))].filter(x=>x!==dobre),odp=tasuj([dobre,...tasuj(inne).slice(0,3)]);
  const gl=el('div','swGlowa'),c=el('canvas','swPotwor'),t=el('div'),s=el('p','swEs',h),pas=el('div','swPasek czasomierz'),o=el('div','swOdp'),k=karta(gl,pas,o);s.lang='es';
  c.width=c.height=184;c.setAttribute('aria-hidden','true');rysPotwora(c.getContext('2d'),w.r,92,176,150);
  t.append(el('b','',`${es} (${pl}) ${'❤️'.repeat(Math.max(1,w.hp))}`),el('p','swPl','Trafisz go dobrym tłumaczeniem:'),s);gl.append(c,t);pas.append(el('i'));
  let koniec=false;const wynik=(b)=>{
    if(koniec||!k.isConnected)return;koniec=true;clearTimeout(zegar);const ok=!!b&&b.textContent===dobre;api.zapamietaj(h,ok);
    for(const x of o.children){x.disabled=true;if(x.textContent===dobre)x.classList.add('dobra')}pas.firstChild.style.animationPlayState='paused';
    if(ok){glosno('para',1);const z=zyje();if(z)cios(z,2)}else{if(b)b.classList.add('zla');ranny()}
    setTimeout(()=>{if(!k.isConnected)return;const z=zyje();if(z&&(!ok||z.hp>0)&&serca>0&&odl(z.x,z.y,ja.x,ja.y)<6)walka(z);else{ja.odporny=performance.now()+1500;zamknijOkno()}},ok?650:1700);
  };
  odp.forEach(x=>o.append(guzik(x,'odp',e=>wynik(e.currentTarget))));const zegar=setTimeout(()=>wynik(null),8000);
  k.append(guzik('Uciekam','tekstowy ciemny',()=>{koniec=true;clearTimeout(zegar);ja.odporny=performance.now()+3000;zamknijOkno()}));okno(k);
}
/* rysunek potwora: podstawa w punkcie x, y */
function rysPotwora(g,r,x,y,h){
  const s=POTWORY[r][5];if(s){const [a,b,w,H0]=ATLAS[s];return g.drawImage(atlas,a,b,w,H0,x-w*h/H0/2,y-h,w*h/H0,h)}
  g.save();g.translate(x,y);g.scale(h,h); // cień: miękka zjawa z żelkowym połyskiem
  g.fillStyle=pion(g,-1,0,'#8d78d8','#4a3a8c');g.beginPath();g.moveTo(-.4,-.05);g.bezierCurveTo(-.48,-.7,-.3,-1,0,-1);g.bezierCurveTo(.3,-1,.48,-.7,.4,-.05);for(let i=0;i<4;i++)g.quadraticCurveTo(.3-i*.2,i%2?-.16:.06,.2-i*.2,-.05);g.fill();
  g.fillStyle='#ffffff40';g.beginPath();g.ellipse(-.17,-.8,.1,.06,-.6,0,7);g.fill();
  for(const a of [-.15,.15]){g.fillStyle='#fffbe0';g.beginPath();g.ellipse(a,-.6,.1,.12,0,0,7);g.fill();g.fillStyle='#2b1f55';g.beginPath();g.arc(a+.02,-.58,.05,0,7);g.fill();g.strokeStyle='#2b1f55';g.lineWidth=.045;g.lineCap='round';g.beginPath();g.moveTo(a*1.7,-.79);g.lineTo(a*.45,-.71);g.stroke()}
  g.beginPath();g.moveTo(-.12,-.33);g.quadraticCurveTo(0,-.43,.12,-.33);g.stroke();g.restore();
}
function postawWroga(w,x,y,t){
  const h=T*1.25,lata=POTWORY[w.r][5]!=='zator',g=lata?T*(.28+.08*Math.sin(t/300+w.id)):w.idzie?Math.abs(Math.sin(t/130))*T*.12:0,tan=w.taniec>0;
  ctx.save();ctx.translate(x,y-g-(tan?Math.abs(Math.sin(t/160))*T*.35:0));if(tan)ctx.rotate(Math.sin(t/160)*.3);if(t<(w.trafiony||0))ctx.translate(Math.sin(t/20)*4,0);
  rysPotwora(ctx,w.r,0,0,h);ctx.restore();
  if(w.mroz>0){ctx.globalAlpha=.75;rys('🧊',x,y+T*.1,T*1.5);ctx.globalAlpha=1}
  const m=POTWORY[w.r][2];rr(ctx,x-T*.42,y-h-g-T*.26,T*.84,T*.14,T*.07,'#14233fcc');rr(ctx,x-T*.38,y-h-g-T*.23,T*.76*Math.max(.05,w.hp/m),T*.08,T*.04,'#ff6b5c');
}
/* moce, które widać wokół postaci */
function aury(p,t){
  const x=p.x*T,y=p.y*T;
  if(t<(p.tarcza||0)){ctx.strokeStyle='#bfe9ff';ctx.fillStyle='#8fd3ff40';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y-T*.6,T*(.92+.03*Math.sin(t/150)),0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#ffffffa0';ctx.beginPath();ctx.ellipse(x-T*.4,y-T*1.05,T*.16,T*.09,-.7,0,7);ctx.fill()}
  if(t<(p.sprint||0)&&p.idzie&&Math.random()<.5)efekty.push({typ:'iskra',x:p.x-(p.kx||0)*.4,y:p.y,vx:0,vy:-.5,t:0,max:.35,kolor:'#ffffff'});
}
function kompas(t){
  if(t>(ja.kompas||0))return;const o=szukany();if(!o)return;
  const k=Math.atan2(o.y-ja.y,o.x-ja.x),d=odl(o.x,o.y,ja.x,ja.y);
  if(d<2)return;for(let i=0;i<3;i++){const r=(1.3+i*.5)*T+Math.sin(t/180-i)*4;ctx.save();ctx.translate(ja.x*T+Math.cos(k)*r,(ja.y-.5)*T+Math.sin(k)*r);ctx.rotate(k);ctx.fillStyle='#fffaf0';ctx.beginPath();ctx.moveTo(T*.3,0);ctx.lineTo(-T*.16,-T*.24);ctx.lineTo(-T*.06,0);ctx.lineTo(-T*.16,T*.24);ctx.fill();ctx.fillStyle='#e5483d';ctx.beginPath();ctx.moveTo(T*.22,0);ctx.lineTo(-T*.1,-T*.16);ctx.lineTo(-T*.02,0);ctx.lineTo(-T*.1,T*.16);ctx.fill();ctx.restore()}
  tabliczka(ja.x,ja.y+.45,`${Math.round(d)} kroków`,true,true);
}
const szukany=()=>M.obiekty.filter(o=>!umie(o.es)&&!o.tajny).sort((a,b)=>odl(a.x,a.y,ja.x,ja.y)-odl(b.x,b.y,ja.x,ja.y))[0];

/* ---------- dźwięki ----------
   Każdy słyszy tylko to, co robi swoją postacią. */
const glosno=(co,...a)=>api.Dzwiek[co](...a);
function kroki(t){
  if(!ja.idzie||t<(ja.krokOd||0))return;ja.krokOd=t+(t<(ja.sprint||0)?190:290);api.Dzwiek.ciszej(.55,()=>api.Dzwiek.krok());
}

/* ---------- pętla ---------- */
function petla(t){
  const g=G();if(!g||g.tryb!=='swiat'||!M||$('gra').hidden){klatka=0;return}
  if(t-czas<3000)pilnujTempa(Math.min(400,t-czas));
  const dt=Math.min(.05,(t-czas)/1000||0);czas=t;
  if(!otwarte)ruszJa(dt);else ja.idzie=false;
  for(const on of obcy())if(on.cx!==undefined){const a=on.cx-on.x,b=on.cy-on.y,d=Math.hypot(a,b);on.idzie=d>.06;if(d>4){on.x=on.cx;on.y=on.cy}else{const k=Math.min(1,dt*11);on.x+=a*k;on.y+=b*k}}
  kroki(t);
  ruszNpc(dt);ruszWrogow(dt);ruszKule(dt);
  wstrzas=Math.max(0,wstrzas-dt);
  if(t-zegarSieci>100){zegarSieci=t;siec()}
  if(t-zegarZapisu>3000){zegarZapisu=t;P.poz=[ja.x,ja.y,g.ziarno];zapisz();ogloszJa();if(!api.gosc())odrosnij()}
  szukajBliskiego();maluj(t);odswiezMoce(t);
  klatka=requestAnimationFrame(petla);
}
function siec(){
  wyslij({k:'poz',x:ja.x,y:ja.y,kx:ja.kx,ky:ja.ky});
  if(!api.gosc()&&obcy().length)wyslij({k:'npc',a:npc.map(n=>[+n.x.toFixed(2),+n.y.toFixed(2),n.mroz>0?1:0]),w:wrogowie.map(w=>[w.id,w.r,+w.x.toFixed(2),+w.y.toFixed(2),w.hp])});
}
function krok(o,dx,dy){ // osobno w poziomie i w pionie: postać ślizga się wzdłuż przeszkód
  if(dx&&wejdzie(o.x+dx,o.y))o.x+=dx;else if(dx)dx=0;
  if(dy&&wejdzie(o.x,o.y+dy))o.y+=dy;else if(dy)dy=0;
  return dx||dy;
}
function ruszJa(dt){
  const dz=DZIALKI.find(d=>ja.x>=d.x0-.3&&ja.x<d.x0+7.3&&ja.y>=d.y0-.1&&ja.y<d.y0+5.4);
  if(dz&&!wejdzie(ja.x,ja.y)){ja.x=dz.x;ja.y=dz.y+.8;droga=[];cel=null} // budowa urosła pod nogami
  let dx=0,dy=0;for(const k of kl){dx+=k==='l'?-1:k==='r'?1:0;dy+=k==='u'?-1:k==='d'?1:0}
  if(dx||dy){droga=[];cel=null}
  else{
    if(cel&&cel.typ==='wrog'&&!wrogowie.includes(cel.o)){cel=null;droga=[]}
    if(cel){const [a,b]=ruchomy(cel)?[cel.o.x,cel.o.y]:[cel.o.x,cel.o.y];if(odl(ja.x,ja.y,a,b)<BLISKO*(cel.typ==='miejsce'||cel.typ==='kopalnia'?1.15:cel.typ==='grzadka'?.65:.85)){const c=cel;cel=null;droga=[];dzialaj(c);return}
      if(ruchomy(cel)&&!droga.length)droga=trasa(a,b)}
    if(droga.length){dx=droga[0][0]-ja.x;dy=droga[0][1]-ja.y;if(Math.hypot(dx,dy)<.12){droga.shift();if(!droga.length)cel=cel&&ruchomy(cel)?cel:null;return}}
  }
  const d=Math.hypot(dx,dy);ja.idzie=d>0;
  if(d){
    ja.kx=dx/d;ja.ky=dy/d;const v=Math.min(SZYBKOSC*(performance.now()<(ja.sprint||0)?1.75:1)*dt,droga.length?d:9);
    if(!krok(ja,ja.kx*v,ja.ky*v)&&droga.length){ja.zacial=(ja.zacial||0)+dt;if(ja.zacial>.35){droga=[];cel=null;ja.zacial=0}}else ja.zacial=0;
  }
}
/* najkrótsza droga po polach */
const ruchomy=c=>c.typ==='npc'||c.typ==='wrog'||c.typ==='zwierz';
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
    n.idzie=false;if(n.mroz>0||performance.now()<(n.taniec||0))continue;
    const g=[ja,...obcy()].map(p=>[p,odl(p.x,p.y,n.x,n.y)]).sort((a,b)=>a[1]-b[1])[0];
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
  const nast=MOCE.filter(m=>m.lv>poziom()).sort((a,b)=>a.lv-b.lv)[0];
  $('swMoce').replaceChildren(...MOCE.map((m,i)=>[m,i]).filter(([m])=>m.lv<=poziom()||m===nast).map(([m,i])=>{
    const b=el('button','moc'),ma=poziom()>=m.lv;b.type='button';b.disabled=!ma;b.dataset.id=m.id;
    b.append(el('span','',ma?m.e:'🔒'),el('small','',ma?m.n:'poz. '+m.lv),el('i'),el('kbd','',klawisz(i)));b.setAttribute('aria-label',ma?`${m.n}, klawisz ${klawisz(i)}`:`${m.n}, od poziomu ${m.lv}`);
    b.onclick=()=>uzyj(m.id);return b;
  }));
  $('swAkcja').style.bottom=$('swMoce').offsetHeight+18+'px';
}
function odswiezMoce(t){for(const b of $('swMoce').children){const m=MOCE.find(x=>x.id===b.dataset.id),z=Math.max(0,((gotowaMoc[m.id]||0)-t)/1000/m.cd);b.querySelector('i').style.height=z*100+'%'}}
function uzyj(id){
  const m=MOCE.find(x=>x.id===id),t=performance.now();
  if(otwarte||!m||poziom()<m.lv||(gotowaMoc[id]||0)>t)return;
  if(id==='teleport'){
    let d=Math.min(7,4+Math.floor(poziom()/4)),p=null;const max=d;
    for(;d>=1.5&&!p;d-=.5){const x=ja.x+ja.kx*d,y=ja.y+ja.ky*d;if(wejdzie(x,y))p=[x,y]}
    if(!p)return napis(ja.x,ja.y-1.4,'Tu się nie da');
    blysk(ja.x,ja.y,'#b9a4ff');ja.x=p[0];ja.y=p[1];droga=[];cel=null;blysk(ja.x,ja.y,'#b9a4ff');wyslij({k:'moc',m:id,x:ja.x,y:ja.y});glosno('gra',[76,81,88],.05);
  }else{
    const d={k:'moc',m:id,x:ja.x,y:ja.y,kx:ja.kx,ky:ja.ky};
    if(id==='blysk'&&!wrogowie.some(w=>odl(w.x,w.y,ja.x,ja.y)<7))return napis(ja.x,ja.y-1.4,'Nie ma tu potworów');
    if(id==='kompas'&&!szukany())return napis(ja.x,ja.y-1.4,'Znasz już wszystkie słowa w okolicy');
    if(id==='mroz'&&![...npc,...wrogowie].some(n=>odl(n.x,n.y,ja.x,ja.y)<5))return napis(ja.x,ja.y-1.4,'Nikogo tu nie ma');
    wykonaj(d,api.ja());wyslij(d);
  }
  gotowaMoc[id]=t+m.cd*1000;
}
function wykonaj(d,nr){if(nr===api.ja())efektMocy(d,nr);else api.Dzwiek.cicho(()=>efektMocy(d,nr))}
function efektMocy(d,nr){
  const moja=nr===api.ja();
  if(d.m==='teleport'){blysk(d.x,d.y,'#b9a4ff');return}
  if(d.m==='ogien'){kule.push({x:d.x,y:d.y-.5,kx:d.kx,ky:d.ky,zycie:.95,moja,nr});api.Dzwiek.gra([52,64],.03);return}
  if(d.m==='mroz'){
    const n=[...npc,...wrogowie].map(n=>[n,odl(n.x,n.y,d.x,d.y)-(n.typ==='wrog'?1.5:0)]).sort((a,b)=>a[1]-b[1])[0];
    if(n[1]<5){n[0].mroz=5;napis(n[0].x,n[0].y-1.5,los(TX.mroz));blysk(n[0].x,n[0].y,'#bdf1ff')}api.Dzwiek.gra([88,83,80],.06);return;
  }
  const kto=moja?ja:inni[nr],teraz=performance.now();
  if(d.m==='sprint'){if(kto)kto.sprint=teraz+6000;api.Dzwiek.gra([72,76,79,84],.04);return}
  if(d.m==='tarcza'){if(kto)kto.tarcza=teraz+8000;api.Dzwiek.gra([60,67,72],.07);return}
  if(d.m==='kompas'){if(moja){ja.kompas=teraz+20000;api.Dzwiek.gra([79,83,86],.08)}return}
  if(d.m==='blysk'){for(const w of wrogowie.filter(w=>odl(w.x,w.y,d.x,d.y)<8).sort((a,b)=>odl(a.x,a.y,d.x,d.y)-odl(b.x,b.y,d.x,d.y)).slice(0,3)){efekty.push({typ:'piorun',x:w.x,y:w.y,t:0,max:.45,s:losuj(99)});if(!api.gosc())cios(w,2,nr)}api.Dzwiek.gra([84,60,48],.04);return}
  if(d.m==='flamenco'){
    const w7=q=>odl(q.x,q.y,d.x,d.y)<8;npc.filter(w7).forEach(n=>n.taniec=teraz+5000);M.zwierzaki.filter(w7).forEach(z=>z.radosc=teraz+5000);wrogowie.filter(w7).forEach(w=>w.taniec=5);if(kto)kto.taniec=teraz+5000;
    napis(d.x,d.y-1.8,'¡Olé! ¡A bailar!');api.Dzwiek.gra([64,65,68,69,71,69,68,65,64],.12);return;
  }
  const r=d.m==='wielki'?6.5:2.7;
  if(!api.gosc())wrogowie.filter(w=>odl(w.x,w.y,d.x,d.y)<r+.5).forEach(w=>cios(w,d.m==='wielki'?3:1,nr));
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
    const w=wrogowie.find(w=>odl(k.x,k.y,w.x,w.y-.5)<.85);if(w){if(!api.gosc())cios(w,1,k.nr);return bum()}
    const n=npc.find(n=>odl(k.x,k.y,n.x,n.y-.5)<.7);
    if(n){n.skok=.5;n.mroz=0;napis(n.x,n.y-1.5,los(TX.auc));return bum()}
    const g=[ja,...obcy()].find(p=>(p===ja?api.ja():p.nr)!==k.nr&&odl(k.x,k.y,p.x,p.y-.5)<.7);if(g){napis(g.x,g.y-1.5,'¡Quema!');g.zdziwiony=performance.now()+1200;if(g===ja)krok(ja,k.kx*.6,k.ky*.6);return bum()}
    return k.zycie>0;
  });
}
function okruchy(x,y,kolor){for(let i=0;i<12;i++)efekty.push({typ:'iskra',x,y:y-.4,vx:(Math.random()-.5)*6,vy:-Math.random()*4,t:0,max:.6,kolor})}
function blysk(x,y,kolor){efekty.push({typ:'fala',x,y,r:1.4,t:0,max:.4,kolor});okruchy(x,y,kolor)}
function napis(x,y,t){napisy.push({x,y,t,czas:0})}

/* ---------- malowanie ---------- */
const lagodnie=matchMedia('(prefers-reduced-motion:reduce)');
function maluj(t){
  // przed dużym budynkiem kamera unosi się, żeby było go widać w całości
  const przed=M.miejsca.some(m=>Math.abs(ja.x-m.x)<5&&ja.y>m.y-1&&ja.y<m.y+4)||DZIALKI.some(d=>Math.abs(ja.x-d.x0-3.5)<5&&ja.y>d.y0+5&&ja.y<d.y0+9);
  M.wGore+=((przed?Math.max(0,Math.min(2.6,7.4-VH/T/2)):0)-M.wGore)*.08;
  const trz=wstrzas>0&&!lagodnie.matches?Math.min(1,wstrzas)*9:0;
  let kx=ja.x*T-VW/2,ky=(ja.y-.4-M.wGore)*T-VH/2;kx=W*T<VW?(W*T-VW)/2:Math.max(0,Math.min(W*T-VW,kx));ky=Math.max(0,Math.min(H*T-VH,ky));M.kam=[kx,ky];
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#3f9fd0';ctx.fillRect(0,0,VW,VH);
  ctx.translate(Math.round((-kx+(Math.random()-.5)*trz)*dpr)/dpr,Math.round((-ky+(Math.random()-.5)*trz)*dpr)/dpr);
  const kw=KW*T;for(let cy=Math.max(0,Math.floor(ky/kw));cy*kw<ky+VH&&cy*KW<H;cy++)for(let cx=Math.max(0,Math.floor(kx/kw));cx*kw<kx+VW&&cx*KW<W;cx++)ctx.drawImage(kawalek(cx,cy),cx*kw,cy*kw,kw,kw);
  const wid=q=>q.x*T>kx-T*4&&q.x*T<kx+VW+T*4&&q.y*T>ky-T&&q.y*T<ky+VH+T*7;
  M.zwierzaki.forEach(ruszZwierza);
  const co=[...M.rzeczy.filter(q=>wid(q)&&(q.typ==='latarnia'||!q.twardy||!zniszczony(q))),...M.obiekty.filter(o=>o.tajny&&wid(o)),...M.punkty.filter(wid),...npc.filter(wid),...M.zwierzaki.filter(wid),...wrogowie.filter(wid),...DZIALKI.flatMap(d=>(wid({x:d.x0+3.5,y:d.y0+5})||wid({x:d.gx+2,y:d.y0+5}))?czesciDzialki(d):[])];
  co.push(...obcy(),ja);
  co.sort((a,b)=>(a.plaski?-99:0)+a.y-(b.plaski?-99:0)-b.y);
  const S=swiatlo();odbitki=S?[]:null;
  for(const q of co){grunt=q.y*T;postaw(q,t)}
  const stoja=odbitki;odbitki=null;
  for(const k of kule){const o=obrazek('🔥',T*.8);ctx.drawImage(o,k.x*T-T*.5,k.y*T-T*.6,T*1.04,T*1.04)}
  efekty=efekty.filter(e=>{
    e.t+=1/60;const p=e.t/e.max;if(p>=1)return false;
    if(e.typ==='fala'){ctx.strokeStyle=e.kolor||'#7a5534';ctx.globalAlpha=1-p;ctx.lineWidth=8*(1-p)+2;for(const s of [1,.6]){ctx.beginPath();ctx.ellipse(e.x*T,e.y*T,e.r*T*p*s,e.r*T*p*s*.75,0,0,7);ctx.stroke()}ctx.globalAlpha=1}
    else if(e.typ==='piorun'){ctx.globalAlpha=1-p;for(const [k,w] of [['#8fc8ff',9],['#ffffff',4]]){const r=rng(e.s);ctx.strokeStyle=k;ctx.lineWidth=w;ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(e.x*T+20,e.y*T-T*6);for(let i=1;i<7;i++)ctx.lineTo(e.x*T+(i<6?(r()-.5)*T:0),e.y*T-T*(6-i));ctx.stroke()}ctx.globalAlpha=1}
    else if(e.typ==='dym'){ctx.globalAlpha=1-p;sq('dym',e.x*T,e.y*T+T*.2-p*T*.5,T*(1.2+(p*6|0)*.16));ctx.globalAlpha=1}
    else{e.x+=e.vx/60;e.y+=e.vy/60;e.vy+=.12;ctx.fillStyle=e.kolor;ctx.globalAlpha=1-p;ctx.fillRect(e.x*T-3,e.y*T-3,7,7);ctx.globalAlpha=1}
    return true;
  });
  if(!(S&&oswietl(S,stoja,kx,ky)))noc(kx,ky);
  aury(ja,t);obcy().forEach(p=>aury(p,t));kompas(t);
  ctx.textAlign='center';
  if(bliski&&bliski.typ==='obiekt')tabliczka(bliski.o.x,bliski.o.y-1.95,umie(bliski.o.es)?bliski.o.es:'¿?',umie(bliski.o.es));
  if(bliski&&bliski.typ==='punkt'){const [a,b]=SC.postep(bliski.o.sc);tabliczka(bliski.o.x,bliski.o.y+.45,`${SCENY[bliski.o.sc].pl}: ${a} z ${b}`,true)}
  for(const d of DZIALKI)if(wid(d))tabliczka(d.x,d.y+.3,napisDzialki(d),true,true);
  const mb=mebelObok();if(mb)tabliczka(mb.x,mb.y-1.5,`${mb.es} = ${mb.pl}`,true);
  for(const n of npc)if(wid(n))tabliczka(n.x,n.y+.32,n.imie,true,true);
  for(const p of obcy())tabliczka(p.x,p.y+.32,api.nick(p.nr)+(p.kop&&performance.now()-p.kop.t<2500?` ⛏️ piętro ${p.kop.p}`:''),true,true);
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
  if(q.typ==='drzewo'){const s=q.e==='🌴'?['trzciny',1.5]:q.k===4?[m%3?'snieg1':'snieg2',2.5]:q.e==='🌲'?[m%2?'iglak1':'iglak2',2.7]:[['drzewo1','drzewo1','drzewo2','drzewo4','drzewo1','drzewo3'][m%6],2.6];return[s[0],s[1]*(.88+(m%7)*.045)]}
  if(q.typ==='dom')return q.e==='🛖'||q.e==='🏚️'?['grota',2.6]:['domek',2.7];
  if(q.typ==='latarnia')return['grzybki',1.35];
  if(q.typ==='krzak')return['trzciny',1.6];
  if(q.typ==='glaz')return q.brama?['zator',1.55]:['kamien',.95];
  if(q.e==='🥬')return['paproc',.8];if(q.e==='🌽')return['kwiat'+[0,5,8][(q.y|0)%3],.85];
  if(q.e==='🌾')return['trzciny',.95+(m%4)*.12];
  if(q.e==='⛲')return['zrodlo',1.7];
  return['kwiat'+m%9,.62+(m%4)*.07];
}
function postaw(q,t){
  if(q.rys)return q.rys();
  const x=q.x*T,y=q.y*T,ob=q.typ==='obiekt',ludz=!q.typ;
  if(!atlasJest&&!ob)return;
  if(q.typ==='miejsce')return budynek(q,x,y,t);
  if(q.typ==='punkt')return punkt(q,x,y,t);
  if(q.typ==='kamienica')return kamienica(q,x,y,t);
  if(q.typ==='kopalnia')return wejscieKopalni(q,x,y);
  if(q.typ==='wrog')return postawWroga(q,x,y,t);
  if(q.typ==='zwierz')return postawZwierza(q,x,y,t);
  const w=ob||ludz?null:wyglad(q),cienR=w?ATLAS[w[0]][2]/ATLAS[w[0]][3]*w[1]*.4:.36;
  if(!q.plaski&&q.e!=='⛲'&&!odbitki){ctx.fillStyle='#3d4a1a38';ctx.beginPath();ctx.ellipse(x,y-T*.03,T*cienR,T*Math.min(.24,cienR*.34),0,0,7);ctx.fill()}
  if(ludz)return postawPostac(q,x,y,t);
  if(!ob){
    if(q.typ==='latarnia'){
      const pali=zniszczony(q);
      if(pali){const p=.8+.2*Math.sin(t/260),g=ctx.createRadialGradient(x,y-T*.6,4,x,y-T*.6,T*1.5*p);g.addColorStop(0,'#aef1ffcc');g.addColorStop(1,'#8f8bff00');ctx.fillStyle=g;ctx.fillRect(x-T*1.6,y-T*2.2,T*3.2,T*3.2)}
      else ctx.globalAlpha=.6;
    }
    sq(w[0],x,y+T*.05,w[1]*T,los2(q,2)===1);ctx.globalAlpha=1;
    if(q.e==='⛲')sq('fontanna',x-T*.1,y-T*.55,T*(1.5+.06*Math.sin(t/130)));
    return;
  }
  if(q.ranga===3&&!umie(q.es)){const p=.5+.5*Math.sin(t/300);const g=ctx.createRadialGradient(x,y-T*.4,4,x,y-T*.4,T*(1+p*.25));g.addColorStop(0,'#fff3b0dd');g.addColorStop(1,'#f6b83000');ctx.fillStyle=g;ctx.fillRect(x-T*1.4,y-T*1.8,T*2.8,T*2.8)}
  wstaw(zrob('kufer',1.5,1.3,g=>{g.translate(.75,1.2);rr(g,-.6,-.62,1.2,.62,.08,'#8d5f3e');rr(g,-.6,-1,1.2,.5,[.3,.3,.04,.04],'#a8713f');for(const a of [-.48,.32])rr(g,a,-1,.16,1,.03,'#f4c44e');rr(g,-.6,-.6,1.2,.09,0,'#6a4327');rr(g,-.12,-.68,.24,.28,.05,'#f4c44e');g.fillStyle='#6a4327';g.beginPath();g.arc(0,-.56,.05,0,7);g.fill()}),x-T*.75,y-T*1.2,true);
  if(umie(q.es))rys('✅',x+T*.45,y-T*.02,T*.36);else iksik(x,y-T*1.4+Math.sin(t/260+q.x)*3,q.ranga);
}
/* miejsce do obejrzenia; iksik znaczy, że czekają tam nieznane słowa */
const ZNAKI={polana:['⛺',1.9],farma:['🚜',1.7],teatr:['🎪',2.6],ulica:['🚏',1.5],gory:['🔭',1.3],plaza:['🏖️',1.7],jezioro:['🔭',1.3]};
function punkt(q,x,y,t){
  let h=ZNAKI[q.sc]?ZNAKI[q.sc][1]:2.7;
  if(q.sc==='drzewo')sq('drzewo3',x,y+T*.06,T*(h=4.2));
  else if(q.sc==='stragan')wstaw(zrob('stragan',3.2,h=2.7,g=>{g.translate(1.6,2.6);g.fillStyle='#3d2c1a30';g.beginPath();g.ellipse(0,0,1.45,.17,0,0,7);g.fill();for(const a of [-1.25,1.13])rr(g,a,-2,.12,2,.04,'#a8713f');rr(g,-1.35,-.95,2.7,.16,.06,'#dca876');rr(g,-1.28,-.82,2.56,.8,.06,'#b97f4c');for(let i=0;i<8;i++)rr(g,-1.27+i*.32,-.8,.29,.76,.03,i%2?'#c98f5c':'#bd8450');
    ['#e5483d','#f6a94f','#8cc05c','#f6c64e','#e5483d','#a06bea','#f6a94f','#8cc05c'].forEach((k,i)=>{for(const [a,b] of [[-.09,0],[.09,0],[0,-.12]]){g.fillStyle=k;g.beginPath();g.arc(-1.1+i*.315+a,-1.02+b,.1,0,7);g.fill()}});
    for(let i=0;i<8;i++){const a=-1.45+i*.3625;rr(g,a,-2.5,.3625,.72,[.04,.04,.18,.18],i%2?'#fff6e0':'#e8604f')}rr(g,-1.48,-2.56,2.96,.12,.05,'#c4412d')}),x-T*1.6,y-T*2.6,true);
  else if(ZNAKI[q.sc])naklejka(ZNAKI[q.sc][0],x,y,T*h);
  if(SC.nowe(q.sc))iksik(x,y-T*(h+.35)+Math.sin(t/260+q.x)*3,1);
}
function postawPostac(q,x,y,t){
  const gracz=!q.id,ruch=q.idzie?Math.abs(Math.sin(t/95)):0;let gora=ruch*T*.11,n=gracz?mojSq(q===ja?api.ja():q.nr):SQ.npc[q.id],h=T*(gracz?1.28:1.2);
  const lewo=q.px!==undefined&&Math.abs(q.x-q.px)>.004?q.x<q.px:q.lewo;q.lewo=lewo;q.px=q.x;
  if(t<(q.taniec||0))gora+=Math.abs(Math.sin(t/160))*T*.3;
  if(q.skok>0)gora+=Math.sin(q.skok/.5*Math.PI)*T*.6;
  if(gracz){ // miny: mruganie, radość po zdobyciu słowa, zdziwienie po trafieniu
    ctx.strokeStyle=q===ja?'#f6b830':'#3fb7a2';ctx.lineWidth=3.5;ctx.beginPath();ctx.ellipse(x,y,T*.44,T*.18,0,0,7);ctx.stroke();
    n+=t<(q.zdziwiony||0)?'-zdziwiony':t<(q.radosc||0)?'-skacze':(t+(q===ja?0:900))%3600<150?'-mrug':'';
    if(t<(q.radosc||0))gora+=Math.abs(Math.sin(t/140))*T*.3;
  }else if(q.idzie&&ATLAS[n+'-krok']&&Math.sin(t/110)>0){h*=ATLAS[n+'-krok'][3]/ATLAS[n][3];n+='-krok'}
  const sciska=1-ruch*.05; // miękkie jak squishy
  ctx.save();ctx.translate(x,y-gora);ctx.rotate(t<(q.taniec||0)?Math.sin(t/160)*.28:q.idzie?Math.sin(t/95)*.07:0);ctx.scale(2-sciska,sciska);sq(n,0,0,h,!!lewo);ctx.restore();
  if(q.mroz>0){ctx.globalAlpha=.75;rys('🧊',x,y+T*.1,T*1.5);ctx.globalAlpha=1}
  if(q.id&&q.id!=='ladron'){const z=P.zad.find(z=>z.npc===q.id),zn=Z.znakD(q)||(z?(z.gotowe||z.typ==='przynies'&&Z.mam(z.co)>=z.n?'✅':'💬'):P.zad.length<3?'❗':'');if(zn)rys(zn,x,y-h-T*.08-gora+Math.sin(t/250)*3,T*.5)}
}
/* ---------- rysowane elementy świata ---------- */
const rr=(g,x,y,w,h,r,f)=>{g.fillStyle=f;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const pion=(g,y0,y1,a,b)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
const poziomo=(g,x0,x1,a,b)=>{const q=g.createLinearGradient(x0,0,x1,0);q.addColorStop(0,a);q.addColorStop(.3,b);q.addColorStop(1,a);return q};
/* obrazek w polach, zapamiętany w rozmiarze ekranu; f maluje w układzie, w którym 1 to jedno pole */
function zrob(kl,w,h,f){let c=gotowe.get(kl);if(!c){c=document.createElement('canvas');c.width=Math.ceil(w*T*dpr);c.height=Math.ceil(h*T*dpr);const g=c.getContext('2d');g.scale(T*dpr,T*dpr);f(g);gotowe.set(kl,c)}return c}
const wstaw=(c,x,y,stoi)=>{if(stoi)odbij(c,x,y,c.width/dpr,c.height/dpr);ctx.drawImage(c,x,y,c.width/dpr,c.height/dpr)};

/* iksik nad rzeczą, której nazwy jeszcze nie znasz: czerwony, rzadkie fioletowy, legendarne złoty */
function iksik(x,y,ranga){
  const c=zrob('x'+ranga,.8,.8,g=>{g.translate(.4,.4);g.lineCap='round';const kr=(kol,w,d=0)=>{g.strokeStyle=kol;g.lineWidth=w;g.beginPath();g.moveTo(-.2,-.2+d);g.lineTo(.2,.2+d);g.moveTo(.2,-.2+d);g.lineTo(-.2,.2+d);g.stroke()};
    kr('#fffaf0',.34);const [a,b]=[,['#e5483d','#a82a22'],['#a06bea','#6a3bb0'],['#f6b830','#bd7f10']][ranga];kr(b,.22,.02);kr(a,.18,-.01);kr('#ffffff66',.05,-.05)});
  wstaw(c,x-T*.4,y-T*.4);
}

/* duże budynki z grami: ściany, cień, dach, cień dachu, znak */
const KOLORY={memory:['#6d9bea','#3c62c4','#f6a94f','#c4702a','📺'],quiz:['#93dcc6','#4a9f88','#f58fb0','#c4567a','🎤'],bieg:['#f8d0a8','#d08d58','#ea6555','#a8352c','🎯'],karty:['#bba2ea','#7a5ab6','#f4cd55','#bd8d24','🃏'],mowa:['#f4a6b8','#b95a78','#6fc3d8','#2f7f98','🗣️']};
function budynek(q,x,y,t){
  const [sc,sc2,da,da2]=KOLORY[q.tryb];
  const c=zrob('b'+q.tryb,7.4,6.6,g=>{
    g.translate(3.7,6.2);
    g.fillStyle='#3d2c1a30';g.beginPath();g.ellipse(0,-.02,3.6,.36,0,0,7);g.fill();
    rr(g,-3.3,-.55,6.6,.5,.2,'#b9a68c');rr(g,-3.3,-.65,6.6,.42,.2,'#efe2c9');rr(g,-3,-.92,6,.4,.18,'#c9b79c');rr(g,-3,-1,6,.36,.18,'#fbf1dd');
    rr(g,-2.75,-3.75,5.5,2.85,.3,poziomo(g,-2.75,2.75,sc2,sc));rr(g,-2.75,-1.3,5.5,.4,[0,0,.2,.2],sc2+'88');
    for(const a of [-1.85,1.85]){rr(g,a-.42,-2.65,.84,1.15,[.42,.42,.1,.1],'#fff6e0');rr(g,a-.32,-2.55,.64,.97,[.32,.32,.06,.06],pion(g,-2.6,-1.5,'#ffe9a0','#f5b94f'));rr(g,a-.03,-2.55,.06,.97,0,'#fff6e0');rr(g,a-.5,-1.55,1,.16,.08,'#fff6e0')}
    for(const a of [-2.75,2.35])rr(g,a,-3.6,.4,2.75,.16,poziomo(g,a,a+.4,'#d8c4a2','#fffaf0'));
    rr(g,-1.05,-2.75,2.1,1.9,[1.05,1.05,0,0],'#f4c44e');rr(g,-.88,-2.58,1.76,1.72,[.88,.88,0,0],'#3a2440');
    for(const z of [-1,1]){g.fillStyle=da;g.beginPath();g.moveTo(z*.88,-.88);g.lineTo(z*.88,-2);g.quadraticCurveTo(z*.7,-2.55,0,-2.56);g.quadraticCurveTo(z*.3,-1.6,z*.62,-1.4);g.lineTo(z*.55,-.88);g.fill();g.strokeStyle=da2;g.lineWidth=.05;g.beginPath();g.moveTo(z*.72,-.95);g.quadraticCurveTo(z*.7,-1.8,z*.25,-2.4);g.stroke()}
    g.fillStyle=da;g.beginPath();g.moveTo(-.55,-.12);g.lineTo(.55,-.12);g.lineTo(.42,-.98);g.lineTo(-.42,-.98);g.fill();
    // dach: miękka kopuła z falbanką
    g.fillStyle=pion(g,-5.9,-3.5,da,da2);g.beginPath();g.moveTo(-3.25,-3.6);g.bezierCurveTo(-3,-4.9,-1.4,-5.1,0,-5.75);g.bezierCurveTo(1.4,-5.1,3,-4.9,3.25,-3.6);g.fill();
    g.fillStyle='#ffffff38';for(const z of [-1.9,-.35,1.2]){g.beginPath();g.moveTo(0,-5.7);g.quadraticCurveTo(z*.9,-4.9,z,-3.6);g.lineTo(z+.7,-3.6);g.quadraticCurveTo(z*.9+.55,-4.9,0,-5.7);g.fill()}
    for(let i=0;i<9;i++){const a=-3.25+i*.722;rr(g,a,-3.85,.722,.6,[.05,.05,.36,.36],i%2?'#fff6e0':da);rr(g,a,-3.85,.722,.1,0,'#0000001c')}
    for(const z of [-1,1]){g.strokeStyle='#fff6e0';g.lineWidth=.09;g.lineCap='round';g.beginPath();g.moveTo(z*2.6,-4.3);g.lineTo(z*2.6,-5.9);g.stroke();g.fillStyle=z<0?da:sc;g.beginPath();g.moveTo(z*2.6,-5.9);g.lineTo(z*2.6+.75,-5.65);g.lineTo(z*2.6,-5.4);g.fill()}
    // szyld
    rr(g,-2.15,-3.62,4.3,.86,.3,'#f4c44e');rr(g,-2.02,-3.5,4.04,.62,.2,'#1d2f5c');
    g.fillStyle='#fff6e0';g.textAlign='center';g.textBaseline='middle';let px=.5;do g.font=`800 ${px}px "Alegreya Sans",sans-serif`;while(g.measureText(q.n).width>3.5&&(px-=.03)>.2);g.fillText(q.n,0,-3.17);
  });
  wstaw(c,x-T*3.7,y-T*6.2,true);
  for(let i=0;i<14;i++){const g=i<7,a=(g?i:13-i)*.66-1.98,mig=(Math.floor(t/350)+i)%3;ctx.fillStyle=mig?'#fff3b8':'#ff9d5c';ctx.beginPath();ctx.arc(x+a*T,y+(g?-3.56:-2.82)*T,T*.055,0,7);ctx.fill()}
  const h=y-T*5.5+Math.sin(t/420)*3,s={memory:'teleturniej',quiz:'mikrofon',bieg:'tarcza'}[q.tryb];
  if(s)sq(s,x,h,T*1.55);else if(q.tryb==='mowa')naklejka('🗣️',x,h,T*1.3);else for(const [a,k,z] of [[-.28,'#e8604f','♥'],[.28,'#3c62c4','♠']]){ctx.save();ctx.translate(x,h);ctx.rotate(a);rr(ctx,-T*.45,-T*1.45,T*.9,T*1.25,T*.12,'#fff');rr(ctx,-T*.37,-T*1.37,T*.74,T*1.09,T*.08,k);ctx.fillStyle='#fff';ctx.font=`${T*.6}px sans-serif`;ctx.textAlign='center';ctx.fillText(z,0,-T*.6);ctx.restore()}
}

/* ---------- miasteczko ---------- */
const TYNK=[['#fbe3c2','#e8c193','#d9764f','#a94f35'],['#fbdbe6','#efb2c8','#7fae6a','#557f45'],['#d9e9fb','#abc8ea','#4f74b8','#35528a'],['#e9e2f8','#c6b8e8','#8a6cc4','#5f4594']];
function kamienica(q,x,y,t){
  if(q.ratusz){
    wstaw(zrob('ratusz',5.6,6.4,g=>{g.translate(2.8,6.2);g.fillStyle='#3d2c1a38';g.beginPath();g.ellipse(0,0,2.7,.24,0,0,7);g.fill();
      rr(g,-2.5,-2.7,5,2.7,.1,pion(g,-2.7,0,'#fff3d8','#ecd2a4'));g.fillStyle='#a94f35';g.beginPath();g.moveTo(-2.75,-2.6);g.lineTo(-2.2,-3.5);g.lineTo(2.2,-3.5);g.lineTo(2.75,-2.6);g.fill();
      rr(g,-.85,-4.9,1.7,4.9,.1,pion(g,-4.9,0,'#fffaf0','#f0dcb4'));g.fillStyle='#d9764f';g.beginPath();g.moveTo(-1.1,-4.8);g.lineTo(0,-6.1);g.lineTo(1.1,-4.8);g.fill();g.fillStyle='#fffaf0';g.beginPath();g.arc(0,-4,.6,0,7);g.fill();g.strokeStyle='#5b3a28';g.lineWidth=.08;g.stroke();g.lineCap='round';g.beginPath();g.moveTo(0,-4);g.lineTo(0,-4.38);g.moveTo(0,-4);g.lineTo(.26,-3.9);g.stroke();
      rr(g,-.55,-1.5,1.1,1.5,[.55,.55,0,0],'#7a4e2c');rr(g,-.45,-1.4,.9,1.4,[.45,.45,0,0],'#a8713f');for(const a of [-1.95,-1.25,1.25,1.95]){rr(g,a-.24,-2.1,.48,.95,[.24,.24,0,0],'#fffaf0');rr(g,a-.17,-2.02,.34,.82,[.17,.17,0,0],'#8fc8e4')}
      for(const a of [-2.2,2.2]){rr(g,a-.03,-4.4,.06,1.4,.02,'#5b3a28');rr(g,a+.03,-4.4,.7,.2,0,'#c60b1e');rr(g,a+.03,-4.2,.7,.2,0,'#ffc400');rr(g,a+.03,-4,.7,.2,0,'#c60b1e')}}),x-T*2.8,y-T*6.2,true);
    return tabliczka(q.x,q.y+.3,'Villaluna',true);
  }
  const k=TYNK[q.kol];wstaw(zrob('kam'+q.kol,3.8,4.6,g=>{g.translate(1.9,4.4);g.fillStyle='#3d2c1a38';g.beginPath();g.ellipse(0,0,1.75,.2,0,0,7);g.fill();rr(g,-1.5,-3,3,3,.1,pion(g,-3,0,k[0],k[1]));
    g.fillStyle=k[3];g.beginPath();g.moveTo(-1.8,-2.85);g.lineTo(0,-4.2);g.lineTo(1.8,-2.85);g.fill();g.fillStyle=k[2];g.beginPath();g.moveTo(-1.65,-2.98);g.lineTo(0,-4.2);g.lineTo(1.65,-2.98);g.fill();
    for(const a of [-.75,.75]){rr(g,a-.36,-2.6,.72,.8,.08,'#fffaf0');rr(g,a-.28,-2.52,.56,.64,.05,'#8fc8e4');rr(g,a-.03,-2.52,.06,.64,0,'#fffaf0');rr(g,a-.42,-1.86,.84,.14,.05,'#b5764a');for(let i=0;i<4;i++){g.fillStyle=['#f58fb0','#fff','#f6c64e','#a06bea'][i];g.beginPath();g.arc(a-.27+i*.18,-1.9,.09,0,7);g.fill()}}
    rr(g,-.36,-1.25,.72,1.25,[.3,.3,0,0],k[3]);g.fillStyle='#f6c64e';g.beginPath();g.arc(.2,-.6,.05,0,7);g.fill();for(const a of [-1,1])rr(g,a-.34,-1.1,.68,.75,.06,'#fffaf0'),rr(g,a-.27,-1.03,.54,.61,.04,'#bfe4f2');
    for(let i=0;i<8;i++)rr(g,-1.6+i*.4,-1.62,.4,.4,[0,0,.16,.16],i%2?'#fff6e0':k[2])}),x-T*1.9,y-T*4.4,true);
  naklejka(q.znak,x,y-T*2.95,T*.72);
}
function wejscieKopalni(q,x,y){
  wstaw(zrob('kopalnia',5.6,4.6,g=>{g.translate(2.8,4.3);const r=rng(4);g.fillStyle='#3d2c1a38';g.beginPath();g.ellipse(0,0,2.6,.26,0,0,7);g.fill();
    for(const [a,b,c,d] of [[-1.5,-1.1,1.25,1.2],[1.5,-1.1,1.25,1.2],[0,-2.2,1.7,1.7],[-.9,-1.9,1.2,1.3],[1,-2,1.2,1.3]]){g.fillStyle='#6d7480';g.beginPath();g.ellipse(a,b,c,d,0,0,7);g.fill()}for(const [a,b,c,d] of [[-1.55,-1.3,1.1,.95],[1.45,-1.3,1.1,.95],[-.1,-2.5,1.5,1.35]]){g.fillStyle='#8f97a5';g.beginPath();g.ellipse(a,b,c,d,0,0,7);g.fill()}
    for(let i=0;i<26;i++){g.fillStyle=i%2?'#a9b1bd66':'#5b626e55';g.beginPath();g.ellipse(-2.2+r()*4.4,-.4-r()*3,.1+r()*.22,.06+r()*.12,0,0,7);g.fill()}
    rr(g,-1,-2,2,2,[.9,.9,0,0],'#17121f');for(const a of [-1.12,.88])rr(g,a,-1.95,.24,1.95,.05,'#8d5f3e');rr(g,-1.35,-2.2,2.7,.32,.08,'#a8713f');rr(g,-1.3,-2.18,2.6,.1,.04,'#c98f5c');
    for(const a of [-.4,.3])rr(g,a,-.55,.08,.6,.02,'#7f8794');for(let i=0;i<3;i++)rr(g,-.55,-.45+i*.2,1.1,.08,.02,'#8d5f3e');for(const a of [-1.7,1.7]){g.fillStyle='#ffd76a';g.beginPath();g.arc(a,-1.35,.16,0,7);g.fill();rr(g,a-.04,-1.2,.08,.3,.02,'#5b3a28')}}),x-T*2.8,y-T*4.3,true);
}
/* ---------- zwierzęta ---------- */
/* Trasa wynika z zegara i ziarna zwierzaka, więc obie osoby widzą to samo bez wysyłania czegokolwiek. */
function ruszZwierza(z){
  const t=Date.now()/1000+z.s%97,nr=Math.floor(t/22),f=t%22;
  if(z.nr!==nr){z.nr=nr;const r=rng(z.s+nr);z.celX=z.dx;z.celY=z.dy;for(let i=0;i<8;i++){const x=z.dx+(r()-.5)*9,y=z.dy+(r()-.5)*6,n=Math.ceil(odl(x,y,z.dx,z.dy)*3);let ok=true;for(let j=1;j<=n&&ok;j++){const a=z.dx+(x-z.dx)*j/n,b=z.dy+(y-z.dy)*j/n;ok=M.wolne(a-.3,b-.2)&&M.wolne(a+.3,b-.2)&&!naDzialce(a,b,1)}if(ok){z.celX=x;z.celY=y;break}}}
  const d=odl(z.celX,z.celY,z.dx,z.dy),czas=d/1.1,tam=Math.min(1,f/(czas||1)),powrot=Math.max(0,Math.min(1,(f-11)/(czas||1))),k=f<11?tam:1-powrot;
  z.x=z.dx+(z.celX-z.dx)*k;z.y=z.dy+(z.celY-z.dy)*k;z.idzie=d>.2&&k>0&&k<1;z.lewo=(z.celX<z.dx)===(f<11);z.je=!z.idzie&&(Math.floor(t/3)+z.s)%3>0;
}
function postawZwierza(z,x,y,t){
  const [,,h]=GAT[z.g],rad=t<(z.radosc||0),kl=z.g+(rad?'':z.idzie?(Math.sin(t/140+z.s)>0?'-krok':''):z.je?'-je':''),skok=rad?Math.abs(Math.sin(t/150))*T*.35:z.idzie?Math.abs(Math.sin(t/140+z.s))*2:0;
  sq(kl,x,y-skok,h*T*ATLAS[kl][3]/ATLAS[z.g][3],z.lewo);
  if(rad)for(let i=0;i<3;i++){const p=((t/900+i/3)%1);ctx.globalAlpha=1-p;rys('❤️',x+(i-1)*T*.45,y-h*T-p*T*.7,T*.34)}ctx.globalAlpha=1;
}

/* ---------- działka i dom ---------- */
const etap=n=>{let e=-1;ETAPY.forEach((q,i)=>{if(n>=q[0])e=i});return e};
const cegly=d=>d.nr===api.ja()?(P&&P.dom?P.dom.cegly:-1):inni[d.nr]?inni[d.nr].dom:-1;
const GOTOWY=9; // od tego etapu można wejść do środka
function wDomu(d,a,b){const n=cegly(d),e=etap(n);return e<1||e>=GOTOWY&&(b===4||b===0||a===0||a===6?a===3&&b===4:!meble(d).some(m=>m[0]!=='la alfombra'&&m[1]===a&&m[2]===b))}
const napisDzialki=d=>{const n=cegly(d),e=etap(n),moja=d.nr===api.ja();return e<0?(moja?'Działka do wynajęcia':inni[d.nr]?'Działka: '+api.nick(d.nr):'Wolna działka'):(moja?'Twój dom':'Dom: '+api.nick(d.nr))+(e<GOTOWY?`, ${ETAPY[e][2]}`:lokator(d)?', mieszka: '+NPC_IMIE[lokator(d)]:'')};
function mebelObok(){let naj=null;for(const d of DZIALKI){const n=cegly(d);if(etap(n)<GOTOWY||ja.x<d.x0||ja.x>d.x0+7||ja.y<d.y0||ja.y>d.y0+4.6)continue;for(const m of meble(d)){const x=d.x0+m[1]+.5,y=d.y0+m[2]+.9,o=odl(ja.x,ja.y,x,y);if(o<1.35&&(!naj||o<naj.o))naj={o,x,y,es:m[0],pl:PO_POLSKU[m[0]]}}}return naj}
const NPC_IMIE=Object.fromEntries(window.SWIAT_NPC.map(n=>[n[0],n[2]]));
const BARWY=[['#f7dcc8','#e3b79c','#d06b5c','#a4483d'],['#d9ecdc','#a9cbb0','#5f9fa6','#3f757c'],['#dfe3fb','#b3bbec','#7a6cc4','#54489a'],['#fff0c2','#ecd08a','#d98a3d','#a8622a'],['#fbd9e6','#eda9c2','#c9557f','#96375a'],['#eef1f5','#c9d2dd','#4f6480','#34465e']];
/* wyposażenie: [nazwa po hiszpańsku, pole w poprzek, pole w głąb]; dopóki ktoś nie urządza domu po swojemu, stoi układ domyślny */
const SKLEP=window.SWIAT_SKLEP,LOKATORZY=window.SWIAT_LOKATORZY,PO_POLSKU=Object.fromEntries(SKLEP.map(m=>[m[0],m[1]])),DOBA=480000;
const dobryMebel=m=>Array.isArray(m)&&Object.hasOwn(PO_POLSKU,m[0])&&m[1]>=1&&m[1]<=5&&m[2]>=1&&m[2]<=3;
const domyslne=n=>MEBLE.filter(m=>n>=m[0]).map(m=>[m[1],m[3],m[4]]);
const meble=d=>{const n=cegly(d);if(etap(n)<GOTOWY)return[];return(d.nr===api.ja()?P.dom.meble:inni[d.nr]&&inni[d.nr].meble)||domyslne(n)};
const barwa=d=>BARWY[d.nr===api.ja()?(P&&P.dom&&P.dom.barwa!=null?P.dom.barwa:d.nr%BARWY.length):inni[d.nr]?inni[d.nr].barwa:0];
const lokator=d=>d.nr===api.ja()?(P&&P.dom&&P.dom.lok?P.dom.lok.id:null):inni[d.nr]?inni[d.nr].lok:null;
function goscDomu(){const g=P&&P.dom&&P.dom.gosc;return g&&g.do>Date.now()?g.nr:-1}
const WYS=e=>e<5?0:e===5?.6:1.9;
/* wszystkie części w polach, punkt 0,0 to lewy górny róg domu na ziemi */
const CZESCI={
grunt(g,e){
  if(e<0){g.setLineDash([.25,.2]);g.strokeStyle='#fffaf0';g.lineWidth=.08;g.strokeRect(-.6,-.6,8.2,6.2);g.setLineDash([]);for(const [a,b] of [[-.6,-.6],[7.6,-.6],[-.6,5.6],[7.6,5.6]]){rr(g,a-.09,b-.5,.18,.6,.05,'#a8713f');rr(g,a-.09,b-.5,.18,.16,.05,'#e5483d')}return}
  if(e>=GOTOWY){rr(g,-.9,-.9,8.8,6.9,.6,'#8fbb4e');rr(g,-.8,-.85,8.6,6.7,.55,'#a9d163');for(const b of [5.25,5.75]){g.fillStyle='#a8a29a';g.beginPath();g.ellipse(3.5,b+.05,.45,.19,0,0,7);g.fill();g.fillStyle='#d4cfc6';g.beginPath();g.ellipse(3.5,b,.45,.18,0,0,7);g.fill()}}
  else{rr(g,-.9,-.85,8.8,6.9,.5,'#7d5234');rr(g,-.9,-.95,8.8,6.8,.5,'#a8754f');
    if(e===0)for(let i=0;i<9;i++){rr(g,-.6,-.6+i*.7,8.2,.3,.15,'#8d5f3e');rr(g,-.6,-.68+i*.7,8.2,.24,.12,'#bd8a60')}
    else{const r=rng(5);for(let i=0;i<60;i++){g.fillStyle=i%2?'#8d5f3e':'#c0905f';g.beginPath();g.ellipse(-.6+r()*8.2,-.6+r()*6.2,.05+r()*.07,.04+r()*.04,0,0,7);g.fill()}}}
  if(e>=1&&e<4){const [x,y,w,h]=e===1?[2.2,1.5,2.6,1.9]:[.4,.4,6.2,4.2];
    rr(g,x-.12,y-.12,w+.24,h+.24,.5,'#c0905f');rr(g,x,y,w,h,.42,'#7a4e33');rr(g,x+.08,y+.55,w-.16,h-.6,.34,'#4d3122');rr(g,x+.08,y+.55,w-.16,.25,.12,'#3b2418');
    for(const [a,b,s] of e===1?[[1,4.2,.8],[6,1.4,.6]]:[[7.35,1.4,.5],[-.45,3.6,.45]]){g.fillStyle='#8d5f3e';g.beginPath();g.ellipse(a,b+.05,s,s*.55,0,0,7);g.fill();g.fillStyle='#bd8a60';g.beginPath();g.ellipse(a-.05,b-.12,s*.8,s*.42,0,0,7);g.fill()}
    if(e===3){const rura=(p,a,b)=>{for(const [k,w,d] of [[b,.36,.05],[a,.3,0],['#ffffff70',.07,-.07]]){g.strokeStyle=k;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y+d):g.moveTo(x,y+d));g.stroke()}};rura([[.9,1.6],[3,1.6],[3,3.9],[6,3.9]],'#7fb3d8','#44749a');rura([[6,1.4],[4.4,1.4],[4.4,2.9],[1,2.9]],'#f0a05a','#b5662a');for(const [a,b] of [[3,1.6],[3,3.9],[4.4,1.4],[4.4,2.9]]){g.fillStyle='#e8edf2';g.beginPath();g.arc(a,b,.24,0,7);g.fill();g.fillStyle='#9fb0bf';g.beginPath();g.arc(a,b,.13,0,7);g.fill()}}}
  if(e>=4){rr(g,0,.1,7,5,.2,'#8f8c86');rr(g,0,0,7,4.95,.2,'#cbc8c1');if(e<7){const r=rng(9);for(let i=0;i<70;i++){g.fillStyle=i%2?'#b6b2aa':'#dedbd5';g.beginPath();g.arc(.2+r()*6.6,.2+r()*4.6,.03+r()*.04,0,7);g.fill()}g.strokeStyle='#aaa69e';g.lineWidth=.04;for(const a of [2.33,4.66]){g.beginPath();g.moveTo(a,.1);g.lineTo(a,4.85);g.stroke()}}
    else{g.save();g.beginPath();g.rect(.5,.6,6,3.95);g.clip();for(let j=0;j<8;j++)for(let i=0;i<6;i++)rr(g,.5+i*1.5-(j%2?.6:0)+.02,.6+j*.5,1.46,.47,.06,['#d9a673','#cf9a66','#e0b07f'][(i+j)%3]);g.restore()}}
},
tyl(g,e,k){ // ściana tylna i boczne
  const h=WYS(e);if(!h)return;
  mur(g,0,.7-h,7,h,e,k,true);rr(g,0,-h,7,.72,.12,e<7?'#eaa88a':'#fffaf0');
  for(const a of [0,6.3])rr(g,a,-h,.7,5,.12,e<7?'#eaa88a':'#fffaf0');
  if(e>=7){rr(g,.7,.5,5.6,.2,.05,'#fffaf0');rr(g,2.9,-.95,1.2,1.05,.12,'#fffaf0');rr(g,3,-.85,1,.85,.08,pion(g,-.9,0,'#a9dcf2','#e3f5fb'));rr(g,3.47,-.85,.06,.85,0,'#fffaf0')}
},
przod(g,e,k,niski){
  const h=niski?.4:WYS(e);if(!h)return;const H=WYS(e);
  for(const a of [0,6.3])mur(g,a,5-H,.7,H,e,k);
  if(e<7||niski){for(const [a,w] of [[niski?.7:0,niski?2.3:3],[4,niski?2.3:3]]){mur(g,a,5-h,w,h,e,k);rr(g,a,4.3-h,w,.72,.12,e<7?'#eaa88a':'#fffaf0')}return}
  mur(g,0,5-h,7,h,e,k);rr(g,0,4.3-h,7,.72,.12,'#fffaf0');
  for(const a of [1.6,5.4]){rr(g,a-.62,3.62,1.24,.95,.14,'#fffaf0');rr(g,a-.52,3.72,1.04,.75,.08,pion(g,3.7,4.5,'#8fc8e4','#dff3fa'));rr(g,a-.03,3.72,.06,.75,0,'#fffaf0');rr(g,a-.52,4.07,1.04,.05,0,'#fffaf0');rr(g,a-.7,4.52,1.4,.16,.07,'#e9dcc4')}
  rr(g,2.95,3.45,1.1,1.55,[.5,.5,0,0],'#fffaf0');rr(g,3.05,3.55,.9,1.45,[.42,.42,0,0],pion(g,3.5,5,k[2],k[3]));g.fillStyle='#ffffff30';g.beginPath();g.arc(3.5,3.95,.2,0,7);g.fill();g.fillStyle='#f6c64e';g.beginPath();g.arc(3.8,4.4,.07,0,7);g.fill();
  if(e>=GOTOWY)for(const a of [1.6,5.4]){rr(g,a-.65,4.55,1.3,.26,.08,'#b5764a');for(let i=0;i<7;i++){g.fillStyle=['#f58fb0','#fff','#f6c64e'][i%3];g.beginPath();g.arc(a-.5+i*.17,4.5-(i%2)*.06,.1,0,7);g.fill()}}
},
dach(g,e,k){
  if(e<8)return;const h=WYS(e),g0=-h-.35,d0=5.3-h;
  if(e>=GOTOWY){rr(g,5,g0-.75,.7,1.3,.08,'#c98a6b');rr(g,4.92,g0-.85,.86,.24,.08,'#efd9c4')}
  g.save();g.beginPath();g.moveTo(.25,g0);g.lineTo(6.75,g0);g.quadraticCurveTo(7,g0,7.05,g0+.3);g.lineTo(7.45,d0-.1);g.quadraticCurveTo(7.45,d0+.1,7.2,d0+.1);g.lineTo(-.2,d0+.1);g.quadraticCurveTo(-.45,d0+.1,-.45,d0-.1);g.lineTo(-.05,g0+.3);g.quadraticCurveTo(0,g0,.25,g0);g.fillStyle=k[3];g.fill();g.clip();
  const n=9,wd=(d0-g0)/n;for(let j=n-1;j>=0;j--)for(let i=-1;i<13;i++){const x=-.6+i*.66+(j%2)*.33,y=g0+j*wd;rr(g,x+.02,y-.1,.62,wd+.17,[0,0,.28,.28],k[3]);rr(g,x+.02,y-.12,.62,wd+.12,[0,0,.28,.28],k[2]);rr(g,x+.1,y+.05,.2,wd-.12,.1,'#ffffff1f')}
  g.fillStyle=pion(g,g0,d0,'#ffffff30','#00000026');g.fillRect(-1,g0,9,d0-g0+.2);g.restore();
  rr(g,.05,g0-.14,6.9,.36,.18,k[3]);rr(g,.05,g0-.18,6.9,.3,.15,k[2]);
}};
function mur(g,x,y,w,h,e,k,wewn){
  if(e>=GOTOWY||wewn&&e>=7){rr(g,x,y,w,h,.06,wewn?pion(g,y,y+h,'#ffeccd','#f3d3a6'):pion(g,y,y+h,k[0],k[1]));if(wewn)for(let i=.35;i<w;i+=.5)rr(g,x+i,y,.1,h,0,'#ffffff55');return}
  rr(g,x,y,w,h,.06,'#f0d8c4');g.save();g.beginPath();g.rect(x,y,w,h);g.clip();for(let j=0;j*.24<h;j++)for(let i=-1;i*.52<w;i++)rr(g,x+i*.52+(j%2)*.26,y+h-.24*(j+1)+.02,.48,.2,.05,['#d98b6a','#cf7d5d','#e09a7a'][(i*3+j*2+9)%3]);g.restore();
}
/* meble: podstawa pośrodku na dole */
const skrz=(g,x,y,w,h,d,gora,przod)=>{rr(g,x,y-h,w,h,.08,przod);rr(g,x,y-h-d,w,d+.08,.1,gora)};
const MEBEL={
'la alfombra'(g){for(const [r,k] of [[1.35,'#c95c82'],[1.2,'#fbe3ea'],[.95,'#f58fb0'],[.6,'#fff6e0']]){g.fillStyle=k;g.beginPath();g.ellipse(0,-.3,r,r*.6,0,0,7);g.fill()}},
'la cama'(g){rr(g,-.48,-1.5,.96,.75,.2,'#a8713f');skrz(g,-.48,0,.96,.28,1,'#fffaf0','#c98f5c');rr(g,-.36,-1.18,.72,.34,.15,'#ffffff');rr(g,-.36,-.98,.72,.1,.05,'#dfe6f2');rr(g,-.48,-.85,.96,.72,.12,pion(g,-.85,-.1,'#8fb7ee','#5f8fe0'));rr(g,-.48,-.85,.96,.16,.08,'#fffaf0')},
'la cocina'(g){skrz(g,-.47,0,.94,.72,.42,'#5b6472','#eef1f5');for(const a of [-.23,.23]){g.fillStyle='#2f3642';g.beginPath();g.ellipse(a,-.92,.17,.1,0,0,7);g.fill();g.strokeStyle='#ff8a5c';g.lineWidth=.03;g.stroke()}rr(g,-.36,-.52,.72,.4,.08,'#39424f');rr(g,-.3,-.46,.6,.2,.05,'#ffb25c');for(const a of [-.27,-.09,.09,.27]){g.fillStyle='#e5483d';g.beginPath();g.arc(a,-.62,.05,0,7);g.fill()}rr(g,-.36,-1.28,.34,.3,.07,'#e8604f');rr(g,-.4,-1.32,.42,.09,.04,'#fff6e0')},
'la mesa'(g){for(const a of [-.36,.26])rr(g,a,-.5,.1,.5,.04,'#a8713f');rr(g,-.48,-.68,.96,.24,.1,'#b97f4c');rr(g,-.48,-.98,.96,.46,.16,'#dca876');rr(g,-.24,-1.18,.24,.3,.08,'#93dcc6');for(const [a,b,k] of [[-.2,-1.24,'#f58fb0'],[-.05,-1.3,'#f6c64e'],[-.12,-1.36,'#fff']]){g.fillStyle=k;g.beginPath();g.arc(a,b,.09,0,7);g.fill()}g.fillStyle='#fff';g.beginPath();g.ellipse(.24,-.8,.16,.1,0,0,7);g.fill()},
'el sofá'(g){rr(g,-.5,-1.12,1,.8,.24,'#d9825f');rr(g,-.38,-.62,.76,.36,.14,'#f3a988');rr(g,-.5,-.72,.22,.68,.11,'#e8956f');rr(g,.28,-.72,.22,.68,.11,'#e8956f');rr(g,-.4,-.3,.8,.26,.08,'#c97252');rr(g,-.18,-.92,.36,.34,.1,'#fff0a8')},
'la estantería'(g){rr(g,-.47,-1.75,.94,1.75,.08,'#a8713f');for(let j=0;j<3;j++){rr(g,-.39,-1.66+j*.55,.78,.46,.03,'#7a4e2c');for(let i=0;i<6;i++){const h=.3+((i*7+j*5)%4)*.04;rr(g,-.36+i*.125,-1.2+j*.55-h,.11,h,.03,['#e8604f','#5f8fe0','#f6c64e','#93dcc6','#bba2ea'][(i+j*2)%5])}}},
};
Object.assign(MEBEL,{
'la silla'(g){for(const a of [-.26,.17])rr(g,a,-.42,.09,.42,.03,'#8d5f3e');rr(g,-.3,-1.1,.6,.66,.12,'#c98f5c');rr(g,-.2,-1,.4,.4,.08,'#a8713f');rr(g,-.32,-.56,.64,.24,.1,'#f58fb0')},
'la lámpara'(g){g.fillStyle='#fff3b040';g.beginPath();g.arc(0,-1.3,.6,0,7);g.fill();rr(g,-.2,-.1,.4,.1,.05,'#7a5534');rr(g,-.035,-1.1,.07,1.05,.03,'#a8713f');g.fillStyle='#f6c64e';g.beginPath();g.moveTo(-.18,-1.6);g.lineTo(.18,-1.6);g.lineTo(.34,-1.08);g.lineTo(-.34,-1.08);g.fill();rr(g,-.34,-1.12,.68,.07,.03,'#d99a2b')},
'el escritorio'(g){for(const a of [-.44,.3])rr(g,a,-.6,.14,.6,.04,'#8d5f3e');skrz(g,-.48,-.5,.96,.14,.34,'#c98f5c','#a8713f');rr(g,-.3,-1.36,.5,.36,.05,'#39424f');rr(g,-.26,-1.32,.42,.28,.03,'#8fd8f5');rr(g,-.08,-1,.08,.12,.02,'#39424f');rr(g,.26,-.96,.14,.1,.03,'#e8604f')},
'la nevera'(g){rr(g,-.38,-1.7,.76,1.7,.12,pion(g,-1.7,0,'#f7fbff','#c3d3e2'));rr(g,-.38,-1.08,.76,.05,0,'#93a7ba');rr(g,.2,-1.5,.07,.3,.03,'#7f93a6');rr(g,.2,-.92,.07,.4,.03,'#7f93a6');rr(g,-.24,-1.5,.16,.14,.03,'#f58fb0');rr(g,-.2,-.86,.14,.14,.03,'#93dcc6')},
'el armario'(g){rr(g,-.47,-1.8,.94,1.8,.08,'#8d5f3e');rr(g,-.41,-1.72,.39,1.58,.05,'#c98f5c');rr(g,.02,-1.72,.39,1.58,.05,'#c98f5c');for(const a of [-.34,.09])rr(g,a,-1.62,.25,.6,.04,'#b97f4c');for(const a of [-.08,.05]){g.fillStyle='#f6c64e';g.beginPath();g.arc(a,-.85,.04,0,7);g.fill()}},
'el televisor'(g){skrz(g,-.46,0,.92,.3,.26,'#c98f5c','#8d5f3e');rr(g,-.46,-1.28,.92,.7,.08,'#222a36');const f=g.createLinearGradient(-.4,-1.2,.4,-.66);f.addColorStop(0,'#c60b1e');f.addColorStop(.5,'#ffc400');f.addColorStop(1,'#c60b1e');rr(g,-.4,-1.22,.8,.56,.04,f);rr(g,-.1,-.6,.2,.08,.02,'#222a36')},
'la bañera'(g){g.fillStyle='#b8c7d6';for(const a of [-.34,.34]){g.beginPath();g.arc(a,-.04,.08,0,7);g.fill()}rr(g,-.5,-.62,1,.56,.24,pion(g,-.62,0,'#ffffff','#cddbe8'));g.fillStyle='#8fd8f5';g.beginPath();g.ellipse(0,-.6,.42,.14,0,0,7);g.fill();for(const [a,b,r] of [[-.2,-.68,.11],[0,-.72,.13],[.18,-.66,.1]]){g.fillStyle='#ffffffe0';g.beginPath();g.arc(a,b,r,0,7);g.fill()}rr(g,.36,-1,.07,.36,.03,'#93a7ba');rr(g,.22,-1.02,.2,.07,.03,'#93a7ba')},
'el acuario'(g){skrz(g,-.44,0,.88,.44,.2,'#a8713f','#7a4e2c');rr(g,-.44,-1.3,.88,.74,.08,'#d8f3ff');rr(g,-.4,-1.18,.8,.58,.06,pion(g,-1.18,-.6,'#7fd0f2','#3f93c9'));rr(g,-.4,-.7,.8,.1,.03,'#f0d9a0');for(const [a,b,k] of [[-.16,-1,'#ff8a2b'],[.18,-.86,'#f6e04e']]){g.fillStyle=k;g.beginPath();g.ellipse(a,b,.1,.06,0,0,7);g.fill();g.beginPath();g.moveTo(a-.08,b);g.lineTo(a-.17,b-.06);g.lineTo(a-.17,b+.06);g.fill()}rr(g,.02,-.86,.05,.2,.02,'#4fae5a')},
'la chimenea'(g){rr(g,-.34,-2,.68,.8,.05,'#b9a08c');rr(g,-.5,-1.24,1,1.24,.08,'#cdb7a4');rr(g,-.54,-1.32,1.08,.16,.06,'#8d5f3e');rr(g,-.32,-.92,.64,.9,.16,'#33211a');for(const [r,k] of [[.24,'#ff7a2b'],[.16,'#ffc04a'],[.08,'#fff3b0']]){g.fillStyle=k;g.beginPath();g.moveTo(-r,-.1);g.quadraticCurveTo(-r,-.1-r*1.4,0,-.1-r*2.7);g.quadraticCurveTo(r,-.1-r*1.4,r,-.1);g.fill()}rr(g,-.26,-.12,.52,.1,.04,'#7a4e2c')},
});
const zAtlasu={'la planta':['paproc',1.15],'el piano':['pianino',1.25]};
/* mebel w polach, do okien z meblami */
function mebelW(g,id){const z=zAtlasu[id];if(!z)return MEBEL[id](g);if(!atlasJest)return;const [x,y,w,h]=ATLAS[z[0]],H=z[1];g.drawImage(atlas,x,y,w,h,-w*H/h/2,-H,w*H/h,H)}
function mebel(m,x,y){
  if(m[0]==='la planta')return sq('paproc',x,y,T*1.15);if(m[0]==='el piano')return sq('pianino',x,y,T*1.25);
  wstaw(zrob('m'+m[0],3,2.2,g=>{g.translate(1.5,2);MEBEL[m[0]](g)}),x-T*1.5,y-T*2,m[0]!=='la alfombra');
}
const RAMKI={grunt:[-1,-1.1,9,7.3],tyl:[0,-2,7,7],przod:[0,2.2,7,2.9],dach:[-.5,-3.2,8,7]};
function czesc(d,e,cz,niski){const [a,b,w,h]=RAMKI[cz];wstaw(zrob(`d${barwa(d)[3]}|${e}|${cz}${niski?1:''}`,w,h,g=>{g.translate(-a,-b);CZESCI[cz](g,e,barwa(d),niski)}),(d.x0+a)*T,(d.y0+b)*T,(cz==='przod'||cz==='dach')&&ctx.globalAlpha===1)}
function czesciDzialki(d){
  const n=cegly(d),e=etap(n),X=d.x0,Y=d.y0,wsr=e>=GOTOWY&&ja.x>X&&ja.x<X+7&&ja.y>Y+.5&&ja.y<Y+5,za=e>=8&&ja.x>X-.6&&ja.x<X+7.6&&ja.y<=Y+.5&&ja.y>Y-2.2,chce=wsr?0:za?.45:1;
  d.alfa+=(chce-d.alfa)*.12;if(Math.abs(chce-d.alfa)<.01)d.alfa=chce;
  const q=[{plaski:1,y:Y-1,rys:()=>czesc(d,e,'grunt')},{y:d.y,rys:()=>tablica(d,e)},...Z.czesci(d,performance.now())];
  if(e>=5){
    q.push({y:Y+.75,rys:()=>czesc(d,e,'tyl')},{y:Y+5,rys:()=>{
      if(d.alfa<1)czesc(d,e,'przod',true);
      if(d.alfa>0){ctx.globalAlpha=d.alfa;czesc(d,e,'przod');czesc(d,e,'dach');if(e>=GOTOWY)Z.okienko(d,T);ctx.globalAlpha=1}}});
    if(e>=GOTOWY&&d.alfa<1){
      for(const m of meble(d))q.push({plaski:m[0]==='la alfombra',y:Y+m[2]+.9,rys:()=>mebel(m,(X+m[1]+.5)*T,(Y+m[2]+.9)*T)});
      const l=lokator(d),w=l&&wolnePole(d);if(w)q.push({y:Y+w[1]+.7,rys:()=>{sq(SQ.npc[l],(X+w[0]+.5)*T,(Y+w[1]+.7)*T-Math.abs(Math.sin(performance.now()/600))*T*.04,T*1.1);tabliczka(X+w[0]+.5,Y+w[1]+1,NPC_IMIE[l],true,true)}});
    }
  }
  return q;
}
const wolnePole=d=>{const m=meble(d);for(const [a,b] of [[2,2],[4,2],[2,3],[4,3],[1,2],[5,3],[1,3],[5,2],[3,1]])if(!m.some(q=>q[0]!=='la alfombra'&&q[1]===a&&q[2]===b))return[a,b];return null};
function tablica(d,e){wstaw(zrob('tab'+(e<0),1.2,1.4,g=>{g.translate(.6,1.35);g.fillStyle='#3d4a1a38';g.beginPath();g.ellipse(0,0,.35,.1,0,0,7);g.fill();rr(g,-.07,-.7,.14,.7,.04,'#8d5f3e');rr(g,-.5,-1.22,1,.66,.12,'#8d5f3e');rr(g,-.5,-1.26,1,.64,.12,'#dca876');g.font='.46px "Apple Color Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.fillText(e<0?'🔑':'🔨',0,-.77)}),d.x*T-T*.6,d.y*T-T*1.35,true)}
/* cały dom w okienku */
function widokDomu(n){
  const c=el('canvas','swDomek'),e=etap(n),s=44;c.width=9.2*s;c.height=9.4*s;c.setAttribute('aria-hidden','true');const g=c.getContext('2d');g.scale(s,s);g.translate(1.1,3.2);
  for(const cz of ['grunt','tyl','przod','dach'])CZESCI[cz](g,e,barwa(DZIALKI[api.ja()]));return c;
}

/* rzeczy bez grafiki squishy: emoji jako miękka naklejka z kremowym brzegiem */
function naklejka(e,x,y,px){
  px=Math.round(px);const kl='n'+e+px;let c=obrazki.get(kl);
  if(!c){
    const o=obrazek(e,px),b=Math.round(px*.075*dpr);c=document.createElement('canvas');c.width=o.width+b*2;c.height=o.height+b*2;const g=c.getContext('2d');
    for(let i=0;i<20;i++)g.drawImage(o,b+Math.cos(i*.314)*b,b+Math.sin(i*.314)*b);
    g.globalCompositeOperation='source-in';g.fillStyle='#fffaf0';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='source-over';g.drawImage(o,b,b);obrazki.set(kl,c);
  }
  const w=c.width/dpr,h=c.height/dpr;odbij(c,x-w/2,y-px*1.1,w,h);ctx.drawImage(c,x-w/2,y-px*1.1,w,h);
}
function rys(e,x,y,px){const o=obrazek(e,px),s=px*1.3;ctx.drawImage(o,x-s/2,y-px*1.08,s,s)}
/* ---------- światło, cienie i woda (swiatlo.js) ----------
   Podczas rysowania zapisuje się, co i gdzie stoi: z tego powstają cienie, odbicia i światło na krawędziach. */
let odbitki=null,grunt=0,silnik,grafikaWl=(api.trwale('ust')||{}).grafika!==false,wolne=0,probki=0,startSwiatla=0;
function odbij(c,x,y,w,h){if(odbitki&&ctx.globalAlpha>.5){const m=ctx.getTransform();odbitki.push({c,x,y,w,h,m,g:grunt})}}
function swiatlo(){if(!grafikaWl)return null;if(silnik===undefined){silnik=window.stworzSwiatlo?window.stworzSwiatlo():null;startSwiatla=performance.now()}return silnik}
function oswietl(S,stoja,kx,ky){
  const b=ctx.getTransform(),lampy=[],n=Math.max(0,Math.min(1,(Math.cos(pora()*Math.PI*2)-.1)/.6)),wid=(x,y,r)=>x*T>kx-r*T&&x*T<kx+VW+r*T&&y*T>ky-r*T&&y*T<ky+VH+r*T;
  const lampa=(x,y,r,m,k)=>{if(m>.01&&wid(x,y,r))lampy.push({x,y,r,m,k})};
  for(const k of kule)lampa(k.x,k.y-.2,3.4,1.5,[1,.5,.16]);
  lampa(ja.x,ja.y-.4,3.6,.75*n,[1,.82,.58]);for(const p of obcy())lampa(p.x,p.y-.4,3.2,.6*n,[1,.82,.58]);
  for(const q of M.rzeczy)if(q.typ==='latarnia'&&zniszczony(q))lampa(q.x,q.y-.5,5.4,.35+1.15*n,[.5,.82,1]);
  for(const q of M.miejsca)for(const a of [-1.85,1.85])lampa(q.x+a,q.y-1.7,3.2,1.1*n,[1,.68,.3]);
  for(const d of DZIALKI)if(etap(cegly(d))>=GOTOWY)lampa(d.x0+3.5,d.y0+4.6,4,.9*n,[1,.7,.34]);
  for(const q of stoja)q.grunt=q.g*b.d+b.f;
  const woda=(x,y)=>{x|=0;y|=0;if(x<0||y<0||x>=W||y>=H)return false;const k=M.kaf[M.I(x,y)];return k===3||k===7};
  const wyn=S.klatka({plotno,dpr,T,kam:[-b.e/b.a/T,-b.f/b.d/T],M,W,H,pora:pora(),czas:lagodnie.matches?0:performance.now()/1000%3600,rzeczy:stoja,lampy,ja:[ja.x,ja.y-.4],dom:(d=>d&&[d.x0,d.y0-2,d.x0+7,d.y0+5])(DZIALKI.find(d=>etap(cegly(d))>=GOTOWY&&ja.x>d.x0&&ja.x<d.x0+7&&ja.y>d.y0+.5&&ja.y<d.y0+5)),
    nadWoda:q=>{const x=(q.m.a*(q.x+q.w/2)+q.m.e-b.e)/b.a/T,y=q.g/T;return[.2,1,1.9].some(d=>woda(x,y+d))}});
  if(!wyn)return false;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(wyn,0,0,plotno.width,plotno.height);ctx.restore();return true;
}
/* gdy urządzenie nie nadąża, najpierw spada ostrość efektów, a na końcu efekty się wyłączają do odświeżenia strony */
function pilnujTempa(ms){
  if(!grafikaWl||!silnik||document.hidden||performance.now()-startSwiatla<1500)return;
  wolne+=ms;if(++probki<50&&wolne<2500)return;const sr=wolne/probki;wolne=probki=0;if(sr<38)return;
  if(silnik.skala>.55&&sr<90)silnik.skala=silnik.skala>.8?.75:.5;else{grafikaWl=false;$('grafikaGra').checked=false;napis(ja.x,ja.y-1.7,'Efekty wyłączone, żeby gra szła płynnie')}
}
let cien=null;
function noc(kx,ky){
  const f=pora(),a=Math.max(0,Math.min(.34,(Math.cos(f*Math.PI*2)-.5)*.75));if(a<.02)return;
  const s=.5;cien=cien||document.createElement('canvas');const w=Math.ceil(VW*s),h=Math.ceil(VH*s);if(cien.width!==w||cien.height!==h){cien.width=w;cien.height=h}
  const g=cien.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.fillStyle=`rgba(12,18,60,${a})`;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-out';
  const sw=(x,y,r)=>{const X=(x*T-kx)*s,Y=(y*T-ky)*s,R=r*T*s;if(X<-R||Y<-R||X>w+R||Y>h+R)return;const q=g.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,'#000');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(X-R,Y-R,R*2,R*2)};
  sw(ja.x,ja.y-.4,3);obcy().forEach(p=>sw(p.x,p.y-.4,3));kule.forEach(k=>sw(k.x,k.y,2.5));M.rzeczy.forEach(q=>{if(q.typ==='latarnia'&&zniszczony(q))sw(q.x,q.y-.5,5)});
  ctx.drawImage(cien,kx,ky,VW,VH);
}
function mapka(){
  const c=$('swMapa'),g=c.getContext('2d');g.drawImage(mapaMala,0,0);
  const k=(x,y,r,kolor)=>{g.fillStyle='#14233f';g.beginPath();g.arc(x*MS,y*MS,r+2.5,0,7);g.fill();g.fillStyle=kolor;g.beginPath();g.arc(x*MS,y*MS,r,0,7);g.fill()};
  const znak=(e,x,y,px)=>{const o=obrazek(e,40);g.drawImage(o,x*MS-px*.65,y*MS-px*.65,px*1.3,px*1.3)};
  for(const m of M.miejsca){k(m.x,m.y-1.5,17,KOLORY[m.tryb][0]);znak(KOLORY[m.tryb][4],m.x,m.y-1.5,24)}
  for(const m of M.punkty)znak(IKONY[m.sc],m.x,m.y-.5,17);
  znak('⛏️',M.kopalnia.x,M.kopalnia.y-1,24);znak('🏘️',RATUSZ[0]+1,RATUSZ[1]+4,30);
  const d=DZIALKI[api.ja()];k(d.x0+3.5,d.y0+3,15,'#fff3d6');znak('🏡',d.x0+3.5,d.y0+3,22);
  for(const z of P.zad)if(z.typ==='foto'&&!z.gotowe){const o=M.obiekty.find(o=>o.es===z.cel);if(o){g.lineCap='round';for(const [kol,w] of [['#14233f',10],['#e5483d',5.5]]){g.strokeStyle=kol;g.lineWidth=w;g.beginPath();g.moveTo(o.x*MS-7,o.y*MS-7);g.lineTo(o.x*MS+7,o.y*MS+7);g.moveTo(o.x*MS+7,o.y*MS-7);g.lineTo(o.x*MS-7,o.y*MS+7);g.stroke()}}}
  for(const n of npc)if(n.id!=='ladron'||P.zad.some(z=>z.typ==='zlodziej'&&!z.gotowe)){const z=P.zad.find(z=>z.npc===n.id),dr=Z.znakD(n);k(n.x,n.y,z&&z.gotowe||dr?10:6,z&&z.gotowe?'#3ddc6e':dr?'#ff7fb0':n.id==='ladron'?'#111':'#fff')}
  for(const w of wrogowie)k(w.x,w.y,7,'#8d5ff0');
  if(performance.now()<(ja.kompas||0)){const o=szukany();if(o)k(o.x,o.y,9,'#e5483d')}
  const KOL=['#ffffff','#7fd6c2','#ff9db0','#b9a4ff','#9fd45f','#8fc8ff'];for(const p of obcy())k(p.x,p.y,9,KOL[p.nr]||KOL[1]);k(ja.x,ja.y,10,'#f6b830');
}
$('swMapa').onclick=()=>$('swMapa').classList.toggle('duza');

/* ---------- sterowanie ---------- */
const KL={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',a:'l',d:'r',w:'u',s:'d'};
addEventListener('keydown',e=>{
  const g=G();if(!g||g.tryb!=='swiat'||otwarte||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|SELECT)$/.test(e.target.tagName))return;
  const k=KL[e.key]||KL[e.key.toLowerCase()];
  if(k){e.preventDefault();kl.add(k)}
  else if(/^[0-9]$/.test(e.key))uzyj(MOCE[(+e.key+9)%10].id);
  else if((e.key===' '||e.key==='e'||e.key==='Enter')&&!e.target.closest('button,a')){e.preventDefault();if(!e.repeat&&bliski)dzialaj(bliski)}
});
addEventListener('keyup',e=>kl.delete(KL[e.key]||KL[e.key.toLowerCase()]));
addEventListener('blur',()=>kl.clear());
function gdzie(e){const r=plotno.getBoundingClientRect();return[(e.clientX-r.left+M.kam[0])/T,(e.clientY-r.top+M.kam[1])/T]}
function idzTam(e,pierwszy){
  const [x,y]=gdzie(e);
  if(pierwszy){
    const kand=[...npc.map(o=>({typ:'npc',o})),...stale()].map(k=>[k,k.typ==='miejsce'&&Math.abs(x-k.o.x)<2.8&&y<k.o.y+.3&&y>k.o.y-4.5||k.typ==='kopalnia'&&Math.abs(x-k.o.x)<2.5&&y<k.o.y+.3&&y>k.o.y-4||k.typ==='punkt'&&Math.abs(x-k.o.x)<1.2&&y<k.o.y+.3&&y>k.o.y-2.4?.3:odl(x,y,k.o.x,k.o.y-.5)]).sort((a,b)=>a[1]-b[1])[0];
    if(kand&&kand[1]<.85){cel=kand[0];droga=trasa(cel.o.x,cel.o.y);return true}
  }
  cel=null;droga=trasa(x,y);
}
plotno.addEventListener('pointerdown',e=>{if(otwarte||!M||!M.kam)return;trzyma=idzTam(e,true)?null:performance.now()});
plotno.addEventListener('pointermove',e=>{if(trzyma!==null&&!otwarte&&performance.now()-trzyma>90){trzyma=performance.now();idzTam(e)}});
addEventListener('pointerup',()=>trzyma=null);addEventListener('pointercancel',()=>trzyma=null);
const stale=()=>[...M.miejsca.map(o=>({typ:'miejsce',o})),...obcy().map(o=>({typ:'gracz',o})),...M.obiekty.filter(o=>o.tajny).map(o=>({typ:'obiekt',o})),...M.punkty.map(o=>({typ:'punkt',o})),...M.zwierzaki.map(o=>({typ:'zwierz',o})),...wrogowie.map(o=>({typ:'wrog',o})),{typ:'dzialka',o:DZIALKI[api.ja()]},{typ:'kopalnia',o:M.kopalnia},...Z.stale(),...obcy().filter(p=>etap(p.dom)>=GOTOWY).map(p=>({typ:'cudzy',o:DZIALKI[p.nr]}))];
function szukajBliskiego(){
  const k=[...npc.filter(n=>n.id!=='ladron'||n.mroz>0).map(o=>({typ:'npc',o})),...stale()].map(k=>[k,odl(ja.x,ja.y,k.o.x,k.o.y),k.o.id==='ladron'?-9:k.typ==='gracz'?.4:k.typ==='zwierz'?5:k.typ==='wrog'?-6:k.typ==='grzadka'?-.3:0]).filter(k=>k[1]<BLISKO+(k[0].typ==='miejsce'||k[0].typ==='punkt'||k[0].typ==='kopalnia'?.4:k[0].typ==='grzadka'?-.6:0)).sort((a,b)=>a[1]+a[2]-b[1]-b[2])[0];
  const dom=DZIALKI.find(d=>etap(cegly(d))>=GOTOWY&&ja.x>d.x0&&ja.x<d.x0+7&&ja.y>d.y0+.5&&ja.y<d.y0+4.6),n=k&&(!dom||k[0].typ==='npc'||k[0].typ==='gracz')?k[0]:dom?{typ:'wnetrze',o:dom}:null;if((n&&n.o)===(bliski&&bliski.o)){if(n&&n.typ==='grzadka'){const t=Z.opisG(n.o.i),b=$('swAkcja');if(b.textContent!==t)b.textContent=t}return}
  bliski=n;const b=$('swAkcja');b.hidden=!n;if(n)b.textContent=n.typ==='npc'?(n.o.id==='ladron'?'✋ Złap':'💬 Porozmawiaj'):n.typ==='miejsce'?'🎮 Zagraj':n.typ==='wrog'?'⚔️ Walcz':n.typ==='zwierz'?'❤️ Pogłaszcz':n.typ==='dzialka'?(P.dom?'🔨 Buduj dom':'🏡 Wynajmij'):n.typ==='cudzy'?'🏠 Zobacz dom':n.typ==='gracz'?'⚔️ Zmierz się':n.typ==='wnetrze'?'👀 Rozejrzyj się':n.typ==='punkt'?'👀 Przyjrzyj się':n.typ==='grzadka'?Z.opisG(n.o.i):n.typ==='skrzynka'?'🧺 Ogród i targ':n.typ==='wlaz'?'🛢️ Do piwnicy':n.typ==='kopalnia'?'⛏️ Do kopalni':'🗝️ Otwórz kufer';
}
$('swAkcja').onclick=()=>{if(bliski&&!otwarte)dzialaj(bliski)};
function dzialaj(k){kl.clear();if(k.typ==='npc')rozmowa(k.o);else if(k.typ==='miejsce')miejsce(k.o);else if(k.typ==='zwierz')poglaszcz(k.o);else if(k.typ==='wrog')walka(k.o);else if(k.typ==='dzialka')dzialka();else if(k.typ==='cudzy')cudzyDom(k.o);else if(k.typ==='gracz')wyzwanie(k.o);else if(k.typ==='punkt')SC.otworz(k.o.sc);else if(k.typ==='wnetrze')rozejrzyj(k.o);else if(k.typ==='grzadka')Z.grzadka(k.o);else if(k.typ==='skrzynka')Z.skrzynka();else if(k.typ==='wlaz')Z.podziemia('piwnica');else if(k.typ==='kopalnia')Z.kopalnia();else foto(k.o)}
const rozejrzyj=d=>SC.otworz('kuchnia',{pokoje:['kuchnia','salon','sypialnia'],k:barwa(d)[0]});

/* ---------- okna ---------- */
function okno(...t){otwarte=true;kl.clear();droga=[];cel=null;ja&&(ja.idzie=false);const o=$('swOkno');o.className='';o.replaceChildren(...t);o.hidden=false;const b=o.querySelector('.glowny')||o.querySelector('button');if(b)b.focus({preventScroll:true})}
/* po poznaniu słowa wraca się tam, skąd się przyszło: do widoku miejsca, na zdjęcie albo do świata */
let powrot=null;const wroc=()=>{const p=powrot;powrot=null;p?p():zamknijOkno()};
function zamknijOkno(){powrot=null;if(zatrzymajKarty){zatrzymajKarty();zatrzymajKarty=null}otwarte=false;$('swOkno').hidden=true;$('swOkno').replaceChildren()}
const guzik=(t,klasa,f)=>{const b=el('button',klasa,t);b.type='button';b.onclick=f;return b};
function karta(...t){const k=el('div','swKarta');k.append(...t);return k}
function samouczek(){
  const ul=el('ul');['Chodź, dotykając ekranu albo strzałkami. Dotknij postaci lub rzeczy, żeby do niej podejść.','Podejdź do drzewa, straganu, domu albo na plażę i wybierz „Przyjrzyj się”. Zobaczysz to miejsce z bliska: dotykaj rzeczy, żeby je poznać.','Włącz aparat i rób zdjęcia. Na każdym zdjęciu też możesz dotknąć rzeczy i ją zbadać.','Iksik nad miejscem znaczy, że czekają tam nieznane słowa. Trzy pierwsze są za darmo, po kolejne musisz przetłumaczyć znane słowa na sznurkach.','Wynajmij działkę: jest przy niej ogród. Sadź, podlewaj i sprzedawaj plony, to główny zarobek. Dom budujesz ze słów, a potem dobudujesz piwnicę i strych.','Na wschodzie leży miasteczko Villaluna. Osobom ze znakiem 🎭 pomóż rozwiązać ich dramy. Nad miasteczkiem jest kopalnia z kruszcami i drobnymi potworkami.','Dotknij mapki, żeby ją powiększyć.','Rozmawiaj z mieszkańcami: dają zadania i uczą słów.','Nowe słowa dają poziomy, a każdy poziom do 11 nową moc.','W nocy przychodzą potwory. Pokonasz je dobrym tłumaczeniem albo mocami. Boją się zapalonych grzybów i nie wchodzą do domów.'].forEach(t=>ul.append(el('li','',t)));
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
  if(umie(o.es)){zaliczFoto(o.es);return pokazSlowo(o.es,'Znasz to słowo')}
  if(P.slowa.length<3)return naucz(o.es,o.ranga);
  const n=o.ranga===3?5:o.ranga===2?4:3;
  const k=karta(el('h2','',o.ranga===3?'Legendarne słowo!':o.ranga===2?'Rzadkie słowo':'Nowe słowo'),zagadka(o),el('p','',`Żeby je poznać, przetłumacz ${n} ${n===5?'słów':'słowa'} na sznurkach.`),guzik('Zaczynam','glowny',()=>sznurki(n,o.es,ok=>ok?naucz(o.es,o.ranga):porazka(()=>foto(o)))),guzik('Nie teraz','tekstowy ciemny',wroc));
  okno(k);
}
function zagadka(o){const d=el('div','swZagadka');o.e.startsWith('m:')?d.append(obrazMebla(o.e.slice(2))):o.e==='-'?d.textContent='🔍':SQ.slowa[o.es]?d.append(twarz(SQ.slowa[o.es])):d.textContent=o.e;return d}
function porazka(jeszcze){okno(karta(el('h2','','Sznurki się zerwały'),el('p','','Za dużo błędów, więc słowo uciekło. Spróbuj jeszcze raz, teraz pójdzie lepiej.'),guzik('Jeszcze raz','glowny',jeszcze),guzik('Wracam','tekstowy ciemny',wroc)))}
function naucz(es,ranga){
  const przed=poziom();P.slowa.push(es);P.xp+=ranga===3?25:ranga===2?15:10;zaliczFoto(es);zapisz();ogloszJa();glosno('para',ranga+1);ja.radosc=performance.now()+4500;
  pokazSlowo(es,ranga===3?'Legendarne słowo zdobyte!':'Nowe słowo!',przed);api.rozglosLokalnie();
}
function pokazSlowo(es,tytul,przed){
  const k=karta(el('h2','',tytul));k.classList.add('polaroid');k.append(api.trescHasla(wpisz(es)));
  if(przed&&poziom()>przed)k.append(awans(przed));
  k.append(guzik('Dalej','glowny',wroc));okno(k);
}
const Z=window.stworzZycie({el,losuj,tasuj,karta,guzik,okno,zamknijOkno,dymek,glosno,ctx,rr,pion,obrazek,rng,wstaw,zrob,napis,okruchy,poziom,nagroda,zadania,zapisz,wyslij,
  P:()=>P,T:()=>T,ja:()=>api.ja(),oglos:()=>ogloszJa(),oknoEl:()=>$('swOkno'),inny:nr=>inni[nr],nick:api.nick,dzialka:()=>DZIALKI[api.ja()],gotowyDom:()=>P.dom&&etap(P.dom.cegly)>=GOTOWY,
  sznurki:(n,f)=>sznurki(n,null,f),porazka:f=>porazka(f),zwykla:n=>rozmowa(n,true),ziarno:()=>M.ziarno,bezPotworow:()=>G().potwory===false,slownik:()=>SLOWNIK,poziomy:()=>G().poziomy,zapamietaj:api.zapamietaj,
  serca:n=>{if(n!==undefined){serca=Math.max(0,Math.min(SERC,n));zegarSerca=0;zadania()}return serca},krok:()=>api.Dzwiek.ciszej(.55,()=>api.Dzwiek.krok()),towarzysze:()=>obcy().filter(p=>p.kop&&performance.now()-p.kop.t<2500),
  postac:nr=>mojSq(nr),gotowe:()=>atlasJest,mebel:(g,id)=>mebelW(g,id),sqW:(g,n,h)=>{const [x,y,w,H]=ATLAS[n];g.drawImage(atlas,x,y,w,H,-w*h/H/2,-h,w*h/H,h)}});
const SC=window.stworzSceny({el,umie,mebel:mebelW,glosnik:api.glosnik,gotowe:()=>atlasJest,poWczytaniu:poAtlasie,polski:es=>wpisz(es)[2],
  sqW(g,n,h){const [x,y,w,H]=ATLAS[n];g.drawImage(atlas,x,y,w,H,-w*h/H/2,-h,w*h/H,h)},
  ranga:es=>{const o=M&&M.obiekty.find(o=>o.es===es);return o?o.ranga:0},
  okno(t,kl){okno(t);$('swOkno').className=kl;t.querySelector('.glowny,button')?.blur()},zamknij:()=>zamknijOkno(),
  znane:()=>P.rzeczy||[],zdjecia:()=>P.zdj||[],
  poznaj(r){if(!r.pl||(P.rzeczy=P.rzeczy||[]).includes(r.es))return false;P.rzeczy.push(r.es);glosno('para',1);nagroda(2);return true},
  nowe(es,wracaj){const o=M.obiekty.find(o=>o.es===es);foto(o);powrot=wracaj},
  zrobione(z,co){
    P.zdj=[...(P.zdj||[]),z].slice(-30);const b=$('swBlysk');b.className='';void b.offsetWidth;b.className='pstryk';glosno('gra',[84,79],.05);
    for(const q of P.zad)if(q.typ==='foto'&&co.includes(q.cel))q.sfot=true;for(const es of co)if(umie(es))zaliczFoto(es);zapisz();zadania();
  },
  wysuwa:()=>glosno('gra',[43,45,43,45,47,48],.13),
  usun(z){P.zdj=(P.zdj||[]).filter(x=>x!==z);zapisz()}});
$('swAlbum').onclick=()=>{if(!otwarte&&P)SC.album(zamknijOkno)};
$('swTorba').onclick=()=>{if(!otwarte&&P)Z.plecak()};
/* aparat z ekranu świata: od razu widok z pierwszej osoby na najbliższe miejsce */
function aparat(){
  const d=DZIALKI.find(d=>etap(cegly(d))>=GOTOWY&&ja.x>d.x0&&ja.x<d.x0+7&&ja.y>d.y0+.5&&ja.y<d.y0+5);if(d)return SC.otworz('kuchnia',{pokoje:['kuchnia','salon','sypialnia'],k:barwa(d)[0],aparat:true});
  const p=M.punkty.map(p=>[p,odl(p.x,p.y,ja.x,ja.y)]).sort((a,b)=>a[1]-b[1])[0],k=M.kaf[M.I(ja.x|0,ja.y|0)];
  SC.otworz(p[1]<8?p[0].sc:wMiescie(ja.x,ja.y)?'ulica':wJeziorze(ja.x,ja.y,3)?'jezioro':k===4?'gory':k===2?'plaza':k===6?(ciemno()?'polana':'drzewo'):ja.x>79&&ja.y>47?'farma':p[0].sc,{aparat:true});
}
$('swAparat').onclick=()=>{if(!otwarte&&P&&ja)aparat()};
function awans(przed){
  const n=MOCE.filter(m=>m.lv>przed&&m.lv<=poziom()),d=el('div','swAwans');
  d.append(el('b','',`Poziom ${poziom()}!`));n.forEach(m=>d.append(el('span','',` Nowa moc: ${m.e} ${m.n}.`)));if(!n.length){const nast=MOCE.find(m=>m.lv>poziom());if(nast)d.append(el('span','',` Następna moc na poziomie ${nast.lv}: ${nast.n}.`))}
  moce();api.okrzyk(5,`poziom ${poziom()}`,'¡Nivel!');return d;
}
function nagroda(ile){const przed=poziom();P.xp+=ile;P.monety=(P.monety||0)+ile;zapisz();ogloszJa();api.rozglosLokalnie();return poziom()>przed?awans(przed):null}

/* Sznurki: z góry spadają hiszpańskie słowa, na nie przeciąga się polskie. Od 30% błędów zrywa się wszystko. */
function sznurki(n,nowe,koniec,uzyte=[]){
  const trudne=api.trudne(),zna=tasuj(P.slowa.filter(x=>x!==nowe)).sort((a,b)=>uzyte.includes(a)-uzyte.includes(b)||(trudne[b]||0)-(trudne[a]||0));
  const trudny=zna.filter(x=>trudne[x]).slice(0,2),wyb=[...trudny,...tasuj(zna.filter(x=>!trudny.includes(x))).sort((a,b)=>uzyte.includes(a)-uzyte.includes(b))].slice(0,n);
  const reszta=tasuj(G().poziomy.flatMap(p=>window.SLOWKA[p].map(w=>w[0])).filter(x=>x!==nowe&&!wyb.includes(x)));
  while(wyb.length<n)wyb.push(reszta.pop());
  const slowa=tasuj(wyb),falsz=[...zna.filter(x=>!wyb.includes(x)),...reszta].slice(0,1);
  let bledy=0,zrobione=0,dobre=[],wybrany=null,koniecGry=false;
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
    if(ok){dobre.push(l.dataset.es);c.disabled=true;c.classList.add('uzyty');l.classList.add('dobrze');l.append(el('small','',wpisz(l.dataset.es)[2]));glosno('para',1)}
    else{bledy++;l.parentNode.classList.add('zerwany');glosno('pudlo');opis.textContent=`Zerwany! ${l.dataset.es} to: ${wpisz(l.dataset.es)[2]}`}
    if(bledy/n>=.3){koniecGry=true;setTimeout(()=>liny.forEach(x=>x.parentNode.classList.add('zerwany')),500);setTimeout(()=>koniec(false,dobre),1900)}
    else if(zrobione===n){koniecGry=true;if(ok)opis.textContent='Udało się!';setTimeout(()=>koniec(true,dobre),1000)}
  }
  okno(opis,pole,dol);$('swOkno').className='sznurki';
}

/* ---------- działka: czynsz i budowa płaci się słowami ---------- */
const SLOW=n=>n===1?'słowo':/^([2-4]|.*[^1][2-4])$/.test(n)?'słowa':'słów';
const nastepny=n=>ETAPY.find(q=>q[0]>n)||MEBLE.find(q=>q[0]>n);
function pasek(n){
  const b=nastepny(n),p=[...ETAPY,...MEBLE].filter(q=>q[0]<=n).pop()[0],d=el('div');
  if(!b){d.append(el('p','swNagroda','Dom jest skończony i w pełni urządzony!'));return d}
  const w=el('div','swPasek'),i=el('i');i.style.width=(n-p)/(b[0]-p)*100+'%';w.append(i);d.append(el('p','swNagroda',`Jeszcze ${b[0]-n} ${SLOW(b[0]-n)} i będzie: ${b[1]} (${b[2]})`),w);return d;
}
function dzialka(){
  if(!P.dom)return okno(karta(el('h2','','Działka do wynajęcia'),widokDomu(-1),el('p','','Czynsz płaci się słowami: przetłumacz 3 słowa na sznurkach, a działka jest Twoja. Do działki należy ogród i 4 nasiona marchewki na początek. Potem każde dobrze użyte słowo to kolejna cegiełka domu.'),
    guzik('Wynajmuję','glowny',()=>sznurki(3,null,ok=>{if(!ok)return porazka(dzialka);P.dom={cegly:0,uzyte:[]};if(!P.ogrod.some(Boolean)&&!Object.keys(P.nas).length)Z.startowe();bliski=null;zapisz();ogloszJa();glosno('koniec');dzialka()})),guzik('Nie teraz','tekstowy ciemny',zamknijOkno)));
  const n=P.dom.cegly,e=etap(n),k=karta(el('h2','','Twój dom'),widokDomu(n),el('p','',`Teraz: ${e<GOTOWY?`${ETAPY[e][1]} (${ETAPY[e][2]})`:'gotowy dom, można wejść przez drzwi'}. Użyte słowa: ${n}.`),pasek(n));
  if(nastepny(n))k.append(guzik('🧱 Buduję: 5 słów','glowny',buduj));
  if(e>=GOTOWY){
    const l=P.dom.lok,r=el('div','swWybor');if(l)k.insertBefore(el('p','swNagroda',`Mieszka tu ${NPC_IMIE[l.id]}. Czynsz do odebrania: ${czynsz()} 🪙`),k.lastChild);
    r.append(guzik('🛋️ Urządzam dom','drugi ciemnyD',()=>urzadz()),guzik('🔑 Wynajmuję komuś','drugi ciemnyD',najem),guzik('🎨 Kolor domu','drugi ciemnyD',kolory),guzik('👀 Rozglądam się','drugi ciemnyD',()=>rozejrzyj(DZIALKI[api.ja()])));k.append(r);
  }
  const r2=el('div','swWybor');r2.append(guzik('🧺 Ogród i targ','drugi ciemnyD',()=>Z.skrzynka()),guzik('🏗️ Piwnica, strych i więcej','drugi ciemnyD',()=>Z.rozbudowa(dzialka)));k.append(r2,guzik('Na razie wystarczy','tekstowy ciemny',zamknijOkno));okno(k);
}
/* najpierw idą słowa, których w tym domu jeszcze nie było; błąd nie burzy tego, co już stoi */
function buduj(){
  sznurki(5,null,(ok,dobre)=>{
    const d=P.dom,przed=d.cegly;d.cegly+=dobre.length;d.uzyte=[...new Set([...d.uzyte,...dobre])];if(P.slowa.every(x=>d.uzyte.includes(x)))d.uzyte=[];
    const a=dobre.length?nagroda(dobre.length):null;zapisz();ogloszJa();
    if(d.meble)for(const m of MEBLE)if(m[0]>przed&&m[0]<=d.cegly)(d.magazyn=d.magazyn||[]).push(m[1]); // przy własnym układzie nowy mebel czeka w magazynie
    const nowe=ETAPY.filter(q=>q[0]>przed&&q[0]<=d.cegly),k=karta(el('h2','',nowe.length?`¡${nowe[nowe.length-1][1]}!`:dobre.length?'Dom rośnie':'Sznurki się zerwały'),widokDomu(d.cegly),el('p','',(nowe.length?`Nowość na działce: ${nowe.map(q=>q[2]).join(', ')}. `:'')+(dobre.length?`+${dobre.length} ${SLOW(dobre.length)} w murach.`:'Tym razem żadne słowo nie trafiło do domu.')));
    if(d.cegly>=45&&przed<45)k.append(el('p','swNagroda','W domu od razu są meble i mnóstwo rzeczy: kuchnia, salon, sypialnia i łazienka. Wejdź przez drzwi albo rozejrzyj się już teraz.'),guzik('👀 Rozglądam się po domu','glowny',()=>rozejrzyj(DZIALKI[api.ja()])));
    if(a)k.append(a);if(nowe.length)glosno('koniec');
    k.append(pasek(d.cegly));if(nastepny(d.cegly))k.append(guzik('🧱 Buduję dalej','glowny',buduj));k.append(guzik('Wracam do świata','tekstowy ciemny',zamknijOkno));okno(k);
  },P.dom.uzyte);
}
/* ---------- urządzanie domu ----------
   Meble kupuje się za monety (tyle, ile doświadczenia), a sprzedawca pyta o hiszpańską nazwę. */
function wnetrze(){ // pokój z góry: 5 × 3 pola, punkt 0,0 to róg domu
  const c=el('canvas','swWnetrze'),s=52,g=c.getContext('2d');c.width=5.4*s;c.height=4.6*s;g.scale(s,s);g.translate(-.8,.5);
  CZESCI.grunt(g,GOTOWY);rr(g,.5,-.5,6,1.35,.05,pion(g,-.5,.85,'#ffeccd','#f3d3a6'));
  for(const m of [...meble(DZIALKI[api.ja()])].sort((a,b)=>(a[0]==='la alfombra'?-9:a[2])-(b[0]==='la alfombra'?-9:b[2]))){g.save();g.translate(m[1]+.5,m[2]+.9);mebelW(g,m[0]);g.restore()}
  return c;
}
function obrazMebla(id){const c=el('canvas','swMebel'),g=c.getContext('2d');c.width=c.height=112;g.translate(56,104);g.scale(id==='la alfombra'?38:50,id==='la alfombra'?38:50);mebelW(g,id);c.setAttribute('aria-hidden','true');return c}
/* wybrany: {id, z:'magazyn'} albo {id, i: numer stojącego mebla} */
function urzadz(wybrany=null,info=''){
  const D=P.dom,dz=DZIALKI[api.ja()];if(!D.meble){D.meble=domyslne(D.cegly);D.magazyn=D.magazyn||[]}
  const zapiszDom=()=>{zapisz();ogloszJa()},pokoj=el('div','swPokoj'),op=el('p','swOpis2',info||(wybrany?`${wybrany.id} (${PO_POLSKU[wybrany.id]}): dotknij pola, na którym ma stanąć.`:'Dotknij mebla, żeby go przestawić, albo wybierz coś z listy.'));op.setAttribute('role','status');
  pokoj.append(wnetrze());
  for(let b=1;b<4;b++)for(let a=1;a<6;a++){
    const i=D.meble.findIndex(m=>m[0]!=='la alfombra'&&m[1]===a&&m[2]===b),j=i<0&&!wybrany?D.meble.findIndex(m=>m[0]==='la alfombra'&&m[1]===a&&m[2]===b):i,m=D.meble[j];
    const p=guzik('','swPole'+(wybrany&&wybrany.i===j&&j>=0?' wybrane':wybrany&&i<0?' wolne':''),()=>{
      if(!wybrany)return m?urzadz({id:m[0],i:j}):null;
      if(wybrany.i!==undefined&&wybrany.i===j)return urzadz();
      if(wybrany.id!=='la alfombra'){
        if(i>=0)return urzadz(wybrany,'Tu już coś stoi. Wybierz wolne pole.');
        if(a===3&&b===3)return urzadz(wybrany,'Tędy wchodzi się do domu. Wybierz inne pole.');
      }
      if(wybrany.i!==undefined)D.meble[wybrany.i]=[wybrany.id,a,b];else{D.meble.push([wybrany.id,a,b]);D.magazyn.splice(D.magazyn.indexOf(wybrany.id),1)}
      zapiszDom();glosno('gra',[60,67],.06);urzadz();
    });
    p.style.left=(a-.8)/5.4*100+'%';p.style.top=(b+.5)/4.6*100+'%';p.setAttribute('aria-label',m?`${m[0]}, ${PO_POLSKU[m[0]]}`:`Wolne pole ${a}, ${b}`);pokoj.append(p);
  }
  const k=karta(el('h2','',`Urządzasz dom · 🪙 ${P.monety}`),pokoj,op);k.classList.add('szeroka');
  if(wybrany&&wybrany.i!==undefined)k.append(guzik('Schowaj do magazynu','drugi ciemnyD',()=>{D.meble.splice(wybrany.i,1);D.magazyn.push(wybrany.id);zapiszDom();urzadz()}));
  const lista=el('div','swSklep');
  for(const id of [...new Set(D.magazyn)]){const ile=D.magazyn.filter(x=>x===id).length,b=guzik('','swTowar mam',()=>urzadz({id}));b.append(obrazMebla(id),el('b','',id),el('small','',PO_POLSKU[id]+(ile>1?` × ${ile}`:'')),el('span','','w magazynie'));if(wybrany&&wybrany.i===undefined&&wybrany.id===id)b.setAttribute('aria-pressed','true');lista.append(b)}
  for(const [id,pl,cena] of SKLEP){const b=guzik('','swTowar',()=>kup(id,pl,cena));b.disabled=P.monety<cena;b.append(obrazMebla(id),el('b','',pl),el('span','',`🪙 ${cena}`));lista.append(b)}
  k.append(lista,guzik('Gotowe','glowny',()=>dzialka()));const y=$('swOkno').querySelector('.swSklep'),x=y?y.scrollLeft:0;okno(k);lista.scrollLeft=x;
}
function kup(id,pl,cena){
  const odp=tasuj([id,...tasuj(SKLEP.map(m=>m[0]).filter(x=>x!==id)).slice(0,2)]),k=karta(obrazMebla(id),el('h2','',`Jak jest po hiszpańsku „${pl}”?`),el('p','',`Dobra odpowiedź i ${cena} 🪙, a mebel jest Twój. Zła nic nie kosztuje.`)),o=el('div','swOdp');
  odp.forEach(x=>o.append(guzik(x,'odp',e=>{
    const ok=x===id;for(const b of o.children){b.disabled=true;if(b.textContent===id)b.classList.add('dobra')}if(!ok)e.currentTarget.classList.add('zla');
    glosno(...(ok?['para',2]:['pudlo']));if(ok){P.monety-=cena;P.dom.magazyn.push(id);zapisz();zadania()}
    setTimeout(()=>{if(k.isConnected)urzadz(ok?{id}:null,ok?'':`${pl} to: ${id}. Spróbuj jeszcze raz.`)},ok?700:1600);
  })));
  k.append(o,guzik('Wracam','tekstowy ciemny',()=>urzadz()));okno(k);
}
function kolory(){
  const r=el('div','swKolory');BARWY.forEach((b,i)=>{const g=guzik('','',()=>{P.dom.barwa=i;zapisz();ogloszJa();kolory()});g.style.background=`linear-gradient(${b[2]} 45%,${b[0]} 45%)`;g.setAttribute('aria-label','Kolor '+(i+1));g.setAttribute('aria-pressed',barwa(DZIALKI[api.ja()])===b);r.append(g)});
  okno(karta(el('h2','','Kolor domu'),widokDomu(P.dom.cegly),r,guzik('Gotowe','glowny',()=>dzialka())));
}
/* ---------- wynajem ----------
   Mieszkaniec płaci co dobę (8 minut), także gdy nikt nie gra, ale najwyżej za 5 dób. Inni gracze płacą z góry za jedną. */
const zaDobe=()=>5+2*Math.min(15,(P.dom.meble||domyslne(P.dom.cegly)).length);
const czynsz=()=>P.dom.lok?Math.min(5,Math.floor((Date.now()-P.dom.lok.zap)/DOBA))*zaDobe():0;
function najem(){
  const D=P.dom,l=D.lok,k=karta(el('h2','','Wynajem domu')),mam=(D.meble||domyslne(D.cegly)).map(m=>m[0]);k.classList.add('szeroka');
  if(l){
    const ile=czynsz();k.append(twarz(SQ.npc[l.id]),el('p','',`${NPC_IMIE[l.id]} płaci ${zaDobe()} 🪙 za dobę (8 minut). Im więcej mebli, tym wyższy czynsz. Do odebrania: ${ile} 🪙.`));
    const b=guzik(`Odbieram ${ile} 🪙`,'glowny',()=>{P.monety+=ile;l.zap=Date.now()-(Date.now()-l.zap)%DOBA;zapisz();zadania();glosno('koniec');najem()});b.disabled=!ile;k.append(b,guzik('Kończę wynajem','drugi ciemnyD',()=>{P.monety+=ile;D.lok=null;zapisz();zadania();ogloszJa();najem()}));
  }else{
    k.append(el('p','',`Kto ma tu zamieszkać? Każdy potrzebuje trzech mebli. Czynsz: ${zaDobe()} 🪙 za dobę (8 minut).`));const r=el('div','swLokatorzy');
    for(const id in LOKATORZY){const brak=LOKATORZY[id].filter(x=>!mam.includes(x)),b=guzik('','swLokator',()=>{D.lok={id,zap:Date.now()};zapisz();ogloszJa();glosno('koniec');najem()});b.disabled=brak.length>0;b.append(twarz(SQ.npc[id]),el('b','',NPC_IMIE[id]),el('small','',brak.length?'Brakuje: '+brak.map(x=>`${x} (${PO_POLSKU[x]})`).join(', '):'Zamieszka od razu'));r.append(b)}
    k.append(r);
  }
  const g=el('div','swCeny');k.append(el('p','swOpis2',goscDomu()>=0?`Teraz nocuje tu ${api.nick(goscDomu())}.`:'Noclegi dla innych graczy:'),g);
  for(const c of [0,5,10,20]){const b=guzik(c?`${c} 🪙`:'Zamknięte','',()=>{D.cena=c;zapisz();ogloszJa();najem()});b.setAttribute('aria-pressed',(D.cena||0)===c);g.append(b)}
  k.append(guzik('Wracam','tekstowy ciemny',()=>dzialka()));okno(k);
}
/* dom innej osoby: można go obejrzeć i wynająć na dobę */
function cudzyDom(d){
  const p=inni[d.nr];if(!p)return;const mieszkam=p.gosc===api.ja(),k=karta(el('h2','','Dom: '+api.nick(d.nr)),el('p','',mieszkam?'Ten dom jest dziś Twój. Gdy potwory Cię pokonają, obudzisz się tutaj.':p.gosc>=0?`Dziś mieszka tu ${api.nick(p.gosc)}.`:p.cena?`Nocleg na jedną dobę (8 minut) kosztuje ${p.cena} 🪙. Odzyskasz wszystkie serca, a po przegranej z potworem obudzisz się tutaj.`:'Można zajrzeć do środka. Noclegów teraz nie ma.'));
  if(!mieszkam&&p.gosc<0&&p.cena){const b=guzik(`Wynajmuję za ${p.cena} 🪙`,'glowny',()=>{P.monety-=p.cena;p.gosc=api.ja();serca=SERC;P.nocleg={nr:d.nr,do:Date.now()+DOBA};zapisz();zadania();wyslij({k:'najem',do:d.nr});glosno('koniec');cudzyDom(d)});b.disabled=P.monety<p.cena;k.append(b)}
  k.append(guzik('Dobrze','tekstowy ciemny',zamknijOkno));okno(k);
}
function poglaszcz(z){
  z.radosc=performance.now()+2600;const [es,pl]=GAT[z.g],nowe=!P.zw.includes(z.g);
  napisy.push({x:z.x,y:z.y-GAT[z.g][2]-.5,t:`${es} = ${pl}`,czas:-1.6});glosno('para',1);$('glos').textContent=`${es}, ${pl}`;
  if(nowe){P.zw.push(z.g);nagroda(3)}
}

/* ---------- gry w świecie ---------- */
const OPISY={memory:'Znajdź pary na oczach publiczności.',quiz:'Fiszka, cztery odpowiedzi i zegar. Szybszy bierze więcej.',bieg:'Dobiegnij postacią do dobrego tłumaczenia.',mowa:'Mówisz słowa do mikrofonu, po hiszpańsku albo po polsku. Kto pierwszy naciśnie „Wiem!”, ma głos.',karty:'Pojedynek na karty ze słów, które masz w albumie. Wybierasz, czy karta atakuje, strzela, czy się broni.'};
const zapro=(t,z)=>{const d=obcy().length>0;zamknijOkno();api.zagraj(t,z);if(d)napis(ja.x,ja.y-1.6,'Zaproszenie wysłane')};
function miejsce(m){
  okno(karta(el('h2','',api.tryby[m.tryb]),el('p','',OPISY[m.tryb]+(obcy().length>1?' Pozostałe osoby dostaną zaproszenie.':obcy().length?' Druga osoba dostanie zaproszenie.':'')+(m.tryb==='memory'?` Na Twoim poziomie plansza ma ${plansza().join(' × ')} kafelków, a z poziomem rośnie.`:'')+' Za grę dostaniesz doświadczenie, a potem wrócisz do świata.'),guzik(obcy().length?'Zaproś do gry':'Zagraj','glowny',()=>zapro(m.tryb)),guzik('Nie teraz','tekstowy ciemny',zamknijOkno)));
}
function wyzwanie(p=obcy()[0]){
  const r=el('div','swWybor');['quiz','mowa','karty','bieg','memory'].forEach((t,i)=>r.append(guzik(api.tryby[t],i?'drugi ciemnyD':'glowny',()=>zapro(t,p.nr))));
  okno(karta(el('h2','',`Zmierz się: ${api.nick(p.nr)}`),el('p','',obcy().length>1?'W co gracie? Wszyscy muszą się zgodzić. Na karty walczycie we dwoje, reszta kibicuje.':'W co gracie? Druga osoba musi się zgodzić.'),r,guzik('Nie teraz','tekstowy ciemny',zamknijOkno)));
}
function pojedynek(n){
  okno(el('div'));const o=$('swOkno');o.className='karty';
  zatrzymajKarty=api.karty.pojedynek(o,{npc:n,twarz:k=>twarz(k?SQ.npc[n.id]:mojSq(api.ja())),slowa:[...P.slowa],poziomy:G().poziomy,koniec:w=>{
    const a=nagroda(w>0?15:5),t=[el('h2','',w>0?'¡Victoria! Wygrywasz!':w<0?`Wygrywa ${n.imie}`:'Remis'),el('p','swNagroda',`+${w>0?15:5} pkt doświadczenia`)];if(a)t.push(a);
    if(w>0)glosno('koniec');t.push(guzik('Dalej','glowny',zamknijOkno));return t;
  }});
}

/* ---------- mieszkańcy i zadania ---------- */
function zrobione(z){z.gotowe=true;const n=npc.find(n=>n.id===z.npc);napis(ja.x,ja.y-1.6,'Zadanie gotowe!');glosno('gra',[76,80,83,88],.08);if(n)$('glos').textContent=`Zadanie gotowe. Wróć do: ${n.imie}`}
function zaliczFoto(es){for(const z of P.zad)if(z.typ==='foto'&&z.cel===es&&!z.gotowe&&(z.sfot||M.obiekty.some(o=>o.es===es&&o.tajny)))zrobione(z);zapisz();zadania()}
const opisZad=z=>z.typ==='foto'?`📷 ${z.cel}: ${z.sfot?'zdjęcie jest, poznaj tę rzecz na nim':z.gdzie}`:z.typ==='ogien'?`🍄 Zapal grzyby ognistą kulą: ${z.ile}/3`:z.typ==='glaz'?`💥 Rozbij głazy: ${z.ile}/3`:z.typ==='przynies'?`🧺 ${z.co}: ${Math.min(Z.mam(z.co),z.n)}/${z.n}`:'❄️ Zamroź i złap złodzieja';
function zadania(){
  $('swZad').replaceChildren(...(groznie()&&poziom()>1||serca<SERC?[Object.assign(el('li','serca','❤️'.repeat(serca)+'🤍'.repeat(SERC-serca)),{ariaLabel:`Serca: ${serca} z ${SERC}`})]:[]),...(P.dom?[Object.assign(el('li','monety','🪙 '+P.monety),{ariaLabel:'Monety: '+P.monety})]:[]),...(Z.opisD()?[el('li','dramat',Z.opisD())]:[]),...P.zad.map(z=>{const n=npc.find(n=>n.id===z.npc);return el('li',z.gotowe?'gotowe':'',z.gotowe?`✅ Wróć do: ${n?n.imie:''}`:opisZad(z))}));
}
function noweZadanie(n){
  const lv=poziom(),typy=['foto','foto'];if(lv>=3)typy.push('ogien');if(lv>=4&&(n.id==='ines'||losuj(3)===0))typy.push('zlodziej','zlodziej');if(lv>=5)typy.push('glaz');
  if(P.dom&&(n.okolica==='miasto'||losuj(4)===0)&&!P.zad.some(z=>z.typ==='przynies'))return Z.zadaniePrzynies(n);
  let typ=los(typy);if(typ!=='foto'&&P.zad.some(z=>z.typ===typ))typ='foto';
  const z={npc:n.id,typ,ile:0};
  if(typ==='foto'){
    const m=o=>!P.zad.some(z=>z.cel===o.es)&&(!o.tajny||lv>=MOCE.find(m=>m.id===o.tajny).lv),wolne=M.obiekty.filter(m);
    const nowe=wolne.filter(o=>!umie(o.es)&&o.ranga<(lv>3?4:2)),tu=nowe.filter(o=>SCENY[o.sc].okolica===n.okolica);
    const o=los(tu.length&&losuj(2)?tu:nowe.length?nowe:wolne);z.cel=o.es;z.gdzie=o.tajny==='teleport'?'na wyspie na południowym zachodzie':o.tajny==='ogien'?'za gęstymi trzcinami w lesie':o.tajny?'za kryształowymi głazami w górach':gdzieOb(o);
  }
  return z;
}
const gdzieOb=o=>SCENY[o.sc].gdzie;
function rozmowa(n,zwykla){
  if(n.id==='ladron'){
    const z=P.zad.find(z=>z.typ==='zlodziej'&&!z.gotowe);if(z){zrobione(z);zapisz();zadania()}
    return okno(dymek(n,TX.zlapany,guzik('Puść go','glowny',zamknijOkno)));
  }
  if(!zwykla&&Z.drama(n))return;
  const z=P.zad.find(z=>z.npc===n.id),niesie=z&&z.typ==='przynies'&&Z.mam(z.co)>=z.n;
  if(z&&(z.gotowe||niesie)){
    if(niesie){Z.wez(z.co,z.n);P.monety+=Math.round(Z.rzecz(z.co).cena*z.n*1.6)}
    P.zad=P.zad.filter(x=>x!==z);const a=nagroda(10);zadania();glosno('para',3);
    const k=dymek(n,TX.dzieki,guzik('Super!','glowny',zamknijOkno));k.insertBefore(el('p','swNagroda','+10 pkt doświadczenia'+(niesie?` i ${10+Math.round(Z.rzecz(z.co).cena*z.n*1.6)} 🪙`:'')),k.lastChild);if(a)k.insertBefore(a,k.lastChild);return okno(k);
  }
  if(z){
    const k=dymek(n,TX.czekam,guzik('Już idę','glowny',zamknijOkno),guzik('Porzuć zadanie','tekstowy ciemny',()=>{P.zad=P.zad.filter(x=>x!==z);zapisz();zadania();zamknijOkno()}));
    k.insertBefore(el('p','swNagroda',opisZad(z)),k.lastChild);return okno(k);
  }
  const lekcja=guzik(n.id==='luz'?'Naucz mnie legendarnego słowa':'Naucz mnie słowa','drugi ciemnyD',()=>nauka(n));
  const inne=Z.przyciski(n);
  okno(dymek(n,n.id==='luz'?TX.maga:los(TX.hej),...inne,guzik('Masz zadanie?',inne.length?'drugi ciemnyD':'glowny',()=>{
    if(P.zad.length>=3)return okno(dymek(n,TX.pelno,guzik('Dobrze','glowny',zamknijOkno)));
    const q=noweZadanie(n),t=q.typ==='foto'?los(TX.foto)(q.cel):q.typ==='przynies'?[`Necesito ${q.co} (${q.n}). ¿Me ayudas?`,`Potrzebne: ${Z.rzecz(q.co).pl}, sztuk ${q.n}. Pomożesz mi?`]:TX[q.typ];
    const k=dymek(n,t,guzik('Biorę','glowny',()=>{P.zad.push(q);zapisz();zadania();zamknijOkno()}),guzik('Nie teraz','tekstowy ciemny',zamknijOkno));
    k.insertBefore(el('p','swNagroda',q.typ==='foto'?`Szukaj ${q.gdzie}.`:opisZad(q)),k.lastChild);okno(k);
  }),...(window.SWIAT_ROZMOWY[n.id]?[guzik('💬 Porozmawiajmy','drugi ciemnyD',()=>pogawedka(n))]:[]),lekcja,guzik('🃏 Zagrajmy w karty','drugi ciemnyD',()=>pojedynek(n)),guzik('Na razie!','tekstowy ciemny',zamknijOkno)));
}
/* rozmowa z wyborem: część odpowiedzi nie pasuje; po wyborze widać, co znaczą wszystkie */
function pogawedka(n,nr=0,trafne=0){
  const r=window.SWIAT_ROZMOWY[n.id],q=r[nr];
  if(!q){
    P.rozm=P.rozm||{};const ile=(P.rozm[n.id]?1:4)+trafne*2;P.rozm[n.id]=1;const a=nagroda(ile);glosno('para',3);
    const k=dymek(n,['¡Qué bien hablas! ¡Hasta luego!','Jak ładnie mówisz! Do zobaczenia!'],guzik('¡Hasta luego!','glowny',zamknijOkno));k.insertBefore(el('p','swNagroda',`Trafione za pierwszym razem: ${trafne} z ${r.length}. +${ile} pkt doświadczenia`),k.lastChild);if(a)k.insertBefore(a,k.lastChild);return okno(k);
  }
  const o=el('div','swWybory'),k=dymek(n,q.m),dalej=guzik('Dalej','glowny',()=>pogawedka(n,nr+1,trafne+(bledy?0:1)));let bledy=0,koniec=false;dalej.hidden=true;
  k.insertBefore(el('p','swNagroda',`Co odpowiesz? (${nr+1} z ${r.length})`),k.lastChild);
  const reakcja=el('p','swReakcja');reakcja.setAttribute('role','status');
  for(const [ok,es,pl] of tasuj([...q.o])){const b=guzik('','odp',()=>{
    if(koniec||b.disabled)return;b.disabled=true;b.append(el('small','',pl));b.classList.add(ok?'dobra':'zla');
    if(!ok){bledy++;glosno('pudlo');reakcja.textContent=`${los(['¿Perdona?','¿Cómo?','No te entiendo.'])} To nie pasuje do pytania.`;return}
    koniec=true;glosno('para',1);reakcja.textContent='¡Muy bien! Pasuje.';for(const x of o.children)if(!x.disabled){x.disabled=true;x.append(el('small','',x.dataset.pl));if(x.dataset.ok)x.classList.add('dobra')}
    dalej.hidden=false;dalej.focus({preventScroll:true});dalej.scrollIntoView({block:'nearest'});
  });const s=el('span','',es);s.lang='es';b.append(s);b.dataset.pl=pl;b.dataset.ok=ok?1:'';o.append(b)}
  k.lastChild.replaceWith(o);k.append(reakcja,dalej,guzik('Kończę rozmowę','tekstowy ciemny',zamknijOkno));k.classList.remove('dol');okno(k);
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
function odbierz(d,od=1-api.ja()){
  const g=G(),on=inni[od];if(!g||g.tryb!=='swiat'||!M||idGry!==g.id)return;
  const L1=v=>Number.isFinite(v),pkt=()=>L1(d.x)&&L1(d.y)&&d.x>=0&&d.y>=0&&d.x<=W&&d.y<=H;
  if(d.k==='poz'&&pkt()&&on){if(on.cx===undefined){on.x=d.x;on.y=d.y;ogloszJa()}on.cx=d.x;on.cy=d.y}
  else if(d.k==='npc'&&api.gosc()&&Array.isArray(d.a))d.a.forEach((a,i)=>{const n=npc[i];if(n&&L1(a[0])&&L1(a[1])){n.sx=a[0];n.sy=a[1];if(a[2])n.mroz=Math.max(n.mroz,.4);else if(n.mroz>.1&&n.mroz<4.5)n.mroz=0}});
  if(d.k==='npc'&&api.gosc()&&Array.isArray(d.w))wrogowie=d.w.slice(0,12).filter(a=>Array.isArray(a)&&Object.hasOwn(POTWORY,a[1])&&[a[0],a[2],a[3],a[4]].every(L1)).map(([id,r,x,y,hp])=>{const w=wrogowie.find(w=>w.id===id)||nowyWrog(id,r,x,y,hp);w.sx=x;w.sy=y;if(hp<w.hp)w.trafiony=performance.now()+350;w.hp=Math.max(0,Math.min(9,hp));return w});
  if(d.k==='kop'&&on&&Z.dobraKop(d))on.kop={p:d.p,px:on.kop?on.kop.x:d.x,x:d.x,y:d.y,t:performance.now()};
  if(d.k==='potwory'&&!api.gosc()&&typeof d.wl==='boolean'){g.potwory=d.wl;api.rozglos()}
  if(d.k==='cios'&&!api.gosc()){const w=wrogowie.find(w=>w.id===d.id);if(w&&[1,2,3].includes(d.ile))cios(w,d.ile,od)}
  else if(d.k==='walka'){const w=wrogowie.find(w=>w.id===d.id);if(w)w.walka=9}
  else if(d.k==='padl'&&api.gosc()&&pkt()&&Object.hasOwn(POTWORY,d.r))padl(d);
  if(d.k==='moc'&&pkt()&&MOCE.some(m=>m.id===d.m)&&(d.m==='teleport'||L1(d.kx)&&L1(d.ky)&&Math.hypot(d.kx,d.ky)<1.01)){if(d.m==='teleport'&&on){on.x=on.cx=d.x;on.y=on.cy=d.y}wykonaj(d,od)}
  else if(d.k==='najem'&&d.do===api.ja()&&P.dom&&P.dom.cena&&goscDomu()<0){P.monety+=P.dom.cena;P.dom.gosc={nr:od,do:Date.now()+DOBA};zapisz();zadania();ogloszJa();napis(ja.x,ja.y-1.7,`${api.nick(od)} wynajmuje Twój dom, +${P.dom.cena} 🪙`)}
  else if(d.k==='traf'&&!api.gosc()&&typeof d.id==='string'&&M.rzeczy.some(q=>q.id===d.id&&q.twardy)&&!g.zniszczone[d.id]){g.zniszczone[d.id]=Date.now();api.rozglos()}
  else if(d.k==='ja'&&Array.isArray(d.slowa)&&L1(d.xp)){if(!on)return;if(L1(d.dom)){on.dom=Math.max(-1,Math.min(999,d.dom|0));on.meble=Array.isArray(d.meble)?d.meble.slice(0,30).filter(dobryMebel):null;on.barwa=(d.barwa|0)%BARWY.length;on.lok=typeof d.lok==='string'&&Object.hasOwn(LOKATORZY,d.lok)?d.lok:null;on.cena=Math.max(0,Math.min(50,d.cena|0));on.gosc=Number.isInteger(d.gosc)?d.gosc:-1;on.ogr=Z.dobryOgrod(d.ogr);on.roz=Z.dobreRoz(d.roz)}const s=d.slowa.filter(x=>typeof x==='string'&&Object.hasOwn(SLOWNIK,x));if(s.length!==on.slowa.length||d.xp!==on.xp){on.slowa=s;on.xp=d.xp;api.slowaOsoby(od,s);rysuj()}}
}
function stop(){if(ja&&P&&idGry){P.poz=[ja.x,ja.y,M.ziarno];zapisz()}cancelAnimationFrame(klatka);klatka=0;idGry=null;kl.clear();if(P)zamknijOkno();otwarte=false;inni={};$('swOkno').hidden=true;P=null}
/* plansza Memory w świecie rośnie z poziomem */
const plansza=()=>{const lv=P?Math.max(poziom(),1+Math.floor(najXp()/30)):1;return[[1,4,4],[3,5,4],[5,6,4],[7,6,5],[10,6,6],[13,7,6],[16,8,6],[20,8,8]].filter(q=>q[0]<=lv).pop().slice(1)};
/* muzyka zależy od tego, co robi gracz */
function nastroj(){const o=$('swOkno');return !otwarte?(P&&ciemno()?'noc':'swiat'):o.classList.contains('karty')?'karty':o.querySelector('.zyWidok')?'kopalnia':o.querySelector('.swPotwor')?'walka':o.querySelector('.swLiny')?'sznurki':P&&ciemno()?'noc':'swiat'}
return {nowa,tik(){},rysuj,uloz,stop,odbierz,plansza,ciemno,nastroj,postac:i=>twarz(mojSq(i)),grafika(wl){grafikaWl=wl;wolne=probki=0;startSwiatla=performance.now();if(silnik)silnik.skala=1},potwory(wl){if(api.gosc())wyslij({k:'potwory',wl});else{G().potwory=wl;api.rozglos()}},slowa:g=>(g===api.ja()?P?P.slowa:[]:inni[g]?inni[g].slowa:[]).map(wpisz)};
};
