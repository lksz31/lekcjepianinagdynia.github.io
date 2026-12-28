/* Lekcja w parku jako oś czasu: kto kiedy co mówi, co wtedy powstaje na której tablicy i kiedy litery się osypują.
   Same liczby, bez sceny: każde urządzenie liczy to z tej samej godziny gry, więc wszyscy widzą to samo, a kto przyjdzie w połowie,
   zastaje na tablicach dokładnie to, co powinno tam być. Rysuje to escuela-tablica.js, a prowadzi escuela.js. */
import {DNI,POCZATEK,KONIEC,BRAWO,SPADA,PO_WZORZE,INNYM_RAZEM} from './escuela-dane.js';
import {NUEVOS,ORDEN,ZAMIANY,ZMIANA,PEDIDO,TEMAS} from './escuela-temas.js';
import {GODZ} from './czas.js';import {zQuique} from './escuela-quique.js';
const {max,min}=Math;
export const dlugosc=es=>max(2.1,1+es.length*.072);
/* „ten*go*” → [[kolor, litery]…]; b biała, c koralowa, z zielona */
export const kawalki=s=>{const o=[];let k='b',t='';for(const c of s){if(c==='*'||c==='_'){if(t)o.push([k,t]);t='';k=k==='b'?(c==='*'?'c':'z'):'b'}else t+=c}if(t)o.push([k,t]);return o};
export const gole=s=>s.replace(/[*_]/g,'');
/* godziny: w dni nieparzyste jedna lekcja (potem przypływa barka), w parzyste dwie z przerwą */
export const H1=9.25,H2=11.5,OSYP=2.8;
const BLOKI={...NUEVOS};DNI.forEach((d,i)=>{BLOKI[i*2]=[d[0],d[1]];BLOKI[i*2+1]=[d[2],d[3]]});for(const [a,b] of ZAMIANY){const [p,i]=a.split(':'),[q,j]=b.split(':');[BLOKI[p][i],BLOKI[q][j]]=[BLOKI[q][j],BLOKI[p][i]]}for(const b in BLOKI)BLOKI[b].forEach(zQuique);
/* „pas1:0” → ćwiczenie */
export const cwicz=k=>{const [b,i]=k.split(':');return BLOKI[b]?.[i]};
/* która z kolei lekcja: idą po kolei, więc nic się nie powtarza, dopóki nie przejdzie się wszystkich */
const ktora=(dz,b)=>{const n=max(0,dz-1);return((n>>1)*3+(n%2?1+b:0))};
export const zwykle=(dz,b)=>{const k=ORDEN[ktora(dz,b)%ORDEN.length];return[k+':0',k+':1']};
export const zT=(l,t)=>l.map(q=>[q[0],q[1].replace('{t}',t.t),q[2].replace('{t}',t.tpl),...q.slice(3)]);
/* ile trwa napisanie czegoś na tablicy (w sekundach) */
const PISZE={T:it=>.5+gole(it.a.v).length*.10,p:it=>it.a.r?2.2:.9,a:(it,i)=>{const r=it.a.r?.[i]??(it.a.c?it.a.c[i].slice(0,2).join(' '):it.a.n[i].slice(0,2).join('  '));return max(.8,gole(r).length*.095)},c:it=>.9+(it.b.os?1.5:0),b:(it,i)=>max(1.4,it.b.zd[i].length*.085),r:()=>2.7,w:()=>.9};
/* z której tablicy (0 lewa, 1 prawa) */
const GDZIE={T:0,p:0,a:0,c:1,b:1,r:1,w:1};
function zadania(it,linie){const l=[];let ostA=0,c=0,j=0;const dod=(co,i,t)=>l.push({co,i,t,j});
  it.l.forEach((q,j)=>{if(/a\d/.test(q[5]||''))ostA=j});
  linie.forEach((q,nr)=>{j=nr;const mk=(q[5]||'').split(' ').filter(Boolean);if(mk[0]==='T'){dod('T',0,q.t0);if(it.a.r)dod('p',0,q.t0);mk.shift();if(!it.b.zd){c=1;dod('c',0,q.t0)}}
    /* nazwa czasu i oś czasu: przy pierwszym zdaniu po odmianie, na którym nic innego nie powstaje */if(!c&&(j>ostA&&!mk.length||mk.some(m=>m[0]==='b'))){c=1;dod('c',0,q.t0)}
    for(const m of mk){const [,co,a,b]=m.match(/^([abr])(\d)(?:-(\d))?$/);for(let i=+a;i<=+(b??a);i++){if(co==='r'&&i===2)dod('w',0,q.t0);dod(co,i,q.t0)}}});
  /* jedno po drugim; przejście do drugiej tablicy zajmuje chwilę */
  let t=0,g=0;for(const z of l){const n=GDZIE[z.co];z.t0=max(z.t,t+(n!==g?.9:.12));z.t1=z.t0+PISZE[z.co](it,z.i);z.n=n;t=z.t1;g=n}return l}
