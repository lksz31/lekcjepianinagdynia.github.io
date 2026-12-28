/* Domy na górze i wielkie drzewa w pamięci mieszkańców: o co można zapytać po obejrzeniu miejsca i co osoba grająca myśli na miejscu.
   Fakty: dane-wyspy.md, „Domy na górze”. Kształt taki jak w cuesta-recuerdos.js; pytania łączy ruinas.js. */
import {GDZIE} from './gigantes.js';
const {atan2,cos,sin,hypot}=Math;
/* dom z różą: okno patrzy dokładnie na latarnię */
export const OKNO={x:61,z:0,k:atan2(90,-85)};
/* miejsca: x, z, obrót */
export const MONTE={suelo:[-31,8,.25],redil:[-34,23,-.2],pila:[34,-6,-.5],rosa:[OKNO.x,OKNO.z,OKNO.k]};
const L=(n,r)=>['mo_'+n,{x:MONTE[n][0],z:MONTE[n][1]},r],drz=(g,r)=>GDZIE.filter(q=>q[0]===g).map(q=>['mo_'+g,{x:q[1],z:q[2]},r]);
export const LUGARES_MONTE=[L('suelo',4.5),L('redil',4.8),L('pila',3.6),L('rosa',4.5),...drz('ficus',6),...drz('aguacate',5),...drz('ave',4.5),...drz('drago',5),...drz('palma',5)];
/* [znak, miejsce, pytanie es, pl, odpowiedź es, pl, wcześniejsze pytanie] */
export const RUDAS_MONTE={
 paco:[['m1','mo_suelo','¿Por qué el suelo tiene dos colores?','Dlaczego podłoga jest w dwóch kolorach?','Dos hermanas, Encarna y Pura, se pelearon y partieron la casa por la mitad. Pura barría las dos mitades. La de su hermana, peor.','Dwie siostry, Encarna i Pura, pokłóciły się i podzieliły dom na pół. Pura zamiatała obie połowy. Tę siostry gorzej.']],
 pedro:[['m2','mo_suelo','¿Por qué nadie se llevó ese suelo?','Dlaczego nikt nie zabrał tej podłogi?','Las paredes, sí. El suelo, no. No sabíamos a qué hermana preguntar.','Ściany tak. Podłogi nie. Nie wiedzieliśmy, którą siostrę zapytać.','m1'],
  ['m3','mo_rosa','¿Por qué no tiene tejado la casa de la rosa?','Dlaczego dom z różą nie ma dachu?','La heredaron tres. El tejado era de los tres. O sea, de ninguno.','Odziedziczyło go troje. Dach był całej trójki. Czyli niczyj.']],
 rosa:[['m4','mo_rosa','¿Quién vivía en la casa de la rosa?','Kto mieszkał w domu z różą?','Baltasar, el primer farero. Comía siempre en el mismo lado de la mesa. Siéntate allí y sabrás por qué.','Baltasar, pierwszy latarnik. Jadł zawsze po tej samej stronie stołu. Usiądź tam, a dowiesz się dlaczego.'],
  ['m5','mo_redil','¿Por qué tienen un hueco esas piedras blancas?','Dlaczego te białe kamienie mają wgłębienie?','Son piedras de sal. El hueco lo hicieron las ovejas. A lengüetazos.','To kamienie do soli. Wgłębienie zrobiły owce. Językiem.'],
  ['m6','mo_redil','¿Quién vivía en la casa de las ovejas?','Kto mieszkał w domu owiec?','Mi familia, hasta 1886. Luego hicieron esta y les dejaron la vieja a las ovejas. No se quejó nadie.','Moja rodzina, do 1886. Potem zbudowali ten, a stary oddali owcom. Nikt się nie skarżył.','m5'],
  ['m7','mo_pila','¿Cómo era Herminia?','Jaka była Herminia?','Tendía las sábanas sobre la lavanda. Por eso dormíamos tan bien.','Rozkładała prześcieradła na lawendzie. Dlatego tak dobrze nam się spało.','m8']],
 kram:[['m8','mo_pila','¿De quién era la pila de piedra?','Czyja była ta kamienna balia?','De Herminia y de su hija, lavanderas las dos. La hija se fue a ver una lavadora y no volvió.','Herminii i jej córki, obie były praczkami. Córka pojechała obejrzeć pralkę i nie wróciła.']],
 mar:[['m9','mo_rosa','¿Dormía bien el primer farero?','Czy pierwszy latarnik dobrze sypiał?','El primer año, no. Se despertaba a las dos para dar cuerda al faro. Y el faro ya no era suyo.','Przez pierwszy rok nie. Budził się o drugiej, żeby nakręcić latarnię. A latarnia już nie była jego.','m4']],
 benito:[['m10','mo_ficus','¿Quién plantó el árbol grande del columpio?','Kto posadził to wielkie drzewo z huśtawką?','Baltasar, el farero, en una lata de galletas. Primero rompió la lata. Luego, el muro.','Baltasar, latarnik, w puszce po ciastkach. Najpierw rozsadził puszkę. Potem mur.']],
 luis:[['m11','mo_ficus','¿Cuántos años tiene el ficus?','Ile lat ma figowiec?','Setenta y cinco. Es más joven que casi todas las casas, y más alto que todas.','Siedemdziesiąt pięć. Jest młodszy niż prawie wszystkie domy i wyższy niż wszystkie.']],
 nico:[['m12','mo_ficus','¿Quién hizo el columpio del árbol?','Kto zrobił huśtawkę na drzewie?','Pedro. Trini le pidió uno que llegara hasta el mar. Casi llega.','Pedro. Trini poprosiła o taką, która sięga aż do morza. Prawie sięga.']],
 maria:[['m13','mo_aguacate','¿De quién es el aguacate?','Czyje jest awokado?','De quien lo coja. Pero hay que esperar una semana a que esté blando, y nadie sabe esperar.','Tego, kto je zerwie. Ale trzeba poczekać tydzień, aż zmięknie, a czekać nikt nie umie.']],
 luz:[['m14','mo_drago','¿Por qué es roja la savia del drago?','Dlaczego sok smokowca jest czerwony?','Dicen que es sangre de dragón. Yo la uso para las velas rojas. El dragón no se ha quejado.','Mówią, że to smocza krew. Barwię nią czerwone świece. Smok się nie skarżył.']],
 duende:[['m15','mo_palma','¿Qué hace una palmera aquí?','Co tutaj robi palma?','Vino en un barco, como todo el mundo. Nadie le preguntó si se quedaba.','Przypłynęła statkiem, jak wszyscy. Nikt jej nie zapytał, czy zostaje.']],
 trini:[['m16','mo_ave','¿Las flores con pico son pájaros?','Czy te kwiaty z dziobem to ptaki?','No. Les dejé pan, y no se lo comieron.','Nie. Zostawiłam im chleb i nie zjadły.']]};
