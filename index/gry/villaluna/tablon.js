/* Tablica ogłoszeń na środku placu. Kiedyś było tu wszystko: ceny, święta, zaginiony kot. Zostały gwoździe i jasne ślady
   po kartkach, bo nikt nie umie już niczego zapisać. Każde słowo odkryte przez osobę grającą pojawia się tu samo i zostaje.
   Jedni się cieszą, inni wolą spokój, a wieczorem ktoś z nich ściera jedno słowo. Wraca, gdy ktoś sobie je przypomni. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {MIEJSCE} from './obejscia.js';
import {REKA} from './pismo.js';
const {THREE,macierz}=X,{min,max,floor,sin,hypot}=Math,kl=(x,a=0,b=1)=>min(b,max(a,x));
export const TABLON={x:-2.9,z:3.9,ry:-.64,y:1.58,sz:2.5,wy:1.40};
const KOL=4,RZ=8,ILE=KOL*RZ,PW=1180,PH=660,FARBY=['#1c4f9c','#a63a22','#2c6b3c','#74367a'];
const los=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
/* pierwsze słowa trafiają na środek, następne coraz dalej, więc żadne nie zmienia miejsca */
const POLA=[...Array(ILE).keys()].sort((a,b)=>{const o=i=>hypot((i%KOL-1.5)*1.5,floor(i/KOL)-3.2)+los('p',i)*2.2;return o(a)-o(b)});
const ZA=['paco','ines','luis','kram','duende'],PRZECIW=['maria','pedro','luz'];
/* okrzyki, gdy na tablicy pojawia się nowe słowo */
export const GLOSY={
 paco:[['¡Mira! ¡Otra palabra! ¡Y no se borra!','Patrz! Kolejne słowo! I się nie ściera!'],['Esa palabra la decía mi abuela.','To słowo mówiła moja babcia.'],['Si vuelve «pan», invito a todos.','Jeśli wróci „pan”, stawiam wszystkim.']],
 ines:[['¡Otra palabra! Pronto podré repartir cartas de verdad.','Kolejne słowo! Niedługo będę roznosić prawdziwe listy.'],['Qué bien se lee desde aquí.','Jak dobrze to stąd widać.']],
 luis:[['Mañana lo enseño en clase.','Jutro pokażę to na lekcji.'],['Despacio, de una en una. Así se vuelve a leer.','Powoli, po jednym. Tak się wraca do czytania.']],
 kram:[['¡Qué alegría! Mañana pongo los precios por escrito.','Co za radość! Jutro wypiszę ceny.'],['¡Esa palabra es gratis!','To słowo jest gratis!']],
 duende:[['Otra vez, otra vez… Me gusta cómo suena.','Jeszcze raz, jeszcze raz… Podoba mi się, jak to brzmi.'],['Buenos días, palabra.','Dzień dobry, słowo.']],
 maria:[['¿Otra? Estábamos tan tranquilos…','Znowu? Było tak spokojnie…'],['No me gusta. Primero una palabra, luego las preguntas.','Nie podoba mi się to. Najpierw słowo, potem pytania.']],
 pedro:[['¡Ese tablón lo hice para avisos, no para líos!','Zrobiłem tę tablicę na ogłoszenia, nie na kłopoty!'],['Vale, vale… Pero yo no he escrito nada, ¿eh?','Dobra, dobra… Ale ja nic nie napisałem, jasne?']],
 luz:[['Demasiado deprisa. Las palabras también queman.','Za szybko. Słowa też parzą.'],['Mmm. Esa podía esperar.','Mhm. To mogło zaczekać.']],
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
 maria:['No me gusta. Si vuelven todas, también vuelve una que no quiero leer.','Nie podoba mi się. Jeśli wrócą wszystkie, wróci też jedno, którego nie chcę czytać.'],
 pedro:['Me pone nervioso. Lo escrito se queda, y entonces hay que arreglar lo que está mal.','Denerwuje mnie. Co napisane, zostaje, i wtedy trzeba naprawić to, co złe.'],
 luz:['Ve con cuidado. Aquí muchos duermen bien porque no leen.','Ostrożnie. Wielu tu dobrze śpi, bo nie czyta.'],
 ladron:['Me gusta más de lo que digo. Pero si falta una palabra, me mirarán a mí.','Podoba mi się bardziej, niż przyznaję. Ale gdy zniknie jakieś słowo, wszyscy spojrzą na mnie.'],
 mar:['No lo sé. Unos días quiero leerlo todo, y otros miro al mar.','Nie wiem. Raz chcę przeczytać wszystko, a raz patrzę w morze.']};
