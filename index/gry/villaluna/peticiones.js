/* Prośby głosem do mieszkańców (życzenie OP): przepuść, wskaż, zaprowadź, chodź ze mną, poczekaj, pomóż nieść, ładować i pchać wóz, pomóż przy tablicy.
   slysz() rozumie prośbę i pyta o zgodę u siebie: sympatia, „proszę”, pora, odległość, lekcja. Długie prośby prowadzi gospodarz we wspólnym stanie:
   S.pet[id] = {co, od – kto prosił, h – od kiedy, …}   lleva: prowadzi do x,z (os: do osoby) · ir: idzie tam i czeka · za: idzie za proszącą osobą
     espera: stoi w x,z · coge: idzie po rzecz l · lleno: niesie ją i idzie za osobą · pon: odkłada (i: na wóz) · carga, descarga: ładuje i rozładowuje wóz i
     empuja: pcha wóz i · pizarra: idzie do tablicy.
   Krótkie (odejście na bok, podejście, gest, wskazanie ręką) idą samą wiadomością i trwają kilka sekund (krotkie[id]).
   Co mówią i jak się prosi: peticiones-dane.js. */
import * as X from './silnik.js';
import * as W0 from './swiat.js';
import {trasa,staj,brzeg} from './chodzenie.js';
import {TABLICE} from './obejscia.js';
import {przyDesce} from './talia.js';
import {GRZECZNIE,LUGARES,W,GESTOS,SLOWNE,VOZ,DICHO,NIE,FAVOR,opisuje,zwyczaj} from './peticiones-dane.js';
const {czas,mix,kl}=X,{sin,cos,atan2,hypot,abs,min,max,PI,exp}=Math;
const DZIECI=new Set(['nico','trini','quique']),STARSI=new Set(['rosa','pedro','luis']);
const goly=t=>' '+t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z ]+/g,' ').replace(/\s+/g,' ').trim()+' ';
const obr=(k,c,t)=>k+atan2(sin(c-k),cos(c-k))*t,kat=(q,p)=>atan2(p.x-q.x,p.z-q.z),odl=(a,b)=>hypot(a.x-b.x,a.z-b.z),alA=s=>s.replace(/^a el /,'al ').replace(/ a el /g,' al ').replace(/ de el /g,' del ');
export function stworzPeticiones(G){
  const {ja,npc,LUDZIE,P}=G,S=()=>G.S(),T=()=>S().dz*24+S().h,krotkie={},gest={},stoi={},pcha={},czk={},nieDaw={};let zal=null,ht=0;
  const pet=id=>S().pet?.[id]||null,moja=id=>{const p=pet(id);return p&&p.od===G.nr()?p:null},osoba=j=>j===G.nr()?ja:G.osoby[j]||null;
  const los=(l,id='')=>{const k=l[0]+id;let i=Math.random()*l.length|0;if(l.length>1&&nieDaw[k]===i)i=(i+1)%l.length;nieDaw[k]=i;return l[i]};
  const IMIE=Object.fromEntries(Object.keys(LUDZIE).map(id=>[id,goly(LUDZIE[id].i).trim().replace(/^(tia|maga|el) /,'')])),jakImie=id=>LUDZIE[id].i.replace(/^El /,'el ');
  /* ---------- dokąd ---------- */
  const uDrzwi=id=>{const d=G.prog(id)||W0.DRZWI[id];return d&&{x:d.x,z:d.z}};
  const dom=id=>{const d=uDrzwi(id),n=jakImie(id);return d&&{...d,a:alA(`a casa de ${n}`),en:alA(`en casa de ${n}`),fin:DICHO.puertaDe,drzwi:id}};
  function dokad(g,id){
    const im=Object.keys(IMIE).filter(i=>i!==id&&g.includes(' '+IMIE[i]+' ')).sort((a,b)=>IMIE[b].length-IMIE[a].length)[0];
    if(/ (tu|vuestra) casa /.test(g)){const d=dom(id);return d&&{...d,a:'a mi casa',en:'en mi casa',fin:DICHO.mipuerta}}
    if(/ casa /.test(g)&&im)return dom(im);if(/ (mi|nuestra|a|la) casa /.test(g)&&!im)return G.mojDom()||dom('rosa');
    const m=LUGARES.find(q=>q.r.test(g));if(m&&!(im&&m.d))return m.d?m.d===id?{...dom(id),a:'a mi casa',en:'en mi casa',fin:DICHO.mipuerta}:dom(m.d):{...m};
    if(im){const q=npc[im],n=jakImie(im);if(!q)return null;const w=G.widac(q)?{x:q.x,z:q.z}:uDrzwi(im);return w&&{...w,a:alA(`a ver a ${n}`),en:alA(`con ${n}`),os:im,fin:DICHO.persona.replace('{i}',n)}}
    return rzecz(g,id)}
  /* zwykła rzecz w okolicy, nazwana po imieniu: «señálame la gaviota» */
  function rzecz(g,id){const q=npc[id]||ja;let n=null,D=1e9;for(const c of G.cele()){if(!c.es||c.wn||!c.p||c.p.y<-90)continue;const s=goly(c.es).trim().replace(/^(el|la|los|las|un|una) /,'');if(s.length<3||!g.includes(' '+s+' ')&&!g.includes(' '+s+'s ')&&!g.includes(' '+s+'es '))continue;const d=hypot(c.p.x-q.x,c.p.z-q.z);if(d>(c.dal>60?120:80))continue;const o=d-s.length*6;if(o<D){D=o;n=c}}
    return n&&{x:n.p.x,z:n.p.z,y:n.p.y,a:alA(`a ${n.es}`),en:alA(`al lado de ${n.es}`),fin:'Ya estamos.',rz:n.es}}
  /* miejsce, w którym da się stanąć, i droga do niego; null: pieszo się tam nie dojdzie */
  function dojscie(id,m){const q=npc[id],od=q.iz||q.wDomu?uDrzwi(id):q;let c={x:m.x,z:m.z};if(m.rz||m.os){const b=brzeg(m.x,m.z,()=>true,12);if(!b)return null;c=b.e}const t=trasa(od.x,od.z,c.x,c.z);if(!t||!t.length||odl(t.at(-1),c)>4)return null;return{x:+c.x.toFixed(2),z:+c.z.toFixed(2),dl:t.reduce((s,p,i)=>s+odl(p,i?t[i-1]:od),0)}}
  /* ---------- co ktoś powiedział ---------- */
  function zamiar(t0,id){
    let g=goly(t0);const gr=GRZECZNIE.test(g)||/ con permiso | disculpa | perdona | perdon /.test(g),sam=W.porfavor.test(g);if(sam)return{co:'porfavor'};if(W.gracias.test(g))return{co:'gracias'};
    g=g.replace(/ (por favor|porfa|oye|oiga|mira|venga|vale|ahora|anda (?=ven)) /g,' ').replace(/ (por favor|porfa|ahora mismo) /g,' ');const n=IMIE[id];if(n){if(g.startsWith(' '+n+' ')&&g.trim()!==n)g=g.slice(n.length+1);if(g.endsWith(' '+n+' ')&&!/ (a|con|de|esta|es|busco|donde|queda|vive) (el |la |tia |maga )?$/.test(g.slice(0,-n.length-1)))g=g.slice(0,-n.length-1)}g=g.replace(/ (tia|maga|don|dona) $/,' ');
    const p=pet(id),z=(co,o={})=>({co,gr,g,...o});if(W.pyta.test(g))return null;
    if(W.libre.test(g))return p?z('libre'):null;
    if(p&&(p.co==='lleno'||p.co==='coge')&&W.deja.test(g))return z('pon',{carro:W.carro.test(g)});
    if(W.paso.test(g))return z('bok');
    /* «Mi gata duerme todo el día» opowiada o kimś, nikogo o nic nie prosi */if(opisuje(g,t0,IMIE[id],Object.values(IMIE)))return null;
    const pom=W.ayuda.test(g);if(pom&&W.pizarra.test(g)||/ (ven|vienes|puedes venir) .*(pizarra|tablon) /.test(g)||/ (me ayudas|ayudame|puedes ayudarme) a escribir /.test(g))return z('pizarra');
    if(W.empuja.test(g))return z('empuja');if(W.descarga.test(g))return z('descarga');
    if(W.carga.test(g)&&(pom||/ (carga|cargas|puedes cargar|cargamos|sube todo|pon todo) /.test(g)))return z('carga');
    if(pom&&W.carro.test(g))return z(G.wozMoj()!=null?'empuja':'carga');
    if((pom&&(W.rzecz.test(g)||/ (llevar|cargar|levantar|mover)(lo|la)? /.test(g)))||W.coge.test(g)&&!/ (a|al|hasta) (la|el|casa|una?) /.test(g.replace(/ a (cargar|llevar) /,' ')))return z('coge');
    if(pom&&/ (ayudame|me ayudas|puedes ayudarme|podrias ayudarme|echame una mano|me echas una mano|puedes echarme una mano) $/.test(g)&&(G.trzymam()!=null||G.wozMoj()!=null))return z(G.trzymam()!=null?'coge':'empuja');
    for(const q of GESTOS)if(q.r.test(g)&&!zwyczaj(g,q.r)&&!(q.g==='corre'&&W.ir.test(g)))return z('gest',{gest:q});
    /* «¿Dónde duerme…?» to pytanie, a nie prośba */if(!/ (donde|cuando|como|quien|cuanto|por que) /.test(g))for(const [r,l] of SLOWNE)if(r.test(g)&&!zwyczaj(g,r))return z('slowo',{l});
    const m=dokad(g,id);
    if(W.camino.test(g)||W.lleva.test(g)&&m||W.llevaS.test(g)||W.llevaM.test(g))return z('lleva',m?{m}:W.llevaS.test(g)?{pytaj:1}:{obce:1});
    if(W.ir.test(g)&&m&&!m.os||/ (esperame|espera|me esperas|quedate) (alli |alla )?(en|junto|al) /.test(g)&&m)return z('ir',{m});
    if(W.senala.test(g)&&!/ (ensename|me ensenas|puedes ensenarme) (a |algo|una palabra|espanol)/.test(g)){if(m)return z('senala',{m});return/ (senala|senalame|me senalas|indicame|puedes senalar) $/.test(g)?z('senala',{pytaj:1}):/ (senalame|senala) /.test(g)?z('senala',{obce:1}):null}
    if(W.sigue.test(g))return z('za');if(W.espera.test(g))return p||/ (aqui|ahi|esperame|quedate) /.test(g)?z('espera'):null;if(W.aqui.test(g))return z('aqui');
    if(W.dame.test(g)&&p?.co==='lleno')return z('dame');if(W.deja.test(g)&&p)return z('nomio');
    if(W.donde.test(g)&&m)return z('donde',{m});return null}
  /* ---------- zgoda ---------- */
  const DOBRE=new Set(['bok','senala','donde','gracias','porfavor','libre','pon','espera','nomio','dame']),WYSILEK=new Set(['lleva','ir','za','coge','carga','descarga','empuja','pizarra']);
  function odmowa(id,z){
    const q=npc[id],s=G.poziom(id),C={h:S().h,dz:S().dz};if(DOBRE.has(z.co))return z.co==='senala'&&s<-1?los(NIE.enfado):null;
    if(s<0)return NIE.enfado[z.co==='lleva'||z.co==='za'?2:Math.random()*2|0];if(G.lekcja(id))return NIE.clase[0];if(G.zajety(id))return NIE.trabajo[0];const p=pet(id);if(p&&p.od!==G.nr())return NIE.otro[0];
    if(z.co==='gest'){if(z.gest.w&&!DZIECI.has(id)&&s<1)return los(STARSI.has(id)?NIE.edad:NIE.calor);return null}if(!WYSILEK.has(z.co))return null;
    if(!z.gr&&s<1&&!p){zal={id,z,t:performance.now()};return los(DZIECI.has(id)?NIE.favorN:NIE.favor)}
    if((C.h>21.3||C.h<6.3)&&s<2)return NIE.noche[0];return null}
  /* ---------- odpowiedź: zdaniem nad sceną, gdy się zgadza, albo w rozmowie, gdy trzeba dopytać ---------- */
  const powie=(id,es)=>{G.zamknij();G.rzuca(id,es,'',true)},kartka=(id,es,z)=>{G.odpowiedz(id,es,z?.t)};
  function slysz(id,t,{bez}={}){if(!npc[id]||P.intro<2||S().sen)return false;const l=(Array.isArray(t)?t.slice(0,3):[t]).filter(Boolean);let z=null;
    /* odpowiedź na «¿Adónde quieres ir?»: wystarczy samo miejsce */if(zal&&zal.id===id&&performance.now()-zal.t<45000&&zal.pytaj)for(const x of l){const m=dokad(goly(x),id);if(m&&goly(x).trim().split(' ').length<8&&!/ (donde|que|quien|como|cuando|por que) /.test(goly(x))){z={co:zal.pytaj,m,gr:1,g:goly(x)};break}}
    if(!z)for(const x of l){z=zamiar(x,id);if(z)break;const p=G.popraw(x);if(p&&p!==x&&(z=zamiar(p,id)))break}
    if(!z)return false;z.t=l[0];
    if(z.co==='porfavor'){if(!zal||zal.id!==id||!zal.z||performance.now()-zal.t>45000)return false;z={...zal.z,gr:1,t:l[0]};zal=null}
    if(z.co==='gracias'){const p=moja(id);if(!p)return false;const d=P.pedG??={};if(d[id]!==S().dz){d[id]=S().dz;G.lubGo(id,.3);G.zapisz()}if(p.co==='za'||p.co==='espera'||p.co==='ir'||p.co==='pizarra'){G.zamknij();G.zrob('pet',{id,co:'libre',es:los(DICHO.libre)})}else powie(id,los(DICHO.denada));return true}
    if(z.co==='donde'){wskaz(id,z.m,9);return false}
    if(bez&&z.pytaj==null&&z.obce)return false;
    const n=odmowa(id,z);if(n){kartka(id,n,z);return true}return spelnij(id,z)}
  const wyslij=(id,d)=>{G.zamknij();G.zrob('pet',{id,...d})};
  function wskaz(id,m,ile=5.5){G.zrob('pet',{id,co:'reka',x:+m.x.toFixed(1),z:+m.z.toFixed(1),y:m.y==null?null:+m.y.toFixed(1),s:ile})}
  function spelnij(id,z){const q=npc[id],s=G.poziom(id),V=VOZ[id],maly=DZIECI.has(id);if(zal?.id===id)zal=null;
    const pytaj=(l,co)=>{zal={id,pytaj:co,t:performance.now()};kartka(id,los(l),z);return true};
    switch(z.co){
      case'bok':{const m=naBok(q);if(!m)return false;wyslij(id,{co:'bok',...m,es:s<0?DICHO.pasoMal[0]:los(DICHO.paso)});return true}
      case'aqui':{const d=odl(q,ja),a=kat(ja,q);wyslij(id,{co:'aqui',x:+(ja.x+sin(a)*min(d,1.5)).toFixed(2),z:+(ja.z+cos(a)*min(d,1.5)).toFixed(2),es:los(DICHO.aqui)});return true}
      case'gest':{const e=z.gest;wyslij(id,{co:'gest',g:e.g,es:los(e.es)});G.poznaj(e.v[0],e.v[1],null,true);return true}
      case'slowo':powie(id,los(z.l));return true;
      case'libre':wyslij(id,{co:'libre',es:los(DICHO.libre)});return true;
      case'espera':wyslij(id,{co:'espera',es:los(DICHO.espera)});return true;
      case'za':wyslij(id,{co:'za',es:V.sigo});return true;
      case'dame':wyslij(id,G.trzymam()!=null?{co:'pon',es:los(DICHO.suelto)}:{co:'dame',es:DICHO.toma[0]});return true;
      case'nomio':kartka(id,NIE.nomio[0],z);return true;
      case'pizarra':if(id!=='luis'){kartka(id,NIE.escribo[0],z);return true}wyslij(id,{co:'pizarra',es:DICHO.pizarra[0]});return true;
      case'senala':{if(z.pytaj)return pytaj(NIE.que,'senala');if(z.obce||!z.m){kartka(id,los(NIE.nose),z);return true}const m=z.m,d=odl(m,ja);if(z.m.os===id)return false;G.zamknij();wskaz(id,m);G.rzuca(id,m.rz||d<18?los(DICHO.veo):los(d<60?DICHO.senala:DICHO.senala.slice(0,2))+dal(m),'',true);return true}
      case'lleva':case'ir':{if(z.pytaj)return pytaj(NIE.adonde,'lleva');if(z.obce||!z.m){kartka(id,los(NIE.nose),z);return true}const m=z.m;
        if(odl(m,ja)<(m.rz||m.os?4.5:7)&&z.co==='lleva'){G.zamknij();wskaz(id,m,4);G.rzuca(id,m.os||m.rz?DICHO.yave:DICHO.yaen.replace('{en}',m.en),'',true);return true}
        const c=dojscie(id,m);if(!c){kartka(id,NIE.nollega[0],z);return true}
        const daleko=maly?80:s<1?135:320;if(c.dl>daleko&&!(maly&&hypot(m.x-uDrzwi(id).x,m.z-uDrzwi(id).z)<30)){G.zamknij();wskaz(id,m);G.rzuca(id,los(maly?NIE.lejosN:NIE.lejos),'',true);return true}
        wyslij(id,{co:z.co,x:c.x,z:c.z,...(m.os?{os:m.os}:{}),fin:m.fin,es:(z.co==='ir'?los(DICHO.ir):V.llevo).replace('{a}',m.a)});return true}
      case'coge':{if(maly&&!V.cargo){kartka(id,NIE.pesa[0],z);return true}const m=G.trzymam()??G.lezyObok();if(m==null){kartka(id,NIE.nada[0],z);return true}wyslij(id,{co:'coge',l:m,es:V.cargo});return true}
      case'pon':{const i=z.carro?G.wozObok(q,14):null;if(z.carro&&i==null){kartka(id,NIE.nocarro[0],z);return true}wyslij(id,{co:'pon',...(i!=null?{i,es:DICHO.sueltoCarro[0]}:{es:los(DICHO.suelto)})});return true}
      case'empuja':{const i=G.wozMoj();if(maly){kartka(id,NIE.pesa[1],z);return true}if(i==null){kartka(id,G.wozObok(ja,16)==null?NIE.nocarro[0]:NIE.notira[0],z);return true}wyslij(id,{co:'empuja',i,es:los(DICHO.empujo)});return true}
      case'carga':case'descarga':{if(maly){kartka(id,NIE.pesa[1],z);return true}const i=G.wozObok(ja,16);if(i==null){kartka(id,NIE.nocarro[0],z);return true}const l=z.co==='carga'?G.doWozu(i):G.zWozu(i);if(l==null){kartka(id,z.co==='carga'?NIE.nada[0]:NIE.vacioC[0],z);return true}wyslij(id,{co:z.co,i,l,es:DICHO[z.co==='carga'?'cargo':'descargo'][0]});return true}}
    return false}
  /* „a unos cincuenta pasos”: tylko odległość, kierunek pokazuje ręka */
  const dal=m=>{const k=odl(m,ja)/.75;return k<45?'':k<120?' Son cinco minutos.':' Está un poco lejos.'};
  /* gdzie się odsunąć: krok w bok od linii, którą ktoś chce przejść, na stronę, po której jest wolno */
  function naBok(q){const a=odl(q,ja)<.4?ja.k:kat(ja,q),bx=cos(a),bz=-sin(a);let naj=null;for(const r of [1.25,1.6,2.1,1.0])for(const s of [1,-1])for(const f of [.25,-.1,.8]){const x=q.x+bx*r*s+sin(a)*f,z=q.z+bz*r*s+cos(a)*f;if(!G.wolneDla(x,z)||!G.przejdzie(q,x,z)||Object.values(npc).some(o=>o!==q&&o.id&&hypot(o.x-x,o.z-z)<.8))continue;return{x:+x.toFixed(2),z:+z.toFixed(2)}}return naj}
  /* ---------- zasady: gospodarz ---------- */
  const mow=(id,kto,es,o={})=>es&&G.powiedz('*',{pet:{id,kto,es,...o}}),koniec=(id,es,o)=>{const p=pet(id);if(!p)return;if(G.lad.uNpc(id))G.lad.odloz(id);delete S().pet[id];mow(id,p.od,es,{co:'koniec',...o});G.rozglos()};
  function regula(kto,d){const id=d.id,q=npc[id];if(!q||!LUDZIE[id])return false;const es=typeof d.es==='string'?d.es.slice(0,140):'',p=pet(id),fin=[d.x,d.z].every(isFinite);
    if(d.co==='reka'||d.co==='gest'||d.co==='bok'||d.co==='aqui'){if(d.co!=='gest'&&!fin)return false;G.powiedz('*',{pet:{id,kto,co:d.co,es,x:d.x,z:d.z,y:d.y,g:d.g,s:d.s}});/* kto czekał gdzie indziej, czeka teraz tutaj */if(d.co==='aqui'&&p?.od===kto&&(p.co==='espera'||p.co==='ir')){Object.assign(p,{co:'espera',x:d.x,z:d.z,k:+kat(d,osoba(kto)||q).toFixed(2)});delete p.juz;return true}return false}
    if(p&&p.od!==kto){G.powiedz(kto,{pet:{id,kto,es:NIE.otro[0]}});return false}if(G.zajety(id)&&d.co!=='libre'){G.powiedz(kto,{pet:{id,kto,es:NIE.trabajo[0]}});return false}
    if(d.co==='libre'){if(!p)return false;koniec(id,es);return true}
    const n={co:d.co,od:kto,h:+T().toFixed(3)},st=S().pet??={},cos_=G.lad.uNpc(id);
    if(d.co==='za'){if(cos_)n.co='lleno'}
    else if(d.co==='espera')Object.assign(n,{x:+q.x.toFixed(2),z:+q.z.toFixed(2),k:+q.k.toFixed(2)});
    else if(d.co==='lleva'||d.co==='ir'){if(!fin)return false;Object.assign(n,{x:d.x,z:d.z,fin:String(d.fin||'').slice(0,120)});if(npc[d.os])n.os=d.os}
    else if(d.co==='pizarra'){const m=przyTablicy(kto);Object.assign(n,m)}
    else if(d.co==='coge'){const l=G.lad.rzecz(d.l);if(!l)return false;if(cos_)G.lad.odloz(id);n.l=String(d.l)}
    else if(d.co==='pon'){if(!cos_)return false;if(d.i!=null)n.i=+d.i;else{G.lad.odloz(id);n.co='za'}}
    else if(d.co==='dame'){if(!cos_||!G.lad.daj(id,kto))return false;n.co='za'}
    else if(d.co==='empuja'){if(!S().wozy?.[d.i])return false;n.i=+d.i}
    else if(d.co==='carga'||d.co==='descarga'){if(!S().wozy?.[d.i]||!G.lad.rzecz(d.l))return false;if(cos_)G.lad.odloz(id);n.i=+d.i;n.l=String(d.l)}
    else return false;
    /* jedna osoba prowadzi za sobą najwyżej troje mieszkańców */const inni=Object.keys(st).filter(i=>i!==id&&st[i].od===kto);if(inni.length>2)koniec(inni.sort((a,b)=>st[a].h-st[b].h)[0],DICHO.basta[0]);
    st[id]=n;mow(id,kto,es,{co:d.co});return true}
  /* przed tablicą, z boku, żeby nie zasłaniać deski; po tej stronie, po której stoi osoba prosząca */
  function przyTablicy(kto){const p=osoba(kto)||ja,st=[0,1,2,3].filter(s=>TABLICE[s&1]).map(s=>{const q=przyDesce(s,0,1.6);return{s,d:hypot(q.x-p.x,q.z-p.z)}}).sort((a,b)=>a.d-b.d)[0].s,o=przyDesce(st,0,.5),l=[1,-1].map(a=>przyDesce(st,a*1.75,1.45)),m=l.find(m=>G.wolneDla(m.x,m.z))||l[0];return{x:+m.x.toFixed(2),z:+m.z.toFixed(2),k:+atan2(o.x-m.x,o.z-m.z).toFixed(2)}}
  const cierp=id=>{const j=pet(id)?.od;return G.poziom(id,j)>0?9:5};
  function host(dt){if((ht+=dt)<.3)return;const kr=ht;ht=0;const st=S().pet;if(!st)return;for(const id in st){const w=st[id],q=npc[id],o=osoba(w.od);
      if(!q||!o){koniec(id,'');continue}if(G.zajety(id)){koniec(id,NIE.trabajo[0]);continue}const C={h:S().h,dz:S().dz},wiek=T()-w.h,d=odl(q,o),L=G.lad;
      if(G.lekcja(id,.25)){koniec(id,DICHO.clase[0]);continue}if(wiek>.5&&G.obowiazek(id,C)){koniec(id,DICHO.tarde[0]);continue}
      if(wiek>cierp(id)&&!(w.co==='lleno'||w.co==='coge')||wiek>14){koniec(id,DICHO.basta[0]);continue}
      const k=stoi[id]??={x:q.x,z:q.z,t:0};if(hypot(k.x-q.x,k.z-q.z)>.5){k.x=q.x;k.z=q.z;k.t=0}else k.t+=kr;const dojazd=(x,z,r)=>hypot(q.x-x,q.z-z)<r;
      switch(w.co){
        case'lleva':{const c=celL(w);if(dojazd(c.x,c.z,w.os?2.4:1.5)){if(d<9){const m=w.fin;delete st[id];mow(id,w.od,m,{co:'dotarl',...(w.os?{x:c.x,z:c.z}:{})});G.rozglos()}}else if(k.t>26&&d<8)koniec(id,DICHO.nopaso[0]);else if(d>70)koniec(id,'');break}
        case'ir':if(!w.juz&&dojazd(w.x,w.z,1.5)){w.juz=1}else if(!w.juz&&k.t>30)koniec(id,'');break;
        case'za':case'lleno':{if(w.co==='lleno'){const r=L.uNpc(id);if(!r){w.co='za';w.h=+T().toFixed(3);G.rozglos();break}if(L.uDrzwi(id)){L.oddaj(id,w.od);w.co='za';w.h=+T().toFixed(3);mow(id,w.od,DICHO.puerta[0]);G.rozglos();break}}if(d>110||k.t>40&&d>25)koniec(id,'');break}
        case'coge':{const r=L.rzecz(w.l);if(!r||r.m==='r'&&r.kto!==w.od||r.m==='n'){koniec(id,NIE.nada[0]);break}const g=L.gdzie(w.l);if(g&&dojazd(g.x,g.z,r.m==='r'?2.6:1.5)){L.wez(w.l,id,w.od);w.co='lleno';delete w.l;G.rozglos()}else if(k.t>20)koniec(id,NIE.nollega[0]);break}
        case'pon':{const v=G.woz(w.i);if(!v){L.odloz(id);w.co='za';G.rozglos();break}if(dojazd(v.x,v.z,1.9)||k.t>12){if(!L.naWoz(id,w.i)){L.odloz(id);mow(id,w.od,DICHO.lleno[0])}else mow(id,w.od,los(DICHO.hecho));w.co='za';w.h=+T().toFixed(3);delete w.i;G.rozglos()}break}
        case'carga':case'descarga':{const v=G.woz(w.i),r=L.uNpc(id);if(!v){koniec(id,'');break}const lad=w.co==='carga';
          if(!r){const it=L.rzecz(w.l);if(!it||(lad?it.m!=='z':it.m!=='w'||it.i!==w.i)){const n=lad?G.doWozu(w.i):G.zWozu(w.i);if(n==null){w.co='za';delete w.l;delete w.i;w.h=+T().toFixed(3);mow(id,w.od,DICHO.vacio[0]);G.rozglos();break}w.l=n;delete w.do;G.rozglos();break}const g=lad?L.gdzie(w.l):v;if(dojazd(g.x,g.z,lad?1.4:1.9)||k.t>12){L.wez(w.l,id,w.od);if(!lad){const c=L.dokad(id)||wolneObok(v,q);w.do=c?[+c.x.toFixed(2),+c.z.toFixed(2)]:null}k.t=0;G.rozglos()}}
          else if(lad){if(dojazd(v.x,v.z,1.9)||k.t>12){if(!L.naWoz(id,w.i)){L.odloz(id);w.co='za';delete w.l;mow(id,w.od,DICHO.lleno[0])}k.t=0;G.rozglos()}}
          else{const c=w.do;if(!c||dojazd(c[0],c[1],1.3)||k.t>12){if(!L.uDrzwi(id)||!L.oddaj(id,w.od))L.odloz(id);k.t=0;delete w.do;G.rozglos()}}break}
        case'empuja':{const v=S().wozy?.[w.i];if(!v||v.kto!==w.od){w.puszcz=(w.puszcz||0)+kr;if(w.puszcz>9){w.co='za';delete w.i;delete w.puszcz;G.rozglos()}}else w.puszcz=0;break}
        case'pizarra':if(d>60)koniec(id,'');break}}}
  /* wolne miejsce na ziemi przy wozie, dla kolejnej wyładowanej rzeczy */
  function wolneObok(v,q){for(const r of [1.9,2.4,2.9,3.4])for(let i=0;i<10;i++){const a=v.k+PI/2+(i%2?1:-1)*(i>>1)*.42,x=v.x+sin(a)*r,z=v.z+cos(a)*r;if(G.wolneDla(x,z)&&!G.lad.zajete(x,z)&&G.przejdzie(v,x,z,1))return{x,z}}return null}
  const celL=w=>{const o=w.os&&npc[w.os];return o&&G.widac(o)&&odl(o,w)<60?{x:o.x,z:o.z}:w};
  /* ---------- wiadomość: co widać i słychać u każdej osoby ---------- */
  function wiesc(d){const id=d.id,q=npc[id];if(!q)return;const mnie=d.kto===G.nr();if(d.es&&(mnie||odl(q,ja)<16&&!ja.jask))G.rzuca(id,d.es,'',mnie);
    const stac=()=>!q.siad&&!q.cel&&!q.iz&&!q.siadQ,o=osoba(d.kto)||ja,t=czas.value;
    if(d.co==='reka')ustawGest(id,{g:'reka',x:d.x,z:d.z,y:d.y,s:kl(+d.s||5,2,12)}),stac()&&(+d.s||0)<8&&(staj(q),krotkie[id]={x:q.x,z:q.z,k:kat(q,d),do:t+min(5.5,+d.s||5)});
    else if(d.co==='gest'){const e=GESTOS.find(e=>e.g===d.g);if(!e)return;const s={gira:1.7,corre:5,ojos:5,saluda:2.6,mano:4}[d.g]||3.4;ustawGest(id,{g:d.g,s});if(!stac())return;staj(q);if(d.g==='corre'){const a=kat(o,q);let c=null;for(const u of [0,.6,-.6,1.2,-1.2,2])for(const r of [9,6]){const x=q.x+sin(a+u)*r,z=q.z+cos(a+u)*r,p=trasa(q.x,q.z,x,z);if(p&&p.length<4&&odl(p.at(-1),{x,z})<1){c={x,z};break}if(c)break}krotkie[id]=c?{...c,k:a+PI,v:4.6,do:t+5}:null}else krotkie[id]={x:q.x,z:q.z,k:kat(q,o),do:t+s+.4}}
    else if(d.co==='bok'||d.co==='aqui'){staj(q);q.mysl=0;q.stoi=0;krotkie[id]={x:d.x,z:d.z,k:d.co==='bok'?null:kat(d,o),dokl:1,smialo:1,do_:d.kto,v:d.co==='bok'?1.9:odl(q,d)>9?3.4:2.3,do:t+(d.co==='bok'?9:odl(q,d)/1.8+10)}}
    else if(d.co==='dotarl'){if(d.x!=null&&stac()){ustawGest(id,{g:'reka',x:d.x,z:d.z,s:3.4});krotkie[id]={x:q.x,z:q.z,k:kat(q,d),do:t+3.4}}else if(stac()){staj(q);krotkie[id]={x:q.x,z:q.z,k:kat(q,o),do:t+4}}}
    else if(d.co==='koniec'){delete krotkie[id];q.mysl=0}
    else if(d.co){delete krotkie[id];if(stac())staj(q);q.mysl=0;q.stoi=0}}
  const ustawGest=(id,g)=>{gest[id]={...g,t0:czas.value,do:czas.value+g.s}};
  /* ---------- dokąd idzie mieszkaniec (gra.js: celOsoby); niżej niż questy, wyżej niż praca i dom ---------- */
  function cel(id){const c=krotkie[id];if(c){if(czas.value>c.do||!c)delete krotkie[id];else{if(c.k==null||c.do_!=null){const o=osoba(c.do_);if(o)c.k=kat(c,o)}return c}}
    const w=S().pet?.[id];if(!w)return null;const q=npc[id],o=osoba(w.od);if(!o||!q)return null;
    switch(w.co){
      case'za':case'lleno':return{za:()=>osoba(w.od),smialo:1};
      case'lleva':{const m=celL(w);if(czk[id]?.cz)return{x:czk[id].cz.x,z:czk[id].cz.z,k:kat(q,o),dokl:1,smialo:1};const k=kat(q,o);return{x:m.x,z:m.z,k,v:2.5,smialo:1,...(w.os?{}:{dokl:1})}}
      case'ir':return{x:w.x,z:w.z,k:odl(q,o)<12?kat(q,o):undefined,v:2.5,smialo:w.juz?0:1};
      case'espera':return{x:w.x,z:w.z,k:odl(q,o)<12?kat(q,o):w.k,v:2,dokl:1};
      case'pizarra':return id==='luis'&&G.pisze()?null:{x:w.x,z:w.z,k:w.k,v:3.0,smialo:1,dokl:1};
      case'coge':{const r=G.lad.rzecz(w.l);if(!r)return null;if(r.m==='r')return{za:()=>osoba(w.od),smialo:1};const g=G.lad.gdzie(w.l);return g&&podejscie(q,g,1.0,2.6)}
      case'pon':{const v=G.woz(w.i);return v&&podejscie(q,v,1.45,2)}
      case'carga':case'descarga':{const v=G.woz(w.i),r=G.lad.uNpc(id);if(!v)return null;if(!r){if(w.co==='descarga')return podejscie(q,v,1.45,2.4);const g=G.lad.gdzie(w.l);return g&&podejscie(q,g,1.0,2.4)}if(w.co==='carga')return podejscie(q,v,1.45,2);return w.do?podejscie(q,{x:w.do[0],z:w.do[1]},.7,2):podejscie(q,v,2.2,2)}
      case'empuja':return{za:()=>G.woz(w.i)?tyl(G.woz(w.i),q):o,smialo:1}}
    return null}
  /* stanąć przy rzeczy od swojej strony, a nie na niej */
  function podejscie(q,g,r,v){const p=q.podP;if(p&&p.gx===g.x&&p.gz===g.z)return p.c;const a=kat(g,q);let c=null;for(const u of [0,.5,-.5,1,-1,1.7,-1.7,2.5,-2.5,PI]){const x=g.x+sin(a+u)*r,z=g.z+cos(a+u)*r;if(G.wolneDla(x,z)){c={x,z};break}}c??={x:g.x+sin(a)*r,z:g.z+cos(a)*r};const w={...c,k:atan2(g.x-c.x,g.z-c.z),v,dokl:1,smialo:1};q.podP={gx:g.x,gz:g.z,c:w};return w}
  /* ---------- pchanie wozu: idzie tuż za skrzynią, dłonie na tylnej desce ---------- */
  const ZA=q=>.62+.30*q.h,tyl=(o,q)=>({x:o.x-sin(o.k)*ZA(q),z:o.z-cos(o.k)*ZA(q),y:q.y});
  function krok(id,q,dt){const w=S().pet?.[id];pcha[id]=null;if(!w||w.co!=='empuja'||krotkie[id]||q.siad||q.iz||q.cel)return null;const o=G.woz(w.i);if(!o||S().wozy?.[w.i]?.kto!==w.od)return null;const c=tyl(o,q),d=odl(q,c);if(d>2.5||abs(q.y-o.y)>1.4)return null;
    if(q.tr||q.za)staj(q);q.zaj=null;const s=min(d,(d>.5?3.2:6)*dt),x=q.x,z=q.z;if(d>.001){q.x+=(c.x-q.x)/d*s;q.z+=(c.z-q.z)/d*s}q.k=obr(q.k,d>.9?kat(q,c):o.k,1-exp(-dt*9));q.y=mix(q.y,W0.grunt(q.x,q.z,q.y+.35),1-exp(-dt*12));const r=hypot(q.x-x,q.z-z);q.krok+=r*2.73/q.h;if(d<.45)pcha[id]=o;return q.ide=mix(q.ide||0,min(1,r/max(dt,.001)/2.6),1-exp(-dt*9))}
  const pomaga=i=>{for(const id in pcha)if(pcha[id]&&S().pet?.[id]?.i===i)return true;return false};
  /* na co ktoś teraz wskazuje: w tę stronę obraca się całym ciałem i tam patrzy, a na rozmówcę najwyżej zerka (życzenie OP; zycie.js, gra.js: zerkanie) */
  const wskazuje=id=>{const g=gest[id];return g?.g==='reka'&&czas.value<g.do-.35?g:null},zerka=g=>(czas.value-g.t0)%3.4>2.1;
  /* sprawa załatwiona: łapa opada, wzrok wraca do rozmówcy */
  const opusc=id=>{const g=gest[id];if(g?.g==='reka'){g.s=min(g.s,czas.value-g.t0+.45);g.do=g.t0+g.s}};
  /* ---------- łapy i ciało ---------- */
  const _d=X.V();
  function lapy(id,q,t,dt){const C=q.b?.chw;if(!C||!q.jest)return;const h=q.h/q.s,w_=S().pet?.[id];
    if(pcha[id]){const o=pcha[id];for(const i of [0,1]){_d.set((i?-1:1)*.30,.80,-.62).applyMatrix4(o.p.matrix).applyMatrix4(o.g.matrix);const a=_d.x-q.x,b=_d.z-q.z,s=sin(-q.k),c=cos(-q.k);C[i].p.set((a*c+b*s)/q.s,(_d.y-q.y)/q.s,(-a*s+b*c)/q.s);C[i].w=1}q.b.m.rotation.x=.05+.07*min(1,q.ide||0);q.robi={v:['empujar','pchać'],zd:[`${LUDZIE[id].i} empuja el carro.`,`${LUDZIE[id].i} pcha wóz.`]};return}
    if(w_?.co==='lleva'&&czk[id]?.cz&&!gest[id])q.robi={v:['esperar','czekać'],zd:[`${LUDZIE[id].i} espera.`,`${LUDZIE[id].i} czeka.`]};
    const g=gest[id];if(!g)return;/* najpierw obraca się ciało, potem idzie w górę łapa */if(g.g==='reka'&&!g.juz){const a=abs(atan2(sin(kat(q,g)-q.k),cos(kat(q,g)-q.k)));if(a<.9||t-g.t0>.9)g.juz=t;else return}const u=(t-g.t0)/g.s;if(u>=1){delete gest[id];if(g.oczy)q.b.spi?.(false);return}const w=min(1,(t-(g.juz||g.t0))/.35,(1-u)*g.s/.4),m=q.b.m,ust=(i,x,y,z)=>{const c=C[i];if(w<=c.w*.3)return;c.p.set(x*h,y*h,z*h);c.w=max(c.w,w)},b=t-g.t0,E=GESTOS.find(e=>e.g===g.g);
    if(E)q.robi={v:E.v,zd:E.zd.map(x=>x.replace('{i}',LUDZIE[id].i))};
    switch(g.g){
      case'reka':{/* ramię wyciągnięte w stronę celu, tą łapą, która jest bliżej */const a=atan2(sin(atan2(g.x-q.x,g.z-q.z)-q.k),cos(atan2(g.x-q.x,g.z-q.z)-q.k)),D=max(1,hypot(g.x-q.x,g.z-q.z)),e=g.y==null?.04:kl((g.y-q.y-.6*q.h)/D,-.5,.9),/* łapa od strony osoby grającej, żeby było ją widać; kto się nie obraca, podnosi bliższą celu. Raz wybrana zostaje do końca */i=g.i??=(abs(a)<.95?sin(kat(q,ja)-kat(q,g)):a)>=0?0:1,x=sin(a),z=cos(a);if(z<-.35){/* cel jest za plecami: łapa idzie w górę, ponad ramię, i odchyla się do tyłu */ust(i,(i?-1:1)*(.36+.03*Math.abs(x)),.80+.025*sin(t*4.4),.06);q.robi={v:['señalar','wskazywać'],zd:[`${LUDZIE[id].i} señala con la mano.`,`${LUDZIE[id].i} wskazuje ręką.`]};break}const r=.45*cos(Math.atan(e));ust(i,(i?-1:1)*(.10+.20*max(0,z))+x*r,.62+.45*sin(Math.atan(e))+.006*sin(t*3),max(-.12,z*r));q.robi={v:['señalar','wskazywać'],zd:[`${LUDZIE[id].i} señala con la mano.`,`${LUDZIE[id].i} wskazuje ręką.`]};break}
      case'saluda':ust(1,-.27-.09*sin(t*10.5),.86,.12);break;
      case'aplaude':{const d=.022+.075*abs(sin(t*8.6));ust(1,-d,.60,.30);ust(0,d,.60,.30);break}
      case'mano':ust(1,-.20,.98+.012*sin(t*9),.10);break;
      case'salta':{const f=abs(sin(b*PI/.62));m.position.y+=.22*q.h*f*w;ust(1,-.30,.45+.25*f,.10);ust(0,.30,.45+.25*f,.10);break}
      case'baila':{const f=b*4.2;m.rotation.z+=.10*sin(f)*w;m.rotation.y+=.30*sin(f)*w;m.position.y+=.05*abs(sin(f))*w;ust(0,.30,.55+.12*sin(f),.18);ust(1,-.30,.55-.12*sin(f),.18);break}
      case'gira':{const e=u*u*(3-2*u);m.rotation.y+=2*PI*e;break}
      case'rie':ust(1,-.05,.36,.27);m.rotation.x-=.07*w*sin(u*PI);m.position.y+=.012*abs(sin(t*13))*w;if(q.b.spi){g.oczy=1;q.b.spi(w>.6)}break;
      case'ojos':if(q.b.spi){g.oczy=1;q.b.spi(w>.5)}break}}
  /* ---------- co klatkę: prowadzący dopasowuje krok i czeka ---------- */
  function tyk(dt){const st=S().pet;for(const id in st||{}){const w=st[id],q=npc[id],o=osoba(w.od);if(!q||!o||w.co!=='lleva')continue;const d=odl(q,o),naSt=q.tr?.[0]?.s;
      const c=celL(w),blisko=odl(o,c)<odl(q,c)-1,s=czk[id]?.h===w.h?czk[id]:czk[id]={h:w.h,cz:null,wo:0,ile:0};/* kto wyprzedził przewodnika, na tego się nie czeka */
      if(s.cz){if(d<4.6||blisko){s.cz=null;staj(q);q.mysl=0}}else if(d>9&&!blisko&&!naSt&&!q.iz&&!q.wDomu&&odl(q,c)>2){staj(q);s.cz={x:q.x,z:q.z};q.mysl=0;if(w.od===G.nr()&&!(s.wo>czas.value)){/* macha za każdym razem, a woła coraz rzadziej i za każdym razem inaczej */s.wo=czas.value+14;ustawGest(id,{g:'saluda',s:2.4});if(!G.otwarte()&&!(s.gl>czas.value)){s.gl=czas.value+[30,60,120][min(2,s.ile)];G.rzuca(id,DICHO.vienes[s.ile++%DICHO.vienes.length],'',true)}}}
      if(q.tr&&!s.cz)q.v=mix(q.v||2.4,d>6.5&&!blisko?1.7:blisko||d<2.6?3.5:2.7,1-exp(-dt*2))}}
  /* ---------- rozmowa: temat „un favor” i to, co pod nim ---------- */
  const T1=(tem,es,f)=>({es,pl:tem[1],tem,f});
  function opcje(id){if(P.intro<2||G.lekcja(id)||G.poziom(id)<0)return[];return[{es:'¿Me haces un favor?',pl:'Wyświadczysz mi przysługę?',f:()=>{const m=(co,o={})=>()=>{const n=odmowa(id,{co,gr:1,...o});if(n)return G.odpowiedz(id,n);if(!spelnij(id,{co,gr:1,g:' ',...o}))G.odpowiedz(id,los(NIE.nose))},l=[T1(['el camino','droga','llevar llévame ir camino'],'¿Me llevas?',m('lleva',{pytaj:1})),T1(['señalar','wskazywać','señálame dónde enséñame'],'¿Me señalas una cosa?',m('senala',{pytaj:1})),T1(['venir conmigo','iść ze mną','ven sígueme conmigo acompáñame'],'¿Vienes conmigo?',m('za'))];
      if((G.trzymam()??G.lezyObok())!=null)l.push(T1(['llevar peso','nieść ciężar','caja ayúdame llevar esto'],'¿Me ayudas con esto?',m('coge')));if(G.wozObok(ja,16)!=null)l.push(T1(['el carro','wóz','carro empujar cargar'],'¿Me ayudas con el carro?',()=>m(G.wozMoj()!=null?'empuja':G.doWozu(G.wozObok(ja,16))!=null?'carga':'descarga')()));if(id==='luis')l.push(T1(['el tablón','tablica','pizarra tablón escribir ayúdame'],'¿Me ayudas con el tablón?',m('pizarra')));
      if(moja(id))l.unshift(T1(['ya está','to już wszystko','gracias puedes irte ya'],'Gracias, ya puedes irte.',m('libre')));l.push({es:'Nada, gracias.',pl:'Nic, dziękuję.',f:()=>{}});G.odpowiedz(id,FAVOR[id]||'Claro. ¿Qué necesitas?',null,l)}}]}
  return{slysz,zamiar,dokad,regula,host,wiesc,cel,krok,lapy,tyk,opcje,pomaga,wskazuje,zerka,opusc,stan:()=>({krotkie,gest,pcha,zal,stoi}),
    /* prośby zna też wołanie: «¡ayúdame con la caja!» to nie wypadek */jasna:t=>{for(const id of Object.keys(LUDZIE)){const z=zamiar(t,id);return!!z&&!['porfavor','gracias','donde'].includes(z.co)}return false},
    ustaw(){if(!G.gosc())S().pet={}},odeszla(i){for(const id in S().pet||{})if(S().pet[id].od===i)koniec(id,'')}}}
