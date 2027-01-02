/* Co mieszkańcy wiedzą o sobie nawzajem i o rzeczach: zawód, dom, wiek, charakter, kto co ma, co jest we wsi, a czego nie ma.
   Każda odpowiedź to cała kwestia ze stałej listy, wspólnej dla mówiących, bez wstawiania słów w środek: na tablecie słychać tylko to, co nagrane.
   Czego brakuje w nagraniach, liczy narzedzia/nagrania-charla4.mjs. Bez importów z silnika. */
import {ELLAS,DZIECI} from './rozmowa-dane.js';
import {KREWNI} from './krewni.js';

const ona=id=>ELLAS.includes(id)||id==='nuria'||id==='trini';

/* ---------- o innych mieszkańcach ---------- */
/* of: czym się zajmuje (odpowiada też na „kto to?”), vi: gdzie mieszka, ed: ile ma lat, co: jaki jest, aqui: czy stąd */
export const VECINO={
rosa:{of:'Rosa cose, cocina y cuida el jardín.',vi:'Vive en la casa blanca del jardín.',ed:'Tiene más de setenta años.',co:'Es muy amable.',aqui:1},
paco:{of:'Paco es el panadero.',vi:'Vive encima de la panadería.',ed:'Tiene casi cincuenta años.',co:'Trabaja mucho.',aqui:1},
benito:{of:'Benito es el molinero.',vi:'Vive enfrente del molino.',ed:'Tiene unos cuarenta años.',co:'Trabaja mucho.',aqui:1},
carmen:{of:'Carmen lleva la casa y las cuentas del molino.',vi:'Vive enfrente del molino.',ed:'Tiene unos cuarenta años.',co:'Trabaja mucho.',aqui:1},
nico:{of:'Nico va a la escuela.',vi:'Vive enfrente del molino.',ed:'Tiene nueve años.',co:'Pregunta mucho.',aqui:1},
trini:{of:'Trini es una niña. Juega todo el día.',vi:'Vive enfrente del molino.',ed:'Tiene seis años.',co:'Es muy alegre.',aqui:1},
maria:{of:'María tiene vacas y hace queso.',vi:'Vive al lado del establo.',ed:'Tiene casi cuarenta años.',co:'Trabaja mucho.',aqui:0},
ines:{of:'Inés es la cartera.',vi:'Vive encima de Correos.',ed:'Tiene unos treinta años.',co:'Es muy alegre.',aqui:0},
luis:{of:'Luis es el maestro.',vi:'Vive detrás de la escuela.',ed:'Tiene más de cincuenta años.',co:'Sabe mucho.',aqui:0},
pedro:{of:'Pedro es el carpintero.',vi:'Vive en el taller.',ed:'Tiene unos sesenta años.',co:'Habla poco.',aqui:1},
mar:{of:'Marina es pescadora y cuida el faro.',vi:'Vive en la cabaña del puerto.',ed:'Tiene unos treinta años.',co:'Trabaja mucho.',aqui:1},
duende:{of:'Duende escucha y luego repite.',vi:'Vive en la casa vacía.',ed:null,co:'Es muy curioso.',aqui:null},
luz:{of:'Luz hace velas y las vende.',vi:'Vive en la tienda de las velas.',ed:null,co:'Habla poco.',aqui:0},
ladron:{of:'El Zorro cuida el reloj de la torre.',vi:'Vive debajo de la torre.',ed:'Tiene más de treinta años.',co:'Habla poco.',aqui:1},
kram:{of:'Lola vende fruta y verdura.',vi:'Vive cerca del mercado.',ed:'Tiene unos cuarenta años.',co:'Es muy alegre.',aqui:0},
salva:{of:'Salvador cría palomas y arregla máquinas.',vi:'Vive en el número diez de la cuesta.',ed:'Tiene unos cuarenta años.',co:'Trabaja mucho.',aqui:1},
nuria:{of:'Nuria hace punto: jerséis y gorros.',vi:'Vive en el número diez de la cuesta.',ed:'Tiene casi cuarenta años.',co:'Es muy amable.',aqui:0},
quique:{of:'Quique va a la escuela y cuenta escalones.',vi:'Vive en el número diez de la cuesta.',ed:'Tiene once años.',co:'Pregunta mucho.',aqui:0},
remedios:{of:'Remedios remienda redes.',vi:'Vive en el número cinco de la cuesta.',ed:'Tiene unos sesenta años.',co:'Discute mucho, pero es buena.',aqui:1}};
export const PREG={el:'Eso pregúntaselo a él.',ella:'Eso pregúntaselo a ella.'};
/* wspólne kwestie o innych; przy Luz zamiast nowych idą nagrane (ZAM_LUZ) */
export const OTROS={aqui:'Es de aquí.',lejos:'No es de aquí. Vino de lejos.',edadNo:'No lo sé. Nadie lo sabe.',si:'Pues yo creo que sí.',no:'No, es buena gente.',gusta:'Sí, le gusta mucho.',gustaNo:'No, no le gusta.',tiene:'Sí, claro que tiene.',tieneNo:'No, no tiene.',
 bien:'Está bien, como siempre.',hijosNo:'No, no tiene hijos.',solo:'No, no está casado.',sola:'No, no está casada.',conozco:'Sí, claro. Aquí nos conocemos todos.',dondeNo:'No sé dónde está.',antes:'Hace un momento estaba aquí.',rato:'Hace un rato estaba aquí.'};

