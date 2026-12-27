/* Rekwizyty do questów: rzeczy, które pojawiają się w świecie na czas opowieści albo zostają po niej na stałe. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {chleb} from './pan.js';
import {obrazekFoto,polowaG,scienneG,ramkaG} from './fotoescuela.js';
import {jestCarta,obrazekCarta,sobreM,stronaM,cenizaM,TRE_CARTA} from './matasellos.js';
import {jestFaro,obrazekFaro,TRE_FARO} from './questy-faro-obrazki.js';
const {THREE,w,macierz,daj,grupa,klocek,walec,toczony,scena}=X,kul=(r,a=1,b=1,c=1)=>new THREE.SphereGeometry(r,12,9).scale(a,b,c);
const napisT=(t,o={})=>{const c=document.createElement('canvas');c.width=o.W||512;c.height=o.H||160;const g=c.getContext('2d');if(o.tlo){g.fillStyle=o.tlo;g.fillRect(0,0,c.width,c.height)}g.fillStyle=o.k||'#1f5fb0';let r=o.r||110;g.textAlign='center';g.textBaseline='middle';do{g.font=`700 ${r}px Caveat,"Segoe Print",cursive`;r-=6}while(g.measureText(t).width>c.width*.92&&r>20);g.fillText(t,c.width/2,c.height/2);const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;x.anisotropy=8;return x};
const plansza=(t,a,b,o)=>new THREE.Mesh(new THREE.PlaneGeometry(a,b),new THREE.MeshStandardMaterial({map:napisT(t,o),transparent:!o?.tlo,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2}));
const swiecaG=(pali,d=0)=>{daj('gladki',toczony([[0,0],[.09,0],[.10,.015],[.04,.02],[.04,.025],[0,.025]],18),0,0,0,0,0,0,0xb5813c);daj('kolor',walec(.030,.034,.20,14),0,.12,0,0,0,0,0xf6ecd2);daj('kolor',walec(.003,.003,.03,5),0,.235,0,0,0,0,0x2a2018);if(pali)daj('lampa',kul(.017,1,2,1),0,.265,0)};
const miskaG=()=>daj('kolor',toczony([[0,0],[.09,0],[.16,.11],[.15,.115],[.085,.015],[0,.015]],26),0,0,0,0,0,0,0x2f6a9a);
/* ---------- przepis babci: rysunki kredką na nadpalonych skrawkach ---------- */
const RYS={};
function rysujSkrawek(n){
  const c=document.createElement('canvas'),W0=512,H0=384;c.width=W0;c.height=H0;const g=c.getContext('2d'),r=X.rng(40+n),S=Math.sin,PI=Math.PI;
  /* kartka była jedna: każdy skrawek jest spalony z innej strony, a pozostałe brzegi ma proste */
  const pal={1:[0,1,1,0],2:[0,0,1,1],3:[1,1,0,0],4:[1,0,0,1]}[n],br=[];/* góra, prawa, dół, lewa */
  const bok=(x1,y1,x2,y2,p,nx,ny)=>{const k=22;for(let i=0;i<k;i++){const t=i/k,o=p?14+44*Math.abs(S(t*7+n*2))*(.5+.5*S(t*17+n))+r()*16:4+r()*3;br.push([x1+(x2-x1)*t+nx*o,y1+(y2-y1)*t+ny*o])}};
  bok(8,8,W0-8,8,pal[0],0,1);bok(W0-8,8,W0-8,H0-8,pal[1],-1,0);bok(W0-8,H0-8,8,H0-8,pal[2],0,-1);bok(8,H0-8,8,8,pal[3],1,0);
  const obrys=()=>{g.beginPath();br.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()};
  g.save();obrys();g.clip();g.fillStyle='#e9d9ae';g.fillRect(0,0,W0,H0);for(let i=0;i<420;i++){g.fillStyle=`rgba(${r()<.5?'150,110,60':'255,246,216'},${.03+r()*.05})`;g.beginPath();g.ellipse(r()*W0,r()*H0,8+r()*40,4+r()*18,r()*3,0,7);g.fill()}
  /* przypalenie: od brzegu brąz, bliżej środka coraz jaśniej */
  const b=[[0,1],[1,0],[0,-1],[-1,0]];pal.forEach((p,i)=>{if(!p)return;const [nx,ny]=b[i],x0=i===1?W0:0,y0=i===2?H0:0,d=i%2?W0*.30:H0*.36,q=i===0?g.createLinearGradient(0,0,0,d):i===2?g.createLinearGradient(0,H0,0,H0-d):i===1?g.createLinearGradient(W0,0,W0-d,0):g.createLinearGradient(0,0,d,0);q.addColorStop(0,'rgba(38,20,10,.96)');q.addColorStop(.28,'rgba(92,50,20,.72)');q.addColorStop(.62,'rgba(160,100,44,.32)');q.addColorStop(1,'rgba(180,120,60,0)');g.fillStyle=q;g.fillRect(0,0,W0,H0)});
  for(let i=0;i<26;i++){g.fillStyle='rgba(60,30,12,.35)';const p=br[r()*br.length|0];g.beginPath();g.arc(p[0]+(r()-.5)*50,p[1]+(r()-.5)*50,1+r()*4,0,7);g.fill()}
  /* kreska: lekko drży, u babci powolna i gruba, u dziecka szybka i cienka */
  const dz=n===4,kol=dz?'#3b4a6e':'#5b3a22',kr=(p,g2=dz?5:8,k=kol)=>{g.strokeStyle=k;g.lineCap=g.lineJoin='round';for(let w=0;w<(dz?2:1);w++){g.lineWidth=g2*(w?.6:1);g.beginPath();p.forEach(([x,y],i)=>{const a=x+(r()-.5)*(dz?7:2.6),q=y+(r()-.5)*(dz?7:2.6);i?g.lineTo(a,q):g.moveTo(a,q)});g.stroke()}},luk=(x,y,a,b2,o,d,k=18)=>Array.from({length:k+1},(_,i)=>[x+Math.cos(o+(d-o)*i/k)*a,y+S(o+(d-o)*i/k)*b2]);
  const miska=(x,y,s)=>{kr([[x-70*s,y],...luk(x,y,70*s,62*s,PI,0).map(([a,q])=>[a,2*y-q])]);kr([[x-78*s,y],[x+78*s,y]])};
  const lapa=(x,y,o,s=1)=>{const R=([a,q])=>[x+(a*Math.cos(o)-q*S(o))*s,y+(a*S(o)+q*Math.cos(o))*s];kr([[-92,-20],[-34,-26],[-6,-34],[22,-30],[38,-10],[36,12],[18,28],[-10,30],[-36,22],[-92,20]].map(R));for(const a of [-1,0,1])kr([[14,a*16],[37,a*15]].map(R),5)};
  if(n===1){kr([[74,78],[64,120],[58,178],[72,206],[150,208],[164,176],[158,118],[146,80],[110,90],[74,78]]);kr([[86,68],[104,80],[126,66],[140,78]],6);kr([[84,130],[96,150],[90,176]],4);
    kr([[232,76],[226,112],[214,140],[216,186],[238,206],[286,206],[306,184],[306,142],[294,112],[292,76],[262,82],[232,76]]);kr([[232,76],[214,64]],7);kr(luk(312,140,26,34,-1.3,1.4));kr([[226,146],[262,152],[300,146]],4);
    lapa(392,92,2.1,.62);for(let i=0;i<13;i++){g.fillStyle='#8a6a44';g.beginPath();g.arc(356+S(i*2.3)*22,140+i*6,3.4,0,7);g.fill()}for(const [a,q,e] of [[116,222,190],[262,218,236],[346,214,276]])kr([[a,q],[(a+e)/2,q+22],[e,252]],4,'#8a6a44');miska(236,262,1.1)}
  if(n===2){lapa(150,150,.32,1.02);lapa(350,150,PI-.32,1.02);kr([[150,214],[196,186],[250,178],[306,186],[354,214],[340,240],[250,250],[162,240],[150,214]]);kr(luk(250,214,74,30,PI,0),5);kr([[210,206],[250,192],[292,206]],5);for(const i of [0,1,2])kr([[404+i*24,232],[400+i*24,284]],9);kr([[250,120],[282,106],[316,116]],5);kr([[304,100],[318,117],[298,126]],5)}
  if(n===3){miska(250,250,1.25);kr([[148,246],[170,206],[212,184],[252,178],[294,186],[334,208],[354,246]]);kr([[148,246],[138,276],[160,266],[172,282]],6);kr([[354,246],[364,278],[344,266],[330,284]],6);kr([[212,186],[204,216],[208,246]],4);kr([[292,188],[300,216],[296,246]],4);kr([...luk(262,96,44,44,-1.0,2.6),...luk(284,84,38,38,2.3,-.9)],7,'#8a6a2c');for(const [x,y] of [[172,96],[356,120],[210,142]]){kr([[x-9,y],[x+9,y]],4,'#8a6a2c');kr([[x,y-9],[x,y+9]],4,'#8a6a2c')}}
  if(n===4){kr([[118,300],[116,190],...luk(246,190,130,112,PI,2*PI),[378,300],[118,300]]);kr([[176,300],[176,238],...luk(246,238,70,58,PI,2*PI),[316,300]]);for(const [x,h] of [[206,40],[232,62],[258,48],[284,34]])kr([[x-12,296],[x-6,296-h*.6],[x,296-h],[x+7,296-h*.5],[x+12,296]],5,'#a8482a');for(const [a,q] of [[160,140],[210,110],[284,112],[332,144]])kr([[a,q],[a+22,q-3],[a+24,q+13],[a+2,q+15],[a,q]],3);
    kr([[404,330],[424,300],[430,262],[452,236],[474,248],[478,282],[462,318],[436,336],[404,330]],5,'#b8622a');kr([[440,250],[456,262],[474,254]],4,'#b8622a')}
  g.restore();obrys();g.strokeStyle='rgba(30,16,8,.85)';g.lineWidth=5;g.stroke();return c}
