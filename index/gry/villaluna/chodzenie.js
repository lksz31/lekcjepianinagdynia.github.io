/* Mieszkańcy nigdy się nie przenoszą: każdy krok jest widoczny. Drogi liczy siatka co metr na całej okolicy (drogi
   bite są tańsze niż łąka), a wnętrze domu cioci – dokładniejsze szukanie z gra.js. */
import * as X from './silnik.js';
import {MLYN} from './molino.js';
import * as W from './swiat.js';
import {zawczasu} from './zawczasu.js';
import {doUV} from './klif.js';import {przyUliczce,naCuescie,PLACYK,DOL,GORA} from './cuesta-uklad.js';
import {KRAS,jezD,bagD,strumyk} from './kras.js';
import {gdzie,mokroD,naKladce} from './dorzecze.js';
import {naMogocie,naMostku,przyMostku,PRZEZ_MOSTEK} from './mogot.js';import {FARO} from './faro.js';
const X0=-196,Z0=-98,SZ=432,WY=334,N=SZ*WY,ix=(x,z)=>Math.round(x-X0)+Math.round(z-Z0)*SZ,srX=i=>X0+i%SZ,srZ=i=>Z0+(i/SZ|0);
const stan=new Int8Array(N),wys=new Float32Array(N),kosz=new Float32Array(N),g=new Float32Array(N),skad=new Int32Array(N),czas=new Int32Array(N),zam=new Int32Array(N);let bieg=0,kubly=null,mury=null;
const naMoscie=(x,z)=>Math.abs(z-X.MOST.z)<=1&&x>X.MOST.a-1.4&&x<X.MOST.b+1.4,naPomoscie=(x,z)=>Math.abs(x-73)<1.05&&z<-61.5&&z>-85.3||x>73&&x<77.2&&z<-79.4&&z>-85.3;
/* uliczka na skarpie: chodzi się środkiem (do WC m od osi) i po placyku; reszta zbocza do niej nie należy */
const WC=.74,UL=Math.fround(1.02),naUl=(x,z)=>{if(x<58||x>90||z<-54||z>32)return 0;const q=przyUliczce(x,z),w=Math.hypot(x-PLACYK.x,z-PLACYK.z);return q&&q[0]<WC&&!q[2].ziemia||w<PLACYK.r-.55?1:q&&q[0]<q[2].sz/2+.5&&!q[2].ziemia&&!(q[2]===DOL&&q[3]<.3||q[2]===GORA&&q[3]>GORA.L-.3)/* na plaży i na górze wchodzi się prosto z ziemi */?2:0};
const wysokosc=(x,z)=>naUl(x,z)===1?naCuescie(x,z):naMoscie(x,z)?W.grunt(x,z,X.MOST.y+1):naPomoscie(x,z)?W.grunt(x,z,X.MORZE+2):naKladce(x,z)?W.grunt(x,z,W.ziemia(x,z)+1.5):W.ziemia(x,z);
/* przeszkody i ściany rozłożone w kratkach co 8 m, żeby pole sprawdzało tylko swoją okolicę */
function przygotuj(){mury=new Map();for(const s of W.sciany){if(s.poz)continue;const r=s.r+.54;for(let a=Math.floor((Math.min(s.x1,s.x2)-r)/8);a<=Math.floor((Math.max(s.x1,s.x2)+r)/8);a++)for(let b=Math.floor((Math.min(s.z1,s.z2)-r)/8);b<=Math.floor((Math.max(s.z1,s.z2)+r)/8);b++){const k=a+','+b;(mury.get(k)||mury.set(k,[]).get(k)).push(s)}}
  kubly=new Map();for(const p of [...X.przeszkody,...OMIJAJ.map(([x,z,r])=>({x,z,r}))]){if(p.zywy||!p.r||p.poz)continue;const r=p.r+.34;for(let a=Math.floor((p.x-r)/8);a<=Math.floor((p.x+r)/8);a++)for(let b=Math.floor((p.z-r)/8);b<=Math.floor((p.z+r)/8);b++){const k=a+','+b;(kubly.get(k)||kubly.set(k,[]).get(k)).push([p.x,p.z,r])}}}
