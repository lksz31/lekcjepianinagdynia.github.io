/* Nagrywanie kwestii tym samym głosem, którym postać mówi w grze. Liczy je dosłownie mowa/robotnik.js (w Chromium, 8 kroków) z przepisu
   GLOSY, więc nie ma tu drugiej wersji głosu. Głośność bierze z dotychczasowych nagrań postaci, mp3: 64 kb/s, mono, 44,1 kHz.
     node narzedzia/nagraj.cjs sesje/nagrania-charla.txt      wiersze: C001|postać|zdanie|plik; „#” zaczyna uwagę
       --sucho          tylko wypisz, co zostałoby nagrane
       --watki=3        ile zdań naraz (każdy wątek to ok. 0,6 GB pamięci)
       --proby=5        ile razy najwyżej powtórzyć zdanie, gdy głos wypada poza zakres wysokości postaci albo zlewa zdania
     node narzedzia/nagraj.cjs --porownaj=paco,maria --ile=3 [--zapisz=folder]
                        liczy na nowo zdania, które mają już nagranie, i porównuje je ze starymi plikami; w glosy/ niczego nie zmienia
   Zapisuje glosy/<postać>/<klucz>.mp3 i dopisuje glosy/spis.json. Nagrania, które już są, zostają nietknięte. Model (ok. 160 MB) ściąga się raz,
   z rejestru npm, do folderu poza repozytorium (VILLALUNA_MODEL albo folder tymczasowy); sumy sprawdza z mowa/pliki.js.
   Potrzebne: playwright z Chromium i ffmpeg z libmp3lame. Nikt tego nie słucha: przed wydaniem posłuchaj nagrań uchem. */
const http=require('http'),fs=require('fs'),os=require('os'),path=require('path'),zlib=require('zlib'),crypto=require('crypto'),{execFile,execFileSync}=require('child_process');
const GRA=path.resolve(__dirname,'..'),GLOSY_F=path.join(GRA,'glosy'),SPIS_F=path.join(GLOSY_F,'spis.json'),SKLAD=process.env.VILLALUNA_MODEL||path.join(os.tmpdir(),'villaluna-mowa'),SR=44100;
const ARG={},PLIKI_A=[];for(const a of process.argv.slice(2)){const m=a.match(/^--([a-z]+)(?:=(.*))?$/);if(m)ARG[m[1]]=m[2]??'1';else PLIKI_A.push(a)}
/* kto nie nagrywa się tym skryptem i dlaczego */
const POMIJAM={quique:'czeka na własny dziecięcy głos',nico:'głos zastępczy',trini:'głos zastępczy',luz:'ma nagrania z innego modelu'};
const med=l=>{const s=[...l].sort((a,b)=>a-b),n=s.length;return n?n%2?s[n>>1]:(s[n/2-1]+s[n/2])/2:0},sr=l=>l.reduce((a,b)=>a+b,0)/(l.length||1);

