/* Quest 5: kto zapala latarnię, kiedy Marina zostaje na dole (Marina, Maga Luz i Luis). Ślady w wieży, zeznania z godzinami,
   które Luis rysuje na tabliczce, czuwanie przed latarnią, trzy świece nad morzem, uderzenia o północy i znak światłem.
   Od pierwszego etapu ktoś naprawdę wchodzi nocą na górę: GOSC (faro.js) mówi, kto to jest i na co czeka. Po zadaniu zostaje to na stałe. */
import * as X from './silnik.js';
import {MIEJSCE} from './obejscia.js';
import {ZAJECIA,przyMiejscu} from './zajecia.js';
import {FARO,GOSC,nocLatarni,samoSwieci,naStopien,naKolumnie} from './faro.js';
import {tabliczka,plomyki,latarenka,swiatloMorza,trompetaG,NA_MORZU} from './questy-faro-obrazki.js';
import {graj} from './nagrania.js';
const {V,daj,klocek,walec,kl}=X,{sin,cos,PI,hypot,atan2,max,min,abs}=Math;
const wspolne=(E,h,k,zero)=>{let lok=null;return{get(){const v=E.c(h).m[k]??zero;if(lok&&(JSON.stringify(v)===JSON.stringify(lok.v)||performance.now()-lok.t>3000))lok=null;return lok?lok.v:v},set(v){lok={v,t:performance.now()};E.zmien(h,{[k]:v})}}};
const ID='faro',ku=([a,b],[c,d])=>atan2(c-a,d-b),teraz=E=>E.G.S().dz*24+E.G.S().h,ciemno=h=>h>=20.4||h<6.2;

/* ---------- czynności ---------- */
const PILNUJE={v:['cuidar','pilnować, dbać'],zd:['Maga Luz está cuidando la luz del faro.','Maga Luz pilnuje światła w latarni.'],k:[0,.95,.42],rz:{},
 r(t,u){const s=sin(t*.7);u.chwyt(1,.17,.80+.02*s,.36);u.chwyt(2,-.12+.05*s,.92+.03*sin(t*.41),.42);return{l:-1.6,p:-1.6,poch:.04,obr:.05*s,n:.03*sin(t*.5)}}};
const POKAZUJE={v:['enseñar','pokazywać; uczyć'],zd:['Luis está enseñando una pizarra pequeña.','Luis pokazuje małą tabliczkę.'],k:[0,.62,.40],
 rz:{pizarra(){daj('drewno',klocek(.46,.32,.018),0,0,0,0,0,0,0x8a5f38);daj('gladki',klocek(.41,.27,.006),0,0,.010,0,0,0,0x33403f)}},
 r(t,u){const s=sin(t*.8);u.pizarra.position.set(0,.64+.008*s,.34);u.pizarra.rotation.set(-.22,.04*s,0);u.chwyt(1,.235,-.03,0,u.pizarra);u.chwyt(2,-.235,-.03,0,u.pizarra);return{l:-1.2,p:-1.2,poch:.05,obr:.04*s}}};
const OYE={v:['oír','słyszeć'],zd:['Luis está oyendo el mar con una trompeta de papel.','Luis słucha morza przez trąbkę z papieru.'],k:[.10,1.02,.10],
 rz:{trompeta(){trompetaG()}},r(t,u){const s=sin(t*.6);u.trompeta.position.set(.235,1.02,.07);u.trompeta.rotation.set(.35,0,-1.02+.05*s);u.chwyt(1,.02,.08,.02,u.trompeta);return{l:-2.2,p:-.10,poch:.03,kol:-.05+.02*s,obr:-.10}}};
const PALI={v:['encender','zapalać'],zd:['Maga Luz está encendiendo una vela para el mar.','Maga Luz zapala świecę dla morza.'],k:[0,.95,.42],
 rz:{cerilla(){daj('kolor',walec(.0022,.0022,.07,5),0,0,0,0,0,.5,0xe0c08a);daj('lampa',new X.THREE.SphereGeometry(.009,8,6).scale(1,1.9,1),-.02,.042,0)}},
 r(t,u){const s=.5+.5*sin(t*.9);u.cerilla.position.set(-.02,.98+.05*s,.44);u.chwyt(2,.012,-.035,-.01,u.cerilla);u.chwyt(1,.14,.92,.38);return{l:-1.6,p:-1.7,poch:.05}}};

/* ---------- miejsca ---------- */
const GORA=()=>{const m=MIEJSCE.faro_gora;return[m.x,m.z,m.k,{wej:m.wej,podl:m.podl,dokl:1,v:3.3,zaj:PILNUJE}]},DOL=()=>{const p=przyMiejscu(ZAJECIA.mar.find(z=>z.f==='dormitar'));return[p.x,p.z,p.k,{y:p.y,wej:p.wej,podl:p.podl,zaj:p.zaj,dokl:1}]};
/* na placu, obok fontanny: Luis z tabliczką, a dookoła niego ci, którzy coś widzieli */
const LUIS_P=[1.6,4.3],SRODEK=[1.6,6.4],KRAG={ladron:[-.7,5.6],paco:[-.3,7.5],ines:[3.8,5.4],duende:[3.6,7.4]};
const zebrani=()=>({luis:[...LUIS_P,ku(LUIS_P,SRODEK),{dokl:1,smialo:1,v:2.9,zaj:POKAZUJE}],...Object.fromEntries(Object.entries(KRAG).map(([i,p])=>[i,[...p,ku(p,[1.6,5.6]),{dokl:1,smialo:1,v:2.9}]]))});
/* trzy świece: taras widokowy, skraj wyżyny przy drodze do portu i koniec mola */
const NA_MOLO=X.MORZE+1.15,SWIECE=[{s:[.05,-31.6],y:.975,luz:[-.95,-30.75],kto:'luis',p:[1.05,-30.7]},{s:[57.5,-35.2],luz:[56.6,-36.0],kto:'pedro',p:[58.5,-34.4]},{s:[73.9,-83.5],y:NA_MOLO,luz:[73.1,-82.7],kto:'luis',p:[74.9,-82.5]}];
const stan=(p,s,o)=>[...p,ku(p,s),{dokl:1,smialo:1,v:2.9,...o}];
const MOLO=()=>({luz:stan([73.1,-82.6],[74,-86]),luis:stan([74.9,-81.7],[74,-79]),mar:stan([72.7,-79.4],[74,-81])});
const CZEKA=[150.2,-52,PI,{dokl:1,v:2.9}],POBOK=[154.6,-81.8];
const gracze=E=>[E.G.ja,...Object.values(E.G.osoby).filter(o=>o.jest)],blisko=(E,x,z,r)=>gracze(E).some(o=>!o.jask&&hypot(o.x-x,o.z-z)<r),naGorze=q=>!!q&&!q.tr&&q.y>FARO.y+12&&hypot(q.x-FARO.x,q.z-FARO.z)<3;

/* ---------- treść ---------- */
const GODZ={ocho:20,once:23,dos:2,tres:3},KOLEJ=['ocho','once','dos','tres'],T_G={ocho:['a las ocho','o ósmej','las ocho 8 veinte'],once:['a las once','o jedenastej','las once 11'],dos:['a las dos','o drugiej','las dos 2'],tres:['a las tres','o trzeciej','las tres 3']};
const zegary=(l,k,inna)=>'reloj:'+KOLEJ.map(g=>g===k&&inna!==undefined?inna+'!':l.includes(g)||g===k?GODZ[g]:'-').join();
const SWIADEK={
 ocho:l=>[['ladron','A las ocho vi una luz pequeña por el camino de arriba. Iba hacia el mar, sin prisa.','O ósmej było widać małe światełko na górnej drodze. Szło w stronę morza, bez pośpiechu.',[
   ['¿Quién la llevaba?','Kto je niósł?'],['A las ocho, una luz pequeña.','O ósmej, małe światło.','l']]],
  ['ladron','No lo sé. Solo vi la luz, a la altura de una mano.','Nie wiem. Widziałem tylko światło, na wysokości czyjejś dłoni.'],
  ['@l','luis','Las ocho. Ya está dibujado.','Ósma. Już narysowane.','>',{obraz:zegary(l,'ocho')}]],
 once:l=>[['ines','A las once llamé a la puerta de Luz. Nadie abrió, y ella no duerme nunca.','O jedenastej pukałam do drzwi Luz. Nikt nie otworzył, a ona przecież nigdy nie śpi.',[
   ['¿Qué necesitabas?','Czego było ci trzeba?'],['A las once no había nadie en casa.','O jedenastej nikogo nie było w domu.','l']]],
  ['ines','Una vela. La mía se acabó a mitad de una frase.','Świecy. Moja skończyła się w połowie zdania.'],
  ['@l','luis','Las once. La puerta, cerrada. Dibujado.','Jedenasta. Drzwi zamknięte. Narysowane.','>',{obraz:zegary(l,'once')}]],
 dos:l=>[['duende','A las dos pasó una capa por la plaza. Olía a miel y a humo.','O drugiej przez plac przeszła peleryna. Pachniała miodem i dymem.',[
   ['¿Una capa sola?','Sama peleryna?'],['A las dos, una capa.','O drugiej, peleryna.','l']]],
  ['duende','Con alguien dentro, supongo. No le vi la cara.','Pewnie z kimś w środku. Twarzy nie widziałem.'],
  ['@l','luis','Las doce. Ya está dibujado.','Dwunasta. Już narysowane.',[['No, a las dos.','Nie, o drugiej.','m'],['Dos: una y una.','Dwa: jeden i jeden.','ok'],['Dos horas después de medianoche.','Dwie godziny po północy.','ok']],{obraz:zegary(l,'dos',12)}],
  ['@m','luis','Eso he dicho: las doce.','Przecież mówię: dwunasta.',[['Dos: una y una.','Dwa: jeden i jeden.','ok'],['Dos horas después de medianoche.','Dwie godziny po północy.','ok'],['Mira mis dedos: uno, dos.','Popatrz na moje palce: raz, dwa.','ok']],{obraz:zegary(l,'dos',12)}],
  ['@ok','luis','¡Ah, las dos! «Dos» y «doce»… Con el viento se parecen mucho.','A, druga! „Dos” i „doce”… Kiedy wieje, brzmią prawie tak samo.','>',{obraz:zegary(l,'dos')}]],
 tres:l=>[['paco','A las tres encendí el horno. El Zorro se lavaba las manos, llenas de arena. Y el faro daba vueltas.','O trzeciej rozpaliłem piec. Zorro mył łapy, całe w piasku. A latarnia się kręciła.',[
   ['¿De qué color era la arena?','Jakiego koloru był ten piasek?'],['A las tres, el faro ya daba vueltas.','O trzeciej latarnia już się kręciła.','l']]],
  ['ladron','Gris, Paco. Era arena gris, del camino. La blanca no la he tocado nunca.','Szary, Paco. To był szary piasek, z drogi. Białego nigdy nie dotykałem.'],
  ['@l','luis','Las trece. … Qué hora tan rara.','Trzynasta. … Jaka dziwna godzina.',[['No, a las tres.','Nie, o trzeciej.','m'],['Tres: una, dos y tres.','Trzy: raz, dwa, trzy.','m']],{obraz:zegary(l,'tres',13)}],
  ['@m','luis','Espera. … Ponte aquí, de este lado. ¿Cómo has dicho?','Zaczekaj. … Stań tutaj, z tej strony. Jeszcze raz?',[['A las tres.','O trzeciej.','ok'],['Las tres: una, dos y tres.','Trzecia: raz, dwa, trzy.','ok']],{obraz:zegary(l,'tres',13)}],
  ['@ok','luis','Las tres. Ahora sí.','Trzecia. Teraz słychać.','>',{obraz:zegary(l,'tres')}]]};
