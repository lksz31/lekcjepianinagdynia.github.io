/* Wieża z dzwonem powyżej izby Zorra. Z izby drabina idzie przez klapę do komory zegara: tu chodzą koła, wahadło i oś wskazówek.
   Druga drabina prowadzi pod sam dzwon, skąd widać całą wieś i morze. Wszystko w układzie wieży: +z to rynek, −z to morze.
   Lampa w izbie jest naftowa, bo prądu w wieży nie ma: wisi na łańcuchu, zapala się ją zapałką. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {kij,obrecz} from './obejscia.js';
import {dodajDrabine} from './drabina.js';
import {soneria,martillo,stworzReloj,kolo,CO,UDERZEN} from './reloj-torre.js';
const {THREE,V,w,tu,macierz,daj,grupa,klocek,decha,walec,toczony,rng,cele,mat,czas}=X,{sin,cos,PI,abs,hypot,max,min,atan2}=Math;
export const H1=5.6,P2=H1+.16,P3=10.11,WIEZA_M=()=>macierz(-13.5,0,-17.5,.7);
const A=1.74,r=rng(2217),ZL=0xb98a5c,SO=0xd2b07c,odc=(k,a=.12)=>new THREE.Color(k).multiplyScalar(1-a+r()*a*2),kul=(q,a=1,b=1,c=1,n=14)=>new THREE.SphereGeometry(q,n,max(6,n*.7|0)).scale(a,b,c);
const gl_=t=>{t=max(0,min(1,t));return t*t*(3-2*t)};
/* otwory: x0, x1, z0, z1 */
export const KLAPA1=[.72,1.64,-1.34,-.70],KLAPA2=[-1.77,-1.08,-1.02,.02];
/* płyta z otworem */
function plyta(mt,a,b,g,y,[x0,x1,z0,z1],k){const f=(p,q,s,t)=>q-p>.01&&t-s>.01&&daj(mt,klocek(q-p,g,t-s),(p+q)/2,y,(s+t)/2,0,0,0,k);f(-a,x0,-b,b);f(x1,a,-b,b);f(x0,x1,-b,z0);f(x0,x1,z1,b)}
const drabina=(x0,y0,z0,x1,y1,z1,wsp)=>{const dx=x1-x0,dy=y1-y0,dz=z1-z0,bok=abs(dx)>abs(dz)?[0,1]:[1,0];for(const e of [-1,1])kij(x0+bok[0]*e*.21,y0,z0+bok[1]*e*.21,x1+bok[0]*e*.19,y1,z1+bok[1]*e*.19,.030,ZL);for(let y=.30;y<dy-.25;y+=.30){const t=y/dy,x=x0+dx*t,z=z0+dz*t;if(wsp&&y>wsp&&y<wsp+.01)continue;kij(x-bok[0]*.21,y0+y,z-bok[1]*.21,x+bok[0]*.21,y0+y,z+bok[1]*.21,.017,SO)}};
/* ---------- to, co stoi na stałe i widać także z zewnątrz ---------- */
let blisko=()=>false,naDrab=()=>false,dzwon=null;
export function gora(){
  // strop nad izbą, podłoga komory zegara i podłoga pod dzwonem
  plyta('tynk',A+.02,A+.02,.10,H1+.05,KLAPA1,0xf4ecdc);for(let i=0;i<14;i++){const z=-A+.125+i*.2486;const [x0,x1,z0,z1]=KLAPA1,d=(a,b)=>daj('drewno',decha(b-a,.05,.242),(a+b)/2,P2-.025-r()*.004,z,0,0,0,odc(0xb08a5e));if(z>z0-.10&&z<z1+.10){d(-A,x0);d(x1,A)}else d(-A,A)}
  plyta('gladki',2.2,2.2,.22,10,KLAPA2,0xe8c88f);plyta('gladki',2.2,2.2,.02,P3-.004,KLAPA2,0xd8b890);
  for(const z of [-1.44,-.60])daj('drewno',klocek(1.12,.16,.12),1.18,H1-.08,z,0,0,0,0x7a5a3c);
  // rama klapy i podniesione skrzydło oparte o ścianę
  for(const [K,y] of [[KLAPA1,P2],[KLAPA2,P3]]){const [x0,x1,z0,z1]=K;for(const z of [z0,z1])daj('drewno',klocek(x1-x0+.12,.06,.07),(x0+x1)/2,y+.02,z,0,0,0,0x7a5a3c);for(const x of [x0,x1])daj('drewno',klocek(.07,.06,z1-z0),x,y+.02,(z0+z1)/2,0,0,0,0x7a5a3c)}
  w(macierz((KLAPA1[0]+KLAPA1[1])/2,P2+.03,KLAPA1[2]-.03,0,-.18),()=>{for(let i=0;i<4;i++)daj('drewno',decha(.60,.03,.225),-.345+i*.23,.30,0,0,PI/2,PI/2,odc(0xa07a50));for(const y of [.12,.48])daj('drewno',klocek(.90,.07,.03),0,y,.028,0,0,0,0x7a5a3c);daj('zelazo',obrecz(.045,.009,16),0,.50,.055)});
  // drabiny: pierwsza oparta przy prawej ścianie, druga w lewym przęśle
  const dr=(x0,y0,z0,x1,z1,y1)=>{const wy=.92,t=(y1+wy-y0)/(y1-y0);drabina(x0,y0,z0,x0+(x1-x0)*t,y1+wy,z0+(z1-z0)*t);return[[x0,y0,z0],[x0+(x1-x0)*t,y1+wy,z0+(z1-z0)*t]]},sw=(x,y,z)=>V(x,y,z).applyMatrix4(tu()),kie=tu().elements,ry=atan2(kie[8],kie[0]);
  {const [a,b]=dr(1.02,.16,-1.02,1.42,-1.02,P2);dodajDrabine({es:'la escalera de mano',pl:'drabina',st:sw(...a),sz:sw(...b),podl:P2,przed:sw(.56,.16,-.66),gora:sw(.30,P2,-.86),k:ry+PI/2}).zam=()=>!blisko()||naDrab()}
  {const [a,b]=dr(-1.42,P2,-.58,-1.42,-.92,P3);dodajDrabine({es:'la escalera de mano',pl:'drabina',st:sw(...a),sz:sw(...b),podl:P3,przed:sw(-1.40,P2,.26),gora:sw(-1.40,P3,.40),k:ry+PI}).zam=()=>!blisko()}
  // w łukach niski murek i żelazna balustrada, żeby nikt nie spadł, a z dołu było widać dzwon; przy otworze drewniana barierka
  for(let i=0;i<4;i++)w(macierz(0,0,0,i*PI/2),()=>{daj('tynk',klocek(2.12,.26,.18),0,P3+.12,1.86,0,0,0,0xfff6e6);daj('gladki',klocek(2.12,.06,.26),0,P3+.28,1.86,0,0,0,0xe8c88f);for(let j=0;j<17;j++)daj('zelazo',walec(.010,.010,.50,8),-.96+j*.12,P3+.55,1.86);daj('zelazo',klocek(2.10,.022,.030),0,P3+.36,1.86);daj('zelazo',klocek(2.10,.022,.030),0,P3+.80,1.86);daj('drewno',klocek(2.10,.05,.075),0,P3+.83,1.86,0,0,0,0x8a6844)});
  {const [x0,x1,z0,z1]=KLAPA2,y=P3;for(const [x,z] of [[x1+.05,z0+.02],[x1+.05,z1+.02]])daj('drewno',klocek(.055,.86,.055),x,y+.43,z,0,0,0,0x8a6844);kij(x1+.05,y+.82,z0-.02,x1+.05,y+.82,z1+.05,.024,0x9a7650);kij(x1+.05,y+.44,z0-.02,x1+.05,y+.44,z1+.05,.017,0x9a7650)}
  // po czym się chodzi i przez co się nie przejdzie, tylko na tych piętrach
  W.podloga(0,P2,0,2*A,2*A);W.podloga(0,P3,0,4,4);const s=(a,b,c,d,y,q=.05)=>Object.assign(W.sciana(a,b,c,d,q),{yy:y+.8,yr:1.4});s(-1.87,1.87,1.87,1.87,P2,.13);
  {const [x0,x1,z0,z1]=KLAPA1;s(x0+.04,z0,x0+.04,z1,P2,.02);s(x0+.04,z1,A,z1,P2,.02);s(x0+.04,z0+.02,x0+.04,-A,P2,.02)}{const [x0,x1,z0,z1]=KLAPA2;s(x1+.04,z0,x1+.04,z1,P3,.03);s(x0,z1+.02,x1+.04,z1+.02,P3,.02)}
  for(let i=0;i<4;i++)w(macierz(0,0,0,i*PI/2),()=>{s(-1.05,1.80,1.05,1.80,P3);s(1.045,1.045,2,1.045,P3);s(1.045,1.045,1.045,2,P3)});
  const prz=(x,z,q,y)=>{const p=V(x,0,z).applyMatrix4(tu());X.przeszkody.push({x:p.x,z:p.z,r:q,y})};prz(0,0,.47,P3);prz(.66,-1.36,.06,P2);for(let i=0;i<7;i++)prz(-.62+i*.31,1.28,.26,P2);/* stojak młotka */prz(.81,.90,.10,P3);
  // lina: przez strop, komorę i podłogę aż do ramienia przy belce dzwonu
  kij(.66,H1,-1.36,.66,12.28,-1.36,.014,0xd2b684,'lina');for(const y of [P2+.01,P3+.02])daj('zelazo',obrecz(.05,.012,18).rotateX(PI/2),.66,y,-1.36);
  // dzwon wisi na osi i naprawdę się kołysze
  const b=grupa(()=>{daj('braz',toczony([[0,.95],[.2,.93],[.33,.8],[.38,.45],[.5,.12],[.62,0],[.60,-.01],[.55,.02],[.44,.14],[.33,.46],[.28,.76],[0,.86]],36),0,-1.0,0,0,0,0,0xb98a3e);for(const [y,q] of [[.16,.492],[.21,.474],[.70,.358]])daj('braz',obrecz(q,.011,44).rotateX(PI/2),0,-1.0+y,0,0,0,0,0xa87a34);
    daj('drewno',klocek(1.9,.18,.18),0,.05,0,0,0,0,0x7a5a3c);for(const e of [-1,1]){daj('zelazo',klocek(.05,.24,.21),e*.24,.04,0);daj('zelazo',walec(.03,.03,.5,14).rotateZ(PI/2),e*1.16,.05,0)}daj('drewno',decha(1.40,.05,.09),.66,.07,-.70,PI/2,0,0,0x7a5a3c);
    daj('zelazo',walec(.016,.016,.86,8),0,-.58,0);daj('zelazo',kul(.085,1,1.1,1),0,-.98,0);daj('zelazo',walec(.03,.045,.09,12),0,-1.09,0)});b.position.copy(V(0,12.25,0).applyMatrix4(tu()));b.rotation.y=ry;X.scena.add(b);dzwon={b,a:0,v:0};
  for(const e of [-1,1])daj('drewno',klocek(.16,.14,.30),e*1.36,12.19,0,0,0,0,0x6b4a30);daj('drewno',klocek(.18,.18,4),1.50,12.42,0,0,0,0,0x7a5a3c);daj('drewno',klocek(.18,.18,4),-1.50,12.42,0,0,0,0,0x7a5a3c);
  const gl=martillo(P3),nag=()=>X.kam.position.y>P3+.4,c=(es,pl,x,y,z,q,dal,o)=>{const p=V(x,y,z).applyMatrix4(tu());cele.push({es,pl,p,q:p.clone(),r:q,dal,gdy:nag,...o})};
  c('el badajo','serce dzwonu',0,11.26,0,.12,5);c('el martillo','młotek',gl.x,gl.y,gl.z,.13,5);c('la barandilla','balustrada, barierka',0,P3+.8,1.86,.40,6);c('la trampilla','klapa',-1.42,P3+.05,-.45,.30,5);c('la cuerda','lina',.66,11.2,-1.36,.12,5);c('el arco','łuk',0,12.6,-1.8,.35,6);
}
/* ---------- lina na dworze: z krążka pod gzymsem, z drewnianą gałką na końcu; ciągnie się za nią naprawdę ---------- */
const LX=1.35,LZ=2.2,LG=6.25,LD=.86;let sznur=null;
const swiat_=(x,y,z)=>V(x,y,z).applyMatrix4(macierz(-13.5,0,-17.5,.7)),_c=swiat_(LX,0,LZ),_m=swiat_(LX,0,LZ+.29);
/* y: gdzie łapie się linę dolną łapą, skok: jak daleko się ją ściąga, stoi: miejsce dla tego, kto ciągnie */
export const CUERDA={x:_c.x,z:_c.z,y:.99,skok:.34,stoi:{x:_m.x,z:_m.z,k:.7+PI}};
export function cuerda(){
  /* żelazny wspornik z krążkiem i otwór w murze, w którym lina znika */
  daj('zelazo',klocek(.07,.16,.02),LX,LG+.02,2.01);daj('zelazo',klocek(.022,.03,.20),LX-.035,LG+.07,2.10);daj('zelazo',klocek(.022,.03,.20),LX+.035,LG+.07,2.10);daj('zelazo',walec(.012,.012,.10,10).rotateZ(PI/2),LX,LG+.02,LZ-.045);daj('drewno',walec(.045,.045,.026,20).rotateZ(PI/2),LX,LG+.02,LZ-.045,0,0,0,0x7a5a3c);
  daj('gladki',walec(.038,.038,.012,18).rotateX(PI/2),LX,LG+.062,2.004,0,0,0,0x1c1814);kij(LX,LG+.062,1.99,LX,LG+.066,LZ-.05,.014,0xd2b684,'lina');kij(LX,LG+.066,LZ-.05,LX,LG+.02,LZ,.014,0xd2b684,'lina');
  const L=LG-LD,g=grupa(()=>{daj('lina',walec(.015,.015,L,9),0,-L/2+.03,0,0,0,0,0xd2b684)}),k=grupa(()=>{daj('lina',kul(.030,1,1.1,1,12),0,.10,0,0,0,0,0xc8a870);daj('drewno',toczony([[0,-.062],[.022,-.060],[.042,-.040],[.048,-.012],[.040,.018],[.024,.036],[.018,.052],[0,.054]],24),0,0,0,0,0,0,0x8a5a34)});
  g.position.copy(V(LX,LG,LZ).applyMatrix4(tu()));k.position.copy(V(LX,LD,LZ).applyMatrix4(tu()));X.scena.add(g,k);sznur={g,k,L,y:k.position.y,d:0,t:9,m:0,s:0,sv:0}}
