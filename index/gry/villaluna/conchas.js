/* Muszle: co noc morze zostawia na plaży nowe (przy wodorostach, wzdłuż linii, do której dochodzi fala), w mokrym piasku siedzą
   małże i strzykają wodą, a na skałach pod klifem rosną ostrygi i omułki. Ostrygę trzeba otworzyć; w niektórych jest perła.
   Kraby chodzą w robaczki.js, tu się je tylko łapie: od tyłu, bo od przodu szczypią. Co zabrano, pamięta gospodarz (S.conch). */
import * as X from './silnik.js';
import {ziemia} from './swiat.js';
import {zawczasu} from './zawczasu.js';
import {lzej} from './prosciej.js';
const {THREE,V,rng,scena,MORZE,mix,kl,gl,dotyk}=X,{sin,cos,PI,abs,hypot,min,max,floor,exp,log,atan2,pow}=Math;
const h3=(a,b,c)=>{const s=sin(a*127.1+b*311.7+c*74.7)*43758.5453;return s-floor(s)};
/* ---------- kształty: powierzchnia z dwóch parametrów, z kolorem w każdym punkcie ---------- */
const K=c=>new THREE.Color(c),mie=(a,b,t)=>a.clone().lerp(b,kl(t,0,1));
function plat(nu,nv,f,kol){const p=[],c=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv;p.push(...f(u,v));const k=kol(u,v);c.push(k.r,k.g,k.b)}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;ix.push(a,b,a+1,b,b+1,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g}
/* kilka powierzchni w jednej siatce */
function razem(l){let N=0,I=0;for(const [q] of l){N+=q.attributes.position.count;I+=q.index.count}const p=new Float32Array(N*3),n=new Float32Array(N*3),c=new Float32Array(N*3),ix=new(N>65535?Uint32Array:Uint16Array)(I);let o=0,j=0;
  for(const [q] of l){const A=q.attributes;p.set(A.position.array,o*3);n.set(A.normal.array,o*3);c.set(A.color.array,o*3);for(const i of q.index.array)ix[j++]=i+o;o+=A.position.count;q.dispose()}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setIndex(new THREE.BufferAttribute(ix,1));return g}
const M4=(x,y,z,ry=0,rx=0,rz=0,s=1)=>X.macierz(x,y,z,ry,rx,rz,s);
/* muszla z żeberkami: zawias w środku układu, brzeg w stronę +z, wypukła do góry */
const FARBY=[[0xd8745a,0xf6d9c4,0xb8503e],[0xe8a45c,0xfbe9cf,0xc07434],[0xf0e6d6,0xfffaf0,0xc9b49a],[0xb87a94,0xf3dde2,0x8e4f6e],[0xe08c7c,0xfff0e6,0xf4c4a8]];
export function wachlarz(r,o,farba,zeber=17,wyp=.30){const [a,b,d]=FARBY[farba].map(K),f0=r()*6,skos=(r()-.5)*.10;
  const wierzch=plat(26,zeber*6,(u,v)=>{const q=v*2-1,k=q*1.28+skos*u,z=cos(q*zeber*PI),R=o*pow(cos(q*1.12),.46)*(1+.022*u*z),t=u*R;return[sin(k)*t,o*wyp*sin(PI*pow(u,.62)*.94)*(1-.42*q*q)+o*.020*z*gl(.05,.6,u)*(1-gl(.96,1,u)*.4),cos(k)*t]},
    (u,v)=>{const q=v*2-1,z=cos(q*zeber*PI)*.5+.5,pas=.5+.5*sin(u*15+f0+sin(u*31)*.7);return mie(mie(a,b,z*.55+.25*(1-u)),d,pas*.55*gl(.12,.5,u)*(1-z*.35))});
  const ucho=e=>plat(3,5,(u,v)=>[e*(o*.03+u*o*.30),o*.035+o*.02*sin(v*PI),o*(.02+v*(.20-.10*u))],(u,v)=>mie(a,b,.35+.4*v));
  return razem([[wierzch],[ucho(1)],[ucho(-1)]])}
