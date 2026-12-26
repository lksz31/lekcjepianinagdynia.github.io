/* Młyn od środka. Śmigła obracają wał, wał koło zębate, koło wrzeciono, a wrzeciono górny kamień: wszystko kręci się razem.
   Ziarno sypie się na górze do kosza, a mąka zsypuje się rynną do worka na dole. Na piętro prowadzą kręte schody przy murze. */
import {petla} from './nagrania.js';
import * as X from './silnik.js';
import * as W from './swiat.js';
import {worekG} from './izby.js';
import {kij,obrecz,MIEJSCE} from './obejscia.js';
import {stworzHarine,rowek,rynna} from './harina.js';
const {THREE,V,w,tu,macierz,daj,grupa,klocek,decha,walec,toczony,rng,mat,cele,scena,kl,mix}=X,{sin,cos,PI,abs,min,max,hypot,atan2}=Math;
export const MLYN={x:140,z:66,k:2.6,y:8,PI:3.1};
const H1=.12,H2=3.10,HW=7.0,GR=.42,Ro=y=>3.4-.6*y/HW,Ri=y=>Ro(y)-GR,HUB=7.95,DZ_=1.25,DS=.185,SCH0=1.80,SCH1=4.02,NS=15,OT=2.55,RS=1.90,CI=0x5e452e,JA=0xb98a5c,SO=0xd2b07c,NB=0x2f6a9a;
const kul=(q,a=1,b=1,c=1,n=14)=>new THREE.SphereGeometry(q,n,max(6,n*.7|0)).scale(a,b,c),bieg0=(r,a,y=0)=>[sin(a)*r,y,cos(a)*r],/* drzwi i schody są po lewej ręce śmigieł, od strony domu młynarza */bieg=(r,a,y=0)=>[-sin(a)*r,y,cos(a)*r];
const r=rng(6614),odc=(k,a=.12)=>new THREE.Color(k).multiplyScalar(1-a+r()*a*2);
/* otwory w murze: kąt, połowa szerokości (w radianach), dół, góra; pierwszy to drzwi */
const OTW=[[DZ_,DS,0,2.12],[-1.0,.105,1.0,1.68],[.22,.105,1.0,1.68],[.42,.115,4.25,4.98],[1.75,.115,4.25,4.98],[-1.35,.115,4.25,4.98],[3.1,.115,4.25,4.98]];
/* krzywe ściany z czworokątów; każdy: cztery punkty [x,y,z], normalna albo funkcja normalnej, uv z metrów */
function siatkaQ(l){const ps=[],ns=[],us=[];for(const [a,b,c,d,n,u] of l)for(const [p,i] of [[a,0],[c,2],[b,1],[a,0],[d,3],[c,2]]){const m=typeof n==='function'?n(p):n;ps.push(-p[0],p[1],p[2]);ns.push(-m[0],m[1],m[2]);us.push(...u[i])}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(ns,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(us,2));return g}
const K=.42;
function mury(){const ka=[],hs=new Set([0,.75,3,5.6,HW]);for(let i=0;i<=72;i++)ka.push(-PI+i*PI/36);for(const [a,s,d,g] of OTW){const n=q=>atan2(sin(q),cos(q));ka.push(n(a-s),n(a+s));hs.add(d);hs.add(g)}const A=[...ka].sort((a,b)=>a-b).filter((a,i,l)=>!i||a-l[i-1]>.004||OTW.some(o=>abs(atan2(sin(a-o[0]),cos(a-o[0])))===o[1])),Y=[...hs].sort((a,b)=>a-b),zew=[],wew=[],dol=[];
  const dz=(a,y)=>OTW.some(([o,s,d,g])=>abs(atan2(sin(a-o),cos(a-o)))<s-.001&&y>d&&y<g),nz=z=>p=>{const q=hypot(p[0],p[2]);return[p[0]/q*z,z*.08,p[2]/q*z]};
  for(let i=1;i<A.length;i++)for(let j=1;j<Y.length;j++){const a=A[i-1],b=A[i],c=Y[j-1],d=Y[j];if(b-a<1e-5||dz((a+b)/2,(c+d)/2))continue;const u=[[a*3*K,c*K],[b*3*K,c*K],[b*3*K,d*K],[a*3*K,d*K]];zew.push([bieg0(Ro(c),a,c),bieg0(Ro(c),b,c),bieg0(Ro(d),b,d),bieg0(Ro(d),a,d),nz(1),u]);wew.push([bieg0(Ri(c),b,c),bieg0(Ri(c),a,c),bieg0(Ri(d),a,d),bieg0(Ri(d),b,d),nz(-1),[u[1],u[0],u[3],u[2]]])}
  for(const [o,s,d,g] of OTW){for(const e of [-1,1]){const a=o+e*s,q=[bieg0(Ro(d),a,d),bieg0(Ri(d),a,d),bieg0(Ri(g),a,g),bieg0(Ro(g),a,g)],n=[-e*cos(a),0,e*sin(a)],u=[[0,d*K],[GR*K,d*K],[GR*K,g*K],[0,g*K]];wew.push(e>0?[q[1],q[0],q[3],q[2],n,[u[1],u[0],u[3],u[2]]]:[...q,n,u])}
    for(const [y,z] of [[d,1],[g,-1]])for(let i=0;i<4;i++){const a=o-s+i*s/2,b=a+s/2,q=[bieg0(Ro(y),a,y),bieg0(Ro(y),b,y),bieg0(Ri(y),b,y),bieg0(Ri(y),a,y)],u=q.map(p=>[p[0]*K,p[2]*K]);wew.push(z>0?[...q,[0,1,0],u]:[q[3],q[2],q[1],q[0],[0,-1,0],[...u].reverse()])}}
  daj('tynk',siatkaQ(zew),0,0,0,0,0,0,0xffffff);daj('tynk',siatkaQ(wew),0,0,0,0,0,0,0xf4ecdc)}
