/* Łapy osoby grającej, widziane jej oczami: wyrzeźbione tak samo jak postacie (postacie3d.js), tylko cztery razy dokładniej, z palcami,
   kciukiem, pazurami i futrem w kolorze wybranym dla postaci.
   Układ łapy: to, co się trzyma, leży wzdłuż osi x i przechodzi przez środek; śródręcze jest z tyłu (−z), palce idą górą (+y) do przodu
   i zawijają się w dół, nadgarstek jest z tyłu na dole (NADG). s: 1 – lewa, −1 – prawa; kciuk po stronie −s·x. */
import * as THREE from 'three';
import {warsztat,siatka} from './postacie3d.js';
const {sin,cos,PI,max,min,hypot,abs}=Math,kl=(x,a=0,b=1)=>max(a,min(b,x)),gl=(a,b,x)=>{x=kl((x-a)/(b-a));return x*x*(3-2*x)};
export const NADG=[0,-.050,-.092];
/* zwierzęta (wszystkie mają po trzy palce i kciuk): g – grubość palców, f – długość futra, paz – kolor pazurów, pod – poduszki */
const RODZ={C:{f:.0062,paz:0x4a3a30,pod:0xb98d84},G:{f:.0070,paz:0x55505a,pod:0x3a3438,g:1.05},H:{f:.0066,paz:0xe9d8cf,pod:0xd9a6a4,g:.94},F:{f:.0045,paz:0xd98a34,pod:0xe0a050,g:1.04},A:{f:0,paz:0xe6dcb8,pod:0x9fb48a,g:1.04,luski:1},D:{f:0,paz:0xefe2c4,pod:0xc79482,g:1.02,luski:1},E:{f:.0012,paz:0xd8cfc4,pod:0x9a8f8c,g:1.12,krotkie:1}};
/* drogi palców w płaszczyźnie (y, z): od kostki po czubek; k – kciuk */
const POZY={chwyt:{p:[[.028,-.028],[.037,.012],[.004,.036],[-.022,.024]],k:[[.047,-.012,-.040],[.045,-.036,-.012],[.024,-.036,.014]]},
  kartka:{p:[[.030,-.028],[.051,.010],[.054,.046],[.049,.074]],k:[[.047,-.008,-.036],[.044,.002,.000],[.028,.008,.034]]},
  luz:{p:[[.026,-.030],[.034,.012],[.022,.044],[.002,.060]],k:[[.047,-.012,-.040],[.050,-.022,-.004],[.040,-.022,.026]]}};
const brylki=new Map();
function bryla(rodz,poza,s){const id=rodz+poza+s;if(brylki.has(id))return brylki.get(id);
  const o={g:1,...RODZ[rodz]||RODZ.C},P=POZY[poza],w=warsztat(),k0=0xffffff,ost=m=>{w.br.at(-1).rola=m};
  w.jajo([0,.002,-.050],[.050,.036,.038],k0,{k:.020,rx:-.55});ost(0);w.jajo([0,-.004,-.034],[.044,.026,.026],k0,{k:.018});ost(0);
  w.kij([0,-.012,-.056],[0,-.050,-.092],.0375,.0335,k0,{k:.022});ost(0);
  const roz=.0350,gr=.0168*o.g;
  for(let i=0;i<3;i++){const u=i-1,x=u*roz,dl=1-.07*abs(u),sk=o.krotkie?.80:1,p=P.p.map(([y,z],j)=>[x*(1-.03*j),y*dl,z*(j?dl*sk:1)]);
    for(let j=0;j<3;j++){const a=gr*(1-.07*j),b=gr*(1-.07*(j+1));w.kij(p[j],p[j+1],a,b,k0,{k:j?.002:.006});ost(1)}
    /* kostka i pazur */w.jajo([p[1][0],p[1][1]+.001,p[1][2]-.003],[gr*1.05,gr*1.04,gr*1.16],k0,{k:.002});ost(1);
    const q=p[2],r=p[3],d=[r[1]-q[1],r[2]-q[2]],l=hypot(...d),e=d.map(v=>v/l),t=gr*.80;w.kij([r[0],r[1]+e[0]*t*.55+e[1]*t*.35,r[2]+e[1]*t*.55-e[0]*t*.35],[r[0],r[1]+e[0]*t*1.5,r[2]+e[1]*t*1.5],t*.50,t*.16,k0,{k:.003});ost(2)}
  {const g=gr*1.06,p=P.k.map(([x,y,z])=>[-s*x,y,z]);w.kij(p[0],p[1],g*1.18,g,k0,{k:.016});ost(1);w.kij(p[1],p[2],g,g*.86,k0,{k:.007});ost(1);const d=[0,1,2].map(i=>p[2][i]-p[1][i]),l=hypot(...d),e=d.map(v=>v/l),t=g*.80;w.kij(p[2].map((v,i)=>v+e[i]*t*.5+(i===1?-t*.25:0)),p[2].map((v,i)=>v+e[i]*t*1.45),t*.50,t*.16,k0,{k:.003});ost(2)}
  const m=siatka(w.br,.0046),n=m.P.length/3,rola=[],fut=[],cien=[];
  const od=(b,x,y,z)=>{if(b.t){const [ax,ay,az]=b.a,ux=b.b[0]-ax,uy=b.b[1]-ay,uz=b.b[2]-az,px=x-ax,py=y-ay,pz=z-az,t=kl((px*ux+py*uy+pz*uz)/(ux*ux+uy*uy+uz*uz));return hypot(px-ux*t,py-uy*t,pz-uz*t)-(b.r1+(b.r2-b.r1)*t)}const [a,c,d]=b.r;return(hypot((x-b.c[0])/a,(y-b.c[1])/c,(z-b.c[2])/d)-1)*min(a,c,d)};
  for(let i=0;i<n;i++){const [x,y,z]=[m.P[i*3],m.P[i*3+1],m.P[i*3+2]],N=[m.N[i*3],m.N[i*3+1],m.N[i*3+2]],a=[9,9,9];for(const b of w.br)a[b.rola]=min(a[b.rola],od(b,x,y,z));
    const paz=a[2]<min(a[0],a[1])-.0002?1:0,h0=hypot(y-.002,z-.004);/* wnętrze łapy: strona zwrócona do tego, co się trzyma */const wn=gl(.25,.8,-(N[1]*(y-.002)+N[2]*(z-.004))/(h0+1e-5))*gl(.075,.05,h0);
    rola.push(paz,wn);fut.push((1-paz)*(1-wn)*(a[1]<a[0]?.34:1)*(.75+.25*sin(i*12.9)));
    /* zagłębienia między palcami są ciemniejsze */let c=0;for(const h of [.006,.014,.026]){let d=9;for(const b of w.br)d=min(d,od(b,x+N[0]*h,y+N[1]*h,z+N[2]*h));c+=kl(d/h)}cien.push(.16+.84*Math.pow(c/3,1.5))}
  const g=new THREE.BufferGeometry();for(const [a,d,k] of [['position',m.P,3],['normal',m.N,3],['aR',rola,2],['aFut',fut,1],['aCien',cien,1]])g.setAttribute(a,new THREE.Float32BufferAttribute(d,k));g.setIndex(m.X);brylki.set(id,g);return g}