/* spirala: rurka zwija się wokół osi i rośnie; wysoka i wąska albo krótka i pękata */
export function spirala(r,o,{zw=5.2,wzr=1.85,A=.46,B=1.35,c=.60,kol=[0xe9cfa8,0xb0683a,0xf6e6d0]}){const T=zw*2*PI,k=log(wzr)/(2*PI),[a,b,d]=kol.map(K),f=r()*6,H=(B+c)*o;
  const srod=t=>{const e=exp(k*(t-T));return[e,e*A*cos(t),-e*B,e*A*sin(t)]};
  const rura=plat(floor(zw*26),22,(u,v)=>{const t=u*T,[e,x,y,z]=srod(t),q=v*2*PI,R=e*c*(1+.035*sin(t*9)*gl(.35,.9,u)),w=cos(q)*R;return[(x+w*cos(t))*o,(y+sin(q)*R*1.10)*o+H*.62,(z+w*sin(t))*o]},
    (u,v)=>{const q=v*2*PI,pas=gl(.25,.7,sin(q*3+f)*.5+.5)*.55+gl(.6,.95,sin(u*T*2.6+sin(q)*1.4)*.5+.5)*.45;return mie(mie(a,b,pas),d,.35*gl(.2,.0,u))});
  /* wlot: gładka, różowa warga i ciemne wnętrze */
  const [e,x,y,z]=srod(T),R=e*c,wlot=plat(5,22,(u,v)=>{const q=v*2*PI,t=T-.42*(1-u)*(1-u),[,x2,y2,z2]=srod(t),w=cos(q)*R*(.10+.92*u);return[(x2+w*cos(t))*o,(y2+sin(q)*R*1.10*(.10+.92*u))*o+H*.62,(z2+w*sin(t))*o]},u=>mie(K(0x7a3a34),K(0xf6c9b4),gl(.1,.9,u)));
  return razem([[rura],[wlot]])}
/* małż: gładka, z pierścieniami; obie połówki zamknięte */
export function malz(r,o,kol=[0xd9c7a4,0x9a7f5c,0xf0e4cc]){const [a,b,d]=kol.map(K),f=r()*6,pol=e=>plat(16,40,(u,v)=>{const q=(v*2-1)*PI,R=o*(.62+.10*cos(q)-.06*sin(q)*cos(q))*u;return[sin(q)*R*1.22+o*.08*(1-u),e*(o*.30*pow(max(0,1-pow(u,2.3)),.62)+o*.006*sin(u*44)*u),cos(q)*R+o*.16*(1-u)]},(u,v)=>mie(mie(a,b,pow(.5+.5*sin(u*30+f+sin(v*12)*.4),3)*.75),d,.5*(1-u)));return razem([[pol(1)],[pol(-1)]])}
/* połówka ostrygi: krzywa, warstwowa, w środku perłowa */
export function ostryga(f,o,gora){const brz=q=>1+.10*sin(q*2+f)+.07*sin(q*5+f*2)+.035*sin(q*11+f*3),a=K(0x8d8474),b=K(0x5d574c),c=K(0xcfc6b2),N=K(0xeef0ea),F=K(0xb9a9cf),Z=K(0xbfd8cf);
  const zew=plat(12,46,(u,v)=>{const q=v*2*PI,R=o*brz(q)*u;return[sin(q)*R*.80,(gora?1:-1)*(o*.15*(1-u*u)+o*.045*abs(sin(u*13+sin(q*3+f)*.8))*gl(0,.4,u))+(gora?.004:0),cos(q)*R+o*.88]},(u,v)=>mie(mie(a,b,.5+.5*sin(u*26+sin(v*19+f)*1.3)),c,.5*gl(.86,1,u)));
  const wew=plat(9,46,(u,v)=>{const q=v*2*PI,R=o*brz(q)*u*.96;return[sin(q)*R*.80,(gora?1:-1)*o*.085*(1-u*u),cos(q)*R+o*.88]},(u,v)=>mie(mie(N,mie(F,Z,.5+.5*sin(v*9+u*7+f)),.30+.3*sin(u*9+f)),K(0x6d5a86),.75*gl(.90,1,u)));return[razem([[zew]]),razem([[wew]])]}
/* połówki małża i omułka: zawias w środku układu, brzeg w stronę +z; [z wierzchu, od środka] */
export function polowka(co,f,o,gora){if(co==='ostra')return ostryga(f,o,gora);const e=gora?1:-1,[a,b,d]=(co==='almeja'?[0xd9c7a4,0x9a7f5c,0xf0e4cc]:[0x232a3e,0x0e1220,0x5a5f86]).map(K),N=K(co==='almeja'?0xf3eee6:0xc9d2e2),F=K(co==='almeja'?0xc9a6cc:0x5a6696);
  const ks=co==='almeja'?(u,v,h)=>{const q=(v*2-1)*PI,R=o*(.62+.10*cos(q)-.06*sin(q)*cos(q))*u;return[sin(q)*R*1.22+o*.08*(1-u),e*o*.30*pow(max(0,1-pow(u,2.3)),.62)*h,o*.70-(cos(q)*R+o*.16*(1-u))]}:(u,v,h)=>{const s=pow(sin(PI*pow(u,.72)),.72),q=v*PI;return[cos(q)*.27*o*s,e*sin(q)*.21*o*s*h,u*1.24*o]};
  const z=plat(16,40,(u,v)=>ks(u,v,1),(u,v)=>co==='almeja'?mie(mie(a,b,pow(.5+.5*sin(u*30+f+sin(v*12)*.4),3)*.75),d,.5*(1-u)):mie(mie(a,b,.5+.5*sin(u*24)),d,.45*gl(.25,0,u))),w_=plat(16,40,(u,v)=>ks(u,v,.80),(u,v)=>mie(N,F,co==='almeja'?gl(.6,1,u)*.8:gl(.25,0,sin(v*PI))*.8+.2*sin(u*9)));return[z,w_]}
