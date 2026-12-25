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
/* łan pszenicy na płaskim, między młynem a zboczem: gęste, dojrzałe rzędy, które kołysze wiatr; brzeg od podwórka jest już zżęty,
   stoją na nim snopy. Rysuje się z czterech wzorów kępki, więc cały łan to cztery wywołania. */
export const LAN={x0:147.6,z0:58.7,x1:153.4,z1:65.0};
function kepka(n){const P=[],N=[],C=[],q=rng(810+n),k=new THREE.Color(),tr=(a,b,c,n1,k1)=>{for(const p of[a,b,c]){P.push(...p);N.push(...n1);C.push(k1.r,k1.g,k1.b)}};
  for(let i=0;i<7;i++){const a=i*2.4+q(),d=.045+.10*q(),x=sin(a)*d,z=cos(a)*d,h=.80+.20*q(),dx=.05+.09*q(),dz=(q()-.5)*.06,X=x+dx,Z=z+dz;k.set(0xe6b850).multiplyScalar(.90+.22*q());const kd=k.clone().multiplyScalar(.72),b=i*1.3;
    for(let j=0;j<3;j++){const u=b+j*2.094,v=u+2.094,A=[x+sin(u)*.0065,0,z+cos(u)*.0065],B=[x+sin(v)*.0065,0,z+cos(v)*.0065],D=[X,h,Z],m=[sin(u+1.05),.25,cos(u+1.05)];P.push(...A,...B,...D);N.push(...m,...m,...m);C.push(kd.r,kd.g,kd.b,kd.r,kd.g,kd.b,k.r,k.g,k.b)}
    /* liść w połowie łodygi */if(i%2){const y=h*(.35+.2*q()),u=b*2,l=.16+.08*q(),mx=mix_(x,X,y/h),mz=mix_(z,Z,y/h);const L=e=>[mx+sin(u)*l*.5+cos(u)*.007*e,y+.045,mz+cos(u)*l*.5-sin(u)*.007*e],kl=kd.clone().lerp(k,.6);tr([mx,y,mz],L(1),L(-1),[0,1,0],kl);tr(L(1),[mx+sin(u)*l,y-.035,mz+cos(u)*l],L(-1),[0,1,0],kl)}
    /* kłos: cztery boki, pochylony, z wąsami */k.set(0xf4ca62).multiplyScalar(.92+.20*q());const ln=hypot(dx,dz)||1,ux=dx/ln,uz=dz/ln,p=(t,s,e)=>[X+ux*(t*.075)-uz*s,h+t*.085,Z+uz*(t*.075)+ux*s+e];for(const [s,e] of[[1,0],[-1,0],[0,1],[0,-1]]){const g=.0135,A=p(-.05,0,0),B=p(.45,s*g,e*g),D=p(1,0,0),s2=e?1:0,e2=s?1:0,E=p(.45,s2*g,e2*g),F=p(.45,-s2*g,-e2*g),m=[-uz*s,.3,ux*s+e];tr(A,B,E,m,k);tr(B,D,E,m,k);tr(A,F,B,m,k);tr(B,F,D,m,k)}
    for(let j=0;j<4;j++){const u=j*1.57+b,A=p(.55+.1*j,0,0),B=[A[0]+ux*.05+sin(u)*.030,A[1]+.105,A[2]+uz*.05+cos(u)*.030];tr(A,[A[0]+.0022,A[1],A[2]+.0022],B,[0,1,0],k)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g}
const mix_=(a,b,t)=>a+(b-a)*t,matLan=()=>X.wstrzyk(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75,side:THREE.DoubleSide}),s=>{s.uniforms.uC=X.czas;s.uniforms.uWi=X.wiatrU;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uC,uWi;')
  .replace('#include <project_vertex>','vec4 mvPosition=instanceMatrix*vec4(transformed,1.);{float f=mvPosition.x*.55+mvPosition.z*.30,a=sin(uC*1.15+f)*.55+sin(uC*2.3+f*2.1+mvPosition.z*.6)*.28+sin(uC*5.3+mvPosition.x*4.+mvPosition.z*3.)*.07,h=max(transformed.y,0.);mvPosition.x+=a*h*h*.16*uWi;mvPosition.z+=a*h*h*.07*uWi;mvPosition.y-=abs(a)*h*h*.02*uWi;}mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;')});
