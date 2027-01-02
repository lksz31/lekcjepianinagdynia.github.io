/* Nić rozmowy: co osoba grająca właśnie robi (pyta, prosi, żegna się, mówi, że jej smutno), czy mówi o temacie z dymka
   i czy odpowiada na pytanie mieszkańca. Same słowa, bez ekranu i bez stanu gry, więc wszystko sprawdza
   `node narzedzia/hilo-proba.mjs`. Zdanie z mikrofonu nie ma przecinków ani pytajników: nic tutaj na nie nie liczy.
   Nowy wzór dopisuj tu, a zaraz potem puść próbę: pilnuje też zdań, których wzór NIE ma łapać. */
import {brzmi,odl} from './rozumie.js';import {bichoZ,oBichu} from './hilo-bichos.js';

export const goly=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
const slowa=t=>goly(t).split(' ').filter(Boolean),zbior=s=>new Set(s.split(' '));
const WHO='(?:(?:tia|maga|don|dona|senor|senora|senorita|el) )?(?:paco|ines|luis|pedro|marina|luz|lola|maria|rosa|carmen|benito|nico|trini|zorro|duende|salvador|salva|nuria|quique|remedios|tia|senor|senora|amig[oa]s?|vecin[oa]s?|guap[oa]|todos|a todos)';
/* to, czym zaczyna się zdanie, zanim się zacznie */
const WST='(?:(?:hola|buenos dias|buenas tardes|buenas noches|buenas|oye|mira|perdona|perdon|disculpa|bueno|pues|vale|ya|ay|ah|uy|ok|muy bien|bien|claro|entonces|y|pero|por favor|gracias|muchas gracias) )*';

/* ---------- co ta wypowiedź robi ---------- */
const GR='(?:muchas |muchisimas |mil )?gracias(?: por (?!que )\\S+(?: \\S+){0,4}?)?',
 PAPA='(?:adios|chao|chau|hasta (?:luego|manana|pronto|la vista|la proxima|otro dia|ahora|siempre|el (?:lunes|martes|miercoles|jueves|viernes|sabado|domingo))|nos vemos(?: (?:luego|manana|pronto|otro dia|despues|el \\S+))?|cuidate(?: mucho)?|que (?:descanses|te vaya bien|(?:tengas|pases) (?:un )?(?:buen dia|buena tarde|buena noche|buenas noches|dia bonito)))',
 IDE='(?:(?:ya )?me (?:voy|marcho)|(?:ya )?me tengo que (?:ir|marchar)|(?:ya )?(?:tengo que|debo) (?:irme|marcharme))(?: ya| ahora)?(?: a (?:(?:mi )?casa|dormir|la cama|trabajar|comer|cenar))?';
const DESP=new RegExp(`^(?:(?:si|no|${GR}|lo siento|es tarde|es muy tarde|tengo prisa|ha sido un placer|${WST.slice(3,-2).trim()}) ?)*(?:${PAPA}|${IDE})(?: (?:y )?(?:${PAPA}|${IDE}|${GR}|buenas noches|ya|otra vez))*(?: ${WHO})?$`),
 DESP_=/ (?:adios|hasta luego|hasta pronto|nos vemos(?: (?:luego|manana|pronto))?)(?: [a-z]+)?$/,DESP_N=new RegExp(`^${WST}(?:${GR} buenas noches|buenas noches (?:y )?${GR})(?: ${WHO})?$`),
 O_SLOWIE=/ (?:dice|dices|dicen|digo|decir|dijo|dijiste|significa|palabra|por que|quien|como|cuando|nunca) /;
/* smutek, choroba, śmierć, strach: takie zdanie nie czeka na swoją kolej. Zmęczenie i głód to zwykłe „jak mi jest” */
const BLISCY='(?:abuel|madre|padre|mama|papa|herman|hij|ti|prim|amig|mujer|marido|novi|perr|gat|sobrin|niet|vecin)\\w*',ILE='(?:muy |un poco |tan |algo |bastante |super )?';
const SMUTNO=[new RegExp(`^(?!(?:quien|cuando|como|donde|por que) )(?!.* tus? ).* (?:murio|murieron|se muere|fallecio|(?:ha|han) (?:muerto|fallecido)|(?:esta|estan) muert[oa]s?)(?! de (?:risa|hambre|sueno|frio|calor|cansancio|sed|miedo|aburrimiento|ganas) )`),
 new RegExp(` mis? (?:\\S+ )?${BLISCY} (?:\\S+ ){0,2}?(?:(?:esta|estan|se siente|se encuentra) ${ILE}(?:enferm|malit|mal |en el hospital|en cama|triste|sol[oa]s? |grave)|tiene (?:mucha |un poco de )?(?:fiebre|gripe)|llora )`),
 new RegExp(` (?:me duelen? |me hace dano |(?:estoy|me siento|me encuentro) ${ILE}(?:enferm|mal |fatal |maread|resfriad|malit)|tengo (?:mucha |mucho |un poco de )?(?:fiebre|tos|gripe|dolor) )`),
 new RegExp(` (?:tengo (?:mucho |tanto |un poco de |algo de )?miedo|me dan? (?:mucho |un poco de )?miedo|estoy ${ILE}asustad)`),
 new RegExp(` (?:(?:estoy|me siento) ${ILE}(?:triste|deprimid|sol[oa] (?!en la |con |hoy en ))|echo (?:mucho |tanto )?de menos |(?:quiero|tengo ganas de) llorar |estoy llorando |he llorado |lloro mucho )`)],
 /* zmęczenie i ciężki dzień: to samo, co rozpoznaje pytania.js poza wzorami TONO; ustępują pytaniu z tego samego zdania */
 ZMECZ=/ (?:tengo (?:mucho|demasiado|tanto) trabajo|trabajo (?:mucho|demasiado)|he trabajado (?:mucho|todo el dia)|he dormido (?:muy )?(?:mal|poco)|no he dormido(?: bien| nada)?|(?:un dia|una semana) (?:muy )?(?:larg|dur|dificil)\w*|no tengo (?:fuerzas|energia)|estoy (?:hech[oa] polvo|sin fuerzas)) /,
 NIE_SMUTNO=/ no (?:estoy|me siento|me encuentro|tengo|me duelen?|me dan?|echo|esta|estan|tiene|he|quiero) /;
const SAL=new RegExp(`^(?:(?:oye|ay|ah|y|bueno) )?(?:(?:hola|buenos dias|buen dia|buenas tardes|buenas noches|muy buenas|buenas|hey|saludos)(?: |$))+(?:${WHO})?(?: ?(?:otra vez|de nuevo|a todos))?$`),
 DZIEK=new RegExp(`^(?:(?:ay|ah|oh|vale|muy bien|bien|bueno|perfecto|si|claro|hola|oye|pues) )*(?:${GR}|te lo agradezco(?: mucho)?|eres muy amable|que amable(?: eres)?)(?: (?:otra vez|de verdad|igualmente|eres muy amable))?(?: ${WHO})?$`),
 GRZECZ=new RegExp(`^(?:(?:ay|ah|uy|vale|hola|si|bueno|pues|oye) )*(?:mucho gusto|encantad[oa](?: de conocer(?:te|le))?|igualmente|un placer|es un placer|perdon|perdona|perdone|perdoname|disculpa|lo siento(?: mucho)?|siento mucho|por favor|de nada|no hay de que|no (?:te |lo |la |os )?(?:entiendo|comprendo|he entendido)(?: bien| nada| la palabra)?|repite(?: eso)?|repitelo|(?:puedes|podrias) repetir(?:lo)?|otra vez|(?:habla )?mas (?:despacio|lento)|buen provecho|que aproveche|felicidades|salud)(?: (?:por favor|perdona|perdon|lo siento|otra vez))*(?: ${WHO})?$`),
 IMIE=new RegExp(`^${WST}(?:yo )?(?:me llamo|mi nombre es) \\S+`),IMIE_=/(?:^|[\s,.!])[Ss]oy (?:\p{Lu}\p{L}+)(?=$|[\s,.!?])/u,
 STAN=new RegExp(`^${WST}(?:(?:yo )?(?:hoy )?(?:estoy|me siento|me encuentro) ${ILE}(?:bien|mal|mejor|regular|(?:cansad|content|enfadad|aburrid|nervios|perdid|ocupad|preocupad|agotad|tranquil|dormid|encantad|list)[oa]|feliz)|tengo (?:mucha |mucho |un poco de |tanta |tanto )?(?:hambre|sed|sueno|frio|calor|prisa)|todo bien|mas o menos|regular|asi asi|(?:muy )?bien gracias|no me quejo)(?: (?:hoy|gracias|aqui|ahora|y (?:tu|usted)))*$`);
