/* Listy od babci Nieves (kuzynki Rosy, córki wujka Tomása) i to, co mówią o nich Luis, Inés, Marina, Pedro i Rosa.
   Listy pisze maszyna, więc są tu tylko po hiszpańsku. Nigdzie nie wolno zdradzić, czy gra kobieta, czy mężczyzna: babcia pisze «cielo», «corazón», «cariño».
   Babcia nie pyta o tamtą noc, tylko o to, co widać. Jeden list, jedno pytanie. Słowa z szyldów mówi tylko ona i osoba grająca, mieszkańcy mówią «hoja», «sobre», «unas líneas». */
export const HOLA=['Hola, cielo:','Hola, corazón:','Cariño:','Hola, tesoro:'],ADIOS=['Un beso,','Un abrazo,','Con un beso,','Hasta pronto,'],FIRMA='Nieves';
/* odp: czy w odpowiedzi jest coś na temat pytania; pierwsza pasująca reguła wygrywa */
export const LISTY=[
 {id:'pan',t:['Soy tu abuela. Escribo a máquina porque me tiemblan las manos, así que perdona los golpes.','Aquí llueve y el tranvía número 4 va lleno. He comprado pan, pero no huele a nada.','Mi padre hablaba poco de la isla. Al final, solo hablaba de ella. Decía que allí el pan se olía desde la cama, cuando todavía era de noche.','¿Es verdad? ¿Todavía huele a pan antes de que salga el sol?','Contéstame cuando quieras. Y come algo caliente.'],pd:'Posdata: Dentro va un sello. Así no tienes excusa.',sello:1,
  odp:[[/\b(ya no huele|no huele|no hay pan)/,'Así que ya no huele. Entonces guardo yo el olor, que para eso tengo sitio en la cocina.'],[/\b(huel\w*|olor|pan|cama)\b/,'Así que es verdad: todavía huele a pan. He leído esa línea en voz alta, en la cocina, y el pan de la mesa ha mejorado un poco.']]},
 {id:'quien',t:['He sacado del armario la maleta de mi padre. Es pequeña y marrón, y todavía huele a sal. Dentro hay un peine, un cuaderno y una piedra con un agujero.','¿Quién guarda una piedra en una maleta?','Mi vecino, el señor Otero, toca el trombón a las ocho. Solo sabe media canción. Yo espero la otra media desde 1979.','Dime una cosa: ¿quién hace el pan en el pueblo? ¿Cómo es esa persona?'],/* gdy piekarz był już w liście, nie pyta o to samo */juz:[/\bpaco\b/,'Ya sé quién hace el pan. Ahora dime otra cosa: ¿quién te cae mejor en el pueblo? ¿Cómo es esa persona?'],
  odp:[[/\bpaco\b/,'Paco. Me gusta ese nombre para alguien que se levanta antes que el sol. Dile que una vieja del norte piensa en su horno.'],[/\b(hace|hacen) (el )?pan|panader/,'Quien hace pan de noche tiene buen corazón o no puede dormir. Quizá las dos cosas.']]},
 {id:'foto',t:['Ayer busqué una foto de mi padre para ponerla en la cocina. No hay ninguna. Decía que las cámaras no lo querían.','En el cuaderno solo he encontrado una línea, escrita con lápiz: «En la isla se quedó mi cara». No la entiendo.','Rosa lo guarda todo. ¿Hay alguna foto de Tomás en su casa? ¿Se le ve la cara?','Hoy el señor Otero ha tocado tres notas nuevas. La tercera era un error.'],
  odp:[[/\b(no hay|no tiene|ninguna)\b.*\bfotos?\b|\bfotos?\b.*\b(no hay|no tiene|ninguna)\b/,'Ninguna foto. Ya lo imaginaba. Era un hombre que salía del cuadro antes de tiempo.'],[/\b(espalda|espaldas|detrás|detras|no se (le )?ve|la maleta)\b/,'De espaldas. Claro. Así se fue de todas partes.'],[/\b(foto|fotos|cara|sombrero)\b/,'Entonces hay una foto. Yo he puesto un marco vacío en la cocina, para ir guardándole el sitio.']]},
 {id:'cuchara',t:['He limpiado la maleta. En un bolsillo había una cuchara de madera. Tiene una hoja pequeña dibujada en el mango. Mi madre nunca la vio. Yo tampoco.','He comido la sopa con ella. La sopa era la misma, pero yo no.','Aquí las cucharas son todas iguales. ¿Quién hace cucharas de madera en el pueblo? Pregúntale por la hoja.'],
  odp:[[/\b(33|1933|treinta y tres|50|1950|cincuenta|muelle|mateo|su padre)\b/,'¿Después de 1933? Mi padre se fue de la isla en 1919. O la cuchara ha viajado sola, o yo no sé contar.'],[/\bpedro\b/,'Pedro. Entonces la cuchara es de ahí. Pero mi padre siempre contaba que se fue con las manos vacías.'],[/\b(cuchara|cucharas|madera|hoja)\b/,'Sigo comiendo con la cuchara de madera. La sopa no protesta.']]},
 {id:'billete',t:['Se ha roto la tela de la maleta. Debajo había un billete de barco. Pone «Lunares» y una fecha: 6 de octubre de 1952.','Mi padre se fue de la isla en 1919 y nunca volvió. Eso nos dijo siempre.','Aquel otoño estuvo fuera una semana. Dijo que iba al médico. Volvió con mejor cara y con arena en los zapatos. Mi madre barrió la arena y no preguntó.','Quiero hacer cuentas. ¿Cuánto tarda la barca en llegar a la isla? ¿Y cada cuánto sale?'],
  odp:[[/\b(hora|horas|día|dia|días|dias|barca|barco|tarda|marina|\d+)\b/,'He hecho las cuentas en el sobre. Un viaje para ir, otro para volver, y en medio le sobran cuatro días. Nadie pasa cuatro días en el médico y vuelve con arena.']]},
 {id:'sopa',t:['He leído el cuaderno entero. Casi todo son cuentas: pan, casa, zapatos. Pero en la última página pone: «Cebolla, zanahoria, sal. La misma de madre».','Mi padre no cocinó nunca. Ni un huevo.','¿Cómo es la sopa de Rosa? ¿Qué lleva? Escríbelo despacio, que voy a hacerla.','El señor Otero ya sabe la canción entera. Ahora echo de menos la mitad.'],
  odp:[[/\b(cebolla|zanahoria|zanahorias|sal|agua)\b/,'Es la misma sopa, palabra por palabra. He tenido que sentarme.'],[/\b(sopa|rica|buena|caliente)\b/,'Una sopa buena. No hace falta saber mucho más de una sopa.']]},
 {id:'visita',t:['He hecho la sopa. El señor Otero subió a preguntar qué olía tan bien. Comió dos platos y no tocó el trombón.','Ahora creo que mi padre volvió a la isla. Unos días, en octubre de 1952. Fue a ver a su familia y no dijo quién era. Él era así: entraba en los sitios pidiendo perdón.','Pregúntale a Rosa, con cuidado, si un día dio de comer a un hombre que no conocía. Si dice que no, no pasa nada. ¿Lo haces por mí?'],
  odp:[]},
 {id:'mesa',t:['Mi padre volvió y no se atrevió a decir su nombre. Yo tengo sesenta y tres años y no quiero hacer lo mismo.','He puesto la piedra en la mesa. Por el agujero se ve la cocina más pequeña y más bonita.','Pregúntale a Rosa si en su mesa hay sitio para una vieja. Dile mi nombre. El mío, no el de él.','El médico dice que en barco, hasta la primavera, no. El señor Otero dice que el médico no sabe tocar nada.'],
  odp:[[/\b(sí|si|sitio|ven|mesa|rosa|hambre)\b/,'Dice que sí. He leído la carta tres veces, y las tres veces dice que sí. Me he comprado una maleta. Es roja, para no esconderme.']]}];
