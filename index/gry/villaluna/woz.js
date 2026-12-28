/* Wóz ręczny na dwóch kołach. Wchodzi się między dyszle, łapie je i idzie, a wóz jedzie z tyłu jak przyczepa: skręca za tym, kto ciągnie,
   przechyla się z terenem, a puszczony opiera dyszle o ziemię. S.wozy: [{x,z,k – oś i kierunek, kto – kto ciągnie albo null, lad – co wiezie}].
   Kto ciągnie, liczy ruch u siebie i wysyła go razem ze swoim położeniem. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {doUV,zUV,DZW} from './klif.js';import {przyUliczce,GORA,PLACYK} from './cuesta-uklad.js';
import {winda,naPlatformie} from './port.js';
const {THREE,V,kl,mix,w,macierz,daj,grupa,klocek,walec,decha,scena,cele,przeszkody,rng}=X,{sin,cos,atan2,hypot,abs,max,min,PI,asin}=Math;
export const DL=1.70,OSI=.56,KOLO=.40;const obr=(k,c,t)=>k+atan2(sin(c-k),cos(c-k))*t,kat=(a,b)=>atan2(sin(a-b),cos(a-b));
/* dyszel: prosty przy skrzyni, z przodu wygięty ku górze; [z, wysokość, odległość od środka] */
const DYSZEL=[[-.45,.56,.40],[.60,.58,.40],[1.25,.60,.38],[1.86,.655,.365],[2.25,.76,.36],[2.55,.90,.365]];
const naDyszlu=z=>{let i=0;while(i<DYSZEL.length-2&&DYSZEL[i+1][0]<z)i++;const [a,b,c]=DYSZEL[i],[d,e,f]=DYSZEL[i+1],t=(z-a)/(d-a);return[b+(e-b)*t,c+(f-c)*t]};
export function kolo(r){const K=()=>new THREE.Color(1,.92,.8).multiplyScalar(.75+r()*.35);daj('zelazo',new THREE.TorusGeometry(KOLO-.012,.017,6,36).rotateY(PI/2),0,0,0);const o=new THREE.TorusGeometry(KOLO-.045,.034,7,36).rotateY(PI/2);daj('drewno',o,0,0,0,0,0,0,0x9a7650);
  for(let i=0;i<10;i++){const a=i/10*2*PI;daj('drewno',new THREE.CylinderGeometry(.014,.019,KOLO-.10,6).translate(0,(KOLO-.10)/2+.04,0).rotateX(a),0,0,0,0,0,0,K())}daj('drewno',walec(.062,.062,.17,14).rotateZ(PI/2),0,0,0,0,0,0,0x7d5c3a);for(const q of [-.07,.07])daj('zelazo',walec(.066,.066,.022,14).rotateZ(PI/2),q,0,0);daj('zelazo',walec(.020,.020,.24,8).rotateZ(PI/2),0,0,0)}
