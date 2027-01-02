/* Lektor: mieszkańcy mówią na głos po hiszpańsku, każda postać własnym nagranym głosem, a książki, opisy i słówka czyta
   narrator. Napis na dole podświetla słowo w chwili, gdy ono pada. Czego nie nagrano, to mówi ten sam głos liczony na
   żywo (glos-zywy.js), a bez niego zostaje sam napis: głosu urządzenia (syntezatora z przeglądarki) nie ma nigdzie. Nagrania: glosy/<postać>/<klucz>.mp3, spis w glosy/spis.json. */
import {wymowa} from './imiona.js';
import {GLOSY} from './glos-zywy.js';
/* z kwestii zostaje to, co słychać: bez cudzysłowów, kropek środkowych i podwójnych odstępów */
export const czysto=t=>t.replace(/[«»„”"·]/g,' ').replace(/\s+([.,!?…:;])/g,'$1').replace(/\s+/g,' ').trim();
/* klucz nagrania nie zależy od wielkości liter ani od końcowej kropki */
export const klucz=t=>{const z=czysto(t).toLowerCase().replace(/[.,:;]+$/,'');let a=2166136261,b=5381;for(let i=0;i<z.length;i++){const c=z.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c}return(a>>>0).toString(36)+(b>>>0).toString(36)};
export const zdaniaZ=t=>[...t.matchAll(/[^.!?…]+[.!?…»”"]*\s*/g)].map(m=>[m[0],m.index]);
const PAUZA=210,CISZA='data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
let SPIS=null;const NAGR=new URL('./glosy/',import.meta.url).href;
fetch(NAGR+'spis.json').then(r=>r.ok?r.json():null).then(j=>{SPIS=j}).catch(()=>{});
/* Jedna postać to jeden głos (życzenie OP): kto ma własny głos, ten nigdy nie dostaje nagrania narratora, choćby sam nie miał żadnego
   (Nico i Trini). Narrator czyta tylko to, czego nikt nie mówi, i słówka osoby grającej ('ja' to ten sam głos) */
/* Quique czeka na prawdziwy dziecięcy głos: do tego czasu ma sam napis, bez narratora i bez głosu dorosłego */const NIEMI=new Set(['quique']);
const OSOBA=kto=>SPIS?.[kto]||GLOSY[kto]&&kto!=='ja'?kto:'nikt';
/* spis: klucz → suma pliku albo [sumy kolejnych wariantów, …początki dalszych zdań w setnych sekundy dla każdego wariantu];
   częste okrzyki mają kilka nagrań i dwa razy pod rząd nie leci to samo */
const bylo=new Map(),wariant=(k,q,v)=>{if(typeof v==='number')return[`${k}/${q}.mp3?v=${v}`];const n=v.length;let i=0;if(n>1){const o=bylo.get(k+q);do i=Math.random()*n|0;while(i===o);bylo.set(k+q,i)}const w=v[i],[c,...g]=Array.isArray(w)?w:[w];return[`${k}/${q}${i?'_'+(i+1):''}.mp3?v=${c}`,g.map(x=>x/100)]};
/* kwestia → kolejne nagrania [adres, początek, koniec]; najpierw całość, potem zdania. Zdanie mieszkańca bez nagrania ma adres null: zostaje
   napisem, a resztę kwestii słychać (życzenie OP: głos się nie zmienia, więc nikt nie skleja zdania z pojedynczych słów). Tylko narrator, który
   czyta słówka i opisy, składa je z najdłuższych znanych kawałków (wtedy wynik ma pole kawalki) */
function nagrania(t,kto){
  if(!SPIS)return null;const o=OSOBA(kto),ma=z=>{const q=klucz(z),v=SPIS[o]?.[q];return v!==undefined?wariant(o,q,v):null};
  const c=ma(t);if(c)return[[c[0],0,t.length,c[1]]];const w=[];let slychac=o==='nikt';
  /* najdłuższy ciąg zdań nagrany jednym ujęciem, potem krótsze */const Z=zdaniaZ(t);for(let n=0;n<Z.length;n++){const [z,od]=Z[n];if(!/[\p{L}\d]/u.test(z))continue;let u=null,m=Z.length,kon=0;for(;m>n&&!u;m--){kon=Z[m-1][1]+Z[m-1][0].length;u=ma(t.slice(od,kon))}if(u){w.push([u[0],od,kon,u[1]]);slychac=true;n=m;continue}
    if(o!=='nikt'){w.push([null,od,od+z.length]);continue}
    w.kawalki=1;const sl=[...z.matchAll(/[^\s]+/g)].map(m=>[m.index,m.index+m[0].length]);let i=0;
    while(i<sl.length){let j=sl.length,a=null;for(;j>i;j--){const cz=z.slice(sl[i][0],sl[j-1][1]);a=ma(cz);if(a)break}if(!a&&/^[¡¿]*«/.test(z.slice(sl[i][0]))){/* cudzego zdania w cudzysłowie nikt nie nagrał: zostaje sam napis */j=i+1;while(j<sl.length&&!/»/.test(z.slice(sl[j-1][0],sl[j-1][1])))j++;w.push([null,od+sl[i][0],od+sl[j-1][1]]);i=j;continue}if(!a)return null;w.push([a[0],od+sl[i][0],od+sl[j-1][1],a[1]]);i=j}}
  return slychac&&w.length?w:null}
export function stworzLektora(P,Zywy=null,osoby=()=>[]){
  /* czego nie nagrano, mówi głos na żywo; po jednym zdaniu, żeby zacząć od razu */
  const zywe=(t,kto,od=0)=>zdaniaZ(t).filter(q=>/[\p{L}\d]/u.test(q[0])).map(([z,o])=>[()=>Zywy.zdanie(czysto(z),kto),od+o,od+o+z.length]),/* nagrania Luz są z innego modelu niż głos na żywo, więc ona mówi tylko z nagrań (inny w glos-zywy.js) */jestZywy=kto=>!!Zywy?.gotowy()&&!GLOSY[kto]?.inny;
  let nr=0,trwa=false,po=[],zeg=0,krok=0,pom=null,/* kiedy ucichło ostatnie słowo (performance.now); koniec nagrania przychodzi do gry trochę później */cisza=0;const braki=new Map();let gra=new Audio();const zwykla=gra;gra.preload='auto';gra.preservesPitch=true;
  /* Imię osoby grającej w zdaniu (imiona.js): «Hola, Zosia.», «¡Eh, Zosia! ¿Qué haces en mi casa?». Zdanie z imieniem zawsze powstaje
     w całości, jednym głosem i z jedną melodią: jest nagrane albo mówi je głos na żywo; pozostałe zdania to zwykłe nagrania.
     Nastrój wynika z tego, jak zdanie jest napisane, więc druga osoba grająca słyszy to samo. Zna się też imiona innych grających. */
  /* głos w słuchawce telefonu (telefono.js): ten sam, tylko cichszy i węższy. Drugi odtwarzacz idzie przez dwa filtry; budzi się w dotknięciu,
     którym ktoś sięga po słuchawkę. Gdzie filtrów nie ma, gra zwykły, trochę ciszej. */
  let tel=null,cichszy=1;
  function szykujSluchawke(){try{const c=window.Glosnia?.obudz?.();if(tel||!c)return;const a=new Audio();a.preload='auto';a.preservesPitch=true;const f=c.createBiquadFilter(),g=c.createBiquadFilter(),q=c.createBiquadFilter(),v=c.createGain();f.type='highpass';f.frequency.value=330;g.type='lowpass';g.frequency.value=3100;q.type='peaking';q.frequency.value=1500;q.Q.value=.8;q.gain.value=5;v.gain.value=.8;c.createMediaElementSource(a).connect(f);f.connect(g);g.connect(q);q.connect(v);v.connect(c.destination);a.src=CISZA;a.play().catch(()=>{});tel={a,c}}catch{tel=null}}
  function sluchawka(on){stop();gra=on&&tel?.c.state==='running'?tel.a:zwykla;cichszy=on&&gra===zwykla?.6:1}
  const nagrIm=(z,kto)=>{const o=OSOBA(kto),q=klucz(z),v=SPIS?.[o]?.[q];return v===undefined?null:wariant(o,q,v)};
  const imieW=t=>{for(const i of [(P.imie||'').trim(),...osoby()]){if(!i||i.length<2||i==='Visita')continue;let a=t.indexOf(i);while(a>=0&&/\p{L}/u.test((t[a-1]||'')+(t[a+i.length]||'')))a=t.indexOf(i,a+1);if(a>=0)return[i,a]}return null};
  const nastroj=(t,[i,a])=>{const w=t.slice(0,a),po=t[a+i.length];return/(^|[.!?…] )¡(Eh, )?$/.test(w)?'wola':/(^|[.!?…] )Ay, $/.test(w)?'smutno':/¡[^!]+, $/.test(w)&&po==='!'?'wesolo':'zwykle'};
  const bezIm=(z,i)=>z.replace(`¡Eh, ${i}! `,'').replace(`¡${i}, `,'¡').replace(`Hola, ${i}. `,'').replace(`, ${i}`,'').trim();
  /* zdanie z imieniem: samo albo (wołanie, smutek, radość) razem z następnym, krótkim */
  function zdanieIm(t,im){const zd=zdaniaZ(t),j=zd.findIndex(q=>im[1]>=q[1]&&im[1]<q[1]+q[0].length),a=zd[j][1],b=a+zd[j][0].length,styl=nastroj(t,im),n=zd[j+1],l=[[a,b]];if(styl!=='zwykle'&&n&&b-a+n[0].length<=64)l.unshift([a,b+n[0].length]);return{styl,l}}
  const opis=(im,styl)=>({im:wymowa(im[0])==='pl'?im[0]:'',styl});
  const czesci=(t,kto)=>{let N=nagrania(t,kto);if(N?.every(q=>q[0])&&!(N.kawalki&&jestZywy(kto)))return N;const im=imieW(t);if(im){const c=zImieniem(t,kto,im);if(c)return c}
    if(jestZywy(kto)){/* całość jednym głosem i jednym tchem, także zdanie z cudzysłowem w środku */const c=zywe(t,kto);if(c.length)N=c}return N};
  function zImieniem(t,kto,im){const {styl,l:l0}=zdanieIm(t,im),o=opis(im,styl),tn=([a,b])=>t.slice(a,b).trim(),kaw=(a,b)=>{const z=t.slice(a,b);if(!/[\p{L}\d]/u.test(z))return[];const r=czesci(z,kto);return r?r.map(([u,p,q,g])=>[u,p+a,q+a,g]):null},l=l0.filter(q=>kaw(q[1],t.length));if(!l.length)return null;let w=null,c=null;
    for(const q of l){const n=nagrIm(tn(q),kto);if(n){w=q;c=[n[0],q[0],q[1],n[1]];break}}
    if(!c&&jestZywy(kto)){w=l.find(q=>Zywy.jest(tn(q),kto,o))||(Zywy.ile(tn(l[0]))<1.4?l[0]:l.at(-1));const z=tn(w),zy=()=>Zywy.zdanie(z,kto,o).then(u=>{if(u)return u;/* nie wyszło: to samo zdanie bez imienia */const r=nagrania(bezIm(z,im[0]),kto);return r?.length===1&&r[0][0]?NAGR+r[0][0]:null});zy.imie=1;c=[zy,w[0],w[1]]}
    /* nie ma jak powiedzieć imienia: zostaje na napisie, a słychać resztę */
    if(!c)w=l.at(-1);const A=kaw(0,w[0]),B=kaw(w[1],t.length);if(!A||!B||!(A.length+B.length)&&!c)return null;return[...A,...(c?[c]:[]),...B]}
  const pelne=(t,kto)=>!!czesci(t,kto)?.every(q=>q[0]);
  /* czy ta postać powie to zdanie z imieniem od razu i w całości. szykuj: jeśli jeszcze nie, niech się policzy na później; czekam: może się policzyć dopiero przy mówieniu */
  function umie(t,kto,{szykuj,czekam}={}){if(!moze()||NIEMI.has(kto))return true;const im=imieW(t);if(!im)return pelne(t,kto);const {styl,l}=zdanieIm(t,im),o=opis(im,styl),tn=([a,b])=>t.slice(a,b).trim(),r=w=>{const z=t.slice(w[1]);return!/[\p{L}\d]/u.test(z)||pelne(z,kto)};
    for(const w of l)if(r(w)&&(nagrIm(tn(w),kto)||jestZywy(kto)&&Zywy.jest(tn(w),kto,o)))return true;if(!jestZywy(kto))return false;const w=l.find(r);if(!w)return false;if(szykuj)Zywy.zdanie(tn(w),kto,o);return!!czekam||Zywy.ile(tn(w))<1.4}
  /* głosu z przeglądarki nie ma nigdzie (życzenie OP): mówi postać albo narrator, a czego nie da się powiedzieć ładnie, zostaje napisem */
  const moze=()=>!P.bezLektora&&!!SPIS;
  const koniec=()=>{trwa=false;cisza=Math.min(cisza||Infinity,performance.now());clearTimeout(zeg);clearInterval(krok);const l=po;po=[];for(const f of l)f()};
  function stop(){nr++;gra.onended=gra.onerror=gra.onplaying=null;if(!gra.paused)gra.pause();clearTimeout(zeg);clearInterval(krok);pom=null;if(trwa)cisza=performance.now();trwa=false;po=[]}
  /* które słowo pada: czas nagrania dzieli się według długości słów i przerw po znakach */
  function plan(t,od,ko,gr,dl){/* gdy wiadomo, w której sekundzie zaczyna się każde zdanie, słowa liczy się w obrębie zdania */
    if(gr?.length&&dl){const zz=zdaniaZ(t.slice(od,ko)).filter(q=>/[\p{L}\d]/u.test(q[0]));if(zz.length===gr.length+1){const g=[0,...gr,dl];return zz.flatMap(([z,o],i)=>plan(t,od+o,od+o+z.length).map(q=>[q[0],q[1],(g[i]+q[2]*(g[i+1]-g[i]))/dl]))}}
    const z=t.slice(od,ko),l=[...z.matchAll(/[\p{L}\d]+/gu)],w=[];let s=.6;l.forEach((m,i)=>{const e=m.index+m[0].length,p=z.slice(e,l[i+1]?.index??e);w.push([od+m.index,od+e,s]);s+=m[0].length+1.1+(/[.!?…]/.test(p)?7:/[,;:—]/.test(p)?3.6:0)});return w.map(q=>[q[0],q[1],q[2]/(s||1)])}
  /* o: slowo(początek, koniec) – co jest właśnie czytane; koniec(); glosno 0–1; wolniej */
  function mow(t,kto='nikt',o={}){
    stop();/* szyld z lukami i same kropki czyta się oczami */if(!moze()||NIEMI.has(kto)||/_/.test(t)||!/[\p{L}\d]/u.test(t)){o.koniec&&o.koniec();return false}
    const N=czesci(t,kto);if(!N){braki.set(kto+'|'+t,1);o.koniec&&o.koniec();return false}
    for(const q of N)if(!q[0])braki.set(kto+'|'+t.slice(q[1],q[2]).trim(),1);if(o.koniec)po.push(o.koniec);trwa=true;pom=()=>{const l=po;po=[];stop();o.slowo&&o.slowo(-1,-1);for(const f of l)f()};
    zNagran(N,t,kto,o);return true}
  function zNagran(N,t,kto,o){const n=nr;let i=0;for(const [u] of N.slice(1))if(typeof u==='string')fetch(NAGR+u).catch(()=>{});
    const dalej=()=>{if(n!==nr)return;clearTimeout(zeg);clearInterval(krok);if(i>=N.length){pom=null;o.slowo&&o.slowo(-1,-1);return koniec()}
      const [u,od,ko,gr]=N[i++];if(!u)return cytat(t.slice(od,ko),od,o,n,dalej);let w=plan(t,od,ko),zGr=!gr?.length;let byl=false;const nast=()=>{if(byl||n!==nr)return;byl=true;/* zdania z osobnych plików: plik ma na brzegach ok. 0,14 s ciszy, razem wychodzi zwykła pauza, ok. 0,35 s */if(typeof u==='string'&&typeof N[i]?.[0]==='string'&&/[.!?…][»”"]*\s*$/.test(t.slice(od,ko)))setTimeout(()=>{if(n===nr)dalej()},PAUZA);else dalej()};
      /* nagranie nie doszło: ten kawałek zostaje samym napisem, który chwilę się czyta */
      const zle=()=>{if(byl||n!==nr)return;byl=true;cytat(t.slice(od,ko),od,o,n,dalej)};
      const start=adres=>{gra.src=adres;gra.volume=Math.max(0,Math.min(1,(o.glosno??1)*cichszy));gra.playbackRate=gra.defaultPlaybackRate=o.wolniej?.76:1;gra.onended=nast;gra.onerror=zle;
      gra.onplaying=()=>{if(n!==nr)return;clearInterval(krok);let j=-1;krok=setInterval(()=>{if(n!==nr)return clearInterval(krok);const d=gra.duration;if(!d)return;cisza=performance.now()+Math.max(0,d-gra.currentTime-.04)*1000/(gra.playbackRate||1);if(!zGr){zGr=true;w=plan(t,od,ko,gr,d)}const f=gra.currentTime/d;let k=j;while(w[k+1]&&w[k+1][2]<=f)k++;if(k!==j){j=k;o.slowo&&o.slowo(w[k][0],w[k][1])}},40)};
      clearTimeout(zeg);zeg=setTimeout(zle,5000);gra.addEventListener('playing',()=>{if(n===nr)clearTimeout(zeg)},{once:true});gra.play().catch(zle)};
      if(typeof u==='string')start(NAGR+u);else{const s=N[i]?.[0];clearTimeout(zeg);zeg=setTimeout(zle,9000);u().then(a=>{if(byl||n!==nr)return;if(!a)return u.imie?nast():zle();start(a);if(typeof s==='function')s()})}};
    dalej()}
  /* czego nikt nie powie: podświetlenie idzie po słowach w tempie mowy */
  function cytat(z,od,o,n,dalej){const sl=[...z.matchAll(/[\p{L}\d]+/gu)],ms=o.wolniej?90:66;let j=0,czas=0;clearInterval(krok);krok=setInterval(()=>{if(n!==nr)return clearInterval(krok);if(czas<=0){if(j>=sl.length){clearInterval(krok);return setTimeout(()=>{if(n===nr)dalej()},160)}o.slowo&&o.slowo(od+sl[j].index,od+sl[j].index+sl[j][0].length);czas=(sl[j][0].length+1.8)*ms;j++}czas-=40},40)}
  return{mow,stop,sluchawka,szykujSluchawke,moze,umie,/* w jakim zapisie da się powiedzieć to słowo («hola» jest nagrane jako «¡Hola!»); '' – wcale */powie(t,kto){if(!moze())return'';t=t.replace(/ ?\+.*$/,'');const b=t.replace(/^(el|la|los|las|un|una) /,'');return[t,`¡${t}!`,b,`¡${b}!`,`¿${t}?`].find(x=>pelne(x,kto))||''},trwa:()=>trwa,ucichl:()=>cisza,potem(f){trwa?po.push(f):f()},pomin(){if(!pom)return false;const f=pom;pom=null;f();return true},
    /* pierwszy dźwięk na telefonie musi wyjść z dotknięcia */
    obudz(){if(!gra.src){gra.src=CISZA;gra.play().catch(()=>{})}},braki:()=>[...braki.keys()],nagrania,gotowe:()=>!!SPIS}}
