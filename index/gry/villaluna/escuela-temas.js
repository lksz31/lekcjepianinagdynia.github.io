/* Druga część lekcji w parku (życzenia OP): wyjątki, czasowniki z „se”, dopełnienia, tryb rozkazujący, ciekawostki, a na końcu subjuntivo,
   i spis tematów, o które można poprosić Luisa zamiast tego, co miał w planie. Budowa ćwiczenia jest opisana w escuela-dane.js; tu dochodzi:
   a.tpl – tytuł po polsku; a.pl – tłumaczenia sześciu form; a.baz – samo znaczenie, gdy osoba i czas wynikają z miejsca na tablicy;
   a.os, a.ospl – inne podpisy zamiast yo, tú, él; w a.c i a.n trzeci i czwarty wyraz to tłumaczenia; b.czpl – nazwa czasu po polsku;
   b bez os – sama nazwa i dwa albo trzy zdania, bez osi dnia; s – to samo jeszcze raz, prościej (gdy ktoś powie, że nie rozumie). */
const DLA=['a mí','a ti','a él, a ella','a nosotros','a vosotros','a ellos, a ellas'],DLA_PL=['mnie, mi','tobie, ci','jemu, jej','nam','wam','im'];
export const NUEVOS={
/* ---------- teraz: wyjątki ---------- */
pre:[
{t:'los verbos que cambian con «yo»',a:{v:'con «yo»',tpl:'przy „ja”',c:[['hacer','ha_g_*o*','robię','robić'],['poner','pon_g_*o*','kładę','kłaść'],['salir','sal_g_*o*','wychodzę','wychodzić'],['saber','_sé_','wiem','wiedzieć'],['ver','v_e_*o*','widzę','widzieć'],['dar','d_oy_','daję','dawać']]},b:{cz:'excepciones',czpl:'wyjątki',os:'hoy',zd:['Yo hago, tú haces.','Yo sé, tú sabes.']},s:['Yo hago, yo pongo, yo salgo. Con «yo», una «g». Tú haces, tú pones, tú sales: sin «g».','«Yo hago», «yo pongo», «yo salgo». Przy „ja” jest „g”. «Tú haces», «tú pones», «tú sales»: już bez „g”.'],l:[
 ['luis','Hay verbos muy formales que, con «yo», hacen travesuras.','Są bardzo porządne czasowniki, które przy „ja” psocą.','dlon',.4,'T'],
 ['trini','Hacer: yo hago. Poner: yo pongo.','Robić: robię. Kłaść: kładę.','alza',.3,'a0-1'],
 ['nico','Salir: yo salgo. Siempre el primero.','Wychodzić: wychodzę. Zawsze pierwszy.','piers',.4,'a2'],
 ['luis','Con «yo» les sale una «g». Con los demás, nada: tú haces, él hace.','Przy „ja” wyskakuje im „g”. U reszty nic: «tú haces», «él hace».','wskaz',.5,'b0'],
 ['trini','Saber: yo sé. ¿Y la «g»?','Wiedzieć: wiem. A gdzie „g”?','dlon',.4,'a3'],
 ['luis','Esa se ha ido con «salir».','Poszło sobie razem z «salir».','smiech'],
 ['nico','Ver: yo veo. Dar: yo doy.','Widzieć: widzę. Dawać: daję.','licz',.4,'a4-5'],
 ['trini','Yo sé una cosa que tú no sabes.','Ja wiem coś, czego ty nie wiesz.','biodra',.4,'b1'],
 ['nico','¿El qué?','Co takiego?','dlon'],
 ['trini','Que ya casi es el recreo.','Że już prawie przerwa.','alza']],
 q:{p:['¿Y tú? ¿Qué haces los domingos?','A ty? Co robisz w niedziele?'],re:/\b(hago|salgo|pongo)\b/,fr:1,mal:[[/\byo (haces?|sales?|pones?)\b|\b(haco|salo|pono)\b/,'Con «yo» sale una «g»: «hago», «salgo».','Przy „ja” wyskakuje „g”: «hago», «salgo».']],alt:/\b(veo|doy|duermo|leo|descanso|voy|juego|trabajo|toco|cocino|como|nado|ceno|canto)\b/,sl:['hago','robię'],bien:['«Hago», «salgo», «pongo». La «g» está en su sitio.','«Hago», «salgo», «pongo». „G” jest na swoim miejscu.'],pista:['Empieza con «hago…» o con «salgo…».','Zacznij od «hago…» albo od «salgo…».'],fin:['«Los domingos salgo a pasear». La «g» solo sale con «yo».','«Los domingos salgo a pasear»: w niedziele wychodzę na spacer. To „g” pokazuje się tylko przy „ja”.']}},
{t:'las palabras que engañan',a:{v:'¿el o la?',tpl:'„el” czy „la”?',n:[['l_a_ mano','l_as_ manos','ręka, dłoń','ręce, dłonie'],['_el_ día','l_os_ días','dzień','dni'],['_el_ agua','l_as_ aguas','woda','wody']]},b:{cz:'excepciones',czpl:'wyjątki',zd:['La mano está fría.','El problema es pequeño.','El agua está fría.']},s:['Mano acaba en «o», pero es «la mano». Día acaba en «a», pero es «el día».','«Mano» kończy się na „o”, a mówi się «la mano». «Día» kończy się na „a”, a mówi się «el día».'],l:[
 ['luis','Lo que acaba en «o» suele ser «el», y lo que acaba en «a», «la». Casi siempre.','To, co kończy się na „o”, zwykle ma «el», a to, co na „a”, «la». Prawie zawsze.','dlon',.4,'T'],
 ['nico','Siempre hay un «casi».','Zawsze jest jakieś „prawie”.','wzrusz'],
 ['luis','A ver esa mano. Acaba en «o», y es «la mano».','Pokażcie tę dłoń. Kończy się na „o”, a mówimy «la mano».','wskaz',.4,'a0'],
 ['trini','La mano está fría.','Dłoń jest zimna.','alza',.4,'b0'],
 ['luis','«Día» acaba en «a», pero decimos «el día».','«Día», dzień, kończy się na „a”, ale mówimy «el día».','dlon',.4,'a1'],
 ['nico','Claro. ¡Buenos días!','No jasne. «¡Buenos días!»','mach'],
 ['luis','Y «el problema». Por suerte, es pequeño.','I «el problema». Na szczęście jest mały.','smiech',.4,'b1'],
 ['trini','¿Y el agua? El agua está fría.','A woda? Woda jest zimna.','dlon',.4,'b2'],
 ['luis','Es femenina, pero «la agua» suena a tropezón. Decimos «el agua» y, luego, «las aguas».','Jest rodzaju żeńskiego, ale «la agua» brzmi jak potknięcie. Mówimy «el agua», a potem «las aguas».','tak',.5,'a2']],
 q:{p:['¿Cómo se dice: el mano o la mano?','Jak się mówi: „el mano” czy „la mano”?'],re:/^(?!.*\bo la mano\b).*\bla mano\b/,sl:['la mano','ręka, dłoń'],bien:['La mano. Y con ella se saluda.','«La mano». I nią się macha na powitanie.'],pista:['Acaba en «o», pero es de las que engañan.','Kończy się na „o”, ale to jedno z tych, które zwodzą.'],fin:['La mano. Es una de las que engañan.','«La mano». To jedno z tych zwodniczych słów.']}}],
/* ---------- jutro: wyjątki i zgadywanie ---------- */
fut:[
{t:'los futuros rebeldes',a:{v:'futuros rebeldes',tpl:'niesforne formy przyszłe',c:[['tener','ten_d_r*é*','będę mieć','mieć'],['venir','ven_d_r*é*','przyjdę','przychodzić'],['poner','pon_d_r*é*','położę','kłaść'],['salir','sal_d_r*é*','wyjdę','wychodzić'],['poder','po_dr_*é*','dam radę','móc'],['decir','d_ir_*é*','powiem','mówić']]},b:{cz:'futuro',os:'mañana',zd:['Mañana vendré.','Te lo diré luego.']},s:['Tener: tendré. Venir: vendré. Se mete una «d». Lo demás no cambia.','«Tener»: «tendré». «Venir»: «vendré». Wciska się „d”. Reszta się nie zmienia.'],l:[
 ['luis','El futuro usa el verbo entero: cenaré, llamaré. Menos unos pocos cabezotas.','Czas przyszły używa całego czasownika: «cenaré», «llamaré». Oprócz kilku uparciuchów.','dlon',.4,'T'],
 ['nico','Tendré, vendré, pondré.','Będę mieć, przyjdę, położę.','licz',.4,'a0-2'],
 ['luis','Pierden una vocal y se les mete una «d».','Gubią samogłoskę i wciska im się „d”.','wskaz'],
 ['trini','Tendré, vendré, pondré, saldré. ¡Parece un tambor!','«Tendré», «vendré», «pondré», «saldré». Zupełnie jak bęben!','palmas',.4,'a3'],
 ['nico','Poder: podré. Decir: diré.','Móc: dam radę. Mówić: powiem.','alza',.4,'a4-5'],
 ['luis','¿Quién vendrá mañana a clase?','Kto przyjdzie jutro na lekcję?','dlon',.4],
 ['trini','Yo vendré. Pepa dirá que le duele algo.','Ja przyjdę. Pepa powie, że coś ją boli.','alza',.4,'b0'],
 ['nico','¿Qué le duele?','Co ją boli?','dlon'],
 ['trini','Te lo diré luego.','Powiem ci później.','biodra',.4,'b1']],
 q:{p:['¿Vendrás mañana a clase?','Przyjdziesz jutro na lekcję?'],re:/\bvendre(mos)?\b/,fr:1,mal:[[/\bvenire\b/,'Con una «d» en medio: «vendré».','Z „d” w środku: «vendré».']],esp:[[/\bno (\w+ )?vendre\b/,'Pues te guardo la silla igual.','To i tak przytrzymam ci krzesło.']],alt:/\bvoy a venir\b|\b(aqui )?estare\b|\bno puedo\b/,sl:['vendré','przyjdę'],bien:['«Vendré». Te tomo la palabra.','«Vendré». Trzymam za słowo.'],pista:['Di «sí, ven…». Como «tendré»: con una «d» en medio.','Powiedz «sí, ven…». Jak «tendré»: z „d” w środku.'],fin:['«Sí, vendré». Con «d», para que no se escape.','«Sí, vendré»: tak, przyjdę. Z „d”, żeby nie uciekło.']}},
{t:'el futuro para adivinar',a:{v:'ser',tpl:'być (kimś, jakimś)',r:['ser*é*','ser*ás*','ser*á*','ser*emos*','ser*éis*','ser*án*'],pl:'będę|będziesz|będzie; pewnie jest|będziemy|będziecie|będą; pewnie są'},b:{cz:'futuro',os:'hoy',zd:['¿Qué hora será?','Será un ratón.']},s:['«Es un ratón»: lo sé. «Será un ratón»: no lo sé, lo adivino.','«Es un ratón»: wiem to, to mysz. «Será un ratón»: nie wiem, zgaduję, że to pewnie mysz.'],l:[
 ['luis','Un secreto: el futuro también sirve para adivinar.','Sekret: czas przyszły służy też do zgadywania.','mach',.4,'T'],
 ['trini','Yo seré, tú serás, él será.','Ja będę, ty będziesz, on będzie.','alza',.3,'a0-2'],
 ['nico','Nosotros seremos, vosotros seréis, ellos serán.','My będziemy, wy będziecie, oni będą.','licz',.5,'a3-5'],
 ['luis','No tengo reloj. ¿Qué hora será?','Nie mam zegarka. Która to może być godzina?','dlon',.5,'b0'],
 ['nico','Será la hora de comer.','Pewnie pora na jedzenie.','piers'],
 ['luis','No lo sabe, lo adivina. Para eso vale «será».','On nie wie, on zgaduje. Do tego służy «será».','tak'],
 ['trini','¿Y ese ruido? Será un ratón.','A ten hałas? To pewnie mysz.','dlon',.4,'b1'],
 ['nico','Será mi barriga.','To pewnie mój brzuch.','smiech']],
 q:{p:['¿Qué hora será ahora? Adivina.','Która może być teraz godzina? Zgadnij.'],re:/\bseran? (\w+ ){0,2}(la|las|mediodia|temprano|tarde|pronto|hora)\b/,fr:1,alt:/\b(son|es) (casi )?las? \w+/,sl:['será','będzie; pewnie jest'],bien:['Por ahí andará. Muy bien adivinado.','Coś koło tego. Bardzo dobrze zgadnięte.'],pista:['Empieza con «serán las…».','Zacznij od «serán las…».'],fin:['Serán las diez, más o menos. El sol lo sabe mejor.','Jest pewnie dziesiąta, mniej więcej. Słońce wie lepiej.']}}],
/* ---------- wczoraj: wyjątki ---------- */
pas1:[
{t:'los gemelos «ir» y «ser»',a:{v:'ir · ser',tpl:'iść · być: w przeszłości wyglądają tak samo',baz:'pójść albo być (kimś)',r:['_fui_','_fuiste_','_fue_','_fuimos_','_fuisteis_','_fueron_']},b:{cz:'pretérito indefinido',os:'ayer',zd:['Ayer fui al río.','El baile fue bonito.']},s:['«Fui al río»: es «ir». «El baile fue bonito»: es «ser». La palabra es la misma.','«Fui al río»: to «ir», iść. «El baile fue bonito»: to «ser», być. Słowo jest to samo.'],l:[
 ['luis','Hoy vienen dos gemelos: «ir» y «ser». En el pasado se visten igual.','Dziś przychodzi para bliźniaków: «ir» i «ser». W przeszłości ubierają się tak samo.','dlon',.4,'T'],
 ['trini','Yo fui, tú fuiste, él fue.','Ja poszłam, ty poszedłeś, on poszedł.','alza',.3,'a0-2'],
 ['nico','Nosotros fuimos, vosotros fuisteis, ellos fueron.','My poszliśmy, wy poszliście, oni poszli.','licz',.5,'a3-5'],
 ['trini','¿Y cómo sé cuál es?','A skąd mam wiedzieć, który to?','dlon'],
 ['luis','Por lo que viene detrás. «Fui al río»: es «ir».','Po tym, co idzie dalej. «Fui al río», nad rzekę: to «ir».','wskaz',.5,'b0'],
 ['luis','«El baile fue bonito»: es «ser».','«El baile fue bonito», bal był ładny: to «ser».','wskaz',.5,'b1'],
 ['nico','Ayer fui pirata y fui a una isla.','Wczoraj byłem piratem i popłynąłem na wyspę.','piers'],
 ['luis','Los dos gemelos en la misma frase. Bravo.','Obaj bliźniacy w jednym zdaniu. Brawo.','smiech']],
 q:{p:['¿Y tú? ¿Adónde fuiste ayer?','A ciebie dokąd wczoraj poniosło?'],re:/\bfui(mos)?\b/,fr:1,mal:[[/\bayer (yo )?voy\b/,'«Voy» es hoy. Ayer, «fui».','«Voy» to dziś. Wczoraj «fui».']],alt:/\b(estuve|anduve)\b/,sl:['fui','pójść albo być (ja, wczoraj)'],bien:['«Fui». ¿Y se estaba bien allí?','«Fui». Dobrze tam było?'],pista:['Empieza con «ayer fui a…».','Zacznij od «ayer fui a…».'],fin:['«Ayer fui al río». «Fui» vale para «ir» y para «ser».','«Ayer fui al río». «Fui» pasuje i do «ir», i do «ser».']}},
{t:'el barro de ayer',a:{v:'hacer',tpl:'robić',baz:'zrobić',r:['h_i_c*e*','h_i_c*iste*','h_iz_*o*','h_i_c*imos*','h_i_c*isteis*','h_i_c*ieron*']},b:{cz:'pretérito indefinido',os:'ayer',zd:['¿Quién hizo eso?','Yo no hice nada.']},s:['Hoy hago. Ayer hice. Hoy, una «a». Ayer, una «i».','Dziś «hago». Wczoraj «hice». Dziś „a”, wczoraj „i”.'],l:[
 ['luis','«Hacer», ayer. La «a» se vuelve «i».','«Hacer», robić, ale wczoraj. „A” zamienia się w „i”.','dlon',.4,'T'],
 ['trini','Yo hice, tú hiciste, él hizo.','Ja zrobiłam, ty zrobiłeś, on zrobił.','alza',.3,'a0-2'],
 ['luis','Ojo: «hizo», con zeta. Si no, sonaría «hico».','Uwaga: «hizo» przez „z”. Inaczej brzmiałoby „iko”.','wskaz'],
 ['nico','Hicimos, hicisteis, hicieron.','Zrobiliśmy, zrobiliście, zrobili.','licz',.5,'a3-5'],
 ['luis','Ayer encontré barro en mi silla. ¿Quién hizo eso?','Wczoraj na moim krześle było błoto. Kto to zrobił?','biodra',.5,'b0'],
 ['nico','Yo no hice nada.','Ja nic nie zrobiłem.','dlon',.4,'b1'],
 ['trini','Pepa tampoco.','Pepa też nie.','piers'],
 ['luis','Entonces lo hizo el gato. Como siempre.','W takim razie zrobił to kot. Jak zawsze.','wzrusz']],
 q:{p:['¿Y tú? ¿Qué hiciste ayer?','A tobie na czym minął wczorajszy dzień?'],re:/\bhic(e|imos)\b/,fr:1,mal:[[/\bhaci\b|\bayer (yo )?hago\b/,'Hoy «hago». Ayer, «hice».','Dziś «hago». Wczoraj «hice».'],[/\byo hizo\b|^hizo\b/,'«Hizo» es él. De ti, «hice».','«Hizo» to on. O sobie: «hice».']],alt:/\b(fui|fuimos|estuve|jugue|nade|dormi|trabaje|comi|cene|lei|ayude|cocine|pesque|pasee|hable|lave)\b/,sl:['hice','zrobić (ja, wczoraj)'],bien:['«Hice». Eso es aprovechar el día.','«Hice». To się nazywa dobrze wykorzystany dzień.'],pista:['Empieza con «ayer hice…». Cambia por dentro: la «a» se hace «i».','Zacznij od «ayer hice…». Zmienia się w środku: „a” robi się „i”.'],fin:['«Ayer hice un castillo». Hoy «hago», ayer «hice».','«Ayer hice un castillo». Dziś «hago», wczoraj «hice».']}}],
pas2:[
{t:'la banda de los rebeldes',a:{v:'pasados rebeldes',tpl:'niesforne formy przeszłe',c:[['tener','t_uv_*e*','mieć (ja, wczoraj)','mieć'],['estar','est_uv_*e*','być gdzieś (ja, wczoraj)','być (gdzieś)'],['poder','p_ud_*e*','móc (ja, wczoraj)','móc'],['poner','p_us_*e*','położyć (ja, wczoraj)','kłaść'],['venir','v_in_*e*','przyjść (ja, wczoraj)','przychodzić'],['decir','d_ij_*e*','powiedzieć (ja, wczoraj)','mówić']]},b:{cz:'pretérito indefinido',os:'ayer',zd:['Vine, vi y comí.','No pude dormir.']},s:['Hoy puedo, ayer pude. Hoy vengo, ayer vine. Cambian por dentro.','Dziś «puedo», wczoraj «pude». Dziś «vengo», wczoraj «vine». Zmieniają się w środku.'],l:[
 ['luis','La banda de los rebeldes. Cambian por dentro y van sin acento.','Banda buntowników. Zmieniają się w środku i chodzą bez akcentu.','dlon',.4,'T'],
 ['trini','Tuve, estuve.','Miałam, byłam.','alza',.3,'a0-1'],
 ['nico','Pude, puse.','Mogłem, położyłem.','licz',.3,'a2-3'],
 ['luis','Vine y dije.','Przyszedłem i powiedziałem.','dlon',.4,'a4-5'],
 ['nico','Vine, vi y comí.','Przyszedłem, zobaczyłem, zjadłem.','biodra',.4,'b0'],
 ['luis','Un romano dijo casi lo mismo. Él no comió.','Pewien Rzymianin powiedział prawie to samo. Tylko że on nie zjadł.','smiech'],
 ['trini','Anoche no pude dormir. Pepa roncaba.','W nocy nie mogłam spać. Pepa chrapała.','piers',.4,'b1'],
 ['luis','¿Y quién puso una mosca en mi silla?','A kto położył muchę na moim krześle?','biodra'],
 ['nico','Vino sola.','Sama przyszła.','wzrusz']],
 q:{p:['Hoy puedo dormir. Ayer no…','Dziś mogę spać. Wczoraj nie…'],re:/\bpude\b/,alt:/\bno (podia|he podido|dormi)\b/,mal:[[/\bpode\b|\bpodi\b/,'Cambia por dentro: con «u».','Zmienia się w środku: z „u”.']],sl:['pude','móc (ja, wczoraj)'],bien:['«Pude». Corto y rebelde.','«Pude». Krótkie i niesforne.'],pista:['«Poder» cambia la «o» por una «u».','«Poder» zamienia „o” na „u”.'],fin:['Ayer no pude. Hoy «puedo», ayer «pude».','«Ayer no pude». Dziś «puedo», wczoraj «pude».']}},
{t:'lo dicho y lo hecho',a:{v:'he…',tpl:'coś już zrobione',c:[['hacer','h_ech_*o*','zrobione','robić'],['decir','d_ich_*o*','powiedziane','mówić'],['ver','v_ist_*o*','zobaczone','widzieć'],['poner','p_uest_*o*','położone','kłaść'],['romper','r_ot_*o*','rozbite, zepsute','rozbijać, psuć'],['abrir','ab_iert_*o*','otwarte','otwierać']]},b:{cz:'pretérito perfecto',os:'ya hoy',zd:['He visto una ballena.','¿Quién ha roto el plato?']},s:['Comer, comido: normal. Hacer, hecho: rebelde. Ver, visto. Romper, roto.','«Comer», «comido»: zwyczajnie. «Hacer», «hecho»: po swojemu. «Ver», «visto». «Romper», «roto».'],l:[
 ['luis','He comido, he tenido, he llamado: fácil. Pero estos seis van por libre.','«He comido», «he tenido», «he llamado»: łatwe. Ale tych sześć chodzi własnymi drogami.','dlon',.4,'T'],
 ['trini','Hacer, hecho. Decir, dicho.','Robić, zrobione. Mówić, powiedziane.','alza',.3,'a0-1'],
 ['nico','Ver, visto. Poner, puesto.','Widzieć, zobaczone. Kłaść, położone.','licz',.3,'a2-3'],
 ['trini','Romper, roto. Abrir, abierto.','Rozbijać, rozbite. Otwierać, otwarte.','alza',.4,'a4-5'],
 ['nico','Hoy he visto una ballena.','Widziałem dziś wieloryba.','obie',.4,'b0'],
 ['trini','Era una roca, Nico.','To była skała, Nico.','wzrusz'],
 ['luis','¿Y quién ha roto el plato?','A kto rozbił talerz?','biodra',.5,'b1'],
 ['nico','Se ha roto solo.','Sam się rozbił.','dlon'],
 ['luis','Pues hay que recogerlo.','No to trzeba go pozbierać.','wskaz'],['nico','Dicho.','Powiedziane.','tak'],['luis','¿Y hecho?','A zrobione?','dlon',.3],['nico','Mañana.','Jutro.','wzrusz']],
 q:{p:['¿Y tú? ¿Qué has visto hoy?','A co dziś wpadło ci w oko?'],re:/\bhe(mos)? (\w+ )?visto\b/,fr:1,mal:[[/\bhe (veido|vido|vedido|ver|veo)\b/,'«Ver», «visto». Suena como «listo».','«Ver», «visto». Rymuje się z «listo».']],alt:/\b(vi|veo)\b/,sl:['he visto','widzieć (ja, dziś)'],bien:['«He visto». Y ahora lo vemos todos.','«He visto». I teraz wszyscy to widzimy.'],pista:['Empieza con «hoy he visto…».','Zacznij od «hoy he visto…».'],fin:['«Hoy he visto el mar». «Ver», «visto»: rebelde.','«Hoy he visto el mar». «Ver», «visto»: po swojemu.']}}],
/* ---------- czasowniki z „se” na końcu ---------- */
se1:[
{t:'el verbo «levantarse»',a:{v:'levantar_se_',tpl:'wstawać',r:['_me_ levant*o*','_te_ levant*as*','_se_ levant*a*','_nos_ levant*amos*','_os_ levant*áis*','_se_ levant*an*'],pl:'wstaję|wstajesz|wstaje|wstajemy|wstajecie|wstają'},b:{cz:'presente',os:'hoy',zd:['Me levanto a las siete.','Pepa no se levanta.']},s:['Yo me levanto, tú te levantas, él se levanta. Delante, la palabra pequeña. Detrás, el verbo.','«Yo me levanto», «tú te levantas», «él se levanta». Z przodu małe słówko, a za nim czasownik.'],l:[
 ['luis','Hay verbos que acaban en «se»: levantarse. Lo que hago, me lo hago a mí.','Są czasowniki, które kończą się na «se»: «levantarse», wstawać. To, co robię, robię sobie.','piers',.4,'T'],
 ['trini','Yo me levanto, tú te levantas, él se levanta.','Ja wstaję, ty wstajesz, on wstaje.','alza',.3,'a0-2'],
 ['nico','Nosotros nos levantamos, vosotros os levantáis, ellos se levantan.','My wstajemy, wy wstajecie, oni wstają.','licz',.5,'a3-5'],
 ['luis','El «se» del final salta delante y se cambia de ropa: me, te, se, nos, os, se.','To «se» z końca skacze na przód i się przebiera: me, te, se, nos, os, se.','wskaz'],
 ['nico','Como una rana.','Jak żaba.','smiech'],
 ['luis','¿A qué hora os levantáis?','O której wstajecie?','dlon',.4],
 ['nico','Me levanto a las siete. Por culpa del gallo.','Wstaję o siódmej. Przez koguta.','wzrusz',.4,'b0'],
 ['trini','Pepa no se levanta nunca.','Pepa nigdy nie wstaje.','piers',.5,'b1']],
 q:{p:['¿Y tú? ¿A qué hora te levantas?','A ty? O której wstajesz?'],re:/\bme levanto\b/,fr:1,mal:[[/\blevanto\b/,'Falta la palabra pequeña: «me levanto».','Brakuje małego słówka: «me levanto».']],sl:['me levanto','wstaję'],bien:['Buena hora. Con ese «me» se entiende todo.','Dobra pora. Z tym «me» wszystko jest jasne.'],pista:['Empieza con «me levanto a las…».','Zacznij od «me levanto a las…».'],fin:['Me levanto. Siempre con «me» delante.','«Me levanto». Zawsze z «me» z przodu.']}},
{t:'lavar y lavarse',a:{v:'a otro · a mí',tpl:'komuś · sobie',n:[['lavar','lavar_se_','myć (coś, kogoś)','myć się'],['vestir','vestir_se_','ubierać (kogoś)','ubierać się'],['sentar','sentar_se_','sadzać','siadać']]},b:{cz:'¿a quién?',czpl:'komu?',zd:['Lavo la taza.','Me lavo las manos.','Nico no se lava.']},s:['Lavo la taza: la taza. Me lavo: yo.','«Lavo la taza»: myję filiżankę. «Me lavo»: myję się ja.'],l:[
 ['luis','Sin «se», se lo haces a otro. Con «se», te lo haces a ti.','Bez «se» robisz to komuś. Z «se» robisz to sobie.','obie',.4,'T'],
 ['trini','Lavar. Lavarse.','Myć. Myć się.','alza',.4,'a0'],
 ['trini','Lavo la taza de Pepa.','Myję filiżankę Pepy.','dol',.4,'b0'],
 ['nico','Y yo me lavo las manos.','A ja myję ręce.','alza',.4,'b1'],
 ['trini','Nico no se lava las orejas.','Nico nie myje uszu.','smiech',.4,'b2'],
 ['nico','Las orejas no se ven.','Uszu nie widać.','wzrusz'],
 ['luis','Vestir, vestirse. Sentar, sentarse.','Ubierać, ubierać się. Sadzać, siadać.','dlon',.5,'a1-2'],
 ['trini','Siento a Pepa y luego me siento yo.','Sadzam Pepę, a potem siadam ja.','piers']],
 q:{p:['¿Qué haces con las manos antes de comer?','Co robisz z rękami przed jedzeniem?'],re:/\bme (las )?(lavo|limpio)\b/,fr:1,mal:[[/\blavo\b/,'Falta el «me». Te lo haces a ti: «me lavo…».','Brakuje «me». Robisz to sobie: «me lavo…».']],sl:['me lavo','myję się'],bien:['«Me lavo las manos». Nico, escucha bien.','«Me lavo las manos». Nico, słuchaj uważnie.'],pista:['Con jabón y con «me».','Z mydłem i z «me».'],fin:['Me lavo las manos. En español son «las manos», no «mis manos».','«Me lavo las manos». Po hiszpańsku mówi się «las manos», a nie „moje ręce”.']}}],
se2:[
{t:'el verbo «sentarse»',a:{v:'sentar_se_',tpl:'siadać',r:['_me_ s_ie_nt*o*','_te_ s_ie_nt*as*','_se_ s_ie_nt*a*','_nos_ sent*amos*','_os_ sent*áis*','_se_ s_ie_nt*an*'],pl:'siadam|siadasz|siada|siadamy|siadacie|siadają'},b:{cz:'presente',os:'hoy',zd:['¿Dónde te sientas?','Me siento bien.']},s:['Yo me siento, tú te sientas, nosotros nos sentamos. La «e» se abre, menos con «nosotros» y «vosotros».','«Yo me siento», «tú te sientas», «nosotros nos sentamos». „E” się otwiera, tylko nie przy „my” i „wy”.'],l:[
 ['luis','«Sentarse» trae dos sorpresas: el «se» y una «e» que se abre en «ie».','«Sentarse», siadać, ma dwie niespodzianki: «se» i „e”, które otwiera się w „ie”.','dlon',.4,'T'],
 ['trini','Me siento, te sientas, se sienta.','Siadam, siadasz, siada.','alza',.3,'a0-2'],
 ['nico','Nos sentamos, os sentáis, se sientan.','Siadamy, siadacie, siadają.','licz',.5,'a3-5'],
 ['nico','¿Dónde te sientas, Trini?','Gdzie siadasz, Trini?','dlon',.4,'b0'],
 ['trini','Aquí. Y Pepa se sienta al sol.','Tutaj. A Pepa siada na słońcu.','dol'],
 ['luis','Y ojo: «me siento» también es de «sentirse». Suena igual.','I uwaga: «me siento» to też «sentirse», czuć się. Brzmi tak samo.','tak',.5,'b1'],
 ['nico','Me siento en la silla y me siento bien.','Siadam na krześle i czuję się dobrze.','piers'],
 ['luis','Quédate ahí. No hay frase mejor.','Zostań tak. Lepszego zdania nie będzie.','smiech']],
 q:{p:['¿Dónde te sientas tú en clase?','Gdzie siadasz na lekcji?'],re:/\bme siento\b/,fr:1,mal:[[/\bsiento\b/,'Falta el «me»: «me siento…».','Brakuje «me»: «me siento…».'],[/\bme sento\b/,'La «e» se abre: «me siento».','„E” się otwiera: «me siento».']],sl:['me siento','siadam; czuję się'],bien:['Ahí te veo. Muy bien.','Tam cię widzę. Bardzo dobrze.'],pista:['Empieza con «me siento en…».','Zacznij od «me siento en…».'],fin:['Me siento en una silla, a la sombra.','«Me siento en una silla», siadam na krześle w cieniu.']}},
{t:'la taza que se cayó',a:{v:'con «se» cambia',tpl:'z «se» zmienia się sens',n:[['ir','ir_se_','iść','iść sobie, odchodzić'],['dormir','dormir_se_','spać','zasypiać'],['caer','caer_se_','spadać','przewracać się, upaść']]},b:{cz:'sin querer',czpl:'niechcący',zd:['Se me ha caído.','Se me ha olvidado.','Se ha roto solo.']},s:['Duermo toda la noche. Me duermo en un minuto. Con «se», la cosa empieza ahí.','«Duermo toda la noche»: śpię całą noc. «Me duermo en un minuto»: zasypiam w minutę. Z «se» coś się dopiero zaczyna.'],l:[
 ['luis','A veces el «se» cambia el sentido. Dormir es una cosa; dormirse, otra.','Czasem «se» zmienia sens. «Dormir», spać, to jedno; «dormirse», zasypiać, to drugie.','dlon',.4,'T a1'],
 ['trini','Duermo mucho. Y me duermo en un minuto.','Długo śpię. A zasypiam w minutę.','piers'],
 ['nico','Ir, irse. Pues me voy.','Iść, iść sobie. No to idę.','mach',.4,'a0'],
 ['luis','Vuelve aquí.','Wracaj tu.','wskaz'],
 ['trini','Caer, caerse. Nico se cae mucho.','Spadać, przewracać się. Nico często się przewraca.','smiech',.4,'a2'],
 ['luis','Y lo mejor: «se me ha caído». Así nadie tiene la culpa.','I najlepsze: «se me ha caído», upadło mi. Wtedy nikt nie jest winny.','obie',.5,'b0'],
 ['trini','Se me ha olvidado el nombre de la rana.','Zapomniało mi się, jak ma na imię żaba.','wzrusz',.4,'b1'],
 ['nico','Y el plato se ha roto solo.','A talerz sam się rozbił.','dlon',.4,'b2'],
 ['luis','En español, las cosas son muy independientes.','Po hiszpańsku rzeczy są bardzo samodzielne.','smiech']],
 q:{p:['Tienes una taza en la mano y… ¡cataplum! ¿Qué dices?','Trzymasz filiżankę i… bęc! Co mówisz?'],re:/\bse (me |nos )?(ha (caido|roto|escapado|resbalado|ido)|cayo|rompio|cae)\b/,sl:['se me ha caído','upadło mi'],bien:['Perfecto. Nadie tiene la culpa.','Świetnie. Nikt nie jest winny.'],pista:['Empieza con «se me ha…».','Zacznij od «se me ha…».'],fin:['«Se me ha caído». Útil con tazas y con platos.','«Se me ha caído». Przydaje się przy filiżankach i talerzach.']}}],
/* ---------- dopełnienia ---------- */
comp1:[
{t:'las palabras pequeñas',a:{v:'lo · la · los · las',tpl:'go · ją · je, ich',n:[['quiero el queso','_lo_ quiero','chcę ser','chcę go'],['quiero la sopa','_la_ quiero','chcę zupę','chcę ją'],['quiero los higos','_los_ quiero','chcę figi','chcę je']]},b:{cz:'¿qué?',czpl:'kogo? co?',zd:['¿El queso? Lo tengo yo.','¿La sopa? Ya no la quiero.','¿Las moscas? No las veo.']},s:['El queso: lo quiero. La sopa: la quiero. «Lo» es el queso; «la», la sopa.','Ser: «lo quiero». Zupa: «la quiero». «Lo» to ser, a «la» to zupa.'],l:[
 ['luis','Repetir cansa. Para eso hay palabras pequeñas: lo, la, los, las.','Powtarzanie męczy. Od tego są małe słówka: lo, la, los, las.','dlon',.4,'T'],
 ['nico','Quiero el queso. Lo quiero.','Chcę ser. Chcę go.','piers',.4,'a0'],
 ['trini','Quiero la sopa. La quiero.','Chcę zupę. Chcę ją.','alza',.4,'a1'],
 ['nico','Quiero los higos. Los quiero.','Chcę figi. Chcę je.','licz',.4,'a2'],
 ['luis','La palabra pequeña va delante del verbo. ¿Y el queso, Nico?','Małe słówko stoi przed czasownikiem. A co z serem, Nico?','wskaz',.4],
 ['nico','¿El queso? Lo tengo yo.','Ser? Ja go mam.','tak',.3,'b0'],
 ['luis','¿Y la sopa, Trini?','A zupa, Trini?','dlon',.3],
 ['trini','¿La sopa? Ya no la quiero.','Zupa? Już jej nie chcę.','biodra',.3,'b1'],
 ['luis','¿Y las moscas?','A muchy?','dlon',.3],
 ['nico','¿Las moscas? No las veo.','Muchy? Nie widzę ich.','wzrusz',.4,'b2']],
 q:{p:['¿Ves el árbol grande?','Widzisz to duże drzewo?'],re:/\blo veo\b/,fr:1,esp:[[/\bno lo veo\b/,'¿No? Pues es el que da sombra.','Nie? A to ono daje cień.']],mal:[[/\bveo lo\b/,'La palabra pequeña va delante: «lo veo».','Małe słówko stoi z przodu: «lo veo».'],[/\bla veo\b/,'Es «el árbol»: entonces, «lo».','Mówi się «el árbol», a więc «lo».']],alt:/\bveo (el|un) arbol\b/,sl:['lo veo','widzę go; widzę to'],bien:['Lo ves, y yo también.','Widzisz, i ja też.'],pista:['Di «sí, lo…».','Powiedz «sí, lo…».'],fin:['Sí, lo veo. «Lo» es el árbol.','«Sí, lo veo». «Lo» to drzewo.']}},
{t:'a quién se lo da',a:{v:'dar a…',tpl:'dawać komuś',r:['_me_ da','_te_ da','_le_ da','_nos_ da','_os_ da','_les_ da'],os:DLA,ospl:DLA_PL,pl:'daje mi|daje ci|daje mu; daje jej|daje nam|daje wam|daje im'},b:{cz:'¿a quién?',czpl:'komu?',zd:['Mamá me da un higo.','Le doy agua a Pepa.']},s:['Me da: a mí. Te da: a ti. Le da: a él o a ella.','«Me da»: mnie. «Te da»: tobie. «Le da»: jemu albo jej.'],l:[
 ['luis','Eso era el «qué». Ahora, el «a quién».','Tamto było „co”. Teraz „komu”.','dlon',.4,'T'],
 ['trini','Me da, te da, le da.','Daje mi, daje ci, daje mu.','alza',.3,'a0-2'],
 ['nico','Nos da, os da, les da.','Daje nam, daje wam, daje im.','licz',.5,'a3-5'],
 ['luis','¿Qué te da mamá, Trini?','Co ci daje mama, Trini?','dlon',.3],
 ['trini','Mamá me da un higo.','Mama daje mi figę.','piers',.4,'b0'],
 ['luis','¿Y tú a Pepa?','A ty Pepie?','dlon',.3],
 ['trini','Le doy agua a Pepa. De mentirijillas.','Daję Pepie wodę. Na niby.','dol',.4,'b1'],
 ['luis','Fijaos: «le» y «a Pepa». La nombramos dos veces.','Zauważcie: «le» i «a Pepa». Wspominamy o niej dwa razy.','wskaz'],
 ['nico','Por si no lo oye.','Na wypadek, gdyby nie usłyszała.','smiech']],
 q:{p:['¿Me das la mano?','Podasz mi rękę?'],re:/\b(te|se) (la )?doy\b|\ble doy\b/,fr:1,alt:/\b(toma|tome|aqui (la )?tienes?|aqui esta)\b/,sl:['te doy','daję ci'],bien:['Gracias. Buen apretón.','Dzięki. Mocny uścisk.'],pista:['Di «sí, te doy…».','Powiedz «sí, te doy…».'],fin:['Te doy la mano. Yo, a ti.','«Te doy la mano». Ja tobie.']}}],
comp2:[
{t:'la canica de Trini',a:{v:'me lo · te lo · se lo',tpl:'mi to · ci to · mu to, jej to',n:[['me da el queso','_me lo_ da','daje mi ser','daje mi go'],['te da la taza','_te la_ da','daje ci filiżankę','daje ci ją'],['le da el queso','_se lo_ da','daje mu ser','daje mu go']]},b:{cz:'¿a quién? ¿qué?',czpl:'komu? co?',zd:['¿Me la das?','Te la doy mañana.','Se la doy a Pepa.']},s:['Me da el queso: me lo da. Primero, a quién. Después, qué.','«Me da el queso»: «me lo da». Najpierw komu, potem co.'],l:[
 ['luis','Dos palabras pequeñas juntas. Primero, a quién. Después, qué.','Dwa małe słówka razem. Najpierw komu, potem co.','licz',.4,'T'],
 ['nico','Me da el queso. Me lo da.','Daje mi ser. Daje mi go.','piers',.4,'a0'],
 ['trini','Te da la taza. Te la da.','Daje ci filiżankę. Daje ci ją.','alza',.4,'a1'],
 ['nico','Le da el queso. Le lo da.','Daje mu ser. «Le lo da».','alza',.3],
 ['luis','«Le lo» no se puede decir sin reírse. El «le» se cambia por «se»: se lo da.','«Le lo» nie da się powiedzieć bez śmiechu. «Le» zamienia się w «se»: «se lo da».','smiech',.5,'a2'],
 ['nico','Trini, tu canica. ¿Me la das?','Trini, twoja kulka. Dasz mi ją?','dlon',.4,'b0'],
 ['trini','Te la doy mañana.','Dam ci ją jutro.','biodra',.4,'b1'],
 ['nico','¿Y hoy?','A dziś?','dlon',.3],
 ['trini','Hoy se la doy a Pepa.','Dziś daję ją Pepie.','dol',.4,'b2'],['nico','¡Pero si te la di yo!','Przecież to ja ci ją dałem!','wzrusz',.3],['trini','Santa Rita, Rita, Rita: lo que se da no se quita.','Kto daje i odbiera… (hiszpańska rymowanka: co dane, tego się nie zabiera)','biodra']],
 q:{p:['Tienes un queso y Trini lo quiere. ¿Qué haces?','Masz ser, a Trini go chce. Co robisz?'],re:/^(?!.*\bno se lo\b).*(\bse lo (doy|dare|voy a dar|regalo|dejo)\b|\bdarselo\b)/,fr:1,esp:[[/\bno se lo (doy|dare|dejo)\b|\bme lo como( yo)?\b/,'Gramaticalmente, perfecto. Lo demás, ya lo hablaremos.','Pod względem gramatyki bezbłędnie. O reszcie jeszcze pogadamy.']],mal:[[/\ble lo\b/,'«Le lo» hace reír. Es «se lo…».','«Le lo» śmieszy. Mówi się «se lo…».']],alt:/\ble doy\b|\bdoy (el|mi) queso\b/,sl:['se lo doy','daję jej to; daję mu to'],bien:['Se lo das. Qué buena gente hay en clase.','Dajesz jej. Dobre dusze siedzą na tej lekcji.'],pista:['No es «le lo». Es «se lo…».','To nie «le lo», tylko «se lo…».'],fin:['Se lo doy. «Se» es Trini; «lo», el queso.','«Se lo doy». «Se» to Trini, a «lo» to ser.']}},
{t:'las cosas que gustan',a:{v:'gustar',tpl:'podobać się, smakować',r:['_me_ gusta','_te_ gusta','_le_ gusta','_nos_ gusta','_os_ gusta','_les_ gusta'],os:DLA,ospl:DLA_PL,pl:'podoba mi się, lubię|podoba ci się, lubisz|podoba mu się, jej się|podoba nam się, lubimy|podoba wam się, lubicie|podoba im się, lubią'},b:{cz:'gusta · gustan',czpl:'jedna rzecz · wiele rzeczy',zd:['Me gusta el queso.','Me gustan los higos.','No me gustan las prisas.']},s:['Me gusta el queso: una cosa. Me gustan los higos: muchas cosas.','«Me gusta el queso»: jedna rzecz. «Me gustan los higos»: wiele rzeczy.'],l:[
 ['luis','Con «gustar», las cosas me gustan a mí. Yo solo miro.','Przy «gustar» to rzeczy podobają się mnie albo mi smakują. Ja tylko patrzę.','piers',.4,'T'],
 ['trini','Me gusta, te gusta, le gusta.','Podoba mi się, podoba ci się, podoba mu się.','alza',.3,'a0-2'],
 ['nico','Nos gusta, os gusta, les gusta.','Podoba nam się, podoba wam się, podoba im się.','licz',.5,'a3-5'],
 ['nico','Me gusta el queso.','Smakuje mi ser.','piers',.4,'b0'],
 ['trini','Me gusta los higos.','«Me gusta los higos».','piers',.3],['luis','El queso, gusta. Los higos, gustan.','Ser «gusta». Figi «gustan».','dlon'],['trini','Me gustan los higos. Con «n», porque son muchos.','Smakują mi figi. Z „n”, bo jest ich dużo.','licz',.4,'b1'],
 ['nico','¿Y a usted, don Luis?','A panu?','dlon',.3],
 ['luis','A mí no me gustan las prisas.','A mnie nie podoba się pośpiech.','wzrusz',.5,'b2']],
 q:{p:['¿Y a ti? ¿Qué te gusta?','A ty? Co lubisz?'],re:/\bme (gustan?|encantan?) \w+/,fr:1,mal:[[/\bgusta (mucho )?(los|las)\b/,'Son varios: «me gustan…».','Jest ich kilka: «me gustan…».'],[/\byo gusto\b|^gusto\b/,'La cosa hace el trabajo: «me gusta…».','Całą robotę wykonuje ta rzecz: «me gusta…».']],alt:/\b(prefiero|adoro|quiero)\b/,sl:['me gusta','lubię; podoba mi się'],bien:['Buen gusto. Y bien dicho.','Dobry gust. I dobrze powiedziane.'],pista:['Empieza con «me gusta…».','Zacznij od «me gusta…».'],fin:['«Me gusta el queso». «Me gustan los higos». Así se dice.','«Me gusta el queso». «Me gustan los higos». Tak się to mówi.']}}],
/* ---------- tryb rozkazujący ---------- */
imp1:[
{t:'las órdenes',a:{v:'imperativo',tpl:'tryb rozkazujący',n:[['él cena','¡cen*a*!','on je kolację','zjedz kolację!'],['él come','¡com*e*!','on je','jedz!'],['él abre','¡abr*e*!','on otwiera','otwórz!']]},b:{cz:'tú',czpl:'ty: do jednej osoby',zd:['¡Come despacio!','¡Abre los ojos!','¡Mira, un caracol!']},s:['Él come. ¡Come! Es la misma palabra, pero ahora mando yo.','«Él come», on je. «¡Come!», jedz! To samo słowo, ale teraz ja wydaję polecenie.'],l:[
 ['luis','Hoy mandamos. Coged «él cena», quitad «él» y ya es una orden: ¡cena!','Dziś rozkazujemy. Weźcie «él cena», zabierzcie «él» i już jest polecenie: «¡cena!»','obie',.4,'T a0'],
 ['nico','Él come. ¡Come!','On je. Jedz!','wskaz',.4,'a1'],
 ['trini','Él abre. ¡Abre!','On otwiera. Otwórz!','alza',.4,'a2'],
 ['luis','Sin gritar también funciona. Y con «por favor», mucho mejor.','Bez krzyku też działa. A z «por favor» dużo lepiej.','smiech'],
 ['trini','Nico, ¡come despacio!','Nico, jedz powoli!','biodra',.4,'b0'],
 ['nico','¡Si no estoy comiendo!','Przecież ja nie jem!','dlon'],
 ['trini','Pepa, ¡abre los ojos!','Pepa, otwórz oczy!','dol',.4,'b1'],
 ['nico','¡Mira, un caracol!','Patrz, ślimak!','wskaz',.4,'b2'],
 ['luis','Esa orden la obedecemos todos.','Tego polecenia słuchamy wszyscy.','smiech']],
 q:{p:['Nico no quiere comer. Dale una orden.','Nico nie chce jeść. Wydaj mu polecenie.'],re:/\bcome(te|(te)?l[oa]s?)?\b/,mal:[[/\bcom(er|es)\b/,'Quita la última letra: «¡come!».','Zabierz ostatnią literę: «¡come!».']],sl:['¡come!','jedz!'],bien:['Te hace caso. Qué raro.','Słucha cię. Dziwne.'],pista:['Una sola palabra. Como en «él come».','Jedno słowo. Jak w «él come».'],fin:['¡Come! Igual que «él come», pero con ganas.','«¡Come!» Tak samo jak «él come», tylko z zapałem.']}},
{t:'las órdenes cortas',a:{v:'órdenes cortas',tpl:'krótkie polecenia',c:[['venir','¡_ven_!','chodź!, przyjdź!','przychodzić'],['tener','¡_ten_!','masz!, trzymaj!','mieć'],['poner','¡_pon_!','połóż!, postaw!','kłaść, stawiać'],['salir','¡_sal_!','wyjdź!','wychodzić'],['hacer','¡_haz_!','zrób!','robić'],['decir','¡_di_!','powiedz!','mówić']]},b:{cz:'tú',czpl:'ty: do jednej osoby',zd:['¡Ven aquí!','Ten cuidado.','Di la verdad.']},s:['Venir: ¡ven! Tener: ¡ten! Se corta el final y ya está.','«Venir»: «¡ven!». «Tener»: «¡ten!». Obcina się koniec i gotowe.'],l:[
 ['luis','Estas órdenes son tan cortas que caben en un soplido.','Te polecenia są tak krótkie, że mieszczą się w jednym dmuchnięciu.','dlon',.4,'T'],
 ['trini','Ven. Ten.','Chodź. Trzymaj.','alza',.3,'a0-1'],
 ['nico','Pon. Sal.','Połóż. Wyjdź.','licz',.3,'a2-3'],
 ['trini','Haz. Di.','Zrób. Powiedz.','alza',.4,'a4-5'],
 ['luis','Nico, ven aquí.','Nico, chodź tutaj.','mach',.4,'b0'],
 ['nico','Ya estoy aquí.','Przecież tu jestem.','dlon'],
 ['luis','Pues ten cuidado con la tiza.','To uważaj na kredę.','wskaz',.4,'b1'],
 ['trini','Nico, di la verdad: ¿quién se ha comido el higo?','Nico, powiedz prawdę: kto zjadł figę?','biodra',.4,'b2'],
 ['nico','Haz otra pregunta.','Zadaj inne pytanie.','smiech'],
 ['luis','Y fuera de aquí, probad: «Llévame al lago, por favor». Veréis cómo os llevan.','A poza lekcją spróbujcie: «Llévame al lago, por favor». Zobaczycie, że was zaprowadzą.','dlon']],
 q:{p:['Trini está lejos. Dile que se acerque.','Trini stoi daleko. Powiedz jej, żeby podeszła.'],re:/\bven(te)?\b|\bacercate\b/,sl:['¡ven!','chodź!, przyjdź!'],bien:['¡Ven! Y ya viene corriendo.','«¡Ven!» I już biegnie.'],pista:['Tres letras. Empieza por «v».','Trzy litery. Zaczyna się na „v”.'],fin:['¡Ven! Corto, para que llegue antes.','«¡Ven!» Krótkie, żeby szybciej doleciało.']}}],
imp2:[
{t:'las órdenes con «no»',a:{v:'sí · no',tpl:'tak · nie',n:[['¡com*e*!','no com*as*','jedz!','nie jedz'],['¡corr*e*!','no corr*as*','biegnij!','nie biegaj'],['¡grit*a*!','no grit*es*','krzycz!','nie krzycz']]},b:{cz:'imperativo',czpl:'tryb rozkazujący',zd:['No comas tierra.','No corras en clase.','No grites, que te oigo.']},s:['¡Come! No comas. Con «no», la «e» se hace «a», y la «a» se hace «e».','«¡Come!» «No comas». Z «no» litera „e” robi się „a”, a „a” robi się „e”.'],l:[
 ['luis','Para prohibir, el final se da la vuelta: la «e» se hace «a», y la «a», «e».','Gdy się zabrania, końcówka się odwraca: „e” robi się „a”, a „a” robi się „e”.','obie',.4,'T'],
 ['trini','¡Come! No comas.','Jedz! Nie jedz.','alza',.4,'a0'],
 ['nico','¡Corre! No corras.','Biegnij! Nie biegaj.','wskaz',.4,'a1'],
 ['trini','¡Grita! No grites.','Krzycz! Nie krzycz.','alza',.4,'a2'],
 ['luis','¿Qué órdenes oís más en casa?','Jakie polecenia słyszycie w domu najczęściej?','dlon',.4],
 ['trini','No comas tierra.','Nie jedz ziemi.','piers',.4,'b0'],
 ['nico','No corras. No subas ahí. No toques eso.','Nie biegaj. Nie wchodź tam. Nie dotykaj tego.','licz',.4,'b1'],
 ['luis','No grites, que te oigo.','Nie krzycz, przecież cię słyszę.','dlon',.4,'b2'],
 ['nico','¡Esa es de mamá!','To słowa mamy!','smiech']],
 q:{p:['Nico corre al lado del pozo. ¿Qué le dices?','Nico biega przy studni. Co mu mówisz?'],re:/\bno (corras|te (caigas|acerques))\b/,mal:[[/\bno corr(e|er|es)\b/,'Con «no», la «e» se hace «a»: «no corras».','Z «no» litera „e” robi się „a”: «no corras».']],alt:/\b(cuidado|para|ven aqui)\b/,sl:['no corras','nie biegaj'],bien:['«No corras». Se ha parado. Gracias.','«No corras». Stanął. Dziękuję.'],pista:['«Corre», pero con «no» delante y con «as» al final.','«Corre», tylko z «no» z przodu i z „as” na końcu.'],fin:['No corras. Con «no», la «e» se vuelve «a».','«No corras». Z «no» litera „e” zamienia się w „a”.']}},
{t:'las órdenes para todos',a:{v:'pasar',tpl:'wchodzić, przechodzić',c:[['tú','pas*a*','wejdź (jedna osoba)','ty'],['usted','pas*e*','proszę wejść (jedna osoba, grzecznie)','pan, pani'],['vosotros','pas*ad*','wejdźcie','wy'],['ustedes','pas*en*','proszę wejść (wiele osób, grzecznie)','państwo']]},b:{cz:'todo junto',czpl:'wszystko razem',zd:['Siéntate, por favor.','Dímelo otra vez.','Sentaos ya.']},s:['Tú, pasa. Usted, pase. Con «usted», la «a» se hace «e». Es más educado.','«Tú, pasa». «Usted, pase». Przy «usted» litera „a” robi się „e”. To grzeczniejsze.'],l:[
 ['luis','Una sola orden, y cada uno la oye a su manera.','Jedno polecenie, a każdy słyszy je po swojemu.','dlon',.4,'T'],
 ['trini','Tú, pasa. Usted, pase.','Ty, wejdź. Pani, proszę wejść.','alza',.4,'a0-1'],
 ['nico','Vosotros, pasad. Ustedes, pasen.','Wy, wejdźcie. Państwo, proszę wejść.','licz',.5,'a2-3'],
 ['luis','Y las palabras pequeñas se pegan detrás: siéntate.','A małe słówka przyklejają się z tyłu: «siéntate», siadaj.','wskaz',.4,'b0'],
 ['trini','Dímelo. ¡Tres palabras en una!','«Dímelo», powiedz mi to. Trzy słowa w jednym!','licz',.4,'b1'],
 ['nico','Dámelo. Cómetelo. Cállate.','Daj mi to. Zjedz to. Cicho bądź.','wskaz'],
 ['luis','Nico.','Nico.','biodra'],
 ['nico','Es un ejemplo.','To tylko przykład.','dlon'],
 ['luis','Sentaos ya, que se caen las letras.','Siadajcie już, bo litery spadną.','palmas',.4,'b2']],
 q:{p:['Llega una señora mayor. Invítala a pasar.','Przychodzi starsza pani. Zaproś ją do środka.'],re:/\b(pase|entre)\b/,mal:[[/\b(pasa|entra)\b/,'Eso es para «tú». Con «usted», acaba en «e».','To do „ty”. Przy «usted» kończy się na „e”.']],sl:['pase','proszę wejść'],bien:['Pase, pase. Así da gusto.','«Pase, pase». Aż miło.'],pista:['Con «usted», «pasa» acaba en «e».','Przy «usted» słowo «pasa» kończy się na „e”.'],fin:['Pase, por favor. Para «usted», con «e».','«Pase, por favor». Do «usted» z „e” na końcu.']}}],
/* ---------- ciekawostki ---------- */
cur1:[
{t:'el sombrero de la eñe',a:{v:'la eñe',tpl:'litera „ñ”',n:[['annus','a_ñ_o','rok (po łacinie)','rok'],['canna','ca_ñ_a','trzcina (po łacinie)','trzcina; wędka'],['pannus','pa_ñ_o','sukno (po łacinie)','sukno; ściereczka']]},b:{cz:'curiosidades',czpl:'ciekawostki',zd:['¡Es mi cumpleaños!','La niña tiene sueño.']},s:['Antes eran dos enes: annus. Una se subió encima de la otra: año.','Kiedyś były dwa „n”: „annus”. Jedno wskoczyło na drugie: «año».'],l:[
 ['luis','Hoy, un secreto de letras. Esto es latín, el abuelo del español.','Dziś literowa tajemnica. To łacina, babcia hiszpańskiego.','mach',.4,'T'],
 ['trini','Annus. Año.','„Annus”. «Año», rok.','alza',.4,'a0'],
 ['nico','Canna, caña. Pannus, paño.','„Canna”, «caña», trzcina. „Pannus”, «paño», sukno.','licz',.4,'a1-2'],
 ['luis','Los monjes copiaban a mano y el pergamino era caro. De dos enes, ponían una encima, pequeñita.','Mnisi przepisywali ręcznie, a pergamin był drogi. Z dwóch „n” jedno stawiali na górze, malutkie.','dlon'],
 ['trini','¡La eñe lleva otra ene de sombrero!','„Ñ” nosi drugie „n” jak kapelusz!','smiech'],
 ['nico','¡Mañana es mi cumpleaños!','Jutro mam urodziny!','obie',.4,'b0'],
 ['trini','Mentira. Es en otoño.','Nieprawda. Są jesienią.','biodra'],
 ['nico','La niña tiene sueño.','Dziewczynka jest śpiąca.','wskaz',.3,'b1'],['trini','¡No tengo!','Wcale nie!','biodra',.3],['luis','Sin eñe, el español no podría ni dormir. Ni llamarse español.','Bez „ñ” hiszpański nie mógłby nawet spać. Ani nazywać się «español».','smiech',.5]],
 q:{p:['Dime una palabra con eñe.','Powiedz jakieś słowo z „ñ”.'],re:{test:(g,s='')=>/ñ/i.test(s)},mal:[[{test:(g,s='')=>!/ñ/i.test(s)&&/\b(anos?|nin[oa]s?|suenos?|manana|espana|espanola?|otono|canas?|panos?|montanas?|aranas?|banos?|pequen[oa]s?|senora?|cumpleanos|cabanas?|castanas?|lena|dueno|duena|companer[oa]|ensenar)\b/.test(g)},'Casi. Ponle el sombrero: «año».','Prawie. Włóż mu kapelusz: «año».']],sl:['el sueño','sen; senność'],bien:['Con su sombrero y todo.','Z kapeluszem i ze wszystkim.'],pista:['Por ejemplo, lo que tienes antes de dormir.','Na przykład to, co się ma przed zaśnięciem.'],fin:['«Sueño», «niño», «mañana». Hay muchas.','«Sueño», «niño», «mañana». Jest ich dużo.']}},
{t:'la letra que se calla',a:{v:'la hache',tpl:'litera „h”',n:[['farina','_h_arina','mąka (po łacinie)','mąka'],['folia','_h_oja','liście (po łacinie)','liść'],['ficus','_h_igo','figa (po łacinie)','figa']]},b:{cz:'curiosidades',czpl:'ciekawostki',zd:['La hache no suena.','Hola, higo, hoja, hilo.']},s:['La hache está, pero no se oye. Hola suena «ola».','„H” jest, ale go nie słychać. «Hola» brzmi jak „ola”.'],l:[
 ['luis','La hache no suena. Está ahí, callada, desde hace siglos.','„H” nie brzmi. Siedzi tam po cichu od stuleci.','dlon',.4,'T b0'],
 ['luis','Antes, muchas eran efes: farina, harina.','Dawniej wiele z nich było literami „f”: „farina”, «harina», mąka.','wskaz',.4,'a0'],
 ['trini','Folia, hoja. Ficus, higo.','„Folia”, «hoja», liść. „Ficus”, «higo», figa.','alza',.4,'a1-2'],
 ['nico','¿Y adónde se fue la efe?','A gdzie się podziało „f”?','dlon'],
 ['luis','Se fue soplando, cada vez más flojito, hasta que no quedó nada.','Wydmuchało się, coraz słabiej, aż nic nie zostało.','mach'],
 ['nico','Como Trini cuando rompe algo: ni se la oye.','Jak Trini, kiedy coś zbije: w ogóle jej nie słychać.','smiech'],
 ['trini','Hola, higo, hoja, hilo. Todas calladas.','«Hola», «higo», «hoja», «hilo». Wszystkie po cichu.','licz',.5,'b1']],
 q:{p:['¿Suena la hache en «hola»?','Czy w słowie «hola» słychać „h”?'],re:/^no$|^no (?!(lo )?(se|entiendo|comprendo)\b)|\bmuda\b|\bno (suena|se (oye|pronuncia|escucha))\b|^(que va|para nada|nunca)\b/,sl:['la hache','litera „h”'],bien:['No suena. Pero si la quitas, se enfada.','Nie brzmi. Ale jeśli ją zabrać, obraża się.'],pista:['Di «hola» despacio y escucha.','Powiedz powoli «hola» i posłuchaj.'],fin:['No suena. Está para que la veamos.','Nie brzmi. Jest po to, żeby ją było widać.']}}],
cur2:[
{t:'las palabras viajeras',a:{v:'palabras viajeras',tpl:'słowa podróżniczki',n:[['assukkar','_az_úcar','cukier (po arabsku)','cukier'],['azzayt','_a_ceite','oliwa (po arabsku)','oliwa'],['alqutn','_al_godón','bawełna (po arabsku)','bawełna']]},b:{cz:'curiosidades',czpl:'ciekawostki',zd:['Almohada, alfombra, aldea.','¡Ojalá haya higos!']},s:['Azúcar, aceite y algodón vinieron del árabe. Muchas empiezan por «a» o por «al».','«Azúcar», «aceite» i «algodón» przyszły z arabskiego. Wiele z nich zaczyna się na „a” albo „al”.'],l:[
 ['luis','Durante casi ocho siglos, en España también se habló árabe. Se quedaron miles de palabras.','Przez prawie osiem stuleci w Hiszpanii mówiono też po arabsku. Zostały tysiące słów.','obie',.4,'T'],
 ['trini','Assukkar. ¡Azúcar!','„Assukkar”. «Azúcar», cukier!','alza',.4,'a0'],
 ['nico','Azzayt, aceite.','„Azzayt”, «aceite», oliwa.','alza',.4,'a1'],
 ['luis','Alqutn, algodón. Ese «al» era su «el».','„Alqutn”, «algodón», bawełna. To „al” było ich „el”.','wskaz',.4,'a2'],
 ['nico','Entonces, «el algodón» lleva dos.','Czyli w «el algodón» są dwa.','licz'],
 ['luis','Y nadie se queja.','I nikt się nie skarży.','smiech'],
 ['trini','Almohada, alfombra, aldea.','Poduszka, dywan, wioska.','licz',.4,'b0'],
 ['luis','Y «ojalá» era una frase entera: «si Dios quiere».','A «ojalá», oby, to było całe zdanie: „jeśli Bóg zechce”.','dlon'],
 ['nico','¡Ojalá haya higos!','Oby były figi!','obie',.5,'b1']],
 q:{p:['Dime una palabra dulce que vino del árabe.','Podaj słodkie słowo, które przyszło z arabskiego.'],re:/\b(azucar|almibar|naranjas?|sandias?|albaricoques?|jarabe|alfajor(es)?)\b/,esp:[[/\b(almibar|naranjas?|sandias?|albaricoques?|jarabe|alfajor(es)?)\b/,'También vino de allí. Y sin cucharita.','To też przyszło stamtąd. I bez łyżeczki.']],sl:['el azúcar','cukier'],bien:['Azúcar. Dos cucharaditas, por favor.','Cukier. Poproszę dwie łyżeczki.'],pista:['Se pone en el café.','Wsypuje się to do kawy.'],fin:['El azúcar. Vino de muy lejos, por mar.','«El azúcar», cukier. Przypłynął z bardzo daleka.']}},
{t:'los signos del revés',a:{v:'¿? ¡!',tpl:'pytajniki i wykrzykniki',n:[['Vienes.','_¿_Vienes_?_','Przychodzisz.','Przychodzisz?'],['Hay higos.','_¿_Hay higos_?_','Są figi.','Są figi?'],['Llueve.','_¡_Llueve_!_','Pada.','Pada!']]},b:{cz:'curiosidades',czpl:'ciekawostki',zd:['¿Quién ronca?','¡El maestro ronca!']},s:['«Vienes» y «¿Vienes?» son la misma palabra. Solo sube la voz.','«Vienes» i «¿Vienes?» to to samo słowo. Tylko głos idzie w górę.'],l:[
 ['luis','El español avisa: la pregunta empieza con un signo del revés.','Hiszpański uprzedza: pytanie zaczyna się odwróconym znakiem.','wskaz',.4,'T'],
 ['trini','Vienes. ¿Vienes?','Przychodzisz. Przychodzisz?','alza',.4,'a0'],
 ['luis','Las palabras son las mismas. Cambia la música.','Słowa są te same. Zmienia się melodia.','mach'],
 ['nico','Hay higos. ¿Hay higos?','Są figi. Są figi?','dlon',.4,'a1'],
 ['trini','Llueve. ¡Llueve!','Pada. Pada!','obie',.4,'a2'],
 ['nico','¿Y por qué del revés?','A czemu do góry nogami?','dlon'],
 ['luis','Para saber desde el principio cómo hay que cantar. Se les ocurrió hace más de doscientos años.','Żeby od początku było wiadomo, jak to zaśpiewać. Wpadli na to ponad dwieście lat temu.','tak'],
 ['nico','¿Quién ronca?','Kto chrapie?','dlon',.4,'b0'],
 ['trini','¡El maestro ronca!','Pan nauczyciel chrapie!','smiech',.4,'b1'],
 ['luis','Solo en la siesta.','Tylko w czasie sjesty.','wzrusz']],
 q:{p:['Pregúntame si hay higos. Con música.','Zapytaj mnie, czy są figi. Z melodią.'],re:/\b(hay|quedan|tiene|tienes) (unos |algunos |mas )?higos\b/,sl:['hay','jest, są'],bien:['Se ha oído el signo. Y no, no quedan.','Było słychać ten znak. I nie, już się skończyły.'],pista:['Las mismas palabras que «hay higos».','Te same słowa co w «hay higos».'],fin:['¿Hay higos? La voz sube al final.','«¿Hay higos?» Głos idzie na końcu w górę.']}}],
cur3:[
{t:'las palabras de juguete',a:{v:'palabras de juguete',tpl:'słowa jak zabawki',n:[['murciélago','a e i o u','nietoperz','wszystkie pięć samogłosek'],['reconocer','reconocer','rozpoznawać','tak samo od tyłu'],['oía','o í a','słyszeć (dawniej: ja, on, ona)','same samogłoski, trzy sylaby']]},b:{cz:'curiosidades',czpl:'ciekawostki',zd:['Yo oía el mar.','Un otorrinolaringólogo.']},s:['Murciélago tiene las cinco vocales. Reconocer se lee igual del revés.','«Murciélago», nietoperz, ma wszystkie pięć samogłosek. «Reconocer» czyta się tak samo od tyłu.'],l:[
 ['luis','Hay palabras que son un juguete. ¿Qué tiene dentro un murciélago?','Są słowa jak zabawki. Co ma w środku nietoperz?','dlon',.4,'T a0'],
 ['nico','Alas.','Skrzydła.','obie'],
 ['luis','Las cinco vocales. Contadlas.','Wszystkie pięć samogłosek. Policzcie.','licz'],
 ['trini','Reconocer. Y del revés… ¡reconocer!','«Reconocer», rozpoznawać. A od tyłu… «reconocer»!','smiech',.4,'a1'],
 ['nico','Oía. Tres golpes y ninguna consonante.','«Oía». Trzy klaśnięcia i ani jednej spółgłoski.','palmas',.4,'a2'],
 ['trini','Yo oía el mar.','Słyszałam morze.','piers',.4,'b0'],
 ['luis','Y una muy larga: otorrinolaringólogo.','I jedno bardzo długie: «otorrinolaringólogo», laryngolog.','mach',.5,'b1'],
 ['nico','¿Eso muerde?','To gryzie?','dlon'],
 ['luis','No. Mira oídos, narices y gargantas.','Nie. Zagląda do uszu, nosów i gardeł.','smiech']],
 q:{p:['¿Qué palabra se lee igual del derecho y del revés?','Które słowo czyta się tak samo w obie strony?'],re:{test:g=>g.split(' ').some(w=>w.length>2&&w===[...w].reverse().join(''))},sl:['reconocer','rozpoznawać'],bien:['Da igual por dónde empieces.','Wszystko jedno, od której strony zaczniesz.'],pista:['Es la que ha dicho Trini: «re…». O una muy corta, como el oso.','To, które powiedziała Trini: «re…». Albo bardzo krótkie, jak niedźwiedź.'],fin:['Reconocer. Y también «oso» y «ojo».','«Reconocer». A także «oso», niedźwiedź, i «ojo», oko.']}},
{t:'una palabra para media frase',a:{v:'una sola palabra',tpl:'jedno jedyne słowo',n:[['levantarse pronto','madrugar','wcześnie wstawać','wstawać o świcie'],['usar por primera vez','estrenar','używać pierwszy raz','włożyć albo użyć po raz pierwszy'],['charlar en la mesa','la sobremesa','rozmawiać przy stole','czas przy stole po jedzeniu']]},b:{cz:'curiosidades',czpl:'ciekawostki',zd:['Nico estrena zapatos.','A quien madruga, Dios le ayuda.']},s:['Madrugar: levantarse muy pronto. Estrenar: usar algo por primera vez.','«Madrugar»: bardzo wcześnie wstawać. «Estrenar»: użyć czegoś pierwszy raz.'],l:[
 ['luis','Hay cosas que en otros idiomas necesitan media frase. Aquí basta una palabra.','Są rzeczy, na które inne języki potrzebują pół zdania. Tu wystarczy jedno słowo.','dlon',.4,'T'],
 ['trini','Levantarse pronto: madrugar.','Wcześnie wstawać: «madrugar».','alza',.4,'a0'],
 ['nico','Usar algo por primera vez: estrenar.','Użyć czegoś pierwszy raz: «estrenar».','alza',.4,'a1'],
 ['luis','Y quedarse en la mesa charlando después de comer: la sobremesa.','A siedzieć po jedzeniu przy stole i gawędzić: «la sobremesa».','tak',.4,'a2'],
 ['nico','En casa dura más que la comida.','U nas trwa dłużej niż samo jedzenie.','wzrusz'],
 ['trini','Nico estrena zapatos.','Nico ma pierwszy raz na sobie nowe buty.','wskaz',.4,'b0'],
 ['nico','Los he estrenado en un charco.','Ochrzciłem je w kałuży.','dol'],
 ['luis','A quien madruga, Dios le ayuda.','Kto rano wstaje, temu Pan Bóg daje.','smiech',.4,'b1'],
 ['trini','Yo madrugo y el gallo sigue durmiendo.','Ja wstaję, a kogut dalej śpi.','piers']],
 q:{p:['Hoy llevas zapatos nuevos por primera vez. ¿Qué haces?','Masz dziś pierwszy raz na nogach nowe buty. Co robisz?'],re:/\bestren(o|ar(los?)?|as|a|ando(los)?|ado)\b/,sl:['estrenar','użyć po raz pierwszy'],bien:['Los estrenas. Que te duren.','Nowe! Niech długo służą.'],pista:['Empieza como «estrella».','Zaczyna się jak «estrella», gwiazda.'],fin:['Los estreno. Una sola palabra.','«Los estreno». Jedno słowo.']}}],
/* ---------- na końcu: subjuntivo ---------- */
sub1:[
{t:'el verbo de los deseos',a:{v:'que… cenar',tpl:'żeby… zjeść kolację',baz:'zjeść kolację',r:['cen*e*','cen*es*','cen*e*','cen*emos*','cen*éis*','cen*en*']},b:{cz:'subjuntivo',zd:['Quiero que cenes.','Mamá quiere que cenemos.']},s:['Tú cenas: es verdad. Quiero que cenes: es un deseo. La «a» se hace «e».','«Tú cenas»: to prawda. «Quiero que cenes»: to życzenie. „A” robi się „e”.'],l:[
 ['luis','El subjuntivo. No os asustéis: es el modo de pedir deseos.','Subjuntivo. Nie bójcie się: to sposób na życzenia.','obie',.4,'T'],
 ['luis','Los que acaban en «ar» se ponen una «e».','Te, które kończą się na „ar”, zakładają „e”.','wskaz'],
 ['trini','Que yo cene, que tú cenes, que él cene.','Żebym ja zjadła, żebyś ty zjadł, żeby on zjadł.','alza',.3,'a0-2'],
 ['nico','Que cenemos, que cenéis, que cenen.','Żebyśmy zjedli, żebyście zjedli, żeby zjedli.','licz',.5,'a3-5'],
 ['luis','«Tú cenas»: es verdad. «Quiero que cenes»: todavía no.','«Tú cenas»: to prawda. «Quiero que cenes»: jeszcze nie.','dlon',.5,'b0'],
 ['trini','Quiero que Pepa cene. Hoy no tiene hambre.','Chcę, żeby Pepa zjadła kolację. Dziś nie ma apetytu.','dol'],
 ['nico','Y mamá quiere que cenemos a las ocho.','A mama chce, żebyśmy jedli o ósmej.','wzrusz',.4,'b1']],
 q:{p:['Tú no cenas. Pero yo quiero que…','Nie jesz kolacji. Ale ja chcę, żeby… («quiero que»…)'],ok:['cenes','que cenes','quiero que cenes'],sl:['cenes','zjeść kolację (ty: życzenie)'],bien:['Que cenes. Y que te guste.','Żeby była kolacja. I żeby smakowała.'],pista:['La «a» de «cenas» se vuelve «e».','„A” z «cenas» zamienia się w „e”.'],fin:['Quiero que cenes. Con «e», porque es un deseo.','«Quiero que cenes». Z „e”, bo to życzenie.']}},
{t:'«que aproveche»',a:{v:'que… comer',tpl:'żeby… zjeść',baz:'zjeść',r:['com*a*','com*as*','com*a*','com*amos*','com*áis*','com*an*']},b:{cz:'subjuntivo',zd:['¡Que aproveche!','Espero que comas bien.']},s:['Tú comes. Espero que comas. Con «er» y con «ir», la «e» se hace «a».','«Tú comes». «Espero que comas». Przy „er” i „ir” litera „e” robi się „a”.'],l:[
 ['luis','Y los de «er» y los de «ir», del revés: se ponen una «a».','A te na „er” i „ir” na odwrót: zakładają „a”.','obie',.4,'T'],
 ['trini','Que yo coma, que tú comas, que ella coma.','Żebym ja zjadła, żebyś ty zjadł, żeby ona zjadła.','alza',.3,'a0-2'],
 ['nico','Que comamos, que comáis, que coman. ¡Se cambian los sombreros!','Żebyśmy zjedli, żebyście zjedli, żeby zjedli. Zamieniają się kapeluszami!','licz',.5,'a3-5'],
 ['luis','Os sonará: «no comas tierra».','Pewnie coś wam to przypomina: «no comas tierra», nie jedz ziemi.','wskaz'],
 ['trini','¡Las órdenes con «no» también son deseos!','Polecenia z «no» to też życzenia!','alza'],
 ['luis','Eso mismo. Y antes de comer decimos: «que aproveche».','Właśnie. A przed jedzeniem mówimy «que aproveche», smacznego.','tak',.5,'b0'],
 ['trini','Espero que comas bien, Pepa.','Mam nadzieję, że dobrze zjesz, Pepo.','dol',.4,'b1'],
 ['nico','Y yo espero que deje algo.','A ja mam nadzieję, że coś zostawi.','smiech']],
 q:{p:['Pasas al lado de alguien que está comiendo. ¿Qué le dices?','Mijasz kogoś, kto właśnie je. Co mówisz?'],re:/\b(que aproveche|buen provecho|que comas bien|que comais bien|aproveche)\b/,mal:[[/\bbuen apetito\b/,'Se entiende. Pero aquí decimos «que…».','Wiadomo, o co chodzi. Ale tu mówi się «que…».']],alt:/\ba comer\b/,sl:['que aproveche','smacznego'],bien:['Igualmente. Que aproveche.','Nawzajem. Smacznego.'],pista:['Dos palabras. La primera es «que».','Dwa słowa. Pierwsze to «que».'],fin:['¡Que aproveche! Un deseo pequeño y muy útil.','«¡Que aproveche!» Małe i bardzo przydatne życzenie.']}}],
sub2:[
{t:'la suerte de Nico',a:{v:'ojalá… tener',tpl:'oby… mieć',baz:'mieć',r:['ten_g_*a*','ten_g_*as*','ten_g_*a*','ten_g_*amos*','ten_g_*áis*','ten_g_*an*']},b:{cz:'subjuntivo',zd:['¡Ojalá tenga suerte!','Que tengas un buen día.']},s:['Yo tengo: es verdad. Ojalá tenga: es un deseo. De «tengo» sale «tenga».','«Yo tengo»: to prawda. «Ojalá tenga»: to życzenie. Z «tengo» powstaje «tenga».'],l:[
 ['luis','¿Os acordáis de «yo tengo»? De ahí sale todo: tenga.','Pamiętacie «yo tengo»? Stamtąd wszystko się bierze: «tenga».','dlon',.4,'T'],
 ['trini','Que yo tenga, que tú tengas, que él tenga.','Żebym ja miała, żebyś ty miał, żeby on miał.','alza',.3,'a0-2'],
 ['nico','Que tengamos, que tengáis, que tengan.','Żebyśmy mieli, żebyście mieli, żeby mieli.','licz',.5,'a3-5'],
 ['luis','Con «ojalá», el deseo va solo.','Z «ojalá», oby, życzenie idzie samo.','mach'],
 ['nico','¡Ojalá tenga suerte con las canicas!','Obym miał szczęście w grze w kulki!','obie',.4,'b0'],
 ['trini','Ojalá tenga diez años mañana.','Obym jutro miała dziesięć lat.','piers'],
 ['luis','Eso tarda un poco más. De momento, que tengas un buen día.','To potrwa trochę dłużej. Na razie życzę ci dobrego dnia.','smiech',.5,'b1']],
 q:{p:['Alguien se va de viaje. ¿Qué le deseas?','Ktoś wyjeżdża w podróż. Czego mu życzysz?'],re:/\bque (\w+ ){0,2}(tengas?|tengan|tengais|vaya|vayas|llegues?|disfrutes?|pases?|paseis|vuelvas?|diviertas?|descanses|haya|salga)\b|\bbuen viaje\b/,fr:1,sl:['que tengas suerte','powodzenia'],bien:['Con un deseo así, se viaja mejor.','Z takim życzeniem lepiej się podróżuje.'],pista:['Empieza con «que tengas…».','Zacznij od «que tengas…».'],fin:['Que tengas buen viaje. Y el camino pesa menos.','«Que tengas buen viaje». I droga od razu lżejsza.']}},
{t:'lo que pasará un día',a:{v:'siempre · un día',tpl:'zawsze · kiedyś, w przyszłości',n:[['cuando vienes','cuando ven_g_*as*','kiedy przychodzisz','kiedy przyjdziesz'],['cuando llueve','cuando lluev*a*','kiedy pada','kiedy będzie padać'],['cuando acabo','cuando acab*e*','kiedy kończę','kiedy skończę']]},b:{cz:'subjuntivo',zd:['Cuando vienes, nos reímos.','Cuando vengas, nos reiremos.','Cuando sea mayor, seré pirata.']},s:['Cuando vienes: pasa siempre. Cuando vengas: aún no ha pasado.','«Cuando vienes»: tak jest zawsze. «Cuando vengas»: to się jeszcze nie stało.'],l:[
 ['luis','«Cuando» tiene dos caras: lo que pasa siempre y lo que aún no ha pasado.','«Cuando», kiedy, ma dwie twarze: to, co dzieje się zawsze, i to, co się jeszcze nie stało.','obie',.4,'T'],
 ['trini','Cuando vienes. Cuando vengas.','Kiedy przychodzisz. Kiedy przyjdziesz.','alza',.4,'a0'],
 ['luis','Cuando vienes, nos reímos: pasa siempre.','Kiedy przychodzisz, śmiejemy się: tak jest zawsze.','dlon',.4,'b0'],
 ['nico','Cuando vengas, nos reiremos: todavía no has venido.','Kiedy przyjdziesz, będziemy się śmiać: jeszcze cię nie ma.','tak',.4,'b1'],
 ['trini','Cuando llueve. Cuando llueva.','Kiedy pada. Kiedy będzie padać.','alza',.4,'a1'],
 ['trini','Y cuando acabe la clase, me como el higo.','A kiedy skończy się lekcja, zjem figę.','piers',.4,'a2'],
 ['nico','Cuando sea mayor, seré pirata.','Kiedy będę duży, zostanę piratem.','biodra',.4,'b2'],
 ['luis','Cuando seas mayor, ven a contármelo.','Kiedy będziesz duży, przyjdź mi o tym opowiedzieć.','piers']],
 q:{p:['Hoy no puedes jugar. ¿Cuándo jugamos? Cuando…','Dziś nie możesz się bawić. Kiedy się pobawimy? «Cuando»…'],re:/(^|\bcuando )(\w+ ){0,2}(tengas?|tengamos|puedas?|podamos|quieras?|vengas?|acabes?|acabemos|sea|vuelvas?|haya|haga|termines?|terminemos|llueva|salgas?|deje|dejen|apetezca|estes?|digas?|llegues?)\b/,mal:[[/\bcuando (puedo|tengo|termino|acabo|quiero|salgo|vengo)\b/,'Eso pasa siempre. Un día que aún no ha llegado: «cuando pueda…».','Tak jest zawsze. A o dniu, który jeszcze nie nadszedł: «cuando pueda…».']],sl:['cuando pueda','kiedy tylko będę móc'],bien:['Eso espero. Tengo paciencia de árbol.','Mam nadzieję. Cierpliwości mam jak drzewo.'],pista:['Con «poder»: «puedo» se hace «pueda».','Z «poder»: «puedo» zamienia się w «pueda».'],fin:['Cuando puedas. Con «a», porque aún no ha llegado.','«Cuando puedas». Z „a”, bo to jeszcze nie nadeszło.']}}],
sub3:[
{t:'los últimos rebeldes',a:{v:'los últimos rebeldes',tpl:'ostatni buntownicy',c:[['ser','s_e_*a*','być kimś (życzenie)','być (kimś)'],['ir','v_ay_*a*','pójść (życzenie)','iść'],['haber','h_ay_*a*','żeby było','być, istnieć'],['saber','s_ep_*a*','wiedzieć (życzenie)','wiedzieć'],['estar','est*é*','być gdzieś (życzenie)','być (gdzieś)'],['dar','d*é*','dać (życzenie)','dawać']]},b:{cz:'subjuntivo',zd:['¡Ojalá haya sol!','Sea como sea.']},s:['Ser: sea. Haber: haya. Ojalá sea, ojalá haya. Se aprenden de oído.','«Ser»: «sea». «Haber»: «haya». «Ojalá sea», «ojalá haya». Uczy się ich ze słuchu.'],l:[
 ['luis','Quedan seis cabezotas. Con ellos, ya lo tenemos todo.','Zostało sześciu uparciuchów. Z nimi mamy już wszystko.','licz',.4,'T'],
 ['trini','Ser: sea. Ir: vaya.','Być: «sea». Iść: «vaya».','alza',.3,'a0-1'],
 ['nico','Haber: haya. Saber: sepa.','Być, istnieć: «haya». Wiedzieć: «sepa».','licz',.3,'a2-3'],
 ['trini','Estar: esté. Dar: dé.','Być gdzieś: «esté». Dawać: «dé».','alza',.4,'a4-5'],
 ['nico','¿Y por qué son tan raros?','A czemu są takie dziwne?','dlon'],
 ['luis','De tanto usarlos. Las palabras también se gastan, como los zapatos.','Od ciągłego używania. Słowa też się wycierają, jak buty.','smiech'],
 ['trini','¡Ojalá haya sol!','Oby było słońce!','obie',.4,'b0'],
 ['luis','Sea como sea, ya son vuestros.','Tak czy inaczej, są już wasze.','tak',.5,'b1']],
 q:{p:['Dime un deseo que empiece por «ojalá haya».','Powiedz życzenie, które zaczyna się od «ojalá haya».'],re:/\bojala (que )?haya \w+/,fr:1,sl:['ojalá haya','oby był; oby była; oby było'],bien:['Ojalá. Lo repito contigo.','Oby. Powtarzam razem z tobą.'],pista:['Por ejemplo, sol. O higos.','Na przykład słońce, «sol». Albo figi, «higos».'],fin:['Ojalá haya sol. Y sillas para todos.','«Ojalá haya sol». I krzesła dla wszystkich.']}},
{t:'la ballena de Nico',a:{v:'seguro · quizá',tpl:'na pewno · może',n:[['creo que viene','no creo que ven_g_*a*','myślę, że przyjdzie','nie sądzę, żeby przyszedł'],['sé que está','puede que est*é*','wiem, że tam jest','może tam być'],['es verdad que hay','dudo que h_ay_*a*','to prawda, że jest','wątpię, żeby był']]},b:{cz:'subjuntivo',zd:['Creo que es un barco.','No creo que sea un barco.','Puede que sea una ballena.']},s:['Creo que es: casi seguro. No creo que sea: tengo dudas. La duda pide subjuntivo.','«Creo que es»: prawie na pewno. «No creo que sea»: wątpię. Wątpliwość prosi o subjuntivo.'],l:[
 ['luis','Lo seguro va con el verbo de siempre. La duda, con el subjuntivo.','To, co pewne, idzie ze zwykłym czasownikiem. Wątpliwość z subjuntivo.','obie',.4,'T'],
 ['trini','Creo que viene. No creo que venga.','Myślę, że przyjdzie. Nie sądzę, żeby przyszedł.','alza',.4,'a0'],
 ['nico','Sé que está. Puede que esté.','Wiem, że tam jest. Może tam być.','licz',.4,'a1'],
 ['trini','Es verdad que hay ballenas. Dudo que haya ballenas aquí.','To prawda, że są wieloryby. Wątpię, żeby były tu wieloryby.','alza',.4,'a2'],
 ['luis','Allí, en el mar. ¿Qué es aquello?','Tam, na morzu. Co to jest?','wskaz',.4],
 ['trini','Creo que es un barco.','Myślę, że to statek.','dlon',.4,'b0'],
 ['nico','No creo que sea un barco. Puede que sea una ballena.','Nie sądzę, żeby to był statek. Może to wieloryb.','obie',.5,'b1 b2'],
 ['luis','Puede que sea una roca. Pero me gusta más tu ballena.','Może to skała. Ale twój wieloryb podoba mi się bardziej.','piers']],
 q:{p:['¿Tú crees que es una ballena?','A ty myślisz, że to wieloryb?'],re:/\b(no (lo )?creo(?! que es)|puede (ser|que (si|no|(lo )?sea))|(?<!no )creo que (si|no|es)|(quizas?|tal vez|ojala|dudo que) (lo )?sea|(a lo mejor|igual|seguro que) es)\b/,fr:1,mal:[[/\bno creo que es\b/,'Con «no creo», la duda pide «sea».','Po «no creo» wątpliwość prosi o «sea».']],sl:['puede que sea','może to; możliwe, że to'],bien:['Puede que tengas razón.','Może i racja.'],pista:['Empieza con «no creo que sea» o con «puede que sea».','Zacznij od «no creo que sea» albo «puede que sea».'],fin:['Puede que sea. Puede que no. Para eso está el subjuntivo.','Może tak. Może nie. Od tego jest subjuntivo.']}}]};
