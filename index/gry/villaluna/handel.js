/* Handel: ceny zależą od tego, czy sprzedawca lubi daną osobę, a każdy sprzedawca ma tylko tyle monet, ile utargował.
   Kasa (S.kasa) jest wspólna i liczy ją gospodarz. Rośnie od tego, co kupią osoby grające i sąsiedzi (spotkania z charla.js),
   a rzeczy odkupione od nas Lola sprzedaje dalej sąsiadom. Ceny każda osoba widzi po swojemu. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {RZECZY,PLONY} from './dane.js';
import {MOWI,PUSTO} from './handel-dane.js';
import {cenaPerly,nazwaPerly,dobra} from './perlas.js';
import {stworzKoszyk} from './cesta.js';
import {stworzBascule} from './bascula.js';
const {THREE,daj,grupa,walec,klocek,macierz,w,scena}=X,{max,min,round,floor,sin,cos}=Math;
const START={kram:90,paco:45,pedro:60,ines:30,mar:50,maria:25};
/* kieszenie pozostałych: oni tylko kupują albo sprzedają sąsiadom */
const KIESZEN={rosa:26,luis:20,luz:24,duende:9,ladron:11,benito:42,carmen:18,nico:3,trini:3,salva:24,nuria:18,quique:3,remedios:14};
/* Skąd kto ma pieniądze (życzenie OP: każdy zarabia naprawdę i widać, na czym):
   Marina – ryby, przewóz (za każdą rzecz z barki), pensja za latarnię w kopercie; Pedro, María, Paco – sprzedaż u siebie i towar wysłany barką, za który
   Marina oddaje pieniądze przy stole z rybami (pesca.js); Luis i Inés – pensje z lądu (charla.js, 'sueldo:ines+luis'); Zorro – targ płaci mu za nakręcanie
   zegara; Duende – grzyby dla Loli; Luz – świece; Rosa – szycie i naprawianie ubrań na maszynie (costura.js), do tego jajka i miód dla Loli; Benito – mąka; Carmen i dzieci – z młyna; Remedios – łatanie sieci Mariny.
   Bez sceny zostaje tylko mąka, którą odbiera auto za mostem. Pieniądze odpływają: za towar z barki płaci się na ląd. */