/* ---------- komora zegara ---------- */
let ZG=null;
export function komora(D){
  const S=(es,pl,x,y,z,q)=>{X.slowo(es,pl,x,y,z,q);cele.at(-1).wn='ladron2'},Y=P2,FE=0x4a4a4e,MO=0xc09a4a;
  D.wn2={id:'ladron2',x:D.wn.x,z:D.wn.z,m:D.wn.m,a:A+.12,b:A+.12,y0:P2,y1:9.6,dach:true,okna:[[0,A,0,-1]],yo:P2-.16,mieszka:'ladron',sila:.8};W.wnetrza.push(D.wn2);
  w(macierz(0,0,0),()=>{
    // tarcza od środka: mleczne szkło, przez które wpada dzień
    mat.tarcza??=new THREE.MeshStandardMaterial({color:0xf6ecd2,emissive:0xffe8b8,emissiveIntensity:.7,roughness:.8});daj('tarcza',new THREE.CircleGeometry(.60,36).rotateY(PI),0,8.3,1.985);for(let i=0;i<12;i++){const a=i*PI/6;daj('zelazo',klocek(.035,.12,.01),sin(a)*.42,8.3+cos(a)*.42,1.978,0,0,-a)}for(const e of [-1,1]){daj('drewno',klocek(.07,1.10,.09),e*.525,8.3,A-.02,0,0,0,0x7a5a3c);daj('drewno',klocek(1.12,.07,.09),0,8.3+e*.525,A-.02,0,0,0,0x7a5a3c)}
    // żelazna rama na dwóch belkach
    for(const z of [1.02,1.54])daj('drewno',klocek(1.5,.16,.14),0,Y+.08,z,0,0,0,0x6b4a30);for(const z of [1.05,1.51]){for(const e of [-1,1]){daj('zelazo',klocek(.05,1.62,.05),e*.60,Y+.97,z,0,0,0,FE);daj('zelazo',kul(.040),e*.60,Y+1.82,z)}for(const y of [.24,1.02,1.76])daj('zelazo',klocek(1.24,.05,.045),0,Y+y,z,0,0,0,FE)}for(const e of [-1,1])for(const y of [.24,1.76])daj('zelazo',klocek(.045,.045,.46),e*.60,Y+y,1.28,0,0,0,FE);
    // bęben z nawiniętym sznurem i ciężary, które schodzą do izby
    daj('drewno',walec(.115,.115,.20,26).rotateX(PI/2),-.18,Y+1.02,1.36,0,0,0,0x8a6844);for(let i=0;i<7;i++)daj('lina',obrecz(.122,.011,26),-.18,Y+1.02,1.278+i*.027,0,0,0,0xd2b684);
    for(const [x,z,y,q] of [[-1.38,1.30,2.55,.0],[-1.05,1.42,2.30,.09]]){kij(x,Y-.17,z,x,Y+y,z,.008,0xb09a70,'lina');daj('zelazo',obrecz(.075,.016,22),x+.07,Y+y+.02,z);daj('zelazo',klocek(.03,3.95-y,.03),x+.07,Y+(y+4.13)/2+.02,z-.03);if(!q)kij(x+.13,Y+y+.06,z,-.18-.10,Y+1.10,1.32,.008,0xb09a70,'lina')}
    soneria(D,Y,S);
    // pionowa oś od mechanizmu do tarczy
    daj('zelazo',walec(.012,.012,1.10,10),.20,Y+2.04-.02,1.62);daj('metal',walec(.055,.03,.04,16),.20,8.32,1.62,0,0,0,MO);kij(.20,8.30,1.66,0,8.30,1.66,.010,0x5a5a5e,'zelazo');kij(0,8.3,1.60,0,8.3,1.99,.014,0x5a5a5e,'zelazo');daj('metal',walec(.05,.05,.03,18).rotateX(PI/2),0,8.3,1.70,0,0,0,MO);
    // skrzynka ze smarem, szmaty na haku, stołek, na którym się czeka na pełną godzinę
    w(macierz(1.38,Y,.25,-PI/2),()=>{for(const e of [-1,1])for(const f of [-1,1])kij(e*.15,0,f*.12,e*.11,.42,f*.09,.017,0x8a6844);daj('drewno',walec(.17,.17,.035,26),0,.44,0,0,0,0,0xa07a50)});S('el taburete','stołek, taboret',1.38,Y+.42,.25,.18);
    w(macierz(1.50,Y,1.18,-.4),()=>{daj('metal',walec(.105,.10,.17,24),0,.085,0,0,0,0,0x5a6a5a);daj('kolor',kul(.095,1,.24,1),0,.165,0,0,0,0,0x8a6a2c);kij(.02,.16,0,.12,.40,.05,.010,0xb98a5c);S('la grasa','smar',0,.17,0,.13)});
    w(macierz(A-.02,Y+1.42,.72,-PI/2),()=>{daj('zelazo',klocek(.36,.035,.02),0,0,.01);for(const [x,k,h] of [[-.10,0xc8bca0,.34],[.08,0x9aa8b0,.28]]){const g=new THREE.PlaneGeometry(.17,h,8,8),q=g.attributes.position;for(let i=0;i<q.count;i++){const v=.5-q.getY(i)/h;q.setX(i,q.getX(i)*(.25+.75*v));q.setZ(i,.035+sin(q.getX(i)*70)*.010*v)}g.computeVertexNormals();daj('kolor',g,x,-h/2,0,0,0,0,k);daj('kolor',g.clone().rotateY(PI),x,-h/2,.06,0,0,0,k)}S('el trapo','szmatka, ścierka',-.08,-.16,.05,.16)});
    // kreski na ścianie: ktoś liczył, ile razy tu był
    w(macierz(-A+.006,Y+1.35,.72,PI/2),()=>{for(let i=0;i<17;i++)daj('kolor',klocek(i%5<4?.009:.15,i%5<4?.12:.009,.004),-.24+(i/5|0)*.17+(i%5<4?i%5*.030:.045),(r()-.5)*.012,0,0,0,i%5<4?(r()-.5)*.14:.6,0x3c342e)});
    S('el suelo','podłoga',-.3,Y+.02,0,.4);S('el engranaje','przekładnia zębata',-.18,Y+1.02,1.18,.34);S('el péndulo','wahadło',.20,Y+.50,1.10,.16);S('la pesa','ciężar, odważnik',-1.38,Y+.6,1.30,.14);S('la esfera','tarcza zegara',0,8.3,1.9,.50);S('el eje','oś',.20,Y+2.0,1.62,.12);S('la trampilla','klapa',1.18,Y+.35,KLAPA1[2],.30);S('la cuerda','lina',.66,Y+1.3,-1.36,.14)});
  /* koła chodzą wolno, wahadło w tempie prawdziwego zegara wieżowego */
  const k=(x,y,z,f)=>{const g=grupa(f);g.position.set(x,y,z);const o=new THREE.Group();o.applyMatrix4(D.m);o.add(g);(D.ruch??=[]).push(o);return g};
  ZG={a:k(-.18,Y+1.02,1.18,()=>kolo(.34,44,.045,MO)),b:k(.29,Y+1.30,1.18,()=>kolo(.20,26,.040,0xb0883e)),c:k(.20,Y+1.62,1.24,()=>kolo(.13,20,.030,MO,4)),w:k(.20,Y+1.76,1.12,()=>{daj('zelazo',walec(.007,.007,1.26,8),0,-.63,0);daj('metal',walec(.105,.105,.035,30).rotateX(PI/2),0,-1.26,0,0,0,0,MO);daj('metal',kul(.03),0,-1.38,0,0,0,0,MO)})};
}
/* ---------- lampa naftowa nad stołem: zbiornik, szkło, blaszany klosz i łańcuch; łańcuch biegnie przez bloczek do haka przy stole ---------- */
export function quinque(x,su,z,L,S,zar){const y=su-L;
  daj('zelazo',walec(.045,.045,.02,18).rotateX(PI/2),x,su-.06,z);kij(x,su,z,x,su-.06,z,.006,0x3a3a3c,'zelazo');for(let i=0,n=L/.042|0;i<n;i++)daj('zelazo',obrecz(.013,.0032,9).scale(.7,1.25,1),x+.045,su-.08-i*.042,z,i%2?PI/2:0);kij(x-.045,su-.06,z,A-.05,su-.62,z+.10,.0045,0x3a3a3c,'zelazo');kij(A-.05,su-.62,z+.10,A-.05,1.52,z+.10,.0045,0x3a3a3c,'zelazo');daj('zelazo',klocek(.05,.10,.03),A-.02,1.52,z+.10);
  w(macierz(x+.045,y,z),()=>{for(const e of [-1,1]){kij(0,.02,0,e*.15,-.16,0,.005,0x7a5a2a,'metal');kij(e*.15,-.16,0,e*.13,-.46,0,.005,0x7a5a2a,'metal')}daj('metal',obrecz(.132,.007,28).rotateX(PI/2),0,-.46,0,0,0,0,0xb08a44);
    daj('metal',toczony([[0,-.56],[.035,-.555],[.085,-.53],[.115,-.485],[.110,-.445],[.060,-.420],[.036,-.410],[.036,-.385],[.050,-.380],[.050,-.360],[0,-.358]],32),0,0,0,0,0,0,0xc09a4a);daj('metal',walec(.004,.004,.07,8).rotateZ(PI/2),.065,-.372,0,0,0,0,0xb08a44);daj('metal',walec(.013,.013,.006,14).rotateZ(PI/2),.10,-.372,0,0,0,0,0xb08a44);
    daj('szklo',new THREE.CylinderGeometry(.021,.034,.24,20,1,true),0,-.235,0);daj('szklo',kul(.045,1,.9,1,18),0,-.315,0);daj(zar,kul(.013,1,2.6,1,12),0,-.312,0);
    daj('metal',new THREE.CylinderGeometry(.050,.215,.105,32,1,true),0,-.165,0,0,0,0,0x7a4030);daj('kolor',new THREE.CylinderGeometry(.048,.212,.103,32,1,true).scale(-1,1,1),0,-.167,0,0,0,0,0xf4ead4);daj('metal',obrecz(.215,.004,32).rotateX(PI/2),0,-.218,0,0,0,0,0x7a4030)});
  S('el quinqué','lampa naftowa',x+.045,y-.34,z,.20);S('la mecha','knot',x+.045,y-.335,z,.025);S('la cadena','łańcuch',x+.045,su-L*.5,z,.10);S('la polea','bloczek, krążek',x,su-.06,z,.07);return[x+.045,y-.34,z]}
