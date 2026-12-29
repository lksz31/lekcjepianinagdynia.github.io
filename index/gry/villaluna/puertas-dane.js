/* Drzwi domów: kto ma zamek, kto wizjer, kto kiedy przekręca klucz i co przy tym mówi: [po hiszpańsku, po polsku].
   Dom to nazwa z DOMY (izby.js). Nic tu nie importuje silnika, więc tabele może czytać każdy plik. */
/* w pustym domu i w wieży zamków nie ma i nigdy nie było */
export const BEZ_ZAMKA={duende:1,ladron:1};
/* la mirilla: tylko u tych, którzy lubią wiedzieć, komu otwierają */
export const MIRILLA={luis:1,ines:1,kram:1,remedios:1};
/* jak często ktoś zamyka na klucz, gdy w dzień wychodzi (1: zawsze). Marina ma w domu telefon całej wsi, więc nie zamyka w dzień nigdy;
   Palomerosi przyjechali z miasta i zamykaliby zawsze, ale zamek działa u nich dopiero od dnia NAPRAWIONY */
export const W_DZIEN={luis:1,ines:1,kram:1,nuria:1,remedios:.75,maria:.5,benito:.5,luz:.5,pedro:.4,paco:.4,mar:0};
export const NAPRAWIONY={nuria:11};
/* na noc klucz zostaje w zamku od środka i zasłania dziurkę; ci troje wyjmują go i kładą obok łóżka */
export const WYJMUJE={luis:1,ines:1,kram:1};

/* pierwsze słowa po usłyszeniu kołatki, jeszcze z głębi domu */
export const VOY={
 paco:['¡Voy! Me limpio las manos y voy.','Idę! Tylko wytrę ręce.'],
 benito:['¡Ya va, ya va!','Już, już!'],
 carmen:['¡Voy! ¡Un momento!','Idę! Chwileczkę!'],
 nico:['¡Yo abro! ¡Yo abro!','Ja otworzę! Ja otworzę!'],
 trini:['¡Ya vamos las dos!','Już idziemy, obie!'],
 maria:['¡Ya voy! No hace falta tirar la puerta.','Już idę! Nie trzeba wyważać drzwi.'],
 ines:['¡Voy! Hoy las cartas llaman a mi puerta.','Idę! Dziś to listy pukają do mnie.'],
 luis:['Ya voy. Termino la línea.','Już idę. Tylko skończę linijkę.'],
 pedro:['¡Voy! ¿Dónde he dejado las zapatillas?','Idę! Gdzie ja mam kapcie?'],
 ladron:['¡Voy! Despacio, pero voy.','Idę! Powoli, ale idę.'],
 duende:['Toc, toc. Ya bajo del silencio.','Puk, puk. Już schodzę z ciszy.'],
 luz:['Ya voy. La vela también quiere saber quién es.','Już idę. Świeca też chce wiedzieć, kto to.'],
 kram:['¡Voy volando!','Lecę!'],
 mar:['¡Voy! ¡No sueltes el cabo!','Idę! Trzymaj linę!'],
 salva:['¡Voy! Cuidado con el cubo de la entrada.','Idę! Uwaga na wiadro przy wejściu.'],
 nuria:['¡Un segundo! Ya voy.','Sekundę! Już idę.'],
 quique:['Voy. Son once pasos hasta la puerta.','Idę. Do drzwi jest jedenaście kroków.'],
 remedios:['Ya voy. Las piernas van a su ritmo.','Już idę. Nogi mają swoje tempo.']};

/* stoi przy garnku i nie podejdzie */
export const COCINA=[['Ahora no puedo abrir, que se me quema la comida. Vuelve luego.','Teraz nie mogę otworzyć, bo przypali mi się jedzenie. Przyjdź później.'],['Tengo una olla en cada mano. Más tarde, por favor.','W każdej ręce mam garnek. Proszę, później.']];
/* zaraz po wstaniu */
export const LAVADO=[['Ahora no, que me estoy lavando. Vuelve en un rato.','Nie teraz, właśnie się myję. Przyjdź za jakiś czas.'],['Todavía me estoy vistiendo. Dame un rato.','Jeszcze się ubieram. Daj mi chwilę.']];
/* doszedł do drzwi, a za nimi nikogo już nie ma */
export const NIKOGO=['¿Hola? … Nadie.','Halo? … Nikogo.'];
/* ktoś podał imię innego mieszkańca */
export const OTRO=['Esa voz no es la suya. ¿Quién eres de verdad?','To nie jest ten głos. Kto tam naprawdę?'];

