/* Treść gry: rzeczy, plony, ryby, mieszkańcy, ich prośby i rozmowy. Napisy: [po hiszpańsku, po polsku]. */
export const RZECZY={ // id → [hiszpański, polski, znaczek, cena w monetach]
 madera:['la madera','drewno','🪵',5],piedra:['la piedra','kamień','🪨',3],cobre:['el cobre','miedź','🟠',10],hierro:['el hierro','żelazo','⚙️',14],oro:['el oro','złoto','✨',34],cristal:['el cristal','kryształ','💎',28],reliquia:['el tesoro','skarb','🏺',70],
 plata:['la plata','srebro','🥈',24],cuarzo:['el cuarzo','kwarc','🔷',16],calcita:['la calcita','kalcyt','🔶',9],yeso:['el yeso','gips','⬜',6],
 tomate:['el tomate','pomidor','🍅',11],zanahoria:['la zanahoria','marchewka','🥕',9],maiz:['el maíz','kukurydza','🌽',14],calabaza:['la calabaza','dynia','🎃',22],fresa:['la fresa','truskawka','🍓',16],
 naranja:['la naranja','pomarańcza','🍊',6],miel:['la miel','miód','🍯',18],huevo:['el huevo','jajko','🥚',4],
 sardina:['la sardina','sardynka','🐟',9],dorada:['la dorada','dorada','🐠',18],trucha:['la trucha','pstrąg','🎣',15],pulpo:['el pulpo','ośmiornica','🐙',36],bota:['la bota vieja','stary but','🥾',1]};
export const PLONY={tomate:4,zanahoria:3,maiz:5,calabaza:9,fresa:6}; // cena nasion
export const NARZEDZIA={ // id → [hiszpański, polski, znaczek, co robi]
 mano:['la mano','ręka','✋','Habla, coge cosas y abre puertas.'],camara:['la cámara','aparat','📷','Haz fotos y aprende palabras.'],hacha:['el hacha','siekiera','🪓','Corta árboles.'],pico:['el pico','kilof','⛏️','Pica en las cuevas.'],azada:['la azada','motyka','🌱','Remueve la tierra y siembra.'],regadera:['la regadera','konewka','💧','Riega las plantas.'],cana:['la caña de pescar','wędka','🎣','Pesca.'],pala:['la pala','łopata','⛏','Allana la tierra en tu parcela.'],permiso:['el permiso','pozwolenie','📜','Busca un sitio y mira al suelo.']};
export const RYBY={morze:[['sardina',5],['dorada',3],['pulpo',1],['bota',1]],rzeka:[['trucha',6],['bota',1]],lago:[['trucha',5],['bota',2]]};
/* etapy domu: słowa do przetłumaczenia i materiały; ostatnie słowo nazywa część domu */
export const BUDOWA=[
 {sl:[['la piedra','kamień'],['el suelo','podłoga']],koszt:{piedra:4}},
 {sl:[['el ladrillo','cegła'],['la pared','ściana']],koszt:{piedra:6,madera:4}},
 {sl:[['la madera','drewno'],['la puerta','drzwi']],koszt:{madera:6}},
 {sl:[['el vidrio','szkło'],['la ventana','okno']],koszt:{madera:4,monety:30}},
 {sl:[['la teja','dachówka'],['el techo','sufit'],['el tejado','dach']],koszt:{madera:12,monety:40}},
 {sl:[['el humo','dym'],['el fuego','ogień'],['la chimenea','kominek']],koszt:{piedra:12,monety:40}},
 {sl:[['la luz','światło'],['la lámpara','lampa']],koszt:{hierro:2,monety:50}},
 {sl:[['la semilla','nasiono'],['la hierba','trawa'],['el jardín','ogród']],koszt:{madera:6,monety:60}}];
