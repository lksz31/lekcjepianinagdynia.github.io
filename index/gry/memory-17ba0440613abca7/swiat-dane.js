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
 ['rosa','👵','Abuela Rosa','wies',28,23],
 ['luis','👨‍🏫','Profesor Luis','wies',39,34],
 ['paco','👨‍🍳','Paco','rynek',36,30],
 ['ines','👮‍♀️','Inés','wies',30,32],
 ['maria','👩‍🌾','María','farma',58,26],
 ['pedro','🧑‍🔧','Pedro','farma',62,36],
 ['duende','🧝','Duende','las',13,30],
 ['mar','🧜‍♀️','Marina','plaza',36,45],
 ['luz','🧙‍♀️','Maga Luz','gory',31,9],
 ['ladron','🥷','El Ladrón','las',20,20]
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
