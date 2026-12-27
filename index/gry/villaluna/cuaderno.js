/* Notatnik otwarty na całą szerokość (życzenie OP): ten sam czerwony zeszyt A5, który nosi się w ekwipunku i który w rozmowie trzyma prawa łapa
   (libreta.js), tylko trzymany w obu łapach. Pierwsza strona to spis treści: dotknięty wiersz albo karteczka działu przerzuca kartki do tego
   działu. Karteczki są przyklejone do kartek, więc przy przewracaniu jadą razem z nimi na drugą stronę. Pojedynczą kartkę przewraca się palcem,
   tak jak w książkach (ksiega.js). Dotknięte imię zagina kartki do połowy i widać zdjęcie tej osoby; drugie dotknięcie je odgina.
   Treść stron to zwykła sekcja HTML, którą na papier przenosi Karta, więc każde słowo można sprawdzić.
   Na szerokim ekranie widać dwie strony, na telefonie jedną: grzbiet jest wtedy przy lewym brzegu, a karteczki u góry. */
import {THREE,rng} from './silnik.js';import {Karta,STYLE} from './papier.js';import {stworzDlonie,chwytKartki} from './dlonie.js';import {bryla,CUADERNO} from './kieszen.js';import {stworzPliego} from './pliego.js';
const {PI,sin,cos,min,max,abs,exp,round,ceil}=Math,kl=(x,a=0,b=1)=>min(b,max(a,x)),gl=x=>{x=kl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const REKA='Caveat,"Segoe Print","Bradley Hand",cursive',N=18,LAG=.55,UCH=.055;
STYLE.cuaderno={tlo:null,txt:'#33313a',es:'#1c4f9c',h:'#a43a22',guz:'#0000',waz:'#0000',gt:'#a43a22',kr:'#b99a63',kroj:REKA,podkr:1};
/* kolory karteczek: przygaszone, jak papier, który trochę wypłowiał */
export const KOL=['#e8d9b4','#d98e7c','#b9c98f','#9fc0c9','#e2b86a','#c5a6c4','#d8a07a','#a9b8a0'];
export function stworzCuaderno({gUI,el,DZ,pion,spokojnie,wyglad,sek,dzialy,slowko,imieZ,podglad}){
  /* W, H: strona w układzie zeszytu; PW, PH: strona w pikselach; TW, TH: karteczka działu */
  const W=.25,H=W*210/148,PW=pion?760:900,PH=round(PW*210/148),TW=pion?W/4.1:.046,TH=pion?.030:.0285,G=new THREE.Group(),PR=new THREE.Group(),LE=new THREE.Group(),RP=new THREE.Group(),RL=new THREE.Group();G.add(PR,LE);gUI.add(G,RP,RL);G.visible=RP.visible=RL.visible=false;PR.rotation.y=-UCH;
  const op={mg:pion?52:74,minH:PH,rzad:3,sk:pion?1.56:1.32,es:pion?66:60,gz:29},stro=()=>{const d=el('div');sek.append(d);const q=new Karta(d,'cuaderno',PW,PH,{...op});q.pg=null;q.o.tlo=g=>{g.drawImage(q===KL?papL:papP,0,0,PW,PH);q.pg?.tlo?.(g,q===KL)};q.o.po=g=>{const p=q.pg;p?.po?.(g,q===KL,()=>{q.brudna=true},q);if(p?.hoja)ark.strona(q,g,p.hoja,q===KL?0:1);if(p?.nr){g.fillStyle='#8a7a62';g.font=`600 ${pion?34:32}px ${REKA}`;g.textAlign='center';g.textBaseline='alphabetic';g.fillText(String(p.nr),PW/2,PH-(pion?30:34))}};q.o.podkresl=t=>{const id=imieZ(t);return!!id&&!wlasna(q,id)};const M=q.m.material;M.depthTest=true;M.polygonOffset=true;M.polygonOffsetFactor=M.polygonOffsetUnits=-2;q.m.scale.set(W,H,1);q.m.position.set((q===KL?-1:1)*W/2,0,.0070);return q};
  /* gdy strona tej osoby jest właśnie otwarta, jej imię jest zwykłym słowem */const wlasna=(q,id)=>strony().some(q=>q.pg?.b?.some(e=>e.dataset?.kto===id));
  let papL=null,papP=null,KL=null,K=null;K=stro();if(!pion){KL=stro();KL.m.position.x=-W/2;LE.add(KL.m)}PR.add(K.m);
  const mia=new Karta(el('div'),'cuaderno',PW,PH,{...op,sucho:1}),strony=()=>pion?[K]:[KL,K];
  let zb=null,lapy=null,klucz='',u=[],start={},s=0,otw=false,wid=0,cover=0,ruch=null,reka=null,pk=null,podpis='',nadZ=-1,nowaT=false,czas=0,ostM=0;
  const canv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},tx=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
  /* ten sam papier co w dzienniku: linie, czerwony margines, brzegi zużyte od noszenia, cień przy grzbiecie */
  function papier(lewa,nr){const c=canv(PW,PH),g=c.getContext('2d'),r=rng(611+nr*7),k=PW/600;g.fillStyle='#f7efdc';g.fillRect(0,0,PW,PH);g.fillStyle='#8fb0d036';for(let y=84*k;y<PH;y+=38*k)g.fillRect(0,y,PW,2);g.fillStyle='#c8504034';g.fillRect(lewa?PW-34*k:32*k,0,3,PH);
    for(let i=0;i<620;i++){g.fillStyle=`rgba(${r()<.5?'120,90,50':'255,250,235'},${r()*.08})`;g.fillRect(r()*PW,r()*PH,1+r()*9,1+r()*1.8)}
    for(const [x,y,q] of [[lewa?0:PW,PH,250*k],[lewa?0:PW,0,150*k],[lewa?0:PW,PH*.4,110*k]]){const o=g.createRadialGradient(x,y,4,x,y,q);o.addColorStop(0,'rgba(150,108,56,.20)');o.addColorStop(1,'rgba(150,108,56,0)');g.fillStyle=o;g.fillRect(0,0,PW,PH)}
    const x0=lewa?PW:0,o=g.createLinearGradient(x0,0,x0+(lewa?-1:1)*PW*.13,0);o.addColorStop(0,'rgba(70,45,20,.40)');o.addColorStop(.35,'rgba(90,60,30,.12)');o.addColorStop(1,'rgba(90,60,30,0)');g.fillStyle=o;g.fillRect(0,0,PW,PH);return c}
  /* kartka, na której coś już kiedyś zapisano; widać ją tylko w locie */
  function zapisana(){const c=papier(false,3),g=c.getContext('2d'),r=rng(71);g.lineCap='round';for(let y=140;y<PH-120;y+=57){if(r()<.18)continue;let x=70+r()*20;g.strokeStyle=r()<.6?'rgba(28,79,156,.62)':'rgba(51,49,58,.55)';g.lineWidth=3.2;const kon=PW*(.45+r()*.45);while(x<kon){const d=40+r()*110;g.beginPath();g.moveTo(x,y);for(let q=0;q<d;q+=9)g.lineTo(x+q,y-(q/9%2?14:3)-r()*9);g.stroke();x+=d+24}}return c}
  /* z przodu jedna strona, z tyłu druga; druk z tyłu nie jest odbity */
  const dwie=(m,klu)=>{m.userData.uB={value:m.map};m.onBeforeCompile=q=>{q.uniforms.mapB=m.userData.uB;q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D mapB;').replace('#include <map_fragment>','diffuseColor*=gl_FrontFacing?texture2D(map,vMapUv):texture2D(mapB,vec2(1.-vMapUv.x,vMapUv.y));')};m.customProgramCacheKey=()=>klu;return m};
  /* mapa: osobny arkusz doklejony do strony (pliego.js) */const ark=stworzPliego({G,W,H,PW,PH,UCH,pion,dwie,DZ,spokojnie,brudz:()=>{for(const q of strony())q.brudna=true}}),odegnij_={click(){ark.przelacz()}};
  function lisc(map){const g=new THREE.PlaneGeometry(1,H-.002,N,1),q=new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3);g.setAttribute('color',q);const m=new THREE.Mesh(g,dwie(new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide,forceSinglePass:true,vertexColors:true,fog:false}),'cuadernoK'));m.frustumCulled=false;m.visible=false;G.add(m);return m}
  /* g: 0 – leży po prawej, 1 – po lewej; brzeg wyprzedza to, co przy grzbiecie. Zwraca, gdzie jest brzeg kartki */
  const br=[0,0,0];function zegnij(m,g,z0){const p=m?.geometry.attributes.position,c=m?.geometry.attributes.color,L=(W-.001)/N,Y=(H-.002)/2;let x=0,z=z0,f=0;for(let j=0;j<=N;j++){const u=j/N;f=mix(UCH,PI-UCH,gl(g*(1+LAG)-(1-u)*LAG));if(j){x+=cos(f)*L;z+=sin(f)*L*(.45+.55*abs(cos(f)))}if(!m)continue;const q=.66+.34*abs(cos(f));for(const i of [0,1]){const k=i*(N+1)+j;p.setXYZ(k,x,i?-Y:Y,z);c.setXYZ(k,q,q,q*.985)}}if(m)p.needsUpdate=c.needsUpdate=true;br[0]=x;br[1]=z;br[2]=f;return br}
  const BRZEG=Array.from({length:61},(_,i)=>zegnij(null,i/60,0)[0]/W),zBrzegu=e=>{for(let i=1;i<=60;i++)if(BRZEG[i]<=e){const a=BRZEG[i-1],b=BRZEG[i];return(i-1+kl((a-e)/(a-b||1)))/60}return 1};
  function zbuduj(){if(zb)return zb;papP=papier(false,0);papL=papier(true,1);const st=(k,o={})=>new THREE.MeshStandardMaterial({color:k,roughness:.75,...o}),S=H/1.0,ok=st(CUADERNO.okl),d=(gr,q,x,y,z)=>{q.position.set(x,y,z);q.traverse(e=>{e.frustumCulled=false});gr.add(q);return q},deska=()=>{const q=bryla(W/S+.024,1.036,.05,.05,ok);q.scale.setScalar(S);return q};
    d(PR,deska(),W/2+.002,0,-.0125);d(LE,deska(),-W/2-.002,0,-.0125);const gz=bryla(.085,1.036,.05,.024,ok);gz.scale.setScalar(S);d(G,gz,0,0,-.0165);
    const kar=st(0xf2e6cb,{roughness:.95}),blP=d(PR,new THREE.Mesh(new THREE.BoxGeometry(W-.002,H,.0120),kar),W/2,0,.0002),blL=d(LE,new THREE.Mesh(new THREE.BoxGeometry(W-.002,H,.0100),kar),-W/2,0,.0012);
    const pusta=(t,x,gr)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:t,fog:false}));return d(gr,m,x,0,.0066)},tP=tx(papP),tL=tx(papL),gora=pusta(tP,W/2,PR),lewa=pusta(tL,-W/2,LE);
    /* na okładce: naklejka i gumka; widać je, zanim zeszyt się otworzy */const nk=bryla(.46,.28,.012,.02,st(CUADERNO.naklejka)),na=new THREE.Group();na.add(nk);for(const [y,w,x] of [[.06,.34,0],[0,.34,0],[-.06,.20,-.07]]){const k=bryla(w,.018,.006,.002,st(CUADERNO.tusz));k.position.set(x,y,.009);na.add(k)}na.scale.setScalar(S);na.rotation.y=PI;d(LE,na,-W/2,H*.20,-.0215);const gu=bryla(.045,1.05,.062,.01,st(CUADERNO.guma));gu.scale.setScalar(S);d(LE,gu,-W*.82,0,-.0125);
    const cF=canv(PW,PH),cB=canv(PW,PH),cS=canv(PW,PH),tF=tx(cF),tB=tx(cB),tS=tx(cS),tX=tx(zapisana()),li=[0,1,2,3].map(()=>lisc(tX));
    const stara=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:tS,fog:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));stara.frustumCulled=false;stara.visible=false;stara.position.z=.0071;PR.add(stara);
    /* karteczki działów */const zak=dzialy.map((q,i)=>{const w=256,h=round(w*TH/TW),c=canv(w,h),g=c.getContext('2d'),r=rng(31+i);g.fillStyle=KOL[i%KOL.length];g.fillRect(0,0,w,h);for(let j=0;j<90;j++){g.fillStyle=`rgba(${r()<.5?'90,60,30':'255,250,235'},${r()*.10})`;g.fillRect(r()*w,r()*h,2+r()*14,1+r()*2)}const o=g.createLinearGradient(0,0,w,0);o.addColorStop(0,'rgba(70,45,20,.20)');o.addColorStop(.18,'rgba(70,45,20,0)');o.addColorStop(.82,'rgba(70,45,20,0)');o.addColorStop(1,'rgba(70,45,20,.14)');g.fillStyle=o;g.fillRect(0,0,w,h);const px=min(h*.62,68);g.font=`700 ${px|0}px ${REKA}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#33291f';const maxW=w*(pion?.94:.70);g.fillText(q.t,w*(pion?.5:.585),h*.53,maxW);const t=tx(c),t2=tx(pion?c:(()=>{const c2=canv(w,h),g2=c2.getContext('2d');/* z drugiej strony napis przesunięty jest w stronę wystającego brzegu */g2.save();g2.translate(w,0);g2.scale(-1,1);g2.drawImage(c,0,0);g2.restore();g2.fillStyle=KOL[i%KOL.length];g2.fillRect(w*.04,h*.08,w*.92,h*.84);g2.font=g.font;g2.textAlign='center';g2.textBaseline='middle';g2.fillStyle='#33291f';g2.fillText(q.t,w*.415,h*.53,maxW);return c2})());
      const M=dwie(new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,forceSinglePass:true,fog:false}),'cuadernoZ');M.userData.uB.value=t2;const m=new THREE.Mesh(new THREE.PlaneGeometry(TW,TH),M);m.frustumCulled=false;G.add(m);return{m,c,g,t,sk:1}});
    return zb={gora,lewa,blP,blL,cF,cB,cS,tF,tB,tS,tX,tL,li,stara,zak}}
  /* ---------- łapy ---------- */
  function ubierz(){const w=wyglad(),k=JSON.stringify([w.zw,w.kol,w.wyg]);if(lapy&&k===klucz)return;const byly=lapy;klucz=k;RP.clear();RL.clear();byly?.D.zwolnij();const D=stworzDlonie({zw:w.zw,kol:w.kol,wyg:w.wyg||{}});lapy={D};chwytKartki(D,RP,-1,[0,0,-.0165],pion?[.16,-.30,.14]:[.13,-.44,.16],.30);if(!pion)chwytKartki(D,RL,1,[0,0,-.0165],[-.13,-.44,.16],.30)}
  /* ---------- strony ---------- */
  /* dzieli treść działu na strony; element z polem „cala” zajmuje całą stronę: cala.po rysuje, a dzieci to tekst */
  const DOL=pion?108:112;
  function lamanie(l){const wy=[];let cz=[];const zrzuc=()=>{if(!cz.length)return;for(let proba=0;proba<2;proba++){mia.s.replaceChildren(...cz);mia.rysuj();const ys=mia.ys,wys=i=>(ys[i+1]??mia.cal)-ys[i];const za=cz.findIndex((e,i)=>e.tagName==='DIV'&&!/rzad|kadr|odstep/.test(e.className)&&e.childElementCount>1&&wys(i)>(PH-DOL)*.55);if(za<0||proba){let y0=ys[0],b=[];const nowa=()=>{/* nagłówek nie zostaje sam na dole strony */const zo=[];while(b.length>1&&/^H[1-3]$/.test(b.at(-1).tagName))zo.unshift(b.pop());wy.push({b});b=zo};cz.forEach((e,i)=>{const kon=ys[i+1]??mia.cal;if(b.length&&(kon-y0>PH-DOL-op.mg*.2||e.dataset?.nowa)){nowa();y0=b.length?ys[i-b.length]:ys[i]}b.push(e)});if(b.length)wy.push({b});break}cz.splice(za,1,...cz[za].children)}cz=[]};
    for(const e of l){if(!(e instanceof Element))continue;if(e.cala){zrzuc();wy.push({b:[...e.children],...e.cala})}else cz.push(e)}zrzuc();return wy}
  /* buduje cały zeszyt od nowa; strona, na której się było, zostaje */
  function sklej(){zbuduj();const gdzie=u[s]&&{id:u[s].id,o:s-start[u[s].id]};u=[];start={};let nr=1;const L=dzialy.map(q=>({q,st:q.id==='indice'?null:lamanie(q.tresc())}));/* najpierw reszta, bo spis treści podaje numery stron */const NR={};nr=pion?2:3;for(const o of L){if(!o.st)continue;if(!o.st.length)o.st.push({b:[]});if(!pion&&o.st.length%2)o.st.push({b:[]});NR[o.q.id]=nr;for(const p of o.st)p.nr=nr++}
    for(const o of L){if(!o.st){o.st=lamanie(o.q.tresc(NR));if(pion)o.st=o.st.slice(-1);else while(o.st.length<2)o.st.unshift({b:[]});o.st.forEach((p,i)=>{p.nr=0})}start[o.q.id]=u.length;for(let i=0;i<o.st.length;i+=pion?1:2)u.push({id:o.q.id,l:pion?null:o.st[i],p:o.st[i+(pion?0:1)]})}
    s=gdzie&&start[gdzie.id]!==undefined?min(u.length-1,start[gdzie.id]+min(gdzie.o,ileW(gdzie.id)-1)):0}
  const ileW=id=>{const i=dzialy.findIndex(q=>q.id===id),n=dzialy[i+1];return(n?start[n.id]:u.length)-start[id]};
  const daj=(Q,p)=>{Q.pg=p;Q.s.replaceChildren(...(p?.b||[]));Q.nowa=false;Q.prz=0;Q.brudna=true},postaw=n=>{s=n;daj(K,u[n].p);if(!pion)daj(KL,u[n].l)},maluj=()=>{for(const q of strony())if(q.brudna){q.brudna=false;q.rysuj()}},kopia=(z,c,t)=>{const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.drawImage(z,0,0);t.needsUpdate=true};
  const jaki=(m,f,b)=>{m.material.map=f;m.material.userData.uB.value=b};
  /* ---------- przewracanie ---------- */
  /* n: do której rozkładówki; z ręki idzie jedna kartka, a do działu leci ich kilka */
  function lec(n,reczna){if(ruch||pk||n===s||n<0||n>=u.length)return false;const z=s,k=n>z?1:-1,Z=zb,ile=reczna?1:min(4,ceil(abs(n-z)**.75));ark.poloz();maluj();
    if(k>0){kopia(K.c,Z.cF,Z.tF);if(!pion)kopia(KL.c,Z.cS,Z.tS)}else{if(!pion)kopia(KL.c,Z.cB,Z.tB);kopia(K.c,Z.cS,Z.tS)}
    postaw(n);maluj();if(k>0){if(!pion)kopia(KL.c,Z.cB,Z.tB)}else kopia(K.c,Z.cF,Z.tF);
    if(spokojnie&&!reczna){DZ.kartkuj(1);return true}
    const F=Z.tF,B=pion?Z.tL:Z.tB,X=Z.tX;Z.li.forEach((m,i)=>{m.visible=false;if(i<ile){const pierw=i===0,ost=i===ile-1;k>0?jaki(m,pierw?F:X,ost?B:X):jaki(m,ost?F:X,pierw?B:X)}});
    /* stara strona leży, dopóki kartka jej nie przykryje */const st=Z.stara;st.visible=k<0||!pion;(k>0?LE:PR).add(st);st.position.x=(k>0?-1:1)*W/2;(k>0?KL||K:K).zakryta=st.visible;
    ruch={k,z,n,ile,t:0,g:k>0?0:1,v:0,cel:k>0?0:1,reka:!!reczna,szyb:1};if(!reczna)szelest(ile);return true}
  function szelest(ile){DZ.kartkuj(ile>1?1.1:.95);for(let i=1;i<min(3,ile);i++)setTimeout(()=>otw&&DZ.kartkuj(1.2),120*i)}
  function polozona(tam){const r=ruch;ruch=null;for(const m of zb.li)m.visible=false;zb.stara.visible=false;for(const q of strony())q.zakryta=false;if(!tam)postaw(r.z)}
  const idz=id=>{const n=start[id];if(n===undefined||n===s)return;lec(n)};
  function dalej(){if(ruch){ruch.szyb=2.4;return}if(s<u.length-1)lec(s+1,0)}function wstecz(){if(ruch){ruch.szyb=2.4;return}if(s>0)lec(s-1,0)}
  /* ---------- zagięte kartki: zdjęcie osoby ---------- */
  function zagnij(id){if(ruch||pk)return;const l=!pion&&podglad.gdzie(id,u)<s,Z=zb,Q=l?KL:K,pg=Q.pg;ark.poloz();maluj();if(l)kopia(Q.c,Z.cB,Z.tB);else kopia(Q.c,Z.cF,Z.tF);daj(Q,podglad.strona(id,l));maluj();Z.li.forEach((m,i)=>{m.visible=i<3;jaki(m,!l&&!i?Z.tF:Z.tX,l&&!i?Z.tB:Z.tX)});pk={id,l,Q,pg,g:l?1:0,cel:.5};DZ.kartkuj(.8)}
  function odegnij(){if(!pk||pk.wraca)return;pk.wraca=1;pk.cel=pk.l?1:0;DZ.kartkuj(1)}
  /* ---------- kartka w ręce ---------- */
  const _pl=new THREE.Plane(),_pn=new THREE.Vector3(),_pp=new THREE.Vector3(),_v=new THREE.Vector3();
  function naZeszycie(prom){G.updateWorldMatrix(true,false);_pn.set(0,0,1).transformDirection(G.matrixWorld);_pl.setFromNormalAndCoplanarPoint(_pn,_pp.setFromMatrixPosition(G.matrixWorld));if(!prom.ray.intersectPlane(_pl,_pp))return null;G.worldToLocal(_pp);return{e:kl(_pp.x/W,-1.25,1.25),y:_pp.y/H*2}}
  /* karty strony, na której coś jest: karteczki, słowa, przyciski */
  function traf(prom){if(!otw||!G.visible||cover<.9)return null;/* odgięty arkusz zasłania to, co pod nim; leżący oddaje palcowi tylko swój wolny brzeg */const a=ark.traf(prom);if(a?.tyl)return{b:odegnij_};for(const q of strony()){if(!q.m.visible)continue;const r=q.traf(prom);if(r){if(r.b||r.s)return{...r,q};if(a&&a.u>.80)return{b:odegnij_};const x=prom.intersectObject(q.m,false)[0];return{pusto:1,l:q===KL,u:x.uv.x,v:1-x.uv.y,q}}}
    const h=prom.intersectObjects(zb.zak.map(z=>z.m),false)[0];if(h)return{b:1,zak:zb.zak.findIndex(z=>z.m===h.object)};const p=naZeszycie(prom);return p&&abs(p.y)<1.03&&abs(p.e)<1.04&&(!pion||p.e>0)?{pusto:1}:null}
  const C={jest:()=>otw,m:{get visible(){return otw}},G,
    otworz(id='indice'){zbuduj();ubierz();sek.hidden=false;const byl=otw;otw=true;nowaT=false;podpis='';if(byl){const i=start[id],w=s;sklej();if(id!==u[w]?.id&&start[id]!==undefined&&!ruch&&!pk){postaw(s);lec(start[id])}else if(!ruch&&!pk)postaw(s);return}ruch=reka=pk=null;polo();sklej();postaw(start[id]??0);cover=0;for(const Z of zb.zak)delete Z.p},
    zamknij(){sek.hidden=true},
    /* coś się zmieniło (przycisk, wiadomość z sieci): treść układa się od nowa, a strona zostaje ta sama */
    odswiez(){if(!otw||ruch||pk||reka?.kier){nowaT=otw;return}nowaT=false;sklej();postaw(s)},
    brudz(){ark.odmaluj();for(const q of strony())q.brudna=true},idz,dalej,wstecz,zagnij,odegnij,machnij(k){const t=performance.now();if(t-ostM<240)return;ostM=t;k<0?C.dalej():C.wstecz()},
    /* wiadomość z sieci: przebudowa tylko wtedy, gdy na otwartej stronie coś się zmieniło */zmiana(){if(!otw)return;const id=u[s]?.id;if(id==='mapas')return C.brudz();if(!/tareas|casa|historia/.test(id||''))return;const t=dzialy.find(q=>q.id===id).tresc().map(e=>e.textContent).join('|');if(podpis&&t!==podpis)C.odswiez();podpis=t},przewin(){},
    traf(prom){if(ruch||pk)return pk?{b:1}:null;return traf(prom)},
    nad(q){for(const p of strony())p.nad(q&&p.slowa.includes(q)?q:null)},
    zlap(prom){reka=null;if(!otw||ruch||pk||cover<.9)return false;const q=naZeszycie(prom);if(!q)return false;const a=ark.traf(prom);if(a&&(a.tyl||a.u>.74)&&ark.zlap(q.e*W)){reka={ark:1};return true}reka={e0:q.e,e:q.e,kier:0};return true},
    ciagnij(prom){const h=reka;if(!h||!otw)return;const q=naZeszycie(prom);if(!q)return;if(h.ark)return ark.ciagnij(q.e*W);h.e=q.e;if(!h.kier){const d=q.e-h.e0;if(abs(d)<.035)return;const k=d<0?1:-1;if(!pion&&(k>0?h.e0<-.03:h.e0>.03))return;if(!lec(s+k,1))return;h.kier=k}
      if(!ruch)return;const od_=h.kier>0?1:-1,e=kl(q.e,-1,1),r=(od_-h.e0)*(h.kier>0?kl((e+1)/(h.e0+1.001)):kl((1-e)/(1.001-h.e0)));ruch.cel=zBrzegu(kl(e+r,-1,1));return true},
    pusc(){const h=reka;reka=null;if(h?.ark)return ark.pusc();if(!h||!h.kier)return false;if(ruch?.reka){const lewo=h.kier>0?h.e<h.e0-(pion?.30:.42):h.e<h.e0+(pion?.30:.42);ruch.reka=false;ruch.wolna=1;ruch.cel=lewo?1:0;DZ.kartkuj(1)}return true},
    /* karteczka: czy na wierzchu leży kartka ze znaczeniem słowa (dotknięcie obok najpierw ją chowa) */
    tknij(prom,dl,karteczka){if(!otw)return;if(pk)return dl?undefined:odegnij();if(ruch){ruch.szyb=2.4;return}const r=traf(prom);if(!r){if(!dl){if(karteczka)slowko.schowaj();else C.zamknij()}return}
      if(r.zak!==undefined){if(!dl){slowko.schowaj();idz(dzialy[r.zak].id)}return}if(r.s&&(dl||!r.s.dl)){const id=imieZ(r.s.t);if(id&&r.q&&!wlasna(r.q,id)&&podglad.gdzie(id,u)>=0){slowko.schowaj();return zagnij(id)}return slowko(r.s.t,r.q,r.s)}if(dl)return;slowko.schowaj();if(r.b){if(r.b.tagName==='INPUT')r.b.focus();else r.b.click();return}
      /* brzeg pustej strony przekłada kartkę */if(!karteczka&&r.u!==undefined){if(r.l?r.u<.22:pion&&r.u<.14)C.wstecz();else if(!r.l&&r.u>(pion?.84:.78))C.dalej()}},
    uloz(vw,vh,dt,jas){if(otw&&sek.hidden){otw=false;reka=null;if(pk){daj(pk.Q,pk.pg);pk=null;for(const m of zb.li)m.visible=false}if(ruch)polozona(ruch.g>.5===ruch.k>0);DZ.kartkuj(.5)}if(!zb||!otw&&wid<=0){if(G.visible)G.visible=RP.visible=RL.visible=false;return}
      czas+=dt;wid+=((otw?1:0)-wid)*(1-exp(-dt*(otw?9:7)));cover=kl(cover+(otw?(wid>.5?dt*(spokojnie?9:2.9):0):-dt*4.2));if(!otw&&wid<.02){wid=0;G.visible=RP.visible=RL.visible=false;for(const q of strony()){q.s.replaceChildren();q.m.visible=false}return}
      G.visible=true;if(nowaT&&!ruch&&!pk&&!reka?.kier)C.odswiez();const Z=zb,c=gl(cover),e=1-Math.pow(1-wid,2),sk=pion?min(vw*.945/W,vh*.90/(H+TH*1.9)):min((vw-.030)/(2*(W+TW)),vh*.905/H),gx=pion?-vw/2+(vw-W*sk)*.62:-(1-c)*W*sk/2,gy=pion?-TH*sk*.8:.004;
      G.scale.setScalar(sk);G.position.set(gx,gy+sin(czas*1.05)*.0011-(1-e)*.75,-.6-(sk-1)*.012);G.rotation.set(-.045+(1-e)*.45,0,sin(czas*.75)*.0022);LE.rotation.y=mix(PI-UCH-.02,UCH,c);LE.position.z=mix(.024,0,c);
      /* ---------- kartki w locie ---------- */
      let kon=null;const gi=[];if(ruch){const r=ruch;if(r.reka||r.wolna){const g0=r.g;if(r.reka){r.g+=(r.cel-r.g)*(1-exp(-dt*(spokojnie?40:16)));r.v=(r.g-g0)/max(dt,.001)}else{const n=max(1,ceil(dt/.016)),h=dt/n;for(let i=0;i<n;i++){r.v+=((r.cel-r.g)*(spokojnie?160:46)-r.v*(spokojnie?26:11))*h;r.g=kl(r.g+r.v*h)}}gi[0]=r.g;if(r.wolna&&abs(r.cel-r.g)<.006&&abs(r.v)<.12)kon=r.k>0?r.cel>.5:r.cel<.5}
        else{r.t+=dt*r.szyb;const T=r.ile>1?.46:.62,od=.105;for(let i=0;i<r.ile;i++){const p=kl((r.t-i*od)/T);gi[i]=r.k>0?gl(p):1-gl(p)}r.g=gi[0];if(r.t>=T+(r.ile-1)*od)kon=true}
        Z.li.forEach((m,i)=>{if(i>=r.ile){m.visible=false;return}m.visible=true;/* która kartka leży wyżej, zależy od strony, po której jest */zegnij(m,gi[i],r.k>0?.0100-i*.0008+gi[i]*i*.0016:.0100-i*.0008+(1-gi[i])*i*.0016)});if(kon!==null)polozona(kon)}
      if(pk){const q=pk;q.g+=(q.cel-q.g)*(1-exp(-dt*(spokojnie?40:7.5)));for(let i=0;i<3;i++)zegnij(Z.li[i],q.l?min(1,q.g+i*.024*(1-q.g)):max(0,q.g-i*.024*q.g),.0100-i*.0008);if(q.wraca&&abs(q.cel-q.g)<.012){for(const m of Z.li)m.visible=false;daj(q.Q,q.pg);pk=null}}
      ark.uloz(dt,jas,strony().map(q=>q.pg?.hoja).find(Boolean),otw&&!ruch&&!pk&&cover>.97);
      for(const q of strony()){const w=cover>.04;if(w&&q.brudna&&(otw||q.pg?.hoja)){q.brudna=false;q.rysuj()}q.m.visible=w&&!q.zakryta;q.m.material.color.setScalar(jas)}
      for(const m of [Z.gora,Z.lewa,Z.stara,...Z.li])m.material.color.setScalar(jas);
      /* im dalej, tym więcej kartek leży po lewej */const ud=u.length>1?s/(u.length-1):0;Z.blL.scale.z+=((.35+.75*ud)-Z.blL.scale.z)*(1-exp(-dt*6));Z.blP.scale.z+=((1.0-.55*ud)-Z.blP.scale.z)*(1-exp(-dt*6));Z.blP.position.z=.0062-.006*Z.blP.scale.z;Z.blL.position.z=.0062-.005*Z.blL.scale.z;
      /* ---------- karteczki działów ---------- */
      const tu=u[ruch?ruch.n:s]?.id;let nrT=0;const wL=ruch?dzialy.map((q,i)=>i).filter(i=>(ruch.z>start[dzialy[i].id])!==(ruch.n>start[dzialy[i].id])):[];if(ruch&&ruch.k<0)wL.reverse();
      Z.zak.forEach((z,i)=>{const id=dzialy[i].id,akt=id===tu;z.sk+=((akt?1:0)-z.sk)*(1-exp(-dt*9));z.m.material.color.setScalar(jas*(i===nadZ?1.04:akt?1:.90));
        if(pion){const kol=i%4,wyz=i>3;{/* karteczki trzymają się kartek, więc leżą nad okładką i pochylają się razem ze stroną */const x=(kol+.5)*W/4;z.m.position.set(x,H/2+TH*(wyz?1.30:.40)+z.sk*.0035,sin(UCH)*x+(wyz?.0040:.0056));z.m.rotation.set(0,-UCH,0)}z.m.visible=cover>.55;return}
        let p=s>start[id]?1:0;if(ruch){const j=wL.indexOf(i);if(j>=0){const w=ruch.ile>1&&wL.length>1?round(j/(wL.length-1)*(ruch.ile-1)):0;p=gi[w]??ruch.g}else p=ruch.n>start[id]?1:0}
        const b=zegnij(null,p,.0),f=b[2],r=TW/2-.007+z.sk*.004;z.m.position.set(b[0]+cos(f)*r,H*.5-.024-i*(H-.040)/dzialy.length,b[1]*(p>0&&p<1?1:.0)+(p>0&&p<1?.006:sin(UCH)*(W+r)+.0052)+sin(f)*r*(p>0&&p<1?1:0));z.m.rotation.set(0,-f,0);
        /* po lewej stronie karteczki widać dopiero, gdy okładka jest otwarta */z.m.visible=p>.5?cover>.96:cover>.02||true});
      /* ---------- łapy ---------- */
      ubierz();G.updateMatrix();const lap=(R,l)=>{if(pion&&l)return;/* łapa idzie z rogiem kartki, którą przewraca, a potem wraca na swoje miejsce */const kart=pk?pk.l===l:ruch?(ruch.k<0)===l:false,x0=(l?-1:1)*(W-.030),y0=-H/2+.034,z0=sin(UCH)*W+.0085;let x=x0,y=y0,z=z0,cel=0;if(kart){const g=pk?pk.g:ruch.g,dr=l?1-g:g;const b=zegnij(null,g,.010);const w=pk?1:1-gl((dr-.58)/.30);x=mix(x0,b[0]-cos(b[2])*.022,w);z=mix(z0,b[1]+.004,w);y=y0+sin(kl(dr)*PI)*.012;cel=w*dr}
        R.o??={x,y,z,r:0};const a=1-exp(-dt*(kart?26:11)),o=R.o;o.x+=(x-o.x)*a;o.y+=(y-o.y)*a;o.z+=(z-o.z)*a;o.r+=(cel-o.r)*a;_v.set(o.x,o.y,o.z).applyMatrix4(G.matrix);R.position.copy(_v);R.position.y-=(1-gl(cover*1.3))*(l?.5:0);R.scale.setScalar(pion?.92:1.14);R.rotation.set(0,(l?1:-1)*o.r*.9,(l?-1:1)*o.r*.25);R.visible=true};lap(RP,false);lap(RL,true)},
    nadZakl(i){nadZ=i??-1},pole:()=>null,
    stan:()=>({otw,s,n:u.length,id:u[s]?.id,start:{...start},ruch:ruch&&{k:ruch.k,g:+ruch.g.toFixed(2),ile:ruch.ile},pk:pk&&{id:pk.id,l:pk.l,g:+pk.g.toFixed(2)},ark:ark.stan(),cover:+cover.toFixed(2),wid:+wid.toFixed(2),t:strony().map(q=>q.s.textContent),cal:strony().map(q=>[q.cal|0,q.H]),nr:strony().map(q=>q.pg?.nr),sk:G.scale.x,W,H,PW,PH,
      /* punkt na ekranie, do testów: słowo albo przycisk o danej treści, karteczka działu */
      ekr(q){let m,x,y;if(q.zak!==undefined){m=zb.zak[q.zak].m;x=(m.position.x>0?1:-1)*TW*.25*(pion?0:1)*(abs(m.rotation.y)>1?-1:1);y=0}else for(const Q of strony()){const p=q.s?Q.slowa.filter(p=>!p.dl).find(p=>p.t===q.s):Q.pola.find(p=>p.b.textContent.includes(q.b)&&(q.b||p.b.className.includes(q.k||'')));if(p){m=Q.m;x=(p.x+p.w/2)/PW-.5;y=.5-(p.y+p.h/2)/PH;break}}if(!m)return null;m.updateWorldMatrix(true,false);return new THREE.Vector3(x,y,0).applyMatrix4(m.matrixWorld).toArray()},
      rog(l,x=.93,y=.5){const m=l?zb.lewa:zb.gora;m.updateWorldMatrix(true,false);return new THREE.Vector3((l?-1:1)*W*(x-.5),H*(.5-y),0).applyMatrix4(m.matrixWorld).toArray()}}),
    /* do testów: wolny brzeg arkusza w świecie */brzeg(){const p=ark.brzeg();if(!p)return null;G.updateWorldMatrix(true,false);return G.localToWorld(new THREE.Vector3(...p)).toArray()},
    kroki:[()=>{zbuduj()},()=>{ubierz()}]};
  const polo=()=>{for(const m of zb.li)m.visible=false;zb.stara.visible=false;for(const q of strony())q.zakryta=false};
  return C}