/* ---- model: paczki npm zamiast jsDelivr (te same pliki) ---- */
function zTar(tgz,nazwa){const b=zlib.gunzipSync(tgz);for(let o=0;o+512<=b.length;){const s=(a,n)=>b.toString('latin1',o+a,o+a+n).replace(/\0.*$/s,''),n=s(0,100);if(!n)break;const ile=parseInt(s(124,12).trim()||'0',8);if(nazwa((s(345,155)?s(345,155)+'/':'')+n,()=>b.subarray(o+512,o+512+ile)))return;o+=512+Math.ceil(ile/512)*512}}
async function model(PLIKI,ADRES){fs.mkdirSync(SKLAD,{recursive:true});const plik=p=>path.join(SKLAD,p.replace('/','_')+'.bin'),dobry=([,p,n,suma])=>{try{const b=fs.readFileSync(plik(p));return b.length===n&&crypto.createHash('sha256').update(b).digest('hex')===suma}catch{return false}};
  const brak=PLIKI.filter(q=>!dobry(q)),paczki=new Map();for(const q of brak){const m=ADRES(q[1]).match(/\/npm\/((?:@[^/]+\/)?([^@/]+))@([^/]+)\/(.+)$/);const u=`https://registry.npmjs.org/${m[1]}/-/${m[2]}-${m[3]}.tgz`;if(!paczki.has(u))paczki.set(u,[]);paczki.get(u).push([q,'package/'+m[4]])}
  for(const [u,l] of paczki){console.log('pobieram',u);/* curl zna ustawienia sieci (proxy, certyfikaty) */const tgz=execFileSync('curl',['-sfL','--retry','3',u],{maxBuffer:1<<28}),ma=new Map(l.map(x=>[x[1],x[0]]));
    zTar(tgz,(n,dane)=>{const q=ma.get(n);if(q){let b=dane();if(q[1]!=='ort'){const t=b.toString('latin1');b=Buffer.from(t.slice(t.indexOf('"')+1,t.lastIndexOf('"')),'base64')}fs.writeFileSync(plik(q[1]),b);ma.delete(n)}return!ma.size})}
  const zle=PLIKI.filter(q=>!dobry(q));if(zle.length)throw Error('model: zła suma kontrolna: '+zle.map(q=>q[1]).join(', '));console.log(`model: ${PLIKI.length} plików, sumy zgodne`);return plik}

/* ---- dźwięk ---- */
const ffmpeg=(arg,we)=>new Promise((ok,nie)=>{const p=execFile('ffmpeg',['-v','error',...arg],{encoding:'buffer',maxBuffer:1<<28},(e,o)=>e?nie(e):ok(o));p.stdin.on('error',()=>{});p.stdin.end(we)});
const dekoduj=async p=>{const b=await ffmpeg(['-i',p,'-f','f32le','-ac','1','-ar',''+SR,'-']);return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+(b.length&~3)))};
/* ta sama miara głośności co w robotnik.js */
const glosnosc=x=>{let s=0,n=0;for(const v of x)if(v>.02||v<-.02){s+=v*v;n++}return Math.sqrt(s/(n||1))};
const zWav=async w=>{const b=await ffmpeg(['-f','wav','-i','-','-f','f32le','-ac','1','-ar',''+SR,'-'],w);return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+(b.length&~3)))};
async function naMp3(x,cel,plik){let m=0;for(const v of x)m=Math.max(m,Math.abs(v));
  /* próg miary nie skaluje się razem z dźwiękiem, więc wzmocnienie dobiera się w kilku krokach */
  let g=1;for(let k=0;k<6;k++)g*=cel/glosnosc(x.map(v=>v*g));g=Math.min(g,.89/(m||1));await ffmpeg(['-y','-f','f32le','-ar',''+SR,'-ac','1','-i','-','-af',`volume=${g.toFixed(4)}`,'-c:a','libmp3lame','-b:a','64k',plik],Buffer.from(x.buffer,x.byteOffset,x.byteLength))}
