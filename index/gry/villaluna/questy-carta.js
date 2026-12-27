/* Quest 4: list, który zawsze wraca (Inés i Maga Luz). List bez liter wrócił trzynaście razy; po stemplach widać, że wyszedł stąd.
   Osoba grająca układa jego drogę, namawia Inés, żeby złamała swoją zasadę (albo zabiera list bez pytania), a wieczorem czyta go przy świecy:
   rowki po piórze widać tylko przy płomieniu i zostają te słowa, które ktoś powie na głos. Połowę widzi druga osoba, a w pojedynkę Luz.
   Kto to napisał, zdradza ślad klamry: kartka leżała na torbie. Brakująca strona raportu Inés i ten list to jedno. */
import * as X from './silnik.js';
import {POCZTA} from './questy-dane.js';
import {ZAJECIA} from './zajecia.js';
import {SELLOS,CARTA,swiatlo,obrazekCarta,podSwiatloM} from './matasellos.js';
/* stan sceny jest wspólny i u gościa wraca od gospodarza dopiero po chwili: do tego czasu liczy się to, co właśnie ustawiła ta osoba */
const wspolne=(E,h,k,zero)=>{let lok=null;return{get(){const v=E.c(h).m[k]??zero;if(lok&&(JSON.stringify(v)===JSON.stringify(lok.v)||performance.now()-lok.t>3000))lok=null;return lok?lok.v:v},set(v){lok={v,t:performance.now()};E.zmien(h,{[k]:v})}}};
const PI=Math.PI,KI=1.92+PI,KL=2.5+PI,{sin,cos}=Math,TU={dokl:1};
/* przed domem Luz: a – w prawo, b – w stronę placu */
const LUZ=(a,b)=>{const c=cos(KL),s=sin(KL);return[sin(2.5)*19.4+a*c+b*s,cos(2.5)*19.4-a*s+b*c]};
const naStole=(f,m,h,k0)=>(a,b,o={})=>{const [x,z]=f(m[0]+a,m[1]+b),[cx,cz]=f(0,0);return{x,z,y:X.H(cx,cz)+h+(o.nad||0),...o,nad:0,k:k0+(o.k||0)}};
/* stół ze stemplami przed pocztą i niski stolik ze świecami przed domem Luz */
const mesa=naStole((a,b)=>POCZTA(a,b),[-1.55,4.35],.482,KI),mesaLuz=naStole(LUZ,[.80,4.70],.452,KL);
const LIST=o=>mesa(.04,.12,{r:'sobre13',id:'sobre13P',k:PI+.12,s:1.15,...o});
const INES=()=>[...POCZTA(-1.55,3.75),KI,{dokl:1,zaj:ZAJECIA.ines[0]}];
/* wolny kawałek ściany między okiennicą a skrzynką na listy */
const SCIANA=[-.10,3.02],pared=()=>{const [x,z]=POCZTA(...SCIANA),[cx,cz]=POCZTA(0,0);return{r:'cartapared',id:'cartapared',x,z,y:X.H(cx,cz)+1.42,k:KI}};
const talerz=()=>mesa(.04,.13,{r:'platoceniza',id:'platoceniza'});
/* z łapami przy uszach: niczego nie widzi i niczego nie słyszy (prawie) */
const USZY={v:['taparse los oídos','zatykać sobie uszy'],zd:['Inés se está tapando los oídos.','Inés zatyka sobie uszy.'],k:[0,.95,.10],rz:{},r(t,u){const h=u.h||1.3,s=.006*sin(t*2.3);u.chwyt(1,.20*h+s,.80*h,.06*h);u.chwyt(2,-.20*h-s,.80*h,.06*h);return{l:-2.5,p:-2.5,n:.05*sin(t*.7),poch:.05,kol:.03*sin(t*.9)}}};
/* Luz trzyma list przed płomieniem i powoli przesuwa świecę */
const {daj,klocek,walec}=X,OGIEN={v:['alumbrar','przyświecać'],zd:['Maga Luz está alumbrando una carta con una vela.','Maga Luz przyświeca do listu świecą.'],k:[0,.72,.42],
 rz:{list(){X.mat.cartaluz??=podSwiatloM();daj('cartaluz',new X.THREE.PlaneGeometry(.25,.17),0,0,0)},ogarek(){daj('kolor',walec(.017,.019,.13,12),0,0,0,0,0,0,0xf6ecd2);daj('kolor',walec(.0025,.0025,.018,5),0,.074,0,0,0,0,0x2a2018);daj('lampa',new X.THREE.SphereGeometry(.013,10,8).scale(1,2.1,1),0,.100,0)}},
 r(t,u){const s=sin(t*.62);u.list.position.set(.02,.74,.44);u.list.rotation.set(-.12,.05*s,0);u.ogarek.position.set(.02+.155*s,.655+.012*sin(t*1.3),.37);u.chwyt(1,.125,-.05,0,u.list);u.chwyt(2,0,-.05,0,u.ogarek);return{l:-1.3,p:-1.2,poch:.10,obr:.05*s}}};

/* wieczorne czytanie strony ze ściany: jedna osoba czyta na głos, Inés słucha obok */
const CZYTA={},NAZWY={paco:'Paco',ladron:'El Zorro',maria:'María',pedro:'Pedro',luz:'Maga Luz',luis:'Luis'},PLN={ladron:'Zorro',luz:'Maga Luz'};
const czyta=id=>CZYTA[id]??={v:['leer en voz alta','czytać na głos'],zd:[`${NAZWY[id]} está leyendo la carta en voz alta.`,`${PLN[id]||NAZWY[id]} czyta list na głos.`],k:[0,.88,.30],rz:{},r(t,u){const h=u.h||1.3,s=sin(t*.9);/* łapa wodzi po wierszach */u.chwyt(2,-.10*h+.09*h*s,.70*h+.05*h*sin(t*.23),.34*h);return{l:-.10,p:-1.2,n:.03*s,poch:.04,obr:.03*s}}};
const SLUCHA={v:['escuchar','słuchać'],zd:['Inés está escuchando la carta.','Inés słucha listu.'],k:[0,.70,.30],rz:{},r(t,u){const h=u.h||1.3;u.chwyt(1,.05*h,.42*h,.30*h);u.chwyt(2,-.05*h,.42*h,.30*h);return{l:-.8,p:-.8,n:.05*sin(t*.5),poch:.05,kol:.02*sin(t*.7)}}};
const SE={luna:['la luna','księżyc','luna'],ancla:['el ancla','kotwica','ancla'],tren:['el tren','pociąg','tren'],palmera:['la palmera','palma','palmera'],mano:['la mano','dłoń, ręka','mano']};