/* sucha ziemia pod łanem: bruzdy wzdłuż rzędów, nierówny brzeg schodzi pod trawę */
function rola(){const {x0,z0,x1,z1}=LAN,O=.45,A=52,B=100,P=[],C=[],I=[],k=new THREE.Color(),K1=new THREE.Color(0x9a7444),K2=new THREE.Color(0xc09a5e),K3=new THREE.Color(0xd8b468),RZ=20;
  for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const x=x0-O+i/A*(x1-x0+2*O),z=z0-O+j/B*(z1-z0+2*O),n=X.fbm((x*.31+40)%1,(z*.31+40)%1,7,4,57),n2=X.fbm((x*.83+40)%1,(z*.83+40)%1,9,3,23),e=min(x-x0+O,x1+O-x,z-z0+O,z1+O-z)-n2*.42,u=X.gl(0,.30,e),b=cos((z-z0)/(z1-z0)*RZ*6.283);
    P.push(x,W.ziemia(x,z)-.045+u*(.062-b*.014+(n-.5)*.035),z);k.copy(K1).lerp(K2,min(1,max(0,.45-b*.28+(n-.5)*1.5))).lerp(K3,max(0,n2-.55)*1.1);C.push(k.r,k.g,k.b)}
  for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,b=a+A+1;I.push(a,b,a+1,a+1,b,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));m.receiveShadow=true;scena.add(m)}
function lan(){rola();const {x0,z0,x1,z1}=LAN,l=[[],[],[],[]],o=new THREE.Object3D(),k=new THREE.Color(),q=rng(4242),RZ=20,KO=24;let n=0;
  for(let j=0;j<RZ;j++)for(let i=0;i<KO;i++){const x=x0+(i+.5)/KO*(x1-x0)+(q()-.5)*.10,z=z0+(j+.5)/RZ*(z1-z0)+(q()-.5)*.08,a=q()*6.283,s=.90+q()*.20,c=q(),zz=i<5&&j>12;/* ten róg jest zżęty */if(zz)continue;l[n++%4].push([x,W.ziemia(x,z)-.02,z,a,s,c])}
  const M=matLan();l.forEach((p,i)=>{const m=new THREE.InstancedMesh(kepka(i),M,p.length);p.forEach(([x,y,z,a,s,c],j)=>{o.position.set(x,y,z);o.rotation.set(0,a*.18-.3,0);o.scale.set(s,s,s);o.updateMatrix();m.setMatrixAt(j,o.matrix);m.setColorAt(j,k.setRGB(.90+c*.14,.88+c*.14,.84+c*.12))});m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();scena.add(m)});
  /* ścierń i dwa snopy na zżętym rogu */for(let j=13;j<RZ;j++)for(let i=0;i<9;i++){const x=x0+.05+i*.13,z=z0+(j+.5)/RZ*(z1-z0)+(r()-.5)*.06;for(let e=0;e<3;e++)kij(x+(r()-.5)*.07,W.ziemia(x,z)-.03,z+(r()-.5)*.07,x+(r()-.5)*.09,W.ziemia(x,z)+.09+r()*.05,z+(r()-.5)*.09,.0055,odc(0xcfa652,.14),'kolor',.0045)}
  snop(x0+.45,z1-.55,.4,1,.05);snop(x0+.15,z1-1.55,1.7,.94,-.05);
  for(let x=x0;x<=x1+.1;x+=1.1)for(let z=z0;z<=z1+.1;z+=1.1)X.WYDEPTANE.push([x,z,1.0]);
  const p=V((x0+x1)/2,8.75,(z0+z1)/2),e=V(x0+1.35,8.95,z1-1.2),g=V(x0+.45,8.6,z1-.55);cele.push({es:'el trigo',pl:'pszenica',p,q:p,r:1.8},{es:'la espiga',pl:'kłos',p:e,q:e,r:.16,drobne:1},{es:'la gavilla',pl:'snop zboża',p:g,q:g,r:.4});
  for(let x=x0+1.9;x<x1;x+=1.5)for(let z=z0+.8;z<z1;z+=1.5)przeszkody.push({x,z,r:.92});przeszkody.push({x:x0+.75,z:z0+.8,r:.85},{x:x0+.75,z:z0+2.4,r:.85},{x:x0+.45,z:z1-.55,r:.32},{x:x0+.15,z:z1-1.55,r:.32})}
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
