/* Villaluna, rozdział 1. Świat wspólny (S) liczy gospodarz pokoju; słowa, plecak i monety (P) każdy ma swoje. */
import {stworzPrzystan} from './przystan.js';
import {GODZ} from './czas.js';
import {stworzSiatkowke,boisko} from './siatkowka.js';
import * as X from './silnik.js';
import * as W from './swiat.js';
import * as izby from './izby.js';import * as Okiennice from './okiennice.js';
import * as J from './jaskinia.js';
import {czasowniki,CZASOWNIKI,przyPracy,odloz,ZAJECIA,przyMiejscu} from './zajecia.js';
import {stworzKsiazki,SLOWA_KSIAZEK} from './ksiazki.js';import {stworzKsiege} from './ksiega.js';import {stworzHistorie,SLOWA_HISTORII,IMIONA_HISTORII} from './historie.js';
import {stworzSen,poraSnu} from './sen.js';import {stworzAlkowe} from './alcoba.js';
import {stworzZdania,SLOWA_TABLICZEK} from './zdania.js';
import {stworzTablon,SLOWA_TABLONU} from './tablon.js';import {stworzTalia,SLOWA_TALII} from './talia.js';import {poczatek} from './powitania.js';import {stworzPtaki,SLOWA_PTAKOW} from './ptaki.js';
import {stworzGoscine,dom as domKogo} from './goscina.js';import {stworzHandel} from './handel.js';import {stworzSetas} from './setas.js';import {stworzConchas} from './conchas.js';import {stworzCementerio} from './cementerio.js';import {stworzNidos,SLOWA_GNIAZD} from './nidos.js';import {stworzInsectos,SLOWA_OWADOW} from './insectos.js';import {stworzGatos,SLOWA_KOTOW} from './gatos.js';import {stworzDrzewka} from './arboles.js';import {stworzSkok,wJeziorku} from './salto.js';import {stworzZapasy} from './zapasy.js';import {stworzKury} from './kury.js';import {stworzMlyn,MLYN,CZ as Mlyn} from './molino.js';import {stworzRodzine} from './era.js';import {stworzDrzewo} from './drzewo.js';import {stworzOgrodki} from './ogrodki.js';
import {Pismo,tykPisma,kapnij} from './pismo.js';
import {RZECZY,PLONY,NARZEDZIA,RYBY,BUDOWA,LUDZIE,ZACZEPKI,DARY,POZWOLENIE,OBIAD,wPore} from './dane.js';import {stworzZycie} from './zycie.js';import * as Dz from './dzialka.js';import {odswiezSiatke,trasa} from './chodzenie.js';import {GRACZE_L} from './litery-dane.js';
import {stworzSiec,MAKS} from './siec.js';
import {stworzRece,KOL as FUTRO} from './rece.js';import {temat} from './tematy.js';import {stworzDymki} from './dymki.js';
import {stworzLektora} from './lektor.js';
import {stworzPytania} from './pytania.js';
import {stworzKreator} from './kreator.js';
import {czystyWyg,futroZ} from './wyglad.js';
import {stworzFilm} from './film.js';
import {lapkaUrl,lapkaCel,lapkaCss} from './lapka.js';
import {Karta} from './papier.js';
import {wiatr,tykWiatru,slowaWiatru,probaWiatru} from './wiatr.js';
import {tykMostu,ruchMostu,tupnij,naMoscie} from './most.js';
import {tykMostku,ruchMostku,tupnijMostek,PETA} from './mostek.js';import {naMostku,naMogocie} from './mogot.js';import {stworzFaro,trzyma as trzymaWieza,strazMariny} from './faro.js';
import {winda,naPlatformie,LAWKA} from './port.js';import {stworzKorbe} from './korba.js';import {stworzWozy} from './woz.js';import {stworzLadunek} from './ladunek.js';import {stworzStatki} from './statki.js';import {stworzPosylki} from './recados.js';import {stworzDrwa} from './drwa.js';import {stworzGlosZywy} from './glos-zywy.js';import {stworzRozplyw} from './rozplyw.js';import {stworzDzwiekMenu} from './menu-dzwiek.js';import {stworzStudnie} from './studnia.js';import {stworzWyrazenia,WYRAZENIA} from './wyrazenia.js';import {stworzDrabiny} from './drabina.js';import {stworzWieze,WIEZA} from './wieza.js';import {tykJeleni,stan as jelenie} from './jelenie.js';
import {tykKrasu,szumKrasu,wJaskini,mrokJaskini} from './krasowe.js';
import {tykGoteo} from './goteo.js';
import {ZYLY,zabrana,odswiezZyly,zylaTu,wszystkieZyly} from './zyly.js';
import {KRAS,jezD,bagD,strumyk,JEZP,jezP} from './kras.js';
import {stawTu,mokroD} from './dorzecze.js';import {tykNurtu,szumNurtu} from './nurt.js';import {tykKaskady} from './kaskada.js';
import {malarz,glebia} from './malarstwo.js';import {swiec} from './swiatlo-latarni.js';
import {stworzKolo} from './kieszen.js';import {stworzSluch} from './sluch.js';import {stworzRozumienie,brzmi,odl} from './rozumie.js';import {stworzSlownik} from './slownik.js';
import {biezace} from './slowa.js';import {stworzRobaczki} from './robaczki.js';import {tykJezy,celeJezy,ofertyJezy,stanJezy,TRASY as trasyJezy,noszJeze} from './erizos.js';import {stworzBrazos,SLOWA_BRAZOS} from './en-brazos.js';
import {stolik,POZ} from './litery.js';
import {stworzLitery,zasadyStolu,odszedl} from './partia.js';
import {stworzStol} from './stol.js';
import {stworzQuesty} from './questy.js';
import {postac3d,GRACZE} from './postacie3d.js';
import {EffectComposer} from './vendor/postprocessing/EffectComposer.js';
import {RenderPass} from './vendor/postprocessing/RenderPass.js';
import {UnrealBloomPass} from './vendor/postprocessing/UnrealBloomPass.js';
import {LINA_W} from './torre.js';
import {stworzCierre} from './cierre.js';import {stworzCase} from './casa.js';
import {stworzGalerie} from './galeria.js';import {stworzZdanko} from './zdanko.js';import {aseo,stworzWygodke} from './retrete.js';import {stworzCorro,oCzyms} from './corro.js';import {stworzCharle} from './charla.js';import {stworzUszy} from './uszy.js';import {stworzWolanie} from './wolanie.js';import {stworzCampanario,P2 as PIETRO_ZEGARA} from './campanario.js';
const {THREE,V,dotyk,spokojnie,kl,gl,mix,scena,kam,rend,czas,slonceU,slonceK,mat,macierz,w,daj,grupa}=X;
const $=id=>document.getElementById(id),el=(t,k,x)=>{const e=document.createElement(t);if(k)e.className=k;if(x!=null)e.textContent=x;return e},losuj=n=>Math.random()*n|0,tasuj=a=>{for(let i=a.length-1;i>0;i--){const j=losuj(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const esT=(t,k='es')=>{const e=el('p',k,t);e.lang='es';return e},F=window.FABULA,esB=t=>{const e=el('b','',t);e.lang='es';return e};
const trwale=(k,v)=>{if(window.PROBA)return;const n='memoes-villa-'+k;try{if(v===undefined)return JSON.parse(localStorage.getItem(n))??undefined;localStorage.setItem(n,JSON.stringify(v))}catch{}};
/* „nowa gra” z menu: strona wczytuje się od nowa, a zapis znika tutaj, zanim ktokolwiek go przeczyta; ostatnia dawna gra zostaje pod „dawna-” */
let swieza=false;try{if(sessionStorage.getItem('villa-nowa')){sessionStorage.removeItem('villa-nowa');swieza=true;const n='memoes-villa-';for(const k of ['p','s'])try{const v=localStorage.getItem(n+k);if(v)localStorage.setItem(n+'dawna-'+k,v)}catch{}for(const k of ['p','s','pokoj','foty','galeria','odbitki'])localStorage.removeItem(n+k)}}catch{}
const PLSL={};for(const l of Object.values(window.SLOWKA))for(const s of l)PLSL[s[0]]=s[1];const HASLA=F.slowa.map(s=>({...s,pl:s.pl||PLSL[s.es]||s.es,id:s.es.split(' ').at(-1)}));

/* ---------- stan ---------- */
const P=Object.assign({v:1,imie:'',zw:'C',kto:String(Math.random()).slice(2)+Date.now(),slowa:{},monety:15,plecak:{},nasiona:{},narz:['mano'],meble:{},intro:0,gadane:{},woda:0,ile:0},trwale('p')||{});
const foty=trwale('foty')||{};let zapisOd=0;const zapiszTeraz=()=>{clearTimeout(zapisOd);zapisOd=0;P.poz=ja.jask?null:[ja.x,ja.z,ja.k];trwale('p',P)},zapisz=()=>{zapisOd||=setTimeout(zapiszTeraz,400)};
/* karta zamknięta tuż po czymś ważnym: to, co czekało na zapis, zapisuje się od razu */
addEventListener('pagehide',()=>{if(zapisOd)zapiszTeraz()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&zapisOd)zapiszTeraz()});
const nowyS=()=>({v:1,dz:1,h:14,osoby:[{kto:P.kto,imie:P.imie,zw:P.zw,w:P.wyg||{}}],domy:Array.from({length:MAKS},()=>({etap:0,meble:[]})),pole:{},ciete:{},jask:{p:1,wyb:[]},zebr:{},fab:{gotowe:[],mow:{},rozm:0,wn:0,odp:{},wybor:{},final:''}});
let S=Object.assign(trwale('s')||nowyS(),{lit:{}}),nr=0,gram=false,wspolny=trwale('pokoj')||'';
const ja={x:0,z:0,y:0,k:0,g:-.05,vx:0,vz:0,krok:0,siedzi:false,jask:false,narz:'mano',nasiono:'',mebel:'',ap:false,zoom:0,oczy:1.45};
const gosc=()=>Siec.rola()==='gosc',obecni=()=>gosc()?(S.tu||[0,nr]):[0,...Siec.online()].sort(),para=()=>{const o=obecni().slice(0,2);return o.length?o:[nr]};
const zna=es=>es in P.slowa,ile=i=>P.plecak[i]||0,imie=i=>(S.osoby[i]||{}).imie||'Visita';

/* ---------- dźwięk: słyszy go tylko osoba, która coś robi ---------- */
let szumB=null;
function ton(l,d=.12,g=.12,t='sine',po=.07){const c=window.Glosnia.ctx();if(!c||c.state!=='running')return;l.forEach((h,i)=>{const o=c.createOscillator(),v=c.createGain(),s=c.currentTime+i*po;o.type=t;o.frequency.value=h;v.gain.setValueAtTime(0,s);v.gain.linearRampToValueAtTime(g,s+.012);v.gain.exponentialRampToValueAtTime(.0004,s+d+.1);o.connect(v).connect(c.destination);o.start(s);o.stop(s+d+.15)})}
function szur(f,d=.12,g=.2,q=1){const c=window.Glosnia.ctx();if(!c||c.state!=='running')return;if(!szumB){szumB=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const a=szumB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=c.createBufferSource(),b=c.createBiquadFilter(),v=c.createGain();s.buffer=szumB;b.type='bandpass';b.frequency.value=f;b.Q.value=q;v.gain.setValueAtTime(g,c.currentTime);v.gain.exponentialRampToValueAtTime(.0005,c.currentTime+d);s.connect(b).connect(v).connect(c.destination);s.start(0,Math.random());s.stop(c.currentTime+d+.02)}
const DZ={migawka(){szur(3200,.05,.3);setTimeout(()=>szur(1800,.07,.25),70);setTimeout(()=>szur(700,.5,.06,3),200)},slowo(){ton([523,659,784],.35,.10,'triangle',.09)},wez(){ton([660,880],.14,.08,'triangle')},nie(){ton([220,196],.18,.08,'triangle',.12)},rab(){szur(900,.09,.4,2);ton([140],.08,.2,'triangle')},kilof(){szur(2600,.06,.3,4);ton([1250],.07,.05,'triangle')},ziemia(){szur(420,.16,.35)},plusk(){szur(1100,.35,.22,.7)},/* zapałka: potarcie, płomień; gaszenie to krótkie dmuchnięcie */zapalka(z=1){if(z){szur(3800,.12,.10,1.2);setTimeout(()=>szur(1500,.7,.05,.6),110)}else szur(620,.32,.09,.7)},tyk(n){szur(n?2500:2050,.018,.07,5);ton([n?940:780],.03,.014,'triangle')},stuk(){szur(520,.05,.18,3);ton([118],.07,.10,'triangle')},drzwi(v,s=1){if(v){DZ.skrzyp(2.2*s);setTimeout(()=>DZ.skrzyp(1.3*s),170)}else setTimeout(()=>{szur(320,.09,.30*s,2);ton([84],.12,.14*s,'triangle')},260)},aldaba(){for(const t of [0,240,480])setTimeout(()=>{szur(900,.035,.32,4);ton([196],.09,.16,'triangle');ton([612],.05,.05,'square')},t)},klamka(){for(const t of [0,150])setTimeout(()=>{szur(1900,.03,.16,6);ton([410],.03,.05,'square')},t)},klucz(){for(const t of [0,90,210,420])setTimeout(()=>{szur(3100,.022,.12,8);ton([1350+t],.03,.022,'square')},t);setTimeout(()=>ton([240],.07,.12,'triangle'),560)},deska(plyt){if(plyt){szur(1700,.04,.22,5);ton([520],.05,.07,'triangle')}else{const f=190+Math.random()*60;ton([f,f*1.16,f*1.05],.15,.032,'sawtooth',.06);szur(f*7,.24,.10,9)}},sapie(s){szur(240,1.0,.05*s,.8);setTimeout(()=>szur(430,1.15,.035*s,.7),1450)},trinquete(s){szur(2100,.018,.11*s,6);ton([640],.022,.035*s,'square')},wozek(s){szur(240,.16,.10*s,1);ton([96],.05,.045*s,'triangle');if(Math.random()<.22)DZ.skrzyp(.5*s)},cencerro(){for(const [o,g] of [[0,1],[230,.75],[430,.9],[690,.5]])setTimeout(()=>{ton([557],.30,.075*g,'triangle');ton([843],.22,.050*g,'triangle');ton([1290],.10,.022*g,'square');szur(2400,.02,.06*g,4)},o)},mlyn(g,v){szur(150,.34,.16*g,.8);szur(520,.16,.05*g,1.2);if(Math.random()<.35){const f=92+Math.random()*30;ton([f,f*1.5],.16,.028*g,'triangle')}if(Math.random()<.16*v*2)DZ.skrzyp(.7*g)},palanca(){szur(620,.12,.3,3);ton([92],.16,.16,'triangle');setTimeout(()=>{szur(1500,.05,.2,5);ton([210],.05,.08,'triangle')},150)},skrzyp(s){const f=150+Math.random()*90;szur(f*6,.16,.05*s,9);ton([f,f*1.12],.10,.020*s,'sawtooth',.05)},kropla(s){ton([1500+Math.random()*900,2300+Math.random()*700],.05,.05*s,'sine',.035)},moneta(){ton([1320,1760],.12,.06,'triangle',.06)},krok(t){szur(t==='most'?300:t==='cicho'?380:t==='wnetrze'?520:760,.055,t==='cicho'?.022:.055,.8)},buduj(){for(let i=0;i<4;i++)setTimeout(()=>{szur(1300,.05,.3,3);ton([310],.05,.12,'triangle')},i*190)},wielkie(){ton([392,523,659,784,1047],.6,.09,'triangle',.12)},kartkuj(v=1){szur(2300,.05/v,.10,.7);setTimeout(()=>szur(1500,.16/v,.13,.6),60/v);setTimeout(()=>szur(900,.07,.09,1.2),520/v)},muszla(){szur(480,2.6,.05,1.4);setTimeout(()=>szur(620,2.2,.035,1.6),1500)},dzyn(s=1){const c=window.Glosnia.ctx();if(c)for(const [k,g,d] of [[1760,.10,1.3],[3522,.05,.9],[4710,.02,.5]])ton([k],d,g*s)},dzwon(){const c=window.Glosnia.ctx();if(c)for(const [k,g,d] of [[196,.22,4],[392.5,.1,3],[470,.08,2.4],[587,.05,2],[1046,.03,1]])ton([k],d,g)}};
const glosniej=(a,b)=>!a?b:!b?a:a[0]>b[0]?a:b;
let tla=null;function tlo(){ // szum morza i rzeki, świerszcze, ptaki
  const c=window.Glosnia.ctx();if(!c||c.state!=='running'||!szumB)return;if(!tla){const s=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain();s.buffer=szumB;s.loop=true;f.type='lowpass';f.frequency.value=520;v.gain.value=0;s.connect(f).connect(v).connect(c.destination);s.start();tla={v,f}}
  const m=ja.jask||document.hidden||historie.cisza()?0:Math.max(gl(75,4,ja.y-X.MORZE+Math.max(0,ja.z+40)*.6)*.055,gl(26,5,Math.hypot(ja.x-X.srodekRzeki(ja.z),ja.y-X.lustroRzeki(ja.z)))*.05);const kr=ja.jask||document.hidden||wewn()?null:glosniej(szumKrasu(kam.position,kam.position.y),szumNurtu(kam.position)),mk=kr?Math.max(m,kr[0]):m;tla.f.frequency.setTargetAtTime(kr&&kr[0]>m?kr[1]:520,c.currentTime,.6);tla.v.gain.setTargetAtTime(mk*(kr&&kr[0]>m?.92+.08*Math.sin(czas.value*1.9):.75+.25*Math.sin(czas.value*.7)),c.currentTime,.4);
  if(!ja.jask&&wJaskini(ja.x,ja.z,ja.y))return;
  if(ja.jask||document.hidden||wewn())return;if(S.h>20.5||S.h<5){if(Math.random()<.5)ton([4300,4300,4300],.03,.006,'sine',.055)}else if(Math.random()<.22){const b=2200+Math.random()*1500;ton([b,b*1.2,b*.95,b*1.3].slice(0,2+losuj(3)),.05,.010,'sine',.085)}
}
setInterval(tlo,700);
/* tworzenie postaci i ostatnie ujęcie czołówki: spokojna muzyka, fale i mewy */
const naPrzystani=()=>{try{return kreator.jest()||film.przystan()}catch{return false}};stworzPrzystan({tu:()=>naPrzystani()&&!document.hidden,woda:()=>!gram});
/* gitara towarzyszy całej czołówce i milknie tylko wtedy, gdy z listu znikają słowa */
const wFilmie=()=>{try{return film.jest()&&film.ujecie()!==2}catch{return false}};
/* ekran startowy: wieczorny plac i gitara */
const wMenu=()=>{try{return !gram&&!$('list').hidden&&!naPrzystani()&&!wFilmie()}catch{return false}};stworzDzwiekMenu({tu:()=>wMenu()&&!document.hidden});
const Muzyka=window.stworzMuzyke({trwale:(k,v)=>trwale(k,v),gram:()=>gram||naPrzystani()||wFilmie()||wMenu(),styl:()=>naPrzystani()||wFilmie()||wMenu()?'przystan':ja.jask?'kopalnia':S.h>20.5||S.h<5.5?'noc':'swiat',napiecie:()=>0});
for(const z of ['pointerdown','keydown'])addEventListener(z,()=>window.Glosnia.obudz(),{passive:true});

/* ---------- karteczki, metki, wizja ---------- */
/* cel: kartka z zadaniem; nowa zastępuje poprzednią */
function kartka(pl,es,ms=3800,cel){if(!pl&&!es)return;if(cel)for(const x of $('karteczki').querySelectorAll('[data-cel]'))x.remove();const li=el('li'),os=$('karteczki').lastChild;if(os&&os.dataset.t===(es||'')+pl)return;li.dataset.t=(es||'')+pl;if(cel)li.dataset.cel=1;if(es)li.append(esB(es),' · ');li.append(pl);const znik=t=>setTimeout(()=>karty.slip.nad||!$('slowo').hidden?znik(1800):li.remove(),t);$('karteczki').append(li);while($('karteczki').children.length>4)$('karteczki').firstChild.remove();znik(ms)}
/* scenkę opowiada narrator, o ile nikt akurat nie mówi */
let wizOd=0;function wizja(es,pl,ms=6500){if(!Lektor.trwa())Lektor.mow(es.split('\n')[0]);const d=el('div');const [g,...dop]=es.split('\n');d.append(esT(g),...dop.map(t=>el('p','',t)));$('wizja').replaceChildren(d);$('wizja').hidden=false;clearTimeout(wizOd);wizOd=setTimeout(()=>$('wizja').hidden=true,ms)}
function dostan(rz,cicho){for(const k in rz){const n=rz[k];if(k==='monety'){P.monety+=n;DZ.moneta();kartka(`+${n} ${n===1?'moneda':'monedas'}`)}else if(k==='meble'){P.meble[n]=(P.meble[n]||0)+1}else{P.plecak[k]=ile(k)+n;const [es,pl,e]=RZECZY[k];kartka(`${e} ×${n}`,es);if(!zna(es))poznaj(es,pl,null,true)}}if(!cicho)DZ.wez();zapisz()}
function poznaj(es,pl,mini,cicho){const nowe=!zna(es);P.slowa[es]=pl;if(mini&&!foty[es]){const l=Object.keys(foty);if(l.length>=260){const b=new Set((S.tablon?.l||[]).map(w=>w.es));delete foty[l.find(q=>b.has(q))||l[0]]}foty[es]=mini;trwale('foty',foty)}if(nowe){P.ile++;if(gram)talia.nowe(mini);if(!cicho){DZ.slowo();if(mini)P.pocz=(P.pocz||0)+1}}zapisz();return nowe}
const zdjecia=new Set(P.zdj||[]); // ostatnio sfotografowane

/* ---------- słowo pod palcem ---------- */
/* do słownika dochodzą nazwy z całej gry, żeby każde słowo miało chociaż tłumaczenie */
const Slownik=stworzSlownik(()=>[...X.cele.map(c=>[c.es,c.pl]),...CZASOWNIKI(),...SLOWA_KSIAZEK(),...SLOWA_PTAKOW(),...SLOWA_GNIAZD(),...SLOWA_OWADOW(),...SLOWA_KOTOW(),...SLOWA_BRAZOS(),...SLOWA_HISTORII(),...SLOWA_TABLICZEK(),...SLOWA_TABLONU(),...SLOWA_TALII(),...WYRAZENIA().filter(q=>q[0].includes(' ')),...Object.values(RZECZY),...Object.values(NARZEDZIA),...Object.values(PLONY).filter(Array.isArray),...F.slowa.map(h=>[h.es,PLSL[h.es]||h.pl]),...Object.entries(PLSL)].filter(q=>typeof q[0]==='string'&&typeof q[1]==='string'),
 {...IMIONA_HISTORII,...Object.fromEntries(Object.values(LUDZIE).flatMap(l=>l.i.split(' ').map(x=>[x.toLowerCase(),l]).filter(([x])=>!['la','el','tía'].includes(x))).map(([x,l])=>[x,[l.i,'imię: '+l.pl]]))});let podpAp=1e9;
const Wyr=stworzWyrazenia({znajdz:Slownik.znajdz,nazwy:Slownik.nazwy});
/* wyrażenie, w którym stoi dotknięte słowo kartki: [tak jak w zdaniu, po polsku, , , {baza, sl: słowo po słowie}] */
const wyrZ=(karta,s)=>{const w=s&&Wyr.szukaj(...karta.zdanie(s));return w?[w.es,w.pl,'',0,w]:undefined};
/* pierwsze dotknięcie słowa pokazuje tłumaczenie i pochodzenie, drugie odkłada je do trudnych słów w notesie */
let slowoT='',slowoP={x:0,y:0},slowoG={x:innerWidth/2,y:innerHeight/2};
function schowajSlowo(){$('slowo').hidden=true;slowoT='';slowko.tem=null}
function trudne(h,wl){P.trudne??={};if(wl===undefined)wl=!P.trudne[h.l];const bylo=!!P.trudne[h.l];if(wl)P.trudne[h.l]={pl:h.pl,n:S.dz};else delete P.trudne[h.l];zapisz();if(wl&&!bylo)DZ.slowo();return bylo}
/* wyr: wyrażenie, do którego słowo należy [całość, po polsku, słowo po słowie] – najpierw znaczenie razem, pod nim samo słowo */
function slowko(t,znow,wyr){if(!znow&&slowko.tem&&slowko.tem.t!==t)slowko.tem=null;if(wyr)slowko.w=[t,wyr];else if(znow&&slowko.w?.[0]===t)wyr=slowko.w[1];
  const l=Slownik.znajdz(t),k=l.length?l[0].l:t.toLowerCase(),drugi=!$('slowo').hidden&&slowoT===k&&!znow;if(slowoT!==k||$('slowo').hidden)slowoP={...slowoG};slowoT=k;const juz=drugi&&l.length&&trudne(l[0],true),W=wyr?.[4],r=el('div','rzad'),d=[];if(wyr){const p=el('p','tlum',wyr[1]);p.lang='pl';d.push(esT(wyr[0]),p);if(wyr[2]){const q=el('p',wyr[3]?'':'origen',wyr[2]);q.lang=wyr[3]?'es':'pl';d.push(q)}if(W){if(!W.nazwa&&W.baza!==W.es)d.push(esT(W.baza,'baza'));/* czasownik z wyrażenia, a nie inne słowo o takiej samej formie */const h=l.find(h=>W.sl.some(q=>q[0].endsWith(`(${h.l})`)))||l[0];l.splice(0,9,...(h?[h]:[]));poSlowie(d,W.sl,t.toLowerCase(),h)}else if(goleSl(wyr[0])!==goleSl(l[0]?.l||t))d.push(el('h3','','Palabra por palabra:'));else{l.length=0;const sl=!wyr[2]&&Wyr.rozbij(wyr[0]);if(sl)poSlowie(d,sl)}}
  if(!l.length&&!d.length)d.push(esT(t),el('p','','Esta palabra no está en el diccionario.'));
  if(!W)l.slice(0,3).forEach((h,i)=>{const p=el('p','tlum',h.pl);p.lang='pl';if(i)d.push(el('h3','','También:'));d.push(esT(h.l),...(h.inf?[el('p','',h.inf)]:[]),p);if(h.o){const o=el('p','origen','Origen: '+h.o);o.lang='pl';d.push(o)}});if(!wyr&&l[0]?.l.includes(' ')){const sl=Wyr.rozbij(l[0].l);if(sl)poSlowie(d,sl)}
  const zd=P.zd?.[t]||P.zd?.[k];if(zd){const p=el('p','tlum',zd[1]);p.lang='pl';d.push(esT(zd[0]),p)}
  if(drugi&&l.length)d.push(el('p','',juz?'Ya está en tus palabras difíciles.':'¡Guardada en tus palabras difíciles!'));
  if('speechSynthesis' in window)r.append(gzik('Escuchar',()=>czytaj(W?W.es:l.length?l[0].l:t)));if(l.length)r.append(gzik(P.trudne?.[l[0].l]?'★ Quitar de difíciles':'☆ Palabra difícil',()=>{trudne(l[0]);slowko(t,1)},P.trudne?.[l[0].l]?'wazny':''));
  if(W&&!W.nazwa){const h={l:W.baza,pl:W.pl},j=P.trudne?.[h.l];r.append(gzik(j?'★ Quitar la expresión':'☆ Toda la expresión',()=>{trudne(h);slowko(t,1)},j?'wazny':''))}
  /* słowo z dymka: ratunek dla kogoś, kto nie wie, jak zacząć, i dla tych, którzy wolą nie mówić */
  const tm=slowko.tem;if(tm&&tm.b.isConnected){const jak=gzik('¿Cómo lo digo?',()=>{jak.replaceWith(esT(tm.b.dataset.es))});if(tm.b.dataset.es!==tm.t)d.push(jak);if(!tm.b.dataset.sam)r.prepend(gzik('Hablar de esto',()=>tm.b.click(),'wazny'))}
  $('slowo').replaceChildren(...d,r);$('slowo').hidden=false}

/* każde słowo wyrażenia osobno: po hiszpańsku i co znaczy; pod dotkniętym (t, hasło h) jego forma i pochodzenie */
function poSlowie(d,sl,t,h){d.push(el('h3','','Palabra por palabra:'));for(const [es,pl] of sl){const p=el('p',''),b=el(es.split(' ')[0]===t?'em':'span','',es),q=el('span','',' – '+pl);b.lang='es';q.lang='pl';p.append(b,q);d.push(p);if(es.split(' ')[0]===t&&h&&(h.inf||h.o)){const o=el('p','origen',[h.inf,h.o&&'Origen: '+h.o].filter(Boolean).join('. '));o.lang='pl';d.push(o)}}}
const goleSl=t=>t.toLowerCase().replace(/^(el|la|los|las) /,'');
/* cały akapit po polsku, na karteczce przy stronie */
function przeklad(pl){slowoT='#';slowoP={x:innerWidth/2,y:innerHeight*.55};const p=el('p','',pl);p.lang='pl';$('slowo').replaceChildren(p);$('slowo').hidden=false}

/* ---------- arkusze ---------- */
/* krótkie odpowiedzi: klucz jest tylko do wyszukiwania w kodzie, na ekranie widać hiszpański */
const OES={'Dalej':'Sigue, por favor.','Dobrze':'Muy bien.','Zapisuję to w notesie':'Lo apunto.','Jeszcze się naradzimy':'Vamos a pensarlo.','Może później':'Quizás más tarde.','Znam to słowo!':'¡Sé la palabra!','Pójdę popatrzeć':'Voy a mirar.','Opowiem to drugiej osobie':'Voy a contarlo.','Odejdź od szyldu':'Me voy.','Zostaw literę':'La dejo aquí.','Zetrzyj ją rękawem':'La borro.'};
const otwarte=()=>kreator.jest()||!$('kolo').hidden||!$('arkusz').hidden||!$('notes').hidden||!$('polaroid').hidden||!$('mowa').hidden||!$('litery').hidden||!$('ksiega').hidden||!$('talia').hidden;
function zamknij(){Lektor.stop();schowajSlowo();ksiega.zamknij();talia.zamknij();litery.odloz();przestan();for(const i of ['kolo','arkusz','notes','polaroid','mowa'])$(i).hidden=true}
function arkusz(e){schowajSlowo();klaw.clear();$('mowa').hidden=true;$('arkusz').replaceChildren(e);$('arkusz').hidden=false;const f=e.querySelector('input,.wazny,button');if(f&&!dotyk)f.focus({preventScroll:true});if(!e.querySelector('input'))sluchaj((t,k)=>wybrane(t,k,e),false,doWyboru(e))}
const gzik=(t,f,k='',es=t)=>{const b=el('button','gzik '+k,t);b.dataset.es=es;b.type='button';b.onclick=f;return b};
/* powiedz albo napisz słowo */
const Mowa=window.stworzMowe({$,el,losuj,tasuj,stan:()=>null,ja:()=>0});
/* rozpoznawanie mowy lubi zapisywać liczby cyframi */
const CYFRY='cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte'.split(' ');
const slowaZ=t=>t.toLowerCase().replace(/\b\d{1,2}\b/g,n=>CYFRY[+n]||n).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9ñ ]+/g,' ').trim().split(/\s+/).filter(Boolean);
const Zywy=stworzGlosZywy({P,dotyk,zapisz:()=>zapisz()}),Lektor=stworzLektora(P,Zywy),Sluch=stworzSluch({P,dotyk,zapisz:()=>zapisz(),Glos:()=>Glos,Lektor:()=>Lektor,el,brak(){const f=$('mowa').hidden?null:$('mowa').querySelector('form');if(f)f.hidden=false}}),{sluchaj,przestan,mikrofon,napiszS,samMik}=Sluch;
/* odpowiedzi widoczne na kartce, żeby słuch wiedział, czego się spodziewać */
const doWyboru=e=>()=>[...e.querySelectorAll('[data-es]')].filter(b=>!b.disabled&&!b.dataset.od).flatMap(b=>b.dataset.tem?[b.dataset.es,b.dataset.tem]:[b.dataset.es]);
/* która z kartkowych odpowiedzi została wypowiedziana */
/* wspólny ciąg słów w tej samej kolejności: odróżnia „fue él” od „no fue él” i „A przed B” od „B przed A” */
const wKolejnosci=(a,b)=>{let p=new Array(b.length+1).fill(0);for(const x of a){const n=[0];for(let j=0;j<b.length;j++)n.push(x===b[j]?p[j]+1:Math.max(p[j+1],n[j]));p=n}return p[b.length]/Math.max(a.length,b.length,1)};
const DROBNE_ES=new Set('el la los las un una unos unas de del al a en y o que por para con me te se le lo mi tu su es muy ya aqui pues'.split(' ')),bliskie=(a,b)=>a===b?1:a.length>4&&b.length>3&&odl(brzmi(a),brzmi(b),1)<=1?.9:0;
function ocenOdp(t,odp){return odp.map((es,i)=>{const w0=slowaZ(es),wg=w0.map(a=>DROBNE_ES.has(a)?.4:1),sum=wg.reduce((a,b)=>a+b,0)||1;let q=0,r=0;for(const x of t){const s=slowaZ(x);let n=w0.reduce((o,a,i)=>o+wg[i]*Math.max(0,...s.map(b=>bliskie(a,b))),0)/sum;if(w0.length<4&&Mowa.pasuje(x,es,'es'))n=1;if(s.includes('no')!==w0.includes('no')&&s.length>2)n-=.25;const k=wKolejnosci(w0,s);if(n>q||n===q&&k>r){q=n;r=k}}return{i,q,r}}).sort((a,b)=>b.q-a.q||b.r-a.r)}
/* „sí”, „no”, „vale” wystarczą, gdy tylko jedna odpowiedź tak się zaczyna, a przy jednej odpowiedzi dowolna zgoda */
const ZGODA=/^(si|vale|claro|bueno|bien|muy bien|de acuerdo|sigue|continua|gracias|perfecto|entiendo|ah|aja|y que mas|y luego)( si| claro| gracias| por favor| eso| senor| senora)?$/;
function krotko(t,b){for(const x of t){const s=slowaZ(x).join(' ');if(/^(si|no|vale)( (si|no|claro|gracias|eso|senor|senora))?$/.test(s)){const p=s.split(' ')[0],l=b.filter(q=>slowaZ(q.dataset.es)[0]===p);if(l.length===1)return l[0]}if(b.length===1&&ZGODA.test(s))return b[0]}return null}
/* mówi się o temacie z dymka: krótkie zdanie, w którym pada jego słowo albo słowo pokrewne */
const PYT_ES=new Set('que quien quienes cual cuales como cuando cuanto donde porque hay es son esta estan ese esa eso este quiero puedo puedes hablar hablame dime sobre cuentame algo tu tus mi mis'.split(' '));
const mowaO=(t,b)=>{const w=slowaZ(b.dataset.tem),kl=slowaZ(b.dataset.tem+' '+(b.dataset.kl||'')).filter(x=>!DROBNE_ES.has(x)||w.includes(x)&&w.every(y=>DROBNE_ES.has(y)));return t.some(x=>{const s=slowaZ(x),tr=s.filter(a=>!DROBNE_ES.has(a)&&!PYT_ES.has(a));if(slowaZ(b.dataset.tem).join(' ')===s.join(' '))return true;return tr.length<=3&&s.some(a=>kl.some(k=>k.length>1&&bliskie(a,k)&&(!PYT_ES.has(k)||s.length<3)))})};
function wybrane(t,koniec,el0,pewne=null){const b=[...el0.querySelectorAll('[data-es]')].filter(b=>!b.disabled),kr=koniec&&krotko(t,b);if(kr){delete kr.dataset.zakr;kr.dataset.glos=1;kr.click();return true}const [n,d]=ocenOdp(t,b.map(x=>x.dataset.es));if(!n||!(n.q>=.99||koniec&&n.q>=.6)){if(!koniec)return false;const l=b.filter(x=>x.dataset.tem&&!x.dataset.od),do1=l.filter(x=>slowaZ(x.dataset.tem).join(' ')===slowaZ(t[0]).join(' ')),m=do1.length?do1:l.filter(x=>mowaO(t,x));if(m.length!==1||m[0].dataset.wazne&&!do1.length||!do1.length&&pewne?.(t[0]))return false;m[0].dataset.glos=1;m[0].click();return true}
  // druga odpowiedź jest prawie tak samo dobra: poczekaj do końca zdania, a przy prawdziwym remisie nie zgaduj
  if(d&&d.q>=.6&&!koniec)return false;if(d&&d.q===n.q&&n.r-d.r<.02)return false;delete b[n.i].dataset.zakr;b[n.i].dataset.glos=1;b[n.i].click();return true}
/* powiedz albo napisz słowo */
/* żadnych kresek na litery: podpowiedź odsłania początek słowa, a przy szyldzie (bez) przypomina, co opowiadał gospodarz.
   tez: inne dobre odpowiedzi, np. nazwa miejsca zamiast tego, co się tam robi */
const gole=x=>brzmi(x.toLowerCase().trim().replace(/^(el|la|los|las|un|una|unos|unas) /,'')).replace(/ /g,''),/* „pna” zamiast „pan”: liczy się, o ile nie wyszło z tego inne słowo */lit1=(x,es)=>{const a=gole(x),c=gole(es);return a===c||c.length>2&&odl(a,c)<=1&&a.length>1&&!Slownik.znajdz(x.replace(/^(el|la|los|las|un|una) /,'')).length},
  trafiaSlowo=(t,es,pis)=>t.some(x=>Mowa.pasuje(x,es,'es')||pis&&lit1(x,es)),prawieSlowo=(t,es)=>{const n=gole(es).length;return n>2&&Math.min(...t.map(x=>odl(gole(x),gole(es))))<=Math.max(1,n*.4)};
function zapytaj({es,pl,tytul,bez,obraz,tez=[]},gotowe){
  const d=el('div','deska'),st=mikrofon();let podp=0;const lit=el('p',bez?'':'litery'),f=el('form'),i=el('input');i.lang='es';i.autocomplete='off';i.autocapitalize='off';i.spellcheck=false;i.maxLength=60;i.setAttribute('aria-label','La palabra en español');i.placeholder='o escribe';
  const cele1=[[es,pl],...tez],dal=x=>Math.min(...cele1.map(q=>odl(gole(x),gole(q[0]))));
  const ocen=(t,koniec,pis)=>{const tr=cele1.find(q=>trafiaSlowo(t,q[0],pis));if(tr){const w=tr[0];przestan();$('arkusz').hidden=true;poznaj(w,tr[1]==='…'?PLSL[w]||w:tr[1],null,true);DZ.slowo();kartka(w);setTimeout(()=>gotowe(w),30);return true}if(koniec){const c=Math.min(...t.map(dal)),n=gole(es).length;napiszS(c<=Math.max(1,n*.4)&&n>2?`«${t[0]}»… ¡Casi! Otra vez.`:`«${t[0]}»? Todavía no.`);DZ.nie()}return false};
  const bs=gzik('Comprobar',()=>{}, 'wazny');bs.type='submit';f.append(i,bs);f.onsubmit=e=>{e.preventDefault();if(i.value.trim())ocen([i.value.trim()],true,1)};
  lit.lang='es';lit.hidden=true;
  const pod=gzik('Una pista',()=>{podp++;lit.hidden=false;if(bez){const b=es.split(' ').at(-1);return lit.replaceChildren(esT(bez[podp-1]||(podp===bez.length+1?`Empieza por «${b[0].toUpperCase()}».`:es)))}
    const p=es.includes(' ')?es.indexOf(' ')+1:0,k=p+podp;lit.textContent=podp>=3||k>=es.length?es:es.slice(0,k)+'…'});
  const zn=el('p','slowo',pl==='…'?'¿…?':pl);zn.lang='pl';zn.hidden=true;const co=gzik('¿Qué significa?',()=>{zn.hidden=false;co.remove()});d.append(el('h2','maly',tytul||'¿Cómo se dice?'),zn,lit,st,f);const r=el('div','rzad');if(obraz)d.insertBefore(obraz,lit);else if(foty[es]){const m=el('img','mini');m.src=foty[es];m.alt='';d.insertBefore(m,lit)}if(pl!=='…')r.append(co);r.append(pod,gzik('Ahora no',()=>{przestan();$('arkusz').hidden=true}));d.append(r);arkusz(d);sluchaj((t,k)=>ocen(t,k)||wybrane(t,k,r),false,()=>[...cele1.map(q=>q[0]),...doWyboru(r)()]);
}
const kilka=(l,tytul,f)=>{const [a,...r]=l;zapytaj({es:a[0],pl:a[1],tytul:tytul+(r.length?` (quedan ${r.length})`:'')},()=>r.length?kilka(r,tytul,f):f())};
/* rozmowa: na ekranie jest tylko hiszpański. Dotknięte słowo pokazuje tłumaczenie i pochodzenie, całe zdanie tłumaczy
   dopiero «¿Qué significa?». Odpowiedź mówi się na głos albo przyciskiem «Decir», bo same słowa służą do sprawdzania. */
/* Nie ma gotowych odpowiedzi do wyboru: zdania zna tylko gra, żeby je rozpoznać w tym, co ktoś mówi. Przy głowie rozmówcy
   wiszą dymki z tematami (tematy.js). Pole odpowiedzi: es, pl, f; tem: [temat, znaczenie, inne słowa]; wazne: przed taką
   decyzją mieszkaniec dopytuje; sam: dymek jest tylko podpowiedzią, bez wyboru ręką. o.podp: dodatkowe słowa do pomocy,
   o.probuj(teksty, koniec): własne rozpoznanie, zanim zacznie się zwykłe; o.quiz: odpowiedzi nie widać nawet jako tematu */
const reka=()=>!Sluch.glosem();let ostMoje=null;
const zdanko=stworzZdanko({el,gzik,Sluch,DZ:{nie:()=>DZ.nie()},zajete:()=>!$('slowo').hidden||/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||'')});
function mow(kto,es,pl,odp,o={}){[es,pl]=wPore(es,pl,S.h);const odRazu=o.odRazu;if(odRazu){o={...o};delete o.odRazu}odp=odp?.map(x=>x?.es?(([a,b])=>({...x,es0:x.es0||x.es,es:a,pl:b}))(wPore(x.es,x.pl,S.h)):x);
  const l=odp?.length?odp:[{pl:'Dalej',f:()=>{}}],jedna=l.length===1&&!l[0].tem,ul=el('ul','odp sr'),byly=new Set();
  const dodaj=(e,t,tpl,kl,pl,f)=>{const b=gzik(t,f,'temat',e),li=el('li');b.dataset.tem=t;b.dataset.tpl=tpl||'';b.dataset.kl=kl||'';b.dataset.pl=pl||'';b.lang='es';li.append(b);ul.append(li);return b};
  l.forEach(x=>{const e=x.es||OES[x.pl]||'Vale.',T=Array.isArray(x.tem)?{t:x.tem[0],pl:x.tem[1],kl:x.tem[2]}:temat(x.es0||x.es||e),nic=!T.t||o.quiz&&!reka();let t=T.t||e;/* dwa takie same dymki: drugi bierze najważniejsze słowo swojego zdania */if(!nic&&byly.has(t))t=slowaGl(e,byly)||t;byly.add(t);
    const b=dodaj(e,t,T.pl,T.kl,x.pl,()=>{if(ul.dataset.juz)return;ul.dataset.juz=1;if(o.wolna&&x.es&&!x.nieMow)naGlos(null,e,x.pl);przestan();schowajSlowo();Lektor.stop();DZ.wez();$('mowa').hidden=true;ostMoje=x.es&&!x.nieMow?{es:e,t:performance.now()}:null;x.f&&x.f();ostMoje=null});if(nic)b.hidden=true;if(!T.t)b.dataset.od=1;if(x.wazne)b.dataset.wazne=1;if(/^(adiós|otra cosa|ahora no|más tarde|pensar)$/.test(t))b.dataset.maly=1});
  for(const [t,tpl] of o.podp||[]){const b=dodaj(t,t,tpl,'','',()=>{slowoG={x:innerWidth/2,y:innerHeight*.45};slowko(t,0,[t,tpl])});b.dataset.sam=1;delete b.dataset.es}
  const r=el('div','rzad'),/* «Paco, ¿y tú?»: pytanie idzie do kogoś, kto stoi obok */doObok=t=>{const w=corro.doKogo(t,kto);if(!w)return false;przestan();corro.przejdz(w.id);swobodnie(w.id,w.t);return true},slysz=(t,k)=>!!k&&!!o.wolna&&doObok(t[0])||!!o.probuj?.(t,k)||wybrane(t,k,ul,o.wolna?z=>{const p=Pytania.pewne(o.wolna,z);return p.gl&&!p.temat&&/[¿?]/.test(z)}:null)||!!k&&t[0].trim().length>1&&inaczej(kto,t,odp,o);
  const pisz=pisanie(t=>{if(!slysz([t],true)){DZ.nie();napiszS(`«${t}»?`)}},LUDZIE[kto]?.i);
  if(jedna){const d=gzik('›',()=>ul.querySelector('button').click(),'dalej','');delete d.dataset.es;d.setAttribute('aria-label','Sigue');r.append(d)}
  r.append(mikrofon(true));if(!jedna||o.wolna){if(!Sluch.glosem())pisz.hidden=false;else{const pi=gzik('✎',()=>{const t=zdanko.zabierz();pisz.hidden=!t&&!pisz.hidden;if(t){const i=pisz.querySelector('input');i.value=t;i.dispatchEvent(new Event('input',{bubbles:true}))}if(!pisz.hidden)pisz.querySelector('input').focus({preventScroll:true})},'','');delete pi.dataset.es;pi.setAttribute('aria-label','Escribir');r.append(pi)}}
  if(!o.przed&&ostMoje&&performance.now()-ostMoje.t<900){o={...o,przed:el('p','moje',ostMoje.es)};o.przed.lang='es'}ostMoje=null;
  /* na samo «dalej» i na «tak/nie» odpowiada się od razu, bez zatwierdzania */const zd=jedna&&!o.wolna||l.every(x=>x.nieMow)?null:zdanko.nowe(slysz,t=>ocenOdp(t,l.filter(x=>x.es).map(x=>x.es))[0]?.q||0);
  if(jedna)ul.dataset.jedna=1;if(o.wolna&&!o.cicho)naGlos(kto,es,pl);panel(kto,es,pl,[ul,...(zd?[zd.d]:[]),...(jedna&&!o.wolna?[]:[pisz]),r],{...o,ukryj:[ul,r]},r);dymki.ustaw(jedna?null:ul);
  if(!dotyk)Lektor.potem(()=>{if(ul.isConnected&&!$('mowa').hidden){if(jedna)r.querySelector('.dalej')?.focus({preventScroll:true});else if(!pisz.hidden)pisz.querySelector('input').focus({preventScroll:true})}});
  if(odRazu&&slysz([odRazu],true))return;
  sluchaj(zd?zd.f:slysz,true,()=>[...(o.slowa||[]),...doWyboru(ul)()]);
}
/* najdłuższe ważne słowo zdania, którego jeszcze nie ma w dymkach */
const slowaGl=(e,byly)=>e.replace(/[^\p{L} ]+/gu,'').split(/\s+/).filter(x=>x.length>3&&!byly.has(x.toLowerCase())).sort((a,b)=>b.length-a.length)[0]?.toLowerCase();
/* pole do pisania: od razu tam, gdzie nie ma mikrofonu, a poza tym pod ołówkiem */
function pisanie(f,im){const e=el('form'),i=el('input');e.hidden=true;i.lang='es';i.autocomplete='off';i.autocapitalize='off';i.spellcheck=false;i.maxLength=300;i.setAttribute('aria-label','Escribe en español');i.placeholder=im?`Escribe a ${im}`:'Escribe aquí';const b=gzik('Decir',()=>{},'','');delete b.dataset.es;b.type='submit';e.append(i,b);e.onsubmit=q=>{q.preventDefault();const t=i.value.trim();if(t){i.value='';f(t)}};return e}
/* wypowiedź, która nie jest żadną z odpowiedzi: mieszkaniec dopytuje, odpowiada na pytanie obok tematu albo mówi, że nie rozumie.
   Odpowiedzi, które były na kartce, czekają dalej. baza: rozmowa, do której się wraca po dopytaniu */
