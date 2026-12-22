/* Bitwa słów: pojedynek na karty ze słów zdobytych w otwartym świecie, do dwóch wygranych rund.
   Karta z trudniejszego poziomu jest silniejsza, ale żeby zagrać ją z pełną siłą, trzeba znać tłumaczenie.
   Zasady działają na zwykłym obiekcie g, więc ten sam kod prowadzi grę we dwoje i pojedynek z mieszkańcem. */
window.stworzKarty=function(api){
'use strict';
const {$,el,losuj,tasuj}=api,G=()=>api.stan(),REKA=8;
const SILA={A1:2,A2:3,B1:5,B2:6,C1:8,C2:10},TARCZA=2,
 RZEDY=[['⚔️','Atak'],['🏹','Łucznicy'],['🛡️','Obrona']]; // gracz sam wybiera, do którego rzędu kładzie kartę
const MOCE={ogien:['🔥','Ogień','Pali najsilniejszą kartę przeciwnika.'],mroz:['❄️','Mróz','Najsilniejszy rząd przeciwnika: każda karta ma siłę 1.'],rog:['📯','Róg','Podwaja siłę Twojego najsilniejszego rzędu.']};
const wrog=k=>1-k,rzad=c=>c.r||0,polowa=p=>Math.ceil(p/2);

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
const sila=(g,k,c)=>{const r=rzad(c);return(g.mroz[k]===r?1:c.p)*(g.rog[k]===r?2:1)};
const suma=(g,k,r)=>g.stol[k].filter(c=>r===undefined||rzad(c)===r).reduce((a,c)=>a+sila(g,k,c),0);
const najRzad=(g,k)=>[0,1,2].sort((a,b)=>suma(g,k,b)-suma(g,k,a))[0];
/* Co trafi karta o sile p położona w rzędzie r. Kart w obronie nie da się zaatakować.
   Atak bije najsilniejszą odsłoniętą kartę połową swojej siły, łucznicy zabierają 1 każdej karcie z liczniejszego odsłoniętego rzędu. */
function cele(g,k,r,p){
  const w=wrog(k),odkryte=g.stol[w].filter(c=>rzad(c)!==2);if(r===2||!odkryte.length)return[];
  if(r===0){const c=odkryte.reduce((a,c)=>sila(g,w,c)>sila(g,w,a)?c:a);return[[c,Math.min(c.p,polowa(p))]]}
  const w0=odkryte.filter(c=>rzad(c)===0),w1=odkryte.filter(c=>rzad(c)===1);return(w1.length>w0.length?w1:w0).map(c=>[c,1]);
}
/* ruch: {co:'karta',s,r,ok} | {co:'moc',m} | {co:'pas'}; zwraca true, gdy był dozwolony */
function ruch(g,k,d){
  if(g.faza!=='gra'||g.tura!==k||g.pas[k])return false;
  if(d.co==='karta'){
    const i=g.rece[k].indexOf(d.s);if(i<0||![0,1,2].includes(d.r))return false;
    g.rece[k].splice(i,1);const pelna=SILA[g.slowa[d.s][0]],ok=d.ok===true;
    const p=(ok?pelna:polowa(pelna)),w=wrog(k),ciosy=cele(g,k,d.r,p).map(([c,ile])=>{const r=rzad(c),przed=sila(g,w,c);c.p-=ile;return{s:c.s,r,ile,przed,padl:c.p<=0}});
    g.stol[w]=g.stol[w].filter(c=>c.p>0);g.stol[k].push({s:d.s,r:d.r,p:p+(d.r===2?TARCZA:0),ok});if(ok)g.traf[k].push(d.s);g.kolej.push(d.s);g.ost={k,co:'karta',s:d.s,r:d.r,ok,sila:p,ciosy};
  }else if(d.co==='moc'){
    const i=g.moce[k].indexOf(d.m);if(i<0)return false;
    const w=wrog(k);let ciosy=[];
    if(d.m==='ogien'){if(!g.stol[w].length)return false;const n=g.stol[w].reduce((a,c)=>sila(g,w,c)>sila(g,w,a)?c:a);ciosy=[{s:n.s,r:rzad(n),ile:sila(g,w,n),przed:sila(g,w,n),padl:true}];g.stol[w]=g.stol[w].filter(c=>c!==n)}
    if(d.m==='mroz'){if(!g.stol[w].length)return false;const r=najRzad(g,w);ciosy=g.stol[w].filter(c=>rzad(c)===r).map(c=>({s:c.s,r,przed:sila(g,w,c),ile:0,padl:false}));g.mroz[w]=r;ciosy.forEach(q=>q.ile=q.przed-sila(g,w,g.stol[w].find(c=>c.s===q.s)))}
    if(d.m==='rog'){if(!g.stol[k].length)return false;g.rog[k]=najRzad(g,k)}
    g.moce[k].splice(i,1);g.ost={k,co:'moc',m:d.m,ciosy};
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
  const nr=najRzad(g,0),zysk=suma(g,0,nr)-g.stol[0].filter(c=>rzad(c)===nr).length;
  if(ma('mroz')&&g.mroz[0]===null&&zysk>=9)return{co:'moc',m:'mroz'};
  if(ma('rog')&&g.rog[1]===null&&suma(g,1,najRzad(g,1))>=11)return{co:'moc',m:'rog'};
  if(!reka.length)return{co:'pas'};
  if(!g.pas[0]&&(g.zycia[1]===2&&(roz>16||ja-on>12&&reka.length<=5)))return{co:'pas'};
  if(g.pas[0]&&g.zycia[1]===2&&roz>14)return{co:'pas'};
  const s=g.pas[0]?reka.find(s=>SILA[g.slowa[s][0]]>roz)??reka[reka.length-1]:reka[losuj(reka.length)];
  // rząd: co da najwięcej punktów różnicy, z odrobiną przypadku
  const ok=Math.random()<.78,p=ok?SILA[g.slowa[s][0]]:polowa(SILA[g.slowa[s][0]]),zyskR=r=>(r===2?TARCZA:0)+cele(g,1,r,p).reduce((a,[c,ile])=>a+Math.min(ile,sila(g,0,c)),0)+Math.random()*1.5;
  return{co:'karta',s,ok,r:[0,1,2].map(r=>[r,zyskR(r)]).sort((a,b)=>b[1]-a[1])[0][0]};
}

/* ---------- widok, wspólny dla gry i pojedynku z mieszkańcem ---------- */
function miniKarta(g,k,c){
  const w=g.slowa[c.s],m=el('div','kMala'+(c.ok?'':' slaba')+(g.mroz[k]===rzad(c)?' zimna':''));m.dataset.s=c.s;
  m.append(el('b','',sila(g,k,c)),el('span','',w[1]));m.title=`${w[1]}: ${w[2]}`;return m;
}
function strona(g,k,ja){
  const d=el('div','kStrona '+(k===ja?'moja':'wroga'));
  for(const r of k===ja?[0,1,2]:[2,1,0]){
    const w=el('div','kRzad r'+r+(g.mroz[k]===r?' mroz':'')+(g.rog[k]===r?' rog':'')),l=el('div','kZnak',RZEDY[r][0]);l.title=RZEDY[r][1];l.setAttribute('aria-label',RZEDY[r][1]);l.append(el('b','',suma(g,k,r)));
    const t=el('div','kKarty');t.dataset.r=r;t.append(...g.stol[k].filter(c=>rzad(c)===r).map(c=>miniKarta(g,k,c)));w.append(l,t);d.append(w);
  }
  return d;
}
function pasek(g,k,ja,o){
  const p=el('div','kPasek'+(g.faza==='gra'&&g.tura===k?' tura':''));
  const zy=el('span','kZycia','♥'.repeat(Math.max(0,g.zycia[k]))+'♡'.repeat(2-Math.max(0,g.zycia[k])));zy.setAttribute('aria-label','Życia: '+g.zycia[k]);
  p.append(o.awatar(k),el('b','',o.imie(k)),zy,el('span','kIle',`${g.rece[k].length} kart`));if(g.pas[k]&&g.faza==='gra')p.append(el('span','kPas','pas'));p.append(el('strong','kSuma',suma(g,k)));return p;
}
const opisRuchu=(g,ja,o)=>{const x=g.ost;if(!x)return g.tura===ja&&!o.kibic?'Zaczynasz! Wybierz kartę, a potem rząd.':`Zaczyna ${o.imie(g.tura)}.`;const kto=o.imie(x.k);return kto+': '+(x.co==='pas'?'pas':x.co==='moc'?MOCE[x.m][0]+' '+MOCE[x.m][1]:`${RZEDY[x.r||0][0]} ${g.slowa[x.s][1]} (${g.slowa[x.s][2]})`+(x.ok?'':', złe tłumaczenie, pół siły'))+(x.ciosy&&x.ciosy.length?`, −${x.ciosy.reduce((a,c)=>a+c.ile,0)}`:'')};
/* o: {imie(k),awatar(k),akcja(d),dalej(),koniec?} */
function widok(root,g,ja,o,swiezy){
  const plansza=el('div','kPlansza'),sr=el('p','kOpis',opisRuchu(g,ja,o));sr.setAttribute('role','status');
  plansza.append(pasek(g,wrog(ja),ja,o),strona(g,wrog(ja),ja),sr,strona(g,ja,ja),pasek(g,ja,ja,o));
  const moge=!o.kibic&&g.faza==='gra'&&g.tura===ja&&!g.pas[ja],stara=root.querySelector('.kReka'),x=stara?stara.scrollLeft:0,reka=el('div','kReka'+(moge?'':' czeka'));
  if(o.kibic)reka.append(el('p','kKibic',`Kibicujesz. Walczą: ${o.imie(0)} i ${o.imie(1)}.`));
  for(const s of (o.kibic?[]:[...g.rece[ja]]).sort((a,b)=>SILA[g.slowa[b][0]]-SILA[g.slowa[a][0]])){
    const w=g.slowa[s],b=el('button','kKarta p'+w[0]);b.type='button';b.disabled=!moge;b.append(el('b','',SILA[w[0]]));const n=el('span','',w[1]);n.lang='es';b.append(n);
    b.setAttribute('aria-label',`${w[1]}, siła ${SILA[w[0]]}`);b.setAttribute('aria-pressed','false');b.onclick=()=>wybierzRzad(root,g,ja,s,b,o);reka.append(b);
  }
  for(const m of o.kibic?[]:g.moce[ja]){
    const [e,n,op]=MOCE[m],b=el('button','kKarta kMoc');b.type='button';b.disabled=!moge||!(m==='rog'?g.stol[ja].length:g.stol[wrog(ja)].length);b.append(el('i','',e),el('span','',n));
    b.onclick=()=>zapytajMoc(root,m,o);b.title=op;reka.append(b);
  }
  const dol=el('div','kDol'),pas=el('button','drugi','Pasuję');pas.type='button';pas.disabled=!moge;pas.onclick=()=>o.akcja({co:'pas'});dol.append(reka,pas);
  root.classList.remove('wybiera');root.replaceChildren(plansza,dol);reka.scrollLeft=x;
  if(g.faza!=='gra'){
    const [a,b]=g.wynikRundy,m=ja?b:a,w=ja?a:b,k=el('div','swKarta');
    if(g.faza==='runda'){k.append(el('h2','',m===w?'Remis w rundzie':m>w&&!o.kibic?'Wygrywasz rundę!':'Rundę wygrywa '+o.imie(m>w?ja:wrog(ja))),el('p','',`${m} : ${w}`));const d=el('button','glowny','Dalej');d.type='button';d.onclick=o.dalej;k.append(d)}
    else{if(!o.koniec)return;const z=zwyciezca(g);k.append(...o.koniec(z===ja?1:z<0?0:-1))}
    const t=el('div','kNad');t.append(k);root.append(t);
  }
  if(swiezy)scenaAtaku(root,g,ja,o);
}
/* po wybraniu karty każdy własny rząd pokazuje, co się w nim stanie */
function wybierzRzad(root,g,ja,s,b,o){
  const byla=b.getAttribute('aria-pressed')==='true';root.querySelectorAll('.kTu').forEach(x=>x.remove());root.querySelectorAll('.kKarta').forEach(x=>x.setAttribute('aria-pressed','false'));root.classList.toggle('wybiera',!byla);
  const op=root.querySelector('.kOpis');if(byla){op.textContent=opisRuchu(g,ja,o);return}
  b.setAttribute('aria-pressed','true');const p=SILA[g.slowa[s][0]];op.textContent=`Gdzie położysz „${g.slowa[s][1]}”?`;
  for(const r of [0,1,2]){
    const c=cele(g,ja,r,p),t=el('button','kTu');t.type='button';t.dataset.r=r;
    t.append(el('b','',RZEDY[r][1]),el('span','',r===2?`siła ${p+TARCZA}, nie do ruszenia`:!c.length?`siła ${p}, nie ma kogo trafić`:r===0?`siła ${p}, cios −${c[0][1]} w „${g.slowa[c[0][0].s][1]}”`:`siła ${p}, −1 dla ${c.length} ${c.length===1?'karty':'kart'}`));
    t.onclick=()=>pytaj(root,g,s,r,o);root.querySelector(`.moja .r${r}`).append(t);
  }
}
/* widok ataku: karta rusza na przeciwnika, trafione karty pokazują stratę; dotknięcie pomija scenę */
const maScene=x=>!!x&&!!x.ciosy&&x.ciosy.length>0;
function scenaAtaku(root,g,ja,o){
  const x=g.ost;if(!maScene(x))return;
  const rodz=x.co==='moc'?x.m:x.r===1?'luk':'miecz',moj=x.k===ja,t=el('div','kAtak '+rodz+(moj?'':' odWroga')),pole=el('div','kPole');t.setAttribute('aria-hidden','true');
  const duza=(s,sila)=>{const k=el('div','kDuza p'+g.slowa[s][0]);k.append(el('b','',sila),el('span','',g.slowa[s][1]),el('small','',g.slowa[s][2]));return k};
  const kto=el('div','kKto'),cel=el('div','kCel'),ost=el('div','kOstrze',{miecz:'⚔️',luk:'🏹',ogien:'🔥',mroz:'❄️'}[rodz]);
  kto.append(o.awatar(x.k));if(x.co==='karta')kto.append(duza(x.s,x.sila));else kto.append(el('div','kDuza czar',MOCE[x.m][0]));
  x.ciosy.slice(0,4).forEach(c=>{const d=el('div','kTrafiona'+(c.padl?' padl':''));d.append(duza(c.s,c.przed),el('strong','','−'+c.ile));cel.append(d)});if(x.ciosy.length>1)cel.classList.add('wiele');
  if(rodz==='luk'||rodz==='ogien'||rodz==='mroz')for(let i=0;i<(rodz==='luk'?5:7);i++){const p=el('i','kPocisk',{luk:'➶',ogien:'🔥',mroz:'❄️'}[rodz]);p.style.setProperty('--i',i);p.style.setProperty('--y',(i*37%60-30)+'px');pole.append(p)}
  const padlo=x.ciosy.filter(c=>c.padl).length;
  pole.append(kto,ost,cel);t.append(el('h2','',{miecz:'¡Al ataque!',luk:'¡Flechas!',ogien:'¡Fuego!',mroz:'¡Hielo!'}[rodz]),pole,el('p','',padlo?(padlo===1?'Karta pokonana!':`Pokonane karty: ${padlo}`):`${moj?'Przeciwnik traci':'Tracisz'} ${x.ciosy.reduce((a,c)=>a+c.ile,0)} pkt siły`));
  t.onclick=()=>t.remove();root.append(t);setTimeout(()=>api.Dzwiek.gra(rodz==='mroz'?[88,81]:[45,40,33],.05),620);
  setTimeout(()=>{if(!t.isConnected)return;t.remove();for(const c of x.ciosy){const m=root.querySelector(`.kMala[data-s="${c.s}"]`);if(m)m.classList.add('drgnela')}},SCENA);
}
const SCENA=2000;
function pytaj(root,g,s,r,o){
  const w=g.slowa[s],p=api.pytania([w],[w[0]],2)[0],t=el('div','kNad'),k=el('div','swKarta'),h=el('h2','',w[1]);h.lang='es';
  k.append(h,el('p','',`${RZEDY[r][0]} ${RZEDY[r][1]}. Dobre tłumaczenie to siła ${SILA[w[0]]+(r===2?TARCZA:0)}, złe tylko ${polowa(SILA[w[0]])+(r===2?TARCZA:0)}.`));
  p.odp.forEach((x,i)=>{const b=el('button','kOdp',x);b.type='button';b.onclick=()=>{const ok=i===p.ok;api.zapamietaj(w[1],ok);k.querySelectorAll('button').forEach((q,n)=>{q.disabled=true;q.classList.add(n===p.ok?'dobra':'zla')});ok?api.Dzwiek.para(1):api.Dzwiek.pudlo();setTimeout(()=>{t.remove();o.akcja({co:'karta',s,r,ok})},ok?450:1300)};k.append(b)});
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
  const [a,b]=baza.bot||!o.gracze||o.gracze.length!==2?[0,1]:o.gracze;baza.gracze=[a,b];
  return rozdaj(baza,[talie[a]||[],talie[b]||[]],o.poziomy);
}
function tik(){
  const g=G();if(!g||g.faza==='koniec')return;
  if(g.faza==='runda')return api.zegar(dalej,7000);
  if(!g.bot&&!api.obecni().includes(g.gracze[g.tura]))return api.zegar(()=>{const g=G();if(g&&g.tryb==='karty'&&!api.obecni().includes(g.gracze[g.tura]))wykonaj(g.tura,{co:'pas'})},12000); // ktoś wyszedł
  if(g.bot&&g.tura===1)api.zegar(()=>{const g=G();if(g&&g.tryb==='karty')wykonaj(1,bot(g))},1500+(maScene(g.ost)?SCENA:0));
}
/* kto: numer osoby w pokoju; kibic nie ma miejsca przy stole */
function akcja(kto,d){const g=G();if(g&&g.gracze&&g.gracze.includes(kto))wykonaj(g.gracze.indexOf(kto),d)}
function wykonaj(k,d){const g=G();if(!g||g.tryb!=='karty'||!d||!api.gotowe())return;if(!ruch(g,k,d))return;g.proby++;api.rozglos();tik()}
function dalej(kto=0){const g=G();if(g&&g.gracze&&!g.gracze.includes(kto))return;if(!g||g.tryb!=='karty'||g.faza!=='runda')return;nastepna(g);api.rozglos();tik()}
function rysuj(){
  const g=G(),kibic=!g.gracze.includes(api.ja()),ja=kibic?0:g.gracze.indexOf(api.ja()),nowaGra=idGry!==g.id,imie=k=>api.nick(g.gracze[k]);
  if(nowaGra){idGry=g.id;ruchy=g.ruchy;stanW='';api.nowyEkran();$('lista').textContent='';g.kolej.forEach(s=>$('lista').prepend(api.wpis(s)));uloz()}
  const st=JSON.stringify([g.ruchy,g.faza,g.starcie,g.tura,g.imiona]);
  if(stanW!==st){ // nie przerywaj pytania o tłumaczenie, gdy przychodzi stan bez zmian w grze
    stanW=st;widok($('karty'),g,ja,{imie,kibic,awatar:k=>api.awatar(g.postacie[g.gracze[k]]),akcja:d=>api.gosc()?api.wyslij({t:'kruch',d}):akcja(0,d),dalej:()=>api.gosc()?api.wyslij({t:'dalej'}):dalej(0)},g.ruchy!==ruchy);
    if(g.ruchy!==ruchy){ruchy=g.ruchy;dzwiekRuchu(g);if(g.ost&&g.ost.co==='karta'&&(kibic||g.ost.k!==ja))api.Dzwiek.ciszej(.6,()=>g.ost.ok?api.Dzwiek.para(1):api.Dzwiek.pudlo());if(g.ost&&g.ost.co==='karta')$('lista').prepend(api.wpis(g.ost.s))}
  }
  $('wynik').replaceChildren(...[ja,1-ja].map(i=>api.gracz(g.gracze[i],imie(i),'gracz '+(i===ja?'ja':'on')+(g.faza==='gra'&&g.tura===i?' tura':''))));
  $('reakcje').hidden=!!g.bot;$('odliczanie').hidden=true;api.rysujPropozycje();$('pusto').hidden=g.kolej.length>0;
  if(g.faza==='koniec'){const z=zwyciezca(g);api.finisz(nowaGra,`Wygrane rundy ${g.pkt[ja]} : ${g.pkt[1-ja]}. Dobrze przetłumaczone karty ${g.traf[ja].length} : ${g.traf[1-ja].length}.`,z<0?0:z===ja&&!kibic?1:-1,g.gracze[z<0?0:z])}
}
function uloz(){const r=$('karty'),t=r.getBoundingClientRect().top+window.scrollY;r.style.height=Math.max(500,Math.min(860,window.innerHeight-t-10))+'px'}

/* ---------- pojedynek z mieszkańcem, tylko na tym urządzeniu ---------- */
function pojedynek(root,{npc,twarz,slowa,poziomy,koniec}){
  let zegar=0,zyje=true,bylo=0;
  const g=rozdaj({},[slowa,tasuj([...slowa,...slowa.slice(0,3)])],poziomy);
  const o={imie:k=>k?npc.imie:'Ty',awatar:twarz,akcja:d=>{if(ruch(g,0,d))po()},dalej:()=>{clearTimeout(zegar);nastepna(g);po()},koniec:w=>koniec(w)};
  function po(){
    if(!zyje)return;dzwiekRuchu(g);widok(root,g,0,o,g.ruchy!==bylo);bylo=g.ruchy;clearTimeout(zegar);
    if(g.faza==='gra'&&g.tura===1)zegar=setTimeout(()=>{if(zyje&&ruch(g,1,bot(g)))po()},1400+(maScene(g.ost)?SCENA:0));
  }
  po();return()=>{zyje=false;clearTimeout(zegar)};
}
return {nowa,tik,sprawdz(){tik();return false},akcja,dalej,rysuj,uloz,stop(){idGry=null;stanW=''},pojedynek,zasady:{rozdaj,ruch,bot,nastepna,zwyciezca,suma}};
};
