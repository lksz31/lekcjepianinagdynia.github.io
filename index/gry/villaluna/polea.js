/* Haki z bloczkami przy strychach (życzenie OP: mieszkańcy mają ich czasem używać). Worek mąki u Paca i bela siana u Maríi wiszą wysoko, z dala
   od myszy i krowy. W niektóre dni rano ktoś opuszcza ładunek na podest, a wieczorem albo przed deszczem wciąga go z powrotem: ciągnie wolny
   koniec liny dłoń za dłonią, odważniki jadą w przeciwną stronę i równoważą ciężar, więc lina sama nie ucieka.
   Gdzie ładunek powinien być, wynika z dnia, godziny i pogody, więc każde urządzenie liczy to samo i nic nie trzeba przesyłać. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {HAKI} from './zapasy.js';
import {deszcz} from './lluvia.js';
import {POLEA} from './polea-dane.js';
const {V,scena,mix}=X,{sin,cos,min,max,abs,hypot,atan2,exp,PI}=Math;
const los=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
const GORA={paco:3.4,maria:2.2},PODEST=.12,V0=.27,ZASIEG={paco:.36,maria:.48},ST=.32,OKRES=ST/.6;   // ile liny wisi u góry; prędkość; jak daleko od liny się stoi; jak długi jest jeden chwyt
export function stworzPolea(G){
  const {npc,ja,LUDZIE,DZ,rzuca}=G,S=()=>G.S(),mow_={};let gotowe=false,kr=0;
  function buduj(){if(gotowe||!HAKI.paco)return;gotowe=true;for(const id in HAKI){const H=HAKI[id];H.k=atan2(H.m.elements[8],H.m.elements[10]);
      /* u góry i na dole: ile liny jest po stronie ładunku; po drugiej stronie tyle, żeby odważniki nie zeszły na wysokość głowy */
      H.dg=GORA[id];H.dd=.785-H.wys-(H.g+PODEST);H.L=H.dg+(H.wy+.36-1.85);H.p=0;H.v=0;H.r=0;H.cz=0;
      H.gr=new X.THREE.Group();H.m.decompose(H.gr.position,H.gr.quaternion,H.gr.scale);H.l=[H.lina(),H.lina(),H.lina()];H.gr.add(H.hak,H.lad,H.waga,H.zwoj,...H.l);scena.add(H.gr);
      /* stoi z boku liny, dalej od ładunku, przodem do niej */const Q=ZASIEG[id],a=id==='maria'?-1:1,sx=a*Q*.8,sz=H.zO-Q*.6,p=V(sx,0,sz).applyMatrix4(H.m),q=V(0,0,H.zO).applyMatrix4(H.m);H.st={x:p.x,z:p.z,k:atan2(q.x-p.x,q.z-p.z)};H.w=q;
      const i=LUDZIE[id].i,co=id==='paco'?['el saco','worek']:['la paca de heno','belę siana'];
      const zaj=(v,zd)=>({v,zd,k:[0,.75,Q],hak:1,r:(t,u)=>{const y=u.h*(id==='maria'?.55:.60);for(const n of [0,1]){/* dłoń jedzie z liną, puszcza ją i wraca do przodu ruchu */const f=(((H.r/OKRES+n*.5)%1)+1)%1,s=f<.6?f/.6:1-(f-.6)/.4,wraca=f<.6?0:sin((f-.6)/.4*PI);u.chwyt(n+1,(n?-1:1)*(.010+.07*wraca),y+ST/2-ST*s,Q-.02-.05*wraca)}return{poch:.04+.03*sin(H.r/OKRES*4*PI)}}});
      H.zaj=[zaj(['subir','wciągać do góry'],[`${i} está subiendo ${co[0]}.`,`${i} wciąga ${co[1]}.`]),zaj(['bajar','opuszczać'],[`${i} está bajando ${co[0]}.`,`${i} opuszcza ${co[1]}.`])];uloz(H)}}
  function uloz(H){const s=H.p,d=mix(H.dg,H.dd,s),o=H.L-d,t=.88-o-.52,kon=H.g+.03;H.hak.position.set(0,.785-d,H.zH);H.lad.position.set(0,.785-d,H.zH);H.lad.rotation.y=.03*sin(H.r*2.1);H.waga.position.set(0,.88-o,H.zO);
    const li=(l,y0,y1,z)=>{l.position.set(0,y0,z);l.scale.set(1,max(.01,y0-y1),1)};li(H.l[0],.88,.90-d,H.zH);li(H.l[1],.88,.88-o,H.zO);li(H.l[2],t,kon,H.zO);H.zwoj.position.set(0,H.g,H.zO);H.zwoj.scale.set(1,1.5-s*.9,1);
    const z=(c,y,zz)=>{c.p.set(0,y,zz).applyMatrix4(H.m);c.q?.copy(c.p)};z(H.zn.lina,.88-d*.5,H.zH);z(H.zn.hak,.825-d,H.zH);z(H.zn.waga,.88-o-.3,H.zO);z(H.zn.lad,.785-d-(H.id==='paco'?.48:.42),H.zH)}
  /* 1: ładunek stoi na dole, 0: wisi u góry */
  const mokro=C=>{const d=deszcz(C.dz,C.h);return d.pada>.03||d.idzie!=null&&d.idzie<1.4};
  function cel(id,C){/* María do południa rozwozi mleko, a przed wieczorem doi */const M=id==='maria',od=(M?13.3:9.6)+los(id,C.dz,'od')*(M?.6:1.4),do_=(M?16.1:16.6)+los(id,C.dz,'do')*(M?.6:1.2);return los(id,C.dz,'polea')<.6&&C.h>=od&&C.h<do_&&!mokro(C)?1:0}
  const teraz=()=>({dz:S().dz,h:S().h});
  function plan(id,C){const H=HAKI[id];if(!gotowe||!H||C.proba||C.h<7.6||C.h>20)return null;const c=cel(id,C);if(H.p===c&&!H.cz)return null;return{...H.st,zaj:H.zaj[H.p===c?H.ost:c],dokl:1}}
  function tyk(dt){buduj();if(!gotowe)return;const C=teraz();kr+=dt;
    for(const id in HAKI){const H=HAKI[id],q=npc[id],c=cel(id,C),n=q?H.zaj.indexOf(q.zaj):-1,trzyma=n>=0&&(q.zajS||0)>.9&&hypot(q.x-H.st.x,q.z-H.st.z)<.08&&abs(atan2(sin(q.k-H.st.k),cos(q.k-H.st.k)))<.12;
      if(H.cz){H.cz=max(0,H.cz-dt);if(n<0)H.cz=0}
      const dr=H.dd-H.dg,zost=abs((n<0?H.p:n)-H.p)*dr,idzie=trzyma&&!H.cz&&zost>0;H.v=idzie?min(V0,H.v+dt*.4,.05+zost*1.2):max(0,H.v-dt*1.5);
      if(idzie){if(!H.zac){H.zac=1;mow(id,n,q)}const k=min(zost,H.v*dt);H.p+=(n?1:-1)*k/dr;H.r+=(n?-1:1)*k;if((H.skr=(H.skr||0)-k)<0){H.skr=.62;const o=hypot(ja.x-H.w.x,ja.z-H.w.z);if(o<13&&!ja.jask)DZ.skrzyp(max(.05,.42-o/32))}
        if(zost-k<.0005){H.p=n;H.ost=n;H.cz=.6;H.zac=0}uloz(H)}}
    if(kr>4){kr=0;nadrob(C)}}
  /* gdy nikt nie patrzy, a pora dawno minęła (sen, zajęty mieszkaniec), ładunek jest tam, gdzie powinien */
  function nadrob(C,od){for(const id in HAKI){const H=HAKI[id],c=cel(id,C);if(H.p===c){H.sp=null;continue}if(!od){const T=C.dz*24+C.h;H.sp??=T;const blisko=G.ludzie().some(o=>hypot(o.x-H.w.x,o.z-H.w.z)<45);if(H.sp<=T&&T-H.sp<1.3||blisko||npc[id]?.zaj?.hak)continue}H.p=c;H.sp=null;H.zac=0;H.cz=0;uloz(H)}}
  function mow(id,n,q){const C=teraz(),k=id+C.dz+n;if(mow_[k]||hypot(q.x-ja.x,q.z-ja.z)>9||G.otwarte())return;mow_[k]=1;rzuca(id,...POLEA[id][n?'baja':mokro(C)?'lluvia':'sube'])}
  return{plan,tyk,ustaw(){buduj();if(gotowe)nadrob(teraz(),1)},cel,HAKI,
    opcje:id=>POLEA[id]?[{es:'¿Para qué usas la polea?',pl:'Do czego używasz bloczka?',f:()=>G.mow(id,...POLEA[id].para)}]:[]}}