function inaczej(kto,t,odp,o){const B=o.baza||{kto,odp,o},l=(B.odp||[]).filter(x=>x?.es&&x.f),wroc=(es,x={})=>mow(B.kto,es,'',B.odp,{...B.o,cicho:0,...x,baza:undefined}),wybierz1=x=>{G1(x);ostMoje=x.nieMow?null:{es:x.es,t:performance.now()};x.f();ostMoje=null},G1=x=>{if(!x.hist)naGlos(null,x.es,x.pl||'')};
  if(o.baza){const [n,d]=ocenOdp(t,l.map(x=>x.es));if(n&&n.q>=.6&&!(d&&d.q===n.q&&n.r-d.r<.02)){przestan();wybierz1(l[n.i]);return true}}
  const kogo=B.o.wolna||(LUDZIE[B.kto]?B.kto:null),[n,d]=ocenOdp(t,l.map(x=>x.es));/* sami ze sobą: nikt nie dopyta, więc wystarczy zbliżone zdanie */if(!kogo){if(n&&n.q>=.4&&!(d&&n.q-d.q<.05)){przestan();$('mowa').hidden=true;wybierz1(l[n.i]);return true}return false}const r=Rozum.rozum(t[0],x=>Pytania.pewne(kogo,x));
  /* prawie jedna z odpowiedzi: brzmi podobnie albo wszystkie ważne słowa są właśnie z niej */
  const moje=slowaZ(r.zd||t[0]).filter(a=>!DROBNE_ES.has(a)),tam=n?slowaZ(l[n.i].es):[],same=moje.length>0&&moje.every(a=>tam.some(b=>bliskie(a,b)));
  if(n&&(!d||n.q-d.q>.08)&&(n.q>=.36&&r.typ!=='odp'||same&&n.q>=.14)){przestan();dopytaj(kogo,l[n.i].es,()=>wybierz1(l[n.i]),()=>wroc('¿Entonces?'),B);return true}
  /* padło słowo z dymka, ale sprawa jest ważna albo pasuje kilka tematów naraz */
  const tm=l.filter(x=>{const q=Array.isArray(x.tem)?{t:x.tem[0],kl:x.tem[2]}:temat(x.es0||x.es);return q.t&&mowaO(t,{dataset:{tem:q.t,kl:q.kl||''}})});if(tm.length&&tm.length<4&&!B.o.quiz&&!(B.o.wolna&&Pytania.pewne(kogo,t[0]).gl)){const x=l[ocenOdp(t,l.map(x=>x.es)).find(q=>tm.includes(l[q.i])).i];przestan();dopytaj(kogo,x.es,()=>wybierz1(x),()=>wroc('¿Entonces?'),B);return true}
  if(B.o.wolna){swobodnie(B.o.wolna,t[0],{baza:B});return true}
  przestan();if(r.typ==='pyta'){dopytaj(kogo,r.zd,()=>{const a=Pytania.odpowiedz(kogo,r.zd);lubGo(kogo,a.lub);wroc(a.es)},()=>wroc('¿Entonces?'),B);return true}
  if(r.typ==='odp'&&Pytania.pewne(kogo,r.zd).gl){const a=Pytania.odpowiedz(kogo,r.zd);lubGo(kogo,a.lub);wroc(poprawka(kogo,r)+a.es,{przed:mojeZdanie(t[0],r),wolno:a.wolno});return true}
  wroc(Pytania.nieRozumiem(kogo,t[0],r.obcy),{przed:mojeZdanie(t[0])});return true}
/* «¿Quieres decir…?»: sens jest prawdopodobny, ale nie pewny */
const bezZn=z=>{z=z.replace(/^[¿¡]+|[?!.…]+$/g,'');return /^(Paco|Inés|Luis|Pedro|Marina|Luz|Lola|María|Rosa|Zorro|Duende)\b/.test(z)?z:z[0].toLowerCase()+z.slice(1)};
function dopytaj(kto,zd,tak,nie,baza){mow(kto,`¿Quieres decir «${bezZn(zd)}»?`,'',[{es:'Sí, eso.',pl:'Tak, właśnie to.',nieMow:1,f:tak},{es:'No, otra cosa.',pl:'Nie, coś innego.',nieMow:1,f:nie}],{baza})}
/* mieszkaniec powtarza zdanie poprawnie, zanim odpowie; o samych akcentach i znakach nie mówi */
const JAK=['Se dice:','Casi. Se dice:','Mejor así:','Ah, quieres decir:'];let jakN=0;
const poprawka=(id,r)=>r.popr?`${JAK[(id.length+jakN++)%JAK.length]} «${r.popr}» `:'';
/* zdanie osoby grającej nad odpowiedzią, z poprawkami jak ołówkiem w zeszycie */
function mojeZdanie(t,r){const p=el('p','moje');p.lang='es';if(r?.popr&&r.slowa)for(const [i,[a0,b0,zm]] of r.slowa.entries()){const D=x=>i||!x?x:x[0].toUpperCase()+x.slice(1),a=D(a0),b=D(b0);if(!zm)p.append(b+' ');else{if(a)p.append(el('s','',a),' ');p.append(el('em','',b),' ')}}else p.textContent=r&&r.typ!=='nic'&&r.zd||t;return p}
/* pytanie własnymi słowami: na głos albo z klawiatury; mieszkaniec układa odpowiedź sam */
const lubGo=(id,n)=>{if(n)(P.lub??={})[id]=kl((P.lub[id]||0)+n,-10,10)};
const Rozum=stworzRozumienie({Slownik,LUDZIE});
const Pytania=stworzPytania({Slownik,LUDZIE,get npc(){return npc},ja,cele:()=>X.cele,h:()=>S.h,lubi:id=>P.lub?.[id]||0,naHiszp:s=>Slownik.naHiszp(s),drzwi:id=>W.DRZWI[id],domRosy:()=>W.CIOCIA,dop:id=>S.dop?.[id]||[],mam:n=>P.narz.includes(n)});
/* kto pracuje, pogada chwilę i wraca do roboty; kogo bardziej lubi, z tym rozmawia dłużej. Sprawy z kartki (questy, narzędzia, handel) załatwia zawsze */
const DLA_PRZYJEMNOSCI=/^(tocar|leer|dibujar|jugar|mirar|bailar|oler|quejarse|disimular|esconderse|aprender|contar|descansar|charlar|sentarse|dormir)/,pogadane={},ZAJETY=['Perdona, tengo que seguir. Luego hablamos.','Me gusta hablar contigo, pero el trabajo no espera.','Ahora no puedo más. Ven cuando termine.'],DOSC=['Bueno, ya está. Adiós.','No tengo más que decir.','Otro día, quizá.'];
function maDosc(id){const q=npc[id],z=q?.zaj?.v?.[0];if((!z||DLA_PRZYJEMNOSCI.test(z)||q.siadQ)&&corro.poziom(id)>=0)return false;const T=S.dz*24+S.h,w=pogadane[id];if(!w||T-w.t>1.5)pogadane[id]={n:1,t:T};else{w.n++;if(w.n<=5)w.t=T}return pogadane[id].n>4+Math.max(-3,Math.floor((P.lub?.[id]||0)/2))}
async function swobodnie(id,t,x={}){przestan();t=t.trim();if(!t)return;t=t[0].toUpperCase()+t.slice(1);const pyt=oCzym(id);if(!x.pewne&&maDosc(id)){const lz=corro.poziom(id)<0?DOSC:ZAJETY,es=lz[(id.length+S.dz+pogadane[id].n)%lz.length];naGlos(null,t,'');naGlos(id,es,'');return mow(id,es,'',[{es:'Vale, hasta luego.',pl:'Dobrze, na razie.',nieMow:1,f:()=>{}}],{przed:mojeZdanie(t)})}
  const r=x.pewne?{typ:'odp',zd:t}:Rozum.rozum(t,z=>Pytania.pewne(id,z)),powiedz1=(es,q={})=>{/* przy rozmowie stoi ktoś jeszcze: mieszkaniec pyta czasem tę osobę albo wtrąca się sąsiad */const co={temat:Pytania.tematy(r.zd||t).find(q=>q.r!=='n')?.l,os:Pytania.osoba(r.zd||t),gust:Pytania.gust(r.zd||t)},po=r.typ==='odp'&&o.gl!==0?corro.podaj(id):null,wt=!po&&r.typ==='odp'?corro.wtraca(id,co):null;if(po)es=es.replace(/ ¿Y a ti\?$/,'')+' '+po.es;corro.powiedziane(id,es,'',po?{do:po.j}:{});mow(id,es,'',pyt,{wolna:id,przed:mojeZdanie(t,r),...q,...(wt?{wtrac:wt}:{})})};naGlos(null,r.popr||r.zd||t,'');
  if(r.typ==='pyta')return dopytaj(id,r.zd,()=>swobodnie(id,r.zd,{pewne:1}),()=>mow(id,'Dímelo con otras palabras.','',pyt,{wolna:id}),{kto:id,odp:pyt,o:{wolna:id}});
  // zdania z błędami są zrozumiałe: najpierw poprawna wersja, potem odpowiedź
  let o=r.typ==='odp'?Pytania.odpowiedz(id,r.zd):{es:'',gl:0,lub:0};
  // gdy pytanie jest spoza tego, co mieszkaniec umie, może pomóc model wbudowany w przeglądarkę
  if(!o.gl&&r.typ!=='nic'){const k=el('div','kwestia'),w=$('mowa').querySelector('.odpowiedzi');k.append(mojeZdanie(t,r));if(w)w.replaceChildren(k);const pam=Pytania.pamieta(id,r.zd||t),m=pam||await Pytania.modelem(id,r.zd||t);if(m)o={...o,es:m};if($('mowa').hidden||ja.rozmowca!==id)return;if(m&&!pam&&Pytania.oSobie(m))zrob('dop',{id,p:r.zd||t,r:m})}
  if(o.daj){const dz=(DARY[id]||[]).find(d=>d[0]===o.daj);if(dz&&!P.narz.includes(o.daj)){lubGo(id,o.lub||0);return dajNarz(id,dz,{przed:mojeZdanie(t,r)})}}
  if(!o.es)o.es=r.typ==='nic'?Pytania.nieRozumiem(id,t,r.obcy):Pytania.niewiem(id,r.zd||t);
  /* przeprosiny liczą się raz dziennie; kto nie lubi, nie rozwodzi się */if(o.lub>1){const p=P.przep??={};if(p[id]===S.dz)o.lub=.1;p[id]=S.dz}
  const krotko1=corro.poziom(id)<-1?o.es.match(/^[^.!?…]+[.!?…]+/)?.[0]||o.es:o.es;lubGo(id,o.lub);zapisz();powiedz1(poprawka(id,r)+krotko1,{wolno:o.wolno})}
/* kartka rozmowy na dole ekranu: kto mówi, co mówi i co można odpowiedzieć; po znaku nowego wiersza idzie dopisek */
function panel(kto,es,pl,dzieci,o={},r=dzieci.at(-1)){
  const l=LUDZIE[kto],h=el('h2','maly',l?(l.rol?`${l.i}, ${l.rol}`:l.i):'');h.id='mKto';$('napis').hidden=true;schowajSlowo();for(const x of $('karteczki').querySelectorAll('[data-cel]'))x.remove();const k=el('div','kwestia'),[g,...dop]=es.split('\n'),e=esT(g),p=el('p','pl',pl);p.lang='pl';p.hidden=true;klaw.clear();if(o.przed)k.append(o.przed);if(l)k.append(h);k.append(e,...dop.map(t=>el('p','',t)),p);
  // ratunek: najpierw wolniej, potem tłumaczenie całego zdania
  if(pl){const co=gzik('¿Qué significa?',()=>{p.hidden=false;co.remove()}),wo=gzik('Más despacio, por favor.',()=>{przestan();if(!Lektor.mow(g,kto||'nikt',{slowo:czytane,wolniej:1}))e.textContent=g.replace(/([.,:;?!…])\s+/g,'$1  ·  ');const f=wo.f0;if(f)f()});co.dataset.tl=wo.dataset.tl=1;wo.f0=null;setTimeout(()=>{wo.f0=Sluch.ponow()},0);r.append(wo,co)}
  const od=el('div','odpowiedzi');od.append(k,...dzieci);$('mowa').replaceChildren(od);$('mowa').hidden=false;$('mowa').dataset.wolna=o.wolna||'';ja.patrzNa=npc[kto]||null;ja.patrzTez=null;ja.rozmowca=kto;if(npc[kto])npc[kto].mowi=2;if(o.patrz)ja.patrzNa=o.patrz;
  // najpierw głos, a kiedy wybrzmi, pojawiają się odpowiedzi
  if(o.cicho)return Lektor.stop();e.dataset.czyta=1;const po=o.ukryj||dzieci;if(Lektor.moze())for(const x of po)x.hidden=true;Lektor.mow(g,kto||'nikt',{wolniej:o.wolno,slowo(a,b){czytane(a,b);if(npc[kto]&&a>=0)npc[kto].mowi=.6},koniec(){const p=()=>{for(const x of po)x.hidden=false};o.wtrac?corro.dopowiedz(o.wtrac,k,p):p()}});
}
const czytane=(a,b)=>{karty.odp.czytane(a,b)};
/* zdanie do przeczytania; polskie znaczenie czeka, aż ktoś o nie poprosi */
const zdanie=(es,pl,k='')=>{const a=el('p',k,es),b=el('p','pl',pl||'');a.lang='es';b.lang='pl';b.hidden=true;return pl?[a,b]:[a]};
const znaczenie=e=>{const b=gzik('¿Qué significa?',()=>{for(const p of e.querySelectorAll('p[lang=pl][hidden]'))p.hidden=false;b.remove()});return b};
const seria=(kto,l,f)=>{const [a,...r]=l;mow(kto,a[0],a[1],[{pl:r.length?'Dalej':'Dobrze',f:()=>r.length?seria(kto,r,f):f&&f()}])};

/* ---------- sieć ---------- */
/* na ekranie startowym mówimy po polsku, w grze po hiszpańsku */
const poPolsku=t=>/^La casa está abierta/.test(t)?'':/^No encuentro/.test(t)?'Nie widzę gry z tym kodem. Sprawdź kod i to, czy na drugim urządzeniu gra jest otwarta. Szukam dalej…':/^No hay conexi/.test(t)?'Brak połączenia. Sprawdź internet. Próbuję dalej…':t;
const Siec=stworzSiec({stan:t=>{$('stan').textContent=gram?t:poPolsku(t);if(gram&&t)kartka(t)},wizytowka:()=>({kto:P.kto,imie:P.imie,zw:P.zw,w:P.wyg||{}}),tyk:()=>Glos.tyk(),dzwonek:c=>Glos.dzwonek(c),
  miejsce(d,jest){const kto=String(d.kto||'').slice(0,40);let i=S.osoby.findIndex((o,i)=>i&&o&&o.kto===kto);if(i<1){for(i=1;i<MAKS&&S.osoby[i];i++);if(i>=MAKS)i=S.osoby.findIndex((o,j)=>j&&!jest(j)&&!S.domy[j].etap)}if(i<1)return -1;S.osoby[i]={kto,imie:String(d.imie||'').slice(0,14)||'Visita',zw:GRACZE.includes(d.zw)?d.zw:'G',w:czystyWyg(d.w)};return i},
  doszla(i){kartka(`${imie(i)} entra en el juego`);rozglos()},odeszla(i){if(!gosc()){ladunek.odeszla(i);brazos.odeszla(i)}usunOsobe(i);if(!gosc()){korba.odeszla(i);wozy.odeszla(i);odszedl(S,i);sen.wyszla(i);questy.wyszla()}else kartka('Se ha cortado la conexión. Conectando otra vez…');glosPrzycisk()},
  odbierz(d,od){
    if(d.t==='poz'){ruchOsoby(od,d);return wozy.odebrane(od,d)}
    if(!gosc()){if(d.t==='zrob')wykonaj(od,d.co,d.d||{});else if(d.t==='glos')Glos.przyjmij(od,d.id);return}
    if(d.t==='stan'){S=d.S;nr=d.ja;if(!gram){if(!kreator.jest()&&!film.jest())P.wyg&&P.intro>0?wejdzDoGry():odPoczatku();if(!gram)return}if(S.winda!==undefined)korba.popraw(+S.winda);zastosuj()}else if(d.t==='czas'){S.h=d.h}else if(d.t==='winda')korba.popraw(+d.p);else if(d.t==='dar')dostan(d.r);else if(d.t==='info')info(d);else if(d.t==='glosy')Glos.lista(d.l);
    else if(d.t==='pelny')$('stan').textContent=gram?'En esta casa ya no hay sitio.':'W tej grze nie ma już miejsca.';else if(d.t==='przejete'){Siec.stop();kartka('El juego está abierto en otra pestaña.',null,9000)}else if(d.t==='koniec')kartka('La persona que abrió la casa se ha ido. Espero su vuelta…',null,8000);
  }});
const Glos=window.stworzGlos({$,el,ja:()=>nr,host:()=>!gosc(),online:()=>!!Siec.rola()&&gram,peer:()=>Siec.peer(),jestGracz:i=>Siec.jest(i),wyslij:d=>Siec.wyslij(d),zmiana:()=>glosPrzycisk()});
let glosK='';function glosPrzycisk(){const wl=Glos.wlaczony(),cz=!wl&&obecni().find(i=>i!==nr&&Glos.stan(i)),k=[wl,cz,Glos.blad()].join();if(k===glosK)return;const by=glosK;glosK=k;if(!gram)return;if(Glos.blad())kartka(Glos.blad());else if(wl&&!by.startsWith('true'))kartka('Ahora podéis hablar.');else if(cz!==undefined)kartka(`${imie(cz)} quiere hablar. ${dotyk?'Abre el cuaderno, en la página «Casa».':'Pulsa V.'}`,null,8000)}
function rozglos(){if(gosc())return;S.tu=[0,...Siec.online()].sort();trwale('s',S);for(const i of Siec.online())Siec.wyslijDo(i,{t:'stan',S,ja:i});zastosuj()}
const zrob=(co,d={})=>gosc()?Siec.wyslij({t:'zrob',co,d}):wykonaj(0,co,d);
const dar=(kto,r)=>kto===0?dostan(r):Siec.wyslijDo(kto,{t:'dar',r}),powiedz=(kto,d)=>{if(kto==='*'){Siec.wyslij({t:'info',...d});info(d)}else if(kto===0)info(d);else Siec.wyslijDo(kto,{t:'info',...d})};
function info(d){if(d.brz)return brazos.wiesc(d.brz);if(d.han)return handel.wiesc(d.han);if(d.gal)return galeria.wiesc(d.gal);if(d.puk)return zapasy.slyszy(d);if(d.mowF)return korba.mowF(d.mowF);if(d.lad)return ladunek.wiesc(d.lad);if(d.wol)return wolanie.wiesc(d.wol);if(d.dom)return goscina.odebrane(d.dom);if(d.slych)return corro.slyszy(d.od,d.slych);if(d.k)kartka(d.k);if(d.q)questy.wiesc(d);if(d.mow)mow(d.mow,d.es,d.pl);if(d.wiz!==undefined){const s=HASLA[d.wiz];if(!S.fab.nap?.[d.wiz])poznaj(s.es,s.pl,null,true);DZ.wielkie();wizja(s.wsp[0],s.wsp[1]);setTimeout(()=>kartka('Hay una pista nueva en el cuaderno.'),6600)}if(d.final){campanario.bij();setTimeout(finalKarta,1200)}if(d.wstan)sen.wstan(true);if(d.sen)sen.zasnij(d.sen);if(d.sjesta){sen.obudz();wizja('¡Qué buena siesta!\nSon las cinco de la tarde.','',2600)}if(d.ranek){sen.obudz();wizja('Buenos días',`Día ${S.dz}`,2600)}}

/* ---------- reguły: liczy je tylko gospodarz ---------- */
/* 0–47: wspólne pole Maríi; dalej po sześć grządek w ogrodzie każdej osoby */
const POLA=48+MAKS*6,srPola=i=>{if(i<48)return[-42+(i%8-3.5)*2,64+((i/8|0)-2.5)*2.3];const d=S.domy[(i-48)/6|0]?.dz;return d?Dz.grzadkaXZ(d,(i-48)%6):[0,-999]},jestPole=i=>i>=0&&i<POLA&&(i<48||!!S.domy[(i-48)/6|0]?.dz);
function wykonaj(kto,co,d){
  const p=S.pole[d.i],f=S.fab;
  if(co==='ksiazka')historie.regula(d);
  else if(co==='handel')handel.regula(kto,d);
  else if(co==='seta')setas.regula(kto,d);
  else if(co==='concha')conchas.regula(kto,d);else if(co==='cem')cementerio.regula(kto,d);
  else if(co==='arbol'){if(!drzewka.regula(kto,d))return}
  else if(co==='lit'){zasadyStolu(S,kto,d,imie,obecni())}
  else if(co==='slych'){const t=(x,n)=>String(x||'').slice(0,n),q={kto:LUDZIE[d.kto]?d.kto:null,es:t(d.es,260),pl:t(d.pl,260),r:LUDZIE[d.r]?d.r:undefined,do:Number.isInteger(d.do)?d.do:undefined,k:d.k&&typeof d.k==='object'?{t:t(d.k.t,40),b:t(d.k.b,200),p:t(d.k.p,20),e:t(d.k.e,260)}:undefined};for(const i of obecni())if(i!==kto)powiedz(i,{slych:q,od:kto});return}
  else if(co==='q'||co==='qm'||co==='qgl'||co==='qpl'||co==='czekaj')return questy.regula(kto,co,d);
  else if(co==='wyg'){S.osoby[kto]={...S.osoby[kto],mr:d.mr?1:0,imie:String(d.imie||'').slice(0,14)||'Visita',zw:GRACZE.includes(d.zw)?d.zw:'G',w:czystyWyg(d.w)}}
  else if(co==='tnij'){if(W.DRZEWA[d.id]&&!S.ciete[d.id]){S.ciete[d.id]=S.dz;drwa.padlo(W.DRZEWA[d.id],d.k)}}
  else if(co==='drwa'){if(!drwa.regula(kto,d))return}
  else if(co==='quinque'){campanario.regula(d)}
  else if(co==='wygodka'){wygodka.regula(d)}
  else if(co==='lb'){corro.regula(kto,d)}
  else if(co==='wolam'){if(!wolanie.regula(kto,d))return}
  else if(co==='lina'){if(!wolanie.regulaL(kto,d))return}
  else if(co==='poz'){if(!studnia.regula(kto,d))return}
  else if(co==='spulchnij'){if(jestPole(d.i)&&!p)S.pole[d.i]={r:'',et:0,w:0,t:0}}
  else if(co==='siej'){if(p&&!p.r&&PLONY[d.r]){p.r=d.r;p.et=0;p.t=0}else return dar(kto,{}),powiedz(kto,{k:'Aquí ya crece algo.'})}
  else if(co==='podlej'){if(p)p.w=1}
  else if(co==='zbierz'){if(p&&p.r&&p.et>=3){const r=p.r;S.pole[d.i]={r:'',et:0,w:0,t:0};dar(kto,{[r]:2+losuj(2)})}}
  else if(co==='zryw'){const k=d.co+d.n;if(S.zebr[k]!==S.dz&&RZECZY[d.co]){S.zebr[k]=S.dz;dar(kto,{[d.co]:d.co==='naranja'?2:1})}else powiedz(kto,{k:'Hoy aquí no queda nada. Vuelve mañana.'})}
  else if(co==='zyla'){const z=ZYLY[d.i];if(!z||zabrana(S,d.i))return;(S.zyly??={})[d.i]=S.dz;dar(kto,{[z[0]]:z[3]})}
  else if(co==='kop'){const l=J.plan(S.jask.p,S.dz);if(d.p!==S.jask.p||S.jask.wyb.includes(d.i))return;if(d.i===l.skrzynia){S.jask.wyb.push(d.i);dar(kto,{monety:20+S.jask.p*6+losuj(12),reliquia:1})}else if(l.skaly[d.i]){S.jask.wyb.push(d.i);dar(kto,{[l.skaly[d.i]]:l.skaly[d.i]==='piedra'?2:1})}}
  else if(co==='dom')return goscina.host(kto,d);
  else if(co==='pr')return casa.host(kto,d);
  else if(co==='korba'||co==='ayuda'){korba.regula(kto,co,d)}
  else if(co==='woz'){if(!wozy.regula(kto,d))return}
  else if(co==='lad'){if(!ladunek.regula(kto,d))return}else if(co==='brz'){if(!brazos.regula(kto,d))return}
  else if(co==='kury'){if(!kury.regula(kto,d))return}
  else if(co==='molino'){if(!molino.regula(kto,d))return}
  else if(co==='faro'){if(!faro.regula(kto,d))return}
  else if(co==='piw'){if(d.puk)return powiedz('*',{puk:String(d.puk).slice(0,12)});if(!zapasy.regula(kto,d))return}
  else if(co==='pietro'){S.jask={p:kl(d.p|0,1,9),wyb:[]}}
  else if(co==='dzialka'){const r=Dz.zajmij(S,kto,d);if(r)return powiedz(kto,{k:r[0]});powiedz('*',{k:`${imie(kto)}: ya tengo mi parcela.`})}
  else if(co==='nivel'){if(!Dz.wyrownaj(S,d.n,d.i))return}
  else if(co==='etap'){const m=S.domy[d.nr];if(m&&m.dz&&m.etap<8&&d.e===m.etap){m.etap++;powiedz('*',{k:`${imie(d.nr)}: la casa ya tiene ${W.CZESCI[m.etap-1][0]}`})}}
  else if(co==='mebel'){const m=S.domy[d.nr];if(m&&W.MEBLE[d.n]&&m.meble.length<40&&isFinite(d.x+d.z+d.k))m.meble.push({id:Date.now()%1e9+losuj(99),n:d.n,x:+d.x,z:+d.z,k:+d.k})}
  else if(co==='zabierz'){const m=S.domy[d.nr],i=m?m.meble.findIndex(q=>q.id===d.id):-1;if(i>=0){const n=m.meble.splice(i,1)[0].n;dar(kto,{meble:n})}}
  else if(co==='napis')zdania.regula(kto,d);
  else if(co==='tablon')tablon.regula(kto,d);else if(co==='tablonP')talia.regula(kto,d);
  else if(co==='galeria')return galeria.regula(kto,d);
  else if(co==='dop'){if(!LUDZIE[d.id]||typeof d.p!=='string'||typeof d.r!=='string')return;const l=(S.dop??={})[d.id]??=[];if(l.some(q=>q.r===d.r))return;l.push({p:d.p.slice(0,160),r:d.r.slice(0,200)});if(l.length>12)l.shift()}
  else if(co==='spij'||co==='wstan'||co==='wyspany')return sen.regula(kto,co,d||{});
  else if(co==='slowo'){const s=HASLA[d.i];if(!s||f.gotowe.includes(d.i))return;const m=f.mow[d.i]=[...new Set([...(f.mow[d.i]||[]),kto])];if(para().every(i=>m.includes(i))){f.gotowe.push(d.i);delete f.mow[d.i];if((s.tez||[]).some(q=>q[0]===d.t))(f.nap??={})[d.i]=d.t;powiedz('*',{wiz:d.i})}else powiedz('*',{k:kto===0||kto===1?`${imie(kto)} ya sabe la palabra. Ahora la otra persona tiene que decirla delante del letrero o al vecino.`:''})}
  else if(co==='rozm'){const q=F.rozmowa[f.rozm];if(!q||f.gotowe.length<5)return;if(q.dobra[0]===d.o&&q.dobra[1]===d.n){f.rozm++;powiedz('*',f.rozm>=F.rozmowa.length?{mow:'luz',es:F.poRozmowie[0],pl:F.poRozmowie[1]}:{k:'Luz dice que sí con la cabeza. Seguid hablando con ella.'})}else powiedz(kto,{mow:'luz',es:F.nie[0],pl:F.nie[1]})}
  else if(co==='wniosek'){const q=F.wnioski[f.wn];if(!q||f.gotowe.length<10||f.rozm<F.rozmowa.length)return;f.odp[kto]=d.o;const o=para().map(i=>f.odp[i]);if(o.every(x=>x!==undefined)){if(o.every(x=>x===q.dobra)){f.wn++;powiedz('*',{k:f.wn>=F.wnioski.length?'Hay algo nuevo en la tabla vacía de la plaza.':'Sí. Todo encaja.'})}else powiedz('*',{k:o.every(x=>x===o[0])?'Algo no encaja. Mirad otra vez las pistas.':'Tenéis respuestas diferentes. Habladlo y elegid otra vez.'});f.odp={}}}
  else if(co==='wybor'){if(f.wn<F.wnioski.length||f.final)return;f.wybor[kto]=d.o?1:0;const o=para().map(i=>f.wybor[i]);if(o.every(x=>x!==undefined)){f.final=o.every(x=>x===o[0])?(o[0]?'zetrzyj':'zostaw'):'roznie';rozglos();return powiedz('*',{final:1})}else powiedz('*',{k:'Una persona ya ha elegido. La otra también tiene que ir a la tabla.'})}
  else return;
  rozglos();
}
function rosnij(dh){let z=false;for(const i in S.pole){const p=S.pole[i];if(p.r&&p.w&&p.et<3&&(p.t+=dh)>=5){p.et++;p.t=0;p.w=0;z=true}}return z}
/* spać można nocą (21–7) i w czasie sjesty (14–17) */
function poSjescie(){const dh=17-S.h;S.h=17;rosnij(dh);rozglos();powiedz('*',{sjesta:1})}
function ranek(){const dh=(24-S.h+7)%24;S.dz++;S.h=7;rosnij(Math.max(5,dh));nowyDzien();rozglos();powiedz('*',{ranek:1})}
function nowyDzien(){S.jask={p:1,wyb:[]};drzewka.ranek();for(const i in S.ciete)if(S.dz-S.ciete[i]>=2&&!Dz.czyjaZiemia(S,W.DRZEWA[i]))delete S.ciete[i];for(const i in S.zyly||{})if(S.dz-S.zyly[i]>=3)delete S.zyly[i]}
/* czekanie do wieczora: nic nie przeskakuje, słońce tylko biegnie po niebie (S.szyb – godzina, na którą czekamy) */
function przewijaj(dt){if(S.szyb==null)return 0;const zost=(S.szyb-S.h+24)%24,kr=Math.min(zost,dt*1.6);if(zost<.02||zost>23.9){S.szyb=null;if(!gosc())rozglos();return 0}S.h=(S.h+kr);S.przew=(S.przew||0)+kr;if(zost-kr<.02){S.szyb=null;if(!gosc()){rosnij(S.przew);S.przew=0;rozglos()}}return kr}
let czasOd=0;function zegar(dt){przewijaj(dt);if(!S.sen)S.h+=dt/GODZ;if(gosc()){if(S.h>=24)S.h-=24;return}if(S.h>=24){S.h-=24;S.dz++;nowyDzien();rozglos()}czasOd+=dt;if(czasOd>4){const z=rosnij(czasOd/GODZ);czasOd=0;Siec.wyslij({t:'czas',h:S.h});if(z)rozglos();else trwale('s',S)}}

