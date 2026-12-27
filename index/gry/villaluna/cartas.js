/* Listy od babci: przychodzą barką w dni nieparzyste. Do wieczora ma je Inés, potem leżą na stoliku przy łóżku u cioci.
   Odpisuje się na maszynie u Luisa (maquina.js), tylko jeśli ktoś chce. Luis czyta kartkę po cichu i zakreśla ołówkiem błędy (corrige.js),
   a potem można ją poprawić, zanieść do Inés albo oddać Luisowi do wysłania. Znaczek kosztuje dwie monety. Babcia odpowiada na to, co naprawdę napisano.
   Wszystko jest osobiste, więc leży w P.cta: {n: który list następny, nast: dzień, w którym przyjdzie, jest: list, który czeka, dos: listy przeczytane,
   h: kartka w maszynie, k: kartka wyjęta z maszyny {t,r: ile razy czytał ją Luis,kola,ok}, wys: wysłane, maq: wolno pisać na maszynie, zn: znaczki, cis: ile listów bez odpowiedzi}.
   Wspólne jest tylko S.cta: {t: o której Luis niesie kopertę do Inés, plato: dodatkowy talerz na stole Rosy}. */
import * as X from './silnik.js';
import {CIOCIA} from './swiat.js';
import {STYLE,olowek} from './papier.js';
import {stworzMaquina,uloz} from './maquina.js';
import {kopertaC,sobreM} from './matasellos.js';
import {DZIEN} from './periodico-dane.js';import {wczytajNagrania} from './nagrania.js';
import {HOLA,ADIOS,FIRMA,LISTY,VISITA,CORTAS,TECLAS,TEMATY,CYTATY,INNE,LUIS,JA,INES,ROSA,PYTANIA,MYSL} from './cartas-dane.js';
const {THREE,V,macierz,grupa,daj,klocek}=X,{hypot,max,min,floor,PI}=Math,DRUKM='"Special Elite","Courier Prime","Courier New",monospace';
STYLE.maquina={tlo:'#f4ecd8',txt:'#2a2628',es:'#1c4f9c',h:'#a43a22',guz:'#e2d6ba',waz:'#d8b061',kr:'#b9a47a',kroj:DRUKM};
const gole=t=>t.toLowerCase().normalize('NFD').replace(/(?!\u0303)[\u0300-\u036f]/g,'').normalize('NFC').replace(/[^\p{L}\d]+/gu,' ').trim(),nieparz=d=>d%2===1?d:d+1,bezA=t=>t.normalize('NFD').replace(/[\u0300\u0301\u0308]/g,'').normalize('NFC'),maly=t=>bezA(t.toLowerCase()).replace(/\s+/g,' '),
  /* granica słowa \b nie zna liter z akcentem, więc wzory i tekst porównuje się bez akcentów */WZ=new Map(),pas=(re,t)=>{let r=WZ.get(re);if(!r)WZ.set(re,r=new RegExp(bezA(re.source),re.flags));return r.test(t)};
