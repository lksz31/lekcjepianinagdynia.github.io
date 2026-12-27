/* Treść notatnika (cuaderno.js): spis treści, słowa, osoby, mapy, historia, lekcje, zadania, dom. Każdy dział oddaje listę elementów, a książka
   sama dzieli je na strony. Element z polem „cala” to strona z własnym rysunkiem: po(g, lewa, brudna, karta). */
import {LUDZIE} from './dane.js';
import {ZAJECIE} from './cuaderno-gente.js';import {MIEJSCA,KIERUNKI,znak,roza,podzialka} from './cuaderno-mapas.js';
import {DNI} from './escuela-dane.js';import {kawalki,gole,poPolsku,prosciej,OSOBY} from './escuela-plan.js';import {KOL} from './cuaderno.js';
const REKA='Caveat,"Segoe Print","Bradley Hand",cursive',{min,max,round,ceil}=Math;
const CWICZENIA=DNI.flat();
export function stworzStrony(G){
  const {P,el,esB,esT,gzik,foty,zapisz,DZ,questy,gente,mapy,pion}=G,PW=pion?760:900,mg=pion?52:74,odst=h=>{const o=el('div','odstep');o.dataset.h=h;return o},nowa=e=>{e.dataset.nowa=1;return e};
  /* lista po jednym wierszu, żeby mogła przejść na następną stronę */
  const wiersz=(...c)=>{const u=el('ul','lista'),li=el('li');li.append(...c.filter(Boolean));u.append(li);return u},rozbij=c=>[...c.children].flatMap(e=>e.tagName==='UL'&&e.classList.contains('lista')&&e.children.length>1?[...e.children].map(li=>{const u=el('ul','lista');u.append(li);return u}):[e]);
  const zbierz=f=>{const c=el('div');f(c);return rozbij(c)},plS=t=>{const s=el('span','',t?' – '+t:'');s.lang='pl';return s};
  /* ---------- spis treści ---------- */
  function indice(NR){const l=[odst(pion?10:150)],kto=el('h1','',P.imie||'mi viaje');if(pion){kto.dataset.r=58;l.push(kto)}else{const d=el('p','reka','Este cuaderno es de');kto.dataset.r=96;l.push(d,kto,el('p','reka',`Villaluna, día ${G.dzien()}`))}
    const s=el('h2','','Índice');s.dataset.r=pion?50:62;l.push(pion?s:nowa(s));for(const q of dzialy)if(q.id!=='indice'){const b=el('button','spis',q.t);b.type='button';b.dataset.nr=NR[q.id];b.dataset.kol=KOL[dzialy.indexOf(q)];b.dataset.h=pion?112:112;b.setAttribute('aria-label',`${q.t}, página ${NR[q.id]}`);b.onclick=()=>G.idz(q.id);l.push(b)}return l}
  /* ---------- słowa ---------- */
  function palabras(){const l=[],tr=Object.keys(P.trudne||{}).reverse();l.push(el('h2','',`Palabras difíciles: ${tr.length}`));if(!tr.length)l.push(el('p','','Toca dos veces una palabra y se guarda aquí.'));
    for(const s of tr){const b=esB(s);b.className='trudne';l.push(wiersz(b,plS(P.trudne[s].pl),G.usta(s),gzik('Ya la sé',()=>{delete P.trudne[s];zapisz();DZ.slowo();G.odswiez()})))}
    /* zdjęcia podpięte spinaczem i słowa, które na nich są; to, które wisi u cioci, nie ma tu strony */
    const z=G.zdjecia().filter(f=>f.es?.length);z.forEach((f,i)=>{const d=el('div');d.append(odst(G.dolF*PW/600-mg*.8+(pion?0:14)));for(const [es,pl] of f.es.slice(0,pion?4:7)){const p=el('p');p.append(esB(es),plS(pl));const u=G.usta(es);if(u)p.append(' ',u);d.append(p)}d.cala={po:(g,lewa,brudna)=>G.podepnij(g,f,PW/600,brudna),foto:f.id};l.push(d)});
    const w=Object.keys(P.slowa).reverse(),ze=w.filter(e=>foty[e]),bez=w.filter(e=>!foty[e]);l.push(nowa(el('h2','',`Mis palabras: ${w.length}`)));if(!w.length)l.push(el('p','','Haz una foto y toca los puntos.'));
    const N=pion?3:4;for(let i=0;i<ze.length;i+=N){const u=el('ul','album');for(const es of ze.slice(i,i+N)){const li=el('li'),b=el('button'),m=el('img');b.type='button';m.src=foty[es];m.alt='';b.append(m,esB(es));b.onclick=()=>G.slowko(es,P.slowa[es]);li.append(b);u.append(li)}l.push(u)}
    for(const es of bez)l.push(wiersz(esB(es),plS(P.slowa[es]),G.usta(es)));return l}
  /* ---------- osoby ---------- */
  function personas(){const l=[];gente.znane().forEach((id,i)=>{const c=el('canvas','skrawek'),k=[];c.width=520;c.height=560;c.dataset.s=pion?.36:.46;const g=c.getContext('2d'),rys=()=>{g.clearRect(0,0,520,560);gente.polaroid(g,46,16,428,id,'',(id.charCodeAt(0)%5-2)*.016,()=>{rys();G.brudz()})};rys();
      const h=el('h2','srodkiem',LUDZIE[id].i);h.dataset.r=64;h.dataset.kto=id;const z=ZAJECIE[id],p=P.per?.[id]?.l||[];k.push(c,h);if(z)k.push(el('p','',z[0]));
      if(p.length){k.push(el('h3','','Lo que sé'));for(const [es,,od] of p.slice(-9))k.push(el('p','reka cytat',od?`${LUDZIE[od]?.i||''}: «${es}»`:`«${es}»`))}else k.push(el('p','','Todavía no me ha contado nada.'));
      for(const e of k)e.dataset.kto=id;if(i)nowa(k[0]);l.push(...k)});return l}
  /* ---------- mapy ---------- */
  const cel=(q,t,pl,x,y,w,h)=>q.slowa.push({t,pl,x,y,w,h,dl:0,a:{},cale:t,pocz:0});
  function mapas(){const W=PW-2*(pion?30:44),x0=(PW-W)/2,A=el('div'),B=el('div'),ha=el('h2','','Villaluna'),hb=el('h2','','Leyenda');ha.className=hb.className='srodkiem';A.append(ha);B.append(hb);
    A.cala={po:(g,lewa,br,q)=>mapy.okolica(g,x0,pion?112:116,W,G.naMapie(),q)};
    B.cala={po:(g,lewa,br,q)=>{const kol=2,sz=(PW-2*mg)/kol,rz=pion?65:82,y0=pion?128:140,px=pion?38:43,wr=(k,es,pl,x,y)=>{if(typeof k==='function')k(x+rz*.42,y+rz*.45);else znak(g,k,x+rz*.42,y+rz*.45,rz*.42);g.font=`700 ${px}px ${REKA}`;g.textAlign='left';g.textBaseline='middle';g.fillStyle='#1c4f9c';const tx=x+rz*1.02,mw=sz-rz*1.05;g.fillText(es,tx,y+rz*.48,mw);cel(q,es,pl,tx,y+rz*.12,min(mw,g.measureText(es).width),rz*.72)};
      const l=MIEJSCA.map(m=>[m[0],m[3],m[4]]),kr=k=>(x,y)=>{g.fillStyle=k;g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(x,y,11,0,7);g.fill();g.stroke()};l.push([kr('#a43a22'),'aquí estoy yo','tu jestem ja'],[(x,y)=>{g.strokeStyle='#e4c892';g.lineWidth=11;g.lineCap='round';g.beginPath();g.moveTo(x-24,y+8);g.quadraticCurveTo(x,y-14,x+24,y+4);g.stroke()},'el camino','droga']);
      l.forEach(([k,es,pl],i)=>wr(k,es,pl,mg+(i%kol)*sz,y0+(i/kol|0)*rz));const y1=y0+ceil(l.length/kol)*rz+(pion?50:84),R=pion?56:78;roza(g,mg+R*1.1,y1+R*.55,R);
      KIERUNKI.forEach(([t,es,pl],i)=>{const x=mg+R*2.7+(i%2)*(PW-2*mg-R*2.7)/2,y=y1+(i/2|0)*(px*1.5)-px*.3;g.font=`700 ${px}px ${REKA}`;g.textAlign='left';g.textBaseline='middle';g.fillStyle='#a43a22';g.fillText(t,x,y);const w=g.measureText('N ').width+6;g.fillStyle='#1c4f9c';g.fillText(es,x+w,y);cel(q,es,pl,x+w,y-px*.5,g.measureText(es).width,px)});
      const yp=min(y1+R*(pion?2.35:1.9),PW*210/148-(pion?86:0));podzialka(g,mg+R*.4,yp,PW*.42,4,[[0,'0'],[1,'100 metros']],pion?28:32);cel(q,'metros','metry',mg+R*.4+PW*.38,yp-46,120,44)}};
    const w=pion?null:G.swiat(PW*2,round(PW*210/148)),s1=el('div'),s2=el('div'),t1=el('h2','','El mundo');t1.className='srodkiem';if(pion){const m=G.swiat(PW,round(PW*210/148));s1.append(t1);s1.cala={po:(g,l,b,q)=>swiatNa(g,q,m,0)};return[A,B,s1]}
    s1.append(t1);const h2=el('h2','','¿Dónde estamos?');h2.className='srodkiem';s1.append(odst(max(0,w.podSw-116+40)));const t=el('p','reka','Lunares es una isla pequeña. Está en el mar, entre España y África.');s1.append(t);s1.cala={po:(g,l,b,q)=>swiatNa(g,q,w,0)};s2.append(el('h2','',''));s2.cala={po:(g,l,b,q)=>swiatNa(g,q,w,1)};return[A,B,s1,s2]}
  function swiatNa(g,q,m,i){g.drawImage(m.c,i*PW,0,PW,m.c.height,0,0,PW,m.c.height);for(const s of m.slowa){const x=s.x-i*PW;if(x+s.w<0||x>PW)continue;cel(q,s.t,s.pl,x,s.y,s.w,s.h)}}
  /* ---------- lekcje, na których się było ---------- */
  function lecciones(){const by=P.lek||{},l=CWICZENIA.filter(c=>by[c.t]).sort((a,b)=>by[a.t]-by[b.t]);if(!l.length)return[el('h2','','Lecciones'),el('p','','La escuela está en el parque, detrás de la torre. Cuando suena la campana, siéntate en una silla libre y escucha.'),el('p','','Aquí se queda lo que se escribe en la pizarra.')];
    return l.map(it=>{const d=el('div'),A=it.a,h=el('h2','',it.t);h.dataset.r=54;d.append(h);const rz=A.r?A.r.map((f,i)=>[OSOBY[i],f,poPolsku.forma(it.b.cz,A.v,i),poPolsku.osoba(i)]):(A.c||A.n).map(([a,b])=>A.c?[a,b,poPolsku.para(a,b),poPolsku.kiedy(a)]:[gole(a),b,'',''])
      ,R=pion?78:88,y0=pion?150:176;d.append(odst(rz.length*R+34));if(it.b.cz)d.append(el('h3','',it.b.cz));for(const z of it.b.zd||[])d.append(el('p','reka',gole(z)));d.append(el('p','',prosciej(it)[0]));
      d.cala={po:(g,lewa,br,q)=>{const px=pion?48:56,X=PW*(A.n?.50:.46);g.textBaseline='alphabetic';g.textAlign='left';rz.forEach(([a,f,pl,plO],i)=>{const y=y0+i*R+R*.62;g.font=`700 ${px*.86}px ${REKA}`;g.fillStyle='#33313a';g.fillText(a,mg,y,X-mg-16);cel(q,a,plO||undefined,mg,y-px*.8,min(X-mg-16,g.measureText(a).width),px);g.font=`700 ${px}px ${REKA}`;let x=X;for(const [k,t] of kawalki(f)){g.fillStyle=k==='b'?'#1c4f9c':k==='c'?'#c0452c':'#4f7f3c';g.fillText(t,x,y);x+=g.measureText(t).width}cel(q,gole(f),pl||undefined,X,y-px*.8,x-X,px);g.fillStyle='#b99a6366';g.fillRect(mg,y+R*.26,PW-2*mg,2)})}};return d})}
  /* siedzi się w klasie w czasie lekcji: ćwiczenie z tablicy zostaje w notatniku */
  let cz=0;function tyk(dt){cz-=dt;if(cz>0)return;cz=2;if(!G.siedzi())return;const s=G.lekcja();if(!s?.trwa||!s.siedze||!s.tab?.it)return;const by=P.lek??={};if(by[s.tab.it])return;by[s.tab.it]=G.dzien()+s.h0/24;zapisz()}
  const dzialy=[{id:'indice',t:'Índice',tresc:indice},{id:'palabras',t:'Palabras',tresc:palabras},{id:'personas',t:'Personas',tresc:personas},{id:'mapas',t:'Mapas',tresc:mapas},{id:'historia',t:'Historia',tresc:()=>{const l=zbierz(c=>G.historia(c));return l}},{id:'lecciones',t:'Lecciones',tresc:lecciones},{id:'tareas',t:'Tareas',tresc:()=>zbierz(c=>G.tareas(c))},{id:'casa',t:'Casa',tresc:()=>zbierz(c=>G.casa(c))}];
  return{dzialy,tyk,podglad:{gdzie:(id,u)=>u.findIndex(q=>[q.l,q.p].some(s=>s?.b?.some(e=>e.dataset?.kto===id))),
    /* pod zagiętymi kartkami: samo zdjęcie, przy brzegu, który wystaje */
    strona:(id,lewa)=>({b:[],po(g,l,brudna){const w=PW*(pion?.50:.46);gente.polaroid(g,lewa?PW*.035:PW-w-PW*.035,PW*.30,w,id,LUDZIE[id].i.replace(/^(El|Maga) /,''),lewa?-.03:.03,brudna)}})}}}
