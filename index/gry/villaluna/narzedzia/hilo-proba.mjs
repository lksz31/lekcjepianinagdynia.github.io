/* Próba nici rozmowy bez przeglądarki (hilo.js, preguntas.js): node narzedzia/hilo-proba.mjs [część]
   części: akt (co wypowiedź robi), dymki (wybór tematu u 19 mieszkańców), questy (odpowiedzi ze scen wybierają same siebie),
   pytania (72 pytania mieszkańców: dobre odpowiedzi muszą przejść, obce nie), czesci (kilka myśli w jednym zdaniu), nic („¿y su hermana?”).
   wsi (pytania z własną podpowiedzią: «¿Tienes hora?»), taknie („no” z dalszym ciągiem), nastroj, poprawki, bichos (zwierzęta w nici, zgodny temat, imię), prosby. Bez nazwy części idą wszystkie, razem kilka sekund. Kończy kodem 1, gdy coś nie trzyma progu. GADAJ=1 wypisuje każdy błąd.
   Zdania są tu napisane osobno, nie z rozmowy.txt: reguły mają działać na tym, czego nie widziały. */
import fs from 'fs';import path from 'path';import {fileURLToPath,pathToFileURL} from 'url';import {registerHooks} from 'module';
const TU=path.dirname(fileURLToPath(import.meta.url)),GRA=path.join(TU,'..');
/* pliki, które ciągną za sobą cały świat 3D, zastępuje atrapa z tymi samymi nazwami: rozmowa z nich nie korzysta */
const ATRAPY=/^(?:silnik|swiat|chodzenie|rekwizyty|zajecia|obejscia|faro|nagrania|fotoescuela|matasellos|questy-faro-obrazki)\.js$/,atrapa=f=>{const s=fs.readFileSync(path.join(GRA,f),'utf8'),n=new Set();for(const m of s.matchAll(/export (?:async )?(?:const|let|function|class) *\*? *([^=;{(]+|\{[^}]*\})/g))n.add(m[1].trim().match(/^\w+/)?.[0]);for(const m of s.matchAll(/export \{([^}]*)\}/g))for(const x of m[1].split(','))n.add(x.trim().split(/ as /).pop());for(const m of s.matchAll(/^export const (.*)$/gm))for(const x of m[1].matchAll(/(?:^|[,;] *)([A-Za-z_]\w*) *=(?![=>])/g))n.add(x[1]);
  return`const P=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k===Symbol.iterator?function*(){}:k==='length'?0:P,apply:()=>P,construct:()=>P});export{${[...n].filter(Boolean).map(x=>'P as '+x).join(',')}}`};
registerHooks({resolve:(s,c,n)=>{const f=s.split('/').pop();return ATRAPY.test(f)&&/^\./.test(s)?{url:'data:text/javascript,'+encodeURIComponent(atrapa(f)),shortCircuit:true}:n(s,c)}});
const gra=f=>import(pathToFileURL(path.join(GRA,f))),H=await gra('hilo.js'),co=process.argv[2]||'',GADAJ=process.env.GADAJ,ileW=GADAJ?1e9:8;
let zle=0;const wynik=(n,ok,ile,prog,bledy)=>{const p=ile?ok/ile*100:100,d=p>=prog;if(!d)zle++;console.log(`${d?'dobrze':'ŹLE   '} ${n}: ${ok} z ${ile} (${p.toFixed(1)}%, próg ${prog}%)`);for(const b of bledy.slice(0,ileW))console.log('        '+b);if(bledy.length>ileW)console.log(`        … i ${bledy.length-ileW} innych (GADAJ=1)`)};
const czytaj=f=>fs.readFileSync(path.join(TU,f),'utf8').split('\n').map(l=>l.trim()).filter(Boolean);

/* ---------- co wypowiedź robi ---------- */
const AKTY=`despedida: Hasta luego | Gracias, hasta luego | Muchas gracias, hasta mañana | Adiós, Paco | Bueno, me voy | Tengo que irme a casa | Vale, nos vemos mañana | Gracias por el pan, hasta pronto | me voy a dormir | gracias buenas noches | adiós buenas noches | Ya me voy. Adiós. | chao | Ha sido un placer, adiós | hasta el lunes | que tengas un buen día | bueno paco hasta luego | está muy rico hasta luego | es tarde me voy | gracias por la ayuda y hasta luego
tono: Estoy triste | Mi abuela murió ayer | Me duele la cabeza | Tengo miedo | mi perro está enfermo | Estoy muy sola | Echo de menos a mi madre | tengo fiebre | mi abuelo ha muerto | me siento mal | hoy estoy un poco triste | me da miedo la tormenta | se ha muerto mi gato | quiero llorar | mi hermana está en el hospital
saludo: Hola | Buenas tardes | Hola Paco | buenos días tía Rosa | hola buenas
gracias: Gracias | Muchas gracias | gracias por todo | Vale, gracias | Gracias por la sopa | muchas gracias Inés
cortesia: Mucho gusto | Encantada | Perdona | No entiendo | Más despacio, por favor | Lo siento | no te entiendo bien
nombre: Me llamo Ola | Hola, me llamo Jan | Soy Zosia | Mi nombre es Kasia
estado: Estoy bien | Muy bien, gracias | Estoy cansada | Tengo hambre | bien gracias y tú | tengo mucho sueño hoy
pregunta: ¿Dónde está Paco? | dónde vives | Hay pan integral | te gusta el mar | tienes hijos | qué hora es | cómo te llamas | por qué | ¿Es simpático Luis? | hola cómo estás | sabes nadar | como te llamas | y tú qué haces | cuándo sale el barco | qué tal | eres feliz | cuánto cuesta una vela grande | ¿Está abierto el molino?
peticion: Quiero pan | Yo quiero pan para mañana | Dame una vela | Necesito una cuerda | Me vendes una vela | cuéntame algo | puedo ver tu casa | Quiero comprar queso | por favor ayúdame | ¿Me das agua? | quiero hablar contigo
frase: Me gusta el queso | Quiero ser médica | Vivo en Polonia | Soy profesora | como pan todos los días | Me voy a la playa | Me quedo aquí hasta mañana | No tengo hijos | El pan está rico | qué bonito | Sí | No, gracias | cuando era pequeña vivía en un pueblo | Quiero aprender español | Mañana me voy | no tengo miedo | No estoy triste | Estoy muerta de risa | hay mucha gente | quiero mucho a mi perro | nunca digo adiós | Ayer fui al río | trabajo sola en la oficina`;
function akty(){let n=0;const b=[];for(const w of AKTY.split('\n')){const [k,l]=w.split(/: (.*)/);for(const t of l.split(' | ')){n++;const a=H.akt(t);if(a!==k)b.push(`«${t}»: ${a}, a miało być ${k}`)}}wynik('co wypowiedź robi',n-b.length,n,100,b)}

