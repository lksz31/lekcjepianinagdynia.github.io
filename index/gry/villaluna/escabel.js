/* Stołek pod półką u cioci (życzenie OP): do wysokiej półki nikt nie sięga długą łapą, tylko przysuwa stołek i na niego wchodzi.
   Stołek jest jeden dla wszystkich (S.tab = [x, z] w układzie domu cioci). Można też wejść na niego bez książki, a zejść zwykłym krokiem. */
import {THREE,V,macierz,w,daj,grupa,walec,klocek} from './silnik.js';import * as W from './swiat.js';import {POLKA} from './swiat.js';import {graj} from './nagrania.js';
const {sin,cos,abs,min,max,hypot,atan2,PI,exp}=Math,kl=(x,a=0,b=1)=>min(b,max(a,x)),miek=x=>{x=kl(x);return x*x*(3-2*x)},mix=(p,q,t)=>p+(q-p)*t;
export const WYS=.42,OD=.56;/* wysokość siedziska i odległość stopni od ściany z półką */
const C=W.CIOCIA,co=cos(C.ry),si=sin(C.ry),doS=(x,z)=>[C.x+x*co+z*si,C.z-x*si+z*co],doD=(x,z)=>{const a=x-C.x,b=z-C.z;return[a*co-b*si,a*si+b*co]};
const POCZ=[POLKA.x-.18,POLKA.z-.20],Y=C.y+.22,PRZOD=C.ry+POLKA.ry+PI/2;/* w tę stronę patrzy się na półkę */
/* cztery rozstawione nogi, poprzeczki i wytarte siedzisko */
const bryla=()=>grupa(()=>{for(const a of [-1,1])for(const b of [-1,1]){const g=V(a*.125,WYS-.03,b*.085),d=V(a*.172,0,b*.135),l=g.distanceTo(d);w(new THREE.Matrix4().compose(g.clone().add(d).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),g.clone().sub(d).normalize()),V(1,1,1)),()=>daj('drewno',walec(.020,.017,l,10),0,0,0,0,0,0,0xe8c08c))}
  for(const b of [-1,1])daj('drewno',walec(.011,.011,.29,8).rotateZ(PI/2),0,.13,b*.111,0,0,0,0xe0b684);for(const a of [-1,1])daj('drewno',walec(.011,.011,.21,8).rotateX(PI/2),a*.147,.19,0,0,0,0,0xe0b684);
  daj('drewno',klocek(.40,.034,.28,.9),0,WYS-.017,0,0,0,0,0xffdfae);daj('drewno',klocek(.28,.030,.018),0,WYS-.046,.098,0,0,0,0xe0b684);daj('drewno',klocek(.28,.030,.018),0,WYS-.046,-.098,0,0,0,0xe0b684)});
