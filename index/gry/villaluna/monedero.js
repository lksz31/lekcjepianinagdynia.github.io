/* Sakiewka (el monedero): skórzany woreczek, a w środku dokładnie tyle monet, ile się ma (życzenie OP: „ile masz pieniędzy, tyle monet”).
   Ta sama rzecz leży na kocu przy plecaku (bultos.js), jest w kole ekwipunku (kieszen.js) i w łapie (enmano.js). */
import {THREE,V,rng,daj,grupa} from './silnik.js';
const {sin,cos,PI,min,max,floor,sqrt,ceil}=Math,mix=(a,b,t)=>a+(b-a)*t;
/* monety z wierzchu; to, co leży głębiej, i tak zasłaniają te na górze, więc karta graficzna rysuje najwyżej tyle */
const WIERZCH=170,RM=.0112,GM=.0022,FALD=11;
let moneta=null,metal=null;
function brylaMonety(){if(moneta)return moneta;const h=GM/2,p=[[0,-h],[RM*.95,-h],[RM,-h*.5],[RM,h*.5],[RM*.96,h],[RM*.84,h],[RM*.80,h*.62],[RM*.42,h*.62],[RM*.34,h*.95],[0,h*.95]].map(q=>new THREE.Vector2(...q));moneta=new THREE.LatheGeometry(p,18);const g=moneta.toNonIndexed();g.computeVertexNormals();/* ostre krawędzie, żeby każda moneta miała wyraźny brzeg */moneta.dispose();return moneta=g}
/* jak duża jest sakiewka przy n monetach: promień wnętrza, ile monet w warstwie, wysokość stosu i całego woreczka */
export const miara=n=>{const R=mix(.030,.046,min(1,sqrt(n/220))),per=max(4,floor(R*R/(RM*RM)*.86)),war=ceil(n/per),stos=.005+war*GM*1.22;return{R,per,war,stos,h:max(.044,stos+.026)}};
/* ściana woreczka: profil [promień, wysokość, jak mocno marszczy się skóra] */
function sciana(pr,k){const N=66,M=pr.length-1,p=[],ix=[];for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const a=i/N*PI*2,[r,y,f]=pr[j],q=r*(1+f*(.060*sin(a*FALD)+.026*sin(a*5+1.3)));p.push(sin(a)*q,y+f*.0022*cos(a*FALD*.5+.6),cos(a)*q)}
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;ix.push(a,a+1,b,b,a+1,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
function worek({R,h}){const a=R+.004;return grupa(()=>{
  daj('gladki',sciana([[0,0,0],[a*.72,.0006,0],[a*1.02,.0060,.1],[a*1.12,h*.30,.3],[a*1.09,h*.56,.6],[a*1.00,h*.76,1],[a*.97,h*.82,1],[a*1.05,h*.94,1.1],[a*1.09,h,1.2]]),0,0,0,0,0,0,0x7d4b2b);
  /* wnętrze: ciemniejsza, szorstka strona skóry */daj('gladki',sciana([[a*1.09,h,1.2],[a*1.04,h*.985,1.2],[a*.97,h*.92,1.1],[a*.90,h*.80,1],[R*1.04,h*.56,.5],[R*1.04,h*.30,.2],[R*.98,.0070,0],[R*.60,.0046,0],[0,.0044,0]]),0,0,0,0,0,0,0x5a3a26);
  /* rzemyk w fałdach i dwa końce z supełkami */const p=[];for(let i=0;i<=72;i++){const u=i/72*PI*2,q=a*.985*(1+.060*sin(u*FALD)+.026*sin(u*5+1.3))+.0012;p.push(V(sin(u)*q,h*.79+.0022*cos(u*FALD*.5+.6),cos(u)*q))}daj('gladki',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.slice(0,-1),true),132,.0017,6,true),0,0,0,0,0,0,0xc9a066);
  for(const e of [-1,1]){const z=a*1.0,l=new THREE.CatmullRomCurve3([V(e*.003,h*.79,z),V(e*.009,h*.70,z+.009),V(e*.013,h*.42,z+.010),V(e*.017,h*.16,z+.008)]);daj('gladki',new THREE.TubeGeometry(l,14,.0015,6),0,0,0,0,0,0,0xc9a066);daj('gladki',new THREE.SphereGeometry(.0030,9,7),e*.017,h*.15,z+.008,0,0,0,0xb98c52)}})}
/* n monet w sakiewce; ustaw(n) dokłada je albo wyjmuje */
export function sakiewka(n0){
  const G=new THREE.Group();let n=-1,w=null,wk='',I=null;const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=V(),_s=V(1,1,1),_k=new THREE.Color();
  metal??=new THREE.MeshStandardMaterial({color:0xffffff,metalness:.42,roughness:.36});
  /* złote, miedziane i srebrzyste, tak jak w prawdziwej garści drobnych */const KOL=[0xe3b64e,0xd6a53f,0xc08a48,0xe9c566,0xc9cbc6];
  function ustaw(ile){ile=max(0,floor(+ile||0));if(ile===n)return false;n=ile;const M=miara(n),k=M.R.toFixed(3)+M.h.toFixed(3);
    if(k!==wk){wk=k;if(w){G.remove(w);w.traverse(o=>o.geometry?.dispose())}w=worek(M);w.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.frustumCulled=false}});G.add(w)}
    const ile_=min(n,WIERZCH),od=n-ile_;if(!I){I=new THREE.InstancedMesh(brylaMonety(),metal,WIERZCH);I.castShadow=false;I.receiveShadow=true;I.frustumCulled=false;G.add(I)}
    for(let i=0;i<ile_;i++){const nr=od+i,L=floor(nr/M.per),j=nr%M.per,r=rng(900+nr*17),q=(M.R-RM*.92)*sqrt((j+.35)/M.per),a=j*2.39996+L*1.37+r()*.5,brzeg=q/M.R;
      /* na dnie leżą płasko, wyżej coraz bardziej niedbale, a te przy ścianie opierają się o nią */_e.set((r()-.5)*(L?.42:.10)-brzeg*cos(a)*(L?.16:0),r()*6,(r()-.5)*(L?.42:.10)+brzeg*sin(a)*(L?.16:0));_q.setFromEuler(_e);_p.set(sin(a)*q,.0060+L*GM*1.22+(j%3)*GM*.42+min(L,3)*.0011*(1-brzeg*brzeg),cos(a)*q);I.setMatrixAt(i,_m.compose(_p,_q,_s));I.setColorAt(i,_k.setHex(KOL[floor(r()*r()*4.99)]).multiplyScalar(.90+r()*.18))}
    I.count=ile_;I.visible=ile_>0;I.instanceMatrix.needsUpdate=true;if(I.instanceColor)I.instanceColor.needsUpdate=true;G.userData.h=M.h;G.userData.R=M.R;return true}
  ustaw(n0);return{G,ustaw,ile:()=>n,h:()=>G.userData.h,precz(){w?.traverse(o=>o.geometry?.dispose());I?.dispose();G.removeFromParent()}}}
export const SLOWA_MONEDERO=()=>[['el monedero','portmonetka, sakiewka na monety'],['la moneda','moneta'],['el dinero','pieniądze'],['contar','liczyć; opowiadać'],['estar lleno','być pełnym'],['estar vacío','być pustym']];
