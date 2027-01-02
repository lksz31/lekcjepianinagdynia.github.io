/* Co znaczy krótka odpowiedź osoby grającej: „sí” po „¿Tienes hambre?” to „tak, jestem głodny”, a „muy bien” po zwykłym zdaniu to „słucham dalej”.
   Moduł pamięta ostatnie zdanie każdego mieszkańca i rozróżnia:
   – pytanie na „tak” albo „nie”: mieszkaniec powtarza, co zrozumiał, i na to odpowiada (TEMATY, a gdy brak wpisu: echo pytania),
   – pytanie z wyborem («¿Compras o vendes?») i pytanie ze słowem pytającym («¿De dónde vienes?»),
   – zdanie, które niczego nie oczekuje: zgoda albo zdziwienie prowadzi rozmowę dalej, mieszkaniec opowiada kolejną rzecz albo sam pyta.
   Zdania, które są pytaniem albo własną wypowiedzią, zostają dla pytania.js. Nic tu nie zależy od czasu: mieszkaniec czeka, ile trzeba. */
import {WIEDZA} from './pytania.js';import {esRespuesta} from './hilo.js';import {SIGUE} from './rozmowa-dane.js';
const los=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
const bez=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300\u0301\u0308]/g,'').normalize('NFC').replace(/ñ/g,'n'),gole=t=>bez(t).replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ');
const mala=t=>t[0].toLowerCase()+t.slice(1),duza=t=>t[0].toUpperCase()+t.slice(1),kropka=t=>{t=t.trim();return t+(/[.!?…]$/.test(t)?'':'.')};
/* ---------- odpowiedzi osoby grającej ---------- */
const WST='(?:(?:ah|oh|uy|ay|eh|mmm|pues|bueno|hombre|si|no|anda) )*?',KON='(?: (?:gracias|muchas gracias|tia|por favor|senor|senora|amigo|amiga))*$';
const TAKI='(?:si|claro que si|claro|por supuesto|desde luego|vale|venga|exacto|eso es|eso|es verdad|verdad|muchisimo|muchisima|mucho|mucha|bastante|un poquito|un poco|siempre|a veces|creo que si|me parece que si|yo tambien|a mi tambien|muy bien|de acuerdo|con mucho gusto|seguro)',
 NIEI='(?:nunca|jamas|nada|tampoco|todavia no|aun no|ahora no|hoy no|para nada|en absoluto|no|que va|muy poco|poco|casi nunca|casi nada|creo que no|yo no|a mi no|yo tampoco|a mi tampoco|claro que no)';
const TAK=new RegExp(`^${WST}${TAKI}(?: |$)`),NIE=new RegExp(`^${WST}${NIEI}(?: |$)`),
 /* sama zgoda albo samo zaprzeczenie, bez niczego więcej: takiej odpowiedzi nie szuka się wśród tematów */
 SAMO_TN=new RegExp(`^${WST}(?:${TAKI}|${NIEI})(?: (?:${TAKI}|${NIEI}))*${KON}`),
 /* „no muy bien” to nie „nie”, tylko „jak mi jest” */NIE_BIEN=/(?:^| )no (?:(?:estoy|me siento|me encuentro) )?(?:(?:muy|tan|del todo|demasiado) )?(bien|mal)(?: |$)/,samoTN=g=>SAMO_TN.test(g)&&!NIE_BIEN.test(g),
 /* odmowa bez słowa o pytaniu: «no quiero», «ahora no puedo» */ODMOWA=/^(?:(?:no|ahora no|hoy no|lo siento|perdona|pero) )+(?:quiero|puedo|me apetece|tengo (?:tiempo|ganas))(?: ahora| hoy| gracias| lo siento)*$/,ZAPRZ=/^(?:no es (?:verdad|cierto|asi)|(?:yo )?no (?:lo )?creo|no estoy de acuerdo|eso no(?: es (?:verdad|cierto|asi))?)$/,
 NIEWIE=/^(?:(?:pues|bueno|uy|mmm|eh|yo) )*(?:no (?:lo )?se(?! (?:(?:muy )?bien )?(?:(?:que|como|donde|adonde|cuando|cual|a quien|con quien|por donde) )?(?!decir|contestar|responder|explicar)\w*[aei]r(?:me|te|se|lo|la|le|los|las)?(?: |$))|ni idea|no tengo ni idea|no me acuerdo|quien sabe)(?: |$)/;
const SLUCHAM='(?:si|vale|muy bien|esta bien|bien|bueno|claro|ya|ya veo|veo|entiendo|lo entiendo|ya entiendo|ya lo entiendo|comprendo|ya comprendo|de acuerdo|perfecto|estupendo|estupenda|genial|fantastico|maravilloso|que bien|que bonito|que bonita|que rico|que interesante|que curioso|que divertido|que gracioso|que suerte|interesante|que pena|que lastima|lo siento mucho|pobre|pobrecit[oa]|jaja|jajaja|ja ja|ja ja ja|anda|vaya|ah|oh|aja|mmm|ok|okay|me alegro|me alegro mucho|es verdad|tienes razon|exacto|eso es|bravo|buena idea|que cosa)',
 DZIWI='(?:en serio|de verdad|de veras|no me digas|no puede ser|no lo sabia|no me lo creo|increible|imposible|que raro|que extrano)',
 DALEJ='(?:sigue|continua|cuentame mas|cuenta mas|dime mas|mas|y que mas|que mas|y luego|y despues|y entonces|y que paso|te escucho|me interesa|cuentamelo|cuenta|cuentame)';