const UCHO=[
 [null,'Luis borra el trece con la manga y baja la voz. Los demás miran la fuente.','Luis ściera trzynastkę rękawem i ścisza głos. Reszta patrzy na fontannę.'],
 ['luis','Doce por dos, trece por tres. … No oigo bien por la izquierda. No se lo digo a mis alumnos: un maestro lo oye todo.','Dwanaście zamiast dwóch, trzynaście zamiast trzech. … Lewym uchem słabo słyszę. Nie mówię tego uczniom: nauczyciel słyszy wszystko.',[
  ['Díselo a tus alumnos. Te van a ayudar.','Powiedz to uczniom. Pomogą ci.','t',{w:{oido:'todos'},dec:1}],['Me pongo siempre de este lado.','Zawsze będę stawać z tej strony.','l',{w:{oido:'lado'},dec:1,l:{luis:1}}],['Come más zanahorias.','Jedz więcej marchewek.','?']]],
 ['@t','luis','¿Decírselo? … Entonces voy a tener que levantar la mano yo.','Powiedzieć im? … To teraz ja będę musiał podnosić rękę.','f'],
 ['@l','luis','Si te pones siempre ahí, ya no es un secreto: es una costumbre.','Jeśli zawsze staniesz z tej strony, to już nie sekret. To zwyczaj.'],
 ['@f','luis','Aquella noche conté los golpes de la torre: trece. Todos dijeron que eran doce, y yo pensé: «Es mi oído».','Tamtej nocy liczyłem uderzenia z wieży: trzynaście. Wszyscy mówili, że dwanaście, a ja pomyślałem: „To moje ucho”.','>']];
const OSKARZENI={
 luz:[['luis','Luz. … Nadie ha dicho su nombre en voz alta hasta ahora.','Luz. … Do tej pory nikt nie wymówił na głos jej imienia.'],['luis','Esta noche espera delante del faro, y mira desde lejos. A quien sube solo no se le corta el paso.','Poczekaj dziś wieczorem przed latarnią i patrz z daleka. Komuś, kto idzie tam bez nikogo, nie zagradza się drogi.','>']],
 ladron:[['ladron','Claro. El Zorro. Siempre el Zorro. … Esta noche voy yo también, y me siento a tu lado. Así me ves las manos.','Jasne. Zorro. Zawsze Zorro. … Dziś wieczorem też tam pójdę i stanę obok ciebie. Będziesz widzieć moje łapy.','>',{l:{ladron:-1}}]],
 paco:[['paco','¿Yo? ¿Setenta y ocho escalones con esta barriga? Esta noche espero contigo delante del faro, y ya me dirás.','Ja? Siedemdziesiąt osiem stopni z takim brzuchem? Dziś wieczorem poczekam z tobą przed latarnią i wtedy pogadamy.','>']],
 ines:[['ines','A esa hora yo contaba sobres. Esta noche voy contigo: quiero saber quién no me abre la puerta.','O tej porze liczyłam koperty. Dziś wieczorem idę z tobą: chcę wiedzieć, kto mi nie otwiera drzwi.','>']],
 duende:[['duende','Se hacía así: primero se mira y después se dice un nombre. Esta noche miro contigo.','Robiło się tak: najpierw się patrzy, a dopiero potem mówi się imię. Dziś wieczorem popatrzę z tobą.','>']]};
const OBOK={ladron:['Te veo a ti mirándome las manos. Aquí siguen, las dos.','Widzę, jak patrzysz na moje łapy. Obie są na miejscu.'],paco:['Veo estrellas. Todas me parecen rosquillas.','Widzę gwiazdy. Wszystkie przypominają mi obwarzanki.'],ines:['Todavía nada. Habla bajo, que el viento lo reparte todo.','Jeszcze nic. Mów cicho, bo wiatr wszystko roznosi.'],duende:['Se hacía así: callar y mirar.','Robiło się tak: siedzieć cicho i patrzeć.']},
 OBOK2={ladron:['Una luz pequeña que sube. … Y yo estoy aquí. Dilo mañana, por favor. En voz alta.','Małe światło idzie w górę. … A ja stoję tutaj. Powiedz to jutro, proszę. Na głos.'],paco:['¡Sube! Y no soy yo. Qué descanso para mis rodillas.','Idzie w górę! I to nie ja. Co za ulga dla moich kolan.'],ines:['Ahí está quien no me abría la puerta. Claro: no estaba.','To ta osoba, która mi nie otwierała. No jasne: nie było jej w domu.'],duende:['Ya hemos mirado. Ahora se puede decir un nombre.','Popatrzyliśmy. Teraz można powiedzieć imię.']};
const VELAS=[[
 ['luz','Un tarro, una vela y una voz. Quien enciende una luz tiene que decir por quién. Si no, se apaga.','Słoik, świeca i głos. Kto zapala światło, musi powiedzieć, za kogo ono jest. Inaczej gaśnie.'],
 ['luis','Esta la traigo yo. Es por mis alumnos. … Lo he dicho muy bajo. Dilo tú.','Tę przynoszę ja. Jest za moich uczniów. … Za cicho to powiedziałem. Powiedz ty.',[['Por tus alumnos.','Za twoich uczniów.','ok'],['Por mis alumnos.','Za moich uczniów.','mal']]],
 ['@mal','luis','¿Tus alumnos? ¿Desde cuándo das clase? … Hasta la llama se ha reído.','Twoich? A od kiedy uczysz w szkole? … Nawet płomień się zaśmiał.',[['Por tus alumnos.','Za twoich uczniów.','ok'],['Perdón. Son tuyos: por tus alumnos.','Przepraszam. Są twoi: za twoich uczniów.','ok']]],
 ['@ok','luz','Ahora sí. La llama se ha puesto derecha.','No właśnie. Płomień stanął prosto.',[['¿Por qué por ellos?','Dlaczego za nich?'],['¿Y la segunda vela?','A druga świeca?','s']]],
 ['luis','Porque aquella noche les dije que todo iba bien. Y un maestro no puede decir eso sin mirar por la ventana.','Bo tamtej nocy powiedziałem im, że wszystko jest w porządku. A nauczyciel nie może tak mówić, jeśli nie spojrzy w okno.'],
 ['@s','luz','Ven detrás de mí. La segunda va donde se acaba el pueblo y el camino empieza a bajar.','Chodź za mną. Druga stanie tam, gdzie kończy się wieś i droga zaczyna schodzić w dół.','>']],[
 ['pedro','Buenas noches. Esta es por mi hija, por mi Montse, que está lejos. … Se me traba la lengua. ¿Lo dices tú?','Dobry wieczór. Ta jest za moją córkę, za moją Montse, która jest daleko. … Język mi się plącze. Powiesz to za mnie?',[['Por tu hija.','Za twoją córkę.','ok'],['Por mi hija.','Za moją córkę.','mal']]],
 ['@mal','pedro','¿Tu hija también? Entonces tenemos que hablar tú y yo.','Twoja córka też? To musimy ze sobą porozmawiać.',[['Por tu hija, Pedro.','Za twoją córkę, Pedro.','ok'],['No, no: por tu hija.','Nie, nie: za twoją córkę.','ok']]],
 ['@ok','pedro','Por mi hija, sí. … Mira, ni se mueve. Y eso que aquí sopla.','Za moją córkę, tak. … Zobacz, nawet nie drgnie. A przecież tu wieje.',[['¿Se ve desde el mar?','Widać ją z morza?'],['¿Y la tercera vela?','A trzecia świeca?','s']]],
 ['pedro','Desde el mar se ve todo lo que está encendido. Lo que está apagado, no.','Z morza widać wszystko, co się świeci. Tego, co zgasło, nie widać.'],
 ['@s','luz','Queda una. Va donde la madera ya no tiene tierra debajo.','Została jedna. Stanie tam, gdzie pod deskami nie ma już ziemi.','>']],[
 ['luz','Esta es mía. Es por ella.','Ta jest moja. Jest za nią.',[['Por ella.','Za nią.','ok'],['¿Por quién?','Za kogo?','q']]],
 ['@q','luz','Por la que se fue en una noche como esta y miró atrás, buscando luces.','Za tę, która odpłynęła w taką noc jak ta i obejrzała się, szukając świateł.',[['Por ella.','Za nią.','ok'],['Por la que miró atrás.','Za tę, która się obejrzała.','ok']]],
 ['@ok','luis','Por ella.','Za nią.'],
 ['luz','Tres velas y tres voces. Desde el agua parecen un camino.','Trzy świece i trzy głosy. Od strony wody wyglądają jak droga.'],
 ['luis','Quédate, por favor. A medianoche quiero contar una cosa, y no me fío de mi oído.','Zostań, proszę. O północy chcę coś policzyć, a swojemu uchu nie ufam.','>']]];
