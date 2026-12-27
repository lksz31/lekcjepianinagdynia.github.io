/* Latarnia morska na mogocie: prawdziwe drzwi, kręte schody przy murze aż na samą górę, soczewka z lampą naftową i galeria nad morzem.
   Mechanizm obrotu napędza ciężar, który przez całą noc zjeżdża w żeliwnej rurze środkiem wieży; żeby znów ruszył, trzeba go nakręcić korbą.
   Lampę zapala wieczorem i gasi rano Marina (MIEJSCE.faro_gora); w niektóre noce światło pali się samo. Snop liczy historie.js.
   Od piątego zadania (questy-faro.js) wiadomo, kto wtedy wchodzi na górę: GOSC mówi, kto to jest i czy lampa na niego czeka. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {siatkaQ,klin,bieg0,bieg} from './molino.js';
import {kij,obrecz,MIEJSCE} from './obejscia.js';
import {MOGOT,MOSTEK,naSciezce} from './mogot.js';
import {GODZ} from './czas.js';import {siedzisko} from './asiento.js';
const {THREE,V,w,tu,macierz,daj,grupa,klocek,decha,walec,toczony,rng,mat,cele,scena,kl,gl,mix,lampy,dotyk}=X,{sin,cos,PI,abs,min,max,hypot,atan2,pow,floor}=Math;
export const FARO={x:MOGOT.x,z:MOGOT.z,y:0};
const H1=.15,HW=15,Ro=y=>3.35-1.0*pow(kl(y/HW),.85),GR=y=>.46-.16*y/HW,Ri=y=>Ro(y)-GR(y),RL=2.08,RG=3.35,DZ_=.34,DS=.168,K=.42;
/* schody: SZ_ szerokość biegu, S0 kąt pierwszego stopnia */
const NS=78,DH=(HW-H1)/NS,DA=.128,S0=DZ_+.62,CAL=NS*DA,SZ_=.92,rs=y=>Ri(y)-SZ_,LUK=1.55,DG=S0+CAL+1.25,DGS=.27;
/* tekstura muru jest ciemna, a kamień latarni to jasny wapień, stąd mnożnik */const JAS=1.75,mu=k=>new THREE.Color(k).multiplyScalar(JAS),r=rng(2718),odc=(k,a=.12)=>new THREE.Color(k).multiplyScalar((1-a+r()*a*2)*JAS),kat=(a,b)=>atan2(sin(a-b),cos(a-b)),mod=a=>((a%(2*PI))+2*PI)%(2*PI),kul=(q,a=1,b=1,c=1,n=14)=>new THREE.SphereGeometry(q,n,max(6,n*.7|0)).scale(a,b,c);
const naStopniu=h=>S0+(h-H1)/DH*DA,OKNA=[3.0,6.5,10.0,13.1].map(h=>[mod(naStopniu(h-.9)),.115,h,h+.85]),OTW=[[DZ_,DS,0,2.12],...OKNA];
export const CZ={kat:0};let m0=null,mI=null;const sw=(a,y,b)=>V(a,y,b).applyMatrix4(m0),pkt=(q,a)=>{const p=sw(...bieg(q,a));return{x:p.x,z:p.z}};
const biegun=(x,z)=>{const u=x-FARO.x,v=z-FARO.z;return[hypot(u,v),atan2(-u,v)]},gdzieJest=(q,a)=>[FARO.x-sin(a)*q,FARO.z+cos(a)*q];
/* wysokość stopnia pod nogą: ten bieg, który jest tuż pod osobą (Y – wysokość oczekiwana) */
function stopien(q,a,Y){const f=mod(a-S0);let h=null;for(let n=0;n<3;n++){const i=floor((f+n*2*PI)/DA);if(i>=NS)break;const y=H1+(i+1)*DH;if(y<Y&&q>rs(y)-.06)h=y}return h}
export function podlogaFaro(x,z,y){if(!m0||abs(x-FARO.x)>3.6||abs(z-FARO.z)>3.6)return null;const [q,a]=biegun(x,z);if(q>RG+.05)return null;const Y=y-FARO.y+.7;let h=null;if(q<Ri(0)+.05||q<Ro(0)+.42&&abs(kat(a,DZ_))<DS+.05)h=H1;
  if(q<Ri(0)+.02){const s=stopien(q,a,Y);if(s!==null)h=max(h??0,s)}if(HW<Y&&!(q<RL&&wKlapie(q,a)))h=HW;return h!==null&&h<Y?FARO.y+h:null}
/* otwór w podłodze na górze, którym wychodzi się ze schodów */
const wKlapie=(q,a)=>q>rs(HW)-.05&&mod(S0+CAL-a)<LUK;
/* mur, poręcz i soczewka: gdzie wolno stanąć. Zamiast setek ścianek liczy się promień od środka wieży */
export function trzyma(x0,z0,x,z,y){if(!m0||abs(x-FARO.x)>5||abs(z-FARO.z)>5)return[x,z];const Y=y-FARO.y;if(Y<-2.5)return[x,z];const [q0,a0]=biegun(x0,z0);let [q,a]=biegun(x,z);const o=.27,daj_=()=>gdzieJest(q,a);
  if(Y>HW-.3){const wDrz=k=>abs(kat(k,DG))<DGS-.13;
    if(wDrz(a0)&&abs(q-RL)<o+.03&&!wDrz(a)){a=DG+Math.sign(kat(a,DG))*(DGS-.131);return daj_()}
    if(!wDrz(a)){if(q0<RL)q=min(q,RL-o);else q=max(q,RL+o)}q=min(q,RG-.33);if(q0<RL)q=max(q,.74);
    const kr=rs(HW),wk=k=>mod(S0+CAL-k)<LUK;if(q<RL&&wk(a)){if(q0>kr&&wk(a0))q=max(q,kr+.24);else if(q>kr-.24&&Y>HW-.05){/* od strony ostatniego stopnia wolno zejść; z boku i od środka jest poręcz */if(!wk(a0)&&mod(a0-S0-CAL)<.5)return daj_();if(!wk(a0)&&q0>kr-.24)return[x0,z0];q=kr-.24}}
    return daj_()}
  if(Y>.95){q=kl(q,rs(Y)+.25,Ri(Y)-.25);return daj_()}
  const wDrz=abs(kat(a,DZ_))<DS-.075&&CZ.kat>.55,mz=Ro(0)+.62,mw=Ri(0)-o;
  if(wDrz&&q0>.5)return[x,z];if(q0>=(mz+mw)/2){if(q<mz)q=mz;return daj_()}
  if(abs(kat(a0,DZ_))<DS&&q>mw&&CZ.kat>.55){a=DZ_+kl(kat(a,DZ_),-(DS-.076),DS-.076);return daj_()}
  q=min(q,mw);{/* pod niskimi stopniami nie ma miejsca */const f=mod(a-S0),h=H1+(floor(f/DA)+1)*DH;if(h-Y>.6&&h<2.25&&q>rs(h)-o){if(q0<=rs(h)-o+.06)q=rs(h)-o;else return[x0,z0]}}return daj_()}
