/* Podwórko młynarzy i ich dzień: klepisko, snopy, stóg, pranie, huśtawka, poletko pszenicy, a do tego wóz,
   którym Benito co drugi dzień zjeżdża z mąką do Paca i wraca z pszenicą. Dom i rodzina są w familia.js, młyn w molino.js. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {kij,obrecz,MIEJSCE} from './obejscia.js';
import {worekG} from './izby.js';
import {MLYN} from './molino.js';
import {wozek,poloz,dloniePrzyWozie,DL,KOLO} from './woz.js';
import {ZAJECIA,przyMiejscu} from './zajecia.js';
import {OMIJAJ} from './chodzenie.js';
const {THREE,V,w,tu,macierz,daj,klocek,decha,walec,toczony,grupa,rng,przeszkoda,przeszkody,cele,scena}=X,{sin,cos,PI,abs,min,max,hypot,atan2}=Math;
const r=rng(2261),kul=(q,a=1,b=1,c=1,n=12)=>new THREE.SphereGeometry(q,n,max(5,n*.7|0)).scale(a,b,c),odc=(k,o=.1)=>new THREE.Color(k).multiplyScalar(1-o+r()*o*2);
const SL=(l,dal)=>{for(const [es,pl,x,y,z,q] of l){const p=V(x,y,z).applyMatrix4(tu());cele.push({es,pl,p,q:p,r:q,...(dal?{dal,drobne:1}:{})})}};
const miejsce=(n,x,z,k)=>{MIEJSCE[n]={x,z,k,y:0};X.WYDEPTANE.push([x,z,1.2])};
/* postoje wozu: gdzie staje ten, kto ciągnie; s – jak stamtąd wyjeżdża, e – jak tam podjeżdża */
const P_=l=>l.map(([x,z])=>({x,z}));
export const PARK={mlyn:{x:146.6,z:66.95,k:2.91,s:P_([[146.35,66.15],[145.4,66.15],[144.55,67.5],[143.3,69.7],[140.6,71.4],[137.4,70.1]]),e:P_([[137.4,70.1],[140.8,71.9],[144.0,71.7],[145.7,70.4]])},
  paco:{x:6.2,z:6.9,k:PI/2,s:P_([[7.1,7.3],[7.2,8.7],[6.6,10.1],[5.2,11.5],[2.9,13.6]]),e:P_([[2.5,13.4],[2.4,9.2],[3.4,7.3]])}};
for(const p of [PARK.mlyn,PARK.paco]){OMIJAJ.push([p.x-sin(p.k)*DL,p.z-cos(p.k)*DL,.52],[p.x-sin(p.k)*DL*.45,p.z-cos(p.k)*DL*.45,.12])}
const ERA={x:142.7,z:76.4};

/* snop: związany w pasie pęk słomy z kłosami u góry */
function snop(x,z,ry,s=1,rx=0){w(macierz(x,W.ziemia(x,z),z,ry,rx,0,s),()=>{for(let i=0;i<34;i++){const a=i*2.4,q=.20*Math.sqrt((i+.5)/34),X0=sin(a)*q,Z0=cos(a)*q,g=1.35+r()*.5,h=.98+r()*.12,k=odc(0xdcb35a,.14);kij(X0*1.15,0,Z0*1.15,X0*.62,h*.5,Z0*.62,.009,k,'kolor',.007);kij(X0*.62,h*.5,Z0*.62,X0*g*1.4,h,Z0*g*1.4,.007,k,'kolor',.004);if(i%2)daj('kolor',kul(.018,1,3.2,1,6),X0*g*1.42,h+.045,Z0*g*1.42,a,q*1.2,0,odc(0xe2bc62,.1))}
  daj('kolor',obrecz(.128,.020,18).rotateX(PI/2),0,.50,0,0,.08,0,0xb98a3a)})}