const pamiec=new Map();
/* jedna lekcja: c – ćwiczenia, h0 – początek; w – gdy ktoś poprosił o inny temat: {t: temat, c, h: od której, gdy zaczęła się od nowa, s: co było na tablicach przedtem} */
function zbuduj(dz,b,M,pauza,w){const h0=w?.h??(b?H2:H1),cwl=w?.c||zwykle(dz,b),nr=ktora(dz,b),n=cwl.length,T=w&&TEMAS.find(x=>x.id===w.t);
  const e={n:'clase'+(b+1),clase:1,b,dz,h0,m:M||{},kto:['luis','nico','trini','quique'],zd:[],cw:[],w:w||null,kl:'clase'+(b+1)+dz+(w?'t'+w.t+cwl[0]+(w.h||''):''),/* kto zostawi pytanie bez odpowiedzi, nie zatrzyma następnej lekcji ani barki */get h1(){return min(h0+(this.dl+pauza(this))/GODZ,KRES(dz,b)+.06)}};let t=w?.s?OSYP:1.2;
  const mow=(q,D,x={})=>{const s=q[1]?dlugosc(q[1]):0,o={kto:q[0],es:q[1],pl:q[2],g:q[3],t,s,D,...x};e.zd.push(o);t+=s+(q[4]??.55);return o},l0=POCZATEK[b?2:1],kon=KONIEC[b||dz%2?2:1],wstep=w?.h?zT(ZMIANA[(dz+b)%ZMIANA.length],T):w?[l0[nr%l0.length][0],...zT(PEDIDO[dz%PEDIDO.length],T)]:l0[nr%l0.length];
  cwl.map(cwicz).forEach((it,k)=>{const D={t:it.t,l:[]};if(!k){e.zd.push({t:0,s:0,D,pocz:1});for(const q of wstep)mow(q,D);t+=.6}
    const c={k,it,t0:t},lin=[];/* następne zdanie czeka, aż będzie widać to, o czym mowa: najpierw rysunek, potem „un gato” */for(const q of it.l){lin.push(Object.assign([...q],{t0:mow(q,D,{cw:k}).t}));c.z=zadania(it,lin);for(const z of c.z)if(z.j===lin.length-1)t=max(t,z.t1-(z.co==='r'?.3:.9))}t=max(t,c.z.at(-1).t1+.7);
    /* najpierw litery spadają, a pytanie pada dopiero przy pustej tablicy: odpowiedź trzeba sobie przypomnieć, a nie przeczytać (rada: 152) */c.te=t+.2;if(!k){t+=.7;for(const q of SPADA[(nr+b)%SPADA.length])mow(q,D,{cw:k})}c.tq=max(c.te+OSYP+.25,t);e.zd.push({t:c.tq,s:0,D,pyt:k});t=c.tq+.35;e.cw.push(c)});
  /* na koniec jeszcze jedno pytanie, z dawnej lekcji, o ile ktoś z siedzących ma co powtórzyć */e.trp=t;e.zd.push({t,s:0,D:{t:cwicz(cwl.at(-1)).t,l:[]},pyt:n});t+=.35;
  const D={t:cwicz(cwl.at(-1)).t,l:[]};for(const q of kon[nr%kon.length])mow(q,D,{cw:9});e.dl=t+.4;e.zd.push({t:e.dl-.1,s:0,D,kon:1});
  /* po zmianie tematu w trakcie lekcji najpierw osypuje się to, co stało na tablicach */if(w?.s)e.stare={e:zbuduj(dz,b,M,()=>0,w.s.c?{...w.s}:null),t:w.s.sek};return e}