/* mieszkańcy: a – zwierzę, h – wzrost, sz – słowo z szyldu */
export const LUDZIE={
 rosa:{a:'rosa',h:1.3,i:'Tía Rosa',pl:'ciocia Rosa'},
 paco:{a:'jurek',h:1.15,i:'Paco',pl:'piekarz',mowi:['Hoy el pan está muy bueno.','Dziś chleb jest bardzo dobry.'],odp:[[['Huele muy bien.','Pięknie pachnie.'],['Gracias. Es la receta de mi abuela.','Dziękuję. To przepis mojej babci.']],[['¿A qué hora abres?','O której otwierasz?'],['A las seis. El pan no espera.','O szóstej. Chleb nie czeka.']],[['Mi zapato es un lunes.','Mój but jest poniedziałkiem.'],null]]},
 maria:{a:'maria',h:1.4,i:'María',pl:'mleczarka',mowi:['¿Quieres trabajar en el campo?','Chcesz popracować w polu?'],odp:[[['Sí, me gusta la tierra.','Tak, lubię ziemię.'],['Entonces planta algo antes de la noche.','To posadź coś przed nocą.']],[['Hoy tengo sueño.','Dziś chce mi się spać.'],['Descansa. Mañana será otro día.','Odpocznij. Jutro też jest dzień.']],[['Tengo dos vacas en el bolsillo.','Mam dwie krowy w kieszeni.'],null]]},
 ines:{a:'tymek',h:1.3,i:'Inés',pl:'listonoszka',mowi:['Reparto cartas en blanco. Nadie sabe a quién escribir.','Roznoszę puste listy. Nikt nie wie, do kogo pisać.'],odp:[[['¿Compras fotos?','Kupujesz zdjęcia?'],['¡Claro! Con una palabra debajo, son postales.','Jasne! Ze słowem pod spodem to pocztówki.']],[['Yo escribo a mi familia.','Ja piszę do rodziny.'],['Qué bonito. Yo no recuerdo la última carta.','Jak miło. Ja nie pamiętam ostatniego listu.']],[['El sobre come sopa de noche.','Koperta je nocą zupę.'],null]]},
 luis:{a:'luis',h:1.35,i:'Luis',pl:'nauczyciel',mowi:['En la escuela enseñamos con dibujos.','W szkole uczymy na obrazkach.'],odp:[[['Yo aprendo con la cámara.','Ja uczę się z aparatem.'],['Buena idea: una foto, una palabra.','Dobry pomysł: jedno zdjęcie, jedno słowo.']],[['¿Qué hay en tu cuaderno?','Co masz w notesie?'],['Rayas. Trece rayas. No preguntes.','Kreski. Trzynaście kresek. Nie pytaj.']],[['La pizarra nada muy rápido.','Tablica pływa bardzo szybko.'],null]]},
 pedro:{a:'pedro',h:1.35,i:'Pedro',pl:'stolarz',mowi:['Una casa empieza con una palabra.','Dom zaczyna się od słowa.'],odp:[[['Quiero construir la mía.','Chcę zbudować swój.'],['Busca madera en el bosque y piedra en la cueva.','Szukaj drewna w lesie, a kamienia w jaskini.']],[['¿Haces muebles?','Robisz meble?'],['Mesas, sillas, camas… Mira el catálogo.','Stoły, krzesła, łóżka… Zajrzyj do katalogu.']],[['El martillo está enamorado del jueves.','Młotek kocha się w czwartku.'],null]]},
 mar:{a:'marina',h:1.25,i:'Marina',pl:'rybaczka',mowi:['El mar está tranquilo hoy. Demasiado tranquilo.','Morze jest dziś spokojne. Za spokojne.'],odp:[[['¿Dónde hay peces?','Gdzie są ryby?'],['Al final del muelle. En el río hay truchas.','Na końcu pomostu. W rzece są pstrągi.']],[['¿Quién vive en el faro?','Kto mieszka w latarni?'],['Nadie. Pero la luz se enciende sola.','Nikt. Ale światło zapala się samo.']],[['La ola lleva gafas de pan.','Fala nosi okulary z chleba.'],null]]},
 duende:{a:'bebniak',h:1.05,i:'Duende',pl:'mieszka w pustym domu',mowi:['«Buenos días, buenos días», eso decía ella.','„Dzień dobry, dzień dobry”, tak mówiła.'],odp:[[['¿Quién decía eso?','Kto tak mówił?'],['No lo sé. Yo solo repito.','Nie wiem. Ja tylko powtarzam.']],[['Buenos días, Duende.','Dzień dobry, Duende.'],['¡Buenos días, buenos días!','Dzień dobry, dzień dobry!']],[['Soy una ventana con patas.','Jestem oknem na nogach.'],null]]},
 luz:{a:'luz',h:1.3,i:'Maga Luz',pl:'sprzedaje świece',mowi:['Una palabra olvidada no desaparece. Se esconde.','Zapomniane słowo nie znika. Chowa się.'],odp:[[['¿Dónde se esconde?','Gdzie się chowa?'],['En una foto, en una canción… o en una campana.','W zdjęciu, w piosence… albo w dzwonie.']],[['¿Recuerdas algo?','Pamiętasz coś?'],['Todo. Por eso duermo mal.','Wszystko. Dlatego źle sypiam.']],[['Dame tres kilos de martes.','Poproszę trzy kilo wtorku.'],null]]},
 ladron:{a:'zorro',h:1.35,i:'El Zorro',pl:'podejrzany o kradzież słów',mowi:['Todos dicen que robé las palabras. ¿Tú también?','Wszyscy mówią, że ukradłem słowa. Ty też?'],odp:[[['No. Necesito pruebas.','Nie. Potrzebuję dowodów.'],['Por fin alguien con cabeza.','Nareszcie ktoś z głową.']],[['¿Por qué estás siempre en la torre?','Czemu zawsze jesteś przy wieży?'],['Porque la cuerda no está rota. Mírala bien.','Bo lina nie jest zerwana. Przyjrzyj się.']],[['La luna me debe un calcetín.','Księżyc wisi mi skarpetkę.'],null]]},
 kram:{a:'krolik',h:1.05,i:'Lola',pl:'prowadzi targ',mowi:['¡Fresco, fresco! ¿Compras o vendes?','Świeże, świeże! Kupujesz czy sprzedajesz?']}};