/* na pytanie o obcego gościa: gdy osoba grająca opisała, co mówiła Rosa, i gdy nie opisała */
export const VISITA={re:/\b(sombrero|cebolla|llor\w*|dos platos|un señor|un hombre|piedra)\b/,tak:'He leído tu carta de pie, en la entrada, con el abrigo puesto. Un señor con sombrero que llora por la cebolla. Es él. En casa la cebolla la cortaba siempre él, y no lloró nunca.',nie:'En la tapa del cuaderno había un papel pegado. Pone: «Rosa no me conoció. Mejor así. Comí dos platos».'};
/* gdy cała historia jest już opowiedziana: krótkie listy, w kółko */
export const CORTAS=[
 ['Hoy he nadado en la piscina del barrio con un gorro azul. El médico dice que es bueno para las rodillas. Del gorro no dice nada.','¿Qué has comido esta semana?'],
 ['El señor Otero me ha invitado a bailar. Le he dicho que no. Después le he preguntado a qué hora.','¿Se baila en el pueblo?'],
 ['He aprendido el nombre de tres vientos para no quedar mal cuando vaya.','¿Qué tiempo hace por ahí?'],
 ['Han pintado el tranvía número 4. Ahora es verde y llega tarde igual.','¿Qué ha cambiado en el pueblo?'],
 ['He regado la planta de la escalera. No es mía. Tampoco es de nadie, y así estaba.','¿Qué crece en el huerto de Rosa?'],
 ['No tengo noticias. Eso también es una buena noticia.','¿Con quién te has reído esta semana?']];