/* przerwy między zdaniami [od, do] (setne sekundy): z przerw w dźwięku wybiera się te, które najlepiej pasują do długości zdań; gdy nie ma pewności – null */
function przerwy(x,zd){const n=zd.length;if(n<2)return[];const R=SR/100,N=x.length/R|0,e=[];for(let i=0;i<N;i++){let s=0;for(let j=i*R|0;j<(i+1)*R;j++)s+=x[j]*x[j];e.push(Math.sqrt(s/R))}
  const pr=Math.max(.004,glosnosc(x)*.06);let a=0,b=N-1;while(a<b&&e[a]<pr)a++;while(b>a&&e[b]<pr)b--;const c=[];for(let i=a;i<b;){if(e[i]>=pr){i++;continue}let j=i;while(j<b&&e[j]<pr)j++;if(j-i>=9)c.push([i,j]);i=j}
  if(c.length<n-1)return null;const w=zd.map(z=>z.replace(/[^\p{L}\d]/gu,'').length+(z.match(/[,;:—]/g)||[]).length*3+4),W=w.reduce((p,q)=>p+q,0),cel=[];let s=0;for(let i=0;i<n-1;i++){s+=w[i];cel.push(a+(b-a)*s/W)}
  let naj=null;const szukaj=(i,od,k,l)=>{if(naj&&k>=naj.k)return;if(i===n-1){naj={k,l:[...l]};return}for(let j=od;j<=c.length-(n-1-i);j++){const [p,q]=c[j];szukaj(i+1,j+1,k+Math.abs((p+q)/2-cel[i])/(b-a)*100-Math.min(50,q-p)*.5,[...l,c[j]])}};szukaj(0,0,0,[]);
  return naj&&naj.l.every(([,q],i)=>Math.abs(q-cel[i])<(b-a)*.22)?naj.l:null}
const poczatki=(x,zd)=>przerwy(x,zd)?.map(([,q])=>Math.max(0,q-1))??null;
/* krótka przerwa między zdaniami rośnie do 0,4 s: w środek ciszy wchodzi cisza, mowa zostaje nietknięta */
const PAUZA=40,cisza=n=>new Float32Array(Math.max(0,n)),zlacz=l=>{const u=new Float32Array(l.reduce((a,x)=>a+x.length,0));let o=0;for(const x of l){u.set(x,o);o+=x.length}return u};
function rozsun(x,pr){const l=[],od=[];let o=0,dod=0;for(const [a,b] of pr){dod+=Math.max(0,PAUZA-(b-a));od.push(b+dod-1);const s=(a+b)/2*SR/100|0,w=x.slice(o,s);/* bez trzasku na styku */for(let i=0;i<200&&i<w.length;i++)w[w.length-1-i]*=i/200;if(o)for(let i=0;i<200;i++)w[i]*=i/200;l.push(w,cisza((PAUZA-(b-a))*SR/100|0));o=s}const k=x.slice(o);if(o)for(let i=0;i<200;i++)k[i]*=i/200;return[zlacz([...l,k]),od]}
/* samo słychać, bez ciszy na brzegach */
const przytnij=x=>{let a=0,b=x.length-1;while(a<b&&Math.abs(x[a])<.006)a++;while(b>a&&Math.abs(x[b])<.006)b--;return x.slice(Math.max(0,a-400),Math.min(x.length,b+1200))};

