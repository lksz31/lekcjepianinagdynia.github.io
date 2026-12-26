/* Kuchnie mieszkańców: kto, kiedy i co gotuje, oraz co o tym mówi (cocina.js). Składniki: [jarzyna, kupiona u Loli?]. */
/* od której gotuje się kolację; danie zależy od dnia: [nieparzysty, parzysty], bo w parzyste i nieparzyste dni kupuje się co innego */
export const KUCHARZE={
 maria:{dom:'maria',od:20.42,garnek:0x4f7f9f,d:[
  {es:'las patatas con queso',pl:'ziemniaki z serem',sk:['patata','patata','queso'],kol:0xe8d49a,mow:['Patatas con queso. El queso no lo vendo todo, me lo como yo.','Ziemniaki z serem. Nie cały ser sprzedaję, część zjadam ja.']},
  {es:'la sopa de zanahoria',pl:'zupa marchewkowa',sk:['zanahoria','zanahoria','cebolla'],kup:'zanahoria',kol:0xe0903a,mow:['Sopa de zanahoria. Las vacas también la quieren, pero hoy no.','Zupa marchewkowa. Krowy też by chciały, ale nie dziś.']}]},
 carmen:{dom:'benito',od:19.95,garnek:0xa8452f,d:[
  {es:'las lentejas',pl:'soczewica',sk:['cebolla','zanahoria','pimiento'],kol:0x8a5a34,mow:['Lentejas. Si quieres, las comes, y si no, las dejas. Eso decía mi madre.','Soczewica. Chcesz, to jesz, a nie chcesz, to zostawiasz. Tak mówiła moja mama.']},
  {es:'el potaje de garbanzos',pl:'gęsta zupa z ciecierzycy',sk:['cebolla','ajo','patata'],kol:0xc08a4a,mow:['Potaje de garbanzos. Con cuatro bocas en casa, la olla nunca es grande.','Zupa z ciecierzycy. Kiedy w domu są cztery buzie, garnek zawsze jest za mały.']}]},
 kram:{dom:'kram',od:20.92,garnek:0xc8402e,d:[
  {es:'el pisto',pl:'duszone warzywa z patelni',sk:['calabacin','pimiento','tomate'],kol:0xb8472a,mow:['Pisto. Lo que no se vende, se cena.','Duszone warzywa. Czego nie sprzedam, to zjadam na kolację.']},
  {es:'la crema de calabacín',pl:'krem z cukinii',sk:['calabacin','calabacin','cebolla'],kol:0x9ab060,mow:['Crema de calabacín. Hoy nadie quería calabacines. Mejor para mí.','Krem z cukinii. Dziś nikt nie chciał cukinii. Tym lepiej dla mnie.']}]},
 pedro:{dom:'pedro',od:21.10,garnek:0x5a6a4a,d:[
  {es:'las lentejas',pl:'soczewica',sk:['cebolla','zanahoria','ajo'],kol:0x7a5030,mow:['Lentejas. Ayer también. Y mañana.','Soczewica. Wczoraj też. I jutro.']},
  {es:'las lentejas',pl:'soczewica',sk:['cebolla','zanahoria','ajo'],kol:0x7a5030,mow:['Lentejas. Ayer también. Y mañana.','Soczewica. Wczoraj też. I jutro.']}]},
 ines:{dom:'ines',od:21.20,garnek:0x2f6a78,d:[
  {es:'el arroz con verduras',pl:'ryż z warzywami',sk:['zanahoria','pimiento','calabacin'],kol:0xe6c25a,mow:['Arroz con verduras. Ando todo el día y tengo un hambre de lobo.','Ryż z warzywami. Cały dzień chodzę i jestem głodna jak wilk.']},
  {es:'la sopa de ajo',pl:'zupa czosnkowa',sk:['ajo','ajo','pan'],kol:0xc87a3a,mow:['Sopa de ajo. Con el pan de ayer sale más rica.','Zupa czosnkowa. Z wczorajszym chlebem jest smaczniejsza.']}]},
 luis:{dom:'luis',od:21.40,garnek:0x3f5f8a,d:[
  {es:'el arroz con tomate',pl:'ryż z pomidorami',sk:['tomate','tomate','cebolla'],kup:'tomate',kol:0xd0502c,mow:['Arroz con tomate. Mis alumnos se equivocan mucho. Yo, cocinando, más.','Ryż z pomidorami. Moi uczniowie często się mylą. A ja przy gotowaniu jeszcze częściej.']},
  {es:'las patatas viudas',pl:'ziemniaki „wdowy” (bez mięsa)',sk:['patata','pimiento','ajo'],kol:0xd89048,mow:['Patatas viudas. Se llaman así porque van sin carne.','„Ziemniaki wdowy”. Nazywają się tak, bo są bez mięsa.']}]},
 luz:{dom:'luz',od:21.5,garnek:0x6a4a90,d:[
  {es:'la sopa de cebolla',pl:'zupa cebulowa',sk:['cebolla','cebolla','ajo'],kol:0xc89858,mow:['Sopa de cebolla. Lloras un poco y luego cenas bien.','Zupa cebulowa. Trochę popłaczesz, a potem dobrze zjesz.']},
  {es:'la crema de calabaza',pl:'krem z dyni',sk:['calabaza','calabaza','cebolla'],kol:0xe8922e,mow:['Crema de calabaza. No es magia: es paciencia.','Krem z dyni. To nie magia, tylko cierpliwość.']}]}};
