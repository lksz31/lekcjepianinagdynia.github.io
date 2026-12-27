/* Test startowy: czy gra wstaje i działa po scaleniu. Uruchom w dowolnym folderze: node index/gry/villaluna/narzedzia/start.cjs [telefon]
   Potrzebuje Node i Playwright z Chromium. Kończy kodem 1 przy błędzie strony, brakującym pliku albo gdy gra nie wstanie. */
const http=require('http'),fs=require('fs'),path=require('path'),{chromium,devices}=require('playwright');
const KORZEN=path.resolve(__dirname,'../../../..'),TYPY={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp3':'audio/mpeg','.woff2':'font/woff2','.wasm':'application/wasm'};
const serwer=http.createServer((q,r)=>{let p=path.join(KORZEN,decodeURIComponent(q.url.split('?')[0]));if(!p.startsWith(KORZEN)){r.writeHead(403);return r.end()}if(p.endsWith(path.sep)||fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TYPY[path.extname(p)]||'application/octet-stream'});r.end(d)})});
(async()=>{await new Promise(f=>serwer.listen(0,'127.0.0.1',f));const adres=`http://127.0.0.1:${serwer.address().port}/index/gry/villaluna/`,zle=[],t0=Date.now(),mow=t=>console.log(`${((Date.now()-t0)/1000).toFixed(0)}s ${t}`);
  const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),tel=process.argv.includes('telefon');
  const c=await b.newContext(tel?{...devices['Pixel 7'],deviceScaleFactor:1}:{viewport:{width:960,height:540}}),p=await c.newPage();
  p.on('pageerror',e=>zle.push('błąd strony: '+String(e.stack||e).slice(0,400)));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))zle.push('konsola: '+m.text().slice(0,300))});
  p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(adres.slice(0,-21)))zle.push(`${r.status()} ${r.url()}`)});
  await p.addInitScript(()=>{Element.prototype.requestPointerLock=undefined;Object.assign(window,{BEZ_TEMPA:1,RECZNIE:1,BEZ_FILMU:1})});
  try{await p.goto(adres);await p.waitForFunction(()=>window.VILLA,null,{timeout:150000,polling:300});mow('gra wczytana');
    const w=await p.evaluate(()=>{const V=VILLA;Object.assign(V.P,{intro:2,narz:['mano','camara'],wyg:{},imie:'Ola'});document.getElementById('jade').click();V.krok(5);V.ja.siedzi=false;const o=[];
      /* dzień i noc po kawałku, z chodzącymi mieszkańcami */for(const h of [8,13,18.5,22.5,3]){V.S().h=h;V.krok(40,.1);o.push(`${h}:00 ${Object.values(V.npc).filter(n=>isFinite(n.x)&&isFinite(n.z)).length} osób`)}
      V.S().h=11;V.krok(10);V.zagadaj('paco');V.krok(4);const roz=!document.getElementById('mowa').hidden;V.zamknij();/* kliknięte słowo dostaje tłumaczenie: słownik buduje się dopiero przy pierwszym kliknięciu */const slowa=['pan','cerrojo','trasera','voy','casas'].filter(t=>!V.Slownik.znajdz(t).length);V.rysuj();
      /* kopalnia z kilofem w łapie: jedyne miejsce, w którym w pojedynkę widać własną postać z narzędziem */V.P.narz=['mano','camara','pico'];const J=V.W.JAMA;Object.assign(V.ja,{x:J.x+Math.sin(J.k)*3,z:J.z+Math.cos(J.k)*3,k:J.k+Math.PI});V.ja.y=V.W.grunt(V.ja.x,V.ja.z);V.krok(4);const of=V.oferta();if(of)V.uzyj(of);V.krok(4);
      return{o,roz,slowa,npc:Object.keys(V.npc).length}});
    /* wejście jest przez chwilę ciemności */await p.waitForFunction(()=>VILLA.ja.jask,null,{timeout:15000,polling:200}).catch(()=>{});w.kop=await p.evaluate(()=>{const V=VILLA;V.krok(20);for(let i=0;i<9;i++){const l=V.oferta();if(l&&l.czyn!=='Sal de la mina')V.uzyj(l);V.krok(10)}V.rysuj();return!!V.ja.jask});
    mow(w.o.join(', '));if(w.slowa.length)zle.push('słownik nie zna: '+w.slowa);if(!w.roz)zle.push('rozmowa z Paco się nie otwiera');if(!w.kop)zle.push('do kopalni nie da się wejść');if(w.o.some(x=>!x.endsWith(` ${w.npc} osób`)))zle.push('ktoś ma złe położenie');
  }catch(e){zle.push('gra nie wstała: '+String(e.message).slice(0,400))}
  await b.close();serwer.close();for(const z of new Set(zle))console.log('BŁĄD',z);mow(zle.length?'są błędy':'wszystko w porządku');process.exit(zle.length?1:0)})();
