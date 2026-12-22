/* Dane otwartego świata: słowo → [obrazek, okolica]. Słowa bez obrazka uczą mieszkańcy. */
window.SWIAT_OBIEKTY=(()=>{
const t=`
rynek|el desayuno 🍳|la cuchara 🥄|el tenedor 🍴|el cuchillo 🔪|el queso 🧀|el bocadillo 🥪|el abrelatas 🥫|la tarjeta 💳|el sueldo 💵|la sobremesa ☕|el soborno ✉️|el presupuesto 🧮|la apuesta 🎲|la resaca 🍻|la enjundia 🍲|el paniaguado 🍞|el batiburrillo 🥗
wies|la ventana 🪟|la silla 🪑|el gato 🐈|el cumpleaños 🎂|la escuela 🏫|el bolígrafo 🖊️|el baño 🛁|el coche 🚗|el rascacielos 🏢|el ordenador 💻|la boda 💒|el billete 🎫|el bolsillo 👖|el enchufe 🔌|el despertador ⏰|el rompecabezas 🧩|el bombero 🚒|el ladrillo 🧱|mudarse 📦|el altavoz 🔊|la bombilla 💡|el ajedrez ♟️|la basura 🗑️|el compromiso 🤝|el rechazo 🛑|el barrio 🏘️|el ensayo 🎻|el esbozo ✏️|el chantaje ☎️|el estribillo 🎤|el inquilino 🔑|el embotellamiento 🚦|fingir 🎭|el aguafiestas 🎈|tergiversar 📰|el umbral 🚪|hogareño 🛋️|el desenlace 🎬|la prosapia 🛡️|procrastinar 📅|el galimatías 🧶|acérrimo 📣|inexorable ⏳
farma|el perro 🐕|la leche 🥛|la manzana 🍎|la verdura 🥦|el aceite 🫒|la sandía 🍉|la naranja 🍊|el desarrollo 🌱|la herramienta 🛠️|la zanahoria 🥕|la cosecha 🌾|terco 🐐|el sinsabor 🍋|despotricar 🐎|pírrico 🐘
las|la llave 🗝️|el ojo 👁️|la mochila 🎒|enamorarse 💘|el orgullo 🦚|la esperanza 🕯️|averiguar 🔍|la pesadilla 👻|la trampa 🪤|la telaraña 🕸️|el atajo 🥾|desapercibido 🦎|la perspicacia 🦉|el correveidile 🦜|siniestro 🦇|pusilánime 🐇|la entelequia 🦄|el ápice 🐞|el busilis ❓
gory|el invierno ☃️|la cabeza 🗿|la lluvia 🌧️|la nevera 🧊|el paracaídas 🪂|la izquierda ⬅️|el éxito 🏆|rendirse 🏳️|ojalá 🌠|la hazaña 🧗|el hallazgo 🏺|el entorno 🏞️|el aguacero ⛈️|el escalofrío 🥶|la víspera 🎄|socavar ⛏️|sobrecogedor ⚡|el rencor 🌵|la hecatombe 🌋|el escrúpulo 💍|draconiano 🐉|aquilatar 💎|amilanarse 🦅|inefable 🌈|la quimera 🐲|el ostracismo ⚱️
plaza|el paraguas ☂️|la playa 🏖️|el pescado 🐟|la maleta 🧳|el aeropuerto 🛫|amanecer 🌅|la tregua 🕊️|ahogarse 🛟|los altibajos 🎢|hacer hincapié 👣|zarpar ⛵|el vaivén 🌊|la zozobra 🚣|efímero 🫧|pertinaz ☔`;
const o={};
for(const l of t.trim().split('\n')){const [okolica,...w]=l.split('|');for(const x of w){const i=x.lastIndexOf(' ');o[x.slice(0,i)]=[x.slice(i+1),okolica]}}
return o;
})();
window.SWIAT_OKOLICE={rynek:'na rynku w wiosce',wies:'w wiosce',farma:'na farmie, na wschodzie',las:'w lesie, na zachodzie',gory:'w górach, na północy',plaza:'na plaży, na południu'};
/* mieszkańcy: id, obrazek, imię, okolica, x, y */
window.SWIAT_NPC=[
 ['rosa','👵','Abuela Rosa','wies',48,38],
 ['luis','👨‍🏫','Profesor Luis','wies',63,50],
 ['paco','👨‍🍳','Paco','rynek',58,44],
 ['ines','👮‍♀️','Inés','wies',50,49],
 ['maria','👩‍🌾','María','farma',97,52],
 ['pedro','🧑‍🔧','Pedro','farma',98,63],
 ['duende','🧝','Duende','las',20,40],
 ['mar','🧜‍♀️','Marina','plaza',58,84],
 ['luz','🧙‍♀️','Maga Luz','gory',50,14],
 ['ladron','🥷','El Ladrón','las',30,32]
];
window.SWIAT_TEKSTY={
 hej:[['¡Hola! ¿Qué tal?','Cześć! Co słychać?'],['¡Buenos días, viajero!','Dzień dobry, wędrowcze!'],['¡Qué bien verte!','Jak dobrze Cię widzieć!'],['Hace buen tiempo, ¿verdad?','Ładna pogoda, prawda?']],
 maga:['Conozco palabras legendarias. ¿Te atreves?','Znam legendarne słowa. Odważysz się?'],
 foto:[s=>[`Necesito una foto: «${s}». ¿Me ayudas?`,'Potrzebuję zdjęcia tej rzeczy. Pomożesz mi?'],s=>[`Busco «${s}». ¿Puedes hacerle una foto?`,'Szukam tego. Zrobisz temu zdjęcie?']],
 ogien:['Está muy oscuro. ¿Enciendes tres setas mágicas?','Jest bardzo ciemno. Zapalisz trzy magiczne grzyby?'],
 glaz:['Hay demasiadas piedras. ¿Rompes tres?','Jest za dużo głazów. Rozbijesz trzy?'],
 zlodziej:['¡El ladrón corre muy rápido! ¿Lo detienes?','Złodziej biega bardzo szybko! Zatrzymasz go?'],
 czekam:['Todavía te espero.','Wciąż na Ciebie czekam.'],
 dzieki:['¡Muchas gracias! ¡Eres genial!','Bardzo dziękuję! Świetna robota!'],
 pelno:['Ya tienes tres tareas.','Masz już trzy zadania.'],
 zlapany:['¡Vale, vale! Me rindo.','Dobra, dobra! Poddaję się.'],
 auc:['¡Ay!','¡Quema!','¡Oye!','¡Cuidado!'],trzesie:['¡Ay, ay, ay!','¡Socorro!','¡Tiembla todo!'],mroz:['¡Qué frío!','¡Brrr!']
};
/* grafiki ze Squishy Przygody: mieszkańcy, słowa i zastępstwa dla postaci, które mają tylko emoji */
window.SWIAT_SQ={
 npc:{rosa:'owca',luis:'ptak',paco:'jurek',ines:'tymek',maria:'krowa',pedro:'smyk',duende:'bebniak',mar:'bablo',luz:'swietlik',ladron:'lis'},
 slowa:{'el cumpleaños':'prezent','el estribillo':'mikrofon','el éxito':'gwiazdka','el ensayo':'pianino','pírrico':'E','terco':'koza','pusilánime':'krolik','la tregua':'ptak-lot','el aguacero':'chmurka-smutna','inefable':'chmurka-wesola','el vaivén':'hustawka','el desarrollo':'paproc','el rencor':'zator','la hecatombe':'pekniete'},
 gracz:{czesio:'C',dino:'D',ela:'E',fela:'F',gucio:'G',adas:'A',hania:'H',toro:'E',lince:'C',flamenco:'D',zorro:'F',alpaca:'H',guacamayo:'A',tortuga:'C',pulpo:'D'}
};
/* zwierzęta: hiszpańska nazwa, polska, wysokość w polach */
window.SWIAT_ZWIERZETA={jelen:['el ciervo','jeleń',1.75],sarna:['el corzo','sarna',1.3],los:['el alce','łoś',1.85],lis:['el zorro','lis',.95],krolik:['el conejo','królik',.8],krowa:['la vaca','krowa',1.45],owca:['la oveja','owca',1.1],koza:['la cabra','koza',1.1],ges:['el ganso','gęś',1.05]};
/* budowa domu: od ilu słów, po hiszpańsku, po polsku */
window.SWIAT_DOM=[[0,'la tierra','wypielona ziemia'],[3,'el hoyo','dziura'],[6,'el hoyo grande','większa dziura'],[10,'las tuberías','rury'],[15,'el cemento','cement'],[20,'los ladrillos','niskie ściany'],[26,'las paredes','wysokie ściany'],[32,'las ventanas y la puerta','okna i drzwi'],[38,'el tejado','dach'],[45,'la fachada','elewacja']];
/* meble: od ilu słów, po hiszpańsku, po polsku, pole w domu */
window.SWIAT_MEBLE=[[50,'la alfombra','dywan',3,2],[55,'la cama','łóżko',1,1],[60,'la cocina','kuchenka',2,1],[65,'la mesa','stół',5,2],[70,'el sofá','kanapa',5,1],[75,'la estantería','regał',3,1],[80,'la planta','roślina',1,3],[85,'el piano','pianino',4,1]];
/* sklep z meblami: po hiszpańsku, po polsku, cena w monetach */
window.SWIAT_SKLEP=[['la silla','krzesło',8],['la lámpara','lampa',10],['la planta','roślina',10],['la alfombra','dywan',12],['el escritorio','biurko',16],['la mesa','stół',16],['la cama','łóżko',18],['la nevera','lodówka',18],['la cocina','kuchenka',20],['el armario','szafa',20],['la estantería','regał',20],['el sofá','kanapa',22],['el televisor','telewizor',26],['la bañera','wanna',28],['el acuario','akwarium',32],['la chimenea','kominek',36],['el piano','pianino',45]];
/* kto wynajmie dom i czego w nim potrzebuje */
window.SWIAT_LOKATORZY={rosa:['la cama','la cocina','la chimenea'],luis:['la cama','el escritorio','la estantería'],paco:['la cama','la cocina','la nevera'],ines:['la cama','el armario','el televisor'],maria:['la cama','la mesa','la planta'],pedro:['la cama','la mesa','la nevera'],mar:['la cama','la bañera','el acuario'],luz:['la cama','la lámpara','la estantería']};
/* potwory nocne: po hiszpańsku, po polsku, życie, szybkość, od poziomu, grafika */
window.SWIAT_POTWORY={cien:['la sombra','cień',2,2.3,1,null],chmura:['la nube furiosa','wściekła chmura',2,2.9,3,'chmurka-smutna'],glaz:['el monstruo de piedra','kamienny potwór',4,1.7,4,'zator']};
/* rozmowy z wyborem: kwestia mieszkańca, potem odpowiedzi; + pasuje, - nie pasuje */
window.SWIAT_ROZMOWY=(()=>{
const t=`
rosa
¡Hola, cariño! ¿Tienes hambre? = Cześć, kochanie! Chce Ci się jeść?
+Sí, tengo mucha hambre. = Tak, bardzo chce mi się jeść.
+No, gracias. Ya he comido. = Nie, dziękuję. Jestem po jedzeniu.
-Tengo doce años de pan. = Mam dwanaście lat chleba.
-Sí, hace mucho sol. = Tak, jest bardzo słonecznie.
He hecho una tortilla. ¿Cómo la quieres? = Zrobiłam tortillę. Jaką chcesz?
+Con cebolla, por favor. = Z cebulą, poproszę.
+Sin cebolla, si puede ser. = Bez cebuli, jeśli można.
-Vivo en la tercera planta. = Mieszkam na trzecim piętrze.
-A las ocho y media. = O wpół do dziewiątej.
¡Qué bien comes! ¿Quieres repetir? = Jak ładnie jesz! Chcesz dokładkę?
+Sí, está riquísima. = Tak, jest przepyszna.
+No puedo más, estoy lleno. = Już nie mogę, najadłem się.
-Encantado, me llamo tortilla. = Miło mi, nazywam się tortilla.
-Está cerrado los lunes. = W poniedziałki zamknięte.
luis
Buenos días. ¿Cuánto tiempo llevas estudiando español? = Dzień dobry. Od jak dawna uczysz się hiszpańskiego?
+Llevo dos años. = Od dwóch lat.
+Acabo de empezar. = Dopiero zaczynam.
-Llevo una chaqueta azul. = Mam na sobie niebieską kurtkę.
-Está a dos kilómetros. = To dwa kilometry stąd.
¿Qué es lo más difícil para ti? = Co jest dla Ciebie najtrudniejsze?
+Los verbos irregulares. = Czasowniki nieregularne.
+Entender a la gente cuando habla rápido. = Rozumienie ludzi, gdy szybko mówią.
-La más alta es mi hermana. = Najwyższa jest moja siostra.
-Un café con leche, gracias. = Kawę z mlekiem, dziękuję.
Mi consejo: habla sin miedo. ¿De acuerdo? = Moja rada: mów bez strachu. Zgoda?
+De acuerdo, lo intentaré. = Zgoda, spróbuję.
+Tiene razón, profesor. = Ma pan rację, profesorze.
-No tengo hermanos. = Nie mam rodzeństwa.
-Ayer llovió en Madrid. = Wczoraj w Madrycie padało.
paco
¡Buenas! ¿Qué te pongo? = Witam! Co podać?
+Un zumo de naranja, por favor. = Sok pomarańczowy, poproszę.
+Ponme una de croquetas. = Poproszę porcję krokietów.
-Me pongo nervioso. = Denerwuję się.
-Pongo la mesa en el jardín. = Nakrywam do stołu w ogrodzie.
¿Para tomar aquí o para llevar? = Na miejscu czy na wynos?
+Para tomar aquí. = Na miejscu.
+Para llevar, tengo prisa. = Na wynos, spieszę się.
-Para mi cumpleaños. = Na moje urodziny.
-Llevo gafas. = Noszę okulary.
Son cuatro euros con cincuenta. = Cztery euro pięćdziesiąt.
+Aquí tiene. Quédese con el cambio. = Proszę. Reszty nie trzeba.
+¿Puedo pagar con tarjeta? = Mogę zapłacić kartą?
-Son mis primos de Sevilla. = To moi kuzyni z Sewilli.
-Tengo cuarenta y cinco. = Mam czterdzieści pięć lat.
ines
¡Alto! ¿Adónde vas con tanta prisa? = Stój! Dokąd tak pędzisz?
+Voy al mercado. = Idę na rynek.
+Perdone, llego tarde. = Przepraszam, mam już spóźnienie.
-Vengo de una familia grande. = Pochodzę z dużej rodziny.
-Me gusta más el rojo. = Bardziej podoba mi się czerwony.
Busco a un ladrón. ¿Has visto algo raro? = Szukam złodzieja. Rzuciło Ci się w oczy coś dziwnego?
+Sí, ha corrido hacia el bosque. = Tak, pobiegł w stronę lasu.
+No, no he visto nada. = Nie, nic nie rzuciło mi się w oczy.
-Sí, es muy raro el filete. = Tak, stek jest mocno krwisty.
-He visto esa película tres veces. = Widziałem ten film trzy razy.
Si lo ves, ¿qué vas a hacer? = Jeśli go zobaczysz, co zrobisz?
+La llamaré enseguida. = Od razu do pani zadzwonię.
+Lo congelaré y lo atraparé. = Zamrożę go i złapię.
-Lo haré con harina y huevos. = Zrobię go z mąki i jajek.
-Me levanté a las siete. = Wstałem o siódmej.
maria
¡Qué calor! Las vacas tienen sed. ¿Me echas una mano? = Ale upał! Krowy chcą pić. Pomożesz mi?
+Claro, ¿qué hago? = Jasne, co mam zrobić?
+Ahora no puedo, lo siento. = Teraz nie mogę, przykro mi.
-Tengo dos manos y dos pies. = Mam dwie ręce i dwie nogi.
-La vaca es de mi tío. = Krowa jest mojego wujka.
Lleva este cubo de agua al establo. = Zanieś to wiadro wody do obory.
+Vale, ahora mismo. = Dobrze, już idę.
+¡Uf, cómo pesa! = Uff, ale ciężkie!
-El agua hierve a cien grados. = Woda wrze w stu stopniach.
-Prefiero el establo sin azúcar. = Wolę oborę bez cukru.
Muchas gracias. ¿Quieres leche fresca? = Bardzo dziękuję. Chcesz świeżego mleka?
+Sí, me encanta la leche. = Tak, uwielbiam mleko.
+No, gracias. Soy alérgico. = Nie, dziękuję. Mam alergię.
-Sí, hace fresco esta noche. = Tak, dziś w nocy jest chłodno.
-De nada, está en el garaje. = Nie ma za co, jest w garażu.
pedro
Oye, ¿sabes usar un martillo? = Słuchaj, umiesz używać młotka?
+Sí, estoy construyendo mi casa. = Tak, buduję swój dom.
+Más o menos. Siempre me doy en el dedo. = Tak sobie. Zawsze trafiam w palec.
-Sí, lo conozco desde pequeño. = Tak, znam go od dziecka.
-El martillo canta muy bien. = Młotek bardzo ładnie śpiewa.
Primero hay que cavar. ¿Qué viene después? = Najpierw trzeba kopać. Co jest potem?
+Las tuberías y el cemento. = Rury i cement.
+No lo sé, tú eres el experto. = Nie wiem, Ty tu jesteś ekspertem.
-Después de comer duermo la siesta. = Po jedzeniu ucinam sobie drzemkę.
-Primero el tejado y luego el hoyo. = Najpierw dach, a potem dziura.
¡Exacto! Y recuerda: sin prisa, pero sin pausa. = Właśnie! I pamiętaj: bez pośpiechu, ale bez przerwy.
+Buen consejo, gracias. = Dobra rada, dziękuję.
+Lo tendré en cuenta. = Wezmę to pod uwagę.
-La cuenta, por favor. = Rachunek poproszę.
-No recuerdo su apellido. = Nie pamiętam pana nazwiska.
duende
Psst... ¿Quién anda por mi bosque? = Psst... Kto chodzi po moim lesie?
+Soy yo, vengo en son de paz. = To ja, przychodzę w pokoju.
+Perdona, me he perdido. = Przepraszam, nie znam drogi.
-Ando buscando piso en el centro. = Szukam mieszkania w centrum.
-Son las tres y cuarto. = Jest kwadrans po trzeciej.
Adivina: vuelo sin alas y lloro sin ojos. ¿Qué soy? = Zgadnij: latam bez skrzydeł i płaczę bez oczu. Czym jestem?
+¡La nube! = Chmurą!
-¡La llave! = Kluczem!
-¡El gato! = Kotem!
-¡La mesa! = Stołem!
¡Muy listo! Te has ganado un secreto. = Bystra głowa! Należy Ci się sekret.
+Soy todo oídos. = Zamieniam się w słuch.
+Prometo no contárselo a nadie. = Obiecuję nikomu nie mówić.
-No oigo nada, está oscuro. = Nic nie słyszę, jest ciemno.
-Ya estoy listo para la ducha. = Już mogę iść pod prysznic.
mar
¡Hola desde el mar! ¿Sabes nadar? = Pozdrowienia z morza! Umiesz pływać?
+Sí, nado todos los veranos. = Tak, pływam każdego lata.
+No, me da miedo el agua. = Nie, boję się wody.
-Sí, no hay nada en la nevera. = Tak, w lodówce nic nie ma.
-De nada, señora. = Nie ma za co, proszę pani.
Hoy hay muchas olas. ¿Qué te apetece hacer? = Dziś są duże fale. Na co masz ochotę?
+Me apetece hacer surf. = Mam ochotę na surfing.
+Prefiero tomar el sol. = Wolę się opalać.
-Me apellido García. = Nazywam się García.
-Hola, hola, ¿quién es? = Halo, halo, kto mówi?
¡Ponte crema, que el sol quema! = Posmaruj się kremem, bo słońce parzy!
+Es verdad, casi se me olvida. = To prawda, prawie wyleciało mi to z głowy.
+Ya me la he puesto, gracias. = Krem już mam na sobie, dzięki.
-La crema de calabaza está fría. = Zupa krem z dyni jest zimna.
-Quemé las tostadas ayer. = Wczoraj przypaliłem tosty.
luz
Te esperaba. ¿Crees en la magia? = Czekałam na Ciebie. Wierzysz w magię?
+Desde que llegué aquí, sí. = Odkąd tu jestem, tak.
+Hasta que no lo vea, no lo creeré. = Nie uwierzę, dopóki nie zobaczę.
-Creo que queda uno en el armario. = Chyba został jeden w szafie.
-Sí, crezco muy rápido. = Tak, bardzo szybko rosnę.
Si pudieras pedir un deseo, ¿qué pedirías? = Gdyby można było mieć jedno życzenie, jakie byłoby Twoje?
+Pediría hablar todos los idiomas. = Znać wszystkie języki.
+Me gustaría poder volar. = Dobrze byłoby umieć latać.
-Pedí una pizza anoche. = Wczoraj wieczorem zamówiłem pizzę.
-Pido perdón por el ruido. = Przepraszam za hałas.
Ojalá se cumpla. Ten cuidado de noche. = Oby się spełniło. Uważaj w nocy.
+No te preocupes, llevo mi escudo. = Nie martw się, mam tarczę.
+Gracias, encenderé las setas. = Dziękuję, zapalę grzyby.
-Ojalá fuera ayer lunes. = Oby wczoraj był poniedziałek.
-Cumplo años en mayo. = Mam urodziny w maju.`;
const r={};let n=null,k=null;const p=s=>{const i=s.indexOf(' = ');return[s.slice(0,i),s.slice(i+3)]};
for(const l of t.trim().split('\n')){if(!l.includes(' = ')){n=r[l]=[];continue}if(/^[+-]/.test(l))k.o.push([l[0]==='+',...p(l.slice(1))]);else n.push(k={m:p(l),o:[]})}
return r;
})();