/* pytanie słychać po pierwszym słowie; bez akcentu «como» i «cuando» bywają zwykłym zdaniem («como pan», «cuando era pequeña») */
const PYTAM=new RegExp(`^${WST}(?:tu )?(?:(?:a|de|en|por|para|con|desde|hasta|sobre) )?(?:que|quien|quienes|donde|adonde|cuando|como|cuanto|cuanta|cuantos|cuantas|cual|cuales)(?: |$)`),
 OKRZYK=new RegExp(`^${WST}que (?:bien|bonit|ric|buen|interes|curios|divert|gracios|suerte|pena|lastima|raro|extran|grande|calor|frio|guap|lind|maravill|alegria|miedo|hambre|sueno|verguenza|si |no |cosa)`),
 NIE_PYT=new RegExp(`^${WST}(?:como (?!se |te |es |esta|estas|estan|son |puedo|puedes|llego|funciona|hago|haces|hace |va |vas |lo |la |le |me |eres|era |fue )\\S|cuando (?:era|tenia|estoy|estaba|tengo|voy|puedo|quiero|llueve|hace |estudi|viv|trabaj|sea|pueda|vuelva|termine))`),
 AKCENT=/(?:^|\s)(?:cómo|cuándo)(?=\s|$)/iu,
 O_TOBIE=new RegExp(`^${WST}(?:(?:tu|usted|vosotros|ya|tambien|todavia|no|nunca) )*(?:(?:te|se|os|lo|la|los|las|le|me) )*(?:tienes|teneis|tendras|eres|sois|estas|estais|vives|vivis|sabes|sabeis|puedes|podeis|quieres|quereis|has|habeis|conoces|crees|hablas|trabajas|comes|bebes|duermes|vendes|compras|haces|hiciste|vas|vienes|ves|viste|recuerdas|acuerdas|prefieres|necesitas|cantas|bailas|juegas|lees|escribes|cocinas|pescas|odias|tocas|llamas|naciste|piensas|entiendes|oyes|nadas|pintas|suenas|llevas|das|dejas|ensenas|ayudas|cuentas|lloras|buscas)(?: |$)`),
 TE_GUSTA=new RegExp(`^${WST}(?:(?:a ti|a usted|no|tambien) )*te (?:gustan?|gustaria|encantan?|duelen?|dan?|parece|molestan?|cuesta|llamas|queda) `),JEST=new RegExp(`^${WST}hay (?!que |mucho|mucha|un |una |dos |tres )`);
const PROSI=new RegExp(`^${WST}(?:(?:yo|no) )?(?:quiero|quisiera|querria|necesito|busco|me gustaria|dame|deme|ponme|me (?:das|dejas|vendes|pones|ayudas|ensenas|cuentas|dices|puedes|traes|llevas)|cuentame|hablame|dime|ayudame|ensename|explicame|vendeme|traeme|pasame|llevame|sigueme|puedo|podemos|podria|podriamos|se puede|vamos|jugamos|ven|espera|hablamos|hablemos)(?: |$)`),
 CHCE_BYC=new RegExp(`^${WST}(?:(?:yo|no) )?(?:quiero|quisiera|querria|necesito|me gustaria)(?: (?!comprar|vender|hablar|saber|pagar|preguntar|ver |pedir|cambiar)\\w*[aei]r(?:me|te|se|lo|la|los|las)?(?: |$)| (?:mucho|a mi|a mis|que) )`);
/* tono: gotowe wzory nastroju z danych rozmowy (zdanie → id wzoru z TONO albo nic); bez nich wystarczają te stąd */
export function akt(t,tono=null){const g=goly(t),s=` ${g} `,pyt=/[¿?]/.test(t);if(!g)return'frase';
  if(!pyt&&(DESP.test(g)||DESP_N.test(g)||DESP_.test(s.trimEnd())&&!O_SLOWIE.test(s)))return'despedida';
  if(!pyt&&!PYTAM.test(g)&&(tono?.(t)||tono&&ZMECZ.test(s)||!NIE_SMUTNO.test(s)&&SMUTNO.some(r=>r.test(s))))return'tono';
  if(SAL.test(g))return'saludo';if(!pyt&&STAN.test(g))return'estado';if(DZIEK.test(g))return'gracias';if(GRZECZ.test(g))return'cortesia';
  if(!pyt&&(IMIE.test(g)||IMIE_.test(t.trim())))return'nombre';
  if(pyt)return PROSI.test(g)&&!/^(?:que|quien|donde|cuando|como|cuant\w+|cual) /.test(g)?'peticion':'pregunta';
  if(PROSI.test(g))return CHCE_BYC.test(g+' ')?'frase':'peticion';
  if(PYTAM.test(g)&&!OKRZYK.test(g+' ')&&(AKCENT.test(t.normalize('NFC'))||!NIE_PYT.test(g+' ')))return'pregunta';
  if(O_TOBIE.test(g)||TE_GUSTA.test(g+' ')||JEST.test(g+' '))return'pregunta';return'frase'}

/* ---------- czy mówi o temacie z dymka ----------
   Liczy się w obie strony: ile zdania z dymka padło (C) i ile z tego, co padło, to zdanie tłumaczy (P). Jedno wspólne słowo nie wystarczy. */
const DROBNE=zbior('el la los las un una unos unas de del al a en y o que por para con me te se le lo mi tu su es muy ya aqui pues'),PUSTE=new Set([...DROBNE,'hola','gracias','oye']);
const PYTAJNE=zbior('que quien quienes cual cuales como cuando cuanto donde porque hay es son esta estan ese esa eso este quiero puedo puedes hablar hablame dime sobre cuentame algo tu tus mi mis');
const blisko2=(a,b)=>a===b?1:a.length>4&&b.length>3&&odl(brzmi(a),brzmi(b),1)<=1?.9:0,
 dokl=(a,b)=>a===b||a+'s'===b||b+'s'===a||a+'es'===b||b+'es'===a||a.length>4&&b.length>4&&brzmi(a)===brzmi(b);
const ileZ=(t,es)=>{const s=slowa(t),w=slowa(es);let n=0,sum=0;for(const a of w){const wg=DROBNE.has(a)?.4:1;sum+=wg;n+=wg*Math.max(0,...s.map(b=>blisko2(a,b)))}n/=sum||1;return s.includes('no')!==w.includes('no')&&s.length>2?n-.25:n};
/* jaka część ważnych słów osoby grającej pochodzi z tego zdania */
export const pokrycie=(t,es)=>{const w=slowa(es),l=slowa(t).filter(a=>!PUSTE.has(a));return l.length?l.filter(a=>w.some(k=>blisko2(a,k))).length/l.length:ileZ(t,es)};
const rodzPyt=t=>` ${goly(t)} `.match(/ (por que|para que|de que|donde|adonde|cuando|a que hora|quien|cuanto|cuanta|cuantos|cuantas|como|que) /)?.[1]||'';
/* „háblame de…”, „¿y…?”, „quiero…”: rama, w której pada nazwa tematu */
const RAMA=/^(?:(?:hola|oye|perdona|bueno|pues|vale|y|ahora) )*(?:(?:quiero|quisiera|podemos|puedes|vamos a|me gustaria) )?(?:(?:hablar|hablame|hablamos|hablemos|cuentame|dime|cuentas|saber|preguntarte|preguntar)(?: algo| mas)? )?(?:(?:de|del|sobre|por) )?(?=.)/,
 CHCE=/^(?:(?:hola|oye|perdona|y) )*(?:quiero|quisiera|necesito|dame|me das|me dejas|busco) (?!hablar|saber|preguntar)/,
 O_CZYMS=/^(?:y|que tal|puedo|puedes|podemos|me) /,O_SOBIE=/^(?:no|nunca|me|te|yo) /,ALE=/^(?:me|te) (?:vendes|haces|dejas)/,WLASNE=/^(?:despedida|tono|saludo|gracias|cortesia|nombre|estado)$/;
/* który dymek z listy [{es, t: nazwa tematu albo '', kl: słowa pokrewne, wazne}]; −1: żaden. pewne(t): mieszkaniec i tak zna odpowiedź na to pytanie */
function wybierz(t,B,pewne,scisle){const s=slowa(t),g=s.join(' '),ost=x=>slowa(x).join(' ');if(!g)return-1;
  const dosl=B.findIndex(b=>b.t&&ost(b.t)===g);if(dosl>=0)return B.findIndex((b,i)=>i>dosl&&b.t&&ost(b.t)===g)<0?dosl:-1;
  const l=B.map((b,i)=>{const c=ileZ(t,b.es),p=pokrycie(t,b.es);return{i,c,p,q:Math.min(c,p)}}).sort((a,b)=>b.q-a.q),[n,d]=l;if(!n)return-1;
  const a=akt(t),wie=!!pewne?.(t),r1=rodzPyt(t),r2=rodzPyt(B[n.i].es);
  if(n.c>=.6&&n.p>=.6&&!(r1&&r2&&r1!==r2)&&(!d||n.q-d.q>=.05)&&(n.c>=.85||!WLASNE.test(a))){const w=slowa(B[n.i].es).filter(x=>!DROBNE.has(x)&&!PYTAJNE.has(x));if(n.c>=.85||!wie||!w.length||w.filter(x=>s.some(c=>blisko2(x,c))).length>=w.length*.6)return n.i}
  if(scisle||WLASNE.test(a)||wie)return-1;
  const chce=CHCE.test(g+' '),bezP=g.replace(/ por favor$/,''),r=slowa(bezP.replace(chce?CHCE:RAMA,'')).filter(x=>!PUSTE.has(x));if(!r.length||r.length>2)return-1;
  if(a==='pregunta'&&!chce&&!O_CZYMS.test(g))return-1;if(!chce&&O_SOBIE.test(g)&&!ALE.test(g))return-1;
  const m=B.flatMap((b,i)=>{if(!b.t)return[];const nz=slowa(b.t),tn=nz.filter(x=>!PUSTE.has(x)),kl=[...nz,...slowa(b.kl||'')].filter(x=>!DROBNE.has(x));return r.every(x=>kl.some(y=>dokl(x,y)))?[{i,naz:r.some(x=>tn.some(y=>dokl(x,y))),rowno:r.every(x=>nz.includes(x))}]:[]});
  const naz=m.filter(q=>q.naz),rowno=naz.filter(q=>q.rowno),cale=rowno.length>1?rowno.filter(q=>` ${g} `.includes(` ${ost(B[q.i].t)} `)):rowno,w=cale.length===1?cale:naz.length||chce||/^(?:hola |pero )?y /.test(g)?naz:m;return w.length===1&&!(B[w[0].i].wazne&&!rowno.length)?w[0].i:-1}