/* klepisko z płaskich kamieni: tu się młóci i wieje zboże */
function klepisko(){const {x,z}=ERA;w(macierz(x,W.ziemia(x,z),z),()=>{
  daj('kolor',walec(2.92,3.0,.05,48),0,.004,0,0,0,0,0xb39a72);for(let q=0,n=1;q<8;q++,n=q*7)for(let i=0;i<n;i++){const a=(i+(q%2)*.5)/n*2*PI,R=q*.375,g=.165+r()*.03;daj('kolor',walec(g*.94,g,.035,6+(i+q)%2),sin(a)*R,.036+r()*.006,cos(a)*R,a+r(),(r()-.5)*.03,(r()-.5)*.03,odc(0xcbb994,.13))}
  for(let i=0;i<30;i++){const a=i/30*2*PI;daj('kolor',kul(.13+.05*r(),1.25,.62,.9,9),sin(a)*2.98,.045,cos(a)*2.98,a+PI/2+(r()-.5)*.3,0,0,odc(0xb7a582,.12))}
  // słoma i kopczyk przewianego ziarna
  for(let i=0;i<230;i++){const a=r()*6.283,q=.35+Math.sqrt(r())*2.3,l=.08+r()*.13;daj('kolor',klocek(.006,.004,l),sin(a)*q,.062+r()*.012,cos(a)*q,r()*6,(r()-.5)*.1,0,odc(0xe6c878,.14))}
  daj('kolor',kul(.44,1,.42,.92,20),-.95,.03,.55,.4,0,0,0xd8a748);for(let i=0;i<150;i++){const a=i*2.4,q=.47*Math.sqrt((i+.5)/150);daj('kolor',kul(.012,1,.75,1.7,6),-.95+sin(a)*q,.048+.17*Math.sqrt(max(0,1-(q/.46)**2)),.55+cos(a)*q*.92,a,0,0,odc(0xe6bb60,.14))}
  daj('kolor',kul(.52,1.2,.34,.95,18),1.35,.03,-.75,.7,0,0,0xdcc07a);for(let i=0;i<170;i++){const a=i*2.4,q=.62*Math.sqrt((i+.5)/170);daj('kolor',klocek(.007,.004,.13),1.35+sin(a)*q*1.1,.06+.165*Math.sqrt(max(0,1-(q/.64)**2)),-.75+cos(a)*q*.9,a*1.7,(r()-.5)*.5,0,odc(0xecd28a,.12))}
  // trillo: deska z krzemieniami od spodu, z podgiętym przodem
  w(macierz(.35,.09,1.72,1.25),()=>{const p=[];for(let i=0;i<=10;i++){const t=i/10;p.push([-.72+t*1.44,t>.72?(t-.72)**2*3.4:0])}for(let j=0;j<4;j++)for(let i=0;i<10;i++){const [a,b]=p[i],[c,d]=p[i+1],l=hypot(c-a,d-b);daj('drewno',klocek(.188,.045,l+.006),-.29+j*.194,(b+d)/2,(a+c)/2,0,-atan2(d-b,c-a),0,odc(0xa67c4e,.05))}for(const q of [-.42,.18])daj('drewno',klocek(.80,.05,.09),0,.05,q,0,0,0,0x7d5c3a);
    daj('zelazo',obrecz(.05,.010,14),0,.20,.66);kij(0,.18,.68,.10,.02,1.10,.011,0xb99a68,'lina');kij(.10,.02,1.10,-.12,-.02,1.42,.011,0xb99a68,'lina');for(let i=0;i<14;i++)daj('kolor',kul(.016,1,.8,1.6,6),-.33+(i%7)*.11,-.026,-.55+(i>6?.45:0)+(i%2)*.1,0,0,0,0x5a5650);przeszkoda(0,0,.5);SL([['el trillo','deska do młócenia z krzemieniami od spodu',0,.10,.05,.45]])});
  SL([['la era','klepisko (miejsce, gdzie młóci się zboże)',.2,.05,.2,1.5],['el grano','ziarno',-.95,.17,.55,.34],['la paja','słoma',1.35,.17,-.75,.42]]);przeszkoda(-.95,.55,.34);przeszkoda(1.35,-.75,.44)});
  X.WYDEPTANE.push([x,z,3.35],[x+3.2,z-1.6,1.5]);
  for(const [a,b,q,s] of [[-2.35,2.0,.3,1],[-1.85,2.45,1.4,.95],[-2.62,1.42,2.2,.92]])snop(x+a,z+b,q,s,.05);przeszkody.push({x:x-2.3,z:z+2,r:.55});{const p=V(x-2.25,8.62,z+2.05);cele.push({es:'la gavilla',pl:'snop zboża',p,q:p,r:.4},{es:'la espiga',pl:'kłos',p:V(x-1.85,9.02,z+2.45),q:V(x-1.85,9.02,z+2.45),r:.14,drobne:1})}}
