/* Słowa o chmurach (życzenie OP). Uczy się ich, patrząc w niebo: kto przez chwilę przygląda się chmurze, myśli o niej po hiszpańsku jedno zdanie
   i ma nowe słowo; te same chmury podpisuje zdjęcie z polaroida. Marina, Pedro i María mówią, co chmury zapowiadają («¿Qué dicen las nubes?»).
   Jaka chmura jest w danym miejscu, mówi `co(w)`: odczytuje małą kopię mapy nieba (nubes.male) i układ warstw z nubes-dane.js. Nic nie idzie siecią. */
import {V,kam} from './silnik.js';
import {nubes} from './nubes.js';
const {sin,cos,asin,atan,atan2,abs,hypot,sqrt,max,PI}=Math;
export const NUBES={
  'el cirro':['cirrus, chmura pierzasta','Un cirro. Parece el bigote de un gato muy viejo.'],
  'el cúmulo':['cumulus, chmura kłębiasta','Un cúmulo. Parece una oveja sin patas.'],
  'el estrato':['stratus, chmura warstwowa','Un estrato. El cielo se ha puesto una manta gris.'],
  'el nimbo':['nimbus, chmura deszczowa','Un nimbo. Es gris y viene con la barriga llena de agua.'],
  'el cumulonimbo':['cumulonimbus, wysoka chmura burzowa','Un cumulonimbo. ¡Qué nombre tan alto para una nube tan larga!'],
  'el yunque':['kowadło; płaski szczyt chmury burzowej','Esa nube tiene un yunque encima. ¿Quién trabaja ahí arriba?'],
  'la nube de tormenta':['chmura burzowa','Una nube de tormenta. Hoy el cielo se ha levantado de mal humor.'],
  'el frente':['front (w pogodzie)','Ahí viene el frente. Camina más rápido que yo.'],
  'el claro':['przejaśnienie','¡Un claro! El cielo ha abierto una ventana.']};
export const SLOWA_NUBES=()=>Object.entries(NUBES).map(([es,q])=>[es,q[0]]);
export const PREGUNTA=['¿Qué dicen las nubes?','Co mówią chmury?'];
/* co zapowiada niebo: rodzaj → kto → zdanie; `w`: słowo, które przy okazji zostaje */
export const DICEN={
  cirro:{w:'el cirro',mar:['Son cirros. Si después el cielo se pone blanco, viene lluvia.','To cirrusy. Jeśli potem niebo zrobi się białe, idzie deszcz.'],pedro:['Cuando el cielo tiene plumas, yo guardo la madera.','Kiedy niebo ma pióra, chowam drewno.'],maria:['Qué nubes tan finas. Pronto cambia el tiempo.','Jakie cienkie chmury. Niedługo zmieni się pogoda.']},
  velo:{w:'el frente',mar:['El sol lleva un velo. El frente está cerca: hoy recojo las redes antes.','Słońce ma welon. Front jest blisko: dziś zbiorę sieci wcześniej.'],maria:['El sol parece una moneda en un vaso de leche. Mala señal.','Słońce wygląda jak moneta w szklance mleka. Zły znak.']},
  estrato:{w:'el estrato',mar:['Es un estrato. Primero está alto, luego baja, y al final llueve.','To stratus. Najpierw jest wysoko, potem schodzi niżej, a na końcu pada.'],pedro:['Cielo gris, trabajo dentro. El taller también tiene techo.','Szare niebo, robota w środku. Warsztat też ma dach.'],maria:['Las vacas ya se han tumbado. Ellas también miran las nubes.','Krowy już się położyły. One też patrzą na chmury.']},
  manana:{w:'el estrato',mar:['Ese estrato duerme sobre el mar. Luego sale el sol y se va.','Ten stratus śpi nad morzem. Potem wychodzi słońce i już go nie ma.']},
  nimbo:{w:'el nimbo',mar:['¿Ves las rayas grises debajo del nimbo? Allí ya llueve.','Widzisz szare smugi pod tą chmurą? Tam już pada.'],pedro:['Con un nimbo así no pinto nada. La pintura no se seca.','Przy takiej chmurze niczego nie maluję. Farba nie schnie.']},
  torre:{w:'el cumulonimbo',mar:['Esa nube crece como una torre. Si arriba sale un yunque, mi barca no sale.','Ta chmura rośnie jak wieża. Jeśli na górze pojawi się kowadło, moja łódź nie wypływa.'],pedro:['Esa nube tiene un yunque y hace mucho ruido. Será herrera.','Ta chmura ma kowadło i robi dużo hałasu. Pewnie jest kowalem.'],maria:['Cuando la nube parece una coliflor, meto a las vacas en el establo.','Kiedy chmura wygląda jak kalafior, wprowadzam krowy do obory.']},
  rollo:{w:'el frente',mar:['¿Ves ese rollo oscuro? Primero llega el viento y luego el agua. ¡A casa!','Widzisz ten ciemny wałek? Najpierw przychodzi wiatr, a potem woda. Do domu!']},
  lejos:{w:'la nube de tormenta',mar:['Esa tormenta está detrás de las montañas. Hoy no viene aquí.','Ta burza jest za górami. Dziś tu nie przyjdzie.'],pedro:['Esa nube es muy grande, pero está muy lejos. Como mi cuñado.','Ta chmura jest bardzo duża, ale bardzo daleko. Jak mój szwagier.']},
  cumulo:{w:'el cúmulo',mar:['Son cúmulos, planos por debajo. Buen tiempo. Si crecen mucho, ya hablamos.','To cumulusy, płaskie od spodu. Ładna pogoda. Jeśli mocno urosną, to pogadamy.'],pedro:['Con esas nubes se trabaja bien: un rato de sol y un rato de sombra.','Przy takich chmurach dobrze się pracuje: chwila słońca i chwila cienia.'],maria:['Son nubes de buen tiempo: gordas y tranquilas, como mis vacas.','To chmury na ładną pogodę: grube i spokojne jak moje krowy.']},
  claro:{w:'el claro',mar:['Hay un claro sobre el mar. Lo peor ya ha pasado.','Nad morzem się przejaśnia. Najgorsze już minęło.'],maria:['¿Ves ese claro? Las vacas ya quieren salir.','Widzisz to przejaśnienie? Krowy już chcą wyjść.']}};
