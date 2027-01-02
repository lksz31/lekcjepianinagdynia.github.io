/* Głos na żywo w osobnym wątku: z tekstu robi dźwięk tym samym modelem, którym nagrano kwestie mieszkańców. Wszystko liczy się
   na urządzeniu. Model pobiera się raz i zostaje w pamięci przeglądarki. */
import * as ort from './ort.wasm.min.mjs';
import {PLIKI,ADRES,RAZEM} from './pliki.js';
const SKLAD='villaluna-mowa-1',wyslij=(t,o={},p=[])=>postMessage({t,...o},p),SR=44100,KAW=3072;
let S=null,IDX=null,TTL=null,DP=null,kroki=8,ostatni=0,kolej=Promise.resolve();
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
function zB64(t){const a=t.indexOf('"')+1,b=t.lastIndexOf('"'),s=t.slice(a,b);if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);const w=atob(s),u=new Uint8Array(w.length);for(let i=0;i<w.length;i++)u[i]=w.charCodeAt(i);return u}
async function kawalek([,p,n,suma],skl){const kl=new URL('kawalek/'+p,self.location.href).href;try{const r=await skl?.match(kl);if(r){const b=new Uint8Array(await r.arrayBuffer());if(b.length===n)return b}}catch{}
  const r=await fetch(ADRES(p));if(!r.ok)throw Error('mowa '+r.status);const b=p==='ort'?new Uint8Array(await r.arrayBuffer()):zB64(await r.text());
  if(b.length!==n||hex(await crypto.subtle.digest('SHA-256',b))!==suma)throw Error('mowa: zły plik '+p);try{await skl?.put(kl,new Response(b))}catch{}return b}
async function wczytaj(){let skl=null;try{skl=await caches.open(SKLAD)}catch{}
  const l=PLIKI.map((q,i)=>({q,i,b:null}));let mam=0,nast=0;const watek=async()=>{while(nast<l.length){const o=l[nast++];o.b=await kawalek(o.q,skl);mam+=o.b.length;wyslij('postep',{p:Math.min(99,mam/RAZEM*100|0)})}};await Promise.all([watek(),watek(),watek()]);
  const M={};for(const o of l)(M[o.q[0]]??=[]).push(o);const zloz=n=>{const k=M[n];delete M[n];if(k.length===1)return k[0].b;const u=new Uint8Array(k.reduce((s,o)=>s+o.b.length,0));let m=0;for(const o of k){u.set(o.b,m);m+=o.b.length;o.b=null}return u};
  ort.env.wasm.numThreads=1;ort.env.wasm.wasmBinary=zloz('wasm');ort.env.wasm.wasmPaths={mjs:new URL('ort-wasm-simd-threaded.mjs',import.meta.url).href};ort.env.logLevel='error';
  const vb=zloz('voice');TTL=new Float32Array(vb.buffer.slice(vb.byteOffset+48,vb.byteOffset+48+10*50*256*4));DP=new Float32Array(vb.buffer.slice(vb.byteOffset+48+10*50*256*4,vb.byteOffset+48+10*50*256*4+10*128*4));const ib=zloz('unicode_indexer');IDX=new Int32Array(ib.buffer.slice(ib.byteOffset,ib.byteOffset+ib.length));
  S={};for(const n of ['duration_predictor','text_encoder','vector_estimator','vocoder'])S[n]=await ort.InferenceSession.create(zloz(n),{executionProviders:['wasm'],graphOptimizationLevel:'all'});
  /* próba na sucho: czy to urządzenie zdąży; za wolnemu zostają nagrania i zwykły głos */
  await powiedz('Hola.',{w:[[0,1]],p:1,tempo:1});const t0=performance.now(),x=await powiedz('Buenos días, ¿qué tal estás hoy?',{w:[[0,1]],p:1,tempo:1},4);const r4=(performance.now()-t0)/1000/(x.length/SR);kroki=r4<.35?8:r4<.6?6:r4<.85?5:4;wyslij('gotowe',{rtf:+(r4*kroki/4).toFixed(2),kroki})}
