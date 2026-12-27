/* Quest 2: spalony przepis (Paco i Zorro). Babcia nie umiała pisać, więc przepis narysowała; dlatego rysunki zostały, choć litery odeszły.
   Połowa wiedzy jest w piosence, którą zna Paco, a połowa w rękach, które zna Zorro. Między nimi stoi pusta kasa.
   Wszystko dzieje się przy stole, który i tak stoi przed piekarnią: na nim leżą skrawki, na nim Paco robi to, co usłyszy. */
import * as X from './silnik.js';
import {PIEKARNIA} from './questy-dane.js';
import {ZAJECIA} from './zajecia.js';
const PI=Math.PI,KB=.68+PI,sin=Math.sin;
/* punkt na stole przed piekarnią: a – w bok, b – w stronę placu, liczone od środka blatu */
const mesa=(a,b,o={})=>{const [x,z]=PIEKARNIA(1.7+a,4.67+b),[cx,cz]=PIEKARNIA(0,0);return{x,z,y:X.H(cx,cz)+.537+(o.nad||0),...o,nad:0,k:KB+(o.k||0)}};
const pies=(a,b,k=0,o)=>[...PIEKARNIA(1.7+a,4.67+b),KB+k,o];
const PACO=[0,-.70],BOK=[1.18,.10,-PI/2];
const wraca=w=>w.puerta&&!(w.recado==='falso'&&!w.arreglo);
/* skrawki: najpierw rozłożone do obejrzenia, potem odsunięte na brzeg, żeby było gdzie pracować */
const TROZOS=[['trozo1',-.21,-.25,.12],['trozo2',.05,-.21,-.10],['trozo3',-.17,.05,-.15],['trozo4',.09,.07,.20]];
const skrawek=(i,brzeg)=>{const [r,a,b,k]=TROZOS[i];return brzeg?mesa(-.50+i*.145,-.29,{r,id:r+'P',k:k*.6,s:.66,nad:i*.0012}):mesa(a,b,{r,id:r+'P',k,nad:i*.0012})};
const skrawki=()=>TROZOS.map((_,i)=>skrawek(i,1));
/* chleby, które się nie udały, lądują na taborecie obok stołu */
const nieudane=l=>(l||[]).slice(-2).map((t,i)=>mesa(1.0+(i?.05:-.05),-.52,{r:t==='piedra'?'chlebkamien':'panmalo',id:'nieudany'+i,k:i*1.3,nad:-.050+i*.085,s:.8}));

