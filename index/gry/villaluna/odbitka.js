/* Zdjęcie z polaroida w lewej łapie (życzenie OP); w prawej jest notes (libreta.js). Papier wysuwa się od dołu, obraz się wywołuje, a potem
   widać na nim kółka. Dotknięte kółko zapisuje słowo w notesie. Nie ma przycisków ani podpowiedzi: dotknięcie obok zdjęcia, pusta strona
   notesu, Escape albo pierwszy krok chowają zdjęcie: wsuwa się pod spinacz u góry strony, pod nim zostają jego słowa, okładka się
   zamyka i notes opada. Dlatego nic nie wypada, a na wcześniejszych stronach widać poprzednie zdjęcia.
   U cioci Rosy (galeria.js) działa to w drugą stronę: notes otwiera się na zdjęciach, dotknięte wychodzi spod spinacza i łapa wpina je na
   klamerkę, a zdjęcie wzięte ze ściany można obejrzeć i wsunąć do notesu. */
import {THREE,rng} from './silnik.js';
const {PI,sin,min,max,exp,hypot}=Math,kl=(x,a=0,b=1)=>min(b,max(a,x)),gl=x=>{x=kl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const REKA='Caveat,"Segoe Print","Bradley Hand",cursive',M=.045,DOL=.165,ILE=64;
export function stworzOdbitke({gUI,kam,el,libreta,DZ,pion,spokojnie}){
  /* papier: szerokość 1, obraz 1−2M na .72 tego, na dole szerszy margines */
  const IW=1-2*M,IH=IW*.72,PH=M+IH+DOL,CW=pion?900:1400,CH=Math.round(CW*PH),G=new THREE.Group(),L=new THREE.Group(),sek=el('section','sr');sek.hidden=true;sek.setAttribute('aria-label','La foto');document.body.append(sek);G.visible=L.visible=false;gUI.add(G,L);
  let zb=null,stan='',t=0,wyw=0,lista=[],o={},nadI=-1,pw=.4,czasR=0,slowa=null,klik=0,kolko=0;const p1=new THREE.Vector3(),E=new THREE.Euler(),mac=new THREE.Matrix4(),kolor=new THREE.Color();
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
  /* ---------- gdzie jest zdjęcie: w łapie, na stronie notesu albo w świecie (na klamerce) ---------- */
  const poza=()=>({p:new THREE.Vector3(),q:new THREE.Quaternion(),w:.3}),A=poza(),B=poza(),v0=new THREE.Vector3(),v1=new THREE.Vector3(),kw=new THREE.Quaternion();let VW=1.2,VH=.72;
  const wLapie=(o,f,e=1)=>{pw=min(f.x1-f.x0-(pion?.028:.080),(f.y1-f.y0-(pion?.020:.13))/PH,pion?.265:.37);o.w=pw;o.p.set((f.x0+f.x1)/2+(pion?.010:.030),(pion?(f.y0+f.y1)/2:f.nis+PH*pw*.5+.012)+sin(czasR*1.05+1)*.0013-(1-e)*.75,-.6);E.set(-.07-(1-e)*.5,pion?0:.07,.026+sin(czasR*.7)*.004+(1-e)*.12);o.q.setFromEuler(E)};
  /* c: {m: siatka zdjęcia w świecie, s: jego środek, w: szerokość}; tak ustawione zdjęcie w łapie wygląda dokładnie jak to w świecie */
  const wSwiecie=(o,c)=>{kam.updateMatrixWorld();c.m.updateWorldMatrix(true,false);v0.copy(c.s);v0.x-=c.w/2;v1.copy(c.s);v1.x+=c.w/2;v0.applyMatrix4(c.m.matrixWorld).project(kam);v1.applyMatrix4(c.m.matrixWorld).project(kam);o.p.set((v0.x+v1.x)/4*VW,(v0.y+v1.y)/4*VH,-.6);o.w=hypot((v1.x-v0.x)*VW/2,(v1.y-v0.y)*VH/2);c.m.getWorldQuaternion(kw);o.q.copy(kam.quaternion).invert().multiply(kw)};
  const wez=o=>{o.p.copy(G.position);o.q.copy(G.quaternion);o.w=G.scale.x},ustaw=o=>{G.position.copy(o.p);G.quaternion.copy(o.q);G.scale.set(o.w,o.w,o.w*.6)},droga=(a,b,e,luk=0)=>{const w=mix(a.w,b.w,e);G.position.lerpVectors(a.p,b.p,e);G.position.z+=sin(e*PI)*luk;G.quaternion.slerpQuaternions(a.q,b.q,e);G.scale.set(w,w,w*.6)};
  const lapaL=()=>{const l=libreta.lewaLapa();if(l.parent!==L)L.add(l)},koniec=()=>{stan='';G.visible=L.visible=false},bezKolek=foto=>{zbuduj();lista=[];nadI=-1;wyw=1;zb.u.value=1;zb.kola.count=zb.obr.count=0;maluj(foto,o.podpis);lapaL();sek.hidden=true};
  const T={
    /* trwa coś, co czeka na dotknięcie: świeże zdjęcie, wybieranie z notesu, zdjęcie zdjęte ze ściany albo niesione */
    jest:()=>stan==='jest'||stan==='album'||stan==='oglada'||stan==='leci',swieze:()=>stan==='jest',widac:()=>G.visible,m:G,
    /* foto: obraz; l: [{u,v,zna,tlok,es}] w ułamkach obrazu; o: {podpis, klik(i)} */
    pokaz(foto,l,op){zbuduj();o=op;lista=l.slice(0,ILE).map(q=>({...q}));nadI=-1;maluj(foto,op.podpis);stan='jest';t=0;wyw=spokojnie?1:0;zb.u.value=wyw;lapaL();libreta.otworz();
      sek.replaceChildren(...lista.map((q,i)=>{const b=el('button','',q.zna?q.es:'¿Qué es?');b.type='button';b.onclick=()=>T.klik(i);return b}));sek.hidden=false},
    dotkniete:()=>lista.filter(q=>q.dot).map(q=>q.es),
    klik(i){const q=lista[i];if(!q||stan!=='jest')return;q.zna=q.dot=true;sek.children[i].textContent=q.es;o.klik(i)},
    /* zdjęcie do notesu; sl: słowa, które zostają pod nim */
    schowaj(sl){if(stan!=='jest'&&stan!=='oglada')return;stan='chowa';t=0;nadI=-1;klik=0;sek.hidden=true;wez(A);if(spokojnie||!libreta.otwarta()){koniec();libreta.zamknij()}else{slowa=sl||null;DZ.wez()}},
    /* notes otwiera się na podpiętych zdjęciach; dotknięte wychodzi spod spinacza i łapa niesie je tam, gdzie wskazuje op.cel. op: {cel, po(f), gotowe()} */
    album(op){if(stan||!libreta.album({wybierz:(f,lewa)=>{const im=libreta.obraz(f);if(stan!=='album'||!im)return;o.f=f;o.lewa=lewa;bezKolek(im);libreta.wyjeto(f);stan='leci';t=0;DZ.wez()}}))return false;o={...op};stan='album';t=0;return true},
    /* zdjęcie z klamerki do łapy, obok otwarty notes z jego słowami. op: {cel, slowa, podpis, wez(): idzie do notesu, po(): wraca na miejsce} */
    zdejmij(foto,op){if(stan)return false;o={...op};bezKolek(foto);wSwiecie(A,o.cel);ustaw(A);stan='oglada';t=0;libreta.otworz();libreta.podpisz(o.slowa||[]);DZ.wez();return true},
    /* dotknięcie obok, Escape, krok: wybieranie się kończy, a zdjęcie ze ściany wraca na klamerkę */
    odloz(){if(stan==='album'){stan='';libreta.zamknij()}else if(stan==='oglada'){wez(A);stan='wraca';t=0;libreta.zamknij()}},
    /* dotknięty notes; r: z libreta.traf */
    notes(r){if(stan==='jest'||!stan)return false;if(stan==='album')libreta.tknij(r);else if(stan==='oglada'){if(r.s)libreta.powiedz(r.s.a?.e?.dataset?.id||r.s.t);else{T.schowaj(null);o.wez()}}return true},
    klawisz(e){if(stan!=='album')return false;const k={ArrowRight:1,ArrowLeft:-1}[e.code];if(k){libreta.obroc(k);return true}return false},
    /* {i}: kółko, {}: samo zdjęcie, null: obok */
    traf(prom){if(stan==='leci')return{};if(stan!=='jest'&&stan!=='oglada'||!G.visible)return null;const r=prom.intersectObject(zb.przod,false)[0];if(!r)return null;if(wyw<.8)return{};const x=r.uv.x-.5,y=(r.uv.y-.5)*PH;let naj=-1,nd=pion?.060:.048;lista.forEach((q,i)=>{const [a,b]=gdzie(q),d=hypot(a-x,b-y);if(d<nd){nd=d;naj=i}});return naj<0?{}:{i:naj,b:1}},
    nad(r){nadI=r&&r.i!==undefined?r.i:-1},przewin(d){if(stan==='album'&&Math.abs(kolko+=d)>90){libreta.obroc(kolko>0?1:-1);kolko=0}},
    uloz(vw,vh,dt,jas){VW=vw;VH=vh;if(!stan||stan==='album'){if(G.visible)G.visible=L.visible=false;return}t+=dt;czasR+=dt;const S=zb,f=libreta.pole();let pu=0;/* pu: jak daleko cofnęła się łapa */
      if(stan==='jest'){if(!f)return;const e=1-exp(-t*(spokojnie?60:5.2));wLapie(B,f,e);ustaw(B);if(t>.45)wyw=min(1,wyw+dt*.72);S.u.value=wyw;const w=kl((wyw-.78)*5);S.kola.material.opacity=S.obr.material.opacity=w;if(w>0)kropki(1-exp(-dt*9))}
      else if(stan==='oglada'){if(!f)return;wLapie(B,f);droga(A,B,spokojnie?1:gl(t/.60),.02);pu=1-gl(t/.25)}
      else if(stan==='wraca'){wSwiecie(B,o.cel);droga(A,B,spokojnie?1:gl(t/.55),.03);if(t>.55){DZ.stuk?.();o.po?.();stan='wisi';t=0}}
      /* spod spinacza w dół, a potem w górę na klamerkę */
      else if(stan==='leci'){if(t<.34&&libreta.otwarta()){const u=gl(t/.32);A.w=libreta.strona(A.p,A.q,.055*u,.0095+.010*u,o.lewa);ustaw(A);pu=1-gl(t/.28)}else{if(libreta.otwarta())libreta.zamknij();wSwiecie(B,o.cel);droga(A,B,spokojnie?1:gl((t-.34)/.72),.04);if(t>1.06){DZ.stuk?.();o.po?.(o.f);stan='wisi';t=0}}}
      /* łapa puszcza; zdjęcie zostaje w tym miejscu, aż pokaże się to w świecie */
      else if(stan==='wisi'){pu=gl(t/.34);if(o.cel){wSwiecie(B,o.cel);ustaw(B)}if(o.gotowe&&!o.gotowe()&&t<1.2);else{G.visible=false;if(t>.34)return koniec();L.visible=true;return lapaPrzy(pu)}}
      else{/* łukiem na prawą stronę notesu, w górę pod spinacz, a potem okładka zamyka się nad zdjęciem */const u=gl((t-.46)/.26);if(t<.40)libreta.strona(p1,B.q,.046,.02);B.w=libreta.strona(B.p,B.q,.046*(1-u),.0125-.003*u);droga(A,B,gl(t/.48),.05);if(slowa&&t>.36){libreta.podpisz(slowa);slowa=null}if(u>.5&&!klik){klik=1;DZ.stuk?.()}S.kola.material.opacity=S.obr.material.opacity=1-kl(t*5);pu=gl((t-.74)/.35);if(t>1.15&&libreta.otwarta())libreta.zamknij(true);if(t>1.2&&libreta.okladka()<.30||t>3)return koniec()}
      /* przy ścianie jest ciemniej niż przed oczami */const sc=stan==='leci'?gl((t-.6)/.45):stan==='wraca'?gl((t-.15)/.4):stan==='oglada'?1-gl(t/.45):stan==='wisi'?1:0,ja=jas*(1-.38*sc);G.visible=true;S.m.color.setScalar(ja);S.bok.color.set(0xe9e3d3).multiplyScalar(ja);S.cien.visible=!pu;L.visible=pu<1;lapaPrzy(pu)},
    kroki:[()=>{zbuduj()},lapaL],stan:()=>({stan,t,wyw,pw,poz:G.position.toArray().map(v=>+v.toFixed(3)),n:lista.length,l:lista.map(q=>({es:q.es,zna:!!q.zna,tlok:!!q.tlok})),ekr(i){const [x,y]=gdzie(lista[i]);zb.przod.updateWorldMatrix(true,false);return new THREE.Vector3(x,y,0).applyMatrix4(zb.przod.matrixWorld).toArray()}})};
  /* kciuk na dolnym marginesie */
  function lapaPrzy(pu){const w=G.scale.x,S=zb;p1.set(-.5+(pion?.115:.135),-PH/2+.052,0);S.cien.position.set(p1.x-(pion?.012:.016)/w,p1.y+(pion?.004:.008)/w,.0010);S.cien.scale.set(.070/w,.100/w,1);p1.multiplyScalar(w).applyQuaternion(G.quaternion).add(G.position);L.position.copy(p1);L.position.x-=pu*.28;L.position.y-=pu*.55;L.quaternion.copy(G.quaternion)}
  return T}
