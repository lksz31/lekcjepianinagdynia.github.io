/* Rodzina z młyna: Benito miele, Carmen prowadzi dom, Nico i Trini rosną. Tu jest ich dom, klepisko, pranie i pole pszenicy;
   samym młynem zajmuje się molino.js, a tym, co kto robi i mówi – zajecia.js, goscina.js i pytania.js. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {izba,U,PRACA,NARZ,DOMY} from './izby.js';
import {CO as DOL} from './doly.js';
import {worekG} from './izby.js';
import {kij,obrecz,MIEJSCE} from './obejscia.js';
const {THREE,V,w,tu,macierz,daj,klocek,decha,walec,toczony,rng,H,dom,przeszkoda}=X,{sin,cos,PI,abs,min,max,hypot,atan2}=Math;
const {mu,bl,na,odc,polka,obraz,lampaW,swieca,szafa,krz,stolik,worek,buty,kubek,kuchnia,dywan,kul,D_}=NARZ,S=(...a)=>NARZ.S(...a),r=rng(1408);
export const DOM_M={x:151,z:74.6,y:8,ry:-PI/2};
/* kto z kim mieszka: imię → dom */
export const RODZINA={carmen:'benito',nico:'benito',trini:'benito'};
/* miejsca reszty domowników w domu: krzesło, łóżko, zajęcie przed wyjściem (układ domu, y dokłada izby.js) */
export const DOMOWNICY={
  carmen:{stol:{x:1.0,z:-.08,k:PI,s:.20},loz:{x:-2.92,z:-1.18,k:PI/2,g:.62,bok:[-2.5,-.30]},pra:{x:-2.55,z:-1.45,k:-PI/2-.2},kol:0xa8c4d8},
  nico:{stol:{x:-.74,z:-.85,k:PI/2,s:.27},loz:{x:.45,z:-1.90,k:0,g:.51,gl:.80,sk:.82,bok:[-.28,-1.5]},pra:{x:-.9,z:1.0,k:.6},kol:0xe08a2c},
  trini:{stol:{x:1.86,z:-.85,k:-PI/2,s:.30},loz:{x:1.75,z:-1.90,k:0,g:.51,gl:.80,sk:.82,bok:[1.10,-1.5]},pra:{x:.4,z:1.1,k:-.4},kol:0xf2c85a}};
/* róża wiatrów: osiem strzałek i osiem pustych miejsc po nazwach */
const roza=()=>{daj('drewno',walec(.40,.40,.03,40).rotateX(PI/2),0,0,.015,0,0,0,0x8a6844);daj('kolor',walec(.365,.365,.034,40).rotateX(PI/2),0,0,.016,0,0,0,0xf2e8d0);daj('kolor',obrecz(.30,.005,44),0,0,.035,0,0,0,0x7a5a3c);
  for(let i=0;i<8;i++){const a=i*PI/4,d=i%2?.17:.27,k=[0x2f6a9a,0xe0a030,0xb5483a,0x4f7a4a,0x2f6a9a,0xe0a030,0xb5483a,0x4f7a4a][i];for(const e of [-1,1]){const g=new THREE.BufferGeometry().setFromPoints([V(0,d,.012),V(e*.045,.05,.004),V(0,.0,.012)]);g.setIndex(e>0?[0,2,1]:[0,1,2]);g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1],2));g.computeVertexNormals();daj('kolor',g.toNonIndexed(),0,0,.034,0,0,-a,new THREE.Color(k).multiplyScalar(e>0?1.12:.72))}daj('kolor',klocek(.085,.035,.004),sin(a)*.335*.98,cos(a)*.335*.98,.036,0,0,0,0xfaf4e4)}daj('metal',kul(.022,1,1,.5),0,0,.05,0,0,0,D_.oc)};
