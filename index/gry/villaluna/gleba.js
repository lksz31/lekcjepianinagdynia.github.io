/* Rozkopana ziemia i błoto. Płat ma własną rzeźbę: grudki, bruzdy, odciski łap i dołki. Przy brzegu schodzi pod łąkę, więc jego
   granicą jest zwykłe przecięcie dwóch nierównych powierzchni, a nie wycięty kształt. Woda stoi poziomo i wypełnia to, co najniższe. */
import {THREE,V,rng,daj,walec,slowo,mat,gl,mix,kl,WYDEPTANE} from './silnik.js';
import {ziemia} from './swiat.js';
const {sin,cos,PI,hypot,min,max,abs,floor,pow}=Math;
/* gładki szum 2D (0–1) i jego sumy */
const h2=(x,y)=>{const s=sin(x*127.1+y*311.7)*43758.5453;return s-floor(s)},sz=(x,y)=>{const i=floor(x),j=floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return mix(mix(h2(i,j),h2(i+1,j),u),mix(h2(i,j+1),h2(i+1,j+1),u),v)},
 suma=(x,y,n=3)=>{let s=0,a=.5,f=1;for(let i=0;i<n;i++){s+=sz(x*f+i*17.3,y*f-i*9.1)*a;a*=.5;f*=2.07}return s/(1-pow(.5,n))};
/* bryłki ziemi: odległość do najbliższego z losowych środków (0 w środku bryłki, 1 na styku) */
const bry=(x,y)=>{const i=floor(x),j=floor(y);let a=9,b=9;for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){const p=i+u,q=j+v,d=hypot(p+.15+.7*h2(p,q)-x,q+.15+.7*h2(q+7.1,p)-y);if(d<a){b=a;a=d}else if(d<b)b=d}return min(1,(b-a)*1.7)};
const K=(...k)=>k.map(c=>new THREE.Color(c));
/* rodzaje: sucha i mokra barwa, wysokość grudek, jak wysoko leży środek, ile wody (0 – brak) */
export const RODZ={
  bloto:{k:K(0x9a7a4e,0x6b4a2e,0x38261a),gr:.055,wys:.058,woda:1,sl:1},
  kopane:{k:K(0xa07a4c,0x7a5230,0x4a3020),gr:.070,wys:.050,woda:0,bruzdy:1},
  zagroda:{k:K(0xb09468,0x8a6a46,0x5a4230),gr:.020,wys:.022,woda:.35,sl:1}};