/* mikrofon oddaje kilka wersji zdania: pierwsza może być każdym zdaniem, z dalszych liczy się tylko całe zdanie z dymka albo dosłowna nazwa tematu */
export function elige(t,B,pewne=null){const [a,...r]=[].concat(t);let i=wybierz(a,B,pewne);if(i<0&&!WLASNE.test(akt(a))&&!pewne?.(a))for(const x of r)if((i=wybierz(x,B,pewne,1))>=0)break;return i}
/* «¿Quieres decir…?» ma sens tylko wtedy, gdy to zdanie tłumaczy więcej niż połowę tego, co padło */
export const blisko=(t,es)=>!WLASNE.test(akt(t))&&pokrycie(t,es)>=.6;
/* temat się zgadza: to, o czym ktoś mówi, jest też w proponowanym zdaniu, a «se llaman» nie pyta o jedno miejsce. Zdanie bez własnego tematu (urwane) przechodzi */
const BEZ_TEM=/^(?:llam\w+|nombres?|esta|estan|tienen?|haces?|hacen|vas?|van|dan?|dice[ns]?|sabes?|aqui|ahora|hoy|no|si|mas|bien|mucho)$/;
export const zgodny=(t,es)=>{const w=slowa(es),l=slowa(t).filter(a=>!PUSTE.has(a)&&!PYTAJNE.has(a)&&!BEZ_TEM.test(a));return!(/ se llaman /.test(` ${goly(t)} `)&&!/ se llaman /.test(` ${goly(es)} `))&&(!l.length||l.filter(a=>w.some(k=>dokl(a,k)||a.length>3&&k.length>3&&a[0]===k[0]&&blisko2(a,k))).length>=l.length*.5)};

/* ---------- czy to odpowiedź na pytanie mieszkańca ----------
   Zdanie wiąże się z pytaniem przez ten sam czasownik («¿Tienes hijos?» – „tengo dos”) albo przez wspólne słowo. Wiersz: formy, które znaczą
   w rozmowie to samo; pierwsza osoba od początku do kreski. Własny czasownik osoby grającej, którego w pytaniu nie ma, znaczy: mówi o czymś innym. */
const CZAS=new Map(),JA=new Set();`tengo tuve tenia teniamos tenemos | tienes tiene tienen tenias tenido hay habia
soy era somos | eres es son ser eras fue seria
estoy estuve estaba estamos | estas esta estan estar
vivo vivi vivimos vivia | vives vive viven vivido vivir
quiero queria quisiera | quieres quiere querias querer
voy vamos fui iba | vas va van ir
vengo | vienes viene
hago hice hacia hacemos | haces hace hacer hecho hacen
se puedo sabia supe podemos | sabes sabe saber puedes puede poder
veo vi vimos | ves ve visto ver viste
hablo hablamos | hablas habla hablar hablan
trabajo trabaje trabajaba | trabajas trabaja trabajar
como comi comemos desayuno desayunamos ceno cene bebo tomo tome cocino | comes come comer comido desayunas desayunar cenas bebes cocina cocinas cocinan se_come comen
duermo dormi dormia dormimos | duermes duerme dormir dormido
levanto levante despierto levantamos | levantas despiertas levantarme
acuesto | acuestas
nado nade | nadas nadar
bailo baile bailaba | bailas bailar baila
lloro llore | lloras llorar llorado llora
creo pienso | crees creer piensas
prefiero | prefieres preferir gusta gustan gustaria encanta encantan
odio | odias molesta molestan
siento | sientas sientes sentarme
sueno sone | suenas suenos sonar
dejo enciendo apago | dejas encendida
perdi | perdido perder perdio
rompi | roto romper rompio
robe | robado robar
viaje viajo | viajado viajar viajas
echo extrano | echas echar
compraria compre compro | comprarias comprar
guardo guardaria pregunto preguntaria devuelvo devolveria | guardas preguntas guardar guardarlo
llevo llevaba | llevas lleva llevar
quedo quedare quedamos | quedas quedarte quedarme
espero | espera esperan esperas
monto montaba | montar montas montado
meto meteria pongo | metes meter pones
cuento conte | contado cuentan contar cuentas
cambio cambie | cambias cambiar
corro | corre corres corren correr
llamo | llama llamas llamaba
busco | buscas buscar
necesito | necesitas
aprendo aprendi estudio estudie estudiaba | aprender estudiar aprendes estudias
leo lei | lees leer
escribo escribi | escribes escribir
toco | tocas tocar
juego jugaba jugue | juegas jugar
vendo | vendes vender
regateo | regateas regatear
recuerdo | recuerdas recordar
conozco conoci | conoces conocer
llegue llego | llega llegar llegas
trato | trae traes traido
digo dije | dice dices decir dicen
pago pague | pagar pagas
cuesto | cuesta costar`.split('\n').forEach((w,i)=>{const [a,b]=w.split(' | ');for(const x of a.split(' ')){CZAS.set(x,i);JA.add(x)}for(const x of b.split(' '))if(!CZAS.has(x))CZAS.set(x,i)});
/* słowa bez własnej treści: nie wiążą zdania z pytaniem i nie świadczą, że mowa o czymś innym */
const LUZNE=zbior(`${[...DROBNE].join(' ')} ${[...PYTAJNE].join(' ')} si no bueno claro vale hombre nunca jamas siempre tambien tampoco casi todo toda todos todas nada nadie algo alguno alguna algunos algunas vez veces mucho mucha muchos muchas muchisimo poco poca pocos pocas bastante demasiado mas menos mejor peor bien mal asi aun todavia ahora hoy ayer antes despues luego solo sola verdad gracias yo ella ellos ellas nosotros usted mio mia nuestro nuestra sin porque pero pues entonces ni ha he has han quiza quizas tal dia dias noche noches cuando tanto tanta ninguno ninguna ningun uno dos tres cuatro cinco seis siete ocho nueve diez cien mil creer supuesto cosa cosas senor senora favor gente aqui alli ahi cerca lejos dentro fuera casa pueblo tierra lugar sitio ciudad pais polonia`),
 DOM=zbior('casa tierra ciudad');
const pien=x=>x.length>3?x.replace(/(?:[oa]s?|es|s)$/,''):x,rdzen=(a,b)=>pien(a)===pien(b)||Math.min(a.length,b.length)>5&&Math.abs(a.length-b.length)<3&&a.slice(0,5)===b.slice(0,5);
const POMOC=zbior('yo si no nunca a ahora hoy ya tambien tampoco me te se lo la los las le nos mi pues bueno que claro casi siempre todavia antes y pero vale de pequeno pequena he ha has'),LICZBY=/^(?:\d+|un[oa]?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieci\w+|veint\w+|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|cien|cient[oa]s?|mil)$/,
 KOLORKI=/^(?:roj|azul|verd|amarill|blanc|negr|gris|marron|morad|violet|lila|naranj|platead|dorad|celest|turques|color|clar|oscur)/;
/* z pytania liczy się zdanie ze znakiem zapytania, razem z tym, co stoi przed przecinkiem («Si te cambias de casa, ¿cambias de amigos?») */
const sedno=es=>{const l=es.replace(/,? ¿(?:eh|no|verdad|sabes)\?/gi,'.').split(/(?<=[.!?…])\s+/).filter(x=>/¿/.test(x));return l.length?l.join(' '):es};
/* czasowniki, które pasują do wszystkiego: «tengo» nie wystarczy, żeby «tengo fiebre» było odpowiedzią na «¿cuántos hermanos tienes?» */
const OGOLNE=new Set('tengo soy estoy quiero voy hago prefiero'.split(' ').map(x=>CZAS.get(x))),RUCH=new Set('voy vengo llego'.split(' ').map(x=>CZAS.get(x)));
const wagi=new Map(),pyt=es=>{let p=wagi.get(es);if(!p){const q=sedno(es),s=slowa(q),g=s.join(' '),sr=slowa((q.match(/¿[^?]*\??/g)||[q]).join(' ').normalize('NFC').replace(/cómo/giu,' '));p={s,g,cz:new Set(sr.flatMap(x=>CZAS.has(x)?[CZAS.get(x)]:[])),w:s.filter(x=>!LUZNE.has(x)&&!CZAS.has(x)||DOM.has(x)),
  typ:/ o /.test(g)?'o':/(?:^|[¿,:.] ?)(?:(?:y|pero) )?(?:(?:a|de|en|por|para|con|desde|hasta) )?(?:qué|quién|quiénes|dónde|adónde|cuándo|cómo|cuánt[oa]s?|cuál(?:es)?)(?=\s)/iu.test(q)?'co':'tn'};wagi.set(es,p)}return p};