/* części skrzyni: z nich składa się gotowy wóz, a carretero.js pokazuje je po kolei, gdy Pedro robi nowy */
export const KOLORY=[0xa64a34,0x2f6f9c,0x5f8a3e,0xe2ab3c,null];
const K1=r=>(a=.72)=>new THREE.Color(1,.90,.76).multiplyScalar(a+r()*.34),malK=(r,kol)=>new THREE.Color(kol).multiplyScalar(.90+r()*.16);
export const DESKI=7,vara=q=>{const p=DYSZEL.map(([z,y,x])=>V(q*x,y,z)),c=new THREE.CatmullRomCurve3(p,false,'centripetal');daj('drewno',new THREE.TubeGeometry(c,30,.030,9),0,0,0,0,0,0,0xa98256);const e=p.at(-1);daj('drewno',new THREE.SphereGeometry(.036,10,8),e.x,e.y,e.z,0,0,0,0x8a6640);daj('gladki',new THREE.TubeGeometry(new THREE.CatmullRomCurve3([1.74,1.86,2.0,2.14].map(z=>{const [y,x]=naDyszlu(z);return V(q*x,y,z)})),10,.0335,9),0,0,0,0,0,0,0x5f4028)};
export const osG=()=>{daj('zelazo',walec(.024,.024,2*OSI,8).rotateZ(PI/2),0,KOLO,0);daj('drewno',klocek(.86,.10,.10),0,KOLO+.06,0,0,0,0,0x7d5c3a)},poprz=()=>{for(const z of [-.45,0,.45])daj('drewno',klocek(1.0,.05,.07),0,.59,z,0,0,0,0x7d5c3a)};
export const deskaG=(i,r)=>daj('drewno',decha(.142,.035,1.20),-.435+i*.145,.625,0,(r()-.5)*.012,0,0,K1(r)());
/* burty z listew, z tyłu niższa; kol – pomalowane, gr – o ile grubsza warstwa farby */
export function bokG(q,r,kol,gr=0){const K=K1(r);for(const h of [.74,.88])daj(kol?'gladki':'drewno',decha(1.24+gr,.10+gr,.022+gr).rotateY(PI/2),q*.505,h,0,(r()-.5)*.012,(r()-.5)*.012,0,kol?malK(r,kol):K());if(!gr)for(const z of [-.52,0,.52])daj('drewno',klocek(.05,.40,.05),q*.525,.78,z,0,0,0,0x84623e)}
export function przodG(r,kol,gr=0){const K=K1(r);for(const h of [.74,.88])daj(kol?'gladki':'drewno',decha(1.02+gr,.10+gr,.022+gr),0,h,.59,0,0,(r()-.5)*.012,kol?malK(r,kol):K());if(!gr)for(const q of [-1,1])daj('drewno',klocek(.05,.36,.05),q*.44,.77,.60,0,0,0,0x84623e)}
export function tylG(r,kol,gr=0){daj(kol?'gladki':'drewno',decha(1.02+gr,.12+gr,.022+gr),0,.73,-.59,0,0,.01,kol?malK(r,kol):K1(r)());if(!gr)for(const q of [-1,1])daj('zelazo',klocek(.03,.10,.012),q*.3,.73,-.605)}
function pudlo(r,kol){osG();for(const q of [-1,1])vara(q);for(let i=0;i<DESKI;i++)deskaG(i,r);poprz();for(const q of [-1,1])bokG(q,r,kol);przodG(r,kol);tylG(r,kol);
  // zwinięta lina na burcie
  for(let i=0;i<3;i++)daj('lina',new THREE.TorusGeometry(.10-i*.004,.013,6,18).rotateY(PI/2),.565,.84-i*.012,.26+i*.01,.1,0,0,0xb99a68)}
/* gdzie stoją na początku: przy dźwigu, przy warsztacie Pedra, przy zejściu z pomostu i przy dźwigu nad jaskinią.
   Ten z portu (n: 'port') zawsze tam wraca: puszczony gdzie indziej i pusty, następnym razem, gdy nikt nie patrzy, stoi znów pod pomostem.
   Wozy zrobione przez Pedra mają wl – numer właściciela, i c – kolor burt. */
