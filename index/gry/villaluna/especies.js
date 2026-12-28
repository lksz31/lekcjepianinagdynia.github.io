/* Gatunki drzew suchej wyspy (życzenie OP: „więcej […] gatunki drzew […] jest to gra językowa więc musi być dużo tego”): dąb ostrolistny, topola biała,
   pinia, szarańczyn i drzewo truskawkowe. Każdy rośnie tam, gdzie rósłby naprawdę: topole przy wodzie, pinie wyżej, szarańczyny przy polach.
   Cyprysy stoją w grze od początku (silnik.js, cementerio.js).
   Wzór drzewa to dwie siatki, tak jak u sosny, dębu i brzozy: drewno i liście. Liście mają własny rysunek, ale program na karcie ten sam co reszta.
   Losowość jest własna: ani jedno losowanie nie idzie ze wspólnego R, więc świat, który stał wcześniej, się nie przesuwa.
   Numery (rodz) 3–5 zajmują w dal.js oliwka i kępy, dlatego nowe zaczynają się od 6. Nowy gatunek: wpis w GAT, kafel w dal.js, słowa w SLOWA_ESPECIES. */
import {THREE,V,rng,gl,kl,w,macierz,daj,grupa,scena,dotyk,odDrogi,przeszkody,domy,DROGI,odLinii} from './silnik.js';
import {CUDZE,czyjaZiemia} from './dzialka.js';
import {zawczasu} from './zawczasu.js';
const {sin,cos,PI,hypot,min,max,abs,sqrt,floor,cbrt}=Math;

/* ---------- rysunek liści: gałązka na przezroczystym tle, 256 × 256 ---------- */
const MAL={
  encina(g,r,lisc){for(let i=0;i<58;i++)lisc(18,(x,y,k)=>{const d=26+r()*15,s=9+r()*4,sp=r()<.20;zab(g,x,y,k,d,s,sp?['#8b9478','#a8b092']:[['#2f4122','#546b37'],['#3a4d2a','#647a42'],['#283819','#485c2f']][r()*3|0])})},
  alamo(g,r,lisc){for(let i=0;i<46;i++)lisc(20,(x,y,k)=>{const d=27+r()*14,bi=r()<.28;klon(g,x,y,k,d,bi?['#c3ccb8','#eef2e8']:[['#456a30','#7a9c50'],['#527a3a','#8cae60'],['#3b5c29','#688a45']][r()*3|0])})},
  pino(g,r){for(let i=0;i<150;i++){const k=-PI/2+(r()-.5)*2.5,x=128+(r()-.5)*70,y=188-r()*46,d=66+r()*56,l=['#46682c','#5c8238','#74994a','#38561f','#86aa58'][r()*5|0];g.strokeStyle=l;g.lineWidth=2.2+r()*1.8;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+cos(k)*d*.5,y+sin(k)*d*.55,x+cos(k)*d,y+sin(k)*d+6);g.stroke()}},
  algarrobo(g,r,lisc){for(let i=0;i<15;i++)lisc(8,(x,y,k)=>{const L=66+r()*24,m=r()<.16,K=m?['#6d8a3c','#a0b860']:[['#233b1d','#456a33'],['#2c4824','#557b3d'],['#1d3218','#3b5c2c']][r()*3|0];g.strokeStyle='#6e4a34';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+cos(k)*L,y+sin(k)*L);g.stroke();for(let j=0;j<4;j++)for(const e of[-1,1]){const u=.24+j*.25;owal(g,x+cos(k)*L*u,y+sin(k)*L*u,k+e*1.15,23+r()*6,9.5+r()*2,K)}})},
  madrono(g,r,lisc){for(let i=0;i<50;i++)lisc(17,(x,y,k)=>{const d=36+r()*18,m=r()<.13;g.strokeStyle='#a4513a';g.lineWidth=2.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+cos(k)*8,y+sin(k)*8);g.stroke();owal(g,x+cos(k)*6,y+sin(k)*6,k,d,7.5+r()*3,m?['#8a9c40','#b8c468']:[['#355a28','#6a9244'],['#406a30','#7ba452'],['#2b4a20','#567a38']][r()*3|0])});
    /* owoce dojrzewają prawie rok: latem na jednym drzewie są zielone, żółte i czerwone */for(let i=0;i<4;i++){const x=84+r()*92,y=84+r()*84,R=8.5+r()*2.5,q=g.createRadialGradient(x-3,y-4,1,x,y,R),K=[['#f6c04a','#d8862a'],['#ef7a3a','#bf3a22'],['#e85038','#9c2018'],['#d8d068','#a0a03c']][i];q.addColorStop(0,K[0]);q.addColorStop(1,K[1]);g.fillStyle=q;g.beginPath();g.arc(x,y,R,0,7);g.fill();g.fillStyle='#ffffff38';for(let j=0;j<9;j++){const a=r()*6.283,o=r()*R*.75;g.beginPath();g.arc(x+cos(a)*o,y+sin(a)*o,1.2,0,7);g.fill()}}}};
