/* Zdjęcie z polaroida w lewej łapie (życzenie OP); w prawej jest notes (libreta.js). Papier wysuwa się od dołu, obraz się wywołuje, a potem
   widać na nim kółka. Dotknięte kółko zapisuje słowo w notesie. Nie ma przycisków ani podpowiedzi: dotknięcie obok zdjęcia, pusta strona
   notesu, Escape albo pierwszy krok chowają zdjęcie: wsuwa się pod spinacz u góry strony, pod nim zostają jego słowa, okładka się
   zamyka i notes opada. Dlatego nic nie wypada, a na wcześniejszych stronach widać poprzednie zdjęcia. */
import {THREE,rng} from './silnik.js';
const {PI,sin,min,max,exp,hypot}=Math,kl=(x,a=0,b=1)=>min(b,max(a,x)),gl=x=>{x=kl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const REKA='Caveat,"Segoe Print","Bradley Hand",cursive',M=.045,DOL=.165,ILE=64;
export function stworzOdbitke({gUI,el,libreta,DZ,pion,spokojnie}){
  /* papier: szerokość 1, obraz 1−2M na .72 tego, na dole szerszy margines */
  const IW=1-2*M,IH=IW*.72,PH=M+IH+DOL,CW=pion?900:1400,CH=Math.round(CW*PH),G=new THREE.Group(),L=new THREE.Group(),sek=el('section','sr');sek.hidden=true;sek.setAttribute('aria-label','La foto');document.body.append(sek);G.visible=L.visible=false;gUI.add(G,L);
  let zb=null,stan='',t=0,wyw=0,lista=[],o={},nadI=-1,pw=.4,czasR=0,slowa=null,klik=0;const p0=new THREE.Vector3(),p1=new THREE.Vector3(),k0=new THREE.Quaternion(),k1=new THREE.Quaternion(),E=new THREE.Euler(),mac=new THREE.Matrix4(),kolor=new THREE.Color();
  /* kółko od miękkiego pędzla: jasny środek, ciemny brzeg; obrączka znaczy, że obok jest więcej rzeczy */
  const znak=ob=>{const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d'),r=rng(ob?9:4),kolo=(q,k,w)=>{g.beginPath();for(let i=0;i<=40;i++){const a=i/40*2*PI,z=q*(1+.035*sin(a*3+1)+.02*sin(a*5)+(r()-.5)*.012);g[i?'lineTo':'moveTo'](48+z*Math.cos(a),48+z*sin(a))}g.closePath();if(w){g.lineWidth=w;g.strokeStyle=k;g.stroke()}else{g.fillStyle=k;g.fill()}};
    if(ob){kolo(37,'rgba(40,28,20,.45)',11);kolo(37,'#fff4cf',5)}else{kolo(43,'rgba(40,28,20,.28)');kolo(38,'rgba(40,28,20,.50)');kolo(31,'#ffffff')}const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;return x};
  function zbuduj(){if(zb)return zb;const c=document.createElement('canvas');c.width=CW;c.height=CH;const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;x.anisotropy=4;const u={value:1},m=new THREE.MeshBasicMaterial({map:x,fog:false});
    /* obraz wychodzi z bladej, zielonkawej mgły, najpierw ciemne miejsca */m.onBeforeCompile=s=>{s.uniforms.uWyw=u;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uWyw;').replace('#include <map_fragment>',`#include <map_fragment>\nif(vMapUv.x>${M.toFixed(4)}&&vMapUv.x<${(1-M).toFixed(4)}&&vMapUv.y>${(DOL/PH).toFixed(4)}&&vMapUv.y<${(1-M/PH).toFixed(4)}){float ja=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(vec3(.60,.64,.57)-(1.-ja)*.10*uWyw,diffuseColor.rgb,smoothstep(ja*.45,.55+ja*.45,uWyw));}`)};m.customProgramCacheKey=()=>'odbitka';
    const przod=new THREE.Mesh(new THREE.PlaneGeometry(1,PH),m),bok=new THREE.MeshBasicMaterial({color:0xe9e3d3,fog:false}),tyl=new THREE.Mesh(new THREE.BoxGeometry(1,PH,.010),bok);tyl.position.z=-.0052;
    const inst=(ob,z)=>{const q=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:znak(ob),transparent:true,depthWrite:false,fog:false,opacity:0}),ILE);q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);q.setColorAt(0,kolor.set(0xffffff));q.count=0;q.position.z=z;q.renderOrder=ob?3:2;return q},kola=inst(0,.0016),obr=inst(1,.0020);
    /* miękki cień kciuka */const cc=document.createElement('canvas');cc.width=cc.height=96;const g=cc.getContext('2d'),r=g.createRadialGradient(48,48,5,48,48,46);r.addColorStop(0,'rgba(52,34,20,.40)');r.addColorStop(.5,'rgba(52,34,20,.16)');r.addColorStop(1,'rgba(52,34,20,0)');g.fillStyle=r;g.fillRect(0,0,96,96);const cien=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cc),transparent:true,depthWrite:false,fog:false}));cien.renderOrder=1;cien.position.z=.0010;
    G.add(tyl,przod,cien,kola,obr);G.traverse(e=>{e.frustumCulled=false});return zb={c,x,u,m,bok,przod,kola,obr,cien}}
  function maluj(foto,pod){const g=zb.c.getContext('2d'),r=rng(77);g.fillStyle='#fbf8f0';g.fillRect(0,0,CW,CH);for(let i=0;i<500;i++){g.fillStyle=`rgba(${r()<.5?'150,130,95':'255,255,255'},${r()*.07})`;g.fillRect(r()*CW,r()*CH,1+r()*9,1+r()*2)}
    const o=g.createLinearGradient(0,CH,0,CH-CW*DOL);o.addColorStop(0,'rgba(150,120,70,.13)');o.addColorStop(1,'rgba(150,120,70,0)');g.fillStyle=o;g.fillRect(0,0,CW,CH);g.drawImage(foto,M*CW,M*CW,IW*CW,IH*CW);g.strokeStyle='rgba(40,30,20,.28)';g.lineWidth=CW*.0022;g.strokeRect(M*CW,M*CW,IW*CW,IH*CW);
    if(pod){g.save();g.translate(CW*.62,(M+IH+DOL*.66)*CW);g.rotate(-.025);g.font=`700 ${CW*.075|0}px ${REKA}`;g.textAlign='center';g.fillStyle='#2d4a8a';g.fillText(pod,0,0,CW*.6);g.restore()}zb.x.needsUpdate=true}
  /* środek kółka na papierze; papier ma szerokość 1 i środek w 0 */
  const gdzie=q=>[M+q.u*IW-.5,PH/2-M-q.v*IH];
  function kropki(a){let n=0,m=0;lista.forEach((q,i)=>{const [x,y]=gdzie(q),d=(q.zna?.026:.045)*(pion?1.45:1)*(nadI===i?1.35:1)*(q.b=mix(q.b??0,1,a));zb.kola.setMatrixAt(n,mac.makeScale(d,d,1).setPosition(x,y,0));zb.kola.setColorAt(n++,kolor.set(nadI===i?0xffd56a:q.zna?0xffffff:0xfff0bd));if(q.tlok){const e=d*1.75;zb.obr.setMatrixAt(m++,mac.makeScale(e,e,1).setPosition(x,y,0))}});
    zb.kola.count=n;zb.obr.count=m;zb.kola.instanceMatrix.needsUpdate=zb.obr.instanceMatrix.needsUpdate=true;zb.kola.instanceColor.needsUpdate=true}
  const T={
    jest:()=>stan==='jest',widac:()=>G.visible,m:G,
    /* foto: obraz; l: [{u,v,zna,tlok,es}] w ułamkach obrazu; o: {podpis, klik(i)} */
    pokaz(foto,l,op){zbuduj();o=op;lista=l.slice(0,ILE).map(q=>({...q}));nadI=-1;maluj(foto,op.podpis);stan='jest';t=0;wyw=spokojnie?1:0;zb.u.value=wyw;const lp=libreta.lewaLapa();if(lp.parent!==L)L.add(lp);libreta.otworz();
      sek.replaceChildren(...lista.map((q,i)=>{const b=el('button','',q.zna?q.es:'¿Qué es?');b.type='button';b.onclick=()=>T.klik(i);return b}));sek.hidden=false},
    dotkniete:()=>lista.filter(q=>q.dot).map(q=>q.es),
    klik(i){const q=lista[i];if(!q||stan!=='jest')return;q.zna=q.dot=true;sek.children[i].textContent=q.es;o.klik(i)},
    /* zdjęcie do notesu; sl: słowa, które zostają pod nim */
    schowaj(sl=[]){if(stan!=='jest')return;stan='chowa';t=0;nadI=-1;klik=0;sek.hidden=true;p0.copy(G.position);k0.copy(G.quaternion);if(spokojnie||!libreta.otwarta()){stan='';G.visible=L.visible=false;libreta.zamknij()}else{slowa=sl;DZ.wez()}},
    /* {i}: kółko, {}: samo zdjęcie, null: obok */
    traf(prom){if(stan!=='jest'||!G.visible)return null;const r=prom.intersectObject(zb.przod,false)[0];if(!r)return null;if(wyw<.8)return{};const x=r.uv.x-.5,y=(r.uv.y-.5)*PH;let naj=-1,nd=pion?.060:.048;lista.forEach((q,i)=>{const [a,b]=gdzie(q),d=hypot(a-x,b-y);if(d<nd){nd=d;naj=i}});return naj<0?{}:{i:naj,b:1}},
    nad(r){nadI=r&&r.i!==undefined?r.i:-1},przewin(){},
    uloz(vw,vh,dt,jas){if(!stan){if(G.visible)G.visible=L.visible=false;return}const f=libreta.pole();if(!f)return;t+=dt;czasR+=dt;const S=zb;
      if(stan==='jest'){pw=min(f.x1-f.x0-(pion?.028:.080),(f.y1-f.y0-(pion?.020:.13))/PH,pion?.265:.37);const e=1-exp(-t*(spokojnie?60:5.2));G.position.set((f.x0+f.x1)/2+(pion?.010:.030),(pion?(f.y0+f.y1)/2:f.nis+PH*pw*.5+.012)+sin(czasR*1.05+1)*.0013-(1-e)*.75,-.6);E.set(-.07-(1-e)*.5,pion?0:.07,.026+sin(czasR*.7)*.004+(1-e)*.12);G.quaternion.setFromEuler(E);G.scale.set(pw,pw,pw*.6);
        if(t>.45)wyw=min(1,wyw+dt*.72);S.u.value=wyw;const w=kl((wyw-.78)*5);S.kola.material.opacity=S.obr.material.opacity=w;if(w>0)kropki(1-exp(-dt*9))}
      else{/* łukiem na prawą stronę notesu, w górę pod spinacz, a potem okładka zamyka się nad zdjęciem */const e=gl(t/.48),u=gl((t-.46)/.26),W=libreta.strona(p1,k1,.046*(1-u),.0125-.003*u);if(t<.40)libreta.strona(p1,k1,.046,.02);G.position.lerpVectors(p0,p1,e);G.position.z+=sin(e*PI)*.05;if(slowa&&t>.36){libreta.podpisz(slowa);slowa=null}if(u>.5&&!klik){klik=1;DZ.stuk?.()}G.quaternion.slerpQuaternions(k0,k1,e);const w=mix(pw,W,e);G.scale.set(w,w,w*.6);S.kola.material.opacity=S.obr.material.opacity=1-kl(t*5);if(t>1.15&&libreta.otwarta())libreta.zamknij(true);if(t>1.2&&libreta.okladka()<.30||t>3){stan='';G.visible=L.visible=false;return}}
      G.visible=true;S.m.color.setScalar(jas);S.bok.color.set(0xe9e3d3).multiplyScalar(jas);
      /* kciuk na dolnym marginesie; gdy zdjęcie ląduje w notesie, łapa puszcza i cofa się */const w=G.scale.x,pu=stan==='chowa'?gl((t-.74)/.35):0;L.visible=pu<1;p1.set(-.5+(pion?.115:.135),-PH/2+.052,0);S.cien.position.set(p1.x-(pion?.012:.016)/pw,p1.y+(pion?.004:.008)/pw,.0010);S.cien.scale.set(.070/pw,.100/pw,1);S.cien.visible=!pu;p1.multiplyScalar(w).applyQuaternion(G.quaternion).add(G.position);L.position.copy(p1);L.position.x-=pu*.28;L.position.y-=pu*.55;L.quaternion.copy(G.quaternion)},
    kroki:[()=>{zbuduj()},()=>{const l=libreta.lewaLapa();if(l.parent!==L)L.add(l)}],stan:()=>({stan,t,wyw,pw,poz:G.position.toArray().map(v=>+v.toFixed(3)),n:lista.length,l:lista.map(q=>({es:q.es,zna:!!q.zna,tlok:!!q.tlok})),ekr(i){const [x,y]=gdzie(lista[i]);zb.przod.updateWorldMatrix(true,false);return new THREE.Vector3(x,y,0).applyMatrix4(zb.przod.matrixWorld).toArray()}})};
  return T}
