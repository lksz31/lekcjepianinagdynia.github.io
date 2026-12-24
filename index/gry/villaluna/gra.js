/* Villaluna, rozdział 1. Świat wspólny (S) liczy gospodarz pokoju; słowa, plecak i monety (P) każdy ma swoje. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import * as J from './jaskinia.js';
import {RZECZY,PLONY,NARZEDZIA,RYBY,BUDOWA,LUDZIE,ZACZEPKI,DARY,OBIAD} from './dane.js';import {stworzZycie} from './zycie.js';
import {stworzSiec,MAKS} from './siec.js';
import {stworzRece} from './rece.js';
import {Karta} from './papier.js';
import {malarz} from './malarstwo.js';
import {stworzKieszen} from './kieszen.js';
import {biezace} from './slowa.js';
import {stolik,POZ} from './litery.js';
import {stworzLitery,zasadyStolu,odszedl} from './partia.js';
import {stworzStol} from './stol.js';
import {postac3d,GRACZE} from './postacie3d.js';
import {EffectComposer} from './vendor/postprocessing/EffectComposer.js';
import {RenderPass} from './vendor/postprocessing/RenderPass.js';
import {UnrealBloomPass} from './vendor/postprocessing/UnrealBloomPass.js';
const {THREE,V,dotyk,spokojnie,kl,gl,mix,scena,kam,rend,czas,slonceU,slonceK,mat,macierz,w,daj,grupa}=X;
const $=id=>document.getElementById(id),el=(t,k,x)=>{const e=document.createElement(t);if(k)e.className=k;if(x!=null)e.textContent=x;return e},losuj=n=>Math.random()*n|0,tasuj=a=>{for(let i=a.length-1;i>0;i--){const j=losuj(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const esT=(t,k='es')=>{const e=el('p',k,t);e.lang='es';return e},F=window.FABULA,esB=t=>{const e=el('b','',t);e.lang='es';return e};
const trwale=(k,v)=>{const n='memoes-villa-'+k;try{if(v===undefined)return JSON.parse(localStorage.getItem(n))??undefined;localStorage.setItem(n,JSON.stringify(v))}catch{}};
const PLSL={};for(const l of Object.values(window.SLOWKA))for(const s of l)PLSL[s[0]]=s[1];const HASLA=F.slowa.map(s=>({...s,pl:s.pl||PLSL[s.es]||s.es,id:s.es.split(' ').at(-1)}));

/* ---------- stan ---------- */
const P=Object.assign({v:1,imie:'',zw:'C',kto:String(Math.random()).slice(2)+Date.now(),slowa:{},monety:15,plecak:{},nasiona:{},narz:['mano'],meble:{},intro:0,gadane:{},woda:0,ile:0},trwale('p')||{});
const foty=trwale('foty')||{};let zapisOd=0;const zapisz=()=>{clearTimeout(zapisOd);zapisOd=setTimeout(()=>{P.poz=ja.jask?null:[ja.x,ja.z,ja.k];trwale('p',P)},400)};
const nowyS=()=>({v:1,dz:1,h:14,osoby:[{kto:P.kto,imie:P.imie,zw:P.zw}],domy:Array.from({length:MAKS},()=>({etap:0,meble:[]})),pole:{},ciete:{},jask:{p:1,wyb:[]},zebr:{},fab:{gotowe:[],mow:{},rozm:0,wn:0,odp:{},wybor:{},final:''}});
let S=Object.assign(trwale('s')||nowyS(),{lit:{}}),nr=0,gram=false,wspolny=trwale('pokoj')||'';
const ja={x:0,z:0,y:0,k:0,g:-.05,vx:0,vz:0,krok:0,siedzi:false,jask:false,narz:'mano',nasiono:'',mebel:'',ap:false,zoom:0,oczy:1.45};
const gosc=()=>Siec.rola()==='gosc',obecni=()=>gosc()?(S.tu||[0,nr]):[0,...Siec.online()].sort(),para=()=>{const o=obecni().slice(0,2);return o.length?o:[nr]};
const zna=es=>es in P.slowa,ile=i=>P.plecak[i]||0,imie=i=>(S.osoby[i]||{}).imie||'Gość';

/* ---------- dźwięk: słyszy go tylko osoba, która coś robi ---------- */
let szumB=null;
function ton(l,d=.12,g=.12,t='sine',po=.07){const c=window.Glosnia.ctx();if(!c||c.state!=='running')return;l.forEach((h,i)=>{const o=c.createOscillator(),v=c.createGain(),s=c.currentTime+i*po;o.type=t;o.frequency.value=h;v.gain.setValueAtTime(0,s);v.gain.linearRampToValueAtTime(g,s+.012);v.gain.exponentialRampToValueAtTime(.0004,s+d+.1);o.connect(v).connect(c.destination);o.start(s);o.stop(s+d+.15)})}
function szur(f,d=.12,g=.2,q=1){const c=window.Glosnia.ctx();if(!c||c.state!=='running')return;if(!szumB){szumB=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const a=szumB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=c.createBufferSource(),b=c.createBiquadFilter(),v=c.createGain();s.buffer=szumB;b.type='bandpass';b.frequency.value=f;b.Q.value=q;v.gain.setValueAtTime(g,c.currentTime);v.gain.exponentialRampToValueAtTime(.0005,c.currentTime+d);s.connect(b).connect(v).connect(c.destination);s.start(0,Math.random());s.stop(c.currentTime+d+.02)}
const DZ={migawka(){szur(3200,.05,.3);setTimeout(()=>szur(1800,.07,.25),70);setTimeout(()=>szur(700,.5,.06,3),200)},slowo(){ton([523,659,784],.35,.10,'triangle',.09)},wez(){ton([660,880],.14,.08,'triangle')},nie(){ton([220,196],.18,.08,'triangle',.12)},rab(){szur(900,.09,.4,2);ton([140],.08,.2,'triangle')},kilof(){szur(2600,.06,.3,4);ton([1250],.07,.05,'triangle')},ziemia(){szur(420,.16,.35)},plusk(){szur(1100,.35,.22,.7)},moneta(){ton([1320,1760],.12,.06,'triangle',.06)},krok(t){szur(t==='most'?300:t==='wnetrze'?520:760,.055,.055,.8)},buduj(){for(let i=0;i<4;i++)setTimeout(()=>{szur(1300,.05,.3,3);ton([310],.05,.12,'triangle')},i*190)},wielkie(){ton([392,523,659,784,1047],.6,.09,'triangle',.12)},dzyn(){const c=window.Glosnia.ctx();if(c)for(const [k,g,d] of [[1760,.10,1.3],[3522,.05,.9],[4710,.02,.5]])ton([k],d,g)},dzwon(){const c=window.Glosnia.ctx();if(c)for(const [k,g,d] of [[196,.22,4],[392.5,.1,3],[470,.08,2.4],[587,.05,2],[1046,.03,1]])ton([k],d,g)}};
let tla=null;function tlo(){ // szum morza i rzeki, świerszcze, ptaki
  const c=window.Glosnia.ctx();if(!c||c.state!=='running'||!szumB)return;if(!tla){const s=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain();s.buffer=szumB;s.loop=true;f.type='lowpass';f.frequency.value=520;v.gain.value=0;s.connect(f).connect(v).connect(c.destination);s.start();tla={v,f}}
  const m=ja.jask||document.hidden?0:Math.max(gl(75,4,ja.y-X.MORZE+Math.max(0,ja.z+40)*.6)*.055,gl(26,5,Math.hypot(ja.x-X.srodekKan(ja.z),ja.y-X.lustroRzeki(ja.z)))*.05);tla.v.gain.setTargetAtTime(m*(.75+.25*Math.sin(czas.value*.7)),c.currentTime,.4);
  if(ja.jask||document.hidden||wewn())return;if(S.h>20.5||S.h<5){if(Math.random()<.5)ton([4300,4300,4300],.03,.006,'sine',.055)}else if(Math.random()<.22){const b=2200+Math.random()*1500;ton([b,b*1.2,b*.95,b*1.3].slice(0,2+losuj(3)),.05,.010,'sine',.085)}
}
setInterval(tlo,700);
const Muzyka=window.stworzMuzyke({trwale:(k,v)=>trwale(k,v),gram:()=>gram,styl:()=>ja.jask?'kopalnia':S.h>20.5||S.h<5.5?'noc':'swiat',napiecie:()=>0});
for(const z of ['pointerdown','keydown'])addEventListener(z,()=>window.Glosnia.obudz(),{passive:true});

/* ---------- karteczki, metki, wizja ---------- */
function kartka(pl,es,ms=3800){if(!pl&&!es)return;const li=el('li'),os=$('karteczki').lastChild;if(os&&os.dataset.t===(es||'')+pl)return;li.dataset.t=(es||'')+pl;if(es)li.append(esB(es),' · ');li.append(pl);$('karteczki').append(li);while($('karteczki').children.length>4)$('karteczki').firstChild.remove();setTimeout(()=>li.remove(),ms)}
let wizOd=0;function wizja(es,pl,ms=6500){const d=el('div');d.append(esT(es),el('p','pl',pl));$('wizja').replaceChildren(d);$('wizja').hidden=false;clearTimeout(wizOd);wizOd=setTimeout(()=>$('wizja').hidden=true,ms)}
function dostan(rz,cicho){for(const k in rz){const n=rz[k];if(k==='monety'){P.monety+=n;DZ.moneta();kartka(`+${n} monet`)}else if(k==='meble'){P.meble[n]=(P.meble[n]||0)+1}else{P.plecak[k]=ile(k)+n;const [es,pl,e]=RZECZY[k];kartka(`${e} ${pl} ×${n}`,es);if(!zna(es))poznaj(es,pl,null,true)}}if(!cicho)DZ.wez();zapisz();pas()}
function poznaj(es,pl,mini,cicho){const nowe=!zna(es);P.slowa[es]=pl;if(mini&&!foty[es]&&Object.keys(foty).length<220){foty[es]=mini;trwale('foty',foty)}if(nowe){P.ile++;if(!cicho){DZ.slowo();if(mini)P.pocz=(P.pocz||0)+1}}zapisz();return nowe}
const zdjecia=new Set(P.zdj||[]); // ostatnio sfotografowane

/* ---------- arkusze ---------- */
/* to, co po polsku jest zwykłym przyciskiem, też ma hiszpańskie hasło, więc da się je powiedzieć */
const GES={'Buduj':'construir','Później':'más tarde','Nie teraz':'ahora no','Podpowiedź':'una pista','Odejdź od lady':'adiós','Zamknij katalog':'adiós','Schowaj zdjęcie':'guardar','Wracam do wsi':'volver al pueblo','Zaproś drugą osobę':'invitar'},
OES={'Dalej':'Sigue, por favor.','Dobrze':'Muy bien.','Zapisuję to w notesie':'Lo apunto.','Jeszcze się naradzimy':'Vamos a pensarlo.','Może później':'Quizás más tarde.','Znam to słowo!':'¡Sé la palabra!','Pójdę popatrzeć':'Voy a mirar.','Zajrzę na szyld':'Voy a mirar el letrero.','Opowiem to drugiej osobie':'Voy a contarlo.','Odejdź od szyldu':'Me voy.','Zostaw literę':'La dejo aquí.','Zetrzyj ją rękawem':'La borro.'};
const otwarte=()=>!$('arkusz').hidden||!$('notes').hidden||!$('polaroid').hidden||!$('mowa').hidden||!$('litery').hidden;
function zamknij(){litery.odloz();przestan();for(const i of ['arkusz','notes','polaroid','mowa'])$(i).hidden=true;pas()}
function arkusz(e){klaw.clear();$('mowa').hidden=true;$('arkusz').replaceChildren(e);$('arkusz').hidden=false;const f=e.querySelector('input,.wazny,button');if(f&&!dotyk)f.focus({preventScroll:true});if(!e.querySelector('input'))sluchaj((t,k)=>wybrane(t,k,e))}
const gzik=(t,f,k='',es=GES[t])=>{const b=el('button','gzik '+k,es?null:t);if(es){b.append(esB(es),' '+t);b.dataset.es=es}b.type='button';b.onclick=f;return b};
/* powiedz albo napisz słowo */
const Mowa=window.stworzMowe({$,el,losuj,tasuj,stan:()=>null,ja:()=>0}),SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rozp=null,sluchacz=null,cisza=0;
/* rozpoznawanie mowy lubi zapisywać liczby cyframi */
const CYFRY='cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte'.split(' ');
const slowaZ=t=>t.toLowerCase().replace(/\b\d{1,2}\b/g,n=>CYFRY[+n]||n).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9ñ ]+/g,' ').trim().split(/\s+/).filter(Boolean);
function przestan(){sluchacz=null;wylaczMik()}
function wylaczMik(){const r=rozp;rozp=null;if(r){r.onresult=r.onerror=r.onend=null;try{r.abort()}catch{}Glos.odzyskaj()}}
const napiszS=t=>{const p=document.querySelector('section:not([hidden]) .slysze');if(p&&p.textContent!==t)p.textContent=t};
/* słucha, dopóki kartka jest w łapach; f(teksty, koniec zdania) → true, gdy odpowiedź padła */
function sluchaj(f){przestan();sluchacz=f;cisza=0;wlaczMik()}
function wlaczMik(){if(!SR||P.bezGlosu||!sluchacz||rozp)return;Glos.oddaj();const r=rozp=new SR();r.lang='es-ES';r.interimResults=true;r.maxAlternatives=5;r.continuous=false;napiszS('🎤 Słucham…');
  r.onresult=e=>{cisza=0;const w=e.results[e.results.length-1],t=[...w].map(x=>x.transcript.trim()).filter(Boolean);if(!t.length)return;napiszS(`🎤 „${t[0]}”`);const f=sluchacz;if(f&&f(t,w.isFinal)&&sluchacz===f)przestan()};
  r.onerror=e=>{if(rozp!==r)return;if(e.error==='not-allowed'||e.error==='service-not-allowed'||e.error==='audio-capture'){P.bezGlosu=1;zapisz();wylaczMik();napiszS('Mikrofon jest zablokowany. Wybierz odpowiedź ręką albo zezwól na mikrofon i włącz głos w notesie.')}};
  r.onend=()=>{if(rozp!==r)return;rozp=null;Glos.odzyskaj();if(!sluchacz)return;if(++cisza<(dotyk?2:8))setTimeout(()=>{if(sluchacz&&!rozp)wlaczMik()},250);else napiszS('🎤 Dotknij tutaj i mów')};
  try{r.start()}catch{rozp=null;napiszS('🎤 Dotknij tutaj i mów')}}
const mikrofon=()=>{const b=el('button','slysze',SR&&!P.bezGlosu?'🎤 Powiedz to na głos':'Wybierz ręką');b.type='button';b.setAttribute('role','status');b.onclick=()=>{if(!SR)return;P.bezGlosu=0;cisza=0;wylaczMik();wlaczMik()};return b};
/* która z kartkowych odpowiedzi została wypowiedziana */
/* wspólny ciąg słów w tej samej kolejności: odróżnia „fue él” od „no fue él” i „A przed B” od „B przed A” */
const wKolejnosci=(a,b)=>{let p=new Array(b.length+1).fill(0);for(const x of a){const n=[0];for(let j=0;j<b.length;j++)n.push(x===b[j]?p[j]+1:Math.max(p[j+1],n[j]));p=n}return p[b.length]/Math.max(a.length,b.length,1)};
function ocenOdp(t,odp){return odp.map((es,i)=>{const w0=slowaZ(es);let q=0,r=0;for(const x of t){const s=slowaZ(x),m=new Set(s);let n=w0.filter(a=>m.has(a)).length/w0.length;if(w0.length<4&&Mowa.pasuje(x,es,'es'))n=1;const k=wKolejnosci(w0,s);if(n>q||n===q&&k>r){q=n;r=k}}return{i,q,r}}).sort((a,b)=>b.q-a.q||b.r-a.r)}
function wybrane(t,koniec,el0){const b=[...el0.querySelectorAll('[data-es]')].filter(b=>!b.disabled),[n,d]=ocenOdp(t,b.map(x=>x.dataset.es));if(!n||!(n.q>=.99||koniec&&n.q>=.6))return false;
  // druga odpowiedź jest prawie tak samo dobra: poczekaj do końca zdania, a przy prawdziwym remisie nie zgaduj
  if(d&&d.q>=.6&&!koniec)return false;if(d&&d.q===n.q&&n.r-d.r<.02)return false;b[n.i].click();return true}
/* powiedz albo napisz słowo */
function zapytaj({es,pl,tytul},gotowe){
  const d=el('div','deska'),st=mikrofon();let podp=0;const lit=el('p','litery',''),f=el('form'),i=el('input');i.lang='es';i.autocomplete='off';i.autocapitalize='off';i.spellcheck=false;i.maxLength=60;i.setAttribute('aria-label','Słowo po hiszpańsku');i.placeholder='albo napisz';
  const ocen=(t,koniec)=>{if(t.some(x=>Mowa.pasuje(x,es,'es'))){przestan();$('arkusz').hidden=true;poznaj(es,pl==='…'?PLSL[es]||es:pl,null,true);DZ.slowo();kartka(pl==='…'?'':pl,es);setTimeout(gotowe,30);return true}if(koniec){napiszS(`„${t[0]}”? To jeszcze nie to.`);DZ.nie()}return false};
  const bs=gzik('Sprawdź',()=>{}, 'wazny');bs.type='submit';f.append(i,bs);f.onsubmit=e=>{e.preventDefault();if(i.value.trim())ocen([i.value.trim()],true)};
  const pod=gzik('Podpowiedź',()=>{podp++;lit.textContent=[...es].map((c,j)=>c===' '?'  ':podp>=3||(es.includes(' ')?j<es.indexOf(' ')||j-es.indexOf(' ')-1<podp:j<podp)?c:'_').join('')});
  d.append(el('h2','maly',tytul||'Jak to jest po hiszpańsku?'),el('p','slowo',pl),lit,st,f);const r=el('div','rzad');r.append(pod,gzik('Nie teraz',()=>{przestan();$('arkusz').hidden=true}));d.append(r);arkusz(d);sluchaj((t,k)=>ocen(t,k)||wybrane(t,k,r));
}
const kilka=(l,tytul,f)=>{const [a,...r]=l;zapytaj({es:a[0],pl:a[1],tytul:tytul+(r.length?` (jeszcze ${r.length})`:'')},()=>r.length?kilka(r,tytul,f):f())};
/* rozmowa: kwestia po hiszpańsku, pod nią po polsku */
function mow(kto,es,pl,odp){
  const l=LUDZIE[kto],h=el('h2','maly',l?`${l.i}, ${l.pl}`:'');h.id='mKto';const ul=el('ul','odp'),k=el('div','kwestia');(odp||[{pl:'Dalej',f:()=>{}}]).forEach(o=>{const b=el('button');b.type='button';const e=o.es||OES[o.pl]||'Vale.';b.dataset.es=e;b.append(esB(e),el('span','',o.pl));b.onclick=()=>{przestan();$('mowa').hidden=true;DZ.wez();o.f&&o.f()};const li=el('li');li.append(b);ul.append(li)});
  klaw.clear();if(l)k.append(h);k.append(esT(es),el('p','pl',pl));const od=el('div','odpowiedzi');if(!l)od.append(...k.children);const r=el('div','rzad');r.append(mikrofon());od.append(ul,r);$('mowa').replaceChildren(k,od);k.hidden=!l;$('mowa').hidden=false;if(!dotyk)ul.querySelector('button').focus({preventScroll:true});ja.patrzNa=npc[kto]||null;ja.rozmowca=kto;if(npc[kto])npc[kto].mowi=2;sluchaj((t,k)=>wybrane(t,k,ul));
}
const seria=(kto,l,f)=>{const [a,...r]=l;mow(kto,a[0],a[1],[{pl:r.length?'Dalej':'Dobrze',f:()=>r.length?seria(kto,r,f):f&&f()}])};