export const miejsceLampy=()=>V(.165,.16+H1-.16-3.05-.34+.02,.30).applyMatrix4(WIEZA_M());
/* ---------- co się tu dzieje i co można zrobić ---------- */
export function stworzCampanario(G){
  const {ja,DZ,poznaj}=G,naGorze=()=>ja.y>P3-.5&&hypot(ja.x+13.5,ja.z+17.5)<3;let takt=0,lat=null,h0=null,dzis=-1,bije=null;
  const teraz=()=>G.S().dz*24+G.S().h;
  /* szarpnięcie za linę: pół sekundy w dół, wtedy serce uderza, i wolniej z powrotem w górę */
  const ciagnij=(m=.9)=>{if(!sznur)return;sznur.t=0;sznur.m=m;const l=hypot(ja.x+13.5,ja.z+17.5);if(l<14)DZ.skrzyp(.45*(1-l/15))},DOL=.5;
  const uderz=m=>{if(dzwon)dzwon.v+=dzwon.a||dzwon.v?(dzwon.v<0?-m*.65:m*.65):m;const s=slychac();if(s)DZ.dzwon(s.g,s);G.sploszy?.()};
  function lina(dt){const q=sznur;if(!q||q.t>8)return;const b=q.t;q.t+=dt;if(b<DOL&&q.t>=DOL)uderz(q.m);const t=q.t;q.d=t<DOL?gl_(t/DOL):t<1.6?1-gl_((t-DOL)/1.1):0;q.k.position.y=q.y-CUERDA.skok*q.d;q.g.scale.y=1+CUERDA.skok*q.d/q.L;
    /* po puszczeniu lina jeszcze chwilę się kołysze */const o=t>1.6?.05*Math.exp(-(t-1.6)*.9)*sin((t-1.6)*4.2):0;q.g.rotation.x=o;if(t>7.9){q.g.rotation.x=0;q.g.scale.y=1;q.d=0}}
  const bij=(m=1.5)=>{if(dzwon&&abs(dzwon.a)<.4)dzwon.v+=m;DZ.dzwon()},w1=()=>!!G.wewn()?.startsWith('ladron');blisko=()=>w1()||naGorze();
  /* południe (życzenie OP): mechanizm zegara dwanaście razy podnosi młotek i spuszcza go na dzwon (reloj-torre.js). Im dalej od wieży,
     tym ciszej i ciemniej; w domu tłumią je ściany, a pod ziemią nie słychać nic */
  const slychacZ=(x,y,z,sila)=>{if(ja.jask)return null;const dx=x-ja.x,dz=z-ja.z,l=hypot(dx,dz,y-ja.y),wn=G.wewn(),t=wn&&!w1()?.42:1,bok=(-cos(ja.k)*dx+sin(ja.k)*dz)/max(l,1);return{g:t*min(1,sila/(l+14)),lp:min(12000,(wn&&!w1()?.35:1)*(900+260000/(l+18))),pan:.6*bok*min(1,l/20)}},slychac=()=>slychacZ(-13.5,12,-17.5,26);
  function poludnie(dt){const {h,dz}=G.S();if(h0!==null&&h0<12&&h>=12&&h-h0<1&&dzis!==dz){dzis=dz;bije={n:0,t:CO};G.sploszy?.()}h0=h;if(!bije)return;
    if((bije.t-=dt)<=0){bije.t+=CO;if(bije.n>=UDERZEN){bije=null;if(!G.P.poludnie&&slychac()?.g>.12&&G.wolno()){G.P.poludnie=1;G.zapisz();G.doSiebie('Doce campanadas. Son las doce.')}return}bije.n++;if(dzwon)dzwon.v+=.025;const s=slychac();if(s)DZ.dzwon(s.g,s)}}
  const wysoko=()=>ja.y>P2-.5&&hypot(ja.x+13.5,ja.z+17.5)<3,reloj=stworzReloj({...G,slychac:slychacZ,wysoko});naDrab=reloj.naDrabinie;
  return{reloj,naGorze,slychac,slychacZ,ciagnij,glebia:()=>sznur?.d||0,wSrodku:wn=>!!wn&&wn.startsWith('ladron'),wysoko,bij,
    /* lampa: kto ją zapali albo zgasi ręką, decyduje na trzy godziny gry; poza tym pali się, gdy Zorro nie śpi */
    lampa(d){const b=d?1:0,q=G.S().quin;G.D().czuwa=b;if(q&&(q.b!==b||teraz()>q.do)){if(!G.gosc())delete G.S().quin;return d}return q?q.v:d},
    regula(d){G.S().quin={v:d.v?1:0,b:G.D().czuwa?1:0,do:teraz()+3};return true},
    oferty(daje,patrzy,of,wn){if(!wn?.startsWith('ladron'))return;reloj.oferty(daje,patrzy,of,wn);if(wn==='ladron'){const p=miejsceLampy(),D=G.D();daje(patrzy(p.x,p.y,p.z,2.9,.42),()=>of('el quinqué','lampa naftowa',D.sw?'Apaga la mecha':'Enciende la mecha',()=>{poznaj('el quinqué','lampa naftowa',null,true);G.zrob('quinque',{v:D.sw?0:1})}))}},
    ofertyGora(daje,patrzy,of){const p=V(0,11.7,0).applyMatrix4(WIEZA_M());daje(patrzy(p.x,p.y,p.z,2.4,.6,[.6,.6,.6]),()=>of('la campana','dzwon','Toca',()=>{poznaj('la campana','dzwon',null,true);bij(.55)}))},
    bije:()=>bije&&{...bije,s:slychac(),a:dzwon?.a},
    tyk(dt,wn){poludnie(dt);lina(dt);if(dzwon&&(dzwon.a||dzwon.v)){dzwon.v+=(-9.2*sin(dzwon.a)-dzwon.v*.34)*dt;dzwon.a+=dzwon.v*dt;if(abs(dzwon.a)<.002&&abs(dzwon.v)<.004)dzwon.a=dzwon.v=0;dzwon.b.rotation.set(0,.7,0);dzwon.b.rotateX(dzwon.a)}
      reloj.tyk(dt,bije&&bije.n<UDERZEN?{n:bije.n,p:max(0,min(1,1-bije.t/CO))}:null,!!wn?.startsWith('ladron')||ja.y>=4&&hypot(ja.x+13.5,ja.z+17.5)<4,!bije&&!!dzwon&&(abs(dzwon.a)>.05||abs(dzwon.v)>.2));
      if(!ZG||!wn?.startsWith('ladron')&&ja.y<4)return;const t=czas.value,f=sin(t*PI),sk=Math.floor(t)+min(1,(t%1)*7);ZG.a.rotation.z=-sk*.0143;ZG.b.rotation.z=sk*.0143*44/26;ZG.c.rotation.z=-sk*2*PI/20;ZG.w.rotation.z=f*.075;mat.tarcza.emissiveIntensity=.10+.75*(1-G.noc());
      if(wn==='ladron2'&&Math.floor(t)!==takt){takt=Math.floor(t);DZ.tyk?.(takt%2)}}}}