const MYSLI={suelo:['Aquí se peleó alguien. Con una regla.','Ktoś się tu pokłócił. Z linijką w ręku.'],sal:['Cada piedra tiene un hueco. Una lengua, y mucho tiempo.','Każdy kamień ma wgłębienie. Jeden język i mnóstwo czasu.'],falta:['Aquí había otra. Solo queda la marca.','Tu był jeszcze jeden. Został tylko ślad.'],pila:['Está seca, pero todavía huele un poco a jabón.','Jest sucha, ale jeszcze trochę pachnie mydłem.'],
 dia:['El faro cabe entero en la ventana.','Cała latarnia mieści się w oknie.'],noche:['La luz del faro entra por la ventana, como antes.','Światło latarni wpada przez okno, jak dawniej.']};
const sw=([x,z,k],u,v)=>({x:x+u*cos(k)+v*sin(k),z:z-u*sin(k)+v*cos(k)});
export function stworzMonteR({ja,poznaj,doSiebie,godz,W}){const m=n=>doSiebie(MYSLI[n]),bl=(n,o)=>hypot(ja.x-MONTE[n][0],ja.z-MONTE[n][1])<o,
  rz=(daje,patrzy,of,n,u,v,h,es,pl,cz,co,r=[.3,.2,.3])=>{const p=sw(MONTE[n],u,v);daje(patrzy(p.x,W.ziemia(p.x,p.z)+h,p.z,2.5,.42,r)*1.02,()=>of(es,pl,cz,()=>{poznaj(es,pl,null,true);m(co)}))};
  return{oferty(daje,patrzy,of){
    if(bl('suelo',5))rz(daje,patrzy,of,'suelo',0,-.4,.2,'la mitad','połowa','Mira la línea','suelo',[.35,.12,1.6]);
    if(bl('redil',5.5)){rz(daje,patrzy,of,'redil',1.0,.5,.25,'la piedra de sal','kamień do lizania dla owiec, bryła soli','Toca el hueco','sal',[1,.15,.35]);rz(daje,patrzy,of,'redil',2.45,.45,.1,'la marca','ślad, znak','Mira la marca','falta',[.25,.08,.25])}
    if(bl('pila',4.5))rz(daje,patrzy,of,'pila',0,0,.45,'la pila','kamienny basen; stos; bateria','Mira dentro','pila',[.6,.25,.45]);
    if(bl('rosa',4.5)){const h=godz(),p=sw(MONTE.rosa,0,0),s=ja.x*0+((ja.x-p.x)*sin(OKNO.k)+(ja.z-p.z)*cos(OKNO.k));if(s<-.3)rz(daje,patrzy,of,'rosa',0,.1,1.65,'el marco','rama, futryna','Mira por la ventana',h>20.5||h<6?'noche':'dia',[.5,.5,.2])}}}}