export const RECETA=()=>({id:'receta',kto:'paco',po:['plato'],t:['La receta quemada','Spalony przepis'],wola:['Se me ha quemado algo que no era pan.','Spaliło mi się coś, co nie było chlebem.'],nag:80,et:[
 {c:['Paco tiene un problema. Pregúntale qué se ha quemado.','Paco ma kłopot. Zapytaj, co się spaliło.'],kto:'paco',p:['¿Qué se ha quemado?','Co się spaliło?'],rz0:()=>TROZOS.map((_,i)=>skrawek(i)),r:[
  ['paco','La receta de mi abuela. Estaba detrás de su retrato. Abrí la puerta, entró el viento… y se fue derecha al horno.','Przepis mojej babci. Leżał za jej portretem. Otworzyłem drzwi, wpadł wiatr… i kartka poleciała prosto do pieca.',[
   ['¿Estaba escrita?','Był zapisany?','a'],['¿Queda algo?','Zostało coś?','b'],['El horno tenía hambre.','Piec był głodny.','h']]],
  ['@h','paco','No tiene gracia. Bueno… un poco.','To nie jest śmieszne. No dobrze… trochę jest.','b'],
  ['@a','paco','Escrita, no. Mi abuela no sabía escribir. La dibujó. Por eso los dibujos siguen ahí, y las letras no.','Zapisany nie. Babcia nie umiała pisać, więc go narysowała. Dlatego rysunki zostały, a litery nie.'],
  ['@b','paco','Quedan cuatro trozos. Y pronto es el día del pan: su pan, una vez al año, para todo el pueblo.','Zostały cztery skrawki. A zaraz jest dzień chleba: raz w roku piekę jej chleb dla całej wsi.'],
  ['paco','Están ahí, en la mesa, delante de la panadería. Míralos tú. A mí me tiemblan las manos.','Leżą tam, na stole przed piekarnią. Obejrzyj je. Mnie się trzęsą ręce.',[['Voy a mirar los dibujos.','Obejrzę te rysunki.','>'],['Ahora no puedo.','Teraz nie mogę.','x']]]]},
 {c:['Mira los cuatro trozos quemados en la mesa, delante de la panadería.','Obejrzyj cztery nadpalone skrawki na stole przed piekarnią.'],rz:()=>[
  {...skrawek(0),es:'la jarra',pl:'dzbanek',czyn:'Mira el dibujo',R:.12,wys:.01,n:[[null,'Un saco, una jarra y un puñado de algo blanco. Las tres cosas caen en el mismo cuenco.','Worek, dzbanek i garść czegoś białego. Wszystko trafia do jednej miski.',[['Harina, agua y sal.','Mąka, woda i sól.','>'],['Un saco, una jarra… y nieve.','Worek, dzbanek… i śnieg.','>']],{obraz:1}]]},
  {...skrawek(1),es:'la mano',pl:'ręka',czyn:'Mira el dibujo',R:.12,wys:.01,n:[[null,'Dos manos doblan la masa. Al lado hay rayas: una, dos, tres. El resto está quemado.','Dwie ręce składają ciasto. Obok są kreski: jedna, druga, trzecia. Reszta spłonęła.',[['Las manos doblan la masa.','Ręce składają ciasto.','>'],['Aquí alguien cuenta algo.','Ktoś tu coś liczy.','>']],{obraz:2}]]},
  {...skrawek(2),es:'la luna',pl:'księżyc',czyn:'Mira el dibujo',R:.12,wys:.01,n:[[null,'Un trapo tapa el cuenco. Encima está la luna.','Ściereczka przykrywa miskę. Nad nią świeci księżyc.',[['La masa duerme.','Ciasto śpi.','>'],['Hay que esperar.','Trzeba poczekać.','>']],{obraz:3}]]},
  {...skrawek(3),es:'el horno',pl:'piec',czyn:'Mira el dibujo',R:.12,wys:.01,n:[[null,'Un horno con fuego. Las líneas son distintas, más rápidas. Y en la esquina hay una cola pequeña.','Piec z ogniem. Kreski są inne, szybsze. A w rogu widać mały ogon.',[['Esto lo dibujó otra persona.','To narysował ktoś inny.','>'],['¿Una cola? ¿De quién?','Ogon? Czyj?','>']],{obraz:4}]]}]},
 {c:['Dile a Paco cómo se hace el pan, paso a paso. Él hace lo que oye.','Podyktuj Pacowi, jak zrobić chleb, krok po kroku. Zrobi to, co usłyszy.'],sc:'amasar',h:[7,21]},
 {c:['Al pan de Paco le falta algo. Habla con él.','Chlebowi Paca czegoś brakuje. Porozmawiaj z nim.'],kto:'paco',p:['¿Qué le falta a este pan?','Czego brakuje temu chlebowi?'],rz0:c=>[...skrawki(),mesa(-.05,.14,{r:'hogaza',id:'hogazaP',s:.8}),...nieudane(c.w.zle)],r:[
  ['paco','Huele a domingo, pero le falta algo. Y el último dibujo no es de mi abuela. Ella dibujaba despacio.','Pachnie niedzielą, ale czegoś mu brakuje. A ten ostatni rysunek nie jest babci. Ona rysowała powoli.',[
   ['Hay una cola dibujada en la esquina.','W rogu jest narysowany ogon.','a',{w:{cola:1},dec:1,l:{paco:1}}],['¿Quién más trabajaba aquí?','Kto jeszcze tu pracował?','b',{w:{cola:0},dec:1}],['El pan tiene novia.','Chleb ma narzeczoną.','?']]],
  ['@a','paco','Una cola. Ya. Solo conozco una cola así, y hace años que no entra por mi puerta.','Ogon. No tak. Znam tylko jeden taki ogon i od lat nie przeszedł przez moje drzwi.','c'],
  ['@b','paco','Un niño con la cola muy larga. Mi abuela le daba masa para jugar. Luego creció, y trabajó conmigo.','Chłopiec z bardzo długim ogonem. Babcia dawała mu ciasto do zabawy. Potem dorósł i pracował ze mną.'],
  ['@c','paco','Un día faltó dinero en la caja. Al día siguiente, El Zorro se fue. Nadie dijo nada. Yo tampoco.','Pewnego dnia w kasie zabrakło pieniędzy. Nazajutrz Zorro odszedł. Nikt nic nie powiedział. Ja też nie.'],
  ['paco','Él sabe la mitad que falta. Pregúntale tú. Yo no hablo con él.','On zna brakującą połowę. Zapytaj go. Ja z nim nie rozmawiam.',[['Le pregunto yo.','Ja go zapytam.','>'],['Ahora no puedo.','Teraz nie mogę.','x']]]]},
 {c:['Busca a El Zorro y pregúntale por el dibujo de la cola.','Znajdź Zorra i zapytaj go o rysunek z ogonem.'],kto:'ladron',p:['¿Este dibujo es tuyo?','To twój rysunek?'],rz0:c=>[...skrawki(),...nieudane(c.w.zle)],r:[
  ['ladron','¿De dónde sale eso? … Sí, es mío. Yo tenía siete años. La abuela de Paco me sentaba en la mesa y me daba un trozo de masa.','Skąd to się wzięło? … Tak, mój. Miałem siedem lat. Babcia Paca sadzała mnie na stole i dawała mi kawałek ciasta.',[
   ['¿Por qué te fuiste?','Dlaczego odszedłeś?','a'],['Paco no sabe terminar el pan.','Paco nie umie dokończyć chleba.','c'],['¿Robaste tú el dinero?','To ty ukradłeś te pieniądze?','b',{l:{ladron:-1}}]],{obraz:4}],
  ['@b','ladron','No. Pero nadie me lo preguntó nunca. Eso es lo peor.','Nie. Ale nikt nigdy mnie o to nie zapytał. To jest najgorsze.','c'],
  ['@a','ladron','Faltó dinero en la caja. Paco no me acusó. Solo contó las monedas otra vez, delante de mí, sin mirarme.','W kasie zabrakło pieniędzy. Paco mnie nie oskarżył. Tylko przeliczył monety jeszcze raz, przy mnie, i ani razu na mnie nie spojrzał.'],
  ['@c','ladron','La receta tiene dos mitades. A Paco le cantó cuánto hay que doblar. A mí me enseñó cómo. «Es para los dos», decía.','Ten przepis ma dwie połowy. Pacowi zaśpiewała, ile razy składać ciasto. Mnie pokazała jak. Mówiła: „To dla was obu”.'],
  ['ladron','Dile esto a Paco: nos la dio a los dos, y yo no toqué esa caja.','Powiedz Pacowi tak: dała go nam obu, a ja tej kasy nie ruszyłem.',[['Se lo digo.','Powiem mu.','>'],['Mejor díselo tú.','Lepiej sam mu powiedz.','d']]],
  ['@d','ladron','Llevo años delante de esa puerta. Ya ves lo bien que me sale.','Od lat staję przed tymi drzwiami. Widzisz, jak świetnie mi idzie.','>']]},
 {c:['Vuelve con Paco y dale el recado de El Zorro. Tú eliges las palabras.','Wróć do Paca i przekaż mu, co powiedział Zorro. Słowa wybierasz Ty.'],kto:'paco',p:['Traigo un recado de El Zorro.','Mam wiadomość od Zorra.'],rz0:c=>[...skrawki(),...nieudane(c.w.zle)],r:[
  ['paco','¿De El Zorro? … Habla.','Od Zorra? … Mów.',[
   ['Dice que os la dio a los dos y que no tocó la caja.','Mówi, że dała go wam obu i że nie ruszył kasy.','a',{w:{recado:'fiel'},dec:1,l:{ladron:1}},'Dice que tu abuela os la dio a los dos y que él nunca tocó esa caja.'],
   ['Dice que quiere hacer pan contigo otra vez.','Mówi, że chce znowu piec z tobą chleb.','b',{w:{recado:'suave'},dec:1,l:{paco:1}},'Dice que le gustaría volver a hacer pan contigo.'],
   ['Dice que lo siente mucho.','Mówi, że bardzo przeprasza.','f',{w:{recado:'falso'},dec:1}]]],
  ['@a','paco','A los dos… Eso es verdad. Pero la caja estaba vacía. Entonces, ¿quién fue?','Nam obu… To prawda. Ale kasa była pusta. To kto to zrobił?','r'],
  ['@b','paco','¿Eso ha dicho? … Yo también quiero. Pero en medio hay una caja vacía.','Tak powiedział? … Ja też chcę. Ale między nami stoi pusta kasa.','r'],
  ['@f','paco','¿Lo siente? Entonces fue él. Lo sabía. No… no lo sabía. Lo pensaba.','Przeprasza? Czyli to on. Wiedziałem. Nie… nie wiedziałem. Tak myślałem.'],
  ['@r','paco','Fue el año del reloj. Mi padre volvió de la ciudad con uno de oro. Mal año para todos.','To był rok zegarka. Ojciec wrócił z miasta ze złotym. Zły rok dla wszystkich.',[
   ['¿Cuánto costó ese reloj?','Ile kosztował ten zegarek?','i',{w:{reloj:'si'},dec:1}],['Olvida el dinero. Primero, el pan.','Zapomnij o pieniądzach. Najpierw chleb.','o',{w:{reloj:'no'},dec:1}],['El reloj es un pan con números.','Zegarek to chleb z cyframi.','?']]],
  ['@o','paco','Sí. Primero, el pan. Siempre primero el pan… y así nunca hablamos de nada.','Tak. Najpierw chleb. Zawsze najpierw chleb… i tak nigdy o niczym nie rozmawiamy.','s'],
  ['@i','paco','Pues… lo mismo que faltaba en la caja. Lo mismo. Moneda por moneda.','No… tyle, ile brakowało w kasie. Dokładnie tyle. Co do monety.'],
  ['paco','Conté el dinero delante de quien no era. Y luego me callé.','Liczyłem pieniądze przy niewłaściwej osobie. A potem milczałem.'],
  ['@s','paco','Mi mitad es una canción: «Una para el viento, dos para la sal, tres para la mano que lo va a cortar». Nunca supe qué cuenta.','Moja połowa to piosenka: „Raz dla wiatru, dwa dla soli, trzy dla ręki, co go pokroi”. Nigdy nie wiedziałem, co ona liczy.',[['Cuenta las veces que se dobla la masa.','Liczy, ile razy składa się ciasto.','v'],['Cuenta los gatos.','Liczy koty.','g']]],
  ['@g','paco','¿Una, dos y tres gatos? No… Espera. Las rayas del dibujo. ¡Cuenta cuántas veces se dobla la masa!','Raz, dwa, trzy koty? Nie… Czekaj. Kreski na rysunku. Ona liczy, ile razy złożyć ciasto!','t'],
  ['@v','paco','Las rayas del dibujo… ¡Claro! Una, dos y tres.','Kreski na rysunku… No jasne! Raz, dwa i trzy.'],
  ['@t','paco','Pero yo solo sé contar. Cómo se dobla, lo sabe él.','Tylko że ja umiem jedynie liczyć. Jak się je składa, wie on.',[['Voy a buscarlo.','Pójdę po niego.','>'],['Ahora no puedo.','Teraz nie mogę.','x']]]]},
 {c:['Paco sabe la canción. El Zorro sabe doblar la masa. Habla con El Zorro.','Paco zna piosenkę, a Zorro umie składać ciasto. Porozmawiaj z Zorrem.'],kto:'ladron',p:['Paco te necesita. Ven a la panadería.','Paco cię potrzebuje. Chodź do piekarni.'],rz0:c=>[...skrawki(),...nieudane(c.w.zle)],r:c=>[
  ...(c.w.recado==='falso'?[
   ['ladron','Paco cree que le he pedido perdón. ¿Perdón por qué? ¿Qué le has dicho?','Paco myśli, że go przeprosiłem. Za co? Co od ciebie usłyszał?',[
    ['Esas palabras no eran tuyas. Eran mías.','To nie były twoje słowa, tylko moje.','m',{w:{arreglo:1},dec:1,l:{ladron:1}}],['Paco no entendió bien.','Paco źle zrozumiał.','n',{w:{arreglo:0},dec:1,l:{ladron:-1}}]]],
   ['@m','ladron','Gracias por decirlo. Tengo pocas palabras. Por eso las cuento.','Dzięki, że to mówisz. Mam mało słów, więc je liczę.','v'],
   ['@n','ladron','Ya. Paco siempre entiende mal. Qué casualidad.','No tak. Paco zawsze źle rozumie. Co za przypadek.']]:[]),
  ...(c.w.reloj==='si'?[['@v','ladron','¿Paco sabe lo del reloj? Yo lo supe siempre. Vi a su padre con la caja. Me callé, porque era su padre.','Paco wie o zegarku? Ja wiedziałem od początku. Widziałem jego ojca przy kasie. Milczałem, bo to był jego ojciec.']]:[
   ['@v','ladron','Yo sé quién vació la caja. Fue su padre. Y Paco no lo sabe.','Ja wiem, kto opróżnił kasę. Jego ojciec. A Paco nie ma pojęcia.',[['Díselo tú. Tiene que saberlo.','Powiedz mu. Powinien wiedzieć.','k',{w:{padre:'si'},dec:1}],['Hoy no se lo digas.','Dzisiaj mu tego nie mów.','l',{w:{padre:'no'},dec:1}]]],
   ['@k','ladron','Se lo diré. Después del pan, no antes.','Powiem mu. Ale po chlebie, nie wcześniej.','p'],
   ['@l','ladron','Otro secreto. Ya tengo una colección.','Kolejna tajemnica. Mam już całą kolekcję.']]),
  ['@p','ladron','¿Y por dónde entro? ¿Por la ventana, como dicen?','A którędy mam wejść? Oknem, jak o mnie mówią?',[['Por la puerta, como todos.','Drzwiami, jak wszyscy.','a',{sn:'nie',w:{puerta:1},dec:1,l:{ladron:1}}],['Por detrás, para que no te vean.','Od tyłu, żeby nikt cię nie widział.','b',{w:{puerta:0},dec:1,l:{ladron:-1}}],['Por la sopa.','Przez zupę.','?']]],
  ['@a','ladron','Por la puerta… Hace años que no toco esa llave. Vamos.','Drzwiami… Od lat nie miałem w ręku tego klucza. Chodźmy.','>'],
  ['@b','ladron','Claro. Por detrás. Como siempre.','Jasne. Od tyłu. Jak zawsze.','>']]},
 {c:['Paco canta y El Zorro dobla. Di la canción en orden, delante de la panadería.','Paco śpiewa, Zorro składa ciasto. Powiedz słowa piosenki po kolei, przed piekarnią.'],sc:'doblar',h:[9,21]},
 {c:c=>c.dz>(c.z.dzE??-1)?['Hoy es el día del pan. Ve a la panadería.','Dziś jest dzień chleba. Idź do piekarni.']:['Mañana es el día del pan. Ve a la panadería después de las diez.','Jutro jest dzień chleba. Przyjdź do piekarni po dziesiątej.'],h:[10,14],jutro:1,scena:[...PIEKARNIA(1.6,6.3),3.6],
  npc:()=>({paco:pies(...PACO),ladron:pies(...BOK),rosa:pies(-.95,1.25,PI),nico:pies(.85,1.45,PI),luis:pies(-1.95,1.75,PI-.4)}),rz0:c=>[mesa(-.05,.06,{r:'hogaza',id:'hogazaP'}),...drzwi(c)],r:c=>[
  [null,'Huele a pan en toda la plaza. Paco tiene el cuchillo en la mano y no corta.','Cały plac pachnie chlebem. Paco trzyma nóż i nie kroi.'],
  c.w.recado==='falso'&&!c.w.arreglo?['rosa','Es su pan. Y nadie cantaba como tu abuela. Nadie más.','To jej chleb. I nikt nie śpiewał tak jak twoja babcia. Nikt inny.']:['rosa','Es su pan. Alguien cantaba esa canción en mi cocina, los domingos. No era tu abuela.','To jej chleb. Ktoś śpiewał tę piosenkę u mnie w kuchni, w niedziele. I nie była to twoja babcia.'],
  ['paco','¿Quién corta el primer trozo?','Kto ukroi pierwszy kawałek?',[
   ['Tú, Paco. Es tu casa.','Ty, Paco. To twój dom.','p',{w:{pan:'paco'},dec:1,l:{paco:1}}],['El Zorro. Son sus manos.','Zorro. To dzieło jego rąk.','z',{w:{pan:'zorro'},dec:1,l:{ladron:2}}],['Los dos juntos.','Obaj razem.','d',{w:{pan:'dos'},dec:1,l:{paco:1,ladron:1}}]]],
  ['@p',null,'Paco corta el pan. El Zorro mira desde la esquina de la mesa y es el primero en aplaudir.','Paco kroi chleb. Zorro patrzy z rogu stołu i pierwszy zaczyna klaskać.','e'],
  ['@z',null,'El Zorro corta trozos iguales. Paco los cuenta. Esta vez cuenta pan, no monedas.','Zorro kroi równe kawałki. Paco je liczy. Tym razem liczy chleb, a nie monety.','e'],
  ['@d',null,'Un cuchillo y dos manos. El primer trozo sale torcido. Nico dice que es el mejor.','Jeden nóż i dwie ręce. Pierwszy kawałek wychodzi krzywy. Nico mówi, że jest najlepszy.'],
  ['@e','paco','Este trozo no es de nadie. Lo dejo aquí, por si acaso.','Ten kawałek jest niczyj. Zostawię go tutaj, na wszelki wypadek.'],
  c.w.piedra&&['nico','¿Y el pan de piedra? ¿Me lo puedo quedar?','A ten kamienny chleb? Mogę go sobie wziąć?'],
  c.w.piedra&&['paco','No. Ese ya tiene trabajo: sujeta la puerta.','Nie. Ten ma już pracę: przytrzymuje drzwi.'],
  [null,'Todos comen de pie, alrededor de la mesa. Por un rato, nadie busca palabras.','Wszyscy jedzą na stojąco wokół stołu. Przez chwilę nikt nie szuka słów.','>']]},
 {c:['Habla con Paco. Se ha acordado de algo.','Paco coś sobie przypomniał. Porozmawiaj z nim.'],kto:'paco',p:['¿Estás contento, Paco?','Cieszysz się, Paco?'],npc:()=>({paco:pies(...PACO),ladron:pies(...BOK)}),rz0:c=>poChlebie(c),r:[
  ['paco','Mucho. Pero el olor me ha traído otra cosa. Aquella noche, el horno estaba encendido. Y lo apagué.','Bardzo. Tylko że ten zapach przyniósł mi coś jeszcze. Tamtej nocy piec się palił. A ja go zgasiłem.',[
   ['¿Por qué lo apagaste?','Dlaczego go zgasiłeś?','a'],['No tienes que contarlo.','Nie musisz o tym mówić.','b',{l:{paco:1}}]]],
  ['@a','paco','Para que no se viera la luz. No me preguntes quién tenía que verla. No lo sé. O sí.','Żeby nie było widać światła. Nie pytaj, kto miał je zobaczyć. Nie wiem. Albo wiem.','>'],
  ['@b','paco','Gracias. Pero alguien tendrá que contarlo un día.','Dziękuję. Ale ktoś będzie musiał kiedyś o tym opowiedzieć.','>']]}],
 kon:c=>[wraca(c.w)?['Algunas mañanas, El Zorro entra en la panadería por la puerta. Uno canta y el otro dobla la masa.','W niektóre poranki Zorro wchodzi do piekarni drzwiami. Jeden śpiewa, a drugi składa ciasto.']:['Algunas mañanas, El Zorro mira la panadería desde la fuente. No entra. Paco lo ve y no dice nada.','W niektóre poranki Zorro patrzy na piekarnię od strony fontanny. Nie wchodzi. Paco to widzi i milczy.'],
  c.w.reloj==='si'?['Paco ha guardado el reloj de su padre en la caja vacía.','Paco schował zegarek ojca do pustej kasy.']:c.w.padre==='si'?['El Zorro le contó a Paco lo de la caja. Hablaron hasta la noche.','Zorro opowiedział Pacowi o kasie. Rozmawiali do nocy.']:['Tú sabes quién vació la caja. Paco todavía no.','Ty wiesz, kto opróżnił kasę. Paco jeszcze nie.']],
 zez:()=>({h:'3:00',kto:'Paco',es:'Apagué el horno para que no se viera la luz.',pl:'Zgasiłem piec, żeby nie było widać światła.'}),
 karta:c=>c.w.recado==='falso'&&!c.w.arreglo?{es:'Nadie más cantaba en el pueblo.',pl:'Nikt inny we wsi nie śpiewał.',pr:0}:{es:'Cantaba la canción del pan.',pl:'Śpiewała piosenkę o chlebie.',pr:1},
 plotka:c=>c.w.recado==='falso'?{kto:'luis',es:'Dicen que El Zorro le pidió perdón a Paco. ¿Es verdad?',pl:'Podobno Zorro przeprosił Paca. To prawda?',tak:['No. Esas palabras eran mías.','Nie. Te słowa były moje.',['Una coma cambia una frase. Una disculpa inventada cambia a una persona.','Przecinek zmienia zdanie. Zmyślone przeprosiny zmieniają człowieka.']],brnie:['Sí, lo dijo él.','Tak, sam to powiedział.',['Qué raro. El Zorro nunca pide nada. Ni perdón.','Dziwne. Zorro nigdy o nic nie prosi. Nawet o wybaczenie.']]}:null,
 slad:c=>drzwi(c),
 stoi:c=>{const d=c.dz-c.z.dz;if(d<1||d%3!==1)return null;return wraca(c.w)?{paco:pies(...PACO,0,{h:[9.4,11.2],zaj:ZAJECIA.paco[0]}),ladron:pies(...BOK,{h:[9.4,11.2]})}:{ladron:[1.5,3.1,.4,{h:[9.6,11]}]}},
 potem:c=>({paco:c.w.piedra&&c.dz%2?['Tu primer pan sujeta la puerta. Es el pan más útil de esta casa.','Twój pierwszy chleb przytrzymuje drzwi. To najbardziej przydatny chleb w tym domu.']:['Una para el viento… Ahora me despierto cantando.','Raz dla wiatru… Teraz budzę się ze śpiewem.'],ladron:wraca(c.w)?['Entré por la puerta. La puerta no se enfadó.','Wszedłem drzwiami. Drzwi się nie obraziły.']:['Desde la fuente, el pan huele igual.','Od strony fontanny chleb pachnie tak samo.']})});