/* o co ktoś pyta, gdy mowa o innej osobie; t: po norm(), ze spacjami */
const R_OS=[
 ['edad',/ (cuantos anos|cuantos tiene|que edad|edad|es (muy )?(viejo|vieja|mayor|joven)) /],
 ['hijos',/ (hij[oa]s?|ninos) /],['pareja',/ (casad[oa]|solter[oa]|novi[oa]|marido|mujer|esposa|esposo|pareja) /],
 ['trabajo',/ (trabaja|trabajo|trabajando|dedica|profesion|oficio|que hace|vende|ensena|fabrica) /],
 ['vive',/ (vive|viven|la casa|su casa|duerme) /],
 ['origen',/ (de donde es|de donde viene|es de aqui|nacio) /],
 ['donde',/ (donde|busco|buscando|has visto|lejos|cerca|quiero hablar con|quiero ver a) /],
 ['gusta',/ (le gusta|le gustan|prefiere|odia|le encanta) /],
 ['estado',/ (como esta|que tal esta|esta (?:muy |un poco )?(?:bien|mal|enferm[oa]|triste|cansad[oa]|content[oa]|enfadad[oa]|ocupad[oa]|sol[oa])) /],
 ['tiene',/ (tiene|lleva) /],
 ['como',/ (como es|es (?:muy |tan |un poco )?(?:simpatic[oa]|amable|buen[oa]?|mal[oa]?|guap[oa]|alt[oa]|baj[oa]|list[oa]|inteligente|divertid[oa]|seri[oa]|timid[oa]|fuerte|rapid[oa]|rar[oa]|antipatic[oa]|tont[oa]|fe[oa]|trabajador|trabajadora|ric[oa]|pobre|alegre|tranquil[oa]|peligros[oa]|feliz|importante|honest[oa]|interesante|pequen[oa])|que piensas|que opinas|te cae|que te parece|que sabes|hablame|cuentame|que tal|amig[oa]s?|te gusta|te gustan|te llevas) /],
 ['quien',/ (quien|conoces|como se llama) /]];
export const rodzajOs=t=>R_OS.find(q=>q[1].test(t))?.[0]||null;
const ZLE=/ (mal[oa]?|antipatic[oa]|tont[oa]|fe[oa]|peligros[oa]) /;

/* id mówi o os; am: co o nim myśli (WIEDZA[id].am[os]); W: wiedza tej osoby. Zwraca [kwestia, rodzaj pytania] albo nic; «donde» liczy pytania.js */
export function oVecino(id,os,t,r,am,W){const v=VECINO[os],el=ona(os)?'ella':'el',preg=PREG[el];if(!v)return null;
  if(r==='edad')return v.ed||OTROS.edadNo;
  if(r==='trabajo'||r==='quien')return / conoces /.test(t)&&am?am:v.of;
  if(r==='vive')return v.vi;
  if(r==='origen')return v.aqui===null?preg:v.aqui?OTROS.aqui:OTROS.lejos;
  if(r==='hijos')return KREWNI[os]?.hijos?OTROS.tiene:['duende','luz','kram'].includes(os)?preg:['salva','nuria','remedios'].includes(os)?OTROS.tiene:OTROS.hijosNo;
  if(r==='pareja')return['paco','ines'].includes(os)?'¿Paco e Inés? Se guardan un bollo y un banco. Lo demás lo dirán ellos.':['pedro','remedios','duende','luz','benito','carmen','salva','nuria'].includes(os)?preg:ona(os)?OTROS.sola:OTROS.solo;
  if(r==='estado')return OTROS.bien;
  if(r==='gusta'){const k=rzecz(t);if(k===null)return preg;const g=gust(os,k,W);return g===1?OTROS.gusta:g===0?OTROS.gustaNo:preg}
  if(r==='tiene'){const k=rzecz(t);if(k===null)return preg;const m=tiene(os,k);return m===1?OTROS.tiene:m===0?OTROS.tieneNo:preg}
  if(r==='como'){if(/ es (?:muy |tan |un poco )?[a-z]+ /.test(t)&&!/ como es /.test(t))return ZLE.test(t)?OTROS.no:OTROS.si;return am||v.co}
  return am||v.of}