const LACZ=(...l)=>new RegExp(`^(?:${l.join('|')})(?: (?:${l.join('|')}))*${KON}`),SAMO_SLUCHA=LACZ(SLUCHAM,DZIWI,DALEJ),jestDz=new RegExp(`(?:^| )${DZIWI}(?: |$)`),jestDa=new RegExp(`(?:^| )${DALEJ}(?: |$)`);
/* zgoda na samo „dalej”: gdy na kartce jest tylko jedna rzecz do powiedzenia */
export const slucha=t=>SAMO_SLUCHA.test(gole(t));
const PYTA=/^(?:(?:y|pero|a|de|en|por|para|con|desde|hasta|si|no|vale|bueno|pues|claro) )?(?:que|quien|quienes|donde|adonde|cuando|como|cuanto|cuanta|cuantos|cuantas|cual|cuales) (?!bien|bonit|ric|interes|curios|divert|gracios|suerte|pena|lastima|raro|extran|va$|va |cosa|si$|si |no$|no |se yo)/;
/* ---------- ostatnie zdanie mieszkańca ---------- */
const PYT_=/^(?:(y|pero|a|de|en|por|para|con|desde|hasta|sobre) )?(que|quien|quienes|donde|adonde|cuando|como|cuanto|cuanta|cuantos|cuantas|cual|cuales)(?: |$)/,TAGI=/^(?:verdad|sabes|no|eh|vale|a que si)$/;
export function pytanie(es){const t=(es||'').split('\n')[0].trim(),l=[...t.matchAll(/¿([^¿?]+)\?/g)];if(!l.length)return null;const o=l.at(-1),po=t.slice(o.index+o[0].length).trim();let q=o[1].trim();/* «¿Más pan? ¿O más charla?» to jedno pytanie */if(/^o /i.test(q)&&l.length>1)q=l.at(-2)[1].trim()+' '+mala(q);
  const wyb=/ o (?!no$|nada$)/.test(q);if(po&&!(wyb&&po.length<40))return null;q=q.replace(/,? o (?:no|nada)$/i,'');const g=gole(q).replace(/^(?:(?:y )?(?:tu|a ti)|y (?:en )?(?:\w+ )?\w+|se puede saber) (?=(?:(?:a|de|en|por|para|con) )?(?:que|quien|donde|cuando|como|cuanto|cual)(?: |$))/,'');
  if(TAGI.test(g))return{typ:'tag',q,przed:t.slice(0,o.index).trim()};const w=!/^qué, /i.test(q)&&g.match(PYT_);if(w)return{typ:'co',q,g,meta:/en espanol|que quieres|que buscas|que se te|como dices/.test(g),p:(w[1]?w[1]+' ':'')+w[2]};
  if(wyb){const [a,b]=q.replace(/^.*?, (?=.* o )/,'').split(/ o (?!.* o )/);return{typ:'o',q,a:a.trim(),b:b.trim()}}
  if(/^(?:y )?(?:tu|a ti|usted)$/.test(g))return{typ:'ty',q};return{typ:'tn',q,g}}
/* pierwsza osoba czasownika z pytania: «¿Tienes…?» – „tengo…” */
const JA={tienes:'tengo',quieres:'quiero',has:'he',eres:'soy',vas:'voy',estas:'estoy',sabes:'se',ves:'veo',vienes:'vengo',traes:'traigo',dices:'digo',puedes:'puedo',duermes:'duermo',haces:'hago',oyes:'oigo',conoces:'conozco',recuerdas:'recuerdo',prefieres:'prefiero',sientes:'siento',juegas:'juego',decias:'decia',buscas:'busco'},jaOs=v=>JA[v]||(/(?:as|es)$/.test(v)?v.slice(0,-2)+'o':null);
const ZAIM='(?:me|te|se|nos|lo|la|los|las|le|les)',DRUGA=/^\p{L}+(?:as|es|ás|és|ís|áis|éis|aste|iste)$/u;
/* pytanie zamienione w zdanie: «Tienes hambre», «No tienes hambre»; null, gdy nie wyszłoby poprawnie */
export function echo(q,tak,czas){let t=q.trim().replace(/^(?:y|pero|entonces|oye|qué),? /i,'').replace(/, (?:cariño|por favor|hijo|hija|cielo)$/i,'');if(t.length>46)return null;t=mala(t);let tu='';const m=t.match(/^tú( también)? /);if(m){tu=tak?m[0]:'tú ';t=t.slice(m[0].length)}
  let ya='';const y=t.match(/^(ya|todavía|aún) /);if(y){t=t.slice(y[0].length);ya=y[1]}const nie=/^no /.test(t);if(nie)t=t.slice(3);
  const v=t.match(new RegExp(`^(?:${ZAIM} )*(\\p{L}+)`,'u'));if(!v||!czas(v[1])||/^(?:puedo|puede|puedes|sigo|voy)$/.test(v[1])||/o$/.test(v[1])&&!/^(?:te|se|le) /.test(t))return null;const ty=DRUGA.test(v[1])||/^(?:has|eres|vas|ves|estás)$/.test(v[1]);
  if(/^me /.test(t)&&ty||!ty&&!/(?:^| )te /.test(t))return null;if(tak)return duza(tu+(ya&&ya!=='ya'?ya+' ':ya?'ya ':'')+t);
  t=t.replace(/(^| )algo(?= |$)/,'$1nada').replace(/(^| )alguien(?= |$)/,'$1nadie').replace(/(^| )también(?= |$)/,'$1tampoco');return duza((ya==='ya'?'todavía ':ya?'ya ':'')+tu+'no '+t)}