/* stóg słomy wokół żerdzi */
function stog(x,z){const y=W.ziemia(x,z);w(macierz(x,y,z),()=>{daj('kolor',toczony([[0,0],[1.02,0],[1.16,.35],[1.12,.85],[.86,1.38],[.46,1.80],[.10,2.06],[0,2.08]],26),0,-.12,0,0,0,0,0xd3ae5e);const prof=h=>h<.35?1.02+.4*h:h<.85?1.16-.08*(h-.35):h<1.38?1.12-.49*(h-.85):h<1.8?.86-.95*(h-1.38):.46-1.38*(h-1.8);
  for(let i=0;i<520;i++){const h=.02+r()*1.95,a=r()*6.283,q=max(.06,prof(h))+.006;daj('kolor',klocek(.010,.26+r()*.22,.006),sin(a)*q,h-.10,cos(a)*q,a,-.25-(h>.85?.55:0)+(r()-.5)*.2,(r()-.5)*.6,odc(i%3?0xe3c273:0xc79f4c,.12))}kij(0,1.8,0,.03,2.42,0,.032,0x8a6844);przeszkoda(0,0,1.12);SL([['el almiar','stóg (słomy lub siana)',0,1.0,.75,.9]])})}
/* sznur z praniem: rzeczy w czterech rozmiarach */
function pranie(){const x1=148.4,x2=152.6,z=69.0,a=W.ziemia(x1,z),b=W.ziemia(x2,z),li=t=>a+(b-a)*t+1.60-sin(t*PI)*.08,px=t=>x1+(x2-x1)*t;for(const [x,y] of [[x1,a],[x2,b]]){kij(x,y,z,x,y+1.68,z,.040,0x94714c);przeszkody.push({x,z,r:.12})}for(let i=0;i<14;i++)kij(px(i/14),li(i/14),z,px((i+1)/14),li((i+1)/14),z,.004,0xe8e4d8,'kolor');
  const szm=(t,sz,h,k,f)=>{const q=new THREE.PlaneGeometry(sz,h,8,10),p=q.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=(h/2-p.getY(i))/h;p.setXYZ(i,u*(f?f(v):1),p.getY(i)-h/2,sin(u*9+v*2)*.03*v-v*.05)}q.computeVertexNormals();const d=q.clone(),ix=d.index.array;for(let i=0;i<ix.length;i+=3){const e=ix[i];ix[i]=ix[i+1];ix[i+1]=e}d.computeVertexNormals();for(const m of [q,d])daj('kolor',m,px(t),li(t),z,0,0,0,k);for(const s of [-1,1])daj('drewno',klocek(.016,.07,.022),px(t)+s*sz*.38,li(t)+.012,z,0,0,0,0xd8b47c)},kosz=v=>v<.25?1.35:.85,suk=v=>1+v*.7;
  szm(.09,.52,.60,0xf2ede0,kosz);szm(.235,.40,.72,0x3f7f9c,suk);szm(.365,.36,.42,0xe08a2c,kosz);szm(.475,.28,.44,0xf2c85a,suk);szm(.86,.92,.86,0xf6f2e8);
  for(const [i,t] of [.665,.71].entries())szm(t,.10,.20,i?0xc8402e:0xc8402e);
  const s=(es,pl,t,d,q)=>{const p=V(px(t),li(t)-d,z);cele.push({es,pl,p,q:p,r:q})};s('el tendedero','sznur na pranie, suszarka',.58,.02,.22);s('la camisa','koszula',.09,.30,.24);s('el vestido','sukienka',.235,.38,.24);s('la camiseta','koszulka',.365,.22,.18);s('la sábana','prześcieradło',.86,.45,.4);s('los calcetines','skarpetki',.688,.12,.12)}
