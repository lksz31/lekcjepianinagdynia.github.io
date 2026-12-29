/* Silnik questów: pilnuje etapów, stawia rekwizyty, mówi mieszkańcom, dokąd mają iść, i prowadzi rozmowy.
   Stan questa (S.zad) jest wspólny dla osób grających razem i zmienia go tylko gospodarz; zakończenia zapisuje sobie
   każda osoba (P.zak), więc zna je także po powrocie do własnego świata.
   Format etapu opisuje początek pliku questy-dane.js. */
import {brzmi,odl} from './rozumie.js';
import * as X from './silnik.js';
import * as W from './swiat.js';
import {rekwizyt,obrazek} from './rekwizyty.js';
import {moje} from './fotoescuela.js';
import {QUESTY,BEZ_SENSU} from './questy-dane.js';
import {SCENY} from './questy-sceny.js';
const war=(v,...a)=>typeof v==='function'?v(...a):v;
/* słowa, które nie decydują o sensie polecenia */
const POM=/^(el|la|los|las|un|una|de|del|al|a|por|favor|tu|mi|lo)$/;

export function stworzQuesty(G){
  const {ja,P,npc,mow,panel,kartka,arkusz,el,gzik,esT,esB,tasuj,DZ,$}=G,Q=Object.fromEntries(QUESTY.map(h=>[h.id,h])),NR=Object.fromEntries(QUESTY.map((h,i)=>[h.id,i+1]));
  const S=()=>G.S(),stany=()=>S().zad??={},stan=id=>stany()[id],nr=()=>G.nr(),razem=()=>G.obecni();
  /* wiedza dzieli się między osoby, a gdy ktoś wyjdzie, dzieli się od nowa; solo widać wszystko */
  const moja=(i,na=2)=>{const o=razem(),k=o.indexOf(nr()),n=o.length;return n<2||k<0||(n>=na?k%na===i:i%n===k)};
  const wynik=id=>stan(id)?.kon?stan(id).w:null,c=h=>{const z=stan(h.id)||{e:0,cz:[],w:{},m:{}};return{z,w:z.w,m:z.m,W:wynik,moja,sam:razem().length<2,dz:S().dz,h:S().h}};
  const pora=(h,zapas=0)=>{if(!h)return true;const t=S().h,a=(h[0]-zapas+24)%24,b=h[1];return a<b?t>=a&&t<b:t>=a||t<b},poraT=h=>`${h[0]|0}:${h[0]%1?'30':'00'}`;
  /* etap może czekać na następny dzień (jutro): liczy się dzień, w którym się zaczął */
  /* jutro:'noc' – następnej nocy: noc należy do dnia, w którym się zaczęła, więc rozmowa o pierwszej w nocy nie przesuwa wszystkiego o dobę */
  const ktoraNoc=(dz,h)=>h<12?dz-1:dz,moze=(h,et,zapas=0)=>{const z=stan(h.id);return pora(et.h,zapas)&&!(et.jutro==='noc'?ktoraNoc(S().dz,S().h)<=ktoraNoc(z?.dzE??-9,z?.hE??20):et.jutro&&S().dz<=(z?.dzE??-1))};
  const gotowe=()=>QUESTY.filter(h=>stan(h.id)?.kon),aktywne=()=>QUESTY.filter(h=>stan(h.id)&&!stan(h.id).kon).sort((a,b)=>stan(b.id).nr-stan(a.id).nr);
  const etap=h=>h.et[stan(h.id)?.e??0],wolna=h=>!stan(h.id)&&(h.po||[]).every(p=>stan(p)?.kon)&&gotowe().filter(q=>!q.maly).length>=(h.ile||0);
  const dostepne=()=>P.intro>=2?QUESTY.filter(wolna):[],ma=id=>dostepne().find(h=>h.kto===id&&!aktywne().some(q=>war(etap(q).kto,c(q))===id));
  const dalej=(h,e,k={},cz)=>G.zrob('q',{id:h.id,e,w:k.w,dec:k.dec,cz}),zmien=(h,m)=>G.zrob('qm',{id:h.id,e:stan(h.id)?.e??0,m});

  /* ---------- reguły: liczy je tylko gospodarz ---------- */
  const nast=()=>S().nrQ=(S().nrQ||0)+1,potrzeba=(h,et)=>et.rz?war(et.rz,c(h)).filter(r=>!r.zly).length:et.wiele?(et.ile||Object.keys(war(et.wiele,c(h))).length):0;
  function przejdz(kto,h,z,d){const et=h.et[z.e];Object.assign(z.w,d.w||{});z.kto=kto;z.nr=nast();z.gl=null;z.dzE=S().dz;z.hE=S().h;
    if(d.cz!==undefined&&d.cz!==null){if(!z.cz.includes(d.cz))z.cz.push(d.cz);if(z.cz.length<potrzeba(h,et))return G.rozglos()}
    z.cz=[];do z.e++;while(h.et[z.e]&&h.et[z.e].gdy&&!h.et[z.e].gdy(c(h)));if(z.e>=h.et.length){z.kon=1;z.dz=S().dz;z.gdz=S().h}G.rozglos();G.powiedz('*',{q:h.id,kon:z.kon||0,kto})}
  function regula(kto,co,d){
    if(co==='czekaj'){const s=S();if(s.szyb!=null)return;if(d.nie){s.czek=null;return G.rozglos()}const g=+d.g;if(!(g>=0&&g<24))return;if(!s.czek||s.czek.g!==g)s.czek={g,kto,tak:[],n:nast()};if(!s.czek.tak.includes(kto))s.czek.tak.push(kto);zgoda();return G.rozglos()}
    const h=Q[d.id];if(!h)return;let z=stan(h.id);
    if(co==='qpl'){if(z?.kon){z.pl=String(d.o).slice(0,9);G.rozglos()}return}
    if(!z){if(co!=='q'||d.e!==0||!wolna(h))return;z=stany()[h.id]={e:0,cz:[],w:{},m:{},nr:nast(),kto}}
    if(z.kon||z.e!==d.e)return;
    if(co==='qm'){Object.assign(z.m,d.m);z.mk=kto;return G.rozglos()}
    if(co==='qgl'){if(!z.gl)return;if(d.nie){z.gl=null;G.rozglos();return G.powiedz('*',{k:`${G.imie(kto)} quiere hablarlo antes.`})}if(!z.gl.tak.includes(kto))z.gl.tak.push(kto);zgoda();return G.rozglos()}
    if(co==='q'){if(d.dec&&razem().length>1){z.gl={d:{w:d.w,cz:d.cz},kto,tak:[kto],es:d.dec[0],pl:d.dec[1],pyt:d.dec.slice(2,4),n:nast()};return G.rozglos()}przejdz(kto,h,z,d)}
  }
  /* decyzja albo czekanie zaczyna się, kiedy zgodzą się wszyscy obecni */
  function zgoda(){const o=razem(),s=S();if(s.czek&&o.every(i=>s.czek.tak.includes(i))){s.szyb=s.czek.g;s.czek=null}for(const h of aktywne()){const z=stan(h.id);if(z.gl&&o.every(i=>z.gl.tak.includes(i)))przejdz(z.gl.kto,h,z,z.gl.d)}}
  /* własne zakończenia przenoszą się do własnego świata */
  function scal(){for(const id in P.zak||{})if(Q[id]&&!stan(id))stany()[id]={e:99,cz:[],m:{},nr:nast(),kto:0,kon:1,...P.zak[id]}}

  /* ---------- wieści i zakończenia ---------- */
  const kolejka=[];
  function wiesc(d){const h=Q[d.q],z=stan(h?.id);if(!z)return;const moje=d.kto===nr();
    if(d.kon){(P.zak??={})[h.id]={w:z.w,dz:z.dz,gdz:z.gdz};G.dostan({monety:h.nag||60},true);G.zapisz();kolejka.push(()=>finisz(h));return}
    if(moje)DZ.wez();else if(d.kto!==undefined)kartka(`${G.imie(d.kto)} ha dado un paso más.`);kartka(cel2(h)[0],z.nr&&z.e===1?h.t[0]:null,12000,1)}
  /* cel etapu: [es, pl]; polskie znaczenie pokazuje się dopiero po «¿Qué significa?» */
  const cel2=h=>{const p=war(etap(h).c,c(h));return Array.isArray(p)?p:[p,'']}
  const konc=h=>war(h.kon,c(h)),zezn=h=>war(h.zez,c(h));
  function finisz(h){const d=el('div','papier'),k=konc(h),t=zezn(h);if(stan(h.id)?.kto===nr())DZ.wielkie();d.append(el('h1','',h.t[0]));for(const p of k)d.append(...G.zdanie(...p,'reka'));if(t)d.append(el('h3','',`Aquella noche, ${t.h}. ${t.kto}:`),...G.zdanie(t.es,t.pl,'es'));const r=el('div','rzad');r.append(gzik('Lo apunto',()=>G.zamknij(),'wazny'),G.znaczenie(d));d.append(r);arkusz(d)}

  /* ---------- rozmowa z rozgałęzieniami ---------- */
  let trwa=null;
  /* odpowiedź: [es, pl, dokąd, skutek, trudniejsza wersja] */
  function rozmowa(h,e,lista,kto0,koniec){
    const k={w:{},dec:null},etyk={},l=lista.filter(Boolean).map((n,i)=>{if(typeof n[0]==='string'&&n[0][0]==='@'){etyk[n[0].slice(1)]=i;return n.slice(1)}return n});let pyt=[];trwa={id:h.id,e};$('napis').hidden=true;
    const skutek=(o,odp)=>{if(!o)return;if(o.w)Object.assign(k.w,o.w);if(o.l)for(const i in o.l)(P.lub??={})[i]=X.kl(((P.lub[i]||0)+o.l[i]),-10,10);if(o.dec&&odp)k.dec=[odp[0],odp[1],...pyt]};
    const idz=(t,i)=>{if(typeof t==='function')t=t(k.w,c(h));if(t===undefined||t===null)t=i+1;if(t==='>'){trwa=null;return koniec(k)}if(t==='x'){trwa=null;return}if(t==='?'){const b=BEZ_SENSU[Math.random()*BEZ_SENSU.length|0];return mow(l[i][0],b[0],b[1],[{es:'Perdón. Otra vez.',pl:'Przepraszam, jeszcze raz.',f:()=>graj(i)}])}graj(typeof t==='string'?etyk[t]:t)};
    const graj=i=>{const n=l[i];if(!n){trwa=null;return koniec(k)}const [kto,es,pl,o,sk]=n;skutek(sk);pyt=[es,pl];if(!sk?.szept)G.naGlos(kto,es,pl);
      if(Array.isArray(o))mow(kto,es,pl,tasuj(o.map(q=>({es:(P.zdania|0)>1&&q[4]||q[0],es0:q[0],pl:q[1],hist:1,wazne:q[3]?.dec,sn:q[3]?.sn,f:()=>{skutek(q[3],q);if(q[2]!=='x')G.naGlos(null,q[0],q[1]);idz(q[2],i)}}))),{hist:1,cicho:sk?.cicho,patrz:war(sk?.patrz),przed:sk?.obraz?obrazek(sk.obraz):null});
      else mow(kto,es,pl,[{es:o==='>'?'Muy bien.':'Sigue, por favor.',pl:o==='>'?'Dobrze':'Dalej',f:()=>idz(o,i)}],{hist:1,cicho:sk?.cicho,patrz:war(sk?.patrz),przed:sk?.obraz?obrazek(sk.obraz):null})};graj(0)}
  /* ---------- układanie po kolei ---------- */
  function uloz(h,e,et,koniec){trwa={id:h.id,e};let l=[];const cc=c(h),el0=war(et.uloz,cc),d=el('div','deska'),wyn=el('ul','lista'),inf=el('p','','Ponlo en orden.'),r=el('div','rzad'),kol=tasuj(el0.map((_,i)=>i)),lit=i=>'ABCDEF'[kol.indexOf(i)],widzi=i=>!et.poPol||moja(i%2);
    const nazwa=i=>widzi(i)?el0[i][0]:`Papel ${lit(i)}: lo tiene la otra persona`;
    const pok=()=>{wyn.replaceChildren(...l.map((i,n)=>{const li=el('li');li.append(el('span','',n+1+'.'),esB(nazwa(i)));return li}));r.replaceChildren(...kol.filter(i=>!l.includes(i)).map(i=>gzik((et.poPol&&widzi(i)?lit(i)+'. ':'')+nazwa(i),()=>{l.push(i);DZ.wez();pok();if(l.length===el0.length)setTimeout(sprawdz,500)},'',nazwa(i))),...(l.length?[gzik('Otra vez',()=>{l=[];pok()})]:[]),gzik('Ahora no',()=>{trwa=null;G.zamknij()}))};
    const sprawdz=()=>{const inna=et.inna&&et.inna(l,cc);if(inna||l.every((x,i)=>x===i)){trwa=null;G.zamknij();DZ.slowo();koniec({w:inna||et.wyn||{}})}else{DZ.nie();const n=l.findIndex((x,i)=>x!==i);inf.textContent=et.zle?war(et.zle,l):n?`Hasta el número ${n} está bien. Después, algo no va.`:'El principio es otro. Prueba otra vez.';l=[];pok()}};
    d.append(el('h2','maly',h.t[0]),...(et.wst?[esT(et.wst[0])]:[]),inf,wyn,r);pok();arkusz(d)}
  /* ---------- polecenia: całe zdanie z części, na głos, z kartek albo z klawiatury ---------- */
  const rdz=t=>G.slowaZ(t).filter(x=>!POM.test(x)),rowne=(a,b)=>a===b||a+'s'===b||a===b+'s'||a.length>3&&b.length>3&&odl(brzmi(a),brzmi(b),2)<=(Math.max(a.length,b.length)>7?2:1);
  /* części muszą paść po kolei; zwraca klucze albo null */
  function parsuj(t,czesci){const s=rdz(t),w=[];let od=0;for(const cz of czesci){let naj=null;for(const o of cz)for(const a of [o[1],...(o[3]||[])]){const q=rdz(a);if(!q.length)continue;for(let i=od;i<s.length;i++){let j=i,n=0;while(n<q.length&&j<s.length&&j<i+q.length+1){if(rowne(s[j],q[n]))n++;j++}if(n===q.length&&rowne(s[i],q[0])&&(!naj||q.length>naj.n||q.length===naj.n&&i<naj.i)){naj={o:o[0],n:q.length,i,k:j};break}}}if(!naj)return null;w.push(naj.o);od=naj.k}return w}
  /* o: kto, es, pl – co mówi na początku; czesci: [[klucz, es, pl, [inne wersje]]…]; zrob(klucze) → {es, pl, koniec, w}; wyjscie – można odejść */
  function rozkaz(h,e,o){trwa={id:h.id,e};let wyb=[],popr=false;const cz=()=>war(o.czesci);
    const zrob=s=>{const r=o.zrob(s,c(h))||{};G.naGlos(null,s.map((x,i)=>cz()[i]?.find(q=>q[0]===x)?.[1]||'').join(' '),s.map((x,i)=>cz()[i]?.find(q=>q[0]===x)?.[2]||'').join(' '));if(r.es)G.naGlos(o.kto,r.es,r.pl);/* zostaw: to, co się zgadza, mieszkaniec pamięta i pyta tylko o resztę */wyb=r.zostaw||[];popr=!!r.zostaw;DZ.wez();if(r.wlasne){trwa=null;return r.wlasne()}if(r.koniec){trwa=null;mow(o.kto,r.es,r.pl,[{es:r.odp?.[0]||'¡Perfecto!',pl:r.odp?.[1]||'Świetnie!',f:()=>dalej(h,e,{w:r.w,dec:r.dec})}],{hist:1});return}rys(r.es||o.es,r.pl||o.pl)};
    /* całe polecenie naraz albo po kawałku: najpierw rzecz, a mieszkaniec sam dopyta, co dalej. W dymkach są tylko rzeczy i miejsca */
    const kawalki=t=>{let nowe=0;for(const x of t){cz().forEach((q,i)=>{if(wyb[i]!==undefined)return;const s=parsuj(x,[q]);if(s){wyb[i]=s[0];nowe=1}});if(!nowe&&popr)cz().forEach((q,i)=>{const s=nowe?null:parsuj(x,[q]);if(s){wyb[i]=s[0];nowe=1}});if(nowe)break}return nowe};
    const dalejZ=()=>{const l=cz();if(l.every((_,j)=>wyb[j]!==undefined)){const s=[...wyb];return zrob(s)}DZ.wez();const i=l.findIndex((_,j)=>wyb[j]===undefined),[es,pl]=o.dopytaj?.[i]||['¿Y qué más?','I co dalej?'];rys(es,pl)};
    const slysz=(t,k)=>{for(const x of t){const s=parsuj(x,cz());if(s){if(!k&&t.length<2)return false;G.przestan();zrob(s);return true}}if(!k||!kawalki(t))return false;G.przestan();dalejZ();return true};
    const rys=(es,pl)=>{const l=cz(),i=l.findIndex((_,j)=>wyb[j]===undefined),mam=l.map((q,j)=>wyb[j]!==undefined?q.find(x=>x[0]===wyb[j])[1]:'').filter(Boolean).join(' ');
      mow(o.kto,es,pl,[...l[i].map(x=>({es:x[1],pl:x[2],tem:x[4]||[x[1],x[2],''],hist:1,nieMow:1,f:()=>{wyb[i]=x[0];dalejZ()}})),{es:'Ahora no.',pl:'Nie teraz.',hist:1,nieMow:1,f:()=>{trwa=null}}],{hist:1,cicho:o.cicho,patrz:war(o.patrz),probuj:slysz,slowa:l.flat().map(x=>x[1]),przed:mam?Object.assign(el('p','moje',mam),{lang:'es'}):null})};rys(o.es,o.pl)}
  /* ---------- przekazywanie cudzych słów, słowa do wpisania ---------- */
  function wybierzSlowo(h,e,pl,gotowe){const l=tasuj(Object.keys(P.slowa).filter(s=>s.length<16)).slice(0,8),d=el('div','deska'),r=el('div','rzad');trwa={id:h.id,e};r.append(...l.map(es=>gzik(es,()=>{trwa=null;G.zamknij();DZ.slowo();gotowe(es,P.slowa[es])},'',es)));d.append(el('h2','maly','Una palabra tuya'),el('p','',pl),r);arkusz(d)}

  /* ---------- co można powiedzieć mieszkańcowi ---------- */
  const nieTa=(id,et)=>mow(id,'Ahora no es el momento. Vuelve más tarde.',`To nie ta pora. Przyjdź po ${poraT(et.h)}.`,[{pl:'Dobrze',f:()=>{}},...(P.intro>=2?[{es:'Vale, espero aquí.',pl:`Poczekam do ${poraT(et.h)}`,f:()=>czekaj(et.h)}]:[])]);
  function opcje(id){const o=[];
    for(const h of [...aktywne(),...(ma(id)?[ma(id)]:[])]){const z=stan(h.id),e=z?z.e:0,et=h.et[e],cc=c(h),dod=(p,f)=>{p=war(p,cc);o.push({es:p[0],pl:p[1],hist:1,f:()=>moze(h,et)?f():nieTa(id,et)})};
      if(et.sc){for(const [p,f] of scena(h,e,et).opcje?.(id)||[])dod(p,f);continue}
      if(war(et.kto,cc)===id&&et.p&&!et.slowa)dod(et.p,()=>et.uloz?uloz(h,e,et,k=>dalej(h,e,k)):rozmowa(h,e,war(et.r,cc),id,k=>dalej(h,e,k)));
      if(et.slowa&&war(et.kto,cc)===id)dod(et.pyt||et.p,()=>{trwa={id:h.id,e};G.kilka(war(et.slowa,cc),h.t[0],()=>dalej(h,e))});
      const g=war(et.wiele||et.jeden,cc),t=g&&g[id],i=et.wiele?Object.keys(g).indexOf(id):-1;if(t&&!(et.wiele&&z.cz.includes(i)))dod(t.p,()=>rozmowa(h,e,war(t.r,cc),id,k=>dalej(h,e,k,et.wiele?i:undefined)));
      if(et.oddaj&&id!=='kram')dod(et.p,()=>{if(war(et.oddaj,cc)===id)return rozmowa(h,e,war(et.r,cc),id,k=>dalej(h,e,k));const n=et.nie[id]||et.nie.inni;if(Array.isArray(n[0]))rozmowa(h,e,n,id,()=>{});else mow(id,n[0],n[1])})}
    /* co można powiedzieć po skończonym zadaniu */for(const h of gotowe())for(const x of h.opcje?.(E,c(h),id)||[])o.push(x);
    return o}
  /* zdanie powiedziane w zwykłej rozmowie, które rozumie zadanie: trwające (scena) albo skończone */
  function slysz(id,t){for(const h of aktywne()){const z=stan(h.id),et=h.et[z.e];if(et.sc&&moze(h,et)&&scena(h,z.e,et).slysz?.(id,t))return true}for(const h of gotowe())if(h.slysz?.(E,c(h),id,t))return true;return false}
  /* plotka: to, co gracz powiedział wcześniej, wraca z cudzych ust */
  function plotka(id){for(const h of gotowe()){const z=stan(h.id);if(z.pl||!h.plotka)continue;const p=h.plotka(c(h));if(!p||p.kto!==id||S().dz<=z.dz&&!(aktywne().some(q=>stan(q.id).nr>z.nr)&&Math.abs(S().h-(z.gdz??0))>2))continue;
      const po=(o,t)=>()=>{G.zrob('qpl',{id:h.id,o});mow(id,t[0],t[1])};mow(id,p.es,p.pl,tasuj([{es:p.tak[0],pl:p.tak[1],hist:1,f:po('tak',p.tak[2])},{es:p.brnie[0],pl:p.brnie[1],hist:1,f:po('brnie',p.brnie[2])},{es:'Prefiero no decir nada.',pl:'Wolę nic nie mówić.',hist:1,f:po('milczy',['El silencio también habla, ¿sabes?','Milczenie też mówi, wiesz?'])}]),{hist:1});return true}return false}

  /* ---------- rekwizyty ---------- */
  const stoja=new Map(),ruchy=new Set();let rzN=[];
  const gdzie=r=>{if(r.dom){const [x,z]=G.wCioci(...r.lok);return{x,z,y:W.CIOCIA.y+.22+(r.y||0),k:W.CIOCIA.ry+(r.k||0)}}return{x:r.x,z:r.z,y:(r.nad?W.grunt(r.x,r.z,W.ziemia(r.x,r.z)+1.2)+r.nad:r.y??W.grunt(r.x,r.z,W.ziemia(r.x,r.z)+1.2))+.005,k:r.k||0}};
  /* rzecz z własnym id nie znika w jednym miejscu i nie pojawia się w drugim, tylko się przesuwa */
  function odswiez(){
    if(trwa){const z=stan(trwa.id);if(z?.kon||(z?.e??0)!==trwa.e){trwa=null;if(!$('mowa').hidden||!$('arkusz').hidden){G.zamknij();if(z&&z.kto!==nr())kartka('Esta conversación ya ha seguido sin ti.')}}}
    const chce=new Map(),d=r=>{if(!r||!r.r)return;const g=gdzie(r),k=r.id?'#'+r.id+r.r:[r.r,g.x.toFixed(2),g.z.toFixed(2),g.y.toFixed(1),r.t||''].join();chce.set(k,{r:r.r,g,t:r.t||'',s:r.s||1})};rzN=[];
    for(const h of QUESTY){const z=stan(h.id);if(!z)continue;const cc=c(h);if(!z.kon)for(const r of war(h.zaw,cc)||[])d(r);if(z.kon){for(const r of war(h.slad,cc)||[])d(r);continue}
      const et=h.et[z.e];for(const r of war(et.rz0,cc)||[])d(r);if(et.sc)for(const r of scena(h,z.e,et).rek?.()||[])d(r);
      let i=-1;for(const r of war(et.rz,cc)||[]){if(!r.zly)i++;const zr=!r.zly&&z.cz.includes(i);if(!r.pusta||zr)d(r);if(!zr)rzN.push({h,e:z.e,et,r,nr:i,g:gdzie(r)})}}
    for(const [k,q] of stoja)if(!chce.has(k)){X.scena.remove(q);ruchy.delete(q);stoja.delete(k)}
    for(const [k,q] of chce){const s=stoja.get(k);if(!s){const m=rekwizyt(q.r,q.g.x,q.g.y,q.g.z,q.g.k,q.t);m.scale.setScalar(q.s);stoja.set(k,m)}else if(k[0]==='#'&&(Math.hypot(s.position.x-q.g.x,s.position.z-q.g.z)>.01||Math.abs(s.position.y-q.g.y)>.01)){s.userData.r={a:s.position.clone(),b:X.V(q.g.x,q.g.y,q.g.z),k0:s.rotation.y,k1:q.g.k,t:0};ruchy.add(s)}}}
  const lecz=dt=>{for(const s of ruchy){const r=s.userData.r;r.t=Math.min(1,r.t+dt*1.7);const u=r.t*r.t*(3-2*r.t);s.position.lerpVectors(r.a,r.b,u);s.position.y+=Math.sin(u*Math.PI)*.22;s.rotation.y=r.k0+(r.k1-r.k0)*u;if(r.t>=1)ruchy.delete(s)}};

  /* ---------- dokąd mieszkaniec ma iść ---------- */
  const lider=i=>i===nr()?(ja.jask?null:ja):G.osoby[i],norm=(m,h)=>({x:m[0],z:m[1],k:m[2]||0,h,...m[3]});
  function cel(id){
    for(const h of aktywne()){const z=stan(h.id),et=h.et[z.e];if(!et)continue;const cc=c(h);if(war(et.prow,cc)===id)return{za:()=>{const l=lider(z.kto);return l||npc[id]},h};const n=et.sc?scena(h,z.e,et).npc?.():null,m=(n||{})[id]||(war(et.npc,cc)||{})[id];if(m&&moze(h,et,1))return norm(m,h);/* gdzie bywa ktoś przez całe zadanie, niezależnie od etapu */const g=(war(h.noc,cc)||{})[id];if(g&&pora(g[3]?.h))return norm(g,h)}
    for(const h of gotowe()){const m=(war(h.stoi,c(h))||{})[id];if(m&&pora(m[3]?.h))return norm(m,h)}return null}
  const wola=id=>{const h=ma(id);return h?h.wola:null},potem=id=>{const l=gotowe().map(h=>war(h.potem,c(h))?.[id]).filter(Boolean);return l.length?l[S().dz%l.length]:null};

  /* dokąd mieszkaniec patrzy, kiedy tak chce scena questa; null: sam wybiera */
  function patrzy(id){for(const h of aktywne()){const z=stan(h.id),et=h.et[z.e];if(!et?.sc)continue;const p=scena(h,z.e,et).patrz?.(id);if(p)return p}return null}
  /* ---------- sceny z własnymi zasadami ---------- */
  const klatki=new Set(),lapki=new Set(),pamiec=new Map(),E={G,c,stan,etap,dalej,zmien,rozkaz,rozmowa,uloz,parsuj,moja,pora,wynik,wybierzSlowo,otwarte:()=>G.otwarte(),war,koniec:()=>{trwa=null},trwa:()=>trwa,klatka:f=>klatki.add(f),lapy:f=>lapki.add(f),odswiez:()=>odswiez(),trwam:h=>{trwa={id:h.id,e:stan(h.id)?.e??0}}};
  function scena(h,e,et){const k=h.id+e;let s=pamiec.get(k);if(!s)pamiec.set(k,s=SCENY[et.sc](E,h,e,et));return s}

  /* ---------- rzeczy do kliknięcia ---------- */
  function oferty(daje,patrzy,of,wn){
    for(const q of rzN){const {h,e,et,r,nr:i,g}=q;if((r.wn||r.dom||null)!==(wn||null))continue;const s=patrzy(g.x,g.y+(r.wys??.15),g.z,3.1,.55,[.25,.35,r.R||.5]);if(!s)continue;daje(s*1.02,()=>of(r.es,r.pl,moze(h,et)?r.czyn:`Vuelve después de las ${poraT(et.h)}`,()=>{if(!moze(h,et))return kartka(`Todavía no es la hora. Vuelve después de las ${poraT(et.h)}.`);if(r.dz)DZ[r.dz]();else DZ.wez();G.poznaj(r.es,r.pl,null,true);const n=war(r.n,c(h));if(r.zly)return G.wizja(n[0],n[1],4200);if(Array.isArray(n[0])||n[0]===null)return rozmowa(h,e,n,null,k=>dalej(h,e,k,i));G.wizja(n[0],n[1],4600);dalej(h,e,{},i)}))}
    for(const h of aktywne()){const z=stan(h.id),et=h.et[z.e];if(et.sc&&moze(h,et))scena(h,z.e,et).oferty?.(daje,patrzy,of,wn)}}
  /* zdjęcie jako dowód */
  function foto(widac,osoby,c0,kam){for(const h of aktywne()){const z=stan(h.id),et=h.et[z.e];if(et.sc&&moze(h,et)){const f=scena(h,z.e,et).foto;if(f&&f({ja,kam,npc,c:c0,widac,osoby}))return true;continue}if(!et.foto&&!et.fotoOsob)continue;const [x,q,r]=et.przy;if(Math.hypot(ja.x-x,ja.z-q)>r||!moze(h,et))continue;const o=et.fotoOsob&&osoby.filter(i=>!et.kogo||et.kogo.includes(i));if(et.foto?et.foto.every(widac):o.length>=et.fotoOsob){dalej(h,z.e);return true}setTimeout(()=>kartka(et.foto?'En esta foto no se ve bien lo importante.':`En la foto hay ${o.length}. Tienen que salir ${et.fotoOsob} como mínimo.`),400)}return false}

  /* ---------- czekanie ---------- */
  function czekaj(h){const g=Array.isArray(h)?h[0]:h;G.zrob('czekaj',{g});if(razem().length>1)kartka('Falta la respuesta de la otra persona.')}

  /* ---------- co chwilę ---------- */
  let od=0,odSceny=0,mowaOd=0,czekam='',pytN=0,pytT=0;const naMiejscu=(id,m)=>{const q=npc[id];return!q||q.siadQ||Math.hypot(q.x-m[0],q.z-m[1])<1.6||q.brak};
  function pytania(){ // ktoś proponuje decyzję albo czekanie
    if(G.otwarte()||razem().length<2)return;const s=S(),pyt=(g,es,pl,co,d)=>{/* zamknięte bez odpowiedzi pytanie wraca po chwili */if(!g||g.tak.includes(nr())||pytN===g.n&&performance.now()-pytT<25000)return false;pytN=g.n;pytT=performance.now();mow(null,es,pl,[{es:'Estoy de acuerdo.',pl:'Zgadzam się.',f:()=>G.zrob(co,d)},{es:'Espera, vamos a hablarlo.',pl:'Naradźmy się.',f:()=>G.zrob(co,{...d,nie:1})}]);return true};
    if(pyt(s.czek,`¿Esperamos hasta las ${s.czek?poraT([s.czek.g]):''}?`,s.czek&&`${G.imie(s.czek.kto)}: czekamy razem do ${poraT([s.czek.g])}?`,'czekaj',{g:s.czek?.g}))return;
    for(const h of aktywne()){const z=stan(h.id),g=z.gl;if(pyt(g,g&&`«${g.es}»\n${g.pyt?.[0]?`La pregunta era: «${g.pyt[0]}» `:''}Es la idea de ${G.imie(g.kto)}. ¿Qué dices tú?`,g&&`${g.pyt?.[1]?`Pytanie: „${g.pyt[1]}” `:''}Propozycja: „${g.pl}”`,'qgl',{id:h.id,e:z.e}))return}}
  function tyk(dt){lecz(dt);for(const f of klatki)f(dt);if((od+=dt)<.2)return;const d=od;od=0;odSceny-=d;mowaOd-=d;if(!G.otwarte()&&kolejka.length&&!ja.ap)kolejka.shift()();pytania();
    // siadanie i wstawanie od stołu
    for(const id in npc){const q=npc[id];if(!q||q.pasie)continue;const m=q.siadQ||q.dokad||!q.tr?cel(id):null;if(m?.s&&!q.siadQ&&!q.cel&&Math.hypot(q.x-m.x,q.z-m.z)<2.4)G.usiadz(id,m);else if(q.siadQ&&!(m?.s&&Math.hypot(m.x-q.siadQ.x,m.z-q.siadQ.z)<.1))G.wstan(id)}
    for(const h of aktywne()){const z=stan(h.id),et=h.et[z.e],cc=c(h);h.tykA?.(E,cc,d);if(et.sc)scena(h,z.e,et).tyk?.(d);
      if(et.scena&&moze(h,et)&&odSceny<=0&&!G.otwarte()&&!ja.ap&&!ja.jask&&!ja.stol&&!z.gl){const [x,q,r]=war(et.scena,cc);if(Math.hypot(ja.x-x,ja.z-q)>r||Math.abs(ja.y-W.grunt(x,q,W.ziemia(x,q)+3))>2.5)continue;const brak=Object.entries(war(et.npc,cc)||{}).filter(([i,m])=>!naMiejscu(i,m));if(brak.length){if(czekam!==h.id+z.e){czekam=h.id+z.e;kartka('Ya casi empieza. Falta gente por llegar.')}continue}
        odSceny=9;ja.vx=ja.vz=0;const l=war(et.r,cc);if(et.uloz)uloz(h,z.e,et,k=>dalej(h,z.e,k));else rozmowa(h,z.e,l,l[0]?.[0],k=>dalej(h,z.e,k))}
      const pr=war(et.prow,cc);if(pr&&et.do&&z.kto===nr()){const q=npc[pr],[x,b,r]=et.do,o=Math.hypot(ja.x-q.x,ja.z-q.z);if(Math.hypot(q.x-x,q.z-b)<r&&o<9)dalej(h,z.e);else if(mowaOd<=0&&!G.otwarte()&&o<9&&q.ide>.4&&et.mowi){q.nrM=(q.nrM||0);const m=et.mowi[q.nrM%et.mowi.length];if(q.nrM<et.mowi.length)G.rzuca(pr,...m);q.nrM++;mowaOd=12}}}
    for(const h of gotowe())h.zyje?.(E,c(h),d)}

  /* ---------- do notesu i na mapę ---------- */
  function miejsce(h){const et=etap(h),cc=c(h);if(et.sc){const m=scena(h,stan(h.id).e,et).miejsce?.();if(m)return m}if(et.oddaj||et.tajne)return null;if(et.scena)return war(et.scena,cc);if(et.przy)return et.przy;if(et.do)return et.do;if(et.rz){const q=rzN.find(q=>q.h===h);return q?[q.g.x,q.g.z]:null}const k=war(et.kto,cc);if(k&&npc[k]){const m=(war(et.npc,cc)||{})[k];return m||[npc[k].x,npc[k].z]}return null}
  function strona(k){ // kartka „Zadania”
    const l=aktywne(),d=dostepne().filter(h=>!l.includes(h)),g=gotowe();if(l.length||d.length||g.length)k.append(el('h2','','Los asuntos del pueblo'));
    for(const h of l){const z=stan(h.id),et=h.et[z.e],n=potrzeba(h,et);const cl=cel2(h),d2=el('div');d2.append(esT(h.t[0]),...G.zdanie(cl[0]+(n>1&&!et.jeden?` (${z.cz.length} de ${n})`:''),cl[1],''));k.append(d2);if(z.gl)k.append(el('p','','Esta decisión espera el sí de todos.'));if(cl[1]){const r=el('div','rzad');r.append(G.znaczenie(d2));k.append(r)}if(et.h&&!moze(h,et)&&S().szyb==null){const r=el('div','rzad');r.append(gzik(`Esperar hasta las ${poraT(et.h)}`,()=>{G.zamknij();czekaj(et.h)}));k.append(r)}}
    if(d.length){k.append(el('h3','','Alguien quiere hablar contigo'));const u=el('ul','lista');for(const h of d){const li=el('li');li.append(el('span','','○'),esB(G.LUDZIE[h.kto].i),el('span','',h.wola[0]));u.append(li)}k.append(u)}
    if(g.length){k.append(el('h3','','Terminado'));const u=el('ul','lista');for(const h of g){const li=el('li','zrob');li.append(el('span','','✓'),el('span','',`${h.t[0]}. ${konc(h)[0][0]}`));u.append(li)}k.append(u)}}
  const nocna=t=>{const [a,b]=t.split(':').map(Number);return(a<12?a+24:a)*60+b},zeznania=()=>gotowe().map(h=>({id:h.id,...zezn(h)})).filter(t=>t.h).sort((a,b)=>nocna(a.h)-nocna(b.h)),szczegoly=()=>gotowe().map(h=>({id:h.id,...war(h.karta,c(h))})).filter(k=>k.es);
  function os(k){const l=zeznania();if(!l.length)return;k.append(el('h2','','Aquella noche, hora a hora'));const c2=el('div');for(const t of l){const d=el('div','trop');d.append(...G.zdanie(`${t.h}  ${t.kto}: ${t.es}`,t.pl,'es'));c2.append(d)}const r=el('div','rzad');r.append(G.znaczenie(c2));k.append(c2,r)}
  moje.url=P.fotoEsc||null;
  return{lapy(dt){for(const f of lapki)f(dt)},regula,wiesc,opcje,slysz,plotka,odswiez,oferty,foto,patrzy,tyk,cel,wola,potem,strona,os,scal,zgoda,czekaj,zeznania,szczegoly,miejsca:()=>aktywne().map(h=>({h,m:miejsce(h),nr:NR[h.id]})).filter(q=>q.m),stan,etap,aktywne,gotowe,dostepne,parsuj,Q,rzN:()=>rzN,trwa:()=>trwa,E,scena,stoja,
    wyszla(){zgoda();G.rozglos()}}
}