/* płat: środek, półosie, obrót, rodzaj; zwraca {y(x,z) – wysokość powierzchni, woda – poziom kałuży albo null} */
export function plama({x,z,a,b=a,ry=0,rodz='bloto',nr=1,oczko=.36,ox=0,oz=0,gest=.055}){
  // na pochyłości woda nie stoi: zostaje samo błoto
  const spad=hypot(ziemia(x+.8,z)-ziemia(x-.8,z),ziemia(x,z+.8)-ziemia(x,z-.8))/1.6,R=spad>.07&&RODZ[rodz].woda?{...RODZ[rodz],woda:0}:RODZ[rodz],r=rng(nr*7919+13),c=cos(ry),s=sin(ry),lok=(X,Z)=>{const u=X-x,v=Z-z;return[(u*c-v*s)/a,(u*s+v*c)/b]},n0=nr*3.7;
  const slady=[];if(R.sl)for(let i=0;i<7;i++){const k=r()*6.283,q=.25+r()*.5,kk=r()*6.283;for(let j=0;j<3;j++)slady.push([x+(cos(k)*q*a*c+sin(k)*q*b*s)+sin(kk)*j*.24+cos(kk)*(j%2?.07:-.07),z+(-cos(k)*q*a*s+sin(k)*q*b*c)+cos(kk)*j*.24-sin(kk)*(j%2?.07:-.07),.042+r()*.02])}
  // d: 0 w środku, 1 na obrysie; obrys jest poszarpany szumem o kilku skalach
  const brzeg=(X,Z)=>{const [u,v]=lok(X,Z),k=Math.atan2(v,u);return hypot(u,v)/(1+.52*(suma(cos(k)*1.5+n0,sin(k)*1.5-n0,2)-.5)*2*.7)+(suma(X*2.4+n0,Z*2.4,3)-.5)*.62},
   dol=(X,Z)=>{if(!R.woda)return 0;const [u,v]=lok(X,Z),q=hypot((u-ox)/oczko,(v-oz)/(oczko*.8))+(suma(X*2.6-n0,Z*2.6+3,3)-.5)*1.35;return 1-gl(.30,1.20,q)};
  const wys=(X,Z)=>{const d=brzeg(X,Z),kr=1-gl(.62,1.02,d),D=dol(X,Z);let y=R.wys*(1-gl(.45,1.0,d))*(.7+.6*sz(X*1.9-n0,Z*1.9));
    const mk=suma(X*1.1+n0,Z*1.1-n0,2),b=bry(X*8.5+n0,Z*8.5),b2=bry(X*3.6-n0,Z*3.6+n0);y+=((b-.35)*R.gr*(.35+1.1*mk)+(b2-.4)*R.gr*.75+(suma(X*5+n0,Z*5,2)-.5)*R.gr*.9)*kr*(1-.92*D);
    if(R.bruzdy){const [u]=lok(X,Z);y+=sin(u*a*9.5+suma(X*1.7,Z*1.7,2)*3.4)*.034*(1-gl(.55,.95,d))}y-=D*(R.wys*.95*R.woda+.012);
    for(const [p,q,m] of slady){const e=hypot(X-p,Z-q)/m;if(e<2)y+=e<1?-.024*(1-e*e*.5):.010*(1-abs(e-1.4)/.6)}
    // w środku płat zawsze przykrywa łąkę, na brzegu nurkuje pod nią
    return max(y,.007*(1-gl(.80,.95,d))-.001)-.060*gl(.88,1.18,d)-(d>.95?.004:0)};
  const na=(X,Z)=>ziemia(X,Z)+wys(X,Z);
  // siatka dopasowana do terenu
  const L=max(a,b)*1.42,n=Math.ceil(2*L/gest),P=[],C=[],I=[],mapa=new Map(),kol=new THREE.Color();let poz=1e9;
  if(R.woda){for(let i=0;i<24;i++){const k=i/24*6.283,X=x+cos(k)*oczko*a*.95+(ox*a*c+oz*b*s),Z=z+sin(k)*oczko*b*.75+(-ox*a*s+oz*b*c);poz=min(poz,na(X,Z))}const sr=na(x+(ox*a*c+oz*b*s),z+(-ox*a*s+oz*b*c));poz=max(sr+.018,min(sr+.032,poz-.006))}
  const w_=(i,j)=>{const k=i*4096+j;if(mapa.has(k))return mapa.get(k);const X=x-L+i*gest+(h2(i+nr,j)-.5)*gest*.55,Z=z-L+j*gest+(h2(i,j+nr)-.5)*gest*.55,d=brzeg(X,Z),y=na(X,Z),e=P.length/3;P.push(X-x,y,Z-z);
    const mokro=kl(1-gl(.30,.95,d)*.9+(R.woda?dol(X,Z)*.8:0)-(suma(X*3.3,Z*3.3+n0,2)-.5)*.7),wn=wys(X,Z);kol.copy(R.k[0]).lerp(R.k[1],gl(.0,.55,mokro)).lerp(R.k[2],gl(.55,1.15,mokro)*(R.woda?1:.7));kol.multiplyScalar(.74+.44*kl((wn+.01)/(R.gr+.03))+(h2(i*3.1,j*1.7)-.5)*.10);if(R.woda&&y<poz+.012)kol.multiplyScalar(.72);C.push(kol.r,kol.g,kol.b);const o=[e,d];mapa.set(k,o);return o};
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const u=(i+.5)/n*2-1,v=(j+.5)/n*2-1;if(u*u+v*v>1.02)continue;const A=w_(i,j),B=w_(i+1,j),D=w_(i,j+1),E=w_(i+1,j+1);if(min(A[1],B[1],D[1],E[1])>1.2)continue;(i+j)%2?I.push(A[0],D[0],B[0],B[0],D[0],E[0]):I.push(A[0],D[0],E[0],A[0],E[0],B[0])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(P.flatMap((v,i)=>i%3===0?[P[i],P[i+2]]:[]),2));g.setIndex(I);g.computeVertexNormals();
  return{geo:g,na,poz:R.woda?poz:null,brzeg,dol,x,z,a,b,ry,r,oc:[x+(ox*a*c+oz*b*s),z+(-ox*a*s+oz*b*c)],oczko}}
