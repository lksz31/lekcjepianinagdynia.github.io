/* Prośby i polecenia dla mieszkańców (życzenie OP): co można powiedzieć, dokąd prowadzą i co odpowiadają.
   Wzory działają na zdaniu małymi literami, bez akcentów i znaków, ze spacją na początku i na końcu.
   Mieszkaniec odpowiada tym samym czasownikiem w pierwszej osobie («¡Salta!» – «¡Salto, salto!»), bo tak najłatwiej go zapamiętać. */
/* grzecznie: „proszę” albo prośba w formie pytania */
export const GRZECZNIE=/ (por favor|porfa|puedes|podrias|podria|puede|te importa|te importaria|si puedes|cuando puedas|si no te importa|me (haces|llevas|acompanas|guias|ensenas|muestras|indicas|senalas|dejas|ayudas|echas|sigues|esperas)) /;
/* miejsca: n – klucz, r – jak je nazwie osoba grająca, x, z – gdzie stanąć (d: czyjeś drzwi), a – „dokąd”, en – „gdzie”, fin – co mówi się po dojściu.
   Mieszkańcy nazywają domy imieniem sąsiada, nigdy nazwą z pustego szyldu */
export const LUGARES=[
 {n:'puesto',r:/ (puesto|mercado|fruteria) /,x:-4.6,z:7.2,a:'al puesto de Lola',en:'en el puesto de Lola',fin:'Ya estamos. Cuidado, que Lola vende hasta las piedras.'},
 {n:'pizarra',r:/ (tablon|pizarra) /,x:-1.75,z:5.5,a:'al tablón',en:'al lado del tablón',fin:'Ya estamos. Aquí van volviendo las palabras.'},
 {n:'plaza',r:/ (plaza|fuente|centro) /,x:1.5,z:5.5,a:'a la plaza',en:'en la plaza',fin:'Ya estamos en la plaza. Siéntate un rato, si quieres.'},
 {n:'puerto',r:/ (puerto|muelle|barco|barcos|barca|grua|embarcadero) /,x:69.6,z:-62,a:'al puerto',en:'en el puerto',fin:'Ya estamos. Huele a mar, ¿verdad?'},
 {n:'playa',r:/ (playa|arena|orilla) /,x:58,z:-58.5,a:'a la playa',en:'en la playa',fin:'Ya estamos. Cuidado con los erizos.'},
 {n:'faro',r:/ faro /,x:147.5,z:-55.5,a:'al faro',en:'al lado del faro',fin:'Ahí está el faro. Yo me quedo a este lado.'},
 {n:'molino',r:/ molino /,x:137.5,z:72,a:'al molino',en:'en el molino',fin:'Ya estamos. ¿Oyes las aspas?'},
 {n:'pozo',r:/ pozo /,x:-24,z:65.2,a:'al pozo',en:'al lado del pozo',fin:'Ya estamos. El agua sale muy fría.'},
 {n:'lago',r:/ (lago|patos) /,x:21,z:64,a:'al lago',en:'al lado del lago',fin:'Ya estamos. Cuidado con el barro.'},
 {n:'torre',r:/ (torre|campanario|reloj) /,x:-10.6,z:-14.2,a:'a la torre',en:'al lado de la torre',fin:'Ya estamos. Mira hacia arriba.'},
 {n:'establo',r:/ (establo|vacas|cuadra) /,x:8.1,z:37.9,a:'al establo',en:'en el establo',fin:'Ya estamos. Huele a vaca, pero te acostumbras.'},
 {n:'cementerio',r:/ cementerio /,x:41.5,z:-34,a:'al cementerio',en:'en el cementerio',fin:'Ya estamos. Aquí se habla bajito.'},
 {n:'puente',r:/ puente /,x:67.4,z:34,a:'al puente',en:'en el puente',fin:'Ya estamos. Se mueve un poco, pero aguanta.'},
 {n:'cueva',r:/ (cueva|gruta) /,x:-107,z:97.5,a:'a la cueva',en:'en la cueva',fin:'Ya estamos. Yo te espero fuera, donde hay sol.'},
 {n:'torreta',r:/ (torreta|mirador|cazador) /,x:-78,z:55.5,a:'a la torreta',en:'al lado de la torreta',fin:'Ya estamos. Sube tú, que yo te miro.'},
 {n:'bosque',r:/ bosque /,x:-88,z:68,a:'al bosque',en:'en el bosque',fin:'Ya estamos. Escucha los pájaros.'},
 {n:'campo',r:/ (campo|huerto|huerta) /,x:-40,z:68,a:'al campo',en:'en el campo',fin:'Ya estamos. No pises lo verde.'},
 {n:'cascada',r:/ (cascada|salto de agua) /,x:93,z:58,a:'a la cascada',en:'al lado de la cascada',fin:'Ya estamos. Aquí hay que hablar más alto.'},
 {n:'lavadero',r:/ (lavadero|lavar la ropa) /,x:19.7,z:57.6,a:'al lavadero',en:'en el lavadero',fin:'Ya estamos. El agua es de todos.'},
 {n:'clase',r:/ (clase|clases|parque) /,x:-9.2,z:26.2,a:'al parque',en:'en el parque',fin:'Ya estamos. Siéntate donde quieras.'},
 {n:'rio',r:/ rio /,x:62,z:44,a:'al río',en:'al lado del río',fin:'Ya estamos. Cuidado, que las piedras resbalan.'},
 {n:'lavanda',r:/ (lavanda|flores) /,x:46,z:-10,a:'al campo de lavanda',en:'en la lavanda',fin:'Ya estamos. Respira hondo.'},
 {n:'paco',r:/ (panaderia|horno|panadero) /,d:'paco'},{n:'maria',r:/ (lecheria|lechera) /,d:'maria'},{n:'ines',r:/ (correos|cartera) /,d:'ines'},{n:'luz',r:/ (tienda de velas|velas) /,d:'luz'},
 {n:'pedro',r:/ (taller|carpinteria|carpintero) /,d:'pedro'},{n:'luis',r:/ (escuela|colegio) /,d:'luis'},{n:'mar',r:/ (pescaderia|pescadora) /,d:'mar'},
];
/* ---------- co można powiedzieć ---------- */
const NA=' (?:a|al|hasta|hacia|para|con|donde|en)(?= )';
export const W={
 libre:/ (ya puedes irte|puedes irte( ya)?|ya te puedes ir|te puedes ir|puedes marcharte|vuelve a casa|vete a casa|vete ya|ya no te necesito|ya no hace falta|no hace falta mas|eso es todo|es todo|no me sigas( mas)?|deja de seguirme|ya se ir|ya conozco el camino|ya sigo yo|ya puedo yo|quiero ir sol[oa]|hasta aqui) /,
 gracias:/^ (muchas |mil )?gracias( por (todo|tu ayuda|la ayuda|ayudarme|acompanarme|llevarme))?( [a-z]+)? $/,
 paso:/ (dejame pasar|dejanos pasar|me dejas pasar|me dejas paso|dejame paso|abre paso|abreme paso|paso por favor|con permiso|permiso|apartate|aparta|quitate( de ahi| de en medio)?|quita de en medio|hazte a un lado|echate a un lado|hazme sitio|haz sitio|muevete( un poco)?|(?:quiero|necesito|tengo que|no puedo) pasar(?= (?:por aqui |ahora |ya )?$)) /,
 aqui:/ (ven aqui|ven aca|ven un momento|ven por favor|ven ya|ven rapido|ven|acercate|venid|puedes venir|puedes acercarte|vienes un momento|vienes aqui|ven a verme|ven a ver esto) $/,
 /* pytania, które tylko brzmią podobnie */pyta:/^ (que|cuanto|cuanta|cuantos|cuantas|como|cuando|quien|quienes|cual|por que|para que|a que|si) /,
 sigue:/ (sigueme|siguenos|ven conmigo|vente conmigo|vienes conmigo|me sigues|puedes venir conmigo|puedes seguirme|quieres venir conmigo|ven detras de mi|vamos juntos|acompaname|me acompanas|puedes acompanarme|podrias acompanarme|quieres acompanarme|ven con nosotros) (por favor |un rato |un momento )?$/,
 espera:/ (esperame|espera|esperanos|quedate|no te muevas|parate|para|detente|quieto|quieta|puedes esperar|puedes esperarme|me esperas)( aqui| ahi)?( un momento| un poco| un rato| un minuto)? $/,
 lleva:new RegExp(' (llevame|llevanos|lleva me|acompaname|acompananos|guiame|guianos|me llevas|nos llevas|me acompanas|me guias|puedes llevarme|podrias llevarme|puedes acompanarme|podrias acompanarme|puedes guiarme|quieres acompanarme|quiero que me lleves|necesito que me lleves|vamos|ven conmigo|sigueme)'+NA),
 camino:/ (ensename el camino|ensename como se (va|llega)|me ensenas el camino|puedes ensenarme el camino|muestrame el camino|me muestras el camino|indicame el camino) /,
 llevaM:/ (llevame|llevanos|lleva me|guiame|me llevas|puedes llevarme|podrias llevarme|me guias|puedes guiarme) (a|al|hasta|con) /,
 llevaS:/ (llevame|llevanos|me llevas|puedes llevarme|podrias llevarme|guiame|me guias|ensename el camino|me ensenas el camino) (por favor )?$/,
 senala:/ (senalame|senala|senalanos|me senalas|puedes senalar|puedes senalarme|ensename|ensenanos|me ensenas|puedes ensenarme|muestrame|me muestras|puedes mostrarme|indicame|me indicas|puedes indicarme|apunta|por donde (se va|se llega|voy|esta)|hacia donde (esta|queda|voy)|en que direccion (esta|queda)|donde queda|quiero ver) /,
 donde:/ (donde esta|donde estan|donde hay|donde queda|donde vive|busco|has visto) /,
 ir:new RegExp(' (ve|corre|anda|vete|puedes ir|podrias ir|camina)'+NA),
 esperaAlli:/ (esperame|espera|me esperas|quedate) (alli|alla|en|junto|al lado) /,
 pizarra:/ (pizarra|tablon|tabla|escribir|letras|palabras)( |$)/,
 ayuda:/ (ayudame|ayudanos|me ayudas|puedes ayudarme|podrias ayudarme|puedes ayudar|quieres ayudarme|echame una mano|me echas una mano|puedes echarme una mano|necesito (tu )?ayuda|ven a ayudarme|ven a ayudar|necesito una mano) /,
 empuja:/ (empuja|empujame|empujar|empujas) /,
 carga:/ (carga|cargar|cargas|cargamos|sube|subir|pon|poner) (.* )?(carro|carreta|todo|troncos|lena|cajas|sacos|madera) | (cargar|cargamos) $/,
 descarga:/ (descarga|descargar|descargas|descargamos|baja todo|bajar todo|vacia|vaciar) /,
 coge:/ (llevar|lleva|cargar|coger|coge|levantar|mover|toma|sujeta|sosten|agarra|carga) (.* )?(esto|eso|caja|cajas|saco|sacos|tronco|troncos|lena|silla|paquete|barril|sal|clavos|aceite|papel|cera|semillas|cafe|tizas|peso|cosa|cosas) | (cogelo|cogela|llevalo|llevala|lleva esto|coge esto|coge eso|levantalo|levantala|cargalo|cargala|llevarlo|llevarla|cogerlo|cogerla) /,
 rzecz:/ (esto|eso|caja|cajas|saco|sacos|tronco|troncos|lena|madera|silla|paquete|barril|carga|peso|cosa|cosas) /,
 deja:/ (dejalo|dejala|dejalos|ponlo|ponla|suelta|sueltalo|sueltala|deja eso|deja esto|deja la caja|deja el (saco|tronco)|pon eso|pon esto|pon la caja|puedes dejarlo|puedes dejarla|puedes ponerlo|puedes soltarlo) /,
 dame:/ (dame|damelo|damela|devuelvemelo|devuelvemela|me lo das|me la das|puedes darmelo|puedes darmela|lo cojo yo|la cojo yo|ya lo llevo yo|ya la llevo yo) /,
 carro:/ (carro|carreta|carretilla) /,
 porfavor:/^ (por favor|porfa|por favor te lo pido|perdon por favor|vale por favor|porfavor)( [a-z]+)? $/,
};
/* polecenia, które widać od razu: wzór, gest, co mówi (dzieci i lubiani), stateczne: 1 = starszym nie wypada */
export const GESTOS=[
 {g:'salta',r:/ (salta|saltas|puedes saltar|da un salto|dale un salto|pega un salto) /,es:['¡Salto, salto!','¡Hop! ¿Así de alto?'],w:1,v:['saltar','skakać'],zd:['{i} está saltando.','{i} skacze.']},
 {g:'baila',r:/ (baila|bailas|puedes bailar|baila un poco|bailemos) /,es:['Bailo, pero la música la pones tú.','¡Mira cómo bailo!'],w:1,v:['bailar','tańczyć'],zd:['{i} está bailando.','{i} tańczy.']},
 {g:'gira',r:/ (gira|giras|date la vuelta|da una vuelta|dale la vuelta|puedes girar|puedes darte la vuelta) /,es:['Me doy la vuelta. ¿Qué tal por detrás?','Doy una vuelta y vuelvo.'],w:1,v:['girar','obracać się'],zd:['{i} da una vuelta.','{i} obraca się.']},
 {g:'corre',r:/ (corre|puedes correr|echa a correr|corre un poco|corre mas) $/,es:['¡Corro, corro!','¡A que no me pillas!'],w:1,v:['correr','biegać'],zd:['{i} está corriendo.','{i} biegnie.']},
 {g:'aplaude',r:/ (aplaude|aplaudes|puedes aplaudir|da palmas|un aplauso) /,es:['Aplaudo. ¿Y a quién?','¡Bravo, bravo!'],v:['aplaudir','klaskać'],zd:['{i} aplaude.','{i} klaszcze.']},
 {g:'saluda',r:/ (saluda|saludas|puedes saludar|di hola|di adios) /,es:['¡Hola, hola!','Saludo a todo el pueblo.'],v:['saludar','machać na powitanie'],zd:['{i} saluda.','{i} macha na powitanie.']},
 {g:'mano',r:/ (levanta|levantas|sube|levantar) (la mano|la pata|el brazo|las manos|los brazos) /,es:['Levanto la mano, como en clase.','¿Así? No sé la respuesta.'],v:['levantar la mano','podnosić rękę'],zd:['{i} levanta la mano.','{i} podnosi rękę.']},
 {g:'rie',r:/ (riete|puedes reirte|rie|sonrie|una sonrisa) /,es:['¡Ja, ja! Me río y no sé por qué.','Me río. Contigo es fácil.'],v:['reírse','śmiać się'],zd:['{i} se ríe.','{i} się śmieje.']},
 {g:'ojos',r:/ (cierra los ojos|puedes cerrar los ojos) /,es:['Cierro los ojos. ¿Es una sorpresa?','Los cierro. No tardes.'],v:['cerrar los ojos','zamykać oczy'],zd:['{i} cierra los ojos.','{i} zamyka oczy.']},
];
/* Słowa dwuznaczne: rozkaz, a zarazem trzecia osoba albo rzeczownik («Mi gata duerme», «El tren para aquí», «Me gusta el silencio», «Tengo permiso»).
   Prośbą są tylko tam, gdzie stoi rozkaz: na początku myśli, najwyżej po zawołaniu. s: zdanie bez akcentów, t: z przecinkami, ja: imię rozmówcy */
