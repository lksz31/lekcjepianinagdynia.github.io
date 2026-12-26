/* Czy mikrofon słyszy ciche mówienie: nagranie z glosy/ jest ściszane i mieszane z szumem, a próg głosu ma wskazać mowę, nie szum.
   node narzedzia/mikrofon.mjs [stary]   (potrzebny ffmpeg) */
import {execFileSync} from 'node:child_process';import {readdirSync} from 'node:fs';import {stworzProg} from '../prog-glosu.js';
const K=new URL('..',import.meta.url).pathname,SR=48000,F=4096;
const wez=f=>{const b=execFileSync('ffmpeg',['-v','error','-i',f,'-ac','1','-ar',SR,'-f','f32le','-'],{maxBuffer:1e9});return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
const glosy=['ines','kram','ladron'].flatMap(o=>readdirSync(K+'glosy/'+o).filter(f=>/mp3$/.test(f)).slice(20,24).map(f=>wez(K+`glosy/${o}/${f}`))).filter(a=>a.length>SR);
const rms=a=>{let s=0,n=0;for(const x of a)if(Math.abs(x)>.01){s+=x*x;n++}return Math.sqrt(s/n)};let zi=7;const los=()=>(zi=(zi*16807)%2147483647)/2147483647*2-1;
/* rodzaje szumu: równy, wentylator z buczeniem, klawiatura */
const SZUMY={pokoj:()=>{let p=0;return()=>p=p*.9+los()*.3},wiatrak:()=>{let p=0,i=0;return()=>{i++;p=p*.97+los()*.2;return p+.5*Math.sin(i/SR*6.283*100)+.2*Math.sin(i/SR*6.283*200)}},klawisze:()=>{let e=0,i=0;return()=>{if(++i%9600===0)e=8+4*los();e*=.9992;return los()*(e+.25)}}};
/* dotychczasowy sposób, dla porównania */
function stary(){let szum,mowi=0,ogon=0,ile=0;const przed=[];return{tlem(a){let s=0;for(let i=0;i<a.length;i+=4)s+=a[i]*a[i];const db=20*Math.log10(Math.sqrt(s*4/a.length)+1e-6),w={db,ida:[]};szum=szum===undefined?Math.min(db,-45):szum+(db<szum?(db-szum)*.3:Math.min(.05,(db-szum)*.02));if(db>szum+9){if(!mowi){mowi=1;ile=0;w.ida=przed.splice(0);w.pocz=true}ogon=0}if(!mowi){przed.push(a);if(przed.length>5)przed.shift();return w}ile++;w.ida.push(a);if(db<=szum+7&&(ogon+=F/SR)>.7||ile*F/SR>12){mowi=0;w.kon=db}return w}}}
const nowy=process.argv[2]==='stary'?stary:stworzProg;let zle=0;
for(const [ns,f] of Object.entries(SZUMY)){const w=[];
  /* sam szum przez minutę: ile razy gra uzna go za mowę */
  {const p=nowy(),s=f();let n=0;for(let i=0;i<60*SR/F;i++){const a=new Float32Array(F);for(let j=0;j<F;j++)a[j]=s()*.0042;if(p.tlem(a,SR).pocz)n++}w.push(`sam szum: ${n}×`);if(ns!=='klawisze'&&n>2&&nowy!==stary)zle++}
  for(const dB of [-34,-40,-44,-48,-52]){let ok=0,ile=0,ucz=0;for(const g of glosy){const p=nowy(),s=f(),q=10**(dB/20)/rms(g),cisza=2*SR,N=(cisza*2+g.length)/F|0,poszlo=new Uint8Array(N);const mowa=new Uint8Array(N);
      for(let i=0;i<N;i++){const a=new Float32Array(F);let e=0;for(let j=0;j<F;j++){const x=(g[i*F+j-cisza]||0);e+=x*x;a[j]=x*q+s()*.0042}mowa[i]=Math.sqrt(e/F)>rms(g)*.12;const r=p.tlem(a,SR);for(let k=0;k<r.ida.length;k++)poszlo[i-k]=1}
      for(let i=0;i<N;i++)if(mowa[i]){ile++;ok+=poszlo[i]}}const u=ok/ile*100;w.push(`${dB} dB: ${u.toFixed(0)}%`);if(nowy!==stary&&ns==='pokoj'&&dB>=-48&&u<88)zle++}
  console.log(ns.padEnd(9),w.join('  '))}
console.log(zle?'BŁĘDY: '+zle:'w porządku');process.exitCode=zle?1:0;
