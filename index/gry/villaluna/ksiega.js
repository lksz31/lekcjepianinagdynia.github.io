/* Książka w łapach: okładka, rozkładówka i kartka, która naprawdę się wygina przy przekładaniu. Na szerokim ekranie druk jest
   po obu stronach, a pierwsza rozkładówka ma po lewej pusto i po prawej sam tytuł; książka z rycinami ma je po lewej. Na telefonie
   jedna strona naraz. Tekst jest zwykłą sekcją HTML (czytniki ekranu,
   klawiatura), a na papier przenosi go Karta, więc każde słowo można sprawdzić.
   Oprawa jest twarda: przednia deska to sztywna płyta z grubością, która obraca się na zawiasie przy grzbiecie; gną się tylko kartki.
   Kartkę trzyma się palcem albo myszką: idzie za ręką, a puszczona po lewej stronie książki przewraca się na lewo, po prawej wraca. */
import {THREE,V,rng} from './silnik.js';
import {Karta,STYLE,olowek} from './papier.js';
import {Pismo} from './pismo.js';
import {brudOkladki,brudStrony,starteLitery} from './brud.js';
const {PI,sin,cos,min,max,abs,round}=Math,kl=(x,a=0,b=1)=>min(b,max(a,x)),gl=(a,b,x)=>{x=kl((x-a)/(b-a));return x*x*(3-2*x)};
/* książki mają własny krój, inny niż rozmowy: Ibarra, wzorowany na dawnym hiszpańskim druku */
export const DRUK_KS='"Ibarra Real Nova",Georgia,"Noto Serif",serif';
/* czyje pismo na marginesie: kolor, pochylenie i wielkość; „?” – ta sama ręka co na dawnych szyldach */
const REKI={benito:['#6a5a4a',.04,46],carmen:['#7a3a4a',.03,44],nico:['#b5601c',-.08,52],trini:['#c08a10',.12,56],pedro:['#4a4038',-.02,46],maria:['#5a5a66',.05,44],kram:['#7a3a2a',.02,46],paco:['#3a3026',-.05,48],duende:['#4a6a3a',.10,46],ines:['#24409a',.03,42],rosa:['#8a3a5a',.0,46],luis:['#2a3a4a',-.01,40],mar:['#2a5a6a',.06,46],ladron:['#6a4a2a',-.07,42],luz:['#5a5a5e',.02,44],salva:['#3a4658',-.02,46],nuria:['#2f6a70',.04,43],quique:['#7a5a1a',-.06,50],remedios:['#6a2f3c',.05,42],'?':['#1f5fa8',-.10,52]};
const canv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},hex=k=>'#'+k.toString(16).padStart(6,'0'),ciem=(k,m)=>{const c=new THREE.Color(k).multiplyScalar(m);return'#'+c.getHexString()};
/* stary papier: włókna, plamki, cień przy grzbiecie i brzegi kartek leżących pod spodem */
function papier(W,H,lewa,nr){const c=canv(W,H),g=c.getContext('2d'),r=rng(77+nr*13+(lewa?5:0));g.fillStyle='#f3e9d0';g.fillRect(0,0,W,H);
  for(let i=0;i<2600;i++){g.fillStyle=`rgba(${r()<.5?'120,90,50':'255,250,235'},${r()*.07})`;g.fillRect(r()*W,r()*H,1+r()*9,1+r()*2)}for(let i=0;i<16;i++){const x=r()*W,y=r()*H,q=20+r()*90,o=g.createRadialGradient(x,y,2,x,y,q);o.addColorStop(0,`rgba(150,112,60,${.02+r()*.05})`);o.addColorStop(1,'rgba(150,112,60,0)');g.fillStyle=o;g.fillRect(x-q,y-q,q*2,q*2)}
  const s=lewa?W:0,z=lewa?-1:1,a=g.createLinearGradient(s,0,s+z*W*.16,0);a.addColorStop(0,'rgba(70,45,20,.42)');a.addColorStop(.35,'rgba(90,60,30,.13)');a.addColorStop(1,'rgba(90,60,30,0)');g.fillStyle=a;g.fillRect(0,0,W,H);
  const b=lewa?0:W,n=5;for(let i=0;i<n;i++){g.fillStyle=`rgba(95,66,34,${.30-i*.04})`;g.fillRect(b-z*(2+i*4.2)-1,3+i*1.5,1.5,H-6-i*3)}const e=g.createLinearGradient(b,0,b-z*W*.05,0);e.addColorStop(0,'rgba(110,80,40,.22)');e.addColorStop(1,'rgba(110,80,40,0)');g.fillStyle=e;g.fillRect(0,0,W,H);return c}
function oprawa(W,H,k){const c=canv(W,H),g=c.getContext('2d'),r=rng(k%997);g.fillStyle=hex(k);g.fillRect(0,0,W,H);for(let i=0;i<3800;i++){g.fillStyle=`rgba(${r()<.55?'0,0,0':'255,240,210'},${r()*.075})`;g.fillRect(r()*W,r()*H,1+r()*3,1+r()*7)}
  const a=g.createLinearGradient(0,0,W*.12,0);a.addColorStop(0,'rgba(0,0,0,.38)');a.addColorStop(.6,'rgba(0,0,0,.05)');a.addColorStop(.75,'rgba(255,240,210,.16)');a.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=a;g.fillRect(0,0,W,H);g.strokeStyle='#e2c06a';g.globalAlpha=.75;g.lineWidth=4;g.strokeRect(W*.10,H*.055,W*.83,H*.89);g.lineWidth=1.6;g.strokeRect(W*.10+11,H*.055+11,W*.83-22,H*.89-22);
  for(const [x,y] of [[.10,.055],[.93,.055],[.10,.945],[.93,.945]]){g.save();g.translate(x*W,y*H);g.fillStyle='#e2c06a';g.beginPath();g.arc(0,0,9,0,7);g.fill();g.restore()}g.globalAlpha=.16;for(const [x,y] of [[0,0],[W,0],[W,H],[0,H]]){const o=g.createRadialGradient(x,y,4,x,y,110);o.addColorStop(0,'#f4dcae');o.addColorStop(1,'rgba(244,220,174,0)');g.fillStyle=o;g.fillRect(x-110,y-110,220,220)}g.globalAlpha=1;return c}
STYLE.ksiazka={tlo:null,txt:'#2c251d',es:'#1c4f9c',h:'#8f3a22',tr:'#8f3a22',guz:'#e2d2a8',waz:'#d8b061',kr:'#b99a63',kroj:DRUK_KS};
STYLE.oprawa={tlo:null,txt:'#f6e6b8',es:'#f6e6b8',h:'#f3d684',guz:'#e6d2a0',waz:'#d8b061',kr:'#e2c06a',kroj:DRUK_KS,srodek:1,gt:'#2c251d'};