const DWOJAKIE=/ (silencio|calla|canta|duerme|salta|baila|gira|corre|aplaude|saluda|di|levanta|sube|baja|rie|sonrie|cierra|un aplauso|una sonrisa|un salto|da|pega|palmas|(?:con )?permiso|paso|aparta|abre|quita|haz|ven|venid|espera|para|quieto|quieta|ve|anda|camina|vamos|vuelve|empuja|carga|pon|descarga|vacia|toma|lleva|coge|sujeta|agarra|suelta|senala|apunta|muestra|(?:eso )?es todo|hasta aqui)(?= )/g,
 WSTEP=/^ (?:(?:y|pues|entonces|bueno|ahora|anda|oye|oiga|eh|venga|ya|vale|hola|buenas|buenos|dias|tardes|noches|luego|despues|primero|tu|usted|a ver|ay|mira|vamos|ven|toma|corre|otra vez|perdona|perdon|disculpa|lo siento|gracias|por favor|porfa|chicos|ninos|todos|quiero|necesito|dame|hazme|echa|me|nos|te|un momento|tia|maga|el zorro|dona|senor|senora|amigo|amiga) )*$/,
 PROSI=/ (?:donde|puedes|podrias|(?:ayud|llev|ensen|esper|sigu|acompan|gui|muestr|senal|indic|dej|d|dij|ech|hag|haz|cant)[aei]?(?:me|nos)|(?:llev|coj|cog|dej|pon|suelt|levant|carg|empuj|sub|baj|abr|cierr|mir)[ae]?l[oa]s?) /,
 /* dalszy ciąg, po którym widać opowieść («canta muy bien», «toma mucho café») */OPIS=/^ (?:muy|much[oa]s?|bastante|demasiad[oa]|todo el mundo|en un|en una|en su|con su|mejor que|peor que|fatal|como) | (?:siempre|nunca|a veces|todo el (?:dia|tiempo|ano)|todos los (?:dias|anos|\w+s)|todas las (?:mananas|noches|tardes|semanas)|cada|cuando|mientras) /;
