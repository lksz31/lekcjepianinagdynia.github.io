/* Sceny questów z własnymi zasadami: gotowanie, nakrywanie stołu, dyktowanie, ustawianie ludzi, prowadzenie głosem.
   Scena oddaje: rek() – rekwizyty, npc() – gdzie stoją mieszkańcy, opcje(kto) – zdania do rozmowy, oferty(…) – rzeczy do
   kliknięcia, tyk(dt), miejsce() – punkt na mapie. Stan sceny (m) jest wspólny, więc wszyscy widzą to samo. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {STOL_R} from './questy-dane.js';
import {SC_RECETA} from './questy-receta.js';
import {SC_FOTO} from './questy-foto.js';
import {SC_CARTA} from './questy-carta.js';
import {SC_FARO} from './questy-faro.js';
import {SC_COMPRA} from './questy-compra.js';
const slo=(l,k)=>l.find(o=>o[0]===k);
/* mieszkaniec robi to, co usłyszał: reakcja pasuje do polecenia, a nie do tego, co gracz miał na myśli */
export const SCENY={...SC_RECETA,...SC_FOTO,...SC_CARTA,...SC_FARO,...SC_COMPRA,
/* Q1: zupa. Kolejność znaczy więcej niż same składniki. */
kuchnia(E,h){
  const L=[['agua','el agua','woda','agua',-1.95,0],['cebolla','la cebolla','cebula','cebolla',-1.42,.06],['zanahorias','la zanahoria','marchewka','zanahorias',-1.68,.10],['sal','la sal','sól','salero',-1.24,-.12],['tomate','el tomate','pomidor','',-2.35,0]],GAR=[-3.95,-1.0],m=()=>E.c(h).m,w=()=>m().k||[];
  const wynik=k=>k.includes('tomate')?'roja':k[3]!=='sal'?'salada':k[0]==='agua'?'buena':'rara';
  return{
    rek:()=>L.filter(o=>o[3]).map(o=>{const i=w().indexOf(o[0]);return{r:o[3],id:o[3]+'K',dom:'rosa',...(i<0?{lok:[-3.95+o[5],o[4]],y:.92}:o[0]==='agua'?{lok:[GAR[0]+.02,GAR[1]+.30],y:.92}:{lok:[GAR[0]+(i%2?.05:-.05),GAR[1]+(i>1?.05:-.05)],y:1.0,s:.75}),k:1.2}}),
    oferty(daje,patrzy,of,wn){if(wn!=='rosa')return;for(const o of L){if(w().includes(o[0]))continue;const [x,z]=E.G.wCioci(-3.95+o[5],o[4]),s=patrzy(x,W.CIOCIA.y+1.2,z,2.8,.5,[.12,.16,.16]);if(s)daje(s*1.05,()=>of(o[1],o[2],'Échalo en la olla',()=>{E.G.poznaj(o[1],o[2],null,true);E.G.DZ.plusk();const k=[...w(),o[0]];E.zmien(h,{k});
      if(o[0]==='tomate')E.G.kartka('La sopa se pone roja.');else E.G.kartka(k.length<4?`En la olla: ${k.length} de 4`:'La sopa se está haciendo.',o[1]);if(k.length>=4)setTimeout(()=>E.dalej(h,E.stan(h.id).e,{w:{sopa:wynik(k)}}),900)}))}},
    opcje:id=>id==='rosa'?[[['¿Cómo era la receta?','Jak szedł ten przepis?'],()=>E.G.mow('rosa','Primero, el agua. Después, la cebolla. Luego, las zanahorias. Y la sal, al final.','Najpierw woda. Potem cebula. Dalej marchewki. A sól na końcu.',[{es:'Gracias, tía.',pl:'Dziękuję, ciociu.',f(){}}],{hist:1,cicho:1})]]:[],
    miejsce:()=>E.G.wCioci(-3.2,-1.6)}},
/* Q1: nakrywanie. Rosa kładzie rzeczy tam, gdzie każe gracz, choćby pod stół. */
mesa(E,h){
  const CO=[['flor','la flor','kwiatek',['florero','jarron']],['taza','la taza','kubek',['vaso']],['cuchara','la cuchara','łyżka'],['panecillo','el pan','chleb',['panecillo','bollo']]],
    GDZIE=[['izq','a la izquierda','po lewej',['izquierda del plato','izquierda'],['la izquierda','lewa strona']],['der','a la derecha','po prawej',['derecha del plato','derecha'],['la derecha','prawa strona']],['enc','encima del plato','na talerzu',['en el plato','sobre el plato','encima'],['encima','na czymś, na wierzchu']],['deb','debajo de la mesa','pod stołem',['debajo','bajo la mesa'],['debajo','pod spodem']],['sil','en la silla','na krześle',['sobre la silla','encima de la silla','la silla'],['la silla','krzesło']]],
    MA={flor:'izq',taza:'der',cuchara:'der',panecillo:'enc'},P0={flor:[-.24,.06],taza:[-.02,.10],cuchara:[.20,.06],panecillo:[.42,.08]},m=()=>E.c(h).m,
    poz=k=>{const g=m()[k];if(!g)return[P0[k][0],.79,P0[k][1]];const i=CO.filter(o=>m()[o[0]]===g).findIndex(o=>o[0]===k)*.075;return{izq:[.22+i,.79,-.32],der:[-.22-i,.79,-.32],enc:[-.02+i,.80,-.30],deb:[.1-i*2,.01,-.05],sil:[-.06+i,.40,-.90]}[g]};
  const podp=()=>{const l=[];if(E.moja(0))l.push(['A la izquierda, nada de comida: ahí dibujaba.','Po lewej nic do jedzenia: tam rysowała.'],['¿Y la flor? Le gustaba dibujarla.','A kwiatek? Lubiła go rysować.']);if(E.moja(1))l.push(['La taza y la cuchara, al otro lado.','Kubek i łyżka z drugiej strony.'],['Y el pan, encima del plato, como un sombrero.','A chleb na talerzu, jak kapelusz.']);return[l.map(x=>x[0]).join(' '),l.map(x=>x[1]).join(' ')]};
  const start=()=>{const e=E.stan(h.id).e,[es,pl]=podp();E.rozkaz(h,e,{kto:'rosa',es:es+(E.c(h).sam?'':'\nLa otra persona oye el resto.'),pl,czesci:[CO.map(o=>[o[0],o[1],o[2],o[3]]),GDZIE],dopytaj:[['¿Y qué pongo ahí?','A co tam postawić?'],['¿Y dónde lo pongo?','A gdzie to postawić?']],
    zrob([co,gdzie]){const n=slo(CO,co),N=n[1][0].toUpperCase()+n[1].slice(1),po={...m(),[co]:gdzie};E.G.poznaj(n[1],n[2],null,true);E.zmien(h,{[co]:gdzie});
      if(Object.keys(MA).every(k=>po[k]===MA[k]))return{es:'Así… Exactamente así. Mis manos lo sabían y yo no.',pl:'O tak… Dokładnie tak. Moje ręce to wiedziały, a ja nie.',koniec:1};
      if(gdzie==='deb')return{es:`¿${N} debajo de la mesa? ¿Para el gato? Bueno, tú mandas.`,pl:`${n[2][0].toUpperCase()+n[2].slice(1)} pod stołem? Dla kota? No dobrze, Ty rządzisz.`};
      if(gdzie==='sil')return{es:`¿${N} en la silla? ¿Y dónde se sienta la gente?`,pl:'Na krześle? A gdzie ludzie mają siadać?'};
      return MA[co]===gdzie?{es:`${N}, ahí. Sí… eso está bien.`,pl:'O, właśnie tam. Tak… to się zgadza.'}:{es:`${N}, ahí. Mmm. Mis manos dicen que no.`,pl:'Tam? Hmm. Moje ręce mówią, że nie.'}}})};
  return{rek:()=>[{r:'stolrosy',...STOL_R},...CO.map(o=>{const [a,y,b]=poz(o[0]);return{r:o[0],id:o[0]+'M',x:STOL_R.x+a,z:STOL_R.z+b,nad:y}})],npc:()=>({rosa:[STOL_R.x-1.7,STOL_R.z-.2,1.4]}),opcje:id=>id==='rosa'?[[['¿Ponemos la mesa?','Nakrywamy do stołu?'],start]]:[],miejsce:()=>[STOL_R.x,STOL_R.z],start}}
};
