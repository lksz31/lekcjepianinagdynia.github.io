/* Haki z bloczkami przy strychach (życzenie OP: mieszkańcy mają ich czasem używać). Worek mąki u Paca i bela siana u Maríi wiszą wysoko, z dala
   od myszy i krowy. W niektóre dni rano ktoś opuszcza ładunek na podest, a wieczorem albo przed deszczem wciąga go z powrotem: ciągnie wolny
   koniec liny dłoń za dłonią, odważniki jadą w przeciwną stronę i równoważą ciężar, więc lina sama nie ucieka.
   Gdzie ładunek powinien być, wynika z dnia, godziny i pogody (cel), więc każde urządzenie liczy to samo. Osoba grająca też może ciągnąć linę:
   jej wybór idzie przez gospodarza gry do S.pol[dom] i obowiązuje, dopóki pora dnia albo deszcz nie zmienią celu. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {HAKI,LADUNKI} from './zapasy.js';
import {deszcz} from './lluvia.js';
import {POLEA} from './polea-dane.js';
const {V,scena,mix}=X,{sin,cos,min,max,abs,hypot,atan2,exp,PI}=Math;
const los=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
const GORA={paco:3.4},BOKI={maria:-1},PODEST=.12,V0=.27,ZASIEG={maria:.48},ST=.32,OKRES=ST/.6;   // ile liny wisi u góry; prędkość; jak daleko od liny się stoi; jak długi jest jeden chwyt
export function stworzPolea(G){
  const {npc,ja,LUDZIE,DZ,rzuca,P,osoby,poznaj,zrob}=G,S=()=>G.S(),mow_={};let gotowe=false,kr=0;
  function buduj(){if(gotowe||!HAKI.paco)return;gotowe=true;for(const id in HAKI){const H=HAKI[id];H.k=atan2(H.m.elements[8],H.m.elements[10]);
      /* u góry i na dole: ile liny jest po stronie ładunku; po drugiej stronie tyle, żeby odważniki nie zeszły na wysokość głowy */
      H.dd=.785-H.wys-(H.g+PODEST);const od=.36-H.g-1.85;H.dg=max(GORA[id]||min(-H.g-1,2.2),H.dd-od+.22);H.L=H.dg+od;H.p=0;H.v=0;H.r=0;H.cz=0;
      H.gr=new X.THREE.Group();H.m.decompose(H.gr.position,H.gr.quaternion,H.gr.scale);H.l=[H.lina(),H.lina(),H.lina()];H.gr.add(H.hak,H.lad,H.waga,H.zwoj,...H.l);scena.add(H.gr);
      /* stoi z boku liny, dalej od ładunku, przodem do niej */const Q=ZASIEG[id]||.38,a=BOKI[id]||1,sx=a*Q*.8,sz=H.zO-Q*.6,p=V(sx,0,sz).applyMatrix4(H.m),q=V(0,0,H.zO).applyMatrix4(H.m);H.st={x:p.x,z:p.z,k:atan2(q.x-p.x,q.z-p.z)};H.w=q;
      const i=LUDZIE[id].i,co=[LADUNKI[id][0],LADUNKI[id][2]];
      const zaj=(v,zd)=>({v,zd,k:[0,.75,Q],hak:1,r:(t,u)=>{const y=u.h*(id==='maria'?.55:.60);for(const n of [0,1]){/* dłoń jedzie z liną, puszcza ją i wraca do przodu ruchu */const f=(((H.r/OKRES+n*.5)%1)+1)%1,s=f<.6?f/.6:1-(f-.6)/.4,wraca=f<.6?0:sin((f-.6)/.4*PI);u.chwyt(n+1,(n?-1:1)*(.010+.07*wraca),y+ST/2-ST*s,Q-.02-.05*wraca)}return{poch:.04+.03*sin(H.r/OKRES*4*PI)}}});
      H.zaj=[zaj(['subir','wciągać do góry'],[`${i} está subiendo ${co[0]}.`,`${i} wciąga ${co[1]}.`]),zaj(['bajar','opuszczać'],[`${i} está bajando ${co[0]}.`,`${i} opuszcza ${co[1]}.`])];uloz(H)}}
  function uloz(H){const s=H.p,d=mix(H.dg,H.dd,s),o=H.L-d,t=.88-o-.52,kon=H.g+.03;H.hak.position.set(0,.785-d,H.zH);H.lad.position.set(0,.785-d,H.zH);H.lad.rotation.y=.03*sin(H.r*2.1);H.waga.position.set(0,.88-o,H.zO);
    const li=(l,y0,y1,z)=>{l.position.set(0,y0,z);l.scale.set(1,max(.01,y0-y1),1)};li(H.l[0],.88,.90-d,H.zH);li(H.l[1],.88,.88-o,H.zO);li(H.l[2],t,kon,H.zO);H.zwoj.position.set(0,H.g,H.zO);H.zwoj.scale.set(1,1.5-s*.9,1);
    const z=(c,y,zz)=>{c.p.set(0,y,zz).applyMatrix4(H.m);c.q?.copy(c.p)};z(H.zn.lina,.88-d*.5,H.zH);z(H.zn.hak,.825-d,H.zH);z(H.zn.waga,.88-o-.3,H.zO);z(H.zn.lad,.785-d-(H.wys*.67),H.zH)}
  /* 1: ładunek stoi na dole, 0: wisi u góry */
  const mokro=C=>{const d=deszcz(C.dz,C.h);return d.pada>.03||d.idzie!=null&&d.idzie<1.4};
  /* rano piecze tylko Paco; inni przed południem mają swoje obchody */
  function cel(id,C){const R=id==='paco',od=(R?9.6:13.2)+los(id,C.dz,'od')*(R?1.4:.8),do_=(R?16.6:16.0)+los(id,C.dz,'do')*(R?1.2:.7);return los(id,C.dz,'polea')<(R||id==='maria'?.6:.4)&&C.h>=od&&C.h<do_&&!mokro(C)?1:0}
  /* czyjaś ręka: ważna, dopóki nie zmieni się pora; porzuconą w połowie po chwili kończy mieszkaniec */
  const reka=(id,C)=>{const o=S().pol?.[id];return o&&o.dz===C.dz&&o.c===cel(id,C)&&(HAKI[id].p===o.v||C.dz*24+C.h-o.T<.4)?o:null},dokad=(id,C)=>reka(id,C)?.v??cel(id,C);
  const kto_=o=>o.kto===G.nr()?ja:osoby[o.kto],ciagnie=(id,C)=>{const o=reka(id,C),H=HAKI[id];if(!o||o.v===H.p)return null;const p=kto_(o);return p&&hypot((p.cx??p.x)-H.w.x,(p.cz??p.z)-H.w.z)<1.7?o:null};
  function regula(kto,d){const H=HAKI[d?.o],C=teraz();if(!gotowe||!H||ciagnie(d.o,C)&&reka(d.o,C).kto!==kto)return false;(S().pol??={})[d.o]={v:d.v?1:0,kto,c:cel(d.o,C),dz:C.dz,T:+(C.dz*24+C.h).toFixed(3)};return true}
  const teraz=()=>({dz:S().dz,h:S().h});
  function plan(id,C){const H=HAKI[id];if(!gotowe||!H||C.proba||C.h<7.6||C.h>20||reka(id,C))return null;const c=cel(id,C);if(H.p===c&&!H.cz)return null;return{...H.st,zaj:H.zaj[H.p===c?H.ost:c],dokl:1}}
  function tyk(dt){buduj();if(!gotowe)return;const C=teraz();kr+=dt;
    for(const id in HAKI){const H=HAKI[id],q=npc[id],c=cel(id,C),n=q?H.zaj.indexOf(q.zaj):-1,trzyma=n>=0&&(q.zajS||0)>.9&&hypot(q.x-H.st.x,q.z-H.st.z)<.08&&abs(atan2(sin(q.k-H.st.k),cos(q.k-H.st.k)))<.12;
      if(H.cz){H.cz=max(0,H.cz-dt);if(n<0)H.cz=0}
      const o=trzyma?null:ciagnie(id,C);H.kto=o?o.kto:null;H.sil=o?min(1,(H.sil||0)+dt*3):0;if(o){if(H.sil===1)rusz(H,id,o.v,V0*1.5,dt,o);continue}
      if(trzyma&&!H.cz&&n!==H.p){if(!H.zac){H.zac=1;mow(id,n,q)}rusz(H,id,n,V0,dt,null)}else H.v=0}
    dzieki(C);
    if(kr>4){kr=0;nadrob(C)}}
  function rusz(H,id,n,vm,dt,o){const dr=H.dd-H.dg,zost=abs(n-H.p)*dr;H.v=min(vm,H.v+dt*.5,.05+zost*1.2);const k=min(zost,H.v*dt),d=hypot(ja.x-H.w.x,ja.z-H.w.z);H.p+=(n>H.p?1:-1)*k/dr;H.r+=(n?-1:1)*k;
    if((H.skr=(H.skr||0)-k)<0){H.skr=.62;if(d<13&&!ja.jask)DZ.skrzyp(max(.05,.42-d/32))}
    if(zost-k<.0005){H.p=n;H.v=0;H.zac=0;if(!o){H.ost=n;H.cz=.6}else if(o.kto===G.nr()&&P.pol?.[id]!==S().dz){(P.pol??={})[id]=S().dz;dz_[id]=S().dz;G.zapisz()}}uloz(H)}
  /* gospodarz dziękuje za pomoc, kiedy jest obok, raz na dzień */
  const dz_={};function dzieki(C){for(const id in dz_){if(dz_[id]!==C.dz){delete dz_[id];continue}const q=npc[id];if(!q?.jest||hypot(q.x-ja.x,q.z-ja.z)>6||abs(q.y-ja.y)>2||G.otwarte())continue;delete dz_[id];G.lubGo(id,.5);G.zapisz();rzuca(id,...POLEA[id].gracias,true);return}}
  /* gdy nikt nie patrzy, a pora dawno minęła (sen, zajęty mieszkaniec), ładunek jest tam, gdzie powinien */
  function nadrob(C,od){for(const id in HAKI){const H=HAKI[id],c=dokad(id,C);if(H.p===c){H.sp=null;continue}if(!od){const T=C.dz*24+C.h;H.sp??=T;const blisko=G.ludzie().some(o=>hypot(o.x-H.w.x,o.z-H.w.z)<45);if(H.sp<=T&&T-H.sp<1.3||blisko||npc[id]?.zaj?.hak)continue}H.p=c;H.sp=null;H.zac=0;H.cz=0;uloz(H)}}
  function mow(id,n,q){const C=teraz(),k=id+C.dz+n;if(mow_[k]||hypot(q.x-ja.x,q.z-ja.z)>9||G.otwarte())return;mow_[k]=1;rzuca(id,...POLEA[id][n?'baja':mokro(C)?'lluvia':'sube'])}
  /* łapy osoby grającej na linie: ta sama praca dłoń za dłonią */
  const chwyty=(H,q,y)=>[0,1].map(n=>{const f=(((H.r/OKRES+n*.5)%1)+1)%1,s=f<.6?f/.6:1-(f-.6)/.4,w=f<.6?0:sin((f-.6)/.4*PI),b=(n?-1:1)*(.012+.07*w),g=.05*w;return V(H.w.x+cos(q.k)*b-sin(q.k)*g,y+ST/2-ST*s,H.w.z-sin(q.k)*b-cos(q.k)*g)});
  return{plan,tyk,regula,
    dlonie(){for(const id in HAKI){const H=HAKI[id];if(H.kto!=null&&H.kto===G.nr()&&!ja.ap)return chwyty(H,{k:atan2(H.w.x-ja.x,H.w.z-ja.z)},ja.y+1.0)}return null},
    lapy(i,q){const C=q.b?.chw;if(C)for(const id in HAKI){const H=HAKI[id];if(H.kto!==i||H.kto==null)continue;chwyty(H,q,q.y+.8).forEach((p,e)=>{const a=p.x-q.x,b=p.z-q.z,c=cos(q.k),s=sin(q.k);C[e].p.set((a*c-b*s)/q.s,(p.y-q.y)/q.s,(a*s+b*c)/q.s);C[e].w=1})}},
    oferty(daje,patrzy,of,wn){if(wn||!gotowe)return;const C=teraz();for(const id in HAKI){const H=HAKI[id];if(hypot(ja.x-H.w.x,ja.z-H.w.z)>3||ciagnie(id,C)||npc[id]?.zaj?.hak&&hypot(npc[id].x-H.w.x,npc[id].z-H.w.z)<1.2)continue;const v=H.p<.5?1:0,[es,pl]=LADUNKI[id];daje(patrzy(H.w.x,ja.y+1.0,H.w.z,1.6,.5,[.16,.95,.16])*1.05,()=>of('la cuerda','lina, sznur',(v?'Baja ':'Sube ')+es,()=>{poznaj('la cuerda','lina, sznur',null,true);poznaj(es,pl,null,true);zrob('polea',{o:id,v})}))}},ustaw(){buduj();if(gotowe)nadrob(teraz(),1)},cel,HAKI,
    opcje:id=>POLEA[id]?[{es:'¿Para qué usas la polea?',pl:'Do czego używasz bloczka?',f:()=>G.mow(id,...POLEA[id].para)}]:[]}}
