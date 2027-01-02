/* Mieszkańcy pytają osobę grającą. Nie ma gotowych odpowiedzi: mówi się własnymi słowami, a mieszkaniec odpowiada na to, co usłyszał.
   – O nas (PYTANIA_DO): każdy pyta najwyżej raz dziennie. Odpowiedź pamięta (P.preg.r), innego dnia do niej wraca, czasem z drobiazgiem,
     a ktoś z sąsiadów też już o niej wie.
   – O wsi: która godzina, kto gdzie jest, co przywiózł statek, co ma Lola, jakiego koloru są czyjeś drzwi. Odpowiedź bywa prawdziwa albo nie
     i mieszkaniec robi z niej użytek: kto szuka sąsiada, idzie tam, gdzie mu powiedziano (S.bus, liczy gospodarz).
   Pytanie pada na początku rozmowy, w jej trakcie albo z daleka («¡Oye! ¿Me dices una cosa?»). «No sé» też jest odpowiedzią. */
import {PYTANIA_DO,WOLA,WOLA_ID,NIE_WIEM,HORA,HORA_R,SZUKA,SZUKA_R,BARCO,BARCO_KTO,BARCO_R,MIRA,MIRA_KTO,MIRA_R,PUESTO,PUESTO_KTO,PUESTO_R,MIEJSCA} from './preguntas-dane.js';
import {trasa} from './chodzenie.js';import {celuje,zInnejBajki,akt,esRespuesta,rozbierz} from './hilo.js';
const {hypot,floor,abs,min}=Math;
const los=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296},z=(l,...a)=>l[floor(los(...a)*l.length)%l.length];
const bez=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300\u0301\u0308]/g,'').normalize('NFC').replace(/ñ/g,'n'),goly=t=>' '+bez(t).replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ')+' ',duza=t=>t.replace(/^([¿¡…\s]*)(\p{L})/u,(q,a,b)=>a+b.toUpperCase()).replace(/([.!?…]\s+[¿¡]*)(\p{Ll})/gu,(q,a,b)=>a+b.toUpperCase());
/* ---- liczby ---- */
const J='cero un dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve'.split(' '),D={treinta:30,cuarenta:40,cincuenta:50,sesenta:60,setenta:70,ochenta:80,noventa:90,cien:100,ciento:100,doscientos:200,doscientas:200,trescientos:300,trescientas:300,quinientos:500,mil:1000};
const JZ='cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve'.split(' ');
/* un: „un hermano” to jeden brat; poza takimi pytaniami „un” jest tylko rodzajnikiem */
export function liczba(t,un=true){const w=goly(t).trim().split(' ');let s=null,mil=0;for(let i=0;i<w.length;i++){const x=w[i];let v=null;if(/^\d{1,5}$/.test(x))v=+x;else if(x==='uno'||x==='una'&&(un||w[i-1]==='la'))v=1;else if((x==='un'||x==='una')&&!un)continue;else if(x==='veintiun'||x==='veintiuna')v=21;else if(J.includes(x))v=J.indexOf(x);else if(x in D)v=D[x];
    if(v===null){if(x==='y'&&s!==null&&s%10===0&&s>=30)continue;if(s!==null)break;continue}/* „un” to zwykle rodzajnik: liczy się tylko, gdy innej liczby nie ma */if(x==='un'&&s===null&&w.slice(i+1).some(y=>/^\d+$/.test(y)||J.indexOf(y)>1||y in D))continue;if(v===1000){mil=(s||1)*1000;s=0}else s=(s||0)+v}return s===null?null:s+mil}