const DOKAD=[null,[['Donde se acaba el pueblo y el camino empieza a bajar. Hay una grúa cerca.','Tam, gdzie kończy się wieś i droga zaczyna schodzić w dół. Blisko stoi dźwig.'],['Al borde del acantilado, encima del puerto.','Na skraj klifu, nad portem.']],[['Donde la madera ya no tiene tierra debajo.','Tam, gdzie pod deskami nie ma już ziemi.'],['Al final del muelle, donde solo queda agua.','Na koniec mola, gdzie zostaje już tylko woda.']]];
const WZOR={vuelve:'lc',quien:'llc',aqui:'clclc'},SYL={vuelve:['VUEL','ve'],quien:['QUIÉN','E','res'],aqui:['a','QUÍ','es','TA','mos']},ODZEW={vuelve:'clc',quien:'lc',aqui:'cl'},CO_M={vuelve:['Vuelve.','Wróć.'],quien:['¿Quién eres?','Kim jesteś?'],aqui:['Aquí estamos.','Jesteśmy tutaj.']};

export const EL_FARO=()=>({id:ID,kto:'mar',po:['carta'],t:['¿Quién enciende el faro?','Kto zapala latarnię?'],wola:['El faro se enciende solo. A mí no me mires.','Latarnia zapala się sama. To nie moja sprawka.'],nag:100,et:[
 {c:['Marina dice que el faro se enciende solo. Pregúntale qué pasa por la noche.','Marina mówi, że latarnia zapala się sama. Zapytaj, co się tam dzieje w nocy.'],kto:'mar',p:['¿Quién enciende el faro?','Kto zapala latarnię?'],r:[
  ['mar','Unas noches, yo. Otras noches, nadie. Me quedo abajo, en casa, y a las nueve la luz da vueltas igual.','Jednej nocy ja. Innej nikt. Zostaję na dole, w chacie, a o dziewiątej światło i tak się kręci.',[
   ['¿Y quién tiene la llave?','A kto ma klucz?','b'],['¿No te da miedo?','Nie boisz się?','a'],['Será una gaviota con cerillas.','To pewnie mewa z zapałkami.','h']]],
  ['@h','mar','Las gaviotas no suben escaleras. Se quejan mucho, pero no suben.','Mewy nie chodzą po schodach. Dużo narzekają, ale po schodach nie chodzą.','b'],
  ['@a','mar','Miedo, no. Es peor: me gusta. Duermo mejor cuando lo enciende otra persona.','Strach to nie jest. Gorzej: podoba mi się to. Lepiej śpię, kiedy zapala ją ktoś inny.'],
  ['@b','mar','Hay una sola llave, y duerme conmigo, colgada del cuello. Nadie la ha tocado.','Klucz jest tylko jeden i śpi ze mną, na szyi. Nikt go nie ruszał.',[['¿Y por la mañana?','A rano?'],['¿Falta algo arriba?','Czy na górze czegoś brakuje?']]],
  ['mar','Por la mañana la lámpara está caliente y falta petróleo. Nunca falta dinero, ni comida, ni una silla. Solo petróleo.','Rano lampa jest ciepła i ubywa nafty. Nigdy nie brakuje pieniędzy, jedzenia ani krzesła. Tylko nafty.'],
  ['mar','Toma la llave. Estas noches no subo: mira tú. Quien sube setenta y ocho escalones siempre deja algo.','Weź klucz. W te noce nie wchodzę na górę: sprawdź ty. Kto wspina się po siedemdziesięciu ośmiu stopniach, zawsze coś zostawi.',[['Voy a buscar huellas.','Poszukam śladów.','>'],['Ahora no puedo.','Teraz nie mogę.','x']]]]},
 {c:['Abre el faro con la llave de Marina y busca tres huellas, desde el primer escalón hasta la lámpara.','Otwórz latarnię kluczem Mariny i znajdź trzy ślady, od pierwszego stopnia aż do lampy.'],rz:()=>[
  {r:'arenablanca',id:'arenaF',...naStopien(0,.45),wn:'faro',es:'la arena',pl:'piasek',czyn:'Tócala',R:.34,wys:.03,n:[[null,'En el primer escalón hay arena. Es blanca y muy limpia, sin conchas.','Na pierwszym stopniu leży piasek. Jest biały i bardzo czysty, bez muszelek.',[['La arena del puerto es más oscura.','Piasek w porcie jest ciemniejszy.','>'],['Viene de la playa.','To z plaży.','p']]],['@p',null,'La de la playa tiene conchas rotas. Esta la ha lavado alguien.','Ten z plaży jest pełen pokruszonych muszli. Ten ktoś wypłukał.','>']]},
  {r:'gotascera',id:'ceraF',...naStopien(25,.55),wn:'faro',es:'la cera',pl:'wosk',czyn:'Tócala',R:.34,wys:.03,n:[[null,'En el escalón hay gotas de cera. Todavía están blandas: el dedo deja una marca.','Na stopniu są krople wosku. Jeszcze miękkie: palec zostawia ślad.',[['Alguien subió anoche con una vela.','Ktoś wchodził tu wczoraj w nocy ze świecą.','>'],['Huele a miel.','Pachnie miodem.','m']]],['@m',null,'Sí: a miel y a humo. El petróleo de Marina huele de otra manera.','Tak: miodem i dymem. Nafta Mariny pachnie inaczej.','>']]},
  {r:'mediacerilla',id:'cerillaF',...naKolumnie(.9),es:'la cerilla',pl:'zapałka',czyn:'Cógela',R:.26,wys:.02,n:[[null,'Junto a la lámpara hay media cerilla. Alguien la cortó a lo largo: de una sacó dos.','Obok lampy leży pół zapałki. Ktoś rozciął ją wzdłuż: z jednej zrobił dwie.',[['Alguien gasta muy poco.','Ktoś bardzo oszczędza.','>'],['¿Quién corta una cerilla?','Kto przecina zapałkę?','q']]],['@q',null,'Alguien que enciende muchas cosas cada día.','Ktoś, kto codziennie zapala wiele rzeczy.','>']]}]},
 {gdy:c=>!c.w.visto,c:c=>c.m.zb?['Pregunta a la gente en la plaza, al lado de la fuente: ¿a qué hora vieron algo?','Zapytaj ludzi na placu, przy fontannie, o której coś widzieli.']:['Alguien sube al faro de noche. Pregunta a Luis quién ha visto algo, y a qué hora.','Ktoś chodzi nocą na latarnię. Zapytaj Luisa, kto i o której coś widział.'],sc:'horas',h:[12.5,20.3]},
 {gdy:c=>!c.w.visto,c:['Dile a Luis quién sube al faro, y a qué hora.','Powiedz Luisowi, kto wchodzi na latarnię i o której.'],sc:'acusa',h:[8,21]},
 {gdy:c=>!c.w.visto,c:['Esta noche, desde las ocho y media, espera delante del faro y mira la puerta.','Dziś wieczorem, od wpół do dziewiątej, poczekaj przed latarnią i patrz na drzwi.'],sc:'guardia',h:[20.5,4]},
 {c:['Arriba hay alguien. Entra en el faro y sube hasta la lámpara.','Na górze ktoś jest. Wejdź do latarni i idź aż do lampy.'],sc:'arriba',kto:'luz',h:[20.5,3.5],npc:()=>({luz:GORA()}),p:['¿Por qué enciendes el faro?','Dlaczego zapalasz latarnię?'],r:[
  ['luz','Sabía que alguien iba a subir. Los escalones cuentan quién viene, y los tuyos venían con curiosidad.','Było wiadomo, że ktoś w końcu wejdzie. Stopnie mówią, kto idzie, a twoje kroki były ciekawskie.',[
   ['Marina tiene la única llave.','Marina ma jedyny klucz.','ll'],['¿Por qué tú, y no Marina?','Dlaczego ty, a nie Marina?','q'],['¿Esto es una fiesta?','To jest przyjęcie?','?']]],
  ['@ll','luz','Hay dos. La otra me la dio quien pintó esa puerta de azul. Me dijo: «Por si un día hace falta».','Są dwa. Drugi dostałam od osoby, która pomalowała te drzwi na niebiesko. Usłyszałam: „Na wypadek, gdyby kiedyś był potrzebny”.',[['¿Cómo se llama?','Jak ma na imię?','n'],['¿Y hace falta?','A jest potrzebny?','q']]],
  ['@n','luz','Su nombre te lo tiene que decir el pueblo, no yo.','To imię musi ci powiedzieć wieś, nie ja.'],
  ['@q','luz','Aquella noche prometimos una luz en cada ventana, hasta la mañana. A medianoche Luis contó once. A las tres solo quedaba la mía.','Tamtej nocy obiecaliśmy światło w każdym oknie, aż do rana. O północy Luis naliczył jedenaście. O trzeciej została tylko moja świeca.',[['¿Quién apagó las otras?','Kto zgasił pozostałe?'],['¿Y la tuya?','A twoja?','t']]],
  ['luz','El miedo. El viento gritaba, y la gente cerró las ventanas.','Strach. Wiatr krzyczał i ludzie pozamykali okna.',[['¿Y la tuya?','A twoja?'],['Tú no tuviste miedo.','Ty się nie bałaś.']]],
  ['@t','luz','La mía se quedó sola. A las cuatro pensé: «Una luz sola no es una luz, es una queja». No la apagó el viento. La soplé yo.','Moja została sama. O czwartej pomyślałam: „Jedno światło to nie światło, tylko skarga”. To nie wiatr je zgasił. To ja dmuchnęłam.'],
  ['luz','Desde entonces, algunas noches, enciendo la más grande que hay. Con petróleo justo para llegar a la mañana.','Od tamtej pory w niektóre noce zapalam największe światło, jakie tu mamy. Nafty wystarcza akurat do rana.',[['¿Marina no sabe nada?','Marina nic nie wie?','m'],['Entonces ya no es una queja.','Czyli to już nie jest skarga.','p']]],
  ['@m','luz','Marina sabe que no pregunta. Es una manera de saber.','Marina wie, że nie pyta. To też jest jakaś wiedza.','p'],
  ['@p','luz','Una luz sola sigue siendo una queja. Mañana, a las nueve, ven al mirador. Voy a encender tres velas, y para eso necesito una voz.','Jedno światło to wciąż skarga. Jutro o dziewiątej przyjdź na taras widokowy. Zapalę trzy świece, a do tego potrzebny mi głos.',[['Voy a ir.','Przyjdę.','>'],['¿Por qué una voz?','Po co głos?','v']]],
  ['@v','luz','Las letras se van. Las voces, no. Una vela sin nombre se apaga con cualquier viento.','Litery odchodzą. Głosy nie. Świecę bez imienia gasi byle wiatr.','>']]},
 {c:c=>[['Maga Luz te espera en el mirador con tres velas.','Maga Luz czeka na tarasie widokowym z trzema świecami.'],['La segunda vela va donde se acaba el pueblo y el camino empieza a bajar.','Druga świeca ma stanąć tam, gdzie kończy się wieś i droga zaczyna schodzić w dół.'],['La tercera vela va donde la madera ya no tiene tierra debajo.','Trzecia świeca ma stanąć tam, gdzie pod deskami nie ma już ziemi.']][min(2,c.m.n||0)],jutro:'noc',sc:'velas',h:[20.5,23.9]},
 {c:['A medianoche, al final del muelle, cuenta los golpes con Luis.','O północy, na końcu mola, policz uderzenia razem z Luisem.'],sc:'trece',h:[0,3.5]},
 {c:['Una luz contesta desde el mar. Dile a Marina quién enciende el faro… o no se lo digas.','Z morza odpowiada światło. Powiedz Marinie, kto zapala latarnię… albo nie mów.'],kto:'mar',h:[20.5,5],npc:MOLO,p:['Marina, mira esa luz.','Marina, zobacz to światło.'],r:[
  ['mar','Toda esta gente en mi muelle, de noche, y nadie ha comprado nada. … ¿Ya sabes quién enciende el faro?','Tyle osób nocą na moim molo i nikt niczego nie kupił. … Wiesz już, kto zapala latarnię?',[
   ['Sí. Es Luz.','Tak. To Luz.','d',{w:{mar:'dicho'},dec:1}],['Que te lo diga ella.','Niech sama ci to powie.','e',{w:{mar:'ella'},dec:1,l:{luz:1}}],['Se enciende solo.','Zapala się sama.','s',{w:{mar:'secreto'},dec:1}]]],
  ['@d','mar','Luz. … Ya olía yo a miel ahí arriba. Preferí dormir bien.','Luz. … Czułam tam na górze miód. Wolałam spokojnie spać.'],
  ['luz','Y yo preferí no bajar a decírtelo. Estamos en paz.','A ja wolałam nie schodzić i ci nie mówić. Jesteśmy kwita.','f'],
  ['@e','luz','Soy yo, Marina. Desde aquella noche.','To ja, Marina. Od tamtej nocy.'],
  ['mar','Mi nariz ya lo sabía: el faro huele a miel. … A partir de hoy, la puerta se queda abierta.','Mój nos już to wiedział: latarnia pachnie miodem. … Od dzisiaj drzwi zostają otwarte.','f'],
  ['@s','mar','Solo. Claro. Y la cera de la escalera también sube sola.','Sama. Jasne. A wosk po schodach też sam wchodzi.'],
  ['mar','Hay preguntas que duermen mejor sin respuesta. Quédate la llave.','Są pytania, które lepiej śpią bez odpowiedzi. Zatrzymaj klucz.'],
  ['@f','luz','Esa luz del mar todavía espera. Sube conmigo al faro: hay que contestar.','To światło na morzu wciąż czeka. Chodź ze mną na latarnię, trzeba odpowiedzieć.','>']]},
 {c:['Sube al faro con Maga Luz y elige qué contestar.','Wejdź z Magą Luz na latarnię i wybierz odpowiedź.'],sc:'arriba',kto:'luz',h:[20.5,5],npc:()=>({luz:GORA(),mar:DOL()}),p:['¿Cómo contesta un faro?','Jak odpowiada latarnia?'],r:[
  ['luz','La luz no sabe letras. Solo sabe dos cosas: larga y corta. Como la voz.','Światło nie zna liter. Zna tylko dwie rzeczy: długo i krótko. Tak jak głos.'],
  ['luz','«Casa»: larga, corta. «Café»: corta, larga. Ahora mira el mar. ¿Cómo empieza?','„Casa”: długo, krótko. „Café”: krótko, długo. A teraz spójrz na morze. Jak się zaczyna?',[['Corta.','Krótko.','b'],['Larga.','Długo.','m']],{obraz:'luz:cl',patrz:naMorze}],
  ['@m','luz','Míralo otra vez: primero parpadea, y después se queda.','Popatrz jeszcze raz: najpierw mrugnie, a potem zostaje.',[['Primero corta, después larga.','Najpierw krótko, potem długo.','b'],['Corta.','Krótko.','b']]],
  ['@b','luz','Corta y larga. Como «aquí». Alguien dice «aquí».','Krótko i długo. Jak „aquí”. Ktoś mówi: „tutaj”.'],
  ['luz','¿Y qué le contesta el pueblo?','A co mu odpowie wieś?',[['Vuelve.','Wróć.','>',{w:{palabra:'vuelve'},dec:1}],['¿Quién eres?','Kim jesteś?','>',{w:{palabra:'quien'},dec:1}],['Aquí estamos.','Jesteśmy tutaj.','>',{w:{palabra:'aqui'},dec:1}]]]]},
 {c:c=>[`Di «${CO_M[c.w.palabra][0].replace(/\.$/,'')}» con la luz del faro: larga o corta, sílaba a sílaba.`,`Powiedz światłem latarni „${CO_M[c.w.palabra][1].replace(/\.$/,'')}”: długo albo krótko, sylaba po sylabie.`],sc:'senal',h:[20.5,5]},
 {c:['La noche siguiente, ve al mirador. Luis quiere contarte algo.','Następnego wieczoru idź na taras widokowy. Luis chce ci coś opowiedzieć.'],jutro:'noc',h:[20,22.8],scena:[0,-28.6,3.4],npc:c=>({luis:stan([1.35,-30.2],[.2,-28.2],c.w.oido==='todos'?{zaj:OYE}:{}),luz:stan([-1.25,-30.3],[-.1,-28.2]),...(c.w.mar!=='secreto'?{mar:stan([-2.5,-29.3],[0,-28.4])}:{})}),r:c=>[
  ['luis','¿Eran trece?','Było ich trzynaście?',[['Eran trece.','Było ich trzynaście.'],['Trece. Los contamos juntos.','Trzynaście. Liczyliśmy razem.']]],
  c.w.toc==='viento'?['luis','Entonces hasta el viento sabe contar. Mejor que yo.','Czyli nawet wiatr umie liczyć. Lepiej ode mnie.']:['luis','Entonces el error no era un error. Era una visita.','Czyli to nie była pomyłka. Ktoś do nas przypłynął.'],
  ...(c.w.oido==='todos'?[['luis','Se lo he dicho a mis alumnos. Ahora hablan de uno en uno, y Nico me ha hecho esto: una trompeta de papel, para oír.','Powiedziałem to uczniom. Teraz mówią po kolei, a Nico zrobił mi to: trąbkę z papieru, do słuchania.',[['¿Y funciona?','I działa?'],['Te queda muy bien.','Pasuje ci.']]],['luis','Oigo el mar, las ranas y a Nico riéndose. Funciona.','Słyszę morze, żaby i śmiech Nico. Działa.']]:c.w.oido==='lado'?[['luis','Gracias por ponerte de este lado. Los demás también se ponen aquí, y nadie me ha preguntado nada.','Dziękuję, że stajesz z tej strony. Inni też tu stają i nikt o nic nie zapytał.']]:[]),
  {vuelve:['luz','Le dijimos «vuelve». Una palabra muy corta para un viaje tan largo.','Powiedzieliśmy: „wróć”. Bardzo krótkie słowo na tak długą drogę.'],quien:['luz','Le preguntamos quién es, y casi contesta. Eso ya es mucho.','Zapytaliśmy, kim jest, i prawie padła odpowiedź. To już dużo.'],aqui:['luz','Le dijimos «aquí estamos». Es justo lo que no dijimos aquella noche.','Powiedzieliśmy: „jesteśmy tutaj”. Właśnie tego zabrakło tamtej nocy.']}[c.w.palabra],
  c.w.mar==='secreto'?['luz','Marina ha dejado dos cerillas enteras al lado de la lámpara. No ha dicho nada. Yo tampoco.','Marina zostawiła obok lampy dwie całe zapałki. Nic nie powiedziała. Ja też nie.']:c.w.mar==='ella'?['mar','La puerta del faro se queda abierta. Y yo duermo mejor: ahora sé a quién darle las gracias.','Drzwi latarni zostają otwarte. A ja śpię lepiej: teraz wiem, komu dziękować.']:['mar','Unas noches sube ella y otras noches subo yo. Y las gaviotas se quejan igual.','Jednej nocy wchodzi ona, innej ja. A mewy narzekają tak samo.'],
  [null,'Esta noche, sobre el mar, hay tres luces pequeñas y una grande. Ninguna está sola.','Dziś wieczorem nad morzem świecą trzy małe światła i jedno wielkie. Żadne nie jest samo.','>']]}],
 /* rzeczy, które stoją niezależnie od etapu */
 zaw:c=>swiece(c),slad:c=>swiece(c),
 kon:c=>[['Algunas noches es Maga Luz quien enciende el faro. Y desde ahora hay tres velas más para quien mire desde el mar.','W niektóre noce latarnię zapala Maga Luz. A od teraz dla tych, którzy patrzą z morza, świecą jeszcze trzy świece.'],
  c.w.mar==='secreto'?['Marina no sabe quién sube. O sabe que no quiere saberlo.','Marina nie wie, kto wchodzi na górę. Albo wie, że nie chce wiedzieć.']:c.w.toc==='viento'?['Aquella noche la torre dio doce golpes. Después solo sonó el viento.','Tamtej nocy wieża wybiła dwanaście uderzeń. Potem słychać było tylko wiatr.']:['Aquella noche la torre dio doce golpes. Después sonó otro, de madera.','Tamtej nocy wieża wybiła dwanaście uderzeń. Potem było jeszcze jedno, drewniane.']],
 zez:()=>({h:'4:00',kto:'Luz',es:'Quedaba una vela: la mía. No la apagó el viento. La soplé yo.',pl:'Została jedna świeca: moja. To nie wiatr ją zgasił. To ja dmuchnęłam.'}),
 karta:c=>c.w.toc==='viento'?{es:'Esa noche solo sonó el viento.',pl:'Tamtej nocy słychać było tylko wiatr.',pr:0}:{es:'Esa noche una barca tocó el muelle. Nadie bajó a mirar.',pl:'Tamtej nocy do mola dobiła łódź. Nikt nie zszedł zobaczyć.',pr:1},
 plotka:c=>c.w.mar==='secreto'?{kto:'paco',es:'Dicen que el faro se enciende solo. ¿Tú qué piensas?',pl:'Mówią, że latarnia zapala się sama. Co o tym myślisz?',tak:['Lo enciende Luz.','Zapala ją Luz.',['Ya decía yo. De noche pasa por aquí un olor a miel que no es de mis bollos.','Tak myślałem. Nocą przechodzi tędy zapach miodu, i to nie od moich bułek.']],brnie:['Las gaviotas han aprendido.','Mewy się nauczyły.',['Pues que aprendan también a barrer.','To niech się nauczą też zamiatać.']]}:null,
 noc:c=>{const e=c.z.e,h=c.h,wn=h<12;if(e>=1&&e<=3){const q=E_?.G.npc.luz,w=q&&hypot(q.x-FARO.x,q.z-FARO.z)<14;/* kiedy ktoś czeka pod latarnią, nie przyjdzie */return !E_||w||!blisko(E_,FARO.x,FARO.z,42)?{luz:nocna(GORA(),[19.9,1])}:{}}
  if(e===7){const m=MOLO();return Object.fromEntries(Object.entries(m).map(([i,p])=>[i,nocna(p,[20.5,3.5])]))}return e===10?{luz:nocna(GORA(),[20.5,5]),mar:nocna(DOL(),[20.5,5])}:{}},
 stoi:c=>{if(samoSwieci(nocLatarni(c.h,c.dz)))return{luz:nocna(GORA(),[19.9,1])};const s=SWIECE[0],d=c.dz-c.z.dz;if(d<1)return null;return{luz:stan(s.luz,s.s,{h:[20.2,20.8],zaj:PALI}),...(d%2?{luis:stan(s.p,[.1,-40],{h:[20.3,21],...(c.w.oido==='todos'?{zaj:OYE}:{})})}:{})}},
 potem:c=>({mar:{dicho:['Esta semana, dos noches para Luz y cinco para mí. Duermo como una foca.','W tym tygodniu dwie noce dla Luz i pięć dla mnie. Śpię jak foka.'],ella:['Luz me ha dejado un tarro de miel arriba. Dice que es para la lámpara. La lámpara no come miel.','Luz zostawiła mi na górze słoik miodu. Mówi, że to dla lampy. Lampa nie je miodu.'],secreto:['Anoche el faro se encendió solo otra vez. Qué faro tan educado: siempre cierra la puerta.','W nocy latarnia znowu zapaliła się sama. Taka dobrze wychowana: zawsze zamyka za sobą drzwi.']}[c.w.mar],
  luz:['Una luz sola es una queja. Cuatro ya son una conversación.','Jedno światło to skarga. Cztery to już rozmowa.'],
  luis:c.w.oido==='todos'?['Hoy Trini me ha hablado por la trompeta. Quería saber si había alguien dentro.','Trini mówiła dziś do mnie przez trąbkę. Chciała wiedzieć, czy ktoś jest w środku.']:c.w.oido==='lado'?['Cuando no oigo, digo: «Por este lado». Son tres palabras, y no duelen.','Kiedy nie słyszę, mówię: „Z tej strony”. To trzy słowa i wcale nie bolą.']:null,
  ladron:c.w.acus==='ladron'?['¿Quieres verme las manos? Hoy están limpias. Mira.','Chcesz zobaczyć moje łapy? Dziś są czyste. Proszę.']:['Desde la torre se ve el faro. Algunas noches parpadea, como si guiñara un ojo.','Z wieży widać latarnię. Czasem w nocy mruga, jakby puszczała oko.']}),
 tykA:(E,c)=>{start(E);noca(E,c)},zyje:(E,c)=>{start(E);zmiana(E,c)}});
