/* Połów (życzenie OP): w dni parzyste rano Marina wiosłuje łódką do swojej boi, wyciąga sieć, wraca z rybami i niesie je w skrzynce na plac.
   Tam stoi przy stole: sąsiedzi kupują ryby, odbierają pieniądze za swój towar sprzedany na stałym lądzie i płacą jej za przewóz, a Inés
   co trzeci taki dzień oddaje jej kopertę z pensją za latarnię. Ryby może kupić też osoba grająca. W dni nieparzyste pływa barka (statki.js).
   S.pez = {e: 0 nic, 1 idzie do łódki (po drodze bierze skrzynkę sprzed domu), 2 na morzu, 3 niesie ryby na plac, 4 sprzedaje, 5 skrzynka
   czeka na stole, 6 niesie ją do domu; t – od kiedy; dz – dzień połowu; z: {ryba: ile}; f – gdzie skrzynka: 0 w łódce, 1 w łapach, 2 na stole,
   3 przed domem; by – kto już był; c: {id, h} – kto właśnie jest obsługiwany i od kiedy}. Gdzie jest łódka, każde urządzenie liczy z zegara. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {zawczasu} from './zawczasu.js';
import {GODZ} from './czas.js';
import {rozpisz} from './charla.js';
import {ROZMOWY} from './charla-dane.js';
import {ksztalt} from './bultos.js';
import {RODZAJE} from './ladunek.js';
import {cenaDla} from './handel.js';
import {graj} from './nagrania.js';
import {RZECZY} from './dane.js';
import {KOLEJ,DO,ZABIERA,PRZEWOZ,PENSJA,SCENY,DE_QUE,OFICIO,PESCA,PESCA_O,VIAJE,VIAJE_O,FARO,FARO_O,KUP_PEZ,MASZ,NIE_MA,MALO,WRACA,CIERRA} from './pesca-dane.js';
const {THREE,V,w,macierz,daj,grupa,klocek,decha,walec,toczony,scena,cele,rng,mix,gl,kl,MORZE}=X,{sin,cos,atan2,hypot,abs,max,min,PI,floor}=Math;
const kat=(a,b)=>atan2(b.x-a.x,b.z-a.z),kul=(q,a=1,b=1,c=1,n=12)=>new THREE.SphereGeometry(q,n,max(6,n*.7|0)).scale(a,b,c);
/* ---------- gdzie i kiedy ---------- */
const PORT={x:75.75,z:-75.6,k:0},BRZEG={x:74.0,z:-75.9},BOJA={x:89.3,z:-112.3},KOL=['sardina','dorada','pulpo'];
/* stół z rybami: na skraju placu, przodem do fontanny */
const STOL={x:3.1,z:9.15,k:PI+.32,y:.56},wSt=(a,b)=>({x:STOL.x+cos(STOL.k)*a+sin(STOL.k)*b,z:STOL.z-sin(STOL.k)*a+cos(STOL.k)*b}),MAR={...wSt(-.05,-.72),k:STOL.k},KUPUJE={...wSt(-.10,.98),k:STOL.k+PI};
const dom=(()=>{let d=null;return()=>d??=(()=>{const m=W.DRZWI.mar,s=sin(m.k),c=cos(m.k);return{x:m.x+c*1.05-s*.25,z:m.z-s*1.05-c*.25,k:m.k,st:{x:m.x+c*.85+s*.55,z:m.z-s*.85+c*.55,k:m.k+PI}}})()})();
const krzywa=l=>{const c=new THREE.CatmullRomCurve3(l.map(([x,z])=>V(x,0,z)),false,'centripetal');c.arcLengthDivisions=300;return c};
const TAM=krzywa([[75.75,-75.6],[76.1,-73.6],[78.0,-71.9],[80.7,-73.3],[82.2,-78.5],[84.2,-91],[87,-105.5],[87.9,-112.2]]),ZPOW=krzywa([[87.9,-112.2],[88.0,-108.8],[85.9,-99],[81.6,-87.5],[79.3,-80.9],[77.5,-77.9],[76.1,-76.7],[75.75,-75.6]]);
/* sekundy: wejście, droga, sieć, droga, zejście */
const T1=5,T2=31,T3=44,T4=31,T5=5.5,RAZEM=T1+T2+T3+T4+T5,SIEC=[3.5,T3-7],OBROT=5;
const _p=V(),_q=V(),_m=new THREE.Matrix4();
const kC=(c,u)=>{const d=c.getTangentAt(kl(u,.001,.999),_q);return atan2(d.x,d.z)};
export function tor(s){if(s<=T1||s>=RAZEM-T5)return{...PORT,v:0};
  if(s<T1+T2){const t=(s-T1)/T2,u=t<.12?t*t/.24:t>.88?1-(1-t)*(1-t)/.24*1:t-.06,e=kl(t<.12?u*.5/.44*.88:t>.88?1-(1-t)*(1-t)/.24:mix(.0568,.94,(t-.12)/.76),0,1),c=TAM.getPointAt(e,_p);return{x:c.x,z:c.z,k:mix(PORT.k,kC(TAM,e),gl(0,.10,t)),v:min(1,t*8,(1-t)*8)}}
  const k0=kC(TAM,1),k1=kC(ZPOW,0),dk=atan2(sin(k1-k0),cos(k1-k0));if(s<T1+T2+T3){const t=s-T1-T2,c=TAM.getPointAt(1,_p),o=gl(T3-OBROT,T3,t);return{x:c.x,z:c.z,k:k0+dk*o,v:0,obr:t>T3-OBROT?1:0,lowi:t}}
  const t=(s-T1-T2-T3)/T4,e=t<.12?t*t/.24*1.1364*.88/.88:t>.86?1-(1-t)*(1-t)/.28:mix(.0682,.93,(t-.12)/.74),c=ZPOW.getPointAt(kl(e,0,1),_p),k=kC(ZPOW,e),d=atan2(sin(PORT.k-k),cos(PORT.k-k));return{x:c.x,z:c.z,k:k+d*gl(.93,1,t),v:min(1,t*8,(1-t)*7)}}