function wolne(i){ // 1 – można stanąć, 2 – nie
  if(stan[i])return stan[i]===1;if(!kubly)przygotuj();const x=srX(i),z=srZ(i),ul=naUl(x,z),h=wys[i]=wysokosc(x,z),most=naMoscie(x,z)||naPomoscie(x,z)||ul===1;let ok=ul!==2;/* mostek i ścieżka na mogot mają stałą drogę; do siatki należy tylko łąka przed drzwiami latarni */if(naMogocie(x,z,3)&&!(Math.hypot(x-FARO.x,z-FARO.z)<5.6&&z>FARO.z+2)||przyMostku(x,z)&&z<-59){stan[i]=2;return false}
  if(!most){if(h<X.MORZE+.12&&z<-40)ok=false;else if(gdzie(x,z)>=0&&!naKladce(x,z)&&mokroD(x,z)<.25)ok=false;else if(z>-66&&Math.abs(x-X.srodekRzeki(z))<28&&h<X.lustroRzeki(z)+.1)ok=false;else if(x>-2&&x<92&&z>45&&z<112&&(jezD(x,z)<.3||bagD(x,z)<.2||x>34&&x<KRAS.x0&&Math.abs(z-strumyk(x))<(x>40.4&&x<46?3:1.2)&&Math.abs(x-KRAS.brod)>.8||h<-18&&h<X.lustroRzeki(z)+.2))ok=false;
    // pod dźwigiem i przy krawędzi nikt nie chodzi
    else if(x>50&&x<84&&z<-22&&z>-56){const [u,v]=doUV(x,z);if(u<-9&&u>-15.4&&v>4.4&&v<13.4)ok=false}}
  if(ok&&!naMoscie(x,z))for(const [a,b,r] of ul===1?[]:kubly.get(Math.floor(x/8)+','+Math.floor(z/8))||[])if((x-a)**2+(z-b)**2<r*r){ok=false;break}
  if(ok&&!most)for(const s of mury.get(Math.floor(x/8)+','+Math.floor(z/8))||[]){const u=s.x2-s.x1,v=s.z2-s.z1,t=X.kl(((x-s.x1)*u+(z-s.z1)*v)/(u*u+v*v)),r=s.r+.52;if((x-s.x1-u*t)**2+(z-s.z1-v*t)**2<r*r){ok=false;break}}
  kosz[i]=ul===1?UL:most||Math.hypot(x,z)<X.PLAC+1?1:X.odDrogi(x,z)<2.2?1:1.75;stan[i]=ok?1:2;return ok}
/* teren albo przeszkody się zmieniły (działka gracza): okolica liczy się od nowa */
export function odswiezSiatke(x,z,r){kubly=null;for(let b=Math.floor(z-r);b<=z+r;b++)for(let a=Math.floor(x-r);a<=x+r;a++){const i=ix(a,b);if(i>=0&&i<N)stan[i]=0}kat.fill(0)}
/* Cała siatka liczy się zawczasu, w menu; dawniej każde pole liczyło się dopiero, gdy ktoś szukał drogi, i gra na chwilę stawała. Przeszkody i ściany,
   które doszły albo znikły między menu a pierwszą drogą, liczą się od nowa tylko w swojej okolicy */
let znane=null;const RZ=6;
zawczasu('chodzenie',()=>Array.from({length:Math.ceil(WY/RZ)},(_,k)=>()=>{znane??=[new Set(X.przeszkody),new Set(W.sciany)];for(let i=k*RZ*SZ;i<Math.min(N,(k+1)*RZ*SZ);i++)wolne(i)}));
const zeruj=(x0,z0,x1,z1)=>{for(let b=Math.floor(z0)-1;b<=z1+1;b++)for(let a=Math.floor(x0)-1;a<=x1+1;a++){const u=a-X0,v=b-Z0;if(u>=0&&v>=0&&u<SZ&&v<WY)stan[u+v*SZ]=0}};
function dolozone(){const [P,S]=znane;znane=null;kubly=null;const f=p=>{if(p.zywy||!p.r||p.poz)return;const r=p.r+.4;zeruj(p.x-r,p.z-r,p.x+r,p.z+r)},s=q=>{if(q.poz)return;const r=q.r+.6;zeruj(Math.min(q.x1,q.x2)-r,Math.min(q.z1,q.z2)-r,Math.max(q.x1,q.x2)+r,Math.max(q.z1,q.z2)+r)};
  const T=new Set(X.przeszkody),U=new Set(W.sciany);for(const p of T)if(!P.has(p))f(p);for(const p of P)if(!T.has(p))f(p);for(const q of U)if(!S.has(q))s(q);for(const q of S)if(!U.has(q))s(q);for(const [x,z,r] of OMIJAJ)f({x,z,r});kat.fill(0)}
