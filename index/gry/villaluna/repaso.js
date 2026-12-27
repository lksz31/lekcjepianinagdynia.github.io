/* Powtórki. To, co było na lekcji, wraca: tego samego dnia, a potem po coraz dłuższych przerwach (rada modeli o uczeniu się, zadanie 152).
   Wraca w zwykłym życiu: sąsiad pyta o wczorajszą kolację, a pan Luis kończy lekcję jednym pytaniem „z innego dnia”. Nikt nie ogłasza powtórki,
   nic nie widać na ekranie i nic się nie traci. P.rep[tytuł ćwiczenia] = {n: ile razy z rzędu się udało, od: od kiedy znowu wolno zapytać
   (godziny gry), ms: kiedy było to ostatnio naprawdę}. Pytania sąsiadów: repaso-dane.js; pytają przez preguntas.js. */
import {REPASO} from './repaso-dane.js';
import {ORDEN} from './escuela-temas.js';import {cwicz} from './escuela-plan.js';
/* przerwa w dniach gry po n udanych powtórkach z rzędu; dzień gry trwa pół godziny, więc liczy się też prawdziwa doba */
const PRZERWA=[1,1,3,7,16,30],DOBA=20*36e5,{min,max}=Math;
export function stworzRepaso({P,S,zapisz}){
  const T=()=>S().dz*24+S().h,ref={};for(const b of ORDEN)for(const i of [0,1]){const it=cwicz(b+':'+i);if(it)ref[it.t]=b+':'+i}
  const wpis=t=>(P.rep??={})[t],pora=r=>T()>=r.od||r.n>0&&Date.now()-(r.ms||0)>DOBA*r.n;
  const zalegle=()=>Object.keys(P.rep||{}).filter(t=>ref[t]&&pora(P.rep[t])).sort((a,b)=>P.rep[a].n-P.rep[b].n||P.rep[a].od-P.rep[b].od);
  return{
    /* ktoś siedział na lekcji i widział to ćwiczenie: pierwsza powtórka jeszcze tego samego dnia */
    bylo(t){if(!ref[t]||wpis(t))return;P.rep[t]={n:0,od:+(T()+4).toFixed(2),ms:Date.now()};zapisz()},
    /* v: 2 udało się od razu, 1 z podpowiedzią albo zrozumiale bez tej formy, 0 jeszcze nie */
    wynik(t,v){if(!ref[t])return;const r=wpis(t);if(!r)P.rep[t]={n:0,od:+(T()+4).toFixed(2),ms:Date.now()};else{r.n=v>1?min(5,r.n+1):v?r.n:max(0,r.n-1);r.od=+(T()+(v?PRZERWA[r.n]:1)*24-6).toFixed(2);r.ms=Date.now()}zapisz()},
    /* pytanie dla mieszkańca id, w takim kształcie jak w preguntas-dane.js; najwyżej jedno dziennie */
    dla(id){if(P.repD===S().dz)return null;const t=zalegle().find(t=>REPASO[t]?.[0].split(' ').includes(id));if(!t)return null;const [,es,pl,yo,r]=REPASO[t];return{k:'rep',rep:t,q:[es,pl],r,yo}},
    zapytano(){P.repD=S().dz},
    /* ostatnie pytanie na lekcji; bez: ćwiczenia, które właśnie były */
    naLekcji:bez=>{const t=zalegle().find(t=>!bez.includes(t));return t?ref[t]:null},
    stan:()=>({rep:P.rep,zal:zalegle()})}}
/* wszystko, co mówią przy powtórkach: do nagrań [kto, tekst] */
export const SLOWA_REPASO=()=>Object.values(REPASO).flatMap(([k,q,,yo,r])=>k.split(' ').flatMap(id=>[[id,q],[id,yo],...r.map(x=>[id,x[1]])]));
