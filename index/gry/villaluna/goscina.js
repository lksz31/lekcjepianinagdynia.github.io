/* W odwiedzinach: gospodarze wracają na noc do domu, siadają przy stole, gaszą światło i śpią. Kto zapuka, bywa zaproszony;
   kto się zakradnie, musi iść cicho, bo śpiącego można obudzić, a nieobecny może wrócić. Nikt się nie przenosi: każdy idzie sam. */
import {GODZ} from './czas.js';
import * as X from './silnik.js';
import * as W from './swiat.js';
import {DOMY,drogaWDomu} from './izby.js';
import {GOSC,SEKRET,WSPOLNE,PLOTKI,MYSLI} from './goscina-dane.js';
import {ZAJECIA} from './zajecia.js';
import {koldra} from './sen.js';
import * as Okn from './okiennice.js';
import {staj} from './chodzenie.js';
import {stworzPuertas} from './puertas.js';
import {RODZINA,DOMOWNICY} from './familia.js';
const {V,mix,kl}=X,{sin,cos,PI,abs,min,max,hypot,atan2}=Math,obr=(k,c,t)=>k+atan2(sin(c-k),cos(c-k))*t,miek=t=>t*t*(3-2*t);
/* wr: wraca, s: zasypia, w: wstaje, wy: wychodzi */
export const RYTM={benito:{wr:20.2,s:22,w:6,wy:7.1},carmen:{wr:19.75,s:22.5,w:6.4,wy:8.1},nico:{wr:19.3,s:21.5,w:7,wy:7.8},trini:{wr:19.3,s:21.4,w:7.1,wy:7.8},salva:{wr:19.8,s:22.7,w:6.2,wy:6.9},nuria:{wr:19.7,s:22.8,w:6.6,wy:7.4},quique:{wr:19.6,s:21.6,w:7.1,wy:7.6},remedios:{wr:19.6,s:22.2,w:6.1,wy:8.1},paco:{wr:20.8,s:21.3,w:4.5,wy:7.4},maria:{wr:20.3,s:22.0,w:5.0,wy:5.95},ines:{wr:21,s:23,w:6.5,wy:7.6},luis:{wr:21.2,s:1,w:8,wy:8.6},pedro:{wr:20.9,s:23,w:6,wy:7.3},duende:{wr:20.4,s:5.6,w:8.6,wy:9},/* przed wyjściem nakręca zegar (reloj-torre.js) */ladron:{wr:23.4,s:2.6,w:9.6,wy:11.05},luz:{wr:21.3,s:3.2,w:9.4,wy:9.8},kram:{wr:20.7,s:22.8,w:6,wy:7},/* w nocy czuwa w latarni, więc śpi po południu */mar:{wr:13,s:13.7,w:15.7,wy:16.4}};
/* kto zamyka na klucz i gdzie ten klucz leży; czujnosc: ile hałasu trzeba, żeby kogoś obudzić */
/* kto zamyka na noc okiennice: María boi się chłodu, Luis spojrzeń, Pedro i Lola po prostu tak robią */
const OKIEN={benito:1,maria:1,luis:1,pedro:1,kram:1},KLUCZ={luis:1,ines:1,kram:1},CZUJ={benito:1.35,carmen:.7,nico:1.2,trini:1.4,salva:1.2,nuria:.65,quique:1.1,remedios:.7,paco:1.25,maria:.9,ines:1,luis:1,pedro:1.5,duende:.8,ladron:.7,luz:.6,kram:.95,mar:.85},MOC={luz:.42,luis:.55};
const miedzy=(h,a,b)=>a<b?h>=a&&h<b:h>=a||h<b,los=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
const DOBRZE={es:'Ya me voy.',pl:'Już idę.'},CO={paco:['amasar'],luis:['leer'],luz:['remover'],duende:['bailar']};
/* w jednym domu może mieszkać kilka osób: dom ma swoją nazwę, a każdy domownik własne łóżko, krzesło i zajęcie */
export const dom=id=>RODZINA[id]||id,mieszk=d=>[d,...Object.keys(RODZINA).filter(i=>RODZINA[i]===d)];
const wlasny={},uSiebie=id=>{const d=DOMY[dom(id)];if(!d||d.id===id||!d.L)return d;return wlasny[id]??=(()=>{const o=DOMOWNICY[id],sw=(p,y)=>{const u=d.na(p.x,p.z);return{x:u.x,z:u.z,y:d.y+y,k:p.k+d.ry,g:p.g,gl:p.gl,sk:p.sk,s:p.s}},L=sw(o.loz,d.p2||.16),b=d.na(...o.loz.bok);L.bok={x:b.x,z:b.z};const moje={L,ST:sw(o.stol,.16),PRA:sw(o.pra,.16),kolK:o.kol,KU:d.KUkto===id?d.KUc:undefined,MES:d.KUkto===id?d.MESc:undefined};return new Proxy(d,{get:(t,k)=>k in moje?moje[k]:t[k],set:(t,k,v)=>(t[k]=v,true)})})()};
export function stworzGoscine(G){
  const {npc,ja,P,mow,rzuca,doSiebie,poznaj,zrob,powiedz,lubGo,zapisz,DZ}=G,S=()=>G.S(),wezw={},wroc={},kol={},stuk={};let halas=0,wDomu=null,bylaDeska=null,chrap=0,ladB=0,powiedziane={},ostrz=0;
  const lub=id=>P.lub?.[id]||0,dozw=id=>P.wst?.[dom(id)]===S().dz||!!G.staly?.(dom(id)),zla=id=>(P.zly?.[dom(id)]||0)>=S().dz,domId=wn=>wn?wn.replace(/2$/,''):null,tuJa=()=>{const d=domId(G.wewn());return DOMY[d]?d:null};
  const zajBy=v=>Object.values(ZAJECIA).flat().find(z=>z.v[0]===v);
  /* kto jest daleko, rusza wcześniej, żeby zdążyć przed swoją porą powrotu */
  const wcz={};
  /* pora na gotowanie: wtedy zamiast zwykłej roboty stoi przy kuchence, a kto gotuje dla rodziny, potem podaje przy stole (MES) */
  const przyK=(m,h,C)=>!!m&&(m.trwa?m.trwa(h,C):m.pory.some(([a,b])=>miedzy(h,a,b))),podaje=(D,h,C)=>!!D?.KU&&przyK(D.MES,h,C),gotuje=(D,h=S().h,C)=>!!D?.KU&&przyK(D.KU,h,C)||podaje(D,h,C),miejsceP=D=>{const h=S().h;return podaje(D,h)?D.MES:gotuje(D,h)?D.KU:D.PRA};
  /* przy biurku Luisa ktoś pisze na maszynie: Luis nie siada, tylko ma co innego do roboty */
  const chce=(id,C)=>{const c=chce0(id,C);return id==='luis'&&c==='siedzi'&&!C?.proba&&G.biurko?.()?'praca':c};
  function chce0(id,C){const r=RYTM[id];if(!r)return'poza';/* Marina rozwozi gazetę: sjesta zaczyna się, gdy skończy (periodico.js) */if(G.trasa?.(id,C||S()))return'poza';const {h,dz}=C||S();if(!C||!C.proba){if(G.cel(id))return'poza';if(wezw[id])return'wraca'}/* pada albo zaraz zacznie: do domu (refugio.js) */if(!miedzy(h,r.s,r.w)&&G.deszcz?.(id,C||{h,dz}))return'siedzi';const j=(los(id,dz,'r')-.5)*.3;if(miedzy(h,r.wy+j,wcz[id]?.dz===dz?min(wcz[id].h,r.wr+j):r.wr+j)){const q=npc[id],D=uSiebie(id);if(!C?.proba&&q&&D?.prog&&h>r.wr-4&&wcz[id]?.dz!==dz){const d=hypot(q.x-D.prog.x,q.z-D.prog.z);if(d>60&&h+d/(1.5*GODZ)+.15>r.wr+j){wcz[id]={dz,h};return'siedzi'}}return'poza'};if(miedzy(h,r.s,r.w))return'spi';return miedzy(h,r.w,r.wy+j)||gotuje(uSiebie(id),h,C)?'praca':'siedzi'}
  /* ---------- drzwi ---------- */
  const srodek=D=>D.na(D.dx,D.f-.1),klamka=(D,wsr)=>D.cel?D.skrz.localToWorld(V(1.0,1.05,wsr?-.08:.08)):D.na(D.dx+.44,D.f+(wsr?-.30:.04),1.05);
  function ustawDrzwi(D,v,kto){if(!!D.cel===!!v)return;D.cel=v?1:0;D.pust=0;const c=srodek(D),d=hypot(ja.x-c.x,ja.z-c.z);if(d<9)DZ.drzwi(v,max(.15,1-d/10))}
  /* tylne drzwi: od środka odsuwa się zasuwę, a z dworu wchodzi się nimi tylko wtedy, gdy ktoś ją dziś odsunął albo gospodarz jest w domu */
  const tylS=D=>D.na(D.T.x,-D.f+.1),klamkaT=(D,wsr)=>D.T.cel?D.T.skrz.localToWorld(V(1.0,1.05,wsr?-.08:.08)):D.na(D.T.x-.44,-D.f+(wsr?.30:-.04),1.05);
  function ustawTyl(D,v,r){const t=D.T;if(!t)return;if(r)t.ryg=S().dz;if(!!t.cel===!!v)return;t.cel=v?1:0;t.pust=0;const c=tylS(D),d=hypot(ja.x-c.x,ja.z-c.z);if(d<9)DZ.drzwi(v,max(.15,1-d/10))}
  function tykTylu(dt){for(const id in DOMY){const D=DOMY[id],t=D.T;if(!t?.cel)continue;const c=tylS(D);t.pust=ludzie().some(o=>hypot(o.x-c.x,o.z-c.z)<1.75)?0:t.pust+dt;if(t.pust>4.5)ustawTyl(D,0)}}
  const zamkT=id=>zla(id)||!dozw(id)&&DOMY[id].T.ryg!==S().dz&&stan(id)!=='jest';
  function zTylu(id){const D=DOMY[id],t=D.T,wsr=tuJa()===id;poznaj('la puerta trasera','tylne drzwi',null,true);if(t.cel)return zrob('dom',{o:id,v:0,t:1});if(wsr){if(t.ryg!==S().dz){DZ.stuk();poznaj('el cerrojo','zasuwa, rygiel',null,true);return setTimeout(()=>zrob('dom',{o:id,v:1,t:1,r:1}),420)}return zrob('dom',{o:id,v:1,t:1})}
    if(widziPrzyDomu(id))return;if(zamkT(id)){DZ.klamka();return doSiebie(MYSLI.cerrojo)}zrob('dom',{o:id,v:1,t:1})}
  function tykDrzwi(dt){for(const id in DOMY){const D=DOMY[id];if(!D.cel)continue;const c=srodek(D);let ktos=hypot(ja.x-c.x,ja.z-c.z)<1.75;for(const i in G.osoby)if(hypot(G.osoby[i].x-c.x,G.osoby[i].z-c.z)<1.75)ktos=true;for(const i of mieszk(id)){const q=npc[i];if(q?.iz?.drzwi&&hypot(q.x-c.x,q.z-c.z)<1.7)ktos=true}D.pust=ktos?0:(D.pust||0)+dt;if(D.pust>(D.gosp?.7:4.5)){D.gosp=0;ustawDrzwi(D,0)}}}
  /* ---------- gospodarz w domu ---------- */
  const wsp=(D,x,z)=>{const v=D.na(x,z);return{x:v.x,z:v.z}},wDrzwiach=D=>[wsp(D,D.dx,D.f+.55),wsp(D,D.dx,D.f-.95)];
  const naDworze=q=>!q?.iz||q.iz.s==='okna';
  /* obchód okien: podejście do skrzydła, chwyt, pociągnięcie, puszczenie */
  function obchod(id,q,cel){staj(q);q.zaj=null;q.mpr=null;q.wDomu=id;q.mk=null;q.iz={s:'okna',cel,l:Okn.lista(id,cel),e:0,u:0,t:0,tr:[],drzwi:0}}
  function przyOknie(q,D,dt){const iz=q.iz,z=iz.l[0];if(iz.e===0){const m=Okn.miejsce(z,q.h);if(!iz.tr.length&&!iz.szedl){iz.szedl=1;const d=hypot(m.x-q.x,m.z-q.z),zew=D.na(V(m.x,0,m.z).applyMatrix4(D.wn.m).x,D.f+1.2);iz.tr=d>1.5?[{x:zew.x,z:zew.z},m]:[m]}if(iz.tr.length)return{v:idz(q,dt,1.5)};q.k=obr(q.k,m.k,1-Math.exp(-dt*9));if(abs(atan2(sin(m.k-q.k),cos(m.k-q.k)))<.12){iz.e=1;iz.u=0}return{v:stoi(q,m.k,dt),po:()=>{}}}
    const w=()=>Okn.dlonie(q,z,iz.e===1?iz.u:iz.e===2?1:1-iz.u);iz.u+=dt/(iz.e===2?1.5:.34);let v=0;if(iz.e===2){Okn.rusz(z,min(1,iz.u));const m=Okn.miejsce(z,q.h),s=hypot(m.x-q.x,m.z-q.z);q.x=m.x;q.z=m.z;q.krok+=s*2.73/q.h;v=min(.6,s/max(dt,.001)*.4);q.k=obr(q.k,m.k,1-Math.exp(-dt*9))}q.y=mix(q.y,W.grunt(q.x,q.z,q.y+.1),1-Math.exp(-dt*12));
    if(iz.u>=1){const d=hypot(q.x-ja.x,q.z-ja.z);if(iz.e===1&&d<14)DZ.skrzyp(max(.1,1-d/14));if(iz.e===2&&d<16)DZ.stuk();iz.e++;iz.u=0;if(iz.e>3){iz.e=0;iz.szedl=0;iz.l.shift()}}return{v:q.ide=mix(q.ide||0,v,1-Math.exp(-dt*9)),po:iz.e?w:null}}
  function wejdz(id,q){const D=uSiebie(id);if(S().ceA?.[D.id]&&!zamki.zam(D.id)){if(hypot(ja.x-q.x,ja.z-q.z)<12&&!G.otwarte())rzuca(id,...zamki.ABIERTA);if(!G.gosc()){delete S().ceA[D.id];G.rozglos()}}staj(q);q.zaj=null;q.mpr=null;q.wDomu=id;q.mk=null;q.iz={s:'idzie',tr:wDrzwiach(D),drzwi:1,do:null,t:0}}
  const dokad=(D,co)=>co==='spi'?{...D.L.bok,y:D.L.y}:co==='siedzi'?{x:D.ST.x-sin(D.ST.k)*0+cos(D.ST.k)*.52,z:D.ST.z-sin(D.ST.k)*.52,y:D.ST.y}:{...miejsceP(D)};
  function ruszaj(q,D,co,cel){const iz=q.iz,c=cel||dokad(D,co);iz.s='idzie';iz.do=co;iz.t=0;iz.drzwi=0;iz.tr=drogaWDomu(D,q,c)}
  function wychodz(q,D){const iz=q.iz,[a,b]=wDrzwiach(D);iz.s='wychodzi';iz.drzwi=1;iz.tr=[...drogaWDomu(D,q,{...b,y:D.y+.16}),b,a,{x:D.prog.x,z:D.prog.z}]}
  const ludzie=()=>[ja,...Object.values(G.osoby).filter(o=>o.jest)];
  function idz(q,dt,v){const iz=q.iz,tr=iz.tr;if(!tr.length)return 0;let c=tr[0],a=c.x-q.x,b=c.z-q.z,d=hypot(a,b);while(d<.13&&tr.length>1){tr.shift();c=tr[0];a=c.x-q.x;b=c.z-q.z;d=hypot(a,b)}if(d<.05){tr.length=0;return 0}
    if(iz.drzwi){const D=uSiebie(q.id),s=srodek(D);if(iz.drzwi===1&&hypot(q.x-s.x,q.z-s.z)<1.5){if(!D.cel){/* zamknięte na klucz: najpierw zamek (puertas.js) */if(zamki.zam(D.id)){if(!iz.zk)zamki.zacznij(q,D,0);return q.ide=mix(q.ide||0,0,1-Math.exp(-dt*9))}ustawDrzwi(D,1);D.gosp=1}if(D.kat<.75)return q.ide=mix(q.ide||0,0,1-Math.exp(-dt*9))}}
    // ktoś stoi na drodze: gospodarz czeka, aż się odsunie, a po chwili przeciska się bokiem
    if(ludzie().some(o=>{const u=o.x-q.x,w=o.z-q.z,l=hypot(u,w);return l<.85&&abs((o.y??q.y)-q.y)<1.3&&(u*a+w*b)/(l*d+.001)>.4})&&(iz.czeka=(iz.czeka||0)+dt)<2.6)return q.ide=mix(q.ide||0,0,1-Math.exp(-dt*9));
    q.k=obr(q.k,atan2(a,b),1-Math.exp(-dt*8));const s=min(d,v*max(.2,cos(atan2(a,b)-q.k))*dt);q.x+=a/d*s;q.z+=b/d*s;q.y=mix(q.y,W.grunt(q.x,q.z,q.y+.1),1-Math.exp(-dt*12));q.krok+=s*2.73/q.h;if(iz.czeka)iz.czeka=max(0,iz.czeka-dt*.3);return q.ide=mix(q.ide||0,min(1,.5+v*.14),1-Math.exp(-dt*8))}
  const stoi=(q,k,dt)=>{q.k=obr(q.k,k,1-Math.exp(-dt*5));q.y=mix(q.y,W.grunt(q.x,q.z,q.y+.1),1-Math.exp(-dt*12));return q.ide=mix(q.ide||0,0,1-Math.exp(-dt*9))},doMnie=q=>atan2(ja.x-q.x,ja.z-q.z),/* do tej osoby grającej, która z nim rozmawia */doRozm=q=>{const u=G.uwaga?.(q.id)||ja;return atan2(u.x-q.x,u.z-q.z)};
  /* leżenie: głowa na poduszce, kołdra po szyję, spokojny oddech */
  function lezy(q,D,dt){const b=D.L,e=miek(q.lt),m=q.b.m,gx=b.x-sin(b.k)*(b.gl||.98),gz=b.z-cos(b.k)*(b.gl||.98),cx=gx+sin(b.k)*q.h,cz=gz+cos(b.k)*q.h,cy=b.y+b.g+.20*q.h,s=b.bok;q.x=mix(s.x,cx,e);q.z=mix(s.z,cz,e);q.y=b.y;q.k=obr(atan2(b.x-s.x,b.z-s.z),b.k,e);m.visible=q.jest;q.sl.visible=q.jest&&e<.4;m.position.set(q.x,mix(q.y,cy,e),q.z);m.rotation.set(-PI/2*e,q.k,0,'YXZ');m.scale.set(q.s,q.s,q.s*(1+sin(X.czas.value*1.3+q.f)*.012));q.b.ruch.set(0,0,-.10,-.10);q.b.spi?.(e>.9&&q.iz?.s==='spi');
    if(!kol[q.id]){kol[q.id]=koldra(new X.THREE.Color(D.kolK||0x8a6a7a));X.scena.add(kol[q.id])}const g=kol[q.id];g.visible=q.jest&&e>.5;g.position.set(b.x,b.y+b.g-.02,b.z);g.rotation.y=b.k;g.scale.set(b.sk||1,max(.02,kl((e-.5)*2)*(1+sin(X.czas.value*1.3+q.f)*.025))*(b.sk||1),b.sk||1)}
  const usiadz=(q,D)=>{const c=D.ST;q.siad=0;q.cel={x:c.x,z:c.z,k:c.k,y:c.y+(c.s?G.podst(q):max(.02,G.podst(q)-.42))};q.dom=null;q.iz.s='siedzi'};
  const wDomuO=(D,o)=>{const p=V(o.x,0,o.z).applyMatrix4(D.wn.m);return abs(p.x)<D.wn.a&&abs(p.z)<D.wn.b};
  /* oczy gospodarza: to samo piętro, przed sobą, i nie przez drzwi szafy */
  const widzi=q=>{if(naDworze(q)||q.iz.s==='spi'||(q.lt||0)>.5||ja.kryj&&!ja.kryj.widz||tuJa()!==dom(q.id)||abs(q.y-(q.siad?.4:0)-ja.y)>.6)return 0;const d=hypot(q.x-ja.x,q.z-ja.z),f=cos(doMnie(q)-q.k);return d<1.3||f>.2&&d<7.5?(d<3?3:1.5):0};
  function tyk(id,q,dt){const D=uSiebie(id);if(!D||window.BEZ_SPACERU&&!window.Z_DOMEM)return;let iz=q.iz;
    if(!iz){if(q.cel||q.siadQ||q.za||q.siad||q.pasie||q.stol)return;const c=chce(id);if(c==='poza'||G.rozm(id))return;const d=hypot(q.x-D.prog.x,q.z-D.prog.z);if(!(d<.6||!q.tr&&d<2.4))return;if(OKIEN[id]&&c!=='wraca'&&Okn.trzeba(id,1))obchod(id,q,1);else wejdz(id,q);iz=q.iz}
    if(iz.s==='okna'){const c=chce(id);iz.t+=dt;if(G.rozm(id)&&iz.e!==2)return{v:stoi(q,doRozm(q),dt)};if(iz.l.length)return przyOknie(q,D,dt);if(iz.cel&&c!=='poza')wejdz(id,q);else{q.iz=null;q.wDomu=false;q.mysl=0;return}iz=q.iz}
    q.jest=q.jest&&(D.gr.visible||iz.drzwi>0);iz.t+=dt;if(D.plomien)D.plomien.visible=false;const c=chce(id),rozm=G.rozm(id),e6=1-Math.exp(-dt*6);
    // wstawanie z łóżka
    if((q.lt||0)>0&&iz.s!=='spi'){q.lt=max(0,q.lt-dt/1.3);lezy(q,D,dt);if(!q.lt){q.b.spi?.(false);if(kol[id])kol[id].visible=false;q.x=D.L.bok.x;q.z=D.L.bok.z}return{lezy:1}}
    if(iz.s==='spi'){if(c!=='spi'){iz.s='idzie';iz.do=null;iz.tr=[];return{lezy:1}}q.lt=min(1,(q.lt||0)+dt/1.4);lezy(q,D,dt);return{lezy:1}}
    /* klucz w zamku i otwieranie po pukaniu (puertas.js) */if(iz.zk){const n=zamki.przyZamku(id,q,D,dt);if(n)return n}if(iz.s==='puerta')return zamki.puerta(id,q,D,dt);
    // przyłapanie: raz zobaczona obca osoba nie zostaje bez pytania; kto zna jej imię, woła ją po imieniu, i to zdanie przygotowuje się zawczasu
    if(tuJa()!==D.id)iz.szyk=0;else if(!iz.szyk&&!dozw(id)){iz.szyk=1;G.szykuj(id,GOSC[id][S().h>20.5||S().h<6.6?'noche':'dia'][0])}
    if(tuJa()===D.id&&!dozw(id)&&!G.otwarte()&&!ja.sen&&(iz.kogo!=null||!['stoi','pilnuje'].includes(iz.s))){const w=widzi(q);iz.widz=max(0,(iz.widz||0)+(w?w*dt:-dt*.5));if(iz.widz>.55){iz.widz=0;zlap(id,q)}}
    {const n=G.nakreca?.(id,q,dt,{c,D,droga:drogaWDomu,idz,stoi,doRozm});if(n)return n}
    /* okna: rano wietrzenie, przed snem i przed deszczem zamykanie (ventanas.js) */{const n=G.okna?.(id,q,dt,{c,D,droga:drogaWDomu,idz,stoi,doRozm});if(n)return n}
    if(iz.s==='siedzi'){if(c!=='siedzi'&&!rozm){q.siad=0;q.cel=null;const m=dokad(D,'siedzi');iz.s='idzie';iz.do=null;iz.tr=[{x:m.x,z:m.z}];return{v:0}}return{v:G.podejdz(q,dt)}}
    // przyłapana może być też druga osoba: wtedy gospodarz pilnuje jej, a nie mnie
    const kto=iz.kogo==null?ja:G.osoby[iz.kogo]||ja,jest=iz.kogo==null?tuJa()===D.id:wDomuO(D,kto),naK=()=>atan2(kto.x-q.x,kto.z-q.z);
    if(iz.s==='stoi'){/* rozmowa po przyłapaniu */if(!rozm&&iz.t>1){iz.s='pilnuje';iz.t=0;iz.up=0}const d=hypot(q.x-kto.x,q.z-kto.z);if(d>1.7&&jest){iz.odl=(iz.odl||0)-dt;if(iz.odl<=0||!iz.tr.length){iz.odl=.6;iz.tr=drogaWDomu(D,q,{x:kto.x,z:kto.z,y:kto.y})}return{v:idz(q,dt,1.9)}}return{v:stoi(q,naK(),dt)}}
    if(iz.s==='pilnuje'){if(!jest){if(wezw[id])wezw[id].dosc=1;iz.kogo=null;iz.s='idzie';iz.do=null;iz.tr=[];return{v:0}}if(iz.t>14&&kto===ja){iz.t=0;if(++iz.up>1)lubGo(id,-1);rzuca(id,...WSPOLNE.salir)}const d=hypot(q.x-kto.x,q.z-kto.z);if(d>3&&(iz.odl=(iz.odl||0)-dt)<=0){iz.odl=.8;iz.tr=drogaWDomu(D,q,{x:kto.x,z:kto.z,y:kto.y})}return{v:d>2.2&&iz.tr.length?idz(q,dt,1.5):stoi(q,naK(),dt)}}
    if(iz.s==='szuka'){if(iz.tr.length){return{v:rozm?stoi(q,doRozm(q),dt):idz(q,dt,1.35)}}iz.roz=(iz.roz||0)+dt;const v=stoi(q,iz.k0??=q.k,dt);q.k=iz.k0+sin(iz.roz*1.5)*1.25;if(iz.roz>3.6){iz.roz=0;iz.k0=null;const n=iz.gdzie.shift();if(n)iz.tr=drogaWDomu(D,q,n);else{if(ja.kryj||tuJa()!==D.id){if(hypot(ja.x-q.x,ja.z-q.z)<14)rzuca(id,...GOSC[id].viento)}iz.s='idzie';iz.do=null;iz.tr=[];iz.spok=S().h}}return{v}}
    /* już za progiem: dociąga drzwi i przekręca klucz */if(iz.s==='wychodzi'&&iz.drzwi===1&&iz.tr.length<=1&&!iz.zkB){iz.zkB=1;if(zamki.poWyjsciu(id,q,D)){iz.drzwi=2;zamki.zacznij(q,D,1);return{v:0}}}
    if(iz.tr.length){return{v:rozm&&!iz.drzwi?stoi(q,doRozm(q),dt):idz(q,dt,c==='wraca'&&!wezw[id].zak||c==='poza'&&G.cel(id)?2.2:1.25)}}
    // droga skończona
    if(iz.s==='wychodzi'){q.iz=null;q.wDomu=false;q.y=W.grunt(q.x,q.z);if(OKIEN[id]&&!wezw[id]&&!G.cel(id)&&Okn.trzeba(id,0)){obchod(id,q,0);return{v:0}}q.k0=D.prog.k;q.zaj=null;q.mysl=0;if(wezw[id])delete wezw[id];return}
    iz.drzwi=0;if(rozm)return{v:stoi(q,doRozm(q),dt)};
    if(iz.s==='rygluje'){if(!iz.rygB&&c==='spi'&&!zamki.zam(D.id)){iz.rygB=1;zamki.zacznij(q,D,1)}else{iz.s='idzie';iz.do=null;iz.rygB=0}return{v:0}}
    if(c==='wraca'){/* po coś się wróciło: chwila przy robocie, rozejrzenie się i z powrotem */const w=wezw[id];if(w.dosc){wychodz(q,D);return{v:0}}/* z zakupami: prosto do kuchni, bez rozglądania się (cocina.js) */if(w.zak&&D.KU){if(iz.do!=='wraca'){ruszaj(q,D,'wraca',{x:D.KU.x,z:D.KU.z,y:D.KU.y});return{v:0}}w.t=(w.t||0)+dt;if(w.t>14)w.dosc=1;q.x=mix(q.x,D.KU.x,e6);q.z=mix(q.z,D.KU.z,e6);return{v:stoi(q,D.KU.k,dt)}}if(iz.do!=='wraca'){ruszaj(q,D,'wraca',{...D.PRA});return{v:0}}w.t=(w.t||0)+dt;if(w.t>7)w.dosc=1;const v=stoi(q,D.PRA.k,dt);q.k=D.PRA.k+sin(w.t*1.1)*1.5;return{v}}
    if(c==='poza'){q.zaj=null;wychodz(q,D);return{v:0}}
    /* ostatni przed snem zamyka drzwi na klucz */if(c==='spi'&&iz.do!==c&&zamki.naNoc(id,D)){q.zaj=null;Object.assign(iz,{ryg:S().dz,s:'rygluje',t:0,drzwi:0,tr:drogaWDomu(D,q,{...wsp(D,D.dx+.3,D.f-.9),y:D.y+.16})});return{v:0}}
    if(iz.do!==c){q.zaj=null;ruszaj(q,D,c);return{v:0}}
    if(c==='spi'){if(iz.t<.2)iz.t=.2;iz.s='spi';if(tuJa()===D.id&&dozw(id)&&!mieszk(D.id).some(i=>i!==id&&npc[i]?.iz&&npc[i].iz.s!=='spi')){rzuca(id,...GOSC[id].cama);P.wst[D.id]=0;zapisz()}return{v:0}}
    if(c==='siedzi'){usiadz(q,D);return{v:0}}
    // robota przed wyjściem
    const m=miejsceP(D);if(hypot(q.x-m.x,q.z-m.z)>.6){q.zaj=null;iz.tr=drogaWDomu(D,q,m);if(iz.tr.length)return{v:0}}if(m===D.KU&&D.plomien)D.plomien.visible=true;
    q.zaj=m===D.KU||m===D.MES?m.zaj:CO[id]?zajBy(CO[id][0]):null;q.przerwa=0;q.x=mix(q.x,m.x,e6);q.z=mix(q.z,m.z,e6);return{v:stoi(q,m.k,dt)}}
  /* przy wejściu do gry w nocy każdy jest już u siebie */
  function ustaw(){ustawL();zamki.naStart()}
  function ustawL(){if(window.BEZ_SPACERU&&!window.Z_DOMEM)return;for(const id of Object.keys(DOMY).flatMap(mieszk)){const q=npc[id],D=uSiebie(id),c=chce(id);if(OKIEN[id])Okn.ustaw(id,c==='poza'||c==='wraca'?0:1);if(!q||c==='poza'||c==='wraca'||q.cel)continue;staj(q);q.zaj=null;q.wDomu=id;q.iz={s:'idzie',tr:[],do:c,t:0,drzwi:0};const m=dokad(D,c);Object.assign(q,{x:m.x,z:m.z,y:m.y,k:D.PRA.k});if(c==='spi'){q.iz.s='spi';q.lt=1}else if(c==='siedzi'){usiadz(q,D);q.x=q.cel.x;q.z=q.cel.z;q.k=q.cel.k}}}
  /* ---------- budzenie i szukanie ---------- */
  function obudz(id,p){const q=npc[id],D=uSiebie(id);if(naDworze(q)||['szuka','stoi','pilnuje'].includes(q.iz.s))return;const iz=q.iz,byl=iz.s;q.siad=0;q.cel=null;q.zaj=null;Object.assign(iz,{kogo:null,s:'szuka',roz:byl==='spi'?1.2:2.6,k0:null,t:0,drzwi:0,tr:[],gdzie:[p,{...wDrzwiach(D)[1],y:D.y+.16},{...D.PRA}]});if(hypot(ja.x-q.x,ja.z-q.z)<16&&(tuJa()===D.id||hypot(ja.x-D.prog.x,ja.z-D.prog.z)<7))setTimeout(()=>q.iz?.s==='szuka'&&!G.otwarte()&&rzuca(id,...GOSC[id].quien2),byl==='spi'?900:200)}
  function zlap(id,q){const iz=q.iz,noc=S().h>20.5||S().h<6.6,o={...GOSC[id],excusa:kwestia(id,'excusa')};if(ja.kryj)wyjdzZKryjowki(1);q.siad=0;q.cel=null;q.zaj=null;Object.assign(iz,{s:'stoi',t:0,tr:[],odl:0,drzwi:0,kogo:null});ja.idzie=null;poWizycie(id);zrob('dom',{zl:id});
    const kon=(l,ile,dni)=>()=>{lubGo(id,ile);if(dni){(P.zly??={})[dom(id)]=S().dz+dni;if(P.wie)delete P.wie[id];(P.bezK??={})[id]=S().dz+3}zapisz();mow(id,...o[l],[{...DOBRZE,f:()=>{q.iz&&(q.iz.t=2);rzuca(id,...o.fuera)}}])};
    mow(id,...G.wolaj(id,o[noc?'noche':'dia']),[{es:'Quería ver cómo vives. Perdona.',pl:'Chcę tylko zobaczyć, jak mieszkasz. Przepraszam.',f:kon('verdad',-1,0)},{es:'La puerta estaba abierta.',pl:'Drzwi były otwarte.',f:kon('excusa',-2,1)},{es:'Me manda Rosa.',pl:'Przysyła mnie Rosa.',f:()=>{P.klam=S().dz;kon('rosa',-1,1)()}},{es:'Busco una cuchara.',pl:'Szukam łyżki.',f:kon('raro',-1,1)}])}
  const kwestia=(id,k)=>zamki.inaczej(id,k)||GOSC[id][k];
  const poWizycie=id=>{P.plot={dz:S().dz,id}};
  /* ---------- pukanie, klamka i zaproszenie ---------- */
  const stan1=id=>{const q=npc[id];return naDworze(q)||q.iz.s==='wychodzi'?'poza':q.iz.s==='spi'?'spi':'jest'},/* dom: ktoś nie śpi, wszyscy śpią albo nikogo nie ma */stan=d=>{const l=mieszk(dom(d)).map(stan1);return l.includes('jest')?'jest':l.includes('spi')?'spi':'poza'},ktoJest=(d,st)=>mieszk(d).find(i=>stan1(i)===st)||d,naZewn=d=>mieszk(d).map(i=>npc[i]).filter(q=>q&&naDworze(q)).sort((a,b)=>hypot(a.x-ja.x,a.z-ja.z)-hypot(b.x-ja.x,b.z-ja.z))[0],pozno=()=>S().h>=21.5||S().h<6.5;
  const pozwol=id=>{(P.wst??={})[dom(id)]=S().dz;zapisz();zrob('dom',{zap:dom(id)})};
  function pukaj(d,glosem){if(!glosem){DZ.aldaba();poznaj('la aldaba','kołatka',null,true)}poznaj('llamar a la puerta','pukać do drzwi',null,true);const slij=(o={})=>zrob('dom',{pu:d,...(glosem?{gl:1}:{}),...o});clearTimeout(pukaj.t);pukaj.t=setTimeout(()=>{if(G.otwarte())return;const st=stan(d);if(st!=='jest')slij();if(st==='poza'){const q=naZewn(d);if(q&&hypot(q.x-ja.x,q.z-ja.z)<8)return G.zagadaj(q.id);return doSiebie(MYSLI.nikt)}const przy=i=>hypot(npc[i].x-DOMY[d].prog.x,npc[i].z-DOMY[d].prog.z)+(npc[i].y>DOMY[d].y+1.8?5:0),id=st==='jest'?mieszk(d).filter(i=>stan1(i)==='jest').sort((a,b)=>przy(a)-przy(b))[0]:ktoJest(d,st),o=GOSC[id];if(zla(id))return mow(id,...o.contigo,[{es:'Vale.',pl:'Dobrze.',f:()=>{}}]);
      if(st==='spi'){if((stuk[id]=(stuk[id]||0)+1)<2)return doSiebie(MYSLI.nikt);stuk[id]=0;lubGo(id,-1);zapisz();return mow(id,...o.hora,[{es:'Perdona. Buenas noches.',pl:'Przepraszam. Dobranoc.',f:()=>rzuca(id,...WSPOLNE.perdon)},{es:'Es urgente.',pl:'To pilne.',f:()=>{lubGo(id,-1);zapisz();mow(id,...WSPOLNE.urgente)}},{es:'La luna ha llamado, no yo.',pl:'To księżyc pukał, nie ja.',f:()=>mow(id,...WSPOLNE.nadie)}])}
      /* otwarte dla gościa: woła, żeby wejść; inaczej ktoś podchodzi do drzwi i pyta (puertas.js) */if(dozw(id)&&!zamki.zam(d)){slij();return rzuca(id,...o.pasa)}slij(zamki.odpowiedz(id)?{i:id}:{})},glosem?700:1100)}
  function pytam(id){const l=lub(id),k=S().h>=20.3?l>=3?'si':'tarde':l>=0?'si':'no';if(k==='si')pozwol(id);mow(id,...WSPOLNE[k],[k==='si'?{es:'Gracias.',pl:'Dziękuję.',f:()=>zamki.zam(dom(id))&&zamki.llave(id)&&rzuca(id,...zamki.llave(id))}:{es:'Vale. Otro día.',pl:'Dobrze. Innym razem.',f:()=>{}}])}
  /* gospodarz stoi na dworze i widzi, że ktoś majstruje przy jego domu */
  function widziPrzyDomu(czyj){if(dozw(czyj))return false;const q=naZewn(czyj),id=q?.id;if(!q||q.siadQ)return false;const d=hypot(q.x-ja.x,q.z-ja.z);if(!(d<9&&(cos(doMnie(q)-q.k)>.1||d<2.6)))return false;q.k0=doMnie(q);
    mow(id,...G.wolaj(id,WSPOLNE.eh),[{es:'¿Puedo ver tu casa?',pl:'Mogę zobaczyć twój dom?',f:()=>zla(id)?mow(id,...GOSC[id].contigo):pytam(id)},{es:'A ninguna parte.',pl:'Donikąd.',f:()=>{}},{es:'A la luna, por la escalera.',pl:'Na księżyc, po schodach.',f:()=>mow(id,...WSPOLNE.nada)}]);return true}
  function naciskaj(id){const D=DOMY[id];poznaj('la manilla','klamka',null,true);if(D.cel)return zrob('dom',{o:id,v:0});const z=zamki.zam(id);if(tuJa()===id)return z?zamki.przekrec(id,0,true):zrob('dom',{o:id,v:1});
    if(widziPrzyDomu(id))return;
    if(zla(id)||z===2||z&&!zamki.maKlucz(id)){DZ.klamka();if(z)poznaj('la cerradura','zamek',null,true);return doSiebie(z===2&&dozw(id)?zamki.MYSLI_P.dentro:MYSLI.zam)}if(z){doSiebie(MYSLI.otwiera);return zamki.przekrec(id,0,false)}zrob('dom',{o:id,v:1})}
  function podKlucz(id){const D=DOMY[id],k=D.klucz;poznaj(k.es,k.pl,null,true);if(widziPrzyDomu(id))return;k.t=3.2;DZ.stuk();if((P.bezK?.[id]||0)>=S().dz){k.pusto=1;return setTimeout(()=>doSiebie(MYSLI.pusto),500)}k.pusto=0;(P.wie??={})[id]=1;zapisz();setTimeout(()=>doSiebie(MYSLI.klucz),500)}
  /* ---------- kryjówka: szafa albo schowek pod schodami; przez szpary widać izbę ---------- */
  function schowaj(D,k){if(ja.kryj)return;ja.kryj={k,D,t:0,x0:ja.x,z0:ja.z,widz:mieszk(D.id).some(i=>npc[i]?.iz&&widzi(npc[i])>0)?1:0};ja.idzie=null;ja.vx=ja.vz=0;poznaj(k.es,k.pl,null,true);DZ.drzwi(1,.5);if(!powiedziane.kr){powiedziane.kr=1;setTimeout(()=>ja.kryj&&doSiebie(MYSLI.schowany),1500)}}
  function wyjdzZKryjowki(szybko){const y=ja.kryj;if(!y||y.wy)return;y.wy=szybko?.35:.01;DZ.drzwi(0,.5)}
  function wSkrytce(dt,l){const y=ja.kryj;if(!y)return false;const k=y.k;y.t+=dt;ja.vx=ja.vz=0;for(const s of k.drz||[]){const c=(y.wy?y.wy<.75:y.t<.75)?1:0;s.kat=(s.kat||0)+(c-(s.kat||0))*(1-Math.exp(-dt*(c?9:6)));s.g.rotation.y=s.ry+s.kat*s.zn*1.75}
    if(!y.wy&&l>.4&&y.t>1.2)wyjdzZKryjowki();if(y.wy){y.wy+=dt;const e=miek(kl((y.wy-.35)/.6));ja.x=mix(k.x,k.wyj.x,e);ja.z=mix(k.z,k.wyj.z,e);ja.y=mix(ja.y,W.grunt(ja.x,ja.z,ja.y+.1),1-Math.exp(-dt*12));if(y.wy>1.7){for(const s of k.drz||[]){s.kat=0;s.g.rotation.y=s.ry}ja.kryj=null}return true}
    const e=miek(kl((y.t-.3)/.6));ja.x=mix(y.x0,k.x,e);ja.z=mix(y.z0,k.z,e);if(e>.5)ja.y=mix(ja.y,k.y,1-Math.exp(-dt*12));ja.oczy=mix(ja.oczy,1.36,1-Math.exp(-dt*6));if(y.t<1.1){ja.k=obr(ja.k,k.k,1-Math.exp(-dt*7));ja.g=mix(ja.g,-.06,1-Math.exp(-dt*6))}else{const a=atan2(sin(ja.k-k.k),cos(ja.k-k.k));if(abs(a)>.95)ja.k=k.k+Math.sign(a)*.95}return true}
  /* ---------- co można zrobić przy domu i w środku ---------- */
  const sekr={};function rzeczS(id){if(id in sekr)return sekr[id];const s=SEKRET[id];return sekr[id]=s&&X.cele.find(c=>c.es===s.co&&c.wn&&domId(c.wn)===id)||null}
  function oferty(daje,patrzy,of,wn){if(ja.kryj){if(ja.kryj.t>1&&!ja.kryj.wy&&(ja.kryj.t<6||ja.g<-.32))daje(.4,()=>of(ja.kryj.k.es,ja.kryj.k.pl,'Sal',()=>wyjdzZKryjowki()));return}const wd=domId(wn);
    for(const id in DOMY){const D=DOMY[id];if(D.T&&(!wn||wn===id)){const c=tylS(D);if(hypot(c.x-ja.x,c.z-ja.z)<4.5){const k=klamkaT(D,wd===id);daje(patrzy(k.x,k.y,k.z,2.7,.5,[.3,.5,.3])*1.03,()=>of('la puerta trasera','tylne drzwi',D.T.cel?'Cierra la puerta':wd===id&&D.T.ryg!==S().dz?'Descorre el cerrojo':'Abre la puerta',()=>zTylu(id)))}}if(hypot(D.prog.x-ja.x,D.prog.z-ja.z)>9.5||wn&&wd!==id)continue;const wsr=wd===id,k=klamka(D,wsr);if(!(wn&&wn!==id)){const a=patrzy(k.x,k.y+(D.cel?0:.07),k.z,2.7,.5,[.3,.5,.3]);daje(a*1.03,()=>of('la manilla','klamka',D.cel?'Cierra la puerta':zamki.zam(id)&&(wsr||zamki.zam(id)===1&&zamki.maKlucz(id)&&!zla(id))?'Abre con la llave':'Abre la puerta',()=>naciskaj(id)))}if(!wn||wsr)zamki.oferty(daje,patrzy,of,id,wsr);
      if(!wn&&!D.cel){const p=D.na(D.dx,D.f+.02,1.46);daje(patrzy(p.x,p.y,p.z,2.9,.45,[.18,.16,.18])*1.05,()=>of('la aldaba','kołatka','Llama a la puerta',()=>pukaj(id)))}
      if(!wn&&D.klucz&&!(D.klucz.t>0)){const p=D.klucz.p;daje(patrzy(p.x,p.y,p.z,2.6,.42,[.25,.2,.25]),()=>of(D.klucz.es,D.klucz.pl,D.klucz.czyn,()=>podKlucz(id)))}
      if(wsr){for(const y of [D.kryj,D.kryj2])if(y&&abs(y.y-ja.y)<1.4){const p=y.p;daje(patrzy(p.x,p.y,p.z,2.3,.5,[.4,.8,.4])*.96,()=>of(y.es,y.pl,'Escóndete dentro',()=>schowaj(D,y)))}
        const c=rzeczS(id);if(c&&c.wn===wn&&!P.sek?.[id])daje(patrzy(c.p.x,c.p.y,c.p.z,2.6,.42,[c.r,c.r,c.r])*1.04,()=>of(c.es,c.pl,'Míralo de cerca',()=>{(P.sek??={})[id]=dozw(id)?'g':'s';zapisz();poznaj(c.es,c.pl,null,true);G.kartkuj?.();doSiebie(SEKRET[id].mysl)}))}}
    }
  const razem=q=>{if(q.skryty)return false;const a=naDworze(q)?null:dom(q.id),b=tuJa();return a===b&&!(a&&q.iz.s==='spi')&&(!a||abs(q.y-(q.siad?.4:0)-ja.y)<1.6)||!!(a&&!b&&q.iz.drzwi&&DOMY[a].cel)};
  /* pytania, które biorą się z odwiedzin: o dom i o to, na co się trafiło */
  function opcje(id){const o=[];if(!DOMY[dom(id)])return o;const s=SEKRET[id];if(P.sek?.[id]&&!P.sekP?.[id])o.push({es:s.pyt[0],pl:s.pyt[1],f:()=>{const kon=()=>{(P.sekP??={})[id]=1;zapisz()},odp=()=>mow(id,...s.odp);if(P.sek[id]==='g'){lubGo(id,.5);kon();return odp()}
      mow(id,...s.jak,[{es:'Entré en tu casa sin llamar. Perdona.',pl:'Wchodzę do ciebie bez pukania i stąd wiem. Przepraszam.',f:()=>{lubGo(id,-.5);kon();mow(id,...WSPOLNE.bien,[{es:'¿Me lo cuentas?',pl:'Opowiesz mi?',f:odp}])}},{es:'Me lo ha dicho alguien.',pl:'Ktoś mi powiedział.',f:()=>{lubGo(id,-2);(P.zly??={})[id]=S().dz+1;kon();mow(id,...WSPOLNE.mal)}},{es:'Nada, nada. Es una pregunta tonta.',pl:'Nic, nic. To głupie pytanie.',f:()=>mow(id,...WSPOLNE.nada)}])}});
    if(naDworze(npc[id])&&!dozw(id)&&!zla(id))o.push({es:'¿Puedo ver tu casa?',pl:'Mogę zobaczyć twój dom?',f:()=>pytam(id)});return o}
  /* dzień po cudzej wizycie mówi się o niej na placu */
  function wola(id){const p=P.plot;if(!p||!PLOTKI[id]||p.dz!==S().dz-1||S().h<8)return null;if(id==='rosa'){if(P.klam!==p.dz||p.r)return null;p.r=1;lubGo('rosa',-1);lubGo(p.id,-1.5);zapisz();return PLOTKI.rosa}if(id===p.id&&id!=='paco'||(p.b??={})[id]||Object.keys(p.b).length>1||los(id,p.dz,'pl')>.6)return null;p.b[id]=1;zapisz();return PLOTKI[id]}
  /* ---------- hałas i skradanie ---------- */
  const skrada=()=>{const d=tuJa();return!!d&&(!dozw(d)||stan(d)==='spi')};
  function tykJa(dt){const id=tuJa();for(const k in DOMY){const s=DOMY[k].klucz;if(s?.g){const c=s.t>0?1:0;s.t=max(0,(s.t||0)-dt);s.kat=mix(s.kat||0,c,1-Math.exp(-dt*7));s.ruch(s.kat);s.gk.visible=s.kat>.05&&!s.pusto}}
    if(!id){if(wDomu){wDomu=null;halas=0;chrap=0}return}const D=DOMY[id];if(wDomu!==id){wDomu=id;halas=0;powiedziane.id=0;if(!dozw(id)){zrob('dom',{wl:id});if(stan(id)==='spi')setTimeout(()=>tuJa()===id&&stan(id)==='spi'&&!G.otwarte()&&doSiebie(MYSLI.spi),900)}}
    const v=hypot(ja.vx||0,ja.vz||0),cisza=skrada();if(cisza&&!ja.kryj){halas+=dt*(v>4.4?1.5:v>2.5?.75:0);if((ja.lad||0)>.9&&ladB<=.9)halas+=.55}ladB=ja.lad||0;
    let na=null;for(const s of D.skrzypy||[])if(abs(ja.y-s.y)<.5&&hypot(ja.x-s.wx,ja.z-s.wz)<.36&&!(ja.sk>0))na=s;if(na&&na!==bylaDeska&&v>.2){DZ.deska(na.plyt);if(cisza)halas+=.42;const m=na.plyt?'plytka':'deska';if(!powiedziane[m]&&cisza&&!G.otwarte()){powiedziane[m]=1;doSiebie(MYSLI[m])}}bylaDeska=na;halas=max(0,halas-dt*.13);
    /* słyszy ten, kto jest najbliżej */const dl=q=>hypot(q.x-ja.x,q.z-ja.z)+(abs(q.y-ja.y)>1.6?4:0),wsr=mieszk(id).map(i=>npc[i]).filter(q=>q&&!naDworze(q)).sort((a,b)=>dl(a)-dl(b));for(const i of mieszk(id)){const w=npc[i];if(w&&naDworze(w)&&!dozw(id)&&wezw[i]&&!powiedziane.id&&hypot(w.x-D.prog.x,w.z-D.prog.z)<9){powiedziane.id=1;doSiebie(MYSLI.idzie)}}const q=wsr[0];if(!q)return;
    const kt=q.id,d=dl(q),sila=halas*(d>5?.62:d>3?.82:1);
    if(q.iz.s==='spi'){/* oddech śpiącego cichnie, kiedy coś go budzi */if(q.lt>=1&&sila<CZUJ[kt]*.62&&(chrap-=dt)<=0){chrap=3.1+q.f*.1;DZ.sapie(max(.08,.75-d/11))}if(sila>CZUJ[kt]){halas*=.3;zrob('dom',{bu:kt,x:+ja.x.toFixed(2),z:+ja.z.toFixed(2),y:+ja.y.toFixed(2)})}}
    else if(!dozw(id)&&halas>.5&&!['szuka','stoi','pilnuje','wychodzi'].includes(q.iz.s)&&!q.iz.drzwi){halas*=.3;zrob('dom',{bu:kt,x:+ja.x.toFixed(2),z:+ja.z.toFixed(2),y:+ja.y.toFixed(2)})}}
  /* ---------- światło: każdy ma swój zwyczaj ---------- */
  function swiatla(dt,poz,gram,czwarta){if(!gram){for(const id in DOMY){for(const n of ['szyba_','szyba2_'])X.mat[n+id].emissiveIntensity=X.mat.szyba.emissiveIntensity;for(const n of ['lampa_','lampa2_'])X.mat[n+id].emissiveIntensity=.05}return}const ciemno=S().h>19.4||S().h<7;for(const id in DOMY){const D=DOMY[id],q=npc[id],czuwa=q=>!!q?.iz&&q.iz.s!=='spi'&&q.iz.s!=='wychodzi'&&q.iz.s!=='okna'&&!(q.iz.drzwi&&q.iz.s==='idzie')&&(q.lt||0)<.4,uGory=q=>D.p2&&q&&q.y>D.y+D.p2-.8,up=uGory(q),a=ciemno&&czuwa(q),r=RYTM[id];
      let d=a?1:0,g=0;if(id==='paco'){d=a&&!up?1:0;g=a&&up?1:0}else if(id==='ines')g=d;else if(id==='kram'){/* Lola zawsze zapomina o świetle na dole */d=ciemno&&(a||miedzy(S().h,r.wr+.3,r.w)&&!naDworze(q))?1:0;g=a&&up?1:0}else if(id==='benito'){/* u młynarzy pali się tam, gdzie ktoś jeszcze jest */const l=ciemno?mieszk(id).map(i=>npc[i]).filter(czuwa):[];d=l.some(q=>!uGory(q))?1:0;g=l.some(uGory)?1:0}else if(id==='duende')d=0;else if(id==='ladron')d=G.lampa(d);
      if(D.sw!==!!d){if(D.sw!==0&&tuJa()===id)DZ.zapalka(d);D.sw=!!d}if(D.sw2!==!!g){if(D.sw2!==0&&tuJa()===id)DZ.zapalka(g);D.sw2=!!g}const e=1-Math.exp(-dt*9);D.sv=mix(D.sv||0,d,e);D.gv=mix(D.gv||0,g,e);const m=X.mat,s=(MOC[id]||1);m['szyba_'+id].emissiveIntensity=max(D.sv*s*1.05,czwarta);m['szyba2_'+id].emissiveIntensity=max(D.gv*1.05,czwarta);m['lampa_'+id].emissiveIntensity=.05+D.sv*(id==='luz'?5:7);m['lampa2_'+id].emissiveIntensity=.05+D.gv*7}}
  /* ---------- sieć ---------- */
  function host(kto,d){if(d.pu){if(DOMY[d.pu])powiedz('*',{dom:{pu:d.pu,n:kto,...(npc[d.i]&&dom(d.i)===d.pu?{i:d.i}:{}),...(d.ot?{ot:d.ot>0?1:-1}:{}),...(d.oj?{oj:1}:{}),...(d.gl?{gl:1}:{})}});return}
    if(d.o&&DOMY[d.o]&&!d.t){const z=zamki.zam(d.o);if(d.z)return zamki.ustaw(d.o,1);if(d.v&&z){/* bez klucza ani drgnie */if(!d.k||d.k===1&&z===2)return;zamki.ustaw(d.o,0);if(d.k===1&&KLUCZ[d.o]&&S().inv?.[d.o]!==S().dz)(S().ceA??={})[d.o]=1}}if(d.zap&&DOMY[dom(d.zap)]&&S().inv?.[dom(d.zap)]!==S().dz){(S().inv??={})[dom(d.zap)]=S().dz;G.rozglos()}const id=d.o||d.bu||d.zap||d.wl||d.zl;if(!DOMY[dom(id)])return;if(d.o)powiedz('*',{dom:{o:id,v:d.v?1:0,...(d.t?{t:1,...(d.r?{r:1}:{})}:{})}});else if(d.bu)powiedz('*',{dom:{bu:id,x:+d.x||0,z:+d.z||0,y:+d.y||0}});else if(d.zap)powiedz('*',{dom:{zap:id}});else if(d.zl)powiedz('*',{dom:{zl:id,n:kto}});else if(d.wl&&!wroc[id]&&mieszk(dom(id)).every(i=>naDworze(npc[i]))&&chce(id)==='poza'&&!G.cel(id)&&los(id,S().dz,Math.floor(S().h))<.72)wroc[id]=X.czas.value+22+Math.random()*34}
  function pukanie(d){const D=DOMY[d.pu],moje=d.n===G.nr();if(!D)return;if(d.ot){const u=npc[d.i]?.iz?.pu;if(u)u.ot=d.ot;else if(d.ot>0&&!G.gosc()){zamki.ustaw(d.pu,0);powiedz('*',{dom:{o:d.pu,v:1}})}return}if(!moje&&!d.oj&&!d.gl){const g=1-hypot(ja.x-D.prog.x,ja.z-D.prog.z)/22;if(g>0)DZ.aldaba(g)}
    /* zajęty czym innym odzywa się od razu, z miejsca */if(d.i&&!zamki.idzOtworzyc(d.i,d.n,d.oj)&&moje&&!d.oj)setTimeout(()=>stan1(d.i)==='jest'&&zamki.spytaj(d.i),500)}
  function odebrane(d){if(d.pu)return pukanie(d);if(d.o&&DOMY[d.o])return d.t?ustawTyl(DOMY[d.o],d.v,d.r):ustawDrzwi(DOMY[d.o],d.v);if(d.zl){const q=npc[d.zl];if(d.n===G.nr()||naDworze(q)||q.iz.s==='wychodzi'||G.rozm(d.zl))return;q.siad=0;q.cel=null;q.zaj=null;return void Object.assign(q.iz,{s:'stoi',t:0,tr:[],odl:0,drzwi:0,kogo:d.n})}if(d.bu)return obudz(d.bu,{x:d.x,z:d.z,y:d.y});if(d.wr&&!npc[d.wr]?.iz){const q=npc[d.wr];if(!q||q.cel||q.siadQ||q.za)return;wezw[d.wr]={t:0};q.mysl=0}if(d.zap){const D=DOMY[d.zap];if(D&&hypot(D.prog.x-ja.x,D.prog.z-ja.z)<8){(P.wst??={})[d.zap]=S().dz;zapisz()}}}
  function tykHost(){for(const id in wroc)if(X.czas.value>wroc[id]){delete wroc[id];const D=DOMY[id],w=ludzie().some(o=>hypot(o.x-D.wn.x,o.z-D.wn.z)<6);if(w&&!npc[id]?.iz)powiedz('*',{dom:{wr:id}})}}
  /* wezwany, który nie może dojść, w końcu rezygnuje */
  function tykG(dt,gosc){tykDrzwi(dt);zamki.tyk(dt);tykTylu(dt);tykJa(dt);if(!gosc)tykHost();for(const id in wezw){const w=wezw[id];w.od=(w.od||0)+dt;if(!npc[id]?.iz&&w.od>70)delete wezw[id]}}
  /* „¿Se puede?” pod cudzymi drzwiami działa tak samo jak kołatka */
  function slysz(t,glos,adresat){if(tuJa()||G.wewn()||!zamki.PUKA(t)||adresat?.())return false;for(const d in DOMY){const D=DOMY[d],c=srodek(D);if(!D.cel&&hypot(c.x-ja.x,c.z-ja.z)<2.6){pukaj(d,1);return true}}return false}
  const zamki=stworzPuertas(G,{dom,mieszk,uSiebie,naDworze,srodek,ustawDrzwi,ludzie,wsp,stan1,stan,chce,wDomuO,wezw,dokad,idz,stoi,kwestia,lub,pozwol,dozw,pozno,WSPOLNE,RYTM,gotuje});
  return{zamki,slysz,dlonie:()=>zamki.dlonie(),RYTM,chce,lezy,koldraPrecz:id=>{if(kol[id])kol[id].visible=false},tyk,tykG,ustaw,oferty,opcje,wola,razem,host,odebrane,swiatla,wSkrytce,skrada,stan,dozw,zlap,obudz,pukaj,naciskaj,zTylu,schowaj,wezw,
    /* plan dnia: czy ktoś wraca teraz do domu; 2 – w pośpiechu */
    wraca:(id,C)=>RYTM[id]?(c=>c==='poza'?0:c==='wraca'&&!wezw[id]?.zak?2:1)(chce(id,C)):undefined,
    tempo:()=>{const d=tuJa();return!d?1:skrada()?(ja.idzie?.3:.5):.84},oczy:()=>skrada()?1.34:1.45,halas:()=>halas,cichcem:()=>!!ja.kryj,ustawHalas:v=>halas=v}}