function przejscie(g,s,K){const q=g.createLinearGradient(0,-s,0,s);q.addColorStop(0,K[0]);q.addColorStop(.5,K[1]);q.addColorStop(1,K[0]);return q}
const nerw=(g,d)=>{g.strokeStyle='#ffffff34';g.lineWidth=1.1;g.beginPath();g.moveTo(2,0);g.lineTo(d*.92,0);g.stroke()};
function owal(g,x,y,k,d,s,K){g.save();g.translate(x,y);g.rotate(k);g.fillStyle=przejscie(g,s,K);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(d*.25,-s*1.25,d*.85,-s*1.1,d,0);g.bezierCurveTo(d*.85,s*1.1,d*.25,s*1.25,0,0);g.fill();nerw(g,d);g.restore()}
/* liść z kolcami na brzegu */
function zab(g,x,y,k,d,s,K){g.save();g.translate(x,y);g.rotate(k);g.fillStyle=przejscie(g,s,K);g.beginPath();g.moveTo(0,0);const N=5;for(const e of[-1,1])for(let j=0;j<N;j++){const i=e<0?j:N-1-j,u=(i+.5)/N,h=s*sin(u*2.9+.12)*e;if(e<0){g.lineTo(d*(u-.09),h*.72);g.lineTo(d*(u+.07),h*1.22)}else{if(!j)g.lineTo(d,0);g.lineTo(d*(u+.07),h*1.22);g.lineTo(d*(u-.09),h*.72)}}g.closePath();g.fill();nerw(g,d);g.restore()}
/* liść topoli białej: kilka tępych klap na długim ogonku */
function klon(g,x,y,k,d,K){g.save();g.translate(x,y);g.rotate(k);g.strokeStyle='#8c9468';g.lineWidth=1.8;g.beginPath();g.moveTo(0,0);g.lineTo(d*.45,0);g.stroke();g.translate(d*.4,0);g.fillStyle=przejscie(g,d*.5,K);g.beginPath();g.moveTo(0,0);for(const [a,b] of[[.10,-.34],[.30,-.52],[.42,-.30],[.70,-.36],[.72,-.14],[1,0],[.72,.14],[.70,.36],[.42,.30],[.30,.52],[.10,.34]])g.lineTo(d*a,d*b);g.closePath();g.fill();nerw(g,d*.9);g.restore()}
function rysunek(n){const N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),r=rng(n.length*911+7);g.lineCap=g.lineJoin='round';
  if(n!=='pino')for(let b=0;b<5;b++){const k=-PI/2+(b-2)*.52;g.strokeStyle=n==='madrono'?'#8a4a34':'#5c4c38';g.lineWidth=2.4;g.beginPath();g.moveTo(128,218);g.quadraticCurveTo(128+cos(k)*36,176,128+cos(k)*92,180+sin(k)*112);g.stroke()}
  MAL[n](g,r,(brzeg,f)=>{const k=-PI/2+(r()-.5)*2.7,q=sqrt(r())*88;f(128+cos(k)*q,180+sin(k)*q*1.2,k+(r()-.5)*1.7)});
  /* barwa rozlana pod przezroczystością: z daleka brzegi liści nie ciemnieją */const o=document.createElement('canvas');o.width=o.height=N;const h=o.getContext('2d');h.fillStyle={encina:'#3a4d2a',alamo:'#6d8c4a',pino:'#46682c',algarrobo:'#2c4824',madrono:'#406a30'}[n];h.globalAlpha=.012;h.fillRect(0,0,N,N);h.globalAlpha=1;h.drawImage(c,0,0);
  const t=new THREE.CanvasTexture(o);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}