/* wieża z pasami: farba łuszczy się od soli */
function mury(){const A=[],n=v=>atan2(sin(v),cos(v));for(let i=0;i<=72;i++)A.push(-PI+i*PI/36);const hs=new Set([0,1,3,4.5,6,7.5,9,10.5,12,13.5,HW]);for(const [a,s,d,g] of OTW){A.push(n(a-s),n(a+s));hs.add(d);hs.add(g)}
  const a_=A.sort((a,b)=>a-b).filter((a,i,l)=>!i||a-l[i-1]>.004||OTW.some(o=>abs(abs(kat(a,o[0]))-o[1])<1e-6)),Y=[...hs].sort((a,b)=>a-b),pas={},wew=[],dz=(a,y)=>OTW.some(([o,s,d,g])=>abs(kat(a,o))<s-.001&&y>d&&y<g),nz=z=>p=>{const q=hypot(p[0],p[2]);return[p[0]/q*z,z*.07,p[2]/q*z]};
  for(let i=1;i<a_.length;i++)for(let j=1;j<Y.length;j++){const a=a_[i-1],b=a_[i],c=Y[j-1],d=Y[j];if(b-a<1e-5||dz((a+b)/2,(c+d)/2))continue;const u=[[a*3*K,c*K],[b*3*K,c*K],[b*3*K,d*K],[a*3*K,d*K]];(pas[floor((c+d)/2/3)]??=[]).push([bieg0(Ro(c),a,c),bieg0(Ro(c),b,c),bieg0(Ro(d),b,d),bieg0(Ro(d),a,d),nz(1),u]);wew.push([bieg0(Ri(c),b,c),bieg0(Ri(c),a,c),bieg0(Ri(d),a,d),bieg0(Ri(d),b,d),nz(-1),[u[1],u[0],u[3],u[2]]])}
  for(const [o,s,d,g] of OTW){const G=Ro(d)-Ri(d);for(const e of [-1,1]){const a=o+e*s,q=[bieg0(Ro(d),a,d),bieg0(Ri(d),a,d),bieg0(Ri(g),a,g),bieg0(Ro(g),a,g)],n=[-e*cos(a),0,e*sin(a)],u=[[0,d*K],[G*K,d*K],[G*K,g*K],[0,g*K]];wew.push(e>0?[q[1],q[0],q[3],q[2],n,[u[1],u[0],u[3],u[2]]]:[...q,n,u])}
    for(const [y,z] of [[d,1],[g,-1]])for(let i=0;i<4;i++){const a=o-s+i*s/2,b=a+s/2,q=[bieg0(Ro(y),a,y),bieg0(Ro(y),b,y),bieg0(Ri(y),b,y),bieg0(Ri(y),a,y)],u=q.map(p=>[p[0]*K,p[2]*K]);wew.push(z>0?[...q,[0,1,0],u]:[q[3],q[2],q[1],q[0],[0,-1,0],[...u].reverse()])}}
  for(const i in pas)daj('tynk',siatkaQ(pas[i]),0,0,0,0,0,0,i%2?0xc43a2c:0xfaf4e8);daj('tynk',siatkaQ(wew),0,0,0,0,0,0,0xf6efe0);
  // miejsca, gdzie farba odpadła i widać tynk
  const l=[];for(let i=0;i<(dotyk?40:90);i++){const a=r()*2*PI,y=1.2+r()*13;if(OTW.some(([o,s,d,g])=>abs(kat(a,o))<s+.16&&y>d-.4&&y<g+.4))continue;const s=.08+r()*r()*.26,n=7,q=[];for(let j=0;j<n;j++){const e=j/n*2*PI,f=s*(.6+r()*.6);q.push([a+cos(e)*f*.8/Ro(y),y+sin(e)*f])}const c=bieg0(Ro(y)+.006,a,y);for(let j=0;j<n;j++){const [a1,y1]=q[j],[a2,y2]=q[(j+1)%n],P=bieg0(Ro(y1)+.006,a1,y1),Q=bieg0(Ro(y2)+.006,a2,y2);l.push([c,Q,P,c,nz(1),[[0,0],[.1,0],[.1,.1],[0,.1]]])}}daj('gladki',siatkaQ(l),0,0,0,0,0,0,0xcfc4ae)}
const NB=new THREE.Color(0x3478ac).multiplyScalar(1.8),ZL=0xc89a48;
/* soczewka: szklane pierścienie jeden nad drugim, w mosiężnej ramie; dwa „oka” patrzą tam, gdzie świeci snop */
function soczewkaG(){const p=[],N=9;for(let i=0;i<N;i++){const y=-.72+i*.16,s=1-pow((i-4)/5.6,2)*.42;p.push([.60*s,y],[.70*s,y+.045],[.60*s+.005,y+.155])}daj('soczewka',toczony(p,dotyk?28:44,1),0,0,0);for(const [y,q] of [[-.76,.40],[.74,.42]]){daj('metal',obrecz(q,.022,36).rotateX(PI/2),0,y,0,0,0,0,ZL)}for(let i=0;i<8;i++){const a=i*PI/4+PI/8,l=[];for(let j=0;j<=8;j++){const y=-.76+j*.1875,s=1-pow(((y+.72)/.16-4)/5.6,2)*.42;l.push(V(sin(a)*.71*s,y,cos(a)*.71*s))}daj('metal',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l),14,.012,5),0,0,0,0,0,0,ZL)}
  for(const e of [0,PI])w(macierz(0,0,0,e),()=>{for(const [q,z] of [[.30,.665],[.22,.695],[.14,.715]])daj('soczewka',new THREE.TorusGeometry(q,.030,8,34),0,0,z);daj('soczewka',kul(.10,1,1,.45,18),0,0,.715);daj('metal',obrecz(.345,.018,34),0,0,.690,0,0,0,ZL)})}