const PLATY=[];
const bryla=(r0,k)=>{const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+(suma(x*1.7+k,y*1.7+z*1.3+k,2)-.5)*.75;p.setXYZ(i,x*f*r0,y*f*r0*.72,z*f*r0)}g.computeVertexNormals();return g};
/* płat razem z tym, co na nim leży: grudki, kamyki, źdźbła, kałuża i słowa */
export function plat(o,{grudki=16,kamyki=7,slomki=5,slowa=1}={}){
  const q=plama(o),R=RODZ[o.rodz||'bloto'],r=q.r,b=q.b,c=cos(q.ry),s=sin(q.ry),pkt=d=>{const k=r()*6.283,u=cos(k)*d*q.a,v=sin(k)*d*b;return[q.x+u*c+v*s,q.z-u*s+v*c]};q.pkt=pkt;q.geo.translate(q.x,0,q.z);PLATY.push(q);WYDEPTANE.push([q.x,q.z,max(q.a,b)*1.18]);
  const kol=new THREE.Color();for(let i=0;i<grudki;i++){const [X,Z]=pkt(.35+.80*Math.sqrt(r())),e=.014+.040*r()*r();if(q.dol(X,Z)>.25)continue;kol.copy(R.k[r()<.5?0:1]).multiplyScalar(.72+r()*.35);daj('kolor',bryla(e,i+q.x),X,max(q.na(X,Z),ziemia(X,Z))+e*.18,Z,r()*6,r()*.6,0,kol)}
  for(let i=0;i<kamyki;i++){const [X,Z]=pkt(.5+.75*r()),e=.010+.022*r();daj('gladki',bryla(e,i*3+q.z),X,max(q.na(X,Z),ziemia(X,Z))+e*.1,Z,r()*6,0,0,[0xb8ae9c,0xcfc3ac,0x8f8a80][i%3])}
  for(let i=0;i<slomki;i++){const [X,Z]=pkt(.2+.95*r());daj('kolor',walec(.0022,.0030,.09+r()*.10,4),X,max(q.na(X,Z),ziemia(X,Z))+.006,Z,r()*6,PI/2-.06,0,[0xd9bd78,0xb89a5c,0x8f9a48][i%3])}
  if(q.poz!==null){const N=40,P=[0,0,0],I=[],[ox,oz]=q.oc,mx=q.oczko*q.a*1.7;for(let i=0;i<N;i++){const k=i/N*6.283;let e=.05;while(e<mx&&q.na(ox+cos(k)*e,oz+sin(k)*e)<q.poz)e+=.025;e+=.03;P.push(cos(k)*e,0,sin(k)*e);I.push(0,(i+1)%N+1,i+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();daj('kaluza',g,ox,q.poz,oz);if(slowa)slowo('el charco','kałuża',ox,q.poz+.02,oz,q.oczko*q.a*.8)}
  if(slowa){const [X,Z]=[q.x+(q.a*.62)*c,q.z-(q.a*.62)*s];slowo(o.rodz==='kopane'?'la tierra':'el barro',o.rodz==='kopane'?'ziemia':'błoto',X,q.na(X,Z)+.02,Z,.3)}
  return q}
/* każdy płat to osobna siatka: poza kadrem nic nie kosztuje */
export function zlejGlebe(scena){for(const q of PLATY){q.geo.translate(-q.x,0,-q.z);const m=new THREE.Mesh(q.geo,mat.gleba);m.position.set(q.x,0,q.z);m.receiveShadow=true;scena.add(m)}PLATY.length=0}