/* rzeczy znalezione między kartkami; rysowane tak, jakby leżały na papierze */
const RZECZ={
 1(g){g.strokeStyle='#4f86b8';g.lineWidth=17;g.lineCap='butt';for(let i=0;i<4;i++){g.beginPath();g.ellipse(-58+i*36,Math.sin(i)*7,27,34,.35,.5,5.6);g.globalAlpha=.95;g.stroke();g.lineWidth=17-i}g.globalAlpha=1;g.strokeStyle='#e6cfa0';g.lineWidth=3;for(let i=0;i<4;i++){g.beginPath();g.ellipse(-58+i*36,Math.sin(i)*7,20,27,.35,.7,5.2);g.stroke()}},
 3(g){g.lineCap='round';for(let j=0;j<3;j++){g.strokeStyle=['#c9b07c','#a98d58','#dcc794'][j];g.lineWidth=7;g.beginPath();for(let i=0;i<=70;i++){const x=-130+i*3.7,y=Math.sin(i*.09)*26+Math.sin(i*.75+j*2.1)*6;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}g.lineWidth=2;for(let i=0;i<9;i++){g.beginPath();g.moveTo(128,20);g.lineTo(140+i*2,-6+i*7);g.stroke()}},
 4(g){g.rotate(-.12);g.fillStyle='rgba(240,150,60,.42)';g.beginPath();for(let i=0;i<=40;i++){const a=i/40*2*PI,q=92+Math.sin(i*2.7)*11+Math.sin(i*1.3)*6;g.lineTo(cos(a)*q,sin(a)*q*.92)}g.fill();g.strokeStyle='rgba(180,80,20,.35)';g.lineWidth=2;for(let i=0;i<13;i++){const a=i*.49;g.beginPath();g.moveTo(cos(a)*12,sin(a)*10);g.lineTo(cos(a+.12)*86,sin(a+.12)*78);g.stroke()}g.fillStyle='rgba(190,60,20,.62)';g.font=`700 34px ${DRUK_KS}`;g.textAlign='center';g.beginPath();g.arc(0,0,27,0,7);g.lineWidth=3;g.stroke();g.beginPath();g.ellipse(0,2,15,14,0,0,7);g.fill();g.fillStyle='rgba(70,120,40,.7)';g.beginPath();g.ellipse(9,-15,9,4,-.5,0,7);g.fill()},
 7(g){g.rotate(.09);g.fillStyle='#f7f1df';const w=104,h=126;g.beginPath();g.rect(-w/2,-h/2,w,h);g.fill();g.globalCompositeOperation='destination-out';for(let i=0;i<=8;i++)for(const s of [-1,1]){g.beginPath();g.arc(-w/2+i*w/8,s*h/2,4.6,0,7);g.fill()}for(let i=0;i<=10;i++)for(const s of [-1,1]){g.beginPath();g.arc(s*w/2,-h/2+i*h/10,4.6,0,7);g.fill()}g.globalCompositeOperation='source-over';g.fillStyle='#2f5f9a';g.fillRect(-w/2+13,-h/2+13,w-26,h-26);g.fillStyle='#f3e9c8';g.beginPath();g.arc(8,-20,17,0,7);g.fill();g.fillStyle='#2f5f9a';g.beginPath();g.arc(16,-25,15,0,7);g.fill();g.strokeStyle='#dfe9ee';g.lineWidth=4;for(let j=0;j<3;j++){g.beginPath();for(let i=0;i<=20;i++){const x=-w/2+15+i*(w-30)/20,y=16+j*13+Math.sin(i*1.1+j)*4;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}},
 8(g){g.rotate(-.5);g.lineCap='round';const p=new Path2D('M-120 10 C-70 -34 40 -36 116 -8 C60 26 -50 38 -120 10Z');g.fillStyle='#f4f2ec';g.fill(p);g.strokeStyle='#9aa0a8';g.lineWidth=1.6;g.stroke(p);for(let i=0;i<26;i++){const x=-104+i*8;g.strokeStyle=i>18?'#5a5f68':'#c3c6c8';g.beginPath();g.moveTo(x,2-x*.05);g.lineTo(x+22,-24+abs(x)*.10);g.moveTo(x,2-x*.05);g.lineTo(x+22,24-abs(x)*.10);g.stroke()}g.strokeStyle='#d8c9a8';g.lineWidth=5;g.beginPath();g.moveTo(-160,14);g.quadraticCurveTo(-30,4,100,-7);g.stroke()},
 9(g){const o=g.createRadialGradient(-14,-16,4,0,0,56);o.addColorStop(0,'#fffaf0');o.addColorStop(.55,'#f1e4c4');o.addColorStop(1,'#dcc793');g.fillStyle=o;g.beginPath();for(let i=0;i<=30;i++){const a=i/30*2*PI,q=48+Math.sin(i*1.7)*4;g.lineTo(cos(a)*q,sin(a)*q*.94)}g.fill();g.beginPath();g.ellipse(76,34,13,10,.4,0,7);g.fill();g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.ellipse(-17,-20,12,6,-.6,0,7);g.fill()},
 11(g){g.save();g.rotate(.2);g.fillStyle='#e9dfc6';g.beginPath();for(const [x,y] of [[-92,-58],[-20,-82],[70,-70],[96,-10],[74,62],[-14,80],[-88,52]])g.lineTo(x,y);g.fill();g.strokeStyle='rgba(120,90,50,.4)';g.lineWidth=2;for(const [a,b,c,d] of [[-80,-46,-22,-14],[66,-60,22,-18],[70,52,20,22],[-76,44,-24,18]]){g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}g.restore();const o=g.createRadialGradient(-10,-12,3,0,0,42);o.addColorStop(0,'#f0dc9a');o.addColorStop(.7,'#c49a4a');o.addColorStop(1,'#8a6a2a');g.fillStyle=o;g.beginPath();g.arc(0,0,40,0,7);g.fill();g.strokeStyle='#7a5a22';g.lineWidth=2.5;g.beginPath();g.arc(0,0,33,0,7);g.stroke();g.beginPath();g.moveTo(-12,10);g.quadraticCurveTo(-14,-18,8,-16);g.quadraticCurveTo(14,-2,2,2);g.stroke()},
 14(g){g.rotate(-.06);g.fillStyle='#e6d8b0';g.beginPath();g.moveTo(-104,-70);g.lineTo(98,-78);for(const [x,y] of [[84,-30],[92,-4],[62,16],[70,44],[26,52],[8,74],[-36,64],[-58,80],[-104,70]])g.lineTo(x,y);g.fill();g.strokeStyle='#6f98ae';g.lineWidth=3;for(let j=0;j<4;j++){g.beginPath();for(let i=0;i<=24;i++){const x=-92+i*6.4,y=-46+j*24+Math.sin(i*.9+j*1.4)*4;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}/* czerwone kółko narysowane ręką: koniec mija początek */g.strokeStyle='#b8301c';g.lineWidth=7;g.lineCap='round';g.beginPath();for(let i=0;i<=30;i++){const a=-1.9+i*.225,r=21+i*.10;g.lineTo(-10+Math.cos(a)*r*1.12,-4+Math.sin(a)*r*.92)}g.stroke()}};

export function stworzKsiege({gUI,$,el,gzik,DZ,Lektor,slowko,pionowo,spokojnie,poznaj,przeklad,obrazek,zRycinami}){
  const pion=pionowo,PW=pion?760:900,PH=pion?1390:1240,sek=$('ksiega'),G=new THREE.Group(),stro=()=>{const d=el('div');sek.append(d);return new Karta(d,'ksiazka',PW,PH,{minH:PH,mg:pion?62:92,ks:pion?48:54,sk:pion?1.12:1.22,gz:pion?24:27})},KL=stro(),K=stro();gUI.add(G);G.visible=false;/* KL – strona lewa, K – prawa */
  const tx=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return t},mt=(map,o={})=>new THREE.MeshBasicMaterial({map,transparent:true,depthTest:false,depthWrite:false,fog:false,...o});
  const plaska=(map,rz)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1).translate(.5,0,0),mt(map));m.renderOrder=rz;m.frustumCulled=false;G.add(m);return m};
  // deski oprawy, lewa strona, którą kartka dopiero przykrywa, prawa strona spod kartki wracającej i kartka w ruchu
  const cL=canv(PW,PH),cF=canv(PW,PH),cB=canv(PW,PH),tL=tx(cL),tF=tx(cF),tB=tx(cB),cP=canv(PW,PH),tP=tx(cP),lewa=plaska(tL,21),pod=plaska(tP,23);pod.visible=false;for(const [q,rz] of [[KL,21],[K,22]]){q.m.geometry=new THREE.PlaneGeometry(1,1).translate(.5,0,0);q.m.renderOrder=rz;G.add(q.m)}
  const N=26,WI=8,lis=(map,strona,rz)=>{const g=new THREE.PlaneGeometry(1,1,N,WI);g.setAttribute('color',new THREE.BufferAttribute(new Float32Array((N+1)*(WI+1)*3).fill(1),3));if(strona===THREE.BackSide){const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,1-u.getX(i))}const m=new THREE.Mesh(g,mt(map,{side:strona,vertexColors:true}));m.renderOrder=rz;m.frustumCulled=false;m.visible=false;G.add(m);return m},lF=lis(tF,THREE.FrontSide,24),lB=lis(tB,THREE.BackSide,25);
  /* ---------- twarda oprawa ----------
     Książkę widać trochę od prawej i od dołu: co leży głębiej, jest przesunięte w bok i w dół. Miary w szerokościach strony:
     GR – grubość deski, BLOK – grubość kartek, WY – o ile deska wystaje poza kartki */
  const GR=.026,BLOK=.078,WY=.019,EX=.55,EY=.46,ZS=.42,_k=new THREE.Color(),cI=canv(PW,PH),tI=tx(cI);
  const szwy=tx((()=>{const c=canv(64,256),g=c.getContext('2d'),r=rng(41);g.fillStyle='#eadfc3';g.fillRect(0,0,64,256);for(let i=0;i<30;i++){const x=i*2.15;g.fillStyle=`rgba(${r()<.6?'104,78,44':'255,250,232'},${.16+r()*.34})`;for(let y=0;y<256;y+=16)g.fillRect(x+(r()-.5)*.9,y,.7+r()*.7,16)}return c})());
  /* wyciągnięta bryła: przód (czasem), bok i spód; kolory wierzchołków dają światło */
  const bryla=(rz,map)=>{const g=new THREE.BufferGeometry(),q=n=>new THREE.BufferAttribute(new Float32Array(12*n),n);g.setAttribute('position',q(3));g.setAttribute('color',q(3));g.setAttribute('uv',q(2));g.setIndex([0,1,2,0,2,3,4,5,6,4,6,7,8,9,10,8,10,11]);const m=new THREE.Mesh(g,mt(map,{side:THREE.DoubleSide,forceSinglePass:true,vertexColors:true}));m.renderOrder=rz;m.frustumCulled=false;G.add(m);return m};
  const wierz=(m,i,x,y,k,u=0,v=0)=>{const a=m.geometry.attributes;a.position.setXYZ(i,x,y,0);a.color.setXYZ(i,_k.r*k,_k.g*k,_k.b*k);a.uv.setXY(i,u,v)},gotowa=m=>{for(const n of ['position','color','uv'])m.geometry.attributes[n].needsUpdate=true};
  function wyciagnij(m,x0,x1,y0,y1,gx,gy,przod){const b=gx<0?x0:x1,p=przod||0;[[x0,y1],[x1,y1],[x1,y0],[x0,y0]].forEach(([x,y],i)=>wierz(m,i,p?x:0,p?y:0,p));
    wierz(m,4,b,y1,1.02,0,0);wierz(m,5,b+gx,y1+gy,.80,1,0);wierz(m,6,b+gx,y0+gy,.74,1,1);wierz(m,7,b,y0,.94,0,1);wierz(m,8,x0,y0,.80,0,0);wierz(m,9,x1,y0,.80,0,1);wierz(m,10,x1+gx,y0+gy,.52,1,1);wierz(m,11,x0+gx,y0+gy,.52,1,0);gotowa(m)}
  const deP=bryla(20,null),deL=bryla(20,null),blP=bryla(20.5,szwy),blL=bryla(20.5,szwy),grz=bryla(21.6,null);
  /* przednia deska: sztywna płyta; kąt 0 – leży zamknięta, PI – leży po lewej, wnętrzem do góry */
  const brz=()=>mt(null),deska=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),[brz(),brz(),brz(),brz(),mt(tF),mt(tI)]),_dB=deska.geometry.attributes.position.array.slice();deska.frustumCulled=false;G.add(deska);
  function deske(g,jas){const a=PI*g,c=cos(a),s=sin(a),L=szer*(1+WY),h=wys+2*WY*szer,T=GR*szer,P=deska.geometry.attributes.position;for(let i=0;i<P.count;i++){const X=(_dB[i*3]+.5)*L,Z=_dB[i*3+2]+.5;P.setXYZ(i,X*c-Z*T*(s+EX*abs(c)),_dB[i*3+1]*h+Z*T*EY*c,(X*s+Z*T*c)*ZS)}P.needsUpdate=true;
    const M=deska.material,j=.72+.28*abs(c);_k.set(S.d.k);[.95,.6,1.05,.62].forEach((k,i)=>M[i].color.copy(_k).multiplyScalar(k*jas));M[4].color.setScalar(jas*j);M[5].color.setScalar(jas*(.68+.32*max(0,-c)+.10*s))}
  /* wnętrze okładki: papier naklejony na deskę, a wokół niego zawinięty brzeg płótna */
  const wnetrze=()=>{const g=cI.getContext('2d'),x=PW*WY/(1+WY),y=PH*WY*PW/PH/(1+2*WY*PW/PH);g.setTransform(1,0,0,1,0,0);g.fillStyle=ciem(S.d.k,.62);g.fillRect(0,0,PW,PH);g.drawImage(cB,x,y,PW-x,PH-2*y);tI.needsUpdate=true};
  const twarda=()=>!!ruch&&min(ruch.z,ruch.na)===0;let hP=BLOK,hL=0;
  const cien=plaska(tx((()=>{const c=canv(64,4),g=c.getContext('2d'),a=g.createLinearGradient(0,0,64,0);a.addColorStop(0,'rgba(20,10,0,.55)');a.addColorStop(1,'rgba(20,10,0,0)');g.fillStyle=a;g.fillRect(0,0,64,4);return c})()),23);cien.visible=false;
  let S=null,papP=null,papL=null,opr=null,ruch=null,reka=null,od=0,otwarta=0,dop=null,szer=1,wys=1,cienX=1;const oprK=new Map();
  /* kartka wygięta: brzeg wyprzedza to, co przy grzbiecie; p od 0 (leży po prawej) do 1 (leży po lewej). sk: skręt – róg, za który
     ktoś trzyma, idzie pierwszy (−1 dolny, 1 górny) */
  const _x=new Float32Array(N+1),_z=new Float32Array(N+1),_a=new Float32Array(N+1),luk=p=>{const n=.55;_x[0]=_z[0]=0;for(let i=0;i<N;i++){const s=(i+.5)/N,u=kl(p*(1+n)-n*(1-s)),k=PI*(u*u*(3-2*u));_a[i]=k;_x[i+1]=_x[i]+cos(k)/N;_z[i+1]=_z[i]+sin(k)/N}_a[N]=_a[N-1];return _x[N]};
  function wygnij(p,sk=0){let kon=0;if(twarda())kon=cos(PI*p);else for(let r=0;r<=WI;r++){const y=1-2*r/WI,q=kl(p+.13*sk*y*sin(p*PI)),e=luk(q);if(r===WI>>1)kon=e;for(const m of [lF,lB]){const P=m.geometry.attributes.position,C=m.geometry.attributes.color;for(let i=0;i<=N;i++){const j=.70+.30*abs(cos(_a[i])),w=m===lB?j*(.93+.07*q):j,o=r*(N+1)+i;P.setXYZ(o,_x[i],y/2,_z[i]*.42);C.setXYZ(o,w,w,w)}}}
    if(!twarda())for(const m of [lF,lB])m.geometry.attributes.position.needsUpdate=m.geometry.attributes.color.needsUpdate=true;
    /* cień pada tylko na leżące strony, nigdy poza książkę */const cs=min(.10+.34*sin(p*PI),1-abs(kon));cien.visible=p>.02&&p<.98&&cs>.01&&(kon>=0||!!ruch&&!!S.u[ruch.kier>0?ruch.z:ruch.na].l);cienX=(kon<0?-1:1)*cs;cien.position.x=kon*szer;cien.material.opacity=.75*sin(p*PI);cien.material.side=THREE.DoubleSide}
  /* jak bardzo przełożona jest kartka, której brzeg jest w danym miejscu (1 – prawy brzeg, 0 – grzbiet, −1 – lewy brzeg) */
  const BRZEG=Array.from({length:81},(_,i)=>luk(i/80)),zBrzegu=e=>{for(let i=1;i<=80;i++)if(BRZEG[i]<=e){const a=BRZEG[i-1],b=BRZEG[i];return(i-1+kl((a-e)/(a-b||1)))/80}return 1};
  const kopia=(z,d,t)=>{const g=d.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,PW,PH);if(z)g.drawImage(z,0,0,PW,PH);t.needsUpdate=true};
  /* strony po kolei: o – okładka, tyt – tytuł, t – druk (numer kawałka), il – rycina, kon – ostatnia; {} – pusta */
  function uklad(D){const n=D.s.length,l=[{p:{o:1}}];if(pion){l.push({p:{tyt:1}});for(let i=1;i<=n;i++)l.push({p:{t:i}});return l}
    l.push({l:{},p:{tyt:1}});if(zRycinami?.(S.nr))for(let i=1;i<=n;i++)l.push({l:{il:i},p:{t:i}});else for(let i=1;i<=n;i+=2)l.push({l:{t:i},p:i<n?{t:i+1}:{kon:1}});return l}
  /* zabrudzone brzegi stron tej jednej książki */const brudy={nr:0},brud=l=>{if(brudy.nr!==S.nr){brudy.nr=S.nr;brudy.p=brudy.l=null}return brudy[l?'l':'p']??=brudStrony(PW,PH,S.nr,l)||canv(1,1)};
  const strony=()=>pion?[K]:[KL,K],teksty=()=>strony().filter(q=>q.pg?.t),naKtorej=t=>strony().find(q=>q.pg?.t===t),ostatnia=()=>S.s===S.u.length-1;
  /* zwykła winieta drukarska */
  function ozdoba(g,gdzie){g.save();g.translate(PW/2,PH*gdzie);g.strokeStyle=g.fillStyle='#9a7a48';g.globalAlpha=.8;g.lineWidth=4;g.lineCap='round';for(const q of [-1,1]){g.beginPath();g.moveTo(q*24,0);g.bezierCurveTo(q*90,-70,q*170,-40,q*150,10);g.bezierCurveTo(q*140,44,q*96,34,q*108,6);g.stroke();g.beginPath();g.moveTo(q*40,18);g.bezierCurveTo(q*90,52,q*180,60,q*236,8);g.stroke();for(let i=0;i<4;i++){g.beginPath();g.ellipse(q*(70+i*42),(i%2?34:-26)-i*2,15,6,q*(i%2?.5:-.6),0,7);g.fill()}}g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,r=i%2?9:22;g.lineTo(cos(a)*r,sin(a)*r)}g.fill();g.restore()}
  for(const Q of [KL,K]){
    Q.o.tlo=(g,W,H)=>{const o=Q.pg?.o,l=Q===KL;g.drawImage(o?Q.druk||opr:l?papL:papP,0,0,W,H);if(!o&&S)g.drawImage(brud(l),0,0,W,H)};
    /* na wierzchu: litera zakreślona ołówkiem, dopisek i rzecz między kartkami */
    Q.o.po=g=>{const p=Q.pg;if(!S||!p)return;/* brud leży na wierzchu, więc brudny jest też tytuł, a jego litery są miejscami starte */if(p.o){if(Q.druk)starteLitery(g,PW,PH,S.nr,Q.druk);brudOkladki(g,PW,PH,S.nr);return}const D=S.d;
      if(p.il){const o=obrazek(S.nr,p.il,()=>{Q.brudna=true});if(o){const w=PW*.80,h=w*o.height/o.width;g.globalCompositeOperation='multiply';g.drawImage(o,(PW-w)/2-PW*.012,(PH-h)*.30,w,h);g.globalCompositeOperation='source-over'}else ozdoba(g,.44)}
      if(p.tyt)ozdoba(g,pion?.50:.52);if(p.kon)ozdoba(g,.46);if(!p.t)return;
      const lt=S.co.litera&&D.l[0]===p.t?litera(Q,g,D.l[1],D.l[2]):null;if(lt){S.gdzieL=lt;olowek(g,lt.x+lt.w/2,lt.y-lt.h*.36,lt.w*.5+13,lt.h*.62,S.nr)}
      if(D.r&&S.co.znak&&D.r[0]===p.t){const x=PW*.72,y=PH-(pion?300:330);g.save();g.translate(x+7,y+9);g.globalAlpha=.20;g.filter='brightness(0) blur(5px)';RZECZ[S.nr]?.(g);g.restore();g.save();g.translate(x,y);RZECZ[S.nr]?.(g);g.restore();const b=Q.s.querySelector('.przedmiot');if(b)Q.pola.push({b,x:x-120,y:y-95,w:240,h:190})}
      if(dop&&dop.q===Q){const [,k0]=dop.r;g.save();g.translate(PW/2,PH-(pion?285:315));g.rotate(k0);g.drawImage(dop.p.c,-PW*.42,-85);g.restore()}
      g.fillStyle='#8a7550';g.font=`500 30px ${DRUK_KS}`;g.textAlign='center';g.textBaseline='alphabetic';g.fillText(String(p.t+1),PW/2,PH-(pion?40:58))}}
  /* gdzie na stronie stoi ta litera */
  function litera(Q,g,sl,zn){const p=Q.slowa.find(q=>q.t.toLowerCase()===sl.toLowerCase());if(!p)return null;const i=p.t.toLowerCase().indexOf(zn.toLowerCase()),f=`500 ${Q.o.ks*Q.o.sk|0}px ${DRUK_KS}`;g.font=f;const prz=p.pocz||0;return{x:p.x+g.measureText((p.cale||p.t).slice(0,prz+i)).width,w:g.measureText(p.t[i]).width,y:p.y+p.h*.74,h:Q.o.ks*Q.o.sk}}
  const mia=canv(8,8).getContext('2d'),wiersze=(t,f,w)=>{mia.font=f;let n=1,q=0;for(const s of t.split(/(?<= )/)){const d=mia.measureText(s).width;if(q+d>w&&q){n++;q=0}q+=d}return n};
  /* ilustracja wydrukowana na całej okładce; odsłonięty zostaje tylko płócienny grzbiet. Obrazek 800×1390 ma zapas u góry i u dołu */
  const GRZB=.062,druki=new Map(),druk=(im,nr)=>{let c=druki.get(nr);if(c)return c;c=canv(PW,PH);druki.set(nr,c);const g=c.getContext('2d'),r=rng(nr*31),x=PW*GRZB|0,w=PW-x,z=max(w/im.width,PH/im.height),a=im.width*z,b=im.height*z;g.drawImage(opr,0,0,PW,PH);g.save();g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=7;g.fillStyle='#f3e9d3';g.fillRect(x,0,w+20,PH);g.restore();g.save();g.beginPath();g.rect(x,0,w,PH);g.clip();g.drawImage(im,x+(w-a)/2,(PH-b)*.22,a,b);/* pod tytułem rysunek łagodnie jaśnieje (na nocnym ciemnieje), więc litery nie potrzebują otoczki */const q=NOC[nr]||'#f3e9d3',t=g.createLinearGradient(0,0,0,PH*.36);for(const [d,m] of [[0,.94],[.45,.90],[.62,.70],[.80,.32],[1,0]])t.addColorStop(d,q+round(m*255).toString(16).padStart(2,'0'));g.fillStyle=t;g.fillRect(x,0,w,PH*.36);g.restore();
    /* papier: ziarno, rowek przy grzbiecie, starte brzegi i rogi */const o=g.createLinearGradient(x,0,x+PW*.05,0);o.addColorStop(0,'rgba(60,40,20,.20)');o.addColorStop(.45,'rgba(60,40,20,.03)');o.addColorStop(.6,'rgba(60,40,20,.13)');o.addColorStop(1,'rgba(60,40,20,0)');g.fillStyle=o;g.fillRect(x,0,PW*.05,PH);for(let i=0;i<5200;i++){g.fillStyle=r()<.5?'rgba(90,65,35,.055)':'rgba(255,250,236,.075)';g.fillRect(x+r()*w,r()*PH,1+r()*2.4,1+r()*2.4)}
    g.fillStyle='#e9dcc0';for(let i=0;i<150;i++){const s=r(),d=r()*r();if(s<.36)g.fillRect(x+r()*w,0,6+r()*26,1+d*4);else if(s<.72)g.fillRect(x+r()*w,PH-1-d*4,6+r()*26,6);else g.fillRect(PW-1-d*4,r()*PH,6,6+r()*30)}for(const y of [0,PH]){const q=g.createRadialGradient(PW,y,4,PW,y,58);q.addColorStop(0,'rgba(240,226,196,.95)');q.addColorStop(.4,'rgba(240,226,196,.45)');q.addColorStop(1,'rgba(240,226,196,0)');g.fillStyle=q;g.fillRect(PW-58,y?PH-58:0,58,58)}return c};
  /* na nocnym rysunku tytuł jest jasny */const NOC={9:'#33506b',15:'#2f4a66'};
  /* krój dochodzi z sieci: gdy już jest, strona składa się jeszcze raz */Promise.all(['500 40px','700 90px'].map(q=>document.fonts?.load?.(`${q} "Ibarra Real Nova"`))).then(()=>{if(S&&!ruch)postaw(S.s)},()=>{});
  const odst=h=>{const o=el('div','odstep');o.dataset.h=h|0;return o};
  function okladka(Q){const D=S.d,im=obrazek(S.nr,0,()=>{if(S&&S.s===0&&!ruch)postaw(0)}),h=el('h1','tytul',D.t[0]);h.lang='es';let o=odst(PH*.17),o2=odst(PH*.20);Q.druk=null;
    if(im){Q.druk=druk(im,S.nr);const n=NOC[S.nr];Q.st={...Q.st,h:n?'#f6ecd2':'#2b2622',lewy:PW*GRZB};Q.o.mg=pion?56:64;o=odst(pion?34:0);o2=odst(0);
      /* tytuł: największe litery, przy których mieści się w dwóch wierszach, a wiersze są podobnej długości */const m=(PW-2*Q.o.mg)*.92,ile=(r,w)=>wiersze(D.t[0],`700 ${r}px ${DRUK_KS}`,w),r=(pion?[118,108,100,92,84,76]:[112,104,96,88,80]).find(r=>ile(r,m)<3)||76,n0=ile(r,m);let w=m;while(w>200&&ile(r,w-12)<=n0)w-=12;h.dataset.r=r;h.dataset.w=w|0}
    /* przyciski tylko dla czytnika ekranu: okładkę się odchyla, a dotknięcie obok książki ją chowa */const r=el('div','rzad sr');r.append(gzik('Abrir el libro',()=>dalej()),gzik('Cerrar el libro',()=>schowaj()));return[o,h,o2,r]}
  function rycinaWTekscie(t){const im=obrazek(S.nr,t,()=>{if(S&&!ruch&&naKtorej(t))postaw(S.s)});if(!im)return null;const D=S.d,w=PW-124,f=K.o.ks*K.o.sk,n=D.s[t-1][0].replace(/\*/g,'').split('\n').reduce((a,q)=>a+wiersze(q,`500 ${f|0}px ${DRUK_KS}`,w),0),co=S.co.znak&&(D.n?.[0]===t||D.r?.[0]===t),h=min(w*im.height/im.width,PH-168-(co?215:0)-n*f*1.36-104);if(h<=200)return null;
    const c=canv(w,round(h)),g=c.getContext('2d'),wi=h*im.width/im.height;g.drawImage(papP,62,58,w,c.height,0,0,w,c.height);g.globalCompositeOperation='multiply';g.drawImage(im,(w-wi)/2,0,wi,h);return c}
  /* co jest na jednej stronie */
  function zapelnij(Q,p){const D=S.d,l=[];Q.pg=p;Q.st=STYLE[p.o?'oprawa':'ksiazka'];Q.o.mg=p.o?pion?120:140:pion?62:92;
    if(p.o)l.push(...okladka(Q));
    else{if(Q===K){const x=el('button','sr','Cerrar el libro');x.type='button';x.onclick=()=>schowaj();l.push(x)}
      l.push(odst(p.tyt?PH*.20:p.kon?PH*.30:pion?8:70));
      if(p.tyt){const h=el('h1','tytul srodkiem',D.t[0]);h.lang='es';l.push(h)}if(p.kon){const h=el('h2','srodkiem','Fin');h.lang='es';l.push(h)}
      if(p.t){if(pion)l.push(rycinaWTekscie(p.t)||odst(60));const q=el('p','druk ks');q.lang='es';q.dataset.czyta=1;D.s[p.t-1][0].split('\n').forEach((w,i,a)=>{w.split('*').forEach((t,j,b)=>{const z=j===b.length-1&&i<a.length-1?' ':'';if(!(t+z))return;if(j%2)q.append(el('i','tr',t));else q.append(document.createTextNode(t+z))});if(i<a.length-1)q.append(el('br'))});l.push(q);
        if(D.r&&S.co.znak&&D.r[0]===p.t){const b=el('button','przedmiot sr',D.r[1]);b.type='button';b.onclick=()=>{poznaj(D.r[1],D.r[2].split(':')[0].split(',')[0]);S.co.rzecz?.()};l.push(b)}}
      if(Q===K){const r=el('div','rzad'),tu=()=>teksty().map(q=>q.pg.t);r.dataset.dol=pion?168:176;if(!p.tyt)r.append(gzik('Escuchar',()=>czytaj()),gzik('¿Qué significa?',()=>przeklad(tu().map(t=>D.s[t-1][1]).join(' '))));if(!ostatnia())r.append(gzik('Pasar la página',()=>dalej(),'wazny'));if(r.childElementCount)l.push(odst(14),r)}}
    Q.s.replaceChildren(...l);Q.brudna=true}
  const tekst=t=>S.d.s[t-1][0].replace(/\*/g,'').replace(/\n/g,' ');
  /* czyta najpierw lewą stronę, potem prawą */
  function czytaj(){if(!S)return;const l=teksty(),nr=++S.czyt,cz=i=>{if(!S||S.czyt!==nr||i>=l.length)return;const q=l[i];if(!Lektor.mow(tekst(q.pg.t),'nikt',{slowo:(a,b)=>q.czytane(a,b)}))return;Lektor.potem(()=>{q.czytane(-1);setTimeout(()=>cz(i+1),380)})};for(const q of strony())q.czytane(-1);cz(0)}
  /* dopisek: ktoś z miasteczka napisał to kiedyś na marginesie */
  function dopisek(){dop=null;const D=S.d,q=D.n&&S.co.znak&&naKtorej(D.n[0]);if(!q)return;const r=REKI[D.n[3]]||REKI['?'],c=canv(PW*.84|0,170),dlugi=D.n[1].length>30,t=dlugi?D.n[1].replace(new RegExp(`^(.{${D.n[1].length*.42|0},}?)\\s`),'$1\n'):D.n[1];
    const p=new Pismo(c,{set needsUpdate(v){q.brudna=true}},(g,W,H)=>g.clearRect(0,0,W,H),{kol:r[0]});dop={q,p,r,t:0};p.ustaw(t,{reka:1,kol:r[0],px:r[2]*(pion?1.02:1.28)})}
  const maluj=()=>{for(const q of strony())q.odswiez()},lewaTu=s=>!!S.u[s].l;
  function postaw(s){S.s=s;S.gdzieL=null;zapelnij(K,S.u[s].p);if(!pion)zapelnij(KL,S.u[s].l||{});dopisek();for(const q of strony())q.czytane(-1);maluj()}
  /* kier 1: dalej, -1: wstecz; f po wylądowaniu */
  function przeloz(kier,szyb=1,f,cicho){const z=S.s,na=z+kier;if(ruch||na<0||na>=S.u.length)return false;if(!cicho){slowko.schowaj();S.czyt++;Lektor.stop()}maluj();if(!reka&&!cicho)DZ.kartkuj?.(szyb);
    const grzbiet=s=>lewaTu(s)?kopia(KL.c,cB,tB):pusta(cB,tB);
    if(kier>0){kopia(K.c,cF,tF);if(lewaTu(z))kopia(KL.c,cL,tL);postaw(na);grzbiet(na)}
    else{// wstecz: kartka leży po lewej i wraca na prawo
      grzbiet(z);kopia(K.c,cP,tP);postaw(na);kopia(K.c,cF,tF)}
    ruch={p:kier>0?0:1,g:kier>0?0:1,v:0,kier,szyb,z,na,f};const tw=twarda();if(tw)wnetrze();lF.visible=lB.visible=!tw;wygnij(ruch.p);return true}
  /* kartka doszła na miejsce: została przełożona albo wróciła tam, skąd ją podniesiono */
  function polozona(){const r=ruch,tam=r.kier>0?r.g>.5:r.g<.5;ruch=null;if(!tam)postaw(r.z);lF.visible=lB.visible=cien.visible=false;if(tam)r.f?.()}
  /* okładka sama odchyla się odrobinę i wraca: widać, że wystarczy ją pociągnąć */
  function zacheta(){if(!S||S.s||ruch||reka||!przeloz(1,1,doszla,true))return;Object.assign(ruch,{wolna:1,zach:.5,cel:.10,sk:-.6});S.zach=0}
  function bezZachety(){if(ruch?.zach===undefined)return;const z=ruch.z;ruch=null;postaw(z);lF.visible=lB.visible=cien.visible=false}
  /* odłożona na ostatniej stronie: przeczytana */
  const schowaj=()=>{bezZachety();if(!S||ruch)return;S.s&&ostatnia()?koniec():zamknij()};
  /* ---------- kartka w ręce ---------- */
  const _pl=new THREE.Plane(),_pn=V(),_pp=V();
  /* gdzie na książce jest palec: u – ułamek szerokości strony od grzbietu (w prawo dodatni), y – od −1 (dół) do 1 (góra) */
  function naKsiazce(prom){G.updateWorldMatrix(true,false);_pn.set(0,0,1).transformDirection(G.matrixWorld);_pl.setFromNormalAndCoplanarPoint(_pn,_pp.setFromMatrixPosition(G.matrixWorld));if(!prom.ray.intersectPlane(_pl,_pp))return null;G.worldToLocal(_pp);const u=_pp.x/szer;return{e:kl(u,-1.2,1.2),y:kl(_pp.y/wys*2,-1,1)}}
  /* palec dotknął książki; dopiero ruch w bok podnosi kartkę */
  function zlap(prom){reka=null;bezZachety();if(!S||ruch)return false;S.zach=0;const q=naKsiazce(prom);if(!q)return false;reka={e0:q.e,y:q.y,e:q.e,kier:0};return true}
  function ciagnij(prom){const h=reka;if(!h||!S)return;const q=naKsiazce(prom);if(!q)return;h.e=q.e;h.y=q.y;
    if(!h.kier){const d=q.e-h.e0;if(abs(d)<.03)return;const k=d<0?1:-1;/* trzyma się kartkę z tej strony, po której leży */if(!pion&&(k>0?h.e0<-.03:h.e0>.03))return;if(k>0&&ostatnia())h.kier=2;/* za ostatnią kartką jest już tylko oprawa: książka się zamknie */else if(k<0&&S.s<1)return;else{if(!przeloz(k,1,k>0?doszla:czytaj))return;h.kier=k;ruch.reka=true}}
    if(h.kier===2||!ruch)return;
    // brzeg kartki idzie za palcem; im dalej, tym dokładniej jest pod nim
    const od_=h.kier>0?1:-1,e=kl(q.e,-1,1),r=(od_-h.e0)*(h.kier>0?kl((e+1)/(h.e0+1.001)):kl((1-e)/(1.001-h.e0)));ruch.cel=twarda()?Math.acos(kl(e+r,-1,1))/PI:zBrzegu(kl(e+r,-1,1));ruch.skT=h.y;return true}
  /* puszczona po lewej stronie książki leci na lewo, po prawej wraca na prawo; na telefonie widać jedną stronę i dzieli je jej środek */
  function pusc(){const h=reka;reka=null;if(!h||!h.kier)return false;/* okładkę wystarczy pociągnąć kawałek */const lewo=h.kier===1&&ruch?.z===0?h.e<h.e0-.2:h.e<(pion?.5:0);if(h.kier===2){if(lewo)koniec();return true}if(ruch?.reka){ruch.reka=false;ruch.wolna=1;ruch.cel=lewo?1:0;DZ.kartkuj?.(1)}return true}
  const pusta=(c,t)=>{const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(papL,0,0);if(S)g.drawImage(brud(true),0,0);t.needsUpdate=true};
  const doszla=()=>{const t=teksty().at(-1)?.pg.t;if(t)S.co.strona?.(t);if(!S.cicho)czytaj()};
  function dalej(){bezZachety();if(!S||ruch)return;ostatnia()?koniec():przeloz(1,1,doszla)}
  function wstecz(){if(!S||ruch||S.s<1)return;przeloz(-1,1,czytaj)}
  /* ostatnia strona przeczytana; zakreślona litera idzie z czytającą osobą */
  function koniec(){const co=S.co,pierwszy=!co.byla;Lektor.stop();co.koniec?.();if(pierwszy)co.spelnione?.();zamknij()}
  function otworz(nr,d,co){S={nr,d,co,s:0,czyt:0};S.u=uklad(d);papP??=papier(PW,PH,false,1);papL??=papier(PW,PH,true,2);if(!oprK.has(nr))oprK.set(nr,oprawa(PW,PH,d.k));opr=oprK.get(nr);ruch=reka=null;hP=BLOK;hL=0;dop=null;od=0;otwarta=0;lF.visible=lB.visible=cien.visible=false;sek.hidden=false;sek.setAttribute('aria-label',d.t[0]);if(zRycinami?.(nr))for(let i=0;i<6;i++)obrazek(nr,i);postaw(0);Lektor.mow(d.t[0],'nikt')}
  function zamknij(){if(!S)return;const c=S.co;Lektor.stop();slowko.schowaj();S=null;ruch=reka=dop=null;sek.hidden=true;for(const q of [KL,K]){q.s.replaceChildren();q.m.visible=false}G.visible=false;c.zamknij?.()}
  function uloz(vw,vh,dt,jas){if(!S){G.visible=false;return}G.visible=true;od=min(1,od+dt*2.4);const e=1-(1-od)**3;
    /* pierwszy raz po chwili, potem co kilka sekund, dopóki książka leży zamknięta */if(!S.s&&!ruch&&!reka){S.zach=(S.zach||0)+dt;if(S.zach>(S.zachN?7:1.5)){S.zachN=1;zacheta()}}
    if(ruch){const r=ruch,tw=twarda();if(r.zach>0&&(r.zach-=dt)<=0)r.cel=0;
      if(r.reka||r.wolna){// w ręce brzeg dogania palec, a puszczona kartka opada jak na sprężynie: powoli rusza i miękko siada
        const c=r.cel??r.g;if(r.reka){const g0=r.g;r.g+=(c-r.g)*(1-Math.exp(-dt*(spokojnie?40:16)));r.v=(r.g-g0)/max(dt,.001)}else{const n=max(1,Math.ceil(dt/.016)),h=dt/n;for(let i=0;i<n;i++){r.v+=((c-r.g)*(spokojnie?160:tw?34:46)-r.v*(spokojnie?26:tw?10.4:11))*h;r.g=kl(r.g+r.v*h)}}
        r.sk=(r.sk||0)+((r.reka?r.skT||0:0)-(r.sk||0))*(1-Math.exp(-dt*7));wygnij(r.g,r.sk);if(r.wolna&&!(r.zach>0)&&abs(c-r.g)<.006&&abs(r.v)<.12){r.g=c;polozona()}}
      else{r.p=kl(r.p+dt*(spokojnie?3.2:tw?.95:1.18)*r.szyb*r.kier);r.g=r.p*r.p*(3-2*r.p);wygnij(r.g);if(r.kier>0?r.p>=1:r.p<=0)polozona()}}
    if(dop&&!ruch&&!dop.sp){dop.t+=dt;if(dop.t>1.5){dop.sp=1;S.co.widzial?.()}}
    const cel=ruch&&(ruch.reka||ruch.wolna)&&!(ruch.z&&ruch.na)?ruch.g:S.s>0?1:0;otwarta+=(cel-otwarta)*(1-Math.exp(-dt*(spokojnie?12:ruch?.reka?14:4.2)));
    maluj();const asp=PW/PH;if(pion){szer=min(vw*.90,vh*.88*asp);wys=szer/asp}else{wys=min(vh*.885,vw*.94/asp/2.15);szer=wys*asp}
    const x0=pion?-szer/2:-szer/2*(1-otwarta);G.position.set(x0-(pion?EX*BLOK*.4:EX*BLOK*.5)*szer*(1-otwarta),-(1-e)*.6+EY*BLOK*.5*szer,-.6);G.rotation.set(-.05,0,0);
    /* w przód stara lewa strona leży, dopóki kartka jej nie przykryje; wstecz spod kartki wychodzi strona prawa, od której się odchodzi */
    const r=ruch,st=!!r&&r.kier>0&&lewaTu(r.z),nl=!(r&&r.kier>0)&&lewaTu(S.s),lezy=st||nl,tw=twarda(),zamk=!S.s&&!r,d=szer*WY,T=GR*szer;lewa.visible=st;KL.m.visible=nl&&!(tw&&r);pod.visible=!!r&&r.kier<0;
    for(const [m,x] of [[K.m,0],[KL.m,-szer],[lewa,-szer],[pod,0]]){m.position.set(x,0,0);m.scale.set(szer,wys,1);m.material.color.setScalar(jas)}
    if(zamk){K.m.position.set(-EX*T,EY*T,T*ZS);K.m.scale.set(szer+d,wys+2*d,1)}else if(tw&&r.na===0)K.m.visible=false;
    /* im dalej w książce, tym więcej kartek leży po lewej */const ost=max(1,S.u.length-1),ul=pion?0:.9*max(0,S.s-1)/max(1,ost-1),q=1-Math.exp(-dt*5);hL+=(BLOK*ul-hL)*q;hP+=(BLOK*(1-ul)-hP)*q;
    const y0=-wys/2,y1=wys/2,a=hP*szer,b=hL*szer;_k.set(S.d.k);
    wyciagnij(deP,EX*a,szer+d+EX*a,y0-d-EY*a,y1+d-EY*a,EX*T,-EY*T,.34);deL.visible=lezy;if(lezy)wyciagnij(deL,-szer-d-EX*b,-EX*b,y0-d-EY*b,y1+d-EY*b,-EX*T,-EY*T,.34);
    {const o=otwarta,w=T*1.5*(1-o),yb=y0-d,ax=-EX*T*(1-o),ay=yb+EY*T*(1-o)+d*o,cx=EX*(a+T),cy=yb-EY*(a+T),dx=cx*(1-o)-EX*(b+T)*o,dy=cy*(1-o)+(yb-EY*(b+T))*o;wierz(grz,0,ax,ay,.78);wierz(grz,1,ax+w,ay,.78);wierz(grz,2,cx+w,cy,.42);wierz(grz,3,dx,dy,.42);for(let i=4;i<12;i++)wierz(grz,i,0,0,0);gotowa(grz)}
    _k.set(0xffffff);wyciagnij(blP,0,szer,y0,y1,EX*a,-EY*a);blL.visible=lezy&&b>1e-4;if(blL.visible)wyciagnij(blL,-szer,0,y0,y1,-EX*b,-EY*b);
    for(const m of [deP,deL,blP,blL,grz])m.material.color.setScalar(jas);
    deska.visible=zamk||tw;if(deska.visible){deska.renderOrder=tw?24.5:21.5;grz.renderOrder=tw&&r.g<.5?24.6:21.6;deske(tw?r.g:0,jas)}
    for(const m of [lF,lB]){m.scale.set(szer,wys,szer);m.position.set(0,0,0);m.material.color.setScalar(jas)}cien.scale.set(cienX*szer,wys,1)}
  /* co jest pod palcem: strona i słowo albo przycisk */
  let nadQ=null;const trafS=prom=>{for(const q of [KL,K]){const r=q.m.visible&&q.traf(prom);if(r){nadQ=q;return{...r,q}}}return nadQ=null};
  /* pod: poniżej ostatniej linijki, gdzie nie ma już słów, których można by nie trafić */const pole=(prom)=>{const r=prom.intersectObjects([K.m,...(KL.m.visible?[KL.m]:[])],false)[0];if(!r)return null;const l=r.object===KL.m,y=(1-r.uv.y)*PH;return{l,u:r.uv.x,pod:y>max(0,...(l?KL:K).slowa.filter(s=>!s.dl).map(s=>s.y+s.h))+46}};
  /* szybkie stukanie: kartka w locie przyspiesza, zamiast nie odpowiadać */function tknij(prom,dl){bezZachety();if(!S)return true;if(ruch){if(!ruch.reka&&!dl&&!ruch.wolna)ruch.szyb=max(ruch.szyb,2.6);return true}const r=trafS(prom);if(r&&r.s&&(dl||!r.s.dl)){slowko(r.s.t,wyrazenie(r.s,r.q),r.q,r.s);const i=trud().findIndex(q=>goleW(q[0]).split(' ').includes(r.s.t.toLowerCase()));if(i>=0)S.co.trudne?.(i);return true}if(dl)return true;const bylo=!$('slowo').hidden;slowko.schowaj();if(r&&r.b){r.b.click();return true}const p=pole(prom);
    /* dotknięcie obok książki: najpierw znika tłumaczenie, potem książka idzie do plecaka */if(!p){if(!bylo)schowaj();return true}/* dotknięta okładka się otwiera, brzeg strony albo miejsce pod tekstem przekłada kartkę; za ostatnią kartką książka się zamyka */if(!S.s)dalej();else if(p.l?p.u<.24||p.pod:pion&&(p.u<.13||p.pod&&p.u<.34))wstecz();else if(!p.l&&(p.u>.80||p.pod&&p.u>.5))dalej();return true}
  /* słowo należące do wyrażenia: karta pokazuje najpierw całe wyrażenie */
  function wyrazenie(s,Q){const n=Q.slowa.filter(q=>!q.dl),i=n.indexOf(s);if(i<0)return null;for(const q of S.d.w)if(goleW(q[0])===goleW(s.t))return[q[0],q[1],q[2],1];for(const x of [...trud(),...S.d.x]){const w=x[0].toLowerCase().match(/[\p{L}]+/gu)||[];for(let k=0;k<w.length;k++){if(w[k]!==s.t.toLowerCase())continue;if(w.every((q,j)=>n[i-k+j]?.t.toLowerCase()===q))return x.q?[x.q[0],x.q[1],x.q[2],1]:x}}return null}
  const goleW=t=>t.toLowerCase().replace(/^(el|la) /,'');/* trudniejsze słowo w formie ze strony → hasło, tłumaczenie i objaśnienie po hiszpańsku */
  const trud=()=>{const l=[];S.d.s.forEach(q=>q[0].split('*').forEach((t,j)=>{if(j%2)l.push(t)}));return l.map((t,i)=>Object.assign([t],{q:S.d.w[i]}))};
  return{m:{visible:true},K,KL,G,otworz,zamknij,dalej,wstecz,tknij,zlap,ciagnij,pusc,uloz,czytaj,jest:()=>!!S,traf:prom=>ruch?null:trafS(prom),nad(s){for(const q of [KL,K])q.nad(q===nadQ?s:null)},stan:()=>S&&{nr:S.nr,s:S.s,n:S.u.length,t:teksty().map(q=>q.pg.t),ruch:!!ruch,g:ruch?.g,dop:!!dop,l:S.gdzieL},przewin(){},machnij(k){k<0?dalej():wstecz()}}}
