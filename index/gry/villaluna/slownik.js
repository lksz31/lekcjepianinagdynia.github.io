/* Co znaczy dotknięte słowo i skąd się wzięło. Odmiana czasowników, liczba mnoga i rodzaj liczą się same z form podstawowych,
   więc „tengo” prowadzi do „tener”, a „dámela” do „dar”. Dane: slownik-origen.js. */
import {DROBNE,PRZYM,RZECZOWN,CZASOWN} from './slownik-origen.js';
const bezA=t=>t.normalize('NFD').replace(/[\u0300\u0301\u0308]/g,'').normalize('NFC'),OS=['yo','tú','él / ella','nosotros','vosotros','ellos / ellas'];
/* formy, których nie da się wyliczyć: teraźniejszy; przeszły (rdzeń albo sześć form); przyszły (rdzeń); łączący; imiesłów; gerundium; rozkaz „tú”; niedokonany */
const WLASNE={
 ser:{t:'soy eres es somos sois son',p:'fui fuiste fue fuimos fuisteis fueron',s:'sea seas sea seamos seáis sean',r:'sé',n:'era eras era éramos erais eran'},
 ir:{t:'voy vas va vamos vais van',p:'fui fuiste fue fuimos fuisteis fueron',s:'vaya vayas vaya vayamos vayáis vayan',g:'yendo',r:'ve',n:'iba ibas iba íbamos ibais iban'},
 estar:{t:'estoy estás está estamos estáis están',p:'estuv',s:'esté estés esté estemos estéis estén',r:'está'},
 haber:{t:'he has ha hemos habéis han',p:'hub',f:'habr',s:'haya hayas haya hayamos hayáis hayan',x:{hay:'jest, są (coś gdzieś)',había:'było, był'}},
 dar:{t:'doy das da damos dais dan',p:'di diste dio dimos disteis dieron',s:'dé des dé demos deis den',r:'da'},
 decir:{t:'digo dices dice decimos decís dicen',p:'dij',f:'dir',s:'diga digas diga digamos digáis digan',i:'dicho',g:'diciendo',r:'di'},
 hacer:{t:'hago haces hace hacemos hacéis hacen',p:'hic',f:'har',s:'haga hagas haga hagamos hagáis hagan',i:'hecho',r:'haz'},
 poder:{t:'puedo puedes puede podemos podéis pueden',p:'pud',f:'podr',s:'pueda puedas pueda podamos podáis puedan',g:'pudiendo'},
 poner:{t:'pongo pones pone ponemos ponéis ponen',p:'pus',f:'pondr',s:'ponga pongas ponga pongamos pongáis pongan',i:'puesto',r:'pon'},
 querer:{t:'quiero quieres quiere queremos queréis quieren',p:'quis',f:'querr',s:'quiera quieras quiera queramos queráis quieran'},
 saber:{t:'sé sabes sabe sabemos sabéis saben',p:'sup',f:'sabr',s:'sepa sepas sepa sepamos sepáis sepan'},
 tener:{t:'tengo tienes tiene tenemos tenéis tienen',p:'tuv',f:'tendr',s:'tenga tengas tenga tengamos tengáis tengan',r:'ten'},
 traer:{t:'traigo traes trae traemos traéis traen',p:'traj',s:'traiga traigas traiga traigamos traigáis traigan',i:'traído',g:'trayendo'},
 venir:{t:'vengo vienes viene venimos venís vienen',p:'vin',f:'vendr',s:'venga vengas venga vengamos vengáis vengan',g:'viniendo',r:'ven'},
 ver:{t:'veo ves ve vemos veis ven',p:'vi viste vio vimos visteis vieron',s:'vea veas vea veamos veáis vean',i:'visto',n:'veía veías veía veíamos veíais veían'},
 oir:{t:'oigo oyes oye oímos oís oyen',p:'oí oíste oyó oímos oísteis oyeron',f:'oir',s:'oiga oigas oiga oigamos oigáis oigan',i:'oído',g:'oyendo',n:'oía oías oía oíamos oíais oían',v:'oíd'},
 oler:{t:'huelo hueles huele olemos oléis huelen',s:'huela huelas huela olamos oláis huelan'},
 reir:{t:'río ríes ríe reímos reís ríen',p:'reí reíste rio reímos reísteis rieron',f:'reir',s:'ría rías ría riamos riais rían',i:'reído',g:'riendo',n:'reía reías reía reíamos reíais reían'},
 prohibir:{t:'prohíbo prohíbes prohíbe prohibimos prohibís prohíben',s:'prohíba prohíbas prohíba prohibamos prohibáis prohíban'},
 maullar:{t:'maúllo maúllas maúlla maullamos maulláis maúllan',s:'maúlle maúlles maúlle maullemos maulléis maúllen'},
 criar:{t:'crío crías cría criamos criais crían',p:'crie criaste crio criamos criasteis criaron',s:'críe críes críe criemos crieis críen'},
 fiar:{t:'fío fías fía fiamos fiais fían',p:'fie fiaste fio fiamos fiasteis fiaron',s:'fíe fíes fíe fiemos fieis fíen'},
 reunir:{t:'reúno reúnes reúne reunimos reunís reúnen',s:'reúna reúnas reúna reunamos reunáis reúnan'},
 andar:{p:'anduv'}};
