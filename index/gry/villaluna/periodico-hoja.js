/* Papier gazety: strona tytułowa i rozkładówka rysowane na płótnie oraz trzy postacie egzemplarza (złożony, zwinięty pod pachą, otwarty).
   Druk spływa z papieru w drodze przez morze: tuż po przypłynięciu widać jeszcze litery, które się obsuwają, a po godzinie same smugi.
   Zdjęcia, krzyżówka i mapa pogody zostają. Gazeta jest o świecie z kontynentu (życzenie OP): ulica w mieście, pociąg na dworcu, wielki statek, targi.
   Zdjęcia zrobione z modeli 3D, periodico/*.webp. */
import {zloz,rysuj,ZDJ,czcionki} from './periodico-lam.js';
import {THREE,grupa,daj,rng,klocek} from './silnik.js';
const {sin,cos,PI,floor,min,max}=Math,W=512,H=716,TUSZ=[52,48,44];
const plotno=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},tus=a=>`rgba(${TUSZ[0]},${TUSZ[1]},${TUSZ[2]},${a})`;
const LIT='aeosrnidlctumpbgvyqhfzjñxAELSMPRC';
function papier(g,x,y,w,h,r){g.fillStyle='#e7dfca';g.fillRect(x,y,w,h);for(let i=0;i<900;i++){g.fillStyle=r()<.5?'rgba(120,96,60,.05)':'rgba(255,252,240,.10)';g.fillRect(x+r()*w,y+r()*h,1+r()*9,1+r()*1.6)}
  /* zaciek po morskiej wodzie */const q=g.createRadialGradient(x+w*.86,y+h*.9,10,x+w*.86,y+h*.9,w*.42);q.addColorStop(0,'rgba(170,140,90,.02)');q.addColorStop(.92,'rgba(150,118,70,.14)');q.addColorStop(1,'rgba(150,118,70,0)');g.fillStyle=q;g.fillRect(x,y,w,h)}
/* łam tekstu: st 0 – litery obsunięte, każda osobno; 1 – z wierszy zostały smugi i kilka zacieków */
function lam(g,x,y,w,h,r,st,m=9){const kon=y+h;for(let v=y+m;v<kon;v+=m*1.32){let u=x;const os=r()<.16?w*(.3+r()*.5):w;while(u<x+os){const n=2+floor(r()*8),s=min(n*m*.52,x+os-u);if(st){g.fillStyle=tus(.05+r()*.07);g.beginPath();g.ellipse(u+s/2,v-m*.3+r()*2,s/2+1,m*.34,(r()-.5)*.05,0,7);g.fill();if(r()<.10){g.fillStyle=tus(.05);g.fillRect(u+r()*s,v-m*.3,1.3,m*(1+r()*3))}}
      else for(let i=0;i*m*.52<s-1;i++){const z=r()**3,k=(r()-.5)*2*z*1.6;g.save();g.translate(u+i*m*.52,min(kon+4,v+z*m*3.2));g.rotate(k);g.fillStyle=tus(.28+.42*r()*(1-z*.6));g.fillText(LIT[floor(r()*LIT.length)],0,0);g.restore()}
      u+=s+m*.42}}}
/* tytuł: grube litery, które już się rozjechały; żadnego słowa nie da się przeczytać */
function tytul(g,x,y,w,m,r,st){const n=floor(w/(m*.62));for(let i=0;i<n;i++){if(r()<.13)continue;const u=x+(i+.5)*w/n,z=r()**2;if(st){const q=g.createLinearGradient(0,y-m*.8,0,y+m*.5);q.addColorStop(0,tus(.03));q.addColorStop(.6,tus(.16+r()*.08));q.addColorStop(1,tus(0));g.fillStyle=q;g.beginPath();g.ellipse(u,y-m*.25,m*.30,m*(.42+r()*.25),0,0,7);g.fill()}
    else{g.save();g.translate(u,y+z*m*.55);g.rotate((r()-.5)*z*1.5);g.font=`900 ${m}px Georgia,serif`;g.textAlign='center';g.fillStyle=tus(.72-.35*z);g.fillText(LIT[floor(r()*LIT.length)].toUpperCase(),0,0);g.globalAlpha=.25;g.fillRect(-m*.05,-m*.1,m*.05,m*(.5+z));g.restore()}}}
