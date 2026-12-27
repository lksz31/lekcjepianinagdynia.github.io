/* Dwa słowa, którymi osoba grająca kieruje własnym zdaniem (życzenie OP): «punto» na końcu je wysyła, «perdona» wyrzuca i zaczyna od nowa.
   Cisza niczego nie wysyła. Liczy się tylko ostatnie słowo i tylko wtedy, gdy nie należy do zdania: «a las tres en punto», «hasta qué punto»,
   «te pido perdón» zostają w całości. Same funkcje na tekście, bez mikrofonu: sprawdzenie w narzedzia/punto.mjs. */
import {brzmi} from './rozumie.js';
const NALEZY_PUNTO=/^(en|a|al|un|el|del|tu|mi|su|nuestro|buen|mal|gran|primer|sierto|algun|ningun|kualkier|de)$/,
  NALEZY_PERDON=/^(a|me|te|le|se|nos|os|les|ke|no|si|kien|pido|pide|piden|pides|pedir|pedi|pidio|pedido|por|un|el|su|mi|tu|kon|sin|de|kiero|dar|da)$/,
  SAMO_PUNTO=/^([iy] )?(punto|puntos|punta|junto|pinto|punto final|final)$/,SAMO_PERDONA=/^(perdona|perdon|perdone|persona|perdonar|perdonad)$/;
const slowa=t=>t.trim().split(/\s+/).filter(Boolean),ucho=w=>brzmi(w.replace(/[^\p{L}]+/gu,''));
/* → {t: zdanie bez polecenia, co: 'punto' | 'perdona' | null} */
export function polecenie(t){const w=slowa(t.replace(/[.…]+\s*$/,'')),b=w.map(ucho),n=w.length;if(!n)return{t:'',co:/[.…]/.test(t)?'punto':null};
  const c=b.join(' ');if(SAMO_PUNTO.test(c))return{t:'',co:'punto'};if(SAMO_PERDONA.test(c))return{t:'',co:'perdona'};
  let k=n;if(b[k-1]==='final'&&b[k-2]==='punto')k--;
  /* «¿y tú? punto», «para mí punto»: zaimek z akcentem albo koniec pytania zamyka zdanie, więc «punto» już do niego nie należy */const zamkn=/[?!]$|^(tú|él|mí)$/iu.test(w[k-2]||'')||b[k-2]==='tu'&&/^([iy]|pero)$/.test(b[k-3]||'')&&k<5;
  if(b[k-1]==='punto'&&(zamkn||!NALEZY_PUNTO.test(b[k-2]))&&!(b[k-2]==='ke'&&/^(asta|en|a|de)$/.test(b[k-3]))){k--;if(/^[iy]$/.test(b[k-1]))k--;return{t:w.slice(0,k).join(' ').replace(/[,;:]+$/,''),co:'punto'}}
  if(/^perdon(e|ar?)?$/.test(b[n-1])&&!NALEZY_PERDON.test(b[n-2]))return{t:w.slice(0,-1).join(' ').replace(/[,;:]+$/,''),co:'perdona'};
  return{t,co:null}}
/* Niektóre przeglądarki zamiast słowa «punto» piszą kropkę, a inne same stawiają znaki. Kropka jest poleceniem dopiero u tej, która sama ich nie stawia. */
let bezZnakow=false,znaki=false;
export function koniecZdania(l,kon=true){const t0=l[0]||'',n=slowa(t0).length;
  if(kon&&/[,¿¡?!]/.test(t0))znaki=true;
  const sam=l.slice(0,5).map(polecenie).find(r=>r.co&&!r.t),r=polecenie(t0),kropka=!r.co&&n>1&&/[.…]\s*$/.test(t0)&&bezZnakow&&!znaki;
  if(kon&&n>2&&!znaki&&!/[.…]\s*$/.test(t0))bezZnakow=true;
  if(n<2&&sam)return{co:sam.co,t:[]};
  return{co:r.co||(kropka?'punto':null),t:l.map(x=>polecenie(x)).map((q,i)=>q.co?q.t:l[i].replace(/\s*[.…]+\s*$/,'')).filter(Boolean)}}
/* tam, gdzie odpowiedź liczy się od razu (jedno słowo, «dalej»), powiedziane z przyzwyczajenia «punto» po prostu się pomija */
export const bezPunto=l=>l.map(x=>{const r=polecenie(x);return r.co==='punto'&&r.t?r.t:x});
