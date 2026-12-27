/* Quest 3: szkolne zdjęcie (Luis i Inés). Na ostatniej odbitce jest niebieska plama w bucie, a połowa zdjęcia zginęła.
   Osoba grająca szuka miejsca, z którego je zrobiono, namawia ludzi, ustawia ich na głos i robi zdjęcie własnym aparatem.
   Pismo odeszło, więc z listy imion na odwrocie został tylko ślad po tym jednym, które ktoś chciał wydrapać. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {PUSTY,SZKOLA} from './questy-dane.js';
import {obrazek} from './rekwizyty.js';
import {moje} from './fotoescuela.js';
const PI=Math.PI,KD=-1.92,KP=KD+PI,KS=-.68+PI,sin=Math.sin,cos=Math.cos;
/* układ pustego domu: a – w prawo patrząc na fasadę, b – od domu w stronę placu */
const lok=(x,z)=>{const dx=x-sin(KD)*18.4,dz=z-cos(KD)*18.4;return[dx*cos(KP)-dz*sin(KP),dx*sin(KP)+dz*cos(KP)]};
/* kratka, na której stają ludzie: kolumny co metr z kawałkiem (bliżej nie pozwala im futro), dwa rzędy; Luis zawsze w środku */
const POLE=(c,r)=>[-.35+c*1.08+(r?(c<0?.08:.03):0),r?7.50:6.45],TU={dokl:1},naPolu=([c,r])=>[...PUSTY(...POLE(c,r)),KP,TU];
const KOLEJKA={ines:[-3.25,6.6],paco:[-4.1,7.3],nico:[-3.2,8.1],maria:[-4.2,6.2],ladron:[-5.1,6.7]};
/* Duende patrzy zza aparatu, żeby puste miejsce naprawdę zostało puste */
const WIDZ=()=>({duende:[...PUSTY(-3.0,10.7),KD+.35,TU]});
const CEL={ines:[-1,0],paco:[-1,1],nico:[0,1],maria:[1,0],ladron:[2,0]},SZESC=['luis',...Object.keys(CEL)];
const APARAT=()=>PUSTY(-.35,10.35),MIRADOR=[0,-31],KTOTO=['paco','ines','maria','nico','ladron'];
const tamci=()=>Object.fromEntries(SZESC.map(id=>[id,naPolu(id==='luis'?[0,0]:CEL[id])]));
/* rzeczy, które zostają: cyrkiel na półeczce tablicy przed szkołą, zdjęcie na ścianie */
const CYRKIEL=()=>{const [x,z]=SZKOLA(-4.30,4.72),[cx,cz]=SZKOLA(0,0);return{r:'compas',id:'compasL',x,z,y:X.H(cx,cz)+.375,k:KS+.5}};
/* wolny kawałek ściany po prawej stronie drzwi, pod lampą */
const SCIANA=[3.12,3.02];
const ramka=(r,b=0)=>{const [x,z]=SZKOLA(...SCIANA),[cx,cz]=SZKOLA(0,0);return{r,id:r,x,z,y:X.H(cx,cz)+1.40+b,k:KS}};
const nasciane=c=>[ramka(c.w.hueco==='marca'?'fotomarca':'fotonueva',c.w.lista==='todos'?.28:.10),...(c.w.lista==='todos'?[ramka('fotoentera',-.33)]:[])];
const POLOWKA=()=>({r:'mediafoto',id:'mediafoto',x:-1.55,z:-31.36,y:W.ziemia(0,-30)+.46,k:0});
const pokaz=(E,h,id)=>{const [es,pl]=id==='ines'?['Mira bien lo que hay detrás de la gente.','Przyjrzyj się, co jest za ludźmi.']:['Un momento, nada más. La luz se la come.','Tylko na chwilę. Światło ją zjada.'];E.G.mow(id,es,pl,[{es:'Gracias.',pl:'Dziękuję.',f(){}}],{hist:1,przed:obrazek('vieja1')})};