export const LA_CARTA=()=>({id:'carta',kto:'ines',po:['foto'],t:['La carta que siempre vuelve','List, który zawsze wraca'],wola:['Tengo una carta que pesa demasiado.','Mam list, który waży za dużo.'],nag:90,et:[
 {c:['Inés tiene una carta que pesa demasiado. Pregúntale qué le pasa.','Inés ma list, który waży za dużo. Zapytaj, co z nim jest.'],kto:'ines',p:['¿Qué le pasa a esa carta?','Co jest z tym listem?'],rz0:()=>[LIST()],r:[
  ['ines','Todas las cartas están en blanco, y todas pesan lo mismo. Esta no. Cógela.','Wszystkie listy są puste i wszystkie ważą tyle samo. Ten nie. Weź go do ręki.',[
   ['Pesa más que las otras.','Jest cięższy niż inne.','a'],['¿Quién la manda?','Kto go wysyła?','b'],['Habrá comido mucho.','Widocznie dużo zjadł.','h']]],
  ['@h','ines','Pues siempre vuelve a la hora de comer. Trece veces ya.','No i zawsze wraca w porze obiadu. Już trzynaście razy.','d'],
  ['@b','ines','No se sabe. Se fueron las letras, y con ellas el nombre y la calle.','Nie wiadomo. Litery odeszły, a razem z nimi imię i ulica.'],
  ['@a','ines','La mando lejos y vuelve. La mando otra vez, y otra vez vuelve. Trece veces ya.','Wysyłam go daleko, a on wraca. Wysyłam znowu i znowu wraca. Już trzynaście razy.',[
   ['¿Por qué la mandas otra vez?','Dlaczego wysyłasz go jeszcze raz?'],['¿Y no la has abierto?','A co jest w środku?','d']]],
  ['ines','Porque una carta quieta no es una carta. Es un papel con pena.','Bo list, który leży, to nie list. To smutny papier.'],
  ['@d','ines','No la he abierto. No leo las cartas de los demás. Es la única regla que tengo; las otras se me olvidan.','Nie otwieram go. Nie czytam cudzych listów. To jedyna zasada, jaką mam. O innych zapominam.'],
  ['ines','Pero los sellos tienen dibujos, y los dibujos siguen ahí. Mírala por los dos lados y dime qué ves.','Ale na stemplach są rysunki, a rysunki zostały. Obejrzyj go z obu stron i powiedz, co widzisz.',[['Voy a mirar los sellos.','Obejrzę te stemple.','>'],['Ahora no puedo.','Teraz nie mogę.','x']]]]},
 {c:['Mira el sobre por los dos lados. Está en la mesa de Inés, delante de su casa.','Obejrzyj kopertę z obu stron. Leży na stole Inés, przed jej domem.'],rz:()=>[{...LIST(),es:'el sobre',pl:'koperta',czyn:'Mira los sellos',R:.16,wys:.02,n:[
   [null,'Cinco sellos, unos encima de otros: una palmera, una luna, un tren, una mano que señala y un ancla. Las letras de alrededor se han ido.','Pięć stempli, jeden na drugim: palma, księżyc, pociąg, wskazująca dłoń i kotwica. Litery dookoła zniknęły.',[
    ['El primero está debajo de los demás.','Pierwszy jest pod innymi.'],['¿Y por detrás?','A z tyłu?']],{obraz:'sobre'}],
   [null,'Por detrás solo hay lunas pequeñas, en filas torcidas. Todas son del mismo sello.','Z tyłu są tylko małe księżyce, w krzywych rządkach. Wszystkie od tego samego stempla.',[
    ['Hay trece lunas: una por cada vuelta.','Jest trzynaście księżyców: po jednym na każdy powrót.','>',{w:{lunas:13}}],['Son muchas lunas.','Dużo tych księżyców.','>',{w:{lunas:0}}]],{obraz:'trece'}]]}]},
 {c:['Dile a Inés por dónde ha pasado la carta: primero, el sello que está debajo de todos.','Powiedz Inés, którędy szedł list. Zacznij od stempla, który leży pod wszystkimi.'],sc:'viaje',h:[8,20.5]},
 {c:['Alguien tiene que abrir la carta. Convence a Inés.','Ktoś musi otworzyć ten list. Przekonaj Inés.'],kto:'ines',p:['Hay que leer esa carta, Inés.','Trzeba przeczytać ten list, Inés.'],rz0:()=>[LIST()],r:[
  ['ines','No. Una carta cerrada es de quien la escribió. Y yo no leo las cartas de los demás.','Nie. Zamknięty list należy do tego, kto go napisał. A ja nie czytam cudzych listów.',[
   ['Si nadie la lee, nunca va a llegar.','Jeśli nikt go nie przeczyta, nigdy nie dotrze.','b',{l:{ines:1}},'Te pido que la abras, aunque vaya contra tu regla: si nadie la lee, nunca llegará.'],
   ['En trece viajes, nadie la ha querido.','Przez trzynaście podróży nikt go nie chciał.','a'],['Dásela a las gaviotas.','Daj go mewom.','?']]],
  ['@a','ines','Aquí nadie quiere nada. La gente mira al suelo y dice que hoy hace viento.','Tutaj nikt niczego nie chce. Ludzie patrzą w ziemię i mówią, że dziś wieje.',[
   ['Tú también miras al suelo.','Ty też patrzysz w ziemię.','e'],['Entonces preguntamos a la carta.','To zapytajmy list.','b',{l:{ines:1}}]]],
  ['@e','ines','… Es verdad. Y hoy no hace viento.','… To prawda. A dziś wcale nie wieje.','d'],
  ['@b','ines','Mi trabajo es que lleguen. Eso también es una regla. … Ya tengo dos.','Moja praca to pilnować, żeby docierały. To też zasada. … Mam już dwie.'],
  ['@d','ines','Pero no puedo romper el sobre. Se me cierran las manos solas. ¿Qué hago?','Ale nie umiem rozerwać koperty. Łapy same mi się zaciskają. Co mam zrobić?',[
   ['Ven conmigo. Yo leo y tú no miras.','Chodź ze mną. Ja czytam, a ty nie patrzysz.','con',{w:{abre:'con'},dec:1,l:{ines:1}}],
   ['Nada. No quiero que rompas tu regla.','Nic. Nie chcę, żeby twoja zasada pękła.','sin',{w:{abre:'sin'},dec:1}]]],
  ['@con','ines','Eso sí puedo hacerlo: no mirar. Y si oigo algo, la culpa es del viento.','To akurat umiem: nie patrzeć. A jeśli coś usłyszę, to przez wiatr.'],
  ['ines','Llévala esta noche a la mesa de Luz. Ella sabe mirar a través del papel sin romperlo.','Zanieś go dziś wieczorem na stolik Luz. Ona umie patrzeć przez papier i go nie rozrywać.','>'],
  ['@sin','ines','Gracias. Entonces mañana sale otra vez, en el barco. La número catorce.','Dziękuję. W takim razie jutro znowu płynie, łodzią. Czternasty raz.'],
  ['ines','La dejo aquí, en la mesa. Voy a echar las otras al buzón.','Zostawiam go tu, na stole. Idę wrzucić pozostałe do skrzynki.','>']]},
 {gdy:c=>c.w.abre==='sin',c:['La carta está sola en la mesa. Inés no la va a leer… pero tú no tienes esa regla.','List leży na stole bez opieki. Inés go nie przeczyta… ale Ciebie ta zasada nie dotyczy.'],npc:()=>({ines:[...POCZTA(.45,4.15),KI+PI,{dokl:1,zaj:ZAJECIA.ines[1]}]}),rz:()=>[{...LIST(),es:'la carta',pl:'list',czyn:'Coge la carta',R:.16,wys:.02,n:[
   [null,'Inés está de espaldas, delante del buzón. La carta pesa como si dentro hubiera una piedra pequeña.','Inés stoi tyłem, przy skrzynce. List jest tak ciężki, jakby w środku leżał kamyk.',[
    ['Me la llevo. Mañana la devuelvo.','Biorę go. Jutro oddam.','t',{w:{permiso:0},dec:1}],['No. Se lo pido otra vez.','Nie. Poproszę ją jeszcze raz.','p',{w:{abre:'con'},dec:1}]]],
   ['@t',null,'Inés no se da la vuelta. Pero ha dejado de echar cartas al buzón.','Inés się nie odwraca. Ale przestała wrzucać listy do skrzynki.','>'],
   ['@p','ines','Te he oído pensar. Vale. Voy contigo esta noche. Pero miro hacia el otro lado.','Słychać było, jak myślisz. Dobrze. Pójdę z tobą dziś wieczorem. Ale będę patrzeć w drugą stronę.','>',{l:{ines:1}}]]}]},
 {c:['Por la noche, ve a la mesa de Maga Luz y lee la carta con una vela.','Wieczorem idź do stolika Magi Luz i przeczytaj list przy świecy.'],sc:'contraluz',h:[20.5,23.5]},
 {c:['Devuelve la carta a quien la escribió: de pie, con prisa y con una hebilla cerca.','Oddaj list osobie, która go napisała: na stojąco, w pośpiechu i z klamrą pod kartką.'],oddaj:'ines',p:['¿Esta carta es tuya?','Czy to twój list?'],nie:{
   ladron:[['ladron','A ver. … No. Pero esa noche yo estaba debajo de la torre. Alguien subió deprisa, esperó mucho y bajó muy despacio.','Pokaż. … Nie. Ale tamtej nocy siedziałem pod wieżą. Ktoś wszedł szybko, długo czekał i schodził bardzo powoli.',[['¿Quién era?','Kto to był?'],['¿Y la cuerda?','A lina?','c']]],['ladron','No miré. Pasos de alguien que sube escaleras todos los días.','Nie patrzyłem. To były kroki kogoś, kto codziennie chodzi po schodach.','>'],['@c','ladron','Se movió una vez, como cuando alguien la suelta. No sonó nada.','Drgnęła raz, tak jak wtedy, gdy ktoś ją puszcza. Nic nie zadzwoniło.','>']],
   paco:['¿Mía? No. Yo escribo con harina en los dedos. Esta letra tiene prisa, y el pan no entiende de prisas.','Mój? Nie. Ja piszę palcami w mące. To pismo się spieszy, a chleb nie zna pośpiechu.'],
   luis:['No es de mis alumnos. Aprieta demasiado. Así escribe la gente que no tiene mesa.','To nie od moich uczniów. Za mocno naciska. Tak piszą ludzie, którzy nie mają stołu.'],
   pedro:['Eso de la esquina es una hebilla. Y le falta un trozo. Yo arreglo esas cosas, pero nadie me la ha traído.','To w rogu to klamra. I brakuje jej kawałka. Naprawiam takie rzeczy, ale nikt mi jej nie przyniósł.'],
   maria:['Yo no fui. De esa noche solo recuerdo la sed, y a alguien que me decía: «Ya viene».','To nie ja. Z tamtej nocy pamiętam tylko pragnienie i kogoś, kto mówił: „Już płynie”.'],
   rosa:['No, cariño. Y no me la leas. Hay papeles que es mejor echar al fuego.','Nie, skarbie. I nie czytaj mi tego. Są papiery, które lepiej wrzucić do ognia.'],
   mar:['No. Pero esa noche el puerto estaba lleno de oídos. Todos esperábamos un golpe de campana.','Nie. Ale tamtej nocy cały port nadstawiał uszu. Wszyscy czekaliśmy na jedno uderzenie dzwonu.'],
   duende:['Mía no. Se hacía así: una hora cada uno, hasta la mañana. Cada uno, su hora.','Nie mój. Robiło się tak: każdy po godzinie, aż do rana. Każdy miał swoją.'],
   luz:['Yo ya he leído bastante por hoy. Busca una hebilla rota.','Na dziś się już naczytałam. Szukaj ułamanej klamry.'],
   nico:['¿Para mí? Nunca me escribe nadie. … ¿Puedo quedarme con el sobre?','Do mnie? Nikt nigdy do mnie nie pisze. … Mogę zatrzymać kopertę?'],
   trini:['Pepa dice que esa carta está triste. Dale agua.','Pepa mówi, że ten list jest smutny. Daj mu wody.'],
   benito:['No. A las dos, esa noche, el molino giraba solo. Nunca he visto un viento igual.','Nie. Tamtej nocy o drugiej młyn kręcił się sam. Takiego wiatru jeszcze nie widziałem.'],
   inni:['No, eso no es mío.','Nie, to nie moje.']},r:c=>[
  ...(c.w.abre==='sin'?[['ines','Esa carta estaba en mi mesa. … Y yo no me he dado la vuelta. Así que somos dos.','Ten list leżał na moim stole. … A ja się nie odwracam, kiedy ktoś go bierze. Czyli obie strony mają coś na sumieniu.']]:[]),
  ['ines','¿Mía? No. A mí solo me escribe Clara, mi hermana, y me manda sobres vacíos.','Mój? Nie. Do mnie pisze tylko Clara, moja siostra, i przysyła puste koperty.',[
   ['La escribiste tú, Inés.','To twój list, Inés.','ya',{w:{como:'dicho'},dec:1}],['Pon la carta encima de tu cartera.','Połóż list na swojej torbie.','cartera',{w:{como:'sola'},dec:1,l:{ines:1}}],['Es de la reina de Francia.','To od królowej Francji.','?']]],
  ['@ya','ines','No. Yo me acordaría. … ¿Verdad que me acordaría?','Nie. Pamiętałabym. … Prawda, że bym pamiętała?',[['Mira tu cartera. Mira la hebilla.','Spójrz na swoją torbę. Na klamrę.']]],
  ['@cartera',null,'Inés pone la carta encima de la cartera. La hebilla entra en la marca como un pie en su zapato. A las dos les falta la misma esquina.','Inés kładzie list na torbie. Klamra wchodzi w ślad jak stopa we własny but. W obu miejscach brakuje tego samego rogu.',[['Es la misma marca.','To ten sam ślad.'],['Alguien escribió encima de tu cartera.','Ktoś pisał na twojej torbie.']],{obraz:'hebilla'}],
  ['ines','Aprieto mucho cuando escribo. Luis siempre me lo dice. … Léemela. En voz alta. Si la leo yo, se me va.','Kiedy piszę, mocno naciskam. Luis ciągle mi to mówi. … Przeczytaj mi go. Na głos. Kiedy ja czytam, ucieka.',[
   ['Prometiste tirar de la cuerda a las dos de la noche.','Obietnica była taka: pociągniesz za linę o drugiej w nocy.'],['Esta carta vuelve siempre para que no la olvides.','Ten list zawsze wraca, żeby pamięć nie uciekła.']]],
  ['ines','En mi informe falta una página. La arranqué yo, y la eché al correo. Es el único sitio donde las cosas no se pierden: van y vienen.','W moim raporcie brakuje strony. To ja ją wyrwałam i wrzuciłam do skrzynki. Tylko na poczcie nic nie ginie: idzie i wraca.'],
  ['ines','Mi hora era a las dos. Tenía la cuerda en la mano. El viento gritaba, y pensé: «Si nadie toca, será por algo». Y la solté.','Moja godzina była o drugiej. Lina leżała mi już w łapach. Wiatr wył i pomyślałam: „Skoro nikt nie dzwoni, to pewnie nie bez powodu”. I ją puściłam.',[
   ['Todos pensaron lo mismo.','Wszyscy pomyśleli to samo.',undefined,{l:{ines:1}}],['Y lo escribiste para no olvidarlo.','I ten list był po to, żeby o tym nie zapomnieć.'],['¿Y si hubieras tocado?','A gdyby dzwon jednak zabił?','s']]],
  ['ines','¿Y ahora qué hago con ella? Catorce veces, no. Por favor.','I co mam z nim teraz zrobić? Czternasty raz już nie. Proszę.','z'],
  ['@s','ines','Eso me lo pregunta la carta cada vez que vuelve. … No la mando más. Pero dime qué hago con ella.','O to właśnie pyta mnie ten list, za każdym razem, kiedy wraca. … Więcej go nie wyślę. Tylko powiedz, co mam z nim zrobić.'],
  ['@z',null,'Inés te mira. Tiene la carta en las dos manos.','Inés patrzy na Ciebie. Trzyma list w obu łapach.',[
   ['Cuélgala fuera, donde la vean todos.','Powieś go na zewnątrz, gdzie każdy go zobaczy.','f',{w:{fin:'todos'},dec:1}],['Guárdala. Lo sabemos tú y yo.','Schowaj go. Wiemy o tym ty i ja.','g',{w:{fin:'secreto'},dec:1,l:{ines:1}}],['Quémala. Ya ha vuelto bastante.','Spal go. Dość się już nawracał.','q',{w:{fin:'ceniza'},dec:1}]]],
  ['@f','ines','Fuera. … Donde la vea hasta yo. Mañana, cuando tenga clavos y valor.','Na zewnątrz. … Tak, żebym i ja go widziała. Jutro, jak znajdę gwoździe i odwagę.','>'],
  ['@g','ines','Tú y yo. Eso ya es el doble que antes.','Ty i ja. To już dwa razy więcej niż do tej pory.','>'],
  ['@q','ines','Al fuego. … Mañana por la mañana habrá ceniza en vez de carta. A ver si la ceniza también vuelve.','Do ognia. … Jutro rano zamiast listu będzie popiół. Zobaczymy, czy popiół też wróci.','>']]},
 {c:['Mañana por la mañana, pasa por la mesa de Inés.','Jutro rano zajrzyj do stołu Inés.'],jutro:1,h:[9,13.5],scena:[...POCZTA(-1.1,6.3),2.6],npc:c=>({ines:INES(),...(c.w.fin==='todos'?{paco:[...POCZTA(.70,5.35),KI+2.55,TU],ladron:[...POCZTA(2.75,5.1),KI-2.75,TU]}:{})}),rz0:c=>c.w.fin==='todos'?[pared()]:c.w.fin==='ceniza'?[talerz()]:[],r:c=>({
  todos:[
   [null,'La página está en la pared de la casa, detrás de una vela apagada. Paco la lee en voz baja y El Zorro mira al suelo.','Strona wisi na ścianie domu, za zgaszoną świecą. Paco czyta ją po cichu, a Zorro patrzy w ziemię.',[['Buenos días, Inés.','Dzień dobry, Inés.'],['Se lee muy bien.','Świetnie się to czyta.']]],
   ['paco','«Tenías la cuerda en la mano». … Yo la tuve antes que tú. A la una. Me dolía el brazo, dije. No me dolía nada.','„Lina była już w twojej ręce”. … Przed tobą trzymałem ją ja. O pierwszej. Powiedziałem, że boli mnie ramię. Nic mnie nie bolało.'],
   ['ladron','Yo os oí. A los dos. Y tampoco subí.','Słyszałem was. Oboje. I też nie wszedłem na górę.',[['Entonces ya sois tres.','Czyli jest was już troje.'],['Hoy lo habéis dicho.','Dziś zostało to powiedziane.']]],
   ['ines','Si nadie la lee en voz alta, las letras se van. Así que la vamos a leer cada noche. Un poco cada uno.','Jeśli nikt nie przeczyta tego na głos, litery odejdą. Dlatego będziemy to czytać co wieczór. Po kawałku, każdy po trochu.','>']],
  secreto:[
   [null,'En la mesa de Inés hay menos cartas que ayer. Ella no sella nada: mira el mar.','Na stole Inés jest mniej listów niż wczoraj. Ona niczego nie stempluje, tylko patrzy na morze.',[['¿Y la carta?','A list?'],['Buenos días, Inés.','Dzień dobry, Inés.']]],
   ['ines','En su sitio: dentro de mi informe, donde faltaba. El barco sale hoy un poco más ligero.','Na swoim miejscu: w moim raporcie, tam, gdzie go brakowało. Łódź wypływa dziś trochę lżejsza.'],
   ['ines','He dormido hasta las ocho. Y a las dos me he despertado sola. Creo que a esa hora voy a subir a la torre de vez en cuando. Solo a mirar la cuerda.','Spałam do ósmej. A o drugiej obudziłam się sama. Chyba będę o tej godzinie czasem chodzić pod wieżę. Tylko popatrzeć na linę.',[['¿Quieres que vaya contigo?','Mam pójść z tobą?',undefined,{l:{ines:1}}],['No se lo digo a nadie.','Nikomu nie powiem.']]],
   ['ines','Ya vienes. Aunque no estés, ya somos dos.','Już idziesz. Nawet kiedy cię nie ma obok, to już dwie osoby.','>']],
  ceniza:[
   [null,'En la mesa hay un plato con ceniza negra. En el trozo más grande todavía se lee una palabra: «vuelve».','Na stole stoi talerz z czarnym popiołem. Na największym kawałku da się jeszcze odczytać jedno słowo: „wraca”.',[['Se ha quemado todo, menos eso.','Spaliło się wszystko oprócz tego.'],['¿La has quemado tú?','To twoja robota?']],{obraz:'ceniza'}],
   ['ines','La he quemado y he soplado encima. Y mira: hasta la ceniza me lleva la contraria.','Spaliłam i jeszcze na to dmuchałam. I popatrz: nawet popiół mi się sprzeciwia.'],
   ['ines','Rosa ha pasado y ha dicho: «Bien hecho». Luego ha leído la palabra y se ha ido sin despedirse.','Rosa tędy przechodziła i powiedziała: „Dobrze zrobione”. Potem przeczytała to słowo i odeszła bez pożegnania.',[['¿Qué vas a hacer con la ceniza?','Co zrobisz z tym popiołem?'],['Entonces no lo olvides.','To o tym nie zapominaj.']]],
   ['ines','Se queda aquí, en la mesa. Una palabra pesa menos que una carta. Esa puedo llevarla.','Zostanie tu, na stole. Jedno słowo waży mniej niż list. Tyle dam radę unieść.','>']]})[c.w.fin]}],
 kon:c=>[{todos:['La página que le faltaba a Inés está en la pared de su casa. Cada noche alguien la lee en voz alta, y las letras no se van.','Strona, której brakowało Inés, wisi na ścianie jej domu. Co wieczór ktoś czyta ją na głos i litery nie odchodzą.'],secreto:['La carta ha vuelto al informe de Inés. Solo lo sabéis ella y tú.','List wrócił do raportu Inés. Wiecie o tym tylko Ty i ona.'],ceniza:['La carta se quemó. En la ceniza queda una palabra: «vuelve».','List spłonął. W popiele zostało jedno słowo: „wraca”.']}[c.w.fin],
  c.w.como==='sola'?['Inés encontró sola su propia hebilla.','Inés samodzielnie poznała własną klamrę.']:['Inés supo por ti que la carta era suya.','Inés wie od Ciebie, że to jej list.']],
 zez:()=>({h:'2:00',kto:'Inés',es:'Tenía la cuerda en la mano. El viento gritaba. No tiré.',pl:'Lina leżała mi już w łapach. Wiatr wył. Nie pociągnęłam.'}),
 karta:c=>c.w.ruta&&c.w.ruta!=='luna'?{es:'Mandaba cartas desde muy lejos.',pl:'Przysyłała listy z bardzo daleka.',pr:0}:{es:'Iban a tocar para ella, una hora cada uno, hasta la mañana.',pl:'Mieli dla niej dzwonić, każdy po godzinie, aż do rana.',pr:1},
 plotka:c=>c.w.abre==='sin'?{kto:'luis',es:'Dicen que una carta se fue sola de la mesa de Inés. ¿Tú sabes algo?',pl:'Podobno list sam odszedł ze stołu Inés. Wiesz coś o tym?',tak:['La cogí yo. Ya ha vuelto a su sitio.','To ja go mam na sumieniu. Już wrócił na swoje miejsce.',['Bien. Las cosas que vuelven me tranquilizan. Son pocas.','Dobrze. Rzeczy, które wracają, mnie uspokajają. Jest ich niewiele.']],brnie:['Se la llevaría el viento.','Pewnie porwał go wiatr.',['El viento. En este pueblo, el viento tiene la culpa de todo.','Wiatr. W tej wsi wszystko jest winą wiatru.']]}:null,
 slad:c=>c.w.fin==='todos'?[pared()]:c.w.fin==='ceniza'?[talerz()]:[],
 stoi:c=>{const d=c.dz-c.z.dz;if(d<1)return null;
  if(c.w.fin==='todos'&&d%2===1){const id=['paco','ladron','maria','pedro','luz','luis'][(d>>1)%6];return{[id]:[...POCZTA(SCIANA[0],3.98),KI+PI,{dokl:1,h:[19.6,20.2],zaj:czyta(id)}],ines:[...POCZTA(SCIANA[0]+1.35,4.55),KI+PI-1.15,{dokl:1,h:[19.6,20.2],zaj:SLUCHA}]}}
  if(c.w.fin==='secreto'&&d%3===1)return{ines:[-11.3,-14.9,Math.atan2(-2.2,-2.6),{h:[14,14.4]}]};return null},
 potem:c=>({ines:{todos:['Anoche leyó Pedro. Lee despacio, como si midiera cada palabra.','Wczoraj wieczorem czytał Pedro. Czyta powoli, jakby mierzył każde słowo.'],secreto:['Hoy el barco no ha traído nada para ti. Ni para mí. Qué bien.','Łódź nie przywiozła dziś nic dla ciebie. Dla mnie też nie. Jak dobrze.'],ceniza:['Ayer sopló el viento y la ceniza no se movió. Yo tampoco.','Wczoraj wiało, a popiół się nie ruszył. Ja też nie.']}[c.w.fin],
  luz:['El papel lo recuerda todo. La gente necesita una vela.','Papier pamięta wszystko. Ludziom potrzebna jest świeca.'],
  ladron:c.w.fin==='todos'?['Yo leo la frase de la cuerda. Es la que me toca.','Ja czytam zdanie o linie. To moje.']:['Alguien sube a la torre algunas tardes. Pasos rápidos. Yo no digo nada.','Czasem po południu ktoś podchodzi pod wieżę. Szybkie kroki. Ja nic nie mówię.']})});

