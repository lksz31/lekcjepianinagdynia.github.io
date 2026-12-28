/* Ścienny telefon na korbkę: drewniana skrzynka z dwoma dzwonkami, z prawej korba, z lewej widełki ze słuchawką na sznurze.
   Są dwa takie same i łączą się tylko ze sobą: jeden w latarni (faro.js), drugi w chacie Mariny (choza.js). Tu jest sam wygląd;
   kto dzwoni i kto odbiera, liczy telefono.js. aparat(id) woła się przy budowaniu wnętrza, w układzie ściany: x w prawo, y w górę, z od muru. */
import * as X from './silnik.js';
import {kij,obrecz} from './obejscia.js';
const {THREE,V,w,tu,macierz,daj,grupa,klocek,decha,walec,toczony}=X,{PI,sqrt,max,sin,cos}=Math;
const DR=0xa07a4e,DC=0x74502f,MO=0xc89a48,NI=0xb9bcc0,BA=0x2a2224,kul=(q,a=1,b=1,c=1,n=12)=>new THREE.SphereGeometry(q,n,max(6,n*.7|0)).scale(a,b,c);
/* gdzie wisi środek skrzynki, nad podłogą */
export const WYS=1.17;
/* id → {m: macierz ściany, gr: () => grupa wnętrza, w której stoją ruchome części} */
export const STACJE={};
/* środek uchwytu słuchawki na widełkach, oś korby, półeczka pod rękę */
export const WIDELKI=V(-.176,.030,.085),OS=V(.150,-.010,.070),RAMIE=.074,GALKA=.052,PULKA=V(.045,-.232,.150),SZNUR=V(-.070,-.205,.060);
export function aparat(id,S){STACJE[id]={m:tu().clone()};
  daj('drewno',decha(.62,.285,.022),0,.030,.011,0,0,PI/2,DC);daj('drewno',walec(.1425,.1425,.022,26).rotateX(PI/2),0,.335,.011,0,0,0,DC);
  // skrzynka z ramką na drzwiczkach
  daj('drewno',klocek(.225,.330,.125),0,-.015,.082,0,0,0,DR);for(const e of [-1,1]){daj('drewno',klocek(.245,.018,.142),0,-.015+e*.172,.084,0,0,0,DC);daj('drewno',klocek(.016,.300,.008),e*.092,-.015,.148,0,0,0,DC);daj('drewno',klocek(.184,.016,.008),0,-.015+e*.142,.148,0,0,0,DC);daj('metal',walec(.006,.006,.044,8),-.108,-.015+e*.095,.149,0,0,0,MO)}
  daj('metal',walec(.009,.011,.012,12).rotateX(PI/2),.088,-.015,.156,0,0,0,MO);
  // siateczka dzwonka na drzwiczkach
  daj('metal',new THREE.TorusGeometry(.043,.005,8,26),0,.030,.149,0,0,0,MO);for(let i=-3;i<4;i++)daj('metal',klocek(2*sqrt(max(0,.0018-(i*.012)**2)),.004,.004),0,.030+i*.012,.149,0,0,0,MO);
  // dwa gongi na wspornikach
  for(const e of [-1,1]){daj('metal',walec(.007,.007,.052,8).rotateX(PI/2),e*.056,.232,.048,0,0,0,NI);daj('metal',toczony([[.010,.030],[.030,.026],[.044,.014],[.051,-.004],[.052,-.010],[.047,-.008],[.038,.008],[.010,.022]],26).rotateX(PI/2),e*.056,.232,.080,0,0,0,NI);daj('metal',kul(.009,1,1,.6),e*.056,.232,.112,0,0,0,MO)}
  // pochyła półeczka, na której opiera się łapa
  daj('drewno',klocek(.245,.014,.150),0,-.236,.105,0,.30,0,DR);for(const e of [-1,1])daj('drewno',klocek(.014,.080,.090),e*.095,-.262,.060,0,0,0,DC);daj('drewno',klocek(.245,.018,.010),0,-.250,.178,0,.30,0,DC);
  // tulejki korby i widełek, przewód na izolatorach
  daj('metal',toczony([[.004,0],[.026,0],[.026,.008],[.013,.014],[.013,.020],[.004,.020]],18).rotateZ(-PI/2),.112,OS.y,OS.z,0,0,0,MO);daj('metal',klocek(.010,.070,.030),-.115,.075,.085,0,0,0,MO);
  for(const e of [-1,1]){kij(e*.018,.310,.030,e*.018,.93,.016,.0035,0x3a3028,'kolor');for(const y of [.50,.90])daj('gladki',toczony([[0,0],[.013,0],[.013,.012],[.008,.018],[.013,.024],[.010,.034],[0,.036]],12).rotateX(PI/2),e*.018,y,0,0,0,0,0xf6f2e8)}daj('gladki',toczony([[0,0],[.030,0],[.030,.010],[.018,.026],[0,.028]],16).rotateX(PI/2),0,.94,0,0,0,0,0xf6f2e8);
  S('el teléfono','telefon',0,-.03,.12,.20);S('la manivela','korba',OS.x+.05,OS.y,OS.z,.09);S('el timbre','dzwonek',0,.232,.09,.10);S('el auricular','słuchawka',WIDELKI.x,WIDELKI.y,WIDELKI.z,.11);S('el cable','przewód, kabel',0,.66,.02,.10)}