/* [o czym było pytanie, „tak”, „nie”]; tablica pod nazwą osoby: tylko ona tak mówi */
const TEMATY=[
 [/^(?:todavia |ya )?(?:no )?(?:tienes|teneis) (?:mucha )?hambre/,{rosa:['Tienes hambre. Pues siéntate, que la sopa no espera.'],paco:['Tienes hambre. Has venido al sitio justo.'],'*':['Tienes hambre, claro. Paco tiene pan y Rosa siempre tiene sopa.','Hambre. Eso tiene arreglo: el pan de Paco todavía está caliente.']},{'*':['No tienes hambre. Mejor, así llegas a la cena con ganas.','Vale, sin hambre. Ya vendrá.']}],
 [/(?:has|habeis) (?:comido|desayunado|cenado|merendado)/,{'*':['Ya has comido. Bien, así se habla mejor.']},{rosa:['¿No has comido? Pues de aquí no te vas sin un plato.'],'*':['Todavía no has comido. Ve a ver a Paco, que luego te caes.']}],
 [/^me (?:lo dices|haces una pregunta|preguntas)/,{'*':['Te escucho. No tengo prisa.']},{'*':['Bueno. Hablamos de otra cosa.']}],
 [/(?:^| )crees/,{'*':['Lo crees. Pues ya somos dos.']},{'*':['No lo crees. Haces bien en dudar.']}],
 [/(?:tienes|no tienes) (?:mucha )?sed/,{'*':['Tienes sed. El agua de la fuente está fresca. Bebe.']},{'*':['Sin sed. Pero bebe agua, que hace sol.']}],
 [/(?:tienes|no tienes) (?:mucho )?frio/,{'*':['Tienes frío. Entra un rato donde haya fuego.']},{'*':['No tienes frío. Pues yo sí, fíjate.']}],
 [/(?:tienes|no tienes) (?:mucho )?calor/,{'*':['Tienes calor. Busca la sombra, como hacemos todos.']},{'*':['Sin calor. Espera a las tres de la tarde.']}],
 [/(?:tienes|no tienes) (?:mucho )?sueno|has dormido|estas cansad/,{'*':['Vale. El sueño es media vida.']},{'*':['Pues esta noche, a la cama pronto.']}],
 [/duermes mal/,{'*':['Tú también. Dicen que ayuda contar ovejas. Yo ya las conozco a todas.']},{'*':['Duermes bien. Qué suerte tienes.']}],
 [/(?:tienes|te da) miedo/,{'*':['Tienes miedo. No pasa nada, aquí todos tenemos uno.']},{'*':['Sin miedo. Ya me dirás cómo se hace.']}],
 [/(?:decias|dices|querias|quieres|buscas|necesitas|traes) algo/,{'*':['¿Sí? Dime.','Pues dime, te escucho.']},{'*':['Vale. Aquí estoy si me necesitas.','Nada, entonces. Habrá sido el viento.']}],
 [/has visto/,{'*':['Lo has visto. Pues ya sabes más que yo.']},{'*':['No lo has visto. Bueno, ya aparecerá.']}],
 [/^(?:seguro|de verdad|en serio|si)$/,{'*':['Vale, te creo.','Si tú lo dices, será verdad.']},{'*':['Lo sabía. Se te nota en la cara.','Ya decía yo.']}],
 [/^(?:lo )?hueles?$/,{'*':['Lo hueles. Eso es que tienes buena nariz.']},{'*':['Pues respira despacio. Ya llegará.']}],
 [/^me (?:has traido|traes)/,{'*':['¿Para mí? Déjame ver.']},{'*':['Bueno. Otro día será.']}],
 [/quieres trabajar/,{'*':['Quieres trabajar. Pues mañana temprano, y con las manos limpias. Ya se te ensuciarán.']},{'*':['No quieres trabajar. Al menos lo dices.']}],
 [/^sigue /,{carmen:['Entonces está bien. Si no regaña, me preocupo.'],'*':['Sigue igual. Menos mal.']},{carmen:['¿No? Entonces voy a tener que bajar a verla.'],'*':['Ah, ya no. Todo cambia.']}],
 [/^y la otra$/,{'*':['Vale. Entonces están los dos. Ya respiro.']},{'*':['Pues a buscarla. Siempre es la misma.']}],
 [/luces que cambian/,{'*':['¡Lo sabía! Se lo voy a decir a Trini.']},{'*':['Qué pena. Me lo había imaginado muy bien.']}],
 [/quieres verlo/,{'*':['¡Mira! No, espera… Se ha ido. Corre mucho.']},{'*':['Vale. Pues se lo enseño a otro.']}],
 [/traes trigo/,{'*':['Traes trigo. Pues cuando quieras lo echamos al molino.']},{'*':['Sin trigo. El molino no tiene prisa. El viento, sí.']}],
 [/olvidado algo/,{'*':['Pues búscalo con calma. Las cosas no se van solas.']},{'*':['Mejor. Entonces has venido por mí.']}],
 [/dejado el cambio/,{'*':['Pues aquí no está. Mira bien en el bolsillo.']},{'*':['Bien. Entonces vienes a hablar.']}],
 [/mandado la vaca/,{'*':['Lo sabía. Esa vaca manda más que yo.']},{'*':['Qué raro. Me mira como si supiera algo.']}],
 [/olvidado el sello/,{'*':['Pues sin sello no viaja ni una nube.']},{'*':['Bien. Así da gusto trabajar.']}],
 [/^cojea algo/,{'*':['Dime qué es y lo miro. Casi siempre es una pata.']},{'*':['Qué raro. Siempre cojea algo.']}],
 [/contar los cubiertos/,{'*':['Están todos. Cuéntalos otra vez, si quieres.']},{'*':['¿Ah, no? Pues eso es nuevo.']}],
 [/pensado lo del melon/,{'*':['¡Así me gusta! Los tienes ahí. Elige.']},{'*':['Tú piénsalo. Pero el melón no espera.']}],
 [/^te vienes|^vienes(?: conmigo)?$|echamos una carrera/,{'*':['¡Pues vamos!']},{'*':['Vale. Otro día.']}],
];
const PO_TAK=['Es bueno saberlo.','Lo tendré en cuenta.','Gracias por decírmelo.','Ya me lo parecía.'],PO_NIE=['Vale. No pasa nada.','Bueno, cada uno es como es.','Está bien saberlo.'];
const CO={
 'por que':['Ah, por eso. Ya lo entiendo.','Es una buena razón.'],donde:['Ah, allí. Ya sé dónde dices.','No es mal sitio.'],cuando:['Vale. Me acordaré.','Ah, entonces.'],quien:['Ah, ya sé de quién hablas.','Seguro que es buena gente.'],
 cuanto:['Vale, me lo creo.','Ni mucho ni poco.'],como:['Ya me lo imagino.','Qué curioso.'],que:['Anda. No lo sabía.','Qué interesante.']};