/* klin schodów: od promienia a do b, od kąta c do d, od y0 do y1 */
const klin=(a,b,c,d,y0,y1)=>{const P=(q,k,y)=>bieg0(q,k,y),u=(x,y)=>[[0,y0*K],[x*K,y0*K],[x*K,y1*K],[0,y1*K]],n=c,m=(c+d)/2;return[[P(a,d,y0),P(a,c,y0),P(a,c,y1),P(a,d,y1),[-sin(m),0,-cos(m)],u(a*(d-c))],[P(a,c,y0),P(b,c,y0),P(b,c,y1),P(a,c,y1),[-cos(n),0,sin(n)],u(b-a)],[P(b,d,y0),P(a,d,y0),P(a,d,y1),P(b,d,y1),[cos(d),0,-sin(d)],u(b-a)]]};
export {siatkaQ,klin,bieg0,bieg};/* z tych samych klocków jest latarnia: faro.js */
const wOtw=a=>{const q=((a%(2*PI))+2*PI)%(2*PI);return q>OT&&q<SCH1};
export const CZ={};let ruch=null,m0=null,mI=null;
const sw=(a,y,b)=>V(a,y,b).applyMatrix4(m0);
/* wysokość podłogi pod stopami: dół, stopnie, piętro */
export function podlogaMlyna(x,z,y){if(!m0||abs(x-MLYN.x)>3.6||abs(z-MLYN.z)>3.6)return null;const a=x-MLYN.x,b=z-MLYN.z,c=cos(MLYN.k),s=sin(MLYN.k),X_=a*c-b*s,Z=a*s+b*c,q=hypot(X_,Z);if(q>3.45)return null;let k=atan2(-X_,Z);if(k<0)k+=2*PI;const Y=y-MLYN.y+.7;let h=q<3.42?H1:0;if(q>RS-.06&&k>SCH0&&k<SCH1){const n=H1+(min(NS-1,((k-SCH0)/(SCH1-SCH0)*NS)|0)+1)*(H2-H1)/NS;if(n<Y)h=max(h,n)}if(q<3.0&&!(q>RS-.05&&k>OT&&k<SCH1)&&H2<Y)h=H2;return h<Y?MLYN.y+h:null}
export function mlyn(){
  MLYN.y=W.ziemia(MLYN.x,MLYN.z);const M=macierz(MLYN.x,MLYN.y,MLYN.z,MLYN.k);m0=M.clone();mI=M.clone().invert();for(const n of ['szyba_molino'])mat[n]??=mat.szyba.clone();mat.lampa_molino??=mat.lampa.clone();X.WYDEPTANE.push([MLYN.x,MLYN.z,4.2]);{const p=sw(...bieg(4.6,DZ_));X.WYDEPTANE.push([p.x,p.z,2.2])}
  w(M,()=>{
    mury();const na=(q,a,y,f,o=0)=>{const [x,,z]=bieg(q,a);w(macierz(x,y,z,-a+o),f)};
    // cokół z kamieni, prostokątne obramowania i schodek
    for(let i=0;i<52;i++){const a=i/52*2*PI;if(abs(atan2(sin(a-DZ_),cos(a-DZ_)))<DS+.06)continue;for(let j=0;j<2;j++)na(Ro(.2)+.02,a+j*.06,.16+j*.30,()=>daj('mur',klocek(.40+r()*.05,.29,.12),0,0,0,(r()-.5)*.03,0,0,odc(0xe6dcc8,.1)))}
    for(const [a,s,d,g] of OTW.slice(1)){const b=s*Ro(d)*2;na(Ro((d+g)/2)-.16,a,(d+g)/2,()=>{daj('szklo',klocek(b-.10,g-d-.10,.010),0,0,0);for(const e of [-1,1]){daj('drewno',klocek(.055,g-d,.06),e*(b/2-.03),0,0,0,0,0,NB);daj('drewno',klocek(b,.055,.06),0,e*((g-d)/2-.03),0,0,0,0,NB)}daj('drewno',klocek(.03,g-d,.04),0,0,0,0,0,0,NB);daj('drewno',klocek(b,.03,.04),0,0,0,0,0,0,NB)});na(Ro(d)-.02,a,d-.03,()=>daj('mur',klocek(b+.16,.07,.20),0,0,0,0,0,0,0xe6dcc8))}
    na(Ro(1),DZ_,0,()=>{for(const e of [-1,1])for(let j=0;j<6;j++)daj('mur',klocek(.26+(j%2)*.10,.335,.20),e*(.72+(j%2)*.05),.18+j*.345,-.04,0,0,0,odc(0xe6dcc8,.1));daj('drewno',klocek(1.80,.20,.22),0,2.24,-.04,0,0,0,CI);daj('mur',klocek(1.5,.13,.62),0,.05,.26,0,0,0,0xd8cdb8);daj('mur',klocek(1.24,.10,.50),0,.07,-.22,0,0,0,0xd8cdb8)});
    // drzwi z desek; otwierają się do środka
    CZ.skrz=grupa(()=>{for(let i=0;i<5;i++)daj('drewno',decha(1.98,.226,.05),.115+i*.230,1.10,0,0,0,PI/2,NB);for(const h of [.40,1.75])daj('drewno',klocek(1.10,.14,.035),.575,h,-.04,0,0,0,NB);daj('drewno',klocek(1.55,.12,.03),.575,1.08,-.04,0,0,.92,NB);for(const h of [.40,1.75])daj('zelazo',klocek(.42,.05,.012),.21,h,.031);daj('zelazo',obrecz(.055,.011,16),1.0,1.06,.045);daj('zelazo',klocek(.07,.13,.014),1.0,1.10,.030);
      /* kreska za każde żniwa: czterdzieści siedem starych, ściemniałych, a niżej cztery nowe, w jasnym jeszcze drewnie (difuntos.js) */const kr=(i,x0,y0,k)=>{const g=Math.floor(i/5),j=i%5,x=x0+(g%5)*.150,y=y0-Math.floor(g/5)*.150,q=((i*37)%11-5)/5;if(j<4)daj('kolor',klocek(.0065,.088+q*.006,.004),x+j*.024,y+q*.003,.0265,0,0,q*.05,k);else daj('kolor',klocek(.0065,.128,.004),x+.036,y,.0275,0,0,1.02+q*.05,k)};for(let i=0;i<47;i++)kr(i,.13,1.56,0xa08e74);for(let i=0;i<4;i++)kr(i,.13,1.24,0xf0d2a0)});
    {const a=DZ_+DS-.012,q=sw(...bieg(Ro(1)-.20,a,.02));CZ.skrz.position.copy(q);CZ.k0=MLYN.k-DZ_;CZ.skrz.rotation.y=CZ.k0;scena.add(CZ.skrz)}
    // dach z desek na zakładkę, obracany, z belką do nastawiania na wiatr
    {const n=44;for(let i=0;i<n;i++){const a=i/n*2*PI;for(const [q0,y0,q1,y1,s] of [[3.06,HW-.06,1.62,HW+1.62,.45],[1.66,HW+1.58,.08,HW+2.62,.26]]){const dl=hypot(q0-q1,y1-y0)+.10,g=new THREE.BufferGeometry(),b0=q0*PI/n*1.10,b1=max(.02,q1*PI/n*1.10),k=atan2(y1-y0,q0-q1);g.setAttribute('position',new THREE.Float32BufferAttribute([-b0,0,0,b0,0,0,b1,0,-dl,-b0,0,0,b1,0,-dl,-b1,0,-dl],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,i*.2,0,i*.2+.18,dl*.4,i*.2+.18,0,i*.2,dl*.4,i*.2+.18,dl*.4,i*.2],2));na(q0,a,y0+(i%2)*.022,()=>daj('drewno',g,0,0,0,0,k,0,odc(0x7a6650,.16)))}}
     daj('drewno',toczony([[2.98,HW-.02],[1.58,HW+1.58],[0,HW+2.56]],40,1),0,-.02,0,0,0,0,0xa08a6c);const od=toczony([[0,HW+2.50],[1.55,HW+1.52],[2.94,HW-.06]],40,1);daj('drewno',od,0,0,0,0,0,0,0x9a8468);daj('drewno',obrecz(2.92,.10,48).rotateX(PI/2),0,HW+.0,0,0,0,0,CI);daj('zelazo',kul(.09),0,HW+2.66,0);
     // palo de gobierno: długa belka z tyłu, przywiązana do pala
     const p=[0,HW+.55,-2.35],q=[0,.95,-7.2];kij(...p,...q,.085,0x8a6844,'kora',.07);for(const e of [-1,1])kij(e*1.9,HW+.2,-1.9,e*.05,2.2,-6.2,.045,0x8a6844,'kora');daj('kora',walec(.10,.12,1.5,9),.35,.55,-6.9,0,0,.05,0x8a6844);kij(0,1.05,-7.1,.34,1.05,-6.9,.022,0xd8c090,'lina');{const z=V(.35,0,-6.9).applyMatrix4(M);X.przeszkody.push({x:z.x,z:z.z,r:.2})}
     X.slowo('el palo de gobierno','drąg do obracania dachu młyna',0,2.0,-6.4,.5);X.slowo('la viga','belka',0,HW+.0,-2.9,.4)}
    X.slowo('el molino','młyn',0,4.5,0,3.6,6);cele.at(-1).dal=300;
    // co jest za wałem na zewnątrz: łożysko w dachu
    daj('drewno',klocek(1.0,.9,.7),0,HUB+.02,2.55,0,0,0,CI)});
  CZ.szyby=grupa(()=>w(M,()=>{for(const [a,s,d,g] of OTW.slice(1)){const [x,,z]=bieg(Ro((d+g)/2)-.17,a);w(macierz(x,(d+g)/2,z,-a),()=>daj('szyba_molino',klocek(s*Ro(d)*2-.10,g-d-.10,.012)))}}));CZ.szyby.visible=false;scena.add(CZ.szyby);
  // śmigła: cztery ramiona z listwami i płótnem
  {const p=sw(0,HUB,3.72),g=grupa(()=>{daj('drewno',walec(.17,.20,1.5,14).rotateX(PI/2),0,0,-.55,0,0,0,0x6a5238);daj('zelazo',walec(.21,.21,.10,14).rotateX(PI/2),0,0,-.05);daj('drewno',kul(.17,1,1,.7),0,0,.24,0,0,0,CI);for(let i=0;i<4;i++)w(macierz(0,0,.05+(i%2)*.10,0,0,i*PI/2+.4),()=>{daj('drewno',klocek(.15,5.75,.11),0,2.85,0,0,0,0,0x7a5f42);for(let j=0;j<12;j++)daj('drewno',klocek(1.26,.045,.045),.52,1+j*.42,.02,0,.10*(1-j/12),0,odc(0x8a6d4c));for(const e of [.62,1.13])daj('drewno',klocek(.045,4.75,.04),e,3.30,.02,0,0,0,0x8a6d4c);daj('kolor',klocek(1.04,4.62,.014),.60,3.32,-.030,0,0,0,odc(0xf2e8d2,.03));for(let j=0;j<5;j++)daj('lina',obrecz(.055,.010,8),1.13,1.3+j*1.0,0,PI/2,0,0,0xd8c090)})});W.SMIGLA.add(g);W.SMIGLA.position.copy(p);W.SMIGLA.rotation.set(-.075,MLYN.k,0,'YXZ');scena.add(W.SMIGLA);
   for(const a of [0,1]){const q=V();cele.push({es:a?'la vela del molino':'el aspa',pl:a?'płótno na śmigle wiatraka':'ramię wiatraka, śmigło',p:q,q,r:.6,dal:160});CZ['asp'+a]=q}}
  wnetrze(M);mechanizm(M);scianki(M);
  const p=sw(...bieg(4.9,DZ_)),q=sw(...bieg(6.9,DZ_));W.DRZWI.molino={x:p.x,z:p.z,k:atan2(q.x-p.x,q.z-p.z)};
  MLYN.wej=[[4.9,DZ_],[3.0,DZ_],[2.2,DZ_+.05]].map(a=>pkt(...a));MLYN.gora=[...[[2.36,DZ_+.42],[2.36,SCH0+.1]],...Array.from({length:7},(_,i)=>[2.36,SCH0+.35+i*(SCH1-SCH0-.35)/6]),[2.25,SCH1+.25]].map(a=>pkt(...a));
  /* gdzie Benito staje w środku: przy worku pod rynną i na górze przy linie hamulca; wej: droga od progu, po kolei */
  const lo=(x,z)=>{const p=sw(x,0,z);return{x:p.x,z:p.z}},d=lo(.22,1.28),g=lo(1.9,-.12);MIEJSCE.mol_dol={...d,k:MLYN.k+atan2(.68,-.38),y:0,podl:MLYN.y+H1,wej:[...MLYN.wej,d]};MIEJSCE.mol_gora={...g,k:MLYN.k-PI/2,y:0,podl:MLYN.y+H2,wej:[...MLYN.wej,...MLYN.gora,g]};
  barierka()}