/* v: 2 ten sam czasownik co w pytaniu, 1 ten sam, ale ogólny, −1 własny czasownik o czymś innym, −2 zdanie o kimś albo o czymś, czego w pytaniu nie ma,
   0 bez czasownika; w: ile wspólnych słów, o: ile obcych, tr: słowa z treścią */
function zwiazek(q,t){const Q=pyt(q),s=slowa(t);let v=0,i=0,inny=0;while(i<s.length&&POMOC.has(s[i])&&!(s[i]==='se'&&/^(?:\w+[aei]r|que|como)$/.test(s[i+1]||'')))i++;
  for(let j=i;j<s.length&&v<=0;j++){const c=CZAS.get(s[j]);if(c===undefined||s[j]==='como'&&j>i)continue;
    if(/^(?:es|son|esta|estan)$/.test(s[j])&&!/^(?:en|para|por|a) /.test(s.join(' '))&&s.slice(0,j).some(x=>!LUZNE.has(x)&&!CZAS.has(x)&&!Q.w.some(y=>rdzen(x,y))||x==='hoy'||x==='tu')){v=-2;break}
    if(Q.cz.has(c)||/^(?:gustan?|encantan?)$/.test(s[j])&&/ te gust| prefieres /.test(Q.g))v=OGOLNE.has(c)?1:2;else if(JA.has(s[j])&&s[j]!=='era'){if(!v)v=RUCH.has(c)?-2:-1}else inny=1}
  const tr=s.filter(x=>!CZAS.has(x)&&!LICZBY.test(x)&&(!LUZNE.has(x)||DOM.has(x)&&Q.w.includes(x))),w=tr.filter(x=>Q.w.some(y=>rdzen(x,y))).length;return{Q,s,v,inny,w,o:tr.length-w,tr}}
const MOZE=/^(?:depende|quiza|quizas|tal vez|a lo mejor|puede|puede ser|segun|no mucho|ninguno|ninguna|los dos|las dos|igual|da igual|me da igual|cualquiera)(?: |$)/,
 TAKN=/^(?:(?:bueno|pues|hombre|uy|ay|ah|a mi|yo) )*(?:(si|claro|por supuesto|desde luego|creo que si|vale)|mucho|mucha|muchisimo|bastante|a veces|siempre|casi siempre|un poco|algunas? ve(?:z|ces)|una vez|muchas veces|todos los dias)(?: |$)/,
 NIEN=/^(?:(?:bueno|pues|hombre|uy|ay|ah|a mi|yo) )*(?:no|nunca|jamas|nada|tampoco|para nada|en absoluto|poco|poca|casi nunca|casi nada|(?:creo|claro|me parece) que no|que va)(?: |$)/,
 NIEW=/^(?:(?:pues|bueno|uy|mmm|eh|yo) )*(?:no (?:lo )?se(?! (?:(?:muy )?bien )?(?!decir|contestar|responder|explicar)\w*[aei]r(?:me|te|se|lo|la|le|los|las)?(?: |$))|ni idea|no tengo ni idea|no me acuerdo|no (?:te )?(?:lo )?(?:digo|cuento)|no (?:te )?(?:lo )?(?:quiero|voy a) (?:contestar|responder|decir(?:te)?(?:lo)?)|prefiero no decirlo|no l[oa]s? he (?:contado|pensado|mirado|probado|visto)|quien sabe|paso)(?: |$)/,
 O_TYM=/ (?:significa|contado|contaron|dice|dices|dicen|crees|piensas|pasa|paso) /;
/* q: pytanie tak, jak padło; r: co pasuje na liście odpowiedzi ('re' wzór z wyrażeniem wz, 'si', 'no', 'n' liczba, 'kolor', 'rzecz', 'raw' albo
   'x' dowolne zdanie); dawno: ile innych wypowiedzi padło od pytania: po jednej samo „jakieś zdanie” już nie wystarcza, po dwóch nie wystarcza też „sí”; otw: ta reakcja nie zamyka pytania */
export function esRespuesta(q,t,{r='x',wz=null,dawno=0,otw=0}={}){const a=akt(t),z=zwiazek(q,t),{Q,s,v,w,o}=z,g=s.join(' '),n=s.length,g_=` ${g} `;if(!n)return false;
  /* wzór: czy trafia w słowo z treścią i czy oprócz niego nie ma już niczego ważnego */
  let traf=false,cale=false;if(r==='re'&&wz){const m=g_.match(wz);if(m){const od=m.index,d=od+m[0].length;let p=1,poza=0;for(const x of s){const w1=p<d&&p+x.length>od;if(w1&&!LUZNE.has(x)&&!(CZAS.has(x)&&OGOLNE.has(CZAS.get(x))))traf=true;if(!w1&&!LUZNE.has(x)&&!POMOC.has(x))poza++;p+=x.length+1}cale=!poza}}
  /* „no muy bien” mówi o samopoczuciu, a nie „nie” */if(/^no (?:(?:muy|tan|del todo|demasiado) )?(?:bien|mal)$/.test(g))return/(?:^| )(?:como (?:estas|te|has|andas|va)|que tal|bien|mal)(?: |$)/.test(Q.g);
  const pytaQue=a==='pregunta'&&/^(?:pues |bueno )?que /i.test(t.trim())&&!/[¿?]/.test(t)&&O_TYM.test(` ${Q.g} `);
  if(a==='pregunta'&&!pytaQue||a==='saludo'||a==='gracias')return false;if(a==='despedida')return/^hasta el /.test(g)&&/ quedar| cuando/.test(` ${Q.g}`);if(a==='cortesia')return cale&&!/gusto|encantad/.test(g);
  if(a==='nombre')return/ te llamas| tu nombre| quien eres/.test(` ${Q.g}`);if(a==='tono'||a==='estado')return w>0||v>1||/^como (?:estas|te (?:encuentras|sientes|va)|andas)/.test(Q.g);
  if(a==='peticion')return r==='re'&&n<4&&!/^no /.test(g)||v>0&&/ (?:quieres|buscas|necesitas) /.test(` ${Q.g} `);if(cale||/^porque /.test(g)&&/ por que /.test(` ${Q.g}`)||/^(?:yo )?(?:creo|claro|me parece) que (?:no|si)$/.test(g))return true;
  if(/ tus? /.test(g_)&&!w&&!traf&&!/ tus? | me | mi /.test(` ${Q.g} `))return false;if(NIEW.test(g))return dawno<2&&n<6||w>0;
  const zna=v>1||w>0||traf||v>0&&o===0,po=/^\s*(?:no|s[ií]|claro|nunca)\s*[,.;!]/i.test(t);
  /* „sí” i „no” z dalszym ciągiem: dalszy ciąg musi być o tym samym, chyba że przecinek oddziela go od odpowiedzi */
  if(dawno>1&&!(w>0||v>1||traf))return false;
  if(r==='si'){const m=g.match(TAKN);return m?!!m[1]||zna||v===0&&o===0:zna&&v>0}
  if(r==='no'){if(!NIEN.test(g))return false;return po||v>=0&&o===0&&!z.inny||zna&&v>=0}
  if(v<0)return traf&&v>-2&&!dawno;if(MOZE.test(g))return true;
  if(r==='n'){const ob=z.tr.filter(x=>!Q.w.some(y=>rdzen(x,y))&&!(/^(?:kilos?|gramos)$/.test(x)&&/ pesa/.test(Q.g)||/^(?:hora|horas|manana|tarde|minutos?|media|punto|cuarto|madrugada)$/.test(x)&&/ hora|lejos|tiempo/.test(Q.g)||/^(?:kilometros?|metros|km|semanas?|mes|meses|anos|tren|avion|coche|barco)$/.test(x)&&/lejos|tiempo|anos/.test(Q.g)));return ob.length===0||zna}
  if(r==='kolor'){const k=z.tr.filter(x=>!KOLORKI.test(x)&&!Q.w.some(y=>rdzen(x,y)));return k.length===0||w>0}
  if(r==='re')return zna||v>0&&o===0||!v&&!(z.inny&&n>4)&&n<9&&!OGOLNE_NIE.test(g);
  if(z.inny&&!zna&&v<1&&!(r==='raw'&&/ (?:es|son|se llama|seria|se dice|decimos) /.test(g_))||dawno&&!zna)return false;if(otw)return n<5&&!z.inny&&!v;if(r==='rzecz'||r==='raw')return n<9;
  return Q.typ==='co'?zna||!v&&n<8||v===1&&/^(?:soy|es|son|era|esta|estan|quer\w+|hago|hace)\b/.test(g)&&n<8:zna}
const OGOLNE_NIE=/^(?:no )?(?:tengo|hay) /;

/* ---------- pytania, które mają własną podpowiedź ----------
   «¿Tienes hora?», «¿Has visto a Pedro?», «¿Ha traído algo el barco?», zagadki o wsi i słowa, które wracają: 2 – to jest odpowiedź, 1 – ktoś próbował,
   ale nie wyszło (wtedy wolno podpowiedzieć), 0 – mowa o czymś innym i mieszkaniec najpierw odpowiada na tamto. „Nie” i „nie wiem” sprawdza esRespuesta. */
