/* Co mówią sąsiedzi, gdy wraca słowo, które osoba grająca już zna (vuelven.js).
   {n} słowo z rodzajnikiem, {N} to samo z wielkiej litery, {m} pomylona nazwa, {s} początek słowa, {x} to, co padło, {i} imię sąsiada, {z} zdanie, {g} forma na -ando/-iendo.
   Zdania pasują do rzeczy w liczbie pojedynczej i mnogiej, dlatego nie ma w nich „lo”, „la” ani „está {n}”. Płci osoby grającej nic nie zdradza. */
/* nie pamięta nazwy i pokazuje na rzecz: własne zdanie każdego i kilka wspólnych */
export const OLVIDA={
 rosa:['Ay, mi cabeza. Eso de ahí, ¿cómo se llama?','Oj, moja głowa. To tam, jak to się nazywa?'],
 paco:['Estoy en pie desde las cuatro. ¿Cómo se llama eso de ahí?','Jestem na nogach od czwartej. Jak się nazywa to tam?'],
 maria:['De mis vacas me sé todos los nombres. Pero eso de ahí, ¿cómo se llama?','Imiona moich krów znam wszystkie. Ale to tam, jak się nazywa?'],
 ines:['Me sé todas las puertas del pueblo, y mira. Eso de ahí, ¿cómo se llama?','Znam wszystkie drzwi we wsi, a tu proszę. To tam, jak się nazywa?'],
 luis:['Un alumno me ha preguntado cómo se llama eso de ahí. Y yo, en blanco.','Uczeń zapytał mnie, jak się nazywa to tam. A ja mam pustkę w głowie.'],
 pedro:['Yo me entiendo mejor con las manos. Eso de ahí, ¿cómo se llama?','Ja lepiej dogaduję się rękami. To tam, jak się nazywa?'],
 mar:['En el barco lo llamo todo «eso». ¿Y cómo se llama eso de ahí?','Na łódce na wszystko mówię „to”. A jak się nazywa to tam?'],
 duende:['Yo le he puesto un nombre muy tonto a eso de ahí. ¿Cuál es el bueno?','Temu tam nadałem bardzo głupią nazwę. A jaka jest prawdziwa?'],
 luz:['Tengo el nombre aquí, pero no sale. Eso de ahí, ¿cómo se llama?','Mam nazwę tutaj, ale nie chce wyjść. To tam, jak się nazywa?'],
 ladron:['Eso de ahí no lo he tocado, que conste. ¿Cómo se llama?','Tamtego nie ruszałem, żeby było jasne. Jak to się nazywa?'],
 kram:['Si no sé el nombre, no sé el precio. ¿Cómo se llama eso de ahí?','Nie znam nazwy, to nie znam ceny. Jak się nazywa to tam?'],
 benito:['Con el ruido de las aspas se me va todo. ¿Cómo se llama eso de ahí?','Przez ten hałas skrzydeł wszystko mi ucieka. Jak się nazywa to tam?'],
 carmen:['Quería contarle algo a Benito, y me falta una palabra. ¿Cómo se llama eso de ahí?','Chciałam coś opowiedzieć Benitowi i brakuje mi słowa. Jak się nazywa to tam?'],
 nico:['Trini y yo hemos apostado. ¿Cómo se llama eso de ahí?','Założyliśmy się z Trini. Jak się nazywa to tam?'],
 trini:['Pepa pregunta cómo se llama eso de ahí. Yo lo sé, ¿eh? Pero dilo tú.','Pepa pyta, jak się nazywa to tam. Ja wiem, żeby nie było! Ale ty powiedz.']};
export const OLVIDA_=[
 ['Mira, eso de ahí. ¿Cómo se llama? Se me ha ido la palabra.','Popatrz, to tam. Jak to się nazywa? Słowo mi uciekło.'],
 ['Tengo el nombre en la punta de la lengua. ¿Cómo se llama eso?','Mam tę nazwę na końcu języka. Jak to się nazywa?'],
 ['¿Ves eso de ahí? Iba a decir una cosa, y me falta el nombre.','Widzisz to tam? Chcę coś powiedzieć i brakuje mi nazwy.']];
/* myli nazwę: pokazuje na jedno, a mówi drugie, podobne */
export const CONFUNDE=[
 ['Mira, ahí tienes {m}. ¿O no se llama así?','Popatrz, tam jest: {mp}. A może to się tak nie nazywa?'],
 ['¿Has visto {m}? Eso de ahí, digo.','Czy widać tam {mp}? To tam, o tym mówię.'],
 ['Qué bien se ve desde aquí {m}. Ahí, justo ahí.','Jak dobrze stąd widać: {mp}. Tam, właśnie tam.']];
