/* Quiz na czas: fiszka i cztery odpowiedzi. Im szybciej, tym więcej punktów.
   Czas odpowiedzi mierzy każde urządzenie u siebie, więc opóźnienie sieci nikogo nie krzywdzi. Solo gra się z botem. */
window.stworzQuiz=function(api){
'use strict';
const {$,el,losuj}=api,G=()=>api.stan(),NA_WYNIK=12,KSZTALTY=['▲','◆','●','■'];
let idGry=null,klucz='',faza='',od=0,opozniony=0,kafle=[];

function nowa(baza,o){
  if(baza.imiona.length<2){baza.bot=true;baza.imiona=[baza.imiona[0],'Luis'];baza.postacie=[baza.postacie[0],'@👨‍🏫'];baza.pkt=[0,0]}
  return Object.assign(baza,{pyt:api.pytania(baza.slowa,o.poziomy,3),nr:0,faza:'gotow',czas:2,kolej:[],gotowi:[],odp:baza.imiona.map(()=>null),wyniki:null,traf:baza.imiona.map(()=>[]),serie:baza.imiona.map(()=>0)});
}
function tik(){
  const g=G();if(!g||g.faza==='koniec')return;
  api.zegar(()=>{
    const g=G();if(!g)return;
    if(api.gotowe()){
      g.czas--;
      if(g.faza==='gotow'&&g.czas<=0){g.faza='pyt';g.czas=g.sek;api.rozglos();botuj()}
      else if(g.faza==='pyt'&&g.czas<=0){api.rozglos();return api.zegar(ocen,500)}
      else if(g.faza==='wynik'&&g.czas<=0)return nastepne();
      else api.rozglos();
    }
    tik();
  },1000);
}
let zegarBota=0;
function botuj(){
  const g=G();clearTimeout(zegarBota);if(!g||!g.bot||g.odp[1])return;
  const nr=g.nr,id=g.id,ms=(.22+Math.random()*.5)*g.sek*1000,dobrze=Math.random()<.72;
  const w=dobrze?g.pyt[nr].ok:(g.pyt[nr].ok+1+losuj(3))%4;
  zegarBota=setTimeout(()=>{const n=G();if(n&&n.id===id&&n.nr===nr)odpowiedz(1,{nr,w,ms})},ms);
}
function odpowiedz(kto,d){
  const g=G();
  if(!g||g.tryb!=='quiz'||g.faza!=='pyt'||d.nr!==g.nr||g.odp[kto]||![0,1,2,3].includes(d.w)||!Number.isFinite(d.ms))return;
  g.odp[kto]={w:d.w,ms:Math.max(0,Math.min(g.sek*1000,d.ms))};
  if(!sprawdz())api.rozglos();
}
/* wszyscy obecni odpowiedzieli albo są gotowi: dalej bez czekania */
function sprawdz(){
  const g=G(),tu=api.obecni();
  if(g.faza==='pyt'&&tu.every(i=>g.odp[i])){ocen();return true}
  if(g.faza==='wynik'&&tu.every(i=>g.gotowi.includes(i))){nastepne();return true}
  return false;
}
function ocen(){
  const g=G();if(!g||g.faza!=='pyt')return;
  const p=g.pyt[g.nr];
  g.wyniki=g.odp.map((o,i)=>{
    const ok=!!o&&o.w===p.ok;g.serie[i]=ok?g.serie[i]+1:0;
    // jak w teleturnieju: 1000 za błyskawiczną, 500 za ostatnią chwilę, do tego 100 za każdą kolejną w serii
    const pkt=ok?Math.round(1000-500*o.ms/(g.sek*1000))+100*Math.min(5,g.serie[i]-1):0;
    g.pkt[i]+=pkt;if(ok)g.traf[i].push(p.s);
    return {w:o?o.w:-1,ms:o?o.ms:null,ok,pkt};
  });
  g.kolej.push(p.s);g.proby++;g.faza='wynik';g.czas=NA_WYNIK;g.gotowi=g.bot?[1]:[];
  api.rozglos();tik();
}
function nastepne(){
  const g=G();
  if(g.nr+1>=g.pyt.length){g.faza='koniec';return api.rozglos()}
  g.nr++;g.faza='gotow';g.czas=2;g.odp=g.imiona.map(()=>null);g.wyniki=null;g.gotowi=[];api.rozglos();tik();
}
function dalej(kto){
  const g=G();if(!g||g.tryb!=='quiz'||g.faza!=='wynik'||g.gotowi.includes(kto))return;
  g.gotowi.push(kto);if(!sprawdz())api.rozglos();
}
function wybierz(i){
  const g=G(),ja=api.ja();if(!g||g.faza!=='pyt'||g.odp[ja]||g.czas<=0||faza!=='pyt'||moja!==null)return;
  const d={nr:g.nr,w:i,ms:performance.now()-od};
  moja=i;kafle.forEach((k,n)=>{k.disabled=true;k.classList.toggle('moja',n===i)});api.Dzwiek.karta();
  if(api.gosc())api.wyslij(Object.assign({t:'quiz'},d));else odpowiedz(0,d);
}
let moja=null;
addEventListener('keydown',e=>{const g=G();if(g&&g.tryb==='quiz'&&/^[1-4]$/.test(e.key)&&!/^(INPUT|SELECT)$/.test(e.target.tagName))wybierz(e.key-1)});
const kliknijDalej=()=>{if(api.gosc())api.wyslij({t:'dalej'});else dalej(0)};
const nazwa=i=>api.nick(i);let odpowiedzialo=0;

function rysuj(){
  const g=G(),ja=api.ja(),root=$('quiz'),nowaGra=idGry!==g.id,k=g.id+':'+g.nr,p=g.pyt[g.nr],s=g.slowa[p.s];
  if(nowaGra){
    idGry=g.id;klucz='';api.nowyEkran();$('lista').textContent='';
    (g.faza==='wynik'?g.kolej.slice(0,-1):g.kolej).forEach(x=>$('lista').prepend(api.wpis(x)));
  }
  const nowe=klucz!==k;
  if(nowe){
    klucz=k;faza='';moja=null;odpowiedzialo=0;
    const f=el('div','qFiszka'),w=el('strong','',s[1]);w.lang='es';f.append(w,api.glosnik(s[1]));
    kafle=p.odp.map((t,i)=>{const b=el('button','qOdp q'+i);b.type='button';b.lang='pl';const z=el('i','',KSZTALTY[i]);z.setAttribute('aria-hidden','true');b.append(z,el('span','',t),el('div','qKto'));b.onclick=()=>wybierz(i);return b});
    const gora=el('div','qGora');gora.append(el('span','qNr'),el('b','qCzas'),el('span','qStan'));
    const pas=el('div','qPas');pas.append(el('i'));const o=el('div','qOdpowiedzi');o.append(...kafle);
    root.replaceChildren(gora,f,pas,o);$('glos').textContent='Jak przetłumaczysz: '+s[1];
  }
  root.dataset.faza=g.faza;
  const q=x=>root.querySelector(x);
  q('.qNr').textContent=`${g.nr+1}/${g.pyt.length}`;
  q('.qCzas').textContent=g.faza==='gotow'?'Uwaga…':g.faza==='pyt'?Math.max(0,g.czas):'';
  if(g.faza==='pyt'&&faza!=='pyt'){
    od=performance.now()-(g.sek-g.czas)*1000;const i=q('.qPas i');i.style.animation=`qczas ${g.sek}s linear both`;i.style.animationDelay=-(g.sek-g.czas)+'s';
    api.Dzwiek.gra([64,69,76],.07);
  }
  if(g.faza==='pyt'){
    const inni=api.inni(),juzOni=inni.filter(i=>g.odp[i]),czekam=inni.filter(i=>!g.odp[i]),me=g.odp[ja]||moja!==null;
    if(juzOni.length>odpowiedzialo)api.Dzwiek.ciszej(.7,()=>api.Dzwiek.karta());odpowiedzialo=juzOni.length; // słychać, że ktoś już wybrał
   if(g.odp[ja]&&moja===null){moja=g.odp[ja].w;kafle[moja].classList.add('moja')}
    kafle.forEach(b=>b.disabled=!!me||g.czas<=0);
    q('.qStan').textContent=inni.length>1?(me&&czekam.length?'Czekamy: '+czekam.map(nazwa).join(', '):juzOni.length?`Już: ${juzOni.length} z ${inni.length}`:''):juzOni.length?`${nazwa(inni[0])}: już!`:me&&inni.length?`Czekamy: ${nazwa(inni[0])}`:'';
  }else kafle.forEach(b=>b.disabled=true);
  if(g.wyniki&&faza!=='wynik'){
    const swiezo=!nowe&&!nowaGra,w=g.wyniki,dobrzy=w.map((x,i)=>[x,i]).filter(([x])=>x.ok).sort((a,b)=>a[0].ms-b[0].ms);
    q('.qPas i').style.animationPlayState='paused';
    kafle.forEach((b,i)=>{b.classList.add(i===p.ok?'dobra':'zla');w.forEach((x,g2)=>{if(x.w===i)b.lastChild.append(api.awatar(g.postacie[g2]))})});
    const karta=el('div','qFiszka wynik'),nag=el('p','qNag',dobrzy.length?(dobrzy.length>2||dobrzy.length>1&&w.length>2?'Najszybciej: ':dobrzy.length>1?'Szybciej: ':'Punkt zdobywa: ')+nazwa(dobrzy[0][1]):'Nikt nie trafił');
    const lista=el('p','qPkt',w.map((x,i)=>[x,i]).filter(([,i])=>api.obecni().includes(i)).map(([x,i])=>`${nazwa(i)}: ${x.ok?'+'+x.pkt+' ('+(x.ms/1000).toFixed(1).replace('.',',')+' s)':x.w<0?'brak odpowiedzi':'pudło'}`).join(' · '));
    const tresc=el('div','qTresc');tresc.append(api.trescHasla(p.s));
    const d=el('button','glowny','Dalej');d.type='button';d.id='qDalej';d.onclick=kliknijDalej;
    karta.append(nag,lista,tresc,d);q('.qFiszka').replaceWith(karta);q('.qStan').textContent='';
    const li=api.wpis(p.s);li.classList.add('nowe');$('lista').prepend(li);$('glos').textContent=nag.textContent+'. '+lista.textContent;
    if(swiezo){
      w[ja]=w[ja]||{};api.zapiszWynik(p.s,w[ja].ok,g.serie[ja]);
      if(w[ja].ok){api.Dzwiek.para(g.serie[ja]);if(g.serie[ja]>1)api.okrzyk(g.serie[ja],'z rzędu')}else api.Dzwiek.pudlo();
      if(dobrzy.length)api.odlamki(kafle[p.ok],14);
    }
  }
  const d=$('qDalej');if(d){const juz=g.gotowi.includes(ja);d.disabled=juz;d.textContent=juz?'Czekam…':`Dalej (${g.czas})`}
  faza=g.faza==='koniec'?'wynik':g.faza;
  $('wynik').replaceChildren(...[ja,...api.inni()].map(i=>api.gracz(i,nazwa(i),'gracz '+(i===ja?'ja':'on'))));
  $('reakcje').hidden=!!g.bot;$('odliczanie').hidden=true;api.rysujPropozycje();$('pusto').hidden=g.kolej.length>0;
  if(g.faza==='koniec')api.finisz(nowaGra,api.punktyKonca()+(api.obecni().length<3?` Dobre odpowiedzi ${g.traf[ja].length} : ${g.traf[api.inni()[0]??1-ja].length}.`:` Twoje dobre odpowiedzi: ${g.traf[ja].length}.`));
  if(nowaGra)uloz();
}
function uloz(){const r=$('quiz'),t=r.getBoundingClientRect().top+window.scrollY;r.style.height=Math.max(430,Math.min(780,window.innerHeight-t-12))+'px'}
function stop(){clearTimeout(opozniony);clearTimeout(zegarBota);idGry=null;klucz=''}
return {nowa,tik(){tik();const g=G();if(g&&g.faza==='pyt')botuj()},dalej,odpowiedz,rysuj,uloz,stop,sprawdz};
};