/* ---- miary do porównania ---- */
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}for(let L=2;L<=n;L<<=1){const a=-2*Math.PI/L;for(let i=0;i<n;i+=L)for(let k=0;k<L/2;k++){const c=Math.cos(a*k),s=Math.sin(a*k),p=i+k,q=p+L/2,r=re[q]*c-im[q]*s,t=re[q]*s+im[q]*c;re[q]=re[p]-r;im[q]=im[p]-t;re[p]+=r;im[p]+=t}}}
function miary(x){/* wysokość: autokorelacja co 10 ms, próbkowanie 11025 Hz */const d=new Float32Array(x.length/4|0);for(let i=0;i<d.length;i++)d[i]=(x[i*4]+x[i*4+1]+x[i*4+2]+x[i*4+3])/4;const sr4=SR/4,W=512,f=[];
  for(let o=0;o+W*2<d.length;o+=110){let e0=0;for(let i=0;i<W;i++)e0+=d[o+i]**2;if(Math.sqrt(e0/W)<.02)continue;const r=[];let naj=0;const a=sr4/420|0,b=sr4/65|0;for(let t=a;t<=b;t++){let s=0,e1=0;for(let i=0;i<W;i++){s+=d[o+i]*d[o+i+t];e1+=d[o+i+t]**2}r[t]=s/Math.sqrt(e0*e1+1e-9);naj=Math.max(naj,r[t])}if(naj<.75)continue;let t=a;while(t<b&&!(r[t]>=naj*.93&&r[t]>=(r[t-1]??-1)&&r[t]>=(r[t+1]??-1)))t++;f.push(sr4/t)}
  /* widmo: średnia energia w 24 pasmach mel (80–10000 Hz), tylko głośne okna */const B=24,mel=h=>2595*Math.log10(1+h/700),hz=m=>700*(10**(m/2595)-1),gr=Array.from({length:B+1},(_,i)=>hz(mel(80)+(mel(10000)-mel(80))*i/B)),E=new Array(B).fill(0),N=2048;let n=0;
  for(let o=0;o+N<x.length;o+=1024){let s=0;const re=new Float64Array(N),im=new Float64Array(N);for(let i=0;i<N;i++){s+=x[o+i]**2;re[i]=x[o+i]*(.5-.5*Math.cos(2*Math.PI*i/N))}if(Math.sqrt(s/N)<.02)continue;fft(re,im);n++;let k=0;for(let i=1;i<N/2;i++){const h=i*SR/N;if(h<gr[0]||h>=gr[B])continue;while(h>=gr[k+1])k++;E[k]+=re[i]**2+im[i]**2}}
  const db=E.map(v=>10*Math.log10(v/(n||1)+1e-9)),m=sr(db);let a=0,b=x.length-1;while(a<b&&Math.abs(x[a])<.006)a++;while(b>a&&Math.abs(x[b])<.006)b--;return{f0:med(f),f,widmo:db.map(v=>v-m),s:(b-a)/SR,gl:glosnosc(x)}}
const odl=(a,b)=>Math.sqrt(sr(a.map((v,i)=>(v-b[i])**2))),polt=(a,b)=>12*Math.log2(a/b);

/* ---- przeglądarka z robotnikiem gry ---- */
async function otworz(){const {chromium}=require('playwright'),TYPY={'.js':'text/javascript','.mjs':'text/javascript','.json':'application/json'};let plik=null;
  const s=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),daj=(b,t)=>{r.writeHead(200,{'content-type':t||'application/octet-stream'});r.end(b)};
    if(u==='/nagraj.html')return daj('<!doctype html><script type="importmap">{"imports":{"three":"./vendor/three.module.min.js"}}</script>','text/html');
    if(u.startsWith('/_model/'))return daj(fs.readFileSync(plik(u.slice(8))));
    const p=path.join(GRA,u);if(!p.startsWith(GRA+path.sep)||!fs.existsSync(p)){r.writeHead(404);return r.end()}
    /* robotnik bierze kawałki modelu stąd, a nie z jsDelivr; kawałki są już rozpakowane, a sumę i tak sprawdza sam */
    if(u==='/mowa/pliki.js')return daj(fs.readFileSync(p,'utf8').replace(/export const ADRES=.*/,"export const ADRES=p=>'/_model/'+p;"),TYPY['.js']);
    if(u==='/mowa/robotnik.js'){const t=fs.readFileSync(p,'utf8'),z="p==='ort'?new Uint8Array(await r.arrayBuffer()):zB64(await r.text())";if(!t.includes(z))throw Error('robotnik.js inaczej wczytuje model: popraw nagraj.cjs');return daj(t.replace(z,'new Uint8Array(await r.arrayBuffer())'),TYPY['.js'])}
    daj(fs.readFileSync(p),TYPY[path.extname(p)])});
  await new Promise(f=>s.listen(0,'127.0.0.1',f));const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.error('strona:',e.message));await p.goto(`http://127.0.0.1:${s.address().port}/nagraj.html`);
  const koniec=async()=>{await b.close();s.close()};
  try{/* przepisy i klucze prosto z plików gry */
    const G=await p.evaluate(async()=>{const {GLOSY}=await import('/glos-zywy.js');await import('/palomeros-dane.js');await import('/parejas-dane.js');window.L=await import('/lektor.js');return GLOSY});
    const tekst=l=>p.evaluate(l=>l.map(t=>({k:L.klucz(t),cz:L.czysto(t),zd:L.zdaniaZ(t).map(q=>q[0].trim()).filter(z=>/[\p{L}\d]/u.test(z))})),l);
    async function glos(ile){const src=await import('file://'+path.join(GRA,'mowa/pliki.js').replace(/\\/g,'/')).catch(()=>null)||await zrodlo();plik=await model(src.PLIKI,src.ADRES);
      await p.evaluate(ile=>Promise.all(window.R=Array.from({length:ile},()=>new Promise((ok,nie)=>{const w=new Worker('/mowa/robotnik.js',{type:'module'});w.onerror=e=>nie(Error(e.message));w.onmessage=({data:d})=>{if(d.t==='gotowe')ok(w);else if(d.t==='blad')nie(Error(d.b))};w.postMessage({t:'wczytaj'})}))).then(l=>{window.R=l}),ile);
      /* im:'#' – znaku nie ma w zdaniu, więc niczego nie zmienia, ale robotnik liczy wtedy zawsze co najmniej 8 kroków, także na wolnym komputerze */
      return(t,g,w)=>p.evaluate(([t,g,w])=>new Promise((ok,nie)=>{const r=R[w];r.onmessage=({data:d})=>{if(d.t!=='mowa')return;if(!d.a)return nie(Error(d.b||'nie wyszło'));const u=new Uint8Array(d.a);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));ok(btoa(s))};r.postMessage({t:'mow',nr:1,tekst:t,g,im:'#'})}),[t,g,w]).then(s=>Buffer.from(s,'base64'))}
    return{G,tekst,glos,koniec,p}}catch(e){await koniec();throw e}}
