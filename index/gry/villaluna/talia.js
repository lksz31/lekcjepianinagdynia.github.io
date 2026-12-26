/* Pisanie na tablicy. Staje się przed deską, w lewej łapie rozkłada się wachlarz ostatnich polaroidów, w prawej jest pędzel.
   Mówi się po hiszpańsku, co jest na którymś zdjęciu (albo się to wpisuje), a łapa maluje słowo litera po literze. Za każde
   słowo ktoś zostawia w lacie na słupku parę monet, a kto cieszy się z tablicy, lubi piszącą osobę trochę bardziej.
   Gdy pan Luis ma czas, przychodzi i podpowiada: najpierw początek słowa, potem całe do powtórzenia. */
import {graj} from './nagrania.js';
import * as X from './silnik.js';
import * as W from './swiat.js';
import {TABLICE} from './obejscia.js';
import {TABLON} from './tablon.js';
import {OMIJAJ,odswiezSiatke} from './chodzenie.js';
import {Karta} from './papier.js';
import {REKA} from './pismo.js';
const {THREE,daj,grupa,walec,klocek}=X,{min,max,hypot,sin,cos,PI,exp,floor,abs}=Math,kl=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const obr=(a,b,t)=>a+Math.atan2(sin(b-a),cos(b-a))*t;
const ILE=5,FARBY=[0x1c4f9c,0xa63a22,0x2c6b3c,0x74367a],ZA=['paco','ines','luis','kram','duende','nico'],PRZECIW=['maria','pedro','luz','carmen'];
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