const czysc=t=>' '+t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z ]+/g,' ').replace(/\s+/g,' ').trim()+' ';
export function opisuje(s,t,ja=''){if(GRZECZNIE.test(s)||PROSI.test(s))return false;if(/ (?:tengo que|tuve que|voy a|me gusta|suelo) (?:llevar|cargar|coger|levantar|mover|subir|bajar|poner) /.test(s))return true;let ile=0;
  for(const f0 of [s,...t.split(/[.!?¡¿;,]+/).map(czysc)]){const f=ja?f0.replace(` ${ja} `,' '):f0;for(const m of f.matchAll(DWOJAKIE)){ile++;const po=f.slice(m.index+m[0].length);if(WSTEP.test(f.slice(0,m.index+1))&&!OPIS.test(po)&&!(m[1]==='silencio'&&(f0!==s||!/^ (?:(?:por favor|porfa|ya|ahora|un momento|un poco|chicos|ninos|todos) )*$/.test(po))))return false}}
  return ile>0}
/* «¿Bailas bien?», «¿Cantas en la iglesia?»: pytanie o zwyczaj, nie prośba */
export const zwyczaj=(s,r)=>{const m=r.exec(s);return!!m&&/^(?:cantas|bailas|saltas|giras|corres|aplaudes|saludas|levantas)$/.test(m[1])&&!/^ ?(?:(?:conmigo|con nosotros|para mi|un poco|un rato|algo|otra vez|una cancion|ya|la mano|la pata|el brazo|las manos|los brazos) ?)*$/.test(s.slice(m.index+m[0].length-1))};
/* polecenia, na które jest tylko odpowiedź */
export const SLOWNE=[[/ (canta|cantas|puedes cantar|canta algo) /,['Hoy no tengo voz. Canta tú.','Canto tan mal que llueve.']],[/ (sientate|puedes sentarte) /,['¿Dónde? No veo ninguna silla.','De pie estoy bien, gracias.']],[/ (callate|calla) |^ *(?:(?:por favor|eh|chic[oa]s|ninos) )*silencio(?: (?:por favor|ya|ahora|un (?:momento|rato|poco|segundo)|chic[oa]s|ninos))* *$/,['Me callo.','Vale. No digo nada.']],[/ (duermete|duerme(?= (?:(?:ya|bien|un poco|un rato|tranquil[oa]) )?$)) /,['¿Ahora? Si no tengo sueño.']]];
/* ---------- co odpowiadają ---------- */
/* sigo: idą za kimś · llevo: prowadzą ({a} – dokąd) · cargo: niosą */
export const VOZ={
 rosa:{sigo:'Voy contigo. Despacio, que mis rodillas ya no corren.',llevo:'Te llevo {a}. Despacio, que así se ve más.',cargo:'Dame. He cargado cosas peores.'},
 paco:{sigo:'Te sigo. El horno puede esperar un rato.',llevo:'Te llevo {a}. Así me da el aire.',cargo:'Lo llevo yo. Los sacos de harina pesan más.'},
 maria:{sigo:'Te sigo. Las vacas no tienen prisa.',llevo:'Te llevo {a}. Ven por aquí.',cargo:'Lo llevo yo. Una ternera pesa el doble.'},
 ines:{sigo:'Te sigo. Caminar es lo mío.',llevo:'Te llevo {a}. Conozco todos los caminos.',cargo:'Lo llevo yo. Estoy hecha para esto.'},
 luis:{sigo:'Te acompaño. Paseando también se aprende.',llevo:'Te llevo {a}. Fíjate bien en el camino.',cargo:'Lo llevo yo. Con cuidado, eso sí.'},
 pedro:{sigo:'Te sigo. Y si algo está roto, lo miro.',llevo:'Te llevo {a}. Yo voy delante.',cargo:'Trae. Esto lo llevo con una mano.'},
 mar:{sigo:'Te sigo. En tierra mandas tú.',llevo:'Te llevo {a}. ¡Rumbo fijo!',cargo:'Lo llevo yo. Menos mal que no se mueve.'},
 duende:{sigo:'Te sigo. Haz como si no me vieras.',llevo:'Te llevo {a}. El atajo no te lo enseño.',cargo:'Lo llevo yo. Soy pequeño, pero cabezota.'},
 luz:{sigo:'Te sigo. Ya sabía que me lo pedirías.',llevo:'Te llevo {a}. Conozco el camino con los ojos cerrados.',cargo:'Lo llevo yo. Tú abre el camino.'},
 ladron:{sigo:'Te sigo. Ir detrás de la gente se me da bien.',llevo:'Te llevo {a}. Y sin robarte nada.',cargo:'Lo llevo yo. Y te lo devuelvo, de verdad.'},
 kram:{sigo:'Te sigo. Si alguien quiere tomates, que espere.',llevo:'Te llevo {a}. Hoy es gratis.',cargo:'Lo llevo yo. Todo el día cargo cajas.'},
 benito:{sigo:'Te sigo. El viento sopla igual sin mí.',llevo:'Te llevo {a}. ¡En marcha!',cargo:'Lo llevo yo. Esto no es nada.'},
 carmen:{sigo:'Te sigo. Así estiro las piernas.',llevo:'Te llevo {a}. Ven, que te lo enseño.',cargo:'Lo llevo yo. Con dos niños, tengo práctica.'},
 nico:{sigo:'¡Te sigo! ¿Es una aventura?',llevo:'¡Te llevo {a}! ¡Yo voy delante!',cargo:'¡Lo llevo yo! … Uf. Sí que pesa.'},
 trini:{sigo:'¡Te sigo! Pepa también viene.',llevo:'¡Te llevo {a}! Yo sé ir.',cargo:''}};
