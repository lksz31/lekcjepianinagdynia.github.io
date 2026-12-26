/* Rozmowa w kilka osób (corro: ludzie w kółku) i sympatia, którą widać.
   – Kto stoi blisko, słyszy rozmowę innej osoby grającej z mieszkańcem i może się w nią włączyć: odezwać się albo go dotknąć. Obie osoby
     mają wtedy na kartce to samo, a mieszkaniec odwraca się do tej, która mówi. Każda pracuje na własną sympatię (P.lub), a jej stopień
     (S.lb: −2…2) znają wszyscy, żeby u każdego mieszkaniec zachowywał się tak samo.
   – Mieszkaniec, który stoi obok, sam wtrąca zdanie. Żeby pytać dalej jego, wystarczy zacząć od jego imienia.
   – Kogo lubi, do tego macha z daleka, podchodzi bliżej i długo patrzy w oczy; kogo nie lubi, przed tym cofa się o krok, staje bokiem
     z założonymi rękami, ucieka wzrokiem i odpowiada krótko. Żadnych liczb ani ikon. */
const {hypot,atan2,sin,cos,min,max,abs,exp}=Math;
/* sympatia → stopień: −2 nie cierpi, −1 nie lubi, 0 zwyczajnie, 1 lubi, 2 bardzo lubi */
export const stopien=l=>l>=7?2:l>=3?1:l<=-6?-2:l<=-2?-1:0;
const DOLACZ={1:['¡Ven, ven! Hay sitio para todos.','Acércate. Hablamos de cosas sencillas.'],0:['Hola. Estábamos hablando un poco.','Acércate, si quieres.'],'-1':['Estábamos hablando nosotros. Pero bueno.','Ah. Tú también. Bueno.']},
  DALEJ=['¿Y tú qué dices?','¿Y tú qué piensas?','¿Tú también lo crees?'];