const NACH=1.0,przejscie=(a,b,d)=>wolne(b)&&Math.abs(wys[a]-wys[b])<=NACH*d;
/* zakątek: kilka wolnych pól za stołem albo między płotem a ścianą, z których nie ma wyjścia; droga się tam nie zaczyna ani nie kończy */
const kat=new Int8Array(N);
function zakatek(o){if(naMogocie(srX(o),srZ(o)))return false;/* łąka pod latarnią jest mała, ale prowadzi z niej ścieżka */if(kat[o])return kat[o]===2;const l=[o],b=new Set(l);for(let n=0;n<l.length&&l.length<90;n++){const a=l[n];for(const d of [1,-1,SZ,-SZ]){const i=a+d;if(i<0||i>=N||b.has(i)||!przejscie(a,i,1))continue;b.add(i);l.push(i)}}const w=l.length<90;if(w)for(const i of l)kat[i]=2;else kat[o]=1;return w}
/* czy ostatnie dwa kroki do celu nie prowadzą przez stół, beczkę albo ścianę */
const odc=(x,z,a,b,c,d)=>{const u=c-a,v=d-b,t=X.kl(((x-a)*u+(z-b)*v)/(u*u+v*v||1));return Math.hypot(x-a-u*t,z-b-v*t)};
function czysto(a,b,x,z){for(const [p,q,r] of kubly.get(Math.floor(x/8)+','+Math.floor(z/8))||[])if(Math.hypot(p-x,q-z)>r-.28&&odc(p,q,a,b,x,z)<r-.24)return false;
  for(const s of W.sciany){if(s.poz)continue;const f=(p,q)=>(s.x2-s.x1)*(q-s.z1)-(s.z2-s.z1)*(p-s.x1),h=(p,q)=>(x-a)*(q-b)-(z-b)*(p-a);if(f(a,b)*f(x,z)<0&&h(s.x1,s.z1)*h(s.x2,s.z2)<0)return false}return true}
function najblizsze(x,z){const o=ix(x,z);if(o>=0&&o<N&&wolne(o)&&!zakatek(o))return o;let naj=99,k=-1;for(let r=1;r<7&&naj>r;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;const i=o+a+b*SZ;if(i<0||i>=N||!wolne(i))continue;const d=Math.hypot(srX(i)-x,srZ(i)-z);if(d>=naj||zakatek(i))continue;const e=d+(czysto(srX(i),srZ(i),x,z)?0:3);if(e<naj){naj=e;k=i}}return k}
/* najbliższe pewne miejsce dla kogoś, kto utknął: pole, z którego da się pójść dalej (co najmniej 1500 pól w zasięgu); e – skraj, s – krok za nim */
export function brzeg(x,z,wyjscie=()=>true,maks=44){if(!kubly)przygotuj();const l=[],zle=new Set();for(let b=Math.floor(z-maks);b<=z+maks;b++)for(let a=Math.floor(x-maks);a<=x+maks;a++){const i=ix(a,b),d=Math.hypot(a-x,b-z);if(i>=0&&i<N&&d<=maks)l.push([d,i])}l.sort((a,b)=>a[0]-b[0]);
  for(const [,i] of l){if(zle.has(i)||!wolne(i))continue;const b=new Set([i]),k=[i];let ok=false;for(let n=0;n<k.length&&!ok;n++)for(const d of [1,-1,SZ,-SZ]){const j=k[n]+d;if(j<0||j>=N||b.has(j)||!przejscie(k[n],j,1))continue;b.add(j);k.push(j);if(k.length>1500){ok=true;break}}
    if(!ok){for(const j of b)zle.add(j);continue}/* siatka liczy co metr, więc ciasny kąt między krzakiem a murem sprawdza się dokładnie tak, jak chodzi osoba grająca */if(!wyjscie(srX(i),srZ(i)))continue;
    /* kto ciągnie, stoi za skrajem, po drugiej stronie niż ten, kto woła */let naj=-9,s=i;const ex=srX(i),ez=srZ(i),u=ex-x,v=ez-z,m=Math.hypot(u,v)||1;for(const j of k.slice(0,60)){const p=srX(j)-ex,q=srZ(j)-ez,d=Math.hypot(p,q);if(d<1.3||d>3.3)continue;const o=(p*u+q*v)/(d*m)-Math.abs(d-1.9)*.4-Math.abs(wys[j]-wys[i])*.3;if(o>naj&&czysto(ex,ez,srX(j),srZ(j))){naj=o;s=j}}
    return{e:{x:ex,z:ez},s:{x:srX(s),z:srZ(s)}}}return null}