/* lina na słupkach przed śmigłami, żeby nikt pod nie nie wszedł */
function barierka(){const u=[.857,.515],c=[MLYN.x+4.35*sin(MLYN.k),MLYN.z+4.35*cos(MLYN.k)],P=[-5.4,-3.1,-.8,1.5,3.8].map(t=>[c[0]+u[0]*t+.35*sin(MLYN.k),c[1]+u[1]*t+.35*cos(MLYN.k)]);{const e=sw(...bieg(3.72,DZ_-.47));P.push([e.x,e.z])}
  const y=P.map(([a,b])=>W.ziemia(a,b));P.forEach(([a,b],i)=>{daj('kora',walec(.045,.058,1.05,8),a,y[i]+.48,b,i,0,(r()-.5)*.08,0x8a6844);daj('kolor',walec(.050,.050,.10,8),a,y[i]+.93,b,0,0,0,0xc8402e);X.przeszkody.push({x:a,z:b,r:.10});if(!i)return;const [p,q]=P[i-1],m=V((a+p)/2,(y[i]+y[i-1])/2+.62,(b+q)/2),kr=new THREE.QuadraticBezierCurve3(V(p,y[i-1]+.86,q),m,V(a,y[i]+.86,b));daj('lina',new THREE.TubeGeometry(kr,14,.015,6),0,0,0,0,0,0,0xd8c090);W.sciany.push({x1:p,z1:q,x2:a,z2:b,r:.08})});
  const [a,b]=P[3];X.slowo('la cuerda','lina',a-.9,y[3]+.70,b-.5,.35);X.slowo('la estaca','słupek, palik',a,y[3]+.6,b,.25)}