const linia=(g,x,y,w,a=.5,h=1.4)=>{g.fillStyle=tus(a);g.fillRect(x,y,w,h)};
function foto(g,im,x,y,w,h){g.fillStyle='#8d8a80';g.fillRect(x,y,w,h);if(im?.width){const s=max(w/im.width,h/im.height),a=w/s,b=h/s;g.drawImage(im,(im.width-a)/2,(im.height-b)/2,a,b,x,y,w,h)}g.strokeStyle=tus(.55);g.lineWidth=1.2;g.strokeRect(x,y,w,h)}
function krzyzowka(g,x,y,b,r){const n=11,c=b/n;g.strokeStyle=tus(.7);g.lineWidth=1.1;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const cz=((i*3+j*5)%7===0)||(i%2&&j%2&&r()<.55);if(cz){g.fillStyle=tus(.86);g.fillRect(x+i*c,y+j*c,c,c)}g.strokeRect(x+i*c,y+j*c,c,c)}}
/* mapa pogody: półwysep, same słońca i jedna chmurka */
function mapa(g,x,y,w,h){const P=[[.10,.16],[.24,.12],[.42,.15],[.60,.16],[.72,.21],[.86,.26],[.95,.30],[.93,.38],[.82,.46],[.76,.55],[.76,.66],[.70,.76],[.62,.84],[.50,.86],[.38,.92],[.33,.90],[.29,.80],[.17,.79],[.13,.78],[.15,.60],[.12,.52],[.15,.36],[.11,.26]];g.save();g.translate(x,y);g.beginPath();P.forEach(([a,b],i)=>i?g.lineTo(a*w,b*h):g.moveTo(a*w,b*h));g.closePath();g.fillStyle='rgba(120,112,96,.20)';g.fill();g.strokeStyle=tus(.75);g.lineWidth=1.8;g.lineJoin='round';g.stroke();
  for(const [a,b] of [[.30,.30],[.55,.36],[.36,.58],[.60,.66],[.76,.36],[.46,.78]]){g.strokeStyle=tus(.8);g.fillStyle='#e7dfca';for(let i=0;i<8;i++){const k=i*PI/4;g.beginPath();g.moveTo(a*w+cos(k)*9,b*h+sin(k)*9);g.lineTo(a*w+cos(k)*14,b*h+sin(k)*14);g.stroke()}g.beginPath();g.arc(a*w,b*h,7,0,7);g.fill();g.stroke()}
  g.fillStyle='#d8d0bc';g.beginPath();for(const [a,b,q] of [[-9,2,7],[0,-3,9],[10,2,7]])g.ellipse(.20*w+a,.20*h+b,q,q*.8,0,0,7);g.fill();g.stroke();g.restore()}
