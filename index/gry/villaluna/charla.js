/* Mieszkańcy rozmawiają ze sobą: plotka przy fontannie, targi przy straganie, drożdżówka pod piekarnią, obiad pod winoroślą, krzesło u stolarza,
   ławka wieczorem. Każde spotkanie ma swoją porę, a zdania biegną według wspólnego zegara gry (S.dz, S.h), więc wszystkie osoby
   grające widzą i słyszą to samo. Kto podejdzie blisko, słyszy, co mówią: przy kimś nielubianym milkną, kogoś lubianego wołają
   i pytają o zdanie. Paco odwraca się od Zorra, a Luz i Rosa patrzą na siebie z daleka. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {GODZ,idzie} from './czas.js';
import {MIEJSCE} from './obejscia.js';
import {ZAJECIA,przyMiejscu} from './zajecia.js';
import {ROZMOWY,URYWA,WRACA,WOLA} from './charla-dane.js';
import {ZAKUPY} from './handel-dane.js';
import {MOLO,ZORRO_PRZY} from './muelle-dane.js';
import {KOLEJKA} from './cola-dane.js';
import {ZAPLATY,PENSJA} from './pesca-dane.js';
import {KLIENCI_LUZ} from './velas-dane.js';
import {ODBIOR,zlecenie} from './costura-dane.js';import {zlozone} from './costura.js';
import {CENA} from './cocina-dane.js';
import {ksztalt} from './bultos.js';
import {clases} from './escuela.js';import {spotkaniaP} from './palomeros-plan.js';import {spotkaniaPar,spacerDnia} from './parejas-plan.js';
import {MESA,KRZESLA,stworzMese,nakrycie} from './mesa.js';
const {THREE,V,daj,grupa,scena,mix,w,macierz}=X,{sin,cos,PI,abs,min,max,hypot,atan2,exp,floor}=Math;
const kat=(a,b)=>atan2(b.x-a.x,b.z-a.z),przed=(m,d,a=0)=>({x:m.x+sin(m.k+a)*d,z:m.z+cos(m.k+a)*d}),PRZERWA=9;
const dlugosc=es=>max(2.1,1.0+es.length*.072);
/* ławki na rynku: te same cztery, które stawia silnik.js */
const LAWKA=(a,r)=>({x:sin(a)*r,z:cos(a)*r,k:a+PI});
/* co się dziś dzieje: godzina, kto z kim, gdzie */
const para=(a,b)=>({[a.id]:{x:a.x,z:a.z,k:kat(a,b)},[b.id]:{x:b.x,z:b.z,k:kat(b,a)}}),naLawce=(A,l,r)=>{const m=LAWKA(l,r),o={};A.forEach((id,i)=>{const s=i?1:-1,c={x:m.x+cos(m.k)*.43*s+sin(m.k)*.02,z:m.z-sin(m.k)*.43*s+cos(m.k)*.02};o[id]={...{x:c.x+sin(m.k)*.62,z:c.z+cos(m.k)*.62},k:m.k,siad:{...c,k:m.k,s:.485}}});return o};
const uDrzwi=(gosp,gosc_,d=1.35,a=0)=>{const m=W.DRZWI[gosp],p=przed(m,.25),q=przed({...p,k:m.k},d,a);return para({id:gosp,...p},{id:gosc_,...q})};
export const obiadOd=dz=>dz%2?14.0:14.5;
const pamiec=new Map();
/* zdania spotkania rozłożone w czasie; kr: krótkie, bez przerw (kolejka przy straganie) */
export function rozpisz(e,dz){const w=e.w||ROZMOWY[e.n],n=min(e.ile||(e.mija||e.daleko?1:2),w.length),od=e.od??floor(dz/(e.n==='obiad'?1:2))+(e.n.length%2);let t=0;e.zd=[];
    for(let i=0;i<n;i++){const D=w[(od+i)%w.length],dod=(q,x={})=>{const s=q[1]?dlugosc(q[1]):0;e.zd.push({kto:q[0],es:q[1],pl:q[2],g:q[3],t,s,D,...x});t+=s+(q[4]??.55)};e.zd.push({t,s:0,D,pocz:1});t+=e.kr?.7:e.daleko?.1:3;D.l.forEach((q,j)=>dod(q,{j}));if(e.mija&&D.mija){e.mija.t=t;t+=2.4;D.mija.forEach((q,j)=>dod(q,{j:9+j,po:1}))}e.zd.push({t,s:0,D,kon:1});t+=e.kr?1.3:PRZERWA}
    e.dl=t;e.h1=e.h0+t/GODZ;return e}