/* ---------- świat według S ---------- */
const KOLD=[[0xffffff,0x2f6a78],[0xffe9c4,0x9c4a33],[0xf4f6ff,0x4a6fa0],[0xffe0d0,0x6f8f5a]],domy=[],meb={},npc={},osoby={},pniaki={},grzadki={};
let szkoda=null,mapaJ=null;
const zasiej=(r,et)=>{const y=[.18,.4,.75,.95][et];w(macierz(0,.08,0),()=>{
  if(r==='trigo'){const h=[.16,.46,.82,.92][et],k=[0x7fae48,0x86a844,0xb6ad4e,0xdcb658][et];for(let i=0;i<13+et*5;i++){const a=i*2.4,q=.36*Math.sqrt((i+.5)/(13+et*5)),x=Math.sin(a)*q,z=Math.cos(a)*q,s=h*(.88+(i*7%5)*.05),n=.04+(i*3%4)*.02;daj('kolor',X.walec(.004,.006,s,4),x+Math.sin(a)*n*.5,s/2,z+Math.cos(a)*n*.5,a,n/s,0,k);if(et<2){daj('kolor',X.klocek(.010,s*.7,.003),x,s*.4,z,a,.35,0,k)}else{daj('kolor',new THREE.SphereGeometry(.017,6,5).scale(1,3.1,1),x+Math.sin(a)*n*1.1,s+.035,z+Math.cos(a)*n*1.1,a,.18,0,et>2?0xe6c264:0xc2b85a);if(et>2)for(let j=0;j<3;j++)daj('kolor',X.klocek(.002,.09,.002),x+Math.sin(a)*n*1.2+(j-1)*.012,s+.11,z+Math.cos(a)*n*1.2,a,.2,(j-1)*.22,0xe8d084)}}return}
  if(r==='maiz'){const h=[.25,.8,1.5,1.9][et];daj('kolor',X.walec(.018,.03,h,6),0,h/2,0,0,0,0,0x6a9a3a);for(let i=0;i<4+et*3;i++)daj('kolor',X.klocek(.05,.012,.55*(.5+et*.18)),Math.sin(i*2.4)*.16,h*(.25+i*.07),Math.cos(i*2.4)*.16,i*2.4,.5,0,0x5a9a34);if(et>2)for(const q of [0,2,4])daj('kolor',new THREE.SphereGeometry(.06,10,8).scale(1,2.3,1),Math.sin(q)*.09,1+q*.1,Math.cos(q)*.09,0,.2,0,0xf5c93a);return}
  if(r==='calabaza'){for(let i=0;i<3+et*3;i++)X.pek('pomidor',Math.sin(i*2.1)*.35*(et+1)/3,.12,Math.cos(i*2.1)*.35*(et+1)/3,0,1,0,.35+et*.08,.9);if(et>1){const s=et>2?1:.45;for(let i=0;i<8;i++)daj('kolor',new THREE.SphereGeometry(.13*s,10,8).scale(1,1.25,.8),Math.sin(i*.785)*.13*s,.18*s,Math.cos(i*.785)*.13*s,i*.785,0,0,et>2?0xe8822a:0x8a9a3a);daj('kolor',X.walec(.02,.03,.12,6),0,.38*s,0,0,0,.2,0x5a7a34)}return}
  if(r==='tomate'&&et){daj('drewno',X.walec(.014,.016,y+.25,6),0,(y+.25)/2,0,0,0,0,0xb99a68)}
  for(let i=0;i<4+et*5;i++){const a=i*2.4,q=(r==='tomate'?.16:.13)*(1+et*.35);X.pek(r==='zanahoria'?'cyprys':'pomidor',Math.sin(a)*q*.8,(r==='tomate'?y*(.25+(i%5)*.17):.08+(i%3)*.04*(et+1)),Math.cos(a)*q*.8,Math.sin(a),.8,Math.cos(a),r==='zanahoria'?.24+et*.09:.24+et*.07,1.05)}
  if(et>2){if(r==='tomate')for(let i=0;i<9;i++)daj('kolor',new THREE.SphereGeometry(.055,10,8),Math.sin(i*1.9)*.24,.25+i*.075,Math.cos(i*1.9)*.24,0,0,0,0xd8281a);if(r==='fresa')for(let i=0;i<9;i++)daj('kolor',new THREE.ConeGeometry(.035,.08,8).rotateX(Math.PI),Math.sin(i*2.2)*.27,.10,Math.cos(i*2.2)*.27,0,0,0,0xd81e34);if(r==='zanahoria')for(const [a,b] of [[-.12,.05],[.1,-.1],[.03,.15]])daj('kolor',X.walec(.045,.03,.08,10),a,.02,b,0,0,0,0xe8781e)}})};
const wzorR={},roslina=(r,et)=>(wzorR[r+et]??=grupa(()=>zasiej(r,et))).clone();
let wzorG=null;const grzadka=()=>(wzorG??=[0x9a7050,0x5a3c2a].map(k=>grupa(()=>{for(let i=-1;i<2;i++)daj('skala',new THREE.SphereGeometry(1,14,6,0,6.283,0,1.57).scale(.78,.15,.24),0,-.03,i*.42,0,0,0,k)})));
function zastosuj(){
  if(!gosc())Dz.przenies(S);const zm=Dz.teren(S);if(S.domy[nr]?.dz&&P.narz.includes('permiso')){P.narz=P.narz.filter(n=>n!=='permiso');if(ja.narz==='permiso')wybierz('mano',true);zapisz()}
  // drzewa
  odswiezZyly(S);
  for(const d of W.DRZEWA){const c=d.id in S.ciete;d.kol.r=c?0:.38*d.s;if(d.g.visible===c&&!drwa.trzyma(d.id))d.g.visible=!c;if(c&&!pniaki[d.id]&&!Dz.bezPniaka(S,d)){const g=grupa(()=>daj('kora',X.walec(.24,.3,.34,10),0,.14,0,0,0,0,0xb09a80));g.position.set(d.x,W.ziemia(d.x,d.z),d.z);g.scale.setScalar(d.s);scena.add(g);pniaki[d.id]=g}else if(pniaki[d.id]&&(!c||Dz.bezPniaka(S,d))){scena.remove(pniaki[d.id]);delete pniaki[d.id]}}
  // pole
  for(let i=0;i<POLA;i++){const p=S.pole[i],k=p?[p.r,p.et,p.w].join():'',g=grzadki[i];if((g?g.k:'')===k)continue;if(g){scena.remove(g.g);delete grzadki[i]}if(!p)continue;const [x,z]=srPola(i),q=new THREE.Group();q.add(grzadka()[p.w?1:0].clone());if(p.r)q.add(roslina(p.r,p.et));q.position.set(x,W.ziemia(x,z)+.02,z);scena.add(q);grzadki[i]={g:q,k}}
  // domy i meble
  for(let n=0;n<MAKS;n++){const m=S.domy[n]||{etap:0,meble:[]},o=S.osoby[n],k=m.dz?m.dz.join()+':'+m.etap:'';if((domy[n]?.k||'')!==k){if(domy[n])domy[n].zdejmij();delete domy[n];if(m.dz){const [x,z,ry,y]=m.dz;domy[n]=Object.assign(W.chata('dom'+n,x,y,z,ry,m.etap,{kol:KOLD[n][0],akc:KOLD[n][1]}),{k});odswiezSiatke(x,z,18)}}if(!m.dz)continue;const y=m.dz[3];
    const jest=new Set(m.meble.map(q=>q.id));for(const q of m.meble)if(!meb[q.id])meb[q.id]=Object.assign(W.mebel(q.n,q.x,y+.22,q.z,q.k,'dom'+n),{nr:n,q});for(const id in meb)if(meb[id].nr===n&&!jest.has(+id)){meb[id].zdejmij();delete meb[id]}}
  {const l=Dz.ogrodzenia(S);for(const [x,z] of [...l,...(zm||[])])odswiezSiatke(x,z,18);for(let n=0;n<MAKS;n++)if(S.domy[n]?.dz)W.piszSzyld('dz'+n,S.osoby[n]?.imie?'Casa de '+S.osoby[n].imie:'La parcela',true)}
  // szyldy
  const f=S.fab;HASLA.forEach((s,i)=>{const g=f.gotowe.includes(i);W.piszSzyld(s.id,g?napis(i):'',g)});
  W.piszSzyld('alba',f.wn<F.wnioski.length?'':f.final==='zostaw'?'Al':f.final==='zetrzyj'?'A':f.final==='roznie'?(f.wybor[nr]?'':'A'):'A',true);
  // jaskinia
  if(ja.jask){const l=J.pokaz(S.jask.p,S.dz,S.jask.wyb),k=S.jask.p+':'+S.dz;if(ja.jaskK!==k){ja.jaskK=k;[ja.x,ja.z]=J.sr(l.start);ja.k=Math.PI}mapaJ=l}
  if(S.osoby[nr])for(const i of Object.keys(osoby))if(!obecni().includes(+i))usunOsobe(i);if(!$('notes').hidden)notes(strona);glosPrzycisk();if(gram){litery.siec();questy.odswiez();zdania.zastosuj()}
}

/* ---------- postacie ---------- */
const cienM=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'#000b');q.addColorStop(.5,'#0005');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3})})();
function figura(a,h,w){const b=postac3d(a,h*(w?.wz??1),{slonceU,slonceK,real:true},w?czystyWyg(w):null),sl=new THREE.Mesh(new THREE.PlaneGeometry(h*.9,h*.8).rotateX(-Math.PI/2),cienM);scena.add(b.m,sl);return{b,sl,s:b.m.scale.x,h,f:Math.random()*6,k:0,krok:0,x:0,z:0,y:0,jest:true,mowi:0}}
function rusz(q,ide,t,dt=.016){const pr=q.jest&&!q.siad&&(q.zaj||q.zajRz)?przyPracy(q,t,dt,q.przerwa>0?0:1):null;if(!pr)odloz(q,dt);const m=q.b.m,f=q.krok*2.2,b=Math.abs(Math.sin(f))*ide+(q.mowi>0?Math.abs(Math.sin(t*9))*.35:0),e=1+Math.sin(t*2+q.f)*.012-b*.03,n=Math.sin(f)*.62*ide,o=Math.sin(t*1.6+q.f)*.05+(q.mowi>0?Math.sin(t*8)*.5:0);m.visible=q.sl.visible=q.jest;if(!q.jest)return;m.position.set(q.x,q.y+b*.055+.01,q.z);if(naMostku(q.x,q.z))m.position.x+=ruchMostku(q.z).x;m.rotation.set(0,q.k,Math.sin(f)*.045*ide,'YXZ');m.scale.set(q.s*(2-e),q.s*e,q.s*(2-e));if(q.siad&&!ide){const u=q.siega>0?-1.15+Math.sin(t*5)*.18:-.55;q.b.ruch.set(-1.4,-1.4,-.55+o*.5,u-o*.5)}else q.b.ruch.set(n,-n,-n*.75+o,n*.75-o);q.obrW=0;if(pr){m.position.y+=pr.skok;m.rotation.set(pr.poch,q.k+pr.obr,pr.kol,'YXZ');q.obrW=pr.obr;if(pr.kuca)m.scale.y*=1-pr.kuca;const c=1-q.zajS;if(q.zaj&&q.b.ruch.z!==undefined)q.b.ruch.set(pr.n,-pr.n,pr.l+q.b.ruch.z*c,pr.p+q.b.ruch.w*c)}q.sl.position.set(q.x,q.y+.03,q.z);q.sl.rotation.y=q.k}
/* dokąd patrzą oczy i głowa. cel: punkt w świecie albo [kąt w bok, kąt w górę] względem ciała; bez celu wzrok wraca na wprost */
function wzrok(q,cel,dt){const g=q.b.galki;if(!g||!g.length||!q.jest)return;let y=0,x=0,w=0;if(Array.isArray(cel)){[y,x]=cel;w=1}else if(cel){q.okoY??=q.s*(g[0].parent.position.y+g[0].position.y);const a=cel.x-q.x,b=cel.z-q.z,k=Math.atan2(a,b)-q.k-(q.obrW||0),u=Math.atan2(Math.sin(k),Math.cos(k));if(Math.abs(u)<2){y=kl(u,-1.3,1.3);x=kl(Math.atan2(cel.y-q.y-q.okoY,Math.hypot(a,b)),-.7,.75);w=1}}
  if(!w&&!(q.gw>.004))return;const e=1-Math.exp(-dt*8);q.gy=mix(q.gy||0,y,e);q.gx=mix(q.gx||0,x,e);q.gw=mix(q.gw||0,w,e);if(!w&&q.gw<=.004)q.gy=q.gx=q.gw=0;q.b.spojrz(q.gy,q.gx,q.gw)}
/* w rozmowie patrzy się na rozmówcę, z krótkimi ucieczkami wzroku; przy pracy i w przechodzeniu tylko się zerka */
function zerkanie(id,q,o,dt){const oc=LUDZIE[id]?corro.oczy(id,q)||charla.oczy(id,q):null,rozm=!!oc||q.mowi>0&&o<5,lub=LUDZIE[id]?corro.poziom(id):0,gramy=!!ja.stol&&litery.gra()?.id===id,L=Math.random;q.zn=(q.zn||0)-dt;let cel=null;
  if(rozm||gramy){if(q.zr!==1){q.zr=1;q.zp=true;q.zn=2.5+L()*2}else if(q.zn<=0){q.zp=!q.zp;q.zn=q.zp?(gramy?1.3:oc?.na??2.2)+L()*(oc?.s<0?.5:2.2):gramy?2+L()*3:(oc?.poza??.5)+L()*.7;q.zu=oc?.w?.[0]||[(L()-.5)*1.2,-.05-L()*.25]}cel=q.zp?oc&&!oc.ja?oc.p:kam.position:gramy?[0,-.45]:q.zu}
  else if(o<(lub>0?12:6.5)&&!ja.jask){if(q.zr!==2){q.zr=2;q.zp=false;q.zn=.4+L()*2}else if(q.zn<=0){q.zp=!q.zp;q.zn=q.zp?lub>0?2.4+L()*2:lub<0?.35:1+L()*1.2:lub>0?1.5+L()*2:3+L()*5}cel=q.zp?kam.position:null}else q.zr=0;
  /* kto drzemie, ma zamknięte oczy; rozmowa budzi */{const s=q.zaj?.f==='dormitar'&&!rozm&&!q.przerwa;if(s!==!!q.drzem){q.drzem=s;q.b.spi?.(s)}if(s)return}
  wzrok(q,cel,dt)}
const obrot=(k,c,t)=>k+Math.atan2(Math.sin(c-k),Math.cos(c-k))*t;
function wCioci(x,z){const c=Math.cos(W.CIOCIA.ry),s=Math.sin(W.CIOCIA.ry);return[W.CIOCIA.x+x*c+z*s,W.CIOCIA.z-x*s+z*c]}
const SIEDZ=[[-1.5,1.06],[.3,1.06],[-1.22,1.45],[.02,1.45]],ROSA_STOL=[.02,-.86];
async function mieszkancy(){zycie=stworzZycieWsi();for(const id in LUDZIE){const l=LUDZIE[id],q=figura(l.a,l.h),d=W.DRZWI[id];Object.assign(q,{x:d.x,z:d.z,k:d.k,k0:d.k,id});q.y=W.grunt(q.x,q.z);npc[id]=q;const kol={get x(){return q.x},get z(){return q.z},get y(){return q.y},r:.34};X.przeszkody.push(kol);if(id==='rosa')rosaTu();await new Promise(r=>setTimeout(r,8))}
  for(const [a,x,z,h] of [['krowa',-66,44,1.7],['krowa',-61.6,43.4,1.62],['owca',-60,36,1.1],['owca',-62.5,38.5,1.0]]){const q=figura(a,h);Object.assign(q,{x,z,y:W.ziemia(x,z),k:Math.random()*6,k0:0,pasie:1,x0:x,z0:z});q.k0=q.k;npc[a+x]=q;X.przeszkody.push({x,z,r:.5});X.cele.push({es:a==='krowa'?'la vaca':'la oveja',pl:a==='krowa'?'krowa':'owca',p:V(x,q.y+h*.55,z),r:h*.6,q:V(x,q.y+h,z)})}}
/* na jakiej wysokości postać siedzi, żeby oczy wszystkich były nad stołem na równi */
const podst=q=>{if(q&&!q.oko){const g=q.b.m.children[1].geometry;g.computeBoundingBox();q.oko=(g.boundingBox.min.y+g.boundingBox.max.y)/2}return Math.max(.02,1.15-(q?q.oko*q.h:1.05))};
/* Rosa siedzi przy stole do końca obiadu i dopóki ktoś jest w domu; potem sama wychodzi do ogrodu */
const rosaPrzy=q=>q.stol&&(P.intro<2||Math.hypot(ja.x-W.CIOCIA.x,ja.z-W.CIOCIA.z)<8&&S.h<17);
function rosaTu(){const q=npc.rosa;if(!q||q.siad||q.dom)return;q.stol=P.intro<2||Math.hypot(ja.x-W.CIOCIA.x,ja.z-W.CIOCIA.z)<8&&S.h<17;zycie?.stop(q);q.wDomu=q.stol;if(q.stol){[q.x,q.z]=wCioci(...ROSA_STOL);q.k=q.k0=W.CIOCIA.ry;q.y=W.CIOCIA.y+.5}else{const d=W.DRZWI.rosa;Object.assign(q,{x:d.x,z:d.z,k0:d.k});q.y=W.ziemia(q.x,q.z)}}
let zycie=null;const uCzego=()=>{const o=[{x:ja.x,z:ja.z,y:ja.y,k:ja.k,nr}];for(const i in osoby)if(osoby[i].jest!==false){osoby[i].nr=+i;o.push(osoby[i])}return o};
/* zdanie rzucone w przejściu: mała kartka na dole, rozmowa się nie otwiera */
/* gracie zdalnie: kto stoi blisko, słyszy rozmowę, którą prowadzi druga osoba, i może się w nią włączyć (corro.js) */
const naGlos=(kto,es,pl)=>corro.powiedziane(kto,es,pl);
/* głos znikąd: sam napis, bardzo cicho */
function szeptem(es){const n=$('napis'),t=esT(es);clearTimeout(rzuca.t);t.dataset.czyta=1;n.replaceChildren(t);Lektor.mow(es,'nikt',{glosno:.25,wolniej:1,slowo:(a,b)=>karty.napis.czytane(a,b)});n.hidden=false;rzuca.t=setTimeout(()=>n.hidden=true,4200)}
function rzuca(id,es,pl,zawsze){[es,pl]=wPore(es,pl,S.h);const n=$('napis'),t=esT(es);clearTimeout(rzuca.t);n.replaceChildren(el('p','kto',LUDZIE[id].i),t);if((zawsze||!otwarte())&&npc[id]){t.dataset.czyta=1;const q=npc[id],d=Math.hypot(q.x-ja.x,q.z-ja.z);Lektor.mow(es,id,{glosno:kl(1.15-d/14,.25,1),slowo:(a,b)=>{karty.napis.czytane(a,b);if(a>=0)q.mowi=.6}})}n.hidden=false;rzuca.t=setTimeout(()=>n.hidden=true,3200+es.length*70)}
/* myśl gracza: napis na dole, bez głosu */
function doSiebie(es){if(Array.isArray(es))es=es[0];const n=$('napis');clearTimeout(rzuca.t);n.replaceChildren(el('p','kto',P.imie||'Yo'),esT(es));n.hidden=false;rzuca.t=setTimeout(()=>n.hidden=true,3600+es.length*70)}
const celPracy=id=>questy.cel(id)||ladunek.cel(id)||posylki.cel(id)||(id==='mar'?korba.cel()||statki.cel():null),celOsoby=id=>celPracy(id)||wolanie.cel(id);
const corro=stworzCorro({npc,ja,P,osoby,LUDZIE,$,el,esT,imie,nr:()=>nr,S:()=>S,gram:()=>gram,obecni,zrob,otwarte,Lektor:()=>Lektor,Sluch:()=>Sluch,Pytania:()=>Pytania,uszy:()=>uszy,razem:q=>goscina.razem(q),zajety:id=>!!celPracy(id),zaSciana:q=>zaSciana(q),grunt:(x,z,y)=>W.grunt(x,z,y),przeszkody:()=>X.przeszkody,wPolZdania:()=>!!zdanko.stan()?.widac,czytaKartke:(a,b)=>karty.odp.czytane(a,b),czytaNapis:(a,b)=>karty.napis.czytane(a,b),
  pokazNapis(l,ms,po){const n=$('napis');clearTimeout(rzuca.t);n.replaceChildren(...l);n.hidden=false;rzuca.t=setTimeout(()=>{n.hidden=true;po()},ms)}});
/* rozmowy mieszkańców między sobą */
const charla=stworzCharle({npc,ja,LUDZIE,corro,oCzyms,el,esT,nr:()=>nr,S:()=>S,gram:()=>gram,otwarte,Lektor:()=>Lektor,Pytania:()=>Pytania,razem:q=>goscina.razem(q),cel:id=>celOsoby(id),wozi:()=>rodzina.stan().ma,stop:q=>zycie.stop(q),wstan:id=>{const q=npc[id];q.siadQ=null;q.mysl=1;doDomu(q)},czytaNapis:(a,b)=>karty.napis.czytane(a,b),
  pokazNapis(l,ms,po){const n=$('napis');clearTimeout(rzuca.t);n.replaceChildren(...l);n.hidden=false;rzuca.t=setTimeout(()=>{n.hidden=true;po()},ms)}});
const stworzZycieWsi=()=>stworzZycie({corro,charla,npc,ja,LUDZIE,ZACZEPKI,wCioci,rosaPrzy,ludzie:uCzego,mowi:rzuca,czasGry:()=>({dz:S.dz,h:S.h}),
  cel:celOsoby,wola:id=>questy.wola(id)||tablon.wola(id)||historie.wola(id)||goscina.wola(id)||cementerio.wola(id),wraca:(id,C)=>goscina.wraca(id,C),straz:(id,C)=>{const m=id==='mar'&&strazMariny(C.h,C.dz);return m?{...przyMiejscu(ZAJECIA.mar.find(z=>z.f===m)),v:2.2}:null},prog:id=>izby.DOMY[domKogo(id)]?.prog,slychac:q=>!q.zaj?.cicho&&goscina.razem(q)&&!charla.trwa(q.id)&&!charla.slychac()&&!ja.kryj&&!(q.iz&&goscina.skrada()),plac:(id,C)=>talia.plan(id,C)||tablon.plan(id,C)||cierre.plan(id,C)||casa.plan(id,C)||cementerio.plan(id,C)||gatos.plan(id,C)||aseo(id,C)||charla.plan(id,C)||rodzina.plan(id,C),zajety:id=>corro.wRozmowie(id)||!!ja.idzie&&Math.hypot(ja.idzie.x-npc[id].x,ja.idzie.z-npc[id].z)<1.4,wolno:()=>gram&&!otwarte()&&!ja.lezy&&!ja.siedzi&&!ja.jask&&!ja.ap&&P.intro>1&&!ja.stol});
function ruchOsoby(i,d){if(i===nr||!S.osoby[i]||!gram)return;let q=osoby[i];const wy=S.osoby[i].w||{},zw=S.osoby[i].zw+JSON.stringify(wy);if(q&&q.zw!==zw){const{x,z,y,k}=q;usunOsobe(i);q=null;d={...d,x,z,y,k,...d}}if(!q){q=osoby[i]=Object.assign(figura(S.osoby[i].zw,1.35,wy),{zw,x:d.x,z:d.z,y:d.y,k:d.k,cx:d.x,cz:d.z});q.et=el('b','gracz');q.et.dataset.g=i;$('nazwy').append(q.et)}q.et.textContent=imie(i)+(d.ap?' 📷':'');Object.assign(q,{cx:+d.x||0,cz:+d.z||0,cy:(+d.y||0)+(d.s?podst(q):0),ck:+d.k||0,wj:!!d.j,siad:!!d.s,lezy:typeof d.l==='string'?d.l:null,dr:Number.isInteger(d.dr)?d.dr:null,r:LUDZIE[d.r]?d.r:null});if(Math.hypot(q.cx-q.x,q.cz-q.z)>12){q.x=q.cx;q.z=q.cz;q.y=q.cy}}
const usunFigure=(q,cale)=>{scena.remove(q.b.m,q.sl);q.b.zwolnij(cale)};
function usunOsobe(i){const q=osoby[i];if(!q)return;scena.remove(q.b.m,q.sl);q.b.zwolnij();q.et.remove();delete osoby[i]}
let mojB=null,rece=null;

/* ---------- aparat ---------- */
const wewn=()=>{for(const n of W.wnetrza){const p=V(ja.x,0,ja.z).applyMatrix4(n.m);if(Math.abs(p.x)<n.a&&Math.abs(p.z)<n.b&&(!n.kolo||Math.hypot(p.x,p.z)<n.kolo)&&ja.y>n.y0-.6&&ja.y<n.y1)return n.id}return null};
const _v=V();function zasloniety(p,c){if(zapasy.wPiwnicy())return false;const k=kam.position,L=k.distanceTo(p);if(L<4)return false;for(let i=1;i<14;i++){const t=i/14;_v.lerpVectors(k,p,t);if(W.ziemia(_v.x,_v.z)>_v.y+.4&&(1-t)*L>(c.r||1)+1)return true}for(const d of [...X.domy,...W.bryly]){const a=p.x-k.x,b=p.z-k.z,l=a*a+b*b,t=((d.x-k.x)*a+(d.z-k.z)*b)/l;if(t<.03||t>1||Math.hypot(d.x-p.x,d.z-p.z)<d.r+2.4)continue;if(Math.hypot(k.x+a*t-d.x,k.z+b*t-d.z)<d.r*.85&&mix(k.y,p.y,t)<d.h-.5)return true}return false}
/* Co widać na zdjęciu. Kropkę dostaje tylko rzecz, której powierzchnię widać w tej klatce i która jest na odbitce dość duża,
   żeby ją rozpoznać. Kropka leży na widocznym kawałku rzeczy. W tłoku zostaje ta wyraźniejsza, a obrączka znaczy: podejdź bliżej. */
const ODBITKA=[880,634],BAZA=Math.tan(35*Math.PI/180),powiekszenie=()=>BAZA/Math.tan(kam.fov*Math.PI/360)*(innerWidth<innerHeight?1.3:1);
/* próby na kole: gęsto, żeby trafić też w linę albo gałązkę */
const PROBY=[[0,0]];for(let q=1;q<=4;q++)for(let i=0;i<q*6;i++){const a=i/(q*6)*6.2832+q*.5;PROBY.push([Math.cos(a)*q*.2,Math.sin(a)*q*.2])}
const _q=V(),NIEBO=254.6;
/* Punkt ekranu (0–1), w którym widać rzecz, albo null. Z głębi obrazu wiadomo, jaki punkt świata jest w każdej próbie: liczy się tylko to,
   co leży na rzeczy, a nie na ziemi pod nią ani na czymś za nią. Gdy większość prób zatrzymuje się na czymś bliższym, rzecz jest zasłonięta. */
function widoczny(c,G,x,y,o,skY,wn){
  const z=_v.copy(c.p).sub(G.oko).dot(G.przod),R=Math.min(.3,c.r/o*skY),rr=c.duzy?c.r*1.8+.4:c.r*1.15+(c.zyje?.05:.03),nad=!wn&&!c.duzy&&c.p.y-(c.zi??=c.zyje?undefined:W.ziemia(c.p.x,c.p.z))>Math.max(.10,c.r*.5);
  let n=0,przed=0,ile=0,naj=null,nd=9;
  for(const [a,b] of PROBY){const u=(x+1)/2+a*R/kam.aspect,v=(y+1)/2+b*R,d=G.pkt(u,v,_q);if(d<0)continue;ile++;const w=Math.hypot(a,b);let q;
    if(c.niebo){if(d<(c.hor?200:NIEBO)){przed++;continue}q=w}
    else if(c.duch){if(d<z-.2){przed++;continue}q=w}
    else if(z>250){if(d<200){przed++;continue}if(d>NIEBO)continue;q=w}
    else{q=_q.distanceTo(c.p);if(q>rr){if(d<z-c.r*.5)przed++;continue}if(nad&&_q.y-W.ziemia(_q.x,_q.z)<.06)continue;q=q/rr+w*.5}
    n++;if(q<nd){nd=q;naj=[u,v]}}
  return naj&&przed<=ile*(c.hor?.1:.55)&&n>=(c.cienkie?2:3)?naj:null}
/* każda rzecz przechodzi najpierw przez najtańsze sprawdzenia: miejsce, odległość, kierunek; dopiero reszta jest porównywana z obrazem */
function wKadrze(G){
  const wn=wewn(),k=G?G.oko:kam.position,po=powiekszenie(),l=[],poz=[],byly=new Set(),sk=Math.min(innerWidth/ODBITKA[0],innerHeight/ODBITKA[1]),skY=.5/Math.tan(kam.fov*Math.PI/360),odst=innerWidth<innerHeight?58:40,fw=G?G.przod:kam.getWorldDirection(_fw);
  const rzecz=c=>{if(c.wn?c.wn!==wn:wn&&!c.duzy&&!c.zyje&&!c.niebo)return;const p0=c.p,dx=p0.x-k.x,dy=p0.y-k.y,dz=p0.z-k.z,prz=dx*fw.x+dy*fw.y+dz*fw.z;if(prz<-c.r)return;const o=Math.sqrt(dx*dx+dy*dy+dz*dz);if(!c.duzy&&!c.niebo&&o>(c.dal||90))return;
    const roz=c.r/o*po;if(roz<(c.drobne?.030:.026)||roz>1.9&&!c.duzy&&!c.niebo||c.gdy&&!c.gdy())return;
    // czynność ma zapasowe miejsca na postaci, gdy łapy z rzeczą akurat coś zasłania
    let px,py,jest=0;for(const p of c.alt?[p0,...c.alt]:[p0]){_v.copy(p);G?_v.applyMatrix4(G.mac):_v.project(kam);if(_v.z>1||Math.abs(_v.y)>1.2||Math.abs(_v.x)>1.2)continue;px=_v.x;py=_v.y;
     if(G){const q=widoczny(p===p0?c:{...c,p},G,px,py,o,skY,wn);if(!q)continue;px=q[0]*2-1;py=q[1]*2-1}else if(!c.duzy&&!c.niebo&&zasloniety(p,c))continue;jest=1;break}if(!jest)return;
    const x=px*innerWidth/2/sk,y=-py*innerHeight/2/sk;if(Math.abs(x)>418||Math.abs(y)>296)return;
    l.push({c,x:px,y:py,u:x/880+.5,v:y/634+.5,X:x,Y:y,roz,zna:zna(c.es),tlok:0,w:Math.min(roz,.16)+.10*(1-Math.hypot(x/400,y/285))+(c.drobne?.12:0)+(c.czyn?.24:0)-(c.niebo||c.duzy?.06:0)})};
  for(const q of [X.cele,biezace(kam,S,npc,srPola,wn),...[robaczki,kury,...(ja.jask?[]:[ptaki])].map(q=>q.kadr((es,pl,x,y,z,r,o)=>({es,pl,p:V(x,y,z),r,...o}))),Dz.cele(S,ja),...(ja.jask?[]:[ptaki.czyny((v,zd,x,y,z,r,o)=>({es:v[0],pl:v[1],zd,p:V(x,y,z),r,zyje:1,czyn:1,...o}))]),drwa.cele(),setas.cele(),conchas.cele(),...(ja.jask?[]:[celeJezy(ja),nidos.cele(),insectos.cele(),gatos.cele()]),drzewka.cele(),wolanie.cele(),studnia.cele(),czasowniki({kam,npc,osoby,LUDZIE,imie,h:S.h,jask:ja.jask,pole:polaRosna()}),ksiazki.cele(PK_,wn),slowaWiatru()])for(const c of q)rzecz(c);
  l.sort((a,b)=>a.zna-b.zna||b.w-a.w);for(const q of l){if(byly.has(q.c.es))continue;const p=poz.find(p=>Math.hypot(p.X-q.X,p.Y-q.Y)<odst);if(p){if(!q.zna)p.tlok++;continue}byly.add(q.c.es);poz.push(q);if(poz.length>=60)break}
  for(const p of poz)p.tlok=p.tlok&&l.some(q=>!q.zna&&!byly.has(q.c.es)&&Math.hypot(p.X-q.X,p.Y-q.Y)<odst)?1:0;return poz}
