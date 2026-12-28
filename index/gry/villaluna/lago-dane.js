/* Wspólne popołudnie nad jeziorem: kto zaprasza, kto przychodzi, gdzie leży koc i co kto mówi. Sam przebieg prowadzi lago.js. */
/* Pora: zaproszenie tylko między OD a DO, o KONIEC wszyscy się zbierają. CO: najmniej dni gry między zaproszeniami */
export const PORA={od:13.4,do:16.4,koniec:19.1,co:3};
/* Kto zaprasza i pływa: te same osoby, które pływają rano (bano-dane.js). Reszta przychodzi posiedzieć i zostaje na kocu, każdy ze swojego powodu */
export const PLYWA=['maria','ines','carmen','pedro'],SIEDZI=['paco','kram','luis','benito','luz'];
/* strój: 1 spodenki, 2 jednoczęściowy; barwa i druga barwa pasków */
export const STROJE={maria:[2,0x2f5f9a,0xf4ecd8],ines:[2,0x2a7f86,0xf4ecd8],carmen:[2,0xb23a2e,null],pedro:[1,0x2c4a74,0xf4ecd8]};
export const STROJE_GRACZY=[[0x2f5f9a,0xf4ecd8],[0xb23a2e,0xf4ecd8],[0x2f8f8f,0xf4ecd8],[0xd97a2b,0xf4ecd8]];
/* koc na trawie przy płaskim brzegu, przodem do wody (+z); s: miejsca do siedzenia [w bok, do przodu, obrót], g: dla osób grających, a: gdzie się czeka po przyjściu */
export const KOC={x:24.9,z:67.7,w:3.0,g:2.1,s:[[-1.12,-.10,.75],[1.12,-.10,-.75],[-.52,-.78,.20],[.52,-.78,-.20]],gr:[[-1.02,.72,1.05],[1.02,.72,-1.05]],a:[[24.2,65.7],[25.3,65.5],[23.1,66.0],[26.1,65.2]]};
/* parawan: trzy ścianki z płótna, otwarty od strony stoku; k: dokąd zwrócony przód */
export const PAR={x:28.0,z:65.9,k:-.42,w:.80,p:.62,t:.52};
/* meta wyścigu: płycizna po drugiej stronie */
/* pień z liną do bujania (osobna rzecz): tędy nikt nie przepływa ani nie przechodzi */
export const PIEN={x:28.8,z:72};
export const META={x:26,z:95.4};
/* gdzie kto wchodzi do wody i gdzie się kręci (z dala od pnia z liną przy 28,8; 72), gdy nikt z osób grających nie pływa */
export const WODA={maria:{brz:[25.4,70.2],x:26.0,z:77.5,a:2.6,b:2.1,v:.50,typ:'zabka'},ines:{brz:[24.0,70.2],x:22.8,z:75.2,a:.9,b:.7,v:.10,typ:'grzbiet'},carmen:{brz:[26.5,70.4],x:26.0,z:73.8,a:.5,b:.4,v:.10,typ:'chlapie'},pedro:{brz:[24.7,70.4],x:24.6,z:81,a:4.2,b:1.8,v:.75,typ:'kraul'}};
export const ZAPR={
  maria:['¡Qué calor! Las vacas ya están a la sombra. Nos vamos todos al lago, a bañarnos. ¿Te vienes?','Ale gorąco! Krowy już stoją w cieniu. Idziemy wszyscy nad jezioro, popływać. Idziesz z nami?'],
  ines:['Se acabó el reparto por hoy. Vamos al lago a bañarnos. ¿Te apuntas?','Na dziś koniec roznoszenia. Idziemy nad jezioro popływać. Piszesz się na to?'],
  carmen:['Con este calor no hay quien trabaje. Nos vamos al lago a bañarnos. ¿Vienes con nosotros?','W taki upał nie da się pracować. Idziemy nad jezioro popływać. Idziesz z nami?'],
  pedro:['Hoy suda hasta la madera. Nos vamos al lago, a darnos un baño. ¿Vienes?','Dziś poci się nawet drewno. Idziemy nad jezioro się wykąpać. Idziesz?']};
