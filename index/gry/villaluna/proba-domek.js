/* Strona próbna (nie jest częścią gry): od razu na placu przy jednym domu, z przełącznikiem dwóch sposobów malowania.
   Nic nie zapisuje i nie pyta o imię. Włącza się ją skryptem przed gra.js; gra.js woła window.PROBA, gdy wszystko jest wczytane. */
(()=>{const DOM=[11.44,14.15],START=[1.6,11.4],DALEKO=21;window.BEZ_FILMU=1;
const styl=document.createElement('style');styl.textContent=`#proba{position:fixed;z-index:60;left:50%;top:calc(10px + env(safe-area-inset-top));transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px;font:600 16px/1.2 "Alegreya Sans",system-ui,sans-serif;color:#2b241b;user-select:none;-webkit-user-select:none;touch-action:manipulation;max-width:calc(100vw - 20px)}
#proba div{display:flex;background:#f7f0de;border-radius:12px;padding:4px;box-shadow:0 2px 10px #0006}#proba button{all:unset;cursor:pointer;min-height:44px;box-sizing:border-box;padding:10px 16px;border-radius:9px;text-align:center;white-space:nowrap}#proba button[aria-pressed=true]{background:#2f5f8f;color:#fff}#proba button:focus-visible{outline:3px solid #e9a13a}
#proba p{margin:0;padding:3px 10px;border-radius:9px;background:#0009;color:#fff;font-size:14px;font-weight:500;text-align:center}`;document.head.append(styl);
window.PROBA=()=>{const V=window.VILLA,$=i=>document.getElementById(i);Object.assign(V.P,{intro:2,narz:['mano','camara'],wyg:V.P.wyg||{},imie:'Gość',bezLektora:1,glosZ:0,reka:1});$('list').hidden=true;$('jade').click();
  const na=()=>{V.S().h=11;V.ja.siedzi=false;V.ja.lezy=null;Object.assign(V.ja,{x:START[0],z:START[1],y:V.W.grunt(...START),vx:0,vz:0,k:Math.atan2(DOM[0]-START[0],DOM[1]-START[1]),g:.04})};na();setTimeout(na,300);
  const b=document.createElement('div');b.id='proba';b.innerHTML='<div role="group" aria-label="Sposób malowania"><button type="button" data-n="0">jak teraz</button><button type="button" data-n="1">nowa wersja</button></div><p></p>';document.body.append(b);
  const p=b.querySelector('p'),dotyk=matchMedia('(pointer:coarse)').matches;const ustaw=n=>{V.malarz.swiat=n;for(const q of b.querySelectorAll('button'))q.setAttribute('aria-pressed',q.dataset.n==n)};ustaw(1);
  for(const q of b.querySelectorAll('button'))q.onclick=e=>{e.stopPropagation();ustaw(+q.dataset.n);q.blur()};
  addEventListener('keydown',e=>{if(e.code==='KeyT'&&!e.repeat)ustaw(V.malarz.swiat?0:1)});
  let n=0,t0=performance.now();const pocz=t0;const licz=t=>{n++;if(t-t0>1000){const f=Math.round(n*1000/(t-t0));n=0;t0=t;p.textContent=(t-pocz<14000?dotyk?'Chodzisz kciukiem w lewym dolnym rogu. ':'Chodzisz klawiszami WSAD, klawisz T przełącza. ':'')+`Klatek na sekundę: ${f}`}
    /* spacer tylko wokół tego domu; południe zostaje południem */
    V.S().h=11;const dx=V.ja.x-DOM[0],dz=V.ja.z-DOM[1],d=Math.hypot(dx,dz);if(d>DALEKO){V.ja.x=DOM[0]+dx/d*DALEKO;V.ja.z=DOM[1]+dz/d*DALEKO}requestAnimationFrame(licz)};requestAnimationFrame(licz)}})();