const talerz=(x,y,z,q,k,pion)=>daj('gladki',toczony([[0,0],[q*.55,0],[q,.016],[q,.021],[q*.55,.007],[0,.007]],26),x,y,z,0,pion?PI/2-.16:0,0,k);
U.benito=D=>{const {A,B,h1}=D,TX=.55,TZ=-.85;
  na(-A,0,-1.5,PI/2,()=>kuchnia(h1));
  // kredens: na dole drzwiczki, na górze talerze oparte o plecy
  na(-A,0,.42,PI/2,()=>{const k=0x6f8fa0,a=1.24;daj('drewno',klocek(a,.86,.44),0,.43,.22,0,0,0,k);daj('drewno',klocek(a+.06,.04,.48),0,.88,.23,0,0,0,D_.zl);for(const e of [-1,1]){daj('drewno',klocek(a/2-.08,.62,.02),e*a/4,.46,.45,0,0,0,0x7f9fb0);daj('metal',kul(.018),e*.06,.52,.47,0,0,0,D_.oc);daj('drewno',klocek(.03,1.02,.24),e*(a/2-.015),1.41,.12,0,0,0,k)}daj('drewno',klocek(a,1.02,.02),0,1.41,.01,0,0,0,0x5f7f90);daj('drewno',klocek(a+.06,.05,.30),0,1.94,.14,0,0,0,k);
    for(const [j,y] of [1.20,1.56].entries()){daj('drewno',klocek(a-.04,.025,.22),0,y,.12,0,0,0,k);for(let i=0;i<4;i++)talerz(-.42+i*.28,y+.13,.06,.115,j?0xf4efe2:[0xf4efe2,0x9cc0d8,0xf4efe2,0xe8c878][i],1)}for(let i=0;i<4;i++)kubek(-.40+i*.26,.90,.20,[0x5f8fb5,0xe8c8a0,0xe08a2c,0xf2c85a][i]);bl(-a/2,.2,a/2,.2,.24);S('la alacena','kredens',0,.5,.45,.34);S('el plato','talerz',-.14,1.34,.10,.14);S('la taza','filiżanka, kubek',-.40,.94,.2,.09)});
  // stół całej rodziny: cztery nakrycia i piąte krzesło, na którym leży kapelusz
  na(TX,0,TZ,0,()=>{stolik(1.9,.9,.76,D_.zl);for(const [x,z,k] of [[-.45,.24,0x5f8fb5],[.45,.24,0xe8c8a0],[-.72,0,0xe08a2c],[.72,0,0xf2c85a]])talerz(x,.795,z,.115,k);
    na(0,.795,-.06,.4,()=>{daj('kolor',toczony([[0,0],[.10,0],[.19,.07],[.20,.085],[.185,.085],[.10,.02],[0,.02]],26),0,0,0,0,0,0,0xb5613c);NARZ.chleb.bochen()});S('el pan de pueblo','wiejski bochenek',0,.87,-.06,.2);na(.36,.795,-.24,.3,()=>{daj('kolor',toczony([[0,0],[.06,0],[.092,.08],[.058,.18],[.070,.22],[.055,.21],[.045,.17],[0,.16]],22),0,0,0,0,0,0,0xc8703a);daj('kolor',obrecz(.05,.010,16,PI).rotateZ(-PI/2),.075,.12,0,0,0,0,0xc8703a)});S('el jarro','dzban',.36,.90,-.24,.13);S('la mesa','stół',.75,.76,.3,.24)});
  krz(TX-.45,TZ+.77,PI,D_.zl);krz(TX+.45,TZ+.77,PI,D_.zl);krz(TX-1.29,TZ,PI/2,0xe08a2c);krz(TX+1.31,TZ,-PI/2,0xf2c85a);krz(TX,TZ-.80,0,0x6a4a30);
  na(TX,.48,TZ-.78,.5,()=>{daj('kolor',toczony([[.20,0],[.21,.006],[.11,.022],[.105,.11],[.07,.135],[0,.138]],28),0,0,0,0,0,0,0xd8b868);daj('kolor',toczony([[.112,.024],[.110,.060]],28),0,0,0,0,0,0,0x3f5a6a);S('el sombrero del abuelo','kapelusz dziadka',0,.08,0,.18)});
  // na ścianie: dziadek Fermín i jego róża wiatrów
  na(TX,1.86,-B,0,()=>{roza();S('la rosa de los vientos','róża wiatrów',0,0,.04,.30);S('la flecha','strzałka',0,.18,.05,.09)});
  na(-.62,1.72,-B,0,()=>{obraz(.42,.52,0x5e452e,()=>{daj('kolor',kul(.092,1,1.12,.2),0,.03,0,0,0,0,0xd8d0c0);for(const e of [-1,1]){daj('kolor',kul(.014,1,2.6,.5),e*.05,.145,0,0,0,-e*.4,0x6a5a48);daj('kolor',kul(.009),e*.032,.05,.017,0,0,0,0x2a2420)}daj('kolor',kul(.045,1,1.7,.3),0,-.085,.008,0,0,0,0xf6f2ea);daj('kolor',kul(.13,1.1,.7,.16),0,-.19,0,0,0,0,0x4f6a7a)});S('el retrato','portret',0,0,.03,.24)});
  // kąt z ziarnem: worki, drewniana miarka i szufelka
  worek(2.55,-B+.42,1);worek(3.12,-B+.40,.94,0xe0d4b4,1);worek(2.86,-B+.92,.86,0xd8caa4,1);S('el saco de harina','worek mąki',3.05,.50,-B+.5,.24);S('el saco de trigo','worek pszenicy',2.55,.45,-B+.42,.22);na(3.40,0,-1.22,.3,()=>{for(let i=0;i<8;i++){const a=i*PI/4;daj('drewno',klocek(.155,.22,.018),sin(a)*.18,.11,cos(a)*.18,a,0,0,odc(D_.so,.08))}daj('drewno',walec(.17,.17,.02,8),0,.015,0,.39,0,0,D_.so);daj('kolor',kul(.165,1,.28,1),0,.16,0,0,0,0,0xd8a848);for(const y of [.05,.18])daj('zelazo',obrecz(.192,.005,8).rotateX(PI/2),0,y,0,.39);mu(0,0,.18);S('la medida','miarka (naczynie do mierzenia)',0,.14,0,.18)});
  // przy drzwiach: cztery haczyki, cztery fartuchy, cztery pary butów, każde mniejsze
  na(.86,0,B,PI,()=>{for(let i=0;i<4;i++){const x=-.56+i*.36,y=1.72-i*.20,s=1-i*.13,k=[0xf0ead8,0x3f7f9c,0xe08a2c,0xf2c85a][i];kij(x,y,.0,x,y-.02,.08,.008,0x3a3c40,'zelazo');for(let j=0;j<3;j++)daj('kolor',klocek(.10*s,.62*s,.018),x+(j-1)*.085*s,y-.34*s,.05+.012*(j%2),0,.04,(j-1)*.03,odc(k,.05));S(i>1?'el delantal pequeño':'el delantal',i>1?'fartuszek':'fartuch',x,y-.32*s,.07,.20*s)}S('el gancho','haczyk',-.20,1.52,.06,.08)});
  for(let i=0;i<4;i++)na(1.42-i*.36,0,B-.20,PI,()=>buty(0,0,0,[0x4a3a2c,0x6a4a38,0x8a5a30,0xb5483a][i]),1-i*.15);S('las botas','buty z cholewami',1.42,.18,B-.2,.16);S('las botitas','buciki',.34,.10,B-.2,.13);
  // kreski na ścianie: ile kto urósł
  na(-A,0,1.62,PI/2,()=>{for(const [x,k,l] of [[-.09,0xd8701c,[.62,.70,.78,.87,.95]],[.09,0xd8a010,[.58,.67,.76]]])for(const y of l)daj('kolor',klocek(.13,.012,.006),x,y,.012,0,0,(r()-.5)*.08,k);S('la raya','kreska',0,.80,.02,.14)});
  D.lam=lampaW(TX,h1,TZ,0x6f8fa0,.62);D.stol={x:TX-.45,z:TZ+.77,k:PI,s:.18}};