/* ---------- dymki ---------- */
const {temat}=await gra('tematy.js');
function wczytajDymki(){const D={};let id;for(const l of czytaj('hilo-dymki.txt')){if(l.startsWith('/*'))continue;if(l[0]==='#'){D[id=l.slice(2)]=[];continue}const [es,t,kl]=l.split(/\s*\|\s*/),m=temat(es);D[id].push({es,t:t??m.t??'',kl:kl??m.kl??''})}return D}
const MALE=new Set('el la los las un una unos unas de del al a en y o que por para con me te se le lo mi tu su es muy ya aqui pues'.split(' ')),sl=t=>H.goly(t).split(' ').filter(Boolean);
/* zwykłe zdania, których żaden dymek nie powinien brać */
const ZWYKLE=`Buenas tardes | ¿Cómo estás hoy? | Muy bien, gracias | Me llamo Kasia | ¿Cómo te llamas? | ¿De dónde eres? | Soy de Polonia | ¿Cuántos años tienes? | Tengo treinta años | ¿Estás casado? | ¿Tienes hijos? | Me gusta este pueblo | ¿Te gusta vivir aquí? | Hace mucho calor | ¿Qué tiempo hace? | ¿Va a llover mañana? | Estoy cansada | Tengo hambre | Tengo sed | ¿Qué hora es? | ¿Dónde está la plaza? | ¿Dónde está tu hermana? | Ayer fui a la playa | Mañana quiero ir al monte | Yo quiero pan para mañana | No sé qué hacer hoy | Estoy aprendiendo español | Hablo un poco de español | ¿Hablas inglés? | No entiendo esa palabra | ¿Puedes hablar más despacio? | Mi madre cocina muy bien | Tengo un perro en casa | Vivo en una ciudad grande | Trabajo en una escuela | ¿Qué comes por la mañana? | ¿Qué haces los domingos? | Me duele la cabeza | Estoy triste | Mi abuela está enferma | Me da miedo la noche | Gracias por todo | Eres muy amable | ¿Conoces a Paco? | ¿Es simpática Inés? | ¿Quién vive allí? | ¿Por qué? | ¿Y tú? | No me gusta el café | Prefiero el té | ¿Hay un médico aquí? | He perdido mi bolso | ¿Cuánto cuesta esto? | Es muy caro | Me voy a la playa | Quiero descansar un poco | El año pasado viajé a España | Cuando era pequeña vivía en el campo | ¿Qué hiciste ayer? | ¿Qué vas a hacer mañana?`.split(' | ');
function dymki(){const D=wczytajDymki(),B=Object.entries(D).flatMap(([id,l])=>l.map(b=>[id,l,b])).filter(q=>q[2].t);
  const F=[['sama nazwa',b=>b.t,100],['bez rodzajnika',b=>sl(b.t).filter(x=>!MALE.has(x)).join(' '),97],['całe zdanie',b=>b.es,100],['całe zdanie jak z mikrofonu',b=>b.es.replace(/[¿?¡!.,]/g,'').toLowerCase(),100],
    ['„háblame de…”',b=>b.t==='adiós'?'':'háblame de '+b.t,97],['„¿y…?”',b=>b.t==='adiós'?'':`¿Y ${b.t}?`,97],['„…, por favor”',b=>b.t+', por favor',95],['„quiero hablar de…”',b=>b.t==='adiós'?'':'Quiero hablar de '+b.t,97],
    ['zdanie bez jednego słowa',b=>{const w=b.es.replace(/[¿?¡!.,]/g,'').split(' '),i=w.findIndex(x=>!MALE.has(sl(x)[0])&&x.length>3);return w.length>3&&i>=0?w.filter((_,j)=>j!==i).join(' '):''},95]];
  for(const [n,f,prog] of F){let ile=0;const b=[];for(const [id,l,x] of B){const t=f(x);if(!t)continue;ile++;const i=H.elige(t,l);if(l[i]!==x)b.push(`${id}: «${t}» → ${l[i]?.t||'nic'}, a miało być ${x.t}`)}wynik('dymek, '+n,ile-b.length,ile,prog,b)}
  {let ile=0;const b=[];for(const id in D)for(const t of ZWYKLE){ile++;const i=H.elige(t,D[id]);if(i>=0)b.push(`${id}: «${t}» → ${D[id][i].t}`)}wynik('dymki nie biorą zwykłych zdań',ile-b.length,ile,98.5,b)}}

/* ---------- odpowiedzi ze scen ----------
   Kartki zadań wybiera dalej stara reguła z gra.js (`wybrane` bez swobodnej rozmowy), więc próba bierze ją prosto stamtąd, słowo w słowo. */
