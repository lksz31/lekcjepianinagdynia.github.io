/* Przegląd codziennego życia: przechodzi kilka kolejnych dni granych od rana, bez przeskoków, z chodzącymi mieszkańcami, i liczy,
   kto ile razy naprawdę pierze, nosi wodę, gotuje, robi zakupy, myje się, idzie do toalety, je, zmywa i śpi.
   node narzedzia/rutina.cjs [dni=3] [od=dzień pierwszy, domyślnie 1] [surowe] [x,z – gdzie stoi osoba grająca]
   Wynik: tabela osoba × czynność (razy na dzień) i lista pustych pól; „surowe” dopisuje wszystkie czasowniki z sekundami. */
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const KORZEN=path.resolve(__dirname,'../../../..'),TYPY={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp3':'audio/mpeg','.woff2':'font/woff2','.wasm':'application/wasm'};
const serwer=http.createServer((q,r)=>{let p=path.join(KORZEN,decodeURIComponent(q.url.split('?')[0]));if(!p.startsWith(KORZEN)){r.writeHead(403);return r.end()}if(p.endsWith(path.sep)||fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TYPY[path.extname(p)]||'application/octet-stream'});r.end(d)})});
const arg=process.argv.slice(2),liczby=arg.filter(a=>/^\d+$/.test(a)).map(Number),DNI=liczby[0]||3,OD=liczby[1]||1,surowe=arg.includes('surowe'),gdzie=(arg.find(a=>a.includes(','))||'9,-13').split(',').map(Number),KR=.1;
/* czasownik → czynność; nazwy z rutina.js mają przedrostek „rut:”, więc nie trzeba ich zgadywać */
const KOL=['pierze','woda','gotuje','zakupy','myje się','toaleta','je','zmywa','śpi'],
  CO={pierze:/^(lavar|frotar|lavar la ropa|tender|recoger la ropa)$/,woda:/^\+?(sacar agua|llevar agua|echar agua)$/,gotuje:/^(cocinar|cortar|remover|echar|probar|servir|amasar|destapar|mezclar|calentar)$/,zakupy:/^\+?(llevar la compra|guardar la compra|guardar|comprar|hacer cola|esperar la cola)$/,'myje się':/^(lavarse|lavarse la cara|bañarse)$/,toaleta:/^retrete$/,je:/^(comer|cenar|desayunar|almorzar)$/,zmywa:/^(fregar|fregar los platos|aclarar|secar los platos|secar)$/,'śpi':/^dormir$/};
function tabela(d,max=DNI){const dni=[...new Set(Object.values(d.d).flatMap(o=>Object.keys(o)))].sort((a,b)=>a-b).slice(0,max),puste=[],w=[`| osoba | ${KOL.join(' | ')} |`,`|---|${KOL.map(()=>'---').join('|')}|`];
  for(const id of d.ludzie){const r=KOL.map(k=>{let n=0;const ile=dni.filter(dz=>{let x=0;for(const l in d.d[id]?.[dz]||{})if(l.startsWith('rut:')?l==='rut:'+k:CO[k].test(l))x+=d.d[id][dz][l][0];n+=x;return x}).length;if(!n)puste.push(id+': '+k);return n?`${n}× (${ile}/${dni.length} dni)`:'–'});w.push(`| ${id} | ${r.join(' | ')} |`)}return{tekst:w.join('\n'),puste}}