const pkt=(q,a)=>{const p=sw(...bieg(q,a));return{x:p.x,z:p.z}};
/* ---------- przez co się nie przejdzie ---------- */
function scianki(){const s=(q0,a0,q1,a1,gr,y,yr)=>{const a=sw(...bieg(q0,a0)),b=sw(...bieg(q1,a1)),o={x1:a.x,z1:a.z,x2:b.x,z2:b.z,r:gr,y:a.y};if(y!==undefined)Object.assign(o,{yy:MLYN.y+y,yr});W.sciany.push(o);return o},luk=(q,a,b,gr,y,yr)=>{const n=Math.ceil((b-a)*q/.75);for(let i=0;i<n;i++)s(q,a+(b-a)*i/n,q,a+(b-a)*(i+1)/n,gr,y,yr)};
  const c=(Ro(1)+Ri(1))/2;luk(c,DZ_+DS+.06,DZ_-DS-.06+2*PI,.21);CZ.zam=s(c,DZ_-DS-.06,c,DZ_+DS+.06,.10);luk(Ri(3.5)+.21,0,2*PI,.21,H2+.4,1.1);
  luk(RS,SCH0+(SCH1-SCH0)/NS*1.5,OT,.05,.85,1.2);luk(RS,OT,SCH1,.05,1.9,2.4);s(RS,SCH1,3.0,SCH1,.05,.8,1.55);s(RS-.02,OT,2.95,OT,.05,H2+.45,.75)}