function listyOdpowiedzi(s){const o=[],kon=i=>{let g=0,c='';for(;i<s.length;i++){const z=s[i];if(c){if(z==='\\')i++;else if(z===c)c=''}else if(z==="'"||z==='`'||z==='"')c=z;else if(z==='[')g++;else if(z===']'&&!--g)return i}return -1};
  for(let i=s.indexOf("[['");i>=0;i=s.indexOf("[['",i+1)){const k=kon(i);if(k<0)continue;const l=[];let j=i+1,ok=true;while(j<k){if(s[j]!=='['){if(!/[\s,]/.test(s[j])){ok=false;break}j++;continue}const e=kon(j),m=s.slice(j,e+1).match(/^\['((?:[^'\\]|\\.)*)','((?:[^'\\]|\\.)*)'/);if(!m){ok=false;break}l.push(m[1].replace(/\\'/g,"'"));j=e+1}if(ok&&l.length>1&&l.every(x=>/[ .!?]/.test(x)&&x[0]!=='@'))o.push(l)}return o}
async function questy(){const g=fs.readFileSync(path.join(GRA,'gra.js'),'utf8').split('\n'),wez=p=>g.find(l=>l.startsWith(p)).replace(/;const mowaO=.*$/,''),{brzmi,odl}=await gra('rozumie.js');
  const ocen=new Function('brzmi','odl','CYFRY','Mowa',[wez('const slowaZ='),wez('const wKolejnosci='),wez('const DROBNE_ES='),wez('function ocenOdp('),'return ocenOdp'].join('\n'))(brzmi,odl,[],{pasuje:(a,b)=>brzmi(H.goly(a))===brzmi(H.goly(b))});
  let ile=0;const b=[];for(const f of fs.readdirSync(GRA).filter(f=>/^questy.*\.js$/.test(f)))for(const l of listyOdpowiedzi(fs.readFileSync(path.join(GRA,f),'utf8')))for(const es of l){ile++;const [n,d]=ocen([es.replace(/[¿?¡!.,…«»:]/g,' ').toLowerCase()],l);if(l[n.i]!==es||n.q<.6||d&&d.q===n.q&&n.r-d.r<.02)b.push(`${f}: «${es}» → ${l[n.i]} (${n.q.toFixed(2)})`)}
  wynik('odpowiedzi ze scen wybierają same siebie',ile-b.length,ile,100,b)}

/* ---------- pytania mieszkańców ---------- */
/* trzy dobre odpowiedzi na każde z pytań; czwarta i dalsze są dłuższe. Nowe pytanie: dopisz tu wiersz */
const DOBRE=`paco:pan: Blando | bien tostado | Me gusta el pan crujiente | un poco duro | los dos
paco:gustar: Me gustas | te quiero | se dice me gustas | no lo sé
paco:hora: A las siete | me levanto a las seis | muy temprano | a las ocho de la mañana | tarde
paco:desa: Pan con queso | un café | no desayuno nada | desayuno fruta y leche | tostadas con miel
paco:secreto: Sí | No | claro que sí | sé guardar un secreto | a veces
maria:leche: Sí, mucho | No me gusta | nunca la he probado | me gusta mucho | no, gracias
maria:animal: Un perro | Tengo dos gatos | No | sí, un pájaro | no tengo animales
maria:manos: Toco el piano | nada | sé cocinar | escribo y dibujo | coso vestidos
maria:lluvia: Sí, mucho | No, poco | en invierno nieva | llueve todo el año | a veces
ines:espera: Nadie | mi madre | mi marido y mis hijos | me espera mi gato | unos amigos
ines:regalo: Que le gustas | que te quiere | es amor | que es muy amable
ines:lejos: Sí, muy lejos | No | a mil kilómetros | está lejos | no está lejos
ines:bici: Sí | No sé | sé montar muy bien | no, nunca he montado | claro
ines:lunes: No | Sí, me gustan | no me gustan nada | a veces | los lunes son tristes
luis:gato: Kot | se dice kot | en polaco es kot | no lo sé
luis:dificil: Escuchar | hablar | los dos | para mí es más difícil hablar | escuchar es más difícil
luis:palabra: Mariposa | me gusta la palabra luna | no sé | ninguna
luis:lenguas: Dos | hablo tres lenguas | una | muchas | hablo polaco y un poco de español
pedro:silla: Como un gato | derecho | me siento muy recto | normal
pedro:puerta: Es azul | de madera | vieja y verde | la puerta de mi casa es blanca | es de hierro
pedro:mar: El mar | prefiero el monte | los dos | la playa | me gusta más el bosque
pedro:muelle: Está recto | torcido | está un poco torcido | no lo sé
pedro:roto: Sí | No | rompí un vaso | una ventana | sí, he roto un plato
mar:nadar: Sí | No | sé nadar bien | no sé nadar | un poco
mar:miedo: Sí, me da miedo | No | un poco | no me da miedo | a veces
mar:pez: Sardinas | ninguno | comemos arenque | se come mucho salmón
mar:luz: Sí | No | a veces | siempre dejo una luz | no, duermo a oscuras
duende:suenos: Azules | son de color verde | no sueño | negros y blancos | mis sueños son rojos
duende:ruido: Ninguno | el viento en la ventana | hace mucho ruido | silencio | la nevera
duende:piedra: Una piedra | la palabra | pesa más la piedra | una palabra mala
duende:bailas: Sí | No | bailo mucho | no bailo nunca | a veces
luz:oscuras: A oscuras | con una luz | duermo sin luz | con una vela pequeña
luz:senales: Sí | No | creo que sí | no creo en nada | a veces
luz:perdido: Las llaves | nada | perdí un anillo | mi bolso | he perdido un libro
luz:velas: Una | tres | dos velas | ninguna | cinco o seis
kram:cien: Un caballo | nada | compraría un libro | las guardaría | una guitarra
kram:dulce: Dulce | salado | los dos | prefiero lo dulce | me gusta más el queso
kram:regatear: Sí | No | nunca | a veces | no, me da vergüenza
kram:viajes: Sí, mucho | No | he viajado poco | un poco | no mucho
ladron:miedo: No | Sí | un poco | no te tengo miedo | no, claro que no
ladron:contado: Nada | que eres un ladrón | cosas buenas | me han contado que robas | nadie me ha contado nada
ladron:robar: No, nunca | Sí | una manzana | robé un caramelo | nunca he robado nada
ladron:moneda: Pregunto | la guardo | pregunto de quién es | me la quedo | se la devuelvo a su dueño
benito:hermanos: Dos | tengo un hermano | no tengo hermanos | ninguno | tengo cuatro hermanas
benito:saco: Cincuenta kilos | veinte | mucho | pesa cien kilos | creo que treinta
benito:viento: Frío | viento del norte | muy fuerte | poco | hace mucho viento
benito:molino: No | Sí | no me molesta | un poco | no, me gusta
carmen:comes: Huevos | pan con queso | nada | una tortilla | como sopa de sobre
carmen:botones: Mi madre | mi abuela | yo | nadie | me los cosía mi abuelo
carmen:hijos: No | Sí, dos | tengo un hijo | no tengo hijos | tres
carmen:echas: Nada | mi cama | echo de menos a mi perro | a mi familia | el café
nico:coches: Rojos | de todos los colores | hay muchos negros | blancos y grises | no hay coches
nico:ballena: No | Sí | vi una en el mar | nunca he visto una | no, nunca
nico:mayor: Médica | quería ser pirata | no sé | quería ser cantante | astronauta
nico:perro: Un perro | yo | el perro corre más | yo corro más
trini:anos: Veinte | tengo treinta años | es un secreto | tengo cuarenta y dos | no te lo digo
trini:muneca: Ana | no tengo | se llama Lucía | ninguna
trini:azul: Por el cielo | no lo sé | porque el cielo es azul | no sé
trini:lloras: Sí | No | a veces | lloro mucho | nunca lloro
rosa:sal: Con poca | con mucha sal | sin sal | poca | bastante
rosa:cocina: Yo | mi madre | nadie | cocina mi marido | en mi casa cocino yo
rosa:flor: La rosa | el girasol | ninguna | me gustan las rosas | mi flor preferida es la margarita
rosa:quedas: Sí | No | no lo sé | dos semanas | me quedo un mes | hasta el lunes
salva:lejos: Sí | No | he vivido en otro país | sí, tres años | nunca
salva:manos: Nada | arreglo relojes | sé coser | sé hacer pan | cocinar
nuria:maleta: Los zapatos | un libro | la ropa | meto la ropa | una camisa
nuria:noche: Sí | No | un poco | duermo muy bien | sí, me cuesta dormir
quique:escalones: Ciento treinta y dos | ciento treinta y uno | cien | no los he contado | muchos
quique:nombre: No | Sí | creo que no | no, los amigos son los mismos | a veces
remedios:muelle: Está recto | torcido | no lo sé | está torcido porque una tabla está mal | está recto porque el agua está igual en los dos lados
remedios:tazas: Lo siento | mañana tomo café contigo | nada | la echas de menos
remedios:bien: Con Pedro | contigo | con todos | con nadie | con tu hija`;
/* mówią o czymś innym, więc żadne pytanie nie może ich wziąć za odpowiedź */
const OBCE=`Hola | Buenas tardes | Buenos días, ¿qué tal? | Gracias | Muchas gracias, hasta mañana | Hasta luego | Adiós | Mucho gusto | Perdona | No entiendo | ¿Cómo te llamas? | ¿Hay pan integral? | hay pan integral | ¿Dónde está la plaza? | dónde vives | ¿Qué hora es? | ¿Tienes familia? | tienes tiempo | ¿Me vendes un queso? | Quiero comprar una vela | Dame agua, por favor | Necesito ayuda | ¿Puedo ver tu casa? | ¿Qué es esto? | ¿Quién es Luis? | cómo está tu hermana | Me llamo Kasia | Estoy muy triste | Mi abuela murió en mayo | Me duele la cabeza | Tengo fiebre | Estoy cansada | Tengo mucha hambre | Muy bien, gracias | Trabajo en una oficina | Busco a mi hermano | Ayer fui a la iglesia | Mañana voy a la montaña | Hoy es jueves | Me gusta tu sombrero | Estudio español en una escuela | No tengo dinero | No quiero hablar | No puedo dormir aquí | Tu hermano es muy simpático | Aquí la gente habla muy rápido | Voy al puerto | Tengo prisa`.split(' | ');
async function pytania(){const {PYTANIA_DO}=await gra('preguntas-dane.js');await gra('palomeros-dane.js');await gra('parejas-dane.js');const {stworzPreguntas}=await gra('preguntas.js'),{stworzPytania}=await gra('pytania.js'),{stworzSlownik}=await gra('slownik.js'),{LUDZIE}=await gra('dane.js');
  const S={dz:3,h:11},P={preg:undefined,pocz:{}},Slownik=stworzSlownik(()=>[],{}),npc={},Pyt=stworzPytania({dz:()=>3,Slownik,LUDZIE,npc,ja:{x:0,z:0,k:0},cele:()=>[],h:()=>11,lubi:()=>0,naHiszp:()=>null,drzwi:()=>null,dop:()=>[],mam:()=>false,pogoda:()=>({})});
  const pr=stworzPreguntas({P,S:()=>S,npc,ja:{x:0,z:0},LUDZIE,Pytania:()=>Pyt,corro:{poziom:()=>0},lubGo:()=>{},zapisz:()=>{},zrob:()=>{},potem:()=>{},dostan:()=>{},otwarte:()=>false,celPracy:()=>null,godzina:()=>'',naStraganie:()=>false,ladunek:()=>false});
  const Q=Object.entries(PYTANIA_DO).flatMap(([id,l])=>l.map(q=>[id,q])),D=Object.fromEntries(DOBRE.split('\n').map(l=>{const m=l.match(/^(\w+:\w+): (.*)$/);return[m[1],m[2].split(' | ')]})),pytaj=(id,q,t)=>{pr.ustawTest(id,q);const a=pr.slysz(id,[t]);if(a)return[1,a.es];const b=pr.luzno(id,t);return b?[2,b.es]:null};
  {const b=Q.filter(([id,q])=>!D[`${id}:${q.k}`]?.length).map(([id,q])=>`${id}:${q.k} ${q.q[0]}`);wynik('każde pytanie ma dobre odpowiedzi w próbie',Q.length-b.length,Q.length,100,b)}
  {let ile=0;const b=[];for(const [id,q] of Q)for(const t of D[`${id}:${q.k}`]||[]){ile++;const o=pytaj(id,q,t);if(!o)b.push(`${id}: ${q.q[0]} – «${t}» nie jest odpowiedzią`);else if(GADAJ==='2')console.log(`${id}: ${q.q[0]} – ${t} – ${o}`)}wynik('pytania: dobre odpowiedzi',ile-b.length,ile,100,b)}
  {let ile=0;const b=[];for(const [id,q] of Q)for(const t of OBCE){ile++;const o=pytaj(id,q,t);if(o)b.push(`${id}: ${q.q[0]} – «${t}» → ${o}`)}wynik('pytania: obce zdania nie są odpowiedzią',ile-b.length,ile,97,b)}}

/* ---------- nastrój ---------- zdanie | 1: jedna spokojna kwestia i nic więcej, 2: to samo, ale pytania.js nie ma na to własnej kwestii, 0: zwykła odpowiedź (na pytanie z tego samego zdania albo na zdanie) */
const NASTROJ=`He dormido mal | 1
Hoy he dormido muy mal | 2
Tengo mucho trabajo | 1
Hola Paco, hoy he dormido mal | 1
Estoy muy cansada | 1
Estoy triste | 1
Mi abuelo murió el año pasado | 1
Me duele la cabeza | 1
Tengo miedo | 1
Estoy muy contenta hoy | 1
Estoy triste. ¿Dónde está Paco? | 1
Estoy cansada, ¿dónde hay agua? | 0
Tengo mucho trabajo, ¿y tú? | 0
No tengo miedo | 0
No estoy cansada | 0
Tengo trabajo mañana | 0
Trabajo en una escuela | 0
He dormido en casa de Rosa | 0
Me gusta dormir | 0
¿Estás cansado? | 0
¿Tienes mucho trabajo? | 0`;
async function nastroje(){const {TONO,norm}=await gra('rozmowa-dane.js'),{stworzPytania}=await gra('pytania.js'),{stworzSlownik}=await gra('slownik.js'),{LUDZIE}=await gra('dane.js'),tono=z=>TONO.find(q=>q.wz.test(norm(z)))?.id,b=[],s=[];let n=0,m=0;
  const Pyt=stworzPytania({dz:()=>3,Slownik:stworzSlownik(()=>[],{}),LUDZIE,npc:{},ja:{x:0,z:0,k:0},cele:()=>[],h:()=>11,lubi:()=>0,naHiszp:()=>null,drzwi:()=>null,dop:()=>[],mam:()=>false,pogoda:()=>({})});
  for(const w of NASTROJ.split('\n')){const [t,ma]=w.split(' | ');n++;const a=H.nastroj(t,tono);if((a==='tono')!==(ma!=='0'))b.push(`«${t}»: ${a}`);if(ma==='1'){m++;const c=H.zrozum(t,tono)?.t||t,o=Pyt.odpowiedz('paco',c);if(!o.solo)s.push(`«${c}» → ${o.es}`)}}
  wynik('nastrój',n-b.length,n,100,b);wynik('nastrój: pytania.js odpowiada jedną spokojną kwestią',m-s.length,m,100,s)}

/* ---------- poprawki ---------- zdanie i to, co mieszkaniec mówi głosem ('' – nic); [-skreślone-] [+dopisane+] to napis nad odpowiedzią */
const OLOWEK=`Hola, yo gusto el pan. ¿Dónde está Inés? | Se dice «me gusta». | Hola, [-yo-] [+me+] [-gusto-] [+gusta+] el pan. ¿Dónde está Inés?
Hola, soy Ola y soy hambre | Tienes hambre. | Hola, soy Ola y [-soy-] [+tengo+] hambre.
Ayer yo ir a la playa | Se dice «yo voy». | Ayer yo [-ir-] [+fui+] a la playa.
Soy veinte años | Con los años se dice «tengo». | [-Soy-] [+Tengo+] veinte años.
Me gusta la problema |  | Me gusta [-la-] [+el+] problema.
Me llamo Łukasz, ¿dónde está Paco? |  | Me llamo Łukasz, ¿dónde está Paco?`;
async function olowki(){const {Rozum}=await import(pathToFileURL(path.join(TU,'slownik-node.mjs'))),L=await gra('lapiz.js'),b=[];let n=0;const spr=(co,a,ma)=>{n++;if(a!==ma)b.push(`${co}: «${a}», a miało być «${ma}»`)};
  for(const w of OLOWEK.split('\n')){const [t,es,nap]=w.split(/ \| ?/),q=Rozum.popraw(t);spr(t,L.stworzPoprawki().glos('paco',t,q,'Vale.').trim(),es.trim());spr(t,L.olowek(t,q).map(([k,x])=>k==='s'?`[-${x}-]`:k?`[+${x}+]`:x).join(''),nap)}
  const q=Rozum.popraw('yo gusto el pan'),g=(P,c)=>P.glos('paco','yo gusto el pan',q,'Vale.',c)?1:0,P=L.stworzPoprawki(),dobre=Rozum.popraw('Me gusta el pan');
  spr('nie dwie pod rząd i najwyżej dwie na rozmowę',[g(P),g(P),g(P),g(P),g(P)].join(''),'10100');P.odnowa('paco');spr('nowa rozmowa',g(P),1);spr('smutek',g(L.stworzPoprawki(),1),0);
  spr('bez nagrania nie ucisza odpowiedzi',L.stworzPoprawki({umie:(id,es)=>es==='Vale.'}).glos('paco','yo gusto el pan',q,'Vale.'),'');spr('bez nagrania z listy zostaje ogólna',L.stworzPoprawki({umie:(id,es)=>!/Se dice/.test(es)}).glos('paco','yo gusto el pan',q,'Vale.').trim(),L.MIRA);spr('dobre zdanie',L.stworzPoprawki().glos('paco','Me gusta el pan',dobre,'Vale.'),'');
  wynik('poprawki: ołówek i głos',n-b.length,n,100,b)}

/* ---------- zwierzęta i lalka w nici, zgodny temat dymka, imię ---------- osoba: zdanie > odpowiedź / dalsze pytanie => pełne pytanie albo gotowa kwestia; = nie o zwierzęciu */
const BICHOS=`maria: ¿Tienes animales? > Tengo vacas y poco tiempo. / ¿Cómo se llaman? => ¿Cómo se llaman tus vacas? / ¿Cuántos años tienen? => ¿Cuantos anos tienen las vacas? / ¿Dan leche? => Mucha leche. Y con música, todavía más. / ¿Dónde duermen? => Al lado del establo. Así las oigo.
pedro: ¿Tienes perro? > Esa gallina ha visto más mundo que yo. / ¿Cómo se llama? => Eso no lo sé. / ¿Muerde? => Pues no lo sé. / ¿Da huevos? => Claro que sí.
paco: Me gustan los gatos > A mí también. / y cómo se llaman => ¿Cómo se llaman tus gatos? / muerden => Eso no lo sé.
trini: ¿Tienes una muñeca? > Sí, claro que tengo. / ¿Cómo se llama? => ¿Cómo se llama tu muñeca? / ¿Cómo está? => Pepa está bien, pero hoy no quiere cenar.
rosa: Tengo un perro > ¿Y cómo se llama tu perro? / ¿Cuántos años tiene? => Eso no lo sé. / ¿Dónde vive Luis? => = / ¿Cuántos años tiene? => ¿Cuántos años tiene Luis?
luis: ¿Tienes animales? > No. Tengo alumnos. / ¿Muerden? => =
ines: ¿Dónde vive Paco? > Encima de la panadería. / ¿Cuántos años tiene? => ¿Cuántos años tiene Paco?
maria: ¿Tienes vacas? > Mis dos vacas y un hermano en la ciudad. / ¿Es tarde? => = / ¿Te gusta el mar? => = / ¿Qué hora es? => =
benito: ¿Tienes hijos? > Dos, Nico y Trini. / ¿Cuántos años tienen? => ¿Cuantos años tienen tus hijos? / ¿Qué les gusta? => ¿Que les gusta a tus hijos? / ¿Muerden? => =
benito: ¿Qué le gusta a Trini? > Le gustan las flores y su muñeca. / ¿Cuántos años tiene? => ¿Cuántos años tiene Trini?
luis: ¿Cuántos alumnos tienes? > No lo sé. Nunca los cuento. / ¿Cómo se llaman? => ¿Como se llaman tus alumnos?
quique: ¿Tienes un perro? > Tengo un perro. Se llama Bruno. / ¿Muerde? => ¿Muerde Bruno? / ¿Cuántos años tiene? => ¿Cuantos anos tiene Bruno?
rosa: ¿Conoces a Bruno? > Cuando dejo la olla, mueve la cola y no ladra. / ¿Cómo es? => ¿Quién es Bruno? / ¿Qué come? => ¿Que come Bruno?
salva: ¿Tienes palomas? > Sí, claro que tengo. / ¿Cómo son? => ¿Como son las palomas? / ¿Cuántos años tienen? => ¿Cuantos anos tienen las palomas?
paco: ¿Tienes hijos? > No tengo hijos. / ¿Cómo se llaman? => =`;
const ZGODNE=`¿Cómo se llaman? | ¿Cómo se llama este sitio? | 0
¿Cómo se llama la gallina? | ¿Cómo se llama este sitio? | 0
¿Cómo se llama el gato? | ¿Cómo se llama este sitio? | 0
Te bañas en el | Tengo dos vacas en el bolsillo. | 0
Cómo se llama este | ¿Cómo se llama este sitio? | 1
como se llama sitio | ¿Cómo se llama este sitio? | 1
abres las ventana | ¿Por qué abres las ventanas? | 1
Te falta | ¿Te falta algo? | 1`;
const IMIONA_='Zosia Sofía 1/Marek Marco 1/Łukasz Lucas 1/Ania Ana 1/Ola hola 1/Kasia Zosia 0/Ola Ania 0/Ola Ela 0/Marek Kasia 0';
async function bichos(){const {stworzPytania}=await gra('pytania.js'),{stworzSlownik}=await gra('slownik.js'),{LUDZIE}=await gra('dane.js'),Pyt=stworzPytania({dz:()=>3,Slownik:stworzSlownik(()=>[],{}),LUDZIE,npc:{},ja:{x:0,z:0,k:0},cele:()=>[],h:()=>11,lubi:()=>0,naHiszp:()=>null,drzwi:()=>null,dop:()=>[],mam:()=>false,pogoda:()=>({})});const b=[];let n=0;for(const w of BICHOS.split('\n')){const id=w.slice(0,w.indexOf(':')),N=H.stworzHilo({osoba:Pyt.osoba,LUDZIE});let I=0;for(const k of w.slice(w.indexOf(':')+2).split(' / ')){if(!I++){const [t,es]=k.split(' > ');N.zapisz(id,t,es);continue}const [t,ma]=k.split(' => ');n++;const r=N.rozwin(id,t),a=r?r.es||r.t||r.pyta:'=';if(a!==ma)b.push(`${id}: «${t}» → ${a}, a miało być ${ma}`);N.zapisz(id,r?.t||t,r?.es||'')}}
  wynik('nić: zwierzęta i lalka',n-b.length,n,100,b);const z=ZGODNE.split('\n').map(w=>w.split(' | ')).filter(([t,es,ma])=>+(H.blisko(t,es)&&H.zgodny(t,es))!==+ma).map(x=>x.join(' | '));wynik('«¿Quieres decir esto?» tylko o tym samym',8-z.length,8,100,z);
  const {toSamoImie}=await gra('imie-gracza.js'),l=IMIONA_.split('/').map(x=>x.split(' ')),c=l.filter(([x,y,m])=>+toSamoImie(x,y)!==+m).map(x=>x.join(' '));wynik('imię: inne wchodzi, przekręcone nie',l.length-c.length,l.length,100,c)}

/* ---------- prośba czy opowieść ---------- trzecia osoba brzmi jak rozkaz: «Mi gata duerme» to nie «¡Duerme!» (peticiones-dane.js) */
const OPISY=`Mi gata duerme todo el día/Mi perro duerme conmigo/Duerme todo el día/Duermo mucho/¿Duermes bien?/Mi hermano canta muy bien/Mi hija baila/Ella salta mucho/¿Cantas en la iglesia?/¿Bailas bien?/Mi padre carga cajas/El tren para aquí/
Mi madre espera en casa/Mi abuela se calla siempre/Luis canta bien/El barco gira/Hoy mi hija canta en la escuela/No canta/La gente baila en la plaza/Mi perro corre/Nadie canta/Él canta mucho/La gata de mi madre duerme aquí/
Por la noche mi abuelo canta/Mi amiga sonríe siempre/No entiendo la palabra silencio/Me gusta el silencio/Aquí hay mucho silencio/Qué silencio hay aquí/El silencio me da miedo/¿Qué significa silencio?/Necesito silencio para dormir/
Hoy hay silencio en la plaza/Mi calle es tranquila y hay silencio/La casa está en silencio/Quique duerme poco/Mi bebé duerme ahora/Trini duerme en casa/Cuando mi hijo duerme, leo/Mi marido ronca y duerme/
Me gusta ver cómo duerme mi gata/Creo que Nico duerme mal/Mi gato solo duerme y come/Duermo ocho horas/No puedo dormir/Quiero dormir/Mi abuelo se duerme en la silla/Me gusta la gente que canta/Mi hermana canta en un coro/
Yo canto muy mal/Me gusta cuando canta mi madre/Por la mañana canta un pájaro/Aquí canta todo el mundo/Creo que canta bien/Un gallo canta cerca de mi casa/No sé cantar/Siempre canta la misma canción/Mi prima baila flamenco/
Me encanta bailar/Yo bailo los sábados/Conozco a una chica que baila muy bien/Los sábados mi madre baila/Nunca baila nadie/Mi perro salta mucho/El niño salta en la cama/Mi gato salta por la ventana/El agua salta/
Veo un pez que salta/La rueda gira/El molino gira con el viento/La tierra gira/Me gusta ver cómo gira el molino/He dado una vuelta por el pueblo/Quiero dar una vuelta por el pueblo/Mi abuelo da una vuelta cada día/
Voy a dar una vuelta/Mi hermano corre todos los días/Nico corre mucho/Veo a un niño que corre/La gente aplaude/Merece un aplauso/Después del concierto hay un aplauso/El público aplaude mucho/Mi vecino nunca saluda/
Aquí todo el mundo saluda/Mi madre te saluda/Mi bebé sonríe/Tienes una sonrisa bonita/Me gusta la gente que sonríe/Trini se ríe mucho/Mi hija ríe siempre/Mi hermana siempre levanta la mano en clase/El niño levanta la mano/
Me duele la mano/Mi gato levanta la pata/Mi mujer me espera en casa/El tren no espera/Hay una larga espera/La espera es larga/Mi amigo espera en la plaza/No me gusta la gente que espera/Alguien me espera allí/El autobús para aquí/
Es un regalo para ti/Esto es para mí/Compro pan para la cena/Trabajo para comer/Estudio español para viajar/Mi niño está muy quieto/Siempre llego tarde y alguien me espera/El camino va al lago/Me gusta el camino del faro/
Mi padre ve la televisión/Mi madre ve el mar desde casa/Se ve el faro desde aquí/Ve mal sin gafas/Mi hijo anda despacio/Mi abuela anda por la playa/Mi perro anda por la plaza/Ayer vimos el faro/Vamos a la playa todos los veranos/
Mis padres y yo vamos al mercado los domingos/Mañana vamos al faro/A veces vamos al lago/Nosotros vamos a la iglesia/Busco trabajo/Busco a mi hermana/He visto una gaviota/No he visto el faro/Quiero ver el mar/
Quiero ver a mi familia/Hay una gaviota en el puerto/Mi padre lleva sacos al molino/Mi madre lleva una caja/Llevo una caja/Tengo que llevar una caja a casa/Toma café todos los días/Mi padre toma café/Toma mucho café/
Carmen toma el sol/Compro sal y aceite/Mi abuelo carga sacos de harina/El barco lleva madera/Lleva muchas cosas en la bolsa/Quiero comprar una silla/La silla es vieja/La madera pesa mucho/Estoy leyendo un libro de cosas/
Mi mano está fría/Necesito ayuda con el español/Necesito tu ayuda/Mi vecino ayuda a todos/Me gusta ayudar/El precio sube cada año/El mar sube por la noche/La luna sube despacio/El pan sube en el horno/Mi hija pone la mesa/
Me gusta subir al faro/Quiero subir al faro/Ayer subí a la torre/Mi hermano aparta la silla/Necesito un permiso de trabajo/Tengo permiso/Es todo muy bonito/Eso es todo lo que sé/Aquí es todo más caro/Mi tía vuelve a casa mañana/
Hoy tengo clase de español/Quiero aprender los verbos/Mi clase es a las nueve/Ayer hubo clase/El tema es difícil/Me gusta hablar del pasado/En el pasado vivía en Varsovia/Mis deseos son simples/Mañana quiero hablar con mi madre/
Hoy quiero comer otra cosa/Tengo un secreto/El futuro me da miedo/Quiero hablar de mi futuro/Mi hija estudia gramática/Mi vecina me dijo adiós/Ayer dije adiós a mi amiga/No me gusta decir adiós/Mi amigo se va mañana/Me voy a casar/
Me voy de vacaciones en agosto/Mi hijo se fue ayer/Hasta mañana no llueve/Nos vemos cada domingo/Me voy a comprar una casa/Ya me voy acostumbrando/El silencio de la noche me gusta/En el bosque hay silencio y paz/
Sin silencio no puedo leer/Después del ruido, silencio/Mis vecinos no callan nunca/Mi madre calla cuando está triste/¿Quién canta hoy?/Oigo que alguien canta/Canta muy bien tu hermana/Mi tía canta y baila/Ese señor canta fatal/
La radio canta toda la noche/Me despierta un gallo que canta/A mi hijo le gusta cuando canto/El perro de mi vecino corre y salta/Mi corazón salta de alegría/Se corre mucho en Madrid/El agua corre por la calle/El tiempo corre/
Mi sobrina gira como una bailarina/A la derecha gira el coche/Nadie aplaude en la iglesia/Oigo un aplauso lejos/Con una sonrisa todo es más fácil/Ella tiene la sonrisa de su madre/Mi jefe no da permiso/Pido permiso para entrar/
No tengo permiso de conducir/El paso es estrecho/Hay un paso de cebra/El niño da un salto/Mi abuela da palmas/Desde aquí se ven los barcos/Mis ojos no ven bien/Mis padres me ven/Los gatos ven de noche/Mi hijo no ve bien/
Mi madre anda mucho/Anda mal del estómago/La gente camina por la playa/El camino sube a la montaña/El barco vuelve por la tarde/Mi marido vuelve a casa a las seis/He venido andando hasta aquí/Nunca para quieto/La lluvia no para/
Mi reloj para a veces/Mi hija está quieta/Un regalo para mi madre/Mi abuela espera una carta/Mi perro me espera en la puerta/La mujer empuja el carro/El caballo lleva sacos/Mi hermana lleva gafas/Ese hombre lleva una silla/
Inés lleva cartas/Este tren lleva madera/Mi madre pone la mesa y mi padre quita los platos/El sol baja al mar/La niña coge flores/Mi primo coge el autobús/Mi abuelo toma sopa/Mi hermana señala el mar/Mi amiga abre la ventana/
La tienda abre a las nueve/La tienda cierra los domingos/El panadero saluda con la mano/Le doy la mano a mi hijo/Los niños ríen en la calle/Mi madre ríe poco/En mi casa nadie duerme/¿Tu perro duerme aquí?/¿Dónde duerme tu gato?/
¿Cuándo duerme Paco?/Siempre duerme con la luz/Duerme mucho mi hija/La ciudad duerme/Quiero dormir un rato/Ayer bailé toda la noche/Canté en la ducha/Salté del barco/El libro está quieto en la mesa/No me gusta esperar/
Estoy esperando a mi amiga/Estamos de vacaciones y vamos al mar/Mi hermano y yo vamos al colegio/Siempre vamos a pie/En verano vamos al lago/Ayer estuve en la torre/Veo la torre desde casa/La torre es alta/Vivo cerca del puerto/
Mi casa está lejos/Aquí la gente no corre/Me han dicho que Luis canta/Mi vecina del tercero canta ópera/En la plaza hay gente que baila/El mecánico empuja el coche/Mi hijo levanta el brazo/Carga mucho trabajo mi padre/
El camión descarga en la plaza/Mi suegra apunta todo/Mi abuelo cierra los ojos y escucha`,
 PROSBY=`Canta/Canta algo/¿Me cantas algo?/Baila/¿Bailas?/¿Bailas conmigo?/¡Salta!/Salta, por favor/¿Puedes cantar?/Duerme/Duérmete ya/Siéntate/Cállate/Corre/Un aplauso/Una sonrisa/Espera aquí/Espérame/Ven aquí/¿Me enseñas la torre?/
¿Me llevas al puerto?/Ve a la plaza/La caja, cógela/Paco, baila/Ayúdame/Levanta la mano/¿Levantas la mano?/Da una vuelta/Lleva esta caja/Por favor, canta/¿Cantas algo?/Oye, espera/Carga la caja/Silencio/¡Silencio, por favor!/
Cállate un momento/Canta, por favor/Duérmete/Siéntate, por favor/Baila conmigo/Salta/¿Puedes saltar?/Gira/Date la vuelta/Aplaude/Un aplauso, por favor/Saluda/Sonríe/Una sonrisa, por favor/Cierra los ojos/Ven conmigo/Sígueme/
Espera un momento/Quédate aquí/Llévame a la plaza, por favor/Vamos al faro/Señala el faro/Déjame pasar/Con permiso/Hola, baila/Oye, canta una canción/Bueno, pues canta/Por favor, baila un poco/Ahora salta/Hola Paco, baila/
Paco, salta/Silencio un momento/Chicos, silencio/Calla, por favor/Canta una canción de tu pueblo/Anda, canta/Venga, baila/Vale, entonces salta/Duerme un poco/Siéntate aquí/Ríete/Da palmas/Cierra los ojos un momento/
Levanta los brazos/Di hola/Aparta/Aparta, por favor/Perdona, no puedo pasar/Quiero pasar/Permiso/Espera aquí un momento/Ven/Ven un momento/Paco, ven aquí/Acompáñame al faro, por favor/Por favor, llévame al molino/
Vamos a la iglesia/¿Vamos al puerto?/Corre a la plaza/Ve al molino, por favor/Estoy perdida, ¿me llevas al puerto?/Estoy perdida me llevas al puerto/¿Puedes girar?/Gira otra vez/Salta más alto/Ayúdame con esto/
Hola, ¿me acompañas a la playa?/Necesito que me lleves al puerto`;
/* te trzy wzory gra sprawdza jeszcze razem z miejscem albo rzeczą */const PELNA=/ (?:esperame|espera|quedate|ayudame|torre|faro|caja) /;
async function prosby(){const {opisuje,zwyczaj,GESTOS,SLOWNE,W}=await gra('peticiones-dane.js'),goly=t=>` ${H.goly(t)} `,pr=t=>{const g=goly(t);return!W.pyta.test(g)&&!opisuje(g,t,'paco')&&(GESTOS.some(q=>q.r.test(g)&&!zwyczaj(g,q.r))||SLOWNE.some(([r])=>r.test(g)&&!zwyczaj(g,r))||['paso','aqui','sigue','lleva','llevaM','ir','empuja','descarga','carga','coge'].some(k=>W[k].test(g))||['espera','senala','ayuda'].some(k=>W[k].test(g))&&PELNA.test(g))};
  const o=OPISY.split(/\/\n?/),p=PROSBY.split(/\/\n?/),a=o.filter(pr),b=p.filter(t=>!pr(t));wynik('opowieść nie jest prośbą',o.length-a.length,o.length,100,a);wynik('prośby zostają prośbami',p.length-b.length,p.length,100,b)}

/* ---------- pytania z własną podpowiedzią ---------- typ: odpowiedzi | próby, po których wolno podpowiedzieć; OBCE_WSI nie dostaje ani jednego, ani drugiego */
const WSI=`hora: Son las cinco / Las tres y media / Es la una / creo que son las doce / Mediodía / tengo las cinco / son las cinco, Paco / No lo sé / No tengo reloj | Es tarde / Muy temprano / Es de noche / Son las…
szuka: Está en la plaza / En el puerto / Sí, en el molino / lo he visto en la plaza / la torre / ¿En la plaza? / No lo he visto / No / No sé / Sí | En mi casa / Detrás de la iglesia / Con Paco
barco: Sí, cajas / Hay cajas / Está vacío / madera / No / No hay nada / Sí / No lo sé |
puesto: Tomates / Tiene naranjas / naranjas y limones / He visto tomates / No lo sé |
mira: Azul / son azules / rojo y blanco / no lo sé / creo que es verde |
vue: el martillo / es un martillo / se llama cesta / una mesa / no lo sé |`;
const OBCE_WSI=`Me encanta la playa | Hoy he dormido mal | No quiero hablar | Nunca como carne | No me gusta el pan | Tengo tres hermanos | Vivo con dos gatos | He dormido ocho horas | Quiero dos panes | Voy a la plaza | Mi casa es azul | Me gusta el azul | Tengo mucho trabajo | Aprendo español | Hoy hace mucho calor | No muy bien | ¿Dónde está la plaza? | ¿Te gusta la playa? | Vivo en Polonia | Mi hermano vive en el puerto | La plaza es muy bonita | Quiero comprar una vela`.split(' | ');
async function wsi(){const D=await gra('preguntas-dane.js'),{stworzPreguntas}=await gra('preguntas.js'),{stworzPytania}=await gra('pytania.js'),{stworzSlownik}=await gra('slownik.js'),{stworzVuelven}=await gra('vuelven.js'),{LUDZIE}=await gra('dane.js');
  const S={dz:3,h:17},P={preg:undefined,pocz:{},slowa:{'el martillo':'młotek'}},npc=Object.fromEntries(Object.keys(LUDZIE).map(k=>[k,{x:0,z:0,y:0,h:1}])),ja={x:90,z:90,k:0,y:0},Slownik=stworzSlownik(()=>[['el martillo','młotek'],['la cesta','kosz'],['la mesa','stół'],['la playa','plaża'],['el tomate','pomidor'],['la naranja','pomarańcza'],['el limón','cytryna'],['el pan','chleb'],['la madera','drewno']],{}),Pyt=stworzPytania({dz:()=>3,Slownik,LUDZIE,npc,ja,cele:()=>[],h:()=>17,lubi:()=>0,naHiszp:()=>null,drzwi:()=>null,dop:()=>[],mam:()=>false,pogoda:()=>({})});
  const vue=stworzVuelven({P,S:()=>S,npc,ja,LUDZIE,Slownik,zapisz(){},opusc(){},trafia:()=>null,tematy:t=>Pyt.tematy(t),cele:()=>[],tajne:()=>false});
  const pr=stworzPreguntas({P,S:()=>S,npc,ja,LUDZIE,vuelven:()=>vue,Pytania:()=>Pyt,corro:{poziom:()=>0},lubGo(){},zapisz(){},zrob(){},potem(){},dostan(){},otwarte:()=>false,celPracy:()=>null,drzwi:()=>({x:0,z:0}),godzina:()=>'Las cinco',naStraganie:()=>true,ladunek:()=>true});
  const X={hora:[{q:D.HORA[0]},{q:D.HORA[1]}],szuka:[{q:D.SZUKA[0].slice(2),o:'pedro'}],barco:D.BARCO.map(q=>({q})),puesto:[{q:D.PUESTO[0]}],mira:D.MIRA.filter(m=>/color/.test(m.q[0])).map(m=>({q:m.q,k:m.k})),vue:[{V:{es:'el martillo',typ:'cosa',pr:0},q:['¿Cómo se llama eso?','']}]},tip=new RegExp([D.HORA_R.jeszcze,D.SZUKA_R.nieznam].map(t=>t.slice(0,18).replace(/[.?¿]/g,'.')).join('|'));
  const pytaj=(typ,x,t)=>{pr.ustawTest('paco',null,{typ,...x,...(x.V?{V:{...x.V}}:{})});return(pr.slysz('paco',[t])||pr.luzno('paco',t))?.es||null};
  let ile=0,ileO=0;const b=[],o=[];for(const w of WSI.split('\n')){const [typ,r]=w.split(': '),[d,p]=r.split('|').map(q=>q.split(' / ').map(x=>x.trim()).filter(Boolean));
    for(const x of X[typ]){for(const [l,pr1] of [[d,0],[p,1]])for(const t of l){ile++;const a=pytaj(typ,x,t);if(!a||!!pr1!==tip.test(a))b.push(`${typ}: ${x.q[0]} – «${t}» → ${a}`);else if(GADAJ==='2')console.log(`${typ}: «${t}» → ${a}`)}for(const t of OBCE_WSI){ileO++;const a=pytaj(typ,x,t);if(a)o.push(`${typ}: ${x.q[0]} – «${t}» → ${a}`)}}}
  wynik('pytania z podpowiedzią: odpowiedzi i próby',ile-b.length,ile,100,b);wynik('pytania z podpowiedzią: mowa o czymś innym zostaje bez podpowiedzi',ileO-o.length,ileO,100,o)}

/* ---------- „no” i „sí” z dalszym ciągiem ---------- co mówi mieszkaniec | zdania, które są odpowiedzią | zdania o czymś innym: na nie nikt nie mówi «Ah, no» */
const TAKNIE=`¿Tienes hambre? | No / Sí / No tengo hambre / sí, mucha / no, gracias / un poco / claro que sí / No tengo mucha / ahora no | No quiero hablar / Nunca como carne / No muy bien / No me gusta el pan / No vivo aquí / no hablo bien español
¿Bailamos? | No / no quiero / ahora no puedo / Sí / vale / no, gracias / no tengo tiempo | Nunca como carne / No muy bien / No me gusta el pan
¿Quieres carne o pescado? | Carne / pescado / prefiero el pescado / No, pescado / ninguno / ni carne ni pescado / nada | Nunca como carne / No quiero hablar / No muy bien / No me gusta el pan
Me gusta el queso. ¿Y a ti? | No / Sí / A mí también / no me gusta / no mucho / sí, me gusta / a mí no | No quiero hablar / No muy bien / No vivo aquí / No sé nadar
El pan está muy bueno, ¿verdad? | Sí / No / sí, está muy bueno / no está bueno / es verdad | No quiero hablar / No vivo aquí / Nunca como carne
El molino no tiene prisa. | No / que va / no es verdad / no creo | No trabajo / No fumo / ¡Qué bonito! / ¡Qué pena! / No quiero hablar / No muy bien / Nunca como carne / No tengo sed / No como pan / No vivo aquí
¿Y tú, cómo estás? | Bien / Muy bien / No muy bien / mal / no estoy bien / regular / estoy muy bien | No quiero hablar / Nunca como carne / No me gusta el pan
¿Qué haces aquí? | nada / Nada especial / no, nada | No quiero hablar / No muy bien / No me gusta el pan`;
async function taknie(){const {stworzReaccion}=await gra('reaccion.js'),{stworzSlownik}=await gra('slownik.js'),{LUDZIE}=await gra('dane.js'),S={dz:3,h:11},Slownik=stworzSlownik(()=>[],{});
  const R=()=>stworzReaccion({P:{},S:()=>S,LUDZIE,Slownik,preguntas:{dopisz:()=>''},tn:()=>null,zapisz(){}}),b=[],o=[];let ile=0,ileO=0;
  for(const w of TAKNIE.split('\n')){const [es,d,x]=w.split(' | ');for(const [l,zl] of [[d,0],[x,1]])for(const t of l.split(' / ')){const r=R();r.mowi('pedro',es);const a=r.reaguj('pedro',t)?.es||r.luzno('pedro',t,()=>null);if(zl){ileO++;if(a)o.push(`«${es}» – «${t}» → ${a}`)}else{ile++;if(!a||/^no (?:estoy |muy )?bien/i.test(t)&&/alegro|dure/.test(a))b.push(`«${es}» – «${t}» → ${a}`)}if(GADAJ==='2')console.log(`«${es}» – «${t}» → ${a}`)}}
  wynik('„sí” i „no”: odpowiedzi',ile-b.length,ile,100,b);wynik('„sí” i „no”: zdania o czymś innym',ileO-o.length,ileO,100,o)}

/* ---------- kilka myśli w jednym zdaniu ---------- zdanie | części rozdzielone ukośnikiem | to, na co mieszkaniec odpowiada („=” całe zdanie) */
const MYSLI=`Hola, soy Ola, ¿dónde está Paco? | Hola/soy Ola/¿dónde está Paco? | ¿dónde está Paco?
hola soy marta dónde está el molino | hola/soy marta/dónde está el molino | dónde está el molino
Muy bien, gracias. ¿Y tú? | Muy bien/gracias./¿Y tú? | ¿Cómo estás?
bien gracias y usted | bien/gracias/y usted | ¿Cómo estás?
me gusta el té y a ti | me gusta el té/y a ti | ¿Te gusta el té?
Me gustan los gatos, ¿y a ti? | Me gustan los gatos/¿y a ti? | ¿Te gustan los gatos?
tengo un hermano y tú | tengo un hermano/y tú | ¿Tienes un hermano?
Vivo en Cracovia, ¿y tú? | Vivo en Cracovia/¿y tú? | ¿Dónde vives?
tengo veinte años y tú | tengo veinte años/y tú | ¿Cuántos años tienes?
Soy enfermera, ¿y usted? | Soy enfermera/¿y usted? | ¿En qué trabajas?
Me llamo Kasia, ¿y tú? | Me llamo Kasia/¿y tú? | Me llamo Kasia, ¿y tú?
Hola, soy Zosia | Hola/soy Zosia | Me llamo Zosia.
Encantada, me llamo Zosia | Encantada/me llamo Zosia | Me llamo Zosia.
Buenas tardes, quiero una vela, por favor | Buenas tardes/quiero una vela, por favor | quiero una vela, por favor
perdona cuánto cuesta el queso | perdona/cuánto cuesta el queso | cuánto cuesta el queso
Gracias. ¿Dónde está la torre? | Gracias./¿Dónde está la torre? | ¿Dónde está la torre?
muchas gracias inés hasta luego | muchas gracias inés/hasta luego | hasta luego
buenos días mi gato está enfermo | buenos días/mi gato está enfermo | mi gato está enfermo
tengo sed dónde está la fuente | tengo sed/dónde está la fuente | dónde está la fuente
hola tía rosa qué tal | hola tía rosa/qué tal | qué tal
Busco a Nico. ¿Lo has visto? | Busco a Nico./¿Lo has visto? | ¿Lo has visto?
Ayer fui a la playa, ¿y tú? | Ayer fui a la playa/¿y tú? | ¿y tú?
dime dónde está Paco | = | =
no sé qué hacer | = | =
no sé dónde está mi perro | = | =
me puedes decir cuánto cuesta | = | =
gracias por la sopa | = | =
me llamo Ana | = | =
No, gracias | No, gracias | =
sí claro que me gusta | = | =
la casa donde vive Paco es grande | = | =
me gusta cuando llueve | = | =
¿Y tú? | = | =
buenas noches pedro | = | =
ella y tú sois amigas | = | =
pregunto cuándo sale el barco | = | =
Vivo en Polonia. Tengo un perro. | Vivo en Polonia./Tengo un perro. | =
bien hecho | = | =
tú y yo somos amigos | = | =
creo que va a llover | = | =
quiero saber por qué no hay letras | = | =`;
function mysli(){let n=0;const b=[];for(const w of MYSLI.split('\n')){const [t,c,m]=w.split(' | ');n++;const o=H.czesci(t),z=H.zrozum(t)?.t;if(o.join('/')!==(c==='='?t:c))b.push(`«${t}» podzielone: ${o.join(' / ')}`);else if((z||'=')!==m)b.push(`«${t}»: odpowiedź na «${z||'całość'}», a miała być na «${m==='='?'całość':m}»`)}wynik('kilka myśli w jednym zdaniu',n-b.length,n,100,b)}

/* ---------- nić rozmowy ---------- rozmówca: wypowiedź [> co odpowiedział] / następna => jak ma być zrozumiana („=” zostaje taka, jak padła, „?” mieszkaniec pyta «¿Quién?») */
const NIC=`rosa: ¿Dónde está Pedro? / ¿Cuántos años tiene? => ¿Cuántos años tiene Pedro? / ¿Dónde vive? => ¿Dónde vive Pedro? / ¿Y Marina? => ¿Dónde vive Marina?
paco: dónde está marina / es simpática => ¿Es simpática Marina? / en qué trabaja => ¿En qué trabaja Marina? / y luis => ¿En qué trabaja Luis?
maria: ¿Te gustan los gatos? / ¿Y los perros? => ¿Te gustan los perros? / ¿Y el queso? => ¿Te gusta el queso?
ines: te gusta el té / y el café => ¿Te gusta el café? / y la leche => ¿Te gusta la leche?
mar: ¿Cuántos años tiene Paco? > Cincuenta. / ¿Y tú? => ¿Cuántos años tienes?
pedro: ¿Dónde vive Luis? / ¿y tú? => ¿Dónde vives?
luis: ¿Cómo se dice dom en español? / ¿Y kot? => ¿Cómo se dice kot en español? / y okno => ¿Cómo se dice okno en español?
luis: ¿Qué significa pueblo? / ¿Y plaza? => ¿Qué significa plaza?
maria: ¿Tienes hijos? / ¿Y hermanos? => ¿Tienes hermanos?
rosa: ¿Tienes hijos? / ¿Y Paco? => ¿Paco tiene hijos? / ¿y luis? => ¿Luis tiene hijos? / ¿Dónde vive? => ¿Dónde vive Luis?
paco: estás casado / y maria => ¿María está casada? / y luis => ¿Luis está casado?
luis: ¿Cómo eres? / ¿Y Pedro? => ¿Cómo es Pedro?
ines: ¿Cómo es Luis? / ¿Y tú? => ¿Cómo eres?
salva: ¿Dónde está la playa? / ¿Y el puerto? => ¿Dónde está el puerto? / ¿Y los baños? => ¿Dónde están los baños?
kram: ¿Cuánto cuesta el melón? / ¿Y las naranjas? => ¿Cuánto cuestan las naranjas?
kram: ¿Tienes pan? / ¿Y huevos? => ¿Tienes huevos? / ¿Y leche? => ¿Tienes leche?
paco: ¿Hay queso? / y miel => ¿Hay miel?
nico: ¿Cómo se llama tu hermana? > Trini es mi hermana. / ¿Cuántos años tiene? => ¿Cuántos años tiene Trini?
carmen: ¿Conoces a Inés? / ¿Y a Luis? => ¿Quién es Luis? / ¿Está casado? => ¿Está casado Luis?
trini: ¿Quién es Benito? / ¿Tiene hijos? => ¿Tiene hijos Benito? / ¿Quién es su mujer? => ¿Quién es la mujer de Benito?
duende: ¿Quién es Nico? / ¿Y su hermana? => ¿Quién es la hermana de Nico?
ladron: ¿Dónde vive? => ? / Marina => ¿Dónde vive Marina?
ladron: ¿Cuántos años tiene? => ? / tú => ¿Cuántos años tienes?
benito: Busco a Inés / ¿La has visto? => ¿Has visto a Inés? / ¿Dónde vive? => ¿Dónde vive Inés?
quique: ¿Conoces al Zorro? / ¿Dónde está? => ¿Dónde está el Zorro? / quiero hablar con él => quiero hablar con el Zorro
rosa: ¿Dónde está Paco? / gracias => = / ¿Es simpático? => ¿Es simpático Paco?
rosa: ¿Qué tiempo hace hoy? / ¿Y mañana? => ¿Qué tiempo va a hacer mañana?
maria: ¿Qué haces hoy? / ¿y mañana? => ¿Qué vas a hacer mañana?
ines: ¿Qué hiciste ayer? / ¿Y hoy? => ¿Qué haces hoy?
nuria: ¿Quién es Lola? / ¿Qué piensas de ella? => ¿Qué piensas de Lola?
remedios: ¿Dónde está tu hija? > Una hija, Marina. Dice que se abriga. / ¿Cuántos años tiene? => ¿Cuántos años tiene Marina?
paco: ¿Dónde está Luis? > Lo he visto con Pedro. / ¿Cómo es? => ¿Cómo es Luis?
luz: ¿Cuál es tu color favorito? > Pregunta a Lola. / ¿Dónde está? => ¿Dónde está Lola?
mar: Tengo dos hermanos / ¿Y tú? => ¿Tienes hermanos?
pedro: Vivo en Polonia / y usted => ¿Dónde vives?
nuria: ¿Te gustan los gatos? / ¿Y los perros? => ¿Te gustan los perros? / ¿Y el vino? => ¿Te gusta el vino? / ¿Hay un médico aquí? / ¿Y el mar? => ¿Hay mar? / ¿Y una panadería? => ¿Hay una panadería?
rosa: ¿Dónde está Paco? / Hoy hace sol / Me gusta el mar / Quiero un pan / Tengo sueño / ¿Dónde vive? => ?
rosa: hola / ¿Y qué? => =
rosa: ¿Dónde está Paco? / ¿Y por qué? => = / ¿Por qué? => =
rosa: ¿Dónde está Paco? / ¿Qué hora es? => = / ¿Es tarde? => = / ¿Es lunes? => = / ¿Hace frío? => = / ¿Cuánto cuesta? => =
rosa: ¿Dónde está Paco? / ¿Dónde está la iglesia? => = / ¿Cuántos años tiene la iglesia? => = / ¿Qué es? => =
rosa: ¿Dónde está Paco? / ¿Dónde vives? => = / ¿Cuántos años tienes? => = / ¿Cómo estás? => =
rosa: ¿Dónde está Paco? / ¿Es verdad? => = / ¿Hay una luz? => = / me gusta la luz => =
rosa: ¿Dónde está Paco? / Me gusta la sopa => = / Mi hermano vive en Madrid => = / No sé dónde vive => =
rosa: ¿Te gusta el queso? / ¿Y dónde vives? => = / ¿Y cómo te llamas? => = / Y me gusta el pan => =
rosa: ¿Te gusta el queso? / ¿Y qué más? => = / ¿Y entonces? => = / ¿Y ya está? => = / Y nada => =
rosa: ¿Dónde está Paco? / ¿Dónde está tu casa? => = / ¿Quién es tu madre? => = / ¿Tienes hijos? => =
rosa: ¿y tú? => =
rosa: hola / ¿Y el pan? => =
rosa: ¿Dónde está Paco? / ¿Está abierto? => = / ¿Es caro? => = / ¿Está lejos? => = / ¿Está lloviendo? => =
rosa: ¿Dónde está Paco? / Pedro dice que es mayor => = / sí => = / muy bien => = / quiero un pan => =
rosa: ¿Cuándo es la clase? / ¿Dónde es? => =
rosa: ¿Te gusta cantar? / ¿Y bailar? => ¿Te gusta bailar?`;
async function nic(){const {stworzPytania}=await gra('pytania.js'),{stworzSlownik}=await gra('slownik.js');await gra('palomeros-dane.js');await gra('parejas-dane.js');const {LUDZIE}=await gra('dane.js'),{ONA}=await gra('krewni.js');
  const Pyt=stworzPytania({dz:()=>3,Slownik:stworzSlownik(()=>[],{}),LUDZIE,npc:{},ja:{x:0,z:0,k:0},cele:()=>[],h:()=>11,lubi:()=>0,naHiszp:()=>null,drzwi:()=>null,dop:()=>[],mam:()=>false,pogoda:()=>({})});
  const ile={tak:0,nie:0},b={tak:[],nie:[]};for(const w of NIC.split('\n')){const [id,l]=w.split(/: (.*)/),N=H.stworzHilo({osoba:Pyt.osoba,LUDZIE,ONA});for(const k of l.split(' / ')){const [a,ma]=k.split(' => '),[t,es]=a.split(' > '),o=N.rozwin(id,t),jest=!o?'=':o.pyta?'?':o.t;
      if(ma){const q=ma==='='?'nie':'tak';ile[q]++;if(jest!==ma)b[q].push(`${w.slice(0,60)}… «${t}» → ${jest}, a miało być ${ma}`)}if(o?.pyta)N.pyta(id,o);else N.zapisz(id,o?.t||t,es||'')}}
  wynik('nić: urwane pytania',ile.tak-b.tak.length,ile.tak,100,b.tak);wynik('nić: zdania, których nie wolno ruszać',ile.nie-b.nie.length,ile.nie,100,b.nie)}
const CZESCI={akt:akty,czesci:mysli,nic,dymki,questy,pytania,wsi,taknie,nastroj:nastroje,poprawki:olowki,bichos,prosby};
for(const k in CZESCI)if(!co||co===k)await CZESCI[k]();
console.log(zle?`\nNie trzyma progu: ${zle}`:'\nWszystko trzyma próg.');process.exit(zle?1:0);