const nocna=(p,h)=>[p[0],p[1],p[2],{...p[3],h}];

/* ---------- świece w słoikach ---------- */
/* 0: jeszcze jej nie ma, 1: stoi zgaszona, 2: pali się */
function swieca(c,i){if(c.z.kon||c.z.e>6)return ciemno(c.h)?2:1;if(c.z.e<6)return 0;const n=c.m.n||0;if(i<n)return ciemno(c.h)?2:1;if(i>n||!E_)return 0;const q=E_.G.npc.luz,s=SWIECE[i];return q&&!q.tr&&hypot(q.x-s.luz[0],q.z-s.luz[1])<1?1:0}
const swiece=c=>[...SWIECE.map((s,i)=>{const w=swieca(c,i);return w?{r:'tarro'+(w-1),x:s.s[0],z:s.s[1],...(s.y===undefined?{}:{y:s.y}),k:i*1.3,s:1.18}:null}),...(c.w.mar==='secreto'&&(c.z.kon||c.z.e>=11)?[{r:'doscerillas',...naKolumnie(.9)}]:[])].filter(Boolean);
let znak='';const zmiana=(E,c)=>{const z=SWIECE.map((_,i)=>swieca(c,i)).join('');if(z!==znak){znak=z;E.odswiez()}};

/* ---------- wspólne dla całego zadania ---------- */
let E_=null,morze=null,lat=null,lampaL=null;const mruga={od:-1,co:null,koniec:0};
/* wzór z długich i krótkich błysków: ile światła w chwili t (sekundy) */
const D=.55,L=1.5,PRZ=.55,dlug=w=>[...w].reduce((a,z)=>a+(z==='l'?L:D)+PRZ,0),blysk=(w,t)=>{for(const z of w){const d=z==='l'?L:D;if(t<0)return 0;if(t<d)return min(1,t/.10,(d-t)/.12);t-=d+PRZ}return 0};
function start(E){if(E_)return;E_=E;const S=()=>E.G.S(),z=()=>S()?.zad?.[ID];
  /* w które noce ktoś wchodzi sam: przez pierwsze etapy co noc, potem na razie wcale, a po zadaniu tak jak zawsze */
  GOSC.noc=n=>{const q=z();if(!q||q.kon)return null;return q.e<1?null:q.e<6?true:n<=nocLatarni(q.hE??20,q.dzE??-9)&&q.e===6};GOSC.kto=()=>{const q=z();return q&&(q.kon||q.e>=1)?'luz':null};GOSC.klucz=()=>{const q=z();return !!q&&(!!q.kon||q.e>=1)};
  GOSC.czeka=()=>{const q=z();return !!q&&!q.kon&&q.e>=1&&q.e<=4&&blisko(E,FARO.x,FARO.z,45)};
  /* światło latarenki, z którą idzie Luz, i trzech słoików */
  lampaL=Object.assign(V(0,-50,0),{dom:null,wsr:1,pali:()=>!!lat?.visible,moc0:2.2});X.lampy.push(lampaL);
  SWIECE.forEach((s,i)=>{const y=s.y??X.H(...s.s);X.lampy.push(Object.assign(V(s.s[0],y+.42,s.s[1]),{dom:null,wsr:1,mala:1,pali:()=>{const q=z();return !!q&&swieca(E.c({id:ID}),i)===2},moc0:2.4}))});
  E.klatka(dt=>klatka(E,dt,z));E.lapy(()=>niesie(E,z))}
