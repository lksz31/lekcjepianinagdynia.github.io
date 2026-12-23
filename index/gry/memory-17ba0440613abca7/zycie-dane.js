/* Codzienność w świecie: ogród, kopalnia, rozbudowa domu i dramy w miasteczku. */
/* rośliny: po hiszpańsku, po polsku, obrazek, cena nasion, cena sprzedaży, minuty wzrostu bez podlewania, od poziomu */
window.SWIAT_ROSLINY=[
 ['la zanahoria','marchewka','🥕',3,7,2,1],['la patata','ziemniak','🥔',5,12,4,1],['el girasol','słonecznik','🌻',6,16,4,1],['la fresa','truskawka','🍓',8,18,5,1],
 ['el tomate','pomidor','🍅',8,20,6,2],['el tulipán','tulipan','🌷',9,24,6,2],['el maíz','kukurydza','🌽',10,27,9,3],['la rosa','róża','🌹',12,30,8,3],
 ['la guindilla','ostra papryczka','🌶️',14,38,11,4],['la berenjena','bakłażan','🍆',18,48,13,5],['la sandía','arbuz','🍉',25,66,16,6],['la calabaza','dynia','🎃',30,80,20,7]];
/* znaleziska z kopalni: po hiszpańsku, po polsku, obrazek albo kolor, cena, od piętra, jak często */
window.SWIAT_SKARBY=[
 ['la piedra','kamień','#a9a29a',1,1,0],['el carbón','węgiel','#2f3138',4,1,5],['el cobre','miedź','#d9793a',6,1,6],['el hueso','kość','🦴',5,1,2],['la seta','grzyb','🍄',4,1,2],
 ['el hierro','żelazo','#b9c6d6',10,4,6],['el fósil','skamielina','🐚',16,4,2],['la amatista','ametyst','#a06bea',18,5,3],['la plata','srebro','#eef3fa',15,7,4],['la vasija','stary dzban','🏺',22,7,2],
 ['el oro','złoto','#f6c64e',24,10,5],['la esmeralda','szmaragd','#3fc47a',32,11,3],['el rubí','rubin','#e5405c',42,14,3],['el diamante','diament','#a9ecff',65,17,2]];
/* drobne potworki: po hiszpańsku, po polsku, obrazek (pusty: galaretka), życie, szybkość, od piętra, czy lata */
window.SWIAT_STWORKI=[
 ['la gelatina','galaretka','',2,1.5,1,0],['el murciélago','nietoperz','🦇',2,2.5,2,1],['la rata','szczur','🐀',3,2.5,3,0],['la araña','pająk','🕷️',4,2.2,6,0],['el escorpión','skorpion','🦂',5,2,10,0],['el fantasma','duch','👻',6,1.9,14,1]];
/* narzędzia: co kosztuje każdy następny stopień */
window.SWIAT_NARZEDZIA={pik:['el pico','kilof',[['el cobre',5,30],['el hierro',5,80],['el oro',4,160]]],miecz:['la espada','miecz',[['el cobre',4,30],['el hierro',5,80],['la esmeralda',2,160]]]};
/* rozbudowa: id, po hiszpańsku, po polsku, obrazek, monety, materiały, czy potrzebny gotowy dom, co daje */
window.SWIAT_ROZBUDOWA=[
 ['studnia','el pozo','studnia','⛲',30,[['la piedra',10]],0,'Podlewanie działa dwa razy dłużej.'],
 ['piwnica','el sótano','piwnica','🛢️',60,[['la piedra',20],['el carbón',3]],1,'W beczkach zrobisz przetwory warte ponad dwa razy więcej, w gablocie staną znaleziska, a tunel prowadzi prosto do kopalni.'],
 ['szklarnia','el invernadero','szklarnia','🌿',90,[['el cobre',6],['el hierro',4]],0,'Wszystko w ogrodzie rośnie o połowę szybciej.'],
 ['strych','el desván','strych','🛏️',80,[['el hierro',5],['el carbón',5]],1,'Łóżko przywraca wszystkie serca, a na półkach stoją pamiątki od mieszkańców miasteczka.']];