/* w wizjerze nie ma żadnych znaków: co jest na zdjęciu, gra ocenia dopiero z gotowej odbitki */
const _fw=V();
function aparat(wl){if(wl)wieza.odloz();if(wl&&(ja.lezy||ja.drab||!P.narz.includes('camara')||ja.jask))return;ja.ap=wl;ja.zoom=0;ja.idzie=ja.praca=null;$('celownik').hidden=$('wizjer').hidden=!wl;if(wl){DZ.wez();wybierz('camara',true)}else if(ja.narz==='camara')wybierz('mano',true);rozmiar()}
/* kto z mieszkańców zmieścił się w kadrze */
const osobyWKadrze=()=>Object.keys(LUDZIE).filter(id=>{const q=npc[id];if(!q||!q.jest)return false;_v.set(q.x,q.y+q.h*.7,q.z);if(_v.distanceTo(kam.position)>24||zasloniety(_v.clone(),{r:.6}))return false;_v.project(kam);return _v.z<1&&Math.abs(_v.x)<.92&&Math.abs(_v.y)<.92});
/* czasownik ze zdjęcia: zdanie o tym, co ta osoba właśnie robi; każde słowo da się dotknąć */
const zdZdj=z=>{const p=esT(z[0]);p.classList.add('czyn');return p},PK_=(es,pl,x,y,z,r)=>({es,pl,p:V(x,y,z),r,zyje:1}),polaRosna=()=>{const l=[];for(let i=0;i<POLA;i++){const p=S.pole[i];if(p&&p.r){const [x,z]=srPola(i);l.push([x,W.ziemia(x,z)+.24,z])}}return l};
function zdjecie(){
  /* sama klatka zdjęcia powstaje w większej rozdzielczości i drobniejszym pędzlem niż obraz w grze, więc jest ostrzejsza */
  const R0=rozd,D0=malarz.U.uDrobne.value,kadrW=Math.min(innerWidth,innerHeight/.72),duzo=Math.sqrt((dotyk?2.6e6:4.4e6)/(innerWidth*innerHeight));rozd=Math.max(R0,Math.min(1500/kadrW,duzo));if(rozd!==R0)rozmiar();malarz.pedzel=Math.max(.55,malarz.pedzel*.76);malarz.U.uOstrz.value=1.5;malarz.U.uDrobne.value=1;malarz.U.uPole.value=.58;
  rece.gr.visible=false;scenaKart.visible=false;malarz.U.uPole.value=.5;rysuj(0);scenaKart.visible=true;const l=window.VILLA.__kadr=wKadrze(glebia(sklad));questy.foto(es=>l.some(q=>q.c.es===es),osobyWKadrze());const c=el('canvas'),W0=Math.round(kl(Math.min(X.plotno.width,X.plotno.height/.72),880,1400)),Hh=Math.round(W0*.72),r=c.getContext('2d'),pw=X.plotno.width,ph=X.plotno.height,sk=Math.min(pw/W0,ph/Hh),sw=W0*sk,sh=Hh*sk;c.width=W0;c.height=Hh;r.drawImage(X.plotno,(pw-sw)/2,(ph-sh)/2,sw,sh,0,0,W0,Hh);
  malarz.U.uOstrz.value=1;malarz.U.uDrobne.value=D0;malarz.U.uPole.value=.78;rozd=R0;rozmiar();
  const zlec=zdania.zdjecie(l,c);galeria.nowe(c,l);
  DZ.migawka();$('blysk').classList.remove('jest');void $('blysk').offsetWidth;$('blysk').classList.add('jest');aparat(false);klaw.clear();
  const f=el('div','foto'),k=el('div','kadr wywol'),pod=el('div','podpis');pod.setAttribute('role','status');k.append(c);if(zlec)pod.append(el('p','reka','Esta es la foto que busca Inés.'));const nowych=l.filter(q=>!q.zna).length,tlok=l.some(q=>q.tlok);pod.append(el('p','',l.length?(nowych?`Toca los puntos para conocer las palabras. Nuevas: ${nowych}.`:'Ya conoces todo lo que hay en esta foto.')+(tlok?' Donde el punto tiene un anillo hay más cosas: haz otra foto más cerca.':''):'En esta foto no se ve nada bien. Acércate más.'));
  for(const q of l){const u=q.u*100,v=q.v*100,b=el('button',(q.zna?'zna':'')+(q.tlok?' tlok':''),'·');b.type='button';b.style.left=u+'%';b.style.top=v+'%';b.setAttribute('aria-label',q.zna?q.c.es:'¿Qué es?');
    b.onclick=()=>{const m=el('canvas');m.width=m.height=160;const wx=u/100*W0,wy=v/100*Hh,z=kl(q.roz*W0*1.6,W0*.136,W0*.477);m.getContext('2d').drawImage(c,kl(wx-z/2,0,W0-z),kl(wy-z/2,0,Hh-z),z,z,0,0,160,160);const nowe=poznaj(q.c.es,q.c.pl,m.toDataURL('image/jpeg',.72));zdjecia.add(q.c.es);P.zdj=[...zdjecia].slice(-60);b.classList.add('zna');b.setAttribute('aria-label',q.c.es);const g=el('div','rzad'),gl2=gzik('🔊',()=>czytaj(q.c.zd?q.c.es+'. '+q.c.zd[0]:q.c.es));gl2.setAttribute('aria-label','Escuchar');const t=esB(q.c.es);if(q.c.zd){(P.zd??={})[q.c.es]=q.c.zd;zapisz()}pod.replaceChildren(t,...(q.c.zd?[zdZdj(q.c.zd)]:[]),...(nowe?[el('p','',q.c.zd?'Verbo nuevo':'Palabra nueva')]:[]),...(q.tlok?[el('p','','Aquí hay más cosas. Haz otra foto más cerca.')]:[]));if('speechSynthesis' in window)t.after(' ',gl2);const m2=mikrofon(),es=q.c.es;pod.append(m2);P.mow=P.mow||{};if(Sluch.glosem())sluchaj((t,k2)=>{if(!t.some(x=>Mowa.pasuje(x,es,'es')))return false;if(!P.mow[es]){P.mow[es]=1;dostan({monety:2},true)}DZ.slowo();setTimeout(()=>napiszS('¡Muy bien dicho!'),30);return true})};k.append(b)}
  const r2=el('div','rzad');r2.append(gzik('Guardar la foto',schowajZdj,'wazny'));f.append(k,pod,r2);$('polaroid').replaceChildren(f);$('polaroid').hidden=false;karty.polaroid.od=0;
}
function schowajZdj(){przestan();galeria.schowajNowe(S.dz);$('polaroid').hidden=true;if(P.intro===1&&Object.keys(P.slowa).length>=3){P.intro=2;zapisz();setTimeout(()=>seria('rosa',OBIAD.po,()=>{ja.siedzi=false;pokazUi();zastosuj();kartka(`${WEZ()} para sacar la cámara, el cuaderno o una herramienta. Toca las cosas para usarlas. El pueblo está fuera, a la derecha del camino.`,null,11000)}),500)}else if(P.intro===1)kartka(`Palabras que faltan en la foto de la mesa: ${3-Object.keys(P.slowa).length}.`)}
function czytaj(t,kto){przestan();Lektor.mow(t,kto||ja.rozmowca||'nikt')}

/* ---------- koło ekwipunku ---------- */
const doReki=()=>ja.jask?P.narz.filter(n=>n==='pico'):P.narz;
/* co można wyjąć: notes, aparat i narzędzia; w jaskini tylko kilof. Łapa nie jest narzędziem: chowa rzeczy ten, kto wybierze to, co już trzyma, albo środek koła */
const wKole=()=>[...(P.intro>1?[['cuaderno','el cuaderno']]:[]),...['camara',...Object.keys(NARZEDZIA).filter(n=>n!=='camara'&&n!=='mano')].filter(n=>doReki().includes(n)).map(n=>[n,NARZEDZIA[n][0]])];
const zKola=k=>{if(k==='cuaderno')return notes();if(k==='camara')return aparat(true);wybierz(ja.narz===k?'mano':k)};
const WEZ=()=>dotyk?'Mantén el dedo en la pantalla':'Mantén pulsado el ratón';
function wybierz(n,cicho){if(!P.narz.includes(n))return;const byl=ja.narz;ja.narz=n;ja.odloz=czas.value+(n==='permiso'?900:cicho?7:45);if(n!=='mano'&&ja.mebel)odlozWidmo();rece&&rece.wez(n);schowajWedke();if(ja.ap&&n!=='camara')aparat(false);if(!cicho&&n!==byl){DZ.wez();const [es,pl,,op]=NARZEDZIA[n];kartka(op,es,2600)}if(n==='azada'&&!ja.nasiono)ja.nasiono=Object.keys(P.nasiona).find(k=>P.nasiona[k]>0)||''}

/* ---------- wędka ---------- */
let wedka=null;const splawik=()=>{const g=grupa(()=>{daj('kolor',new THREE.SphereGeometry(.07,12,9),0,.02,0,0,0,0,0xd8281a);daj('kolor',new THREE.SphereGeometry(.071,12,9,0,6.283,1.57,1.57),0,.02,0,0,0,0,0xffffff);daj('drewno',X.walec(.008,.008,.12,5),0,.12,0)}),l=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3)),new THREE.LineBasicMaterial({color:0xf4f4f4,transparent:true,opacity:.7}));l.frustumCulled=false;scena.add(g,l);return{g,l}};
function wodaTu(){for(const d of [4.5,6.5,9]){const x=ja.x+Math.sin(ja.k)*d,z=ja.z+Math.cos(ja.k)*d,g=W.ziemia(x,z);if(g<X.MORZE-.5&&z<-55)return{x,z,y:X.MORZE,r:'morze'};const y=X.lustroRzeki(z);if(z>-60&&Math.abs(x-X.srodekRzeki(z))<8&&g<y-.25&&ja.y<y+4)return{x,z,y,r:'rzeka'};if(jezD(x,z)<-.6&&g<KRAS.woda-.3)return{x,z,y:KRAS.woda,r:'lago'};const s=stawTu(x,z);if(s&&g<s.y-.4&&Math.abs(ja.y-s.y)<4)return{x,z,y:s.y,r:'lago'}}return null}
function schowajWedke(){if(wedka){wedka.g.visible=wedka.l.visible=false;wedka.jest=false}}
function zarzuc(m){wedka??=splawik();Object.assign(wedka,{jest:true,m,t:0,branie:3+Math.random()*6,stan:'czeka'});wedka.g.visible=wedka.l.visible=true;wedka.g.position.set(m.x,m.y,m.z);rece.zamach();setTimeout(DZ.plusk,250);kartka('Espera. Cuando el corcho baje, ¡tira!',null,3000)}
function ciagnij(){if(wedka.stan==='bierze'){const l=RYBY[wedka.m.r],s=l.reduce((a,b)=>a+b[1],0);let r=Math.random()*s,n=l[0][0];for(const [a,b] of l){if((r-=b)<0){n=a;break}}DZ.plusk();dostan({[n]:1});if(n==='bota')kartka('No todo lo que pica es un pez.')}else kartka('Nada. Tira solo cuando el corcho desaparezca.');schowajWedke();rece.zamach()}
function tykWedki(dt){if(!wedka||!wedka.jest)return;wedka.t+=dt;const w0=wedka;if(w0.stan==='czeka'&&w0.t>w0.branie){w0.stan='bierze';w0.t=0;DZ.plusk()}else if(w0.stan==='bierze'&&w0.t>1.5){kartka('El pez se ha escapado. Prueba otra vez.');w0.stan='czeka';w0.t=0;w0.branie=3+Math.random()*6}
  w0.g.position.y=w0.m.y+(w0.stan==='bierze'?-.12+Math.sin(czas.value*22)*.05:Math.sin(czas.value*2.2)*.03);const a=w0.l.geometry.attributes.position,t=V(.27,.75,-1.35).applyMatrix4(kam.matrixWorld);a.setXYZ(0,t.x,t.y,t.z);a.setXYZ(1,w0.m.x,w0.g.position.y+.12,w0.m.z);a.needsUpdate=true;if(Math.hypot(ja.x-w0.m.x,ja.z-w0.m.z)>13)schowajWedke()}

/* ---------- meble w ręku ---------- */
let widmo=null;function wezMebel(n){zamknij();odlozWidmo();wybierz('mano',true);ja.mebel=n;const M=W.MEBLE[n];widmo=grupa(()=>M[4]());widmo.traverse(m=>{m.castShadow=false});scena.add(widmo);kartka('Entra en tu casa y ponlo donde miras.',W.MEBLE[n][0],4200)}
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
  if(!gram||otwarte()||ja.ap||ja.lot||ja.scenka||zapasy.mycie()||ja.korba||ja.woz||ja.drab||ja.lor||ja.lina)return null;let naj=0,o=null;patrzy.p=null;const daje=(w,f)=>{if(w>naj){naj=w;o=f();if(o){o.p=patrzy.p;o.c=patrzy.c}}patrzy.p=patrzy.c=null},of=(es,pl,czyn,f,dalej)=>({es,pl,czyn,f,dalej});
  if(ja.jask){const l=mapaJ;if(!l)return null;const blisko=(i,z)=>{const [x,y]=J.sr(i),a=x-ja.x,b=y-ja.z,d=Math.hypot(a,b);patrzy.c=[x,y,z];if(wsk){const q=Math.hypot(x-wsk.z.x,y-wsk.z.z);return q>1.1?0:2-q}return d>z?0:3-d+(d<.5?1:(a*Math.sin(ja.k)+b*Math.cos(ja.k))/d)};
    for(const i in l.skaly)if(!S.jask.wyb.includes(+i))daje(blisko(+i,2),()=>of(...RZECZY[l.skaly[i]].slice(0,2),P.narz.includes('pico')?'Golpea con el pico':'',()=>kop(+i),()=>P.narz.includes('pico')&&ja.jask&&!S.jask.wyb.includes(+i)));
    if(!S.jask.wyb.includes(l.skrzynia))daje(blisko(l.skrzynia,2.1)+.5,()=>of('el cofre','skrzynia','Ábrelo: la cerradura sabe una palabra',()=>{const zn=tasuj(X.cele.map(c=>[c.es,c.pl]).filter(c=>zna(c[0])))[0]||['el cofre','skrzynia'];zapytaj({es:zn[0],pl:zn[1],tytul:'El cofre se abre con una palabra'},()=>zrob('kop',{p:S.jask.p,i:l.skrzynia}))}));
    daje(blisko(l.zejscie,1.6)+.6,()=>of('la escalera','drabina',`Baja al nivel ${S.jask.p+1}`,()=>{poznaj('la escalera','drabina',null,true);zrob('pietro',{p:S.jask.p+1});ja.jaskK=''}));daje(blisko(l.start,1.5)+.2,()=>of('la salida','wyjście','Sal de la cueva',wyjdzZJaskini));return o}
  if(ja.siedzi){const q=npc.rosa;if(q&&P.intro===0)return of('la tía Rosa','ciocia Rosa','Hablar',()=>obiad());return null}
  if(ja.lezy)return sen.oferta(of);if(ja.kryj){goscina.oferty(daje,patrzy,of,wewn());return o}
  if(ja.mebel){const g=widmoGdzie();return g?of(W.MEBLE[ja.mebel][0],W.MEBLE[ja.mebel][1],'Ponlo aquí',()=>{const n=ja.mebel;P.meble[n]--;zrob('mebel',{nr:g.nr,n,x:g.x,z:g.z,k:g.k});odlozWidmo();DZ.buduj();poznaj(W.MEBLE[n][0],W.MEBLE[n][1],null,true)}):null}
  if(brazos.mam()){brazos.oferty(daje,patrzy,of);return o}
  if(ladunek.mam()){ladunek.oferty(daje,patrzy,of);drzewka.oferty(daje,patrzy,of);drwa.oferty(daje,patrzy,of);return o}
  for(const id in LUDZIE){const q=npc[id];if(q&&!q.lodz&&goscina.razem(q)&&(!zapasy.osobno()||Math.abs(q.y-ja.y)<1.5)){const s=patrzy(q.x,q.y+q.h*.6,q.z,3.4,.6,[q.h*.45,q.h*.35,.55]);patrzy.p=[q.x,q.y+q.h*.12,q.z];daje(s,()=>Object.assign(of(LUDZIE[id].i,LUDZIE[id].pl,'Hablar',()=>zagadaj(id)),{gada:id}))}}
  if(wieza.naGorze()){/* z wieży sięga się tylko do tego, co jest na wieży */drabiny.oferty(daje,patrzy,of);wieza.oferty(daje,patrzy,of);return o}
  if(campanario.naGorze()){drabiny.oferty(daje,patrzy,of);campanario.ofertyGora(daje,patrzy,of);return o}
  const wn=wewn();if(zapasy.osobno()){drabiny.oferty(daje,patrzy,of);zapasy.oferty(daje,patrzy,of,wn);return o}
  if(!wn||wn==='rosa')casa.oferty(daje,patrzy,of);questy.oferty(daje,patrzy,of,wn);ksiazki.oferty(daje,patrzy,of,wn);historie.oferty(daje,patrzy,of,wn);zdania.oferty(daje,patrzy,of,wn);galeria.oferty(daje,patrzy,of,wn);tablon.oferty(daje,patrzy,of,wn);talia.oferty(daje,patrzy,of,wn);goscina.oferty(daje,patrzy,of,wn);zapasy.oferty(daje,patrzy,of,wn);kury.oferty(daje,patrzy,of,wn);gatos.oferty(daje,patrzy,of,wn);ofertyJezy(daje,patrzy,of,poznaj,brazos.glaszcz,wn);rodowod.oferty(daje,patrzy,of,wn);molino.oferty(daje,patrzy,of,wn);faro.oferty(daje,patrzy,of,wn);ogrodki.oferty(daje,patrzy,of,wn);if(wn==='rosa'||campanario.wSrodku(wn))drabiny.oferty(daje,patrzy,of);campanario.oferty(daje,patrzy,of,wn);wygodka.oferty(daje,patrzy,of,wn);
  if(wn==='rosa'){const [x,z]=wCioci(-2.7,3.1);daje(patrzy(x,W.CIOCIA.y+1.15,z,3.2,.6,[.5,.8,.3])*.97,()=>of('el espejo','lustro','Cámbiate de ropa',doLustra))}
  if(!wn||campanario.wSrodku(wn)){const p=V(...(wn==='ladron2'?[LINA_W[0],PIETRO_ZEGARA+1.3,LINA_W[2]]:wn?LINA_W:[1.35,2,2.2])).applyMatrix4(macierz(-13.5,0,-17.5,.7));daje(patrzy(p.x,p.y-.2,p.z,2.8,.4),()=>of('la cuerda','lina','Tira',()=>{if(historie.lina())return poznaj('la cuerda','lina',null,true);campanario.bij();poznaj('la cuerda','lina',null,true);wizja('La cuerda no está rota.\nEntonces, ¿por qué nadie tocó la campana aquella noche?','',5200)}))}
  if(!wn){
    HASLA.forEach((s,i)=>{const p=W.szyldy[s.id].p;const sw=patrzy(p.x,p.y,p.z,5,.42)*.98;patrzy.p=[p.x,p.y-.66,p.z];daje(sw,()=>of(S.fab.gotowe.includes(i)?napis(i):'letrero','szyld: '+s.m[1].toLowerCase(),S.fab.gotowe.includes(i)?'Lee':'Mira',()=>szyldCzyn(i)))});
    {const p=W.szyldy.alba.p;daje(patrzy(p.x,p.y,p.z,4.5),()=>of('el letrero','szyld bez właściciela','Mira',albaCzyn))}
    for(let n=0;n<MAKS;n++){if(!S.domy[n]?.dz)continue;const p=W.szyldy['dz'+n].p;const bud=()=>of(S.domy[n].etap<8?'construir':'la casa',S.domy[n].etap<8?'budować':'dom',S.domy[n].etap<8?`Construye: ${W.CZESCI[S.domy[n].etap][0]}`:'La casa está terminada',()=>buduj(n));daje(patrzy(p.x,p.y,p.z,4.5,.5),bud);if(wsk&&S.domy[n].etap<8){const [x,z,,y]=S.domy[n].dz;daje(patrzy(x,y+1,z,7.5,1,[1,1.6,2.6])*.7,bud)}}
    ofertyDzialki(daje,of);
    for(const d of W.DRZEWA)if(!(d.id in S.ciete)&&Math.abs(d.x-ja.x)<(wsk?ZASIEG:4)&&Math.abs(d.z-ja.z)<(wsk?ZASIEG:4))daje(patrzy(d.x,(wsk?W.ziemia(d.x,d.z):ja.y)+1.1,d.z,3.2,.5,[1,3.2,1])*.9,()=>of('el árbol','drzewo',P.narz.includes('hacha')?'Corta':'',()=>tnij(d),()=>P.narz.includes('hacha')&&!(d.id in S.ciete)));
    for(const [i,[x,z]] of [[-41,24],[-43.5,30],[-38.5,29]].entries())daje(patrzy(x,W.ziemia(x,z)+1.7,z,3.4,.6)*.95,()=>of('la naranja','pomarańcza','Coge',()=>zrob('zryw',{co:'naranja',n:i})));
    for(let i=0;i<3;i++){const x=-64+i*1.5,z=24+i*.5;daje(patrzy(x,W.ziemia(x,z)+.6,z,2.8,.5),()=>of('la miel','miód','Coge un poco',()=>zrob('zryw',{co:'miel',n:i})))}
    wolanie.oferty(daje,patrzy,of);brazos.oferty(daje,patrzy,of);studnia.oferty(daje,patrzy,of);cierre.oferty(daje,patrzy,of);handel.kosz.oferty(daje,patrzy,of);setas.oferty(daje,patrzy,of);conchas.oferty(daje,patrzy,of);cementerio.oferty(daje,patrzy,of);insectos.oferty(daje,patrzy,of);nidos.oferty(daje,patrzy,of);drzewka.oferty(daje,patrzy,of);skok.oferty(daje,patrzy,of);
    for(const t of stoly)daje(patrzy(t.x,t.y,t.z,3.6,.6,[.6,.4,.6]),()=>of('el tablero','plansza','Mira quién juega a las letras',()=>notes('litery')));for(const t of litery.stoly())daje(patrzy(t.x,t.y+.85,t.z,4.2,.6,[.6,.4,.7]),()=>of('la partida','partia (gry)',`Siéntate: juega ${imie(t.wl)}`,()=>litery.dolacz(t.wl)));
    if(ja.y<-3&&wJaskini(ja.x,ja.z,ja.y))wszystkieZyly().forEach((q,i)=>{if(!zabrana(S,i))daje(patrzy(q.x,q.y,q.z,2.9,.45,[.8,.9,.8]),()=>of(...RZECZY[q.co].slice(0,2),P.narz.includes('pico')?'Golpea con el pico':'',()=>rozbij(i),()=>P.narz.includes('pico')&&!zabrana(S,i)&&wJaskini(ja.x,ja.z,ja.y)))});
    {const a=W.JAMA;daje(patrzy(a.x+Math.sin(a.k)*.5,ja.y+1.2,a.z+Math.cos(a.k)*.5,3.6,.7,[.8,.9,1.3]),()=>of('la cueva','jaskinia','Entra',wejdzDoJaskini))}
    if(Math.hypot(ja.x-winda.podl.x,ja.z-winda.podl.z)<34)korba.oferty(daje,patrzy,of);if(!ja.law&&Math.abs(ja.y-LAWKA.y)<.6)daje(patrzy(LAWKA.x,LAWKA.y+.45,LAWKA.z,2.4,.45,[.9,.2,.35]),()=>of('el banco','ławka','Siéntate y mira el mar',()=>{ja.law={...LAWKA,t:0};ja.idzie=null;poznaj('el banco','ławka',null,true)}));wozy.oferty(daje,patrzy,of);ladunek.oferty(daje,patrzy,of);drwa.oferty(daje,patrzy,of);drabiny.oferty(daje,patrzy,of);
    // pole
    if(wsk?wsk.z&&Math.hypot(wsk.z.x-ja.x,wsk.z.z-ja.z)<ZASIEG:Math.abs(ja.x+42)<11&&Math.abs(ja.z-64)<9.5){const od=kl((ja.oczy)/Math.max(.2,Math.tan(kl(-ja.g,.05,1.3))),.6,2.8),x=wsk?wsk.z.x:ja.x+Math.sin(ja.k)*od,z=wsk?wsk.z.z:ja.z+Math.cos(ja.k)*od,c=Math.round((x+42)/2+3.5),r=Math.round((z-64)/2.3+2.5),i=r*8+c;if(c>=0&&c<8&&r>=0&&r<6){if(wsk){const X0=(c-3.5)*2-42,Z0=(r-2.5)*2.3+64;patrzy.c=[X0,Z0,3];patrzy.p=[X0,W.ziemia(X0,Z0)+.4,Z0]}daje(wsk?.7:.93,()=>poleCzyn(i,of))}}
    if(wsk){const m=wsk.w;if(m){patrzy.c=[m.x,m.z,10.5];patrzy.p=[m.x,m.y+.2,m.z];daje(.5,()=>of('el agua','woda',P.narz.includes('cana')?'Lanza la caña':'Marina tiene la caña',()=>{if(!P.narz.includes('cana'))return kartka('Marina tiene la caña. Está en el muelle, abajo.');wybierz('cana',true);zarzuc(m)}))}}
    else if(ja.narz==='cana'){if(wedka&&wedka.jest)return of('la caña de pescar','wędka','¡Tira!',ciagnij);const m=wodaTu();if(m)daje(.9,()=>of('el agua','woda','Lanza la caña',()=>zarzuc(m)))}
  }else{
    alkowa.oferty(daje,patrzy,of,wn);sen.oferty(daje,patrzy,of,wn,' (mira abajo para moverla)');
    for(const id in meb){const m=meb[id];if('dom'+m.nr!==wn)continue;daje(patrzy(m.q.x,ja.y+.5,m.q.z,2.6,.55,[.3,.6,.7]),()=>of(W.MEBLE[m.q.n][0],W.MEBLE[m.q.n][1],'Cógelo y muévelo',()=>{const n=m.q.n;zrob('zabierz',{nr:m.nr,id:+id});setTimeout(()=>{if(P.meble[n]>0)wezMebel(n)},gosc()?500:30)}))}
  }
  return o||(wolanie.krzyk()?of('gritar','krzyczeć','Grita',krzycz):o);
}
/* własna ziemia: zajmowanie z pozwoleniem w ręku, równanie łopatą i sześć grządek z przodu */
let zar=null;
function zarysTyk(){
  if(ja.narz!=='permiso'||ja.ap||ja.jask||ja.lezy||ja.stol||wewn()){if(zar)zar.ukryj();ja.dzi=null;return}if(otwarte()&&ja.dzi)return;zar??=Dz.zarys();
  let t=2;const c=Math.cos(ja.g),y0=ja.y+ja.oczy;while(t<34&&y0+Math.sin(ja.g)*t>W.ziemia(ja.x+Math.sin(ja.k)*c*t,ja.z+Math.cos(ja.k)*c*t))t+=.6;const D=kl(t*c,10,30),st=Math.PI/12,k0=ja.k+Math.PI,b=ja.dzi;
  const k=b&&Math.abs(Math.atan2(Math.sin(k0-b.d[2]),Math.cos(k0-b.d[2])))<st*.62?b.d[2]:Math.round(k0/st)*st,X0=ja.x+Math.sin(ja.k)*D-4*Math.sin(k),Z0=ja.z+Math.cos(ja.k)*D-4*Math.cos(k);if(b&&b.d[2]===k&&Math.hypot(X0-b.d[0],Z0-b.d[1])<.42)return;
  const d=[Math.round(X0*2)/2,Math.round(Z0*2)/2,k];ja.dzi={d,zle:zar.pokaz(d,S,nr)}}
function ofertyDzialki(daje,of){
  const od=kl(ja.oczy/Math.max(.2,Math.tan(kl(-ja.g,.05,1.3))),.6,2.8),q=wsk?wsk.z&&Math.hypot(wsk.z.x-ja.x,wsk.z.z-ja.z)<ZASIEG?[wsk.z.x,wsk.z.z]:null:[ja.x+Math.sin(ja.k)*od,ja.z+Math.cos(ja.k)*od];
  if(ja.dzi){const {d,zle}=ja.dzi,[x,z]=Dz.sw(d,0,6);if(!wsk||q&&Dz.pole(d,...q)>=0){patrzy.p=[x,W.ziemia(x,z)+1.1,z];patrzy.c=null;daje(.955,()=>of('la parcela','działka',zle?zle[0]:'Quédate con esta tierra',()=>{if(zle){DZ.nie();return kartka(zle[0])}zapytaj({es:'la parcela',pl:'działka',tytul:'Un trozo de tierra para tu casa'},()=>zrob('dzialka',{x:d[0],z:d[1],k:d[2]}))}))}return}
  if(!q)return;for(let n=0;n<MAKS;n++){const m=S.domy[n],d=m?.dz;if(!d||Math.hypot(q[0]-d[0],q[1]-d[1])>17)continue;const i=Dz.pole(d,...q);if(i<0)continue;const niw=(m.niv?.[i]||0)<Dz.CIOSY,[X0,Z0]=Dz.srodekPola(d,i),j=Dz.ktoraGrzadka(d,...q),zn=Dz.nierowno(d,i);
    if(niw&&zn>(j<0?.12:.28)){const [a,b]=wsk?[X0,Z0]:q;patrzy.p=[a,W.ziemia(a,b)+.4,b];patrzy.c=[a,b,3];const dalej=()=>P.narz.includes('pala')&&(S.domy[n].niv?.[i]||0)<Dz.CIOSY&&!Dz.drzewoWPolu(S,d,i);daje(wsk?.6:.62,()=>of('la tierra','ziemia',P.narz.includes('pala')?'Allana la tierra':'',()=>rownaj(n,i),dalej))}
    else if(j>=0){const [a,b]=Dz.grzadkaXZ(d,j);patrzy.p=[a,W.ziemia(a,b)+.4,b];patrzy.c=[a,b,3];daje(wsk?.72:.93,()=>poleCzyn(48+n*6+j,of))}}}
function rownaj(n,i){if(!P.narz.includes('pala'))return kartka(GOLE.pala);const d=S.domy[n].dz;if(Dz.drzewoWPolu(S,d,i))return kartka('Primero corta el árbol.');if(ja.narz!=='pala')wybierz('pala',true);ja.odloz=czas.value+6;if(ja.zajete>czas.value)return;ja.zajete=czas.value+.5;rece.zamach();
  setTimeout(()=>{const x=ja.x+Math.sin(ja.k)*1.5,z=ja.z+Math.cos(ja.k)*1.5;DZ.ziemia();poznaj('la tierra','ziemia',null,true);odpryski({x,y:W.ziemia(x,z)+.15,z,n:V(0,1,0)},0x7a5236);zrob('nivel',{n,i})},170)}
function poleCzyn(i,of){const p=S.pole[i];
  if(!p)return of('la tierra','ziemia',P.narz.includes('azada')?'Remueve la tierra':'',()=>{if(!P.narz.includes('azada'))return kartka(GOLE.azada);wybierz('azada',true);rece.zamach();DZ.ziemia();poznaj('la tierra','ziemia',null,true);zrob('spulchnij',{i})});
  if(p.r&&p.et>=3)return of(...RZECZY[p.r].slice(0,2),'Recoge',()=>{DZ.ziemia();zrob('zbierz',{i})});
  if(!p.r){const n=ja.nasiono&&P.nasiona[ja.nasiono]?ja.nasiono:Object.keys(P.nasiona).find(k=>P.nasiona[k]>0);return n?of(RZECZY[n][0],'nasiona: '+RZECZY[n][1],`Siembra (quedan ${P.nasiona[n]})`,()=>{P.nasiona[n]--;ja.nasiono=P.nasiona[n]?n:'';DZ.ziemia();zrob('siej',{i,r:n});zapisz()}):of('la semilla','nasiono','Lola vende semillas',()=>{})}
  if(!p.w)return of(...RZECZY[p.r].slice(0,2),!P.narz.includes('regadera')?'Tiene sed':P.woda?`Riega (${P.woda})`:'Llena la regadera en el pozo',()=>{if(!P.narz.includes('regadera'))return kartka(GOLE.regadera);if(!P.woda)return DZ.nie();wybierz('regadera',true);rece.zamach();DZ.plusk();P.woda--;zrob('podlej',{i});zapisz()});
  return of(...RZECZY[p.r].slice(0,2),'Está creciendo',()=>{});
}
/* bez narzędzia: sama myśl, że łapami się nie da; kto ma narzędzie, mówią dopiero zapytani mieszkańcy */
const GOLE={hacha:'Con las manos no puedo cortarlo.',pico:'Con las manos no puedo romperla.',pala:'Con las manos no acabo nunca.',azada:'Esta tierra está muy dura para mis manos.',regadera:'Tiene sed y no tengo con qué regar.'};
function tnij(d){if(!P.narz.includes('hacha'))return kartka(GOLE.hacha);if(ja.narz!=='hacha')wybierz('hacha',true);ja.odloz=czas.value+6;if(ja.zajete>czas.value)return;ja.zajete=czas.value+.42;rece.zamach();setTimeout(()=>{DZ.rab();d.cios=(d.cios||0)+1;d.drzy=1;poznaj('el árbol','drzewo',null,true);if(d.cios>=5){d.cios=0;drwa.zetnij(d)}},150)}
function kop(i){if(!P.narz.includes('pico'))return kartka(GOLE.pico);if(ja.zajete>czas.value)return;ja.zajete=czas.value+.36;ja.cios=ja.cios||{};mojB.mowi=.25;DZ.kilof();const m=J.trzes(i);if(m){m.rotation.z=(Math.random()-.5)*.14}ja.cios[i]=(ja.cios[i]||0)+1;if(ja.cios[i]>=3){delete ja.cios[i];zrob('kop',{p:S.jask.p,i})}}
/* żyła w ścianie prawdziwej jaskini: pięć uderzeń, odpryski lecą na boki */
function rozbij(i){if(!P.narz.includes('pico'))return kartka(GOLE.pico);if(ja.narz!=='pico')wybierz('pico',true);ja.odloz=czas.value+6;if(ja.zajete>czas.value)return;ja.zajete=czas.value+.44;rece.zamach();const q=zylaTu(i),k='z'+i;setTimeout(()=>{DZ.kilof();odpryski(q);q.g.position.copy(q.p).addScaledVector(q.n,-Math.random()*.02);ja.cios=ja.cios||{};ja.cios[k]=(ja.cios[k]||0)+1;if(ja.cios[k]>=5){delete ja.cios[k];q.g.position.copy(q.p);szur(260,.5,.25);zrob('zyla',{i})}},160)}
let odpr=null;function odpryski(q,kol=0xcbb894){odpr??=(()=>{const G=new THREE.TetrahedronGeometry(.035);G.setAttribute('color',new THREE.BufferAttribute(new Float32Array(G.attributes.position.count*3).fill(1),3));const g=new THREE.InstancedMesh(G,mat.gladki,16);g.frustumCulled=false;g.visible=false;scena.add(g);return{g,l:[],o:new THREE.Object3D(),t:0}})();const k=new THREE.Color(kol);odpr.t=.9;odpr.y=ja.y;odpr.l=Array.from({length:16},(_,i)=>{odpr.g.setColorAt(i,k.clone().multiplyScalar(.6+Math.random()*.6));return{p:V(q.x,q.y,q.z),v:V((Math.random()-.5)*2.4,Math.random()*2.2,(Math.random()-.5)*1.4).addScaledVector(q.n,.6+Math.random()*2),r:Math.random()*6}});odpr.g.instanceColor.needsUpdate=true;odpr.g.visible=true}
function tykOdpryskow(dt){if(!odpr||odpr.t<=0)return;odpr.t-=dt;odpr.l.forEach((q,i)=>{q.v.y-=9*dt;q.p.addScaledVector(q.v,dt);if(q.p.y<odpr.y+.03){q.p.y=odpr.y+.03;q.v.multiplyScalar(.3)}odpr.o.position.copy(q.p);odpr.o.rotation.set(q.r+q.p.x*9,q.r,q.p.z*7);odpr.o.scale.setScalar(kl(odpr.t*3));odpr.o.updateMatrix();odpr.g.setMatrixAt(i,odpr.o.matrix)});odpr.g.instanceMatrix.needsUpdate=true;if(odpr.t<=0)odpr.g.visible=false}
function wejdzDoJaskini(){poznaj('la cueva','jaskinia',null,true);ja.powrot=[ja.x,ja.z,ja.k];ja.jask=true;ja.jaskK='';aparat(false);if(!mojB)mojB=figura(P.zw,1.35,P.wyg||{});mojB.jest=true;schowajWedke();if(P.narz.includes('pico'))wybierz('pico',true);zastosuj();rozmiar();kartka(P.narz.includes('pico')?'Pica las rocas. Busca el cofre y la escalera.':'Sin pico no puedes hacer mucho. Lo tiene Pedro.')}
function wyjdzZJaskini(){ja.jask=false;J.ukryj();mapaJ=null;const a=W.JAMA;ja.x=a.x+Math.sin(a.k)*2.2;ja.z=a.z+Math.cos(a.k)*2.2;ja.k=a.k;ja.g=0;ja.y=W.grunt(ja.x,ja.z);if(mojB)mojB.jest=false;wybierz('mano',true);rozmiar()}
/* ---------- budowa domu ---------- */
function koszt(k){return Object.entries(k).map(([a,n])=>a==='monety'?`${n} monedas`:`${RZECZY[a][0]} ×${n}`).join(', ')}
const stac=k=>Object.entries(k).every(([a,n])=>a==='monety'?P.monety>=n:ile(a)>=n);
function buduj(n){const e=S.domy[n].etap;if(e>=8)return kartka('Esta casa está terminada. Pedro hace muebles.');if(!e){const g=Dz.gotowyGrunt(S.domy[n].dz,S)||drwa.wDomu(S.domy[n].dz);if(g){DZ.nie();return kartka(g[0],null,6000)}}const b=BUDOWA[e],ok=stac(b.koszt),d=el('div','deska');d.append(el('h2','',n===nr?'Tu casa':'La casa: '+imie(n)),el('p','',`Ahora falta: ${W.CZESCI[e][0]}. Necesitas: ${koszt(b.koszt)}.`),el('p','',ok?`Cada parte de la casa se construye con palabras. Hoy hacen falta ${b.sl.length}.`:'Tienes: '+koszt(Object.fromEntries(Object.keys(b.koszt).map(k=>[k,k==='monety'?P.monety:ile(k)])))+'.'));const r=el('div','rzad'),g=gzik('Construir',()=>{$('arkusz').hidden=true;kilka(b.sl,'Una palabra es un ladrillo',()=>{if(!stac(b.koszt))return;for(const [a,q] of Object.entries(b.koszt))a==='monety'?P.monety-=q:P.plecak[a]-=q;zapisz();DZ.buduj();zrob('etap',{nr:n,e})})},'wazny');g.disabled=!ok;r.append(g,gzik('Más tarde',()=>$('arkusz').hidden=true));d.append(r);arkusz(d)}

/* ---------- rozmowy ---------- */
/* wizytówka przy talerzu: imię ręką Rosy spływa, własne pismo zostaje i stoi tam już zawsze */
const wizyt={};function wizytowka(i){if(wizyt[i])return wizyt[i];const c=document.createElement('canvas');c.width=640;c.height=250;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  const [sx,sz]=SIEDZ[i%4],[x,z]=wCioci([-1.22,.02,-1.56,.36][i%4],.25),[ox,oz]=wCioci(sx,sz),y=W.CIOCIA.y+1.012,k=Math.atan2(ox-x,oz-z),g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=k;const m=new THREE.MeshStandardMaterial({map:t,roughness:.95,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.42}),b=new THREE.MeshStandardMaterial({color:0xf3ead2,roughness:.95});
  for(const [q,mat] of [[1,m],[-1,b]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.30,.117),mat);p.position.set(0,.052,q*.024);p.rotation.set(-.42*q,q<0?Math.PI:0,0,'YXZ');if(q<0)p.rotation.x=-.42;p.castShadow=p.receiveShadow=true;g.add(p)}scena.add(g);
  const p=new Pismo(c,t,(g,w,h)=>{g.fillStyle='#f7efdb';g.fillRect(0,0,w,h);g.strokeStyle='#b5483a';g.lineWidth=7;g.strokeRect(12,12,w-24,h-24)},{px:150,mg:46,kap:u=>kapnij(V((u-.5)*.28,.012,.055).applyMatrix4(g.matrixWorld),y+.004)});g.updateMatrixWorld();return wizyt[i]={g,p}}