/* list i jego kartka na ekranie: litery z maszyny, a błędy w kółkach z ołówka; on – kółko, o którym mowa */
export function hojaC(t,K=[],on=-1,naj=7){const u=uloz(t),A=30,B=60,M=54,seg=K.map(e=>{const l={};for(const z of u.zn)if(z.i>=e.od&&z.i<e.do){const q=l[z.r]??={r:z.r,a:z.k,b:z.k};q.a=min(q.a,z.k);q.b=max(q.b,z.k)}return Object.values(l)});
  let r0=0,r1=u.w;if(u.w>naj){const c=on>=0&&seg[on]?.[0]?seg[on][0].r:0;r0=max(0,min(u.w-naj,c-floor(naj/2)));r1=r0+naj}
  const c=document.createElement('canvas');c.width=26*A+2*M;c.height=(r1-r0)*B+2*M-8;const g=c.getContext('2d'),rn=X.rng(7),W_=c.width,H_=c.height;g.fillStyle='#f4ecd8';g.fillRect(0,0,W_,H_);for(let i=0;i<120;i++){g.fillStyle=`rgba(${rn()<.5?'150,118,70':'255,250,235'},${.02+rn()*.04})`;g.beginPath();g.ellipse(rn()*W_,rn()*H_,10+rn()*80,4+rn()*24,rn()*3,0,7);g.fill()}
  g.font=`50px ${DRUKM}`;g.textAlign='center';g.textBaseline='alphabetic';for(const z of u.zn){if(z.r<r0||z.r>=r1)continue;g.globalAlpha=.80+.2*Math.abs(Math.sin(z.i*7.3));g.fillStyle='#2a2628';g.fillText(z.z,M+(z.k+.5)*A,M+(z.r-r0+.72)*B+Math.sin(z.i*3.1)*1.1)}g.globalAlpha=1;
  seg.forEach((l,i)=>{for(const q of l){if(q.r<r0||q.r>=r1)continue;const a=M+q.a*A,b=M+(q.b+1)*A;g.globalAlpha=1;for(let n=on===i?3:1;n--;)olowek(g,(a+b)/2,M+(q.r-r0+.53)*B,(b-a)/2+13,B*.50,i+n*.0)}});g.globalAlpha=1;
  /* kartka ciągnie się dalej: brzeg gaśnie */for(const [jest,y0,y1] of [[r0>0,0,M],[r1<u.w,H_,H_-M]])if(jest){const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,'#000');q.addColorStop(1,'#0000');g.globalCompositeOperation='destination-out';g.fillStyle=q;g.fillRect(0,min(y0,y1),W_,M);g.globalCompositeOperation='source-over'}
  c.className='skrawek';c.dataset.s=.74;c.setAttribute('aria-label',t);return c}
