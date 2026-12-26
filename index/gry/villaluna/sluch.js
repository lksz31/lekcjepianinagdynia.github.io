/* Mikrofon w rozmowie. W telefonie i tablecie gra słucha sama (sluch/robotnik.js): bez sygnału przy każdym włączeniu, bez dotykania
   przed każdą odpowiedzią i także tam, gdzie przeglądarka nie ma rozpoznawania mowy (np. Chrome na iPhonie). Na komputerze słucha
   usługa przeglądarki, a własny słuch zastępuje ją, gdy jej nie ma albo odmówi. Jednorazowy błąd nigdy nie wyłącza głosu na stałe. */
import {brzmi,odl} from './rozumie.js';
import {stworzProg} from './prog-glosu.js';import {koniecZdania,bezPunto,polecenie} from './punto.js';
const SR=window.SpeechRecognition||window.webkitSpeechRecognition,MOZE=!!(window.Worker&&window.WebAssembly&&navigator.mediaDevices?.getUserMedia&&(window.AudioContext||window.webkitAudioContext));
const CZYSC=t=>t.toLowerCase().replace(/[^\p{L} ]+/gu,' ').replace(/\s+/g,' ').trim();
const ZDALNY=/Android/i.test(navigator.userAgent);
/* próbki z mikrofonu zbierają się w osobnym wątku dźwięku, więc rysowanie świata ich nie gubi */
const WORKLET="registerProcessor('villaluna-ucho',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(4096);this.n=0}process(i){const a=i[0]&&i[0][0];if(a)for(let k=0;k<a.length;k++){this.b[this.n++]=a[k];if(this.n===4096){this.port.postMessage(this.b);this.b=new Float32Array(4096);this.n=0}}return true}})";