/* lekcja może w trakcie dnia zmienić temat i godzinę (escuela.js), więc plan szkoły bierze się zawsze świeży, a reszta dnia zostaje ta sama */
export function spotkania(dz){const c=clases(dz),p=pamiec.get(dz)||{b:reszta(dz)};if(!pamiec.has(dz)){if(pamiec.size>5)pamiec.clear();pamiec.set(dz,p)}if(p.c!==c){p.c=c;p.l=[...c,...p.b]}return p.l}
function reszta(dz){const l=[],d3=dz%3,d2=dz%2,E=(n,h,m,o={})=>l.push({n,h0:h,m,kto:Object.keys(m),...o});
  /* rano: przy fontannie albo przy straganie */
  if(d3===1){const L=ZAJECIA.kram[0],p=przyMiejscu(L),k={x:-5.75,z:7.55};E('kram+maria',8.7,{kram:{...p,k:p.k,stoi:1},maria:{...k,k:kat(k,p)}})}else/* w dni nieparzyste Marina jest rano na morzu */if(!d3&&!d2)/* z Maríą i z Pedrem Marina rozmawia przy stole z rybami (pesca.js) */E('maria+ines',8.7,para({id:'maria',x:-.55,z:3.25},{id:'ines',x:.80,z:3.40}));
  /* przed południem: pod piekarnią */
  if(d2){/* co szósty dzień Inés i Zorro są o tej porze na molo */const m=uDrzwi('paco','ines',1.35,-.5);if(dz%6!==5)E('paco+ines',11.55,m,{mija:{id:'ladron',a:{x:3.7,z:7.7},b:{x:-2.4,z:11.6}}})}else if(MIEJSCE.paco_woz){const b=ZAJECIA.benito.find(z=>z.m==='paco_woz'),p=przyMiejscu(b),d=W.DRZWI.paco,c=przed(d,-.02);E('paco+benito',10.6,{benito:{...p,stoi:1},paco:{...c,k:kat(c,p)}})}
  /* po lekcjach */
  if(d2){/* co szósty dzień Duende wraca wtedy z mola */if(dz%6!==1)E('trini+duende',12.45,uDrzwi('duende','trini',1.25,.3))}else/* po drugiej lekcji */E('nico+paco',12.95,uDrzwi('paco','nico',1.15,.4));
  /* obiad pod winoroślą */
  {const o={};for(const id in KRZESLA){const c=KRZESLA[id];o[id]={x:MESA.x+c.bok,z:MESA.z+c.z,k:c.k,siad:{x:MESA.x+c.x,z:MESA.z+c.z,k:c.k,s:c.s}}}E('obiad',obiadOd(dz)+.06,o,{je:1,ile:2})}
  /* po południu: u stolarza, a co trzeci dzień Luz przystaje przed ogrodem Rosy */
  if(d3===2){const r=przyMiejscu(ZAJECIA.rosa[0]),d=W.DRZWI.rosa,k=kat(r,{x:0,z:0}),c={x:r.x+sin(k)*8.5,z:r.z+cos(k)*8.5};E('rosa+luz',18,{rosa:{...r,stoi:1},luz:{...c,k:kat(c,r)}},{daleko:1})}else if(d3)E('pedro+maria',d2?16.45:17.3,uDrzwi('pedro','maria',1.35,.4),{ile:d2?1:2});/* w dni nieparzyste Pedro idzie o 17 na cmentarz *//* Marina wstępuje po drodze do Loli; po zakupach niesie siatkę do domu, a o 17.4 idzie już do latarni; w dni nieparzyste María gra wtedy z Paco w litery */
  /* wieczorem na ławce */
  /* w wieczór spaceru Paco nie siada z Maríą */if(!spacerDnia(dz))E(d2?'luis+ines':'maria+paco',19.25,naLawce(d2?['luis','ines']:['maria','paco'],d2?-.95:.95,8.2));
  if(d3===2)E('luis+luz',20.15,uDrzwi('luz','luis',1.7,-.3));
  /* zakupy: kto przychodzi do sprzedawcy, naprawdę płaci (handel.js) */
  {const U=(sp,kto,h,m)=>E('zakupy:'+sp+'+'+kto,h,m,{w:ZAKUPY[sp+'+'+kto]||KOLEJKA[sp+'+'+kto]||ODBIOR[sp+'+'+kto],sp}),L=ZAJECIA.kram[0],p=przyMiejscu(L),k={x:-5.75,z:7.55},uLoli=(kto,h)=>{if(p)U('kram',kto,h,{kram:{...p,stoi:1},[kto]:{...k,k:kat(k,p)}})},pod=(sp,kto,h)=>U(sp,kto,h,uDrzwi(sp,kto,1.35,-.3));
    pod('paco',d2?'pedro':'ines',8.1);uLoli(d2?'pedro':'duende',dz%6===3?8.7:10);uLoli(d2?'luis':'rosa',13.35);pod('pedro',d2?'luis':'luz',15.9);uLoli(d2?'ines':'maria',16.3);pod('ines',d2&&d3!==2?'luz':'pedro',18.5);
    /* Zorro przychodzi do skrzynki Mariny, gdy wszyscy inni już poszli (muelle.js) */if(dz%6===4){const {mar:a,ladron:b}=ZORRO_PRZY;E('molo:mar+ladron',12.38,{mar:{...a,k:kat(a,b),stoi:1},ladron:{...b,k:kat(b,a),v:2.1}},{w:MOLO['mar+ladron'],sp:'mar',ile:1,kr:1})}
    /* pensje z lądu, za zegar i za grzyby */const zapl=(n,h,m,o)=>E(n,h,m,{w:ZAPLATY[n],ile:1,...o});if(dz%6===2)/* po drugiej lekcji */zapl('sueldo:ines+luis',13.3,uDrzwi('luis','ines',1.35,.3),{wy:[['luis',PENSJA.luis],['ines',PENSJA.ines]]});if(p&&(dz%6===3||dz%6===5)){const id=dz%6===3?'ladron':'duende';zapl(dz%6===3?'reloj:kram+ladron':'setas:kram+duende',12.62,{kram:{...p,stoi:1},[id]:{...k,k:kat(k,p)}},{sp:id})}
    /* świece od Luz: co dnia ktoś inny (velas-dane.js), zawsze poza wspólnym graniem */const kl=KLIENCI_LUZ[dz%6];if(kl)U('luz',kl[0],kl[1],uDrzwi('luz',kl[0],1.35,.3));
    /* wczoraj uszyte u Rosy (costura.js): właściciel przychodzi, płaci i zabiera */{const z=zlecenie(dz-1);U('rosa',z.kto,z.h,uDrzwi('rosa',z.kto,1.35,.3))}}
  /* kolacja w domu młynarzy: każdy siedzi na swoim krześle, nikogo tam nie trzeba prowadzić */
  E('cena',20.80,Object.fromEntries(['nico','trini','benito','carmen'].map(i=>[i,{x:0,z:0,k:0,siad:1}])),{w:CENA,wDomu:1,ile:1});
  /* rodzina z domu nr 10 */{const L=ZAJECIA.kram[0],p=przyMiejscu(L),k={x:-5.75,z:7.55};spotkaniaP(dz,E,uDrzwi,p&&(kto=>({kram:{...p,stoi:1},[kto]:{...k,k:kat(k,p)}})))}
  /* Pedro i Remedios, Paco i Inés, dom numer 5 */spotkaniaPar(dz,E,uDrzwi,naLawce);
  for(const e of l)if(!e.clase)rozpisz(e,dz);
  return l}