const O_INNYM=/ (?:me(?! (?:parece|han dicho|ha dicho|dicen|sale|suena))|te|mi|mis|tu|tus|nos|tengo|tenemos|tuve|quiero|soy|somos|estoy|estamos|voy|vamos|vengo|vivo|vivimos|trabajo|hablo|aprendo|estudio|leo|duermo|prefiero|necesito|busco|odio|puedo|podemos|he(?! (?:visto|oido|mirado|contado))|hemos(?! visto)|hace(?! (?:un|poco|mucho|rato|nada)))(?= )|^ (?:(?:yo|hoy|no|nunca|siempre|casi|jamas|ya) )*como /,
 HORA_W=zbior('son es a era seran sera debe deben ser sobre hacia casi ya la las y menos media cuarto en punto de tarde manana noche madrugada mediodia medianoche hora horas creo que pues si claro ah eh uy bueno mas o minutos ahora mismo aqui el reloj dice marca pone segun aproximadamente unas pasadas gracias'),
 O_PORZE=zbior('tarde temprano pronto noche dia hora manana son campana campanas'),OKOLO=zbior('muy un poco demasiado comer cenar dormir todavia no se'),
 O_LUDZIACH=new RegExp(`(?<= )${WHO}(?= )`,'g'),
 GDZIE_W=/^ (?:(?:si|pues|creo que|me parece que|ah|bueno|claro|ya|hoy|ayer|ahora|antes|quizas?|a lo mejor|tal vez|hace (?:un|poco|mucho)(?: rato)?) )*(?:(?:lo|la|le) )?(?:he visto|vi|vimos|hemos visto|esta|estaba|anda|andaba|sigue|se ha ido|ha ido|fue|iba|va|se fue|se iba|trabaja|pasea|paseaba|en|por|junto|al|a|cerca|detras|delante|debajo|encima|enfrente|dentro|fuera|hacia|con|donde|abajo|arriba|alli|ahi|aqui|alla) /,
 PYTA_O=/^ (?:y |pero )?(?:(?:a|de|en|por|con) )?(?:que|quien|quienes|cuando|como|cual|cuales|cuanto|cuantos|cuantas|cuanta|adonde|donde (?:esta|estan|vive|viven|hay|queda|puedo|es|vas|vais)) /,
 CZYNNE=/ (?:es|son|hay|tiene|tienen|tienes|vende|venden|trae|traen|traia|trajo|habia|lleva|llevan|ha|han|he|vi|esta|estan|estaba|quiere|viene|vienen|parece|hace|hacen) /;
export function celuje(typ,t){const a=akt(t);let g=` ${goly(t)} `;if(typ!=='szuka'&&/[¿?]/.test(t)||PYTA_O.test(g)||/^ (?:(?:si|no|muy|tan|estoy) )*(?:bien|mal|regular)(?: gracias)? $/.test(g)||/^(?:despedida|tono|saludo|gracias|cortesia|nombre|estado|peticion)$/.test(a))return 0;
  if(typ==='hora'){g=g.replace(/ (?:yo )?tengo (?=las? )/,' ')}if(typ==='szuka')g=g.replace(' en mi casa ',' en casa ');if(O_INNYM.test(g))return 0;
  const w=g.trim().split(' '),n=w.length,bez=x=>x.replace(O_LUDZIACH,'').trim().split(/\s+/).filter(Boolean);
  if(typ==='hora'){const l=bez(g),ma=x=>LICZBY.test(x)||/^medi(?:odia|anoche)$/.test(x),obce=l.filter(x=>!ma(x)&&!HORA_W.has(x));if(l.some(ma))return!obce.length||/ (?:son|es|a|sobre|hacia) (?:casi |ya |como )?las? (?:\d|un|dos|tres|cua|cin|sei|sie|och|nue|die|onc|doc)/.test(g)?2:0;return l.some(x=>O_PORZE.has(x))&&!obce.some(x=>!O_PORZE.has(x)&&!OKOLO.has(x))?1:0}
  if(typ==='szuka')return GDZIE_W.test(g)||/^ (?:si|claro|creo que si) /.test(g)&&n<6||n<4&&!CZYNNE.test(g)?2:0;
  if(typ==='barco')return/ (?:gente|personas?|pueblo|plaza|casas?) /.test(g)?0:/ (?:ha|han|trae|traen|traia|trajo|hay|habia|lleva|viene|vienen|esta|estaba|vi|visto|cajas?|cosas|carga|madera|sacos?|nada|vaci[oa]|llen[oa]) /.test(g)||n<5&&!CZYNNE.test(g)?2:0;
  if(typ==='puesto')return/ (?:tiene|tienen|vende|venden|hay|trae|ha|habia|vi|visto) /.test(g)||n<6&&!CZYNNE.test(g)?2:0;
  /* zagadka o wsi i słowo, które wraca: krótka nazwa albo „es…”, „se llama…”, „está cortando…” */
  return n<4&&!/ (?:hay|tiene|hace) /.test(g)||/^ (?:(?:pues|si|no|creo que|me parece que|a lo mejor|sera) )*(?:es|son|sera|hay|tiene|se llama|se llaman|se dice|la palabra|estas?|estan|un|una|unos|unas|el|la|los|las) /.test(g)&&n<8&&!/ (?:es|son|esta|estan) (?:muy|tan|mas) /.test(g)||/ \w+ndo(?:se|lo|la|los|las)? /.test(g)&&n<8?2:0}
/* powtórka z lekcji (repaso.js) bierze prawie każde zdanie, byle nie mówiło wyraźnie o czymś innym */
export function zInnejBajki(q,t){const z=zwiazek(q,t),g=` ${goly(t)} `;return!z.w&&z.v<1&&(z.v<0||/ (?:me|nos) (?:gustan?|encantan?|duelen?|dan?) /.test(g)||/^(?:despedida|tono|saludo|peticion)$/.test(akt(t)))}

/* ---------- kilka myśli w jednym zdaniu ----------
   „Hola, soy Ola, ¿dónde está Paco?” to powitanie, imię i pytanie. Kropki i pytajniki pomagają, ale nie muszą być.
   Tnie się tylko tam, gdzie nie ma wątpliwości: powitanie i grzeczności z przodu, „¿y tú?” na końcu, pytanie po pełnym zdaniu. */
const PRZOD=new RegExp(`^(?:(?:hola|buenos dias|buenas tardes|buenas noches|buenas(?! noches| tardes)|perdona|perdon|disculpa|oye|(?:muy )?bien(?! hecho| adivinado)|(?:muchas )?gracias(?! por )|mucho gusto|encantad[oa])(?: ${WHO})?|(?:me llamo|mi nombre es) \\S+|soy (?!de |la |el |un |una |muy |tu |yo |mi )\\S+(?= (?:y )?(?:a |de |en |por )?(?:que|quien|donde|adonde|cuando|como|cuanto\\w*|cual|puedo|quiero|busco|tu$|usted$)))(?= )`),
 TYL=/(?<! ella| el| yo| ellos) (?:y (?:tu|usted|a ti|a usted|vosotros))$/,
 W_SRODKU=/ (?=(?:(?:a|de|en|por|para|con) )?(?:donde|adonde|cuanto|cuanta|cuantos|cuantas|quien|quienes|cual|por que|a que hora|que tal|que hora|que tiempo|como (?:estas|te|se|llego)|cuando (?:es|sale|llega|abre)) \S)/g,
 WISI=/(?: |^)(?:se|sab\w+|supe|dime|dice|dices|digo|dijo|dec\w+|cont\w+|cuent\w+|pregunt\w+|entend\w+|entiend\w+|explic\w+|ense\w+|olvid\w+|recuerd\w+|acuerd\w+|creo|pienso|imagin\w+|averigu\w+|importa|depende|igual|ve[or]|mira|a|de|en|por|para|con|y|o|ni|lo|la|el|los|las|mas|menos|tan|no|gusta|es|esta|parece|tengo|hay|habia|pero|donde|cuando|como|que|si|algo|nada)$/;
const SAM_KTOS=new RegExp(`^${WHO}$`);
export function czesci(t){const wy=[];for(const zd of t.match(/[^.!?…]+[.!?…]*/g)||[]){const m=[...zd.matchAll(/[\p{L}\p{N}]+/gu)].map(x=>({p:x.index,w:goly(x[0]).replace(/ /g,'')}));if(!m.length)continue;
    const g=(a,b)=>m.slice(a,b).map(x=>x.w).join(' '),ile=s=>s.trim().split(' ').length,c=[];let a=0,b=m.length,x;
    while((x=g(a,b).match(PRZOD))&&!SAM_KTOS.test(g(a+ile(x[0]),b))){a+=ile(x[0]);c.push(a)}
    const y=g(a,b).match(TYL);if(y)b-=ile(y[0]);
    const s=' '+g(a,b)+' ';W_SRODKU.lastIndex=0;while((x=W_SRODKU.exec(s))){const przed=s.slice(0,x.index).trim();const q=zd.slice(m[a+ile(przed)].p);if(ile(przed)>1&&!/^(?:\p{L}+ )?(?:donde|adonde|cuando|como|quien|quienes|cual)\s/iu.test(q)&&!WISI.test(przed)&&!PYTAM.test(przed+' ')){c.push(a+ile(przed));break}}
    if(y)c.push(b);let od=0;for(const d of [...c,m.length]){if(d<=od)continue;const z=i=>{let p=m[i].p;while(p&&/[¿¡]/.test(zd[p-1]))p--;return p};wy.push(zd.slice(od?z(od):0,d<m.length?z(d):zd.length).replace(/[\s,;:]+$/,'').replace(/^[\s,;:]+/,''));od=d}}
  return wy.filter(x=>goly(x))}