/* ---------- sceny ---------- */
/* „Primero la luna, después el ancla…”: można powiedzieć wszystko naraz albo po jednym */
const nazwa=k=>SE[k][0],Z=t=>t&&t[0].toUpperCase()+t.slice(1);
const INNE={ancla:['Si empieza en el puerto grande, la mandó alguien de un barco. Conozco una así: tardó tres años y dentro solo ponía «ya voy».','Jeśli zaczyna się w dużym porcie, wysłał go ktoś ze statku. Znam taki: szedł trzy lata, a w środku było tylko „już jadę”.'],
 tren:['Si empieza en el tren, la escribió alguien que se iba. Mi hermana me escribió una así. No la terminó: llegó su estación.','Jeśli zaczyna się w pociągu, napisał go ktoś, kto wyjeżdżał. Siostra wysłała mi taki. Jest niedokończony, bo dojechała do swojej stacji.'],
 palmera:['Si empieza en la palmera, viene del sur, de mi costa. Allí siempre escribimos cartas largas para decir que hace calor.','Jeśli zaczyna się od palmy, przyszedł z południa, z mojego wybrzeża. Tam zawsze piszemy długie listy o tym, że jest gorąco.'],
 mano:['La mano es para devolver. Una carta que empieza por la vuelta… Una vez tuve una: la escribió alguien antes de enfadarse.','Dłoń jest od zwracania. List, który zaczyna się od powrotu… Był kiedyś taki: ktoś go napisał, zanim się pokłócił.']};
