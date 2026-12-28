/* Siadanie: na krzesłach w domach, na ławkach i zydlach, w wychodku. Krzesła się zużywają i czasem pęka im noga: pod nami albo, kiedy nas nie ma, u sąsiadów.
   Zepsute krzesło to zwykła rzecz do noszenia (ladunek.js, rodzaj sillaRota, q.sil = które to krzesło): zanosi je do Pedra ten, kto je złamał, właściciel albo ktoś życzliwy.
   Pedro naprawia je za monety i oddaje jako sillaLista; nowa noga jest jaśniejsza i już taka zostaje. Liczy to gospodarz pokoju:
   S.sil = {dz, z: {krzesło: zużycie}, n: {krzesło: 1 – ma nową nogę}, r: {krzesło: {f: 'rota' | 'pedro' | 'lista', dz, h – od kiedy, kto – pod kim pękło, nes – kto niósł, pl – zapłacone}}}.
   P.nudo: ile jesteśmy winni Pedrowi (nikt tu już nie pisze, więc dług to supeł na sznurku). P.lapy: chwila wyjścia z wychodka, dopóki łapy nieumyte. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {deszcz} from './lluvia.js';import {SIEDZENIA,brylaKrzesla,brylaSkrzynki,placu} from './asiento.js';
import {DOMY} from './izby.js';
import {DOMOWNICY} from './familia.js';
import {MESA,KRZESLA} from './mesa.js';
import {WYG} from './retrete.js';
import {rodzaj,RODZAJE} from './ladunek.js';
import {graj} from './nagrania.js';
import {cenaDla} from './handel.js';
import {ODPOCZYNEK,CERCA,HAY_SITIO,PEKLO,STOI,PEDRO,LICZBY,WROCILO,LAPY} from './asientos-dane.js';
const {V}=X,{sin,cos,hypot,abs,atan2,PI,min}=Math,CENA=4,SCHNIE=.9,TRWA=.6;
const los=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
export function stworzAsientos({ja,P,S,nr,osoby,npc,LUDZIE,DZ,Z,poznaj,doSiebie,rzuca,mow,zrob,powiedz,rozglos,gosc,zapisz,lubGo,corro,ladunek,handel,odbij,zapasy,cel,rozm,usiadz,wstan,otwarte,gram,rosaU}){
  let BY=null,co=0,pek=null;const PUSTE={dz:0,z:{},n:{},r:{}},st=()=>S()?.sil||PUSTE,teraz=()=>S().dz*24+S().h,ludzie=()=>[ja,...Object.values(osoby)];
  const wl=s=>s.dom,kolor=k=>BY?.[k]?.kol;
  rodzaj('sillaRota',{es:'la silla rota',pl:'zepsute krzesło',dla:'pedro',monety:0,w:.42,h:.9,d:.42,przod:1,bryla:q=>brylaKrzesla(kolor(q.sil),'zep'),
    pyt:['¿Quién arregla las sillas?','Kto naprawia krzesła?'],komu:['Pedro, el carpintero. Tiene cola, clavos y mucha paciencia.','Pedro, stolarz. Ma klej, gwoździe i dużo cierpliwości.'],moje:['Yo. Dame la silla y vuelve en un rato.','Ja. Daj mi krzesło i wróć za chwilę.'],dzieki:PEDRO.bierze,stop:q=>niesRota(q)});
  rodzaj('sillaLista',{es:'la silla',pl:'krzesło',w:.42,h:.9,d:.42,przod:1,bryla:q=>brylaKrzesla(kolor(q.sil),'nowa'),stop:q=>nieZaplacone(q)});
  function start(){placu();for(const id in KRZESLA){const c=KRZESLA[id];SIEDZENIA.push({typ:'banco',stala:1,x:MESA.x+c.x,y:MESA.y,z:MESA.z+c.z,k:c.k})}
    BY={};for(const s of SIEDZENIA)if(s.key){BY[s.key]=s;s.r0=s.prz?.r;if(s.dom==='rosa'&&hypot(s.x-rosaU[0],s.z-rosaU[1])<.5)s.npc=true;const D=DOMY[s.dom];/* przy tych krzesłach mieszkańcy jedzą: gdy krzesło jest u Pedra, stoi tam skrzynka */if(D?.ST)s.npc=[D.ST,...(s.dom==='benito'?Object.values(DOMOWNICY).map(o=>{const u=D.na(o.stol.x,o.stol.z);return{x:u.x,z:u.z,y:D.ST.y}}):[])].some(p=>hypot(p.x-s.x,p.z-s.z)<.35&&abs(p.y-s.y)<1)}}
  const psuje=s=>!!s.key&&s.dom!=='pedro',granica=(k,n)=>30+los(k,'g',n)*30,poczatek=k=>(k.startsWith('rosa')?.45+.25*los(k,'p'):.75*los(k,'p'))*granica(k,0);
  const zuzyj=(k,o)=>{const q=S().sil;q.z[k]=(q.z[k]??poczatek(k))+o;return q.z[k]>=granica(k,q.n[k]||0)};
  /* ---------- wspólne: liczy gospodarz ---------- */
  const stan=()=>S().sil??={dz:S().dz,z:{},n:{},r:{}},wIzbie=l=>W.wnetrza.some(I=>{const p=V(l.x,l.y+.4,l.z).applyMatrix4(I.m);return abs(p.x)<I.a&&abs(p.z)<I.b&&l.y+.4>I.y0&&l.y+.4<I.y1}),nikogo=(l,r)=>ludzie().every(q=>hypot((q.cx??q.x)-l.x,(q.cz??q.z)-l.z)>r);
  const wolno_=id=>{const q=npc[id];return q&&!q.wDomu&&!q.dom&&!q.iz&&!q.lezy&&!q.siad&&!rozm(id)},rzecz=k=>ladunek.wpis().find(([,l])=>l.sil===k),naDrzwi=(l,id)=>{const g=ladunek.podDrzwiami(id);Object.assign(l,{x:+g.x.toFixed(2),z:+g.z.toFixed(2),y:+W.grunt(g.x,g.z).toFixed(2),k:+g.k.toFixed(2)})};
  function peknij(k,kto){const s=BY[k],q=stan(),l={x:s.x,y:s.y,z:s.z,k:s.k};q.z[k]=0;/* gdzie siadają domownicy, tam staje skrzynka, a zepsute krzesło obok */if(s.npc)[l.x,l.z]=odbij(s.x-sin(s.k)*.8+cos(s.k)*.25,s.z-cos(s.k)*.8-sin(s.k)*.25,undefined,.24,s.y);if(kto===undefined)naDrzwi(l,wl(s));q.r[k]={f:'rota',dz:S().dz,h:teraz(),...(kto===undefined?{}:{kto})};
    ladunek.dodaj('sillaRota',{m:'z',x:+l.x.toFixed(2),y:+l.y.toFixed(2),z:+l.z.toFixed(2),k:+l.k.toFixed(2),dz:S().dz,sil:k})}
  const oddana=(k,id)=>{const q=stan(),r=q.r[k];delete S().lad.r[id];delete q.r[k];q.n[k]=(q.n[k]||0)+1;q.z[k]=0;if(r.nes!==undefined)powiedz(r.nes,{sil:{ok:wl(BY[k])}});else if(r.zapl&&r.kto!==undefined)powiedz(r.kto,{sil:{zapl:wl(BY[k])}})};
  function regula(kto,d){const q=stan(),k=d.k;if(!BY?.[k])return false;
    if(d.co==='siad'){if(q.r[k]||!psuje(BY[k]))return false;if(!zuzyj(k,3))return false;peknij(k,kto);powiedz(kto,{sil:{pek:k}});return true}
    const e=rzecz(k),r=q.r[k];if(!e||!r)return false;
    if(d.co==='plac'){if(r.f!=='lista'||r.pl)return false;r.pl=1;if(d.c>0)handel.regula(kto,{s:'pedro',za:min(9,d.c|0)});return true}
    if(d.co==='pon'){if(e[1].m!=='r'||e[1].kto!==kto||e[1].t!=='sillaLista')return false;r.nes=kto;oddana(k,e[0]);ladunek.waga();return true}
    return false}
  function host(dt){if((co+=dt)<1||!BY)return;co=0;const s=S(),q=stan(),T=teraz();let zm=false;
    /* od codziennego siadania: naraz psuje się najwyżej jedno krzesło u sąsiadów */
    if(q.dz!==s.dz&&s.h>=7.4){q.dz=s.dz;let raz=Object.values(q.r).some(r=>r.kto===undefined);for(const k in BY){const c=BY[k];if(!psuje(c)||q.r[k])continue;const g=zuzyj(k,(c.npc?2.2:.8)*(.6+.8*los(k,s.dz)));if(!g)continue;if(raz||wl(c)==='rosa'){q.z[k]=granica(k,q.n[k]||0)-1;continue}raz=true;peknij(k);zm=true}}
    for(const k in q.r){const r=q.r[k],c=BY[k];if(!c){delete q.r[k];continue}const o=wl(c),e=rzecz(k);if(!e){if(T-r.h>.2){delete q.r[k];q.n[k]=(q.n[k]||0)+1;zm=true}continue}
      const [id,l]=e,n=npc[o],wez=(kto,do_)=>{const w={t:l.t,sil:k,m:'n',id:kto,do:do_,h:T};for(const x in l)delete l[x];Object.assign(l,w);zm=true};if(l.m==='r')r.nes=l.kto;
      if(r.f==='rota'){if(l.m==='d'){if(r.nes!==undefined&&r.kto===undefined)powiedz(r.nes,{sil:{dzk:o}});Object.assign(r,{f:'pedro',h:T});delete r.nes;zm=true}
        else if(l.m==='z'){const pora=s.h>=10&&s.h<18.5&&(r.kto===undefined?T-r.h>2.4:s.dz>r.dz);
          if(!l.po&&pora&&!ladunek.wpis().some(([,x])=>x.m==='n'&&x.id===o)){if(wIzbie(l)){if(!nikogo(l,13))continue;naDrzwi(l,o)}l.po=o;l.h=T;zm=true}
          if(l.po&&n&&(wolno_(o)&&hypot(n.x-l.x,n.z-l.z)<1.15||T-l.h>3&&nikogo(l,22)&&nikogo(n,22)))wez(o,'pedro')}}
      else if(r.f==='pedro'){if(T-r.h>SCHNIE&&s.h>8.5&&s.h<19.5){Object.assign(r,{f:'lista',h:T,dz:s.dz});Object.assign(l,{t:'sillaLista',m:'z',dz:s.dz});if(r.kto===undefined){handel.przelew(o,'pedro',CENA);r.pl=1}zm=true}}
      else{const p=npc.pedro,g=W.DRZWI.pedro,d=W.DRZWI[o];
        if(l.m==='d'||l.m==='z'&&!l.po&&hypot(l.x-d.x,l.z-d.z)<3.4||l.m==='z'&&hypot(l.x-c.x,l.z-c.z)<3&&abs(l.y-c.y)<1){oddana(k,id);zm=true;continue}
        /* czyje krzesło czeka u Pedra, temu Pedro je odnosi: sąsiadom od razu, nam następnego dnia (wtedy płaci właściciel) */
        if(l.m==='z'&&!l.po&&(r.kto===undefined?T-r.h>.4:s.dz>r.dz)&&s.h>9&&s.h<18.6&&hypot(l.x-g.x,l.z-g.z)<7){l.po='pedro';l.h=T;zm=true}
        else if(l.m==='z'&&!l.po&&s.dz>r.dz+1&&nikogo(l,22)){oddana(k,id);zm=true;continue}
        if(l.po&&(wolno_('pedro')&&hypot(p.x-l.x,p.z-l.z)<1.15||T-l.h>3&&nikogo(l,22)&&nikogo(p,22))){if(!r.pl){handel.przelew(o,'pedro',CENA);r.pl=r.zapl=1}delete r.nes;wez('pedro',o)}}}
    if(zm)rozglos()}
  /* ---------- podnoszenie i płacenie ---------- */
  const blisko=(id,r=9)=>{const q=npc[id];return!!q&&q.jest!==false&&!q.wDomu&&!q.iz&&!q.lezy&&hypot(q.x-ja.x,q.z-ja.z)<r&&abs(q.y-ja.y)<3};
  function niesRota(q){const s=BY?.[q.sil],o=s&&wl(s),r=st().r[q.sil];if(!s||!r||r.kto!==undefined||q.po&&!blisko(o))return false;if(!blisko(o))return false;if(corro.poziom(o)<-1){rzuca(o,...STOI.sam,1);return true}rzuca(o,...STOI.prosi,1);return false}
  const cena=()=>cenaDla(CENA,corro.poziom('pedro'));
  function nieZaplacone(q){const r=st().r[q.sil];if(!r||r.pl||r.kto===undefined)return false;if(blisko('pedro'))rachunek(q.sil);else doSiebie(['Primero tengo que pagar a Pedro.','Najpierw muszę zapłacić Pedrowi.']);return true}
  function rachunek(k){const c=cena(),wezel=()=>{if(P.nudo||corro.poziom('pedro')<0)return mow('pedro',...PEDRO.nie);P.nudo={c,dz:S().dz};zapisz();graj('szelest',.10);zrob('sil',{co:'plac',k,c:0});mow('pedro',...PEDRO.wezel)};
    mow('pedro',...PEDRO.cena(LICZBY[c]),[{es:'Toma, aquí tienes el dinero.',pl:'Proszę, oto pieniądze.',f(){if(P.monety<c)return P.nudo?mow('pedro',...PEDRO.malo):wezel();P.monety-=c;zapisz();DZ.moneta();zrob('sil',{co:'plac',k,c});mow('pedro',...PEDRO.dzieki)}},{es:'¿Puedo pagar otro día?',pl:'Mogę zapłacić innym razem?',f:wezel}])}
  function opcje(id){const o=[];if(id!=='pedro')return o;const moje=Object.entries(st().r).filter(([,r])=>r.kto!==undefined);
    const l=moje.find(([,r])=>r.f==='lista'&&!r.pl),w=moje.find(([,r])=>r.f==='pedro');if(l||w)o.push({es:'¿Está lista mi silla?',pl:'Czy moje krzesło jest gotowe?',f:()=>l?rachunek(l[0]):mow('pedro',...PEDRO.jeszcze)});
    if(P.nudo)o.push({es:'Quiero pagar la silla.',pl:'Chcę zapłacić za krzesło.',f(){const c=P.nudo.c;if(P.monety<c)return mow('pedro',...PEDRO.malo);P.monety-=c;P.nudo=null;zapisz();DZ.moneta();zrob('handel',{s:'pedro',za:c});lubGo('pedro',.5);mow('pedro',...PEDRO.rozwiazuje)}});return o}
  /* pierwsze zdanie rozmowy, gdy coś jest na rzeczy */
  function potem(id){if(id==='pedro'&&P.nudo&&S().dz>P.nudo.dz&&P.nudo.p!==S().dz){P.nudo.p=S().dz;if(S().dz>P.nudo.dz+2)lubGo('pedro',-.3);zapisz();return PEDRO.wezelByl}
    const i=(P.silD||[]).findIndex(q=>q.id===id&&q.dz<S().dz);if(i>=0){P.silD.splice(i,1);zapisz();return WROCILO.potem}return null}
  /* łapy po wychodku: kto stoi blisko, ten czasem pyta */
  function lapy(id){if(!P.lapy||P.lapy.p||teraz()-P.lapy.t>2.5||teraz()<P.lapy.t||los(id,P.lapy.t)>.6)return false;P.lapy.p=1;zapisz();
    mow(id,...LAPY.pyta,[{es:'Sí, claro, con mucho jabón.',pl:'Tak, jasne, i to z dużą ilością mydła.',f(){lubGo(id,-.3);mow(id,...LAPY.tak)}},{es:'Uy, se me ha olvidado.',pl:'Oj, wyleciało mi z głowy.',f(){lubGo(id,.2);mow(id,...LAPY.nie)}}]);return true}
  function wiesc(d){if(d.pek){if(ja.law?.key===d.pek){pek={t:0,k:d.pek};ja.law.oc=.66;graj('trzask',.30,{v:.9});const o=wl(BY[d.pek]);setTimeout(()=>doSiebie(PEKLO.ja),500);setTimeout(()=>{if(o==='rosa'?blisko('rosa',14)||npc.rosa?.stol:hypot(npc[o]?.x-ja.x,npc[o]?.z-ja.z)<8&&!npc[o].lezy)rzuca(o,...PEKLO[o==='rosa'?'rosa':'dom'],1)},2300)}}
    else if(d.ok){lubGo(d.ok,1);zapisz();if(hypot(npc[d.ok]?.x-ja.x,npc[d.ok]?.z-ja.z)<14)setTimeout(()=>rzuca(d.ok,...WROCILO[d.ok==='rosa'?'rosa':'w'],1),700)}
    else if(d.zapl){(P.silZ??=[]).push(d.zapl);zapisz()}
    else if(d.dzk){lubGo(d.dzk,.5);(P.silD??=[]).push({id:d.dzk,dz:S().dz});zapisz()}}
  /* ---------- siadanie ---------- */
  const budki=()=>[...Z.drz.map(o=>({sr:o.sr,y:o.y1,k:o.ry,otw:o.kat>.2,mis:o.mis})),...(WYG.sr?[{sr:WYG.sr,y:WYG.y1,k:WYG.ry,otw:WYG.kat>.2}]:[])];
  const zajete=(x,z,y)=>Object.values(npc).some(q=>q.jest!==false&&(q.siad||q.siadQ||q.cel||q.stol)&&hypot((q.siadQ||q).x-x,(q.siadQ||q).z-z)<.42&&abs(q.y-y)<1.3)||Object.values(osoby).some(q=>hypot(q.x-x,q.z-z)<.42&&abs(q.y-y)<1.3);
  const miejsca=s=>s.sz?[-1,1].map(e=>({x:s.x+cos(s.k)*s.sz*e,z:s.z-sin(s.k)*s.sz*e})):[{x:s.x,z:s.z}];
  /* dokąd się wstaje: pierwsze wolne miejsce obok, a w ostateczności tam, skąd się przyszło */
  function wyjscie(s,m){for(const [a,b] of [[0,.66],[.62,.32],[-.62,.32],[.66,-.1],[-.66,-.1],[.5,-.6],[-.5,-.6],[0,.9]]){const x=m.x+cos(s.k)*a+sin(s.k)*b,z=m.z-sin(s.k)*a+cos(s.k)*b,[u,v]=odbij(x,z,undefined,.26,s.y);if(hypot(u-x,v-z)<.03&&abs(W.grunt(x,z,s.y+.4)-s.y)<.3)return{x,z}}return{x:ja.x,z:ja.z}}
  const NAZWY={silla:['la silla','krzesło'],taburete:['el taburete','stołek, taboret'],banco:['el banco','ławka'],caja:['la caja','skrzynka']};
  function siadaj(s,m){const n=NAZWY[s.key&&st().r[s.key]?'caja':s.typ];ja.law={x:m.x,z:m.z,y:s.y,k:s.k,wyj:wyjscie(s,m),t:0,k0:ja.k,key:s.key};ja.idzie=null;poznaj('sentarse','siadać',['Me siento un rato.','Siadam na chwilę.'],true);poznaj(...n,null,true);if(s.key&&!st().r[s.key]){graj('skrzyp',.07,{v:1.2,za:.35});if(psuje(s))zrob('sil',{co:'siad',k:s.key})}}
  const wBudce=()=>budki().find(b=>hypot(b.sr.x-ja.x,b.sr.z-ja.z)<.62&&abs(b.y-ja.y)<.9);
  function oferty(daje,patrzy,of,wn){if(!BY)return;const m=ladunek.mam();
    /* naprawione krzesło wraca dokładnie na swoje miejsce */
    if(m?.t==='sillaLista'){const s=BY[m.sil];if(s&&hypot(s.x-ja.x,s.z-ja.z)<3&&abs(s.y-ja.y)<.8)daje(patrzy(s.x,s.y+.3,s.z,3,.7,[.4,.5,.4])*1.4+.35,()=>of('la silla','krzesło','Ponla en su sitio',()=>{DZ.stuk();zrob('sil',{co:'pon',k:m.sil})}))}
    if(m||ja.law||ja.siedzi||ja.stol||ja.lezy||ja.drab)return;
    const b=wBudce();if(b){const x=b.sr.x-sin(b.k)*.44,z=b.sr.z-cos(b.k)*.44;return daje(patrzy(x,b.y+.42,z,1.6,.5,[.4,.25,.3]),()=>of('el retrete','wychodek, ustęp','Siéntate',()=>{if(b.otw)return doSiebie(LAPY.drzwi);const k=b.k;ja.law={x,z,y:b.y,k,wyj:{x:b.sr.x,z:b.sr.z},t:0,k0:ja.k,oc:1.14,wc:.01};ja.idzie=null}))}
    for(const o of wn?[]:budki()){const p=o.mis;if(!p||hypot(p.x-ja.x,p.z-ja.z)>3)continue;daje(patrzy(p.x,p.y+.70,p.z,2.3,.42,[.25,.2,.25]),()=>of('la palangana','miska do mycia','Lávate las manos',()=>zapasy.myj(V(p.x,p.y+.72,p.z),'lavarse las manos','myć ręce',['Me lavo las manos con agua y jabón.','Myję ręce wodą z mydłem.'],0)))}
    for(const s of SIEDZENIA){if(abs(s.x-ja.x)>3.2||abs(s.z-ja.z)>3.2||abs(s.y-ja.y)>.7||s.key&&st().r[s.key]&&!s.npc||s.nie?.())continue;let naj=null;for(const p of miejsca(s)){const d=hypot(p.x-ja.x,p.z-ja.z);if(!zajete(p.x,p.z,s.y)&&(!naj||d<naj.d))naj={...p,d}}if(!naj)continue;
      daje(patrzy(naj.x,s.y+.45,naj.z,2.4,.42,[.24,.16,.24]),()=>of(...NAZWY[s.key&&st().r[s.key]?'caja':s.typ],'Siéntate',()=>siadaj(s,naj)))}}
  /* ---------- sąsiedzi na ławkach ---------- */
  const dzis=(()=>{let d=-1,l=[];return dz=>{if(d!==dz){d=dz;l=[];const b=SIEDZENIA.filter(s=>s.sz===.43);for(const [i,[id,h]] of ODPOCZYNEK.entries())if(los(i,dz,'odp')<.45&&b.length){const s=b[los(id,dz,'l')*b.length|0],m=miejsca(s)[los(id,dz,'m')<.5?0:1];l.push({id,h0:h+los(id,dz,'h')*.25,s,m})}}return l}})();
  const siadl={},byl={};let przy=0;
  const mokro=C=>{const d=deszcz(C.dz,C.h);return d.pada>0||d.idzie!=null&&d.idzie<.4||d.po!=null&&d.po<1},slot=(id,C)=>mokro(C)?undefined:dzis(C.dz).find(e=>e.id===id&&C.h>=e.h0&&C.h<e.h0+TRWA),przed=e=>({x:e.m.x+sin(e.s.k)*.72,z:e.m.z+cos(e.s.k)*.72});
  function plan(id,C){if(!BY)return null;const e=slot(id,C);if(!e||!C.proba&&(byl[id]===C.dz||zajete(e.m.x,e.m.z,e.s.y)&&!siadl[id]))return null;return{...przed(e),k:e.s.k,dokl:1}}
  function sadzaj(dt){const C={h:S().h,dz:S().dz};for(const e of dzis(C.dz)){const q=npc[e.id];if(!q||siadl[e.id]||slot(e.id,C)!==e||byl[e.id]===C.dz||window.BEZ_SPACERU)continue;if(cel(e.id)||q.cel||q.siad||q.siadQ||q.iz||q.tr||q.zaj||rozm(e.id))continue;const p=przed(e);if(hypot(q.x-p.x,q.z-p.z)>.4||zajete(e.m.x,e.m.z,e.s.y))continue;siadl[e.id]=e;byl[e.id]=C.dz;usiadz(e.id,{x:e.m.x,z:e.m.z,k:e.s.k})}
    for(const id in siadl){const e=siadl[id],q=npc[id];if(C.dz!==byl[id]||(C.h>e.h0+TRWA||mokro(C))&&!rozm(id)||cel(id)){delete siadl[id];wstan(id);continue}
      if(!q.siad||rozm(id)||ja.jask)continue;const d=hypot(q.x-ja.x,q.z-ja.z),zn=S().dz+id;
      if(ja.law&&d<1.1){przy+=dt;if(przy>4&&P.cercaZ!==zn&&CERCA[id]){P.cercaZ=zn;lubGo(id,.3);zapisz();rzuca(id,...CERCA[id],1)}}
      else if(d<4.2&&corro.poziom(id)>=0&&P.sitioZ!==S().dz&&!otwarte()&&!ja.law){const m=miejsca(e.s).find(m=>hypot(m.x-e.m.x,m.z-e.m.z)>.3);if(m&&!zajete(m.x,m.z,e.s.y)){P.sitioZ=S().dz;zapisz();rzuca(id,...HAY_SITIO,1)}}}
    if(!ja.law)przy=0}
  /* ---------- co klatkę ---------- */
  function widok(){const R=st().r,N=st().n;for(const k in BY){const s=BY[k],brak=R[k]?1:0,w=brak?2:N[k]?1:0,d=s.dom!=='rosa'||hypot(s.x-ja.x,s.z-ja.z)<45;if(s.w!==w){s.w=w;s.g.clear();if(!brak)s.g.add(brylaKrzesla(s.kol,w?'nowa':''));else if(s.npc)s.g.add(brylaSkrzynki());if(s.prz)s.prz.r=brak&&!s.npc?-9:s.r0}if(s.dom==='rosa')s.g.visible=d}}
  function tyk(dt){if(!BY)start();widok();const q=ja.law;
    if(pek){pek.t+=dt;if(q){q.oc=pek.t<.12?1.10:.66;ja.k+=.35*dt*(pek.t<.5?1:0);if(pek.t>1.5&&!q.w)q.w=.01}else pek=null;if(pek&&pek.t>2.5)pek=null}
    if(q?.wc){const t0=q.wc,t=q.wc=t0+dt,co=(a,f)=>{if(t0<a&&t>=a)f()};co(2.6,()=>graj('kartka',.12));co(4.2,()=>{graj('szelest',.14);poznaj('ir al baño','iść do toalety',['Cada mañana voy al baño.','Każdego ranka idę do toalety.'],true)});co(5.6,()=>{P.lapy={t:teraz()};zapisz();q.w=.01;doSiebie(LAPY.ja)})}
    if(gram())sadzaj(dt);
    for(const id of P.silZ||[])if(blisko(id,5)&&!otwarte()&&!rozm(id)){P.silZ=P.silZ.filter(x=>x!==id);lubGo(id,-.3);zapisz();rzuca(id,...WROCILO.zapl);break}}
  return{regula,host,wiesc,opcje,potem,lapy,oferty,plan,tyk,siedzi:id=>!!siadl[id],umyte(){if(P.lapy){P.lapy=null;zapisz()}},
    cel(id){for(const [,l] of ladunek.wpis())if(l.sil&&l.m==='z'&&l.po===id)return{x:l.x,z:l.z,k:l.k,v:1.7};return null},
    test:{BY:()=>BY,SIEDZENIA,peknij,granica,dzis,budki,siadaj,teraz}}}
