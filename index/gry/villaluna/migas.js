/* Okruchy dla zwierząt (życzenie OP): Paco rzuca wczorajszy chleb gołębiom na placu, Inés kaczkom z brzegu jeziora.
   Kto i kiedy, wynika z dnia i godziny; okruchy lecą z łapy, na wodzie pływają, a znikają, gdy ptak je zje.
   Kto stoi obok, może dotknąć chleba i rzucić swój kawałek (czynność `mig`: tylko wiadomość, bez stanu).
   Ptaki podchodzą same: kaczki przez `karma` w patos.js, gołębie przez `plac()` (palomas.js). */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {chleb} from './pan.js';
import {KRAS} from './kras.js';
import {karma} from './patos.js';
const {THREE,V,scena,kl,mix,gl}=X,{sin,cos,PI,abs,min,max,hypot,atan2}=Math;
/* dni: parzyste albo nieparzyste; x, z: gdzie stoi; c: gdzie spadają okruchy; r: jak szeroko */
export const KARMI={
  paco:{r2:0,od:12.1,do:13.0,x:6.15,z:7.25,c:[4.7,5.3],r:1.0,co:'las palomas',plpl:'gołębiom'},
  ines:{r2:1,od:12.2,do:13.55,x:30.5,z:70.2,c:[29.0,72.55],r:.55,woda:1,v:2.5,co:'los patos',plpl:'kaczkom'}};
const DAJE={paco:['Toma, echa tú también. El pan de ayer es para ellas.','Masz, rzuć i ty. Wczorajszy chleb jest dla nich.'],
  ines:['Toma un trozo. Poco, que mucho pan no les sienta bien.','Weź kawałek. Mały, bo dużo chleba im szkodzi.']};
const ILE={paco:['Un día sí y un día no. El pan que sobra es para ellas.','Co drugi dzień. Chleb, który zostaje, jest dla nich.'],
  ines:['Los días que puedo. Los patos nunca preguntan si hay correo.','Kiedy tylko mogę. Kaczki nigdy nie pytają, czy jest poczta.']};