/* numery lekcji: 0–15 to pary ćwiczeń z escuela-dane.js, dalej nazwy z NUEVOS. Kolejność na co dzień: od łatwego do trudnego, na końcu subjuntivo */
/* kolejność po naradzie: najpierw to, czego potrzeba w każdej rozmowie (llamarse, tener, ser, estar, querer, gustar, ir), dopiero potem przeszłość */
export const ORDEN=[1,0,2,3,14,9,'cur1','se1','pre','imp1',10,'cur2',12,4,5,'pas1','comp1',6,7,8,13,'pas2',11,'fut','comp2','se2','imp2','cur3',15,'sub1','sub2','sub3'];
/* te ćwiczenia zamieniają się miejscami: „gustar” obok „querer”, a „haré” obok reszty przyszłości; najpierw «gatito», potem «barquito» */
export const ZAMIANY=[['14:1','comp2:1'],['7:1','9:1']];
/* o co można poprosić: t – jak Luis o tym mówi, re – po czym poznaje to w zdaniu bez akcentów, l – ćwiczenia po kolei („lekcja:które”); następna prośba o to samo idzie dalej */
const T=(id,t,tpl,tem,re,l)=>({id,t,tpl,es:`${/^el /.test(t)?'Del'+t.slice(2):'De '+t}.`,pl:`O tym: ${tpl}.`,tem:[tem,tpl,''],re,l:l.split(' ')});
export const TEMAS=[
T('presente','el presente','czas teraźniejszy','el presente',/\bpresente\b|\bahora mismo\b/,'0:0 0:1 2:0 2:1 1:0 3:0 pre:0 9:0 14:0 14:1 se1:0'),
T('pasado','el pasado','czasy przeszłe','el pasado',/\bpasados?\b|\bpreteritos?\b|\bimperfecto\b|\bindefinido\b|\bayer\b/,'4:0 4:1 6:0 6:1 pas1:0 pas1:1 8:0 8:1 5:0 pas2:0 12:0 12:1 pas2:1 7:0 13:0 15:0'),
T('futuro','el futuro','czasy przyszłe','el futuro',/\bfuturos?\b/,'10:0 10:1 11:0 fut:0 comp2:1 fut:1'),
T('se','los verbos con «se»','czasowniki z „se”','los verbos con «se»',/\b(verbos?|palabras?) (con|en|que acaban en|que terminan en) se\b|\breflexivos?\b|\b(levantar|lavar|sentar|dormir)se\b/,'se1:0 se1:1 se2:0 se2:1'),
T('imperativo','las órdenes','tryb rozkazujący','las órdenes',/\bimperativo\b|\bordenes\b|\bmandar\b/,'imp1:0 imp1:1 imp2:0 imp2:1'),
T('complementos','las palabras pequeñas','dopełnienia: go, ją, mu','lo, la, le',/\bcomplementos?\b|\bpalabras? pequenas?\b|\bpronombres?\b|\blo la\b/,'comp1:0 comp1:1 comp2:0 14:1'),
T('excepciones','las excepciones','wyjątki','las excepciones',/\bexcepci\w+\b|\birregulares?\b|\brebeldes?\b/,'pre:0 pre:1 pas1:0 pas1:1 pas2:0 fut:0 pas2:1 sub3:0'),
T('plural','los plurales y los diminutivos','liczba mnoga i zdrobnienia','plurales y diminutivos',/\bplural(es)?\b|\bdiminutivos?\b/,'1:1 9:1 3:1 7:1 5:1 11:1 13:1 15:1'),
T('curiosidades','las curiosidades del idioma','ciekawostki językowe','cosas curiosas',/\bcurios\w+\b|\bsecretos?\b/,'cur1:0 cur1:1 cur2:0 cur2:1 cur3:0 cur3:1'),
T('subjuntivo','el subjuntivo','subjuntivo: życzenia i wątpliwości','el subjuntivo',/\bsubjuntivo\b|\bdeseos?\b/,'sub1:0 sub1:1 sub2:0 sub2:1 sub3:0 sub3:1')];
/* prośba o zmianę tematu w dowolnym zdaniu; NAZWA: słowo, po którym wiadomo, że chodzi o lekcję, a nie o zwykłą rozmowę */
export const INNY=/\b(otro|distinto|diferente|nuevo) tema\b|\btema (distinto|diferente|nuevo)\b|\bcambi\w+ (de |el )?tema\b|\b(hablar|hablamos|hable|hablemos|habla|clase|leccion|dar|hacer|aprender|estudiar)\b.*\b(otra cosa|otro tema|otras cosas)\b/,
  NAZWA=/\b(clase|leccion|pizarra|tema|verbos?|gramatica|subjuntivo|imperativo|preterito|imperfecto|complementos?|reflexivos?|diminutivos?|plural(es)?|excepciones)\b/,
  CHCE=/\b(hablar|hablamos|hable|hablemos|hablas|habla|quiero|queremos|queria|podemos|puedes|puede|me gustaria|explic\w+|ensen\w+|aprend\w+|estudi\w+|practic\w+|repas\w+|hoy|manana)\b/;