/* o czym dziś mówi niebo */
export function rodzaj(o,h){if(h<6||h>21)return null;if(o.rozb){const x=o.x,y=o.y;if(y>.15&&y<3)return'claro';if(o.burza)return x>-.02?null:x>-1.4?'rollo':x>-5?'torre':o.cu>.25?'cumulo':null;if(y<0)return x>-1?'nimbo':x>-2.6?'estrato':x>-4.2?'velo':x>-7?'cirro':null}
  if(o.burze?.some(b=>b.top>5))return'lejos';if(o.st>.4)return'manana';if(o.cu>.3)return'cumulo';if(o.ci>.5)return'cirro';return null}
const doW=(y,h)=>{const a=6371*y;return sqrt(a*a+12742*h)-a},wok=[0,1,2,3,4,5,6,7].map(i=>[sin(i*PI/4)*.26,cos(i*PI/4)*.26]);
/* jaka chmura jest w kierunku w (wektor długości 1) */
export function co(w){const o=nubes.stan,q=nubes.przy(w);if(!q||w.y<.02||!o.burze)return null;const [x,sw,wl]=q,az=atan2(w.x,w.z),el=asin(w.y),fx=sin(o.az),fz=cos(o.az),ho=hypot(w.x,w.z)||1e-3,s=h=>(w.x*fx+w.z*fz)*doW(w.y,h);
  if(x<.14){if(!o.rozb&&o.as<.1)return null;let n=0;for(const [a,b] of wok){const e=el+b;if(e<.03)continue;const A=az+a/max(.2,cos(el));n+=nubes.przy({x:sin(A)*cos(e),y:sin(e),z:cos(A)*cos(e)})[0]>.5?1:0}return n>=4?'el claro':null}
  for(const b of o.burze){if(b.top<5)continue;const d=hypot(b.x,b.z),da=abs(atan2(sin(az-atan2(b.x,b.z)),cos(az-atan2(b.x,b.z))));if(d<b.r){if(x>.5&&el>.2)return'la nube de tormenta';continue}
    if(b.kow>4&&d>b.kow*.85&&x>.35){const t=doW(w.y,b.top*.95);if(hypot(w.x*t-b.x*(1-.34*b.kow/d*.8),w.z*t-b.z*(1-.34*b.kow/d*.8))<b.kow*.9&&el>.75*atan(b.top/(d+b.kow*.6)))return'el yunque'}
    if(x>.55&&da<atan(b.r*1.05/d)&&el<atan(b.top*.85/d))return d<13||sw<.36?'la nube de tormenta':'el cumulonimbo'}
  if(o.wal>.3&&x>.5&&sw<.5&&abs(s(.9)-o.walS)<1.8)return'el frente';
  if(o.front&&o.y<0)for(const [h,od,k] of [[.95,o.nsOd,o.ns],[3.6,o.asOd,o.as]])if(k>.3&&od>2.5&&od<40&&abs(s(h)-od)<max(1,.17*od))return'el frente';
  if(o.cu>.08&&wl<.35&&x>.5&&doW(w.y,1.15)<50)return'el cúmulo';
  const w_=(h,a,b,k)=>k>.3&&s(h)>a&&s(h)<b;if(x>.5&&w_(.95,o.nsOd,o.nsDo,o.ns))return'el nimbo';if(x>.5&&(o.st>.3&&el<.3&&-w.z*doW(w.y,.34)>o.stOd+1||w_(3.6,o.asOd,o.asDo,o.as)))return'el estrato';
  if(wl>.55&&sw>.6&&x>.30&&!w_(7.5,o.csOd,o.csDo,o.cs))return'el cirro';return x>.55?'la nube':null}
