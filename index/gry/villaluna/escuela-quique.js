/* Quique w klasie pana Luisa: co wtrąca przy każdym ćwiczeniu (klucz to tytuł ćwiczenia), na początku, na końcu i gdy litery spadają.
   Liczy wszystko, co się da. Dopisuje to escuela-plan.js, więc czas lekcji i kreda na tablicach liczą się same.
   Wiersz: [po hiszpańsku, po polsku, gest, dodatki]; dodatki: po – po którym zdaniu to pada (bez tego na końcu), luis – odpowiedź nauczyciela.
   Quique nie ma jeszcze głosu, więc jego zdania widać tylko w napisie. */
import {POCZATEK,KONIEC,BRAWO,SPADA,EN_CLASE} from './escuela-dane.js';
export const WTRACA={
 'el verbo «llamar»':['Yo me llamo Enrique, pero nadie me llama así.','Ja mam na imię Enrique, ale nikt tak na mnie nie mówi.','piers'],
 'los gatos':['Tres gatos, doce patas.','Trzy koty, dwanaście łap.','licz',{po:4}],
 'el verbo «tener»':['Yo tengo once años y ninguna mosca.','Mam jedenaście lat i ani jednej muchy.','licz'],
 'el verbo «cenar»':['En mi casa cenamos pan con tomate. De postre, también.','U mnie na kolację jest chleb z pomidorem. Na deser też.','smiech'],
 'el verbo «comer»':['Nadie come coliflor. Es un hecho.','Nikt nie je kalafiora. To fakt.','nie'],
 'el verbo «ser»':['Yo soy de dos sitios. ¿Se puede?','Ja jestem z dwóch miejsc. Można?','wzrusz',{luis:['Se puede. En «ser» caben los dos.','Można. W «ser» zmieszczą się oba.','tak']}],
 'el verbo «estar»':['Mi padre está en el tejado.','Mój tata jest na dachu.','wskaz'],
 'los árboles':['Un acento menos. Lo apunto.','O jeden akcent mniej. Zapisuję.','licz'],
 'el verbo «querer»':['Yo quiero contar las tizas.','Ja chcę policzyć kredy.','licz'],
 'las cosas que gustan':['A mí me gustan los números. También son muchos.','Ja lubię liczby. Ich też jest dużo.','piers'],
 'el verbo «ir»':['Yo voy a la cuesta. A contar.','Ja idę na uliczkę. Liczyć.','wskaz'],
 'los gatitos':['Un escalón, un escaloncito. Ese no sé si cuenta.','Stopień, stopieniek. Nie wiem, czy ten się liczy.','wzrusz'],
 'el sombrero de la eñe':['Año, caña, niña: tres sombreros.','Año, caña, niña: trzy kapelusze.','licz'],
 'la letra que se calla':['Está callada, pero ocupa sitio. Yo la cuento.','Milczy, ale zajmuje miejsce. Ja ją liczę.','licz'],
 'el verbo «levantarse»':['Mi padre se levanta antes que el gallo. Por las palomas.','Mój tata wstaje przed kogutem. Przez gołębie.','piers'],
 'lavar y lavarse':['Mi madre lava y yo me lavo. A veces.','Mama pierze, a ja się myję. Czasami.','smiech'],
 'los verbos que cambian con «yo»':['Hago, pongo, salgo: tres ges.','Hago, pongo, salgo: trzy razy „g”.','licz',{po:4}],
 'las palabras que engañan':['La mano, el día, el problema. Tres mentirosos.','La mano, el día, el problema. Trzy kłamczuchy.','licz'],
 'las órdenes':['En casa hay una orden nueva: «¡Sujeta la escalera!».','W domu jest nowe polecenie: „Trzymaj drabinę!”.','smiech'],
 'las órdenes cortas':['Ven, ten, pon, sal, haz, di. Seis.','Ven, ten, pon, sal, haz, di. Sześć.','licz',{po:4}],
 'la cena de esta noche':['Yo esta tarde voy a contar los escalones otra vez.','Dziś po południu znowu policzę stopnie.','tak'],
 'la puerta del maestro':['Yo contaré los golpes.','Ja policzę stuknięcia.','licz'],
 'las palabras viajeras':['Unas cuatro mil palabras. No las he contado yo.','Jakieś cztery tysiące słów. To nie ja je liczyłem.','nie',{po:5}],
 'los signos del revés':['Uno abre y el otro cierra. Como las ventanas.','Jeden otwiera, a drugi zamyka. Jak okna.','obie',{po:7}],
 'el desayuno de hoy':['Trini ha dicho «galletas». En plural.','Trini powiedziała „ciastka”. W liczbie mnogiej.','licz',{po:7}],
 'la gaviota':['Ha llamado tres veces.','Zawołała trzy razy.','licz'],
 'la cena de ayer':['Yo ayer cené pan con tomate. Una vez.','Ja wczoraj zjadłem chleb z pomidorem. Raz.','licz'],
 'el viento de ayer':['A mi casa también llamó. Se llevó una teja.','Do nas też zapukał. Zabrał jedną dachówkę.','wzrusz',{po:6}],
 'el hipo de ayer':['Yo conté treinta hipos. Veinte eran de Trini.','Ja naliczyłem trzydzieści czknięć. Dwadzieścia było Trini.','licz',{po:7}],
 'los peces':['Una vez, dos veces. Esa también cambia.','Jeden raz, dwa razy. To też się zmienia.','licz'],
 'los gemelos «ir» y «ser»':['Mi viaje fue muy largo. Fui contando barcos.','Moja podróż była bardzo długa. Po drodze liczyłem statki.','piers'],
 'el barro de ayer':['Yo conté las huellas. Cuatro patas.','Ja policzyłem ślady. Cztery łapy.','licz'],
 'las palabras pequeñas':['¿Los escalones? Los cuento todos los días.','A stopnie? Liczę je codziennie.','licz'],
 'a quién se lo da':['Mi padre me da una moneda. Por cubo de agua.','Tata daje mi monetę. Za wiadro wody.','piers'],
 'las cenas de antes':['En Sabadell cenábamos con la radio. Hablaba más que nosotros.','W Sabadell jedliśmy kolację przy radiu. Mówiło więcej niż my.','smiech'],
 'la caracola':['En la fábrica de mi padre llamaba una sirena.','W fabryce mojego taty wołała syrena.','dol',{po:6}],
 'las gallinas de Trini':['Yo antes tenía miedo del ascensor de mi tía.','Ja dawniej bałem się windy u cioci.','piers'],
 'los barquitos':['«Pez», tres letras. «Pececito», ocho.','«Pez»: trzy litery. «Pececito»: osiem.','licz'],
 'la manzana de ayer':['Dejó cuatro pepitas. Las conté.','Zostawiła cztery pestki. Policzyłem je.','licz'],
 'la foto y el álbum':['Antes contaba hasta veinte. Un día conté hasta mil.','Dawniej liczyłem do dwudziestu. Pewnego dnia doliczyłem do tysiąca.','piers',{po:6}],
 'la suerte de hoy':['Yo he tenido hambre dos veces.','Ja już dwa razy byłem głodny.','licz'],
 'los gatitos y los barquitos':['Y doce patitas, si contamos los gatitos.','I dwanaście łapek, jeśli liczyć kotki.','licz'],
 'la banda de los rebeldes':['Vine, vi y conté.','Przyszedłem, zobaczyłem, policzyłem.','alza',{po:5}],
 'lo dicho y lo hecho':['Dieciséis trozos. Ya los he contado.','Szesnaście kawałków. Już je policzyłem.','licz'],
 'la barba de Nico':['Y yo siempre tendré cinco más que Trini.','A ja zawsze będę mieć o pięć więcej niż Trini.','licz'],
 'los ratoncitos':['«Niquitito» tiene nueve letras. Y Nico es uno.','«Niquitito» ma dziewięć liter. A Nico jest jeden.','licz'],
 'los futuros rebeldes':['Yo vendré. Y contaré las sillas.','Ja przyjdę. I policzę krzesła.','alza'],
 'el futuro para adivinar':['Será, será. Suena cada diez minutos.','Pewnie tak. Burczy co dziesięć minut.','licz'],
 'el castillo':['Yo haré la escalera. De doce escalones.','Ja zrobię schody. Dwanaście stopni.','licz',{po:6}],
 'el verbo «sentarse»':['Y yo me siento en la tercera silla. Es la mía.','A ja siadam na trzecim krześle. Jest moje.','piers'],
 'la taza que se cayó':['A mi padre se le ha caído una teja.','Mojemu tacie spadła dachówka.','dol'],
 'las órdenes con «no»':['No subas a la escalera. No bajes tan deprisa.','Nie wchodź na drabinę. Nie schodź tak szybko.','licz',{po:6}],
 'las órdenes para todos':['Contad: uno, dos y tres. Estamos todos.','Liczcie: raz, dwa, trzy. Jesteśmy w komplecie.','licz'],
 'las palabras de juguete':['Diecinueve letras. Me canso solo de contarlas.','Dziewiętnaście liter. Męczę się od samego liczenia.','licz'],
 'una palabra para media frase':['Mi madre trasnocha. Es lo contrario de madrugar.','Moja mama siedzi po nocach. To odwrotność wstawania o świcie.','piers'],
 'una sopa en cinco tiempos':['La de Rosa no se enfría nunca.','Ta od Rosy nigdy nie stygnie.','nie'],
 'los pececitos':['Nueve letras, y todas se escapan.','Dziewięć liter i wszystkie uciekają.','licz',{po:6}],
 'el verbo de los deseos':['Mi madre quiere que llame a la abuela.','Mama chce, żebym zadzwonił do babci.','piers'],
 '«que aproveche»':['Que coman todos. Pero coliflor, no.','Niech wszyscy jedzą. Byle nie kalafior.','nie'],
 'la suerte de Nico':['Ojalá tengamos uvas en septiembre.','Obyśmy we wrześniu mieli winogrona.','alza'],
 'lo que pasará un día':['Cuando me salgan siempre los mismos, dejaré de contar.','Kiedy zawsze wyjdzie mi tyle samo, przestanę liczyć.','tak',{po:7}],
 'los últimos rebeldes':['Ojalá estemos aquí en octubre.','Obyśmy byli tu w październiku.','dol'],
 'la ballena de Nico':['Creo que son dos. Voy a contarlas otra vez.','Chyba są dwie. Policzę jeszcze raz.','licz']};
