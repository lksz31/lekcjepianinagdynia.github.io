/* Powroty słów poza szkołą (życzenie OP). Każde słowo, które osoba grająca poznała (P.slowa) albo oznaczyła jako trudne (P.trudne), wraca
   po 1, 3, 7 i 21 dniach w zwykłej rozmowie: sąsiad pokazuje na rzecz obok i nie pamięta nazwy, myli ją z podobną, prosi, żeby spojrzeć w jej
   stronę, albo pyta, co ktoś właśnie robi. Nikt nie ogłasza powtórki, nic nie widać na ekranie, za pomyłkę nic się nie traci.
   P.vue[słowo] = [n – ile razy z rzędu się udało, od – od kiedy wolno zapytać (godziny gry), ms – kiedy ostatnio naprawdę, 1 – trudne];
   P.vueC – kiedy padło ostatnie pytanie (prawdziwy czas). Wszystko należy do osoby, więc we dwoje każdy ma swoje słowa.
   Pytania zadaje i rozstrzyga preguntas.js (typ 'vue'), tak jak inne pytania sąsiadów. Zdania: vuelven-dane.js; lekcje wracają w repaso.js. */
import {czas} from './silnik.js';import {celuje} from './hilo.js';
import {OLVIDA,OLVIDA_,CONFUNDE,MIRA_,MIRA_OK,HACE,HAGO,BIEN,BIEN_TARDE,BIEN_CONF,BIEN_HACE,BIEN_HAGO,NO_ES,SI_ES,PISTA,PISTA_NOSE,TAMBIEN,YA,YA_HACE,YA_HAGO} from './vuelven-dane.js';
const {hypot,atan2,sin,cos,atan,tan,min,max,abs,floor}=Math;
/* przerwa w dniach gry po n udanych powrotach; dzień gry trwa pół godziny, więc liczy się też prawdziwa doba (tak samo jak w repaso.js) */
const PRZERWA=[1,3,7,21],DOBA=20*36e5,/* między pytaniami: pięć prawdziwych minut */PAUZA=5*6e4,SZUKANIE=40;
const los=l=>l[Math.random()*l.length|0],duza=t=>t&&t[0].toUpperCase()+t.slice(1),odm=(a,b)=>atan2(sin(a-b),cos(a-b));
const bez=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300\u0301\u0308]/g,'').normalize('NFC'),rodzajnik=/^(el|la|los|las) /,gole=es=>es.replace(rodzajnik,'');
/* „ces” z „cesta”: spółgłoski z początku i pierwsza samogłoska */
const poczatekSl=es=>{const s=gole(es);return (s.match(/^[^aeiouáéíóú]*(?:(?<=q)u|(?<=g)u(?=[eiéí]))?[aeiouáéíóú]/i)||[s.slice(0,2)])[0]};
const odl=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++)n.push(min(n[j-1]+1,p[j]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)));p=n}return p[b.length]};
const ZLEP=t=>t.replace(/ de el /g,' del ').replace(/ a el /g,' al ').replace(/([.!?]\s+[¿¡]*)(\p{Ll})/gu,(q,a,b)=>a+b.toUpperCase());
const NIEWIE=/^ (?:(?:pues|bueno|uy|mmm|eh|yo|ay) )*(?:no (?:lo )?se|ni idea|no tengo ni idea|no me acuerdo|no me sale|tampoco (?:lo )?se|yo tampoco|quien sabe|paso|dimelo tu) /,NIE=/^ (?:(?:pues|uy|eh|ay|mmm) )*no(?: no)? (?!se )/,TAK=/^ (?:(?:pues|uy|ay) )*(?:si|claro|creo que si|es verdad|exacto)(?: si| claro| asi es| eso es)? $/;
const INNE=/[¿?]|^ (?:hola|buenos dias|buenas tardes|buenas noches|adios|hasta luego|hasta manana|gracias|muchas gracias|perdon|perdona|repite|otra vez|mas despacio|y tu) /;