export function faro(){
  FARO.y=W.ziemia(FARO.x,FARO.z);const M=macierz(FARO.x,FARO.y,FARO.z);m0=M.clone();mI=M.clone().invert();mat.lampa_faro??=mat.lampa.clone();mat.lampa_faro2??=mat.lampa.clone();mat.szyba_faro??=mat.szyba.clone();mat.soczewka??=new THREE.MeshPhysicalMaterial({color:0xd8f0ee,transparent:true,opacity:.20,roughness:.04,metalness:0,side:THREE.DoubleSide,depthWrite:false,emissive:0xffb85c,emissiveIntensity:0});
  X.WYDEPTANE.push([FARO.x,FARO.z,3.9]);{const p=pkt(4.4,DZ_);X.WYDEPTANE.push([p.x,p.z,1.5])}
  const na=(q,a,y,f,o=0)=>{const [x,,z]=bieg(q,a);w(macierz(x,y,z,-a+o),f)};CZ.na=na;
  w(M,()=>{mury();
    // cokół z ciosów wapienia, obramowanie drzwi, próg
    for(let i=0;i<46;i++)for(let j=0;j<3;j++){const a=(i+j*.5)/46*2*PI;if(abs(kat(a,DZ_))<DS+.09)continue;na(Ro(.2)+.10-j*.04,a,.12+j*.30,()=>daj('mur',klocek(.445+r()*.03,.29,.30),0,0,0,(r()-.5)*.02,0,0,odc(0xe2d8c4,.09)))}
    na(Ro(1),DZ_,0,()=>{for(const e of [-1,1])for(let j=0;j<6;j++)daj('mur',klocek(.26+(j%2)*.10,.345,.26),e*(.72+(j%2)*.05),.18+j*.350,0,0,0,0,odc(0xe2d8c4,.08));daj('mur',klocek(1.86,.26,.30),0,2.30,0,0,0,0,mu(0xe2d8c4));daj('mur',klocek(1.34,.15,.86),0,.075,.10,0,0,0,mu(0xcfc4ae))});
    for(const [a,s,d,g] of OKNA){const b=s*Ro(d)*2;na(Ro((d+g)/2)-.14,a,(d+g)/2,()=>{daj('szklo',klocek(b-.08,g-d-.08,.010),0,0,0);for(const e of [-1,1]){daj('drewno',klocek(.05,g-d,.055),e*(b/2-.03),0,0,0,0,0,NB);daj('drewno',klocek(b,.05,.055),0,e*((g-d)/2-.03),0,0,0,0,NB)}daj('drewno',klocek(b,.028,.04),0,0,0,0,0,0,NB)});na(Ro(d)+.01,a,d-.03,()=>daj('mur',klocek(b+.18,.08,.20),0,0,0,0,0,0,mu(0xe2d8c4)))}
    // drzwi z desek z żelaznymi zawiasami i zamkiem
    CZ.skrz=grupa(()=>{for(let i=0;i<5;i++)daj('drewno',decha(1.98,.217,.055),.110+i*.217,1.14,0,0,0,PI/2,NB);for(const h of [.44,1.80]){daj('drewno',klocek(1.06,.14,.035),.55,h,-.045,0,0,0,NB);daj('zelazo',klocek(.62,.05,.012),.31,h,.034);for(let i=0;i<4;i++)daj('zelazo',kul(.013,1,1,.6,6),.08+i*.16,h,.042)}daj('zelazo',klocek(.10,.20,.020),.98,1.06,.036);daj('zelazo',walec(.012,.012,.006,8).rotateX(PI/2),.98,1.02,.048);daj('zelazo',obrecz(.055,.010,16),.98,1.13,.060)});
    {const a=DZ_+DS-.010,q=sw(...bieg(Ro(1)-.22,a,.02));CZ.skrz.position.copy(q);CZ.k0=-DZ_;CZ.skrz.rotation.y=CZ.k0;scena.add(CZ.skrz)}
    // galeria na wspornikach i żelazna balustrada
    daj('mur',toczony([[Ri(HW),HW-.20],[RG-.02,HW-.20],[RG+.04,HW-.15],[RG+.04,HW-.02],[RG,HW],[RL-.06,HW+.002]],56),0,0,0,0,0,0,mu(0xe8dcc4));
    for(let i=0;i<20;i++)na(Ro(HW)+.42,i/20*2*PI,HW-.50,()=>{daj('mur',klocek(.15,.24,.88),0,.18,0,0,0,0,mu(0xe0d4bc));daj('mur',klocek(.15,.30,.46),0,-.06,-.20,0,.5,0,mu(0xd8ccb4))});
    {const n=30,Q=RG-.10;for(let i=0;i<n;i++){const [x,,z]=bieg(Q,i/n*2*PI);daj('zelazo',walec(.014,.016,1.04,7),x,HW+.52,z);if(i%5===0)daj('zelazo',kul(.034,1,1,1,9),x,HW+1.07,z)}for(const [h,g] of [[1.04,.022],[.70,.011],[.36,.011]])daj('zelazo',obrecz(Q,g,72).rotateX(PI/2),0,HW+h,0)}
    // latarnia: niski murek z blachy, szyby w żelaznych ramach, miedziany dach z kulą i iglicą
    const luk=(q,y0,y1,k)=>{const l=[];for(let i=0,n=44;i<n;i++){const a=DG+DGS+(2*PI-2*DGS)*i/n,b=DG+DGS+(2*PI-2*DGS)*(i+1)/n;for(const z of [1,-1]){const R_=q+z*.035,P=[bieg0(R_,a,y0),bieg0(R_,b,y0),bieg0(R_,b,y1),bieg0(R_,a,y1)],N_=p=>{const d=hypot(p[0],p[2]);return[p[0]/d*z,0,p[2]/d*z]},u=[[0,0],[.1,0],[.1,.1],[0,.1]];l.push(z>0?[...P,N_,u]:[P[1],P[0],P[3],P[2],N_,u])}l.push([bieg0(q+.035,a,y1),bieg0(q+.035,b,y1),bieg0(q-.035,b,y1),bieg0(q-.035,a,y1),[0,1,0],[[0,0],[.1,0],[.1,.1],[0,.1]]])}daj('gladki',siatkaQ(l),0,0,0,0,0,0,k)};
    luk(RL,HW,HW+.62,0xf4ecdc);{const n=14;for(let i=0;i<=n;i++){const a=DG+DGS+(2*PI-2*DGS)*i/n,[x,,z]=bieg(RL,a);daj('zelazo',klocek(.05,2.05,.05),x,HW+1.62,z,-a)}for(const h of [.64,1.62,2.62])daj('zelazo',new THREE.TorusGeometry(RL,.026,6,60,h>2?2*PI:2*PI-2*DGS).rotateX(PI/2).rotateY(h>2?0:-(DG+DGS)-PI/2),0,HW+h,0);const g=new THREE.CylinderGeometry(RL,RL,1.98,52,1,true,PI-(DG-DGS),2*PI-2*DGS);g.scale(1,1,1);daj('szklo',g.rotateY(0),0,HW+1.63,0)}
    CZ.drzL=grupa(()=>{daj('gladki',klocek(1.02,2.52,.03),.51,1.27,0,0,0,0,0xf4ecdc);daj('zelazo',klocek(.16,.03,.05),.92,1.1,.04)});{const p=sw(...bieg(RL+.03,DG+DGS,HW));CZ.drzL.position.copy(p);CZ.drzL.rotation.y=-DG-1.95;scena.add(CZ.drzL)}
    daj('metal',toczony([[RL+.34,HW+2.60],[RL+.30,HW+2.68],[1.72,HW+3.10],[1.10,HW+3.62],[.52,HW+3.95],[.30,HW+4.02],[.28,HW+4.20],[.34,HW+4.24],[.18,HW+4.42],[0,HW+4.46]],44),0,0,0,0,0,0,0xb03a28);daj('gladki',toczony([[0,HW+3.92],[1.06,HW+3.56],[1.70,HW+3.02],[RL+.30,HW+2.62]],44),0,0,0,0,0,0,0xe8dcc8);for(let i=0;i<14;i++){const a=i/14*2*PI,l=[[RL+.32,2.67],[1.73,3.12],[1.11,3.64],[.52,3.97]].map(([q,y])=>V(...bieg(q,a,HW+y)));daj('metal',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l),10,.020,5),0,0,0,0,0,0,0x8a2c1e)}
    daj('zelazo',walec(.016,.026,1.5,8),0,HW+5.1,0);daj('metal',kul(.09),0,HW+4.52,0,0,0,0,ZL);w(macierz(0,HW+5.35,0,.9),()=>{daj('zelazo',klocek(.9,.022,.014),0,0,0);daj('zelazo',new THREE.ConeGeometry(.06,.18,4).rotateZ(-PI/2),.5,0,0);daj('zelazo',klocek(.24,.18,.010),-.42,.02,0)});
    // podłoga na górze z otworem na schody
    {const l=[],R_=RL+.02,kr=rs(HW),n=60,u=q=>q.map(p=>[p[0]*.5,p[2]*.5]);for(let i=0;i<n;i++){const a=S0+CAL+i/n*2*PI,b=S0+CAL+(i+1)/n*2*PI,m=(a+b)/2,k=mod(S0+CAL-m)<LUK,Z=k?kr:R_;for(const [y,z] of [[HW,1],[HW-.16,-1]]){const q=[bieg0(.10,a,y),bieg0(.10,b,y),bieg0(Z,b,y),bieg0(Z,a,y)];/* kolejność punktów daje przód ku górze albo ku dołowi */l.push(z>0?[q[3],q[2],q[1],q[0],[0,1,0],u([q[3],q[2],q[1],q[0]])]:[...q,[0,-1,0],u(q)])}if(k)l.push([bieg0(kr,a,HW-.16),bieg0(kr,b,HW-.16),bieg0(kr,b,HW),bieg0(kr,a,HW),p=>{const d=hypot(p[0],p[2]);return[p[0]/d,0,p[2]/d]},[[0,0],[.1,0],[.1,.1],[0,.1]]])}daj('mur',siatkaQ(l),0,0,0,0,0,0,mu(0xc8b89c))}
    // żelazna poręcz dookoła otworu
    {let b=null;const Q=rs(HW)-.02;for(let i=0;i<=5;i++){const p=bieg(Q,S0+CAL-LUK*i/5,HW);kij(p[0],HW,p[2],p[0],HW+.92,p[2],.014,0x2a2c30,'gladki');if(b)for(const h of [.92,.48])kij(b[0],HW+h,b[2],p[0],HW+h,p[2],h>.6?.018:.010,0x2a2c30,'gladki');b=p}const p=bieg(Q,S0+CAL-LUK),q=bieg(RL-.06,S0+CAL-LUK);for(const h of [.92,.48])kij(p[0],HW+h,p[2],q[0],HW+h,q[2],h>.6?.018:.010,0x2a2c30,'gladki')}
    // żeliwna kolumna z mechanizmem i korbą; lampa z mosiężnym zbiornikiem
    daj('gladki',toczony([[0,HW],[.40,HW],[.40,HW+.05],[.30,HW+.10],[.26,HW+.16],[.26,HW+.66],[.32,HW+.72],[.46,HW+.76],[.46,HW+.82],[0,HW+.82]],30),0,0,0,0,0,0,0x3a5a4a);for(let i=0;i<8;i++){const a=i*PI/4;daj('metal',walec(.034,.034,.05,10).rotateZ(PI/2),sin(a)*.38,HW+.855,cos(a)*.38,a+PI/2,0,0,ZL)}
    na(.29,DG+PI,HW+.50,()=>{daj('metal',klocek(.26,.30,.12),0,0,0,0,0,0,ZL);daj('metal',walec(.022,.022,.14,10).rotateX(PI/2),0,0,.10,0,0,0,0x8a8e94)});
    daj('metal',toczony([[0,HW+.88],[.17,HW+.88],[.20,HW+.94],[.20,HW+1.16],[.14,HW+1.24],[.06,HW+1.27],[.06,HW+1.36],[.10,HW+1.38],[.10,HW+1.42],[0,HW+1.42]],22),0,0,0,0,0,0,ZL);daj('szklo',toczony([[.075,HW+1.42],[.095,HW+1.55],[.060,HW+1.75],[.055,HW+2.12]],18,1),0,0,0);
    const S_=(es,pl,x,y,z,q,o={})=>{X.slowo(es,pl,x,y,z,q);return Object.assign(cele.at(-1),o)};S_('el faro','latarnia morska',0,8.5,0,4.2);cele.at(-1).dal=420;S_('la galería','galeria, balkon dookoła wieży',...bieg(RG,DZ_,HW-.2),.6).dal=60;S_('la barandilla','poręcz, balustrada',...bieg(RG-.1,DG,HW+1.0),.4).dal=14;S_('la veleta','chorągiewka na dachu, która pokazuje wiatr',0,HW+5.35,0,.4).dal=90;S_('la cúpula','kopuła',0,HW+3.7,0,1).dal=70;
    S_('la lente','soczewka',.0,HW+2.0,.55,.42).dal=9;S_('el cristal','szyba, szkło',...bieg(RL,DG+PI*.6,HW+1.7),.5).dal=9;S_('la manivela','korba',...bieg(.48,DG+PI,HW+.50),.2).dal=5;S_('el depósito','zbiornik (na naftę)',0,HW+1.05,.2,.14).dal=4;
    W.drzwi('faro',0,1.8)});
  /* DRZWI liczą się od frontu domu, a tu drzwi są na łuku: poprawione położenie */{const p=pkt(5.0,DZ_),q=pkt(6.4,DZ_);W.DRZWI.faro={x:p.x,z:p.z,k:atan2(q.x-p.x,q.z-p.z)}}
  // to, co się rusza: soczewka, korba, płomień
  const os=(f,x,y,z)=>{const g=new THREE.Group();g.add(grupa(f));g.position.copy(sw(x,y,z));scena.add(g);return g};CZ.soc=os(soczewkaG,0,HW+1.62,0);CZ.kor=os(()=>{daj('metal',klocek(.03,.24,.025),0,-.10,0,0,0,0,0x8a8e94);daj('drewno',walec(.018,.020,.12,9).rotateX(PI/2),0,-.21,.07,0,0,0,0x8a5a34)},...bieg(.45,DG+PI,HW+.50));CZ.kor.rotation.y=-(DG+PI);
  CZ.plo=os(()=>daj('lampa_faro',toczony([[0,-.05],[.045,-.03],[.052,.03],[.030,.12],[0,.20]],14),0,0,0),0,HW+1.50,0);CZ.pun=sw(0,HW+1.62,0);
  W.BLASK.position.copy(CZ.pun);
  wnetrze(M,na);miejsca();
  X.przeszkody.push({x:FARO.x,z:FARO.z,r:0,zywy:1})}