/* Luz idzie nocą z latarenką w lewej łapie */
function niesie(E,z){const q=E.G.npc.luz,s=z(),h=E.G.S()?.h;if(!q?.b)return;const e=s?.kon?99:s?.e??-1,noc=h>=19.6||h<4.6,w=q.jest&&noc&&e>=1&&!naGorze(q)&&!q.iz&&(q.tr||[4,6,7,8].includes(e))&&!(q.zaj&&q.zaj!==PALI);if(!w){if(lat)lat.visible=false;return}
  if(!lat){lat=latarenka();X.scena.add(lat)}lat.visible=true;const hh=q.h||1.3,C=q.b.chw?.[0],k=.03*sin(performance.now()/420),p=V(.20*hh,.42*hh,.20*hh);if(C){C.p.set(p.x/q.s,p.y/q.s,p.z/q.s);C.w=1}q.b.m.updateMatrixWorld();lat.position.copy(q.b.m.localToWorld(p.clone().divideScalar(q.s)));lat.rotation.set(k,q.k,k*.6);const f=.92+.08*sin(performance.now()/90)*sin(performance.now()/57);lat.userData.blask.scale.setScalar(.62*f);lat.userData.blask.material.opacity=.85*f;lampaL.set(lat.position.x,lat.position.y-.05,lat.position.z)}
