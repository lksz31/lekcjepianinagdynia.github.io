/* Szkolne zdjęcia: stara odbitka w dwóch połowach, jej odwrót i nowe zdjęcie, które robi osoba grająca.
   Na kartce rozmowy stara połowa blaknie po kilku sekundach, bo zjada ją światło; można ją obejrzeć jeszcze raz.
   Zdjęcie jest sprzed zniknięcia pisma, więc na szyldzie są jeszcze litery; światło zjada je jako pierwsze, plamka po plamce
   (vieja1n.webp: ten sam szyld bez nich; letrero.webp i letreron.webp: szyld z bliska, z napisem i bez).
   Pliki: fotos/vieja1.webp (połowa Luisa), fotos/vieja2.webp (druga połowa), fotos/nueva.webp (gdy ktoś nie ma swojego zdjęcia). */
import * as X from './silnik.js';
const {THREE,daj,klocek,walec}=X,OBR={},W1=705,W2=314,XN=566,W0=880,H0=634;
/* własne zdjęcie i to, ile razy ktoś już wyjmował starą odbitkę (za każdym razem jest bledsza) */
export const moje={url:null,razy:0};
const wez=n=>{const src=n==='nueva'&&moje.url||new URL(`./fotos/${n}.webp`,import.meta.url).href;if(OBR[n]?.src0===src)return OBR[n];const i=new Image();i.src0=src;i.gotowy=new Promise(r=>{i.onload=()=>r(i);i.onerror=()=>r(null)});i.src=src;return OBR[n]=i};
const papier=(g,w,h,s=5)=>{const r=X.rng(s);g.fillStyle='#e9e0c8';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.fillStyle=`rgba(${r()<.5?'150,120,76':'255,250,230'},${.02+r()*.05})`;g.beginPath();g.ellipse(r()*w,r()*h,10+r()*60,5+r()*26,r()*3,0,7);g.fill()}};
/* odwrót drugiej połowy: po imionach nie ma śladu, zostały tylko kółka po cyrklu, wyryte w papierze */
function odwrot(g,w,h){papier(g,w,h,9);const r=X.rng(77);g.strokeStyle='#cfc2a0';g.lineWidth=2;for(let i=0;i<7;i++){const y=90+i*66;g.beginPath();g.moveTo(26,y);g.lineTo(w-26,y);g.stroke()}
  /* wydrapane imię: cyrkiel stawiany raz przy razie, w trzech rządkach, zawsze ten sam promień */
  const K=[];for(let i=0;i<44;i++)K.push([62+(i%16)*10.4+r()*4,268+(i/16|0)*11+r()*5]);const R=11;for(const [x,y] of K){g.lineWidth=2;g.strokeStyle='rgba(255,252,240,.9)';g.beginPath();g.arc(x+1.3,y+1.5,R,0,7);g.stroke();g.lineWidth=1.7;g.strokeStyle='rgba(74,52,30,.78)';g.beginPath();g.arc(x,y,R,0,7);g.stroke()}
  g.fillStyle='rgba(40,26,14,.9)';for(const [x,y] of K){g.beginPath();g.arc(x,y,1.5,0,7);g.fill()}}
/* co widać na kartce: vieja1 – połowa Luisa, zapato – jej róg z bliska, vieja2, dorso – odwrót, entera – sklejona, nueva */
const WZ={letrero:[800,400,.56],vieja1:[W1,H0,.62],zapato:[420,300,.44],vieja2:[W2,H0,.30],dorso:[W2,H0,.30],vieja2c:[W2,330,.42],dorsoc:[W2,250,.46],entera:[W0,H0,.62],nueva:[880,634,.60]};
const zBliska=async(g,n,y,h)=>{const c=document.createElement('canvas');c.width=W2;c.height=H0;await rysuj[n](c.getContext('2d'));g.drawImage(c,0,y,W2,h,0,0,W2,h)};
const rysuj={
  letrero:async g=>{const i=await wez('letrero').gotowy;if(i)g.drawImage(i,0,0,800,400)},
  vieja1:async g=>{const i=await wez('vieja1').gotowy;if(i)g.drawImage(i,0,0)},
  zapato:async g=>{const i=await wez('vieja1').gotowy;if(i)g.drawImage(i,W1-262,330,210,150,0,0,420,300)},
  vieja2:async g=>{const i=await wez('vieja2').gotowy;if(i)g.drawImage(i,0,0)},
  dorso:async g=>{const i=await wez('vieja2').gotowy;odwrot(g,W2,H0);if(i){g.globalCompositeOperation='destination-in';g.save();g.translate(W2,0);g.scale(-1,1);g.drawImage(i,0,0);g.restore();g.globalCompositeOperation='source-over'}},
  /* te same połówki z bliska: tyle, ile trzeba zobaczyć */
  vieja2c:async g=>zBliska(g,'vieja2',175,330),dorsoc:async g=>zBliska(g,'dorso',170,250),
  entera:async g=>{const a=await wez('vieja1').gotowy,b=await wez('vieja2').gotowy,c=await wez('vieja1n').gotowy;if(b)g.drawImage(b,XN,0);if(a)g.drawImage(a,0,0);if(c)g.drawImage(c,424,84);g.fillStyle='rgba(236,222,176,.55)';for(const [x,y,k] of [[572,96,.10],[648,300,-.18],[690,520,.08]]){g.save();g.translate(x,y);g.rotate(k);g.fillRect(-62,-15,124,30);g.restore()}},
  nueva:async g=>{const i=await wez('nueva').gotowy;g.fillStyle='#fdfcf8';g.fillRect(0,0,880,634);if(i)g.drawImage(i,20,20,840,594)}};