/* prosi, żeby spojrzeć: rzecz nazywa, a osoba grająca odnajduje ją wzrokiem */
export const MIRA_=[
 ['¿Has oído eso? Venía de {n}. ¿Miras tú?','Słychać było coś? To stamtąd: {np}. Spojrzysz?'],
 ['Algo se ha movido al lado de {n}. ¿Miras tú?','Coś się tam ruszyło: {np}. Spojrzysz?'],
 ['Me ha parecido ver un gato detrás de {n}. ¿Miras tú?','Chyba był tam kot: {np}. Spojrzysz?']];
export const MIRA_OK=[['¿Nada? Entonces era el viento. Gracias.','Nic? To był wiatr. Dzięki.'],['Pues ya no hay nada. Gracias por mirar.','No to już nic tam nie ma. Dzięki za sprawdzenie.'],['Vale. Sería un pájaro.','Dobrze. To pewnie był ptak.']];
/* co ktoś robi: sąsiad pyta o drugiego albo o to, co sam ma w łapach */
export const HACE=[['¿Qué hace {i}? Desde aquí no veo bien.','Co robi {i}? Stąd dobrze nie widzę.'],['Mira a {i}. ¿Qué está haciendo?','Popatrz: {i}. Co tam robi?']];
export const HAGO=[['Ahora no puedo parar. Estoy… ¿cómo se dice esto que hago?','Teraz nie mogę przerwać. Właśnie… jak się mówi na to, co robię?'],['Todos los días lo mismo, y hoy no me sale la palabra. ¿Qué estoy haciendo?','Codziennie to samo, a dziś nie mogę znaleźć słowa. Co ja robię?']];
/* ---------- odpowiedzi ---------- */
export const BIEN=[['¡{N}! Eso es. Gracias.','{np}! Właśnie. Dzięki.'],['Claro, {n}. Menos mal que estás aquí.','No jasne: {np}. Dobrze, że tu jesteś.'],['{N}, eso. Ya puedo seguir.','{np}, tak. Mogę mówić dalej.']];
export const BIEN_TARDE=[['¡{N}! Casi me sale antes que a ti.','{np}! Prawie udało mi się szybciej.'],['{N}, sí. Entre dos se piensa mejor.','{np}, tak. We dwoje myśli się lepiej.']];
export const BIEN_CONF=[['Es verdad: {n}. No sé en qué estaba pensando.','Prawda: {np}. Nie wiem, o czym myślę.'],['{N}, claro. Y yo diciendo otra cosa.','{np}, jasne. A ja mówię co innego.']];
export const BIEN_HACE=[['Ah, claro. {z}','A, jasne. {z}'],['Eso. {z} Ya me parecía.','No tak. {z} Tak mi się wydawało.']];
export const BIEN_HAGO=[['Eso es: estoy {g}. Gracias.','Właśnie to robię. Dzięki.']];
/* na „nie” po pomylonej nazwie i na „tak”, choć nazwa jest zła */
export const NO_ES=['¿No? ¿Y cómo se llama, entonces?','Nie? To jak to się nazywa?'],SI_ES=['¿Sí? A mí me suena raro. Creo que empieza por «{s}».','Tak? Mnie to dziwnie brzmi. Chyba zaczyna się na „{s}”.'];
/* podpowiedź: sąsiad sam próbuje sobie przypomnieć */
export const PISTA=[['¿{X}? No, era otra palabra. Empieza por «{s}».','{X}? Nie, to było inne słowo. Zaczyna się na „{s}”.'],['Mmm, no. Algo con «{s}»…','Hm, nie. Coś na „{s}”…']];
export const PISTA_NOSE=[['Yo tampoco. Creo que empieza por «{s}»…','Ja też nie. Chyba zaczyna się na „{s}”…'],['¿Tampoco tú? Espera… Algo con «{s}».','Ty też nie? Czekaj… Coś na „{s}”.']];
export const TAMBIEN=['Sí, ahí también veo {x}. Pero yo digo lo otro. Empieza por «{s}».','Tak, tam też jest: {x}. Ale mówię o tym drugim. Zaczyna się na „{s}”.'];
/* przypomina sobie bez pomocy; nikt za nic nie gani */
export const YA=[['¡{N}! Ya me ha salido. Gracias de todas formas.','{np}! Już mam. I tak dziękuję.'],['Espera, espera… {N}. Eso era.','Czekaj, czekaj… {np}. To było to.']];
export const YA_HACE=[['Ah, ya veo mejor. {z}','A, teraz lepiej widzę. {z}']],YA_HAGO=[['¡Ya está! Estoy {g}. Qué cabeza la mía.','Już wiem! To właśnie robię. Co za głowa.']];
/* do nagrań: zdania bez miejsc na słowa */
export const SLOWA_VUELVEN=()=>[...Object.entries(OLVIDA).map(([id,l])=>[id,l[0]]),...[...OLVIDA_,...MIRA_OK,...HAGO,NO_ES].flatMap(l=>Object.keys(OLVIDA).map(id=>[id,l[0]]))];