/* pliki.js jest modułem bez package.json: gdy node nie wczyta go wprost, czyta się go jako dane */
async function zrodlo(){return import('data:text/javascript;base64,'+fs.readFileSync(path.join(GRA,'mowa/pliki.js')).toString('base64'))}
async function naRaz(l,ile,f){let i=0;await Promise.all(Array.from({length:ile},async(_,w)=>{while(i<l.length){const j=i++;await f(l[j],w,j)}}))}
const PROBY=Math.max(1,+ARG.proby||5),WATKI=Math.max(1,+ARG.watki||Math.min(3,os.cpus().length-1));
/* wzór postaci z 40 jej nagrań: środkowa głośność i zwykły zakres wysokości głosu w zdaniach (bez skrajnych 10% z każdej strony,
   najwyżej 4 półtony od środka) */
const plikiOsoby=(SPIS,k)=>Object.keys(SPIS[k]||{}).sort();
async function wzor(SPIS,k){const l=plikiOsoby(SPIS,k),n=Math.min(40,l.length),w=[];await naRaz(Array.from({length:n},(_,i)=>l[i*l.length/n|0]),4,async q=>{w.push(miary(await dekoduj(path.join(GLOSY_F,k,q+'.mp3'))))});const f=w.filter(m=>m.f.length>15).map(m=>m.f0).sort((a,b)=>a-b);
  return f.length<10?{gl:w.length?med(w.map(m=>m.gl)):.095}:{gl:med(w.map(m=>m.gl)),f0:med(f),od:Math.max(f[f.length*.1|0],med(f)*2**(-1/3)),do:Math.min(f[f.length*.9|0],med(f)*2**(1/3))}}
/* o ile półtonów ujęcie wypada poza zwykły zakres postaci */
const poza=(f,w)=>!w.f0||!f?0:Math.max(0,polt(w.od,f)-.5,polt(f,w.do)-.5);

