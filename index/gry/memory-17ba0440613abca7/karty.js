/* Bitwa słów: pojedynek na karty ze słów zdobytych w otwartym świecie, do dwóch wygranych rund.
   Karta z trudniejszego poziomu jest silniejsza, ale żeby zagrać ją z pełną siłą, trzeba znać tłumaczenie.
   Zasady działają na zwykłym obiekcie g, więc ten sam kod prowadzi grę we dwoje i pojedynek z mieszkańcem. */
window.stworzKarty=function(api){
'use strict';
const {$,el,losuj,tasuj}=api,G=()=>api.stan(),REKA=8;
const SILA={A1:2,A2:3,B1:5,B2:6,C1:8,C2:10},RZEDY=[['🏠','Rzeczowniki'],['🏃','Czasowniki'],['🎨','Pozostałe']];
const MOCE={ogien:['🔥','Ogień','Pali najsilniejszą kartę przeciwnika.'],mroz:['❄️','Mróz','Najsilniejszy rząd przeciwnika: każda karta ma siłę 1.'],rog:['📯','Róg','Podwaja siłę Twojego najsilniejszego rzędu.']};
const wrog=k=>1-k,rzad=es=>/^(el|la|los|las) /.test(es)?0:/(ar|er|ir|arse|erse|irse|ír)( |$)/.test(es)?1:2;

/* ---------- zasady ---------- */
function rozdaj(g,talie,poziomy){
  const caly=poziomy.flatMap(p=>window.SLOWKA[p].map(w=>[p,...w])),znajdz=es=>{for(const p in window.SLOWKA){const w=window.SLOWKA[p].find(w=>w[0]===es);if(w)return[p,...w]}};
  g.slowa=[];g.zdobyte=[0,0];
  g.rece=talie.map((t,k)=>{
    const swoje=tasuj([...new Set(t)]).slice(0,REKA).map(znajdz).filter(Boolean);g.zdobyte[k]=swoje.length;
    const reszta=tasuj(caly.filter(w=>!swoje.some(s=>s[1]===w[1])));while(swoje.length<REKA)swoje.push(reszta.pop());
    return swoje.map(w=>g.slowa.push(w)-1);
  });
  Object.assign(g,{moce:[Object.keys(MOCE),Object.keys(MOCE)],stol:[[],[]],mroz:[null,null],rog:[null,null],pas:[false,false],zycia:[2,2],tura:losuj(2),starcie:1,faza:'gra',wynikRundy:null,kolej:[],traf:[[],[]],pkt:[0,0],ost:null,ruchy:0});
  return g;
}
const sila=(g,k,c)=>{const r=rzad(g.slowa[c.s][1]);return(g.mroz[k]===r?1:c.p)*(g.rog[k]===r?2:1)};
const suma=(g,k,r)=>g.stol[k].filter(c=>r===undefined||rzad(g.slowa[c.s][1])===r).reduce((a,c)=>a+sila(g,k,c),0);
const najRzad=(g,k)=>[0,1,2].sort((a,b)=>suma(g,k,b)-suma(g,k,a))[0];
/* ruch: {co:'karta',s,ok} | {co:'moc',m} | {co:'pas'}; zwraca true, gdy był dozwolony */
function ruch(g,k,d){
  if(g.faza!=='gra'||g.tura!==k||g.pas[k])return false;
  if(d.co==='karta'){
    const i=g.rece[k].indexOf(d.s);if(i<0)return false;
    g.rece[k].splice(i,1);const pelna=SILA[g.slowa[d.s][0]],ok=d.ok===true;
    g.stol[k].push({s:d.s,p:ok?pelna:Math.ceil(pelna/2),ok});if(ok)g.traf[k].push(d.s);g.kolej.push(d.s);g.ost={k,co:'karta',s:d.s,ok};
  }else if(d.co==='moc'){
    const i=g.moce[k].indexOf(d.m);if(i<0)return false;
    const w=wrog(k);
    if(d.m==='ogien'){if(!g.stol[w].length)return false;const n=g.stol[w].reduce((a,c)=>sila(g,w,c)>sila(g,w,a)?c:a);g.stol[w]=g.stol[w].filter(c=>c!==n)}
    if(d.m==='mroz'){if(!g.stol[w].length)return false;g.mroz[w]=najRzad(g,w)}
    if(d.m==='rog'){if(!g.stol[k].length)return false;g.rog[k]=najRzad(g,k)}
    g.moce[k].splice(i,1);g.ost={k,co:'moc',m:d.m};
  }else if(d.co==='pas'){g.pas[k]=true;g.ost={k,co:'pas'}}
  else return false;
  g.ruchy++;
  for(const x of [0,1])if(!g.rece[x].length&&!g.moce[x].length)g.pas[x]=true;
  if(g.pas[0]&&g.pas[1]){
    const a=suma(g,0),b=suma(g,1);g.wynikRundy=[a,b];
    if(a<=b)g.zycia[0]--;if(b<=a)g.zycia[1]--;
    if(a>b)g.pkt[0]++;if(b>a)g.pkt[1]++;
    g.faza='runda';
  }else g.tura=g.pas[wrog(k)]?k:wrog(k);
  return true;
}
function nastepna(g){
  if(g.faza!=='runda')return;
  if(g.zycia[0]<=0||g.zycia[1]<=0||!g.rece[0].length&&!g.rece[1].length){g.faza='koniec';return}
  const [a,b]=g.wynikRundy;g.starcie++;g.stol=[[],[]];g.mroz=[null,null];g.rog=[null,null];g.pas=[0,1].map(x=>!g.rece[x].length&&!g.moce[x].length);
  g.tura=a<b?0:b<a?1:wrog(g.tura);if(g.pas[g.tura])g.tura=wrog(g.tura);g.wynikRundy=null;g.faza='gra';g.ost=null;
}
const zwyciezca=g=>g.zycia[0]===g.zycia[1]?(g.pkt[0]===g.pkt[1]?-1:g.pkt[0]>g.pkt[1]?0:1):g.zycia[0]>g.zycia[1]?0:1;
function bot(g){ // zawsze gracz nr 1
  const ja=suma(g,1),on=suma(g,0),roz=on-ja,reka=[...g.rece[1]].sort((a,b)=>SILA[g.slowa[a][0]]-SILA[g.slowa[b][0]]),ma=m=>g.moce[1].includes(m);
  if(g.pas[0]&&ja>on)return{co:'pas'};
  const max=Math.max(0,...g.stol[0].map(c=>sila(g,0,c)));
  if(ma('ogien')&&(max>=8||g.pas[0]&&max>roz&&roz>=0))return{co:'moc',m:'ogien'};
  const nr=najRzad(g,0),zysk=suma(g,0,nr)-g.stol[0].filter(c=>rzad(g.slowa[c.s][1])===nr).length;
  if(ma('mroz')&&g.mroz[0]===null&&zysk>=9)return{co:'moc',m:'mroz'};
  if(ma('rog')&&g.rog[1]===null&&suma(g,1,najRzad(g,1))>=11)return{co:'moc',m:'rog'};
  if(!reka.length)return{co:'pas'};
  if(!g.pas[0]&&(g.zycia[1]===2&&(roz>16||ja-on>12&&reka.length<=5)))return{co:'pas'};
  if(g.pas[0]&&g.zycia[1]===2&&roz>14)return{co:'pas'};
  const s=g.pas[0]?reka.find(s=>SILA[g.slowa[s][0]]>roz)??reka[reka.length-1]:reka[losuj(reka.length)];
  return{co:'karta',s,ok:Math.random()<.78};
}

/* ---------- widok, wspólny dla gry i pojedynku z mieszkańcem ---------- */
function miniKarta(g,k,c){
  const w=g.slowa[c.s],m=el('div','kMala'+(c.ok?'':' slaba')+(g.mroz[k]===rzad(w[1])?' zimna':''));m.dataset.s=c.s;
  m.append(el('b','',sila(g,k,c)),el('span','',w[1]));m.title=`${w[1]}: ${w[2]}`;return m;
}
function strona(g,k,ja){
  const d=el('div','kStrona '+(k===ja?'moja':'wroga'));
  for(const r of k===ja?[0,1,2]:[2,1,0]){
    const w=el('div','kRzad'+(g.mroz[k]===r?' mroz':'')+(g.rog[k]===r?' rog':'')),l=el('div','kZnak',RZEDY[r][0]);l.title=RZEDY[r][1];l.append(el('b','',suma(g,k,r)));
    const t=el('div','kKarty');t.append(...g.stol[k].filter(c=>rzad(g.slowa[c.s][1])===r).map(c=>miniKarta(g,k,c)));w.append(l,t);d.append(w);
  }
  return d;
}
function pasek(g,k,ja,o){
  const p=el('div','kPasek'+(g.faza==='gra'&&g.tura===k?' tura':''));
  const zy=el('span','kZycia','♥'.repeat(Math.max(0,g.zycia[k]))+'♡'.repeat(2-Math.max(0,g.zycia[k])));zy.setAttribute('aria-label','Życia: '+g.zycia[k]);
  p.append(o.awatar(k),el('b','',o.imie(k)),zy,el('span','kIle',`${g.rece[k].length} kart`));if(g.pas[k]&&g.faza==='gra')p.append(el('span','kPas','pas'));p.append(el('strong','kSuma',suma(g,k)));return p;
}
const opisRuchu=(g,ja,o)=>{const x=g.ost;if(!x)return g.tura===ja?'Zaczynasz! Wybierz kartę.':`Zaczyna ${o.imie(g.tura)}.`;const kto=x.k===ja?'Ty':o.imie(x.k);return kto+': '+(x.co==='pas'?'pas':x.co==='moc'?MOCE[x.m][0]+' '+MOCE[x.m][1]:`${g.slowa[x.s][1]} (${g.slowa[x.s][2]})`+(x.ok?'':', złe tłumaczenie, pół siły'))};
/* o: {imie(k),awatar(k),akcja(d),dalej(),koniec?} */
function widok(root,g,ja,o){
  const plansza=el('div','kPlansza'),sr=el('p','kOpis',opisRuchu(g,ja,o));sr.setAttribute('role','status');
  plansza.append(pasek(g,wrog(ja),ja,o),strona(g,wrog(ja),ja),sr,strona(g,ja,ja),pasek(g,ja,ja,o));
  const moge=g.faza==='gra'&&g.tura===ja&&!g.pas[ja],stara=root.querySelector('.kReka'),x=stara?stara.scrollLeft:0,reka=el('div','kReka'+(moge?'':' czeka'));
  for(const s of [...g.rece[ja]].sort((a,b)=>SILA[g.slowa[b][0]]-SILA[g.slowa[a][0]])){
    const w=g.slowa[s],b=el('button','kKarta p'+w[0]);b.type='button';b.disabled=!moge;b.append(el('b','',SILA[w[0]]),el('i','',RZEDY[rzad(w[1])][0]));const n=el('span','',w[1]);n.lang='es';b.append(n);
    b.setAttribute('aria-label',`${w[1]}, siła ${SILA[w[0]]}`);b.onclick=()=>pytaj(root,g,s,o);reka.append(b);
  }
  for(const m of g.moce[ja]){
    const [e,n,op]=MOCE[m],b=el('button','kKarta kMoc');b.type='button';b.disabled=!moge||!(m==='rog'?g.stol[ja].length:g.stol[wrog(ja)].length);b.append(el('i','',e),el('span','',n));
    b.onclick=()=>zapytajMoc(root,m,o);b.title=op;reka.append(b);
  }
  const dol=el('div','kDol'),pas=el('button','drugi','Pasuję');pas.type='button';pas.disabled=!moge;pas.onclick=()=>o.akcja({co:'pas'});dol.append(reka,pas);
  root.replaceChildren(plansza,dol);reka.scrollLeft=x;
  if(g.faza!=='gra'){
    const [a,b]=g.wynikRundy,m=ja?b:a,w=ja?a:b,k=el('div','swKarta');
    if(g.faza==='runda'){k.append(el('h2','',m===w?'Remis w rundzie':m>w?'Wygrywasz rundę!':'Rundę wygrywa '+o.imie(wrog(ja))),el('p','',`${m} : ${w}`));const d=el('button','glowny','Dalej');d.type='button';d.onclick=o.dalej;k.append(d)}
    else{if(!o.koniec)return;const z=zwyciezca(g);k.append(...o.koniec(z===ja?1:z<0?0:-1))}
    const t=el('div','kNad');t.append(k);root.append(t);
  }
}
function pytaj(root,g,s,o){
  const w=g.slowa[s],p=api.pytania([w],[w[0]],2)[0],t=el('div','kNad'),k=el('div','swKarta'),h=el('h2','',w[1]);h.lang='es';
  k.append(h,el('p','',`Dobre tłumaczenie to siła ${SILA[w[0]]}, złe tylko ${Math.ceil(SILA[w[0]]/2)}.`));
  p.odp.forEach((x,i)=>{const b=el('button','kOdp',x);b.type='button';b.onclick=()=>{const ok=i===p.ok;api.zapamietaj(w[1],ok);k.querySelectorAll('button').forEach((q,n)=>{q.disabled=true;q.classList.add(n===p.ok?'dobra':'zla')});ok?api.Dzwiek.para(1):api.Dzwiek.pudlo();setTimeout(()=>{t.remove();o.akcja({co:'karta',s,ok})},ok?450:1300)};k.append(b)});
  const n=el('button','tekstowy ciemny','Inna karta');n.type='button';n.onclick=()=>t.remove();k.append(n);t.append(k);root.append(t);
}
function zapytajMoc(root,m,o){
  const t=el('div','kNad'),k=el('div','swKarta'),b=el('button','glowny','Użyj'),n=el('button','tekstowy ciemny','Nie teraz');b.type=n.type='button';
  b.onclick=()=>{t.remove();o.akcja({co:'moc',m})};n.onclick=()=>t.remove();k.append(el('h2','',MOCE[m][0]+' '+MOCE[m][1]),el('p','',MOCE[m][2]),b,n);t.append(k);root.append(t);
}
function dzwiekRuchu(g){const x=g.ost;if(!x)return;if(x.co==='moc')api.Dzwiek.gra(x.m==='ogien'?[52,64,57]:x.m==='mroz'?[88,83,80]:[64,71,76],.07);else if(x.co==='karta')api.Dzwiek.karta()}

/* ---------- tryb gry ---------- */
let idGry=null,ruchy=-1,stanW='';
function nowa(baza,o,talie){
  if(baza.imiona.length<2){baza.bot=true;baza.imiona=[baza.imiona[0],'Don Ramón'];baza.postacie=[baza.postacie[0],'@🤵'];talie=[talie[0],talie[0]]}
  return rozdaj(baza,talie,o.poziomy);
}
function tik(){
  const g=G();if(!g||g.faza==='koniec')return;
  if(g.faza==='runda')return api.zegar(dalej,7000);
  if(g.bot&&g.tura===1)api.zegar(()=>{const g=G();if(g&&g.tryb==='karty')akcja(1,bot(g))},1500);
}
function akcja(k,d){const g=G();if(!g||g.tryb!=='karty'||!d||!api.gotowe())return;if(!ruch(g,k,d))return;g.proby++;api.rozglos();tik()}
function dalej(){const g=G();if(!g||g.tryb!=='karty'||g.faza!=='runda')return;nastepna(g);api.rozglos();tik()}
function rysuj(){
  const g=G(),ja=api.ja(),nowaGra=idGry!==g.id,imie=k=>k===ja?'Ty':g.imiona[k]||'Druga osoba';
  if(nowaGra){idGry=g.id;ruchy=g.ruchy;stanW='';api.nowyEkran();$('lista').textContent='';g.kolej.forEach(s=>$('lista').prepend(api.wpis(s)));uloz()}
  const st=JSON.stringify([g.ruchy,g.faza,g.starcie,g.tura,g.imiona]);
  if(stanW!==st){ // nie przerywaj pytania o tłumaczenie, gdy przychodzi stan bez zmian w grze
    stanW=st;widok($('karty'),g,ja,{imie,awatar:k=>api.awatar(g.postacie[k]),akcja:d=>api.gosc()?api.wyslij({t:'kruch',d}):akcja(0,d),dalej:()=>api.gosc()?api.wyslij({t:'dalej'}):dalej()});
    if(g.ruchy!==ruchy){ruchy=g.ruchy;dzwiekRuchu(g);if(g.ost&&g.ost.co==='karta')$('lista').prepend(api.wpis(g.ost.s))}
  }
  $('wynik').replaceChildren(...[ja,1-ja].map(i=>api.gracz(i,imie(i),'gracz '+(i===ja?'ja':'on')+(g.faza==='gra'&&g.tura===i?' tura':''))));
  $('reakcje').hidden=!!g.bot;$('odliczanie').hidden=true;api.rysujPropozycje();$('pusto').hidden=g.kolej.length>0;
  if(g.faza==='koniec'){const z=zwyciezca(g);api.finisz(nowaGra,`Wygrane rundy ${g.pkt[ja]} : ${g.pkt[1-ja]}. Dobrze przetłumaczone karty ${g.traf[ja].length} : ${g.traf[1-ja].length}.`,z<0?0:z===ja?1:-1)}
}
function uloz(){const r=$('karty'),t=r.getBoundingClientRect().top+window.scrollY;r.style.height=Math.max(500,Math.min(860,window.innerHeight-t-10))+'px'}

/* ---------- pojedynek z mieszkańcem, tylko na tym urządzeniu ---------- */
function pojedynek(root,{npc,postac,slowa,poziomy,koniec}){
  let zegar=0,zyje=true;
  const g=rozdaj({},[slowa,tasuj([...slowa,...slowa.slice(0,3)])],poziomy);
  const o={imie:k=>k?npc.imie:'Ty',awatar:k=>api.awatar(k?'@'+npc.e:postac),akcja:d=>{if(ruch(g,0,d))po()},dalej:()=>{clearTimeout(zegar);nastepna(g);po()},koniec:w=>koniec(w)};
  function po(){
    if(!zyje)return;dzwiekRuchu(g);widok(root,g,0,o);clearTimeout(zegar);
    if(g.faza==='gra'&&g.tura===1)zegar=setTimeout(()=>{if(zyje&&ruch(g,1,bot(g)))po()},1400);
  }
  po();return()=>{zyje=false;clearTimeout(zegar)};
}
return {nowa,tik,akcja,dalej,rysuj,uloz,stop(){idGry=null;stanW=''},pojedynek,zasady:{rozdaj,ruch,bot,nastepna,zwyciezca,suma}};
};