/* ---------- drewno i korona ---------- */
/* gałąź: gładka, zwężająca się rura przez podane punkty */
let drewno='kora';/* topola ma korę gładką i białą, a wspólny rysunek kory jest brunatny */
function rura(pk,r0,r1,kol,bok=7){const K=new THREE.CatmullRomCurve3(pk),n=max(3,pk.length*2-1),g=new THREE.TubeGeometry(K,n,1,bok),p=g.attributes.position,u=g.attributes.uv,q=V(),L=K.getLength();for(let i=0;i<=n;i++){K.getPointAt(i/n,q);const R=r0+(r1-r0)*(i/n);for(let j=0;j<=bok;j++){const a=i*(bok+1)+j;p.setXYZ(a,q.x+(p.getX(a)-q.x)*R,q.y+(p.getY(a)-q.y)*R,q.z+(p.getZ(a)-q.z)*R);u.setXY(a,j/bok,i/n*L*.45)}}daj(drewno,g,0,0,0,0,0,0,kol)}
/* miękko wygięta droga z a do b; o ile metrów odchyla się od prostej */
const luk=(r,a,b,o,n=3)=>{const l=[a];for(let i=1;i<n;i++)l.push(a.clone().lerp(b,i/n).add(V((r()-.5)*o,(r()-.3)*o*.6,(r()-.5)*o)));l.push(b);return l};
/* kępa liści wokół końca gałęzi; so – środek całej korony: liście od środka i od spodu są ciemniejsze, a światło układa się po całej koronie */
function kepa(l,r,c,a,b,ile,s,so,barwa=(j,r)=>[j,j,j*(.92+r()*.12)]){for(let i=0;i<ile;i++){const f=r()*6.283,u=r()*2-1,q=sqrt(1-u*u),R=.45+.57*cbrt(r()),n=V(q*cos(f),u,q*sin(f)),p=V(c.x+n.x*a*R,c.y+n.y*b*R,c.z+n.z*a*R),z=p.clone().sub(so).normalize();n.multiplyScalar(.55).addScaledVector(z,.6);n.y+=.22;n.normalize();
  l.push([p,n,s*(dotyk?1.18:1)*(.75+r()*.5),barwa((.60+.40*gl(-.9,.5,u))*(.66+.34*gl(.5,1,R))*(.80+.20*gl(-.5,.5,z.y))*(.86+r()*.3),r)])}}