/* kilka przebiegów puszczonych obok siebie (każdy z WYNIK=plik): node narzedzia/rutina.cjs scal a.json b.json … składa je w jedną tabelę */
if(arg[0]==='scal'){const d={d:{}};for(const f of arg.slice(1)){const o=JSON.parse(fs.readFileSync(f)),od=Math.min(...Object.values(o.d).flatMap(x=>Object.keys(x).map(Number)));d.ludzie=o.ludzie;for(const id in o.d)for(const dz in o.d[id])if(+dz<od+(o.dni||2))(d.d[id]??={})[dz]=o.d[id][dz]}const T=tabela(d,99);console.log(T.tekst);console.log(T.puste.length?'\nPUSTE: '+T.puste.join('; '):'\nBez pustych pól.');process.exit(0)}
(async()=>{await new Promise(f=>serwer.listen(0,'127.0.0.1',f));const t0=Date.now(),mow=t=>console.error(`${((Date.now()-t0)/1000).toFixed(0)}s ${t}`),zle=new Set();
  const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await(await b.newContext({viewport:{width:480,height:270}})).newPage();
  p.on('pageerror',e=>zle.add('błąd strony: '+String(e.stack||e).slice(0,600)));
  await p.addInitScript(()=>{Element.prototype.requestPointerLock=undefined;Object.assign(window,{BEZ_TEMPA:1,RECZNIE:1,BEZ_FILMU:1,BEZ_SPACERU:0,PREG:0})});
  await p.goto(`http://127.0.0.1:${serwer.address().port}/index/gry/villaluna/`);await p.waitForFunction(()=>window.VILLA,null,{timeout:200000,polling:300});mow('gra wczytana');
  await p.evaluate(([od,[x,z]])=>{const V=VILLA;Object.assign(V.P,{intro:2,narz:['mano'],wyg:{},imie:'Ola'});document.getElementById('jade').click();V.krok(5);V.ja.siedzi=false;const s=V.S();s.dz=od;s.h=5;V.zycie().ustaw();V.goscina.ustaw();
    const R=window.RUT={d:{},ost:{},pos:{}},ludzie=Object.keys(V.npc).filter(i=>!V.npc[i].pasie&&!V.npc[i].krowa);R.ludzie=ludzie;
    R.co=(id,q)=>{const iz=q.iz,l=[];if(q.rut)l.push('rut:'+q.rut);if(iz?.s==='spi'||(q.lt||0)>.9||id==='rosa'&&q.spi_)l.push('dormir');if(q.zaj&&(q.zajS||0)>-1)l.push(q.zaj.v[0]);if(q.robi?.v)l.push('+'+q.robi.v[0]);if(q.skryty)l.push('retrete');if(!l.length&&iz)l.push('dom:'+iz.s+(iz.do?':'+iz.do:''));return l};
    R.krok=n=>{for(let i=0;i<n;i++){V.ja.x=x;V.ja.z=z;V.ja.sen=null;V.krok(1,.1);const s=V.S(),dz=s.dz;for(const id of ludzie){const q=V.npc[id],D=(R.d[id]??={})[dz]??={},l=R.co(id,q),o=R.ost[id]||{};const n={};for(const k of l){const e=D[k]??=[0,0,[]];e[1]+=.1;if(!o[k]||s.h*80+dz*1920-o[k]>25){e[0]++;e[2].push(+s.h.toFixed(1))}n[k]=s.h*80+dz*1920}for(const k in o)if(!n[k]&&s.h*80+dz*1920-o[k]<=25)n[k]=o[k];R.ost[id]=n}}
      return[V.S().dz,V.S().h,V.otwarte?.()]}},[OD,gdzie]);
  let st=[OD,5];while(st[0]<OD+DNI||st[0]===OD+DNI&&st[1]<5){const a=Date.now();st=await p.evaluate(()=>RUT.krok(800));if(Math.floor(st[1])%4===0&&st[1]%1<.98)mow(`dzień ${st[0]}, ${st[1].toFixed(1)} (${Date.now()-a} ms na godzinę gry)`)}
  const d=await p.evaluate(dni=>({dni,d:RUT.d,ludzie:RUT.ludzie,pomoc:VILLA.rutina?.przeglad?.()}),DNI);await b.close();serwer.close();
  fs.writeFileSync(process.env.WYNIK||'/dev/null',JSON.stringify(d));
  const T=tabela(d);console.log(T.tekst);console.log(T.puste.length?'\nPUSTE: '+T.puste.join('; '):'\nBez pustych pól.');
  if(surowe)for(const id of d.ludzie){console.log('\n== '+id);for(const dz in d.d[id])console.log(` dz ${dz}: `+Object.entries(d.d[id][dz]).map(([k,v])=>`${k} ${v[0]}×/${v[1].toFixed(0)}s @${v[2].slice(0,5).join(',')}`).join(' | '))}
  for(const z of zle)console.log('BŁĄD',z);process.exit(0)})();
