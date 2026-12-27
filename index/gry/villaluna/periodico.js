/* Gazeta co tydzień (życzenie OP): przypływa barką z Mariną. Marina woła na pomoście, kto czekał na barkę, ten bierze swój egzemplarz od razu, a potem
   niesie resztę w górę schodów, kładzie do skrzynki na swoim wózku i jedzie przez wieś. Kogo spotka po drodze albo zastanie w pobliżu domu, temu daje
   gazetę do łapy; do tego, kto siedzi w domu, puka i woła, a gdy nikt nie wychodzi albo wszyscy śpią, zostawia ją na progu. Nico czeka przy drodze
   i niesie jeden egzemplarz do młyna. Kto dostał, od razu ogląda zdjęcia (litery spłynęły po drodze, periodico-hoja.js), a potem idzie z gazetą pod pachą.
   S.per = {dz: którego dnia przypłynęła, e: 0 na barce i na pomoście, 1 Marina niesie paczkę na górę, 2 objazd, 3 odstawia wózek, 4 koniec,
   n: gdzie paczka (0 pomost, 1 w łapach, 2 w skrzynce), q: {id,h,t} – kto bierze na pomoście, w: [x,z,k] – gdzie stoi wózek,
   c: {id, m: 'on' podchodzi do Mariny | 'ona' Marina podchodzi | 'puka' | 'puerta', f: krok, t: od kiedy, …} – komu teraz oddaje,
   l: {id: {h, co: 'molo'|'mano'|'puerta'|'jug', w: kiedy podniesiona z progu}}, po: komu się nie udało i kiedy}. Prowadzi to gospodarz. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {zawczasu} from './zawczasu.js';
import {GODZ} from './czas.js';
import {LEZA} from './chodzenie.js';
import {DOMY} from './izby.js';
import {graj} from './nagrania.js';
import {sk} from './statki.js';
import {WIDZOWIE} from './muelle-dane.js';
import {pudlo,kolko,RK,ZA,STOPIEN,PLAT,DR} from './carretilla.js';
import {egzemplarz,stos,NA} from './periodico-hoja.js';
import {OSTATNI,TRASA,MLYN,NICO,TRINI,KRZYK,WOLA,IDE,PROG,SPI,DAJE,DICE,PYT,PYTANIE,DLA_ROSY,MYSLI} from './periodico-dane.js';
import {stworzGacete} from './gaceta.js';
const {THREE,V,grupa,scena,przeszkody,rng,mix,kl,MORZE,cele}=X,{sin,cos,atan2,hypot,abs,max,min,PI,floor}=Math;
const gl=t=>{t=kl(t);return t*t*(3-2*t)},kat=(a,b)=>atan2(sin(a-b),cos(a-b)),PY=MORZE+1.14;
/* pomost: paczka stoi za Mariną, przy krawędzi; BIERZE – stąd się po nią sięga */
const MOLO={x:72.62,z:-80.75,y:PY,k:.35},BIERZE={x:73.42,z:-80.75,k:-PI/2},SRODEK={x:73.5,z:-82};
/* wózek Mariny czeka u góry schodów, na trawie przy drodze */
export const WOZEK={x:60.9,z:-35.4,k:-1.05};
const KOLOR=0x5f7a52,SKRZ=-.16/* skrzynka stoi bliżej tyłu wózka, żeby dało się do niej sięgnąć zza rączki */,ILE=12,CZYTA=.42,NOSI=2.6;
const T0=1.2,TP=1.9,TK=2.6;/* sekundy: sięgnięcie po egzemplarz, pukanie, położenie na progu */
const pt=(p,a,b)=>({x:p.x+a*cos(p.k)+b*sin(p.k),z:p.z-a*sin(p.k)+b*cos(p.k)}),odl=(a,b)=>hypot(a.x-b.x,a.z-b.z),ku=(a,b)=>atan2(b.x-a.x,b.z-a.z);
export function stworzPeriodico(G){
  const gaceta=stworzGacete(G);
  const {npc,ja,P,LUDZIE,corro,charla,statki,rzuca,doSiebie,poznaj,zapisz,DZ}=G,S=()=>G.S(),B=()=>S()?.per,teraz=()=>S().dz*24+S().h,sek=t=>(teraz()-t)*GODZ,imie=id=>LUDZIE[id].i;
  const trwa=()=>{const b=B();return!!b&&b.dz===S().dz&&b.e>0&&b.e<4},ma=(b,id)=>!!b.l[id]||MLYN.includes(id)&&MLYN.some(i=>b.l[i]),bierze=()=>S().muelle?.f===1;
  /* drzwi: a w głąb (2 to same drzwi), b w bok */
  const dr={},drzwi=id=>dr[id]??=(()=>{const p=DOMY[id]?.prog||W.DRZWI[id];if(!p)return null;const f=(a,b)=>({x:p.x-sin(p.k)*a+cos(p.k)*b,z:p.z-cos(p.k)*a-sin(p.k)*b}),n=f(1.52,.05);return{p,ulica:f(-1.35,0),puka:{...f(1.12,.02),k:p.k+PI},kladzie:{...f(.88,.05),k:p.k+PI},czeka:{...f(-.45,.85),k:p.k+PI},wyjdzie:f(.10,-.05),n:{...n,k:p.k}}})();
  const nastepny=b=>TRASA.find(id=>!b.l[id]&&!(teraz()-(b.po?.[id]||0)<.3))||TRASA.find(id=>!b.l[id]);
  /* ---------- wózek: ta sama budowa i jazda co wózki sąsiadów (carretilla.js) ---------- */
  const o={x:WOZEK.x,z:WOZEK.z,k:WOZEK.k,y:0,pod:0,ma:0,jz:0,droga:0,pus:0,szum:0,wych:0,fz:0,g:null,kola:[]};let S_=null,skrz=null,T=0,zmyty=0;
  const E={},ezg=id=>E[id]??=(()=>{const e=egzemplarz(),p=V(0,-999,0);scena.add(e.g);cele.push({es:'el periódico',pl:'gazeta',p,q:p,r:.16,dal:14,zyje:1});e.p=p;return e})();
  function buduj(){if(o.g)return;const r=rng(5521);o.g=new THREE.Group();o.g.rotation.order='YXZ';o.g.add(grupa(()=>pudlo(r,KOLOR)));for(const x of [-.30,.30])for(const z of [-.30,.30]){const k=new THREE.Group();k.position.set(x,RK,z);k.add(grupa(kolko(r)));o.g.add(k);o.kola.push(k)}
    skrz=grupa(()=>sk(.42,.19,.32,0xc2a06c));skrz.position.set(0,PLAT,SKRZ);o.g.add(skrz);scena.add(o.g);S_=stos(ILE);S_.g.rotation.order='YXZ';scena.add(S_.g);
    przeszkody.push({zywy:1,get x(){return o.x},get z(){return o.z},get y(){return o.y},r:.36});LEZA.add({get x(){return o.x},get z(){return o.z},get y(){return o.y},get r(){return o.ma?0:.36}});
    for(const [es,pl,f] of [['el carrito','wózek',()=>[o.x,o.y+.35,o.z]],['el periódico','gazeta',()=>S_.g.visible&&S_.g.position.toArray()]]){const p=V(0,-999,0);cele.push({es,pl,p,q:p,r:.26,dal:20,zyje:1});slowa.push([p,f])}
    postaw(B())}
  const slowa=[];zawczasu('periodico',()=>{buduj();return[...TRASA,'nico'].map(id=>()=>void ezg(id))});
  const postaw=b=>{const w=b&&b.e>0&&b.e<4&&b.w;Object.assign(o,w?{x:w[0],z:w[1],k:w[2]}:{x:WOZEK.x,z:WOZEK.z,k:WOZEK.k},{ma:0,jz:0})};
  const raczka=p=>({x:p.x-sin(p.k)*ZA,z:p.z-cos(p.k)*ZA,k:p.k});
  /* czy wózek ma teraz jechać: nikomu się nie podaje i do następnych drzwi jest daleko */
  const jedzie=b=>b&&b.dz===S().dz&&!b.c&&(b.e===2||b.e===3);
  /* ---------- zajęcia ---------- */
  const zM=(k,es,pl,r)=>({cicho:1,m:'per_'+k,v:es[0],zd:pl,k:[0,.6,.4],rz:{},r});
  const Z={
    bierze:zM('bierze',[['coger','brać, wziąć']],['Marina está cogiendo un periódico.','Marina bierze gazetę.'],(t,u)=>{const c=B()?.c,s=c?sek(c.t):0,e=gl(s/.5)*(1-gl((s-.75)/.45));return{poch:.10+.36*e}}),
    puka:zM('puka',[['llamar a la puerta','pukać do drzwi']],['Marina está llamando a la puerta.','Marina puka do drzwi.'],(t,u)=>{const c=B()?.c,s=c?sek(c.t):0,h=u.h;u.chwyt(1,.10*h,.72*h,(.36+.05*max(0,sin(s*11)))*h);return{poch:.03}}),
    kladzie:zM('kladzie',[['dejar','zostawiać']],['Marina está dejando un periódico en la puerta.','Marina zostawia gazetę pod drzwiami.'],()=>{const c=B()?.c,s=c?sek(c.t):0,e=gl(s/.9)*(1-gl((s-1.5)/.9));return{poch:.86*e,kuca:.10*e}}),
    paczka:zM('paczka',[['cargar','ładować, dźwigać']],['Marina está cargando los periódicos.','Marina ładuje gazety.'],()=>{const b=B(),s=b?.t?sek(b.t):0,e=sin(kl(s/1.3)*PI);return{poch:.62*e,kuca:.08*e}})};
  for(const k in Z)Z[k].v=Z[k].v[0];
  const zC={},zajCzyta=id=>zC[id]??={cicho:1,m:'per_lee',v:['leer el periódico','czytać gazetę'],zd:[`${imie(id)} está mirando las fotos del periódico.`,`${imie(id)} ogląda zdjęcia w gazecie.`],k:[0,.7,.35],rz:{},r:t=>({poch:.04+.02*sin(t*.7),obr:.05*sin(t*.33)})};
  const zK={},zajCzeka=id=>zK[id]??={cicho:1,m:'per_esp',v:['esperar','czekać'],zd:[`${imie(id)} está esperando el periódico.`,`${imie(id)} czeka na gazetę.`],k:[0,.6,.3],rz:{},r(t,u){const h=u.h,f=(t*.16+(id==='trini'?.4:0))%1;if(f<.45){u.chwyt(2,-.07*h,.80*h,.24*h);u.chwyt(1,.18*h,.33*h,.05*h);return{poch:.05,obr:.18*sin(t*.8)}}const s=abs(sin(t*4.2));u.chwyt(1,.16*h,.40*h,.10*h);u.chwyt(2,-.16*h,.40*h,.10*h);return{skok:.055*s*(f<.72?1:0),poch:-.03}}},
    zS={},zajSiega=id=>zS[id]??={cicho:1,m:'per_toma',v:['coger','brać, wziąć'],zd:[`${imie(id)} está cogiendo un periódico.`,`${imie(id)} bierze gazetę.`],k:[0,.4,.4],rz:{},r(){const s=siegaS(id),e=gl(s/.6)*(1-gl((s-.9)/.6));return{poch:.72*e,kuca:.12*e}}};
  const siegaS=id=>{const b=B();return b?.q?.id===id?(b.q.t?sek(b.q.t):0):b?.l[id]?.p?sek(b.l[id].p):0};
  /* Nico i Trini czekają przy drodze, aż Marina przyjedzie z gazetą dla młyna; po to zostają dłużej poza domem */
  const czeka=(id,C)=>{const b=B();return(id==='nico'||id==='trini')&&!!b&&b.dz===C.dz&&!ma(b,'nico')&&b.e<3&&C.h>11.2&&C.h<15.4};
  /* ---------- plan ---------- */
  const czyta=(id,b=B())=>{const l=b?.l[id];if(!l||l.co==='jug'||l.co==='puerta'&&!l.w)return false;const d=teraz()-(l.w||l.h);return d>=0&&d<CZYTA+(id.length%3)*.06};
  function plan(id,C){const b=B();if(!b||C.dz!==b.dz&&!(b.l[id]&&C.dz<=b.dz+1))return null;
    if(id==='mar'){if(!trwa()||bierze()||C.h>19)return null;const w=m=>({x:m.x,z:m.z,k:m.k,pilne:1,dokl:1,...m});
      if(b.e===1){if(!b.n)return w({x:BIERZE.x,z:BIERZE.z,k:BIERZE.k,v:1.6,...(b.t?{zaj:Z.paczka}:{})});const m=pt(o,.72,SKRZ);return w({...m,k:ku(m,pt(o,0,SKRZ)),v:1.5,...(b.t?{zaj:Z.paczka}:{})})}
      if(C.proba)return w(raczka(o));const c=b.c,D=c&&drzwi(c.id);
      if(c){if(c.f===0)return w({...raczka(o),zaj:Z.bierze});if(c.m==='on')return w({x:c.x,z:c.z,k:c.k});if(c.m==='ona')return w({x:c.x,z:c.z,k:c.k,v:1.9});if(c.m==='puka')return c.f<3?w({...D.puka,v:1.9,...(c.f===2?{zaj:Z.puka}:{})}):w({...D.czeka,k:ku(D.czeka,D.wyjdzie),v:1.2});return w({...D.kladzie,v:1.9,...(c.f===4?{zaj:Z.kladzie}:{})})}
      if(!o.ma)return w({...raczka(o),v:1.7});if(b.e===3)return w({...raczka(WOZEK),v:2.3});const n=nastepny(b),u=n&&drzwi(n)?.ulica;return u?w({...u,k:undefined,v:2.3}):null}
    if(C.proba)return null;
    if(czeka(id,C))return b.c?.id==='nico'&&id==='nico'?null:{...(id==='nico'?NICO:TRINI),pilne:1,dokl:1,v:id==='nico'?2.6:2.4,zaj:zajCzeka(id)};
    /* na pomoście: podchodzi do paczki i bierze swój egzemplarz */if(b.e===0&&b.q?.id===id)return{...BIERZE,pilne:1,dokl:1,v:1.3,...(b.q.t?{zaj:zajSiega(id)}:{})};
    const l=b.l[id];if(!l)return null;/* schyla się po gazetę z progu */if(l.co==='puerta'&&l.p&&!l.w){const D=drzwi(id);return{...D.kladzie,pilne:1,dokl:1,v:1.4,zaj:zajSiega(id)}}
    if(czyta(id,b)&&npc[id]&&!npc[id].siad){const q=npc[id],m=b.e===0?G.muelle(id,C):null;if(m)return{...m,zaj:zajCzyta(id)};const p=st[id]??={kl:0};if(p.kl!==l.h){p.kl=l.h;p.x=q.x;p.z=q.z;p.k=q.k}return{x:p.x,z:p.z,k:p.k,pilne:1,dokl:1,zaj:zajCzyta(id)}}
    return null}
  const st={};
  /* komu Marina właśnie coś podaje, ten do niej idzie i stoi przodem; ona też patrzy na niego */
  const idzieDo=(b,id)=>{const c=b?.c;if(!c||c.id!==id||b.dz!==S().dz)return null;if(c.m==='on'&&c.f>0)return{x:c.px,z:c.pz,k:atan2(c.x-c.px,c.z-c.pz)};if(c.m==='puka'&&c.f>2){const D=drzwi(id);return{...D.wyjdzie,k:ku(D.wyjdzie,D.czeka)}}return null};
  function cel(id){const m=idzieDo(B(),id),q=npc[id];if(!m||!q)return null;return q.iz||q.wDomu||odl(q,m)>.55?{...m,dokl:1,smialo:1,v:id==='nico'?3.1:2.1}:null}
  const zajety=id=>{const c=B()?.c;return!!c&&c.id===id&&c.m!=='puerta'&&c.m!=='ona'&&trwa()};
  function patrz(id){const b=B(),c=b?.c;if(!c||!trwa())return null;const q=npc[id],r=npc[c.id];if(!q||!r)return null;
    if(id==='mar'){if(q.zaj||c.m==='puerta')return null;const m=c.m==='puka'?(c.f>2?drzwi(c.id).czeka:null):c.f>0?c:null;return m&&odl(q,m)<.5&&!r.wDomu&&!r.iz?{x:r.x,z:r.z,y:r.y+r.h*.72,odrywa:1,i:c.id}:null}
    if(id!==c.id)return null;const w=npc.mar,m=idzieDo(b,id);if(m?odl(q,m)<.6:c.m==='ona'&&c.f>0&&odl(q,w)<3.2)return{x:w.x,z:w.z,y:w.y+w.h*.72,odrywa:1,i:'mar'};return null}
  /* ---------- gospodarz ---------- */
  let cz=0,cek=0;
  const gdzieJest=id=>{const q=npc[id];if(!q)return'nic';if(q.iz&&q.iz.s!=='okna'||q.wDomu)return q.iz?.s==='spi'||(q.lt||0)>.3||id==='rosa'?'spi':'dom';if(q.drzem)return'spi';if(G.wWodzie(id)||q.lodz)return'nic';return'dwor'};
  const zajetyCzyms=id=>{const q=npc[id];return!!(q.zaj||q.siad||q.siadQ||q.cel||q.stol||G.cel(id)||corro.uczestnicy(id).length)};
  const wolno=(x,z,y)=>{if(abs(W.grunt(x,z,y+.4)-y)>.28)return false;for(const p of przeszkody)if(p.r&&!p.zywy&&hypot(p.x-x,p.z-z)<p.r+.28)return false;for(const s of W.sciany){const u=s.x2-s.x1,v=s.z2-s.z1,t=kl(((x-s.x1)*u+(z-s.z1)*v)/(u*u+v*v||1));if(hypot(x-s.x1-u*t,z-s.z1-v*t)<s.r+.28)return false}return true};
  /* wolne miejsce naprzeciwko kogoś, kto jest zajęty i sam nie podejdzie */
  const naprzeciw=q=>{const m=npc.mar,a0=ku(q,m);for(const r of [1.02,1.25])for(const d of [0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.1]){const x=q.x+sin(a0+d)*r,z=q.z+cos(a0+d)*r;if(wolno(x,z,q.y))return{x,z,k:atan2(q.x-x,q.z-z)}}return null};
  function zacznij(b,id,przyDrzwiach){const q=npc[id],m=npc.mar,g=gdzieJest(id),D=drzwi(id);let c={id,m:'puerta',f:1,t:teraz()};
    if(g==='dwor'&&(odl(q,m)<13||D&&przyDrzwiach&&odl(q,D.p)<9)){if(zajetyCzyms(id)&&id!=='nico'){const n=naprzeciw(q);if(n)Object.assign(c,{m:'ona',x:n.x,z:n.z,k:n.k});else if(!D)return false}else{const a=ku(m,q),L=[0,.4,-.4,.9,-.9,1.4,-1.4].map(d=>({x:m.x+sin(a+d)*1.02,z:m.z+cos(a+d)*1.02})).find(p=>wolno(p.x,p.z,m.y)&&hypot(p.x-o.x,p.z-o.z)>.7);if(L)Object.assign(c,{m:'on',x:m.x,z:m.z,k:ku(m,L),px:L.x,pz:L.z});else{const n=naprzeciw(q);if(!n)return false;Object.assign(c,{m:'ona',x:n.x,z:n.z,k:n.k})}}}
    else if(!przyDrzwiach||!D)return false;else if(g==='dom')c.m='puka';else c.s=g==='spi'?1:0;
    for(const k of ['x','z','k','px','pz'])if(c[k]!==undefined)c[k]=+c[k].toFixed(2);
    if(odl(m,raczka(o))<.9)c.f=0;b.c=c;b.w=[o.x,o.z,o.k].map(v=>+v.toFixed(2));m.mysl=0;q.mysl=0;return true}
  const oddane=(b,id,co)=>{b.l[id]={h:+teraz().toFixed(3),co};b.c=null;npc.mar.mysl=.1;if(npc[id])npc[id].mysl=0};
  function nowa(s){const dz=s.dz,a=s.barco;if(!a)return null;const T_=statki.przyplyw(),n=l=>({dz,e:0,n:0,l:{},...l});if(a.dz!==dz)return null;if(a.e===2)return sek(a.t)>160?n():null;if(a.e===0&&T_!==null&&teraz()>=T_)return n();
    /* gra wczytana w środku dnia: do pierwszej jeszcze zdąży objechać wieś, później wszystko leży już przy drzwiach */if(s.h>13.2)return n({e:4,l:Object.fromEntries(TRASA.map(id=>[id,{h:dz*24+13,co:'puerta'}]))});return s.h>11.2&&a.e===0?n():null}
  function host(dt){if((cz+=dt)<.2)return;cz=0;const s=S(),q=npc.mar;if(!s||!q||!o.g)return;let b=s.per,zm=0;/* gdy w dniu wydania barka nie popłynęła, gazetę przywozi następna */const wyd=OSTATNI(s.dz);if(wyd!==null&&(b?.dz??0)<wyd){b=nowa(s);if(b){s.per=b;zm=1}else b=s.per}if(!b)return;
    const wR=corro.uczestnicy('mar').length>0,bl=(m,d)=>odl(q,m)<d&&!q.tr,/* ktoś stoi dokładnie tam, gdzie ma stanąć: po chwili sięga z tego miejsca, do którego doszła */blT=(m,r=q)=>{const x=odl(r,m);if(x<.45&&!r.tr)return true;cek=x<1.7?cek+.2:0;return cek>6};
    if(b.dz===s.dz&&b.e<4){
      if(b.e===0&&statki.stan()===0){const T_=statki.przyplyw(),x=T_===null?9:teraz()-T_,m=s.muelle;
        if(b.q){const r=npc[b.q.id];if(!b.q.t){if(r&&blT(BIERZE,r)){b.q.t=teraz();r.mysl=0;zm=1}else if(sek(b.q.h)>15){(b.po??={})[b.q.id]=teraz();b.q=null;zm=1}}else if(sek(b.q.t)>1.6){const id=b.q.id;b.l[id]={h:+teraz().toFixed(3),co:'molo'};b.q=null;r.mysl=0;zm=1}}
        else if(x>.07&&x<1.4){const id=(WIDZOWIE[s.dz%6]||[]).find(id=>(TRASA.includes(id)||MLYN.includes(id))&&!ma(b,id)&&!b.po?.[id]&&m?.c?.id!==id&&npc[id]&&odl(npc[id],SRODEK)<4.5&&!npc[id].tr&&!corro.uczestnicy(id).length);if(id){b.q={id,h:teraz()};npc[id].mysl=0;zm=1}}
        if(!b.q&&!wR&&x>.12&&(!m||m.f!==1)&&(m?.k||x>1.6)){b.e=1;b.n=0;b.t=0;q.mysl=0;zm=1}}
      else if(b.e===1){if(!b.n){if(!b.t){if(blT(BIERZE)){b.t=teraz();q.mysl=0;zm=1}}else if(sek(b.t)>1.3){b.n=1;b.t=0;q.mysl=0;zm=1}}
        else{const m=pt(o,.72,SKRZ);if(!b.t){if(blT(m)){b.t=teraz();q.mysl=0;zm=1}}else if(sek(b.t)>1.3){Object.assign(b,{e:2,n:2,t:0,c:null,w:[o.x,o.z,o.k].map(v=>+v.toFixed(2))});q.mysl=0;zm=1}}}
      else if(b.c)zm=krok(b,b.c,q,wR);
      else if(b.e===2){/* ktoś jest blisko drogi */const kto=wR||q.iz?null:[...TRASA,...MLYN].filter(id=>npc[id]&&!ma(b,id)&&!(teraz()-(b.po?.[id]||0)<.3)&&gdzieJest(id)==='dwor'&&odl(npc[id],q)<(id==='nico'?10:6.2)&&abs(npc[id].y-q.y)<1.2&&!G.klasa(id)&&!npc[id].cel).sort((a,c)=>odl(npc[a],q)-odl(npc[c],q))[0];
        if(kto&&zacznij(b,kto,false))zm=1;else{const n=nastepny(b);if(!n){b.e=3;q.mysl=0;zm=1}else if(!wR){const D=drzwi(n);if(!D)b.l[n]={h:teraz(),co:'mano'};else if(odl(q,D.ulica)<1.5||!o.ma&&odl(o,D.ulica)<9&&odl(q,D.ulica)<13)zm=zacznij(b,n,true)?1:0}}}
      else if(b.e===3&&o.ma){const c=raczka(WOZEK);if(!q.tr&&odl(q,c)<.55&&abs(kat(q.k,c.k))<.14&&abs(kat(o.k,c.k))<.16){b.e=4;q.mysl=.3;zm=1}}
      /* wieczorem, gdy nikt nie patrzy, kończy się samo */if(b.e<4&&s.h>18.6)koniec(b)&&(zm=1)}
    else if(b.e<4&&koniec(b))zm=1;
    /* gazety z progów: bierze je ten, kto wychodzi, wraca albo przechodzi obok własnych drzwi */
    if(teraz()-b.dz*24<40)for(const id of TRASA){const l=b.l[id],r=npc[id],D=drzwi(id);if(!l||l.co!=='puerta'||l.w||!r||!D)continue;if(l.p){if(sek(l.p)>1.7){l.w=+teraz().toFixed(3);r.mysl=0;zm=1}continue}
      if(r.iz?.drzwi&&odl(r,D.n)<.8||r.iz&&teraz()-l.h>9&&S().h<8&&G.nikt(D.p,14)){l.w=+teraz().toFixed(3);zm=1}else if(!r.iz&&!r.wDomu&&!r.lodz&&teraz()-l.h>.05&&odl(r,D.p)<2.6&&b.c?.id!==id&&!corro.uczestnicy(id).length&&!r.siad&&!G.cel(id)&&(!r.zaj||r.zaj.cicho)){l.p=+teraz().toFixed(4);r.mysl=0;zm=1}}
    if(zm)G.rozglos()}
  function koniec(b){if(!G.nikt(o,34)||npc.mar&&o.ma&&!G.nikt(npc.mar,30))return false;for(const id of TRASA)if(!b.l[id])b.l[id]={h:b.dz*24+15.5,co:'puerta'};Object.assign(b,{e:4,c:null,q:null});postaw(b);return true}
  function krok(b,c,q,wR){const r=npc[c.id],D=drzwi(c.id),s=sek(c.t),da=f=>{c.f=f;c.t=teraz();q.mysl=0;if(r)r.mysl=0;return 1},inaczej=m=>{c.m=m;return da(1)},bl=(m,d)=>odl(q,m)<d&&!q.tr;if(wR&&c.f<4){c.t=teraz()-min(s,3)/GODZ;return 0}
    if(c.f===0)return s>T0?da(1):0;
    if(c.f===4){if(s<(c.m==='puerta'?TK:dlWym(c)))return 0;oddane(b,c.id,c.m==='puerta'?'puerta':'mano');return 1}
    const zrezygnuj=()=>{if(D&&odl(q,D.p)<16)return inaczej('puerta');(b.po??={})[c.id]=+teraz().toFixed(3);b.c=null;q.mysl=0;return 1};
    if(c.m==='on'){if(r&&!r.iz&&!r.tr&&odl(r,q)<1.5)return da(4);return s>13?zrezygnuj():0}
    if(c.m==='ona'){if(bl(c,.5)&&r&&odl(r,q)<1.9)return da(4);if(r&&odl(r,c)>2.6||s>20)return zrezygnuj();return 0}
    if(c.m==='puka'){if(c.f===1)return bl(D.puka,.45)?da(2):s>25?inaczej('puerta'):0;if(c.f===2)return s>TP?da(3):0;if(r&&!r.iz&&!r.wDomu&&!r.tr&&odl(r,q)<1.7)return da(4);return s>26?inaczej('puerta'):0}
    if(!D)return zrezygnuj();return bl(D.kladzie,.45)?da(4):s>30?(oddane(b,c.id,'puerta'),1):0}
  /* ile trwa podanie: tyle, żeby Marina zdążyła powiedzieć swoje zdanie */
  const linie=id=>{const l=DAJE[id];return l?l[(floor((B().dz)/7)+id.length)%l.length]:null},dlWym=c=>{const l=linie(c.id);return max(2.2,1.2+(l?l[0][0].length*.062:0))};
  /* ---------- osoba grająca: egzemplarz cioci ---------- */
  function regula(kto,d){if(gaceta.regula(kto,d))return;const b=B();if(!b||typeof d?.a!=='string')return;const l=b.l.rosa;if(d.a==='toma'){const prog=l?.co==='puerta'&&!l.w&&!l.p;if(l&&!prog||!l&&!(b.dz===S().dz&&b.e<4&&!statki.wRejsie()))return;b.l.rosa={h:+teraz().toFixed(3),co:'jug',j:kto};if(b.c?.id==='rosa')b.c=null;G.rozglos();G.powiedz(kto,{per:{od:prog?'prog':'mar'}})}
    else if(d.a==='da'&&l?.co==='jug'){b.l.rosa={h:+teraz().toFixed(3),co:'mano'};if(npc.rosa)npc.rosa.mysl=0;G.rozglos()}}
  function wiesc({od}){P.plecak.periodico=1;P.perNr=gaceta.nr();zapisz();DZ.wez();graj('szelest',.12,{v:1});poznaj('el periódico','gazeta',null,true);if(od==='mar')G.otwarte()?G.mow('mar',...PYT.uno[1]):rzuca('mar',...PYT.uno[1]);else doSiebie(MYSLI.mio)}
  const swieza=()=>{const b=B();return b&&teraz()-b.dz*24<62&&(b.e>0||!statki.wRejsie())?b:null};
  function opcje(id){const b=swieza(),x=[],m=(...a)=>G.mow(id,...a);if(id==='mar'){if(b&&b.dz===S().dz&&b.e<4){x.push({es:PYT.co[0][0],pl:PYT.co[0][1],f:()=>m(...PYT.co[1])});if(b.e===2)x.push({es:PYT.prisa[0][0],pl:PYT.prisa[0][1],f:()=>m(...PYT.prisa[1])});x.push({es:PYT.uno[0][0],pl:PYT.uno[0][1],f:()=>b.l.rosa?m(...PYT.nada):G.zrob('per',{a:'toma'})})}else x.unshift({es:PYT.cuando[0][0],pl:PYT.cuando[0][1],f:()=>m(...PYT.cuando[1])});if(b&&b.dz===S().dz&&b.e<4)x.push({es:PYT.cuando[0][0],pl:PYT.cuando[0][1],f:()=>m(...PYT.cuando[1])});if(b)x.push({es:PYTANIE[0],pl:PYTANIE[1],f:()=>gaceta.czyta()},{es:PYT.lee[0],pl:PYT.lee[1],f:()=>m(...DICE.leo)});return x}
    if(id==='rosa'&&P.plecak.periodico>0)x.push({es:DLA_ROSY[0][0],pl:DLA_ROSY[0][1],f(){delete P.plecak.periodico;zapisz();G.zrob('per',{a:'da'});G.lubGo('rosa',1);m(...DLA_ROSY[1])}});
    const l=b?.l[id];if(b&&DICE[id]&&(l&&l.co!=='jug'&&(l.co!=='puerta'||l.w)||MLYN.includes(id)&&ma(b,id)||id==='trini'&&ma(b,'nico')))x.push({es:PYTANIE[0],pl:PYTANIE[1],f:()=>gaceta.mowi(id)});return x}
  function oferty(daje,patrzy,of,wn){if(wn==='rosa')return gaceta.oferty(daje,patrzy,of);const b=B();if(!b||wn||ja.jask||!o.g)return;for(const id of TRASA){const l=b.l[id],e=E[id];if(l?.co!=='puerta'||l.w||l.p||!e?.g.visible)continue;const p=e.g.position;if(odl(p,ja)>3)continue;daje(patrzy(p.x,p.y+.03,p.z,2.8,.22,[.16,.05,.13]),()=>id==='rosa'?of('el periódico','gazeta','Cógelo',()=>G.zrob('per',{a:'toma'})):of('el periódico','gazeta','Mira',()=>{poznaj('el periódico','gazeta',null,true);doSiebie(MYSLI.ajeno(imie(id)))}))}
    if(S_.g.visible&&b.dz===S().dz&&b.n!==1&&!statki.wRejsie()&&odl(S_.g.position,ja)<3){const p=S_.g.position,jest=npc.mar&&odl(npc.mar,p)<7&&!b.l.rosa&&b.e<4;daje(patrzy(p.x,p.y+.10,p.z,2.7,.24,[.17,.12,.14]),()=>jest?of('el periódico','gazeta','Coge uno',()=>G.zrob('per',{a:'toma'})):of('el periódico','gazeta','Mira',()=>{poznaj('el periódico','gazeta',null,true);doSiebie(MYSLI.lejos)}))}}
  /* ---------- co kto mówi: każde urządzenie liczy to z tego samego stanu ---------- */
  let kolej=[],bylo={},krz=0,nk=0,pierw=1;const potem=(s,f)=>kolej.push({s,f}),glos=(id,l,ge)=>{if(l&&npc[id])charla.powiedz(id,l[0],l[1],max(1.8,1+l[0].length*.068),ge)};
  /* wołanie słychać z daleka; nie wchodzi w czyjeś zdanie ani na otwartą kartkę */
  const krzyk=(l,d=42)=>{const q=npc.mar;if(!q||odl(q,ja)>d||ja.jask||G.otwarte()||!G.gram()||!G.razem(q)||G.cicho()||G.napis())return false;q.mowi=max(q.mowi,1.6);q.wolaT=1.7;rzuca('mar',...l);return true};
  function mowi(dt){kolej=kolej.filter(k=>(k.s-=dt)>0||(k.f(),false));const b=B();if(!b||b.dz!==S().dz){bylo={};return}const c=b.c,n={e:b.e,c:c?c.id+c.t+c.f+c.m:'',cid:c?c.id+c.m:'',q:b.q?.id||''},q=npc.mar;
    if(!pierw&&q){if(c&&n.cid!==bylo.cid&&c.m!=='puerta'&&WOLA[c.id]&&c.m!=='puka')krzyk(WOLA[c.id],26);
      if(c&&n.c!==bylo.c){if(c.m==='puka'&&c.f===2){for(const s of [.15,.45,.75])potem(s,()=>{const d=odl(npc.mar,ja);if(d<16&&!ja.jask)DZ.stuk?.()});potem(1.0,()=>krzyk(WOLA[c.id],26))}
        if(c.m==='puka'&&c.f===3&&npc[c.id]?.iz)potem(.6,()=>{if(npc[c.id].iz)glos(c.id,IDE[c.id.length%2])});
        if(c.f===4&&c.m!=='puerta'){const l=linie(c.id);if(l){potem(.15,()=>glos('mar',l[0],'dlon'));potem(1.1+l[0][0].length*.066,()=>glos(c.id,l[1],'tak'))}}
        if(c.f===4&&c.m==='puerta')potem(.3,()=>{const L=c.s?SPI:PROG;glos('mar',L[(b.dz+c.id.length)%L.length])})}
      krz-=dt;const wola=b.e===0&&statki.stan()===0||b.e===2&&!c&&S().h<13.9;if(wola&&krz<=0){const L=b.e===0?KRZYK.molo:KRZYK.wies;if(!corro.wRozmowie('mar')&&krzyk(L[nk%L.length])){nk++;krz=b.e===0?16:13}else krz=1.5}}
    pierw=0;bylo=n}
  /* ---------- ruch ---------- */
  function wozek(dt){const b=B(),q=npc.mar;if(!q)return;const moze=jedzie(b)&&!q.iz&&!q.siad&&!q.lodz&&!q.cel&&!G.cel('mar');
    if(!moze){if(o.ma){o.ma=0;o.jz=0}}
    else if(!o.ma){const c=raczka(o);o.fz=!q.tr&&odl(q,c)<.42?o.fz+dt:0;if(o.fz>.35){Object.assign(o,{ma:1,fz:0,droga:0,pus:0});q.mysl=.05;q.dokad=null}}
    if(o.ma){const zak=kat(q.k,o.k);o.k+=zak*(1-Math.exp(-dt*(o.jz>.5?5:4)));const D0=mix(ZA,STOPIEN,gl(o.jz)),nx=q.x+sin(o.k)*D0,nz=q.z+cos(o.k)*D0,prz=(nx-o.x)*sin(o.k)+(nz-o.z)*cos(o.k);o.x=nx;o.z=nz;for(const k of o.kola)k.rotation.x+=prz/RK;o.droga+=abs(prz);o.szum+=abs(prz);o.wych=mix(o.wych,kl(-zak*.8,-.10,.10)*o.jz,1-Math.exp(-dt*5));
      if(o.szum>1.5){o.szum=0;const d=odl(q,ja);if(d<15&&DZ.wozek)DZ.wozek((o.jz>.5?.40:.25)*(1-d/16))}
      const zost=q.tr?.length?hypot(q.tr.at(-1).x-q.x,q.tr.at(-1).z-q.z):0,skr=q.tr?.length?abs(kat(atan2(q.tr[0].x-q.x,q.tr[0].z-q.z),q.k)):0,gora=W.ziemia(q.x+sin(q.k)*1.6,q.z+cos(q.k)*1.6)-W.ziemia(q.x,q.z);let ch=0;
      if(q.tr&&(q.czeka||0)<.1&&(q.ide||0)>.3&&o.droga>2.2&&zost>3.4&&skr<.55&&gora<.10&&!corro.wRozmowie('mar')){o.pus+=dt;const f=o.pus%6.2;ch=f>1.5?1:0;q.v=ch?mix(3.2,2.4,kl((f-1.5)/4.7)):2.6}else{o.pus=min(o.pus,1);if(q.tr)q.v=2.1}
      o.jz+=(ch-o.jz)*(1-Math.exp(-dt*(ch?6:8)))}
    else{o.wych=mix(o.wych,0,1-Math.exp(-dt*5));/* u gościa wózek staje dokładnie tam, gdzie u gospodarza */if(b&&b.e>0&&b.e<4&&b.w&&!jedzie(b)&&hypot(b.w[0]-o.x,b.w[1]-o.z)<4){const e=1-Math.exp(-dt*2.5);o.x=mix(o.x,b.w[0],e);o.z=mix(o.z,b.w[1],e);o.k+=kat(b.w[2],o.k)*e}}
    const wid=odl(o,ja)<95&&!ja.jask;o.g.visible=wid;const s=sin(o.k),c=cos(o.k),a=W.grunt(o.x+s*.3,o.z+c*.3,o.y+.4),d=W.grunt(o.x-s*.3,o.z-c*.3,o.y+.4);o.y=(a+d)/2;o.pod=atan2(d-a,.6);o.g.position.set(o.x,o.y,o.z);o.g.rotation.set(o.pod,o.k,o.wych);if(wid)o.g.updateMatrixWorld()}
  /* paczka: na barce, na pomoście, w łapach, w skrzynce */
  const naP={p:V(),k:0},cel_={p:V(),k:0};let gdzieB=null,prz=1,zP=null;
  function ustawStos(dt){const b=B(),dzis=b&&b.dz===S().dz;if(!dzis||b.e===4){S_.g.visible=false;gdzieB=null;return}const m=b.e===0?(statki.wRejsie()?'barka':'molo'):b.n===0?'molo':b.n===1?'lapy':'wozek',q=npc.mar;
    if(m==='barka'){const l=statki.grupa;if(!l?.visible){S_.g.visible=false;gdzieB=null;return}cel_.p.set(-.42,.63,-2.55);l.updateMatrixWorld();l.localToWorld(cel_.p);cel_.k=l.rotation.y+.3}
    else if(m==='molo'){cel_.p.set(MOLO.x,MOLO.y,MOLO.z);cel_.k=MOLO.k}
    else if(m==='lapy'){const h=q.h,k=q.k,z=.26*h+GLP;cel_.p.set(q.x+sin(k)*z,q.y+.36*h,q.z+cos(k)*z);cel_.k=k}
    else{cel_.p.set(0,PLAT+.035,SKRZ).applyMatrix4(o.g.matrixWorld);cel_.k=o.k}
    if(gdzieB&&gdzieB!==m&&naP.p.distanceTo(cel_.p)<4){zP={p:naP.p.clone(),k:naP.k};prz=0}gdzieB=m;prz=min(1,prz+dt/.7);if(prz<1&&zP){const e=gl(prz);naP.p.lerpVectors(zP.p,cel_.p,e);naP.p.y+=.16*sin(prz*PI);naP.k=zP.k+kat(cel_.k,zP.k)*e}else{naP.p.copy(cel_.p);naP.k=cel_.k}
    S_.g.visible=!ja.jask&&odl(naP.p,ja)<70;S_.g.position.copy(naP.p);S_.g.rotation.set(m==='wozek'?o.pod:0,naP.k,0);const dane=TRASA.filter(id=>b.l[id]).length+(MLYN.some(id=>b.l[id])?1:0),w=b.c&&wziety(b.c)?1:0;S_.ustaw(max(1,ILE-dane-w),m==='barka'||b.e===1,wiek(b))}
  const GLP=.115,wiek=b=>{const a=S().barco;return b.e===0&&(statki.wRejsie()||teraz()-(a?.prz||0)<.55)?0:1},wziety=c=>c.f>0||sek(c.t)>.62;
  /* ---------- łapy i egzemplarze (po ustawieniu postaci) ---------- */
  const _p=V(),_a=V(),_b=V(),swiat=(q,x,y,z,v)=>q.b.m.localToWorld(v.set(x,y,z).divideScalar(q.s)),reka=(q,i,x,y,z,w=1)=>{const C=q.b?.chw?.[i];if(!C)return;C.p.set(x/q.s,y/q.s,z/q.s);C.w=max(C.w,w)};
  const klad=(e,p,rx,ry,rz)=>{e.g.position.copy(p);e.g.rotation.set(rx,ry,rz||0,'YXZ')};
  function lapy(dt){if(!o.g||!S())return;const b=B(),q=npc.mar,dzis=b&&b.dz===S().dz;
    if(q?.b&&q.jest){const h=q.h,m=q.b.m;
      if(o.ma){const j=gl(o.jz);m.position.y+=(RK+.033)*j;m.rotation.x+=.18-.11*j;m.rotation.z+=o.wych*.8;m.updateMatrixWorld();const inv=_m.copy(m.matrixWorld).invert();for(const i of [0,1]){_a.set((i?-1:1)*DR[0],DR[1],DR[2]).applyMatrix4(o.g.matrixWorld).applyMatrix4(inv);const C=q.b.chw?.[i];if(C){C.p.copy(_a);C.w=1}}}
      else if(dzis&&b.e===1&&(b.n===1||b.t)){const y=S_.g.position.y+.05-q.y,W_=b.n===1&&!b.t;if(W_)for(const i of [0,1])reka(q,i,(i?-1:1)*.155,.36*h+.04,.26*h+GLP);else{m.updateMatrixWorld();const inv=_m.copy(m.matrixWorld).invert();for(const i of [0,1]){_a.set((i?-1:1)*.15,.05,0).applyEuler(S_.g.rotation).add(S_.g.position).applyMatrix4(inv);const C=q.b.chw?.[i],s=sek(b.t),w=b.n===1?1-gl((s-.9)/.3):gl(s/.5);if(C&&_a.length()<1.2){C.p.copy(_a);C.w=max(C.w,w)}}}void y}
      /* zanim zawoła, przykłada łapę do pyska */q.wolaT=max(0,(q.wolaT||0)-dt);if(q.wolaT>0&&!o.ma&&!(dzis&&b.e===1)){const w=min(1,q.wolaT*4,(1.7-q.wolaT)*5);reka(q,0,.085*h,.80*h,.26*h,w)}else if(q.wolaT>0&&o.ma&&o.jz<.3){const w=min(1,q.wolaT*4,(1.7-q.wolaT)*5),C=q.b.chw?.[0];if(C&&w>.05)C.p.lerp(_a.set(.085*h,.80*h,.26*h).divideScalar(q.s),w)}}
    for(const id of [...TRASA,...MLYN]){const l=b?.l[id],c=dzis&&b.c?.id===id?b.c:null,e=(l||c)&&(E[id]||ezg(id))||E[id];if(!e)continue;const r=npc[id];let f='';
      if(c&&q&&!l&&wziety(c)){const h=q.h,s=sek(c.t);q.b.m.updateMatrixWorld();
        if(c.f===0){f='zloz';const u=gl((s-.62)/.5);swiat(q,-.10*h,mix(.40,.44,u)*h,mix(.55,.36,u)*h,_p);klad(e,_p,-.35,q.k,0);reka(q,1,-.13*h,.41*h,.40*h)}
        else if(c.f===4&&c.m==='puerta'){f='zloz';const D=drzwi(id),u=gl((s-.75)/.45);_b.set(D.n.x,W.grunt(D.n.x,D.n.z,q.y+.4)+.004,D.n.z);swiat(q,-.06*h,.50*h,.50*h,_a);_p.lerpVectors(_a,_b,u);klad(e,_p,0,mix(q.k,D.n.k,1)*1,0);e.g.rotation.y=q.k+kat(D.n.k+PI,q.k)*u;const w=1-gl((s-1.35)/.4);if(w>.02){q.b.chw&&(_a.copy(_p).setY(_p.y+.03),q.b.m.worldToLocal(_a),q.b.chw[1].p.copy(_a),q.b.chw[1].w=max(q.b.chw[1].w,w))}}
        else if(c.f===4&&r?.b){f='zloz';const t0=max(.7,dlWym(c)*.42),u=gl((s-t0)/.45);r.b.m.updateMatrixWorld();swiat(q,-.03*h,.50*h,.44*h,_a);swiat(r,-.05*r.h,.50*r.h,.42*r.h,_b);_p.lerpVectors(_a,_b,u);klad(e,_p,-.18,mix(q.k,r.k+PI,u),0);e.g.rotation.y=q.k+kat(r.k+PI,q.k)*u;const wq=gl(s/.35)*(1-gl((s-t0-.45)/.4)),wr=gl((s-t0+.35)/.35);chw(q,1,_p,.05,wq);chw(r,1,_p,.05,wr)}
        else{/* idzie z gazetą przy piersi */f='rulon';swiat(q,-.09*h,.47*h,.315*h,_p);klad(e,_p,PI/2-.16,q.k,0);reka(q,1,-.09*h,.44*h,.36*h)}}
      else if(l&&l.co==='puerta'&&!l.w){const D=drzwi(id);f='zloz';const s=l.p?sek(l.p):0,y=W.grunt(D.n.x,D.n.z,D.p.y??W.ziemia(D.p.x,D.p.z)+.4)+.004;_p.set(D.n.x,y,D.n.z);if(l.p&&r?.b&&s>.75){r.b.m.updateMatrixWorld();swiat(r,-.05*r.h,.46*r.h,.40*r.h,_b);_p.lerp(_b,gl((s-.75)/.6))}klad(e,_p,0,D.n.k+PI,0);if(l.p&&r?.b)chw(r,1,_p,.03,gl(s/.6))}
      else if(l&&r?.b&&r.jest&&!r.iz&&!r.wDomu&&l.co!=='jug'){const h=r.h,t=teraz()-(l.w||l.h);if(l.dom===undefined&&czyta(id,b)&&!r.tr){/* ogląda zdjęcia: obie łapy na brzegach */f='otw';const w=gl(t*GODZ/.8);r.b.m.updateMatrixWorld();const sz=min(1,h/1.12);e.o.scale.setScalar(sz*mix(.6,1,w));swiat(r,0,(.585+.01*sin(T*.9))*h,.335*h,_p);klad(e,_p,-.42,r.k,0);for(const i of [0,1])reka(r,i,(i?-1:1)*.235*sz,.545*h,.325*h+.035,w);r.robi={v:zajCzyta(id).v,zd:zajCzyta(id).zd}}
        else if(t<NOSI&&t>0&&!dom[id+l.h]){f='rulon';const C=r.b.chw?.[0],zaj=C&&C.w>.1||r.siad;r.b.m.updateMatrixWorld();if(zaj)f='';else{swiat(r,.09*h,.47*h,.30*h,_p);klad(e,_p,PI/2-.16,r.k,0);reka(r,0,.09*h,.44*h,.345*h)}}}
      if(l&&r&&(r.iz||r.wDomu)&&(l.co!=='puerta'||l.w))dom[id+l.h]=1;
      if(f&&(ja.jask||odl(_p,ja)>48))f='';e.forma(f);if(f&&b)e.wiek(l?.co==='molo'?wiek(b):1);f?e.p.copy(_p):e.p.set(0,-999,0)}}
  const _m=new THREE.Matrix4(),dom={},chw=(q,i,p,y,w)=>{const C=q.b?.chw?.[i];if(!C||w<.02)return;q.b.m.updateMatrixWorld();_a.set(p.x,p.y-y*.2,p.z);q.b.m.worldToLocal(_a);C.p.copy(_a);C.w=max(C.w,w)};
  function tyk(dt){T+=dt;if(!S())return;gaceta.tyk();if(!o.g)buduj();const b=B();/* wczytana gra albo nowy dzień: wózek tam, gdzie zapisany */const kl_=b?b.dz+(b.e===4||!b.e?'k':''):'';if(kl_!==zmyty){if(!zmyty||b?.e===4&&odl(o,ja)>40)postaw(b);zmyty=kl_}
    wozek(dt);ustawStos(dt);mowi(dt);for(const [p,f] of slowa){const a=o.g.visible&&f();a?p.set(...a):p.set(0,-999,0)}}
  return{gaceta,plan,cel,patrz,zajety,host,tyk,lapy,regula,wiesc,opcje,oferty,/* tego dnia Marina wraca do chaty dopiero po objeździe */wTrasie:(id,C)=>id==='mar'?!!B()&&B().dz===C.dz&&B().e<4&&C.h>7&&C.h<17:czeka(id,C),jazda:(id,q,v)=>id==='mar'&&o.ma?v*(1-gl(o.jz)):v,stan:()=>({...B(),wozek:[o.x,o.z,o.k,o.ma,o.jz].map(v=>+v.toFixed(2))}),test:{o,E,S_:()=>S_,drzwi,OSTATNI}}}
export const SLOWA_GAZETY=()=>[['el periódico','gazeta'],['llamar a la puerta','pukać do drzwi'],['dejar','zostawiać'],['leer el periódico','czytać gazetę'],['cargar','ładować, dźwigać']];