/* rozkopany piasek: ten sam materiał co plaża, nierówny brzeg i grudki */
function zPiasku(R,h,szum,mokry){const k=new THREE.Color(1.55*mokry,1.36*mokry,1.02*mokry),g=plat(14,36,(u,v)=>{const a=v*2*PI,q=R*u*(1+szum*(.12*sin(a*2+.7)+.08*sin(a*5+2)));return[sin(a)*q,h(u)*(1+szum*(.45*sin(a*3+1)+.30*sin(a*7+u*9)))+szum*.0022*sin(a*13+u*31)*gl(1,.8,u),cos(a)*q]},()=>k),p=g.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++)uv.set([p.getX(i)*.6,p.getZ(i)*.6],i*2);g.setAttribute('uv',new THREE.BufferAttribute(uv,2));/* łagodniejsze światło; na stromym teren maluje się jak skarpa */const n=g.attributes.normal,v=V();for(let i=0;i<n.count;i++){v.fromBufferAttribute(n,i);if(v.y<0)v.negate();v.lerp(V(0,1,0),.55).normalize();n.setXYZ(i,v.x,v.y,v.z)}return g}
export const omulek=(()=>{let g;return()=>g??=(()=>{const a=K(0x232a3e),b=K(0x0e1220),c=K(0x5a5f86);return plat(12,14,(u,v)=>{const q=v*2*PI,s=pow(sin(PI*pow(u,.72)),.72);return[cos(q)*.0135*s,sin(q)*.0105*s+.004,(u-.12)*.062]},(u,v)=>mie(mie(a,b,.5+.5*sin(u*24)),c,.45*gl(.25,0,u)))})()})();
/* wodorosty: płaskie wstęgi zostawione przez falę */
const wstega=(r,x0,z0,k,L,sz,kol)=>{const a=K(kol),b=K(0x2c2a16),w=(r()-.5)*2.4,f=r()*6;return plat(14,2,(u,v)=>{const kk=k+w*(u-.5)+.25*sin(u*9+f),x=x0+sin(k+w*(u-.5)*.5)*L*(u-.5),z=z0+cos(k+w*(u-.5)*.5)*L*(u-.5),q=(v-.5)*sz*(.35+.65*sin(PI*pow(u,.7)))*(1+.25*sin(u*31+f)),X_=x+cos(kk)*q,Z_=z-sin(kk)*q;return[X_,ziemia(X_,Z_)+.006+.009*abs(sin(u*11+f))+(v===.5?.003:0),Z_]},(u,v)=>mie(a,b,.25+.45*abs(v-.5)*2+.2*sin(u*17)))};
/* Kształty muszli powstają raz, w wielkości jednego metra i zawczasu; każdego dnia leżą tylko gdzie indziej, inaczej obrócone i większe albo mniejsze */
const JAKM={oczka:[.006,.018,.045],progi:[3.5,11,28]},WZ={},RODZ={vieira:[5,(r,i)=>wachlarz(r,1,i,17,.27)],berberecho:[2,(r,i)=>wachlarz(r,1,2+i*2,13,.46)],torre:[1,r=>spirala(r,1,{zw:7.5,wzr:1.36,A:.42,B:3.1,c:.50,kol:[0xe6d2b4,0x9a6a48,0xf4ead8]})],
  caracola:[3,(r,i)=>spirala(r,1,{kol:[[0xf0d6b0,0xb8623a,0xfff0dc],[0xe8c8a8,0x8c5a48,0xf8e4d0],[0xf6e2c6,0xd08a50,0xfff4e0]][i]})],almeja:[2,r=>malz(r,1)],
  /* pięć ostryg na skałach, każda inna: skorupa z wierzchu i od środka, dolna i górna */...Object.fromEntries([0,1,2,3,4].flatMap(k=>[0,1].map(g=>['ostra'+k+g,[2,(r,i)=>ostryga(k*1.31+.4,1,g)[i]]])))};