const YTU=/^(?:y )?(?:tu|usted|a ti|a usted|vosotros)$/;
/* co z tego jest najważniejsze → {t: zdanie, na które się odpowiada, przed: zdania przed nim, imie, saludo, estado, ytu} albo null, gdy to jedna myśl */
/* zmęczenie i radość nie zagłuszają pytania: «estoy cansada, ¿dónde hay agua?» */
const LEKKO=/^(?:cansancio|alegria)$/,WAGA={tono:9,despedida:8,pregunta:7,peticion:7,frase:6,nombre:5,estado:4,cortesia:3,gracias:2,saludo:1};
const imieZ=t=>t.match(/(?:me llamo|mi nombre es|soy)\s+(\p{L}+)/iu)?.[1]||'';
export function rozbierz(t,tono=null){const c=czesci(t),a=c.map(x=>YTU.test(goly(x))?'ytu':akt(x,tono)),im=a.indexOf('nombre'),imie=im<0?'':imieZ(c[im]);
  if(c.length<2)return imie&&/^(?:hola |yo )*soy /.test(goly(t))?{t:`Me llamo ${imie}.`,przed:[],imie:'',ytu:false}:null;
  const ytu=a.at(-1)==='ytu',r=a.map((x,i)=>[x==='tono'&&LEKKO.test(tono?.(c[i])||(ZMECZ.test(` ${goly(c[i])} `)?'cansancio':''))?6.5:WAGA[x]||0,i]).filter(([w])=>w).sort((p,q)=>q[0]-p[0]||q[1]-p[1])[0];if(!r||new Set(a).size===1)return null;
  /* „me llamo Ola, ¿y tú?” mieszkaniec rozumie w całości */if(ytu&&a[r[1]]==='nombre')return{t:`Me llamo ${imie}, ¿y tú?`,przed:[],imie:'',ytu:false};
  const i=r[1],g=ytu&&r[0]<7;return{t:g?c.at(-1):a[i]==='nombre'?`Me llamo ${imie}.`:c[i],przed:g?c.slice(0,-1):c.slice(0,i),imie:a[i]==='nombre'?'':imie,saludo:a.includes('saludo')&&a[i]!=='saludo',estado:a.includes('estado')||/^(?:muy )?bien$/.test(goly(c[0])),ytu:g}}
/* „me gusta el queso, ¿y a ti?” → «¿Te gusta el queso?»: to samo zdanie skierowane do mieszkańca; '' gdy się nie da */
const NA_TY={tengo:'tienes',vivo:'vives',trabajo:'trabajas',quiero:'quieres',como:'comes',bebo:'bebes',hablo:'hablas',voy:'vas',hago:'haces',leo:'lees',escribo:'escribes',duermo:'duermes',prefiero:'prefieres',juego:'juegas',cocino:'cocinas',canto:'cantas',bailo:'bailas',nado:'nadas',pinto:'pintas',toco:'tocas',veo:'ves',busco:'buscas',conozco:'conoces',necesito:'necesitas',estudio:'estudias',aprendo:'aprendes',soy:'eres',estoy:'estás'};
export function naTy(t){const g=` ${goly(t)} `;
  if(/ (?:estoy|me siento|me encuentro) | (?:muy |todo )?bien | mas o menos | regular | tengo (?:mucha |mucho |un poco de )?(?:hambre|sed|sueno|frio|calor|prisa) /.test(g)&&!/ (?:estoy|vivo) (?:en|aqui|con) /.test(g))return'¿Cómo estás?';
  if(/ (?:soy|vengo) (?:de|polac[oa]|espanol[a]?|aleman[a]?|frances[a]?|ingles[a]?) /.test(g))return'¿De dónde eres?';if(/ tengo (?:\S+ )(?:y \S+ )?anos /.test(g))return'¿Cuántos años tienes?';if(/ me llamo | mi nombre /.test(g))return'¿Cómo te llamas?';
  if(/ vivo (?:en|cerca|lejos|con|aqui) /.test(g))return'¿Dónde vives?';if(/ trabajo | soy (?:medic|profesor|estudiant|enfermer|cociner|maestr|program|camarer|vendedor|abogad|conductor|pintor|music|actor|actriz|ingenier)/.test(g))return'¿En qué trabajas?';
  const m=t.trim().replace(/[.!¡¿?,]+/g,'').match(/^(?:(?:a mí|a mi|yo|pues|bueno|sí|si|no)\s+)*(?:(?:también|tambien|siempre|nunca|ya|todavía)\s+)?(me\s+)?(\p{L}+)(?:\s+(.*))?$/iu);if(!m)return'';const v=goly(m[2]),r=(m[3]||'').replace(/^(?:mucho|muchísimo|bastante)\s+/i,'').replace(/(?<=^|\s)mis?(?=\s)/giu,x=>x.length>2?'tus':'tu').replace(/^(?:dos|tres|cuatro|cinco|seis|siete|muchos|muchas)\s+/i,'').trim();
  if(m[1])return/^(?:gust|encant)an?$/.test(v)&&r?`¿Te gusta${/n$/.test(v)?'n':''} ${r}?`:'';return NA_TY[v]&&(r||v!=='soy')?`¿${NA_TY[v][0].toUpperCase()+NA_TY[v].slice(1)}${r?' '+r:''}?`:''}
/* co mieszkaniec rozumie z tego, co padło → {t, ytu, imie, saludo, estado}; samo „¿y tú?” po zdaniu o sobie staje się pełnym pytaniem */
export function zrozum(t,tono=null){const r=rozbierz(t,tono);if(!r)return null;const p=r.ytu?r.przed.map(naTy).filter(Boolean).pop()||'':'';return{...r,t:p||r.t,sam:!p||p==='¿Cómo estás?',pelne:!!p}}
/* akt całego zdania, ale nastrój tylko wtedy, gdy to na niego mieszkaniec ma odpowiedzieć */
export const nastroj=(t,tono)=>{const a=akt(t,tono),c=a!=='despedida'&&zrozum(t,tono);return!c?a:akt(c.t,tono)==='tono'?'tono':a==='tono'?'frase':a};

/* ---------- nić: o kim i o czym była mowa ----------
   „¿Cuántos años tiene?” po rozmowie o Pedrze znaczy «¿Cuántos años tiene Pedro?», a „¿Y el vino?” po serze – «¿Te gusta el vino?».
   Jeden wpis na rozmówcę, tylko w pamięci: os – o kim, rz – o czym (tak, jak padło), r – rodzaj pytania, wz – pytanie z miejscem „%” na rzecz. */
const KREWNI='(?:herman|hij|abuel|ti|prim|sobrin|niet|novi|amig|cuñad|suegr)[oa]s?|madre|padres?|mama|papa|mujer|marido|familia|perr[oa]|gat[oa]|cas[ae]s?|trabajo|barc[oa]|nombre';
const RODZAJ=[['vive',/ donde (?:te )?(?:viv\w+|duerm\w+|esta tu casa|esta su casa) | vivo (?:en|con|cerca) /],['edad',/ cuantos anos | que edad | (?:su|tu) edad | tengo (?:\w+ )(?:y \w+ )?anos /],['trabajo',/ (?:en|de) que (?:trabaj\w+|viv\w+) | a que (?:se|te) dedica\w* | (?:cual|como) es (?:su|tu) trabajo | que hace(?:s)?(?: (?:aqui|todo el dia|en el pueblo))?(?= $)| trabajo (?:de|en|como) /],
 ['origen',/ de donde (?:eres|es|vienes|viene) /],['estado',/ (?:como|que tal) (?:esta|estas)(?= | $)| que tal (?:\w+ )?$/],['gusta',/ (?:te|me|le) (?:gustan?|encantan?) | prefiere\w* /],['cuesta',/ cuanto (?:cuestan?|valen?|es|son) /],
 ['dice',/ como se (?:dice|escribe|pronuncia) | que (?:significa|quiere decir) /],['tiempo',/ (?:que tiempo|va a llover|hace (?:buen|mal|calor|frio|sol)) /],['dia',/ que (?:haces|hiciste|has hecho|vas a hacer|hacias|haras|cenas|comes|comiste|cenaste) /],['donde',/ (?:donde|adonde) | como (?:llego|voy|se va|puedo ir) | busco | has visto | buscas /],
 ['tiene',/ (?:tienes|teneis|tengo|vendes|hay|me das|me vendes|quiero|quieres|necesito|puedo comprar) /],['que',/ que (?:es|son) | para que sirven? /],['quien',/ (?:quien|como) es | conoces | que (?:piensas|opinas) | te cae | hablame | es (?:muy )?(?:simpatic|amabl|buen|list|divertid)\w+ /]];