const NIC=['Nada también es una respuesta.','Bueno. Pues aquí estamos.'],NIE_CO=['Bueno. No hace falta que me lo digas.','Vale. Otro día me lo cuentas.'],NIEW=['No pasa nada. Nadie lo sabe todo.','Pues ya somos dos.'];
const STAN=[[/ no (?:\w+ ){0,3}bien /,['Vaya. Quédate un poco. No hace falta hablar.','Lo siento. Mañana será otro día.']],[/ no (?:\w+ ){0,3}mal /,['Bueno. Los días regulares también pasan.','Como todos, entonces.']],[/ (?:bien|genial|estupend[oa]|content[oa]|feliz|perfect[oa]|fenomenal|de maravilla) /,['Me alegro. Se te nota.','Bien. Pues que dure.']],[/ (?:mal|fatal|triste|enferm[oa]|horrible) /,['Vaya. Quédate un poco. No hace falta hablar.','Lo siento. Mañana será otro día.']],[/ (?:regular|asi asi|normal|como siempre|tirando) /,['Bueno. Los días regulares también pasan.','Como todos, entonces.']],[/ (?:cansad[oa]|con sueno|agotad[oa]) /,['Pues siéntate un rato. Nadie te mira.','Descansa. Mañana el pueblo sigue aquí.']]];
/* [„tak, ja też”, „nie”, własna treść] */
const TY={gusto:[['Ah, a ti también. Ya tenemos algo en común.','¿Ves? Ya lo sabía.'],['Ah, a ti no. Cada uno es como es.','Bueno. Así queda más para mí.']],
 no:[['¿A ti sí? Pues te lo regalo todo.','A ti sí. Alguien tenía que ser.'],['A ti tampoco. Nos vamos a entender.','Ni a ti. Menos mal.']],
 miedo:[['Todos tenemos uno. No se lo digo a nadie.','Tú también. Entonces ya no tengo tanto.'],['Qué suerte. Préstame un poco.','¿Nada de nada? No te creo.'],['Gracias por contármelo. Ya pesa menos.','Eso también asusta, sí.']],
 sueno:[['Tú también. A ver si se cumple.','Igual que yo. Pues lo soñamos a medias.'],['Ya llegará. Los sueños tardan.','Bueno. No corre prisa.'],['Ojalá se cumpla.','Es un buen sueño. Guárdalo bien.']],
 come:[['Tú también. Eso es tener buen gusto.','Igual que yo. Buena señal.'],['¿Nada? Pues ve a ver a Paco.','Hay que comer algo.'],['Qué rico. Me ha entrado hambre.','Eso no lo he probado nunca.']],
 '*':[['Vale. Ya nos vamos conociendo.','Es bueno saberlo.'],['Bueno. No pasa nada.','Vale. Otro día me lo cuentas.']]};