function stworzUcho(){
  let robot=null,wcz=null,p=0,nr=0,cb=null,akt=0,tlo=null,szczyt=0,/* tłumik szumu w przeglądarce razem z szumem wycina ciche mówienie, więc włącza się dopiero w głośnym pokoju */tlumik=false,glosno=0,strum=null,wezly=null,zegZw=0,cisza0=0,otw=null,czekaDrugi=null;const prog=stworzProg(),U={blad:null,gotowe:false,ram:0,get postep(){return p},get slucha(){return !!akt&&!!strum}};
  U.wczytaj=naPostep=>{U.naPostep=naPostep||U.naPostep;return wcz??=new Promise((ok,zle)=>{try{robot=new Worker(new URL('./sluch/robotnik.js',import.meta.url))}catch(e){U.blad='robot';return zle(e)}
    robot.onerror=e=>{U.blad='robot';zle(e)};robot.onmessage=({data:d})=>{if(d.t==='postep'){p=d.p;U.naPostep?.(p)}else if(d.t==='gotowe'){U.gotowe=true;U.ram=d.ram;ok()}else if(d.t==='blad'){console.warn('słuch:',d.b);if(!U.gotowe){U.blad=d.b;zle(Error(d.b))}}else if(d.t==='drugi'){czekaDrugi?.(d);czekaDrugi=null}else if(d.nr===akt&&cb){if(d.t==='kon'&&tlo&&tlo.nag)Object.assign(d,tlo.nag);cb(d.t,d.tekst,d)}};robot.postMessage({t:'wczytaj'})})};
  /* słuchanie w tle: do rozpoznawania idzie tylko głos, który wystaje ponad szum pokoju (prog-glosu.js); głośność wypowiedzi to średnia z jej najgłośniejszych kawałków */
  function wTle(a,sr,m){const dl=a.length/sr;if(tlo.gluche?.()){U.cisza=.25;if(prog.mowi){robot.postMessage({t:'stop'});robot.postMessage({t:'start',nr:akt,sr})}prog.zeruj();return}if((U.cisza=(U.cisza||0)-dl)>0)return;
    const w=prog.tlem(a,sr,tlo.zwykle?.());U.db=w.db;U.szum=prog.szum;if(!prog.mowi)pokoj(dl);if(w.pocz)szczyt=0;if(w.ida.length)szczyt=Math.max(szczyt,m);for(const b of w.ida)robot.postMessage({t:'dzw',a:b},[b.buffer]);if(w.kon!==undefined){tlo.nag={db:w.kon,szum:prog.szum,szczyt};robot.postMessage({t:'pusc'})}}
  function pokoj(dl){glosno=!tlumik&&prog.szum>-54?glosno+dl:0;if(glosno>4){tlumik=true;glosno=0;prog.odNowa();zamknijMik();otworzMik().catch(()=>{})}}
  function zamknijMik(){clearTimeout(zegZw);const w=wezly,s=strum;wezly=strum=null;try{w?.zr.disconnect();w?.u.disconnect();w?.g.disconnect();if(w?.u.port)w.u.port.onmessage=null}catch{}for(const t of s?.getTracks()||[])t.stop()}
  async function otworzMik(){clearTimeout(zegZw);if(otw)await otw.catch(()=>{});const cichy=!!tlo;if(strum?.getAudioTracks()[0]?.readyState==='live'&&strum.cichy===cichy&&strum.tlumik===tlumik)return;return otw=(async()=>{zamknijMik();const k=window.Glosnia.obudz();if(!k)throw Error('ctx');
    const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:tlumik,autoGainControl:!cichy}});s.cichy=cichy;s.tlumik=tlumik;if(k.state!=='running')await Promise.race([k.resume().catch(()=>{}),new Promise(r=>setTimeout(r,800))]);
    const zr=k.createMediaStreamSource(s),g=k.createGain();g.gain.value=0;let u;const wez=a=>{if(!akt)return;let m=0;for(let i=0;i<a.length;i+=8)m=Math.max(m,Math.abs(a[i]));if(tlo)return wTle(a,k.sampleRate,m);/* mikrofon, który oddaje samo zero, trzeba otworzyć od nowa */cisza0=m?0:cisza0+a.length/k.sampleRate;U.glosnosc=m;if(cisza0>3){cisza0=-6;zamknijMik();otworzMik().catch(()=>{});return}/* cichy głos dochodzi do rozpoznawania tak samo mocny jak zwykły */prog.rozmowa(a,k.sampleRate);pokoj(a.length/k.sampleRate);robot.postMessage({t:'dzw',a},[a.buffer])};
    if(k.audioWorklet){if(!k.villaUcho){const url=URL.createObjectURL(new Blob([WORKLET],{type:'text/javascript'}));await k.audioWorklet.addModule(url);URL.revokeObjectURL(url);k.villaUcho=1}u=new AudioWorkletNode(k,'villaluna-ucho',{numberOfInputs:1,numberOfOutputs:1,channelCount:1,channelCountMode:'explicit'});u.port.onmessage=e=>wez(e.data)}
    else{u=k.createScriptProcessor(4096,1,1);u.onaudioprocess=e=>wez(e.inputBuffer.getChannelData(0).slice())}
    zr.connect(u);u.connect(g);g.connect(k.destination);strum=s;wezly={zr,u,g};if(!cb){clearTimeout(zegZw);zegZw=setTimeout(zamknijMik,3000)}})().finally(()=>{otw=null})}
  U.start=async(f,o)=>{const n=++nr;cb=f;akt=0;tlo=o?.tlo?o:null;prog.zeruj();clearTimeout(zegZw);await Promise.all([U.wczytaj(),otworzMik()]);if(n!==nr)return false;cisza0=0;akt=n;U.mial=true;robot.postMessage({t:'start',nr:n,sr:window.Glosnia.ctx().sampleRate});return true};
  /* po rozmowie mikrofon gaśnie sam, ale między kwestiami zostaje otwarty */
  U.stop=(od=6000)=>{nr++;cb=null;if(akt)robot?.postMessage({t:'stop'});akt=0;clearTimeout(zegZw);if(strum||otw)zegZw=setTimeout(zamknijMik,od)};
  U.pusc=()=>{if(akt)robot.postMessage({t:'pusc'})};
  U.drugi=slowa=>new Promise(ok=>{czekaDrugi?.({tekst:'',pew:0});czekaDrugi=ok;robot.postMessage({t:'drugi',nr,slowa});setTimeout(()=>{if(czekaDrugi===ok){czekaDrugi=null;ok({tekst:'',pew:0})}},2500)});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){U.stop(0)}});return U}