export const SC_CARTA={
viaje(E,h){const R=wspolne(E,h,'r',[]),r=R.get;let bylo='',moje=0;const ust=n=>{bylo=n.join();R.set(n)};
  /* we dwoje każda osoba ma przed sobą inną część koperty */
  const obraz=()=>E.c(h).sam?'sobre':E.moja(0)?'sobreI':'sobreD';
  const pyt=()=>{const l=r(),n=l.length;const x=n?nazwa(l[n-1]):'',y=n?SE[l[n-1]][1].split(',')[0]:'';return n?[[`Primero, ${x}. ¿Y después?`,`Najpierw ${y}. A potem?`],[`Luego, ${x}. ¿Y después?`,`Dalej ${y}. A potem?`],[`Después, ${x}. ¿Y después?`,`Potem ${y}. I co dalej?`],[`${Z(x)}. Vale. ¿Y al final?`,`${Z(y)}. Dobrze. A na końcu?`]][n-1]:['¿Por dónde ha pasado? El sello de abajo es el primero. ¿Cuál es?','Którędy szedł? Pierwszy jest stempel, który leży na samym spodzie. Który to?']};
  const dodaj=l=>{const n=[...r()];for(const k of l)if(!n.includes(k)&&n.length<5)n.push(k);const [k]=l;E.G.poznaj(SE[k][0],SE[k][1],null,true);E.G.naGlos(null,l.map(k=>nazwa(k)).join(', '),l.map(k=>SE[k][1]).join(', '));moje=1;ust(n);E.G.DZ.wez();n.length===5?ocen(n):pokaz()};
  /* zła kolejność: stempel, który leży na wierzchu, nie mógł być wcześniej. Inny początek to inna, też prawdziwa historia */
  function ocen(n){const e=E.stan(h.id).e;E.trwam(h);bylo=n.join();moje=0;if(n[0]!=='luna'){const [es,pl]=INNE[n[0]];return E.G.mow('ines',es,pl,[{es:'Lo dejamos así.',pl:'Zostawmy tak.',hist:1,f:()=>E.dalej(h,e,{w:{ruta:n[0]},dec:['Lo dejamos así.','Zostawmy tak.',es,pl]})},{es:'Miro otra vez.',pl:'Spojrzę jeszcze raz.',hist:1,f:()=>{E.koniec();ust([])}}],{hist:1,przed:obrazekCarta(obraz())})}
    const i=n.findIndex((k,i)=>k!==SELLOS[i]);if(i<0)return E.G.mow('ines','La luna es mi sello. Entonces esta carta salió de aquí, de mi buzón. Y la mano la mandó de vuelta.','Księżyc to mój stempel. Czyli ten list wyszedł stąd, z mojej skrzynki. A dłoń odesłała go z powrotem.',[{es:'La escribió alguien del pueblo.',pl:'Napisał go ktoś ze wsi.',hist:1,f:()=>E.dalej(h,e,{w:{ruta:'luna'}})}],{hist:1,przed:obrazekCarta(obraz())});
    const a=n[i],b=SELLOS[SELLOS.indexOf(a)-1];ust(n.slice(0,i));const f=()=>{E.koniec();pokaz()};E.G.mow('ines',`Espera. ${Z(nazwa(a))} está encima ${('de '+nazwa(b)).replace('de el ','del ')}, ¿lo ves? Entonces pasó después.`,`Zaraz. ${Z(SE[a][1].split(',')[0])} leży na wierzchu, a pod spodem jest ${SE[b][1].split(',')[0]}. Czyli to było później.`,[{es:'Es verdad.',pl:'To prawda.',f}],{hist:1,przed:obrazekCarta(obraz())})}
  const slysz=(t,k)=>{if(!k)return false;for(const x of t){const l=Object.keys(SE).filter(s=>!r().includes(s)).map(s=>{const w=E.G.slowaZ(x);return[s,w.findIndex(a=>a===SE[s][2]||E.parsuj(a,[[[s,SE[s][2]]]]))]}).filter(q=>q[1]>=0).sort((a,b)=>a[1]-b[1]).map(q=>q[0]);if(l.length){E.G.przestan();dodaj(l);return true}}return false};
  const pokaz=()=>{const n=r();if(n.length>=5)return ocen(n);const [es,pl]=pyt();E.trwam(h);bylo=n.join();E.G.mow('ines',es+(!n.length&&!E.c(h).sam?' Cada persona ve solo una parte del sobre.':''),pl+(!n.length&&!E.c(h).sam?' Każda osoba widzi tylko część koperty.':''),[...Object.keys(SE).sort().filter(k=>!n.includes(k)).map(k=>({es:Z(nazwa(k))+'.',pl:SE[k][1],tem:[nazwa(k),SE[k][1],SE[k][2]],hist:1,nieMow:1,f:()=>dodaj([k])})),...(n.length?[{es:'Empezamos otra vez.',pl:'Zacznijmy od nowa.',tem:['otra vez','jeszcze raz','empezamos empezar nuevo'],hist:1,nieMow:1,f:()=>{ust([]);pokaz()}}]:[]),{es:'Ahora no.',pl:'Nie teraz.',hist:1,nieMow:1,f:()=>E.koniec()}],{hist:1,cicho:n.length>0&&moje===0,probuj:slysz,slowa:Object.values(SE).map(s=>s[0]),przed:obrazekCarta(obraz())});moje=0};
  return{rek:()=>[LIST()],npc:()=>({ines:INES()}),opcje:id=>id==='ines'?[[['Ya sé por dónde ha pasado la carta.','Wiem już, którędy szedł ten list.'],()=>{moje=1;pokaz()}]]:[],
    /* druga osoba właśnie coś dodała: moja kartka idzie dalej razem z jej kartką */
    tyk(){if(E.trwa()?.id===h.id&&E.G.otwarte()&&!moje&&r().join()!==bylo)pokaz()},
    oferty(daje,patrzy,of){const p=LIST(),s=patrzy(p.x,p.y,p.z,3.1,.55,[.25,.35,.16]);if(s)daje(s*1.02,()=>of('el sobre','koperta','Mira los sellos',()=>{E.G.poznaj('el sobre','koperta',null,true);E.G.mow(null,'Cada sello tapa un poco el anterior.','Każdy stempel trochę zasłania poprzedni.',[{es:'Vale.',pl:'Dobrze.',f(){}}],{hist:1,przed:obrazekCarta(obraz())})}))},
    miejsce:()=>POCZTA(-1.1,5.6),start:pokaz}},
/* czytanie przy świecy: widać tylko to, przy czym jest płomień, a zostaje to, co ktoś powie */
contraluz(E,h){const D=wspolne(E,h,'d',0),n=D.get,con=()=>E.c(h).w.abre==='con',sam=()=>E.c(h).sam;let bylo=-1,czyta=0,slucham=0;
  /* lewe połówki należą do pierwszej osoby, prawe do drugiej; w pojedynkę prawe czyta Luz */
  /* płomień naprawdę oświetla stolik, kiedy Luz stoi z listem */
  let la=null;const swieci=()=>{if(la)return;const [x,q]=LUZ(.70,5.0),e=E.stan(h.id).e;la=Object.assign(X.V(x,X.H(...LUZ(0,0))+1.08,q),{dom:null,wsr:1,pali:()=>{const z=E.stan(h.id);return !!z&&!z.kon&&z.e===e&&E.G.npc.luz?.zaj===OGIEN},moc0:3.6});X.lampy.push(la)};
  const moje=k=>k%2===0?E.moja(0):!sam()&&E.moja(1),cz=k=>CARTA[k>>1][k&1];
  const trafione=(t,k)=>{const w=cz(k)[2],s=w.filter(x=>E.parsuj(t,[[['k',x]]])).length;return s>=Math.min(w.length,w.length>2?2:1)};
  const powiedz=k=>{const [es,pl]=cz(k);E.G.DZ.wez();E.G.naGlos(null,es,pl);bylo=k+1;D.set(k+1);if(sam()&&k%2===0)return odpLuz(k+1);if(k>=7)return koniec();czekam()};
  /* Luz odpowiada swoją połową, tak że razem wychodzi całe zdanie */
  const odpLuz=k=>{const [es,pl]=cz(k),[a,b]=cz(k-1);czyta=1;D.set(k+1);bylo=k+1;E.G.mow('luz','… '+es,`${b} ${pl}`,[{es:'Sigue, por favor.',pl:'Dalej',f:()=>{czyta=0;k>=7?koniec():pokaz()}}],{hist:1,przed:swiatlo(n,()=>false)})};
  const slysz=(t,k)=>{if(!k)return false;const i=n();for(const x of t)if(trafione(x,i)){E.G.przestan();powiedz(i);return true}return false};
  const pokaz=()=>{const k=n();slucham=0;if(k>=8)return koniec();if(sam()&&k%2)return odpLuz(k);E.trwam(h);if(!moje(k))return czekam();bylo=k;const [es,pl,w]=cz(k),T=SLOWO[k];
    const wst=[['Yo muevo la vela. Tú di en voz alta lo que veas.','Ja przesuwam świecę. Ty mów na głos to, co widzisz.'],['Otra línea. Despacio, que la llama no corre.','Następny wiersz. Powoli, płomień się nie spieszy.'],['Aquí aprieta más. ¿Qué pone?','W tym miejscu pióro naciskało mocniej. Co tam jest?'],['La última. La letra ya casi no tiene fuerza.','Ostatni. To pismo nie ma już prawie siły.']][k>>1];
    E.G.mow('luz',...wst,[{es,pl,tem:T,hist:1,nieMow:1,f:()=>powiedz(k)},{es:'Ahora no.',pl:'Nie teraz.',hist:1,nieMow:1,f:()=>E.koniec()}],{hist:1,probuj:slysz,slowa:[es],przed:swiatlo(n,moje)})};
  /* kolej drugiej osoby: moja strona kartki jest ciemna, słychać tylko głos */
  function czekam(){bylo=n();E.trwam(h);E.G.mow('luz','Esa mitad solo se ve desde el otro lado. Escucha.','Tę połowę widać tylko z drugiej strony. Posłuchaj.',[{es:'Vale, escucho.',pl:'Dobrze, słucham.',f:()=>{slucham=1}}],{hist:1,przed:swiatlo(n,()=>false)})}
  const koniec=()=>{const e=E.stan(h.id).e;bylo=8;E.rozmowa(h,e,[
    ...(con()?[[null,'Inés está de espaldas, con las manos en las orejas. No se ha movido ni una vez.','Inés stoi tyłem i zatyka sobie uszy. Ani razu nie drgnęła.']]:[]),
    ['luz','El papel lo guarda todo. Mira la esquina: hay otra marca, y no es de una pluma.','Papier przechowuje wszystko. Spójrz w róg: jest tam jeszcze jeden ślad, i to nie po piórze.',[['Parece una hebilla.','Wygląda jak klamra.','a',{w:{hebilla:1}}],['Parece una mesa pequeña.','Wygląda jak mały stolik.','b',{w:{hebilla:0}}]],{obraz:'hebilla'}],
    ['@b','luz','Ojalá. No había mesa. Es una hebilla, y le falta una esquina.','Dobrze by było. Stołu nie było. To klamra, i brakuje jej jednego rogu.','c'],
    ['@a','luz','Una hebilla rota. Entonces no había mesa: el papel estaba encima de otra cosa.','Ułamana klamra. Czyli stołu nie było, a kartka leżała na czymś innym.'],
    ['@c','luz','Alguien escribió de pie, deprisa y de noche. Busca a esa persona y devuélvele su carta.','Ktoś pisał na stojąco, w pośpiechu i w nocy. Znajdź tę osobę i oddaj jej list.','>']],'luz',k=>E.dalej(h,e,k))};
  return{rek:()=>[],npc:()=>({luz:[...LUZ(.80,4.12),KL,{dokl:1,zaj:OGIEN}],...(con()?{ines:[...LUZ(-.75,5.05),KL+.35,{dokl:1,zaj:USZY}]}:{})}),
    opcje:id=>id==='luz'?[[['Quiero leer una carta sin letras.','Chcę przeczytać list bez liter.'],()=>{const k=n();if(k)return pokaz();E.trwam(h);E.G.mow('luz','Las letras se van, pero el camino de la pluma se queda. Quien aprieta mucho deja el papel lleno de surcos.','Litery odchodzą, ale droga pióra zostaje. Kto mocno naciska, zostawia w papierze rowki.',[{es:'Sigue, por favor.',pl:'Dalej',f:()=>E.G.mow('luz','Yo pongo la luz y tú pones la voz: aquí solo se quedan las palabras que alguien dice.'+(sam()?' Desde mi lado veo la otra mitad.':' Cada persona ve una mitad.'),'Ja daję światło, a Ty głos. Tutaj zostają tylko te słowa, które ktoś wypowie.'+(sam()?' Drugą połowę widzę ze swojej strony.':' Każda osoba widzi jedną połowę.'),[{es:'Empezamos.',pl:'Zaczynamy.',f:()=>pokaz()}],{hist:1})}],{hist:1})}]]:id==='ines'&&con()?[[['¿Oyes algo, Inés?','Słychać coś, Inés?'],()=>E.G.mow('ines','¿Qué? No oigo nada. Solo el viento. ¿Has dicho «cuerda»? Yo no he oído nada.','Co? Nic nie słyszę. Tylko wiatr. Była mowa o linie? Ja nic nie słyszę.',[{es:'Nada, nada.',pl:'Nic, nic.',f(){}}],{hist:1})]]:[],
    /* druga osoba powiedziała swoją połowę: teraz ja */
    tyk(){swieci();const k=n();if(E.trwa()?.id===h.id&&!czyta&&!sam()&&k!==bylo&&(E.G.otwarte()||slucham&&moje(k)&&Math.hypot(E.G.ja.x-LUZ(.8,4.7)[0],E.G.ja.z-LUZ(.8,4.7)[1])<5))pokaz()},
    miejsce:()=>LUZ(.80,5.7),start:pokaz}}
};
/* dymek przy każdej połówce: jedno słowo, od którego da się zacząć */
const SLOWO=[['leer','czytać','lees'],['olvidar','zapominać','olvidar empezado'],['la cuerda','lina','cuerda tirar'],['a las dos','o drugiej','dos noche'],['en la mano','w ręce','mano cuerda'],['el miedo','strach','miedo viento'],['volver','wracać','vuelve siempre'],['no olvidar','nie zapominać','olvides']];