/* kamienny chleb dostaje pracę: przytrzymuje drzwi piekarni */
function drzwi(c){if(!c.w.piedra)return[];const [x,z]=PIEKARNIA(-1.30,3.50),[cx,cz]=PIEKARNIA(0,0);return[{r:'chlebkamien',id:'nieudany0',x,z,y:X.H(cx,cz)+.158,k:.4,s:.9}]}
function poChlebie(c){return[mesa(-.05,.06,{r:'hogaza2',id:'hogazaP',k:1.2}),mesa(-.20,.31,{r:'rebanada',id:'rebanadaP',k:.4}),...drzwi(c)]}

/* ręce Zorra: podkłada dłonie pod ciasto, podnosi brzeg i zakłada go na środek */
const DOBLAR={v:['doblar','składać'],zd:['El Zorro está doblando la masa.','Zorro składa ciasto.'],k:[0,.62,.70],rz:{},
 r(t,u){const f=t*.42%1,s=f<.7?sin(f/.7*PI):0,z=.56+.15*(f<.35?0:f<.7?(f-.35)/.35:1-(f-.7)/.3);u.chwyt(1,.15,.63+.11*s,z);u.chwyt(2,-.15,.63+.11*s,z);return{l:-1,p:-1,poch:.02+.03*s}}};
