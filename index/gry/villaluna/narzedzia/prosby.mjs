/* Sprawdza, które zdania są prośbą o wolniejsze mówienie albo o znaczenie: node index/gry/villaluna/narzedzia/prosby.mjs */
import {prosba} from '../prosby.js';
const T=[['Más despacio, por favor.','wolniej'],['más despacio','wolniej'],['Perdona, ¿puedes hablar más despacio?','wolniej'],['¿Me lo puedes repetir?','wolniej'],['¿Puedes repetir eso, por favor?','wolniej'],['Repite','wolniej'],['Otra vez, por favor','wolniej'],['No te entiendo, habla más despacio','wolniej'],['Dilo otra vez más despacio','wolniej'],
 ['¿Qué significa?','znaczy'],['¿Qué quiere decir eso?','znaczy'],['No entiendo, ¿qué significa?','znaczy'],['¿Cómo se dice en polaco?','znaczy'],
 ['¿Qué significa regatear?',null],['Voy despacio por el camino',null],['¿Qué es eso?',null],['Otra vez pan',null],['Vamos otra vez al mar',null],['Hola',null],['No',null],['¿Cómo se dice pan?',null],['Habla con Paco',null],['¿Puedes venir?',null]];
let zle=0;for(const [t,w] of T)if(prosba(t)!==w){zle++;console.log('ŹLE',t,prosba(t))}if(prosba('Otra vez.',['¡Otra vez!'])!==null){zle++;console.log('ŹLE: odpowiedź do wyboru')}
console.log(zle?`błędów: ${zle}`:`prośby: ${T.length+1} dobrze`);process.exit(zle?1:0);
