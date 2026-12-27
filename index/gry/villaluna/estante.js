/* Półka u cioci Rosy (życzenie OP): znaleziona książka zostaje w plecaku, dopóki ktoś sam nie wstawi jej na półkę.
   Dotknięte wolne miejsce albo deska: łapa wyjmuje książkę z plecaka, unosi ją przed półkę i wsuwa grzbietem do pokoju.
   Gdzie łapa zwykłej długości nie sięga, postać najpierw przysuwa stołek i na niego wchodzi (escabel.js).
   Co czeka i gdzie ma stanąć, mówią historie.js i ksiazki.js: czekaja() → [{id,tom,x,gr,polka,postaw}]. */
import {THREE} from './silnik.js';import {tom,naPolke} from './ksiazki.js';import {graj} from './nagrania.js';
const {min,max}=Math,kl=(x,a=0,b=1)=>min(b,max(a,x)),mix=(p,q,t)=>p+(q-p)*t,miek=x=>{x=kl(x);return x*x*(3-2*x)},V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export function stworzEstante({ja,kam,scena,DZ,poznaj,czekaja,wn,wolne=()=>true,odbij,escabel,wzrost=()=>1}){
  let a=null;const _p=V(),_r=V(),_q=new THREE.Quaternion(),_m=new THREE.Matrix4(),_w=V(),_o=V(),_t=V();
  /* wzorzec: gdzie i jak książka będzie stała na półce */
  const cel=w=>{const g=new THREE.Object3D();naPolke(g,w.x,w.gr);g.updateMatrix();w.polka.updateWorldMatrix(true,false);const m=g.matrix.clone().premultiply(w.polka.matrixWorld),p=V(),q=new THREE.Quaternion(),s=V();m.decompose(p,q,s);return{p,q,grz:V(-.087,.0255,0).applyMatrix4(m),z:V(0,0,1).transformDirection(w.polka.matrixWorld)}};
  function wsun(w){if(a||!wolne())return;const g=tom(...w.tom);g.scale.y=w.gr;g.traverse(q=>{q.frustumCulled=false});scena.add(g);a={w,g,c:cel(w),t:0,dz:0,pal:0};ja.idzie=null;
    /* od barku do grzbietu: wyżej niż pół metra z okładem sięga się dopiero ze stołka */const wys=a.c.grz.y-ja.y-1.17*wzrost();if(escabel&&(wys>.56||escabel.stoi())&&escabel.wejdz(escabel.doD(a.c.grz.x,a.c.grz.z)[0],1)){a.stol=1;g.visible=false}else{ja.zwrot={x:a.c.p.x,z:a.c.p.z,t:1.6};graj('szelest',.10,{v:.8})}poznaj('la estantería','regał',null,true)}
  function oferty(daje,patrzy,of){if(wn()!=='rosa'||a)return;const l=czekaja();if(!l.length)return;const cz='Pon aquí el libro',o=w=>Object.assign(of('la estantería','regał',cz,()=>wsun(w)),{tom:1});
    for(const w of l){const q=cel(w).grz,s=patrzy(q.x,q.y,q.z,2.9,.085,[.11,.11,.075]);patrzy.p=[q.x,q.y-.34,q.z];daje(s*1.2,()=>o(w))}
    /* dotknięta deska: wstawia się pierwszą z brzegu */for(const w of new Map(l.map(w=>[w.polka,w])).values()){const p=w.polka.position,s=patrzy(p.x,p.y+.10,p.z,2.9,.42,[.14,.18,.55]);patrzy.p=[p.x,p.y-.20,p.z];daje(s*1.17,()=>o(l.find(v=>v.polka===w.polka)))}}
  const zK=(o,x,y,z)=>o.set(x,y,z).applyQuaternion(kam.quaternion).add(kam.position);
  function tyk(dt){if(!a)return;if(a.stol===1){if(!escabel.stoi()){if(!escabel.jest())a.stol=0;return}a.stol=2;a.g.visible=true;graj('szelest',.10,{v:.8})}a.t+=dt;const t=a.t,pion=innerWidth<innerHeight,u=miek(t/.55),v=miek((t-.65)/.60),k=miek((t-1.30)/.55),{c,g}=a;
    /* z plecaka przed oczy, stamtąd przed wolne miejsce, na końcu w głąb półki */
    zK(_p,pion?.015:.15,-.62+.47*u,pion?-.50:-.46);_o.copy(c.p).addScaledVector(c.z,.235*(1-k));_p.lerp(_o,v);g.position.copy(_p);
    _q.setFromRotationMatrix(_m.makeBasis(_r.set(1,0,0),_w.set(0,0,1),_t.set(0,-1,0)));_q.premultiply(kam.quaternion);g.quaternion.copy(_q).slerp(c.q,v);
    if(k>.86&&!a.dz){a.dz=1;DZ.stuk()}
    if(t>1.92){scena.remove(g);const w=a.w,s=a.stol;a=null;w.postaw();/* jeżeli czeka następna książka, stoi się dalej; schodzi się krokiem */if(s)czekaja().length?escabel.puscKsiazke():escabel.zejdz()}}
  /* postać sama podchodzi pod półkę i staje na palcach */
  function idz(dt,ster=0){if(escabel?.idz(dt,ster)){if(a?.stol===2)wzrok(dt);return true}if(!a)return false;ja.vx=ja.vz=0;const X=a.c.p.x+a.c.z.x*.56,Z=a.c.p.z+a.c.z.z*.56,l=Math.hypot(X-ja.x,Z-ja.z),k=min(l,dt*2.6);if(l>.02&&a.t<1.3){const [x,z]=odbij(ja.x+(X-ja.x)/l*k,ja.z+(Z-ja.z)/l*k);ja.krok+=Math.hypot(x-ja.x,z-ja.z)*2.1;ja.x=x;ja.z=z}
    a.pal=miek((a.t-.45)/.4)*(1-miek((a.t-1.75)/.2));wzrok(dt);return true}
  function wzrok(dt){const e=1-Math.exp(-dt*6),k=Math.atan2(a.c.p.x-ja.x,a.c.p.z-ja.z)-ja.k;ja.g+=(Math.atan2(a.c.p.y+.02-ja.y-ja.oczy-PAL,max(.4,Math.hypot(a.c.p.x-ja.x,a.c.p.z-ja.z)))-ja.g)*e;if(a.stol)ja.k+=Math.atan2(Math.sin(k),Math.cos(k))*e*.8}
  const PAL=.06,wychyl=()=>{if(a)kam.position.y+=PAL*a.pal};
  /* prawa łapa niesie książkę za brzeg kartek, przekłada na grzbiet, a na końcu popycha go i puszcza */
  function dlonie(){const s=escabel?.lapy();if(s)return s;if(!a||a.stol===1)return{p:null,k:ja.k,ch:'x'};const g=a.g,wst=miek((a.t-1.72)/.2),p=V(mix(.090,-.087,miek((a.t-.70)/.45)),.0255,.02).applyQuaternion(g.quaternion).add(g.position).addScaledVector(a.c.z,.012*miek((a.t-1.2)/.2)+.16*wst);p.y-=.12*wst;return{p:[zK(V(),-.30,-.75,-.20),p],k:ja.k,ch:['bok',{os:V(0,1,0)}]}}
  return{oferty,tyk,dlonie,wsun,idz,wychyl,jest:()=>!!a||!!escabel?.lapy(),/* w tym czasie nie ma podpisów, które zasłoniłyby książkę */trwa:()=>!!a||!!escabel?.jest()&&!escabel.stoi()}}