const slo=(l,k)=>l.find(o=>o[0]===k);

export const SC_RECETA={
/* Paco robi dosłownie to, co usłyszy. Miska pamięta, co do niej trafiło; zły chleb też jest chlebem, tylko trafia na taboret. */
amasar(E,h){
  const V=[['echa','echa','wsyp albo wlej',['pon','añade','mete en el cuenco'],['echar','wsypać, wlać']],['amasa','amasa','ugnieć',['trabaja'],['amasar','ugniatać']],['tapa','tapa','przykryj',['cubre'],['tapar','przykryć']],['mete','mete','włóż do pieca',['hornea'],['meter en el horno','włożyć do pieca']]],
    CO=[['h','la harina','mąkę'],['a','el agua','wodę'],['s','la sal','sól'],['m','la masa','ciasto',['el pan'],['la masa','ciasto']]].map(o=>o[4]?o:[...o,[],[o[1],{h:'mąka',a:'woda',s:'sól'}[o[0]]]]),
    m=()=>({h:0,a:0,s:0,am:0,ta:0,z:[],...E.c(h).m}),P={h:0,a:0,s:0,am:0,ta:0};
  const nic=(es,pl)=>({es,pl}),zm=(d,es,pl)=>{E.zmien(h,d);return{es,pl}};
  function echa(co,s){const jest=s.am;if(s.ta)return nic('La masa está durmiendo. No le echo nada encima.','Ciasto śpi. Niczego na nie nie sypię.');
    const n=s[co]+1,d={[co]:n,am:0};if(co==='h')return s.a>=n?zm(d,s.a>n?'Echo más harina. Todavía parece una sopa.':'Echo la harina. Ya parece una masa.',s.a>n?'Dosypuję mąki. Dalej wygląda jak zupa.':'Wsypuję mąkę. To już przypomina ciasto.'):n>1?zm(d,'Echo más harina. Esto parece cemento.','Dosypuję mąki. To wygląda jak cement.'):zm(d,'Echo la harina. Nieva en el cuenco.','Wsypuję mąkę. W misce pada śnieg.');
    if(co==='a')return n>s.h?zm(d,s.h?'Echo más agua. Ahora es una sopa.':'Echo el agua. Un cuenco de agua, muy bonito.',s.h?'Dolewam wody. Teraz to zupa.':'Wlewam wodę. Miska wody, bardzo ładna.'):zm(d,'Echo el agua. Ya parece una masa.','Wlewam wodę. To już przypomina ciasto.');
    return n>1?zm(d,'Echo más sal. Esto ya es el mar.','Dosypuję soli. To już jest morze.'):zm(d,jest?'Echo la sal sobre la masa. Hay que amasar otra vez.':'Echo la sal. Un puñado, como en el dibujo.',jest?'Sypię sól na ciasto. Trzeba je znowu ugnieść.':'Wsypuję sól. Jedną garść, jak na rysunku.')}
  function zrob([v,co]){const s=m(),masa=s.h&&s.a;E.G.poznaj(...(slo(CO,co)[4]),null,true);
    if(v==='echa'){if(co==='m')return nic('¿Echo la masa? ¿Adónde? Aquí está muy bien.','Wrzucić ciasto? Dokąd? Tu mu dobrze.');return echa(co,s)}
    if(v==='amasa'){if(s.ta)return nic('No. Está durmiendo. Yo no despierto a nadie.','Nie. Ono śpi. Ja nikogo nie budzę.');
      if(!masa)return s.h?nic('Amaso la harina. Ya la tengo hasta en las orejas.','Ugniatam mąkę. Mam ją już nawet w uszach.'):s.a?nic('Amaso el agua. Se me escapa.','Ugniatam wodę. Ucieka mi.'):nic('Amaso el aire. Es muy ligero.','Ugniatam powietrze. Jest bardzo lekkie.');
      if(s.a>s.h)return nic('Amaso la sopa. Pide más harina.','Ugniatam zupę. Prosi o więcej mąki.');if(s.h>s.a)return nic('Está muy dura. Pide más agua.','Jest bardzo twarde. Prosi o więcej wody.');
      return s.am?nic('Sigo amasando. Mis manos ya la conocen.','Ugniatam dalej. Moje ręce już je znają.'):zm({am:1},'Amaso la masa. Uf… Ya se pone suave.','Ugniatam ciasto. Uff… Robi się gładkie.')}
    if(v==='tapa'){if(!masa&&!s.h&&!s.a&&!s.s)return nic('Tapo un cuenco vacío. Que duerma también.','Przykrywam pustą miskę. Niech też sobie pośpi.');if(!masa)return nic('La tapo. Pero esto todavía no es una masa.','Przykrywam. Tylko że to jeszcze nie jest ciasto.');
      return s.ta?nic('Ya está tapada. ¿Otro trapo? No tiene tanto frío.','Już jest przykryte. Druga ściereczka? Aż tak mu nie zimno.'):zm({ta:1},s.am?'Tapo la masa. Duerme… y mientras duerme, crece.':'La tapo. Pero nadie la ha amasado. Duerme mal.',s.am?'Przykrywam ciasto. Śpi… a kiedy śpi, rośnie.':'Przykrywam. Ale nikt go nie ugniótł. Źle śpi.')}
    if(co==='h'&&!masa)return nic('Meto la harina en el horno. Ahora es harina negra.','Wkładam mąkę do pieca. Teraz to czarna mąka.');if(co==='a'&&!masa)return nic('Meto el agua en el horno. El fuego dice que no.','Wkładam wodę do pieca. Ogień się nie zgadza.');if(co==='s'&&!masa)return nic('Meto la sal en el horno. No crece. Nunca crece.','Wkładam sól do pieca. Nie rośnie. Nigdy nie rośnie.');
    if(!masa)return nic('Meto un cuenco vacío en el horno. Sale un cuenco caliente.','Wkładam pustą miskę do pieca. Wychodzi gorąca miska.');
    const zle=(t,es,pl)=>zm({...P,z:[...s.z,t]},es+' Otra vez. Dime.',pl+' Jeszcze raz. Mów.');
    if(s.a>s.h)return zle('sopa','Sale una galleta muy triste.','Wychodzi bardzo smutne ciastko.');
    if(!s.am)return zle('cruda','Por fuera es pan. Por dentro, todavía es harina.','Z wierzchu chleb. W środku wciąż mąka.');if(!s.ta)return zle('piedra','Sale una piedra. Toc, toc. Nadie abre.','Wychodzi kamień. Puk, puk. Nikt nie otwiera.');
    if(!s.s)return zle('sosa','Huele bien y no sabe a nada.','Pachnie ładnie, a nie smakuje niczym.');if(s.s>1)return zle('salada','Sabe a mar. A mucho mar.','Smakuje morzem. Całym morzem.');
    return{es:'Pan. Es pan. Huele a domingo… pero no es el suyo.',pl:'Chleb. To jest chleb. Pachnie niedzielą… ale to nie jej chleb.',odp:['Lo hemos hecho.','Udało nam się.'],koniec:1,w:{fallos:s.z.length,piedra:s.z.includes('piedra')?1:0,zle:s.z.slice(-2)}}}
  const podp=()=>{const l=[];if(E.moja(0))l.push(['Primero, las tres cosas caen en el cuenco. Después trabajan las manos.','Najpierw trzy rzeczy wpadają do miski. Potem pracują ręce.']);if(E.moja(1))l.push(['Luego están el trapo y la luna. El horno es el último dibujo.','Dalej są ściereczka i księżyc. Piec to ostatni rysunek.']);return[l.map(x=>x[0]).join(' '),l.map(x=>x[1]).join(' ')]};
  const start=()=>E.rozkaz(h,E.stan(h.id).e,{kto:'paco',es:'Ya conoces los dibujos mejor que yo. Dime qué hago. Yo hago lo que oigo.',pl:'Znasz te rysunki lepiej niż ja. Mów, co mam robić. Zrobię to, co usłyszę.',czesci:[V,CO],dopytaj:[['¿Y qué hago con eso?','A co mam z tym zrobić?'],['¿Qué?','Co?']],zrob});
  return{rek(){const s=m(),r=[...skrawki(),...nieudane(s.z)],masa=s.h&&s.a;r.push(mesa(-.12,.16,{id:'miskaP',r:s.ta?'trapo':s.am?'miska0':masa?s.a>s.h?'miska3':'miska1':s.h?'miska2':s.a?'miska3':'miska0'}));return r},
    npc:()=>({paco:pies(...PACO,0,m().am&&!m().ta?{zaj:ZAJECIA.paco[0]}:undefined)}),
    opcje:id=>id==='paco'?[[['¿Hacemos el pan?','Robimy chleb?'],start],[['¿Cómo eran los dibujos?','Co było na rysunkach?'],()=>{const [es,pl]=podp();E.G.mow('paco',es+(E.c(h).sam?'':' El resto lo sabe la otra persona.'),pl,[{es:'Gracias, Paco.',pl:'Dziękuję, Paco.',f(){}}],{hist:1})}]]:[],miejsce:()=>PIEKARNIA(1.7,5.6),start}},
/* Zorro składa ciasto tyle razy, ile każe piosenka. Paco śpiewa cicho, więc słowa musi powtórzyć gracz. */
doblar(E,h){
  const ILE=[['1','una','raz'],['2','dos','dwa razy'],['3','tres','trzy razy']],KTO=[['v','para el viento','dla wiatru',['el viento'],['el viento','wiatr']],['s','para la sal','dla soli',['la sal'],['la sal','sól']],['m','para la mano','dla ręki',['la mano','la mano que lo va a cortar'],['la mano','ręka']]],
    n=()=>E.c(h).m.n||0,OK=[['1','v'],['2','s'],['3','m']];
  const spiewa=()=>{const l=[];if(E.moja(0))l.push(['«Una para el viento…','„Raz dla wiatru…']);l.push(['dos para la sal','dwa dla soli']);if(E.moja(1))l.push(['tres para la mano que lo va a cortar…»','trzy dla ręki, co go pokroi…”']);
    let es=l.map(x=>x[0]).join(', ').replace('…,',','),pl=l.map(x=>x[1]).join(', ').replace('…,',',');if(es[0]!=='«'){es='«…'+es;pl='„…'+pl}if(!es.endsWith('»')){es+='…»';pl+='…”'}E.G.mow('paco',es,pl,[{es:'Gracias, Paco.',pl:'Dziękuję, Paco.',f(){}}],{hist:1})};
  const start=()=>E.rozkaz(h,E.stan(h.id).e,{kto:'ladron',es:'Yo doblo. Pero di tú la canción: Paco canta tan bajo que no la oigo.',pl:'Ja składam. Ale słowa mów ty, bo Paco śpiewa tak cicho, że nic nie słyszę.',czesci:[ILE,KTO],dopytaj:[['¿Cuántas?','Ile razy?'],['¿Para quién?','Dla kogo?']],
    zrob([ile,kto]){const i=n(),[a,b]=OK[i];E.G.poznaj(...slo(KTO,kto)[4],null,true);
      if(ile===a&&kto===b){E.zmien(h,{n:i+1});return[{es:'Una para el viento. La masa respira.',pl:'Raz dla wiatru. Ciasto oddycha.'},{es:'Una, dos. Para la sal. Ya no se pega.',pl:'Raz, dwa. Dla soli. Już się nie klei.'},{es:'Una, dos y tres. Para la mano. Ahora, el trapo y la luna. Y mañana, al horno.',pl:'Raz, dwa i trzy. Dla ręki. Teraz ściereczka i księżyc. A jutro do pieca.',odp:['Hasta mañana.','Do jutra.'],koniec:1}][i]}
      const j=OK.findIndex(o=>o[0]===ile&&o[1]===kto);if(j>=0)return j<i?{es:'Eso ya está. ¿Qué viene después?',pl:'To już zrobione. Co jest dalej?'}:{es:'Todavía no. Antes viene otra cosa.',pl:'Jeszcze nie. Wcześniej jest coś innego.'};
      if(kto==='v')return{es:'Si doblo tantas, el viento no entra. No era así.',pl:'Jeśli złożę tyle razy, wiatr nie wejdzie do środka. To nie tak szło.'};if(kto==='s')return{es:'Así la sal se queda en una esquina. No era así.',pl:'Wtedy sól zostanie w jednym rogu. To nie tak szło.'};
      return{es:'Así la mano corta aire. No era así.',pl:'Wtedy ręka pokroi powietrze. To nie tak szło.'}}});
  return{rek:()=>[...skrawki(),mesa(0,-.05,{r:'masa'+n(),id:'masaP',k:.3}),...nieudane(E.c(h).w.zle)],npc:()=>({ladron:pies(0,-.80,0,{zaj:DOBLAR}),paco:pies(...BOK)}),
    opcje:id=>id==='ladron'?[[['¿Doblamos la masa?','Składamy ciasto?'],start]]:id==='paco'?[[['¿Cómo era la canción?','Jak szła ta piosenka?'],spiewa]]:[],miejsce:()=>PIEKARNIA(1.7,5.6),start}}
};