function wizytowki(){if(P.intro>0)for(const i of [0,1,2,3]){const o=S.osoby[i];if(o&&o.imie)wizytowka(i).p.ustaw(i===nr?P.imie:o.imie,{reka:1,kol:'#a43a22'})}}
/* na chwilę wszystkie oczy na jedną rzecz */
const zerknij=(p,s,f=1)=>ja.zerka={p,f,do:czas.value+s},czekaj=s=>new Promise(r=>setTimeout(r,s*1000));
async function podpiszMiejsce(){const w=wizytowka(nr),im=P.imie||'Visita',Z=OBIAD;zamknij();ja.scenka=1;const oczy=w.g.position.clone().add(V(0,.05,0));zerknij(oczy,60,.52);await czekaj(.7);
  await new Promise(r=>w.p.pisz(im,{kol:'#24409a',reka:1,czas:.8+im.length*.14},r));await czekaj(.9);setTimeout(()=>rzuca('rosa',...Z.boli),1500);await new Promise(r=>w.p.splyn(r));await czekaj(1.1);
  mow('rosa',...Z.tu,[{es:'Vale. Lo escribo yo.',pl:'Dobrze. Ja napiszę.',f:async()=>{zerknij(oczy,60,.52);await czekaj(.4);DZ.ptaszek?.();await new Promise(r=>w.p.pisz(im,{kol:'#a43a22',reka:1,czas:1+im.length*.2},r));await czekaj(2.6);
    ja.scenka=0;ja.zerka=null;seria('rosa',[Z.letra,...Z.dar],()=>{P.intro=1;if(!P.narz.includes('camara'))P.narz.push('camara');zapisz();podpAp=czas.value+20;kartka(`${WEZ()} y elige la cámara. Mira la mesa y haz una foto.`,null,12000,1)})}}])}
function obiad(){if(ja.scenka)return;const raz=obecni().length>1;seria('rosa',[...(raz?OBIAD.razem:OBIAD.solo),OBIAD.talerz],()=>{const o=tasuj(OBIAD.odp.map(x=>({es:x[0][0],pl:x[0][1],f:()=>seria('rosa',[...(x[1]===2?[OBIAD.plato]:x[1]?[]:[OBIAD.nie]),OBIAD.sitio],podpiszMiejsce)})));mow('rosa',raz?'¿Tenéis hambre?':'¿Tienes hambre?',raz?'Jesteście głodni?':'Masz apetyt?',o)})}
/* tematy, na które można teraz porozmawiać z tą osobą */
function dajNarz(id,dz,o){mow(id,dz[1][0],dz[1][1],[{es:'¡Gracias!',pl:'Biorę i powtarzam nazwę',f:()=>zapytaj({es:NARZEDZIA[dz[0]][0],pl:NARZEDZIA[dz[0]][1],tytul:'Repite el nombre'},()=>{P.narz=Object.keys(NARZEDZIA).filter(n=>P.narz.includes(n)||n===dz[0]);if(dz[0]==='azada'){P.nasiona.tomate=(P.nasiona.tomate||0)+4;P.nasiona.zanahoria=(P.nasiona.zanahoria||0)+4}wybierz(dz[0]);zapisz()})},{pl:'Może później',f:()=>{}}],o)}
function oCzym(id){
  const l=LUDZIE[id],q=npc[id],o=[],i=HASLA.findIndex(s=>s.kto===id),f=S.fab,dz=(DARY[id]||[]).find(d=>!P.narz.includes(d[0]));o.push(...questy.opcje(id));
  if(i>=0&&!f.gotowe.includes(i))o.push({es:'¿Cómo se llama este sitio?',pl:'Jak się nazywa to miejsce?',f:()=>opisz(i)});
  else if(i>=0)o.push({es:'¿Qué recuerdas de aquella noche?',pl:'Co pamiętasz z tamtej nocy?',f:()=>mow(id,HASLA[i].wsp[0],HASLA[i].wsp[1],[{pl:'Zapisuję to w notesie',f:()=>{}}])});
  if(id==='luz'&&f.gotowe.length>=5&&f.rozm<F.rozmowa.length){const r=F.rozmowa[f.rozm],pa=para(),mo=pa.length<2?[0,1]:[pa.indexOf(nr)].filter(x=>x>=0);o.push({es:'Queremos hablar contigo.',pl:'Chcemy porozmawiać o tamtej nocy.',f:()=>mow('luz',r.q[0],r.q[1],mo.flatMap(a=>r.odp[a].map((t,n)=>({es:t[0],pl:t[1],f:()=>zrob('rozm',{o:a,n})}))).concat({pl:'Jeszcze się naradzimy',f:()=>{}}))})}
  if(dz)o.push({es:'Necesito una herramienta.',pl:'Potrzebuję narzędzia.',f:()=>dajNarz(id,dz)});
  o.push(...ksiazki.opcje(id),...historie.opcje(id),...zdania.opcje(id),...tablon.opcje(id),...zapasy.opcje(id),...kury.opcje(id),...rodowod.opcje(id),...goscina.opcje(id),...ladunek.opcje(id),...posylki.opcje(id),...drzewka.opcje(id),...conchas.opcje(id),...cementerio.opcje(id),...nidos.opcje(id),...insectos.opcje(id),...gatos.opcje(id),...brazos.opcje(id),...statki.opcje(id),...drwa.opcje(id));
  if(!q.siadQ)o.push({es:'¿Jugamos a las letras?',pl:'Zagramy w litery?',f:()=>litery.zagraj(id)});
  o.push(...handel.opcje(id));
  if(id==='luis'&&!S.domy[nr]?.dz)o.push(P.narz.includes('permiso')?{es:'¿Dónde puedo construir?',pl:'Gdzie mogę budować?',f:()=>mow('luis',...POZWOLENIE.gdzie)}:{es:'Quiero construir una casa.',pl:'Chcę zbudować dom.',f:prosPozwolenie});
  /* pogawędka: każdy temat raz dziennie, a po odpowiedzi rozmowa trwa dalej */
  const g=P.gadane[id]?.d===S.dz?P.gadane[id].l:[];if(l.odp)l.odp.forEach(([a,b],i)=>{if(!g.includes(i))o.push({es:a[0],pl:a[1],f:()=>{P.gadane[id]={d:S.dz,l:[...g,i]};zapisz();const n=b||F.nie;mow(id,n[0],n[1],oCzym(id),{wolna:id})}})});
  o.push({es:'Hasta luego.',pl:'Do zobaczenia.',nieMow:1,f:()=>{}});return o}
function zagadaj(id){const q=npc[id],l=LUDZIE[id];q.k0=Math.atan2(ja.x-q.x,ja.z-q.z);if(id==='rosa'&&P.intro===0)return obiad();{const d=corro.dolacz(id)||charla.dolacz(id);if(d)return mow(id,d,'',oCzym(id),{wolna:id})}if(P.intro>1&&questy.plotka(id))return;/* co zostało po queście, mówi się raz dziennie; poza tym każda rozmowa zaczyna się inaczej */const po=questy.potem(id),D=P.potD??={};let m=null;if(po&&D[id]!==S.dz){D[id]=S.dz;m=po}else{m=poczatek(id,l,{P,npc,h:S.h,dz:S.dz,los:Math.random,lub:i=>P.lub?.[i]||0,tablica:P.tabW===S.dz});if(m[3])Pytania.zapytane(id,m[0],m[3])}zapisz();mow(id,m[0],m[1],oCzym(id),{wolna:id})}
/* ktoś odezwał się do mieszkańca bez klikania: samo powitanie zaczyna rozmowę jak zwykle, a każde inne zdanie od razu dostaje odpowiedź */
/* wołanie bez mikrofonu: klawisz G albo podpis, który pojawia się dopiero, gdy ktoś utknął */
function krzycz(){if(!gram||otwarte()||ja.lina||P.intro<2)return;const d=el('div','deska'),f=el('form'),i=el('input'),wo=t=>{if(!t.trim())return;przestan();$('arkusz').hidden=true;setTimeout(()=>uszy.uslysz(t.trim(),{glos:'krzyk'}),30)};i.lang='es';i.autocomplete='off';i.spellcheck=false;i.maxLength=60;i.setAttribute('aria-label','Lo que gritas');const b=gzik('Grita',()=>{},'wazny');b.type='submit';f.append(i,b);f.onsubmit=e=>{e.preventDefault();wo(i.value)};d.append(el('h2','maly','¿Qué gritas?'),mikrofon(),f);arkusz(d);sluchaj((t,k)=>{if(k&&t[0])wo(t[0]);return!!k},false,()=>['socorro','ayuda','hay alguien','fuego','al ladrón'])}
const wolanie=stworzWolanie({ja,P,npc,osoby,LUDZIE,S:()=>S,nr:()=>nr,gosc,zrob,rozglos,powiedz,rzuca,doSiebie,lubGo,zapisz:()=>zapisz(),poznaj,DZ,otwarte,droga,wyjdz:wyjdzieStad,naDroge,wolneDla(x,z){const y=W.grunt(x,z,W.ziemia(x,z)+1),y9=ja.y;ja.y=y;const [a,b]=odbij(x,z);ja.y=y9;return Math.hypot(a-x,b-z)<.12&&wyjdzieStad(x,z,y)},zajety:id=>!!celPracy(id)||!!npc[id].siadQ,gadaj:(id,es)=>mow(id,es,'',oCzym(id),{wolna:id})});
function odezwalSie(id,t,{powitanie}){if(powitanie){const o=szukaj();return o&&!o.gada&&o.es===LUDZIE[id].i?o.f():zagadaj(id)}npc[id].k0=Math.atan2(ja.x-npc[id].x,ja.z-npc[id].z);mow(id,'¿Sí?','',oCzym(id),{wolna:id,cicho:1,odRazu:t})}
/* czy między oczami a osobą stoi dom */
const zaSciana=q=>{if(wewn())return false;const A=kam.position.clone(),B=V(q.x,q.y+q.h*.7,q.z);
  for(const n of W.wnetrza){if(n.kolo||A.y>n.y1+1||A.y<n.y0-1)continue;const p=A.clone().applyMatrix4(n.m),r=B.clone().applyMatrix4(n.m).sub(p);let t0=0,t1=1;for(const [o,d,s] of [[p.x,r.x,n.a+.15],[p.z,r.z,n.b+.15]]){if(Math.abs(d)<1e-6){if(Math.abs(o)>s)t1=-1;continue}const u=(-s-o)/d,v=(s-o)/d;t0=Math.max(t0,Math.min(u,v));t1=Math.min(t1,Math.max(u,v))}if(t1-t0>.02&&t0>.001&&t1<.999)return true}
  for(const d of X.domy){const a=B.x-A.x,b=B.z-A.z,t=((d.x-A.x)*a+(d.z-A.z)*b)/(a*a+b*b);if(t>.05&&t<.97&&Math.hypot(A.x+a*t-d.x,A.z+b*t-d.z)<d.r*.72&&mix(A.y,B.y,t)<d.h-.5)return true}return false};
const uszy=stworzUszy({P,zapisz:()=>zapisz(),Sluch,Lektor:()=>Lektor,ja,npc,LUDZIE,mow:odezwalSie,zaRogiem:q=>zaSciana(q),wolanie:(...a)=>wolanie.slysz(...a),wolno:()=>gram&&!otwarte()&&P.intro>1&&!ja.lezy&&!ja.jask&&!ja.scenka&&!S.sen&&!film.jest(),slyszy:id=>{const q=npc[id];return q.jest&&!q.lodz&&goscina.razem(q)&&(!zapasy.osobno()||Math.abs(q.y-ja.y)<1.5)}});
function prosPozwolenie(){const pozniej={es:'Más tarde.',pl:'Później.',f:()=>{}};mow('luis',...POZWOLENIE.cena,P.monety>=Dz.CENA?[{es:'Aquí tienes las monedas.',pl:'Proszę, oto monety.',f:()=>zapytaj({es:'el permiso',pl:'pozwolenie',tytul:'Un papel para construir'},()=>{if(P.monety<Dz.CENA||P.narz.includes('permiso'))return;P.monety-=Dz.CENA;P.narz=Object.keys(NARZEDZIA).filter(n=>P.narz.includes(n)||n==='permiso');DZ.moneta();wybierz('permiso');zapisz();mow('luis',...POZWOLENIE.daje)})},pozniej]:[{es:'¿Cómo gano doscientas monedas?',pl:'Jak zarobię dwieście monet?',f:()=>mow('luis',...POZWOLENIE.jak)},pozniej])}
/* gospodarz opowiada o swoim miejscu i nie wymawia słowa; we dwoje każda osoba dostaje inną połowę opowieści */
/* na szyldzie zostaje to, co ktoś powiedział: rzecz albo nazwa miejsca */
const napis=i=>S.fab.nap?.[i]||HASLA[i].es;
const slyszal=i=>{const s=HASLA[i],pa=para(),n=pa.indexOf(nr);return pa.length<2||n<0?s.opow:[s.opow[0],s.opow[1+(n+i)%2]]};
function opisz(i){const s=HASLA[i],pa=para(),l=slyszal(i),dalej=k=>{const o=l[k];if(k<l.length-1)return mow(s.kto,o[0],o[1],[{pl:'Dalej',f:()=>dalej(k+1)}]);
  mow(s.kto,o[0],o[1],[{pl:'Znam to słowo!',f:()=>powiedzSlowo(i)},pa.length<2?{es:'Tengo que pensarlo.',pl:'Muszę się zastanowić.',f:()=>{}}:{pl:'Opowiem to drugiej osobie',f:()=>{}}],{probuj:trafSlowo(i),slowa:[s.es]})};dalej(0)}
/* nazwę miejsca można po prostu powiedzieć w trakcie rozmowy o nim */
const trafSlowo=i=>t=>{const s=HASLA[i],q=[[s.es,s.pl],...(s.tez||[])].find(q=>t.some(x=>slowaZ(x).length<6&&Mowa.pasuje(x,q[0],'es')));if(!q||(S.fab.mow[i]||[]).includes(nr)||S.fab.gotowe.includes(i))return false;przestan();$('mowa').hidden=true;poznaj(q[0],q[1],null,true);DZ.slowo();kartka(q[0]);zrob('slowo',{i,t:q[0]});return true};
function powiedzSlowo(i){const s=HASLA[i];if((S.fab.mow[i]||[]).includes(nr))return kartka('Ya has dicho la palabra. Falta la otra persona.');zapytaj({es:s.es,pl:'…',tytul:'¿Qué decía este letrero?',bez:slyszal(i).map(o=>o[0]),tez:s.tez},t=>zrob('slowo',{i,t}))}
function szyldCzyn(i){const s=HASLA[i],g=S.fab.gotowe.includes(i);if(g)return wizja(s.slad[0],s.slad[1],5000);mow(null,'La tabla está vacía. Quizás alguien de aquí sepa cómo se llamaba este sitio.','Deska jest pusta. Może ktoś stąd wie, jak nazywało się to miejsce.',[{pl:'Znam to słowo!',f:()=>powiedzSlowo(i)},{pl:'Odejdź od szyldu',f:()=>{}}],{probuj:trafSlowo(i),slowa:[s.es]})}
function albaCzyn(){const f=S.fab;if(f.final)return finalKarta();if(f.wn<F.wnioski.length)return mow(null,'Una tabla vacía. Nadie sabe de quién es. La pintura de la esquina parece fresca.','');if(f.wybor[nr]!==undefined)return kartka('Ya has elegido. Falta la otra persona.');mow(null,'A\nEn la tabla vacía hay una sola letra. La pintura está mojada. Nadie mira.','',[{pl:'Zostaw literę',f:()=>zrob('wybor',{o:0})},{pl:'Zetrzyj ją rękawem',f:()=>zrob('wybor',{o:1})}])}
function finalKarta(){const f=S.fab,k=F.finaly[f.final];if(!k)return;const d=el('div','papier');d.append(el('h1','',para().length<2?(f.final==='zetrzyj'?'La letra desaparece.':'La letra se queda.'):k.t));for(const p of [...(f.final==='roznie'?k.moje[f.wybor[nr]||0]:[]),...k.p])d.append(el('p','reka',p));d.append(el('p','','Fin del capítulo 1. Podéis quedaros en el pueblo todo el tiempo que queráis.'),gzik('Volver al pueblo',()=>$('arkusz').hidden=true,'wazny'));arkusz(d)}

/* ---------- targ i katalog ---------- */
const LICZ=['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte','veintiuno','veintidós','veintitrés','veinticuatro','veinticinco','veintiséis','veintisiete','veintiocho','veintinueve'],DZIES=['','','','treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa'],liczba=n=>n<30?LICZ[n]:n<100?DZIES[n/10|0]+(n%10?' y '+LICZ[n%10]:''):n<1000?(n===100?'cien':['','ciento','doscientos','trescientos','cuatrocientos','quinientos','seiscientos','setecientos','ochocientos','novecientos'][n/100|0]+(n%100?' '+liczba(n%100):'')):String(n);
const wiersz=(e,es,pl,cena,t,f,ok=true)=>{const li=el('li'),d=el('div');d.append(esB(es),' ',el('span','',pl||''));const c=el('span','cena',`${liczba(cena)} · ${cena}`);const b=gzik(t,f);b.disabled=!ok;li.append(el('span','',e),d,c,b);return li};
const skok=stworzSkok({ja,DZ,szur,doSiebie,wolneRece:()=>!ladunek.mam()&&!brazos.mam()&&!ja.woz&&!ja.korba,osoby});
const setas=stworzSetas({ja,S:()=>S,zrob,dar,poznaj,DZ,RZECZY});const conchas=stworzConchas({ja,S:()=>S,P,zrob,dar,rozglos,poznaj,DZ,RZECZY,doSiebie,mow:(id,es,pl)=>mow(id,es,pl,oCzym(id),{wolna:id}),zapisz:()=>zapisz(),kraby:()=>robaczki.kraby()});
const cementerio=stworzCementerio({arkusz:t=>arkusz(t),el,gzik,$,doSiebie,ja,S:()=>S,P,osoby,npc,zrob,rozglos,poznaj,DZ,mow:(id,es,pl)=>mow(id,es,pl,oCzym(id),{wolna:id}),zapisz:()=>zapisz(),gosc});
const handel=stworzHandel({ja,npc,kam,rzuca,liczba,P,S:()=>S,el,esT,esB,gzik,wiersz,arkusz:t=>arkusz(t),$,DZ,poznaj,zapisz,corro,LUDZIE,zrob,powiedz,kartka,mow,rozglos,wezMebel,nasiono:i=>{ja.nasiono=i},gdzieKasa:[-.125,.895,-.13,Math.PI/2]});

/* ---------- gra w litery ---------- */
const stoly=[];
/* Kursor w całej grze to łapka: otwarta, wskazująca nad czymś do kliknięcia i zaciśnięta na literze. */
const futro=()=>futroZ(P.zw,P.wyg,FUTRO[P.zw]||0xad9068),lapa=k=>{k||='lapa';const id=k+futro();if(lapa.k===id)return;lapa.k=id;const s=document.documentElement.style;s.setProperty('--lapa',lapkaCss(k,futro()));s.setProperty('--palec',lapkaCss('palec',futro()));const u=$('kursor'),[a,b]=lapkaCel(k);u.style.backgroundImage=lapkaUrl(k,futro());u.style.margin=`${-b}px 0 0 ${-a}px`};lapa();
const lit=stworzUsadzanie(),litery=stworzLitery({rzuca,P,$,el,gzik,esT,esB,mow,poznaj,zapytaj,kilka,kartka,wizja,DZ,LUDZIE,npc,dostan,zapisz,sluchaj,przestan,wybrane,mikrofon,czytaj,dotyk,lapa,imie,zrob,obecni,nr:()=>nr,S:()=>S,wspolnie:()=>!!Siec.rola(),pion:()=>innerWidth<innerHeight,zamknij,...lit,stworzStol:()=>stworzStol({scena,karty:scenaKart,kam}),inne:()=>[...X.cele.map(c=>[c.es,c.pl,0]),...Object.values(window.SLOWKA).flatMap((l,n)=>l.map(w=>[w[0],w[1],n]))]});
const ksiazki=stworzKsiazki({P,el,gzik,esT,arkusz,sluchaj:(f,l)=>sluchaj(f,false,l),przestan:()=>przestan(),mikrofon,napiszS,Mowa,Lektor,poznaj,DZ,zapisz,$,karta:()=>karty.arkusz,wCioci,Yc:W.CIOCIA.y,Ry:W.CIOCIA.ry,mow,lubGo,inne:()=>historie.lista(),fraza:()=>historie.powiedz()});
const sen=stworzSen({ja,P,S:()=>S,nr:()=>nr,imie,obecni,zrob,rozglos,powiedz,gosc,kartka,wizja,DZ,meb,osoby,wCioci,naRano:ranek,poSjescie,wewn,$,el});
/* odwiedziny w domach: drzwi, gospodarze u siebie, skradanie się i kryjówki */
const goscina=stworzGoscine({npc,ja,P,nr:()=>nr,S:()=>S,osoby,mow,rzuca,doSiebie,poznaj,zrob,powiedz,lubGo,zapisz,DZ,wewn,zagadaj,podst,podejdz,otwarte,kartkuj:()=>DZ.kartkuj(.7),cel:id=>questy.cel(id)||wolanie.biegnie(id),lampa:d=>campanario.lampa(d),rozm:id=>corro.wRozmowie(id),uwaga:id=>corro.uwaga(id)});
const casa=stworzCase({npc,ja,S:()=>S,P,gosc,zrob,rozglos,rozm:()=>corro.wRozmowie('rosa'),cel:id=>questy.cel(id),DZ,obecni:()=>Object.values(osoby).filter(o=>o.jest),wCioci,poznaj,zajeta:()=>!!alkowa.stan()});
const alkowa=stworzAlkowe({casa:()=>casa,npc,ja,S:()=>S,P,wCioci,rozm:()=>corro.wRozmowie('rosa'),cel:id=>questy.cel(id),DZ,goscina,obecni:()=>Object.values(osoby).filter(o=>o.jest),kartka});
const nidos=stworzNidos({P,zapisz:()=>zapisz(),poznaj,mow:(id,es,pl)=>mow(id,es,pl,oCzym(id),{wolna:id}),cicho:()=>document.hidden||!!wewn()||historie.cisza()});
const insectos=stworzInsectos({ja,kam,P,zapisz:()=>zapisz(),poznaj,mow:(id,es,pl)=>mow(id,es,pl,oCzym(id),{wolna:id}),otwarte:()=>otwarte(),cicho:()=>document.hidden||!!wewn()||historie.cisza()});
const gatos=stworzGatos({ja,S:()=>S,P,npc,zapisz:()=>zapisz(),pogladz:k=>brazos.glaszcz(k),poznaj,mow:(id,es,pl)=>mow(id,es,pl,oCzym(id),{wolna:id}),ludzie:()=>uCzego(),cicho:()=>document.hidden||!!wewn()||historie.cisza()});
const robaczki=stworzRobaczki({ja,wewn,zlapany:conchas.zlapany});
const molino=stworzMlyn({ja,P,S:()=>S,DZ,poznaj,doSiebie,zapisz,zrob,dar,rzuca,rozglos,wewn,nr:()=>nr,cicho:()=>!gram,hamulec:on=>{const q=npc.benito;if(!q||!Mlyn.wSrodku())return;clearTimeout(hamT);if(on){setTimeout(()=>rzuca('benito','¡Eh! ¿Quién ha parado el molino?','Ej! Kto zatrzymał młyn?'),700);hamT=setTimeout(()=>{if(Mlyn.wSrodku()&&S?.mol?.fr)zrob('molino',{f:0});},26000)}else setTimeout(()=>rzuca('benito','Eso es. Déjalo respirar.','No właśnie. Niech oddycha.'),500)}});
const faro=stworzFaro({ja,npc,S:()=>S,DZ,poznaj,doSiebie,rzuca,zrob,rozglos,wewn,ludzie:()=>[ja,...Object.values(osoby).filter(o=>o.jest)],start:()=>!gram});
PETA.plusk=(x,z)=>{if(Math.hypot(ja.x-x,ja.z-z)<40)DZ.plusk()};PETA.ups=q=>{if(Math.hypot(ja.x-q.x,ja.z-q.z)<14)DZ.deska(1)};let trzaskOd=0;
let hamT=0;const rodzina=stworzRodzine({npc,ja,DZ,czasGry:()=>({dz:S.dz,h:S.h}),zajety:id=>corro.wRozmowie(id)});
/* drzwi młyna otwierają się same przed młynarzem, a gdy jest w środku, kamień miele cały czas */
Mlyn.ktos=()=>{const q=npc.benito;return!!(q?.jest&&q.tr&&q.wew&&MLYN.wej.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<1.35))};Mlyn.wSrodku=()=>{const q=npc.benito;return!!(q?.jest&&Math.hypot(q.x-MLYN.x,q.z-MLYN.z)<2.9)};
const rodowod=stworzDrzewo({przestan,ja,P,S:()=>S,nr:()=>nr,npc,obecni,DZ,poznaj,doSiebie,zapisz,mow,rzuca,lubGo,wCioci,oglos:()=>ogloszWyg(),slonceU,slonceK});
const kury=stworzKury({pogladz:k=>brazos.glaszcz(k),przestan,ja,P,S:()=>S,DZ,poznaj,doSiebie,kartka,zapisz,zrob,powiedz,dar,npc,rzuca,ludzie:uCzego,mow,lubGo,jask:()=>ja.jask}),ogrodki=stworzOgrodki({ja,P,S:()=>S,DZ,poznaj,zapisz,dostan});
const zapasy=stworzZapasy({npc,ja,P,nr:()=>nr,S:()=>S,osoby,mow,doSiebie,poznaj,kartka,zrob,powiedz,lubGo,zapisz,DZ,wewn,rzuca,dozw:id=>goscina.dozw(id)});
const galeria=stworzGalerie({P,ja,trwale,gosc,powiedz,zrob,el,gzik,esT,esB,$,karta:()=>karty.polaroid,poznaj,DZ,imie,kartka,wewn,zamek:()=>P.intro<2});
const cierre=stworzCierre({S:()=>S,npc,ja,gosc,rozglos,poznaj,doSiebie});
const tablon=stworzTablon({nr:()=>nr,glos:es=>{if(!Lektor.trwa())Lektor.mow(es)},P,S:()=>S,ja,npc,LUDZIE,el,esT,gzik,arkusz,zapytaj,mow,rzuca,lubGo,dostan,zapisz,zrob,rozglos,gosc,DZ,$,pl:es=>PLSL[es],wolno:()=>gram&&!otwarte()&&!ja.lezy&&!ja.jask&&!ja.ap&&P.intro>1,scenaKart:()=>scenaKart,
  gracze:()=>[{x:ja.x,z:ja.z,k:ja.k,jask:ja.jask,lezy:ja.lezy,wn:!!wewn()},...Object.values(osoby).filter(q=>q.jest!==false).map(q=>({x:q.x,z:q.z,k:q.k,jask:q.jask}))],
  promien:()=>wsk?{o:wsk.o,d:wsk.d}:{o:kam.position,d:kam.getWorldDirection(_w2)}});const _w2=V();
const talia=stworzTalia({P,S:()=>S,ja,npc,LUDZIE,foty,el,gzik,$,gUI:()=>gUI,kam,tablon,sluchaj,przestan,mikrofon,napiszS,trafia:(t,es,pis)=>trafiaSlowo(t,es,pis),prawie:(t,es)=>prawieSlowo(t,es),Lektor,DZ,szur,dostan,lubGo,zapisz,zrob,rozglos,gosc,rzuca,doSiebie,futro:()=>futro(),nr:()=>nr,lapa:k=>lapa(k),zajete:()=>ladunek.mam()||!!brazos.mam()||!!ja.praca,wolno:()=>gram&&!otwarte()&&!ja.lezy&&!ja.jask&&!ja.ap&&!ja.scenka&&!ja.siedzi&&!ja.stol&&!ja.korba&&!ja.woz&&!ja.drab&&P.intro>1});
const zdania=stworzZdania({przestan,P,S:()=>S,ja,npc,LUDZIE,zycie:()=>zycie,el,esT,gzik,arkusz,mikrofon,mow,rzuca,lubGo,dostan,poznaj,zapisz,zrob,rozglos,gosc,DZ,$,tasuj});
const questy=stworzQuesty({przestan,ja,P,npc,osoby,LUDZIE,mow,panel,kartka,wizja,zapytaj,kilka,arkusz,el,gzik,esT,esB,tasuj,DZ,$,poznaj,dostan,zapisz,zamknij,otwarte,naGlos,zdanie,znaczenie,rozmowaGlosem:()=>Glos.wlaczony(),mikrofon:()=>mikrofon(true),napiszS,wybrane,slowaZ,wCioci,rzuca,imie,zrob,rozglos,powiedz,obecni,sluchaj:(f,l)=>sluchaj(f,true,l),S:()=>S,nr:()=>nr,
  usiadz(id,m){const q=npc[id],y=m.y??W.grunt(m.x,m.z);zycie.stop(q);q.dom={x:q.x,z:q.z,y:q.y,k:q.k};q.podl=y;q.siad=0;q.siadQ={x:m.x,z:m.z};q.cel={x:m.x,z:m.z,k:m.k,y:y+podst(q)}},
  wstan(id){if(charla.siedzi(id)&&!celOsoby(id))return;const q=npc[id];q.siadQ=null;q.mysl=1;doDomu(q)}});
const korba=stworzKorbe({ja,P,S:()=>S,nr:()=>nr,npc,gosc,zrob,rozglos,powiedz,poznaj,kartka,rzuca,DZ,zapisz,gram:()=>gram,wMorzu:()=>statki.wRejsie(),wyslij:p=>Siec.wyslij({t:'winda',p:+p.toFixed(5)}),blokada:s=>(winda.p<=.004||winda.p>=.996)&&Object.keys(s.kor||{}).length>0&&progu()});let proguOd=0;
function progu(){const i=wozy.naProgu();if(i&&performance.now()-proguOd>7000){proguOd=performance.now();if(naPlatformie(ja.x,ja.z,1)||ja.woz)kartka('El carro tiene que estar entero en la plataforma.')}return i}
const wozy=stworzWozy({ja,S:()=>S,nr:()=>nr,osoby,gosc,zrob,odbij,wolno,wewn,kartka,poznaj,DZ,naMoscie});
const ladunek=stworzLadunek({ja,S:()=>S,nr:()=>nr,osoby,npc,gosc,zrob,rozglos,dar,powiedz,wozy,odbij,wolno,DZ,poznaj,kartka,rzuca,kam,LUDZIE,zagadaj:id=>zagadaj(id),mow:(id,es,pl)=>mow(id,es,pl,oCzym(id),{wolna:id}),razem:q=>goscina.razem(q),poklad:s=>statki.poklad(s),koziol:j=>drwa.koziol(j),wdzieczny:t=>posylki.wdzieczny(t),wskaz:()=>{if(!wsk||wsk.d.y>-.02)return null;const t=(ja.y-wsk.o.y)/wsk.d.y;return{x:wsk.o.x+wsk.d.x*t,z:wsk.o.z+wsk.d.z*t}}});
const brazos=stworzBrazos({ja,S:()=>S,nr:()=>nr,P,osoby,npc,LUDZIE,kam,zrob,powiedz,gosc,DZ,poznaj,kartka,ladunek,razem:q=>goscina.razem(q),zagadaj:id=>zagadaj(id),mow:(id,es,pl)=>mow(id,es,pl,oCzym(id),{wolna:id}),zapisz:()=>zapisz(),rodz:{g:gatos.nosz,k:kury.nosz,e:noszJeze(poznaj)},uzyj:o=>uzyj(o),celuj:(x,y)=>celuj(x,y),wewn:()=>wewn(),otwarte:()=>otwarte()});
const posylki=stworzPosylki({ja,S:()=>S,P,npc,gosc,rozglos,ladunek,corro,rzuca,mow:(id,es,pl,o)=>mow(id,es,pl,o||oCzym(id),{wolna:id}),otwarte,lubGo,zapisz,osoby});
const drzewka=stworzDrzewka({ja,S:()=>S,P,npc,zrob,dar,rozglos,ladunek,corro,rzuca,mow:(id,es,pl)=>mow(id,es,pl,oCzym(id),{wolna:id}),lubGo,zapisz,poznaj,kartka,wybierz,zamach:()=>rece.zamach(),DZ,RZECZY,otwarte});
const statki=stworzStatki({ja,S:()=>S,npc,gosc,rozglos,ladunek,zycie:()=>zycie,rusz,mow:(id,es,pl)=>mow(id,es,pl,oCzym(id),{wolna:id}),questCel:id=>questy.cel(id)});
const studnia=stworzStudnie({ja,P,S:()=>S,nr:()=>nr,osoby,gosc,zrob,szur,DZ,czas,poznaj,kartka,zapisz});
const drwa=stworzDrwa({ja,P,S:()=>S,nr:()=>nr,osoby,npc,gosc,zrob,rozglos,dar,ladunek,odbij,wybierz,zamach:()=>rece.zamach(),odpryski,szur,DZ,czas,poznaj,kartka,mow:(id,es,pl)=>mow(id,es,pl,oCzym(id),{wolna:id})});
/* sadzanie przy stole: mieszkaniec sam podchodzi do swojego stołka, nikt się nie przenosi */
function stworzUsadzanie(){
  const brak=(x,z,r,y,q)=>{let b=0;for(const p of X.przeszkody){if(!p.r||q&&Math.hypot(p.x-q.x,p.z-q.z)<.05)continue;b=Math.max(b,p.r+r-Math.hypot(p.x-x,p.z-z))}for(const s of W.sciany){const u=s.x2-s.x1,v=s.z2-s.z1,t=kl(((x-s.x1)*u+(z-s.z1)*v)/(u*u+v*v));if(s.yy===undefined?Math.abs(y-W.ziemia(s.x1,s.z1))<4:Math.abs(y-s.yy)<s.yr)b=Math.max(b,s.r+r-Math.hypot(x-s.x1-u*t,z-s.z1-v*t))}return b+Math.max(0,Math.abs(W.grunt(x,z,y+.4)-y)-.16)*2.5};
  return{
    /* wolne miejsce na stół i stołki, możliwie blisko mieszkańca i po mojej stronie */
    miejsce(id){const q=npc[id],y=q.siad?q.podl:q.dom?W.grunt(q.x,q.z,q.y+.2):q.y,a0=Math.atan2(ja.x-q.x,ja.z-q.z);let naj=1e9,m=null;
      for(const od of [1.14,1.7,2.4,3.2,4.2,5.4])for(let i=0;i<24;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*PI2/24,x=q.x+Math.sin(a)*od,z=q.z+Math.cos(a)*od,g=W.grunt(x,z,y+.4),p=(k,d,r)=>brak(x+Math.sin(k)*d,z+Math.cos(k)*d,r,g,q);if(Math.abs(g-y)>.9)continue;let k=brak(x,z,.74,g,q)*9+p(a,1.14,.30)*7+p(a+Math.PI,1.14,od<1.2?-.2:.28)*6+p(a+Math.PI/2,1.14,.26)*3+p(a-Math.PI/2,1.14,.26)*3+od*.13+Math.ceil(i/2)*.035;for(let j=1;j<6&&od>1.2;j++){const t=j/6;k+=brak(mix(q.x,x-Math.sin(a)*1.14,t),mix(q.z,z-Math.cos(a)*1.14,t),.05,y,q)*4}if(k<naj){naj=k;m={x:+x.toFixed(3),y:+g.toFixed(3),z:+z.toFixed(3),k:+a.toFixed(4)}}}
      miejsceKoszt=naj;return m},
    /* kto mógłby dojść do stołu: jest w pobliżu, nie śpi, nic go nie zajmuje i po bokach stołu jest miejsce */
    goscie(id,ile=2){const m=this.miejsce(id),h=S.h;if(!m||h<7.5||h>21.3||W.wnetrza.some(n=>{const p=V(m.x,0,m.z).applyMatrix4(n.m);return Math.abs(p.x)<n.a&&Math.abs(p.z)<n.b&&m.y>n.y0-.6&&m.y<n.y1}))return[];const wolny=k=>brak(m.x+Math.sin(k)*1.42,m.z+Math.cos(k)*1.42,.26,m.y,npc[id])<.08,boki=[m.k+Math.PI/2,m.k-Math.PI/2].filter(wolny).length;if(!boki||!wolny(m.k+Math.PI/2))return[];
      return Object.keys(npc).filter(i=>GRACZE_L[i]!==undefined&&i!==id&&(q=>q.id&&!q.wDomu&&!q.stol&&!q.siad&&!q.cel&&!q.za&&!questy.cel(i)&&!(i==='mar'&&S.kor?.f)&&(P.lub?.[i]??0)>=0&&Math.hypot(q.x-m.x,q.z-m.z)<48&&Math.abs(q.y-m.y)<6)(npc[i])).map(i=>[i,trasa(npc[i].x,npc[i].z,m.x,m.z)]).filter(([,t])=>t&&t.length<30).map(([i])=>i).sort((a,b)=>Math.hypot(npc[a].x-m.x,npc[a].z-m.z)-Math.hypot(npc[b].x-m.x,npc[b].z-m.z)).slice(0,Math.min(ile,boki))},
    wDrodze:id=>!!npc[id]?.cel?.tr?.length||!!npc[id]?.cel&&!npc[id].siad&&Math.hypot(npc[id].x-npc[id].cel.x,npc[id].z-npc[id].cel.z)>.5,
    usadz(k,p,mnie){const q=k.npc?npc[k.npc]:mnie?null:osoby[k.nr],h=q?q.h:1.35;if(k.npc&&!(q.cel&&!q.wraca&&Math.hypot(q.cel.x-p.x,q.cel.z-p.z)<.02)){zycie.stop(q);q.wraca=0;q.dom??={x:q.x,z:q.z,y:q.y,k:W.DRZWI[k.npc]?.k??q.k0};q.podl=p.y;q.siad=0;const zd=Math.sin(p.k),cz=Math.cos(p.k),za={x:p.x-zd*.8,z:p.z-cz*.8},sr={x:p.x+zd*1.4,z:p.z+cz*1.4};let tr=null;
      /* z daleka idzie drogą, wokół stołu, i siada od tyłu stołka */if(Math.hypot(q.x-p.x,q.z-p.z)>2.6){tr=trasa(q.x,q.z,za.x,za.z)||[za];const o=[];let a={x:q.x,z:q.z};for(const b of tr){const u=b.x-a.x,v=b.z-a.z,l=Math.hypot(u,v)||1,t=kl(((sr.x-a.x)*u+(sr.z-a.z)*v)/(l*l)),x=a.x+u*t-sr.x,z=a.z+v*t-sr.z,d=Math.hypot(x,z);if(d<1.9&&t>0&&t<1){const n=d<.05?[-v/l,u/l]:[x/d,z/d];o.push({x:sr.x+n[0]*2.3,z:sr.z+n[1]*2.3})}o.push(b);a=b}tr=o}
      q.cel={x:p.x,z:p.z,k:p.k,y:p.y+podst(q),tr}}return{h:podst(q)+h*.19,y:p.y}},
    przedStolem(){$('mowa').hidden=true;przestan();aparat(false);ja.idzie=null;ja.patrzNa=null;palec=ciag=null;klaw.clear()},
    siadam(s,m,i){ja.stol=s;const p=s.miejsce(i);ja.stolP={x:p.x,z:p.z,k:p.k,y:p.y};X.przeszkody.push(ja.stolO={x:m.x,z:m.z,r:.7,zywy:1})},
    wstaje(kto){for(const k of kto)if(k.npc)doDomu(npc[k.npc]);if(ja.stolO){const i=X.przeszkody.indexOf(ja.stolO);if(i>=0)X.przeszkody.splice(i,1);ja.stolO=null}},
    wolny(){if(ja.stol&&!ja.stol.zyje())ja.stol=null;const gra=new Set();for(const g of [...litery.stoly().map(s=>(S.lit||{})[s.wl]?.g),ja.stol&&litery.gra()])for(const k of g?.kto||[])if(k.npc)gra.add(k.npc);for(const id in npc)if((npc[id].siad||npc[id].cel)&&!npc[id].wraca&&!npc[id].siadQ&&!gra.has(id))doDomu(npc[id])},
    siega(id,s){if(npc[id])npc[id].siega=s}};
}
let miejsceKoszt=0;const PI2=Math.PI*2,doDomu=q=>{if(!q||!q.dom)return;q.siad=0;q.wraca=1;/* kto przyszedł z daleka, wstaje od stołu i dalej idzie w swoją stronę */if(Math.hypot(q.dom.x-q.x,q.dom.z-q.z)>2.6){const x=q.x-Math.sin(q.k)*.8,z=q.z-Math.cos(q.k)*.8;q.cel={x,z,y:W.grunt(x,z,(q.podl??q.y)+.3),k:q.k};q.mysl=0}else q.cel={...q.dom}};
/* krok mieszkańca do stołka albo z powrotem pod dom */
function podejdz(q,dt){const c=q.cel;
  if(c.tr?.length){let p=c.tr[0];while(c.tr.length&&Math.hypot(p.x-q.x,p.z-q.z)<.3){c.tr.shift();p=c.tr[0]||p}if(c.tr.length){const a=p.x-q.x,b=p.z-q.z,d=Math.hypot(a,b),s=Math.min(d,2.5*dt),k=Math.atan2(a,b);q.k=obrot(q.k,k,1-Math.exp(-dt*7));q.x+=a/d*s;q.z+=b/d*s;q.krok+=s*2.7/q.h;q.y=mix(q.y,W.grunt(q.x,q.z,q.y+.3),1-Math.exp(-dt*12));return 1}}
  const a=c.x-q.x,b=c.z-q.z,d=Math.hypot(a,b);if(q.siega>0)q.siega-=dt;if(!q.siad&&d>.04){const s=Math.min(d,1.5*dt);q.x+=a/d*s;q.z+=b/d*s;q.krok+=s*2.7/q.h;q.k=obrot(q.k,d>.3?Math.atan2(a,b):c.k,1-Math.exp(-dt*7));q.y=mix(q.y,W.grunt(q.x,q.z,q.y+.3),1-Math.exp(-dt*10));return Math.min(1,d*3)}
  if(q.wraca){q.y=mix(q.y,c.y,1-Math.exp(-dt*8));q.k=obrot(q.k,c.k,1-Math.exp(-dt*5));if(Math.abs(q.y-c.y)<.02){Object.assign(q,{x:c.x,z:c.z,y:c.y,k0:c.k,wraca:0,cel:null,dom:null})}return 0}
  q.siad=1;q.y=mix(q.y,c.y,1-Math.exp(-dt*7));q.k=obrot(q.k,c.k,1-Math.exp(-dt*6));return 0}