/* na dotyku kęp jest mniej, za to są większe, więc korona zostaje pełna */const ile=n=>dotyk?Math.round(n*.68):n;
const DRZEWO={
  /* dąb ostrolistny: krótki szary pień, szeroka, ciemna, gęsta korona */
  encina:{sila:'sosna',buduj(r,L){const k0=V(.10,1.45,-.06),so=V(0,2.7,0),K=0x85796c;rura([V(0,-.15,0),V(-.05,.6,.04),k0],.30,.23,K,9);for(let i=0;i<5;i++){const a=i*1.257+r()*.5,q=1.15+r()*.55,b=V(sin(a)*q,2.75+r()*.75,cos(a)*q);rura(luk(r,k0,b,.35),.15,.055,K);kepa(L,r,b,1.05,.74,ile(23),1.02,so);for(const e of[-1,1]){const c=V(sin(a+e*.52)*(q+.55),b.y-.15+r()*.45,cos(a+e*.52)*(q+.55));if(e<0||i%2)rura(luk(r,b.clone().lerp(k0,.35),c,.2,2),.06,.022,K,5);kepa(L,r,c,.72,.52,ile(7),.94,so)}}
    rura(luk(r,k0,V(.1,3.7,.05),.3),.14,.05,K);kepa(L,r,V(.1,3.75,.05),1.2,.62,ile(26),1.02,so)}},
  /* topola biała: wysoki jasny pień z ciemnymi rysami, gałęzie w górę, liście od spodu białe */
  alamo:{sila:'dab',buduj(r,L){const K=0xc9c5b8,pk=[V(0,-.15,0),V(.10,1.6,.05),V(-.06,3.6,.12),V(.08,5.8,-.02),V(0,8.2,.05)],C=new THREE.CatmullRomCurve3(pk),so=V(0,5.4,0),bar=(j,r)=>r()<.22?[j*1.14,j*1.16,j*1.12]:[j,j,j*.96];rura(pk,.21,.035,K,9);
    for(let i=0;i<13;i++){const y=.5+r()*3.6,a=r()*6.283,R=.215-.021*y,c=C.getPoint(kl((y+.15)/8.35));w(macierz(c.x+sin(a)*(R-.012),y,c.z+cos(a)*(R-.012),a),()=>daj(drewno,new THREE.SphereGeometry(1,7,5).scale(.05+r()*.05,.022+r()*.02,.024),0,0,0,0,0,0,0x3a342e))}
    for(let i=0;i<13;i++){const u=i/12,y=1.9+u*5.3,a=i*2.4+r()*.5,q=(.55+1.0*sin(PI*(.18+u*.74)))*(.8+r()*.4),c=C.getPoint((y+.15)/8.35),b=V(c.x+sin(a)*q,y+.75+r()*.5,c.z+cos(a)*q);rura(luk(r,c,b,.18,2),.062-.03*u,.016,K,5);kepa(L,r,b,.60,.64,ile(10),.84,so,bar);kepa(L,r,c.clone().lerp(b,.5).add(V(0,.1,0)),.50,.50,ile(4),.78,so,bar)}
    kepa(L,r,V(0,8.3,.05),.42,.75,ile(10),.66,so,bar)}},
  /* pinia: długi rudy pień i płaski parasol na górze */
  pino:{sila:'sosna',buduj(r,L){const K=0xc08e6c,k0=V(.30,4.7,.05),so=V(.3,4.6,0);rura([V(0,-.15,0),V(.02,1.5,.06),V(.20,3.2,-.05),k0],.25,.165,K,9);
    for(let i=0;i<8;i++){const a=i*.785+r()*.35,q=(i%2?1.35:2.05)+r()*.55,b=V(k0.x+sin(a)*q,6.75-.13*q*q+r()*.22,k0.z+cos(a)*q);rura([k0.clone().add(V(0,-.25*r(),0)),k0.clone().lerp(b,.45).add(V(0,.16,0)),b.clone().add(V(0,-.12,0))],.095,.032,K,6);kepa(L,r,b,1.0,.34,ile(15),1.02,so);const c=V(k0.x+sin(a+.4)*(q+.45),b.y-.12+r()*.12,k0.z+cos(a+.4)*(q+.45));kepa(L,r,c,.58,.22,ile(5),.90,so)}
    kepa(L,r,V(k0.x,6.95,k0.z),1.3,.32,ile(24),1.02,so);
    /* szyszki siedzą na końcach gałęzi */for(let i=0;i<7;i++){const a=r()*6.283,q=1.1+r()*1.6;daj('kora',new THREE.SphereGeometry(.07,7,6).scale(1,1.3,1),k0.x+sin(a)*q,6.25-.13*q*q+r()*.1,k0.z+cos(a)*q,0,r(),0,0x9a6a44)}}},
  /* szarańczyn: kilka krzywych pni, szeroka, ciemna korona nisko nad ziemią, w niej długie strąki */
  algarrobo:{sila:'sosna',buduj(r,L){const K=0x7a6658,so=V(0,2.0,0),k=[];for(let i=0;i<3;i++){const a=i*2.1+.4,k0=V(sin(a)*.75,1.25+r()*.25,cos(a)*.75);rura([V(sin(a)*.10,-.15,cos(a)*.10),V(sin(a+.7)*.34,.55,cos(a+.7)*.34),k0],.24,.16,K,8);
      for(let j=0;j<3;j++){const b=a+(j-1)*.72+(r()-.5)*.3,q=1.55+r()*.7,h=j===1?3.15+r()*.4:2.35+r()*.5,e=V(sin(b)*(j===1?q*.6:q),h,cos(b)*(j===1?q*.6:q));rura(luk(r,k0,e,.4),.115,.04,K);k.push(e);kepa(L,r,e,.98,.66,ile(13),.84,so);const d=V(e.x*1.32,e.y-.45,e.z*1.32);kepa(L,r,d,.62,.46,ile(4),.76,so)}}
    kepa(L,r,V(0,3.55,0),1.05,.50,ile(16),.84,so);
    for(let i=0;i<26;i++){const e=k[i%9],a=r()*6.283,q=.35+r()*.6,d=.15+r()*.08;w(macierz(e.x*1.14+sin(a)*q,e.y-.62-r()*.18,e.z*1.14+cos(a)*q,r()*6,.12,r()*.3),()=>daj('kora',new THREE.CylinderGeometry(.013,.019,d,5).scale(1,1,.45),0,-d/2,0,0,0,0,i%4?0x5e3a28:0x8fa04e))}}},
  /* drzewo truskawkowe: cienkie rude pnie, z których złazi kora, luźna korona i kolorowe owoce */
  madrono:{sila:'dab',buduj(r,L){const so=V(0,2.4,0);for(let i=0;i<4;i++){const K=[0xd2714a,0xc05e3c,0xdc8258,0xb8583a][i],a=i*1.57+.3,q=.50+r()*.25,k0=V(sin(a)*q,1.45+r()*.35,cos(a)*q);rura([V(sin(a)*.07,-.15,cos(a)*.07),V(sin(a-.4)*.22,.7,cos(a-.4)*.22),k0],.085,.055,K,7);
      for(let j=0;j<3;j++){const b=a+(j-1)*.85,p=V(k0.x+sin(b)*(.45+r()*.35),k0.y+.55+r()*.75,k0.z+cos(b)*(.45+r()*.35));rura(luk(r,k0,p,.16,2),.042,.016,K,5);kepa(L,r,p,.56,.44,ile(9),.66,so)}
      /* szare płaty starej kory */for(let j=0;j<3;j++)w(macierz(sin(a-.2)*(.12+j*.08)+.05,.32+j*.33,cos(a-.2)*(.12+j*.08),a+j),()=>daj('kora',new THREE.SphereGeometry(.08,6,5).scale(.7,1.5,.7),0,0,0,0,0,0,0x9c8c7c))}
    kepa(L,r,V(0,3.0,0),.62,.42,ile(12),.60,so)}}};
