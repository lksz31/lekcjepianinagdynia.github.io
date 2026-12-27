/* Questy z Villaluny. Żaden nie polega na noszeniu sztuk: trzeba pytać, słuchać, układać, wydawać polecenia i decydować.
   Kwestia: [kto, es, pl, odpowiedzi albo dokąd, skutek]; przed nią może stać etykieta '@nazwa'. kto = null: opis zdarzenia.
   Odpowiedź: [es, pl, dokąd, skutek, trudniejsza wersja dla osób, które mówią same].
   dokąd: etykieta, '>' – etap zaliczony, 'x' – koniec na dziś, '?' – odpowiedź bez sensu; bez podania – następna kwestia.
   skutek: w – zapamiętany wybór, dec – decyzja (we dwoje wymaga zgody), l – sympatia, cicho – bez tłumaczenia od razu.
   Etap: c – cel w notesie; kto+p+r – rozmowa; wiele – kilka rozmów; jeden – jedna z rozmów; oddaj+nie – trzeba zgadnąć, do kogo iść;
   rz – rzeczy do obejrzenia; rz0 – same rekwizyty; foto, fotoOsob – dowód na zdjęciu; scena – miejsce, w którym coś się zaczyna;
   prow+do – ktoś idzie z graczem; uloz – kolejność; slowa – słowa do powiedzenia; sc – scena z własnymi zasadami (questy-sceny.js);
   h – godziny; jutro – dopiero następnego dnia ('noc' – następnej nocy); gdy – tylko po takim wyborze; npc – gdzie wtedy stoją mieszkańcy; tajne – bez znaku na mapie.
   Całe zadanie: noc(c) – gdzie kto bywa, gdy etap nie mówi inaczej; zaw(c) – rzeczy, które stoją przez całe zadanie; tykA(E,c,dt) – co chwilę, dopóki trwa; zyje(E,c,dt) – co chwilę, gdy już skończone.
   Rzecz we wnętrzu innym niż dom cioci: wn – nazwa wnętrza, a x, z, y jak na dworze.
   Prawie wszystko może być funkcją z argumentem {w, m, W, moja, sam}: wybory, stan sceny, wybory z innego questa, podział wiedzy.
   Zasada całej opowieści: imienia, na które wszyscy czekali, nikt nie wymawia przed finałem. */
const dom=(k,r,lx,lz)=>{const y=k+Math.PI,c=Math.cos(y),s=Math.sin(y);return[Math.sin(k)*r+lx*c+lz*s,Math.cos(k)*r-lx*s+lz*c]};
export const PIEKARNIA=(a,b)=>dom(.68,18.2,a,b),POCZTA=(a,b)=>dom(1.92,18.4,a,b),SZKOLA=(a,b)=>dom(-.68,18.2,a,b),PUSTY=(a,b)=>dom(-1.92,18.4,a,b),MLECZARNIA=(a,b)=>dom(1.3,18.4,a,b);
const NOC=[21,5],xz=([x,z],o)=>({x,z,...o}),z3=([x,z],k,o)=>[x,z,k,o];
/* stół w ogrodzie Rosy: środek i trzy miejsca */
export const STOL_R={x:-40.2,z:21.2},MIEJSCA_R=[[-.55,.98,Math.PI],[.55,.98,Math.PI],[0,-.94,0]].map(([a,b,k])=>[STOL_R.x+a,STOL_R.z+b,k,{s:1}]);
export const BEZ_SENSU=[['¿Cómo? No entiendo nada.','Co? Nic nie rozumiem.'],['Perdona, ¿qué has dicho?','Przepraszam, co to było?'],['Eso suena muy bien, pero no significa nada.','Brzmi pięknie, ale nic nie znaczy.'],['¿Es un poema?','To jakiś wiersz?']];

import {QUESTY1} from './questy-1.js';
import {QUESTY2} from './questy-2.js';
export const QUESTY=[...QUESTY1(),...QUESTY2()];