/* ---------- sieć ---------- */
const Siec=stworzSiec({stan:t=>{$('stan').textContent=t;if(gram&&t)kartka(t)},wizytowka:()=>({kto:P.kto,imie:P.imie,zw:P.zw}),tyk:()=>Glos.tyk(),dzwonek:c=>Glos.dzwonek(c),
  miejsce(d,jest){const kto=String(d.kto||'').slice(0,40);let i=S.osoby.findIndex((o,i)=>i&&o&&o.kto===kto);if(i<1){for(i=1;i<MAKS&&S.osoby[i];i++);if(i>=MAKS)i=S.osoby.findIndex((o,j)=>j&&!jest(j)&&!S.domy[j].etap)}if(i<1)return -1;S.osoby[i]={kto,imie:String(d.imie||'').slice(0,14)||'Gość',zw:GRACZE.includes(d.zw)?d.zw:'G'};return i},
  doszla(i){kartka(`${imie(i)} dołącza do gry`);rozglos()},odeszla(i){usunOsobe(i);if(!gosc()){odszedl(S,i);rozglos()}else kartka('Łącze się przerwało. Łączę jeszcze raz…');glosPrzycisk()},
  odbierz(d,od){
    if(d.t==='poz')return ruchOsoby(od,d);
    if(!gosc()){if(d.t==='zrob')wykonaj(od,d.co,d.d||{});else if(d.t==='glos')Glos.przyjmij(od,d.id);return}
    if(d.t==='stan'){S=d.S;nr=d.ja;if(!gram)wejdzDoGry();zastosuj()}else if(d.t==='czas'){S.h=d.h}else if(d.t==='dar')dostan(d.r);else if(d.t==='info')info(d);else if(d.t==='glosy')Glos.lista(d.l);
    else if(d.t==='pelny')$('stan').textContent='W tym domu nie ma już wolnego miejsca.';else if(d.t==='przejete'){Siec.stop();kartka('Gra jest otwarta w innej karcie.',null,9000)}else if(d.t==='koniec')kartka('Osoba, która założyła pokój, wyszła. Czekam na jej powrót…',null,8000);
  }});
const Glos=window.stworzGlos({$,el,ja:()=>nr,host:()=>!gosc(),online:()=>!!Siec.rola()&&gram,peer:()=>Siec.peer(),jestGracz:i=>Siec.jest(i),wyslij:d=>Siec.wyslij(d),zmiana:()=>glosPrzycisk()});
let glosK='';function glosPrzycisk(){const wl=Glos.wlaczony(),cz=!wl&&obecni().find(i=>i!==nr&&Glos.stan(i)),k=[wl,cz,Glos.blad()].join();if(k===glosK)return;const by=glosK;glosK=k;if(!gram)return;if(Glos.blad())kartka(Glos.blad());else if(wl&&!by.startsWith('true'))kartka('Rozmowa głosowa włączona');else if(cz!==undefined)kartka(`${imie(cz)} chce rozmawiać. ${dotyk?'Włącz rozmowę w notesie, na stronie Pokój.':'Naciśnij V.'}`,null,8000)}
function rozglos(){if(gosc())return;S.tu=[0,...Siec.online()].sort();trwale('s',S);for(const i of Siec.online())Siec.wyslijDo(i,{t:'stan',S,ja:i});zastosuj()}
const zrob=(co,d={})=>gosc()?Siec.wyslij({t:'zrob',co,d}):wykonaj(0,co,d);
const dar=(kto,r)=>kto===0?dostan(r):Siec.wyslijDo(kto,{t:'dar',r}),powiedz=(kto,d)=>{if(kto==='*'){Siec.wyslij({t:'info',...d});info(d)}else if(kto===0)info(d);else Siec.wyslijDo(kto,{t:'info',...d})};
function info(d){if(d.k)kartka(d.k);if(d.mow)mow(d.mow,d.es,d.pl);if(d.wiz!==undefined){const s=HASLA[d.wiz];poznaj(s.es,s.pl,null,true);DZ.wielkie();wizja(s.wsp[0],s.wsp[1]);setTimeout(()=>kartka('Nowy trop w notesie: śledztwo'),6600)}if(d.final){DZ.dzwon();setTimeout(finalKarta,1200)}if(d.sjesta)wizja('¡Qué buena siesta!','Jest piąta po południu',2600);if(d.ranek){wizja('Buenos días',`Dzień ${S.dz}`,2600)}}

/* ---------- reguły: liczy je tylko gospodarz ---------- */
const POLA=48,srPola=i=>[-42+(i%8-3.5)*2,64+((i/8|0)-2.5)*2.3];
function wykonaj(kto,co,d){
  const p=S.pole[d.i],f=S.fab;
  if(co==='lit'){zasadyStolu(S,kto,d,imie,obecni())}
  else if(co==='tnij'){if(W.DRZEWA[d.id]&&!S.ciete[d.id]){S.ciete[d.id]=S.dz;dar(kto,{madera:2+losuj(3)})}}
  else if(co==='spulchnij'){if(d.i>=0&&d.i<POLA&&!p)S.pole[d.i]={r:'',et:0,w:0,t:0}}
  else if(co==='siej'){if(p&&!p.r&&PLONY[d.r]){p.r=d.r;p.et=0;p.t=0}else return dar(kto,{}),powiedz(kto,{k:'Tu już coś rośnie.'})}
  else if(co==='podlej'){if(p)p.w=1}
  else if(co==='zbierz'){if(p&&p.r&&p.et>=3){const r=p.r;S.pole[d.i]={r:'',et:0,w:0,t:0};dar(kto,{[r]:2+losuj(2)})}}
  else if(co==='zryw'){const k=d.co+d.n;if(S.zebr[k]!==S.dz&&RZECZY[d.co]){S.zebr[k]=S.dz;dar(kto,{[d.co]:d.co==='naranja'?2:1})}else powiedz(kto,{k:'Tu dziś już nic nie ma. Wróć jutro.'})}
  else if(co==='kop'){const l=J.plan(S.jask.p,S.dz);if(d.p!==S.jask.p||S.jask.wyb.includes(d.i))return;if(d.i===l.skrzynia){S.jask.wyb.push(d.i);dar(kto,{monety:20+S.jask.p*6+losuj(12),reliquia:1})}else if(l.skaly[d.i]){S.jask.wyb.push(d.i);dar(kto,{[l.skaly[d.i]]:l.skaly[d.i]==='piedra'?2:1})}}
  else if(co==='pietro'){S.jask={p:kl(d.p|0,1,9),wyb:[]}}
  else if(co==='etap'){const m=S.domy[d.nr];if(m&&m.etap<8&&d.e===m.etap){m.etap++;powiedz('*',{k:`${imie(d.nr)}: w domu stoi już ${W.CZESCI[m.etap-1][1]}`})}}
  else if(co==='mebel'){const m=S.domy[d.nr];if(m&&W.MEBLE[d.n]&&m.meble.length<40&&isFinite(d.x+d.z+d.k))m.meble.push({id:Date.now()%1e9+losuj(99),n:d.n,x:+d.x,z:+d.z,k:+d.k})}
  else if(co==='zabierz'){const m=S.domy[d.nr],i=m?m.meble.findIndex(q=>q.id===d.id):-1;if(i>=0){const n=m.meble.splice(i,1)[0].n;dar(kto,{meble:n})}}
  else if(co==='spij'){const p=poraSnu(S.h);if(!p)return powiedz(kto,{k:NIE_PORA});S.spi=[...new Set([...(S.spi||[]),kto])];const o=obecni();if(o.every(i=>S.spi.includes(i)))p==='noc'?ranek():poSjescie();else powiedz('*',{k:`${imie(kto)} już śpi. Połóżcie się wszyscy, a ${p==='noc'?'przyjdzie ranek':'minie sjesta'}.`})}
  else if(co==='slowo'){const s=HASLA[d.i];if(!s||f.gotowe.includes(d.i))return;const m=f.mow[d.i]=[...new Set([...(f.mow[d.i]||[]),kto])];if(para().every(i=>m.includes(i))){f.gotowe.push(d.i);delete f.mow[d.i];powiedz('*',{wiz:d.i})}else powiedz('*',{k:kto===0||kto===1?`${imie(kto)} zna już to słowo. Teraz druga osoba niech je powie przy szyldzie albo przy mieszkańcu.`:''})}
  else if(co==='rozm'){const q=F.rozmowa[f.rozm];if(!q||f.gotowe.length<5)return;if(q.dobra[0]===d.o&&q.dobra[1]===d.n){f.rozm++;powiedz('*',f.rozm>=F.rozmowa.length?{mow:'luz',es:F.poRozmowie[0],pl:F.poRozmowie[1]}:{k:'Maga Luz kiwa głową. Porozmawiajcie z nią dalej.'})}else powiedz(kto,{mow:'luz',es:F.nie[0],pl:F.nie[1]})}
  else if(co==='wniosek'){const q=F.wnioski[f.wn];if(!q||f.gotowe.length<10||f.rozm<F.rozmowa.length)return;f.odp[kto]=d.o;const o=para().map(i=>f.odp[i]);if(o.every(x=>x!==undefined)){if(o.every(x=>x===q.dobra)){f.wn++;powiedz('*',{k:f.wn>=F.wnioski.length?'Na pustej tablicy na rynku coś się pojawiło.':'Tak. To łączy się w całość.'})}else powiedz('*',{k:o.every(x=>x===o[0])?'Coś tu nie pasuje. Zajrzyjcie jeszcze raz do tropów.':'Macie różne odpowiedzi. Porozmawiajcie i wybierzcie jeszcze raz.'});f.odp={}}}
  else if(co==='wybor'){if(f.wn<F.wnioski.length||f.final)return;f.wybor[kto]=d.o?1:0;const o=para().map(i=>f.wybor[i]);if(o.every(x=>x!==undefined)){f.final=o.every(x=>x===o[0])?(o[0]?'zetrzyj':'zostaw'):'roznie';rozglos();return powiedz('*',{final:1})}else powiedz('*',{k:'Jedna osoba już wybrała. Druga też musi stanąć przed tablicą.'})}
  else return;
  rozglos();
}
function rosnij(dh){let z=false;for(const i in S.pole){const p=S.pole[i];if(p.r&&p.w&&p.et<3&&(p.t+=dh)>=5){p.et++;p.t=0;p.w=0;z=true}}return z}
/* spać można nocą (21–7) i w czasie sjesty (14–17) */
const poraSnu=h=>h>=21||h<7?'noc':h>=14&&h<17?'sjesta':'',NIE_PORA='To nie jest pora na sen. Sjesta trwa od 14:00 do 17:00, a noc zaczyna się o 21:00.';
const lozko=(of,dop='')=>{const p=poraSnu(S.h);return of('la cama','łóżko',(p==='noc'?'Śpij do rana':p?'Zrób sobie sjestę do 17:00':'Teraz nie pora na sen')+dop,()=>p?zrob('spij'):kartka(NIE_PORA,'No tengo sueño.',5200))};
function poSjescie(){S.spi=[];const dh=17-S.h;S.h=17;rosnij(dh);rozglos();powiedz('*',{sjesta:1})}
function ranek(){S.spi=[];const dh=(24-S.h+7)%24;S.dz++;S.h=7;rosnij(Math.max(5,dh));nowyDzien();rozglos();powiedz('*',{ranek:1})}
function nowyDzien(){S.jask={p:1,wyb:[]};for(const i in S.ciete)if(S.dz-S.ciete[i]>=2)delete S.ciete[i]}
let czasOd=0;function zegar(dt){const p0=poraSnu(S.h);S.h+=dt/50;if(S.spi&&S.spi.length&&poraSnu(S.h%24)!==p0)S.spi=[];if(gosc()){if(S.h>=24)S.h-=24;return}if(S.h>=24){S.h-=24;S.dz++;nowyDzien();rozglos()}czasOd+=dt;if(czasOd>4){const z=rosnij(czasOd/50);czasOd=0;Siec.wyslij({t:'czas',h:S.h});if(z)rozglos();else trwale('s',S)}}

/* ---------- świat według S ---------- */
const DZIALKI=[[15,42,.8,-Math.PI/2],[-15,38,.6,Math.PI/2],[-15,55,1,Math.PI/2],[16,60,1.2,-Math.PI/2]],KOLD=[[0xffffff,0x2f6a78],[0xffe9c4,0x9c4a33],[0xf4f6ff,0x4a6fa0],[0xffe0d0,0x6f8f5a]],domy=[],meb={},npc={},osoby={},pniaki={},grzadki={};
let szkoda=null,mapaJ=null;
const zasiej=(r,et)=>{const y=[.18,.4,.75,.95][et];w(macierz(0,.08,0),()=>{
  if(r==='maiz'){const h=[.25,.8,1.5,1.9][et];daj('kolor',X.walec(.018,.03,h,6),0,h/2,0,0,0,0,0x6a9a3a);for(let i=0;i<4+et*3;i++)daj('kolor',X.klocek(.05,.012,.55*(.5+et*.18)),Math.sin(i*2.4)*.16,h*(.25+i*.07),Math.cos(i*2.4)*.16,i*2.4,.5,0,0x5a9a34);if(et>2)for(const q of [0,2,4])daj('kolor',new THREE.SphereGeometry(.06,10,8).scale(1,2.3,1),Math.sin(q)*.09,1+q*.1,Math.cos(q)*.09,0,.2,0,0xf5c93a);return}
  if(r==='calabaza'){for(let i=0;i<3+et*3;i++)X.pek('pomidor',Math.sin(i*2.1)*.35*(et+1)/3,.12,Math.cos(i*2.1)*.35*(et+1)/3,0,1,0,.35+et*.08,.9);if(et>1){const s=et>2?1:.45;for(let i=0;i<8;i++)daj('kolor',new THREE.SphereGeometry(.13*s,10,8).scale(1,1.25,.8),Math.sin(i*.785)*.13*s,.18*s,Math.cos(i*.785)*.13*s,i*.785,0,0,et>2?0xe8822a:0x8a9a3a);daj('kolor',X.walec(.02,.03,.12,6),0,.38*s,0,0,0,.2,0x5a7a34)}return}
  if(r==='tomate'&&et){daj('drewno',X.walec(.014,.016,y+.25,6),0,(y+.25)/2,0,0,0,0,0xb99a68)}
  for(let i=0;i<4+et*5;i++){const a=i*2.4,q=(r==='tomate'?.16:.13)*(1+et*.35);X.pek(r==='zanahoria'?'cyprys':'pomidor',Math.sin(a)*q*.8,(r==='tomate'?y*(.25+(i%5)*.17):.08+(i%3)*.04*(et+1)),Math.cos(a)*q*.8,Math.sin(a),.8,Math.cos(a),r==='zanahoria'?.24+et*.09:.24+et*.07,1.05)}
  if(et>2){if(r==='tomate')for(let i=0;i<9;i++)daj('kolor',new THREE.SphereGeometry(.055,10,8),Math.sin(i*1.9)*.24,.25+i*.075,Math.cos(i*1.9)*.24,0,0,0,0xd8281a);if(r==='fresa')for(let i=0;i<9;i++)daj('kolor',new THREE.ConeGeometry(.035,.08,8).rotateX(Math.PI),Math.sin(i*2.2)*.27,.10,Math.cos(i*2.2)*.27,0,0,0,0xd81e34);if(r==='zanahoria')for(const [a,b] of [[-.12,.05],[.1,-.1],[.03,.15]])daj('kolor',X.walec(.045,.03,.08,10),a,.02,b,0,0,0,0xe8781e)}})};
const wzorR={},roslina=(r,et)=>(wzorR[r+et]??=grupa(()=>zasiej(r,et))).clone();
let wzorG=null;const grzadka=()=>(wzorG??=[0x9a7050,0x5a3c2a].map(k=>grupa(()=>{for(let i=-1;i<2;i++)daj('skala',new THREE.SphereGeometry(1,14,6,0,6.283,0,1.57).scale(.78,.15,.24),0,-.03,i*.42,0,0,0,k)})));
function zastosuj(){
  // drzewa
  for(const d of W.DRZEWA){const c=d.id in S.ciete;d.kol.r=c?0:.38*d.s;if(d.g.visible===c&&!d.pada)d.g.visible=!c;if(c&&!pniaki[d.id]){const g=grupa(()=>daj('kora',X.walec(.24,.3,.34,10),0,.14,0,0,0,0,0xb09a80));g.position.set(d.x,W.ziemia(d.x,d.z),d.z);g.scale.setScalar(d.s);scena.add(g);pniaki[d.id]=g}else if(!c&&pniaki[d.id]){scena.remove(pniaki[d.id]);delete pniaki[d.id]}}
  // pole
  for(let i=0;i<POLA;i++){const p=S.pole[i],k=p?[p.r,p.et,p.w].join():'',g=grzadki[i];if((g?g.k:'')===k)continue;if(g){scena.remove(g.g);delete grzadki[i]}if(!p)continue;const [x,z]=srPola(i),q=new THREE.Group();q.add(grzadka()[p.w?1:0].clone());if(p.r)q.add(roslina(p.r,p.et));q.position.set(x,W.ziemia(x,z)+.02,z);scena.add(q);grzadki[i]={g:q,k}}
  // domy i meble
  for(let n=0;n<MAKS;n++){const m=S.domy[n],o=S.osoby[n],[x,z,y,ry]=DZIALKI[n];if(!domy[n]||domy[n].etap!==m.etap){if(domy[n])domy[n].zdejmij();domy[n]=W.chata('dom'+n,x,y,z,ry,m.etap,{kol:KOLD[n][0],akc:KOLD[n][1]})}W.piszSzyld('dz'+n,o?'Casa de '+(o.imie||'…'):'Parcela',true);
    const jest=new Set(m.meble.map(q=>q.id));for(const q of m.meble)if(!meb[q.id])meb[q.id]=Object.assign(W.mebel(q.n,q.x,y+.22,q.z,q.k,'dom'+n),{nr:n,q});for(const id in meb)if(meb[id].nr===n&&!jest.has(+id)){meb[id].zdejmij();delete meb[id]}}
  // szyldy
  const f=S.fab,pa=para();HASLA.forEach((s,i)=>{const g=f.gotowe.includes(i),oczy=pa.length<2||pa[i%2]===nr||!pa.includes(nr);W.piszSzyld(s.id,g?s.es:oczy&&P.intro>1?s.maska:'',g)});
  W.piszSzyld('alba',f.wn<F.wnioski.length?'':f.final==='zostaw'?'Al':f.final==='zetrzyj'?'A':f.final==='roznie'?(f.wybor[nr]?'':'A'):'A',true);
  // jaskinia
  if(ja.jask){const l=J.pokaz(S.jask.p,S.dz,S.jask.wyb),k=S.jask.p+':'+S.dz;if(ja.jaskK!==k){ja.jaskK=k;[ja.x,ja.z]=J.sr(l.start);ja.k=Math.PI}mapaJ=l}
  if(S.osoby[nr])for(const i of Object.keys(osoby))if(!obecni().includes(+i))usunOsobe(i);if(!$('notes').hidden)notes(strona);glosPrzycisk();if(gram)litery.siec();
}

/* ---------- postacie ---------- */
const cienM=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'#000b');q.addColorStop(.5,'#0005');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3})})();
function figura(a,h){const b=postac3d(a,h,{slonceU,slonceK,real:true}),sl=new THREE.Mesh(new THREE.PlaneGeometry(h*.9,h*.8).rotateX(-Math.PI/2),cienM);scena.add(b.m,sl);return{b,sl,s:b.m.scale.x,h,f:Math.random()*6,k:0,krok:0,x:0,z:0,y:0,jest:true,mowi:0}}
function rusz(q,ide,t){const m=q.b.m,f=q.krok*2.2,b=Math.abs(Math.sin(f))*ide+(q.mowi>0?Math.abs(Math.sin(t*9))*.35:0),e=1+Math.sin(t*2+q.f)*.012-b*.03,n=Math.sin(f)*.62*ide,o=Math.sin(t*1.6+q.f)*.05+(q.mowi>0?Math.sin(t*8)*.5:0);m.visible=q.sl.visible=q.jest;if(!q.jest)return;m.position.set(q.x,q.y+b*.055+.01,q.z);m.rotation.set(0,q.k,Math.sin(f)*.045*ide,'YXZ');m.scale.set(q.s*(2-e),q.s*e,q.s*(2-e));if(q.siad&&!ide){const u=q.siega>0?-1.15+Math.sin(t*5)*.18:-.55;q.b.ruch.set(-1.4,-1.4,-.55+o*.5,u-o*.5)}else q.b.ruch.set(n,-n,-n*.75+o,n*.75-o);q.sl.position.set(q.x,q.y+.03,q.z);q.sl.rotation.y=q.k}
const obrot=(k,c,t)=>k+Math.atan2(Math.sin(c-k),Math.cos(c-k))*t;
function wCioci(x,z){const c=Math.cos(W.CIOCIA.ry),s=Math.sin(W.CIOCIA.ry);return[W.CIOCIA.x+x*c+z*s,W.CIOCIA.z-x*s+z*c]}
const SIEDZ=[[-1.5,1.06],[.3,1.06],[-1.22,1.45],[.02,1.45]],ROSA_STOL=[.02,-.86];
async function mieszkancy(){zycie=stworzZycieWsi();for(const id in LUDZIE){const l=LUDZIE[id],q=figura(l.a,l.h),d=W.DRZWI[id];Object.assign(q,{x:d.x,z:d.z,k:d.k,k0:d.k,id});q.y=W.grunt(q.x,q.z);npc[id]=q;const kol={get x(){return q.x},get z(){return q.z},r:.34};X.przeszkody.push(kol);if(id==='rosa')rosaTu();await new Promise(r=>setTimeout(r,8))}
  for(const [a,x,z,h] of [['krowa',-66,44,1.7],['owca',-60,36,1.1],['owca',-62.5,38.5,1.0]]){const q=figura(a,h);Object.assign(q,{x,z,y:W.ziemia(x,z),k:Math.random()*6,k0:0,pasie:1,x0:x,z0:z});q.k0=q.k;npc[a+x]=q;X.przeszkody.push({x,z,r:.5});X.cele.push({es:a==='krowa'?'la vaca':'la oveja',pl:a==='krowa'?'krowa':'owca',p:V(x,q.y+h*.55,z),r:h*.6,q:V(x,q.y+h,z)})}}
