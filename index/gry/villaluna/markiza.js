/* Płócienny daszek nad straganem: pasiaste płótno przybite do ramy z żerdzi, obwisłe między krokwiami, z falbaną z tej samej sztuki. */
import * as X from './silnik.js';
const {THREE,daj,klocek,walec}=X,{sin,cos,PI,hypot,atan2,max}=Math;
const A=1.44,TYL=[2.74,-.98],PRZOD=[2.30,1.06],PASY=11,SW=.24;            // połowa szerokości, [wysokość,z] tylnej i przedniej krawędzi
const rama=(x)=>TYL[0]+(PRZOD[0]-TYL[0])*x;                                // wysokość krokwi: 0 z tyłu, 1 z przodu
/* płótno opada między trzema krokwiami i odrobinę ku przodowi, gdzie zbiera się deszcz */
const plotno=(x,t)=>{const u=(x/A+1)%1;return rama(t)+.030-.055*sin(PI*u)*sin(PI*t)*(.7+.5*t)};
/* dwustronny kawałek materiału z funkcji (u,v) → [x,y,z] */
function sukno(f,nu,nv,gr=.006){const p=[],uv=[],n=[],q=(u,v)=>new THREE.Vector3(...f(u,v)),e=.004;
  for(const s of [1,-1])for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const r=[[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]];if(s<0)r.reverse();
    for(const [a,b] of r){const u=a/nu,v=b/nv,P=q(u,v),N=q(u,v+e).sub(q(u,v-e)).cross(q(u+e,v).sub(q(u-e,v))).normalize().multiplyScalar(s);p.push(P.x+N.x*gr*.5,P.y+N.y*gr*.5,P.z+N.z*gr*.5);n.push(N.x,N.y,N.z);uv.push(P.x*.4,P.z*.4+P.y*.4)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return g}
const zerdz=(a,b,q,k)=>{const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),g=new THREE.CylinderGeometry(q*.92,q,l,9);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));daj('drewno',g,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,0,0,0,k)};
export function markiza(kol,drewno){const bialy=0xeeddb4,sz=2*A/PASY,pas=i=>i%2?bialy:kol,z=t=>TYL[1]+(PRZOD[1]-TYL[1])*t;
  // słupy, dwie belki i trzy krokwie; na przedniej belce wiszą czosnek i papryczki
  for(const a of [-1,1]){zerdz([a*1.3,0,-.65],[a*1.3,rama(.16)+.05,-.65],.048,drewno);zerdz([a*1.3,0,.70],[a*1.3,rama(.82)+.05,.70],.048,drewno)}
  zerdz([-A,rama(.16)-.075,-.65],[A,rama(.16)-.075,-.65],.032,drewno);zerdz([-A,rama(.82)-.075,.70],[A,rama(.82)-.075,.70],.032,drewno);
  for(const x of [-A+.02,0,A-.02])zerdz([x,rama(0)-.015,z(0)],[x,rama(1)-.015,z(1)],.026,drewno);
  for(const a of [-1,1]){zerdz([a*1.3,1.95,.70],[a*1.02,rama(.82)-.09,.70],.018,drewno);zerdz([a*1.3,1.95,-.65],[a*1.3,rama(.40)-.03,z(.40)],.018,drewno)}
  // połać w pasy
  for(let i=0;i<PASY;i++){const x0=-A+i*sz;daj('kolor',sukno((u,v)=>{const x=x0+u*sz;return[x,plotno(x,v),z(v)]},3,10),0,0,0,0,0,0,pas(i))}
  // falbana z przodu: każdy pas kończy się zaokrąglonym językiem i lekko odstaje
  const jezyk=u=>SW*(.62+.38*Math.sqrt(max(0,1-(u*2-1)**2)));
  for(let i=0;i<PASY;i++){const x0=-A+i*sz;daj('kolor',sukno((u,v)=>{const x=x0+u*sz,y=plotno(x,1);return[x,y-v*jezyk(u),z(1)+.012+v*(.030+.018*sin(x*7+1))]},8,3),0,0,0,0,0,0,pas(i))}
  // tasiemka, którą obszyto brzeg
  daj('kolor',sukno((u,v)=>{const x=(u*2-1)*A;return[x,plotno(x,1)+.010-v*.050,z(1)+.022]},33,1),0,0,0,0,0,0,kol);
  // boki: ta sama falbana wzdłuż krawędzi
  const nb=8,sb=1/nb;for(const a of [-1,1])for(let i=0;i<nb;i++)daj('kolor',sukno((u,v)=>{const t=(a>0?i+1-u:i+u)*sb;return[a*(A+.010+v*(.022+.014*sin(t*17+a))),plotno(a*A*.999,t)-v*jezyk(u)*.86,z(t)]},8,3),0,0,0,0,0,0,(i+(PASY%2?0:1))%2?bialy:kol);
  // rzemienie, którymi płótno trzyma się ramy
  for(const x of [-A+.02,0,A-.02])for(const t of [.16,.5,.82])daj('kolor',new THREE.TorusGeometry(.036,.006,6,14).rotateY(0),x,rama(t)-.012,z(t),0,0,0,0x8a6a44)}
