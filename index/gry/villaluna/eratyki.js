/* Głazy narzutowe: granit z daleka, który lód przyniósł do doliny i zostawił. Miejscowa skała jest ciepła i warstwowa, a te są szare, obłe,
   z gładką ścianą od strony, z której szedł lód. Siedzą głęboko w ziemi, porastają porostami od słońca i mchem od cienia. Nic się nie rusza. */
import {THREE,V,mix,gl,kl,rng,fbm,w,macierz,daj,dotyk,scena,cele,przeszkody,srodekRzeki} from './silnik.js';
import {ziemia} from './swiat.js';
const {sin,cos,PI,abs,max,min,sqrt,hypot,exp,log}=Math;
/* [z wzdłuż rzeki, ile metrów od nurtu, promień, wysokość względem szerokości] */
const GLAZY=[[-19,11.4,2.1,.86],[6,-11,1.45,.74],[29,9,1.15,.80],[65.4,-9.4,2.7,.92],[96,11,1.9,.70],[126,-10.5,1.5,.95],[161,10,2.35,.78],[206,8.6,1.3,.72],[241,-9,1.75,.88]];
/* ziarno granitu: skaleń, kwarc i czarna mika */
function ziarno(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=rng(41);g.fillStyle='#d9d2cb';g.fillRect(0,0,256,256);
  for(let i=0;i<2600;i++){const q=r(),k=q<.34?'#f4eee6':q<.62?'#d8b7a6':q<.80?'#a8a4a2':'#3f3a3a',s=q<.80?2+r()*4.5:1.2+r()*2.6;g.fillStyle=k;g.beginPath();g.ellipse(r()*256,r()*256,s,s*(.5+r()*.5),r()*3,0,7);g.fill()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
/* bryła: kula obcięta kilkunastoma płaszczyznami, krawędzie starte; ściana „lodowa” jest większa i gładsza */
function bryla(s,sp,r,zyla){const nu=dotyk?34:60,nv=dotyk?22:40,pl=[],f=r()*40;for(let i=0;i<13;i++){const h=1-2*(i+.5)/13,a=i*2.39996+r()*.7,q=sqrt(1-h*h);pl.push([cos(a)*q,h,sin(a)*q,.80+r()*.20])}
  const la=r()*6.283,L=[cos(la)*.86,.50,sin(la)*.86,.70];pl.push(L);
  const g=new THREE.SphereGeometry(1,nu,nv),p=g.attributes.position,n=p.count,kol=new Float32Array(n*3),K=new THREE.Color(),K2=new THREE.Color(),d=V();
  for(let i=0;i<n;i++){d.fromBufferAttribute(p,i).normalize();let S=0;for(const [a,b,c,q] of pl){const e=d.x*a+d.y*b+d.z*c;if(e>.05)S+=exp(-15*q/e)}let R=-log(S)/15;R=min(R,1.35);
    const gladko=gl(.62,.86,d.x*L[0]+d.y*L[1]+d.z*L[2]),sz=fbm(d.x*2.2+f,d.y*2.2+d.z*2.2,4,2,19)-.5;R*=1+sz*.16*(1-.8*gladko);p.setXYZ(i,d.x*R*s,d.y*R*s*sp,d.z*R*s*(.82+.1*sin(f)))}
  g.computeVertexNormals();{const N=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,v=V(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}
    const Z=V(r()-.5,r()*.7,r()-.5).normalize(),zd=(r()-.5)*.5*s;
    for(let i=0;i<n;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ny=N.getY(i),nz=N.getZ(i),dol=gl(-.1,.55,y/s/sp),pl1=fbm(x*1.5+f,z*1.5+y*1.1,4,2,7),pl2=fbm(x*2.6-f,y*2.6+z*1.7,4,2,23);
      K.setHex(0xe9dfd6).lerp(K2.setHex(0xc9a898),kl((pl1-.35)*1.3)*.55);
      if(zyla)K.lerp(K2.setHex(0xfffaf0),gl(.075*s,.03*s,abs(x*Z.x+y*Z.y+z*Z.z-zd+.12*sin(x*2+z*3))));
      K.lerp(K2.setHex(0xd9a83c),gl(.60,.68,pl2)*gl(.15,.6,ny+.45*nz)*.85);                    // porost pomarańczowy od góry i od słońca
      K.lerp(K2.setHex(0xb9c2a4),gl(.57,.66,pl1)*gl(-.2,.4,ny)*.7);                            // porost szarozielony
      K.lerp(K2.setHex(0x6f8a34),gl(.1,-.55,nz)*gl(.75,.1,y/s/sp)*gl(.36,.56,pl2)*.9);         // mech od cienia, przy ziemi
      K.multiplyScalar(mix(.50,1,dol));kol.set([K.r,K.g,K.b],i*3)}}
  g.setAttribute('color',new THREE.BufferAttribute(kol,3));const u=g.attributes.uv;for(let i=0;i<n;i++)u.setXY(i,u.getX(i)*Math.round(s*4.2),u.getY(i)*s*2.1);return g}
export function eratyki(){const M=new THREE.MeshStandardMaterial({map:ziarno(),vertexColors:true,roughness:.86});
  GLAZY.forEach(([z,b,s,sp],nr)=>{const r=rng(601+nr*17),x=srodekRzeki(z)+b,k=r()*6.283,g=bryla(s,sp,r,nr%3===0);let y=1e9;for(let i=0;i<8;i++)y=min(y,ziemia(x+cos(i*.785)*s*.7,z+sin(i*.785)*s*.7));
    const zagl=y+s*sp*(.25+r()*.14),m=new THREE.Mesh(g,M);m.position.set(x,zagl,z);m.rotation.set((r()-.5)*.22,k,(r()-.5)*.22);m.castShadow=m.receiveShadow=true;scena.add(m);przeszkody.push({x,z,r:s*.93});
    // odłamki, które odpadły od mrozu: leżą tuż przy głazie, a nie po łące
    const a0=r()*6.283;for(let i=0;i<3+(s>1.8?3:0);i++){const a=a0+(r()-.5)*1.5,q=s*(1.02+r()*.32),e=s*(.07+r()*r()*.17),X=x+cos(a)*q,Z=z+sin(a)*q;const o=new THREE.IcosahedronGeometry(e,1),p=o.attributes.position,f=r()*9;for(let j=0;j<p.count;j++){const c=1+.22*sin(p.getX(j)/e*2.2+f)*cos(p.getZ(j)/e*2+f);p.setXYZ(j,p.getX(j)*c*1.2,p.getY(j)*c*.7,p.getZ(j)*c)}o.computeVertexNormals();daj('gladki',o,X,ziemia(X,Z)+e*.15,Z,r()*6,0,0,new THREE.Color(0xb4a9a2).multiplyScalar(.8+r()*.35))}
    // trawa, której nikt przy głazie nie depcze ani nie skubie, i ziemia usypana dookoła
    for(let i=0;i<(dotyk?34:80);i++){const a=i/(dotyk?34:80)*6.283+r()*.2,q=s*(.86+r()*.24),X=x+cos(a)*q,Z=z+sin(a)*q,h=.22+r()*r()*.55;daj('kolor',new THREE.ConeGeometry(.013+r()*.008,h,3),X,ziemia(X,Z)+h*.42,Z,r()*6,sin(a)*.35*r(),-cos(a)*.35*r(),i%4?0x7a9238:i%3?0x9aa84a:0xc8b868)}
    const cel=(es,pl,dx,dy,dz,rr,dal)=>cele.push({es,pl,p:V(x+dx*s,zagl+dy*s*sp,z+dz*s),r:rr*s,q:V(x+dx*s*1.2,zagl+(dy+.35)*s*sp,z+dz*s*1.2),dal});
    cel('el bloque errático','głaz narzutowy',0,.2,0,.8,60);if(nr%3===0)cel('la veta de cuarzo','żyła kwarcu',0,.7,.3,.3,9);if(nr%2)cel('el liquen','porost',.2,.8,.4,.3,9);else cel('el granito','granit',-.4,.4,.5,.35,9);if(nr%3===1)cel('el musgo','mech',0,.1,-.8,.35,9)})}