export const DICHO={
 paso:['Me aparto. Pasa.','Pasa, pasa.','Perdona, no te veía. Pasa.'],pasoMal:['Pasa. Y rápido.'],
 aqui:['Ya voy.','Voy, voy.','Voy. ¿Qué pasa?'],
 espera:['Te espero aquí.','Aquí me quedo.','Vale, no me muevo.'],
 ir:['Voy {a} y te espero allí.','Vale, voy {a}. Nos vemos allí.'],
 libre:['De nada. Hasta luego.','Vale, me voy. Llámame si me necesitas.','Pues vuelvo a lo mío.'],denada:['De nada.','De nada. Para eso estamos.'],
 suelto:['Lo dejo aquí.','Aquí lo dejo.'],toma:['Toma. Con cuidado.'],sueltoCarro:['Lo pongo en el carro.'],
 empujo:['Tú tiras y yo empujo.','Yo empujo desde atrás. ¡Vamos!'],cargo:['Cargamos el carro. Yo cojo este.','Yo cargo. Tú coge otro, que así acabamos antes.'],descargo:['Descargamos. Yo empiezo por arriba.'],
 pizarra:['Voy contigo al tablón. Tú di la palabra y yo te digo cómo empieza.'],
 senala:['Mira, es por allí.','Por allí. Sigue mi mano.','Es allí. ¿Lo ves?'],veo:['Ahí. Mira mi mano.','Mira, ahí.'],
 vienes:['¿Vienes?','¡Por aquí!','Te espero. Sin prisa.'],
 hecho:['Ya está. ¿Algo más?','Listo. ¿Qué más?'],puerta:['Aquí está bien. Ya lo verá cuando salga.'],lleno:['En el carro ya no cabe nada más.'],vacio:['Ya está todo.'],
 tarde:['Tengo que irme. Se hace tarde.'],clase:['Tengo que irme. Empieza la clase.'],basta:['Yo vuelvo ya. Llámame si me necesitas.'],nopaso:['Por aquí no puedo pasar. Te espero en la plaza.'],
 persona:'Mira, ahí está {i}.',puertaDe:'Ya estamos. Es esta puerta.',mipuerta:'Ya estamos. Es mi casa.',yaen:'Pero si ya estamos {en}.',yave:'Está ahí mismo, mira.'};
