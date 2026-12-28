/* Kolejki: przed południem ustawia się ogonek do straganu Loli, a po południu do piekarni, bo na podwieczorek i kolację
   potrzebny jest świeży chleb. Kto dochodzi, pyta, kto jest ostatni, staje za nim i przesuwa się o krok, gdy ktoś odejdzie z zakupami.
   Kto i o której przychodzi, wynika z numeru dnia; kto już stoi i kogo się obsługuje, prowadzi gospodarz (S.cola[sprzedawca] =
   {l: ogonek, byli, z: od kiedy trwa obsługa pierwszej osoby, d: brakuje jej monet}). Osoba grająca staje na końcu tak samo jak inni.
   Sama rozmowa przy ladzie to zwykłe spotkanie z charla.js, więc monety, siatka i niesienie zakupów do domu działają jak zawsze. */
import * as W from './swiat.js';
import {GODZ,idzie} from './czas.js';
import {ZAJECIA,przyMiejscu} from './zajecia.js';
import {rozpisz} from './charla.js';
import {partidas} from './letras-dane.js';
import {KOLEJKA,PYTA,PYTA_PO,JA,ZAMNA,HAYCOLA,GRUNE,TWOJA,NIKT,NIEMA,OCZEKA,CZEKA} from './cola-dane.js';
const {sin,cos,hypot,atan2,floor,min,max}=Math,kat=(a,b)=>atan2(b.x-a.x,b.z-a.z);
/* gdzie stoi pierwsza osoba i dokąd ciągnie się ogonek */
const OGONEK={kram:[[-5.75,7.55],[-5.20,6.72],[-4.62,5.92],[-3.93,5.22],[-3.12,4.72],[-2.35,5.35],[-2.0,6.3]],paco:[[9.12,7.62],[8.58,6.84],[7.86,6.24],[6.95,6.05],[6.05,6.35],[5.35,7.0]]};
/* tyle godzin czeka się na kogoś spóźnionego */
const SPOZN=.75;
export const SPRZEDAJA=['kram','paco'];
/* kto kiedy przychodzi: [id, godzina]; z jednego domu chodzi jedna osoba */
export function klienci(dz,sp){const d2=dz%2,d3=dz%3,l=[];
  if(sp==='kram'){const d6=dz%6,o=(/* w dni nieparzyste część mieszkańców schodzi na molo zobaczyć barkę (muelle-dane.js) */d6===1?['maria','ines']:d6===5?['maria','duende','rosa']:d2?['maria','duende','ines']:['pedro','ines',d3!==1?'rosa':'maria']).filter(Boolean),p=dz%o.length;/* z portu i z młyna idzie się najdłużej, więc stamtąd przychodzą na końcu */[...o.slice(p),...o.slice(0,p)].slice(0,3).concat(d6===0?'mar':dz%2?'carmen':'benito').forEach((id,i)=>l.push({id,h:10.98+i*.085+(dz*7+i*5)%4*.012+(i>2?.14:0)}))}
  else{/* kto o tej porze układa słowa przy stoliku, ten nie stoi w kolejce, a gdy gra Paco, piekarnia jest po południu zamknięta */const graja=partidas(dz).filter(q=>q.h0<18.6).flatMap(q=>[q.a,q.b]);if(graja.includes('paco'))return l;(/* gdy ktoś idzie do Luz po świece, ona zostaje u siebie */[d2?'trini':'nico',dz%3===2?'luz':'rosa',d2?0:'luis','ladron'].filter(Boolean)).filter(id=>!graja.includes(id)).forEach((id,i)=>l.push({id,h:17.06+i*.10+(id==='luis'?.16:id==='ladron'?.10:0)}))}
  return l}
