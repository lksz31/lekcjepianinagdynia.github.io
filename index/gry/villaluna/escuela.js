/* Szkoła w parku: dwie tablice pod dębami za domem Luisa, dwa małe krzesła dla dzieci i dwa zwykłe dla tych, którzy chcą się dosiąść.
   Lekcja jest spotkaniem z charla.js (n: 'clase1', 'clase2'), więc chodzenie, siadanie, głos, napisy i gesty działają jak w innych
   rozmowach. Oś czasu: escuela-plan.js, zdania: escuela-dane.js, kreda: escuela-tablica.js. Tu jest miejsce, Luis przy tablicy (krok po
   kroku, z kredą w łapie), pytanie do osoby na krześle i to, co się dzieje, gdy odpowie. Pytanie zatrzymuje lekcję dla wszystkich:
   pilnuje tego gospodarz (S.esc = {dz, b: która lekcja, p: ile sekund już stracono, k: numer pytania, od: od kiedy trwa, nr: kto odpowiada, ok, m: {h, nr} ktoś z krzesła zagadał Luisa}).
   Można też poprosić o inny temat: S.escP = {n: ile ćwiczeń z każdego tematu już było, d: {„dzień:lekcja”: {t: temat, c: ćwiczenia, h, s}}}, opis w zbuduj() w escuela-plan.js. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {MIEJSCE,SCHOWKI} from './obejscia.js';
import {krzeslo,siedzisko} from './asiento.js';
import {CUDZE} from './dzialka.js';
import {bezKwiatow} from './izby.js';
import {sl} from './slowa.js';
import {GODZ} from './czas.js';
import {ZAJECIA,przyMiejscu} from './zajecia.js';
import {zawczasu} from './zawczasu.js';
import {stworzDymekSlowa} from './dymek-slowa.js';
import {stworzTablice,PW,PH,SZ,WY} from './escuela-tablica.js';
import {lekcje,przy,stan,rysunki,brawo,poOdp,ocena,dlugosc,gole,prosciej,poPolsku,zwykle,ileTrwa,KRES} from './escuela-plan.js';
import {TEMAS,INNY,NAZWA,CHCE,PIDE,ELIGE,VALE,NIE_DZIS,DIME,Z_KRZESLA,O_CZYM,SIGAMOS} from './escuela-temas.js';
import {SIENTATE,EN_CLASE,NO_SE,ROBI,ENTIENDES,ENT_ODP,ENT_SI,ENT_NO} from './escuela-dane.js';
const {THREE,V,w,macierz,daj,grupa,klocek,walec,decha,rng,dotyk,scena,przeszkody,tu}=X,{sin,cos,PI,abs,hypot,min,max,atan2,exp}=Math;
/* układ klasy: +z w stronę krzeseł (na zachód), +x to prawa ręka kogoś, kto siedzi i patrzy na tablice */
const O={x:-10.4,z:28.5,k:-PI/2},SR={x:-12.6,z:28.5},sw=(x,z)=>({x:O.x+x*cos(O.k)+z*sin(O.k),z:O.z-x*sin(O.k)+z*cos(O.k)}),kat=(a,b)=>atan2(b.x-a.x,b.z-a.z);
const DOL=.36,TAB=[[-1.16,.22],[1.16,-.22]].map(([x,r])=>({...sw(x,0),k:O.k+r})),LUZ={...sw(0,.30),k:O.k};
const KRZ={nico:[-1.42,2.35],trini:[1.42,2.35]},MOJE=[[-.46,2.72],[.46,2.72]];
const przodem=(x,z)=>kat(sw(x,z),sw(x*.25,0)),siedz=([x,z])=>{const p=sw(x,z),k=przodem(x,z);return{...p,k}};
const DEBY=[[-16.1,28.9,1.5,.4],[-13.3,33.1,1.25,2.1]];
CUDZE.push([-13.2,28.9,5.5,'Aquí dan clase los niños.','Tu dzieci mają lekcje.']);
let yT=[0,0];
/* ---------- miejsce: woła zbuduj() w swiat.js ---------- */
export function parque(){const r=rng(618),y=(x,z)=>W.ziemia(x,z);
  for(const [x,z,s,k] of DEBY){W.drzewo(1,x,z,s,k);przeszkody.push({x,z,r:.25*s})}
  w(macierz(DEBY[0][0],y(DEBY[0][0],DEBY[0][1]),DEBY[0][1],0),()=>{sl([['el roble','dąb',0,1.9,.3,.7],['la sombra','cień',1.6,.05,.4,.6],['el tronco','pień',0,.9,.36,.35]]);
    /* ławka dookoła pnia: osiem desek na palikach */for(let i=0;i<8;i++)w(macierz(0,0,0,i*PI/4+PI/8),()=>{for(const [d,sz] of [[.60,.50],[.745,.62]])daj('drewno',decha(sz,.035,.125),0,.425+(r()-.5)*.006,d,0,0,0,[0xa98a62,0xb4946a,0x9c7f58][r()*3|0]);for(const q of [-1,1])daj('kora',walec(.026,.030,.41,7),q*.20,.205,.66,r()*6,0,0,0x7a6248)});
    for(const a of [PI/2,PI,-PI/2,PI/4,-PI/4*3])w(macierz(0,0,0,a),()=>w(macierz(0,0,.68),()=>siedzisko({typ:'banco',stala:1})))});
  /* tablice na sztalugach */
  TAB.forEach((t,n)=>{yT[n]=y(t.x,t.z);w(macierz(t.x,yT[n],t.z,t.k),()=>{const yc=DOL+WY/2,l=.05;daj('drewno',klocek(SZ+.02,WY+.02,.022),0,yc,-.018,0,0,0,0x6a5238);for(const q of [-1,1]){daj('drewno',decha(WY+.13,l,.035),q*(SZ/2+.018),yc,0,0,0,PI/2,0x9a7650);daj('drewno',decha(SZ+.08,l,.036),0,yc+q*(WY/2+.018),.002,0,0,0,0xa58058);
        /* nogi: dwie z przodu, trochę szerzej na dole, i jedna z tyłu */const g=V(q*.50,yc+WY/2+.14,-.052),d=V(q*.66,0,-.042),s=g.clone().sub(d);w(new THREE.Matrix4().compose(g.clone().add(d).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),s.clone().normalize()),V(1,1,1)),()=>daj('drewno',klocek(.045,s.length(),.034),0,0,0,0,0,0,0x8f6c48))}
      const g=V(0,yc+WY/2+.10,-.09),d=V(0,0,-.62),s=g.clone().sub(d);w(new THREE.Matrix4().compose(g.clone().add(d).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),s.clone().normalize()),V(1,1,1)),()=>daj('drewno',klocek(.045,s.length(),.034),0,0,0,0,0,0,0x8f6c48));
      /* półka: kreda i gąbka */daj('drewno',decha(SZ*.72,.022,.085),0,DOL-.035,.055,0,0,0,0x9a7650);for(let i=0;i<4;i++)daj('kolor',walec(.008,.008,.045+r()*.03,7).rotateZ(PI/2),-.32+i*.13+(n?.2:0),DOL-.015,.055+r()*.02,r()*.7-.35,0,0,[0xf6f4ea,0xe9917a,0xa6d096,0xf6f4ea][i]);
      if(n)daj('kolor',klocek(.12,.050,.065),-.42,DOL,.058,.2,0,0,0xd8b46a);else SCHOWKI.luis={mac:tu().clone().multiply(macierz(-.30,0,-.34,.7))};
      sl([['la pizarra','tablica szkolna',0,yc,.05,.6],['la tiza','kreda',n?.08:-.12,DOL-.01,.08,.10],...(n?[['la esponja','gąbka',-.42,DOL+.01,.08,.09]]:[])]);
      for(const q of [-.5,0,.5]){const p=V(q,0,0).applyMatrix4(tu());przeszkody.push({x:p.x,z:p.z,r:.20})}})});
  /* krzesła */
  for(const id in KRZ){const m=siedz(KRZ[id]);w(macierz(m.x,y(m.x,m.z),m.z,m.k,0,0,.8),()=>krzeslo(id==='nico'?0x8fa070:0xb07a5a));przeszkody.push({x:m.x,z:m.z,r:.17})}
  for(const q of MOJE){const m=siedz(q);w(macierz(m.x,y(m.x,m.z),m.z,m.k),()=>{krzeslo(0x8a6a48);siedzisko({typ:'silla',stala:1,esc:1});sl([['la silla','krzesło',0,.5,0,.34]])});przeszkody.push({x:m.x,z:m.z,r:.19})}
  const miejsce=(n,x,z,k)=>{const p=sw(x,z);MIEJSCE[n]={...p,k,y:0};X.WYDEPTANE.push([p.x,p.z,1.7])};
  {const t=TAB[1],s={x:t.x+sin(t.k)*.52,z:t.z+cos(t.k)*.52};MIEJSCE.luis1={...s,k:t.k+PI,y:0}}miejsce('parque1',-3.3,1.9,O.k+.5);miejsce('parque2',3.2,1.2,O.k-.4);
  for(const [x,z,q] of [[0,1.6,2.6],[0,3.2,2.2],[-1.6,1.2,1.8],[1.6,1.2,1.8],[-2.6,3.0,1.5],[-4.2,3.2,1.3]]){const p=sw(x,z);X.WYDEPTANE.push([p.x,p.z,q])}
  X.WYDEPTANE.push([DEBY[0][0],DEBY[0][1],1.9]);bezKwiatow(k=>hypot(k.x-SR.x,k.z-SR.z)<3.4||hypot(k.x-DEBY[0][0],k.z-DEBY[0][1])<1.6)}
