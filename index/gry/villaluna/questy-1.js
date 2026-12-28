/* Questy 1–5: talerz, przepis, zdjęcie, list, latarnia. Format opisuje questy-dane.js. */
import {PIEKARNIA,POCZTA,SZKOLA,PUSTY,STOL_R,MIEJSCA_R} from './questy-dane.js';
import {RECETA} from './questy-receta.js';
import {FOTO} from './questy-foto.js';
import {LA_CARTA} from './questy-carta.js';
import {EL_FARO} from './questy-faro.js';
const NOC=[21,5],xz=([x,z],o)=>({x,z,...o});
const zupa=s=>({buena:['rosa','La sopa está en su punto. ¡Y con la sal al final!','Zupa w sam raz. I sól na końcu!'],roja:['rosa','La sopa es… roja. ¿No te dije que sin tomate? Pues mira, me gusta.','Zupa jest… czerwona. Miało być bez pomidora, prawda? A wiesz co, smakuje mi.'],salada:['rosa','¡Uf! Esta sopa tiene más sal que el mar. Bebed agua.','Uff! W tej zupie jest więcej soli niż w morzu. Pijcie wodę.'],rara:['rosa','La sopa está rara, pero está caliente. Con eso basta.','Zupa wyszła dziwna, ale gorąca. To wystarczy.']})[s]||['rosa','Comed, comed, que se enfría.','Jedzcie, jedzcie, bo stygnie.'];
export const QUESTY1=()=>[
/* ---------- 1 ---------- */
{id:'plato',kto:'rosa',t:['El plato de más','O jeden talerz za dużo'],wola:['Ven, cariño. Hoy necesito otras manos en la cocina.','Chodź, skarbie. Potrzebuję dziś w kuchni drugiej pary rąk.'],nag:70,et:[
 {c:['Tía Rosa prepara la cena. Ofrécele tu ayuda.','Ciocia Rosa szykuje kolację. Zaproponuj jej pomoc.'],kto:'rosa',p:['¿Te ayudo con la cena?','Pomóc Ci przy kolacji?'],r:[
  ['rosa','¡Ay, sí! Hoy cenamos en el jardín. Pero el sitio de más me pone nerviosa.','Oj, tak! Dziś jemy w ogrodzie. Tylko to dodatkowe miejsce mnie niepokoi.',[
   ['¿Qué tiene ese sitio?','Co jest z tym miejscem?','a'],['Una silla es una silla.','Krzesło to krzesło.','b'],['La cena vive en Madrid.','Kolacja mieszka w Madrycie.','?']]],
  ['@a','rosa','La silla es más baja y la taza está rota. Nunca las cambio, y no sé por qué.','Krzesło jest niższe, a kubek wyszczerbiony. Nigdy ich nie wymieniam i nie wiem dlaczego.','c'],
  ['@b','rosa','Esa no. Esa es más baja. Y su taza está rota, pero no la tiro.','To akurat nie. Jest niższe. A kubek jest wyszczerbiony, ale go nie wyrzucam.'],
  ['@c','rosa','Míralas tú, dentro de casa. Tú ves lo que yo ya no veo.','Obejrzyj je, są w domu. Ty zobaczysz to, czego ja już nie widzę.',[['Voy a mirar.','Zajrzę.','>'],['Ahora no puedo.','Teraz nie mogę.','x']]]]},
 {c:['Entra en la casa de la tía. Mira la silla baja y la taza rota, junto al plato de más.','Wejdź do domu cioci. Obejrzyj niskie krzesło i wyszczerbiony kubek przy dodatkowym talerzu.'],rz:[
  {dom:'rosa',lok:[-1.22,-.92],y:.45,R:.5,es:'la silla baja',pl:'niskie krzesło',czyn:'Mira las patas',n:[[null,'Las patas son cortas y un poco torcidas. La hizo alguien que estaba aprendiendo.','Nogi są krótkie i trochę krzywe. Zrobił je ktoś, kto dopiero się uczył.',[['Una silla con paciencia.','Krzesło z cierpliwością.','>'],['Aquí se sentaba alguien.','Ktoś tu siadał.','>']]]]},
  {r:'taza',id:'tazaR',dom:'rosa',lok:[-1.02,-.38],y:.80,R:.3,es:'la taza',pl:'kubek',czyn:'Cógela',n:[[null,'Está rota por un lado. El borde está gastado: alguien bebía aquí todos los días.','Z jednej strony jest wyszczerbiony. Brzeg się wytarł: ktoś pił z niego codziennie.',[['Tiene pintura azul en el asa.','Na uszku jest niebieska farba.','>'],['Es una taza vieja, nada más.','To tylko stary kubek.','>']]]]}]},
 {c:['Pregunta a la tía qué hay para cenar. Escucha bien: el orden importa.','Zapytaj ciocię, co dziś na kolację. Słuchaj uważnie, bo kolejność jest ważna.'],kto:'rosa',p:['¿Qué hay para cenar?','Co dziś na kolację?'],r:[
  ['rosa','Una sopa. Primero, el agua. Después, la cebolla. Luego, las zanahorias. Y la sal, al final. ¡Nada de tomate!','Zupa. Najpierw woda. Potem cebula. Dalej marchewki. A sól na końcu. Żadnych pomidorów!',[
   ['Vale, lo tengo.','Dobrze, wiem już wszystko.','>'],['¿Puedes repetirlo?','Możesz powtórzyć?',0],['La sopa está debajo del gato.','Zupa jest pod kotem.','?']],{cicho:1}]]},
 {c:['Haz la sopa en la cocina de la tía. Mete las cosas en la olla, en orden. Si no te acuerdas, pregúntale otra vez.','Ugotuj zupę w kuchni cioci: wkładaj rzeczy do garnka w dobrej kolejności. Jeśli coś umknie, zapytaj ją jeszcze raz.'],sc:'kuchnia'},
 {c:['Pon la mesa del jardín con la tía. Ella hace exactamente lo que oye.','Nakryj z ciocią stół w ogrodzie. Rosa robi dokładnie to, co usłyszy.'],sc:'mesa'},
 {c:['Invita a alguien al sitio de más: Paco, Pedro o Luz. La cena depende de quién venga.','Zaproś kogoś na dodatkowe miejsce: Paca, Pedra albo Luz. Od gościa zależy, jaka będzie ta kolacja.'],rz0:c=>stolR(c,1),jeden:{
  paco:{p:['Rosa te invita a cenar esta noche.','Rosa zaprasza Cię dziś na kolację.'],r:[['paco','¿A mí? ¿Y qué llevo?','Mnie? A co mam przynieść?',[['Pan, claro. Y hambre.','Chleb, jasne. I apetyt.','a',{w:{gosc:'paco'},dec:1,l:{paco:1}}],['Un paraguas para la sopa.','Parasol do zupy.','?'],['Déjalo, lo pienso otra vez.','Zostawmy to, jeszcze pomyślę.','x']]],['@a','paco','Pan, eso sí sé hacerlo. A las siete estoy allí.','Chleb to akurat umiem. Będę o siódmej.','>']]},
  pedro:{p:['Rosa te invita a cenar esta noche.','Rosa zaprasza Cię dziś na kolację.'],r:[['pedro','¿En casa de Rosa? Hace años que no voy. No sé por qué dejé de ir.','U Rosy? Od lat tam nie bywam. Nie wiem, czemu tak wyszło.',[['Entonces ven. Ella también tiene preguntas.','To przyjdź. Ona też ma pytania.','a',{w:{gosc:'pedro'},dec:1,l:{pedro:1}}],['Trae tu martillo enamorado.','Weź swój zakochany młotek.','?'],['Déjalo, lo pienso otra vez.','Zostawmy to, jeszcze pomyślę.','x']]],['@a','pedro','Vale. Pero si una silla cojea, la arreglo. Aviso.','Dobrze. Ale jak jakieś krzesło się kiwa, to je naprawię. Uprzedzam.','>']]},
  luz:{p:['Rosa te invita a cenar esta noche.','Rosa zaprasza Cię dziś na kolację.'],r:[['luz','¿Rosa sabe que me invitas a mí? Yo recuerdo cosas en las mesas.','Czy Rosa wie, że zapraszasz akurat mnie? Ja przy stołach pamiętam różne rzeczy.',[['Por eso te invito.','Właśnie dlatego Cię zapraszam.','a',{w:{gosc:'luz'},dec:1,l:{luz:1}}],['Cenamos velas con patatas.','Na kolację są świece z ziemniakami.','?'],['Déjalo, lo pienso otra vez.','Zostawmy to, jeszcze pomyślę.','x']]],['@a','luz','Iré. Pero no prometo quedarme callada.','Przyjdę. Ale nie obiecuję, że będę milczeć.','>']]}}},
 {c:c=>{const g={paco:'Paco',pedro:'Pedro',luz:'Maga Luz'}[c.w.gosc];return[`Ve a cenar al jardín de Rosa después de las siete de la tarde. También viene ${g}.`,`Wieczorem, po 19:00, przyjdź do ogrodu Rosy na kolację. Będzie też ${g}.`]},h:[19,23],scena:[STOL_R.x+1.4,STOL_R.z,5],npc:c=>({rosa:MIEJSCA_R[0],[c.w.gosc]:MIEJSCA_R[2]}),rz0:c=>stolR(c,2),r:c=>[zupa(c.w.sopa),...{
  paco:[
   [null,'Paco corta el pan. Sin mirar, pone el primer trozo a la izquierda, junto a la flor.','Paco kroi chleb. Nie patrząc, kładzie pierwszą kromkę po lewej, przy kwiatku.',[
    ['¿Por qué lo pones ahí, Paco?','Paco, czemu kładziesz ją akurat tam?','a',{w:{mesa:'pregunta'},dec:1}],['¿Preferís no hablar de eso?','Wolicie o tym nie mówić?','a',{w:{mesa:'pregunta',suave:1},dec:1,l:{rosa:1}},'Si preferís que no hablemos de eso, lo entiendo.'],['¡Qué buen tiempo hace!','Ale mamy ładną pogodę!','b',{w:{mesa:'tema'},dec:1}]]],
   ['@a','paco','Ahí… ¿No va ahí? El primer trozo siempre era para… No sé. Mis manos sí lo saben.','Tam… A nie tam jego miejsce? Pierwsza kromka zawsze była dla… Nie wiem. Moje łapy wiedzą.'],
   ['rosa','Dibujaba con la izquierda y comía con la derecha. Siempre quería el primer trozo.','Lewą ręką rysowała, a prawą jadła. Zawsze chciała pierwszą kromkę.','>',{l:{rosa:1,paco:1}}],
   ['@b','paco','Eh… sí. Muy buen tiempo.','Eee… tak. Bardzo ładna.'],['rosa','Ahí se sentaba una prima mía, de la ciudad. Ya está. Comed.','Siadała tam moja kuzynka z miasta. I tyle. Jedzcie.','>']],
  pedro:[
   [null,'Pedro toca la silla baja. Saca una lima del bolsillo y arregla una pata, sin decir nada.','Pedro dotyka niskiego krzesła. Wyjmuje z kieszeni pilnik i bez słowa poprawia jedną nogę.',[
    ['¿Conoces esa silla?','Znasz to krzesło?','a',{w:{mesa:'pregunta'},dec:1}],['¿Preferís no hablar de eso?','Wolicie o tym nie mówić?','a',{w:{mesa:'pregunta',suave:1},dec:1,l:{rosa:1}},'Si preferís que no hablemos de eso, lo entiendo.'],['¿Quién quiere más sopa?','Komu dolać zupy?','b',{w:{mesa:'tema'},dec:1}]]],
   ['@a','pedro','Es mi primera silla. Yo era un niño y la hice demasiado baja. Alguien se rio… y se sentó en ella todos los domingos.','To moje pierwsze krzesło. Byłem dzieckiem i wyszło za niskie. Ktoś się roześmiał… i siadał na nim co niedzielę.'],
   ['rosa','Para que no estuvieras triste. Dibujaba con la izquierda y tú le sujetabas el papel.','Żeby nie było ci smutno. Rysowała lewą ręką, a ty trzymałeś jej kartkę.','>',{l:{rosa:1,pedro:1}}],
   ['@b','pedro','Yo… Sí, un poco más. Gracias.','Ja… Tak, poproszę jeszcze trochę.'],['rosa','Esa silla era de una prima mía, de la ciudad. Ya está. Comed.','To krzesło mojej kuzynki z miasta. I tyle. Jedzcie.','>']],
  luz:[
   [null,'Luz saca una vela pequeña y la enciende delante del plato vacío. Rosa deja de comer.','Luz wyjmuje małą świecę i zapala ją przed pustym talerzem. Rosa przestaje jeść.',[
    ['¿Para quién es esa vela, Luz?','Dla kogo ta świeca, Luz?','a',{w:{mesa:'pregunta'},dec:1}],['¿Preferís no hablar de eso?','Wolicie o tym nie mówić?','a',{w:{mesa:'pregunta',suave:1},dec:1,l:{rosa:1}},'Si preferís que no hablemos de eso, lo entiendo.'],['Qué vela tan bonita. ¿Hay postre?','Ładna świeca. A będzie deser?','b',{w:{mesa:'tema'},dec:1}]]],
   ['@a','luz','Para quien cenaba aquí los domingos. Yo no digo el nombre. Nadie me lo ha preguntado bien todavía.','Dla osoby, która jadała tu w niedziele. Imienia nie powiem. Nikt mnie jeszcze dobrze nie zapytał.'],
   ['rosa','Dibujaba con la izquierda, ahí, donde está la flor. Lo había olvidado. No: lo había guardado.','Rysowała lewą ręką, tam, gdzie stoi kwiatek. Zapomniałam o tym. Nie: schowałam to.','>',{l:{rosa:1,luz:1}}],
   ['@b','luz','Hay postre. Siempre hay algo dulce cuando nadie quiere hablar.','Będzie. Zawsze jest coś słodkiego, kiedy nikt nie chce mówić.'],['rosa','Aquí se sentaba una prima mía, de la ciudad. Ya está. Comed.','Siadała tu moja kuzynka z miasta. I tyle. Jedzcie.','>']]}[c.w.gosc]]},
 {c:['La cena termina. Pregunta a la tía cómo está.','Kolacja się kończy. Zapytaj ciocię, jak się czuje.'],kto:'rosa',npc:c=>({rosa:MIEJSCA_R[0],[c.w.gosc]:MIEJSCA_R[2]}),rz0:c=>stolR(c,2),p:['¿Cómo estás, tía?','Jak się czujesz, ciociu?'],r:c=>[
  c.w.mesa==='tema'?['rosa','Bien, bien. Has sido muy amable… demasiado. Dime una cosa.','Dobrze, dobrze. Miło, że tak o mnie dbasz… aż za bardzo. Powiedz mi jedno.']:['rosa','Cansada. Pero es un cansancio bueno, como después de llorar. Dime una cosa.','Jestem zmęczona. Ale to dobre zmęczenie, jak po płaczu. Powiedz mi jedno.'],
  ['rosa','¿Sigo poniendo el plato de más, o ya puedo parar?','Mam dalej stawiać ten talerz czy mogę już przestać?',[
   ['Sigue. Una silla vacía también es una invitación.','Stawiaj. Puste krzesło to też zaproszenie.','si',{sn:'tak',w:{plato:'si'},dec:1,l:{rosa:1}}],['Para. Ya puedes descansar.','Przestań. Możesz już odpocząć.','no',{sn:'nie',w:{plato:'no'},dec:1}],['El plato quiere ser alcalde.','Talerz chce zostać burmistrzem.','?']]],
  ['@si','rosa','Entonces no es un plato de más. Es un plato para quien venga.','W takim razie to nie jest dodatkowy talerz. To talerz dla tego, kto przyjdzie.','>'],
  ['@no','rosa','Descansar… Qué palabra más rara. Voy a sacar la silla al jardín. Que la usen las flores.','Odpocząć… Jakie dziwne słowo. Wystawię krzesło do ogrodu. Niech służy kwiatom.','>']]}],
 kon:c=>[c.w.plato==='si'?['Rosa sigue poniendo el plato de más. Cada tres días alguien se sienta ahí, y en el jardín se oyen voces.','Rosa dalej stawia dodatkowy talerz. Co trzy dni ktoś przy nim siada i w ogrodzie słychać głosy.']:['La silla baja está en el jardín, llena de flores. Ahora Rosa pone solo los platos justos.','Niskie krzesło stoi w ogrodzie, całe w kwiatach. Rosa stawia teraz tylko tyle talerzy, ile trzeba.'],c.w.mesa==='tema'?['Rosa es amable, pero no te mira a los ojos. Te esconde algo.','Rosa jest miła, ale nie patrzy Ci w oczy. Coś przed Tobą ukrywa.']:['Rosa empieza a confiar en ti.','Rosa zaczyna Ci ufać.']],
 zez:()=>({h:'21:00',kto:'Rosa',es:'La mesa estaba puesta. Nadie se sentó.',pl:'Stół był nakryty. Nikt nie usiadł.'}),
 karta:c=>c.w.mesa==='tema'?{es:'Era una prima de la ciudad.',pl:'To była kuzynka z miasta.',pr:0}:{es:'Dibujaba con la mano izquierda.',pl:'Rysowała lewą ręką.',pr:1},
 plotka:c=>c.w.mesa==='tema'?{kto:'maria',es:'Rosa dice que en esa silla se sentaba una prima. ¿Tú lo crees?',pl:'Rosa mówi, że na tym krześle siadała kuzynka. Wierzysz w to?',tak:['No. Cambié de tema para no hacerle daño.','Nie. Zmiana tematu miała jej oszczędzić bólu.',['Eso es más amable que una mentira. Pero ella espera otra pregunta.','To milsze niż kłamstwo. Ale ona czeka na inne pytanie.']],brnie:['Sí, claro. Una prima.','Tak, jasne. Kuzynka.',['Qué raro. Nunca me ha hablado de esa prima.','Dziwne. Nigdy mi o tej kuzynce nie mówiła.']]}:null,
 slad:c=>c.w.plato==='si'?stolR(c,3):[{r:'sillabaja',...STOL_R,k:.5}],
 stoi:c=>c.w.plato==='si'&&(c.dz-c.z.dz)%3===0?{rosa:[...MIEJSCA_R[0].slice(0,3),{s:1,h:[19,21]}],[c.w.gosc]:[...MIEJSCA_R[2].slice(0,3),{s:1,h:[19,21]}]}:null,
 potem:c=>({rosa:c.w.plato==='si'?['El plato de más ya no está de más.','Dodatkowy talerz nie jest już dodatkowy.']:['Ayer puse los platos justos. Dormí toda la noche.','Wczoraj postawiłam tyle talerzy, ile trzeba. Przespałam całą noc.']})},
/* ---------- 2 ---------- */
RECETA(),
/* ---------- 3 ---------- */
FOTO(),
/* ---------- 4 ---------- */
LA_CARTA(),
/* ---------- 5 ---------- */
EL_FARO()
];
/* stół w ogrodzie; ile: 1 – nakryty, 2 – kolacja z zupą, 3 – po queście */
function stolR(c,ile){const p=(r,a,y,b,k=0,o={})=>({r,id:r+'M',x:STOL_R.x+a,z:STOL_R.z+b,y:undefined,nad:y,k,...o});return[{r:'stolrosy',...STOL_R},p('flor',.24,.79,-.32),p('taza',-.22,.79,-.32),...(ile<3?[p('cuchara',-.29,.79,-.32),p('panecillo',0,.80,-.30)]:[]),...(ile===2?[{r:c.w.sopa==='roja'?'zuparoja':'zupa',x:STOL_R.x+.1,z:STOL_R.z+.08,nad:.79}]:[])]}