/* co widać na zdjęciu przy każdej czynności */
export const CZYNY={
 kroi:['cortar','kroić; ciąć',n=>`${n} está cortando la verdura.`,n=>`${n} kroi warzywa.`],
 wsypuje:['echar','wrzucać; nalewać',n=>`${n} está echando la verdura en la olla.`,n=>`${n} wrzuca warzywa do garnka.`],
 miesza:['remover','mieszać',n=>`${n} está removiendo la cena.`,n=>`${n} miesza kolację.`],
 smakuje:['probar','próbować',n=>`${n} está probando la comida.`,n=>`${n} próbuje jedzenia.`],
 naklada:['servir','podawać, nakładać',n=>`${n} está sirviendo la cena.`,n=>`${n} nakłada kolację.`],
 je:['cenar','jeść kolację',n=>`${n} está cenando.`,n=>`${n} je kolację.`],
 sniadanie:['calentar','podgrzewać',n=>`${n} está calentando la leche.`,n=>`${n} podgrzewa mleko.`],
 niesie:['llevar','nieść; nosić',n=>`${n} lleva la compra a casa.`,n=>`${n} niesie zakupy do domu.`],
 wyklada:['guardar','odkładać na miejsce',n=>`${n} está guardando la compra.`,n=>`${n} odkłada zakupy na miejsce.`],
 chrupie:['masticar','żuć, gryźć',n=>`${n} está masticando una zanahoria.`,n=>`${n} gryzie marchewkę.`]};
/* kolacja całej rodziny przy stole w domu młynarza */
export const CENA=[
 {t:'la cena',l:[['trini','Pepa no quiere cebolla.','Pepa nie chce cebuli.','nie'],['carmen','Pepa no tiene boca.','Pepa nie ma buzi.','smiech'],['trini','Por eso no la quiere.','Dlatego jej nie chce.','piers'],['benito','Tiene razón la niña.','Mała ma rację.','tak'],['carmen','Come la tuya y la de Pepa.','Zjedz swoją i Pepy.','wskaz']],pyt:['trini','¿Tú te comes la cebolla?','A ty jesz cebulę?']},
 {t:'la cuchara',l:[['nico','Papá, haces ruido con la cuchara.','Tato, hałasujesz łyżką.','wskaz'],['benito','No soy yo. Es el molino, que me ha enseñado.','To nie ja. To młyn mnie tego nauczył.','wzrusz'],['carmen','Pues enséñale tú a estar callado.','To ty naucz go siedzieć cicho.','biodra'],['nico','Clac, clac, clac.','Klap, klap, klap.','licz'],['carmen','Dos molinos en la mesa. Qué suerte.','Dwa młyny przy stole. Co za szczęście.','obie']]},
 {t:'la noche',l:[['carmen','¿Quién apaga hoy la luz?','Kto dziś gasi światło?','dlon'],['trini','Yo no. Está muy alta.','Ja nie. Jest bardzo wysoko.','nie'],['nico','Yo tampoco. Ya estoy dormido.','Ja też nie. Ja już śpię.','dol'],['benito','Entonces la apaga el sueño.','To zgasi je sen.','smiech'],['carmen','El sueño se llama Carmen, como siempre.','Sen ma na imię Carmen, jak zawsze.','piers']],pyt:['carmen','¿Y en tu casa quién apaga la luz?','A u ciebie w domu kto gasi światło?']}];