/* rysunki reklam: szynka i kapelusz, bez cen */
function szynka(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=tus(.62);g.beginPath();g.moveTo(-34,-6);g.bezierCurveTo(-30,-26,6,-26,20,-10);g.bezierCurveTo(28,-2,44,-6,52,-14);g.lineTo(56,-8);g.bezierCurveTo(46,4,30,10,16,14);g.bezierCurveTo(-6,24,-38,16,-34,-6);g.fill();g.fillStyle='rgba(231,223,202,.65)';g.beginPath();g.ellipse(-19,-2,9,11,.3,0,7);g.fill();g.restore()}
function kapelusz(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=tus(.72);g.beginPath();g.ellipse(0,10,40,8,0,0,7);g.fill();g.beginPath();g.moveTo(-22,10);g.bezierCurveTo(-24,-22,-10,-24,0,-18);g.bezierCurveTo(10,-24,24,-22,22,10);g.fill();g.fillStyle='rgba(231,223,202,.7)';g.fillRect(-22,1,44,5);g.restore()}
const ksiezyc=(g,x,y)=>{g.save();g.fillStyle=tus(.8);g.beginPath();g.arc(x,y,17,0,7);g.fill();g.fillStyle='#e7dfca';g.beginPath();g.arc(x-5,y-2,14,0,7);g.fill();g.restore()};
function przod(im,st){const c=plotno(W,H),g=c.getContext('2d'),r=rng(77);papier(g,0,0,W,H,r);g.textBaseline='alphabetic';tytul(g,34,66,W-68,54,r,st);linia(g,26,82,W-52,.7,3);linia(g,26,88,W-52);g.font='9px Georgia,serif';lam(g,30,90,120,12,r,st,8);lam(g,W-150,90,120,12,r,st,8);linia(g,26,106,W-52);tytul(g,34,146,W-90,32,r,st);foto(g,im,30,162,W-60,300);g.font='italic 9px Georgia,serif';lam(g,32,464,W-64,14,r,st,8);tytul(g,30,512,W*.62,24,r,st);g.font='9.5px Georgia,serif';for(let i=0;i<4;i++)lam(g,30+i*115,524,104,H-548,r,st);linia(g,26,H-14,W-52);return c}
/* lewa strona: pociąg i krowa z medalem; prawa: wielki statek i krzyżówka */
function srodek(F){const c=plotno(1024,H),g=c.getContext('2d'),r=rng(131);papier(g,0,0,1024,H,r);g.font='9.5px Georgia,serif';tytul(g,30,48,440,30,r,1);linia(g,26,60,460);foto(g,F.tren,30,72,322,210);lam(g,364,72,120,210,r,1);for(let i=0;i<3;i++)lam(g,30+i*154,292,142,78,r,1);linia(g,26,380,460);
  foto(g,F.vaca,30,392,180,150);tytul(g,224,414,256,20,r,1);for(let i=0;i<2;i++)lam(g,224+i*132,424,122,118,r,1);linia(g,26,554,460);tytul(g,30,584,300,20,r,1);for(let i=0;i<3;i++)lam(g,30+i*154,596,142,H-620,r,1);
  foto(g,F.barco,546,40,450,230);tytul(g,546,304,300,24,r,1);for(let i=0;i<3;i++)lam(g,546+i*154,318,142,110,r,1);linia(g,540,444,458);krzyzowka(g,546,460,214,r);lam(g,776,460,220,H-484,r,1);
  const q=g.createLinearGradient(496,0,528,0);q.addColorStop(0,'rgba(90,70,40,0)');q.addColorStop(.5,'rgba(90,70,40,.30)');q.addColorStop(1,'rgba(90,70,40,0)');g.fillStyle=q;g.fillRect(496,0,32,H);return c}
/* ostatnia strona: pogoda z księżycem w rogu, reklamy */
function tyl(){const c=plotno(W,H),g=c.getContext('2d'),r=rng(203);papier(g,0,0,W,H,r);g.font='9.5px Georgia,serif';tytul(g,30,48,300,30,r,1);linia(g,26,60,W-52);mapa(g,34,78,330,280);ksiezyc(g,446,104);lam(g,366,140,118,210,r,1);linia(g,26,374,W-52);g.strokeStyle=tus(.6);g.lineWidth=2;g.strokeRect(30,390,218,170);szynka(g,130,464,1.35);g.strokeRect(264,390,218,170);kapelusz(g,372,466,1.4);lam(g,50,520,178,26,r,1,10);lam(g,284,520,178,26,r,1,10);for(let i=0;i<3;i++)lam(g,30+i*154,576,142,H-600,r,1);linia(g,26,H-14,W-52);return c}
/* gazeta otwarta, widziana z zewnątrz: ostatnia strona po lewej, tytułowa po prawej */
const zewn=(im,st)=>{const c=plotno(W*2,H),g=c.getContext('2d');g.drawImage(tyl(),0,0);g.drawImage(przod(im,st),W,0);return c};
let T=null,nrD='';
/* tekstury: [strona tytułowa z literami, bez liter, środek]; zdjęcia dochodzą, gdy się wczytają */
export function kartki(){if(T)return T;const tx=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t},m=t=>new THREE.MeshStandardMaterial({map:t,roughness:.96,side:THREE.FrontSide});
  const p0=tx(przod(null,0)),p1=tx(przod(null,1)),F={},s=tx(srodek(F)),z0=tx(zewn(null,0)),z1=tx(zewn(null,1));T={nowa:m(p0),stara:m(p1),zNowa:m(z0),zStara:m(z1),srodek:m(s),bok:new THREE.MeshStandardMaterial({color:0xd8cfb8,roughness:1})};
  const wez=(n,f)=>{const i=new Image();i.onload=()=>f(i);i.src=new URL('./periodico/'+n+'.webp',import.meta.url).href};wez('ciudad',i=>{if(nrD)return;for(const [t,st,f] of [[p0,0,przod],[p1,1,przod],[z0,0,zewn],[z1,1,zewn]]){t.image=f(i,st);t.needsUpdate=true}});for(const n of ['tren','vaca','barco'])wez(n,i=>{F[n]=i;if(F.tren&&F.vaca&&F.barco&&!nrD){s.image=srodek(F);s.needsUpdate=true}});return T}