/* lekcje danego dnia jako spotkania dla charla.js; M: miejsca {luis, nico, trini}; pauza(e): sekundy stracone na pytania; temat(dz,b): o co ktoś poprosił */
export function lekcje(dz,M,pauza=()=>0,temat=()=>null){const w=(dz%2?[0]:[0,1]).map(b=>temat(dz,b)||null),kl=dz+(M?'m':'')+(w.some(Boolean)?JSON.stringify(w):'');if(pamiec.has(kl))return pamiec.get(kl);
  const l=w.map((x,b)=>zbuduj(dz,b,M,pauza,x));if(pamiec.size>9)pamiec.clear();pamiec.set(kl,l);return l}
/* ile trwałaby lekcja z tymi ćwiczeniami, zaczęta od nowa (w godzinach gry) */
export const ileTrwa=(dz,b,w)=>zbuduj(dz,b,null,()=>0,w).dl/GODZ;
/* do której najpóźniej ma się skończyć: po pierwszej jest przerwa, po drugiej obiad, a w dni nieparzyste przypływa barka */
export const KRES=(dz,b)=>b?13.3:dz%2?11.15:H2-.10;
/* pytanie numer k: po każdym ćwiczeniu jedno, a ostatnie (k = ile było ćwiczeń) z dawnej lekcji r, np. „pas1:0” */
export const pk=(e,k,r)=>{if(k<e.cw.length)return e.cw[k];const it=r&&cwicz(r);return it?{k,tq:e.trp,it}:null};
/* która lekcja trwa, a gdy żadna, to która była ostatnia */
export function przy(dz,h,M,pauza,temat){const l=lekcje(dz,M,pauza,temat),e=l.filter(e=>h>=e.h0).at(-1);return e?{e,trwa:h<e.h1}:null}
/* co jest na tablicach w sekundzie t lekcji: ćwiczenie, zadania z postępem p (0–1), które formy właśnie padają, i jak daleko zaszło osypywanie (u) */
export function stan(e,t){const c=e.cw.filter(c=>t>=c.t0).at(-1);if(!c){const q=e.stare,x=q&&t<OSYP?stan(q.e,q.t):null;return x?{...x,u:max(x.u,min(1,t/OSYP)),teraz:null,nast:null,do:1e9}:null}const el=[];for(const z of c.z)if(t>=z.t0)el.push({co:z.co,i:z.i,n:z.n,p:min(1,(t-z.t0)/(z.t1-z.t0))});
  const u=t>=c.te?min(1,(t-c.te)/OSYP):0,teraz=c.z.find(z=>t>=z.t0-.15&&t<z.t1)||null,nast=c.z.find(z=>z.t0>t)||null;return{c,it:c.it,el,u,teraz,nast,do:nast?nast.t0-t:1e9,/* rysunki z ostatniego ćwiczenia zostają na tablicy, spadają tylko litery */stoi:!!c.it.b.rys&&c===e.cw.at(-1)}}
/* po lekcji: litery już opadły, a rysunki zostają, póki ich ktoś nie zetrze */
export const rysunki=e=>{const c=e.cw.at(-1),r=c.it.b.rys?c.z.filter(z=>z.co==='r').slice(-2):[];return r.length?{c,it:c.it,el:r.map(z=>({co:'r',i:z.i,n:1,p:1,goly:1})),u:0}:null};
export const brawo=(e,k)=>BRAWO[(e.dz+k+e.b)%BRAWO.length];
/* co Luis mówi po odpowiedzi; s: {ok: 1 dobrze, 2 dopiero po wzorze, 3 jeszcze nie wyszło, 0 nikt nie odpowiedział, e: numer osobnej reakcji (q.esp), im: imię,
   gdy tym razem zwraca się po imieniu, po dobrej odpowiedzi wesoło, po złej smutno} */
export const ocena=(q,s)=>{const w=q.esp?.[s.e];if(w)return[w[1],w[2]];const im=s.im,z=l=>l[((s.dz|0)+(s.k|0))%l.length];if(s.ok===2)return im?[`¡Eso es, ${im}!`,`Właśnie tak, ${im}!`]:z(PO_WZORZE);if(s.ok===3)return im?[`Ay, ${im}, no pasa nada. Otro día sale.`,`Oj, ${im}, nic nie szkodzi. Innym razem wyjdzie.`]:z(INNYM_RAZEM);
  const l=s.ok?q.bien:q.fin;if(!im)return l;const a=!s.ok?[`Ay, ${im}, no pasa nada. `,`Oj, ${im}, nic nie szkodzi. `]:/muy bien/i.test(l[0])?[`¡Eso es, ${im}! `,`Właśnie tak, ${im}! `]:[`¡Muy bien, ${im}! `,`Bardzo dobrze, ${im}! `];return[a[0]+l[0],a[1]+l[1]]};
