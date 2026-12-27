/* Zamykanie straganu: wieczorem Lola staje przed ladą i ściąga na owoce płachtę zwiniętą na jej tylnej krawędzi, rano zwija ją z powrotem.
   Kiedy stragan jest zakryty, mówi gospodarz (S.puesto.c); sam ruch płótna liczy każda przeglądarka u siebie. Arbuzy, dynie i ziemniaki zostają na dworze. */
import * as X from './silnik.js';
import {ziemia} from './swiat.js';
import {MIEJSCE} from './obejscia.js';
import {deszcz} from './lluvia.js';
const {THREE,V,daj,grupa,walec,macierz,scena,cele,mix,gl}=X,{sin,cos,PI,abs,min,max,hypot,atan2}=Math;
const KRAM={x:-6.6,z:9.6,k:2.5},GDZIE=[.30,2.42],NU=48,NV=46,CZAS=9;
/* przekrój płachty nad towarem: [z,y] od tylnej krawędzi lady po ziemię przed skrzynkami */
const PROFIL=[[-.37,.93],[-.30,1.06],[-.08,1.24],[.20,1.33],[.40,1.38],[.53,1.36],[.64,1.20],[.80,1.00],[1.02,.95],[1.21,.91],[1.32,.74],[1.365,.40],[1.38,.05]];
const TRASA=(()=>{const c=new THREE.CatmullRomCurve3(PROFIL.map(([z,y])=>V(0,y,z)),false,'centripetal');return c.getSpacedPoints(160)})();
const nad=t=>{const a=max(0,min(1,t))*160,i=min(159,a|0),f=a-i,p=TRASA[i],q=TRASA[i+1];return[p.z+(q.z-p.z)*f,p.y+(q.y-p.y)*f]};
/* punkt płótna: u −1…1 w poprzek, v 0…1 od rolki do rąbka; p: ile już wyciągnięto */
function punkt(u,v,p){const s=min(v,p),[z,y0]=nad(s),W=mix(1.25,1.41,gl(.86,1.06,z)),a=abs(u),bok=max(0,(a-.88)/.12),x=Math.sign(u)*W*min(1,a/.88);
  let y=y0+(1-bok)*(.030*cos((x+1)/.665*PI*2)*gl(-.1,.2,z)*gl(1.30,1.0,z)+.10*Math.exp(-((x-1.02)**2+(z-.30)**2)/.035))+.012*sin(x*9+z*4)*sin(z*7-x*3);
  const wisi=min(.36,y-.04)*bok;y-=wisi;if(p<1){/* rąbek ciągnięty za sznury unosi się nad towar */const k=Math.exp(-(p-s)/.07)*gl(1,.8,p)*gl(0,.12,p);y+=.16*k*(1-.35*cos(u*PI))}
  return[x+(wisi?Math.sign(u)*.03*sin(z*11):0),y,z]}