/* kod liter: rozłożone znaki, jak przy nagraniach */
const czysc=t=>t.replace(/[«»“”„]/g,'"').replace(/[—–]/g,'-').normalize('NFKD').replace(/\s+/g,' ').trim();
function litery(t,j='es'){t=czysc(t);if(!/[.!?;:,'"…]$/.test(t))t+='.';return[...`<${j}>${t}</${j}>`].map(c=>IDX[c.charCodeAt(0)]).filter(i=>i>=0)}
/* nastroje zdania z imieniem: tempo, wysokość w półtonach, jasność w dB (głośne mówienie ma więcej wysokich tonów), głośność */
const STYL={zwykle:{sila:.11},wola:{tempo:.9,pol:1.2,jasno:5,sila:.15},smutno:{tempo:.88,pol:-.8,sila:.085},wesolo:{tempo:1.03,pol:.8,sila:.12}};
/* w którym miejscu kodu stoi imię */
const gdzieImie=(t,im)=>{const c=czysc(t),i=czysc(im),a=c.indexOf(i);if(a<0)return null;const ile=s=>[...s].filter(q=>IDX[q.charCodeAt(0)]>=0).length;return[4+ile(c.slice(0,a)),4+ile(c.slice(0,a+i.length))]};
const styl=(T,n,w)=>{const o=new Float32Array(n);for(const [i,m] of w)for(let k=0;k<n;k++)o[k]+=T[i*n+k]*m;return o};
let z=123456789;const los=()=>(z=Math.imul(z^z>>>15,2246822519)^z<<7,z^=z>>>13,(z>>>0)/4294967296),norm=()=>Math.sqrt(-2*Math.log(los()+1e-9))*Math.cos(6.2831853*los());
/* im: polskie imię w hiszpańskim zdaniu. Całe zdanie powstaje naraz, jednym głosem i z jedną melodią; tekst koduje się dwa razy, jako hiszpański
   i jako polski, i z polskiego bierze się tylko litery imienia */
async function powiedz(t,g,kr=kroki,im,s={}){const T=(ty,d,k)=>new ort.Tensor(ty,d,k),l=litery(t),n=l.length,ids=T('int64',BigInt64Array.from(l,BigInt),[1,n]),tm=T('float32',new Float32Array(n).fill(1),[1,1,n]),st=T('float32',styl(TTL,12800,g.w),[1,50,256]),sd=T('float32',styl(DP,128,g.w),[1,8,16]);
  const du=Math.max(.35,(await S.duration_predictor.run({text_ids:ids,style_dp:sd,text_mask:tm})).duration.data[0]/(1.05*(g.tempo||1)*(s.tempo||1)/(g.p||1))),emb=(await S.text_encoder.run({text_ids:ids,style_ttl:st,text_mask:tm})).text_emb,gi=im&&gdzieImie(t,im),N=Math.ceil(du*SR/KAW),lm=T('float32',new Float32Array(N).fill(1),[1,1,N]);
  if(gi){const lp=litery(t,'pl'),e2=(await S.text_encoder.run({text_ids:T('int64',BigInt64Array.from(lp,BigInt),[1,n]),style_ttl:st,text_mask:tm})).text_emb,K=emb.dims[1];for(let k=0;k<K;k++)for(let i=gi[0];i<gi[1];i++)emb.data[k*n+i]=e2.data[k*n+i]}
  let x=new Float32Array(144*N);for(let i=0;i<x.length;i++)x[i]=norm();x=T('float32',x,[1,144,N]);for(let k=0;k<kr;k++)x=(await S.vector_estimator.run({noisy_latent:x,text_emb:emb,style_ttl:st,latent_mask:lm,text_mask:tm,current_step:T('float32',[k],[1]),total_step:T('float32',[kr],[1])})).denoised_latent;
  return(await S.vocoder.run({latent:x})).wav_tts.data.slice(0,du*SR|0)}
/* równa głośność i bez ciszy na brzegach; .10 to środkowa głośność nagrań mieszkańców w tej samej mierze */
function wyrownaj(x,st={}){if(st.jasno){/* wysokie tony trochę mocniej */const q=Math.exp(-2*Math.PI*1500/SR),w=10**(st.jasno/20);let l=0;x=Float32Array.from(x,v=>(l=(1-q)*v+q*l)+(v-l)*w)}let a=0,b=x.length-1;const pr=.006;while(a<b&&Math.abs(x[a])<pr)a++;while(b>a&&Math.abs(x[b])<pr)b--;a=Math.max(0,a-1500);b=Math.min(x.length,b+3500);const y=x.slice(a,b);let s=0,n=0,m=0;for(const v of y){const q=Math.abs(v);if(q>.02){s+=v*v;n++}if(q>m)m=q}const g=Math.min((st.sila||.1)/Math.sqrt(s/(n||1)+1e-9),.97/(m||1));for(let i=0;i<y.length;i++)y[i]*=g;for(let i=0;i<300&&i<y.length;i++){y[i]*=i/300;y[y.length-1-i]*=i/300}return y}
/* wysokość głosu w Hz (środkowa z okien co 20 ms); 0, gdy za mało dźwięku */
function wysokosc(x){const d=new Float32Array(x.length/4|0),W=512,sr=SR/4,a=sr/420|0,b=sr/65|0,f=[];for(let i=0;i<d.length;i++)d[i]=(x[i*4]+x[i*4+1]+x[i*4+2]+x[i*4+3])/4;
  for(let o=0;o+W*2<d.length;o+=220){let e=0;for(let i=0;i<W;i++)e+=d[o+i]**2;if(e<W*.0004)continue;const r=[];let m=0;for(let t=a;t<=b;t++){let s=0,q=0;for(let i=0;i<W;i++){s+=d[o+i]*d[o+i+t];q+=d[o+i+t]**2}r[t]=s/Math.sqrt(e*q+1e-9);m=Math.max(m,r[t])}if(m<.75)continue;let t=a;while(t<b&&!(r[t]>=m*.93&&r[t]>=(r[t-1]??-1)&&r[t]>=(r[t+1]??-1)))t++;f.push(sr/t)}
  return f.length>7?f.sort((p,q)=>p-q)[f.length>>1]:0}
function wav(x,sr){const b=new DataView(new ArrayBuffer(44+x.length*2)),s=(o,t)=>{for(let i=0;i<t.length;i++)b.setUint8(o+i,t.charCodeAt(i))};s(0,'RIFF');b.setUint32(4,36+x.length*2,true);s(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,sr,true);b.setUint32(28,sr*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);s(36,'data');b.setUint32(40,x.length*2,true);for(let i=0;i<x.length;i++)b.setInt16(44+i*2,Math.max(-1,Math.min(1,x[i]))*32767,true);return b.buffer}
onmessage=({data:d})=>{if(d.t==='wczytaj')wczytaj().catch(e=>wyslij('blad',{b:String(e?.message||e).slice(0,200)}));
  else if(d.t==='od')ostatni=d.nr;/* wszystko starsze jest już niepotrzebne */
  else if(d.t==='mow')kolej=kolej.then(async()=>{if(d.nr<ostatni)return wyslij('mowa',{nr:d.nr,a:null});const t0=performance.now();try{const s=STYL[d.styl]||{},p=(d.g.p||1)*2**((s.pol||0)/12),ujecie=async()=>wyrownaj(await powiedz(d.tekst,d.g,d.im?Math.max(8,kroki):kroki,d.im,s),s);let x=await ujecie();/* d.f0: zwykła wysokość postaci, której głos czasem spada o oktawę; wtedy jedno drugie ujęcie i zostaje wyższe */if(d.f0){const h=wysokosc(x)*p;if(h&&h<d.f0*.75){const y=await ujecie();if(wysokosc(y)*p>h)x=y}}const a=wav(x,Math.round(SR*p));wyslij('mowa',{nr:d.nr,a,ms:Math.round(performance.now()-t0),s:+(x.length/SR/p).toFixed(2)},[a])}catch(e){wyslij('mowa',{nr:d.nr,a:null,b:String(e?.message||e).slice(0,200)})}})};
