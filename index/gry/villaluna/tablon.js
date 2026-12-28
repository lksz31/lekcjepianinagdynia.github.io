/* Dwie tablice ogłoszeń na środku placu, obok siebie. Kiedyś było tu wszystko: ceny, święta, zaginiony kot. Zostały gwoździe i jasne ślady
   po kartkach, bo nikt nie umie już niczego zapisać. Osoba grająca wypisuje tu słowa ze swoich zdjęć własną ręką
   (talia.js) i one zostają.
   Gdy obie są pełne z przodu, następne słowa piszą się z tyłu. Jedni się cieszą, inni wolą spokój, a wieczorem przychodzą ze szmatkami:
   ścierają naprawdę, pociągnięcie po pociągnięciu, i tylko wtedy, gdy nikt spoza ich grona nie patrzy. Przyłapani udają, że oglądają gwiazdy.
   Niektóre słowa da się potem jeszcze odczytać; wracają, gdy ktoś sobie je przypomni. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {MIEJSCE,TABLICE} from './obejscia.js';
import {stworzDymekSlowa} from './dymek-slowa.js';
import {REKA} from './pismo.js';
const {THREE,macierz}=X,{min,max,floor,sin,hypot}=Math,kl=(x,a=0,b=1)=>min(b,max(a,x));
export const TABLON={...TABLICE[0],y:1.58,sz:2.5,wy:1.40};
/* strony: 0 i 1 to przód pierwszej i drugiej tablicy, 2 i 3 ich tył */
const KOL=4,RZ=8,ILE=KOL*RZ,STRON=4,deska=st=>TABLICE[st&1],tyl=st=>st>1,PW=1180,PH=660,FARBY=['#1c4f9c','#a63a22','#2c6b3c','#74367a'];
const los=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
/* pierwsze słowa trafiają na środek, następne coraz dalej, więc żadne nie zmienia miejsca */
const POLA=[...Array(ILE).keys()].sort((a,b)=>{const o=i=>hypot((i%KOL-1.5)*1.5,floor(i/KOL)-3.2)+los('p',i)*2.2;return o(a)-o(b)});
const PATRZA_OK=['maria','pedro','luz','carmen'];/* przy nich można ścierać */
const ZA=['paco','ines','luis','kram','duende','nico'],PRZECIW=['maria','pedro','luz','carmen'];
/* gdzie na desce leży słowo: strona i środek pola w pikselach */
const gdzieS=w=>{const st=floor(w.s/ILE)%STRON,i=POLA[w.s%ILE],sz=PW/KOL,wy=(PH-24)/RZ;return{st,sz,wy,x:(i%KOL+.5)*sz+(los(w.es)-.5)*14,y:12+(floor(i/KOL)+.5)*wy}};
/* jedno wieczorne ścieranie: kilka pociągnięć szmatą tam i z powrotem po kawałku tablicy, bez patrzenia, co tam jest */
const RUCHY=new Map(),ruchy=r=>{const kl=[r.n,r.st,r.u,r.v].join();if(RUCHY.has(kl))return RUCHY.get(kl);const q=j=>los('szmata',r.n,r.d,j),K=3+floor(q(0)*2.6),l=[];for(let j=0;j<K;j++){const h=165+q(j+10)*125,y=r.v*PH+(j-(K-1)/2)*64+(q(j+20)-.5)*30,x=r.u*PW+(q(j+30)-.5)*90,s=(q(j+40)-.5)*70,k=j%2?-1:1;l.push([x-h*k,y-s*k+14,x,y-26-q(j+50)*30,x+h*k,y+s*k+14])}RUCHY.set(kl,l);return l};
const naLuku=(p,t)=>[(1-t)*(1-t)*p[0]+2*t*(1-t)*p[2]+t*t*p[4],(1-t)*(1-t)*p[1]+2*t*(1-t)*p[3]+t*t*p[5]];
/* jaka część słowa zniknęła pod szmatą (0–1) */
function starte(w,r){const g=gdzieS(w);if(g.st!==r.st)return 0;const d=min(g.sz-18,w.es.length*31)/2;let n=0,ile=0;for(let i=0;i<9;i++)for(const v of [-15,0,15]){const x=g.x+(i/4-1)*d*.94,y=g.y+v;ile++;if(ruchy(r).slice(0,r.k??99).some(p=>{for(let t=0;t<=12;t++){const [a,b]=naLuku(p,t/12);if(hypot(a-x,b-y)<34)return true}return false}))n++}return n/ile}
/* okrzyki, gdy na tablicy pojawia się nowe słowo */
export const GLOSY={
 paco:[['¡Mira! ¡Otra palabra! ¡Y no se borra!','Patrz! Kolejne słowo! I się nie ściera!'],['Esa palabra la decía mi abuela.','To słowo mówiła moja babcia.'],['Si vuelve «pan», invito a todos.','Jeśli wróci „pan”, stawiam wszystkim.']],
 ines:[['¡Otra palabra! Pronto podré repartir cartas de verdad.','Kolejne słowo! Niedługo będę roznosić prawdziwe listy.'],['Qué bien se lee desde aquí.','Jak dobrze to stąd widać.']],
 luis:[['Mañana lo enseño en clase.','Jutro pokażę to na lekcji.'],['Despacio, de una en una. Así se vuelve a leer.','Powoli, po jednym. Tak się wraca do czytania.']],
 kram:[['¡Qué alegría! Mañana pongo los precios por escrito.','Co za radość! Jutro wypiszę ceny.'],['¡Esa palabra es gratis!','To słowo jest gratis!']],
 duende:[['Otra vez, otra vez… Me gusta cómo suena.','Jeszcze raz, jeszcze raz… Podoba mi się, jak to brzmi.'],['Buenos días, palabra.','Dzień dobry, słowo.']],
 nico:[['¡Se queda! ¡Mira, no se mueve!','Zostaje! Patrz, nie rusza się!'],['¿Eso es una palabra? Las recordaba más grandes.','To jest słowo? Pamiętałem je większe.']],
 trini:[['Parece un caminito de hormigas.','Wygląda jak dróżka mrówek.'],['¿Y esa cómo suena?','A jak ono brzmi?']],
 benito:[['Pesa menos que la harina y arma más ruido.','Waży mniej niż mąka, a robi więcej hałasu.']],
 carmen:[['Otra más. ¿Y quién les va a contestar a mis hijos?','Kolejne. A kto odpowie moim dzieciom?']],
 maria:[['¿Otra? Estábamos tan tranquilos…','Znowu? Było tak spokojnie…'],['No me gusta. Primero una palabra, luego las preguntas.','Nie podoba mi się to. Najpierw słowo, potem pytania.']],
 pedro:[['¡Ese tablón lo hice para avisos, no para líos!','Zrobiłem tę tablicę na ogłoszenia, nie na kłopoty!'],['Vale, vale… Pero yo no he escrito nada, ¿eh?','Dobra, dobra… Ale ja nic nie napisałem, jasne?']],
 luz:[['Demasiado deprisa. Las palabras también queman.','Za szybko. Słowa też parzą.'],['Mmm. Esa podía esperar.','Mhm. To mogło zaczekać.']],
 salva:[['Mi padre la habría leído dos veces.','Mój ojciec przeczytałby to dwa razy.']],
 nuria:[['En mi ciudad no miraba los carteles. Aquí me paro por una palabra.','W moim mieście nie patrzyłam na napisy. Tu zatrzymuję się dla jednego słowa.']],
 remedios:[['Se lee desde lejos. A mi edad, eso es un favor.','Widać z daleka. W moim wieku to przysługa.']],
 quique:[['Una más. Ya las tengo apuntadas en la cabeza.','Jeszcze jedno. Mam je już zapisane w głowie.']],
 ladron:[['Yo no he sido. Pero me gusta.','To nie ja. Ale mi się podoba.']],
 mar:[['Bonita, sí. Pero en el mar, lo que vuelve trae algo detrás.','Ładne, owszem. Ale na morzu to, co wraca, coś za sobą ciągnie.']]};