/* na jakiej wysokości postać siedzi, żeby oczy wszystkich były nad stołem na równi */
const podst=q=>{if(q&&!q.oko){const g=q.b.m.children[1].geometry;g.computeBoundingBox();q.oko=(g.boundingBox.min.y+g.boundingBox.max.y)/2}return Math.max(.02,1.15-(q?q.oko*q.h:1.05))};
/* Rosa siedzi przy stole do końca obiadu i dopóki ktoś jest w domu; potem sama wychodzi do ogrodu */
const rosaPrzy=q=>q.stol&&(P.intro<2||Math.hypot(ja.x-W.CIOCIA.x,ja.z-W.CIOCIA.z)<8&&S.h<17);
function rosaTu(){const q=npc.rosa;if(!q||q.siad||q.dom)return;q.stol=P.intro<2||Math.hypot(ja.x-W.CIOCIA.x,ja.z-W.CIOCIA.z)<8&&S.h<17;zycie?.stop(q);q.wDomu=q.stol;if(q.stol){[q.x,q.z]=wCioci(...ROSA_STOL);q.k=q.k0=W.CIOCIA.ry;q.y=W.CIOCIA.y+.5}else{const d=W.DRZWI.rosa;Object.assign(q,{x:d.x,z:d.z,k0:d.k});q.y=W.ziemia(q.x,q.z)}}
let zycie=null;const uCzego=()=>{const o=[{x:ja.x,z:ja.z,y:ja.y}];for(const i in osoby)if(osoby[i].jest!==false)o.push(osoby[i]);return o};
/* zdanie rzucone w przejściu: mała kartka na dole, rozmowa się nie otwiera */
function rzuca(id,es,pl){const n=$('napis');clearTimeout(rzuca.t);n.replaceChildren(el('p','kto',LUDZIE[id].i),esT(es),el('p','pl',pl));n.hidden=false;rzuca.t=setTimeout(()=>n.hidden=true,3200+es.length*70)}
const stworzZycieWsi=()=>stworzZycie({npc,ja,LUDZIE,ZACZEPKI,wCioci,rosaPrzy,ludzie:uCzego,mowi:rzuca,czasGry:()=>({dz:S.dz,h:S.h}),
  zajety:id=>!$('mowa').hidden&&ja.rozmowca===id||!!ja.idzie&&Math.hypot(ja.idzie.x-npc[id].x,ja.idzie.z-npc[id].z)<1.4,wolno:()=>gram&&!otwarte()&&!ja.siedzi&&!ja.jask&&!ja.ap&&P.intro>1&&!ja.stol});
function ruchOsoby(i,d){if(i===nr||!S.osoby[i]||!gram)return;let q=osoby[i];const zw=S.osoby[i].zw;if(q&&q.zw!==zw){usunOsobe(i);q=null}if(!q){q=osoby[i]=Object.assign(figura(zw,1.35),{zw,x:d.x,z:d.z,y:d.y,k:d.k,cx:d.x,cz:d.z});q.et=el('b','gracz');q.et.dataset.g=i;$('nazwy').append(q.et)}q.et.textContent=imie(i)+(d.ap?' 📷':'');Object.assign(q,{cx:+d.x||0,cz:+d.z||0,cy:(+d.y||0)+(d.s?podst(q):0),ck:+d.k||0,wj:!!d.j,siad:!!d.s});if(Math.hypot(q.cx-q.x,q.cz-q.z)>12){q.x=q.cx;q.z=q.cz;q.y=q.cy}}
function usunOsobe(i){const q=osoby[i];if(!q)return;scena.remove(q.b.m,q.sl);q.b.zwolnij();q.et.remove();delete osoby[i]}
let mojB=null,rece=null;

/* ---------- aparat ---------- */
const wewn=()=>{for(const n of W.wnetrza){const p=V(ja.x,0,ja.z).applyMatrix4(n.m);if(Math.abs(p.x)<n.a&&Math.abs(p.z)<n.b&&ja.y>n.y0-.6&&ja.y<n.y1)return n.id}return null};
const _v=V();function zasloniety(p,c){const k=kam.position,L=k.distanceTo(p);if(L<4)return false;for(let i=1;i<14;i++){const t=i/14;_v.lerpVectors(k,p,t);if(W.ziemia(_v.x,_v.z)>_v.y+.4&&(1-t)*L>(c.r||1)+1)return true}for(const d of [...X.domy,...W.bryly]){const a=p.x-k.x,b=p.z-k.z,l=a*a+b*b,t=((d.x-k.x)*a+(d.z-k.z)*b)/l;if(t<.03||t>1||Math.hypot(d.x-p.x,d.z-p.z)<d.r+2.4)continue;if(Math.hypot(k.x+a*t-d.x,k.z+b*t-d.z)<d.r*.85&&mix(k.y,p.y,t)<d.h-.5)return true}return false}
/* Co widać na zdjęciu. Liczy się wielkość na odbitce, więc przybliżenie odsłania drobiazgi: żuki, śruby, okruchy.
   Znaki rozkładają się tak, żeby żaden nie wchodził na drugi. */
const ODBITKA=[880,634],BAZA=Math.tan(35*Math.PI/180),powiekszenie=()=>BAZA/Math.tan(kam.fov*Math.PI/360)*(innerWidth<innerHeight?1.3:1);
function wKadrze(){
  const wn=wewn(),k=kam.position,po=powiekszenie(),l=[],poz=[],byly=new Set(),sk=Math.min(innerWidth/ODBITKA[0],innerHeight/ODBITKA[1]);
  for(const c of [...X.cele,...biezace(kam,S,npc,srPola,wn)]){if(c.wn?c.wn!==wn:wn&&!c.duzy&&!c.zyje)continue;const o=c.p.distanceTo(k);if(!c.duzy&&!c.niebo&&o>(c.dal||kl(c.r*46*Math.sqrt(po),4,70)))continue;
    _v.copy(c.p).project(kam);if(_v.z>1||Math.abs(_v.y)>.9)continue;const x=_v.x*innerWidth/2/sk,y=-_v.y*innerHeight/2/sk;if(Math.abs(x)>400||Math.abs(y)>285)continue;
    const roz=c.r/o*po;if(roz<(c.drobne?.034:.013)||c.drobne&&po<1.5||roz>1.6&&!c.duzy)continue;l.push({c,x:_v.x,y:_v.y,u:x/880+.5,v:y/634+.5-(c.drobne?.03:0),X:x,Y:y,roz,zna:zna(c.es),w:Math.min(roz,.16)+.10*(1-Math.hypot(x/400,y/285))+(c.drobne?.12:0)-(c.niebo?.06:0)})}
  l.sort((a,b)=>a.zna-b.zna||b.w-a.w);const w=[];for(const q of l){if(byly.has(q.c.es)||poz.some(p=>Math.hypot(p.X-q.X,p.Y-q.Y)<(q.zna||p.zna?58:66)))continue;if(!q.c.duzy&&!q.c.niebo&&zasloniety(q.c.p,q.c))continue;byly.add(q.c.es);poz.push(q);w.push(q);if(w.length>=22)break}
  return w;
}
function aparat(wl){if(wl&&(!P.narz.includes('camara')||ja.jask))return;ja.ap=wl;ja.zoom=0;ja.idzie=ja.praca=null;$('celownik').hidden=$('wizjer').hidden=!wl;if(wl){DZ.wez();wybierz('camara',true)}else if(ja.narz==='camara')wybierz('mano',true);rozmiar();pas()}
function zdjecie(){
  const l=wKadrze();rece.gr.visible=false;scenaKart.visible=false;rysuj(0);scenaKart.visible=true;const c=el('canvas'),W0=880,Hh=W0*.72,r=c.getContext('2d'),pw=X.plotno.width,ph=X.plotno.height,sk=Math.min(pw/W0,ph/Hh),sw=W0*sk,sh=Hh*sk;c.width=W0;c.height=Hh;r.drawImage(X.plotno,(pw-sw)/2,(ph-sh)/2,sw,sh,0,0,W0,Hh);
  DZ.migawka();$('blysk').classList.remove('jest');void $('blysk').offsetWidth;$('blysk').classList.add('jest');aparat(false);klaw.clear();
  const f=el('div','foto'),k=el('div','kadr wywol'),pod=el('div','podpis');pod.setAttribute('role','status');k.append(c);const nowych=l.filter(q=>!q.zna).length;pod.append(el('p','pl',l.length?(nowych?`Kliknij znaki ×, żeby poznać słowa. Nowych: ${nowych}.`:'Wszystko na tym zdjęciu już znasz.'):'Na tym zdjęciu nic się nie wyróżnia. Podejdź bliżej.'));
  for(const q of l){const u=q.u*100,v=q.v*100,b=el('button',q.zna?'zna':'',q.zna?'·':'×');b.type='button';b.style.left=u+'%';b.style.top=v+'%';b.setAttribute('aria-label',q.zna?q.c.es:'Nieznana rzecz');
    b.onclick=()=>{const m=el('canvas');m.width=m.height=112;const wx=u/100*W0,wy=v/100*Hh,z=kl(q.roz*W0*1.6,120,420);m.getContext('2d').drawImage(c,kl(wx-z/2,0,W0-z),kl(wy-z/2,0,Hh-z),z,z,0,0,112,112);const nowe=poznaj(q.c.es,q.c.pl,m.toDataURL('image/jpeg',.72));zdjecia.add(q.c.es);P.zdj=[...zdjecia].slice(-60);b.className='zna';b.textContent='·';b.setAttribute('aria-label',q.c.es);const g=el('div','rzad'),gl2=gzik('🔊',()=>czytaj(q.c.es));gl2.setAttribute('aria-label','Posłuchaj');const t=esB(q.c.es);pod.replaceChildren(t,el('p','pl',q.c.pl+(nowe?' · nowe słowo':'')));if('speechSynthesis' in window)t.after(' ',gl2);const m2=mikrofon(),es=q.c.es;pod.append(m2);P.mow=P.mow||{};if(SR&&!P.bezGlosu)sluchaj((t,k2)=>{if(!t.some(x=>Mowa.pasuje(x,es,'es')))return false;if(!P.mow[es]){P.mow[es]=1;dostan({monety:2},true)}DZ.slowo();setTimeout(()=>napiszS('Pięknie powiedziane!'),30);return true})};k.append(b)}
  const r2=el('div','rzad');r2.append(gzik('Schowaj zdjęcie',schowajZdj,'wazny'));f.append(k,pod,r2);$('polaroid').replaceChildren(f);$('polaroid').hidden=false;karty.polaroid.od=0;
}
function schowajZdj(){przestan();$('polaroid').hidden=true;if(P.intro===1&&Object.keys(P.slowa).length>=3){P.intro=2;zapisz();setTimeout(()=>seria('rosa',OBIAD.po,()=>{ja.siedzi=false;pokazUi();zastosuj();kartka('Aparat i notes masz zawsze w rogu. Klikaj to, z czym chcesz coś zrobić. Wieś jest za drzwiami, po prawej stronie drogi.',null,7000)}),500)}else if(P.intro===1)kartka(`Poznaj jeszcze ${3-Object.keys(P.slowa).length} słowa ze zdjęcia stołu.`)}
function czytaj(t){if(!('speechSynthesis' in window))return;const u=new SpeechSynthesisUtterance(t);u.lang='es-ES';u.rate=.85;const v=speechSynthesis.getVoices().find(v=>/^es/i.test(v.lang));if(v)u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u)}

/* ---------- pas z narzędziami ---------- */
const doReki=()=>ja.jask?P.narz.filter(n=>['mano','pico'].includes(n)):P.narz;
function pas(){$('bAparat').hidden=!gram||!P.narz.includes('camara')||ja.jask||ja.ap;$('bNotes').hidden=!gram||P.intro<2||ja.ap}
function wybierz(n,cicho){if(!P.narz.includes(n))return;const byl=ja.narz;ja.narz=n;ja.odloz=czas.value+(cicho?7:45);if(n!=='mano'&&ja.mebel)odlozWidmo();rece&&rece.wez(n);schowajWedke();if(ja.ap&&n!=='camara')aparat(false);if(!cicho&&n!==byl){DZ.wez();const [es,pl,,op]=NARZEDZIA[n];kartka(`${pl}: ${op}`,es,2200)}if(n==='azada'&&!ja.nasiono)ja.nasiono=Object.keys(P.nasiona).find(k=>P.nasiona[k]>0)||'';pas()}

/* ---------- wędka ---------- */
let wedka=null;const splawik=()=>{const g=grupa(()=>{daj('kolor',new THREE.SphereGeometry(.07,12,9),0,.02,0,0,0,0,0xd8281a);daj('kolor',new THREE.SphereGeometry(.071,12,9,0,6.283,1.57,1.57),0,.02,0,0,0,0,0xffffff);daj('drewno',X.walec(.008,.008,.12,5),0,.12,0)}),l=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3)),new THREE.LineBasicMaterial({color:0xf4f4f4,transparent:true,opacity:.7}));l.frustumCulled=false;scena.add(g,l);return{g,l}};
function wodaTu(){for(const d of [4.5,6.5,9]){const x=ja.x+Math.sin(ja.k)*d,z=ja.z+Math.cos(ja.k)*d,g=W.ziemia(x,z);if(g<X.MORZE-.5&&z<-55)return{x,z,y:X.MORZE,r:'morze'};const y=X.lustroRzeki(z);if(z>-60&&Math.abs(x-X.srodekKan(z))<8&&g<y-.25&&ja.y<y+4)return{x,z,y,r:'rzeka'}}return null}
function schowajWedke(){if(wedka){wedka.g.visible=wedka.l.visible=false;wedka.jest=false}}
function zarzuc(m){wedka??=splawik();Object.assign(wedka,{jest:true,m,t:0,branie:3+Math.random()*6,stan:'czeka'});wedka.g.visible=wedka.l.visible=true;wedka.g.position.set(m.x,m.y,m.z);rece.zamach();setTimeout(DZ.plusk,250);kartka('Czekaj, aż spławik zniknie pod wodą, i wtedy zatnij.',null,3000)}
function ciagnij(){if(wedka.stan==='bierze'){const l=RYBY[wedka.m.r],s=l.reduce((a,b)=>a+b[1],0);let r=Math.random()*s,n=l[0][0];for(const [a,b] of l){if((r-=b)<0){n=a;break}}DZ.plusk();dostan({[n]:1});if(n==='bota')kartka('Nie wszystko, co bierze, jest rybą.')}else kartka('Pusto. Zatnij dopiero, gdy spławik zniknie.');schowajWedke();rece.zamach()}
function tykWedki(dt){if(!wedka||!wedka.jest)return;wedka.t+=dt;const w0=wedka;if(w0.stan==='czeka'&&w0.t>w0.branie){w0.stan='bierze';w0.t=0;DZ.plusk()}else if(w0.stan==='bierze'&&w0.t>1.5){kartka('Ryba uciekła. Próbuj dalej.');w0.stan='czeka';w0.t=0;w0.branie=3+Math.random()*6}
  w0.g.position.y=w0.m.y+(w0.stan==='bierze'?-.12+Math.sin(czas.value*22)*.05:Math.sin(czas.value*2.2)*.03);const a=w0.l.geometry.attributes.position,t=V(.27,.75,-1.35).applyMatrix4(kam.matrixWorld);a.setXYZ(0,t.x,t.y,t.z);a.setXYZ(1,w0.m.x,w0.g.position.y+.12,w0.m.z);a.needsUpdate=true;if(Math.hypot(ja.x-w0.m.x,ja.z-w0.m.z)>13)schowajWedke()}

/* ---------- meble w ręku ---------- */
let widmo=null;function wezMebel(n){zamknij();odlozWidmo();wybierz('mano',true);ja.mebel=n;const M=W.MEBLE[n];widmo=grupa(()=>M[4]());widmo.traverse(m=>{m.castShadow=false});scena.add(widmo);kartka('Stań w swoim domu i postaw tam, gdzie patrzysz.',W.MEBLE[n][0],4200)}
function odlozWidmo(){if(widmo){scena.remove(widmo);widmo=null}ja.mebel=''}
function widmoGdzie(){const wn=W.wnetrza.find(n=>n.id===wewn());if(!wn||!wn.id.startsWith('dom'))return null;const o=kl((ja.oczy+.1)/Math.max(.25,Math.tan(kl(-ja.g,.05,1.3))),1.1,3.4),p=V(ja.x+Math.sin(ja.k)*o,0,ja.z+Math.cos(ja.k)*o),q=p.clone().applyMatrix4(wn.m),r=.35;q.x=kl(q.x,-wn.a+r+.2,wn.a-r-.2);q.z=kl(q.z,-wn.b+r+.2,wn.b-r-.2);q.applyMatrix4(wn.m.clone().invert());return{x:q.x,z:q.z,k:ja.k+Math.PI,nr:+wn.id.slice(3),y:wn.y0+.22}}

/* ---------- co można teraz zrobić ---------- */
let oferta=null;
/* wsk: kliknięte miejsce (promień, punkt na ziemi, punkt na wodzie); bez niego liczy się środek widoku */
let wsk=null;const _w=V(),ZASIEG=28;
const patrzy=(x,y,z,zas,szer=.42,br=[0,0])=>{patrzy.p=[x,y,z];patrzy.c=[x,z,zas];
  if(wsk){const od=Math.hypot(x-ja.x,z-ja.z);if(od>ZASIEG)return 0;let naj=99,L=0;for(let i=0;i<5;i++){_w.set(x,y-br[0]+(br[0]+br[1])*i/4,z).sub(wsk.o);const l=_w.dot(wsk.d);if(l<.2)continue;const q=Math.sqrt(Math.max(0,_w.lengthSq()-l*l));if(q<naj){naj=q;L=l}}const R=Math.max(br[2]||szer*1.5,L*.035);return naj>R||od>4&&zasloniety(_w.set(x,y,z),{r:.6})?0:1-naj/R*.4-od*.006}
  const a=x-kam.position.x,b=y-kam.position.y,c=z-kam.position.z,l=Math.hypot(a,b,c);if(Math.hypot(x-ja.x,z-ja.z)>zas)return 0;const d=(a*Math.sin(ja.k)*Math.cos(ja.g)+b*Math.sin(ja.g)+c*Math.cos(ja.k)*Math.cos(ja.g))/l;return d>1-szer*szer?d+(.4-l*.04)*.2:0};