/* huśtawka: buja się od wiatru */
let hus=null;function hustawka(){const x=150.4,z=80.5,y=W.ziemia(x,z);w(macierz(x,y,z,.06),()=>{for(const e of [-1,1]){for(const q of [-1,1])kij(e*1.18,-.05,q*.62,e*1.02,2.16,0,.048,0x8a6844);kij(e*1.12,.72,-.42,e*1.12,.72,.42,.030,0x7d5c3a);przeszkoda(e*1.1,0,.5)}kij(-1.22,2.17,0,1.22,2.17,0,.055,0x94714c);for(const e of [-1,1])daj('lina',obrecz(.062,.016,14),e*.27,2.17,0,PI/2)});
  X.WYDEPTANE.push([x,z,1.3]);hus=grupa(()=>{for(const e of [-1,1])kij(e*.27,-.02,0,e*.25,-1.66,0,.013,0xb99a68,'lina');daj('drewno',decha(.66,.24,.04),0,-1.68,0,0,0,0,0xb5483a);for(const e of [-1,1])daj('lina',kul(.030),e*.25,-1.72,0,0,0,0,0xb99a68)});hus.position.set(x,y+2.17,z);hus.rotation.y=.06;scena.add(hus);const p=V(x,y+.50,z);cele.push({es:'el columpio',pl:'huśtawka',p,q:p,r:.36})}
/* ławka pod oknem kuchni i dzban z wodą przy progu */
function podOknem(){w(macierz(147.62,8,75.6,-PI/2),()=>{for(let i=0;i<3;i++)daj('drewno',decha(1.5,.125,.04),0,.44,-.13+i*.13,0,0,0,odc(0xa67c4e,.07));for(const e of [-1,1]){daj('drewno',klocek(.07,.42,.36),e*.60,.21,0,0,0,0,0x7d5c3a)}for(const e of [-.5,0,.5])przeszkoda(e,0,.20);SL([['el banco','ławka',0,.46,.1,.4]])});
  w(macierz(147.45,8,70.95),()=>{daj('kolor',toczony([[0,0],[.15,0],[.29,.22],[.33,.48],[.26,.74],[.17,.84],[.20,.90],[.18,.905],[.145,.85],[0,.80]],26),0,0,0,0,0,0,0xb8663c);daj('kolor',obrecz(.332,.008,30).rotateX(PI/2),0,.48,0,0,0,0,0x9a5230);daj('drewno',walec(.185,.185,.022,20),0,.915,0,0,0,0,0xa67c4e);daj('drewno',kul(.03),0,.945,0,0,0,0,0x7d5c3a);przeszkoda(0,0,.36);SL([['la tinaja','wielki gliniany dzban na wodę',0,.45,.2,.34]])})}
/* poletko pszenicy na łagodnym stoku za młynem */
function lan(){const x0=149.0,z0=62.9;let n=0;for(let j=0;j<9;j++)for(let i=0;i<13;i++){const x=x0+i*.36+(r()-.5)*.13,z=z0+j*.42+(r()-.5)*.12,y=W.ziemia(x,z);n++;for(let k=0;k<5;k++){const a=r()*6.283,q=r()*.13,h=.80+r()*.20,dx=sin(a)*q,dz=cos(a)*q,lx=.10+r()*.10,lz=.05*(r()-.5),t=odc(0xd9b155,.12);kij(x+dx,y-.03,z+dz,x+dx+lx,y+h,z+dz+lz,.0065,t,'kolor',.004);daj('kolor',kul(.020,1,3.1,1,5),x+dx+lx*1.22,y+h+.055,z+dz+lz,0,0,-.35,odc(0xe6c063,.1))}}
  for(let i=0;i<5;i++)X.WYDEPTANE.push([x0+.3+i*.95,z0+.8,1.05],[x0+.3+i*.95,z0+2.6,1.05]);const p=V(x0+2.1,W.ziemia(x0+2.1,z0+2.0)+.75,z0+2.0),q=V(x0+.4,W.ziemia(x0+.4,z0+3.0)+.92,z0+3.0);cele.push({es:'el trigo',pl:'pszenica',p,q:p,r:1.1},{es:'la espiga',pl:'kłos',p:q,q,r:.16,drobne:1});for(let i=0;i<4;i++)przeszkody.push({x:x0+.7+i*1.0,z:z0+1.75,r:1.05})}
