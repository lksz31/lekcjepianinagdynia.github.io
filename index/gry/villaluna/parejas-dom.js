/* Izba Remedios w domu numer 5 na skarpie: jedno okno na młyn, kuchnia pod kominem, sieć do połatania, dwa kubki na stole.
   Bryłę domu stawia cuesta.js (caly), tu jest tylko środek; działa tak samo jak inne wnętrza z izby.js. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {U,PRACA,NARZ,swieca} from './izby.js';
import {kij,obrecz,siatkaM} from './obejscia.js';
const {THREE,daj,klocek,decha,walec,toczony,rng,w}=X,{sin,cos,PI}=Math;
const {mu,bl,na,odc,krz,stolik,kubek,donica,buty,obraz,lampaW,dywan,kul,D_}=NARZ,S=(...a)=>NARZ.S(...a),r=rng(5133);
/* sieć: płat z fałdami, o rozmiarze a na b; oczka mają stałą wielkość */
export const plat=(a,b,k,zw=.10)=>{siatkaM();const q=new THREE.PlaneGeometry(a,b,16,12),p=q.attributes.position,u=q.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i)/a+.5,y=p.getY(i)/b+.5;p.setXYZ(i,p.getX(i),p.getY(i)-zw*sin(x*PI*2.5)**2*y-.07*sin(x*PI),.10+.035*sin(x*17+y*2)*(1.2-y)+.07*(1-y));u.setXY(i,u.getX(i)*a*3.2,u.getY(i)*b*3.2)}q.computeVertexNormals();daj('siatka',q,0,0,0,0,0,0,k)};
U.remedios=D=>{const {A,B,h1}=D,TX=-1.22,TZ=B-.40;
  // łóżko w głębi po prawej, nad nim zdjęcie łódki
  na(A-1.02,0,-B+.56,-PI/2,()=>{W.lozko1(0x7a5a3e,0x3f6f8c);S('la cama','łóżko',0,.6,.3,.45);S('la almohada','poduszka',0,.66,-.72,.22);S('la colcha','kapa, narzuta',0,.62,.4,.3);bl(0,-.62,0,.62,.40)});D.loz={x:A-1.02,z:-B+.56,k:-PI/2,g:.62,bok:[.55,-.30]};D.kolK=0x7a5a3e;
  na(A,1.62,-.98,-PI/2,()=>{obraz(.46,.36,0x5e452e,()=>{daj('kolor',klocek(.37,.27,.002),0,0,0,0,0,0,0xc9c4b0);daj('kolor',klocek(.37,.10,.003),0,-.085,.001,0,0,0,0x8a9a9c);daj('kolor',kul(.10,1.3,.30,.06),0,-.04,.004,0,0,.05,0x5a4a3c);daj('kolor',klocek(.006,.11,.004),.01,.03,.004,0,0,.05,0x4a3c30);daj('kolor',kul(.018,.8,1,.2),-.045,.0,.006,0,0,0,0x5c5c58)});S('la foto de la barca','zdjęcie łodzi',0,0,.03,.18)});
  // stolik przy łóżku: świeca i budzik
  na(A-.24,0,-.12,-PI/2,()=>{stolik(.40,.38,.56,D_.so);swieca(-.08,.575,0,.13,0xf6ecd2,'remedios');S('la vela','świeca',-.08,.66,0,.09);na(.09,.58,.02,-.3,()=>{for(let i=0;i<3;i++)daj('kolor',kul(.030,.9,1.0,.8,9),(i-1)*.034,.024,(i%2)*.02,0,0,0,[0xe8b46a,0xe0a85c,0xecbc78][i])});S('la galleta','ciastko',.09,.61,.02,.08)});
  // stół pod oknem: dwa kubki, dwa krzesła, a z okna widać młyn
  na(TX,0,TZ,PI,()=>{stolik(1.06,.64,.75,D_.so);daj('kolor',klocek(.62,.006,.40),0,.782,0,0,0,0,0xf1e7cf);for(const e of [-1,1])daj('kolor',klocek(.62,.008,.022),0,.783,e*.16,0,0,0,0xb5483a);kubek(-.22,.786,.10,0x3f6f8c);kubek(.24,.786,.10,0xe9dcc0);na(.02,.786,-.12,.4,()=>donica(0,0,0,()=>{for(let i=0;i<6;i++){kij(0,.18,0,sin(i*1.1)*.05,.27+.02*(i%2),cos(i*1.1)*.05,.004,0x5a8a44,'kolor');daj('kolor',kul(.035,1.2,.22,1,9),sin(i*1.1)*.06,.27+.02*(i%2),cos(i*1.1)*.06,i,.3,0,0x6a9a50)}}));S('la mesa','stół',-.3,.75,.28,.22);S('la taza','filiżanka, kubek',-.22,.82,.10,.08);S('la otra taza','drugi kubek',.24,.82,.10,.08);S('el esqueje','sadzonka',.02,1.04,-.12,.14)});
  krz(TX,TZ-.66,0,0x7fa0a8);krz(TX+.84,TZ-.04,-PI/2,0xb98d5a);D.stol={x:TX,z:TZ-.66,k:0,s:.20};
  // sieć na ścianie między oknami, obok igły i szpulki na półce
  na(-.18,1.42,-B+.02,0,()=>{plat(1.02,1.16,0x4f8a80);kij(-.54,.58,.03,.54,.58,.03,.015,D_.so);for(let i=0;i<7;i++)daj('kolor',kul(.032,1,.8,1),-.46+i*.153,.55-.07*sin((i*.153+.05)/1.02*PI)+.03,.05,0,0,0,odc(0xc89a5a,.12));S('la red','sieć',0,-.05,.10,.42);S('el corcho','korek',.30,.52,.06,.08)});
  na(-.18,0,-B+.34,.15,()=>{daj('drewno',toczony([[0,0],[.19,0],[.25,.24],[.262,.25],[.24,.25],[.18,.02],[0,.02]],22),0,0,0,0,0,0,0xb08a52);for(let i=0;i<4;i++)daj('drewno',obrecz(.205+i*.014,.008,24).rotateX(PI/2),0,.05+i*.058,0,0,0,0,0x8a6a3c);for(let i=0;i<9;i++)daj('lina',obrecz(.05+.03*(i%4),.010,18).rotateX(PI/2),.05*sin(i*2.1),.20+.012*i,.05*cos(i*2.1),i,.25*sin(i),0,i%3?0x4f8a80:0xc9ab78);daj('kolor',klocek(.020,.010,.20),.10,.33,.04,.7,.25,0,0xe0b040);mu(0,0,.26);S('la cesta','koszyk',0,.12,.20,.2);S('la aguja de red','igła do sieci',.10,.34,.04,.10);S('el hilo','nitka, nić',-.05,.28,.02,.12)});
  // przy drzwiach: kurtka, którą Marina miała włożyć, chustka i kalosze
  na(.12,1.74,B,PI,()=>{daj('drewno',decha(.74,.08,.025),0,.07,.012,0,0,0,D_.so);for(const e of [-.2,.2])kij(e,.06,.02,e,.03,.08,.008,0x3a3c40,'zelazo');daj('gladki',klocek(.32,.60,.05),-.2,-.33,.065,0,.05,0,0xe0b030);for(const e of [-1,1])daj('gladki',walec(.050,.044,.50,12),-.2+e*.18,-.33,.065,0,0,e*.10,0xd8a828);for(let i=0;i<4;i++)daj('metal',walec(.011,.011,.008,9).rotateX(PI/2),-.2,-.14-i*.13,.094,0,0,0,0x5a4a20);daj('kolor',klocek(.20,.44,.025),.2,-.22,.055,0,.05,.03,0x8a3a4a);daj('kolor',klocek(.204,.03,.028),.2,-.40,.055,0,.05,.03,0xe6d0a0);S('la chaqueta de Marina','kurtka Mariny',-.2,-.32,.08,.24);S('el pañuelo','chusta, chustka',.2,-.24,.06,.14)});
  buty(-.12,B-.20,PI+.1,0x2f4a5a);S('las botas de agua','kalosze',-.12,.16,B-.2,.16);
  na(-A,1.58,.55,PI/2,()=>{daj('drewno',decha(.92,.035,.20),0,0,.10,0,0,0,D_.zl);for(const e of [-1,1])kij(e*.34,-.02,.15,e*.34,-.20,.01,.010,0x3a3c40,'zelazo');for(let i=0;i<3;i++)daj('gladki',toczony([[0,0],[.07,0],[.112,.022],[.112,.027],[.07,.008],[0,.008]],22),-.26,.018+i*.016,.10,0,0,0,0xf0e6d0);for(const [x,q,h,k] of [[.02,.042,.14,0xc8ccd0],[.14,.040,.16,0xb0482e],[.27,.044,.12,0xd8c890]]){daj('szklo',toczony([[0,0],[q,0],[q,h*.8],[q*.8,h]],16),x,.018,.11);daj('kolor',walec(q*.9,q*.9,h*.7,14),x,.02+h*.35,.11,0,0,0,k);daj('metal',walec(q*.84,q*.84,.02,14),x,.02+h,.11,0,0,0,0xb8bec4)}S('la repisa','półeczka',-.1,.02,.2,.14);S('el plato','talerz',-.26,.05,.13,.11);S('la sal','sól',.02,.10,.13,.10)});
  na(.35,0,.35,.08,()=>dywan(1.10,.75,0x5f7f8a,[0xe6d8b8,0xb5483a,0x3f6f8c]));
  D.lam=lampaW(.05,h1,.20,0x8a6a4a,.50)};
PRACA.remedios={x:-.18,z:-.80,k:PI};