/* po linii prostej: czy każdy metr jest wolny i niezbyt stromy */
function prosto(x1,z1,x2,z2){const n=Math.ceil(Math.hypot(x2-x1,z2-z1)/.5);let p=ix(x1,z1);if(!wolne(p))return false;for(let i=1;i<=n;i++){const X_=x1+(x2-x1)*i/n,Z_=z1+(z2-z1)*i/n,q=ix(X_,Z_);if(naUl(X_,Z_)===2)return false;/* na uliczce nie ścina się zakrętów przez mur */if(q!==p&&!przejscie(p,q,1))return false;p=q}return true}
export const drogaCzysta=(a,b,x,z)=>czysto(a,b,x,z);
/* na moście wszyscy idą środkiem desek, a przy jego końcach najpierw stają na wprost wejścia */
const PAS=z=>X.MOST.z+X.kl((z-X.MOST.z)*.35,-.35,.35);
function przezMost(w,x1,z1){const o=[],K=[X.MOST.a-1,X.MOST.b+1];let p={x:x1,z:z1};for(const c of w){const E=K.filter(e=>(p.x-e)*(c.x-e)<0).sort((a,b)=>(a-b)*Math.sign(c.x-p.x));for(const e of E){const z=p.z+(c.z-p.z)*(e-p.x)/(c.x-p.x);if(Math.abs(z-X.MOST.z)<2.4)o.push({x:e,z:PAS(z)})}o.push(c.x>K[0]&&c.x<K[1]&&Math.abs(c.z-X.MOST.z)<1.7?{...c,z:PAS(c.z)}:c);p=c}return o}
/* miejsca, które mieszkańcy omijają, choć nic tam na stałe nie stoi (na przykład postój wozu): [x,z,promień] */
export const OMIJAJ=[];
export function trasa(x1,z1,x2,z2){const t=trasa0(x1,z1,x2,z2);return t&&przezMost(t,x1,z1)}
/* kolejka: kopiec w tablicy, posortowany po F (długość drogi i tego, co zostało) */
const F=new Float64Array(N);let kop=new Int32Array(1<<16),nk=0;
function doK(k){if(nk===kop.length){const w=new Int32Array(nk*2);w.set(kop);kop=w}const f=F[k];let i=nk++;while(i){const o=i-1>>1;if(F[kop[o]]<=f)break;kop[i]=kop[o];i=o}kop[i]=k}
function zK(){const w=kop[0],k=kop[--nk];if(nk){const f=F[k];let i=0;for(;;){let d=2*i+1;if(d>=nk)break;if(d+1<nk&&F[kop[d+1]]<F[kop[d]])d++;if(F[kop[d]]>=f)break;kop[i]=kop[d];i=d}kop[i]=k}return w}
function trasa0(x1,z1,x2,z2){
  if(znane)dolozone();if(!kubly)przygotuj();const s=najblizsze(x1,z1),c=najblizsze(x2,z2);if(s<0||c<0)return null;if(prosto(x1,z1,x2,z2))return[{x:x2,z:z2}];
  bieg++;const cx=c%SZ,cz=c/SZ|0,hh=i=>{const u=i%SZ-cx,v=(i/SZ|0)-cz;return Math.sqrt(u*u+v*v)},LK=lacznik();g[s]=0;czas[s]=bieg;skad[s]=-1;F[s]=hh(s);nk=0;doK(s);let n=0;
  while(nk&&n++<60000){const a=zK();if(zam[a]===bieg)continue;zam[a]=bieg;if(a===c)break;const ax=a%SZ,az=a/SZ|0,lk=LK[a];
    if(lk&&zam[lk[0]]!==bieg){const b=lk[0],q=g[a]+lk[2];if(czas[b]!==bieg||g[b]>q){czas[b]=bieg;g[b]=q;skad[b]=a;F[b]=q+hh(b);doK(b)}}
    for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){if(!u&&!v)continue;const i=ax+u,j=az+v;if(i<0||j<0||i>=SZ||j>=WY)continue;const b=i+j*SZ,d=u&&v?1.4142:1;if(zam[b]===bieg||!przejscie(a,b,d)||u&&v&&!(kosz[a]===UL&&kosz[b]===UL)/* wąska uliczka na skos */&&!(wolne(ax+u+az*SZ)&&wolne(ax+(az+v)*SZ)))continue;const q=g[a]+d*kosz[b];if(czas[b]===bieg&&g[b]<=q)continue;czas[b]=bieg;g[b]=q;skad[b]=a;F[b]=q+hh(b);doK(b)}}
  if(zam[c]!==bieg)return null;const l=[],LC=lacznik();for(let i=c;i>=0;i=skad[i]){l.unshift({x:srX(i),z:srZ(i),d:kosz[i]===1});const q=LC[skad[i]];if(q&&q[0]===i&&Math.hypot(srX(i)-srX(skad[i]),srZ(i)-srZ(skad[i]))>2)for(let j=q[1].length;j--;)l.unshift({x:q[1][j].x,z:q[1][j].z,s:1})}l[0]={x:x1,z:z1};
  /* zakręty prostują się, ale droga bita zostaje drogą: skróty najwyżej 12 m */
  const w=[];for(let i=0;i<l.length-1;){if(l[i].s||l[i+1].s){w.push(l[++i]);continue}let j=Math.min(l.length-1,i+(l[i].d?7:14));for(let q=i+1;q<=j;q++)if(l[q].s){j=q-1;break}while(j>i+1&&!prosto(l[i].x,l[i].z,l[j].x,l[j].z))j--;w.push(l[j]);i=j}/* cel bywa tuż przy ścianie (czyjś próg), więc ostatni krok jest zawsze prosty */
  const o=w.at(-1),od=o?Math.hypot(o.x-x2,o.z-z2):0;if(o&&od<3.2){if(prosto(o.x,o.z,x2,z2))w[w.length-1]={x:x2,z:z2};else w.push({x:x2,z:z2})}if(!w.length)w.push({x:x2,z:z2});return w}
