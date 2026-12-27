/* Żyły minerałów w ścianach jaskini pod łąką. Każdą rozbija się kilofem; gospodarz pokoju pilnuje, kto ją zabrał,
   a po trzech dniach odsłania się dalszy kawałek. Oraz stworzenia, które żyją tylko w ciemności. */
import {THREE,V,rng,w,grupa,daj,cele,mat} from './silnik.js';
import {DX,DZ,ziemia,scena} from './kras-plac.js';
import {scianaJ,scianaK} from './krasowe.js';
import {osJaskini,KOM} from './kras-uklad.js';
import {POZ,promien,dno} from './pozo-uklad.js';
import {postaw} from './slowa.js';
const {sin,PI}=Math;
/* Każdy minerał ma w jaskini jedno miejsce i to takie, w jakim naprawdę się trafia: na górze, w samym wapieniu, kalcyt i gips, w komorze kwarc,
   w wyrobisku rudy, bo po nie je wykuto (malachit to nalot na miedzi, więc jest zaraz obok), a przy podziemnej rzece aragonit i srebro.
   [co, x, kąt na ścianie (0 – strona strumyka, π – przeciwna), ile daje, 1 – w komorze za korytarzem].
   Na niższych poziomach (2 – wyrobisko, 3 – przy rzece): [co, x środka sali, kąt w poziomie, ile, poziom, z środka sali] */
export const ZYLY=[['calcita',70.6,2.80,3],['yeso',66.6,2.86,3],['cuarzo',69.6,.40,3,1],
  ['hierro',65.5,-1.40,4,2,75.3],['cobre',71.2,-1.92,3,2,69.3],['malaquita',71.2,-1.20,2,2,69.3],['pirita',76.3,1.57,3,2,65.5],
  ['aragonito',65.3,-2.10,2,3,76.6],['plata',72.6,-.35,3,3,78.4]];
const BARWY={malaquita:[0x1f9a62,0x0e5a3e,0x5f8f74],pirita:[0xd8b050,0xb08a3c,0x9a8258],aragonito:[0xd89a72,0xf4e2cc,0xbfa088],fluorita:[0x8a58d4,0x4cb89c,0x9a8cb4],yeso:[0xf0e8da,0xd8cbb8,0xcfc0aa],calcita:[0xe8b878,0xf6e4c0,0xc99a66],hierro:[0x8a3a24,0x4a2a22,0xb07048],cobre:[0x2c7a5c,0xb4683a,0x7fa07c],plata:[0xb8c0ca,0x7c848e,0xa8a496],cuarzo:[0xdfeaf0,0xb9a6dc,0xb8ada6]};
let L=[];
const bryla=(s,f,k)=>{const g=new THREE.IcosahedronGeometry(s,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),n=1+.24*sin(a/s*2.6+f)*Math.cos(c/s*2.2+f)+.14*sin(b/s*4.4+f*2);p.setXYZ(i,a*n,b*n*k,c*n)}g.computeVertexNormals();return g};
/* punkt na ścianie i kierunek do środka korytarza; żyła biegnie skosem, u: -1…1 wzdłuż, v w poprzek (m) */
const nz=new THREE.Vector3(0,0,1);
const mur=k=>k?scianaK:scianaJ;
function naZyle(x,a,u,v,wys,kom,z0){if(kom>1){/* żyła w wyrobisku: punkt na ścianie, u wzdłuż, v w górę */const p=kom-2,q=promien(p,x,z0,a+u*.85/MUR(p,x,z0,a),POZ[p].f+1.22+u*.24+v*.85+.05*sin(u*7+x)),n=V(...q.n);return[V(q.x,q.y,q.z).addScaledVector(n,wys),n]}
  const scianaJ=mur(kom),st=a>PI/2?-1:1,X=x+u*.85,A=a+st*(u*.13+v*.22+.02*sin(u*7+x)),p=scianaJ(X,A),d=scianaJ(X,A+st*.03),e=scianaJ(X+.05,A),n=d.sub(p).cross(e.sub(p)).normalize(),c=V(kom?KOM.x-p.x:0,1.2,(kom?KOM.z:osJaskini(X))-p.z);if(n.dot(c)<0)n.negate();return[p.addScaledVector(n,wys),n]}