/* dwoje przy tablicy: ktoś zadowolony i ktoś, kto wolałby ciszę */
export const DWOJE=[
 [['¡Mira cuántas!','Patrz, ile ich!'],['Las veo, las veo. Ese es el problema.','Widzę, widzę. W tym problem.']],
 [['Ayer había menos.','Wczoraj było mniej.'],['Y ayer se estaba mejor.','I wczoraj było lepiej.']],
 [['¿Cuál te gusta más?','Które podoba Ci się najbardziej?'],['El sitio vacío de la esquina.','Puste miejsce w rogu.']],
 [['No muerden, ¿sabes?','Nie gryzą, wiesz?'],['Todavía no.','Jeszcze nie.']],
 [['Esta ya la sé leer.','To już umiem przeczytać.'],['Pues léela bajito.','To czytaj po cichu.']]];
/* zajęcia przy tablicy: czytanie, narzekanie i ścieranie; każde da się sfotografować */
const ZAJ={};
const zajecie=(id,co,i)=>ZAJ[id+co]??={
 leer:{v:['leer','czytać'],zd:[`${i} está leyendo el tablón.`,`${i} czyta tablicę na placu.`],k:[0,.72,.30],rz:{},r:t=>({n:-.10,obr:.16*sin(t*.55),l:-.06,p:-.75-.25*max(0,sin(t*.8)),skok:.015*max(0,sin(t*3.1))})},
 quejarse:{v:['quejarse','narzekać'],zd:[`${i} se está quejando del tablón.`,`${i} narzeka na tablicę.`],k:[0,.72,.30],rz:{},r:t=>({obr:.20*sin(t*3.6)*(sin(t*.7)>0?1:.15),l:-.55-.35*max(0,sin(t*2.3)),p:-.55-.35*max(0,sin(t*2.3+1)),poch:.05})},
 borrar:{v:['borrar','ścierać, wymazywać'],zd:[`${i} está borrando una palabra del tablón.`,`${i} ściera słowo z tablicy.`],k:[.12,1.0,.42],
  rz:{szmata(){X.daj('kolor',new THREE.SphereGeometry(.085,12,8).scale(1.3,.8,.35),0,0,0,0,0,0,0xd8cdb4)}},r(t,u){u.szmata.position.set(-.19*u.h+.09*sin(t*5),.72*u.h+.05*sin(t*1.3),.335*u.h);u.chwyt(2,0,0,-.05,u.szmata);return{p:-2,l:-.1,obr:.05*sin(t*5),poch:.04}}}}[co];
export const SLOWA_TABLONU=()=>[['el tablón','tablica ogłoszeń'],['leer','czytać'],['quejarse','narzekać'],['borrar','ścierać, wymazywać'],['el clavo','gwóźdź']];