export const FOTO=()=>({id:'foto',kto:'luis',po:['receta'],t:['La foto de la escuela','Szkolne zdjęcie'],wola:['Me falta una foto en la pared. Y gente para hacerla.','Brakuje mi zdjęcia na ścianie. I ludzi, którzy na nim staną.'],nag:80,et:[
 {c:['Luis quiere hacer una foto nueva de la escuela. Pregúntale por qué.','Luis chce zrobić nowe szkolne zdjęcie. Zapytaj dlaczego.'],kto:'luis',p:['¿Qué foto te falta?','Jakiego zdjęcia ci brakuje?'],rz0:()=>[CYRKIEL()],r:[
  ['luis','La de la escuela. Antes hacíamos una cada año, con todo el que quisiera salir. Llevamos dos años sin foto.','Szkolnego. Kiedyś robiliśmy je co roku, a stawał na nim każdy, kto miał ochotę. Od dwóch lat nie ma żadnego.',[
   ['¿Por qué dejasteis de hacerla?','Dlaczego przestaliście je robić?','a'],['¿Tienes la última?','Masz to ostatnie?','b'],['La pared está muy guapa sin foto.','Ta ściana jest bardzo ładna bez zdjęcia.','h']]],
  ['@h','luis','Una pared sin foto es una pared que no recuerda nada.','Ściana bez zdjęcia to ściana, która nic nie pamięta.','b'],
  ['@a','luis','No lo sé. Un año no la hicimos. Al año siguiente, nadie preguntó.','Nie wiem. Jednego roku nie zrobiliśmy. A następnego nikt nie zapytał.'],
  ['@b','luis','Esta es la última. Mírala deprisa: está rota, y la luz se la come un poco más cada vez.','To jest ostatnie. Patrz szybko: jest podarte, a światło za każdym razem zjada je trochę bardziej.',[
   ['¿Qué es esa mancha azul?','Co to za niebieska plama?'],['Todos miran hacia el mismo lado.','Wszyscy patrzą w tę samą stronę.','d'],['En el letrero todavía hay letras.','Na szyldzie są jeszcze litery.','r']],{obraz:'vieja1'}],
  ['luis','Un fallo de la película. Pasa mucho.','Wada kliszy. To się często zdarza.','e'],
  ['@r','luis','Había letras, sí. La luz siempre empieza por ellas. ¿Lo ves? Ya no están.','Były, tak. Światło zawsze zaczyna od liter. Widzisz? Już ich nie ma.',undefined,{obraz:'letrero'}],
  ['luis','Y la mancha azul es un fallo de la película. Pasa mucho.','A niebieska plama to wada kliszy. To się często zdarza.','e'],
  ['@d','luis','A un pájaro, supongo. En las fotos siempre pasa un pájaro.','Pewnie na ptaka. Na zdjęciach zawsze akurat przelatuje ptak.'],
  ['@e','luis','Quiero una igual: el mismo sitio y la misma gente. Pero ya no sé dónde la hicimos. Pregunta a Inés, si quieres perder el tiempo. Ella dice que la mancha es otra cosa.','Chcę takie samo: to samo miejsce i ci sami ludzie. Tylko nie wiem już, gdzie je zrobiliśmy. Zapytaj Inés, jeśli masz za dużo czasu. Ona mówi, że ta plama to coś innego.',[['Voy a hablar con Inés.','Porozmawiam z Inés.','>'],['Ahora no puedo.','Teraz nie mogę.','x']]]]},
 {c:['Luis dice que la mancha azul es un fallo de la película. Pregunta a Inés qué ve ella.','Luis mówi, że niebieska plama to wada kliszy. Zapytaj Inés, co ona tam widzi.'],kto:'ines',p:['Luis dice que la mancha es un fallo de la película.','Luis mówi, że ta plama to wada kliszy.'],rz0:()=>[CYRKIEL()],r:[
  ['ines','Un fallo. Ya. ¿Y desde cuándo los fallos llevan zapatos? Mira abajo, a la derecha.','Wada. Jasne. A od kiedy wady noszą buty? Popatrz na dole, po prawej.',[
   ['Es verdad: hay un zapato.','To prawda: widać but.','a',{w:{mancha:'persona'},dec:1,l:{ines:1}}],['Puede ser una sombra.','To może być cień.','b',{w:{mancha:'fallo'},dec:1,l:{luis:1}}],['La mancha baila flamenco.','Plama tańczy flamenco.','?']],{obraz:'zapato'}],
  ['@a','ines','Alguien que corre. Por eso sale borroso: los demás están quietos.','Ktoś, kto biegnie. Dlatego wyszedł rozmazany: pozostali stoją nieruchomo.','c'],
  ['@b','ines','Una sombra con zapatos. Muy bien. No te asustes si un día te saluda.','Cień w butach. Świetnie. Tylko się nie przestrasz, jak ci się kiedyś ukłoni.'],
  ['@c','ines','Reparto cartas en todas las casas. Cuando pregunto dónde se hizo esta foto, la gente mira al suelo.','Roznoszę listy po wszystkich domach. Kiedy pytam, gdzie zrobiono to zdjęcie, ludzie patrzą w ziemię.'],
  ['ines','Así que búscalo tú, que tienes cámara. Haz la misma foto desde el mismo sitio. Y cuidado con Luis: lo mide todo con su compás, hasta las sonrisas.','Więc poszukaj ty, bo masz aparat. Zrób to samo zdjęcie z tego samego miejsca. I uważaj na Luisa: on wszystko mierzy cyrklem, nawet uśmiechy.',[['Voy a buscar el sitio.','Poszukam tego miejsca.','>'],['Ahora no puedo.','Teraz nie mogę.','x']]]]},
 {c:['Busca el sitio de la foto antigua y haz una foto igual. Si no te acuerdas, pide a Luis o a Inés que te la enseñen otra vez.','Znajdź miejsce ze starego zdjęcia i zrób takie samo. Jeśli nie pamiętasz, poproś Luisa albo Inés, żeby pokazali je jeszcze raz.'],sc:'encuadre',tajne:1},
 {c:['Es el mismo sitio. Mira el suelo, donde estás: aquí pasó algo.','To jest to miejsce. Popatrz na ziemię koło siebie: coś się tu stało.'],rz0:()=>[CYRKIEL()],rz:()=>{const [x,z]=PUSTY(-.10,9.35),[sx,sz]=PUSTY(1.05,8.25);return[{r:'gotas',id:'gotasP',x,z,nad:.034,k:KP,es:'la gota de pintura',pl:'kropla farby',czyn:'Mira el suelo',R:.9,wys:.02,sx,sz,n:[
   [null,'Gotas de pintura azul, muy viejas. Empiezan donde estaba la cámara y van hacia donde estaba la gente.','Krople niebieskiej farby, bardzo stare. Zaczynają się tam, gdzie stał aparat, i biegną tam, gdzie stali ludzie.',[
    ['La persona de la cámara corrió para salir en la foto.','Osoba od aparatu pobiegła, żeby też być na zdjęciu.','>',{w:{corrio:1}},'Quien puso la cámara echó a correr para salir también en la foto.'],['Alguien pintaba la casa y goteaba la pintura.','Ktoś malował dom i kapała farba.','>',{w:{corrio:0}}]]]]}]}},
 {c:['Paco e Inés ya han dicho que sí. Convence también a Nico, a María y a El Zorro.','Paco i Inés już się zgodzili. Przekonaj jeszcze Nica, Maríę i Zorra.'],rz0:()=>[CYRKIEL()],wiele:{
  nico:{p:['¿Quieres salir en la foto de la escuela?','Chcesz być na szkolnym zdjęciu?'],r:[
   ['nico','En la otra yo tenía siete años. Me dijeron: «No te muevas». Y no me moví. ¿Esta vez puedo moverme?','Na tamtym mam siedem lat. Powiedzieli mi: „Nie ruszaj się”. I się nie ruszałem. A teraz mogę?',[
    ['Quieto, por favor. Solo un momento.','Proszę, stój spokojnie. Tylko przez chwilę.','a',{sn:'nie'}],['Si te mueves, sales borroso.','Jak się ruszysz, wyjdziesz rozmazany.','b'],['Trae un elefante.','Przyprowadź słonia.','?']]],
   ['@a','nico','Vale. Pero un momento pequeño.','Dobra. Ale taką małą chwilę.','>'],
   ['@b','nico','Como la de azul. Ella sí se movió. Corría y se reía. … ¿Qué? Yo me acuerdo.','Jak ta w niebieskim. Ona się ruszyła. Biegła i się śmiała. … No co? Ja pamiętam.',[
    ['¿Y quién era?','A kto to był?','c'],['¿Se lo has dicho a Luis?','Luis o tym wie?','d']]],
   ['@c','nico','El nombre no lo sé. Los mayores hacen «chsss». Yo voy a la foto, pero me pongo delante, que si no, no me ven.','Imienia nie znam. Dorośli robią wtedy „ciii”. Na zdjęcie przyjdę, ale stanę z przodu, bo inaczej mnie nie widać.','>'],
   ['@d','nico','Sí. Me mandó dibujar círculos. Cuando Luis no quiere contestar, siempre me manda dibujar círculos.','Tak. Kazał mi rysować kółka. Kiedy Luis nie chce odpowiadać, zawsze każe mi rysować kółka.','>',{w:{circulos:1}}]]},
  maria:{p:['Ven a la foto de la escuela, María.','Chodź na szkolne zdjęcie, María.'],r:[
   ['maria','Yo no. En la otra miro a alguien, y no recuerdo a quién. ¿Sabes lo que es eso?','Ja nie. Na tamtym na kogoś patrzę i nie pamiętam na kogo. Wiesz, jak to jest?',[
    ['A lo mejor lo recuerdas en el mismo sitio.','Może sobie przypomnisz, gdy staniesz w tym samym miejscu.','a',{l:{maria:1}},'A lo mejor lo recuerdas si vuelves a ponerte en el mismo sitio.'],['Es solo una foto.','To tylko zdjęcie.','b'],['Mirabas la sopa.','Patrzysz tam na zupę.','?']]],
   ['@b','maria','Para ti. Yo la veo cuando cierro los ojos.','Dla ciebie. Ja je widzę, kiedy zamykam oczy.',[['Perdona. Ven solo si quieres.','Przepraszam. Przyjdź tylko, jeśli masz ochotę.'],['Sin ti habrá otro hueco.','Bez ciebie będzie jeszcze jedno puste miejsce.']]],
   ['@a','maria','Está bien. Yo estaba al lado de Luis, a su derecha en la foto. Eso sí lo sé.','No dobrze. Stoję tam obok Luisa, na zdjęciu po jego prawej. To akurat wiem.','>']]},
  ladron:{p:['Queremos que salgas en la foto de la escuela.','Chcemy, żebyś stanął na szkolnym zdjęciu.'],r:[
   ['ladron','¿En esa foto? Ahí me falta una oreja. Alguien la rompió justo por donde estaba yo. Mensaje recibido.','Na tym zdjęciu? Tam brakuje mi ucha. Ktoś przedarł je dokładnie tam, gdzie stoję. Zrozumiałem.',[
    ['Quizás no rompían tu parte, sino lo que había al lado.','Może nie chodziło o ciebie, tylko o to, co było obok.','a',{w:{oreja:'lado'},l:{ladron:1}}],['En la nueva sales entero, con las dos orejas.','Na nowym będziesz cały, z obojgiem uszu.','b',{w:{oreja:'entero'},l:{ladron:1}}],['Una oreja es suficiente.','Jedno ucho wystarczy.','c',{w:{oreja:'broma'},l:{ladron:-1}}]]],
   ['@a','ladron','Al lado… A mi lado había alguien. Olía a pintura. … Vale. Voy.','Obok… Ktoś stał obok mnie. Pachniał farbą. … Dobra. Przyjdę.','>'],
   ['@b','ladron','Entero. Esa palabra no me la dicen mucho. Vale, voy.','Cały. Rzadko to o sobie słyszę. Dobra, przyjdę.','>'],
   ['@c','ladron','Muy gracioso. Voy, pero solo para que salga la otra.','Bardzo śmieszne. Przyjdę, ale tylko po to, żeby było widać i drugie.','>']]}}},
 {c:['Por la mañana, coloca a la gente delante de la casa vacía, como en la foto antigua. Luis ya está en el centro.','Rano ustaw ludzi przed pustym domem, tak jak na starym zdjęciu. Luis stoi już na środku.'],sc:'posar',h:[9,14.5]},
 {c:['Haz la foto desde el mismo sitio que antes. Tienen que salir los seis.','Zrób zdjęcie z tego samego miejsca co wcześniej. Musi być na nim cała szóstka.'],sc:'retrato',h:[8.5,15]},
 {c:['Mira tu foto: nadie mira a la cámara. Pregunta a Luis.','Popatrz na swoje zdjęcie: nikt nie patrzy w aparat. Zapytaj Luisa.'],kto:'luis',npc:()=>tamci(),p:['Nadie ha mirado a la cámara.','Nikt nie spojrzał w aparat.'],r:[
  ['luis','Imposible. He dicho «mirad aquí» tres veces.','Niemożliwe. Trzy razy mówiłem: „patrzcie tutaj”.',[
   ['Todos miráis hacia el mar.','Wszyscy patrzycie w stronę morza.','a'],['Miráis al mismo lado que en la foto antigua.','Patrzycie w tę samą stronę co na starym zdjęciu.','b'],['¡Qué guapos salís!','Ale ładnie wyszliście!','c']],{obraz:'nueva'}],
  ['@c','luis','Gracias. Pero nadie te ha preguntado eso. ¿Adónde miramos?','Dziękuję. Tylko że nikt o to nie pytał. Gdzie my patrzymy?',[['Hacia el mar, los seis.','W stronę morza, cała szóstka.','a']]],
  ['@a','ines','Yo no quería mirar. Ha sido el cuello.','Nie chciałam tam patrzeć. Szyja sama się obróciła.','d'],
  ['@b','maria','Entonces miraba a alguien. Hoy he mirado igual, y ahí solo estaba el mar.','Wtedy na kogoś patrzyłam. Dziś spojrzałam tak samo, a tam było tylko morze.'],
  ['@d','luis','Al mirador, supongo. Allí no hay nada. De verdad: nada. No hace falta que vayas.','Pewnie na taras nad klifem. Tam nic nie ma. Naprawdę: nic. Nie trzeba tam iść.',[
   ['Has dicho «nada» dos veces.','Słyszę „nic” już drugi raz.','>',{w:{oido:1}}],['Voy a ver el mar.','Pójdę popatrzeć na morze.','>',{w:{oido:0}}]]]]},
 {c:['Ve al mirador, al otro lado de la plaza, y mira bien el muro.','Idź na taras widokowy po drugiej stronie placu i obejrzyj dokładnie mur.'],rz0:()=>[CYRKIEL()],rz:()=>[{...POLOWKA(),es:'el trozo de foto',pl:'kawałek zdjęcia',czyn:'Sácalo del muro',R:.24,wys:.02,n:[
   [null,'Es la otra mitad. Alguien llega corriendo: una bata azul y un pincel en la mano izquierda. La cara no se ve.','To druga połowa. Ktoś wbiega na zdjęcie: niebieski fartuch, a w lewej ręce pędzel. Twarzy nie widać.',[['A ver qué hay detrás.','Zobaczmy, co jest z tyłu.'],['La cara de El Zorro, por fin entera.','Pyszczek Zorra, nareszcie w całości.']],{obraz:'vieja2c'}],
   [null,'Detrás había una lista de nombres. La tinta se ha ido. Pero alguien rascó uno, y el rasguño sigue ahí: círculos pequeños, todos iguales.','Na odwrocie była lista imion. Atrament zniknął. Ale jedno imię ktoś wydrapał i to zostało: małe kółka, wszystkie jednakowe.',[
    ['Querían borrar un nombre, y es el único que ha dejado huella.','Ktoś chciał usunąć jedno imię i właśnie po nim został ślad.','>'],['Con la mano no salen círculos así.','Ręką nie da się zrobić takich kółek.','>']],{obraz:'dorsoc'}]]}]},
 {c:['Alguien rascó un nombre con algo que hace círculos perfectos. ¿De quién es? Enséñale la media foto.','Ktoś wydrapał imię czymś, co robi idealne kółka. Czyje to? Pokaż tej osobie pół zdjęcia.'],rz0:()=>[CYRKIEL()],oddaj:'luis',p:['¿Estos círculos son tuyos?','Te kółka są twoje?'],nie:{
   paco:['¿Círculos? Yo hago panes. Nunca me salen redondos.','Kółka? Ja robię chleby. Nigdy nie wychodzą okrągłe.'],pedro:['Yo trabajo con sierra y martillo. Eso es de alguien con mucha paciencia y muy buena punta.','Ja mam piłę i młotek. To robota kogoś, kto ma dużo cierpliwości i bardzo ostry szpic.'],ines:['Mis sellos hacen un círculo grande. Estos son de alguien que lo mide todo.','Moje stemple robią jedno duże kółko. Te są od kogoś, kto wszystko mierzy.'],ladron:['A mí no me mires. A esa foto yo solo le debo una oreja.','Na mnie nie patrz. Mam z tym zdjęciem wspólne tylko ucho.'],nico:['¡Círculos! Yo sé quién manda hacer círculos.','Kółka! Ja wiem, kto każe rysować kółka.'],maria:['No. Pero guárdala bien, que no se moje.','Nie. Ale schowaj to dobrze, żeby nie zamokło.'],inni:['No, eso no es mío.','Nie, to nie moje.']},r:[
  ['luis','No. … ¿Dónde la has encontrado? No, no me lo digas. Ya sé dónde.','Nie. … Gdzie to było? Nie, nie mów. Wiem gdzie.',[
   ['Los círculos son de tu compás.','Te kółka są od twojego cyrkla.','a'],['Me dijiste que allí no había nada.','Mówiłeś, że tam nic nie ma.','b'],['Enséñame geometría.','Naucz mnie geometrii.','?']]],
  ['@b','luis','Lo dije dos veces. Un maestro repite las cosas cuando no son verdad.','Dwa razy. Nauczyciel powtarza rzeczy, które nie są prawdą.'],
  ['@a','luis','Los niños preguntaban todos los días: «¿Y quién es la de azul?». Yo soy el maestro. Tendría que saberlo.','Dzieci pytały codziennie: „A kto to jest, ta w niebieskim?”. A ja jestem nauczycielem. Powinienem wiedzieć.'],
  ['luis','Un día no me salió el nombre. Al día siguiente me salió, y fue peor. Entonces lo rasqué y rompí la foto. A El Zorro le quité una oreja sin querer.','Pewnego dnia nie umiałem przypomnieć sobie imienia. Nazajutrz sobie przypomniałem i to było gorsze. Wydrapałem je i podarłem zdjęcie. Zorrowi urwałem ucho niechcący.'],
  ['luis','También sabía dónde la hicimos. Paso por delante cada mañana. ¿Y ahora qué hago con ella?','Wiem też, gdzie je zrobiliśmy. Przechodzę tamtędy każdego ranka. I co ja mam teraz z tym zrobić?',[
   ['Enséñasela a todos.','Pokaż je wszystkim.','t',{w:{lista:'todos'},dec:1,l:{ines:1}}],['Dásela a Inés. Ella lo vio antes que nadie.','Daj je Inés. Ona zobaczyła to pierwsza.','i',{w:{lista:'ines'},dec:1,l:{ines:1}}],['Guárdala tú, hasta que puedas hablar.','Przechowaj je, aż będziesz umieć o tym mówić.','g',{w:{lista:'nadie'},dec:1,l:{luis:1}}]]],
  ['@t','luis','A todos. … Mañana. Déjame una noche más.','Wszystkim. … Jutro. Daj mi jeszcze jedną noc.','>'],
  ['@i','luis','A Inés. No va a decir «ya te lo dije». Lo va a pensar muy fuerte.','Inés. Nie powie: „a nie mówiłam”. Pomyśli to bardzo głośno.','>'],
  ['@g','luis','Gracias. La foto nueva sí la cuelgo. Mañana. Y si alguien te pregunta por la otra… tú verás.','Dziękuję. Nowe zdjęcie powieszę. Jutro. A jeśli ktoś zapyta o tamto… zrobisz, jak uważasz.','>']]},
 {c:['Mañana, después de las diez, ve a la escuela. Luis va a colgar la foto.','Jutro po 10:00 przyjdź pod szkołę. Luis będzie wieszać zdjęcie.'],jutro:1,h:[10,14],scena:[...SZKOLA(3.0,6.2),3.2],npc:()=>({luis:[...SZKOLA(2.15,3.95),KS+.5,TU],ladron:[...SZKOLA(3.95,3.85),KS-1.9,TU],nico:[...SZKOLA(2.0,5.1),KS+2.0,TU],ines:[...SZKOLA(4.25,5.0),KS-1.6,TU]}),rz0:c=>[CYRKIEL(),...nasciane(c)],r:c=>[...({
  todos:[
   [null,'En la pared hay dos fotos: la nueva y la vieja, pegada con mucho cuidado. El Zorro busca su oreja con el dedo.','Na ścianie wiszą dwa zdjęcia: nowe i stare, sklejone bardzo starannie. Zorro szuka palcem swojego ucha.',[['¡Ahí está tu oreja!','Tu jest twoje ucho!',undefined,{l:{ladron:1}}],['Ha quedado muy bien.','Świetnie to wyszło.']],{obraz:'entera'}],
   ['ladron','Esa oreja es mía. Se nota. No me rompían a mí.','To moje ucho. Od razu widać. Nie o mnie im chodziło.'],
   ['nico','¡La de azul! ¿Cómo se llama?','Ta w niebieskim! Jak ona się nazywa?'],
   [null,'Luis abre la boca y la cierra. Los demás miran los zapatos.','Luis otwiera usta i je zamyka. Reszta patrzy na swoje buty.',[['Luis, cuéntalo como puedas.','Luis, powiedz to tak, jak umiesz.','a',{l:{luis:1}}],['Nico, eso es lo que queremos recordar.','Nico, właśnie to próbujemy sobie przypomnieć.','b',{l:{nico:1}}]]],
   ['@a','luis','El nombre no me sale, Nico. Pero ponía la cámara y luego corría, para no faltar. Todos los años.','Imię nie chce mi przejść przez gardło, Nico. Ale to ona ustawiała aparat, a potem biegła, żeby jej nie zabrakło. Co roku.','z'],
   ['@b','luis','Eso es. Y mientras tanto, no voy a decir que es una mancha.','No właśnie. A do tego czasu nie będę mówić, że to plama.']],
  ines:[
   [null,'En la pared está la foto nueva. A la derecha de El Zorro hay un hueco. Inés lleva un sobre grande bajo el brazo.','Na ścianie wisi nowe zdjęcie. Po prawej stronie Zorra jest puste miejsce. Inés trzyma pod pachą dużą kopertę.',[['¿Qué llevas ahí, Inés?','Co tam masz, Inés?'],['La foto está muy bien.','Ładne to zdjęcie.']],{obraz:'nueva'}],
   ['ines','La vieja. La he pegado. No la voy a colgar: la voy a repartir. Una tarde en cada casa.','Stare. Skleiłam je. Nie będę go wieszać, tylko rozniosę. Po jednym popołudniu w każdym domu.'],
   ['nico','¿Y por qué hay un sitio vacío en la nueva?','A czemu na nowym jest puste miejsce?'],['luis','Para quien llegue tarde.','Dla kogoś, kto się spóźni.']],
  nadie:[
   [null,'En la pared está la foto nueva. A la derecha de El Zorro hay un hueco. Nadie habla de él.','Na ścianie wisi nowe zdjęcie. Po prawej stronie Zorra jest puste miejsce. Nikt o nim nie mówi.',[['La foto está muy bien.','Ładne to zdjęcie.'],['¿Y ese hueco?','A to puste miejsce?']],{obraz:'nueva'}],
   ['nico','¿Por qué hay un sitio vacío?','Czemu tu jest puste miejsce?'],['luis','Para quien llegue tarde.','Dla kogoś, kto się spóźni.'],
   ['ines','Oye. ¿Encontraste la otra mitad en el mirador?','Słuchaj. Była na tarasie ta druga połowa?',[['Sí. Pero todavía no puedo decirte dónde está.','Tak. Ale jeszcze nie mogę ci powiedzieć, gdzie teraz jest.','v',{w:{mentira:0},l:{ines:1}}],['No. Allí no había nada.','Nie. Nic tam nie było.','m',{w:{mentira:1},l:{luis:1}}]]],
   ['@v','ines','«Todavía». Me gusta esa palabra. Puedo esperar.','„Jeszcze”. Lubię to słowo. Mogę poczekać.','z'],
   ['@m','ines','Nada. Ya. Luis dice lo mismo. Y también lo dice mirando al suelo.','Nic. Jasne. Luis mówi to samo. I też patrzy przy tym w ziemię.']]})[c.w.lista],
  ['@z','luis','¿Y qué pongo debajo del hueco? Las letras se van.','A co mam dać pod pustym miejscem? Litery uciekają.',[
   ['Nada. Dilo en voz alta cada mañana.','Nic. Mów o nim na głos każdego ranka.','voz',{w:{hueco:'voz'},dec:1}],['Una marca azul. El color no se va.','Niebieski ślad. Kolor nie ucieka.','marca',{w:{hueco:'marca'},dec:1}],['Un bocadillo.','Kanapkę.','?']]],
  ['@voz','luis','Entonces pasaré lista. Y después del último nombre, esperaré un momento.','W takim razie będę czytać listę obecności z pamięci. A po ostatnim imieniu chwilę poczekam.','fin'],
  ['@marca','luis','Azul. Que pregunten. Esta vez voy a contestar: «No lo sé todo».','Niebieski. Niech pytają. Tym razem odpowiem: „Nie wiem wszystkiego”.'],
  ['@fin','luis','Aquella noche yo estaba ahí, en la ventana. Contaba velas, como quien cuenta niños. Once, diez, nueve… Y no salí a ver por qué.','Tamtej nocy stałem tu, w oknie. Liczyłem świece, tak jak się liczy dzieci. Jedenaście, dziesięć, dziewięć… I nie wyszedłem sprawdzić, dlaczego.','>']]}],
 kon:c=>[{todos:['La foto vieja está en la pared de la escuela, pegada. Los niños preguntan, y Luis contesta lo que puede.','Stare zdjęcie wisi, sklejone, na ścianie szkoły. Dzieci pytają, a Luis odpowiada tyle, ile umie.'],ines:['Inés reparte la foto vieja: una tarde en cada casa. Nadie se la queda, pero todos tardan en devolverla.','Inés roznosi stare zdjęcie: jedno popołudnie w każdym domu. Nikt go nie zatrzymuje, ale wszyscy zwlekają z oddaniem.'],nadie:['Luis guarda la foto vieja. Algunas tardes la lleva al mirador, la mira y vuelve con ella.','Luis przechowuje stare zdjęcie. W niektóre popołudnia zabiera je na taras, patrzy na nie i z nim wraca.']}[c.w.lista],
  c.w.hueco==='marca'?['En la foto nueva hay un hueco con una marca azul.','Na nowym zdjęciu jest puste miejsce z niebieskim śladem.']:['Luis pasa lista cada mañana. Después del último nombre, se calla un momento.','Luis każdego ranka mówi listę obecności. Po ostatnim imieniu chwilę milczy.']],
 zez:()=>({h:'1:00',kto:'Luis',es:'Conté las velas desde la ventana: once, diez, nueve… No salí.',pl:'Liczyłem świece przez okno: jedenaście, dziesięć, dziewięć… Nie wyszedłem.'}),
 karta:c=>c.w.mentira?{es:'En la foto no faltaba nadie.',pl:'Na zdjęciu nikogo nie brakowało.',pr:0}:{es:'Ponía la cámara y corría para salir en la foto.',pl:'Ustawiała aparat i biegła, żeby też być na zdjęciu.',pr:1},
 plotka:c=>c.w.mentira?{kto:'ladron',es:'Inés dice que en el mirador no encontraste nada. ¿Nada de nada?',pl:'Inés mówi, że na tarasie nic nie było. Zupełnie nic?',tak:['Encontré tu oreja. La tiene Luis.','Było tam twoje ucho. Ma je Luis.',['Mi oreja. … Entonces no me rompían a mí. Podías haberlo dicho antes.','Moje ucho. … Czyli nie o mnie chodziło. Szkoda, że słyszę to dopiero teraz.']],brnie:['Nada de nada.','Zupełnie nic.',['Qué raro. Luis ya no me mira a la cara. Me mira la oreja.','Dziwne. Luis nie patrzy mi już w oczy. Patrzy mi na ucho.']]}:null,
 slad:c=>[CYRKIEL(),...nasciane(c)],
 stoi:c=>{const d=c.dz-c.z.dz;if(d<1)return null;
  if(c.w.lista==='ines'&&d<9){const D=['paco','maria','luz','rosa','pedro','kram','duende','luis'][(d-1)%8],q=W.DRZWI[D];if(q)return{ines:[q.x+sin(q.k)*.9+cos(q.k)*.55,q.z+cos(q.k)*.9-sin(q.k)*.55,q.k+PI-.5,{h:[17,17.8]}]}}
  if(c.w.lista==='nadie'&&d%3===1)return{luis:[-1.1,-30.3,PI+.15,{h:[18.2,19.2]}]};
  if(c.w.lista==='todos'&&d%3===1)return{nico:[...SZKOLA(3.05,4.25),KS+PI,{h:[10.1,10.9]}],luis:[...SZKOLA(2.1,3.95),KS+1.1,{h:[10.1,10.9]}]};return null},
 potem:c=>({luis:c.w.hueco==='marca'?['Hoy me han preguntado por la marca azul. He dicho: «No lo sé todo». No ha pasado nada malo.','Pytali mnie dziś o niebieski ślad. Odpowiedziałem: „Nie wiem wszystkiego”. I nic złego się nie stało.']:['Esta mañana he pasado lista. En el silencio del final, alguien ha dicho «presente». Era el viento.','Mówiłem dziś rano listę obecności. W ciszy na końcu ktoś powiedział: „obecna”. To był wiatr.'],
  nico:['En la foto nueva no me moví. Bueno, un poco. Los ojos.','Na nowym zdjęciu się nie ruszałem. No, trochę. Oczami.'],
  ladron:c.w.lista==='todos'?['Tengo dos orejas y una pared. No está mal.','Mam dwoje uszu i ścianę. Nieźle.']:['En la foto nueva salgo entero. La he mirado dos veces.','Na nowym zdjęciu jestem cały. Dwa razy sprawdzałem.'],
  ines:c.w.lista==='ines'?['La foto vieja vuelve cada noche con olor a otra cocina.','Stare zdjęcie wraca do mnie co wieczór i pachnie inną kuchnią.']:['Una mancha con zapatos. Todavía me río.','Plama w butach. Wciąż mnie to śmieszy.']})});