/* co kto o tym myśli i dlaczego */
export const ZDANIE={
 rosa:['Ay, cariño… El tablón. Come algo primero.','Oj, kochanie… Tablica. Najpierw coś zjedz.'],
 paco:['Estoy contento. Sin palabras, todos los panes se llaman «eso».','Cieszę się. Bez słów każdy chleb nazywa się „to”.'],
 ines:['Me encanta. Llevo demasiado tiempo repartiendo sobres vacíos.','Uwielbiam ją. Za długo roznoszę puste koperty.'],
 luis:['Me da alegría y un poco de miedo. Pero un maestro prefiere preguntar.','Cieszy mnie i trochę straszy. Ale nauczyciel woli pytać.'],
 kram:['¡Por fin! ¿Sabes lo difícil que es vender sin carteles?','Nareszcie! Wiesz, jak trudno sprzedawać bez napisów?'],
 duende:['Cada palabra hace un ruido distinto. ¡Quiero más!','Każde słowo brzmi inaczej. Chcę więcej!'],
 nico:['¡Es lo mejor del pueblo! Y los mayores ponen cara de examen.','To najlepsza rzecz we wsi! A dorośli mają miny jak na egzaminie.'],
 trini:['Cada palabra es un dibujo que habla. Pepa quiere una.','Każde słowo to rysunek, który mówi. Pepa chce jedno.'],
 benito:['Si vuelven los nombres de los vientos, yo mismo cuido el tablón todas las mañanas.','Jeśli wrócą imiona wiatrów, sam będę co rano pilnował tablicy.'],
 carmen:['Mis hijos preguntan más desde que está. Y yo cocino más deprisa para no contestar.','Odkąd jest, moje dzieci więcej pytają. A ja gotuję szybciej, żeby nie odpowiadać.'],
 maria:['No me gusta. Si vuelven todas, también vuelve una que no quiero leer.','Nie podoba mi się. Jeśli wrócą wszystkie, wróci też jedno, którego nie chcę czytać.'],
 pedro:['Me pone nervioso. Lo escrito se queda, y entonces hay que arreglar lo que está mal.','Denerwuje mnie. Co napisane, zostaje, i wtedy trzeba naprawić to, co złe.'],
 luz:['Ve con cuidado. Aquí muchos duermen bien porque no leen.','Ostrożnie. Wielu tu dobrze śpi, bo nie czyta.'],
 salva:['Me gusta. Es como un palomar: sale una y al rato vuelven más.','Podoba mi się. To jak gołębnik: jeden wylatuje, a po chwili wraca więcej.'],
 nuria:['Donde yo vivía había tantos carteles que nadie los leía. Aquí se lee hasta la última letra.','Tam, gdzie mieszkałam, było tyle napisów, że nikt ich nie czytał. Tu czyta się każdą literę.'],
 remedios:['Me lo cuentan. Yo pregunto si está recto, que para eso lo hizo Pedro.','Opowiadają mi o niej. Ja pytam, czy wisi prosto, w końcu robił ją Pedro.'],
 quique:['Me gusta. Las cuento todos los días y siempre me sale el mismo número. No como la cuesta.','Podoba mi się. Liczę słowa codziennie i zawsze wychodzi tyle samo. Nie to co uliczka.'],
 ladron:['Me gusta más de lo que digo. Pero si falta una palabra, me mirarán a mí.','Podoba mi się bardziej, niż przyznaję. Ale gdy zniknie jakieś słowo, wszyscy spojrzą na mnie.'],
 mar:['No lo sé. Unos días quiero leerlo todo, y otros miro al mar.','Nie wiem. Raz chcę przeczytać wszystko, a raz patrzę w morze.']};
