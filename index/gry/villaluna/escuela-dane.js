/* Lekcje hiszpańskiego w parku (escuela.js): czasy i odmiana prostych czasowników na dwóch tablicach, a na koniec dnia liczba mnoga
   albo zdrobnienia, z rysunkami kredą zrobionymi z modeli 3D (narzedzia/tablica). Pisma we wsi nie ma, więc litery trzymają się tablicy
   tylko dopóty, dopóki ktoś mówi je na głos; po lekcji się osypują.
   Ćwiczenie:
   t – o czym była mowa („Hablábamos de…”);
   a – lewa tablica: {v:'tener', r:[sześć form]} albo {c:[[kiedy, forma]…], v:…} albo {n:[[jedno, drugie]…], v:…};
       *tak* to końcówka (kreda koralowa), _tak_ to miejsce, w którym czasownik się zmienia (kreda zielona);
   b – prawa tablica: {cz: nazwa czasu, os: znak na osi czasu, zd:[zdania]} albo {cz, rys:[[rysunek, podpis]…]};
   l – zdania [kto, po hiszpańsku, po polsku, gest, ile ciszy potem, co wtedy powstaje na tablicy]:
       T tytuł i czas, a0-2 wiersze lewej tablicy, b0 zdanie prawej, r0 rysunek (r2 i r3 ścierają dwa pierwsze);
   q – pytanie do osoby, która siedzi na lekcji: p – pytanie, ok – dobre odpowiedzi (bez znaków i akcentów), re – wzór zamiast ok,
       sl – słowo do notesu, bien – pochwała, pista – wskazówka, fin – odpowiedź, gdy się nie udało.
   Nie pada tu żadne słowo z pustych szyldów (fabula-dane.js), żeby lekcja nie zdradzała zagadek. */