function szukaj(){
  if(!gram||otwarte()||ja.ap)return null;let naj=0,o=null;patrzy.p=null;const daje=(w,f)=>{if(w>naj){naj=w;o=f();if(o){o.p=patrzy.p;o.c=patrzy.c}}patrzy.p=patrzy.c=null},of=(es,pl,czyn,f,dalej)=>({es,pl,czyn,f,dalej});
  if(ja.jask){const l=mapaJ;if(!l)return null;const blisko=(i,z)=>{const [x,y]=J.sr(i),a=x-ja.x,b=y-ja.z,d=Math.hypot(a,b);patrzy.c=[x,y,z];if(wsk){const q=Math.hypot(x-wsk.z.x,y-wsk.z.z);return q>1.1?0:2-q}return d>z?0:3-d+(d<.5?1:(a*Math.sin(ja.k)+b*Math.cos(ja.k))/d)};
    for(const i in l.skaly)if(!S.jask.wyb.includes(+i))daje(blisko(+i,2),()=>of(...RZECZY[l.skaly[i]].slice(0,2),P.narz.includes('pico')?'Uderz kilofem':'Potrzebny kilof od Pedra',()=>kop(+i),()=>P.narz.includes('pico')&&ja.jask&&!S.jask.wyb.includes(+i)));
    if(!S.jask.wyb.includes(l.skrzynia))daje(blisko(l.skrzynia,2.1)+.5,()=>of('el cofre','skrzynia','Otwórz: zamek zna jedno słowo',()=>{const zn=tasuj(X.cele.map(c=>[c.es,c.pl]).filter(c=>zna(c[0])))[0]||['el cofre','skrzynia'];zapytaj({es:zn[0],pl:zn[1],tytul:'Zamek skrzyni otwiera się na słowo'},()=>zrob('kop',{p:S.jask.p,i:l.skrzynia}))}));
    daje(blisko(l.zejscie,1.6)+.6,()=>of('la escalera','drabina',`Zejdź na poziom ${S.jask.p+1}`,()=>{poznaj('la escalera','drabina',null,true);zrob('pietro',{p:S.jask.p+1});ja.jaskK=''}));daje(blisko(l.start,1.5)+.2,()=>of('la salida','wyjście','Wyjdź na powierzchnię',wyjdzZJaskini));return o}
  if(ja.siedzi){const q=npc.rosa;if(q&&P.intro===0)return of('la tía Rosa','ciocia Rosa','Porozmawiaj',()=>obiad());return null}
  if(ja.mebel){const g=widmoGdzie();return g?of(W.MEBLE[ja.mebel][0],W.MEBLE[ja.mebel][1],'Postaw tutaj',()=>{const n=ja.mebel;P.meble[n]--;zrob('mebel',{nr:g.nr,n,x:g.x,z:g.z,k:g.k});odlozWidmo();DZ.buduj();poznaj(W.MEBLE[n][0],W.MEBLE[n][1],null,true)}):null}
  for(const id in LUDZIE){const q=npc[id];if(q){const s=patrzy(q.x,q.y+q.h*.6,q.z,3.4,.6,[q.h*.45,q.h*.35,.55]);patrzy.p=[q.x,q.y+q.h*.12,q.z];daje(s,()=>of(LUDZIE[id].i,LUDZIE[id].pl,'Porozmawiaj',()=>zagadaj(id)))}}
  const wn=wewn();
  if(!wn){
    HASLA.forEach((s,i)=>{const p=W.szyldy[s.id].p;const sw=patrzy(p.x,p.y,p.z,5,.42)*.98;patrzy.p=[p.x,p.y-.66,p.z];daje(sw,()=>of(S.fab.gotowe.includes(i)?s.es:'letrero','szyld: '+s.m[1].toLowerCase(),S.fab.gotowe.includes(i)?'Przeczytaj':'Przyjrzyj się',()=>szyldCzyn(i)))});
    {const p=W.szyldy.alba.p;daje(patrzy(p.x,p.y,p.z,4.5),()=>of('el letrero','szyld bez właściciela','Przyjrzyj się',albaCzyn))}
    for(let n=0;n<MAKS;n++){const p=W.szyldy['dz'+n].p;const bud=()=>of(S.domy[n].etap<8?'construir':'la casa',S.domy[n].etap<8?'budować':'dom',S.domy[n].etap<8?`Zbuduj: ${W.CZESCI[S.domy[n].etap][1]}`:'Dom jest gotowy',()=>buduj(n));daje(patrzy(p.x,p.y,p.z,4.5,.5),bud);if(wsk&&S.domy[n].etap<8){const [x,z,y]=DZIALKI[n];daje(patrzy(x,y+1,z,7.5,1,[1,1.6,2.6])*.7,bud)}}
    for(const d of W.DRZEWA)if(!(d.id in S.ciete)&&Math.abs(d.x-ja.x)<(wsk?ZASIEG:4)&&Math.abs(d.z-ja.z)<(wsk?ZASIEG:4))daje(patrzy(d.x,(wsk?W.ziemia(d.x,d.z):ja.y)+1.1,d.z,3.2,.5,[1,3.2,1])*.9,()=>of('el árbol','drzewo',P.narz.includes('hacha')?'Zetnij':'Siekierę ma Pedro',()=>tnij(d),()=>P.narz.includes('hacha')&&!d.pada&&!(d.id in S.ciete)));
    for(const [i,[x,z]] of [[-41,24],[-43.5,30],[-38.5,29]].entries())daje(patrzy(x,W.ziemia(x,z)+1.7,z,3.4,.6)*.95,()=>of('la naranja','pomarańcza','Zerwij',()=>zrob('zryw',{co:'naranja',n:i})));
    for(let i=0;i<3;i++){const x=-64+i*1.5,z=24+i*.5;daje(patrzy(x,W.ziemia(x,z)+.6,z,2.8,.5),()=>of('la miel','miód','Weź trochę',()=>zrob('zryw',{co:'miel',n:i})))}
    daje(patrzy(-10,W.ziemia(-10,66)+.9,66,3.2,.6,[.8,1.2,1]),()=>of('el pozo','studnia',P.narz.includes('regadera')?'Napełnij konewkę':'Woda jest głęboko',()=>{if(P.narz.includes('regadera')){P.woda=12;DZ.plusk();kartka('Konewka pełna: 12 grządek');zapisz()}}));
    {const p=V(1.35,2,2.2).applyMatrix4(macierz(-13.5,0,-17.5,.7));daje(patrzy(p.x,p.y-.2,p.z,2.8,.4),()=>of('la cuerda','lina','Pociągnij',()=>{DZ.dzwon();poznaj('la cuerda','lina',null,true);wizja('La cuerda no está rota.','Lina wcale nie jest zerwana. Dlaczego więc tamtej nocy nikt nie zadzwonił?',5200)}))}
    for(const t of stoly)daje(patrzy(t.x,t.y,t.z,3.6,.6,[.6,.4,.6]),()=>of('el tablero','plansza','Zobacz, z kim można zagrać w litery',()=>notes('litery')));for(const t of litery.stoly())daje(patrzy(t.x,t.y+.85,t.z,4.2,.6,[.6,.4,.7]),()=>of('la partida','partia (gry)',`Dosiądź się: gra ${imie(t.wl)}`,()=>litery.dolacz(t.wl)));
    {const a=W.JAMA;daje(patrzy(a.x+Math.sin(a.k)*.5,ja.y+1.2,a.z+Math.cos(a.k)*.5,3.6,.7,[.8,.9,1.3]),()=>of('la cueva','jaskinia','Zejdź do środka',wejdzDoJaskini))}
    // pole
    if(wsk?wsk.z&&Math.hypot(wsk.z.x-ja.x,wsk.z.z-ja.z)<ZASIEG:Math.abs(ja.x+42)<11&&Math.abs(ja.z-64)<9.5){const od=kl((ja.oczy)/Math.max(.2,Math.tan(kl(-ja.g,.05,1.3))),.6,2.8),x=wsk?wsk.z.x:ja.x+Math.sin(ja.k)*od,z=wsk?wsk.z.z:ja.z+Math.cos(ja.k)*od,c=Math.round((x+42)/2+3.5),r=Math.round((z-64)/2.3+2.5),i=r*8+c;if(c>=0&&c<8&&r>=0&&r<6){if(wsk){const X0=(c-3.5)*2-42,Z0=(r-2.5)*2.3+64;patrzy.c=[X0,Z0,3];patrzy.p=[X0,W.ziemia(X0,Z0)+.4,Z0]}daje(wsk?.7:.93,()=>poleCzyn(i,of))}}
    if(wsk){const m=wsk.w;if(m){patrzy.c=[m.x,m.z,10.5];patrzy.p=[m.x,m.y+.2,m.z];daje(.5,()=>of('el agua','woda',P.narz.includes('cana')?'Zarzuć wędkę':'Wędkę ma Marina',()=>{if(!P.narz.includes('cana'))return kartka('Wędkę ma Marina, na przystani na dole kanionu.');wybierz('cana',true);zarzuc(m)}))}}
    else if(ja.narz==='cana'){if(wedka&&wedka.jest)return of('la caña de pescar','wędka','Zatnij',ciagnij);const m=wodaTu();if(m)daje(.9,()=>of('el agua','woda','Zarzuć wędkę',()=>zarzuc(m)))}
  }else{
    if(wn==='rosa'){const [x,z]=wCioci(3.2,2.1);daje(patrzy(x,ja.y+.6,z,2.8,.6,[.3,.3,1]),()=>lozko(of))}
    for(const id in meb){const m=meb[id];if('dom'+m.nr!==wn)continue;daje(patrzy(m.q.x,ja.y+.5,m.q.z,2.6,.55,[.3,.6,.7]),()=>m.q.n==='cama'&&ja.g>-.62?lozko(of,' (patrz w dół, żeby przestawić)'):of(W.MEBLE[m.q.n][0],W.MEBLE[m.q.n][1],'Weź i przestaw',()=>{const n=m.q.n;zrob('zabierz',{nr:m.nr,id:+id});setTimeout(()=>{if(P.meble[n]>0)wezMebel(n)},gosc()?500:30)}))}
  }
  return o;
}
function poleCzyn(i,of){const p=S.pole[i];
  if(!p)return of('la tierra','ziemia',P.narz.includes('azada')?'Spulchnij':'Motykę ma María',()=>{if(!P.narz.includes('azada'))return;wybierz('azada',true);rece.zamach();DZ.ziemia();poznaj('la tierra','ziemia',null,true);zrob('spulchnij',{i})});
  if(p.r&&p.et>=3)return of(...RZECZY[p.r].slice(0,2),'Zbierz',()=>{DZ.ziemia();zrob('zbierz',{i})});
  if(!p.r){const n=ja.nasiono&&P.nasiona[ja.nasiono]?ja.nasiono:Object.keys(P.nasiona).find(k=>P.nasiona[k]>0);return n?of(RZECZY[n][0],'nasiona: '+RZECZY[n][1],`Posiej (zostało ${P.nasiona[n]})`,()=>{P.nasiona[n]--;ja.nasiono=P.nasiona[n]?n:'';DZ.ziemia();zrob('siej',{i,r:n});zapisz()}):of('la semilla','nasiono','Nasiona sprzedaje Lola na targu',()=>{})}
  if(!p.w)return of(...RZECZY[p.r].slice(0,2),!P.narz.includes('regadera')?'Chce pić. Konewkę ma María':P.woda?`Podlej (${P.woda})`:'Napełnij konewkę w studni',()=>{if(!P.narz.includes('regadera')||!P.woda)return DZ.nie();wybierz('regadera',true);rece.zamach();DZ.plusk();P.woda--;zrob('podlej',{i});zapisz()});
  return of(...RZECZY[p.r].slice(0,2),'Rośnie',()=>{});
}
function tnij(d){if(!P.narz.includes('hacha'))return kartka('Siekierę ma Pedro w warsztacie.');if(ja.narz!=='hacha')wybierz('hacha',true);ja.odloz=czas.value+6;if(ja.zajete>czas.value)return;ja.zajete=czas.value+.42;rece.zamach();setTimeout(()=>{DZ.rab();d.cios=(d.cios||0)+1;d.drzy=1;poznaj('el árbol','drzewo',null,true);if(d.cios>=5){d.cios=0;d.pada=.001;d.padK=ja.k;setTimeout(()=>{zrob('tnij',{id:d.id});szur(300,.5,.3)},1100)}},150)}
function kop(i){if(!P.narz.includes('pico'))return kartka('Kilof ma Pedro w warsztacie.');if(ja.zajete>czas.value)return;ja.zajete=czas.value+.36;ja.cios=ja.cios||{};mojB.mowi=.25;DZ.kilof();const m=J.trzes(i);if(m){m.rotation.z=(Math.random()-.5)*.14}ja.cios[i]=(ja.cios[i]||0)+1;if(ja.cios[i]>=3){delete ja.cios[i];zrob('kop',{p:S.jask.p,i})}}
function wejdzDoJaskini(){poznaj('la cueva','jaskinia',null,true);ja.powrot=[ja.x,ja.z,ja.k];ja.jask=true;ja.jaskK='';aparat(false);if(!mojB)mojB=figura(P.zw,1.35);mojB.jest=true;schowajWedke();if(P.narz.includes('pico'))wybierz('pico',true);zastosuj();rozmiar();pas();kartka(P.narz.includes('pico')?'Kop skały, szukaj skrzyni i drabiny w dół.':'Bez kilofa niewiele tu zdziałasz. Ma go Pedro.')}
function wyjdzZJaskini(){ja.jask=false;J.ukryj();mapaJ=null;const a=W.JAMA;ja.x=a.x+Math.sin(a.k)*2.2;ja.z=a.z+Math.cos(a.k)*2.2;ja.k=a.k;ja.g=0;ja.y=W.grunt(ja.x,ja.z);if(mojB)mojB.jest=false;wybierz('mano',true);rozmiar();pas()}
/* ---------- budowa domu ---------- */
function koszt(k){return Object.entries(k).map(([a,n])=>a==='monety'?`${n} monet`:`${RZECZY[a][1]} ×${n}`).join(', ')}
const stac=k=>Object.entries(k).every(([a,n])=>a==='monety'?P.monety>=n:ile(a)>=n);
function buduj(n){const e=S.domy[n].etap;if(e>=8)return kartka('Ten dom jest gotowy. Meble robi Pedro.');const b=BUDOWA[e],ok=stac(b.koszt),d=el('div','deska');d.append(el('h2','',n===nr?'Twój dom':'Dom: '+imie(n)),esT(W.CZESCI[e][0].replace(/^(el|la) /,(m)=>m)&&(zna(W.CZESCI[e][0])?W.CZESCI[e][0]:'¿…?'),'slowo'),el('p','',`Następna część: ${W.CZESCI[e][1]}. Potrzeba: ${koszt(b.koszt)}.`),el('p','',ok?`Żeby ją postawić, powiedz po hiszpańsku słowa: ${b.sl.map(s=>s[1]).join(', ')}.`:'Masz: '+koszt(Object.fromEntries(Object.keys(b.koszt).map(k=>[k,k==='monety'?P.monety:ile(k)])))+'.'));const r=el('div','rzad'),g=gzik('Buduj',()=>{$('arkusz').hidden=true;kilka(b.sl,'Słowo jak cegła',()=>{if(!stac(b.koszt))return;for(const [a,q] of Object.entries(b.koszt))a==='monety'?P.monety-=q:P.plecak[a]-=q;zapisz();DZ.buduj();zrob('etap',{nr:n,e})})},'wazny');g.disabled=!ok;r.append(g,gzik('Później',()=>$('arkusz').hidden=true));d.append(r);arkusz(d)}

/* ---------- rozmowy ---------- */
function obiad(){const raz=obecni().length>1;seria('rosa',[...(raz?OBIAD.razem:OBIAD.solo),OBIAD.dalej[0]],()=>{const o=tasuj(OBIAD.odp.map(x=>({es:x[0][0],pl:x[0][1],f:()=>{const d=()=>seria('rosa',OBIAD.dalej.slice(1),()=>{P.intro=1;if(!P.narz.includes('camara'))P.narz.push('camara');zapisz();pas();kartka('Kliknij aparat w rogu, wyceluj w stół i zrób zdjęcie.','la cámara',8000)});x[1]?d():seria('rosa',[OBIAD.nie],d)}})));mow('rosa','¿Tenéis hambre?'.replace('Tenéis',raz?'Tenéis':'Tienes'),raz?'Jesteście głodni?':'Masz apetyt?',o)})}
function zagadaj(id){
  const l=LUDZIE[id],q=npc[id],o=[],i=HASLA.findIndex(s=>s.kto===id),f=S.fab,dz=(DARY[id]||[]).find(d=>!P.narz.includes(d[0]));q.k0=Math.atan2(ja.x-q.x,ja.z-q.z);
  if(id==='rosa'&&P.intro===0)return obiad();
  if(i>=0&&!f.gotowe.includes(i))o.push({es:'¿Qué pone en tu letrero?',pl:'Co jest na Twoim szyldzie?',f:()=>opisz(i)});
  else if(i>=0)o.push({es:'¿Qué recuerdas de aquella noche?',pl:'Co pamiętasz z tamtej nocy?',f:()=>mow(id,HASLA[i].wsp[0],HASLA[i].wsp[1],[{pl:'Zapisuję to w notesie',f:()=>{}}])});
  if(id==='luz'&&f.gotowe.length>=5&&f.rozm<F.rozmowa.length){const r=F.rozmowa[f.rozm],pa=para(),mo=pa.length<2?[0,1]:[pa.indexOf(nr)].filter(x=>x>=0);o.push({es:'Queremos hablar contigo.',pl:'Chcemy porozmawiać o tamtej nocy.',f:()=>mow('luz',r.q[0],r.q[1]+(mo.length<2?' (Macie razem cztery odpowiedzi, pasuje jedna. Przeczytajcie je sobie.)':''),mo.flatMap(a=>r.odp[a].map((t,n)=>({es:t[0],pl:t[1],f:()=>zrob('rozm',{o:a,n})}))).concat({pl:'Jeszcze się naradzimy',f:()=>{}}))})}
  if(dz)o.push({es:'Necesito una herramienta.',pl:'Potrzebuję narzędzia.',f:()=>mow(id,dz[1][0],dz[1][1],[{es:'¡Gracias!',pl:'Biorę i powtarzam nazwę',f:()=>zapytaj({es:NARZEDZIA[dz[0]][0],pl:NARZEDZIA[dz[0]][1],tytul:'Powtórz nazwę narzędzia'},()=>{P.narz=Object.keys(NARZEDZIA).filter(n=>P.narz.includes(n)||n===dz[0]);if(dz[0]==='azada'){P.nasiona.tomate=(P.nasiona.tomate||0)+4;P.nasiona.zanahoria=(P.nasiona.zanahoria||0)+4}wybierz(dz[0]);zapisz()})},{pl:'Może później',f:()=>{}}])});
  o.push({es:'¿Jugamos a las letras?',pl:'Zagramy w litery?',f:()=>litery.zagraj(id)});
  if(id==='kram')o.push({es:'Quiero comprar y vender.',pl:'Chcę kupić i sprzedać.',f:targ});if(id==='pedro')o.push({es:'¿Puedo ver los muebles?',pl:'Mogę zobaczyć meble?',f:katalog});
  if(id==='ines'&&P.pocz)o.push({es:'Tengo fotos nuevas.',pl:`Mam nowe zdjęcia na pocztówki (${P.pocz}).`,f:()=>{const n=P.pocz;P.pocz=0;dostan({monety:n*3});mow('ines','¡Qué bonitas! Tres monedas por cada una.','Jakie ładne! Trzy monety za każdą.')}});
  if(l.odp&&P.gadane[id]!==S.dz)for(const [a,b] of tasuj([...l.odp]))o.push({es:a[0],pl:a[1],f:()=>{P.gadane[id]=S.dz;zapisz();b?mow(id,b[0],b[1]):mow(id,F.nie[0],F.nie[1])}});
  o.push({es:'Hasta luego.',pl:'Do zobaczenia.',f:()=>{}});const m=l.mowi||['Mi jardín echa de menos una palabra.','Mojemu ogrodowi brakuje jednego słowa.'];mow(id,m[0],m[1],o);
}
function opisz(i){const s=HASLA[i],pa=para(),uszy=pa.length<2||pa[(i+1)%2]===nr||!pa.includes(nr);if(!uszy)return mow(s.kto,'No recuerdo la palabra. Mira el letrero y habla con tu compañía.','Nie pamiętam słowa. Spójrz na szyld i porozmawiaj z osobą, z którą jesteś.',[{pl:'Znam to słowo!',f:()=>powiedzSlowo(i)},{pl:'Pójdę popatrzeć',f:()=>{}}]);mow(s.kto,s.opis[0],s.opis[1],[{pl:'Znam to słowo!',f:()=>powiedzSlowo(i)},{pl:pa.length<2?'Zajrzę na szyld':'Opowiem to drugiej osobie',f:()=>{}}])}
function powiedzSlowo(i){const s=HASLA[i];if((S.fab.mow[i]||[]).includes(nr))return kartka('To słowo już od Ciebie słyszeli. Czekamy na drugą osobę.');zapytaj({es:s.es,pl:'…',tytul:'Jakie słowo zniknęło z szyldu?'},()=>zrob('slowo',{i}))}
function szyldCzyn(i){const s=HASLA[i],g=S.fab.gotowe.includes(i);if(g)return wizja(s.slad[0],s.slad[1],5000);const pa=para(),oczy=pa.length<2||pa[i%2]===nr||!pa.includes(nr);mow(null,oczy?s.maska:'· · ·',oczy?'Na desce zostały ślady niebieskiej farby. Brakuje liter.'+(pa.length>1?' Druga osoba ich nie widzi, za to mieszkaniec szepnie jej opis.':''):'Dla Ciebie deska jest pusta. Zapytaj mieszkańca, a druga osoba niech przyjrzy się literom.',[{pl:'Znam to słowo!',f:()=>powiedzSlowo(i)},{pl:'Odejdź od szyldu',f:()=>{}}])}
function albaCzyn(){const f=S.fab;if(f.final)return finalKarta();if(f.wn<F.wnioski.length)return mow(null,'· · ·','Pusta deska. Nikt nie wie, czyj to szyld. Farba w rogu wygląda na świeżą.');if(f.wybor[nr]!==undefined)return kartka('Twój wybór zapadł. Czekamy na drugą osobę.');mow(null,'A','Na pustej desce jest jedna litera. Farba jest jeszcze mokra. Nikt nie patrzy.',[{pl:'Zostaw literę',f:()=>zrob('wybor',{o:0})},{pl:'Zetrzyj ją rękawem',f:()=>zrob('wybor',{o:1})}])}
function finalKarta(){const f=S.fab,k=F.finaly[f.final];if(!k)return;const d=el('div','papier');d.append(el('h1','',para().length<2?(f.final==='zetrzyj'?'Litera znika':'Litera zostaje'):k.t));for(const p of [...(f.final==='roznie'?k.moje[f.wybor[nr]||0]:[]),...k.p])d.append(el('p','reka',p));d.append(el('p','','Koniec rozdziału 1. Świat zostaje otwarty: budujcie, sadźcie, szukajcie.'),gzik('Wracam do wsi',()=>$('arkusz').hidden=true,'wazny'));arkusz(d)}