/* po trzech listach bez odpowiedzi: tylko kartka, bez wyrzutów */
export const TECLAS=['Solo quería oír las teclas. Hacen buen ruido por la noche.','Hoy no cuento nada. Te mando un beso y el ruido de la lluvia.','El señor Otero te saluda. Yo también, pero más bajo.'];
/* tematy z listu osoby grającej */
export const TEMATY=[
 ['como',/(cómo|como) est[áa]s|qué tal|que tal/,'Preguntas cómo estoy. Bien, con dos rodillas: una buena y otra que opina.'],
 ['pena',/\b(triste|sola|solo estoy|estoy solo|miedo|lloro|echo de menos mi casa)\b/,'Si un día pesa mucho, no lo lleves todo de una vez. Escríbeme un trozo y yo llevo ese.'],
 ['beso',/\b(te quiero|te echo de menos|un beso|besos|un abrazo|abrazos)\b/,'Lo del final lo he leído dos veces. La segunda, por gusto.'],
 ['otero',/\b(otero|trombón|trombon|vecino)\b/,'Le he leído tu línea al señor Otero. Ha tocado más bajo. Dos minutos.'],
 ['tomas',/\b(tomás|tomas|tu padre)\b/,'Escribes sobre mi padre. Yo también pienso en él, sobre todo cuando barro.'],
 ['mar',/\b(mar|playa|olas|nado|nadar)\b/,'Escribes sobre el mar. Yo lo veo una vez al año y siempre me parece que me esperaba.'],
 ['bicho',/\b(gatos?|perros?|vacas?|cerdos?|gallinas?|ovejas?|animales|pájaros?|gaviotas?)\b/,'Me gusta que haya animales. Dan menos trabajo que los vecinos y no tocan el trombón.'],
 ['tiempo',/\b(llueve|lluvia|calor|sol|viento|frío|frio|tormenta)\b/,'El tiempo de ahí me interesa mucho. El de aquí ya me lo sé: lluvia.'],
 ['huerto',/\b(trabajo|trabajar|huerto|plantas?|tomates?|riego|tierra)\b/,'Veo que hay trabajo. Mi padre tenía tres macetas y les daba las buenas noches.'],
 ['luis',/\b(luis|máquina|maquina|tecla|teclas)\b/,'Dile a Luis que lee muy bien. Se nota que las comas han descansado.'],
 ['gente',/\b(amigos?|amigas?|gente|vecinos|conozco|inés|pedro|maría|marina|benito|carmen|nico|trini)\b/,'Me alegra que conozcas gente. Una casa sin voces se queda fría.'],
 ['comer',/\b(como|comer|comida|ceno|desayuno|hambre|sopa)\b/,'Veo que comes. Bien. Con eso ya duermo tranquila.'],
 ['dormir',/\b(duermo|dormir|cama|sueño|noche)\b/,'Duerme todo lo que puedas. Es lo único que yo he hecho siempre bien.'],
 ['isla',/\b(pueblo|isla|villaluna|casa)\b/,'Leo cómo es el pueblo y lo voy pintando en la cabeza. Ya tengo la plaza. Me faltan las puertas.']];