/* powitanie według pory: do świtu trwa noc. Kto kogoś wita albo cytuje powitanie, robi to stosownie do godziny */
export const POWITANIE=h=>h<5.5||h>=20.5?'Buenas noches':h<13?'Buenos días':'Buenas tardes';
export const wPore=(es,pl,h)=>{const p=POWITANIE(h);return/buenos d/i.test(es)&&p!=='Buenos días'?[es.replace(/Buenos días/g,p).replace(/buenos días/g,p.toLowerCase()),p==='Buenas noches'&&pl?pl.replace(/Dzień dobry/g,'Dobry wieczór').replace(/dzień dobry/g,'dobry wieczór'):pl]:[es,pl]};
export const oTejPorze=(g,h)=>!g||(g[0]<g[1]?h>=g[0]&&h<g[1]:h>=g[0]||h<g[1]);
/* co mieszkańcy mówią sami z siebie, kiedy ktoś przechodzi obok; [od, do] to godziny, w których taka kwestia ma sens */
const RANO=[5.5,12],DZIEN=[7,20.5],WIECZOR=[19,24],NOC=[20.5,5.5];
export const ZACZEPKI={
 rosa:[['¡Hola, cariño! ¿Tienes hambre?','Cześć, kochanie! Masz apetyt?'],['Las rosas huelen mejor por la mañana.','Róże pachną najładniej rano.'],['Ven, siéntate un poco.','Chodź, usiądź na chwilę.',DZIEN],['Entra, que refresca.','Wejdź, bo robi się chłodno.',WIECZOR],['¿Todavía despierta la casa? La mía, también.','Dom jeszcze nie śpi? Mój też nie.',NOC]],
 paco:[['¡Pan caliente, recién hecho!','Ciepły chleb, prosto z pieca!',[5.5,14]],['¿Ya has desayunado?','Śniadanie już było?',RANO],['Pronto enciendo el horno.','Niedługo rozpalam w piecu.',NOC],['Hoy ya no queda pan.','Dziś chleba już nie ma.',WIECZOR],['Qué bien huele, ¿verdad?','Ładnie pachnie, prawda?',DZIEN]],
 maria:[['Las vacas te saludan.','Krowy Cię pozdrawiają.',DZIEN],['Hoy la tierra está seca.','Ziemia jest dziś sucha.',DZIEN],['Las vacas ya duermen. Habla bajito.','Krowy już śpią. Mów cicho.',NOC],['¿Quieres un vaso de leche?','Chcesz szklankę mleka?']],
 ines:[['Hoy tampoco hay cartas para ti.','Dziś też nie ma listów do Ciebie.'],['¡Cuidado, tengo mucha prisa!','Uwaga, bardzo się spieszę!',DZIEN],['A esta hora solo reparten los búhos.','O tej porze roznoszą tylko sowy.',NOC],['¿Tienes una foto nueva?','Masz nowe zdjęcie?']],
 luis:[['Hoy la clase es en la calle.','Dziś lekcja jest na ulicy.',DZIEN],['De noche pienso mejor.','W nocy lepiej mi się myśli.',NOC],['¿Cuántas palabras sabes ya?','Ile słów już znasz?'],['Despacio se aprende mejor.','Powoli uczy się lepiej.']],
 pedro:[['Esa puerta cruje. Mañana la arreglo.','Te drzwi skrzypią. Jutro je naprawię.'],['La madera también habla, ¿sabes?','Drewno też mówi, wiesz?'],['¿Cómo va tu casa?','Jak tam Twój dom?'],['Baja la voz. La madera duerme.','Ciszej. Drewno śpi.',NOC]],
 mar:[['Huele a lluvia.','Pachnie deszczem.'],['Hoy el mar no dice nada.','Morze dziś nic nie mówi.',DZIEN],['Buen día para pescar.','Dobry dzień na ryby.',DZIEN],['De noche el mar habla más.','Nocą morze mówi więcej.',NOC]],
 duende:[['¡Buenos días, buenos días!','Dzień dobry, dzień dobry!'],['¿Oyes a alguien cantar?','Słyszysz, że ktoś śpiewa?'],['Yo no he dicho nada. Nada.','Nic nie mówiłem. Nic.']],
 luz:[['Te esperaba un poco antes.','Myślałam, że zjawisz się trochę wcześniej.'],['Esta noche habrá viento.','Dziś w nocy będzie wiało.',DZIEN],['Una vela encendida ve más que dos ojos.','Zapalona świeca widzi więcej niż dwoje oczu.',NOC],['¿Tú también duermes mal?','Też źle sypiasz?',NOC]],
 ladron:[['Shh. Yo no estoy aquí.','Ćśś. Mnie tu nie ma.'],['Cuenta los pasos, no las palabras.','Licz kroki, nie słowa.'],['Todos miran mi cola.','Wszyscy patrzą na mój ogon.',DZIEN],['De noche nadie me mira. Qué alivio.','Nocą nikt na mnie nie patrzy. Co za ulga.',NOC]],
 kram:[['¡Naranjas dulces, muy dulces!','Słodkie pomarańcze, bardzo słodkie!',DZIEN],['Hoy tengo buenos precios.','Dziś mam dobre ceny.',DZIEN],['¿Buscas algo?','Szukasz czegoś?'],['El puesto está cerrado. La boca, no.','Stragan zamknięty. Buzia nie.',NOC]],
 przepraszam:[['Perdón.','Przepraszam.'],['Con permiso.','Przepraszam, przejdę obok.'],['Uy, perdona.','Oj, wybacz.']]};
