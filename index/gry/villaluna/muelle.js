/* Powrót barki: kto ma wolną chwilę, schodzi na molo, wypatruje żagla, macha i zagląda, co Marina przywiozła. Marina nosi na pasku płaską
   skrzynkę z drobiazgami; ktoś coś kupuje (zwykłe spotkanie z charla.js, z monetami z S.kasa), a osoba grająca klika to, co chce kupić.
   Potem skrzynka stoi na beczce i dopóki Marina jest w pobliżu, można kupować dalej. Kto ma na pomoście swoją paczkę, zabiera ją do domu.
   S.muelle = {f: gdzie jest skrzynka (0 na barce, 1 u Mariny, 2 na beczce), n: który rejs, z: {rzecz: ile sztuk}, by: kto już kupił,
   c: {id, h} – kto właśnie kupuje i od kiedy, k: 1 po zakończeniu sprzedaży}. Prowadzi to gospodarz. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {zawczasu} from './zawczasu.js';
import {GODZ,idzie} from './czas.js';
import {rozpisz} from './charla.js';
import {ksztalt} from './bultos.js';
import {RODZAJE} from './ladunek.js';
import {cenaDla} from './handel.js';
import {RZECZY} from './dane.js';
import {WIDZOWIE,KUPCY,NIE_PRZED,TOWAR_MAR,KUP_ES,MOLO,WIDAC,ODPOWIADA,BLISKO,POKAZUJE,OGLADA,KONCZY,PRZENOSI,DROGA,CZEKASZ,CZEKA,CO_MASZ,MAM,DLA_CIEBIE,BRAK,BEZ_MONET} from './muelle-dane.js';
const {THREE,V,w,macierz,daj,grupa,klocek,decha,scena,cele,rng,mix,gl,MORZE}=X,{sin,cos,atan2,hypot,abs,max,min,PI,floor}=Math;
const kat=(a,b)=>atan2(b.x-a.x,b.z-a.z),PY=MORZE+1.14;
/* miejsca na końcu pomostu: Marina plecami do barki, kupujący naprzeciwko, reszta po bokach */
const MAR={x:73.15,z:-82.35,k:PI/2},KUPUJE={x:74.42,z:-82.35,k:-PI/2},OBOK=[{x:74.25,z:-81.05},{x:74.20,z:-83.75},{x:73.05,z:-80.55}].map(m=>({...m,k:kat(m,{x:73.7,z:-82.35})})),
  WYPATRUJE=[{x:72.75,z:-82.75},{x:72.95,z:-84.05},{x:73.35,z:-80.35}],BECZKA={x:74.85,z:-80,y:PY+.694,k:.35},PRZY_BECZCE={x:74.62,z:-81.0,k:kat({x:74.62,z:-81.0},{x:74.85,z:-80})},SRODEK={x:73.5,z:-82};
const KOLEJNOSC=['chocolate','jabon','hilo','canica'],DOSC=1.3/* najdłużej tyle godzin trwa sprzedaż */;
const SW=.62,SG=.36,SH=.085,PX_=i=>-.2175+i*.145;
/* pusta skrzynka: cztery przegródki, z przodu niższa ścianka, uchwyty na pasek */
function skrzynka(){const k=0xc49a62,d=0x8d6a42;daj('drewno',decha(SW,.012,SG),0,.006,0,0,0,0,k);for(const q of [-1,1]){daj('drewno',decha(SG,SH,.013).rotateY(PI/2),q*(SW/2-.006),SH/2,0,0,0,0,k);daj('metal',new THREE.TorusGeometry(.014,.003,5,14),q*(SW/2+.004),SH*.8,-SG/2+.045,PI/2,0,0,0xa8a49a)}daj('drewno',decha(SW,SH,.013),0,SH/2,-SG/2+.006,0,0,0,k);daj('drewno',decha(SW,SH*.72,.013),0,SH*.36,SG/2-.006,0,0,0,k);for(let i=1;i<4;i++)daj('drewno',decha(SG-.02,SH*.62,.009).rotateY(PI/2),-SW/2+i*SW/4,SH*.31+.01,0,0,0,0,d);for(const q of [-1,1])daj('drewno',klocek(SW+.01,.012,.018),0,q<0?SH:SH*.72,q*(SG/2-.006),0,0,0,d)}
/* co w niej leży, sztuka po sztuce */
function towar(z){const r=rng(219);for(const [i,rz] of KOLEJNOSC.entries())for(let n=0;n<(z[rz]||0);n++){const x=PX_(i);let a,b,y,k;
    if(rz==='chocolate'){a=(n%2?.012:-.012);b=-.084+(n%2)*.158;y=.013+floor(n/2)*.0135;k=PI/2+(r()-.5)*.10}else if(rz==='jabon'){a=(r()-.5)*.012;b=-.125+n*.082;y=.013;k=(r()-.5)*.16}
    else if(rz==='hilo'){a=(n%2?1:-1)*.030;b=-.105+floor(n/2)*.098;y=.013;k=r()*6}else{a=-.040+(n%3)*.034+(r()-.5)*.006;b=-.135+floor(n/3)*.040+(r()-.5)*.006;y=.013;k=r()*6}
    w(macierz(x+a,y,b,k),()=>ksztalt(rz,rng(31+n*97)))}}