export function stworzCartas(G){
  const {ja,P,npc,osoby,mow,rzuca,doSiebie,poznaj,zrob,zapisz,lubGo,DZ,DOMY,el,gzik,arkusz,$}=G,S=()=>G.S();
  const st=()=>P.cta??={n:0,dos:[],nast:null,jest:null,h:{t:'',c:0,pas:[]},k:null,wys:[],maq:0,zn:0,cis:0,tem:[],cy:0,py:{}};
  const blisko=(id,r)=>{const q=npc[id];return q&&q.jest!==false&&!q.lezy&&hypot(q.x-ja.x,q.z-ja.z)<r&&Math.abs((q.y??ja.y)-ja.y)<2.4},los=(l,i)=>l[((i%l.length)+l.length)%l.length];
  /* ---------- kto sprawdza kartkę: Luis potrzebuje dużego słownika, więc wczytuje się go, gdy ktoś siada do maszyny ---------- */
  let C=null,czekC=null;const korektor=()=>czekC??=Promise.all([import('./corrige.js'),import('./slownik-es.js')]).then(([a,b])=>C=a.stworzCorrige(G.Slownik().wszystkie(),b.slownik())).catch(()=>{czekC=null;return null});
  /* ---------- maszyna ---------- */
  const D=()=>DOMY.luis,maszyna=()=>D()?.masz,naKrzesle=()=>{const q=npc.luis,c=D()?.ST;return!!q&&!!c&&hypot(q.x-c.x,q.z-c.z)<.62&&Math.abs(q.y-c.y)<1},zajete=()=>{const c=D()?.ST;return!!c&&Object.values(osoby).some(o=>o.jest!==false&&hypot(o.x-c.x,o.z-c.z)<.55&&Math.abs(o.y-c.y)<1.3)};
  let czeka=0,pokaz=null;
  const M=stworzMaquina({ja,kam:G.kam,karty:G.karty,graj:G.graj,lapa:G.lapa,wyglad:G.wyglad,mysl:doSiebie,zapisz,
    gdzie(){const m=maszyna(),c=D()?.ST;return m&&c?{x:m.x,y:m.y,z:m.z,k:m.k,siad:{x:c.x,z:c.z,y:c.y,k:c.k},widac:v=>{m.g.visible=v}}:null},
    hoja(){const s=st();/* kartka, którą ktoś ma przy sobie, wraca do wałka razem z kółkami Luisa */if(s.k&&!/\S/.test(s.h.t.replace(/Querida abuela:/,''))){s.h={t:s.k.t,c:s.k.t.length,pas:[],kola:(s.k.kola||[]).map(e=>({...e})),r:s.k.r};s.k=null;zapisz()}return s.h},
    gotowa(w){const s=st();s.k={t:w.t,r:s.h.r||0,nr:s.dos.at(-1)?.i??-1,kola:[]};s.h={t:'',c:0,pas:[]};zapisz();setTimeout(()=>{if(blisko('luis',5)&&!G.otwarte()&&!npc.luis.iz?.szuka)lee();else doSiebie(MYSL.blanca)},1100)},
    obok(){const l=st().dos.at(-1);return l?listC(l):null},leer(){const l=st().dos.length;if(l)leer(l-1)}});
  function siadaj(){const s=st();if(M.przyStole())return;if(zajete())return doSiebie(LUIS.ocup);if(!s.maq){if(blisko('luis',7))return prosi();return doSiebie(LUIS.primero)}
    korektor();czcionka();wczytajNagrania('maquina');if(naKrzesle()){czeka=6;return rzuca('luis',LUIS.sitio,'',1)}G.przedStolem();M.siadaj()}
  const prosi=()=>ciag('luis',[LUIS.pide[1],LUIS.pide[2],LUIS.pide[3]],{},()=>{const s=st();s.maq=1;zapisz();poznaj('la máquina de escribir','maszyna do pisania',null,true)});
  /* kilka kwestii po kolei */
  function ciag(kto,l,o,f){const [a,...r]=l;mow(kto,a,'',[{es:'Sigue.',pl:'Mów dalej.',f:()=>r.length?ciag(kto,r,o,f):f?.()}],typeof o==='function'?o():{...o,przed:o.przed?.()})}
  /* ---------- Luis czyta ---------- */
  async function lee(){const s=st(),k=s.k;if(!k)return;mow('luis',LUIS.lee[1],'',[{es:'Sigue.',pl:'Mów dalej.',f:()=>czyta()}],{przed:hojaC(k.t)});await korektor();
    async function czyta(){if(!await korektor())return;C.imiona([P.imie,...(S().osoby||[]).map(q=>q?.imie)]);const rodz=C.rodzaj(k.t);k.r=(k.r||0)+1;k.rodz=rodz;zapisz();if(rodz){const t=LUIS.rodzaj[rodz];k.kola=[];k.ok=rodz==='pusty'?0:1;zapisz();return ciag('luis',[t],{},rodz==='pusty'||rodz==='litery'||rodz==='polski'?()=>{s.h={t:k.t,c:k.t.length,pas:[]};s.k=null;zapisz()}:()=>co())}
      const K=C.kolka(k.t).k,p=C.pochwala(k.t),m=maly(k.t),tem=(LUIS.tema.find(([re])=>pas(re,m))||[0,LUIS.temaInne])[1],akc=K.some(e=>/^(akcent|tu|el|mi|si|se|pytajne|esta|mas|ayer-llego)$/.test(e.id));
      const pochw=p.dl&&p.dl.length<74&&k.dl!==p.dl?LUIS.dl(p.dl):p.til>2&&!akc?LUIS.til(p.til):p.pyt?LUIS.pyt:p.zdan===1?LUIS.jedna:p.en?LUIS.enie:p.til>2&&!akc?LUIS.til(p.til):LUIS.nic;k.dl=p.dl;
      k.kola=K.map(e=>({od:e.od,do:e.do,co:e.co,jak:e.jak}));k.ok=1;k.cyt=cytat(k.t);k.nr??=-1;lubGo('luis',k.r===1?.6:.1);zapisz();
      const l=k.r===1?[tem,pochw]:[];if(!K.length)return ciag('luis',[...l,k.r===1?LUIS.zero:LUIS.fin],{przed:()=>hojaC(k.t)},co);
      l.push(k.r===1?LUIS.kola(K.length):LUIS.druga(K.length));G.graj('szelest',.10,{v:1.4});ciag('luis',l,{przed:()=>hojaC(k.t,K)},()=>kolko(K,0))}}
  /* jedno kółko: podpowiedź, potem podobny dobry przykład, a na końcu gotowa forma; dobrze powiedziana poprawka też wystarczy */
  function kolko(K,i,st_=0,co_){const s=st(),k=s.k;if(!k)return;if(i>=K.length)return ciag('luis',[LUIS.fin],{przed:()=>hojaC(k.t,K)},co);const e=K[i],dalej=()=>kolko(K,i+1),jak=e.jak&&gole(e.jak);
    const t=co_||(st_===0?e.rada+(e.jeszcze?' '+LUIS.otro(e.jeszcze):''):st_===1?`${LUIS.mira} ${e.wzor.slice(0,2).map(x=>`«${x}»`).join(' ')}`:e.jak?LUIS.jak(e.jak):LUIS.jakNo);
    const o=(q,f)=>({es:q[0][0],pl:q[0][1],tem:q[1],f}),odp=[...(st_<1?[o(JA.pista,()=>kolko(K,i,1))]:[]),...(st_<2?[o(JA.como,()=>kolko(K,i,2))]:[]),o(JA.sigue,dalej)];
    mow('luis',t,'',odp,{przed:hojaC(k.t,K,i),slowa:e.jak?[e.jak,e.jak.toLowerCase()]:[],probuj:(l,kon)=>{if(!kon||!jak)return false;const g=l.map(gole);if(g.some(x=>x===jak||(' '+x+' ').includes(' '+jak+' '))){setTimeout(()=>ciag('luis',[los(LUIS.brawo,i+k.r)],{przed:()=>hojaC(k.t,K,i)},dalej),20);return true}
      /* powtórzone to samo, co w kółku */if(gole(e.co)===g[0]&&g[0]!==jak){setTimeout(()=>kolko(K,i,st_,los(LUIS.blisko,i)),20);return true}return false}})}
  function co(){const s=st(),k=s.k;if(!k)return;const o=(q,f)=>({es:q[0][0],pl:q[0][1],tem:q[1],f});
    mow('luis',k.r>1||!k.kola?.length?LUIS.co:LUIS.co,'',[...(k.kola?.length?[o(JA.arreglo,()=>mow('luis',LUIS.arregla,'',[{es:'Gracias.',pl:'Dziękuję.',f(){}}]))]:[]),o(JA.yo,()=>mow('luis',s.zn?LUIS.llevo.replace(/ Son dos.*/,''):LUIS.llevo,'',[{es:'Gracias.',pl:'Dziękuję.',f(){}}])),o(JA.tu,()=>oddaje()),o(JA.nada,()=>{})],{przed:hojaC(k.t,k.kola||[])})}
  function oddaje(){const s=st(),{h}=S();let t;if(s.zn>0){s.zn--;t=LUIS.mandaSello}else if(P.monety>=2){P.monety-=2;DZ.moneta();zrob('handel',{s:'ines',za:2});t=h>=9&&h<19.4?LUIS.mandaYa:LUIS.manda}else if((P.lub?.luis||0)>=0){t=LUIS.mandaFia;lubGo('luis',-.2)}else return mow('luis',LUIS.mandaNo,'',[{es:'Vale.',pl:'Dobrze.',f(){}}]);
    wysyla('luis');zrob('cta',{a:'lleva'});mow('luis',t,'',[{es:'Muchas gracias.',pl:'Bardzo dziękuję.',f(){}}])}
  /* zdanie, które babcia zacytuje: najdłuższe z tych, w których Luis nic nie znalazł */
  function cytat(t){const Z=C.zdania(t).map(T=>T.s).filter(q=>/^\p{Lu}/u.test(q)&&/[.!]$/.test(q)&&q.length<=88&&q.split(' ').length>=3&&!/querida|abuela:|un beso|gracias por/i.test(q)&&!C.sprawdz(q).length);return Z.sort((a,b)=>b.length-a.length)[0]||''}
  /* ---------- wysłane: barka zabiera list w najbliższy nieparzysty ranek, a odpowiedź wraca następnym kursem ---------- */
  const odplywa=kto=>{const {dz,h}=S();/* wieczorem Luis zaniesie ją dopiero rano, gdy barka już płynie */if(kto==='luis'&&h>=19.4)return nieparz(dz+2);return dz%2===1&&h<8.1?dz:nieparz(dz+1)};
  function wysyla(kto){const s=st(),k=s.k,od=odplywa(kto);s.wys.push({t:k.t.replace(/[\v\n]+/g,' '),nr:k.nr,dz:S().dz,od,kto,cyt:k.cyt||'',rodz:k.rodz||''});if(s.wys.length>8)s.wys.shift();s.k=null;s.cis=0;s.nast=min(s.nast??1e9,od+2);zapisz();return od}
  /* ---------- babcia pisze ---------- */
  /* bez odpowiedzi babcia pisze co cztery dni, a później, gdy historia jest opowiedziana, raz na tydzień, razem z gazetą */
  const jakiNast=dz=>{if(st().n<LISTY.length)return nieparz(dz+4);for(let d=dz+2;d<dz+16;d++)if(DZIEN(d))return d;return nieparz(dz+8)};
  function pisze(dz){const s=st(),nr=s.n,L=LISTY[nr],nowe=s.wys.filter(q=>!q.odp&&q.od+2<=dz),a=[];let krotki=0;
    if(!nowe.length&&s.dos.length&&++s.cis>=3&&s.cis%2===1){krotki=1;a.push(los(TECLAS,s.cis))}
    if(nowe.length){const q=nowe.at(-1),t=maly(nowe.map(x=>x.t).join(' '));for(const x of nowe)x.odp=1;if(q.rodz==='polski'||q.rodz==='litery')a.push(INNE.lejos);else{const pyt=LISTY[q.nr],o=pyt?.odp.find(([re])=>pas(re,t))?.[1],tem=TEMATY.find(([id,re])=>!s.tem.includes(id)&&pas(re,t.replace(/querida abuela:?/,''))&&!(o&&id!=='como'&&id!=='pena'));if(o)a.push(o);if(tem){a.push(tem[2]);s.tem.push(tem[0]);if(s.tem.length>7)s.tem.shift()}if(q.cyt)a.push(los(CYTATY,s.cy++)(q.cyt));if(!a.length)a.push(los(INNE.nada,s.cy++))}}
    const cruce=s.wys.some(q=>!q.odp);if(krotki)return{i:-1,hola:los(HOLA,s.dos.length),t:a,ad:'Un beso,',dz};
    if(L){if(L.id==='mesa')a.unshift(s.wys.some(q=>q.odp&&q.nr>=6&&pas(VISITA.re,maly(q.t)))?VISITA.tak:VISITA.nie);const w=[...L.t];if(L.juz&&nowe.some(x=>pas(L.juz[0],maly(x.t))))w[w.length-1]=L.juz[1];a.push(...w)}else a.push(...los(CORTAS,nr-LISTY.length));
    s.n++;return{i:nr,hola:nr?los(HOLA,nr):HOLA[1],t:a,ad:los(ADIOS,nr),pd:L?.pd||(cruce?INNE.cruce:''),sello:L?.sello||0,dz}}
  function poczta(){if(P.intro<2)return;const s=st(),{dz,h}=S();if(s.jest||dz<3)return;s.nast??=dz%2===1&&h<12.5?dz:nieparz(dz+1);if(dz<s.nast||dz===s.nast&&h<13)return;/* po długiej przerwie czeka jeden list, nie pięć */s.jest=pisze(dz);s.jest.od=dz;s.nast=null;zapisz()}
  const uInes=()=>{const j=st().jest,{dz,h}=S();return!!j&&j.od===dz&&h<20.4};
  function bierze(){const s=st(),j=s.jest;if(!j)return;s.jest=null;s.dos.push(j);if(s.dos.length>16)s.dos.shift();if(j.sello)s.zn=(s.zn||0)+1;const cz=s.wys.filter(q=>!q.odp).at(-1);s.nast=cz?max(cz.od+2,nieparz(S().dz+2)):jakiNast(S().dz);zapisz();poznaj('el sobre','koperta',null,true);leer(s.dos.length-1,1)}
  /* ---------- list na ekranie ---------- */
  const wiersze=l=>[l.hola,...l.t,l.ad,FIRMA,...(l.pd?[l.pd]:[])];
  function leer(i,pierwszy){const s=st(),l=s.dos[i];if(!l)return;const d=el('div','deska');d.dataset.styl='maquina';const p=(t,k='cytat')=>{const e=el('p',k,t);e.lang='es';return e},od=n=>{const e=el('div','odstep');e.dataset.h=n;return e};
    d.append(p(l.hola),od(10));for(const t of l.t)d.append(p(t),od(9));d.append(od(4),p(l.ad),p(FIRMA));if(l.pd)d.append(od(12),p(l.pd));const r=el('div','rzad');if(i>0)r.append(gzik('‹ La anterior',()=>leer(i-1)));if(i<s.dos.length-1)r.append(gzik('La siguiente ›',()=>leer(i+1)));r.append(gzik('Guárdala',()=>{G.zamknijArkusz();if(pierwszy&&!s.pyt1){s.pyt1=1;zapisz();setTimeout(()=>doSiebie(MYSL.pregunta),500)}},'wazny'));d.append(od(8),r);DZ.kartkuj(.9);if(l.sello&&pierwszy)poznaj('el sello','znaczek pocztowy',null,true);/* miara liter musi być z właściwej czcionki */czcionka().then(()=>{arkusz(d);G.karta().st=STYLE.maquina;G.karta().brudna=true})}
  let czc=null;const czcionka=()=>czc??=Promise.race([document.fonts.load('30px "Special Elite"','Querida ñá¿').catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);
  /* mały obraz listu, który leży obok maszyny */
  function listC(l){const c=document.createElement('canvas');c.width=512;c.height=724;const g=c.getContext('2d');g.fillStyle='#f1e7cf';g.fillRect(0,0,512,724);g.fillStyle='#3a3436';g.font=`19px ${DRUKM}`;let y=54;for(const a of wiersze(l)){let w='';for(const s of a.split(' ')){if(g.measureText(w+' '+s).width>424){g.fillText(w,44,y);y+=25;w=s}else w=w?w+' '+s:s}g.fillText(w,44,y);y+=36;if(y>700)break}return c}
  /* ---------- rozmowy ---------- */
  const o=(q,f)=>({es:q[0][0],pl:q[0][1],tem:q[1],f});
  function opcje(id){const s=st(),l=[];if(P.intro<2)return l;
    if(id==='luis'){if(!s.maq)l.push({es:LUIS.pide[0][0],pl:LUIS.pide[0][1],tem:['la máquina de escribir','maszyna do pisania','escribir a máquina'],f:prosi});if(s.k)l.unshift(s.k.ok?{es:JA.tu[0][0],pl:JA.tu[0][1],tem:JA.tu[1],f:co}:{es:LUIS.lee[0][0],pl:LUIS.lee[0][1],tem:['leer mis líneas','przeczytać moje zdania','la hoja'],f:lee})}
    if(id==='ines'){if(uInes())l.unshift(o(INES.algo,daje));else if(!s.jest&&S().dz%2===1&&S().h<13&&s.n<3)l.push(o(INES.algo,()=>mow('ines',INES.nada,'',G.oCzym('ines'),{wolna:'ines'})));if(s.k)l.unshift(o(INES.mandar,manda))}
    for(const k in PYTANIA){const q=PYTANIA[k],i=LISTY.findIndex(x=>x.id===k);if(q.kto!==id||!s.dos.some(x=>x.i===i))continue;if(!s.py[k])l.unshift(o(q.q,()=>pyta(k,0)));else if(k==='visita'&&s.py[k]===2)l.push(o(q.luego,()=>{s.py[k]=1;lubGo('rosa',1.5);zapisz();ciag('rosa',q.tomas,{})}))}
    return l}
  function pyta(k,i){const q=PYTANIA[k],[t,odp]=q.r[i];if(!odp){const s=st();s.py[k]=1;zapisz();if(k==='mesa'){lubGo('rosa',1);zrob('cta',{a:'plato'})}return mow(q.kto,t,'',G.oCzym(q.kto),{wolna:q.kto})}
    mow(q.kto,t,'',odp.map(a=>({es:a[0],pl:a[1],f(){if(a[2]){const s=st();s.py[k]=a[2]==='tomas'?1:2;if(a[2]==='tomas')lubGo('rosa',1.5);zapisz();return ciag(q.kto,q[a[2]],{})}pyta(k,i+1)}})))}
  const daje=()=>mow('ines',INES.toma,'',[{es:'Gracias, Inés.',pl:'Dziękuję, Inés.',f:bierze}],{przed:koperta(['tren','ancla'])});
  const koperta=l=>{const c=kopertaC(l);c.dataset.s=.52;return c};
  function manda(){const s=st();if(!s.k)return;if(!s.k.ok)return mow('ines',INES.luis,'',G.oCzym('ines'),{wolna:'ines'});const fin=()=>{const od=wysyla('ja');lubGo('ines',.4);zapisz();G.graj('stuk',.30,{v:.7});G.graj('stuk',.34,{v:.62,za:.42});mow('ines',INES.ya(od-S().dz),'',[{es:'Gracias, Inés.',pl:'Dziękuję, Inés.',f(){}}],{przed:koperta(['ancla'])})};
    mow('ines',los(INES.pesa,s.wys.length),'',[...(s.zn>0?[o(INES.sello,()=>{s.zn--;fin()})]:[]),o(INES.paga,()=>{if(P.monety<2)return mow('ines',INES.malo,'',[{es:'Vale.',pl:'Dobrze.',f(){}}]);P.monety-=2;DZ.moneta();zrob('handel',{s:'ines',za:2});fin()}),o(INES.luego,()=>{})],{przed:koperta(s.zn>0?['bez']:['bez'])})}
  /* ---------- Luis zanosi kopertę ---------- */
  const abs_=()=>S().dz*24+S().h;
  function regula(kto,d){const s=S();s.cta??={};if(d.a==='lleva'){const h=s.h;s.cta.t=h>=9&&h<19.4?abs_()+.35:(h<9?s.dz:s.dz+1)*24+9.1}else if(d.a==='plato')s.cta.plato=1;else if(d.a==='ya')s.cta.t=0;else return;G.rozglos()}
  function cel(id){const t=S().cta?.t;if(id!=='luis'||!t)return null;const a=abs_();if(a<t||a>t+3)return null;const p=G.W.DRZWI?.ines;return p?{x:p.x,z:p.z,k:p.k,h:t,smialo:1}:null}
  let stoiL=0;
  /* ---------- rzeczy w świecie ---------- */
  const NOC=V(3.955,.852,1.745);let plik=null,nPl=-1;const przyLozku=()=>{const c=CIOCIA;return NOC.clone().applyMatrix4(macierz(c.x,c.y,c.z,c.ry))};
  /* gdy Rosa zaprosi Nieves, na jej stole codziennie stoi jeden talerz więcej */let tal=null;function talerzyk(){if(tal||!S().cta?.plato)return;const c=CIOCIA;tal=grupa(()=>X.w(macierz(c.x,c.y+.22,c.z,c.ry),()=>X.w(macierz(-.6,0,.1),()=>{daj('kolor',X.toczony([[0,.004],[.08,.004],[.13,.022],[.135,.028],[.08,.014],[0,.012]],26),.01,.80,.41,0,0,0,0xfbf8f0);const t=new THREE.TorusGeometry(.115,.006,5,28);t.rotateX(PI/2);daj('kolor',t,.01,.822,.41,0,0,0,0xb5483a);daj('szklo',X.toczony([[0,.11],[.038,.11],[.032,0]],16),.13,.80,.27);daj('metal',klocek(.012,.006,.17),.185,.805,.43,0,0,0,0xdfe4ea)})));X.scena.add(tal)}
  function tykP(){talerzyk();const s=st(),n=min(5,s.dos.length),nowy=!!s.jest&&!uInes(),k=n*2+nowy;if(k===nPl)return;nPl=k;plik?.removeFromParent();plik=null;if(!n&&!nowy)return;plik=new THREE.Group();const r=X.rng(5);plik.add(grupa(()=>{for(let i=0;i<n;i++)daj('kolor',klocek(.150,.0045,.100),(r()-.5)*.012,.003+i*.0052,(r()-.5)*.010,(r()-.5)*.14,0,0,[0xe9dcbc,0xf0e6cd,0xe3d3ac][i%3]);if(n>1)daj('lina',klocek(.004,n*.0052+.003,.106),0,n*.0026+.001,0,0,0,0,0xb99a68)}));if(nowy){const e=sobreM();e.scale.setScalar(.74);e.position.set(.004,n*.0052+.003,0);e.rotation.y=.22;plik.add(e)}const c=CIOCIA;plik.position.copy(przyLozku());plik.rotation.y=c.ry+.1;X.scena.add(plik)}
  function oferty(daje_,patrzy,of,wn){if(wn==='luis'){const m=maszyna();if(m&&!M.przyStole())daje_(patrzy(m.x,m.y+.08,m.z,2.3,.26,[.06,.20,.22])*1.05,()=>of('la máquina de escribir','maszyna do pisania',zajete()?'':st().k?'Pon la hoja otra vez':'Siéntate a escribir',siadaj))}
    if(wn==='rosa'&&plik){const s=st(),p=plik.position,nowy=!!s.jest&&!uInes();daje_(patrzy(p.x,p.y+.02,p.z,2.2,.12,[.03,.07,.10])*1.06,()=>nowy?of('el sobre','koperta','Ábrelo',bierze):of('las cartas','listy',s.dos.length>1?'Léelas':'Léela',()=>leer(s.dos.length-1)))}}
  let t5=0,krzyk=0;
  function tyk(dt){M.tyk(dt);if(G.karta){const w=$('arkusz').firstElementChild?.dataset?.styl,k=STYLE[!$('arkusz').hidden&&w?w:'papier'];if(G.karta().st!==k){G.karta().st=k;G.karta().brudna=true}}
    if(czeka>0){czeka-=dt;if(G.wn()!=='luis')czeka=0;else if(!naKrzesle()||czeka<=.1){czeka=0;if(!G.otwarte()&&!zajete()&&!naKrzesle()){G.przedStolem();M.siadaj()}}}
    if((t5-=dt)>0)return;t5=.5;poczta();tykP();const s=st(),j=s.jest;
    if(j&&!G.otwarte()&&!M.przyStole()){if(uInes()){if(!j.kr&&blisko('ines',11)&&G.razem('ines')&&(j.kr=1)){zapisz();rzuca('ines',los(INES.grito,s.dos.length),'',1)}}else if(!j.ro&&G.wn()==='rosa'&&blisko('rosa',7)&&(j.ro=1)){zapisz();rzuca('rosa',ROSA.sobre,'',1)}}
    if(!G.gosc()&&S().cta?.t){const p=G.W.DRZWI?.ines,q=npc.luis,a=abs_()-S().cta.t;if(a>3)regula(0,{a:'ya'});else if(a>0&&p&&hypot(q.x-p.x,q.z-p.z)<1&&(stoiL+=.5)>5){stoiL=0;zrob('cta',{a:'ya'})}}}
  return{M,tyk,opcje,oferty,regula,cel,siadaj,leer,lee,
    /* stałe pozwolenie: kto może pisać na maszynie, wchodzi do Luisa od rana do nocy */staly:d=>d==='luis'&&!!P.cta?.maq&&(S().h>7.9&&S().h<23.2||M.przyStole()),
    /* krzesło zajęte albo ktoś prosi o miejsce: Luis wstaje i robi coś innego */zajmuje:()=>M.przyStole()||czeka>0||zajete(),
    test:{st,plik:()=>plik,talerz:()=>tal,pisze,poczta,bierze,manda,co,kolko,korektor,C:()=>C,maszyna,wysyla,hojaC}}}
