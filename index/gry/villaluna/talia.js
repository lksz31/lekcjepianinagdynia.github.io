/* Pisanie na tablicy, bez okien i przycisków (życzenie OP). Wystarczy podejść i spojrzeć na deskę: łapa otwiera notes, wyciąga z niego
   polaroidy z nowymi słowami i trzyma je w wachlarzu, a druga bierze pędzel. Chodzi się przy tym normalnie. Mówi się po hiszpańsku,
   co jest na którymś zdjęciu, a postać sama podchodzi i maluje słowo litera po literze. Kto odwróci wzrok, chowa zdjęcia.
   Podpowiedź i to, co gra usłyszała, widać ołówkiem pod zdjęciem. Bez mikrofonu: Enter (albo dotknięte zdjęcie) i pisze się tam samo.
   Za każde słowo ktoś zostawia w lacie na słupku parę monet, a kto cieszy się z tablicy, lubi piszącą osobę trochę bardziej.
   Gdy pan Luis ma czas, przychodzi i podpowiada: najpierw początek słowa, potem całe do powtórzenia. */
import {graj} from './nagrania.js';
import * as X from './silnik.js';
import * as W from './swiat.js';
import {TABLICE} from './obejscia.js';
import {TABLON} from './tablon.js';
import {OMIJAJ,odswiezSiatke} from './chodzenie.js';
import {REKA} from './pismo.js';
const {THREE,daj,grupa,walec,klocek}=X,{min,max,hypot,sin,cos,PI,exp,floor,abs}=Math,kl=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const obr=(a,b,t)=>a+Math.atan2(sin(b-a),cos(b-a))*t;
const ILE=5,SW=256,SH=334,PR=SH/SW,FARBY=[0x1c4f9c,0xa63a22,0x2c6b3c,0x74367a],ZA=['paco','ines','luis','kram','duende','nico'],PRZECIW=['maria','pedro','luz','carmen'];
const los=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
/* a: w prawo wzdłuż deski, b: odległość od niej */
export const przyDesce=(st,a,b)=>{const D=TABLICE[st&1],t=st>1?-1:1,s=sin(D.ry),c=cos(D.ry);return{x:D.x+t*(a*c+b*s),z:D.z+t*(b*c-a*s),k:D.ry+(st>1?0:PI)}};
const naBoku=(st,x,z)=>{const D=TABLICE[st&1],t=st>1?-1:1,s=sin(D.ry),c=cos(D.ry),u=x-D.x,v=z-D.z;return[t*(u*c-v*s),t*(u*s+v*c)]};
export const DZIEKI={
 paco:['¡Qué bien! Mañana leo el tablón con el café.','Świetnie! Jutro poczytam tablicę przy kawie.'],
 ines:['Gracias por escribir. He dejado unos céntimos en la lata.','Dziękuję za pisanie. Zostawiłam w puszce parę groszy.'],
 luis:['Buena letra. Así da gusto leer.','Ładne pismo. Aż miło czytać.'],
 kram:['Cada palabra tuya me ayuda a vender. ¡Gracias!','Każde Twoje słowo pomaga mi sprzedawać. Dziękuję!'],
 duende:['¡Otra, otra! Escribe una que haga ruido.','Jeszcze, jeszcze! Napisz takie, które hałasuje.'],
 nico:['¿Me enseñas a escribir una? Solo una.','Nauczysz mnie pisać jedno? Tylko jedno.']};
export const LUIS={
 pomoc:['¿Te ayudo? Tú miras la foto y yo te digo cómo empieza.','Pomóc Ci? Ty patrzysz na zdjęcie, a ja mówię, jak się zaczyna.'],
 dobrze:[['¡Eso es!','O to chodzi!'],['Muy bien. Despacio con el pincel.','Bardzo dobrze. Powoli z pędzlem.'],['Así, así. Sin prisa.','Tak, tak. Bez pośpiechu.']],
 koniec:['Buen trabajo. Vuelvo a mis cosas.','Dobra robota. Wracam do swoich spraw.']};
const MYSLI={pierwsza:'Esta palabra podría escribirla en el tablón de la plaza.',obok:'Tengo fotos con palabras nuevas. Podría escribirlas aquí.',pusto:'El tablón está vacío. Con una foto y un pincel, podría escribir aquí.',lata:'Hay céntimos en la lata. A alguien le gusta que escriba.',pelna:'Por este lado ya no cabe nada. Al otro lado hay sitio.',rece:'Primero tengo que dejar lo que llevo.',koniec:'Ya no me quedan palabras nuevas. Necesito más fotos.'};
/* zajęcia tych, którzy stoją obok piszącej osoby */
const ZAJ={},zaj=(id,co,i)=>ZAJ[id+co]??={
 ayudar:{v:['ayudar','pomagać'],zd:[`${i} está ayudando a escribir.`,`${i} pomaga pisać na tablicy.`],k:[0,.72,.30],rz:{},r:t=>({n:-.08,obr:.22*sin(t*.42),l:-.10,p:-.35-1.05*max(0,sin(t*.55))**2,skok:.010*max(0,sin(t*2.6))})},
 mirar:{v:['mirar','patrzeć'],zd:[`${i} está mirando el tablón.`,`${i} patrzy, jak ktoś pisze na tablicy.`],k:[0,.72,.30],rz:{},r:t=>({n:-.06+.05*sin(t*.9),obr:.14*sin(t*.37),l:-.05,p:-.05})}}[co];