/* ---------- notes ---------- */
let strona='slowa',notesByl='';
const STRONY={slowa:'Palabras',litery:'Letras',zadania:'Tareas',plecak:'Mochila',mapa:'Mapa',sledztwo:'Misterio',pokoj:'Casa'};
function notes(s=strona){
  if(!gram||P.intro<2)return;klaw.clear();aparat(false);strona=s;const k=el('div','ksiega'),z=el('div','zakladki'),c=el('div','kartka');z.setAttribute('role','tablist');for(const n in STRONY){const b=el('button','',STRONY[n]);b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-selected',n===s);b.onclick=()=>notes(n);z.append(b)}
  const x=el('button','zamknij','✕');x.type='button';x.setAttribute('aria-label','Cerrar el cuaderno');x.onclick=()=>$('notes').hidden=true;c.append(x);({litery(){litery.strona(c)},slowa(){const tr=Object.keys(P.trudne||{}).reverse();if(tr.length){c.append(el('h2','',`Palabras difíciles: ${tr.length}`));const u=el('ul','lista');for(const s of tr){const li=el('li');li.append(esB(s),gzik('Ya la sé',()=>{delete P.trudne[s];zapisz();DZ.slowo();notes('slowa')}));u.append(li)}c.append(u)}const l=Object.keys(P.slowa).reverse();c.append(el('h2','',`Mis palabras: ${l.length}`));if(!l.length)c.append(el('p','','Haz una foto y toca los puntos.'));const u=el('ul','album');for(const es of l){const li=el('li'),b=el('button');b.type='button';if(foty[es]){const i=el('img');i.src=foty[es];i.alt='';b.append(i)}else{const r=Object.values(RZECZY).concat(Object.values(NARZEDZIA)).find(r=>r[0]===es);b.append(el('i','',r?r[2]:'✎'))}b.append(esB(es));b.onclick=()=>{czytaj(P.zd?.[es]?es+'. '+P.zd[es][0]:es);slowko(es)};li.append(b);u.append(li)}c.append(u)},
   zadania(){questy.strona(c);c.append(el('h2','','Cosas que hacer'));const u=el('ul','lista'),d=(zr,t,es)=>{const li=el('li',zr?'zrob':'');li.append(el('span','',zr?'✓':'○'));if(es)li.append(esB(es));li.append(el('span','',t));u.append(li)},e=S.domy[nr].etap;
     d(P.narz.includes('hacha'),'Pide a Pedro el hacha y el pico (taller, al este de la plaza)');d(P.narz.includes('azada'),'Pide a María la azada y las semillas (lechería, en la plaza)');d(P.narz.includes('cana'),'Pide a Marina la caña de pescar (muelle, abajo)');{const m=S.domy[nr];if(!m.dz)P.narz.includes('permiso')?d(false,'Lleva el permiso en la mano y busca un sitio para tu casa'):d(false,`Pide a Luis un permiso para construir (${Dz.CENA} monedas)`);else d(e>=8,e>=8?'La casa está terminada':!e&&Dz.gotowyGrunt(m.dz,S)?'Prepara la tierra para la casa: corta los árboles y allana el suelo':`Construye tu casa: ahora ${W.CZESCI[e][0]} (la parcela con tu nombre)`)}{const n=Object.keys(P.slowa).length;d(n>=60,`Aprende 60 palabras (tienes ${n})`)};d(P.lit.poz>5,`Gana a las letras en todos los niveles, de A1 a C2 (ahora ${POZ[Math.min(5,P.lit.poz)]}). Todo el pueblo juega.`);d(S.fab.gotowe.length>=10,`Recupera las palabras de los letreros: ${S.fab.gotowe.length} de 10. O no lo hagas y vive aquí tranquilamente.`);{const z=zdania.zadanie();if(z)d(false,z[0]+' '+z[1])}c.append(u)},
   plecak(){c.append(el('h2','',`Mochila y ${P.monety} monedas`));const nr2=el('div','rzad');for(const n of P.narz)nr2.append(gzik(NARZEDZIA[n][0],()=>{zamknij();wybierz(n)},n===ja.narz?'wazny':''));c.append(nr2);const u=el('ul','lista');let n=0;for(const i in P.plecak)if(P.plecak[i]>0){n++;const [es,pl,e,cc]=RZECZY[i],li=el('li');li.append(el('span','',e),esB(es),el('span','',`×${P.plecak[i]}, Lola paga ${cc} por cada una`));u.append(li)}for(const i in P.nasiona)if(P.nasiona[i]>0){n++;const li=el('li');li.append(el('span','','🌱'),esB(RZECZY[i][0]),el('span','',`semillas ×${P.nasiona[i]}`),gzik(ja.nasiono===i?'En la mano':'Sembrar',()=>{ja.nasiono=i;notes()}));u.append(li)}for(const i in P.meble)if(P.meble[i]>0){n++;const li=el('li');li.append(el('span','','🪑'),esB(W.MEBLE[i][0]),el('span','',`×${P.meble[i]}`),gzik('Poner en casa',()=>wezMebel(i)));u.append(li)}if(!n)c.append(el('p','','Está vacía. Todo está por hacer.'));c.append(u)},
   mapa(){c.append(el('h2','','Villaluna'),mapa())},
   sledztwo(){const f=S.fab;questy.os(c);c.append(el('h2','','¿Por qué no hay palabras?'));if(!f.gotowe.length)c.append(el('p','','Los letreros están vacíos. Escucha cómo cada vecino intenta nombrar su sitio y di la palabra que le falta.'+(para().length>1?' A cada persona le cuentan una parte distinta.':'')));
     for(const i of f.gotowe){const s=HASLA[i],d=el('div','trop');d.append(esB(napis(i)),el('p','',`${LUDZIE[s.kto].i}: ${s.wsp[0]}`),el('p','',`Una pista: ${s.slad[0]}`));c.append(d)}
     if(f.gotowe.length>=5&&f.rozm<F.rozmowa.length)c.append(el('p','','Luz sabe más de lo que dice. Hablad con ella sobre aquella noche.'));
     if(f.gotowe.length>=10&&f.rozm>=F.rozmowa.length&&f.wn<F.wnioski.length){const q=F.wnioski[f.wn];c.append(el('h3','',q.q));const r=el('div','rzad');q.odp.forEach((t,o)=>{const b=gzik(t,()=>zrob('wniosek',{o}),f.odp[nr]===o?'wazny':'');r.append(b)});c.append(r);if(f.odp[nr]!==undefined)c.append(el('p','','Falta la respuesta de la otra persona.'))}
     if(f.wn>=F.wnioski.length)c.append(el('p','',f.final?'El capítulo 1 ha terminado.':'Id a la plaza, a la tabla vacía detrás de la fuente.'))},
   pokoj(){c.append(el('h2','','La casa y los ajustes'));const o=obecni();c.append(el('p','','En casa de la tía: '+o.map(imie).join(', ')));if(!gosc()){if(!Siec.rola())c.append(gzik('Invitar a otra persona',()=>{zaprosPokoj();notes('pokoj')},'wazny'));else c.append(kodPole())}else c.append(el('p','','El código de la casa: '+Siec.kod()));const r=el('div','rzad');r.append(gzik(Muzyka.wlaczona()?'Quitar la música':'Poner la música',()=>{Muzyka.przelacz();notes('pokoj')}),...('speechSynthesis' in window?[gzik(P.bezLektora?'Voces: apagadas':'Voces: encendidas',()=>{P.bezLektora=P.bezLektora?0:1;Lektor.stop();zapisz();notes('pokoj')})]:[]),...(!P.bezLektora&&Zywy.moze()?[gzik(Zywy.gotowy()?'Voz natural para todo: lista':!Zywy.chce()?`Voz natural para todo${dotyk?' (160 MB)':''}`:({pobieram:`Voz natural: ${Zywy.stan().postep} %`,wolny:'Voz natural: no cabe aquí',blad:'Voz natural: otra vez'})[Zywy.stan().stan]||'Voz natural para todo: pronto',()=>{const w=Zywy.stan().stan;Zywy.wlacz(w==='blad'?1:!Zywy.chce()||w==='brak');notes('pokoj')})]:[]),gzik((P.zdania|0)>1?'Frases: más difíciles':'Frases: sencillas',()=>{P.zdania=(P.zdania|0)>1?0:2;zapisz();notes('pokoj')}),...(Sluch.glosem()?[gzik(samMik()?'Micrófono: automático':'Micrófono: con botón',()=>{P.mik=samMik()?0:1;zapisz();notes('pokoj')}),...(Sluch.ucho?[gzik(P.tlo===0?'Los vecinos me oyen: solo si los toco':'Los vecinos me oyen: siempre',()=>{P.tlo=P.tlo===0?1:0;zapisz();notes('pokoj')})]:[])]:[]),gzik(Sluch.glosem()?'Responder con la mano':'Responder con la voz',()=>{P.reka=P.reka?0:1;zapisz();notes('pokoj')}),...(Siec.rola()&&Glos.moze()?[gzik(Glos.wlaczony()?'Colgar':'Hablar entre nosotros (V)',()=>{Glos.przelacz();setTimeout(()=>notes('pokoj'),600)},'wazny')]:[]),...(dotyk?[]:[gzik(P.ciagMysz?'Mirar moviendo el ratón':'Mirar con el botón pulsado',()=>{P.ciagMysz=P.ciagMysz?0:1;zapisz();notes('pokoj')})]),gzik('Volver a casa de la tía',()=>{zamknij();if(ja.jask)wyjdzZJaskini();[ja.x,ja.z]=wCioci(.2,2.2);ja.y=W.grunt(ja.x,ja.z)}));c.append(r,el('p','',(dotyk?'Palanca: andar. Mueve el dedo: mirar. ':'WASD: andar. Shift: correr. Espacio: saltar. Ratón: mirar. ')+'Toca a una persona o una cosa para usarla. Toca una palabra para entenderla. Tócala dos veces para guardarla en las palabras difíciles.'+(dotyk?'':' C: cámara. N: cuaderno. M: mapa. Esc: cerrar.')),(()=>{const a=el('a','','Volver a los otros juegos');a.href='/';return a})())}})[s]();
  c.prepend(z);k.append(c);const pw=strona===notesByl?karty.notes.prz:0;notesByl=strona;$('notes').replaceChildren(k);$('notes').hidden=false;if(pw)setTimeout(()=>{karty.notes.prz=pw;karty.notes.brudna=true});
}
const link=()=>location.href.split(/[?#]/)[0]+'#'+Siec.kod();
function kodPole(pl){const d=el('p','');d.append(pl?'Kod: ':'Código: ');const b=el('b','litery',Siec.kod());d.append(b,' ',gzik(pl?'skopiuj link':'Copiar el enlace',e=>{const t=e.target;(navigator.clipboard?navigator.clipboard.writeText(link()):Promise.reject()).then(()=>t.textContent=pl?'skopiowano':'Copiado',()=>t.replaceWith(el('span','',link())))}));return d}
function zaprosPokoj(){wspolny=wspolny||Siec.losowy();trwale('pokoj',wspolny);Siec.start('host',wspolny);glosPrzycisk()}
/* mapa rysowana z wysokości terenu, jak szkic ołówkiem i farbą */
const strumykNaMapie=(x,z,h)=>x>12&&x<92&&z>50&&z<88&&(jezD(x,z)<0||bagD(x,z)<0&&(x*3+z*2|0)%3>0||x>47&&x<62&&Math.abs(z-strumyk(x))<1.3||x>82&&x<92&&Math.abs(z-strumyk(81.8))<1.6)||mokroD(x,z)<.5;
let mapaT=null;function mapa(){const n=360,m=285,K=X.SW;if(!mapaT){mapaT=el('canvas');mapaT.width=n;mapaT.height=m;const g=mapaT.getContext('2d'),d=g.createImageData(n,m);for(let j=0;j<m;j++)for(let i=0;i<n;i++){const x=K.x+i/n*K.w,z=K.z+j/m*K.d,h=W.ziemia(x,z),s=h-W.ziemia(x-1.5,z-1.5),mo=h<X.MORZE&&z<-40,rz=Math.abs(x-X.srodekRzeki(z))<5.2&&z>-70||strumykNaMapie(x,z,h),dr=X.DROGI.some(l=>X.odLinii(x,z,l)[0]<2.2);let c=mo||rz?[126,178,204]:dr?[226,200,146]:h<-3?[222,160,104]:[190,208,142];const q=1+kl(s*.12,-.28,.28);const o=(j*n+i)*4;for(let a=0;a<3;a++)d.data[o+a]=kl(c[a]*q,0,255);d.data[o+3]=255}g.putImageData(d,0,0)}
  const c=el('canvas');c.id='mapa';c.width=n*2.5;c.height=m*2.5;const g=c.getContext('2d');g.drawImage(mapaT,0,0,c.width,c.height);const p=(x,z)=>[(x-K.x)/K.w*c.width,(z-K.z)/K.d*c.height];g.textAlign='center';g.lineJoin='round';const nap=(t,x,z,k='#2b2a33',s=25)=>{const [a,b]=p(x,z);g.font=`700 ${s}px Caveat,cursive`;g.lineWidth=5;g.strokeStyle='#f7efdcdd';g.strokeText(t,a,b);g.fillStyle=k;g.fillText(t,a,b)};
  for(const [t,x,z] of [['La plaza',0,3],['Tía Rosa',-52,8],['El campo',-42,66],['La cueva',-107,94],['El bosque',-92,66],['La torreta',-79,54],['El taller',36,20],['El faro',151,-88],['El molino',140,60],['El puente',90,28],['El muelle',66,-64],['La lavanda',48,-9],['El pozo',-25.5,67.6],['El lago',36,72],['La gruta',66,68],['La laguna',-92,34],['La cascada',96,60],['La escalera',58,-40]])nap(t,x,z);for(const q of questy.miejsca())nap('❗'+q.h.t[0],q.m[0],q.m[1]-9,'#a43a22',24);S.domy.forEach((m,n)=>{if(m?.dz)nap(n===nr?(m.etap?'Mi casa':'Mi parcela'):'Casa de '+imie(n),m.dz[0],m.dz[1]+3,'#1c4f9c')});
  const kr=(x,z,t,k)=>{const [a,b]=p(x,z);g.fillStyle=k;g.beginPath();g.arc(a,b,9,0,7);g.fill();g.lineWidth=3;g.strokeStyle='#fff';g.stroke();nap(t,x,z-6,k,28)};for(const i in osoby)if(!osoby[i].wj)kr(osoby[i].x,osoby[i].z,imie(i),'#1c4f9c');const [q,r]=ja.jask?[W.JAMA.x,W.JAMA.z]:[ja.x,ja.z];kr(q,r,'Yo','#a43a22');/* krzyżyk na końcu pomostu: ktoś dorysował go w nocy */if(historie.krzyz()){const [a,b]=p(73,-84);g.strokeStyle='#c8301c';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(a-13,b-12);g.lineTo(a+13,b+13);g.moveTo(a+12,b-13);g.lineTo(a-12,b+12);g.stroke();nap('Aquí llegué tarde',73,-94,'#c8301c',27)}c.setAttribute('aria-label','El mapa');return c}

/* ---------- sterowanie ---------- */
const klaw=new Set(),dr={x:0,y:0},KL={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d',KeyW:'w',KeyS:'s',KeyA:'a',KeyD:'d',ShiftLeft:'b',ShiftRight:'b'};
addEventListener('keydown',e=>{if(gram&&ksiega.jest()&&$('arkusz').hidden&&$('slowo').hidden&&!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)){if(e.code==='ArrowRight'||e.code==='KeyD'||e.code==='Space'){e.preventDefault();if(!e.repeat)ksiega.dalej();return}if(e.code==='ArrowLeft'||e.code==='KeyA'){e.preventDefault();if(!e.repeat)ksiega.wstecz();return}}if(gram&&e.key==='Escape'&&ksiega.jest()&&!$('arkusz').hidden&&$('slowo').hidden){przestan();$('arkusz').hidden=true;return}
  if(!gram||/^(INPUT|TEXTAREA)$/.test(e.target.tagName)&&e.key!=='Escape')return;if(kolo.jest())return kolo.klawisz(e);if(zdanko.klawisz(e))return;if(talia.jest()&&e.key!=='Escape'){if(e.code==='KeyT'&&(e.repeat||Sluch.naT()))e.preventDefault();else talia.klawisz(e);return}if(e.key==='Escape'){if(!$('slowo').hidden)return schowajSlowo();if(!$('polaroid').hidden)schowajZdj();zamknij();if(ja.ap)aparat(false);if(ja.mebel)odlozWidmo();return}
  if(e.code==='KeyT'&&otwarte()&&(e.repeat||Sluch.naT())){e.preventDefault();return}
  if(otwarte()){if(!$('mowa').hidden&&(e.code==='Space'||e.key==='Enter')&&Lektor.trwa()){e.preventDefault();return void Lektor.pomin()}if(!$('mowa').hidden&&/^[1-9]$/.test(e.key)){if(!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)){const b=[...$('mowa').querySelectorAll('.odp button')].filter(b=>!b.hidden)[e.key-1];if(b)b.click()}}if(!$('mowa').hidden&&(e.code==='Space'||e.key==='Enter')&&!/^(INPUT|TEXTAREA|BUTTON)$/.test(e.target.tagName)){const b=$('mowa').querySelector('.dalej');if(b){e.preventDefault();return void b.click()}}if(e.code==='KeyN'&&!$('notes').hidden)$('notes').hidden=true;return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;const k=KL[e.code];if(k){e.preventDefault();klaw.add(k)}if(e.repeat)return;
  if(e.code==='Space'){e.preventDefault();if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();return skacz()}
  if(e.code==='KeyE'||e.key==='Enter'&&e.target===document.body)akcja();else if(e.code==='KeyQ')otworzKolo(innerWidth/2,innerHeight/2,false);else if(e.code==='KeyC'||e.code==='KeyF')aparat(!ja.ap);else if(e.code==='KeyN'||e.key==='Tab'){e.preventDefault();notes()}else if(e.code==='KeyG'){e.preventDefault();krzycz()}else if(e.code==='KeyM')notes('mapa');else if(e.code==='KeyV'&&Siec.rola())Glos.przelacz();else if(/^[1-7]$/.test(e.key)){const n=doReki()[e.key-1];if(n)wybierz(n)}});
addEventListener('keyup',e=>{klaw.delete(KL[e.code]);if(e.code==='KeyT')Sluch.puscT()});addEventListener('blur',()=>klaw.clear());
/* skok */
/* puszcza drążek albo dyszle */
const campanario=stworzCampanario({ja,DZ,poznaj,S:()=>S,D:()=>izby.DOMY.ladron,gosc,zrob,wewn,noc:()=>poraTeraz?.noc||0});
const wygodka=stworzWygodke({ja,osoby,S:()=>S,DZ,poznaj,rzuca,zrob,gosc,cel:celOsoby,rozm:id=>corro.wRozmowie(id)});
const drabiny=stworzDrabiny({ja,DZ,poznaj,stop:()=>{ja.law=null;wieza.odloz()}}),wieza=stworzWieze({ja,P,DZ,poznaj,kartka,zapisz,szeptem});
const puscRece=()=>{if(ja.korba)korba.pusc();else if(ja.woz)wozy.pusc();else return false;return true};
function skacz(){if(ja.lezy)return sen.wstan();if(ja.kryj||ja.lot||ja.plyn)return;if(puscRece()||wieza.odloz()||ja.drab)return;if(!gram||otwarte()||ja.siedzi||ja.ap||ja.sk>0||ja.vs||zapasy.mycie())return;ja.law=null;if(skok.spacja())return;ja.vs=4.7;DZ.krok(wewn()?'wnetrze':'')}
function akcja(){if(!gram||otwarte())return;if(ja.ap)return zdjecie();if(puscRece())return;if(P.intro===1)return aparat(true);if(wedka&&wedka.jest)return ciagnij();if(oferta)uzyj(oferta)}
/* klikanie rzeczy: co jest pod palcem albo kursorem */
function celuj(px,py){
  promien.setFromCamera(new THREE.Vector2(px/innerWidth*2-1,1-py/innerHeight*2),kam);const o=promien.ray.origin,d=promien.ray.direction;wsk={o,d,z:null,w:null};
  if(ja.jask){const t=(.6-o.y)/d.y;wsk.z={x:o.x+d.x*t,z:o.z+d.z*t}}
  else for(let t=.6;t<34;t+=t<7?.25:.5){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t,g=W.ziemia(x,z);if(g<X.MORZE-.5&&z<-55&&y<=X.MORZE){wsk.w={x,z,y:X.MORZE,r:'morze'};break}if(z>-60&&Math.abs(x-X.srodekRzeki(z))<8){const l=X.lustroRzeki(z);if(g<l-.25&&y<=l){wsk.w={x,z,y:l,r:'rzeka'};break}}if(y<=KRAS.woda&&P.narz.includes('cana')&&jezD(x,z)<-.6&&g<KRAS.woda-.3){wsk.w={x,z,y:KRAS.woda,r:'lago'};break}if(P.narz.includes('cana')){const s=stawTu(x,z);if(s&&y<=s.y&&g<s.y-.4){wsk.w={x,z,y:s.y,r:'lago'};break}}if(y<=g){wsk.z={x,z};break}}
  try{return szukaj()}finally{wsk=null}
}
function uzyj(o){ja.idzie=ja.praca=null;const c=o.c;if(c&&Math.hypot(c[0]-ja.x,c[1]-ja.z)>c[2]){const zas=Math.max(1.05,c[2]*.86),tr=droga(c[0],c[1],zas);if(!tr&&ja.jask)return kartka('Las rocas cierran el paso. Rompe primero las más cercanas.');ja.idzie={o,tr:tr||[],x:c[0],z:c[1],zas,t:0,st:0,bok:0,str:1,prob:0,px:ja.x,pz:ja.z};return}
  if(c){const k=Math.atan2(c[0]-ja.x,c[1]-ja.z);if(ja.jask)ja.k=k;else if(Math.abs(Math.atan2(Math.sin(k-ja.k),Math.cos(k-ja.k)))>.3)ja.zwrot={x:c[0],z:c[1],t:.5}}o.f();if(o.dalej&&o.dalej())ja.praca=o}
/* rzecz, z którą nic się nie robi, też odpowiada: słowem albo podpowiedzią */
function opowiedz(){const wn=wewn(),r=promien.ray;let n=null,naj=0;for(const c of X.cele){if(c.wn?c.wn!==wn:wn&&!c.duzy)continue;const l=_w.copy(c.p).sub(r.origin).dot(r.direction);if(l<.3||!c.duzy&&l>Math.min(40,c.dal||60))continue;const q=r.distanceToPoint(c.p),R=Math.max(c.r*1.1,l*.03);if(q>R||!c.duzy&&zasloniety(c.p,c))continue;const s=1.2-q/R*.6-Math.min(.5,c.r/l*.5);if(s>naj){naj=s;n=c}}
  if(!n)return false;if(zna(n.es))kartka(n.es,null,3600);else if(P.narz.includes('camara'))kartka('Todavía no conoces esta palabra. Saca la cámara y haz una foto.');return true}
/* noga: stuknięcie tam, gdzie kciuk prowadzi postać, znaczy skok, chyba że trafia w kartkę albo w osobę */
function klik(px,py,noga){if(!gram||otwarte())return;if(ja.ap)return zdjecie();if(naWolnej(px,py)||puscRece()||wieza.odloz()||ja.drab)return;if(wedka&&wedka.jest)return ciagnij();celuje(px,py);if(!ja.jask&&oferta&&karty.metka.traf(promien))return uzyj(oferta);const o=celuj(px,py)||(wSrodku()?oferta:null);if(noga&&!(o&&o.czyn==='Hablar'))return skacz();if(o)return uzyj(o);ja.idzie=ja.praca=null;if(!ja.jask)opowiedz()}
/* rozglądanie: widok obraca się tam, dokąd idzie mysz albo palec; kursor przy bocznej krawędzi obraca dalej */
/* mysz złapana przez grę: kursor rysuje gra i nie da się nim wyjechać za okno; ramki, które tego zabraniają, dostają zwykły kursor */
const zlap={moge:null,chce:false,x:0,y:0,zle:0,rec:false,ruch:-1e9};
const zlapana=()=>document.pointerLockElement===X.plotno;
/* w marszu kursora nie ma: rzecz wybiera się, zwracając ku niej środek ekranu. Łapka wraca tylko tam, gdzie jest coś do wyboru:
   w rozmowie, notesie, kole, grze w litery i jaskini, przy trzymanym R (słowa na karteczkach) i gdy Esc uwolnił mysz */
const wSrodku=()=>gram&&!dotyk&&!P.ciagMysz&&!otwarte()&&!przyGrze()&&!ja.jask&&!zlap.rec&&$('slowo').hidden&&!(zlap.moge&&!zlapana());
const srodekE=()=>({x:innerWidth/2,y:innerHeight/2}),wskaz=()=>wSrodku()?srodekE():mysz;
/* w filmie łapka pokazuje się tylko wtedy, gdy mysz się rusza */
function kursorTyk(){const t=performance.now(),w=wSrodku(),z=zlapana();document.documentElement.classList.toggle('bezKursora',w||!gram&&film.jest()&&t-zlap.ruch>1800);if(z){if(w){zlap.x=innerWidth/2;zlap.y=innerHeight/2;mysz={x:zlap.x,y:zlap.y}}const k=$('kursor');k.hidden=w;k.style.transform=`translate(${zlap.x}px,${zlap.y}px)`}const c=$('celik');c.hidden=!(w&&oferta&&!ja.ap)}
addEventListener('pointermove',()=>zlap.ruch=performance.now(),{passive:true,capture:true});addEventListener('keydown',e=>{if(e.code==='KeyR'&&!dotyk&&gram&&!otwarte()&&!/^(INPUT|TEXTAREA)$/.test(e.target.tagName))zlap.rec=true});addEventListener('keyup',e=>{if(e.code==='KeyR')zlap.rec=false});addEventListener('blur',()=>zlap.rec=false);
function zlapMysz(){if(dotyk||!gram||P.ciagMysz||zlapana()||zlap.moge===false||!X.plotno.requestPointerLock)return;zlap.chce=true;try{const r=X.plotno.requestPointerLock();if(r&&r.catch)r.catch(nieZlapie)}catch{nieZlapie()}}
/* ramka może tego zabraniać; po dwóch odmowach nie prosimy więcej i mysz działa bez łapania */
function nieZlapie(){if(zlap.moge===null&&++zlap.zle>3)zlap.moge=false}
document.addEventListener('pointerlockerror',nieZlapie);
document.addEventListener('pointerlockchange',()=>{const z=zlapana();document.body.classList.toggle('zlapana',z);$('kursor').hidden=!z||wSrodku();if(z){zlap.moge=true;if(mysz){zlap.x=mysz.x;zlap.y=mysz.y}else{zlap.x=innerWidth/2;zlap.y=innerHeight/2}mysz={x:zlap.x,y:zlap.y};if(!zlap.mow){zlap.mow=1;kartka('Pon lo que te interesa en el centro y haz clic. Con R tocas las palabras de una nota. Con Esc sale el ratón.',null,8200)}}else{mysz=null;palec=ciag=null;if(zlap.chce)zamknij()}zlap.chce=z});
/* zdarzenie myszy w miejscu narysowanego kursora */
const gdzie=e=>e.pointerType==='mouse'&&wSrodku()?srodekE():zlapana()&&e.pointerType==='mouse'?{x:zlap.x,y:zlap.y}:{x:e.clientX,y:e.clientY};
let palec=null,mysz=null;const CZUL=.0036,brzegiem=dt=>{if(zlapana()||!wSrodku())return;if(!mysz)return;const u=mysz.x/innerWidth,z=.07,s=u<z?u/z-1:u>1-z?(u-1)/z+1:0;if(s){ja.k-=s*Math.abs(s)*2.4*dt*(ja.ap?mix(.8,.3,ja.zoom):1)}};const patrz=(a,b,s)=>{const q=s*(ja.ap?mix(.8,.3,ja.zoom):ja.lor?.24:1);ja.k-=a*q;ja.g=kl(ja.g-b*q,-1.35,1.35)};
/* kartki w łapach */
const karty={},gUI=new THREE.Group(),promien=new THREE.Raycaster(),scenaKart=new THREE.Scene();scenaKart.add(gUI);const kolo=stworzKolo(gUI,{el,sekcja:$('kolo'),lista:wKole,wez:zKola});
function otworzKolo(x,y,trzyma){if(!gram||otwarte()||ja.ap||ja.mebel||ja.stol||!kolo.otworz(x,y,trzyma))return false;schowajSlowo();klaw.clear();ja.idzie=ja.praca=null;DZ.wez();return true}
{const k=(n,s,st,W0,H0,o)=>{const q=karty[n]=new Karta(s,st,W0,H0,o);return q},pion=innerWidth<innerHeight;
 gUI.add(k('notes',$('notes'),'notes',pion?820:1340,pion?1360:960,{zam:1,minH:pion?1360:960}).m,k('arkusz',$('arkusz'),'papier',pion?760:860,pion?1180:960,{rzad:32}).m,k('polaroid',$('polaroid'),'foto',pion?760:980,1100,{mg:34,gest:1.5}).m,k('slip',$('karteczki'),'papier',620,460,{mg:26,rzad:24,sk:1.2}).m);
 const od=el('div');karty.odp=new Karta(od,'film',pion?760:1500,pion?1100:860,{mg:pion?28:64,rzad:22,sk:pion?1.16:1.0,kol:!pion,es:pion?56:60,znika:k=>rozplyw.zniknij(k,.9,1)});karty.slowo=new Karta($('slowo'),'slowo',640,620,{mg:30,rzad:60,sk:1.06,es:62});gUI.add(karty.odp.m,karty.slowo.m);karty.litery=new Karta($('litery'),'papier',pion?900:820,pion?620:760,{mg:26,sk:pion?1.12:1});gUI.add(karty.litery.m);karty.metka=new Karta($('metka'),'metka',430,300,{mg:20,rzad:18,es:60,sk:1.25});gUI.add((karty.napis=new Karta($('napis'),'film',900,300,{mg:40,rzad:20,sk:1.1,es:56,znika:k=>rozplyw.zniknij(k,.9,1)})).m);karty.wizja=new Karta($('wizja'),'wizja',1100,620,{es:84,rzad:19,sk:1.45});scenaKart.add(karty.metka.m,karty.wizja.m)}
const dymki=stworzDymki(gUI);
const ksiega=stworzKsiege({gUI,$,el,gzik,DZ,Lektor,slowko:Object.assign((t,w,K,s)=>slowko(t,0,w||K&&wyrZ(K,s)),{schowaj:schowajSlowo}),przeklad,pionowo:innerWidth<innerHeight,spokojnie,poznaj:(es,pl)=>{poznaj(es,pl,null,true);DZ.slowo();slowko(es,0,[es,pl])},obrazek:(nr,s,f)=>rycina(nr,s,f),zRycinami:nr=>RYCINY.includes(nr)});
/* ryciny do historyjek dochodzą dopiero przy otwartej książce; której nie ma, ta strona ma zwykłą winietę */
const ryciny=new Map(),rycina=(nr,s,f)=>{const k=nr+'-'+s;let o=ryciny.get(k);if(!o){ryciny.set(k,o={im:new Image(),ok:0,f:new Set()});o.im.onload=()=>{o.ok=1;for(const g of o.f)g();o.f.clear()};if(!RYCINY||RYCINY.includes(nr))o.im.src=new URL(`ksiazki/${k}.webp`,import.meta.url)}if(!o.ok&&f)o.f.add(f);return o.ok?o.im:null},RYCINY=[];
const historie=stworzHistorie({P,S:()=>S,ja,nr:()=>nr,npc,zrob,gzik,el,esT,zapisz,DZ,Lektor,poznaj,mow,szeptem,wizja,kartka,zapytaj,wspolnie:()=>obecni().length>1,ksiega,wCioci,wiatr,wewn,questStol:()=>questy.aktywne().some(h=>h.id==='plato')});
const rozplyw=stworzRozplyw(gUI);
const gornaKarta=()=>!$('polaroid').hidden?karty.polaroid:!$('arkusz').hidden?karty.arkusz:ksiega.jest()?ksiega:talia.jest()?talia:!$('notes').hidden?karty.notes:!$('litery').hidden?karty.litery:!$('mowa').hidden?karty.odp:null;
let mowaE=null;
function ulozKarty(t,dt){
  const f=Math.tan(kam.fov*Math.PI/360)/Math.tan(31*Math.PI/180);gUI.scale.set(f,f,1);gUI.position.copy(kam.position);gUI.quaternion.copy(kam.quaternion);const vh=.7211,vw=vh*kam.aspect,pion=kam.aspect<1,jas=mix(.97,.86,ja.jask?1:poraTeraz.noc);
  const kl0=$('mowa').hidden?null:$('mowa').querySelector('.odpowiedzi');if(kl0!==mowaE){mowaE=kl0;const k=karty.odp;k.s=kl0||el('div');k.prz=0;k.brudna=k.nowa=true;if(kl0)new MutationObserver(()=>{k.brudna=true}).observe(k.s,{childList:true,subtree:true,characterData:true,attributes:true});for(const z of ['focusin','focusout'])k.s.addEventListener(z,()=>k.brudna=true)}
  if($('mowa').hidden){rozplyw.zniknij(karty.odp);karty.odp.m.visible=false}rozplyw.tyk(dt);
  const st=(k,szer,x,y,rx,rz,kotw)=>{const w0=k.odswiez();k.od=w0?Math.min(1,(k.od||0)+dt*3.2):0;if(!w0){if(k.o.znika)rozplyw.zniknij(k);return}const h=szer*k.wys,e=1-Math.pow(1-k.od,3);k.m.scale.set(szer,h,1);k.m.position.set(x,(kotw==='dol'?y+h/2:kotw==='gora'?y-h/2:y)-(1-e)*.5,-.6);k.m.rotation.set(rx,0,rz);k.m.material.color.setScalar(jas)};
  const zm=(k,s)=>Math.min(s,vh*.94/Math.max(.1,k.wys));
  ksiega.uloz(vw,vh,dt,jas);talia.uloz(vw,vh,dt,jas,f);st(karty.notes,zm(karty.notes,vw*(pion?.95:.74)),0,0,-.05,0);st(karty.arkusz,zm(karty.arkusz,pion?vw*.92:.52),0,0,-.05,.008);st(karty.polaroid,zm(karty.polaroid,pion?vw*.92:.62),0,0,-.04,-.02);
  if(!$('mowa').hidden)st(karty.odp,Math.min(vw*(pion?.95:.76),vh*(pion?.56:.5)/Math.max(.1,karty.odp.wys)),0,-vh/2+.004,0,0,'dol');
  /* głowa rozmówcy, a gdy nikogo nie ma, dymki wiszą nad napisem */{const q=ja.patrzNa;if($('mowa').hidden)dymki.schowaj();else{kam.updateMatrixWorld();dymki.tyk(kam,q?{x:q.x,y:(q.y||0)+(q.h?q.h*.79:.1),z:q.z,r:q.h?q.h*.27:.16}:null,f,vw,vh,-vh/2+(karty.odp.m.visible?karty.odp.m.scale.y:.1)+.008,dt,t/1000,jas)}}
  if(!$('slowo').hidden){const w0=Math.min(vw*.9,pion?.40:.36),h0=w0*karty.slowo.wys,x=kl((slowoP.x/innerWidth-.5)*vw,-(vw-w0)/2+.01,(vw-w0)/2-.01),y=(.5-slowoP.y/innerHeight)*vh,nad=y+.03+h0<vh/2-.01;st(karty.slowo,w0,x,nad?y+.03:Math.max(y-.03,-vh/2+h0+.01),0,0,nad?'dol':'gora')}else karty.slowo.odswiez();
  if(!$('litery').hidden)pion?st(karty.litery,Math.min(vw*.97,vh*.245/Math.max(.1,karty.litery.wys)),0,-vh/2+.006,-.03,0,'dol'):st(karty.litery,Math.min(vw*.31,vh*.42/Math.max(.1,karty.litery.wys)),-vw/2+Math.min(vw*.31,vh*.42/Math.max(.1,karty.litery.wys))/2+.014,vh/2-.014,-.04,.006,'gora');else karty.litery.odswiez();
  const dol=!$('notes').hidden&&!pion;kolo.uloz(vw,vh,dt,t/1000,{ap:ja.ap,jasno:mix(1,.62,ja.jask?1:poraTeraz.noc)});st(karty.slip,dol?.30:pion?vw*.62:.30,(!pion&&litery.przyStole()?1:-1)*(vw/2-(pion?vw*.33:.165)),dol?-vh/2+.03:vh/2-.02,0,.02,dol?'dol':'gora');st(karty.napis,pion?vw*.94:.56,0,-vh/2+(talia.jest()?talia.wys():pion?.12:.012),0,0,'dol');
  // metka na rzeczy, wizja w powietrzu
  const swiatowa=(k,x,y,z,mn,a=1,kw='srodek')=>{if(!k.odswiez())return;_v.set(x,y,z);const d=Math.max(.8,_v.distanceTo(kam.position)),w0=mn*d*f,h=w0*k.wys;k.m.scale.set(w0,h,1);k.m.quaternion.copy(kam.quaternion);/* podpis przy rzeczy z boku nie wychodzi za brzeg wąskiego ekranu */if(k===karty.metka&&!ja.jask){_v.applyMatrix4(kam.matrixWorldInverse);if(_v.z<0){const b=Math.tan(kam.fov*Math.PI/360)*-_v.z,g=Math.max(0,b*kam.aspect*.97-w0/2);_v.x=kl(_v.x,-g,g)}_v.applyMatrix4(kam.matrixWorld)}k.m.position.copy(_v);if(kw==='dol')k.m.position.y+=h/2;k.m.material.opacity=a;k.m.material.color.setScalar(jas)};
  const o=oferta&&!$('metka').hidden&&($('napis').hidden||oferta.czyn!=='Hablar')?oferta.p||[ja.x+Math.sin(ja.k)*1.7,(ja.jask?1.6:ja.y+ja.oczy+Math.tan(kl(ja.g,-1,1))*1.7-.25),ja.z+Math.cos(ja.k)*1.7]:null;if(o){const e=ja.jask?0:.5;const d=1-Math.min(.5,.55/Math.max(.6,Math.hypot(o[0]-kam.position.x,o[2]-kam.position.z)));swiatowa(karty.metka,mix(kam.position.x,o[0],ja.jask?1:d),mix(kam.position.y,o[1],ja.jask?1:d)-(ja.jask?-1.2:.12),mix(kam.position.z,o[2],ja.jask?1:d),(pion?.34:.27)*(ja.jask?.8:1))}else karty.metka.m.visible=false;
  if(!$('wizja').hidden){if(!wizP){const g=ja.jask?0:.12;wizP={t:0,p:ja.jask?[ja.x,2.4,ja.z-2.4]:[ja.x+Math.sin(ja.k)*5,ja.y+ja.oczy+.9,ja.z+Math.cos(ja.k)*5]}}wizP.t+=dt;swiatowa(karty.wizja,...wizP.p,pion?.46:.9,Math.min(1,wizP.t*1.2))}else{wizP=null;karty.wizja.m.visible=false}if(kreator.jest())karty.slip.m.visible=karty.metka.m.visible=false;
  scenaKart.updateMatrixWorld();
}
let wizP=null;
const celuje=(x,y)=>promien.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),kam);
/* dymek: dotknięcie tłumaczy słowo i dopiero stamtąd można zagadać bez mówienia; bez mikrofonu dotknięcie od razu wybiera temat */
function naDymku(o,dl){if(o.dalej){schowajSlowo();DZ.wez();return dymki.dalej()}const b=o.b;if(reka()&&!dl&&!b.dataset.sam)return b.click();slowko.tem={b,t:o.t};slowko(o.t,0,o.pl?[o.t,o.pl]:undefined)}
/* dl: dłuższe przytrzymanie albo prawy przycisk; wtedy tłumaczy się także słowo na przycisku */
function tknij(x,y,dl){celuje(x,y);slowoG={x,y};
  if(!$('slowo').hidden){const r=karty.slowo.traf(promien);if(r){if(r.b)r.b.click();return}}
  const k=gornaKarta();if(!k)return schowajSlowo();if(k===karty.odp){const d=dymki.traf(promien);if(d)return naDymku(d.o,dl)}if(k===ksiega)return void ksiega.tknij(promien,dl);const r=k.traf(promien);
  if(!r||k===karty.odp&&!r.b&&!r.s){if(!$('slowo').hidden)return schowajSlowo();if(k===karty.odp){if(Lektor.trwa())return void Lektor.pomin();/* jedyna odpowiedź to „mów dalej”: wystarczy dotknąć obrazu */return void $('mowa').querySelector('.dalej')?.click()}if(k===karty.notes)$('notes').hidden=true;return}
  if(r.s&&(dl||!r.s.dl))return slowko(r.s.t,0,wyrZ(k,r.s));if(dl)return;schowajSlowo();if(r.b){if(r.b.tagName==='INPUT')r.b.focus();else r.b.click()}}
/* słowa na karteczkach, napisach i metkach w trakcie chodzenia */
const wolne=()=>[karty.slowo,karty.napis,karty.slip,karty.wizja].filter(k=>k.m.visible);
function naWolnej(x,y,dl){celuje(x,y);for(const k of dl?[...wolne(),karty.metka]:wolne()){const r=k.traf(promien);if(!r||k===karty.wizja&&!r.s)continue;slowoG={x,y};if(k===karty.slowo){if(r.b)r.b.click()}else if(r.s)slowko(r.s.t,0,wyrZ(k,r.s));return true}if(!$('slowo').hidden){schowajSlowo();return true}return false}
/* podkreśla słowo pod wskaźnikiem i mówi, czy jest tam coś do kliknięcia */
function nadKarta(x,y,karta){celuje(x,y);let w=null;if(karta===karty.odp){const d=karty.slowo.m.visible&&karty.slowo.traf(promien)?null:dymki.traf(promien);dymki.nad(d?d.i:-1);if(d)return{b:d.o.b||1}}for(const k of [karty.slowo,...(karta?[karta]:wolne())]){const r=!w&&k.m.visible?k.traf(promien):null;if(r)w=r;k.nad(r&&(!r.s||!r.s.dl)?r.s:null)}return w}
/* chodzenie na ekranie dotykowym: lewy dolny róg. Drążek pokazuje się dopiero pod sunącym kciukiem, a na komputerze nie ma go wcale */
let noga=null;const wStrefie=(x,y)=>{const p=innerWidth<innerHeight;return x<innerWidth*(p?.5:.4)&&y>innerHeight*(p?.62:.45)},puscDrazek=()=>{dr.x=dr.y=0;$('drazek').hidden=true};
function sterNogi(x,y){const n=noga;n.d=Math.max(n.d,Math.hypot(x-n.x,y-n.y));if(!n.rusza){if(n.d<LUZ)return;n.rusza=1;clearTimeout(trzyma);const z=$('drazek');z.hidden=false;z.style.left=n.x+'px';z.style.top=n.y+'px'}let a=(x-n.x)/44,b=(y-n.y)/44;const l=Math.hypot(a,b);if(l>1){a/=l;b/=l}dr.x=a;dr.y=b;$('drazek').firstElementChild.style.transform=`translate(${a*36}px,${b*36}px)`}
/* palec zawsze trochę drży, więc liczy się odległość od miejsca dotknięcia, a nie droga; LUZ: ile może się przesunąć i dalej jest to dotknięcie */
const LUZ=14,odejdz=(q,x,y)=>q.d=Math.max(q.d,Math.hypot(x-q.x0,y-q.y0));
let trzyma=0;const przytrzymaj=m=>{clearTimeout(trzyma);const zw=gram&&!otwarte()&&!ja.ap?brazos.pod(m.x,m.y):null;trzyma=setTimeout(()=>{if(ciag&&ciag.d<=LUZ){ciag.dl=1;tknij(m.x,m.y,true)}else{const q=noga&&!noga.rusza?noga:palec;if(!q||q.rusza||q.d>=LUZ||otwarte()||ja.ap)return;if(!wSrodku()&&naWolnej(m.x,m.y,true)||brazos.chwyc(m.x,m.y,zw)||otworzKolo(m.x,m.y,true)){palec=noga=null;puscDrazek()}}},430)};
let ciag=null;
/* strona książki pod palcem: bierze się ją przy dotknięciu, a podnosi dopiero, gdy ręka ruszy w bok */
const wezKartke=m=>{if(gornaKarta()===ksiega){celuje(m.x,m.y);ksiega.zlap(promien)}},kartka3=m=>{if(ciag.dl)return;celuje(m.x,m.y);if(ksiega.ciagnij(promien))lapa('palec')};
/* przy stole kliknięcia i przeciąganie należą do gry w litery, chyba że wskaźnik jest nad kartką */
const przyGrze=()=>litery.przyStole()&&$('arkusz').hidden&&$('notes').hidden,naKartce=m=>{promien.setFromCamera(new THREE.Vector2(m.x/innerWidth*2-1,1-m.y/innerHeight*2),kam);return karty.litery.traf(promien)};
/* dwa palce w wizjerze przybliżają obraz */
const palce=new Map();let szczyp=0;
X.plotno.addEventListener('pointerdown',e=>{if(!gram){if(film.jest()){const m=gdzie(e);if(!naWolnej(m.x,m.y))schowajSlowo()}return}if(kolo.jest()){const m=gdzie(e);return kolo.klik(m.x,m.y)}if(e.pointerType!=='mouse'&&ja.ap){palce.set(e.pointerId,[e.clientX,e.clientY]);if(palce.size===2){clearTimeout(trzyma);palec=null;szczyp=0;return}}if(przyGrze()){const m=gdzie(e);if(!naKartce(m)){if(!zlapana())try{X.plotno.setPointerCapture(e.pointerId)}catch{}ciag=null;return litery.dol(m,e.pointerId,e.pointerType!=='mouse')}ciag={id:e.pointerId,y:m.y,x0:m.x,y0:m.y,d:0};if(e.button===2){ciag.dl=1;tknij(m.x,m.y,true)}else przytrzymaj(m);return}if(e.pointerType==='mouse'&&!zlapana()){const wraca=zlap.moge&&!otwarte()&&!P.ciagMysz;zlapMysz();if(wraca&&e.button!==2)return}const m=gdzie(e);if(otwarte()){ciag={id:e.pointerId,y:m.y,x0:m.x,y0:m.y,d:0};if(e.button!==2)wezKartke(m);if(e.button===2){ciag.dl=1;tknij(m.x,m.y,true)}else przytrzymaj(m);return}przytrzymaj(m);if(e.pointerType==='mouse'){if(e.button===2)return naWolnej(m.x,m.y,true)?null:aparat(!ja.ap);palec={id:e.pointerId,x:e.clientX,y:e.clientY,x0:0,y0:0,sx:0,sy:0,d:0,my:1}}else if(!noga&&!ja.siedzi&&!ja.stol&&wStrefie(m.x,m.y))noga={id:e.pointerId,x:m.x,y:m.y,d:0};else if(!palec)palec={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,d:0};if(!zlapana())try{X.plotno.setPointerCapture(e.pointerId)}catch{}});
X.plotno.addEventListener('pointerleave',()=>{if(!zlapana())mysz=null});X.plotno.addEventListener('pointermove',e=>{if(zlapana()&&e.pointerType==='mouse'){const a=e.movementX||0,b=e.movementY||0;if(Math.abs(a)+Math.abs(b)>600)return;/* przeglądarka czasem zgłasza skok o pół ekranu */if(!wSrodku()){zlap.x=kl(zlap.x+a,2,innerWidth-2);zlap.y=kl(zlap.y+b,2,innerHeight-2)}const m={x:zlap.x,y:zlap.y};mysz=m;if(kolo.jest())return kolo.ruch(m.x,m.y);if(przyGrze()&&!ciag){const k=naKartce(m);if(k&&!litery.test().chw)return lapa(k.b?'palec':'');return litery.ruch(m,e.pointerId,false)}if(ciag){const d=ciag.y-m.y;odejdz(ciag,m.x,m.y);ciag.y=m.y;const k=gornaKarta();if(k&&ciag.d>LUZ)k===ksiega?kartka3(m):k.przewin(d*2)}else if(wSrodku())patrz(a,b,CZUL);else if(otwarte()){const t=nadKarta(m.x,m.y,gornaKarta());lapa(t&&(t.b||t.s)?'palec':'')}if(palec)odejdz(palec,palec.sx+=a,palec.sy+=b);return}const m0=mysz;mysz=e.pointerType==='mouse'?{x:e.clientX,y:e.clientY}:null;if(!gram)return;if(kolo.jest())return kolo.ruch(e.clientX,e.clientY);if(noga&&noga.id===e.pointerId)return sterNogi(e.clientX,e.clientY);if(palce.has(e.pointerId)){palce.set(e.pointerId,[e.clientX,e.clientY]);if(palce.size>1){const [p,q]=[...palce.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(szczyp&&ja.ap)ja.zoom=kl(ja.zoom+(d-szczyp)/(Math.min(innerWidth,innerHeight)*.55));szczyp=d;return}}if(ciag&&ciag.id===e.pointerId){const d=ciag.y-e.clientY;odejdz(ciag,e.clientX,e.clientY);ciag.y=e.clientY;const k=gornaKarta();if(k&&ciag.d>LUZ)k===ksiega?kartka3({x:e.clientX,y:e.clientY}):k.przewin(d*2);return}if(przyGrze()){const m={x:e.clientX,y:e.clientY},my=e.pointerType==='mouse',k=my&&!litery.test().chw?naKartce(m):null;if(k)return lapa(k.b?'palec':'');return litery.ruch(m,e.pointerId,!my)}if(otwarte()){if(e.pointerType==='mouse'){const t=nadKarta(e.clientX,e.clientY,gornaKarta());lapa(t&&(t.b||t.s)?'palec':'')}return}if(mysz&&m0&&wSrodku())patrz(mysz.x-m0.x,mysz.y-m0.y,CZUL);if(!palec||palec.id!==e.pointerId)return;const a=e.clientX-palec.x,b=e.clientY-palec.y;if(palec.my)odejdz(palec,palec.sx+=a,palec.sy+=b);else odejdz(palec,e.clientX,e.clientY);palec.x=e.clientX;palec.y=e.clientY;if(!ja.jask&&(palec.d>=LUZ||palec.rusza)&&(!palec.my||P.ciagMysz)){palec.rusza=1;patrz(a,b,palec.my?5.4/Math.max(700,innerHeight):4.9/Math.max(500,innerHeight))}});
X.plotno.addEventListener('pointerup',e=>{clearTimeout(trzyma);const m=gdzie(e),dwa=palce.size>1;palce.delete(e.pointerId);if(kolo.jest())return kolo.pusc(m.x,m.y);if(dwa)return palec=null;if(noga&&noga.id===e.pointerId){const n=noga;noga=null;puscDrazek();if(!n.rusza)klik(m.x,m.y,true);return}if(przyGrze()&&!ciag)return litery.gora(m,e.pointerId);if(zlapana()&&!ciag){const b=[$('schowajAp'),$('spust')].find(b=>{const r=b.getBoundingClientRect();return r.width&&m.x>=r.left&&m.x<=r.right&&m.y>=r.top&&m.y<=r.bottom});if(b){palec=null;return b.click()}}if(ciag&&ciag.id===e.pointerId){const c0=ciag,d=ciag.d,dl=ciag.dl;ciag=null;if(ksiega.pusc()){lapa('');return}if(d<=LUZ&&!dl)tknij(m.x,m.y);return}if(!palec||palec.id!==e.pointerId)return;const p=palec;palec=null;X.plotno.style.cursor='';if(p.d<LUZ)klik(m.x,m.y)});X.plotno.addEventListener('pointercancel',e=>{clearTimeout(trzyma);ksiega.pusc();palce.delete(e.pointerId);if(noga&&noga.id===e.pointerId){noga=null;puscDrazek()}if(kolo.jest())kolo.zamknij();if(przyGrze())litery.gora(gdzie(e),e.pointerId,true);palec=ciag=null});X.plotno.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(!gram)return;if(przyGrze())return litery.kolko(e.deltaY);if(otwarte()){const k=gornaKarta();if(k===ksiega)k.machnij(-e.deltaY);else if(k)k.przewin(Math.sign(e.deltaY)*110);return}if(ja.ap)ja.zoom=kl(ja.zoom-Math.sign(e.deltaY)*.12)},{passive:true});
$('spust').onclick=()=>{if(ja.ap)zdjecie()};$('schowajAp').onclick=()=>aparat(false);if(!dotyk)$('schowajAp').textContent='Clic derecho: guardar la cámara';
function pokazUi(){glosPrzycisk()}