/* początek, koniec, spadające litery i brawa: dodatkowe warianty do kolejki z escuela-dane.js */
POCZATEK[1].push([['luis','Buenos días. ¿Estamos todos?','Dzień dobry. Są wszyscy?','dlon',.4],['quique','Tres. Y Pepa.','Troje. I Pepa.','licz'],['trini','Pepa también cuenta.','Pepa też się liczy.','piers']]);
POCZATEK[2].push([['luis','¿Ya estáis sentados?','Siedzicie już?','dlon',.4],['quique','El recreo ha durado cuatrocientos pasos.','Przerwa trwała czterysta kroków.','licz'],['luis','Entonces ha sido largo.','To była długa.','smiech']]);
KONIEC[1].push([['luis','Descanso. Hasta que la sombra llegue a la pizarra.','Przerwa. Aż cień dojdzie do tablicy.','wskaz'],['quique','Son unos doscientos pasos.','To jakieś dwieście kroków.','licz']]);
KONIEC[2].push([['luis','Y con esto, hemos terminado.','I na tym koniec.','mach',.4],['quique','Hoy han caído cuatrocientas letras. Más o menos.','Dziś spadło czterysta liter. Mniej więcej.','licz'],['nico','¿Y quién las barre?','A kto je zamiata?','wzrusz'],['luis','El viento, que es muy ordenado.','Wiatr, on lubi porządek.','smiech']]);
SPADA.push([['quique','Cincuenta y dos letras. Se han caído todas.','Pięćdziesiąt dwie litery. Spadły wszystkie.','licz',.3],['luis','Y ninguna se ha hecho daño. Seguimos.','I żadna się nie potłukła. Jedziemy dalej.','tak',.3]],
 [['quique','En mi otra escuela no se caían.','W tamtej szkole nie spadały.','dol',.3],['luis','Allí no hacía falta decirlas en voz alta.','Tam nie trzeba było mówić ich na głos.','dlon',.3]]);
BRAWO.push(['quique','¡Un diez!','Na dziesiątkę!']);
EN_CLASE.quique=['Luego te lo cuento. Ahora hay clase.','Później ci opowiem. Teraz jest lekcja.'];
/* wstawia zdanie Quique do ćwiczenia; woła to escuela-plan.js raz dla każdego */
export function zQuique(it){const q=WTRACA[it.t];if(!q)return it;const [es,pl,g,x={}]=q,l=[['quique',es,pl,g,x.luis?.4:.55]];if(x.luis)l.push(['luis',...x.luis]);it.l=[...it.l];it.l.splice(x.po??it.l.length,0,...l);return it}