export const SLOWA_TALII=()=>[['ayudar','pomagać'],['mirar','patrzeć'],['escribir','pisać'],['el pincel','pędzel'],['la lata','puszka'],['el bote de pintura','słoik z farbą']];

export function stworzTalia({P,S,ja,npc,LUDZIE,foty,gUI,kam,tablon,libreta,Sluch,sluchaj,mik,trafia,prawie,doKogos,Lektor,DZ,dostan,lubGo,zapisz,zrob,rozglos,gosc,rzuca,doSiebie,nr,wolno,zajete,spokojnie}){
  const OSZ=new THREE.Vector3(0,0,1),T=()=>S()?.tablon,czas=()=>S().dz*24+S().h,_v=new THREE.Vector3(),_w=new THREE.Vector3(),_u=new THREE.Vector3(),_y=new THREE.Vector3(0,1,0);
  let A=null,grK=null,lapaG=null,pedzel=null,wach={x:-.4,y:-.3,w:.12,f:1},reka=null,licz=0,tyk1=0,poraP=0,patrzy=0,obok0=9,blok=false,pole=null,chowa=null,czasR=0;const rzekl=new Set();
  const pion=()=>innerWidth<innerHeight,gl=x=>{x=kl(x);return x*x*(3-2*x)};
  /* ---------- co jest do napisania ---------- */
  function lista(st){const l=new Map((T()?.l||[]).map(w=>[w.es,w]));return Object.keys(foty).reverse().filter(es=>{if(!(es in P.slowa)||!tablon.da(es))return false;const w=l.get(es);return!w||w.z&&tablon.gdzieS(w).st===st})}
  /* słowa starte szmatą wracają, gdy ktoś je wypowie, także bez zdjęcia */
  const starte=st=>(T()?.l||[]).filter(w=>w.z&&tablon.gdzieS(w).st===st).map(w=>w.es),mozna=st=>[...new Set([...lista(st),...starte(st)])];
  const pisza=()=>Object.values(T()?.pi||{});
  /* ---------- polaroid: biała ramka, zdjęcie, a pod nim miejsce na słowo ---------- */
  function foto(es){const c=document.createElement('canvas');c.width=SW;c.height=SH;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(1,PR),new THREE.MeshBasicMaterial({map:t,alphaTest:.5,fog:false}));m.frustumCulled=false;m.visible=false;grK.add(m);
    const im=new Image(),q={es,m,t,c,im,pis:0,pod:0,p:0,od:0,x:0,y:0,z0:0,r:0,s:.06,z:starte(A.st).includes(es)};q.rys=()=>rysuj(q);im.onload=q.rys;im.src=foty[es];q.rys();return q}
  /* pod zdjęciem ołówkiem: podpowiedź, to, co gra usłyszała, albo to, co się właśnie wpisuje; napisane słowo zostaje farbą */
  function rysuj(q){const g=q.c.getContext('2d');g.clearRect(0,0,SW,SH);g.fillStyle='#fdfcf6';g.beginPath();g.roundRect(1,1,SW-2,SH-2,6);g.fill();g.strokeStyle='#cdbfa4';g.lineWidth=2;g.stroke();g.fillStyle='#d9cfb8';g.fillRect(16,16,224,224);if(q.im.complete&&q.im.naturalWidth){g.imageSmoothingQuality='high';g.drawImage(q.im,16,16,224,224)}g.strokeStyle='#00000022';g.strokeRect(16,16,224,224);
    const pi=A?.pis!=null&&q===A.a&&!q.gotowe,n=q.gotowe?q.es:pi?A.pis:q.sl?q.sl.t:podp(q);if(n||pi){let px=52;do{px-=2;g.font=`700 ${px}px ${REKA}`}while(g.measureText(n).width>172&&px>17);g.textAlign='center';g.textBaseline='middle';g.fillStyle=q.gotowe?'#1c4f9c':'#6d6962';g.globalAlpha=q.gotowe||pi||!q.sl?1:q.sl.a;g.fillText(n,156,284);const d=g.measureText(n).width/2;
      if(pi){g.fillRect(156+d+4,262,3,42)}else if(q.sl&&!q.sl.b){/* usłyszane, ale tego nie ma na zdjęciu */g.strokeStyle='#6d6962';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(156-d-3,288);g.quadraticCurveTo(156,279,156+d+3,285);g.stroke()}g.globalAlpha=1}q.t.needsUpdate=true}
  /* podpowiedź pisana ołówkiem pod zdjęciem: początek słowa, za trzecim razem całe */
  const podp=q=>{if(!q.pod)return'';const p=q.es.includes(' ')?q.es.indexOf(' ')+1:0,k=p+q.pod;return q.pod>=3||k>=q.es.length?q.es:q.es.slice(0,k)+'…'};
  const zwolnij=q=>{grK.remove(q.m);q.m.geometry.dispose();q.m.material.dispose();q.t.dispose()};
  function dobierz(){const w=A.l.filter(q=>!q.zegnaj),mam=new Set(A.l.map(q=>q.es));for(const es of lista(A.st)){if(w.length>=ILE)break;if(mam.has(es)||A.zle.has(es))continue;const q=foto(es);q.od=A.f==='bierze'?.50+w.length*.11:A.t2+.02;w.push(q);A.l.push(q)}}
  const czynne=()=>A.l.filter(q=>!q.zegnaj&&!q.pis),akt=()=>{const l=czynne();return l.includes(A.a)?A.a:A.a=l[0]||null};
  function wybierz(q){if(!A||q.pis||q.zegnaj)return;const b=A.a;A.a=q;A.cisza=0;DZ.wez?.();b?.rys();q.rys()}
  /* ---------- wejście i wyjście ---------- */
  function buduj(){if(grK)return;grK=new THREE.Group();lapaG=new THREE.Group();lapaG.visible=false;gUI().add(grK,lapaG);
    pedzel=grupa(()=>{daj('drewno',walec(.0065,.0045,.20,9),0,.135,0,0,0,0,0xb98a52);daj('metal',walec(.0075,.0085,.030,10),0,.030,0,0,0,0,0xc9cfd6);daj('kolor',new THREE.ConeGeometry(.0085,.024,10).rotateX(PI),0,.008,0,0,0,0,FARBY[nr()%4])});pedzel.traverse(x=>{x.castShadow=false;x.frustumCulled=false});pedzel.visible=false;X.scena.add(pedzel);
    /* niewidoczne pole: łapie litery z klawiatury, a widać je ołówkiem pod zdjęciem */pole=document.createElement('input');Object.assign(pole,{lang:'es',autocomplete:'off',autocapitalize:'off',spellcheck:false,maxLength:40,enterKeyHint:'go'});pole.setAttribute('aria-label','La palabra en español');pole.style.cssText='position:fixed;left:0;bottom:0;width:2px;height:2px;padding:0;border:0;opacity:0;font-size:16px;pointer-events:none';document.body.append(pole);
    const pisz=v=>{if(!A)return;A.pis=v;A.cisza=0;akt()?.rys()};pole.oninput=()=>pisz(pole.value);pole.onfocus=()=>pisz(pole.value);pole.onblur=()=>{pole.value='';pisz(null)};
    pole.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();const t=pole.value.trim();if(!t)return pole.blur();if(slysz([t],true,1)||A){pole.value='';pisz(pole===document.activeElement?'':null)}}else if(e.key==='Escape'){e.preventDefault();pole.blur()}else if(!pole.value&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();obok1(e.key==='ArrowRight'?1:-1)}}}
  const obok1=k=>{const l=czynne(),i=l.indexOf(akt());if(l.length>1)wybierz(l[(i+k+l.length)%l.length])},pisanie=()=>{if(A&&!pisze()){buduj();pole.focus({preventScroll:true})}};
  let moj=null;const slucham=()=>moj&&Sluch.ktoSlucha()===moj,nasluch=()=>{sluchaj((t,k)=>{slysz(t,k);return false},mik(),()=>A?[...new Set([...czynne().map(q=>q.es),...mozna(A.st)])].slice(0,40):[]);moj=Sluch.ktoSlucha()},cicho=()=>{if(slucham())Sluch.konczy(moj);moj=null};
  /* łapy są zajęte pisaniem: przez tę chwilę postać idzie sama */
  const pisze=()=>!!A&&(A.f==='do'||A.f==='pisze'||A.f==='od'||A.f==='cofa');
  const mysl=k=>{const n=S().dz+k;if(rzekl.has(n))return;rzekl.add(n);doSiebie(MYSLI[k])};
  function otworz(st){if(A||!wolno())return false;if(!mozna(st).length)return false;if(zajete()){mysl('rece');return false}if(!tablon.wolnych(st)&&!starte(st).length){mysl('pelna');return false}buduj();if(chowa){for(const q of chowa.l)zwolnij(q);chowa=null}P.tabM=2;P.tabD=S().dz;
    A={st,l:[],a:null,f:'bierze',t:0,t2:0,kol:[],q:null,zle:new Set(),n:0,od:99,cisza:0,nie:0,mili:new Set(),luis:0,pomogl:0,ost:'',poza:0,pis:null};reka=null;dobierz();if(A.l.length&&!spokojnie)libreta().otworz(ja.x,ja.z);else A.t=9;const l=libreta().lewaLapa();if(l.parent!==lapaG)lapaG.add(l);nasluch();DZ.wez?.();return true}
  function zamknij(odszedl){if(!A)return;const B=A;A=null;patrzy=0;blok=!odszedl;obok0=0;cicho();if(document.activeElement===pole)pole.blur();if(B.f==='bierze')libreta().zamknij();chowa={l:B.l,t:0};if(B.l.length)DZ.wez?.();pedzel.visible=false;reka=null;zrob('tablonP',{st:-1});if(!B.n)return;
    setTimeout(()=>{if(!wolno())return;if(B.pomogl&&luisTu(4)){lubGo('luis',.5);return rzuca('luis',...LUIS.koniec)}const id=[...B.mili].find(i=>obok(i,14));if(id)return rzuca(id,...DZIEKI[id]);if(!P.tabLata){P.tabLata=1;zapisz();return doSiebie(MYSLI.lata)}if(B.brak)doSiebie(MYSLI.koniec)},1000)}
  /* ---------- słowa ---------- */
  function slysz(t,koniec,pis){if(!A)return false;const l=czynne(),a=akt(),krotko=es=>pis||koniec||t[0].split(' ').length<=es.split(' ').length+1;let q=[a,...l].find(q=>q&&trafia(t,q.es,pis));
    /* słowo z innego nowego zdjęcia: łapa wyciąga je z notesu. Starte słowo, do którego nie ma zdjęcia, wraca bez niego */
    if(!q){const mam=new Set(A.l.map(q=>q.es)),es=mozna(A.st).find(es=>!mam.has(es)&&!A.zle.has(es)&&!A.kol.some(q=>q.es===es)&&krotko(es)&&trafia(t,es,pis));if(es){if(foty[es]&&es in P.slowa){q=foto(es);q.od=A.t2;A.l.push(q)}else q={es,pis:0,p:0,z:true,rys(){}}}}
    if(q){q.pis=1;q.sl=null;A.kol.push(q);A.nie=0;A.cisza=0;A.ost=q.es;return true}
    if(!koniec||A.ost&&trafia(t,A.ost,0))return false;if(!pis&&doKogos(t[0]))return false;
    A.nie++;A.cisza=min(A.cisza,3);if(a){a.sl={t:t[0],a:1,t0:0,b:prawie(t,a.es)};if(a.sl.b)a.pod=max(a.pod,1);a.rys()}DZ.nie();return false}
  function pista(){const q=akt();if(!A||!q)return;A.cisza=0;A.nie=0;if(luisTu(3.4))return podpowiedz(q);q.pod=min(3,q.pod+1);q.rys()}
  /* ---------- pan Luis ---------- */
  const obok=(id,r)=>{const q=npc[id];return q&&q.jest&&!q.wDomu&&hypot(q.x-ja.x,q.z-ja.z)<r},luisTu=r=>obok('luis',r)&&npc.luis.zaj===ZAJ.luisayudar;
  const maCzas=({h,dz})=>(h>=9&&h<13.4||h>=16.5&&h<20)&&los('luisMa',dz,floor(h/1.5))<.78;
  function powie(l){cicho();rzuca('luis',l[0],l[1],1);nasluch()}
  function podpowiedz(q){q.lp=(q.lp||0)+1;A.pomogl=1;const p=q.es.includes(' ')?q.es.indexOf(' ')+1:0,pl=P.slowa[q.es]||'…';if(q.lp===1&&q.es.length>p+3){q.pod=max(q.pod,2);q.rys();powie([`Empieza por «${q.es.slice(0,p+2)}».`,`Zaczyna się od „${q.es.slice(0,p+2)}”.`])}else{q.pod=3;q.rys();powie([q.es[0].toUpperCase()+q.es.slice(1)+'. Ahora tú.',`${pl[0].toUpperCase()+pl.slice(1)}. Teraz Ty.`])}}
  function pomoc(){const q=akt();if(!q||Lektor.trwa()||A.pis!=null)return;if(luisTu(3.4)){if(!A.luis){A.luis=1;A.cisza=0;return powie(LUIS.pomoc)}if(A.cisza>9||A.nie>1){A.cisza=0;A.nie=0;podpowiedz(q)}}
    /* bez pana Luisa początek słowa po dłuższej chwili przypomina się sam */else if(A.cisza>15&&q.pod<2)pista()}
  /* kto stoi przy desce, robi miejsce: patrzy z boku, a pan Luis podchodzi pomóc */
  function plan(id,C){const l=pisza();if(!l.length||!ZA.includes(id)&&!PRZECIW.includes(id))return null;const i=LUDZIE[id].i;if(id==='luis'&&maCzas(C)&&npc.luis&&hypot(npc.luis.x-TABLON.x,npc.luis.z-TABLON.z)<60){const {st,b}=l[0],q=przyDesce(st,b*1.42,.98),o=przyDesce(st,0,1.5);return{...q,k:Math.atan2(o.x-q.x,o.z-q.z),pilne:1,przez:{s:[],e:[przyDesce(st,b*2.3,2.3)]},zaj:zaj('luis','ayudar',i)}}
    const t=tablon.plan(id,C);if(!t||t.pilne)return null;for(const {st} of l){const [a,b]=naBoku(st,t.x,t.z);if(b>0&&b<2&&abs(a)<1.4)return{...przyDesce(st,a<0?-1.95:1.95,1.95),pilne:1,zaj:zaj(id,'mirar',i)}}return null}
  /* ---------- gospodarz pamięta, kto pisze i przy której desce ---------- */
  function regula(kto,d){const b=T();if(!b)return;b.pi??={};const st=d.st|0;/* b: pan Luis podejdzie z tej strony, z której ma bliżej, więc nie przeciska się obok piszącej osoby */if(st>=0&&st<4){const o=b.pi[kto],L=npc.luis;b.pi[kto]={st,t:+czas().toFixed(3),b:o?.st===st?o.b:Math.abs(d.a||0)>.45?d.a>0?-1:1:L&&naBoku(st,L.x,L.z)[0]<0?-1:1}}else delete b.pi[kto]}
  /* ---------- nagroda ---------- */
  function nagroda(q){A.n++;licz++;const s=S(),dz=s.dz,rdz=q.es.replace(/^(el|la|los|las|un|una) /,'').length;dostan({monety:q.z||rdz<8?1:2},true);graj('moneta',.12);
    P.tabW=dz;const L=P.tabL??={};for(const id of ZA)if(L[id]!==dz&&obok(id,15)){L[id]=dz;lubGo(id,1)}for(const id of ZA)if(obok(id,15))A.mili.add(id);
    /* wieść o tablicy rozchodzi się po wsi: kto jej nie widział, usłyszy wieczorem */const N=P.tabN?.dz===dz?P.tabN:P.tabN={dz,n:0};if(++N.n===4)for(const id of ZA)if(L[id]!==dz){L[id]=dz;lubGo(id,.5)}zapisz()}
  /* ---------- ruch ---------- */
  /* nikogo się nie potrąca: gdy ktoś stoi za blisko, staje się krok obok, a łapa sięga dalej */
  const wolneA=(st,a,b)=>{for(let n=0;n<2;n++)for(const id in npc){const q=npc[id];if(!q.jest||q.wDomu)continue;const [u,v]=naBoku(st,q.x,q.z);if(abs(v-b)<.62&&abs(u-a)<.64)a=u+(a>=u&&u<1||u<-1?.64:-.64)}return a};
  const stan=(a,b)=>{const p=przyDesce(A.st,wolneA(A.st,a,b),b);A.cel=p},wzrok=(a,y)=>{const p=przyDesce(A.st,a,.04);A.pt=_v.set(p.x,W.ziemia(TABLICE[A.st&1].x,TABLICE[A.st&1].z)+y,p.z).clone()};
  const baza=()=>{stan(0,pion()?2.0:1.75);wzrok(0,TABLON.y-(pion()?.30:.10))};
  function idz(dt,l=0){if(!pisze())return false;ja.idzie=null;if(A.f==='cofa'&&(l>.1||(A.t+=dt)>1.3)){A.f='patrzy';A.poza=0;return false}const c=A.cel,u=c.x-ja.x,v=c.z-ja.z,d=hypot(u,v);if(d>.004){const k=min(d,dt*min(2.1,.35+d*3.2));ja.x+=u/d*k;ja.z+=v/d*k;ja.krok+=k*2.1;A.kr=(A.kr||0)+k;if(A.kr>.85){A.kr=0;DZ.krok?.('')}}else if(A.f==='cofa')A.t=9;ja.vx=ja.vz=0;ja.y=mix(ja.y,W.grunt(ja.x,ja.z,ja.y),1-exp(-dt*12));
    const e=1-exp(-dt*5),p=A.pt,o=hypot(p.x-ja.x,p.z-ja.z);ja.k=obr(ja.k,Math.atan2(p.x-ja.x,p.z-ja.z),e);ja.g=mix(ja.g,Math.atan2(p.y-ja.y-ja.oczy,o),e);return true}
  function zacznij(){const q=A.kol.shift();A.q=q;q.p=0;A.f='do';A.t=0;A.w=null;A.lit=-1;A.cel={x:ja.x,z:ja.z};wzrok(0,TABLON.y-(pion()?.30:.10));zrob('tablon',{es:q.es,st:A.st,...(q.z?{wroc:1}:{})})}
  const trwaPis=q=>.40+q.es.length*.155;
  function pisz(dt){const q=A.q;A.t+=dt;
    if(A.f==='do'){A.w??=T()?.l.find(w=>w.es===q.es&&!w.z)||null;if(!A.w){if(A.t>4){A.zle.add(q.es);q.zegnaj=.01;A.q=null;A.f='patrzy'}return}const g=tablon.gdzieS(A.w);A.st=g.st;const a=((g.x/1180)-.5)*TABLON.sz,y=TABLON.y+(.5-g.y/660)*TABLON.wy;stan(kl(a,-1,1),pion()?1.12:.94);wzrok(a,y-(pion()?.24:.12));if(A.t>.45&&hypot(A.cel.x-ja.x,A.cel.z-ja.z)<.10||A.t>5){A.f='pisze';A.t=0}return}
    q.p=kl(q.p+dt/trwaPis(q));const li=floor(q.p*q.es.length);if(li!==A.lit&&q.es[li]&&q.es[li]!==' '){A.lit=li;graj('kreda',.10,{dl:.16+los(q.es,li)*.08})}
    if(q.p>=1){q.gotowe=1;q.rys();DZ.slowo();nagroda(q);A.byl=q;A.q=null;A.f='od';A.t=0;if(luisTu(3.4)&&A.n%3===1)powie(LUIS.dobrze[A.n/3%3|0]);if(!A.kol.length)baza()}}/* zapas na wypadek, gdyby ktoś stał na drodze */
  /* między deską a kimś, kto pisze, nikt nie przechodzi: droga prowadzi dookoła */
  let omK='',om=[];function omin(){const l=pisza(),k=l.map(q=>q.st).sort().join();if(k===omK)return;omK=k;for(const q of om)OMIJAJ.splice(OMIJAJ.indexOf(q),1);const byly=om;om=[...new Set(l.map(q=>q.st))].map(st=>{const p=przyDesce(st,0,.95);return[p.x,p.z,.60]});OMIJAJ.push(...om);for(const [x,z] of [...byly,...om])odswiezSiatke(x,z,3)}
  tablon.pisarz(es=>A?.q?.es===es?A.f==='pisze'?A.q.p:0:undefined);
  function tyk(dt){omin();
    if(!A){{/* wystarczy podejść i spojrzeć: po chwili łapa sama wyciąga zdjęcia. Po schowaniu trzeba najpierw spojrzeć gdzie indziej */const r=P.intro>1&&wolno()?tablon.naDeske():null,w=r&&r.t<3.3;if(!w){patrzy=0;if((obok0+=dt)>1.2)blok=false}else{obok0=0;if(!blok&&hypot(ja.vx||0,ja.vz||0)<1.5&&(patrzy+=dt)>.45){patrzy=0;if(otworz(r.st))return;blok=true}}}
      if((tyk1+=dt)<1)return;tyk1=0;if(!gosc()&&T()?.pi){let zm=0;for(const k in T().pi)if(abs(czas()-T().pi[k].t)>1.2){delete T().pi[k];zm=1}if(zm)rozglos()}
      if(P.intro<2||!wolno())return;if(P.tabM===1){if((poraP+=1)>2){P.tabM=2;zapisz();doSiebie(MYSLI.pierwsza)}return}if(P.tabD!==S().dz&&hypot(ja.x-TABLON.x,ja.z-TABLON.z)<6.5&&lista(0).length>2){P.tabD=S().dz;zapisz();doSiebie(MYSLI.obok)}return}
    if(!pisze()&&!wolno())return zamknij();
    A.t2+=dt;if((A.od+=dt)>25){A.od=0;zrob('tablonP',{st:A.st,a:+naBoku(A.st,ja.x,ja.z)[0].toFixed(2)})}A.cisza=Lektor.trwa()||!slucham()&&A.pis==null&&Sluch.glosem()?0:A.cisza+dt;
    for(const q of A.l)if(q.sl){q.sl.t0+=dt;const a=kl((q.sl.b?3.4:2.4)-q.sl.t0);if(a!==q.sl.a){q.sl.a=a;if(!a)q.sl=null;q.rys()}}
    if(!pisze()){/* odwrócony wzrok albo kilka kroków dalej: zdjęcia wracają do kieszeni */const r=tablon.naDeske();if(r&&r.t<4.6){A.poza=0;if(r.st!==A.st&&(A.zm=(A.zm||0)+dt)>.35){A.zm=0;A.st=r.st;A.od=99;for(const q of A.l)if(!q.pis&&!lista(r.st).includes(q.es))q.zegnaj=.01;dobierz();if(!mozna(r.st).length)return zamknij()}else if(r.st===A.st)A.zm=0}else if(A.pis==null&&(A.poza+=dt)>1.1)return zamknij(true)}
    if(A.f==='bierze'){A.t+=dt;const n=A.l.length;if(A.t>.50+n*.11+.08&&libreta().otwarta())libreta().zamknij();if(A.t>.50+n*.11+.55)A.f='patrzy'}
    else if(A.f==='patrzy'){if(A.kol.length)zacznij();else{pomoc();if(!czynne().length&&!starte(A.st).length){dobierz();if(!czynne().length){A.brak=1;zamknij()}}}}
    else if(A.f==='od'){A.t+=dt;if(A.t>.55){if(A.byl)A.byl.zegnaj=.01;A.byl=null;dobierz();A.cisza=0;if(A.kol.length)A.f='patrzy';else{A.f='cofa';A.t=0;baza()}}}
    else if(A.f!=='cofa')pisz(dt)}
  /* ---------- obraz ---------- */
  const p1=new THREE.Vector3(),k1=new THREE.Quaternion(),k2=new THREE.Quaternion(),E=new THREE.Euler();
  /* wachlarz: aktywne zdjęcie na wierzchu i trochę wyżej, pozostałe za nim, każde o włos głębiej */
  function uloz(vw,vh,dt,jas,f){if(!grK)return;wach.f=f;czasR+=dt;if(chowa){chowa.t+=dt;const u=gl(chowa.t/.34);for(const q of chowa.l){q.m.position.y-=u*dt*3.4;q.m.material.color.setScalar(jas)}lapaG.position.y-=u*dt*3.4;if(chowa.t>.36||!chowa.l.length){for(const q of chowa.l)zwolnij(q);chowa=null;lapaG.visible=false}}
    if(!A)return;const p=pion(),w=p?min(.118,vw*.30):.132,duze=1.24;wach.w=w;wach.x=p?-vw/2+w*1.32:-vw/2+w*1.74;wach.y=-vh/2+w*PR*duze*.5+(p?.050:.018);
    const l=A.l.filter(q=>!q.zegnaj),a=A.q?.m?A.q:A.byl?.m?A.byl:akt(),ia=max(0,l.indexOf(a)),e=1-exp(-dt*9),kol=sin(czasR*1.05)*.0013;let wid=0;
    for(const q of [...A.l]){const i=l.indexOf(q),j=i-ia;let x=wach.x+j*w*.47,y=wach.y-abs(j)*w*.09-w*.05,r=-j*.145,s=w*.94,g=-abs(j)*.0032-(j>0?.0016:0);if(q===a){x=wach.x;y=wach.y+w*.04;r=.022+sin(czasR*.7)*.004;s=w*duze;g=0}y+=kol;
      if(q.zegnaj){q.zegnaj+=dt;q.y-=dt*q.zegnaj*3.2;q.m.position.y=q.y;if(q.zegnaj>.6){zwolnij(q);A.l=A.l.filter(z=>z!==q)}continue}
      /* z notesu do łapy, jedno po drugim */const u=spokojnie?1:kl((A.t2-q.od)/.52),v=gl(u);if(!u){q.m.visible=false;continue}
      if(!q.m.visible){q.m.visible=true;if(A.t2-q.od<.2)DZ.kartkuj?.(.35)}
      if(u<1){if(libreta().widac()&&A.f==='bierze'){q.s0=libreta().strona(p1,k1,.05,.012)*.42;q.p0=(q.p0||new THREE.Vector3()).copy(p1);q.k0=(q.k0||new THREE.Quaternion()).copy(k1)}else if(!q.p0){q.p0=new THREE.Vector3(p?.10:.34,-vh/2-.06,-.6);q.k0=new THREE.Quaternion();q.s0=w*.8}
        q.m.quaternion.slerpQuaternions(q.k0,k2.setFromEuler(E.set(0,0,r)),v);q.m.position.lerpVectors(q.p0,p1.set(x,y,-.6+g),v);q.m.position.z+=sin(u*PI)*.05;q.m.position.y+=sin(u*PI)*.03;q.s=mix(q.s0,s,v);q.x=q.m.position.x;q.y=q.m.position.y;q.r=r;q.g=g}
      else{q.x=mix(q.x,x,e);q.y=mix(q.y,y,e);q.r=mix(q.r,r,e);q.s=mix(q.s,s,e);q.g=mix(q.g??g,g,1-exp(-dt*16));q.m.position.set(q.x,q.y,-.6+q.g);q.m.rotation.set(0,0,q.r)}
      q.m.scale.setScalar(q.s);q.m.material.color.setScalar(jas*(q===a?1:.88));if(v>.5)wid=1}
    /* lewa łapa: palce za zdjęciami, kciuk na dolnym marginesie tego na wierzchu */A.lp=mix(A.lp||0,l.length?1:0,1-exp(-dt*(wid?11:5)));const q=a?.m&&a.m.visible&&!a.zegnaj?a:null;lapaG.visible=A.lp>.03;p1.set(wach.x-w*duze*.5+(p?.036:.047),wach.y-w*duze*PR*.5+.020,-.596);if(q&&A.lp>.9){p1.set((-.5)*q.s+(p?.036:.047),-PR*q.s/2+.020,.004).applyAxisAngle(OSZ,q.r).add(q.m.position)}lapaG.position.copy(p1);lapaG.position.y-=(1-A.lp)*.42;lapaG.position.x-=(1-A.lp)*.10;lapaG.rotation.set(0,0,q?q.r:0)}
  const zKamery=(o,x,y,z)=>o.set(x,y,z).applyQuaternion(kam.quaternion).add(kam.position);
  /* lewa łapa pod wachlarzem, prawa z pędzlem: czeka przy boku, a przy pisaniu prowadzi włosie po literach */
  function dlonie(dt){if(!A)return null;if(libreta().widac()||libreta().otwarta()){if(pedzel)pedzel.visible=false;return null}const f=wach.f,L=zKamery(_u,-.30,-.75,-.20),cel=_w;let pi=0;if(A.q&&A.w){cel.copy(tablon.pioro(A.w,A.f==='pisze'?A.q.p:0));pi=1;if(A.f==='do')cel.add(_v.set(0,.02,.05).applyQuaternion(kam.quaternion));cel.sub(kam.position).applyQuaternion(k1.copy(kam.quaternion).invert())}else pion()?cel.set(.17*f,-.135*f,-.66):cel.set(.34*f,-.20*f,-.66);
    /* łapa liczy się w układzie oczu, więc w marszu nie zostaje w tyle */if(!reka)reka=new THREE.Vector3(.30*f,-.62*f,-.50);reka.lerp(cel,1-exp(-dt*(pi&&A.f==='pisze'?26:7)));const q=_w.copy(reka).applyQuaternion(kam.quaternion).add(kam.position),R=new THREE.Vector3(.62,-.66,.44).normalize().applyQuaternion(kam.quaternion);pedzel.visible=true;pedzel.position.copy(q);pedzel.quaternion.setFromUnitVectors(_y,R);return{p:[L.clone(),q.clone().addScaledVector(R,.185)],k:ja.k,ch:['bok',{os:R.clone().negate()}]}}
  return{
    jest:()=>!!A,pisze,idz,otworz,zamknij,tyk,uloz,dlonie,plan,regula,lista,mozna,wybierz,slysz,pista,
    /* świeżo poznane słowo ze zdjęcia: raz przychodzi do głowy, że można je zapisać na placu */
    nowe(mini){if(mini&&!P.tabM)P.tabM=1},
    ustaw(){const b=T();if(b&&!gosc())b.pi={}},
    /* napisy na wąskim ekranie stoją nad wachlarzem */wys:()=>A&&pion()?wach.w*PR*1.3+.075:.012,
    /* druga osoba: prawa łapa przy desce */
    lapy(i,q){const C=q.b?.chw,o=T()?.pi?.[i];if(!C||!o)return;const t=performance.now()/1000,a=.10+.10*sin(t*1.3),y=1.42+.05*sin(t*5),z=.46;C[1].p.set(a/q.s,y/q.s,z/q.s);C[1].w=1},
    /* dotknięte zdjęcie: przychodzi na wierzch, a to z wierzchu podpowiada początek słowa; bez mikrofonu otwiera się klawiatura */
    traf(prom){if(!A||!grK)return null;const l=A.l.filter(q=>!q.zegnaj&&q.m.visible),h=prom.intersectObjects(l.map(q=>q.m),false)[0];return h?{b:1,q:l.find(q=>q.m===h.object)}:null},
    tknij({q}){if(pisze()||q.pis)return;const ten=q===akt();if(!ten)wybierz(q);if(!Sluch.glosem())return pisanie();if(ten)pista();if(slucham()&&/^(znak|dotknij|blok)$/.test(Sluch.pomoc().k))Sluch.znowu(moj)},
    /* Enter: pisze się pod zdjęciem; T: mikrofon */
    klawisz(e){if(!A)return false;if(e.key==='Enter'){e.preventDefault();if(!e.repeat)pisanie();return true}if(e.code==='KeyT'){e.preventDefault();if(!e.repeat&&!Sluch.naT()&&slucham())Sluch.znowu(moj);return true}return false},
    /* pusta deska, a na razie nie ma czego na niej napisać */
    oferty(daje,patrzy,of,wn){if(wn||P.intro<2||A)return;const r=tablon.naDeske();if(!r||r.t>8)return;const D=r.D;if((T()?.l||[]).some(w=>tablon.gdzieS(w).st===r.st)||mozna(r.st).length)return;const y=W.ziemia(D.x,D.z),w=patrzy(D.x,y+1.5,D.z,6.5,.55,[.95,.7,.8]),q=przyDesce(r.st,0,.45),c=przyDesce(r.st,0,pion()?2.3:1.62);patrzy.p=[q.x,y+.86,q.z];patrzy.c=[c.x,c.z,1.3];
      daje(w,()=>of('el tablón','tablica ogłoszeń','Mira',()=>doSiebie(MYSLI.pusto)))},
    kroki:()=>[()=>buduj(),()=>{/* wzór zdjęcia, żeby karta graficzna znała je, zanim wyjdzie z notesu */const c=document.createElement('canvas');c.width=c.height=2;const m=new THREE.Mesh(new THREE.PlaneGeometry(.1,.1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),alphaTest:.5,fog:false}));m.material.map.colorSpace=THREE.SRGBColorSpace;m.visible=false;grK.add(m)}],
    stan:()=>A&&{f:A.f,st:A.st,n:A.n,l:A.l.filter(q=>!q.zegnaj).map(q=>({es:q.es,pis:q.pis,p:+q.p.toFixed(2),pod:q.pod,sl:q.sl?.t,poz:[q.x,q.y,q.s].map(v=>+v.toFixed(3)),wid:q.m.visible})),pis:A.pis,poza:+A.poza.toFixed(2),a:akt()?.es,q:A.q?.es,luis:A.luis,reka:reka&&reka.toArray().map(v=>+v.toFixed(2))}}}
