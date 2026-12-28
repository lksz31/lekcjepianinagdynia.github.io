/* Zaproszenie nad jezioro (życzenie OP). W ciepły, suchy dzień ktoś, kto lubi osobę grającą, sam przychodzi i zaprasza. Odpowiada się własnymi słowami; „nie” i „później” są w porządku.
   Potem wspólna droga, koc i parawan na trawie, kąpiel w strojach, wyścig, chlapanie, arbuz na słońcu i powrót pieszo.
   S.lago (liczy gospodarz) = {id – kto zaprasza, od – do kogo mówi, z: [kto jeszcze przychodzi], f, h – od kiedy trwa etap, dz, koc, par, sa – ile kawałków arbuza zostało}
     f: idzie (podchodzi) · pyta (czeka na odpowiedź) · nie (odmowa) · droga · agua (kąpiel) · koc (słońce i arbuz) · koniec (zbieranie rzeczy).
   S.lagoD: dzień ostatniego zaproszenia, S.lagoS: {numer osoby: 1} – kto ma na sobie strój. Ruch przy wodzie liczy każde urządzenie u siebie (st), według etapu z S.lago.
   Prowadzenie nad jezioro robi peticiones.js („lleva”), ułożenie ciała w wodzie: ulozPlywaka z bano.js. Teksty i miejsca: lago-dane.js. */