/* kto daje jakie narzędzie: trzeba powtórzyć jego nazwę */
/* pozwolenie na budowę: papiery wsi trzyma Luis */
export const POZWOLENIE={
 cena:['¿Una casa? ¡Qué alegría! Necesitas un permiso. Cuesta doscientas monedas. Con ese dinero arreglamos los caminos y el puente.','Dom? Co za radość! Potrzebne jest pozwolenie. Kosztuje dwieście monet. Za te pieniądze naprawiamy drogi i most.'],
 jak:['Siembra, pesca, pica en la cueva y véndeselo todo a Lola. Poco a poco.','Siej, łów ryby, kop w jaskini i sprzedawaj wszystko Loli. Pomału.'],
 daje:['Las letras de este papel se fueron, pero el sello todavía vale. Busca un sitio que no sea de nadie y que no tenga mucha cuesta.','Litery z tego papieru odeszły, ale pieczęć wciąż jest ważna. Znajdź miejsce, które do nikogo nie należy i nie jest strome.'],
 gdzie:['Donde la tierra no sea de nadie. Ni en el camino, ni al borde del cañón, ni donde hay agua. Lleva el permiso en la mano y mira el suelo.','Tam, gdzie ziemia jest niczyja. Nie na drodze, nie na skraju kanionu i nie tam, gdzie jest woda. Trzymaj pozwolenie w ręku i patrz na ziemię.']};