/* odpowiedzi osoby grającej; wzory niżej rozumieją też inne słowa */
export const ODP={si:['Sí, vamos.','Tak, chodźmy.'],luego:['Más tarde, quizá.','Może później.'],no:['No, gracias. Hoy no puedo.','Nie, dziękuję. Dziś nie mogę.']};
export const WZORY={
  luego:/ (mas tarde|luego|despues|ahora no|en un rato|dentro de un rato|dentro de una hora|ahora voy|ahora mismo voy|id yendo|ve yendo|ya ire|ire luego|quiza|quizas|tal vez|a lo mejor|puede ser|no se si|no lo se|no estoy segur[oa]|espera un poco) /,
  nadar:/ (no se nadar|no nado bien|nado mal|me da miedo|tengo miedo|es profundo|es hondo) /,
  quien:/ (quien|quienes) (va|van|viene|vienen|mas|estara|estaran|es|son|esta|sois) /,
  ropa:/ (no tengo|no llevo|necesito|que llevo|que me pongo|hay|me falta|tienes|teneis) .*(banador|toalla|ropa|algo) | que (llevo|me pongo|necesito|traigo) /,
  lejos:/ (esta lejos|queda lejos|donde esta|donde queda|a que lago|que lago|cuanto se tarda) /,
  fria:/ (esta fria|como esta el agua|fria el agua) /,
  si:/ (si|claro|vale|venga|vamos|voy|vengo|me apunto|por supuesto|encantad[oa]|genial|buena idea|que bien|me encanta|me encantaria|me gustaria|de acuerdo|perfecto|como no|con mucho gusto|quiero|os acompano|te acompano|por que no|estupendo|contigo|con vosotros) /,
  no:/ (no|nunca|otro dia|estoy cansad[oa]|estoy ocupad[oa]|tengo cosas que hacer|tengo que|lo siento) /};
/* zanim ktoś się zdecyduje, można o coś dopytać; po odpowiedzi pytanie wraca */
export const DOPYTAL={
  nadar:['No hace falta nadar. Te sientas en la orilla, con los pies en el agua. ¿Vienes?','Nie trzeba pływać. Siadasz na brzegu, z nogami w wodzie. Idziesz?'],
  ropa:['Yo llevo toallas, y un bañador de sobra. No necesitas nada. ¿Vienes?','Biorę ręczniki i zapasowy strój. Nic ci nie trzeba. Idziesz?'],
  lejos:['No. Al lado del pueblo, por el camino de abajo. Te acompaño yo. ¿Vienes?','Nie. Tuż za wsią, dolną drogą. Zaprowadzę cię. Idziesz?'],
  fria:['Al principio, un poco. Luego no quieres salir. ¿Vienes?','Na początku trochę. Potem nie chce się wychodzić. Idziesz?']};