/* «¿dónde está tu hija?» pytane u Remedios: chodzi o Marinę */
const SWOI={remedios:{hija:'mar'},mar:{madre:'remedios',mama:'remedios'},benito:{mujer:'carmen',esposa:'carmen',hijo:'nico',hija:'trini'},carmen:{marido:'benito',esposo:'benito',hijo:'nico',hija:'trini',tia:'rosa'},nico:{hermana:'trini',madre:'carmen',mama:'carmen',padre:'benito',papa:'benito',tia:'rosa'},trini:{hermano:'nico',madre:'carmen',mama:'carmen',padre:'benito',papa:'benito',tia:'rosa'},salva:{mujer:'nuria',esposa:'nuria',hijo:'quique'},nuria:{marido:'salva',esposo:'salva',hijo:'quique'},quique:{madre:'nuria',mama:'nuria',padre:'salva',papa:'salva'},rosa:{sobrina:'carmen'}};
export function swojCzlowiek(id,t){const l=SWOI[id];if(!l)return null;for(const k in l){const m=t.match(new RegExp(` (?:tu|la|el) ${k} (?!de )${/^(mama|papa)$/.test(k)?'| '+k+' ':''}`));if(!m)continue;const r=rodzajOs(t.replace(m[0],' '));return r&&!['quien','pareja','hijos'].includes(r)&&!/ (mi|se llama|tienes) /.test(t)?l[k]:null}return null}