/* łącznik: mostek ze ścieżką dookoła mogotu, w obie strony */
let lacz=null;const DLUG=l=>l.reduce((s,p,i)=>i?s+Math.hypot(p.x-l[i-1].x,p.z-l[i-1].z):0,0),lacznik=()=>lacz??=(()=>{const o={};for(const l of [PRZEZ_MOSTEK]){const a=najblizsze(l[0].x,l[0].z),b=najblizsze(l.at(-1).x,l.at(-1).z),d=DLUG(l);if(a<0||b<0)continue;o[a]=[b,l,d];o[b]=[a,[...l].reverse(),d]}return o})();
const obr=(k,c,t)=>k+Math.atan2(Math.sin(c-k),Math.cos(c-k))*t;
/* każ postaci dokądś iść; k – w którą stronę ma potem patrzeć; srodkiem – gotowe punkty na początek trasy (np. drzwi domu) */
export function kaz(q,x,z,k,o={}){if(q.dokad&&Math.hypot(q.dokad.x-x,q.dokad.z-z)<.3){q.dokad.k=k;return}q.za=null;if(Math.hypot(q.x-x,q.z-z)<.35){q.dokad=null;q.tr=null;q.k0=k;return}
  const p=o.srodkiem||[],s=p.at(-1)||q,t=o.gotowa||trasa(s.x,s.z,x,z);q.dokad={x,z,k};q.tr=t?[...p,...t]:null;q.v=o.v||1.55;q.brak=!t;q.czeka=0;q.byl=[{x:q.x,z:q.z}];if(!t)q.dokad=null}