const kUV=(u1,v1,u2,v2)=>{const [a,b]=zUV(u1,v1),[c,d]=zUV(u2,v2);return atan2(c-a,d-b)};
export const POCZATEK=()=>[{u:[DZW.u+4.0,1.2],k:kUV(0,1,-1,1.35)},{x:38.2,z:27.6,k:2.4},{n:'port',x:76.3,z:-63.9,k:-.12},{n:'lago',x:68.6,z:84.6,k:2.2}].map(q=>{const [x,z]=q.u?zUV(...q.u):[q.x,q.z];return{...(q.n?{n:q.n}:{}),x:+x.toFixed(2),z:+z.toFixed(2),k:+q.k.toFixed(3),kto:null,lad:[]}});
const wzor=c=>{const r=rng(911);return{p:grupa(()=>pudlo(r,KOLORY[c])),k:grupa(()=>kolo(r))}};
const przod=(q,z=DL)=>({x:q.x+sin(q.k)*z,z:q.z+cos(q.k)*z});
const WZ={};
/* nowy wóz na scenie: skrzynia z dyszlami i dwa koła */
export function wozek(c){const W0=WZ[c??'']??=wzor(c),g=new THREE.Group(),p=new THREE.Group(),a=W0.p.clone(),K=[-1,1].map(q=>{const k=W0.k.clone();k.position.set(q*OSI,KOLO,0);if(q<0)k.rotation.y=PI;p.add(k);return k});p.add(a);g.add(p);g.rotation.order='YXZ';p.rotation.order='YXZ';scena.add(g);return{g,p,K,x:0,z:0,k:0,y:undefined,pch:.39,prz:0,ob:0,kto:null,tip:V(),sr:V(),kl:V()}}
/* ustawia wóz na ziemi: wysokość osi, przechył na boki i pochylenie wzdłuż dyszli */
export function poloz(o,trzymany,dt,start){
  const s=sin(o.k),c=cos(o.k),y0=(o.y??W.grunt(o.x,o.z))+.35,yl=W.grunt(o.x+c*OSI,o.z-s*OSI,y0),yp=W.grunt(o.x-c*OSI,o.z+s*OSI,y0),y=(yl+yp)/2,e=start?1:1-Math.exp(-dt*14);o.y=o.y===undefined||start||abs(y-o.y)>1.5?y:mix(o.y,y,e);
  const f=przod(o,trzymany?DL:2.45),yf=W.grunt(f.x,f.z,o.y+.55),wz=atan2(yf-o.y,trzymany?DL:2.45),cel=trzymany?-wz:asin(kl((.90-.035-(yf-o.y))/2.66,-.3,.6));o.pch=start?cel:mix(o.pch,cel,1-Math.exp(-dt*(trzymany?9:7)));o.prz=start?atan2(yl-yp,2*OSI):mix(o.prz,atan2(yl-yp,2*OSI),e);
  o.g.position.set(o.x,o.y,o.z);o.g.rotation.y=o.k;/* obrót wokół osi kół, nie wokół ziemi */o.p.rotation.set(o.pch,0,o.prz);o.p.position.set(0,KOLO-KOLO*cos(o.pch),-KOLO*sin(o.pch));for(const [j,k] of o.K.entries())k.rotation.x=(j?1:-1)*0+(k.rotation.y?-o.ob:o.ob)-0;
  o.p.updateMatrix();o.g.updateMatrix();o.tip.set(.37,.80,2.35).applyMatrix4(o.p.matrix).applyMatrix4(o.g.matrix);o.sr.set(0,.70,-.1).applyMatrix4(o.p.matrix).applyMatrix4(o.g.matrix);o.kl.set(OSI+.02,KOLO+.02,0).applyMatrix4(o.p.matrix).applyMatrix4(o.g.matrix)}