const OKRES=2.9,RZUT=.60;
export function stworzMigas({npc,ja,P,osoby,S,nr,zrob,mow,rzuca,poznaj,zapisz,deszcz,krag,lubGo}){
  const N=48,L=Array(N).fill(null),o=new THREE.Object3D(),NIC=new THREE.Matrix4().makeScale(0,0,0);let M=null,n=0,zywe=0,T=0,moj=-9,_=V();
  const wOkno=(id,dz,h)=>{const K=KARMI[id];if(!K||((dz%2)+2)%2!==K.r2||h<K.od||h>=K.do)return false;const d=deszcz(dz,h);return!d.pada&&!(d.idzie!==null&&d.idzie<.5)};
  const rzuca_=id=>{const q=npc[id];return!!q&&q.zaj===ZAJ[id]&&q.jest&&(q.zajS||0)>.5};
  const poziom=(K,x,z)=>K.woda?KRAS.woda+.006:W.grunt(x,z)+.008;
  function garsc(K,p,ile){if(!M){M=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.013,0).scale(1.25,.8,1),new THREE.MeshStandardMaterial({color:0xe6c78c,roughness:.95}),N);M.frustumCulled=false;M.castShadow=false;for(let i=0;i<N;i++)M.setMatrixAt(i,NIC);scena.add(M)}
    for(let i=0;i<ile;i++){const a=Math.random()*6.283,r=K.r*Math.sqrt(Math.random()),x=K.c[0]+sin(a)*r,z=K.c[1]+cos(a)*r;L[n]={x0:p.x,y0:p.y,z0:p.z,x,z,y:poziom(K,x,z),t:-.03*i,T:.62+Math.random()*.25,s:.6+Math.random()*.8,K,do:9+Math.random()*7};n=(n+1)%N}zywe=1;M.visible=true}
  /* bochenek w lewej łapie, prawa urywa kawałek i rzuca szerokim łukiem */
  const ZAJ={};for(const id in KARMI){const K=KARMI[id],imie=id==='paco'?'Paco':'Inés';let f0=0;
    ZAJ[id]={v:['echar migas','rzucać okruchy'],zd:[`${imie} está echando migas a ${co(K)}.`,`${imie} rzuca okruchy ${K.plpl}.`],k:[.10,.60,.46],
      rz:{pan(){chleb('pan',0,-.05,0,0,.82)},trozo(){X.daj('kolor',new THREE.DodecahedronGeometry(.030,0),0,0,0,0,0,0,0xf0dcae)}},
      r(t,u){const f=(t/OKRES)%1,h=u.h,rwie=f<.30?sin(f/.30*PI*3)*.5+.5:0,zam=gl(.36,.54,f)*(1-gl(.56,.66,f)),rz=gl(.55,.64,f)*(1-gl(.74,.94,f));
        u.pan.position.set(.10,h*.49,.40);u.pan.rotation.set(-.15,.9,.10);u.chwyt(1,.02,-.035,.045,u.pan);
        const x=mix(.02-.05*rwie,-.27,max(zam,rz)),y=h*.52+h*.16*zam+h*.20*rz,z=.36-.24*zam+.24*rz;u.trozo.position.set(x,y+.02,z+.03);u.trozo.visible=f>.22&&f<RZUT;u.chwyt(2,x,y,z);
        if(f0<RZUT&&f>=RZUT&&f-f0<.3){u.trozo.getWorldPosition(_);garsc(K,_,6)}f0=f;return{l:-1.1,p:-1.2,poch:.05+.07*rz,obr:.14-.05*zam*4+.10*rz}}}}
  function plan(id,C){const K=KARMI[id];if(!K||!wOkno(id,C.dz,C.h))return null;return{x:K.x,z:K.z,k:atan2(K.c[0]-K.x,K.c[1]-K.z),y:0,v:K.v,pilne:1,dokl:1,zaj:ZAJ[id]}}
  /* najbliższy okruch, który już leży; ptak, który przy nim stoi, zjada go */
  const okruch=(woda,x,z,r)=>{let b=null,d=r;for(const q of L)if(q&&q.t>=q.T&&!!q.K.woda===woda){const e=hypot(q.x-x,q.z-z);if(e<d){d=e;b=q}}return b},zjedz=q=>{q.t=1e9};
  const K0={paco:0,ines:0};
  function tyk(dt){T+=dt;for(const id in KARMI)K0[id]=rzuca_(id)?T:K0[id];
    const w=KARMI.ines,sa=T-K0.ines<7&&K0.ines>0;karma.jest=sa?karma.jest||{x:w.c[0],z:w.c[1],k:atan2(w.c[0]-w.x,w.c[1]-w.z),okruch:(x,z,r)=>okruch(true,x,z,r),zjedz}:null;
    if(!zywe)return;zywe=0;for(let i=0;i<N;i++){const q=L[i];if(!q)continue;q.t+=dt;if(q.t>q.T+q.do){L[i]=null;M.setMatrixAt(i,NIC);zywe=1;continue}zywe=1;const u=kl(q.t/q.T,0,1),l=q.t>=q.T;if(l&&!q.sp){q.sp=1;if(q.K.woda&&i%3===0)krag(q.x,q.z,.30)}
        o.position.set(mix(q.x0,q.x,u),mix(q.y0,q.y,u)+2.2*u*(1-u)+(l&&q.K.woda?.006*sin(T*2.1+i):0),mix(q.z0,q.z,u));o.rotation.set(l?i:q.t*9,i*2,l?0:q.t*7);o.scale.setScalar(q.t<0?0:q.s*(1-gl(q.do-1,q.do,q.t-q.T)));o.updateMatrix();M.setMatrixAt(i,o.matrix)}
    M.instanceMatrix.needsUpdate=true;if(!L.some(q=>q)){zywe=0;M.visible=false}}
  /* rzut osoby grającej: łapa idzie do przodu i w górę */
  function dlonie(){const t=T-moj;if(t<0||t>.95)return null;const s=sin(ja.k),c=cos(ja.k),z=gl(0,.30,t)*(1-gl(.34,.48,t)),r=gl(.34,.50,t)*(1-gl(.62,.95,t)),g=X.kam.position,D=(b,y,f)=>V(g.x-c*b+s*f,g.y+y,g.z+s*b+c*f);return[D(-.24,-.52,.34),D(.24,-.44+.16*z+.24*r,.36-.10*z+.26*r)]}
  function rzuc(id){if(T-moj<1.1)return;moj=T;const py=P.mig??={},dz=S().dz;poznaj('la miga','okruch',null,true);setTimeout(()=>zrob('mig',{id}),420);if(py[id]!==dz){py[id]=dz;lubGo(id,.3);zapisz();rzuca(id,...DAJE[id])}}
  return{plan,tyk,dlonie,ZAJ,
    /* czy na placu ktoś właśnie karmi gołębie */plac:()=>T-K0.paco<4&&K0.paco>0,poraPlacu:(dz,h)=>wOkno('paco',dz,h),okruch,zjedz,
    wiesc(d){const K=KARMI[d.id],q=d.kto===nr()?ja:osoby[d.kto];if(!K||!q)return;const s=sin(q.k),c=cos(q.k),y=q===ja?X.kam.position.y-.12:q.y+.95;if(hypot(q.x-K.c[0],q.z-K.c[1])<9)garsc(K,V(q.x+s*.6-c*.2,y,q.z+c*.6+s*.2),5)},
    regula:(kto,d)=>KARMI[d.id]?{mig:{id:d.id,kto}}:null,
    oferty(daje,patrzy,of,wn){if(wn)return;for(const id in KARMI)if(rzuca_(id)){const q=npc[id],K=KARMI[id];if(hypot(q.x-ja.x,q.z-ja.z)>3.2)continue;const s=sin(q.k),c=cos(q.k),x=q.x+.10*c+.40*s,z=q.z-.10*s+.40*c;daje(patrzy(x,q.y+q.h*.47,z,3.2,.20,[.16,.14,.16])*1.05,()=>of('el pan duro','czerstwy chleb','Coge un trozo y échalo',()=>rzuc(id)))}},
    opcje(id){const K=KARMI[id],py=P.mig??={};return K&&rzuca_(id)&&py['p'+id]!==S().dz?[{es:'¿Siempre les echas pan?',pl:'Zawsze rzucasz im chleb?',f:()=>{py['p'+id]=S().dz;zapisz();mow(id,...ILE[id])}}]:[]},
    cele(){const l=[];for(const id in KARMI)if(rzuca_(id)){const q=npc[id],s=sin(q.k),c=cos(q.k);l.push({es:'el pan duro',pl:'czerstwy chleb',p:V(q.x+.10*c+.40*s,q.y+q.h*.47,q.z-.10*s+.40*c),r:.13,zyje:1,dal:16})}let m=null;for(const q of L)if(q&&q.t>=q.T&&q.t<1e8&&hypot(q.x-ja.x,q.z-ja.z)<7){m=q;break}if(m)l.push({es:'la miga',pl:'okruch',p:V(m.x,m.y+.01,m.z),r:.04,dal:7,drobne:1});return l},
    stan:()=>({ok:L.filter(q=>q).length,karma:!!karma.jest,K0:{...K0},T})}}
const co=K=>K.co;
export const SLOWA_MIGAS=()=>[['la miga','okruch'],['echar migas','rzucać okruchy'],['el pan duro','czerstwy chleb']];