/* ---------- rzeczy ---------- */
/* liczba mnoga i zdrobnienia do jednej postaci: «las gallinas» → gallina */
export const poj=x=>x.length<5?x.replace(/([aeiou])s$/,'$1'):x.replace(/ces$/,'z').replace(/([aeiou])s$/,'$1').replace(/([lrndj])es$/,'$1').replace(/iones$/,'ion');
const zbior=s=>new Set(s.split(' '));
const KAZDY=zbior('casa cama mesa silla puerta ventana llave ropa zapato manta cuchara tenedor cuchillo plato vaso taza agua sal comida cocina jabon toalla vela lampara moneda dinero amigo amiga tiempo nombre cepillo peine espejo trabajo problema sueno idea hora mano cabeza pie ojo oreja cola corazon bigote nariz boca');
const NIKT=zbior('coche autobus tren avion television televisor tele ordenador piscina caballo burro cerdo camello leon elefante castillo garaje ascensor nevera lavadora piano violin secretaria oro');
/* co kto ma; słowa bez ogonków, w liczbie pojedynczej */
export const MA=Object.fromEntries(Object.entries({
rosa:'flor rosa jardin huerto sopa olla gallina huevo maquina aguja hilo tela boton regadera tomate maceta foto cuadro radio sobrina sobrino hermana calabaza pan tijera abanico armario sotano tarro',
paco:'pan barra bollo harina horno levadura masa cebolla judia huerto gato gata carretilla aceite queso mantequilla leche delantal reloj saco sotano',
benito:'molino harina trigo saco carro gato gata hijo hija hermano mujer sombrero cuerda escalera pan laurel lenteja campo',
carmen:'gato gata harina lenteja garbanzo laurel sabana perejil limon hijo hija marido tia escoba maceta olla trigo cesta',
nico:'cometa canica gato gata hermana peonza cuaderno padre madre abrigo juguete',
trini:'muneca gato gata hermano peonza padre madre juguete comba calcetin',
maria:'vaca leche queso huerto gallina gallo huevo pollito calabaza patata maiz azada regadera establo mantequilla carretilla miel hermano tierra campo fruta verdura cubo tomate',
ines:'bicicleta carta sobre sello postal membrillo foto cartera gorra hermana maceta carretilla lapiz',
luis:'libro mapa lapiz pizarra tiza papel guitarra maquina globo manzana lenteja pluma tinta lata cuaderno telescopio alumno hermana carta reloj',
pedro:'madera martillo clavo hacha pico pala sierra herramienta cafe gallina huevo tabla taller hija nieto patata nabo lapiz regla sombrero caja carro',
mar:'barca barco red pescado pez sardina remo cana telefono ancla bota cuerda gaviota sal faro cubo madre diario radio impermeable',
duende:'maceta tambor manzana ventana musica cancion',
luz:'cera te miel gato aceituna hierba pluma caldero hilo mecha calabaza tienda menta',
ladron:'escalera aceite cuerda reloj campana hermana grasa baraja',
kram:'naranja tomate fruta verdura limon zanahoria semilla bascula balanza huevo linterna prismatico cereza puesto tienda melon sandia pimiento patata cebolla ajo lechuga uva higo calabaza melocoton berenjena calabacin hermano radio cesta bolsa maleta sombrilla',
salva:'paloma palomar escalera herramienta radio maquina patata aceite mujer hijo hermana teja cubo pan tomate maceta perro',
nuria:'lana aguja maleta perejil radio perro foto sabana marido hijo jersey gorro paloma maceta hilo',
quique:'perro canica chocolate paloma cuaderno cuerda padre madre pelota libro',
remedios:'red aguja hilo geranio sardina cafe olla hija sabana maceta pan sal cortina foto'}).map(([k,s])=>[k,zbior(s)]));
const PUSTE=zbior('el la los las un una unos unas de del al a en y o que por para con sin me te se mi tu su le les nos lo es son esta estan hay tiene tienes tengo teneis tienen gusta gustan prefiere prefieres muy mucho mucha muchos muchas algo algun alguna alguno no si ya tambien quien quieres como cuando donde cuanto cuantos cuantas lleva hace vende aqui casa pueblo bosque encima tia don');
/* rzecz, o której mowa w pytaniu «¿tiene Paco un gato?»: ostatni wyraz, który nie jest imieniem ani słówkiem */
const IMIONA=zbior('rosa paco benito carmen nico trini maria ines luis pedro marina duende luz zorro lola salvador nuria quique remedios maga');
export const rzecz=t=>{const w=t.trim().split(/\s+/).filter(x=>!PUSTE.has(x)||x==='casa'&&/ una casa /.test(t)),b=w.filter(x=>!IMIONA.has(x));return b.length?poj(b.at(-1)):/ rosas? /.test(t)&&/ (una|las|unas) rosas? /.test(t)?'rosa':null};
/* 1 ma, 0 nie ma, null nie wiadomo; l: słowo bez rodzajnika i ogonków */
export const tiene=(id,l)=>{const k=poj(l);if(MA[id]?.has(k))return 1;if(NIKT.has(k))return 0;if(KAZDY.has(k))return 1;return Object.values(MA).some(s=>s.has(k))?0:null};
/* czyje to zajęcie: «¿quién vende velas?», «¿dónde puedo comprar fruta?» */
const CZYJE=[['paco','pan barra bollo panaderia horno'],['benito','harina molino trigo'],['maria','queso leche vaca mantequilla establo lecheria'],['ines','carta correo correos sello postal sobre'],['pedro','mesa silla madera puerta carpinteria taller mueble'],['mar','pescado pez barca barco red faro sardina'],['luz','vela cera'],['kram','fruta verdura naranja tomate limon mercado puesto lechuga patata manzana semilla zanahoria cereza melon sandia'],['luis','escuela clase espanol lengua libro'],['salva','paloma palomar maquina'],['nuria','lana jersey gorro'],['rosa','vestido falda camisa pantalon ropa costura jardin'],['ladron','reloj campana torre'],['remedios','geranio']].map(([i,s])=>[i,zbior(s)]);
export const czyje=l=>CZYJE.find(q=>q[1].has(poj(l)))?.[0]||null;