/* G: {ja,P,S,gram,wewn,zapisz,poznaj,doSiebie,cicho,mow,zaslona(p)} */
export function stworzNubes(G){const {ja,P,S}=G,_w=V(),_e=V();let od=0,ost=null,ile=0,przerwa=6;const naDworze=()=>G.gram()&&!ja.jask&&!G.wewn();
  return{co,rodzaj:()=>rodzaj(nubes.stan,S().h),
    tyk(dt){nubes.czytaj=G.gram()&&!ja.jask;przerwa-=dt;if((od-=dt)>0)return;od=.4;if(!naDworze()||G.cicho()){ost=null;return}kam.getWorldDirection(_w);const es=_w.y>.07?co(_w):null;if(!es||!NUBES[es]||P.nubV?.[es]){ost=null;return}
      if(es!==ost){ost=es;ile=0;return}if((ile+=.4)<1.2||przerwa>0)return;_e.copy(_w).multiplyScalar(700).add(kam.position);if(G.zaslona(_e))return;(P.nubV??={})[es]=1;przerwa=45;ost=null;G.zapisz();const [pl,m]=NUBES[es];G.poznaj(es,pl,null,true);G.doSiebie(m)},
    /* do zdjęcia: chmury na siatce kierunków przed nami; gra zostawia z każdego rodzaju jedną, najlepiej widoczną */
    kadr(){if(!naDworze())return[];const l=[];kam.getWorldDirection(_w);const az=atan2(_w.x,_w.z);for(let i=-9;i<=9;i++)for(let j=0;j<14;j++){const e=.05+j*.09,a=az+i*.105;_e.set(sin(a)*cos(e),sin(e),cos(a)*cos(e));let es=co(_e);if(!es)continue;if(es==='el cúmulo'&&(i+j)%2)es='la nube';l.push({es,pl:es==='la nube'?'chmura':NUBES[es][0],p:V().copy(_e).multiplyScalar(700).add(kam.position),r:45,niebo:1})}return l},
    /* o chmury pyta się na dworze, a odpowiada ten, kto na nie patrzy; o jedno niebo raz */
    opcje(id){if(!naDworze())return[];const r=rodzaj(nubes.stan,S().h),d=r&&DICEN[r],a=d?.[id];return!a||P.nubO?.[id]===S().dz+r?[]:[{es:PREGUNTA[0],pl:PREGUNTA[1],f:()=>{(P.nubO??={})[id]=S().dz+r;G.poznaj(d.w,NUBES[d.w][0],null,true);G.zapisz();G.mow(id,...a)}}]}}}
