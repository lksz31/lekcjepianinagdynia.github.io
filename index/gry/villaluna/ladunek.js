/* Rzeczy, które niesie się w łapach i wozi: skrzynki ze statku, kloce drewna. Każda leży w jednym miejscu naraz i to miejsce jest
   we wspólnym stanie: S.lad = {n: kolejny numer, r: {numer: {t – rodzaj, m – gdzie jest, …}}, dl: komu należy się podziękowanie}.
   m: 'z' ziemia (x,y,z,k) · 'r' w łapach osoby (kto) · 'w' wóz (i) · 'p' platforma dźwigu (x,z,k w jej układzie) · 'b' pokład albo kosz dźwigu nad jaskinią (s – miejsce: liczba na statku, 'gr0'–'gr2' w koszu)
      'n' niesie ją mieszkaniec (id) · 'd' oddana, stoi przy czyichś drzwiach · 'k' kłoda na koźle (j).
   Rodzaje dopisują inne pliki przez rodzaj(): statki.js towary, drwa.js drewno. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {winda,naPlatformie} from './port.js';
import {LEZA} from './chodzenie.js';
const {THREE,V,grupa,scena,cele,przeszkody,mix,kl}=X,{sin,cos,atan2,hypot,abs,max,min,PI}=Math;
/* t → {es, pl – nazwa · w,h,d – szerokość, wysokość, głębokość · bud – budowa, podstawa w y=0 · dl – długi (kłoda) · dla, komu, dzieki, monety} */
export const RODZAJE={};
/* „Ponlo” przy „el cesto”, „Ponla” przy „la silla”, „Ponlos”, „Ponlas” */
export const rodz=(es,t)=>{const m=/^(las|la|los|una|unas|unos) /.exec(es)?.[1];return m?t.replace(/lo$/,'l'+(m[0]==='l'?m.slice(1):m.slice(2))):t};
export const rodzaj=(t,o)=>{const p=V(0,-999,0);RODZAJE[t]={...o,cel:p};cele.push({es:o.es,pl:o.pl,p,q:p,r:max(o.w,o.h,o.d)*.55,dal:22,zyje:1});return RODZAJE[t]};
/* bryla(q): rzecz, która wygląda inaczej zależnie od sztuki (krzesło w kolorze, jaki miało w domu) */
const wzory={},bryla=(t,q)=>RODZAJE[t].bryla?RODZAJE[t].bryla(q):(wzory[t]??=grupa(RODZAJE[t].bud)).clone();
/* ile miejsca na wozie zajmuje rzecz: sześć skrzynek albo dziesięć kłód */
const miejsca=t=>RODZAJE[t].dl?.6:1,POJ=6.01;
/* jak leżą rzeczy na wozie: skrzynki na dnie, piąta i szósta na nich, kłody wzdłuż wozu, warstwami */
export function uloz(l){const o={},sk=l.filter(([,q])=>!RODZAJE[q.t].dl),kl_=l.filter(([,q])=>RODZAJE[q.t].dl),D=.643;let gora=D;
  const M=[[-.235,.28],[.235,.28],[-.235,-.28],[.235,-.28]],hs=[0,0];sk.forEach(([id,q],i)=>{const T=RODZAJE[q.t];if(i<4){o[id]=[M[i][0],D,M[i][1],0];hs[i>>1]=max(hs[i>>1],T.h);gora=max(gora,D+T.h)}else{const r=i-4;o[id]=[0,D+hs[r],r?-.28:.28,PI/2];gora=max(gora,D+hs[r]+T.h)}});
  let i=0,w=0;for(const [id,q] of kl_){const R=RODZAJE[q.t].h/2,n=w%2?3:4,j=i;o[id]=[(j-(n-1)/2)*R*2.08,gora+w*R*1.76,0,0];if(++i>=n){i=0;w++}}
  return o}