/* zajęcia Luisa i dzieci poza lekcją: wpisuje je zajecia.js */
let S_=()=>null,kreda=null,gabka=null;
const rekw=()=>{if(kreda)return;kreda=grupa(()=>daj('kolor',walec(.0085,.0085,.07,8).rotateX(PI/2),0,0,0,0,0,0,0xfaf8f0));gabka=grupa(()=>daj('kolor',klocek(.12,.065,.05),0,0,0,0,0,0,0xd8b46a));for(const g of [kreda,gabka]){g.visible=false;scena.add(g)}};
/* sekundy stracone na pytania, razem z tym, które właśnie trwa */const pauza=e=>{const S=S_(),s=S?.esc;if(!s||s.dz!==e.dz||s.b!==e.b)return 0;const od=s.od??s.m?.h;return s.p+(od!=null?max(0,(S.h-od)*GODZ):0)};
const temat=(dz,b)=>S_()?.escP?.d?.[dz+':'+b];
const miejsca=()=>{const o={luis:{...LUZ,stoi:1,r:2.5}};for(const id in KRZ){const m=siedz(KRZ[id]);o[id]={x:m.x+sin(m.k)*.52,z:m.z+cos(m.k)*.52,k:m.k,v:2.35,siad:{x:m.x+sin(m.k)*.03,z:m.z+cos(m.k)*.03,k:m.k,s:.39}}}return o};let M_=null;
export const clases=dz=>lekcje(dz,M_??=miejsca(),pauza,temat);
/* zaraz po lekcji Luis ściera tablice */
export const poLekcji=(dz,h)=>{const b=przy(dz,h,M_??=miejsca(),pauza,temat);return!!b&&!b.trwa&&h<b.e.h1+.45};
export function stworzEscuele(G){
  const {npc,ja,P,LUDZIE,corro,Lektor}=G,S=()=>G.S();S_=S;let T=null,siat=null,dymek=null,zeg=0,brudne=0,kl0=['',''],rob=null,zwrot={},skup=1,ost=null,otw=null,glosK=0,zgl=null,reka=0,mz=0;const klik={},prow={};
  const esc=e=>{const s=S().esc;return s&&s.dz===e.dz&&s.b===e.b?s:null},blok=()=>przy(S().dz,S().h,M_??=miejsca(),pauza,temat);
  /* sekunda lekcji; pytanie ją zatrzymuje, a po odpowiedzi rusza dopiero wtedy, gdy Luis skończy mówić (fo: ile sekund minęło od odpowiedzi) */
  function sek(e){const s=esc(e),t=((s?.m?s.m.h:S().h)-e.h0)*GODZ;if(!s||s.k<0)return{t};const c=e.cw[s.k],D=poOdp(e,s.k,s.ok,s.im);if(s.od!=null)return{t:c.tq,pyt:s.k,s};const r=t-s.p;return r<c.tq?{t:c.tq,odp:s.k,fo:D-(c.tq-r),s}:{t:r,s}}
  const jestTu=(e,id)=>{const q=npc[id],m=e.m[id];return!!q&&q.jest!==false&&(m.siad?!!q.siad:!q.tr&&!q.wDomu&&hypot(q.x-m.x,q.z-m.z)<m.r)},gotowa=e=>jestTu(e,'luis')&&(jestTu(e,'nico')||jestTu(e,'trini'));
  /* lekcja, którą naprawdę widać: ktoś uczy i ktoś słucha */
  function biezaca(){const b=blok();return b?.trwa&&gotowa(b.e)?b.e:null}
  const linia=e=>{const z=sek(e);let i=-1;while(i+1<e.zd.length&&e.zd[i+1].t<=z.t)i++;return{i,z:e.zd[i],...z}};
  const rozm=id=>corro.uczestnicy(id).length>0;
  /* na krześle w klasie: ta osoba albo inne grające */
  const krzesla=()=>MOJE.map(siedz),naKrzesle=p=>krzesla().some(m=>hypot(p.x-m.x,p.z-m.z)<.45),siedze=()=>!!ja.law&&naKrzesle(ja.law);
  const uczniowie=()=>{const l=siedze()&&P.intro>1&&!G.otwarte()?[G.nr()]:[];for(const i in G.osoby){const q=G.osoby[i];if(q.siad&&!q.r&&naKrzesle(q))l.push(+i)}return l.sort((a,b)=>a-b)};
  /* ---------- przebieg ---------- */
  function bieg(e,s,powiedz){const jest=gotowa(e);if(!jest){s.trwa=0;return}s.trwa=1;if(s.kl!==e.kl){/* lekcja zaczęła się od nowa */s.kl=e.kl;s.i=-1;s.odp=null}const L=linia(e),z=L.z;
    if(L.odp!=null){const kl=e.kl+L.odp,q=e.cw[L.odp].it.q,ok=L.s.ok,l=ocena(q,ok,L.s.im),d=dlugosc(l[0]);if(s.odp!==kl&&L.fo<d*.6){s.odp=kl;s.br=0;powiedz('luis',l[0],l[1],d,ok?'tak':'dlon');if(ok)for(const id of ['nico','trini'])if(jestTu(e,id)&&!rozm(id))npc[id].gst={g:'palmas',c:G.zeg(),s:2.6}}
      if(ok&&!s.br&&L.fo>d+.25&&L.fo<d+1.6){s.br=1;const b=brawo(e,L.odp);if(jestTu(e,b[0])&&!rozm(b[0]))powiedz(b[0],b[1],b[2],2.1,'palmas')}s.i=L.i;return}
    if(L.i===s.i||!z)return;s.i=L.i;
    if(z.pyt!=null){const l=uczniowie();/* pyta się po kolei, a na przerwę i tak trzeba zdążyć */if(l.length&&e.h1+.30<KRES(e.dz,e.b)+.35&&l[z.pyt%l.length]===G.nr())G.zrob('esc',{co:'pyt',b:e.b,k:z.pyt});
      else if(!l.length&&!z.pyt&&!ja.law&&P.intro>1&&corro.poziom('luis')>=0&&hypot(ja.x-SR.x,ja.z-SR.z)<7&&P.escZ!==S().dz){P.escZ=S().dz;const l=SIENTATE[S().dz%SIENTATE.length];powiedz('luis',l[0],l[1],dlugosc(l[0]),'dlon')}return}
    if(z.es&&L.t-z.t<z.s*.6&&jestTu(e,z.kto)&&!rozm(z.kto))powiedz(z.kto,z.es,z.pl,z.s,z.g)}
  /* ---------- pytanie do osoby na krześle ---------- */
  const goly=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z ]+/g,' ').replace(/\s+/g,' ').trim();
  function dobrze(q,c,t){const g=goly(t);if(q.re)return q.re.test(g);if(q.ok.includes(g))return true;const sl=g.split(' '),ok=q.ok.map(goly).filter(o=>!o.includes(' ')),inne=(c.it.a.r||c.it.a.c?.map(x=>x[1])||[]).map(x=>goly(gole(x))).filter(x=>!ok.includes(x));return sl.length<8&&ok.some(o=>sl.includes(o))&&!inne.some(o=>sl.includes(o))}
  /* imię ucznia pada tylko czasem; oba zdania przygotowują się, gdy uczeń jeszcze myśli */
  function pytaj(e,k){const c=e.cw[k],q=c.it.q;let proba=0;const zIm=[Math.random()<.6,Math.random()<.55],zd=ok=>i=>ocena(q,ok,i)[0];for(const o of [0,1])if(zIm[o])G.imie('luis',zd(o),{szykuj:1});
    /* kto się zgłosił, tego Luis wybiera, po imieniu, i pyta od razu */const wyb=zgl===e.kl&&(i=>i?[`A ver, ${i}, dinos tú. `,`No to ty, ${i}. `]:['',''])(G.imie('luis',i=>`A ver, ${i}, dinos tú.`,{czekam:1}));zgl=null;
    const koniec=ok=>{G.zamknij();if(ok){G.poznaj(q.sl[0],q.sl[1],[q.bien[0],q.bien[1]],true);G.lubGo('luis',.3);P.esc=(P.esc||0)+1;G.zapisz()}G.zrob('esc',{co:'odp',b:e.b,k,ok:ok?1:0,im:zIm[ok?1:0]?G.imie('luis',zd(ok?1:0)):''})};
    const slowa=[...new Set([...(q.ok||[]),q.sl[0],...(c.it.a.r||[]).map(gole),'no lo sé'])];
    const z=l=>l[(e.dz+k+e.b)%l.length],razem=(a,b)=>[a[0]+' '+b[0],a[1]+' '+b[1]],odNowa=()=>{G.zamknij();karta(razem(razem(z(ENT_NO),prosciej(c.it)),q.p))};
    /* przy pierwszym pytaniu najpierw: czy to jasne? po „tak” Luis sprawdza, po „nie” tłumaczy jeszcze raz */
    const jasne=()=>G.mow('luis',...z(ENTIENDES),ENT_ODP.map((o,i)=>({...o,f:()=>i?odNowa():karta(razem(z(ENT_SI),q.p))})),{slowa:['sí','lo entiendo','no lo entiendo','más o menos','un poco','otra vez','repite'],probuj:(t,pelne)=>{if(!pelne)return false;const g=t.map(goly),nie=g.find(x=>/\bno\b|mas o menos|un poco|regular|otra vez|repit|despacio|casi|a medias|dud/.test(x)),tak=g.find(x=>/^(si|claro|vale|bien|muy bien|perfecto|por supuesto|entendido|todo)\b|\bentiendo\b|\bcomprendo\b|\bte sigo\b|\bclaro\b/.test(x));if(!nie&&!tak)return false;G.naGlos(null,t[0],'');if(nie)odNowa();else{G.zamknij();karta(razem(z(ENT_SI),q.p))}return true}});
    const karta=l=>G.mow('luis',l[0],l[1],[{...NO_SE,f:()=>koniec(0)}],{slowa:[...slowa,'no lo entiendo'],probuj:(t,pelne)=>{const d=t.find(x=>dobrze(q,c,x));if(d){G.naGlos(null,d,'');koniec(1);return true}if(!pelne||/^no( lo)? se\b/.test(goly(t[0])))return false;if(!proba&&/\bno( lo)? (entiendo|comprendo)\b|\botra vez\b|\brepi/.test(goly(t[0]))){proba=1;odNowa();return true}G.naGlos(null,t[0],'');if(proba++)koniec(0);else{G.zamknij();karta(q.pista)}return true}});if(wyb)karta([wyb[0]+q.p[0],wyb[1]+q.p[1]]);else if(k)karta(q.p);else jasne()}
  /* zgłasza się: siedząc w klasie dotyka pana Luisa albo mówi «yo»; łapa zostaje w górze do najbliższego pytania na tej lekcji */
  function zglos(){const e=biezaca();if(!e||!siedze()||G.otwarte())return false;const k=esc(e)?.k??-1,t=sek(e).t;if(zgl===e.kl)return true;if(!e.cw.some((c,i)=>i>k&&c.tq>t))return false;zgl=e.kl;G.imie('luis',i=>`A ver, ${i}, dinos tú.`,{szykuj:1});return true}
  function regula(kto,d){if(d.co==='tema'){const T=TEMAS.find(x=>x.id===d.t);if(!T)return false;const q=kiedy(T),p=S().escP??={n:{},d:{}};for(const k in p.d)if(parseInt(k)<S().dz)delete p.d[k];p.d[q.dz+':'+q.b]=q.w;p.n[T.id]=((p.n[T.id]|0)+q.w.c.length)%T.l.length;if(q.kiedy==='ahora')S().esc=null;return true}
    const b=blok(),e=b?.e;if(!e||d.b!==e.b)return false;const k=d.k|0;if(!e.cw[k])return false;let s=esc(e);if(!s)s=S().esc={dz:e.dz,b:e.b,p:0,k:-1,od:null,nr:null,ok:0};
    /* ktoś z krzesła rozmawia z Luisem: lekcja czeka */if(d.co==='mano'){if(s.m||s.od!=null||!b.trwa||e.h1+.30>KRES(e.dz,e.b)+.35)return false;s.m={h:S().h,nr:kto};return true}
    if(d.co==='sigue'){if(!s.m||s.m.nr!==kto)return false;rusz(s);return true}
    if(d.co==='pyt'){if(s.od!=null||s.m||k<=s.k||!b.trwa)return false;Object.assign(s,{k,od:e.h0+(e.cw[k].tq+s.p)/GODZ,nr:kto,ok:0,im:''});return true}
    if(d.co==='odp'){if(s.od==null||s.k!==k||s.nr!==kto)return false;s.im=typeof d.im==='string'&&/^[\p{L}' -]{2,14}$/u.test(d.im)?d.im:'';zamknijPytanie(e,s,d.ok?1:0);return true}return false}
  const rusz=s=>{s.p=+(s.p+max(0,(S().h-s.m.h)*GODZ)).toFixed(2);s.m=null};
  const zamknijPytanie=(e,s,ok)=>{s.ok=ok;s.p=+(s.p+max(0,(S().h-s.od)*GODZ)+poOdp(e,s.k,ok,s.im)).toFixed(2);s.od=null};
  /* ---------- prośba o inny temat (życzenie OP) ---------- */
  /* kiedy da się to zrobić: od razu (całą lekcję albo jedno ćwiczenie), po przerwie, dziś rano albo jutro na początek */
  function kiedy(T){const {dz,h}=S(),n=S().escP?.n?.[T.id]|0,c=i=>Array.from({length:i},(_,j)=>T.l[(n+j)%T.l.length]),b=blok(),w={t:T.id,c:c(2)};
    if(b?.trwa&&gotowa(b.e)){const e=b.e,{s:_,...st}=e.w||{};for(const i of [2,1]){const w1={t:T.id,c:c(i),h:+h.toFixed(4),s:{...st,sek:+sek(e).t.toFixed(2)}};if(h+ileTrwa(dz,e.b,w1)<=KRES(dz,e.b))return{kiedy:'ahora',dz,b:e.b,w:w1}}}
    const e=clases(dz).find(e=>h<e.h0-.02);return e?{kiedy:e.b?'luego':'hoy',dz,b:e.b,w}:{kiedy:'manana',dz:dz+1,b:0,w}}
  const naLekcji=()=>siedze()&&!!biezaca(),los=l=>l[(S().dz*3+(P.escL=(P.escL|0)+1))%l.length];
  /* w klasie Luis mówi i lekcja idzie dalej, a poza nią zostaje się w zwykłej rozmowie */
  const mowi=(es,pl)=>{if(naLekcji()){G.zamknij();G.rzuca('luis',es,pl,1)}else G.mow('luis',es,pl,G.oCzym('luis'),{wolna:'luis'})};
  function wybierz(T){const q=kiedy(T);G.zrob('esc',{co:'tema',t:T.id});if(q.kiedy==='ahora')return G.zamknij();const l=VALE[q.kiedy][0];mowi(l[0].replace('{t}',T.t),l[1].replace('{t}',T.tpl))}
  function pideTema(){if(corro.poziom('luis')<0)return mowi(...NIE_DZIS);const tn=t=>{const g=goly(t);return TEMAS.find(x=>x.re.test(g))};
    G.mow('luis',...los(ELIGE),[...TEMAS.map(T=>({es:T.es,pl:T.pl,tem:T.tem,f:()=>wybierz(T)})),{es:'Nada, nada. Sigamos.',pl:'Nic, nic. Jedźmy dalej.',tem:['nada','nic takiego',''],f:()=>mowi(...los(SIGAMOS))}],{slowa:TEMAS.flatMap(T=>[T.t,T.tem[0].replace(/,/g,'')]),probuj:(t,pelne)=>{const T=pelne&&t.map(tn).find(Boolean);if(!T)return false;G.naGlos(null,t[0],'');G.zamknij();wybierz(T);return true}})}
  function oCzymMowa(){const b=blok();if(!b)return;const it=stan(b.e,sek(b.e).t)?.it||b.e.cw[0].it,t=it.t;mowi(O_CZYM[0].replace('{t}',/^el /.test(t)?'d'+t:'de '+t),O_CZYM[1].replace('{t}',poPolsku.tyt(it.a)||t))}
  function jeszczeRaz(){const b=blok(),it=b&&(stan(b.e,sek(b.e).t)?.it||b.e.cw[0].it);if(it)G.mow('luis',...prosciej(it),[{es:'Ahora sí.',pl:'Teraz tak.',tem:['ahora sí','teraz jasne',''],f:()=>mowi(...los(SIGAMOS))},{es:'¿Podemos hablar de otra cosa?',pl:'Czy możemy porozmawiać o czymś innym?',tem:['otro tema','inny temat',''],f:pideTema}],{slowa:['ahora sí','sí','ya lo entiendo','vale','gracias'],probuj:(t,pelne)=>{if(!pelne||!/^(si|ahora si|ya|vale|gracias|muy bien|claro|bien|lo entiendo|entiendo)\b/.test(goly(t[0])))return false;G.naGlos(null,t[0],'');mowi(...los(SIGAMOS));return true}})}
  /* łapa jest w górze, a pytania jeszcze nie ma: drugie dotknięcie znaczy „mam sprawę” */
  function dime(){const f={tema:pideTema,nie:jeszczeRaz,oczym:oCzymMowa,nic:()=>mowi(...los(SIGAMOS))};zgl=null;stop1();G.mow('luis',...los(DIME),Z_KRZESLA.map(o=>({...o,f:f[o.co]})),{slowa:Z_KRZESLA.map(o=>o.es.replace(/[¿?.,]/g,'')),probuj:(t,pelne)=>!!pelne&&slysz(t)})}
  const stop1=()=>{const b=blok();if(b?.trwa&&siedze())G.zrob('esc',{co:'mano',b:b.e.b})};
  /* to, co ktoś mówi Luisowi własnymi słowami */
  function slysz(l){const g=goly(l[0]||''),lek=naLekcji(),T=TEMAS.find(x=>x.re.test(g)),t=()=>{G.naGlos(null,l[0],'');if(!G.otwarte())stop1();else G.zamknij();return true};
    if(lek&&/\bno( lo)? (entiendo|comprendo)\b|\botra vez\b|^repi/.test(g)){t();jeszczeRaz();return true}
    if(lek&&/\b(de que|que tema)\b.*\b(hablamos|hablais|toca|es|va|damos)\b/.test(g)){t();oCzymMowa();return true}
    if(T&&CHCE.test(g)&&(lek||NAZWA.test(g))){t();if(corro.poziom('luis')<0)mowi(...NIE_DZIS);else wybierz(T);return true}
    if(INNY.test(g)&&(lek||/\b(clase|leccion|hoy|manana|dar|ensen\w*|explic\w*)\b/.test(g))){t();pideTema();return true}return false}
  /* ---------- Luis przy tablicach ---------- */
  const naTablicy=(n,px,py,od=0)=>{const t=TAB[n],u=(px/PW-.5)*SZ;return V(t.x+u*cos(t.k)+od*sin(t.k),yT[n]+DOL+(1-py/PH)*WY,t.z-u*sin(t.k)+od*cos(t.k))};
  const obr=(a,b,e)=>a+atan2(sin(b-a),cos(b-a))*e;
  function krok(id,q,dt){if(id!=='luis')return null;const e=biezaca();if(!e||G.cel(id)||rozm(id)||q.siad||q.iz){rob=null;return null}if(!prow[e.kl]&&hypot(q.x-LUZ.x,q.z-LUZ.z)>.6){return null}prow[e.kl]=1;
    G.stop(q);const st=stan(e,sek(e).t),z=st&&!st.u?st.teraz||(st.do<1.5?st.nast:null):null;let c=LUZ,k=O.k,pi=null;
    if(z){pi=T?.pioro(st.it,z)||[PW/2,PH/2];const t=TAB[z.n],u=max(-SZ/2-.36,min(SZ/2-.42,(pi[0]/PW-.5)*SZ-.36)),od=.46;c={x:t.x+u*cos(t.k)+od*sin(t.k),z:t.z-u*sin(t.k)+od*cos(t.k)};k=t.k+PI-.22}
    const dx=c.x-q.x,dz=c.z-q.z,d=hypot(dx,dz),v=min(d/max(dt,.001),d>.9?1.9:.35+1.7*d),r=v*dt;if(d>.012){q.x+=dx/d*r;q.z+=dz/d*r}q.krok+=r*2.7/q.h;q.ide=X.mix(q.ide||0,min(1,v/1.5),1-exp(-dt*10));
    const daleko=d>.55&&v>.5;/* mówiąc do klasy, odwraca się do niej; pisząc, stoi bokiem do tablicy */q.k=obr(q.k,daleko?atan2(dx,dz):k,1-exp(-dt*(daleko?9:6)));q.y=X.mix(q.y,W.grunt(q.x,q.z,q.y+.3),1-exp(-dt*10));rob=z&&d<.62&&st.teraz===z?{z,st,pi}:null;return q.ide}
  function patrz(id){const e=biezaca();if(!e||!e.kto.includes(id))return null;const L=linia(e),gl=i=>({x:npc[i].x,z:npc[i].z,y:npc[i].y+npc[i].h*.72,odrywa:1,i}),s=L.s;
    if(s?.od!=null||L.odp!=null){const p=corro.osobaNr(s.nr);if(p){return{x:p.x,z:p.z,y:p.y+1.15,odrywa:1,j:s.nr}}}
    if(id==='luis'){if(rob){const p=naTablicy(rob.z.n,...rob.pi);return{x:p.x,y:p.y,z:p.z,odrywa:1}}return gl(L.z?.kto&&L.z.kto!=='luis'?L.z.kto:(L.i%2?'nico':'trini'))}
    /* dzieci: na tego, kto mówi, a gdy coś powstaje na tablicy, na tablicę */const st=stan(e,L.t);if(st?.teraz&&(L.i+id.length)%3){const t=TAB[st.teraz.n];return{x:t.x,z:t.z,y:yT[0]+DOL+WY*.55,odrywa:1}}return gl(L.z?.kto&&L.z.kto!==id?L.z.kto:'luis')}
  const _p=V();
  /* łapa z kredą sięga tam, gdzie właśnie powstaje kreska; na palce Luis wspina się tylko do tytułu */
  function lapy(id,q){const e=biezaca();if(!e||!e.kto.includes(id))return;const i=LUDZIE[id].i,r=n=>{const [v,p,a,b]=ROBI[n];q.robi={v:[v,p],zd:[a.replace('{i}',i),b.replace('{i}',i)]}},g=q.gst?.g;
    if(id!=='luis')return r(g==='palmas'?'palmas':g==='alza'?'reka':q.mowi>0?'uczy_sie':'slucha');
    if(!rob){r('uczy');return}rekw();r(rob.z.co==='r'?'dibuja':'escribe');const C=q.b.chw,R=q.b.rece?.[1],cel=naTablicy(rob.z.n,...rob.pi,.03),w_=rob.z.co==='w',o=w_?gabka:kreda;if(!R)return;
    q.b.m.position.y+=max(0,min(.14,(cel.y-q.y-q.h*.92)*.8));q.b.m.updateMatrixWorld();_p.copy(q.b.m.worldToLocal(_p.copy(cel)));const d=_p.clone().sub(R.S),l=d.length(),mx=R.L*1.38;if(l>mx)_p.copy(R.S).addScaledVector(d,mx/l);C[1].p.copy(_p);C[1].w=1;const t=TAB[rob.z.n];
    o.position.copy(l>mx?q.b.m.localToWorld(_p.clone().addScaledVector(d,.045/l)):cel);o.rotation.set(w_?0:-.35,t.k,0,'YXZ');o.visible=true;o.zy=zeg}
  /* ---------- tablice ---------- */
  function buduj(){if(T)return;T=stworzTablice(dotyk?.72:1);siat=TAB.map((t,n)=>{const m=new THREE.CanvasTexture(T.D[n]);m.colorSpace=THREE.SRGBColorSpace;m.anisotropy=8;const s=new THREE.Mesh(new THREE.PlaneGeometry(SZ,WY),new THREE.MeshStandardMaterial({map:m,roughness:.96,/* tablice stoją tyłem do porannego słońca, a kreda ma być czytelna */emissive:0xffffff,emissiveMap:m,emissiveIntensity:.42}));s.position.set(t.x,yT[n]+DOL+WY/2,t.z);s.position.x+=sin(t.k)*.004;s.position.z+=cos(t.k)*.004;s.rotation.y=t.k;s.receiveShadow=true;scena.add(s);T.maluj(n,null);m.needsUpdate=true;return s});dymek=stworzDymekSlowa(G.scenaKart());T.czcionka()?.then(()=>{kl0=['','']})}
  zawczasu('escuela',()=>{buduj();rekw()});
  /* co jest teraz na tablicach: w czasie lekcji pismo, a po niej same rysunki, dopóki Luis ich nie zetrze */
  function obraz(){const b=blok();if(!b)return null;const e=b.e;if(b.trwa){if(!gotowa(e))return null;const L=sek(e),st=stan(e,L.t);if(!st)return null;const s=L.s,dp=s&&s.k===st.c.k&&s.od==null&&s.k>=0&&!st.u?st.it.q.sl[0]:null;return{st,dop:dp,dopP:dp?(L.odp!=null?min(1,max(0,(L.fo-.4)/1.3)):1):0}}
    const st=rysunki(e),d=S().h-e.h1;return st&&d<.40&&d>=0?{st,sciera:d>.13?(d-.13)/.27:null}:null}
  const klucz=(o,n)=>{if(!o)return'';const {st}=o;return[st.c.k,st.it.t,st.el.filter(z=>z.n===n).length,st.el.filter(z=>z.n===n&&z.p>=1).length,st.teraz?.n===n?st.teraz.co+st.teraz.i:'',st.u?'u'+(st.u>=1?1:0):'',n&&o.dop?o.dopP>=1?2:1:0,n&&o.sciera!=null?1:0].join()};
  function tablice(dt){const d=hypot(ja.x-SR.x,ja.z-SR.z);if(d>34||ja.jask)return;buduj();const o=obraz();ost=o;if(o)T.obrazy(o.st.it);brudne-=dt;const rusza=n=>o&&(o.st.u>0&&o.st.u<1||o.st.teraz?.n===n||n&&(o.dop&&o.dopP<1||o.sciera!=null));
    let zm=0;for(const n of [0,1]){const k=klucz(o,n)+(o?T.gotowe(o.st.it):'');if(k===kl0[n]&&!(rusza(n)&&brudne<=0))continue;kl0[n]=k;T.maluj(n,o?.st,o||{});siat[n].material.map.needsUpdate=true;zm=1}if(zm&&brudne<=0)brudne=d<9?.07:.16;
    /* skrzypi tylko wtedy, gdy ktoś naprawdę pisze */if(rob&&rob.z.co!=='w'&&d<13&&(glosK-=dt)<=0){glosK=.34+.3*Math.random();G.graj('kreda',max(.03,.17-d*.011),{v:.92+Math.random()*.16})}}
  /* wzrok na tablicy: klika się w samo słowo */
  function podWzrokiem(){if(!ost||!T||ost.sciera!=null)return null;const {o,d}=G.promien();let naj=null;TAB.forEach((t,n)=>{const nx=sin(t.k),nz=cos(t.k),m=d.x*nx+d.z*nz;if(m>-.05)return;const s=-((o.x-t.x)*nx+(o.z-t.z)*nz)/m;if(s<.2||s>9||naj&&s>naj.s)return;const x=o.x+d.x*s-t.x,z=o.z+d.z*s-t.z,y=o.y+d.y*s-yT[n]-DOL,u=x*nz-z*nx;if(abs(u)>SZ/2||y<0||y>WY)return;const q=T.slowo(n,ost.st,(u/SZ+.5)*PW,(1-y/WY)*PH);if(q)naj={s,n,q}});return naj}
  function oferty(daje,patrzy,of,wn){if(wn||hypot(ja.x-SR.x,ja.z-SR.z)>8)return;const r=podWzrokiem();if(!r)return;const {q,n}=r,p=naTablicy(n,q.x,q.y,.05),pl=q.pl||G.tlum(q.es);if(!pl)return;const a=patrzy(p.x,p.y-.05,p.z,6,.34,[.12,.10,.2]);
    daje(max(a||0,.9)+.5,()=>of(q.es,pl,dymek.stan()?.es===q.es&&!dymek.stan().gasnie?'Cerrar':'Lee',()=>{dymek.pokaz(q.es,pl,p,TAB[n].k,hypot(p.x-ja.x,p.z-ja.z),ja);G.poznaj(q.es,pl,null,true);if(!Lektor().trwa())Lektor().mow(q.es)}))}
  function tyk(dt,jas=1){zeg+=dt;if(zgl){/* do końca lekcji albo do wstania z krzesła */const b=blok();if(!b?.trwa||zgl!==b.e.kl||!siedze())zgl=null}reka=max(0,min(1,reka+(zgl?dt*2.6:-dt*3.4)));if(!T&&hypot(ja.x-SR.x,ja.z-SR.z)>34)return;for(const o of [kreda,gabka])if(o&&o.zy!==zeg)o.visible=zeg-(o.zy??-9)<.12;siat?.forEach(s=>{s.material.emissiveIntensity=.42*jas});tablice(dt);dymek?.tyk(dt,ja,jas);
    const b=blok(),e=b?.e,s=e&&esc(e);/* rozmowa z krzesła skończona (kartka zamknięta, ktoś wstał): lekcja rusza dalej */if(s?.m&&s.m.nr===G.nr()){if(G.otwarte()&&siedze())mz=0;else if((mz+=dt)>.35){mz=-2;G.zrob('esc',{co:'sigue',b:e.b})}}if(s?.m&&!G.gosc()&&((S().h-s.m.h)*GODZ>90||!G.obecni().includes(s.m.nr))){rusz(s);G.rozglos()}
    /* gospodarz nie czeka bez końca */if(s?.od!=null&&!G.gosc()&&((S().h-s.od)*GODZ>110||!G.obecni().includes(s.nr))){zamknijPytanie(e,s,0);G.rozglos()}
    if(s?.od!=null&&s.nr===G.nr()&&b.trwa){const kl=e.kl+s.k;if(otw!==kl&&!G.otwarte()){otw=kl;pytaj(e,s.k)}}
    npc.luis&&(npc.luis.uczy=!!(e&&b.trwa&&gotowa(e)));
    /* kto siedzi i patrzy na tablicę, widzi ją trochę bliżej */let cel=1;if(siedze()&&innerWidth>innerHeight&&biezaca()){const k=TAB.some(t=>abs(atan2(sin(kat(ja,t)-ja.k),cos(kat(ja,t)-ja.k)))<.5)&&abs(ja.g)<.4;if(k)cel=.80}if(siedze()&&innerWidth<=innerHeight&&rob&&!G.otwarte()){/* na telefonie obie tablice się nie mieszczą: wzrok sam przechodzi na tę, na której się pisze, chyba że ktoś się rozgląda */if(zwrot.n!==rob.z.n)zwrot={n:rob.z.n,t:0};zwrot.t+=dt;if(zwrot.t<1.8&&(zwrot.k==null||abs(zwrot.k-ja.k)<.004)){ja.k=obr(ja.k,kat(ja,TAB[zwrot.n]),1-exp(-dt*2.6));zwrot.k=ja.k}}
    skup+=(cel-skup)*(1-exp(-dt*2.2));ja.skup=abs(skup-1)<.004?1:skup}
  return{linia,bieg,krok,patrz,lapy,oferty,tyk,regula,jest:jestTu,slysz,
    /* w zwykłej rozmowie: prośba o inny temat na następną lekcję */opcje:id=>id==='luis'&&P.intro>1&&!naLekcji()?[{...PIDE,f:pideTema}]:[],
    /* w czasie lekcji najpierw się o niej mówi; kto zagada drugi raz, naprawdę chce rozmawiać */
    /* łapa w górze 0…1; «yo», «yo lo sé», «maestro» z ust kogoś, kto siedzi w klasie */podnosi:()=>reka*reka*(3-2*reka),zglasza:t=>/^[¡¿\s]*(yo|yo lo s[eé]|yo s[eé]|lo s[eé]|maestro|profesor|don luis|se[nñ]or maestro)[\s,!.]*(yo|yo lo s[eé]|punto|por favor)?[\s!.]*$/i.test(t)&&zglos(),
    przerywa(id){if(id==='luis'){/* pierwsze dotknięcie podnosi łapę, drugie zaczyna rozmowę o lekcji */const mial=!!zgl;if(naLekcji()&&(mial||!zglos())){dime();return true}if(mial||zgl)return true}const e=biezaca();if(!e||!e.kto.includes(id)||!EN_CLASE[id]||G.wola(id))return false;const t=performance.now();if(klik[id]&&t-klik[id]<9000){klik[id]=0;return false}klik[id]=t;G.rzuca(id,EN_CLASE[id][0],EN_CLASE[id][1],1);return true},
    /* na lekcję wychodzi się przed innymi sprawami */
    plan(id,C){if(id!=='luis'&&id!=='nico'&&id!=='trini')return null;if(id==='luis'&&poLekcji(C.dz,C.h)&&hypot(npc.luis.x-SR.x,npc.luis.z-SR.z)<6)return{...przyMiejscu(ZAJECIA.luis.find(z=>z.m==='luis1')),pilne:1};for(const e of clases(C.dz)){if(C.h<e.h0-(id==='luis'?.2:.3)||C.h>=e.h1)continue;const m=e.m[id];return{x:m.x,z:m.z,k:m.k,pilne:1,dokl:1,...(m.v?{v:m.v}:{})}}return null},
    stan:()=>{const b=blok(),e=b?.e;return e?{n:e.n,h0:e.h0,h1:+e.h1.toFixed(2),trwa:b.trwa,gotowa:gotowa(e),t:+sek(e).t.toFixed(1),z:linia(e).z?.es,esc:S().esc,rob:rob&&rob.z.co+rob.z.i,tab:ost&&{it:ost.st.it.t,el:ost.st.el.map(z=>z.co+z.i+(z.p<1?'~':'')).join(' '),u:ost.st.u,dop:ost.dop},siedze:siedze(),ucz:uczniowie()}:null},test:{clases,podWzrokiem,naTablicy,TAB,LUZ,krzesla,T:()=>T}}}