U.benito2=D=>{const {A,B,p2}=D;
  // małżeńskie łóżko, szersze niż inne
  na(-A+1.02,0,-1.55,PI/2,()=>{w(new THREE.Matrix4().makeScale(1.56,1,1),()=>W.lozko1(0x3f7f9c,0xf4ead2));S('la cama de matrimonio','łóżko małżeńskie',0,.6,.3,.55);S('la almohada','poduszka',.36,.66,-.72,.22);S('la manta','koc',-.2,.62,.5,.3);bl(-.36,-.62,-.36,.62,.40);bl(.36,-.62,.36,.62,.40)});
  D.loz={x:-A+1.02,z:-1.92,k:PI/2,g:.62,bok:[-1.55,-1.95]};D.kolK=0x3f7f9c;
  na(-A+.24,0,-.42,PI/2,()=>{daj('drewno',klocek(.38,.50,.38),0,.25,0,0,0,0,D_.ja);swieca(0,.50,-.04);mu(0,0,.22);S('la mesilla','szafka nocna',0,.3,.2,.2)});
  // dwa mniejsze łóżka: pomarańczowe Nica i żółte Trini, a na nim lalka z gałganków
  for(const [x,k,p] of [[.45,0xe08a2c,0xf4e6c4],[1.75,0xf2c85a,0xb5483a]])na(x,0,-B+.84,0,()=>{W.lozko1(k,p);bl(0,-.6,0,.6,.34);S('la camita','łóżeczko',0,.6,.3,.45)},.82);
  na(1.98,.52,-1.62,2.6,()=>{daj('kolor',kul(.055),0,.19,0,0,0,0,0xf0d8b8);daj('kolor',new THREE.ConeGeometry(.085,.17,14),0,.08,0,0,0,0,0xb5483a);for(const e of [-1,1]){daj('kolor',kul(.018,1,2.4,1),e*.07,.11,0,0,0,e*.7,0xf0d8b8);daj('kolor',kul(.006),e*.018,.20,.052,0,0,0,0x2a2420);daj('kolor',kul(.022,1,1.8,1),e*.056,.19,-.005,0,0,e*.15,0x6a4526)}daj('kolor',kul(.058,1,.6,1),0,.215,-.008,0,0,0,0x6a4526);S('la muñeca','lalka',0,.13,0,.14)});
  na(1.10,0,-B+.24,0,()=>{daj('drewno',klocek(.36,.44,.34),0,.22,0,0,0,0,D_.zl);na(0,.44,0,.3,()=>{daj('kolor',walec(.045,.055,.11,14),0,.055,0,0,0,0,0xf4f0e4);daj('drewno',new THREE.ConeGeometry(.056,.06,14),0,.14,0,0,0,0,0x7a5238);for(let i=0;i<4;i++)daj('drewno',klocek(.018,.13,.004),sin(i*PI/2+.5)*.065,.125+cos(i*PI/2+.5)*.065,.066,0,0,-i*PI/2-.5,0xd8b888)});mu(0,0,.2);S('el molino de juguete','młyn zabawka',0,.55,0,.13)});
  na(-A,0,1.25,PI/2,()=>szafa(0x8aa07a));
  na(.75,0,.35,.08,()=>dywan(1.7,1.1,0xc87848,[0xf0dcb0,0x3f7f9c]));
  // zabawki: bączek, szklane kulki, latawiec na ścianie
  na(.30,.016,.20,0,()=>{daj('kolor',toczony([[0,0],[.008,.02],[.055,.07],[.058,.085],[.02,.105],[.012,.15],[0,.152]],20),0,.0,0,0,0,.42,0xc8402e);daj('kolor',toczony([[.050,.066],[.060,.078],[.055,.090]],20),0,0,0,0,0,.42,0xf2c85a);S('la peonza','bączek',.0,.07,0,.09)});
  for(let i=0;i<7;i++)daj('szklo',kul(.020,1,1,1,12),1.02+sin(i*2.4)*.13*(.4+i*.1),.036,.44+cos(i*2.4)*.12*(.4+i*.1),0,0,0,[0x4f9ac8,0xd8583a,0x5aa05a,0xe8b838][i%4]);for(let i=0;i<7;i++)daj('kolor',kul(.013,1,1,.4,8),1.02+sin(i*2.4)*.13*(.4+i*.1),.036,.44+cos(i*2.4)*.12*(.4+i*.1),i,0,0,[0x2f6a9a,0xb5281a,0x2f7a3a,0xd89018][i%4]);S('la canica','szklana kulka do gry',1.02,.05,.44,.14);
  na(-1.15,1.35,B,PI,()=>{const g=new THREE.BufferGeometry().setFromPoints([V(0,.36,.05),V(-.25,.06,.02),V(0,.06,.03),V(.25,.06,.02),V(0,-.40,.05)]);for(const [t,k] of [[[0,1,2],0xc8402e],[[0,2,3],0xf2c85a],[[4,2,1],0x3f7f9c],[[4,3,2],0xf4efe2]]){const q=new THREE.BufferGeometry().setFromPoints(t.map(i=>V().fromBufferAttribute(g.attributes.position,i)));q.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1],2));q.computeVertexNormals();daj('kolor',q,0,0,0,0,0,0,k)}kij(0,.36,.045,0,-.40,.045,.006,0xb98a5a);kij(-.25,.06,.015,.25,.06,.015,.006,0xb98a5a);let p=[0,-.40];for(let i=1;i<6;i++){const q=[.05*sin(i*1.7),-.40-i*.11];kij(...p,.04,...q,.04,.003,0xe8dcc0,'kolor');daj('kolor',klocek(.07,.028,.006),q[0],q[1],.045,0,0,i*.9,[0xc8402e,0x3f7f9c,0xf2c85a][i%3]);p=q}S('la cometa','latawiec',0,0,.05,.30)});
  krz(-.55,.85,2.4,D_.zl);D.lam2=lampaW(.2,D.wy-p2-.1,0,0xe0a868,.5)};