const wzorM=(t,i=0)=>WZ[t+'|'+i]??=lzej(RODZ[t][1](rng(4300+i*17+t.length*131+t.charCodeAt(t.length-1)*7),i),.075,JAKM);
/* ---------- skały pod klifem ---------- */
const SKALY=[[56.2,-65.0,.62],[55.8,-66.5,.80],[57.1,-67.5,.44],[56.4,-68.8,.72],[58.0,-69.5,.50],[59.6,-69.8,.40],[55.7,-63.0,.52]];
const pkSkaly=(i,x,y,z)=>{const [,,s]=SKALY[i],f=i*2.3+.7,n=1+.20*sin(x*2.3+f)*cos(z*2.1+f)+.10*sin(y*4+f*2)+.035*sin(x*9+f*3)*cos(y*8-f)+.03*sin(z*11+y*7)-.06*pow(abs(sin(x*5.5+f)),6)*max(0,y+.4);return V(x*n*s,y*n*s*.78,z*n*s)};
const skalaXYZ=i=>{const [x,z,s]=SKALY[i];return V(x,max(ziemia(x,z),MORZE-.35)+s*.16,z)};
function skala(q,i){const g=new THREE.IcosahedronGeometry(1,dotyk?6:9),p=g.attributes.position,c=new Float32Array(p.count*3),O=skalaXYZ(i),such=K(0xe6d8c2),mokr=K(0x9a8d74),glon=K(0x8a9c4e);for(let j=0;j<p.count;j++){const v=pkSkaly(i,p.getX(j),p.getY(j),p.getZ(j));p.setXYZ(j,v.x,v.y,v.z);const h=v.y+O.y-MORZE,k=mie(mie(glon,mokr,gl(.02,.16,h+.05*sin(v.x*17)*cos(v.z*13))),such,gl(.16,.42,h));c.set([k.r,k.g,k.b],j*3)}
  g.setAttribute('color',new THREE.BufferAttribute(c,3));/* wspólne wierzchołki, żeby skała była gładka */const n=g.attributes.normal,e=.02;for(let j=0;j<n.count;j++){const v=V(p.getX(j),p.getY(j)/.78,p.getZ(j)).normalize(),a=V(-v.z,0,v.x);if(a.lengthSq()<.01)a.set(1,0,0);a.normalize();const b=a.clone().cross(v),P=(t,u)=>{const d=v.clone().addScaledVector(a,t).addScaledVector(b,u).normalize();return pkSkaly(i,d.x,d.y,d.z)};const w=P(e,0).sub(P(-e,0)).cross(P(0,e).sub(P(0,-e))).normalize();if(w.dot(v)<0)w.negate();n.setXYZ(j,w.x,w.y,w.z)}
  const m=new THREE.Mesh(g,X.mat.skala);m.position.copy(O);m.castShadow=m.receiveShadow=true;scena.add(m);X.przeszkody.push({x:q[0],z:q[1],r:q[2]*.92})}
/* miejsce na skale: kierunek ze środka → punkt i obrót, w którym +y odstaje od skały */
function naSkale(i,k,w,ob){const d=V(sin(k)*cos(w),sin(w),cos(k)*cos(w)),P=(a,b)=>pkSkaly(i,...V(sin(k+a)*cos(w+b),sin(w+b),cos(k+a)*cos(w+b)).toArray()),p=pkSkaly(i,d.x,d.y,d.z),n=P(.03,0).sub(P(-.03,0)).cross(P(0,.03).sub(P(0,-.03))).normalize();if(n.dot(d)<0)n.negate();
  if(ob===undefined){/* zawias u góry: ostryga otwiera się jak klapa i widać środek */const Z=V(.25,-1,.10).projectOnPlane(n).normalize();return{p:p.add(skalaXYZ(i)),n,q:new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(n.clone().cross(Z),n,Z))}}
  return{p:p.add(skalaXYZ(i)),n,q:new THREE.Quaternion().setFromUnitVectors(V(0,1,0),n).multiply(new THREE.Quaternion().setFromAxisAngle(V(0,1,0),ob))}}
