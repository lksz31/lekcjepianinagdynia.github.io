/* Dwie prośby do rozmówcy, które kiedyś były przyciskami (życzenie OP: ma ich nie być): „wolniej” i „co to znaczy”.
   Mówi się je albo pisze jak każde zdanie. Liczą się tylko same prośby: «¿Qué significa regatear?» idzie do rozmówcy.
   Sprawdzenie: node index/gry/villaluna/narzedzia/prosby.mjs */
const gole=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z ]+/g,' ').trim().replace(/\s+/g,' ');
const PRZED='(?:(?:perdona|perdon|perdone|oye|oiga|ay|uy|eh|y|que|como|lo siento|no|no te entiendo|no entiendo|no lo entiendo|no te he entendido) )*',PO='(?: por favor| porfa)?$',
  MOC='(?:(?:me lo |me |lo )?(?:puedes|puede|podrias|podria) )?',MOW='(?:hablar|hablarme|habla|hablame|hable|decir|decirlo|decirmelo|dilo|dimelo|di|repetir|repetirlo|repetirmelo|repite|repitelo|repitemelo)(?: eso| la frase)?(?: otra vez)?';
const WOLNIEJ=new RegExp(`^${PRZED}(?:${MOC}(?:${MOW} )?(?:un poco |un poquito )?(?:mas (?:despacio|lento|lentamente)|despacio)|${MOC}(?:repetir|repetirlo|repetirmelo|repite|repitelo|repitemelo)(?: eso| la frase)?(?: otra vez)?|(?:dilo |dimelo )?otra vez)${PO}`),
  ZNACZY=new RegExp(`^${PRZED}(?:que (?:significa|quiere decir)(?: eso| esto| la frase)?|que es eso en polaco|como (?:es|se dice)(?: eso)? en polaco|en polaco|traducelo|traduce)${PO}`);
/* → 'wolniej' | 'znaczy' | null; moje: zdania, które w tej rozmowie są zwykłą odpowiedzią */
export function prosba(t,moje=[]){const g=gole(t);if(!g||moje.some(x=>gole(x)===g))return null;return ZNACZY.test(g)?'znaczy':WOLNIEJ.test(g)?'wolniej':null}
