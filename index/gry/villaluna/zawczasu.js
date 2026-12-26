/* Budowanie zawczasu: nic nie powstaje dopiero wtedy, gdy ktoś podejdzie, bo wtedy gra staje na ułamek sekundy. Moduł zgłasza zawczasu('nazwa', f), a f wykona
   się w menu, po jednym na klatkę, albo za obrazem wczytywania. f może zwrócić listę następnych kroków; krok nie powinien trwać dłużej niż ok. 30 ms.
   Kto potrzebuje rzeczy wcześniej (testy, bardzo szybkie wejście do gry), buduje ją sam, więc każde f musi umieć się wykonać drugi raz bez szkody. */
/* ile czasu zajęło każdemu modułowi, do pomiarów */export const czasy={};
const kolej=[];let byloCos=false;
export const zawczasu=(nazwa,f)=>{kolej.push([nazwa,f]);byloCos=true};
export const zostalo=()=>kolej.length;
/* ms: ile czasu wolno zużyć teraz; zwraca, ile kroków zostało */
export function krok(ms){const t0=performance.now();while(kolej.length){const [n,f]=kolej.shift(),t1=performance.now();try{const d=f();if(Array.isArray(d))kolej.unshift(...d.map(g=>[n,g]))}catch(e){console.error('zawczasu: '+n,e)}const d=performance.now()-t1,c=czasy[n]??=[0,0,0];c[0]++;c[1]+=d;c[2]=Math.max(c[2],d);if(performance.now()-t0>ms)break}return kolej.length}
/* true raz po każdej porcji nowych rzeczy: wtedy trzeba ułożyć im programy karty */
export const gotowe=()=>byloCos&&!kolej.length&&!(byloCos=false);
