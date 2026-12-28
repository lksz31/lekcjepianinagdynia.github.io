/* Drzewa na urwiskach: sosny, które wyrosły ze ścian kanionu i klifu. Pień wychodzi ze skały w bok i dopiero potem skręca do słońca, korzenie
   trzymają się warstw, a gałęzie nad morzem kładą się od wiatru. Obok, na półkach, rosną niskie krzewy. Nikt tam nie wchodzi, więc nic nie zasłaniają. */
import {rosnieTu} from './cuesta-uklad.js';
import * as X from './silnik.js';
import {ziemia} from './swiat.js';
import {STRUZKI} from './grietas.js';
import {naMogocie,przyMostku} from './mogot.js';
import {nadJaskinia} from './kras.js';
const {THREE,V,rng,gl,mix,fbm,daj,pek,cele,przeszkody,srodekKan,odLinii,odDrogi,ZEJSCIE,MOST,dotyk}=X,{sin,cos,PI,abs,min,max,hypot,sqrt,pow}=Math;
export const NA_URWISKU=[];
const spad=(x,z)=>{const h=.6,a=(ziemia(x+h,z)-ziemia(x-h,z))/(2*h),b=(ziemia(x,z+h)-ziemia(x,z-h))/(2*h),s=hypot(a,b)||1;return[s,-a/s,-b/s]};
/* rura wzdłuż krzywej: grubość maleje, a przekrój jest trochę sękaty */
function rura(l,a,b,kol,n=dotyk?8:13,m=7){const C=new THREE.CatmullRomCurve3(l),g=new THREE.TubeGeometry(C,n,1,m),p=g.attributes.position,o=V();
  for(let i=0;i<p.count;i++){const j=i/(m+1)|0,t=j/n,c=C.getPointAt(min(1,t));o.fromBufferAttribute(p,i).sub(c).multiplyScalar(mix(a,b,pow(t,.8))*(1+.20*sin(i%(m+1)/m*6.283*2+t*7)+.12*sin(t*23+a*90)));p.setXYZ(i,c.x+o.x,c.y+o.y,c.z+o.z)}
  g.computeVertexNormals();const N=g.attributes.normal;for(let j=0;j<=n;j++){const q=j*(m+1),e=q+m;o.set(N.getX(q)+N.getX(e),N.getY(q)+N.getY(e),N.getZ(q)+N.getZ(e)).normalize();N.setXYZ(q,o.x,o.y,o.z);N.setXYZ(e,o.x,o.y,o.z)}
  daj('kora',g,0,0,0,0,0,0,kol);return C}