/* ---------- środek ---------- */
function wnetrze(M,na){CZ.gr=grupa(()=>w(M,()=>{const S_=wn=>(es,pl,x,y,z,q)=>{X.slowo(es,pl,x,y,z,q);cele.at(-1).wn=wn},S=S_('faro'),G=S;
  {const g=new THREE.CircleGeometry(Ri(0)+.05,48).rotateX(-PI/2),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)*.5,p.getZ(i)*.5);daj('mur',g,0,H1,0,0,0,0,mu(0xbfb29a))}
  // kamienne stopnie wpuszczone w mur; pierwsze stoją na ziemi
  for(let i=0;i<NS;i++){const a=S0+i*DA,h=H1+(i+1)*DH,b=Ri(h)+.04,q=rs(h),d=i<11?H1:h-.17-(i%2)*.01;daj('mur',siatkaQ(klin(q,b,a,a+DA+.006,d,h)),0,0,0,0,0,0,odc(0xd6cab0,.05));const pw=[bieg0(q-.03,a-.02,h),bieg0(b,a-.014,h),bieg0(b,a+DA+.006,h),bieg0(q-.03,a+DA+.006,h)];daj('mur',siatkaQ([[pw[0],pw[1],pw[2],pw[3],[0,1,0],pw.map(p=>[p[0]*.8,p[2]*.8])]]),0,.004,0,0,0,0,odc(0xdcd0b8,.06));if(i>=11){const s=pw.map(p=>[p[0],d,p[2]]);daj('mur',siatkaQ([[s[3],s[2],s[1],s[0],[0,-1,0],s.map(p=>[p[0]*.8,p[2]*.8])]]),0,0,0,0,0,0,mu(0xb8ac94))}}
  // poręcz: żelazne pręty i gładki uchwyt, wytarty od rąk
  {const P=[];for(let i=0;i<=NS;i+=1){const h=H1+(i+.5)*DH,a=S0+(i+.5)*DA,[x,,z]=bieg(rs(h)+.03,a);P.push(V(x,min(h,HW)+.92,z));if(i%2===0&&i<NS-2)daj('zelazo',walec(.009,.009,.92,6),x,h+.46,z)}for(const [k,o] of [[24,0],[NS-3,0]])void k;const c=new THREE.CatmullRomCurve3(P.slice(0,NS-3));daj('drewno',new THREE.TubeGeometry(c,dotyk?110:190,.024,8),0,0,0,0,0,0,0x7a5236)}
  S('la escalera de caracol','kręte schody',...bieg(2.4,S0+.9,1.3),.45);S('el escalón','stopień',...bieg(2.45,S0+.12,.36),.18);S('el pasamanos','poręcz przy schodach',...bieg(rs(1.5)+.03,S0+.9,2.35),.16);G('el pasamanos','poręcz przy schodach',...bieg(rs(8)+.03,naStopniu(8),8.92),.2);
  // żeliwna rura, w której przez całą noc zjeżdża ciężar: skręcona z odcinków, na kamiennej stopie
  {const k=mu(0x2f5a4c);daj('mur',toczony([[0,H1],[.36,H1],[.36,H1+.10],[.30,H1+.16],[0,H1+.16]],22),0,0,0,0,0,0,mu(0xd6cab0));daj('gladki',walec(.150,.150,HW-H1-.16,22),0,(HW+H1)/2,0,0,0,0,k);for(let y=H1+.20;y<HW-.2;y+=2.46){daj('gladki',walec(.205,.205,.050,22),0,y,0,0,0,0,k);for(let i=0;i<8;i++){const a=i*PI/4;daj('metal',kul(.016,1,.7,1,7),sin(a)*.180,y+.030,cos(a)*.180,0,0,0,ZL)}}}X.przeszkody.push({x:FARO.x,z:FARO.z,r:.36,y:FARO.y+H1});
  /* stół z dziennikiem latarni i krzesło: tu Marina zapisuje każdą noc i drzemie między nakręcaniem mechanizmu */
  na(2.50,PUL,H1,()=>{const T=0x6a4a30;for(const [x,z] of [[-.40,-.21],[.40,-.21],[-.40,.21],[.40,.21]])daj('drewno',klocek(.05,.72,.05),x,.36,z,0,0,0,T);daj('drewno',klocek(.84,.09,.44),0,.665,0,0,0,0,T);daj('drewno',klocek(.96,.032,.56),0,.735,0,0,0,0,0x7a5636);
    w(macierz(0,.755,.08),()=>{daj('kolor',klocek(.44,.010,.31),0,.003,0,0,0,0,0x5a2a22);for(const e of [-1,1]){daj('kolor',klocek(.205,.020,.29),e*.105,.017,0,0,0,e*-.04,0xf4ecd8);for(let i=0;i<9;i++)if(e<0||i<5)daj('kolor',klocek(.12+r()*.04,.001,.004),e*.105-.008,.0285,-.11+i*.026,0,0,e*-.04,0x3a4a6a)}});
    daj('gladki',walec(.028,.034,.05,12),-.30,.776,-.06,0,0,0,0x22344a);w(macierz(.33,.751,-.13,.15),()=>{for(let i=0;i<4;i++)daj('kolor',klocek(.19,.038,.25),(r()-.5)*.02,.02+i*.040,0,(r()-.5)*.2,0,0,[0x7a2a20,0x2a4a5a,0x4a5a30,0x6a5030][i])});w(macierz(-.36,.751,.12),()=>{daj('metal',walec(.042,.042,.09,14),0,.045,0,0,0,0,0x3f6f9a);daj('metal',obrecz(.026,.006,12),-.055,.05,0,0,0,0,0x3f6f9a)})},PI);na(1.90,PUL,H1,()=>{W.krzeslo(0x7a5236);siedzisko({stala:1})});
  S('el diario','dziennik',...bieg(2.42,PUL,H1+.78),.16);S('el tintero','kałamarz',...bieg(2.56,PUL-.12,H1+.79),.06);S('la mesa','stół',...bieg(2.50,PUL,H1+.5),.35);S('la silla','krzesło',...bieg(1.80,PUL,H1+.7),.26);{const p=pkt(1.90,PUL);X.przeszkody.push({x:p.x,z:p.z,r:.22,y:FARO.y+H1});const q=pkt(2.52,PUL);X.przeszkody.push({x:q.x,z:q.z,r:.40,y:FARO.y+H1})}
  // bańki z naftą, lejek, szmatki i zapasowe szkła na półce
  na(2.42,DZ_-.92,H1,()=>{for(let i=0;i<3;i++)w(macierz(-.42+i*.36,0,(i%2)*.06,i),()=>{daj('metal',walec(.13,.13,.34,18),0,.17,0,0,0,0,[0x9a4030,0x7a8a90,0x9a4030][i]);daj('metal',new THREE.ConeGeometry(.13,.08,18),0,.38,0,0,0,0,0x8a9094);daj('metal',walec(.03,.03,.06,10),0,.44,0,0,0,0,ZL);daj('metal',obrecz(.07,.008,12,PI),0,.42,0,0,0,0,0x8a9094)})},PI);S('el petróleo','nafta',...bieg(2.42,DZ_-.92,H1+.25),.32);
  na(Ri(1.6)-.16,DZ_-.95,1.62,()=>{daj('drewno',klocek(1.05,.03,.24),0,0,0,0,0,0,0x8a6440);for(const e of [-1,1])daj('zelazo',klocek(.02,.16,.20),e*.42,-.09,.02);for(let i=0;i<4;i++)daj('szklo',toczony([[.045,0],[.062,.07],[.040,.18],[.036,.32]],14,1),-.40+i*.16,.015,0);daj('kolor',klocek(.20,.05,.16),.30,.04,0,.2,0,0,0xd8c8a8);daj('kolor',klocek(.18,.04,.15),.31,.085,0,-.1,0,0,0x9ab0b8)},PI);S('el tubo de cristal','szklany klosz lampy',...bieg(Ri(1.6)-.2,DZ_-.86,1.78),.2);S('el trapo','ściereczka',...bieg(Ri(1.6)-.2,DZ_-1.07,1.70),.12);
  // sztormiak i czapka na kołkach, zwój liny, kalosze
  na(Ri(1.7)-.05,DZ_-1.72,1.78,()=>{daj('drewno',klocek(.80,.09,.03),0,0,0,0,0,0,0x8a6440);for(const x of [-.28,0,.28])daj('drewno',walec(.013,.013,.09,8).rotateX(PI/2),x,0,.05,0,.2,0,0x6a4a30);w(macierz(-.28,-.02,.08),()=>{daj('kolor',toczony([[.05,0],[.13,-.06],[.17,-.34],[.22,-.86],[.20,-.87],[.10,-.10]],14,1).scale(1,1,.42),0,0,0,0,0,0,0xe0a828);for(const e of [-1,1])kij(e*.13,-.08,0,e*.20,-.56,.02,.045,0xd89c20,'kolor')});w(macierz(.28,-.05,.09),()=>{for(let i=0;i<5;i++)daj('lina',obrecz(.13-i*.004,.014,22),0,-.13,i*.014,0,0,i,0xc8a868)})},PI);S('el chubasquero','płaszcz przeciwdeszczowy',...bieg(Ri(1.3)-.15,DZ_-1.61,1.35),.3);S('la cuerda','lina',...bieg(Ri(1.3)-.12,DZ_-1.83,1.6),.16);
  na(2.45,DZ_-1.60,H1,()=>{for(const e of [-1,1]){daj('gladki',walec(.055,.05,.26,12),e*.08,.15,0,0,0,0,0x2a4a3a);daj('gladki',kul(.055,1,.7,1.9),e*.08,.04,.05,0,0,0,0x2a4a3a)}},PI);S('las botas','kalosze',...bieg(2.42,DZ_-1.60,H1+.15),.17);
  // lampa na dole i światło dnia, które wpada przez okienka
  w(macierz(...bieg(2.55,PUL-.42,2.0)),()=>{daj('zelazo',klocek(.03,.10,.12),0,.06,0);daj('metal',walec(.06,.075,.06,14),0,-.06,0,0,0,0,ZL);daj('lampa_faro2',walec(.045,.05,.13,14),0,.035,0);daj('szklo',toczony([[.05,.0],[.065,.06],[.04,.16],[.036,.26]],14,1),0,0,0)});S('el quinqué','lampa naftowa',...bieg(2.50,PUL-.42,2.05),.16);
  for(const [q,a,y,o] of [[2.3,PUL-.42,2.1,{dom:'faro',wsr:1,pali:()=>CZ.pali2,moc0:2.8}],[.6,PUL,3.4,{dom:'faro',wsr:1,mala:1,pali:()=>!CZ.ciemno,moc:15,kolor:0xffeed8,zas:10}],[.4,2,7.2,{dom:'faro',wsr:1,mala:1,pali:()=>!CZ.ciemno,moc:13,kolor:0xffeed8,zas:11}],[.4,4,12.4,{dom:'faro',wsr:1,mala:1,pali:()=>!CZ.ciemno,moc:9,kolor:0xffdca8,zas:10}],[.4,4,13.4,{dom:'faro',wsr:1,mala:1,pali:()=>CZ.ciemno&&!!CZ.sw,moc:120,kolor:0xffb868,zas:17}]])lampy.push(Object.assign(V(...bieg(q,a,y)).applyMatrix4(tu()),o));
  G('la ventana','okno',...bieg(Ri(6.9)-.02,OKNA[1][0],6.9),.3);G('la pared','ściana, mur',...bieg(Ri(8),OKNA[1][0]+1.2,8.2),.5)}));CZ.gr.visible=false;scena.add(CZ.gr);
  // ciężar w rurze: zjeżdża przez całą noc
  /* mosiężny pierścień na rurze pokazuje, jak nisko jest już ciężar */CZ.cie=grupa(()=>{daj('metal',walec(.172,.172,.11,26),0,.25,0,0,0,0,ZL);for(const y of [.19,.31])daj('metal',obrecz(.172,.014,26).rotateX(PI/2),0,y,0,0,0,0,ZL)});for(const o of [CZ.cie]){o.position.copy(sw(0,H1,0));o.visible=false;scena.add(o)}{const p=V();cele.push({es:'la pesa',pl:'ciężar (napędza obrót lampy)',p,q:p,r:.26,wn:'faro'});CZ.pCie=p}
  /* cała wieża to jedno wnętrze, więc światło nie urywa się w połowie schodów; wy: wysokość, okno[4]: na jakiej wysokości jest okno */const wn=(id,y0,y1,ry,ok,yo)=>W.wnetrza.push({id,wy:HW-H1,x:FARO.x,z:FARO.z,m:mI,a:Ri(ry)+.05,b:Ri(ry)+.05,kolo:Ri(ry)+.10,y0:FARO.y+y0,y1:FARO.y+y1,dach:true,okna:ok.map(([a,,d,g])=>[-sin(a)*Ri(d),cos(a)*Ri(d),sin(a),-cos(a),(d+g)/2-H1]),yo,sila:.8,lampa:18});
  wn('faro',H1,HW-.75,.5,OKNA,0)}