const ZE_SWIATA={benito:5,/* robótki wysłane barką */nuria:4},OD_MAMY={carmen:6,nico:1,trini:1};
/* stałe rachunki między sąsiadami: [dzień, godzina, kto płaci, komu, ile]; za mąkę z wozu, drewno z wózka, wełnę i jajka */
const RACHUNKI=[[d=>d%2===0,11.1,'paco','benito',7],[d=>d%4===3,11.6,'paco','pedro',5],[d=>d%5===4,12.6,'luis','pedro',4],/* mleko, ser, miód, jajka */[d=>d%2===1,8.3,'paco','maria',4],[d=>d%3===1,9.2,'kram','maria',5],[d=>d%3===2,15.2,'kram','rosa',6],[d=>d%4===2,15.4,'kram','pedro',3],[d=>d%2===0,15.6,'benito','maria',2],/* codzienny chleb, świece na stragan, naprawy w młynie */[()=>true,9.4,'kram','paco',3],[()=>true,9.7,'mar','paco',2],[()=>true,16.6,'mar','kram',2],[()=>true,8.8,'benito','paco',2],[d=>d%2===1,16.2,'kram','luz',5],[d=>d%3===0,14.6,'benito','pedro',4],/* z szycia ciocia płaci dalej: Loli za nici, guziki i płótno, Luz za świece do szycia wieczorem, Zorrowi za naostrzenie nożyczek */[d=>d%3===0,10.9,'rosa','kram',4],[d=>d%4===1,17.9,'rosa','luz',3],[d=>d%6===0,10.4,'rosa','ladron',4],/* dom nr 10: chleb i mleko, a na remont wapno i drewno; z zarobku w młynie Salvador dokłada się do zakupów */[d=>d%2===0,9.1,'nuria','paco',2],[d=>d%2===1,8.6,'nuria','maria',2],[d=>d%6===1,14.2,'salva','pedro',2],[d=>d%6===0,8.4,'salva','nuria',3],[d=>d%6===2,16.9,'nuria','quique',1],[d=>d%12===3,17.4,'quique','kram',1],/* Remedios łata Marinie sieci, a zakupy przynosi jej córka */[d=>d%3===1,10.8,'mar','remedios',4],[d=>d%6===1||d%6===5,9.75,'remedios','paco',2],[d=>d%6===2||d%6===5,18.9,'remedios','kram',2]];
/* Lola bierze wszystko, a piekarz, stolarz i rybaczka to, czego potrzebują do pracy: i płacą za to trochę lepiej */
const BIERZE={maria:[],paco:['harina','trigo','huevo','miel'],pedro:['madera','hierro','cobre'],mar:['ostra','almeja','mejillon','cangrejo','sardina','dorada','trucha','pulpo']},LEPIEJ=1.15;
const DROZEJ=[1.4,1.2,1,.9,.8],SKUP=[.65,.82,1,1.1,1.2];
/* s: sympatia −2…2; kupujemy: ile zapłacimy, sprzedajemy: ile dostaniemy */
export const cenaDla=(c,s)=>s<0?max(c-s,round(c*DROZEJ[s+2])):s>0?max(1,min(c-(c>1?1:0),round(c*DROZEJ[s+2]))):c;
export const skupDla=(c,s)=>s<0?max(1,min(c-1,round(c*SKUP[s+2]))):s>0?max(c+1,round(c*SKUP[s+2])):c;
export function stworzHandel(G){
  const {P,el,esT,esB,gzik,wiersz,arkusz,DZ,poznaj,zapisz,corro,LUDZIE,zrob,powiedz}=G,S=()=>G.S();let otw=null,widac=-1,kupka=null;
  const kasa=()=>S().kasa??={...START},ma=id=>kasa()[id]??START[id]??KIESZEN[id]??0,st=id=>corro.poziom(id);
  const wartosc=(id,i,s)=>skupDla(round(RZECZY[i][3]*(BIERZE[id]?LEPIEJ:/* towar tygodnia z gazety (gaceta.js) */id==='kram'?G.drozej(i):1)),s),chce=id=>i=>P.plecak[i]>0&&i!=='vela'&&i!=='periodico'&&(!BIERZE[id]||BIERZE[id].includes(i));
  const zamknij=()=>{otw=null;G.$('arkusz').hidden=true};
  function tablica(id,tytul){const t=el('div','tablica'),h=el('h2','',tytul),s=st(id),m=MOWI[id][s<0?0:s>0?2:1],p=el('p');h.lang='es';p.append(esB(m[0]));t.append(h,p,el('p','',`Tienes ${P.monety} monedas. ${LUDZIE[id].i} tiene ${ma(id)}.`));return t}
  function pokaz(t,id,co){const r=el('div','rzad');r.append(gzik('Adiós',zamknij,'wazny'));t.append(r);const y=otw?.id===id&&G.$('arkusz').querySelector('.tablica');otw={id,co};arkusz(t);if(y)t.scrollTop=y.scrollTop}
  const zaPerle=(id,p,s)=>skupDla(cenaPerly(p),s);
  function sprzedaz(t,id){const u=el('ul'),s=st(id);let brak=false;for(const i of Object.keys(P.plecak).filter(chce(id))){if(!RZECZY[i])continue;
    /* każda perła osobno, bo każda jest inna; od najdroższej */
    if(i==='perla'){for(const p of [...G.perly()].sort((a,b)=>cenaPerly(b)-cenaPerly(a))){const c=zaPerle(id,p,s),ok=ma(id)>=c;brak||=!ok;u.append(wiersz(RZECZY.perla[2],nazwaPerly(p),'',c,'Vender',()=>{const l=G.perly(),j=l.indexOf(p);if(j<0)return;l.splice(j,1);P.plecak.perla--;zrob('handel',{s:id,i,p});odswiez()},ok))}continue}
const [es,,e]=RZECZY[i],c=wartosc(id,i,s),ok=ma(id)>=c;brak||=!ok;
      u.append(wiersz(e,es,`×${P.plecak[i]}`,c,'Vender',()=>{if(!(P.plecak[i]>0))return;P.plecak[i]--;zrob('handel',{s:id,i});odswiez()},ok))}
    t.append(el('h3','',`${LUDZIE[id].i} compra`));if(brak){const p=el('p');p.append(esB(PUSTO[0]));t.append(p)}if(!u.children.length)u.append(el('p','','La mochila está vacía. Cosecha, pesca, pica y corta.'));t.append(u)}
  /* płaci osoba grająca, a sprzedawcy przybywa w kasie */
  const place=(id,c)=>{P.monety-=c;zrob('handel',{s:id,za:c});DZ.moneta()};
  function targ(){const t=tablica('kram','El mercado'),s=st('kram');sprzedaz(t,'kram');t.append(el('h3','','Semillas'));const n=el('ul');
    for(const i in PLONY){const [es,pl,e]=RZECZY[i],c=cenaDla(PLONY[i],s);n.append(wiersz(e,es,P.nasiona[i]?` (tienes ${P.nasiona[i]})`:'',c,'Comprar',()=>{if(P.monety<c)return;place('kram',c);P.nasiona[i]=(P.nasiona[i]||0)+1;G.nasiono(i);poznaj(es,pl,null,true);DZ.wez();zapisz();odswiez()},P.monety>=c))}t.append(n);pokaz(t,'kram',targ)}
  function katalog(){const t=tablica('pedro','Muebles de Pedro'),s=st('pedro');t.append(el('p','','Los muebles se ponen en una casa con paredes.'));const u=el('ul');
    for(const n in W.MEBLE){const [es,pl,b]=W.MEBLE[n],c=cenaDla(b,s);u.append(wiersz('🪑',es,P.meble[n]>0?` (tienes ${P.meble[n]})`:'',c,'Comprar',()=>{if(P.monety<c)return;place('pedro',c);P.meble[n]=(P.meble[n]||0)+1;poznaj(es,pl,null,true);DZ.wez();zapisz();otw=null;G.wezMebel(n)},P.monety>=c))}t.append(u);pokaz(t,'pedro',katalog)}
  const skup=id=>{const t=tablica(id,{paco:'La panadería',pedro:'El taller',mar:'Pescado y marisco'}[id]);sprzedaz(t,id);pokaz(t,id,()=>skup(id))};
  function odswiez(){if(!otw)return;if(G.$('arkusz').hidden||!G.$('arkusz').querySelector('.tablica')){otw=null;return}otw.co()}
  /* rzeczy odkupione od nas trafiają na stragan i stamtąd do sąsiadów */
  const zUtargu=(id,m)=>{const k=kasa(),T=S().towar??=[];k[id]=ma(id)+m;if(id==='kram')for(const i of T.splice(0,2))k[id]+=round((+i||RZECZY[i][3])*1.25)};
  const wplyw=(id,m)=>{kasa()[id]=ma(id)+m};
  const przelew=(od,do_,n)=>{const m=min(n,ma(od));if(m>0){kasa()[od]=ma(od)-m;kasa()[do_]=ma(do_)+m}return m};
  /* skrzynka na monety przy straganie: widać, czy Lola ma z czego wydać */
  function skrzynka(){const K={x:-6.6,z:9.6,k:2.5},y=W.ziemia(K.x,K.z);scena.add(grupa(()=>w(macierz(K.x,y,K.z,K.k),()=>w(macierz(...G.gdzieKasa),()=>{for(const e of[-1,1]){daj('drewno',klocek(.30,.075,.014),0,.045,e*.093,0,0,0,0x8a5c34);daj('drewno',klocek(.014,.075,.172),e*.143,.045,0,0,0,0,0x8a5c34)}daj('drewno',klocek(.29,.012,.19),0,.010,0,0,0,0,0x7a5030)}))));
    const N=48;kupka=new THREE.InstancedMesh(new THREE.CylinderGeometry(.0135,.0135,.0032,14),new THREE.MeshStandardMaterial({color:0xc9a24a,metalness:.75,roughness:.38}),N);const M=macierz(K.x,y,K.z,K.k).multiply(macierz(...G.gdzieKasa));
    for(let i=0;i<N;i++){const a=i*2.399,r=.013*Math.sqrt(i%16+.4),q=floor(i/16);kupka.setMatrixAt(i,M.clone().multiply(macierz(sin(a)*r*2.3,.020+q*.0052+(i%3)*.0016,cos(a)*r*1.35,a,.10*sin(i*5),.10*cos(i*3))))}kupka.castShadow=kupka.receiveShadow=true;kupka.frustumCulled=false;scena.add(kupka)}
  const kosz=stworzKoszyk({...G,S,place}),bascula=stworzBascule(G);
  return{targ,katalog,ma,kosz,bascula,place,przelew,/* pieniądze spoza wsi albo od osoby grającej */wplyw,/* ile ma zwykle; ile wyjmuje z kieszeni, gdy kupuje coś od nas */zwykle:id=>START[id]??KIESZEN[id],zKasy(id,m){kasa()[id]=max(0,ma(id)-m)},
    opcje(id){const o=[];if(id==='kram'&&kosz.mam())o.push({es:'Quiero pagar.',pl:'Chcę zapłacić.',f:kosz.plac});if(id==='kram')o.push({es:'Quiero comprar y vender.',pl:'Chcę kupić i sprzedać.',f:targ});if(id==='pedro')o.push({es:'¿Puedo ver los muebles?',pl:'Mogę zobaczyć meble?',f:katalog});
      if(BIERZE[id]&&Object.keys(P.plecak).some(chce(id)))o.push(id==='paco'?{es:'¿Necesitas algo para el horno?',pl:'Potrzebujesz czegoś do pieca?',f:()=>skup(id)}:id==='mar'?{es:'Traigo pescado y marisco.',pl:'Mam ryby i owoce morza.',f:()=>skup(id)}:{es:'¿Necesitas material para el taller?',pl:'Potrzebujesz materiału do warsztatu?',f:()=>skup(id)});
      if(id==='ines'&&P.pocztN)o.push({es:'Tengo fotos nuevas.',pl:`Mam nowe zdjęcia na pocztówki (${P.pocztN}).`,f(){const c=skupDla(3,st(id)),n=min(P.pocztN,floor(ma(id)/c));if(!n)return G.mow(id,...PUSTO);P.pocztN-=n;zapisz();zrob('handel',{s:id,f:n});G.mow(id,...(c>3?['¡Qué bonitas! Cuatro monedas por cada una.','Jakie ładne! Cztery monety za każde.']:c<3?['Dos monedas por cada una. No están mal.','Dwie monety za każde. Nie są złe.']:['¡Qué bonitas! Tres monedas por cada una.','Jakie ładne! Trzy monety za każde.']))}});return o},
    /* liczy gospodarz */
    regula(kto,d){const id=d.s,k=kasa();if(!Object.hasOwn(START,id))return;const s=corro.poziom(id,kto),nie=()=>powiedz(kto,{han:{i:d.i,c:0,...(d.p?{p:d.p}:{})}});
      if(d.i!==undefined){if(!Object.hasOwn(RZECZY,d.i)||BIERZE[id]&&!BIERZE[id].includes(d.i))return nie();if(d.i==='perla'&&!dobra(d.p))return nie();const c=d.i==='perla'?zaPerle(id,d.p,s):wartosc(id,d.i,s);if(ma(id)<c)return nie();k[id]=ma(id)-c;if(id==='kram')(S().towar??=[]).push(d.i==='perla'?c:d.i);powiedz(kto,{han:{i:d.i,c}})}
      else if(d.f>0&&id==='ines'){const c=min(ma(id),skupDla(3,s)*min(40,floor(d.f)));k[id]=ma(id)-c;powiedz(kto,{han:{c}})}else if(d.za>0)k[id]=ma(id)+min(500,floor(d.za));/* źle wydana reszta */else if(d.vu>0)k[id]=max(0,ma(id)-min(8,floor(d.vu)))},
    wiesc({i,c,p}){if(c){P.monety+=c;DZ.moneta();if(!otw)G.kartka(`+${c} ${c===1?'moneda':'monedas'}`)}else if(i){if(i==='perla'&&dobra(p))G.perly().push(p);P.plecak[i]=(P.plecak[i]||0)+1}zapisz();odswiez()},
    odswiez,
    tyk(){const n=min(48,Math.ceil(ma('kram')/3));if(!kupka)skrzynka();if(n!==widac){widac=n;kupka.count=n}},
    /* sąsiad zapłacił: raz dziennie za każde spotkanie; nadwyżkę sprzedawca odkłada nocą w domu */
    host(charla){const s=S();if(s.kasaD!==s.dz){s.kasaD=s.dz;s.utarg=[];const k=kasa(),W_={...START,...KIESZEN};for(const id in OD_MAMY)if(id!=='carmen'&&ma(id)<4&&ma('carmen')>8){k[id]=ma(id)+OD_MAMY[id];k.carmen=ma('carmen')-OD_MAMY[id]}if(ma('carmen')<14&&ma('benito')>12){k.carmen=ma('carmen')+6;k.benito=ma('benito')-6}
        /* kto ma mało, temu przychodzi zapłata spoza wsi; kto uzbierał dużo, odkłada w domu albo zamawia coś ze statku */for(const id in W_){k[id]=ma(id)+(ma(id)<W_[id]*1.4?ZE_SWIATA[id]||0:0);if(k[id]>W_[id]*2)k[id]=round((k[id]+W_[id]*2)/2)}}
      for(const [i,[d,h,od,do_,n]] of RACHUNKI.entries()){const kl='r'+i;if(d(s.dz)&&s.h>=h&&s.h<h+3&&!s.utarg.includes(kl)){s.utarg.push(kl);przelew(od,do_,n);G.rozglos()}}
      for(const e of charla.zakupy()){if(s.utarg.includes(e.n))continue;s.utarg.push(e.n);if(e.wy){for(const [id,m] of e.wy)wplyw(id,m);G.rozglos();continue}const m=e.kto?min(e.m,ma(e.kto)):e.m;if(e.kto)kasa()[e.kto]=ma(e.kto)-m;zUtargu(e.sp,m);G.rozglos()}}}}
