/* Partia w litery: rozmowa przed grą, siadanie do stołu, przeciąganie płytek, ruchy mieszkańca i wspólna gra kilku osób.
   Reguły są w litery.js, wygląd stołu w stol.js. */
import {POZ,NAZWA,GRACZE_L,ZLOTE,GADKI,rodz} from './litery-dane.js';
import {N,CELE,norm,nowa,dobierz,dosiadz,odsun,odprosz,mieszkaniec,ocen,miejsca,ruchy,ruchMieszkanca,poloz,wynik,dwujezyczny,tasuj,zeZnaczeniem} from './litery.js';
const {max,min,hypot}=Math,kopia=q=>JSON.parse(JSON.stringify(q));
export function stworzLitery(G){
  const {P,el,gzik,esT,esB,mow,poznaj,kilka,kartka,wizja,DZ,LUDZIE,npc}=G,$=G.$;const L=P.lit??={poz:0,wyg:{},gier:0,gra:null};if(L.gra&&!L.gra.r)L.gra=null;
  const sek=$('litery');let slownik=null,dw=null,zasob=null,laduje=null;
  let reka=[],wyb=null,wymTryb=false,zajete=false,tekst=['',''],pod=null,wiad='',chw=null,palce=new Map(),szcz=0,nad='';
  let stol=null,gdzieStol=null,wsp=null,ja=0,plansza=[],inni=[[],[],[],[]],zegary=new Set(),widoki={},powiad={};
  const g=()=>wsp?wsp.g:L.gra,wl=()=>wsp?wsp.wl:G.nr(),znaczy=s=>dw.get(s),imieN=id=>LUDZIE[id].i,imie=i=>{const k=g().kto[i];return i===ja?'tú':k.npc?imieN(k.npc):k.i};
  const moja=()=>!!g()&&g().kolej===ja&&!zajete&&!!stol&&!stol.czyZwija(),pozniej=(f,ms)=>{const id=setTimeout(()=>{zegary.delete(id);f()},ms);zegary.add(id);return id};
  const wczytaj=()=>laduje??=import('./slownik-es.js').then(m=>{slownik=m.slownik();dw=dwujezyczny(G.inne());for(const k of dw.keys())if(k.length>1)slownik.add(k);zasob=[0,1,2,3,4,5].map(n=>[...dw].filter(([k,v])=>k.length>1&&k.length<9&&v[2]<=n).map(q=>q[0]))}).catch(e=>{laduje=null;throw e});
  const poziomZ=n=>Object.keys(GRACZE_L).filter(i=>GRACZE_L[i]===n&&!/^(quique|salva|nuria|remedios)$/.test(i)),brakSl=()=>kartka('El diccionario no se abre. Comprueba tu conexión y prueba otra vez.');

  /* ---------- rozmowa przed partią: trzy słowa, których nie widać na zdjęciach ---------- */
  function zagraj(id){wczytaj().catch(()=>{});const n=GRACZE_L[id],w0=stolZ(id);
    if(w0!==null)return mow(id,'Estoy jugando. ¿Te sientas con nosotros?',`Właśnie gram, przy stole siedzi ${G.imie(w0)}. Dosiądziesz się?`,[{es:'Sí, me siento.',pl:'Tak, dosiadam się.',f:()=>dolacz(w0)},{es:'Solo miro.',pl:'Tylko popatrzę.',f:()=>{}}]);
    if(g()?.id===id)return mow(id,'¿Seguimos donde lo dejamos?','Gramy dalej od miejsca, w którym przerwaliśmy?',[{es:'Sí, seguimos.',pl:'Tak, gramy dalej.',f:otworz},{es:'No, una partida nueva.',pl:'Nie, zacznijmy nową.',f:()=>{L.gra=null;zagraj(id)}},{es:'Ahora no.',pl:'Nie teraz.',f:()=>{}}]);
    if(n>L.poz){const w=poziomZ(L.poz).map(imieN).join(' o '),wp=poziomZ(L.poz).map(imieN).join(' lub ');return mow(id,`Me encanta jugar, pero primero tienes que ganar en el nivel ${POZ[L.poz]}: ${w}.`,`Uwielbiam tę grę, ale najpierw wygraj na poziomie ${POZ[L.poz]}: ${wp}.`,[{es:'Volveré.',pl:'Wrócę.',f:()=>{}}])}
    const zn=ZLOTE[id].filter(z=>!(rodz(z[0]) in P.slowa)),l=tasuj([...zn]).concat(tasuj(ZLOTE[id].filter(z=>rodz(z[0]) in P.slowa))).slice(0,3),ws=GADKI.wst[L.gier%GADKI.wst.length];
    const ucz=i=>{if(i>=l.length)return zacznij(id,l.map(z=>norm(z[0])),obok);const [es0,pl,z,zp]=l[i],es=rodz(es0);mow(id,z,zp,[{es,pl:`znaczy: ${pl}. Powtórz to słowo.`,tem:[es,pl,''],nieMow:1,f:()=>{poznaj(es,pl,null,true);DZ.slowo();ucz(i+1)}}])};let obok=[];
    mow(id,ws[0]+' Antes, tres palabras de oro.',ws[1]+' Najpierw trzy złote słowa. Kto je ułoży, dostaje podwójne punkty.',[{es:'¡Vamos!',pl:'Zaczynajmy.',f:()=>{const k=G.goscie(id);if(!k.length)return ucz(0);const im=k.map(imieN),z=o=>()=>{obok=o;for(const q of o)G.rzuca(q,'¡Ya voy!','Już idę!');ucz(0)};
      mow(id,'¿Jugamos tú y yo, o llamamos a alguien más?','Gramy we dwoje czy kogoś zawołamy?',[{es:'Tú y yo.',pl:'Ty i ja.',f:z([])},{es:`Que venga también ${im[0]}.`,tem:[im[0],im[0],''],pl:`Zawołajmy jeszcze: ${im[0]}.`,f:z([k[0]])},...(k[1]?[{es:`Que venga también ${im[1]}.`,tem:[im[1],im[1],''],pl:`Zawołajmy jeszcze: ${im[1]}.`,f:z([k[1]])},{es:`Que vengan ${im[0]} ${/^h?i/i.test(im[1])?'e':'y'} ${im[1]}.`,tem:['todos juntos','wszyscy razem','todos juntos cuatro'],pl:`Zawołajmy: ${im[0]} i ${im[1]}.`,f:z([k[0],k[1]])}]:[])])}},{es:'Más tarde.',pl:'Później.',f:()=>{}}])}
  function zacznij(id,zl,obok=[]){if(g()&&g().id!==id)kartka(`Has dejado la partida con ${imieN(g().id)}.`);wczytaj().then(()=>{L.gra=nowa(id,zl,{nr:G.nr(),i:P.imie||'Visita'},obok);L.gier++;if(L.zacz===id){L.gra.kolej=1;L.zacz=''}G.zapisz();otworz()}).catch(brakSl)}
  function otworz(){wczytaj().then(()=>{const q=L.gra;if(!q)return;wsp=null;ja=0;q.kto[0].nr=G.nr();const blisko=q.kto.some((k,i)=>i>1&&k.npc)?G.goscie(q.id,99):[];for(const k of q.kto.slice(2))if(k.npc){if(!blisko.includes(k.npc))odprosz(q,k.npc)}else if(!G.obecni().includes(k.nr))odsun(q,k.nr);const m=G.miejsce(q.id);if(!m)return kartka('Aquí no cabe la mesa.');usiadz(m);oglos()}).catch(brakSl)}
  /* dosiadanie się do cudzej partii */
  function dolacz(w){wczytaj().then(()=>{const s=(G.S().lit||{})[w];if(!s)return kartka('Esta partida ya ha terminado.');if(L.gra)G.zapisz();wsp={wl:w,g:kopia(s.g),m:s.m,czeka:!s.g.kto.some(k=>k.nr===G.nr())};if(wsp.czeka)return G.zrob('lit',{wl:w,siada:1,i:P.imie});siadzGosc()}).catch(brakSl)}
  function siadzGosc(){wsp.czeka=false;ja=wsp.g.kto.findIndex(k=>k.nr===G.nr());usiadz(wsp.m)}

  /* ---------- siadanie i wstawanie ---------- */
  function usiadz(m){
    sprzatnij();gdzieStol=m;const q=g();delWidok(wl());G.przedStolem();stol=G.stworzStol();stol.poloz(m,ja,{pionowo:G.pion()});
    tekst=q.his.length?['','']:['La estrella está en el centro.','La primera palabra pasa por la estrella del centro.'];sek.hidden=false;G.siadam(stol,m,ja,q.kto);
    stol.ile(q.kto.length);q.kto.forEach((_,i)=>krzeslo(i));zgraj(true);pokaz();if(mieszkaniec(q))pozniej(ruchOn,2600)}
  const krzeslo=i=>{const h=G.usadz(g().kto[i],stol.miejsce(i),i===ja);stol.siada(i,h.h,h.y)};
  function sprzatnij(){for(const z of zegary)clearTimeout(z);zegary.clear();reka=[];plansza=[];inni=[[],[],[],[]];wyb=null;wymTryb=false;pod=null;wiad='';chw=null;palce.clear();zajete=false;if(stol){stol.zwolnij();stol=null}}
  /* wstanie od stołu; partia czeka w notesie */
  function odloz(){if(sek.hidden&&!stol)return;G.przestan();sek.hidden=true;G.lapa('');chw=null;for(const z of zegary)clearTimeout(z);zegary.clear();zajete=false;const w=wsp;
    if(w){wsp=null;G.zrob('lit',{wl:w.wl,wstaje:1})}else if((G.S().lit||{})[G.nr()])G.zrob('lit',{wl:G.nr(),koniec:1});if(stol){stol.zwin();G.wstaje(w?w.g.kto:L.gra?.kto||[])}ja=0;G.zapisz()}

  /* ---------- wspólny stół ---------- */
  /* osoba, która właśnie się ruszyła, wysyła całą partię; gospodarz przyjmuje tylko nowszą */
  function oglos(){const q=g();if(!q)return;if(!wsp){L.gra=q;G.zapisz()}if(G.wspolnie())G.zrob('lit',{wl:wl(),g:kopia(q),m:gdzieStol})}
  const stolZ=id=>{const l=G.S().lit||{};for(const w in l)if(+w!==G.nr()&&l[w].g.id===id)return+w;return null};
  function delWidok(w){if(widoki[w]){widoki[w].stol.zwolnij();delete widoki[w];G.wolny()}}
  function siec(){const l=G.S().lit||{};
    for(const w in widoki)if(!l[w])delWidok(w);
    for(const w in l)if(+w!==G.nr()&&wsp?.wl!==+w){const s=l[w],k=s.g.v;if(!widoki[w]){const t=G.stworzStol();t.poloz(s.m,0,{obserwuje:true});widoki[w]={stol:t,pl:[],m:s.m};if(!powiad[w+s.g.id]){powiad[w+s.g.id]=1;kartka(`${G.imie(+w)} juega a las letras con ${imieN(s.g.id)}. Ve a la mesa y siéntate.`,null,7000)}}const q=widoki[w];if(q.v===k)continue;q.v=k;q.g=s.g;q.stol.ile(s.g.kto.length);s.g.kto.forEach((o,i)=>{const h=G.usadz(o,q.stol.miejsce(i),false);q.stol.siada(i,h.h,h.y)});for(let i=s.g.kto.length;i<4;i++)q.stol.wstaje(i);G.wolny();
      s.g.pl.forEach((z,i)=>{if(z&&!q.pl[i]){const [x,y]=q.stol.srP(i);q.stol.naPole(q.pl[i]=q.stol.kafel(z,x,.2,y),i)}})}
    if(!stol&&!wsp)return;const s=l[wl()];
    if(wsp){if(!s){if(wynik(wsp.g)<0){kartka('La partida se ha cortado: la persona que la empezó se ha levantado.');wsp=null;const t=stol;if(t){sek.hidden=true;G.lapa('');t.zwin();G.wstaje([])}ja=0}return}if(wsp.czeka){if(s.g.kto.some(k=>k.nr===G.nr())){wsp.g=kopia(s.g);wsp.m=s.m;siadzGosc()}else if(s.g.kto.filter((k,i)=>i<2||!k.npc).length>=4){wsp=null;kartka('En esta mesa ya no hay sitio.')}return}}
    if(s&&s.g.v>g().v)przyjmij(kopia(s.g))}
  function przyjmij(n){const st=g(),ile=st.his.length&&n.his[0]?.nr===st.his[0]?.nr?0:1;if(wsp)wsp.g=n;else L.gra=n;const j=n.kto.findIndex(k=>k.nr===G.nr());if(j<0)return odloz();ja=j;stol.ile(n.kto.length);n.kto.forEach((_,i)=>krzeslo(i));for(let i=n.kto.length;i<4;i++)stol.wstaje(i);G.wolny();
    if(n.kto.some(k=>k.nr!==undefined&&!st.kto.some(o=>o.nr===k.nr))){const k=n.kto.at(-1);if(k.nr!==G.nr())tekst=['¡Uno más!',`${k.i} se sienta a la mesa.`]}
    else if(ile&&n.his[0]&&n.his[0].nr!==st.his[0]?.nr){const h=n.his[0];tekst=[`«${znaczy(h.s)?.[0]||h.s}».`,`${imie(h.kto)}: +${h.pkt} puntos`];if(znaczy(h.s))poznaj(...znaczy(h.s).slice(0,2),null,true);G.czytaj(znaczy(h.s)?.[0]||h.s);DZ.wez()}
    zgraj();if(!wsp)G.zapisz();pokaz();if(!koniec()&&mieszkaniec(n)&&!wsp)pozniej(ruchOn,1200)}

  /* ---------- płytki ---------- */
  /* zgranie widoku z partią: brakujące płytki dolatują z worka, płytki rywali ze stojaków */
  function zgraj(start){const q=g(),[wx,wy,wz]=stol.zWorka();
    const kto=start?-1:(q.kolej-1+q.r.length)%q.r.length;let n=0;
    q.pl.forEach((l,i)=>{if(l&&!plansza[i]){const z=reka.findIndex(o=>o.pole===i&&o.l===l);let k;if(z>=0&&kto===ja){k=reka[z].k;reka.splice(z,1)}else if(!start&&kto>=0&&kto!==ja&&inni[kto].length){k=inni[kto].pop();stol.litera(k,l);k.czek=.28*n++;k.sz=7}else{const [x,y]=stol.srP(i);k=stol.kafel(l,x,start?.03:.25,y)}plansza[i]=k;stol.naPole(k,i)}else if(!l&&plansza[i]){stol.usun(plansza[i]);plansza[i]=null}if(plansza[i])stol.wyglad(plansza[i],q.ost.includes(i)?'ost':'zw')});
    // moja ręka: te same litery zostają na swoich miejscach
    const chce=q.r[ja].slice(),zost=[];for(const o of reka){const j=chce.indexOf(o.l);if(j>=0){chce.splice(j,1);zost.push(o)}else stol.usun(o.k)}reka=zost;let c=start?1.1:.25;for(const l of chce){const k=stol.kafel(l,wx,wy,wz,c);c+=.11;reka.push({l,k,pole:-1,wor:false})}
    q.r.forEach((r,i)=>{if(i===ja)return;const s=inni[i];while(s.length>r.length)stol.usun(s.pop());let d=start?1.2:.8+n*.28;while(s.length<r.length){s.push(stol.kafel('',wx,wy,wz,d));d+=.11}s.forEach((k,j)=>stol.naStojak(k,j+(7-s.length)/2,i))});for(let i=q.r.length;i<4;i++)for(const k of inni[i].splice(0))stol.usun(k);
    rozstaw()}
  function rozstaw(){if(!stol)return;const q=g();q.r[ja]=reka.map(o=>o.l);let w=0;reka.forEach((o,j)=>{if(o===chw?.o&&chw.rusza)return;o.k.sz=12;if(o.pole>=0){stol.naPole(o.k,o.pole);stol.wyglad(o.k,'nowa')}else if(o.wor){stol.doWorka(o.k,w++);stol.wyglad(o.k,'zw')}else{const lu=chw?.rusza&&chw.luka>=0?(reka.filter(x=>x!==chw.o).indexOf(o)>=chw.luka?1:0):0,j2=chw?.rusza&&chw.luka>=0?reka.filter(x=>x!==chw.o).indexOf(o)+lu:j;stol.naStojak(o.k,j2+(7-reka.length)/2,ja,o===wyb?.022:0);stol.wyglad(o.k,o===wyb?'wyb':'zw')}})}
  const uklad=()=>reka.filter(o=>o.pole>=0).map(o=>({i:o.pole,l:o.l})),nowe=()=>new Map(reka.flatMap((o,i)=>o.pole>=0?[[o.pole,i]]:[])),zbierz=()=>{for(const o of reka){o.pole=-1;o.wor=false}wyb=null;wymTryb=false};
  const opis=s=>znaczy(s)?.[0]||s;

  /* ---------- wskaźnik: mysz albo palec ---------- */
  const srodek=o=>stol.swiatowe&&o.k.p;
  function trafLitere(m,dot){let naj=dot?8:3,co=null;for(const o of reka){const d=stol.blisko(m,srodek(o),max(dot?22:15,stol.promienPx(srodek(o),.034)));if(d<naj){naj=d;co=o}}return co}
  function coPod(m,dot){if(!stol||stol.czyZwija())return{t:''};const o=trafLitere(m,dot);if(o)return{t:'litera',o};const r=stol.rzecz(m);if(r)return{t:'rzecz',r};const i=stol.poleW(stol.plaszcz(m,.021));return i>=0?{t:'pole',i}:{t:''}}
  function dol(m,id,dot){palce.set(id,{x:m.x,y:m.y});if(palce.size===2){if(chw?.rusza)pusc();chw=null;const [a,b]=[...palce.values()];szcz=hypot(a.x-b.x,a.y-b.y);return}if(palce.size>2)return;const c=coPod(m,dot);chw={id,x:m.x,y:m.y,x0:m.x,y0:m.y,dot,...c,rusza:false,luka:-1,cel:-1,d:0};if(c.t)G.lapa('chwyt')}
  function ruch(m,id,dot){
    if(!stol)return;const p=palce.get(id);if(p){p.x=m.x;p.y=m.y}if(palce.size>=2){const [a,b]=[...palce.values()],d=hypot(a.x-b.x,a.y-b.y);stol.pochyl((d-szcz)/260);szcz=d;return}
    if(!chw||chw.id!==id){const c=coPod(m,dot);nad=c.t==='rzecz'?c.r:'';stol.nad(nad);if(!dot){G.lapa(c.t==='rzecz'?'palec':c.t?'lapa':'');stol.cel(wyb&&c.t==='pole'&&moja()&&wolne(c.i)?c.i:-1)}return}
    const a=m.x-chw.x,b=m.y-chw.y;chw.x=m.x;chw.y=m.y;chw.d=Math.max(chw.d,Math.hypot(m.x-chw.x0,m.y-chw.y0));if(chw.d<(dot?9:5))return;
    if(chw.o){if(!chw.rusza){chw.rusza=true;chw.skad={pole:chw.o.pole,wor:chw.o.wor};chw.o.pole=-1;chw.o.wor=false;wyb=null;stol.wyglad(chw.o.k,'nowa');DZ.wez();pokazRzeczy()}nies(m)}
    else if(!stol.czyZwija())stol.patrz(a,b,dot?.0036:.0030)}
  const wolne=i=>i>=0&&!g().pl[i]&&!reka.some(o=>o.pole===i);
  /* niesiona płytka: na telefonie trochę nad palcem, żeby było ją widać */
  function nies(m){const q=chw,mm=q.dot?{x:m.x,y:m.y-46}:m,p=stol.plaszcz(mm,.055);q.cel=-1;q.luka=-1;if(!p)return;const o=q.o;o.k.sz=30;o.k.czek=0;const i=stol.poleW(stol.plaszcz(mm,.021)),nadS=stol.stojakPod(p);
    if(moja()&&wolne(i))q.cel=i;else if(nadS){q.luka=max(0,min(reka.length-1,Math.round(p.x/.0675+3-(7-reka.length)/2)))}
    if(nadS)stol.gdzie(o.k,p.x,.085,stol.STO,0,.92);else stol.gdzie(o.k,p.x,.062,p.z,0,.12,-a0(p)*.1);stol.cel(q.cel);stol.cien(nadS?null:p);stol.nad(stol.rzecz(mm)==='worek'?'worek':'');rozstaw()}
  const a0=p=>max(-1,min(1,p.x*2));
  function pusc(){const q=chw,o=q.o;chw=null;stol.cel(-1);stol.cien(null);const r=stol.rzecz(q.dot?{x:q.x,y:q.y-46}:q);if(q.cel>=0){o.pole=q.cel;wiad='';tekst=['',''];DZ.wez()}else if(q.luka>=0){reka=reka.filter(x=>x!==o);reka.splice(q.luka,0,o);DZ.wez()}else if(r==='worek'&&moja()){if(g().w.length){for(const x of reka)x.pole=-1;o.wor=true;DZ.wez()}else wiad='La bolsa ya está vacía.'}rozstaw();pokaz()}
  function gora(m,id,anul){palce.delete(id);const q=chw;if(!q||q.id!==id)return;if(q.rusza){if(anul)q.cel=q.luka=-1;q.x=m.x;q.y=m.y;pusc()}else{chw=null;if(!anul&&q.d<(q.dot?9:5)){if(q.o)klikLitera(reka.indexOf(q.o));else if(q.t==='rzecz')klikRzecz(q.r);else if(q.t==='pole')klikPole(q.i)}}if(stol&&!q.dot){const c=coPod(m,false);G.lapa(c.t==='rzecz'?'palec':c.t?'lapa':'')}else G.lapa('')}
  const kolko=d=>{if(stol)stol.pochyl(d>0?-.34:.34)};
  function klikRzecz(r){if(r==='dzwonek'){stol.dzyn();DZ.dzyn?.();if(reka.some(o=>o.pole>=0))zatwierdz();else{wiad=moja()?'Primero pon las letras en el tablero y luego toca el timbre.':'Espera tu turno.';pokaz()}}else if(r==='worek')worek();else if(moja())podpowiedz()}
  function klikLitera(i){const o=reka[i];if(!o)return;if(o.wor){o.wor=false}else if(o.pole>=0){o.pole=-1}else if(wymTryb&&moja()){o.wor=true}else wyb=wyb===o?null:o;DZ.wez();rozstaw();pokaz()}
  function klikPole(i){const q=g(),k=reka.find(o=>o.pole===i);if(k){k.pole=-1;rozstaw();return pokaz()}
    if(q.pl[i]){const s=[0,1].map(k=>{const x=i%N,y=i/N|0,id=t=>k?t*N+x:y*N+t;let a=k?y:x,o='';while(a>0&&q.pl[id(a-1)])a--;while(a<N&&q.pl[id(a)])o+=q.pl[id(a++)];return o}).filter(s=>s.length>1);tekst=[s.map(x=>(znaczy(x)||[x])[0]).join(', '),'Toca una palabra para ver qué significa.'];wiad='';G.czytaj(s.map(x=>(znaczy(x)||[x])[0]).join('. '))}
    else if(!moja())wiad='Espera tu turno.';else if(wyb){wyb.pole=i;wyb=null;tekst=['',''];wiad='';DZ.wez();rozstaw()}else wiad=G.dotyk?'Arrastra una letra aquí con el dedo.':'Arrastra una letra aquí.';pokaz()}
  function worek(){if(!moja())return;const n=reka.filter(o=>o.wor).length;if(n)return wymien();if(!g().w.length){wiad='La bolsa ya está vacía.';return pokaz()}for(const o of reka)o.pole=-1;wyb=null;wymTryb=!wymTryb;tekst=wymTryb?['¿Cuáles cambias?','Mete en la bolsa las letras que quieres cambiar y toca la bolsa otra vez.']:['',''];wiad='';rozstaw();pokaz()}

  /* ---------- kartka z kwestią i przyciski dla głosu, klawiatury i czytnika ---------- */
  function pokazRzeczy(){if(!stol||!g())return;const q=g(),u=uklad(),w=u.length?ocen(q.pl,u,slownik,q.zl,q.uz):null,m=moja(),n=reka.filter(o=>o.wor).length;
    stol.opisz('dzwonek',m&&u.length?'listo':'',w?.slowa?`${w.pkt} puntos`:u.length?'?':'',!!w?.slowa);stol.opisz('worek','cambiar',n?String(n):'',n>0||wymTryb);stol.opisz('ksiazka','una pista',String(q.pod),!!pod);
    stol.zapis({tytul:'Letras '+POZ[q.n],cel:CELE[q.n],osoby:q.kto.map((_,i)=>[imie(i),q.p[i],q.kolej===i]),zlote:q.zl.map(s=>[...znaczy(s).slice(0,2),q.uz.includes(s)])})}
  function pokaz(){const q=g();if(!q||sek.hidden||!stol)return;pokazRzeczy();const m=moja(),u=uklad(),w=u.length?ocen(q.pl,u,slownik,q.zl,q.uz):null,n=reka.filter(o=>o.wor).length,kt=imie(q.kolej);
    const st=el('p','es',tekst[0]||(m?'Te toca.':mieszkaniec(q)?'Estoy pensando…':'Le toca a '+kt+'.')),sp=el('p','pl',wiad||tekst[1]||(m?G.dotyk?'Arrastra las letras con el dedo o di una palabra.':'Arrastra las letras al tablero o di una palabra.':mieszkaniec(q)?`${kt} está pensando…`:`Ahora juega ${kt}.`));st.lang='es';
    const pk=el('p','wynik');q.kto.forEach((_,i)=>pk.append(i?' · ':'',esB(`${imie(i)} ${q.p[i]}`)));pk.append(` · hasta ${CELE[q.n]}`);const pion=G.pion();if(!pion)pk.className='sr';
    const f=el('form'),i=el('input');i.lang='es';i.autocomplete='off';i.autocapitalize='off';i.spellcheck=false;i.maxLength=N;i.placeholder='o escribe una palabra';i.setAttribute('aria-label','Tu palabra');i.disabled=!m;const fb=gzik('Poner',()=>{},'');fb.type='submit';fb.disabled=!m;f.append(i,fb);f.onsubmit=e=>{e.preventDefault();if(i.value.trim())slowem([i.value]);else if(uklad().length)zatwierdz()};
    const r=el('div','rzad'),d=(t,fn,k,es,ok=true)=>{const b=gzik(t,fn,k,es);b.disabled=!ok;r.append(b);return b};
    d(w?.slowa?`Vale: ${w.pkt} puntos`:'Vale',zatwierdz,u.length?'wazny':'sr','listo',m&&u.length>0);d('Recoger las letras',()=>{zbierz();tekst=['',''];wiad='';rozstaw();pokaz()},u.length||n?'':'sr','otra vez',u.length+n>0);
    d(`Una pista (${q.pod})`,podpowiedz,'sr','una pista',m&&(q.pod>0||!!pod));d(n?`Cambiar: ${n}`:'Cambiar letras',worek,n?'wazny':'sr','cambiar',m&&(n>0||q.w.length>0));if(!u.length&&!n)d('Paso',()=>pas(ja),'','paso',m);d('Levantarme',()=>G.zamknij(),'','más tarde');
    /* dla klawiatury i czytnika ekranu: litery i pola jako zwykłe przyciski */
    const kl=el('div','sr');reka.forEach((o,j)=>kl.append(gzik(`letra ${o.l.toUpperCase()}${o.pole>=0?', en el tablero':''}`,()=>klikLitera(j),'')));q.pl.forEach((l,j)=>{if(l||wyb)kl.append(gzik(`fila ${(j/N|0)+1}, columna ${j%N+1}: ${(l||'vacía').toUpperCase()}`,()=>klikPole(j),''))});
    r.append(G.mikrofon());const zl=el('p',pion?'':'sr');zl.append('×2: ',...q.zl.flatMap((s,i)=>[i?', ':'',q.uz.includes(s)?'✓ '+znaczy(s)[0]:esB(znaczy(s)[0])]));
    sek.replaceChildren(...(pion?[pk]:[]),st,sp,f,r,zl,...(pion?[]:[pk]),kl);if(m){nasluch(r);if(!G.dotyk)i.focus({preventScroll:true})}else G.przestan()}
  /* głos i pisanie: gra sama znajduje najlepsze miejsce dla słowa */
  function nasluch(r){G.sluchaj((t,k)=>{if(k&&G.wybrane(t.filter(x=>x.trim().split(/\s+/).length<3),k,r))return true;if(!k)return false;return slowem(t)})}
  function slowem(l){const q=g();if(!moja())return false;const kand=[...new Set(l.flatMap(t=>[norm(t),...t.trim().split(/\s+/).map(norm)]))].filter(s=>s.length>1&&s.length<=N),rj=q.r[ja];let naj=null,czemu='';for(const s of kand){if(!slownik.has(s)){czemu||=`La palabra «${s}» no existe.`;continue}for(const m of miejsca(q.pl,rj,s,slownik,q.zl,q.uz))if(!naj||m.pkt>naj.pkt)naj=m;if(naj)break;const r=rj.slice(),br=[...s].filter(x=>{const j=r.indexOf(x);if(j<0)return true;r.splice(j,1)}),na=br.filter(x=>!q.pl.includes(x));czemu=na.length?`«${s}»: te faltan letras (${na.join(', ').toUpperCase()}).`:`«${s}» ahora no cabe en ningún sitio.`}
    if(!naj){if(czemu){wiad=czemu;tekst=['Mmm… no.',''];DZ.nie();pokaz()}return false}uloz(naj);return true}
  function uloz(m){zbierz();let n=0;for(const u of m.uk){const o=reka.find(x=>x.pole<0&&x.l===u.l);o.pole=u.i;o.k.czek=.12*n++;o.k.luk=0}wiad='';tekst=['¿Listo?',`«${m.slowa[0].s}»: son ${m.pkt} puntos.`];DZ.wez();rozstaw();pokaz()}
  function podpowiedz(){const q=g();if(!moja())return;if(pod){const m=pod;pod=null;return uloz(m)}if(q.pod<1){wiad='Ya no quedan pistas.';return pokaz()}zbierz();rozstaw();const zn=new Set(Object.keys(P.slowa).map(s=>norm(s.replace(/^(el|la|los|las) /,'')))),l=zeZnaczeniem(ruchy(q.pl,q.r[ja],zasob[q.n],slownik,q.zl,q.uz),dw);if(!l.length){wiad='Con estas letras no veo nada. Cambia algunas.';return pokaz()}q.pod--;const zlo=l.find(m=>m.slowa.some(s=>s.zl)),m=zlo||l.find(m=>zn.has(m.s)&&m.pkt>=l[0].pkt*.6)||l[min(l.length-1,l.length*.12|0)];pod=m;const z=znaczy(m.s);tekst=['Una pista…',`Hay una palabra de ${m.s.length} letras que empieza por ${m.s[0].toUpperCase()}. Toca el diccionario otra vez y las letras van solas.`];wiad='';if(!wsp)G.zapisz();pokaz()}
  function wymien(){const q=g(),l=reka.filter(o=>o.wor).map(o=>o.l);for(const o of reka)if(o.wor)stol.usun(o.k);reka=reka.filter(o=>!o.wor);const r=q.r[ja]=reka.map(o=>o.l);dobierz(r,q.w);q.w.push(...l);tasuj(q.w);wymTryb=false;DZ.wez();pas(ja,true)}
  function pas(kto,wymiana){const q=g();q.pas++;q.kolej=(kto+1)%q.r.length;q.ost=[];q.v++;zbierz();pod=null;wiad='';if(mieszkaniec(q,kto))tekst=[wymiana?'Cambio mis letras.':GADKI.pas[q.pas%2][0],q.kto.length>2?imie(kto):''];else tekst=['',''];zgraj();oglos();pokaz();if(!koniec()&&mieszkaniec(q)&&!wsp)pozniej(ruchOn,mieszkaniec(q,kto)?2300:1100)}
  function nauka(m){for(const s of m.slowa){const z=znaczy(s.s);if(z)poznaj(z[0],z[1],null,true)}}
  const zapiszRuch=(q,kto)=>{q.his[0].nr=q.v};
  function zatwierdz(){const q=g();if(!moja())return;const w=ocen(q.pl,uklad(),slownik,q.zl,q.uz);if(!w.slowa){wiad=w.powod;tekst=['Mmm… no.',''];DZ.nie();return pokaz()}q.r[ja]=reka.map(o=>o.l);poloz(q,ja,w);zapiszRuch(q);nauka(w);wyb=null;pod=null;wiad='';DZ.slowo();const r=GADKI.twoj[q.his.length%GADKI.twoj.length];tekst=[w.pkt>=18||w.slowa.some(s=>s.zl)?r[0]:'Vale.',`+${w.pkt} puntos${w.slowa.some(s=>s.zl)?' (¡palabra de oro!)':''}${w.wszystkie?', 15 por usar todas las letras':''}`];if(npc[q.id])npc[q.id].mowi=1.2;zgraj();oglos();pokaz();if(!koniec()&&mieszkaniec(q)&&!wsp)pozniej(ruchOn,2000)}
  function ruchOn(){const q=g(),kto=q?.kolej,on=q&&mieszkaniec(q);if(!on||wsp||zajete||!stol||stol.czyZwija())return;
    /* zaproszona osoba dopiero idzie do stołu: gra na nią czeka */if(G.wDrodze(on)){tekst=['¡Ya voy!',`${imieN(on)} viene hacia la mesa.`];pokaz();return pozniej(ruchOn,700)}
    const m=ruchMieszkanca(q,zasob[q.n],slownik,dw,kto);if(!m){if(q.w.length&&q.pas<q.r.length+1){q.w.push(...q.r[kto].splice(0));tasuj(q.w);dobierz(q.r[kto],q.w);return pas(kto,true)}return pas(kto)}
    zajete=true;tekst=['Estoy pensando…',`${imieN(on)} está pensando…`];pokaz();G.siega(on,1.2+m.uk.length*.3);
    pozniej(()=>{poloz(q,kto,m);zapiszRuch(q);zgraj();m.uk.forEach((_,i)=>pozniej(()=>DZ.wez(),i*280+350));pozniej(()=>{zajete=false;nauka(m);const s=m.slowa[0].s,z=znaczy(s);if(npc[on])npc[on].mowi=2;const t=GADKI.ich[q.his.length%GADKI.ich.length];/* „Te toca” mówi się do tego, czyja jest kolej */const dalej=q.kolej===ja||t[0]!=='Te toca.'?t[0]:`Te toca, ${imie(q.kolej)}.`;tekst=[`«${z[0]}». ${dalej}`,`${q.kto.length>2?imieN(on)+': ':''}${m.slowa.map(x=>opis(x.s)).join('; ')}. +${m.pkt} puntos`,1];G.czytaj(z[0]);oglos();if(!koniec()){pokaz();if(mieszkaniec(q))pozniej(ruchOn,2300)}},m.uk.length*280+500)},900)}
  function koniec(){const q=g(),w=wynik(q);if(w<0)return false;const id=q.id,n=q.n,zl=q.zl.map(s=>znaczy(s).slice(0,2)),wyg=q.p[ja]>q.p[1]||w===ja,awans=wyg&&n===L.poz&&L.poz<6,moje=q.p[ja],jego=q.p[1],goscie=q.kto.length>2,pierwszy=w===ja;if(!wsp)L.zacz=wyg?id:'';if(wyg){L.wyg[id]=(L.wyg[id]||0)+1;if(awans)L.poz++}const m=wyg?15+n*10+q.uz.length*5+(goscie&&pierwszy?10:0):4,tab=goscie?` ${q.kto.map((_,i)=>`${imie(i)}: ${q.p[i]}`).join(', ')}.`:'',byl=!!wsp;zajete=true;tekst=[wyg?'¡Has ganado!':'Se acabó.',wyg?'¡Victoria!':'Fin de la partida.'];pokaz();
    pozniej(()=>{zajete=false;if(!byl)L.gra=null;odloz();G.dostan({monety:m},true);if(wyg)DZ.wielkie();const t=GADKI[wyg?'przegr':'wygr'][L.gier%2];
      const dalej=()=>mow(id,`${t[0]}\n${moje} a ${jego}.`,`${t[1]} Wynik: ${moje} do ${jego}.${tab}`,[{es:'Repasamos las palabras de oro.',pl:'Repasamos las palabras de oro (+2 monedas por cada una).',f:()=>kilka(zl,'Palabras de oro',()=>{G.dostan({monety:zl.length*2},true);mow(id,'Las palabras ya son tuyas.','Estas palabras ya son tuyas.')})},{es:'Otra partida.',pl:'Jeszcze jedna partia.',f:()=>zagraj(id)},{es:'Hasta luego.',pl:'Do zobaczenia.',f:()=>{}}]);
      if(awans){const nast=poziomZ(L.poz).map(imieN);wizja(L.poz<6?`Nivel ${POZ[L.poz]}: ${NAZWA[L.poz]}\nAhora juegan contigo: ${nast.join(', ')}.`:'¡Guardián de las palabras!\nGanas en todos los niveles, de A1 a C2.','',6500);setTimeout(dalej,3200)}else dalej();G.zapisz()},2400);return true}

  /* ---------- co klatkę ---------- */
  function tyk(dt,t){for(const w in widoki)widoki[w].stol.tyk(dt,t);if(!stol)return;stol.obrocPion(G.pion());if(!stol.tyk(dt,t)){stol=null;reka=[];plansza=[];inni=[[],[],[],[]];G.wolny()}}
  /* strona w notesie: drabinka */
  function strona(c){c.append(el('h2','',`Letras: nivel ${POZ[min(5,L.poz)]}`),el('p','',L.poz>5?'Has ganado en todos los niveles. Puedes seguir jugando.':`${NAZWA[L.poz]}. Gana a alguien del nivel ${POZ[L.poz]} y se abrirá el siguiente. Aquí aprendes palabras que no caben en una foto.`));const u=el('ul','lista');POZ.forEach((p,n)=>{const li=el('li'),w=poziomZ(n);li.append(el('span','',n<L.poz?'✓':n===L.poz?'○':'·'),esB(p),el('span','',`${w.map(i=>imieN(i)+(L.wyg[i]?` (victorias: ${L.wyg[i]})`:'')).join(', ')}: hasta ${CELE[n]} puntos`));u.append(li)});c.append(u);if(L.gra)c.append(el('p','',`Tienes una partida abierta con ${imieN(L.gra.id)}: ${L.gra.p[0]} a ${L.gra.p[1]}. Habla con ${imieN(L.gra.id)} para seguir.`));c.append(el('p','','Para jugar, habla con un vecino. Arrastra las letras al tablero. El timbre confirma la palabra, la bolsa cambia las letras y el diccionario da pistas. En la mesa caben cuatro: puedes invitar a otros vecinos, y otras personas pueden sentarse también.'))}
  return{zagraj,odloz,strona,otworz,dolacz,siec,tyk,dol,ruch,gora,kolko,stan:()=>L,gra:g,stol:()=>stol,przyStole:()=>!!stol&&!sek.hidden,stoly:()=>Object.entries(widoki).map(([w,q])=>({wl:+w,x:q.m.x,y:q.m.y,z:q.m.z})),test:()=>({slownik,dw,zasob,nowe:nowe(),reka,plansza,inni,zajete,tekst,wiad,chw,ja}),wczytaj,slowem,zatwierdz,klikLitera,klikPole,klikRzecz,podpowiedz,pokaz}
}
/* zmiany we wspólnych partiach liczy gospodarz */
export function zasadyStolu(S,kto,d,imie,obecni){const l=S.lit??={},w=+d.wl,s=l[w];if(d.koniec){if(kto===w)delete l[w];return}if(d.siada){if(s)dosiadz(s.g,kto,String(d.i||imie(kto)).slice(0,14));return}if(d.wstaje){if(s)odsun(s.g,kto);return}
  if(!d.g||!(kto===w||s&&s.g.kto.some(k=>k.nr===kto)))return;if(!s&&kto===w)l[w]={g:d.g,m:d.m};else if(s&&d.g.v>s.g.v)s.g=d.g}
export function odszedl(S,nr){if(!S.lit)return;delete S.lit[nr];for(const w in S.lit)odsun(S.lit[w].g,nr)}