/* dwoje przy tablicy: ktoś zadowolony i ktoś, kto wolałby ciszę */
export const DWOJE=[
 [['¡Mira cuántas!','Patrz, ile ich!'],['Las veo, las veo. Ese es el problema.','Widzę, widzę. W tym problem.']],
 [['Ayer había menos.','Wczoraj było mniej.'],['Y ayer se estaba mejor.','I wczoraj było lepiej.']],
 [['¿Cuál te gusta más?','Które podoba Ci się najbardziej?'],['El sitio vacío de la esquina.','Puste miejsce w rogu.']],
 [['No muerden, ¿sabes?','Nie gryzą, wiesz?'],['Todavía no.','Jeszcze nie.']],
 [['Esta ya la sé leer.','To już umiem przeczytać.'],['Pues léela bajito.','To czytaj po cichu.']]];
/* co mówi ktoś przyłapany ze szmatką */
export const NAKRYTY=[['Nada, nada. Solo miraba las estrellas.','Nic, nic. Tylko patrzę na gwiazdy.'],['¿Yo? Estaba quitando el polvo.','Ja? Ścieram tylko kurz.'],['Qué noche tan tranquila, ¿verdad?','Jaka spokojna noc, prawda?'],['Este trapo no es mío.','Ta szmatka nie jest moja.']];
/* zajęcia przy tablicy: czytanie, narzekanie i ścieranie; każde da się sfotografować */
const ZAJ={};
const zajecie=(id,co,i)=>ZAJ[id+co]??={
 leer:{v:['leer','czytać'],zd:[`${i} está leyendo el tablón.`,`${i} czyta tablicę na placu.`],k:[0,.72,.30],rz:{},r:t=>({n:-.10,obr:.16*sin(t*.55),l:-.06,p:-.75-.25*max(0,sin(t*.8)),skok:.015*max(0,sin(t*3.1))})},
 quejarse:{v:['quejarse','narzekać'],zd:[`${i} se está quejando del tablón.`,`${i} narzeka na tablicę.`],k:[0,.72,.30],rz:{},r:t=>({obr:.20*sin(t*3.6)*(sin(t*.7)>0?1:.15),l:-.55-.35*max(0,sin(t*2.3)),p:-.55-.35*max(0,sin(t*2.3+1)),poch:.05})},
 disimular:{v:['disimular','udawać, że nic się nie dzieje'],zd:[`${i} está disimulando.`,`${i} udaje, że nic się nie dzieje.`],k:[0,.72,.30],
  rz:{szmata(){X.daj('kolor',new THREE.SphereGeometry(.085,12,8).scale(1.2,.9,.35),0,0,0,0,0,0,0xd8cdb4)}},r(t,u){u.szmata.position.set(.02*u.h,.42*u.h,-.27*u.h);return{n:-.34-.05*sin(t*.7),obr:.30*sin(t*.45),l:.55,p:.55,poch:-.03,skok:.01*max(0,sin(t*2.6))}}},
 borrar:{v:['borrar','ścierać, wymazywać'],zd:[`${i} está pasando un trapo por el tablón.`,`${i} przeciera tablicę szmatą.`],k:[.12,1.0,.42],
  rz:{szmata(){X.daj('kolor',new THREE.SphereGeometry(.085,12,8).scale(1.3,.8,.35),0,0,0,0,0,0,0xd8cdb4)}},r(t,u){u.szmata.position.set(-.13*u.h+.20*sin(t*3.4),.86*u.h+.07*sin(t*.85),.335*u.h);u.chwyt(2,0,0,-.05,u.szmata);return{p:-2,l:-.1,obr:.10*sin(t*3.4),poch:.04}}}}[co];
export const SLOWA_TABLONU=()=>[['disimular','udawać, że nic się nie dzieje'],['el tablón','tablica ogłoszeń'],['leer','czytać'],['quejarse','narzekać'],['borrar','ścierać, wymazywać'],['el clavo','gwóźdź']];