/* zdanie z listu, które Luis uznał za poprawne: q = to zdanie */
export const CYTATY=[q=>`Escribes: «${q}» He copiado esa frase y la he puesto en la nevera.`,q=>`«${q}» Se la he leído al señor Otero. Ha dicho: «Ah». En él es mucho.`,q=>`«${q}» He leído esa línea en el tranvía y me he pasado de parada.`,q=>`Escribes: «${q}» Así escribía mi padre: poco y bien puesto.`,q=>`«${q}» Eso me lo guardo para el invierno.`,q=>`«${q}» La he leído dos veces, y la segunda era mejor.`];
export const INNE={nada:['Tu carta llegó un martes con lluvia. La leí de pie. Luego, otra vez, en la cocina.','He leído tu carta despacio, para que durara más.','Tu carta ha llegado con una esquina mojada. El mar también la ha leído.'],lejos:'He leído tu carta con las gafas y sin las gafas, y una parte no la entiendo. Las letras son bonitas. Otra vez, más despacio.',cruce:'Posdata: Si me has escrito, nuestras cartas se han cruzado en el mar.'};

/* ---------- Luis ---------- */
export const LUIS={
 pide:[['¿Puedo escribir en tu máquina?','Czy mogę pisać na twojej maszynie?'],'Puedes. A mí no me obedece: escribo «Hola» y la hoja se queda blanca.','Y sin embargo, las teclas suenan. Prueba tú. Está en mi mesa, al fondo.','Entra cuando quieras, de día. Si no estoy, la puerta está abierta para ti.'],
 primero:'Primero le pregunto a Luis. La máquina es suya.',sitio:'Siéntate, siéntate. Yo leo de pie, que se me duermen las piernas.',ocup:'Está ocupada. Mejor espero.',
 lee:[['¿Me lees estas líneas?','Przeczytasz mi te kilka zdań?'],'Trae. Esto se lee despacio y en silencio.'],
 /* najpierw to, o czym jest list */
 tema:[[/\bluis\b/,'Salgo yo. Voy a hacer como que no lo he visto.'],[/\b(sopa|cebolla|zanahoria)\b/,'Hay sopa. Me ha entrado hambre en la segunda línea.'],[/\b(pan|paco)\b/,'Has escrito sobre Paco y lo que sale de su horno. Buena elección: con eso nadie discute.'],[/\b(tomás|tomas|foto)\b/,'Hablas de alguien que no está. Eso se escribe despacio, y se nota.'],[/\b(cuchara|pedro|madera)\b/,'Hay madera en esta hoja. Casi se oye a Pedro.'],[/\brosa\b/,'Rosa sale muy bien aquí. En persona se mueve más.'],[/\b(mar|playa|barca|barco|marina)\b/,'Has escrito sobre el mar. Cabe, más o menos.'],[/\b(gatos?|perros?|vacas?|gallinas?|animales)\b/,'Hay animales. Toda hoja mejora con animales.'],[/\b(te quiero|un beso|besos|abrazo)\b/,'El final lo he leído mirando para otro lado. Es cosa vuestra.']],
 temaInne:'Aquí hay alguien que habla con alguien. Lo demás se arregla con un lápiz.',
 /* jedna prawdziwa pochwała */
 til:n=>`${['','','Dos','Tres','Cuatro','Cinco','Seis','Siete','Ocho','Nueve','Diez'][n]||'Todas las'} tildes en su sitio. Eso no lo hace cualquiera.`,dl:q=>`Esta frase es larga y llega al final sin tropezar: «${q}»`,pyt:'Has hecho una pregunta con sus dos signos. Muy elegante.',enie:'La eñe lleva su sombrero. Gracias, en nombre de la eñe.',jedna:'Una sola frase. Breve, como los buenos telegramas.',nic:'La máquina no se ha roto. Con otros, sí.',
 kola:n=>n===1?'He hecho un círculo, con lápiz. Un círculo no es una letra: se queda.':`He hecho ${['','','dos','tres','cuatro','cinco'][n]} círculos, con lápiz. Un círculo no es una letra: se queda.`,
 zero:'He buscado con ganas y no encuentro nada. Me has dejado sin trabajo.',
 druga:n=>n===1?'Ahora solo veo un círculo. Se entiende todo. Lo demás son ganas de pulir.':'Se entiende. De verdad. Lo demás son ganas de pulir.',
 otro:n=>n===1?'Y hay otro igual más abajo. Ese lo buscas tú.':'Y hay más como este. Esos los buscas tú.',
 brawo:['Eso es. Así se escribe.','Exacto. Ya es tuyo.','Justo. Y sin mirar el suelo.','Muy bien. La máquina lo va a agradecer.'],blisko:['Todavía no. Mira bien lo que hay dentro del círculo.','Casi. Una palabra pequeña cambia mucho.'],
 mira:'Mira estas dos. Están bien escritas:',jak:q=>`Se escribe así: «${q}».`,jakNo:'Quítalo y léelo otra vez en voz alta. Vas a oír la diferencia.',
 co:'¿Qué hacemos con ella?',
 fin:'Tu abuela lo va a entender. Eso es lo que cuenta.',
 arregla:'La máquina te espera. Los círculos se quedan hasta que los cambies.',
 llevo:'Inés la pesa y le pone el sello. Son dos monedas.',
 mandaYa:'Hoy mismo paso por su mostrador. Son dos monedas, y te olvidas.',manda:'Mañana temprano paso por su mostrador. Son dos monedas, y te olvidas.',mandaSello:'Ya lleva sello. Entonces solo pongo las piernas.',mandaFia:'Ya me lo pagarás. Una abuela no espera por dos monedas.',mandaNo:'Sin dos monedas, Inés no levanta el brazo. Cuando las tengas, me la traes.',
 rodzaj:{pusty:'Muy discreto. Ni una falta.',polski:'Suena a tu casa, no a la mía. ¿Qué quieres decir? Dímelo despacio y lo escribes otra vez.',litery:'La máquina funciona. Ahora, si quieres, una palabra.',brzydki:'Esa palabra la conozco. Tu abuela, también.',smutny:'Hoy no corrijo. Siéntate un momento conmigo. Lo demás puede esperar.'}};