import {graj} from './nagrania.js';
import * as X from './silnik.js';
import * as W from './swiat.js';
import {zawczasu} from './zawczasu.js';
import {odswiezSiatke,trasa} from './chodzenie.js';
import {jezD} from './kras.js';
import {kij} from './obejscia.js';
import {deszcz} from './lluvia.js';
import {zajetyGraniem} from './musica-dane.js';
import {LUSTRO,ulozPlywaka} from './bano.js';
import {PORA,PLYWA,SIEDZI,STROJE,STROJE_GRACZY,KOC,PAR,META,PIEN,WODA,ZAPR,ODP,WZORY,DOPYTAL,QUIEN,NA_TAK,NA_DWOJE,NA_NIE,NA_LUEGO,DROGA,YA,TOMA,WCHODZISZ,Z_WODY,NUREK,WYSCIG,PO_WYSCIGU,CHLAP,WYCHODZI,NA_KOCU,ZBIERAMY,LLUVIA,PA,ADIOS,JA,PYT,CZYN} from './lago-dane.js';
const {THREE,V,daj,grupa,walec,kl,mix,scena}=X,{sin,cos,PI,abs,max,min,hypot,atan2,exp}=Math;
const gl=(a,b,x)=>{x=kl((x-a)/(b-a),0,1);return x*x*(3-2*x)},obr=(k,c,t)=>k+atan2(sin(c-k),cos(c-k))*t,odl=(a,b)=>hypot(a.x-b.x,a.z-b.z),kat=(q,p)=>atan2(p.x-q.x,p.z-q.z);
const goly=t=>' '+t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z ]+/g,' ').replace(/\s+/g,' ').trim()+' ';
/* co ktoś odpowiedział na zaproszenie: si, no, luego, pytanie (nadar, quien, ropa, lejos, fria) albo null */
export function odpowiedz(t){const g=goly(t);if(/ por que no /.test(g))return'si';for(const k of ['luego','nadar','quien','ropa','lejos','fria'])if(WZORY[k].test(g))return k;const n=/^ no /.test(g)||WZORY.no.test(g)&&!/^ (si|claro|vale|venga) /.test(g);return n?'no':WZORY.si.test(g)?'si':null}
const naKocu=(a,b)=>({x:KOC.x+a,z:KOC.z+b}),zPar=(a,b)=>({x:PAR.x+cos(PAR.k)*a+sin(PAR.k)*b,z:PAR.z-sin(PAR.k)*a+cos(PAR.k)*b});
export function stworzLago(G){
  const {ja,npc,osoby,P,LUDZIE,rzuca,poznaj,doSiebie,zapisz,DZ}=G,S=()=>G.S(),T=()=>S().dz*24+S().h,L=()=>S().lago||null,st={};let t0=0,ht=0,jt=0;
  const osoba=i=>i===G.nr()?ja:osoby[i]||null,lista=()=>{const l=L();return l?[l.id,...l.z]:[]},bierze=id=>lista().includes(id),imie=id=>LUDZIE[id].i,plywak=id=>!!WODA[id];
  const nadWoda=(o,r=60)=>hypot(o.x-KOC.x,o.z-KOC.z-6)<r,ludzie=()=>[ja,...Object.values(osoby).filter(o=>o.jest!==false)],los=(l,i)=>l[((i%l.length)+l.length)%l.length],prz=[];
  /* ---------- co leży na trawie: koc, talerz z arbuzem, ręczniki, parawan ---------- */
  let kocG=null,parG=null,talG=null,recG=null;const kaw=[];
  const paski=(v,l)=>new THREE.Color(l[(v*l.length*2|0)%l.length]);
  function plat(w,g,nu,nv,x0,z0,kol){const q=[],c=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=(i/nu-.5)*w,b=(j/nv-.5)*g,x=x0+a,z=z0+b;q.push(a,W.ziemia(x,z)+.045+.010*sin(a*5+1)*sin(b*6),b);kol(i/nu,j/nv).toArray(c,c.length);if(i<nu&&j<nv){const k=j*(nu+1)+i;ix.push(k,k+nu+1,k+1,k+1,k+nu+1,k+nu+2)}}
    const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(q,3));o.setAttribute('color',new THREE.Float32BufferAttribute(c,3));o.setIndex(ix);o.computeVertexNormals();const m=new THREE.Mesh(o,X.mat.kolor);m.position.set(x0,0,z0);m.receiveShadow=true;return m}
  const kawalek=()=>{const g=(r,h,k,y=0)=>daj('gladki',new THREE.CylinderGeometry(r,r,h,18,1,false,-PI/2,PI),0,y,0,0,PI/2,0,k);g(.118,.026,0x3f7a35);g(.110,.028,0xe6efc6);g(.101,.031,0xd8413a);for(const [x,y] of [[-.05,-.03],[0,-.055],[.05,-.03],[-.025,-.072],[.028,-.078]])for(const z of [-.0162,.0162])daj('kolor',new THREE.SphereGeometry(.0062,6,4).scale(.7,1.2,.4),x,y,z,0,0,0,0x241812)};
  function budujKoc(){if(kocG)return;kocG=new THREE.Group();const B=[0xb5483a,0xf0e6d0,0xb5483a,0xe0a83c,0xf0e6d0,0x3f6f7a];kocG.add(plat(KOC.w,KOC.g,30,22,KOC.x,KOC.z,(u,v)=>paski(u,B)));
    recG=new THREE.Group();for(const [i,k] of [[0,[0x2f8f8f,0xf4ecd8]],[1,[0xe0a830,0xf4ecd8]]]){const m=grupa(()=>{for(let j=0;j<3;j++)daj('kolor',X.klocek(.34-.012*j,.032,.24-.01*j,1),0,.02+j*.033,0,0,.03*j,0,k[j&1])});m.position.set(KOC.x+(i?1.28:-1.28),W.ziemia(KOC.x+(i?1.28:-1.28),KOC.z-.78)+.05,KOC.z-.78);recG.add(m)}
    talG=grupa(()=>{daj('gladki',walec(.27,.20,.035,28),0,.02,0,0,0,0,0xe9dcc0)});talG.position.set(KOC.x,W.ziemia(KOC.x,KOC.z+.12)+.05,KOC.z+.12);const w=grupa(kawalek);for(let i=0;i<8;i++){const k=w.clone();const a=i*PI/4;k.position.set(sin(a)*.085,.118,cos(a)*.085);k.rotation.set(-.88,a,0,'YXZ');talG.add(k);kaw.push(k)}
    kocG.add(recG,talG);kocG.visible=false;scena.add(kocG)}
  function budujPar(){if(parG)return;const y0=W.ziemia(PAR.x,PAR.z),scian=[[-PAR.w,PAR.p,PAR.w,PAR.p],[-PAR.w,PAR.p,-PAR.w,-PAR.t],[PAR.w,PAR.p,PAR.w,-PAR.t]],K=[0xf0e6d0,0x3f7fa0];parG=grupa(()=>{const kolki=[[-PAR.w,PAR.p],[0,PAR.p+.02],[PAR.w,PAR.p],[-PAR.w,-PAR.t],[PAR.w,-PAR.t]].map(([a,b])=>{const p=zPar(a,b),y=W.ziemia(p.x,p.z)-y0;kij(a,y-.1,b,a+.01*sin(a*9),y+1.13,b,.017,0x9a7448,'drewno',.013);return y});
      scian.forEach(([a,b,c,d],s)=>{const n=s?7:11;for(let i=0;i<n;i++){const u=(i+.5)/n,x=mix(a,c,u),z=mix(b,d,u),p=zPar(x,z),y=W.ziemia(p.x,p.z)-y0,dl=hypot(c-a,d-b)/n;daj('kolor',X.klocek(dl*1.01,.92,.012,2),x+(s?0:.0),y+.60-.02*sin(PI*u),z+.012*sin(u*9+s),atan2(-(d-b),c-a),0,0,K[i&1])}})});
    parG.position.set(PAR.x,y0,PAR.z);parG.rotation.y=PAR.k;parG.visible=false;scena.add(parG);const s=(a,b,c,d)=>{const p=zPar(a,b),q=zPar(c,d);return{x1:p.x,z1:p.z,x2:q.x,z2:q.z,r:.06}};prz.push(...scian.map(q=>s(...q)))}
  zawczasu('lago',()=>[budujKoc,budujPar]);
  let scianyStoja=false;const scianyOn=on=>{if(on===scianyStoja)return;scianyStoja=on;for(const s of prz){const i=W.sciany.indexOf(s);if(on&&i<0)W.sciany.push(s);else if(!on&&i>=0)W.sciany.splice(i,1)}odswiezSiatke(PAR.x,PAR.z,3)};
  /* ---------- stroje ---------- */
  const PLECAK=q=>{if(!q.moch)return;q.moch.K.visible=q.moch.gr.visible=false};
  const traje=(q,s)=>{if(!q?.b?.traje||q.trajeN===(s?s.join():''))return;q.trajeN=s?s.join():'';s?q.b.traje(...s):q.b.traje(0);if(!s&&q.moch)q.moch.K.visible=q.moch.gr.visible=true};
  const strojGracza=i=>{const w=i===G.nr()?P.wyg:S().osoby[i]?.w,k=STROJE_GRACZY[(+i||0)%STROJE_GRACZY.length];return[w?.ub==='vestido'?2:1,...k]},wStroju=i=>!!S().lagoS?.[i];
  /* futro moknie w wodzie i schnie na słońcu */
  const mokro={};function schnij(kl_,q,woda,dt){const m=mokro[kl_]=woda?1:max(0,(mokro[kl_]||0)-dt/(q.siad||ja.law&&q===G.yo()?55:95));if(q.b?.mokry&&(q.mokB??0)!==(Math.round(m*20)/20)){q.mokB=Math.round(m*20)/20;q.b.mokry(q.mokB)}return m}
  /* ---------- kto dziś może ---------- */
  const sucho=(dz,h)=>{for(let x=h-1;x<=PORA.koniec+.6;x+=.25)if(deszcz(dz,x).pada>0)return false;const d=deszcz(dz,h);return!(d.idzie!=null&&d.idzie<PORA.koniec-h)&&!(d.po!=null&&d.po<2)};
  const wolny=id=>{const q=npc[id];if(!q||q.cel||q.siadQ||q.lodz||q.drzem||G.cel(id)||S().pet?.[id]||G.rozm(id)||G.lekcja(id))return false;const {h,dz}=S();if(zajetyGraniem(id,dz,h,PORA.koniec))return false;for(let x=h;x<min(h+3.2,18.6);x+=.4)if(G.zajety(id,x))return false;return true};
  /* ---------- gospodarz ---------- */
  const mow=(id,l,o={})=>G.powiedz('*',{lago:{co:'mow',id,es:l[0],pl:l[1]||'',...o}}),etap=(f,o={})=>{Object.assign(S().lago,{f,h:+T().toFixed(3)},o);G.rozglos()};
  function odwolaj(){delete S().lago;G.rozglos()}
  function zbierz(id){const l=[],dz=S().dz,kol=(t,n)=>t.map((x,i)=>[x,((dz*7+i*5+t.length)%11)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]).filter(x=>x!==id&&wolny(x)&&odl(npc[x],KOC)<110).slice(0,n);l.push(...kol(PLYWA,2));l.push(...kol(SIEDZI,3-l.length));return l}
  function regula(kto,d){const l=L(),{dz,h}=S();
    if(d.co==='chce'){const id=d.id;if(l||!ZAPR[id]||dz<(S().lagoD??-9)+PORA.co||S().lagoN===dz||h<PORA.od||h>PORA.do||!sucho(dz,h)||!wolny(id)||S().sen||S().busca)return false;S().lago={id,od:kto,z:[],f:'idzie',h:+T().toFixed(3),dz};return true}
    if(d.co==='str'){const s=S().lagoS??={};if(d.v)s[kto]=1;else delete s[kto];return true}
    if(!l)return false;
    if(d.co==='odp'){if(l.f!=='pyta'||kto!==l.od)return false;const id=l.id;
      if(d.v==='no'){S().lagoD=dz;mow(id,[NA_NIE[id]],{kto});etap('nie');return false}
      if(d.v==='brak'){S().lagoN=dz;odwolaj();return false}
      S().lagoD=dz;Object.assign(l,{f:'droga',h:+T().toFixed(3),z:(l.kto||[]).filter(wolny),sa:8});delete l.kto;if(d.v==='si'){const p=osoba(kto),dwoje=p&&G.obecni().some(i=>i!==kto&&osoba(i)&&odl(osoba(i),p)<22);(S().pet??={})[id]={co:'lleva',od:kto,h:l.h,x:KOC.a[0][0],z:KOC.a[0][1],fin:YA[id]};mow(id,[dwoje?NA_DWOJE:NA_TAK[id]],{kto,luby:.6})}else{l.sam=1;mow(id,[NA_LUEGO[id]],{kto})}return true}
    if(d.co==='sandia'){if(!l.koc||!(l.sa>0))return false;l.sa--;return true}
    if(d.co==='chlap'){G.powiedz('*',{lago:{co:'chlap',id:d.id,kto}});return false}
    if(d.co==='carr'){if(!bierze(d.id)||l.f!=='agua')return false;l.carr=1;G.powiedz('*',{lago:{co:'carr',id:d.id,kto}});return true}
    if(d.co==='pa'){l.pa=1;return false}
    return false}
  function host(dt){if((ht+=dt)<.3)return;ht=0;const l=L();if(!l)return;const {dz,h}=S(),o=osoba(l.od),q=npc[l.id],w=T()-l.h,g=G.obecni();if(l.dz!==dz||!q||S().sen){for(const id in st)puść(id);odwolaj();return}
    const ktos=g.map(osoba).filter(Boolean),blisko=ktos.some(p=>nadWoda(p,32)),mokre=G.deszczPora()||deszcz(dz,h).pada>0;
    /* po odmowie stoi jeszcze chwilę, dopowiada zdanie i odchodzi */if(l.f==='nie'){if(w>.045)odwolaj();return}
    if(l.f==='idzie'||l.f==='pyta'){if(!o||w>1.1||mokre||l.f==='idzie'&&(q.iz&&w>.6||odl(q,o)>110)){S().lagoN=dz;return odwolaj()}if(l.f==='idzie'&&!q.iz&&odl(q,o)<2.7&&abs((o.y||0)-q.y)<1.6){etap('pyta',{kto:zbierz(l.id)});G.powiedz(l.od,{lago:{co:'pyta',id:l.id}})}return}
    if(l.f==='koniec'){const s=lista();if(s.every(id=>!st[id])&&w>.05||w>1.6){for(const id of s)if(st[id])puść(id);odwolaj()}return}
    if(mokre){mow(l.id,LLUVIA);usunPet(l);return etap('koniec')}
    if(l.f==='droga'){const p=S().pet?.[l.id];/* kto prowadzi, czeka, ale nie w nieskończoność: potem idzie przodem, a dołączyć można zawsze */if(p&&(l.zo=o&&odl(q,o)<9?0:(l.zo||0)+.3)>30){usunPet(l);l.sam=1;mow(l.id,[NA_LUEGO[l.id]],{kto:l.od});return G.rozglos()}const na=odl(q,{x:KOC.a[0][0],z:KOC.a[0][1]})<1.9;if(na&&!p)return etap('agua',{p:0});if(!p&&!l.sam){l.sam=1;G.rozglos()}if(w>2.2||h>PORA.koniec-1){usunPet(l);etap(st[l.id]||na?'koniec':'koniec')}return}
    if(blisko)l.p=T();const nikogo=T()-(l.p||l.h);
    if(l.f==='agua'){const wW=ktos.some(p=>p.plyn||(p.y??0)<LUSTRO-.5&&jezD(p.x,p.z)<0),plywal=l.byl||=wW?1:0;if(wW)l.wy=0;else l.wy=(l.wy||0)+.3;/* wychodzi się, gdy ktoś z osób grających już popływał i wyszedł, albo gdy minie czas */if(plywal&&l.wy>16&&w>.7&&!Object.values(st).some(q=>q.car)||w>(l.byl?2.4:1.9)||h>PORA.koniec-1.1)etap('koc');return}
    if(l.f==='koc'&&(h>PORA.koniec||nikogo>.45&&w>.5||w>2.6)){mow(l.id,ZBIERAMY);etap('koniec')}}
  const usunPet=l=>{if(S().pet?.[l.id]?.fin===YA[l.id])delete S().pet[l.id]};
  /* ---------- wiadomości ---------- */
  let pyt=null,gad=8,gadN=0,parB=0;const sl={};
  function wiesc(d){const q=npc[d.id],mnie=d.kto===G.nr();if(d.co==='pyta'){pyt={id:d.id,t:0,o:0};return}
    if(!q)return;if(d.co==='mow'){if(d.luby&&mnie){G.lubGo(d.id,d.luby);zapisz()}if(mnie||d.kto===undefined&&odl(q,ja)<30&&!ja.jask||odl(q,ja)<14&&!ja.jask)rzuca(d.id,d.es,d.pl,mnie)}
    else if(d.co==='carr'){const w=st[d.id];if(w?.s==='plywa')w.car={t:0,kto:d.kto}}
    else if(d.co==='chlap'){const w=st[d.id],p=osoba(d.kto);if(!w||!p)return;const k=kat(p,q);G.prysk(p.x+sin(k)*.95,LUSTRO+.06,p.z+cos(k)*.95,X.dotyk?14:22,1.05,sin(k)*2.2,cos(k)*2.2);G.krag(p.x+sin(k)*.6,p.z+cos(k)*.6,1);if(odl(p,ja)<16)graj('plusk',.14,{v:1.1});w.odda={t:0,p:d.kto}}}
  /* zaproszenie: rozmowa otwiera się dopiero, gdy nic innego się nie dzieje */
  function zapytaj(id){const odp=v=>{if(pyt)pyt.odp=1;pyt=null;G.zrob('lago',{co:'odp',v})},Z=(k,f)=>({es:ODP[k][0],pl:ODP[k][1],f,...(k==='luego'?{sn:'potem'}:{})}),pytaj=l=>{const m=[Z('si',()=>odp('si')),Z('luego',()=>odp('luego')),Z('no',()=>odp('no'))];
      G.mow(id,l[0],l[1],m,{slowa:['sí, vamos','vale','claro','me apunto','más tarde','luego voy','hoy no puedo','no, gracias','otro día','no sé nadar','no tengo bañador','quién más viene'],probuj:(t,k)=>{if(!k)return false;const z=t.slice(0,3).map(odpowiedz).find(Boolean);if(!z)return false;G.naGlos(null,t[0],'');if(pyt)pyt.w=1;G.zamknij();if(ODP[z])odp(z);else setTimeout(()=>{if(pyt)pyt.w=0;pytaj(z==='quien'?QUIEN((L()?.kto||[]).map(imie)):DOPYTAL[z])},30);return true}})};
    pytaj(ZAPR[id])}
  function pilnujPytania(dt){if(!pyt)return;const l=L();if(l?.f!=='pyta'||l.od!==G.nr()){if((pyt.t+=dt)>2)pyt=null;return}
    if(!pyt.o){if(G.wolnaOsoba()&&!G.lektor()){pyt.o=1;pyt.t=0;npc[pyt.id].mowi=1.5;zapytaj(pyt.id)}else if((pyt.t+=dt)>22){G.zrob('lago',{co:'odp',v:'brak'});pyt=null}return}
    /* kartka zamknięta bez odpowiedzi znaczy „może później” */if(pyt.w||G.otwarte())pyt.t=0;else if((pyt.t+=dt)>1.6){pyt=null;G.zrob('lago',{co:'odp',v:'luego'})}}
  /* czy ktoś, kto lubi tę osobę, ma teraz powód, żeby przyjść */
  let cicho=0;function zaprosi(dt){if((jt+=dt)<1)return;jt=0;const {dz,h}=S();if(L()||S().busca||S().sen||dz<(S().lagoD??-9)+PORA.co||S().lagoN===dz||h<PORA.od||h>PORA.do){cicho=0;return}if(!G.wolnaOsoba()||G.zajeta()||hypot(ja.x,ja.z)>120){cicho=0;return}if(++cicho<12)return;cicho=0;if(!sucho(dz,h))return;
    const k=PLYWA.filter(id=>npc[id]&&G.poziom(id)>=1&&odl(npc[id],ja)<95).sort((a,b)=>G.poziom(b)-G.poziom(a)||odl(npc[a],ja)-odl(npc[b],ja));if(k.length)G.zrob('lago',{co:'chce',id:k[(dz>>1)%min(2,k.length)]})}
  /* ---------- dokąd idą, zanim zajmie się nimi tyk ---------- */
  const czekam=i=>({x:KOC.a[i%4][0],z:KOC.a[i%4][1]});
  function cel(id){const l=L();if(!l||!bierze(id))return null;const q=npc[id];if(['idzie','pyta','nie'].includes(l.f)){if(id!==l.id)return null;const o=osoba(l.od);return o?{za:()=>osoba(l.od),smialo:1}:null}
    if(st[id])return{x:q.x,z:q.z,k:q.k,dokl:1,smialo:1};if(l.f==='koniec')return null;const c=czekam(lista().indexOf(id));return{...c,k:kat(c,KOC),v:id===l.id?2.4:2,dokl:1,smialo:1}}
  /* ---------- nad wodą: każdy krok jest widoczny ---------- */
  function puść(id){const q=npc[id],w=st[id];delete st[id];if(!q)return;traje(q,null);/* koniec dnia zastał kogoś w wodzie */if(w?.s==='plywa')[q.x,q.z]=WODA[id].brz;if(w?.kes)w.kes.removeFromParent();if(w?.rec)w.rec.removeFromParent();q.siad=false;q.siadQ=null;q.y=W.grunt(q.x,q.z);q.robi=null;if(q.b?.chw)for(const c of q.b.chw)c.w=0;G.stop(q);q.mysl=0}
  const zajPar=id=>Object.keys(st).some(i=>i!==id&&['wchPar','zmiana','zPar'].includes(st[i].s)),DROGA_P=[[-1.55,1.15],[-1.45,-1.15],[0,-1.05],[0,-.02]];
  function nowy(id,s){const q=npc[id];G.stop(q);q.siadQ=null;q.zaj=null;if(q.zajRz){q.b.m.remove(q.zajRz.u.g);q.zajRz=null}return st[id]={s,f:0,t:0,fz:0,v:0,typ:'pion',pl:0,brodzi:0,p:0,kr:0,i:0,mok:0}}
  const na=(w,s)=>{w.s=s;w.f=0;w.i=0;w.raz=0};
  /* cel w wodzie: blisko pływającej osoby grającej, każdy po swojej stronie; bez niej własne kółko */
  function wodny(id,w){const O=WODA[id],f=S().h*80*O.v/max(.5,hypot(O.a,O.b)/1.41),o={x:O.x+cos(f)*O.a,z:O.z+sin(f)*O.b},p=ludzie().filter(p=>(p.plyn||p.y<LUSTRO-.7)&&jezD(p.x,p.z)<-.4).sort((a,b)=>odl(a,O)-odl(b,O))[0];if(!p)return o;const i=lista().indexOf(id),a=f*.35+i*2.1,r=2.5+i*.7,c={x:p.x+sin(a)*r,z:p.z+cos(a)*r};return odl(c,PIEN)>2&&jezD(c.x,c.z)<-1.6&&W.ziemia(c.x,c.z)<LUSTRO-.8?c:o}
  function tyk(id,q,dt){const l=L();let w=st[id];if(!w){if(!l||!bierze(id)||!['agua','koc'].includes(l.f)||q.iz||q.wDomu||q.siad||G.rozm(id))return null;const i=lista().indexOf(id);if(odl(q,czekam(i))>.7)return null;w=nowy(id,id===l.id&&!l.koc?'kladzie':'czeka')}
    const f=l?.f||'koniec',n=imie(id),rozm=G.rozm(id),c=f==='agua'&&plywak(id)?'woda':f==='koniec'?'dom':'koc',mam=!!q.trajeN;w.f+=dt;w.t+=dt;let c_=null,vm=0,po=null;const krok=1.35;
    const idz=(p,v)=>{c_=p;vm=v;return odl(q,p)<.13||w.f>26},siad=()=>{const i=lista().indexOf(id),[a,b,k]=KOC.s[max(0,i)%4];return{...naKocu(a,b),k}};
    if(rozm&&!['siedzi','plywa','zmiana'].includes(w.s)){w.f-=dt;q.robi=null;q.k=obr(q.k,kat(q,ja),1-exp(-dt*5));return{v:0}}
    switch(w.s){
      /* koc i parawan rozkłada osoba, która zaprosiła */
      case'kladzie':{const p=naKocu(0,-KOC.g/2-.42);if(!w.raz){if(idz(p,krok)){w.raz=1;w.f=0}break}q.k=obr(q.k,0,1-exp(-dt*6));q.robi=CZYN.kladzie(n);po=()=>kuca(q,w,gl(0,.5,w.f)*(1-gl(2.4,2.9,w.f)));if(w.f>.9&&!G.gosc()&&!l.koc){l.koc=1;G.rozglos()}if(w.f>3)na(w,'stawia');break}
      case'stawia':{const p=zPar(-1.35,.95);if(!w.raz){if(idz(p,krok)){w.raz=1;w.f=0}break}q.k=obr(q.k,kat(q,PAR),1-exp(-dt*6));q.robi=CZYN.kladzie(n);po=()=>kuca(q,w,.55*gl(0,.4,w.f)*(1-gl(1.9,2.4,w.f)));if(w.f>.7&&!G.gosc()&&!l.par){l.par=1;G.rozglos()}if(w.f>2.5){na(w,'czeka');if(l.od===G.nr()&&!l.sam&&odl(q,ja)<16&&G.wolnaOsoba())rzuca(id,...TOMA,1)}break}
      case'czeka':{q.robi=CZYN.czeka(n);const idzP=plywak(id)&&(c==='woda'&&!mam||c!=='woda'&&mam);if(l?.par&&idzP&&!zajPar(id)){na(w,'wchPar');break}
        if(!l?.par&&mam&&c==='dom'){traje(q,null);break}if(c==='koc'&&!mam&&l?.koc){na(w,'naKoc');break}if(c==='dom'&&!mam){if(l&&id===l.id&&(l.koc||l.par)){if(Object.keys(st).every(i=>i===id||!st[i]))na(w,'zwija');break}puść(id);return null}
        if(!plywak(id)&&c==='woda'&&l.koc){na(w,'naKoc');break}q.k=obr(q.k,kat(q,odl(q,ja)<7?ja:KOC),1-exp(-dt*3));break}
      case'wchPar':{q.robi=null;const [a,b]=DROGA_P[w.i],p=zPar(a,b);if(idz(p,krok)){w.f=0;if(++w.i>=DROGA_P.length)na(w,'zmiana')}break}
      case'zmiana':q.robi=null;q.k=obr(q.k,PAR.k,1-exp(-dt*6));po=()=>{q.b.m.rotation.y+=.16*sin(w.f*7)};if(w.f>1.5&&!w.raz){w.raz=1;traje(q,mam?null:STROJE[id]);if(odl(q,ja)<12)DZ.szum?.()}if(w.f>2.9)na(w,'zPar');break;
      case'zPar':{const k=[2,1,0][w.i],p=zPar(...DROGA_P[k]);if(idz(p,krok)){w.f=0;if(++w.i>2)na(w,mam&&c==='woda'?'doWody':'czeka')}break}
      case'doWody':{const [x,z]=WODA[id].brz;if(c!=='woda'){na(w,'czeka');break}if(idz({x,z},krok))na(w,'plywa');break}
      case'plywa':return woda(id,q,w,dt,c,rozm);
      case'otrzasa':{if(w.f>1.7)na(w,'wyciera');break}
      case'wyciera':{const s=siad(),p={x:s.x-.1,z:KOC.z+KOC.g/2+.55+.25*(lista().indexOf(id)%2)};if(!w.raz){if(idz(p,1.15)){w.raz=1;w.f=0}break}q.robi=CZYN.schnie(n);q.k=obr(q.k,PI,1-exp(-dt*4));if(!w.rec){w.rec=G.recznik.wLapach(STROJE[id].slice(1).map(k=>k??0xf4ecd8));w.rec.scale.setScalar(1/q.s);q.b.m.add(w.rec)}po=()=>{if(w.rec)wycieraj(q,w)};if(w.f>6||c==='woda'||c==='dom'&&G.deszczPora()){w.rec.removeFromParent();w.rec=null;na(w,c==='woda'?'doWody':c==='dom'?'czeka':'naKoc')}break}
      case'naKoc':{const s=siad();if(c==='dom'){na(w,'czeka');break}if(idz(s,1.05)){Object.assign(q,{x:s.x,z:s.z});na(w,'siedzi')}break}
      case'siedzi':return siedzi(id,q,w,dt,c,siad(),rozm);
      case'zwija':{const pk=!!l?.koc,p=pk?naKocu(0,-KOC.g/2-.42):zPar(-1.35,.95);if(!w.raz){if(idz(p,krok)){w.raz=1;w.f=0}break}q.k=obr(q.k,pk?0:kat(q,PAR),1-exp(-dt*6));q.robi=CZYN.zwija(n);po=()=>kuca(q,w,gl(0,.5,w.f)*(1-gl(1.9,2.4,w.f)));if(w.f>.8&&!G.gosc()&&!w.zd){w.zd=1;if(pk)l.koc=0;else l.par=0;G.rozglos()}if(w.f>2.5){w.zd=0;if(pk?l.par:l.koc)na(w,'zwija');else{if(l.od===G.nr()&&odl(q,ja)<14&&G.wolno())rzuca(id,...ADIOS);puść(id);return null}}break}}
    /* zwykły krok po trawie */
    let v=0;if(c_){const a=c_.x-q.x,b=c_.z-q.z,d=hypot(a,b);v=min(vm,d/max(dt,.001));if(d>.001){q.x+=a/d*v*dt;q.z+=b/d*v*dt;if(d>.08)q.k=obr(q.k,atan2(a,b),1-exp(-dt*7))}if(q.robi!==null&&w.s!=='czeka')q.robi=null}
    q.y=mix(q.y,W.grunt(q.x,q.z,q.y+.3),1-exp(-dt*12));q.krok+=v*dt*2.7/q.h;q.ide=mix(q.ide||0,min(1,v/1.2),1-exp(-dt*9));
    w.mok=schnij(id,q,false,dt);if(w.s==='otrzasa')po=()=>{const s=sin(PI*kl(w.f/1.4,0,1));q.b.m.rotation.set(.16*s,q.k+.30*s*sin(w.f*31),.20*s*sin(w.f*31+.9),'YXZ')};
    return{v:q.ide,po:()=>{if(q.jest)po?.()}}}
  /* pochylenie nad ziemią z łapami przed sobą */
  function kuca(q,w,s){const m=q.b.m,C=q.b.chw,h=q.h/q.s;m.rotation.x+=.42*s;m.scale.y*=1-.16*s;if(C)for(const i of [0,1]){C[i].p.set((i?-1:1)*(.17+.05*sin(w.t*3+i))*h,mix(.45,.16,s)*h,.40*h);C[i].w=max(C[i].w,s)}}
  function wycieraj(q,w){const m=w.rec,C=q.b.chw,h=q.h/q.s,c=(w.f/3.1)%1,g=gl(.42,.55,c)*(1-gl(.9,1,c)),s=sin(w.f*8);m.position.set(.05*s*h,h*mix(.50,.80,g)+.03*sin(w.f*4),h*mix(.27,.22,g));m.rotation.set(-.3*g,0,.16*s);if(C)for(const i of [0,1]){C[i].p.set((i?-1:1)*.14*h+m.position.x,m.position.y-.02,m.position.z);C[i].w=1}}
  /* ---------- w wodzie ---------- */
  const r=X.rng(8821);
  function woda(id,q,w,dt,c,rozm){const O=WODA[id],dno=W.ziemia(q.x,q.z),g=LUSTRO-dno,bl=odl(q,ja);let p,vm;
    if(w.car){const k=w.car;k.t+=dt;if(k.t<2.6){p=null;vm=0}else{p=META;vm=k.t<3.4?1:1.72;const mnie=k.kto===G.nr();if(mnie&&!k.w&&ja.plyn&&ja.z>META.z-1.6)k.w='ty';if(q.z>META.z-1.2&&!k.w)k.w='ja';if(k.w&&!k.po&&mnie&&(k.w==='ty'||ja.z>META.z-3||k.t>30)){k.po=1;if(G.wolno())rzuca(id,...(k.w==='ty'?PO_WYSCIGU.ty:ja.z>META.z-9?PO_WYSCIGU.ja:PO_WYSCIGU.sam),1);if(k.w==='ty'){G.lubGo(id,.3);zapisz()}}if(k.t>36||k.w&&k.t>24||c!=='woda')w.car=null}}
    if(!w.car){if(c!=='woda'){p={x:O.brz[0],z:O.brz[1]};vm=w.pl>.6?1.05:.72;if(odl(q,p)<.2||w.f>80&&(w.f=0,1)){na(w,'otrzasa');q.y=W.grunt(q.x,q.z);if(bl<14)graj('chlup',.12);return{v:0}}}else{w.f=0;p=wodny(id,w);const d=odl(q,p);vm=w.pl>.6?min(1.55,O.v*.7+d*.55):.66}}
    if(w.nurt>0)w.nurt-=dt;if(rozm||w.nurt>0)p=null;
    let v=0;if(p){const a=p.x-q.x,b=p.z-q.z,d=hypot(a,b);v=min(vm,d/max(dt,.001));if(d<.12&&!w.car)v=0;if(d>.001&&v){q.x+=a/d*v*dt;q.z+=b/d*v*dt;w.kier=atan2(a,b)}}
    /* nikt nie wpływa na nikogo ani na pień z liną */for(const o of [ja,{...PIEN,y:q.y},...Object.values(osoby),...Object.keys(st).filter(i=>i!==id).map(i=>npc[i])]){const d=odl(q,o);if(d<.95&&d>.01&&abs((o.y||0)-q.y)<1.4){q.x+=(q.x-o.x)/d*(.95-d)*min(1,dt*3);q.z+=(q.z-o.z)/d*(.95-d)*min(1,dt*3)}}
    w.v=mix(w.v,v,1-exp(-dt*3));w.pl=gl(.50,.66,g/q.h);w.brodzi=gl(.10,.34,g/q.h)*(1-w.pl);q.y=max(dno,LUSTRO-.60*q.h);w.nur=w.nurt>0?-.34*gl(0,.5,3.4-w.nurt)*gl(0,.5,w.nurt):0;
    const sam=c==='woda'&&!rozm&&!w.car;w.typ=w.car&&w.car.t>2.6?'kraul':w.nurt>0?'zabka':w.odda?'chlapie':w.v>.3&&w.pl>.5?(O.typ==='kraul'&&sam&&w.v>.6?'kraul':'zabka'):sam&&O.typ==='grzbiet'&&!w.car?'grzbiet':'pion';
    let kc=q.k;if(w.odda){const p2=osoba(w.odda.p);if(p2)kc=kat(q,p2)}else if(rozm)kc=kat(q,ja);else if(w.typ==='grzbiet')kc=q.k+dt*.05;else if(w.kier!==undefined&&w.v>.12)kc=w.kier;else if(bl<7)kc=kat(q,ja);q.k=obr(q.k,kc,1-exp(-dt*(w.pl>.5?2.4:4)));
    w.fz=(w.fz+dt*(w.typ==='kraul'?.80:w.typ==='zabka'?.46+.20*w.v:.5))%1;
    if((w.kr-=dt*(w.pl>.4?.55+w.v*1.1:w.brodzi*w.v*2.2))<=0&&g>.08&&q.jest){w.kr=1;G.krag(q.x+(r()-.5)*.1,q.z+(r()-.5)*.1,1);if(w.pl<.5&&w.v>.2&&bl<16)graj('chlup',.10*max(0,1-bl/16))}
    const fl=w.fz*2|0;if(fl!==w.fl){w.fl=fl;if(w.typ==='kraul'&&bl<45){const s=fl?-1:1;G.prysk(q.x+sin(q.k)*.75+cos(q.k)*s*.3,LUSTRO+.05,q.z+cos(q.k)*.75-sin(q.k)*s*.3,5,.7);if(bl<16)graj('chlup',.11*(1-bl/16),{v:.9})}}
    /* oddaje chlapnięcie */if(w.odda){const o=w.odda,p2=osoba(o.p);o.t+=dt;if(o.t>.7&&!o.z&&p2){o.z=1;const k=kat(q,p2);G.prysk(q.x+sin(k)*.5,LUSTRO+.10,q.z+cos(k)*.5,X.dotyk?14:22,1.1,sin(k)*2,cos(k)*2);G.krag(q.x+sin(k)*.6,q.z+cos(k)*.6,1);if(bl<16)graj('plusk',.13,{v:1.2});if(o.p===G.nr()&&G.wolno())rzuca(id,...los(CHLAP,1+(sl.n=(sl.n||0)+1)%2),1)}if(o.t>2.2)w.odda=null}
    q.robi=w.nurt>0?CZYN.nurkuje(imie(id)):w.car?CZYN.sciga(imie(id)):CZYN.plywa(imie(id));w.oczy=bl<8?[kl(atan2(sin(kat(q,ja)-q.k),cos(kat(q,ja)-q.k)),-1.1,1.1),.05]:[.35*sin(t0*.23+(q.f||0)*3),.04];
    schnij(id,q,g>.4,dt);const zyw=w.pl<.5?min(1,w.v/.7):0;q.krok+=w.v*dt*2.4;q.ide=zyw;w.t=t0;w.mokro=g>.05;return{v:zyw,po:()=>{if(q.jest)ulozPlywaka(q,w,dt)}}}
  /* ---------- na kocu ---------- */
  const DUP=q=>-.155*q.h;
  function siedzi(id,q,w,dt,c,s,rozm){if(c!=='koc'&&!(c==='woda'&&!plywak(id))){if(w.kes){w.kes.removeFromParent();w.kes=null}q.siad=false;q.y=W.grunt(q.x,q.z);na(w,c==='woda'?'doWody':'czeka');q.robi=null;if(c==='woda'&&!q.trajeN)na(w,'czeka');return{v:0}}
    const e=1-exp(-dt*5),y=W.ziemia(s.x,s.z)+.05+DUP(q);q.siad=true;q.x=mix(q.x,s.x,e);q.z=mix(q.z,s.z,e);q.y=mix(q.y,y,e);q.ide=0;q.k=obr(q.k,rozm?kat(q,ja):s.k,1-exp(-dt*4));schnij(id,q,false,dt);
    /* co jakiś czas kęs arbuza */const cy=(w.t+lista().indexOf(id)*3.1)%19,je=L()?.koc&&cy<10.5&&!rozm;if(je&&!w.kes&&q.jest){w.kes=grupa(kawalek);w.kes.scale.setScalar(1/q.s);q.b.m.add(w.kes)}if(w.kes)w.kes.visible=!!je;q.robi=je?CZYN.je(imie(id)):CZYN.siedzi(imie(id));
    return{v:0,po:()=>{if(!q.jest)return;const C=q.b.chw,h=q.h/q.s;if(je&&w.kes&&C){const k=cy%3.5,g=gl(.4,1.1,k)*(1-gl(1.9,2.6,k)),x=-.06*h,y=mix(.36,.585,g)*h,z=mix(.33,.345,g)*h;w.kes.position.set(x,y,z);w.kes.rotation.set(-.25+.55*g,0,0);C[1].p.set(x-.085,y-.02,z);C[1].w=max(C[1].w,1);C[0].p.set(x+.085,y-.02,z);C[0].w=max(C[0].w,1)}
      if(q.b.spojrz){const d=odl(q,ja);q.b.spojrz(d<7?kl(atan2(sin(kat(q,ja)-q.k),cos(kat(q,ja)-q.k)),-1.1,1.1):.4*sin(t0*.3+q.f),d<7?.03:.02,1)}}}}
  /* ---------- co mówią: każdy słyszy to, co jest blisko niego ---------- */
  function gadanie(dt){const l=L();if(!l||(gad-=dt)>0||ja.jask||!G.wolno())return;gad=1.5;const {f}=l;if(f==='droga'){const q=npc[l.id];if(l.sam||l.od!==G.nr()||odl(q,ja)>9||!q.tr||G.rozm(l.id))return;const n=l.dr||0,z=DROGA[l.id];if(gadN<z.length){rzuca(l.id,...z[(gadN+++S().dz)%z.length]);gad=11}return}
    if(!nadWoda(ja,34))return;const obok=lista().filter(id=>st[id]&&odl(npc[id],ja)<10&&!G.rozm(id)).sort((a,b)=>odl(npc[a],ja)-odl(npc[b],ja)),id=los(obok,obok.length>1?(sl.kol=(sl.kol||0)+1):0);if(!id)return;const w=st[id];
    if(w.s==='plywa'&&f==='agua'){if(ja.plyn&&!sl.we){sl.we=1;rzuca(id,...los(WCHODZISZ,S().dz));poznaj('fría','zimna',null,true);gad=9;return}
      if(ja.plyn&&!sl.ca&&sl.ile>=2&&!w.car&&odl(npc[id],ja)<6&&ja.z<84&&id!=='ines'){sl.ca=1;poznaj('la carrera','wyścig',null,true);G.zrob('lago',{co:'carr',id});rzuca(id,...WYSCIG,1);gad=34;return}
      if(ja.plyn&&!sl.nu&&sl.ile>=1&&(id==='pedro'||id==='maria')){sl.nu=1;rzuca(id,...NUREK[0]);poznaj('bucear','nurkować',null,true);setTimeout(()=>{const v=st[id];if(v?.s==='plywa'&&!v.car&&!v.odda){v.nurt=3.4;setTimeout(()=>{if(st[id]?.s==='plywa'&&G.wolno()&&odl(npc[id],ja)<14)rzuca(id,...NUREK[1])},4600)}},2600);gad=17;return}
      if(ja.plyn&&(sl.ile||0)%3===2&&!w.car){w.odda={t:0,p:G.nr()};poznaj('salpicar','chlapać, pryskać',null,true);sl.ile++;gad=15;return}
      const z=Z_WODY[id];rzuca(id,...z[(sl[id]=(sl[id]??-1)+1)%z.length]);sl.ile=(sl.ile||0)+1;if(sl.ile===2)poznaj('hondo','głęboki',null,true);gad=14+r()*6;return}
    if(w.s==='siedzi'){const z=NA_KOCU[id],i=sl['k'+id]=(sl['k'+id]??-1)+1;if(!z||i>=z.length){gad=3;return}rzuca(id,...z[i]);gad=15+r()*9;return}
    if(w.s==='plywa'&&f==='koc'&&!sl.wy){sl.wy=1;rzuca(id,...los(WYCHODZI,S().dz));gad=10}}
  /* ---------- co klatkę ---------- */
  let bylL=null,bylF='',kU=0,pU=0;
  function tykSam(dt){t0+=dt;const l=L(),f=l?.f||'';if(f!==bylF){if(!l||f==='idzie'){gadN=0;for(const k in sl)delete sl[k]}if(f==='droga')gad=7;if(f==='agua')gad=5;if(f==='koc')gad=6;bylF=f}
    if(!l)for(const id in st)puść(id);pilnujPytania(dt);zaprosi(dt);gadanie(dt);
    /* koc rozwija się od strony stoku, parawan od lewego kołka */
    kU=kl(kU+(l?.koc?1:-1)*dt/1.1,0,1);pU=kl(pU+(l?.par?1:-1)*dt/.9,0,1);const wid=!ja.jask&&nadWoda(ja,120);if(kU>0)budujKoc();if(pU>0)budujPar();if(kocG){const u=gl(0,1,kU);kocG.visible=kU>0&&wid;/* trawa i szuwary kładą się pod kocem */X.KOC_U.value.set(KOC.x,KOC.z-KOC.g/2*(1-u),KOC.w/2+.10,kU>0?(KOC.g/2)*u+.10:0);const m=kocG.children[0];m.scale.z=max(.03,u);m.position.z=KOC.z-KOC.g/2*(1-u);talG.visible=recG.visible=kU>.98;if(l?.koc)kaw.forEach((k,i)=>k.visible=i<(l.sa??8))}
    if(parG){parG.visible=pU>0&&wid;const u=max(.04,gl(0,1,pU));parG.scale.set(u,1,1);parG.position.set(PAR.x-cos(PAR.k)*PAR.w*(1-u),parG.position.y,PAR.z+sin(PAR.k)*PAR.w*(1-u))}scianyOn(pU>.9);
    /* osoby grające: strój, mokre futro, plecak zostaje przy kocu; ubranie wraca samo po odejściu od wody */
    const nr=G.nr(),y=G.yo();if(y){const s=wStroju(nr);traje(y,s?strojGracza(nr):null);if(s)PLECAK(y);const m=schnij('ja',y,!!ja.plyn,dt);if(ja.plyn&&!sl.mo){sl.mo=1;poznaj('mojado','mokry',null,true)}if(s&&jezD(ja.x,ja.z)>17&&!ja.plyn&&!sl.zd){sl.zd=1;G.zrob('lago',{co:'str',v:0});setTimeout(()=>sl.zd=0,3000)}}
    for(const i in osoby){const q=osoby[i],s=wStroju(i);traje(q,s?strojGracza(i):null);if(s)PLECAK(q);schnij('o'+i,q,q.y<LUSTRO-.7&&jezD(q.x,q.z)<0,dt)}
    /* kto odchodzi wcześniej, temu machają */if(l&&l.f==='koc'&&!sl.pa&&sl.byl&&!nadWoda(ja,24)&&nadWoda(ja,40)&&G.wolno()){sl.pa=1;const id=lista().find(i=>st[i]?.s==='siedzi');if(id)rzuca(id,...PA)}if(l&&l.f==='koc'&&nadWoda(ja,12))sl.byl=1}
  function ustaw(){const l=L();if(!G.gosc()&&l&&(!['agua','koc'].includes(l.f)||l.dz!==S().dz)){delete S().lago}const m=L();if(!m||!['agua','koc'].includes(m.f))return;budujKoc();budujPar();kU=pU=1;if(!G.gosc()){m.koc=m.par=1;m.p=T()}
    for(const id of lista()){const q=npc[id];if(!q)continue;G.stop(q);q.iz=null;q.wDomu=false;q.cel=null;q.jest=true;const s=KOC.s[lista().indexOf(id)%4],w=nowy(id,'czeka');if(plywak(id)&&m.f==='agua'){const c=WODA[id];traje(q,STROJE[id]);Object.assign(q,{x:c.x,z:c.z});w.s='plywa';w.pl=1}else{if(plywak(id))traje(q,STROJE[id]);Object.assign(q,naKocu(s[0],s[1]),{k:s[2]});w.s='siedzi'}q.y=W.ziemia(q.x,q.z)}}
  /* ---------- co można zrobić ---------- */
  const zmien=v=>G.wCiemno(()=>{G.zrob('lago',{co:'str',v});DZ.szum?.();if(v)poznaj('el bañador','strój kąpielowy',null,true)});
  function oferty(daje,patrzy,of,wn){const l=L();if(wn||!nadWoda(ja,40))return;const nr=G.nr(),s=wStroju(nr);
    if(l?.par&&pU>.9){const p=zPar(0,PAR.p*.5),y=W.ziemia(p.x,p.z);if(odl(p,ja)<4.5&&!ja.plyn)daje(patrzy(p.x,y+.62,p.z,4.2,.75,[.55,.45,.45]),()=>s?of('la ropa','ubranie','Vístete',()=>zmien(0)):of('el bañador','strój kąpielowy','Póntelo',()=>zmien(1)))}
    if(l?.koc&&kU>.98&&!ja.plyn&&odl(KOC,ja)<4.4){const y=W.ziemia(KOC.x,KOC.z)+.05;
      if(l.sa>0)daje(patrzy(KOC.x,y+.08,KOC.z+.12,3.2,.26,[.24,.14,.24])*1.05,()=>of('la sandía','arbuz','Toma un trozo',()=>{G.zrob('lago',{co:'sandia'});DZ.wez();graj('szelest',.05);poznaj('la sandía','arbuz',null,true);sl.sa=(sl.sa||0)+1;doSiebie(los(JA.sandia,sl.sa-1));if(sl.sa===2)poznaj('la pepita','pestka',null,true);if(sl.sa===1)poznaj('el trozo','kawałek',null,true)}));
      if((mokro.ja||0)>.25)for(const e of [-1,1])daje(patrzy(KOC.x+e*1.28,y+.07,KOC.z-.78,2.8,.24,[.2,.12,.16])*1.03,()=>of('la toalla','ręcznik','Sécate',()=>{mokro.ja=.2;DZ.szum?.();poznaj('secarse','wycierać się; schnąć',null,true);poznaj('la toalla','ręcznik',null,true);doSiebie(JA.seco)}));
      if(!ja.law&&!G.zajeta())for(const [a,b,k] of KOC.gr){const p=naKocu(a,b);if(ludzie().some(o=>o!==ja&&odl(o,p)<.5))continue;daje(patrzy(p.x,y+.08,p.z,2.6,.42,[.4,.12,.32])*.95,()=>of('la manta','koc','Siéntate',()=>{ja.law={x:p.x,z:p.z,y:W.ziemia(p.x,p.z)+.02,k,wyj:naKocu(a*1.75,b+.25),t:0,k0:ja.k,oc:.80};ja.idzie=null;poznaj('tomar el sol','opalać się, wygrzewać się na słońcu',null,true);if((mokro.ja||0)>.3)doSiebie(JA.mokro)}))}}
    if(ja.plyn&&l?.f==='agua')for(const id of lista()){const q=npc[id],w=st[id];if(w?.s!=='plywa'||w.odda||w.car||w.nurt>0)continue;const d=odl(q,ja);if(d>3.4||d<.6)continue;const k=kat(ja,q),u=min(.9,d*.45);daje(patrzy(ja.x+sin(k)*u,LUSTRO+.02,ja.z+cos(k)*u,2,.34)*.98,()=>of('el agua','woda','Salpica',()=>{poznaj('salpicar','chlapać, pryskać',null,true);G.zrob('lago',{co:'chlap',id})}))}}
  function opcje(id){const l=L(),o=[];if(!l||!bierze(id)||['idzie','pyta','nie'].includes(l.f))return o;const w=st[id],m=(k,f)=>({es:PYT[k].q[0],pl:PYT[k].q[1],f:f||(()=>G.mow(id,...PYT[k].o,null))});if(nadWoda(ja,40)){o.push(m('fria'),m('hondo',()=>{poznaj('hondo','głęboki',null,true);G.mow(id,...PYT.hondo.o,null)}));if(w?.s==='plywa'&&ja.plyn&&!w.car&&l.f==='agua')o.push(m('carrera',()=>{G.zamknij();G.zrob('lago',{co:'carr',id});rzuca(id,...WYSCIG,1)}));if(l.f!=='koniec')o.push(m('vuelvo',()=>{G.zamknij();rzuca(id,...PYT.vuelvo.o,1)}))}return o}
  function cele(){const l=L(),o=[];if(!l||!nadWoda(ja,60))return o;const e=(es,pl,x,y,z,r,q)=>o.push({es,pl,p:V(x,y,z),r,dal:30,...q}),y=W.ziemia(KOC.x,KOC.z);if(kU>.98){e('la manta','koc',KOC.x-.6,y+.05,KOC.z+.7,.5);if(l.sa>0)e('la sandía','arbuz',KOC.x,y+.13,KOC.z+.12,.22);e('la toalla','ręcznik',KOC.x+1.28,y+.1,KOC.z-.78,.18)}if(pU>.98)e('el cortavientos','parawan',PAR.x+sin(PAR.k)*PAR.p,W.ziemia(PAR.x,PAR.z)+.65,PAR.z+cos(PAR.k)*PAR.p,.6);
    for(const id in st)if(npc[id].trajeN&&npc[id].jest&&st[id].pl<.4)e('el bañador','strój kąpielowy',npc[id].x,npc[id].y+.32*npc[id].h,npc[id].z,.2,{zyje:1,dal:14});return o}
  return{regula,host,wiesc,cel,tyk,tykSam,ustaw,oferty,opcje,cele,odeszla(i){const l=L();if(l&&l.od===i&&['idzie','pyta'].includes(l.f))odwolaj();if(S().lagoS)delete S().lagoS[i]},wWodzie:id=>st[id]?.s==='plywa',nadWoda:id=>!!st[id],trwa:id=>!!st[id]||bierze(id),stan:()=>({l:L(),st,mokro,pyt,kU,pU,sl}),odpowiedz}}
export {SLOWA_LAGO} from './lago-dane.js';