export function stworzTalia({P,S,ja,npc,LUDZIE,foty,el,gzik,$,gUI,kam,tablon,sluchaj,przestan,mikrofon,napiszS,trafia,prawie,Lektor,DZ,dostan,lubGo,zapisz,zrob,rozglos,gosc,rzuca,doSiebie,futro,nr,wolno,zajete,lapa}){
  const T=()=>S()?.tablon,czas=()=>S().dz*24+S().h,_v=new THREE.Vector3(),_w=new THREE.Vector3(),_u=new THREE.Vector3(),_y=new THREE.Vector3(0,1,0);
  let A=null,K=null,grK=null,kciuk=null,pedzel=null,wl=null,wach={x:-.4,y:-.3,h:.12,f:1},reka=null,licz=0,tyk1=0,poraP=0;
  const pion=()=>innerWidth<innerHeight,sekcja=()=>$('talia');
  /* ---------- co jest do napisania ---------- */
  function lista(st){const l=new Map((T()?.l||[]).map(w=>[w.es,w]));return Object.keys(foty).reverse().filter(es=>{if(!(es in P.slowa)||!tablon.da(es))return false;const w=l.get(es);return!w||w.z&&tablon.gdzieS(w).st===st})}
  const pisza=()=>Object.values(T()?.pi||{});
  /* ---------- polaroid: biała ramka, zdjęcie, a pod nim miejsce na słowo ---------- */
  function foto(es){const c=document.createElement('canvas');c.width=256;c.height=316;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(1,316/256),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,fog:false}));m.frustumCulled=false;m.position.set(wach.x,wach.y-.45,-.6);grK.add(m);
    const im=new Image(),q={es,m,t,c,im,pis:0,pod:0,p:0,x:wach.x,y:wach.y-.45,r:0,s:.06,z:(T()?.l||[]).some(w=>w.es===es&&w.z)};q.rys=()=>rysuj(q);im.onload=q.rys;im.src=foty[es];q.rys();return q}
  function rysuj(q){const g=q.c.getContext('2d');g.clearRect(0,0,256,316);g.fillStyle='#fdfcf6';g.beginPath();g.roundRect(2,2,252,312,7);g.fill();g.strokeStyle='#cdbfa4';g.lineWidth=2;g.stroke();g.fillStyle='#d9cfb8';g.fillRect(16,16,224,224);if(q.im.complete&&q.im.naturalWidth){g.imageSmoothingQuality='high';g.drawImage(q.im,16,16,224,224)}g.strokeStyle='#00000022';g.strokeRect(16,16,224,224);
    const n=q.gotowe?q.es:podp(q);if(n){let px=50;do{px-=2;g.font=`700 ${px}px ${REKA}`}while(g.measureText(n).width>232&&px>18);g.textAlign='center';g.textBaseline='middle';g.fillStyle=q.gotowe?'#1c4f9c':'#77736c';g.fillText(n,128,278)}q.t.needsUpdate=true}
  /* podpowiedź pisana ołówkiem pod zdjęciem: początek słowa, za trzecim razem całe */
  const podp=q=>{if(!q.pod)return'';const p=q.es.includes(' ')?q.es.indexOf(' ')+1:0,k=p+q.pod;return q.pod>=3||k>=q.es.length?q.es:q.es.slice(0,k)+'…'};
  const zwolnij=q=>{grK.remove(q.m);q.m.geometry.dispose();q.m.material.dispose();q.t.dispose()};
  function dobierz(){const w=A.l.filter(q=>!q.zegnaj),mam=new Set(A.l.map(q=>q.es));for(const es of lista(A.st)){if(w.length>=ILE)break;if(mam.has(es)||A.zle.has(es))continue;const q=foto(es);w.push(q);A.l.push(q)}}
  const czynne=()=>A.l.filter(q=>!q.zegnaj&&!q.pis),akt=()=>{const l=czynne();return l.includes(A.a)?A.a:A.a=l[0]||null};
  function wybierz(q){if(!A||q.pis||q.zegnaj)return;A.a=q;A.cisza=0;DZ.wez?.()}
  /* ---------- wejście i wyjście ---------- */
  function buduj(){if(K)return;grK=new THREE.Group();gUI().add(grK);const p=pion();K=new Karta(sekcja(),'film',p?760:900,p?520:420,{mg:p?26:40,rzad:27,sk:p?1.12:1});gUI().add(K.m);
    const c=document.createElement('canvas');c.width=96;c.height=140;const g=c.getContext('2d'),k='#'+new THREE.Color(futro()).getHexString(),r=g.createLinearGradient(0,0,96,30);r.addColorStop(0,'#fff5');r.addColorStop(.5,'#fff0');r.addColorStop(1,'#0004');g.beginPath();g.ellipse(48,74,34,62,0,0,7);g.fillStyle=k;g.fill();g.fillStyle=r;g.fill();g.lineWidth=3;g.strokeStyle='#0003';g.stroke();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;kciuk=new THREE.Mesh(new THREE.PlaneGeometry(.036,.053),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,fog:false}));kciuk.renderOrder=40;kciuk.frustumCulled=false;grK.add(kciuk);
    pedzel=grupa(()=>{daj('drewno',walec(.0065,.0045,.20,9),0,.135,0,0,0,0,0xb98a52);daj('metal',walec(.0075,.0085,.030,10),0,.030,0,0,0,0,0xc9cfd6);daj('kolor',new THREE.ConeGeometry(.0085,.024,10).rotateX(PI),0,.008,0,0,0,0,FARBY[nr()%4])});pedzel.traverse(x=>{x.castShadow=false;x.frustumCulled=false});pedzel.visible=false;X.scena.add(pedzel)}
  function strona(){const d=el('div','talia'),f=el('form'),i=el('input');i.lang='es';i.autocomplete='off';i.autocapitalize='off';i.spellcheck=false;i.maxLength=40;i.placeholder='o escribe la palabra';i.setAttribute('aria-label','La palabra en español');const b=gzik('Escribir',()=>{},'wazny');b.type='submit';f.append(i,b);f.onsubmit=e=>{e.preventDefault();const t=i.value.trim();if(!t)return;if(slysz([t],true,1))i.value=''};
    const r=el('div','rzad');r.append(gzik('Una pista',pista),gzik('Guardar las fotos',()=>zamknij()));d.append(mikrofon(true),f,r);sekcja().replaceChildren(d)}
  const nasluch=()=>sluchaj((t,k)=>{slysz(t,k);return false},true,()=>A?czynne().map(q=>q.es):[]);
  function otworz(st){if(A||!wolno())return;if(zajete())return doSiebie(MYSLI.rece);if(!tablon.wolnych(st))return doSiebie(MYSLI.pelna);if(!lista(st).length)return doSiebie(MYSLI.pusto);buduj();P.tabM=2;
    A={st,l:[],a:null,f:'idzie',t:0,kol:[],q:null,zle:new Set(),n:0,od:99,cisza:0,nie:0,mili:new Set(),zli:new Set(),luis:0,pomogl:0,ost:'',wz:null};baza();dobierz();sekcja().replaceChildren();sekcja().hidden=false;DZ.wez?.();lapa?.('')}
  function zamknij(){if(!A)return;const B=A;A=null;sekcja().hidden=true;sekcja().replaceChildren();przestan();for(const q of B.l)zwolnij(q);kciuk.visible=pedzel.visible=false;reka=null;zrob('tablonP',{st:-1});if(!B.n)return;
    setTimeout(()=>{if(!wolno())return;if(B.pomogl&&luisTu(4)){lubGo('luis',.5);return rzuca('luis',...LUIS.koniec)}const id=[...B.mili].find(i=>obok(i,14));if(id)return rzuca(id,...DZIEKI[id]);if(!P.tabLata){P.tabLata=1;zapisz();return doSiebie(MYSLI.lata)}if(B.brak)doSiebie(MYSLI.koniec)},1000)}
  /* ---------- słowa ---------- */
  function slysz(t,koniec,pis){if(!A)return false;const l=czynne(),a=akt(),q=[a,...l].find(q=>q&&trafia(t,q.es,pis));
    if(q){q.pis=1;A.kol.push(q);A.nie=0;A.cisza=0;A.ost=q.es;napiszS(`🎤 «${q.es}»`);return true}
    if(!koniec||A.ost&&trafia(t,A.ost,0))return false;A.nie++;A.cisza=min(A.cisza,3);napiszS(a&&prawie(t,a.es)?`«${t[0]}»… ¡Casi! Otra vez.`:`«${t[0]}»? No está en mis fotos.`);DZ.nie();return false}
  function pista(){const q=akt();if(!A||!q)return;A.cisza=0;A.nie=0;if(luisTu(3.4))return podpowiedz(q);q.pod=min(3,q.pod+1);q.rys()}
  /* ---------- pan Luis ---------- */
  const obok=(id,r)=>{const q=npc[id];return q&&q.jest&&!q.wDomu&&hypot(q.x-ja.x,q.z-ja.z)<r},luisTu=r=>obok('luis',r)&&npc.luis.zaj===ZAJ.luisayudar;
  const maCzas=({h,dz})=>(h>=9&&h<13.4||h>=16.5&&h<20)&&los('luisMa',dz,floor(h/1.5))<.78;
  function powie(l){przestan();rzuca('luis',l[0],l[1],1);nasluch()}
  function podpowiedz(q){q.lp=(q.lp||0)+1;A.pomogl=1;const p=q.es.includes(' ')?q.es.indexOf(' ')+1:0,pl=P.slowa[q.es]||'…';if(q.lp===1&&q.es.length>p+3){q.pod=max(q.pod,2);q.rys();powie([`Empieza por «${q.es.slice(0,p+2)}».`,`Zaczyna się od „${q.es.slice(0,p+2)}”.`])}else{q.pod=3;q.rys();powie([q.es[0].toUpperCase()+q.es.slice(1)+'. Ahora tú.',`${pl[0].toUpperCase()+pl.slice(1)}. Teraz Ty.`])}}
  function pomoc(){if(!luisTu(3.4)||A.f!=='czeka'||Lektor.trwa())return;const q=akt();if(!q)return;if(!A.luis){A.luis=1;A.cisza=0;A.zerk=1.7;baza();return powie(LUIS.pomoc)}if(A.cisza>9||A.nie>1){A.cisza=0;A.nie=0;podpowiedz(q)}}
  /* kto stoi przy desce, robi miejsce: patrzy z boku, a pan Luis podchodzi pomóc */
  function plan(id,C){const l=pisza();if(!l.length||!ZA.includes(id)&&!PRZECIW.includes(id))return null;const i=LUDZIE[id].i;if(id==='luis'&&maCzas(C)&&npc.luis&&hypot(npc.luis.x-TABLON.x,npc.luis.z-TABLON.z)<60){const {st,b}=l[0],q=przyDesce(st,b*1.42,.98),o=przyDesce(st,0,1.5);return{...q,k:Math.atan2(o.x-q.x,o.z-q.z),pilne:1,przez:{s:[],e:[przyDesce(st,b*2.3,2.3)]},zaj:zaj('luis','ayudar',i)}}
    const t=tablon.plan(id,C);if(!t||t.pilne)return null;for(const {st} of l){const [a,b]=naBoku(st,t.x,t.z);if(b>0&&b<2&&abs(a)<1.4)return{...przyDesce(st,a<0?-1.95:1.95,1.95),pilne:1,zaj:zaj(id,'mirar',i)}}return null}
  /* ---------- gospodarz pamięta, kto pisze i przy której desce ---------- */
  function regula(kto,d){const b=T();if(!b)return;b.pi??={};const st=d.st|0;/* b: pan Luis podejdzie z tej strony, z której ma bliżej, więc nie przeciska się obok piszącej osoby */if(st>=0&&st<4){const o=b.pi[kto],L=npc.luis;b.pi[kto]={st,t:+czas().toFixed(3),b:o?.st===st?o.b:L&&naBoku(st,L.x,L.z)[0]<0?-1:1}}else delete b.pi[kto]}
  /* ---------- nagroda ---------- */
  function nagroda(q){A.n++;licz++;const s=S(),dz=s.dz,rdz=q.es.replace(/^(el|la|los|las|un|una) /,'').length;dostan({monety:q.z||rdz<8?1:2},true);graj('moneta',.12);
    P.tabW=dz;const L=P.tabL??={};for(const id of ZA)if(L[id]!==dz&&obok(id,15)){L[id]=dz;lubGo(id,1)}for(const id of ZA)if(obok(id,15))A.mili.add(id);
    /* wieść o tablicy rozchodzi się po wsi: kto jej nie widział, usłyszy wieczorem */const N=P.tabN?.dz===dz?P.tabN:P.tabN={dz,n:0};if(++N.n===4)for(const id of ZA)if(L[id]!==dz){L[id]=dz;lubGo(id,.5)}zapisz()}
  /* ---------- ruch ---------- */
  /* nikogo się nie potrąca: gdy ktoś stoi za blisko, staje się krok obok, a łapa sięga dalej */
  const wolneA=(st,a,b)=>{for(let n=0;n<2;n++)for(const id in npc){const q=npc[id];if(!q.jest||q.wDomu)continue;const [u,v]=naBoku(st,q.x,q.z);if(abs(v-b)<.62&&abs(u-a)<.64)a=u+(a>=u&&u<1||u<-1?.64:-.64)}return a};
  const stan=(a,b)=>{const p=przyDesce(A.st,wolneA(A.st,a,b),b);A.cel=p},wzrok=(a,y)=>{const p=przyDesce(A.st,a,.04);A.pt=_v.set(p.x,W.ziemia(TABLICE[A.st&1].x,TABLICE[A.st&1].z)+y,p.z).clone()};
  /* gdy pan Luis pomaga, patrzy się trochę w jego stronę, żeby był widoczny */
  const baza=()=>{const L=luisTu(3.4)?(T()?.pi?.[nr()]?.b||1)*(pion()?.30:.50):0;stan(-L*.4,pion()?2.3:L?1.95:1.62);wzrok(L,TABLON.y-(pion()?.52:.20))};
  function idz(dt){const c=A.cel,u=c.x-ja.x,v=c.z-ja.z,d=hypot(u,v);if(d>.004){const k=min(d,dt*min(1.9,.35+d*3.2));ja.x+=u/d*k;ja.z+=v/d*k;A.kr=(A.kr||0)+k;if(A.kr>.85){A.kr=0;DZ.krok?.('')}}ja.vx=ja.vz=0;ja.y=mix(ja.y,W.grunt(ja.x,ja.z,ja.y),1-exp(-dt*12));
    /* gdy pan Luis podchodzi, spogląda się na niego */const L=A.f==='czeka'&&(A.zerk=(A.zerk||0)-dt)>0&&npc.luis,e=1-exp(-dt*(L?3.4:5)),p=L?{x:mix(A.pt.x,L.x,.72),y:L.y+L.h*(pion()?.42:.62),z:mix(A.pt.z,L.z,.72)}:A.pt,o=hypot(p.x-ja.x,p.z-ja.z);ja.k=obr(ja.k,Math.atan2(p.x-ja.x,p.z-ja.z),e);ja.g=mix(ja.g,Math.atan2(p.y-ja.y-ja.oczy,o),e);return d}
  function zacznij(){const q=A.kol.shift();A.q=q;q.p=0;A.f='do';A.t=0;A.w=null;A.lit=-1;zrob('tablon',{es:q.es,st:A.st,...(q.z?{wroc:1}:{})})}
  const trwaPis=q=>.40+q.es.length*.155;
  function pisz(dt){const q=A.q;A.t+=dt;
    if(A.f==='do'){A.w??=T()?.l.find(w=>w.es===q.es&&!w.z)||null;if(!A.w){if(A.t>4){A.zle.add(q.es);q.zegnaj=.01;A.q=null;A.f='czeka'}return}const g=tablon.gdzieS(A.w);A.st=g.st;const a=((g.x/1180)-.5)*TABLON.sz,y=TABLON.y+(.5-g.y/660)*TABLON.wy;stan(kl(a,-1,1),pion()?1.12:.94);wzrok(a,y-(pion()?.24:.12));if(A.t>.45&&hypot(A.cel.x-ja.x,A.cel.z-ja.z)<.10){A.f='pisze';A.t=0}return}
    q.p=kl(q.p+dt/trwaPis(q));const li=floor(q.p*q.es.length);if(li!==A.lit&&q.es[li]&&q.es[li]!==' '){A.lit=li;graj('kreda',.10,{dl:.16+los(q.es,li)*.08})}
    if(q.p>=1){q.gotowe=1;q.rys();DZ.slowo();nagroda(q);A.byl=q;A.q=null;A.f='od';A.t=0;if(luisTu(3.4)&&A.n%3===1)powie(LUIS.dobrze[A.n/3%3|0]);if(!A.kol.length)baza()}}
  /* między deską a kimś, kto pisze, nikt nie przechodzi: droga prowadzi dookoła */
  let omK='',om=[];function omin(){const l=pisza(),k=l.map(q=>q.st).sort().join();if(k===omK)return;omK=k;for(const q of om)OMIJAJ.splice(OMIJAJ.indexOf(q),1);const byly=om;om=[...new Set(l.map(q=>q.st))].map(st=>{const p=przyDesce(st,0,.95);return[p.x,p.z,.60]});OMIJAJ.push(...om);for(const [x,z] of [...byly,...om])odswiezSiatke(x,z,3)}
  tablon.pisarz(es=>A?.q?.es===es?A.f==='pisze'?A.q.p:0:undefined);
  function tyk(dt){omin();
    if(!A){if((tyk1+=dt)<1)return;tyk1=0;if(!gosc()&&T()?.pi){let zm=0;for(const k in T().pi)if(abs(czas()-T().pi[k].t)>1.2){delete T().pi[k];zm=1}if(zm)rozglos()}
      if(P.intro<2||!wolno())return;if(P.tabM===1){if((poraP+=1)>2){P.tabM=2;zapisz();doSiebie(MYSLI.pierwsza)}return}if(P.tabD!==S().dz&&hypot(ja.x-TABLON.x,ja.z-TABLON.z)<6.5&&lista(0).length>2){P.tabD=S().dz;zapisz();doSiebie(MYSLI.obok)}return}
    if((A.od+=dt)>25){A.od=0;zrob('tablonP',{st:A.st})}const d=idz(dt);A.cisza=Lektor.trwa()?0:A.cisza+dt;
    if(A.f==='idzie'){A.t+=dt;if(d<.08&&A.t>.5||A.t>4){A.f='czeka';strona();nasluch()}}
    else if(A.f==='czeka'){if(A.kol.length)zacznij();else{pomoc();if(!czynne().length){dobierz();if(!czynne().length){A.brak=1;zamknij()}}}}
    else if(A.f==='od'){A.t+=dt;if(A.t>.55){if(A.byl)A.byl.zegnaj=.01;A.byl=null;dobierz();A.f='czeka';A.cisza=0}}
    else pisz(dt)}
  /* ---------- obraz ---------- */
  function uloz(vw,vh,dt,jas,f){if(!A){if(K)K.m.visible=false;return}const p=pion(),w0=K.odswiez();K.od=w0?min(1,(K.od||0)+dt*3):0;const sz=p?vw*.97:min(vw*.50,.50);if(w0){const e=1-(1-K.od)**3;K.m.scale.set(sz,sz*K.wys,1);K.m.position.set(p?0:.05,-vh/2+sz*K.wys/2+.004-(1-e)*.3,-.6)}
    const w=p?min(.112,vw*.30):.118,h=w*316/256,wh=w0?sz*K.wys:p?.16:0;wach={x:p?-.012:-vw/2+w*1.62,y:p?-vh/2+wh+h*.70:-vh/2+h*.92,h,f};const l=A.l.filter(q=>!q.zegnaj),a=A.q||A.byl||akt(),ia=max(0,l.indexOf(a)),e=1-exp(-dt*9);
    for(const q of [...A.l]){const i=l.indexOf(q),j=i-ia;let x=wach.x+j*w*.50,y=wach.y-abs(j)*w*.07,r=-j*.15,s=w*.92;if(q===a){x-=w*.02;y+=w*.17;r=-.03;s=w*1.30}if(q.zegnaj){q.zegnaj+=dt;x=q.x;y=wach.y-.5;r=q.r;s=q.s;if(q.zegnaj>.7){zwolnij(q);A.l=A.l.filter(z=>z!==q);continue}}
      q.x=mix(q.x,x,e);q.y=mix(q.y,y,e);q.r=mix(q.r,r,e);q.s=mix(q.s,s,e);q.m.position.set(q.x,q.y,-.6);q.m.rotation.z=q.r;q.m.scale.setScalar(q.s);q.m.renderOrder=q===a?36:30-abs(j)*2+(j<0?0:1);q.m.material.color.setScalar(jas*(q===a?1:.90))}
    kciuk.visible=true;kciuk.material.color.setScalar(jas);kciuk.position.set(wach.x+w*.60,wach.y-w*.50,-.6);kciuk.rotation.z=.62}
  const zKamery=(o,x,y,z)=>o.set(x,y,z).applyQuaternion(kam.quaternion).add(kam.position);
  /* lewa łapa pod wachlarzem, prawa z pędzlem: czeka przy boku, a przy pisaniu prowadzi włosie po literach */
  function dlonie(dt){if(!A)return null;const f=wach.f,L=zKamery(_u,(wach.x+wach.h*.22)*f,(wach.y-wach.h*.62)*f,-.62),cel=_w;let pi=0;if(A.q&&A.w){cel.copy(tablon.pioro(A.w,A.f==='pisze'?A.q.p:0));pi=1;if(A.f==='do')cel.add(_v.set(0,.02,.05).applyQuaternion(kam.quaternion))}else pion()?zKamery(cel,.17*f,-.135*f,-.66):zKamery(cel,.34*f,-.20*f,-.66);
    reka??=cel.clone();reka.lerp(cel,1-exp(-dt*(pi&&A.f==='pisze'?26:7)));const R=new THREE.Vector3(.62,-.66,.44).normalize().applyQuaternion(kam.quaternion);pedzel.visible=true;pedzel.position.copy(reka);pedzel.quaternion.setFromUnitVectors(_y,R);return{p:[L.clone(),reka.clone().addScaledVector(R,.185)],k:ja.k,ch:['karta',{os:R.clone().negate()}]}}
  return{
    jest:()=>!!A,otworz,zamknij,tyk,uloz,dlonie,plan,regula,lista,wybierz,slysz,pista,
    /* świeżo poznane słowo ze zdjęcia: raz przychodzi do głowy, że można je zapisać na placu */
    nowe(mini){if(mini&&!P.tabM)P.tabM=1},
    ustaw(){const b=T();if(b&&!gosc())b.pi={}},
    wys:()=>A&&K?.m.visible?K.m.scale.y+.008+(pion()?wach.h*1.5:0):.012,
    /* druga osoba: prawa łapa przy desce */
    lapy(i,q){const C=q.b?.chw,o=T()?.pi?.[i];if(!C||!o)return;const t=performance.now()/1000,a=.10+.10*sin(t*1.3),y=1.42+.05*sin(t*5),z=.46;C[1].p.set(a/q.s,y/q.s,z/q.s);C[1].w=1},
    m:{visible:true},get slowa(){return K.slowa},zdanie:s=>K.zdanie(s),nad:s=>K.nad(s),przewin:d=>K.przewin(d),
    traf(prom){if(!A)return null;const l=A.l.filter(q=>!q.zegnaj&&!q.pis),h=prom.intersectObjects(l.map(q=>q.m),false).map(h=>l.find(q=>q.m===h.object)).sort((a,b)=>b.m.renderOrder-a.m.renderOrder)[0];if(h)return{b:{tagName:'BUTTON',click:()=>wybierz(h)},s:null};return K.traf(prom)},
    /* strzałki przekładają zdjęcia, a pisanie od razu trafia w pole */
    klawisz(e){if(!A)return false;const w=/^(INPUT|TEXTAREA)$/.test(e.target.tagName);if(!w&&(e.code==='ArrowLeft'||e.code==='ArrowRight')){const l=czynne(),i=l.indexOf(akt());if(l.length)wybierz(l[(i+(e.code==='ArrowRight'?1:-1)+l.length)%l.length]);e.preventDefault();return true}if(!w&&e.key.length===1&&/\p{L}|¿|¡/u.test(e.key)&&!e.ctrlKey&&!e.metaKey)sekcja().querySelector('input')?.focus({preventScroll:true});return false},
    oferty(daje,patrzy,of,wn){if(wn||P.intro<2||A)return;const r=tablon.naDeske();if(!r||r.t>8)return;const D=r.D,l=lista(r.st),pusta=!(T()?.l||[]).some(w=>tablon.gdzieS(w).st===r.st);if(!l.length&&!pusta)return;const y=W.ziemia(D.x,D.z),w=patrzy(D.x,y+1.5,D.z,6.5,.55,[.95,.7,.8]),q=przyDesce(r.st,0,.45),c=przyDesce(r.st,0,pion()?2.3:1.62);patrzy.p=[q.x,y+.86,q.z];patrzy.c=[c.x,c.z,1.3];
      daje(w,()=>l.length?of('el tablón','tablica ogłoszeń','Escribe',()=>otworz(r.st)):of('el tablón','tablica ogłoszeń','Mira',()=>doSiebie(MYSLI.pusto)))},
    stan:()=>A&&{f:A.f,st:A.st,n:A.n,l:A.l.filter(q=>!q.zegnaj).map(q=>({es:q.es,pis:q.pis,p:+q.p.toFixed(2),pod:q.pod})),a:akt()?.es,q:A.q?.es,luis:A.luis,reka:reka&&reka.toArray().map(v=>+v.toFixed(2))}}}