/* ---------- gusta ---------- */
const NIELUBIANE=zbior('guerra mentira mosca arana rata ruido basura tristeza miedo dolor muerte enfermedad problema tormenta examen avispa mosquito gusano cucaracha serpiente fiebre frio humo pelea pobreza multa');
const NIE_DZIECI=zbior('verdura coliflor siesta vino cerveza cafe garbanzo medico jabon');
const NIE_KTO=Object.fromEntries(Object.entries({paco:'pescado sardina viento',pedro:'musgo',mar:'ciudad',duende:'escoba perro',luz:'sol perro',ladron:'perro gente',ines:'mar pescado',maria:'ciudad mar',carmen:'harina',benito:'lluvia silencio',kram:'lluvia silencio',luis:'ruido',rosa:'viento silencio',nuria:'cuesta silencio',quique:'coliflor prisa',salva:'ruido fabrica',remedios:'prisa muelle'}).map(([k,s])=>[k,zbior(s)]));
const TAK_KTO={nico:zbior('ruido viento examen'),benito:zbior('ruido'),duende:zbior('ruido arana'),mar:zbior('pescado frio')};
/* 1 lubi, 0 nie lubi; W: WIEDZA tej osoby, jej własne słowa są najważniejsze */
export function gust(id,l,W){const k=poj(l);if(k==='ciudad')return['nuria','luis','quique'].includes(id)?1:0;const w=o=>Object.keys(o||{}).some(x=>poj(gole(x).split(' ').at(-1))===k);if(w(W?.si))return 1;if(w(W?.no))return 0;if(TAK_KTO[id]?.has(k)||MA[id]?.has(k))return 1;if(NIE_KTO[id]?.has(k)||NIELUBIANE.has(k)||DZIECI.includes(id)&&NIE_DZIECI.has(k))return 0;return 1}
export const gole=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(el|la|los|las) /,'').trim();
export const powod=(l,o)=>{const k=poj(gole(l));for(const x in o||{})if(poj(gole(x).split(' ').at(-1))===k)return o[x];return null};

/* ---------- co jest we wsi ---------- */
const JEST=zbior('gato perro gallina gallo vaca pez pajaro paloma oveja nino gente musica escuela panaderia correos mercado tienda cueva mina flor arbol playa bosque montana plaza torre puerto taller molino establo raton abeja pato rana mariposa gaviota fruta verdura pan queso leche vela fuente lago rio camino casa cementerio isla');
const NIE_MA=zbior('lobo oso leon tigre serpiente elefante hospital farmacia hotel cine supermercado policia restaurante bar museo aeropuerto estacion tren metro semaforo piscina discoteca gasolinera castillo teatro biblioteca zoo universidad autobus taxi coche ascensor cajero oficina fabrica ayuntamiento alcalde dentista tiburon cocodrilo mono jirafa nieve hamburguesa pizza dragon fantasma monstruo ladrones parking pista');
export const hay=l=>{const k=poj(l);return NIE_MA.has(k)?0:JEST.has(k)||Object.values(MA).some(s=>s.has(k))?1:null};
export const HAY={si:'Sí, claro que hay.',no:'No, aquí no hay.'};