/* dłonie postaci na dyszlach wozu o */
const _d=V();
export function dloniePrzyWozie(q,o){const C=q.b.chw;if(!o||!C)return;const [y,x]=naDyszlu(1.86);for(const i of [0,1]){_d.set((i?-1:1)*x,y,1.86).applyMatrix4(o.p.matrix).applyMatrix4(o.g.matrix);_d.x-=q.x;_d.z-=q.z;_d.y-=q.y;const s=sin(-q.k),c=cos(-q.k);C[i].p.set((_d.x*c+_d.z*s)/q.s,_d.y/q.s,(-_d.x*s+_d.z*c)/q.s);C[i].w=1}q.b.m.rotation.x=.07}
let PORT=null;
export const PORT_MOW=[['Para eso está. Si lo dejas por ahí, esta noche lo bajo yo: un muelle sin carro es una mesa sin pan.','Po to tu stoi. Jeśli gdzieś go zostawisz, w nocy sama go sprowadzę: pomost bez wozu to stół bez chleba.'],['Alguien lo ha dejado arriba. En cuanto esté vacío, lo bajo.','Ktoś zostawił go na górze. Gdy tylko będzie pusty, sprowadzę go na dół.']];
export function stworzWozy({ja,S,nr,osoby,gosc,zrob,odbij,wolno,wewn,kartka,poznaj,DZ,naMoscie,rozglos,mow,pomaga=()=>false}){
  let mam=null,cz=0;const l=[];
  const lista=()=>S()?.wozy||[];
  function widok(i){if(l[i])return l[i];const o=wozek(lista()[i]?.c);
    przeszkody.push({get x(){return o.x},get z(){return o.z},get y(){return o.y},get r(){return mam&&mam.i===i?0:.52}});
    cele.push({es:'el carro',pl:'wóz',p:o.sr,r:.7,q:o.sr,dal:40},{es:'la vara',pl:'dyszel (drążek do ciągnięcia wozu)',p:o.tip,r:.22,q:o.tip,dal:12},{es:'la rueda',pl:'koło',p:o.kl,r:.34,q:o.kl,dal:14});return l[i]=o}
  function chwyc(i){const q=lista()[i];if(mam||!q||q.kto!=null)return;const o=l[i],f=przod(o);
    mam={i,t:0,x:ja.x,z:ja.z,k0:ja.k,v:0};ja.woz=mam;ja.idzie=null;poznaj('la vara','dyszel',null,true);DZ.stuk();zrob('woz',{i,co:'wez'})}
  function pusc(){if(!mam)return;const o=l[mam.i],i=mam.i;mam=null;ja.woz=null;ja.vx=ja.vz=0;DZ.stuk();zrob('woz',{i,co:'pusc',x:+o.x.toFixed(3),z:+o.z.toFixed(3),k:+o.k.toFixed(4)})}
  let powiedzOd=0;const powiedz=t=>{const n=performance.now();if(n-powiedzOd<6000)return;powiedzOd=n;kartka(t)};
  const schody=(x,z)=>{if(x<58||x>92||z<-54||z>30)return false;const q=przyUliczce(x,z);return!!q&&q[0]<1.5&&q[3]>.9&&(q[2]!==GORA||q[3]<GORA.L-.6)||hypot(x-PLACYK.x,z-PLACYK.z)<PLACYK.r};
  /* czy wóz może stać na (x,z) skierowany w k, jeśli był na (o.x,o.z) */
  function dobrze(o,x,z,k,rucha){
    const px=x+sin(k)*DL,pz=z+cos(k)*DL;if(schody(px,pz)||schody(x,z)){powiedz('Por la cuesta no pasa el carro. Usa la grúa.');return false}
    const [a,b]=odbij(x,z,undefined,.60,o.y);if(hypot(a-x,b-z)>.02)return false;const [c,d]=odbij(px,pz);if(hypot(c-px,d-pz)>.04)return false;
    const g0=W.grunt(o.x,o.z,o.y+.3),g=W.grunt(x,z,o.y+.3);if(abs(g-g0)>.16&&abs(g-g0)>hypot(x-o.x,z-o.z)*.9)return false;
    for(const q of [-1,1]){const r=W.grunt(x+cos(k)*OSI*q,z-sin(k)*OSI*q,o.y+.35);if(abs(r-g)>.55)return false}
    const y=ja.y;ja.y=o.y;const w1=wolno(o.x,o.z,x,z);ja.y=y;if(!w1||!wolno(ja.x,ja.z,px,pz))return false;
    if(rucha>0){const s=.7,u=W.grunt(px+sin(k)*s,pz+cos(k)*s,ja.y)-W.grunt(px,pz,ja.y);if(u>.55){powiedz('Por aquí es demasiado empinado para el carro.');return false}}return true}
  /* a – w bok, b – do przodu; bieg – szybki krok; zwraca prędkość marszu */
  function idz(dt,a,b,bieg){
    const m=mam,o=l[m.i];m.t+=dt;const e=min(1,m.t/.45),h=e*e*(3-2*e);
    if(e<1){const f=przod(o);ja.x=mix(m.x,f.x,h);ja.z=mix(m.z,f.z,h);ja.k=obr(m.k0,o.k,h);ja.g+=(-.15-ja.g)*(1-Math.exp(-dt*5));ja.vx=ja.vz=0;return 0}
    const n=min(1,hypot(a,b)),lad=(lista()[m.i]?.lad||[]).length,sx=sin(o.k),cx=cos(o.k),pod=W.grunt(ja.x+sx*.6,ja.z+cx*.6,ja.y)-W.grunt(ja.x,ja.z,ja.y),po=pomaga(m.i)/* ktoś pcha z tyłu: lżej pod górę i z ładunkiem */,cel=n<.12?0:(bieg?3.9:2.7)*n*(1-min(.45,lad*.05)*(po?.35:1))*(1-(po?.2:.55)*kl(pod/.35))*(po?1.12:1),tyl=b<-.3;
    m.v=mix(m.v,cel,1-Math.exp(-dt*(cel?4.5:9)));if(m.v<.02&&!cel){m.v=0;ja.vx=ja.vz=0;return 0}
    let al,dk;if(n>=.12)m.kier=tyl?null:atan2(sin(ja.k)*b-cos(ja.k)*a,cos(ja.k)*b+sin(ja.k)*a);m.tyl=n>=.12?tyl:m.tyl;
    if(m.tyl){al=-m.v*.62*dt;dk=kl(kat(ja.k,o.k),-1,1)*m.v*.5/DL*dt}else{const r=kat(m.kier??o.k,o.k),s=abs(r)>PI/2?Math.sign(r):sin(r);al=m.v*max(0,cos(r))*dt;dk=s*m.v*.85/DL*dt}
    const probuj=(al,dk)=>{const k=o.k+dk;let x=o.x+sin(o.k+dk/2)*al,z=o.z+cos(o.k+dk/2)*al;
      // o przeszkodę wóz i osoba ocierają się i zsuwają, zamiast stawać w miejscu
      let [px,pz]=odbij(x+sin(k)*DL,z+cos(k)*DL);const [ax,az]=odbij(x,z,undefined,.60,o.y);const k2=atan2(px-ax,pz-az);x=ax;z=az;if(hypot(x-o.x,z-o.z)>abs(al)+.05)return false;if(!dobrze(o,x,z,k2,al))return false;o.x=x;o.z=z;o.k=k2;return true};
    const x0=ja.x,z0=ja.z,ox=o.x,oz=o.z,ok=o.k;if(!(probuj(al,dk)||probuj(al,0)||probuj(0,dk)||probuj(al*.5,-dk)))m.v*=.5;
    const f=przod(o);ja.x=f.x;ja.z=f.z;const prz=(o.x-ox)*sin(ok)+(o.z-oz)*cos(ok);o.ob+=prz/KOLO;ja.k+=kat(o.k,ok)*.8;ja.vx=ja.vz=0;const v=hypot(ja.x-x0,ja.z-z0)/max(dt,.001);ja.krok+=v*dt*2.1;if(dt>0&&(m.sk=(m.sk||0)+abs(prz))>1.9){m.sk=0;DZ.wozek(.7)}return v}
  const _l=V(),_p=V();
  return{
    mam:()=>mam,idz,pusc,chwyc,widok:i=>l[i],DL,
    /* punkty, za które trzyma się ten, kto patrzy własnymi oczami: trochę dalej na dyszlach, żeby było widać łapy */
    dlonie(){if(!mam)return null;const o=l[mam.i],z=2.22,[y,x]=naDyszlu(z);for(const [p,q] of [[_l,1],[_p,-1]])p.set(q*x,y+.025,z).applyMatrix4(o.p.matrix).applyMatrix4(o.g.matrix);return[_l,_p]},
    oferty(daje,patrzy,of){if(mam)return;for(const [i,q] of lista().entries()){const o=l[i];if(!o||q.kto!=null)continue;const f=przod(o,1.95);if(abs(o.y-ja.y)>2)continue;const f0=W.grunt(f.x,f.z,o.y+.3);
      daje(patrzy(f.x,f0+.35,f.z,2.2,.75,[.4,.5,.55]),()=>of('las varas','dyszle (drążki do ciągnięcia wozu)','Agárralas y tira del carro',()=>chwyc(i)));if(hypot(ja.x-o.x,ja.z-o.z)<28){const s=patrzy(o.x,o.y+.65,o.z,2.6,.6,[.4,.35,.75])*.96;patrzy.c=[f.x,f.z,2.0];daje(s,()=>of('el carro','wóz','Ponte entre las varas',()=>chwyc(i)))}}},
    regula(kto,d){const s=S(),q=s.wozy?.[d.i];if(!q)return false;if(d.co==='wez'){if(q.kto!=null&&q.kto!==kto)return false;q.kto=kto}else if(d.co==='pusc'&&q.kto===kto){q.kto=null;if([d.x,d.z,d.k].every(isFinite))Object.assign(q,{x:+d.x,z:+d.z,k:+d.k});if(q.n==='port')q.od=+(s.dz*24+s.h).toFixed(2)}return true},
    odeszla(i){for(const q of lista())if(q.kto===i)q.kto=null},
    /* co dołożyć do wysyłanego położenia, gdy się ciągnie */
    paczka(){if(!mam)return{};const o=l[mam.i];return{w:[mam.i,+o.x.toFixed(2),+o.z.toFixed(2),+o.k.toFixed(3)]}},
    odebrane(i,d){const q=osoby[i];if(q)q.woz=d.w||null;if(d.w&&!gosc()){const p=lista()[d.w[0]];if(p&&p.kto===i)[,p.x,p.z,p.k]=d.w}},
    /* platforma nie ruszy, dopóki wóz stoi na niej tylko w połowie */
    naProgu(){for(const [i,q] of lista().entries()){const o=l[i];if(!o)continue;const f=przod(o,mam&&mam.i===i||q.kto!=null?DL:2.3),a=naPlatformie(o.x,o.z,-.14),b=naPlatformie(f.x,f.z,.1);if(a!==b&&abs(o.y-winda.y)<1.2)return i+1}return 0},
    /* figura osoby, która ciągnie: stoi między dyszlami, dłonie na drewnie */
    postac(i,q){const d=q.woz;if(!d||!l[d[0]])return null;const o=l[d[0]],f=przod(o),x0=q.x,z0=q.z;q.x=f.x;q.z=f.z;q.k=o.k;q.y=W.grunt(f.x,f.z,(q.cy||0)+.4);return hypot(q.x-x0,q.z-z0)},
    lapy(q){const d=q.woz;dloniePrzyWozie(q,d&&l[d[0]])},
    ustaw(){const s=S();if(!gosc()){if(!Array.isArray(s.wozy))s.wozy=POCZATEK();else for(const p of POCZATEK())if(p.n&&!s.wozy.some(q=>q.n===p.n))s.wozy.push(p);for(const q of s.wozy){q.kto=null;/* wóz ze starego zapisu, który stałby teraz na uliczce, czeka na plaży */if(schody(q.x,q.z)||schody(q.x+sin(q.k)*DL,q.z+cos(q.k)*DL)){q.x=71.5;q.z=-55;q.k=PI}}}},
    /* wóz z portu wraca pod pomost: pusty, puszczony co najmniej dwie godziny temu i daleko od wszystkich */
    host(dt){cz+=dt;if(cz<1)return;cz=0;const s=S(),q=lista().find(q=>q.n==='port');if(!q||q.kto!=null||q.lad?.length)return;const p=PORT??=POCZATEK().find(q=>q.n==='port');if(hypot(q.x-p.x,q.z-p.z)<1.2)return;if(s.dz*24+s.h-(q.od??=s.dz*24+s.h)<2)return;
      const noc=s.h<5.5||s.h>22.5,R=noc?24:42,lud=[ja,...Object.values(osoby)];if(lud.some(o=>[q,p].some(a=>hypot((o.cx??o.x)-a.x,(o.cz??o.z)-a.z)<R)))return;Object.assign(q,{x:p.x,z:p.z,k:p.k});delete q.od;rozglos()},
    opcje(id){const q=lista().find(q=>q.n==='port');if(id!=='mar'||!q)return[];const p=PORT??=POCZATEK().find(q=>q.n==='port'),jest=q.kto==null&&hypot(q.x-p.x,q.z-p.z)<6;return[jest?{es:'¿Puedo llevarme el carro del muelle?',pl:'Mogę wziąć wóz spod pomostu?',f:()=>mow('mar',...PORT_MOW[0])}:{es:'¿Dónde está el carro del muelle?',pl:'Gdzie jest wóz spod pomostu?',f:()=>mow('mar',...PORT_MOW[1])}]},
    tyk(dt){if(mam&&mam.t>2.5&&lista()[mam.i]?.kto!==nr()){mam=null;ja.woz=null}for(const [i,q] of lista().entries()){const nowy=!l[i],o=widok(i),moj=mam&&mam.i===i;let ruch=0;
      if(!moj){const r=q.kto!=null&&q.kto!==nr()?osoby[q.kto]?.woz:null,[cx,cz,ck]=r&&r[0]===i?[r[1],r[2],r[3]]:[q.x,q.z,q.k],d=hypot(cx-o.x,cz-o.z);if(nowy||d>12){o.x=cx;o.z=cz;o.k=ck}else{const e=1-Math.exp(-dt*9),x0=o.x,z0=o.z;o.x=mix(o.x,cx,e);o.z=mix(o.z,cz,e);o.k=obr(o.k,ck,e);ruch=(o.x-x0)*sin(o.k)+(o.z-z0)*cos(o.k);o.ob+=ruch/KOLO}}
      if(o.cy===undefined||nowy)o.cy=1;const daleko=hypot(o.x-ja.x,o.z-ja.z)>170;o.g.visible=!daleko&&!ja.jask;if(!daleko||nowy)poloz(o,q.kto!=null||moj,dt,nowy)}}}}
