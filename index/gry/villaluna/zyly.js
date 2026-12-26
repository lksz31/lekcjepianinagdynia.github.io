/* Żyły minerałów w ścianach jaskini pod łąką. Każdą rozbija się kilofem; gospodarz pokoju pilnuje, kto ją zabrał,
   a po trzech dniach odsłania się dalszy kawałek. Oraz stworzenia, które żyją tylko w ciemności. */
import {THREE,V,rng,w,grupa,daj,cele,mat} from './silnik.js';
import {DX,DZ,ziemia,scena} from './kras-plac.js';
import {scianaJ,scianaK} from './krasowe.js';
import {osJaskini,KOM} from './kras-uklad.js';
import {postaw} from './slowa.js';
const {sin,PI}=Math;
/* [co, x, kąt na ścianie (0 – strona strumyka, π – przeciwna), ile daje, 1 – w komorze za korytarzem]; nowe dopisywać na końcu, bo zapis pamięta numery */
export const ZYLY=[['yeso',67.2,2.86,2],['calcita',69.4,2.80,2],['hierro',71.0,2.90,2],['cobre',73.2,2.84,2],['plata',74.9,2.80,1],['cuarzo',78.4,2.82,2],['calcita',79.8,2.90,2],['hierro',66.0,.34,1],['cuarzo',74.7,.36,2],['cobre',79.5,.34,2],['cuarzo',70.0,.34,3,1],['plata',73.6,.34,2,1],['yeso',74.6,2.84,3,1],['cuarzo',69.2,2.84,2,1]];
const BARWY={yeso:[0xf0e8da,0xd8cbb8,0xcfc0aa],calcita:[0xe8b878,0xf6e4c0,0xc99a66],hierro:[0x8a3a24,0x4a2a22,0xb07048],cobre:[0x2c7a5c,0xb4683a,0x7fa07c],plata:[0xb8c0ca,0x7c848e,0xa8a496],cuarzo:[0xdfeaf0,0xb9a6dc,0xb8ada6]};
let L=[];
const bryla=(s,f,k)=>{const g=new THREE.IcosahedronGeometry(s,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),n=1+.24*sin(a/s*2.6+f)*Math.cos(c/s*2.2+f)+.14*sin(b/s*4.4+f*2);p.setXYZ(i,a*n,b*n*k,c*n)}g.computeVertexNormals();return g};
/* punkt na ścianie i kierunek do środka korytarza; żyła biegnie skosem, u: -1…1 wzdłuż, v w poprzek (m) */
const nz=new THREE.Vector3(0,0,1);
const mur=k=>k?scianaK:scianaJ;
function naZyle(x,a,u,v,wys,kom){const scianaJ=mur(kom),st=a>PI/2?-1:1,X=x+u*.85,A=a+st*(u*.13+v*.22+.02*sin(u*7+x)),p=scianaJ(X,A),d=scianaJ(X,A+st*.03),e=scianaJ(X+.05,A),n=d.sub(p).cross(e.sub(p)).normalize(),c=V(kom?KOM.x-p.x:0,1.2,(kom?KOM.z:osJaskini(X))-p.z);if(n.dot(c)<0)n.negate();return[p.addScaledVector(n,wys),n]}
const gdzie=(p,n,o,kr)=>{const q=new THREE.Quaternion().setFromUnitVectors(nz,n).multiply(new THREE.Quaternion().setFromAxisAngle(nz,kr));return new THREE.Matrix4().compose(p.clone().sub(o),q,V(1,1,1))};
/* barwna smuga w skale, zwężona na końcach */
function smuga(x,a,o,kol,szer,kom){const g=new THREE.BufferGeometry(),p=[],c=[],ix=[],N=26,M=4,K=new THREE.Color(kol);for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const u=i/N*2-1,t=j/M*2-1,z=szer*Math.pow(1-u*u,.55)*(1+.35*sin(u*9+x)+.2*sin(u*23+j)),[q]=naZyle(x,a,u,t*z,.035*(1-t*t)+.012,kom);p.push(q.x-o.x,q.y-o.y,q.z-o.z);const f=.62+.30*Math.abs(sin(u*17+t*3+x));c.push(K.r*f,K.g*f,K.b*f);if(i<N&&j<M){const k=i*(M+1)+j;ix.push(k,k+1,k+M+1,k+1,k+M+2,k+M+1)}}
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,mat.skala);m.receiveShadow=true;return m}
function zyla(co,r,x,a,o,kom){const [A,B]=BARWY[co],m=k=>new THREE.Color(k).multiplyScalar(.72+r()*.36),n=co==='cuarzo'?30:co==='yeso'?20:co==='calcita'?26:34;
  for(let i=0;i<n;i++){const u=(r()+r()-1)*.92,v=(r()-.5)*.62*Math.sqrt(1-u*u),d=1-Math.abs(u)*.45,[p,N]=naZyle(x,a,u,v,.02,kom),M=gdzie(p,N,o,r()*6);
    w(M,()=>{if(co==='cuarzo'){const h=(.10+r()*.20)*d,s=(.022+r()*.022)*d,kx=(r()-.5)*.9,ky=(r()-.5)*.9;daj('krysztal',new THREE.CylinderGeometry(s*.92,s,h,6).toNonIndexed().rotateX(PI/2).translate(0,0,h/2),0,0,0,kx,ky,0,m(r()<.7?A:B));daj('krysztal',new THREE.ConeGeometry(s*.92,s*1.7,6).toNonIndexed().rotateX(PI/2).translate(0,0,h+s*.85),0,0,0,kx,ky,0,m(A))}
      else if(co==='calcita')daj('krysztal',new THREE.OctahedronGeometry((.045+r()*.05)*d).scale(.75,.75,1.35),0,0,.03,(r()-.5)*.8,(r()-.5)*.8,r()*3,m(r()<.7?A:B));
      else if(co==='yeso')daj('krysztal',new THREE.BoxGeometry(.028,(.12+r()*.13)*d,(.12+r()*.08)*d).toNonIndexed(),0,0,.035,(r()-.5)*.7,(r()-.5)*1.1,0,m(i%3?A:B));
      else daj(co==='plata'?'metal':i%3?'gladki':'metal',bryla((.028+r()*.050)*d,i,.7),0,0,.012,0,0,0,m(i%3?A:B))})}
}
const m2=(co,r)=>new THREE.Color(r()<.4?BARWY[co][0]:0xa08c70).multiplyScalar(.6+r()*.3);
export function zyly(){
  const r=rng(7311);L=ZYLY.map(([co,x,a,,kom],i)=>{
    // na wysokości rąk: kąt, przy którym ściana jest metr z kawałkiem nad ziemią
    {const scianaJ=mur(kom),y0=ziemia(x,(kom?KOM.z:osJaskini(x))+(a>PI/2?-1:1)*1.5)+1.15;let b=0;for(let t=.05;t<1.2;t+=.01)if(scianaJ(x,a>PI/2?PI-t:t).y>y0){b=t;break}if(b)a=a>PI/2?PI-b:b}
    const [p,N]=naZyle(x,a,0,0,0,kom),g=grupa(()=>zyla(co,r,x,a,p,kom)),d=grupa(()=>{for(let j=0;j<9;j++){const [q]=naZyle(x,a,(r()-.5)*1.4,0,.3+r()*.4,kom),s=.03+r()*.05;daj('skala',bryla(s,j,.8),q.x-p.x,ziemia(q.x,q.z)-p.y+s*.4,q.z-p.z,r()*6,0,0,m2(co,r))}});
    for(const m of [g,d]){m.position.copy(p);scena.add(m)}const s=smuga(x,a,p,BARWY[co][2],.30,kom);s.position.copy(p);scena.add(s);d.visible=false;p.x+=DX;p.z+=DZ;const c=p.clone().addScaledVector(N,.2);return{co,x:c.x,y:c.y,z:c.z,g,d,p,n:N}});
  const N={yeso:['el yeso','gips'],calcita:['la calcita','kalcyt'],hierro:['el hierro','żelazo'],cobre:['el cobre','miedź'],plata:['la plata','srebro'],cuarzo:['el cuarzo','kwarc']},byl={};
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