/* miasteczko Villaluna: id, imię, x, y, grafika */
window.SWIAT_MIASTO=[['carmen','Carmen',127,44,'ges'],['bruno','Alcalde Bruno',134,46,'koza'],['lola','Lola',140,45,'sarna'],['mateo','Mateo',126,54,'krolik'],['ramon','Ramón',134,51,'jelen'],['nieves','Doña Nieves',140,54,'los']];
for(const [id,imie,x,y,sq] of window.SWIAT_MIASTO){window.SWIAT_NPC.push([id,'🙂',imie,'miasto',x,y]);window.SWIAT_SQ.npc[id]=sq}
/* dramy: # id | po hiszpańsku | po polsku | obrazek i nazwa pamiątki (es, pl)
   @ kto | wskazówka | czego potrzebuje, ile; potem kwestia i odpowiedzi: + pasuje, - nie pasuje */
window.SWIAT_DRAMY=(()=>{
const t=`
# tarta | La tarta desaparecida | Zaginiony tort | 🍰 | el trozo de tarta | kawałek tortu
@ carmen | Porozmawiaj z Carmen przy piekarni
¡Qué desastre! ¡Alguien se ha comido la tarta de la fiesta! = Co za katastrofa! Ktoś zjadł tort na przyjęcie!
+¿Quién ha estado hoy en la panadería? = Kto był dziś w piekarni?
+¡Qué pena! Voy a investigar. = Jaka szkoda! Zbadam tę sprawę.
-Mi tarta vive en Toledo. = Mój tort mieszka w Toledo.
-Sí, llueve desde el martes. = Tak, pada od wtorku.
@ mateo | Zapytaj listonosza Mateo, co widział
Esta mañana vi al alcalde cerca de la panadería. Tenía crema en el bigote. = Dziś rano burmistrz stał koło piekarni. Miał krem na wąsach.
+Eso es muy sospechoso. = To bardzo podejrzane.
+¿Estás seguro de que era crema? = Na pewno to był krem?
-El bigote sale a las nueve. = Wąsy odjeżdżają o dziewiątej.
-Prefiero la carta sin azúcar. = Wolę list bez cukru.
@ bruno | Zapytaj burmistrza Bruna o krem na wąsach
¿La tarta? Yo no he sido... Bueno, quizá probé un poquito. = Tort? To nie ja... No dobrze, może odrobinę skosztowałem.
+Tiene que pedirle perdón a Carmen. = Musi pan przeprosić Carmen.
+Es mejor decir la verdad. = Lepiej powiedzieć prawdę.
-¿Un poquito de qué número calza? = Odrobinę jaki nosi pan rozmiar buta?
-El perdón está en la segunda planta. = Przeprosiny są na drugim piętrze.
@ carmen | Zanieś Carmen truskawki na nowy tort | la fresa | 3
¡El alcalde me ha pedido perdón! Con estas fresas haré otra tarta. ¿Lo perdono? = Burmistrz mnie przeprosił! Z tych truskawek zrobię nowy tort. Wybaczyć mu?
+Sí, pero que la próxima vez pregunte. = Tak, ale następnym razem niech zapyta.
+Claro. Las tartas son para compartir. = Jasne. Torty są po to, żeby się nimi dzielić.
-No, no tengo frío. = Nie, nie jest mi zimno.
-Lo perdono con tomate y lechuga. = Wybaczam mu z pomidorem i sałatą.
# cartas | El amor secreto | Tajemnicza miłość | 💌 | la carta de amor | list miłosny
@ mateo | Porozmawiaj z listonoszem Mateo
Tengo un problema. Me gusta Lola, pero me da vergüenza decírselo. = Mam kłopot. Podoba mi się Lola, ale wstydzę się jej to powiedzieć.
+¿Por qué no le escribes una carta? = Może napiszesz do niej list?
+Te entiendo. ¿Cómo puedo ayudarte? = Rozumiem Cię. Jak mogę pomóc?
-A mí me gusta con patatas. = Ja lubię z ziemniakami.
-La vergüenza cuesta tres euros. = Wstyd kosztuje trzy euro.
@ lola | Dowiedz się, co lubi Lola z kwiaciarni
Todos los días recibo cartas sin firma. ¡Qué misterio! ¿Quién será? = Codziennie dostaję listy bez podpisu. Co za zagadka! Kto to może być?
+Quizá sea alguien muy tímido. = Może to ktoś bardzo nieśmiały.
+¿Y qué flores te gustan a ti? = A jakie kwiaty lubisz?
-La firma tiene cuatro ruedas. = Podpis ma cztery koła.
-Será a las siete en punto. = Będzie punkt siódma.
@ mateo | Przynieś Mateo słonecznik dla Loli | el girasol | 1
¿Un girasol? ¡Es su flor favorita! ¿Qué escribo en la tarjeta? = Słonecznik? To jej ulubiony kwiat! Co napisać na karteczce?
+«Eres el sol de mis mañanas». = „Jesteś słońcem moich poranków”.
+«¿Quieres tomar un café conmigo?» = „Napijesz się ze mną kawy?”
-«Se vende bicicleta casi nueva». = „Sprzedam rower, prawie nowy”.
-«No tocar, recién pintado». = „Nie dotykać, świeżo malowane”.
@ lola | Sprawdź, co na to Lola
¡Era Mateo! Me ha traído un girasol y me ha invitado a un café. ¿Qué hago? = To był Mateo! Przyniósł mi słonecznik i zaprosił na kawę. Co mam zrobić?
+Si te apetece, dile que sí. = Jeśli masz ochotę, zgódź się.
+Sigue tu corazón. = Idź za głosem serca.
-Haz una copia de las llaves. = Dorób klucze.
-El café está debajo de la cama. = Kawa jest pod łóżkiem.
# trompeta | La trompeta de medianoche | Trąbka o północy | 🎺 | la trompeta | trąbka
@ nieves | Porozmawiaj z Doñą Nieves
No puedo dormir. ¡Ramón toca la trompeta a medianoche! = Nie mogę spać. Ramón gra o północy na trąbce!
+¿Ha hablado con él? = Rozmawiała z nim pani?
+Voy a hablar con Ramón. = Porozmawiam z Ramónem.
-La medianoche es muy salada. = Północ jest bardzo słona.
-Yo duermo a mi bicicleta. = Ja usypiam mój rower.
@ ramon | Porozmawiaj z Ramónem
Solo tengo tiempo por la noche. Pronto hay un concierto y tengo que ensayar. = Mam czas tylko w nocy. Niedługo jest koncert i muszę ćwiczyć.
+¿Podrías tocar más bajo? = Możesz grać ciszej?
+Tus vecinos también necesitan descansar. = Twoi sąsiedzi też muszą odpocząć.
-El concierto pesa dos kilos. = Koncert waży dwa kilo.
-Yo solo ensayo sopa. = Ja próbuję tylko zupę.
@ ramon | Przynieś Ramónowi miedź na tłumik do trąbki | el cobre | 3
¡Cobre! Con esto haré una sordina y tocaré sin molestar. ¿Dónde ensayo? = Miedź! Zrobię z niej tłumik i będę grać, nikomu nie przeszkadzając. Gdzie mam ćwiczyć?
+En la entrada de la mina no hay vecinos. = Przy wejściu do kopalni nie ma sąsiadów.
+Lejos de las ventanas, por favor. = Z dala od okien, proszę.
-Ensaya dentro de la sartén. = Ćwicz na patelni.
-A la derecha del jueves. = Na prawo od czwartku.
@ nieves | Zapytaj Doñę Nieves, czy już śpi
¡Por fin he dormido ocho horas! Y anoche soñé con música preciosa. = Nareszcie przespałam osiem godzin! A w nocy śniła mi się piękna muzyka.
+Me alegro mucho. Hablando se entiende la gente. = Bardzo się cieszę. Rozmową można wszystko załatwić.
+Quizá debería ir al concierto. = Może powinna pani pójść na koncert.
-Ocho horas con leche, por favor. = Osiem godzin z mlekiem, proszę.
-Yo también soy una almohada. = Ja też jestem poduszką.
# reloj | El reloj parado | Zegar, który stanął | ⏰ | el reloj | zegar
@ bruno | Porozmawiaj z burmistrzem Brunem
El reloj del ayuntamiento se ha parado a las tres. ¡Todos llegan tarde! = Zegar na ratuszu stanął o trzeciej. Wszyscy się spóźniają!
+¿Quién sabe arreglar relojes? = Kto umie naprawiać zegary?
+¿Desde cuándo no funciona? = Od kiedy nie działa?
-Las tres son mis primas. = Te trzy to moje kuzynki.
-Yo llego de color verde. = Ja przychodzę w kolorze zielonym.
@ nieves | Zapytaj Doñę Nieves o zegar
Falta una pieza. No se ha roto: alguien la ha quitado. = Brakuje jednej części. Nic się nie zepsuło, ktoś ją wyjął.
+¿Quién tiene la llave de la torre? = Kto ma klucz do wieży?
+¿Quién querría parar el tiempo? = Kto chciałby zatrzymać czas?
-La pieza tiene mucha hambre. = Część jest bardzo głodna.
-Quite la torre del horno. = Proszę wyjąć wieżę z piekarnika.
@ carmen | Zapytaj Carmen, kto wchodził na wieżę
Ayer vi al alcalde bajar de la torre. Mañana cumple sesenta años y está triste. = Wczoraj burmistrz schodził z wieży. Jutro kończy sześćdziesiąt lat i jest smutny.
+Entonces quería parar el tiempo. = Więc chciał zatrzymać czas.
+Pobre. Hay que animarlo. = Biedak. Trzeba go pocieszyć.
-Sesenta años cuesta el billete. = Bilet kosztuje sześćdziesiąt lat.
-La torre cumple con cebolla. = Wieża kończy z cebulą.
@ nieves | Zanieś do Doñi Nieves żelazo na nową część | el hierro | 2
Con este hierro haré la pieza. ¿Y qué le decimos al alcalde? = Z tego żelaza zrobię część. A co powiemy burmistrzowi?
+Que cumplir años es una suerte. = Że urodziny to szczęście.
+Que le preparamos una fiesta sorpresa. = Że szykujemy mu przyjęcie. Ale cicho, to niespodzianka!
-Que el hierro está en oferta. = Że żelazo jest w promocji.
-Que se peine con un tenedor. = Żeby czesał się widelcem.
@ bruno | Pogadaj z burmistrzem na jego urodzinach
¡Habéis organizado una fiesta para mí! Perdonad, fui yo quien paró el reloj. = Zorganizowaliście dla mnie przyjęcie! Wybaczcie, to ja zatrzymałem zegar.
+Lo importante es que lo ha contado. = Najważniejsze, że pan to powiedział.
+¡Feliz cumpleaños, señor alcalde! = Wszystkiego najlepszego, panie burmistrzu!
-Perdón, este asiento está ocupado. = Przepraszam, to miejsce jest zajęte.
-El reloj no come carne. = Zegar nie je mięsa.
# herencia | El collar de la abuela | Naszyjnik babci | 📿 | el collar | naszyjnik
@ lola | Porozmawiaj z Lolą
Carmen es mi hermana, pero no nos hablamos. Las dos queremos el collar de la abuela. = Carmen to moja siostra, ale nie rozmawiamy ze sobą. Obie chcemy naszyjnik babci.
+¿Qué significa el collar para ti? = Co znaczy dla Ciebie ten naszyjnik?
+Es una pena que estéis enfadadas. = Szkoda, że się na siebie gniewacie.
-Mi hermana tiene cuatro patas de madera. = Moja siostra ma cztery drewniane nogi.
-El collar habla por teléfono. = Naszyjnik rozmawia przez telefon.
@ carmen | Poznaj drugą stronę: porozmawiaj z Carmen
La abuela me lo prometió a mí. Aunque... también se lo prometió a Lola. = Babcia obiecała go mnie. Chociaż... Loli też go obiecała.
+Quizá quería que lo compartierais. = Może chciała, żeby był wspólny.
+¿Y si lo lleváis por turnos? = A może nosić go na zmianę?
-Las promesas se cuecen diez minutos. = Obietnice gotuje się dziesięć minut.
-Prometo que soy un paraguas. = Obiecuję, że jestem parasolem.
@ nieves | Poproś Doñę Nieves o radę i przynieś ametyst | la amatista | 1
Con esta amatista puedo hacer dos collares iguales. ¿Cuál es el de la abuela? = Z tego ametystu zrobię dwa takie same naszyjniki. Który będzie ten od babci?
+Los dos. Así cada una tendrá la mitad. = Oba. Tak każda będzie miała połowę.
+Lo importante es el recuerdo, no la joya. = Liczy się wspomnienie, a nie klejnot.
-El de la abuela está en huelga. = Ten od babci strajkuje.
-Póngame dos con hielo. = Poproszę dwa z lodem.
@ lola | Powiedz Loli o dwóch naszyjnikach
¡Carmen me ha abrazado! Esta noche cenamos juntas, como antes. = Carmen mnie przytuliła! Dziś jemy razem kolację, jak dawniej.
+¡Cuánto me alegro por vosotras! = Bardzo się cieszę z Waszej zgody!
+La familia es un tesoro. = Rodzina to skarb.
-Antes era un número impar. = Przedtem to była liczba nieparzysta.
-Abrazo a las cuatro y cuarto. = Przytulam kwadrans po czwartej.
# fantasma | El fantasma del ayuntamiento | Duch w ratuszu | 🦉 | la lechuza | sowa płomykówka
@ ramon | Porozmawiaj z Ramónem
Por las noches se oyen ruidos en el ayuntamiento. ¡Dicen que hay un fantasma! = Nocami słychać hałasy w ratuszu. Podobno straszy tam duch!
+¿Qué tipo de ruidos? = Jakie to hałasy?
+Seguro que hay una explicación. = Na pewno da się to wyjaśnić.
-El fantasma lleva mostaza. = Duch jest z musztardą.
-Mis noches son de algodón. = Moje noce są z bawełny.
@ mateo | Zapytaj Mateo o hałasy
Yo oí un «uuuh» y encontré plumas blancas en la escalera. = Słyszałem „uuuch”, a na schodach leżały białe pióra.
+¿Plumas? Los fantasmas no tienen plumas. = Pióra? Duchy nie mają piór.
+Entonces quizá sea un pájaro. = Więc może to ptak.
-La escalera toca el violín. = Schody grają na skrzypcach.
-Yo oigo con los zapatos. = Ja słyszę butami.
@ bruno | Przynieś burmistrzowi węgiel do latarni | el carbón | 3
Gracias, ya tenemos luz. Sube tú primero, por favor. A mí me tiemblan las piernas. = Dziękuję, mamy już światło. Idź na górę przodem, proszę. Mnie trzęsą się nogi.
+Tranquilo, subimos juntos. = Spokojnie, wejdziemy razem.
+No hay nada que temer. = Nie ma się czego bać.
-Las piernas se venden por separado. = Nogi sprzedaje się osobno.
-Subo el volumen de la sopa. = Podgłaśniam zupę.
@ bruno | Zdecyduj z burmistrzem, co dalej
¡Es una lechuza con tres crías! ¿Qué hacemos con ellas? = To płomykówka z trzema pisklętami! Co z nimi zrobimy?
+Dejarlas tranquilas hasta que vuelen. = Zostawmy je w spokoju, aż zaczną latać.
+Ponerles una caja para el nido. = Zawieśmy im skrzynkę na gniazdo.
-Enviarlas por correo urgente. = Wyślijmy je pocztą ekspresową.
-Pintarlas de azul. = Pomalujmy je na niebiesko.`;
const r=[];let d=null,k=null;const p=s=>{const i=s.indexOf(' = ');return[s.slice(0,i),s.slice(i+3)]},c=s=>s.slice(1).split('|').map(x=>x.trim());
for(const l of t.trim().split('\n')){
  if(l[0]==='#'){const [id,es,pl,e,pes,ppl]=c(l);r.push(d={id,es,pl,e,pam:[pes,ppl],kroki:[]})}
  else if(l[0]==='@'){const [kto,wsk,co,ile]=c(l);d.kroki.push(k={kto,wsk,co,ile:+ile||0,m:null,o:[]})}
  else if(/^[+-]/.test(l))k.o.push([l[0]==='+',...p(l.slice(1))]);else k.m=p(l);
}
return r;
})();