/* na krętych schodach młyna dwie osoby się nie miną: mieszkaniec cofa się i przepuszcza gracza */
const naKretych=q=>naMostku(q.x,q.z)||q.wew&&q.y>FARO.y+.3&&Math.hypot(q.x-FARO.x,q.z-FARO.z)<3.2||q.wew&&q.y>MLYN.y+.3&&q.y<MLYN.y+3.0&&Math.hypot(q.x-MLYN.x,q.z-MLYN.z)<3.2;
export function staj(q){q.tr=null;q.dokad=null;q.za=null}
/* rzeczy, które ktoś położył na ziemi: {x,z,y,r}; mieszkańcy je obchodzą */
export const LEZA=new Set();
/* krok jednej postaci; zwraca, jak żywo idzie (0–1). ludzie: osoby grające w pobliżu */
export function krok(q,dt,ludzie,npc,przepros){
  if(q.za){const c=q.za();if(c){const d=Math.hypot(c.x-q.x,c.z-q.z);q.zaOd=(q.zaOd||0)-dt;if(d<2.1){q.tr=null}else if(q.zaOd<=0&&(d>3||q.tr)){q.zaOd=.7;const od=d>90?null:prosto(q.x,q.z,c.x,c.z)?[{x:c.x,z:c.z}]:trasa(q.x,q.z,c.x,c.z);q.tr=od}q.v=d>9?6.1:d>4.5?4.4:2.6}else q.tr=null}
  if(!q.tr||!q.tr.length){q.ide=X.mix(q.ide||0,0,1-Math.exp(-dt*8));return q.ide}
  let c=q.tr[0],a=c.x-q.x,b=c.z-q.z,d=Math.hypot(a,b);while(d<.22&&q.tr.length>1){(q.byl??=[]).push(q.tr.shift());if(q.byl.length>14)q.byl.shift();c=q.tr[0];a=c.x-q.x;b=c.z-q.z;d=Math.hypot(a,b)}
  if(d<.12){q.tr=null;if(q.dokad){q.k0=q.dokad.k??q.k;q.dokad=null}return q.ide}
  const n=Math.atan2(a,b);let v=q.v;
  // ktoś stoi na drodze: najpierw przystanąć, potem obejść
  let kto=null;for(const o of ludzie){const u=o.x-q.x,w=o.z-q.z,l=Math.hypot(u,w);/* liczy się tylko ktoś naprawdę na drodze: na wąskim pomoście mija się go o krok */if(l<1.25&&Math.abs((o.y??q.y)-q.y)<1.6&&u*a+w*b>0&&Math.abs(u*b-w*a)/(d+.001)<.68)kto=o}
  q.cisk=Math.max(0,(q.cisk||0)-dt);if(!kto&&!q.cisk)for(const i in npc){const o=npc[i];if(o===q||!o.jest)continue;const u=o.x-q.x,w=o.z-q.z,l=Math.hypot(u,w);if(l<.95&&(u*a+w*b)/(l*d+.001)>.5&&!(o.tr&&i<q.id)){kto=o;break}}
  if(kto){q.czeka=(q.czeka||0)+dt;v=0;if(q.czeka>.5&&q.byl?.length&&ludzie.includes(kto)&&naKretych(q)){przepros?.(q);q.tr=q.byl.reverse();q.byl=[];q.dokad=null;q.czeka=0;q.mysl=8;return q.ide}if(q.czeka>.8){q.czeka=0;if(ludzie.includes(kto)&&przepros)przepros(q);/* w wąskim przejściu mieszkańcy po chwili przeciskają się obok siebie */else if(!ludzie.includes(kto)&&(q.proby=(q.proby||0)+1)>2){q.proby=0;q.cisk=2.2}
    if(ludzie.includes(kto)&&!q.wDomu){/* osobę grającą obchodzi się krokiem w bok, a potem do przodu; najpierw z tej strony, gdzie jest luźniej, a gdy się nie uda, z drugiej */const fx=Math.sin(n),fz=Math.cos(n),bx=Math.cos(n),bz=-Math.sin(n);const lat=(kto.x-q.x)*bx+(kto.z-q.z)*bz,K=[lat-.86,lat+.86].sort((p,r)=>Math.abs(p)-Math.abs(r));let b=lat>0?-1:1;if((q.probG=(q.probG||0)+1)%2===0){b=-b;K.reverse()}
      for(const [i,s] of [...K,b*1.15,-b*1.15,b*1.7,-b*1.7].entries()){/* najpierw tuż obok, jeśli tamtędy da się też przejść dalej */if(i<2&&!wolne(ix(q.x+bx*s+fx*1.2,q.z+bz*s+fz*1.2)))continue;const x=q.x+bx*s,z=q.z+bz*s,x2=x+fx*2.1,z2=z+fz*2.1;if(!wolne(ix(x,z)))continue;while(q.tr.length>1&&Math.hypot(q.tr[0].x-q.x,q.tr[0].z-q.z)<2.6)q.tr.shift();if(d>2.4&&wolne(ix(x2,z2)))q.tr.unshift({x:x2,z:z2});q.tr.unshift({x,z});break}}
    else for(const s of [1,-1,1.8,-1.8]){const x=q.x+Math.cos(n)*s*1.15+Math.sin(n)*.8,z=q.z-Math.sin(n)*s*1.15+Math.cos(n)*.8;if(wolne(ix(x,z))||q.wDomu){q.tr.unshift({x,z});if(q.tr.length>2&&Math.hypot(q.tr[1].x-q.x,q.tr[1].z-q.z)<2)q.tr.splice(1,1);break}}}}
  else{q.czeka=Math.max(0,(q.czeka||0)-dt);if(!q.czeka)q.proby=q.probG=0}
  q.k=obr(q.k,n,1-Math.exp(-dt*7));const zw=Math.max(.15,Math.cos(Math.atan2(Math.sin(n-q.k),Math.cos(n-q.k)))),s=Math.min(d,v*zw*dt);let mx=a/d*s,mz=b/d*s;
  /* ciało o ciało: ruch w stronę kogoś, kto już jest blisko, zamienia się w obejście */if(!q.wDomu)for(const i in npc){const o=npc[i];if(o===q||!o.id||!tuStoi(o)||Math.abs(o.y-q.y)>1.5)continue;const u=q.x-o.x,w=q.z-o.z,l=Math.hypot(u,w)||.01,g=grub(q)+grub(o)+.03;if(l<g){const n=(mx*u+mz*w)/l;if(n<0){mx-=u/l*n;mz-=w/l*n}}}
  /* skrzynka albo kłoda na drodze: obejść z tej strony, z której bliżej; jeśli leży tam, dokąd się szło, wystarczy stanąć obok */
  if(LEZA.size&&!q.wDomu){q.omT=Math.max(0,(q.omT||0)-dt);for(const o of LEZA){if(!o.r||Math.abs(o.y-q.y)>1.2)continue;const u=q.x-o.x,w=q.z-o.z,l=Math.hypot(u,w)||.01,g=grub(q)*.8+o.r;if(l>g+.05)continue;if(Math.hypot(c.x-o.x,c.z-o.z)<g){if(q.tr.length>1){q.tr.shift();return q.ide}if(l<g+.04){q.tr=null;if(q.dokad){q.k0=q.dokad.k??q.k;q.dokad=null}return q.ide}}
    const n=(mx*u+mz*w)/l;if(n>=0)continue;if(!q.omT)q.omB=w*mx-u*mz>=0?1:-1;q.omT=1.2;const wy=Math.max(0,g-l)*dt*6;mx=q.omB*w/l*s+u/l*wy;mz=-q.omB*u/l*s+w/l*wy}}
  q.x+=mx;q.z+=mz;const y=naCuescie(q.x,q.z,1)??W.grunt(q.x,q.z,Math.max(q.y,wDomu(q)?q.y:wysokosc(q.x,q.z)));q.y=X.mix(q.y,y,1-Math.exp(-dt*12));q.krok+=s*2.1*1.3/q.h;
  q.ide=X.mix(q.ide||0,v?Math.min(1,.55+v*.12):0,1-Math.exp(-dt*8));return q.ide}