const laczy=()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.007,.007,1,6).translate(0,.5,0),new THREE.MeshStandardMaterial({color:0xcbb283,roughness:1}));m.castShadow=true;return m};
const _d=V(),_g=V(0,1,0);const napnij=(m,a,b)=>{m.position.copy(a);_d.copy(b).sub(a);const l=_d.length();m.scale.set(1,l,1);m.quaternion.setFromUnitVectors(_g,_d.multiplyScalar(1/l))};
/* łapy na sznurach: raz lewa, raz prawa (układ postaci) */
const lapa=(t,i)=>{const s=sin(t*2.5+(i?PI:0));return[(i?-1:1)*(.15+.02*s),.60+.05*s,.32+.09*s]};
const TAPAR={v:['tapar','zakrywać'],zd:['Lola está tapando la fruta con una lona.','Lola zakrywa owoce płachtą.'],k:[0,.60,.34],rz:{},r(t,u){TAPAR.t=t;for(const i of [0,1])u.chwyt(i+1,...lapa(t,i));return{l:-1.2,p:-1.2,poch:-.05+.05*sin(t*2.5),skok:.008*abs(sin(t*2.5))}}};
const ENROLLAR={v:['enrollar','zwijać'],zd:['Lola está enrollando la lona.','Lola zwija płachtę.'],k:[0,.40,.32],rz:{},r(t,u){const s=sin(t*3),c=cos(t*3);u.chwyt(1,.20,.37+.03*s,.27+.03*c);u.chwyt(2,-.20,.37-.03*s,.27-.03*c);return{l:-1,p:-1,poch:.12+.03*s}}};
export const SLOWA_CIERRE=[TAPAR.v,ENROLLAR.v,['la lona','płachta, plandeka']];
export function stworzCierre({S,npc,ja,gosc,rozglos,poznaj,doSiebie}){
  const y=ziemia(KRAM.x,KRAM.z),M=macierz(KRAM.x,y,KRAM.z,KRAM.k),sw=(x,h,z)=>V(x,h,z).applyMatrix4(M),g=new THREE.Group();g.applyMatrix4(M);scena.add(g);
  const geo=new THREE.PlaneGeometry(1,1,NU,NV),pt=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0xa39a6c,roughness:.95,side:THREE.DoubleSide}));pt.castShadow=pt.receiveShadow=true;pt.frustumCulled=false;g.add(pt);
  const rolka=new THREE.Mesh(new THREE.CylinderGeometry(1,1,2.5,18).rotateZ(PI/2),pt.material);rolka.position.set(0,.945,-.36);rolka.castShadow=true;g.add(rolka);
  const kam=[[-1.02,1.39],[1.12,1.40]].map(([x,z],i)=>{const q=sw(x,0,z);return V(q.x,ziemia(q.x,q.z)+.045,q.z)});const kg=grupa(()=>kam.forEach((q,i)=>daj('gladki',new THREE.IcosahedronGeometry(.075,1).scale(1.3,.8,1),q.x,q.y,q.z,i*2+.4,0,0,0xb0a898)));scena.add(kg);
  const sznury=[laczy(),laczy()];for(const s of sznury)scena.add(s);
  let p=-1,pB=-1;const stoi=(()=>{const a=sw(GDZIE[0],0,GDZIE[1]),b=sw(GDZIE[0],0,0);return{x:a.x,z:a.z,k:atan2(b.x-a.x,b.z-a.z)}})();
  /* przed deszczem Lola też zakrywa stragan, a po nim zwija płachtę, jeśli do wieczora jest jeszcze czas */const pada=C=>{const d=deszcz(C.dz,C.h);return d.idzie!=null&&d.idzie<1.15||d.po!=null&&d.po<.25},zakryte=(h,dz)=>h>20.9||h<7||pada({h,dz})?1:0,st=()=>S().puesto??={c:zakryte(S().h,S().dz)};
  function uloz(){const P=geo.attributes.position;for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++)P.setXYZ(j*(NU+1)+i,...punkt(1-2*i/NU,j/NV,p));P.needsUpdate=true;geo.computeVertexNormals();rolka.scale.set(1,mix(.062,.020,p),mix(.062,.020,p));pt.visible=p>.004}
  for(const c of cele)if(/^(la lechuga|el tomate|el calabacín|la naranja|la berenjena|el pimiento|el melocotón|la báscula|el huevo|la cereza|la uva|el higo)$/.test(c.es)&&hypot(c.p.x-KRAM.x,c.p.z-KRAM.z)<2.2&&c.p.y>y+.4)c.gdy=()=>p<.35;
  const srodek=sw(0,.92,.95);cele.push({es:'la lona',pl:'płachta, plandeka',p:srodek,r:.6,q:sw(0,1.5,.95),dal:40,gdy:()=>p>.6});
  return{
    /* co Lola robi o tej porze; pilne: ważniejsze niż powrót do domu */
    plan(id,C){if(id!=='kram')return null;const {h}=C,s=st();const w=pada(C)&&!C.proba;if((h>=19.9&&h<21.05||w&&h>=7&&h<19.9)&&(!s.c||p<.99))return{...stoi,pilne:1,zaj:TAPAR};if(!w&&(h>=7&&h<7.9||!C.proba&&h>=7.9&&h<19.2)&&(s.c||p>.01)&&MIEJSCE.lola)return{...MIEJSCE.lola,pilne:1,zaj:ENROLLAR};return null},
    tyk(dt){if(ja.jask)return;const s=st(),h=S().h,q=npc.kram,z=q?.zaj;
      if(!gosc()){let c=s.c;const d=pada(S()),mo=d&&deszcz(S().dz,h).pada>.1;if(!c&&(((h>=19.9||d)&&z===TAPAR)||h>=21.1||h<6.5||mo))c=1;else if(c&&!d&&h>=7&&h<19.5&&(z===ENROLLAR||h>7.9&&(!(deszcz(S().dz,h).po<1.6)||hypot(ja.x-KRAM.x,ja.z-KRAM.z)>40)))c=0;if(c!==s.c){s.c=c;rozglos()}}
      const daleko=hypot(ja.x-KRAM.x,ja.z-KRAM.z)>55;if(p<0||daleko)p=s.c;else if(p!==s.c)p=s.c?min(1,p+dt/CZAS):max(0,p-dt/CZAS);
      if(p!==pB){pB=p;uloz()}
      // sznury: w trakcie idą do łap, potem do kamieni
      const ciagnie=p>0&&p<1&&z===TAPAR&&q.zajS>.5;sznury.forEach((m,i)=>{const e=i?1:-1;m.visible=ciagnie||p>=1;if(!m.visible)return;const a=sw(...punkt(e*.74,1,p));if(p>=1)return napnij(m,a.setY(a.y+.05),kam[i]);const l=lapa(TAPAR.t||0,i),c=cos(q.k),s_=sin(q.k);napnij(m,a,V(q.x+l[0]*c+l[2]*s_,(q.y||0)+l[1],q.z-l[0]*s_+l[2]*c))})},
    oferty(daje,patrzy,of){if(p>.8)daje(patrzy(srodek.x,srodek.y,srodek.z,3.2,.5)*.9,()=>of('la lona','płachta, plandeka','Mira debajo',()=>{poznaj('la lona','płachta, plandeka',null,true);doSiebie('Debajo duerme la fruta.')}))},
    stan:()=>p}}
