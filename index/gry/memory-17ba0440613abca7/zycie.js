/* Codzienność w otwartym świecie: ogród, plecak i targ, rozbudowa domu, dramy w miasteczku oraz podziemia (kopalnia, piwnica, strych).
   Wszystko zapisuje się u gracza; innym wysyła się tylko wygląd ogrodu i to, na którym piętrze ktoś jest. */
window.stworzZycie=function(api){
'use strict';
const {el,losuj,tasuj,karta,guzik,okno,zamknijOkno,dymek,glosno,ctx,rr,pion,sqW,obrazek,rng}=api,P=()=>api.P();
const ROSLINY=window.SWIAT_ROSLINY,SKARBY=window.SWIAT_SKARBY,STWORKI=window.SWIAT_STWORKI,NARZ=window.SWIAT_NARZEDZIA,ROZB=window.SWIAT_ROZBUDOWA,DRAMY=window.SWIAT_DRAMY,DOBA=480000,GRZ=16;
const los=a=>a[losuj(a.length)],odl=(a,b,c,d)=>Math.hypot(a-c,b-d),ros=es=>ROSLINY.find(r=>r[0]===es),RZECZ={};
for(const r of ROSLINY)RZECZ[r[0]]={es:r[0],pl:r[1],e:r[2],cena:r[4]};for(const r of SKARBY)RZECZ[r[0]]={es:r[0],pl:r[1],e:r[2],cena:r[3],min:1};
const konserwa=es=>'k:'+es,rzecz=k=>k.startsWith('k:')?Object.assign({},RZECZ[k.slice(2)],{sloik:1,cena:Math.round(RZECZ[k.slice(2)].cena*2.3),pl:'przetwory: '+RZECZ[k.slice(2)].pl}):RZECZ[k];
const jest=k=>typeof k==='string'&&Object.hasOwn(RZECZ,k.startsWith('k:')?k.slice(2):k);
/* braki w starym zapisie uzupełniają się same */
function uzupelnij(p){
  p.eq=p.eq||{};p.nas=p.nas||{};p.dramy=(p.dramy||[]).filter(id=>DRAMY.some(d=>d.id===id));p.roz=p.roz||[];p.beczki=p.beczki||[];p.kop=Object.assign({pietro:1,pik:0,miecz:0},p.kop);
  for(const k in p.eq)if(!jest(k)||!(p.eq[k]>0))delete p.eq[k];if(p.drama&&!DRAMY.some(d=>d.id===p.drama.id&&d.kroki[p.drama.krok]))p.drama=null;
  if(!Array.isArray(p.ogrod)||p.ogrod.length!==GRZ)p.ogrod=Array(GRZ).fill(null);p.ogrod=p.ogrod.map(g=>g&&ros(g.r)?g:null);
}
const mam=(k)=>P().eq[k]||0,wez=(k,n)=>{const e=P().eq;e[k]=(e[k]||0)-n;if(e[k]<1)delete e[k]};
/* pierwszy raz w ręku: rzecz trafia do poznanych słów z otoczenia */
function daj(k,n=1){const p=P(),es=k.replace('k:','');p.eq[k]=(p.eq[k]||0)+n;if((p.rzeczy=p.rzeczy||[]).includes(es))return false;p.rzeczy.push(es);api.nagroda(2);return true}
const maRoz=id=>P().roz.includes(id);
const ILE=(n,a,b,c)=>n===1?a:/^([2-4]|.*[^1][2-4])$/.test(n)?b:c;

/* ---------- obrazki rzeczy ---------- */
function bryla(g,x,y,s,k){ // samorodek: miękki kamyk z połyskiem
  g.fillStyle='#14233f55';g.beginPath();g.ellipse(x,y+s*.42,s*.44,s*.12,0,0,7);g.fill();
  g.beginPath();[[-.46,.18],[-.34,-.24],[-.02,-.44],[.34,-.3],[.48,.1],[.26,.4],[-.24,.42]].forEach(([a,b],i)=>i?g.lineTo(x+a*s,y+b*s):g.moveTo(x+a*s,y+b*s));g.closePath();g.fillStyle=k;g.lineJoin='round';g.lineWidth=s*.09;g.strokeStyle='#14233f66';g.stroke();g.fill();
  g.fillStyle='#ffffff70';g.beginPath();g.moveTo(x-.3*s,y-.18*s);g.lineTo(x-.02*s,y-.36*s);g.lineTo(x+.1*s,y-.14*s);g.lineTo(x-.16*s,y+.02*s);g.fill();g.fillStyle='#0000001f';g.beginPath();g.moveTo(x+.48*s,y+.1*s);g.lineTo(x+.26*s,y+.4*s);g.lineTo(x-.24*s,y+.42*s);g.lineTo(x+.12*s,y+.12*s);g.fill();
}
function rysRzecz(g,k,x,y,px){ // x, y: środek
  const r=rzecz(k);if(r.sloik){rr(g,x-px*.34,y-px*.3,px*.68,px*.76,px*.14,'#dff3fa');rr(g,x-px*.28,y-px*.14,px*.56,px*.54,px*.1,'#f3a988');rr(g,x-px*.3,y-px*.46,px*.6,px*.2,px*.06,'#c4412d')}
  if(r.e[0]==='#')bryla(g,x,y,px*.86,r.e);else{const s=r.sloik?px*.5:px*.92,o=obrazek(r.e,s);g.drawImage(o,x-s*.65,y-s*(r.sloik?.44:.62),s*1.3,s*1.3)}
}
function ikona(k,px=56){const c=el('canvas','zyIkona');c.width=c.height=px*2;c.style.width=c.style.height=px+'px';const g=c.getContext('2d');g.scale(2,2);rysRzecz(g,k,px/2,px/2,px*.86);c.setAttribute('aria-hidden','true');return c}
/* szybkie pytanie: jak to jest po hiszpańsku */
function pytanie(k,opis,dalej){
  const r=RZECZ[k.replace('k:','')],pula=Object.values(RZECZ).map(x=>x.es).filter(x=>x!==r.es),o=el('div','swOdp'),kk=karta(ikona(k,84),el('h2','',`Jak jest po hiszpańsku „${r.pl}”?`),el('p','',opis),o);
  for(const x of tasuj([r.es,...tasuj(pula).slice(0,3)]))o.append(guzik(x,'odp',e=>{const ok=x===r.es;for(const b of o.children){b.disabled=true;if(b.textContent===r.es)b.classList.add('dobra')}if(!ok)e.currentTarget.classList.add('zla');glosno(...(ok?['para',2]:['pudlo']));setTimeout(()=>{if(kk.isConnected)dalej(ok)},ok?650:1600)}));
  okno(kk);
}

/* ---------- ogród ----------
   Roślina dojrzewa także wtedy, gdy nikt nie gra. Podlana rośnie dwa razy szybciej, w szklarni jeszcze o połowę. */
const wys=d=>d.y0,poleX=(d,i)=>d.gx+i%4,poleY=(d,i)=>wys(d)+(i/4|0),mokra=(g,t=Date.now())=>g.m>t;
const urosla=(g,t=Date.now())=>g.p+Math.max(0,t-g.t)+Math.max(0,Math.min(t,g.m||0)-g.t);
const czasR=g=>ros(g.r)[5]*60000/(maRoz('szklarnia')?1.5:1),etapR=g=>{const f=urosla(g)/czasR(g);return f>=1?3:f>=.55?2:f>=.18?1:0};
function zostalo(g){const t=Date.now(),b=czasR(g)-urosla(g,t),w=Math.max(0,(g.m||0)-t);return b<=0?0:b<=w*2?b/2:w+(b-w*2)}
const czasT=ms=>ms<60000?`${Math.max(1,Math.ceil(ms/1000))} s`:`${Math.ceil(ms/60000)} min`;
const podlej=g=>{const t=Date.now();g.p=urosla(g,t);g.t=t;g.m=t+240000*(maRoz('studnia')?2:1)};
function posiej(i,r){const p=P();if(p.ogrod[i]||!(p.nas[r]>0))return false;if(!--p.nas[r])delete p.nas[r];p.ogrod[i]={r,p:0,t:Date.now(),m:0};return true}
function zbierz(i){const p=P(),g=p.ogrod[i];if(!g||etapR(g)<3)return null;p.ogrod[i]=null;const n=losuj(4)?1:2;daj(g.r,n);p.xp+=2;return[g.r,n]}
const zapiszO=()=>{api.zapisz();api.oglos();api.zadania()};
const opisG=i=>{const g=P().ogrod[i];return!g?(P().siew&&P().nas[P().siew]?`🌱 Posadź: ${P().siew}`:'🌱 Posadź'):etapR(g)>2?'🧺 Zbierz':mokra(g)?`⏳ ${g.r}: ${czasT(zostalo(g))}`:'💧 Podlej'};
function grzadka(o){
  const p=P(),i=o.i,g=p.ogrod[i],x=o.x,y=o.y-1.1;
  if(!g){if(!p.siew||!p.nas[p.siew])return nasiona(i);posiej(i,p.siew);api.napis(x,y,`${p.siew} = ${RZECZ[p.siew].pl}`);glosno('gra',[60,64],.06)}
  else if(etapR(g)>2){const [r,n]=zbierz(i);api.okruchy(o.x,o.y,'#8cc05c');api.napis(x,y,`+${n} ${r} = ${RZECZ[r].pl}`);glosno('para',1)}
  else if(!mokra(g)){podlej(g);api.okruchy(o.x,o.y,'#8fd3ff');api.napis(x,y,`Podlane, jeszcze ${czasT(zostalo(g))}`);glosno('gra',[76,72],.05)}
  else return api.napis(x,y,`${g.r} dojrzeje za ${czasT(zostalo(g))}`);
  zapiszO();
}
const towar=(k,pod,klik,extra)=>{const b=guzik('','swTowar',klik),r=rzecz(k);b.append(ikona(k),el('b','',r.es),el('small','',r.pl),el('span','',pod));b.querySelector('b').lang='es';if(extra)b.classList.add(extra);return b};
/* nasiona: kupowanie i wybór, co ma iść do ziemi */
function nasiona(i=null){
  const p=P(),l=el('div','zySiatka'),k=karta(el('h2','',`Nasiona · 🪙 ${p.monety}`),el('p','',i===null?'Dotknij, żeby kupić. Podlane rośliny rosną dwa razy szybciej.':'Co posadzić? Dotknij rośliny, którą masz, albo kup nowe nasiona.'));k.classList.add('szeroka');
  for(const r of ROSLINY){
    const ma=p.nas[r[0]]||0,zam=api.poziom()<r[6]&&!ma;
    const b=towar(r[0],ma&&i!==null?`masz: ${ma}`:zam?`od poziomu ${r[6]}`:`🪙 ${r[3]}${ma?`, masz ${ma}`:''}`,()=>{
      if(ma&&i!==null){p.siew=r[0];posiej(i,r[0]);glosno('gra',[60,64],.06);zapiszO();return zamknijOkno()}
      p.monety-=r[3];p.nas[r[0]]=(p.nas[r[0]]||0)+1;p.siew=r[0];glosno('gra',[72,79],.05);zapiszO();nasiona(i);
    },ma?'mam':'');
    b.append(el('small','zyCzas',`${r[5]} min, sprzedasz za ${r[4]} 🪙`));b.disabled=zam||!(ma&&i!==null)&&p.monety<r[3];l.append(b);
  }
  k.append(l,guzik('Gotowe','glowny',i===null?skrzynka:zamknijOkno));const st=api.oknoEl().querySelector('.zySiatka'),y=st?st.scrollTop:0;okno(k);l.scrollTop=y;
}
/* skrzynka w ogrodzie: wszystko naraz */
function skrzynka(info=''){
  if(typeof info!=='string')info='';
  const p=P(),o=p.ogrod,gotowe=o.filter(g=>g&&etapR(g)>2).length,suche=o.filter(g=>g&&etapR(g)<3&&!mokra(g)).length,wolne=o.filter(g=>!g).length,ile=p.siew?p.nas[p.siew]||0:0,r=el('div','swWybor');
  const k=karta(el('h2','',`Twój ogród · 🪙 ${p.monety}`),el('p','swOpis2',info||(o.some(Boolean)?`Rośnie: ${16-wolne} z 16. Dojrzałe: ${gotowe}.`:'Posadź nasiona, podlej i wróć, gdy dojrzeją. Rosną także wtedy, gdy nie grasz.')));
  const dod=(t,f,gl)=>r.append(guzik(t,gl?'glowny':'drugi ciemnyD',f));
  if(gotowe)dod(`🧺 Zbieram wszystko (${gotowe})`,()=>{const z={};o.forEach((_,i)=>{const w=zbierz(i);if(w)z[w[0]]=(z[w[0]]||0)+w[1]});glosno('koniec');zapiszO();skrzynka('Zebrane: '+Object.entries(z).map(([a,n])=>`${n} × ${a}`).join(', '))},1);
  if(suche)dod(`💧 Podlewam wszystko (${suche})`,()=>pytanie(los(o.filter(g=>g&&etapR(g)<3&&!mokra(g))).r,'Dobra odpowiedź podlewa cały ogród, zła tylko połowę.',ok=>{let n=0;o.forEach(g=>{if(g&&etapR(g)<3&&!mokra(g)&&(ok||n++%2===0))podlej(g)});zapiszO();skrzynka(ok?'Cały ogród jest podlany.':'Wody starczyło na połowę ogrodu.')}),!gotowe);
  if(wolne&&ile)dod(`🌱 Sadzę wszędzie: ${p.siew} (mam ${ile})`,()=>{let n=0;for(let i=0;i<GRZ;i++)if(posiej(i,p.siew))n++;glosno('gra',[60,64,67],.06);zapiszO();skrzynka(`Posadzone: ${n}. Teraz przyda się woda.`)},!gotowe&&!suche);
  dod('🌰 Kupuję nasiona',()=>nasiona());dod('🪙 Sprzedaję',()=>targ(skrzynka));dod('🏗️ Rozbudowuję',()=>rozbudowa(skrzynka));
  k.append(r,guzik('Wracam do świata','tekstowy ciemny',zamknijOkno));okno(k);
}
/* sprzedaż: dobra odpowiedź podnosi cenę o połowę */
function targ(wroc=zamknijOkno,info=''){
  const p=P(),l=el('div','zySiatka'),kl=Object.keys(p.eq),k=karta(el('h2','',`Sprzedaż · 🪙 ${p.monety}`),el('p','swOpis2',info||(kl.length?'Dotknij rzeczy, żeby sprzedać wszystkie sztuki. Jeśli wiesz, jak się nazywa, dostaniesz o połowę więcej.':'Plecak jest pusty. Zbierz coś w ogrodzie albo w kopalni.')));k.classList.add('szeroka');
  const potrz=new Set([...p.zad.map(z=>z.co),...(p.drama?[krokD().co]:[])]);
  for(const x of kl)l.append(towar(x,`${p.eq[x]} × ${rzecz(x).cena} 🪙${potrz.has(x)?' · do zadania':''}`,()=>pytanie(x,'Dobra odpowiedź podnosi cenę o połowę.',ok=>{const n=mam(x),z=Math.round(n*rzecz(x).cena*(ok?1.5:1));wez(x,n);p.monety+=z;zapiszO();glosno('gra',[72,76,79],.05);targ(wroc,`Sprzedane: ${n} × ${rzecz(x).es}, +${z} 🪙${ok?'':` (${RZECZ[x.replace('k:','')].pl} to ${rzecz(x).es})`}`)})));
  k.append(l,guzik('Wracam',kl.length?'tekstowy ciemny':'glowny',()=>wroc()));okno(k);
}
function plecak(){
  const p=P(),l=el('div','zySiatka'),k=karta(el('h2','',`Plecak · 🪙 ${p.monety}`));k.classList.add('szeroka');
  for(const x in p.eq){const r=rzecz(x),d=el('div','swTowar');d.append(ikona(x),el('b','',r.es),el('small','',r.pl),el('span','','× '+p.eq[x]));l.append(d)}
  for(const x in p.nas){const d=el('div','swTowar');d.append(ikona(x),el('b','',x),el('small','','nasiona'),el('span','','× '+p.nas[x]));l.append(d)}
  k.append(l.children.length?l:el('p','','Pusto. Rośliny masz z ogrodu przy działce, a kamienie i kruszce z kopalni nad miasteczkiem.'));
  k.append(el('p','swOpis2',`${NARZ.pik[1]} (${NARZ.pik[0]}): stopień ${p.kop.pik+1}. ${NARZ.miecz[1]} (${NARZ.miecz[0]}): stopień ${p.kop.miecz+1}. Najgłębsze piętro kopalni: ${p.kop.pietro}.`));
  if(p.dramy.length)k.append(el('p','swOpis2','Pamiątki: '+p.dramy.map(id=>{const d=DRAMY.find(d=>d.id===id);return`${d.e} ${d.pam[0]}`}).join(', ')));
  k.append(guzik('Zamykam','glowny',zamknijOkno));okno(k);
}

/* ---------- rozbudowa domu ---------- */
const koszt=(mat,mon)=>[`${mon} 🪙`,...mat.map(([k,n])=>`${RZECZ[k].es} (${RZECZ[k].pl}) ${Math.min(mam(k),n)}/${n}`)].join(', ');
const stac=(mat,mon)=>P().monety>=mon&&mat.every(([k,n])=>mam(k)>=n);
function rozbudowa(wroc){
  const p=P(),k=karta(el('h2','','Rozbudowa'),el('p','','Materiały znajdziesz w kopalni nad miasteczkiem. Na koniec tłumaczysz 5 słów na sznurkach.'));k.classList.add('szeroka');
  for(const [id,es,pl,e,mon,mat,dom,opis] of ROZB){
    const d=el('div','zyRoz'),t=el('div'),ma=maRoz(id),gotowy=!dom||api.gotowyDom();t.append(el('b','',`${es} = ${pl}`),el('small','',opis),el('span','',ma?'✅ Stoi':koszt(mat,mon)+(gotowy?'':'. Najpierw skończ dom')));d.append(el('i','',e),t);
    if(!ma){const b=guzik('Buduję','glowny',()=>api.sznurki(5,ok=>{if(!ok)return api.porazka(()=>rozbudowa(wroc));p.monety-=mon;for(const [k,n] of mat)wez(k,n);p.roz.push(id);api.nagroda(10);zapiszO();glosno('koniec');rozbudowa(wroc)}));b.disabled=!gotowy||!stac(mat,mon);d.append(b)}
    else if(id==='piwnica'||id==='strych')d.append(guzik('Wchodzę','drugi ciemnyD',()=>podziemia(id)));
    k.append(d);
  }
  k.append(guzik('Wracam','tekstowy ciemny',()=>wroc()));okno(k);
}

/* ---------- dramy w miasteczku ---------- */
const aktywna=()=>P().drama&&DRAMY.find(d=>d.id===P().drama.id),krokD=()=>{const d=aktywna();return d?d.kroki[P().drama.krok]:{}};
const zaczyna=n=>!P().drama&&DRAMY.find(d=>d.kroki[0].kto===n.id&&!P().dramy.includes(d.id));
const znakD=n=>{const k=krokD();return k.kto===n.id?(k.co&&mam(k.co)<k.ile?'':'🎭'):zaczyna(n)?'🎭':''};
const opisD=()=>{const d=aktywna();if(!d)return null;const k=krokD();return`🎭 ${k.wsk}${k.co?` (${Math.min(mam(k.co),k.ile)}/${k.ile})`:''}`};
function drama(n){ // zwraca prawdę, gdy ta osoba jest teraz częścią dramy
  const d=aktywna(),k=krokD();if(!d||k.kto!==n.id)return false;
  if(k.co&&mam(k.co)<k.ile){
    const r=RZECZ[k.co],q=dymek(n,[`Necesito: ${r.es} (${k.ile}).`,`Potrzebne: ${r.pl}, sztuk ${k.ile}. Masz ${mam(k.co)}.`],guzik('Już szukam','glowny',zamknijOkno),guzik('Inna sprawa','tekstowy ciemny',()=>api.zwykla(n)));q.insertBefore(el('p','swNagroda',ros(k.co)?'Posadź to w swoim ogrodzie.':'Tego szukaj w kopalni nad miasteczkiem.'),q.lastChild);okno(q);return true;
  }
  const o=el('div','swWybory'),q=dymek(n,k.m),re=el('p','swReakcja'),nr=P().drama.krok;let koniec=false;re.setAttribute('role','status');q.classList.remove('dol');
  const dalej=guzik('Dalej','glowny',()=>{
    const p=P();if(k.co)wez(k.co,k.ile);if(d.kroki[p.drama.krok+1]){p.drama.krok++;zapiszO();const k2=krokD();if(k2.kto===n.id&&!k2.co)return drama(n);const z=dymek(n,['¡Gracias! Sigue investigando.','Dziękuję! Działaj dalej.'],guzik('Dobrze','glowny',zamknijOkno));z.insertBefore(el('p','swNagroda',opisD()),z.lastChild);return okno(z)}
    p.drama=null;p.dramy.push(d.id);p.monety+=40;const a=api.nagroda(20);zapiszO();glosno('koniec');
    const z=karta(el('h2','',`${d.pl}: sprawa rozwiązana!`),el('div','swZagadka',d.e),el('p','swNagroda',`Pamiątka: ${d.pam[0]} (${d.pam[1]}). +20 pkt i 60 🪙`),el('p','',p.dramy.length===DRAMY.length?'To była ostatnia drama. W Villalunie zapanował spokój.':`Rozwiązane dramy: ${p.dramy.length} z ${DRAMY.length}. Szukaj kolejnej osoby ze znakiem 🎭.`));if(a)z.append(a);z.append(guzik('Dalej','glowny',zamknijOkno));okno(z);
  });dalej.hidden=true;
  q.insertBefore(el('p','swNagroda',`${d.e} ${d.pl}, część ${nr+1} z ${d.kroki.length}. Co odpowiesz?`),q.lastChild);
  for(const [ok,es,pl] of tasuj([...k.o])){const b=guzik('','odp',()=>{
    if(koniec||b.disabled)return;b.disabled=true;b.append(el('small','',pl));b.classList.add(ok?'dobra':'zla');
    if(!ok){glosno('pudlo');re.textContent=`${los(['¿Perdona?','¿Cómo?','No te entiendo.'])} To nie pasuje do rozmowy.`;return}
    koniec=true;glosno('para',1);re.textContent='¡Muy bien! Pasuje.';for(const x of o.children)if(!x.disabled){x.disabled=true;x.append(el('small','',x.dataset.pl));if(x.dataset.ok)x.classList.add('dobra')}dalej.hidden=false;dalej.focus({preventScroll:true});dalej.scrollIntoView({block:'nearest'});
  });const s=el('span','',es);s.lang='es';b.append(s);b.dataset.pl=pl;b.dataset.ok=ok?1:'';o.append(b)}
  q.lastChild.replaceWith(o);q.append(re,dalej,guzik('Wrócę później','tekstowy ciemny',zamknijOkno));okno(q);return true;
}
/* dodatkowe przyciski w zwykłej rozmowie */
function przyciski(n){
  const d=zaczyna(n),w=[];if(d)w.push(guzik('🎭 Co się stało?','glowny',()=>{P().drama={id:d.id,krok:0};zapiszO();drama(n)}));
  if(n.id==='lola')w.push(guzik('🌰 Kupuję nasiona','drugi ciemnyD',()=>nasionaU(n)));if(n.id==='lola'||n.id==='carmen')w.push(guzik('🪙 Sprzedaję','drugi ciemnyD',()=>targ(zamknijOkno)));
  if(n.id==='nieves')w.push(guzik('⚒️ Ulepszam narzędzia','drugi ciemnyD',()=>warsztat(zamknijOkno)));return w;
}
const nasionaU=()=>{nasiona();api.oknoEl().querySelector('.swKarta>.glowny').onclick=zamknijOkno};
/* zwykłe zadanie: przynieś plon albo znalezisko */
function zadaniePrzynies(n){
  const p=P(),pl=ROSLINY.filter(r=>r[6]<=api.poziom()),sk=SKARBY.filter(s=>s[4]<=p.kop.pietro+2&&s[3]<30),co=(losuj(2)?los(pl):los(sk))[0];return{npc:n.id,typ:'przynies',ile:0,co,n:2+losuj(3)};
}

/* ---------- ogród na mapie ---------- */
const lista=d=>d.nr===api.ja()?(P()&&P().dom?P().ogrod.map((g,i)=>g?[i,ROSLINY.findIndex(r=>r[0]===g.r),etapR(g),mokra(g)?1:0]:null).filter(Boolean):null):api.inny(d.nr)&&api.inny(d.nr).dom>=0?api.inny(d.nr).ogr||[]:null;
const budowle=d=>d.nr===api.ja()?P()&&P().roz||[]:api.inny(d.nr)&&api.inny(d.nr).roz||[];
const wyglad=()=>({ogr:lista({nr:api.ja()})||[],roz:P().roz});
const dobryOgrod=a=>Array.isArray(a)?a.slice(0,GRZ).filter(q=>Array.isArray(q)&&q.every(Number.isInteger)&&q[0]>=0&&q[0]<GRZ&&ROSLINY[q[1]]&&q[2]>=0&&q[2]<4):[],dobreRoz=a=>Array.isArray(a)?ROZB.map(r=>r[0]).filter(x=>a.includes(x)):[];
function roslina(g,nr,et,T,t,f,gnie){ // podstawa w punkcie 0,0; jedno pole ma T
  const wiatr=gnie===undefined?Math.sin(t/900+f)*.05:gnie*.16;g.save();g.rotate(wiatr);g.lineCap='round';
  const listek=(x,y,s,k,a)=>{g.save();g.translate(x*T,y*T);g.rotate(a);g.fillStyle=k;g.beginPath();g.ellipse(s*T*.5,0,s*T*.5,s*T*.24,0,0,7);g.fill();g.restore()};
  if(et===0){g.fillStyle='#7a4e33';g.beginPath();g.ellipse(0,-T*.06,T*.17,T*.09,0,0,7);g.fill();g.fillStyle='#f0e0b0';for(const a of [-.07,.06])g.fillRect(a*T,-T*.12,T*.05,T*.035)}
  else{const h=et===1?.26:et===2?.46:.42;g.strokeStyle='#4f8a3a';g.lineWidth=T*.06;g.beginPath();g.moveTo(0,0);g.lineTo(0,-h*T);g.stroke();
    listek(0,-h*.55,.26,'#6fb04a',-.5);listek(0,-h*.55,.26,'#8cc85c',Math.PI+.5);if(et>1){listek(0,-h*.95,.3,'#8cc85c',-.8);listek(0,-h*.95,.3,'#6fb04a',Math.PI+.8)}
    if(et===3){const px=T*.74,o=obrazek(ROSLINY[nr][2],px),b=Math.sin(t/420+f)*T*.015;g.drawImage(o,-px*.65,-T*.2-px*1.08+b,px*1.3,px*1.3);const p=(t/1300+f*.37)%1;g.fillStyle='#fffbe0';g.globalAlpha=1-p;g.beginPath();const a=T*(.3-p*.1),c=-T*(.75+p*.25);g.moveTo(a,c-T*.1);g.lineTo(a+T*.03,c);g.lineTo(a+T*.1,c+T*.03);g.lineTo(a+T*.03,c+T*.05);g.lineTo(a,c+T*.13);g.lineTo(a-T*.03,c+T*.05);g.lineTo(a-T*.1,c+T*.03);g.lineTo(a-T*.03,c);g.fill();g.globalAlpha=1}}
  g.restore();
}
function czesci(d,t){
  const l=lista(d);if(!l)return[];const T=api.T(),X=d.gx,Y=d.y0,b=budowle(d),q=[];
  q.push({plaski:1,y:Y-1.2,rys(){const m=new Set(l.filter(a=>a[3]).map(a=>a[0]));
    api.wstaw(api.zrob('ogrodT',5.4,7,g=>{g.translate(.7,.8);rr(g,-.55,-.6,5.1,6.5,.45,'#7fae4c');rr(g,-.5,-.65,5,6.4,.42,'#a9d163');rr(g,-.14,-.14,4.28,4.36,.22,'#7a4e33');for(let i=0;i<16;i++){const x=i%4,y=i/4|0;rr(g,x+.05,y+.05,.9,.92,.16,'#8f6040');for(let j=0;j<3;j++)rr(g,x+.1,y+.14+j*.28,.8,.1,.05,'#b07f58')}}),(X-.7)*T,(Y-.8)*T);
    ctx.fillStyle='#3a201466';for(const i of m){ctx.beginPath();ctx.roundRect((X+i%4+.05)*T,(Y+(i/4|0)+.05)*T,T*.9,T*.92,T*.16);ctx.fill()}}});
  const plot=(x,y,dl)=>q.push({y:Y+y,rys:()=>api.wstaw(api.zrob('plot'+dl,dl,.9,g=>{for(const a of [.32,.58])rr(g,0,a,dl,.12,.05,'#c98f5c');for(let i=0;i<=dl;i++)rr(g,Math.min(dl-.14,Math.max(0,i-.07)),.12,.14,.76,.06,'#a8713f')}),(X+x)*T,(Y+y-.85)*T,true)});
  plot(-.5,-.35,5);plot(-.5,5.75,2);plot(2.5,5.75,2);
  for(const [i,nr,et] of l)q.push({y:Y+(i/4|0)+.86,rys(){ctx.save();ctx.translate((X+i%4+.5)*T,(Y+(i/4|0)+.84)*T);roslina(ctx,nr,et,T,t,i,api.powiew(X+i%4,Y+(i/4|0),t));ctx.restore()}});
  q.push({y:Y+5.25,rys(){api.wstaw(api.zrob('skrz',1.2,1.2,g=>{g.translate(.6,1.1);rr(g,-.5,-.62,1,.62,.08,'#a8713f');for(let i=0;i<4;i++)rr(g,-.46+i*.235,-.58,.21,.54,.03,i%2?'#c98f5c':'#bd8450');rr(g,-.56,-.8,1.12,.24,.08,'#dca876');rr(g,-.16,-.46,.32,.26,.05,'#fff6e0');g.fillStyle='#e8604f';g.beginPath();g.arc(0,-.33,.08,0,7);g.fill()}),(X+.7-.6)*T,(Y+5.25-1.1)*T,true)}});
  if(b.includes('studnia'))q.push({y:Y+5.3,rys(){api.wstaw(api.zrob('stud',1.6,1.9,g=>{g.translate(.8,1.75);rr(g,-.55,-.62,1.1,.62,.2,'#8f8a84');for(let j=0;j<2;j++)for(let i=0;i<4;i++)rr(g,-.5+i*.26-(j?.08:0),-.56+j*.27,.23,.23,.06,(i+j)%2?'#bdb8b1':'#cfcac3');g.fillStyle='#3f93c9';g.beginPath();g.ellipse(0,-.62,.46,.14,0,0,7);g.fill();for(const a of [-.5,.4])rr(g,a,-1.4,.1,.85,.03,'#a8713f');g.fillStyle='#c4412d';g.beginPath();g.moveTo(-.72,-1.32);g.lineTo(0,-1.72);g.lineTo(.72,-1.32);g.fill()}),(X+3.2-.8)*T,(Y+5.3-1.75)*T,true)}});
  if(b.includes('szklarnia'))q.push({y:Y+4.3,rys(){ctx.save();const x=(X-.25)*T,y=(Y-1.5)*T,w=4.5*T,h=5.75*T;ctx.fillStyle='#dff6ff38';ctx.strokeStyle='#fffffff0';ctx.lineWidth=T*.09;ctx.beginPath();ctx.moveTo(x,y+h);ctx.lineTo(x,y+T*1.4);ctx.quadraticCurveTo(x+w/2,y-T*.9,x+w,y+T*1.4);ctx.lineTo(x+w,y+h);ctx.closePath();ctx.fill();ctx.stroke();ctx.lineWidth=T*.045;ctx.beginPath();for(const a of [.25,.5,.75]){ctx.moveTo(x+w*a,y+h);ctx.lineTo(x+w*a,y+T*(a===.5?.26:.55))}ctx.moveTo(x,y+T*1.4);ctx.lineTo(x+w,y+T*1.4);ctx.moveTo(x,y+T*3.4);ctx.lineTo(x+w,y+T*3.4);ctx.stroke();ctx.restore()}});
  if(b.includes('piwnica'))q.push({y:d.y0+6.05,rys(){api.wstaw(api.zrob('wlaz',1.5,1.1,g=>{g.translate(.75,1);rr(g,-.68,-.82,1.36,.82,.1,'#8f8a84');rr(g,-.58,-.74,1.16,.68,.05,'#4d3122');for(const a of [-.56,.02])rr(g,a,-.72,.54,.62,.04,'#c98f5c');for(const a of [-.12,.12]){g.fillStyle='#f6c64e';g.beginPath();g.arc(a,-.4,.06,0,7);g.fill()}}),(d.x0+1.2-.75)*T,(d.y0+6.05-1)*T)}});
  return q;
}
const okienko=(d,T)=>{if(!budowle(d).includes('strych'))return;api.wstaw(api.zrob('strych',1.5,1.4,g=>{g.translate(.75,1.3);g.fillStyle='#fffaf0';g.beginPath();g.moveTo(-.68,0);g.lineTo(-.68,-.62);g.lineTo(0,-1.25);g.lineTo(.68,-.62);g.lineTo(.68,0);g.fill();rr(g,-.4,-.68,.8,.56,.08,'#8fc8e4');rr(g,-.04,-.68,.08,.56,0,'#fffaf0');rr(g,-.4,-.43,.8,.07,0,'#fffaf0')}),(d.x0+3.5-.75)*T,(d.y0-.2-1.3)*T)};
/* rzeczy, do których można podejść na własnej działce */
const grz=[];
function stale(){
  const p=P(),d=api.dzialka();if(!p||!p.dom)return[];if(!grz.length||grz[0].d!==d){grz.length=0;for(let i=0;i<GRZ;i++)grz.push({i,d,x:poleX(d,i)+.5,y:poleY(d,i)+1});}
  return[...grz.map(o=>({typ:'grzadka',o})),{typ:'skrzynka',o:d.skrz=d.skrz||{x:d.gx+.7,y:d.y0+5.3}},...(maRoz('piwnica')?[{typ:'wlaz',o:d.wlaz=d.wlaz||{x:d.x0+1.2,y:d.y0+6}}]:[])];
}

/* ---------- kopalnia: wejście i warsztat ---------- */
const MAKS=20,BIOMY=[['Skalne tunele','#8a6a4f','#7d5f46','#5b4433','#a07f61'],['Lodowe groty','#7fa9c4','#739cb8','#3f6684','#a9d3ea'],['Kryształowe komnaty','#7a62a8','#6e579b','#453670','#a68fd8'],['Ogniste głębiny','#8f4a3c','#824135','#4a2320','#c9694a']];
const biom=p=>Math.min(3,(p-1)/5|0);
function kopalnia(){
  const p=P(),k=karta(el('h2','','La mina, czyli kopalnia'),el('p','','Rozbijaj skały kilofem, zbieraj kruszce i przeganiaj drobne potworki mieczem. Zejście niżej kryje się pod jedną ze skał. Znalezione rzeczy zostają Twoje, nawet gdy zabraknie serc.')),r=el('div','swWybor'),od=[...new Set([1,6,11,16].filter(x=>x<=p.kop.pietro))];
  od.reverse().forEach((x,i)=>r.append(guzik(`⛏️ Schodzę na piętro ${x}: ${BIOMY[biom(x)][0]}`,i?'drugi ciemnyD':'glowny',()=>podziemia(x))));
  r.append(guzik('⚒️ Ulepszam narzędzia','drugi ciemnyD',()=>warsztat(kopalnia)),guzik('🪙 Sprzedaję znaleziska','drugi ciemnyD',()=>targ(kopalnia)));
  if(api.bezPotworow())k.append(el('p','swOpis2','Potworki są wyłączone w ustawieniach, więc w kopalni jest spokojnie.'));k.append(r,guzik('Nie teraz','tekstowy ciemny',zamknijOkno));okno(k);
}
function warsztat(wroc){
  const p=P(),k=karta(el('h2','',`Narzędzia · 🪙 ${p.monety}`));k.classList.add('szeroka');
  for(const id of ['pik','miecz']){const [es,pl,st]=NARZ[id],n=p.kop[id],s=st[n],d=el('div','zyRoz'),t=el('div');t.append(el('b','',`${es} = ${pl}, stopień ${n+1}`),el('small','',id==='pik'?'Każdy stopień szybciej rozbija skały.':'Każdy stopień mocniej uderza.'),el('span','',s?koszt([[s[0],s[1]]],s[2]):'✅ Najwyższy stopień'));d.append(el('i','',id==='pik'?'⛏️':'🗡️'),t);
    if(s){const b=guzik('Ulepszam','glowny',()=>pytanie(s[0],'Dobra odpowiedź i narzędzie jest lepsze. Zła nic nie kosztuje.',ok=>{if(ok){wez(s[0],s[1]);p.monety-=s[2];p.kop[id]++;zapiszO();glosno('koniec')}warsztat(wroc)}));b.disabled=!stac([[s[0],s[1]]],s[2]);d.append(b)}k.append(d)}
  k.append(guzik('Wracam','tekstowy ciemny',()=>wroc()));okno(k);
}

/* ---------- podziemia: osobny widok z góry, w którym chodzi się własną postacią ---------- */
let K=null;const GW=26,GH=19,I=(x,y)=>y*GW+x,OBOK=[[1,0],[-1,0],[0,1],[0,-1]];
const POKOJE={
 piwnica:{n:'Piwnica',es:'el sótano',k:['Piwnica','#a98a6a','#9d7f60','#5d4636','#c9a985'],w:11,h:7},
 strych:{n:'Strych',es:'el desván',k:['Strych','#d9a673','#cf9a66','#8d5f3e','#f0d9b4'],w:11,h:6}};
function nowePietro(p){
  const r=rng(api.ziarno()*31+p*977+Math.floor(Date.now()/DOBA)*7),g=new Uint8Array(GW*GH),sr=[GW/2|0,GH-4];
  // korytarze wykuwa kilka błądzących górników, więc wszystko łączy się z wejściem
  for(let k=0;k<5;k++){let [x,y]=sr;for(let i=0;i<150;i++){for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]])if(x+a>0&&y+b>1&&x+a<GW-1&&y+b<GH-1)g[I(x+a,y+b)]=1;const [a,b]=OBOK[r()*4|0];x=Math.max(2,Math.min(GW-4,x+a));y=Math.max(3,Math.min(GH-4,y+b))}}
  const pola=[];for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(g[I(x,y)]&&odl(x,y,...sr)>2.2)pola.push([x,y]);
  for(let i=pola.length-1;i>0;i--){const j=r()*(i+1)|0;[pola[i],pola[j]]=[pola[j],pola[i]]}
  const skaly=new Map(),mozliwe=SKARBY.filter(s=>s[4]<=p&&s[5]),suma=mozliwe.reduce((a,s)=>a+s[5],0),ruda=()=>{let q=r()*suma;for(const s of mozliwe)if((q-=s[5])<0)return s[0];return mozliwe[0][0]};
  const ile=Math.min(pola.length*.36|0,64),b=biom(p);for(let i=0;i<ile;i++){const [x,y]=pola[i],co=r()<.38?ruda():'la piedra',hp=1+b+(co==='la piedra'?0:1);skaly.set(I(x,y),{x,y,co,hp,max:hp,f:r()*9})}
  const dal=[...skaly.values()].filter(s=>odl(s.x,s.y,...sr)>7),zej=(dal.length?dal:[...skaly.values()])[0];if(p<MAKS)zej.zejscie=true;else zej.serce=true;
  const wolne=pola.slice(ile),krysz=wolne.splice(0,p%5===0?3:2).map(([x,y])=>({x,y,f:r()*9}));
  const rodz=STWORKI.filter(s=>s[5]<=p),stwory=api.bezPotworow()?[]:wolne.filter(([x,y])=>odl(x,y,...sr)>5).slice(0,Math.min(7,2+(p/3|0))).map(([x,y],i)=>{const s=rodz[Math.max(0,rodz.length-1-(r()*3|0))];return{s,x:x+.5,y:y+.7,hp:s[3],kx:0,ky:0,czeka:r()*2,f:i*1.7,odrzut:0}});
  return{p,g,skaly,krysz,stwory,x:sr[0]+.5,y:sr[1]+.7,wyj:[sr[0],sr[1]-1],k:BIOMY[b],rozbite:0,zej:null,rzeczy:[]};
}
function nowyPokoj(id){
  const o=POKOJE[id],g=new Uint8Array(GW*GH),x0=(GW-o.w)/2|0,y0=5,p=P(),rz=[];for(let y=0;y<o.h;y++)for(let x=0;x<o.w;x++)g[I(x0+x,y0+y)]=1;
  const dod=(x,y,q)=>rz.push(Object.assign({x:x0+x,y:y0+y},q));
  if(id==='piwnica'){for(let i=0;i<3;i++)dod(1+i*2,0,{typ:'beczka',i,n:'el barril = beczka'});dod(8,0,{typ:'gablota',n:'la vitrina = gablota'});dod(10,3,{typ:'tunel',n:'el túnel = tunel'})}
  else{dod(1,1,{typ:'lozko',n:'la cama = łóżko'});DRAMY.forEach((d,i)=>dod(3+i,0,{typ:'pamiatka',d,n:p.dramy.includes(d.id)?`${d.pam[0]} = ${d.pam[1]}`:'la estantería = półka'}));dod(10,2,{typ:'okno',n:'el telescopio = teleskop'})}
  return{pokoj:id,p:0,g,skaly:new Map(),krysz:[],stwory:[],x:x0+o.w/2,y:y0+o.h-1.3,wyj:[x0+(o.w/2|0),y0+o.h-1],k:o.k,rzeczy:rz,rozbite:0,zej:null};
}
function podziemia(co){
  const root=el('div','scena zyPod'),wid=el('div','zyWidok'),c=el('canvas'),gora=el('div','scGora'),ty=el('div','scTytul'),h=el('h2'),sm=el('small'),akc=guzik('⛏️ Uderz','glowny zyAkcja',()=>uderz()),st=el('p','sr');st.setAttribute('role','status');c.setAttribute('aria-label','Podziemia: chodź strzałkami, działaj spacją');
  const x=guzik('✕','scX',()=>koniec());x.setAttribute('aria-label',typeof co==='number'?'Wychodzę na powierzchnię':'Wracam do świata');ty.append(h,sm);gora.append(ty,x);wid.append(c);root.append(wid,gora,akc,st);
  K=Object.assign(typeof co==='number'?nowePietro(co):nowyPokoj(co),{root,wid,c,h,sm,akc,st,nx:0,ny:1,droga:[],cel:null,klaw:new Set(),czastki:[],napisy:[],ost:0,cios:0,odp:0,lup:K&&K.lup||{},stop:false,w:0});
  if(typeof co!=='number')K.lup={};api.okno(root);api.oknoEl().className='scena';akc.blur();const v=K;requestAnimationFrame(t=>klatka(v,t));naglowek();
  if(v.pokoj)powiedz(`${POKOJE[co].es} = ${POKOJE[co].n.toLowerCase()}`);else if(co===1&&!P().kop.byl){P().kop.byl=1;powiedz('Dotknij skały, żeby ją rozbić')}
  wid.addEventListener('pointerdown',e=>{if(v!==K||v.stop)return;const r=wid.getBoundingClientRect(),a=(e.clientX-r.left+v.kam[0])/v.T,b=(e.clientY-r.top+v.kam[1])/v.T;dotknij(a,b);v.trzyma=[a,b]});
}
function naglowek(){const v=K,lp=api.serca();v.h.textContent=v.pokoj?POKOJE[v.pokoj].n:`Piętro ${v.p}`;const l=Object.values(v.lup).reduce((a,b)=>a+b,0);v.sm.textContent=v.pokoj?POKOJE[v.pokoj].es:`${'❤️'.repeat(lp)}${'🤍'.repeat(Math.max(0,5-lp))} · łupy: ${l}`}
function powiedz(t){K.napisy.push({x:K.x,y:K.y-1.5,t,c:0});K.st.textContent=t}
const wolnePole=(v,x,y)=>{x|=0;y|=0;return x>=0&&y>=0&&x<GW&&y<GH&&v.g[I(x,y)]===1&&!v.skaly.has(I(x,y))&&!v.krysz.some(k=>k.x===x&&k.y===y)&&!v.rzeczy.some(k=>k.x===x&&k.y===y)};
const mozna=(v,x,y,r=.26)=>[[-r,-.26],[r,-.26],[-r,.06],[r,.06]].every(([a,b])=>wolnePole(v,Math.floor(x+a),Math.floor(y+b)));
function sciezka(v,X,Y){ // do pola albo tuż obok, gdy jest zajęte
  const s=[Math.floor(v.x),Math.floor(v.y-.1)],sk=new Int32Array(GW*GH).fill(-1),q=[s];sk[I(...s)]=I(...s);let naj=s,nd=odl(...s,X,Y);
  for(let i=0;i<q.length;i++){const [x,y]=q[i],d=odl(x,y,X,Y);if(d<nd){nd=d;naj=q[i]}if(!d)break;for(const [a,b] of OBOK)if(wolnePole(v,x+a,y+b)&&sk[I(x+a,y+b)]<0){sk[I(x+a,y+b)]=I(x,y);q.push([x+a,y+b])}}
  const w=[];let n=I(...naj);while(n!==I(...s)){w.unshift([n%GW+.5,(n/GW|0)+.7]);n=sk[n]}return w;
}
/* wszystko, czego można użyć lub co można uderzyć */
function cele(v){
  const l=[...v.stwory.map(o=>({t:'stwor',o,x:o.x,y:o.y-.3})),...[...v.skaly.values()].map(o=>({t:'skala',o,x:o.x+.5,y:o.y+.5})),...v.krysz.map(o=>({t:'krysztal',o,x:o.x+.5,y:o.y+.5})),...v.rzeczy.map(o=>({t:o.typ,o,x:o.x+.5,y:o.y+.6}))];
  if(v.zej)l.push({t:'zejscie',o:v.zej,x:v.zej[0]+.5,y:v.zej[1]+.5});l.push({t:'wyjscie',o:v.wyj,x:v.wyj[0]+.5,y:v.wyj[1]+.5});return l;
}
function najblizszy(v){
  const zas={stwor:1.55,skala:1.25,krysztal:1.3,zejscie:.95,wyjscie:.75};
  return cele(v).map(c=>[c,odl(c.x,c.y,v.x,v.y-.25)]).filter(([c,d])=>d<(zas[c.t]||1.35)).map(([c,d])=>[c,d-(c.t==='stwor'?1.5:0)-(((c.x-v.x)*v.nx+(c.y-v.y+.25)*v.ny)>.3?.45:0)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0])[0]||null;
}
function dotknij(a,b){
  const v=K,c=cele(v).map(c=>[c,odl(c.x,c.y,a,b)]).sort((p,q)=>p[1]-q[1])[0];v.cel=null;
  if(c&&c[1]<.8){v.cel=c[0];v.droga=sciezka(v,Math.floor(c[0].x),Math.floor(c[0].y))}else v.droga=sciezka(v,Math.floor(a),Math.floor(b));
}
const NAZWY={skala:'⛏️ Rozbij',stwor:'🗡️ Uderz',krysztal:'🔮 Kryształ słowa',zejscie:'⬇️ Schodzę niżej',wyjscie:'⬆️ Wychodzę',beczka:'🛢️ Beczka',gablota:'💎 Gablota',tunel:'⛏️ Do kopalni',lozko:'🛏️ Odpoczywam',pamiatka:'👀 Pamiątka',okno:'🔭 Teleskop'};
function uderz(c=najblizszy(K)){
  const v=K,t=performance.now();if(!v||v.stop||t-v.cios<300)return;
  if(c&&!['skala','stwor'].includes(c.t))return uzyj(c);
  v.cios=t;v.bron=c&&c.t==='stwor'?'🗡️':'⛏️';if(!c)return glosno('gra',[50],.02);
  const d=odl(c.x,c.y,v.x,v.y-.25)||1;v.nx=(c.x-v.x)/d;v.ny=(c.y-v.y+.25)/d;
  if(c.t==='stwor'){const o=c.o;o.hp-=1+P().kop.miecz;o.bol=t+260;o.odrzut=.22;o.ox=v.nx;o.oy=v.ny;okr(o.x,o.y-.3,'#ffd76a',7);glosno('gra',[62,57],.03);if(o.hp<=0)pokonany(v,o);return}
  const s=c.o;s.hp-=1+P().kop.pik;s.drga=t+180;okr(s.x+.5,s.y+.4,v.k[4],5);glosno('gra',[45+losuj(4)],.02);if(s.hp<=0)rozbita(v,s);
}
const okr=(x,y,k,n)=>{for(let i=0;i<n;i++)K.czastki.push({x,y,vx:(Math.random()-.5)*4,vy:-1-Math.random()*3,c:0,k})};
function lup(v,x,y,k,n=1){const nowa=daj(k,n);v.lup[k]=(v.lup[k]||0)+n;v.napisy.push({x,y,t:`+${n} ${RZECZ[k].es}${nowa||losuj(3)===0?` = ${RZECZ[k].pl}`:''}`,c:0,ik:k});api.zapisz();naglowek()}
function rozbita(v,s){
  v.skaly.delete(I(s.x,s.y));v.rozbite++;okr(s.x+.5,s.y+.4,v.k[4],12);lup(v,s.x+.5,s.y-.1,s.co);
  if(s.serce){P().kop.serce||(P().kop.serce=1,api.nagroda(50));lup(v,s.x+.5,s.y-.7,'el diamante',2);powiedz('¡El corazón de la montaña! Serce góry jest Twoje');glosno('koniec')}
  if(!v.zej&&v.p<MAKS&&(s.zejscie||v.rozbite>=16)){v.zej=s.zejscie||wolnePole(v,s.x,s.y)?[s.x,s.y]:null;for(const q of v.skaly.values())q.zejscie=false;v.napisy.push({x:s.x+.5,y:s.y-.8,t:'¡La escalera! Zejście niżej',c:-.6});v.st.textContent='Zejście odkryte';glosno('gra',[72,76,79],.07)}
}
function pokonany(v,o){
  v.stwory=v.stwory.filter(x=>x!==o);okr(o.x,o.y-.3,'#fff3d6',14);const [es,pl]=o.s;v.napisy.push({x:o.x,y:o.y-.9,t:`${es} = ${pl}, +2 pkt`,c:-.3});P().stwory=(P().stwory||0)+1;api.nagroda(2);if(losuj(2))lup(v,o.x,o.y-.2,losuj(3)?'el hueso':'la seta');glosno('para',1);naglowek();
  if(!v.stwory.length&&!v.zej&&v.p<MAKS){const s=[...v.skaly.values()].find(s=>s.zejscie);if(s){s.blysk=1;powiedz('Spokój. Jedna ze skał błyszczy: tam jest zejście')}}
}
/* okienko z pytaniem nad widokiem podziemi */
function nad(k){const v=K;v.stop=true;v.klaw.clear();v.droga=[];v.cel=null;const n=el('div','zyNad');n.append(k);v.root.append(n);const b=k.querySelector('.glowny')||k.querySelector('button');b&&b.focus({preventScroll:true});return()=>{n.remove();v.stop=false;v.odp=Math.max(v.odp,performance.now()+900)}}
function slowo(tyt,opis,dalej){
  const p=P(),S=api.slownik(),pula=p.slowa.length>3?p.slowa:api.poziomy().flatMap(l=>window.SLOWKA[l].map(q=>q[0])),es=los(pula),d=S[es][2],inne=[...new Set(api.poziomy().flatMap(l=>window.SLOWKA[l].map(q=>q[1])))].filter(x=>x!==d),o=el('div','swOdp'),s=el('p','swEs zySlowo',es),k=karta(el('h2','',tyt),el('p','',opis),s,o);s.lang='es';let z=()=>{};
  for(const x of tasuj([d,...tasuj(inne).slice(0,3)]))o.append(guzik(x,'odp',e=>{const ok=x===d;for(const b of o.children){b.disabled=true;if(b.textContent===d)b.classList.add('dobra')}if(!ok)e.currentTarget.classList.add('zla');api.zapamietaj(es,ok);glosno(...(ok?['para',1]:['pudlo']));setTimeout(()=>{if(!k.isConnected)return;z();dalej(ok)},ok?600:1600)}));
  k.append(guzik('Wracam','tekstowy ciemny',()=>z()));z=nad(k);
}
function uzyj(c){
  const v=K,p=P();v.droga=[];v.cel=null;
  if(c.t==='wyjscie')return koniec();
  if(c.t==='tunel')return kopalnia();
  if(c.t==='zejscie')return slowo('Runa na drabinie','Przetłumacz słowo, a runa puści Cię niżej.',ok=>{if(!ok)return powiedz('Runa nie puszcza. Spróbuj z innym słowem');const n=v.p+1;p.kop.pietro=Math.max(p.kop.pietro,n);api.nagroda(3);api.zapisz();podziemia(n);if((n-1)%5===0)powiedz(BIOMY[biom(n)][0]+': stąd można zacząć następnym razem')});
  if(c.t==='krysztal')return slowo('Kryształ słowa','Dobre tłumaczenie zamieni go w skarb.',ok=>{v.krysz=v.krysz.filter(k=>k!==c.o);const m=SKARBY.filter(s=>s[4]<=v.p+3&&s[3]>=6),k=ok?los(m.slice(-4))[0]:'el carbón';okr(c.x,c.y,'#d9b8ff',14);lup(v,c.x,c.y-.4,k,ok?2:1)});
  if(c.t==='lozko'){api.serca(5);naglowek();powiedz('¡Qué bien he dormido! Wszystkie serca wróciły');glosno('gra',[60,64,67,72],.1);return}
  if(c.t==='okno')return powiedz(los(['Veo las estrellas = Widzę gwiazdy','Veo la luna = Widzę księżyc','Veo el pueblo = Widzę miasteczko','Veo la mina = Widzę kopalnię']));
  if(c.t==='pamiatka'){const d=c.o.d;return powiedz(p.dramy.includes(d.id)?`${d.pam[0]} = ${d.pam[1]}`:'Pusta półka czeka na pamiątkę z miasteczka')}
  if(c.t==='gablota'){const l=el('div','zySiatka'),k=karta(el('h2','','Gablota znalezisk'),el('p','',`Odkryte: ${SKARBY.filter(s=>(p.rzeczy||[]).includes(s[0])).length} z ${SKARBY.length}`),l);k.classList.add('szeroka');for(const s of SKARBY){const ma=(p.rzeczy||[]).includes(s[0]),d=el('div','swTowar'+(ma?' mam':' zyBrak'));d.append(ikona(s[0]),el('b','',ma?s[0]:'¿?'),el('small','',ma?s[1]:`od piętra ${s[4]}`));l.append(d)}let z;k.append(guzik('Zamykam','glowny',()=>z()));z=nad(k);return}
  if(c.t==='beczka'){
    const i=c.o.i,b=p.beczki[i],t=Date.now();
    if(b&&b.do>t)return powiedz(`${b.r} w beczce, jeszcze ${czasT(b.do-t)}`);
    if(b){p.beczki[i]=null;daj(konserwa(b.r));zapiszO();glosno('para',2);return powiedz(`Gotowe: ${RZECZ[b.r].pl} w słoiku, warte ${rzecz(konserwa(b.r)).cena} 🪙`)}
    const pl=Object.keys(p.eq).filter(k=>ros(k)),l=el('div','zySiatka'),k=karta(el('h2','','Beczka na przetwory'),el('p','',pl.length?'Co włożyć? Po 5 minutach powstanie słoik wart ponad dwa razy więcej.':'Potrzebujesz czegoś z ogrodu. Wróć tu z plonami.'),l);let z;k.classList.add('szeroka');
    for(const x of pl)l.append(towar(x,`masz ${mam(x)}`,()=>{wez(x,1);p.beczki[i]={r:x,do:Date.now()+300000};zapiszO();z();powiedz(`${x} już w beczce`)}));k.append(guzik('Zamykam',pl.length?'tekstowy ciemny':'glowny',()=>z()));z=nad(k);
  }
}
function koniec(pokonane){
  const v=K;if(!v)return;K=null;const l=Object.entries(v.lup);api.zapisz();api.zadania();
  if(v.pokoj||!l.length&&!pokonane)return zamknijOkno();
  const s=el('div','zySiatka'),k=karta(el('h2','',pokonane?'Ratownicy wynieśli Cię na górę':'Wracasz na powierzchnię'),el('p','',pokonane?'Zabrakło serc, ale wszystkie znaleziska zostały w plecaku.':`Najgłębsze piętro: ${P().kop.pietro}. Znaleziska z tej wyprawy:`),s);k.classList.add('szeroka');
  for(const [x,n] of l){const d=el('div','swTowar');d.append(ikona(x),el('b','',RZECZ[x].es),el('small','',RZECZ[x].pl),el('span','','+'+n));s.append(d)}
  k.append(guzik('Do świata','glowny',zamknijOkno),guzik('🪙 Sprzedaję','tekstowy ciemny',()=>targ(zamknijOkno)));okno(k);
}
function ruszGracza(v,dt,t){
  let a=0,b=0;for(const k of v.klaw){a+=k==='l'?-1:k==='r'?1:0;b+=k==='u'?-1:k==='d'?1:0}if(a||b){v.droga=[];v.cel=null}
  else if(v.cel){const c=v.cel,zyje=c.t==='stwor'?v.stwory.includes(c.o):c.t==='skala'?v.skaly.get(I(c.o.x,c.o.y))===c.o:true;if(!zyje){v.cel=null;v.droga=[]}else{if(c.t==='stwor'){c.x=c.o.x;c.y=c.o.y-.3}
    const d=odl(c.x,c.y,v.x,v.y-.25);if(d<(c.t==='stwor'?1.35:['wyjscie','zejscie'].includes(c.t)?.8:1.22)){v.droga=[];if(c.t==='stwor'||c.t==='skala')uderz(c);else{v.cel=null;uzyj(c)}}else if(!v.droga.length&&t-(v.szuk||0)>300){v.szuk=t;v.droga=sciezka(v,Math.floor(c.x),Math.floor(c.y));if(!v.droga.length&&c.t!=='stwor'){if(d<1.75)uderz(c.t==='skala'?c:undefined);else v.cel=null}}}}
  if(v.droga.length){a=v.droga[0][0]-v.x;b=v.droga[0][1]-v.y;if(Math.hypot(a,b)<.1){v.droga.shift();return}}
  const d=Math.hypot(a,b);v.idzie=d>0;if(!d)return;v.nx=a/d;v.ny=b/d;const s=Math.min(4.8*dt,v.droga.length?d:9),x=v.x+v.nx*s,y=v.y+v.ny*s;let ok=false;if(mozna(v,x,v.y)){v.x=x;ok=true}if(mozna(v,v.x,y)){v.y=y;ok=true}if(!ok&&v.droga.length)v.droga=[];
  if(t-(v.krok||0)>290){v.krok=t;api.krok()}
}
function ruszStwory(v,dt,t){
  for(const o of v.stwory){
    const lata=o.s[6],wol=(x,y)=>lata?v.g[I(x|0,y|0)]===1:mozna(v,x,y,.22),d=odl(o.x,o.y,v.x,v.y)||1,idz=(a,b,s)=>{let r=false;if(wol(o.x+a*s,o.y)){o.x+=a*s;r=true}if(wol(o.x,o.y+b*s)){o.y+=b*s;r=true}return r};
    if(o.odrzut>0){o.odrzut-=dt;idz(o.ox,o.oy,6*dt);continue}
    if(d<6.5){const f=Math.sin(t/500+o.f)*(lata?.8:.35),a=(v.x-o.x)/d,b=(v.y-o.y)/d,skok=o.s[2]?1:Math.max(0,Math.sin(t/230+o.f))*1.7;idz(a-b*f,b+a*f,o.s[4]*skok*dt)}
    else{if((o.czeka-=dt)<0){const k=Math.random()*6.28;o.kx=Math.cos(k);o.ky=Math.sin(k);o.czeka=1+Math.random()*2}idz(o.kx,o.ky,.7*dt)}
    if(d<.62&&t>v.odp){v.odp=t+1300;const n=api.serca(api.serca()-1);v.bol=t+500;for(let i=0;i<6;i++){const x=v.x+(v.x-o.x)/d*.14,y=v.y+(v.y-o.y)/d*.14;if(mozna(v,x,y)){v.x=x;v.y=y}}v.droga=[];glosno('pudlo');powiedz('¡Ay! −1 ❤️');naglowek();if(n<1){api.serca(5);return koniec(true)}}
  }
}
/* tło piętra powstaje raz: podłoga, ściany z jaśniejszym licem od dołu */
function podloze(v){
  const T=v.T,q=v.d,c=document.createElement('canvas');c.width=GW*T*q;c.height=GH*T*q;const g=c.getContext('2d'),r=rng(v.p*13+5),[,a,b,sc,li]=v.k,f=(x,y)=>x>=0&&y>=0&&x<GW&&y<GH&&v.g[I(x,y)]===1;g.scale(q*T,q*T);g.fillStyle=sc;g.fillRect(0,0,GW,GH);
  for(let i=0;i<260;i++){g.fillStyle=i%2?'#ffffff0a':'#00000018';g.beginPath();g.ellipse(r()*GW,r()*GH,.2+r()*.5,.12+r()*.25,0,0,7);g.fill()}
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(f(x,y)){g.fillStyle=a;g.fillRect(x-.02,y-.02,1.04,1.04)}
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(f(x,y)){
    if(v.pokoj)for(let i=0;i<2;i++)rr(g,x+.01,y+i*.5+.01,.98,.47,.04,(x*3+y*2+i)%3?a:b);
    else for(let i=0;i<4;i++){g.fillStyle=i%2?b:'#ffffff14';g.beginPath();g.ellipse(x+r(),y+r(),.08+r()*.2,.05+r()*.1,0,0,7);g.fill()}
    if(!f(x,y-1)){g.fillStyle=pion(g,y-1,y+.1,li,a);g.fillRect(x-.02,y-1,1.04,1.02);g.fillStyle='#00000026';if(v.pokoj==='piwnica')for(let j=0;j<4;j++)for(let i=0;i<2;i++)rr(g,x+i*.5+(j%2)*.25-.1,y-.98+j*.25,.45,.21,.04,'#ffffff1c');else if(v.pokoj)for(let i=0;i<3;i++)g.fillRect(x+i*.34,y-1,.03,1);else for(let i=0;i<3;i++){g.beginPath();g.ellipse(x+r(),y-.9+r()*.8,.12+r()*.1,.07,0,0,7);g.fill()}
      rr(g,x-.03,y-1.1,1.06,.18,.06,'#ffffff30');g.fillStyle=pion(g,y,y+.4,'#00000050','#00000000');g.fillRect(x-.02,y,1.04,.4)}
    if(!f(x-1,y)){g.fillStyle='#00000030';g.fillRect(x-.02,y,.12,1)}if(!f(x+1,y)){g.fillStyle='#00000030';g.fillRect(x+.9,y,.12,1)}}
  return c;
}
function rysSkala(g,s,T,t,k){
  const x=(s.x+.5)*T+(t<(s.drga||0)?Math.sin(t/14)*T*.05:0),y=(s.y+.9)*T;g.fillStyle='#00000038';g.beginPath();g.ellipse(x,y,T*.44,T*.14,0,0,7);g.fill();
  g.beginPath();[[-.44,0],[-.48,-.36],[-.28,-.7],[.06,-.82],[.36,-.66],[.48,-.3],[.42,0]].forEach(([a,b],i)=>i?g.lineTo(x+a*T,y+b*T):g.moveTo(x+a*T,y+b*T));g.closePath();g.lineJoin='round';g.lineWidth=T*.1;g.strokeStyle=k[3];g.stroke();g.fillStyle=pion(g,y-T*.8,y,k[4],k[1]);g.fill();
  g.fillStyle='#ffffff38';g.beginPath();g.moveTo(x-T*.3,y-T*.42);g.lineTo(x-T*.2,y-T*.64);g.lineTo(x+T*.06,y-T*.74);g.lineTo(x-T*.06,y-T*.5);g.fill();
  if(s.co!=='la piedra'){const e=RZECZ[s.co].e;if(e[0]==='#')for(const [a,b,r] of [[-.2,-.28,.13],[.18,-.5,.11],[.2,-.18,.12],[-.02,-.44,.08]]){g.fillStyle='#00000040';g.beginPath();g.arc(x+a*T,y+b*T+T*.02,r*T*1.15,0,7);g.fill();g.fillStyle=e;g.beginPath();for(let i=0;i<6;i++)g.lineTo(x+(a+Math.cos(i*1.05+r*20)*r)*T,y+(b+Math.sin(i*1.05+r*20)*r)*T);g.fill();g.fillStyle='#ffffffa0';g.beginPath();g.arc(x+(a-r*.3)*T,y+(b-r*.35)*T,r*T*.28,0,7);g.fill()}else{const px=T*.44,o=obrazek(e,px);g.drawImage(o,x-px*.65,y-T*.18-px*1.0,px*1.3,px*1.3)}}
  if(s.hp<s.max){g.strokeStyle='#1d1420aa';g.lineWidth=T*.035;g.beginPath();g.moveTo(x-T*.1,y-T*.74);g.lineTo(x+T*.04,y-T*.5);g.lineTo(x-T*.1,y-T*.32);g.lineTo(x+T*.08,y-T*.1);g.stroke()}
  if(s.blysk){const p=(t/700)%1;g.fillStyle='#fffbe0';g.globalAlpha=1-p;g.beginPath();g.arc(x+T*.2,y-T*.7,T*.12*(1-p*.4),0,7);g.fill();g.globalAlpha=1}
}
function rysStwor(g,o,T,t){
  const x=o.x*T+(t<(o.bol||0)?Math.sin(t/16)*T*.07:0),y=o.y*T,lata=o.s[6],h=T*.8,g0=lata?T*(.35+.1*Math.sin(t/170+o.f)):o.s[2]?Math.abs(Math.sin(t/150+o.f))*T*.06:Math.max(0,Math.sin(t/230+o.f))*T*.3;
  g.fillStyle='#00000040';g.beginPath();g.ellipse(x,y,T*.28,T*.1,0,0,7);g.fill();g.save();g.translate(x,y-g0);
  if(!o.s[2]){const s=1+Math.sin(t/230+o.f)*.12;g.scale(2-s,s);g.fillStyle=pion(g,-h*.8,0,'#9be08a','#4aa05a');g.beginPath();g.moveTo(-T*.36,0);g.bezierCurveTo(-T*.42,-T*.5,-T*.2,-T*.64,0,-T*.64);g.bezierCurveTo(T*.2,-T*.64,T*.42,-T*.5,T*.36,0);g.quadraticCurveTo(0,T*.08,-T*.36,0);g.fill();g.fillStyle='#ffffff80';g.beginPath();g.ellipse(-T*.14,-T*.48,T*.09,T*.05,-.5,0,7);g.fill();for(const a of [-.12,.12]){g.fillStyle='#1d3b2a';g.beginPath();g.ellipse(a*T,-T*.28,T*.045,T*.07,0,0,7);g.fill()}}
  else{if(lata&&o.s[2]==='🦇')g.scale(1,.86+.14*Math.sin(t/60+o.f));if(o.s[2]==='👻')g.globalAlpha=.86;if(o.x<K.x&&o.s[2]!=='👻')g.scale(-1,1);const c=obrazek(o.s[2],h);g.drawImage(c,-h*.65,-h*1.05,h*1.3,h*1.3)}
  g.restore();if(o.hp<o.s[3]){rr(g,x-T*.3,y-h-g0-T*.22,T*.6,T*.11,T*.05,'#14233fcc');rr(g,x-T*.27,y-h-g0-T*.195,T*.54*Math.max(.05,o.hp/o.s[3]),T*.06,T*.03,'#ff6b5c')}
}
function rysMebel(g,o,T,t){
  const x=(o.x+.5)*T,y=(o.y+1)*T,p=P(),e=(z,s,b=0)=>{const c=obrazek(z,s*T);g.drawImage(c,x-s*T*.65,y-b*T-s*T*1.08,s*T*1.3,s*T*1.3)};
  g.save();g.translate(x,y);g.scale(T,T);
  if(o.typ==='beczka'){rr(g,-.42,-1.05,.84,1.02,.26,'#8d5f3e');rr(g,-.38,-1.05,.76,1,.24,'#b97f4c');for(const a of [-.2,0,.2])rr(g,a-.015,-1,.03,.9,0,'#8d5f3e');for(const b of [-.86,-.3])rr(g,-.44,b,.88,.11,.05,'#5b6472');g.fillStyle='#dca876';g.beginPath();g.ellipse(0,-1,.32,.1,0,0,7);g.fill()}
  if(o.typ==='gablota'){rr(g,-.9,-.4,1.8,.4,.06,'#8d5f3e');rr(g,-.9,-1.35,1.8,1,.08,'#dff6ff');rr(g,-.84,-1.29,1.68,.88,.05,'#5a4a78')}
  if(o.typ==='tunel'){rr(g,-.6,-1.35,1.2,1.35,[.6,.6,0,0],'#6a4327');rr(g,-.45,-1.15,.9,1.15,[.45,.45,0,0],'#17101c')}
  if(o.typ==='lozko')api.mebel(g,'la cama');
  if(o.typ==='pamiatka'){rr(g,-.46,-.62,.92,.12,.03,'#8d5f3e');rr(g,-.4,-.5,.08,.4,.02,'#6a4327');rr(g,.32,-.5,.08,.4,.02,'#6a4327')}
  g.restore();
  if(o.typ==='beczka'){const b=p.beczki[o.i];if(b)e(b.do>Date.now()?'⏳':'✅',.42,1.12+Math.sin(t/300)*.03);if(b)e(RZECZ[b.r].e,.36,.42)}
  if(o.typ==='gablota')SKARBY.filter(s=>(p.rzeczy||[]).includes(s[0])).slice(-6).forEach((s,i)=>rysRzecz(g,s[0],x+(-.56+(i%3)*.56)*T,y+(-1.08+(i/3|0)*.42)*T,T*.36));
  if(o.typ==='pamiatka'&&p.dramy.includes(o.d.id))e(o.d.e,.62,.6);if(o.typ==='okno')e('🔭',.95);
}
function klatka(v,t){
  if(K!==v||!v.root.isConnected){if(K===v)K=null;return}requestAnimationFrame(t=>klatka(v,t));
  const dt=Math.min(.05,(t-(v.t||t))/1000);v.t=t;const r=v.wid.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);if(!r.width)return;
  if(v.w!==r.width||v.hh!==r.height||v.d!==d){v.w=r.width;v.hh=r.height;v.d=d;v.T=r.width<600?50:62;v.c.width=r.width*d;v.c.height=r.height*d;v.tlo=podloze(v)}
  if(!v.stop){ruszGracza(v,dt,t);if(K!==v)return;ruszStwory(v,dt,t);if(K!==v)return}
  const T=v.T,g=v.c.getContext('2d'),o=v.pokoj&&POKOJE[v.pokoj],zak=(x,w,a,b)=>Math.round((b-a<w?(a+b-w)/2:Math.max(a,Math.min(b-w,x-w/2)))*d)/d, // kamera nie wychodzi poza piętro, a mały pokój stoi pośrodku
    [ax,bx,ay,by]=o?[(GW-o.w)/2-.5,(GW+o.w)/2+.5,3.4,5.6+o.h]:[0,GW,0,GH],kx=zak(v.x*T,v.w,ax*T,bx*T),ky=zak((v.y-.4)*T,v.hh,ay*T,by*T);v.kam=[kx,ky];g.setTransform(d,0,0,d,0,0);g.fillStyle=v.k[3];g.fillRect(0,0,v.w,v.hh);g.translate(-kx,-ky);g.drawImage(v.tlo,0,0,GW*T,GH*T);
  const drab=(x,y,dol)=>{const X=(x+.5)*T,Y=(y+.5)*T;if(dol){g.fillStyle='#120c18';g.beginPath();g.ellipse(X,Y,T*.44,T*.32,0,0,7);g.fill()}else{g.fillStyle='#fff6d033';g.beginPath();g.ellipse(X,Y+T*.2,T*.6,T*.35,0,0,7);g.fill()}const h=dol?.5:1.5,b=dol?.24:.35;for(const a of [-.22,.16])rr(g,X+a*T,Y+(b-h)*T,T*.08,h*T,T*.03,'#c98f5c');for(let i=0;i<h*4;i++)rr(g,X-T*.22,Y+(b-.12-i*.25)*T,T*.46,T*.07,T*.03,'#dca876')};
  if(v.zej)drab(...v.zej,true);
  const co=[...[...v.skaly.values()].map(s=>[s.y+.9,()=>rysSkala(g,s,T,t,v.k)]),...v.stwory.map(o=>[o.y,()=>rysStwor(g,o,T,t)]),...v.rzeczy.map(o=>[o.y+.99,()=>rysMebel(g,o,T,t)]),[v.wyj[1]+.4,()=>drab(...v.wyj)],
    ...v.krysz.map(k=>[k.y+.9,()=>{const x=(k.x+.5)*T,y=(k.y+.9)*T;for(const [a,h,c] of [[-.2,.5,'#b78cf0'],[.2,.44,'#b78cf0'],[0,.85+Math.sin(t/400+k.f)*.03,'#dcc2ff']]){g.fillStyle=c;g.beginPath();g.moveTo(x+(a-.13)*T,y);g.lineTo(x+(a-.15)*T,y-h*.7*T);g.lineTo(x+a*T,y-h*T);g.lineTo(x+(a+.15)*T,y-h*.7*T);g.lineTo(x+(a+.13)*T,y);g.fill()}g.fillStyle='#4a2f7a';g.font=`800 ${T*.34}px "Alegreya Sans",sans-serif`;g.textAlign='center';g.fillText('ñ',x,y-T*.3)}]),
    [v.y,()=>rysGracz(g,v,T,t)],...api.towarzysze().filter(q=>!v.pokoj&&q.kop.p===v.p).map(q=>[q.kop.y,()=>{g.globalAlpha=.85;gracz(g,q.kop.x*T,q.kop.y*T,T,q.nr,t,false,q.kop.x<(q.kop.px??q.kop.x));g.globalAlpha=1;tabl(g,q.kop.x*T,(q.kop.y+.32)*T,api.nick(q.nr),1)}])];
  co.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
  v.czastki=v.czastki.filter(c=>{c.c+=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=9*dt;g.globalAlpha=Math.max(0,1-c.c/.6);g.fillStyle=c.k;g.fillRect(c.x*T-3,c.y*T-3,6,6);g.globalAlpha=1;return c.c<.6});
  if(!v.pokoj){mrok(g,v,kx,ky,t);poswiata(g,v,kx,ky,t)}
  const n=v.stop?null:najblizszy(v),et=n?NAZWY[n.t]:'⛏️ Uderz';if(v.akc.textContent!==et)v.akc.textContent=et;v.akc.hidden=!!v.pokoj&&!n;
  if(n&&n.o.n)tabl(g,n.x*T,(n.y+.75)*T,n.o.n);
  v.napisy=v.napisy.filter(q=>{q.c+=dt;tabl(g,q.x*T,(q.y-Math.max(0,q.c)*.45)*T,q.t);return q.c<1.7});
  if(!v.pokoj&&t-(v.siec||0)>160){v.siec=t;api.wyslij({k:'kop',p:v.p,x:+v.x.toFixed(2),y:+v.y.toFixed(2)})}
}
function tabl(g,x,y,t,mala){g.font=`700 ${mala?13:16}px "Alegreya Sans",sans-serif`;g.textAlign='center';const w=g.measureText(t).width+(mala?10:16),h=mala?18:25,v=K,l=v?Math.max(v.kam[0]+w/2+4,Math.min(v.kam[0]+v.w-w/2-4,x)):x;rr(g,l-w/2,y-h/2,w,h,5,mala?'#152a52cc':'#f7f9ff');g.fillStyle=mala?'#f7f9ff':'#9c2f1e';g.fillText(t,l,y+(mala?4.5:5.5))}
function gracz(g,x,y,T,nr,t,idzie,lewo){const h=T*1.15,r=idzie?Math.abs(Math.sin(t/95)):0;g.fillStyle='#00000040';g.beginPath();g.ellipse(x,y,T*.32,T*.12,0,0,7);g.fill();g.save();g.translate(x,y-r*T*.1);g.rotate(idzie?Math.sin(t/95)*.07:0);if(lewo)g.scale(-1,1);if(api.gotowe())sqW(g,api.postac(nr),h);g.restore()}
function rysGracz(g,v,T,t){
  if(Math.abs(v.nx)>.2)v.lewo=v.nx<0;const mig=t<(v.bol||0)&&Math.floor(t/70)%2;if(mig)g.globalAlpha=.5;gracz(g,v.x*T,v.y*T,T,api.ja(),t,v.idzie,v.lewo);g.globalAlpha=1;
  const f=(t-v.cios)/260;if(f<1&&v.bron){const k=Math.atan2(v.ny,v.nx),z=v.nx<0?-1:1;g.save();g.translate(v.x*T,(v.y-.45)*T);g.rotate(k+z*(-1.1+f*2.1));const s=T*.72;g.strokeStyle='#ffffff66';g.lineWidth=T*.12*(1-f);g.beginPath();g.arc(0,0,T*.85,-.5*z,.1*z,z<0);g.stroke();g.translate(T*.62,0);g.rotate(z>0?Math.PI/4:Math.PI*.75);if(z<0)g.scale(1,-1);const o=obrazek(v.bron,s);g.drawImage(o,-s*.65,-s*.65,s*1.3,s*1.3);g.restore()}
}
let cien=null;
function mrok(g,v,kx,ky,t){
  const s=.5;cien=cien||document.createElement('canvas');const w=Math.ceil(v.w*s),h=Math.ceil(v.hh*s);if(cien.width!==w||cien.height!==h){cien.width=w;cien.height=h}const c=cien.getContext('2d');c.globalCompositeOperation='source-over';c.clearRect(0,0,w,h);c.fillStyle='rgba(10,8,26,.62)';c.fillRect(0,0,w,h);c.globalCompositeOperation='destination-out';
  const sw=(x,y,r)=>{const X=(x*v.T-kx)*s,Y=(y*v.T-ky)*s,R=r*v.T*s,q=c.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,'#000');q.addColorStop(.45,'#000c');q.addColorStop(1,'#0000');c.fillStyle=q;c.fillRect(X-R,Y-R,R*2,R*2)};
  sw(v.x,v.y-.4,5.2+Math.sin(t/300)*.08);sw(v.wyj[0]+.5,v.wyj[1],2.6);for(const k of v.krysz)sw(k.x+.5,k.y+.4,2.2);if(v.zej)sw(v.zej[0]+.5,v.zej[1]+.5,2);for(const q of v.skaly.values())if(q.blysk)sw(q.x+.5,q.y+.4,1.6);g.drawImage(cien,kx,ky,v.w,v.hh);
}
/* połysk kruszców i drżące powietrze (swiatlo.js); im głębiej, tym goręcej */
let glebia;const barwa=new Map();
function kolorR(co){ // średni kolor rysunku kruszcu
  if(barwa.has(co))return barwa.get(co);const e=RZECZ[co].e;let r=[1,.9,.6];
  if(e[0]==='#')r=[1,3,5].map(i=>parseInt(e.slice(i,i+2),16)/255);
  else{const c=obrazek(e,40),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,q=[0,0,0,1];for(let i=0;i<d.length;i+=16)if(d[i+3]>200){for(let j=0;j<3;j++)q[j]+=d[i+j];q[3]++}r=q.slice(0,3).map(x=>x/q[3]/255)}
  const m=Math.max(...r,.01);r=r.map(x=>Math.pow(x/m,1.6));barwa.set(co,r);return r;
}
function poswiata(g,v,kx,ky,t){
  if(!api.efekty())return;if(glebia===undefined)glebia=window.stworzSwiatlo('kopalnia');if(!glebia)return;
  const T=v.T,wid=(x,y)=>x*T>kx-T&&x*T<kx+v.w+T&&y*T>ky-T&&y*T<ky+v.hh+T,b=[];
  for(const k of v.krysz)if(wid(k.x,k.y))b.push({x:k.x+.5,y:k.y+.45,r:k.f/9,m:1,k:[.72,.5,1]});
  for(const s of v.skaly.values())if(s.co!=='la piedra'&&wid(s.x,s.y))b.push({x:s.x+.5,y:s.y+.5,r:s.f/9,m:.8,k:kolorR(s.co),o:odl(s.x,s.y,v.x,v.y)});
  b.sort((a,c)=>(a.o||0)-(c.o||0));glebia.skala=api.ostrosc();
  const w=glebia.glebia({plotno:v.c,T,dpr:v.d,kam:[kx/T,ky/T],czas:api.spokojnie()?0:t/1000%3600,zar:Math.max(0,Math.min(1,(v.p-5)/12)),blaski:b});
  if(w){g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(w,0,0,v.c.width,v.c.height);g.restore()}
}
const KL={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',a:'l',d:'r',w:'u',s:'d'};
addEventListener('keydown',e=>{
  const v=K;if(!v||!v.root.isConnected||e.ctrlKey||e.metaKey||e.altKey)return;if(v.stop)return;
  const k=KL[e.key]||KL[e.key.toLowerCase()];if(k){e.preventDefault();v.klaw.add(k)}else if((e.key===' '||e.key==='e'||e.key==='Enter')&&!(e.target.closest('button')&&!e.target.classList.contains('zyAkcja'))){e.preventDefault();if(!e.repeat||najblizszy(v)?.t==='skala')uderz()}else if(e.key==='Escape'){e.preventDefault();koniec()}
});
addEventListener('keyup',e=>{if(K)K.klaw.delete(KL[e.key]||KL[e.key.toLowerCase()])});addEventListener('blur',()=>{if(K)K.klaw.clear()});
const dobraKop=d=>Number.isInteger(d.p)&&d.p>0&&d.p<=MAKS&&Number.isFinite(d.x)&&Number.isFinite(d.y)&&d.x>=0&&d.y>=0&&d.x<=GW&&d.y<=GH;
return {uzupelnij,czesci,okienko,stale,grzadka,opisG,skrzynka,plecak,rozbudowa,drama,przyciski,znakD,opisD,zadaniePrzynies,kopalnia,podziemia,wyglad,dobryOgrod,dobreRoz,dobraKop,rzecz,mam,wez,maRoz,ma:()=>!!K,startowe(){const p=P();p.nas['la zanahoria']=(p.nas['la zanahoria']||0)+4;p.siew='la zanahoria'}};
};
