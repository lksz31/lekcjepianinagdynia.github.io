/* Żółwie lądowe: suche zarośla, gaj oliwny, sucha ziemia przy ruinach i drodze do latarni (miejsca: ZOLWIE w siedliska-dane.js).
   Które miejsca są danego dnia zajęte, wynika z numeru dnia i pogody, więc każda osoba spotka je tam samo; po deszczu wychodzi ich więcej.
   Zajęte miejsca są daleko od siebie, dlatego wystarcza jeden model, ten z ptaki.js (kółko, chowanie głowy, nazwy na zdjęciach): stoi zawsze tam, gdzie jest najbliżej patrzącego. */
import {WYDEPTANE} from './silnik.js';
import {GODZ} from './czas.js';
import {ZOLWIE} from './siedliska-dane.js';
import {h3,stan,doba} from './siedliska.js';
const {hypot}=Math,ODSTEP=44,SREDNIO=.0411/* ile radianów na sekundę robi żółw razem z przystankami */;
for(const [x,z,t] of ZOLWIE)if(t)WYDEPTANE.push([x,z,2.3]);
/* zajęte miejsca danego dnia: w kolejności losu, każde następne co najmniej 44 m od poprzednich */
export function dzisiaj(d,mokro){const l=[];for(const i of ZOLWIE.map((_,i)=>i).sort((a,b)=>h3(a,d,21)-h3(b,d,21))){if(l.length>=(mokro?6:4))break;const [x,z]=ZOLWIE[i];if(l.every(j=>hypot(ZOLWIE[j][0]-x,ZOLWIE[j][1]-z)>ODSTEP))l.push(i)}return l}
export function stworzTortugas({kam,ptaki}){let klucz='',l=[],tu=-1;const od=i=>hypot(ZOLWIE[i][0]-kam.position.x,ZOLWIE[i][1]-kam.position.z);
  return{tyk(dz,h){const Z=ptaki()?.Z;if(!Z)return;const s=stan(dz,h),d=doba(dz,h),m=s==='mokro'||s==='deszcz',k=d+(m?'m':'');
      /* nowy dzień albo pogoda: nikt nie znika na oczach, zmiana czeka, aż będzie daleko */if(k!==klucz&&(tu<0||!Z.g.visible||od(tu)>24)){klucz=k;l=dzisiaj(d,m);if(!l.includes(tu))tu=-1}
      let b=tu;for(const i of l)if(b<0||od(i)<od(b)-(b===tu?2:0))b=i;if(b===tu||b<0)return;tu=b;[Z.mx,Z.mz]=ZOLWIE[b];Z.a=((dz*24+h)*GODZ*SREDNIO+b*2.1)%6.2832;Z.str=0;Z.v=0},
    stan:()=>({l,tu,xz:l.map(i=>ZOLWIE[i].slice(0,2))})}}