export function podworko(){klepisko();stog(139.3,79.7);pranie();hustawka();podOknem();lan();
  miejsce('ml_era',142.5,75.7,-2.2);miejsce('ml_criba',144.5,75.0,-2.0);miejsce("ml_sznur",151.05,69.72,PI);miejsce('ml_prog',146.7,73.3,-1.9);miejsce('ml_kulki',146.1,77.7,-1.2);miejsce('ml_lat',147.3,80.9,-.25);miejsce('ml_skak',145.9,71.2,-1.7);miejsce('ml_rys',146.0,79.4,-2.3);miejsce('ml_lalka',146.75,75.2,-1.75);
  {const d=W.DRZWI.paco;MIEJSCE.paco_woz={x:d.x+sin(d.k)*1.25,z:d.z+cos(d.k)*1.25,k:d.k+PI,y:0}}miejsce("ml_woz",145.95,70.35,PI);
  X.WYDEPTANE.push([146.4,67.6,1.7],[146.2,70.6,1.7],[144.6,72.6,1.6])}

/* ---------- dzień rodziny ---------- */
const z_=(id,m)=>ZAJECIA[id].find(z=>z.m===m),kat=(a,b)=>atan2(sin(a-b),cos(a-b));
/* dni z wozem: co drugi, od drugiego dnia; rano w dół z mąką, po południu w górę z pszenicą */
export const KURS=dz=>dz%2===0,ODJAZD=8.4,POWROT=12.7,KONIEC=17.2;
export function stworzRodzine({npc,czasGry,zajety,DZ,ja}){
  let o=null,ma=false,skad='mlyn',lad='',cM=null,cT=null;
  function woz(){if(o)return o;o=wozek();const p=PARK.mlyn;Object.assign(o,{x:p.x-sin(p.k)*DL,z:p.z-cos(p.k)*DL,k:p.k});
    const ws=(k,wz,ziarno)=>grupa(()=>{for(const [x,z,ry,s] of [[-.20,-.30,.3,.92],[.22,-.26,1.6,.88],[.02,.18,2.7,.95]])w(macierz(x,.645,z,ry,0,0,s),()=>{daj('kolor',worekG(),0,0,0,0,0,0,k);daj('kolor',obrecz(.205,.012,18).rotateX(PI/2).scale(1.05,1,.9),0,.47,0,0,0,0,wz);if(ziarno)daj('kolor',kul(.17,1.05,.32,.9),0,.50,0,0,0,0,0xd8a848)})});
    cM=ws(0xf0ead8,0x4f7fa8,0);cT=ws(0xd8c08c,0x9a6a3a,1);o.p.add(cM,cT);cM.visible=cT.visible=false;
    przeszkody.push({zywy:1,get x(){return o.x},get z(){return o.z},get y(){return o.y},r:.52});const d=()=>hypot(o.x-ja.x,o.z-ja.z)<45;cele.push({es:'el carro',pl:'wóz',p:o.sr,q:o.sr,r:.7,dal:40},{es:'la vara',pl:'dyszel (drążek do ciągnięcia wozu)',p:o.tip,q:o.tip,r:.22,dal:12},{es:'la rueda',pl:'koło',p:o.kl,q:o.kl,r:.34,dal:14});
    poloz(o,false,0,1);return o}
  const faza=({dz,h})=>!KURS(dz)?'mlyn':h<ODJAZD?'mlyn':h<POWROT?'paco':h<KONIEC?'mlyn':'mlyn',wKursie=({dz,h})=>KURS(dz)&&h>=ODJAZD&&h<KONIEC,przy=(id,m,v)=>({...przyMiejscu(z_(id,m)),v});
  function plan(id,C){const {dz,h}=C;
    if(id==='luis'&&h>=9&&h<12.4&&hypot(npc.luis.x-W.DRZWI.luis.x,npc.luis.z-W.DRZWI.luis.z)<60)return przy('luis','luis1');
    // rano dzieci idą na lekcję do Luisa: Nico codziennie, Trini co drugi dzień
    if(id==='nico'&&h>=7.8&&h<12.4)return przy('nico','escuela1',2.35);if(id==='trini'&&h>=7.8&&h<12.4&&dz%2)return przy('trini','escuela2',2.35);
    if((id==='nico'||id==='trini')&&h>=12.4&&h<14.2&&hypot(npc[id].x-W.DRZWI.benito.x,npc[id].z-W.DRZWI.benito.z)>14)return{...W.DRZWI.benito,v:2.35};
    if(id==='benito'&&wKursie(C)&&o){const f=faza(C),t=PARK[f];if(ma)return{x:t.x,z:t.z,k:t.k,v:1.3,przez:{s:PARK[skad].s,e:t.e}};if(skad!==f){const p={x:o.x+sin(o.k)*DL,z:o.z+cos(o.k)*DL};return{...p,k:o.k}}return f==='paco'?h<12.2?przy('benito','paco_woz'):przyMiejscu(z_('benito','ml_woz'),'paco_woz'):h<KONIEC-.4&&lad?przy('benito','ml_woz'):null}
    return null}
  /* ruch wozu: ciągnie go ten, kto stoi między dyszlami; liczy to każde urządzenie u siebie, z tego samego zegara */
  let ost=null,odl=0;
  function tyk(dt,start){const q=npc.benito;if(!q)return;woz();const C=czasGry(),f=faza(C),k=wKursie(C);
    if(start||ost===null){// wejście do gry: wóz stoi tam, gdzie o tej godzinie być powinien
      skad=k?f:'mlyn';lad=k&&f==='paco'?'harina':k&&C.h<15.8?'trigo':'';{const p=PARK[skad];Object.assign(o,{x:p.x-sin(p.k)*DL,z:p.z-cos(p.k)*DL,k:p.k})}ma=false;poloz(o,false,0,1)}
    ost=f;const wid=hypot(o.x-ja.x,o.z-ja.z)<90;
    if(ma&&(!k&&!q.tr||q.iz)){ma=false}
    if(k&&!ma&&skad!==f&&!q.tr){const p={x:o.x+sin(o.k)*DL,z:o.z+cos(o.k)*DL};if(hypot(q.x-p.x,q.z-p.z)<.5&&!zajety('benito'))q.przyW=(q.przyW||0)+dt;else q.przyW=0;if(q.przyW>1.1){q.przyW=0;ma=true;if(!lad||lad==='trigo'&&f==='paco')lad='harina';if(f==='mlyn')lad='trigo';q.mysl=.3;q.dokad=null}}
    if(ma){const k0=o.k;o.k=atan2(q.x-o.x,q.z-o.z);const nx=q.x-sin(o.k)*DL,nz=q.z-cos(o.k)*DL,prz=(nx-o.x)*sin(k0)+(nz-o.z)*cos(k0);o.x=nx;o.z=nz;o.ob+=prz/KOLO;odl+=abs(prz);if(odl>1.9){odl=0;const d=hypot(q.x-ja.x,q.z-ja.z);if(d<16)DZ.wozek(.7*(1-d/17))}
      const t=PARK[f];if(!q.tr&&hypot(q.x-t.x,q.z-t.z)<.6){ma=false;skad=f}}
    if(!k&&skad!=='mlyn'&&!ma&&hypot(o.x-ja.x,o.z-ja.z)>45&&hypot(PARK.mlyn.x-ja.x,PARK.mlyn.z-ja.z)>45){ost=null}// kurs przerwany: nocą, gdy nikt nie patrzy, wóz wraca na miejsce
    if(!k&&C.h>19)lad='';if(!ma&&KURS(C.dz)&&C.h<POWROT&&C.h>7.9)lad=skad==='mlyn'?'harina':C.h<12.1?'harina':C.h<12.4?'':'trigo';if(skad===f&&k&&q.zaj?.m==='ml_woz'&&(q.rozl=(q.rozl||0)+dt)>30){lad='';q.rozl=0}
    o.g.visible=wid;cM.visible=lad==='harina';cT.visible=lad==='trigo';poloz(o,ma,dt);if(ma&&wid&&!q.zaj&&abs(kat(q.k,o.k))<.9)dloniePrzyWozie(q,o);
    if(hus){const t=X.czas.value;hus.rotation.x=.05*sin(t*1.9)+.03*sin(t*.63)}}
  return{plan,tyk,start:()=>{ost=null},stan:()=>({ma,skad,lad,o})}}