export const QUIEN=n=>[`${n.length?`${n.length>1?n.slice(0,-1).join(', ')+' y '+n.at(-1):n[0]}, y yo`:'De momento, tú y yo'}. ¿Vienes?`,`${n.length?`${n.length>1?n.slice(0,-1).join(', ')+' i '+n.at(-1):n[0]}, no i ja`:'Na razie ty i ja'}. Idziesz?`];
export const NA_TAK={maria:'¡Bien! Yo llevo las toallas. Ven, es por aquí.',ines:'¡Eso es! Hoy sin bolsa y sin cartas. Ven, te llevo.',carmen:'¡Qué bien! He cortado una sandía. Vamos, por aquí.',pedro:'Así me gusta. Vamos despacio, que el lago no se mueve.'};
export const NA_DWOJE='¡Venid los dos! Es por aquí.';
export const NA_NIE={maria:'No pasa nada. Otro día será.',ines:'No pasa nada. El lago no se va a ninguna parte.',carmen:'No pasa nada. El lago sigue ahí mañana.',pedro:'Bueno. Otro día.'};
export const NA_LUEGO={maria:'Vale. Nosotros vamos yendo. Si te animas, estamos allí toda la tarde.',ines:'Vale. Yo voy tirando. Estaremos en el lago hasta que baje el sol.',carmen:'Cuando quieras. Estaremos en el lago toda la tarde.',pedro:'Sin prisa. Allí estaremos toda la tarde.'};
/* po drodze */
export const DROGA={
  maria:[['¿Oyes las ranas? Ya queda poco.','Słyszysz żaby? Już blisko.'],['Mis vacas me miran raro cuando vuelvo mojada.','Moje krowy dziwnie na mnie patrzą, kiedy wracam mokra.'],['El agua está fría al principio. Luego no quieres salir.','Woda jest na początku zimna. Potem nie chce się wychodzić.'],['En mi pueblo no había lago. Solo un río con prisa.','W mojej wsi nie było jeziora. Tylko rzeka, której się spieszyło.']],
  ines:[['Yo floto mejor que nado.','Lepiej się unoszę, niż pływam.'],['En el mar me da miedo. En el lago, no: aquí veo las dos orillas.','Morza się boję. Jeziora nie: tu widzę oba brzegi.'],['Sin la bolsa ando más deprisa, ¿has visto?','Bez torby chodzę szybciej, widzisz?'],['¿Hueles el agua? Yo la huelo desde aquí.','Czujesz wodę? Ja czuję ją już stąd.']],
  carmen:[['Benito se queda con el molino. Hoy le toca a él.','Benito zostaje przy młynie. Dziś jego kolej.'],['De pequeña venía aquí con mi tía Rosa.','W dzieciństwie przychodziłam tu z ciocią Rosą.'],['La sandía está fría. Ha dormido en el pozo.','Arbuz jest zimny. Spał w studni.'],['Cuidado, que aquí el camino baja.','Uwaga, tu droga schodzi w dół.']],
  pedro:[['Nado todos los veranos. Mis rodillas me lo agradecen.','Pływam każdego lata. Kolana są mi wdzięczne.'],['Mi hija aprendió a nadar en este lago.','Moja córka nauczyła się pływać w tym jeziorze.'],['¿Ves ese árbol? Buena madera. Pero mejor de pie.','Widzisz to drzewo? Dobre drewno. Ale lepiej, żeby stało.'],['Con el agua se me va el serrín.','Woda zmywa ze mnie trociny.']]};
export const YA={maria:'Ya estamos. Aquí, en la hierba, se está muy bien.',ines:'Ya estamos. Dejamos las cosas aquí.',carmen:'Aquí mismo. Ponemos la manta y al agua.',pedro:'Hemos llegado. Aquí hay hierba y hay sol.'};
/* gdzie jest strój dla osoby grającej */
export const TOMA=['Ahí detrás tienes un bañador y una toalla.','Tam z tyłu masz strój i ręcznik.'];
/* z wody. Gdy ktoś dopiero wchodzi: WCHODZISZ */
export const WCHODZISZ=[['Está fría, ¿eh? Muévete y se te pasa.','Zimna, co? Poruszaj się, to przejdzie.'],['¡Al agua! Entra de una vez, es mejor.','Do wody! Wejdź od razu, tak jest lepiej.'],['Poco a poco. Primero los pies.','Powoli. Najpierw nogi.']];
export const Z_WODY={
  maria:[['Aquí ya no hago pie.','Tu już nie sięgam dna.'],['Desde el agua, el pueblo parece más pequeño.','Z wody wieś wydaje się mniejsza.'],['¡Qué gusto! Todo el día pensando en esto.','Jak przyjemnie! Cały dzień o tym myślę.']],
  ines:[['Mira: brazos abiertos y a flotar.','Patrz: ramiona szeroko i unosimy się.'],['Desde aquí solo veo cielo.','Stąd widzę tylko niebo.'],['Si no te mueves, los patos se acercan.','Jeśli się nie ruszasz, kaczki podpływają.']],
  carmen:[['¡Cuidado, que salpico!','Uwaga, bo chlapię!'],['En el centro el lago es hondo. Aquí, no tanto.','Na środku jezioro jest głębokie. Tu nie aż tak.'],['Un rato sin cuentas y sin harina. ¡Qué maravilla!','Chwila bez rachunków i bez mąki. Cudownie!']],
  pedro:[['Respira despacio. El agua te sujeta.','Oddychaj powoli. Woda cię trzyma.'],['Hoy el agua está muy clara.','Dziś woda jest bardzo przejrzysta.'],['De una orilla a la otra, cincuenta brazadas.','Z brzegu na brzeg pięćdziesiąt ruchów rąk.']]};