/* o czym było zdanie przed «¿Y tú?» */
const KONTEKST=[[/merend|desayun|cenad|comido|como yo/,'come'],[/miedo/,'miedo'],[/no me gusta/,'no'],[/me gusta/,'gusto']];
/* pytania z wyborem, na które rozmówca ma własną odpowiedź: [o co pytał, [co padło, odpowiedź]…] */
const WYBOR=[[/melon o un consejo/,[/consejo/,'Pues escucha: compra temprano y no te fíes de un melón que no suena.'],[/melon/,'Los tienes ahí. Dale un golpe suave: el bueno suena a hueco.']],
 [/pan o mas charla/,[/pan/,'Más pan. Está ahí, elige el que más te guste.'],[/charla|hablar/,'Más charla. Muy bien, pero yo sigo amasando.']],
 [/olvidado la pregunta/,[/miedo|respuesta/,'A mí también me pasa. Por eso enciendo dos velas.'],[/pregunta|olvid/,'Ya volverá. Las preguntas siempre vuelven.']]];
const TAG=[['¿Ves? Ya lo decía yo.','Me alegro de que lo veas igual.'],['¿No? Bueno, cada uno ve lo suyo.','Pues yo creo que sí.']],PRZECZY=['¿No? Pues yo diría que sí.','Bueno. Puede ser que no.'];
/* kto usłyszał kilka razy samo „aha”, oddaje głos */
const TERAZ_TY=['Pero hablo yo solo todo el rato. Dime algo tú.','Bueno, ya he hablado bastante. Ahora tú.','Y tú escuchas muy bien. Cuéntame algo.'],TERAZ_TYF=['Pero hablo yo sola todo el rato. Dime algo tú.',...TERAZ_TY.slice(1)],ONE=/^(?:rosa|carmen|trini|maria|ines|mar|luz|kram|nuria|remedios)$/;

