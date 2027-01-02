/* Świece Luz. Knoty wiszą na kiju opartym na stojaku obok kotła; Luz bierze kij, obraca go nad kocioł, zanurza knoty w wosku, podnosi, czeka,
   aż skapie, i odkłada. Z każdym zanurzeniem świece są grubsze, na noc zostają na stojaku, a rano leżą gotowe na stole do sprzedania.
   Zapas liczy gospodarz: S.velas = {dz, r: czy dzisiejsza porcja już leży na stole, n: ile leży, d: {kto: ile świec ma w domu}, u: kto dziś kupił}.
   Kto pali świece (velas-dane.js), ma w domu świecznik: wieczorem świeca się skraca, a kiedy zostaje ogarek, idzie się do Luz po nowe
   (spotkania z charla.js; płacą jak przy innych zakupach). Świecę można kupić, wziąć do łapy i zapalić (enmano.js). */
import * as X from './silnik.js';
import {MIEJSCE,WOSK} from './obejscia.js';
import {SWIECE} from './izby.js';
import {graj} from './nagrania.js';
import {cenaDla} from './handel.js';
import {ILE,ODSTEP,RANO,KONIEC,ZANURZEN,NAJWIECEJ,PRACA_LUZ,PALI,NA_START,KUPUJA,DLA_CIEBIE,BRAK,BEZ_MONET,PYTANIA_V} from './velas-dane.js';
const {THREE,V,daj,walec,klocek,toczony,macierz,grupa,kl,gl,mix,scena,cele}=X,{sin,cos,PI,max,min,floor,hypot,abs,exp}=Math;
/* 0 – same knoty, 1 – gotowa świeca */
export const grubosc=h=>h<RANO?1:min(1,floor((h-RANO)/(KONIEC-RANO)*ZANURZEN)/ZANURZEN);
const BARWY=[0xf6ecd2,0xf3e2bc,0xf6ecd2,0xf0d9a4,0xf6ecd2,0xf3e2bc];
/* świeca maczana: wąska u góry, z kroplą na dole; początek układu tam, gdzie knot wisi na kiju */
const profil=toczony([[0,-.272],[.0060,-.270],[.0135,-.255],[.0142,-.225],[.0136,-.160],[.0118,-.115],[.0060,-.096],[0,-.094]],14);
const swieca=k=>daj('kolor',profil.clone(),0,0,0,0,0,0,k);
const DL=.90,PRZES=-.04;/* długość kija; świece wiszą bliżej tego końca, który się trzyma */
function kijZeSwiecami(){const g=new THREE.Group(),wosk=[],x=i=>(i-(ILE-1)/2)*ODSTEP+PRZES;
  g.add(grupa(()=>{daj('drewno',walec(.0105,.0125,DL,10).rotateZ(PI/2),0,0,0,0,0,0,0xb98a5a);for(let i=0;i<ILE;i++){daj('kolor',walec(.0014,.0014,.255,5),x(i),-.134,0,0,0,0,0xd8ccb0);daj('kolor',new THREE.TorusGeometry(.0135,.0016,5,14).rotateY(PI/2),x(i),0,0,0,0,0,0xd8ccb0)}}));
  for(let i=0;i<ILE;i++){const q=grupa(()=>swieca(BARWY[i]));q.position.x=x(i);g.add(q);wosk.push(q)}
  g.grub=u=>{for(const q of wosk){q.visible=u>.02;const s=.24+.76*u;q.scale.set(s,1,s)}};return g}
/* ---------- świeca do łapy: początek układu w miejscu chwytu ---------- */
let mPl=null,mPs=null;const plomienG=()=>toczony([[0,0],[.0042,.004],[.0052,.011],[.0036,.022],[.0014,.032],[0,.037]],12);
export function swiecaWLapie(){const G=new THREE.Group(),c=grupa(()=>daj('kolor',toczony([[0,0],[.0125,.001],[.0140,.012],[.0136,.090],[.0126,.170],[.0100,.183],[.0040,.186],[0,.184]],18),0,0,0,0,0,0,0xf6ecd2)),k=grupa(()=>daj('kolor',walec(.0013,.0013,.016,5),0,.007,0,0,.12,0,0x2a2420));
  mPl??=new THREE.MeshBasicMaterial({color:0xffc35a,transparent:true,opacity:.92,depthWrite:false,toneMapped:false});mPs??=new THREE.MeshBasicMaterial({color:0xfff3cf,toneMapped:false});
  const p=new THREE.Mesh(plomienG(),mPl),s=new THREE.Mesh(plomienG().scale(.5,.62,.5),mPs),gora=new THREE.Group();s.position.y=.003;p.position.y=s.position.y+.006;s.position.y=.010;gora.add(k,p,s);G.add(c,gora);c.position.y=-.045;/* wosk przy płomieniu prześwieca */const wosk=new THREE.MeshStandardMaterial({color:0xf6ecd2,roughness:.55,emissive:0xff8a30,emissiveIntensity:0});c.traverse(m=>{if(m.isMesh)m.material=wosk});G.traverse(m=>{if(m.isMesh){m.frustumCulled=false;m.castShadow=false}});
  G.ustaw=(u,pali,t,wiatr=0)=>{const l=.20+.80*u;c.scale.y=l;gora.position.y=-.045+.184*l;p.visible=s.visible=!!pali;wosk.emissiveIntensity=pali?.42:0;if(pali){const d=1+.10*sin(t*13)+.07*sin(t*23+1);for(const q of [p,s]){q.scale.set(1,d,1);q.rotation.set(.10*sin(t*5)+wiatr*.5,0,.12*sin(t*7.3)+wiatr*.35)}}return G.g=gora.position.y+.03};return G}