/* o ile trzeba odsunąć ostrygę od skały, żeby żaden garb nie przechodził przez muszlę */
const odstep=(i,m,o)=>{const O=skalaXYZ(i),p0=m.p.clone().sub(O),X0=V(1,0,0).applyQuaternion(m.q),Z0=V(0,0,1).applyQuaternion(m.q);let naj=0;for(let j=0;j<20;j++){const a=j*PI/5,R=j<10?1:.5,t=p0.clone().addScaledVector(X0,sin(a)*o*.8*R).addScaledVector(Z0,o*(.88+cos(a)*R)),d=V(t.x,t.y/.78,t.z).normalize();naj=max(naj,pkSkaly(i,d.x,d.y,d.z).sub(t).dot(m.n))}return min(naj,.06)};
const OSTRYGI=[[0,1.35,1.0],[1,1.9,.52],[2,1.0,.80],[3,.75,.70],[4,.55,.75]],OMULKI=[[1,1.15,.58],[3,1.55,.40],[0,.45,.80]];
export function stworzConchas({ja,S,P,zrob,dar,rozglos,poznaj,DZ,RZECZY,doSiebie,mow,zapisz,kraby,doLapy}){
  let wezme=null,M=null,ZB=null,gr=null,T=0,t0=9,tr=null,krople=null,ksz=null;
  const st=()=>{const q=S().conch;return q&&q.d===S().dz?q.s:{}},stan=id=>st()[id]||0;
  const na=(x,z)=>{const e=.10,n=V(ziemia(x-e,z)-ziemia(x+e,z),2*e,ziemia(x,z-e)-ziemia(x,z+e)).normalize();return new THREE.Quaternion().setFromUnitVectors(V(0,1,0),n)};
  const siatka=(g,m,x,y,z,q,cien=true)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);if(q)o.quaternion.copy(q);o.castShadow=cien;o.receiveShadow=true;return o};
  const brzeg=(r,l0,l1,od,l)=>{for(let i=0;i<400;i++){const x=58.6+r()*19.2,z=-69.6+r()*3.4,y=ziemia(x,z),h=y-MORZE;if(h<l0||h>l1||abs(x-73)<1.8||l.some(q=>hypot(q[0]-x,q[2]-z)<(q[3]||od))||X.przeszkody.some(q=>hypot(q.x-x,q.z-z)<(q.r||.2)+.25))continue;return[x,y,z]}return null};
  /* co dziś leży: to samo u obu osób, bo wynika tylko z numeru dnia */
  function rozloz(){const dz=S().dz,r=rng(4100+dz*31),g=new THREE.Group(),l=[],kl_=[],al=[];gr&&(scena.remove(gr),gr.userData.glony?.dispose());/* kształty zostają na następny dzień */
    for(let i=0;i<5;i++){const p=brzeg(r,.17,.30,2.6,kl_);if(!p)continue;kl_.push(p);const n=5+floor(r()*6),k=PI/2+(r()-.5)*.5;for(let j=0;j<n;j++)al.push([wstega(r,p[0]+(r()-.5)*.55,p[2]+(r()-.5)*.16,k+(r()-.5)*1.2,.22+r()*.34,.022+r()*.022,[0x5a5222,0x6a5a24,0x4c5a26,0x74502a][floor(r()*4)])])}
    if(al.length){const m=siatka(razem(al),M.alga,0,0,0,null,false);g.add(m);g.userData.glony=m.geometry}
    const wszystkie=[],poloz=(typ,p)=>{const i=l.length,q={id:'c'+i,x:p[0],y:p[1],z:p[2]},n=na(p[0],p[2]),ob=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),r()*6.283);let geo,wlk;
        if(typ==='torre'){q.co='caracola';geo=wzorM('torre');wlk=.036+r()*.005;ob.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(PI/2-.12,0,0)));q.w=.023;q.r=.07}
        else if(typ==='caracola'){q.co='caracola';const s=.058+r()*.024;geo=wzorM('caracola',floor(r()*3));wlk=s;ob.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(PI/2-.38,0,0)));q.w=s*.62;q.r=s*1.4}
        else{q.co='concha';const m=typ==='berberecho',s=m?.050+r()*.014:.082+r()*.034;geo=m?wzorM('berberecho',floor(r()*2)):wzorM('vieira',floor(r()*5));wlk=s;/* jedna na kilka leży na grzbiecie */q.r=s*.75;q.w=.001;if(r()<.22){ob.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,PI)));q.w=s*.26}}
        const o=siatka(geo,M.muszla,p[0],p[1]+q.w,p[2],n.multiply(ob));o.scale.setScalar(wlk);g.add(o);q.o=o;l.push(q);wszystkie.push(p)};
    const TYPY=['vieira','caracola','berberecho','vieira','torre','berberecho','vieira','caracola','vieira','berberecho','torre','vieira'];let t=floor(r()*12);
    for(const p of kl_)for(let j=0;j<2;j++){const a=r()*6.283,d=.20+r()*.32,x=p[0]+sin(a)*d*1.5,z=p[2]+cos(a)*d*.6;if(ziemia(x,z)-MORZE>.06)poloz(TYPY[t++%12],[x,ziemia(x,z),z])}
    for(let i=0;i<4;i++){const p=brzeg(r,.09,.46,1.3,[...wszystkie,...kl_]);if(p)poloz(TYPY[t++%12],p)}
    /* małże w mokrym piasku */
    const mm=[];for(let i=0;i<4;i++){const p=brzeg(r,.035,.14,2.0,[...mm,...wszystkie.map(q=>[...q.slice(0,3),.30])]);if(!p)continue;mm.push(p);const n=na(p[0],p[2]),G=new THREE.Group();G.position.set(...p);G.quaternion.copy(n);G.rotateY(r()*6.283);
      const dziurki=new THREE.Group();for(const e of[-1,1]){const d=new THREE.Mesh(ksz.dziura,M.ciemne);d.position.set(e*.014,.0040,0);dziurki.add(d)}const kopczyk=new THREE.Mesh(ksz.kopczyk,M.piasek);kopczyk.receiveShadow=true;dziurki.add(kopczyk);
      const dol=new THREE.Mesh(ksz.dol,M.piasek);dol.receiveShadow=true;const m=siatka(wzorM('almeja',i%2),M.muszla,0,.014,0,null);m.scale.setScalar(.062+r()*.012);m.rotation.set(-.35,r()*6,.25);G.add(dziurki,dol,m);g.add(G);l.push({id:'a'+i,co:'almeja',x:p[0],y:p[1],z:p[2],r:.05,G,dziurki,dol,o:m,n:V(0,1,0).applyQuaternion(n),nast:3+r()*7})}
    /* ostrygi i omułki na skałach */
    OSTRYGI.forEach(([s,k,w],i)=>{const m=naSkale(s,k,w),o=.074+r()*.018,G=new THREE.Group();m.p.addScaledVector(m.n,odstep(s,m,o));G.position.copy(m.p);G.quaternion.copy(m.q);const [d1,d2,g1,g2]=[[0,0],[0,1],[1,0],[1,1]].map(([a,b])=>wzorM('ostra'+i+a,b)),dolna=new THREE.Group(),gorna=new THREE.Group();dolna.add(siatka(d1,M.szorstka,0,0,0),siatka(d2,M.perlowa,0,0,0,null,false));gorna.add(siatka(g1,M.szorstka,0,0,0),siatka(g2,M.perlowa,0,0,0,null,false));dolna.scale.setScalar(o);gorna.scale.setScalar(o);dolna.position.y=gorna.position.y=o*.15;
      G.add(dolna,gorna);g.add(G);const sr=V(0,o*.16,o*.88).applyQuaternion(m.q).add(m.p);l.push({id:'o'+i,i,co:'ostra',x:sr.x,y:sr.y,z:sr.z,r:o*.9,G,n:m.n})});
    OMULKI.forEach(([s,k,w],i)=>{const n=19,im=new THREE.InstancedMesh(ksz.m,M.muszla,n),_m=new THREE.Matrix4();let X0=V();for(let j=0;j<n;j++){const a=j*2.4,d=.062*Math.sqrt(j/n),m=naSkale(s,k+sin(a)*d*1.5/SKALY[s][2],w+cos(a)*d/SKALY[s][2],r()*6.283);m.q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.75-r()*.5,0,(r()-.5)*.6)));if(!j)X0=m.p.clone().addScaledVector(m.n,.03);im.setMatrixAt(j,_m.compose(m.p,m.q,V(1,1,1).multiplyScalar(1.0+r()*.65)))}im.castShadow=im.receiveShadow=true;im.frustumCulled=false;g.add(im);l.push({id:'m'+i,co:'mejillon',x:X0.x,y:X0.y,z:X0.z,r:.11,im,ile:n})});
    scena.add(g);gr=g;ZB={dz,l,al:kl_};odswiez()}
  function odswiez(){if(!ZB||ZB.dz!==S().dz)return;for(const q of ZB.l){const s=stan(q.id);if(q.id[0]==='c')q.o.visible=!s;else if(q.id[0]==='a'){q.dziurki.visible=!s;q.dol.visible=s>0;q.o.visible=s===1}else if(q.id[0]==='m')q.im.count=s?5:q.ile;else q.G.visible=s<9}}
  function przygotuj(){const m=(o)=>new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.42,...o});M={muszla:m({}),szorstka:m({roughness:.9}),perlowa:m({roughness:.16,metalness:.12}),alga:m({roughness:.38}),ciemne:new THREE.MeshStandardMaterial({color:0x2a1c10,roughness:.8}),piasek:X.mat.teren,woda:new THREE.MeshStandardMaterial({color:0xdff2f6,roughness:.05,transparent:true,opacity:.8})};
    ksz={dziura:new THREE.CircleGeometry(.0062,12).rotateX(-PI/2),kopczyk:zPiasku(.05,u=>.0032*cos(u*1.5)-.004*gl(.8,1,u),.25,1),dol:zPiasku(.17,u=>.018*exp(-pow((u-.66)/.17,2))+.003-.012*gl(.86,1,u),1,.74),m:omulek()};
    krople=new THREE.InstancedMesh(new THREE.SphereGeometry(.0042,6,5),M.woda,12);krople.visible=false;krople.frustumCulled=false;scena.add(krople)}
  /* w małych krokach, jeszcze w menu; skały przed pierwszym rozłożeniem, bo muszle je omijają */
  let gotS=0;const skalyDo=n=>{if(!M&&X.mat.skala)przygotuj();while(M&&gotS<n){skala(SKALY[gotS],gotS);gotS++}};
  zawczasu('conchas',()=>[...SKALY.map((q,i)=>()=>skalyDo(i+1)),...Object.keys(RODZ).flatMap(t=>Array.from({length:RODZ[t][0]},(_,i)=>()=>void wzorM(t,i))),()=>{if(M&&S()&&!ZB){rozloz();gr.visible=false}}]);
  const _m=new THREE.Matrix4();
  /* małż strzyka: cienki łuk wody, który widać z kilku kroków */
  function strzyk(dt){if(tr){tr.t+=dt;if(tr.t>.95){tr=null;krople.visible=false;return}for(let i=0;i<12;i++){const u=tr.t-i*.022,z=u>0&&u<.62?1:0,y=1.55*u-4.6*u*u;_m.compose(V(tr.q.x+sin(tr.k)*.16*u,tr.q.y+.004+max(0,y),tr.q.z+cos(tr.k)*.16*u),new THREE.Quaternion(),V(1,1,1).multiplyScalar(z&&y>=0?1-.4*i/12:0));krople.setMatrixAt(i,_m)}krople.instanceMatrix.needsUpdate=true;krople.visible=true;return}
    for(const q of ZB.l)if(q.id[0]==='a'&&!stan(q.id)&&(q.nast-=dt)<=0){q.nast=5+Math.random()*8;const d=hypot(q.x-ja.x,q.z-ja.z);if(d<9){tr={q,t:0,k:Math.random()*6.283};q.st=T;if(d<4)DZ.kropla(gl(4.5,1,d)*.9)}return}}
  const blisko=()=>!ja.jask&&hypot(ja.x-66,ja.z+66)<62;
  const wez=(q,co)=>zrob('concha',{i:q.id,co}),ROZM={perlas:['En las ostras de las rocas. Muchas están vacías. Y no hay dos perlas iguales.','W ostrygach na skałach. Wiele jest pustych. A dwóch jednakowych pereł nie ma.'],cangrejo:['Por detrás. Si vas por delante, él te coge a ti.','Od tyłu. Jeśli podejdziesz od przodu, to on złapie ciebie.']};
  return{odswiez,
    /* liczy gospodarz: czy to jeszcze tam jest i co z tego wynika */
    regula(kto,d){const i=String(d.i||''),dz=S().dz;let q=S().conch;if(!q||q.d!==dz)q=S().conch={d:dz,s:{}};const s=q.s[i]||0;
      if(/^c\d{1,2}$/.test(i)&&!s){q.s[i]=9;dar(kto,{[d.co==='caracola'?'caracola':'concha']:1})}
      else if(/^m\d$/.test(i)&&!s){q.s[i]=9;dar(kto,{mejillon:3})}
      else if(/^a\d$/.test(i)){if(!s)q.s[i]=1;else if(s===1){q.s[i]=9;dar(kto,{almeja:1})}else return}
      else if(/^o\d$/.test(i)&&s<9){q.s[i]=9;dar(kto,{ostra:1})}
      else if(/^k[\w,-]{1,16}$/.test(i)&&!s){q.s[i]=9;dar(kto,{cangrejo:1})}else return;
      odswiez();rozglos()},
    zlapany:id=>stan('k'+id)>0,
    oferty(daje,patrzy,of){if(!blisko())return;const n=c=>RZECZY[c].slice(0,2);
      if(ZB?.dz===S().dz)for(const q of ZB.l){if(hypot(q.x-ja.x,q.z-ja.z)>4)continue;const s=stan(q.id);if(s===9)continue;const w=patrzy(q.x,q.y+.02,q.z,2.5,.28,[.08,.12,.22]);patrzy.p=[q.x,q.y+(dotyk?.80:.60),q.z];
        if(q.id[0]==='c')daje(w,()=>of(...n(q.co),'Coge',()=>wez(q,q.co)));
        else if(q.id[0]==='m')daje(w,()=>of(...n('mejillon'),'Coge unos pocos',()=>wez(q)));
        else if(q.id[0]==='a')daje(w,()=>s?of(...n('almeja'),'Coge',()=>wez(q)):of('los agujeros','dziurki','Escarba con las manos',()=>{DZ.ziemia();setTimeout(DZ.ziemia,190);wez(q)}));
        /* ostryga trzyma się skały: trzeba nią poruszać, a potem od razu jest w łapie */else daje(w,()=>of(...n('ostra'),'Coge',()=>{DZ.stuk();setTimeout(DZ.stuk,190);wezme={i:'ostra',n:P.plecak.ostra||0,t:T};wez(q)}))}
      for(const q of kraby()){if(hypot(q.x-ja.x,q.z-ja.z)>1.9)continue;const w=patrzy(q.x,q.y+.05,q.z,1.9,.26,[.08,.12,.22])*1.03;patrzy.p=[q.x,q.y+(dotyk?.84:.64),q.z];daje(w,()=>of(...n('cangrejo'),'Atrápalo',()=>{const a=atan2(ja.x-q.x,ja.z-q.z);if(cos(a-q.k)>.30){q.uciekaj();DZ.stuk();poznaj('pellizcar','szczypać',null,true);return doSiebie('¡Ay! Me ha pellizcado. Mejor por detrás.')}wez({id:'k'+q.id})}))}},
    /* nazwy na zdjęciach */
    cele(){if(!blisko()||!ZB)return[];const l=[],d=q=>hypot(q.x-ja.x,q.z-ja.z);for(const q of ZB.l){const s=stan(q.id);if(d(q)>9||s===9&&q.id[0]!=='m')continue;const p=V(q.x,q.y+.02,q.z);
        if(q.id[0]==='a'&&!s){if(d(q)<5)l.push({es:'los agujeros',pl:'dziurki',p,r:.05,zyje:1,drobne:1,dal:5});if(tr?.q===q)l.push({es:'escupir',pl:'pluć',zd:['La almeja escupe agua.','Małż pluje wodą.'],p:V(q.x,q.y+.07,q.z),r:.08,zyje:1,czyn:1});continue}
        l.push({es:RZECZY[q.co][0],pl:RZECZY[q.co][1],p,r:max(.05,q.r),zyje:1,dal:9})}
      for(const a of ZB.al)if(hypot(a[0]-ja.x,a[2]-ja.z)<9)l.push({es:'las algas',pl:'wodorosty, glony',p:V(a[0],a[1]+.02,a[2]),r:.22,zyje:1,dal:9});return l},
    opcje(id){if(id!=='mar')return[];const w=P.mar1??=[],pyt=(k,es,pl)=>w.includes(k)?[]:[{es,pl,f:()=>{w.push(k);zapisz();mow('mar',...ROZM[k])}}];return[...(P.navaja?[]:[{es:'¿Me dejas una navaja?',pl:'Pożyczysz mi nożyk?',f(){P.navaja=1;zapisz();poznaj('la navaja','nożyk, scyzoryk',null,true);DZ.wez();mow('mar','Toma la de mi padre. Métela por un lado y gírala. Nunca hacia la mano.','Weź nożyk po moim ojcu. Wsuń go z boku i obróć. Nigdy w stronę dłoni.')}}]),...pyt('perlas','¿Dónde hay perlas?','Gdzie są perły?'),...pyt('cangrejo','¿Cómo se coge un cangrejo?','Jak się łapie kraba?')]},
    tyk(dt){T+=dt;if(wezme&&((P.plecak[wezme.i]||0)>wezme.n||T-wezme.t>3)){if(T-wezme.t<3)doLapy(wezme.i);wezme=null}if((t0+=dt)>.4){t0=0;if(gotS<SKALY.length&&X.mat.skala&&blisko())skalyDo(SKALY.length);if(gotS===SKALY.length){const b=blisko();/* nowe muszle przynosi noc: nikt nie widzi, jak się pojawiają */if(b&&ZB?.dz!==S().dz&&(!ZB||hypot(ja.x-66,ja.z+66)>24||S().sen||!gr.visible))rozloz();if(gr)gr.visible=b;odswiez()}}
      if(!ZB||!gr.visible)return;if(ZB.dz===S().dz)strzyk(dt)},
    stan:()=>ZB&&{dz:ZB.dz,l:ZB.l.map(q=>({id:q.id,co:q.co,x:q.x,y:q.y,z:q.z,s:stan(q.id)}))}}}