export function stworzLadunek({ja,S,nr,osoby,npc,gosc,zrob,rozglos,dar,powiedz,wozy,odbij,wolno,DZ,poznaj,kartka,rzuca,kam,LUDZIE,wskaz,razem,mow,zagadaj,poklad,koziol,wdzieczny,cesta}){
  const ob={};let doPodl=null;
  const L=()=>{const s=S();return s?(s.lad??={n:1,r:{},dl:[]}):{r:{},dl:[]}},wpis=()=>Object.entries(L().r).filter(([,q])=>RODZAJE[q.t]);
  const mamE=()=>wpis().find(([,q])=>q.m==='r'&&q.kto===nr()),mam=()=>{const e=mamE();return e?{id:e[0],...e[1]}:null},nesie=kto=>wpis().some(([,q])=>q.m==='r'&&q.kto===kto);
  const naWozie=i=>wpis().filter(([,q])=>q.m==='w'&&q.i===i),pelny=(i,t)=>naWozie(i).reduce((a,[,q])=>a+miejsca(q.t),0)+miejsca(t)>POJ;
  /* ciężar wozu: tyle samo liczy każdy, z tego samego stanu */
  const waga=()=>{for(const [i,w] of (S().wozy||[]).entries())w.lad=naWozie(i).map(([id])=>id)};
  function dodaj(t,o){const l=L(),id=l.n++;l.r[id]={t,...o};return id}
  const czysc=q=>{for(const k in q)if(!'t g ro sil'.split(' ').includes(k))delete q[k]};
  /* ---------- zasady: liczy je gospodarz ---------- */
  const przyDrzwiach=(t,x,z)=>{const d=W.DRZWI[RODZAJE[t].dla];return d&&hypot(x-d.x,z-d.z)<3.4};
  function regula(kto,d){const l=L(),q=l.r[d.id],T=q&&RODZAJE[q.t];if(!T)return false;
    if(d.co==='wez'){if(!'zwpbk'.includes(q.m)||nesie(kto)||q.m==='k'&&S().kob?.[q.j]?.c)return false;const o={...q};czysc(q);Object.assign(q,{m:'r',kto,od:o})}
    else{if(q.m!=='r'||q.kto!==kto)return false;const pusc=o=>{czysc(q);Object.assign(q,o)};
      if(d.co==='woz'){if(!S().wozy?.[d.i]||pelny(d.i,q.t))return powiedz(kto,{k:'En el carro no cabe nada más.'}),false;pusc({m:'w',i:d.i})}
      else if(d.co==='poloz'){if(![d.x,d.y,d.z,d.k].every(isFinite))return false;const o={x:+d.x.toFixed(2),z:+d.z.toFixed(2),k:+d.k.toFixed(2)};if(d.p)pusc({m:'p',...o});else if(T.dla&&przyDrzwiach(q.t,d.x,d.z)){pusc({m:'d',y:+d.y.toFixed(2),dz:S().dz,...o});l.dl.push({kto,t:q.t})}else pusc({m:'z',y:+d.y.toFixed(2),dz:S().dz,...o})}
      else if(d.co==='cesta'){const s=cesta?.();if(!s)return powiedz(kto,{k:'En la cesta no cabe nada más.'}),false;pusc({m:'b',s})}
      else if(d.co==='koziol'){const j=String(d.j);if(!T.dl||!koziol(j)||wpis().some(([,o])=>o.m==='k'&&o.j===j))return false;pusc({m:'k',j})}
      else if(d.co==='daj'){if(T.dla!==d.kto)return false;pusc({m:'n',id:d.kto,h:S().dz*24+S().h});l.dl.push({kto,t:q.t})}
      else return false}
    waga();return true}
  /* przy czyich drzwiach stanie skrzynka: obok wejścia, na wolnym miejscu */
  function podDrzwiami(id){const d=W.DRZWI[id];for(const b of [1.05,-1.05,1.55,-1.55,2.1,-2.1])for(const a of [-.75,-.35,.2]){const x=d.x+cos(d.k)*b+sin(d.k)*a,z=d.z-sin(d.k)*b+cos(d.k)*a,[u,v]=odbij(x,z,undefined,.26,W.grunt(x,z));if(hypot(u-x,v-z)<.02&&abs(W.grunt(x,z)-W.grunt(d.x,d.z))<.35)return{x,z,k:d.k}}return{x:d.x,z:d.z,k:d.k}}
  let co=0;function host(dt){co+=dt;if(co<.4)return;co=0;const l=L(),s=S();let zm=false;
    for(const [,q] of wpis())if(q.m==='z'){const y=W.grunt(q.x,q.z,q.y+.5),r=abs(y-q.y);if(r>.05&&r<2.5&&abs(y-W.ziemia(q.x,q.z))<.02){q.y=+y.toFixed(2);zm=true}}/* ktoś wyrównał pod nią ziemię */
    const gdzie=i=>i===nr()?(ja.jask?null:ja):osoby[i]?{x:osoby[i].cx??osoby[i].x,z:osoby[i].cz??osoby[i].z}:null,daleko=(x,z,r)=>[nr(),...Object.keys(osoby).map(Number)].every(i=>{const p=gdzie(i);return!p||hypot(p.x-x,p.z-z)>r});
    for(const [id,q] of wpis()){
      if(q.m==='n'&&q.za!=null)continue;/* pomaga komuś nieść: prowadzi to peticiones.js */
      if(q.m==='n'){const p=npc[q.id],d=q.na?{x:q.na[0]+.6,z:q.na[1]}:W.DRZWI[q.do||q.id];if(q.na){/* Marina odkłada skrzynkę na pomost */if(!p||hypot(p.x-d.x,p.z-d.z)<.55&&!p.tr||s.dz*24+s.h-q.h>1.5){const [x,z,k]=q.na;czysc(q);Object.assign(q,{m:'z',mo:1,x:+x.toFixed(2),z:+z.toFixed(2),y:+W.grunt(x,z,1e9).toFixed(2),k:+k.toFixed(2),dz:s.dz});zm=true}continue}
        if(!p||!q.do&&(p.iz||p.dom)||hypot(p.x-d.x,p.z-d.z)<.9||s.dz*24+s.h-q.h>2.5&&daleko(p.x,p.z,40)){const g=podDrzwiami(q.do||q.id),t=q.t,sil=q.sil;for(const k in q)delete q[k];Object.assign(q,{t,...(sil?{sil}:{}),m:'d',x:+g.x.toFixed(2),z:+g.z.toFixed(2),y:+W.grunt(g.x,g.z).toFixed(2),k:+g.k.toFixed(2),dz:s.dz});zm=true}}
      // następnego dnia właściciel zabiera swoje do środka, kiedy nikt nie patrzy
      else if((q.m==='d'&&s.dz>q.dz||q.m==='z'&&s.dz-(q.dz??s.dz)>=(q.mo?3:6))&&daleko(q.x,q.z,32)){delete l.r[id];zm=true}}
    /* podziękowanie: przy pierwszym spotkaniu z tym, dla kogo to było */
    for(let i=l.dl.length;i--;){const {kto,t}=l.dl[i],T=RODZAJE[t],p=gdzie(kto),n=npc[T?.dla];if(!T){l.dl.splice(i,1);continue}if(!p||!n||!n.jest&&kto===nr()||hypot(p.x-n.x,p.z-n.z)>4.5)continue;l.dl.splice(i,1);if(T.monety||T.reszta)dar(kto,{monety:T.monety,...(T.reszta||{})});powiedz(kto,{lad:t});zm=true}
    if(zm)rozglos()}
  /* ---------- to, co widać ---------- */
  const usun=id=>{const o=ob[id];if(!o)return;o.g.parent?.remove(o.g);przeszkody.splice(przeszkody.indexOf(o.p),1);LEZA.delete(o.p);delete ob[id]};
  const _a=V(),_b=V(),rodzic=(o,r)=>{if(o.g.parent!==r)r.add(o.g)};
  function widok(id,q){if(ob[id]?.t!==q.t)usun(id);if(ob[id])return ob[id];const T=RODZAJE[q.t],o=ob[id]={t:q.t,g:bryla(q.t,q),s:V(),p:{zywy:1,x:0,z:0,y:0,r:0},m:''};o.g.rotation.order='YXZ';if(q.g)o.g.scale.set(q.g,q.g,1);przeszkody.push(o.p);LEZA.add(o.p);scena.add(o.g);return o}
  /* rzecz trzymana przed figurą (osoba albo mieszkaniec); dłonie po bokach */
  function wLapach(q,o,T){const C=q.b.chw,z=.24*q.h+(T.dl?T.w:T.d)*.5,y=.36*q.h,b=T.dl?PI/2:0;rodzic(o,scena);const s=sin(q.k),c=cos(q.k);o.g.position.set(q.x+s*z,q.y+y,q.z+c*z);o.g.rotation.set(0,q.k+b,0);if(!C)return;const w=T.dl?.24:min(.27,T.w/2+.015);for(const i of [0,1]){C[i].p.set((i?-1:1)*w/q.s,(y+T.h*(T.dl?.35:.42))/q.s,(z-(T.dl?.02:T.d*.12))/q.s);C[i].w=1}}
  const maja=new Map();
  function tyk(dt){const l=L();for(const id in ob)if(!l.r[id])usun(id);maja.clear();const wz={};for(const t in RODZAJE)RODZAJE[t].cel.set(0,-999,0);let nd={};
    for(const [id,q] of wpis()){const o=widok(id,q),T=RODZAJE[q.t],kl_=q.m+(q.i??'')+(q.m==='z'?q.y:''),nowe=o.m!==kl_;o.m=kl_;o.p.r=0;o.g.visible=!ja.jask;
      const e=nowe?1:1-Math.exp(-dt*10);
      if(q.m==='z'||q.m==='d'){rodzic(o,scena);o.g.position.set(q.x,q.y,q.z);if(nowe&&T.dl){const a=sin(q.k)*T.d/2,b=cos(q.k)*T.d/2;o.pch=-atan2(W.grunt(q.x+a,q.z+b,q.y+.4)-W.grunt(q.x-a,q.z-b,q.y+.4),T.d)}o.g.rotation.set(T.dl?o.pch:0,q.k,0);Object.assign(o.p,{x:q.x,z:q.z,y:q.y,poz:-W.podziemie(q.x,q.z,q.y)-1||0,r:T.dl?.26:.24});if(o.p.poz===-1)o.p.poz=0}
      else if(q.m==='k'){rodzic(o,scena);const p=koziol(q.j);if(!p){o.g.visible=false;continue}o.g.position.set(p.x,p.y,p.z);o.g.rotation.set(0,p.k,0)}
      else if(q.m==='p'){rodzic(o,winda.gr);o.g.position.set(q.x,0,q.z);o.g.rotation.set(0,q.k,0);_a.set(q.x,0,q.z);winda.gr.updateMatrixWorld();winda.gr.localToWorld(_a);Object.assign(o.p,{x:_a.x,z:_a.z,y:_a.y,r:.24})}
      else if(q.m==='w'){const w=wozy.widok(q.i);if(!w){o.g.visible=false;continue}const u=(wz[q.i]??=uloz(naWozie(q.i)))[id];rodzic(o,w.p);_b.set(u[0],u[1],u[2]);nowe?o.g.position.copy(_b):o.g.position.lerp(_b,e);o.g.rotation.set(0,u[3],0)}
      else if(q.m==='b'){const p=poklad?.(q.s);if(!p){o.g.visible=false;continue}rodzic(o,p.g);o.g.position.set(p.x,p.y,p.z);o.g.rotation.set(0,p.k||0,0);o.g.visible=p.g.visible&&!ja.jask}
      else if(q.m==='r'){if(q.kto!==nr()){maja.set(q.kto,[o,T]);if(!osoby[q.kto])o.g.visible=false}else{rodzic(o,scena);if(ja.ap)o.g.visible=false}}
      else if(q.m==='n'){maja.set(q.id,[o,T]);if(!npc[q.id]?.jest)o.g.visible=false}
      if(!o.g.visible||q.m==='r'&&q.kto===nr())continue;o.g.updateWorldMatrix(true,false);o.s.set(0,T.h*.55,0).applyMatrix4(o.g.matrixWorld);const d=o.s.distanceTo(kam.position);if(!(d>=nd[q.t])){nd[q.t]=d;T.cel.copy(o.s)}}}
  /* miejsce, na które można odłożyć to, co się trzyma */
  function miejsce(w=wskaz()){let x=ja.x+sin(ja.k)*1.02,z=ja.z+cos(ja.k)*1.02;if(w){const d=hypot(w.x-ja.x,w.z-ja.z);if(d>2.6)return null;if(d>.7){x=w.x;z=w.z}}
    const y=W.grunt(x,z,ja.y+.35);if(abs(y-ja.y)>.5||!wolno(ja.x,ja.z,x,z))return null;const [u,v]=odbij(x,z,undefined,.22,y),mx=(ja.x+x)/2,mz=(ja.z+z)/2,[a,b]=odbij(mx,mz,undefined,.05);if(hypot(u-x,v-z)>.02||hypot(a-mx,b-mz)>.02)return null;
    if(naPlatformie(x,z,-.18)&&abs(winda.y-y)<.15){_a.set(x,winda.y,z);winda.gr.updateMatrixWorld();winda.gr.worldToLocal(_a);return{x,y,z,p:1,lx:_a.x,lz:_a.z}}return{x,y,z}}
  const nazwa=t=>[RODZAJE[t].es,RODZAJE[t].pl];
  const T={
    RODZAJE,podDrzwiami,mam,regula,host,dodaj,usunRzecz(l){delete L().r[l];waga()},tyk,wpis,naWozie,waga,miejsce,nesie,
    tempo:()=>mamE()?.72:1,
    /* to, co trzyma osoba patrząca własnymi oczami, i dwa punkty, za które to trzyma */
    dlonie(){const e=mamE(),o=e&&ob[e[0]];if(!o||ja.ap)return null;const R=RODZAJE[e[1].t],s=sin(ja.k),c=cos(ja.k),z=R.dl?.74:.50+R.d*.5,wa=R.dl&&kam.aspect<1,y=kam.position.y-(wa?.80:R.dl?.66:.50)-R.h*.55+.10*kl(-ja.g,-.3,.8)+sin(ja.krok*2)*.008;o.g.position.set(kam.position.x+s*z,y,kam.position.z+c*z);o.g.rotation.set(0,ja.k+(R.dl?PI/2:R.przod?PI:0),0);
      const w=wa?.17:R.dl?.27:R.w/2+.02,h=y+R.h*(R.dl?.75:.55),q=z-(R.dl?R.w*.3:R.d*.10);_a.set(kam.position.x+c*w+s*q,h,kam.position.z-s*w+c*q);_b.set(kam.position.x-c*w+s*q,h,kam.position.z+s*w+c*q);return[_a,_b]},
    /* figury: kto niesie, trzyma naprawdę (po rusz) */
    lapy(klucz,q){const u=maja.get(klucz);if(u&&q.jest!==false)wLapach(q,...u)},
    /* rzecz niesiona przez mieszkańca na czyjąś prośbę (peticiones.js); woła to tylko gospodarz */
    npc:{uNpc:id=>wpis().find(([,q])=>q.m==='n'&&q.id===id&&q.za!=null)?.[0]??null,rzecz:l=>L().r[l]&&RODZAJE[L().r[l].t]?L().r[l]:null,
      gdzie(l){const q=L().r[l];if(!q)return null;if(q.m==='r'){const p=q.kto===nr()?ja:osoby[q.kto];return p&&{x:p.cx??p.x,z:p.cz??p.z}}if(q.m==='p'&&ob[l])return{x:ob[l].s.x,z:ob[l].s.z};return isFinite(q.x)?{x:q.x,z:q.z}:null},
      wez(l,id,kto){const q=L().r[l];if(!q||q.m==='n'||T.npc.uNpc(id)!=null)return false;const o={...q};delete o.od;if(q.m==='r'){const p=npc[id];for(const k in o)if(!'t g ro sil'.split(' ').includes(k))delete o[k];Object.assign(o,{m:'z',x:+p.x.toFixed(2),z:+p.z.toFixed(2),y:+W.grunt(p.x,p.z).toFixed(2),k:0,dz:S().dz})}czysc(q);Object.assign(q,{m:'n',id,za:kto,od:o});waga();return true},
      odloz(id){const e=wpis().find(([,q])=>q.m==='n'&&q.id===id&&q.za!=null);if(!e)return false;const q=e[1],p=npc[id],R=RODZAJE[q.t];let c=null;for(const r of [.75,1.05,.5])for(const a of [0,.6,-.6,1.2,-1.2,2,-2,PI]){const x=p.x+sin(p.k+a)*r,z=p.z+cos(p.k+a)*r,y=W.grunt(x,z,p.y+.35),[u,v]=odbij(x,z,undefined,.22,y);if(abs(y-p.y)<.5&&hypot(u-x,v-z)<.03&&!T.npc.zajete(x,z)){c={x,z,y};break}if(c)break}c??={x:p.x,z:p.z,y:p.y};czysc(q);Object.assign(q,{m:'z',x:+c.x.toFixed(2),z:+c.z.toFixed(2),y:+c.y.toFixed(2),k:+(p.k+(R.dl?PI/2:0)).toFixed(2),dz:S().dz});waga();return true},
      naWoz(id,i){const e=wpis().find(([,q])=>q.m==='n'&&q.id===id&&q.za!=null);if(!e||!S().wozy?.[i]||pelny(i,e[1].t))return false;czysc(e[1]);Object.assign(e[1],{m:'w',i});waga();return true},
      daj(id,kto){const e=wpis().find(([,q])=>q.m==='n'&&q.id===id&&q.za!=null);if(!e||nesie(kto))return false;const od=e[1].od;czysc(e[1]);Object.assign(e[1],{m:'r',kto,od});return true},
      /* pod drzwiami tego, dla kogo to jest */uDrzwi(id){const q=L().r[T.npc.uNpc(id)],p=npc[id];return!!q&&!!RODZAJE[q.t].dla&&przyDrzwiach(q.t,p.x,p.z)},
      oddaj(id,kto){const l=T.npc.uNpc(id),q=L().r[l];if(!q)return false;const t=q.t,d=RODZAJE[t].dla,g=podDrzwiami(d);czysc(q);Object.assign(q,{m:'d',x:+g.x.toFixed(2),z:+g.z.toFixed(2),y:+W.grunt(g.x,g.z).toFixed(2),k:+g.k.toFixed(2),dz:S().dz});L().dl.push({kto,t});return true},
      dokad(id){const q=L().r[T.npc.uNpc(id)],d=q&&RODZAJE[q.t].dla&&W.DRZWI[RODZAJE[q.t].dla],p=npc[id];return d&&hypot(d.x-p.x,d.z-p.z)<34?{x:d.x,z:d.z}:null},
      zajete:(x,z)=>wpis().some(([,q])=>(q.m==='z'||q.m==='d')&&hypot(q.x-x,q.z-z)<.55),
      naZiemi:(x,z,r)=>wpis().filter(([,q])=>q.m==='z').map(([id,q])=>({id,t:q.t,d:hypot(q.x-x,q.z-z)})).filter(o=>o.d<r).sort((a,b)=>a.d-b.d),pelny},
    /* mieszkaniec z rzeczą w łapach idzie z nią do siebie */
    cel(id){for(const [,q] of wpis())if(q.m==='n'&&q.id===id&&q.za==null){if(q.na)return{x:q.na[0]+.6,z:q.na[1],k:-PI/2,v:1.45};const d=W.DRZWI[q.do||id];return{x:d.x,z:d.z,k:d.k,v:1.7}}return null},
    oferty(daje,patrzy,of){const m=mam();
      if(m){const [es,pl]=nazwa(m.t),R=RODZAJE[m.t];
        for(const id in LUDZIE){const q=npc[id];if(!q||!q.jest||q.lodz||!razem(q))continue;const s=patrzy(q.x,q.y+q.h*.6,q.z,3.2,.6,[q.h*.45,q.h*.35,.55]);patrzy.p=[q.x,q.y+q.h*.12,q.z];daje(s,()=>of(LUDZIE[id].i,LUDZIE[id].pl,R.dla?rodz(es,'Dáselo'):'Hablar',()=>R.dla?daj(id,m):zagadaj(id)))}
        for(const [i] of (S().wozy||[]).entries()){const o=wozy.widok(i);if(!o||abs(o.y-ja.y)>1.6)continue;daje(patrzy(o.x,o.y+.75,o.z,2.7,.62,[.35,.4,.75])*1.02,()=>of(es,pl,pelny(i,m.t)?'En el carro no cabe nada más':rodz(es,'Ponlo')+' en el carro',()=>{if(pelny(i,m.t))return kartka('En el carro no cabe nada más.');DZ.stuk();zrob('lad',{co:'woz',id:m.id,i})}))}
        const p=miejsce();if(p){/* tuż pod nogami kartka wypadłaby poza ekran */patrzy.p=hypot(p.x-ja.x,p.z-ja.z)>1.3?[p.x,p.y+.12,p.z]:null;daje(.3,()=>of(es,pl,rodz(es,'Ponlo')+' aquí',()=>{const p=miejsce();if(!p)return;DZ.stuk();zrob('lad',{co:'poloz',id:m.id,x:p.p?p.lx:p.x,y:p.y,z:p.p?p.lz:p.z,k:p.p?ja.k-winda.gr.rotation.y+(R.dl?PI/2:0):ja.k+(R.dl?PI/2:0),...(p.p?{p:1}:{})})}))}return}
      for(const [id,q] of wpis()){const o=ob[id];if(!o||!o.g.visible||!'zwpb'.includes(q.m))continue;if(abs(o.s.x-ja.x)>4||abs(o.s.z-ja.z)>4||abs(o.s.y-ja.y-.6)>1.7)continue;const R=RODZAJE[q.t];
        daje(patrzy(o.s.x,o.s.y,o.s.z,q.m==='b'?3.3:2.7,.5,[R.h*.5,R.h*.5,R.dl?.42:max(.26,R.w*.7)])*(q.m==='w'?1.05:1.01),()=>of(...nazwa(q.t),rodz(nazwa(q.t)[0],q.m==='b'?'Descárgalo':'Cógelo'),()=>{if(R.stop?.(q))return;DZ.stuk();poznaj(...nazwa(q.t),null,true);zrob('lad',{co:'wez',id});R.wziete?.(q)}))}},
    wiesc(t){const R=RODZAJE[t];if(!R)return;wdzieczny?.(t);const [es,pl]=R.dzieki;setTimeout(()=>rzuca(R.dla,es,pl),350)},
    /* „dla kogo to jest?”: o rzecz, którą się trzyma albo ma tuż obok */
    opcje(id){const m=mam(),bl=m?[m.t]:[...new Set(wpis().filter(([i,q])=>'zwp'.includes(q.m)&&ob[i]&&hypot(ob[i].s.x-ja.x,ob[i].s.z-ja.z)<9).map(([,q])=>q.t))];return bl.filter(t=>RODZAJE[t].dla).slice(0,2).map(t=>{const R=RODZAJE[t];return{es:R.pyt[0],pl:R.pyt[1],f:()=>mow(id,...(R.dla===id?R.moje:R.komu))}})},
    /* ktoś wyszedł: to, co trzymał, zostaje tam, gdzie stał */
    odeszla(i){for(const [,q] of wpis())if(q.m==='r'&&q.kto===i){const p=osoby[i],od=q.od;czysc(q);if(p&&!p.wj){const x=p.cx??p.x,z=p.cz??p.z;Object.assign(q,{m:'z',dz:S().dz,x:+x.toFixed(2),z:+z.toFixed(2),y:+W.grunt(x,z,(p.cy??p.y)+.3).toFixed(2),k:0})}else Object.assign(q,od||{m:'z',x:0,y:0,z:6,k:0})}waga()},
    ustaw(){const s=S();if(gosc())return;L();for(const [id,q] of wpis())if(q.m==='r'||q.za!=null){const od=q.od;czysc(q);Object.assign(q,od||{m:'z',x:W.DRZWI.mar.x,y:W.grunt(W.DRZWI.mar.x,W.DRZWI.mar.z),z:W.DRZWI.mar.z,k:0})}if(s.wozy)waga()}};
  function daj(id,m){const R=RODZAJE[m.t];if(R.dla===id){DZ.wez();return zrob('lad',{co:'daj',id:m.id,kto:id})}rzuca(id,...R.komu)}
  return T}