export const udane=s=>s.ok===1||s.ok===2;
/* ile to trwa: słowa Luisa, zdanie na tablicy, brawa i jeszcze chwila, w której litery znowu spadają (OPAD) */
export const OPAD=1.3,poOdp=(q,s)=>dlugosc(ocena(q,s)[0])+.5+(udane(s)?2.0+min(1.2,(s.zd||'').length*.03):0)+OPAD;
/* które formy z lewej tablicy są odpowiedzią na pytanie: przy podpowiedzi wracają wszystkie oprócz nich */
const gl=t=>gole(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z ]/g,'').trim();
export const szukane=it=>{const od=[it.q.sl[0],...(it.q.ok||[])].map(gl),A=it.a,f=A.r||(A.c||A.n).map(x=>x[1]),ma=(a,b)=>(' '+a+' ').includes(' '+b+' ');return f.map(gl).map((y,i)=>od.some(o=>ma(o,y)||ma(y,o))?i:-1).filter(i=>i>=0)};
/* ---------- tłumaczenia form z tablicy ---------- */
export const OSOBY=['yo','tú','él, ella','nosotros','vosotros','ellos, ellas'],OSOBY_PL=['ja','ty','on, ona','my','wy','oni, one'];
const F={presente:{tener:'mam|masz|ma|mamy|macie|mają',cenar:'jem kolację|jesz kolację|je kolację|jemy kolację|jecie kolację|jedzą kolację',llamar:'wołam|wołasz|woła|wołamy|wołacie|wołają',comer:'jem|jesz|je|jemy|jecie|jedzą',ser:'jestem (kimś)|jesteś (kimś)|jest (kimś)|jesteśmy (kimś)|jesteście (kimś)|są (kimś)',estar:'jestem (gdzieś, jakoś)|jesteś (gdzieś, jakoś)|jest (gdzieś, jakoś)|jesteśmy (gdzieś, jakoś)|jesteście (gdzieś, jakoś)|są (gdzieś, jakoś)',ir:'idę|idziesz|idzie|idziemy|idziecie|idą',querer:'chcę|chcesz|chce|chcemy|chcecie|chcą'},
  futuro:{'ir a cenar':'zjem kolację|zjesz kolację|zje kolację|zjemy kolację|zjecie kolację|zjedzą kolację',cenar:'zjem kolację|zjesz kolację|zje kolację|zjemy kolację|zjecie kolację|zjedzą kolację',llamar:'zawołam|zawołasz|zawoła|zawołamy|zawołacie|zawołają',tener:'będę mieć|będziesz mieć|będzie mieć|będziemy mieć|będziecie mieć|będą mieć',hacer:'zrobię|zrobisz|zrobi|zrobimy|zrobicie|zrobią'}};
