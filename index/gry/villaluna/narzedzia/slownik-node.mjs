/* Słownik i Rozum gry w samym Node, bez przeglądarki: te same słowa, które zbiera gra.js (lista czytana z jej źródła), tylko bez nazw rzeczy
   stojących w świecie (X.cele). Zmienna ROZUMIE=ścieżka bierze inną wersję rozumie.js, do porównań przed i po zmianie. */
import fs from 'node:fs';import {registerHooks} from 'node:module';import {fileURLToPath,pathToFileURL} from 'node:url';
export const GRA=new URL('../',import.meta.url),czytaj=p=>fs.readFileSync(fileURLToPath(new URL(p,GRA)),'utf8');
registerHooks({resolve:(s,c,n)=>s==='three'?{url:new URL('vendor/three.module.min.js',GRA).href,shortCircuit:true}:n(s,c)});
/* atrapa strony: moduły gry rysują przy wczytywaniu, tu nic z tego nie wynika */
const nic=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?h=>h==='string'?'WebGL 2.0':0:k===Symbol.iterator?function*(){}:k==='length'?0:k==='data'?new Uint8ClampedArray(4*2048*2048):nic(),apply:()=>nic(),construct:()=>nic(),set:()=>true}),W=globalThis;
Object.assign(W,{document:nic(),window:W,matchMedia:()=>({matches:false,addEventListener(){}}),localStorage:{getItem:()=>null,setItem(){}},addEventListener(){},devicePixelRatio:1,innerWidth:800,innerHeight:600,location:{search:'',hash:'',href:'',hostname:''}});
const warn=console.warn;console.warn=()=>{};
const gra=czytaj('gra.js'),i0=gra.indexOf('const Slownik=stworzSlownik('),arg=gra.slice(i0,gra.indexOf(".filter(q=>typeof q[0]==='string'",i0)),skad={};
for(const m of gra.matchAll(/import\s*\{([^}]*)\}\s*from\s*'(\.\/[^']+)'/g))for(const x of m[1].split(',')){const [a,b]=x.trim().split(/\s+as\s+/);skad[b||a]=[m[2],a]}
const wez=async n=>{const [p,a]=skad[n];return(await import(new URL(p,GRA)))[a]};
for(const p of ['wspolne/fabula-dane.js','wspolne/slowka.js'])try{(0,eval)(czytaj(p))}catch(e){warn('bez',p,e.message)}
const pary=[];for(const n of new Set(arg.match(/\b(SLOWA_\w+|CZASOWNIKI|WYRAZENIA|RZECZY|NARZEDZIA|PLONY)\b/g)))try{const v=await wez(n);pary.push(...(typeof v==='function'?v():Object.values(v)).filter(Array.isArray))}catch(e){warn('bez',n,e.message)}
const PLSL={};for(const l of Object.values(W.SLOWKA||{}))for(const s of l)PLSL[s[0]]=s[1];pary.push(...(W.FABULA?.slowa||[]).map(h=>[h.es,PLSL[h.es]||h.pl]),...Object.entries(PLSL));
export const LUDZIE=await wez('LUDZIE');const IH=await wez('IMIONA_HISTORII').catch(()=>({}));
const {stworzSlownik}=await import(new URL('slownik.js',GRA));
export const Slownik=stworzSlownik(()=>pary.filter(q=>typeof q[0]==='string'&&typeof q[1]==='string'),{...IH,bruno:['Bruno','pies Quique'],...Object.fromEntries(Object.values(LUDZIE).flatMap(l=>l.i.split(' ').map(x=>[x.toLowerCase(),l]).filter(([x])=>!['la','el','tía'].includes(x))).map(([x,l])=>[x,[l.i,'imię: '+l.pl]]))});
const {stworzRozumienie}=await import(process.env.ROZUMIE?pathToFileURL(process.env.ROZUMIE).href:new URL('rozumie.js',GRA));
export const Rozum=stworzRozumienie({Slownik,LUDZIE});
/* rozpoznawanie pytań z pytania.js; czego nie da się podstawić, liczy się jako nierozpoznane */
const {stworzPytania}=await import(new URL('pytania.js',GRA));const npc=Object.fromEntries(Object.keys(LUDZIE).map(k=>[k,{x:0,z:0}]));
const Pytania=stworzPytania({dz:()=>3,Slownik,LUDZIE,npc,ja:{x:0,z:0},cele:()=>[],h:()=>11,lubi:()=>2,naHiszp:s=>Slownik.naHiszp(s),drzwi:()=>[0,0],domRosy:()=>({x:0,z:0}),dop:()=>[],mam:()=>false,nazywa:()=>null,pogoda:()=>null});
export const pewne=(id,t)=>{try{return Pytania.pewne(id,t)}catch{return{gl:0,temat:0}}};
console.warn=warn;