const CZAS_=/ (?:hoy|ayer|manana|ahora|esta (?:noche|tarde|manana)|el (?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)) /,
 PRZYM='simpatic[oa]|amable|buen[oa]|mal[oa]|list[oa]|divertid[oa]|guap[oa]|alt[oa]|baj[oa]|joven|viej[oa]|mayor|serio|seria|timid[oa]|famos[oa]|ric[oa]|pobre|feliz|rar[oa]|tont[oa]|de aqui|del pueblo|casad[oa]|solter[oa]|viud[oa]';
/* zdania, w których brakuje osoby: wzór → to samo z osobą (N), „al” i „del” robi się samo */
const BRAK=[[/^donde (?:esta|anda)(?: ahora| hoy)?$/,'¿Dónde está N?','donde'],[/^donde vive(?: ahora)?$/,'¿Dónde vive N?','vive'],[/^(?:cuantos anos|que edad) tiene$/,'¿Cuántos años tiene N?','edad'],[/^(?:en que trabaja|de que trabaja|a que se dedica|cual es su trabajo|que trabajo tiene)$/,'¿En qué trabaja N?','trabajo'],
 [/^que hace(?: (?:ahora|aqui|hoy|todo el dia))?$/,'¿Qué hace N?','trabajo'],[/^de donde (?:es|viene)$/,'¿De dónde es N?','origen'],[/^quien es$/,'¿Quién es N?','quien'],[/^como es$/,'¿Cómo es N?','quien'],[/^como esta(?: hoy)?$/,'¿Cómo está N?','estado'],[/^(?:(?:lo|la|le) )?conoces(?: bien)?$/,'¿Conoces a N?','quien'],
 [/^(?:(?:lo|la|le) )?has visto(?: hoy)?$/,'¿Has visto a N?','donde'],[/^te cae bien$/,'¿Te cae bien N?','quien'],[/^(?:sois amig[oa]s|es (?:tu )?amig[oa](?: tuy[oa])?)$/,'¿N es tu amigo?','quien'],[/^que (?:piensas|opinas)(?: de (?:el|ella))?$/,'¿Qué piensas de N?','quien'],[/^(?:lo|la) (?:busco|estoy buscando)$/,'Busco a N.','donde']];