export function stworzTablon({P,S,ja,npc,LUDZIE,el,esT,gzik,arkusz,zapytaj,mow,rzuca,lubGo,dostan,zapisz,zrob,rozglos,gosc,wolno,pl,DZ,$,glos,nr}){
  const T=()=>S()?.tablon,zywe=()=>(T()?.l||[]).filter(q=>!q.z),stan=new Map();let c=null,t=null,brudne=true,cisza=6,dwa=20,odliczanie=0,kol=null,licz=0;
  const daleko=()=>hypot(ja.x-TABLON.x,ja.z-TABLON.z),blisko=()=>!ja.jask&&daleko()<13;
  /* ---------- deska i słowa ---------- */
  function postaw(){c=document.createElement('canvas');c.width=PW;c.height=PH;t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.MeshStandardMaterial({map:t,roughness:.92});
    // słowa są tylko z przodu; z tyłu zostają gołe deski
    {const p=new THREE.Mesh(new THREE.PlaneGeometry(TABLON.sz,TABLON.wy),m);p.applyMatrix4(macierz(TABLON.x,W.ziemia(TABLON.x,TABLON.z)+TABLON.y,TABLON.z,TABLON.ry).multiply(macierz(0,0,.036)));p.receiveShadow=true;X.scena.add(p)}
    const f=document.fonts;f?.load?.('700 44px Caveat').then(()=>{brudne=true},()=>{})}
  function tlo(q){q.globalAlpha=1;for(let i=0;i<5;i++){q.fillStyle=['#e6dcc2','#eadfc6','#e2d6ba','#e9dec4','#e4d9be'][i];q.fillRect(0,i*PH/5,PW,PH/5+1);q.fillStyle='rgba(96,70,40,.30)';q.fillRect(0,i*PH/5,PW,3)}
    for(let i=0;i<150;i++){q.fillStyle=`rgba(120,88,48,${.03+los('s',i)*.07})`;q.fillRect(los('x',i)*PW,los('y',i)*PH,60+los('d',i)*260,1.5)}
    // jaśniejsze ślady po kartkach i gwoździe, na których wisiały
    [[70,60,190,250,-.03],[330,40,250,150,.02],[660,70,170,230,.025],[900,50,210,160,-.02],[120,380,230,190,.03],[430,330,180,250,-.025],[690,370,240,170,.015],[980,300,150,220,-.03]].forEach(([x,y,a,b,r])=>{q.save();q.translate(x+a/2,y+b/2);q.rotate(r);q.fillStyle='rgba(255,251,238,.42)';q.fillRect(-a/2,-b/2,a,b);q.strokeStyle='rgba(110,84,50,.16)';q.lineWidth=2;q.strokeRect(-a/2,-b/2,a,b);q.fillStyle='#4a4038';q.beginPath();q.arc(0,-b/2+12,5.5,0,7);q.fill();q.fillStyle='rgba(140,84,40,.35)';q.fillRect(-1.5,-b/2+16,3,26);q.restore()})}
  let podklad=null;
  function maluj(){const q=c.getContext('2d');if(!podklad){podklad=document.createElement('canvas');podklad.width=PW;podklad.height=PH;tlo(podklad.getContext('2d'))}q.globalAlpha=1;q.drawImage(podklad,0,0);
    for(const w of T()?.l||[]){const s=stan.get(w.es);if(!s)continue;const i=POLA[w.s%ILE],sz=PW/KOL,wy=(PH-24)/RZ,x=(i%KOL+.5)*sz+(los(w.es)-.5)*14,y=12+(floor(i/KOL)+.5)*wy;q.save();q.translate(x,y);q.rotate((los(w.es,2)-.5)*.07);
      let px=78;q.textAlign='center';q.textBaseline='middle';do{q.font=`700 ${px}px ${REKA}`;px-=2}while(q.measureText(w.es).width>sz-18&&px>20);const d=q.measureText(w.es).width/2+6,f=FARBY[w.k%4]||FARBY[0];
      if(s.p<1){q.beginPath();q.rect(-d,-wy,d*2*s.p,wy*2);q.clip()}
      if(s.m<1){q.globalAlpha=1-s.m;q.fillStyle=f;q.fillText(w.es,0,2)}
      // po starciu zostaje smuga: widać, że coś tu było
      if(s.m>0){q.globalAlpha=.17*s.m;q.strokeStyle=f;q.lineCap='round';q.lineWidth=28;for(let j=0;j<3;j++){q.beginPath();q.moveTo(-d*.9,-17+j*17);q.quadraticCurveTo(0,-28+j*18+los(w.es,j)*12,d*.9,-14+j*16);q.stroke()}}
      q.restore()}
    t.needsUpdate=true}
  /* nowe słowa piszą się po kolei na oczach osoby, która stoi w pobliżu */
  function ruch(dt){const l=T()?.l||[],tu=blisko();let pisze=false,nowe=0;for(const w of l)if(!stan.has(w.es))nowe++;if(stan.size>l.length+5)for(const k of [...stan.keys()])if(!l.some(w=>w.es===k))stan.delete(k);
    for(const w of l){let s=stan.get(w.es);if(!s){if(!tu||pisze)continue;s={p:nowe>7?1:0,m:w.z?1:0,k:w.s};stan.set(w.es,s);nowe--;brudne=true;if(s.p<1){pisze=true;DZ.slowo?.();if(!w.z&&w.k===nr()&&wolno()&&daleko()<9)glos(w.es)}}
      if(!w.z&&s.m>0&&s.p>=1){s.m=0;s.p=0}
      if(s.p<1){pisze=true;s.p=kl(s.p+dt/1.1);brudne=true;if(s.p>=1&&!w.z)okrzyk(w)}
      if(w.z&&s.m<1){s.m=tu?kl(s.m+dt/2.2):1;brudne=true}}
    if(brudne&&(tu||daleko()<40)){brudne=false;maluj()}}
  /* ---------- mieszkańcy ---------- */
  const przy=(id,r=9)=>{const q=npc[id];return q&&q.jest&&!q.wDomu&&hypot(q.x-TABLON.x,q.z-TABLON.z)<r&&hypot(q.x-ja.x,q.z-ja.z)<14};
  /* o chlebie Paco mówi tylko do chwili, gdy ten wróci */
  const glosy=id=>GLOSY[id].filter(l=>!l[0].startsWith('Si vuelve')||!T().l.some(q=>q.es==='el pan'));
  function okrzyk(w){if(cisza>0||!wolno())return;const kto=Object.keys(GLOSY).filter(id=>przy(id,12));if(!kto.length)return;const strona=licz%2?PRZECIW:ZA,id=kto.find(i=>strona.includes(i))||kto[licz%kto.length];const l=glosy(id);licz++;cisza=16;rzuca(id,...l[floor(los(w.es,id)*l.length)])}
  /* kto dziś przychodzi: rano i po południu jedna zadowolona osoba i jedna niechętna, wieczorem ktoś ze szmatką */
  const zly=dz=>PRZECIW[dz%PRZECIW.length];
  function plan(id,{h,dz}){const s=T();if(!s||!s.n)return null;const i=LUDZIE[id].i;if(id===zly(dz)&&h>=19.8&&h<20.75&&s.d!==dz&&zywe().length>=4)return{...MIEJSCE.tablon3,pilne:1,zaj:zajecie(id,'borrar',i)};
    if(h<8.6||h>19.4)return null;const z=floor(h/1.5);if(los('tab',dz,z)>.62)return null;if(id===ZA[floor(los('za',dz,z)*ZA.length)])return{...MIEJSCE.tablon1,zaj:zajecie(id,'leer',i)};if(id===PRZECIW[floor(los('pr',dz,z)*PRZECIW.length)])return{...MIEJSCE.tablon2,zaj:zajecie(id,'quejarse',i)};return null}
  function rozmowa(dt){dwa-=dt;if(dwa>0||!wolno()||daleko()>10)return;const a=ZA.find(i=>npc[i]?.zaj&&npc[i].zaj===ZAJ[i+'leer']),b=PRZECIW.find(i=>npc[i]?.zaj&&npc[i].zaj===ZAJ[i+'quejarse']);if(!a||!b){dwa=3;return}dwa=70;cisza=max(cisza,12);const p=DWOJE[licz++%DWOJE.length];rzuca(a,...p[0]);setTimeout(()=>{if(wolno()&&daleko()<14)rzuca(b,...p[1])},4300)}
  function opcje(id){const s=T();if(P.intro<2)return[];if(!s||!s.n)return id==='rosa'||P.tabP===S().dz?[]:[{es:'¿Por qué está vacío el tablón de la plaza?',pl:'Dlaczego tablica na placu jest pusta?',f:()=>{P.tabP=S().dz;zapisz();mow(id,'Antes había de todo: fiestas, precios, un gato perdido… Ahora nadie consigue escribir nada.','Kiedyś było tam wszystko: święta, ceny, zaginiony kot… Teraz nikomu nie udaje się niczego napisać.')}}];
    if((P.tabQ??={})[id]===S().dz)return[];const nie=PRZECIW.includes(id),lub=(n,es,po)=>()=>{lubGo(id,n);zapisz();mow(id,es,po)};
    return[{es:'¿Qué piensas del tablón?',pl:'Co myślisz o tablicy na placu?',f:()=>{P.tabQ[id]=S().dz;zapisz();mow(id,...ZDANIE[id],nie?[
      {es:'Entiendo que te moleste.',pl:'Rozumiem, że Ci to przeszkadza.',f:lub(1,'Gracias. Casi nadie lo pregunta.','Dziękuję. Mało kto o to pyta.')},
      {es:'Las palabras son de todos.',pl:'Słowa należą do wszystkich.',f:lub(-1,'De todos, sí. Y los disgustos, también.','Do wszystkich, tak. Zmartwienia też.')},
      ...(s.b===id?[{es:'¿Por qué borras palabras?',pl:'Dlaczego ścierasz słowa?',f:lub(0,'Una por noche. Así duermo mejor. Pero tú puedes escribirla otra vez.','Jedno na noc. Lepiej wtedy śpię. Ale możesz napisać je od nowa.')}]:[]),
      {es:'Mi abuela es un tablón.',pl:'Moja babcia jest tablicą.',f:lub(0,'Pues salúdala de mi parte.','To pozdrów ją ode mnie.')}]:[
      {es:'¡A mí también me gusta!',pl:'Mnie też się podoba!',f:lub(1,'Entonces sigue buscando. Aquí hay sitio de sobra.','To szukaj dalej. Miejsca tu nie brakuje.')},
      {es:'¿Y los que están en contra?',pl:'A co z tymi, którzy są przeciw?',f:lub(0,'Tendrán sus razones. Pregúntales con calma.','Pewnie mają powody. Zapytaj ich spokojnie.')},
      {es:'El tablón sabe a queso.',pl:'Tablica smakuje serem.',f:lub(0,'¿A queso? Eso pregúntaselo a los ratones.','Serem? O to zapytaj myszy.')}])}}]}
  /* zaczepka przechodnia, czasem o tablicy */
  function wola(id){const q=npc[id],s=T();if(!s?.n||!GLOSY[id]||id==='rosa'||hypot(q.x-TABLON.x,q.z-TABLON.z)>15||los(id,s.n,floor(S().h))>.4)return null;const w=s.l.at(-1);const g=glosy(id);return w?g[s.n%g.length]:null}
  /* ---------- kartka po podejściu ---------- */
  function karta(){const l=T()?.l||[],d=el('div','deska'),h=el('h2','maly','El tablón');h.lang='es';d.append(h);const st=l.filter(q=>q.z);
    if(!l.length)d.append(esT('No hay nada escrito. Solo clavos viejos y las marcas de los papeles.'));
    if(st.length){d.append(esT(st.length>1?'Alguien ha borrado palabras. ¿Las recuerdas?':'Alguien ha borrado una palabra. ¿La recuerdas?'));const r=el('div','rzad');r.append(gzik('¡Sé la palabra!',()=>{$('arkusz').hidden=true;przypomnij(st[0])},'wazny'));d.append(r)}
    if(l.length)d.append(esT([...l].reverse().filter(w=>!w.z).map(w=>w.es).join(' · ')),el('p','',`Palabras que han vuelto: ${T().n}.`));
    d.append(gzik('Cerrar',()=>{$('arkusz').hidden=true}));arkusz(d)}
  function przypomnij(w){zapytaj({es:w.es,pl:P.slowa[w.es]||pl(w.es)||'…',tytul:'¿Qué palabra falta?'},()=>{zrob('tablon',{es:w.es,wroc:1});dostan({monety:3},true);cisza=0})}
  /* ---------- reguły gospodarza ---------- */
  function regula(kto,d){const es=String(d.es||'').trim();if(!es||es.length>34||!/^[\p{L}\d ,.'¡!¿?()-]+$/u.test(es))return;const s=S(),b=s.tablon??={l:[],n:0,d:0},f=b.l.find(q=>q.es===es);if(f){if(f.z&&d.wroc){f.z=0;f.k=kto}return}if(d.wroc)return;
    const pole=b.l.length<ILE?b.l.length:b.l.shift().s;b.n++;b.l.push({es,k:kto,s:pole,z:0})}
  function scieraj(){const s=S(),b=T();if(!b||s.h<19.9||s.h>21||b.d===s.dz)return;const l=zywe();if(l.length<4)return;const id=zly(s.dz),q=npc[id],r=q?.zaj&&q.zaj===ZAJ[id+'borrar'];kol=r?(kol||0)+1:0;if(kol<4&&s.h<20.78)return;const w=l[floor(Math.random()*Math.ceil(l.length/2))];w.z=s.dz;b.d=s.dz;b.b=id;kol=0;rozglos()}
  return{
    ustaw(){if(!c)postaw();if(!gosc()&&!T()){const l=Object.keys(P.slowa||{}).slice(-24);S().tablon={l:[],n:0,d:0};for(const es of l)regula(0,{es})}for(const w of T()?.l||[])stan.set(w.es,{p:1,m:w.z?1:0});brudne=true},
    /* każde nowe słowo z notesu trafia na plac */
    zajTest:(id,co)=>zajecie(id,co,LUDZIE[id].i),slowo(es){if(c&&S())zrob('tablon',{es})},
    regula,plan,opcje,wola,karta,przypomnij,stan,
    oferty(daje,patrzy,of,wn){if(wn||daleko()>4.6||(ja.x-TABLON.x)*sin(TABLON.ry)+(ja.z-TABLON.z)*Math.cos(TABLON.ry)<.1)return;const y=W.ziemia(TABLON.x,TABLON.z),w=patrzy(TABLON.x,y+1.5,TABLON.z,4.6,.55,[.95,.7,.8]);const q=daleko()||1;patrzy.p=[TABLON.x+(ja.x-TABLON.x)/q*.4,y+.70,TABLON.z+(ja.z-TABLON.z)/q*.4];daje(w,()=>of('el tablón','tablica ogłoszeń','Lee',karta))},
    tyk(dt){if(!c)return;cisza-=dt;ruch(dt);rozmowa(dt);odliczanie-=dt;if(odliczanie<=0){odliczanie=1;if(!gosc())scieraj()}}}}