/* ---------- łódka: klepki na zakładkę, ławeczki, dulki ---------- */
const LA=-1.95,LB=2.2,NZ=24,pol=t=>t<.45?mix(.50,.76,gl(0,.45,t)):.76*Math.pow(max(0,1-Math.pow((t-.45)/.55,2.3)),.8)+.012,gora=t=>.48+.09*(1-t)*(1-t)+.27*t*t*t,dol=t=>mix(-.24,.14,gl(.76,1,t))+.07*gl(.2,0,t);
const pk=(t,u,o=0)=>{const b=max(.008,pol(t)+o),y0=dol(t)-o*.6,y1=gora(t);return[b*Math.pow(sin(u*PI/2),.66),y0+(y1-y0)*Math.pow(u,1.55),LA+(LB-LA)*t+(u-.3)*.22*gl(.75,1,t)]};
function klepka(a,b,kol,o0,o1,wn){for(const q of [-1,1]){const p=[],uv=[],ix=[],n=4;for(let i=0;i<=NZ;i++)for(let j=0;j<n;j++){const u=mix(a,b,j/(n-1)),[x,y,z]=pk(i/NZ,u,mix(o0,o1,j/(n-1)));p.push(q*x,y,z);uv.push(z*.6,y*.8)}for(let i=0;i<NZ;i++)for(let j=0;j<n-1;j++){const c=i*n+j,d=c+n,f=[c,d,c+1,d,d+1,c+1];if((q>0)!==!!wn)ix.push(f[0],f[2],f[1],f[3],f[5],f[4]);else ix.push(...f)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();daj(wn?'drewno':'gladki',g,0,0,0,0,0,0,kol)}}
const rura=(l,g,kol,mt='drewno',n=26)=>daj(mt,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map(q=>V(...q)),false,'centripetal'),n,g,7),0,0,0,0,0,0,kol);
const szer=z=>pol((z-LA)/(LB-LA)),DULKA={z:-.26,y:.60},SIEDZ=.34;
function kadlub(){const r=rng(415),D=(k=.8)=>new THREE.Color(1,.86,.68).multiplyScalar(k+r()*.26);
  for(let j=0;j<6;j++)klepka(j/6,(j+1)/6+.015,j<2?0x8a3a30:j===5?0xf1e7d2:j%2?0x2f6a9a:0x356fa2,.020,.004);klepka(.02,.985,0xc9ab82,-.028,-.028,1);
  // pawęż
  {const n=9,p=[],uv=[],ix=[];for(const q of [-1,1])for(let j=0;j<=n;j++){const [x,y,z]=pk(0,j/n,.004);p.push(q*x,y,z);uv.push(q*x,y)}for(let j=0;j<n;j++){const a=j,b=j+n+1;ix.push(a,a+1,b,a+1,b+1,b)}for(const o of [0,1]){const g=new THREE.BufferGeometry(),I=ix.slice();if(o)for(let i=0;i<I.length;i+=3)[I[i],I[i+1]]=[I[i+1],I[i]];g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(I);g.computeVertexNormals();daj(o?'drewno':'gladki',g,0,0,o?.018:0,0,0,0,o?0xc9ab82:0x2f6a9a)}}
  // żebra, podłoga, ławeczki, relingi
  for(const t of [.16,.30,.44,.58,.72,.84])rura(Array.from({length:15},(_,i)=>{const e=(i-7)/7,[x,y,z]=pk(t,abs(e)*.97,-.036);return[Math.sign(e)*x,y,LA+(LB-LA)*t]}),.016,0x9a7a54,'drewno',30);
  /* szczelne dno: od burty do burty, powyżej wody */{const p=[],uv=[],ix=[],y=.022;for(let i=0;i<=NZ;i++){const t=i/NZ;let u=0,z=LA+(LB-LA)*t;for(let j=0;j<60;j++){const q=pk(t,j/60,-.030);if(q[1]>y)break;u=j/60}const [x]=pk(t,u,-.024);for(const q of [-1,1]){p.push(q*(u?x:.004),y,z);uv.push(q*x,z*.6)}}for(let i=0;i<NZ;i++){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();daj('drewno',g,0,0,0,0,0,0,0x8a6a48)}
  for(let i=0;i<7;i++){const x=(i-3)*.115;daj('drewno',decha(.106,.018,2.5-abs(i-3)*.22),x,.040,-.10,0,0,0,D(.70))}
  for(const [z,g] of [[-1.34,.30],[.06,.24],[1.12,.24]])daj('drewno',decha(2*szer(z)*.955,.034,g),0,SIEDZ-.017,z,0,0,0,D(.86));
  for(const q of [-1,1]){rura(Array.from({length:14},(_,i)=>{const [x,y,z]=pk(i/13,1);return[q*(x-.004),y+.012,z]}),.030,0xc79a5c);daj('drewno',klocek(.07,.045,.26),q*(szer(DULKA.z)-.002),.555,DULKA.z,0,0,0,0x94714c);for(const e of [-1,1])daj('drewno',walec(.011,.013,.10,7),q*(szer(DULKA.z)),.61,DULKA.z+e*.040,0,0,0,0x6f5238)}
  daj('zelazo',new THREE.TorusGeometry(.040,.008,6,16),0,.62,LB-.13,0,0,0);rura([[0,.60,LB-.10],[.10,.40,1.75],[.22,.30,1.5],[.05,.33,1.35]],.012,0xc9ab78,'lina',18);for(let i=0;i<3;i++)daj('lina',new THREE.TorusGeometry(.13-i*.006,.014,5,20).rotateX(PI/2),.12,.045+i*.026,1.56,0,0,0,0xc9ab78);
  // czerpak i kamień zamiast kotwicy
  w(macierz(-.24,.05,-.78,.6),()=>{daj('drewno',toczony([[0,.004],[.060,.004],[.072,.075],[.066,.075],[.055,.014],[0,.014]],14),0,0,0,0,0,0,0xa8845a);daj('drewno',walec(.010,.012,.16,7).rotateZ(PI/2),.14,.055,0,0,0,0,0x8a6a44)});daj('skala',new THREE.IcosahedronGeometry(.085,1).scale(1.2,.7,1),.30,.06,.62,.6,0,0,0xb9b2a4)}
const wioslo=()=>grupa(()=>{daj('drewno',walec(.017,.020,1.62,9).rotateZ(PI/2),.29,0,0,0,0,0,0xd2ab74);daj('drewno',walec(.015,.015,.14,9).rotateZ(PI/2),-.50,0,0,0,0,0,0xf0e0c0);const g=new THREE.BoxGeometry(.46,.018,.13,8,1,4),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=(p.getX(i)+.23)/.46;p.setZ(i,p.getZ(i)*mix(.30,1,gl(0,.45,x))*(x>.9?.88:1));p.setY(i,p.getY(i)*mix(1.6,.7,x))}g.computeVertexNormals();daj('drewno',g,1.27,0,0,0,0,0,0xe2c08a);daj('gladki',walec(.0215,.0215,.10,9).rotateZ(PI/2),0,0,0,0,0,0,0x5a3a26);daj('gladki',new THREE.BoxGeometry(.07,.020,.118),1.44,0,0,0,0,0,0x2f6a9a)});
/* sieć: płat przewieszony przez burtę i kupka na dnie */
const siec=(f,nx,ny,sx,sy,kol)=>{const g=new THREE.PlaneGeometry(1,1,nx,ny),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const a=p.getX(i)+.5,b=p.getY(i)+.5,[x,y,z]=f(a,b);p.setXYZ(i,x,y,z);u.setXY(i,a*sx,b*sy)}g.computeVertexNormals();daj('siatka',g,0,0,0,0,0,0,kol)};
const plat=()=>grupa(()=>{const b=szer(-.05),S=[[b+.02,-.45],[b+.05,.10],[b+.055,.50],[b-.02,.575],[b-.18,.44],[b-.42,.22],[b-.62,.10]];siec((a,t)=>{const i=min(S.length-2,floor(t*(S.length-1))),e=t*(S.length-1)-i,z=(a-.5)*mix(.95,.40,gl(.2,.6,t));return[mix(S[i][0],S[i+1][0],e)+.02*sin(a*17+t*9),mix(S[i][1],S[i+1][1],e)+.012*sin(a*23),z-.05]},16,18,3,5,0x3f7a74);for(let i=0;i<4;i++)daj('gladki',kul(.030,1,1,1.4,9),b+.07-(i>1?.10:0),[.02,.33,.60,.50][i],[-.38,-.30,.12,-.16][i],0,0,0,0xe07a28)});
const kupka=()=>grupa(()=>{for(const [r0,h0,k,f] of [[.30,.15,0x3f7a74,0],[.24,.19,0x4a8a80,2]])siec((a,t)=>{const o=a*2*PI,q=t*r0*(1+.18*sin(o*3+f));return[-.02+sin(o)*q,.03+h0*(1-t*t)+.022*sin(o*7+t*11+f),.62+cos(o)*q*.95]},26,8,8,2,k);for(let i=0;i<7;i++)daj('gladki',kul(.028,1,1,1.4,9),-.02+sin(i*2.4)*.20,.10+.05*(i%3),.62+cos(i*2.4)*.18,i,0,0,0xe07a28)});
/* ---------- skrzynka z rybami ---------- */
const SW=.54,SG=.36,SH=.13;
const skrzynka=()=>grupa(()=>{const r=rng(88),k=()=>new THREE.Color(0xd2b488).multiplyScalar(.86+r()*.22);for(let i=0;i<4;i++)daj('drewno',decha(SW,.012,SG/4-.008),0,.010,-SG/2+SG/8+i*SG/4,0,0,0,k());for(const q of [-1,1])for(const y of [.036,.098]){daj('drewno',decha(SW,.050,.012),0,y,q*(SG/2-.006),0,0,0,k());daj('drewno',decha(SG-.024,.050,.012).rotateY(PI/2),q*(SW/2-.006),y,0,0,0,0,k())}for(const q of [-1,1])for(const p of [-1,1])daj('drewno',klocek(.022,SH-.004,.022),q*(SW/2-.024),SH/2,p*(SG/2-.024),0,0,0,0xa8845a);
  /* wilgotne liście paproci pod rybami */for(let i=0;i<9;i++)w(macierz(-.22+(i%5)*.11,.030+r()*.010,i<5?-.10:.10,r()*6),()=>{for(let j=0;j<7;j++)for(const q of [-1,1])daj('kolor',kul(.018,1.9-j*.16,.10,.42,6),q*(.026-j*.002),0,-.07+j*.022,q*.5,0,0,j%2?0x4f7f3a:0x5f9046);daj('kolor',walec(.0016,.0022,.15,4).rotateX(PI/2),0,0,-.01,0,0,0,0x4a6a30)})});