export const DNI=[
/* ---------- 1: teraz ---------- */
[
{t:'el verbo «tener»',a:{v:'tener',r:['ten_g_*o*','t_ie_n*es*','t_ie_n*e*','ten*emos*','ten*éis*','t_ie_n*en*']},b:{cz:'presente',os:'hoy',zd:['Tengo seis años.','Tengo hambre.']},l:[
 ['luis','Hoy, «tener». Un verbo con los bolsillos llenos.','Dziś «tener», czyli mieć. Czasownik z pełnymi kieszeniami.','dlon',.4,'T'],
 ['trini','Yo tengo, tú tienes, él tiene.','Ja mam, ty masz, on ma.','alza',.3,'a0-2'],
 ['nico','Nosotros tenemos, vosotros tenéis, ellos tienen.','My mamy, wy macie, oni mają.','licz',.5,'a3-5'],
 ['luis','¿Qué tienes tú, Trini?','A co ty masz, Trini?','dlon',.4],
 ['trini','Tengo seis años y tengo hambre.','Mam sześć lat i jestem głodna.','licz',.5,'b0 b1'],
 ['nico','Trini es hambre.','Trini jest głód.','smiech'],['luis','No es hambre: tiene hambre. El hambre y los años se tienen.','Nie „jest głód”, tylko „ma głód”: «tiene hambre». Głód i lata po hiszpańsku się „ma”.','piers'],
 ['nico','Yo tengo nueve años y dos moscas.','Ja mam dziewięć lat i dwie muchy.','smiech'],
 ['luis','Las moscas, fuera de clase.','Muchy proszę wyprosić z lekcji.','wskaz']],
 q:{p:['¿Y tú? ¿Tienes hambre, sed o sueño?','A tobie chce się jeść, pić czy spać?'],re:/\bten(go|emos)\b/,fr:1,mal:[[/\b(soy|estoy) (un poco |muy |mucha? )?(hambre|sed|sueno|hambrient\w+|sedient\w+)\b/,'El hambre no se es: se tiene. «Tengo…».','Głodu się nie „jest”, głód się „ma”: «tengo…».']],sl:['tengo','mam'],bien:['«Tengo». Muy bien dicho.','«Tengo». Bardzo dobrze powiedziane.'],pista:['Empieza con «tengo…».','Zacznij od «tengo…».'],fin:['«Tengo hambre», «tengo sueño». Con eso ya se vive.','«Tengo hambre», «tengo sueño». Z tym już da się żyć.']}},
{t:'el verbo «cenar»',a:{v:'cenar',r:['cen*o*','cen*as*','cen*a*','cen*amos*','cen*áis*','cen*an*']},b:{cz:'presente',os:'hoy',zd:['Cenamos a las nueve.','Pepa cena conmigo.']},l:[
 ['luis','«Cenar» es un verbo muy tranquilo. Solo cambia el final.','«Cenar», jeść kolację, to bardzo spokojny czasownik. Zmienia się tylko koniec.','dlon',.4,'T'],
 ['trini','Yo ceno, tú cenas, ella cena.','Ja jem kolację, ty jesz, ona je.','alza',.3,'a0-2'],
 ['nico','Nosotros cenamos, vosotros cenáis, ellos cenan.','My jemy, wy jecie, oni jedzą.','licz',.5,'a3-5'],
 ['luis','«Cen» se queda quieto. Lo que se mueve es la cola.','«Cen» stoi w miejscu. Rusza się ogonek.','wskaz'],
 ['trini','Como un perro contento.','Jak zadowolony pies.','smiech'],
 ['luis','¿A qué hora cenáis en casa?','O której jecie w domu kolację?','dlon',.4],
 ['nico','Cenamos a las nueve.','Kolację jemy o dziewiątej.','tak',.4,'b0'],
 ['trini','Y Pepa cena conmigo.','A Pepa je kolację ze mną.','piers',.5,'b1']],
 q:{p:['¿Y tú? ¿A qué hora cenas?','A u ciebie o której jest kolacja?'],re:/\bcen(o|amos)\b/,fr:1,mal:[[/\byo cenas?\b|^cenas?\b/,'«Cena» es ella. De ti, di «ceno».','«Cena» to ona. O sobie mówi się «ceno».']],sl:['ceno','jem kolację'],bien:['«Ceno». Buena hora. Y a veces, yo repito.','«Ceno». Dobra pora. A ja czasem biorę dokładkę.'],pista:['Empieza con «ceno a las…».','Zacznij od «ceno a las…».'],fin:['«Ceno a las nueve». La «o» soy yo.','«Ceno a las nueve»: jem kolację o dziewiątej. To „o” to ja.']}},
{t:'el verbo «llamar»',a:{v:'llamar',r:['llam*o*','llam*as*','llam*a*','llam*amos*','llam*áis*','llam*an*']},b:{cz:'presente',os:'hoy',zd:['Mamá llama a Trini.','Me llamo Luis.']},l:[
 ['luis','Empezamos con «llamar». Decidlo en voz alta: la letra se sujeta con la voz.','Zaczynamy od «llamar», czyli wołać. Mówcie na głos: litera trzyma się dzięki głosowi.','dlon',.4,'T'],
 ['trini','Yo llamo, tú llamas, él llama.','Ja wołam, ty wołasz, on woła.','alza',.3,'a0-2'],
 ['nico','Nosotros llamamos, vosotros llamáis, ellos llaman.','My wołamy, wy wołacie, oni wołają.','licz',.5,'a3-5'],
 ['luis','Se escribe con elle. Parecen dos eles, pero es una sola letra.','Pisze się przez «elle». Wygląda jak dwa „l”, a to jedna litera.','wskaz'],['luis','¿Quién llama a quién en vuestra casa?','Kto u was w domu kogo woła?','dlon',.4],
 ['nico','Mamá llama a Trini tres veces.','Mama woła Trini trzy razy.','licz',.4,'b0'],
 ['trini','A la cuarta voy.','Za czwartym idę.','biodra'],
 ['luis','Y si digo «me llamo Luis», digo mi nombre.','A gdy mówię «me llamo Luis», podaję swoje imię.','piers',.5,'b1'],
 ['trini','Me llamo Trini y ella se llama Pepa.','Nazywam się Trini, a ona nazywa się Pepa.','piers']],
 q:{p:['¿Y tú? ¿Cómo te llamas?','A ty? Jak się nazywasz?'],re:/\b(me llamo|soy|mi nombre es) \w+/,fr:1,mal:[[/^(yo )?llamo \w+|\bme llama \w+/,'Falta poco: «me llamo…», con «me» y con «o».','Prawie: «me llamo…», z «me» i z „o”.']],sl:['me llamo','nazywam się'],bien:['Eso es. Y en clase te llamamos así.','Właśnie. I tak cię na lekcji wołamy.'],pista:['Di «me llamo…» y tu nombre.','Powiedz «me llamo…» i swoje imię.'],fin:['«Me llamo» y el nombre. Nada más.','«Me llamo» i imię. Nic więcej.']}},
{t:'los gatos',a:{v:'plural',n:[['el gato','los gato*s*'],['la casa','las casa*s*'],['la mosca','las mosca*s*']]},b:{cz:'uno · muchos',rys:[['gato','un gato'],['gatos','tres gato*s*'],['casa','una casa'],['casas','tres casa*s*']]},l:[
 ['luis','Los verbos descansan. ¿Qué hay aquí?','Czasowniki odpoczywają. Co tu jest?','wskaz',.7,'T r0'],
 ['trini','Un gato.','Kot.','alza'],
 ['luis','¿Y aquí?','A tutaj?','wskaz',.7,'r1'],
 ['nico','Tres gatos. Uno no quiere sentarse.','Trzy koty. Jeden nie chce usiąść.','licz'],
 ['luis','Un gato, tres gatos. Solo hace falta una «s».','Jeden kot, trzy koty. Wystarczy samo „s”.','dlon',.5,'a0'],
 ['trini','Una casa, tres casas.','Jeden dom, trzy domy.','alza',.6,'a1 r2 r3'],
 ['luis','Si la palabra acaba en vocal, se le pone una «s».','Gdy słowo kończy się samogłoską, dodaje się „s”.','tak'],
 ['nico','Una mosca, dos moscas.','Jedna mucha, dwie muchy.','smiech',.5,'a2'],
 ['luis','Otra vez las moscas.','Znowu te muchy.','wzrusz']],
 q:{p:['Una silla, dos…','Jedno krzesło, dwa…'],ok:['sillas','dos sillas'],sl:['las sillas','krzesła'],bien:['Dos sillas. Y en una estás tú.','Dwa krzesła. A na jednym jesteś ty.'],pista:['Un gato, dos gatos. Una silla, dos…','«Un gato», «dos gatos». «Una silla», «dos»…'],fin:['Dos sillas. Con una «s» basta.','«Dos sillas». Wystarczy „s”.']}}],
/* ---------- 2: teraz, czasowniki, które chodzą własną drogą ---------- */
[
{t:'el verbo «comer»',a:{v:'comer',r:['com*o*','com*es*','com*e*','com*emos*','com*éis*','com*en*']},b:{cz:'presente',os:'hoy',zd:['Nico come queso.','¿Qué comes tú?']},l:[
 ['luis','«Comer» acaba en «er». Su cola es distinta.','«Comer», czyli jeść, kończy się na „er”. Ma inny ogonek.','dlon',.4,'T'],
 ['trini','Yo como, tú comes, él come.','Ja jem, ty jesz, on je.','alza',.3,'a0-2'],
 ['nico','Nosotros comemos, vosotros coméis, ellos comen.','My jemy, wy jecie, oni jedzą.','licz',.5,'a3-5'],
 ['luis','Con «cenar», «cenas». Con «comer»…','Od «cenar» jest «cenas». Od «comer»…','dlon',.4],
 ['trini','«Comes». Con «e».','«Comes». Z „e”.','tak'],
 ['nico','Yo como queso. ¿Qué comes tú?','Ja jem ser. A ty co jesz?','piers',.4,'b0 b1'],
 ['trini','Yo, tu queso.','Ja jem twój ser.','smiech'],
 ['luis','Gramaticalmente, perfecto.','Pod względem gramatyki: bezbłędnie.','tak']],
 q:{p:['¿Y tú? ¿Qué comes hoy?','A ty? Co dziś jesz?'],re:/\bcom(o|emos)\b/,fr:1,mal:[[/\byo comes?\b|^comes?\b/,'«Come» es él. De ti, di «como».','«Come» to on. O sobie mówi się «como».']],sl:['como','jem'],bien:['«Como». Qué palabra tan buena.','«Como». Jakie dobre słowo.'],pista:['Empieza con «como…».','Zacznij od «como…».'],fin:['«Como fruta», «como queso». Con «o», porque hablas de ti.','«Como fruta», «como queso»: jem owoce, jem ser. Z „o”, bo mówisz o sobie.']}},
{t:'el verbo «ser»',a:{v:'ser',r:['_soy_','_eres_','_es_','_somos_','_sois_','_son_']},b:{cz:'presente',os:'hoy',zd:['¿Quién eres?','Soy Trini.']},l:[
 ['luis','«Ser» es un verbo pequeño. Y muy rebelde.','«Ser», czyli być, to mały czasownik. I bardzo niesforny.','dlon',.4,'T'],
 ['trini','Yo soy, tú eres, él es.','Ja jestem, ty jesteś, on jest.','alza',.3,'a0-2'],
 ['nico','Nosotros somos, vosotros sois, ellos son.','My jesteśmy, wy jesteście, oni są.','licz',.5,'a3-5'],
 ['luis','Aquí no hay cola que valga. Cada uno va por su lado.','Tu żaden ogonek nie pomoże. Każda forma chodzi własną drogą.','wzrusz'],
 ['nico','Y tú, ¿quién eres?','A ty kim jesteś?','wskaz',.4,'b0'],
 ['trini','Soy Trini y soy valiente.','Jestem Trini i jestem odważna.','biodra',.4,'b1'],
 ['nico','Las gallinas dicen otra cosa.','Kury mówią co innego.','smiech'],
 ['luis','Con «ser» decimos quiénes somos.','Czasownikiem «ser» mówimy, kim jesteśmy.','piers']],
 q:{p:['¿Y tú, quién eres?','A ty kim jesteś?'],re:/\bsoy\b/,fr:1,alt:/\bme llamo\b/,sl:['soy','jestem (kimś)'],bien:['Muy bien. Y yo soy tu maestro, al menos esta mañana.','Bardzo dobrze. A ja, przynajmniej dziś rano, uczę cię hiszpańskiego.'],pista:['Empieza con «soy…».','Zacznij od «soy…».'],fin:['«Soy», y luego lo que tú quieras.','«Soy», a dalej, co tylko chcesz.']}},
{t:'el verbo «estar»',a:{v:'estar',r:['est*oy*','est*ás*','est*á*','est*amos*','est*áis*','est*án*']},b:{cz:'presente',os:'hoy',zd:['¿Dónde está Pepa?','Está en mis brazos.']},l:[
 ['luis','«Estar» es primo de «ser»: dice dónde y cómo.','«Estar» to kuzyn «ser», też „być”: mówi, gdzie i jak.','dlon',.4,'T'],
 ['trini','Yo estoy, tú estás, ella está.','Ja jestem, ty jesteś, ona jest.','alza',.3,'a0-2'],
 ['nico','Nosotros estamos, vosotros estáis, ellos están.','My jesteśmy, wy jesteście, oni są.','licz',.5,'a3-5'],
 ['luis','¿Dónde está Pepa?','Gdzie jest Pepa?','dlon',.4,'b0'],
 ['trini','Está en mis brazos.','Mam ją na rękach.','piers',.4,'b1'],
 ['luis','¿Y cómo está?','A jak się czuje?','dlon',.4],
 ['trini','Está cansada. Ha venido a muchas clases.','Jest zmęczona. Była już na wielu lekcjach.','dol'],
 ['nico','Yo también estoy cansado.','Ja też jestem zmęczony.','alza']],
 q:{p:['¿Y tú, cómo estás?','A ty jak się czujesz?'],re:/\bestoy\b/,fr:1,mal:[[/\bsoy (muy |un poco )?(bien|mal|cansad\w+|regular|content\w+|feliz)\b/,'«Soy» dice quién eres. Cómo estás: «estoy…».','«Soy» mówi, kim się jest. O samopoczuciu mówi «estoy…».']],sl:['estoy','jestem (gdzieś, jakoś)'],bien:['«Estoy». Con ese verbo no hay fallo.','«Estoy». Z tym czasownikiem nie ma pudła.'],pista:['Empieza con «estoy…».','Zacznij od «estoy…».'],fin:['«Estoy bien». Corto y educado.','«Estoy bien». Krótko i uprzejmie.']}},
{t:'los árboles',a:{v:'plural',n:[['el árbol','los árbol*es*'],['el rat_ó_n','los raton*es*'],['el color','los color*es*']]},b:{cz:'uno · muchos',rys:[['arbol','un árbol'],['arboles','tres árbol*es*'],['raton','un ratón'],['ratones','tres raton*es*']]},l:[
 ['luis','A ver, ¿qué es esto?','No, co to jest?','wskaz',.6,'T r0'],
 ['nico','Un árbol.','Drzewo.','alza'],
 ['trini','¡Y tres árbols!','I trzy drzewy!','licz',.5,'r1'],
 ['luis','Casi. Esa «l» necesita ayuda: árboles.','Prawie. To „l” potrzebuje pomocy: «árboles», drzewa.','dlon',.5,'a0'],
 ['nico','Si acaba en consonante, se le pone «es».','Gdy słowo kończy się spółgłoską, dodaje się „es”.','tak'],
 ['trini','Un ratón, tres ratones.','Jedna mysz, trzy myszy.','alza',.6,'a1 r2 r3'],
 ['luis','¿Y el acento? En «ratones» ya no está.','A akcent? W «ratones» już go nie ma.','wskaz'],
 ['nico','Se lo han comido los ratones.','Zjadły go myszy.','smiech']],
 q:{p:['Un color, dos…','Jeden kolor, dwa…'],ok:['colores','dos colores'],sl:['los colores','kolory'],bien:['Colores. En mi caja de tizas hay tres.','Kolory. W moim pudełku z kredą są trzy.'],pista:['«Color» acaba en consonante. Un árbol, dos árboles…','«Color» kończy się spółgłoską. «Un árbol», «dos árboles»…'],fin:['Dos colores. Con «es» al final.','«Dos colores». Z „es” na końcu.']}}],
/* ---------- 3: wczoraj, raz ---------- */
[
{t:'la cena de ayer',a:{v:'cenar',r:['cen*é*','cen*aste*','cen*ó*','cen*amos*','cen*asteis*','cen*aron*']},b:{cz:'pretérito indefinido',os:'ayer',zd:['Ayer cené sopa.','Trini cenó dos veces.']},l:[
 ['luis','Hoy viajamos a ayer. No hace falta maleta.','Dziś jedziemy do wczoraj. Walizka niepotrzebna.','mach',.4,'T'],
 ['trini','Yo cené, tú cenaste, ella cenó.','Ja zjadłam kolację, ty zjadłeś, ona zjadła.','alza',.3,'a0-2'],
 ['nico','Nosotros cenamos, vosotros cenasteis, ellos cenaron.','My zjedliśmy, wy zjedliście, oni zjedli.','licz',.5,'a3-5'],
 ['luis','¿«Ceno»? Yo, hoy. ¿«Cenó»? Ella, ayer. El golpe va al final.','«Ceno»? Ja, dziś. «Cenó»? Ona, wczoraj. Akcent pada na koniec.','palmas'],
 ['trini','Ayer cené sopa.','Wczoraj zjadłam na kolację zupę.','piers',.4,'b0'],
 ['nico','Trini cenó dos veces: su sopa y la mía.','Trini zjadła dwie kolacje: swoją zupę i moją.','licz',.5,'b1'],
 ['trini','La tuya estaba sola.','Twoja była sama.','wzrusz']],
 q:{p:['¿Y tú, qué cenaste ayer?','A u ciebie co było wczoraj na kolację?'],re:/\bcen(e|amos)\b/,fr:1,mal:[[/\bayer (yo )?ceno\b|\bceno \w+ ayer\b/,'«Ceno» es hoy. Ayer, el golpe va al final: «cené».','«Ceno» to dziś. Wczoraj akcent pada na koniec: «cené».']],alt:/\b(comi|tome)\b/,sl:['cené','zjeść kolację (ja, wczoraj)'],bien:['«Cené», con el golpe al final. Qué rico.','«Cené», z akcentem na końcu. Pycha.'],pista:['Empieza así: «Ayer cené…».','Zacznij tak: «Ayer cené…».'],fin:['«Ayer cené sopa». Vale para casi todos los días.','«Ayer cené sopa». Pasuje prawie do każdego dnia.']}},
{t:'el viento de ayer',a:{v:'llamar',r:['llam*é*','llam*aste*','llam*ó*','llam*amos*','llam*asteis*','llam*aron*']},b:{cz:'pretérito indefinido',os:'ayer',zd:['Ayer llamó el viento.','Hoy llamamos. Ayer llamamos.']},l:[
 ['luis','«Llamar», también ayer. ¿Os atrevéis?','«Llamar», też wczoraj. Odważycie się?','dlon',.4,'T'],
 ['trini','Yo llamé, tú llamaste, él llamó.','Ja zawołałam, ty zawołałeś, on zawołał.','alza',.3,'a0-2'],
 ['nico','Nosotros llamamos, vosotros llamasteis, ellos llamaron.','My zawołaliśmy, wy zawołaliście, oni zawołali.','licz',.5,'a3-5'],
 ['luis','¿Quién llamó ayer a la puerta?','Kto wczoraj pukał do drzwi?','dlon',.4],
 ['nico','Llamó el viento.','Pukał wiatr.','wzrusz',.4,'b0'],
 ['trini','Yo le abrí. No quiso entrar.','Otworzyłam mu. Nie chciał wejść.','dol'],
 ['nico','«Llamamos» es igual hoy que ayer.','«Llamamos» jest takie samo dziś i wczoraj.','piers',.4,'b1'],
 ['luis','Bien visto. La palabra «ayer» nos saca de dudas.','Dobrze zauważone. Wątpliwości rozwiewa słowo «ayer».','tak']],
 q:{p:['Ayer, Nico y Trini, en mi puerta: toc, toc. ¿Qué hicieron?','Wczoraj Nico i Trini pod moimi drzwiami: puk, puk. Co zrobili?'],re:/\bllamaron\b/,alt:/\b(tocaron|golpearon|dieron)\b/,mal:[[/\bllaman\b|\bllamo\b/,'Son dos, y fue ayer: «llam…».','Jest ich dwoje i to było wczoraj: «llam…».']],sl:['llamaron','wołać, pukać (oni, wczoraj)'],bien:['Llamaron. Y esta vez sí abrimos.','«Llamaron». I tym razem otwieramy.'],pista:['Ellos cenaron, ellos llam…','«Ellos cenaron», «ellos llam»…'],fin:['Ellos llamaron. Suena a mucha gente en la puerta.','«Ellos llamaron». Brzmi jak tłum pod drzwiami.']}},
{t:'el hipo de ayer',a:{v:'tener',r:['t_uv_*e*','t_uv_*iste*','t_uv_*o*','t_uv_*imos*','t_uv_*isteis*','t_uv_*ieron*']},b:{cz:'pretérito indefinido',os:'ayer',zd:['Ayer tuve hipo.','Ayer tuvimos hipo.']},l:[
 ['luis','«Tener» es especial. Ayer se cambió de ropa.','«Tener» jest wyjątkowe. Wczoraj się przebrało.','dlon',.4,'T'],
 ['trini','¿«Yo tení»?','«Yo tení»?','alza',.3],
 ['luis','Buena idea, pero no: «yo tuve».','Dobry pomysł, ale nie: «yo tuve».','smiech',.3,'a0'],
 ['trini','Yo tuve, tú tuviste, él tuvo.','Ja miałam, ty miałeś, on miał.','alza',.3,'a1-2'],
 ['nico','Nosotros tuvimos, vosotros tuvisteis, ellos tuvieron.','My mieliśmy, wy mieliście, oni mieli.','licz',.5,'a3-5'],
 ['trini','Ayer tuve hipo toda la tarde.','Wczoraj przez całe popołudnie miałam czkawkę.','piers',.4,'b0'],
 ['nico','Tuvimos hipo los dos. Me lo contagió.','Mieliśmy czkawkę oboje. Zaraziła mnie.','smiech',.5,'b1'],
 ['luis','Aquí no hay acento. Con el hipo, se ha caído.','Tu nie ma akcentu. Spadł od czkawki.','nie']],
 q:{p:['Trini y tú, ayer: hip, hip. ¿Qué os pasó?','Trini i ty, wczoraj: hik, hik. Co się wam przytrafiło?'],re:/\btuvimos\b/,mal:[[/\btuve\b/,'Eso eres solo tú. Con Trini, sois dos: «tuv…».','To tylko ty. A z Trini jest was dwoje: «tuv…».'],[/\btenimos\b/,'Buena idea, pero se cambió de ropa: «tuv…».','Dobry pomysł, ale się przebrało: «tuv…».']],alt:/\bteniamos\b/,sl:['tuvimos','mieć (my, wczoraj)'],bien:['Tuvimos. Y tuvimos suerte.','«Tuvimos». I mieliśmy szczęście.'],pista:['Empieza por «tuv…» y acaba en «mos».','Zaczyna się na «tuv…», a kończy na «mos».'],fin:['Tuvimos. Ese verbo se aprende con paciencia.','«Tuvimos». Tego czasownika uczy się cierpliwie.']}},
{t:'los peces',a:{v:'plural',n:[['el pe_z_','los pe_c_*es*'],['la nari_z_','las nari_c_*es*'],['la vo_z_','las vo_c_*es*']]},b:{cz:'uno · muchos',rys:[['pez','un pez'],['peces','tres pe_c_*es*']]},l:[
 ['luis','¿Qué nada por aquí?','Co tu pływa?','wskaz',.6,'T r0'],
 ['trini','Un pez.','Ryba.','alza'],
 ['nico','Y aquí, tres peces.','A tu trzy ryby.','licz',.6,'r1'],
 ['luis','La «z» se convierte en «c»: pez, peces.','„Z” zamienia się w „c”: «pez», «peces».','dlon',.5,'a0'],
 ['trini','Una nariz, dos narices.','Jeden nos, dwa nosy.','piers',.4,'a1'],
 ['nico','Tú solo tienes una.','Ty masz tylko jeden.','nie'],
 ['trini','Tú y yo, dos.','Ty i ja mamy dwa.','licz'],
 ['luis','Una voz, dos voces. Y las dos hablan a la vez.','Jeden głos, dwa głosy. I oba mówią naraz.','obie',.5,'a2']],
 q:{p:['Un lápiz, dos…','Jeden ołówek, dwa…'],ok:['lapices','dos lapices'],sl:['los lápices','ołówki'],bien:['Dos lápices. ¡Muy bien!','Dwa ołówki. Bardzo dobrze!'],pista:['Un pez, dos peces. Un lápiz, dos…','«Un pez», «dos peces». «Un lápiz», «dos»…'],fin:['Dos lápices. La «z» se ha vuelto «c».','«Dos lápices». „Z” zmieniło się w „c”.']}}],
/* ---------- 4: dawniej, wiele razy ---------- */
[
{t:'las cenas de antes',a:{v:'cenar',r:['cen*aba*','cen*abas*','cen*aba*','cen*ábamos*','cen*abais*','cen*aban*']},b:{cz:'pretérito imperfecto',os:'antes',zd:['Antes cenaba con mi abuela.','¿Qué cenabais?']},l:[
 ['luis','Hoy hablamos de antes, de lo que pasaba muchas veces.','Dziś mówimy o tym, co było dawniej i zdarzało się wiele razy.','dlon',.4,'T'],
 ['trini','Yo cenaba, tú cenabas, ella cenaba.','Ja jadałam kolację, ty jadałeś, ona jadała.','alza',.3,'a0-2'],
 ['nico','Nosotros cenábamos, vosotros cenabais, ellos cenaban.','My jadaliśmy, wy jadaliście, oni jadali.','licz',.5,'a3-5'],
 ['trini','Suena como una canción.','Brzmi jak piosenka.','smiech'],
 ['luis','Porque se repite. Yo antes cenaba con mi abuela.','Bo się powtarza. Ja dawniej jadałem kolacje z babcią.','piers',.4,'b0'],
 ['nico','¿Y qué cenabais?','A co jadaliście?','alza',.4,'b1'],
 ['luis','Sopa. Siempre sopa.','Zupę. Zawsze zupę.','wzrusz']],
 q:{p:['¿Y tú? Antes, ¿qué cenabas?','A u ciebie co dawniej bywało na kolację?'],re:/\bcenab(a|amos)\b/,fr:1,alt:/\b(comia|tomaba)\b/,mal:[[/\bcene\b/,'Eso fue un día. Muchas noches: «cenaba».','To był jeden dzień. Wiele wieczorów: «cenaba».']],sl:['cenaba','jadać kolację (ja, dawniej)'],bien:['«Cenaba». Todas las noches, como una canción.','«Cenaba». Co wieczór, jak piosenka.'],pista:['Empieza con «antes cenaba…».','Zacznij od «antes cenaba…».'],fin:['«Antes cenaba sopa». Yo cenaba, ella cenaba: es igual.','«Antes cenaba sopa»: dawniej jadało się zupę. «Yo cenaba», «ella cenaba»: tak samo.']}},
{t:'la caracola',a:{v:'llamar',r:['llam*aba*','llam*abas*','llam*aba*','llam*ábamos*','llam*abais*','llam*aban*']},b:{cz:'pretérito imperfecto',os:'antes',zd:['Llamaban con una caracola.','Antes llamaba a los gatos.']},l:[
 ['luis','«Llamar» hace lo mismo que «cenar».','«Llamar» robi to samo co «cenar».','dlon',.4,'T'],
 ['trini','Yo llamaba, tú llamabas, él llamaba.','Ja wołałam, ty wołałeś, on wołał.','alza',.3,'a0-2'],
 ['nico','Nosotros llamábamos, vosotros llamabais, ellos llamaban.','My wołaliśmy, wy wołaliście, oni wołali.','licz',.5,'a3-5'],
 ['luis','Antes, los barcos llamaban con una caracola.','Dawniej łodzie nawoływały muszlą.','obie',.4,'b0'],
 ['trini','¿Y contestaban?','I odpowiadały?','alza',.3],
 ['luis','Si el viento quería, sí.','Jeśli wiatr chciał, to tak.','wzrusz'],
 ['nico','Yo antes llamaba a los gatos. Ahora me llaman ellos.','Ja dawniej wołałem koty. Teraz one wołają mnie.','smiech',.5,'b1']],
 q:{p:['Antes, ¿quién te llamaba a ti para cenar?','Kto dawniej wołał cię na kolację?'],re:/\bllamaban?\b/,fr:1,mal:[[/\bme llamo\b/,'Eso fue una vez. Muchas noches: «me llamaba».','To było raz. Co wieczór: «me llamaba».']],sl:['llamaba','wołać (ja, on, ona, dawniej)'],bien:['«Me llamaba». Y había que ir.','«Me llamaba». I trzeba było iść.'],pista:['Primero, quién. Luego, «me llamaba».','Najpierw kto, potem «me llamaba».'],fin:['«Mi abuela me llamaba». Muchas veces, muchos días.','«Mi abuela me llamaba»: wołała mnie babcia. Wiele razy, wiele dni.']}},
{t:'las gallinas de Trini',a:{v:'tener',r:['ten*ía*','ten*ías*','ten*ía*','ten*íamos*','ten*íais*','ten*ían*']},b:{cz:'pretérito imperfecto',os:'antes',zd:['Antes tenía miedo.','Entonces tenía cinco años.']},l:[
 ['luis','Con «tener», la cola es «ía». Muy suave.','Przy «tener» ogonek to «ía». Bardzo miękki.','dlon',.4,'T'],
 ['trini','Yo tenía, tú tenías, él tenía.','Ja miałam, ty miałeś, on miał.','alza',.3,'a0-2'],
 ['nico','Nosotros teníamos, vosotros teníais, ellos tenían.','My mieliśmy, wy mieliście, oni mieli.','licz',.5,'a3-5'],
 ['trini','Antes yo tenía miedo de las gallinas.','Dawniej bałam się kur.','piers',.4,'b0'],
 ['nico','Eso fue este invierno.','To było tej zimy.','smiech'],
 ['trini','Entonces tenía cinco años.','Wtedy miałam pięć lat.','licz',.5,'b1'],
 ['luis','Los años de antes también se tienen: tenía cinco.','Lata, które się kiedyś miało, też się „ma”: «tenía cinco».','tak']],
 q:{p:['¿Y tú? ¿De qué tenías miedo antes?','A co dawniej budziło w tobie strach?'],re:/\bten(ia|iamos)\b/,fr:1,alt:/\bme daban? miedo\b|\btemia\b/,mal:[[/\btengo\b/,'Eso es ahora. Antes: «tenía…».','To jest teraz. Dawniej: «tenía…».']],sl:['tenía','mieć (ja, dawniej)'],bien:['«Tenía». Y ya no: eso es lo bueno de este tiempo.','«Tenía». A teraz już nie: to w tym czasie jest najlepsze.'],pista:['Empieza con «tenía miedo de…».','Zacznij od «tenía miedo de…».'],fin:['«Tenía miedo de la tormenta», por ejemplo.','Na przykład «tenía miedo de la tormenta»: strach przed burzą.']}},
{t:'los gatitos',a:{v:'diminutivo',n:[['el gato','el gat*ito*'],['la casa','la cas*ita*'],['Pepa','Pep*ita*']]},b:{cz:'grande · pequeño',rys:[['gato','un gato'],['gatito','un gat*ito*'],['casa','una casa'],['casita','una cas*ita*']]},l:[
 ['luis','Este es un gato de los grandes.','To jest duży kot.','wskaz',.6,'T r0'],
 ['trini','¡Y este es un gatito!','A to jest kotek!','alza',.6,'r1'],
 ['luis','Eso: gato, gatito. La palabra se hace pequeña.','Właśnie: «gato», «gatito». Słowo robi się małe.','dlon',.5,'a0'],
 ['nico','Casa, casita.','Dom, domek.','licz',.6,'a1 r2 r3'],
 ['luis','Lo pequeño, o lo que queremos mucho, acaba en «ito» o en «ita».','To, co małe albo co bardzo kochamy, kończy się na «ito» albo «ita».','piers'],
 ['trini','Pepa, Pepita. Trini, Trinita.','Pepa, Pepita. Trini, Trinita.','piers',.4,'a2'],
 ['nico','¿No eras ya grande?','A nie jesteś już duża?','dlon',.3],
 ['trini','Depende del postre.','To zależy od deseru.','biodra']],
 q:{p:['Una mesa pequeña es una…','Mały stół, «mesa», to…'],ok:['mesita','una mesita','mesilla'],sl:['la mesita','stolik'],bien:['Una mesita. Y encima, una tacita.','Stolik. A na nim filiżaneczka.'],pista:['Casa, casita. Mesa…','«Casa», «casita». «Mesa»…'],fin:['Mesita. Ya cabe en cualquier rincón.','«Mesita». Teraz zmieści się w każdym kącie.']}}],
/* ---------- 5: raz czy zawsze ---------- */
[
{t:'la manzana de ayer',a:{v:'comer',r:['com*í*','com*iste*','com*ió*','com*imos*','com*isteis*','com*ieron*']},b:{cz:'pretérito indefinido',os:'ayer',zd:['¿Quién se comió la manzana?','Yo no comí nada.']},l:[
 ['luis','«Comer», ayer, tiene otra cola: «í», «iste», «ió».','«Comer» ma wczoraj inny ogonek: «í», «iste», «ió».','dlon',.4,'T'],
 ['trini','Yo comí, tú comiste, él comió.','Ja zjadłam, ty zjadłeś, on zjadł.','alza',.3,'a0-2'],
 ['nico','Nosotros comimos, vosotros comisteis, ellos comieron.','My zjedliśmy, wy zjedliście, oni zjedli.','licz',.5,'a3-5'],
 ['luis','Ayer dejé aquí una manzana. ¿Quién se comió la manzana?','Wczoraj zostawiłem tu jabłko. Kto je zjadł?','biodra',.4,'b0'],
 ['trini','Yo no comí nada.','Ja nic nie jadłam.','nie',.4,'b1'],
 ['nico','Se la comió Pepa.','Zjadła je Pepa.','wskaz'],
 ['luis','Una muñeca con mucha hambre.','Bardzo głodna lalka.','wzrusz'],
 ['trini','Tuvo un día largo.','Miała długi dzień.','dol']],
 q:{p:['¿Y tú? ¿Qué comiste ayer?','A u ciebie co było wczoraj do jedzenia?'],re:/\bcom(i|imos)\b/,fr:1,alt:/\b(cene|tome)\b/,mal:[[/\bayer (yo )?como\b/,'«Como» es hoy. Ayer, «comí».','«Como» to dziś. Wczoraj «comí».'],[/\byo comio\b|^comio\b/,'«Comió» es él. De ti, «comí».','«Comió» to on. O sobie: «comí».']],sl:['comí','zjeść (ja, wczoraj)'],bien:['«Comí». ¿Y no sería mi manzana?','«Comí». A to aby nie moje jabłko?'],pista:['Empieza con «ayer comí…».','Zacznij od «ayer comí…».'],fin:['«Ayer comí queso». Con la «í» al final.','«Ayer comí queso». Z „í” na końcu.']}},
{t:'la foto y el álbum',a:{v:'¿foto o álbum?',tpl:'zdjęcie czy album?',c:[['ayer','cen*é*'],['antes','cen*aba*'],['ayer','llam*é*'],['antes','llam*aba*'],['ayer','t_uv_*e*'],['antes','ten*ía*']]},b:{cz:'ayer · antes',os:'ayer antes',zd:['Ayer cené pronto.','Antes cenaba en brazos.']},l:[
 ['luis','¿«Cené» o «cenaba»? Depende: ¿pasó y se acabó, o era lo normal?','«Cené» czy «cenaba»? To zależy: stało się i koniec, czy tak zwykle bywało?','dlon',.4,'T'],
 ['nico','Ayer cené pronto. Y se acabó.','Wczoraj zjadłem kolację wcześnie. I koniec.','licz',.4,'a0 b0'],
 ['trini','Antes cenaba en brazos de mamá. Era lo normal.','Dawniej jadałam kolację u mamy na rękach. Tak zwykle bywało.','piers',.4,'a1 b1'],
 ['luis','Eso es: una foto y una costumbre.','Właśnie: zdjęcie i zwyczaj.','tak'],
 ['nico','«Llamé» es la foto.','«Llamé» to zdjęcie.','wskaz',.3,'a2'],
 ['trini','«Llamaba» es el álbum entero.','«Llamaba» to cały album.','obie',.4,'a3'],
 ['luis','Muy bien. Y con «tener»: «tuve» y «tenía».','Bardzo dobrze. A od «tener»: «tuve» i «tenía».','dlon',.5,'a4-5'],
 ['nico','Tenía un caramelo en la mano y vino una gaviota. Ya no está.','Miałem w łapie cukierek i przyleciała mewa. Już go nie ma.','dol']],
 q:{p:['Todas las noches, ¿cené o cenaba?','Co wieczór: «cené» czy «cenaba»?'],ok:['cenaba','yo cenaba','todas las noches cenaba'],sl:['cenaba','jadać kolację (ja, dawniej)'],bien:['Cenaba. El álbum entero.','«Cenaba». Cały album.'],pista:['¿Pasó y se acabó, o era lo normal?','Stało się i koniec, czy tak zwykle bywało?'],fin:['Cenaba. Era lo normal.','«Cenaba». Tak zwykle bywało.']}},
{t:'el verbo «ir»',a:{v:'ir',r:['_voy_','_vas_','_va_','_vamos_','_vais_','_van_']},b:{cz:'presente',os:'hoy',zd:['¿Adónde vas?','Voy al molino.']},l:[
 ['luis','«Ir» no se parece a nada. Ni siquiera a sí mismo.','«Ir», czyli iść, nie przypomina niczego. Nawet siebie.','wzrusz',.4,'T'],
 ['trini','Yo voy, tú vas, ella va.','Ja idę, ty idziesz, ona idzie.','alza',.3,'a0-2'],
 ['nico','Nosotros vamos, vosotros vais, ellos van.','My idziemy, wy idziecie, oni idą.','licz',.5,'a3-5'],
 ['luis','¿Adónde vas después de clase, Nico?','Dokąd idziesz po lekcji, Nico?','dlon',.4,'b0'],
 ['nico','Voy al molino. Vivo allí.','Idę do młyna. Mieszkam tam.','wskaz',.4,'b1'],
 ['trini','Y yo voy detrás.','A ja idę za nim.','tak'],
 ['nico','Porque no sabe el camino.','Bo nie zna drogi.','smiech'],
 ['trini','Sí que lo sé. Va a casa.','Właśnie że znam. Prowadzi do domu.','biodra']],
 q:{p:['¿Y tú? ¿Adónde vas después de clase?','A ty? Dokąd idziesz po lekcji?'],re:/\bv(oy|amos)\b/,fr:1,mal:[[/\byo vas?\b|^vas?\b/,'«Va» es ella. De ti, «voy».','«Va» to ona. O sobie: «voy».']],sl:['voy','idę'],bien:['«Voy». Con esa palabra empieza cualquier viaje.','«Voy». Od tego słowa zaczyna się każda podróż.'],pista:['Empieza con «voy a…».','Zacznij od «voy a…».'],fin:['«Voy al río», «voy a casa». Voy yo, vamos todos.','«Voy al río», «voy a casa»: idę nad rzekę, idę do domu. «Voy» to ja, «vamos» to my wszyscy.']}},
{t:'los barquitos',a:{v:'diminutivo',n:[['el barco','el bar_qu_*ito*'],['el pez','el pe_c_*ecito*'],['un poco','un po_qu_*ito*']]},b:{cz:'grande · pequeño',rys:[['barco','un barco'],['barquito','un bar_qu_*ito*'],['pez','un pez'],['pececito','un pe_c_*ecito*']]},l:[
 ['luis','Un barco de los que cruzan el mar.','Statek z tych, co pływają po morzach.','wskaz',.5,'T r0'],
 ['trini','¡Y un barcito!','I „barcito”!','alza',.5,'r1'],
 ['luis','Eso suena a bar. Este es un barquito.','To brzmi jak bar. A to jest «barquito», łódeczka.','smiech',.5,'a0'],
 ['nico','Con «qu», para que suene igual.','Przez «qu», żeby brzmiało tak samo.','tak'],
 ['luis','Las palabras cortas piden más cola: pez, pececito.','Krótkie słowa proszą o dłuższy ogonek: «pez», «pececito».','dlon',.6,'a1 r2 r3'],
 ['trini','«Pececito» es más largo que el pez.','«Pececito» jest dłuższe od samej ryby.','obie'],
 ['luis','Así es. Cuanto más pequeño, más larga la palabra.','Tak jest. Im mniejsze, tym dłuższe słowo.','piers']],
 q:{p:['Menos que un poco es un…','Mniej niż «un poco», trochę, to «un»…'],re:/\bpoqu(it[oi]n?|itito|illo)\b/,sl:['un poquito','troszeczkę'],bien:['Un poquito. Así se aprende: poquito a poco.','«Un poquito». Tak się właśnie uczymy: po troszeczku.'],pista:['Barco, barquito. Poco…','«Barco», «barquito». «Poco»…'],fin:['Un poquito. También con «qu».','«Un poquito». Też przez «qu».']}}],
/* ---------- 6: jutro ---------- */
[
{t:'la cena de esta noche',a:{v:'ir a cenar',r:['_voy_ a cenar','_vas_ a cenar','_va_ a cenar','_vamos_ a cenar','_vais_ a cenar','_van_ a cenar']},b:{cz:'futuro próximo',os:'mañana',zd:['Voy a cenar tortilla.','Mañana vamos a nadar.']},l:[
 ['luis','Mañana todavía no existe, pero ya tiene palabras.','Jutra jeszcze nie ma, ale ma już swoje słowa.','obie',.4,'T'],
 ['trini','Voy a cenar, vas a cenar, va a cenar.','Zjem kolację, zjesz, zje.','alza',.3,'a0-2'],
 ['nico','Vamos a cenar, vais a cenar, van a cenar.','Zjemy, zjecie, zjedzą.','licz',.5,'a3-5'],
 ['luis','«Cenar» no se mueve. Todo el trabajo lo hace el otro.','«Cenar» ani drgnie. Całą robotę wykonuje to drugie słowo.','wskaz'],
 ['nico','Como Trini cuando fregamos.','Jak Trini, kiedy zmywamy.','smiech'],
 ['trini','Yo soy «cenar».','Ja jestem «cenar».','biodra'],
 ['luis','Esta noche voy a cenar tortilla.','Dziś wieczorem zjem na kolację omlet z ziemniakami.','piers',.4,'b0'],
 ['nico','Y mañana vamos a nadar.','A jutro będziemy pływać.','mach',.5,'b1']],
 q:{p:['¿Y tú, qué vas a hacer mañana?','A co ty będziesz jutro robić?'],re:/\b(voy|vamos) al? \w+/,fr:1,mal:[[/\b(voy|vamos) (?!ar\b|ir\b)\w+(ar|er|ir|arme|erme|irme)\b/,'Falta una letra: «voy a…».','Brakuje jednej litery: «voy a…».']],alt:/\b(?!quiere)\w+(are|ere|ire)(mos)?\b/,sl:['voy a','zamiar: „voy a cenar”, zjem kolację'],bien:['«Voy a…». Suena a buen plan.','«Voy a…». Brzmi jak dobry plan.'],pista:['Empieza con «voy a…».','Zacznij od «voy a…».'],fin:['«Voy a nadar», «voy a dormir». Cualquier plan cabe ahí.','«Voy a nadar», «voy a dormir». Zmieści się tam każdy plan.']}},
{t:'la puerta del maestro',a:{v:'llamar',r:['llamar*é*','llamar*ás*','llamar*á*','llamar*emos*','llamar*éis*','llamar*án*']},b:{cz:'futuro',os:'mañana',zd:['Mañana llamaré a su puerta.','No abriré.']},l:[
 ['luis','También se puede hablar de mañana con una sola palabra: «llamaré».','O jutrze można też mówić jednym słowem: «llamaré».','dlon',.4,'T'],
 ['trini','Yo llamaré, tú llamarás, él llamará.','Ja zawołam, ty zawołasz, on zawoła.','alza',.3,'a0-2'],
 ['nico','Nosotros llamaremos, vosotros llamaréis, ellos llamarán.','My zawołamy, wy zawołacie, oni zawołają.','licz',.5,'a3-5'],
 ['luis','El verbo entero, y detrás la cola. El golpe va al final.','Cały czasownik, a za nim ogonek. Akcent pada na koniec.','wskaz'],
 ['nico','Mañana llamaré a su puerta, don Luis.','Jutro zapukam do pana drzwi.','mach',.4,'b0'],
 ['luis','¿Para qué?','Po co?','dlon',.3],
 ['nico','Para que no haya clase.','Żeby nie było lekcji.','smiech'],
 ['luis','No abriré.','Nie otworzę.','nie',.5,'b1']],
 q:{p:['Mañana, ¿a qué puerta llamarás tú?','Do czyich drzwi jutro zapukasz?'],re:/\bllamar(e|emos)\b/,fr:1,alt:/\bvoy a llamar\b/,mal:[[/\bllame\b/,'«Llamé» es ayer. Mañana, el verbo entero: «llamaré».','«Llamé» to wczoraj. Jutro cały czasownik: «llamaré».']],sl:['llamaré','zawołam; zapukam'],bien:['«Llamaré». Que te abran.','«Llamaré». Oby otworzyli.'],pista:['Empieza con «llamaré a…».','Zacznij od «llamaré a…».'],fin:['«Llamaré a tu puerta». El verbo entero, y el golpe al final.','«Llamaré a tu puerta»: zapukam do twoich drzwi. Cały czasownik, a akcent na końcu.']}},
{t:'la barba de Nico',a:{v:'tener',r:['ten_d_r*é*','ten_d_r*ás*','ten_d_r*á*','ten_d_r*emos*','ten_d_r*éis*','ten_d_r*án*']},b:{cz:'futuro',os:'mañana',zd:['Tendré siete años.','Nico tendrá barba.']},l:[
 ['luis','«Tener» vuelve a hacer de las suyas: se ha perdido una «e».','«Tener» znowu po swojemu: zgubiło jedno „e”.','biodra',.4,'T'],
 ['trini','Yo tendré, tú tendrás, él tendrá.','Ja będę mieć, ty będziesz, on będzie.','alza',.3,'a0-2'],
 ['nico','Nosotros tendremos, vosotros tendréis, ellos tendrán.','My będziemy mieć, wy będziecie, oni będą.','licz',.5,'a3-5'],
 ['trini','Hay una «d» sentada en el sitio de la «e».','Na miejscu „e” siedzi „d”.','wskaz'],
 ['luis','¿Cuántos años tendrás mañana, Trini?','Ile lat będziesz mieć jutro, Trini?','dlon',.4],
 ['trini','Mañana, seis. Pero un día tendré siete años.','Jutro sześć. Ale kiedyś będę miała siedem lat.','licz',.4,'b0'],
 ['nico','Y yo tendré barba, como papá.','A ja będę miał brodę, jak tata.','piers',.5,'b1'],
 ['luis','Eso se ve venir.','Na to się zanosi.','smiech']],
 q:{p:['¿Y tú? ¿Cuántos años tendrás el año que viene?','A ile lat ty będziesz mieć za rok?'],re:/\btendre(mos)?\b/,fr:1,alt:/\bvoy a tener\b|\bcumplire\b/,mal:[[/\btenere\b/,'Con «d» en medio: «tendré».','Z „d” w środku: «tendré».'],[/\bsere\b|\bvoy a ser\b/,'Los años se tienen: «tendré…».','Lata się „ma”: «tendré…».']],sl:['tendré','będę mieć'],bien:['«Tendré». Uno más, como todos.','«Tendré». O jeden więcej, jak każdy.'],pista:['Empieza con «tendré…».','Zacznij od «tendré…».'],fin:['«Tendré un año más». Sin la «e», con la «d».','«Tendré un año más»: będę mieć o rok więcej. Bez „e”, za to z „d”.']}},
{t:'los ratoncitos',a:{v:'diminutivo',n:[['el rat_ó_n','el raton*cito*'],['el árbol','el arbol*ito*'],['el jard_í_n','el jardin*cito*']]},b:{cz:'grande · pequeño',rys:[['raton','un ratón'],['ratoncito','un raton*cito*'],['arbol','un árbol'],['arbolito','un arbol*ito*']]},l:[
 ['luis','Un ratón ya es pequeño. ¿Y si es más pequeño todavía?','Mysz i tak jest mała. A gdy jest jeszcze mniejsza?','wskaz',.6,'T r0'],
 ['trini','Un ratoncito.','Myszka.','alza',.6,'r1 a0'],
 ['luis','Las palabras que acaban en «n» piden «cito».','Słowa zakończone na „n” proszą o «cito».','tak'],
 ['nico','Un árbol, un arbolito.','Drzewo, drzewko.','licz',.6,'a1 r2 r3'],
 ['trini','Nico, Niquito.','Nico, Niquito.','smiech'],
 ['nico','No.','Nie.','nie'],
 ['trini','Niquitito.','Niquitito.','smiech'],
 ['luis','Eso ya no es gramática. Eso es cariño.','To już nie gramatyka. To czułość.','piers']],
 q:{p:['Un jardín pequeño es un…','Mały ogród, «jardín», to…'],re:/\bjardin(cito|illo)\b/,sl:['el jardincito','ogródek'],bien:['Un jardincito. Con dos sillas y un gato.','Ogródek. Z dwoma krzesłami i kotem.'],pista:['Ratón, ratoncito. Jardín…','«Ratón», «ratoncito». «Jardín»…'],fin:['Jardincito. Con «cito», como el ratón.','«Jardincito». Z «cito», jak mysz.']}}],
/* ---------- 7: dziś, już ---------- */
[
{t:'el desayuno de hoy',a:{v:'cenar',r:['_he_ cen*ado*','_has_ cen*ado*','_ha_ cen*ado*','_hemos_ cen*ado*','_habéis_ cen*ado*','_han_ cen*ado*']},b:{cz:'pretérito perfecto',os:'ya',zd:['Hoy he desayunado galletas.','Todavía no hemos comido.']},l:[
 ['luis','Hoy todavía no se ha acabado. Para eso decimos «he cenado».','Dzisiaj jeszcze się nie skończyło. Do tego służy «he cenado».','dlon',.4,'T'],
 ['trini','Yo he cenado, tú has cenado, él ha cenado.','Ja zjadłam już kolację, ty zjadłeś, on zjadł.','alza',.3,'a0-2'],
 ['nico','Nosotros hemos cenado, vosotros habéis cenado, ellos han cenado.','My już zjedliśmy, wy zjedliście, oni zjedli.','licz',.5,'a3-5'],
 ['luis','«Cenado» no cambia. Solo cambia la palabra pequeña.','«Cenado» się nie zmienia. Zmienia się tylko to małe słowo.','wskaz'],
 ['trini','Hoy he desayunado galletas.','Dziś zjadłam na śniadanie herbatniki.','piers',.4,'b0'],
 ['nico','¿Cuántas?','Ile?','dlon',.3],
 ['trini','Eso no entra en la lección.','Tego nie ma w lekcji.','nie'],
 ['nico','Y todavía no hemos comido.','A jeszcze nie jedliśmy obiadu.','dol',.5,'b1']],
 q:{p:['¿Y tú, qué has comido hoy?','A u ciebie co było dziś do jedzenia?'],re:/\bhe(mos)? (\w+ )?\w+(ado|ido|echo|isto)\b/,fr:1,mal:[[/\bhe (como|comer|comi)\b|\byo comido\b/,'Dos palabras: «he» y «comido».','Dwa słowa: «he» i «comido».']],alt:/\b(comi|desayune)\b/,sl:['he comido','jeść (ja, dziś)'],bien:['«He comido». Dos palabras, y ya sabemos que ha sido hoy.','«He comido». Dwa słowa i już wiadomo, że to było dzisiaj.'],pista:['Empieza con «he comido…».','Zacznij od «he comido…».'],fin:['«Hoy he comido fruta». Una palabra pequeña, y luego el verbo.','«Hoy he comido fruta». Najpierw małe słowo, potem czasownik.']}},
{t:'la gaviota',a:{v:'llamar',r:['_he_ llam*ado*','_has_ llam*ado*','_ha_ llam*ado*','_hemos_ llam*ado*','_habéis_ llam*ado*','_han_ llam*ado*']},b:{cz:'pretérito perfecto',os:'ya',zd:['¿Ha llamado alguien?','Ha llamado una gaviota.']},l:[
 ['luis','Lo mismo con «llamar». Ya sabéis el truco.','To samo z «llamar». Znacie już sztuczkę.','dlon',.4,'T'],
 ['trini','Yo he llamado, tú has llamado, ella ha llamado.','Ja wołałam, ty wołałeś, ona wołała.','alza',.3,'a0-2'],
 ['nico','Nosotros hemos llamado, vosotros habéis llamado, ellos han llamado.','My wołaliśmy, wy wołaliście, oni wołali.','licz',.5,'a3-5'],
 ['luis','Escuchad. ¿Ha llamado alguien?','Posłuchajcie. Ktoś wołał?','szept',.7,'b0'],
 ['nico','Ha llamado una gaviota.','Wołała mewa.','wskaz',.4,'b1'],
 ['trini','¿A quién?','Kogo?','dlon',.3],
 ['nico','A otra gaviota. No era para nosotros.','Inną mewę. To nie było do nas.','wzrusz']],
 q:{p:['Nico, en mi puerta, ahora mismo: toc, toc. ¿Qué ha hecho?','Nico pod moimi drzwiami, przed chwilą: puk, puk. Co zrobił?'],re:/\bha llamado\b/,mal:[[/\bhe llamado\b/,'¿Tú? No, Nico. Él «ha…».','Ty? Nie, Nico. On «ha…».']],alt:/\bllamo\b|\bha (tocado|golpeado)\b/,sl:['ha llamado','wołać, pukać (on, ona, dziś)'],bien:['Ha llamado. Y le han abierto.','«Ha llamado». I otworzyli mu.'],pista:['Yo he, tú has, él…','«Yo he», «tú has», «él»…'],fin:['Nico ha llamado. Con «ha».','«Nico ha llamado». Z «ha».']}},
{t:'la suerte de hoy',a:{v:'tener',r:['_he_ ten*ido*','_has_ ten*ido*','_ha_ ten*ido*','_hemos_ ten*ido*','_habéis_ ten*ido*','_han_ ten*ido*']},b:{cz:'pretérito perfecto',os:'ya',zd:['Hoy he tenido suerte.','Hemos tenido una buena mañana.']},l:[
 ['luis','«Tener» y «comer» llevan «ido»: tenido, comido.','«Tener» i «comer» noszą «ido»: «tenido», «comido».','dlon',.4,'T'],
 ['trini','Yo he tenido, tú has tenido, él ha tenido.','Ja miałam, ty miałeś, on miał.','alza',.3,'a0-2'],
 ['nico','Nosotros hemos tenido, vosotros habéis tenido, ellos han tenido.','My mieliśmy, wy mieliście, oni mieli.','licz',.5,'a3-5'],
 ['trini','Hoy he tenido suerte.','Miałam dziś szczęście.','smiech',.4,'b0'],
 ['nico','¿Por qué?','Dlaczego?','dlon',.3],
 ['trini','Porque hoy friegas tú.','Bo dziś ty zmywasz.','wskaz'],
 ['luis','Hemos tenido una buena mañana.','Mieliśmy dobry poranek.','piers',.4,'b1'],
 ['nico','Todavía no ha terminado.','Jeszcze się nie skończył.','dol']],
 q:{p:['¿Y tú? ¿Qué has tenido hoy: suerte, sueño o hambre?','A co dziś przypadło tobie: szczęście, senność czy głód?'],re:/\bhe(mos)? tenido\b/,fr:1,mal:[[/\bhe (tengo|tuve|tener)\b/,'Quítale «er» a «tener» y ponle «ido».','Zabierz «er» ze słowa «tener» i dodaj «ido».']],alt:/\b(tengo|tuve)\b/,sl:['he tenido','mieć (ja, dziś)'],bien:['«He tenido». Y el día no ha terminado.','«He tenido». A dzień jeszcze się nie skończył.'],pista:['Empieza con «hoy he tenido…».','Zacznij od «hoy he tenido…».'],fin:['«Hoy he tenido suerte». «Tenido», como «comido».','«Hoy he tenido suerte»: dopisało mi dziś szczęście. «Tenido» jak «comido».']}},
{t:'los gatitos y los barquitos',a:{v:'plural · diminutivo',n:[['el gatito','los gatito*s*'],['el barquito','los barquito*s*'],['la casita','las casita*s*']]},b:{cz:'uno · muchos',rys:[['gatito','un gatito'],['gatitos','tres gatito*s*'],['barquito','un barquito'],['barquitos','tres barquito*s*']]},l:[
 ['luis','Hoy juntamos dos cosas. ¿Qué es esto?','Dziś łączymy dwie rzeczy. Co to jest?','wskaz',.6,'T r0'],
 ['trini','Un gatito.','Kotek.','alza'],
 ['nico','Y tres gatitos.','I trzy kotki.','licz',.6,'r1 a0'],
 ['luis','Primero lo hacemos pequeño y después hacemos muchos.','Najpierw robimy małe, a potem robimy ich dużo.','dlon'],
 ['trini','Un barquito, tres barquitos.','Łódeczka, trzy łódeczki.','alza',.6,'a1 r2 r3'],
 ['nico','Tres barquitos ya son un puerto.','Trzy łódeczki to już port.','obie'],
 ['luis','Un puertecito.','Porcik.','smiech'],
 ['trini','Con casitas.','Z domkami.','piers',.4,'a2']],
 q:{p:['Un gatito, dos…','Jeden kotek, dwa…'],ok:['gatitos','dos gatitos'],sl:['los gatitos','kotki'],bien:['Dos gatitos. Y los dos quieren tu silla.','Dwa kotki. I oba chcą twoje krzesło.'],pista:['Acaba en vocal: ponle una «s».','Kończy się samogłoską: dodaj „s”.'],fin:['Dos gatitos. La «s» va al final de todo.','«Dos gatitos». „S” stoi na samym końcu.']}}],
/* ---------- 8: wszystkie czasy naraz ---------- */
[
{t:'el verbo «querer»',a:{v:'querer',r:['qu_ie_r*o*','qu_ie_r*es*','qu_ie_r*e*','quer*emos*','quer*éis*','qu_ie_r*en*']},b:{cz:'presente',os:'hoy',zd:['¿Qué quieres?','Quiero otra tiza.']},l:[
 ['luis','En «querer», la «e» se abre como una puerta: «quiero».','W «querer», czyli chcieć, „e” otwiera się jak drzwi: «quiero».','obie',.4,'T'],
 ['trini','Yo quiero, tú quieres, ella quiere.','Ja chcę, ty chcesz, ona chce.','alza',.3,'a0-2'],
 ['nico','Nosotros queremos, vosotros queréis, ellos quieren.','My chcemy, wy chcecie, oni chcą.','licz',.5,'a3-5'],
 ['luis','¿Qué quieres, Trini?','Czego chcesz, Trini?','dlon',.4,'b0'],
 ['trini','Quiero otra tiza.','Chcę jeszcze jedną kredę.','piers',.4,'b1'],
 ['luis','¿Para dibujar?','Żeby rysować?','dlon',.3],
 ['trini','Para tenerla.','Żeby ją mieć.','biodra'],
 ['nico','Nosotros queremos recreo.','My chcemy przerwy.','alza']],
 q:{p:['¿Y tú, qué quieres?','A ty czego chcesz?'],re:/\b(quiero|queremos|quisiera)\b/,fr:1,mal:[[/\bquieres?\b/,'«Quiere» es ella. De ti, «quiero».','«Quiere» to ona. O sobie: «quiero».']],sl:['quiero','chcę'],bien:['«Quiero». Si se pide así, casi siempre llega.','«Quiero». Gdy się tak prosi, prawie zawsze się dostaje.'],pista:['Empieza con «quiero…».','Zacznij od «quiero…».'],fin:['«Quiero agua», «quiero dormir». Ese verbo sirve para todo.','«Quiero agua», «quiero dormir». Ten czasownik przydaje się do wszystkiego.']}},
{t:'el castillo',a:{v:'hacer',r:['ha_r_*é*','ha_r_*ás*','ha_r_*á*','ha_r_*emos*','ha_r_*éis*','ha_r_*án*']},b:{cz:'futuro',os:'mañana',zd:['Mañana hará sol.','Haremos un castillo.']},l:[
 ['luis','«Hacer», mañana, se encoge: no «haceré», sino «haré».','«Hacer», robić, jutro się kurczy: nie «haceré», tylko «haré».','dlon',.4,'T'],
 ['trini','Yo haré, tú harás, él hará.','Ja zrobię, ty zrobisz, on zrobi.','alza',.3,'a0-2'],
 ['nico','Nosotros haremos, vosotros haréis, ellos harán.','My zrobimy, wy zrobicie, oni zrobią.','licz',.5,'a3-5'],
 ['luis','Mañana hará sol.','Jutro będzie słońce.','wskaz',.4,'b0'],
 ['trini','Entonces haremos un castillo de arena.','To zbudujemy zamek z piasku.','obie',.4,'b1'],
 ['nico','Yo haré el foso.','Ja zrobię fosę.','piers'],
 ['trini','Y yo haré de reina.','A ja będę robić za królową.','biodra'],
 ['luis','El trabajo, bien repartido, como siempre.','Praca jak zawsze sprawiedliwie podzielona.','wzrusz']],
 q:{p:['¿Y tú? ¿Qué harás mañana si hace sol?','A ty? Co zrobisz jutro, jeśli będzie słońce?'],re:/\bhar(e|emos)\b/,fr:1,mal:[[/\bhacere\b/,'Se encoge: «haré».','Kurczy się: «haré».']],alt:/\bvoy a \w+|\b(?!quiere)\w+(are|ere|ire)(mos)?\b|\bire\b/,sl:['haré','zrobię'],bien:['«Haré». Y lo harás bien.','«Haré». I dobrze ci to pójdzie.'],pista:['Empieza con «haré…». Por ejemplo, un castillo.','Zacznij od «haré…». Na przykład zamek.'],fin:['«Haré un castillo». Corto, para no cansarse.','«Haré un castillo». Krótko, żeby się nie zmęczyć.']}},
{t:'una sopa en cinco tiempos',a:{v:'cenar',c:[['ayer','cen*é*'],['antes','cen*aba*'],['hoy','cen*o*'],['hoy, ya','_he_ cen*ado*'],['mañana','cenar*é*']]},b:{cz:'todos los tiempos',os:'ayer antes hoy ya mañana',zd:['Ayer cené sopa.','Mañana cenaré tortilla.']},l:[
 ['luis','Un verbo puede viajar por toda la semana.','Czasownik może podróżować przez cały tydzień.','mach',.4,'T'],
 ['nico','Ayer cené sopa.','Wczoraj jadłem na kolację zupę.','piers',.3,'a0 b0'],
 ['trini','Antes cenaba en brazos.','Dawniej jadałam kolację na rękach.','piers',.3,'a1'],
 ['nico','Hoy ceno a las nueve.','Dziś jem kolację o dziewiątej.','licz',.3,'a2'],
 ['luis','¿Y si ya has terminado el postre?','A gdy deser już zjedzony?','dlon',.3],
 ['trini','Ya he cenado.','Już po kolacji.','smiech',.3,'a3'],
 ['nico','Y mañana cenaré tortilla.','A jutro na kolację zjem omlet z ziemniakami.','mach',.4,'a4 b1'],
 ['luis','Cinco tiempos y una sola sopa.','Pięć czasów i jedna zupa.','licz'],
 ['trini','Se va a enfriar.','Wystygnie.','dol']],
 q:{p:['¿Y tú? ¿Qué cenarás mañana?','A u ciebie co będzie jutro na kolację?'],re:/\bcenar(e|emos)\b/,fr:1,mal:[[/\bcene\b|\bmanana (yo )?ceno\b/,'«Cené» ya pasó. Mañana, el verbo entero: «cenaré».','«Cené» już minęło. Jutro cały czasownik: «cenaré».']],alt:/\bvoy a cenar\b|\bcomere\b/,sl:['cenaré','zjem kolację'],bien:['«Cenaré». Mañana siempre lleva la cola larga.','«Cenaré». Jutro zawsze ma dłuższy ogonek.'],pista:['Empieza con «mañana cenaré…».','Zacznij od «mañana cenaré…».'],fin:['«Mañana cenaré sopa». El verbo entero y la «é».','«Mañana cenaré sopa». Cały czasownik i „é”.']}},
{t:'los pececitos',a:{v:'plural · diminutivo',n:[['el pececito','los pececito*s*'],['el arbolito','los arbolito*s*'],['el ratoncito','los ratoncito*s*']]},b:{cz:'uno · muchos',rys:[['pececito','un pececito'],['pececitos','tres pececito*s*'],['arbolito','un arbolito'],['arbolitos','tres arbolito*s*']]},l:[
 ['luis','Y ahora, el mar. ¿Qué es esto?','A teraz morze. Co to jest?','wskaz',.6,'T r0'],
 ['nico','Un pececito.','Rybka.','alza'],
 ['trini','Y tres pececitos.','I trzy rybki.','licz',.6,'r1 a0'],
 ['luis','Decidlo deprisa, sin que se os escape ninguno.','Powiedzcie to szybko, tak żeby żadna nie uciekła.','dlon'],
 ['nico','Pececitos, pececitos, pecesitos…','Rybki, rybki, ribki…','smiech'],
 ['trini','¡Se te ha escapado uno!','Jedna ci uciekła!','wskaz'],
 ['luis','Un arbolito, tres arbolitos.','Drzewko, trzy drzewka.','dlon',.6,'a1 r2 r3'],
 ['trini','Y debajo, los ratoncitos.','A pod nimi myszki.','dol',.4,'a2']],
 q:{p:['Un ratoncito, dos…','Jedna myszka, dwie…'],ok:['ratoncitos','dos ratoncitos'],sl:['los ratoncitos','myszki'],bien:['Dos ratoncitos. Y no se ha escapado ninguno.','Dwie myszki. I żadna nie uciekła.'],pista:['Acaba en vocal: ponle una «s».','Kończy się samogłoską: dodaj „s”.'],fin:['Dos ratoncitos. Pequeños y muchos.','«Dos ratoncitos». Małe i dużo.']}}]];