const plat=new THREE.PlaneGeometry(1,1);plat.translate(0,.18,0);
export {rura,luk,kepa,material,owal,przejscie};/* z tych samych kawałków rosną wielkie drzewa: gigantes.js */
/* materiał liści: ten sam co u dawnych drzew (wiatr, światło pod słońce), tylko z innym rysunkiem */
function material(wz,t){let m0=null,g0=null;wz.traverse(c=>{if(c.isInstancedMesh){m0=c.material;g0=c.customDepthMaterial}});const m=m0.clone(),d=g0.clone();m.map=t;m.roughness=.86;m.onBeforeCompile=m0.onBeforeCompile;m.customProgramCacheKey=m0.customProgramCacheKey;d.map=t;return[m,d]}
function wzorD(n,nr,stare){const r=rng(3301+nr*97),D=DRZEWO[n],L=[],g=grupa(()=>{drewno=n==='alamo'?'kolor':'kora';D.buduj(r,L);drewno='kora'}),[mt,md]=material(stare[D.sila==='dab'?1:0],rysunek(n));
  /* drwa.js obcina gałęzie, skracając listę liści, więc kolejność ma być przemieszana */for(let i=L.length-1;i>0;i--){const j=floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]]}
  const m=new THREE.InstancedMesh(plat.clone(),mt,L.length),aN=new Float32Array(L.length*3),o=new THREE.Object3D(),k=new THREE.Color(),pl=n==='pino'?.8:2.4;
  L.forEach(([p,q,s,b],i)=>{o.position.copy(p);o.rotation.set((r()-.5)*(pl<1?1.1:1.5),r()*6.283,(r()-.5)*pl);o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix);aN.set([q.x,q.y,q.z],i*3);m.setColorAt(i,k.setRGB(...b))});
  m.geometry.setAttribute('aN',new THREE.InstancedBufferAttribute(aN,3));m.castShadow=m.receiveShadow=true;m.customDepthMaterial=md;g.add(m);return g}

/* ---------- gatunki: numer, nazwa, wysokość korony i pnia do oglądania, barwa kłody i gałęzi, kwestie ---------- */
/* kor: środek i promień korony; zd: co mówi do siebie osoba grająca; na: [słowo, znaczenie, wysokość, promień, zdanie] – coś na samym drzewie;
   pod: [słowo, znaczenie, zdanie] – to, co leży pod drzewem */
export const GAT={
  6:{n:'encina',es:'la encina',pl:'dąb ostrolistny',kor:[3,1.7],kora:0x9c9084,gal:0x857a6c,li:'dab',zd:'La encina no pierde las hojas en invierno.',na:['la espina','kolec, cierń',1.75,.34,'Las hojas de abajo pinchan. Las de arriba, no.'],pod:['la bellota','żołądź','De esta bellota puede salir un árbol enorme.']},
  7:{n:'alamo',es:'el álamo',pl:'topola biała',kor:[5.6,1.6],kora:0xe6e2d6,gal:0xd2ccbe,li:'dab',zd:'El álamo siempre crece cerca del agua.',pod:['el envés','spodnia strona (liścia, tkaniny)','El envés de la hoja es blanco, como de tela.']},
  8:{n:'pino',es:'el pino piñonero',pl:'pinia',kor:[6.4,1.7],kora:0xc09070,gal:0x9a7454,li:'sosna',zd:'El pino piñonero parece un paraguas abierto.',pod:['el piñón','orzeszek pinii','El piñón duerme dentro de la piña, con cáscara y todo.']},
  9:{n:'algarrobo',es:'el algarrobo',pl:'szarańczyn, drzewo chleba świętojańskiego',kor:[2.7,1.7],kora:0x8c7868,gal:0x7a6858,li:'dab',zd:'Debajo del algarrobo siempre hay sombra.',pod:['la algarroba','strąk szarańczynu, chleb świętojański','La algarroba huele un poco a chocolate.']},
  10:{n:'madrono',es:'el madroño',pl:'drzewo truskawkowe',kor:[2.5,1.0],kora:0xc87858,gal:0xb4644a,li:'dab',zd:'La corteza del madroño parece quemada por el sol.',pod:['el fruto','owoc (na drzewie lub krzewie)','El fruto tarda casi un año en ponerse rojo.']}};
