/* Kto z kim gra na rynku w układanie słów (letras.js): dzień, godzina, stół. Zdania o wygrywaniu mówią sami grający. */
import {spotkania} from './charla.js';
import {zajetyGraniem} from './musica-dane.js';
import {deszczDnia} from './lluvia.js';
export const los=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
export const DLUGO=2;
/* a siada od strony, z której plansza stoi prosto. Wieczorem Inés i Luis, po południu Luis z Luz albo (po obiedzie) María z Paco; nie codziennie. W dni wspólnego grania (musica-dane.js) kończą przed muzyką */
const PARY=[{a:'ines',b:'luis',st:0,h0:19.15,p:dz=>dz%2===0,ile:.9},{a:'luz',b:'luis',st:0,h0:16.95,p:dz=>dz%6===1,ile:.9},{a:'maria',b:'paco',st:1,h0:15.2,p:dz=>dz%2===1&&dz%3!==1,ile:.85}];
const wolni=(dz,q)=>![q.a,q.b].some(i=>zajetyGraniem(i,dz,q.h0-.1,q.h0+DLUGO))&&!spotkania(dz).some(e=>!e.wDomu&&(e.kto.includes(q.a)||e.kto.includes(q.b))&&e.h0<q.h0+DLUGO-.1&&e.h1>q.h0-.1);
const pamiec=new Map();
/* w deszczu nikt nie gra na dworze */const wDeszczu=(dz,a,b)=>{const r=deszczDnia(dz);return!!r&&r.od-dz*24-.8<b&&r.do-dz*24+.4>a};
export function partidas(dz){if(pamiec.has(dz))return pamiec.get(dz);const l=PARY.filter(q=>q.p(dz)&&!wDeszczu(dz,q.h0-.5,q.h0+DLUGO)&&los('letras',dz,q.a)<q.ile&&wolni(dz,q)).map(q=>({...q,h1:q.h0+DLUGO}));if(pamiec.size>6)pamiec.clear();pamiec.set(dz,l);return l}
/* „¿Quién va ganando?”: wygrywa, przegrywa, remis */
export const GANA={
  luis:[['Yo, por ahora. Inés no se rinde nunca.','Ja, na razie. Inés nigdy się nie poddaje.'],['No soy yo. Me faltan vocales y me sobra orgullo.','Nie ja. Brakuje mi samogłosek, a dumy mam za dużo.'],['Vamos iguales. Es lo más incómodo.','Idziemy równo. To najbardziej niewygodne.']],
  ines:[['Yo. Y hoy no he abierto ningún diccionario.','Ja. I nie otworzyłam dziś żadnego słownika.'],['Luis. Es maestro: juega con ventaja.','Luis. Jest nauczycielem, ma przewagę.'],['Nadie. Vamos iguales, y eso me pone nerviosa.','Nikt. Idziemy równo i to mnie denerwuje.']],
  luz:[['Yo. Las palabras cortas también ganan.','Ja. Krótkie słowa też wygrywają.'],['Luis. Tiene más palabras que yo velas.','Luis. Ma więcej słów niż ja świec.'],['Vamos iguales. La tarde es larga.','Idziemy równo. Popołudnie jest długie.']],
  maria:[['¡Yo! Mira qué cara pone Paco.','Ja! Zobacz, jaką minę ma Paco.'],['Paco. Pero solo sabe palabras de comer.','Paco. Ale zna tylko słowa o jedzeniu.'],['Vamos iguales. Ahora viene lo bueno.','Idziemy równo. Teraz zacznie się najlepsze.']],
  paco:[['Yo. Amasar palabras es como amasar pan.','Ja. Wyrabianie słów jest jak wyrabianie chleba.'],['María. Yo pongo «pan» y ella pone el resto.','María. Ja układam „pan”, a ona całą resztę.'],['Vamos iguales. Como dos barras del mismo horno.','Idziemy równo. Jak dwa bochenki z jednego pieca.']]};
export const KTO_GRA=[['En la plaza, algunas tardes. Luis no perdona una partida.','Na rynku, w niektóre popołudnia. Luis nie odpuszcza żadnej partii.'],['Inés y Luis. Se sientan en la plaza cuando acaba el reparto.','Inés i Luis. Siadają na rynku, kiedy kończy się roznoszenie listów.']];
