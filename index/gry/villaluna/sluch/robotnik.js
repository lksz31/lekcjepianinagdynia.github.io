/* Słuch gry w osobnym wątku: rozpoznaje hiszpańską mowę na urządzeniu, niczego nigdzie nie wysyła.
   Pierwsze przejście słucha na bieżąco i zna zdania z listy zdania.txt; drugie, na życzenie, porównuje to samo nagranie
   tylko z odpowiedziami, które są akurat do wyboru. */
importScripts('vosk.js');
const WERSJA='1',SKLAD='villaluna-sluch-'+WERSJA;let V=null,M=null,og=null,sr=0,zdania='',adr=0,ile=0,akt=0,buf=[],dl=0,ost=null,cz='';
const wyslij=(t,o)=>postMessage({t,...o});
/* model ściąga się raz i zostaje w pamięci przeglądarki */
async function plik(u){u=new URL(u,self.location.href).href+'?v='+WERSJA;let c=null;try{for(const k of await caches.keys())if(/^villaluna-sluch-/.test(k)&&k!==SKLAD)await caches.delete(k);c=await caches.open(SKLAD);const r=await c.match(u);if(r)return new Uint8Array(await r.arrayBuffer())}catch{}
  const r=await fetch(u);if(!r.ok)throw Error('sluch '+r.status);const n=+r.headers.get('content-length')||27.5e6,l=[],rd=r.body.getReader();let m=0,p0=-1;for(;;){const{done,value}=await rd.read();if(done)break;l.push(value);m+=value.length;const p=Math.min(99,m/n*100|0);if(p!==p0){p0=p;wyslij('postep',{p})}}
  const w=new Uint8Array(m);let o=0;for(const x of l){w.set(x,o);o+=x.length}l.length=0;try{await c?.put(u,new Response(w.slice()))}catch{}return w}
const sprzatnij=d=>{for(const f of V.FS.readdir(d)){if(f==='.'||f==='..')continue;const p=d+'/'+f;if(V.FS.isDir(V.FS.stat(p).mode)){sprzatnij(p);V.FS.rmdir(p)}else V.FS.unlink(p)}};
async function wczytaj(){const [w,z]=await Promise.all([plik('es.tar.gz'),/* lista zdań zmienia się częściej niż model, dlatego ma własny numer */fetch('zdania.txt?v=36').then(r=>r.text())]);V=await LoadVosk();V.SetLogLevel(-1);V.FS.mkdir('/m');V.FS.writeFile('/m/downloaded.tar.gz',w);V.FS.writeFile('/m/downloaded.ok','');await V.downloadAndExtract('es.tar.gz','/m');M=new V.Model('/m');try{sprzatnij('/m')}catch{}
  const l=[];for(const x of z.split('\n')){const [a,n]=x.split('|');for(let i=0;i<(+n||1);i++)l.push(a)}l.push('[unk]');zdania=JSON.stringify(l);wyslij('gotowe',{ram:V.HEAPU8.length})}
function nowy(r){if(og&&r===sr)return;og?.delete();sr=r;og=new V.Recognizer(M,sr,zdania)}
function podaj(r,a){if(a.length*4>ile){if(adr)V._free(adr);ile=a.length*4;adr=V._malloc(ile)}V.HEAPF32.set(a,adr/4);return r.AcceptWaveform(adr,a.length)}
/* model nie zna słów «señálame», «túmbate», «cumulonimbo» i «cirro»: na liście stoją rozdzielone albo jako podobne znane słowo */
const goly=t=>(t||'').replace(/\[unk\]|<unk>/g,' ').replace(/\s+/g,' ').trim().replace(/\bseñala me\b/g,'señálame').replace(/\bcúmulo nimbo\b/g,'cumulonimbo').replace(/\b(el|un|los|unos) ciro\b/g,'$1 cirro').replace(/\btumba te\b/g,'túmbate');
/* koniec wypowiedzi; samo milczenie się nie liczy */
function koniec(j){const c=JSON.parse(j).text||'',t=goly(c),obce=(c.match(/\[unk\]|<unk>/g)||[]).length,obcych=obce/Math.max(1,obce+(t?t.split(' ').length:0));cz='';if(t){ost=buf;buf=[];dl=0;wyslij('kon',{nr:akt,tekst:t,obce:obcych})}else{if(obce)wyslij('obce',{nr:akt});while(dl>sr*.6&&buf.length>1)dl-=buf.shift().length}}
onmessage=async({data:d})=>{try{
  if(d.t==='wczytaj')await wczytaj();
  else if(d.t==='start'){nowy(d.sr);og.FinalResult();akt=d.nr;buf=[];dl=0;cz=''}
  else if(d.t==='stop'){if(akt)og.FinalResult();akt=0;buf=[];dl=0}
  else if(d.t==='dzw'){if(!akt)return;/* Kaldi liczy w skali 16 bitów */for(let i=0;i<d.a.length;i++)d.a[i]*=32768;buf.push(d.a);dl+=d.a.length;while(dl>sr*14)dl-=buf.shift().length;if(podaj(og,d.a))koniec(og.Result());else{const p=goly(JSON.parse(og.PartialResult()).partial);if(p!==cz){cz=p;if(p)wyslij('cz',{nr:akt,tekst:p})}}}
  else if(d.t==='pusc'){if(akt)koniec(og.FinalResult())}
  else if(d.t==='drugi'){let o={tekst:'',pew:0};if(ost&&d.slowa.length){const r=new V.Recognizer(M,sr,JSON.stringify([...d.slowa,'[unk]']));r.SetWords(true);for(const a of ost)podaj(r,a);const j=JSON.parse(r.FinalResult()),w=(j.result||[]);r.delete();const g=w.filter(x=>!/unk/.test(x.word));o={tekst:goly(j.text),pew:w.length?g.reduce((s,x)=>s+x.conf,0)/w.length:0}}wyslij('drugi',{nr:d.nr,...o})}
}catch(e){wyslij('blad',{b:String(e&&e.message||e).slice(0,200)})}};