const MIEJSCE={sardina:i=>[-.205+(i%4)*.058+(i>7?.028:0),.052+floor(i/4)*.017,(i%8<4?-.078:.082),PI/2+(i*37%9-4)*.03],dorada:i=>[.075+(i%3)*.075,.058+floor(i/3)*.030,(i%2?.020:-.018),PI/2+(i*31%7-3)*.045],pulpo:()=>[.20,.070,.10,2.6]};
const porcje={},porcja=(i,n)=>porcje[i+n]??=grupa(()=>{for(let j=0;j<n;j++){const [x,y,z,k]=MIEJSCE[i](j);w(macierz(x,y,z,k),()=>ksztalt(i,rng(7+j)))}});
/* ---------- stół na placu ---------- */
function stol(){const r=rng(52),D=k=>new THREE.Color(k).multiplyScalar(.86+r()*.26),y=W.ziemia(STOL.x,STOL.z);w(macierz(STOL.x,y,STOL.z,STOL.k),()=>{for(let i=0;i<4;i++)daj('drewno',decha(1.42+(i%2)*.03,.028,.142),(r()-.5)*.02,STOL.y-.014,-.225+i*.15,0,0,0,D(0xb99a72));for(const q of [-1,1])w(macierz(q*.50,0,0),()=>{daj('drewno',klocek(.055,.055,.58),0,STOL.y-.056,0,0,0,0,0x8a6a48);for(const e of [-1,1])for(const f of [-1,1])daj('drewno',walec(.016,.020,STOL.y-.04,7),f*.075,(STOL.y-.07)/2,e*.235,0,e*.10,-f*.22,0x94714c);daj('drewno',klocek(.030,.030,.44),0,.20,0,0,0,0,0x84624a)});
    /* deska do sprawiania, nóż, szary papier pod kamieniem, wiadro z wodą */daj('drewno',decha(.34,.022,.22),.44,STOL.y+.011,-.06,.12,0,0,0xd8bd92);w(macierz(.47,STOL.y+.026,-.03,.55),()=>{daj('metal',klocek(.15,.003,.024),0,0,0,0,0,0,0xc8ccd0);daj('drewno',klocek(.085,.014,.020),-.115,.002,0,0,0,0,0x5a3a26)});for(let i=0;i<5;i++)daj('kolor',klocek(.24,.0022,.18),-.52,STOL.y+.002+i*.0026,-.10,-.12+(i%3-1)*.05,0,0,i%2?0xc8a878:0xbf9d6c);daj('skala',new THREE.IcosahedronGeometry(.032,1).scale(1.3,.75,1),-.50,STOL.y+.034,-.09,.4,0,0,0xb0aa9c);
    w(macierz(.44,0,.13),()=>{daj('metal',toczony([[0,.005],[.095,.005],[.125,.22],[.132,.225],[.120,.22],[.090,.015],[0,.015]],22),0,0,0,0,0,0,0xa4aeb6);daj('szyba',walec(.114,.114,.005,20),0,.165,0);daj('zelazo',new THREE.TorusGeometry(.126,.0045,5,18,PI),0,.225,0,.4,1.35,0)})});
  for(const a of [-.45,0,.45]){const p=wSt(a,0);X.przeszkody.push({x:p.x,z:p.z,r:.30,y})}}