export function stworzVuelven(G){
  const {P,npc,ja,LUDZIE}=G,S=()=>G.S(),T=()=>S().dz*24+S().h,imie=id=>LUDZIE[id].i.replace(/^El /,'el ').replace(/^(Tía|Maga) /,'');
  let zeg=4,cisza=60,szuka=null,proba=0,pytam=null;
  const trudne=es=>!!P.trudne?.[es],pl=es=>P.slowa[es]||P.trudne?.[es]?.pl||'',przerwa=(n,t)=>{const p=PRZERWA[min(3,n)];return t?max(1,floor(p/2)):p};
  /* słowa z szyldów, których nikt jeszcze nie odgadł, nie wracają: sąsiad nie może ich powiedzieć */
  const wolnoS=es=>!G.tajne(es);
  /* nowe słowo wraca następnego dnia. Stary zapis nie zna tych pól: jego słowa rozkładają się na najbliższe dni, trudne najpierw */
  function dopisz(){const nowy=!P.vue,V=P.vue??={},t=T();let zm=nowy;const wpis=(es,i)=>{const tr=trudne(es)?1:0,r=V[es];if(!r){V[es]=[0,+(t+(nowy?tr?2:6+i*37%240:max(18,30-t%24))).toFixed(1),Date.now(),tr];zm=true}else if(r[3]!==tr){r[3]=tr;if(tr)r[1]=min(r[1],+(t+18).toFixed(1));zm=true}};
    let i=0;for(const es in P.slowa)wpis(es,i++);for(const es in P.trudne||{})if(!(es in P.slowa))wpis(es,i++);for(const es in V)if(!(es in P.slowa)&&!trudne(es)){delete V[es];zm=true}if(zm)G.zapisz()}
  const pora=es=>{const r=P.vue[es];return T()>=r[1]||Date.now()-r[2]>DOBA*max(1,r[0])},/* im dłużej po czasie, tym wcześniej; trudne przed innymi */waga=es=>{const r=P.vue[es],p=przerwa(r[0],r[3])*24;return(T()-r[1])/p+(r[3]?1.5:0)+(pora(es)?100:0)-r[0]*.2};
  /* v: 2 (albo true) nazwane od razu, 1 z podpowiedzią, 0 (albo false) nie */
  function wynik(es,v){dopisz();const r=P.vue[es];if(!r)return false;v=v===true?2:+v||0;/* zapomniane wraca jeszcze tego samego dnia i zaczyna prawie od nowa */r[0]=v>1?min(4,r[0]+1):v?r[0]:max(0,min(1,r[0]-1));r[1]=+(T()+(v?przerwa(r[0],r[3])*24-6:10)).toFixed(1);r[2]=Date.now();G.zapisz();return true}
  /* pytanie bez odpowiedzi nie jest pomyłką: słowo tylko trochę czeka */
  const odloz=es=>{const r=P.vue[es];if(r){r[1]=+(T()+5).toFixed(1);r[2]=Date.now();G.zapisz()}};
  /* rzecz o tej nazwie na świecie, najbliższa: {x, y, z, r, wn – w czyim domu} albo null */
  function rzecz(es){let n=null,D=1e9;for(const c of G.cele()){if(c.es!==es||!c.p||c.p.y<-90||c.gdy&&!c.gdy())continue;const d=hypot(c.p.x-ja.x,c.p.z-ja.z);if(d<D){D=d;n=c}}return n&&{x:n.p.x,y:n.p.y,z:n.p.z,r:n.r,wn:n.wn||null}}
  /* dla snów: ile słów, którym najbardziej pora wrócić */
  function paraVolver(ile=5){dopisz();return Object.keys(P.vue).filter(es=>wolnoS(es)&&pl(es)).sort((a,b)=>waga(b)-waga(a)).slice(0,ile).map(es=>({es,pl:pl(es),pora:pora(es),dificil:trudne(es),rzecz:rzecz(es)}))}

  /* ---------- co widać obok ---------- */
  const daleko=(c,q)=>hypot(c.p.x-q.x,c.p.z-q.z),polKat=()=>atan(tan(G.kam.fov*Math.PI/360)*G.kam.aspect);
  /* kąt, o jaki rzecz może leżeć w bok od rozmówcy, żeby oboje byli w kadrze rozmowy (kamera w gra.js zerka w jej stronę o najwyżej .12 albo .34) */
  const wKadrzeRozmowy=a=>{const pion=G.kam.aspect<1;return a-min(a/2,pion?.12:.34)<atan(tan((pion?81:65)*Math.PI/360)*G.kam.aspect)-.07};
  function obok(id,czekaja,kartka){const q=npc[id],a0=atan2(q.x-ja.x,q.z-ja.z),/* w rozmowie sąsiad podchodzi */dq=kartka?1.4:max(1.4,hypot(q.x-ja.x,q.z-ja.z)),oko=ja.y+1.4;
    return G.widok(new Set(czekaja)).filter(({c})=>{if(!rodzajnik.test(c.es)||c.niebo||c.hor||c.czyn)return false;const d=daleko(c,ja),e=daleko(c,q),zas=min(26,5+c.r*8);if(e<1||e>zas||d>zas+4||d<.8)return false;/* im większa rzecz, z tym dalsza się na nią pokazuje */
      if((c.p.y-(ja.y+1.4))/d<-.55)return false;/* ucho sąsiada albo własna łapa to nie jest „to tam” */if(Object.values(npc).some(o=>daleko(c,o)<(o.h||1)*.5&&abs(c.p.y-o.y)<2))return false;
      const a=atan2(c.p.x-ja.x,c.p.z-ja.z),b=abs(odm(a,a0));/* rozmówca nie może jej zasłaniać */if(d>dq-.3&&b<atan(.5/dq)&&(c.p.y-oko)/d<(q.y+q.h-oko)/dq+.12)return false;
      return kartka?wKadrzeRozmowy(b):abs(odm(a,ja.k))<polKat()*.85}).map(q=>q.c)}
  /* nazwa, którą łatwo pomylić: znane słowo tego samego rodzaju, brzmiące podobnie */
  function podobne(es){const [ro]=es.match(rodzajnik),a=bez(gole(es));let n=null,D=.62;for(const b in P.slowa){if(b===es||!b.startsWith(ro)||b.split(' ').length>2||!wolnoS(b))continue;const s=bez(gole(b)),d=odl(a,s)/max(a.length,s.length)-(s[0]===a[0]?.08:0);if(d<D){D=d;n=b}}return n}
  const F=(t,V,o={})=>{const n=V.es.startsWith('tener ')?V.w||V.es:V.es,p={n,N:duza(n),np:pl(V.es).replace(/ \(.*\)$/,''),s:poczatekSl(V.w||V.es),z:V.zd?.[0],...V.f,...o};let es=ZLEP(' '+t[0].replace(/\{(\w+)\}/g,(q,k)=>p[k]??'')).trim();const p2={...p,z:V.zd?.[1]};let w=t[1].replace(/\{(\w+)\}/g,(q,k)=>p2[k]??'');return[duzaZ(es),duzaZ(w)]},duzaZ=t=>t.replace(/^([¿¡«„…\s]*)(\p{L})/u,(q,a,b)=>a+b.toUpperCase());

  /* ---------- pytanie ---------- */
  const spokoj=()=>window.VUELVEN||cisza<=0&&!(abs(Date.now()-(P.vueC||0))<PAUZA);
  /* kto pracuje na widoku i czy to, co robi, jest słowem, któremu pora wrócić */
  const robi=(j,cz)=>{const q=npc[j],v=q?.zaj&&q.zajS>.5&&q.jest?q.zaj.v?.[0]:null;return v&&cz.has(v)&&/ está [^ ]*ndo/.test(q.zaj.zd?.[0]||'')?v:null};
  const gerundio=zd=>zd[0].replace(/^.*? está /,'').replace(/\.$/,'');
  /* pytanie sąsiada id albo null. kartka: rozmowa się otwiera; bez niej sąsiad odzywa się sam, z daleka */
  function dla(id,kartka){if(!P.vue||szuka||!spokoj()||!G.wolno(id))return null;const t=performance.now();/* obraz przegląda się najwyżej raz na kilka sekund */if(t-proba<(kartka?0:4000)&&!window.VUELVEN)return null;proba=t;
    const cz=Object.keys(P.vue).filter(es=>pora(es)&&wolnoS(es)&&pl(es)).sort((a,b)=>waga(b)-waga(a));if(!cz.length)return null;const q=npc[id],zb=new Set(cz);if(!kartka&&(q.ide||0)>.4)return null;
    const l=[];/* czasowniki: sąsiad pyta o kogoś w pobliżu albo o własną robotę */
    {const v=robi(id,zb);if(v)l.push({es:v,typ:'hago',zd:q.zaj.zd,t:HAGO,f:{g:gerundio(q.zaj.zd)}})}
    for(const j in npc)if(j!==id&&LUDZIE[j]&&hypot(npc[j].x-ja.x,npc[j].z-ja.z)<16&&abs(odm(atan2(npc[j].x-ja.x,npc[j].z-ja.z),ja.k))<polKat()*.9&&!G.zaSciana(npc[j])){const v=robi(j,zb);if(v)l.push({es:v,typ:'hace',zd:npc[j].zaj.zd,t:HACE,f:{i:imie(j)},p:{x:npc[j].x,y:npc[j].y+npc[j].h*.6,z:npc[j].z}})}
    /* słowa bez rzeczy (sin-foto.js) wracają w swojej sytuacji */const s=G.sin?.()?.vuelve(id,zb);if(s)l.push({typ:'sin',...s});
    for(const c of obok(id,cz,kartka))l.push({es:c.es,typ:'cosa',p:{x:c.p.x,y:c.p.y,z:c.p.z},r:c.r,c});
    if(!l.length)return null;/* rzecz dokładnie za sąsiadem ustępuje tym z boku: lepiej widać, na co pokazuje */const a0=atan2(q.x-ja.x,q.z-ja.z),rz=o=>cz.indexOf(o.es)+(o.typ==='cosa'&&abs(odm(atan2(o.p.x-ja.x,o.p.z-ja.z),a0))<.22?12:0);l.sort((a,b)=>rz(a)-rz(b));const V=l[0],n=P.vue[V.es][0];
    if(V.typ==='cosa'){const bok=abs(odm(atan2(V.p.x-ja.x,V.p.z-ja.z),ja.k))>.2,m=n&&!V.c.duzy?podobne(V.es):null;/* pierwszy powrót: wystarczy rozpoznać; potem trzeba nazwać */if(!kartka&&!n&&!trudne(V.es)&&bok&&V.r>=.25&&window.VUELVEN!=='nazwa')Object.assign(V,{typ:'mira',t:MIRA_});else if(m&&Math.random()<.5)Object.assign(V,{typ:'conf',t:CONFUNDE,m,f:{m,mp:pl(m)}});else V.t=OLVIDA[id]&&Math.random()<.6?[OLVIDA[id]]:OLVIDA_}
    delete V.c;V.q=F(los(V.t),V);V.pr=0;P.vueC=Date.now();odloz(V.es);if(V.typ==='mira')szuka={id,V,t:0,na:0};else pytam={id,V};pokaz(id,V,7);return V}
  const pokaz=(id,V,s)=>{if(V.g)G.zrob('pet',{id,co:'gest',g:V.g});if(V.p&&V.typ!=='mira')G.zrob('pet',{id,co:'reka',x:+V.p.x.toFixed(1),z:+V.p.z.toFixed(1),y:+V.p.y.toFixed(1),s})};

  /* ---------- odpowiedź: {es, lub, kon} albo null, gdy to nie jest odpowiedź ---------- */
  const lematy=t=>t.split(/\s+/).flatMap(x=>G.Slownik.znajdz(x).map(h=>h.l));
  function pada(V,t){const g=' '+bez(t).replace(/[^a-zñ ]+/g,' ').replace(/\s+/g,' ').trim()+' ',c=bez(gole(V.es));/* słowo bez rzeczy: „frío” wystarczy za „tener frío”, ale „por” to za mało */if(V.typ==='sin')return V.ok?.test(g.replace(/ñ/g,'n'))||g.includes(' '+c+' ')||lematy(t.toLowerCase().replace(/[^\p{L} ]+/gu,' ').trim()).includes(V.es);/* „el saco” wystarczy za „el saco de harina” */if([c,c.split(' ')[0]].some(w=>w.length>2&&g.includes(' '+w+' '))||V.ok?.test(g))return true;const l=lematy(t.toLowerCase().replace(/[^\p{L} ]+/gu,' ').trim());if(l.includes(V.es))return true;return g.trim().split(' ').length<5&&G.trafia([g.trim().replace(/^(?:es|son|se llama|se llaman|no es|creo que es) /,'')],V.es)}
  const koniec=(V,v)=>{wynik(V.es,v);if(pytam)G.opusc(pytam.id);pytam=null};
  function odpowiedz(V,teksty,luz){const w=(t,o)=>({es:F(t,V,o)[0],lub:0}),hago=V.typ==='hago',hace=V.typ==='hace';
    for(const t of teksty)if(pada(V,t)){const po=V.pr>0;koniec(V,po?1:2);return{...w(los(V.dobrze||(hago?BIEN_HAGO:hace?BIEN_HACE:po?BIEN_TARDE:V.typ==='conf'?BIEN_CONF:BIEN))),lub:.4,kon:1}}
    /* zdanie o czymś innym to nie jest próba odgadnięcia słowa: bez podpowiedzi, słowo czeka dalej */const t=teksty[0],g=' '+bez(t).replace(/[^a-zñ¿? ]+/g,' ').replace(/\s+/g,' ').trim()+' ',nw=NIEWIE.test(g)||/ (?:como se (?:llama|dice)|que es eso) /.test(g.replace(/[¿?]/g,' ')),tem=G.tematy(t).find(q=>q.r!=='n'&&rodzajnik.test(q.l))?.l,x=tem&&g.trim().split(' ').length<7?tem:null;
    if(!nw&&(INNE.test(g)||!(V.typ==='conf'&&(NIE.test(g)&&g.trim().split(' ').length<4||TAK.test(g)))&&!celuje('vue',t)))return null;
    if(V.typ==='conf'&&!V.pr&&!nw){if(NIE.test(g)&&!x)return w(NO_ES);if(TAK.test(g)||x===V.m){V.pr=1;return w(SI_ES)}}
    if(!nw&&!x&&!luz)return null;
    if(V.pr++){koniec(V,0);return{...w(los(V.ya||(hago?YA_HAGO:hace?YA_HACE:YA))),kon:1}}
    if(nw)return w(los(PISTA_NOSE));
    /* padła nazwa innej rzeczy, która stoi tuż obok wskazanej */
    if(x&&V.p&&V.typ!=='sin'&&V.typ!=='hace'&&G.cele().some(c=>c.es===x&&c.p&&hypot(c.p.x-V.p.x,c.p.y-V.p.y,c.p.z-V.p.z)<2.2+(V.r||0)))return w(TAMBIEN,{x});
    return x?w(PISTA[0],{X:x}):w(PISTA[1])}

  /* ---------- co klatkę ---------- */
  function tyk(dt){if(!G.gram())return;if((zeg-=dt)<=0){zeg=5;dopisz()}if(!G.otwarte())cisza-=dt;else cisza=max(cisza,20);
    /* w rozmowie widać i sąsiada, i to, na co pokazuje */
    if(pytam){const w=G.rozmowca();if(w===pytam.id){if(!pytam.byl){pytam.byl=1;pokaz(pytam.id,pytam.V,7);/* rzecz poza kadrem: wzrok na chwilę idzie za łapą sąsiada */const p=pytam.V.p,q=npc[w];if(p&&!wKadrzeRozmowy(abs(odm(atan2(p.x-ja.x,p.z-ja.z),atan2(q.x-ja.x,q.z-ja.z)))))ja.zerka={p,do:czas.value+2.2}}if(pytam.V.p&&!ja.patrzTez)ja.patrzTez=pytam.V.p}else if(pytam.byl){pytam.byl=0}}
    if(!szuka)return;const {V,id}=szuka,q=npc[id];szuka.t+=dt;if(G.otwarte()||hypot(q.x-ja.x,q.z-ja.z)>20||ja.jask){if(szuka.t<SZUKANIE&&G.otwarte()&&G.rozmowca()!==id)return;szuka=null;return}
    const o=G.kam.position,d=hypot(V.p.x-o.x,V.p.y-o.y,V.p.z-o.z),w=G.wzrok(),k=Math.acos(min(1,((V.p.x-o.x)*w.x+(V.p.y-o.y)*w.y+(V.p.z-o.z)*w.z)/d));szuka.na=k<atan(V.r/d)+.07?szuka.na+dt:0;
    if(szuka.t>1.2&&szuka.na>1.1){szuka=null;wynik(V.es,2);const l=los(MIRA_OK);G.lubGo(id,.3);G.rzuca(id,l[0],l[1])}else if(szuka.t>SZUKANIE){szuka=null;wynik(V.es,0)}}
  return{tyk,dla,odpowiedz,paraVolver,wynik,/* nikt już nie czeka na odpowiedź */przepadlo(){pytam=null},slowa:V=>[V.es,gole(V.es),...(V.m?[V.m,'no']:[]),'no lo sé'],stan:()=>({vue:P.vue,pytam,szuka,cisza,pora:P.vue?Object.keys(P.vue).filter(pora):[]}),dopisz}}
