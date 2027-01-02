/* Nić rozmowy: co osoba grająca właśnie robi (pyta, prosi, żegna się, mówi, że jej smutno), czy mówi o temacie z dymka
   i czy odpowiada na pytanie mieszkańca. Same słowa, bez ekranu i bez stanu gry, więc wszystko sprawdza
   `node narzedzia/hilo-proba.mjs`. Zdanie z mikrofonu nie ma przecinków ani pytajników: nic tutaj na nie nie liczy.
   Nowy wzór dopisuj tu, a zaraz potem puść próbę: pilnuje też zdań, których wzór NIE ma łapać. */
import {brzmi,odl} from './rozumie.js';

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
/* tono: gotowe wzory nastroju z danych rozmowy (zdanie → prawda); bez nich wystarczają te stąd */
export function akt(t,tono=null){const g=goly(t),s=` ${g} `,pyt=/[¿?]/.test(t);if(!g)return'frase';
  if(!pyt&&(DESP.test(g)||DESP_N.test(g)||DESP_.test(s.trimEnd())&&!O_SLOWIE.test(s)))return'despedida';
  if(!pyt&&!PYTAM.test(g)&&(tono?.(t)||!NIE_SMUTNO.test(s)&&SMUTNO.some(r=>r.test(s))))return'tono';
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
const wagi=new Map(),pyt=es=>{let p=wagi.get(es);if(!p){const q=sedno(es),s=slowa(q),g=s.join(' '),sr=slowa((q.match(/¿[^?]*\??/g)||[q]).join(' '));p={s,g,cz:new Set(sr.flatMap(x=>CZAS.has(x)?[CZAS.get(x)]:[])),w:s.filter(x=>!LUZNE.has(x)&&!CZAS.has(x)||DOM.has(x)),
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
 NIEW=/^(?:(?:pues|bueno|uy|mmm|eh|yo) )*(?:no (?:lo )?se|ni idea|no tengo ni idea|no me acuerdo|no (?:te )?(?:lo )?(?:digo|cuento)|no (?:te )?(?:lo )?(?:quiero|voy a) (?:contestar|responder|decir(?:te)?(?:lo)?)|prefiero no decirlo|no l[oa]s? he (?:contado|pensado|mirado|probado|visto)|quien sabe|paso)(?: |$)/,
 O_TYM=/ (?:significa|contado|contaron|dice|dices|dicen|crees|piensas|pasa|paso) /;
/* q: pytanie tak, jak padło; r: co pasuje na liście odpowiedzi ('re' wzór z wyrażeniem wz, 'si', 'no', 'n' liczba, 'kolor', 'rzecz', 'raw' albo
   'x' dowolne zdanie); dawno: ile innych wypowiedzi padło od pytania: po jednej samo „jakieś zdanie” już nie wystarcza, po dwóch nie wystarcza też „sí”; otw: ta reakcja nie zamyka pytania */
export function esRespuesta(q,t,{r='x',wz=null,dawno=0,otw=0}={}){const a=akt(t),z=zwiazek(q,t),{Q,s,v,w,o}=z,g=s.join(' '),n=s.length,g_=` ${g} `;if(!n)return false;
  /* wzór: czy trafia w słowo z treścią i czy oprócz niego nie ma już niczego ważnego */
  let traf=false,cale=false;if(r==='re'&&wz){const m=g_.match(wz);if(m){const od=m.index,d=od+m[0].length;let p=1,poza=0;for(const x of s){const w1=p<d&&p+x.length>od;if(w1&&!LUZNE.has(x)&&!(CZAS.has(x)&&OGOLNE.has(CZAS.get(x))))traf=true;if(!w1&&!LUZNE.has(x)&&!POMOC.has(x))poza++;p+=x.length+1}cale=!poza}}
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
const WAGA={tono:9,despedida:8,pregunta:7,peticion:7,frase:6,nombre:5,estado:4,cortesia:3,gracias:2,saludo:1};
const imieZ=t=>t.match(/(?:me llamo|mi nombre es|soy)\s+(\p{L}+)/iu)?.[1]||'';
export function rozbierz(t,tono=null){const c=czesci(t),a=c.map(x=>YTU.test(goly(x))?'ytu':akt(x,tono)),im=a.indexOf('nombre'),imie=im<0?'':imieZ(c[im]);
  if(c.length<2)return imie&&/^(?:hola |yo )*soy /.test(goly(t))?{t:`Me llamo ${imie}.`,przed:[],imie:'',ytu:false}:null;
  const ytu=a.at(-1)==='ytu',r=a.map((x,i)=>[WAGA[x]||0,i]).filter(([w])=>w).sort((p,q)=>q[0]-p[0]||q[1]-p[1])[0];if(!r||new Set(a).size===1)return null;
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