export const nowy=d=>d.rodz>5;
/* dopisuje nowe wzory do listy ze swiat.js; stare są potrzebne tylko ze względu na materiał liści */
export const gatunki=l=>{for(const i in GAT)l[i]=wzorD(GAT[i].n,+i,l);return l};

/* ---------- gdzie rosną: [rodzaj, ile sztuk, odstęp, prostokąty x0, x1, z0, z1, warunek] ---------- */
export function miejsca({wolne,zajete,ziemia,stromo,woda,DRZEWA}){
  const r=rng(51983),l=[],
    /* tu mogą stanąć domy albo trwa budowa skarpy */ZLE=[[-31,8],[-34,23],[-22,95],[34,-6],[61,0],[39,58],[136,56],[159,-36],[178,-12],[152,34],[131,87],[-39,84],[-39,94],[-39,104]],
    zle=(x,z)=>ZLE.some(([a,b])=>hypot(a-x,b-z)<13)||x>52&&x<98&&z>-58&&z<35||CUDZE.some(c=>hypot(c[0]-x,c[1]-z)<c[2]+2.5),
    ok=(x,z,o)=>wolne(x,z,3.4)&&!zajete(x,z)&&ziemia(x,z)>0&&!zle(x,z)&&!DRZEWA.some(d=>hypot(d.x-x,d.z-z)<max(4,o*.62))&&!l.some(q=>hypot(q[0]-x,q[1]-z)<o)&&!domy.some(d=>hypot(d.x-x,d.z-z)<d.r+5)&&!przeszkody.some(p=>p.x!==undefined&&hypot(p.x-x,p.z-z)<(p.r||.3)+2),
    nadWoda=(x,z)=>{const d=woda(x,z);return d>1.9&&d<6.5};
  for(const [t,n,o,pola,war] of[
    [7,16,4.6,[[-112,-60,2,104],[0,72,56,116],[112,150,74,104]],nadWoda],
    [8,13,8,[[-142,-100,-44,22],[-62,62,112,158],[164,212,18,132]],(x,z)=>ziemia(x,z)>6],
    [6,16,7.5,[[-130,-78,-50,-4],[-24,24,108,146],[128,176,74,122],[20,52,36,54],[-66,-36,-44,-8]],(x,z)=>woda(x,z)>7],
    [9,8,9.5,[[-72,-52,46,92],[-32,-4,60,86],[124,172,42,86],[-90,-66,-22,2],[26,52,36,54]],(x,z)=>woda(x,z)>5],
    [10,12,5,[[-84,-46,92,136],[100,132,88,142],[156,202,58,122],[-20,30,112,138]],(x,z)=>stromo(x,z)>.10&&woda(x,z)>4]]){
    const N=dotyk?Math.round(n*.55):n,P=pola.map(([a,b,c,d])=>(b-a)*(d-c));for(let i=0,p=0;i<N&&p<5000;p++){/* po kolei na każdym polu, żeby gatunek było widać w kilku stronach wsi */const [a,b,c,d]=pola[i%pola.length],x=a+r()*(b-a),z=c+r()*(d-c);if(p%900===899){pola.push(pola.shift());continue}
      /* przede wszystkim tam, gdzie się chodzi */if(odDrogi(x,z)>24&&p%900<600||!war(x,z)||!ok(x,z,o))continue;l.push([x,z,t]);i++}}
  return l}

