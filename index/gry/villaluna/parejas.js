/* Remedios (dom numer 5) i dwie pary: Pedro i Remedios, Paco i Inés. Plan dnia Remedios, stolik do kawy, bułeczka z imieniem oraz to, co osoba grająca może zrobić:
   zapytać, kto dla kogo kim jest, przekazać dalej czyjeś słowa, złożyć życzenia. Teksty: parejas-dane.js, spotkania: parejas-plan.js, izba: parejas-dom.js.
   Wszystko widoczne w świecie wynika z dnia i godziny, więc niczego nie ma w S; przekazane słowa każda osoba ma własne (P.par). */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {WIEDZA,RETRETE} from './pytania.js';
import {ZAJECIA} from './zajecia.js';
import {obrecz} from './obejscia.js';
import {DOMY as DZIALKI} from './cuesta-uklad.js';
import {zawczasu} from './zawczasu.js';
import {krzeslo} from './asiento.js';
import {spotkania} from './charla.js';
import {klienci} from './cola.js';
import {data} from './periodico-textos.js';
import {WIEDZA_R,ESC_R,DIEZ_R,O_REMEDIOS,CZYN_R,RECADOS,ODDANE,SANTOS,SWIETO,DZIEKI,BOLLO,SILLA_T,SALEN,DISCUTEN,CONOCIO} from './parejas-dane.js';
import {KAWA,kawaDnia,spacerDnia} from './parejas-plan.js';
const {THREE,V,daj,grupa,klocek,decha,walec,toczony,kl,mix,scena,przeszkody}=X,{sin,cos,PI,min,max,hypot,floor}=Math;
WIEDZA.remedios={...WIEDZA_R,esc:ESC_R,diez:DIEZ_R};RETRETE.remedios='puerto';for(const [a,b,t] of O_REMEDIOS)if(WIEDZA[a])(WIEDZA[a].am??={})[b]=t;
const gl=(a,b,x)=>{const t=kl((x-a)/(b-a),0,1);return t*t*(3-2*t)},kul=(q,a=1,b=1,c=1,n=14)=>new THREE.SphereGeometry(q,n,max(6,n*.7|0)).scale(a,b,c);
/* ---------- podwórko domu numer 5: x w prawo od drzwi, z w stronę uliczki ---------- */
const D5=DZIALKI.find(d=>d.n==='caly'),F5=D5.gl/2,p5=(x,z,k,o={})=>({x:D5.x+x*cos(D5.k)+z*sin(D5.k),z:D5.z-x*sin(D5.k)+z*cos(D5.k),k:k+D5.k,y:0,podl:D5.y,dokl:1,...o});
/* kamienna ławka pod oknem (stoi w cuesta.js): patrzy się z niej w stronę młyna, a morze ma się za plecami; dalej od ściany jest już bruk uliczki, wyższy od podwórka */
const ZYDEL=()=>p5(-1.3,F5+.40,-.45,{y:.51});
const barr=ZAJECIA.maria.find(z=>z.m==='maria2'),siec=ZAJECIA.mar.find(z=>z.m==='mar2'),zd=n=>({m:'par_'+n,v:CZYN_R[n][0],zd:CZYN_R[n].slice(1)});
const RUCH={remendar:{...siec,...zd('remendar')},barrer:{...barr,...zd('barrer')},
 regar:{...zd('regar'),k:[-.15,.52,.52],rz:{jarra(){daj('gladki',toczony([[0,0],[.05,0],[.066,.07],[.046,.14],[.056,.17],[.044,.165],[0,.13]],18),0,-.08,0,0,0,0,0x3f6f8c)}},r(t,u){const s=sin(t*1.3);u.jarra.position.set(-.13,.58,.36);u.jarra.rotation.x=.72+.12*s;u.chwyt(2,0,.02,-.05,u.jarra);return{l:-.15,p:-1.3,poch:.18}}},
 comer:{...zd('comer'),k:[0,.60,.32],rz:{kromka(){daj('kolor',klocek(.12,.022,.085),0,0,0,0,0,0,0xe0b878);for(const e of [-1,1])daj('kolor',kul(.012,3.6,.8,1,9),0,.018,e*.020,0,0,0,0x9fb0ba)}},r(t,u){const c=t/4.6%1,a=gl(.30,.48,c)*(1-gl(.62,.80,c)),h=u.h;u.kromka.position.set(-.05*a-.07*(1-a),mix(.44,.665,a)*h,mix(.30,.245,a));u.kromka.rotation.x=.5*a;u.chwyt(2,-.05,-.012,-.01,u.kromka);u.chwyt(1,.08,.40*h,.25);return{l:-1.0,p:-1.2-.6*a,poch:.03*a,siedzi:1}}}};