export const skrawekC=n=>RYS[n]??=rysujSkrawek(n);
/* ten sam rysunek na kartce rozmowy, kiedy ktoś go ogląda z bliska */
export const obrazek=(n,o)=>{if(typeof n==='string')return jestCarta(n)?obrazekCarta(n):jestFaro(n)?obrazekFaro(n):obrazekFoto(n,o);const c=skrawekC(n),k=document.createElement('canvas');k.width=c.width;k.height=c.height;k.getContext('2d').drawImage(c,0,0);k.className='skrawek';k.setAttribute('aria-label','dibujo');return k};
const mSkr={};
function skrawekG(n){mSkr[n]??=new THREE.MeshStandardMaterial({map:Object.assign(new THREE.CanvasTexture(skrawekC(n)),{colorSpace:THREE.SRGBColorSpace,anisotropy:8}),alphaTest:.5,side:THREE.DoubleSide,roughness:.95});
  const q=new THREE.PlaneGeometry(.232,.174,8,6).rotateX(-Math.PI/2),p=q.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,.004+.014*Math.pow(Math.abs(p.getX(i))/.116,3)+.006*Math.pow(Math.abs(p.getZ(i))/.087,2)*(n%2?1:.4));q.computeVertexNormals();const m=new THREE.Mesh(q,mSkr[n]);m.receiveShadow=true;m.castShadow=true;return m}