export const NUREK=[['Voy a bucear. Cuenta hasta cinco.','Zanurkuję. Policz do pięciu.'],['Abajo hay piedras redondas. Y un pez muy serio.','Na dole są okrągłe kamienie. I jedna bardzo poważna ryba.']];
export const WYSCIG=['¿Una carrera hasta la otra orilla? Una, dos… ¡y tres!','Wyścig do drugiego brzegu? Raz, dwa… i trzy!'];
export const PO_WYSCIGU={ty:['¡Me has ganado! La próxima vez salgo antes.','Wygrywasz! Następnym razem ruszam wcześniej.'],ja:['¡He llegado! Pero casi me pillas.','Jestem na mecie! Ale było blisko.'],sam:['Bueno, pues he ganado yo.','No to ja wygrywam.']};
export const CHLAP=[['¡Toma agua!','A masz!'],['¡Eh! ¡Ahora verás!','Ej! Zaraz zobaczysz!'],['¡Me ha entrado en la nariz!','Mam wodę w nosie!']];
/* wychodzi na brzeg */
export const WYCHODZI=[['Yo salgo ya. Tengo los dedos como pasas.','Już wychodzę. Mam palce jak rodzynki.'],['Salgo a secarme. ¡Hay sandía!','Idę wyschnąć. Jest arbuz!']];
/* na kocu */
export const NA_KOCU={
  maria:[['Coge un trozo, que está fría.','Weź kawałek, jest zimny.'],['Al sol me seco en diez minutos.','Na słońcu schnę w dziesięć minut.']],
  ines:[['Las pepitas, a la hierba. Nunca a la manta.','Pestki w trawę. Nigdy na koc.'],['Podría dormirme aquí mismo.','Mogłabym tu zasnąć.']],
  carmen:[['La sandía la ha elegido Lola. Sabe escucharlas.','Arbuza wybrała Lola. Umie ich słuchać.'],['Qué bien se está sin hacer nada.','Jak dobrze jest nic nie robić.']],
  pedro:[['El sol calienta más después del agua.','Po wodzie słońce grzeje mocniej.'],['Un trozo más y me duermo.','Jeszcze kawałek i zasnę.']],
  paco:[['Yo he venido por la sandía.','Ja jestem tu dla arbuza.'],['Yo no me baño. El agua, para la masa.','Ja się nie kąpię. Woda jest do ciasta.']],
  kram:[['Con estas orejas tardo dos días en secarme.','Z takimi uszami schnę dwa dni.'],['¿A que está buena? La he elegido yo.','Dobry, prawda? Ja go wybrałam.']],
  luis:[['Yo miro el lago desde la manta. También es bonito.','Ja patrzę na jezioro z koca. Też jest ładne.'],['Alguien tiene que vigilar la sandía.','Ktoś musi pilnować arbuza.']],
  benito:[['Un molinero mojado se convierte en masa.','Mokry młynarz zamienia się w ciasto.'],['Hoy casi no hay viento. Puedo estar tranquilo.','Dziś prawie nie wieje. Mogę być spokojny.']],
  luz:[['Mucho sol para mí. Pero la compañía es buena.','Dużo słońca jak na mnie. Ale towarzystwo dobre.'],['El agua apaga las velas. Yo la miro de lejos.','Woda gasi świece. Patrzę na nią z daleka.']]};