const daj5=(n,p)=>({...p,zaj:RUCH[n]});
export function stworzParejas(G){
  const {npc,ja,P,LUDZIE}=G,S=()=>G.S(),imie=id=>LUDZIE[id].i;let T=0,para=null,bulka=null,stol=null;
  /* ---------- plan dnia Remedios ---------- */
  function plan(id,C){if(id!=='remedios')return null;const h=C.h;
    if(h>=8.15&&h<8.75)return daj5('barrer',p5(1.55,F5+.95,.5));if(h>=11.05&&h<11.3)return daj5('regar',p5(.18,F5+.86,PI));if(h>=13.6&&h<14.3)return daj5('comer',ZYDEL());
    if(h>=9.3&&h<11||h>=11.4&&h<13.2||h>=14.9&&h<18.3&&!kawaDnia(C.dz))return daj5('remendar',ZYDEL());return null}
  /* ---------- stolik do kawy u Pedra ---------- */
  for(const [q,r] of [[KAWA,.34],[KAWA.teresa,.22]])przeszkody.push({x:q.x,z:q.z,r});
  function zrobStol(){const y=W.grunt(KAWA.x,KAWA.z),na=(q,f)=>X.w(X.macierz(q.x,W.grunt(q.x,q.z)-y,q.z,q.k||0),f);
    stol=grupa(()=>{const C=(x,z,f)=>X.w(X.macierz(KAWA.x+x,0,KAWA.z+z,0),f);
      C(0,0,()=>{for(let i=0;i<4;i++)daj('drewno',decha(.62,.030,.132),0,.555,-.204+i*.136,0,0,0,i%2?0xb98d5a:0xc49a66);for(const e of [-1,1]){for(const q of [-1,1])daj('drewno',klocek(.045,.55,.045),e*.24,.275,q*.20,0,0,0,0x8a6340);daj('drewno',klocek(.035,.06,.40),e*.24,.50,0,0,0,0,0x8a6340)}
        /* kawiarka na podstawce i dwie filiżanki */daj('drewno',walec(.085,.085,.014,20),.13,.578,0,0,0,0,0x6a4a30);daj('metal',toczony([[0,0],[.052,0],[.050,.01],[.038,.075],[.040,.082],[.052,.155],[.030,.172],[0,.176]],10),.13,.586,0,0,0,0,0xb8bec2);daj('gladki',kul(.012,1,1.1,1),.13,.772,0,0,0,0,0x2a2624);daj('gladki',klocek(.016,.085,.020),.200,.690,0,0,0,-.12,0x2a2624);daj('gladki',klocek(.034,.014,.018),.184,.728,0,0,0,0,0x2a2624);daj('metal',new THREE.ConeGeometry(.014,.034,8).rotateZ(PI/2.6),.072,.735,0,0,0,0,0xb8bec2);
        for(const [x,z,k] of [[-.06,-.17,0x3f6f8c],[-.10,.17,0xb5483a]]){daj('gladki',toczony([[0,0],[.052,.004],[.060,.012],[0,.008]],20),x,.572,z,0,0,0,0xf2ead8);daj('gladki',toczony([[0,0],[.022,0],[.034,.020],[.037,.050],[.034,.050],[.030,.020],[0,.008]],20),x,.580,z,0,0,0,0xf2ead8);daj('kolor',obrecz(.0365,.003,20).rotateX(PI/2),x,.622,z,0,0,0,k);daj('kolor',walec(.034,.034,.003,18),x,.618,z,0,0,0,0x3a2418);daj('gladki',obrecz(.013,.004,10),x+.045,.606,z,0,0,0,0xf2ead8)}});
      for(const q of [KAWA.rem,KAWA.pedro])na(q,()=>{daj('drewno',walec(.185,.180,.036,22),0,.438,0,0,0,0,0xc09a68);for(let i=0;i<3;i++){const a=i*PI*2/3+.4;daj('drewno',walec(.016,.021,.45,8),sin(a)*.125,.215,cos(a)*.125,cos(a)*.17,0,-sin(a)*.17,0x8a6340)}});
      /* krzesło Teresy: ciemniejsze i wywoskowane, na oparciu wyrżnięty kwiat */na(KAWA.teresa,()=>{krzeslo(0x7a4a2c);daj('drewno',kul(.020,1,1,.5),0,.90,-.172,0,0,0,0xd8a868);for(let i=0;i<5;i++)daj('drewno',kul(.018,1,1,.4),.032*sin(i*1.257),.90+.032*cos(i*1.257),-.174,0,0,0,0xc08a50)})});
    stol.position.y=y;scena.add(stol);
    para=[0,1,2].map(i=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.10,.17),PARA());m.userData.i=i;m.visible=false;m.renderOrder=3;scena.add(m);return m})}
  let mP=null;const PARA=()=>mP??=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,30);r.addColorStop(0,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,opacity:.5})})();
  /* ---------- bułeczka z imieniem: czeka na zydlu przed piekarnią, aż Inés ją zabierze ---------- */
  const odbior=dz=>{let t=99;for(const e of spotkania(dz))if(/paco\+ines$/.test(e.n)&&!/^(banco|sale|paseo)/.test(e.n))t=min(t,e.h0+.12);for(const q of klienci(dz,'paco'))if(q.id==='ines')t=min(t,q.h+.12);return t>20?12:t};
  const BULKA=()=>{const m=W.DRZWI.paco,c=cos(m.k),s=sin(m.k),x=3.02,z=1.05;return{x:m.x+x*c+z*s,z:m.z-x*s+z*c,k:m.k+.3}};
  function zrobBulke(){const q=BULKA();przeszkody.push({x:q.x,z:q.z,r:.22});bulka=grupa(()=>{daj('gladki',toczony([[0,0],[.075,0],[.125,.018],[.128,.024],[.08,.010],[0,.010]],26),0,.475,0,0,0,0,0xf2ead8);daj('kolor',obrecz(.118,.004,28).rotateX(PI/2),0,.496,0,0,0,0,0x3f6f8c);
      daj('kolor',kul(.068,1.12,.62,.92,20),0,.522,0,0,0,0,0xd8964a);daj('kolor',kul(.060,1.05,.42,.86,20),0,.542,0,0,0,0,0xc67c34);for(let i=0;i<9;i++)daj('kolor',klocek(.008,.006,.008),.040*sin(i*2.4)*(i%3+1)/3,.566-.002*(i%3),.034*cos(i*2.4)*(i%3+1)/3,i,.3,0,0xfaf4e6);
      daj('kolor',klocek(.15,.004,.11),.075,.489,.045,.5,0,-.10,0xf6f0e0);for(const e of [-1,1])daj('kolor',klocek(.15,.0045,.007),.075+e*.018,.4895,.045+e*.032,.5,0,-.10,0xb5483a)});
    const st=grupa(()=>{daj('drewno',walec(.19,.185,.036,22),0,.455,0,0,0,0,0xb98d5a);for(let i=0;i<3;i++){const a=i*PI*2/3;daj('drewno',walec(.016,.021,.46,8),sin(a)*.13,.225,cos(a)*.13,cos(a)*.17,0,-sin(a)*.17,0x8a6340)}});
    for(const g of [st,bulka]){g.position.set(q.x,W.grunt(q.x,q.z),q.z);g.rotation.y=q.k;scena.add(g)}bulka.visible=false}
  const jestBulka=()=>{const s=S();return s.h>=7.45&&s.h<odbior(s.dz)};
  zawczasu('parejas',()=>[()=>zrobStol(),()=>zrobBulke()]);
  function tyk(dt){T+=dt;const s=S();if(!s)return;
    if(bulka){const q=bulka.position,d=hypot(q.x-ja.x,q.z-ja.z),ma=jestBulka();/* znika w łapie Inés albo gdy nikt nie patrzy z bliska */if(bulka.visible!==ma&&(!bulka.byla||d>14||!ma&&hypot((npc.ines?.x??99)-q.x,(npc.ines?.z??99)-q.z)<3)){bulka.visible=ma;bulka.byla=1}}
    if(para){const pi=kawa()&&hypot(KAWA.x-ja.x,KAWA.z-ja.z)<14;for(const m of para){m.visible=pi;if(!pi)continue;const f=(T*.34+m.userData.i/3)%1,[x,z]=[[.13,0],[-.06,-.17],[-.10,.17]][m.userData.i];m.position.set(KAWA.x+x+.02*sin(T*1.7+m.userData.i*2),stol.position.y+(m.userData.i?.66:.80)+f*.20,KAWA.z+z);m.scale.setScalar(.5+f*.7);m.quaternion.copy(X.kam.quaternion)}mP.opacity=.42}}
  const przy=(id,q)=>{const n=npc[id];return!!n&&n.jest!==false&&hypot(n.x-q.x,n.z-q.z)<1.1};
  const kawa=()=>{const s=S();return kawaDnia(s.dz)&&s.h>KAWA.h-.4&&s.h<KAWA.h+1.5&&przy('pedro',KAWA.pedro)&&przy('remedios',KAWA.rem)};
  /* ---------- przekazywanie słów: P.par.r[nr] = dzień wzięcia, .o[nr] = dzień oddania ---------- */
  const M=()=>{const m=P.par??={};m.r??={};m.o??={};m.w??={};return m},cicho=t=>` ${t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z ]/g,' ').replace(/ +/g,' ').trim()} `;
  const niosę=i=>{const m=M();return m.r[i]!==undefined&&m.o[i]===undefined},wolny=i=>{const m=M();return m.r[i]===undefined||m.w[i]!==undefined&&S().dz-m.w[i]>=6};
  const wez=i=>{const m=M();m.r[i]=S().dz;delete m.o[i];delete m.w[i];m.d=S().dz;G.zapisz()},oddaj=i=>{M().o[i]=S().dz;G.lubGo(RECADOS[i].a,.25);G.zapisz()},wroc=i=>{M().w[i]=S().dz;G.lubGo(RECADOS[i].de,.25);G.zapisz()};
  /* jedna prośba naraz i najwyżej jedna nowa dziennie; Remedios trzeba najpierw trochę poznać */
  const moznaBrac=()=>!RECADOS.some((_,i)=>niosę(i))&&M().d!==S().dz;
  const doWziecia=(id,do_)=>{if(!moznaBrac())return-1;const l=RECADOS.map((r,i)=>i).filter(i=>RECADOS[i].de===id&&wolny(i)&&(!do_||RECADOS[i].a===do_));return l.length?l[S().dz%l.length]:-1},doOddania=id=>RECADOS.findIndex((r,i)=>r.a===id&&niosę(i)),doPowrotu=id=>RECADOS.findIndex((r,i)=>r.de===id&&M().o[i]!==undefined&&M().w[i]===undefined);
  /* ---------- imieniny ---------- */
  const swieto=(dz=S().dz)=>{const q=data(dz);return SANTOS.filter(([d,m])=>d===q.d&&m===q.m).map(r=>r[2]).filter(i=>npc[i])};
  const zyczenia=id=>{const m=M(),k=S().dz+id;if(!swieto().includes(id))return null;if(m.s===k)return[SWIETO.juz,'Dziękuję jeszcze raz. Podwójne życzenia są więcej warte.'];m.s=k;G.lubGo(id,.4);G.zapisz();return DZIEKI[id]};
  /* ---------- pytania własnymi słowami ---------- */
  function moje(id,t0){const t=cicho(t0);
    if(/ (felicidades|feliz santo|feliz dia|muchas felicidades|felicitaciones) /.test(t)){const z=zyczenia(id);return z?z[0]:SWIETO.nie}
    if(/ se celebra | que fiesta | quien .*(cumple|santo) | es el santo de | hay fiesta hoy | hoy es (?:fiesta|un dia especial) /.test(t)){const l=swieto();if(!l.length)return'No, hoy no es el santo de nadie. Pero se puede desayunar igual.';return l.includes(id)?'Hoy es mi santo. No se lo digas a nadie. Bueno, díselo a todos.':`Hoy es el santo de ${l.map(imie).join(' y de ')}. Dile «¡felicidades!».`}
    /* przyniesione słowa, powiedziane po swojemu */{const i=doOddania(id);if(i>=0&&RECADOS[i].ok.test(t)&&/ (dice|dijo|ha dicho|manda|quiere|pide|parte|que) /.test(t)){oddaj(i);return RECADOS[i].r[0]}}
    {const i=doPowrotu(id);if(i>=0&&/ (se lo he dicho|se lo dije|ya lo sabe|ya esta|he hablado con|dice que|ha dicho) /.test(t)){wroc(i);return RECADOS[i].w[0]}}
    if(/ (le digo|quieres que le diga|algun recado|algo para|un recado) /.test(t)){const do_=/ (marina|tu hija) /.test(t)?'mar':/ tu madre /.test(t)?'remedios':['paco','ines','pedro','remedios'].find(n=>n!==id&&t.includes(` ${n} `)),i=doWziecia(id,do_);if(i>=0){wez(i);return RECADOS[i].da[0]}const j=RECADOS.findIndex((r,k)=>r.de===id&&niosę(k));if(j>=0)return RECADOS[j].da[0]}
    const oba=(a,b)=>t.includes(` ${a} `)&&t.includes(` ${b} `),zPary=(a,b)=>oba(a,b)||id===a&&t.includes(` ${b} `)||id===b&&t.includes(` ${a} `);
    if(zPary('paco','ines')&&/ (novi[oa]s?|sale[ns]?|salis|saliendo|juntos|pareja|enamorad[oa]s?|gusta[ns]?|quiere[ns]?|se quieren|amor|casa[nr]|boda) /.test(t))return/ (casa[nr]|boda) /.test(t)&&id!=='paco'&&id!=='ines'?'¿Boda? Despacio. Todavía están con el bollo.':SALEN[id]||SALEN['*'];
    if(zPary('pedro','remedios')&&/ (discut\w+|pelea\w*|enfada\w*|llevan|lleva[is]*|amigos|muelle|cafe|novios|pareja) /.test(t))return DISCUTEN[id]||DISCUTEN['*'];
    if(/ (como|donde|cuando) .*(conocis\w*|conociste) .*(marido|mujer|elias|teresa|benito|carmen|salvador|nuria) | (como|donde) os conocisteis /.test(t)&&CONOCIO[id])return CONOCIO[id];
    if(id==='trini'&&/ abuela /.test(t)&&/ remedios /.test(t))return'Es mi abuela de repuesto. Ella todavía no lo sabe.';
    if(id==='paco'&&jestBulka()&&/ (ese|este|aquel|el) bollo .*(ventana|plato|taburete|fuera|quien)| (?:para|de) quien es .*bollo /.test(t))return BOLLO.o[0];
    return null}
  for(const id in WIEDZA){const W_=WIEDZA[id],s=W_.slyszy;W_.slyszy=t=>moje(id,t)||s?.(t)||null}
  /* ---------- tematy przy głowie ---------- */
  function opcje(id){const o=[],mow=(q,l)=>G.mow(id,q[0],q[1],l);
    {const i=doOddania(id);if(i>=0){const r=RECADOS[i];o.push({es:r.es[0],pl:r.es[1],f(){oddaj(i);mow(r.r)}})}}
    {const i=doPowrotu(id);if(i>=0)o.push({es:ODDANE[0],pl:ODDANE[1],f(){wroc(i);mow(RECADOS[i].w)}})}
    if((G.lubi(id)||0)>=.6){const i=doWziecia(id);if(i>=0){const r=RECADOS[i];o.push({es:r.p[0],pl:r.p[1],f(){wez(i);mow(r.da)}})}}
    if(id==='paco'&&jestBulka()&&M().b!==S().dz)o.push({es:BOLLO.p[0],pl:BOLLO.p[1],f(){M().b=S().dz;G.zapisz();mow(BOLLO.o,[{es:BOLLO.p2[0],pl:BOLLO.p2[1],f:()=>mow(BOLLO.o2)}])}});
    {const l=swieto(),k=S().dz+id;if(l.includes(id)){if(M().s!==k)o.push({es:SWIETO.z[0],pl:SWIETO.z[1],f(){mow(zyczenia(id))}})}else if(l.length&&M().sw!==S().dz)o.push({es:SWIETO.p[0],pl:SWIETO.p[1],f(){M().sw=S().dz;G.zapisz();const n=l.map(imie);mow([SWIETO.o[0].replace('{n}',n.join(' y de ')),SWIETO.o[1].replace('{n}',n.join(', '))])}})}
    return o}
  /* ---------- słowa w świecie ---------- */
  function cele(){const l=[],e=(es,pl,x,y,z,r,o={})=>l.push({es,pl,p:V(x,y,z),r,dal:9,...o});
    if(stol&&hypot(KAWA.x-ja.x,KAWA.z-ja.z)<14){const y=stol.position.y;e('la cafetera','kawiarka',KAWA.x+.13,y+.68,KAWA.z,.10);e('la taza','filiżanka, kubek',KAWA.x-.06,y+.61,KAWA.z-.17,.07);e('la taza','filiżanka, kubek',KAWA.x-.10,y+.61,KAWA.z+.17,.07);e('la mesita','stolik',KAWA.x+.20,y+.40,KAWA.z+.1,.16);e('la silla vacía','puste krzesło',KAWA.teresa.x,y+.60,KAWA.teresa.z,.30,{zd:SILLA_T.mira})}
    if(bulka?.visible){const q=bulka.position;if(hypot(q.x-ja.x,q.z-ja.z)<12)e('el bollo','bułeczka',q.x,q.y+.53,q.z,.12,{zd:BOLLO.mira})}
    return l}
  return{plan,tyk,opcje,cele,jestBulka,swieto,moje,stan:()=>({kawa:kawa(),bulka:!!bulka?.visible,odbior:odbior(S().dz),spacer:spacerDnia(S().dz)})}}