/* prawdziwe strony tego numeru (periodico-lam.js) na egzemplarzach, które chodzą po wsi: te same tytuły i zdjęcia, co po otwarciu.
   Rysuje się po jednej stronie na raz, kiedy czcionka i zdjęcia już są */
export async function druk(D,n,droga){if(nrD===n+droga)return;nrD=n+droga;const moj=nrD,t=kartki(),F={};
  await Promise.all([czcionki(),...ZDJ(D).map(f=>new Promise(r=>{const i=new Image();i.onload=()=>{F[f]=i;r()};i.onerror=r;i.src=new URL('./periodico/'+f+'.webp',import.meta.url).href}))]);
  const Z=zloz(n,droga,{}),str=(k,v)=>{const c=plotno(W,H),g=c.getContext('2d');g.scale(W/660,H/924);rysuj(g,Z.str[k-1],F,()=>v);return c},obok=(a,b)=>{const c=plotno(W*2,H),g=c.getContext('2d');g.drawImage(a,0,0);g.drawImage(b,W,0);const q=g.createLinearGradient(W-16,0,W+16,0);q.addColorStop(0,'rgba(90,70,40,0)');q.addColorStop(.5,'rgba(90,70,40,.30)');q.addColorStop(1,'rgba(90,70,40,0)');g.fillStyle=q;g.fillRect(W-16,0,32,H);return c},da=(m,c)=>{m.map.image=c;m.map.needsUpdate=true},P={};
  const kroki=[()=>P.a=str(1,0),()=>P.d=str(4,0),()=>{da(t.stara,P.a);da(t.zStara,obok(P.d,P.a))},()=>P.b=str(2,0),()=>P.c=str(3,0),()=>da(t.srodek,obok(P.b,P.c)),()=>P.n=str(1,1),()=>{da(t.nowa,P.n);da(t.zNowa,obok(P.d,P.n))}];
  for(const f of kroki){if(nrD!==moj)return;f();await new Promise(r=>setTimeout(r,90))}}
/* ---------- kształty (metry); środek na dole, zdjęciem do góry, góra strony w stronę −z ---------- */
export const SZ=.285,GL=.205;/* złożona wpół */
const uvy=(g,f)=>{const p=g.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const [a,b]=f(p.getX(i),p.getY(i),p.getZ(i));u[i*2]=a;u[i*2+1]=b}g.setAttribute('uv',new THREE.BufferAttribute(u,2));return g};
let G=null;const geo=()=>G??={
  /* górna i dolna okładka złożonej gazety, lekko wypukła przy zgięciu */
  gora:(()=>{const g=new THREE.PlaneGeometry(SZ,GL,8,8).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/SZ,z=p.getZ(i)/GL;p.setY(i,.0085+.0045*max(0,z+.1)*1.4-.0025*(2*x)**4*.5+.0008*sin(x*9+z*5))}g.computeVertexNormals();return uvy(g,(x,_,z)=>[x/SZ+.5,1-(z/GL+.5)*.5])})(),
  bryla:klocek(SZ*.992,.008,GL*.985,.3).translate(0,.0042,0),
  /* otwarta: dwie strony na zewnątrz i rozkładówka w środku; x od −.28 do .28, stoi pionowo, środkiem do −z */
  otw:(()=>{const zr=(odw)=>{const g=new THREE.PlaneGeometry(.56,.40,16,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),a=Math.abs(x)/.28;p.setZ(i,.075*a-.045*a*a+.010*sin(y*9+x*6)*a);p.setX(i,x*.97)}g.computeVertexNormals();return g};const w=zr(),z=zr();
    /* środek patrzy w −z (na czytającego): odwrócone trójkąty i lustrzane u */const ix=w.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}w.computeVertexNormals();uvy(w,(x,y)=>[.5-x/.545,y/.40+.5]);w.translate(0,0,-.002);
    /* na zewnątrz: strona tytułowa po prawej ręce patrzącego z przodu (x>0), po drugiej stronie ostatnia strona */uvy(z,(x,y)=>[.5+x/.545,y/.40+.5]);return[w,z]})()};