/* odpowiedzi osoby grającej */
export const JA={pista:[['No lo veo. ¿Otra pista?','Nie widzę tego. Jeszcze jedna podpowiedź?'],['otra pista','jeszcze jedna podpowiedź','más ayuda']],como:[['¿Cómo se escribe?','Jak to się pisze?'],['cómo se escribe','jak to się pisze','dímelo']],sigue:[['Ya lo veo. El siguiente.','Już widzę. Następne.'],['el siguiente','następne','ya está']],
 arreglo:[['Voy a corregirla.','Poprawię to.'],['corregir','poprawić','arreglar']],yo:[['La llevo yo a Inés.','To ja zaniosę do Inés.'],['llevarla','zanieść','la llevo yo']],tu:[['¿La mandas tú?','Wyślesz to za mnie?'],['mandarla','wysłać','mándala tú']],nada:[['Todavía no. La guardo.','Jeszcze nie. Zachowam to.'],['guardarla','zachować','todavía no']]};

/* ---------- poczta ---------- */
export const INES={algo:[['¿Ha llegado algo para mí?','Czy coś do mnie przyszło?'],['algo para mí','coś dla mnie','un sobre']],toma:'Sí. Un sobre, del norte. Pesa poco y suena a teclas.',grito:['¡Eh! ¡Hay un sobre para ti!','¡Ven un momento! Ha llegado algo del norte.'],nada:'Hoy no. Cuando la barca trae algo para ti, grito yo primero.',
 mandar:[['Quiero mandar esto al norte.','Chcę to wysłać na północ.'],['mandar un sobre','wysłać kopertę','el sobre']],luis:'¿Lo ha leído Luis? Él hace los círculos y yo hago el ruido. Primero, él.',
 pesa:['Para Nieves, en el norte. A ver cuánto pesa. Doce gramos: dos monedas.','Para Nieves, otra vez. Catorce gramos. Hoy cuentas más. Dos monedas.','Para Nieves. Once gramos, y uno es de tinta. Dos monedas.'],
 paga:[['Aquí tienes dos monedas.','Proszę, dwie monety.'],['pagar','zapłacić','dos monedas']],sello:[['Tengo un sello.','Mam znaczek.'],['un sello','znaczek','el sello']],luego:[['Mejor otro día.','Lepiej innym razem.'],['otro día','innym razem','luego']],
 malo:'Aquí falta dinero. La abuela espera, y yo también. Vuelve cuando tengas dos monedas.',
 ya:d=>`Ya está. ${d===0?'Sale hoy mismo, con Marina.':d===1?'Sale mañana, con Marina.':'Sale pasado mañana, con Marina.'} La dirección no la leo: me la sé.`};