async function nagraj(){const SPIS=JSON.parse(fs.readFileSync(SPIS_F,'utf8')),l=[];for(const p of PLIKI_A)for(const w of fs.readFileSync(p,'utf8').split('\n')){const s=w.trim();if(!s||s[0]==='#')continue;const [nr,kto,es]=s.split('|').map(x=>x.trim());if(!kto||!es){console.log('✗ zły wiersz:',s);continue}l.push({nr,kto:kto==='ja'?'nikt':kto,es})}
  const S=await otworz();try{const T=await S.tekst(l.map(q=>q.es)),ma=new Set(),rob=[],sa=[],licz={};l.forEach((q,i)=>{Object.assign(q,T[i]);q.plik=path.join(GLOSY_F,q.kto,q.k+'.mp3');
      const czemu=POMIJAM[q.kto]||(!S.G[q.kto]?'nie ma przepisu w GLOSY':S.G[q.kto].inny?'ma nagrania z innego modelu':SPIS[q.kto]?.[q.k]!==undefined?'już nagrane':ma.has(q.kto+q.k)?'powtórzone na liście':/[_{}$<>]/.test(q.es)?'zdanie z luką albo wstawką':'');
      if(czemu){console.log(`– ${q.nr} ${q.kto}: ${czemu}`);return}ma.add(q.kto+q.k);(fs.existsSync(q.plik)?sa:rob).push(q)});
    /* spis rośnie po każdym nagraniu: przerwane nagrywanie niczego nie psuje, a drugie uruchomienie dokończy resztę */
    const zapiszSpis=()=>{const t=SPIS_F+'.nowy';fs.writeFileSync(t,JSON.stringify(SPIS));fs.renameSync(t,SPIS_F)};
    const wpisz=(q,c)=>{const v=zlib.crc32(fs.readFileSync(q.plik))%997;(SPIS[q.kto]??={})[q.k]=c?.length?[[v,...c]]:v;zapiszSpis()};
    /* plik jest, a w spisie go brak (np. po scaleniu gałęzi): wystarczy dopisać */
    for(const q of sa){if(!ARG.sucho)wpisz(q,poczatki(await dekoduj(q.plik),q.zd));console.log(`+ ${q.nr} ${q.kto}/${q.k}.mp3 jest, ${ARG.sucho?'do dopisania':'dopisane'} do spisu`)}
    console.log(`do nagrania ${rob.length} z ${l.length}`);if(ARG.sucho||!rob.length){for(const q of rob)console.log(`  ${q.nr} ${q.kto} ${q.k} ${q.es}`);return}
    const gl={};for(const k of new Set(rob.map(q=>q.kto))){const w=gl[k]=await wzor(SPIS,k);console.log(`${k}: głośność ${w.gl.toFixed(3)}${w.f0?`, wysokość ${w.f0.toFixed(0)} Hz (${w.od.toFixed(0)}–${w.do.toFixed(0)})`:''}`)}
    const mow=await S.glos(Math.min(WATKI,rob.length));let zle=0;
    await naRaz(rob,Math.min(WATKI,rob.length),async(q,w)=>{const t=q.plik+'.nowy.mp3';try{fs.mkdirSync(path.dirname(q.plik),{recursive:true});
        /* model za każdym razem mówi trochę inaczej, a Loli zdarza się ujęcie o oktawę niższe: kto wypadnie ze swojego zakresu, mówi jeszcze raz.
           Tak samo, gdy między zdaniami nie ma przerwy: wtedy krótkie «¿Y tú?» na końcu bywa zjedzone */
        const ujecie=async(tekst,zd,ile)=>{let naj=null,nr=0;while(nr<ile&&!(naj?.zle===0)){nr++;const x=await zWav(await mow(tekst,S.G[q.kto],w)),f0=miary(x).f0,ton=poza(f0,gl[q.kto]),pr=przerwy(x,zd),zle=ton+(pr?0:20);if(!naj||zle<naj.zle)naj={zle,ton,pr,f0,x}}return{...naj,nr}};
        let naj=await ujecie(q.cz,q.zd,PROBY),x=naj.x,c=[],zloz='';
        /* uparcie zlewa zdania: każde mówi osobno, a plik powstaje z dobrych ujęć */
        if(!naj.pr){const l=[];for(const d of q.zd)l.push(await ujecie(d,[d],PROBY));const k=[cisza(1100)];let n=1100;l.forEach((u,i)=>{const y=przytnij(u.x),g=.1/glosnosc(y);if(i){k.push(cisza(PAUZA*SR/100-1600));n+=k.at(-1).length;c.push(Math.round((n+400)/SR*100))}k.push(y.map(p=>p*g));n+=y.length});x=zlacz([...k,cisza(2300)]);naj={...l[0],ton:Math.max(...l.map(u=>u.ton)),nr:naj.nr};zloz=', złożone ze zdań'}
        else if(naj.pr.length)[x,c]=rozsun(x,naj.pr);
        if(naj.ton>3)throw Error(`głos poza zakresem postaci o ${naj.ton.toFixed(1)} półtonu (${naj.f0.toFixed(0)} Hz)`);await naMp3(x,gl[q.kto].gl,t);const nr=naj.nr;const y=await dekoduj(t),s=y.length/SR,zn=q.cz.replace(/[^\p{L}\d]/gu,'').length;
        /* za krótkie albo za długie nagranie zwykle znaczy zgubione lub powtórzone słowa */
        if(s<.3||zn/s>24||(s-.3*(q.zd.length-1))*(zn>12?6:2)>zn)throw Error(`podejrzana długość: ${s.toFixed(2)} s na ${zn} liter`);
        fs.renameSync(t,q.plik);wpisz(q,c);licz[q.kto]=(licz[q.kto]||0)+1;console.log(`✓ ${q.nr} ${q.kto}/${q.k}.mp3 ${s.toFixed(2)} s, ${naj.f0.toFixed(0)} Hz${nr>1?`, ujęć ${nr}`:''}${zloz}${c.length?', zdania od '+c.map(y=>(y/100).toFixed(2)).join(', '):''}  ${q.es}`)}
      catch(e){zle++;fs.rmSync(t,{force:true});console.log(`✗ ${q.nr} ${q.kto}: ${e.message}  ${q.es}`)}});
    console.log('WYNIK',Object.entries(licz).map(([k,n])=>k+' '+n).join(', ')||'nic',zle?`; nie wyszło ${zle}`:'');if(zle)process.exitCode=1}finally{await S.koniec()}}