const mu=(q,a,rr,gora)=>{const p=sw(...bieg(q,a));X.przeszkody.push({x:p.x,z:p.z,r:rr,y:MLYN.y+(gora?H2+.4:-.4)})};
const slowoM=wn=>(es,pl,x,y,z,q)=>{X.slowo(es,pl,x,y,z,q);cele.at(-1).wn=wn};
const worekM=(x,y,z,s=1,k=0xe4dac0,otw=0)=>w(macierz(x,y,z,r()*3,0,0,s),()=>{daj('kolor',worekG(),0,0,0,0,0,0,k);if(otw)daj('kolor',kul(.17,1.08,.34,.92),0,.445,0,0,0,0,otw);else{daj('kolor',kul(.10,1,.7,1),0,.52,0,0,0,0,k);daj('kolor',obrecz(.080,.012,14).rotateX(PI/2),0,.485,0,0,0,0,0xb08a50)}});
/* ---------- dół: worki, waga, sita; góra: podłoga z desek i poręcz ---------- */
function wnetrze(M){CZ.gr=grupa(()=>w(M,()=>{
  const S=slowoM('molino'),na=(q,a,y,f,o=PI)=>{const [x,,z]=bieg(q,a);w(macierz(x,y,z,-a+o),f)};
  {const g=new THREE.CircleGeometry(3.05,48).rotateX(-PI/2),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)*.5,p.getZ(i)*.5);daj('mur',g,0,H1,0,0,0,0,0xcdbfa6)}
  for(let i=0;i<150;i++){const u=r(),v=r()*6.28,x=.90+sin(v)*u*(.75+.25*sin(v*3)),z=.90+cos(v)*u*.9;if(hypot(x,z)<2.75)daj('kolor',kul(.018+r()*.05*(1.2-u),1.5,.07,.9,9),x,H1+.002+r()*.002,z,r()*6,0,0,odc(0xf2ecdc,.05))}daj('kolor',kul(.40,1.15,.035,.9,22),.92,H1,.95,.4,0,0,0xf4eee0);
  // schody z cegły, starte pośrodku
  for(let i=0;i<NS;i++){const da=(SCH1-SCH0)/NS,a=SCH0+i*da,h=H1+(i+1)*(H2-H1)/NS,b=Ri(h)+.05;daj('tynk',siatkaQ(klin(RS+.03,b,a,a+da,H1,h)),0,0,0,0,0,0,0xf0e6d2);const pw=[bieg0(RS,a-.015,h),bieg0(b,a-.012,h),bieg0(b,a+da,h),bieg0(RS,a+da,h)];daj('mur',siatkaQ([[pw[0],pw[1],pw[2],pw[3],[0,1,0],pw.map(p=>[p[0]*.8,p[2]*.8])]]),0,.003,0,0,0,0,odc(0xe0a078,.07));na((RS+b)/2,a-.01,h-.03,()=>daj('drewno',klocek(.07,.06,b-RS),0,0,0,0,0,0,odc(0x8a6844)),0)}
  S('la escalera de caracol','kręte schody',...bieg(2.4,2.3,.9),.4);S('el escalón','stopień',...bieg(2.35,SCH0+.18,.42),.18);
  // worki: zboże przy drzwiach, mąka pod ścianą
  for(const [q,a,y,s,k,o] of [[2.55,.72,0,1.10,0xc8b084,0xd8b050],[2.50,.36,0,1.15,0xd0b88c],[2.42,-1.62,0,1.12,0xe8dfc8],[2.44,-1.96,0,1.10,0xe8dfc8],[1.95,-1.80,0,1.08,0xe8dfc8],[2.40,-1.79,.56,1.05,0xe8dfc8],[2.42,-1.30,0,1.06,0xe8dfc8,0xfbf8ee]]){const [x,,z]=bieg(q,a);worekM(x,H1+y,z,s,k,o);if(!y)mu(q,a,.27)}
  S('el saco','worek',...bieg(2.40,-1.80,.95),.3);S('la harina','mąka',...bieg(2.42,-1.30,.62),.17);S('el trigo','pszenica',...bieg(2.55,.72,.64),.17);
  // waga szalkowa na skrzyni, miarka i łopatka
  na(2.42,-.42,H1,()=>{for(let i=0;i<4;i++)daj('drewno',decha(1.10,.035,.135),0,.70,-.21+i*.138,0,0,0,odc(JA));for(const e of [-1,1]){for(let i=0;i<3;i++)daj('drewno',klocek(1.06,.20,.03),0,.12+i*.215,e*.25,0,0,0,odc(JA));for(let i=0;i<3;i++)daj('drewno',klocek(.03,.20,.50),e*.52,.12+i*.215,0,0,0,0,odc(JA))}daj('zelazo',klocek(.10,.12,.02),0,.60,.27);
    w(macierz(-.26,.72,.02,.15),()=>{for(let i=0;i<4;i++){const a=i*PI/2+PI/4;daj('drewno',klocek(.24,.17,.016),sin(a)*.12,.085,cos(a)*.12,a,0,0,odc(SO))}daj('drewno',klocek(.23,.014,.23),0,.01,0,PI/4,0,0,SO);daj('kolor',kul(.11,1,.42,1),0,.13,0,0,0,0,0xd8b050);for(const h of [.03,.15])daj('zelazo',klocek(.25,.012,.018),sin(PI/4)*.128,h,cos(PI/4)*.128,PI/4)});
    w(macierz(.22,.72,.06,-.5),()=>{daj('metal',walec(.07,.07,.20,16,1,true).rotateX(PI/2).scale(1,.55,1),0,.035,0,0,0,0,0xa8aeb4);daj('drewno',walec(.014,.014,.14,8).rotateX(PI/2),0,.05,.17,0,0,0,CI);daj('kolor',kul(.06,1,.45,1.3),0,.03,-.02,0,0,0,0xfbf8ee)})});mu(2.42,-.42,.42);
  S('el arcón','skrzynia na mąkę',...bieg(2.20,-.42,.45),.36);S('la medida','miarka na ziarno',...bieg(2.42,-.53,.92),.13);S('el cazo','czerpak',...bieg(2.36,-.33,.86),.11);
  // sita, miotła i łopata na ścianie; stary kamień oparty o mur
  na(Ri(1.7)-.03,-.42,1.72,()=>{for(const [x,y,q] of [[-.24,0,.20],[.22,.05,.16]]){daj('drewno',obrecz(q,.022,30).scale(1,1,2.6),x,y,.05,0,0,0,odc(SO));daj('siatka',new THREE.CircleGeometry(q,28),x,y,.03,0,0,0,0xe0d8c0)}});S('el cedazo','sito do mąki',...bieg(Ri(1.7)-.07,-.51,1.72),.2);
  na(Ri(1)-.10,.02,H1,()=>{kij(.02,.10,.16,-.02,1.62,.02,.015,SO);daj('drewno',decha(.30,.022,.36),.03,.18,.17,0,1.42,0,JA);kij(-.34,.30,.12,-.30,1.55,.02,.013,SO);for(let i=0;i<22;i++)kij(-.34+(i%6-2.5)*.012,.32,.12,-.35+(i%6-2.5)*.045,.0,.13+(i%4)*.02,.005,odc(0xd0b060),'kolor')});S('la pala','łopata',...bieg(Ri(1)-.24,.01,.42),.2);S('la escoba','miotła',...bieg(Ri(1)-.24,-.11,.35),.2);
  na(2.45,-2.18,H1,()=>{daj('skala',toczony([[.09,-.09],[.52,-.09],[.54,-.06],[.54,.06],[.52,.09],[.09,.09]],40),0,.53,.02,0,PI/2-.16,0,0xb8b0a0);for(let i=0;i<10;i++){const a=i*PI/5;daj('skala',klocek(.02,.40,.01),sin(a)*.31,.53+cos(a)*.31,.125-cos(a)*.05,0,-.16,-a+.35,0x8a8476)}});mu(2.45,-2.18,.40);S('la muela vieja','stary kamień młyński',...bieg(2.34,-2.18,.65),.4);
  // belki stropu od spodu
  for(const z of [1.15,.05,-1.0]){const l=2*Math.sqrt(Ri(3)**2-z*z)+.2;daj('drewno',klocek(l,.20,.20),0,H2-.15,z,0,0,0,CI)}S('el techo','sufit',.9,H2-.05,.6,.4);
  // lampa naftowa na dole
  w(macierz(...bieg(1.1,.55,H2-.25)),()=>{daj('zelazo',walec(.006,.006,.34,6),0,-.17,0);daj('metal',walec(.06,.075,.06,14),0,-.50,0,0,0,0,0xb5813c);daj('lampa_molino',walec(.045,.05,.13,14),0,-.405,0);daj('zelazo',new THREE.ConeGeometry(.12,.06,16),0,-.32,0)});{const p=V(...bieg(1.1,.55,H2-.85)).applyMatrix4(tu());X.lampy.push(Object.assign(p,{dom:'molino',wsr:1,pali:()=>CZ.pali,moc0:2.6}));S('el quinqué','lampa naftowa',...bieg(1.1,.55,H2-.68),.16)}
  /* ---- piętro ---- */
  const G=slowoM('molino2');
  {const R=Ri(H2)+.10,s=.205;for(let z=-R+s/2;z<R;z+=s){const L=Math.sqrt(max(0,R*R-z*z));let p=null;for(let x=-L;x<=L+.05;x+=.04){const q=hypot(x,z),bez=x>L||q>RS+.02&&wOtw(atan2(-x,z))||hypot(x-.62,z-.62)<.13;if(!bez){if(p===null)p=x}else if(p!==null){if(x-p>.06)daj('drewno',decha(x-p,.05,s-.007),(x+p)/2,H2-.026,z,0,0,0,odc(0xb0895a,.09));p=null}}if(p!==null)daj('drewno',decha(max(.06,L-p),.05,s-.007),(L+p)/2,H2-.026,z,0,0,0,odc(0xb0895a,.09))}}
  // obrzeże otworu i poręcz
  {const n=12;for(let i=0;i<n;i++){const a=OT+(SCH1-OT)*(i+.5)/n;na(RS,a,H2-.04,()=>daj('drewno',klocek(RS*(SCH1-OT)/n+.05,.13,.07),0,0,0,0,0,0,CI))}na((RS+Ri(H2))/2,OT,H2-.04,()=>daj('drewno',klocek(.07,.13,Ri(H2)-RS+.1),0,0,0,0,0,0,CI));
   let b=null;for(let i=0;i<=7;i++){const p=bieg(RS-.02,OT+(SCH1-OT)*i/7);kij(p[0],H2,p[2],p[0],H2+.90,p[2],.020,0x8a6844);if(b){kij(b[0],H2+.90,b[2],p[0],H2+.90,p[2],.028,JA);kij(b[0],H2+.45,b[2],p[0],H2+.45,p[2],.016,0x8a6844)}b=p}const p=bieg(RS-.02,OT),q=bieg(Ri(H2+.9)-.02,OT);for(const h of [.45,.90])kij(p[0],H2+h,p[2],q[0],H2+h,q[2],h>.6?.028:.016,JA);G('la barandilla','poręcz',...bieg(RS,3.2,H2+.9),.3)}
  // worki ze zbożem na górze, młotek do ostrzenia kamieni, wiklinowy kosz, świecznik na belce
  for(const [q,a,s,k,o] of [[2.28,-.62,1.1,0xc8b084,0xd8b050],[2.30,-.95,1.12,0xd0b88c],[2.26,-1.78,1.05,0xc8b084]]){const [x,,z]=bieg(q,a);worekM(x,H2,z,s,k,o);mu(q,a,.26,1)}G('el grano','ziarno',...bieg(2.28,-.62,H2+.54),.17);
  na(2.32,2.05,H2,()=>{daj('drewno',klocek(.62,.05,.34),0,.52,0,0,0,0,JA);for(const e of [-1,1])for(const f of [-1,1])kij(e*.26,.50,f*.12,e*.29,0,f*.15,.018,JA);w(macierz(-.10,.56,.02,.5),()=>{daj('drewno',walec(.014,.016,.34,8).rotateZ(PI/2),0,.02,0,0,0,0,SO);daj('zelazo',klocek(.03,.03,.10),-.15,.02,0);daj('zelazo',klocek(.028,.012,.06),-.15,.02,.07);daj('zelazo',klocek(.028,.012,.06),-.15,.02,-.07)});daj('metal',walec(.05,.045,.10,14),.18,.595,.02,0,0,0,0xe8e4d8)});mu(2.32,2.05,.30,1);G('la piqueta','młotek do ostrzenia kamieni',...bieg(2.32,1.99,H2+.58),.16);G('la taza','kubek',...bieg(2.30,2.13,H2+.60),.07);
  na(2.34,1.55,H2,()=>{for(let j=0;j<7;j++)daj('drewno',obrecz(.17+j*.010,.017,22).rotateX(PI/2),0,.02+j*.040,0,0,0,0,odc(0xc09a5c));for(let i=0;i<14;i++){const a=i*PI/7;kij(sin(a)*.165,0,cos(a)*.165,sin(a)*.235,.27,cos(a)*.235,.009,0xa8824a)}for(const e of [-1,1])daj('drewno',obrecz(.05,.012,10,PI),e*.24,.27,0,PI/2,0,0,0xa8824a);daj('kolor',kul(.19,1,.35,1),0,.20,0,0,0,0,0xd8b050)});mu(2.34,1.55,.24,1);G('la cesta','kosz',...bieg(2.34,1.55,H2+.2),.22);
  G('el suelo','podłoga',...bieg(1.8,1.2,H2),.35);G('la ventana','okno',...bieg(Ri(4.6)-.02,1.75,4.6),.3);S('la ventana','okno',...bieg(Ri(1.3)-.02,-1.0,1.34),.28);
  // pajęczyny i okruchy
  /* przez otwór przy wale wpada tu trochę dnia, inaczej kół nie byłoby widać */X.lampy.push(Object.assign(V(-.9,HUB-.9,1.5).applyMatrix4(tu()),{dom:'molino2',wsr:1,mala:1,pali:()=>true,moc:5.5,kolor:0xffe2b8,zas:7}));
  for(let i=0;i<40;i++){const [x,,z]=bieg(.95+r()*.9,-1.8+r()*3.6);daj('kolor',kul(.008,1,.6,1.8,5),x,H2+.004,z,r()*6,0,0,odc(0xd8b050,.1))}
  X.lampy.push(Object.assign(V(1.3,H2+2.2,.9).applyMatrix4(tu()),{dom:'molino2',wsr:1,pali:()=>CZ.pali,moc0:2.8}));w(macierz(1.3,H2+2.35,.9),()=>{daj('zelazo',walec(.006,.006,1.6,6),0,.95,0);daj('metal',walec(.06,.075,.06,14),0,-.05,0,0,0,0,0xb5813c);daj('lampa_molino',walec(.045,.05,.13,14),0,.045,0);daj('zelazo',new THREE.ConeGeometry(.12,.06,16),0,.14,0)})}));
  CZ.gr.visible=false;scena.add(CZ.gr);
  const wn=(id,y0,y1,ry,ok)=>W.wnetrza.push({id,x:MLYN.x,z:MLYN.z,m:mI,a:Ri(ry)+.05,b:Ri(ry)+.05,kolo:Ri(ry)+.12,y0:MLYN.y+y0,y1:MLYN.y+y1,dach:true,okna:ok.map(a=>[-sin(a)*Ri(ry),cos(a)*Ri(ry),sin(a),-cos(a)]),yo:y0-.1,sila:.8,lampa:18});
  wn('molino',H1,2.55,1.3,[-1.0,.22]);wn('molino2',2.55,9,4.6,[.42,1.75,-1.35,3.1])}