const wDomu=q=>q.wDomu;
/* Nikt w nikogo nie wchodzi. Każdy ma swoją grubość (z łapami i ogonem); kto idzie, ten się odsuwa na swoją prawą stronę,
   kto stoi, robi najwyżej pół kroku, a kto pracuje albo siedzi, zostaje na miejscu. */
const GRUB={benito:.40,carmen:.38,nico:.30,trini:.27,salva:.39,nuria:.36,quique:.31,remedios:.36,rosa:.38,paco:.37,maria:.42,ines:.42,luis:.41,pedro:.39,mar:.34,duende:.37,luz:.37,ladron:.42,kram:.33},grub=q=>GRUB[q.id]||.4;
export const odstep=(q,o)=>grub(q)+grub(o)+.1;
const tuStoi=q=>q.jest&&!q.wDomu&&!q.stol,twardy=q=>q.zaj||q.siad||q.rozm,naKroku=q=>q.tr?.[0]?.s;
const przesun=(q,x,z)=>{if(naMostku(q.x,q.z))return false;if(q.x>X.MOST.a&&q.x<X.MOST.b&&Math.abs(q.z-X.MOST.z)<1.2&&Math.abs(q.z+z-X.MOST.z)>.85)return false;const a=ix(q.x,q.z),b=ix(q.x+x,q.z+z);if(b!==a&&!wolne(b)&&wolne(a))return false;if(b!==a&&Math.abs(wysokosc(srX(a),srZ(a))-wysokosc(srX(b),srZ(b)))>.7)return false;q.x+=x;q.z+=z;return true};
export function rozsun(npc,dt){const l=[];for(const i in npc){const q=npc[i];if(q.id&&tuStoi(q))l.push(q)}
  for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const q=l[i],o=l[j];let a=o.x-q.x,b=o.z-q.z;const g=odstep(q,o),d=Math.hypot(a,b);if(d>=g||Math.abs(q.y-o.y)>1.5||naKroku(q)&&naKroku(o))continue;if(d<.02){a=Math.sin(i*2.4);b=Math.cos(i*2.4)}else{a/=d;b/=d}
    const w=s=>twardy(s)?0:s.tr?1:.35,wq=w(q),wo=w(o),s=wq+wo;if(!s)continue;/* futro już się styka: cofają się od razu, resztę odstępu robią powoli */const ile=Math.max(g-.09-d,Math.min(g-d,dt*4));let reszta=0;
    for(const [p,k,zn] of [[q,wq/s,-1],[o,wo/s,1]]){if(!k)continue;let x=a*zn*(ile*k+reszta),z=b*zn*(ile*k+reszta);/* z naprzeciwka: obaj w swoją prawą, więc się mijają */if(p.tr&&p.tr[0]){const u=p.tr[0].x-p.x,v=p.tr[0].z-p.z,m=Math.hypot(u,v)||1;if(-(u*a+v*b)*zn/m>.3){x+=-v/m*ile*.7*k;z+=u/m*ile*.7*k}}if(!przesun(p,x,z)&&!przesun(p,x,0)&&!przesun(p,0,z))reszta=ile*k}}}
/* miejsce dla kogoś, kto idzie tam, gdzie ktoś już stoi albo zaraz stanie: tuż obok, na wolnym gruncie */
export function obok(q,p,npc){const zajete=[];for(const i in npc){const o=npc[i];if(o===q||!o.id||!o.jest)continue;const c=o.zaj?o.mpr||o:o.dokad||(o.wDomu?W.DRZWI[i]:o);if(Math.hypot(c.x-p.x,c.z-p.z)<4)zajete.push([c,odstep(q,o)+.12])}
  const wolno=(x,z)=>zajete.every(([c,g])=>Math.hypot(c.x-x,c.z-z)>=g);if(wolno(p.x,p.z))return p;if(!kubly)przygotuj();const k0=p.k??0;for(const r of [1,1.35,1.8])for(const a of [1.57,-1.57,.8,-.8,2.4,-2.4,3.14,0]){const x=p.x+Math.sin(k0+a)*r,z=p.z+Math.cos(k0+a)*r;if(wolno(x,z)&&wolne(ix(x,z))&&czysto(p.x,p.z,x,z))return{...p,x,z}}return p}