/* początek i koniec: 1 – rano, 2 – po przerwie */
export const POCZATEK={
 1:[[['luis','Buenos días. A ver esas caras.','Dzień dobry. Pokażcie te buzie.','mach'],['nico','Buenos días, don Luis.','Dzień dobry panu.','alza'],['trini','Pepa también ha venido.','Pepa też przyszła.','piers']],
    [['luis','Buenos días. La letra dura lo que dura la voz. ¿Preparados?','Dzień dobry. Litera trwa tyle, ile trwa głos. Gotowi?','obie'],['trini','¡Preparados!','Gotowi!','alza'],['nico','Yo casi.','Ja prawie.','wzrusz']],
    [['luis','Buenos días. ¿Quién ha traído una palabra nueva?','Dzień dobry. Kto przyniósł nowe słowo?','dlon',.5],['trini','Yo. «Tatarabuela».','Ja. „Praprababcia”.','alza'],['luis','Esa no cabe en la pizarra. Muy bien.','To się nie zmieści na tablicy. Bardzo dobrze.','smiech']]],
 2:[[['luis','Se acabó el recreo. Cada uno a su silla.','Koniec przerwy. Każdy na swoje krzesło.','palmas'],['trini','Pepa quiere jugar más.','Pepa chce się jeszcze bawić.','dol']],
    [['luis','Venga, a la sombra otra vez.','No, z powrotem do cienia.','mach'],['nico','He ganado cinco canicas.','Wygrałem pięć kulek.','licz'],['luis','¿Contra quién?','Z kim?','dlon',.4],['nico','Contra mí.','Ze sobą.','piers']],
    [['luis','¿Seguimos?','Idziemy dalej?','dlon',.4],['trini','Seguimos.','Idziemy dalej.','tak']]]};