export function stworzEscabel({ja,scena,przeszkody,cele,S,zrob,DZ,odbij,poznaj}){
  let g=null,a=null,px=POCZ[0],pz=POCZ[1];const kol={x:0,z:0,r:.17,zywy:1};
  const slowo={es:'el taburete',pl:'stołek, taboret',p:V(),r:.20,q:V(),wn:'rosa'};
  function postaw(){const [x,z]=doS(px,pz);g.position.set(x,Y,z);kol.x=x;kol.z=z;slowo.p.set(x,Y+WYS*.7,z);slowo.q.set(x,Y+WYS+.12,z)}
  function buduj(){if(g)return;g=bryla();g.rotation.y=PRZOD;scena.add(g);przeszkody.push(kol);cele.push(slowo);const s=S()?.tab;if(s)[px,pz]=s;postaw()}
  /* x: miejsce na półce w układzie domu; ksi: czy będzie się coś odkładać */
  function wejdz(x,ksi){if(!g)return false;x=kl(x,POLKA.x-.42,POLKA.x+.36);if(a){/* już stoi: albo sięgnie stąd, albo zejdzie i przesunie stołek */if(a.f!=='stoi')return false;if(abs(x-px)<.30)a.ksi=ksi;else{faza('dol');a.dalej=[x,ksi]}return true}const z=POLKA.z-OD,bl=hypot(px-x,pz-z)<.16;a={f:'idz',t:0,x:bl?px:x,z:bl?pz:z,ox:px,oz:pz,ksi,ciag:!bl};ja.idzie=null;ja.zwrot=null;kol.r=-9;return true}
  const faza=f=>{a.f=f;a.t=0};
  const idzDo=(x,z,dt,v)=>{const [X,Z]=doS(x,z),l=hypot(X-ja.x,Z-ja.z),k=min(l,dt*v);if(l<.03)return true;const [nx,nz]=odbij(ja.x+(X-ja.x)/l*k,ja.z+(Z-ja.z)/l*k),r=hypot(nx-ja.x,nz-ja.z);ja.krok+=r*2.1;ja.x=nx;ja.z=nz;return r<.0004};
  const patrz=(k,p,dt,v=7)=>{const e=1-exp(-dt*v);ja.k+=atan2(sin(k-ja.k),cos(k-ja.k))*e;if(p!==null)ja.g+=(p-ja.g)*e};
  /* zwraca true, dopóki rządzi postacią */
  function idz(dt,l=0){if(!a)return false;a.t+=dt;ja.vx=ja.vz=0;const t=a.t,oczy=v=>{ja.oczy=mix(ja.oczy,v,1-exp(-dt*7))};
    if(a.f==='idz'){/* przed stołek */oczy(1.45);const c=a.ciag?[a.ox,a.oz]:[a.x,a.z];patrz(PRZOD,a.ciag?-.75:-.5,dt);if(idzDo(c[0],c[1]-.44,dt,2.6)||t>2.5){faza(a.ciag?'ciag':'gora');a.sx=ja.x;a.sz=ja.z}}
    else if(a.f==='ciag'){/* schyla się i przesuwa stołek oburącz pod wybrane miejsce */const u=miek((t-.35)/.55);oczy(t<1?1.02:1.45);patrz(PRZOD,-.86,dt);if(u>0&&!a.dz){a.dz=1;DZ.skrzyp(.35)}
      px=mix(a.ox,a.x,u);pz=mix(a.oz,a.z,u);postaw();idzDo(px,pz-.44,dt,3);if(t>1.05){zrob('taburete',{x:+px.toFixed(3),z:+pz.toFixed(3)});faza('gora')}}
    else if(a.f==='gora'||a.f==='dol'){const [sx,sz]=doS(px,pz-.44),[gx,gz]=doS(px,pz-.02),u0=kl(t/.55),up=a.f==='gora',u=up?u0:1-u0;oczy(1.45);patrz(PRZOD,up?-.35:-.55,dt,4);
      /* najpierw stopa w górę, potem ciężar do przodu */const h=miek(u/.75),s=miek((u-.2)/.8);ja.x=mix(sx,gx,s);ja.z=mix(sz,gz,s);ja.y=Y+WYS*h;ja.krok+=dt*3.2;if(up&&u0>.45&&!a.st){a.st=1;graj('krokD',.16,{v:.9})}
      if(u0>=1){if(up)faza('stoi');else{ja.y=Y;graj('krokT',.12,{v:.9});kol.r=.17;const d=a.dalej;a=null;if(d)wejdz(...d);return true}}}
    else{/* stoi na stołku; bez książki schodzi zwykłym krokiem */oczy(1.45);ja.y=Y+WYS;if(!a.ksi&&l>.3)faza('dol')}
    return true}
  const lapy=()=>{if(a?.f!=='ciag'||a.t<.12||a.t>.98)return null;const [x,z]=doS(px,pz-.03),r=.19,c=cos(PRZOD),s=sin(PRZOD);/* lewa, prawa */return{p:[V(x+c*r,Y+WYS-.02,z-s*r),V(x-c*r,Y+WYS-.02,z+s*r)],k:PRZOD,ch:['bok','bok']}};
  return{buduj,wejdz,idz,lapy,jest:()=>!!a,stoi:()=>a?.f==='stoi',zejdz(){if(a?.f==='stoi')faza('dol')},puscKsiazke(){if(a)a.ksi=0},doD,
    regula(d){const s=S(),x=+d.x,z=+d.z;if(!(x>POLKA.x-.9&&x<POLKA.x+.9&&z>POLKA.z-1.2&&z<POLKA.z+.1))return;s.tab=[x,z]},
    oferty(daje,patrzy,of,wn){if(wn!=='rosa'||a||!g)return;const p=slowo.p,s=patrzy(p.x,p.y,p.z,2.4,.22,[.20,.22,.16]);patrzy.p=[p.x,p.y+.30,p.z];daje(s*.9,()=>of('el taburete','stołek, taboret','Súbete',()=>{poznaj('el taburete','stołek, taboret',null,true);wejdz(px,0);if(a){a.ciag=false;a.x=px;a.z=pz}}))},
    /* u drugiej osoby stołek dosuwa się tam, gdzie ktoś go postawił */
    tyk(dt){if(!g||a)return;const s=S()?.tab;if(!s)return;const e=1-exp(-dt*7),dx=s[0]-px,dz=s[1]-pz;if(dx*dx+dz*dz<1e-6)return;px+=dx*e;pz+=dz*e;postaw()}}}