const NOWE=['chocolate','jabon','hilo','canica','sardina','dorada'];
const walec_=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,12);
export function stworzCharle(G){
  const {npc,ja,LUDZIE,corro}=G,S=()=>G.S(),stan={},ruszyl={},poszly=new Set(),lista=()=>{const n=G.nadto?.();return n?.length?[...spotkania(S().dz),...n]:spotkania(S().dz)},mam=(id,f)=>{for(const e of lista())if(e.m[id]&&f(e))return e;return null},teraz=()=>performance.now()/1000;
  let zeg=0,mesa=null,nak=0,moje=null,sluch=0;const st=e=>stan[e.n+S().dz]??={i:-1,cisza:0,wolane:{},pyt:{}};
  /* ---------- kto dokąd idzie ---------- */
  const obok_=(q,m,d=.95)=>hypot(q.x-m.x,q.z-m.z)<d;
  /* każdy wychodzi tak, żeby zdążyć; raz podjęta decyzja zostaje */
  function pora(id,klucz,h0,m,C){const k=C.dz+klucz+id;if(ruszyl[id]===k)return true;const q=npc[id],d=hypot(q.x-m.x,q.z-m.z);if(C.proba?C.h>=h0-.12:C.h>=h0-(klucz==='mija'?.03:.1)-idzie(q,m,klucz==='mija'?1.12:d>45?1.6:1.3)){if(!C.proba)ruszyl[id]=k;return true}return false}
  /* Carmen nakrywa do stołu, a po obiedzie zbiera miski */
  const POLUD={x:MESA.x,z:MESA.z+.93,k:PI},POLN={x:MESA.x,z:MESA.z-.93,k:0},strona=z=>z===PONER[1]||z===RECOGER[1]?1:0,sprzata=(C,od=obiadOd(C.dz))=>{const e=spotkania(C.dz).find(e=>e.n==='obiad');return C.h>=od-.44&&C.h<od-.03?PONER[nak>=2?1:0]:C.h>=e.h1+.02&&C.h<e.h1+.42&&nak>0?RECOGER[nak>2?1:0]:null};
  const RECE=(t,u)=>{const p=mesa?.wDrodze(nak),q=npc.carmen,x=u.h;if(p){const wx=MESA.x+p.x-q.x,wz=MESA.z+p.z-q.z,s=sin(q.k),c=cos(q.k),X_=wx*c-wz*s,Z_=wx*s+wz*c;u.chwyt(1,X_+.10,(MESA.y||0)+p.y-q.y+.02,Z_-.02);u.chwyt(2,X_-.10,(MESA.y||0)+p.y-q.y+.02,Z_-.02);return{l:-1.2,p:-1.2,poch:.10+.16*max(0,min(1,Z_-.45)),obr:.12*sin(t*.7)}}u.chwyt(1,.16,MESA.b+.05,.42);u.chwyt(2,-.16,MESA.b+.05,.42);return{l:-1,p:-1,poch:.08}};
  const dwa=z=>[z,{...z}],PONER=dwa({v:['poner la mesa','nakrywać do stołu'],zd:['Carmen está poniendo la mesa.','Carmen nakrywa do stołu.'],k:[0,.75,.4],rz:{},r:RECE}),RECOGER=dwa({v:['recoger la mesa','sprzątać ze stołu'],zd:['Carmen está recogiendo la mesa.','Carmen sprząta ze stołu.'],k:[0,.75,.4],rz:{},r:RECE});
  function plan(id,C){const {dz,h}=C;if(id==='benito'&&G.wozi?.())return null;if(id==='carmen'){const z=sprzata(C);if(z)return{...(strona(z)?POLN:POLUD),zaj:z,pilne:1};if(h<obiadOd(dz)-.44&&h>=obiadOd(dz)-1&&pora(id,'nakrywa',obiadOd(dz)-.44,POLUD,C))return{...POLUD,pilne:1,dokl:1}}
    for(const e of spotkania(dz)){if(e.wDomu||h>e.h1+.4||h<e.h0-2)continue;const w=e.mija;if(w?.id===id){const hA=e.h0+w.t/GODZ;if(h>=hA+.09&&h<e.h1)return{...w.b,k:kat(w.a,w.b),pilne:1};if(h<hA+.09&&pora(id,'mija',hA,w.a,C))return{...w.a,k:kat(w.a,w.b),pilne:1,v:1.35}}
      const m=e.m[id];if(!m||h>=e.h1)continue;if(!pora(id,e.n,e.h0,m,C))continue;return{x:m.x,z:m.z,k:m.k,pilne:1,dokl:1,...(m.v?{v:m.v}:{}),...(m.zaj?{zaj:m.zaj,y:m.y,wej:m.wej,podl:m.podl}:{})}}
    return null}
  /* ---------- kto już jest na miejscu ---------- */
  const usiadl=new Map(),siedzi=id=>usiadl.has(id);
  const jest=(e,id)=>{const q=npc[id],m=e.m[id];return e.clase?G.lekcja().jest(e,id):!!q&&q.jest!==false&&(e.wDomu?!!q.siad&&q.iz?.s==='siedzi':m.siad?!!q.siad:!q.tr&&obok_(q,m,m.zaj?1:1.05))};
  const wSpotkaniu=id=>mam(id,e=>S().h>=e.h0-.12&&S().h<e.h1&&jest(e,id)),komplet=e=>e.kto.filter(i=>jest(e,i)).length>=(e.je?3:e.kto.length);
  const linia=e=>{if(e.clase)return G.lekcja().linia(e);const t=(S().h-e.h0)*GODZ;let i=-1;while(i+1<e.zd.length&&e.zd[i+1].t<=t)i++;return{i,z:e.zd[i],t}};
  /* z kim mówi osoba grająca */
  const zajety=e=>e.kto.some(i=>corro.uczestnicy(i).length);
  const srodek=e=>{let x=0,z=0,y=0,n=0;for(const i of e.kto){const q=npc[i];x+=q.x;z+=q.z;y+=q.y;n++}return{x:x/n,z:z/n,y:y/n}};
  /* ---------- głos i napis: tylko dla tych, którzy są blisko ---------- */
  let nap=[];
  /* jeden: na lekcji widać tylko ostatnie zdanie, żeby napis nie zasłaniał tablic */
  function powiedz(id,es,pl,s,g,jeden){const q=npc[id];if(!q||!es)return;q.mowi=max(q.mowi,s*.82);q.gst={g,c:zeg,s:s+.25};if(!G.gram()||ja.jask||ja.sen)return;const d=hypot(q.x-ja.x,q.z-ja.z);if(d>12||abs(q.y-ja.y)>3||!G.razem(q))return;sluch=teraz();if(G.otwarte())return;
    const t=Date.now();nap=[...nap.filter(o=>t-o.t<7000),{t,id,es}].slice(jeden?-1:-2);if(d<8.5)G.pokazNapis(nap.flatMap(o=>[G.el('p','kto',LUDZIE[o.id].i),G.esT(o.es)]),2300+es.length*62,()=>{nap=[]});
    const L=G.Lektor(),mow=()=>{if(G.otwarte())return;const e=d<8.5?document.querySelector('#napis')?.lastElementChild:null;if(e)e.dataset.czyta=1;moje=es;L.mow(es,id,{glosno:max(.10,min(1,1.1-d/11.5)),slowo:(a,b)=>{if(d<8.5&&moje===es)G.czytaNapis(a,b);if(a>=0)q.mowi=max(q.mowi,.6)},koniec(){if(moje===es)moje=null}})};
    if(!L.trwa())mow();else if(moje){const c=teraz();L.potem(()=>{if(teraz()-c<3.2)mow()})}}
  const zZapasu=(l,e,k)=>l[(S().dz+e.n.length+k)%l.length];
  /* ---------- bieg spotkania ---------- */
  function bieg(e,dt){const s=st(e);if(e.clase)return G.lekcja().bieg(e,s,(...a)=>{a[5]=1;powiedz(...a)});if(!komplet(e)||e.kto.some(i=>G.cel(i))){s.trwa=0;return}s.trwa=1;const {i,z}=linia(e);
    if(zajety(e)){for(const a of e.kto)if(!corro.uczestnicy(a).length&&!e.daleko)corro.przyKims(a,e.kto.find(b=>corro.uczestnicy(b).length));s.i=i;s.cisza=0;return}
    /* kto stoi obok i jak na niego patrzą */
    const n=e.daleko?null:corro.osobaPrzy(srodek(e),6.2),pz=n?e.kto.map(a=>corro.poziom(a,n.j)):[],zle=n&&min(...pz)<0,dobrze=n&&!zle&&max(...pz)>0;s.ktos=n?n.j:null;
    if(zle&&n.d<4.4){if(!s.cisza){s.cisza=1;const a=e.kto[pz.indexOf(min(...pz))];s.kto=a;const l=zZapasu(URYWA,e,s.raz=(s.raz||0)+1);if(s.i>=0&&z&&!z.kon)powiedz(a,l[0],l[1],dlugosc(l[0]),'szept')}s.po=0;s.i=i;return}
    if(s.cisza){s.po+=dt;s.i=i;if(s.po>1.6){s.cisza=0;const l=zZapasu(WRACA,e,s.raz);if(!z?.kon){const a=e.kto.find(q=>q!==s.kto)||s.kto;powiedz(a,l[0],l[1],dlugosc(l[0]),'dlon')}}return}
    if(i===s.i||!z)return;const z0=s.i;s.i=i;/* lubianą osobę wołają do siebie; w pół rozmowy tylko do niej machają */if(dobrze&&!s.wolane[n.j]&&n.d<5.6&&!e.mija&&!z.kon){s.wolane[n.j]=1;const a=e.kto[pz.indexOf(max(...pz))],l=zZapasu(WOLA,e,n.j);s.patrzNa={j:n.j,do:zeg+(z.pocz?3:1.8)};if(z.pocz)return powiedz(a,l[0],l[1],dlugosc(l[0]),'mach');const b=e.kto.find(q=>q!==z.kto)||a;npc[b].gst={g:'mach',c:zeg,s:1.9}}
    if(z.es&&S().h*GODZ-e.h0*GODZ-z.t<z.s*.6){if(z.po){if(z.j===9)s.mija=obok_(npc.ladron,npc.paco,9.5);if(!s.mija)return}powiedz(z.kto,z.es,z.pl,z.s,z.g)}
    if(z.kon&&dobrze&&n.d<5&&z.D.pyt&&z0>=0&&!s.pyt[n.j+z.D.t]){s.pyt[n.j+z.D.t]=1;const [a,es,pl]=z.D.pyt;s.patrzNa={j:n.j,do:zeg+8.5};powiedz(a,es,pl,dlugosc(es),'dlon');if(n.j===G.nr()){G.Pytania().zapytane(a,es);G.Pytania().kontekst(a,{t:z.D.t})}}}
  const gdzieJ=j=>corro.osobaNr(j);
  /* na kogo się teraz patrzy: {x,y,z, bok, odrywa} */
  function patrz(id){const e=wSpotkaniu(id);if(!e)return null;if(e.clase)return G.lekcja().patrz(id);const s=st(e),q=npc[id];if(!s.trwa)return null;const gl=i=>({x:npc[i].x,z:npc[i].z,y:npc[i].y+npc[i].h*.72,odrywa:1,i});
    /* Paco przy Zorrze odwraca się i zakłada ręce */if(e.mija){const o=npc[e.mija.id],d=hypot(o.x-q.x,o.z-q.z);if(d<8.4&&o.jest!==false&&S().h>e.h0+(e.mija.t-1.5)/GODZ){if(id==='paco')return{...gl('ines'),bok:.95*(sin(kat(q,npc.ines)-kat(q,o))>=0?1:-1),zly:1};if(id==='ines'&&linia(e).z?.g==='mach')return{x:o.x,z:o.z,y:o.y+o.h*.75,odrywa:1}}}
    const z=linia(e).z,inny=e.kto.find(i=>i!==id&&corro.uczestnicy(i).length)||(z?.kto&&z.kto!==id?z.kto:null);if(s.cisza){const p=gdzieJ(s.ktos);return{...gl(e.kto.find(i=>i!==id)),bok:p&&corro.poziom(id,s.ktos??undefined)<0?.7*(sin(kat(q,npc[e.kto.find(i=>i!==id)])-kat(q,p))>=0?1:-1):0,cicho:corro.poziom(id,s.ktos??undefined)<0?1:2,p}}
    if(s.patrzNa&&s.patrzNa.do>zeg){const p=gdzieJ(s.patrzNa.j);if(p)return{x:p.x,z:p.z,y:p.y+1.2,odrywa:1,j:s.patrzNa.j}}
    if(inny)return gl(inny);/* mówiąc przy stole, patrzy się na tego, kto mówił przedtem */if(e.kto.length>2){const l=e.zd.slice(0,linia(e).i).reverse().find(o=>o.kto&&o.kto!==id&&jest(e,o.kto));return gl(l?.kto||e.kto.find(i=>i!==id&&jest(e,i))||e.kto.find(i=>i!==id))}return gl(e.kto.find(i=>i!==id))}
  function oczy(id,q){const p=patrz(id);if(!p)return null;const g=gest(q);if(p.cicho)return{p:p.p?{x:p.p.x,z:p.p.z,y:(p.p.y||0)+1.1}:p,ja:p.p===ja,s:-1,na:.7,poza:1.6,w:[[.5*(q.id.length%2?1:-1),-.35]]};if(g?.g==='dol'||p.zly)return{p,ja:false,s:-2,na:.35,poza:2.2,w:[[p.zly?.55*Math.sign(p.bok):.05,-.55]]};return{p,ja:p.j===G.nr(),s:0,na:3.2,poza:.7,w:[[(Math.random()-.5)*.9,-.1-Math.random()*.3]]}}
  const gest=q=>{const g=q.gst;if(!g)return null;const u=(zeg-g.c)/g.s;if(u>1){q.gst=null;return null}return{g:g.g,u,w:min(1,u*6,(1-u)*5)}};
  /* ---------- ręce, głowa, miny ---------- */
  const lyzki={},rzeczy={};
  const lyzka=id=>lyzki[id]??=(()=>{const g=grupa(()=>{daj('metal',new THREE.CylinderGeometry(.0045,.006,.15,7).rotateX(PI/2),0,0,.06,0,0,0,0xc8c8cc);daj('metal',new THREE.SphereGeometry(.019,10,7).scale(.8,.32,1.25),0,-.003,.148,0,0,0,0xd0d0d4)});scena.add(g);return g})();
  const rzecz=n=>rzeczy[n]??=(()=>{const g=grupa(()=>{if(n==='bollo'){daj('kolor',new THREE.SphereGeometry(.062,18,12).scale(1.12,.66,1),0,0,0,0,0,0,0xc98a45);for(let i=0;i<3;i++)daj('kolor',new THREE.TorusGeometry(.030+.013*i,.0035,5,20,4.6).rotateX(PI/2),0,.040-.006*i,0,i*1.4,0,0,0xf4e8cc)}
    else if(n==='moneda')daj('metal',new THREE.CylinderGeometry(.021,.021,.004,20),0,.012,.02,0,1.15,0,0xd8b45a);
    else if(n==='naranja'||n==='tomate'){daj('gladki',new THREE.SphereGeometry(.050,20,14).scale(1.03,n==='tomate'?.84:.97,1),0,.02,0,0,0,0,n==='tomate'?0xd0301c:0xe88a22);for(let i=0;i<5;i++)daj('kolor',new THREE.ConeGeometry(.007,.030,4),sin(i*1.257)*.014,n==='tomate'?.062:.068,cos(i*1.257)*.014,i*1.257,1.35,0,0x4f8a34)}
    else if(n==='zanahoria'){daj('gladki',new THREE.ConeGeometry(.024,.19,14).rotateX(PI),0,.02,0,0,0,0,0xe07a28);for(let i=0;i<6;i++)daj('kolor',new THREE.ConeGeometry(.006,.11,4).translate(0,.055,0),0,.115,0,i*1.05,.32,0,0x4f8a34)}
    else if(n==='vela'){for(let i=0;i<4;i++){const a=i*1.571+.4;daj('gladki',walec_(.0125,.0135,.17),sin(a)*.015,.085,cos(a)*.015,0,0,0,0xf4ead0);daj('kolor',walec_(.0014,.0014,.022),sin(a)*.015,.180,cos(a)*.015,0,.2,0,0x3a322a)}daj('kolor',new THREE.TorusGeometry(.030,.0026,5,18).rotateX(PI/2),0,.075,0,0,0,0,0x9a6a3a)}
    else if(n.startsWith('ropa'))zlozone(+n[4]);
    else if(NOWE.includes(n)){const s=n==='canica'?1.5:1.1;w(macierz(0,0,0,0,0,0,s),()=>ksztalt(n,X.rng(31)))}
    else if(n==='sobre'){daj('kolor',new THREE.BoxGeometry(.13,.085,.004),0,.03,0,0,0,0,0xf1e7d0);daj('kolor',new THREE.BoxGeometry(.020,.024,.0046),.048,.055,.0004,0,0,0,0xb5483a)}
    else{daj('drewno',new THREE.CylinderGeometry(.0065,.0065,.115,6),0,0,0,0,0,0,0xd8a020);daj('drewno',new THREE.ConeGeometry(.0065,.020,6),0,.0675,0,0,0,0,0xe8d0a0);daj('kolor',new THREE.SphereGeometry(.0065,8,6),0,-.058,0,0,0,0,0xc86a6a)}});scena.add(g);return g})();
  const _p=V(),ust=(C,i,w,x,y,z)=>{const c=C[i];if(w<=c.w*.3)return;c.p.set(x,y,z);c.w=max(c.w,w)};
  function lapy(id,q,t,dt){const C=q.b?.chw;if(!C)return;const e=wSpotkaniu(id);if(q.smieje&&!(e&&q.gst)){q.smieje=0;q.b.spi?.(false)}q.robi=null;if(!e||!q.jest){if(lyzki[id])lyzki[id].visible=false;return}
    const s=st(e),h=q.h/q.s,m=q.b.m,g=gest(q),p=patrz(id),roz=corro.uczestnicy(id).length>0;let kiwa=0,kreci=0,ladn=0;
    if(e.je&&q.siad)je(id,q,C,h,t,dt,g,e);else{if(lyzki[id])lyzki[id].visible=false;if(q.siad){/* dłonie na kolanach */for(const i of[0,1])ust(C,i,.9,(i?-1:1)*.12*h,.20*h,.30*h);if(!e.wDomu&&!e.clase)q.robi={v:['charlar','gawędzić'],zd:[`${LUDZIE[id].i} está charlando en el banco.`,`${LUDZIE[id].i} gawędzi na ławce.`]}}}
    if(p?.zly||p?.cicho===1&&!q.siad){q.zz=min(1,(q.zz||0)+dt*3)}else q.zz=max(0,(q.zz||0)-dt*3);if(q.zz>.02)for(const i of[0,1]){C[i].p.set((i?1:-1)*.045*h,(.45+i*.045)*h,(.25+i*.03)*h);C[i].w=max(C[i].w,q.zz)}
    if(g&&!roz&&!q.zz){const w=g.w,b=sin(t*5.2),u=g.u,c=sin(u*PI);const R=(x,y,z)=>ust(C,1,w,-x*h,y*h,z*h),L=(x,y,z)=>ust(C,0,w,x*h,y*h,z*h);
      switch(g.g){
        case'szept':R(.10,.625,.33);ladn=.13*w;kreci=.10*w*sin(t*2);break;
        case'dlon':R(.22,.50+.025*b,.33);break;
        case'obie':R(.27,.52+.035*b,.27);L(.27,.52+.035*sin(t*5.2+.8),.27);break;
        case'wzrusz':R(.32,.50+.09*c,.17);L(.32,.50+.09*c,.17);kreci=.14*w*c;break;
        case'biodra':R(.25,.33,.03);L(.25,.33,.03);kiwa=.05*w*sin(t*4);break;
        case'wskaz':R(.25,.66,.40);break;
        case'piers':R(.03,.47,.27);kiwa=.06*w*sin(t*3);break;
        case'licz':{const k=abs(sin(t*3.6));L(.07,.50,.30);R(-.02+.03*k,.53+.05*k,.31);break}
        case'smiech':R(.05,.36,.27);m.rotation.x-=.07*w*c;m.position.y+=.012*abs(sin(t*13))*w;kiwa=-.12*w;if(!q.smieje&&u>.18&&u<.75&&q.b.spi){q.smieje=1;q.b.spi(true)}if(q.smieje&&u>.75){q.smieje=0;q.b.spi(false)}break;
        case'alza':R(.20,.98+.012*sin(t*9),.10);break;
        case'palmas':{const d=.022+.075*abs(sin(t*8.6));R(-d,.60,.30);L(-d,.60,.30);break}
        case'mach':R(.27+.09*sin(t*10.5),.86,.12);break;
        case'paga':case'daje':R(.10,.50,.40+.05*c);ladn=.06*w;break;
        case'bierze':R(.08,.50,.40+.05*(1-u));break;
        case'tak':kiwa=.17*w*sin(t*9);break;
        case'nie':kreci=.26*w*sin(t*8.5);break;
        case'dol':kiwa=-.12*w}}
    /* kto słucha, czasem przytakuje */else if(!roz&&!g&&p&&!p.zly&&!p.cicho&&p.i&&npc[p.i].mowi>0){const f=(t*.23+q.f)%1;if(f<.16)kiwa=.10*sin(f/.16*PI*4)}
    const z=linia(e).z;if(z?.D?.taniec&&s.trwa&&!roz&&!s.cisza&&!z.kon&&!z.pocz){const f=t*(id==='duende'?2.0:2.0),a=.30*sin(f+(id==='duende'?.35:0));m.rotation.z+=.10*sin(f);m.rotation.y+=a;m.position.y+=.05*abs(sin(f));if(!g){ust(C,0,.9,.30*h,(.55+.12*sin(f))*h,.18*h);ust(C,1,.9,-.30*h,(.55-.12*sin(f))*h,.18*h)}q.robi={v:['bailar','tańczyć'],zd:[`${LUDZIE[id].i} está bailando.`,`${LUDZIE[id].i} tańczy.`]}}
    if(ladn)m.rotation.x+=ladn;if((kiwa||kreci)&&q.b.spojrz&&!q.smieje)q.b.spojrz((q.gy||0)+kreci,(q.gx||0)+kiwa,max(q.gw||0,.9));
    if(e.clase)return G.lekcja().lapy(id,q);trzyma(e,id,q,C,z)}
  /* drożdżówka albo ołówek: najpierw u tego, kto daje, od swojego zdania u drugiej osoby */
  /* rzecz leży tam, dokąd łapa naprawdę sięga */
  const naLapie=(q,p,y,dal=0)=>{const r=q.b.rece?.[1];_p.copy(p);if(r){_p.sub(r.S);const l=_p.length(),M=r.L*1.36;_p.multiplyScalar((min(l,M)+dal)/l);_p.add(r.S)}_p.y+=y;return _p};
  function trzyma(e,id,q,C,z){const D=z?.D;
    /* płaci: moneta na wyciągniętej łapie */
    if(z?.g==='paga'&&z.kto===id&&C[1].w>.8){const o=rzecz('moneda'),h=q.h/q.s;q.b.m.updateMatrixWorld();o.position.copy(q.b.m.localToWorld(naLapie(q,C[1].p,.022*h,.075*h)));o.rotation.set(0,q.k,0);o.visible=true;o.c=teraz();return}
    if(!D?.rz||z.kon||id!==D.l[0][0]&&id!==e.kto.find(i=>i!==D.l[0][0])&&1){return}const daje=D.l.find(l=>l[3]==='daje')?.[0]||'paco',j=z.j??-1,bier=e.kto.find(i=>i!==daje),w=j>=D.daj?(j===D.daj&&D.l[D.daj]?.[3]==='daje'&&gest(npc[daje])&&gest(npc[daje]).u<.7?daje:bier):daje;if(w!==id)return;const o=rzecz(D.rz),h=q.h/q.s,c=C[1];if(w===bier&&q.wSiatce)return;if(!(c.w>.5)){ust(C,1,.95,-.17*h,.40*h,.26*h)}q.b.m.updateMatrixWorld();o.position.copy(q.b.m.localToWorld(naLapie(q,c.p,.045*h)));o.rotation.set(D.rz==='lapiz'?.5:0,q.k,0);o.visible=true;o.c=teraz()}
  /* obiad: łyżka z miski do pyska, druga dłoń na stole; kto mówi, trzyma łyżkę nad miską */
  function je(id,q,C,h,t,dt,g,e){const i=Object.keys(KRZESLA).indexOf(id),n=nakrycie(i),y=(MESA.y||0)+MESA.b-q.y,dz=abs(KRZESLA[id].z)-abs(n.z),Y=y/q.s,Z=dz/q.s,mowi=q.mowi>.05||st(e).cisza&&t%6<3,jest_=nak>=i+1&&pelne()>.05;q.jt=(q.jt||q.f*.7)+(mowi||!jest_?0:dt);if(mowi&&q.jt%4.4>.35)q.jt+=dt*1.5;const f=q.jt%4.4/4.4,k=f<.14?0:f<.34?(f-.14)/.20:f<.46?1:f<.66?1-(f-.46)/.20:0,s=k*k*(3-2*k),b=f<.14||f>.66;
    const x=-.06*h*(1-s)-.02*h,yy=mix(Y+.10,.575*h,s),zz=mix(Z-.10,.40*h,s)+(b?.012*sin(t*3):0);if(!(g&&g.w>.2&&/wskaz|obie|dlon|biodra|wzrusz|licz|piers/.test(g.g)))ust(C,1,1,x-.05*h,yy+.02,zz-.06);ust(C,0,.95,.20*h,Y+.03,Z*.72);
    const L=lyzka(id),c=C[1].p;L.visible=true;q.b.m.updateMatrixWorld();L.position.copy(q.b.m.localToWorld(_p.set(c.x+.01,c.y+.035*h,c.z+.03)));L.rotation.set(mix(.75,.05,s),q.k+mix(-.15,-.9,s)*-.35,0,'YXZ');if(jest_)q.robi={v:['comer','jeść'],zd:[`${LUDZIE[id].i} está comiendo sopa.`,`${LUDZIE[id].i} je zupę.`]};q.b.m.rotation.x+=.05+.05*(1-s)}
  const pelne=()=>{const e=spotkania(S().dz).find(e=>e.n==='obiad'),h=S().h,a=e.h0,b=e.h1-.05;return h<a?1:max(0,1-(h-a)/(b-a))};
  /* miski wędrują tylko wtedy, gdy Carmen naprawdę stoi przy stole; z daleka po prostu są, gdzie być powinny */
  function nakrycia(dt){const d=hypot(ja.x-MESA.x,ja.z-MESA.z);mesa??=stworzMese();if(d>70||ja.jask){mesa.ustaw(nak,1,false);nak=-1;return}const h=S().h,od=obiadOd(S().dz),e=spotkania(S().dz).find(e=>e.n==='obiad'),q=npc.carmen,kl=PONER.includes(q?.zaj)||RECOGER.includes(q?.zaj),cel=h>=od-.42&&h<e.h1+.02?4:0;if(nak<0)nak=h>=od-.1&&h<e.h1+.02?4:0;else if(kl&&q.zajS>.6&&(cel>nak?floor(nak)>=2:Math.ceil(nak)>2)===!!strona(q.zaj)||nak%1)nak=cel>nak?min(floor(nak)+1,nak+dt/2.6):cel<nak?max(Math.ceil(nak)-1,nak-dt/2.6):nak;else if(d>40)nak=cel;mesa.ustaw(nak,h>e.h1?0:pelne(),true)}
  /* co kupujący już trzyma: e – które zakupy, ma – czy towar jest już u niego */
  const kupuje=id=>{const e=wSpotkaniu(id);if(!e?.sp||e.sp===id)return null;const z=linia(e).z,D=z?.D,j=z?.kon?99:z?.j??-1;return{e:e.n+S().dz,rz:D?.rz,ma:!!D?.rz&&(j>D.daj||j===D.daj&&!(D.l[D.daj]?.[3]==='daje'&&(gest(npc[e.sp])?.u??1)<.7))}};
  return{plan,patrz,oczy,lapy,siedzi,kupuje,powiedz,zeg:()=>zeg,/* zakupy, które właśnie się kończą */zakupy:()=>lista().filter(e=>(e.sp||e.wy)&&S().h>=e.h1-.05&&S().h<e.h1&&st(e).trwa).map(e=>({n:e.n,sp:e.sp,wy:e.wy,kto:e.kto.find(i=>i!==e.sp),m:(e.zd[0]?.D||e.w[0]).m})),odbior(){const z=zlecenie(S().dz-1),e=lista().find(e=>e.n==='zakupy:rosa+'+z.kto);return e?{h0:e.h0,h1:e.h1,kto:z.kto,trwa:!!st(e).trwa}:null},trwa:id=>{const e=wSpotkaniu(id);return!!e&&!!st(e).trwa},slychac:()=>teraz()-sluch<6,
    /* kto podchodzi do rozmawiających, zaczyna od ich tematu */
    dolacz(id){const e=wSpotkaniu(id);if(!e||!st(e).trwa)return null;const z=linia(e).z,k=S().dz+e.n+id;if(poszly.has(k)||!z?.D)return null;poszly.add(k);const s=corro.poziom(id);if(s<0||e.daleko)return s<0?'Estábamos hablando nosotros. Pero bueno.':null;return`${s>0?'¡Ven, ven!':'Hola.'} Hablábamos ${G.oCzyms(z.D.t)}. ¿Y tú qué dices?`},
    tyk(dt){zeg+=dt;if(window.BEZ_SPACERU||!npc.paco)return;const {h,dz}=S();for(const n in rzeczy)if(teraz()-(rzeczy[n].c||0)>.2)rzeczy[n].visible=false;nakrycia(dt);
      for(const e of lista()){if(h<e.h0-.2||h>e.h1+.1)continue;if(h<e.h1)bieg(e,dt);
        for(const id of e.kto){const m=e.m[id],q=npc[id];if(!m.siad||e.wDomu)continue;if(!usiadl.has(id)&&h<e.h1-.02&&!G.cel(id)&&!q.cel&&!q.siadQ&&!q.iz&&!q.tr&&!q.zaj&&obok_(q,m,.5)&&!corro.uczestnicy(id).length){usiadl.set(id,e);G.stop(q);q.dom={x:q.x,z:q.z,y:q.y,k:q.k};q.podl=W.grunt(m.siad.x,m.siad.z);q.siad=0;q.siadQ={x:m.siad.x,z:m.siad.z};q.cel={x:m.siad.x,z:m.siad.z,k:m.siad.k,y:q.podl+m.siad.s-.085*q.h}}}}
      for(const [id,s] of usiadl){const q=npc[id];let e=s;if(e.clase&&!spotkania(dz).includes(e)){/* ta sama lekcja, tylko z nowym tematem: siedzi się dalej */const n=spotkania(dz).find(x=>x.clase&&x.b===e.b&&x.dz===e.dz);if(n)usiadl.set(id,e=n)}if((h>=e.h1&&!corro.uczestnicy(id).length||h<e.h0-.3||G.cel(id)||h>e.h1+.5)||!spotkania(dz).includes(e)){usiadl.delete(id);G.wstan(id)}}},
    stan:()=>({dz:S().dz,h:S().h,nak,l:lista().map(e=>({n:e.n,h0:+e.h0.toFixed(2),h1:+e.h1.toFixed(2),jest:e.kto.filter(i=>npc[i]&&jest(e,i)),...(stan[e.n+S().dz]||{}),z:linia(e).z?.es}))})}}