const KON={a:{t:['o','as','a','amos','áis','an'],p:['é','aste','ó','amos','asteis','aron'],n:['aba','abas','aba','ábamos','abais','aban'],s:['e','es','e','emos','éis','en'],i:'ado',g:'ando'},
 e:{t:['o','es','e','emos','éis','en'],p:['í','iste','ió','imos','isteis','ieron'],n:['ía','ías','ía','íamos','íais','ían'],s:['a','as','a','amos','áis','an'],i:'ido',g:'iendo'}};KON.i={...KON.e,t:['o','es','e','imos','ís','en']};
/* pisownia przed końcówką: buscar → busqué, coger → cojo, conocer → conozco */
const pis=(r,k,c)=>{const e=/^[eéií]/.test(k);if(c==='a'){if(e)return r.replace(/gu$/,'gü').replace(/c$/,'qu').replace(/g$/,'gu').replace(/z$/,'c')}else if(/^[oaáó]/.test(k))return r.replace(/gu$/,'g').replace(/g$/,m=>r.endsWith('gu')?m:'j').replace(/([aeiou]?)c$/,(m,v)=>v?v+'zc':'z');return r};
export function odmien(inf,zm='',opc=''){
  const F=new Map(),dod=(f,o)=>{if(f&&!F.has(f))F.set(f,o);else if(f&&!F.get(f).includes(o))F.set(f,F.get(f)+' · '+o)},o={};for(const x of opc.split(';')){const [a,b]=x.split('=');if(a)o[a]=b}
  const w=o['*']?WLASNE[o['*']]:WLASNE[inf]||{},pre=o['*']&&bezA(inf)!==o['*']?bezA(inf).slice(0,-o['*'].length):'',W=t=>t&&t.split(' ').map(x=>pre+x),c0=bezA(inf).slice(-2)[0],c=c0,r=inf.slice(0,-2),K=KON[c];
  const zmien=(q,m)=>{if(!m)return q;const i=zm==='ueg'?q.lastIndexOf('u'):Math.max(q.lastIndexOf('e'),q.lastIndexOf('o'));if(i<0)return q;return q.slice(0,i)+m+q.slice(i+1)};
  const mocny={ie:'ie',ue:'ue',i:'i',iei:'ie',ueu:'ue',ueg:'ue'}[zm]||'',slaby={i:'i',iei:'i',ueu:'u'}[zm]||'',uy=zm==='uy',R=[0,1,2,5];
  const tc=i=>R.includes(i)?mocny?zmien(r,mocny):uy?r+'y':o.a==='í'?r.replace(/i$/,'í').replace(/u$/,'ú'):r:r;
  dod(inf,'');
  const T=W(w.t)||K.t.map((k,i)=>pis(tc(i),k,c)+k);if(o[1])T[0]=o[1];T.forEach((f,i)=>dod(f,OS[i]+', presente'));
  const mocP=(s,kon=['e','iste','o','imos','isteis',/j$/.test(s)?'eron':'ieron'])=>kon.map((k,i)=>s.replace(/c$/,i===2?'z':'c')+k),yy=/[aeiou]$/.test(r)&&!/[gq]u$/.test(r)&&c!=='a'&&!w.p||uy;
  const P=w.p?(w.p.includes(' ')?W(w.p):mocP(pre+w.p)):o.pr?mocP(o.pr):K.p.map((k,i)=>{const s=i===2||i===5?slaby?zmien(r,slaby):r:r;return pis(s,k,c)+(yy?k.replace(/^i(?=[oóe])/,'y').replace(/^i(?=[ms])/,uy?'i':'í'):k)});P.forEach((f,i)=>dod(f,OS[i]+', pasado'));
  (W(w.n)||K.n.map(k=>r+k)).forEach((f,i)=>dod(f,(i===0?'yo / él / ella':OS[i])+(i===2?'':', imperfecto')));if(!w.n)F.set(r+K.n[0],'yo / él / ella, imperfecto');
  const fut=w.f?pre+w.f:o.f||bezA(inf);['é','ás','á','emos','éis','án'].forEach((k,i)=>dod(fut+k,OS[i]+', futuro'));['ía','ías','ía','íamos','íais','ían'].forEach((k,i)=>dod(fut+k,(i===0||i===2?'yo / él / ella':OS[i])+', condicional'));
  const yo=o[1]&&o[1].endsWith('go')?o[1].slice(0,-1):'',S=W(w.s)||(o[1]==='quepo'?'quepa quepas quepa quepamos quepáis quepan'.split(' '):K.s.map((k,i)=>(yo?yo:pis(i===3||i===4?slaby?zmien(r,slaby):r+(uy?'y':''):tc(i),k,c))+k).map(f=>/zo$/.test(o[1]||'')?f.replace('zc','z'):f));S.forEach((f,i)=>dod(f,(i===0||i===2?'yo / él / ella':OS[i])+', subjuntivo'));
  const P3=P[5].replace(/ron$/,'');['ra','ras','ra','ramos','rais','ran'].forEach((k,i)=>dod((i===3?P3.replace(/a$/,'á').replace(/e$/,'é'):P3)+k,(i===0||i===2?'yo / él / ella':OS[i])+', subjuntivo pasado'));
  const im=w.i?pre+w.i:o.p||r+(yy&&!uy?K.i.replace(/^i/,'í'):K.i);for(const [k,n] of [['o',''],['a',''],['os',''],['as','']])dod(im.slice(0,-1)+k,'participio'+n);
  const ger=w.g?pre+w.g:(slaby?zmien(r,slaby):r)+(yy?'yendo':K.g);dod(ger,'gerundio');
  const roz=o.t||(w.r?pre+w.r:T[2]);dod(roz,'tú, imperativo');if(pre&&w.r)dod(roz.replace(/en$/,'én').replace(/on$/,'ón'),'tú, imperativo');dod(w.v||bezA(inf).slice(0,-1).replace(/r$/,'')+'d','vosotros, imperativo');
  return{F,laczne:[bezA(inf),bezA(ger),bezA(roz),bezA(S[2]),bezA(S[5]),bezA(S[3]),r+c,r+c+'d',(w.v||'').replace(/d$/,'')]};
}
const mnoga=t=>/[aeiouéáó]$/.test(t)?t+'s':/z$/.test(t)?t.slice(0,-1)+'ces':/s$/.test(t)&&!/[áéíóú]s$/.test(t)?t:t.replace(/á(?=[ns]$)/,'a').replace(/é(?=[ns]$)/,'e').replace(/í(?=[ns]$)/,'i').replace(/ó(?=[ns]$)/,'o').replace(/ú(?=[ns]$)/,'u').replace(/(^|[^áéíóú])(?:e)(n)$/,'$1e$2')+'es';
const zeskr=t=>{const l=[];const m=t.match(/^(.*?)([oa]s?)$/);if(m){const b=m[1];const g=/c$/.test(b)?b.slice(0,-1)+'qu':/g$/.test(b)?b+'u':b;l.push(g+'it'+m[2],b+'cit'+m[2])}return l};
/* pary: słowa z samej gry [es, pl]; imiona: nazwy własne */
export function stworzSlownik(pary=()=>[],imiona={}){
  let I=null,laczne=null,calosc=null;
  const gola=t=>t.toLowerCase().replace(/[^\p{L} ]+/gu,'').replace(/ +/g,' ').trim(),linie=t=>t.trim().split('\n').map(x=>x.split('|'));
  function buduj(){I=new Map();laczne=new Map();calosc=new Map();const dod=(f,h,inf)=>{f=f.toLowerCase();const l=I.get(f)||I.set(f,[]).get(f);const j=l.find(x=>x.l===h.l);if(j){if(inf&&!j.inf.includes(inf)&&j.inf)j.inf+=' · '+inf}else l.push({...h,inf})};
    for(const [l,pl,o] of linie(DROBNE))dod(l,{l,pl,o,r:'d'},'');
    for(const k in imiona)dod(k,{l:imiona[k][0],pl:imiona[k][1],o:imiona[k][2]||'',r:'n'},'');
    for(const [l,pl,o] of linie(RZECZOWN)){const [,rodz,s]=l.match(/^(el|la|los|las) (.*)$/)||[,'',l];calosc.set(l,{l,pl,o});if(s.includes(' ')||!o&&I.has(s))continue;const h={l,pl,o,r:'r'};dod(s,h,'');if(!/^lo|^las/.test(rodz)||rodz==='la')dod(mnoga(s),h,'plural');for(const z of zeskr(s))dod(z,h,'diminutivo')}
    for(const [l,pl,o] of linie(PRZYM)){const h={l,pl,o,r:'p'};dod(l,h,'');if(/o$/.test(l)){const b=l.slice(0,-1);dod(b+'a',h,'femenino');dod(b+'os',h,'plural');dod(b+'as',h,'femenino, plural')}else{dod(mnoga(l),h,'plural');if(/ol$|or$/.test(l)&&l!=='mejor'&&l!=='peor'&&l!=='mayor'&&l!=='menor'){dod(l+'a',h,'femenino');dod(l+'as',h,'femenino, plural')}}for(const z of zeskr(l))dod(z,h,'diminutivo')}
    for(const [l,pl,o,z,op] of linie(CZASOWN)){/* jeden zły wiersz nie może zatrzymać całego słownika */if(!/[aeiíáé]r$/.test(l)){console.error('słownik: to nie czasownik:',l);continue}const h={l,pl,o,r:'c'},{F,laczne:q}=odmien(l,z,op);for(const [f,inf] of F)dod(f,h,inf);const x=WLASNE[l]?.x;if(x)for(const f in x){const j=I.get(f)?.find(y=>y.l===l);if(j){j.pl=x[f];j.inf='de haber'}else dod(f,{...h,pl:x[f]},'de haber')}for(const b of q)if(b)(laczne.get(b)||laczne.set(b,[]).get(b)).push(h)}
    // reszta słów z gry: samo tłumaczenie
    for(const [es,pl] of pary()){if(!es||!pl)continue;const l=es.toLowerCase();const k=gola(l);if(!calosc.has(k))calosc.set(k,{l:es,pl,o:''});const s=l.replace(/^(el|la|los|las|un|una) /,'');if(!s.includes(' ')&&!I.has(s)&&/^[\p{L}]+$/u.test(s)){dod(s,{l:es,pl,o:'',r:'z'},'');dod(mnoga(s),{l:es,pl,o:'',r:'z'},'plural')}}}
  const PRZ=[/(lo|la|los|las|me|te|le|les|nos|os|se)$/,/(me|te|se|nos|os)(lo|la|los|las)$/,/(se)(me|te|le|nos)$/];
  function jedno(s){const l=I.get(s);if(l)return l.slice();for(const w of PRZ){const m=s.match(w);if(!m)continue;const b=bezA(s.slice(0,m.index));for(const q of [b,b+'d',b+'s']){const h=laczne.get(q);if(h)return[...new Map(h.map(x=>[x.l,x])).values()].map(x=>({...x,inf:'con «'+m.slice(1).join('» y «')+'»'}))}}
    if(/mente$/.test(s)){const h=I.get(s.slice(0,-5))||I.get(s.slice(0,-6)+'o');if(h)return h.map(x=>({...x,inf:'de «'+x.l+'» + «-mente»: '}))}
    const s2=bezA(s);if(s2!==s&&I.has(s2))return I.get(s2).slice();return[]}
  /* wszystkie znaczenia: najpierw całe wyrażenie, potem słowo, potem formy */
  function znajdz(t){if(!I)buduj();const s=gola(t);if(!s)return[];if(s.includes(' ')){const g=s.replace(/^(el|la|los|las|un|una) /,''),h=g.includes(' ')?[]:jedno(g).filter(x=>x.r!=='c'||x.l===g),c=calosc.get(s);if(c){const j=h.find(x=>x.l.toLowerCase()===s);return[j||{...c,inf:'',o:c.o||h[0]?.o||''}]}if(h.length)return h;const o=s.split(' ').map(w=>jedno(w)[0]).filter(Boolean);return calosc.has(s)?[calosc.get(s)]:o.slice(-1)}return jedno(s)}
  /* z polskiego: do pytania «¿Cómo se dice…?» */
  const bezPl=t=>t.toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  function naHiszp(p){if(!I)buduj();p=p.toLowerCase().trim();if(!p)return null;
    /* najpierw dokładnie tak, jak powiedziano, potem bez polskich znaków („zolw”, „dziekuje”), bo klawiatura i mikrofon często ich nie dają */
    for(const f of [x=>x.trim(),bezPl]){const q=f(p),ma=h=>h.pl?.toLowerCase().split(/[,;]| \(/).some(x=>f(x)===q);for(const [,h] of calosc)if(ma(h))return h.l;for(const l of I.values())for(const h of l)if(ma(h))return h.l}return null}
  /* wszystkie formy (dla literówek) i odmiana: «vivir», «tú, presente» → «vives» */
  const formy=new Map(),forma=(l,o)=>{if(!I)buduj();if(!formy.size)for(const [f,q] of I)for(const h of q)if(h.r==='c'&&h.inf)for(const x of h.inf.split(' · ')){const k=h.l+'|'+x;if(!formy.has(k))formy.set(k,f)}return formy.get(l+'|'+o)||null};
  return{/* formy czasownika, którego w słowniku nie ma (dla rozumie.js): [[forma, opis], …] */odmien:(l,z,op)=>odmien(l,z,op).F,/* nazwy rzeczy z kilku słów: „el tubo de escape” */nazwy:()=>{if(!I)buduj();return[...calosc.values()].filter(h=>/^(el|la|los|las) [^ ]+ [^¿?¡!.,]+$/.test(h.l)).map(h=>[h.l,h.pl])},znajdz,naHiszp,forma,wszystkie:()=>{if(!I)buduj();return I},pokrycie:l=>{if(!I)buduj();return l.filter(w=>!jedno(w.toLowerCase()).length)},bezOrigenu:l=>{if(!I)buduj();return l.filter(w=>{const h=jedno(w.toLowerCase());return h.length&&!h.some(x=>x.o)})}}
}