const odl={},MUR=(p,x,z,a)=>odl[p+','+x+','+z+','+a]??=Math.max(1,promien(p,x,z,a,POZ[p].f+1.22).d);
const gdzie=(p,n,o,kr)=>{const q=new THREE.Quaternion().setFromUnitVectors(nz,n).multiply(new THREE.Quaternion().setFromAxisAngle(nz,kr));return new THREE.Matrix4().compose(p.clone().sub(o),q,V(1,1,1))};
/* barwna smuga w skale: na brzegach rozpływa się w kolorze ściany */
let matS=null;const smugaM=()=>matS??=Object.assign(mat.skala.clone(),{onBeforeCompile:mat.skala.onBeforeCompile,customProgramCacheKey:mat.skala.customProgramCacheKey,transparent:true,depthWrite:false,forceSinglePass:true,polygonOffset:true,polygonOffsetFactor:-1});
function smuga(x,a,o,kol,szer,kom,z0){const g=new THREE.BufferGeometry(),p=[],c=[],ix=[],N=34,M=6,K=new THREE.Color(kol);for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const u=i/N*2-1,t=j/M*2-1,z=szer*Math.pow(1-u*u,.6)*(1+.30*sin(u*4.3+x)),[q]=naZyle(x,a,u,t*z+.05*sin(u*6+x)*(1-u*u),.02*(1-t*t)+.014,kom,z0);p.push(q.x-o.x,q.y-o.y,q.z-o.z);const f=.74+.16*sin(u*13+t*3+x),A=Math.pow(1-t*t,.7)*Math.min(1,(1-Math.abs(u))*4)*(.80+.2*sin(u*21+j*1.7));c.push(K.r*f,K.g*f,K.b*f,A);if(i<N&&j<M){const k=i*(M+1)+j;ix.push(k,k+1,k+M+1,k+1,k+M+2,k+M+1)}}
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,4));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,smugaM());m.receiveShadow=true;return m}
function zyla(co,r,x,a,o,kom,z0){const [A,B]=BARWY[co],m=k=>new THREE.Color(k).multiplyScalar(.72+r()*.36),n={cuarzo:44,yeso:30,calcita:46,pirita:32,fluorita:26,aragonito:15,malaquita:44}[co]||38;
  for(let i=0;i<n;i++){const u=(r()+r()-1)*.80,v=(r()+r()-1)*.26*Math.sqrt(1-u*u)*(.7+.5*sin(u*6+x)),d=1.12-Math.abs(u)*.55-Math.abs(v)*1.2,[p,N]=naZyle(x,a,u,v,.02,kom,z0),M=gdzie(p,N,o,r()*6);
    w(M,()=>{if(co==='cuarzo'){const h=(.10+r()*.20)*d,s=(.022+r()*.022)*d,kx=(r()-.5)*.9,ky=(r()-.5)*.9;daj('krysztal',new THREE.CylinderGeometry(s*.92,s,h,6).toNonIndexed().rotateX(PI/2).translate(0,0,h/2),0,0,0,kx,ky,0,m(r()<.7?A:B));daj('krysztal',new THREE.ConeGeometry(s*.92,s*1.7,6).toNonIndexed().rotateX(PI/2).translate(0,0,h+s*.85),0,0,0,kx,ky,0,m(A))}
      /* piryt rośnie w równiutkie sześciany, fluoryt też, ale przezroczyste; malachit w zielone bąble, a aragonit w gwiazdy z igieł */
      else if(co==='pirita'||co==='fluorita'){const s=(co==='pirita'?.030+r()*.050:.040+r()*.055)*d;daj(co==='pirita'?'metal':'krysztal',new THREE.BoxGeometry(s,s,s).toNonIndexed(),0,0,s*.3,(r()-.5)*1.1,(r()-.5)*1.1,r()*3,m(r()<.68?A:B));if(r()<.5)daj(co==='pirita'?'metal':'krysztal',new THREE.BoxGeometry(s*.6,s*.6,s*.6).toNonIndexed(),s*.5,s*.3,s*.35,(r()-.5)*1.4,(r()-.5)*1.4,r()*3,m(r()<.5?A:B))}
      else if(co==='malaquita'){for(let j=0;j<3;j++){const s=(.020+r()*.034)*d;daj('gladki',new THREE.SphereGeometry(s,9,7),(r()-.5)*.07,(r()-.5)*.07,s*.25,0,0,0,m(j?A:B))}}
      else if(co==='aragonito'){for(let j=0;j<11;j++){const h=(.07+r()*.13)*d,kx=(r()-.5)*2.3,ky=(r()-.5)*2.3;daj('gladki',new THREE.CylinderGeometry(.0035,.0095,h,6).toNonIndexed().rotateX(PI/2).translate(0,0,h/2),0,0,0,kx,ky,0,m(j%4?B:A))}}
      else if(co==='calcita')for(let j=0;j<4;j++)daj('krysztal',new THREE.OctahedronGeometry((j?.030+r()*.030:.045+r()*r()*.085)*d).scale(.72,.72,1.6),j?(r()-.5)*.16:0,j?(r()-.5)*.16:0,j?.006:.02,(r()-.5)*1.2,(r()-.5)*1.2,r()*3,m(r()<.6?A:B));
      else if(co==='yeso')daj('krysztal',new THREE.BoxGeometry(.028,(.12+r()*.13)*d,(.12+r()*.08)*d).toNonIndexed(),0,0,.035,(r()-.5)*.7,(r()-.5)*1.1,0,m(i%3?A:B));
      else daj(co==='plata'?'metal':i%3?'gladki':'metal',bryla((.028+r()*.050)*d,i,.7),0,0,.012,0,0,0,m(i%3?A:B))})}
}
const m2=(co,r)=>new THREE.Color(r()<.4?BARWY[co][0]:0xa08c70).multiplyScalar(.6+r()*.3);
export function zyly(){
  const r=rng(7311);L=ZYLY.map(([co,x,a,,kom,z0],i)=>{const D=kom>1?(u,v)=>dno(kom-2,u,v):ziemia;
    // na wysokości rąk: kąt, przy którym ściana jest metr z kawałkiem nad ziemią
    if(!(kom>1)){const scianaJ=mur(kom),y0=ziemia(x,(kom?KOM.z:osJaskini(x))+(a>PI/2?-1:1)*1.5)+1.15;let b=0;for(let t=.05;t<1.2;t+=.01)if(scianaJ(x,a>PI/2?PI-t:t).y>y0){b=t;break}if(b)a=a>PI/2?PI-b:b}
    const [p,N]=naZyle(x,a,0,0,0,kom,z0),g=grupa(()=>zyla(co,r,x,a,p,kom,z0)),d=grupa(()=>{for(let j=0;j<9;j++){const [q]=naZyle(x,a,(r()-.5)*1.4,0,.3+r()*.4,kom,z0),s=.03+r()*.05;daj('skala',bryla(s,j,.8),q.x-p.x,D(q.x,q.z)-p.y+s*.4,q.z-p.z,r()*6,0,0,m2(co,r))}});
    for(const m of [g,d]){m.position.copy(p);scena.add(m)}const s=smuga(x,a,p,BARWY[co][2],.30,kom,z0);s.position.copy(p);scena.add(s);d.visible=false;p.x+=DX;p.z+=DZ;const c=p.clone().addScaledVector(N,.2);return{co,x:c.x,y:c.y,z:c.z,g,d,p,n:N}});
  const N={yeso:['el yeso','gips'],calcita:['la calcita','kalcyt'],hierro:['el hierro','żelazo'],cobre:['el cobre','miedź'],plata:['la plata','srebro'],cuarzo:['el cuarzo','kwarc'],malaquita:['la malaquita','malachit'],pirita:['la pirita','piryt (złoto głupców)'],aragonito:['el aragonito','aragonit'],fluorita:['la fluorita','fluoryt']},byl={};
  for(const q of L)if(!byl[q.co]){byl[q.co]=1;cele.push({es:N[q.co][0],pl:N[q.co][1],p:q.p,r:.34,q:V(q.p.x,q.p.y,q.p.z),dal:14})}
  cele.push({es:'la veta',pl:'żyła (pas minerału w skale)',p:L[3].p,r:.5,q:L[3].p,dal:9,drobne:1});
  // mieszkańcy ciemności: bladzi, z długimi czułkami, niektórzy całkiem bez oczu
  const n=(s,x,dz,k,h=1)=>{const z=osJaskini(x)+dz;postaw(s,x,ziemia(x,z)+.012,z,k,h)};
  n('grilloCueva',68.7,-1.5,1.1,1.5);n('grilloCueva',74.4,-3.6,2.6,1.4);n('escarabajoCiego',70.2,-2.1,.4,1.5);n('escarabajoCiego',75.6,-1.6,3.2,1.4);n('opilion',72.0,-2.6,2,1.5);n('opilion',67.3,-1.9,5,1.3);n('pseudoescorpion',69.5,-1.2,.7,1.6);n('ciempiesBlanco',73.4,-1.0,4.1,1.5);n('ciempiesBlanco',77.8,-1.5,1.3,1.4);n('arana',66.2,-2.2,2.2,1.1);
}
/* które są wybrane: {numer: dzień} */
export const zabrana=(S,i)=>S.zyly&&S.zyly[i]!==undefined&&S.dz-S.zyly[i]<3;
export function odswiezZyly(S){L.forEach((q,i)=>{const z=zabrana(S,i);q.g.visible=!z;q.d.visible=z})}
export const zylaTu=i=>L[i];
export const wszystkieZyly=()=>L;