export const KONIEC={
 1:[[['luis','Descanso. Las letras ya se han ido al recreo.','Przerwa. Litery już poszły na przerwę.','wskaz'],['trini','¡Bien!','Hura!','palmas']],
    [['luis','A jugar un rato. Y sin subir al árbol.','Idźcie się pobawić. I bez wchodzenia na drzewo.','wskaz'],['nico','¿Ni un poco?','Ani trochę?','dlon']]],
 2:[[['luis','Por hoy basta. Guardad los verbos en la cabeza, que aquí no aguantan.','Na dziś wystarczy. Schowajcie czasowniki w głowie, bo tu się nie utrzymają.','mach'],['nico','Adiós, don Luis.','Do widzenia panu.','mach'],['trini','Pepa dice adiós.','Pepa mówi do widzenia.','mach']],
    [['luis','Contadle a mamá un verbo de hoy. Y ahora… colorín, colorado…','Opowiedzcie mamie jeden dzisiejszy czasownik. A teraz… «colorín, colorado»…','obie',.3],['trini','¡Esta clase se ha acabado!','I tu lekcja się skończyła! (tak kończą się hiszpańskie bajki)','palmas']],[['luis','Colorín, colorado…','«Colorín, colorado»… (tak kończą się hiszpańskie bajki)','mach',.3],['nico','¡Esta clase se ha acabado!','Ta lekcja się skończyła!','alza'],['trini','Yo le voy a contar a mamá tres verbos.','Ja opowiem mamie trzy czasowniki.','licz']]]};
