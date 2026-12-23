/* Miejsca w otwartym świecie, którym można się przyjrzeć z bliska. Scena ma 1600 × 900 punktów.
   Wiersz rzeczy: hiszpańskie słowo|obrazek|x|y podstawy|wielkość; rzeczy spoza listy słów mają jeszcze polską nazwę i zdanie.
   Obrazek: emoji, s:grafika squishy, m:mebel, - część tła (samo pole do dotknięcia). */
window.SWIAT_SCENY=(()=>{
const t=`
#drzewo|Stare drzewo|El árbol viejo|przy starym drzewie w lesie|las
el árbol|-|800|760|230|drzewo|Este árbol tiene cien años.
la rama|-|1060|400|120|gałąź|El pájaro canta en la rama.
el agujero|-|800|520|130|dziupla, dziura|El búho vive en un agujero.
la ardilla|🐿️|455|352|125|wiewiórka|La ardilla come nueces.
el nido|🪺|1190|330|115|gniazdo|En el nido hay tres huevos.
el pájaro|🐦|1300|322|95|ptak|El pájaro canta por la mañana.
la perspicacia|🦉|800|528|112
el correveidile|🦜|620|372|110
la telaraña|🕸️|985|505|120
siniestro|🦇|1385|440|95
el ápice|🐞|330|352|58
desapercibido|🦎|745|668|82
enamorarse|💘|862|650|78
la hoja|🍃|215|815|80|liść|En otoño las hojas caen.
la seta|🍄|535|812|105|grzyb|Esta seta no se come.
pusilánime|🐇|1230|790|130
la hormiga|🐜|1010|818|58|mrówka|La hormiga trabaja mucho.
la mariposa|🦋|1440|640|85|motyl|La mariposa es de colores.
#polana|Obozowisko na polanie|El campamento|na leśnej polanie z namiotem|las
la luna|🌙|1120|215|95|księżyc|La luna sale por la noche.
la llave|🗝️|236|440|82
el ojo|👁️|1488|560|70
la tienda de campaña|⛺|1180|735|340|namiot|Dormimos en la tienda de campaña.
el tronco|-|330|745|170|pień|Me siento en el tronco.
averiguar|🔍|300|650|85
la hoguera|🔥|760|765|150|ognisko|La hoguera da calor.
la mochila|🎒|985|800|125
el atajo|🥾|560|815|110
la trampa|🪤|150|825|105
el erizo|🦔|430|818|85|jeż|El erizo tiene púas.
el zorro|🦊|1430|800|135|lis|El zorro es muy listo.
la estrella|⭐|700|175|60|gwiazda|Mira esa estrella.
#farma|Gospodarstwo|La granja|na farmie, na wschodzie|farma
el granero|-|1360|600|260|stodoła|El trigo está en el granero.
la valla|-|420|640|130|płot|El gallo está en la valla.
la colina|-|760|480|130|wzgórze|Subimos a la colina.
el orgullo|🦚|590|640|140
el gallo|🐓|270|610|115|kogut|El gallo canta a las cinco.
la cosecha|🌾|110|760|170
la vaca|s:krowa|890|670|175|krowa|La vaca da leche.
despotricar|🐎|1090|720|190
el tractor|🚜|1470|800|230|traktor|El tractor es rojo.
terco|🐐|690|790|175
el perro|🐕|440|805|150
la herramienta|🛠️|1235|800|105
el desarrollo|🌱|250|815|105
la oveja|s:owca|960|820|140|owca|La oveja tiene lana.
el huevo|🥚|830|826|52|jajko|La gallina pone un huevo.
#stragan|Stragan na rynku|El puesto del mercado|przy straganie na rynku|rynek
el puesto|-|800|250|200|stragan|Compro fruta en el puesto.
el presupuesto|🧮|330|430|88
el aceite|🫒|470|430|90
la leche|🥛|600|430|95
el queso|🧀|735|430|100
la fresa|🍓|865|430|78|truskawka|La fresa es dulce.
el sinsabor|🍋|990|430|85
el pescado|🐟|1130|430|120
la abeja|🐝|1270|350|55|pszczoła|La abeja hace miel.
la tarjeta|💳|315|590|80
la manzana|🍎|435|590|100
la naranja|🍊|555|590|100
el plátano|🍌|675|590|100|banan|El plátano es amarillo.
la sandía|🍉|805|590|125
la zanahoria|🥕|935|590|105
la verdura|🥦|1055|590|105
las uvas|🍇|1175|590|105|winogrona|El vino se hace con uvas.
el sueldo|💵|1295|590|90
la basura|🗑️|150|815|140
la cesta|🧺|1450|820|150|koszyk|Llevo la compra en una cesta.
la apuesta|🎲|1290|822|75
#kuchnia|Kuchnia|La cocina|w kuchni|wies
la ventana|-|790|400|230
la nevera|m:la nevera|205|760|270
el horno|m:la cocina|480|760|270|piekarnik|El pan está en el horno.
el desayuno|🍳|480|470|105
el abrelatas|🥫|1180|330|85
el paniaguado|🍞|1300|330|95
la enjundia|🍲|1430|330|105
la mesa|-|1060|740|170
la cuchara|🥄|800|615|75
el tenedor|🍴|880|615|80
el batiburrillo|🥗|980|615|100
el cuchillo|🔪|1070|615|80
el bocadillo|🥪|1165|615|95
la sobremesa|☕|1255|615|80
la resaca|🍻|1335|615|85
la silla|m:la silla|1500|835|250
el ratón|🐁|650|825|60|mysz|El ratón busca el queso.
#salon|Salon|El salón|w salonie|wies
el cuadro|🖼️|600|325|160|obraz|El cuadro está en la pared.
la bombilla|💡|800|205|80
el reloj|🕰️|925|330|95|zegar|El reloj marca las tres.
procrastinar|📅|1265|320|90
la estantería|m:la estantería|150|730|270|regał|Los libros están en la estantería.
el altavoz|🔊|330|700|95
el sofá|m:el sofá|600|735|340|kanapa|Duermo la siesta en el sofá.
hogareño|-|520|690|110
la alfombra|-|760|790|100
el gato|🐈|650|575|120
el rompecabezas|🧩|650|850|80
el galimatías|🧶|850|856|78
el escritorio|m:el escritorio|1080|740|330|biurko|Estudio en el escritorio.
el bolígrafo|🖊️|985|535|58
el esbozo|✏️|1180|555|60
el enchufe|🔌|1290|690|65
el televisor|m:el televisor|1440|745|300|telewizor|No veo el televisor.
el chantaje|☎️|1330|800|85
tergiversar|📰|1010|848|85
el ajedrez|♟️|520|845|85
el ordenador|-|1063|415|140
#sypialnia|Sypialnia i łazienka|El dormitorio y el baño|w pensjonacie|wies
la cama|m:la cama|330|760|430|łóżko|La cama es cómoda.
la almohada|-|330|410|120
la manta|-|330|690|150
el despertador|⏰|600|560|90
la mesita|-|600|690|110|stolik nocny|El libro está en la mesita.
el armario|m:el armario|820|740|300|szafa|La ropa está en el armario.
el bolsillo|👖|1010|330|120
el umbral|🚪|1090|738|270
la maleta|🧳|985|815|140
el oso de peluche|🧸|150|830|125|miś|Duermo con mi oso de peluche.
las zapatillas|🥿|560|836|80|kapcie|¿Dónde están mis zapatillas?
el baño|🛁|1330|760|270
el espejo|🪞|1240|420|150|lustro|Me miro en el espejo.
el jabón|🧼|1450|420|75|mydło|Lávate las manos con jabón.
el cepillo de dientes|🪥|1540|420|75|szczoteczka do zębów|Uso el cepillo de dientes.
#ulica|Ulica|La calle|na ulicy w wiosce|wies
el rascacielos|🏢|250|560|330
el barrio|🏘️|560|560|230
la escuela|🏫|880|560|260
la boda|💒|1190|560|230
la calle|-|760|760|150
la farola|-|700|420|80|latarnia|La farola da luz.
el árbol|-|1470|480|130|drzewo|Hay un árbol en la calle.
el embotellamiento|🚦|1385|600|140
el inquilino|🔑|1010|590|60
el rechazo|🛑|90|640|110
la izquierda|⬅️|455|600|80
el coche|🚗|380|720|190
el bombero|🚒|980|720|220
la bicicleta|🚲|1260|730|150|rower|Voy al trabajo en bicicleta.
el soborno|✉️|650|600|65
mudarse|📦|170|826|125
el ladrillo|🧱|360|826|95
acérrimo|📣|1130|825|95
pertinaz|☔|620|826|110
#teatr|Teatr na placu|El teatro|w teatrze na placu|wies
el telón|-|200|500|190|kurtyna|Se abre el telón.
el escenario|-|800|700|170|scena|El actor sale al escenario.
el éxito|⭐|800|235|120
el aguafiestas|🎈|420|340|125
la prosapia|🛡️|1150|330|110
inexorable|⏳|120|815|105
el ensayo|s:pianino|440|660|230
el estribillo|🎤|700|660|170
fingir|🎭|910|460|140
el payaso|🤡|910|650|150|klaun|El payaso hace reír.
pírrico|🐘|1245|668|190
la guitarra|🎸|1070|660|140|gitara|Toco la guitarra.
el desenlace|🎬|1440|800|125
el cumpleaños|🎁|600|820|125
el billete|🎫|300|815|95
el compromiso|🤝|1050|815|100
el zapato|👞|1200|815|75|but|He perdido un zapato.
#gory|Górski szlak|El sendero de montaña|na górskim szlaku, na północy|gory
la montaña|-|760|420|230|góra|La montaña es alta.
la cueva|-|1390|640|140|jaskinia|El oso duerme en la cueva.
la hecatombe|🌋|250|440|190
inefable|🌈|560|250|150
el aguacero|⛈️|1010|225|140
la lluvia|🌧️|800|215|120
sobrecogedor|⚡|1160|270|85
el paracaídas|🪂|390|235|120
amilanarse|🦅|1390|230|125
la hazaña|🧗|1240|480|105
rendirse|🏳️|760|305|75
el entorno|🏞️|130|600|120
la víspera|🎄|330|690|200
la izquierda|⬅️|560|600|85
la cabeza|🗿|1080|700|170
el invierno|☃️|800|770|180
el escalofrío|🥶|1180|815|100
socavar|⛏️|990|820|100
el rencor|🌵|1530|790|115
el oso|🐻|1390|650|120|niedźwiedź|El oso come miel.
la nieve|-|480|810|100|śnieg|La nieve está fría.
el pingüino|🐧|650|810|100|pingwin|El pingüino no vuela.
#plaza|Plaża|La playa|na plaży, na południu|plaza
el mar|-|620|520|140|morze|El mar está tranquilo.
el verano|☀️|300|215|140
el aeropuerto|🛫|700|205|120
la tregua|🕊️|1010|250|95
el acantilado|-|1420|430|210
los altibajos|🎢|1330|280|150
zarpar|⛵|460|500|150
la ola|🌊|860|590|120|fala|Las olas son grandes.
la palmera|🌴|150|700|330|palma|La palmera da sombra.
el vaivén|s:hustawka|1230|720|250
la playa|🏖️|600|760|250
el paraguas|☂️|950|740|160
ahogarse|🛟|1390|790|120
hacer hincapié|👣|800|822|80
efímero|🫧|1080|480|85
la concha|🐚|330|815|75|muszla|Escucho el mar en la concha.
el cangrejo|🦀|470|826|85|krab|El cangrejo anda de lado.
la pelota|🏐|1010|826|75|piłka|Jugamos a la pelota.
las gafas de sol|🕶️|1235|826|85|okulary słoneczne|Llevo gafas de sol.
#jezioro|Nad jeziorem|El lago|nad jeziorem|las
el lago|-|620|520|160|jezioro|El agua del lago está fría.
la nube|☁️|330|215|140|chmura|La nube parece un conejo.
amanecer|-|1080|345|160
la zozobra|🚣|760|560|160
el cisne|🦢|480|600|130|łabędź|El cisne es blanco.
el pato|🦆|1010|640|105|kaczka|El pato nada en el lago.
el pez|🐠|290|650|75|ryba (żywa)|El pez vive en el agua.
el muelle|-|1330|690|190|pomost|Pesco en el muelle.
el pescador|🎣|1290|600|130|wędkarz|El pescador espera.
la rana|🐸|640|760|95|żaba|La rana salta mucho.
la flor|🌼|170|810|95|kwiat|La flor huele bien.
el caracol|🐌|880|818|75|ślimak|El caracol va despacio.
la tortuga|🐢|1120|822|105|żółw|La tortuga vive muchos años.
la piedra|🪨|430|816|95|kamień|Tiro una piedra al agua.
#magia|Grota wróżki|La cueva de la maga|w grocie wróżki w górach|gory
ojalá|🌠|1240|330|130
draconiano|🐉|330|640|210
la quimera|🐲|560|640|130
la entelequia|🦄|1390|760|210
la pesadilla|👻|1010|330|120
la araña|🕷️|240|215|70|pająk|La araña teje su tela.
la esperanza|🕯️|690|595|100
la bola de cristal|🔮|810|595|130|kryształowa kula|La maga mira la bola de cristal.
el busilis|❓|930|595|85
el libro|📖|1040|595|100|książka|Leo un libro de magia.
el hallazgo|🏺|1110|790|125
el ostracismo|⚱️|1240|800|110
aquilatar|💎|180|800|100
el escrúpulo|💍|420|815|75
la escoba|🧹|1540|560|150|miotła|La bruja vuela en su escoba.
el caldero|-|800|790|150|kocioł|La poción está en el caldero.
el tesoro|-|600|390|80|skarb|El tesoro brilla en la oscuridad.
`;
const S={};let s=null;
for(const l of t.trim().split('\n')){
  const p=l.split('|');
  if(l[0]==='#'){s=S[p[0].slice(1)]={id:p[0].slice(1),pl:p[1],es:p[2],gdzie:p[3],okolica:p[4],rzeczy:[]};continue}
  s.rzeczy.push({es:p[0],e:p[1],x:+p[2],y:+p[3],r:+p[4],pl:p[5],zd:p[6]});
}
return S;
})();
/* rzeczy dodatkowe wracają w kilku miejscach, więc każde słowo z listy ma jedno miejsce główne: pierwsze, w którym występuje */
window.SWIAT_OBIEKTY=(()=>{const o={};for(const s of Object.values(window.SWIAT_SCENY))for(const r of s.rzeczy)if(!r.pl&&!o[r.es])o[r.es]=[r.e,s.id];return o})();