/* miejsce na ścianie obok (x,z), t metrów w bok i d w dół; na stromej skale szuka się wysokości, nie odległości */
const naScianie=(x,z,nx,nz,bok,wys)=>{const px=x-nz*bok,pz=z+nx*bok;let a=-2.5,b=2.5;for(let i=0;i<11;i++){const m=(a+b)/2;if(ziemia(px+nx*m,pz+nz*m)>wys)a=m;else b=m}const m=(a+b)/2;return V(px+nx*m,wys,pz+nz*m)};
/* sosna: w – wysokość, wi – wiatr od morza [x,z] */
function sosna(r,x,z,h,wi){const [st,nx,nz]=spad(x,z),y=ziemia(x,z),str=gl(.5,1.6,st),k=(r()-.5)*1.3,ux=nx*cos(k)-nz*sin(k),uz=nx*sin(k)+nz*cos(k),kol=new THREE.Color(0xb39a86).multiplyScalar(.80+r()*.32),g=h*(.034+r()*.012),bx=ux*mix(.10,.30,str)+wi[0]*.30,bz=uz*mix(.10,.30,str)+wi[1]*.30,gn=(r()-.5)*.12;
  const P=[V(x-nx*.35,y-.25,z-nz*.35),V(x+nx*.10,y+.02,z+nz*.10),V(x+ux*h*mix(.08,.24,str),y+h*mix(.22,.14,str),z+uz*h*mix(.08,.24,str)),V(x+(ux*mix(.10,.36,str)-uz*gn)*h+wi[0]*h*.05,y+h*.48,z+(uz*mix(.10,.36,str)+ux*gn)*h+wi[1]*h*.05),V(x+(ux*mix(.12,.34,str)+uz*gn)*h+wi[0]*h*.20,y+h*.78,z+(uz*mix(.12,.34,str)-ux*gn)*h+wi[1]*h*.20),V(x+(ux*mix(.14,.38,str))*h+wi[0]*h*.44,y+h*.96,z+(uz*mix(.14,.38,str))*h+wi[1]*h*.44)];
  const C=rura(P,g,g*.30,kol,dotyk?12:20);
  /* korzenie rozchodzą się po skale jak palce */
  for(let i=0,n=dotyk?3:5;i<n;i++){const b=(i/(n-1)*2-1)*(.75+r()*.5)*h*.24,d=-(1-abs(i/(n-1)*2-1)*.75)*h*(.12+r()*.12)*str,o=g*.45,q=(t,e)=>{const s=naScianie(x,z,nx,nz,b*t,y+d*t);s.x+=nx*(e-g*.22);s.z+=nz*(e-g*.22);return s};rura([V(x+nx*.05,y+.05,z+nz*.05),q(.35,o),q(.70,o*.5),q(1,-.05)],g*.46,g*.12,kol,dotyk?5:8,5)}
  const igly=(c,s,dx,dz,n)=>{for(let i=0;i<n;i++){const a=r()*6.283,q=pow(r(),.55)*s,u=r();pek('sosna',c.x+cos(a)*q+dx*s*.2,c.y+(u-.35)*s*.42*(1.1-q/s*.7),c.z+sin(a)*q+dz*s*.2,cos(a)*.55*q/s,.75+u*.3,sin(a)*.55*q/s,(.42+r()*.30)*(.75+h*.09),(.52+.30*u+.30*(q/s))*(.86+r()*.26))}};
  /* gałęzie prawie poziome, dłuższe od strony wolnej, na końcach płaskie poduchy igieł */
  const ile=dotyk?4:6+(h>3.4?2:0),sk=k*3+r()*6;for(let i=0;i<ile;i++){const t=.40+.52*i/(ile-1),c=C.getPointAt(t),a=sk+i*2.4+(r()-.5)*.6;let dx=sin(a),dz=cos(a);const od=dx*nx+dz*nz;if(od<-.2){dx-=nx*(od+.2)*1.2;dz-=nz*(od+.2)*1.2}dx+=wi[0]*.7+nx*.25*str;dz+=wi[1]*.7+nz*.25*str;const e=hypot(dx,dz)||1;dx/=e;dz/=e;
    const L=h*(.40-.20*(t-.4)/.52)*(.75+r()*.5),up=h*(.03+.10*r()),K=V(c.x+dx*L,c.y+up,c.z+dz*L),sr=V(c.x+dx*L*.5+dz*L*.07,c.y+up*.25-L*.03,c.z+dz*L*.5-dx*L*.07);
    if(i===1&&r()<.45){rura([c,sr,K.clone().lerp(sr,.35)],g*.34,g*.10,0x9d958c,6,5);continue}/* uschnięta gałąź bez igieł */
    rura([c,sr,K],g*.40,g*.13,kol,dotyk?5:8,5);igly(K,h*.155*(.8+r()*.45),dx,dz,dotyk?11:22);igly(V(mix(sr.x,K.x,.35)-dz*L*.16,K.y+.02,mix(sr.z,K.z,.35)+dx*L*.16),h*.115,dx,dz,dotyk?6:12)}
  const T=P[5];igly(V(T.x,T.y+h*.02,T.z),h*.19,wi[0],wi[1],dotyk?16:32);return V(T.x,T.y,T.z)}
/* krzew: niska, szeroka kopka przytulona do skały, zwisa trochę w dół; gałązki widać tylko między liśćmi */
function krzew(r,x,z,s){const [st,nx,nz]=spad(x,z),str=gl(.6,1.8,st),kon=[],n=4+(r()*3|0);
  for(let i=0;i<n;i++){const b=(i/(n-1)*2-1)*s*(.75+r()*.35),q=naScianie(x,z,nx,nz,b,ziemia(x,z)+(r()-.55)*s*.55*str),y=str>.5?q.y:ziemia(x-nz*b,z+nx*b),o=s*(.16+r()*.16)*(1-abs(b)/s*.35),k=V(q.x+nx*o,y+s*(.10+r()*.20)*(1-abs(b)/s*.5),q.z+nz*o);kon.push([k,1-abs(b)/s*.45]);if(i%2)rura([V(x-nx*.10,ziemia(x,z)-.06,z-nz*.10),V(mix(x,k.x,.5)+nx*o*.5,mix(ziemia(x,z),k.y,.6)+s*.06,mix(z,k.z,.5)+nz*o*.5),k],s*.030,s*.010,0xa8957e,4,4)}
  for(const [c,g] of kon)for(let i=0,m=dotyk?6:13;i<m;i++){const a=r()*6.283,u=r()*2-1,q=sqrt(1-u*u)*s*.40*g;pek('dab',c.x+cos(a)*q,c.y+u*s*.22*g,c.z+sin(a)*q,cos(a)*.6+nx*.5,u*.7+.55,sin(a)*.6+nz*.5,(.24+r()*.22)*(.7+s*.4),(.56+.38*gl(-.9,.7,u))*(.78+r()*.40))}}