/* gdy osoba na krześle nie wie: kto odpowiada za nią; gdy odpowie dobrze: dzieci */
export const BRAWO=[['trini','¡Bien!','Brawo!'],['nico','¡Eso es!','Właśnie!'],['trini','¡Lo sabía!','Wiedziałam!'],['nico','Muy bien.','Bardzo dobrze.']];
/* po pierwszym ćwiczeniu litery spadają, a dopiero potem jest pytanie */
export const SPADA=[[['trini','¡Se ha caído todo!','Wszystko spadło!','obie',.3],['luis','No importa. Está en la cabeza.','Nic nie szkodzi. Zostało w głowie.','dlon',.3]],
  [['nico','Otra vez vacías.','Znowu puste.','wzrusz',.3],['luis','Mejor. Ahora, de memoria.','Tym lepiej. Teraz z pamięci.','tak',.3]],
  [['trini','Pepa lo ha visto caer.','Pepa widziała, jak spada.','dol',.3],['luis','¿Y se acuerda?','I pamięta?','dlon',.3]],
  [['nico','Ya no hay nada que mirar.','Nie ma już na co patrzeć.','dol',.3],['luis','Pues ahora se escucha.','To teraz się słucha.','tak',.3]]];
/* gdy odpowiedź wyszła dopiero za wzorem, i gdy jeszcze nie wyszła */
export const PO_WZORZE=[['Eso es.','Właśnie tak.'],['Ahora sí.','Teraz tak.'],['Así se dice.','Tak się mówi.']],INNYM_RAZEM=[['No pasa nada. Otro día sale.','Nic nie szkodzi. Innym razem wyjdzie.'],['Poco a poco. Ya saldrá.','Po trochu. W końcu wyjdzie.']];
export const AHORA_TU=['Ahora tú.','Teraz ty.'],DE_OTRO_DIA=['Y una de otro día.','I jeszcze jedno, z innego dnia.'],TAMBIEN=['Eso también se dice. Ahora, con la palabra de hoy.','Tak też się mówi. A teraz z dzisiejszym słowem.'],ENTERA=['Bien. Ahora, la frase entera.','Dobrze. A teraz całym zdaniem.'];
/* do kogoś, kto stoi obok; do kogoś, kto pyta w czasie lekcji */
export const SIENTATE=[['Siéntate con nosotros. Hay sillas libres.','Usiądź z nami. Są wolne krzesła.'],['Hay sitio a la sombra. ¿Te sientas?','Jest miejsce w cieniu. Siadasz?']];
export const EN_CLASE={luis:['Estamos en clase. Siéntate, si quieres, y pregúntame.','Mamy lekcję. Usiądź, jeśli chcesz, i pytaj.'],nico:['Chis. Estamos en clase.','Cii. Mamy lekcję.'],trini:['Ahora no puedo. Estoy aprendiendo.','Teraz nie mogę. Uczę się.']};
export const NO_SE={es:'No lo sé.',pl:'Nie wiem.',tem:['no sé','nie wiem','']};
/* czynności, które widać na zdjęciach */
export const ROBI={escribe:['escribir','pisać','{i} está escribiendo un verbo en la pizarra.','{i} pisze na tablicy czasownik.'],dibuja:['dibujar','rysować','{i} está dibujando en la pizarra.','{i} rysuje na tablicy.'],uczy:['enseñar','uczyć (kogoś); pokazywać','{i} está enseñando a los niños.','{i} uczy dzieci.'],slucha:['escuchar','słuchać','{i} está escuchando al maestro.','{i} słucha nauczyciela.'],reka:['levantar la mano','podnosić rękę','{i} está levantando la mano.','{i} podnosi rękę.'],uczy_sie:['aprender','uczyć się','{i} está aprendiendo un verbo.','{i} uczy się czasownika.'],palmas:['dar palmas','klaskać','{i} está dando palmas.','{i} klaszcze.']};
/* co mówią o szkole, gdy lekcji akurat nie ma */
export const SZKOLA_SLOWA=[['la pizarra','tablica szkolna'],['la tiza','kreda'],['el verbo','czasownik'],['la clase','lekcja; klasa'],['el recreo','przerwa (w szkole)'],['conjugar','odmieniać (czasownik)']];
/* „czy dobrze rozumiesz?”: Luis pyta o to osobę na krześle, zanim zada właściwe pytanie. Po „tak” sprawdza, po „nie” albo „trochę” tłumaczy jeszcze raz, prościej. */
export const ENTIENDES=[['¿Lo entiendes?','Rozumiesz to?'],['¿Vas bien hasta aquí?','Nadążasz do tego miejsca?'],['¿Se ve claro o lo repito?','Czy to jasne, czy mam powtórzyć?'],['Y tú, ¿me sigues?','A ty nadążasz za mną?']];
export const ENT_ODP=[{es:'Sí, lo entiendo.',pl:'Tak, rozumiem.',tem:['sí','tak, rozumiem','']},{es:'No lo entiendo.',pl:'Nie rozumiem.',tem:['no entiendo','nie rozumiem','']}];
export const ENT_SI=[['Bien. Entonces, dime.','Dobrze. To powiedz.'],['Me alegro. Vamos a verlo.','Cieszę się. Sprawdźmy.'],['Perfecto. A ver.','Świetnie. Zobaczmy.']],ENT_NO=[['No pasa nada. Otra vez, despacio.','Nic nie szkodzi. Jeszcze raz, powoli.'],['Para eso estoy. Mira.','Od tego tu jestem. Popatrz.'],['Has hecho bien en decirlo. Mira.','Dobrze, że to mówisz. Popatrz.']];
