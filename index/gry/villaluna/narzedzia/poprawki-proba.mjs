/* Próba poprawiania zdań, sam Node: node narzedzia/poprawki-proba.mjs [WSZYSTKO]
   1. DOBRE: poprawnych zdań nie wolno ruszyć ani zamienić na inne;  2. ZLE: zdanie z błędem → poprawka i jej waga (2 głośna, 1 cicha);
   3. wszystkie zdania ze sluch/zdania.txt i tematy.js: ile z nich zostaje zmienionych. Akcenty, wielkość liter i znaki się nie liczą;
   4. TABLICA: zdanie na lekcji u Luisa, litera w literę;  5. WPROST i ODMIANA: zdania i formy słów, których nie wolno zamienić na inne.
   ROZUMIE=plik sprawdza inną wersję rozumie.js. Kończy kodem 1, gdy coś jest nie tak w częściach 1, 2, 4 i 5 albo w 3 przybyło zmian ponad ZNANE. */
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';import {availableParallelism} from 'node:os';
import {Rozum,Slownik,LUDZIE,pewne,czytaj} from './slownik-node.mjs';
const DOBRE=`Mucho gusto
Encantada
Encantado de conocerte
Igualmente
El gusto es mío
Hace mucho frío
Hace mucho calor hoy
Hace mucho sol
Hace mucho viento
Hoy hace un poco de frío
Tengo mucho frío
Tengo mucho calor
Tengo mucho sueño
Tengo mucho miedo
Tengo mucha hambre
Tengo mucha sed
Tengo mucha prisa
Tengo un poco de hambre
No tengo hambre
A mí también
A mí tampoco
Yo también
Yo tampoco
A mí también me gusta
A mí también me gustan los perros
A mí no me gusta nada
A mi hermana le gusta el mar
A mis padres les gustan los gatos
A él le gusta el café
Me gusta mucho bailar
Me gusta la música y el cine
No me gustan las espinacas
Me gustas mucho
¿Te gusto?
Con mucho gusto
Qué gusto verte
Tienes buen gusto
Soy profesora
Soy vegetariana
Soy enfermero
Soy ingeniera
Soy fontanero
Soy camarera en un restaurante
Soy de Gdynia
Soy polaca
Soy muy alegre
Soy una persona tranquila
Trabajo de profesora
Trabajo de camarero
Trabajo en una oficina
Trabajo mucho
¿Qué tipo de música te gusta?
¿Qué tipo de pan es este?
Es divertido
Es muy divertido
Sí, es divertido
Es muy grato
Fue un gesto bonito
Es un pacto entre amigos
Es un pueblo precioso
De nada
Muy bien, ¿y tú?
Muy bien, ¿y usted?
Bien, gracias, ¿y usted?
Muy bien, gracias. ¿Y tú?
Qué pena
Lo siento
Lo siento mucho
Por supuesto
Claro que sí
Me duele la cabeza
Me duelen los pies
Me duele mucho la espalda
Me llamo Ola
Me llamo Katarzyna
Mi nombre es Zuza
Tengo treinta años
Tengo cuarenta y dos años
Mi hijo tiene un año
Tengo 35 años
¿Tienes frío?
¿Tienes mucha sed?
¿Cuántos años tienes?
¿Cuántos años tiene tu hermana?
Ya no tengo miedo
Estoy cansada
Estoy muy cansado
Estoy enferma
Estoy de vacaciones
Estoy de acuerdo
Estoy aprendiendo español
Estoy contento de estar aquí
Está cansado de trabajar
Es una mujer cansada
Ayer fui a la playa
Ayer fui al mercado con mi tía
Mañana voy a ir al puerto
Mañana voy a la playa
Voy a clase
Voy a casa
Estoy en casa
Salgo de casa a las ocho
Mi madre vive en Polonia
Vivo en un piso pequeño
Vivo sola con mi gato
Tengo un perro en casa
Tengo dos hermanos
Tengo una hermana mayor
Mi casa es pequeña
Mi casa es grande y bonita
Mi abuelo murió el año pasado
Mi abuela está enferma
Echo de menos a mi familia
Los tomates están maduros
Quiero dos tomates
Quiero un kilo de tomates
Quiero aprender mucho
Quiero comprar una camiseta azul
Yo quiero aprender mucho de español
Yo nací en Polonia
Yo viví en Madrid
Yo estuve en España el verano pasado
Yo no sé nadar
Yo me levanto temprano
Yo lo veo
Yo la conozco
Yo creo que va a llover
Yo desayuno a las ocho
Yo cocino los domingos
Yo estudio mucho
Yo nunca como carne
Nunca como carne
Como pan con queso
Como tú quieras
Tú hablas muy bien
Tú eres muy amable
Tú y yo somos amigos
Tú siempre llegas tarde
Ella tiene un gato negro
¿Cómo va el molino hoy?
¿Cuándo empieza la clase?
¿Cómo está tu madre?
¿Cómo son tus vecinos?
¿Dónde compraste el sombrero?
¿Dónde están los niños?
¿Dónde hay una farmacia?
¿Dónde es la fiesta?
¿A qué hora abres la panadería?
¿Qué vas a hacer mañana?
¿Qué hiciste ayer?
¿Qué has comido hoy?
¿Qué te pasa?
¿Qué prefieres, el mar o la montaña?
¿Prefieres el café o el té?
¿Por qué vives aquí?
No sé dónde
No sé cuándo viene
No sé qué hacer
Hay mucha gente
Hay muchos pájaros
Hace poco tiempo que estoy aquí
Es mucho mejor
Es mucho más grande
Me siento mucho mejor
Como mucho por la noche
El agua está fría
El agua fría es buena
Tengo las manos frías
La sopa está fría
Es un día frío
Mucha suerte
Está lloviendo mucho
La película fue aburrida
El problema es grande
Es un problema serio
La mano derecha
La foto es bonita
Hoy es un día bonito
Un vaso de agua fresca
Esta mañana he visto una ballena
He perdido mi mochila
He encontrado una moneda
Me he perdido
Mi color favorito es el verde
Mi comida favorita es la paella
Es la hermana de Paco
¿Me das un pan?
¿Me puedes ayudar?
¿Puedo sentarme aquí?
Son las tres y media
¿Cómo se dice dom en español?
¿Cómo se dice kot en español?
Como se dice kot
¿Cómo digo dom?
¿Cómo se dice chleb?
¿Qué significa pueblo?
¿Qué significa madrugar?
¿Cómo se llama esto?
Ten cuidado
Eso es todo
Bueno, hasta luego
Nos vemos mañana
¡Qué bonito!
Perdona, no te he entendido
Somos amigos
Somos cuatro en mi familia
Ellos son muy simpáticos
Estamos muy contentos
Mis padres son mayores
Me encanta cocinar
Prefiero quedarme en casa
Cuando era pequeña vivía en el campo
Si llueve, me quedo en casa
Necesito descansar un rato
Tengo que irme
Hay que tener paciencia
El frío no me gusta
El miedo es normal
Soy muy friolera
Estoy muerta de hambre
Estoy muerto de sed
Estoy a dos pasos
Es hora de comer
Tú tranquilo
Yo primero
¿Tú solo?
Y tú, ¿de dónde eres?
Mi hermano es profesor
Mi madre es médica
La guitarra suena bien
Una pregunta, por favor
Hola Paco, ¿cómo estás hoy?
Hoy estoy un poco cansada
Esta tarde voy al lago con Nico
El lago está muy tranquilo por la mañana
Me gustaría aprender a pescar
¿Me enseñas a hacer pan?
Necesito harina y huevos
¿Cuánto vale este queso?
Es demasiado caro para mí
No tengo suficiente dinero
Soy alérgica a los gatos
Soy traductora y vivo sola
Trabajo como enfermera en un hospital
Trabajo desde casa
Mi marido es cocinero
Mi novia se llama Ana
Estoy casado y tengo dos hijos
Estoy soltera
No estoy segura
Anoche dormí muy mal
Anoche soñé con el mar
He dormido poco
Ayer comí demasiado
El año pasado estuve en Sevilla
La semana que viene vuelvo a Polonia
En invierno hace mucho frío en mi país
En mi país nieva mucho
Allí hace más frío que aquí
Me da miedo la oscuridad
Tengo miedo a las arañas
Tengo ganas de bailar
Tengo que comprar leche
Tengo una pregunta
Tengo fiebre y dolor de garganta
Me duele el estómago desde ayer
Me he caído de la bicicleta
¿Dónde puedo lavarme las manos?
¿Dónde se compra el pan?
¿Quién vive en esa casa?
¿De quién es este perro?
¿De quién son estas llaves?
¿Para quién es la carta?
¿Con quién hablas?
¿Cuántos gatos hay en el pueblo?
¿Cuántas personas viven aquí?
¿Cuánto tiempo llevas aquí?
¿Cuál es tu comida favorita?
¿Cuáles son tus flores favoritas?
¿Qué significa esta palabra?
¿Qué quiere decir gaviota?
¿Cómo se escribe tu nombre?
¿Cómo se pronuncia esto?
¿Cómo se dice mleko?
¿Cómo digo pies en español?
¿Puedes hablar más despacio?
¿Puedes repetirlo, por favor?
No te he entendido bien
Hablo solo un poco de español
Estudio español desde enero
El español es difícil pero bonito
Las palabras nuevas son difíciles
Yo no hablo bien
Yo no me acuerdo
Yo no lo sabía
Yo nunca he visto el mar
Yo antes vivía en la ciudad
Yo casi siempre ceno tarde
Yo prefiero el té
Yo me llamo Kasia y tú
Yo también quiero ir
Tú sabes mucho
Tú no me conoces
Tú me recuerdas a mi abuela
¿Tú qué opinas?
¿Tú crees?
Tú mismo lo dijiste
Más alto que tú no hay nadie
Mi hermana es más alta que yo
Mi hermano mayor trabaja en un banco
Mi perro se llama Fido y es muy listo
Mi perra está dormida
Nuestra casa es vieja
Su barca es roja y blanca
La casa de mi tío es pequeña
La hermana de Pedro es muy simpática
El hijo de la panadera es alto
Los hijos de Carmen son traviesos
Las puertas de la iglesia están abiertas
Una taza de café negro
Una botella de vino tinto
Un trozo de tarta casera
Dos kilos de patatas nuevas
Tres de mayo
Son las ocho y cuarto
A las dos me voy
A las tres de la tarde
Mi cumpleaños es el cinco de junio
Nací en mil novecientos noventa
Hace dos años que no fumo
Dentro de tres años me jubilo
Hace tiempo que no te veo
El agua del pozo está limpia
El aula está vacía
El mapa está roto
El día es largo
La mano está sucia
La radio está rota
El tema es complicado
El arte es bonito
Esta noche hay luna llena
Este problema es mío
Estas flores son para ti
Está buena la sopa
Está bueno el pan
Qué rico está el pan
Qué frío hace
Qué calor
Qué sueño tengo
Qué hambre tengo
¡Cuánta gente!
No hace falta
No pasa nada
No importa
No me importa nada
No tengo ni idea
Ni yo
Ni tú ni yo
Tú primero
Yo contigo
Entre tú y yo no hay secretos
Según tú, ¿quién miente?
Como yo no hay dos
Igual que yo
Me parece bien
Me parece una buena idea
Me aburro un poco
Me voy a dormir
Me quedo contigo
Nos vamos a la playa
Vamos a comer
Voy a pie
Voy a pescar con Marina
Vengo del mercado
Salgo a correr cada mañana
Llego tarde a clase
Estoy en la cama
Estoy en clase
Estoy bajo la lluvia
Estoy frente al molino
Estoy buscando a Luis
Estoy perdida
Estoy sin trabajo
Estoy a gusto aquí
No estoy a gusto
Me siento a gusto
Por gusto
Para gustos, los colores
Hay un gato durmiendo en la silla
Hay que esperar
Había mucha gente en la plaza
Hubo una tormenta
Mucho ruido y pocas nueces
Muchísimas gracias por todo
Gracias por la cena
Mil gracias
Buen viaje
Buen provecho
Buenas
Buen día
Que tengas un buen día
Feliz cumpleaños
Salud
Ojalá llueva
Si tuviera dinero, compraría una barca
Cuando llegue el barco, avísame
Ponme un café
Dame la mano
Dime la verdad
Espérame aquí
No te vayas
No seas malo
Siéntate conmigo
Ten paciencia
Oye, ¿tienes hora?
Perdón, no quería molestar
Disculpe, señora, ¿sabe dónde está correos?
¿Le ayudo?
¿Les gusta bailar?
A los niños les gusta el chocolate
A Paco no le gusta madrugar
Nos gusta cantar juntos
¿Os gusta el pueblo?
Me gustan el pan y el queso
Me gustan mucho tus zapatos
Me gustaba más antes
Me ha gustado la fiesta
No me gustó la película
Lo que más me gusta es leer
Me encantan las fresas con nata
Me gusta cuando llueve
Me gusta cómo hablas
El pan de Paco me gusta mucho
Es tarde, tengo que irme
Era joven y guapa
Fue muy divertido
Somos de Gdynia
Somos tres hermanas
Mis abuelos son agricultores
Soy hija única
Soy la sobrina de Rosa
Soy nuevo aquí
Soy nueva en el pueblo
Soy feliz
Soy tímida
Soy fuerte como un toro
Soy de un pueblo pequeño
Soy muy malo cocinando
Es cansado subir la cuesta
Estoy lleno
Estoy harta de la lluvia
Estoy enamorada
Estoy nerviosa por el examen
Las noches son frías
El pescado está frío
Está frío el café
El invierno es frío
Un día caluroso
Vi un pájaro azul enorme
Vi a la niña dormida en el sofá
Me quedé toda la noche despierto
Comí la sopa sola
Camino por la playa descalzo
Hablo el idioma rápido
Vendo una bicicleta vieja
He visto muchas cosas raras
He leído un libro aburrido
Quiero una camisa blanca y negra
Quiero un helado de fresa
Quiero ser médica
Quiero que vengas
Quiero como tú vivir aquí
Puedo ir contigo
Puede ser
Puede que sí
Debe de ser tarde
Debo estudiar más
Prefiero no hablar de eso
Cuenta conmigo
La cuenta, por favor
Nada más
Nada, gracias
De acuerdo
De momento no
De vez en cuando
Poco a poco
Ya veo
Ya está
Ya voy
Vale
Claro
¿De verdad?
¿En serio?
¿Y eso?
¿Y tu familia?
¿Y a ti?
¿Y usted qué piensa?
¿Por qué lloras?
¿Por qué no hablas con Inés?
¿Qué tal el trabajo?
¿Qué tal tu madre?
¿Cómo te fue ayer?
¿Cómo llego al molino?
¿Está lejos el puerto?
¿Está abierta la tienda?
¿Sabes nadar?
¿Sabes dónde vive Luz?
¿Has visto mi gorra?
¿Has estado alguna vez en Polonia?
¿Eres de aquí?
¿Eres feliz?
¿Estás casada?
¿Estás ocupado?
¿Estás cansada?
¿Estás frío conmigo?
¿Vienes a la playa?
¿Quieres venir a cenar?
¿Quieres un poco de agua?
¿Te ayudo?
¿Te duele algo?
¿Te apetece un café?
¿Te puedo hacer una pregunta?
¿Tenéis hambre?
¿Tiene usted hijos?
¿Hay un baño por aquí?
¿Hay alguien?
¿Ha llegado el barco?
¿Va a llover mañana?
¿A qué hora cena la gente aquí?
¿A qué te dedicas?
¿En qué año naciste?
¿Desde cuándo?
¿Hasta cuándo te quedas?
Trabajo en un hospital.
Soy médica y trabajo en un hospital grande.
Mi hermana es profesora de español.
Mi padre es ingeniero y mi madre es enfermera.
Tengo dolor de cabeza.
Vivo en un piso pequeño.
El baño está al lado de la cocina.
Estoy en el baño.
Me gusta el desayuno de la tía.
Ayer vi un partido muy divertido.
La película fue divertida.
La gente es muy divertida.
Mi abuelo tiene fiebre y dolor de garganta.
Quiero aprender a cocer el pan.
Me divierto mucho en la plaza.
Nos divertimos mucho.
Mi amiga es inglesa.
Mi amiga es alemana y trabajadora.
Hablo inglés y un poco de alemán.
Soy polaca y vivo en Polonia.
El clima es bueno.
Paco es muy trabajador.
Carmen es trabajadora y generosa.
Las niñas son inteligentes.
Es una persona muy responsable.
No es necesario.
Es increíble.
En febrero hace frío.
Me gusta el agua fría.
Tengo dudas.
Duda mucho.
Ella saluda a Paco.
Un saludo para ti.
Te mando un beso y un saludo.
Odio la lluvia.
Mi esposo es cocinero.
Compro yogur, plátanos y pollo.
No hay supermercado en el pueblo.
No tengo móvil.
Voy al dentista.
Tengo una cita con el médico.
La parada está lejos.
El pueblo no tiene iglesia.
Fumar es malo.
Juan y María son médicos.
Las noches son tranquilas y el cielo es hermoso.
Es un tipo simpático.
¿Qué tipo de pan te gusta?
Estudio en la universidad.
Trabajo de camarera en un restaurante.
Luis es soltero.
Soy vegetariana.
Aquí la vida es simple.
Es probable que llueva.
Me siento orgullosa de ti.
Los extranjeros vienen en verano.
Es extranjera.
El pan es delicioso y la sopa es deliciosa.
Pedro detiene el carro.
Me presento: soy Ana.
Quiero reservar una mesa.
Regreso mañana.
Almuerzo en casa de la tía.
El almuerzo es a la una.
Evito la lluvia.
Comparto la comida con el gato.
La muerte de mi perro fue muy triste.
Mi dolor es grande.
Traduzco cartas.
Una herida pequeña.
El santo del pueblo es San Juan.
Santa María es bonita.
La col está en la sopa.
Veo la tele por la noche.
El rey vive en Madrid.
Mi cita es mañana.
Camina descalza por la arena.`.split('\n');
/* to samo bez znaków, tak jak oddaje mikrofon */
DOBRE.push(...`hola buenos días soy nueva aquí
buenos días paco quiero un pan por favor
yo soy ana y tú cómo te llamas
me llamo ana y soy de polonia
no gracias no tengo hambre
sí tengo mucha hambre
no quiero tengo sueño
no puedo tengo miedo
estoy cansada quiero dormir
estoy aquí con mi hermana pequeña
mi hermana pequeña está enferma
ayer yo comí en casa de rosa
ayer comimos pan con queso
mañana quiero ir al lago contigo
tú y marina sois amigas
tu madre está en casa
tu casa es muy bonita
tu perro come mucho
tu trabajo es difícil
tu pan huele bien
tu hijo estudia mucho
tu vecino canta muy bien
yo trabajo de noche y tú
yo pinto casas
yo cuido niños
yo cuento historias
yo canto fatal
yo juego al fútbol los sábados
yo sueño con volar
yo camino mucho
yo compro el pan aquí
yo dibujo
yo también soy de allí
yo tampoco lo sé
yo ya he comido
yo ya me voy
yo la quiero mucho
yo te ayudo
yo os espero aquí
yo he sido camarera
yo era profesora
yo iba a la escuela a pie
yo quería verte
yo podría ayudarte
yo iré mañana
yo fui ayer al puerto
yo vine en barco
yo dije la verdad
yo hice una tarta
yo puse la mesa
yo tuve un gato
yo supe la verdad tarde
yo di un paseo
yo vi un delfín
yo nada
yo solo
yo sola vivo bien
yo creía que no venías
quiero que tú vengas
quiero saber si tú vas
para mí un café
para ti esto es fácil
tú eliges
tú dijiste que sí
tú fuiste al mercado
tú has visto a luis
tú ven conmigo
tú espera aquí
tú mira
tú calla
tú ganas
tú cocinas y yo lavo los platos
eso lo digo yo no tú
eres tú o es tu hermana
quién soy yo
qué hago yo aquí
qué haces tú mañana
cómo lo haces tú
cuándo llegó el barco
dónde está mi maleta
dónde está mamá
dónde está correos
dónde está la gente
hay agua en la fuente
hay dos barcas en el puerto
hay muchas estrellas esta noche
son dos euros
son cinco monedas
cuesta cuatro monedas
tengo solo tres monedas
quiero dos panes y un queso
quiero cuatro
somos dos
los dos trabajamos mucho
las dos casas son viejas
los tres duermen
a las cinco salgo de casa
son las cinco de la tarde
llueve mucho en otoño
me gusta mucho el otoño
me gusta tu casa
me gustan tus flores
me gusta el olor a pan
me gusta el mar en invierno
me gusta ir a pie
me gusta más el té
me gusta eso
me gusta todo
no me gusta nada
no me gusta la gente ruidosa
te gusta el pueblo
te gusta mi vestido
te gustan mis zapatos
le gusta bailar a tu madre
a ella le gusta leer
a ti qué te gusta
a mí el queso me gusta mucho
mi comida favorita es la sopa
mi abuela era muy buena
mi abuela tiene ochenta años
mi abuela se murió hace un año
murió hace dos años
tenía cinco años cuando vine
llevo tres años aquí
soy cinco años mayor que mi hermano
en mil novecientos ochenta y tres
la foto está bonita
la carta es larga
la barca está rota
la sopa estaba muy rica
la gente aquí es muy simpática
el vestido rojo es bonito
el gato blanco y negro
una falda negra larga
una noche tranquila
una idea estupenda
un día tranquilo
una mañana fría
un hombre viejo y sabio
una mujer mayor
unos zapatos nuevos
unas flores amarillas
los niños están contentos
las niñas están cansadas
el pan está recién hecho
la leche está mala
el aire es limpio aquí
el agua está muy limpia
el hambre es mala
tengo la mano fría
tengo los pies fríos
tengo cansados los ojos
tengo cerrada la puerta
tengo roto el zapato
estoy frío como el hielo
soy frío de corazón
la noche está fría
es miedo lo que tengo
es sueño o es verdad
es muy cansado trabajar aquí
este trabajo es cansado
vivo en la ciudad pero me gusta el campo
vivo en una calle tranquila
trabajo en una panadería pequeña
voy a la iglesia los domingos
voy a misa
voy a caballo
voy a correos
voy a casa de paco
vamos a bailar esta noche
vamos a ver
vamos a la cama
vuelvo a casa
llego a tiempo
subo a la torre
bajo al puerto
salgo de viaje
estoy en la calle
estoy en casa de mi tía
estoy en pijama
estoy en paz
estoy de pie
estoy de viaje
estoy de buen humor
estoy que no puedo más
es mucho dinero
es mucha agua
es mucho trabajo para mí
es mucho lo que pides
come mucha fruta
bebe mucha agua
bebo mucho café
duermo mucho
habla mucho pero dice poco
muchas gracias por el pan
gracias por la ayuda
gracias a ti
qué bonito es este pueblo
qué hermosa noche
qué casa más bonita
qué raro
qué bien huele
qué suerte tienes
como siempre
como una hora más o menos
como quieras
cuando quieras
donde siempre
cuando llueve no salgo
porque no quiero
porque me gusta
porque estoy cansada
puedo pasar
puedo entrar y calentarme
puedo ver tu casa
puede venir mi amiga
necesito un médico
necesito descansar
debo irme ya
prefiero caminar
prefiero vivir sola
cuento contigo
busco trabajo
busco a mi tía rosa
busco la casa de mi tía
perdí las llaves
he perdido el barco
se me olvidó
se me cayó el plato
se llama bruno
se vive bien aquí
se hace tarde
se dice así
no se dice así
no se puede
no se nadar
no lo entiendo
no lo sé
no te creo
no es verdad
no es mío
no hay nadie
no hay problema
no tengas miedo
no tenía miedo
la casa de los abuelos es bonita
el gato de mi vecina es negro
la puerta del molino está rota
la hija del panadero es guapa
el dueño de las vacas es rico
los amigos de mi hermana son simpáticos
una vez vi una ballena
otra vez tú
otra vez lo mismo
igualmente encantada
el placer es mío
me alegro mucho
me alegro de verte
me siento bien
me siento sola
me siento aquí
me da igual
me da pena
me falta una moneda
me queda poco dinero
me encanta este sitio
me encantan los gatos
me duelen las rodillas
me pica la nariz
feliz navidad
feliz año nuevo
próspero año nuevo
cada año vengo aquí
este año no
un año más
treinta y un años
tengo veintiún años
mi bebé tiene un año y medio
cuántos años lleva aquí
cuántos años hace que vives aquí
cuánto pan quieres
cuánta agua bebes
cuántos hermanos tienes`.split('\n'));
/* z błędem | poprawnie | waga */
const ZLE=`Soy hambre|Tengo hambre|2
Yo soy hambre|Yo tengo hambre|2
Estoy hambre|Tengo hambre|2
Estoy mucha hambre|Tengo mucha hambre|2
Soy muy hambre|Tengo mucha hambre|2
Soy sed|Tengo sed|2
Estoy sed|Tengo sed|2
Soy frío|Tengo frío|2
Yo estoy frío|Yo tengo frío|2
Soy mucho frío|Tengo mucho frío|2
Estoy muy frío hoy|Tengo mucho frío hoy|2
Estoy sueño|Tengo sueño|2
Soy sueño|Tengo sueño|2
Estoy miedo|Tengo miedo|2
Soy miedo|Tengo miedo|2
¿Eres hambre?|¿Tienes hambre?|2
No soy hambre|No tengo hambre|2
Hoy estoy mucho sueño|Hoy tengo mucho sueño|2
Soy cansado|Estoy cansado|2
Soy muy cansada|Estoy muy cansada|2
Yo soy cansada hoy|Yo estoy cansada hoy|2
Yo es cansado|Yo estoy cansado|2
Tengo cansado|Estoy cansado|2
Yo tengo cansada|Yo estoy cansada|2
Yo tengo muy cansado|Yo estoy muy cansado|2
Yo no gusto el queso|No me gusta el queso|2
Yo gusto el pan|Me gusta el pan|2
Yo gusto los perros|Me gustan los perros|2
Yo no gusto las patatas|No me gustan las patatas|2
Yo gusto mucho el mar|Me gusta mucho el mar|2
Yo gusto bailar|Me gusta bailar|2
Yo me gusta el café|Me gusta el café|2
Yo gusta la música|Me gusta la música|2
Yo hablar español|Yo hablo español|2
Yo no hablar español|Yo no hablo español|2
Yo vivir en Polonia|Yo vivo en Polonia|2
Yo comer mucho pan|Yo como mucho pan|2
Yo trabajar en una escuela|Yo trabajo en una escuela|2
Yo querer un café|Yo quiero un café|2
Yo tener un gato|Yo tengo un gato|2
Yo ser profesora|Yo soy profesora|2
Yo estar cansada|Yo estoy cansada|2
Yo estudiar en la universidad|Yo estudio en la universidad|2
Yo ir a casa|Yo voy a casa|2
Mañana yo ir a la playa|Mañana yo voy a la playa|2
Mañana yo ir a playa|Mañana yo voy a la playa|2
Yo tiene un perro|Yo tengo un perro|2
Yo no tiene dinero|Yo no tengo dinero|2
Yo quiere pan|Yo quiero pan|2
Yo quiere un café, por favor|Yo quiero un café, por favor|2
Yo vive en Gdynia|Yo vivo en Gdynia|2
Yo habla un poco|Yo hablo un poco|2
Yo es profesora|Yo soy profesora|2
Yo está en casa|Yo estoy en casa|2
Yo puede ayudar|Yo puedo ayudar|2
Yo va al mercado|Yo voy al mercado|2
¿Tú tener hermanos?|¿Tú tienes hermanos?|2
¿Tú tiene hambre?|¿Tú tienes hambre?|2
Tú quiere pan|Tú quieres pan|2
¿Tú vivir aquí?|¿Tú vives aquí?|2
Tú trabaja mucho|Tú trabajas mucho|2
¿Tú es de aquí?|¿Tú eres de aquí?|2
¿Cuántos años eres?|¿Cuántos años tienes?|2
¿Cuántos años estás?|¿Cuántos años tienes?|2
Soy treinta años|Tengo treinta años|2
Soy 30 años|Tengo 30 años|2
Yo soy cuarenta y dos años|Yo tengo cuarenta y dos años|2
Estoy veinte años|Tengo veinte años|2
Yo tengo cuatro ano|Yo tengo cuatro años|2
Tengo treinta año|Tengo treinta años|2
Mi hija tiene cinco año|Mi hija tiene cinco años|2
Tengo 12 año|Tengo 12 años|2
Mi casa es pequeño|Mi casa es pequeña|1
Mi casa es muy bonito|Mi casa es muy bonita|1
La casa es blanco|La casa es blanca|1
El coche es roja|El coche es rojo|1
Tengo un gato negra|Tengo un gato negro|1
Una casa pequeño|Una casa pequeña|1
Los zapatos son negro|Los zapatos son negros|1
Las flores son bonita|Las flores son bonitas|1
Quiero dos tomate|Quiero dos tomates|1
Dos tomate, por favor|Dos tomates, por favor|1
Quiero tres manzana|Quiero tres manzanas|1
Tengo muchos amigo|Tengo muchos amigos|1
Tengo dos hermana|Tengo dos hermanas|1
Quiero ir a playa|Quiero ir a la playa|1
Voy a playa|Voy a la playa|1
Voy a mercado|Voy al mercado|1
Voy a el mercado|Voy al mercado|1
Vengo de el puerto|Vengo del puerto|1
Estoy en plaza|Estoy en la plaza|1
El casa es grande|La casa es grande|1
La pan está bueno|El pan está bueno|1
Quiero un manzana|Quiero una manzana|1
Una gato negro|Un gato negro|1
Me gusta los gatos|Me gustan los gatos|1
No me gusta los perros|No me gustan los perros|1
Me gustan el pan|Me gusta el pan|1
Me gusta pan|Me gusta el pan|1
¿Dónde está playa?|¿Dónde está la playa?|1
Muy gracias|Muchas gracias|1
Bueno día|Buenos días|1
Buenos tardes|Buenas tardes|1
Tengo frío en los pie|Tengo frío en los pies|1
Yo ser de Polonia|Yo soy de Polonia|2
Yo no querer comer carne|Yo no quiero comer carne|2
Yo vives aquí|Yo vivo aquí|2
Yo tienes dos gatos|Yo tengo dos gatos|2
Yo hace pan|Yo hago pan|2
Yo viene de Gdynia|Yo vengo de Gdynia|2
Yo no sabe|Yo no sé|2
Yo saber nadar|Yo sé nadar|2
Yo cocinar mucho|Yo cocino mucho|2
Yo también querer café|Yo también quiero café|2
Tú vivir en el puerto|Tú vives en el puerto|2
¿Tú querer bailar?|¿Tú quieres bailar?|2
¿Tú hablar polaco?|¿Tú hablas polaco?|2
Tú tiene razón|Tú tienes razón|2
¿Tú está bien?|¿Tú estás bien?|2
¿Tú no comer carne?|¿Tú no comes carne?|2
Estoy mucha sed|Tengo mucha sed|2
Soy un poco sueño|Tengo un poco de sueño|2
Estoy muy miedo|Tengo mucho miedo|2
Hoy soy muy cansada|Hoy estoy muy cansada|2
Ahora soy cansado|Ahora estoy cansado|2
Yo no gusto el café|No me gusta el café|2
Yo gusto las flores|Me gustan las flores|2
Yo gusto nadar|Me gusta nadar|2
Yo también gusto la música|A mí también me gusta la música|2
No gusto el pescado|No me gusta el pescado|2
Soy veinticinco años|Tengo veinticinco años|2
Mi hermano tiene diez año|Mi hermano tiene diez años|2
¿Cuántos años estas?|¿Cuántos años tienes?|2
Yo soy 28 años|Yo tengo 28 años|2
Mi habitación es pequeño|Mi habitación es pequeña|1
Mi coche es blanca|Mi coche es blanco|1
Mi hermana está cansado|Mi hermana está cansada|1
Mi madre es alto|Mi madre es alta|1
Las casas son blanco|Las casas son blancas|1
Los gatos son bonita|Los gatos son bonitos|1
Tengo una camisa rojo|Tengo una camisa roja|1
Quiero cinco huevo|Quiero cinco huevos|1
Hay tres gato en la plaza|Hay tres gatos en la plaza|1
Hay muchos árbol|Hay muchos árboles|1
Voy a escuela|Voy a la escuela|1
Vamos a puerto|Vamos al puerto|1
Quiero ir a montaña|Quiero ir a la montaña|1
La problema es grande|El problema es grande|1
El mesa está sucia|La mesa está sucia|1
Un silla nueva|Una silla nueva|1
Me gusta las flores|Me gustan las flores|1
Me gustan la lluvia|Me gusta la lluvia|1
¿Dónde está baño?|¿Dónde está el baño?|1
Vengo de el mercado|Vengo del mercado|1`.split('\n').map(l=>l.split('|'));
/* literówki: wolno zrozumieć, nie wolno głośno poprawiać */
const PISOWNIA=`Kiero un pan|quiero un pan
Donde esta la pnaderia|dónde está la panadería
Me yamo Ola|me llamo ola
Buenos dias|buenos días
Yo tambien|yo también
Ola, que tal|hola qué tal`.split('\n').map(l=>l.split('|'));
/* lekcja: własne zdanie zapisane kredą (popraw().pis) ma mieć poprawione także drobiazgi i znaki; porównuje się litera w literę */
const TABLICA=`me gusta los gatos|Me gustan los gatos.
la gato es bonito|El gato es bonito.
el casa es grande|La casa es grande.
mi madre es bueno|Mi madre es buena.
la agua esta fria|El agua está fría.
yo tener un perro|Yo tengo un perro.
ella tener un gato|Ella tiene un gato.
usted ser muy amable|Usted es muy amable.
nosotros ir a la playa|Nosotros vamos a la playa.
ellos tiene una casa|Ellos tienen una casa.
ellas va al colegio|Ellas van al colegio.
ellos no quiere venir|Ellos no quieren venir.
ella y yo somos amigas|Ella y yo somos amigas.
para ella es difícil|Para ella es difícil.
yo soy triste|Yo estoy triste.
dos perro|Dos perros.
tengo mucha sueño|Tengo mucho sueño.
la pnaderia esta cerca|La panadería está cerca.
donde esta la panaderia|¿Dónde está la panadería?
donde es el baño|¿Dónde está el baño?
vengo de el puerto|Vengo del puerto.
cuando era pequeno vivia en el campo|Cuando era pequeño vivía en el campo.
Hola! Me llamo Ana. Yo tener un gato|¡Hola! Me llamo Ana. Yo tengo un gato.
me llamo Marek y soy de Gdynia|Me llamo Marek y soy de Gdynia.
mi perro se llama Azor|Mi perro se llama Azor.
quiero un cafe con leche|Quiero un café con leche.`.split('\n').map(l=>l.split('|'));
/* zdanie ma być zrozumiane dokładnie tak, jak padło, przez każdą osobę: bez zamiany na inne i bez dopytywania; po | sens, jeśli dochodzą tylko znaki */
const WPROST=`Hay una gaviota en el tejado.
hay una gaviota en el tejado|Hay una gaviota en el tejado.
Hay pan en la mesa.
Hay muchas flores en la plaza.
¿Hay una gaviota en el tejado?
hay pan|¿Hay pan?
hay un gato|¿Hay un gato?
¿Cuánta harina haces?
cuanta harina haces|¿Cuánta harina haces?
¿Cuánta harina haces al día?
¿Cuánto pan haces?
¿Qué me recomiendas?
¿Qué libro me recomiendas?
Te recomiendo la sopa.
¿Recuerdas mi nombre?
¿A qué hora empiezas?
¿Prefieres el té o el café?
Sueño con el mar.
No encuentro la llave.
Tienes unas naranjas muy buenas|Tienes unas naranjas muy buenas.
tienes una casa muy bonita|Tienes una casa muy bonita.
haces un pan tan rico|Haces un pan tan rico.
¿Tienes unas naranjas muy buenas?
tienes naranjas|¿Tienes naranjas?
Camina descalza por la playa.
Se han mudado a la ciudad.
Quiero relajarme un poco.
Soy extranjero.
El constructor vive aquí.
Soy Diego.
Vivo en Alicante.
vivo en alicante|Vivo en Alicante.
Mi hermana se llama Carolina.`.split('\n').map(l=>l.split('|'));
/* częste rzeczowniki i przymiotniki, które gra brała za inne słowa («camión» → «camino»); sprawdza się też liczbę mnogą i rodzaj żeński */
const SLOWA='personal video público objetivo autor actor camión avión función canción decisión opinión conversación respuesta principal local regional comercial familiar militar particular exterior interior superior inferior tradicional moral legal ideal final diputado candidato gobernador caballero guerrero agente paciente parlamento discurso concepto contexto lenguaje argumento proceso recurso ingreso impuesto crédito dólar sector factor detalle distrito miembro príncipe diosa guardia espada escudo torneo premio trofeo estadio cerebro cabello mejilla músculo salón almacén cartón plomo metal aluminio energía salud alma felicidad tristeza humildad amistad libertad igualdad seguridad ciudad realidad verdad dificultad cualidad universidad chino japonés griego turco ruso sueco africano asiático latino extranjero peruano chileno cubano colombiano complejo completo correcto digno noble fiel cruel cálido helado dañado afectado agregado invitado educado cansado ocupado preocupado casado mudado vestido divertido perdido vendido conocido elegido sorprendido abierto cubierto escrito roto muerto visto puesto dicho hecho frito impreso resuelto devuelto descubierto descalzo desnudo despierto contento enfermo embarazada zapatero heredero entrenador fundador diseñador vendedor trabajador conductor escritor pintor lector traductor luchador ganador perdedor biología psicología tecnología ecología ingeniería enseñanza aprendizaje'.split(' ');
/* czasowniki z przedrostkiem albo z wymianą samogłoski (bezokolicznik|zmiana|opcje jak w slownik-origen.js): żadna forma czasu teraźniejszego nie może być wzięta za inne słowo */
const ODMIANA='recomendar|ie recordar|ue empezar|ie preferir|iei soñar|ue encontrar|ue comenzar|ie despertar|ie acostar|ue contar|ue costar|ue mostrar|ue probar|ue volar|ue volver|ue|p=vuelto devolver|ue|p=devuelto envolver|ue|p=envuelto mover|ue morder|ue doler|ue llover|ue dormir|ueu morir|ueu|p=muerto cerrar|ie pensar|ie sentar|ie calentar|ie despedir|i pedir|i repetir|i servir|i seguir|i conseguir|i perseguir|i elegir|i vestir|i medir|i sentir|iei mentir|iei herir|iei divertir|iei sugerir|iei advertir|iei convertir|iei entender|ie extender|ie encender|ie perder|ie defender|ie atender|ie tender|ie confesar|ie atravesar|ie negar|ie regar|ie plantar plegar|ie temblar|ie apretar|ie acertar|ie gobernar|ie fregar|ie colgar|ue rogar|ue tostar|ue soltar|ue aprobar|ue comprobar|ue demostrar|ue almorzar|ue forzar|ue esforzar|ue renovar|ue acordar|ue apostar|ue resolver|ue|p=resuelto disolver|ue|p=disuelto torcer|ue cocer|ue|1=cuezo jugar|ueg reír|i sonreír||*=reir freír||*=reir corregir|i impedir|i rendir|i competir|i derretir|i requerir|iei referir|iei hervir|iei arrepentir|iei quebrar|ie sembrar|ie recoger escoger proteger reconocer desaparecer aparecer parecer merecer agradecer ofrecer obedecer permanecer pertenecer establecer crecer nacer desconocer conducir||pr=conduj traducir||pr=traduj producir||pr=produj reducir||pr=reduj introducir||pr=introduj deducir||pr=deduj construir|uy destruir|uy incluir|uy huir|uy concluir|uy distribuir|uy contribuir|uy influir|uy sustituir|uy instruir|uy disminuir|uy rehacer||*=hacer deshacer||*=hacer componer||*=poner proponer||*=poner suponer||*=poner disponer||*=poner exponer||*=poner oponer||*=poner reponer||*=poner contener||*=tener mantener||*=tener obtener||*=tener sostener||*=tener detener||*=tener entretener||*=tener retener||*=tener convenir||*=venir prevenir||*=venir intervenir||*=venir prever||*=ver contradecir||*=decir bendecir||*=decir;t=bendice maldecir||*=decir;t=maldice predecir||*=decir atraer||*=traer distraer||*=traer extraer||*=traer desayunar descansar descubrir||p=descubierto desear desviar desatar desarmar descargar desconfiar desdoblar despegar destapar reparar repasar repartir revisar recibir reclamar rechazar regalar regañar regresar remar remover|ue remendar|ie remediar renunciar responder respetar respirar resultar retirar reunir enviar||a=í confiar||a=í guiar||a=í continuar||a=í actuar||a=í evaluar||a=í enfriar||a=í ampliar||a=í variar||a=í enterrar|ie enseñar entregar entrar envejecer engordar engañar enfadar encargar encantar enamorar contestar consultar conversar convencer compartir comparar completar comprender sorprender aprender prender emprender permitir prometer cometer someter admitir transmitir subir sobrar sobrevivir convivir revivir inventar invitar inspirar insistir intentar interesar existir resistir asistir evitar excavar exigir explicar explorar exprimir revolver|ue|p=revuelto'.split(' ');
const gole=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/ +/g,' ').trim(),OSOBY=['paco','ines'];
/* co widać nad odpowiedzią i co mieszkaniec mówi na głos; dawniej nie było pól napis i waga */
const wynik=(t,id)=>{const r=Rozum.rozum(t,z=>pewne(id,z));return{r,glosno:r.popr||'',napis:r.typ==='nic'?t:r.typ==='pyta'?r.napis??t:r.napis??(r.popr||r.zd||t),pyta:r.typ==='pyta'?r.zd:''}};
/* propozycja «¿Quieres decir…?» musi zawierać wszystkie ważne słowa zdania */
const male=new Set('a al de del el la los las un una y o que en por para con me te se mi tu su es no si lo le yo muy'.split(' ')),brak=(t,p)=>{const w=gole(p).split(' ');return gole(t).split(' ').filter(x=>!male.has(x)&&!w.some(y=>y.slice(0,4)===x.slice(0,4)))};
/* ile zmian na dużej liście jest uzasadnionych («yo gusto»; «me gusta los pies», «cómo voy a el tronco», «eres perdido»: same wersje z błędem, wpisane tam dla mikrofonu): na głos, po cichu, propozycje */const ZNANE=[1,31,0];
const zly=[];let n1=0,n2=0,n3=0;
if(isMainThread){for(const t of DOBRE){let p='';for(const id of OSOBY){const w=wynik(t,id);if(w.glosno)p=`głośno «${w.glosno}»`;else if(gole(w.napis)!==gole(t))p||=`napis «${w.napis}»`;else if(w.pyta&&gole(w.pyta)!==gole(t))p||=`¿Quieres decir «${w.pyta}»?`}if(p){n1++;zly.push(`✗ ${t}\n    ${p}`)}}
for(const [t,d,g] of ZLE){let p='';for(const id of OSOBY){const w=wynik(t,id),x=+g===2?w.glosno:w.napis;if(w.pyta)p=`¿Quieres decir «${w.pyta}»?`;else if(gole(x)!==gole(d)||+g<2&&w.glosno)p=`${w.glosno?'głośno':'cicho'} «${w.glosno||w.napis}» zamiast ${+g===2?'głośno':'cicho'} «${d}»`}if(p){n2++;zly.push(`✗ ${t}\n    ${p}`)}}
for(const [t,d] of PISOWNIA)for(const id of OSOBY.slice(0,1)){const w=wynik(t,id);if(w.glosno||w.r.typ==='nic'||gole(w.r.zd)!==gole(d)){n3++;zly.push(`✗ ${t}\n    ${w.r.typ} «${w.glosno||w.r.zd||''}»`)}}
let n4=0;for(const [t,d] of TABLICA){const w=Rozum.popraw(t).pis;if(w!==d){n4++;zly.push(`✗ na tablicy: ${t}\n    «${w}» zamiast «${d}»`)}}
let n5=0,n6=0,form=0;for(const [t,d=t] of WPROST)for(const id of Object.keys(LUDZIE)){const r=Rozum.rozum(t,z=>pewne(id,z));if(!/^(odp|niewiem)$/.test(r.typ)||r.zd!==d){n5++;zly.push(`✗ ${t} (${id})\n    ${r.typ} «${r.zd||''}» zamiast «${d}»`);break}}
const samo=(f,skad)=>{form++;const r=Rozum.popraw(f+' mucho'),x=[r.napis,r.sens,r.pis].find(x=>gole(x).split(' ')[0]!==gole(f));if(x){n6++;zly.push(`✗ ${f} (${skad}) → ${x}`)}};
for(const c of ODMIANA){const [inf,zm,op]=c.split('|');for(const [f,o] of Slownik.odmien(inf,zm,op))if(!o||/, (presente|pasado)|participio|gerundio/.test(o)&&!/^[^·]*subjuntivo[^·]*$/.test(o))samo(f,inf);for(const k of ['me','te','se','lo','la'])samo(inf.replace('í','i')+k,inf)}
for(const w of SLOWA)for(const f of new Set([w,w.replace(/([aeiouáéó])$/,'$1s').replace(/([ldrnj]|[áéíó]s)$/,(m,x)=>x.replace(/^([áéíó])s$/,(_,y)=>({á:'a',é:'e',í:'i',ó:'o'})[y]+'s')+'es'),...(/[^i]o$/.test(w)&&Slownik.znajdz(w).some(h=>h.r!=='r')?[w.slice(0,-1)+'a',w.slice(0,-1)+'as']:[])]))samo(f,w);
if(zly.length)console.log(zly.join('\n'));
console.log(`poprawne zdania: ${DOBRE.length-n1} z ${DOBRE.length} bez zmian; błędy: ${ZLE.length-n2} z ${ZLE.length} poprawionych jak trzeba; literówki: ${PISOWNIA.length-n3} z ${PISOWNIA.length}; na tablicy u Luisa: ${TABLICA.length-n4} z ${TABLICA.length}\nzrozumiane wprost: ${WPROST.length-n5} z ${WPROST.length}; formy słów bez zamiany: ${form-n6} z ${form}`);if(n4+n5+n6)process.exitCode=1}
/* duża lista, dzielona na wątki. Zdania z umyślnymi błędami (wersje bez „=” z WZORY) się nie liczą */
function duza(cz,ile){const {WZORY}=Rozum,umyslne=new Set(WZORY.flatMap(w=>w.slice(1).filter(x=>x[0]!=='=').map(gole))),pusteW=WZORY.flatMap(w=>w.slice(1).filter(x=>x.includes('{')&&x[0]!=='=').map(x=>new RegExp('^'+gole(x.replace(/\{.\}/g,'XX')).replace('xx','.+')+'$'))),lista=new Set();
  for(const l of [...czytaj('sluch/zdania.txt').split('\n'),...czytaj('tematy.js').split('const T=`')[1].split('`')[0].split('\n')]){const t=l.split('|')[0].trim();if(t.includes(' '))lista.add(t)}
  const o={n:0,um:0,g:0,c:0,q:0,s:0,zm:[]};[...lista].forEach((t,i)=>{if(i%ile!==cz)return;if(umyslne.has(gole(t))||pusteW.some(x=>x.test(gole(t)))){o.um++;return}o.n++;const w=wynik(t,'paco');if(w.glosno){o.g++;o.zm.push(`G ${t} → ${w.glosno}`)}else if(gole(w.napis)!==gole(t)){o.c++;o.zm.push(`c ${t} → ${w.napis}`)}else if(w.pyta&&brak(t,w.pyta).length){o.q++;o.zm.push(`? ${t} → ${w.pyta}`)}else if(w.r.typ!=='nic'&&gole(w.r.zd)!==gole(t)){o.s++;o.zm.push(`${w.pyta?'p':'s'} ${t} → ${w.r.zd}`)}});return o}
if(!isMainThread)parentPort.postMessage(duza(...workerData));else{
  const ile=Math.max(1,Math.min(4,availableParallelism())),o=(await Promise.all([...Array(ile).keys()].map(i=>new Promise((f,x)=>new Worker(new URL(import.meta.url),{workerData:[i,ile]}).on('message',f).on('error',x))))).reduce((a,b)=>{for(const k in b)a[k]=Array.isArray(a[k])?a[k].concat(b[k]):a[k]+b[k];return a});
  if(process.argv[2])console.log(o.zm.sort().join('\n'));
  console.log(`zdania z gry: ${o.n} (bez ${o.um} umyślnie błędnych); zmienione na głos: ${o.g}, po cichu: ${o.c}, propozycja gubi słowa: ${o.q}; rozumiane jako inne zdanie, bez zmiany napisu: ${o.s}`);
  process.exit(process.exitCode||n1+n2+n3||o.g>ZNANE[0]||o.c>ZNANE[1]||o.q>ZNANE[2]?1:0)}
