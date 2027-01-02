/* Mieszkańcy mówią do osoby grającej po imieniu (życzenie OP): płynnie, w środku zdania, «Siéntate un momento, Zosia.», a wołającym głosem
   tylko z daleka i gdy zastaną kogoś u siebie w domu: «¡Eh, Zosia! ¿Qué haces en mi casa?». Zdanie z imieniem powstaje w całości, tym samym
   głosem i z jedną melodią, a polską wymowę ma tylko imię (lektor.js: zImieniem, mowa/robotnik.js: powiedz). Gdy nie ma jak go ładnie
   powiedzieć, zdanie zostaje bez imienia. Imienia używa tylko ten, kto je zna: ciocia, ktoś, komu się przedstawiono, i ktoś, z kim już się
   rozmawiało. Nie za często. */
import {toSamoImie} from './imie-gracza.js';
const {hypot}=Math;
/* co ile godzin gry ta sama osoba może użyć imienia, i co ile ktokolwiek */
const CO=5,KTOKOLWIEK=.6;
/* imiona, które czyta się po hiszpańsku; wszystkie inne po polsku */
const HISZP=new Set('josé jose juan jorge javier jesús jesus joaquín joaquin josefa juana ángel angel álvaro alvaro andrés andres raúl raul héctor hector sergio carlos miguel alejandro alejandra fernando gonzalo rodrigo ricardo enrique guillermo nacho paco pepe íñigo lucía lucia sofía rocío rocio pilar dolores mercedes consuelo carmen ximena jimena guadalupe'.split(' '));
export const wymowa=i=>HISZP.has(i.toLowerCase())||/[áéíúñ]/i.test(i)?'es':'pl';
const duze=t=>t[0].toUpperCase()+t.slice(1);
export function stworzImiona({P,npc,ja,LUDZIE,Lektor,teraz,poziom,zapisz,cicho,zmiana=()=>{}}){
  const imie=()=>{const i=(P.imie||'').trim();return i&&i!=='Visita'&&/^\p{L}[\p{L}' -]+$/u.test(i)?i:''};
  const zna=id=>id==='rosa'||!!P.imZ?.[id]||!!P.pocz?.[id]?.p;
  const pora=id=>{const T=teraz(),dawno=(t,ile)=>t===undefined||T-t>=ile||T<t;return dawno(P.imO?.[id],CO)&&dawno(P.imO?.ost,KTOKOLWIEK)};
  const wolno=id=>!!imie()&&!!LUDZIE[id]&&!!npc[id]&&poziom(id)>=0,juz=id=>{const T=+teraz().toFixed(2);Object.assign(P.imO??={},{[id]:T,ost:T});zapisz()};
  /* imię na końcu pierwszego, krótkiego zdania; nie tam, gdzie już ktoś jest wołany («Ven, cielo.») */
  function wplec(t,i){const m=/^([^.!?…«»:;]{3,60})([.?!])(?=\s|$)/.exec(t);if(!m||/, \p{L}+( \p{L}+)?$/u.test(m[1])||/^¡?(ay|oh|uy|eh|oye|chist?|gracias|perdona|no|sí)\b/i.test(m[1].replace(/^[¿¡]/,'')))return'';return`${m[1]}, ${i}${m[2]}${t.slice(m[0].length)}`}
  /* «Ven, cielo»: już się do kogoś mówi, więc bez imienia */const CZULE=/\b(cielo|corazón|cariño|tesoro|hij[oa]|niñ[oa]s?|amig[oa]|vecin[oa]|muchach[oa]|chic[oa]|joven)\b/i;
  const HOLA=/^¡?(hola|buenos días|buenas tardes|buenas noches|buenas)[.!]\s*/i,CZESC=/^(cześć|hej|witaj|dzień dobry|dobry wieczór)[.!]\s*/i;
  /* [po hiszpańsku, po polsku] → to samo, czasem z imieniem; znal: czy znał(a) imię, zanim zaczęła się ta rozmowa */
  function dodaj(id,z,znal=zna(id),zawsze=0){const [es,pl]=z,i=imie();if(!es||!wolno(id)||!znal||!zawsze&&!pora(id)||/te llamas|tu nombre/i.test(es)||/^¡?(oye|eh|chist)\b/i.test(es)||CZULE.test(es)||es.includes(i))return z;
    const a=wplec(es,i),l=[...(a?[[a,pl&&(wplec(pl,i)||`${i}! ${pl}`)]]:[]),[`Hola, ${i}. ${es.replace(HOLA,'')}`.trim(),pl&&`Cześć, ${i}. ${pl.replace(CZESC,'')}`.trim()]];
    for(const w of l)if(Lektor.umie(w[0],id)){juz(id);return[...w,...z.slice(2)]}return z}
  /* wołającym głosem: ktoś zaczepia z daleka albo zastaje nas u siebie w domu */
  function wolaj(id,z,zawsze=0){const [es,pl]=z,i=imie();if(!es||!i||!LUDZIE[id]||!npc[id]||!zna(id)||!zawsze&&(!wolno(id)||!pora(id)||CZULE.test(es))||es.includes(i))return z;
    const w=[zawolane(es,i),pl&&`Hej, ${i}! ${pl.replace(/^(ej|hej|hola, hola)! /i,'')}`];if(!Lektor.umie(w[0],id,{czekam:zawsze}))return z;juz(id);return[...w,...z.slice(2)]}
  const zawolane=(es,i)=>`¡Eh, ${i}! ${es.replace(/^¡(eh, eh|eh|oye)! /i,'')}`;
  /* zawczasu: zdanie, które zaraz może być potrzebne */
  const szykuj=(id,t)=>{if(imie()&&zna(id)&&!cicho())Lektor.umie(t,id,{szykuj:1})},szykujWolanie=(id,es)=>imie()&&szykuj(id,zawolane(es,imie()));
  /* czy ta postać może teraz powiedzieć takie zdanie z imieniem (lekcja pana Luisa) */
  const moze=(id,f,o)=>{const i=imie();return i&&zna(id)&&wolno(id)&&Lektor.umie(f(i),id,o)?i:''};
  /* «me llamo Zosia»: od teraz ta osoba zna imię. Mikrofon często je przekręca (Piotr – Pedro), więc liczy się to wpisane przy tworzeniu postaci.
     Gdy padnie wyraźnie inne, mieszkaniec wita się bez imienia, a wpisane zostaje */
  function nazywa(id,x,milczy){const inne=x&&imie()&&!toSamoImie(x,imie());if(!imie()&&x&&!/^(?:c[oó]mo|as[ií]|igual|yo|t[uú]|[eé]l|la|no|s[ií]|un|una|mi|de|y|pero)$/i.test(x)){P.imie=duze(x.toLowerCase()).slice(0,14);zmiana()}if(inne)return'';(P.imZ??={})[id]=1;zapisz();const w=`Hola, ${imie()}. `;if(milczy||!wolno(id)||!Lektor.umie(w,id,{czekam:1}))return'';juz(id);return w}
  /* zawczasu, dla najbliższej osoby, która zaraz mogłaby się odezwać po imieniu */
  let zeg=0;function tyk(dt){if((zeg+=dt)<1)return;zeg=0;if(!imie()||cicho())return;let n=null,D=9;for(const id in LUDZIE){const q=npc[id];if(!q||q.jest===false)continue;const d=hypot(q.x-ja.x,q.z-ja.z);if(d<D&&zna(id)&&wolno(id)&&pora(id)){D=d;n=id}}if(n)szykuj(n,D>4.5?`¡Eh, ${imie()}!`:`Hola, ${imie()}.`)}
  return{dodaj,wolaj,szykujWolanie,moze,nazywa,zna,tyk,imie}}