/* szyld bez liter: gdzie leży na odbitce i gdzie na nim jest pismo [x, y, szerokość, wysokość] */
const BEZ={vieja1:['vieja1n',424,84,140,68,[14,8,112,42]],letrero:['letreron',0,0,800,400,[130,100,540,190]]};
/* litery znikają od lewej, plamkami, które rosną; l – ile już zniknęło (0–1) */
const PLAMY=(()=>{const r=X.rng(21),l=[];for(let i=0;i<150;i++){const x=(i%25+.5)/25+(r()-.5)*.05,y=((i/25|0)+.5)/6+(r()-.5)*.2;l.push([x,y,Math.min(.72,x*.5+r()*.24)])}return l})();
function zjedz(g,n,l){if(!BEZ[n])return;const [f,x,y,w,h,[a,b,c,d]]=BEZ[n],i=wez(f);if(!i.naturalWidth||l<=0)return;if(l>=1)return g.drawImage(i,x,y,w,h);g.save();g.beginPath();for(const [u,v,t] of PLAMY){const q=(l-t)/.28;if(q<=0)continue;const r=Math.min(1,q)*c*.075,X0=x+a+u*c,Y0=y+b+v*d;g.moveTo(X0+r,Y0);g.ellipse(X0,Y0,r,r*(.8+.4*t),t*9,0,7)}g.clip();g.drawImage(i,x,y,w,h);g.restore()}
/* kartka rozmowy rysuje się od nowa po każdej zmianie atrybutu, więc wystarczy go ruszyć */
const odnow=c=>{c.dataset.k=(+c.dataset.k||0)+1};
export function obrazekFoto(n,o={}){const [w,h,s]=WZ[n],c=document.createElement('canvas'),wz=document.createElement('canvas');c.width=wz.width=w;c.height=wz.height=h;c.className='skrawek';c.dataset.s=s;c.setAttribute('aria-label','la foto');const g=c.getContext('2d'),blad=n==='vieja1'?Math.min(.42,moje.razy*.07):0;
  if(BEZ[n])wez(BEZ[n][0]);const pok=(a,l=0)=>{g.clearRect(0,0,w,h);g.globalAlpha=1;g.drawImage(wz,0,0);if(l>0)zjedz(g,n,l);if(a>0){g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle='#f1ead6';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';g.globalAlpha=1}odnow(c)};
  rysuj[n](wz.getContext('2d')).then(()=>{const l0=n==='letrero'?0:Math.min(1,moje.razy*.34);pok(blad,l0);if(!BEZ[n]||o.stoi)return;if(n==='letrero'){const t0=performance.now(),i=setInterval(()=>{const t=(performance.now()-t0-2200)/4200;if(!c.isConnected)return clearInterval(i);if(t>0)pok(0,Math.min(1,t));if(t>=1)clearInterval(i)},90);return}moje.razy++;const t0=performance.now(),na=o.na||7000,i=setInterval(()=>{const t=performance.now()-t0;if(!c.isConnected||t>na+2600)return clearInterval(i);if(t>2600&&(t<5400||t>na))pok(blad+(.93-blad)*Math.max(0,Math.min(1,(t-na)/2400)),l0+(1-l0)*Math.min(1,(t-2600)/2600))},130)});return c}
/* ---------- to samo w świecie ---------- */
const tek=(n,o)=>{const [w,h]=WZ[n],c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;rysuj[n](c.getContext('2d')).then(()=>{o?.(c.getContext('2d'),w,h);t.needsUpdate=true});return t};
const mat={},M=(k,f)=>mat[k]??=new THREE.MeshStandardMaterial({map:f(),alphaTest:.5,roughness:.8,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});
const plat=(a,b,m)=>{const q=new THREE.PlaneGeometry(a,b,10,1),p=q.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.012*Math.pow(Math.abs(p.getX(i))/(a/2),3));q.computeVertexNormals();const o=new THREE.Mesh(q,m);o.castShadow=o.receiveShadow=true;return o};
/* połówka zdjęcia wetknięta w szparę muru: wystaje tylko kawałek */
export const polowaG=()=>plat(.115,.232,M('vieja2',()=>tek('vieja2')));
/* zdjęcie na ścianie szkoły w ramce z listewek; marca – niebieski ślad pod pustym miejscem */
export function scienneG(n,marca){const a=n==='entera'?.66:.70,b=a*H0/W0,g=new THREE.Group(),klucz=n+(marca?'M':'')+(n==='nueva'?moje.url?.length||0:'');
  const m=plat(a,b,M(klucz,()=>tek(n,(c,w,h)=>{if(!marca)return;const r=X.rng(4);for(let i=0;i<26;i++){c.strokeStyle=`rgba(${30+r()*40|0},${92+r()*40|0},${188+r()*40|0},.8)`;c.lineWidth=9+r()*7;c.lineCap='round';const x=w*.83+(r()-.5)*74,y=h*.955+(r()-.5)*14;c.beginPath();c.moveTo(x-16,y+2);c.quadraticCurveTo(x,y-5+r()*6,x+18,y-1);c.stroke()}})));m.position.z=.014;m.geometry.attributes.position.array.forEach((_,i,t)=>{if(i%3===2)t[i]=0});g.add(m);return g}
export const ramkaG=n=>{const a=n==='entera'?.66:.70,b=a*H0/W0;daj('drewno',klocek(a+.07,b+.07,.018),0,0,0,0,0,0,0x7a5a3a);for(const q of [-1,1]){daj('drewno',klocek(a+.09,.034,.036),0,q*(b/2+.018),.012,0,0,0,0x94714c);daj('drewno',klocek(.034,b+.07,.036),q*(a/2+.018),0,.012,0,0,0,0x94714c)}};