const RAZ={cenar:'zjeść kolację',llamar:'zawołać',tener:'mieć',comer:'zjeść'},WIELE={cenar:'jadać kolację',llamar:'wołać',tener:'mieć',comer:'jadać'};
export const CZASY={presente:'czas teraźniejszy','pretérito indefinido':'czas przeszły: raz, wczoraj','pretérito imperfecto':'czas przeszły: dawniej, wiele razy','pretérito perfecto':'czas przeszły: dziś, już','futuro próximo':'najbliższa przyszłość: zamiar',futuro:'czas przyszły','ayer · antes':'wczoraj · dawniej','todos los tiempos':'wszystkie czasy','uno · muchos':'jeden · wiele','grande · pequeño':'duży · mały',plural:'liczba mnoga',diminutivo:'zdrobnienie','plural · diminutivo':'liczba mnoga · zdrobnienie','¿una vez o muchas?':'raz czy wiele razy?'};
const BEZOK={tener:'mieć',cenar:'jeść kolację',llamar:'wołać; pukać; dzwonić',comer:'jeść',ser:'być (kimś)',estar:'być (gdzieś, jakoś)',ir:'iść, jechać','ir a cenar':'zamierzać zjeść kolację',querer:'chcieć',hacer:'robić'};
const KIEDY={ayer:'wczoraj',antes:'dawniej, przedtem',hoy:'dziś','hoy, ya':'dziś, już','mañana':'jutro'};
export const poPolsku={tytul:v=>BEZOK[v]||CZASY[v]||'',tyt:A=>A.tpl||BEZOK[A.v]||CZASY[A.v]||'',
  /* forma z lewej tablicy: własne tłumaczenie z danych, a gdy go nie ma, z tabel wyżej */naTab(it,i){const A=it.a;return A.pl?A.pl.split('|')[i]:A.baz?`${OSOBY_PL[i]}: ${A.baz} (${it.b.cz==='subjuntivo'?'życzenie, nie fakt':'wczoraj, raz'})`:poPolsku.forma(it.b.cz,A.v,i)},kiedy:k=>KIEDY[k]||'',czas:c=>CZASY[c]||'',osoba:i=>OSOBY_PL[i],
  forma(cz,v,i){const k=/^futuro/.test(cz)?'futuro':cz;if(F[k]?.[v])return F[k][v].split('|')[i];const m=/imperfecto/.test(cz)?[WIELE,'dawniej, wiele razy']:/perfecto/.test(cz)?[RAZ,'dziś, już']:[RAZ,'wczoraj, raz'];return`${OSOBY_PL[i]}: ${m[0][v]||BEZOK[v]||v} (${m[1]})`},
  /* „ayer · cené”: czas wynika z przysłówka, a czasownik z początku słowa */
  para(k,f){const s=gole(f),v=/cen/.test(s)?'cenar':/llam/.test(s)?'llamar':'tener',cz={ayer:'pretérito indefinido',antes:'pretérito imperfecto',hoy:'presente','hoy, ya':'pretérito perfecto','mañana':'futuro'}[k];return poPolsku.forma(cz,v,0)}};

/* lewa tablica wiersz po wierszu, z tłumaczeniami: [podpis, forma, forma po polsku, podpis po polsku]; bierze to też notatnik (cuaderno-strony.js) */
export const wiersze=it=>{const A=it.a;return A.r?A.r.map((f,i)=>[(A.os||OSOBY)[i],f,poPolsku.naTab(it,i),A.ospl?A.ospl[i]:OSOBY_PL[i]]):A.c?A.c.map(([k,f,pl,kpl])=>[k,f,pl||poPolsku.para(k,f),kpl||poPolsku.kiedy(k)]):A.n.map(([a,b,pa,pb])=>[gole(a),b,pb||'',pa||''])};
/* wszystkie ćwiczenia po kolei, każde ma własny tytuł (t) */
export const CWICZENIA=ORDEN.flatMap(b=>BLOKI[b]);
/* to samo jeszcze raz i prościej, z przykładami, które stoją na tablicy */
export function prosciej(it){if(it.s)return it.s;const A=it.a,g=x=>gole(x);
  if(A.r){const [a,b,c]=A.r.map(g),cale=A.r.every(x=>/^_[^_]+_$/.test(x)),dwa=a.includes(' ');return cale?[`Yo ${a}, tú ${b}, él ${c}. Aquí no hay regla: se aprende de oído.`,`«Yo ${a}», «tú ${b}», «él ${c}». Tu nie ma reguły, uczy się tego ze słuchu.`]:dwa?[`Yo ${a}, tú ${b}, él ${c}. Solo cambia la primera palabra.`,`«Yo ${a}», «tú ${b}», «él ${c}». Zmienia się tylko pierwsze słowo.`]:[`Yo ${a}, tú ${b}, él ${c}. El final dice quién es.`,`«Yo ${a}», «tú ${b}», «él ${c}». Końcówka mówi, o kogo chodzi.`]}
  if(A.c)return A.c.length>5?['Ayer, una vez: cené. Antes, muchas veces: cenaba.','Wczoraj, jeden raz: «cené». Dawniej, wiele razy: «cenaba».']:['Ayer cené. Hoy ceno. Mañana cenaré. El final dice cuándo.','«Ayer cené». «Hoy ceno». «Mañana cenaré». Końcówka mówi, kiedy to było.'];
  const [a,b]=A.n[0].map(g),[c,d]=A.n[1].map(g),mn=/^plural/.test(A.v);return mn?[`Uno: ${a}. Muchos: ${b}. Uno: ${c}. Muchos: ${d}.`,`Jeden: «${a}». Wiele: «${b}». Jeden: «${c}». Wiele: «${d}».`]:[`Grande: ${a}. Pequeño: ${b}. Grande: ${c}. Pequeño: ${d}.`,`Duży: «${a}». Mały: «${b}». Duży: «${c}». Mały: «${d}».`]}