/* ---------- ruch ---------- */
function wolno(x,z,nx,nz){const y=ja.y,g=W.grunt(nx,nz,y),d=Math.hypot(nx-x,nz-z);if(g-y>.55)return false;if(nx<-196||nx>236||nz<-100||nz>236)return false;const most=g>W.ziemia(nx,nz)+.05;if(most&&W.grunt(x,z,y)-g>1.3)return false;/* z platformy ani z pomostu nie schodzi się w przepaść */if(!most){const g0=W.grunt(x,z,y),r=g-g0;/* w dół wolno tylko po takim zboczu, po którym da się też wrócić; z progu i podestu można zejść */if(d>1e-5&&Math.abs(r)/d>1.25&&!(r<0&&r>-.6&&g0>W.ziemia(x,z)+.05))return false;if(g<X.MORZE-.55)return false;if(Math.abs(nx-X.srodekKan(nz))<8.5&&nz>-66&&g<X.lustroRzeki(nz)-.95&&g<W.ziemia(x,z))return false;if(gleboko(nx,nz,g)&&g<W.ziemia(x,z))return false}return true}
/* jeziorko i kipiel pod wodospadem: wejść można najwyżej po pas */
function gleboko(x,z,g){const q=stawTu(x,z);if(q&&g<q.y-.75)return true;if(x>69&&x<80&&z>68&&z<79&&g<-5&&jezP(x,z)<1)return g<JEZP.y-.62;return x>12&&x<52&&z>50&&z<90&&g<KRAS.woda-.75&&jezD(x,z)<0}
function odbij(x,z,prz=X.przeszkody,R=.28,y=ja.y){const po=W.poziom(x,z,y);for(let i=0;i<2;i++){for(const p of prz){if(!p.r||(p.poz||0)!==po||p.y!==undefined&&Math.abs(y-p.y)>2.3/* mebel z parteru nie stoi na drodze piętro wyżej */)continue;const a=x-p.x,b=z-p.z,r=p.r+R;if(Math.abs(a)>r||Math.abs(b)>r)continue;const d=Math.hypot(a,b);if(d<r&&d>.001){x+=a/d*(r-d);z+=b/d*(r-d)}}
  for(const s of W.sciany){if((s.poz||0)!==po)continue;const u=s.x2-s.x1,v=s.z2-s.z1,t=kl(((x-s.x1)*u+(z-s.z1)*v)/(u*u+v*v)),a=x-s.x1-u*t,b=z-s.z1-v*t,r=s.r+R,d=Math.hypot(a,b);if(d<r&&d>.001&&(s.yy===undefined?Math.abs(y-W.ziemia(s.x1,s.z1))<6:Math.abs(y-s.yy)<s.yr)){x+=a/d*(r-d);z+=b/d*(r-d)}}}return[x,z]}
/* czy z tego miejsca da się odejść na 4 metry; liczone tylko wtedy, gdy ktoś idzie, a stoi w miejscu */
function wyjdzieStad(x0,z0,y0){const s=.35,y9=ja.y,byl=new Set(['0,0']),k=[[0,0,x0,z0,y0]];let ok=false;while(k.length&&byl.size<420&&!ok){const [i,j,x,z,y]=k.shift();for(let a=-1;a<2&&!ok;a++)for(let b=-1;b<2;b++){const q=(i+a)+','+(j+b);if(byl.has(q))continue;const nx=x0+(i+a)*s,nz=z0+(j+b)*s;ja.y=y;const [u,v]=odbij(nx,nz);if(Math.hypot(u-nx,v-nz)>.2||!wolno(x,z,nx,nz))continue;byl.add(q);if(Math.hypot(nx-x0,nz-z0)>4){ok=true;break}k.push([i+a,j+b,nx,nz,W.grunt(nx,nz,y)])}}ja.y=y9;return ok||byl.size>=420}
const slady=[];let utkOd=0;
function ratunek(l,pr,dt){const q=slady.at(-1);if(!q||Math.hypot(q[0]-ja.x,q[1]-ja.z)>2){slady.push([ja.x,ja.z,ja.y]);if(slady.length>14)slady.shift()}utkOd=l>.3&&pr<.5?utkOd+dt:Math.max(0,utkOd-dt*2);if(utkOd<1.6)return;utkOd=0;if(wyjdzieStad(ja.x,ja.z,ja.y)||wolanie.utknal())return;naDroge()}
function naDroge(){let c=null;while(slady.length&&!c){const p=slady.pop();if(Math.hypot(p[0]-ja.x,p[1]-ja.z)>1.2&&wyjdzieStad(...p))c=p}c??=[0,16,W.grunt(0,16)];[ja.x,ja.z,ja.y]=c;ja.vx=ja.vz=0;ja.idzie=null;kartka('Por aquí no se puede pasar. Vuelves al camino.')}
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
/* Skraj świata: im dalej od wsi, tym wolniej się idzie; najpierw przychodzi myśl o powrocie, dopiero potem nogi stają. W drugą stronę idzie się zwyczajnie.
   Zwraca część prędkości dla kroku w stronę (wx, wz). */
const POWROT={lad:['Ya estoy muy lejos del pueblo. Quizá debería volver.','Mejor doy la vuelta. Por aquí ya no hay nadie.','Creo que me vuelvo. Rosa se va a preocupar.','Hum… ¿Y si vuelvo? Por hoy ya he andado bastante.','El camino se acaba aquí. Será mejor volver.'],morze:['El agua ya me llega a la cintura. Mejor vuelvo.','Más allá solo hay mar. Será mejor volver a la orilla.','Qué fría está el agua… Quizá debería volver.']};let skrajOd=-99,skrajNr=0;
function hamuj(wx,wz){const w=Math.hypot(wx,wz);if(w<.3||ja.jask||naMogocie(ja.x,ja.z,1.5))return 1;let f=1,co='lad';for(const [d,ox,oz] of [[ja.x+196,-1,0],[236-ja.x,1,0],[ja.z+100,0,-1],[236-ja.z,0,1]]){const na=(wx*ox+wz*oz)/w;if(d<20&&na>.05)f=Math.min(f,1-na*(1-gl(.8,19,d)))}
  if(ja.y<X.MORZE+.2){const g=X.MORZE-ja.y;if(g>.03&&W.grunt(ja.x+wx/w,ja.z+wz/w,ja.y)<ja.y+.02){const h=gl(.47,.03,g);if(h<f){f=h;co='morze'}}}
  if(f<.66&&performance.now()/1000-skrajOd>50&&!otwarte()){skrajOd=performance.now()/1000;const l=POWROT[co];doSiebie(l[skrajNr++%l.length])}return f<.05?0:f}
let krokD=0;
function idz(dt){
  if(ja.vs||ja.sk>0){ja.sk=(ja.sk||0)+ja.vs*dt;ja.vs-=12*dt;if(ja.sk<=0){ja.sk=ja.vs=0;ja.lad=1;const m=naMoscie(ja.x,ja.z)||naMostku(ja.x,ja.z);if(m)naMostku(ja.x,ja.z)?tupnijMostek(ja.z):tupnij(ja.x);DZ.krok(m?'most':wewn()?'wnetrze':'')}}ja.lad=Math.max(0,(ja.lad||0)-dt*5);if(ja.lina)return wolanie.idz(dt);
  let a=0,b=0;if(!otwarte()){a=(klaw.has('d')?1:0)-(klaw.has('a')?1:0)+dr.x;b=(klaw.has('w')?1:0)-(klaw.has('s')?1:0)-dr.y}if(ja.idzie){const q=ja.idzie;while(q.tr.length>1&&Math.hypot(q.tr[0].x-ja.x,q.tr[0].z-ja.z)<.4)q.tr.shift();const cel=q.tr[0]||q,d0=Math.hypot(q.x-ja.x,q.z-ja.z),u=cel.x-ja.x,v=cel.z-ja.z;q.t+=dt;q.st+=dt;
    if(Math.hypot(a,b)>.15||otwarte()||ja.siedzi||ja.ap)ja.idzie=null;else if(d0<=q.zas){ja.idzie=null;uzyj(q.o)}else if(q.t>18||q.prob>7){ja.idzie=null;kartka('Desde aquí no puedo llegar. Acércate un poco.')}
    else{if(q.st>.5){if(Math.hypot(ja.x-q.px,ja.z-q.pz)<.45){q.bok=.8+q.prob*.15;q.str=-q.str;q.prob++}q.px=ja.x;q.pz=ja.z;q.st=0}let n=Math.atan2(u,v);if(!ja.jask)ja.k=obrot(ja.k,q.tr.length>1?n:Math.atan2(q.x-ja.x,q.z-ja.z),1-Math.exp(-dt*5));if(q.bok>0){q.bok-=dt;n+=q.str*1.35}const k0=ja.jask?Math.PI:ja.k;a=-Math.sin(n-k0);b=Math.cos(n-k0)}}
  const l=Math.hypot(a,b);if(l>1){a/=l;b/=l}
  if(ja.korba||ja.woz){const v=ja.korba?korba.idz(dt,a,b):wozy.idz(dt,a,b,klaw.has('b')||dotyk&&l>.92);ja.y=mix(ja.y,W.grunt(ja.x,ja.z,ja.y),1-Math.exp(-dt*14));ja.oczy=mix(ja.oczy,ja.korba?1.27:1.36,1-Math.exp(-dt*6));if((krokD+=v*dt)>1.5){krokD=0;DZ.krok(naMoscie(ja.x,ja.z)?'most':'')}return v}
  if(ja.stol){ja.vx=ja.vz=0;return 0}if(zapasy.idz(dt))return 0;
  if(ja.drab)return drabiny.idz(dt,b,otwarte());if(ja.lor&&l>.3)wieza.odloz();if(wieza.siedzi(dt,l))return 0;
  if(ja.lezy){ja.vx=ja.vz=0;if(l>.3)sen.wstan();return 0}
  if(ja.siedzi){const [x,z]=wCioci(...SIEDZ[nr%4]);ja.x=x;ja.z=z;ja.y=W.CIOCIA.y+.22;ja.oczy=1.28;return 0}
  if(goscina.wSkrytce(dt,l))return 0;
  {const pl=skok.idz(dt,a,b,odbij);if(pl!==null)return pl}
  const v=ja.jask?4.2:(klaw.has('b')||ja.idzie||dotyk&&l>.92?6.2:3.8)*(ja.ap?.4:1)*goscina.tempo()*ladunek.tempo(),t=1-Math.exp(-dt*10),kk=ja.jask?Math.PI:ja.k,s=Math.sin(kk),c=Math.cos(kk),ha=hamuj((s*b-c*a)*v,(c*b+s*a)*v);ja.vx=mix(ja.vx,(s*b-c*a)*v*ha,t);ja.vz=mix(ja.vz,(c*b+s*a)*v*ha,t);let nx=ja.x+ja.vx*dt,nz=ja.z+ja.vz*dt;const x0=ja.x,z0=ja.z;
  if(ja.jask){const st=(x,z)=>J.stoi(mapaJ,S.jask.wyb,x,z);if(st(nx,nz)){ja.x=nx;ja.z=nz}else if(st(nx,ja.z))ja.x=nx;else if(st(ja.x,nz))ja.z=nz;ja.y=0;if(l>.1)ja.k=obrot(ja.k,Math.atan2(ja.vx,ja.vz),1-Math.exp(-dt*12))}
  else{/* przy biegu droga dzieli się na krótkie kroki, żeby na schodach nie wychodziło po kilka stopni naraz */const n=Math.min(6,Math.ceil(Math.hypot(ja.vx,ja.vz)*dt/.13)||1),du=dt/n;for(let i=0;i<n;i++){const x0=ja.x,z0=ja.z;[nx,nz]=odbij(x0+ja.vx*du,z0+ja.vz*du);[nx,nz]=trzymaWieza(x0,z0,nx,nz,ja.y);if(wolno(x0,z0,nx,nz)){ja.x=nx;ja.z=nz}else if(wolno(x0,z0,nx,z0))ja.x=nx;else if(wolno(x0,z0,x0,nz))ja.z=nz;else if(!wolno(x0,z0,x0,z0)&&ja.dobre){[ja.x,ja.z,ja.y]=ja.dobre}ja.y=mix(ja.y,W.grunt(ja.x,ja.z,ja.y),1-Math.exp(-du*14))}if(l<.05)ja.dobre=[ja.x,ja.z,ja.y]}
  const pr=Math.hypot(ja.x-x0,ja.z-z0)/Math.max(dt,.001);ja.krok+=pr*dt*2.1;krokD+=pr*dt;if(!ja.jask&&!wieza.naGorze()&&!campanario.wysoko()&&!zapasy.osobno()&&!naMogocie(ja.x,ja.z,2)&&!naMostku(ja.x,ja.z))ratunek(ha<.4?0:l,pr,dt);if(krokD>1.5){krokD=0;DZ.krok(wewn()?goscina.skrada()&&pr<2.5?'cicho':'wnetrze':naMoscie(ja.x,ja.z)||naMostku(ja.x,ja.z)?'most':'');if(naMostku(ja.x,ja.z)&&czas.value>trzaskOd){trzaskOd=czas.value+.9+Math.random()*1.8;DZ.skrzyp(.55+Math.random()*.4)}}ja.oczy=mix(ja.oczy,goscina.oczy(),1-Math.exp(-dt*6));return pr;
}
function kamera(pr,dt){
  if(ja.jask){kam.position.set(ja.x,12.5,ja.z+6.4);kam.lookAt(ja.x,0,ja.z-.2)}else if(!sen.kamera(kam,dt)){kam.position.set(ja.x,ja.y+ja.oczy+(ja.sk||0)+(spokojnie?0:(ja.sk?0:Math.sin(ja.krok*2)*.02*Math.min(1,pr/2))-Math.sin((ja.lad||0)*Math.PI)*.05),ja.z);kam.lookAt(kam.position.x+Math.sin(ja.k)*Math.cos(ja.g),kam.position.y+Math.sin(ja.g),kam.position.z+Math.cos(ja.k)*Math.cos(ja.g));if(!ja.jask&&naMoscie(ja.x,ja.z)&&!sen.jest?.()){const r=ruchMostu(ja.x);kam.position.z+=r.z;kam.rotateZ((r.z*.10-r.p*.35)*Math.sin(ja.k))}else if(!ja.jask&&naMostku(ja.x,ja.z)&&!sen.jest?.()){const r=ruchMostku(ja.z);kam.position.x+=r.x;kam.position.y+=r.p*(ja.x-151);kam.rotateZ(-(r.x*.09+r.p*.62)*Math.cos(ja.k))}studnia.wychyl(kam);brazos.wychyl();insectos.wychyl()}
  const f=ja.jask?(innerWidth<innerHeight?58:42):(innerWidth<innerHeight?81:$('mowa').hidden?70:65)*(ja.zerka?ja.zerka.f||1:1)*(ja.ap?mix(.86,.3,ja.zoom):ja.lor?.17:1);if(Math.abs(kam.fov-f)>.05){kam.fov=mix(kam.fov,f,.18);kam.updateProjectionMatrix()}kam.updateMatrixWorld();
}

/* ---------- światło według godziny ---------- */
const PG=[[0,'noc'],[4.8,'noc'],[6.6,'zachod'],[8.6,'dzien'],[17.4,'dzien'],[19.4,'zachod'],[21,'noc'],[24.01,'noc']];let poraTeraz=null,poraK='',envOd=0,poOd=0,swL=[];
/* w domu świeci jedno światło z prawdziwym cieniem: w dzień najjaśniejsze okno, po zmroku lampa pod sufitem */
const izbaS=new THREE.SpotLight(0xffffff,0,13,1.28,.75,1.25);izbaS.castShadow=true;izbaS.shadow.mapSize.setScalar(dotyk?512:1024);izbaS.shadow.bias=-.0012;izbaS.shadow.normalBias=.03;izbaS.shadow.radius=4;izbaS.shadow.camera.near=.12;izbaS.shadow.autoUpdate=false;scena.add(izbaS,izbaS.target);let izbaK='',izbaN=0,izbaF=1;
function swiatloIzby(dt){const id=ja.jask?null:wewn(),wn=id&&W.wnetrza.find(n=>n.id===id&&n.dach);malarz.izba(wn,wn?ja.wn:ja.jask?0:ja.wn*.98,1-Math.max(poraTeraz.noc,kl(poraTeraz.poz*.6)));if(!wn){izbaS.intensity=0;izbaK='';return}
  const m=wn.m.clone().invert(),la=X.lampy.find(q=>q.dom===id&&!q.mala),noc=la&&(la.pali?la.pali():poraTeraz.noc>.3||poraTeraz.poz>.5);let o=null;if(!noc){let naj=-9;if(wn.wy){/* w wieży świeci to okno, które jest najbliżej na wysokość; przejście jest płynne */const hy=ja.y+1.6-wn.y0;for(const q of wn.okna){const s=9-Math.abs(q[4]-hy);if(s>naj){naj=s;o=q}}}else for(const q of wn.okna){if(q.zam)continue;const v=V(-q[2],0,-q[3]).transformDirection(m),s=v.dot(slonceU.value);if(s>naj){naj=s;o=q}}}
  /* wszystkie okiennice zamknięte: w dzień sączy się tylko trochę światła przez szpary */const szpary=!noc&&!o;if(szpary)o=wn.okna[0]||[0,0,0,-1];
  const k=id+(noc?'L':o.join());if(wn.wy&&izbaK&&k!==izbaK&&izbaF>.03){izbaF=Math.max(0,izbaF-dt*2.2)}else{if(k===izbaK)izbaF=Math.min(1,izbaF+dt*2.2);if(!wn.wy)izbaF=1}
  if(k!==izbaK&&(!wn.wy||!izbaK||izbaF<=.03)){izbaK=k;izbaN=0;if(noc){izbaS.position.set(la.x,la.y+.1,la.z);izbaS.target.position.copy(V(.01,0,.2).applyMatrix4(m))}else{izbaS.position.copy(V(o[0]+o[2]*.22,(o[4]??2.15)+(wn.yo||0),o[1]+o[3]*.22).applyMatrix4(m));izbaS.target.position.copy(V(o[0]*.35+o[2]*2.2,.35+Math.max(0,(o[4]||0)-2.6)+(wn.yo||0),o[1]*.35+o[3]*2.2).applyMatrix4(m))}izbaS.target.updateMatrixWorld()}
  if(noc){izbaS.color.set(0xffd0a0);izbaS.intensity=(wn.lampa||16)*ja.wn}else{izbaS.color.copy(poraTeraz.hor).lerp(_bialy,.80);izbaS.intensity=mix(40,5,poraTeraz.noc)*ja.wn*(wn.sila||1)*(szpary?.22:1)*izbaF}if(izbaN--<=0){izbaN=dotyk?12:5;izbaS.shadow.needsUpdate=true}}