/* ściereczka przerzucona przez miskę z ciastem: wybrzuszona na środku, marszczy się poniżej brzegu */
const sciereczka=()=>{const y=(x,z)=>{const d=Math.hypot(x,z),a=Math.atan2(z,x);return d<.165?.118+.060*Math.cos(d/.165*Math.PI/2):Math.max(.012,.118-(d-.165)*1.45*(1+.10*Math.sin(a*9)))};
  const plat=(a,b,nx,nz,x0,h)=>{const q=new THREE.PlaneGeometry(a,b,nx,nz).rotateX(-Math.PI/2),p=q.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i)+x0,z=p.getZ(i);const d=Math.hypot(x,z),k=d>.165?(.165+(d-.165)*(.52+.05*Math.sin(Math.atan2(z,x)*9)))/d:1;p.setXYZ(i,x*k,y(x*k,z*k)+h,z*k)}q.computeVertexNormals();return q};
  daj('kolor',plat(.46,.46,30,30,0,0),0,0,0,0,0,0,0xf4efe2);for(const x of [-.17,.17])daj('kolor',plat(.028,.46,3,30,x,.0025),0,0,0,0,0,0,0x3f6f9f)};
/* ciasto po kolejnych złożeniach: spód leży płasko, a każdy założony płat widać jako próg z cieniem przy brzegu */
const siatkaK=(R0,f,m)=>{const q=new THREE.SphereGeometry(R0,44,26),p=q.attributes.position,kol=new Float32Array(p.count*3),c=new THREE.Color();for(let i=0;i<p.count;i++){const v=f(p.getX(i)/R0,p.getY(i)/R0,p.getZ(i)/R0,c);p.setXYZ(i,v[0]*R0,v[1]*R0,v[2]*R0);kol.set([c.r,c.g,c.b],i*3)}q.computeVertexNormals();q.setAttribute('color',new THREE.BufferAttribute(kol,3));return new THREE.Mesh(q,m)};
let mBoch=null;const matB=()=>mBoch??=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,side:THREE.DoubleSide});
const masaM=n=>siatkaK(.165,(x,y,z,c)=>{const sx=[1.30,1.22,1.08,.98][n],sz=[1.02,.94,.94,.90][n],sy=[.46,.58,.70,.84][n];let h=0,cien=0;for(let k=0;k<n;k++){const a=k*2.2+1.1,l=x*Math.cos(a)+z*Math.sin(a)-.16+k*.07;if(y>-.1){const t=1/(1+Math.exp(-l*26));h+=.15*t;cien=Math.max(cien,Math.exp(-Math.pow((l+.035)/.055,2)))}}
  c.setHex(0xf4e4bc).lerp(new THREE.Color(0xc79f62),cien*.75*Math.max(0,Math.min(1,y*2+.4)));return[x*sx,Math.max(0,(y>0?Math.pow(y,.8):y*.25)*sy+.12+h*Math.max(0,y)),z*sz]},matB());