/* zmywanie: [co mówi, gdy gracz chce pomóc, co mówi, gdy gracz wytrze talerz] */
export const FRIEGA={
 maria:[['Seca tú. El paño está ahí colgado.','Ty wycieraj. Ścierka tam wisi.'],['Gracias. Mis vacas nunca me ayudan con esto.','Dziękuję. Moje krowy nigdy mi w tym nie pomagają.']],
 benito:[['Carmen cocina, yo friego. Tú seca, si quieres.','Carmen gotuje, ja zmywam. Ty wycieraj, jeśli chcesz.'],['Seco del todo. Ni una gota. Gracias.','Suchy zupełnie. Ani kropli. Dziękuję.']],
 kram:[['Claro. Yo mojo y tú secas. Y mientras, me cuentas algo.','Pewnie. Ja moczę, a ty wycierasz. I przy okazji coś mi opowiesz.'],['Mira qué manos. Si te cansas de tu casa, vente a la mía.','Patrz, jakie zręczne ręce. Jak ci się znudzi twój dom, przyjdź do mojego.']],
 pedro:[['No hace falta. Bueno. Seca.','Nie trzeba. No dobrze. Wycieraj.'],['Bien secado.','Dobrze wytarty.']],
 ines:[['Sí, por favor. Hoy ya he andado bastante.','Tak, proszę. Dziś już się dość nachodziłam.'],['Gracias. Con dos personas se acaba antes.','Dziękuję. We dwoje kończy się szybciej.']],
 luis:[['Con mucho gusto. Yo friego, tú friegas: buen verbo para hoy.','Z przyjemnością. Ja zmywam, ty zmywasz: dobry czasownik na dziś.'],['Un diez. En secar platos no hay nota más alta.','Dziesiątka. Za wycieranie talerzy nie ma wyższej oceny.']],
 luz:[['Hay un hechizo para esto. Se llama agua caliente.','Jest na to zaklęcie. Nazywa się gorąca woda.'],['Qué bien brilla. Eso no lo hace la magia.','Jak ładnie błyszczy. Tego magia nie potrafi.']]};
/* słowa, których nie ma na żadnym modelu od razu widocznym */
export const NAZWY={olla:['la olla','garnek'],tapa:['la tapa','pokrywka'],tabla:['la tabla de cortar','deska do krojenia'],cuchillo:['el cuchillo','nóż'],cuchara:['la cuchara de palo','drewniana łyżka'],cucharon:['el cucharón','chochla'],plato:['el plato hondo','głęboki talerz'],vapor:['el vapor','para (wodna)'],llama:['la llama','płomień'],bolsa:['la bolsa de red','siatka na zakupy'],compra:['la compra','zakupy'],bocadillo:['el bocadillo','kanapka z bagietki'],miga:['la rodaja','plasterek']};
export const JARZYNY={zanahoria:['la zanahoria','marchewka'],cebolla:['la cebolla','cebula'],patata:['la patata','ziemniak'],ajo:['el ajo','czosnek'],tomate:['el tomate','pomidor'],pimiento:['el pimiento','papryka'],calabacin:['el calabacín','cukinia'],calabaza:['la calabaza','dynia'],queso:['el queso','ser'],pan:['el pan','chleb'],naranja:['la naranja','pomarańcza']};