export function stworzHilo({osoba,LUDZIE,ONA=new Set(),teraz=()=>0,tono=null}){const M={},/* o jakim zwierzęciu mowa */B={};
  const bicho=(id,zd,es='',os=null)=>{const b=bichoZ(goly(zd),os&&!bichoZ(goly(zd))?'':goly(es));if(b)B[id]={...b,od:0,nw:B[id]?.nw||0,t:teraz()};else if(os)delete B[id];else if(B[id])B[id].od++};
  const im=os=>LUDZIE[os].i.replace(/^El /,'el ').replace(/^Tía /,'tía '),wst=(wz,os)=>{const s=wz.replace(/\bN\b/,im(os)).replace(/ a el /g,' al ').replace(/ de el /g,' del ');return s.replace(/^([¿]?)(\p{L})/u,(q,a,b)=>a+b.toUpperCase())};
  /* „la luz” i „una rosa” to rzeczy, a nie osoby */
  const kto=t=>{const o=osoba(t);if(!o||!LUDZIE[o])return null;return(o==='luz'||o==='rosa')&&!/ (?:tia|maga) /.test(` ${goly(t)} `)&&new RegExp(` (?:la|una|hay|mi|con|sin|color|las|de la) ${o}s? `).test(` ${goly(t)} `)?null:o};
  /* pytania o rozmówcę, które da się zadać o kimś innym: „¿estás casado?”, „¿cómo eres?” */
  const DO_NIEGO=[['hijos',/ tiene hij[oa]s?$/],['pareja',/ esta casad[oa]$|^(?:y )?(?:tu )?(?:estas|eres|esta usted) (?:casad|solter)[oa](?: |$)|^(?:tu )?tienes (?:novi[oa]|pareja|marido|mujer)(?: |$)/],['como',/^(?:y )?como (?:eres(?: tu)?|es (?!(?:su|tu|el|la) )\S+(?: \S+)?)$/]];
  const rodz=g=>DO_NIEGO.find(r=>r[1].test(g))?.[0]||RODZAJ.find(r=>r[1].test(` ${g} `))?.[0]||null;
  const stan=id=>{const m=M[id];if(m&&(m.n>3||teraz()-m.t>3||teraz()<m.t))delete M[id];return M[id]||null};
  /* rzecz w pytaniu i samo pytanie z dziurą na inną rzecz */
  function rzecz(t,r){const s=t.replace(/[¿?¡!.,;]+/g,' ').replace(/\s+/g,' ').trim(),B={gusta:/^(?:(?:y|pues|sí|no) )*(?:a (?:mí|ti) )?(?:también |no )?(?:me|te) ((?:gust|encant)\p{L}+)(?: mucho| muchísimo)? (.+)$/iu,tiene:/^(?:.*? )?(tienes|tenéis|vendes|hay|me das|me vendes|tengo|quiero|quieres|necesito|puedo comprar) (.+)$/iu,cuesta:/^cu[aá]nto (cuestan?|valen?|es|son) (.+)$/iu,donde:/^.*?d[oó]nde (está|están|esta|estan|hay|queda) (.+)$/iu,que:/^qu[eé] (es|son) (.+)$/iu,dice:/^(.*?(?:se (?:dice|escribe|pronuncia)|significa|quiere decir)) (.+?)( en español)?$/iu}[r];
    const m=B&&s.match(B);return m?{rz:m[2].replace(/ por favor$/i,''),cz:m[1].toLowerCase(),og:m[3]||''}:null}
  const mn=x=>/^(?:los|las|unos|unas) /i.test(x)||!/^(?:el|la|un|una) /i.test(x)&&/[aeiou]s$/i.test(x.split(' ')[0]);
  function oRzecz(m,x){const l=mn(x);switch(m.r){case'gusta':return`¿Te gusta${l?'n':''} ${/^(?:el|la|los|las) |(?:[aei]r)$/i.test(x)?x:(l?(/as$/i.test(x)?'las ':'los '):'')+x}?`;case'cuesta':return`¿Cuánto cuesta${l?'n':''} ${x}?`;case'donde':return`¿Dónde está${l?'n':''} ${x}?`;case'que':return`¿Qué ${l?'son':'es'} ${x}?`;case'cuando':return`¿Cuándo ${l?'son':'es'} ${x}?`;
    case'tiene':{const c=/^(?:hay|vendes|tienes|tenéis|me das|me vendes)$/.test(m.cz)?m.cz:'tienes',y=/^(?:hay|tienes|tenéis|vendes)$/.test(c)?x.replace(/^(?:el|la|los|las) /i,''):x;return`¿${c[0].toUpperCase()+c.slice(1)} ${y}?`}case'dice':return`¿${m.cz[0].toUpperCase()+m.cz.slice(1)} ${x.replace(/^(?:el|la|los|las) (?=\S+$)/i,'')}${m.og||''}?`}return null}
  const rodzaj=(wz,os)=>ONA.has(os)?wz.replace('casado','casada'):wz;
  const PELNE={vive:'¿Dónde vives?',edad:'¿Cuántos años tienes?',trabajo:'¿En qué trabajas?',origen:'¿De dónde eres?',estado:'¿Cómo estás?',hijos:'¿Tienes hijos?',pareja:'¿Estás casado?',como:'¿Cómo eres?'},
   O_KIMS={donde:'¿Dónde está N?',vive:'¿Dónde vive N?',edad:'¿Cuántos años tiene N?',trabajo:'¿En qué trabaja N?',origen:'¿De dónde es N?',estado:'¿Cómo está N?',quien:'¿Quién es N?',dia:'¿Qué hace N?',hijos:'¿N tiene hijos?',pareja:'¿N está casado?',como:'¿Cómo es N?'};
  /* → {t: pełne zdanie}, {pyta: '¿Quién?'}, gdy nie wiadomo, o kogo chodzi, albo null, gdy zdanie jest całe samo w sobie */
  function rozwin(id,t){const g0=goly(t),g=g0.replace(/^(?:(?:y|pero|oye|entonces|pues|perdona|ah|vale) )+(?=\S)/,''),y=/^(?:(?:pero|oye|vale|ah|bien) )*y /.test(g0),m=stan(id);if(!g||g0.split(' ').length>9)return null;
    /* „¿cómo se llaman?”, „¿muerde?” po rozmowie o zwierzętach albo o lalce (hilo-bichos.js) */const z=B[id];if(z&&!m?.pyta){if(z.od>3||Math.abs(teraz()-z.t)>3)delete B[id];else{const w=oBichu(g,z,id,z.nw||0);if(w){if(w.nw)z.nw=(z.nw||0)+1;return w}}}
    /* mieszkaniec przed chwilą zapytał «¿Quién?» */
    if(m?.pyta){const w=m.pyta;delete m.pyta;const o=kto(t);if(o&&g.split(' ').length<5)return{t:wst(w,o)};if(/^(?:a |de )?(?:tu|usted|ti)$/.test(g)&&PELNE[m.r])return{t:PELNE[m.r]}}
    /* „¿y…?” */
    if(y){const o=kto(t),s=t.replace(/[¿?¡!.,;]+/g,' ').replace(/\s+/g,' ').trim().replace(/^(?:(?:pero|oye|vale|ah|bien) )*y /i,'');
      if(/^(?:tu|usted|a ti|a usted)$/.test(g)){if(!m)return null;if(m.ja){const p=naTy(m.ja);return p?{t:p}:null}if(m.r==='gusta'&&m.rz&&(m.os||m.prz))return{t:oRzecz(m,m.rz)};return(m.os||m.prz)&&PELNE[m.r]?{t:rodzaj(PELNE[m.r],id)}:null}
      if(CZAS_.test(` ${g} `)&&g.split(' ').length<4)return m?.r==='tiempo'?{t:`¿Qué tiempo ${/hoy|ahora/.test(g)?'hace':'va a hacer'} ${s}?`}:m?.r==='dia'&&/^(?:manana|ayer|hoy|ahora)$/.test(g)?{t:{manana:'¿Qué vas a hacer mañana?',ayer:'¿Qué hiciste ayer?',hoy:'¿Qué haces hoy?',ahora:'¿Qué haces ahora?'}[g]}:null;
      if(o&&g.split(' ').length<5&&!/ (?:el|la|su|tu) \w+ de /.test(` ${g} `)&&akt(s)!=='pregunta')return m&&O_KIMS[m.r]?{t:wst(rodzaj(O_KIMS[m.r],o),o)}:m?.r==='tiene'&&m.cz==='tienes'&&/^(?:un |una )?(?:hij|herman|sobrin|niet|familia|perr|gat|novi|amig)/i.test(m.rz)?{t:wst(`¿N tiene ${m.rz}?`,o)}:m?.r==='gusta'&&m.rz?{t:wst(`¿A N le gusta${mn(m.rz)?'n':''} ${m.rz}?`,o)}:{t:wst(O_KIMS.quien,o)};
      const k=g.match(new RegExp(`^(su|sus|tu|tus) (${KREWNI.replace('ñ','n')})$`));if(k){if(k[1][0]==='t')return m&&/^(?:donde|edad|trabajo|vive|estado)$/.test(m.r)&&!/^(?:cas|trab|nombr)/.test(k[2])?{t:O_KIMS[m.r].replace('N',s)}:null;return m?.os?{t:`¿${/^(?:cas|trab|barc|nombr)/.test(k[2])?'Cómo':'Quién'} ${/s$/.test(k[1])?'son':'es'} ${czyje(s,m.os)}?`}:{pyta:'¿Quién?',wz:`¿Quién es ${czyje(s,null)}?`,r:'quien'}}
      if(m&&g.split(' ').length<5&&akt(s)==='frase'&&/^(?:a |de |con )?(?:(?:el|la|los|las|un|una|unos|unas) )?\S+(?: \S+)?$/.test(g)&&!/^(?:que|por que|entonces|luego|despues|mas|nada|ya|si|no|eso|esto|(?:el|ella)$)(?: |$)/.test(g)){const p=oRzecz(m,s.replace(/^(?:a|de|con) /i,''));return p?{t:p,rz:s}:null}
      if(!/^(?:el|ella)$/.test(g)&&!BRAK.some(b=>b[0].test(g)))return null}
    /* ktoś pyta o osobę, której nie nazywa */
    const pod=g.replace(/ (?:el|ella)$/,(x,i)=>/ (?:a|de|con|para|por|sobre)$/.test(g.slice(0,i))?x:''),b=BRAK.find(b=>b[0].test(pod)||b[0].test(g)),on=/ (?:el|ella)$/.exec(g)?.[0].trim(),zgoda=!m?.os||!on||(on==='ella')===ONA.has(m.os);
    if(b){if(m?.os&&m.os!==id&&zgoda)return{t:wst(b[1],m.os)};if(m?.kr&&/^(?:edad|donde|vive|trabajo|estado)$/.test(b[2]))return{t:b[1].replace('N',m.kr)};if(b[2]==='donde'&&m?.rz&&/^(?:el|la|los|las) /i.test(m.rz))return{t:`¿Dónde está${mn(m.rz)?'n':''} ${m.rz}?`};
      return/^(?:donde|edad|vive|origen)$/.test(b[2])&&!/^(?:quien|como)/.test(pod)||/^(?:lo|la|en que|a que)/.test(pod)?{pyta:'¿Quién?',wz:b[1],r:b[2]}:null}
    if(m?.os&&m.os!==id){const q=new RegExp(`^(?:no )?(es|esta) (?:muy |un poco )?(${PRZYM})$`).exec(g);if(q)return{t:`${t.replace(/[¿?.!]+/g,'').replace(/^y /i,'').trim().replace(/^(\p{L})/u,x=>'¿'+x.toUpperCase())} ${im(m.os)}?`};
      if(/^tiene (?:\S+ )?(?:hij[oa]s?|herman[oa]s?|familia|marido|mujer|novi[oa]|perr[oa]|gat[oa]|amig[oa]s|sobrin[oa]s|niet[oa]s)$/.test(g))return{t:`¿${t.replace(/[¿?.!]+/g,'').replace(/^y /i,'').trim().replace(/^(\p{L})/u,x=>x.toUpperCase())} ${im(m.os)}?`};
      if(/(?:^| )(?:a|de|con|para|por|sobre) (?:el|ella)$/.test(g)&&zgoda)return{t:t.replace(/(\s)(?:él|el|ella)([\s?.!]*)$/iu,(q,a,z)=>a+im(m.os)+z).replace(/ a el /g,' al ').replace(/ de el /g,' del ')};
      const s=t.match(new RegExp(`(?:^|[\\s¿])(sus?\\s+(?:${KREWNI.replace('ñ','[ñn]').replace('mama','mam[aá]').replace('papa','pap[aá]')}))(?=$|[\\s?.!,])`,'iu'));if(s&&akt(t)==='pregunta')return{t:t.replace(s[1],czyje(s[1],m.os))}}
    else if(!m?.os&&/^quien es su /.test(g))return{pyta:'¿Quién?',wz:`¿Quién es ${czyje(t.replace(/^.*?(?=su\s)/i,'').replace(/[?.!]+$/,''),null)}?`,r:'quien'};
    /* „¿te gusta?” po tym, jak mieszkaniec mówił o rzeczy */
    if(/^(?:a ti )?te gusta$/.test(g)&&m?.rz&&/^(?:el|la|los|las) /i.test(m.rz))return{t:oRzecz({r:'gusta'},m.rz)};return null}
  /* „su hermana” → «la hermana de Nico» */
  function czyje(s,os){const [a,...l]=s.trim().split(/\s+/),x=l.join(' '),q=goly(x),z=/^(?:madre|mama|mujer|familia)$/.test(q)||/as?$/.test(q)&&!/^(?:papa)$/.test(q);return`${/s$/i.test(a)?(z?'las':'los'):z?'la':'el'} ${x} de ${os?im(os):'N'}`.replace(/ de el /,' del ')}
  /* co padło i co mieszkaniec odpowiedział; h: to, co pytania.js wie na pewno ({os, rz, r}) */
  function zapisz(id,zd,es='',h=null){const g=goly(zd),s0=M[id],o=h?.os||kto(zd);bicho(id,zd,es,o);const r=h?.r||rodz(g),q=r&&rzecz(zd,r),a=akt(zd,tono);if(h===null&&!r&&!o&&!/^(?:pregunta|peticion|frase)$/.test(a)){if(s0){s0.n++;s0.od++}return}
    const ja=a!=='pregunta'&&/(?:^| )(?:yo|me|mi|mis|soy|estoy|tengo|vivo|trabajo|quiero|hablo|como|leo|voy)(?: |$)/.test(g)?zd:'',kr=zd.match(new RegExp(`(?:^|[\\s¿])(tus?\\s+(?:(?:herman|hij|abuel|t[ií]|prim|sobrin|niet|novi)[oa]s?|madre|padre|mujer|marido))(?=$|[\\s?.!,])`,'iu'))?.[1]||'';
    /* kogo nazwał mieszkaniec w odpowiedzi, o tym też można pytać dalej, ale tylko gdy pytanie nikogo nie nazwało */
    const z=!o&&es?kto(es):null,stary=!o&&!z&&s0&&s0.od<3?s0.os:null;/* n: ile wypowiedzi bez niczego nowego, od: ile od chwili, gdy padło czyjeś imię */M[id]={os:o||z||(kr?null:stary),od:o||z?0:(s0?.od||0)+1,n:r||o||z?0:(s0?.n||0)+1,rz:h?.rz||q?.rz||(r||o?'':s0?.rz||''),cz:q?.cz||'',og:q?.og||'',r:r||(o?'quien':s0?.r||null),ja,kr:o||z?'':kr,t:teraz()};if(h?.pyta)M[id].pyta=h.pyta}
  return{rozwin,zapisz,stan,/* mieszkaniec sam zaczął o zwierzęciu: «Esta es Pepa. Es mi muñeca.» */zagail(id,es){delete B[id];bicho(id,'',es)},kasuj(id){delete M[id];delete B[id]},/* mieszkaniec dopytuje «¿Quién?» i czeka na imię */pyta(id,w){M[id]={...(M[id]||{os:null,rz:'',cz:'',og:'',ja:'',kr:''}),r:w.r,pyta:w.wz,n:0,od:0,t:teraz()}},/* „Paco, ¿y tú?”: pytanie przechodzi na sąsiada */przejmij(a,b){if(B[a])B[b]={...B[a]};const m=stan(a);if(m)M[b]={...m,ja:'',os:m.os===b?null:m.os,prz:1}}}}