/* przedramię wzdłuż osi y: od nadgarstka (0) w stronę łokcia (1) */
let reka=null;
function przedramie(){if(reka)return reka;const N=26,M=22,P=[],Q=[],R=[],F=[],C=[],I=[];
  for(let j=0;j<=M;j++){const t=j/M,r=.0325+.004*sin(t*3)+.026*gl(.05,.95,t);for(let i=0;i<N;i++){const a=i/N*2*PI,f=1+.03*sin(a*2+t*4);P.push(sin(a)*r*f,t,cos(a)*r*f);Q.push(sin(a),0,cos(a));R.push(0,0);F.push(1);C.push(.94)}}
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N;I.push(a,b,a+N,b,b+N,a+N)}
  reka=new THREE.BufferGeometry();for(const [a,d,k] of [['position',P,3],['normal',Q,3],['aR',R,2],['aFut',F,1],['aCien',C,1]])reka.setAttribute(a,new THREE.Float32BufferAttribute(d,k));reka.setIndex(I);return reka}
const SZUM=`float hh(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float nn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
/* uL: przedramię jest rozciągane wzdłuż y, więc wzór futra liczy się w jego prawdziwej długości */
function materialy(o,kol,W,ram=0){const u={uK:{value:new THREE.Color(kol)},uP:{value:new THREE.Color(o.pod)},uZ:{value:new THREE.Color(o.paz)},uF:{value:o.f},uL:{value:1},uKi:{value:new THREE.Vector3(...ram?[0,-.9,0]:[0,-.25,.55])},uCz:{value:new THREE.Vector3(...ram?[460,95,460]:[470,230,170])},uLu:{value:o.luski?1:0},uZa:{value:0}};
  const mk=fu=>{const m=new THREE.MeshStandardMaterial({roughness:o.luski?.55:.86});m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aR;attribute float aFut,aCien;uniform float uF,uL,uZa;uniform vec3 uKi;varying vec3 vP;varying vec2 vR;varying float vFu,vW,vCi;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>\nvP=vec3(position.x,position.y*uL,position.z);vR=aR;vFu=aFut*uF;vCi=aCien;vW=0.;${fu?`vW=(float(gl_InstanceID)+1.)/${W}.;transformed+=normal*vFu*vW;transformed+=uKi*vec3(1.,1./uL,1.)*vFu*vW*vW;`:''}`);
    /* palce za kartką: na stromych brzegach głębia wychodzi trochę bliżej niż powinna i pojedyncze włoski przebijały papier jako ciemne kropki. Kształt zostaje ten sam, tylko przy zasłanianiu palce liczą się o kilka centymetrów dalej */
    if(!ram)s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngl_Position.z+=uZa*smoothstep(.016,.026,position.y)*gl_Position.w;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uK,uP,uZ,uCz;uniform float uLu;varying vec3 vP;varying vec2 vR;varying float vFu,vW,vCi;\n'+SZUM)
      .replace('#include <color_fragment>',`#include <color_fragment>
  float pa=nn(vP*uCz*.7),dr=nn(vP*uCz*1.5+9.),pl=nn(vP*40.+3.);
  ${fu?'float ig=nn(vP*uCz)*.55+nn(vP*uCz*2.1+5.)*.45;if(vFu<.0006||ig<.24+vW*.44)discard;':''}
  vec3 f=uK*(1.+(pa-.5)*.26+(dr-.5)*.18+(pl-.5)*.26)*${fu?'mix(.80,1.10,vW)':'mix(1.,.82,smoothstep(.002,.006,vFu))'};
  if(uLu>.5)f*=.86+.30*smoothstep(.35,.60,nn(vP*150.)*.5+nn(vP*315.)*.5);
  f=mix(f,uP*(.92+.16*pl),smoothstep(.45,.75,vR.y));f=mix(f,uZ*(.85+.3*pa),smoothstep(.35,.65,vR.x));diffuseColor.rgb=f*vCi;`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.30,smoothstep(.35,.65,vR.x));')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+(vec3(nn(vP*vec3(330.,150.,150.)),nn(vP*vec3(330.,150.,150.)+17.),nn(vP*vec3(330.,150.,150.)+31.))-.5)*mix(.55,.10,smoothstep(.35,.65,vR.x)));')};
    m.customProgramCacheKey=()=>'dlon'+(fu?W:0)+(ram?'r':'');return m};return{u,a:mk(0),b:o.f?mk(1):null}}