/* ---------- targ i katalog ---------- */
const LICZ=['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte','veintiuno','veintidós','veintitrés','veinticuatro','veinticinco','veintiséis','veintisiete','veintiocho','veintinueve'],DZIES=['','','','treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa'],liczba=n=>n<30?LICZ[n]:n<100?DZIES[n/10|0]+(n%10?' y '+LICZ[n%10]:''):String(n);
const wiersz=(e,es,pl,cena,t,f,ok=true)=>{const li=el('li'),d=el('div');d.append(esB(es),' ',el('span','',pl));const c=el('span','cena',`${liczba(cena)} · ${cena}`);c.title=cena+' monet';const b=gzik(t,f);b.disabled=!ok;li.append(el('span','',e),d,c,b);return li};
function targ(){const t=el('div','tablica'),k=esT('El mercado de Lola','');const h=el('h2','','El mercado');h.lang='es';t.append(h,el('p','',`W sakiewce: ${P.monety} monet`),el('h3','','Lola kupuje'));const u=el('ul');for(const i in P.plecak)if(P.plecak[i]>0){const [es,pl,e,c]=RZECZY[i];u.append(wiersz(e,es,`${pl} ×${P.plecak[i]}`,c,'Sprzedaj',()=>{P.plecak[i]--;P.monety+=c;DZ.moneta();zapisz();targ()}))}if(!u.children.length)u.append(el('p','','Plecak jest pusty. Zbieraj plony, łów, kop i ścinaj drzewa.'));t.append(u,el('h3','','Nasiona'));const n=el('ul');for(const i in PLONY){const [es,pl,e]=RZECZY[i];n.append(wiersz(e,es,pl+(P.nasiona[i]?` (masz ${P.nasiona[i]})`:''),PLONY[i],'Kup',()=>{P.monety-=PLONY[i];P.nasiona[i]=(P.nasiona[i]||0)+1;ja.nasiono=i;poznaj(es,pl,null,true);DZ.wez();zapisz();targ()},P.monety>=PLONY[i]))}t.append(n);const r=el('div','rzad');r.append(gzik('Odejdź od lady',()=>$('arkusz').hidden=true,'wazny'));t.append(r);const y=$('arkusz').querySelector('.tablica');arkusz(t);if(y)t.scrollTop=y.scrollTop}
function katalog(){const t=el('div','tablica'),h=el('h2','','Muebles de Pedro');h.lang='es';t.append(h,el('p','',`W sakiewce: ${P.monety} monet. Meble stawia się w domu, który ma już ściany.`));const u=el('ul');for(const n in W.MEBLE){const [es,pl,c]=W.MEBLE[n];u.append(wiersz('🪑',es,pl+(P.meble[n]>0?` (masz ${P.meble[n]})`:''),c,'Kup',()=>{P.monety-=c;P.meble[n]=(P.meble[n]||0)+1;poznaj(es,pl,null,true);DZ.wez();zapisz();wezMebel(n)},P.monety>=c))}t.append(u);const r=el('div','rzad');r.append(gzik('Zamknij katalog',()=>$('arkusz').hidden=true,'wazny'));t.append(r);arkusz(t)}