/* światło na morzu: od północy przy świecach, potem jako odpowiedź, a po zadaniu co trzecią noc */
function klatka(E,dt,z){const s=z(),S=E.G.S();if(!S)return;const t=performance.now()/1000,h=S.h;let moc=0;
  const e=s?.kon?99:s?.e??-1;if(e===7&&s.m.sw||e===8||e===9||e===10&&!s.m.i&&!s.m.odp)moc=blysk('cl',(t-mOd)%6);else if(e===10&&s.m.odp){if(odp.od<0)odp.od=t+2.2;moc=blysk(ODZEW[s.w.palabra],t-odp.od)}else if(e===99&&(h>=22||h<3.5)&&(nocLatarni(h,S.dz)-s.dz)%3===2)moc=blysk('cl',t%19);if(e!==10)odp.od=-1;
  if(!(h>=20||h<5.6))moc=0;if(moc>0||morze){morze??=swiatloMorza();morze.moc(moc,E.G.kam)}
  /* zasłona przed lampą: krótko albo długo */const fl=e===10?s.m.fl:null;if(fl&&fl.n!==mruga.co){mruga.co=fl.n;mruga.w=fl.w;mruga.od=t+.25}if(!fl)mruga.co=null;const daje=e===10&&s.m.on&&!s.m.kon2;GOSC.mig=daje?()=>max(.05,mruga.co?blysk(mruga.w,t-mruga.od):0):null;GOSC.kier=daje||e===10&&s.m.odp?atan2(NA_MORZU.x-FARO.x,NA_MORZU.z-FARO.z):null}
const odp={od:-1};
/* pierwsze etapy: kto czeka pod latarnią, ten niczego nie zobaczy; kto zastanie Luz na górze, od razu z nią rozmawia */
let myslN=-1;function noca(E,c){zmiana(E,c);const e=c.z.e,G=E.G;if(e<1||e>3)return;const n=nocLatarni(c.h,c.dz),q=G.npc.luz;
  if(naGorze(q)&&naGorze({...G.ja,tr:0})&&!G.otwarte()&&!G.ja.ap)return E.dalej({id:ID},e,{w:{visto:1}});
  if(c.h>21.5&&n!==myslN&&!G.otwarte()&&hypot(G.ja.x-FARO.x,G.ja.z-FARO.z)<38&&!(q&&hypot(q.x-FARO.x,q.z-FARO.z)<16)&&!G.S().faro?.on){myslN=n;G.doSiebie(['Esta noche la luz no viene. Quizá porque estoy aquí.','Dziś światło nie przychodzi. Może dlatego, że tu stoję.'])}}