export function stworzCole(G){
  const {npc,ja,P,LUDZIE,charla,corro}=G,S=()=>G.S(),imie=id=>LUDZIE[id].i,zaj_={},zdarz={};let bylo={},stoje=0,wpych={},rachuby={},ruszyl={};
  const stan=(sp,dz=S().dz)=>{const c=S().cola;return c&&c.dz===dz?c[sp]:null},kobieta=id=>/^(maria|carmen|rosa|ines|mar|luz|trini|nuria|remedios)$/.test(id);
  const sprz={},gdzieSp=sp=>sprz[sp]??=(()=>{if(sp==='kram')return przyMiejscu(ZAJECIA.kram[0]);const m=W.DRZWI.paco;return{x:m.x+sin(m.k)*.25,z:m.z+cos(m.k)*.25,k:m.k}})();
  const slot=(sp,i)=>{const o=OGONEK[sp],n=min(i,o.length-1),[x,z]=o[n],p=n?{x:o[n-1][0],z:o[n-1][1]}:gdzieSp(sp);return{x,z,k:kat({x,z},p)}};
  /* co się robi, czekając: łapy złożone, przestępowanie z nogi na nogę, zaglądanie, ile jeszcze osób */
  const czeka=(id,i)=>zaj_[id+i]??={v:CZEKA.v,zd:CZEKA.zd(imie(id)),k:[0,.75,.3],rz:{},r(t,u){const h=u.h,f=(t*.11+id.length*.37)%1,z=f<.34?0:f<.62?1:2,a=sin(t*1.3+id.length);
    if(z===1&&i>1){u.chwyt(2,-.10*h,.70*h,.24*h);u.chwyt(1,.07*h,.38*h,.22*h);return{poch:.05,obr:.10*a,p:-1.1,l:-.5}}
    if(z===2){u.chwyt(1,.17*h,.33*h,.04*h);u.chwyt(2,-.17*h,.33*h,.04*h);return{poch:-.02,obr:.06*a,skok:.010*max(0,sin(t*6.5))}}
    u.chwyt(1,.035*h,.38*h,.25*h);u.chwyt(2,-.035*h,.37*h,.24*h);return{poch:.03,obr:.14*sin(t*.6+id.length)}}};
  /* obsługa pierwszej osoby jako spotkanie: te same zdania, gesty, moneta i siatka co przy innych zakupach */
  function zdarzenie(sp){const c=stan(sp),kto=c?.l[0];if(!c||typeof kto!=='string'||!c.z)return null;const kl=S().dz+sp+kto+c.z+(c.d||0);if(zdarz[sp]?.kl===kl)return zdarz[sp];
    let w=KOLEJKA[sp+'+'+kto];if(!w)return null;if(c.d){const D=w[floor(S().dz/2)%w.length];w=[{t:'la deuda',m:0,rz:D.rz,daj:4,l:[D.l[0],...NIEMA.map((n,i)=>[i%2?sp:kto,...n])]}]}
    const p=gdzieSp(sp),m=slot(sp,0),e={kl,n:'cola:'+sp+'+'+kto,h0:c.z,m:{[sp]:{x:p.x,z:p.z,k:kat(p,m),stoi:1},[kto]:m},kto:[sp,kto],w,sp,ile:1,kr:1,od:floor(S().dz/2)+c.byli.length};return zdarz[sp]=rozpisz(e,S().dz)}
  /* kto dokąd idzie */
  function plan(id,C){const {dz,h}=C;for(const sp of SPRZEDAJA){const Z=klienci(dz,sp);if(!Z.length)continue;const od=Z[0].h,c=stan(sp,dz);
      if(id===sp){if(h<od-.14||h>od+2)continue;if(c?!(c.l.length||Z.some(z=>!c.byli.includes(z.id)&&h<z.h+SPOZN)):h>od+.9)continue;const p=gdzieSp(sp);return{x:p.x,z:p.z,k:kat(p,slot(sp,0)),pilne:1,dokl:1}}
      const z=Z.find(z=>z.id===id);if(!z||c?.byli.includes(id))continue;const i=c?c.l.indexOf(id):-1;
      if(i>=0){const m=slot(sp,i);return i?{...m,pilne:1,dokl:1,zaj:czeka(id,i),v:1.0}:{...m,pilne:1,dokl:1,v:1.0}}
      const m=slot(sp,c?.l.length||0),q=npc[id];if(h>=z.h+SPOZN||C.proba&&h>z.h+.35)continue;const kl=dz+sp+id;/* wychodzi tak, żeby zdążyć; kto już ruszył, ten dojdzie */if(C.proba?h>=z.h-.1:ruszyl[id]===kl||h>=z.h-.03-(q?idzie(q,m,1.6):0)){if(!C.proba)ruszyl[id]=kl;return{...m,pilne:1,dokl:1,v:q?min(2.1,max(1.45,hypot(q.x-m.x,q.z-m.z)*1.3/max(4,(z.h-h)*GODZ))):1.45}}}
    return null}
  const blisko=(q,m,d)=>!!q&&hypot(q.x-m.x,q.z-m.z)<d,miejsceNr=j=>corro.osobaNr(j);
  /* ogonek prowadzi gospodarz */
  function host(dt){const s=S(),{h,dz}=s;if(!s.cola||s.cola.dz!==dz){s.cola={dz};rachuby={}}let zm=0;
    for(const sp of SPRZEDAJA){const Z=klienci(dz,sp);if(!Z.length)continue;const od=Z[0].h;let c=s.cola[sp];if(h<od-.12||h>od+2.2){if(c?.l.length){c.l=[];c.z=0;zm=1}continue}
      c??=s.cola[sp]={l:[],byli:[],z:0};const R=rachuby[sp]??={cz:0,mow:0,dal:{}};
      for(const z of Z){if(c.l.includes(z.id)||c.byli.includes(z.id))continue;if(h>z.h+SPOZN){c.byli.push(z.id);zm=1;continue}const q=npc[z.id];if(h>=z.h-.3&&q&&!q.iz&&q.jest!==undefined&&blisko(q,slot(sp,c.l.length),1.15)){c.l.push(z.id);zm=1}}
      /* kto odszedł z ogonka, traci miejsce */
      c.l.forEach((g,i)=>{const ja_=typeof g==='number',p=ja_?miejsceNr(g):npc[g],dal=!p||!blisko(p,slot(sp,i),ja_&&!i?4.2:2.6);R.dal[g]=dal?(R.dal[g]||0)+dt:0});const zost=c.l.filter(g=>(R.dal[g]||0)<(typeof g==='number'?4:6));if(zost.length!==c.l.length){for(const g of c.l)if(!zost.includes(g)&&typeof g==='string')c.byli.push(g);if(c.l[0]!==zost[0])c.z=0;c.l=zost;zm=1}
      const g=c.l[0],dalej=()=>{c.byli.push(g);c.l.shift();c.z=0;c.d=0;R.cz=R.mow=0;zm=1};if(g===undefined){c.z=0;continue}
      const u=npc[sp];
      if(typeof g==='string'){const q=npc[g];if(!c.z){R.cz+=dt;/* ktoś zastawia ladę: po chwili kupuje się zza jego pleców */if((!q.tr||R.cz>6)&&blisko(q,slot(sp,0),R.cz>6?2.5:.95)&&!u.tr&&blisko(u,gdzieSp(sp),1.2)&&!corro.uczestnicy(sp).length){const D=KOLEJKA[sp+'+'+g];c.d=D&&G.ma(g)<D[0].m?1:0;c.z=+(h+.010).toFixed(4);R.cz=0;zm=1}else if(R.cz>40)dalej()}else{const e=zdarzenie(sp);if(!e||h>=e.h1)dalej()}}
      else{if(!c.z){c.z=+h.toFixed(4);R.cz=0;zm=1}const mowi=corro.uczestnicy(sp).includes(g);R.cz=mowi?0:R.cz+dt;if(mowi)R.mow=1;else if(R.mow&&R.cz>1.2||R.cz>32)dalej()}}
    if(zm)G.rozglos()}
  const mowi=(id,[es,pl],g)=>charla.powiedz(id,es,pl,max(2,1+es.length*.07),g),los=(l,k)=>l[((k%l.length)+l.length)%l.length];
  let kolej=[];const potem=(s,f)=>kolej.push({s,f});
  return{plan,host,stan,zdarzenia:()=>{const l=[];for(const sp of SPRZEDAJA){const e=zdarzenie(sp);if(e)l.push(e)}return l},
    slot,
    regula(kto,d){const c=SPRZEDAJA.includes(d.sp)&&stan(d.sp);if(!c)return;const i=c.l.indexOf(kto);if(d.w&&i<0&&c.l.length)c.l.push(kto);else if(!d.w&&i>=0){c.l.splice(i,1);if(!i)c.z=0}else return;const R=rachuby[d.sp];if(R)R.dal[kto]=0;G.rozglos()},
    /* kto się wpycha, usłyszy, że jest kolejka */
    zastawia(id){const c=stan(id),nr=G.nr();if(!c?.l.length||c.l[0]===nr||G.cel(id)||P.intro<2)return false;const wOg=c.l.includes(nr);mowi(id,HAYCOLA[id],'dlon');G.poznaj('la cola','kolejka; ogon',null,true);
      if(!wOg){const b=c.l.filter(g=>typeof g==='string').at(-1),k=S().dz+id;if(b){wpych[k]=(wpych[k]||0)+1;potem(2.1,()=>mowi(b,GRUNE[b],'biodra'));if(wpych[k]>1){G.lubGo(b,-.5);G.zapisz()}}}return true},
    opcje(id){for(const sp of SPRZEDAJA){const c=stan(sp);if(!c||c.l.indexOf(id)<0)continue;const nr=G.nr(),jest=c.l.includes(nr),ost=c.l.at(-1);
        return[...(jest?[]:[{es:'¿Quién es el último?',pl:'Kto jest ostatni?',f:()=>{G.poznaj('el último','ostatni',null,true);if(ost===id){G.zrob('cola',{sp,w:1});G.mow(id,...JA[id])}else if(typeof ost==='string')G.mow(id,`${kobieta(ost)?'La última':'El último'} es ${imie(ost)}.`,`Ostatni${kobieta(ost)?'a':''} jest ${imie(ost)}.`);else G.mow(id,'Mira, allí atrás.','Popatrz, tam z tyłu.')}}]),{es:OCZEKA.es,pl:OCZEKA.pl,f:()=>G.mow(id,...OCZEKA.odp[id])}]}return[]},
    tyk(dt){kolej=kolej.filter(k=>(k.s-=dt)>0||(k.f(),false));const nr=G.nr(),s=S();for(const sp of SPRZEDAJA){const c=stan(sp),l=c?.l||[],b=bylo[sp]||[],kl=l.join();
        if(c&&b.join()!==kl){const n=l.at(-1),p=l.at(-2);
          if(l.length>b.length&&n!==undefined&&!b.includes(n)){if(typeof n==='string'&&typeof p==='string'){const w=S().h<12?PYTA:PYTA_PO;mowi(n,los(w,s.dz+n.length),'dlon');potem(1.7,()=>mowi(p,JA[p],'mach'))}else if(n===nr){G.poznaj('hacer cola','stać w kolejce',['Hago cola delante del puesto.','Stoję w kolejce przed straganem.'],true);if(typeof p==='string')potem(.4,()=>mowi(p,los(ZAMNA,s.dz+p.length),'tak'))}}
          if(l[0]===nr&&b[0]!==nr)potem(.5,()=>mowi(sp,TWOJA[sp],'dlon'));if(b[0]===nr&&l[0]!==nr&&!bylo.mow&&hypot(ja.x-slot(sp,0).x,ja.z-slot(sp,0).z)<3)potem(.2,()=>mowi(sp,NIKT[sp],'obie'));bylo[sp]=[...l]}
        if(l[0]===nr)bylo.mow=ja.rozmowca===sp&&G.otwarte()||bylo.mow;else if(!SPRZEDAJA.some(q=>stan(q)?.l[0]===nr))bylo.mow=false;
        /* staje na końcu: wystarczy chwilę postać za ostatnią osobą */
        if(l.length&&!l.includes(nr)&&G.wolno()){const m=slot(sp,l.length);if(hypot(ja.x-m.x,ja.z-m.z)<.80&&Math.abs(ja.y-W.ziemia(m.x,m.z))<1){stoje+=dt;if(stoje>1.1){stoje=-3;G.zrob('cola',{sp,w:1})}}else if(hypot(ja.x-m.x,ja.z-m.z)<4)stoje=min(0,stoje+dt)}}},
    stanT:()=>({s:S().cola,z:SPRZEDAJA.map(sp=>[sp,klienci(S().dz,sp)])})}}
export const SLOWA_KOLEJKI=()=>[CZEKA.v,['el último','ostatni'],['la cola','kolejka; ogon']];