/* «Mi hija estudia gramática», «En el pasado vivía en…», «Mi profesora explica el subjuntivo»: opowieść, a nie prośba o temat */
export const OPOWIADA=/^(?:(?:y|pero|hoy|ayer|antes|ahora|a veces) )*(?:mis?|tus?|sus?|ell[oa]s?|ella|en el|en mi|cuando|ayer) /;
/* ---------- rozmowa o zmianie tematu ---------- */
export const PIDE={es:'¿Podemos hablar de otra cosa en clase?',pl:'Czy na lekcji możemy porozmawiać o czymś innym?',tem:['otro tema en clase','inny temat lekcji','']};
export const ELIGE=[['¿Otro tema? Claro. ¿De qué queréis que hable?','Inny temat? Jasne. O czym mam mówić?'],['Bueno, el plan no se va a enfadar. ¿De qué hablamos?','No dobrze, plan się nie obrazi. O czym rozmawiamy?'],['Un maestro también se cansa de su plan. ¿Qué te apetece?','Nauczyciel też się męczy własnym planem. Na co masz ochotę?']];
/* kiedy: luego – po przerwie, hoy – dziś, przed lekcją, manana – jutro; {t} to temat (gdy od razu, wystarczy ZMIANA) */
export const VALE={luego:[['Muy bien. Después del recreo, {t}.','Bardzo dobrze. Po przerwie: {t}.']],hoy:[['Muy bien. Hoy, {t}. Empezamos a las nueve y cuarto.','Bardzo dobrze. Dziś: {t}. Zaczynamy kwadrans po dziewiątej.']],manana:[['Hoy ya no da tiempo. Mañana, lo primero, {t}.','Dziś już nie zdążymy. Jutro na początek: {t}.']]};
/* lekcja, o którą ktoś poprosił wcześniej: po powitaniu */
export const PEDIDO=[[['luis','Hoy toca {t}. Me lo han pedido.','Dziś: {t}. Była taka prośba.','dlon',.4],['nico','¿Quién? ¡Pepa no ha sido!','Kto prosił? Bo nie Pepa!','wzrusz']]];
export const NIE_DZIS=['Hoy no. El plan es el plan. Otro día, ya veremos.','Dziś nie. Plan to plan. Innym razem zobaczymy.'];
/* lekcja zaczyna się od nowa z innym tematem, a stare litery właśnie opadają */
export const ZMIANA=[[['luis','Cambiamos de tema. Que se caigan las letras. Ahora, {t}.','Zmieniamy temat. Niech litery opadną. Teraz: {t}.','palmas',.4],['trini','¡Bien! Me gusta cambiar.','Hura! Lubię zmiany.','alza']],[['luis','Olvidad lo de antes. Ahora, {t}.','Zapomnijcie o tamtym. Teraz: {t}.','obie',.4],['nico','Yo ya lo había olvidado.','Ja już zapomniałem.','smiech']]];
/* z krzesła w klasie: Luis widzi podniesioną łapę */
export const DIME=[['¿Sí? Dime.','Tak? Słucham.'],['A ver, esa mano. ¿Qué pasa?','Widzę podniesioną łapę. O co chodzi?'],['Dime. Las preguntas no muerden.','Mów. Pytania nie gryzą.']];
export const Z_KRZESLA=[{co:'tema',es:'¿Podemos hablar de otra cosa?',pl:'Czy możemy porozmawiać o czymś innym?',tem:['otro tema','inny temat','']},{co:'nie',es:'No lo entiendo.',pl:'Nie rozumiem.',tem:['no lo entiendo','nie rozumiem','']},{co:'oczym',es:'¿De qué hablamos hoy?',pl:'O czym dziś mówimy?',tem:['el tema de hoy','dzisiejszy temat','']},{co:'nic',es:'Nada, nada. Sigamos.',pl:'Nic, nic. Jedźmy dalej.',tem:['nada','nic takiego','']}];
export const O_CZYM=['Hablamos {t}.','Mówimy o tym: {t}.'],SIGAMOS=[['Pues seguimos.','No to dalej.'],['Bien. Seguimos.','Dobrze. Jedziemy dalej.']];