export const NIE={
 enfado:['Hoy no me apetece ayudarte.','Pídeselo a otra persona.','Contigo no voy a ninguna parte.'],
 favor:['¿Y el «por favor»?','Se pide por favor.','Con un «por favor» voy más deprisa.'],favorN:['¿Y la palabra mágica?','Falta la palabra mágica.'],
 clase:['Ahora estamos en clase.'],trabajo:['Ahora no puedo. Luego, si quieres.'],otro:['Ahora ayudo a otra persona. Espera un poco.'],
 lejos:['Eso está muy lejos para mí. Pero mira, es por allí.'],lejosN:['Mi madre no me deja ir tan lejos. Pero es por allí.','Tan lejos no puedo ir. Es por allí.'],
 noche:['¿A estas horas? Mejor mañana, con luz.'],calor:['Con este calor, no.','Hoy no tengo ganas.'],edad:['Mis huesos dicen que no.','Eso déjalo para los niños.'],
 adonde:['¿Adónde quieres ir?','¿Adónde te llevo?'],que:['¿Qué buscas?','¿Qué te enseño?'],nose:['No sé dónde está eso.','Eso no lo conozco.'],nollega:['Ahí no se llega andando.'],
 nada:['¿Qué llevo? No veo nada.'],pesa:['Pesa más que yo.','No puedo. Mira qué brazos tengo.'],nocarro:['¿Qué carro? No veo ninguno.'],notira:['Cógelo tú delante y yo empujo.'],nomio:['No tengo nada en las manos.'],
 escribo:['¿Escribir yo? Pídeselo a Luis, que es el maestro.'],luisno:['Empieza tú y yo voy enseguida.'],lleno:['En el carro ya no cabe nada más.'],vacioC:['El carro ya está vacío.']};
/* «¿Me haces un favor?» i tematy, które po tym wiszą przy głowie */
export const FAVOR={rosa:'Claro que sí. ¿Qué necesitas?',paco:'Si no es una barra gratis, sí. ¿Qué necesitas?',maria:'Dime. ¿Qué necesitas?',ines:'Claro. ¿Qué necesitas?',luis:'Con mucho gusto. ¿Qué necesitas?',pedro:'Dime qué necesitas.',mar:'Dime. ¿Qué necesitas?',duende:'Depende. ¿Qué necesitas?',luz:'Dime qué necesitas.',ladron:'¿A mí me pides un favor? A ver, dime.',kram:'Los favores no los cobro. Dime.',benito:'Dime. ¿Qué necesitas?',carmen:'Claro. ¿Qué necesitas?',nico:'¡Sí! ¿Cuál?',trini:'Vale. ¿Cuál?'};