const maka=()=>{for(let i=0;i<10;i++)daj('kolor',kul(.016+(i%3)*.006,1.6,.12,1.2),Math.sin(i*2.4)*.23,.004,Math.cos(i*2.4)*.17,i,0,0,0xfaf6ea)};
/* wielki bochen na dzień chleba: trzy nacięcia, mąka na skórce; kr – odkrojony kawałek */
const hogazaG=kr=>{const R0=.215,q=kr?new THREE.SphereGeometry(R0,34,20,Math.PI*.17,Math.PI*1.66):new THREE.SphereGeometry(R0,40,20),p=q.attributes.position,c=new THREE.Color(),kol=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){const x=p.getX(i)/R0,y=p.getY(i)/R0,z=p.getZ(i)/R0;let n=0;for(const k of [-.42,0,.42])n=Math.max(n,Math.exp(-Math.pow((x*.92+z*.38-k)/.055,2))*(Math.abs(z*.92-x*.38)<.72?1:0));n*=y>.25?1:0;const h=.030*Math.sin(x*5+z*3)*.3;p.setXYZ(i,x*R0*(1+h),Math.max(0,(y>0?y*.62:y*.22)*R0+.045-n*.014),z*R0*(1+h));c.setHex(0xb8702e).lerp(new THREE.Color(0xe0ad68),Math.max(0,Math.min(1,n+.25*(1-y))));if(y>.45&&n<.3)c.lerp(new THREE.Color(0xf4e6cc),.30*(.5+.5*Math.sin(x*31+z*23)));kol.set([c.r,c.g,c.b],i*3)}
  q.computeVertexNormals();q.setAttribute('color',new THREE.BufferAttribute(kol,3));return new THREE.Mesh(q,matB())};