export function urwiska(){const r=rng(70707),sosny=[],krzewy=[];
  const wolne=(x,z,m)=>rosnieTu(x,z)&&(m<=1||rosnieTu(x+1.2,z)&&rosnieTu(x-1.2,z)&&rosnieTu(x,z+1.2)&&rosnieTu(x,z-1.2))&&odDrogi(x,z)>m+1.6&&!nadJaskinia(x,z,2.5)&&!naMogocie(x,z,3)&&!przyMostku(x,z)&&!przeszkody.some(o=>hypot(o.x-x,o.z-z)<o.r+m)&&!STRUZKI.some(q=>q.l.some((p,i)=>!(i%4)&&hypot(p[0]-x,p[2]-z)<m+.5))&&!sosny.some(q=>hypot(q[0]-x,q[1]-z)<m*2.2)&&(m>1?1:!krzewy.some(q=>hypot(q[0]-x,q[1]-z)<1.1))
      &&!(z>54&&z<70&&x>70)/* wodospad i jeziorko pod nim */&&!(abs(z-24)<7&&x>70)/* pod mostem i przy kaskadzie zostaje widok */;
  /* gdzie co rośnie: sosny lubią załomy tuż pod krawędzią i półki, krzewy – wąskie stopnie; w jednych miejscach jest gęsto, w innych goła skała */
  const gest=(x,z)=>gl(.44,.60,fbm(x/22+3.1,z/22+1.7,9,3,170));
  const dodaj=(x,z,y,wi,max1)=>{const [s]=spad(x,z),g=gest(x,z);if(s<.55||s>7)return;if(r()<.10+.9*g){if(sosny.length<max1&&r()<.42&&y>-17&&wolne(x,z,2.3)&&s>.8){sosny.push([x,z,2.3+r()*r()*2.4+(y>-5?.5:0),wi]);return}if(wolne(x,z,.8)&&s<4)krzewy.push([x,z,.55+r()*.75])}};
  const nK=dotyk?430:900,nM=dotyk?260:560;
  for(let i=0;i<nK;i++){const z=-46+r()*250,s=r()<.5?-1:1,cel=-2.2-pow(r(),1.35)*17,x0=srodekKan(z);let x=null;for(let d=9;d<52;d+=.5)if(ziemia(x0+s*d,z)>cel){x=x0+s*d;break}if(x===null)continue;const kr=ziemia(x+s*4,z);if(kr<cel+1.2)continue;dodaj(x,z,ziemia(x,z),[0,.10],dotyk?22:44)}
  const po=sosny.length;for(let i=0;i<nM;i++){const x=-178+r()*300,cel=-2-pow(r(),1.2)*17;let z=null;for(let q=-90;q<-12;q+=.5)if(ziemia(x,q)>cel){z=q;break}if(z===null||ziemia(x,z+5)<cel+1.5)continue;dodaj(x,z,ziemia(x,z),[(r()-.5)*.25,.62+r()*.25],po+(dotyk?10:22))}
  sosny.forEach(([x,z,h,wi],i)=>{const t=sosna(r,x,z,h,wi);NA_URWISKU.push({x,z,y:ziemia(x,z),h});cele.push({es:'el pino',pl:'sosna',p:V(t.x,t.y-h*.15,t.z),r:h*.36,q:V(t.x,t.y+h*.1,t.z),dal:70});if(!(i%3)){const [,nx,nz]=spad(x,z);cele.push({es:'la raíz',pl:'korzeń',p:V(x+nx*.12,ziemia(x,z)-.05,z+nz*.12),r:.35,q:V(x+nx*.4,ziemia(x,z)+.4,z+nz*.4),dal:16})}});
  for(const [x,z,s] of krzewy)krzew(r,x,z,s);return[sosny.length,krzewy.length]}