/* ---------- gra w litery ---------- */
const stoly=[];
const LAPY=(()=>{const k=(p,t)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44' viewBox='0 0 44 44'><g fill='#f7dfc2' stroke='#2b2620' stroke-width='2.2' stroke-linejoin='round'>${t.map(([x,y,r,d=r])=>`<ellipse cx='${x}' cy='${y}' rx='${r}' ry='${d}'/>`).join('')}<ellipse cx='22' cy='${p}' rx='12.5' ry='10.5'/></g><g fill='#e9a08c'>${t.map(([x,y,r,d=r])=>`<circle cx='${x}' cy='${y-d+r-.6}' r='${r*.45}'/>`).join('')}<ellipse cx='22' cy='${p+1}' rx='6.6' ry='5.2'/></g></svg>`)}")`;return{lapa:k(29,[[9,18,5.4],[17,10,5.6],[27,10,5.6],[35,18,5.4]]),chwyt:k(26,[[12,20,5.2],[18.6,15.4,5.4],[25.4,15.4,5.4],[32,20,5.2]]),palec:k(29,[[11,21,4.8],[17,17,4.8],[25,12,5.4,10],[33,20,4.8]])}})();
/* punkt wskazujący łapki: trzymana litera ma być widoczna nad palcami */
const CEL_L={lapa:[22,10],chwyt:[22,1],palec:[25,4]};
const lapa=k=>{if(lapa.k===k)return;lapa.k=k;X.plotno.style.cursor=k?`${LAPY[k]} ${CEL_L[k].join(' ')}, pointer`:'';const u=$('kursor');u.classList.toggle('lapka',!!k);u.style.backgroundImage=k?LAPY[k]:'';u.style.margin=k?`${-CEL_L[k][1]}px 0 0 ${-CEL_L[k][0]}px`:''};
const lit=stworzUsadzanie(),litery=stworzLitery({P,$,el,gzik,esT,esB,mow,poznaj,zapytaj,kilka,kartka,wizja,DZ,LUDZIE,npc,dostan,zapisz,sluchaj,przestan,wybrane,mikrofon,czytaj,dotyk,lapa,imie,zrob,obecni,nr:()=>nr,S:()=>S,wspolnie:()=>!!Siec.rola(),pion:()=>innerWidth<innerHeight,zamknij,...lit,stworzStol:()=>stworzStol({scena,karty:scenaKart,kam}),inne:()=>[...X.cele.map(c=>[c.es,c.pl,0]),...Object.values(window.SLOWKA).flatMap((l,n)=>l.map(w=>[w[0],w[1],n]))]});
/* sadzanie przy stole: mieszkaniec sam podchodzi do swojego stołka, nikt się nie przenosi */
function stworzUsadzanie(){
  const brak=(x,z,r,y,q)=>{let b=0;for(const p of X.przeszkody){if(!p.r||q&&Math.hypot(p.x-q.x,p.z-q.z)<.05)continue;b=Math.max(b,p.r+r-Math.hypot(p.x-x,p.z-z))}for(const s of W.sciany){const u=s.x2-s.x1,v=s.z2-s.z1,t=kl(((x-s.x1)*u+(z-s.z1)*v)/(u*u+v*v));if(Math.abs(y-W.ziemia(s.x1,s.z1))<4)b=Math.max(b,s.r+r-Math.hypot(x-s.x1-u*t,z-s.z1-v*t))}return b+Math.max(0,Math.abs(W.grunt(x,z,y+.4)-y)-.16)*2.5};
  return{
    /* wolne miejsce na stół i stołki, możliwie blisko mieszkańca i po mojej stronie */
    miejsce(id){const q=npc[id],y=q.siad?q.podl:q.dom?W.grunt(q.x,q.z,q.y+.2):q.y,a0=Math.atan2(ja.x-q.x,ja.z-q.z);let naj=1e9,m=null;
      for(const od of [1.14,1.7,2.4,3.2,4.2,5.4])for(let i=0;i<24;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*PI2/24,x=q.x+Math.sin(a)*od,z=q.z+Math.cos(a)*od,g=W.grunt(x,z,y+.4),p=(k,d,r)=>brak(x+Math.sin(k)*d,z+Math.cos(k)*d,r,g,q);if(Math.abs(g-y)>.9)continue;let k=brak(x,z,.74,g,q)*9+p(a,1.14,.30)*7+p(a+Math.PI,1.14,od<1.2?-.2:.28)*6+p(a+Math.PI/2,1.14,.26)*3+p(a-Math.PI/2,1.14,.26)*3+od*.13+Math.ceil(i/2)*.035;for(let j=1;j<6&&od>1.2;j++){const t=j/6;k+=brak(mix(q.x,x-Math.sin(a)*1.14,t),mix(q.z,z-Math.cos(a)*1.14,t),.05,y,q)*4}if(k<naj){naj=k;m={x:+x.toFixed(3),y:+g.toFixed(3),z:+z.toFixed(3),k:+a.toFixed(4)}}}
      miejsceKoszt=naj;return m},
    usadz(k,p,mnie){const q=k.npc?npc[k.npc]:mnie?null:osoby[k.nr],h=q?q.h:1.35;if(k.npc){zycie.stop(q);q.dom??={x:q.x,z:q.z,y:q.y,k:W.DRZWI[k.npc]?.k??q.k0};q.podl=p.y;q.siad=0;q.cel={x:p.x,z:p.z,k:p.k,y:p.y+podst(q)}}return{h:podst(q)+h*.19,y:p.y}},
    przedStolem(){$('mowa').hidden=true;przestan();aparat(false);ja.idzie=null;ja.patrzNa=null;palec=ciag=null;klaw.clear();pas()},
    siadam(s,m,i){ja.stol=s;const p=s.miejsce(i);ja.stolP={x:p.x,z:p.z,k:p.k,y:p.y};X.przeszkody.push(ja.stolO={x:m.x,z:m.z,r:.7,zywy:1})},
    wstaje(kto){for(const k of kto)if(k.npc)doDomu(npc[k.npc]);if(ja.stolO){const i=X.przeszkody.indexOf(ja.stolO);if(i>=0)X.przeszkody.splice(i,1);ja.stolO=null}},
    wolny(){if(ja.stol&&!ja.stol.zyje())ja.stol=null;const gra=new Set(litery.stoly().map(s=>(S.lit||{})[s.wl]?.g.id));if(ja.stol)gra.add(litery.gra()?.id);for(const id in npc)if((npc[id].siad||npc[id].cel)&&!npc[id].wraca&&!gra.has(id))doDomu(npc[id])},
    siega(id,s){if(npc[id])npc[id].siega=s}};
}
let miejsceKoszt=0;const PI2=Math.PI*2,doDomu=q=>{if(!q||!q.dom)return;q.siad=0;q.wraca=1;q.cel={...q.dom}};
/* krok mieszkańca do stołka albo z powrotem pod dom */
function podejdz(q,dt){const c=q.cel,a=c.x-q.x,b=c.z-q.z,d=Math.hypot(a,b);if(q.siega>0)q.siega-=dt;if(!q.siad&&d>.04){const s=Math.min(d,1.5*dt);q.x+=a/d*s;q.z+=b/d*s;q.krok+=s*2.7/q.h;q.k=obrot(q.k,d>.3?Math.atan2(a,b):c.k,1-Math.exp(-dt*7));q.y=mix(q.y,W.grunt(q.x,q.z,q.y+.3),1-Math.exp(-dt*10));return Math.min(1,d*3)}
  if(q.wraca){q.y=mix(q.y,c.y,1-Math.exp(-dt*8));q.k=obrot(q.k,c.k,1-Math.exp(-dt*5));if(Math.abs(q.y-c.y)<.02){Object.assign(q,{x:c.x,z:c.z,y:c.y,k0:c.k,wraca:0,cel:null,dom:null})}return 0}
  q.siad=1;q.y=mix(q.y,c.y,1-Math.exp(-dt*7));q.k=obrot(q.k,c.k,1-Math.exp(-dt*6));return 0}

/* ---------- notes ---------- */
let strona='slowa',notesByl='';
const STRONY={slowa:'Słowa',litery:'Litery',zadania:'Zadania',plecak:'Plecak',mapa:'Mapa',sledztwo:'Śledztwo',pokoj:'Pokój'};
function notes(s=strona){
  if(!gram||P.intro<2)return;klaw.clear();aparat(false);strona=s;const k=el('div','ksiega'),z=el('div','zakladki'),c=el('div','kartka');z.setAttribute('role','tablist');for(const n in STRONY){const b=el('button','',STRONY[n]);b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-selected',n===s);b.onclick=()=>notes(n);z.append(b)}
  const x=el('button','zamknij','✕');x.type='button';x.setAttribute('aria-label','Zamknij notes');x.onclick=()=>$('notes').hidden=true;c.append(x);({litery(){litery.strona(c)},slowa(){const l=Object.keys(P.slowa).reverse();c.append(el('h2','',`Moje słowa: ${l.length}`));if(!l.length)c.append(el('p','','Zrób zdjęcie i kliknij małe znaki ×.'));const u=el('ul','album');for(const es of l){const li=el('li'),b=el('button');b.type='button';if(foty[es]){const i=el('img');i.src=foty[es];i.alt='';b.append(i)}else{const r=Object.values(RZECZY).concat(Object.values(NARZEDZIA)).find(r=>r[0]===es);b.append(el('i','',r?r[2]:'✎'))}b.append(esB(es),el('span','',P.slowa[es]));b.title='Posłuchaj';b.onclick=()=>czytaj(es);li.append(b);u.append(li)}c.append(u)},
   zadania(){c.append(el('h2','','Co można robić'));const u=el('ul','lista'),d=(zr,t,es)=>{const li=el('li',zr?'zrob':'');li.append(el('span','',zr?'✓':'○'));if(es)li.append(esB(es));li.append(el('span','',t));u.append(li)},e=S.domy[nr].etap;
     d(P.narz.includes('hacha'),'Odbierz siekierę i kilof od Pedra (warsztat na wschód od rynku)');d(P.narz.includes('azada'),'Odbierz motykę i nasiona od Maríi (mleczarnia przy rynku)');d(P.narz.includes('cana'),'Odbierz wędkę od Mariny (przystań na dole kanionu)');d(e>=8,e<8?`Zbuduj dom: teraz ${W.CZESCI[e][1]} (działka z Twoim imieniem przy drodze)`:'Dom gotowy');{const n=Object.keys(P.slowa).length;d(n>=60,`Poznaj 60 słów (masz ${n})`)};d(P.lit.poz>5,`Wygraj w litery na każdym poziomie, od A1 do C2 (teraz ${POZ[Math.min(5,P.lit.poz)]}). Zagrasz z każdą osobą we wsi.`);d(S.fab.gotowe.length>=10,`Odzyskaj słowa z szyldów: ${S.fab.gotowe.length} z 10. Można też tego nie robić i po prostu tu mieszkać.`);c.append(u)},
   plecak(){c.append(el('h2','',`Plecak i ${P.monety} monet`));const nr2=el('div','rzad');for(const n of P.narz)nr2.append(gzik(NARZEDZIA[n][1],()=>{zamknij();wybierz(n)},n===ja.narz?'wazny':'',NARZEDZIA[n][0]));c.append(nr2);const u=el('ul','lista');let n=0;for(const i in P.plecak)if(P.plecak[i]>0){n++;const [es,pl,e,cc]=RZECZY[i],li=el('li');li.append(el('span','',e),esB(es),el('span','',`${pl} ×${P.plecak[i]}, Lola da po ${cc}`));u.append(li)}for(const i in P.nasiona)if(P.nasiona[i]>0){n++;const li=el('li');li.append(el('span','','🌱'),el('span','',`nasiona: ${RZECZY[i][1]} ×${P.nasiona[i]}`),gzik(ja.nasiono===i?'Wybrane':'Siej te',()=>{ja.nasiono=i;notes()}));u.append(li)}for(const i in P.meble)if(P.meble[i]>0){n++;const li=el('li');li.append(el('span','','🪑'),esB(W.MEBLE[i][0]),el('span','',`${W.MEBLE[i][1]} ×${P.meble[i]}`),gzik('Ustaw w domu',()=>wezMebel(i)));u.append(li)}if(!n)c.append(el('p','','Pusto. Wszystko przed Tobą.'));c.append(u)},
   mapa(){c.append(el('h2','','Villaluna'),mapa())},
   sledztwo(){const f=S.fab;c.append(el('h2','','Dlaczego nie ma słów?'));if(!f.gotowe.length)c.append(el('p','','Szyldy są puste. Obejrzyjcie szyld, zapytajcie mieszkańca i powiedzcie brakujące słowo.'+(para().length>1?' Przy każdym szyldzie jedna osoba widzi litery, a druga słyszy opis.':'')));
     for(const i of f.gotowe){const s=HASLA[i],d=el('div','trop');d.append(esB(s.es),el('p','',`${LUDZIE[s.kto].i}: ${s.wsp[1]}`),el('p','',`Ślad: ${s.slad[1]}`));c.append(d)}
     if(f.gotowe.length>=5&&f.rozm<F.rozmowa.length)c.append(el('p','','Maga Luz wie więcej, niż mówi. Porozmawiajcie z nią o tamtej nocy.'));
     if(f.gotowe.length>=10&&f.rozm>=F.rozmowa.length&&f.wn<F.wnioski.length){const q=F.wnioski[f.wn];c.append(el('h3','',q.q));const r=el('div','rzad');q.odp.forEach((t,o)=>{const b=gzik(t,()=>zrob('wniosek',{o}),f.odp[nr]===o?'wazny':'');r.append(b)});c.append(r);if(f.odp[nr]!==undefined)c.append(el('p','','Czekamy na odpowiedź drugiej osoby.'))}
     if(f.wn>=F.wnioski.length)c.append(el('p','',f.final?'Rozdział 1 jest skończony.':'Idźcie na rynek, do pustej tablicy za fontanną.'))},
   pokoj(){c.append(el('h2','','Pokój i ustawienia'));const o=obecni();c.append(el('p','','W domu cioci: '+o.map(imie).join(', ')));if(!gosc()){if(!Siec.rola())c.append(gzik('Zaproś drugą osobę',()=>{zaprosPokoj();notes('pokoj')},'wazny'));else c.append(kodPole())}else c.append(el('p','','Kod pokoju: '+Siec.kod()));const r=el('div','rzad');r.append(gzik(Muzyka.wlaczona()?'Wyłącz muzykę':'Włącz muzykę',()=>{Muzyka.przelacz();notes('pokoj')}),gzik(SR&&!P.bezGlosu?'Odpowiadam ręką':'Odpowiadam głosem',()=>{P.bezGlosu=SR&&!P.bezGlosu?1:0;zapisz();notes('pokoj')}),...(Siec.rola()&&Glos.moze()?[gzik(Glos.wlaczony()?'Zakończ rozmowę głosową':'Rozmawiaj głosowo (V)',()=>{Glos.przelacz();setTimeout(()=>notes('pokoj'),600)},'wazny')]:[]),...(dotyk?[]:[gzik(P.ciagMysz?'Rozglądaj się samym ruchem myszy':'Rozglądaj się z wciśniętym przyciskiem',()=>{P.ciagMysz=P.ciagMysz?0:1;zapisz();notes('pokoj')})]),gzik('Wróć do domu cioci',()=>{zamknij();if(ja.jask)wyjdzZJaskini();[ja.x,ja.z]=wCioci(.2,2.2);ja.y=W.grunt(ja.x,ja.z)}));c.append(r,el('p','',(dotyk?'Drążek: chodzenie. Przesuwanie palcem: rozglądanie. ':'WASD: chodzenie, Shift: bieg, spacja: skok. Ruch myszy: rozglądanie. ')+'Kliknij osobę albo rzecz, żeby coś z nią zrobić. Jeśli stoi dalej, sama postać do niej podejdzie. Narzędzia wchodzą do ręki same. Aparat i notes są w rogu.'+(dotyk?'':' Skróty: C aparat, N notes, M mapa, Esc zamknij.')),(()=>{const a=el('a','','Wróć do pozostałych gier');a.href='/';return a})())}})[s]();
  c.prepend(z);k.append(c);const pw=strona===notesByl?karty.notes.prz:0;notesByl=strona;$('notes').replaceChildren(k);$('notes').hidden=false;if(pw)setTimeout(()=>{karty.notes.prz=pw;karty.notes.brudna=true});
}
const link=()=>location.href.split(/[?#]/)[0]+'#'+Siec.kod();
function kodPole(){const d=el('p','');d.append('Kod: ');const b=el('b','litery',Siec.kod());d.append(b,' ',gzik('Kopiuj link',e=>{const t=e.target;(navigator.clipboard?navigator.clipboard.writeText(link()):Promise.reject()).then(()=>t.textContent='Skopiowane',()=>t.replaceWith(el('span','',link())))}));return d}
function zaprosPokoj(){wspolny=wspolny||Siec.losowy();trwale('pokoj',wspolny);Siec.start('host',wspolny);glosPrzycisk()}
/* mapa rysowana z wysokości terenu, jak szkic ołówkiem i farbą */
let mapaT=null;function mapa(){const n=360,m=285,K=X.SW;if(!mapaT){mapaT=el('canvas');mapaT.width=n;mapaT.height=m;const g=mapaT.getContext('2d'),d=g.createImageData(n,m);for(let j=0;j<m;j++)for(let i=0;i<n;i++){const x=K.x+i/n*K.w,z=K.z+j/m*K.d,h=W.ziemia(x,z),s=h-W.ziemia(x-1.5,z-1.5),mo=h<X.MORZE&&z<-40,rz=Math.abs(x-X.srodekKan(z))<6&&z>-70,dr=X.odLinii(x,z,X.ZEJSCIE)[0]<2||X.DROGI.some(l=>X.odLinii(x,z,l)[0]<2.2);let c=mo||rz?[126,178,204]:dr?[226,200,146]:h<-3?[222,160,104]:[190,208,142];const q=1+kl(s*.12,-.28,.28);const o=(j*n+i)*4;for(let a=0;a<3;a++)d.data[o+a]=kl(c[a]*q,0,255);d.data[o+3]=255}g.putImageData(d,0,0)}
  const c=el('canvas');c.id='mapa';c.width=n*2.5;c.height=m*2.5;const g=c.getContext('2d');g.drawImage(mapaT,0,0,c.width,c.height);const p=(x,z)=>[(x-K.x)/K.w*c.width,(z-K.z)/K.d*c.height];g.textAlign='center';g.lineJoin='round';const nap=(t,x,z,k='#2b2a33',s=25)=>{const [a,b]=p(x,z);g.font=`700 ${s}px Caveat,cursive`;g.lineWidth=5;g.strokeStyle='#f7efdcdd';g.strokeText(t,a,b);g.fillStyle=k;g.fillText(t,a,b)};
  for(const [t,x,z] of [['Rynek',0,3],['Ciocia Rosa',-52,8],['Pole',-42,66],['Jaskinia',-107,94],['Las',-88,60],['Warsztat',36,20],['Latarnia',152,-38],['Młyn',140,60],['Most',90,28],['Przystań',66,-64],['Lawenda',48,-9],['Studnia',-8,74]])nap(t,x,z);const [mx,mz,,]=DZIALKI[nr];nap('Mój dom',mx,mz+3,'#1c4f9c');
  const kr=(x,z,t,k)=>{const [a,b]=p(x,z);g.fillStyle=k;g.beginPath();g.arc(a,b,9,0,7);g.fill();g.lineWidth=3;g.strokeStyle='#fff';g.stroke();nap(t,x,z-6,k,28)};for(const i in osoby)if(!osoby[i].wj)kr(osoby[i].x,osoby[i].z,imie(i),'#1c4f9c');const [q,r]=ja.jask?[W.JAMA.x,W.JAMA.z]:[ja.x,ja.z];kr(q,r,'Ja','#a43a22');c.setAttribute('aria-label','Mapa okolicy');return c}

/* ---------- sterowanie ---------- */
const klaw=new Set(),dr={x:0,y:0},KL={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d',KeyW:'w',KeyS:'s',KeyA:'a',KeyD:'d',ShiftLeft:'b',ShiftRight:'b'};
addEventListener('keydown',e=>{
  if(!gram||/^(INPUT|TEXTAREA)$/.test(e.target.tagName)&&e.key!=='Escape')return;if(e.key==='Escape'){if(!$('polaroid').hidden)schowajZdj();zamknij();if(ja.ap)aparat(false);if(ja.mebel)odlozWidmo();return}
  if(otwarte()){if(!$('mowa').hidden&&/^[1-9]$/.test(e.key)){const b=$('mowa').querySelectorAll('.odp button')[e.key-1];if(b)b.click()}if(e.code==='KeyN'&&!$('notes').hidden)$('notes').hidden=true;return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;const k=KL[e.code];if(k){e.preventDefault();klaw.add(k)}if(e.repeat)return;
  if(e.code==='Space'){e.preventDefault();if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();return skacz()}
  if(e.code==='KeyE'||e.key==='Enter'&&e.target===document.body)akcja();else if(e.code==='KeyC'||e.code==='KeyF')aparat(!ja.ap);else if(e.code==='KeyN'||e.key==='Tab'){e.preventDefault();notes()}else if(e.code==='KeyM')notes('mapa');else if(e.code==='KeyV'&&Siec.rola())Glos.przelacz();else if(/^[1-7]$/.test(e.key)){const n=doReki()[e.key-1];if(n)wybierz(n)}});
addEventListener('keyup',e=>klaw.delete(KL[e.code]));addEventListener('blur',()=>klaw.clear());
/* skok */
function skacz(){if(!gram||otwarte()||ja.siedzi||ja.ap||ja.sk>0||ja.vs)return;ja.vs=4.7;DZ.krok(wewn()?'wnetrze':'')}
function akcja(){if(!gram||otwarte())return;if(ja.ap)return zdjecie();if(P.intro===1)return aparat(true);if(wedka&&wedka.jest)return ciagnij();if(oferta)uzyj(oferta)}
/* klikanie rzeczy: co jest pod palcem albo kursorem */
function celuj(px,py){
  promien.setFromCamera(new THREE.Vector2(px/innerWidth*2-1,1-py/innerHeight*2),kam);const o=promien.ray.origin,d=promien.ray.direction;wsk={o,d,z:null,w:null};
  if(ja.jask){const t=(.6-o.y)/d.y;wsk.z={x:o.x+d.x*t,z:o.z+d.z*t}}
  else for(let t=.6;t<34;t+=t<7?.25:.5){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t,g=W.ziemia(x,z);if(g<X.MORZE-.5&&z<-55&&y<=X.MORZE){wsk.w={x,z,y:X.MORZE,r:'morze'};break}if(z>-60&&Math.abs(x-X.srodekKan(z))<8){const l=X.lustroRzeki(z);if(g<l-.25&&y<=l){wsk.w={x,z,y:l,r:'rzeka'};break}}if(y<=g){wsk.z={x,z};break}}
  try{return szukaj()}finally{wsk=null}
}
function uzyj(o){ja.idzie=ja.praca=null;const c=o.c;if(c&&Math.hypot(c[0]-ja.x,c[1]-ja.z)>c[2]){const zas=Math.max(1.05,c[2]*.86),tr=droga(c[0],c[1],zas);if(!tr&&ja.jask)return kartka('Skały zagradzają drogę. Rozbij najpierw bliższe.');ja.idzie={o,tr:tr||[],x:c[0],z:c[1],zas,t:0,st:0,bok:0,str:1,prob:0,px:ja.x,pz:ja.z};return}
  if(c){const k=Math.atan2(c[0]-ja.x,c[1]-ja.z);if(ja.jask)ja.k=k;else if(Math.abs(Math.atan2(Math.sin(k-ja.k),Math.cos(k-ja.k)))>.3)ja.zwrot={x:c[0],z:c[1],t:.5}}o.f();if(o.dalej&&o.dalej())ja.praca=o}
/* rzecz, z którą nic się nie robi, też odpowiada: słowem albo podpowiedzią */
function opowiedz(){const wn=wewn(),r=promien.ray;let n=null,naj=0;for(const c of X.cele){if(c.wn?c.wn!==wn:wn&&!c.duzy)continue;const l=_w.copy(c.p).sub(r.origin).dot(r.direction);if(l<.3||!c.duzy&&l>Math.min(40,c.dal||60))continue;const q=r.distanceToPoint(c.p),R=Math.max(c.r*1.1,l*.03);if(q>R||!c.duzy&&zasloniety(c.p,c))continue;const s=1.2-q/R*.6-Math.min(.5,c.r/l*.5);if(s>naj){naj=s;n=c}}
  if(!n)return false;if(zna(n.es))kartka(n.pl,n.es,3200);else if(P.narz.includes('camara'))kartka('Nie znasz jeszcze tego słowa. Wyciągnij aparat i zrób zdjęcie.');return true}
function klik(px,py){if(!gram||otwarte())return;if(ja.ap)return zdjecie();if(wedka&&wedka.jest)return ciagnij();promien.setFromCamera(new THREE.Vector2(px/innerWidth*2-1,1-py/innerHeight*2),kam);if(!ja.jask&&oferta&&karty.metka.traf(promien))return uzyj(oferta);const o=celuj(px,py);if(o)return uzyj(o);ja.idzie=ja.praca=null;if(!ja.jask)opowiedz()}
/* rozglądanie: widok obraca się tam, dokąd idzie mysz albo palec; kursor przy bocznej krawędzi obraca dalej */
/* mysz złapana przez grę: kursor rysuje gra i nie da się nim wyjechać za okno; ramki, które tego zabraniają, dostają zwykły kursor */
const zlap={moge:null,chce:false,x:0,y:0,od:0};
const zlapana=()=>document.pointerLockElement===X.plotno;
function zlapMysz(){if(dotyk||!gram||P.ciagMysz||zlapana()||zlap.moge===false||!X.plotno.requestPointerLock)return;zlap.chce=true;try{const r=X.plotno.requestPointerLock();if(r&&r.catch)r.catch(()=>{if(zlap.moge===null)zlap.moge=false})}catch{zlap.moge=false}}
document.addEventListener('pointerlockerror',()=>{if(zlap.moge===null)zlap.moge=false});
document.addEventListener('pointerlockchange',()=>{const z=zlapana();document.body.classList.toggle('zlapana',z);$('kursor').hidden=!z;if(z){zlap.moge=true;if(mysz){zlap.x=mysz.x;zlap.y=mysz.y}else{zlap.x=innerWidth/2;zlap.y=innerHeight/2}mysz={x:zlap.x,y:zlap.y};if(!zlap.mow){zlap.mow=1;kartka('Mysz zostaje w grze. Klawisz Esc ją uwalnia, kliknięcie łapie znowu.',null,5200)}}else{mysz=null;palec=ciag=null;if(zlap.chce)zamknij()}zlap.chce=z});
/* zdarzenie myszy w miejscu narysowanego kursora */
const gdzie=e=>zlapana()?{x:zlap.x,y:zlap.y}:{x:e.clientX,y:e.clientY};
let palec=null,mysz=null;const CZUL=.0036,brzegiem=dt=>{if(zlapana()){const k=$('kursor');if(!otwarte()&&!ja.jask&&czas.value-zlap.od>.25&&!zlap.nad&&!(zlap.x>innerWidth*.78&&zlap.y>innerHeight*.68)){const e=1-Math.exp(-dt*2.2);zlap.x=mix(zlap.x,innerWidth/2,e);zlap.y=mix(zlap.y,innerHeight/2,e);mysz={x:zlap.x,y:zlap.y}}k.style.transform=`translate(${zlap.x}px,${zlap.y}px)`;return}if(!mysz||zlap.moge||P.ciagMysz||ja.jask||otwarte())return;const u=mysz.x/innerWidth,z=.07,s=u<z?u/z-1:u>1-z?(u-1)/z+1:0;if(s){ja.k-=s*Math.abs(s)*2.4*dt*(ja.ap?mix(.8,.3,ja.zoom):1)}};const patrz=(a,b,s)=>{const q=s*(ja.ap?mix(.8,.3,ja.zoom):1);ja.k-=a*q;ja.g=kl(ja.g-b*q,-1.35,1.35)};
/* kartki w łapach */
const karty={},gUI=new THREE.Group(),promien=new THREE.Raycaster(),scenaKart=new THREE.Scene();scenaKart.add(gUI);const kieszen=stworzKieszen(gUI,{ap:$('bAparat'),no:$('bNotes')});
{const k=(n,s,st,W0,H0,o)=>{const q=karty[n]=new Karta(s,st,W0,H0,o);return q},pion=innerWidth<innerHeight;
 gUI.add(k('notes',$('notes'),'notes',pion?820:1340,pion?1360:960,{zam:1,minH:pion?1360:960}).m,k('arkusz',$('arkusz'),'papier',pion?760:860,pion?1180:960,{}).m,k('polaroid',$('polaroid'),'foto',pion?760:980,1100,{mg:34}).m,k('slip',$('karteczki'),'papier',620,460,{mg:26,rzad:24,sk:1.2}).m);
 const od=el('div'),kw=el('div');karty.odp=new Karta(od,'papier',pion?760:900,pion?900:760,{mg:30,rzad:22});karty.dymek=new Karta(kw,'dymek',760,620,{mg:40,rzad:21,es:52});gUI.add(karty.odp.m);karty.litery=new Karta($('litery'),'papier',pion?900:820,pion?620:760,{mg:26,sk:pion?1.12:1});gUI.add(karty.litery.m);karty.metka=new Karta($('metka'),'metka',430,300,{mg:20,rzad:18,es:60,sk:1.25});gUI.add((karty.napis=new Karta($('napis'),'papier',620,300,{mg:24,rzad:20,sk:1.15,es:46})).m);karty.wizja=new Karta($('wizja'),'wizja',1100,620,{es:84,rzad:19,sk:1.45});scenaKart.add(karty.dymek.m,karty.metka.m,karty.wizja.m)}
const gornaKarta=()=>!$('polaroid').hidden?karty.polaroid:!$('arkusz').hidden?karty.arkusz:!$('notes').hidden?karty.notes:!$('litery').hidden?karty.litery:!$('mowa').hidden?karty.odp:null;
let mowaE=null;
function ulozKarty(t,dt){
  const f=Math.tan(kam.fov*Math.PI/360)/Math.tan(31*Math.PI/180);gUI.scale.set(f,f,1);gUI.position.copy(kam.position);gUI.quaternion.copy(kam.quaternion);const vh=.7211,vw=vh*kam.aspect,pion=kam.aspect<1,jas=mix(.97,.86,ja.jask?1:poraTeraz.noc);
  const kl0=$('mowa').hidden?null:$('mowa').querySelector('.odpowiedzi');if(kl0!==mowaE){mowaE=kl0;karty.odp.s=kl0||el('div');karty.dymek.s=$('mowa').querySelector('.kwestia')||el('div');for(const k of [karty.odp,karty.dymek]){k.prz=0;k.brudna=true;if(kl0)new MutationObserver(()=>{k.brudna=true}).observe(k.s,{childList:true,subtree:true,characterData:true,attributes:true});for(const z of ['focusin','focusout'])k.s.addEventListener(z,()=>k.brudna=true)}}
  if($('mowa').hidden){karty.odp.m.visible=karty.dymek.m.visible=false}
  const st=(k,szer,x,y,rx,rz,kotw)=>{const w0=k.odswiez();k.od=w0?Math.min(1,(k.od||0)+dt*3.2):0;if(!w0)return;const h=szer*k.wys,e=1-Math.pow(1-k.od,3);k.m.scale.set(szer,h,1);k.m.position.set(x,(kotw==='dol'?y+h/2:kotw==='gora'?y-h/2:y)-(1-e)*.5,-.6);k.m.rotation.set(rx,0,rz);k.m.material.color.setScalar(jas)};
  const zm=(k,s)=>Math.min(s,vh*.94/Math.max(.1,k.wys));
  st(karty.notes,zm(karty.notes,vw*(pion?.95:.74)),0,0,-.05,0);st(karty.arkusz,zm(karty.arkusz,pion?vw*.92:.52),0,0,-.05,.008);st(karty.polaroid,zm(karty.polaroid,pion?vw*.92:.62),0,0,-.04,-.02);
  if(!$('mowa').hidden)pion?st(karty.odp,Math.min(vw*.94,vh*.5/Math.max(.1,karty.odp.wys)),0,-vh/2+.012,-.12,.006,'dol'):st(karty.odp,Math.min(vw*.40,vh*.72/Math.max(.1,karty.odp.wys)),vw*(ja.patrzNa?.27:0),-vh/2+.03,-.06,-.012,'dol');
  if(!$('litery').hidden)pion?st(karty.litery,Math.min(vw*.97,vh*.245/Math.max(.1,karty.litery.wys)),0,-vh/2+.006,-.03,0,'dol'):st(karty.litery,Math.min(vw*.31,vh*.42/Math.max(.1,karty.litery.wys)),-vw/2+Math.min(vw*.31,vh*.42/Math.max(.1,karty.litery.wys))/2+.014,vh/2-.014,-.04,.006,'gora');else karty.litery.odswiez();
  const dol=!$('notes').hidden&&!pion;$('dotykowe').classList.toggle('schowane',otwarte());kieszen.uloz(vw,vh,dt,t/1000,{pion,zakryte:!gram||otwarte(),ap:ja.ap,wzywa:P.intro===1&&!ja.ap?'ap':'',jasno:mix(1,.62,ja.jask?1:poraTeraz.noc)});st(karty.slip,dol?.30:pion?vw*.62:.30,(!pion&&litery.przyStole()?1:-1)*(vw/2-(pion?vw*.33:.165)),dol?-vh/2+.03:vh/2-.02,0,.02,dol?'dol':'gora');st(karty.napis,pion?vw*.7:.36,0,-vh/2+(pion?.15:.022),0,-.006,'dol');
  // dymek nad mieszkańcem, metka na rzeczy, wizja w powietrzu
  const swiatowa=(k,x,y,z,mn,a=1,kw='srodek')=>{if(!k.odswiez())return;_v.set(x,y,z);const d=Math.max(.8,_v.distanceTo(kam.position)),w0=mn*d*f,h=w0*k.wys;k.m.scale.set(w0,h,1);k.m.quaternion.copy(kam.quaternion);k.m.position.copy(_v);if(kw==='dol')k.m.position.y+=h/2;k.m.material.opacity=a;k.m.material.color.setScalar(jas)};
  const q=npc[ja.rozmowca];if(!$('mowa').hidden&&q&&karty.dymek.s.childElementCount)swiatowa(karty.dymek,q.x,q.y+q.h+.06,q.z,pion?.56:.62,1,'dol');else karty.dymek.m.visible=false;
  const o=oferta&&!$('metka').hidden&&($('napis').hidden||oferta.czyn!=='Porozmawiaj')?oferta.p||[ja.x+Math.sin(ja.k)*1.7,(ja.jask?1.6:ja.y+ja.oczy+Math.tan(kl(ja.g,-1,1))*1.7-.25),ja.z+Math.cos(ja.k)*1.7]:null;if(o){const e=ja.jask?0:.5;const d=1-Math.min(.5,.55/Math.max(.6,Math.hypot(o[0]-kam.position.x,o[2]-kam.position.z)));swiatowa(karty.metka,mix(kam.position.x,o[0],ja.jask?1:d),mix(kam.position.y,o[1],ja.jask?1:d)-(ja.jask?-1.2:.12),mix(kam.position.z,o[2],ja.jask?1:d),(pion?.34:.27)*(ja.jask?.8:1))}else karty.metka.m.visible=false;
  if(!$('wizja').hidden){if(!wizP){const g=ja.jask?0:.12;wizP={t:0,p:ja.jask?[ja.x,2.4,ja.z-2.4]:[ja.x+Math.sin(ja.k)*5,ja.y+ja.oczy+.9,ja.z+Math.cos(ja.k)*5]}}wizP.t+=dt;swiatowa(karty.wizja,...wizP.p,pion?.46:.9,Math.min(1,wizP.t*1.2))}else{wizP=null;karty.wizja.m.visible=false}
  scenaKart.updateMatrixWorld();
}
let wizP=null;
const tknij=(x,y)=>{promien.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),kam);const k=gornaKarta();if(!k)return;const r=k.traf(promien);if(!r){if(k===karty.notes)$('notes').hidden=true;return}if(r.b){if(r.b.tagName==='INPUT')r.b.focus();else r.b.click()}};
let ciag=null;
/* przy stole kliknięcia i przeciąganie należą do gry w litery, chyba że wskaźnik jest nad kartką */
const przyGrze=()=>litery.przyStole()&&$('arkusz').hidden&&$('notes').hidden,naKartce=m=>{promien.setFromCamera(new THREE.Vector2(m.x/innerWidth*2-1,1-m.y/innerHeight*2),kam);return karty.litery.traf(promien)};
X.plotno.addEventListener('pointerdown',e=>{if(!gram)return;if(przyGrze()){const m=gdzie(e);if(!naKartce(m)){if(!zlapana())try{X.plotno.setPointerCapture(e.pointerId)}catch{}ciag=null;return litery.dol(m,e.pointerId,e.pointerType!=='mouse')}ciag={id:e.pointerId,y:m.y,d:0};return}if(e.pointerType==='mouse'&&!zlapana())zlapMysz();const m=gdzie(e);if(otwarte()){ciag={id:e.pointerId,y:m.y,d:0};return}if(e.pointerType==='mouse'){if(e.button===2)return aparat(!ja.ap);palec={id:e.pointerId,x:m.x,y:m.y,d:0,my:1}}else if(!palec)palec={id:e.pointerId,x:e.clientX,y:e.clientY,d:0};if(!zlapana())try{X.plotno.setPointerCapture(e.pointerId)}catch{}});
X.plotno.addEventListener('pointerleave',()=>{if(!zlapana())mysz=null});X.plotno.addEventListener('pointermove',e=>{if(zlapana()&&e.pointerType==='mouse'){const a=e.movementX||0,b=e.movementY||0;if(Math.abs(a)+Math.abs(b)>600)return;/* przeglądarka czasem zgłasza skok o pół ekranu */zlap.x=kl(zlap.x+a,2,innerWidth-2);zlap.y=kl(zlap.y+b,2,innerHeight-2);zlap.od=czas.value;const m={x:zlap.x,y:zlap.y};mysz=m;if(przyGrze()&&!ciag){const k=naKartce(m);if(k&&!litery.test().chw)return lapa(k.b?'palec':'');return litery.ruch(m,e.pointerId,false)}if(ciag){const d=ciag.y-m.y;ciag.d+=Math.abs(d);ciag.y=m.y;const k=gornaKarta();if(k&&ciag.d>8)k.przewin(d*2)}else if(!otwarte()&&!ja.jask)patrz(a,b,CZUL);if(palec)palec.d+=Math.abs(a)+Math.abs(b);return}const m0=mysz;mysz=e.pointerType==='mouse'?{x:e.clientX,y:e.clientY}:null;if(ciag&&ciag.id===e.pointerId){const d=ciag.y-e.clientY;ciag.d+=Math.abs(d);ciag.y=e.clientY;const k=gornaKarta();if(k&&ciag.d>8)k.przewin(d*2);return}if(przyGrze()){const m={x:e.clientX,y:e.clientY},my=e.pointerType==='mouse',k=my&&!litery.test().chw?naKartce(m):null;if(k)return lapa(k.b?'palec':'');return litery.ruch(m,e.pointerId,!my)}if(otwarte()){if(e.pointerType==='mouse'){promien.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),kam);const k=gornaKarta(),t=k&&k.traf(promien);X.plotno.style.cursor=t&&t.b?'pointer':''}return}if(mysz&&m0&&!P.ciagMysz&&!zlap.moge&&!ja.jask)patrz(mysz.x-m0.x,mysz.y-m0.y,CZUL);if(!palec||palec.id!==e.pointerId)return;const a=e.clientX-palec.x,b=e.clientY-palec.y;palec.d+=Math.abs(a)+Math.abs(b);palec.x=e.clientX;palec.y=e.clientY;if(!ja.jask&&(palec.d>=9||palec.rusza)&&(!palec.my||P.ciagMysz)){palec.rusza=1;patrz(a,b,palec.my?5.4/Math.max(700,innerHeight):4.9/Math.max(500,innerHeight))}});
X.plotno.addEventListener('pointerup',e=>{const m=gdzie(e);if(przyGrze()&&!ciag)return litery.gora(m,e.pointerId);if(zlapana()&&!ciag){const b=[$('bNotes'),$('bAparat'),$('schowajAp'),$('spust')].find(b=>{const r=b.getBoundingClientRect();return r.width&&m.x>=r.left&&m.x<=r.right&&m.y>=r.top&&m.y<=r.bottom});if(b){palec=null;return b.click()}}if(ciag&&ciag.id===e.pointerId){const d=ciag.d;ciag=null;if(d<=8)tknij(m.x,m.y);return}if(!palec||palec.id!==e.pointerId)return;const p=palec;palec=null;X.plotno.style.cursor='';if(p.d<9)klik(m.x,m.y)});X.plotno.addEventListener('pointercancel',e=>{if(przyGrze())litery.gora(gdzie(e),e.pointerId,true);palec=ciag=null});X.plotno.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(!gram)return;if(przyGrze())return litery.kolko(e.deltaY);if(otwarte()){const k=gornaKarta();if(k)k.przewin(Math.sign(e.deltaY)*110);return}if(ja.ap)ja.zoom=kl(ja.zoom-Math.sign(e.deltaY)*.12)},{passive:true});
const dz=$('drazek'),gal=dz.firstElementChild,ster=e=>{const r=dz.getBoundingClientRect();let a=(e.clientX-r.left-r.width/2)/42,b=(e.clientY-r.top-r.height/2)/42;const l=Math.hypot(a,b);if(l>1){a/=l;b/=l}dr.x=a;dr.y=b;gal.style.transform=`translate(${a*36}px,${b*36}px)`},pusc=()=>{dr.x=dr.y=0;gal.style.transform=''};
dz.addEventListener('pointerdown',e=>{dz.setPointerCapture(e.pointerId);ster(e)});dz.addEventListener('pointermove',e=>{if(dz.hasPointerCapture(e.pointerId))ster(e)});dz.addEventListener('pointerup',pusc);dz.addEventListener('pointercancel',pusc);
$('bAparat').onclick=()=>aparat(true);$('bSkok').onpointerdown=e=>{e.preventDefault();skacz()};$('spust').onclick=()=>{if(ja.ap)zdjecie()};$('schowajAp').onclick=()=>aparat(false);$('bNotes').onclick=()=>$('notes').hidden?notes():$('notes').hidden=true;
function pokazUi(){$('dotykowe').hidden=!gram;pas();glosPrzycisk()}

/* ---------- ruch ---------- */
function wolno(x,z,nx,nz){const y=ja.y,g=W.grunt(nx,nz,y),d=Math.hypot(nx-x,nz-z);if(g-y>.55)return false;if(nx<-196||nx>236||nz<-100||nz>236)return false;const most=g>W.ziemia(nx,nz)+.05;if(!most){const g0=W.grunt(x,z,y),r=g-g0;/* w dół wolno tylko po takim zboczu, po którym da się też wrócić; z progu i podestu można zejść */if(d>1e-5&&Math.abs(r)/d>1.25&&!(r<0&&r>-.6&&g0>W.ziemia(x,z)+.05))return false;if(g<X.MORZE-.55)return false;if(Math.abs(nx-X.srodekKan(nz))<8.5&&nz>-66&&g<X.lustroRzeki(nz)-.95&&g<W.ziemia(x,z))return false}return true}
function odbij(x,z,prz=X.przeszkody){for(let i=0;i<2;i++){for(const p of prz){if(!p.r)continue;const a=x-p.x,b=z-p.z,r=p.r+.28;if(Math.abs(a)>r||Math.abs(b)>r)continue;const d=Math.hypot(a,b);if(d<r&&d>.001){x+=a/d*(r-d);z+=b/d*(r-d)}}
  for(const s of W.sciany){const u=s.x2-s.x1,v=s.z2-s.z1,t=kl(((x-s.x1)*u+(z-s.z1)*v)/(u*u+v*v)),a=x-s.x1-u*t,b=z-s.z1-v*t,r=s.r+.28,d=Math.hypot(a,b);if(d<r&&d>.001&&Math.abs(ja.y-W.ziemia(s.x1,s.z1))<6){x+=a/d*(r-d);z+=b/d*(r-d)}}}return[x,z]}
/* czy z tego miejsca da się odejść na 4 metry; liczone tylko wtedy, gdy ktoś idzie, a stoi w miejscu */
function wyjdzieStad(x0,z0,y0){const s=.35,y9=ja.y,byl=new Set(['0,0']),k=[[0,0,x0,z0,y0]];let ok=false;while(k.length&&byl.size<420&&!ok){const [i,j,x,z,y]=k.shift();for(let a=-1;a<2&&!ok;a++)for(let b=-1;b<2;b++){const q=(i+a)+','+(j+b);if(byl.has(q))continue;const nx=x0+(i+a)*s,nz=z0+(j+b)*s;ja.y=y;const [u,v]=odbij(nx,nz);if(Math.hypot(u-nx,v-nz)>.2||!wolno(x,z,nx,nz))continue;byl.add(q);if(Math.hypot(nx-x0,nz-z0)>4){ok=true;break}k.push([i+a,j+b,nx,nz,W.grunt(nx,nz,y)])}}ja.y=y9;return ok||byl.size>=420}
const slady=[];let utkOd=0;
function ratunek(l,pr,dt){const q=slady.at(-1);if(!q||Math.hypot(q[0]-ja.x,q[1]-ja.z)>2){slady.push([ja.x,ja.z,ja.y]);if(slady.length>14)slady.shift()}utkOd=l>.3&&pr<.5?utkOd+dt:Math.max(0,utkOd-dt*2);if(utkOd<1.6)return;utkOd=0;if(wyjdzieStad(ja.x,ja.z,ja.y))return;let c=null;while(slady.length&&!c){const p=slady.pop();if(Math.hypot(p[0]-ja.x,p[1]-ja.z)>1.2&&wyjdzieStad(...p))c=p}c??=[0,16,W.grunt(0,16)];[ja.x,ja.z,ja.y]=c;ja.vx=ja.vz=0;ja.idzie=null;kartka('Tędy nie ma przejścia. Wracasz kawałek na ścieżkę.')}
/* droga do klikniętej rzeczy: szukanie na siatce co 0,7 m, potem prostowanie zakrętów */
function droga(X1,Z1,zas){
  const s=.7,y0=ja.y,kl0=(i,j)=>i*1000+j,wez=new Map(),op=[],start={i:0,j:0,x:ja.x,z:ja.z,y:ja.y,g:0,o:null};start.f=Math.hypot(X1-ja.x,Z1-ja.z);const sx=(X1+ja.x)/2,sz=(Z1+ja.z)/2,zak=start.f/2+16,blis=X.przeszkody.filter(p=>p.r&&Math.abs(p.x-sx)<zak+p.r&&Math.abs(p.z-sz)<zak+p.r);op.push(start);wez.set(kl0(0,0),start);
  const krokOk=(a,x,z)=>{if(ja.jask)return J.stoi(mapaJ,S.jask.wyb,x,z)&&J.stoi(mapaJ,S.jask.wyb,(a.x+x)/2,(a.z+z)/2);ja.y=a.y;const [u,v]=odbij(x,z,blis);if(Math.hypot(u-x,v-z)>.10)return false;const [m,n]=odbij((a.x+x)/2,(a.z+z)/2,blis);return Math.hypot(m-(a.x+x)/2,n-(a.z+z)/2)<.10&&wolno(a.x,a.z,x,z)};
  let kon=null,ile=0;try{while(op.length&&ile++<2400){let b=0;for(let q=1;q<op.length;q++)if(op[q].f<op[b].f)b=q;const a=op.splice(b,1)[0];if(a.zam)continue;a.zam=1;if(Math.hypot(X1-a.x,Z1-a.z)<=zas*.96){kon=a;break}
    for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){if(!u&&!v)continue;const i=a.i+u,j=a.j+v,k=kl0(i,j),x=start.x+i*s,z=start.z+j*s,g=a.g+Math.hypot(u,v)*s,st=wez.get(k);if(st&&(st.zam||st.g<=g)||Math.abs(x-sx)>zak||Math.abs(z-sz)>zak||!krokOk(a,x,z))continue;const q={i,j,x,z,y:ja.jask?0:W.grunt(x,z,a.y),g,o:a,f:g+Math.hypot(X1-x,Z1-z)*1.15};wez.set(k,q);op.push(q)}}
    if(!kon)return null;const l=[];for(let q=kon;q;q=q.o)l.unshift(q);
    const w0=[],prosto=(a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.5);let c=a;for(let i=1;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;if(!krokOk(c,x,z))return false;c={x,z,y:ja.jask?0:W.grunt(x,z,c.y)}}return true};
    for(let i=0;i<l.length-1;){let j=Math.min(l.length-1,i+14);while(j>i+1&&!prosto(l[i],l[j]))j--;w0.push(l[j]);i=j}return w0}finally{ja.y=y0}
}
let krokD=0;
function idz(dt){
  if(ja.vs||ja.sk>0){ja.sk=(ja.sk||0)+ja.vs*dt;ja.vs-=12*dt;if(ja.sk<=0){ja.sk=ja.vs=0;ja.lad=1;DZ.krok(wewn()?'wnetrze':'')}}ja.lad=Math.max(0,(ja.lad||0)-dt*5);
  let a=0,b=0;if(!otwarte()){a=(klaw.has('d')?1:0)-(klaw.has('a')?1:0)+dr.x;b=(klaw.has('w')?1:0)-(klaw.has('s')?1:0)-dr.y}if(ja.idzie){const q=ja.idzie;while(q.tr.length>1&&Math.hypot(q.tr[0].x-ja.x,q.tr[0].z-ja.z)<.4)q.tr.shift();const cel=q.tr[0]||q,d0=Math.hypot(q.x-ja.x,q.z-ja.z),u=cel.x-ja.x,v=cel.z-ja.z;q.t+=dt;q.st+=dt;
    if(Math.hypot(a,b)>.15||otwarte()||ja.siedzi||ja.ap)ja.idzie=null;else if(d0<=q.zas){ja.idzie=null;uzyj(q.o)}else if(q.t>18||q.prob>7){ja.idzie=null;kartka('Nie mogę tam dojść prosto stąd. Podejdź kawałek.')}
    else{if(q.st>.5){if(Math.hypot(ja.x-q.px,ja.z-q.pz)<.45){q.bok=.8+q.prob*.15;q.str=-q.str;q.prob++}q.px=ja.x;q.pz=ja.z;q.st=0}let n=Math.atan2(u,v);if(!ja.jask)ja.k=obrot(ja.k,q.tr.length>1?n:Math.atan2(q.x-ja.x,q.z-ja.z),1-Math.exp(-dt*5));if(q.bok>0){q.bok-=dt;n+=q.str*1.35}const k0=ja.jask?Math.PI:ja.k;a=-Math.sin(n-k0);b=Math.cos(n-k0)}}
  const l=Math.hypot(a,b);if(l>1){a/=l;b/=l}
  if(ja.stol){ja.vx=ja.vz=0;return 0}
  if(ja.siedzi){const [x,z]=wCioci(...SIEDZ[nr%4]);ja.x=x;ja.z=z;ja.y=W.CIOCIA.y+.22;ja.oczy=1.28;return 0}
  const v=ja.jask?4.2:(klaw.has('b')||ja.idzie||dotyk&&l>.92?6.2:3.8)*(ja.ap?.4:1),t=1-Math.exp(-dt*10),kk=ja.jask?Math.PI:ja.k,s=Math.sin(kk),c=Math.cos(kk);ja.vx=mix(ja.vx,(s*b-c*a)*v,t);ja.vz=mix(ja.vz,(c*b+s*a)*v,t);let nx=ja.x+ja.vx*dt,nz=ja.z+ja.vz*dt;const x0=ja.x,z0=ja.z;
  if(ja.jask){const st=(x,z)=>J.stoi(mapaJ,S.jask.wyb,x,z);if(st(nx,nz)){ja.x=nx;ja.z=nz}else if(st(nx,ja.z))ja.x=nx;else if(st(ja.x,nz))ja.z=nz;ja.y=0;if(l>.1)ja.k=obrot(ja.k,Math.atan2(ja.vx,ja.vz),1-Math.exp(-dt*12))}
  else{[nx,nz]=odbij(nx,nz);if(wolno(x0,z0,nx,nz)){ja.x=nx;ja.z=nz}else if(wolno(x0,z0,nx,z0))ja.x=nx;else if(wolno(x0,z0,x0,nz))ja.z=nz;else if(!wolno(x0,z0,x0,z0)&&ja.dobre){[ja.x,ja.z,ja.y]=ja.dobre}ja.y=mix(ja.y,W.grunt(ja.x,ja.z,ja.y),1-Math.exp(-dt*14));if(l<.05)ja.dobre=[ja.x,ja.z,ja.y]}
  const pr=Math.hypot(ja.x-x0,ja.z-z0)/Math.max(dt,.001);ja.krok+=pr*dt*2.1;krokD+=pr*dt;if(!ja.jask)ratunek(l,pr,dt);if(krokD>1.5){krokD=0;DZ.krok(wewn()?'wnetrze':Math.abs(ja.z-X.MOST.z)<1.2&&ja.x>X.MOST.a&&ja.x<X.MOST.b?'most':'')}ja.oczy=mix(ja.oczy,1.45,1-Math.exp(-dt*6));return pr;
}
function kamera(pr){
  if(ja.jask){kam.position.set(ja.x,12.5,ja.z+6.4);kam.lookAt(ja.x,0,ja.z-.2)}else{kam.position.set(ja.x,ja.y+ja.oczy+(ja.sk||0)+(spokojnie?0:(ja.sk?0:Math.sin(ja.krok*2)*.02*Math.min(1,pr/2))-Math.sin((ja.lad||0)*Math.PI)*.05),ja.z);kam.lookAt(kam.position.x+Math.sin(ja.k)*Math.cos(ja.g),kam.position.y+Math.sin(ja.g),kam.position.z+Math.cos(ja.k)*Math.cos(ja.g))}
  const f=ja.jask?(innerWidth<innerHeight?58:42):(innerWidth<innerHeight?81:$('mowa').hidden?70:65)*(ja.ap?mix(.86,.3,ja.zoom):1);if(Math.abs(kam.fov-f)>.05){kam.fov=mix(kam.fov,f,.18);kam.updateProjectionMatrix()}kam.updateMatrixWorld();
}