const PUL=DZ_+PI+.25;
/* gdzie Marina staje w środku i na górze; wej: droga od progu, po kolei */
function miejsca(){const srod=h=>(rs(h)+Ri(h))/2,P=(q,a)=>pkt(q,a);FARO.wej=[[5.0,DZ_],[4.2,DZ_],[3.2,DZ_],[2.2,DZ_+.05]].map(a=>P(...a));
  FARO.gora=[P(1.9,DZ_+.36),...Array.from({length:Math.ceil(CAL/.32)},(_,i)=>{const f=min(CAL-.03,.06+i*.32);return P(srod(H1+f/DA*DH),S0+f)}),P(1.45,S0+CAL+.32)];
  const d=P(1.90,PUL),AG=DG+PI-.12,g=P(1.10,AG);MIEJSCE.faro_dol={...d,k:-PUL,y:0,podl:FARO.y+H1,wej:[...FARO.wej,P(1.45,DZ_+1.1),P(1.05,DZ_+2.2),P(1.15,PUL-.35),d]};MIEJSCE.faro_gora={...g,k:-AG+PI,y:0,podl:FARO.y+HW,wej:[...FARO.wej,...FARO.gora,...[.9,1.6,2.3,2.9].filter(q=>q<mod(AG-S0-CAL)).map(q=>P(1.12,S0+CAL+q)),g]}}