/* ---------- to, co się kręci ---------- */
const ZG=.4;
function mechanizm(M){const A=ruch={},A0=2.55,JK=0xffe6bc,SK=0xfff4dc;
  CZ.mech=grupa(()=>w(M,()=>{const G=slowoM('molino2'),S=slowoM('molino');
    // drewniana rama pod kamieniami, dolny kamień i obudowa z przodu odkryta
    for(const e of [-1,1])for(const f of [-1,1])daj('drewno',klocek(.16,.42,.16),e*.52,H2+.21,f*.52,0,0,0,CI);for(const e of [-1,1]){daj('drewno',klocek(1.5,.15,.16),0,H2+.38,e*.52,0,0,0,JA);daj('drewno',klocek(.16,.15,1.2),e*.52,H2+.38,0,0,0,0,JA)}
    daj('skala',toczony([[0,0],[.80,0],[.80,.22],[.10,.22]],48),0,H2+.46,0,0,0,0,0xa8a090);for(let i=0;i<30;i++){const a=A0+i/29*PI*1.52;daj('drewno',klocek(.185,.62,.024),sin(a)*.90,H2+.74,cos(a)*.90,a,0,0,odc(SO,.08))}for(const h of [.50,.98]){daj('zelazo',obrecz(.915,.012,40,PI*1.55).rotateX(PI/2),0,H2+h,0,A0+PI*1.05,0,0)}
    rowek(H2,odc,SO,JA);G('la solera','dolny, nieruchomy kamień młyński',...bieg(.82,.2,H2+.55),.16);
    // kosz zasypowy na czterech nogach i rynienka do oka kamienia
    for(const [x,z] of [[-.98,-.62],[-.98,.10],[.10,-.98]])kij(x,H2,z,x*.62-.10,H2+2.02,z*.62-.10,.040,JA);kij(.62,H2,-.80,.28,H2+2.02,-.60,.040,JA);
    w(macierz(-.30,H2+1.52,-.30,PI/4),()=>{for(let i=0;i<4;i++){const g=new THREE.BufferGeometry(),a=.44,b=.085,h=.62;const q=[[-b,0,b],[b,0,b],[a,h,a],[-a,h,a]];g.setAttribute('position',new THREE.Float32BufferAttribute([...q[0],...q[1],...q[2],...q[0],...q[2],...q[3],...q[2],...q[1],...q[0],...q[3],...q[2],...q[0]],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,.1,0,.4,.5,0,0,.4,.5,0,.5,.4,.5,.1,0,0,0,0,.5,.4,.5,0,0],2));g.computeVertexNormals();w(macierz(0,0,0,i*PI/2),()=>{daj('drewno',g,0,0,0,0,0,0,odc(SO,.07));daj('drewno',klocek(.92,.06,.035),0,h-.02,a,0,0,0,JA)})}});
    G('la tolva','kosz, do którego wsypuje się ziarno',-.30,H2+1.85,-.30,.42);
    // wrzeciono i jego koło palcowe, wał, wielkie koło z zębami, hamulec
    daj('drewno',klocek(5.0,.14,.17),0,HUB-1.62,0,0,0,0,0xb08c60);for(const z of [1.95,-1.55]){const l=2*Math.sqrt(max(.1,2.5**2-z*z));daj('drewno',klocek(l,.24,.24),0,HUB-.38,z,0,0,0,0xb08c60);for(const e of [-1,1])daj('drewno',klocek(.14,.34,.20),e*.27,HUB-.10,z,0,0,0,0xb08c60)}
    // rynna z mąką przechodzi przez podłogę
    rynna(odc,SO);
    w(macierz(.62,H2+.42,.62,PI/4),()=>{daj('drewno',klocek(.22,.24,.22),0,.02,.02,0,0,0,JA)});S('el canal','rynna, którą zsypuje się mąka',.76,1.95,.76,.26);
    // trójnóg, na którym wisi worek
    for(const e of [-1,1]){kij(.90+e*.30,H1,.90+e*.30,.90+e*.196,1.165,.90+e*.196,.022,JA);kij(.90+e*.30,H1,.90-e*.30,.90+e*.196,1.165,.90-e*.196,.022,JA)}daj('drewno',obrecz(.27,.020,26).rotateX(PI/2),.90,1.16,.90,0,0,0,JA)}));CZ.mech.visible=false;scena.add(CZ.mech);
  const os=(f,x,y,z)=>{const g=grupa(f),o=new THREE.Group();o.matrixAutoUpdate=true;o.add(g);const h=new THREE.Group();h.applyMatrix4(M.clone().multiply(macierz(x,y,z)));h.add(o);CZ.mech.attach?CZ.mech.add(h):0;return o};
  // korytko, które potrząsa ziarnem: wrzeciono trąca je przy każdym obrocie
  A.ryn=os(()=>w(macierz(0,0,0,PI/4),()=>{daj('drewno',klocek(.17,.018,.44),0,0,.04,0,.24,0,JA);for(const e of [-1,1])daj('drewno',klocek(.016,.08,.44),e*.085,.03,.04,0,.24,0,JA)}),-.235,H2+1.40,-.235);
  // górny kamień z żelaznym uchwytem i zgarniaczem mąki
  A.kam=os(()=>{w(macierz(0,0,0,ZG),()=>{daj('drewno',klocek(.045,.05,.16),0,.11,.80,0,0,0,JA);daj('drewno',klocek(.020,.33,.062),0,-.035,.848,0,0,0,JA)});daj('skala',toczony([[.09,0],[.76,0],[.78,.02],[.78,.17],[.75,.20],[.10,.20],[.09,.19]],48),0,0,0,0,0,0,0xc4bcab);for(let i=0;i<12;i++){const a=i*PI/6;daj('skala',klocek(.018,.008,.44),sin(a+.12)*.48,.200,cos(a+.12)*.48,a+.45,0,0,0x908a7a)}daj('zelazo',obrecz(.782,.012,48).rotateX(PI/2),0,.10,0);daj('zelazo',klocek(.46,.03,.05),0,.215,0)},0,H2+.70,0);
  A.wrz=os(()=>{daj('zelazo',walec(.032,.040,HUB-1.66-(H2+.88),10),0,(HUB-1.66-(H2+.88))/2,0);const y=HUB-1.36-(H2+.88);daj('drewno',walec(.075,.085,.9,10),0,y-.10,0,0,0,0,JK);for(const e of [0,.52])daj('drewno',walec(.36,.36,.07,26),0,y+e,0,0,0,0,JK);for(let i=0;i<9;i++){const a=i/9*2*PI;daj('drewno',walec(.032,.032,.50,8),sin(a)*.29,y+.26,cos(a)*.29,0,0,0,SK)}},0,H2+.88,0);
  A.wal=os(()=>{daj('drewno',walec(.155,.17,5.0,16).rotateX(PI/2),0,0,.75,0,0,0,0xa88258);for(const z of [2.35,-1.45])daj('zelazo',walec(.178,.178,.12,16).rotateX(PI/2),0,0,z);
    w(macierz(0,0,.46),()=>{daj('drewno',obrecz(1.10,.085,56).scale(1,1,.85),0,0,0,0,0,0,0xc89c6c);daj('drewno',obrecz(1.10,.05,56).scale(1,1,2.6),0,0,-.02,0,0,0,JK);for(let i=0;i<4;i++)daj('drewno',klocek(2.10,.15,.09),0,0,(i%2)*.09-.04,0,0,i*PI/4,JK);for(let i=0;i<36;i++){const a=i/36*2*PI;daj('drewno',walec(.026,.034,.18,7).rotateX(-PI/2),sin(a)*1.08,cos(a)*1.08,-.18,0,0,0,SK)}})},0,HUB,0);
  // hamulec: drewniana opaska na wielkim kole i lina przez całe piętro
  A.ham=os(()=>{for(let i=0;i<15;i++){const a=-1.15+i/14*2.3;daj('drewno',klocek(.18,.05,.15),sin(a)*1.235,cos(a)*1.235,0,0,0,-a,0xa07c54)}kij(1.12,.50,0,1.55,-.35,0,.030,0xa07c54)},0,HUB,.46);
  A.lina=os(()=>{daj('lina',walec(.012,.012,HUB-.35-(H2+1.05),7),0,-(HUB-.35-(H2+1.05))/2,0,0,0,0,0xd8c090);daj('lina',kul(.045,1,1.3,1),0,-(HUB-.35-(H2+1.05)),0,0,0,0,0xc8a868)},1.55,HUB-.35,.46);
  // worek pod rynną, strużka mąki i ziarno w koszu
  A.wor=os(()=>{daj('kolor',worekG().scale(1.05,1.9,1.1),0,0,0,0,0,0,0xe8dfc8)},.90,H1,.90);A.maka=os(()=>{daj('kolor',kul(.215,1.05,.22,1),0,-.045,0,0,0,0,0xfbf8ee);daj('kolor',kul(.13,1,.42,1),0,-.036,0,0,0,0,0xfbf8ee)},.90,.5,.90);{const g=new THREE.Group();g.applyMatrix4(M);CZ.mech.add(g);A.har=stworzHarine(g,H1,H2)}
  A.ziarno=os(()=>daj('kolor',new THREE.ConeGeometry(.40,.28,4).rotateX(PI).rotateY(PI/4+PI/4),0,0,0,0,0,0,0xd8b050),-.30,H2+1.98,-.30);
  const c=(es,pl,x,y,z,q,wn='molino2')=>{const p=V(x,y,z).applyMatrix4(M);cele.push({es,pl,p,q:p,r:q,wn});return p};c('la muela','kamień młyński',.45,H2+.80,.62,.26);c('el eje','wał, oś',0,HUB,-.9,.3);c('la rueda dentada','koło zębate',.75,HUB-.75,.40,.4);c('el diente','ząb (koła)',-.32,HUB-1.03,.28,.12);c('el engranaje','przekładnia, tryby',0,HUB-1.08,.30,.22);CZ.lp=c('el freno','hamulec',1.55,H2+1.25,.46,.18);CZ.tol=V(-.30,H2+1.9,-.30).applyMatrix4(M);CZ.sac=V(.90,.75,.90).applyMatrix4(M);
  mu(0,0,.98,1);mu(1.273,-PI/4,.36);c('la harina','mąka',sin(1.8)*.86,H2+.50,cos(1.8)*.86,.13)}