export const slownie=n=>n<30?JZ[n]:n<100?Object.keys(D).find(k=>D[k]===floor(n/10)*10)+(n%10?' y '+JZ[n%10]:''):n===100?'cien':String(n);
const OSOBY=/ (?:madre|padre|papa|mama|herman[oa]|abuel[oa]|hij[oa]|ti[oa]|prim[oa]|amig[oa]|novi[oa]|mujer|marido|hombre|nin[oa]|familia|vecin[oa]|persona|gente)s?$/;
/* wypowiedzi, które nigdy nie są odpowiedzią na pytanie (hilo.js) */
const OBOK=/^(?:despedida|saludo|gracias|cortesia|tono)$/;
/* ---- kolory ---- */
const KOLORY={rojo:'rojo',roja:'rojo',azul:'azul',verde:'verde',amarillo:'amarillo',amarilla:'amarillo',blanco:'blanco',blanca:'blanco',negro:'negro',negra:'negro',gris:'gris',marron:'marrón',morado:'morado',morada:'morado',violeta:'violeta',lila:'lila',rosa:'rosa',naranja:'naranja',plateado:'plateado',dorado:'dorado',celeste:'celeste',turquesa:'turquesa'};
const kolor=t=>{for(const x of goly(t).trim().split(' ')){const k=KOLORY[x]||KOLORY[x.replace(/s$/,'')]||KOLORY[x.replace(/es$/,'')];if(k)return k}return null};
const TAK=/^ (?:(?:bueno|pues|hombre|uy|ay|ah|a|mi) )*(?:si|claro|vale|por supuesto|mucho|mucha|muchisimo|bastante|a veces|siempre|un poco|algunas? ve(?:z|ces)|una vez|muchas veces|me gustan?|me encantan?|creo que si|me da|desde luego|tengo|creo|he) |^ (?:(?:yo|si) )*se (?:$|\w+[aei]r )/,NIE=/^ (?:(?:bueno|pues|hombre|uy|ay|ah|a|mi|yo) )*(?:no|nunca|jamas|nada|tampoco|para nada|en absoluto|poco|poca|casi nunca|casi nada|(?:creo|claro|me parece) que no|que va) /,NIEWIE=/^ (?:(?:pues|bueno|uy|mmm|eh|yo) )*(?:no (?:lo )?se(?! (?:(?:muy )?bien )?(?:(?:que|como|donde|adonde|cuando|cual|a quien|con quien|por donde) )?(?!decir|contestar|responder|explicar)\w*[aei]r(?:me|te|se|lo|la|le|los|las)? )|ni idea|no tengo ni idea|no me acuerdo|no quiero (?:contestar|responder|decirlo)|prefiero no decirlo|quien sabe|paso) /;
/* samo „tak”, „nie”, „bardzo”: nie jest nazwą ani słowem do powtórzenia */
const SAMO=/^ (?:si|no|claro|nada|nunca|mucho|muchisimo|bastante|un poco|vale|siempre|tampoco|bien|muy bien|por supuesto|claro que si|me gustan? mucho)(?: gracias)? $/;
const PYTA=/[¿?]|^ (?:(?:y|pero|a|de|en|por|para|con|desde|hasta) )?(?:que|quien|quienes|donde|cuando|como|cuanto|cuanta|cuantos|cuantas|cual|cuales) /,GRZECZN=/^ (?:hola|buenos dias|buenas tardes|buenas noches|buenas|adios|hasta (?:luego|manana|pronto)|gracias|muchas gracias|perdon|perdona|lo siento|no entiendo|no te entiendo|repite|otra vez|mas despacio) (?:por favor )?$/;
const PROSBA=/^ (?:(?:yo|oye|por favor) )?(?:quiero (?:comprar|vender|hablar|una|un|pagar)|dame|vendes|me vendes|me das|tienes|necesito|cuentame|puedo|puedes|busco|ayudame|hablame|dime|jugamos) /,BRZYDKO=/ (?:put\w+|mierda\w*|joder|coño|cono|cabron\w*|gilipollas|polla\w*|marica\w*|zorra|kurw\w*|chuj\w*|pizd\w*|jeb\w*|fuck\w*) /;
/* sama treść odpowiedzi: „se dice kot” → kot, „se llama Ana” → Ana */
export function surowe(t){let s=t.trim().replace(/[.!?¿¡«»"„”,;:]+/g,' ').replace(/\s+/g,' ').trim();const W=/^(pues|bueno|mmm+|eh|ah|creo que|la palabra|es|son|se dice|se dice que|decimos|digo|mi muñeca|mi muneca|mi|se llama|se llamaba|en (?:mi lengua|mi idioma|polaco|inglés|alemán|francés)|me gustan? mucho|me gustan?|me encantan?|(?:favorita|preferida) es|palabra|comemos|comen|se come|se comen|el|la|los|las|un|una|unas|unos)\s+/i;let p;do{p=s;s=s.replace(W,'')}while(s!==p&&s);const l=s.split(' ');return(l.length>3?l.slice(-1):l).join(' ').slice(0,24)}

export function stworzPreguntas(G){
  const {P,npc,ja,LUDZIE,corro,zapisz,lubGo}=G,S=()=>G.S(),teraz=()=>S().dz*24+S().h;
  const D_=()=>{const d=P.preg??={};d.r??={};d.d??={};d.l??={};d.g??={};d.w??=[];return d};
  const im=id=>LUDZIE[id].i.replace(/^(Tía|Maga|El) /,''),imD=id=>(id==='duende'?'el ':'')+im(id),wzor=(t,o)=>duza(t.replace(/\{(\w+)\}/g,(q,k)=>o[k]??'').replace(/ de el /g,' del ').replace(/ a el /g,' al ').replace(/veintiuno (años|hermanos)/g,'veintiún $1').replace(/ uno (años)/g,' un $1').replace(/uno (velas|casas)/g,'una $1'));
  /* pytanie, które czeka na odpowiedź; po – na co odpowiedzieć, gdy padnie «¿Y tú?» */
  let cz=null,po=null,wolane=null,zeg=0,bieg={};
  const zna=id=>!!P.pocz?.[id]?.p,wolny=id=>{const q=npc[id];return q&&!q.zaj&&!q.siad&&!q.siadQ&&!q.wDomu&&!q.dom&&!q.lodz&&!q.iz&&!G.celPracy(id)};
  const zadaj=(id,typ,q,x={})=>{const d=D_();d.d[id]=S().dz;d.t=+teraz().toFixed(2);cz={id,typ,q,t:teraz(),...x};zapisz();return q};
  /* ---------- o co zapytać ---------- */
  const NICZEGO=[],vue=(id,kartka)=>{const V=G.vuelven?.().dla(id,kartka);if(!V)return null;if(V.typ!=='mira')cz={id,typ:'vue',V,q:V.q,t:teraz()};return V.q};
  function owsi(id){const d=D_(),h=S().h,dz=S().dz,o=[],raz=(k,n)=>dz-(d['o'+k]??-99)>=n;
    if(h>8&&h<20&&!/ladron|trini|nico/.test(id)&&raz('hora',2))o.push(['hora',()=>z(HORA,id,dz)]);
    if(h>8&&h<18&&wolny(id)&&!S().bus?.[id])for(const s of SZUKA){const a=npc[s[1]],b=npc[id];if(s[0]!==id||!a||a.wDomu||a.dom||a.lodz||a.iz||hypot(a.x-b.x,a.z-b.z)<26||los('szuka',id,s[1],dz)>.6)continue;o.push(['szuka',()=>[s[2],s[3]],{o:s[1]}],['szuka',()=>[s[2],s[3]],{o:s[1]}])}
    if(h>8&&h<18&&BARCO_KTO.includes(id)&&raz('barco',3)&&S().barco?.e===0)o.push(['barco',()=>z(BARCO,id,dz)]);
    if(h>8&&h<17&&PUESTO_KTO.includes(id)&&raz('puesto',3))o.push(['puesto',()=>PUESTO[0]]);
    if(MIRA_KTO.includes(id)&&!d.m&&raz('mira',2)){const l=MIRA.filter(m=>!(d.mk||NICZEGO).includes(m.k));if(l.length){const m=z(l,id,dz,'m');o.push(['mira',()=>m.q,{k:m.k}])}}
    return o.length?o[floor(los('ws',id,dz)*o.length)%o.length]:null}
  function onas(id){const d=D_(),l=(PYTANIA_DO[id]||[]).filter(q=>!(id+':'+q.k in d.r));return l.length?l[0]:null}
  const mozna=id=>PYTANIA_DO[id]&&zna(id)&&corro.poziom(id)>-1&&D_().d[id]!==S().dz&&!(teraz()-(D_().t??-9)<.35&&teraz()>=D_().t);
  function nowe(id){/* najpierw to, co było na lekcji i czeka na powtórkę (repaso.js) */const R=G.repaso?.().dla(id);if(R){G.repaso().zapytano();return zadaj(id,'do',R.q,{Q:R})}/* to, o czym piszą w gazecie, czeka tylko tydzień */const Z=G.gazeta?.(id);if(Z)return zadaj(id,'do',Z.q,{Q:Z});const w=los('co',id,S().dz)<.45?owsi(id):null;if(w){const d=D_();d['o'+w[0]]=S().dz;if(w[0]==='mira')d.m={id,k:w[2].k,dz:S().dz};return zadaj(id,w[0],w[1](),w[2])}const q=onas(id);if(q)return zadaj(id,'do',q.q,{Q:q});const r=owsi(id);if(r){const d=D_();d['o'+r[0]]=S().dz;if(r[0]==='mira')d.m={id,k:r[2].k,dz:S().dz};return zadaj(id,r[0],r[1](),r[2])}return null}
  /* ---------- co pamięta ---------- */
  function pamiec(id){const d=D_(),dz=S().dz;
    /* skutek tego, co się powiedziało o wsi */
    const i=d.w.findIndex(w=>w.id===id&&teraz()>=w.od);if(i>=0){const w=d.w.splice(i,1)[0];zapisz();if(w.typ==='szuka'){const t=SZUKA_R[w.r],m=MIEJSCA[w.m],f={o:imD(w.o),m:m[3],a:m[4]};lubGo(id,w.r==='ok'?1:w.r==='minelo'?.4:-.4);return[wzor(t[0],f),t[1].replace('{o}',im(w.o))]}const t=w.r?BARCO_R.ok:BARCO_R.zle[w.v];lubGo(id,w.r?.4:-.4);return t}
    for(const Q of PYTANIA_DO[id]||[]){const k=id+':'+Q.k,o=d.r[k];if(!o||o.dz>=dz||d.l[k])continue;const l=Q.l&&(o.v in Q.l?Q.l[o.v]:Q.l['*']);if(!l)continue;d.l[k]=1;zapisz();if(l[2])G.potem(1.6,()=>G.dostan({...l[2]}));lubGo(id,.3);return[wzor(l[0],o.f||{}),wzorPl(l[1],o)]}
    for(const a in PYTANIA_DO)for(const Q of PYTANIA_DO[a]){if(!Q.g)continue;const k=a+':'+Q.k,o=d.r[k];if(!o||o.dz>=dz||d.g[k])continue;const g=o.v in Q.g?Q.g[o.v]:Q.g['*'];if(!g||g[0]!==id)continue;d.g[k]=1;zapisz();return[wzor(g[1],o.f||{}),wzorPl(g[2],o)]}
    return null}
  const wzorPl=(t,o)=>t.replace(/\{(\w+)\}/g,(q,k)=>k==='c'?KPL[o.f?.c]||o.f?.c||'':k==='x'?o.f?.x||'':'');
  const KPL={rojo:'czerwony',azul:'niebieski',verde:'zielony',amarillo:'żółty',blanco:'biały',negro:'czarny',gris:'szary','marrón':'brązowy',morado:'fioletowy',violeta:'fioletowy',lila:'liliowy',rosa:'różowy',naranja:'pomarańczowy',plateado:'srebrny',dorado:'złoty',celeste:'błękitny',turquesa:'turkusowy'};
  /* ---------- odpowiedź ---------- */
  const rzecz=(t,tez)=>G.Pytania().tematy(t).find(q=>q.r!=='n'&&/^(el|la|los|las) /.test(q.l)&&(tez||!KOLORY[bez(q.l.split(' ')[1])]))?.l||null;
  /* pasuje na pewno: słowo, liczba, kolor, „tak” albo „nie”; bez tego dopiero cała rozmowa rozstrzyga, czy to odpowiedź */
  function dopasuj(Q,t,luz){const g=goly(t),pyta=Q.rep&&PYTA.test(g);/* „como sopa”, „que aproveche”, „cuando pueda” to w powtórkach odpowiedzi, a nie pytania */if(/[¿?]/.test(t)||Q.rep&&(GRZECZN.test(g)||OBOK.test(akt(t))))return null;const nw=NIEWIE.test(g);if(pyta&&!(Q.rep&&/^ (?:como|cuando|que) (?!se |te |es |esta|dices|dice )\w+/.test(g)))luz=false;if(Q.rep&&PROSBA.test(g))luz=false;
    const moja=(r,otw,wz)=>Q.rep?r!=='x'||!zInnejBajki(Q.q[0],t):esRespuesta(Q.q[0],t,{r,wz,dawno:cz.dawno,otw});for(const [w,es,v,dar] of Q.r){let ok=0,f={},r='x';if(w instanceof RegExp){ok=w.test(g);r='re'}else if(w==='si'){ok=TAK.test(g)&&!NIE.test(g)&&!nw;r=w}else if(w==='no'){ok=NIE.test(g)&&!nw;r=w}
      else if(w.startsWith('n:')){const n=liczba(t,!!Q.un),[a,b]=w.slice(2).split('-').map(Number);ok=n!==null&&n>=a&&n<=b;r='n';f={num:n!==null?slownie(n):''}}
      else if(w==='kolor'){const c=kolor(t);ok=!!c;f={c};r=w}else if(w==='rzecz'){r=w;let n=nw?null:rzecz(t);if(n&&OSOBY.test(bez(n)))n=Q.bliscy?n.replace(/^(el|la) /,'tu ').replace(/^(los|las) /,'tus '):null;ok=!!n;f={n}}
      else if(w==='raw'){r=w;if(!luz||nw||SAMO.test(g))continue;const x=surowe(t);ok=!!x;f={x};if(ok&&BRZYDKO.test(goly(x)))return{es:'Eso no lo voy a repetir.',v:null}}else if(w==='x')ok=luz&&!nw;
      if(ok&&moja(r,v===null,w))return{es:wzor(es,f),v:v===undefined?f.n||f.c||f.num||f.x||'x':v,f,dar,otw:v===null}}
    return nw&&moja('nw')?{es:z(NIE_WIEM,cz.id,S().dz),nw:1}:null}
  const zapamietaj=(id,Q,o)=>{Q.f?.(o.v);D_().r[id+':'+Q.k]={v:o.v,f:o.f||{},dz:S().dz};po={id,yo:Q.yo};lubGo(id,.4)};
  function oWsi(id,t,luz){const c=cz,g=goly(t),d=D_(),tak=TAK.test(g)&&!NIE.test(g),nie=NIE.test(g),nw=NIEWIE.test(g)&&esRespuesta(c.q[0],t,{r:'nw',dawno:c.dawno}),nieT=nie&&!nw&&(esRespuesta(c.q[0],t,{r:'no',dawno:c.dawno})||{hora:/ (?:hora|reloj) /,szuka:/ (?:visto|vi|encuentro) /,barco:/ (?:hay|habia|trae|traido) (?:nada|carga|cajas)? ?$/}[c.typ]?.test(g)),/* najpierw odpowiada się na to, co ktoś mówi: odpowiedzią jest tylko to, co nią być może, a podpowiedź dostaje ten, kto wyraźnie próbuje (hilo.js) */cel=celuje(c.typ,t);if(!nw&&!nieT&&!cel||GRZECZN.test(g))return null;
    if(c.typ==='hora'){if(nw||nieT)return{es:HORA_R.nie,kon:1};const n=/mediodia/.test(g)?12:/medianoche/.test(g)?0:liczba(t,false);if(n===null||cel<2)return luz?{es:HORA_R.jeszcze}:null;const r=((S().h-n)%12+12)%12,ok=min(r,12-r)<=1.15;if(ok)lubGo(id,.4);return{es:ok?z(HORA_R.ok,id,S().dz):HORA_R.zle.replace('{h}',G.godzina(S().h)),kon:1}}
    if(c.typ==='szuka'){if(/^ (?:si|claro|creo que si) (?:(?:(?:lo|la|le) )?(?:he visto|vi) )?(?:hoy |ayer |antes )?$/.test(g))return{es:SZUKA_R.gdzie};const n=MIEJSCA.findIndex(m=>m[0].test(g));if(n<0&&/ (aqui|alli|ahi|detras|cerca) /.test(g)){const o=npc[c.o];if(hypot(o.x-ja.x,o.z-ja.z)<14)return{es:SZUKA_R.tu,kon:1,lub:.5}}if(n<0)return nieT||nw?{es:z(SZUKA_R.nie,id,S().dz),kon:1}:luz?{es:SZUKA_R.nieznam}:null;if(nie&&/ no (lo |la )?(he visto|esta|estaba|se) /.test(g)&&!/ esta /.test(g))return{es:z(SZUKA_R.nie,id,S().dz),kon:1};
      const p=punkt(n,c.o),q=npc[id],tr=p&&trasa(q.x,q.z,p.x,p.z);let dl=0;if(tr)for(let i=1;i<tr.length;i++)dl+=hypot(tr[i].x-tr[i-1].x,tr[i].z-tr[i-1].z);if(!tr||!tr.length||dl>210)return{es:SZUKA_R.daleko,kon:1};G.zrob('preg',{id,o:c.o,m:n});return{es:z(SZUKA_R.ide,id,S().dz),kon:1}}
    if(c.typ==='barco'){if(nw)return{es:BARCO_R.nie,kon:1};const s=nieT||/ (?:nada|vaci[oa]) /.test(g)?false:tak||rzecz(t)||/ (hay|cajas?|cosas|carga|madera|sacos?) /.test(g)?true:null;if(s===null)return null;const pr=G.ladunek();d.w.push({id,typ:'barco',r:pr===s?1:0,v:s?'si':'no',od:teraz()+(pr===s?14:1.5)});return{es:s?BARCO_R.si:BARCO_R.no,kon:1}}
    if(c.typ==='puesto'){const n=rzecz(t,1);if(!n)return nieT||nw?{es:PUESTO_R.nie,kon:1}:null;const ok=G.naStraganie(n);if(ok)lubGo(id,.4);return{es:wzor(ok?PUESTO_R.ok:PUESTO_R.zle,{n}),kon:1}}
    if(c.typ==='mira'){const m=MIRA.find(q=>q.k===c.k),n=liczba(t),ok=typeof m.ok==='string'?n!==null&&n>=+m.ok.slice(2).split('-')[0]&&n<=+m.ok.split('-')[1]:m.ok.test(g);if(ok){(d.mk??=[]).push(m.k);d.m=null;lubGo(id,1);return{es:z(MIRA_R.ok,id,m.k),kon:1}}if(nw||nieT)return{es:MIRA_R.nie+m.p,kon:1};/* pomyłka nie kończy pytania: w tej samej rozmowie można poprawić, ale tylko odpowiedzią, która wygląda jak odpowiedź */if((!luz||c.raz)&&n===null&&!kolor(t)&&!rzecz(t))return null;c.raz=1;return{es:z(MIRA_R.zle,id,g)+' '+m.p}}
    return null}
  /* „blando, ¿y tú?”, „hola, un perro”: odpowiedzią może być część zdania, o ile nie ma w nim osobnego pytania ani prośby */
  const zCzesci=(Q,t,luz)=>{const c=Q.rep?null:rozbierz(t);if(!c||!c.przed.length)return[dopasuj(Q,t,luz)];const cale=c.ytu?null:dopasuj(Q,t,luz);if(cale)return[cale];if(!c.ytu&&/^(?:pregunta|peticion|tono|despedida)$/.test(akt(c.t)))return[null];
    for(const x of c.ytu?c.przed.slice().reverse():[c.t]){const o=dopasuj(Q,x,luz);if(o)return[o,c.ytu]}return[null]};
  /* → {es, lub, dar} albo null, gdy to nie jest odpowiedź na pytanie; luz: bierze też zdanie, które niczego z listy nie przypomina */
  function odpowiedz(id,teksty,luz){if(cz?.id!==id)return null;/* słowo, które wraca (vuelven.js) */if(cz.typ==='vue'){const o=G.vuelven().odpowiedz(cz.V,teksty,luz);if(o?.kon)cz=null;return o&&{es:o.es,lub:o.lub||0}}for(const t of teksty){const[o,ty]=cz.typ==='do'?zCzesci(cz.Q,t,luz):[oWsi(id,t,luz)];if(!o)continue;if(ty&&o.v!==null&&cz.Q?.yo){o.es+=' '+cz.Q.yo;o.ty=1}
      if(cz.Q?.rep){G.repaso().wynik(cz.Q.rep,o.nw?0:o.v==='ok'?2:1);po=o.nw?null:{id,yo:cz.Q.yo};if(!o.nw)lubGo(id,.4);cz=null}else if(cz.typ==='do'){if(o.nw){cz=null}else if(o.v!==null&&o.v!==undefined){zapamietaj(id,cz.Q,o);cz=null}else if(!o.otw)cz=null}else if(o.kon)cz=null;if(o.ty)po=null;if(o.dar)G.potem(1.6,()=>G.dostan({...o.dar}));zapisz();return{es:o.es,lub:o.lub||0}}return null}

  /* rozmowa poszła gdzie indziej. Od drugiego razu mieszkaniec już nie pyta, ale przez dwie następne wypowiedzi przyjmie jeszcze odpowiedź, której nie da się z niczym pomylić («blando») */
  const obok=id=>{if(cz?.id!==id||cz.typ==='vue'||cz.typ==='szuka')return;cz.obce=(cz.obce||0)+1;cz.dawno=cz.obce;if(cz.obce>3)cz=null};

  /* ---------- kto szuka sąsiada, idzie tam, gdzie mu powiedziano ---------- */
  function punkt(n,o){const m=MIEJSCA[n];if(!m)return null;const d=typeof m[1]==='string'?G.drzwi(m[1]==='o'?o:m[1]):{x:m[1],z:m[2]};return d&&isFinite(d.x)?{x:d.x,z:d.z}:null}
  function regula(kto,{id,o,m}){if(!SZUKA.some(s=>s[0]===id&&s[1]===o)||S().bus?.[id])return false;const p=punkt(m|0,o),a=npc[o];if(!p||!a)return false;(S().bus??={})[id]={o,m:m|0,x:p.x,z:p.z,kto,t:teraz(),byl:hypot(a.x-p.x,a.z-p.z)<24?1:0};return true}
  function host(dt){zeg+=dt;if(zeg<.4)return;const e=zeg;zeg=0;const B=S().bus;if(!B)return;for(const id in B){const b=B[id],q=npc[id],o=npc[b.o];if(!q||!o){delete B[id];continue}
      const razem=!o.wDomu&&!o.lodz&&abs(o.y-q.y)<2.5,d=hypot(o.x-q.x,o.z-q.z);
      if(b.f){if((b.c=(b.c||0)+e)>11){delete B[id];G.rozglos()}continue}
      const kon=(r,f)=>{G.powiedz(b.kto,{preg:{co:'wynik',id,o:b.o,m:b.m,r}});if(f){b.f=f;b.c=0;b.x=q.x;b.z=q.z;b.k=Math.atan2(o.x-q.x,o.z-q.z);G.powiedz('*',{preg:{co:f===1?'jest':'brak',id,o:b.o}});G.rozglos()}else{delete B[id];G.rozglos()}};
      if(razem&&d<2.6){kon('ok',1);continue}
      if(hypot(q.x-b.x,q.z-b.z)<1.7&&!q.tr){/* jest na miejscu: rozgląda się, a kogo widzi, do tego podchodzi */if(razem&&d<26&&(b.p=(b.p||0)+1)<9){const a=Math.atan2(q.x-o.x,q.z-o.z);b.x=+(o.x+Math.sin(a)*1.5).toFixed(2);b.z=+(o.z+Math.cos(a)*1.5).toFixed(2);G.rozglos();continue}b.c=(b.c||0)+e;if(b.c>3)kon(b.byl?'minelo':'zle',2);continue}
      if(teraz()-b.t>1.6||teraz()<b.t-1)kon(b.byl?'minelo':'zle',0)}}
  const cel=id=>{const b=S().bus?.[id];return b?{x:b.x,z:b.z,k:b.k??Math.atan2(npc[b.o].x-b.x,npc[b.o].z-b.z),v:2.3}:null};
  function wiesc(d){const q=npc[d.id];if(d.co==='wynik'){D_().w.push({id:d.id,typ:'szuka',o:d.o,m:d.m,r:d.r,od:teraz()+.15});zapisz();return}if(!q||hypot(q.x-ja.x,q.z-ja.z)>24||G.otwarte())return;
    if(d.co==='brak')return G.rzuca(d.id,z(SZUKA_R.brak,d.id,S().dz),'');G.rzuca(d.id,z(SZUKA_R.jest,d.id,S().dz).replace('{o}',im(d.o)),'');G.potem(2.6,()=>{if(!G.otwarte())G.rzuca(d.o,z(SZUKA_R.odp,d.o,S().dz),'')})}

  return{regula,host,wiesc,cel,liczba,stan:()=>({cz,po,P:P.preg}),/* do prób */ustawTest(id,Q,x){D_();cz=x?{id,...x}:{id,typ:'do',q:Q.q,Q};po=null},
    /* od czego zacząć rozmowę: skutek poprzedniej odpowiedzi, wspomnienie albo pytanie */
    poczatek(id){po=null;if(corro.poziom(id)<-1||!zna(id))return null;const w=wolane?.id===id&&teraz()-wolane.t<.6;if(cz&&(cz.id!==id||!w&&(cz.n=(cz.n||0)+1)>1))cz=null;if(w){wolane=null;if(cz)return cz.q}if(cz)return cz.q;const vu=vue(id,1);if(vu)return vu;const wazne=G.gazeta?.(id,1);if(wazne)return zadaj(id,'do',wazne.q,{Q:wazne});
      const m=los('pam',id,S().dz,floor(S().h/2))<.85||window.PREG?pamiec(id):null;if(m)return m;const d=D_();if(d.m?.id===id&&d.m.dz<S().dz&&d.d[id]!==S().dz){const q=MIRA.find(q=>q.k===d.m.k);cz={id,typ:'mira',k:d.m.k,q:[MIRA_R.znow[0]+' '+q.q[0],MIRA_R.znow[1]+' '+q.q[1]]};d.d[id]=S().dz;zapisz();return cz.q}
      return mozna(id)&&(window.PREG||los('pocz',id,S().dz,floor(S().h))<.5||G.repaso?.().dla(id))?nowe(id):null},
    /* pytanie z zewnątrz, zadane od razu (gaceta.js) */zadajTo:(id,Q)=>zadaj(id,'do',Q.q,{Q}),
    /* pytanie dopowiedziane po odpowiedzi, w środku rozmowy */
    dopisz(id,es,zawsze,t){/* padło coś innego niż odpowiedź: pytanie wraca raz, tym samym zdaniem, a potem mieszkaniec odpuszcza (i nic o tym nie pamięta) */if(t&&cz?.id===id){if(!/^(?:vue|szuka)$/.test(cz.typ))obok(id);if(!cz||cz.obce>1||cz.typ!=='do'||/[?]/.test(es)||es.length+cz.q[0].length>170)return'';cz.dawno=0;return' '+cz.q[0]}
      /* kto sam o coś pyta albo prosi, dostaje odpowiedź, a nie nowe pytanie */if(cz||t&&/^(?:pregunta|peticion)$/.test(akt(t))||/[?]/.test(es)||es.length>110||!mozna(id)||!(window.PREG||zawsze||Math.random()<.4))return'';const q=nowe(id);return q?' '+q[0]:''},
    /* woła z daleka; o co pyta, mówi dopiero z bliska */
    wola(id){/* słowo, które wraca, sąsiad ma na języku od razu, z daleka */if(!cz&&zna(id)&&corro.poziom(id)>-1){const v=vue(id,0);if(v){if(cz)wolane={id,t:teraz()};return v}}/* pytanie, na które nikt nie odpowiedział, po godzinie przepada */if(cz&&!(abs(teraz()-(cz.t??-9))<1)&&!G.otwarte())cz=null;if(!mozna(id)||cz||S().h<8||S().h>20||los('wola',id,S().dz)>.4)return null;const q=nowe(id);if(!q)return null;wolane={id,t:teraz()};return z(WOLA_ID[id]||WOLA,id,S().dz)},
    czeka:id=>cz?.id===id,/* smutek albo strach odkłada pytanie, chyba że jest właśnie odpowiedzią na nie */oTo:(id,t)=>cz?.id===id&&cz.typ==='do'&&esRespuesta(cz.q[0],t),porzuc(id){if(cz?.id===id)cz=null},obok,/* każde słowo jest dobrą odpowiedzią, także obce */surowa:id=>cz?.id===id&&cz.typ==='do'&&cz.Q.r.some(r=>r[0]==='raw'),wolal:id=>wolane?.id===id&&teraz()-wolane.t<.6,slysz:(id,t)=>odpowiedz(id,t,false),luzno:(id,t)=>odpowiedz(id,[t],true),
    /* «¿Y tú?» po własnej odpowiedzi: mieszkaniec mówi o sobie */
    yo(id,t){if(po?.id!==id||!/^ (?:y )?(?:tu|a ti|usted|vosotros|el tuyo|la tuya|los tuyos|en la tuya|en tu casa)(?: que| como| cual)? $/.test(goly(t)))return null;const y=po.yo;po=null;return{es:y,lub:.2}},
    slowa:id=>{if(cz?.id!==id)return[];if(cz.typ==='vue')return G.vuelven().slowa(cz.V);const l=cz.typ==='do'?cz.Q.r.flatMap(r=>r[0]==='kolor'?Object.keys(KOLORY).slice(0,12):r[0]==='si'?['sí','sí claro']:r[0]==='no'?['no','no nunca']:[]):cz.typ==='szuka'?['en la plaza','en el puerto','en el molino','en el pozo','en su casa','en el lago','en la torre','no lo he visto']:cz.typ==='mira'?Object.keys(KOLORY).slice(0,12):[];return[...l,'no lo sé','y tú']}}}
/* wszystko, co mogą powiedzieć: do nagrań [kto, tekst]; miejsca na słowa osoby grającej zostają w klamrach */
export const SLOWA_PREGUNTAS=()=>{const l=[];for(const id in PYTANIA_DO)for(const q of PYTANIA_DO[id]){l.push([id,q.q[0]],[id,q.yo],...q.r.map(r=>[id,r[1]]));for(const v of Object.values(q.l||{}))if(v)l.push([id,v[0]]);for(const v of Object.values(q.g||{}))if(v)l.push([v[0],v[1]])}for(const s of SZUKA)l.push([s[0],s[2]]);for(const id of MIRA_KTO)for(const m of MIRA)l.push([id,m.q[0]]);return l};