const siatka=(g,m)=>{const o=new THREE.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;return o};
/* jeden egzemplarz: g – grupa, forma('zloz'|'rulon'|'otw'|''), wiek(0|1) – z literami albo bez */
export function egzemplarz(){const t=kartki(),q=geo(),g=new THREE.Group(),z=new THREE.Group(),o=new THREE.Group(),gora=siatka(q.gora,t.stara),dol=siatka(q.bryla,t.bok);z.add(gora,dol);const sr=siatka(q.otw[0],t.srodek),zw=siatka(q.otw[1],t.zStara);o.add(sr,zw);g.add(z,o);g.visible=false;let f='',st=1;
  return{g,z,o,forma(n){if(n===f)return;f=n;g.visible=!!n;z.visible=n==='zloz'||n==='rulon';o.visible=n==='otw';/* pod pachą jest złożona jeszcze raz, więc węższa i grubsza */z.scale.set(n==='rulon'?.52:1,n==='rulon'?2.3:1,1)},wiek(n){if(n!==st){st=n;gora.material=n?t.stara:t.nowa;zw.material=n?t.zStara:t.zNowa}},jaka:()=>f}}
/* stos: n egzemplarzy jeden na drugim, przewiązany sznurkiem */
export const NA=.0135;
export function stos(ile){const g=new THREE.Group(),t=kartki(),q=geo(),r=rng(19),l=[];for(let i=0;i<ile;i++){const e=new THREE.Group(),a=siatka(q.gora,t.stara),b=siatka(q.bryla,t.bok);a.castShadow=false;e.add(a,b);e.position.set((r()-.5)*.012,i*NA,(r()-.5)*.012);e.rotation.y=(r()-.5)*.05;g.add(e);l.push([e,a])}
  const sz=new THREE.Group();g.add(sz);const kr=[];for(const os of [0,1]){const k=grupa(()=>{const L=os?GL:SZ;daj('lina',klocek(os?.006:L+.012,.005,os?L+.012:.006),0,1,0,0,0,0,0xb99a68);for(const e of [-1,1])daj('lina',klocek(.006,1,.006),os?0:e*(L/2+.004),.5,os?e*(L/2+.004):0,0,0,0,0xb99a68)});sz.add(k);kr.push(k)}const kok=grupa(()=>{for(const e of [-1,1])daj('lina',new THREE.TorusGeometry(.020,.0035,5,12),e*.020,.008,0,0,PI/2-.3,e*.4,0,0xb99a68)});sz.add(kok);
  return{g,/* n – ile zostało, w – czy związany, st – wiek druku */ustaw(n,w,st){l.forEach(([e,a],i)=>{e.visible=i<n;a.material=st?t.stara:t.nowa});const h=max(.01,n*NA+.002);sz.visible=!!w&&n>0;for(const k of kr)k.scale.y=h;kok.position.y=h},wys:n=>n*NA}}
/* sam kształt dla plecaka i łapy (bultos.js) */
export function gazetaBulto(){const t=kartki(),q=geo(),g=new THREE.Group();g.add(siatka(q.gora,t.stara),siatka(q.bryla,t.bok));return g}
/* płótna do obejrzenia w próbach */
export const plotna=()=>{const t=kartki();return[t.zNowa,t.zStara,t.srodek].map(m=>m.map.image)};