/* ---------- stan i ruch ---------- */
export function stworzMlyn(G){const {ja,DZ,poznaj,zrob,rzuca,doSiebie}=G,S=()=>G.S(),st=()=>S().mol||{};let v=.42,kat=0;const turkot=petla('mlyn'),wiatrak=petla('mlyn',{lp:420});let ladD=0,byl=null,t0=0,hp=0,wys=0,pierw=0;
  const wn=()=>{const p=G.wewn();return p==='molino'||p==='molino2'?p:null},praca=()=>!st().fr;
  /* godzina na jedno ziarno; liczy tylko gospodarz */
  function regula(kto,d){const s=S().mol??={};if('d'in d){s.d=d.d?1:0;return true}if('f'in d){s.fr=d.f?1:0;return true}if(d.g>0){(s.g??={})[kto]=min(40,(s.g?.[kto]||0)+min(20,d.g|0));return true}if(d.h&&(s.m?.[kto]||0)>0){const n=s.m[kto];delete s.m[kto];G.dar(kto,{harina:n});return true}return false}
  function host(dt){const s=S().mol;if(!s?.g||s.fr)return;t0+=dt;if(t0<7)return;t0=0;let z=false;for(const k in s.g)if(s.g[k]>0){s.g[k]--;(s.m??={})[k]=(s.m[k]||0)+1;if(!s.g[k])delete s.g[k];z=true;break}if(z)G.rozglos()}
  const naDrzwi=()=>{const p=CZ.skrz.localToWorld(V(1.0,1.06,wn()?-.07:.07));return p};
  return{regula,host,wn,CZ,MLYN,predkosc:()=>v,
    oferty(daje,patrzy,of,w0){const o=hypot(ja.x-MLYN.x,ja.z-MLYN.z);if(o>7)return;const p=naDrzwi();if(w0!=='molino2')daje(patrzy(p.x,p.y,p.z,2.8,.5,[.35,.6,.35])*1.03,()=>of('la puerta','drzwi',CZ.cel?'Cierra la puerta':'Abre la puerta',()=>{poznaj('la puerta','drzwi',null,true);zrob('molino',{d:CZ.cel?0:1})}));
      if(w0==='molino2'){const a=CZ.lp,b=CZ.tol,g=G.P.plecak.trigo||0;daje(patrzy(a.x,a.y,a.z,2.6,.4,[.15,.4,.15])*1.05,()=>of('el freno','hamulec',praca()?'Tira de la cuerda':'Suelta la cuerda',()=>{poznaj('el freno','hamulec',null,true);DZ.palanca();const szedl=praca();zrob('molino',{f:szedl?1:0});G.hamulec?.(szedl)}));
        daje(patrzy(b.x,b.y,b.z,2.8,.5,[.4,.3,.4]),()=>of('la tolva','kosz na ziarno',g?'Echa el trigo':'Mira dentro',()=>{poznaj('la tolva','kosz, do którego wsypuje się ziarno',null,true);if(!g)return doSiebie(['Sin trigo no hay harina.','Bez pszenicy nie ma mąki.']);const n=min(20,g);G.P.plecak.trigo-=n;G.zapisz();DZ.ziemia();setTimeout(DZ.ziemia,240);zrob('molino',{g:n})}))}
      if(w0==='molino'){const c=CZ.sac,n=st().m?.[G.nr()]||0;daje(patrzy(c.x,c.y,c.z,2.6,.5,[.3,.6,.3])*1.02,()=>of('la harina','mąka',n?'Coge tu harina':'Mira el saco',()=>{poznaj('la harina','mąka',null,true);if(n){DZ.wez();zrob('molino',{h:1})}else doSiebie(st().g?.[G.nr()]?['Todavía está cayendo. Despacio, como la nieve.','Jeszcze się sypie. Powoli, jak śnieg.']:['Está blanda y tibia.','Jest miękka i ciepła.'])}))}},
    tyk(dt,t,ciemno){const s=st(),o=hypot(ja.x-MLYN.x,ja.z-MLYN.z),w0=wn();v=mix(v,s.fr?0:.46+.10*sin(t*.13)+.05*sin(t*.41),1-Math.exp(-dt*(s.fr?.9:.35)));if(v<.004&&s.fr)v=0;kat+=v*dt;W.SMIGLA.rotation.z=kat;
      for(const a of [0,1])if(CZ['asp'+a])CZ['asp'+a].set(.3,3.4+a*.4,0).applyAxisAngle(V(0,0,1),kat+.4+a*PI/2).applyEuler(new THREE.Euler(-.075,MLYN.k,0,'YXZ')).add(W.SMIGLA.position);
      // drzwi: gdy ktoś z mieszkańców wchodzi albo wychodzi, uchylają się same
      const npc=CZ.ktos?.(),cel=s.d||npc?1:0;if(cel!==CZ.cel){if(CZ.cel!==undefined&&o<11)DZ.drzwi(cel,max(.15,1-o/12));CZ.cel=cel}CZ.kat=CZ.kat===undefined?cel:CZ.kat+Math.sign(cel-CZ.kat)*min(abs(cel-CZ.kat),dt*2.1);CZ.skrz.rotation.y=CZ.k0+1.62*(1-(1-CZ.kat)**2);CZ.zam.r=CZ.kat>.55?-9:.10;CZ.zam.poz=CZ.kat>.55?9:0;
      const wid=!!w0||CZ.kat>.01&&o<30;CZ.gr.visible=CZ.mech.visible=wid;CZ.pali=ciemno&&!!CZ.wSrodku?.();CZ.szyby.visible=CZ.pali&&!w0;mat.szyba_molino.emissiveIntensity=CZ.pali?.9:0;mat.lampa_molino.emissiveIntensity=CZ.pali?6:.05;
      /* turkot drewnianych kół i kamienia: w środku pełny, na dworze przytłumiony; im szybciej kręcą się śmigła, tym szybciej stukają zęby */const gl_=v>.03&&!G.cicho()&&!document.hidden&&!ja.jask;turkot.ust(gl_&&w0?(w0==='molino2'?.34:.16)*min(1,.35+v):0,.4,{v:.55+.6*min(1.4,v)});wiatrak.ust(gl_&&!w0&&o<22?.10*(1-o/22)*min(1,.35+v):0,.5,{v:.55+.6*min(1.4,v)});
      if(!wid)return;const A=ruch,L=G.nr(),suma=q=>Object.values(q||{}).reduce((a,b)=>a+b,0),g=suma(s.g),m=suma(s.m);A.wal.rotation.z=kat;A.wrz.rotation.y=A.kam.rotation.y=-kat*4;hp=mix(hp,s.fr?1:0,1-Math.exp(-dt*5));A.ham.position.y=-.075*hp;A.lina.position.y=-.16*hp;
      // Benito miele też swoje ziarno, więc rynna nie jest pusta, dopóki kamień się kręci
      const miele=v>.12&&(CZ.wSrodku?.()||g>0);A.ryn.rotation.y=v>.03?.045*sin(kat*12):0;/* worek Benita rośnie przez cały dzień roboczy; opróżnia go, gdy nikt nie patrzy */const h=S().h,cw=min(1,.10+m*.04+.50*kl((h-7)/12,0,1));if(cw>wys||w0!=='molino')wys=cw>wys?min(cw,wys+dt*.02+(pierw?0:9)):cw;pierw=1;const wm=H1+.14+wys*.80;A.maka.position.y=wm;A.har.tyk(dt,{miele,v,zg:ZG-kat*4,wys:wm,gora:w0==='molino2',dol:w0!=='molino2'});A.ziarno.visible=g>0||miele;A.ziarno.position.y=-.22+min(.20,g*.012+(miele?.05:0));A.ziarno.scale.setScalar(min(1,.55+g*.03+(miele?.12:0)));
      }}}
