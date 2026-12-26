/* Lektor: mieszkańcy mówią na głos po hiszpańsku, każda postać własnym nagranym głosem, a książki, opisy i słówka czyta
   narrator. Napis na dole podświetla słowo w chwili, gdy ono pada. Czego nie da się nagrać wcześniej (np. odpowiedzi
   modelu z przeglądarki), to czyta zapasowo głos urządzenia. Nagrania: glosy/<postać>/<klucz>.mp3, spis w glosy/spis.json. */
import {wymowa} from './imiona.js';
const SS=window.speechSynthesis;
/* z kwestii zostaje to, co słychać: bez cudzysłowów, kropek środkowych i podwójnych odstępów */
export const czysto=t=>t.replace(/[«»„”"·]/g,' ').replace(/\s+([.,!?…:;])/g,'$1').replace(/\s+/g,' ').trim();
/* klucz nagrania nie zależy od wielkości liter ani od końcowej kropki */
export const klucz=t=>{const z=czysto(t).toLowerCase().replace(/[.,:;]+$/,'');let a=2166136261,b=5381;for(let i=0;i<z.length;i++){const c=z.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c}return(a>>>0).toString(36)+(b>>>0).toString(36)};
export const zdaniaZ=t=>[...t.matchAll(/[^.!?…]+[.!?…»”"]*\s*/g)].map(m=>[m[0],m.index]);
let SPIS=null;const NAGR=new URL('./glosy/',import.meta.url).href;
fetch(NAGR+'spis.json').then(r=>r.ok?r.json():null).then(j=>{SPIS=j}).catch(()=>{});
const OSOBA=kto=>SPIS?.[kto]?kto:'nikt';
/* spis: klucz → suma pliku albo [sumy kolejnych wariantów, …początki dalszych zdań w setnych sekundy dla każdego wariantu];
   częste okrzyki mają kilka nagrań i dwa razy pod rząd nie leci to samo */
const bylo=new Map(),wariant=(k,q,v)=>{if(typeof v==='number')return[`${k}/${q}.mp3?v=${v}`];const n=v.length;let i=0;if(n>1){const o=bylo.get(k+q);do i=Math.random()*n|0;while(i===o);bylo.set(k+q,i)}const w=v[i],[c,...g]=Array.isArray(w)?w:[w];return[`${k}/${q}${i?'_'+(i+1):''}.mp3?v=${c}`,g.map(x=>x/100)]};
/* kwestia → kolejne nagrania [adres, początek, koniec]; najpierw całość, potem zdania, na końcu najdłuższe znane kawałki */
function nagrania(t,kto){
  if(!SPIS)return null;const o=OSOBA(kto),ma=(z,k=o)=>{const q=klucz(z);const v=SPIS[k]?.[q];return v!==undefined?wariant(k,q,v):null};
  const c=ma(t);if(c)return[[c[0],0,t.length,c[1]]];const w=[];
  for(const [z,od] of zdaniaZ(t)){if(!/[\p{L}\d]/u.test(z))continue;const u=ma(z);if(u){w.push([u[0],od,od+z.length,u[1]]);continue}
    const sl=[...z.matchAll(/[^\s]+/g)].map(m=>[m.index,m.index+m[0].length]);let i=0;
    while(i<sl.length){let j=sl.length,a=null;for(;j>i;j--){const cz=z.slice(sl[i][0],sl[j-1][1]);a=ma(cz)||(o!=='nikt'&&/^[«¡¿]*«[^»]+»[.!?…,]*$/.test(cz)?ma(cz,'nikt'):null);if(a)break}if(!a&&/^[¡¿]*«/.test(z.slice(sl[i][0]))){/* cudzego zdania w cudzysłowie nikt nie nagrał: czyta je głos urządzenia albo zostaje sam napis */j=i+1;while(j<sl.length&&!/»/.test(z.slice(sl[j-1][0],sl[j-1][1])))j++;w.push([null,od+sl[i][0],od+sl[j-1][1]]);i=j;continue}if(!a)return null;w.push([a[0],od+sl[i][0],od+sl[j-1][1],a[1]]);i=j}}
  return w.length?w:null}
/* postać → [rodzaj głosu, wysokość, tempo] */
const GLOS={benito:['m',.80,.92],carmen:['f',1.02,.98],nico:['f',1.55,1.05],trini:['f',1.75,.98],rosa:['f',.86,.86],paco:['m',1.35,.98],maria:['f',1.0,.92],ines:['f',1.22,1.02],luis:['m',.95,.90],pedro:['m',.72,.90],mar:['f',.92,.96],duende:['m',1.75,1.02],luz:['f',.74,.82],ladron:['m',.86,1.0],kram:['f',1.45,1.06],ja:['f',1.08,.94],nikt:['f',1,.9]};
const ZEN=/m[oó]nica|marisol|elvira|helena|laura|paulina|conchita|luc[ií]a|lupe|isabela|sabina|dalia|ximena|abril|irene|triana|estrella|vera|google|female|mujer|soledad|ang[eé]lica|francisca|jimena/i,MES=/jorge|[aá]lvaro|pablo|diego|juan|enrique|carlos|ra[uú]l|dar[ií]o|elias|el[ií]as|arnau|sa[uú]l|tomas|male|hombre|eddy|rocko|reed|grandpa/i,LADNY=/natural|neural|premium|enhanced|mejorad|siri|google|online/i,BRZYDKI=/espeak|compact|eloquence|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i;
let glosy=null;const lista=()=>{if(glosy?.length)return glosy;const l=SS?SS.getVoices().filter(v=>/^es/i.test(v.lang)):[];const oc=v=>(/^es.ES/i.test(v.lang)?3:0)+(LADNY.test(v.name)?4:0)-(BRZYDKI.test(v.name)?5:0);return glosy=l.sort((a,b)=>oc(b)-oc(a))};
if(SS){SS.getVoices();SS.addEventListener?.('voiceschanged',()=>{glosy=null})}
/* kobieta nigdy nie mówi męskim głosem ani mężczyzna kobiecym: gdy urządzenie nie ma pasującego głosu, zostaje sam napis */
function glosDla(kto){const l=lista(),[r]=GLOS[kto]||GLOS.nikt,m=v=>MES.test(v.name)&&!/female/i.test(v.name),f=v=>ZEN.test(v.name)&&!/\bmale/i.test(v.name),sw=l.filter(r==='m'?m:f),z=sw.length?sw:l.filter(v=>r==='m'?!f(v):!m(v));if(!z.length)return null;const naj=z.filter(v=>!BRZYDKI.test(v.name)).slice(0,3),w=naj.length?naj:z,k=Object.keys(GLOS).filter(i=>GLOS[i][0]===r).indexOf(kto);return{v:w[Math.max(0,k)%w.length],swoj:!!sw.length}}

export function stworzLektora(P,Zywy=null,osoby=()=>[]){
  /* czego nie nagrano, a na zwykłym głosie urządzenia brzmiałoby obco, mówi głos na żywo; po jednym zdaniu, żeby zacząć od razu */
  const zywe=(t,kto,od=0)=>zdaniaZ(t).filter(q=>/[\p{L}\d]/u.test(q[0])).map(([z,o])=>[()=>Zywy.zdanie(czysto(z),kto),od+o,od+o+z.length]),jestZywy=()=>!!Zywy?.gotowy();
  let nr=0,trwa=false,po=[],zeg=0,krok=0,pom=null;const braki=new Map(),gra=new Audio();gra.preload='auto';gra.preservesPitch=true;
  /* imię osoby grającej na początku zdania (imiona.js): osobny dźwięk, a reszta zdania bez zmian. Zna się też imiona innych grających */
  const gotoweIm=new Map(),nagrIm=(z,kto)=>{const o=OSOBA(kto),q=klucz(z),v=SPIS?.[o]?.[q];return v===undefined?null:wariant(o,q,v)};
  const wolane=t=>{const m=/^¡([^!¡¿?.]{2,14})! /.exec(t);return m&&(m[1]===(P.imie||'').trim()||osoby().includes(m[1]))?m[1]:''};
  const czesci=(t,kto)=>{let N=nagrania(t,kto);if(jestZywy()&&(!N||N.some(q=>!q[0]))){/* zdanie z cudzysłowem w środku mówi się jednym tchem, więc całe na żywo */const c=N&&N.length>1?N.flatMap(q=>q[0]?[q]:zywe(t.slice(q[1],q[2]),kto,q[1])):zywe(t,kto);if(c.length)N=c}return N};
  function zImieniem(t,kto){const im=wolane(t);if(!im)return czesci(t,kto);const p=im.length+3,r=czesci(t.slice(p),kto);if(!r)return null;const z=`¡${im}!`,n=nagrIm(z,kto),zy=()=>Zywy.zdanie(z,kto,wymowa(im));zy.imie=1;
    return[...(n?[[n[0],0,p-1,n[1],1]]:jestZywy()?[[zy,0,p-1,undefined,1]]:[]),...r.map(([u,a,b,g])=>[u,a+p,b+p,g])]}
  /* czy ta postać powie teraz imię ładnym głosem; jeśli jeszcze nie, przygotowuje je na później. czekam: może się policzyć dopiero przy mówieniu */
  function imie(kto,czekam){if(!moze())return true;const i=(P.imie||'').trim(),z=`¡${i}!`;if(nagrIm(z,kto))return true;if(!jestZywy())return false;if(czekam)return true;const k=kto+z;if(!gotoweIm.has(k)){gotoweIm.set(k,0);Zywy.zdanie(z,kto,wymowa(i)).then(u=>u?gotoweIm.set(k,1):gotoweIm.delete(k))}return gotoweIm.get(k)===1}
  const syn=()=>!!SS&&lista().length>0,moze=()=>!P.bezLektora&&(!!SPIS||syn());
  const koniec=()=>{trwa=false;clearTimeout(zeg);clearInterval(krok);const l=po;po=[];for(const f of l)f()};
  function stop(){nr++;if(SS&&(SS.speaking||SS.pending))SS.cancel();gra.onended=gra.onerror=gra.onplaying=null;if(!gra.paused)gra.pause();clearTimeout(zeg);clearInterval(krok);pom=null;trwa=false;po=[]}
  /* które słowo pada: czas nagrania dzieli się według długości słów i przerw po znakach */
  function plan(t,od,ko,gr,dl){/* gdy wiadomo, w której sekundzie zaczyna się każde zdanie, słowa liczy się w obrębie zdania */
    if(gr?.length&&dl){const zz=zdaniaZ(t.slice(od,ko)).filter(q=>/[\p{L}\d]/u.test(q[0]));if(zz.length===gr.length+1){const g=[0,...gr,dl];return zz.flatMap(([z,o],i)=>plan(t,od+o,od+o+z.length).map(q=>[q[0],q[1],(g[i]+q[2]*(g[i+1]-g[i]))/dl]))}}
    const z=t.slice(od,ko),l=[...z.matchAll(/[\p{L}\d]+/gu)],w=[];let s=.6;l.forEach((m,i)=>{const e=m.index+m[0].length,p=z.slice(e,l[i+1]?.index??e);w.push([od+m.index,od+e,s]);s+=m[0].length+1.1+(/[.!?…]/.test(p)?7:/[,;:—]/.test(p)?3.6:0)});return w.map(q=>[q[0],q[1],q[2]/(s||1)])}
  /* o: slowo(początek, koniec) – co jest właśnie czytane; koniec(); glosno 0–1; wolniej */
  function mow(t,kto='nikt',o={}){
    stop();/* szyld z lukami i same kropki czyta się oczami */if(!moze()||/_/.test(t)||!/[\p{L}\d]/u.test(t)){o.koniec&&o.koniec();return false}
    const N=zImieniem(t,kto);if(!N){braki.set(kto+'|'+t,1);if(!syn()||!glosDla(kto)){o.koniec&&o.koniec();return false}}
    if(o.koniec)po.push(o.koniec);trwa=true;pom=()=>{const l=po;po=[];stop();o.slowo&&o.slowo(-1,-1);for(const f of l)f()};
    N?zNagran(N,t,kto,o):zUrzadzenia(t,kto,o);return true}
  function zNagran(N,t,kto,o){const n=nr;let i=0;for(const [u] of N.slice(1))if(typeof u==='string')fetch(NAGR+u).catch(()=>{});
    const dalej=()=>{if(n!==nr)return;clearTimeout(zeg);clearInterval(krok);if(i>=N.length){pom=null;o.slowo&&o.slowo(-1,-1);return koniec()}
      const [u,od,ko,gr,im]=N[i++];if(!u)return cytat(t.slice(od,ko),od,kto,o,n,dalej);let w=plan(t,od,ko),zGr=!gr?.length;let byl=false;const nast=()=>{if(byl||n!==nr)return;byl=true;dalej()};
      /* nagranie nie doszło: resztę mówi głos urządzenia */
      const zle=()=>{if(byl||n!==nr)return;byl=true;if(syn()&&glosDla(kto))zUrzadzenia(t,kto,o,od);else{i=N.length;dalej()}};
      const start=adres=>{gra.src=adres;/* samo imię wychodzi z modelu trochę głośniej niż nagrane zdania */gra.volume=Math.max(0,Math.min(1,(o.glosno??1)*(im?.78:1)));gra.playbackRate=gra.defaultPlaybackRate=o.wolniej?.76:1;gra.onended=nast;gra.onerror=zle;
      gra.onplaying=()=>{if(n!==nr)return;clearInterval(krok);let j=-1;krok=setInterval(()=>{if(n!==nr)return clearInterval(krok);const d=gra.duration;if(!d)return;if(!zGr){zGr=true;w=plan(t,od,ko,gr,d)}const f=gra.currentTime/d;let k=j;while(w[k+1]&&w[k+1][2]<=f)k++;if(k!==j){j=k;o.slowo&&o.slowo(w[k][0],w[k][1])}},40)};
      clearTimeout(zeg);zeg=setTimeout(zle,5000);gra.addEventListener('playing',()=>{if(n===nr)clearTimeout(zeg)},{once:true});gra.play().catch(zle)};
      if(typeof u==='string')start(NAGR+u);else{const s=N[i]?.[0];clearTimeout(zeg);zeg=setTimeout(zle,9000);u().then(a=>{if(byl||n!==nr)return;if(!a)return u.imie?nast():zle();start(a);if(typeof s==='function')s()})}};
    dalej()}
  /* zdanie w cudzysłowie: głos urządzenia, a gdy go nie ma, podświetlenie idzie po słowach w tempie mowy */
  function cytat(z,od,kto,o,n,dalej){const sl=[...z.matchAll(/[\p{L}\d]+/gu)],g=syn()&&glosDla(kto);let byl=false,j=0,czas=0;const ms=(o.wolniej?90:66),nast=()=>{if(byl||n!==nr)return;byl=true;clearInterval(krok);setTimeout(()=>{if(n===nr)dalej()},160)},rusz=()=>{clearInterval(krok);krok=setInterval(()=>{if(n!==nr)return clearInterval(krok);if(czas<=0){if(j>=sl.length){if(!g)nast();return}o.slowo&&o.slowo(od+sl[j].index,od+sl[j].index+sl[j][0].length);czas=(sl[j][0].length+1.8)*ms;j++}czas-=40},40)};
    if(!g)return rusz();const u=new SpeechSynthesisUtterance(z.replace(/[«»]/g,''));u.lang=g.v.lang||'es-ES';u.voice=g.v;u.rate=o.wolniej?.72:.92;u.onstart=rusz;u.onend=u.onerror=nast;zeg=setTimeout(()=>{if(n===nr&&!byl){SS.cancel();nast()}},2600+z.length*150);SS.speak(u)}
  function zUrzadzenia(t,kto,o,skad=0){
    const n=nr,[,wys,tem]=GLOS[kto]||GLOS.nikt,g=glosDla(kto),cz=zdaniaZ(t).filter(q=>q[1]>=skad);let i=0;
    const dalej=()=>{if(n!==nr)return;clearTimeout(zeg);clearInterval(krok);if(i>=cz.length){pom=null;o.slowo&&o.slowo(-1,-1);return koniec()}
      const [z,od]=cz[i++],u=new SpeechSynthesisUtterance(z.replace(/[«»·]/g,' '));u.lang=g.v.lang||'es-ES';u.voice=g.v;u.pitch=Math.max(.1,Math.min(2,g.swoj?wys:wys*((GLOS[kto]||GLOS.nikt)[0]==='m'?.72:1)));u.rate=tem*(o.wolniej?.72:1);u.volume=o.glosno??1;
      const sl=[...z.matchAll(/[\p{L}\d]+/gu)],pok=m=>{if(n===nr&&o.slowo&&m)o.slowo(od+m.index,od+m.index+m[0].length)};let zd=false;
      /* część głosów nie zgłasza słów, wtedy liczy się z długości */
      u.onstart=()=>{if(n!==nr)return;let j=0,czas=0;const ms=62/u.rate;krok=setInterval(()=>{if(zd||n!==nr)return clearInterval(krok);if(czas<=0&&j<sl.length){pok(sl[j]);czas=(sl[j][0].length+1.6)*ms;j++}czas-=40},40)};
      u.onboundary=e=>{if(e.name&&e.name!=='word')return;zd=true;pok(sl.find(m=>e.charIndex<m.index+m[0].length))};
      let byl=false;const nast=()=>{if(byl)return;byl=true;dalej()};u.onend=nast;u.onerror=nast;zeg=setTimeout(()=>{if(n===nr&&!byl){SS.cancel();nast()}},2600+z.length*150/u.rate);SS.speak(u)};
    dalej()}
  return{mow,stop,moze,imie,trwa:()=>trwa,potem(f){trwa?po.push(f):f()},pomin(){if(!pom)return false;const f=pom;pom=null;f();return true},
    /* pierwszy dźwięk na telefonie musi wyjść z dotknięcia */
    obudz(){if(!gra.src){gra.src='data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';gra.play().catch(()=>{})}if(!SS)return;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;SS.speak(u)}catch{}},glosy:lista,braki:()=>[...braki.keys()],nagrania,gotowe:()=>!!SPIS}}