const IM={paco:['Paco','Paco'],ines:['Inés','Inés'],maria:['María','María'],nico:['Nico','Nico'],ladron:['El Zorro','Zorro'],luis:['Luis','Luis']};
const slo=(l,k)=>l.find(o=>o[0]===k);
export const SC_FOTO={
/* szukanie miejsca: liczy się, skąd ktoś zrobił zdjęcie i co na nim widać, a podpowiedź mówi, dokąd się przesunąć */
encuadre(E,h){let cicho=0;
  return{rek:()=>[CYRKIEL()],npc:()=>null,opcje:id=>id==='luis'||id==='ines'?[[['¿Me enseñas la foto otra vez?','Pokażesz mi zdjęcie jeszcze raz?'],()=>pokaz(E,h,id)]]:[],
    foto({ja,kam}){const [a,b]=lok(ja.x,ja.z),k=(es,pl)=>{setTimeout(()=>E.G.kartka('',es,9000),500);return false};
      if(Math.abs(a)>7||b<4.2||b>18){if(Math.hypot(ja.x,ja.z)<17&&performance.now()-cicho>45000){cicho=performance.now();return k('En la foto antigua hay una casa con flores junto a la puerta y una torre a la derecha.')}return false}
      const [dx,dz]=PUSTY(.95,4.2),q=X.V(dx,W.ziemia(dx,dz)+1.4,dz).project(kam),as=Math.min(1,innerHeight/.72/innerWidth);if(!(q.z<1&&Math.abs(q.x)<as&&Math.abs(q.y)<1))return k('En la foto antigua se ve la puerta de la casa.');
      if(b<8.4)return k('En la foto antigua la casa sale más pequeña. Ponte un poco más lejos.');if(b>12.9)return k('En la foto antigua la casa sale más grande. Ponte un poco más cerca.');
      if(a<-2.1)return k('Casi. Un poco más a la derecha.');if(a>1.9)return k('Casi. Un poco más a la izquierda.');
      setTimeout(()=>E.dalej(h,E.stan(h.id).e),600);return true},miejsce:()=>null}},
/* ustawianie ludzi: każdy staje dokładnie tam, gdzie usłyszał; w pustym miejscu nie stanie nikt */
posar(E,h){
  const m=()=>E.c(h).m.p||{},QUIEN=KTOTO.map(id=>[id,IM[id][0],IM[id][1],id==='ladron'?['Zorro']:[]]),
    DONDE=[['izq','a la izquierda de','po lewej stronie',['izquierda'],['la izquierda','lewa strona']],['der','a la derecha de','po prawej stronie',['derecha'],['la derecha','prawa strona']],['del','delante de','przed',['delante'],['delante','z przodu, przed']],['det','detrás de','za',['detras'],['detrás','z tyłu, za']]],
    REF=[['luis','Luis','Luis'],...QUIEN],pole=id=>id==='luis'?[0,0]:m()[id];
  const dobrze=(p,id)=>p[id]&&p[id][0]===CEL[id][0]&&p[id][1]===CEL[id][1];
  /* we dwoje każda osoba pamięta inną część starego zdjęcia */
  const podp=()=>{const l=[];if(E.moja(0))l.push(['María y El Zorro, en una fila conmigo, a la derecha.','María i Zorro stoją w jednym rzędzie ze mną, po prawej.'],['Inés, al otro lado.','Inés z drugiej strony.']);if(E.moja(1))l.push(['Los bajos, delante: Paco y Nico.','Niżsi z przodu: Paco i Nico.'],['A Paco le gusta estar cerca de Inés.','Paco lubi stać blisko Inés.']);return[l.map(x=>x[0]).join(' '),l.map(x=>x[1]).join(' ')]};
  const start=()=>E.rozkaz(h,E.stan(h.id).e,{kto:'luis',es:'Yo me pongo en el centro. Tú di dónde va cada uno. Izquierda y derecha, como tú las ves.',pl:'Ja staję na środku. Ty mów, gdzie kto ma stanąć. Lewa i prawa tak, jak ty je widzisz.',czesci:[QUIEN,DONDE,REF],dopytaj:[['¿Quién se mueve?','Kto ma się przesunąć?'],['¿Y dónde se pone?','A gdzie ma stanąć?'],['¿De quién?','Obok kogo?']],
    zrob([kto,gdzie,kogo]){const p={...m()},N=IM[kto][0],R=IM[kogo][0],o=pole(kogo);E.G.poznaj(...slo(DONDE,gdzie)[4],null,true);
      if(kto===kogo)return{es:`${N} al lado de ${N}. Para eso hace falta un espejo.`,pl:'Ta sama osoba obok siebie. Do tego trzeba lustra.'};
      if(!o)return{es:`Pero ${R} todavía no está en la foto. Empieza por alguien que esté al lado de mí.`,pl:`Ale ${IM[kogo][1]} jeszcze nie stoi do zdjęcia. Zacznij od kogoś, kto stoi obok mnie.`};
      const q=[o[0]+(gdzie==='der'?1:gdzie==='izq'?-1:0),o[1]+(gdzie==='del'?1:gdzie==='det'?-1:0)];
      if(q[1]<0)return{es:`Detrás de ${R} está la casa. Y ahí hoy no entra nadie.`,pl:'Z tyłu jest już dom. A tam dziś nikt nie wchodzi.'};if(q[1]>1)return{es:'Más adelante ya no cabe nadie. Se tapan todos.',pl:'Bardziej z przodu już się nikt nie zmieści. Zasłoni resztę.'};
      if(q[0]<-1)return{es:'Más a la izquierda está la farola. Vamos a sacar a la farola también.',pl:'Bardziej w lewo jest już latarnia. Wyszłaby na zdjęciu razem z nami.'};
      if(q[0]>2)return{es:`${N} va hacia ese sitio y se para. «Ahí no», dice. No sabe por qué.`,pl:`${IM[kto][1]} idzie w to miejsce i się zatrzymuje. „Tam nie”, mówi. I nie wie dlaczego.`};
      if(kogo!=='luis'&&q[0]===0&&q[1]===0)return{es:'Ahí estoy yo. Y yo no me muevo: soy el centro.',pl:'Tu stoję ja. A ja się nie ruszam, bo jestem środkiem.'};
      const byl=Object.keys(p).find(i=>i!==kto&&p[i]&&p[i][0]===q[0]&&p[i][1]===q[1]);if(byl)p[byl]=null;p[kto]=q;E.zmien(h,{p,zle:(E.c(h).m.zle||0)+(dobrze(p,kto)?0:1)});
      if(KTOTO.every(i=>dobrze(p,i)))return{es:'Ya está. Exactamente igual. … Casi. A la derecha de El Zorro queda un hueco, y nadie lo pisa.',pl:'Gotowe. Dokładnie tak samo. … Prawie. Po prawej stronie Zorra zostało puste miejsce i nikt na nie nie wchodzi.',odp:['Voy a hacer la foto.','Robię zdjęcie.'],koniec:1};
      if(byl)return{es:`${N}, ahí. Y ${IM[byl][0]}, fuera, a esperar otra vez.`,pl:`${IM[kto][1]} tutaj. A ${IM[byl][1]} z powrotem do kolejki.`};
      if(dobrze(p,kto))return{es:[`${N}, ahí. Sí. Así era.`,`${N} ya sabe ponerse sin mirar. Bien.`,`${N}, ahí. Eso lo recuerdo hasta yo.`][KTOTO.indexOf(kto)%3],pl:[`${IM[kto][1]} tutaj. Tak. Tak było.`,`${IM[kto][1]} staje bez zastanowienia. Dobrze.`,`${IM[kto][1]} tutaj. To nawet ja pamiętam.`][KTOTO.indexOf(kto)%3]};
      return{es:`${N}, ahí. Mmm. En la foto antigua no era así.`,pl:`${IM[kto][1]} tutaj. Hmm. Na starym zdjęciu było inaczej.`}}});
  return{rek:()=>[CYRKIEL()],npc(){const o={luis:naPolu([0,0]),...WIDZ()};for(const id of KTOTO){const p=m()[id];o[id]=p?naPolu(p):[...PUSTY(...KOLEJKA[id]),KP+.5,TU]}return o},
    opcje:id=>id==='luis'?[[['¿Colocamos a la gente?','Ustawiamy ludzi?'],start],[['¿Me enseñas la foto otra vez?','Pokażesz mi zdjęcie jeszcze raz?'],()=>pokaz(E,h,id)],[['¿Cómo estabais colocados?','Jak wtedy staliście?'],()=>{const [es,pl]=podp();E.G.mow('luis',es+(E.c(h).sam?'':' El resto lo sabe la otra persona.'),pl,[{es:'Gracias, Luis.',pl:'Dziękuję, Luis.',f(){}}],{hist:1})}]]:[],miejsce:()=>PUSTY(-.35,8.4),start}},
/* zdjęcie: dopóki aparat jest przy oku, wszyscy patrzą w morze, choć nikt ich o to nie prosił */
retrato(E,h){const morze=X.V(MIRADOR[0],W.ziemia(0,-30)+1.2,MIRADOR[1]-20);
  return{rek:()=>[CYRKIEL()],npc:()=>({...tamci(),...WIDZ()}),opcje:id=>id==='luis'?[[['¿Dónde me pongo?','Gdzie mam stanąć?'],()=>E.G.mow('luis','Donde las gotas azules. Y cuando saques la cámara, todos la miramos. Es muy fácil.','Tam, gdzie niebieskie krople. A kiedy wyjmiesz aparat, wszyscy w niego patrzymy. To bardzo proste.',[{es:'Vale.',pl:'Dobrze.',f(){}}],{hist:1})]]:[],
    patrz:id=>SZESC.includes(id)&&E.G.ja.ap?morze:null,
    foto({ja,kam,npc,c}){const [a,b]=lok(ja.x,ja.z);if(Math.abs(a)>6||b<8||b>17)return false;const k=es=>{setTimeout(()=>E.G.kartka('',es,9000),500);return false},as=Math.min(1,innerHeight/.72/innerWidth);
      const daleko=SZESC.filter(id=>{const q=npc[id],[x,z]=naPolu(id==='luis'?[0,0]:CEL[id]);return Math.hypot(q.x-x,q.z-z)>.7});if(daleko.length)return k('Espera un momento. Todavía se están colocando.');
      const n=SZESC.filter(id=>{const q=npc[id],v=X.V(q.x,q.y+q.h*.75,q.z).project(kam);return v.z<1&&Math.abs(v.x)<as*.97&&Math.abs(v.y)<.97}).length;if(n<6)return k(`En la foto hay ${n}. Tienen que salir los seis. Ponte un poco más lejos.`);
      try{const m=document.createElement('canvas');m.width=440;m.height=Math.round(440*c.height/c.width);m.getContext('2d').drawImage(c,0,0,m.width,m.height);moje.url=E.G.P.fotoEsc=m.toDataURL('image/jpeg',.74);E.G.zapisz()}catch(e){}
      setTimeout(()=>E.dalej(h,E.stan(h.id).e),600);return true},miejsce:APARAT}}
};