const _bialy=new THREE.Color(1,1,1);
function swiatlo(t,dt){
  const h=S.h;X.niebiosa(h,S.dz);let i=0;while(i<PG.length-2&&PG[i+1][0]<=h)i++;const u=PG[i][1]===PG[i+1][1]?0:gl(PG[i][0],PG[i+1][0],h),k=PG[i][1]+PG[i+1][1]+(PG[i][1]===PG[i+1][1]?Math.floor(h):u.toFixed(2)),jk=k+ja.jask;
  if(jk!==poraK&&(t-poOd>500||!poraK||ja.jask!==ja.jaskByl)){poOd=t;poraK=jk;ja.jaskByl=ja.jask;poraTeraz=X.mieszaj(X.PORY[PG[i][1]],X.PORY[PG[i+1][1]],u);X.ustawPore(poraTeraz);if(!envOd||t-envOd>3500||u===0||u===1){envOd=t;X.otoczenie()}if(ja.jask){scena.fog.color.set(0x000000);X.slonce.intensity=0}}
  if(!ja.jask)X.slonce.intensity=poraTeraz.mo*X.ciala.przy;
  if(ja.jask){X.niebo.visible=false;scena.environmentIntensity=.8;X.koniec.uniforms.uEks.value=1;X.koniec.uniforms.uProm.value=0}else{X.niebo.visible=true;const wn=wewn();ja.wn=mix(ja.wn||0,wn?1:0,1-Math.exp(-dt*4));const gd=!wn&&gram&&wJaskini(ja.x,ja.z,ja.y)?mrokJaskini(ja.x,ja.z):0;ja.gr=mix(ja.gr||0,gd,1-Math.exp(-dt*2.2));const pw=ja.piw=mix(ja.piw||0,wn==='sotano'?1:0,1-Math.exp(-dt*3)),pj=zapasy.Z.wl||0;scena.environmentIntensity=poraTeraz.env*mix(1,mix(.66,.62,poraTeraz.noc),ja.wn)*mix(1,.62,ja.gr)*mix(1,mix(1.15,1.25,pj),pw);X.koniec.uniforms.uEks.value=poraTeraz.eks*mix(1,mix(1.22,.84,poraTeraz.noc),ja.wn)*mix(1,2.1,ja.gr)}
  swiatloIzby(dt);
  // sześć świateł wędruje do lamp najbliżej osoby grającej
  const p=kam.position,noc=poraTeraz.noc>.3||poraTeraz.poz>.5;if(ja.jask){swL.forEach((l,j)=>{l.intensity=j?0:150;l.distance=j?1:30;if(!j){l.color.set(0xffb870);l.position.set(ja.x,4.2,ja.z+1.4)}})}else{const wn=wewn(),l=[];for(const o of W.ognie)if(o.id===wn)l.push([o.p,6.5+Math.sin(czas.value*11)*.9+Math.sin(czas.value*17)*.6,0xff7a30,8]);for(const q of X.lampy)if(q.stale||(q.wsr?q.dom===wn&&q.pali():q.dom?q.dom===wn||noc&&!wn:noc))l.push(q.moc?[q,q.moc*mix(1,.07,poraTeraz.noc),q.kolor,q.zas]:[q,q.moc0||(q.dom===wn&&q.dom?3.2:15),0xffb060,15]);l.sort((a,b)=>a[0].distanceTo(p)-b[0].distanceTo(p));swL.forEach((s,j)=>{const q=l[j];if(q&&q[0].distanceTo(p)<46){s.position.copy(q[0]);s.intensity=q[1];s.color.set(q[2]);s.distance=q[3]}else s.intensity=0})}
  if(gram&&!gosc())faro.host();faro.tyk(dt,czas.value,poraTeraz.noc>.35,W.BLASK.rotation.y);historie.latarnia(dt,czas.value,poraTeraz.noc*faro.pali());mat.szyba.emissiveIntensity=poraTeraz.poz*1.1*(gram?historie.okna(h):1);goscina.swiatla(dt,poraTeraz.poz,gram,historie.czwarta(h)*poraTeraz.poz*1.1);
  if(W.ZEGAR.godz){const [a,b]=historie.zegar(h);W.ZEGAR.godz.rotation.z=-a/12*6.283;W.ZEGAR.min.rotation.z=-b*6.283}
}

/* ---------- obraz ---------- */
let sklad,rozd=window.ROZD||Math.min(devicePixelRatio||1,dotyk?1.3:1.6),trawaG,ptaki,oferOd=0,pozOd=0;
function rozmiar(){const a=innerWidth,b=innerHeight;kam.aspect=a/b;kam.updateProjectionMatrix();rend.setPixelRatio(rozd);rend.setSize(a,b,false);if(sklad){sklad.setPixelRatio(rozd);sklad.setSize(a,b)}malarz.rozmiar(Math.round(a*rozd),Math.round(b*rozd));X.koniec.uniforms.uPx.value.set(1/a/rozd,1/b/rozd);if(X.stanKr.kr)X.stanKr.kr.uP.value=b*rozd}
const twL=[];function twarze(f){ // najbliższe twarze na ekranie, żeby pędzel ich nie zamazał
  twL.length=0;const w=innerWidth*rozd,h=innerHeight*rozd;if(gram)for(const z of [npc,osoby])for(const i in z){const q=z[i];if(!q.jest)continue;_v.set(q.x,q.y+q.h*.78,q.z);const d=_v.distanceTo(kam.position);if(q.b.futro)q.b.futro.visible=d<13&&rozd>.45;if(d>22||d<.3)continue;_v.project(kam);if(_v.z<1&&Math.abs(_v.x)<1.3&&Math.abs(_v.y)<1.3)twL.push([d,(_v.x*.5+.5)*w,(_v.y*.5+.5)*h,q.h*.36/d*f])}
  twL.sort((a,b)=>a[0]-b[0]);malarz.U.uTw.value.forEach((v,i)=>{const t=twL[i];t?v.set(t[1],t[2],t[3],1-gl(14,22,t[0])):v.set(0,0,0,0)})}
/* pociągnięcia pędzla trzymają się tego, co widzi kamera, także w filmie, w którym mysz jej nie prowadzi */
let kotwK=0;
function rysuj(dt){const f=innerHeight*rozd/2/Math.tan(kam.fov*Math.PI/360);if(ja.jask)malarz.kotwica(ja.x*f/14,-ja.z*f/15.5);else{const d=kam.getWorldDirection(_v),k=Math.atan2(d.x,d.z);kotwK+=Math.atan2(Math.sin(k-kotwK),Math.cos(k-kotwK));malarz.kotwica(-kotwK*f,Math.asin(kl(d.y,-1,1))*f)}malarz.U.uNoc.value=poraTeraz.noc;malarz.U.uNieb.value=ja.jask?0:1;const list=film.list();malarz.U.uSk.value=malarz.pedzel*(list?.55:1);malarz.U.uPole.value=mix(malarz.U.uPole.value,list?.5:ja.ap?.78:ja.jask?.88:1,.2);twarze(f);malarz.maluj(sklad,dt,scenaKart)}
function odswiezMetke(){const my=!palec&&!otwarte()&&!ja.ap?wskaz():null,nad=my?celuj(my.x,my.y):null,kn=my&&!wSrodku()?nadKarta(my.x,my.y):null;karty.slip.nad=!!(kn&&!nad)||zlap.rec;oferta=nad||szukaj();if(!otwarte())lapa(nad||kn?'palec':'');const m=$('metka');m.hidden=!oferta||!!oferta.cicho;if(oferta){const w0=LUDZIE_NAZWY.has(oferta.es)||zna(oferta.es),k=(w0?oferta.es:'¿…?')+oferta.czyn;if(m.dataset.k!==k){m.dataset.k=k;m.replaceChildren(esB(w0?oferta.es:'¿…?'),el('small','',oferta.czyn))}}}
const LUDZIE_NAZWY=new Set([...Object.values(LUDZIE).map(l=>l.i),'la tía Rosa','construir','letrero','la salida','el letrero','el cofre','la caña de pescar']);
let ost=0,suma=0,ileK=0,start=0;
let podObrazem=0;
function klatka(t){
  requestAnimationFrame(klatka);if(START.kryje()&&podObrazem>2){ost=t;return}podObrazem++;const ms=t-ost,dt=Math.min(.05,Math.max(0,ms/1000));ost=t;czas.value+=spokojnie?dt*.4:dt;
  if(gram&&t-start>4000&&!document.hidden&&ms<1000){suma+=ms;if(++ileK>=45||suma>2500){const s=suma/ileK;suma=ileK=0;if(s>27&&!window.BEZ_TEMPA){if(rozd>.7){rozd=Math.max(.7,rozd*.82);rozmiar()}else if(trawaG.instanceCount>6000)trawaG.instanceCount=trawaG.instanceCount*.7|0;else malarz.U.uDrobne.value=0}}}
  tykniecie(t,dt);kursorTyk();ulozKarty(t,dt);rysuj(dt);
}
function tykniecie(t,dt){
  if(!gram&&film.jest()){film.tyk(t,dt);if(film.plaza())siatkowka.tyk(dt);else siatkowka.schowaj();swiatlo(t,dt);wspolne(t,dt);return}if(kreator.jest()){film.tlo(t,dt);if(!gram)siatkowka.tyk(dt);kreator.tyk(t,dt);swiatlo(t,dt);wspolne(t,dt);return}
  if(!gram){ja.k=2.2+Math.sin(t/9000)*.25;kam.position.set(-30,13,46);kam.lookAt(-30+Math.sin(ja.k)*10,12.2,46+Math.cos(ja.k)*10);swiatlo(t,dt);wspolne(t,dt);return}
  if(!gosc())zegar(dt);else{przewijaj(dt);S.h=(S.h+dt/GODZ)%24}brzegiem(dt);const pr=idz(dt);if(!$('mowa').hidden&&ja.patrzNa&&!ja.jask){const q=ja.patrzNa,a0=Math.atan2(q.x-ja.x,q.z-ja.z),p2=ja.patrzTez,a=p2?a0+kl(obrot(0,Math.atan2(p2.x-ja.x,p2.z-ja.z)-a0,1)*.5,innerWidth<innerHeight?-.12:-.34,innerWidth<innerHeight?.12:.34):a0,d=Math.hypot(q.x-ja.x,q.z-ja.z);ja.k=obrot(ja.k,a,1-Math.exp(-dt*6));ja.g=mix(ja.g,Math.atan2(q.y+q.h*.79-ja.y-ja.oczy,d)-Math.atan(kl(karty.odp.m.visible?karty.odp.m.scale.y/.7211:.2,.16,.6)*Math.tan(kam.fov*Math.PI/360)*.95),1-Math.exp(-dt*5))}if(ja.zerka){const q=ja.zerka.p,e=1-Math.exp(-dt*3.2);if(czas.value>ja.zerka.do)ja.zerka=null;else{ja.k=obrot(ja.k,Math.atan2(q.x-ja.x,q.z-ja.z),e);ja.g=mix(ja.g,Math.atan2(q.y-ja.y-ja.oczy,Math.hypot(q.x-ja.x,q.z-ja.z))+($('mowa').hidden?.05:-.12),e)}}kamera(pr,dt);sen.tyk(dt);alkowa.rzeczy(dt,obecni().length);litery.tyk(dt,t/1000);if(ja.stol){const r=ja.stol.kamera(kam,dt);ja.k=r.k;ja.g=r.g;if(!ja.stol.zyje())ja.stol=null}swiatlo(t,dt);wspolne(t,dt);
  statki.tyk(dt,czas.value,gram);cierre.tyk(dt);casa.drzwi(dt);galeria.tyk(dt);Pytania.widza(dt);uszy.tyk(dt);if(!window.BEZ_SPACERU)zycie.rozsun(dt);for(const id in npc){const q=npc[id];q.mowi=Math.max(0,q.mowi-dt);const o=Math.hypot(q.x-ja.x,q.z-ja.z);q.jest=o<130&&!ja.jask;if(statki.wiezie(id,q,dt,t/1000)){zerkanie(id,q,o,dt);continue}const go=id==='rosa'?casa.tyk(q,dt)||alkowa.tyk(q,dt):id==='ladron'&&wygodka.tyk(q,dt)||goscina.tyk(id,q,dt);if(go){if(!go.lezy){rusz(q,q.jest?go.v:0,t/1000,dt);go.po?.();if(!go.po)zerkanie(id,q,o,dt)}continue}if(q.cel){const v=podejdz(q,dt);rusz(q,q.jest?v:0,t/1000);zerkanie(id,q,o,dt);continue}if(id==='mar'&&S.kor?.f){zycie.stop(q);const w=korba.postac(q,S.kor.f,dt);q.krok+=w*dt*3.4;q.ide=w;rusz(q,w,t/1000,dt);korba.dlonie(q);q.mpr=null;continue}let v=0;if(q.pasie)q.k=q.k0+Math.sin(t/7000+q.f)*.5;else if(!q.siad&&!window.BEZ_SPACERU)v=zycie.tyk(id,q,dt);else if(!(q.stol&&rosaPrzy(q)))q.k=obrot(q.k,o<6?Math.atan2(ja.x-q.x,ja.z-q.z):W.DRZWI[id]?.k??q.k0,1-Math.exp(-dt*3));rusz(q,v,t/1000,dt);zerkanie(id,q,o,dt)}for(const id in npc){ladunek.lapy(id,npc[id]);if(LUDZIE[id]){corro.lapy(id,npc[id],t/1000,dt);charla.lapy(id,npc[id],t/1000,dt)}wolanie.lapy(id,npc[id])}corro.tyk(dt);charla.tyk(dt);wolanie.tyk(dt);rodzina.tyk(dt);zycie.zaczepki(dt);goscina.tykG(dt,gosc());questy.tyk(dt);zdania.tyk(dt);tablon.tyk(dt);talia.tyk(dt);
  if(ja.siedzi&&npc.rosa&&P.intro<2)npc.rosa.jest=true;
  for(const i in osoby){const q=osoby[i],e=1-Math.exp(-dt*9),px=q.x,pz=q.z;q.x=mix(q.x,q.cx,e);q.z=mix(q.z,q.cz,e);q.y=mix(q.y,q.cy||0,e);q.k=obrot(q.k,q.ck||0,e);const v=Math.hypot(q.x-px,q.z-pz)/Math.max(dt,.001);q.krok+=v*dt*2.1;q.jest=q.wj===ja.jask;if(S.kor?.[i]&&!q.lezy){const w=korba.postac(q,S.kor[i],dt);q.krok+=w*dt*3.4;rusz(q,w,t/1000);korba.dlonie(q)}else if(q.woz){const w=wozy.postac(i,q);rusz(q,Math.min(1,v/2.2),t/1000);wozy.lapy(q)}else if(q.dr!=null){const v=drabiny.postac(q,q.dr,dt);rusz(q,v,t/1000);drabiny.lapy(q,q.dr)}else if(!sen.postac(q,dt))rusz(q,Math.min(1,v/2.5),t/1000);ladunek.lapy(+i,q);brazos.lapy(+i,q);drwa.lapy(+i,q);studnia.lapy(+i,q);talia.lapy(+i,q);_v.set(q.x,q.y+q.h+.16,q.z);const d=_v.distanceTo(kam.position);_v.project(kam);const wid=q.jest&&_v.z<1&&d<14&&(_v.x*_v.x<.05&&!otwarte()||q.siad&&!!ja.stol)&&!ja.ap;q.et.hidden=!wid;if(wid){q.et.style.left=(_v.x*.5+.5)*innerWidth+'px';q.et.style.top=(.5-_v.y*.5)*innerHeight+'px'}}
  if(mojB){Object.assign(mojB,{x:ja.x,z:ja.z,y:ja.sk||0,k:ja.k,krok:ja.krok,jest:ja.jask});mojB.mowi=Math.max(0,mojB.mowi-dt);rusz(mojB,Math.min(1,pr/2.5),t/1000)}
  for(const d of W.DRZEWA){if(d.drzy>0){d.drzy-=dt*3;d.g.rotation.z=Math.sin(d.drzy*22)*.02*d.drzy}}drwa.tyk(dt);studnia.tyk(dt);
  izby.tykDrzwi(dt,ja.x,ja.z,wewn());campanario.tyk(dt,wewn());wygodka.drzwi(dt);tykWedki(dt);if(widmo){const g=widmoGdzie();widmo.visible=!!g;if(g){widmo.position.set(g.x,g.y,g.z);widmo.rotation.y=g.k}}
  rece.tyk(dt,ja.krok*2,Math.min(1,pr/3),!ja.jask&&!ja.ap&&!ja.mebel&&!otwarte()&&ja.narz!=='mano'&&ja.narz!=='camara'&&!ladunek.mam()&&!brazos.mam(),t/1000);
  zarysTyk();rekami(dt);
  if(ja.praca){if(!ja.praca.dalej()||klaw.size||Math.hypot(dr.x,dr.y)>.15||otwarte())ja.praca=null;else if(!(ja.zajete>czas.value))ja.praca.f()}
  if(ja.zwrot){const q=ja.zwrot;ja.k=obrot(ja.k,Math.atan2(q.x-ja.x,q.z-ja.z),1-Math.exp(-dt*8));if((q.t-=dt)<0||palec)ja.zwrot=null}
  if(ja.narz!=='mano'&&!ja.ap&&!ja.jask&&!ja.praca&&!(wedka&&wedka.jest)&&czas.value>(ja.odloz||0))wybierz('mano',true);
  if(P.intro===1&&!ja.ap&&!otwarte()&&czas.value>podpAp){podpAp=czas.value+24;kartka(`${WEZ()} y elige la cámara. Mira la mesa y haz una foto.`,null,12000,1)}
  if(t-oferOd>90){oferOd=t;odswiezMetke()}
  if(ja.ap)$('zblizenie').textContent=(1+ja.zoom*2.4).toFixed(1).replace('.',',')+'×'
  if(Siec.rola()&&t-pozOd>110){pozOd=t;ja.stol&&litery.przyStole()?Siec.wyslij({t:'poz',x:+ja.stolP.x.toFixed(2),z:+ja.stolP.z.toFixed(2),y:+ja.stolP.y.toFixed(2),k:+ja.stolP.k.toFixed(2),j:0,ap:0,s:1}):Siec.wyslij({t:'poz',x:+ja.x.toFixed(2),z:+ja.z.toFixed(2),y:+(ja.siedzi?ja.y+.28:ja.y+(ja.sk||0)).toFixed(2),k:+ja.k.toFixed(2),j:ja.jask?1:0,ap:ja.ap?1:0,...wozy.paczka(),...drabiny.pole(),...corro.pole(),...(ja.lezy&&!ja.lezy.wst?{l:ja.lezy.l}:{})})}
}
let windaRaz=0,skrzypOd=0;const _u1=V(),_u2=V();const cieP=V(),cieB=V(),cieG=V();
/* obie łapy na drążku albo na dyszlach, widziane własnymi oczami */
function rekami(dt){let p=null,k=ja.k;const kz=handel.kosz.uloz(dt),br=brazos.dlonie();if(br){p=br.p;k=br.k}else if(talia.jest()){const c=talia.dlonie(dt);p=c.p;k=c.k}else if(!ja.ap&&!otwarte())if(ja.drab){const c=drabiny.dlonie();if(c){p=c.p;k=c.k}}else if(zapasy.mycie()){const c=zapasy.dlonie();p=c.p;k=c.k}else if(ladunek.mam())p=ladunek.dlonie();else if(kz)p=kz;else if(p=drwa.dlonie()||studnia.dlonie());else if(ja.woz){p=wozy.dlonie();k=wozy.widok(ja.woz.i)?.k??k}else if(ja.korba){const c=korba.drazek();if(c){p=[_u1.set(...c.l),_u2.set(...c.p)];k=c.k}}if(ja.lina){const c=wolanie.chwyt();if(c)[p,k]=c}rece.trzymaj(p,k,dt)}
function wspolne(t,dt){
  if(!ja.jask){const l=[];if(gram&&naMoscie(ja.x,ja.z)&&!(ja.sk>0))l.push({x:ja.x,z:ja.z,krok:ja.krok,v:Math.hypot(ja.vx,ja.vz)});for(const g of [npc,osoby])for(const i in g){const q=g[i];if(q.jest&&naMoscie(q.x,q.z))l.push({x:q.x,z:q.z,krok:q.krok,v:2.2})}tykMostu(dt,l,wiatr.moc);if(Math.hypot(ja.x-151,ja.z+66)<110){const m=[];if(gram&&naMostku(ja.x,ja.z)&&!(ja.sk>0))m.push({x:ja.x,z:ja.z,krok:ja.krok,v:Math.hypot(ja.vx,ja.vz)});for(const g of [npc,osoby])for(const i in g){const q=g[i];if(q.jest&&naMostku(q.x,q.z))m.push({x:q.x,z:q.z,krok:q.krok,v:q.tr||g===osoby?1.7:0})}tykMostku(dt,m,wiatr.moc)}}
  {if(!windaRaz){windaRaz=1;korba.ustaw()}const v=korba.tyk(dt);wozy.tyk(dt);if(gram){ladunek.tyk(dt);posylki.tyk(dt);if(!gosc()){ladunek.host(dt);posylki.host(dt);statki.host(dt);drwa.host(dt)}}if(v>.02&&!ja.jask&&gram&&czas.value>skrzypOd){const d=Math.hypot(ja.x-winda.podl.x,ja.y-winda.y,ja.z-winda.podl.z);skrzypOd=czas.value+.30+Math.random()*.5;if(d<26)DZ.skrzyp(X.gl(26,2,d)*Math.min(1,.4+v))}}
  if(gram)brazos.tyk(dt);if(gram&&!ja.jask){nidos.tyk(dt,S.h,S.dz);insectos.tyk(dt,S.h,S.dz);gatos.tyk(dt,S.h,S.dz)}if(gram)tykJezy(dt,{h:S.h,dz:S.dz,ludzie:uCzego(),mieszkancy:Object.values(npc).filter(q=>q.jest&&!q.siad&&Math.hypot(q.x-ja.x,q.z-ja.z)<40),czas:czas.value,widac:!ja.jask});
  if(!ja.jask&&gram)wieza.jelenie(tykJeleni(S.h,dt,uCzego(),czas.value));tykOdpryskow(dt);if(!ja.jask){const j=poraTeraz?mix(1,.16,poraTeraz.noc):1,w=rend.domElement.height*.9;tykNurtu(czas.value);tykKrasu(czas.value,j,w);tykGoteo(kam,j,gram&&!document.hidden&&wJaskini(ja.x,ja.z,ja.y));tykKaskady(j,w)}
  tykWiatru(czas.value,dt,{wn:!!wewn(),jask:ja.jask||gram&&wJaskini(ja.x,ja.z,ja.y),film:!gram,noc:poraTeraz?.noc||0});
  robaczki.tyk(dt,czas.value,S.dz,(poraTeraz?.noc||0)>.5);kury.tyk(dt,czas.value,poraTeraz?.noc||0,!gram);zapasy.tyk(dt,gosc()||!gram,poraTeraz?.noc||0);rodowod.tyk(dt,gram);historie.tyk(dt,czas.value,{wn:wewn(),film:!gram});tykPisma(dt);ptaki.tyk(dt,{h:gram?S.h:10,dz:S.dz,cicho:document.hidden||!gram||ja.jask||!!wewn()||historie.cisza()});molino.tyk(dt,czas.value,S.h>19||S.h<7);if(gram&&!gosc()){molino.host(dt);handel.host(charla)}handel.tyk();setas.tyk(dt);cementerio.tyk(dt);if(gram)conchas.tyk(dt);drzewka.tyk(dt);skok.tyk(dt,kam);for(const g of W.lodzie){g.position.y=X.MORZE+Math.sin(czas.value*.8+g.userData.f)*.10;g.rotation.z=Math.sin(czas.value*.6+g.userData.f)*.045}X.niebo.position.copy(kam.position);X.srodekU.value.set(kam.position.x,kam.position.z);
  const z=ja.wn>.5?16:34,kr=z*2/X.sm,prz=ja.wn>.5?0:19,c=X.slonce.shadow.camera,y=gram?ja.y:6;/* mapa cienia przesuwa się o całe piksele liczone od strony słońca, więc cienie na ścianach nie drżą w marszu */{const d=slonceU.value,p=cieP.set(kam.position.x+Math.sin(kotwK)*prz,y,kam.position.z+Math.cos(kotwK)*prz),b=cieB.set(0,1,0).cross(d).normalize(),g=cieG.copy(d).cross(b),u=p.dot(b),v=p.dot(g);p.addScaledVector(b,Math.round(u/kr)*kr-u).addScaledVector(g,Math.round(v/kr)*kr-v);X.slonce.target.position.copy(p);X.slonce.position.copy(p).addScaledVector(d,130)}if(c.right!==z){c.left=c.bottom=-z;c.right=c.top=z;c.near=10;c.far=260;c.updateProjectionMatrix()}X.slonce.castShadow=!ja.jask;
  const p=_v.copy(kam.position).addScaledVector(slonceU.value,1000).project(kam),q=slonceU.value.dot(kam.getWorldDirection(V()));X.koniec.uniforms.uSl.value.set(p.x*.5+.5,p.y*.5+.5,ja.jask||ja.wn>.5?0:gl(.15,.6,q));
}

/* ---------- start ---------- */
const mojWyg=()=>({mr:P.marco?1:0,kto:P.kto,imie:P.imie||'Visita',zw:P.zw,w:P.wyg||{}});
function ogloszWyg(){if(gosc())zrob('wyg',mojWyg());else{S.osoby[0]=mojWyg();if(Siec.rola())rozglos()}}
const inneOsoby=()=>obecni().filter(i=>i!==nr&&S.osoby[i]).map(i=>S.osoby[i]);
/* kreator stoi na pomoście; przy grze we dwoje widać obok drugą osobę */
const kreator=stworzKreator({P,kam,el,$,figura,usunFigure,rusz,wzrok,inni:inneOsoby,miejsce:{x:73,z:-79.5,y:X.MORZE+1.15,k:Math.PI-.22},zmiana(){zapisz();lapa('');ogloszWyg()},gotowe(){zapisz();$('imie').value=P.imie;if(gram){rece.precz();const co=rece.co();rece=stworzRece(kam,futro(),P.wyg);rece.wez(co);if(mojB){usunFigure(mojB);mojB=null}pokazUi();rozmiar();return zlapMysz()}if(P.intro===0&&!window.BEZ_FILMU)film.powitanie([mojWyg(),...inneOsoby()],wejdzDoGry);else{film.sprzatnij();wejdzDoGry()}}});
/* lustro w domu cioci: ten sam kreator, już w trakcie gry */
function doLustra(){const [x,z]=wCioci(-2.7,2.25);klaw.clear();ja.idzie=null;rece.gr.visible=false;kreator.otworz({x,z,y:W.CIOCIA.y+.22,k:W.CIOCIA.ry+Math.PI,dom:1});pokazUi()}
const film=stworzFilm({kam,scena,el,$,figura,usunFigure,rusz,wzrok,npc,Lektor,esT,imie:id=>LUDZIE[id].i,wCioci,karty,ogladane:()=>!$('slowo').hidden});
const chowajList=()=>{$('list').style.opacity=0;setTimeout(()=>{if(kreator.jest()||gram||film.jest())$('list').hidden=true},600)};
function doKreatora(){Lektor.obudz();chowajList();START.rozplyn();kreator.otworz();kodWKreatorze()}
/* pierwszy raz: tytuł się rozpływa, rusza czołówka, a jej ostatni kadr staje się tworzeniem postaci */
function odPoczatku(){if(window.BEZ_FILMU)return doKreatora();Lektor.obudz();chowajList();film.start({ja:mojWyg(),inni:inneOsoby(),razem:!!Siec.rola(),kadr:kreator.kadr,zanim:START.rozplyn()},q=>{kreator.otworz(null,{figura:q});kodWKreatorze()})}
function kodWKreatorze(){const k=$('kreator').querySelector('header');if(k&&Siec.rola()==='host'&&!k.querySelector('.litery')){const d=el('div','kodK');d.append(el('p','maly','Druga osoba otwiera ten link na swoim urządzeniu:'),kodPole());k.append(d)}}
const siatkowka=stworzSiatkowke({npc,rusz,wzrok,puk(p,ziemia){const o=Math.hypot(p.x-kam.position.x,p.z-kam.position.z);if(o<30)ton([ziemia?95:168],.06,.045*(1-o/36),'sine')}});
function wejdzDoGry(){siatkowka.schowaj();Lektor.obudz();delete P.bezGlosu;Sluch.przygotuj();Zywy.przygotuj();START.rozplyn();P.imie||='Visita';
  gram=true;if(document.activeElement)document.activeElement.blur();start=performance.now();P.zw=GRACZE.includes(P.zw)?P.zw:'C';rece=stworzRece(kam,futro(),P.wyg);lapa('');if(P.intro<2){ja.siedzi=true;const w0=wCioci(...SIEDZ[nr%4]),c=wCioci(.3,-.6);ja.k=Math.atan2(c[0]-w0[0],c[1]-w0[1]);ja.g=-.16}else if(P.poz&&P.poz.every(isFinite)){[ja.x,ja.z,ja.k]=P.poz}else [ja.x,ja.z]=wCioci(.2,2.4);
  ja.y=ja.siedzi?W.CIOCIA.y+.22:W.grunt(ja.x,ja.z);if(!gosc()){questy.scal();S.leza={};S.sen=null}rosaTu();if(!window.BEZ_SPACERU)zycie.ustaw();rodzina.start();goscina.ustaw();alkowa.ustaw();casa.ustaw();ksiazki.ustaw();historie.buduj();zdania.ustaw();tablon.ustaw();talia.ustaw();korba.ustaw();wozy.ustaw();ladunek.ustaw();brazos.ustaw();statki.ustaw();drwa.ustaw();wybierz('mano',true);if(!gosc()){ogloszWyg();rozglos()}else{ogloszWyg();zastosuj()}zapisz();$('list').style.opacity=0;setTimeout(()=>$('list').hidden=true,800);pokazUi();rozmiar();
  wizytowki();if(P.intro===0)setTimeout(()=>{if(gram&&P.intro===0&&!otwarte())obiad()},1800);else if(P.intro===1)podpAp=czas.value+1;
}
const dane=()=>{P.imie=$('imie').value.trim()||P.imie||'';zapisz()};
/* solo: bez pokoju w sieci; razem: pokój z kodem, a do gry można wejść od razu i poczekać już w środku */
const ruszaj=()=>{dane();if(P.intro>0||window.BEZ_FILMU&&P.wyg)wejdzDoGry();else odPoczatku()};
/* menu: nowa gra albo kontynuuj, potem jednoosobowa albo wieloosobowa; na raz widać jedno. Imię wpisuje się w kreatorze postaci */
const KROKI=['kMenu','kNowa','kIlu','kKto','mamKod','kKod'];
function krok(id){for(const k of KROKI)$(k).hidden=k!==id;$('stan').textContent='';$('dalejGra').hidden=!P.intro&&!P.wyg;$('postacB').hidden=!P.intro;const p=$(id).querySelector('input');if(p&&!dotyk)setTimeout(()=>p.focus({preventScroll:true}),60)}
const doMenu=()=>krok($('kod').value?'mamKod':swieza?'kIlu':'kMenu');
$('nowaGra').onclick=()=>{window.Glosnia?.ctx();krok($('dalejGra').hidden?'kIlu':'kNowa')};$('dalejGra').onclick=()=>{window.Glosnia?.ctx();krok('kIlu')};
$('odNowa').onclick=()=>{try{sessionStorage.setItem('villa-nowa','1')}catch{}location.reload()};
$('jade').onclick=$('dalejK').onclick=()=>{ruszaj();if(gram)zlapMysz()};$('postacB').onclick=()=>{dane();doKreatora()};
$('zKims').onclick=()=>krok('kKto');$('mamK').onclick=()=>krok('mamKod');for(const b of document.querySelectorAll('.wroc'))b.onclick=()=>{if(!$('mamKod').hidden){$('kod').value='';krok('kKto')}else krok($('kKto').hidden?'kMenu':'kIlu')};
$('zapros').onclick=()=>{dane();zaprosPokoj();$('kodTu').replaceChildren(kodPole(1));krok('kKod')};
$('mamKod').onsubmit=e=>{e.preventDefault();const k=$('kod').value.trim().toUpperCase();if(!/^[A-Z2-9]{4}$/.test(k)){$('stan').textContent='Kod ma cztery znaki.';return}dane();$('stan').textContent='Łączę…';Siec.start('gosc',k)};
/* do: jak daleko ma dojść zamalowywanie w trakcie etapu, ms: ile etap zwykle trwa */
const CZASY=window.CZASY=[];const etap=async(t,cel,ms,f)=>{START.do(cel,ms,t);await START.klatka();const o=performance.now(),w=await f();CZASY.push([t,Math.round(performance.now()-o)]);return w};
$('imie').value=P.imie;if(/^#[A-Za-z2-9]{4}$/.test(location.hash))$('kod').value=location.hash.slice(1).toUpperCase();
scena.fog=new THREE.FogExp2(0xffffff,.0005);scena.add(X.slonce,X.slonce.target,kam);for(let i=0;i<(dotyk?3:6);i++){const l=new THREE.PointLight(0xffb060,0,15,1.7);scena.add(l);swL.push(l)}
await etap('Mieszam tynk i układam bruk…',.27,2200,()=>{for(const k in X.TK)X.te[k]=X.TK[k]();X.materialy()});
await etap('Rzeźbię kanion i wybrzeże…',.34,500,()=>{W.policzTeren()});
await etap('Buduję wieś, latarnię i most…',.52,1800,()=>{boisko();W.zbuduj();stoly.push(stolik(X,W,5.8,-2.4,.35,0),stolik(X,W,-6.4,-1.8,-.5,1))});
await etap('Rozwijam łąki i morze…',.62,900,()=>W.krajobraz());
await etap('Sieję trawę…',.70,900,()=>{trawaG=X.trawa(dotyk?9000:26000);W.motyle();ptaki=stworzPtaki({ja,npc,ludzie:uCzego,kam});X.stanKr.kr=X.krople()});
await etap('Zapraszam mieszkańców…',.88,1800,mieszkancy);
sklad=new EffectComposer(rend,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:dotyk?2:4}));for(const c of [sklad.renderTarget1,sklad.renderTarget2]){c.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType)}sklad.addPass(new RenderPass(scena,kam));sklad.addPass(new UnrealBloomPass(new THREE.Vector2(256,256),.20,.6,1.15));sklad.addPass(X.koniec);
addEventListener('resize',rozmiar);rozmiar();for(let n=0;n<MAKS;n++)if(!S.domy[n])S.domy[n]={etap:0,meble:[]};zastosuj();if(!window.RECZNIE)requestAnimationFrame(t=>{ost=t;klatka(t)});
let rt=1000;window.VILLA={brazos,jezeN:noszJeze(poznaj),jeze:{stan:stanJezy,trasy:trasyJezy},casa,skok,drzewka,posylki,corro,charla,handel,setas,conchas,cementerio,nidos,insectos,gatos,zdanko,uszy,wolanie,krzycz,campanario,wygodka,__f:()=>Sluch.ktoSlucha(),galeria,ptaki:()=>ptaki,Slownik,blysk:()=>swiec.b,talia,foty,Zywy,ladunek,statki,drwa,studnia,alkowa,dymki,rodowod,rodzina,Mlyn,robaczki,kury,molino,figura,rusz,zapasy,goscina,izby,Okiennice,RYCINY,mow,zamknij,WIEZA,jelenie,drabiny,wieza,ksiega,historie,malarz,probaWiatru,wiatr,siatkowka,zapytaj,tablon,poznaj,zdania,sen,ksiazki,tknij,kreator,film,Pytania,Rozum,Sluch,inaczej,swobodnie,questy,kolo,otworzKolo,slownik:Slownik,Lektor,ocenOdp,wybrane,zycie:()=>zycie,rosaTu,miejsceKoszt:()=>miejsceKoszt,lit,litery,idz,zlap,zlapana,wyjdzieStad,poraSnu,krok(n=1,dt=.05){for(let i=0;i<n;i++){rt+=dt*1000;czas.value+=dt;tykniecie(rt,dt);kursorTyk();ulozKarty(rt,dt)}},rysuj:()=>rysuj(.016),karty,ja,P,X,W,J,npc,osoby,Siec,Glos,zrob,akcja,aparat,zdjecie,schowajZdj,wKadrze,kam,zagadaj,notes,wybierz,zamknij,wewn,tykniecie,rozmiar,targ:handel.targ,katalog:handel.katalog,buduj,szukaj,wykonaj,HASLA,S:()=>S,nr:()=>nr,gram:()=>gram,korba,wozy,winda,oferta:()=>oferta,mapaJ:()=>mapaJ,klik,celuj,droga,scenaKart,wedka:()=>wedka,domy,meb,info:()=>({...rend.info.render,rozd})};
/* pierwsze klatki gry powstają jeszcze za obrazem, potem domalowany obraz, tytuł i dopiero zaproszenie */
{const L=$('list'),pokaz=()=>{if(!gram&&!film.jest()&&!kreator.jest()&&START.jest()){if(window.PROBA)return window.PROBA();L.hidden=false;doMenu()}};if(window.RECZNIE){START.precz();$('postep').textContent='';L.hidden=false;doMenu()}else{START.do(.96,2600,'Zapalam latarnie…');for(let i=0;i<40&&podObrazem<3;i++)await START.klatka();await START.pelny();await START.tytul('Villaluna');await START.tytulZnika();pokaz()}}