/* okrągły, miękki blask: płomień widziany z daleka */
let blT=null;export const blaskT=()=>blT??=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.16,'rgba(255,255,255,.72)');q.addColorStop(.45,'rgba(255,255,255,.20)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
/* ---------- kto i kiedy ---------- */
const los=n=>{let h=n*2654435761>>>0;h^=h>>>15;h=Math.imul(h,2246822519)>>>0;h^=h>>>13;return(h>>>0)/4294967296};
/* noc należy do dnia, w którym się zaczęła; w niektóre noce Marina zostaje na dole, a światło pali się i tak */
/* zadanie z latarnią może zmienić te noce: noc(n) → true, false albo null (jak zwykle); kto – mieszkaniec, który wtedy wchodzi na górę;
   czeka() – nie wejdzie, dopóki ktoś grający jest w pobliżu; klucz() – osoba grająca ma klucz */
export const GOSC={noc:()=>null,kto:()=>null,czeka:()=>false,klucz:()=>false,mig:null,kier:null};
export const nocLatarni=(h,dz)=>h<12?dz-1:dz,samoSwieci=n=>GOSC.noc(n)??(n>2&&los(n+11)<.27);
/* punkty dla zadań: i-ty stopień (o – od poręczy 0 do muru 1), skraj żeliwnej kolumny na górze, okna widziane z dworu, trawnik dookoła wieży */
export const naStopien=(i,o=.5)=>{const h=H1+(i+1)*DH,p=pkt(mix(rs(h)+.10,Ri(h)-.08,o),S0+(i+.5)*DA);return{...p,y:FARO.y+h,k:-(S0+(i+.5)*DA)}},naKolumnie=(a,q=.40)=>({...pkt(q,DG+PI+a),y:FARO.y+HW+.822,k:-(DG+PI+a)}),oknaZewn=()=>OKNA.map(([a,,d,g])=>sw(...bieg(Ro((d+g)/2)+.10,a,(d+g)/2))),dookola=(q,a)=>pkt(q,a);
/* plan Mariny na wieczór, noc i świt; null, gdy ma zwykły dzień */
export function strazMariny(h,dz){if(h>=6.9&&h<17.3||samoSwieci(nocLatarni(h,dz)))return null;/* na górę idzie zapalić i zgasić lampę, a w nocy dwa razy nakręca mechanizm */return h>=17.3?h<19.1?'lente':h<19.45?'encender':h<20.2?'cuerda':h<20.9?'lente':'escribir':h<.4?'cuerda':h<1.1?'escribir':h<3?'dormitar':h<3.5?'cuerda':h<5.7?'dormitar':h<6.25?'lente':h<6.6?'apagar':'lente'}
/* gdzie w układzie Mariny jest uchwyt korby, gdy jest obrócona o kąt f */
export const KORBA={f:0,od:-9};export function uchwytKorby(f){const m=MIEJSCE.faro_gora,R=.21,a=DG+PI,q=.52,[x,y,z]=bieg(q,a,HW+.50-R*cos(f)),b=R*sin(f),p=sw(x+cos(a)*b,y,z+sin(a)*b),u=p.x-m.x,v=p.z-m.z,c=cos(m.k),s=sin(m.k);return[u*c-v*s,p.y-FARO.y-HW,u*s+v*c]}
export function stworzFaro(G){const {ja,DZ,poznaj,zrob,rzuca,doSiebie,npc}=G,S=()=>G.S(),st=()=>S()?.faro||{},mar=()=>npc.mar,swoi=()=>[npc.mar,npc[GOSC.kto()]],naG=q=>!!q&&!q.tr&&hypot(q.x-MIEJSCE.faro_gora.x,q.z-MIEJSCE.faro_gora.z)<.8&&q.y>FARO.y+HW-.6,wieza=q=>!!(q?.jest&&hypot(q.x-FARO.x,q.z-FARO.z)<3.1&&q.y>FARO.y-.5);let okn=null;let sila=0,ost=0,krec=0,brzek=0,pw=null;
  const wn=()=>{const p=G.wewn();return p==='faro'?p:null},naGorze=()=>hypot(ja.x-FARO.x,ja.z-FARO.z)<RG&&ja.y>FARO.y+HW-.6,wSrodku=()=>swoi().some(wieza),teraz=()=>S().dz*24+S().h;
  /* pali się: on; n – która noc; c – kiedy ostatnio nakręcono mechanizm; d – drzwi otwarte */
  function regula(kto,d){const s=S().faro??={};if('d'in d){s.d=d.d?1:0;return true}if(d.c){s.c=+teraz().toFixed(2);return true}return false}
  function host(){const s=S();if(!s)return;const f=s.faro??={},h=s.h,n=nocLatarni(h,s.dz),q=mar(),przy=naG(q),noc=h>=19||h<7.6,samo=samoSwieci(n),kto=npc[GOSC.kto()];
    if(!f.on&&noc&&f.zg!==n){/* zapala Marina, kiedy dojdzie na górę; światło, które pali się samo, i spóźniony wieczór: o tej samej godzinie, bez nikogo */if(samo&&kto?naG(kto)||(h>=22.6||h<5.5)&&!GOSC.czeka():przy&&(h>=19.25||h<5)&&!samo||h>=(samo?20.3:21.7)||h<5.5){Object.assign(f,{on:1,n,c:+(s.dz*24+h).toFixed(2)});G.rozglos()}}
    else if(f.on){if(h>=6.42&&h<12&&(przy||h>=7.3||samo&&h>=6.6)||h>=12&&h<19){f.on=0;f.zg=n;G.rozglos()}else if(przy&&q.zaj?.f==='cuerda'&&s.dz*24+h-(f.c||0)>.6){f.c=+(s.dz*24+h).toFixed(2);G.rozglos()}}
    // za ostatnim, kto wyszedł, drzwi zamykają się na klucz
    if(f.d&&!wSrodku()&&!G.ludzie().some(o=>hypot(o.x-FARO.x,o.z-FARO.z)<5.5)){f.d=0;G.rozglos()}}
  const naDrzwi=()=>CZ.skrz.localToWorld(V(.98,1.10,wn()?-.07:.07)),korba=()=>CZ.kor.localToWorld(V(0,-.1,.05));
  return{regula,host,wn,naGorze,wSrodku,pali:()=>sila,kier:()=>GOSC.kier,CZ,FARO,strazMariny,samo:()=>samoSwieci(nocLatarni(S().h,S().dz)),
    oferty(daje,patrzy,of,w0){const o=hypot(ja.x-FARO.x,ja.z-FARO.z);if(o>7)return;
      if(!w0||w0==='faro'){const p=naDrzwi();if(ja.y<FARO.y+2.4)daje(patrzy(p.x,p.y,p.z,2.8,.5,[.35,.6,.35])*1.03,()=>{const klucz=GOSC.klucz(),mozna=CZ.cel||w0||wSrodku()||klucz;return of('la puerta','drzwi',CZ.cel?'Cierra la puerta':'Abre la puerta',()=>{poznaj('la puerta','drzwi',null,true);if(mozna){if(klucz&&!CZ.cel&&!w0&&!wSrodku())DZ.klucz();return zrob('faro',{d:CZ.cel?0:1})}DZ.stuk();doSiebie(sila>.5&&!wSrodku()?['Está cerrada con llave. Pero arriba hay luz.','Zamknięte na klucz. A na górze świeci się światło.']:['Está cerrada con llave.','Zamknięte na klucz.'])})})}
      if(naGorze()){const k=korba();daje(patrzy(k.x,k.y,k.z,2.2,.5,[.25,.3,.25])*1.05,()=>of('la manivela','korba','Dale cuerda',()=>{poznaj('la manivela','korba',null,true);krec=2.6;zrob('faro',{c:1});if(!st().on)doSiebie(['La pesa sube. Esta noche la luz dará vueltas.','Ciężar jedzie w górę. Tej nocy światło będzie się kręcić.'])}))}},
    tyk(dt,t,ciemno,snop){if(!m0||!S())return;const s=st(),o=hypot(ja.x-FARO.x,ja.z-FARO.z),w0=wn(),gora=naGorze();CZ.ciemno=ciemno;CZ.sw=sila>.3;
      const c=s.on?1:0;if(c!==ost){if(o<14&&ja.y>FARO.y-1){if(c)DZ.zapalka();else DZ.stuk()}ost=c}/* znaki dawane lampą: zasłona przed płomieniem działa od razu */const mig=c?GOSC.mig?.():null;sila=G.start()?c:mig!=null?mix(sila,mig,1-Math.exp(-dt*26)):mix(sila,c,1-Math.exp(-dt*(c?.8:1.6)));if(mig==null&&abs(sila-c)<.004)sila=c;
      const mi=.94+.06*sin(t*11.3)*sin(t*7.1);mat.lampa_faro.emissiveIntensity=sila*(gora?3.2:7)*mi;CZ.plo.visible=sila>.02;CZ.plo.scale.set(1,.35+.65*sila*mi,1);/* z daleka świeci cała soczewka, z bliska widać w niej sam płomień */mat.soczewka.emissiveIntensity=sila*(gora?.12:2.6)*mi;mat.soczewka.opacity=.20+(gora?0:.45*sila);CZ.soc.rotation.y=snop;
      // drzwi uchylają się same przed tym, kto ma klucz
      const q=mar(),idzie=swoi().some(q=>q?.jest&&q.tr&&q.wew&&q.y<FARO.y+1&&hypot(q.x-FARO.x,q.z-FARO.z)>1.9&&hypot(q.x-FARO.x,q.z-FARO.z)<5.2),cel=s.d||idzie?1:0;if(cel!==CZ.cel){if(CZ.cel!==undefined&&o<11)DZ.drzwi(cel,max(.15,1-o/12));CZ.cel=cel}CZ.kat=kl(CZ.kat+Math.sign(cel-CZ.kat)*min(abs(cel-CZ.kat),dt*2.1));CZ.skrz.rotation.y=CZ.k0+1.72*(1-(1-CZ.kat)**2);
      /* kto wchodzi po ciemku, niesie światło: z dworu widać, jak zapala się w kolejnych okienkach */if(!okn&&ciemno&&swoi().some(wieza))okn=oknaZewn().map(p=>{const q=new THREE.Sprite(new THREE.SpriteMaterial({map:blaskT(),color:0xffc470,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));q.position.copy(p);q.scale.setScalar(2.6);q.visible=false;scena.add(q);return q});
      if(okn){const l=ciemno&&!w0?swoi().filter(q=>wieza(q)&&q.tr&&q.y>FARO.y+.6).map(q=>q.y-FARO.y+.9):[];okn.forEach((s,i)=>{const h=(OKNA[i][2]+OKNA[i][3])/2,w=max(0,...l.map(y=>Math.exp(-(((y-h)/1.15)**2)))),m=s.material;m.opacity=mix(m.opacity,w,1-Math.exp(-dt*5));s.visible=m.opacity>.02})}
      const wid=!!w0||gora||CZ.kat>.01&&o<34;CZ.gr.visible=CZ.cie.visible=wid;CZ.pali2=ciemno&&wieza(mar());mat.lampa_faro2.emissiveIntensity=CZ.pali2?6:.05;
      krec=max(0,krec-dt);if(!wid)return;/* ciężar: po nakręceniu wisi pod sufitem, a przez dziewięć godzin zjeżdża */const wys=s.on?1-kl((teraz()-(s.c||0))/9):kl(1-(teraz()-(s.c||0))/9,.0,1),y=H1+.25+wys*(HW-2.4);pw=pw===null||abs(pw-y)<.3?y:mix(pw,y,1-Math.exp(-dt*1.4));CZ.cie.position.y=FARO.y+pw;CZ.pCie.set(FARO.x,FARO.y+pw+.25,FARO.z);
      const mk=q?.zaj?.f==='cuerda'&&!q.przerwa,kr=krec>0||mk;if(mk)CZ.kor.rotation.z=KORBA.f;else if(kr)CZ.kor.rotation.z-=dt*5.2;if(kr&&gora&&(brzek-=dt)<=0){brzek=.42;DZ.palanca()}}}}