export function stworzTablon({P,S,ja,npc,LUDZIE,mow,rzuca,doSiebie,lubGo,zapisz,zrob,rozglos,gosc,wolno,pl,DZ,glos,nr,gracze,promien,scenaKart}){
  const T=()=>S()?.tablon,zywe=()=>(T()?.l||[]).filter(q=>!q.z),stan=new Map(),szm=new Map(),str=[];let c=null,pisarz=null,brudne=[1,1,1,1],cisza=6,dwa=20,odliczanie=0,licz=0,nocna=null,spokoj=9,dymek=null;
  const daleko=()=>hypot(ja.x-TABLON.x,ja.z-TABLON.z),blisko=()=>!ja.jask&&daleko()<13;
  /* ---------- deska i słowa ---------- */
  function postaw(){dymek=stworzDymekSlowa(scenaKart());for(let i=0;i<STRON;i++){const k=document.createElement('canvas');k.width=PW;k.height=PH;const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const p=new THREE.Mesh(new THREE.PlaneGeometry(TABLON.sz,TABLON.wy),new THREE.MeshStandardMaterial({map:t,roughness:.92}));
      const D=deska(i);p.applyMatrix4(macierz(D.x,W.ziemia(D.x,D.z)+TABLON.y,D.z,D.ry).multiply(macierz(0,0,tyl(i)?-.036:.036,tyl(i)?Math.PI:0)));p.receiveShadow=true;X.scena.add(p);str.push({c:k,t})}c=str[0].c;
    const f=document.fonts;f?.load?.('700 44px Caveat').then(()=>{brudne=[1,1,1,1]},()=>{})}
  function tlo(q){q.globalAlpha=1;for(let i=0;i<5;i++){q.fillStyle=['#e6dcc2','#eadfc6','#e2d6ba','#e9dec4','#e4d9be'][i];q.fillRect(0,i*PH/5,PW,PH/5+1);q.fillStyle='rgba(96,70,40,.30)';q.fillRect(0,i*PH/5,PW,3)}
    for(let i=0;i<150;i++){q.fillStyle=`rgba(120,88,48,${.03+los('s',i)*.07})`;q.fillRect(los('x',i)*PW,los('y',i)*PH,60+los('d',i)*260,1.5)}
    // jaśniejsze ślady po kartkach i gwoździe, na których wisiały
    [[70,60,190,250,-.03],[330,40,250,150,.02],[660,70,170,230,.025],[900,50,210,160,-.02],[120,380,230,190,.03],[430,330,180,250,-.025],[690,370,240,170,.015],[980,300,150,220,-.03]].forEach(([x,y,a,b,r])=>{q.save();q.translate(x+a/2,y+b/2);q.rotate(r);q.fillStyle='rgba(255,251,238,.42)';q.fillRect(-a/2,-b/2,a,b);q.strokeStyle='rgba(110,84,50,.16)';q.lineWidth=2;q.strokeRect(-a/2,-b/2,a,b);q.fillStyle='#4a4038';q.beginPath();q.arc(0,-b/2+12,5.5,0,7);q.fill();q.fillStyle='rgba(140,84,40,.35)';q.fillRect(-1.5,-b/2+16,3,26);q.restore()})}
  let podklad=null,warstwa=null;const kroje=new Map();
  function napis(q,w,s){const g=gdzieS(w),f=FARBY[w.k%4]||FARBY[0];q.save();q.globalCompositeOperation='source-over';q.globalAlpha=1;q.translate(g.x,g.y);q.rotate((los(w.es,2)-.5)*.07);q.textAlign='center';q.textBaseline='middle';
    let k=kroje.get(w.es);if(!k){let px=80;do{px-=2;q.font=`700 ${px}px ${REKA}`}while(q.measureText(w.es).width>g.sz-18&&px>20);kroje.set(w.es,k=px)}q.font=`700 ${k}px ${REKA}`;const d=q.measureText(w.es).width/2+6;if(s.p<1){q.beginPath();q.rect(-d,-g.wy,d*2*s.p,g.wy*2);q.clip()}q.fillStyle=f;q.fillText(w.es,0,2);q.restore()}
  /* szmata: włosie zbiera farbę nierówno, więc między smugami zostają kawałki liter, a część farby rozmazuje się po desce */
  function wytrzyj(q,r,p){const l=ruchy(r);q.save();q.lineCap='round';l.forEach((u,j)=>{const t=kl(p*l.length-j);if(t<=0)return;const dx=u[4]-u[0],dy=u[5]-u[1],m=hypot(dx,dy)||1,nx=-dy/m,ny=dx/m,N=max(2,Math.ceil(t*14)),pas=o=>{q.beginPath();for(let i=0;i<=N;i++){const [x,y]=naLuku(u,t*i/N);q[i?'lineTo':'moveTo'](x+nx*o,y+ny*o)}q.stroke()};
      q.globalCompositeOperation='destination-out';for(let i=0;i<9;i++){const o=(i-4)*7.6,v=los('wl',r.n,j,i);q.globalAlpha=v<.24?.34:.72+v*.26;q.lineWidth=9.6;pas(o)}
      q.globalCompositeOperation='source-over';for(let i=0;i<6;i++){const v=los('sm',r.n,j,i);q.globalAlpha=.05+v*.07;q.strokeStyle=FARBY[floor(v*3.99)];q.lineWidth=5+v*11;pas((i-2.5)*11)}});q.restore()}
  /* wszystko w tej kolejności, w jakiej się działo: słowa, szmata, następne słowa, następna szmata */
  function maluj(st){const {c:k,t}=str[st],q=k.getContext('2d');if(!podklad){podklad=document.createElement('canvas');podklad.width=PW;podklad.height=PH;tlo(podklad.getContext('2d'));warstwa=document.createElement('canvas');warstwa.width=PW;warstwa.height=PH}
    const f=warstwa.getContext('2d');f.clearRect(0,0,PW,PH);const l=(T()?.l||[]).filter(w=>gdzieS(w).st===st&&stan.has(w.es)),R=(T()?.r||[]).filter(r=>r.st===st&&szm.has(r.n));let n=0;const pisz=do_=>{for(const w of l)if((w.od||0)>=n&&(w.od||0)<do_)napis(f,w,stan.get(w.es));n=do_};for(const r of R){pisz(r.n+1);wytrzyj(f,r,szm.get(r.n))}pisz(1e9);
    q.globalAlpha=1;q.drawImage(podklad,0,0);q.drawImage(warstwa,0,0);t.needsUpdate=true}
  /* nowe słowa piszą się po kolei na oczach osoby, która stoi w pobliżu */
  function ruch(dt){const l=T()?.l||[],tu=blisko();let pisze=false,nowe=0;for(const w of l)if(!stan.has(w.es))nowe++;if(stan.size>l.length+5)for(const k of [...stan.keys()])if(!l.some(w=>w.es===k))stan.delete(k);
    const zmien=w=>{brudne[gdzieS(w).st]=1};
    for(const w of l){let s=stan.get(w.es);if(s&&s.od!==(w.od||0)){/* ktoś napisał je jeszcze raz w tym samym miejscu */if(s.od!==undefined)s.p=0;s.od=w.od||0;zmien(w)}
      if(!s){if(!tu||pisze)continue;s={p:nowe>7?1:0,od:w.od||0};stan.set(w.es,s);nowe--;zmien(w);if(s.p<1&&pisarz?.(w.es)===undefined){pisze=true;DZ.slowo?.();if(!w.z&&w.k===nr()&&wolno()&&daleko()<9)glos(w.es)}}
      if(s.p<1){/* własne słowo prowadzi łapa z pędzlem, cudze pisze się samo */const r=pisarz?.(w.es);if(r!==undefined){if(r!==s.p){s.p=kl(r);zmien(w)}if(s.p>=1&&!w.z)okrzyk(w);continue}pisze=true;s.p=kl(s.p+dt/1.1);zmien(w);if(s.p>=1&&!w.z)okrzyk(w)}}
    for(const r of T()?.r||[]){const K=ruchy(r).length,do_=min(1,(r.k??K)/K),p=szm.get(r.n)??0;if(!szm.has(r.n)||p<do_){szm.set(r.n,tu?min(do_,p+dt/(K*.95)):do_);brudne[r.st]=1}}
    if(daleko()<40)for(let i=0;i<STRON;i++)if(brudne[i]){brudne[i]=0;maluj(i)}}
  /* ---------- mieszkańcy ---------- */
  const przy=(id,r=9)=>{const q=npc[id];return q&&q.jest&&!q.wDomu&&hypot(q.x-TABLON.x,q.z-TABLON.z)<r&&hypot(q.x-ja.x,q.z-ja.z)<14};
  /* o chlebie Paco mówi tylko do chwili, gdy ten wróci */
  const glosy=id=>GLOSY[id].filter(l=>!l[0].startsWith('Si vuelve')||!T().l.some(q=>q.es==='el pan'));
  function okrzyk(w){if(cisza>0||!wolno())return;const kto=Object.keys(GLOSY).filter(id=>przy(id,12));if(!kto.length)return;const strona=licz%2?PRZECIW:ZA,id=kto.find(i=>strona.includes(i))||kto[licz%kto.length];const l=glosy(id);licz++;cisza=16;rzuca(id,...l[floor(los(w.es,id)*l.length)])}
  /* wieczorem przychodzi od jednej do trzech osób, każda do swojego kawałka tablicy */
  function ekipa(dz){const s=T(),str4=[0,1,2,3].filter(st=>zywe().filter(w=>gdzieS(w).st===st).length>=3).sort((a,b)=>los('st',dz,a)-los('st',dz,b));if(!str4.length)return[];
    const ile=min(1+floor(los('ilu',dz)*2.99),str4.length*2),l=[];for(let i=0;i<PRZECIW.length&&l.length<ile;i++){const id=PRZECIW[(dz+i)%PRZECIW.length];if(!npc[id]?.jest)continue;const n=l.length,st=str4[n%str4.length],pol=n>=str4.length?1:0,sam=ile<=str4.length;
      l.push({id,t:0,gdzie:{st,u:+((sam?.5+(los('u',dz,n)-.5)*.5:pol?.74:.26)+(los('du',dz,n)-.5)*.06).toFixed(3),v:+(.60+(los('v',dz,n)-.5)*.24).toFixed(3)}})}return l}
  const przyDesce=({st,u})=>{const D=deska(st),a=(u-.5)*TABLON.sz*(tyl(st)?-1:1),b=tyl(st)?-.66:.66,s=sin(D.ry),c=Math.cos(D.ry);return{x:D.x+a*c+b*s,z:D.z-a*s+b*c,k:D.ry+(tyl(st)?0:Math.PI)}};
  /* czy ktoś spoza ich grona patrzy: z bliska wystarczy być obok, z daleka trzeba mieć tablicę przed oczami */
  const widzi=(o,blisko,dal)=>{const a=(TABLICE[0].x+TABLICE[1].x)/2-o.x,b=(TABLICE[0].z+TABLICE[1].z)/2-o.z,d=hypot(a,b);return d<blisko||d<dal&&(sin(o.k||0)*a+Math.cos(o.k||0)*b)/d>.45};
  const patrza=()=>gracze().some(o=>!o.wn&&!o.jask&&!o.lezy&&widzi(o,6,24))||Object.keys(npc).some(id=>{const q=npc[id];return q&&q.jest&&!q.wDomu&&!q.iz&&LUDZIE[id]&&!PATRZA_OK.includes(id)&&widzi(q,4,13)});
  function plan(id,{h,dz}){const s=T();if(!s||!s.n)return null;const i=LUDZIE[id].i,N=s.noc,j=N?.dz===dz&&N.kto.find(q=>q.id===id&&!q.x);/* s.noc liczy gospodarz, więc u wszystkich osób w grze dzieje się to samo */
    if(j){const m=przyDesce(j.g);return N.ok?{...m,pilne:1,zaj:zajecie(id,'borrar',i)}:{...m,k:m.k+Math.PI,pilne:1,zaj:zajecie(id,'disimular',i)}}
    if(h<8.6||h>19.4)return null;const z=floor(h/1.5),B=los('ktora',dz,z)<.5?'B':'';if(los('tab',dz,z)>.62)return null;if(id===ZA[floor(los('za',dz,z)*ZA.length)])return{...MIEJSCE['tablon1'+B],zaj:zajecie(id,'leer',i)};if(id===PRZECIW[floor(los('pr',dz,z)*PRZECIW.length)])return{...MIEJSCE['tablon2'+B],zaj:zajecie(id,'quejarse',i)};return null}
  function rozmowa(dt){dwa-=dt;if(dwa>0||!wolno()||daleko()>10)return;const a=ZA.find(i=>npc[i]?.zaj&&npc[i].zaj===ZAJ[i+'leer']),b=PRZECIW.find(i=>npc[i]?.zaj&&npc[i].zaj===ZAJ[i+'quejarse']);if(!a||!b){dwa=3;return}dwa=70;cisza=max(cisza,12);const p=DWOJE[licz++%DWOJE.length];rzuca(a,...p[0]);setTimeout(()=>{if(wolno()&&daleko()<14)rzuca(b,...p[1])},4300)}
  function opcje(id){const s=T();if(P.intro<2)return[];if(!s||!s.n)return id==='rosa'||P.tabP===S().dz?[]:[{es:'¿Por qué está vacío el tablón de la plaza?',pl:'Dlaczego tablica na placu jest pusta?',f:()=>{P.tabP=S().dz;zapisz();mow(id,'Antes había de todo: fiestas, precios, un gato perdido… Ahora nadie consigue escribir nada.','Kiedyś było tam wszystko: święta, ceny, zaginiony kot… Teraz nikomu nie udaje się niczego napisać.')}}];
    if((P.tabQ??={})[id]===S().dz)return[];const nie=PRZECIW.includes(id),lub=(n,es,po)=>()=>{lubGo(id,n);zapisz();mow(id,es,po)};
    return[{es:'¿Qué piensas del tablón?',pl:'Co myślisz o tablicy na placu?',f:()=>{P.tabQ[id]=S().dz;zapisz();mow(id,...ZDANIE[id],nie?[
      {es:'Entiendo que te moleste.',pl:'Rozumiem, że Ci to przeszkadza.',f:lub(1,'Gracias. Casi nadie lo pregunta.','Dziękuję. Mało kto o to pyta.')},
      {es:'Las palabras son de todos.',pl:'Słowa należą do wszystkich.',f:lub(-1,'De todos, sí. Y los disgustos, también.','Do wszystkich, tak. Zmartwienia też.')},
      ...(s.b===id?[{es:'¿Por qué borras el tablón?',pl:'Dlaczego ścierasz tablicę?',f:lub(0,'Paso el trapo una vez por noche. Así duermo mejor. Pero tú puedes escribir encima.','Przecieram ją raz na noc. Lepiej wtedy śpię. Ale możesz napisać wszystko od nowa.')}]:[]),
      {es:'Mi abuela es un tablón.',pl:'Moja babcia jest tablicą.',f:lub(0,'Pues salúdala de mi parte.','To pozdrów ją ode mnie.')}]:[
      {es:'¡A mí también me gusta!',pl:'Mnie też się podoba!',f:lub(1,'Entonces sigue buscando. Aquí hay sitio de sobra.','To szukaj dalej. Miejsca tu nie brakuje.')},
      {es:'¿Y los que están en contra?',pl:'A co z tymi, którzy są przeciw?',f:lub(0,'Tendrán sus razones. Pregúntales con calma.','Pewnie mają powody. Zapytaj ich spokojnie.')},
      {es:'El tablón sabe a queso.',pl:'Tablica smakuje serem.',f:lub(0,'¿A queso? Eso pregúntaselo a los ratones.','Serem? O to zapytaj myszy.')}])}}]}
  /* zaczepka przechodnia, czasem o tablicy */
  function wola(id){const q=npc[id],s=T();if(!s?.n||!GLOSY[id]||id==='rosa'||hypot(q.x-TABLON.x,q.z-TABLON.z)>15||los(id,s.n,floor(S().h))>.4)return null;const w=s.l.at(-1);const g=glosy(id);return w?g[s.n%g.length]:null}
  /* ---------- kliknięte słowo ---------- */
  /* na które słowo pada wzrok albo palec: promień przebija deskę, a na desce każde słowo ma swoje pole */
  function naDeske(){const {o,d}=promien();let naj=null;for(let n=0;n<TABLICE.length;n++){const D=TABLICE[n],nx=sin(D.ry),nz=Math.cos(D.ry),m=d.x*nx+d.z*nz,od=(o.x-D.x)*nx+(o.z-D.z)*nz;if(Math.abs(m)<.05)continue;const t=-(od-Math.sign(od)*.036)/m;if(t<.2||naj&&t>naj.t)continue;const x=o.x+d.x*t-D.x,z=o.z+d.z*t-D.z,y=o.y+d.y*t-(W.ziemia(D.x,D.z)+TABLON.y),a=x*nz-z*nx;if(Math.abs(a)>TABLON.sz/2+.1||Math.abs(y)>TABLON.wy/2+.1)continue;const st=n+(od<0?2:0);naj={t,st,D,strona:Math.sign(od),px:((od<0?-a:a)/TABLON.sz+.5)*PW,py:(.5-y/TABLON.wy)*PH}}
    return naj}
  function podPromieniem(){const naj=naDeske();if(!naj)return null;let w=null,q0=1e9;for(const q of T()?.l||[]){const g=gdzieS(q);if(g.st!==naj.st||!stan.has(q.es))continue;const dx=max(0,Math.abs(naj.px-g.x)-min(g.sz-18,q.es.length*31)/2),dy=max(0,Math.abs(naj.py-g.y)-g.wy*.34),r=hypot(dx,dy);if(r<26&&r<q0){q0=r;w=q}}return w?{...naj,w}:null}
  const naDesce=(st,x,y,od=.05)=>{const D=deska(st),a=(x/PW-.5)*TABLON.sz*(tyl(st)?-1:1),b=tyl(st)?-od:od;return new THREE.Vector3(D.x+a*Math.cos(D.ry)+b*sin(D.ry),W.ziemia(D.x,D.z)+TABLON.y+(.5-y/PH)*TABLON.wy,D.z-a*sin(D.ry)+b*Math.cos(D.ry))};
  function pioro(w,p){const g=gdzieS(w),q=str[g.st].c.getContext('2d'),k=kroje.get(w.es)||44;q.save();q.font=`700 ${k}px ${REKA}`;const d=q.measureText(w.es).width/2+2;q.restore();const a=(los(w.es,2)-.5)*.07,u=(p*2-1)*d,v=sin(p*w.es.length*5.2)*k*.20+sin(p*w.es.length*2.1)*k*.07+k*.06;return naDesce(g.st,g.x+u*Math.cos(a)-v*sin(a),g.y+u*sin(a)+v*Math.cos(a),.05)}
  function przetlumacz(w){const g=gdzieS(w),p=naDesce(g.st,g.x,g.y-g.wy*.36,.09);dymek.pokaz(w.es,P.slowa[w.es]||pl(w.es)||'…',p,deska(g.st).ry+(tyl(g.st)?Math.PI:0),hypot(p.x-ja.x,p.z-ja.z),ja);if(wolno())glos(w.es)}
  /* dotknięte starte słowo przypomina się po kawałku; wraca, gdy ktoś je powie albo napisze (talia.js) */
  const pam=new Map();function przypomnij(w){const n=(pam.get(w.es)||0)+1,p=w.es.includes(' ')?w.es.indexOf(' ')+1:0,k=p+n*2;pam.set(w.es,n);doSiebie(k>=w.es.length||n>3?`Aquí ponía «${w.es}».`:`Aquí ponía algo que empezaba por «${w.es.slice(0,k)}…».`)}
  /* ---------- reguły gospodarza ---------- */
  const DA=es=>!!es&&es.length<=34&&/^[\p{L}\d ,.'¡!¿?()-]+$/u.test(es),wolnych=st=>st>=0&&st<STRON?ILE-(T()?.l||[]).filter(w=>floor(w.s/ILE)===st).length:0;
  function regula(kto,d){const es=String(d.es||'').trim();if(!DA(es))return;const s=S(),b=s.tablon??={l:[],n:0,d:0},f=b.l.find(q=>q.es===es);if(f){if(f.z&&d.wroc){f.z=0;f.k=kto;f.od=(b.rn||0)+1}return}if(d.wroc)return;
    const zaj=new Set(b.l.map(q=>q.s));let pole=0;/* st: strona deski, przy której ktoś stoi z pędzlem */if(Number.isInteger(d.st)&&wolnych(d.st))pole=d.st*ILE;while(zaj.has(pole))pole++;if(pole>=ILE*STRON)pole=b.l.shift().s;b.n++;b.l.push({es,k:kto,s:pole,z:0,od:(b.rn||0)+1})}
  const zatrzyj=r=>{for(const w of T().l)if(!w.z&&(w.od||0)<=r.n&&starte(w,r)>.5)w.z=r.n};
  const nowaSzmata=(g,dz,k)=>{const b=T(),r={...g,d:dz,n:b.rn=(b.rn||0)+1,k};b.r=[...(b.r||[]),r];/* najstarsze smugi giną razem z tym, czego nikt sobie nie przypomniał */while(b.r.length>18){const st=b.r.shift();b.l=b.l.filter(w=>w.z!==st.n)}return r};
  /* przyłapana osoba coś mówi do tego, kto właśnie nadszedł; raz na wieczór */
  let okB=0,mowil=0;function nakryty(){const N=T()?.noc,ok=N?.ok||0;if(okB&&!ok&&N&&mowil!==N.dz&&wolno()){const j=N.kto.find(q=>!q.x&&npc[q.id]?.jest&&hypot(npc[q.id].x-ja.x,npc[q.id].z-ja.z)<15);if(j){mowil=N.dz;cisza=max(cisza,9);setTimeout(()=>{if(wolno())rzuca(j.id,...NAKRYTY[floor(los('nakryty',N.dz)*NAKRYTY.length)])},700)}}okB=ok}
  function noc(dt){const s=S(),b=T();if(!b)return;
    if(b.sp!==s.dz){/* przespany wieczór: nikt nie patrzył, więc kawałek tablicy jest rano starty */if(b.sp&&b.d<b.sp&&s.dz>b.sp&&zywe().length>=4){for(const j of ekipa(b.sp).slice(0,2)){const r=nowaSzmata(j.gdzie,b.sp);r.k=ruchy(r).length;zatrzyj(r);b.b=j.id}b.d=b.sp;rozglos()}b.sp=s.dz;nocna=null}
    if(s.h<19.8||s.h>22.4){nocna=null;spokoj=9;if(b.noc){b.noc=null;rozglos()}return}
    if(!nocna){if(b.d===s.dz||zywe().length<4)return;nocna={dz:s.dz,kto:ekipa(s.dz)};b.noc={dz:s.dz,ok:0,kto:nocna.kto.map(j=>({id:j.id,g:j.gdzie,x:0}))};rozglos()}
    spokoj=patrza()?0:spokoj+dt;const ok=spokoj>=1.5?1:0;if(b.noc&&b.noc.ok!==ok){b.noc.ok=ok;rozglos()}
    for(const j of nocna.kto){if(j.koniec)continue;if(j.gotowe){if((j.gotowe+=dt)>2.2){j.koniec=1;const q=b.noc?.kto.find(q=>q.id===j.id);if(q){q.x=1;rozglos()}}continue}if(spokoj<2.4||npc[j.id]?.zaj!==ZAJ[j.id+'borrar'])continue;j.t+=dt;if(j.t<.95)continue;j.t=0;
      j.r??=nowaSzmata(j.gdzie,s.dz,0);j.r.k++;b.d=s.dz;b.b=j.id;zatrzyj(j.r);if(j.r.k>=ruchy(j.r).length)j.gotowe=.01;rozglos()}}
  return{
    ustaw(){if(!c)postaw();if(!gosc()&&!T()){S().tablon={l:[],n:0,d:0}}const b=T();if(b&&!gosc()&&!b.r){b.r=[];b.rn=0;for(const w of b.l)w.z=0}for(const w of b?.l||[])stan.set(w.es,{p:1,od:w.od||0});for(const r of b?.r||[])szm.set(r.n,1);brudne=[1,1,1,1]},
    zajTest:(id,co)=>zajecie(id,co,LUDZIE[id].i),
    /* dla łapy z pędzlem (talia.js): da(es) – czy takie słowo się tu pisze, pioro – gdzie jest włosie, gdy napisana jest część p słowa */
    da:es=>DA(es),wolnych,naDeske,pioro,pisarz(f){pisarz=f},
    regula,plan,opcje,wola,przypomnij,przetlumacz,podPromieniem,naDesce,gdzieS,stan,szm,starte,ekipa,patrza,maluj,dymek:()=>dymek?.stan(),nocna:()=>nocna&&{...nocna,spokoj},
    /* klika się w samo słowo: dymek z tłumaczeniem, a przy startym – zgadywanie, co tu było */
    oferty(daje,patrzy,of,wn){if(wn||daleko()>22)return;const r=podPromieniem();if(!r)return;const g=gdzieS(r.w),p=naDesce(r.st,g.x,g.y,.05),w=patrzy(p.x,p.y,p.z,4.8,.30,[.06,.06,.25]);patrzy.p=[p.x,p.y-.16,p.z];patrzy.c=[r.D.x+(p.x-r.D.x)+sin(r.D.ry)*r.strona*.5,p.z+Math.cos(r.D.ry)*r.strona*.5,3];
      daje(w&&w+.12,()=>r.w.z?of('el tablón','tablica ogłoszeń','¿Qué ponía aquí?',()=>przypomnij(r.w)):of(r.w.es,P.slowa[r.w.es]||pl(r.w.es)||'',dymek.stan()?.es===r.w.es&&!dymek.stan().gasnie?'Cerrar':'Lee',()=>przetlumacz(r.w)))},
    tyk(dt,jas=1){if(!c)return;dymek.tyk(dt,ja,jas);cisza-=dt;ruch(dt);rozmowa(dt);odliczanie+=dt;if(odliczanie>=.3){if(!gosc())noc(odliczanie);nakryty();odliczanie=0}}}}