export const DARY={pedro:[['hacha',['Sin herramientas no hay casa. Toma el hacha.','Bez narzędzi nie ma domu. Weź siekierę.']],['pico',['Y para la cueva, el pico.','A do jaskini kilof.']],['pala',['¿La tierra no está plana? Con la pala se arregla.','Ziemia nie jest równa? Łopatą da się to naprawić.']]],maria:[['azada',['El campo está vacío. Aquí tienes la azada y unas semillas.','Pole stoi puste. Masz motykę i trochę nasion.']],['regadera',['Las plantas tienen sed. Toma la regadera.','Rośliny chcą pić. Weź konewkę.']]],mar:[['cana',['¿Sabes pescar? Toma la caña.','Umiesz łowić? Weź wędkę.']]]};
/* obiad u cioci: wstęp; {i} – imię gospodarza, {j} – drugiej osoby */
export const OBIAD={
 razem:[['¡Por fin estáis aquí! Sentaos, la comida está lista.','Nareszcie jesteście! Siadajcie, obiad gotowy.'],['Soy la tía Rosa. Una tía muy lejana, sí, pero tía. ¿Y quién viene contigo?','Jestem ciocia Rosa. Bardzo daleka, ale ciocia. A kto przyjechał z Tobą?']],
 solo:[['¡Por fin estás aquí! La comida está lista.','Nareszcie jesteś! Obiad gotowy.'],['Soy la tía Rosa. Una tía muy lejana, sí, pero tía.','Jestem ciocia Rosa. Bardzo daleka, ale ciocia.']],
 talerz:['Siempre pongo un plato de más. No sé por qué.','Zawsze stawiam o jeden talerz za dużo. Nie wiem dlaczego.'],
 odp:[[['¡Qué hambre! Gracias, tía.','Umieram z głodu! Dziękuję, ciociu.'],1],[['¿Para quién es el plato de más?','Dla kogo jest ten dodatkowy talerz?'],2],[['El tenedor vive en Portugal.','Widelec mieszka w Portugalii.'],0]],
 nie:['Ay, el viaje ha sido largo, ¿verdad?','Oj, długa była podróż, prawda?'],
 plato:['Para nadie. Las manos lo ponen solas. Come, come.','Dla nikogo. Ręce same go stawiają. Jedz, jedz.'],
 /* pokazać, nie opowiadać: imię pisane ręką Rosy spływa, imię pisane przez osobę grającą zostaje */
 sitio:['Espera, que te pongo el nombre. Así cada cual sabe su sitio.','Zaczekaj, podpiszę Ci miejsce. Wtedy każdy wie, gdzie siedzi.'],
 boli:['Vaya. Este bolígrafo…','No tak. Ten długopis…'],
 tu:['Siempre me pasa. Prueba tú, anda.','Zawsze tak mam. Spróbuj Ty, no.'],
 queda:['…','…'],
 letra:['Qué letra tan bonita. Y mira… se queda quieta.','Jakie ładne pismo. I patrz… nie rusza się.'],
 dar:[['Toma este cuaderno. Yo tengo tres y están todos como nuevos.','Weź ten notes. Mam trzy i wszystkie jak nowe.'],['Y mi vieja cámara. Haz una foto de la mesa, así me acuerdo de este día.','I mój stary aparat. Zrób zdjęcie stołu, będę pamiętać ten dzień.']],
 po:[['¿Eso lo has escrito tú, debajo de la foto? ¿Y sigue ahí?','To Twoje pismo, pod zdjęciem? I dalej tam jest?'],['Guárdala bien. Y apunta todo lo que veas, por favor. Todo.','Schowaj je dobrze. I zapisuj wszystko, co zobaczysz, proszę. Wszystko.'],['Tienes una parcela en el pueblo, y Pedro tiene herramientas. Construye, planta, pesca, baja a la cueva.','Masz działkę we wsi, a Pedro ma narzędzia. Buduj, sadź, łów ryby, zejdź do jaskini.'],['Si pasas por casa de Paco, mira su letrero. Era precioso. Era… Bueno, ya lo verás.','Jak będziesz u Paco, spójrz na jego szyld. Był śliczny. Był… No, sam widok wystarczy.']]};
