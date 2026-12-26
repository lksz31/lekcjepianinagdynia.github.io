/* Mieszkańcy mówią do osoby grającej po imieniu (życzenie OP): ładnym głosem, tym samym co reszta zdania, i z polską wymową.
   Imię jest osobnym dźwiękiem na początku kwestii: «¡Zosia! Siéntate un momento.», a dalej idzie zwykłe nagranie. Dźwięk imienia to
   nagranie z glosy/ (klucz «¡Zosia!») albo głos na żywo; gdy nie ma żadnego z nich, zdanie zostaje bez imienia (lektor.js: imie()).
   Imienia używa tylko ten, kto je zna: ciocia, ktoś, komu się przedstawiono, i ktoś, z kim już się rozmawiało. Nie za często. */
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
  /* [po hiszpańsku, po polsku] → to samo, czasem z imieniem na początku; znal: czy znał(a) imię, zanim zaczęła się ta rozmowa */
  function dodaj(id,z,znal=zna(id),zawsze=0){const [es]=z;if(!es||!wolno(id)||!znal||!zawsze&&!pora(id)||/te llamas|tu nombre/i.test(es)||/^¡(oye|eh|chist)\b/i.test(es)||es.includes(imie())||!Lektor.imie(id))return z;
    juz(id);const w=[...z];w[0]=`¡${imie()}! ${es}`;if(w[1])w[1]=`${imie()}! ${w[1]}`;return w}
  /* «me llamo Zosia»: od teraz ta osoba zna imię; mikrofon często je przekręca, więc liczy się to wpisane przy tworzeniu postaci */
  function nazywa(id,x,milczy){if(!imie()&&x){P.imie=duze(x.toLowerCase()).slice(0,14);zmiana()}(P.imZ??={})[id]=1;zapisz();if(milczy||!wolno(id)||!Lektor.imie(id,1))return'';juz(id);return`¡${imie()}! `}
  /* zawczasu, dla najbliższej osoby, która zaraz mogłaby zawołać po imieniu */
  let zeg=0;function tyk(dt){if((zeg+=dt)<1)return;zeg=0;if(!imie()||cicho())return;let n=null,D=9;for(const id in LUDZIE){const q=npc[id];if(!q||q.jest===false)continue;const d=hypot(q.x-ja.x,q.z-ja.z);if(d<D&&zna(id)&&wolno(id)&&pora(id)){D=d;n=id}}if(n)Lektor.imie(n)}
  return{dodaj,nazywa,zna,tyk,imie}}