export function stworzMuelle(G){
  const {npc,ja,P,LUDZIE,charla,corro,statki,ladunek}=G,S=()=>G.S(),M=()=>S()?.muelle,teraz=()=>S().dz*24+S().h,imie=id=>LUDZIE[id].i,ruszyl={},zajC={},zajO={};
  const blisko=(q,m,d)=>!!q&&hypot(q.x-m.x,q.z-m.z)<d,naMiejscu=(id,m,d=.7)=>blisko(npc[id],m,d)&&!npc[id].tr;
  /* ile godzin zajmie dojście na molo szybkim krokiem; idzie() liczy z zapasem na kręte ścieżki */
  const droga=(q,m)=>idzie(q,m,1.6)*.82*1.45/1.95;
  /* ile godzin minęło od przypłynięcia (przed nim: ile zostało, ze znakiem minus) */
  const r=()=>{const t=statki.przyplyw();return t===null?null:teraz()-t};
  /* paczka tej osoby, którą Marina odłożyła na pomost */
  const paczka=id=>ladunek.wpis().find(([,q])=>q.m==='z'&&q.mo&&RODZAJE[q.t]?.dla===id)?.[1];
  const zabral={};
  const lodz=()=>{const g=statki.grupa;return g.visible?g.position:null};
  /* wypatruje: łapa nad oczami, przestępowanie z nogi na nogę, a gdy barka jest blisko, macha */
  const czeka=id=>zajC[id]??={v:['esperar','czekać'],zd:[`${imie(id)} está esperando el barco.`,`${imie(id)} czeka na statek.`],k:[0,.75,.3],rz:{},r(t,u){const h=u.h,f=(t*.085+id.length*.29)%1,l=lodz(),q=npc[id],d=l&&statki.wRejsie()?hypot(l.x-q.x,l.z-q.z):999,s=sin(t*1.1+id.length);
    if(d<46&&d>7&&(f*3+id.length*.21)%1<.62){const m=sin(t*9.5);u.chwyt(2,-(.25+.08*m)*h,.90*h,.13*h);if(id==='duende'){u.chwyt(1,(.25-.08*m)*h,.90*h,.13*h);return{skok:.05*abs(sin(t*6)),poch:-.04}}u.chwyt(1,.17*h,.33*h,.04*h);return{poch:-.03,obr:.05*s}}
    if(f<.42){u.chwyt(2,-.075*h,.79*h,.25*h);u.chwyt(1,.19*h,.33*h,.05*h);return{poch:.05,obr:.16*sin(t*.5)}}
    if(f<.74){u.chwyt(1,.035*h,.38*h,.25*h);u.chwyt(2,-.035*h,.37*h,.24*h);return{poch:.02,obr:.12*s}}
    u.chwyt(1,.17*h,.33*h,.04*h);u.chwyt(2,-.17*h,.33*h,.04*h);return{poch:-.02,obr:.06*s,skok:.010*max(0,sin(t*6))}}};
  /* zagląda do skrzynki: pochyla się, wyciąga szyję, łapy za plecami albo pod brodą */
  const oglada=id=>zajO[id]??={v:['curiosear','oglądać z ciekawością'],zd:[`${imie(id)} está mirando la caja de Marina.`,`${imie(id)} zagląda do skrzynki Mariny.`],k:[0,.75,.3],rz:{},r(t,u){const h=u.h,f=(t*.10+id.length*.37)%1,s=sin(t*.8+id.length),e=f<.5?sin(f*2*PI):0;if(f>.72){u.chwyt(2,-.02*h,.56*h,.22*h);u.chwyt(1,.07*h,.40*h,.22*h);return{poch:.10,obr:.10*s}}u.chwyt(1,.10*h,.36*h,-.06*h);u.chwyt(2,-.10*h,.36*h,-.06*h);return{poch:.10+.16*e,obr:.08*s}}};
  function plan(id,C){const m=M();if(!m)return null;const T=statki.przyplyw(),x=T===null?null:C.dz*24+C.h-T;
    if(id==='mar'){if(m.f!==1||statki.stan()!==0)return null;return m.k||x===null||x>DOSC+.2?{...PRZY_BECZCE,pilne:1,dokl:1,v:1.4}:{...MAR,pilne:1,dokl:1,v:1.4}}
    const L=WIDZOWIE[C.dz%6],i=L?L.indexOf(id):-1;if(i<0||x===null)return null;const q=npc[id],kl=C.dz+id;
    if(x<.03){const c=WYPATRUJE[i],l=lodz();if(C.proba){if(x<-.6)return null}else if(ruszyl[id]!==kl){if(!q||C.h<(NIE_PRZED[id]||0)||x<-.62-droga(q,c))return null;ruszyl[id]=kl}
      const k=l&&statki.wRejsie()&&x>-1.1?kat(c,l):-2.55;return{...c,k,pilne:1,dokl:1,zaj:czeka(id),v:q?min(2.1,max(1.45,droga(q,c)*1.95/max(.05,-.50-x))):1.9}}
    if(!m.k&&x<DOSC+.1){if(C.proba||ruszyl[id]===kl||q&&blisko(q,SRODEK,14)){ruszyl[id]=kl;if(m.c?.id===id)return{...KUPUJE,pilne:1,dokl:1,v:1.2};return{...OBOK[i],pilne:1,dokl:1,zaj:oglada(id),v:1.3}}return null}
    /* wraca do domu, a po drodze bierze swoją paczkę */if(x<DOSC+1&&!C.proba){const p=paczka(id);if(p&&(ruszyl[id]===kl)&&!zabral[kl])return{x:p.x+.62,z:p.z,k:-PI/2,pilne:1,dokl:1,v:1.5}}
    return null}
  /* obsługa jednej osoby jako spotkanie z charla.js */
  let zd=null;const nrW=id=>{const l=MOLO['mar+'+id];return l&&l[(floor(S().dz/6)+(S().dz%6>>1)+id.length)%l.length]};
  function zdarzenie(){const c=M()?.c;if(!c?.h)return null;const kl=c.id+c.h;if(zd?.kl===kl)return zd;const w_=nrW(c.id);if(!w_)return null;return zd=rozpisz({kl,n:'molo:mar+'+c.id,h0:c.h-S().dz*24,m:{mar:{...MAR,stoi:1},[c.id]:{...KUPUJE}},kto:['mar',c.id],w:[w_],sp:'mar',ile:1,kr:1,od:0},S().dz)}
  /* ---------- gospodarz ---------- */
  let cz=0,cze=0;
  function host(dt){if((cz+=dt)<.25)return;const d=cz;cz=0;const s=S(),b=s.barco,q=npc.mar;if(!b||!q)return;let m=s.muelle,zm=0;if(!m||typeof m!=='object'||!m.z){m=s.muelle={f:2,n:0,z:{...TOWAR_MAR},by:[],c:null,k:1};zm=1}
    if(b.e===2){const p=(teraz()-b.t)*GODZ;if(p>statki.RAZEM-4.5){if(m.n!==b.t){Object.assign(m,{f:1,n:b.t,z:{...TOWAR_MAR},by:[],c:null,k:0});zm=1}}else if(p>5&&m.f){m.f=0;m.c=null;zm=1}}
    else if(b.e===1){if(m.f===2&&blisko(q,BECZKA,1.4)){m.f=1;m.k=1;zm=1}}
    else{const x=r();if(m.f===0){/* gra była wyłączona w czasie rejsu */Object.assign(m,{f:2,k:1,z:{...TOWAR_MAR}});zm=1}
      if(m.f===1&&!m.k){const jest=naMiejscu('mar',MAR);
        if(m.c){const e=zdarzenie(),o=npc[m.c.id];if(!m.c.h){cze+=d;if(jest&&naMiejscu(m.c.id,KUPUJE,.75)&&!corro.uczestnicy('mar').length&&!corro.uczestnicy(m.c.id).length){m.c.h=+(teraz()+.010).toFixed(4);cze=0;zm=1}else if(cze>24||!o){m.by.push(m.c.id);m.c=null;cze=0;zm=1}}
          else if(!e||s.h>=e.h1){const w_=nrW(m.c.id);if(w_)m.z[w_.rz]=max(0,(m.z[w_.rz]||0)-(w_.n||1));m.by.push(m.c.id);m.c=null;m.o=+teraz().toFixed(2);zm=1}}
        else if(x===null||x>DOSC){m.k=1;zm=1}
        else if(x>.16&&jest){const l=KUPCY[s.dz%6]||[],kto=l.find(id=>{const w_=nrW(id);return!m.by.includes(id)&&blisko(npc[id],MAR,4.5)&&w_&&G.ma(id)>=w_.m&&m.z[w_.rz]>=(w_.n||1)});if(kto){m.c={id:kto,h:0};cze=0;zm=1}
          else{/* na kogoś, kto jest jeszcze w drodze, chwilę się czeka */const idz=id=>!m.by.includes(id)&&ruszyl[id]===s.dz+id&&npc[id]?.tr;if(x>.42&&l.every(id=>m.by.includes(id))&&!(teraz()-m.o<.11)||x>.75&&!l.some(idz)){m.k=1;zm=1}}}}
      if(m.f===1&&(m.k||x===null)&&blisko(q,BECZKA,1.25)){m.f=2;m.k=1;zm=1}
      if(m.k&&x!==null&&x<DOSC+1)for(const id of WIDZOWIE[s.dz%6]||[]){const p=paczka(id);if(!p||zabral[s.dz+id]||!blisko(npc[id],p,1.15))continue;zabral[s.dz+id]=1;for(const k of ['x','y','z','k','dz','mo'])delete p[k];Object.assign(p,{m:'n',id,h:teraz()});zm=1;break}}
    /* Zorro kupuje innego dnia niż wszyscy */for(const e of charla.zakupy())if(e.sp==='mar'&&!e.n.startsWith('molo:mar+'+m.c?.id)&&!m.by.includes(e.kto)&&!KUPCY[s.dz%6]?.includes(e.kto)){m.by.push(e.kto);const w_=MOLO['mar+'+e.kto]?.find(o=>o.m===e.m);if(w_)m.z[w_.rz]=max(0,(m.z[w_.rz]||0)-(w_.n||1));zm=1}
    if(zm)G.rozglos()}
  /* ---------- kupuje osoba grająca ---------- */
  const cena=(rz,kto)=>cenaDla(RZECZY[rz][3],corro.poziom('mar',kto)),ile=rz=>M()?.z?.[rz]||0;
  function kup(rz){const q=npc.mar;if(!q||q.jest===false||q.lodz||!blisko(q,ja,11))return G.doSiebie('Marina no está. Volveré luego.');if(ile(rz)<1)return G.mow('mar',...BRAK);const c=cena(rz);if(P.monety<c)return G.mow('mar',...BEZ_MONET);P.monety-=c;G.zapisz();G.DZ.moneta();G.zrob('molo',{r:rz,c})}
  function regula(kto,d){const m=M(),c=max(1,min(60,floor(d?.c)||1));if(!m||!Object.hasOwn(TOWAR_MAR,d?.r))return;if(!(m.z[d.r]>0))return void G.powiedz(kto,{molo:{r:d.r,c,nie:1}});m.z[d.r]--;G.zKasy('mar',-c);G.rozglos();G.powiedz(kto,{molo:{r:d.r}})}
  function wiesc({r:rz,c,nie}){if(nie){P.monety+=c;G.zapisz();return G.mow('mar',...BRAK)}P.plecak[rz]=(P.plecak[rz]||0)+1;G.zapisz();G.DZ.wez();G.poznaj(RZECZY[rz][0],RZECZY[rz][1],null,true);const s=corro.poziom('mar');G.mow('mar',...DLA_CIEBIE[s<0?0:s>0?2:1])}
  /* ---------- to, co widać ---------- */
  const g=new THREE.Group();g.rotation.order='YXZ';let pusta=null,pasek=null,stan='',bylF=null,od=null,prz=1;const teraz_={p:V(),k:0},cel={p:V(),k:0},_a=V();
  function gdzie(f){if(f===2){cel.p.set(BECZKA.x,BECZKA.y,BECZKA.z);cel.k=BECZKA.k;return true}
    if(f===1){const q=npc.mar;if(!q)return false;const z=.24*q.h+SG/2+.01;cel.p.set(q.x+sin(q.k)*z,q.y+.41*q.h,q.z+cos(q.k)*z);cel.k=q.k;return true}
    const l=statki.grupa;if(!l.visible)return false;cel.p.set(0,1.045,-1.95);l.updateMatrixWorld();l.localToWorld(cel.p);cel.k=l.rotation.y;return true}
  function buduj(){pusta=grupa(skrzynka);g.add(pusta);pasek=grupa(()=>{/* płaska taśma od rogów skrzynki przez ramiona za szyję */const h=npc.mar?.h||1.2,b=-(.24*h+SG/2+.01),y=.245*h,k=[[-1,SW/2+.004,SH*.8,-SG/2+.045],[-1,.225,y*.62,-SG/2-.03],[-1,.150,y*1.02,b+.115],[-1,.085,y*1.20,b-.055],[0,0,y*1.24,b-.115]],pt=k.map(([q,x,yy,z])=>V(q*x,yy,z)),c=new THREE.CatmullRomCurve3([...pt,...pt.slice(0,-1).reverse().map(p=>V(-p.x,p.y,p.z))]),n=44,t=new THREE.TubeGeometry(c,n,.013,8),a=t.attributes.position;for(let i=0;i<=n;i++){const o=c.getPointAt(i/n);for(let m=0;m<=8;m++){const e=i*9+m;a.setXYZ(e,o.x+(a.getX(e)-o.x)*1.3,o.y+(a.getY(e)-o.y)*.32,o.z+(a.getZ(e)-o.z)*.32)}}t.computeVertexNormals();daj('kolor',t,0,0,0,0,0,0,0x7a4a2c)});g.add(pasek);scena.add(g);
    for(const [i,rz] of KOLEJNOSC.entries()){const p=V(0,-999,0);miejsca[rz]=p;cele.push({es:RZECZY[rz][0],pl:RZECZY[rz][1],p,q:p,r:.07,zyje:1,dal:9,gdy:()=>g.visible&&ile(rz)>0})}}
  const miejsca={};zawczasu('muelle',()=>{if(!pusta)buduj();return KOLEJNOSC.map(rz=>()=>void porcja(rz,TOWAR_MAR[rz]))});
  const PORCJE={},pelna=new THREE.Group();g.add(pelna);const porcja=(rz,n)=>PORCJE[rz+n]??=grupa(()=>towar({[rz]:n}));
  function rysuj(dt){const m=M(),d=hypot(ja.x-SRODEK.x,ja.z-SRODEK.z);if(!m||ja.jask||d>75){g.visible=false;bylF=null;return}if(!pusta)buduj();
    if(!gdzie(m.f)){g.visible=false;bylF=null;return}g.visible=true;
    if(bylF!==null&&bylF!==m.f&&teraz_.p.distanceTo(cel.p)<3){od={p:teraz_.p.clone(),k:teraz_.k};prz=0}bylF=m.f;prz=min(1,prz+dt/.75);if(prz<1&&od){const e=gl(prz);teraz_.p.lerpVectors(od.p,cel.p,e);teraz_.p.y+=.14*sin(prz*PI);teraz_.k=od.k+atan2(sin(cel.k-od.k),cos(cel.k-od.k))*e}else{teraz_.p.copy(cel.p);teraz_.k=cel.k}
    g.position.copy(teraz_.p);g.rotation.set(0,teraz_.k,0);pasek.visible=m.f===1&&prz>.6;
    const kl=KOLEJNOSC.map(rz=>ile(rz)).join();/* każdy towar osobno i raz na zawsze: gdy ktoś coś kupi, tylko podmieniamy jego porcję */if(kl!==stan){stan=kl;pelna.clear();for(const rz of KOLEJNOSC)if(ile(rz)>0)pelna.add(porcja(rz,ile(rz)))}
    g.updateMatrixWorld();for(const [i,rz] of KOLEJNOSC.entries())miejsca[rz].set(PX_(i),.045,0).applyMatrix4(g.matrixWorld)}
  /* łapy Mariny na brzegach skrzynki; gesty z rozmowy (charla.lapy) mają pierwszeństwo, bo liczą się później */
  function lapy(id,q){if(id!=='mar'||M()?.f!==1||!q.jest||q.lodz&&statki.sekunda()===null)return;const C=q.b?.chw;if(!C)return;const y=.41*q.h+.05,z=.24*q.h+.10;for(const i of [0,1]){/* prawa łapa ciągnie za sznurek dzwonu (campanero.js) */if(i&&q.zaj?.dzwon&&q.zajS>.2)continue;C[i].p.set((i?-1:1)*(SW/2+.012)/q.s,y/q.s,z/q.s);C[i].w=1}}
  /* ---------- co kto mówi: każde urządzenie liczy to z tego samego zegara ---------- */
  let widzial=null,byl=null,byO=null,bylK=null,bylE=null,kolej=[];const wDrodze={},powiedz=(id,l,ge)=>{if(l&&npc[id])charla.powiedz(id,l[0],l[1],max(2,1+l[0].length*.07),ge)},potem=(s,f)=>kolej.push({s,f});
  function mowi(dt){kolej=kolej.filter(k=>(k.s-=dt)>0||(k.f(),false));const m=M(),s=S(),x=r(),e=statki.stan();if(!m)return;const L=(WIDZOWIE[s.dz%6]||[]).filter(id=>blisko(npc[id],SRODEK,7)),los=l=>l[(s.dz>>1)%l.length];
    if(e===3&&bylE===0)potem(1,()=>powiedz('mar',PRZENOSI,'wzrusz'));bylE=e;
    if(x!==null&&byl!==null&&x>byl&&x-byl<.05){const minelo=t=>byl<t&&x>=t;if(minelo(-.10)&&L.length)powiedz(L.at(-1),BLISKO[L.at(-1)],'mach');if(minelo(.095)&&m.f===1)powiedz('mar',los(POKAZUJE),'dlon')}byl=x;
    /* pierwsza osoba, która wypatrzy żagiel, mówi to głośno, a druga odpowiada */if(x!==null&&x>-.50&&x<-.16&&L[0]&&widzial!==s.dz){widzial=s.dz;powiedz(L[0],WIDAC[L[0]],'wskaz');if(L[1])potem(3.4,()=>powiedz(L[1],ODPOWIADA[L[1]],'tak'))}
    const n=m.by.length;if(byO!==null&&n===byO+1&&x!==null){const kto=L.find(id=>id!==m.by.at(-1)&&id!==m.c?.id);if(kto)potem(1.2,()=>{if(!M().c?.h&&!M().k)powiedz(kto,OGLADA[kto],'dlon')})}byO=n;
    if(bylK===0&&m.k&&m.f===1)potem(.3,()=>powiedz('mar',los(KONCZY),'obie'));bylK=m.k;
    if(x!==null&&x<-.62)for(const id of WIDZOWIE[s.dz%6]||[]){const q=npc[id],kl=s.dz+id;if(ruszyl[id]!==kl||wDrodze[kl]||!q.jest||!q.tr||!blisko(q,ja,5.5)||blisko(q,SRODEK,12)||corro.uczestnicy(id).length)continue;wDrodze[kl]=1;powiedz(id,DROGA[id],'mach')}}
  return{plan,host,regula,wiesc,lapy,kup,zdarzenia:()=>{const e=zdarzenie();return e?[e]:[]},
    /* zanim Marina wejdzie na pokład, bierze skrzynkę z beczki */taca:()=>M()?.f===2?{...PRZY_BECZCE,v:2.2}:null,
    opcje(id){const x=r();if(id==='mar'){const m=M();if(!m?.f)return[];const n=KOLEJNOSC.filter(rz=>ile(rz)>0).length;return[{es:CO_MASZ[0],pl:CO_MASZ[1],f:()=>G.mow('mar',...MAM[n===4?0:n?1:2])}]}
      return x!==null&&x<.05&&x>-1.2&&CZEKA[id]&&(WIDZOWIE[S().dz%6]||[]).includes(id)&&blisko(npc[id],SRODEK,7)?[{es:CZEKASZ[0],pl:CZEKASZ[1],f:()=>G.mow(id,...CZEKA[id])}]:[]},
    oferty(daje,patrzy,of){const m=M();if(!g.visible||!m||m.f===0||prz<1||npc.mar?.lodz||hypot(ja.x-g.position.x,ja.z-g.position.z)>4)return;for(const rz of KOLEJNOSC){if(ile(rz)<1)continue;const p=miejsca[rz],a=patrzy(p.x,p.y,p.z,2.7,.20,[.07,.05,.07]);patrzy.p=[p.x,p.y+.16,p.z];daje(a*1.06,()=>of(RZECZY[rz][0],RZECZY[rz][1],`${KUP_ES[rz]} (${cena(rz)})`,()=>kup(rz)))}},
    tyk(dt){rysuj(dt);mowi(dt)},stan:()=>({r:r(),...M(),g:g.visible&&g.position.toArray().map(v=>+v.toFixed(2))})}}