/* przez wizjer widać znajomą twarz, więc pytać nie trzeba */
export const VEO={
 luis:['Te veo por la mirilla. Un momento, que abro.','Widzę cię przez wizjer. Chwileczkę, otwieram.'],
 ines:['Por la mirilla solo se te ve la nariz. Pero es tu nariz. Abro.','Przez wizjer widać tylko twój nos. Ale to twój nos. Otwieram.'],
 kram:['¡Anda, si eres tú! Por la mirilla pareces un pez. Abro.','No proszę, to ty! Przez wizjer wyglądasz jak ryba. Otwieram.'],
 remedios:['Ya te he visto. Espera, que esta cerradura es más vieja que yo.','Już cię widzę. Poczekaj, ten zamek jest starszy ode mnie.']};

/* oddaje klucz komuś, komu pozwala wejść pod swoją nieobecność */
export const LLAVE={
 paco:['Toma, la llave. Si se atasca, empuja con el hombro.','Masz, oto klucz. Jak się zatnie, popchnij ramieniem.'],
 benito:['Aquí tienes la llave. Dos vueltas y un empujón.','Proszę, klucz. Dwa obroty i popchnąć.'],
 carmen:['Toma la llave. Y luego me la devuelves, que es la buena.','Masz klucz. I potem mi oddaj, bo to ten dobry.'],
 nico:['Sé dónde guarda mi madre la llave. Toma. Yo no he sido.','Wiem, gdzie mama trzyma klucz. Masz. To nie ja.'],
 trini:['Pepa llevaba la llave en el vestido. Toma.','Pepa miała klucz w sukience. Masz.'],
 maria:['Toma la llave. Gira hacia la izquierda, que está puesta al revés.','Masz klucz. Kręci się w lewo, bo zamek jest wstawiony na odwrót.'],
 ines:['Toma la llave. No la pierdas, que es la única carta que tiene mi puerta.','Masz klucz. Nie zgub go, to jedyny list, jaki mają moje drzwi.'],
 luis:['Aquí está la llave. Cuando salgas, cierra, por favor.','Oto klucz. Przy wyjściu proszę zamknąć.'],
 pedro:['Toma la llave. La cerradura la puse yo, así que ten paciencia.','Masz klucz. Zamek to moja robota, więc trzeba cierpliwości.'],
 luz:['Toma la llave. Abre una puerta y solo una.','Masz klucz. Otwiera jedne drzwi i tylko jedne.'],
 kram:['Te dejo la llave. Gratis, y eso que yo no regalo nada.','Daję ci klucz. Za darmo, a ja przecież niczego nie rozdaję.'],
 mar:['Toma la llave. Huele a sardina, pero abre.','Masz klucz. Pachnie sardynką, ale otwiera.'],
 salva:['Toma la llave. Es nueva, como casi nada en esta casa.','Masz klucz. Jest nowy, jak mało co w tym domu.'],
 nuria:['Toma la llave. En la ciudad no se la daba a nadie.','Masz klucz. W mieście nikomu go nie dawałam.'],
 quique:['Toma mi llave. Pesa cuarenta gramos. La he pesado.','Masz mój klucz. Waży czterdzieści gramów. Jest zważony.'],
 remedios:['Toma la llave. Y cierra bien, que las palomas son muy listas.','Masz klucz. I dobrze zamknij, bo gołębie są bardzo sprytne.']};