/* „hablábamos del pan”: el → del */
export const oCzyms=l=>('de '+l).replace(/^de el /,'del ');
export function stworzCorro(G){
  const {npc,ja,P,osoby,LUDZIE,$,el}=G,uw={},krag={},mach={},teraz=()=>performance.now()/1000;let ost={t:'',c:0},kol=[],wyslane='',zeg=2,wtr=-99,nap=[],byla=null;
  const moja=()=>!$('mowa').hidden&&LUDZIE[ja.rozmowca]?ja.rozmowca:null,wolna=()=>$('mowa').hidden?null:$('mowa').dataset.wolna||null;
  /* kto teraz rozmawia z tą postacią: numery osób grających */
  const uczestnicy=id=>[...(moja()===id?[G.nr()]:[]),...Object.keys(osoby).filter(i=>osoby[i].r===id&&osoby[i].jest!==false&&hypot(osoby[i].x-npc[id].x,osoby[i].z-npc[id].z)<9).map(Number)];
  const poziom=(id,j=G.nr())=>j===G.nr()?stopien(P.lub?.[id]||0):+(G.S().lb?.[j]?.[id]||0);
  const gdzie=j=>j===G.nr()?ja:osoby[j],osobaPrzy=(q,d)=>{let n=null,D=d;for(const j of[G.nr(),...Object.keys(osoby).map(Number)]){const p=gdzie(j);if(!p||j!==G.nr()&&p.jest===false||j===G.nr()&&ja.jask)continue;const e=hypot(p.x-q.x,p.z-q.z)+abs((p.y||0)-q.y)*.6;if(e<D){D=e;n={j,p,d:e}}}return n};
  const wRozmowie=id=>uczestnicy(id).length>0||(krag[id]?.do||0)>teraz();
  /* do kogo mieszkaniec jest zwrócony: do tego, kto ostatnio mówił; ktoś z kółka słucha tego, kto właśnie mówi */
  function uwaga(id){const u=uczestnicy(id);if(!u.length){const k=krag[id];if(!k||k.do<teraz())return null;const g=npc[k.przy];if(g?.mowi>0)return{x:g.x,z:g.z,y:g.y+g.h*.8,j:null};const p=osobaPrzy(npc[id],7);return p&&wzrokNa(p.j)}
    const w=uw[id],j=w&&teraz()-w.c<14&&u.includes(w.j)?w.j:u[0],mow=Object.keys(krag).find(i=>i!==id&&krag[i].przy===id&&krag[i].do>teraz()&&npc[i]?.mowi>0);if(mow)return{x:npc[mow].x,z:npc[mow].z,y:npc[mow].y+npc[mow].h*.8,j:null,bok:1,do:wzrokNa(j)};return wzrokNa(j)}
  const wzrokNa=j=>{const p=gdzie(j);return p&&{x:p.x,z:p.z,y:(p.y||0)+(j===G.nr()?ja.oczy:1.1),j}};

  /* ---------- ciało: gdzie stoi, dokąd patrzy, co robią ręce ---------- */
  const znak=id=>(id.length+id.charCodeAt(0))%2?1:-1;
  /* o ile odwraca się od tego, kogo nie lubi */
  const bokiem=(id,j)=>{const s=j===null?0:poziom(id,j);return s<0?znak(id)*(s<-1?1.05:.62):0};
  const wolne=(q,x,z)=>{const y=G.grunt(x,z,q.y+.4);if(abs(y-q.y)>.22)return false;for(const o of G.przeszkody()){const r=o.r+.24;if(abs(o.x-x)<r&&abs(o.z-z)<r&&hypot(o.x-x,o.z-z)<r&&hypot(o.x-q.x,o.z-q.z)>.05&&hypot(o.x-x,o.z-z)<hypot(o.x-q.x,o.z-q.z))return false}return true};
  /* kto lubi, podchodzi na wyciągnięcie ręki; kto nie lubi, cofa się. Zwraca, jak żywo idzie */
  function podejdz(id,q,u,dt){if(!u||u.j===null||q.wDomu||q.iz||q.dom||q.siad||q.y>G.grunt(q.x,q.z,q.y+.4)+.3)return 0;const s=poziom(id,u.j);if(!s)return 0;const a=u.x-q.x,b=u.z-q.z,d=hypot(a,b)||1;if(d>3.6||s>0&&d<1.42||s<0&&d>2.15)return 0;
    const v=min(.55,abs(d-(s>0?1.38:2.2))*1.6+.08)*dt*(s>0?1:-1),x=q.x+a/d*v,z=q.z+b/d*v;if(!wolne(q,x,z))return 0;q.x=x;q.z=z;q.y=G.grunt(x,z,q.y+.4);q.krok+=abs(v)*2.6;return .32}
  /* powitanie i pożegnanie ręką: tylko z wolnymi rękami, raz na jakiś czas */
  function zauwaz(id,q){if(q.zaj||q.siad||q.cel||q.iz||q.wDomu||q.drzem||q.tr&&q.za||wRozmowie(id)||q.jest===false)return;const n=osobaPrzy(q,15);if(!n||n.d<5||poziom(id,n.j)<1)return;const k=id+n.j,t=teraz();if(t<(mach[k]||0))return;const a=atan2(n.p.x-q.x,n.p.z-q.z)-q.k;if(cos(a)<.25)return;/* przez dom się nie macha */if(n.j===G.nr()&&G.zaSciana(q))return;mach[k]=t+170;q.mach=1.9;q.machDo=n.j}
  function lapy(id,q,t,dt){const C=q.b?.chw;if(!C||!q.jest)return;const h=q.h/q.s,u=uczestnicy(id).length?uwaga(id):null,s=u&&u.j!==null?poziom(id,u.j):0,wolneRece=!q.zaj&&!q.siad&&!q.cel&&!(q.zajS>.05);
    q.mach=max(0,(q.mach||0)-dt);const m=q.mach>0&&wolneRece?min(1,q.mach*4,(1.9-q.mach)*5):0;if(m>.01){C[1].p.set((-.27-.09*sin(t*10.5))*h,(.86-.02*abs(cos(t*10.5)))*h,.12*h);C[1].w=max(C[1].w,m)}
    q.zlo=(q.zlo||0)+((s<0&&wolneRece?1:0)-(q.zlo||0))*(1-exp(-dt*4));if(q.zlo>.02&&!m){for(const i of[0,1]){C[i].p.set((i?1:-1)*.045*h,(.45+i*.045)*h,(.25+i*.03)*h);C[i].w=max(C[i].w,q.zlo)}q.bylZly=1}else if(q.bylZly){q.bylZly=0}}
  /* oczy: {cel, na, poza} – na kogo i jak długo się patrzy, zanim wzrok ucieknie */
  function oczy(id,q){const u=uwaga(id);if(!u)return null;const s=u.j===null?0:poziom(id,u.j);return{p:u,ja:u.j===G.nr(),s,na:s<0?.5:s>0?3.6:2.2,poza:s<0?2.4:s>0?.3:.5,w:s<0?[[znak(id)*(.5+Math.random()*.4),-.1+Math.random()*.2]]:null}}

  /* ---------- co kto usłyszał ---------- */
  /* zdanie z mojej rozmowy idzie do pozostałych; to samo zdanie zgłoszone dwa razy liczy się raz */
  function powiedziane(kto,es,pl='',o={}){const id=o.przy||moja()||kto;if(!kto&&id){uw[id]={j:G.nr(),c:teraz()}}if(o.do!==undefined&&id)uw[id]={j:o.do,c:teraz()};if(G.obecni().length<2)return;const k=(kto||'')+es,t=teraz();if(ost.t===k&&t-ost.c<3)return;ost={t:k,c:t};
    G.zrob('slych',{kto,es,pl,r:id,do:o.do,k:kto&&kto===id?G.Pytania().kontekst(id):undefined})}
  /* od – numer osoby, która prowadzi rozmowę */
  function slyszy(od,q){const o=osoby[od];if(!o||!G.gram())return;const d=hypot(o.x-ja.x,o.z-ja.z);if(d>18||abs((o.y||0)-ja.y)>4)return;const id=LUDZIE[q.r]?q.r:q.kto,m=q.kto&&npc[q.kto];
    if(id&&npc[id]){uw[id]={j:q.do!==undefined&&q.do!==null?q.do:od,c:teraz()};if(q.k&&d<9)G.Pytania().kontekst(id,q.k);if(q.kto&&q.kto!==id)krag[q.kto]={do:teraz()+26,przy:id}}if(m)m.mowi=max(m.mowi,min(7,.7+q.es.length*.055));
    const w={od,q,d,id,c:teraz()};if(wolna()&&id===wolna()){kol.push(w);return}if(G.otwarte())return;napis(w)}
  const linia=(od,q)=>[el('p','kto',q.kto?LUDZIE[q.kto].i:G.imie(od)),G.esT(q.es)];
  function napis({od,q,d}){const n=$('napis'),t=Date.now();nap=[...nap.filter(x=>t-x.t<9000),{t,q,od}].slice(-2);const l=nap.flatMap(x=>linia(x.od,x.q));G.pokazNapis(l,3800+q.es.length*70,()=>{nap=[]});
    /* głos mieszkańca niesie się coraz ciszej; mojej rozmowy ani książki nie przerywa */if(q.kto&&!G.Lektor().trwa()&&d<15){const e=l.at(-1);e.dataset.czyta=1;G.Lektor().mow(q.es,q.kto,{glosno:max(.12,min(1,1.12-d/14)),slowo:(a,b)=>{G.czytaNapis(a,b);if(a>=0&&npc[q.kto])npc[q.kto].mowi=.6}})}}
  /* ta sama rozmowa jest otwarta u mnie: na mojej kartce staje to, co padło teraz, a moje niedokończone zdanie zostaje */
  function naKartce({od,q}){const k=$('mowa').querySelector('.kwestia');if(!k)return;const h=k.querySelector('#mKto');for(const b of $('mowa').querySelectorAll('[data-tl]'))b.remove();
    if(!q.kto){const p=el('p','moje',q.es);p.lang='es';k.dataset.kto=od;k.replaceChildren(el('p','kto',G.imie(od)),p);return}
    const e=G.esT(q.es),cudze=k.dataset.kto!==undefined&&!k.querySelector('.obok')?[...k.querySelectorAll('.kto,.moje')].slice(0,2):[];
    if(q.kto===wolna()){const n=el('h2','maly',h?h.textContent:LUDZIE[q.kto].i);n.id='mKto';k.replaceChildren(...cudze,n,e)}else{const n=el('h2','maly obok',LUDZIE[q.kto].i);k.append(n,e)}delete k.dataset.kto;
    for(const x of k.querySelectorAll('[data-czyta]'))delete x.dataset.czyta;const pisze=[...$('mowa').querySelectorAll('input')].some(i=>i.value.trim())||G.wPolZdania();if(pisze)return;e.dataset.czyta=1;
    if(G.Lektor().mow(q.es,q.kto,{slowo:(a,b)=>{G.czytaKartke(a,b);if(a>=0&&npc[q.kto])npc[q.kto].mowi=.6}}))G.Sluch().poGlosie()}

  /* ---------- włączenie się do cudzej rozmowy ---------- */
  const inni=id=>uczestnicy(id).filter(j=>j!==G.nr());
  function dolacz(id){if(!inni(id).length)return null;const s=poziom(id),k=G.Pytania().kontekst(id),l=DOLACZ[s>0?1:s<0?-1:0];uw[id]={j:G.nr(),c:teraz()};
    if(k?.t&&s>=0)return`${s>0?'¡Ven, ven!':'Hola.'} Hablábamos ${oCzyms(k.t)}. ¿Y a ti te gusta${/^l[oa]s /.test(k.t)?'n':''}?`;return l[Math.random()*l.length|0]}
  /* po odpowiedzi mieszkaniec pyta czasem tę drugą osobę; częściej tę, którą lubi, nigdy tę, której nie lubi */
  function podaj(id){const l=inni(id).filter(j=>poziom(id,j)>=0);if(!l.length)return null;const j=l.sort((a,b)=>poziom(id,b)-poziom(id,a))[0];if(Math.random()>(window.WTRACA||(poziom(id,j)>0?.5:.3)))return null;return{j,es:DALEJ[Math.random()*DALEJ.length|0]}}
  /* mieszkańcy obok: kto może się wtrącić */
  const obok=id=>{const a=npc[id];return Object.keys(LUDZIE).filter(i=>{const b=npc[i];return i!==id&&b&&b.jest!==false&&!b.siadQ&&!b.drzem&&!b.lt&&!b.stol&&!b.lodz&&hypot(a.x-b.x,a.z-b.z)<4.4&&abs(a.y-b.y)<1.2&&G.razem(b)&&!G.zajety(i)&&!inni(i).length}).sort((i,j)=>hypot(npc[i].x-a.x,npc[i].z-a.z)-hypot(npc[j].x-a.x,npc[j].z-a.z))};
  function wtraca(id,co){const t=teraz();if(!window.WTRACA&&t-wtr<45)return null;for(const i of obok(id)){const s=poziom(i);if(s<0||Math.random()>(window.WTRACA||(co.os===i?.95:s>0?.6:.4)))continue;const z=G.Pytania().wtraca(i,{...co,id});if(!z)continue;wtr=t;krag[i]={do:t+30,przy:id};return{id:i,es:z.es,k:z.k}}return null}
  /* wtrącone zdanie staje pod odpowiedzią, kiedy ta już wybrzmi; potem kolej na osobę grającą */
  function dopowiedz(w,k,dalej){if(!k.isConnected||$('mowa').hidden)return dalej();const e=G.esT(w.es);for(const x of k.querySelectorAll('[data-czyta]'))delete x.dataset.czyta;e.dataset.czyta=1;k.append(el('h2','maly obok',LUDZIE[w.id].i),e);npc[w.id].mowi=2;/* obie twarze mieszczą się w obrazie */ja.patrzTez=npc[w.id];krag[w.id]={do:teraz()+30,przy:moja()||w.id};powiedziane(w.id,w.es,'',{przy:moja()});
    if(!G.Lektor().mow(w.es,w.id,{slowo(a,b){G.czytaKartke(a,b);if(a>=0)npc[w.id].mowi=.6},koniec(){dalej()}}))dalej()}
  /* «Paco, ¿y tú?»: zdanie zaczyna się od imienia kogoś, kto stoi w kółku */
  function doKogo(t,id){const z=G.uszy().zImienia(t);if(!z||z.id===id||!z.t.trim())return null;if(!obok(id).includes(z.id)&&!(krag[z.id]?.do>teraz()))return null;/* „Paco es simpático” to zdanie o nim, a nie do niego */if(/^(es|esta|está|tiene|vive|hace|trabaja|dice|era|no es|no está)\b/i.test(z.t.trim()))return null;return z}
  function przejdz(id){krag[ja.rozmowca]={do:teraz()+22,przy:id};delete krag[id]}

  return{/* ktoś do niego idzie: staje i czeka */czeka(id,s){krag[id]={do:teraz()+s,przy:null}},/* kto stoi obok rozmówcy i słucha */przyKims(id,przy){krag[id]={do:teraz()+1.2,przy}},osobaNr:j=>{const p=gdzie(j);return p&&{x:p.x,z:p.z,y:p.y||0,j}},pole(){const id=moja();return id?{r:id}:{}},uczestnicy,poziom,stopien:id=>poziom(id),wRozmowie,uwaga,bokiem,podejdz,oczy,lapy,osobaPrzy,powiedziane,slyszy,dolacz,podaj,wtraca,dopowiedz,doKogo,przejdz,inni,obok,
    pozegnaj(id){if(npc[id]&&poziom(id)>0&&!npc[id].zaj){npc[id].mach=1.9;mach[id+G.nr()]=teraz()+170}},
    /* reguła u gospodarza: stopnie sympatii danej osoby */
    regula(kto,d){const o={};for(const i in d.l||{})if(LUDZIE[i])o[i]=max(-2,min(2,d.l[i]|0));(G.S().lb??={})[kto]=o},
    tyk(dt){const m=wolna();if(m!==byla){if(byla&&!m&&npc[byla])this.pozegnaj(byla);byla=m}if(kol.length&&!G.Lektor().trwa()){const w=kol.shift();if(teraz()-w.c<25&&wolna()===w.id)naKartce(w)}
      if((zeg-=dt)>0)return;zeg=.5;for(const id in LUDZIE)if(npc[id]?.b)zauwaz(id,npc[id]);
      if(G.obecni().length<2){wyslane='';return}const l={};for(const id in P.lub||{}){const s=stopien(P.lub[id]);if(s)l[id]=s}const k=JSON.stringify(l);if(k!==wyslane){wyslane=k;G.zrob('lb',{l})}},
    stan:()=>({uw,krag,kol:kol.length,nap:nap.length})}}