/* ---------- to, co leży pod drzewem: jedna siatka na gatunek, powielana tylko w pobliżu ---------- */
const lisc=(x,z,k,d,s,kol,y=.012)=>daj('kolor',new THREE.CircleGeometry(1,6).scale(d,s,1).rotateX(-PI/2),x,y,z,k,(k%.5)-.25,0,kol);
const kul=(a,b,c,x,y,z,ry,rx,kol)=>daj('kolor',new THREE.SphereGeometry(1,8,6).scale(a,b,c),x,y,z,ry,rx,0,kol);
const SCIOLKA={
  encina(r){for(let i=0;i<22;i++)lisc((r()-.5)*1.1,(r()-.5)*1.1,r()*6,.045,.022,[0x8a7a50,0x6e6240,0x9c9468,0x5c5a38][i%4]);for(let i=0;i<7;i++){const x=(r()-.5)*.7,z=(r()-.5)*.7,k=r()*6;kul(.015,.026,.015,x,.018,z,k,1.4,i%3?0x9c6a34:0x7c5228);kul(.0175,.011,.0175,x+sin(k)*-.02,.018,z+cos(k)*-.02,k,1.4,0xa89878)}},
  alamo(r){for(let i=0;i<30;i++)lisc((r()-.5)*1.5,(r()-.5)*1.5,r()*6,.052,.042,i%3?0xe4e8dc:[0x9aa858,0xc8b860][i%2],.012+r()*.012);for(let i=0;i<9;i++)kul(.028,.014,.024,(r()-.5)*1.4,.014,(r()-.5)*1.4,r()*6,0,0xf6f4ee)},
  pino(r){for(let i=0;i<3;i++){const x=(r()-.5)*.8,z=(r()-.5)*.8;for(let j=0;j<26;j++){const u=j/26,a=j*2.4,q=.062*sin(PI*(.16+u*.76));kul(.021,.009,.017,x+sin(a)*q,.012+u*.105,z+cos(a)*q,a,-.5,j%2?0xa87446:0x8a5a34)}}
    for(let i=0;i<14;i++)kul(.009,.009,.017,(r()-.5)*.9,.010,(r()-.5)*.9,r()*6,0,i%3?0x6a4a38:0xf0e2c0);for(let i=0;i<34;i++)daj('kolor',new THREE.PlaneGeometry(.13,.004).rotateX(-PI/2),(r()-.5)*1.4,.009,(r()-.5)*1.4,r()*6,0,0,0xb8864e)},
  algarrobo(r){for(let i=0;i<11;i++){const x=(r()-.5)*1.1,z=(r()-.5)*1.1,k=r()*6,z0=(r()-.5)*.5;w(macierz(x,.014,z,k),()=>{for(let j=0;j<5;j++)kul(.022,.009,.014,(j-2)*.034,0,(j-2)**2*.006*z0*4,0,0,i%4?0x4e2e20:0x6c4630)})}for(let i=0;i<12;i++)lisc((r()-.5)*1.2,(r()-.5)*1.2,r()*6,.036,.024,[0x7c6a3a,0x5e6a34][i%2])},
  madrono(r){for(let i=0;i<9;i++)kul(.021,.020,.021,(r()-.5)*.9,.020,(r()-.5)*.9,0,0,[0xd8402a,0xe8862e,0xecbc3e][i%3]);for(let i=0;i<14;i++)lisc((r()-.5)*1.1,(r()-.5)*1.1,r()*6,.062,.020,[0xa85a36,0x8a7038,0xc07048][i%3],.012+r()*.02)}};
/* ---------- pytania do mieszkańców: dopiero gdy osoba grająca zna już to drzewo ---------- */
const PYTANIA={maria:['el algarrobo','¿Para qué sirve la algarroba?','Do czego służy ten strąk?','Para las vacas: con ella comen calladas, que ya es mucho.','Dla krów: jedzą go w ciszy, a to już dużo.'],
  paco:['el pino piñonero','¿Qué haces con los piñones?','Co robisz z orzeszkami pinii?','Yo se los pongo a los bollos y Nico se los quita.','Ja daję je na bułeczki, a Nico je zdejmuje.'],
  pedro:['la encina','¿Qué madera es la más dura?','Które drewno jest najtwardsze?','La de encina: por cada silla me come una sierra.','Dębu ostrolistnego: na każde krzesło zjada mi jedną piłę.'],
  nico:['el álamo','¿Dónde crecen los álamos?','Gdzie rosną topole?','Donde hay agua, y si oyes aplausos y no hay nadie, es un álamo.','Tam, gdzie jest woda, a jak słychać oklaski i nikogo nie ma, to topola.'],
  luz:['el madroño','¿Se come el fruto del madroño?','Czy owoce drzewa truskawkowego się je?','Sí, pero pocos, que luego me salen las velas torcidas.','Tak, ale mało, bo potem świece wychodzą mi krzywe.']};