/* ktoś patrzy przez dziurkę od klucza */
export const OJO={
 paco:['Oye, por el ojo de la cerradura no sale pan. Para eso está la puerta.','Słuchaj, przez dziurkę od klucza chleb nie wychodzi. Od tego są drzwi.'],
 benito:['Veo un ojo en mi cerradura. ¿Le pasa algo al resto?','Widzę oko w moim zamku. A reszcie coś jest?'],
 carmen:['En esta casa ya hay dos que miran por las cerraduras. ¿Tú también?','W tym domu już dwoje zagląda przez dziurki. Ty też?'],
 nico:['¡Un ojo! ¡Te he visto! Ahora me toca mirar a mí.','Oko! Mam cię! Teraz ja patrzę.'],
 trini:['Pepa ha visto un ojo. Dice que es bonito.','Pepa widzi oko. Mówi, że ładne.'],
 maria:['¿Se ve bien por ahí? Porque por la puerta se ve mejor.','Dobrze stamtąd widać? Bo przez drzwi widać lepiej.'],
 ines:['Por ahí no caben ni las cartas. ¿Quieres algo?','Tamtędy nawet listy się nie mieszczą. Chcesz czegoś?'],
 luis:['El ojo de la cerradura es una metáfora. No hacía falta usarlo.','„Oko zamka” to metafora. Nie trzeba było z niego korzystać.'],
 pedro:['Esa cerradura la limé yo. ¿Está bien hecha, por lo menos?','Ten zamek to moja robota. Chociaż dobrze zrobiony?'],
 luz:['Quien mira por una cerradura ve una cerradura. Entra y verás más.','Kto patrzy przez zamek, widzi zamek. Wejdź, to zobaczysz więcej.'],
 kram:['¡Eh! Mirar es gratis, pero con los dos ojos y desde dentro.','Ej! Patrzenie jest za darmo, ale dwojgiem oczu i od środka.'],
 mar:['He visto ojos de pez más discretos. ¿Qué buscas?','Rybie oczy bywają dyskretniejsze. Czego szukasz?'],
 salva:['Si miras la obra, por la ventana se ve más torcida.','Jeśli oglądasz remont, przez okno widać go jeszcze krzywiej.'],
 nuria:['¡Ay! ¡Un ojo! … Me han dicho que en los pueblos pasa.','Och! Oko! … Podobno na wsi tak bywa.'],
 quique:['Has parpadeado siete veces. Las he contado.','Siedem mrugnięć. Wszystkie policzone.'],
 remedios:['Yo también miraba por las cerraduras. A tu edad y a la mía.','Ja też zaglądałam przez dziurki. W twoim wieku i w moim.']};
/* co się wtedy odpowiada i co słychać w zamian */
export const OJO_ODP={perdona:['Quería saber si había alguien.','Chcę tylko wiedzieć, czy ktoś jest w domu.'],casa:['Miraba tu casa. Es muy bonita.','Oglądam twój dom. Bardzo ładny.'],
 bien:['Pues ya lo sabes. La próxima vez, llama a la puerta.','No to już wiesz. Następnym razem zapukaj do drzwi.'],gracias:['Gracias. Entera se ve mejor.','Dziękuję. W całości widać go lepiej.']};

/* wychodzi, a w środku ktoś jeszcze jest */
export const DENTRO=['Me voy. Cuando salgas, cierra la puerta.','Wychodzę. Jak skończysz, zamknij drzwi.'];
/* zastał otwarte, choć drzwi były zamknięte */
export const ABIERTA=['Qué raro. Yo había cerrado con llave.','Dziwne. Przecież te drzwi były zamknięte na klucz.'];
/* kiedy zamek u Palomerosów już działa, nie wypada mówić, że się psuje */
export const PO_NAPRAWIE={salva:{excusa:['Abierta, sí. Ahora que cierra, se me olvida cerrarla.','Otwarte, owszem. Teraz, kiedy się zamyka, zapominam zamknąć.']},quique:{excusa:['La cerradura nueva tiene dos vueltas. Hoy nadie ha dado ninguna.','Nowy zamek ma dwa obroty. Dziś nikt nie przekręcił ani razu.']}};

export const MYSLI_P={dentro:'Está cerrada por dentro. Hay que llamar.',llaveD:'La llave está puesta por dentro. No se ve nada.',trapo:'Han colgado un trapo por dentro. No se ve nada.',nadie:'Dentro no hay nadie.',fueraM:'Por este lado de la mirilla solo se ve un punto de luz.',ojoM:'El punto de luz se ha apagado. Alguien está mirando.',oscuraM:'Por este lado de la mirilla no se ve nada.',calle:'No hay nadie en la puerta.',clavo:'La llave está colgada junto a la puerta.',cerrada:'Dos vueltas. Ya está cerrada.'};
export const SLOWA_PUERTAS=()=>[['la cerradura','zamek'],['la llave','klucz'],['la mirilla','wizjer'],['el ojo de la cerradura','dziurka od klucza'],['la aldaba','kołatka'],['el cerrojo','zasuwa, rygiel'],['llamar a la puerta','pukać do drzwi'],['abrir con llave','otworzyć kluczem'],['cerrar con llave','zamknąć na klucz'],['la vuelta de llave','obrót klucza']];