/* ---------- sceny ---------- */
const zapros=E=>E.G.mow('luz','Arriba, al lado de la lámpara. Aquí abajo todas las luces parecen pequeñas.','Na górze, przy lampie. Tu, na dole, każde światło wydaje się małe.',[{es:'Vale.',pl:'Dobrze.',f(){}}],{hist:1});
const INNA_G=/\b(una|cuatro|cinco|seis|siete|nueve|diez|doce|medianoche|1|4|5|6|7|9|10|12)\b/;
/* światło, na które wszyscy patrzą; wzrok idzie na morze, a nie na rozmówcę */
/* kiedy ktoś pokazuje je palcem, mruganie zaczyna się od początku */
let mOd=0;const naMorze=()=>{mOd=performance.now()/1000+1.1;return MORZE_P};
const MORZE_P={x:NA_MORZU.x,y:NA_MORZU.y,z:NA_MORZU.z,h:0};
const obojeNaGorze=E=>naGorze(E.G.npc.luz)&&naGorze({...E.G.ja,tr:0});
export const SC_FARO={
/* rozmowa, która ma sens dopiero przy lampie: po drodze Luz tylko zaprasza na górę */
arriba(E,h,e,et){const pytaj=()=>obojeNaGorze(E)?E.rozmowa(h,e,E.war(et.r,E.c(h)),et.kto,k=>E.dalej(h,e,k)):zapros(E);
  return{npc:()=>E.war(et.npc,E.c(h)),opcje:id=>id===et.kto?[[et.p,pytaj]]:[],miejsce:()=>[FARO.x,FARO.z]}},
/* cztery osoby i cztery godziny: Luis rysuje zegary, a dwa razy słyszy nie to, co trzeba */
horas(E,h,e){const R=wspolne(E,h,'hr',[]),r=R.get,zb=()=>E.c(h).m.zb;let moje=0,byla='',sama=0;
  const napisz=()=>{E.G.zamknij();E.zmien(h,{zb:1})},zbierz=()=>E.G.mow('luis','De noche nadie ve nada. Eso dicen. … Pero si pregunto por una hora, hablan. Espérame en la plaza, al lado de la fuente: los llamo a todos.','Nocą nikt nic nie widzi. Tak mówią. … Ale kiedy pytam o godzinę, zaczynają mówić. Poczekaj na placu, przy fontannie. Zawołam wszystkich.',[{es:'Voy.',pl:'Idę.',hist:1,f:napisz}],{hist:1});
  const naM=()=>Object.entries(zebrani()).every(([i,m])=>{const q=E.G.npc[i];return !q||q.brak||hypot(q.x-m[0],q.z-m[1])<1.5});
  const swiadek=k=>{moje=1;const l=r();E.rozmowa(h,e,SWIADEK[k](l),null,()=>{const n=[...new Set([...r(),k])];byla=n.join();R.set(n);n.length>3?ucho():pokaz()})};
  const ucho=()=>{if(E.stan(h.id)?.e!==e)return E.koniec();moje=1;E.rozmowa(h,e,UCHO,'luis',k=>{moje=0;E.dalej(h,e,k)})};
  const slysz=(t,k)=>{if(!k)return false;for(const x of t){const w=E.parsuj(x,[KOLEJ.map(g=>[g,T_G[g][0],'',[...T_G[g][2].split(' ').slice(1),'las '+g]])]);if(w){E.G.przestan();if(r().includes(w[0]))pokaz(['Esa ya la he dibujado. ¿Otra hora?','Tę już mam narysowaną. Inna godzina?']);else swiadek(w[0]);return true}}
    if(t.some(x=>INNA_G.test(' '+x.toLowerCase()+' '))){E.G.przestan();pokaz(['A esa hora nadie vio nada. O nadie lo dice. ¿Y a otra hora?','O tej porze nikt nic nie widział. Albo nikt tego nie mówi. A o innej?']);return true}return false};
  const pokaz=w=>{moje=0;const l=r();byla=l.join();if(l.length>3)return ucho();E.trwam(h);const [es,pl]=w||(l.length?['Bien. ¿Y a qué otra hora?','Dobrze. A o jakiej jeszcze godzinie?']:['Cuatro personas y cuatro horas. Di una hora, y quien vio algo, que hable. Yo la dibujo.','Cztery osoby i cztery godziny. Podaj godzinę, a kto coś widział, niech mówi. Ja ją narysuję.']);
    E.G.mow('luis',es,pl,[...KOLEJ.filter(k=>!l.includes(k)).map(k=>({es:`¿Qué pasó ${T_G[k][0]}?`,pl:`Co się działo ${T_G[k][1]}?`,tem:[T_G[k][0],T_G[k][1],T_G[k][2]],hist:1,nieMow:1,f:()=>{E.G.naGlos(null,`¿Qué pasó ${T_G[k][0]}?`,`Co się działo ${T_G[k][1]}?`);swiadek(k)}})),{es:'Ahora no.',pl:'Nie teraz.',hist:1,nieMow:1,f:()=>{moje=0;E.koniec()}}],{hist:1,przed:tabliczka(KOLEJ.map(k=>l.includes(k)?GODZ[k]:null)),probuj:slysz,slowa:KOLEJ.map(k=>T_G[k][0])})};
  return{npc:()=>zb()?zebrani():null,opcje:id=>id==='luis'?[zb()?[['Vamos a apuntar las horas.','Spiszmy te godziny.'],()=>naM()?pokaz():E.G.mow('luis','Espera, que todavía falta gente.','Zaczekaj, jeszcze nie wszyscy są.',[{es:'Vale.',pl:'Dobrze.',f(){}}],{hist:1})]:[['¿Quién ha visto algo por la noche?','Kto widział coś w nocy?'],zbierz]]:[],
    tyk(){if(!zb())return;const j=E.G.ja;if(E.trwa()?.id===h.id&&E.G.otwarte()&&!moje&&r().join()!==byla)return pokaz();if(sama||E.G.otwarte()||j.ap||j.jask||hypot(j.x-SRODEK[0],j.z-SRODEK[1])>2.6||!naM()||!E.pora(E.etap(h).h))return;sama=1;j.vx=j.vz=0;pokaz()},
    miejsce:()=>zb()?SRODEK:null}},
/* „Maga Luz sube al faro a las ocho”: kto, dokąd i o której; kogo wskaże osoba grająca, ten wieczorem czeka razem z nią */
acusa(E,h,e){const KTO=[['luz','Maga Luz','Maga Luz',['Luz','la maga'],['Maga Luz','Maga Luz','luz maga']],['ladron','El Zorro','Zorro',['Zorro'],['El Zorro','Zorro','zorro']],['paco','Paco','Paco',[],['Paco','Paco','paco']],['ines','Inés','Inés',[],['Inés','Inés','inés']],['duende','Duende','Duende',['el duende'],['Duende','Duende','duende']],['mar','Marina','Marina',[],['Marina','Marina','marina']]],
    CO=[['faro','sube al faro','wchodzi na latarnię',['va al faro','enciende el faro','enciende la luz','al faro','el faro'],['el faro','latarnia','sube faro']],['torre','sube a la torre','wchodzi na wieżę',['a la torre','la torre'],['la torre','wieża','sube torre']],['puerto','baja al puerto','schodzi do portu',['va al puerto','al puerto'],['el puerto','port','baja puerto']]],KIEDY=KOLEJ.map(k=>[k,T_G[k][0],T_G[k][1],[...T_G[k][2].split(' ').slice(1),'las '+k],[T_G[k][0],T_G[k][1],k]]);
  const pokaz=()=>{E.rozkaz(h,e,{kto:'luis',es:'Tenemos cuatro horas. Ahora dime: ¿quién sube, adónde y a qué hora?',pl:'Mamy cztery godziny. Teraz powiedz: kto wchodzi, dokąd i o której?',czesci:[KTO,CO,KIEDY],dopytaj:[['¿Quién?','Kto?'],['¿Y adónde va?','A dokąd idzie?'],['¿A qué hora sale de casa?','O której wychodzi z domu?']],
    zrob([k,co,g]){if(k==='mar')return{zostaw:[undefined,co,g],es:'¿Marina? Esas noches duerme en su casa, con la ventana abierta. La oye roncar todo el puerto.',pl:'Marina? W te noce śpi u siebie, przy otwartym oknie. Jej chrapanie słyszy cały port.'};
      if(co==='torre')return{zostaw:[k,undefined,g],es:'En la torre vive el Zorro, y allí no hay ninguna luz que dé vueltas. ¿Adónde va?',pl:'W wieży mieszka Zorro i nie ma tam światła, które się kręci. To dokąd idzie?'};
      if(co==='puerto')return{zostaw:[k,undefined,g],es:'La luz iba por el camino de arriba, no hacia abajo. ¿Qué hay al final de ese camino?',pl:'Światło szło górną drogą, a nie w dół. Co jest na końcu tamtej drogi?'};
      if(g==='once')return{zostaw:[k,co],es:'A las once ya no había nadie en casa. Salió antes.',pl:'O jedenastej nikogo już nie było w domu. Wyjście było wcześniej.'};
      if(g==='dos')return{zostaw:[k,co],es:'A las dos volvía alguien. ¿Y cuándo salió?',pl:'O drugiej ktoś wracał. A kiedy wyszedł?'};if(g==='tres')return{zostaw:[k,co],es:'A las tres el faro ya daba vueltas. Fue antes.',pl:'O trzeciej latarnia już się kręciła. To było wcześniej.'};
      return{wlasne:()=>E.rozmowa(h,e,OSKARZENI[k],null,q=>E.dalej(h,e,{...q,w:{...q.w,acus:k},dec:[`${KTO.find(x=>x[0]===k)[1]} sube al faro a las ocho.`,`${KTO.find(x=>x[0]===k)[2]} wchodzi na latarnię o ósmej.`]}))}}})};
  /* zebrani czekają jeszcze chwilę, dopóki ktoś z grających jest blisko */
  return{npc:()=>E.c(h).m.zb&&E.pora([12,20.6])&&blisko(E,...SRODEK,30)?zebrani():null,opcje:id=>id==='luis'?[[['Ya sé quién sube al faro.','Wiem już, kto wchodzi na latarnię.'],pokaz]]:[],miejsce:()=>null}},
/* czuwanie: Luz czeka po drugiej stronie kładki, aż ktoś stanie pod latarnią, i dopiero wtedy idzie ze światłem na górę */
guardia(E,h,e){let idz=0,dal=0;const m=()=>E.c(h).m,acus=()=>E.c(h).w.acus,obok=()=>acus()&&acus()!=='luz'?acus():null,pali=()=>!!E.G.S().faro?.on;
  return{rek:()=>acus()==='luz'?[{r:'mantafaro',id:'mantafaro',x:POBOK[0],z:POBOK[1],k:.5}]:[],npc:()=>({luz:m().ide?GORA():CZEKA,...(obok()?{[obok()]:[...POBOK,ku(POBOK,[152.5,-80.6]),{dokl:1,smialo:1,v:2.9}]}:{})}),
    opcje:id=>id===obok()?[[['¿Ves algo?','Widzisz coś?'],()=>{const [es,pl]=(naGorze(E.G.npc.luz)||pali()?OBOK2:OBOK)[id];E.G.mow(id,es,pl,[{es:'Chsss.',pl:'Ćśś.',f(){}}],{hist:1})}]]:[],
    oferty(daje,patrzy,of){if(acus()!=='luz')return;const y=X.H(...POBOK),s=patrzy(POBOK[0],y+.15,POBOK[1],2.6,.5,[.35,.25,.3]);if(s)daje(s,()=>of('la manta','koc','Tócala',()=>{E.G.poznaj('la manta','koc',null,true);E.G.doSiebie(['Una manta seca, y encima una piedra todavía caliente. Alguien sabía que yo iba a esperar aquí.','Suchy koc, a na nim jeszcze ciepły kamień. Ktoś wiedział, że będę tu czekać.'])}))},
    tyk(){const S=E.G.S(),q=E.G.npc.luz;if(!E.pora([20.5,4]))return;const jest=blisko(E,FARO.x,FARO.z,40);
      if(!m().ide&&q&&(jest&&hypot(q.x-CZEKA[0],q.z-CZEKA[1])<2||S.h>=22.6||S.h<4)){if(!idz){idz=1;E.zmien(h,{ide:1});setTimeout(()=>idz=0,3000)}return}
      if(m().ide&&pali()&&naGorze(q)&&jest&&!dal&&!E.G.otwarte()){dal=1;setTimeout(()=>dal=0,3000);E.dalej(h,e)}},
    miejsce:()=>[153,-80]}},
/* trzy świece: każda pali się dopiero wtedy, gdy ktoś powie, za kogo; „mis” z cudzych ust to „tus” */
velas(E,h,e){const n=()=>min(2,E.c(h).m.n||0);let zacz=-1,pyt=0,zajety=0;const s=()=>SWIECE[n()],tu=()=>['luz',s().kto].every((i,j)=>{const q=E.G.npc[i],m=j?s().p:s().luz;return q&&hypot(q.x-m[0],q.z-m[1])<1.3});
  const graj_=()=>{const i=n();zacz=i;zajety=1;E.rozmowa(h,e,VELAS[i],'luz',k=>{zajety=0;E.G.DZ.zapalka();if(i>=2)E.dalej(h,e,{w:k.w});else E.zmien(h,{n:i+1})})};
  return{npc:()=>{const q=s(),o={luz:stan(q.luz,q.s),[q.kto]:stan(q.p,q.s)};/* Luis po pierwszej świecy idzie na molo */if(n()===1)o.luis=stan(SWIECE[2].p,SWIECE[2].s);return o},
    opcje:id=>id==='luz'?[[['¿Adónde vamos?','Dokąd idziemy?'],()=>{if(tu())return graj_();const d=DOKAD[n()];if(!d)return E.G.mow('luz','Aquí mismo. Falta Luis, que siempre llega con los zapatos limpios.','Nigdzie, to tutaj. Brakuje Luisa, on zawsze przychodzi w czystych butach.',[{es:'Vale.',pl:'Dobrze.',f(){}}],{hist:1});const [es,pl]=d[min(1,pyt++)];E.G.mow('luz',es,pl,[{es:'Voy contigo.',pl:'Idę z tobą.',f(){}}],{hist:1})}]]:id===s().kto&&tu()?[[['¿Por quién es esta vela?','Za kogo jest ta świeca?'],graj_]]:[],
    oferty(daje,patrzy,of){const q=s();if(!tu())return;const y=(q.y??X.H(...q.s))+.10,k=patrzy(q.s[0],y,q.s[1],2.8,.5,[.16,.22,.16]);if(k)daje(k*1.03,()=>of('la vela','świeca','Mírala',()=>{E.G.poznaj('la vela','świeca',null,true);graj_()}))},
    tyk(){const j=E.G.ja,q=s();if(zacz===n()||zajety||E.G.otwarte()||j.ap||j.jask||hypot(j.x-q.s[0],j.z-q.s[1])>3.1||!tu()||!E.pora([20.4,23.95]))return;j.vx=j.vz=0;graj_()},miejsce:()=>n()?null:[0,-29.4]}},
/* dwanaście uderzeń dzwonu z wieży i jedno, które nie jest dzwonem; godzinę zero znają wszyscy, więc u każdej osoby brzmi to samo */
trece(E,h,e){const CO=2.1,KON=11*CO+2.7;let grane=0,koniec=0,czasy=[];const m=()=>E.c(h).m;
  const deska=()=>{const j=E.G.ja,d=hypot(j.x-73.4,j.z+84),g=min(1,9/(d+5));graj('stuk',.42*g,{v:.40,lp:1500});graj('stuk',.30*g,{v:.52,lp:1100,za:.09});graj('skrzyp',.10*g,{v:.6,za:.35})};
  const zagraj=(od,ile)=>{czasy.forEach(clearTimeout);czasy=[];for(let i=0;i<12;i++){const t=i*CO-od;if(t>-.4&&i>=12-ile)czasy.push(setTimeout(()=>E.G.dzwonWiezy(60),max(0,t*1000)))}const t=KON-od;if(t>-.4)czasy.push(setTimeout(deska,max(0,t*1000)));koniec=performance.now()+(t+1.6)*1000};
  const licz=()=>{E.rozmowa(h,e,[['luis','Le he pedido al Zorro que toque doce veces, como aquella noche. Esta vez no me fío de mi oído. Cuenta conmigo.','Na moją prośbę Zorro uderzy dwanaście razy, tak jak tamtej nocy. Tym razem nie ufam swojemu uchu. Licz razem ze mną.',[['Estoy contando.','Liczę.','>'],['Un momento, Luis.','Chwileczkę, Luisie.','x']]]],'luis',()=>E.zmien(h,{t0:+teraz(E).toFixed(4),nr:(m().nr||0)+1}))};
  const pytaj=()=>{E.rozmowa(h,e,[
    ['luis','¿Cuántos golpes han sonado? Yo no digo nada.','Ile było uderzeń? Ja nic nie mówię.',[['Trece.','Trzynaście.','t'],['Doce.','Dwanaście.','d'],['Otra vez, por favor.','Jeszcze raz, proszę.','>',{w:{r:12}}]]],
    ['@d','luis','Doce… Espera. Después ha sonado otro, y no venía de la torre. Escucha solo el final.','Dwanaście… Zaczekaj. Potem było jeszcze jedno, i nie szło od wieży. Posłuchaj samej końcówki.',[['Vale, escucho.','Dobrze, słucham.','>',{w:{r:3}}]]],
    ['@t','luis','Trece. … Lo has dicho en voz alta. Espera, que me siento.','Trzynaście. … Powiedziane na głos. Zaczekaj, muszę usiąść.',[['El último no venía de la torre.','Ostatnie nie szło od wieży.'],['Tu oído estaba bien, Luis.','Twoje ucho się nie myliło, Luisie.']]],
    ['luis','El último ha sonado aquí abajo, muy cerca. Tú que oyes por los dos lados: ¿qué es?','Ostatnie rozległo się tu, na dole, bardzo blisko. Ty słyszysz z obu stron: co to jest?',[['Es madera contra madera.','To drewno o drewno.','m',{w:{toc:'madera'},dec:1}],['Es el viento en las cuerdas.','To wiatr w linach.','v',{w:{toc:'viento'},dec:1}],['Es mi estómago.','To mój żołądek.','?']]],
    ['@m','luis','Una barca contra el muelle. … Aquella noche una barca tocó aquí. Y nadie bajó a mirar.','Łódź uderza o molo. … Tamtej nocy jakaś łódź dobiła tutaj. I nikt nie zszedł zobaczyć.','>'],
    ['@v','luis','El viento. … En este pueblo, el viento tiene la culpa de todo.','Wiatr. … W tej wsi wszystko jest winą wiatru.','>']],'luis',k=>{if(k.w.r)return E.zmien(h,{t0:+(teraz(E)-(k.w.r<12?(12-k.w.r)*CO/80:0)).toFixed(4),nr:(m().nr||0)+1});
      E.zmien(h,{sw:1});setTimeout(()=>E.rozmowa(h,e,[['luz','Mirad. Allí, lejos. Alguien contesta al faro.','Patrzcie. Tam, daleko. Ktoś odpowiada latarni.',[['Es una luz en el mar.','To światło na morzu.','>'],['¿Quién es?','Kto to?','q']],{patrz:naMorze}],['@q','luz','Alguien que ha visto tres velas.','Ktoś, kto zobaczył trzy świece.','>']],'luz',()=>E.dalej(h,e,k)),350)})};
  return{npc:()=>MOLO(),opcje:id=>id==='luis'?[[['Vamos a contar, Luis.','Policzmy, Luisie.'],licz]]:[],
    tyk(){const o=m();if(!o.t0)return;if(o.nr!==grane){const od=(teraz(E)-o.t0)*80;grane=o.nr;if(od<KON+20)zagraj(max(0,od),12);return}
      const j=E.G.ja;if(koniec&&performance.now()>koniec&&!E.G.otwarte()&&!j.ap&&hypot(j.x-74,j.z+80)<13){koniec=0;pytaj()}},miejsce:()=>[74,-79]}},
/* słowo ze światła: długo albo krótko, sylaba po sylabie. We dwoje jedna osoba widzi wzór, a druga rusza zasłoną */
senal(E,h,e){const trwa_=()=>E.stan(h.id)?.e===e&&!E.stan(h.id).kon,I=wspolne(E,h,'i',0),i=I.get,w=()=>E.c(h).w.palabra,W_=()=>WZOR[w()],sam=()=>E.c(h).sam,widzi=()=>sam()||E.moja(0),moze=()=>sam()||E.moja(1);let byl=0,moje=0,zle=0;
  const slowo=k=>SYL[w()].map((s,j)=>j===k?`«${s}»`:s.toLowerCase()).join('-');
  const pokaz=(x)=>{E.trwam(h);moje=1;if(!E.c(h).m.on)E.zmien(h,{on:1});const k=i();byl=k;if(k>=W_().length)return koniec();const ob=plomyki(W_(),k,widzi());
    const [es,pl]=x||(!moze()?['Tú ves las luces que faltan. Díselas en voz alta a la otra persona: ella mueve la pantalla.','Widzisz światła, których brakuje. Powiedz je na głos drugiej osobie: to ona porusza zasłoną.']:k?['Otra. ¿Larga o corta?','Następna. Długo czy krótko?']:['Yo muevo la pantalla delante de la llama. Tú di: larga o corta.','Ja poruszam zasłoną przed płomieniem. Ty mów: długo albo krótko.']);
    E.G.mow('luz',es+(widzi()&&moze()?` ${slowo(k)}.`:''),pl,[...(moze()?[{es:'Larga.',pl:'Długo.',tem:['larga','długa; długo','larga largo'],hist:1,nieMow:1,f:()=>daj_(['l'])},{es:'Corta.',pl:'Krótko.',tem:['corta','krótka; krótko','corta corto'],hist:1,nieMow:1,f:()=>daj_(['c'])}]:[]),{es:'Ahora no.',pl:'Nie teraz.',hist:1,nieMow:1,f:()=>{moje=0;E.koniec();E.zmien(h,{on:0})}}],{hist:1,cicho:k>0&&!x,patrz:MORZE_P,probuj:slysz,slowa:['larga','corta'],przed:ob})};
  const slysz=(t,k)=>{if(!k||!moze())return false;for(const x of t){const l=E.G.slowaZ(x).map(a=>/^larg[ao]s?$/.test(a)?'l':/^cort[ao]s?$/.test(a)?'c':null).filter(Boolean);if(l.length){E.G.przestan();daj_(l);return true}}return false};
  /* co się zgadza, to lampa od razu pokazuje */
  const daj_=l=>{const p=W_();let k=i(),ile=0;while(ile<l.length&&k<p.length&&l[ile]===p[k]){ile++;k++}E.G.naGlos(null,l.map(a=>a==='l'?'larga':'corta').join(', '),l.map(a=>a==='l'?'długo':'krótko').join(', '));
    if(ile){const s=p.slice(k-ile,k);I.set(k);E.zmien(h,{i:k,fl:{n:(E.c(h).m.fl?.n||0)+1,w:s}});byl=k;setTimeout(()=>{if(trwa_())ile<l.length&&k<p.length?blad():pokaz()},dlug(s)*1000+250);E.G.zamknij();E.trwam(h);moje=1}else blad()};
  const blad=()=>{E.G.DZ.nie();const k=i(),s=SYL[w()][k];zle++;pokaz([`Esa no. Dilo en voz alta y escucha dónde pesa la voz.`,'To nie ta. Powiedz to na głos i posłuchaj, gdzie głos robi się cięższy.'])};
  let kon=0;const koniec=()=>{if(kon)return;kon=1;E.G.zamknij();E.trwam(h);if(!E.c(h).m.odp)E.zmien(h,{odp:1,on:0});setTimeout(()=>{kon=0;if(!trwa_())return;E.rozmowa(h,e,[...({
     vuelve:[['luz','Corta, larga, corta. … Como «mañana». Dice «mañana».','Krótko, długo, krótko. … Jak „mañana”. Mówi: „jutro”.',undefined,{patrz:naMorze}]],
     quien:[[null,'El mar contesta: larga, corta. Suena como un nombre.','Morze odpowiada: długo, krótko. Brzmi to jak imię.',[['Ya sé qué nombre es.','Wiem, jakie to imię.','n'],['¿Quién es?','Kto to?','n']],{patrz:naMorze}],['@n','luz','No lo digas. Todavía no. Un nombre así se dice con todo el pueblo delante.','Nie mów. Jeszcze nie teraz. Takie imię mówi się przy całej wsi.']],
     aqui:[['luz','Corta, larga. «Aquí». … Nos ha visto.','Krótko, długo. „Tutaj”. … Ktoś nas widzi.',undefined,{patrz:naMorze}]]})[w()],
     ['luz','Y ahora se ha ido. Las luces también duermen. Ve a descansar: mañana por la noche Luis quiere verte en el mirador.','A teraz znikło. Światła też śpią. Idź odpocząć: jutro wieczorem Luis chce się z tobą zobaczyć na tarasie.',[['Buenas noches, Luz.','Dobranoc, Luz.','>'],['Hasta mañana.','Do jutra.','>']]]],'luz',()=>{moje=0;E.dalej(h,e)})},(2.2+dlug(ODZEW[w()])+1.2)*1000)};
  return{npc:()=>({luz:GORA(),mar:DOL()}),opcje:id=>id==='luz'?[[['Vamos a contestar.','Odpowiedzmy.'],()=>obojeNaGorze(E)?pokaz():zapros(E)]]:[],
    tyk(){if(E.trwa()?.id===h.id&&E.G.otwarte()&&i()!==byl){pokaz()}},miejsce:()=>[FARO.x,FARO.z]}}
};