/* ---------- co to znaczy ---------- */
export const TIPO=[['Es un animal.','perro gato vaca gallina gallo pez pajaro paloma oveja caballo cerdo raton abeja pato rana mariposa gaviota lobo oso arana mosca hormiga conejo burro zorro serpiente buho saltamontes avispa escarabajo gusano lombriz lagartija tortuga delfin murcielago buitre gorrion cormoran garza grillo oruga mosquito tigre rata gata patito gatito pulpo trucha dorada almeja mejillon ostra libelula mariquita pollito caracol cangrejo leon elefante renacuajo babosa ciempies larva abubilla ternera ternero cabra cordero erizo ardilla jabali ciervo cuervo golondrina loro canario pulga mono ballena foca tiburon lechuza toro potro yegua mula insecto perdiz codorniz ganso pavo liebre culebra lagarto sapo'],
['Es una fruta.','naranja manzana limon cereza uva higo melon sandia melocoton fresa platano pera granada pina nuez almendra mora ciruela mandarina albaricoque frambuesa arandano datil castana aguacate coco'],['Es una verdura.','tomate cebolla lechuga patata zanahoria pimiento calabaza calabacin berenjena ajo judia nabo pepino col espinaca acelga coliflor guisante rabano puerro apio remolacha alcachofa esparrago haba'],
['Se come.','pan queso sopa pescado carne huevo bollo lenteja garbanzo arroz sardina chocolate miel membrillo jamon chorizo comida desayuno cena postre galleta mermelada bocadillo miga manteca pisto verdura fruta aceituna mantequilla azucar sal hogaza salsa tortilla ensalada guiso potaje pastel tarta helado caramelo nata yogur seta niscalo boleto champinon atun bacalao marisco cocido harina churro bizcocho tostada merienda'],['Se bebe.','agua leche vino cafe te zumo cerveza refresco gaseosa limonada mosto infusion sidra horchata bebida'],
['Es una parte del cuerpo.','cabeza mano pie ojo oreja nariz boca brazo pierna dedo pelo espalda barriga rodilla cola corazon pata diente cara cuello pezuna barbilla hocico bigote lomo ala hueso rabo aleta ubre lengua labio hombro codo tobillo piel pecho cintura cuerno ceja pestana estomago cadera talon pulgar garganta frente sangre rostro puno'],['Es un color.','rojo azul verde amarillo blanco negro gris marron morado rosado color violeta celeste dorado plateado pardo'],
['Es ropa.','camisa falda pantalon abrigo zapato sombrero gorro jersey calcetin vestido chaqueta delantal bota gorra blusa chaleco bufanda panuelo zapatilla camiseta banador traje corbata cinturon guante media sandalia pijama capa botita ropa camison'],['Es una persona.','maestro panadero cartera pescadora carpintero molinero amigo amiga vecino vecina nino nina hombre mujer chico chica medico profesor profesora marinero tio tia hermano hermana cunado cunada sobrino sobrina marido padre madre hijo hija abuelo abuela suegro suegra novio novia yerno nuera viudo viuda camarero bombero alcalde juez ladron testigo jubilado inquilino molinera pastor vendedor vendedora tendero granjero granjera herrero cura enfermero enfermera policia soldado rey reina dueno duena cliente pasajero viajero viajera bebe senor senora poeta pintor pintora musico cantante escritor escritora periodista abogado cocinero cocinera costurera pescador panadera maestra alumno alumna estudiante companero companera nieto nieta primo prima destinatario forastero capitan pirata campesino campesina labrador lechero jardinero pastora labradora hortelano hortelana segador segadora agricultor agricultora ganadero ganadera apicultor lenador'],
['Es una planta.','flor arbol hierba rosa geranio trigo pino roble olivo lavanda perejil girasol amapola musgo higuera naranjo limonero cerezo almendro granado cipres rosal helecho junco nenufar parra enredadera hiedra ortiga laurel romero maiz tomatera chumbera encina semilla aloe manzanilla zarza cardo clavel tulipan margarita eucalipto cactus menta tomillo cebada avena jara arbusto manzano peral palmera alfalfa centeno hinojo esparto algodon lino trebol'],['Es un lugar.','pueblo plaza escuela panaderia mercado puerto playa bosque montana ciudad isla torre molino taller iglesia calle camino rio lago cueva faro puente jardin huerto campo mar cuesta muelle establo correos tienda hospital gruta pozo cabana laguna prado cementerio cobertizo lavadero orilla arroyo manantial gallinero barrio aeropuerto corral bodega palomar cascada casa vado acantilado poza sima refugio valle costa colina cumbre barranco estanque presa parque fuente pais capital mundo granja cuadra pajar palacio castillo ermita biblioteca puesto arrecife sendero carretera atajo esquina frontera era huerta vina olivar trigal pinar vinedo sembrado pastizal redil invernadero cercado ladera llanura charca madriguera aldea oficina fabrica teatro'],
['Es una parte de la casa.','puerta ventana pared techo tejado suelo cocina habitacion escalera chimenea sotano balcon bano desvan pasillo terraza columna tejar cristal fachada viga teja alfeizar contraventana marco barandilla trampilla ventanuco persiana tragaluz altillo umbral zocalo cornisa baldosa azulejo tarima repisa muro salon comedor dormitorio entrada porche patio cuarto'],['Es el tiempo que hace.','lluvia sol viento nieve tormenta nube niebla calor frio relampago trueno arcoiris rocio aguacero hielo granizo brisa helada levante poniente escarcha sequia llovizna bochorno'],['Es una parte del día.','manana tarde noche mediodia madrugada atardecer amanecer anochecer crepusculo medianoche ocaso'],
['Es una herramienta.','sierra serrucho formon pala horca paleta pincel tijera navaja martillo azada hacha pico nivel trillo herramienta hoz rastrillo alicate destornillador lima tenaza cincel cortacesped piqueta polea palanca gancho compas regla plancha abrelatas sacacorchos torno manivela guadana arado cedazo tamiz azadon podadera rastra'],
['Sirve para guardar cosas.','caja cajon saco cesta cesto cubo tarro maleta mochila bolsa bolsillo baul armario estanteria estante monedero alacena barril tonel jarra arcon lata cofre carpeta bolso funda tinaja frasco bote garrafa cartuchera equipaje nevera']].map(([es,s])=>[es,zbior(s)]);
export const tipo=l=>{const k=poj(l);/* «ciprés», «país»: s na końcu to nie liczba mnoga */return TIPO.find(q=>q[1].has(k)||q[1].has(l))?.[0]||null};