let naZajecie=null;
export function stworzSluch({P,dotyk,zapisz,Glos,Lektor,el,brak}){
  /* mikrofonu nie ma albo jest zablokowany: dopóki nie ruszy, tematy wybiera się ręką, a pole do pisania otwiera się samo */let niema=false;const nieMa=()=>{niema=true;brak?.()};
  const ucho=MOZE?stworzUcho():null;let odmowa=!SR,rozp=null,sluchacz=null,lista=null,cisza=0,wRozmowie=false,gest=0,zablok=false;
  addEventListener('pointerup',()=>{gest=Date.now()},{capture:true,passive:true});
  const wlasny=()=>!!ucho&&!ucho.blad&&(dotyk||odmowa||P.ucho===1),slyszy=()=>wlasny()||!!SR&&!odmowa;
  /* dopóki własny słuch się pobiera, pomaga przeglądarka, o ile umie */
  const terazWlasny=()=>wlasny()&&(ucho.gotowe||!SR||odmowa);
  /* odpowiedź gry na to, co usłyszała («perro»? Todavía no.) */
  const napiszS=t=>{const p=document.querySelector('section:not([hidden]) .slysze');if(!p)return;p.removeAttribute('aria-label');if(p.textContent!==t)p.textContent=t;p.hidden=!t};
  /* stan mikrofonu. W rozmowie nie ma o nim żadnego napisu (życzenie OP): sam znak 🎤 pojawia się tylko wtedy, gdy trzeba go dotknąć,
     a co zrobić, mówi znak zapytania w rogu (ayuda.js). Pełne zdanie zostaje dla czytnika ekranu */
  const stanS={k:'',x:''},OPIS={slucham:()=>'Te escucho',gotuje:x=>`Preparo el oído… ${x?x+' %':''}`,znak:()=>NA_ZNAK(),dotknij:()=>DOTKNIJ(),blok:()=>BLOK,pisz:()=>PISZ,reka:()=>'Toca un tema o escribe'};
  function znakS(p,k,x){const o=OPIS[k](x),t=p.dataset.roz?/^(slucham|gotuje|pisz)$/.test(k)?'':'🎤':k==='slucham'?'🎤':k==='gotuje'?`🎤 ${x?x+' %':'…'}`:o;if(p.textContent!==t)p.textContent=t;p.setAttribute('aria-label',o);p.hidden=!t}
  function pokazS(k,x=''){stanS.k=k;stanS.x=x;const p=document.querySelector('section:not([hidden]) .slysze');if(p)znakS(p,k,x)}
  /* w rozmowie całe zdanie stoi na kartce (zdanko.js), więc przycisk mikrofonu go nie powtarza */
  const uslysz=t=>{const p=document.querySelector('section:not([hidden]) .slysze');p?.dataset.roz?pokazS('slucham'):napiszS(`«${t}»`)};
  const samMik=()=>P.mik===undefined?!Glos().wlaczony():!!P.mik,samRusza=()=>wRozmowie&&samMik(),NA_ZNAK=()=>dotyk?'🎤 Toca y habla':wRozmowie?'🎤 Mantén T y habla':'🎤 Haz clic y habla',DOTKNIJ=()=>dotyk?'🎤 Toca aquí y habla':'🎤 Haz clic aquí y habla',BLOK='El micrófono está bloqueado. Dale permiso y toca aquí.',PISZ='No tengo micrófono. Escribe, o toca un tema.';
  function przestan(){sluchacz=null;lista=null;wylaczMik()}
  /* w trakcie słuchania odezwał się ktoś z gry: mikrofon milknie na ten czas, żeby go nie zapisać, i wraca */
  function poGlosie(){const f=sluchacz;if(!f||!rozp)return;wylaczMik();Lektor().potem(()=>{if(sluchacz===f)wlaczMik()})}
  function wylaczMik(){const r=rozp;rozp=null;if(r==='ucho'){ucho.stop();Glos().odzyskaj()}else if(r){r.onresult=r.onerror=r.onend=null;clearTimeout(r.zeg);try{r.abort()}catch{}Glos().odzyskaj()}if(r&&r!=='ucho')bezPomocy()}
  /* słucha, dopóki kartka jest w łapach; f(teksty, koniec zdania) → true, gdy odpowiedź padła; slowa: odpowiedzi do wyboru.
     Sam mikrofon włącza się tylko w rozmowie, kiedy przychodzi nasza kolej. Przy rzeczach, zdjęciach i słówkach czeka na dotknięcie. */
  function sluchaj(f,rozmowa=false,slowa=null){if(!f.zdanko){const g=f;f=(t,k)=>g(bezPunto(t),k)}naZajecie?.();przestan();sluchacz=f;lista=slowa;cisza=0;wRozmowie=!!rozmowa;if(!slyszy()||P.reka)return;/* mikrofon czeka, aż lektor skończy, żeby nie słyszał jego głosu */if(samRusza())Lektor().potem(()=>{if(sluchacz===f)wlaczMik()});else pokazS('znak')}
  function wlaczMik(){if(!slyszy()||P.reka||!sluchacz||rozp)return;terazWlasny()?wlaczUcho():wlaczSR()}

  /* ---------- własny słuch ---------- */
  function wlaczUcho(){const f=sluchacz;rozp='ucho';Glos().oddaj();const nasz=()=>rozp==='ucho'&&sluchacz===f;pokazS(ucho.gotowe?'slucham':'gotuje');
    ucho.wczytaj(p=>{if(rozp==='ucho'&&!ucho.gotowe)pokazS('gotuje',p)});let praca=0;
    ucho.start(async(t,tekst)=>{if(!nasz())return;cisza=0;const daj=(l,k)=>{const r=f(l,k);if(r&&sluchacz===f)przestan();return r};
      if(t==='cz'){uslysz(tekst);if(!praca)daj([tekst],false);return}
      /* na kartce polecenie («punto», «perdona») oddziela się od zdania, zanim drugie przejście porówna je z odpowiedziami */let co=null;if(f.zdanko){f.czekaj();const r=koniecZdania([tekst],true);if(r.co&&!r.t.length||r.co==='perdona')return void daj([tekst],true);if(r.co){co=r.co;tekst=r.t[0]}}else if(daj([tekst],false))return;const L=(typeof lista==='function'?lista():lista||[]).map(CZYSC).filter(Boolean);let l=[tekst];
      /* drugie przejście: czy to nie jest któraś z odpowiedzi, które widać */
      if(L.length){praca=1;const d=await ucho.drugi(co?[...L,...L.map(x=>x+' punto'),'punto']:L);praca=0;if(!nasz())return;if(co)d.tekst=polecenie(d.tekst).t;const a=brzmi(d.tekst).replace(/ /g,''),b=brzmi(tekst).replace(/ /g,'');if(d.tekst&&d.pew>.55&&odl(a,b)<=Math.max(a.length,b.length)*.55)l=[d.tekst,tekst]}
      uslysz(l[0]);if(co)f(l,true,co);else daj(l,true)}).then(ok=>{if(ok&&nasz()){zablok=niema=false;pokazS('slucham')}}).catch(e=>{if(!nasz())return;rozp=null;Glos().odzyskaj();
        if(ucho.blad){if(SR&&!odmowa){pokazS('dotknij');return}nieMa();return pokazS('pisz')}
        const n=e&&e.name;zablok=n==='NotAllowedError'||n==='SecurityError';if(zablok||n==='NotFoundError')nieMa();pokazS(zablok?'blok':n==='NotFoundError'?'pisz':'dotknij')})}

  /* ---------- rozpoznawanie mowy przeglądarki ---------- */
  /* na komputerze razem z przeglądarką słucha też własny słuch: przeglądarka przepuszcza ciche zdania bez słowa. Jej wynik jest ważniejszy;
     dopiero gdy przez chwilę po końcu zdania nic nie zapisała, liczy się to, co usłyszała gra */
  let pomF=null,pomZ=0,ostSR=0;const bezPomocy=()=>{clearTimeout(pomZ);if(pomF){pomF=null;ucho.stop(4000)}};
  function pomoc(f){if(dotyk||pomF===f||!ucho||ucho.blad||!ucho.gotowe)return;pomF=f;ucho.start((t,tekst,d)=>{if(pomF!==f||sluchacz!==f||t!=='kon'||!tekst||d.obce>.34)return;const k=Date.now();clearTimeout(pomZ);
    pomZ=setTimeout(()=>{if(pomF!==f||sluchacz!==f||ostSR>k-5000)return;cisza=0;uslysz(tekst);if(f([tekst],true)&&sluchacz===f)przestan()},1300)},{tlo:1,gluche:()=>Lektor().trwa()}).catch(()=>{if(pomF===f)pomF=null})}
  let mialSR=false;function wlaczSR(){let ost=null;const sw=Date.now()-gest<1500;Glos().oddaj();const r=rozp=new SR(),f=sluchacz;r.lang='es-ES';r.interimResults=true;r.maxAlternatives=5;/* w telefonie jedna długa sesja zamiast wielu krótkich, czyli jeden sygnał */r.continuous=ZDALNY||!!f?.zdanko;r.onaudiostart=()=>{mialSR=true};pokazS('slucham');
    const koniecZd=()=>{const t=ost;ost=null;if(t&&rozp===r&&sluchacz===f&&f(t,true)&&sluchacz===f)przestan()};
    r.onresult=e=>{if(rozp!==r)return;cisza=0;niema=false;ostSR=Date.now();const w=e.results[e.results.length-1],t=[...w].map(x=>x.transcript.trim()).filter(Boolean);if(f.zdanko&&!ZDALNY)for(let i=e.resultIndex;i<e.results.length-1;i++)if(e.results[i].isFinal)f([...e.results[i]].map(x=>x.transcript.trim()),true);
      if(!t.length)return;uslysz(t[0]);
      /* Android oznacza jako skończone także to, co jeszcze poprawia; Safari często w ogóle nie mówi, że zdanie się skończyło. Wtedy rozstrzyga chwila ciszy. */
      const kon=w.isFinal&&!(ZDALNY&&!w[0].confidence);ost=kon?null:t;clearTimeout(r.zeg);if(f(t,kon)){if(sluchacz===f)przestan();return}if(!kon)r.zeg=setTimeout(koniecZd,dotyk?1500:2600)};
    r.onerror=e=>{if(rozp!==r)return;const b=e.error;if(b==='service-not-allowed'||b==='language-not-supported'||b==='not-allowed'||b==='audio-capture'){wylaczMik();if(b!=='audio-capture'&&(sw||b[0]!=='n'))odmowa=true;/* bez dotknięcia przeglądarka odmawia z zasady; to nie jest zakaz */if(terazWlasny()&&sluchacz===f)return wlaczUcho();zablok=b==='not-allowed'&&sw;if(zablok)nieMa();pokazS(zablok?'blok':'dotknij')}};
    r.onend=()=>{if(rozp!==r)return;clearTimeout(r.zeg);rozp=null;Glos().odzyskaj();if(!sluchacz||sluchacz!==f)return;/* sesja skończyła się w środku zdania: liczy się to, co już padło */if(ost&&f(ost,true)){if(sluchacz===f)przestan();return}if(sluchacz!==f)return;if(!samRusza())return pokazS('znak');cisza++;
      if(terazWlasny())wlaczUcho();else if(/* zdanie w rozmowie kończy dopiero «punto»: mikrofon czeka, ile trzeba, a najdłużej wtedy, gdy na kartce już coś jest */cisza<(f.zdanko?f.mam?.()?400:dotyk?12:40:dotyk?2:40))setTimeout(()=>{if(sluchacz===f&&!rozp)wlaczMik()},250);else pokazS('dotknij')};
    try{r.start()}catch{rozp=null;pokazS('dotknij')}
    pomoc(f);
    /* gdy własny słuch zdąży się wczytać w trakcie słuchania, przejmuje je po cichu */
    if(wlasny())ucho.wczytaj().then(()=>{if(rozp===r&&!ost){wylaczMik();wlaczUcho()}}).catch(()=>{})}

  const mikrofon=(rozmowa,wsw)=>{const b=el('button','slysze'),k=P.reka?'reka':!slyszy()?'pisz':rozmowa&&samMik()?'slucham':'znak';/* wsw: rozmowa z kimś, na ekranie bez napisów */if(wsw)b.dataset.roz=1;stanS.k=k;stanS.x='';znakS(b,k);b.type='button';b.setAttribute('role','status');b.onclick=()=>{if(P.reka){P.reka=0;zapisz()}if(!slyszy())return;Lektor().trwa()&&Lektor().pomin();cisza=0;wylaczMik();wlaczMik()};return b};
  return{set naZajecie(f){naZajecie=f},/* mikrofon już raz ruszył, więc jest na niego zgoda */mialMik:()=>mialSR||!!ucho?.mial,sluchaj,przestan,poGlosie,mikrofon,pomoc:()=>stanS,konczy(f){if(sluchacz===f)przestan()},ktoSlucha:()=>sluchacz,/* własny słuch kończy zdanie od razu, bez czekania na ciszę; przeglądarka tego nie umie */domknij(f){if(sluchacz!==f||rozp!=='ucho')return false;ucho.pusc();return true},znowu(f){if(sluchacz!==f)return;cisza=0;wylaczMik();wlaczMik()},/* to samo słuchanie jeszcze raz, np. po powtórzeniu kwestii wolniej */ponow(){const f=sluchacz,r=wRozmowie,l=lista;return f?()=>sluchaj(f,r,l):null},napiszS,samMik,slyszy,glosem:()=>slyszy()&&!P.reka&&!niema,ucho,
    /* przycisk T na klawiaturze: mówi się, dopóki jest wciśnięty */
    naT(){if(!sluchacz||samRusza())return false;cisza=0;wylaczMik();wlaczMik();return true},puscT(){if(!rozp||samRusza())return;if(rozp==='ucho')ucho.pusc();else try{rozp.stop()}catch{}},
    /* w telefonie model ściąga się w tle, zanim będzie potrzebny; przy oszczędzaniu danych dopiero przy pierwszej rozmowie */
    przygotuj(){if(wlasny()&&!P.reka&&!navigator.connection?.saveData)ucho.wczytaj().catch(()=>{})},stan:()=>({wlasny:wlasny(),gotowe:!!ucho?.gotowe,postep:ucho?.postep,ram:ucho?.ram,blad:ucho?.blad,rozp:rozp==='ucho'?'ucho':!!rozp,odmowa,sluchacz:!!sluchacz})}}