export function stworzPesce(G){
  const {npc,ja,P,corro,charla,statki}=G,S=()=>G.S(),st=()=>S()?.pez,teraz=()=>S().dz*24+S().h,blisko=(q,m,d)=>!!q&&hypot(q.x-m.x,q.z-m.z)<d,naMiejscu=(id,m,d=.75)=>blisko(npc[id],m,d)&&!npc[id].tr;
  const g=new THREE.Group();g.rotation.order='YXZ';g.visible=false;scena.add(g);const sk=new THREE.Group();sk.rotation.order='YXZ';sk.visible=false;scena.add(sk);
  let kad=null,wl=[],pl,ku,boja,cuma,ryby=[],pelna=new THREE.Group(),stan='';
  const kroki=[()=>{kad=grupa(kadlub);g.add(kad)},()=>{wl=[1,-1].map(q=>{const o=wioslo();o.rotation.order='YZX';o.position.set(q*(szer(DULKA.z)-.002),DULKA.y,DULKA.z);g.add(o);return{o,q}})},()=>{pl=plat();ku=kupka();g.add(pl,ku)},
    ()=>{boja=grupa(()=>{daj('gladki',toczony([[0,-.16],[.07,-.15],[.15,-.05],[.17,.03],[.13,.12],[.05,.16],[0,.16]],18),0,0,0,0,0,0,0xe0552a);daj('gladki',walec(.171,.171,.05,18),0,.02,0,0,0,0,0xf4ecdc);daj('drewno',walec(.012,.014,1.15,7),0,.62,0,0,0,0,0xb08a5c);daj('kolor',new THREE.PlaneGeometry(.26,.18,6,3),.135,1.08,0,0,0,0,0xf0c030);daj('kolor',new THREE.PlaneGeometry(.26,.18,6,3).rotateY(PI),.135,1.08,-.002,0,0,0,0xf0c030)});scena.add(boja)},
    ()=>{sk.add(skrzynka(),pelna)},()=>{for(const i of KOL)porcja(i,1);ryby=[0,1,2,3].map(j=>{const o=porcja(j===2?'dorada':'sardina',1).clone();const G_=new THREE.Group();o.position.set(...MIEJSCE[j===2?'dorada':'sardina'](0).slice(0,3).map(v=>-v));G_.add(o);G_.visible=false;g.add(G_);return G_})},
    ()=>{cuma=grupa(()=>{rura([[74.35,MORZE+1.18,-74.3],[74.75,MORZE+.86,-74.1],[75.3,MORZE+.62,-73.7],[75.74,MORZE+.60,-73.55]],.011,0xc9ab78,'lina',16);for(let i=0;i<2;i++)daj('lina',new THREE.TorusGeometry(.10,.013,5,16).rotateX(PI/2),74.25,MORZE+1.17+i*.024,-74.3,0,0,0,0xc9ab78)});scena.add(cuma)}];
  let gotowe=0;const buduj=()=>{while(gotowe<kroki.length)kroki[gotowe++]()};let stolik=0;const postaw=()=>{if(!stolik){stolik=1;scena.add(grupa(stol))}};zawczasu('pesca',()=>[()=>postaw(),...kroki.map((_,i)=>()=>{if(gotowe===i)kroki[gotowe++]()})]);
  /* słowa w świecie */
  const cel=(es,pl,l,r,gdzie,dal=26)=>{const p=V(0,-999,0);cele.push({es,pl,p,q:p,r,zyje:1,dal});return{l:V(...l),p,gdzie}};
  const slowa=[cel('la barca de remos','łódź wiosłowa',[0,.5,.6],1.1,'g',60),cel('el remo','wiosło',[-.95,.55,-.25],.3,'g'),cel('la boya','boja',[0,.1,0],.5,'b',70),cel('la caja de pescado','skrzynka z rybami',[-.20,.10,.17],.14,'s',14)],pS=wSt(.45,-.05);cele.push({es:'el puesto de pescado',pl:'stół z rybami (stragan rybny)',p:V(pS.x,.60,pS.z),q:V(pS.x,.60,pS.z),r:.30,dal:22});
  const miejsca={};for(const i of KOL){const p=V(0,-999,0);miejsca[i]=p;cele.push({es:RZECZY[i][0],pl:RZECZY[i][1],p,q:p,r:.09,zyje:1,dal:9,gdy:()=>sk.visible&&ile(i)>0})}
  const ile=i=>st()?.z?.[i]||0;
  let sek=null,wsiad=null,ost=null;
  function rejs(dt){const b=st();if(b?.e!==2){sek=null;return null}const p=(teraz()-b.t)*GODZ;if(sek===null||abs(p-sek)>4)sek=p;else sek+=dt+(p-sek-dt)*(1-Math.exp(-dt*1.2));return sek}
  /* ile ryb jest już w skrzynce: w łódce przybywa ich z każdym pociągnięciem sieci */
  const razem=z=>KOL.reduce((a,i)=>a+(z[i]||0),0),polow=dz=>({sardina:8+dz*7%5,dorada:3+dz*5%3,pulpo:dz%4===2?1:0});
  function wSkrzynce(){const b=st();if(!b)return{};if(b.e<2)return{};if(b.e>2)return b.z||{};const t=(sek??0)-T1-T2,f=kl((t-SIEC[0]-2)/(SIEC[1]-SIEC[0]),0,1),n=Math.round(f*razem(b.z)),o={sardina:0,dorada:0,pulpo:0};let k=0;for(let i=0;k<n&&i<40;i++){const r=i%4===2&&o.dorada<b.z.dorada?'dorada':o.sardina<b.z.sardina?'sardina':o.dorada<b.z.dorada?'dorada':'pulpo';if(o[r]<(b.z[r]||0)){o[r]++;k++}}return o}
  /* ---------- skrzynka: gdzie teraz jest ---------- */
  const tz={p:V(),k:0},c_={p:V(),k:0};let od=null,prz=1,bylF=null;
  function gdzie(f){if(f===2){const p=wSt(-.08,.02);c_.p.set(p.x,W.ziemia(p.x,p.z)+STOL.y+.002,p.z);c_.k=STOL.k;return true}
    if(f===1){const q=npc.mar;if(!q)return false;const z=.22*q.h+SG/2+.015;c_.p.set(q.x+sin(q.k)*z,q.y+.36*q.h,q.z+cos(q.k)*z);c_.k=q.k;return q.jest!==false}
    if(f===3){const d=dom();c_.p.set(d.x,W.grunt(d.x,d.z)+.004,d.z);c_.k=d.k;return true}
    c_.p.set(0,.052,-.86);g.updateMatrixWorld();g.localToWorld(c_.p);c_.k=g.rotation.y;return g.visible}
  function rysujS(dt){const b=st(),q=npc.mar;if(!b||!sk.children.length||ja.jask||!gdzie(b.f)||hypot(ja.x-c_.p.x,ja.z-c_.p.z)>80){sk.visible=false;bylF=null;return}sk.visible=true;
    if(bylF!==null&&bylF!==b.f&&tz.p.distanceTo(c_.p)<3.4){od={p:tz.p.clone(),k:tz.k};prz=0}bylF=b.f;prz=min(1,prz+dt/.8);if(prz<1&&od){const e=gl(0,1,prz);tz.p.lerpVectors(od.p,c_.p,e);tz.p.y+=.16*sin(prz*PI);tz.k=od.k+atan2(sin(c_.k-od.k),cos(c_.k-od.k))*e}else{tz.p.copy(c_.p);tz.k=c_.k}
    sk.position.copy(tz.p);sk.rotation.set(b.f===0?g.rotation.x:0,tz.k,b.f===0?g.rotation.z:0);const z=wSkrzynce(),kl_=KOL.map(i=>z[i]||0).join();if(kl_!==stan){stan=kl_;pelna.clear();for(const i of KOL)if(z[i]>0)pelna.add(porcja(i,z[i]))}
    sk.updateMatrixWorld();for(const i of KOL)miejsca[i].set(...MIEJSCE[i](i==='sardina'?5:0).slice(0,3)).setY(.09).applyMatrix4(sk.matrixWorld)}
  /* ---------- obsługa przy stole: zwykłe spotkanie z charla.js ---------- */
  const sceny=()=>KOLEJ[S().dz%6]||[];let zd=null;
  function zdarzenie(){const b=st(),c=b?.c;if(!c?.h||b.e!==4)return null;const k=c.id+c.h;if(zd?.kl===k)return zd;const co=sceny().find(l=>l[0]===c.id)?.[1];if(!co)return null;const par=ROZMOWY['mar+'+c.id]||ROZMOWY[c.id+'+mar'],w_=co==='charla'?par[floor(S().dz/6)%par.length]:SCENY[co+':'+c.id];if(!w_)return null;return zd=rozpisz({kl:k,co,n:'pez:mar+'+c.id,h0:c.h-S().dz*24,m:{mar:{...MAR,stoi:1},[c.id]:{...KUPUJE}},kto:['mar',c.id],w:[w_],...(co==='pez'?{sp:'mar'}:{}),ile:1,kr:1,od:0},S().dz)}
  /* ---------- gospodarz ---------- */
  let cz=0,cze=0,prz0=null;const wolnaRano=s=>s.dz%2===0&&s.h>=6.93&&s.h<8.95&&!s.wind&&!s.kor?.f&&!G.questCel('mar')&&statki.stan()===0;
  function host(dt){if((cz+=dt)<.25)return;const d=cz;cz=0;const s=S(),q=npc.mar;if(!q||!s.barco)return;let b=s.pez,zm=0;if(!b||typeof b!=='object'||!b.z){b=s.pez={e:0,t:0,dz:0,z:{},f:3,by:[],c:null};zm=1}
    const zmien=(e,f)=>{b.e=e;b.t=teraz();if(f!==undefined)b.f=f;b.c=null;cze=0;zm=1};
    /* barka wróciła: za każdą rzecz właściciel płaci Marinie za przewóz, a za samą rzecz na stały ląd */
    if(b.br===undefined)b.br=s.barco.prz||0;if(s.barco.prz&&s.barco.prz!==b.br){b.br=s.barco.prz;for(const [,o] of G.ladunek.wpis())if(o.m==='b'&&typeof o.s==='number'&&RODZAJE[o.t]?.dla){const id=RODZAJE[o.t].dla;G.zKasy(id,4);G.przelew(id,'mar',PRZEWOZ)}zm=1}
    if(b.e===0){if(b.dz!==s.dz&&wolnaRano(s)&&!q.iz&&!q.wDomu){b.dz=s.dz;b.z=polow(s.dz);b.by=[];b.pn={};zmien(1)}}
    else if(b.e===1){if(!wolnaRano(s)&&s.h>=8.95||G.questCel('mar')||s.dz!==b.dz){b.z={};zmien(0,3)}else if(b.f===3&&blisko(q,dom().st,.7)&&!corro.uczestnicy('mar').length){b.f=1;zm=1}else if(b.f===1&&blisko(q,BRZEG,.7)&&!q.iz&&!corro.uczestnicy('mar').length)zmien(2,0)}
    else if(b.e===2){if((teraz()-b.t)*GODZ>=RAZEM)zmien(3,1)}
    else if(b.e===3){if(naMiejscu('mar',MAR))zmien(4,2);else if(s.h>12.2||s.dz!==b.dz)zmien(6)}
    else if(b.e===4){const kon=DO[s.dz%6]??11.5;
      if(b.c){const e=zdarzenie(),o=npc[b.c.id];if(!b.c.h){cze+=d;if(naMiejscu('mar',MAR)&&naMiejscu(b.c.id,KUPUJE)&&!corro.uczestnicy('mar').length&&!corro.uczestnicy(b.c.id).length){b.c.h=+(teraz()+.010).toFixed(4);cze=0;zm=1}else if(cze>30||!o||s.h>kon){/* nie zdążyła podejść: jeszcze jedna próba trochę później */if(b.pn?.[b.c.id]||!o)b.by.push(b.c.id);else(b.pn??={})[b.c.id]=+(s.h+.3).toFixed(2);b.c=null;cze=0;zm=1}}
        else if(!e||s.h>=e.h1){if(e){const D=e.w[0],id=b.c.id;if(e.co==='pez')b.z[D.rz]=max(0,(b.z[D.rz]||0)-1);else if(e.co==='cuenta'){G.wplyw(id,D.m);G.przelew(id,'mar',PRZEWOZ)}else if(e.co==='sueldo')G.wplyw('mar',PENSJA.mar)}b.by.push(b.c.id);b.c=null;cze=0;zm=1}}
      else if(s.h>kon||s.dz!==b.dz)zmien(ZABIERA[s.dz%6]?5:6);
      else{const l=sceny().find(([id,co,h])=>s.h>=max(h-.1,b.pn?.[id]||0)&&s.h<kon-.2&&!b.by.includes(id)&&npc[id]&&!npc[id].iz&&!npc[id].wDomu&&(co!=='pez'||G.ma(id)>=5&&b.z.sardina>0));if(l){b.c={id:l[0],h:0};cze=0;zm=1}}}
    else if(b.e===5){if(s.h>(ZABIERA[s.dz%6]??12.6)||s.dz!==b.dz)zmien(6)}
    else if(b.e===6){if(b.f===2&&naMiejscu('mar',MAR,.9)){b.f=1;zm=1}else if(b.f===1&&(blisko(q,dom().st,.8)||q.iz||q.wDomu)||s.h>13.7||s.dz!==b.dz){b.z={};zmien(0,3)}}
    if(zm)G.rozglos()}
  /* ---------- kto dokąd idzie ---------- */
  function plan(id,C){const b=st();if(!b||C.proba)return null;if(id==='mar')return b.e===4?{...MAR,pilne:1,dokl:1,v:1.4}:null;return b.e===4&&b.c?.id===id?{...KUPUJE,pilne:1,dokl:1,v:1.55}:null}
  const cel_=()=>{const b=st();return!b?null:b.e===1?b.f===3?{...dom().st,v:2.5,dokl:1}:{...BRZEG,k:PI/2,v:2.3,dokl:1}:b.e===3?{...MAR,v:1.75,dokl:1}:b.e===6?b.f===2?{...MAR,v:1.5,dokl:1}:{...dom().st,v:1.75,dokl:1}:null};
  /* ---------- Marina w łódce ---------- */
  const faza=t=>t*2*PI/2.5;
  function wiezie(id,q,dt,t){if(id!=='mar')return false;const s=sek;if(s===null||st()?.e!==2){if(wsiad){wsiad=null;q.lodz=0;Object.assign(q,{x:BRZEG.x,z:BRZEG.z,k:-PI/2});q.y=W.grunt(q.x,q.z,MORZE+2);q.ide=0;q.mysl=.4}return false}
    if(!wsiad){G.zycie().stop(q);q.iz=null;q.mpr=null;q.wDomu=false;wsiad=blisko(q,BRZEG,10)?{x:q.x,z:q.z}:{x:BRZEG.x,z:BRZEG.z}}q.lodz=1;
    const b=tor(s),lowi=b.lowi!==undefined&&!b.obr,wej=gl(0,3.4,s),zej=gl(RAZEM-3.6,RAZEM-.3,s),na=min(wej,1-zej),wio=b.v>0||b.obr;let v=0;g.updateMatrixWorld();const kL=g.rotation.y,bok=lowi?gl(0,1.2,b.lowi)*gl(T3-OBROT,T3-OBROT-1.2,b.lowi):0;
    _p.set(.06*bok,SIEDZ,.10);g.localToWorld(_p);const yS=_p.y-.085*q.h;
    if(na<1){const A=zej>0?BRZEG:wsiad,yA=MORZE+1.14;q.x=mix(A.x,_p.x,na);q.z=mix(A.z,_p.z,na);q.y=mix(yA,yS,gl(.30,.80,na))+.14*sin(gl(.15,.75,na)*PI);q.k=zej>0?kL+PI-PI*.5*gl(0,.4,zej):mix(PI/2,kL+PI,gl(.75,1,wej));v=.8*(1-gl(.82,1,na));q.krok+=dt*3.2}else{q.x=_p.x;q.z=_p.z;q.y=yS;q.k=kL+PI-bok*PI/2}
    q.jest=!!g.visible&&!ja.jask&&hypot(q.x-ja.x,q.z-ja.z)<130;G.rusz(q,v,t,dt);const C=q.b.chw,B=q.b.ruch;if(!C||!q.jest)return true;const sd=gl(.85,1,na);if(sd>0){B.x=mix(B.x,-1.4,sd);B.y=mix(B.y,-1.4,sd)}
    if(sd>=1&&!lowi){const f=faza(s),r=wio?.13*cos(f)+.05:.02;q.b.m.rotation.x=r;q.b.m.updateMatrixWorld();_m.copy(q.b.m.matrixWorld).invert();g.updateMatrixWorld();for(const {o,q:e} of wl){const c=C[e>0?1:0];c.p.set(-.50,.016,0);o.updateWorldMatrix(true,false);c.p.applyMatrix4(o.matrixWorld).applyMatrix4(_m);c.w=1}}
    else if(bok>.4){/* wybiera sieć: łapa za łapą */const f=t*2.6;q.b.m.rotation.x=.16+.06*sin(f*2);q.b.m.updateMatrixWorld();_m.copy(q.b.m.matrixWorld).invert();for(const e of [0,1]){const u=((f/(2*PI)+e*.5)%1+1)%1,w_=u<.62?u/.62:1-(u-.62)/.38,x=mix(szer(-.05)+.02,.36,w_),y=(u<.62?.60:.70)-.10*w_;_p.set(x,y,-.05+(e?-.13:.13));g.localToWorld(_p);C[e].p.copy(_p).applyMatrix4(_m);C[e].w=1}}
    return true}
  function lapy(id,q){if(id!=='mar'||st()?.f!==1||!q.jest||q.lodz)return;const C=q.b?.chw;if(!C)return;for(const i of [0,1]){C[i].p.set((i?-1:1)*(SW/2+.010)/q.s,(.36*q.h+.055)/q.s,(.22*q.h+.12)/q.s);C[i].w=1}}
  /* ---------- kupuje osoba grająca ---------- */
  const cena=(i,kto)=>cenaDla(RZECZY[i][3],corro.poziom('mar',kto));
  function kup(i){const q=npc.mar;if(!q||q.jest===false||!blisko(q,ja,9))return G.doSiebie('Marina no está. Volveré luego.');if(ile(i)<1)return G.mow('mar',...NIE_MA);const c=cena(i);if(P.monety<c)return G.mow('mar',...MALO);P.monety-=c;G.zapisz();G.DZ.moneta();G.zrob('pez',{r:i,c})}
  function regula(kto,d){const b=st(),i=d?.r,c=max(1,min(90,floor(d?.c)||1));if(!b||!KOL.includes(i))return;if(!(b.z[i]>0)||b.e<3)return void G.powiedz(kto,{pez:{r:i,c,nie:1}});b.z[i]--;G.wplyw('mar',c);G.rozglos();G.powiedz(kto,{pez:{r:i}})}
  function wiesc({r:i,c,nie}){if(nie){P.monety+=c;G.zapisz();return G.mow('mar',...NIE_MA)}P.plecak[i]=(P.plecak[i]||0)+1;G.zapisz();G.DZ.wez();G.poznaj(RZECZY[i][0],RZECZY[i][1],null,true);const s=corro.poziom('mar');G.mow('mar',...MASZ[s<0?0:s>0?2:1])}
  let bylE=null,plus=0;
  return{plan,host,regula,wiesc,lapy,wiezie,cel:cel_,wMorzu:()=>st()?.e===2,zajeta:()=>st()?.e>0,zdarzenia:()=>{const e=zdarzenie();return e?[e]:[]},sekunda:()=>sek,RAZEM,grupa:g,skrzynka:sk,STOL,
    opcje(id){const o=[],l=P.ofi??=[];if(OFICIO[id]&&!l.includes(id))o.push({es:DE_QUE[0],pl:DE_QUE[1],f:()=>{l.push(id);G.zapisz();G.mow(id,...OFICIO[id])}});
      if(id==='mar'){const b=st(),n=b?razem(b.z||{}):0,dzis=b?.dz===S().dz;o.push({es:PESCA[0],pl:PESCA[1],f:()=>G.mow('mar',...PESCA_O[dzis&&b.e===1?'voy':dzis&&b.e>2&&n?'mar':dzis?'fin':'nada'])});if(!l.includes('v'))o.push({es:VIAJE[0],pl:VIAJE[1],f:()=>{l.push('v');G.zapisz();G.mow('mar',...VIAJE_O)}});if(!l.includes('f'))o.push({es:FARO[0],pl:FARO[1],f:()=>{l.push('f');G.zapisz();G.mow('mar',...FARO_O)}})}return o},
    oferty(daje,patrzy,of){const b=st();if(!sk.visible||!b||b.f!==2||prz<1||b.c?.h||hypot(ja.x-sk.position.x,ja.z-sk.position.z)>3.6)return;for(const i of KOL){if(ile(i)<1)continue;const p=miejsca[i],a=patrzy(p.x,p.y,p.z,2.7,.20,[.07,.05,.07]);patrzy.p=[p.x,p.y+.18,p.z];daje(a*1.5,()=>of(RZECZY[i][0],RZECZY[i][1],`${KUP_PEZ[i]} (${cena(i)})`,()=>kup(i)))}},
    tyk(dt,t,gra){const b=st(),s=rejs(dt),d=hypot(ja.x-g.position.x,ja.z-g.position.z),p=!gra||!b||s===null?{...PORT,v:0}:tor(s);if(gra&&!stolik)postaw();if(gra&&gotowe<kroki.length&&hypot(ja.x-75,ja.z+75)<120)buduj();
      g.visible=!!kad&&!ja.jask&&hypot(ja.x-p.x,ja.z-p.z)<190;if(cuma)cuma.visible=g.visible&&p.v===0&&(s===null||s<T1-1.2||s>RAZEM-T5+1.4);if(boja){boja.visible=!ja.jask;boja.position.set(BOJA.x,MORZE+.03+.05*sin(t*1.1),BOJA.z);boja.rotation.set(.07*sin(t*.9),.3,.09*sin(t*1.2+1))}
      if(kad){const lowi=p.lowi!==undefined&&!p.obr,kr=ost===null?0:atan2(sin(p.k-ost),cos(p.k-ost));ost=p.k;g.position.set(p.x,MORZE+sin(t*.8+75.6)*.030+.13,p.z);const wio=p.v>0||p.obr,f=faza(s??0);g.rotation.set(sin(t*.7)*.012+(wio?.012*sin(f):0),p.k,sin(t*.6+1)*.022-(lowi?.055:0));
        for(const {o,q} of wl){let ps=q>0?-1.36:1.36+0,ti=-.045,ry;if(wio){ps=-.42*cos(f);if(p.obr)ps*=q;ti=sin(f)>0?-.42-.03*sin(f):-.20;o.tl=mix(o.tl??ti,ti,1-Math.exp(-dt*9));ry=q>0?ps:PI-ps;o.ryw=mix(o.ryw??ry,ry,1-Math.exp(-dt*7))}else{/* wiosła leżą wzdłuż burt */o.tl=mix(o.tl??-.03,-.03,1-Math.exp(-dt*3));ry=q>0?PI/2-.10:PI/2+.10;o.ryw=mix(o.ryw??ry,ry,1-Math.exp(-dt*3))}o.rotation.set(wio?0:PI/2,o.ryw,o.tl)}
        /* sieć w łódce i ryby wskakujące do skrzynki */const w_=lowi&&p.lowi>1.5&&p.lowi<T3-OBROT-.6;pl.visible=w_;if(w_)pl.position.y=.012*sin(t*5.2);ku.visible=lowi&&p.lowi>5&&p.lowi<T3-OBROT-.3;if(ku.visible){const e=gl(5,SIEC[1],p.lowi)*gl(T3-OBROT-.3,T3-OBROT-2.2,p.lowi);ku.scale.set(mix(.5,1,e),max(.05,e),mix(.5,1,e));ku.position.z=.62*(1-mix(.5,1,e))}
        ryby.forEach((r,i)=>{const u=lowi&&p.lowi>SIEC[0]&&p.lowi<SIEC[1]?((p.lowi-SIEC[0])/7.2+i/4)%1:1;r.visible=u<.62&&g.visible;if(!r.visible)return;const e=u/.62,b_=szer(-.05);if(e<.55){const a=e/.55;r.position.set(b_+.075-.03*a,mix(-.42,.56,a),-.05+.16*(i%2?1:-1));r.rotation.set(PI/2,0,PI/2+.5*sin(t*7+i))}else{const a=(e-.55)/.45;r.position.set(mix(b_+.045,0,a),mix(.56,.10,a*a)+.34*sin(a*PI),mix(-.05+.16*(i%2?1:-1),-.86,a));r.rotation.set(PI/2+a*2.2,a*3,PI/2)}});
        /* plusk wioseł słychać blisko */if(wio&&g.visible){const n=floor(f/(2*PI)-.02);if(n!==plus){plus=n;const l=hypot(ja.x-p.x,ja.z-p.z);if(l<34)graj('chlup',.16*(1-l/34),{v:.9+.12*(n%3)})}}}
      rysujS(dt);g.updateMatrixWorld();for(const q of slowa){const m=q.gdzie==='g'?g:q.gdzie==='b'?boja:sk;if(m?.visible)q.p.copy(q.l).applyMatrix4(m.matrixWorld);else q.p.set(0,-999,0)}
      if(!gra||!b)return;if(bylE!==null&&bylE!==b.e&&!corro.uczestnicy('mar').length&&npc.mar){if(b.e===4&&bylE===3)charla.powiedz('mar',WRACA[0],WRACA[1],3.2,'mach');if(b.e===6&&(bylE===4||bylE===5)&&blisko(npc.mar,MAR,3))charla.powiedz('mar',CIERRA[0],CIERRA[1],3,'obie')}bylE=b.e},
    ustaw(){const b=S().pez;if(G.gosc()||!b)return;/* gra była wyłączona w trakcie połowu */if(b.e===1){b.e=0;b.f=3;b.dz=0}else if(b.e===2){b.e=3;b.f=1;b.t=teraz()}b.c=null}}}
