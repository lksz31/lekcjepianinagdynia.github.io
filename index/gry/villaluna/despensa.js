/* Spiżarnie sąsiadów: codziennie komuś czegoś brakuje. Mówi o tym sam, w rozmowie albo mimochodem, i na tym koniec: nikt nie zleca
   przynoszenia. Kto akurat ma tę rzecz w plecaku, może ją dać albo sprzedać. Zapłata wychodzi z prawdziwej kieszeni mieszkańca
   (S.kasa z handel.js), a następnego dnia słychać, co z tej rzeczy powstało, i czasem jest rewanż.
   Kto już dostał, trzyma gospodarz (S.desp = {dz, l:[id]}), a co komu dana osoba dała, ma u siebie (P.desp). */
import {RZECZY} from './dane.js';
import {BRAKI,DAR,KUPUJE,NIC,NIC_ZLE,BRAK_KASY,JUZ,INTERES,PYTANIA_D as Q} from './despensa-dane.js';
import {skupDla} from './handel.js';
const {max,min,floor}=Math;
const los=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
/* mniej więcej co trzecia osoba ma danego dnia jakiś brak; ten sam nie wraca dzień po dniu */
export function brak(id,dz){const l=BRAKI[id];if(!l||los('brak',id,dz)>.36||los('brak',id,dz-1)<=.36)return null;return l[floor(dz/2)%l.length]}
export function stworzDespense(G){
  const {P,LUDZIE,corro,zrob,poznaj,lubGo,zapisz}=G,S=()=>G.S(),st=(id,kto)=>corro.poziom(id,kto),mow=(id,z)=>G.mow(id,...z);
  const dzis=()=>{const s=S();return s.desp?.dz===s.dz?s.desp:null},ma=id=>dzis()?.l.includes(id);
  const D=()=>{const d=P.desp??={};if(d.dz!==S().dz){d.dz=S().dz;d.pyt=[];d.int=[]}return d};
  const cena=(id,i,kto)=>max(1,min(skupDla(RZECZY[i][3],st(id,kto)),30));
  const wolnoDac=i=>P.plecak[i]>0;
  function daj(id,i,c){if(!wolnoDac(i))return;P.plecak[i]--;zapisz();zrob('desp',{id,i,c:c?1:0})}
  function opcje(id){if(!BRAKI[id])return[];const o=[],d=D(),b=brak(id,S().dz),zle=st(id)<0;
    if(!d.pyt.includes(id))o.push({es:Q.brak[0],pl:Q.brak[1],f:()=>{d.pyt.push(id);zapisz();if(zle)return mow(id,NIC_ZLE);if(!b)return mow(id,NIC[(S().dz+id.length)%NIC.length]);if(ma(id))return mow(id,JUZ);poznaj(RZECZY[b.i][0],RZECZY[b.i][1],null,true);mow(id,b.b)}});
    /* propozycja pojawia się dopiero, gdy wiadomo, czego brakuje, a rzecz jest w plecaku */
    if(b&&!zle&&!ma(id)&&(d.pyt.includes(id)||d['w'+id])&&wolnoDac(b.i))o.push({es:Q.dam[0],pl:Q.dam[1],f:()=>daj(id,b.i,0)},{es:Q.sprz[0],pl:Q.sprz[1],f:()=>daj(id,b.i,1)});
    if(INTERES[id]&&!d.int.includes(id))o.push({es:Q.interes[0],pl:Q.interes[1],f:()=>{d.int.push(id);zapisz();const r=G.ma(id)/(G.zwykle(id)||1);mow(id,INTERES[id][r<.72?0:r>1.3?2:1])}});
    return o}
  /* liczy gospodarz: druga osoba mogła być szybsza, a mieszkaniec może nie mieć tylu monet */
  function regula(kto,{id,i,c}){const s=S(),b=brak(id,s.dz);if(!Object.hasOwn(BRAKI,id)||!b||b.i!==i)return;if(!s.desp||s.desp.dz!==s.dz)s.desp={dz:s.dz,l:[]};const l=s.desp.l;
    if(l.includes(id))return G.powiedz(kto,{desp:{id,i,zwrot:1,juz:1}});let m=0;if(c){m=min(cena(id,i,kto),G.ma(id));if(m<1)return G.powiedz(kto,{desp:{id,i,zwrot:1}});G.zKasy(id,m)}
    l.push(id);G.rozglos();G.powiedz(kto,{desp:{id,i,m,c}})}
  function wiesc({id,i,m,c,zwrot,juz}){if(zwrot){P.plecak[i]=(P.plecak[i]||0)+1;zapisz();return mow(id,juz?JUZ:BRAK_KASY)}
    const l=P.despS??=[];l.push({id,i,dz:S().dz,c:c?1:0});if(l.length>12)l.shift();lubGo(id,c?.3:1.2);if(m)G.dostan({monety:m},1);zapisz();mow(id,c?KUPUJE[id]:DAR[id])}
  /* następnego dnia (albo później, gdy się wreszcie spotkamy): co z tego wyszło */
  function potem(id){const l=P.despS;if(!l)return null;const n=l.findIndex(q=>q.id===id&&q.dz<S().dz);if(n<0)return null;const q=l.splice(n,1)[0],b=BRAKI[id].find(b=>b.i===q.i);zapisz();if(!b)return null;if(b.dar&&!q.c)G.potem(1.2,()=>G.dostan({[b.dar]:1}));/* rewanż należy się za prezent, nie za sprzedaż */
    if(q.c&&b.dar)return[b.po[0].split(' Toma')[0],b.po[1].split(' Masz,')[0].split(' Weź')[0]];return b.po}
  /* mówi o braku mimochodem, gdy ktoś przechodzi obok */
  function wola(id){const b=brak(id,S().dz),d=D();if(!b||ma(id)||d['w'+id]||st(id)<0||S().h<7||S().h>20||los('mowi',id,S().dz)>.6)return null;d['w'+id]=1;zapisz();return b.b}
  return{opcje,regula,wiesc,potem,wola,brak}}