export const ZBIERAMY=['Se hace tarde. Recogemos y volvemos al pueblo.','Robi się późno. Zbieramy się i wracamy do wsi.'],LLUVIA=['¡Que va a llover! Recogemos y a casa.','Zaraz będzie padać! Zbieramy się i do domu.'],PA=['¡Hasta luego! Nosotros nos quedamos un rato más.','Na razie! My jeszcze trochę zostaniemy.'];
export const ADIOS=['Ha sido una tarde muy buena. Hay que repetir.','To było bardzo dobre popołudnie. Trzeba to powtórzyć.'];
/* co osoba grająca myśli po cichu */
export const JA={sandia:['Está fría y muy dulce.','¡Qué bien sabe después de nadar!','Se me escapan las pepitas.'],seco:'Así, al sol, me seco enseguida.',mokro:'Tengo el pelo mojado.'};
/* rozmowa w wodzie i na kocu */
export const PYT={
  hondo:{q:['¿Es muy hondo el lago?','Czy jezioro jest bardzo głębokie?'],o:['En el centro, unos tres metros. Aquí, menos.','Na środku jakieś trzy metry. Tu mniej.']},
  fria:{q:['¿Está fría el agua?','Zimna ta woda?'],o:['Un poco. A los tres minutos ni te acuerdas.','Trochę. Po trzech minutach już się o tym nie pamięta.']},
  carrera:{q:['¿Hacemos una carrera?','Ścigamy się?']},
  vuelvo:{q:['Yo me vuelvo ya.','Ja już wracam.'],o:['Vale. Gracias por venir. ¡Hasta luego!','Dobrze. Dzięki, że jesteś. Na razie!']}};
/* co widać, że ktoś robi */
export const CZYN={idzie:n=>({v:['caminar','iść'],zd:[`${n} va al lago.`,`${n} idzie nad jezioro.`]}),plywa:n=>({v:['nadar','pływać'],zd:[`${n} está nadando.`,`${n} pływa.`]}),nurkuje:n=>({v:['bucear','nurkować'],zd:[`${n} está buceando.`,`${n} nurkuje.`]}),schnie:n=>({v:['secarse','wycierać się; schnąć'],zd:[`${n} se está secando con la toalla.`,`${n} wyciera się ręcznikiem.`]}),
  je:n=>({v:['comer','jeść'],zd:[`${n} está comiendo sandía.`,`${n} je arbuza.`]}),siedzi:n=>({v:['tomar el sol','opalać się, wygrzewać się na słońcu'],zd:[`${n} está tomando el sol.`,`${n} wygrzewa się na słońcu.`]}),kladzie:n=>({v:['extender','rozkładać'],zd:[`${n} está extendiendo la manta.`,`${n} rozkłada koc.`]}),zwija:n=>({v:['recoger','zbierać, sprzątać'],zd:[`${n} está recogiendo las cosas.`,`${n} zbiera rzeczy.`]}),czeka:n=>({v:['esperar','czekać'],zd:[`${n} espera.`,`${n} czeka.`]}),
  sciga:n=>({v:['competir','ścigać się, rywalizować'],zd:[`${n} nada hacia la otra orilla.`,`${n} płynie do drugiego brzegu.`]})};
export const SLOWA_LAGO=()=>[['el bañador','strój kąpielowy'],['la toalla','ręcznik'],['la manta','koc'],['la sandía','arbuz'],['la pepita','pestka'],['el trozo','kawałek'],['hondo','głęboki'],['bucear','nurkować'],['secarse','wycierać się; schnąć'],['la otra orilla','drugi brzeg'],['tomar el sol','opalać się, wygrzewać się na słońcu'],['fría','zimna'],['mojado','mokry'],['el cortavientos','parawan'],['hacer pie','sięgać dna'],['la carrera','wyścig']];