/* mieszkaniec czeka, aż ktoś poruszy jeden z tematów */
const CZEKA=['Te escucho.','Dime, dime.','¿Y entonces?'];
export function stworzReaccion({P,S,LUDZIE,Slownik,preguntas,tn,zapisz}){
  const ost={};let nast=null;const czas=x=>Slownik.znajdz(x).some(h=>h.r==='c'),licz={},z=(l,id)=>{const k=l[0];licz[k]=(licz[k]??Math.floor(los(id,k)*l.length))+1;return l[licz[k]%l.length]};
  const odTematu=(T,id)=>z(T[id]||T['*'],id),im=id=>LUDZIE[id].i.replace(/^(Tía|Maga) /,'');
  /* ---------- co jeszcze może opowiedzieć ---------- */
  function rzeczy(id){const W=WIEDZA[id],o=[];if(!W)return o;const dod=(k,es,ctx,py)=>o.push({k,es,ctx,py});
    /* «la rosa … huelen»: gdy zdanie jest o wielu, rzecz też idzie w liczbie mnogiej */
    const wiele=(l,t)=>(/^(?:(?:no|se|nos|siempre) )*\p{L}{2,}n(?: |$)/u.test(t)&&!/^(?:con|sin|en|recién|también) /.test(t)||/^me l[oa]s /.test(t))&&!/^l[oa]s /.test(l)?l.replace(/^el /,'los ').replace(/^la /,'las ').replace(/ón$/,'ones').replace(/([aeiouáéíóú])$/,'$1s').replace(/([lrnd])$/,'$1es'):l;
    for(const [g,p] of [[W.si,''],[W.no,'No ']])for(const l in g){const m=wiele(l,g[l]);dod((p?'n:':'s:')+l,`${p?'No me':'Me'} gusta${/^l[oa]s /.test(m)?'n':''} ${kropka(m+': '+g[l])}`,p?'no':'gusto','¿Y a ti?')}
    dod('trab',kropka(W.trab));dod('casa',/^Vivo /.test(W.casa)?kropka(W.casa):`Vivo ${mala(kropka(W.casa))}`);dod('fam',`¿Mi familia? ${kropka(W.fam)}`);dod('come',`¿Qué como yo? ${kropka(W.come)}`,'come','¿Y tú?');dod('miedo',`¿Sabes a qué tengo miedo? ${kropka(W.miedo.replace(/^Que /,'A que '))}`,'miedo','¿Y tú?');dod('sueno',`¿Sabes qué me gustaría? ${kropka(W.sueno)}`,'sueno','¿Y a ti?');if(W.inv)dod('inv',`¿La comida del invierno? ${kropka(W.inv)}`);
    const RODZ={nico:{benito:'mi padre',carmen:'mi madre'},trini:{benito:'',carmen:''},benito:{nico:'mi hijo',trini:'mi hija',carmen:'mi mujer'},carmen:{nico:'mi hijo',trini:'mi hija',benito:'mi marido'},salva:{nuria:'mi mujer',quique:'mi hijo'},nuria:{salva:'mi marido',quique:'mi hijo'},quique:{salva:'mi padre',nuria:'mi madre'},remedios:{mar:'mi hija'},mar:{remedios:'mi madre'}};
    for(const a in W.am||{}){if(!LUDZIE[a])continue;const r=RODZ[id]?.[a];dod('a:'+a,(r===''?'':`¿Conoces a ${r||im(a)}? `.replace(' a El ',' al '))+kropka(W.am[a]))}
    return o}
  function dalej(id,ton){const b=(P.rk??={})[id]??={u:[],n:0};b.n++;/* rozmowa prowadzona samym „aha”: po trzech razach mieszkaniec oddaje głos */
    if(b.n%4===0){nast={id,ctx:null};return z(ONE.test(id)?TERAZ_TYF:TERAZ_TY,id)}
    const py=preguntas.dopisz(id,'',b.n%2===0);if(py)return py.trim();
    let l=rzeczy(id).filter(q=>!b.u.includes(q.k));if(!l.length){b.u=[];l=rzeczy(id)}if(!l.length)return'Pues eso.';const q=l[Math.floor(los(id,S().dz,b.u.length,b.n)*l.length)];b.u.push(q.k);zapisz();
    const w=ton==='dz'?z(['De verdad. Y hay más.','Te lo digo en serio. Y escucha esto.','Créeme. Y eso no es todo.'],id)+' ':ton==='da'?z(['Pues mira.','A ver.','Pues otra cosa.'],id)+' ':'',pyt=q.py&&los(id,q.k,S().dz)<.6;nast={id,ctx:q.ctx};return w+q.es+(pyt?' '+q.py:'')}
  /* ---------- odpowiedź na krótkie zdanie ---------- */
  const oTak=(id,p,tak)=>{const T=TEMATY.find(q=>q[0].test(p.g));if(T)return odTematu(T[tak?1:2],id);if(/^me /.test(p.g))return tak?z(['Gracias. Sabía que podía contar contigo.','Gracias. Eres muy amable.'],id):z(['Bueno. No pasa nada.','Vale. Se lo pido a otra persona.'],id);const e=echo(p.q,tak,czas);return e?`${z(tak?['Ah,','Vale,','Así que']:['Ah,','Vale,'],id)} ${mala(e)}. ${z(tak?PO_TAK:PO_NIE,id)}`:tak?z(['Vale, entonces sí.','Sí. Ya me lo parecía.'],id):z(['Vale, entonces no.','No. Bueno, no pasa nada.'],id)};
  /* „tak”, „nie”, „nie wiem”, czy też pierwsza osoba czasownika z pytania */
  /* t: zdanie ze znakami; z nim „no” i „sí” z dalszym ciągiem liczą się tylko, gdy dalszy ciąg jest o tym, o co było pytanie («No quiero hablar», «Nunca como carne» mówią o czymś innym) */
  function znak(g,p,t,es){if(NIEWIE.test(g))return'nw';const w=g.split(' ');if(p?.typ==='tn'&&w.length<9){const v=p.g.replace(new RegExp(`^(?:(?:y|tu|tambien|ya|todavia|no|pero|entonces|${ZAIM.slice(3,-1)}) )*`),'').split(' ')[0],ja=jaOs(v),i=ja?w.indexOf(ja):-1;if(i>=0)return w.slice(Math.max(0,i-3),i).includes('no')?'nie':'tak';if(/^(?:y )?(?:a ti )?(?:no )?te gustan? /.test(p.g+' ')&&/(?:^| )me (?:gustan?|encantan?)(?: |$)/.test(g))return/(?:^| )no me /.test(g)?'nie':'tak'}
    if(w.length>5)return null;const s=NIE.test(g)?'nie':TAK.test(g)?'tak':null;if(!s||!t||samoTN(g)||!p)return s&&t&&NIE_BIEN.test(g)?null:s;if(p.typ==='o')return/^(?:no )?(?:ni |ningun[oa]|nada)/.test(g)?s:null;if(s==='nie'&&p.typ==='tn'&&ODMOWA.test(g))return s;
    return oTym(p,t,es,s==='nie'?'no':'si')?s:null}
  /* «Me gusta el queso. ¿Y a ti?», «El pan está bueno, ¿verdad?»: pytaniem jest to, co stoi przed nim */
  const oTym=(p,t,es,r)=>esRespuesta(`¿${(p.typ==='ty'?(es||'').replace(/¿[^¿?]*\?\s*$/,''):p.typ==='tag'?p.przed:p.q).replace(/[¿?¡!]/g,'').replace(/[.…]+(?=\s*\S)/g,',')}?`,t,{r});
  const reaguj=(id,t)=>{const w=ocen(id,t);if(!w)return null;/* zgoda za zgodą nie robi z nikogo przyjaciela: liczy się kilka razy dziennie */const b=(P.rk??={})[id]??={u:[],n:0};if(b.d!==S().dz){b.d=S().dz;b.l=0}if(w.lub&&b.l++>4)w.lub=0;return w};
  /* samo „sí”, „no”, „muy bien”: ma pierwszeństwo przed tematami z dymków */
  const czyste=t=>{const g=gole(t);return samoTN(g)||SAMO_SLUCHA.test(g)||NIEWIE.test(g)&&g.split(' ').length<5};
  function ocen(id,t,sama){const p=ost[id]?.p,g=gole(t),w=g.split(' ');const s=SAMO_SLUCHA.test(g);/* «¿De verdad?» i «¿y qué más?» to też słuchanie, a nie pytanie */if(!g||!s&&(/[¿?]/.test(t)||PYTA.test(g)))return null;const zn=znak(g,p,t,ost[id]?.es),lub=.1;
    if(!p){/* zdanie, które nie czekało na odpowiedź */if(!ost[id])return null;if(s)return{es:dalej(id,jestDz.test(g)?'dz':jestDa.test(g)?'da':''),lub};if(samoTN(g)&&NIE.test(g)||ZAPRZ.test(g))return{es:z(PRZECZY,id)};return null}
    if(zn==='nw')return{es:z(NIEW,id)};const T=!sama&&tn(id);if(T&&(zn==='tak'||zn==='nie'))return{es:zn==='tak'?T[0]:T[1],lub};
    if(p.typ==='tag')return zn==='nie'?{es:z(TAG[1],id)}:zn==='tak'||s?{es:z(TAG[0],id),lub}:null;
    if(p.typ==='tn'){if(zn)return{es:oTak(id,p,zn==='tak'),lub};return s?jestDz.test(g)||jestDa.test(g)?null:{es:oTak(id,p,true),lub}:null}
    if(p.typ==='o'){if(/^(?:no )?(?:ningun[oa]s?|ni \w+(?: \w+)? ni \w+(?: \w+)?)(?: de (?:los|las) dos)?(?: gracias)?$/.test(g))return{es:'Ni una cosa ni la otra. Vale.'};const r=wybor(p,g,t);if(r)return{es:r,lub};if(zn==='nie')return{es:'Ni una cosa ni la otra. Vale.'};return zn==='tak'||s?{es:`Sí, pero… ¿${mala(p.q)}?`}:null}
    if(p.typ==='ty'){const K=TY[ost[id].ctx]||TY['*'];if(zn)return{es:z(K[zn==='tak'?0:1],id),lub};return s?{es:z(K[0],id),lub}:null}
    /* pytanie „co, gdzie, kto”: samo „tak” jeszcze na nie nie odpowiada */
    if(/^(?:y )?(?:tu )?(?:como (?:estas|te va|andas|has dormido)|que tal)|como estas$/.test(p.g)){for(const [r,l] of STAN)if(r.test(` ${g} `)&&w.length<8)return{es:z(l,id),lub}}
    if(/^(?:pues |bueno |de |a |con )*(?:nada|poco|nadie|ninguno|ninguna|nada especial|nada de nada|nada nuevo|poca cosa)(?: |$)/.test(g)&&w.length<5)return{es:z(NIC,id)};
    if(w.length<3&&zn==='nie')return{es:z(NIE_CO,id)};if((zn==='tak'||s)&&w.length<4)/* „dobrze” po „co chcesz wiedzieć?”: opowiada sam; drugi raz o to samo nie pyta */return p.meta||p.raz?{es:dalej(id,'da'),lub}:{es:`${zn==='tak'&&/^si/.test(g)?'Sí':'Vale'}, pero… ¿${mala(p.q)}?`};return null}
  const wybor=(p,g,t=g)=>{/* „nunca como carne” to nie wybór mięsa */if(/(?:^| )(?:no|nunca|jamas|tampoco|ni) /.test(gole(t.replace(/^\s*(?:no|uy|mmm+)\s*[,.;…]/i,'')).replace(/^no (?:lo )?se /,'')))return null;const W=WYBOR.find(q=>q[0].test(p.g||gole(p.q)))?.slice(1).filter(q=>q[0].test(g));if(W?.length===1)return W[0][1];if(p.raz&&W)return null;const rdz=t=>gole(t).split(' ').filter(x=>x.length>3||/^(?:pan|sol|mar)$/.test(x)).map(x=>x.slice(0,Math.max(4,x.length-3))),w=g.split(' '),ma=l=>l.some(r=>w.some(x=>x.startsWith(r))),a=ma(rdz(p.a)),b=ma(rdz(p.b));if(a===b)return null;const c=a?p.a:p.b;return`Ah, ${mala(c.replace(/^(?:qué,? |has |te da )/i,x=>/^qu/i.test(x)?'':x))}. ${z(PO_TAK,'o')}`};
  /* rzecz tak, jak ją nazwano: „un pez”, a nie „el pez” */
  const fraza=(t,n)=>{const r=n.split(' ').at(-1),k=r.slice(0,Math.max(3,r.length-2)).replace(/[^\p{L}]/gu,'.'),m=t.match(new RegExp(`(?:^|\\s)((?:(?:un|una|unos|unas|el|la|los|las|mi|mis|muchos|muchas)\\s+)?${k}\\p{L}*)`,'iu'));return m?m[1].toLowerCase().replace(/^mi /,'tu ').replace(/^mis /,'tus '):n};
  return{
    /* mieszkaniec o coś zapytał i czeka na odpowiedź */czeka:id=>!!ost[id]?.p&&ost[id].p.typ!=='tag',
    /* każde zdanie mieszkańca w swobodnej rozmowie; puste: to osoba grająca zaczęła albo pytanie było do kogoś obok */
    mowi(id,es){/* po tych pytaniach dalszy ciąg prowadzi pytania.js, jednym spokojnym zdaniem */if(SIGUE.po.includes(es))es='';const c=nast?.id===id?nast.ctx:null;nast=null;const p0=ost[id]?.p;ost[id]=es?{es,p:pytanie(es),ctx:c||KONTEKST.find(q=>q[0].test(gole(es)))?.[1]||null}:null;if(p0&&ost[id]?.p&&p0.q.toLowerCase()===ost[id].p.q.toLowerCase())ost[id].p.raz=1},
    reaguj,czyste,slucha,dalej,
    /* pytanie z rozmowy, która ma własne odpowiedzi (obiad, zadania): „tak”, „nie”, „nw” albo null; reakcja – co mieszkaniec na to mówi, gdy żadna z tamtych odpowiedzi nie pasuje */
    znaczy(es,t){const p=pytanie(es),g=gole(t);if(!p||!g||/[¿?]/.test(t)||PYTA.test(g))return null;return znak(g,p)||(samoTN(g)?NIE.test(g)?'nie':'tak':SAMO_SLUCHA.test(g)&&p.typ!=='co'?'tak':null)},
    reakcja(id,es,t){const p=pytanie(es),g=gole(t),s=SAMO_SLUCHA.test(g)||samoTN(g);if(!p)return s?z(CZEKA,id):null;const st=ost[id];ost[id]={es,p,ctx:null};let w=null;try{w=p.typ==='co'&&s?{es:z(CZEKA,id)}:ocen(id,t,1)}finally{if(st)ost[id]=st;else delete ost[id]}return w?.es||null},
    /* dłuższa wypowiedź, której nikt nie rozpoznał, a padła po pytaniu: to jest odpowiedź na nie */
    luzno(id,t,rzecz){const p=ost[id]?.p,g=gole(t);if(!p||p.meta||/[¿?]/.test(t)||(p.typ!=='ty'&&p.typ!=='tag'?!esRespuesta(`¿${p.q}?`,t):(NIE.test(g)||TAK.test(g))&&!samoTN(g)&&!oTym(p,t,ost[id].es,NIE.test(g)?'no':'si')))return null;const zn=znak(g,p,t,ost[id].es)||(NIE_BIEN.test(g)?null:NIE.test(g)?'nie':TAK.test(g)?'tak':null);if(p.typ==='tn'||p.typ==='tag')return zn&&zn!=='nw'?(p.typ==='tag'?z(TAG[zn==='tak'?0:1],id):oTak(id,p,zn==='tak')):null;if(p.typ==='o')return wybor(p,g,t);
      if(p.typ==='ty'){const K=TY[ost[id].ctx]||TY['*'];return z(/ (?:no|nunca|nada|tampoco) /.test(` ${g} `)?K[1]:/ tambien /.test(` ${g} `)?K[0]:K[2]||K[0],id)};
      const k=p.p.replace(/^(?:y|pero) /,'');if(/^de donde/.test(k)){const m=t.trim().replace(/[.!]+$/,'').match(/(?:^|\s)(?:de|del|desde)\s+(.{2,26})$/i);if(m)return`¿De ${m[1]}? ${z(['Suena lejos.','Eso está lejos. Habrás visto mucho mar.'],id)}`}
      const n=rzecz?.(t),kl=/^por que/.test(k)?'por que':/dond/.test(k)?'donde':/cuand/.test(k)?'cuando':/quien/.test(k)?'quien':/cuant/.test(k)?'cuanto':/como/.test(k)?'como':'que';if(kl==='que'&&n&&g.split(' ').length<7)return`${duza(fraza(t,n))}. ${z(['Buena respuesta.','No me lo esperaba.','Lo recordaré.'],id)}`;return z(CO[kl],id)},
    stan:id=>ost[id]}}
