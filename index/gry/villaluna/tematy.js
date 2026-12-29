/* Tematy rozmów. Zdań, które można powiedzieć, nie widać: przy głowie rozmówcy wiszą tylko dymki z jednym tematem.
   Wiersz: zdanie | temat w dymku | znaczenie | inne słowa, po których widać, że mowa o tym samym.
   Bez tematu: zdanie od czapy. Mieszkaniec je zrozumie, jeśli ktoś naprawdę tak powie, ale nic do niego nie zachęca. */
const T=`
¿Quién enciende el faro?|el faro|latarnia morska|quién enciende luz lámpara solo
¿Y quién tiene la llave?|la llave|klucz|quién tiene llaves puerta
¿No te da miedo?|el miedo|strach|da miedo asusta tienes
Será una gaviota con cerillas.|una gaviota|mewa|gaviotas cerillas será pájaro
¿Y por la mañana?|por la mañana|rano|mañana día siguiente pasa
¿Falta algo arriba?|lo que falta|to, czego brakuje|falta algo arriba falta nada roban
Voy a buscar huellas.|las huellas|ślady|voy buscar huella busco subir subo mirar
La arena del puerto es más oscura.|más oscura|ciemniejszy|puerto arena oscura negra gris otra
Viene de la playa.|la playa|plaża|viene playa de allí
Alguien subió anoche con una vela.|alguien subió|ktoś tu wchodził|anoche vela subió noche
Huele a miel.|la miel|miód|huele olor dulce
Alguien gasta muy poco.|gastar poco|mało zużywać|ahorra ahorrar poco gasta
¿Quién corta una cerilla?|cortar|przecinać|quién corta mitad cerilla
¿Quién ha visto algo por la noche?|ver algo|zobaczyć coś|visto vio noche quién alguien sube faro testigos
Vamos a apuntar las horas.|las horas|godziny|apuntar hora horas empezamos empezar vamos
¿Quién la llevaba?|quién|kto|llevaba persona era
A las ocho, una luz pequeña.|a las ocho|o ósmej|ocho luz pequeña
¿Qué necesitabas?|necesitar|potrzebować|necesitabas querías quería buscabas para qué
A las once no había nadie en casa.|a las once|o jedenastej|once nadie casa puerta cerrada
¿Una capa sola?|una capa sola|sama peleryna|sola nadie dentro quién
A las dos, una capa.|a las dos|o drugiej|dos capa plaza
No, a las dos.|a las dos|o drugiej|no dos
Dos: una y una.|una y una|jedna i jedna|dos uno y uno más
Dos horas después de medianoche.|después de medianoche|po północy|dos horas después medianoche
Mira mis dedos: uno, dos.|los dedos|palce|mira dedos uno dos mano
¿De qué color era la arena?|el color|kolor|qué color arena
A las tres, el faro ya daba vueltas.|a las tres|o trzeciej|tres faro vueltas
No, a las tres.|a las tres|o trzeciej|no tres
Tres: una, dos y tres.|una, dos y tres|raz, dwa, trzy|tres uno dos
A las tres.|a las tres|o trzeciej|tres
Las tres: una, dos y tres.|una, dos y tres|raz, dwa, trzy|uno dos tres dedos
Díselo a tus alumnos. Te van a ayudar.|tus alumnos|twoi uczniowie|díselo decir dile niños ayudar van a ayudar cuéntaselo
Me pongo siempre de este lado.|este lado|ta strona|pongo siempre lado derecha oído bueno
Come más zanahorias.
Ya sé quién sube al faro.|quién sube|kto wchodzi|ya sé faro sé quién
¿Ves algo?|ver|widzieć|ves algo ve nada
Marina tiene la única llave.|la única llave|jedyny klucz|marina llave cómo entras entrar
¿Por qué tú, y no Marina?|¿por qué tú?|dlaczego ty?|marina por qué enciendes
¿Por qué enciendes el faro?|el faro|latarnia morska|por qué enciendes luz haces aquí
¿Esto es una fiesta?
¿Cómo se llama?|su nombre|jej imię|llama nombre quién era
¿Y hace falta?|hacer falta|być potrzebnym|hace falta necesario
¿Quién apagó las otras?|las otras luces|pozostałe światła|quién apagó otras
¿Y la tuya?|la tuya|twoja|tu vela luz tuya
Tú no tuviste miedo.|no tener miedo|nie bać się|miedo valiente tuviste
¿Marina no sabe nada?|Marina|Marina|sabe nada marina
Entonces ya no es una queja.|la queja|skarga|ya no queja entonces
Voy a ir.|ir|iść, przyjść|voy a ir iré vendré sí claro allí estaré
¿Por qué una voz?|una voz|głos|por qué voz para qué
¿Adónde vamos?|adónde|dokąd|dónde vamos vela siguiente
¿Por quién es esta vela?|esta vela|ta świeca|por quién vela
Por tus alumnos.|tus alumnos|twoi uczniowie|
Por mis alumnos.|mis alumnos|moi uczniowie|
Perdón. Son tuyos: por tus alumnos.|son tuyos|są twoi|tuyos perdón tus
¿Por qué por ellos?|¿por qué ellos?|dlaczego oni?|por qué
¿Y la segunda vela?|la segunda vela|druga świeca|segunda otra siguiente dónde
Por tu hija.|tu hija|twoja córka|montse
Por mi hija.|mi hija|moja córka|
Por tu hija, Pedro.|tu hija|twoja córka|montse pedro
No, no: por tu hija.|la tuya|twoja|no tuya tu perdón
¿Se ve desde el mar?|desde el mar|od strony morza|se ve ven barcos
¿Y la tercera vela?|la tercera vela|trzecia świeca|tercera última siguiente dónde
Por ella.|ella|ona|por ella
¿Por quién?|quién|kto|por quién es
Por la que miró atrás.|mirar atrás|obejrzeć się|miró atrás buscando luces
Vamos a contar, Luis.|contar|liczyć|vamos contamos golpes empezamos
Estoy contando.|contar|liczyć|cuento contando sí listo lista empieza
Un momento, Luis.|un momento|chwileczkę|espera todavía no momento
Trece.|trece|trzynaście|13
Doce.|doce|dwanaście|12
Otra vez, por favor.|otra vez|jeszcze raz|repite repetir vez escuchar no sé
El último no venía de la torre.|el último|ostatnie|último torre venía otro sitio
Tu oído estaba bien, Luis.|tu oído|twoje ucho|oído bien razón
Es madera contra madera.|la madera|drewno|madera barca muelle golpe barco
Es el viento en las cuerdas.|el viento|wiatr|viento cuerdas aire
Es mi estómago.
Es una luz en el mar.|una luz|światło|luz mar barco lejos
¿Quién es?|quién|kto|es quién será
Marina, mira esa luz.|esa luz|tamto światło|mira luz mar faro quién enciende
Sí. Es Luz.|Luz|Luz|maga luz sí es ella
Que te lo diga ella.|que lo diga ella|niech ona powie|diga ella pregúntale
Se enciende solo.|solo|samo|enciende solo nadie no sé no
¿Cómo contesta un faro?|contestar|odpowiadać|cómo contesta faro contestamos
Corta.|corta|krótka, krótko|corto breve
Larga.|larga|długa, długo|largo
Primero corta, después larga.|primero y después|najpierw i potem|primero corta después larga luego
Vuelve.|vuelve|wróć|vuelve volver regresa ven
¿Quién eres?|¿quién eres?|kim jesteś?|quién eres nombre
Aquí estamos.|aquí estamos|jesteśmy tutaj|aquí estamos todos
Vamos a contestar.|contestar|odpowiadać|vamos contestamos señal luz
Ya sé qué nombre es.|el nombre|imię|sé nombre
Buenas noches, Luz.|buenas noches|dobranoc|noches adiós
Eran trece.|trece|trzynaście|eran sí 13
Trece. Los contamos juntos.|juntos|razem|contamos trece los dos
¿Y funciona?|funcionar|działać|funciona sirve oyes
Te queda muy bien.|quedar bien|pasować|queda bien bonita guapo
Lo enciende Luz.|Luz|Luz|enciende maga
Las gaviotas han aprendido.|las gaviotas|mewy|gaviotas aprendido
¿Y a qué otra hora?|otra hora|inna godzina|
Voy contigo.|contigo|z tobą|voy vamos sí
Chsss.|callar|być cicho|silencio chsss calla vale
¿A quién se las daba?|a quién|komu|daba regalaba cucharas quién
¿Y si el mar no quiere?|el mar|morze|quiere tormenta olas malo
Fue un otoño, hace treinta años.|hace treinta años|trzydzieści lat temu|otoño años
¿Y luego?|y luego|a potem|después pasó
¿Dijo su nombre?|su nombre|jego imię|dijo cómo llamaba
Era Tomás, tu tío.|Tomás|Tomás, wujek Rosy|era tío
Sí. Quiere venir a verte.|visitar|odwiedzić|sí quiere venir verte
Ya sé por dónde ha pasado la carta.|los sellos|stemple; znaczki|sé carta pasado camino
La cogí yo. Ya ha vuelto a su sitio.|coger|brać|cogí yo vuelto sitio fui
Se la llevaría el viento.|el viento|wiatr|llevaría llevó viento
¿Qué le pasa a esa carta?|esa carta|ten list|qué pasa carta pesa
Pesa más que las otras.|pesar|ważyć|pesa más otras
¿Quién la manda?|mandar|wysyłać|quién manda escribe
Habrá comido mucho.
¿Por qué la mandas otra vez?|otra vez|jeszcze raz|por qué mandas vuelves mandar
¿Y no la has abierto?|abrir|otwierać|abierto abres no has
Voy a mirar los sellos.|los sellos|stemple; znaczki|voy mirar vale dibujos
El primero está debajo de los demás.|debajo|pod spodem|primero demás está
¿Y por detrás?|por detrás|z tyłu|detrás otro lado vuelta
Hay trece lunas: una por cada vuelta.|contar|liczyć|trece lunas cada vuelta hay
Son muchas lunas.|la luna|księżyc|muchas son lunas
Lo dejamos así.|así|tak (w ten sposób)|dejamos dejar vale bien
Miro otra vez.|mirar|patrzeć|miro otra vez espera
La escribió alguien del pueblo.|alguien|ktoś|escribió pueblo aquí
Es verdad.|la verdad|prawda|verdad cierto sí claro
Hay que leer esa carta, Inés.|leer|czytać|hay leer carta abrir
Si nadie la lee, nunca va a llegar.|llegar|docierać|nadie lee nunca llega llegará
En trece viajes, nadie la ha querido.|nadie|nikt|trece viajes querido quiere
Dásela a las gaviotas.
Tú también miras al suelo.|el suelo|ziemia, podłoga|también miras tú
Entonces preguntamos a la carta.|preguntar|pytać|preguntamos entonces carta
Ven conmigo. Yo leo y tú no miras.|conmigo|ze mną|ven leo miras no juntos
Nada. No quiero que rompas tu regla.|la regla|zasada|nada quiero rompas romper
Me la llevo. Mañana la devuelvo.|llevarse|zabrać ze sobą|llevo mañana devuelvo cojo
No. Se lo pido otra vez.|pedir|prosić|pido otra vez no
Quiero leer una carta sin letras.|la carta sin letras|list bez liter|quiero leer vela
¿Oyes algo, Inés?|oír|słyszeć|oyes algo
Nada, nada.|nada|nic|no
Empezamos.|empezar|zaczynać|empezamos vale vamos
Vale, escucho.|escuchar|słuchać|escucho vale bien
Parece una hebilla.|la hebilla|klamra (przy pasku)|parece hebilla cinturón
Parece una mesa pequeña.|la mesa|stół|parece mesa pequeña
¿Esta carta es tuya?|¿es tuya?|czy to twoje?|esta carta tuya tu
¿Quién era?|quién|kto|era quién
¿Y la cuerda?|la cuerda|lina|cuerda
La escribiste tú, Inés.|tú|ty|escribiste escrito
Pon la carta encima de tu cartera.|la cartera|torba listonosza; portfel|pon encima carta
Es de la reina de Francia.
Mira tu cartera. Mira la hebilla.|la hebilla|klamra (przy pasku)|mira cartera
Es la misma marca.|la marca|ślad, znak|misma igual
Alguien escribió encima de tu cartera.|encima de|na (czymś)|alguien escribió cartera
Prometiste tirar de la cuerda a las dos de la noche.|prometer|obiecywać|prometiste tirar cuerda dos noche
Esta carta vuelve siempre para que no la olvides.|volver|wracać|carta vuelve siempre olvides
Todos pensaron lo mismo.|todos|wszyscy|pensaron mismo
Y lo escribiste para no olvidarlo.|olvidar|zapominać|escribiste olvidarlo
¿Y si hubieras tocado?|tocar|dzwonić; grać; dotykać|hubieras tocado si
Cuélgala fuera, donde la vean todos.|colgar|wieszać|cuélgala fuera pared vean todos
Guárdala. Lo sabemos tú y yo.|guardar|chować, przechowywać|guárdala sabemos secreto
Quémala. Ya ha vuelto bastante.|quemar|palić (coś)|quémala fuego bastante
Buenos días, Inés.|buenos días|dzień dobry|hola inés
Se lee muy bien.|leer|czytać|lee bien letra
Entonces ya sois tres.|tres|trzy, troje|sois entonces
Hoy lo habéis dicho.|decir|mówić|hoy dicho habéis
¿Y la carta?|la carta|list|dónde
¿Quieres que vaya contigo?|contigo|z tobą|quieres vaya voy
No se lo digo a nadie.|el secreto|sekret|digo nadie no
Se ha quemado todo, menos eso.|menos|oprócz; mniej|quemado todo eso
¿La has quemado tú?|quemar|palić (coś)|quemado has tú
¿Qué vas a hacer con la ceniza?|la ceniza|popiół|vas hacer
Entonces no lo olvides.|olvidar|zapominać|entonces olvides
¿Qué foto te falta?|faltar|brakować|falta foto pared
¿Por qué dejasteis de hacerla?|dejar de|przestać|dejasteis hacer por qué
¿Tienes la última?|último|ostatni|última foto antigua vieja
La pared está muy guapa sin foto.
¿Qué es esa mancha azul?|la mancha|plama|azul mancha qué
Todos miran hacia el mismo lado.|mirar|patrzeć|todos miran lado mismo
En el letrero todavía hay letras.|el letrero|szyld|letrero letras escrito pone
Voy a hablar con Inés.|Inés|Inés|voy hablar vale claro
Luis dice que la mancha es un fallo de la película.|la mancha|plama|fallo película azul luis
Es verdad: hay un zapato.|el zapato|but|verdad zapato
Puede ser una sombra.|la sombra|cień|sombra puede
La mancha baila flamenco.
Voy a buscar el sitio.|el sitio|miejsce|buscar voy lugar
La persona de la cámara corrió para salir en la foto.|correr|biec|corrió persona cámara salir foto
Alguien pintaba la casa y goteaba la pintura.|la pintura|farba|pintaba casa alguien gotas
¿Quieres salir en la foto de la escuela?|salir en la foto|być na zdjęciu|quieres foto escuela
Quieto, por favor. Solo un momento.|quieto|nieruchomo|momento favor no muevas
Si te mueves, sales borroso.|borroso|rozmazany|mueves moverse sales
Trae un elefante.
¿Y quién era?|quién|kto|era quién nombre
¿Se lo has dicho a Luis?|decir|powiedzieć|dicho luis sabe
Ven a la foto de la escuela, María.|venir|przyjść|ven foto escuela maría
A lo mejor lo recuerdas en el mismo sitio.|recordar|przypominać sobie|recuerdas mejor sitio mismo quizás
Es solo una foto.|solo|tylko|solo foto importa
Mirabas la sopa.
Perdona. Ven solo si quieres.|perdonar|wybaczać|perdona siento quieres
Sin ti habrá otro hueco.|el hueco|puste miejsce|sin ti hueco falta
Queremos que salgas en la foto de la escuela.|salir en la foto|być na zdjęciu|salgas foto escuela ven
Quizás no rompían tu parte, sino lo que había al lado.|al lado|obok|quizás parte lado otra persona
En la nueva sales entero, con las dos orejas.|entero|cały|nueva entero orejas
Una oreja es suficiente.|suficiente|wystarczający|oreja una basta
¿Me enseñas la foto otra vez?|enseñar|pokazywać|foto otra vez ver mirar
¿Colocamos a la gente?|colocar|ustawiać|colocamos gente empezamos
¿Cómo estabais colocados?|cómo|jak|estabais colocados antes orden
¿Dónde me pongo?|ponerse|stanąć|dónde pongo sitio
Voy a hacer la foto.|hacer una foto|zrobić zdjęcie|voy foto cámara
Nadie ha mirado a la cámara.|nadie|nikt|mirado cámara foto
Todos miráis hacia el mar.|el mar|morze|miráis todos mar
Miráis al mismo lado que en la foto antigua.|la foto antigua|stare zdjęcie|mismo lado antigua vieja
¡Qué guapos salís!|guapo|ładny|guapos salís bonita
Hacia el mar, los seis.|el mar|morze|hacia mar seis
Has dicho «nada» dos veces.|dos veces|dwa razy|nada dicho repetir
Voy a ver el mar.|ver|zobaczyć|voy mar mirador
A ver qué hay detrás.|detrás|z tyłu|ver detrás vuelta
La cara de El Zorro, por fin entera.
Querían borrar un nombre, y es el único que ha dejado huella.|la huella|ślad|borrar nombre único huella
Con la mano no salen círculos así.|el círculo|koło|círculos mano herramienta
¿Estos círculos son tuyos?|el círculo|koło|círculos tuyos foto
Los círculos son de tu compás.|el compás|cyrkiel|círculos compás tuyo
Me dijiste que allí no había nada.|nada|nic|dijiste había mentira allí
Enséñame geometría.
Enséñasela a todos.|todos|wszyscy|enseñar enseña todos pueblo
Dásela a Inés. Ella lo vio antes que nadie.|Inés|Inés|dar dásela inés ella
Guárdala tú, hasta que puedas hablar.|guardar|przechować|guárdala guarda tú
¡Ahí está tu oreja!|la oreja|ucho|ahí está oreja
Ha quedado muy bien.|quedar bien|dobrze wyjść|bien bonito quedado
Luis, cuéntalo como puedas.|contar|opowiadać|cuéntalo cuenta puedas luis
Nico, eso es lo que queremos recordar.|recordar|przypominać sobie|queremos recordar nico
¿Qué llevas ahí, Inés?|llevar|nieść|llevas sobre qué ahí
La foto está muy bien.|bien|dobrze|foto bien bonita
¿Y ese hueco?|el hueco|puste miejsce|hueco vacío sitio
Sí. Pero todavía no puedo decirte dónde está.|todavía|jeszcze|sí puedo decirte encontré
No. Allí no había nada.|nada|nic|no había allí
Nada. Dilo en voz alta cada mañana.|en voz alta|na głos|dilo voz mañana nada
Una marca azul. El color no se va.|azul|niebieski|marca color azul pintura
Un bocadillo.
Encontré tu oreja. La tiene Luis.|encontrar|znaleźć|encontré oreja luis verdad sí
Nada de nada.|nada|nic|nada no
¿Qué se ha quemado?|quemarse|spalić się|quemado quemar fuego humo
¿Estaba escrita?|escribir|pisać|escrita letras papel
¿Queda algo?|quedar|zostać|queda resto trozos
El horno tenía hambre.
Voy a mirar los dibujos.|los dibujos|rysunki|mirar ver voy dibujo
Harina, agua y sal.|la harina|mąka|agua sal
Un saco, una jarra… y nieve.|la nieve|śnieg|saco jarra blanco
Las manos doblan la masa.|doblar|składać|manos masa
Aquí alguien cuenta algo.|contar|liczyć|cuenta números rayas tres
La masa duerme.|dormir|spać|masa noche descansa
Hay que esperar.|esperar|czekać|tiempo paciencia
Esto lo dibujó otra persona.|dibujar|rysować|dibujó otra persona mano
¿Una cola? ¿De quién?|la cola|ogon|quién zorro gato
¿Qué le falta a este pan?|faltar|brakować|falta pan
Hay una cola dibujada en la esquina.|la cola|ogon|esquina dibujo zorro
¿Quién más trabajaba aquí?|trabajar|pracować|quién más ayudante antes
El pan tiene novia.
Le pregunto yo.|preguntar|pytać|pregunto zorro voy
¿Este dibujo es tuyo?|el dibujo|rysunek|tuyo cola horno
¿Por qué te fuiste?|marcharse|odejść|fuiste irse por qué
Paco no sabe terminar el pan.|terminar|kończyć|pan falta mitad ayuda
¿Robaste tú el dinero?|robar|kraść|dinero caja ladrón
Se lo digo.|decir|powiedzieć|digo claro vale
Mejor díselo tú.|tú mismo|ty sam|díselo mejor habla
Traigo un recado de El Zorro.|el recado|wiadomość do przekazania|zorro traigo mensaje dice
Dice que os la dio a los dos y que no tocó la caja.|los dos|obaj|dio caja tocó
Dice que quiere hacer pan contigo otra vez.|contigo|z tobą|hacer pan otra vez volver
Dice que lo siente mucho.|sentirlo|żałować, być przykro|siente perdón disculpa
¿Cuánto costó ese reloj?|el precio|cena|cuánto costó reloj dinero
Olvida el dinero. Primero, el pan.|olvidar|zapomnieć|olvida dinero primero pan
El reloj es un pan con números.
Cuenta las veces que se dobla la masa.|doblar|składać|veces masa rayas dibujo
Cuenta los gatos.|los gatos|koty|gato
Voy a buscarlo.|buscar|szukać|voy zorro ahora
Paco te necesita. Ven a la panadería.|necesitar|potrzebować|paco ven panadería ayuda
Esas palabras no eran tuyas. Eran mías.|la verdad|prawda|palabras mías mentira inventé
Paco no entendió bien.|entender|rozumieć|paco mal entendió
Díselo tú. Tiene que saberlo.|saber|wiedzieć|díselo contar verdad tiene
Hoy no se lo digas.|callar|milczeć|no digas secreto hoy
Por la puerta, como todos.|la puerta|drzwi|todos entrar
Por detrás, para que no te vean.|detrás|z tyłu|atrás escondido vean
Por la sopa.
Tú, Paco. Es tu casa.|Paco|Paco|tú casa
El Zorro. Son sus manos.|El Zorro|Zorro|manos sus
Los dos juntos.|juntos|razem|los dos
¿Estás contento, Paco?|contento|zadowolony|feliz estás
¿Por qué lo apagaste?|apagar|gasić|por qué apagaste horno
No tienes que contarlo.|no hace falta|nie trzeba|contarlo tranquilo tienes
No. Esas palabras eran mías.|la verdad|prawda|no palabras mías
Sí, lo dijo él.|decir|powiedzieć|sí dijo
Lo hemos hecho.|conseguir|osiągnąć, dopiąć swego|hemos hecho bien
¿Hacemos el pan?|el pan|chleb|hacemos hacer empezamos
¿Cómo eran los dibujos?|los dibujos|rysunki|cómo eran repetir
Hasta mañana.|mañana|jutro|hasta adiós
¿Doblamos la masa?|la masa|ciasto|doblamos doblar empezamos
¿Cómo era la canción?|la canción|piosenka|cómo era letra paco
¿Quién vivía en la casa rota del puente?|la casa rota|zniszczony dom|vivir puente familia quién
¿De quién era el refugio de piedra?|el refugio|schronienie|refugio piedra pastor padre
¿Por qué se cayó el tejado de la casa del puente?|el tejado|dach|caer tejado casa puente teja
¿Se puede arreglar esa casa?|arreglar|naprawić|arreglar casa puente
¿De quién es la higuera de la casa rota?|la higuera|figowiec|higos higuera casa rota
¿Adónde se fueron los de la casa del puente?|marcharse|wyjechać|adónde fueron casa puente
¿Para qué es el ventanuco de la casa del puente?|el ventanuco|małe okienko|ventanuco ventana puente para qué
¿Qué son las muescas de la puerta?|las muescas|nacięcia|muescas puerta marcas
¿Por qué se fue tanta gente?|marcharse|wyjechać|fue gente ciudad
¿Juegas en la casa rota?|jugar|bawić się|juegas jugar casa rota
¿Para qué es el cencerro del refugio?|el cencerro|dzwonek owcy|cencerro refugio ovejas
¿Cómo se hace una casa sin cemento?|la piedra|kamień|casa cemento piedra hacer
¿Por qué está roto el refugio del pastor?|el refugio|schronienie|refugio roto pastor
¿Quién vivía en la casa del bosque?|la casa del bosque|dom w lesie|vivía bosque casa
¿Por qué es negra la tierra del bosque?|la tierra negra|czarna ziemia|tierra negra bosque carbón
¿Hay alguien en la casa del bosque?|la casa del bosque|dom w lesie|alguien bosque casa
¿Qué es el círculo de la piedra?|el círculo|kółko|círculo piedra marca olla
¿Qué pasó esos cuarenta días?|los días|dni|cuarenta días pasó verano
¿De quién es la olla del geranio?|la olla|garnek|olla geranio quién
¿Por qué se cayó la ladera?|la ladera|zbocze|ladera caer cayó tierra por qué
¿Por qué está tapada la fuente?|la fuente|źródło|fuente tapada caño agua
¿Qué curó a los enfermos?|curar|leczyć|curar enfermos ajo agua
¿Tu madre vive en la cuesta?|la madre|mama|madre vive cuesta casa
¿Por qué no se fue tu familia?|marcharse|wyjechać|familia fue quedarse
¿Por qué el suelo tiene dos colores?|la mitad|połowa|suelo dos colores baldosas
¿Por qué nadie se llevó ese suelo?|el suelo|podłoga|nadie llevó suelo
¿Por qué no tiene tejado la casa de la rosa?|el tejado|dach|tejado casa rosa
¿Quién vivía en la casa de la rosa?|la casa de la rosa|dom z różą|vivía casa rosa quién
¿Por qué tienen un hueco esas piedras blancas?|la piedra de sal|kamień do lizania dla owiec|hueco piedras blancas sal
¿Quién vivía en la casa de las ovejas?|las ovejas|owce|vivía casa ovejas quién
¿Cómo era Herminia?|Herminia|Herminia|Herminia cómo era lavandera
¿De quién era la pila de piedra?|la pila|kamienny basen|pila piedra quién
¿Dormía bien el primer farero?|el farero|latarnik|dormía primer farero
¿Quién plantó el árbol grande del columpio?|el árbol grande|wielkie drzewo|plantó árbol grande columpio quién
¿Cuántos años tiene el ficus?|el ficus|figowiec|años ficus cuántos
¿Quién hizo el columpio del árbol?|el columpio|huśtawka|columpio árbol hizo quién
¿Por qué se lava tan lejos del pozo?|el lavadero|pralnia|lava lejos pozo
¿De quién es el carro del cobertizo?|el cobertizo|wiata|carro cobertizo quién
¿Es segura la cuerda del lago?|la cuerda|lina|segura cuerda lago
¿De quién es el aguacate?|el aguacate|awokado|aguacate quién
¿Por qué es roja la savia del drago?|la savia|sok drzewa|savia roja drago
¿Qué hace una palmera aquí?|la palmera|palma (drzewo)|palmera aquí hace
¿Las flores con pico son pájaros?|el ave del paraíso|strelicja|flores pico pájaros
Nueve casas iguales. ¿Cómo sabían cuál era la suya?|igual|taki sam|casas iguales sabían
¿Para qué servían esas piedras negras?|el pedernal|krzemień|piedras negras servían
¿Quién hizo el arco de piedra?|el arco|łuk|quién hizo arco piedra
¿Por qué hay heno en la casa de los mineros?|el heno|siano|heno casa mineros
¿Quién vivía en la casa de los juncos?|la enea|pałka wodna|quién vivía casa juncos
¿Adónde se fueron los Silleros?|el mueble|mebel|adónde fueron Silleros
¿Quién rompió el aljibe grande?|la gota|kropla|rompió aljibe grande
¿Qué es ese círculo de piedra tan grande?|la era|klepisko|qué es círculo piedra
¿Adónde se fue la familia de Higinio?|la helada|mróz|adónde fue familia Higinio
¿Adónde se fueron los mineros?|cavar|kopać|adónde fueron mineros
¿Qué se oye debajo del arco?|aburrirse|nudzić się|oye debajo arco
¿Quién tiene la llave de la casa cerrada?|la cerradura|zamek w drzwiach|quién llave casa cerrada
¿De dónde era el agua de los cántaros?|el cántaro|dzban na wodę|de dónde agua cántaros
¿Por qué se fueron los Aguadores?|los aguadores|nosiwodowie|por qué fueron aguadores
¿Por qué tienen una montaña los cántaros?|la montaña|góra|por qué montaña cántaros
¿Quién tapó la ventana con tablas?|la tabla|deska|quién tapó ventana tablas
¿Qué se ve por la cerradura?|el ojo de la cerradura|dziurka od klucza|qué ve cerradura
¿Por qué hay una sábana colgada sobre el cañón?|la sábana|prześcieradło|sábana colgada cañón
¿Para qué sirve el muro ancho del puente?|el mulo|muł|muro ancho puente
¿Quién vivía en la casa de la puerta roja?|la puerta roja|czerwone drzwi|vivía casa puerta roja quién
¿Quién vendía en la casa del puente?|la venta|zajazd przy drodze|vendía casa puente quién
¿Adónde se fueron Rogelio y Milagros?|irse|wyjechać|fueron Rogelio Milagros
¿Por qué está cerrada la casa de los fareros?|cerrado|zamknięty|cerrada casa fareros
¿Para qué es el muro de la casa de los fareros?|el levante|wiatr ze wschodu|muro casa fareros
¿Qué hay debajo de la tapa de madera?|el aljibe|podziemny zbiornik na deszczówkę|debajo tapa madera
¿De quién son las chapas del suelo?|la chapa|kapsel|chapas suelo quién
¿A qué jugáis Nico y tú con las chapas?|la carrera|wyścig|jugáis chapas Nico
¿De quién es el coche viejo del puente?|la cuenta|rachunek|coche viejo puente quién
¿Por qué la ventana de la venta mira al puente?|servir|nalewać, podawać|ventana venta mira puente
¿Quién se sentaba en las piedras del puente?|sentarse|siadać|sentaba piedras puente quién
¿Dónde está la puerta del marco verde?|la puerta|drzwi|puerta marco verde dónde
¿Quién vivía en la casa del marco verde?|el marco|futryna|vivía casa marco verde
¿Había alguien cuando se cayó la ladera?|la ladera|zbocze|alguien había cayó ladera
¿De quién son los almendros?|el almendro|migdałowiec|almendros árboles quién
¿Quién era Blasa?|Blasa|Blasa (imię)|quién era pescado
¿Quién era Tobías?|Tobías|Tobías (imię)|quién era barquitos
¿Quién cocinaba en ese horno?|el horno|piec|horno cocinar cocinaba
¿De qué son los círculos del suelo?|el círculo|kółko|círculos suelo barriles
¿Qué es la mancha negra de la pared?|la mancha|plama|mancha negra pared
¿Cuántos escalones tiene la cuesta?|el escalón|stopień|escalones cuántos cuesta contar
¿Hoy también cuentas los escalones?|contar los escalones|liczyć stopnie|hoy cuentas contar escalones también vas
¿Cuántos te han salido hoy?|cuántos hoy|ile dziś|cuántos salido salen hoy número escalones
A mí me salen ciento treinta y dos.|ciento treinta y dos|sto trzydzieści dwa|salen a mí son cuento yo
¿Cómo se llama tu perro?|el perro|pies|llama perro nombre marrón
¿Cuántos años tiene tu perro?|la edad del perro|wiek psa|años tiene perro cuántos
¿Puedo acariciar a tu perro?|acariciar|głaskać|perro puedo tocar acaricio
¿Dónde está Bruno?|Bruno|Bruno (pies Quique)|dónde perro está anda
¿Bruno sabe contar?|contar|liczyć|bruno perro sabe números hueso
¿Dónde duerme Bruno?|dormir|spać|duerme perro noche manta
¿Bruno no persigue a las palomas?|perseguir|ścigać|bruno perro palomas corre
¿Por qué dan tantas vueltas las palomas?|dar vueltas|krążyć|vueltas palomas vuelan tantas
¿Cómo sabes que están todas?|todas las palomas|wszystkie gołębie|sabes palomas cuentas doce
¿Tienen nombre las palomas?|el nombre|imię|palomas llaman nombres
¿Has contado las palomas?|contar|liczyć|contado palomas cuántas doce
¿Te gustan las palomas?|las palomas|gołębie|gustan palomas pájaros
Hay palomas en la ropa de tu madre.|la ropa tendida|rozwieszone pranie|palomas ropa madre sábana
¿Sale agua de la fuente tapada?|la fuente|źródło|agua sale fuente tapada
¿La casa de Remedios no se cae?|la casa|dom|casa Remedios caer roca
¿Está lista mi silla?|mi silla|moje krzesło|silla lista arreglar pata reparar terminado
Toma, aquí tienes el dinero.|pagar|płacić|toma dinero monedas pago aquí cuatro
¿Puedo pagar otro día?|otro día|innym razem|pagar mañana luego después nudo
Quiero pagar la silla.|la silla|krzesło|pagar nudo cuerda deber dinero
Sí, claro, con mucho jabón.|jabón|mydło|sí claro lavado manos
Uy, se me ha olvidado.|olvidar|zapomnieć|no olvidado verdad perdón
¿Me vendes una vela?|la vela|świeca|vender comprar vela velas cuánto cuesta moneda
¿Adónde va ese barco?|ir a|płynąć, jechać do|barco barcos ferry carguero velero goleta pesquero mar horizonte lejos luz luces África puerto norte sur
¿De qué vives?|ganarse la vida|zarabiać na życie|vivir trabajo trabajar dinero sueldo ganar monedas
¿Has pescado algo hoy?|pescar|łowić ryby|pescado pez peces red barca mar sardina dorada pulpo
¿Te pagan por el viaje?|el viaje|podróż, przewóz|pagar barco monedas caja llevar cobrar
¿Quién te paga por el faro?|el sueldo|pensja|pagar faro gobierno sobre dinero luz
¿Qué esperas?|esperar|czekać|esperas barco vela muelle llega Marina
¿Qué vendes hoy?|vender|sprzedawać|vendes caja chocolate jabón hilo canicas cuánto
¿Te ayudo con la costura?|la costura|szycie|ayudar ayudo coser costura aguja enhebrar hilo
¿De quién es esta ropa?|la ropa|ubranie|ropa quién camisa falda chaleco delantal chaqueta blusa dueño
¿Quién te enseñó a coser?|coser|szyć|enseñar enseñó aprender aprendiste coser madre quién
¿Te pagan por coser?|pagar|płacić|pagan pagar dinero monedas cobrar cuánto coser
¿Cómo funciona la máquina?|la máquina de coser|maszyna do szycia|funciona máquina pedal rueda cómo
¿Cómo haces las velas?|la cera|wosk|hacer velas mojar hilo mecha palo cómo
¿Quién te compra velas?|vender|sprzedać|comprar compra velas quién vende cliente vecinos
¿Te falta algo?|la despensa|spiżarnia; zapasy|faltar necesitar quedar comida despensa
Yo tengo. Toma, para ti.|un regalo|prezent|dar regalar regalo gratis toma traer
Yo tengo. ¿Cuánto me das?|vender|sprzedać|vendo precio monedas cuánto pagar comprar
¿Qué tal el negocio?|el negocio|interes|ventas dinero negocio vender ganar trabajo
¿Llevas mucho tiempo esperando?|esperar|czekać|cuánto tiempo llevas esperando paciencia cola
¿Quién es el último?|el último|ostatni|cola turno vez fila último quién
¿Me enseñas a ordeñar?|ordeñar|doić|enseñar leche vaca aprender ordeño
¿Cómo están las vacas?|las vacas|krowy|vaca Lucera Morena prado establo
¿Me vendes una jarra de leche?|la leche|mleko|vender comprar jarra leche
¿Me vendes un poco de jamón?|el jamón|szynka|vender comprar jamón carne
¿De dónde viene el jamón?|la matanza|świniobicie|dónde viene jamón cerdo carne invierno
¿Qué significan los nudos?|los nudos|węzły|nudo cuerda significa deuda
Me lo llevo.|sí|tak|vale quiero toma llevar bueno
¿Adónde vas con el carrito?|el carrito|wózek|adónde ir carrito prisa
¿Qué llevas en el carrito?|la carga|ładunek|llevar carrito leña leche paquete
¿Me haces un carro?|un carro|wóz|hacer construir ruedas madera
Rojo, como las granadas.|rojo|czerwony|color pintar carro granada
Azul, como el mar por la tarde.|azul|niebieski|color pintar carro mar
Verde, como las aceitunas.|verde|zielony|color pintar carro aceituna
Amarillo, como los girasoles.|amarillo|żółty|color pintar carro girasol
Sin pintar. La madera ya es bonita.|sin pintar|bez malowania|color madera natural carro
¿Cómo va el carro?|el carro|wóz|trabajo falta terminar
¿Qué falta para el carro?|el carro|wóz|falta madera hierro material
Te traigo material para el carro.|el material|materiał|traer madera hierro carro
¿Me haces un favor?|un favor|przysługa|favor ayuda ayudar necesito pedir
Nada, gracias.
¿Puedo llevarme el carro del muelle?|el carro del muelle|wóz spod pomostu|puedo llevar carro muelle
¿Dónde está el carro del muelle?|el carro del muelle|wóz spod pomostu|dónde carro muelle
¿Quién va ganando?|la partida|partia (gry)|ganar letras puntos juego jugar
¿Quién juega a las letras en la plaza?|las letras|litery|jugar partida plaza tablero
¿Está fría el agua?|el agua|woda|fria lago nadar baño
¿Te bañas en el lago?|el lago|jezioro|bañar nadar mañana agua
¿Quién se baña en el lago?|el lago|jezioro|bañar nadar quien mañana
¿Qué hay en la maleta?|la maleta|walizka|dentro vendes tienes puesto
¿Tienes una linterna?|la linterna|latarka|donde vende comprar luz oscuro cueva
¿Quién vende unos prismáticos?|los prismáticos|lornetka|donde comprar tienes mirar lejos
¿Quién hizo la grúa de la cueva?|la grúa|dźwig|quien hizo construyo cueva pedro
¿Cómo saco una piedra grande de la cueva?|la piedra grande|duży kamień|sacar subir cesta cueva cuerda
¿Qué hay debajo de la cueva?|debajo de la cueva|pod jaskinią|abajo rio fondo profundo sima
¿Para quién es el alabastro?|el alabastro|alabaster|quien para luz piedra blanca
¿Para quién es este hierro?|el hierro|żelazo|quien para pedro mineral mena
¿Para quién es el mármol?|el mármol|marmur|quien para paco mesa piedra
¿Para quién es la geoda?|la geoda|geoda|quien para luis cristales piedra
Huele muy bien.|el olor|zapach|huele pan rico
¿A qué hora abres?|la hora|godzina|abres abre horario cuando
Mi zapato es un lunes.
Todavía no, pero voy a sembrar.|sembrar|siać|siembro plantar trigo semillas
¿Cómo sabes de dónde sopla?|el viento|wiatr|sopla aire
Traigo una caja de viento.
Sí, gracias. ¿Entonces somos primos?|los primos|kuzynostwo|primo prima familia parientes
Rosa me ha dado sopa.|la sopa|zupa|comido comida comer
He comido una escalera.
Sí. En las calles, en los libros, en la ropa.|las calles|ulice|calle libros ropa carteles
Muchas. A veces, demasiadas.|demasiadas|za dużo|muchas muchisimas
Las letras son peces.
Hola, Pepa. Mucho gusto.|saludar|przywitać się|hola gusto encantado encantada llamo
¿Y qué dice Pepa?|Pepa|Pepa (lalka)|muñeca dice
Soy un zapato.
Sí, me gusta la tierra.|la tierra|ziemia|campo trabajar ayudar
Hoy tengo sueño.|el sueño|sen, senność|cansado cansada dormir
Tengo dos vacas en el bolsillo.
¿Compras fotos?|las fotos|zdjęcia|foto compras postales
Yo escribo a mi familia.|la familia|rodzina|escribo madre padre
El sobre come sopa de noche.
Yo aprendo con la cámara.|la cámara|aparat|aprendo fotos
¿Qué hay en tu cuaderno?|el cuaderno|zeszyt|libreta apuntes
La pizarra nada muy rápido.
Quiero construir la mía.|construir|budować|casa mia propia
¿Haces muebles?|la carpintería|stolarstwo|haces muebles carpintero trabajo
El martillo está enamorado del jueves.
¿Dónde hay peces?|los peces|ryby|pez pescar pescado
¿Dónde hay perlas?|la perla|perła|perlas ostra ostras buscar
¿Me dejas una navaja?|la navaja|nożyk, scyzoryk|navaja cuchillo prestar abrir ostra
¿Cómo se coge un cangrejo?|el cangrejo|krab|cangrejos atrapar pinzas coger
Traigo pescado y marisco.|el marisco|owoce morza|vender pescado almejas ostras mejillones cangrejos
¿Por qué se llama el Redil?|el Redil|cmentarz, dawna zagroda|redil ovejas esquinas redondo
¿De quién es el cencerro del cementerio?|el cencerro|dzwonek owcy|oveja tumba padres
¿Por qué no hay nombres en las piedras?|las piedras|kamienie|nombres letras tumba
¿Tu hermana también se perdía?|tu hermana|twoja siostra|amparo perderse
¿Quién planta las amapolas?|las amapolas|maki|plantar flores tumba
¿Conociste a Teresa?|Teresa|Teresa|coser pedro mujer
¿Quién ha vivido más años aquí?|los años|lata|vivir abuela eulalia edad
¿Por qué hay tanta hierba vacía?|la hierba|trawa|sitio vacio cementerio
¿Vas mucho al cementerio?|el cementerio|cmentarz|teresa tumba flores visitar
¿Quién hizo el muelle?|el muelle|pomost|hacer construir padre
¿Por qué se sienta así tu gata?|la hogaza|bochenek|sienta sentada gata gato pan hogaza así rara
¿Cómo se llaman tus gatos?|el gato|kot|llaman gatos gatitos nombre
¿Cómo se llama tu gato?|el gato|kot|llama gato negro nombre
¿Tu gata es blanca o gris?|la gata|kotka|gata blanca gris color
¿De quién es el gato del puerto?|el gato|kot|gato puerto quién
¿De quién es la gata de tres colores?|la gata|kotka|gata tres colores quién
¿Qué hacen los escarabajos con la bola?|el escarabajo|żuk|hacen escarabajos bola pelotero
Las hormigas se llevan tu trigo.|la hormiga|mrówka|hormigas llevan trigo grano
He visto un escarabajo con una bola.|el escarabajo|żuk|visto escarabajo bola
¿Qué insecto tiene los ojos de oro?|el insecto|owad|insecto ojos oro crisopa
Mira a quién traigo.|en brazos|na rękach|mira traigo animal brazos
Hay un nido de golondrinas en tu casa.|el nido|gniazdo|golondrinas golondrina pájaros nido
Tocáis muy bien.|la música|muzyka|música canción guitarra tambor
Hay palomas en tu tejado.|las palomas|gołębie|palomas paloma tejado pájaros
¿Está torcido el muelle?|el muelle|pomost|torcido recto
¿Quién plantó el ciprés pequeño?|el ciprés pequeño|mały cyprys|plantar arbol madera
¿Queda sitio en el cementerio?|el cementerio|cmentarz|sitio quedar
¿Llegó Eulalia a los ciento uno?|Eulalia|Eulalia|ciento uno años edad
¿Quién lleva conchas al cementerio?|las conchas|muszle|tumba padre concha remo
¿Cómo se llamaba tu padre?|tu padre|twój tata|nombre llamar elias
¿Por qué hay una muela en el cementerio?|la muela|kamień młyński|piedra molino tumba padre
¿Quién sabía si iba a llover?|la lluvia|deszcz|llover saber rodilla
¿Qué llevas ahí?|llevar|nieść, wieźć|qué llevas traes ahí carrito caja
¿Por qué corres tanto?|correr|biec|prisa corres corriendo rápido deprisa por qué
¿Me das el de la tía Rosa?|la tía Rosa|ciocia Rosa|dame das periódico rosa tía llevo suyo
¿Cuándo llega el periódico?|llegar|przybywać|cuándo periódico viene semana barco
¿Qué dice el periódico?|el periódico|gazeta|noticias dice pone periódico leer cuenta fotos
¿Tú lo lees?|leer|czytać|lees lee leído voz alta tú
Te traigo el periódico.|traer|przynosić|periódico traigo toma aquí tienes para ti
¿Va a llover?|llover|padać|lluvia nube nubes tiempo mojar agua paraguas
¿Qué dicen las nubes?|las nubes|chmury|nube nubes cielo cirro cúmulo estrato nimbo cumulonimbo frente yunque claro tormenta anuncia anuncian
¿Te ayudo con las sillas?|las sillas|krzesła|ayudo ayudar ayuda silla sillas pizarra pizarras tapar cubrir guardar meter lona
¿Cuántos años llevó tu padre el molino?|el molino|młyn|padre años cincuenta
Hay cuarenta y siete rayas en la puerta.|las rayas|kreski|puerta cuarenta siete
¿Quién te enseñó a escuchar el viento?|el viento|wiatr|escuchar enseñar fermin
¿Eran amigos Fermín y tu abuelo?|Fermín|Fermín|abuelo amigos discutir
¿Llevó Fermín el molino cincuenta años?|Fermín|Fermín|molino cincuenta años
¿Quién está debajo de las amapolas?|las amapolas|maki|debajo tumba quien
¿Aquí la gente vive muchos años?|los años|lata|vivir gente mucho edad
¿Cuánta gente vive en Villaluna?|Villaluna|Villaluna|gente cuanta vivir
¿Cuántos años tienen los cipreses?|los cipreses|cyprysy|años viejo arbol
¿Por qué se llama Lunares?|Lunares|Lunares|isla nombre llamar
¿De quién es la tumba de las amapolas?|las amapolas|maki|tumba pirata quien
¿Cómo se llama ese sitio?|ese sitio|to miejsce|cementerio nombre llamar siesta
¿Conociste a Fermín?|Fermín|Fermín|harina pan conocer
¿Quién vive en el faro?|el faro|latarnia morska|vive
La ola lleva gafas de pan.
¿Quién decía eso?|ella|ona|quien decia eso
Buenos días, Duende.|saludar|przywitać się|hola buenos buenas dias tardes noches
Soy una ventana con patas.
¿Dónde se esconde?|el escondite|kryjówka|esconde escondida
¿Recuerdas algo?|los recuerdos|wspomnienia|recuerdas memoria
Dame tres kilos de martes.
No. Necesito pruebas.|las pruebas|dowody|prueba inocente culpable creo
¿Por qué ha sonado la campana?|la campanada|uderzenie dzwonu|por que sonado suena campana dzwon toca toque
¿Por qué estás siempre en la torre?|la torre|wieża|campana siempre
La luna me debe un calcetín.
¿Para mí?|para mí|dla mnie|mi mia mio yo
Hoy no, gracias.|hoy no|dziś nie|otro dia mañana
Quería ver cómo vives. Perdona.|la curiosidad|ciekawość|vives perdona perdon curioso curiosa
La puerta estaba abierta.|la puerta|drzwi|abierta
Me manda Rosa.|Rosa|Rosa|manda tia
Busco una cuchara.|una cuchara|łyżka|busco
Perdona. Buenas noches.|perdona|przepraszam|perdon siento noches
Es urgente.|urgente|pilne|prisa importante
La luna ha llamado, no yo.
Soy yo. ¿Puedo pasar?|soy yo|to ja|pasar entrar puedo
Nadie.|nadie|nikt|ninguno
Perdona, ya me voy.|ya me voy|już idę|perdona voy adios
¿Puedo ver tu casa?|tu casa|twój dom|ver casa visitar
A ninguna parte.|a ninguna parte|donikąd|nada ningun paseo
A la luna, por la escalera.
¿Me lo cuentas?|cuéntame|opowiedz mi|cuentas contar historia
Entré en tu casa sin llamar. Perdona.|la verdad|prawda|entre casa llamar perdona
Me lo ha dicho alguien.|alguien|ktoś|dicho
Nada, nada. Es una pregunta tonta.|nada|nic|tonta tonto olvidalo
Sí, eso.|sí|tak|eso exacto claro
No, otra cosa.|no|nie|otra cosa
Quiero hablar de otra cosa.|otra cosa|coś innego|cambiar tema
Hasta luego.|adiós|do widzenia|luego chao pronto mañana voy
¿Cómo se llama este sitio?|este sitio|to miejsce|lugar sitio llama letrero cartel tienda
¿Qué recuerdas de aquella noche?|aquella noche|tamta noc|recuerdas
Queremos hablar contigo.|una conversación|rozmowa|hablar conversar
Necesito una herramienta.|una herramienta|narzędzie|herramientas necesito
¿Quién tiene un hacha?|el hacha|siekiera|hacha cortar árbol leña
¿Dónde hay un pico?|el pico|kilof|pico romper piedra cueva
¿Me prestas la pala?|la pala|łopata|pala prestar dejar
¿Quién tiene una regadera?|la regadera|konewka|regadera regar agua azada
¡Gracias!|gracias|dziękuję|si
Quizás más tarde.|más tarde|później|luego despues quizas
¿Jugamos a las letras?|las letras|litery|jugamos jugar juego partida
¿Necesitas algo para el horno?|el horno|piec|necesitas harina trigo huevos miel vender
¿Necesitas material para el taller?|el material|materiał|necesitas madera hierro cobre vender taller
Quiero pagar.|pagar|płacić|quiero cuenta cuanto es dinero
Aquí tienes.|el dinero|pieniądze|toma aqui tienes monedas pago
Dejo la última cosa.|la última cosa|ostatnia rzecz|dejo quito ultima
Hoy no compro nada.|no comprar nada|nic nie kupić|hoy nada compro
Quiero comprar y vender.|el mercado|targ|comprar vender compro vendo precio
¿Puedo ver los muebles?|los muebles|meble|mueble silla mesa cama catalogo
¿Dónde puedo construir?|el terreno|teren, działka|donde construir sitio
Quiero construir una casa.|una casa|dom|construir permiso
Tengo fotos nuevas.|mis fotos|moje zdjęcia|foto fotos nuevas postales
Más tarde.|más tarde|później|luego despues ahora
Aquí tienes las monedas.|las monedas|monety|dinero pago toma
¿Cómo gano doscientas monedas?|ganar dinero|zarabiać|dinero monedas gano trabajo
¡Sé la palabra!|la palabra|słowo|se
Tengo que pensarlo.|pensar|myśleć|pensarlo luego
Voy a contarlo.|contarlo|opowiedzieć o tym|contar amigo
Vamos a pensarlo.|pensar|myśleć|pensarlo luego
Me voy.|adiós|do widzenia|voy
La dejo aquí.|dejar|zostawić|dejo dejarla quedarse
La borro.|borrar|zmazać|borro borrarla limpiar
¿Qué ritmo es ese?|el ritmo|rytm|musica golpe
¿Qué escondes ahí?|el secreto|tajemnica|escondes esconder escondido
He encontrado un libro. ¿Es tuyo?|el libro|książka|encontrado tuyo
He recogido los huevos.|los huevos|jajka|huevo gallinas recogido
He encontrado un huevo en la hierba.|el huevo|jajko|hierba gallina
Sí, me siento.|sentarse|usiąść|siento si jugar
Solo miro.|mirar|patrzeć|miro solo
Sí, seguimos.|seguir|grać dalej, kontynuować|seguimos si
No, una partida nueva.|una partida nueva|nowa gra|nueva empezar otra
Ahora no.|ahora no|nie teraz|luego tarde
¡Vamos!|vamos|chodźmy|si empezamos claro
Tú y yo.|tú y yo|ty i ja|dos solos nosotros
Repasamos las palabras de oro.|repasar|powtarzać|repasamos oro palabras
Otra partida.|otra partida|jeszcze jedna gra|jugar otra revancha
Vale, espero aquí.|esperar|czekać|espero aqui
Muy bien.|vale|dobrze|bien
Prefiero no decir nada.|el silencio|milczenie|callar nada prefiero
Estoy de acuerdo.|de acuerdo|zgoda|si vale acuerdo
Espera, vamos a hablarlo.|espera|poczekaj|hablarlo hablar no
¿Por qué está vacío el tablón de la plaza?|el tablón|tablica|vacio plaza
¿Qué piensas del tablón?|el tablón|tablica|piensas opinas plaza
Entiendo que te moleste.|entender|rozumieć|entiendo comprendo molesta razon
Las palabras son de todos.|todos|wszyscy|palabras
¿Por qué borras el tablón?|borrar|ścierać|borras trapo
Mi abuela es un tablón.
¡A mí también me gusta!|me gusta|podoba mi się|gusta bonito tambien
¿Y los que están en contra?|en contra|przeciw|contra enfadados
El tablón sabe a queso.
¿Cuándo puedo verlo?|¿cuándo?|kiedy?|cuando hora verlo
Voy a buscarla.|buscar|szukać|voy buscarla
La postal tiene hambre.
Tengo tu foto.|tu foto|twoje zdjęcie|foto tengo
¿Cómo era la frase?|la frase|zdanie|era
Ya me acuerdo.|ya me acuerdo|już pamiętam|acuerdo recuerdo gracias
¿Necesitas alguna foto?|las postales|pocztówki|necesitas postal foto encargo
¿Para quién son los higos del sótano?|los higos|figi|higo sotano tarro
En el tarro pone «para cuando vuelvas».|el tarro|słoik|pone escrito vuelvas leido
Entonces, ¿me los puedo comer?|comer|jeść|comerlos puedo
Perdona. No pregunto más.|perdona|przepraszam|perdon pregunto
Me pierdo en tu familia. ¿Quién es quién?|tu familia|twoja rodzina|familia quien parientes
Primos lejanos.|primos|kuzyni|lejanos primo prima
Familia.|familia|rodzina|
No lo sé.|no sé|nie wiem|se idea
¿Quién es la señora del retrato?|el retrato|portret|señora abuela
¿Cómo se llaman esos vientos?|la rosa de los vientos|róża wiatrów|vientos llaman nombres
¿Para quién es el jarabe?|el jarabe|syrop|medicina
¿A quién escribes por la noche?|la hoja en blanco|czysta kartka|escribes carta hoja noche
¿Por qué guardas papeles vacíos?|los papeles|papiery|papel vacios guardas
¿Cómo vas a sacar la barca de casa?|la barca|łódka|barco sacar
¿De quién es ese pincel?|el pincel|pędzel|pintura
¿Enciendes tú las farolas de la plaza?|las farolas|latarnie|encender farola plaza noche luz
¿Quién enciende las lámparas de la cuesta?|las lámparas|lampy|encender lámpara cuesta escalera noche luz
¿Hay luz eléctrica en el pueblo?|la luz|światło|eléctrica electricidad lámpara
¿De dónde viene el queroseno?|el queroseno|nafta|donde viene comprar lámpara
¿De quién es el impermeable grande?|el impermeable|płaszcz przeciwdeszczowy|impermeable
¿Para quién son las siete velas iguales?|las velas|świece|vela siete
¿Quién es el hermano de la foto doblada?|el hermano|brat|foto doblada
¿Qué cocinas?|cocinar|gotować|cocinas cocina olla cena comida haces
¿Qué cenas?|cenar|jeść kolację|cenas cena comes plato comida
¿Qué hay hoy para cenar?|la cena|kolacja|hoy cenar cena hay comida
¡Qué bien huele!|oler|pachnieć|huele bien olla comida
Está muy rico.|rico|smaczny|rica bueno buena gusta
Le falta sal.|la sal|sól|falta sal soso
¿Te ayudo con la ropa?|la colada|pranie|ayudo ayudar ayuda ropa colada tender recoger doblar sábana cuerda
¿Te ayudo a fregar?|fregar|zmywać naczynia|ayudo ayudar ayuda fregar lavar platos secar
¿Puedo plantar un árbol?|plantar un árbol|sadzić drzewo|puedo plantar plantamos sembrar árbol arbolito hoyo fruta
¿Te ayudo a llevar algo?|llevar algo|zanieść coś|ayudo ayudar ayuda llevar paquete cesta recado
Claro, yo lo llevo.|yo lo llevo|ja to zaniosę|claro llevo si vale
Hoy no puedo.|no puedo|nie mogę|no puedo hoy tarde
¿Te ayudo con la cena?|la cena|kolacja|ayudo ayudar ayuda cenar
¿Qué tiene ese sitio?|ese sitio|to miejsce|sitio lugar silla plato tiene nerviosa
Una silla es una silla.|la silla|krzesło|igual
La cena vive en Madrid.
Voy a mirar.|mirar|popatrzeć|voy ver miro
Ahora no puedo.|ahora no|nie teraz|puedo luego
Una silla con paciencia.|la paciencia|cierpliwość|paciente
Aquí se sentaba alguien.|alguien|ktoś|sentaba persona
Tiene pintura azul en el asa.|la pintura azul|niebieska farba|azul asa color
Es una taza vieja, nada más.|la taza|kubek|vieja nada
¿Qué hay para cenar?|la cena|kolacja|cenar hay sopa comida
Vale, lo tengo.|entendido|zrozumiano|vale tengo claro entiendo
¿Puedes repetirlo?|repetir|powtórzyć|repetirlo otra vez repite
La sopa está debajo del gato.
¿Cómo era la receta?|la receta|przepis|sopa era
¿Ponemos la mesa?|la mesa|stół|poner ponemos platos
Rosa te invita a cenar esta noche.|una invitación|zaproszenie|invita invitar cena cenar rosa
Pan, claro. Y hambre.|el pan|chleb|hambre
Un paraguas para la sopa.
Déjalo, lo pienso otra vez.|pensar|myśleć|dejalo pienso
Entonces ven. Ella también tiene preguntas.|las preguntas|pytania|ven venir pregunta
Trae tu martillo enamorado.
Por eso te invito.|invitar|zapraszać|eso invito si
Cenamos velas con patatas.
¿Por qué lo pones ahí, Paco?|el pan|chleb|pones ahi trozo flor
¿Preferís no hablar de eso?|el silencio|milczenie|callar preferis hablar
Si preferís que no hablemos de eso, lo entiendo.|el silencio|milczenie|callar preferis hablar entiendo
¡Qué buen tiempo hace!|el tiempo|pogoda|buen sol calor
¿Conoces esa silla?|la silla|krzesło|conoces
¿Quién quiere más sopa?|la sopa|zupa|quiere mas
¿Para quién es esa vela, Luz?|la vela|świeca|quien
Qué vela tan bonita. ¿Hay postre?|el postre|deser|dulce bonita
¿Cómo estás, tía?|¿cómo estás?|jak się czujesz?|estas tal
Sigue. Una silla vacía también es una invitación.|seguir|robić dalej|sigue poner plato invitacion si
Para. Ya puedes descansar.|descansar|odpoczywać|para parar descansa basta
Vale.|vale|dobrze, zgoda|bien acuerdo si claro
Gracias.|gracias|dziękuję|muchas vale
Vale. Otro día.|otro día|innym razem|vale luego manana
Vale. Lo escribo yo.|escribir|pisać|escribo vale yo
Vale. No diré nada.|callar|nic nie mówić|callo secreto nada dire vale prometo
Volveré.|volver|wrócić|vuelvo luego otro dia
Perdón. Otra vez.|otra vez|jeszcze raz|perdon repetir repito
¡Perfecto!|¡perfecto!|świetnie!|bien muy genial
El plato quiere ser alcalde.
No. Cambié de tema para no hacerle daño.|la verdad|prawda|no cambie tema daño
Sí, claro. Una prima.|una prima|kuzynka|si claro creo
¡Qué hambre! Gracias, tía.|el hambre|głód|gracias comer rico
¿Para quién es el plato de más?|el plato de más|dodatkowy talerz|plato quien mas
El tenedor vive en Portugal.
Buscamos las palabras perdidas.|las palabras|słowa|buscamos palabra perdidas
Todavía no lo sabemos.|no sabemos|nie wiemy|todavia sabemos se
Tengo doce años de pan.
Sí, con patatas, por favor.
El martes es muy alto.
Mide un metro y medio.
A las ocho y media.
Me duele la mesa.
¿Para quién es la sal?|la sal|sól|quien para paco pan
¿Para quién son los clavos?|los clavos|gwoździe|quien para pedro clavo
¿Para quién es el aceite?|el aceite|oliwa|quien para lola barril
¿Para quién es el papel?|el papel|papier|quien para ines cartas
¿Para quién es la cera?|la cera|wosk|quien para luz velas
¿Para quién son las semillas?|las semillas|nasiona|quien para maria semilla sembrar
¿Dónde vive Rosa?|la última casa|ostatni dom|donde vive rosa casa tia busco
¿Para quién es el café?|el café|kawa|quien para rosa
¿Para quién son las tizas?|las tizas|kreda|quien para luis tiza escuela
¿Qué llevas en el barco?|la carga|ładunek|llevas traes barco cubierta cosas
¿Cuándo sales al mar?|salir al mar|wypływać w morze|cuando sales vas mar barco hora dia
¿Cómo traigo los troncos?|traer los troncos|przywieźć kłody|como traigo llevar tronco troncos madera carro bosque
¿Dónde puedo serrar un tronco?|serrar|piłować|donde puedo sierra tronco madera cortar caballete
¿Por qué abres las ventanas?|las ventanas|okna|ventana abrir abierta aire fresco ventilar
¿Para qué usas la polea?|la polea|bloczek|polea cuerda gancho saco heno subir bajar tirar
¿Para qué sirve la algarroba?|la algarroba|strąk szarańczynu|algarrobo algarrobas vacas sirve comer árbol
¿Qué haces con los piñones?|los piñones|orzeszki pinii|piñón pino piña haces bollos árbol
¿Qué madera es la más dura?|la madera dura|twarde drewno|encina roble dura fuerte árbol
¿Dónde crecen los álamos?|los álamos|topole|álamo crecen agua árbol río
¿Se come el fruto del madroño?|el madroño|drzewo truskawkowe|fruto madroños comer come árbol
¿Qué tiempo hace ahí?|el tiempo|pogoda|tiempo hace llueve lluvia sol nubes viento
¿Ha llegado la barca?|la barca|barka|barca barco llegado llegar puerto muelle
¿Cómo está la lámpara?|la lámpara|lampa|lámpara luz encendida apagada pesa cuerda
Ya le he dado cuerda a la lámpara.|dar cuerda|nakręcić|cuerda manivela lámpara girado pesa
¿Dónde estás?|¿dónde?|gdzie?|dónde estás casa faro puerto
¿Me oyes bien?|oír|słyszeć|oyes oigo escuchas bien
¿Vienes al faro?|venir|przyjść|vienes ven faro venir
¿Cuándo vuelves a casa?|volver|wracać|cuándo vuelves casa hora
¿Con quién habla este teléfono?|el teléfono|telefon|teléfono quién cable habla
¿Qué es lo más difícil de la obra?|lo difícil|to, co trudne|más difícil obra cuesta trabajo casa reforma
¿Te gusta la isla?|la isla|wyspa|gusta isla pueblo vivir aquí contenta
¿Por qué no deshaces la maleta?|la maleta|walizka|deshaces maleta cerrada abres guardas ropa
¿Qué cuentas?|contar|liczyć|cuentas contando números cuántos
¿Te gusta la escuela?|la escuela|szkoła|gusta escuela clase maestro colegio
La paloma lee el tejado con los codos.
La maleta cena paraguas los jueves.
El escalón se ha comido un número.
¿Cómo va la obra?|la obra|remont|cómo va obra casa tejado avanza reforma
¿Estás ayudando con la obra?|ayudar|pomagać|ayudando ayudas obra casa trabajas aquí
¿Para quién es esa olla?|la olla|garnek|para quién olla sopa llevas eso
¿Por qué no llamas a la puerta?|llamar a la puerta|zapukać|por qué no llamas puerta entras tocas
¿Quién ha dejado esa olla?|la olla|garnek|quién ha dejado olla sopa puerta
Sí, vamos.|el lago|jezioro|vamos voy sí claro vale apunto contigo
Más tarde, quizá.|más tarde|później|luego después quizá quizás rato
No, gracias. Hoy no puedo.|hoy no|dziś nie|gracias puedo otro día
¿Es muy hondo el lago?|hondo|głęboki|lago profundo cubre metros fondo
¿Hacemos una carrera?|la carrera|wyścig|carreras nadar orilla rápido primero
Yo me vuelvo ya.|volver|wracać|vuelvo voy casa marcho
¿Qué está remendando?|la red|sieć|remendar redes red agujero pescar
¿Le digo algo a Inés?|un recado|wiadomość|decir algo recado inés cartera
¿Le digo algo a Paco?|un recado|wiadomość|decir algo recado paco panadero
¿Le digo algo a Remedios?|un recado|wiadomość|decir algo recado remedios
¿Le digo algo a Pedro?|un recado|wiadomość|decir algo recado pedro
¿Le digo algo a Marina?|un recado|wiadomość|decir algo recado marina hija
¿Le digo algo a tu madre?|un recado|wiadomość|decir algo recado madre mamá
Paco dice que el bollo está en la ventana.|de parte de Paco|od Paca|paco dice bollo ventana
Inés dice que la esperes en el banco.|de parte de Inés|od Inés|inés dice esperar banco tarde
Pedro dice que el muelle sigue recto.|de parte de Pedro|od Pedra|pedro dice muelle recto café
Remedios dice que te cuides.|de parte de Remedios|od Remedios|remedios dice cuidarse torcido muelle
Tu madre dice que te abrigues.|de parte de tu madre|od twojej mamy|madre dice abrigarse chaqueta frío
Marina dice que ya ha vuelto.|de parte de Marina|od Mariny|marina dice volver vuelto
Ya se lo he dicho.|el recado|wiadomość|dicho recado ya sabe
¿Me vendes ese bollo de la ventana?|el bollo|bułeczka|vender bollo ventana plato comprar
¿Qué nombre tiene?|el nombre|imię|nombre llamarse bollo
¿Me vendes algo?|vender|sprzedawać|vendes algo comprar quiero
Yo te lo pido con palabras.|con palabras|słowami|pido pedir palabras digo hablar
¿Y qué haces entonces?|entonces|wtedy|qué haces dedo entiendes
Vale, vamos a probar.|probar|próbować|vale vamos sí claro
¿Me pesas una cosa?|la báscula|waga|pesar pesas pesa cosa balanza peso
Lola, me has dado ocho monedas de más.|de más|za dużo|ocho monedas sobran demasiado equivocado vuelta devolver
Gracias. ¡Que tengas un buen día!|buen día|miłego dnia|gracias tengas adiós hasta luego
¿Te ayudo a vender?|ayudar|pomagać|ayudo vender ayuda ayudarte
¿Cuánto cuestan?|el precio|cena|cuánto cuestan cuesta precio
`;
const M=new Map();for(const w of T.trim().split('\n')){const [z,t,pl,kl]=w.split('|');M.set(z.trim(),{t:(t||'').trim(),pl:(pl||'').trim(),kl:(kl||'').trim()})}
/* zdanie spoza listy: najdłuższe słowo, które coś znaczy */
const PUSTE=new Set('el la los las un una unos unas de del al a en y o que por para con me te se le lo mi tu su es son está esta este ese esa eso muy ya aquí ahí pues no sí hay más cómo qué quién dónde cuándo cuál también puedo puedes quiero tengo tienes'.split(' '));
export function temat(es){const m=M.get(es);if(m)return m;const l=es.replace(/[^\p{L} ]+/gu,'').split(/\s+/).filter(x=>x&&!PUSTE.has(x.toLowerCase())).sort((a,b)=>b.length-a.length);return{t:(l[0]||es.replace(/[^\p{L} ]+/gu,'')).toLowerCase(),pl:'',kl:'',brak:1}}
export const TEMATY=()=>[...M].map(([es,m])=>({es,...m}));