const gotaG=()=>{const r=X.rng(31);for(let i=0;i<17;i++){const t=i/16,R=.026*(1-.35*t)*(.6+r()*.8);daj('kolor',walec(R,R*1.06,.004,11).scale(1,1,.72+r()*.5),t*2.5+(r()-.5)*.10,.003,-t*2.1+(r()-.5)*.16,r()*3,0,0,[0x2f62a4,0x3a70b4,0x28558e][i%3]);if(r()<.5)daj('kolor',walec(R*.35,R*.4,.004,8),t*2.5+(r()-.5)*.22,.003,-t*2.1+(r()-.5)*.24,0,0,0,0x3a70b4)}};
const TRE={...TRE_CARTA,...TRE_FARO,
 mediafoto(){},fotonueva(){ramkaG('nueva')},fotomarca(){ramkaG('nueva')},fotoentera(){ramkaG('entera')},gotas(){gotaG()},
 compas(){for(const q of [-1,1])daj('metal',walec(.004,.002,.13,8),q*.017,.062,0,0,0,q*.26,0xc9a24a);daj('metal',walec(.007,.007,.022,10),0,.132,0,0,0,0,0xc9a24a)},
 trozo1(){},trozo2(){},trozo3(){},trozo4(){},hogaza(){},hogaza2(){for(const [a,s] of [[Math.PI*.17,1],[Math.PI*1.83,-1]]){const g=new THREE.CircleGeometry(.205,24,0,Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXY(i,p.getX(i),p.getY(i)*.62+.045);g.computeVertexNormals();daj('kolor',g.rotateY(Math.PI-a),0,0,0,0,0,0,0xf3e3bd)}for(let i=0;i<12;i++)daj('kolor',kul(.007,1.2,.7,1),-.20-(i%5)*.03,.004,-.05+(i*.017%.12),i,0,0,0xe2bd80)},
 rebanada(){daj('kolor',klocek(.155,.024,.095,.6),0,.014,0,0,0,0,0xb8702e);daj('kolor',klocek(.140,.026,.080,.6),0,.0145,0,0,0,0,0xf3e3bd);for(let i=0;i<7;i++)daj('kolor',kul(.006,1.3,.3,1),-.05+i*.017,.0275,Math.sin(i*2)*.026,0,0,0,0xdcc08c)},
 trapo(){miskaG();sciereczka()},miska3(){miskaG();daj('kolor',walec(.132,.12,.012,24),0,.088,0,0,0,0,0xb9d4dc)},
 panmalo(){daj('kolor',kul(.135,1.2,.36,.9),0,.05,0,0,0,0,0xe0c894);for(let i=0;i<5;i++)daj('kolor',kul(.018,1.4,.3,1),Math.sin(i*2.2)*.08,.094,Math.cos(i*2.2)*.05,0,0,0,0xcaa768)},
 masa0(){maka()},masa1(){maka()},masa2(){maka()},masa3(){maka()},
 /* piekarnia przed domem Paca */
 stolnica(){W.stol(1.7,.8,.8,0x9a7248);daj('kolor',klocek(1.2,.03,.55),0,.845,0,0,0,0,0xd8b888);daj('kolor',walec(.03,.03,.42,12).rotateZ(Math.PI/2),.45,.89,.2,.4,0,0,0xb98a5a);for(let i=0;i<14;i++)daj('kolor',kul(.02,1.6,.15,1.2),-.5+(i*.37%1),.862,-.2+(i*.23%.4),i,0,0,0xfaf6ea)},
 miska0(){miskaG()},miska1(){miskaG();daj('kolor',walec(.135,.12,.02,22),0,.085,0,0,0,0,0xd8c49a)},miska2(){miskaG();daj('kolor',kul(.13,1,.6,1),0,.09,0,0,0,0,0xfaf6ea)},
 ciasto(){daj('kolor',kul(.13,1.2,.6,1),0,.07,0,0,0,0,0xf0dcae)},ciasto2(){miskaG();daj('kolor',kul(.15,1,.8,1),0,.11,0,0,0,0,0xf0dcae)},
 chlebkamien(){daj('kolor',kul(.15,1.1,.62,.9),0,.08,0,0,0,0,0x8a8478);for(let i=0;i<9;i++)daj('kolor',kul(.02),Math.sin(i*2.2)*.12,.12+(i%3)*.02,Math.cos(i*2.2)*.09,0,0,0,0x6f6a60)},
 chleby(){for(const [x,z,k] of [[-.42,0,.2],[0,.06,-.2],[.42,-.02,.3]])w(macierz(x,.86,z,k),()=>TRE.chleb())},
 skrawki(){for(const [x,z,k] of [[-.16,0,.3],[.02,.05,-.4],[.18,-.03,.9],[.0,-.12,.1]]){daj('kolor',klocek(.12,.004,.09),x,.012,z,k,.03,0,0xe8d9b0);daj('kolor',klocek(.05,.005,.092),x+.05,.012,z,k,.03,0,0x5a3a20)}},
 /* zdjęcia */
 polfoto(){daj('kolor',klocek(.20,.006,.26),0,.01,0,.4,.04,0,0xd8c8a0);daj('kolor',klocek(.17,.008,.17),0,.011,-.02,.4,.04,0,0x8a7a5a)},
 /* światło na morzu: odpowiedź */
 swiatlo(){daj('lampa',kul(1.5),0,0,0)},
 piasek(){for(let i=0;i<5;i++)daj('kolor',kul(.10,.7,.10,1.3),i%2?.12:-.12,.01,-.5+i*.27,0,0,0,0xd9bf86)},
 /* list i stemple */
 swieczka(){swiecaG(1)},

 /* kolacja u Rosy */
 taza(){daj('kolor',toczony([[0,0],[.036,0],[.042,.075],[.038,.075],[.033,.01],[0,.01]],20),0,0,0,0,0,0,0xe9e2d0);const t=new THREE.TorusGeometry(.024,.006,6,14);daj('kolor',t,.056,.04,0,0,0,0,0xe9e2d0);daj('kolor',kul(.014,1,.7,1),-.038,.076,.006,0,0,0,0x8a6f52)},
 cuchara(){daj('metal',klocek(.013,.006,.15),0,.004,.03,0,0,0,0xdfe4ea);daj('metal',kul(.024,1,.3,1.4),0,.006,-.065,0,0,0,0xdfe4ea)},
 panecillo(){chleb('bollo',0,0,0,0,1.15)},
 flor(){daj('szklo',toczony([[0,0],[.024,0],[.03,.05],[.014,.09],[.02,.10]],16),0,0,0);daj('kolor',walec(.003,.003,.15,5),0,.10,0,0,0,.08,0x4f7a34);for(let i=0;i<6;i++)daj('kolor',kul(.018,1,.6,1.3),Math.sin(i*1.05)*.022,.185,Math.cos(i*1.05)*.022,i*1.05,.5,0,0xd8304a);daj('kolor',kul(.012),0,.19,0,0,0,0,0xf0c84a)},
 agua(){daj('kolor',toczony([[0,0],[.06,0],[.085,.07],[.055,.16],[.06,.2],[.05,.2],[.04,.15],[0,.14]],22),0,0,0,0,0,0,0xb5613c);daj('kolor',new THREE.TorusGeometry(.045,.010,7,14),.08,.12,0,0,0,0,0xb5613c)},
 cebolla(){daj('kolor',kul(.052,1,.9,1),0,.045,0,0,0,0,0xd9a55a);daj('kolor',walec(.004,.014,.04,8),0,.105,0,0,0,0,0xc08a44);daj('kolor',kul(.045,1,.9,1),.09,.04,.03,0,0,0,0xcf9648)},
 zanahorias(){for(const [z,k] of [[0,.2],[.05,-.1]]){daj('kolor',walec(.020,.005,.16,10).rotateX(Math.PI/2),0,.02,z,k+1.4,0,0,0xe8781e);daj('kolor',kul(.02,1,.6,1.4),-.09,.022,z+.01,k,0,0,0x5a8a34)}},
 salero(){daj('kolor',toczony([[0,0],[.026,0],[.03,.05],[.02,.075],[0,.08]],16),0,0,0,0,0,0,0xfafafa);daj('metal',kul(.018,1,.6,1),0,.082,0,0,0,0,0xb8bec4)},
 stolrosy(){W.stol(1.9,1.05,.74);daj('kolor',klocek(2,.02,1.13),0,.78,0,0,0,0,0xf6f0e2);for(const q of [-1,1])daj('kolor',klocek(2,.022,.05),0,.781,q*.42,0,0,0,0xb5483a);
  for(const [x,z] of [[-.55,.33],[.55,.33],[0,-.30]]){daj('kolor',toczony([[0,.004],[.08,.004],[.13,.022],[.135,.028],[.08,.014],[0,.012]],24),x,.792,z,0,0,0,0xfbf8f0)}for(const x of [-.55,.55]){daj('metal',klocek(.012,.006,.15),x+.18,.795,.35,0,0,0,0xc8ccd0);daj('szklo',toczony([[0,0],[.032,0],[.038,.11]],16),x+.2,.79,.18)}
  w(macierz(-.62,.79,-.12),()=>swiecaG(1));for(const [x,z,k,s] of [[-.55,.92,Math.PI,1],[.55,.92,Math.PI,1],[0,-.88,0,.82]])w(macierz(x,0,z,k,0,0,s),()=>W.krzeslo())},
 zupa(){daj('metal',toczony([[0,0],[.13,0],[.15,.03],[.15,.15],[.16,.155],[.13,.15],[.13,.03],[0,.03]],26),0,0,0,0,0,0,0xb9743a);daj('kolor',walec(.13,.13,.014,24),0,.115,0,0,0,0,0xe0a03a)},
 zuparoja(){daj('metal',toczony([[0,0],[.13,0],[.15,.03],[.15,.15],[.16,.155],[.13,.15],[.13,.03],[0,.03]],26),0,0,0,0,0,0,0xb9743a);daj('kolor',walec(.13,.13,.014,24),0,.115,0,0,0,0,0xd8301e)},
 sillabaja(){w(macierz(0,0,0,0,0,0,.82),()=>W.krzeslo());daj('gladki',toczony([[0,0],[.10,0],[.13,.16],[.11,.16],[.09,.02]],18),0,.40,0,0,0,0,0xb5613c);for(let i=0;i<9;i++)daj('kolor',kul(.035,1,.8,1),Math.sin(i*2.1)*.08,.60+(i%3)*.05,Math.cos(i*2.1)*.08,0,0,0,[0xd8304a,0xf0c84a,0x6a9a3a][i%3])},
 okruchy(){const r=X.rng(5);for(let i=0;i<16;i++)daj('kolor',kul(.012+r()*.014,1.2,.7,1),(r()-.5)*.5,.012,(r()-.5)*.4,r()*6,0,0,[0xd9a35a,0xc98a3e,0xf0d8a8][i%3])},
 chleb(){chleb('pan',0,0,0,0,1.15)},
 kartka(){daj('kolor',klocek(.24,.008,.32),0,.01,0,.3,.05,.03,0xf4ecd8);daj('kolor',klocek(.05,.010,.05),.08,.014,-.11,.3,0,0,0x2f6ab0)},
 kartka2(){daj('kolor',klocek(.34,.46,.012),0,0,0,0,0,0,0xf4ecd8);for(let i=0;i<7;i++)daj('kolor',klocek(.24-(i%3)*.05,.010,.004),-.01,.15-i*.048,.008,0,0,0,0x5a5a6a)},
 swieca(){swiecaG(1)},swieca0(){swiecaG(0)},
 dzwonek(){for(const q of [-1,1])daj('drewno',walec(.05,.06,1.7,8),0,.85,q*.28,0,0,0,0x7a6450);daj('drewno',klocek(.09,.09,.72),0,1.68,0,0,0,0,0x7a6450);daj('metal',toczony([[0,.30],[.05,.29],[.09,.24],[.105,.12],[.15,0],[.13,.005]],22),0,1.26,0,0,0,0,0xd0a040);daj('metal',kul(.028),0,1.25,0,0,0,0,0x8a6a2a);daj('kolor',walec(.008,.008,.32,5),0,1.08,0,0,0,0,0xd8c090)},
 drzwiczki(){daj('drewno',klocek(.82,1.5,.07,.9),0,.76,0,0,-.05,0,0x4f8199);for(let j=0;j<3;j++)for(let i=0;i<6;i++)daj('kolor',new THREE.TorusGeometry(.062,.012,6,12,Math.PI),-.31+i*.124,.42+j*.36,.045,0,0,0,0xe6f0f2);daj('metal',new THREE.TorusGeometry(.05,.011,6,16),.30,.78,.06,0,0,0,0xd0a040);daj('zelazo',klocek(.05,.09,.02),.30,.64,.045)},
 wosk(){for(let i=0;i<7;i++)daj('kolor',kul(.025+(i%3)*.012,1,.35,1),Math.sin(i*2.3)*.13,.012,Math.cos(i*2.3)*.11,0,0,0,0xf6ecd2)},
 lapki(){for(let i=0;i<4;i++)w(macierz(i%2?.09:-.09,0,-.35+i*.22),()=>{daj('kolor',kul(.042,1,.12,.9),0,.012,0,0,0,0,0x3a2a1c);for(let j=-1;j<3;j++)daj('kolor',kul(.016,1,.2,1),j*.03-.015,.012,.055-Math.abs(j-.5)*.010,0,0,0,0x3a2a1c)})},
 slady(){for(let i=0;i<5;i++)w(macierz(i%2?.10:-.10,0,-.6+i*.32,i%2?-.12:.12),()=>{daj('lazur',kul(.05,.8,.10,1.5),0,.012,0);daj('lazur',kul(.032,.9,.12,.9),0,.012,-.10);for(let j=-1;j<2;j++)daj('lazur',kul(.013,1,.2,1),j*.026,.012,.095-Math.abs(j)*.01)})},
 nutka(){daj('lazur',kul(.055,1.2,.9,.12),-.03,-.10,0,0,0,.4);daj('lazur',klocek(.016,.30,.008),.028,.05,0);daj('lazur',klocek(.09,.05,.008),.07,.17,0,0,0,-.5)},
 szyldzik(){daj('drewno',klocek(1.1,.5,.06),0,.36,0,0,-.35,0,0xf0e2c0);daj('kolor',kul(.62,1,.34,.5),-.12,.14,.10,0,0,0,0x8a4a5a);daj('kolor',kul(.4,1,.3,.6),.42,.1,.14,.4,0,0,0x7a3f50)},
 waga(){daj('drewno',klocek(.5,.05,.2),0,.93,0,0,0,0,0x7a5a3c);daj('metal',walec(.014,.02,.42,10),0,1.15,0,0,0,0,0xd0a040);daj('metal',klocek(.52,.018,.018),0,1.35,0,0,0,.09,0xd0a040);for(const q of [-1,1]){const y=1.35+q*.024;for(const a of [-1,1])daj('kolor',walec(.003,.003,.22,4),q*.25+a*.035,y-.11,0,0,0,a*.32,0x8a7a50);daj('metal',toczony([[0,0],[.09,.005],[.105,.03]],18),q*.25,y-.235,0,0,0,0,0xd0a040)}for(const [x,h,r] of [[-.17,.05,.022],[-.10,.05,.022],[.0,.07,.028],[.12,.09,.034]])daj('metal',walec(r*.8,r,h,14),x,.955+h/2,.075,0,0,0,0x8f7440)},
 /* czołówka: listy rozpoznawane po zapachu, chleb zamiast napisu, książka bez liter */
 koperta(){daj('kolor',klocek(.22,.006,.14),0,.004,0,0,0,0,0xf3ead2);daj('kolor',klocek(.03,.008,.035),.08,.005,-.04,0,0,0,0xb5483a);for(const q of [-1,1])daj('kolor',klocek(.115,.0075,.004),q*.052,.004,.0,q*.5,0,0,0xd9cba6)},
 worek(){daj('kolor',klocek(.50,.36,.20,.5),0,.19,0,0,0,0,0x7a4a2c);daj('kolor',klocek(.52,.20,.215,.5),0,.30,.004,0,0,0,0x8f5a36);daj('metal',klocek(.05,.05,.02),0,.215,.115,0,0,0,0xd0a040);daj('kolor',new THREE.TorusGeometry(.22,.014,7,22,Math.PI),0,.36,-.02,0,-.35,0,0x5a3420)},
 chlebsznur(){daj('kolor',walec(.006,.006,.34,5),0,.02,.05,0,0,0,0xcbb083);chleb('pan',0,-.37,.05,0,1.25,0,0,.1)},
 ksiazkapusta(){for(const q of [-1,1]){daj('kolor',klocek(.24,.018,.32),q*.12,0,0,0,.55,q*.16,0x8a3f34);daj('kolor',klocek(.225,.022,.30),q*.115,.016,0,0,.55,q*.16,0xf8f1de)}},
 litera(){daj('kolor',klocek(.26,.16,.012),0,0,0,0,.2,0,0x8a623c);for(let i=0;i<7;i++)daj('kolor',klocek(.006,.05,.004),.01+i*.016,0,.010,0,.2,0,0xf0d8a8)},
 stolik(){w(macierz(0,0,0),()=>{W.stol(1.9,1,.74);daj('kolor',klocek(2,.02,1.08),0,.78,0,0,0,0,0xf6f0e2);for(const [x,z] of [[-.6,.28],[.6,.28],[0,-.28]]){daj('kolor',toczony([[0,.004],[.08,.004],[.13,.022],[.135,.028],[.08,.014],[0,.012]],24),x,.792,z,0,0,0,0xfbf8f0);daj('metal',klocek(.012,.006,.15),x-.18,.795,z,0,0,0,0xc8ccd0);daj('metal',klocek(.012,.006,.15),x+.18,.795,z,0,0,0,0xc8ccd0)}w(macierz(-.25,.79,-.05),()=>swiecaG(1));daj('kolor',kul(.13,1.2,.62,.8),.28,.86,-.05,.4,0,0,0xc98a3e);daj('kolor',toczony([[0,0],[.07,0],[.09,.09],[.06,.16],[.07,.2]],18),-.02,.79,.12,0,0,0,0x2f6a9a);for(const [x,z,k] of [[-.6,.95,Math.PI],[.6,.95,Math.PI],[0,-.95,0]])w(macierz(x,0,z,k),()=>W.krzeslo())})},
 ramka(){daj('drewno',klocek(.62,.48,.04),0,0,0,0,0,0,0x7a5a3c);daj('kolor',klocek(.52,.38,.012),0,0,.022,0,0,0,0xe9dcc0);for(const [x,k] of [[-.18,0x9c958e],[-.09,0xe3bb3c],[0,0xb5623a],[.19,0xf8b72e]]){daj('kolor',kul(.032,1,1.2,.2),x,.0,.03,0,0,0,k);daj('kolor',kul(.038,1,1.4,.2),x,-.075,.03,0,0,0,k)}daj('kolor',klocek(.52,.12,.004),0,-.13,.028,0,0,0,0xb9a888)},
 plotek(){for(let i=0;i<4;i++)daj('drewno',walec(.055,.07,1.25,7),-2.7+i*1.8,.6,0,0,0,0,0x94714c);for(const y of [.45,.86])daj('drewno',klocek(5.6,.10,.04),0,y,.05,0,0,(y-.6)*.02,0xb08a5c)},
 furtka(){for(const x of [-2.7,-.8,.8,2.7])daj('drewno',walec(.055,.07,1.3,7),x,.62,0,0,0,0,0x94714c);for(const y of [.45,.86])for(const q of [-1,1])daj('drewno',klocek(1.95,.10,.04),q*1.75,y,.05,0,0,0,0xb08a5c);w(macierz(-.75,0,0,-.9),()=>{for(let i=0;i<5;i++)daj('drewno',klocek(.17,1.02,.035),.16+i*.27,.58,0,0,0,0,0x5f9ab0);for(const y of [.3,.84])daj('drewno',klocek(1.4,.07,.04),.7,y,-.03,0,0,0,0x5f9ab0)})},
 lawka(){for(let i=0;i<4;i++)daj('drewno',klocek(1.9,.045,.1),0,.46,-.17+i*.125,0,0,0,0xb98a5c);for(let i=0;i<3;i++)daj('drewno',klocek(1.9,.1,.04),0,.62+i*.14,-.27-i*.035,0,-.22,0,0xb98a5c);for(const q of [-.78,.78])for(const z of [-.2,.2])daj('drewno',walec(.04,.05,.46,8),q,.23,z,0,0,0,0x94714c)},
 kamienM(){kamienG('M',1)},kamienP(){kamienG('P',0)},
 pedzel(){daj('kolor',walec(.012,.018,.30,10).rotateX(Math.PI/2),.12,.03,0,.7,0,0,0xb98a5a);daj('metal',walec(.022,.02,.05,10).rotateX(Math.PI/2),.235,.03,.135,.7,0,0,0xc8ccd0);daj('lazur',kul(.026,1,.7,2),.285,.026,.178,.7);daj('metal',walec(.07,.07,.12,18),-.14,.06,.02,0,0,0,0xa8b0b6);daj('lazur',walec(.062,.062,.012,18),-.14,.118,.02);daj('kolor',klocek(.20,.006,.14),.02,.006,-.16,.25,0,0,0xfaf4e4)},
 blask(){daj('lazurS',new THREE.PlaneGeometry(.95,1.35),0,0,.0)}
};
function kamienG(l,mech){const g=new THREE.IcosahedronGeometry(.42,2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)*(.9+.1*Math.sin(i*3.7)),p.getY(i)*1.25,p.getZ(i)*(.8+.1*Math.cos(i*2.1)));g.computeVertexNormals();daj('skala',g,0,.38,0,0,0,0,0xd8cbb0);if(mech)for(let i=0;i<14;i++)daj('kolor',kul(.06+(i%3)*.02,1,.6,1),Math.sin(i*1.7)*.33,.35+(i%5)*.13,Math.cos(i*1.7)*.30,0,0,0,0x6f8f3c);if(!mech)daj('kolor',new THREE.CylinderGeometry(.7,.8,.05,18),0,.02,.1,0,0,0,0x8a6a48)}
const wzory={};
export function rekwizyt(r,x,y,z,k=0,tekst=''){X.mat.lazur??=new THREE.MeshStandardMaterial({color:0x2a6fd0,roughness:.35,emissive:0x123a80,emissiveIntensity:.5});X.mat.lazurS??=new THREE.MeshBasicMaterial({color:0x3f8cff,transparent:true,opacity:.75});
  const g=new THREE.Group();if(r==='napis')g.add(plansza(tekst,2.2,.7,{W:640,H:200,r:150}));else{g.add((wzory[r]??=grupa(TRE[r])).clone());if(r.startsWith('trozo'))g.add(skrawekG(+r.at(-1)));if(r==='mediafoto')g.add(polowaG());if(r==='sobre13')g.add(sobreM());if(r==='cartapared')g.add(stronaM());if(r==='platoceniza')g.add(cenizaM());if(/^foto(nueva|marca|entera)$/.test(r))g.add(scienneG(r==='fotoentera'?'entera':'nueva',r==='fotomarca'));if(r==='hogaza'||r==='hogaza2')g.add(hogazaG(r==='hogaza2'));if(/^masa\d$/.test(r))g.add(masaM(+r.at(-1)));if(r==='szyldzik'){const m=plansza('la campana',.95,.36,{});m.position.set(0,.37,.035);m.rotation.x=-.35;g.add(m)}if(r==='kamienM'||r==='kamienP'){const m=plansza(r.at(-1),.5,.5,{W:160,H:160,r:140,k:'#4a3a2a'});m.position.set(0,.45,.37);g.add(m)}if(r==='litera'){const m=plansza('A',.13,.13,{W:128,H:128,r:110,k:'#f0d8a8'});m.position.set(-.06,0,.012);m.rotation.x=-.2;g.add(m)}}
  g.position.set(x,y,z);g.rotation.y=k;scena.add(g);return g}