/* zdania, które mają już nagranie: tekst kwestii stoi tylko w plikach gry, więc szuka się go po kluczu */
async function porownaj(){const SPIS=JSON.parse(fs.readFileSync(SPIS_F,'utf8')),ile=+ARG.ile||3,kto=ARG.porownaj==='1'?Object.keys(SPIS):ARG.porownaj.split(','),S=await otworz();try{
    const t=new Set();for(const f of fs.readdirSync(GRA))if(f.endsWith('.js'))for(const m of fs.readFileSync(path.join(GRA,f),'utf8').matchAll(/'((?:[^'\\\n]|\\.){12,110})'|"([^"\\\n]{12,110})"/g)){const z=(m[1]||m[2]).replace(/\\'/g,"'");if(/^[¿¡A-ZÁÉÍÓÚÑ]/.test(z)&&/[.!?…]$/.test(z)&&!/[_{}$<>«]/.test(z))t.add(z)}
    const l=[...t],T=await S.tekst(l),poK=new Map(T.map((q,i)=>[q.k,{...q,es:l[i]}])),rob=[],odn={};
    for(const k of kto){if(!SPIS[k]||!S.G[k]){console.log(k,'pominięte: brak nagrań albo przepisu');continue}const ma=plikiOsoby(SPIS,k).filter(q=>poK.has(q)&&poK.get(q).cz.length>=25&&poK.get(q).cz.length<=80);for(let i=0;i<Math.min(ile,ma.length);i++){const q=ma[(i+.5)*ma.length/Math.min(ile,ma.length)|0];rob.push({kto:k,q,...poK.get(q)})}
      /* tło: inne nagrania tej postaci, żeby było widać, ile waha się sam stary głos */const w=plikiOsoby(SPIS,k),o=[];for(let i=0;i<24;i++)o.push(miary(await dekoduj(path.join(GLOSY_F,k,w[(i+.5)*w.length/24|0]+'.mp3'))));const d=o.filter(m=>m.s>.9&&m.f0);odn[k]={f0:med(d.map(m=>m.f0)),widmo:d[0].widmo.map((_,i)=>sr(d.map(m=>m.widmo[i]))),rozrzut:med(d.map(m=>Math.abs(polt(m.f0,med(d.map(z=>z.f0)))))),gl:med(o.map(m=>m.gl))}}
    const mow=await S.glos(Math.min(WATKI,rob.length)),kat=ARG.zapisz||fs.mkdtempSync(path.join(os.tmpdir(),'villaluna-proba-'));fs.mkdirSync(kat,{recursive:true});
    await naRaz(rob,Math.min(WATKI,rob.length),async(r,w)=>{const p=path.join(kat,`${r.kto}-${r.q}.mp3`);await naMp3(await zWav(await mow(r.cz,S.G[r.kto],w)),odn[r.kto].gl,p);r.n=miary(await dekoduj(p));r.s0=miary(await dekoduj(path.join(GLOSY_F,r.kto,r.q+'.mp3')));
      const o=poczatki(await dekoduj(path.join(GLOSY_F,r.kto,r.q+'.mp3')),r.zd),v=[SPIS[r.kto][r.q]].flat()[0];r.pod=Array.isArray(v)&&v.length===r.zd.length?[v.slice(1),o]:null});
    console.log('postać    wysokość stara→nowa (półtony)   czas stary→nowy (tempo)   widmo nowe–stare dB   zdanie');
    for(const k of Object.keys(odn)){const m=rob.filter(r=>r.kto===k);for(const r of m)console.log(`${k.padEnd(9)} ${r.s0.f0.toFixed(0)}→${r.n.f0.toFixed(0)} Hz (${polt(r.n.f0,r.s0.f0).toFixed(1)})   ${r.s0.s.toFixed(2)}→${r.n.s.toFixed(2)} s (×${(r.s0.s/r.n.s).toFixed(2)})   ${odl(r.n.widmo,r.s0.widmo).toFixed(1)}   ${r.es}`);
      const sw=l=>l[0].widmo.map((_,i)=>sr(l.map(z=>z.widmo[i]))),N=sw(m.map(r=>r.n)),St=sw(m.map(r=>r.s0)),inni=Object.keys(odn).filter(x=>x!==k).map(x=>[odl(N,odn[x].widmo),x]).sort((a,b)=>a[0]-b[0])[0];
      console.log(`  = ${k}: wysokość ${med(m.map(r=>polt(r.n.f0,r.s0.f0))).toFixed(1)} półt. (stare nagrania wahają się o ${odn[k].rozrzut.toFixed(1)}), tempo ×${med(m.map(r=>r.s0.s/r.n.s)).toFixed(2)}, widmo średnie ${odl(N,St).toFixed(1)} dB od starych tych samych zdań${inni?`; najbliższa inna postać ${inni[1]} ${inni[0].toFixed(1)} dB`:''}`)}
    const pod=rob.filter(r=>r.pod);if(pod.length)console.log('początki zdań, spis / wykryte:',pod.map(r=>`${r.pod[0]} / ${r.pod[1]}`).join('; '));console.log('nowe pliki do posłuchania:',kat)}finally{await S.koniec()}}
(ARG.porownaj?porownaj():PLIKI_A.length?nagraj():Promise.reject(Error('podaj plik z listą albo --porownaj=postać,…'))).catch(e=>{console.error('nagraj:',e.message);process.exit(1)});