/* ---------- krótkie wspólne kwestie ---------- */
export const K={lluvia:'Mañana va a llover.',seco:'Mañana no va a llover.',poco:'Sí, un poco.',bien:'No, estoy bien.',lejos:'Está un poco lejos.',cerca:'Está cerca.',ven:'Ven a verlo.',clima:'En invierno llueve. En verano hace sol.',sinNombre:'No tienen nombre.',primero:'Prefiero lo primero.',segundo:'Prefiero lo segundo.',gustan:'Sí, me gustan mucho.',noGusta:'No, no me gusta.',noGustan:'No, no me gustan.',gracias:'No, gracias.',idea:'Buena idea.',hablo:'Perdona, solo hablo español.',noSe:'No, no sé.',unPoco:'Un poco.',
 siempre:'Desde siempre.',anos:'Desde hace muchos años.',primavera:'Desde esta primavera.',todos:'Aquí nos conocemos todos.',puesto:'Mira en el puesto de Lola.',campana:'Cuando suena la campana, empieza la clase.',cuantos:'No lo sé. Nunca los cuento.',comer:'A las dos, más o menos.',cenar:'A las ocho, más o menos.',desayunar:'Muy pronto, con un poco de pan.',trabajar:'Trabajo todo el día.',
 gusto:'¿Y te gustó?',familia:'La familia siempre acompaña.',perro:'¿Y cómo se llama tu perro?',gato:'¿Y cómo se llama tu gato?',suerte:'¡Qué suerte!',soyYo:'Sí, soy yo.',noSoy:'No, yo no.',pues:'Pues no lo sé.',comeAqui:'Ven a casa de Rosa.',dormir:'En casa de Rosa hay una cama para ti.'};
/* wybór «X o Y»: para słów → kwestia dla obu stron; kto bierze drugą */
export const PARY=[['verano','invierno','Prefiero el verano.','Prefiero el invierno.','luis luz duende nuria'],['dia','noche','Prefiero el día.','Prefiero la noche.','luis luz ladron'],['perro','gato','Prefiero los perros.','Prefiero los gatos.','paco benito carmen trini luz ladron duende rosa kram'],['carne','pescado','Prefiero la carne.','Prefiero el pescado.','mar remedios ines kram'],['ciudad','pueblo','Prefiero la ciudad.','Prefiero el pueblo.','rosa paco benito carmen nico trini maria ines luis pedro mar duende luz ladron kram salva quique remedios'],['manana','tarde','Prefiero la mañana.','Prefiero la tarde.','luis luz ladron duende quique']].map(([a,b,x,y,s])=>({a,b,x,y,dr:zbior(s)}));
export function wybor(id,t,W,gl){const m=t.match(/ ([a-zñ]+) o (?:(?:el|la|los|las|un|una|a|al) )?([a-zñ]+) /);if(!m)return null;const a=poj(m[1]),b=poj(m[2]);
  for(const p of PARY)if(a===p.a&&b===p.b||a===p.b&&b===p.a)return p.dr.has(id)?p.y:p.x;
  const ga=gust(id,a,W),gb=gust(id,b,W),wl=k=>powod(k,W.si)||MA[id]?.has(k);if(ga!==gb)return ga?K.primero:K.segundo;if(!!wl(a)!==!!wl(b))return wl(a)?K.primero:K.segundo;return(a+b+id).length%2?K.primero:K.segundo}
/* godzina: «Son las once.», «Son las once y media.», «Son casi las doce.» */
const NUM='doce una dos tres cuatro cinco seis siete ocho nueve diez once'.split(' ');
export const hora=h=>{const g=Math.floor(h),m=h-g,f=(n,k)=>n%12===1?`Es ${k}la una`:`Son ${k}las ${NUM[n%12]}`;return m<.25?f(g,'')+'.':m<.7?f(g,'')+' y media.':f(g+1,'casi ')+'.'};