export function stworzVelas({npc,ja,P,S,zapisz,poznaj,mow,zrob,powiedz,rozglos,doSiebie,DZ,corro,handel,charla,wLapie}){
  let g=null,kij=null,stol=null,krople=null,pok=-1,faza=0,byl=-9,w=0,spada=9,teraz=0;const kropla=[],dom=[];
  /* kij: koniec, który się trzyma (x,y,z), i obrót: 0 – na stojaku wzdłuż x, 1 – nad kotłem, wzdłuż z */
  const STOJ={x:.50,y:.872,z:.35},KOC={x:0,y:.845,z:.19},poza=c=>{const s=(a,b)=>gl(a,b,c),o=s(.12,.26)-s(.82,.95),d=s(.30,.41)-s(.52,.67);return{o,x:mix(STOJ.x,KOC.x,o),y:mix(STOJ.y,KOC.y,o)+.20*o*(1-o)-.285*d,z:mix(STOJ.z,KOC.z,o),chw:s(.03,.10)-s(.96,.995),d}};
  const punkt=(p,s)=>{const a=p.o*PI/2;return[p.x+cos(a)*s,p.y,p.z+sin(a)*s]};let P0=poza(0);
  const CYKL=9.5,Z={m:'luz3',v:['mojar','moczyć, zanurzać'],zd:['Maga Luz está mojando las mechas en la cera.','Maga Luz zanurza knoty w wosku.'],k:[0,.70,.60],rz:{},
    r(t,u){const d=t-byl;byl=t;if(d<0||d>.4){faza=0}else{const a=faza%1;faza+=d/CYKL;const b=faza%1,mija=x=>a<x&&b>=x;
        /* nowa porcja: rano, zanim kij pierwszy raz ruszy ze stojaka, gotowe świece są już zdjęte */
        if(mija(.02)&&grubosc(S().h)<.3&&pok>.6)pok=0;
        if(mija(.45)){pok=min(1,max(grubosc(S().h),pok+1/ZANURZEN));slych('kropla',.10,.7)}if(mija(.56)){spada=0;slych('kropla',.12,1)}if(mija(.10))slych('stuk',.05,1.5)}
      const p=P0=poza(faza%1),ob=.10*(1-p.o),L=(x,y,z)=>[x*cos(ob)-z*sin(ob),y,x*sin(ob)+z*cos(ob)],A=punkt(p,.045),B=punkt(p,.19),k=gl(.35,.85,p.o),m=(a,b,q)=>a.map((v,i)=>mix(v,b[i],q));
      u.chwyt(1,...L(...m([.19,.50,.30],A,p.chw)));u.chwyt(2,...L(...m([-.18,.48,.26],B,k)));return{obr:ob,poch:.04+.05*p.d}}};
  const slych=(n,g_,v)=>{const d=hypot(ja.x-c0.x,ja.z-c0.z);if(d<11&&!ja.jask)graj(n,g_*(1-d/12),{v:v*(.94+Math.random()*.12)})};const c0=V();
  const Swi=()=>S().velas,ile=()=>Swi()?.n??8;
  function postaw(){if(!WOSK.m)return;g=new THREE.Group();g.applyMatrix4(WOSK.m);scena.add(g);c0.set(0,0,.5).applyMatrix4(WOSK.m);kij=kijZeSwiecami();g.add(kij);
    /* gotowe świece leżą na stole w dwóch warstwach */
    const jedna=grupa(()=>{w_(macierz(0,0,0,0,PI/2,0),()=>{swieca(0xf6ecd2);daj('kolor',walec(.0013,.0013,.03,5),0,-.085,0,0,0,0,0xd8ccb0)})});stol=new THREE.Group();stol.position.set(-.95,.45,.35);g.add(stol);
    for(const m of jedna.children){const i=new THREE.InstancedMesh(m.geometry,m.material,NAJWIECEJ);i.castShadow=i.receiveShadow=true;const M=new THREE.Matrix4(),e=new THREE.Euler(),q=new THREE.Quaternion();for(let j=0;j<NAJWIECEJ;j++){const r=j<8?0:1,k=r?j-8:j;q.setFromEuler(e.set(0,(k%2?PI:0)+.05*sin(j*7.3),0));const od=k%2?-.183:.183;M.compose(V(-.055+k*.0335+r*.017,.0145+r*.0245,od+.012*sin(j*5.1)),q,V(1,1,1));i.setMatrixAt(j,M)}i.frustumCulled=false;stol.add(i)}
    krople=new THREE.InstancedMesh(new THREE.SphereGeometry(.0045,8,6).scale(1,1.5,1),new THREE.MeshStandardMaterial({color:0xf3e2bc,roughness:.35}),ILE);krople.frustumCulled=false;krople.count=0;g.add(krople);
    kij.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});
    const s=(es,pl,x,y,z,r,o={})=>cele.push({es,pl,p:V(x,y,z).applyMatrix4(WOSK.m),r,dal:9,...o});s('las velas','świece',-.85,.48,.35,.14,{gdy:()=>ile()>0});s('el palo','kij',.62,.88,.35,.07,{gdy:()=>!w});s('la mecha','knot',1.05,.72,.35,.12,{gdy:()=>!w&&pok<.2})}
  const w_=X.w;
  /* świeczniki w domach (izby.js): wosk, knot i płomyk w kolorze lampy tego domu, więc gaśnie razem z nią */
  function swieczniki(){while(dom.length<SWIECE.length){const q=SWIECE[dom.length],G=new THREE.Group();G.applyMatrix4(q.m);const a=grupa(()=>daj('kolor',walec(.019,.021,1,14),0,.5,0,0,0,0,q.k)),b=grupa(()=>daj('kolor',walec(.0022,.0022,.02,5),0,.008,0,0,0,0,0x2a2420)),c=grupa(()=>daj(q.zar,new THREE.SphereGeometry(.012,12,10).scale(1,2,1),0,.032,0)),sp=grupa(()=>daj('kolor',toczony([[.021,0],[.030,.003],[.027,.007],[.021,.008]],14),0,0,0,0,0,0,q.k));G.add(a,b,c,sp);q.D.gr.add(G);dom.push({q,a,b,c,u:-1})}
    const h=S().h;for(const o of dom){const z=stanDomu(o.q.wl,h);if(abs(z-o.u)<.004)continue;o.u=z;const l=max(.006,o.q.h*z);o.a.scale.y=l;o.b.position.y=o.c.position.y=l;o.c.visible=z>.03}}
  /* jak długa jest teraz świeca w domu: pali się od 20:30 do 23:30 */
  function stanDomu(id,h){const d=Swi()?.d?.[id]??NA_START[id]??1,z=max(0,d-(PALI[id]||0)*kl((h-20.5)/3,0,1));return z<.02?0:z%1<.02?1:z%1}
  /* ---------- gospodarz ---------- */
  function host(){const s=S();let v=s.velas;if(!v||typeof v!=='object'||!v.d){v=s.velas={dz:s.dz,r:s.h>=RANO?1:0,n:8,d:{...NA_START},u:[]};rozglos()}
    if(v.dz!==s.dz){const n=min(6,max(1,s.dz-v.dz));v.dz=s.dz;v.r=0;v.u=[];for(const id in PALI){v.d[id]=max(0,(v.d[id]??1)-PALI[id]*n);/* kto nie zdążył kupić, bo noc minęła we śnie, i tak nie siedzi po ciemku */if(v.d[id]<.05&&v.n>=KUPUJA&&n>1){v.d[id]+=KUPUJA;v.n-=KUPUJA}}rozglos()}
    if(!v.r&&s.h>=RANO){v.r=1;v.n=min(NAJWIECEJ,v.n+ILE);rozglos()}
    for(const e of charla.zakupy()){if(e.sp!=='luz'||v.u.includes(e.kto))continue;v.u.push(e.kto);v.n=max(0,v.n-KUPUJA);if(e.kto in PALI)v.d[e.kto]=min(9,(v.d[e.kto]||0)+KUPUJA);rozglos()}}
  const cena=kto=>cenaDla(1,corro.poziom('luz',kto));
  function kup(){const q=npc.luz;if(!q||q.jest===false||hypot(q.x-c0.x,q.z-c0.z)>9)return doSiebie('Luz no está. Volveré luego.');if(ile()<1)return mow('luz',...BRAK);const c=cena();if(P.monety<c)return mow('luz',...BEZ_MONET);P.monety-=c;zapisz();DZ.moneta();zrob('vela',{c})}
  return{Z,host,stanDomu,ile,kup,
    regula(kto,d){const v=Swi(),c=max(1,min(9,floor(d?.c)||1));if(!v||!(v.n>0))return void powiedz(kto,{vela:0,c});v.n--;handel().zKasy('luz',-c);powiedz(kto,{vela:1});return true},
    wiesc(d){if(!d.vela){P.monety+=d.c||1;zapisz();return mow('luz',...BRAK)}P.plecak.vela=(P.plecak.vela||0)+1;zapisz();DZ.wez();poznaj('la vela','świeca',null,true);const s=corro.poziom('luz');mow('luz',...DLA_CIEBIE[s<0?0:s>0?2:1])},
    plan(id,C){if(id!=='luz'||!MIEJSCE.luz3||!PRACA_LUZ.some(([a,b])=>C.h>=a&&C.h<b))return null;const m=MIEJSCE.luz3;return{x:m.x,z:m.z,k:m.k,pilne:1,dokl:1,zaj:Z}},
    opcje(id){if(id!=='luz')return[];const o=[],d=P.velD??={};if(d.dz!==S().dz){d.dz=S().dz;d.p=[]}/* świece leżą na stole: kto spotka Luz gdzie indziej, tylko z nią rozmawia */if(ile()>0&&P.monety>0&&npc.luz&&hypot(npc.luz.x-c0.x,npc.luz.z-c0.z)<=9)o.push({es:'¿Me vendes una vela?',pl:'Sprzedasz mi świecę?',f:kup});for(const q of PYTANIA_V)if(!d.p.includes(q.id)){o.push({es:q.es,pl:q.pl,f:()=>{d.p.push(q.id);zapisz();mow('luz',...q.odp)}});break}return o},
    oferty(daje,patrzy,of){if(!g||ile()<1||hypot(ja.x-c0.x,ja.z-c0.z)>6)return;const p=V(-.85,.48,.35).applyMatrix4(WOSK.m),a=patrzy(p.x,p.y,p.z,2.9,.32,[.16,.05,.11]);patrzy.p=[p.x,p.y+.16,p.z];daje(a*1.03,()=>of('la vela','świeca',`Compra una vela (${cena()})`,kup))},
    /* światło zapalonej świecy w łapie: zwykły punkt z puli lamp */
    punkty(noc){return wLapie().map(([x,y,z])=>[V(x,y,z),mix(.4,3.7,noc)*(1+.05*sin(teraz*11)+.04*sin(teraz*17)),0xffb45a,8])},
    tyk(dt,t){teraz=t;if(!g){postaw();if(!g)return}const D=hypot(ja.x-c0.x,ja.z-c0.z);swieczniki();g.visible=D<70&&!ja.jask;if(!g.visible){pok=grubosc(S().h);return}
      const cel=grubosc(S().h),q=npc.luz,pracuje=q?.zaj===Z&&q.zajS>.5&&q.jest!==false;w=pracuje&&P0.chw>.5?1:0;if(pok<0||D>17)pok=cel;
      /* gdy przerwie w pół drogi, kij wraca na stojak */if(!pracuje&&(P0.o>0||P0.d>0)){const e=exp(-dt*4);P0={...P0,o:P0.o*e<.004?0:P0.o*e,d:0,x:mix(STOJ.x,P0.x,e),y:mix(STOJ.y,P0.y,e),z:mix(STOJ.z,P0.z,e)};if(!P0.o)P0=poza(0)}
      const [x,y,z]=punkt(P0,DL/2);kij.position.set(x,y,z);kij.rotation.y=-P0.o*PI/2;kij.grub(pok);for(const i of stol.children){i.count=min(NAJWIECEJ,ile());i.visible=i.count>0}
      /* wosk skapuje z powrotem do kotła */spada+=dt;if(spada<2.4&&P0.o>.98){const M=new THREE.Matrix4();let n=0;for(let i=0;i<ILE;i++){const u=(spada-i*.13)%.8/.8;if(spada<i*.13)continue;const zz=KOC.z+DL/2+(i-(ILE-1)/2)*ODSTEP+PRZES,y0=P0.y-.274,y1=.462;if(y0-.45*u*u*.6<y1)continue;M.makeTranslation(0,y0-.45*u*u*.6,zz);krople.setMatrixAt(n++,M)}krople.count=n;krople.visible=n>0;krople.instanceMatrix.needsUpdate=true}else krople.visible=false},
    stan:()=>({pok,faza,P0,w,...Swi(),dom:dom.map(o=>[o.q.wl,+o.u.toFixed(2)]),c0:g&&c0.toArray()})}}