/* ---------- światło według godziny ---------- */
const PG=[[0,'noc'],[4.8,'noc'],[6.6,'zachod'],[8.6,'dzien'],[17.4,'dzien'],[19.4,'zachod'],[21,'noc'],[24.01,'noc']];let poraTeraz=null,poraK='',envOd=0,poOd=0,swL=[];
/* w domu świeci jedno światło z prawdziwym cieniem: w dzień najjaśniejsze okno, po zmroku lampa pod sufitem */
const izbaS=new THREE.SpotLight(0xffffff,0,13,1.28,.75,1.25);izbaS.castShadow=true;izbaS.shadow.mapSize.setScalar(dotyk?512:1024);izbaS.shadow.bias=-.0012;izbaS.shadow.normalBias=.03;izbaS.shadow.radius=4;izbaS.shadow.camera.near=.12;izbaS.shadow.autoUpdate=false;scena.add(izbaS,izbaS.target);let izbaK='',izbaN=0;
function swiatloIzby(dt){const id=ja.jask?null:wewn(),wn=id&&W.wnetrza.find(n=>n.id===id&&n.dach);malarz.izba(wn,wn?ja.wn:ja.jask?0:ja.wn*.98,1-Math.max(poraTeraz.noc,kl(poraTeraz.poz*.6)));if(!wn){izbaS.intensity=0;izbaK='';return}
  const m=wn.m.clone().invert(),la=X.lampy.find(q=>q.dom===id),noc=la&&(poraTeraz.noc>.3||poraTeraz.poz>.5);let o=null;if(!noc){let naj=-9;for(const q of wn.okna){const v=V(-q[2],0,-q[3]).transformDirection(m),s=v.dot(slonceU.value);if(s>naj){naj=s;o=q}}}
  const k=id+(noc?'L':o.join());if(k!==izbaK){izbaK=k;izbaN=0;if(noc){izbaS.position.set(la.x,la.y+.1,la.z);izbaS.target.position.copy(V(.01,0,.2).applyMatrix4(m))}else{izbaS.position.copy(V(o[0]+o[2]*.22,2.15,o[1]+o[3]*.22).applyMatrix4(m));izbaS.target.position.copy(V(o[0]*.35+o[2]*2.2,.35,o[1]*.35+o[3]*2.2).applyMatrix4(m))}izbaS.target.updateMatrixWorld()}
  if(noc){izbaS.color.set(0xffd0a0);izbaS.intensity=16*ja.wn}else{izbaS.color.copy(poraTeraz.hor).lerp(_bialy,.80);izbaS.intensity=mix(40,5,poraTeraz.noc)*ja.wn}if(izbaN--<=0){izbaN=dotyk?12:5;izbaS.shadow.needsUpdate=true}}