PRACA.benito={x:2.35,z:-1.35,k:PI-.35};
DOL.benito=(S,r)=>{const Y=-1.35,PO=-.93,n2=(x,y,z,ry,f,s=1)=>w(macierz(x,y,z,ry,0,0,s),f);for(const [x,z,s,b] of [[-.36,-.10,.95,0],[.12,-.16,1,0],[-.10,.32,.86,1]])n2(x,Y,z,r()*3,()=>{daj('kolor',worekG(),0,0,0,0,0,0,0xd8caa4);daj('kolor',kul(.17,1.08,.3,.92),0,.445,0,0,0,0,b?0xfbf8ee:0xd8a848)},s);S('el saco de trigo','worek pszenicy',.12,Y+.46,-.14,.2);
  for(const [x,k,q] of [[-.42,0x8a6a3a,0],[-.20,0xe8cf98,1],[.02,0x8a6a3a,0],[.24,0xe8cf98,1]]){daj('szklo',toczony([[0,0],[.075,0],[.078,.02],[.078,.17],[.060,.195],[.060,.21]],20),x,PO,-.56);daj('kolor',walec(.070,.070,.15,18),x,PO+.08,-.56,0,0,0,k);for(let i=0;i<16;i++)daj('kolor',kul(q?.013:.010,1,q?.9:.45,1,7),x+sin(i*2.4)*.066,PO+.02+i*.009,-.56+cos(i*2.4)*.066,i,.4,0,new THREE.Color(k).multiplyScalar(.85+r()*.35));daj('kolor',walec(.064,.064,.03,18),x,PO+.22,-.56,0,0,0,0xb5483a)}S('la lenteja','soczewica',-.42,PO+.1,-.48,.10);S('el garbanzo','ciecierzyca',.24,PO+.1,-.48,.10);
  n2(.44,Y,.20,0,()=>{for(let i=0;i<6;i++){kij(sin(i)*.03,.02,cos(i)*.03,sin(i*1.9)*.10,.42,cos(i*1.9)*.10,.004,0x7a8a4a,'kolor');for(let j=0;j<4;j++)daj('kolor',kul(.034,.5,1,.14,8),sin(i*1.9)*(.05+j*.02),.20+j*.07,cos(i*1.9)*(.05+j*.02),i*1.9+j,.5,0,0x6f8a4e)}});S('el laurel','liść laurowy',.44,Y+.30,.20,.15)};
export function domMlynarza(){const {x,z,y,ry}=DOM_M;
  dom(0,0,{obr:0xefe0c2,stol:0xf4efe4,okien:0x6f8fa0,pas:0x9fb4bc,kol:0xffffff,drzwi:0x5f7f90,kwiaty:1,X:x,Z:z,Y:y,RY:ry,sz:8.4,wy:5.9,gl:6,dx:-1.9,izba:izba('benito',{p2:3.05,sch:1,podl:[0xd0b898,1],pas:0xb8ccd0}),okna:[[1.0,1.8],[-2.5,4.65],[.3,4.65],[2.7,4.65,{kwiaty:0}]],slowa(){const p=V(-1.9,0,5).applyMatrix4(tu()),q=V(-1.9,0,7).applyMatrix4(tu());W.DRZWI.benito={x:p.x,z:p.z,k:atan2(q.x-p.x,q.z-p.z)};X.slowo('la casa del molinero','dom młynarza',1.4,3.4,3.1,1.4,3.6)}});
  X.WYDEPTANE.push([146.4,72.6,1.9],[145.2,69.4,1.8],[143.8,68.2,1.6]);
  for(const i in RODZINA)W.DRZWI[i]=W.DRZWI.benito}