/* do nagrań i do sprawdzania słów: wszystko, co nie zależy od pytania */
/* do nagrań: [kto, zdanie]; pyt(id) – jakie pytania zadaje ta osoba, bo odpowiedzi na cudze pytania nie są jej potrzebne */
export const SLOWA_REAKCJI=(ids,pyt)=>{const o=[],pada=(re,id)=>!pyt||pyt(id).some(es=>{const p=pytanie(es);return p&&re.test(p.g||gole(p.q))}),kazdy=l=>{for(const id of ids)for(const t of [l].flat(3))if(typeof t==='string')o.push([id,t])};for(const id of ids)for(const q of TEMATY)if(pada(q[0],id))for(const w of [q[1],q[2]])for(const t of [w?.[id]||w?.['*']||[]].flat())o.push([id,t]);
  for(const l of [PO_TAK,PO_NIE,Object.values(CO),NIC,NIE_CO,NIEW,STAN.map(q=>q[1]),Object.values(TY),TAG,PRZECZY,['¿Y tú?','¿Y a ti?']])kazdy(l);for(const id of ids)for(const q of WYBOR)if(pada(q[0],id))for(const x of q.slice(1))o.push([id,x[1]]);for(const id of ids)for(const t of [ONE.test(id)?TERAZ_TYF:TERAZ_TY].flat())o.push([id,t]);return o};