export function stworzEspecies({ja,S,P,W,gosc,poznaj,zna,doSiebie,tnij,mow}){
  let l=null,t=9,im={},blisko=[];const m=new THREE.Matrix4(),q=new THREE.Quaternion(),s=V(1,1,1),p=V(),OY=V(0,1,0),wz={},wzor=k=>wz[k]??=grupa(()=>SCIOLKA[GAT[k].n](rng(700+ +k)));
  zawczasu('especies',()=>Object.keys(GAT).map(k=>()=>void wzor(k)));
  const jest=d=>!(d.id in(S().ciete||{})),hacha=()=>P.narz.includes('hacha');
  /* ściółka leży od strony wschodniej albo północnej, tuż za pniem */
  const spis=()=>W.DRZEWA.filter(nowy).map(d=>{const a=d.k+1,o=.62*d.s+.55,x=d.x+sin(a)*o,z=d.z+cos(a)*o;return{d,G:GAT[d.rodz],x,z,y:W.ziemia(x,z)+.012,nx:(W.ziemia(x-.4,z)-W.ziemia(x+.4,z))/.8,nz:(W.ziemia(x,z-.4)-W.ziemia(x,z+.4))/.8}});
  const siatka=k=>im[k]??=(()=>{const L=[];wzor(k).traverse(c=>{if(!c.isMesh)return;const I=new THREE.InstancedMesh(c.geometry,c.material,max(1,l.filter(o=>o.d.rodz==k).length));I.boundingSphere=new THREE.Sphere();I.receiveShadow=true;I.count=0;scena.add(I);L.push(I)});return L})();
  return{lista:()=>l,
    /* stary zapis: jeśli nowe drzewo wypadło na czyjejś działce, od razu uchodzi za ścięte; sprawdza się to raz */
    ustaw(){if(gosc()||S().esp)return;S().esp=1;for(const d of W.DRZEWA)if(nowy(d)&&czyjaZiemia(S(),d))S().ciete[d.id]=S().dz},
    tyk(dt){if((t+=dt)<.5||!W.DRZEWA.length)return;t=0;if(!l){l=spis()}blisko=[];const N={};if(!ja.jask)for(const o of l){const d=hypot(o.d.x-ja.x,o.d.z-ja.z);if(d>26||!jest(o.d))continue;blisko.push(o);if(d<22)(N[o.d.rodz]??=[]).push(o)}
      for(const k in GAT){const n=N[k];if(!n){if(im[k])for(const I of im[k]){I.count=0;I.visible=false}continue}for(const I of siatka(k)){let x=0,y=0,z=0,R=0;n.forEach((o,j)=>{q.setFromUnitVectors(OY,p.set(o.nx,1,o.nz).normalize());I.setMatrixAt(j,m.compose(p.set(o.x,o.y,o.z),q,s));x+=o.x/n.length;y+=o.y/n.length;z+=o.z/n.length});for(const o of n)R=max(R,hypot(o.x-x,o.y-y,o.z-z));I.boundingSphere.center.set(x,y,z);I.boundingSphere.radius=R+1.4;I.count=n.length;I.visible=true;I.instanceMatrix.needsUpdate=true}}},
    oferty(daje,patrzy,of){if(ja.jask)return;for(const o of blisko){const {d,G}=o,od=hypot(d.x-ja.x,d.z-ja.z);
        /* nazwa zamiast ogólnego „el árbol”; z siekierą można je tak samo ściąć */
        /* z daleka działa tylko dotknięcie palcem albo myszą */daje(patrzy(d.x,(od<4?ja.y:W.ziemia(d.x,d.z))+1.1,d.z,3.3,.5,[1,3.2,1])*.93,()=>{const k=of(G.es,G.pl,hacha()?'Corta':'Mira',()=>{poznaj(G.es,G.pl);if(hacha())tnij(d);else doSiebie(G.zd)},()=>hacha()&&jest(d));if(!hacha()&&zna(G.es))k.cicho=1;return k});
        if(od>5)continue;if(G.na){const a=d.k+.6,[es,pl,h,R,zd]=G.na;daje(patrzy(d.x+sin(a)*1.5*d.s,W.ziemia(d.x,d.z)+h*d.s,d.z+cos(a)*1.5*d.s,2.4,.3,[.1,.1,R])*.92,()=>{const k=of(es,pl,'Mira',()=>{poznaj(es,pl);doSiebie(zd)});if(zna(es))k.cicho=1;return k})}
        {const [es,pl,zd]=G.pod;daje(patrzy(o.x,o.y+.04,o.z,2.5,.34,[.06,.10,.34])*.94,()=>{const k=of(es,pl,'Mira',()=>{poznaj(es,pl);doSiebie(zd)});if(zna(es))k.cicho=1;return k})}}},
    cele(){if(ja.jask)return[];return blisko.filter(o=>hypot(o.x-ja.x,o.z-ja.z)<12).map(o=>({es:o.G.pod[0],pl:o.G.pod[1],p:V(o.x,o.y+.04,o.z),r:.26,zyje:1,dal:9}))},
    opcje(id){const a=PYTANIA[id];return a&&zna(a[0])?[{es:a[1],pl:a[2],f:()=>mow(id,a[3],a[4])}]:[]}}}