export const ROSA={sobre:'Inés ha dejado un sobre para ti. Está al lado de tu cama.'};

/* ---------- pytania, o które prosi babcia ---------- */
export const PYTANIA={
 /* po trzecim liście: Tomás na zdjęciu stoi tyłem; mówi o tym już krewni.js */
 cuchara:{kto:'pedro',q:[['¿De quién es una cuchara con una hoja en el mango?','Czyja jest łyżka z listkiem na trzonku?'],['la cuchara de madera','drewniana łyżka','la hoja del mango']],r:[['Una hoja pequeña… Esa marca es de mi padre. Empezó a hacer cucharas cuando acabó el muelle, en el año treinta y tres. Antes no tenía tiempo.',[['¿A quién se las daba?','Komu je dawał?']]],['A cualquiera que tenía hambre. Decía que una cuchara no se vende: se come con ella.',null]]},
 billete:{kto:'mar',q:[['¿Cuánto tarda la barca en cruzar?','Ile czasu płynie barka?'],['la barca','barka','cruzar el mar']],r:[['Dos horas para ir y dos para volver, si el mar quiere. Salgo un día sí y otro no.',[['¿Y si el mar no quiere?','A jeśli morze nie chce?']]],['Entonces no tarda nada, porque no salgo. Hay gente que ha venido para una tarde y se ha quedado cuatro días.',null]]},
 visita:{kto:'rosa',q:[['¿Diste de comer a alguien que no conocías?','Czy zdarzyło ci się nakarmić kogoś nieznajomego?'],['un desconocido','nieznajomy','dar de comer']],r:[['A muchos. Aquí, el que llega tiene hambre. ¿Por qué lo preguntas?',[['Fue un otoño, hace treinta años.','To było jesienią, trzydzieści lat temu.']]],['Treinta años… Sí. Vino un señor con sombrero. Llovía. Le puse sopa y comió dos platos sin hablar.',[['¿Y luego?','A potem?']]],['Lloraba. Me dijo que era por la cebolla. Yo no dije nada, pero la cebolla ya estaba cocida.',[['¿Dijo su nombre?','Czy powiedział, jak się nazywa?']]],['No. Me pidió una piedra del jardín, una con un agujero, y se fue. ¿Quién quiere una piedra?',[['Era Tomás, tu tío.','To był Tomás, twój wujek.','tomas'],['No lo sé.','Nie wiem.','nada']]]],
  tomas:['Tomás.','Y yo le pregunté si era de por aquí. Me dijo: «Un poco».','Siéntate. Voy a poner agua para la sopa.'],nada:['Yo tampoco. Pero dejó el plato tan limpio que casi no lo lavé.'],luego:[['Aquel señor del sombrero era Tomás.','Tamten pan w kapeluszu to był Tomás.'],['el señor del sombrero','pan w kapeluszu','Tomás']]},
 mesa:{kto:'rosa',q:[['Nieves pregunta si hay sitio en tu mesa.','Nieves pyta, czy przy twoim stole jest miejsce.'],['sitio en la mesa','miejsce przy stole','Nieves']],r:[['¿Nieves? ¿La hija de Tomás?',[['Sí. Quiere venir a verte.','Tak. Chce cię odwiedzić.']]],['Dile que sí. Y que traiga hambre, que yo pongo lo demás.',null]]}};
/* co mówi się do siebie */
export const MYSL={blanca:['Luis tiene que leerla. Él ve lo que yo no veo.','Luis musi to przeczytać. On widzi to, czego ja nie widzę.'],leer:['Una hoja escrita a máquina. Huele a tinta y a otra ciudad.','Kartka pisana na maszynie. Pachnie tuszem i innym miastem.'],
 pregunta:'Mi abuela pregunta algo. Puedo contestar en la máquina de Luis, si quiero.',queda:'Las letras no se van. Golpean tan fuerte que el papel las recuerda.'};
export const SLOWA_LISTOW=()=>[['la máquina de escribir','maszyna do pisania'],['la tecla','klawisz'],['la palanca','dźwignia'],['el sobre','koperta'],['el sello','znaczek pocztowy'],['escribir a máquina','pisać na maszynie'],['corregir','poprawiać'],['mandar','wysyłać'],['el círculo','kółko, okrąg'],['la tilde','znak akcentu nad literą']];