/* ---------- to, co się rusza ---------- */
/* słuchawka: uchwyt pionowo, muszle patrzą na +z; w górze ucho, na dole mikrofon */
const sluchG=()=>{daj('gladki',toczony([[0,-.090],[.0125,-.086],[.0150,-.060],[.0165,0],[.0150,.060],[.0125,.086],[0,.090]],16),0,0,-.010,0,0,0,BA);for(const e of [-1,1])daj('metal',walec(.0155,.0155,.010,16),0,e*.074,-.010,0,0,0,MO);
  daj('gladki',toczony([[0,-.018],[.020,-.016],[.031,-.004],[.034,.012],[.034,.020],[.028,.022],[.012,.014],[0,.014]],22).rotateX(PI/2),0,.094,.006,0,0,0,BA);daj('metal',new THREE.TorusGeometry(.031,.0035,8,24),0,.094,.026,0,0,0,MO);
  daj('gladki',toczony([[0,-.016],[.016,-.014],[.020,.002],[.027,.022],[.035,.040],[.031,.041],[.018,.020],[0,.016]],22).rotateX(PI/2),0,-.094,.002,0,-.32,0,BA);daj('metal',walec(.006,.006,.018,8),0,-.113,-.012,0,0,0,MO)};
const korbaG=()=>{daj('metal',walec(.008,.008,.046,10).rotateZ(PI/2),-.010,0,0,0,0,0,NI);daj('metal',klocek(.010,RAMIE+.016,.018),.014,-RAMIE/2,0,0,0,0,NI);daj('metal',walec(.005,.005,.050,8).rotateZ(PI/2),.036,-RAMIE,0,0,0,0,NI);daj('drewno',toczony([[0,-.026],[.012,-.024],[.017,-.008],[.017,.010],[.011,.024],[0,.026]],16).rotateZ(PI/2),GALKA-.004,-RAMIE,0,0,0,0,DC)};
/* widełki obejmują słuchawkę pod muszlą; gdy jest zdjęta, dźwignia idzie w górę */
const widG=()=>{daj('metal',klocek(.050,.012,.014),-.018,0,0,0,0,0,MO);daj('metal',new THREE.TorusGeometry(.023,.0052,8,18,PI*1.15).rotateX(PI/2).rotateY(-PI/2+.24),-.060,0,-.004,0,0,0,MO)};
const sercG=()=>{daj('metal',walec(.003,.003,.062,6),0,.031,0,0,0,0,NI);daj('metal',kul(.0105),0,.064,0,0,0,0,MO)};
const wsp={};
/* sznur: jedna rurka, której punkty przestawia się tylko wtedy, gdy słuchawka jest w ruchu */
const N=22,B=6,DL=1.02;
function sznur(){const g=new THREE.BufferGeometry(),p=new Float32Array((N+1)*B*3),n=new Float32Array((N+1)*B*3),c=new Float32Array((N+1)*B*3),u=new Float32Array((N+1)*B*2),ix=[];for(let i=0;i<=N;i++)for(let j=0;j<B;j++){const k=(i*B+j)*3,s=(i+j)%2?1:.62;c.set([.22*s,.10*s,.07*s],k);if(i<N){const a=i*B+j,b=i*B+(j+1)%B;ix.push(a,b,a+B,b,b+B,a+B)}}
  for(const [k,a,r] of [['position',p,3],['normal',n,3],['color',c,3],['uv',u,2]])g.setAttribute(k,new THREE.BufferAttribute(a,r));g.setIndex(ix);const m=new THREE.Mesh(g,X.mat.kolor);m.frustumCulled=false;m.castShadow=true;return m}
const _t=V(),_a=V(),_b=V(),_c=V(),_d=V();
export function ulozSznur(m,A,Z){const p=m.geometry.attributes.position,n=m.geometry.attributes.normal,d=A.distanceTo(Z),zw=sqrt(max(.0004,(DL*DL-d*d)*.375)),P=(t,o)=>o.lerpVectors(A,Z,t).setY(A.y+(Z.y-A.y)*t-4*zw*t*(1-t)+0);
  for(let i=0;i<=N;i++){const t=i/N;P(t,_t);P(Math.min(1,t+.02),_a);P(Math.max(0,t-.02),_b);_a.sub(_b).normalize();_c.set(0,0,1);if(Math.abs(_a.z)>.8)_c.set(1,0,0);_d.crossVectors(_a,_c).normalize();_c.crossVectors(_d,_a);
    for(let j=0;j<B;j++){const f=j/B*2*PI,x=cos(f),y=sin(f),k=i*B+j,nx=_d.x*x+_c.x*y,ny=_d.y*x+_c.y*y,nz=_d.z*x+_c.z*y;p.setXYZ(k,_t.x+nx*.0052,_t.y+ny*.0052,_t.z+nz*.0052);n.setXYZ(k,nx,ny,nz)}}p.needsUpdate=n.needsUpdate=true}
/* ruchome części jednego aparatu, we współrzędnych świata */
export function czesci(id){const s=STACJE[id],g=new THREE.Group(),os=(naz,f)=>{const o=new THREE.Group();o.add((wsp[naz]??=grupa(f)).clone());return o},sc=new THREE.Group();s.m.decompose(sc.position,sc.quaternion,sc.scale);g.add(sc);
  const kor=os('kor',korbaG),wid=os('wid',widG),ser=os('ser',sercG),sl=os('sl',sluchG),sz=sznur();kor.position.copy(OS);wid.position.set(-.115,.098,.085);ser.position.set(0,.176,.088);sc.add(kor,wid,ser);g.add(sl,sz);return{g,sc,kor,wid,ser,sl,sz}}
