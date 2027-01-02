/* Próba poprawiania zdań, sam Node: node narzedzia/poprawki-proba.mjs [WSZYSTKO]
   1. DOBRE: poprawnych zdań nie wolno ruszyć ani zamienić na inne;  2. ZLE: zdanie z błędem → poprawka i jej waga (2 głośna, 1 cicha);
   3. wszystkie zdania ze sluch/zdania.txt i tematy.js: ile z nich zostaje zmienionych. Akcenty, wielkość liter i znaki się nie liczą.
   ROZUMIE=plik sprawdza inną wersję rozumie.js. Kończy kodem 1, gdy coś jest nie tak w częściach 1 i 2 albo w 3 przybyło zmian ponad ZNANE. */
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';import {availableParallelism} from 'node:os';
import {Rozum,pewne,czytaj} from './slownik-node.mjs';
const DOBRE=`Mucho gusto
Encantada
Encantado de conocerte
Igualmente
El gusto es mío
Hace mucho frío
Hace mucho calor hoy
Hace mucho sol
Hace mucho viento
Hoy hace un poco de frío
Tengo mucho frío
Tengo mucho calor
Tengo mucho sueño
Tengo mucho miedo
Tengo mucha hambre
Tengo mucha sed
Tengo mucha prisa
Tengo un poco de hambre
No tengo hambre
A mí también
A mí tampoco
Yo también
Yo tampoco
A mí también me gusta
A mí también me gustan los perros
A mí no me gusta nada
A mi hermana le gusta el mar
A mis padres les gustan los gatos
A él le gusta el café
Me gusta mucho bailar
Me gusta la música y el cine
No me gustan las espinacas
Me gustas mucho
¿Te gusto?
Con mucho gusto
Qué gusto verte
Tienes buen gusto
Soy profesora
Soy vegetariana
Soy enfermero
Soy ingeniera
Soy fontanero
Soy camarera en un restaurante
Soy de Gdynia
Soy polaca
Soy muy alegre
Soy una persona tranquila
Trabajo de profesora
Trabajo de camarero
Trabajo en una oficina
Trabajo mucho
¿Qué tipo de música te gusta?
¿Qué tipo de pan es este?
Es divertido
Es muy divertido
Sí, es divertido
Es muy grato
Fue un gesto bonito
Es un pacto entre amigos
Es un pueblo precioso
De nada
Muy bien, ¿y tú?
Muy bien, ¿y usted?
Bien, gracias, ¿y usted?
Muy bien, gracias. ¿Y tú?
Qué pena
Lo siento
Lo siento mucho
Por supuesto
Claro que sí
Me duele la cabeza
Me duelen los pies
Me duele mucho la espalda
Me llamo Ola
Me llamo Katarzyna
Mi nombre es Zuza
Tengo treinta años
Tengo cuarenta y dos años
Mi hijo tiene un año
Tengo 35 años
¿Tienes frío?
¿Tienes mucha sed?
¿Cuántos años tienes?
¿Cuántos años tiene tu hermana?
Ya no tengo miedo
Estoy cansada
Estoy muy cansado
Estoy enferma
Estoy de vacaciones
Estoy de acuerdo
Estoy aprendiendo español
Estoy contento de estar aquí
Está cansado de trabajar
Es una mujer cansada
Ayer fui a la playa
Ayer fui al mercado con mi tía
Mañana voy a ir al puerto
Mañana voy a la playa
Voy a clase
Voy a casa
Estoy en casa
Salgo de casa a las ocho
Mi madre vive en Polonia
Vivo en un piso pequeño
Vivo sola con mi gato
Tengo un perro en casa
Tengo dos hermanos
Tengo una hermana mayor
Mi casa es pequeña
Mi casa es grande y bonita
Mi abuelo murió el año pasado
Mi abuela está enferma
Echo de menos a mi familia
Los tomates están maduros
Quiero dos tomates
Quiero un kilo de tomates
Quiero aprender mucho
Quiero comprar una camiseta azul
Yo quiero aprender mucho de español
Yo nací en Polonia
Yo viví en Madrid
Yo estuve en España el verano pasado
Yo no sé nadar
Yo me levanto temprano
Yo lo veo
Yo la conozco
Yo creo que va a llover
Yo desayuno a las ocho
Yo cocino los domingos
Yo estudio mucho
Yo nunca como carne
Nunca como carne
Como pan con queso
Como tú quieras
Tú hablas muy bien
Tú eres muy amable
Tú y yo somos amigos
Tú siempre llegas tarde
Ella tiene un gato negro
¿Cómo va el molino hoy?
¿Cuándo empieza la clase?
¿Cómo está tu madre?
¿Cómo son tus vecinos?
¿Dónde compraste el sombrero?
¿Dónde están los niños?
¿Dónde hay una farmacia?
¿Dónde es la fiesta?
¿A qué hora abres la panadería?
¿Qué vas a hacer mañana?
¿Qué hiciste ayer?
¿Qué has comido hoy?
¿Qué te pasa?
¿Qué prefieres, el mar o la montaña?
¿Prefieres el café o el té?
¿Por qué vives aquí?
No sé dónde
No sé cuándo viene
No sé qué hacer
Hay mucha gente
Hay muchos pájaros
Hace poco tiempo que estoy aquí
Es mucho mejor
Es mucho más grande
Me siento mucho mejor
Como mucho por la noche
El agua está fría
El agua fría es buena
Tengo las manos frías
La sopa está fría
Es un día frío
Mucha suerte
Está lloviendo mucho
La película fue aburrida
El problema es grande
Es un problema serio
La mano derecha
La foto es bonita
Hoy es un día bonito
Un vaso de agua fresca
Esta mañana he visto una ballena
He perdido mi mochila
He encontrado una moneda
Me he perdido
Mi color favorito es el verde
Mi comida favorita es la paella
Es la hermana de Paco
¿Me das un pan?
¿Me puedes ayudar?
¿Puedo sentarme aquí?
Son las tres y media
¿Cómo se dice dom en español?
¿Cómo se dice kot en español?
Como se dice kot
¿Cómo digo dom?
¿Cómo se dice chleb?
¿Qué significa pueblo?
¿Qué significa madrugar?
¿Cómo se llama esto?
Ten cuidado
Eso es todo
Bueno, hasta luego
Nos vemos mañana
¡Qué bonito!
Perdona, no te he entendido
Somos amigos
Somos cuatro en mi familia
Ellos son muy simpáticos
Estamos muy contentos
Mis padres son mayores
Me encanta cocinar
Prefiero quedarme en casa
Cuando era pequeña vivía en el campo
Si llueve, me quedo en casa
Necesito descansar un rato
Tengo que irme
Hay que tener paciencia
El frío no me gusta
El miedo es normal
Soy muy friolera
Estoy muerta de hambre
Estoy muerto de sed
Estoy a dos pasos
Es hora de comer
Tú tranquilo
Yo primero
¿Tú solo?
Y tú, ¿de dónde eres?
Mi hermano es profesor
Mi madre es médica
La guitarra suena bien
Una pregunta, por favor`.split('\n');
/* z błędem | poprawnie | waga */
const ZLE=`Soy hambre|Tengo hambre|2
Yo soy hambre|Yo tengo hambre|2
Estoy hambre|Tengo hambre|2
Estoy mucha hambre|Tengo mucha hambre|2
Soy muy hambre|Tengo mucha hambre|2
Soy sed|Tengo sed|2
Estoy sed|Tengo sed|2
Soy frío|Tengo frío|2
Yo estoy frío|Yo tengo frío|2
Soy mucho frío|Tengo mucho frío|2
Estoy muy frío hoy|Tengo mucho frío hoy|2
Estoy sueño|Tengo sueño|2
Soy sueño|Tengo sueño|2
Estoy miedo|Tengo miedo|2
Soy miedo|Tengo miedo|2
¿Eres hambre?|¿Tienes hambre?|2
No soy hambre|No tengo hambre|2
Hoy estoy mucho sueño|Hoy tengo mucho sueño|2
Soy cansado|Estoy cansado|2
Soy muy cansada|Estoy muy cansada|2
Yo soy cansada hoy|Yo estoy cansada hoy|2
Yo es cansado|Yo estoy cansado|2
Tengo cansado|Estoy cansado|2
Yo tengo cansada|Yo estoy cansada|2
Yo tengo muy cansado|Yo estoy muy cansado|2
Yo no gusto el queso|No me gusta el queso|2
Yo gusto el pan|Me gusta el pan|2
Yo gusto los perros|Me gustan los perros|2
Yo no gusto las patatas|No me gustan las patatas|2
Yo gusto mucho el mar|Me gusta mucho el mar|2
Yo gusto bailar|Me gusta bailar|2
Yo me gusta el café|Me gusta el café|2
Yo gusta la música|Me gusta la música|2
Yo hablar español|Yo hablo español|2
Yo no hablar español|Yo no hablo español|2
Yo vivir en Polonia|Yo vivo en Polonia|2
Yo comer mucho pan|Yo como mucho pan|2
Yo trabajar en una escuela|Yo trabajo en una escuela|2
Yo querer un café|Yo quiero un café|2
Yo tener un gato|Yo tengo un gato|2
Yo ser profesora|Yo soy profesora|2
Yo estar cansada|Yo estoy cansada|2
Yo estudiar en la universidad|Yo estudio en la universidad|2
Yo ir a casa|Yo voy a casa|2
Mañana yo ir a la playa|Mañana yo voy a la playa|2
Mañana yo ir a playa|Mañana yo voy a la playa|2
Yo tiene un perro|Yo tengo un perro|2
Yo no tiene dinero|Yo no tengo dinero|2
Yo quiere pan|Yo quiero pan|2
Yo quiere un café, por favor|Yo quiero un café, por favor|2
Yo vive en Gdynia|Yo vivo en Gdynia|2
Yo habla un poco|Yo hablo un poco|2
Yo es profesora|Yo soy profesora|2
Yo está en casa|Yo estoy en casa|2
Yo puede ayudar|Yo puedo ayudar|2
Yo va al mercado|Yo voy al mercado|2
¿Tú tener hermanos?|¿Tú tienes hermanos?|2
¿Tú tiene hambre?|¿Tú tienes hambre?|2
Tú quiere pan|Tú quieres pan|2
¿Tú vivir aquí?|¿Tú vives aquí?|2
Tú trabaja mucho|Tú trabajas mucho|2
¿Tú es de aquí?|¿Tú eres de aquí?|2
¿Cuántos años eres?|¿Cuántos años tienes?|2
¿Cuántos años estás?|¿Cuántos años tienes?|2
Soy treinta años|Tengo treinta años|2
Soy 30 años|Tengo 30 años|2
Yo soy cuarenta y dos años|Yo tengo cuarenta y dos años|2
Estoy veinte años|Tengo veinte años|2
Yo tengo cuatro ano|Yo tengo cuatro años|2
Tengo treinta año|Tengo treinta años|2
Mi hija tiene cinco año|Mi hija tiene cinco años|2
Tengo 12 año|Tengo 12 años|2
Mi casa es pequeño|Mi casa es pequeña|1
Mi casa es muy bonito|Mi casa es muy bonita|1
La casa es blanco|La casa es blanca|1
El coche es roja|El coche es rojo|1
Tengo un gato negra|Tengo un gato negro|1
Una casa pequeño|Una casa pequeña|1
Los zapatos son negro|Los zapatos son negros|1
Las flores son bonita|Las flores son bonitas|1
Quiero dos tomate|Quiero dos tomates|1
Dos tomate, por favor|Dos tomates, por favor|1
Quiero tres manzana|Quiero tres manzanas|1
Tengo muchos amigo|Tengo muchos amigos|1
Tengo dos hermana|Tengo dos hermanas|1
Quiero ir a playa|Quiero ir a la playa|1
Voy a playa|Voy a la playa|1
Voy a mercado|Voy al mercado|1
Voy a el mercado|Voy al mercado|1
Vengo de el puerto|Vengo del puerto|1
Estoy en plaza|Estoy en la plaza|1
El casa es grande|La casa es grande|1
La pan está bueno|El pan está bueno|1
Quiero un manzana|Quiero una manzana|1
Una gato negro|Un gato negro|1
Me gusta los gatos|Me gustan los gatos|1
No me gusta los perros|No me gustan los perros|1
Me gustan el pan|Me gusta el pan|1
Me gusta pan|Me gusta el pan|1
¿Dónde está playa?|¿Dónde está la playa?|1
Muy gracias|Muchas gracias|1
Bueno día|Buenos días|1
Buenos tardes|Buenas tardes|1
Tengo frío en los pie|Tengo frío en los pies|1`.split('\n').map(l=>l.split('|'));
/* literówki: wolno zrozumieć, nie wolno głośno poprawiać */
const PISOWNIA=`Kiero un pan|quiero un pan
Donde esta la pnaderia|dónde está la panadería
Me yamo Ola|me llamo ola
Buenos dias|buenos días
Yo tambien|yo también
Ola, que tal|hola qué tal`.split('\n').map(l=>l.split('|'));
const gole=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/ +/g,' ').trim(),OSOBY=['paco','ines'];
/* co widać nad odpowiedzią i co mieszkaniec mówi na głos; dawniej nie było pól napis i waga */
const wynik=(t,id)=>{const r=Rozum.rozum(t,z=>pewne(id,z));return{r,glosno:r.popr||'',napis:r.typ==='nic'?t:r.typ==='pyta'?r.napis??t:r.napis??(r.popr||r.zd||t),pyta:r.typ==='pyta'?r.zd:''}};
/* propozycja «¿Quieres decir…?» musi zawierać wszystkie ważne słowa zdania */
const male=new Set('a al de del el la los las un una y o que en por para con me te se mi tu su es no si lo le yo muy'.split(' ')),brak=(t,p)=>{const w=gole(p).split(' ');return gole(t).split(' ').filter(x=>!male.has(x)&&!w.some(y=>y.slice(0,4)===x.slice(0,4)))};
/* ile zmian na dużej liście jest uzasadnionych (opis na dole): na głos, po cichu, propozycje */const ZNANE=[0,0,0];
const zly=[];let n1=0,n2=0,n3=0;
if(isMainThread){for(const t of DOBRE){let p='';for(const id of OSOBY){const w=wynik(t,id);if(w.glosno)p=`głośno «${w.glosno}»`;else if(gole(w.napis)!==gole(t))p||=`napis «${w.napis}»`;else if(w.pyta&&gole(w.pyta)!==gole(t))p||=`¿Quieres decir «${w.pyta}»?`}if(p){n1++;zly.push(`✗ ${t}\n    ${p}`)}}
for(const [t,d,g] of ZLE){let p='';for(const id of OSOBY){const w=wynik(t,id),x=+g===2?w.glosno:w.napis;if(w.pyta)p=`¿Quieres decir «${w.pyta}»?`;else if(gole(x)!==gole(d)||+g<2&&w.glosno)p=`${w.glosno?'głośno':'cicho'} «${w.glosno||w.napis}» zamiast ${+g===2?'głośno':'cicho'} «${d}»`}if(p){n2++;zly.push(`✗ ${t}\n    ${p}`)}}
for(const [t,d] of PISOWNIA)for(const id of OSOBY.slice(0,1)){const w=wynik(t,id);if(w.glosno||w.r.typ==='nic'||gole(w.r.zd)!==gole(d)){n3++;zly.push(`✗ ${t}\n    ${w.r.typ} «${w.glosno||w.r.zd||''}»`)}}
if(zly.length)console.log(zly.join('\n'));
console.log(`poprawne zdania: ${DOBRE.length-n1} z ${DOBRE.length} bez zmian; błędy: ${ZLE.length-n2} z ${ZLE.length} poprawionych jak trzeba; literówki: ${PISOWNIA.length-n3} z ${PISOWNIA.length}`)}
/* duża lista, dzielona na wątki. Zdania z umyślnymi błędami (wersje bez „=” z WZORY) się nie liczą */
function duza(cz,ile){const {WZORY}=Rozum,umyslne=new Set(WZORY.flatMap(w=>w.slice(1).filter(x=>x[0]!=='=').map(gole))),pusteW=WZORY.flatMap(w=>w.slice(1).filter(x=>x.includes('{')&&x[0]!=='=').map(x=>new RegExp('^'+gole(x.replace(/\{.\}/g,'XX')).replace('xx','.+')+'$'))),lista=new Set();
  for(const l of [...czytaj('sluch/zdania.txt').split('\n'),...czytaj('tematy.js').split('const T=`')[1].split('`')[0].split('\n')]){const t=l.split('|')[0].trim();if(t.includes(' '))lista.add(t)}
  const o={n:0,um:0,g:0,c:0,q:0,s:0,zm:[]};[...lista].forEach((t,i)=>{if(i%ile!==cz)return;if(umyslne.has(gole(t))||pusteW.some(x=>x.test(gole(t)))){o.um++;return}o.n++;const w=wynik(t,'paco');if(w.glosno){o.g++;o.zm.push(`G ${t} → ${w.glosno}`)}else if(gole(w.napis)!==gole(t)){o.c++;o.zm.push(`c ${t} → ${w.napis}`)}else if(w.pyta&&brak(t,w.pyta).length){o.q++;o.zm.push(`? ${t} → ${w.pyta}`)}else if(w.r.typ!=='nic'&&gole(w.r.zd)!==gole(t)){o.s++;o.zm.push(`${w.pyta?'p':'s'} ${t} → ${w.r.zd}`)}});return o}
if(!isMainThread)parentPort.postMessage(duza(...workerData));else{
  const ile=Math.max(1,Math.min(4,availableParallelism())),o=(await Promise.all([...Array(ile).keys()].map(i=>new Promise((f,x)=>new Worker(new URL(import.meta.url),{workerData:[i,ile]}).on('message',f).on('error',x))))).reduce((a,b)=>{for(const k in b)a[k]=Array.isArray(a[k])?a[k].concat(b[k]):a[k]+b[k];return a});
  if(process.argv[2])console.log(o.zm.sort().join('\n'));
  console.log(`zdania z gry: ${o.n} (bez ${o.um} umyślnie błędnych); zmienione na głos: ${o.g}, po cichu: ${o.c}, propozycja gubi słowa: ${o.q}; rozumiane jako inne zdanie, bez zmiany napisu: ${o.s}`);
  process.exit(n1+n2+n3||o.g>ZNANE[0]||o.c>ZNANE[1]||o.q>ZNANE[2]?1:0)}