const siatkaZ=(g,M,W)=>{const o=new THREE.Group();o.add(new THREE.Mesh(g,M.a));if(M.b){const f=new THREE.InstancedBufferGeometry();for(const k in g.attributes)f.setAttribute(k,g.attributes[k]);f.setIndex(g.index);f.instanceCount=W;o.add(new THREE.Mesh(f,M.b))}o.traverse(x=>{x.frustumCulled=false});return o};
/* krótki rękaw, jak u całej postaci: luźna rura materiału przy łokciu */
function rekaw(){const N=30,H=9,P=[],I=[];for(let j=0;j<=H;j++){const t=j/H,r=.072+.010*t+(j===0?-.006:j===1?.004:0);for(let i=0;i<N;i++){const a=i/N*2*PI;P.push(sin(a)*(r+.004*sin(a*5+t*9)),.80+.20*t,cos(a)*(r+.004*sin(a*4-t*7)))}}
  for(let j=0;j<H;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N;I.push(a,b,a+N,b,b+N,a+N)}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setIndex(I);q.computeVertexNormals();return q}
/* zw: zwierzę, kol: kolor łap, wyg: wygląd (skarpetki, rękaw); W: ile warstw futra */
export function stworzDlonie({zw='C',kol=0xad9068,wyg={},W=7}){const o=RODZ[zw]||RODZ.C,M=materialy(o,wyg.la==='calcetines'?wyg.lk??0x5a4030:kol,W),zw2=[],rek=wyg.ub&&wyg.ub!=='peto'?wyg.uk??0x2f6a9a:null;
  return{dlon:(s,poza='chwyt')=>(M.u.uZa.value=poza==='kartka'?.16:0,siatkaZ(bryla(zw,poza,s),M,W)),
    /* każde przedramię ma własny materiał, bo każde bywa inaczej długie; rozciagnij(l) ustawia długość */
    ramie(){const R=materialy(o,kol,W,1),g=siatkaZ(przedramie(),R,W);zw2.push(R.a,R.b);if(rek!==null){const t=new THREE.MeshStandardMaterial({color:rek,roughness:.9,side:THREE.DoubleSide}),m=new THREE.Mesh(rekaw(),t);m.frustumCulled=false;g.add(m);zw2.push(t,m.geometry)}g.rozciagnij=l=>{g.scale.set(1,l,1);R.u.uL.value=l};return g},
    zwolnij(){for(const q of [M.a,M.b,...zw2])q?.dispose()}}}
/* łapa trzyma kartkę, notes albo zdjęcie: kciuk z przodu, palce z tyłu. s: 1 – lewa, −1 – prawa; P0: gdzie kciuk leży na papierze; E: łokieć; dodaje dłoń i ramię do gr */
const _GORA=new THREE.Vector3(0,1,0);
export function chwytKartki(D,gr,s,P0,E,pochyl=.25){const X=new THREE.Vector3(),Y=new THREE.Vector3(0,0,-1),Z=new THREE.Vector3(s*pochyl,1,0).normalize(),V=new THREE.Vector3(),d=D.dlon(s,'kartka'),r=D.ramie();X.crossVectors(Y,Z);d.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z));d.position.set(...P0).addScaledVector(Y,-.030).addScaledVector(Z,-.035);
  r.position.set(...NADG).applyQuaternion(d.quaternion).add(d.position);V.set(...E).sub(r.position);const l=V.length();r.quaternion.setFromUnitVectors(_GORA,V.multiplyScalar(1/l));r.rozciagnij(l);gr.add(d,r);return[d,r]}