/* umie, czego nie umie: 1 tak, 0 nie */
const SABE={rosa:'coser cocinar tejer',paco:'cocinar amasar cantar',benito:'bailar moler',carmen:'cocinar coser bailar contar',nico:'correr saltar',trini:'saltar bailar cantar',maria:'ordenar cocinar plantar',ines:'cantar montar',luis:'dibujar ensenar tocar contar escribir leer',pedro:'nadar construir arreglar clavar',mar:'nadar pescar remar cocinar bailar',duende:'bailar tocar cantar escuchar',ladron:'trepar subir',kram:'vender contar cocinar',salva:'arreglar cocinar construir',nuria:'tejer coser',quique:'contar sumar',remedios:'coser remendar cocinar cantar',luz:'callar'};
export const sabe=(id,v)=>(SABE[id]||'').split(' ').includes(v)?1:/^(conducir|volar|pilotar|esquiar|ingles|frances|aleman|polaco|italiano)$/.test(v)?0:null;

/* Luz mówi tylko z nagrań: każdą nową kwestię zastępuje u niej nagrana o tym samym sensie */
const ZAM=[[/^Hola, .*Encantad/,'Qué nombre tan bonito.'],[/^Es un lugar/,'Eso no lo sé.'],[/^(Hoy no\.|Descríbemelo|Creo que buscas|No sé dónde está|Ciento treinta|Eso lo sabe Quique|Hoy es )/,'Eso no lo sé.'],[/^¡?Qué bien!?\.? Dale/,'Gracias por contármelo.'],[/^Doce, dice/,'No lo sé.'],[/^(Tiene|Vive|Eso pregúntaselo|Es de aquí|No es de aquí|No lo sé\. Nadie|Rosa|Paco|Benito|Carmen|Nico|Trini|María|Inés|Luis|Pedro|Marina|Duende|El Zorro|Lola|Salvador|Nuria|Quique|Remedios)/,'Pregúntale tú.'],[/^(Está bien, como|Es muy|Trabaja mucho|Habla poco|Sabe mucho|Pregunta mucho|Discute mucho|No, es buena)/,'Buena gente.'],[/^(Sí, claro que tiene|Sí, le gusta|Sí, claro\. Aquí nos)/,'Pues yo creo que sí.'],[/^No, no (tiene|le gusta|está casad)/,'Puede ser que no.'],[/^(No sé dónde está|Hace un (momento|rato))/,'Eso no lo sé.'],[/^Sí, me gustan/,'Sí, me gusta mucho.'],[/^(No, no me gusta|No, gracias)/,'Pues a mí no mucho.'],[/^Prefiero/,'Ni mucho ni poco.'],[/^Mañana (no )?va/,'Ya llegará.'],[/^(Sí, un poco|Un poco)/,'Ni mucho ni poco.'],[/^No, estoy bien/,'No me quejo.'],[/^(No, aquí no hay|Aquí no hay)/,'Puede ser que no.'],[/^(Buena idea|¡Qué suerte)/,'Eso me gusta.'],[/^Solo hablo/,'Perdona, solo hablo español.'],[/^(Ya veo|La familia siempre|¿Y te gustó|¿Y cómo se llama)/,'Gracias por contármelo.'],[/^(No, no sé|No, yo no)/,'Puede ser que no.'],[/^(Encantada|Igualmente)/,'Nos vamos a entender.'],[/^Mira en el puesto/,'Mira en la plaza.'],[/^Pregúntame por/,'¿Qué quieres saber?'],[/^Son casi las|^Es casi la/,'Mira, ahí.']];
export const zamLuz=es=>ZAM.find(q=>q[0].test(es))?.[1]||'Eso no lo sé.';

/* wszystkie nowe kwestie wspólne, według kolejności nagrywania (narzedzia/nagrania-charla4.mjs) */
const wsz=k=>[...new Set(Object.values(VECINO).map(v=>v[k]).filter(Boolean))];
export const LISTA=[['o sąsiadach: kto to, gdzie mieszka',[...wsz('of'),...wsz('vi'),PREG.el,PREG.ella,OTROS.dondeNo,OTROS.conozco]],['krótkie odpowiedzi',[HAY.si,HAY.no,...Object.values(K)]],['o sąsiadach: wiek, charakter, upodobania',[...wsz('ed'),...wsz('co'),...Object.values(OTROS)]],['godzina',[...Array(12)].flatMap((_,i)=>[hora(i+1),hora(i+1.5),hora(i+.8)])],['wybór i znaczenie',[...PARY.flatMap(p=>[p.x,p.y]),...TIPO.map(q=>q[0])]]];