const _bialy=new THREE.Color(1,1,1);
function swiatlo(t,dt){
  const h=S.h;let i=0;while(i<PG.length-2&&PG[i+1][0]<=h)i++;const u=PG[i][1]===PG[i+1][1]?0:gl(PG[i][0],PG[i+1][0],h),k=PG[i][1]+PG[i+1][1]+(PG[i][1]===PG[i+1][1]?'':u.toFixed(2)),jk=k+ja.jask;
  if(jk!==poraK&&(t-poOd>500||!poraK||ja.jask!==ja.jaskByl)){poOd=t;poraK=jk;ja.jaskByl=ja.jask;poraTeraz=X.mieszaj(X.PORY[PG[i][1]],X.PORY[PG[i+1][1]],u);X.ustawPore(poraTeraz);if(!envOd||t-envOd>3500||u===0||u===1){envOd=t;X.otoczenie()}if(ja.jask){scena.fog.color.set(0x000000);X.slonce.intensity=0}}
  if(ja.jask){X.niebo.visible=false;scena.environmentIntensity=.8;X.koniec.uniforms.uEks.value=1;X.koniec.uniforms.uProm.value=0}else{X.niebo.visible=true;const wn=wewn();ja.wn=mix(ja.wn||0,wn?1:0,1-Math.exp(-dt*4));scena.environmentIntensity=poraTeraz.env*mix(1,mix(.66,.62,poraTeraz.noc),ja.wn);X.koniec.uniforms.uEks.value=poraTeraz.eks*mix(1,mix(1.22,.84,poraTeraz.noc),ja.wn)}
  swiatloIzby(dt);
  // sześć świateł wędruje do lamp najbliżej osoby grającej
  const p=kam.position,noc=poraTeraz.noc>.3||poraTeraz.poz>.5;if(ja.jask){swL.forEach((l,j)=>{l.intensity=j?0:150;l.distance=j?1:30;if(!j){l.color.set(0xffb870);l.position.set(ja.x,4.2,ja.z+1.4)}})}else{const wn=wewn(),l=[];for(const o of W.ognie)if(o.id===wn)l.push([o.p,6.5+Math.sin(czas.value*11)*.9+Math.sin(czas.value*17)*.6,0xff7a30,8]);for(const q of X.lampy)if(q.dom?q.dom===wn||noc&&!wn:noc)l.push([q,q.dom===wn&&q.dom?3.2:15,0xffb060,15]);l.sort((a,b)=>a[0].distanceTo(p)-b[0].distanceTo(p));swL.forEach((s,j)=>{const q=l[j];if(q&&q[0].distanceTo(p)<46){s.position.copy(q[0]);s.intensity=q[1];s.color.set(q[2]);s.distance=q[3]}else s.intensity=0})}
  const b=W.BLASK;b.rotation.y=czas.value*.5;b.userData.m.opacity=poraTeraz.noc*.16;b.visible=poraTeraz.noc>.02&&!ja.jask;
  if(W.ZEGAR.godz){W.ZEGAR.godz.rotation.z=-(h%12)/12*6.283;W.ZEGAR.min.rotation.z=-(h%1)*6.283}
}

/* ---------- obraz ---------- */
let sklad,rozd=window.ROZD||Math.min(devicePixelRatio||1,dotyk?1.3:1.6),trawaG,ptaki,oferOd=0,pozOd=0,iksOd=0;
function rozmiar(){const a=innerWidth,b=innerHeight;kam.aspect=a/b;kam.updateProjectionMatrix();rend.setPixelRatio(rozd);rend.setSize(a,b,false);if(sklad){sklad.setPixelRatio(rozd);sklad.setSize(a,b)}malarz.rozmiar(Math.round(a*rozd),Math.round(b*rozd));X.koniec.uniforms.uPx.value.set(1/a/rozd,1/b/rozd);if(X.stanKr.kr)X.stanKr.kr.uP.value=b*rozd}
const twL=[];function twarze(f){ // najbliższe twarze na ekranie, żeby pędzel ich nie zamazał
  twL.length=0;const w=innerWidth*rozd,h=innerHeight*rozd;if(gram)for(const z of [npc,osoby])for(const i in z){const q=z[i];if(!q.jest)continue;_v.set(q.x,q.y+q.h*.78,q.z);const d=_v.distanceTo(kam.position);if(q.b.futro)q.b.futro.visible=d<13&&rozd>.45;if(d>22||d<.3)continue;_v.project(kam);if(_v.z<1&&Math.abs(_v.x)<1.3&&Math.abs(_v.y)<1.3)twL.push([d,(_v.x*.5+.5)*w,(_v.y*.5+.5)*h,q.h*.36/d*f])}
  twL.sort((a,b)=>a[0]-b[0]);malarz.U.uTw.value.forEach((v,i)=>{const t=twL[i];t?v.set(t[1],t[2],t[3],1-gl(14,22,t[0])):v.set(0,0,0,0)})}
function rysuj(dt){const f=innerHeight*rozd/2/Math.tan(kam.fov*Math.PI/360);if(ja.jask)malarz.kotwica(ja.x*f/14,-ja.z*f/15.5);else malarz.kotwica(-ja.k*f,ja.g*f);malarz.U.uNoc.value=poraTeraz.noc;malarz.U.uNieb.value=ja.jask?0:1;malarz.U.uPole.value=mix(malarz.U.uPole.value,ja.ap?.78:ja.jask?.88:1,.2);twarze(f);malarz.maluj(sklad,dt,scenaKart)}
function odswiezMetke(){const nad=mysz&&!palec&&!otwarte()&&!ja.ap?celuj(mysz.x,mysz.y):null;zlap.nad=!!nad;oferta=nad||szukaj();if(!otwarte())X.plotno.style.cursor=nad?'pointer':'';const m=$('metka');m.hidden=!oferta;if(oferta){const w0=LUDZIE_NAZWY.has(oferta.es)||zna(oferta.es),k=(w0?oferta.es:'¿…?')+oferta.czyn;if(m.dataset.k!==k){m.dataset.k=k;m.replaceChildren(esB(w0?oferta.es:'¿…?'),el('small','',oferta.czyn))}}}
const LUDZIE_NAZWY=new Set([...Object.values(LUDZIE).map(l=>l.i),'la tía Rosa','construir','letrero','la salida','el letrero','el cofre','la caña de pescar']);
let ost=0,suma=0,ileK=0,start=0;
function klatka(t){
  requestAnimationFrame(klatka);const ms=t-ost,dt=Math.min(.05,Math.max(0,ms/1000));ost=t;czas.value+=spokojnie?dt*.4:dt;
  if(gram&&t-start>4000&&!document.hidden&&ms<1000){suma+=ms;if(++ileK>=45||suma>2500){const s=suma/ileK;suma=ileK=0;if(s>27&&!window.BEZ_TEMPA){if(rozd>.7){rozd=Math.max(.7,rozd*.82);rozmiar()}else if(trawaG.instanceCount>6000)trawaG.instanceCount=trawaG.instanceCount*.7|0;else malarz.U.uDrobne.value=0}}}
  tykniecie(t,dt);ulozKarty(t,dt);rysuj(dt);
}
function tykniecie(t,dt){
  if(!gram){ja.k=2.2+Math.sin(t/9000)*.25;kam.position.set(-30,13,46);kam.lookAt(-30+Math.sin(ja.k)*10,12.2,46+Math.cos(ja.k)*10);swiatlo(t,dt);wspolne(t,dt);return}
  if(!gosc())zegar(dt);else S.h=(S.h+dt/50)%24;brzegiem(dt);const pr=idz(dt);if(!$('mowa').hidden&&ja.patrzNa&&!ja.jask){const q=ja.patrzNa,a=Math.atan2(q.x-ja.x,q.z-ja.z)+(innerWidth<innerHeight?0:-.27),d=Math.hypot(q.x-ja.x,q.z-ja.z);ja.k=obrot(ja.k,a,1-Math.exp(-dt*6));ja.g=mix(ja.g,Math.atan2(q.y+q.h*.79-ja.y-ja.oczy,d)+(innerWidth<innerHeight?-.12:.08),1-Math.exp(-dt*6))}kamera(pr);litery.tyk(dt,t/1000);if(ja.stol){const r=ja.stol.kamera(kam,dt);ja.k=r.k;ja.g=r.g;if(!ja.stol.zyje())ja.stol=null}swiatlo(t,dt);wspolne(t,dt);
  for(const id in npc){const q=npc[id];q.mowi=Math.max(0,q.mowi-dt);const o=Math.hypot(q.x-ja.x,q.z-ja.z);q.jest=o<130&&!ja.jask;if(q.cel){const v=podejdz(q,dt);rusz(q,q.jest?v:0,t/1000);continue}let v=0;if(q.pasie)q.k=q.k0+Math.sin(t/7000+q.f)*.5;else if(!q.siad&&!window.BEZ_SPACERU)v=zycie.tyk(id,q,dt);else if(!(q.stol&&rosaPrzy(q)))q.k=obrot(q.k,o<6?Math.atan2(ja.x-q.x,ja.z-q.z):W.DRZWI[id]?.k??q.k0,1-Math.exp(-dt*3));rusz(q,v,t/1000)}zycie.zaczepki(dt);
  if(ja.siedzi&&npc.rosa&&P.intro<2)npc.rosa.jest=true;
  for(const i in osoby){const q=osoby[i],e=1-Math.exp(-dt*9),px=q.x,pz=q.z;q.x=mix(q.x,q.cx,e);q.z=mix(q.z,q.cz,e);q.y=mix(q.y,q.cy||0,e);q.k=obrot(q.k,q.ck||0,e);const v=Math.hypot(q.x-px,q.z-pz)/Math.max(dt,.001);q.krok+=v*dt*2.1;q.jest=q.wj===ja.jask;rusz(q,Math.min(1,v/2.5),t/1000);_v.set(q.x,q.y+q.h+.16,q.z);const d=_v.distanceTo(kam.position);_v.project(kam);const wid=q.jest&&_v.z<1&&d<14&&(_v.x*_v.x<.05&&!otwarte()||q.siad&&!!ja.stol)&&!ja.ap;q.et.hidden=!wid;if(wid){q.et.style.left=(_v.x*.5+.5)*innerWidth+'px';q.et.style.top=(.5-_v.y*.5)*innerHeight+'px'}}
  if(mojB){Object.assign(mojB,{x:ja.x,z:ja.z,y:ja.sk||0,k:ja.k,krok:ja.krok,jest:ja.jask});mojB.mowi=Math.max(0,mojB.mowi-dt);rusz(mojB,Math.min(1,pr/2.5),t/1000)}
  for(const d of W.DRZEWA){if(d.drzy>0){d.drzy-=dt*3;d.g.rotation.z=Math.sin(d.drzy*22)*.02*d.drzy}if(d.pada){d.pada+=dt*1.05;const a=Math.min(1.5,d.pada*d.pada*1.5);d.g.rotation.set(Math.cos(d.padK)*a,d.k*0,-Math.sin(d.padK)*a);if(d.pada>1.6){d.pada=0;d.g.rotation.set(0,d.k,0);d.g.visible=!(d.id in S.ciete)}}}
  tykWedki(dt);if(widmo){const g=widmoGdzie();widmo.visible=!!g;if(g){widmo.position.set(g.x,g.y,g.z);widmo.rotation.y=g.k}}
  rece.tyk(dt,ja.krok*2,Math.min(1,pr/3),!ja.jask&&!ja.ap&&!ja.mebel&&!otwarte()&&ja.narz!=='mano'&&ja.narz!=='camara',t/1000);
  if(ja.praca){if(!ja.praca.dalej()||klaw.size||Math.hypot(dr.x,dr.y)>.15||otwarte())ja.praca=null;else if(!(ja.zajete>czas.value))ja.praca.f()}
  if(ja.zwrot){const q=ja.zwrot;ja.k=obrot(ja.k,Math.atan2(q.x-ja.x,q.z-ja.z),1-Math.exp(-dt*8));if((q.t-=dt)<0||palec)ja.zwrot=null}
  if(ja.narz!=='mano'&&!ja.ap&&!ja.jask&&!ja.praca&&!(wedka&&wedka.jest)&&czas.value>(ja.odloz||0))wybierz('mano',true);
  if(t-oferOd>90){oferOd=t;odswiezMetke()}
  if(ja.ap&&t-iksOd>120){iksOd=t;const l=wKadrze();$('iksy').replaceChildren(...l.map(q=>{const b=el('b',q.zna?'zna':'');b.style.left=(q.x*.5+.5)*100+'%';b.style.top=(.5-q.y*.5)*100+'%';return b}));$('zblizenie').textContent=(1+ja.zoom*2.4).toFixed(1)+'×'}
  if(Siec.rola()&&t-pozOd>110){pozOd=t;ja.stol&&litery.przyStole()?Siec.wyslij({t:'poz',x:+ja.stolP.x.toFixed(2),z:+ja.stolP.z.toFixed(2),y:+ja.stolP.y.toFixed(2),k:+ja.stolP.k.toFixed(2),j:0,ap:0,s:1}):Siec.wyslij({t:'poz',x:+ja.x.toFixed(2),z:+ja.z.toFixed(2),y:+(ja.siedzi?ja.y+.28:ja.y+(ja.sk||0)).toFixed(2),k:+ja.k.toFixed(2),j:ja.jask?1:0,ap:ja.ap?1:0})}
}
function wspolne(t,dt){
  ptaki(czas.value);W.SMIGLA.rotation.z=czas.value*.35;for(const g of W.lodzie){g.position.y=X.MORZE+Math.sin(czas.value*.8+g.userData.f)*.10;g.rotation.z=Math.sin(czas.value*.6+g.userData.f)*.045}X.niebo.position.copy(kam.position);X.srodekU.value.set(kam.position.x,kam.position.z);
  const z=ja.wn>.5?16:34,kr=z*2/X.sm*4,prz=ja.wn>.5?0:19,fx=Math.round((kam.position.x+Math.sin(ja.k)*prz)/kr)*kr,fz=Math.round((kam.position.z+Math.cos(ja.k)*prz)/kr)*kr,c=X.slonce.shadow.camera,y=gram?ja.y:6;X.slonce.target.position.set(fx,y,fz);X.slonce.position.set(fx,y,fz).addScaledVector(slonceU.value,130);if(c.right!==z){c.left=c.bottom=-z;c.right=c.top=z;c.near=10;c.far=260;c.updateProjectionMatrix()}X.slonce.castShadow=!ja.jask;
  const p=_v.copy(kam.position).addScaledVector(slonceU.value,1000).project(kam),q=slonceU.value.dot(kam.getWorldDirection(V()));X.koniec.uniforms.uSl.value.set(p.x*.5+.5,p.y*.5+.5,ja.jask||ja.wn>.5?0:gl(.15,.6,q));
}

/* ---------- start ---------- */
function wejdzDoGry(){
  gram=true;if(document.activeElement)document.activeElement.blur();start=performance.now();P.zw=GRACZE.includes(P.zw)?P.zw:'C';rece=stworzRece(kam,P.zw);if(P.intro<2){ja.siedzi=true;const w0=wCioci(...SIEDZ[nr%4]),c=wCioci(.3,-.6);ja.k=Math.atan2(c[0]-w0[0],c[1]-w0[1]);ja.g=-.16}else if(P.poz&&P.poz.every(isFinite)){[ja.x,ja.z,ja.k]=P.poz}else [ja.x,ja.z]=wCioci(.2,2.4);
  ja.y=ja.siedzi?W.CIOCIA.y+.22:W.grunt(ja.x,ja.z);rosaTu();if(!window.BEZ_SPACERU)zycie.ustaw();wybierz('mano',true);if(!gosc()){S.osoby[0]={kto:P.kto,imie:P.imie,zw:P.zw};rozglos()}else zastosuj();zapisz();$('list').style.opacity=0;setTimeout(()=>$('list').hidden=true,800);pokazUi();rozmiar();
  if(P.intro===0)setTimeout(()=>{if(gram&&P.intro===0&&!otwarte())obiad()},1800);else if(P.intro===1)kartka('Kliknij aparat w rogu i zrób zdjęcie stołu.','la cámara',6000);
}
const dane=()=>{P.imie=$('imie').value.trim()||'Gość';zapisz()};
/* solo: bez pokoju w sieci; razem: pokój z kodem, a do gry można wejść od razu i poczekać już w środku */
$('jade').onclick=()=>{dane();wejdzDoGry();zlapMysz()};
$('zapros').onclick=()=>{dane();zaprosPokoj();$('zapros').hidden=true;$('jade').textContent='Wchodzę do gry';const k=el('div');k.append(el('p','','Wyślij drugiej osobie link albo kod. Możesz już wejść, ona dołączy w trakcie.'),kodPole());$('stan').replaceChildren(k)};
$('mamKod').onsubmit=e=>{e.preventDefault();const k=$('kod').value.trim().toUpperCase();if(!/^[A-Z2-9]{4}$/.test(k)){$('stan').textContent='Kod ma cztery znaki.';return}dane();$('stan').textContent='Łączę…';Siec.start('gosc',k)};
const etap=async(t,f)=>{$('stan').textContent=t;await new Promise(r=>setTimeout(r,16));return f()};
const NAZ={C:'Miś',G:'Panda',H:'Królik',F:'Kaczka',A:'Krokodyl',D:'Dinozaur',E:'Słoń'};
$('zwierzaki').append(...GRACZE.map(z=>{const b=el('button','',NAZ[z]);b.type='button';b.setAttribute('aria-pressed',z===P.zw);b.onclick=()=>{P.zw=z;for(const x of $('zwierzaki').children)x.setAttribute('aria-pressed',x===b)};return b}));$('imie').value=P.imie;if(/^#[A-Za-z2-9]{4}$/.test(location.hash))$('kod').value=location.hash.slice(1).toUpperCase();
scena.fog=new THREE.FogExp2(0xffffff,.0005);scena.add(X.slonce,X.slonce.target,kam);for(let i=0;i<(dotyk?3:6);i++){const l=new THREE.PointLight(0xffb060,0,15,1.7);scena.add(l);swL.push(l)}
await etap('Mieszam tynk i układam bruk…',()=>{for(const k in X.TK)X.te[k]=X.TK[k]();X.materialy()});
await etap('Rzeźbię kanion i wybrzeże…',()=>{W.policzTeren()});
await etap('Buduję wieś, latarnię i most…',()=>{DZIALKI.forEach(([x,z,y,ry],n)=>w(macierz(x,y,z,ry),()=>w(macierz(-3.2,0,W.IZBA.gl/2+3),()=>{for(const q of [-1,1])daj('drewno',X.walec(.045,.05,1.5,8),q*.85,.7,0,0,0,0,0x7a5a3c);W.szyld('dz'+n,0,1.15,.06,1.7);W.sciana(-.85,0,.85,0,.08)})));W.zbuduj();stoly.push(stolik(X,W,5.8,-2.4,.35,0),stolik(X,W,-6.4,-1.8,-.5,1))});
await etap('Rozwijam łąki i morze…',()=>W.krajobraz());
await etap('Sieję trawę…',()=>{trawaG=X.trawa(dotyk?9000:26000);ptaki=W.ptaki();X.stanKr.kr=X.krople()});
await etap('Zapraszam mieszkańców…',mieszkancy);
sklad=new EffectComposer(rend,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:dotyk?2:4}));for(const c of [sklad.renderTarget1,sklad.renderTarget2]){c.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType)}sklad.addPass(new RenderPass(scena,kam));sklad.addPass(new UnrealBloomPass(new THREE.Vector2(256,256),.20,.6,1.15));sklad.addPass(X.koniec);
addEventListener('resize',rozmiar);rozmiar();for(let n=0;n<MAKS;n++)if(!S.domy[n])S.domy[n]={etap:0,meble:[]};zastosuj();$('stan').textContent='';$('zaproszenie').hidden=false;if(!window.RECZNIE)requestAnimationFrame(t=>{ost=t;klatka(t)});
let rt=1000;window.VILLA={LAPY,ocenOdp,wybrane,zycie:()=>zycie,rosaTu,miejsceKoszt:()=>miejsceKoszt,lit,litery,idz,zlap,zlapana,wyjdzieStad,poraSnu,krok(n=1,dt=.05){for(let i=0;i<n;i++){rt+=dt*1000;czas.value+=dt;tykniecie(rt,dt);ulozKarty(rt,dt)}},rysuj:()=>rysuj(.016),karty,ja,P,X,W,J,npc,osoby,Siec,Glos,zrob,akcja,aparat,zdjecie,schowajZdj,wKadrze,kam,zagadaj,notes,wybierz,zamknij,wewn,tykniecie,rozmiar,targ,katalog,buduj,szukaj,wykonaj,HASLA,S:()=>S,nr:()=>nr,gram:()=>gram,oferta:()=>oferta,mapaJ:()=>mapaJ,klik,celuj,droga,kieszen,scenaKart,wedka:()=>wedka,domy,meb,info:()=>({...rend.info.render,rozd})};
