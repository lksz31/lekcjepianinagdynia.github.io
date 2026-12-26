/* Ozdobne szyldy (życzenie OP): wszystkie malowała jedna leworęczna osoba, więc krój i pochylenie liter w lewo są wszędzie te same,
   a farba i ozdoba na każdym inne, dobrane do miejsca. Żadnego niebieskiego ani złota. Napis stoi dokładnie na środku deski.
   Puste szyldy zostają puste: ozdoba pojawia się razem ze słowem.
   Szczegóły zgadzają się z tym, co mówią ślady w fabule: mały księżyc w rogu (pan, leche), ogon ostatniej litery jak fala (carta),
   księżyc pod farbą (libro), księżyc nad falami (pescado), zamalowany podpis (campana).
   Wszystko w układzie 1900 × 513, potem zmniejszone do deski. */
import {rng} from './silnik.js';
const SW=1900,SH=513,PI=Math.PI,G='"Rotulo Grande",Georgia,serif',M='"Rotulo Chico",Georgia,serif',POCHYL=.13;
/* t: farba liter, j: światło na literach, l: liście, m: drugi odcień liści, k: kwiat, s: jego środek; o: ozdoba, r: ramka na desce */
export const WZORY={
  ventana:{t:'#761a30',j:'#c45c68',l:'#345c36',m:'#62864a',k:'#d67084',s:'#faeed6',o:'kwiaty'},
  pan:{t:'#9c3a1e',j:'#d98a62',l:'#5f6b34',m:'#7d8748',k:'#b5342a',s:'#3a2420',o:'klosy',ks:1},
  leche:{t:'#46602a',j:'#94ab68',l:'#3f6a35',m:'#6f9a4c',k:'#c9758f',s:'#f6dfe2',o:'koniczyna',ks:1},
  carta:{t:'#5c2752',j:'#a9709c',l:'#4d6540',m:'#7c9462',k:'#8a3550',s:'#d58aa0',o:'oliwka',ogon:1},
  libro:{t:'#5a2f1c',j:'#a8764f',l:'#2f5134',m:'#56764a',k:'#6d3b2a',s:'#caa58c',o:'bluszcz',ks:2},
  llave:{t:'#6f2f16',j:'#bd7a4e',l:'#56632c',m:'#808b45',k:'#7a4a26',s:'#a8764a',o:'dab'},
  pescado:{t:'#b04432',j:'#e79a80',l:'#4b7562',m:'#7ba08b',k:'#c9705a',s:'#f3d8c8',o:'fale',ks:3},
  flor:{t:'#9b2453',j:'#dc7d9f',l:'#3c6236',m:'#6e9150',k:'#c8436f',s:'#f0a9bc',o:'roze'},
  vela:{t:'#4b2c5e',j:'#9779aa',l:'#5b7050',m:'#8a9c78',k:'#7f5a9c',s:'#b697cc',o:'lawenda'},
  campana:{t:'#284e34',j:'#789668',l:'#4c6b3a',m:'#7b9656',k:'#8d5a86',s:'#e2c3dc',o:'dzwonki',plama:1},
  casa:{t:'#7a2f3e',j:'#c07a82',l:'#4a6638',m:'#7a9458',k:'#b8402f',s:'#e88a6c',o:'jagody'},
  alba:{t:'#761a30',j:'#c45c68',l:'#345c36',m:'#62864a',o:''}};
export const wzor=id=>WZORY[id]||WZORY.casa;
/* deska: kremowa, wytarta, z cienką ramką w kolorze liści */
export function deska(id){return (g,W,H)=>{const z=wzor(id),r=rng(id.length*91+7),k=W/512;g.fillStyle='#efe4c9';g.fillRect(0,0,W,H);for(let i=0;i<70;i++){g.fillStyle=`rgba(120,84,40,${r()*.10})`;g.fillRect(0,r()*H,W,(1+r()*2)*k)}
  g.strokeStyle=z.l;g.lineWidth=3.4*k;g.globalAlpha=.72;g.strokeRect(6*k,6*k,W-12*k,H-12*k);g.globalAlpha=.4;g.lineWidth=1.1*k;g.strokeRect(10*k,10*k,W-20*k,H-20*k);g.globalAlpha=1;/* ramka jest wytarta, ale nigdzie nie przerwana */for(let i=0;i<34;i++){const x=r()*W,y=r()<.5?6*k:H-6*k,l=(6+r()*22)*k,q=g.createLinearGradient(x,0,x+l,0);q.addColorStop(0,'rgba(239,228,201,0)');q.addColorStop(.5,`rgba(239,228,201,${.16+r()*.2})`);q.addColorStop(1,'rgba(239,228,201,0)');g.fillStyle=q;g.fillRect(x,y-2*k,l,4*k)}}}
/* ---------- kroje ---------- */
let gotowe=null;
export function kroje(){return gotowe??=Promise.all([['Rotulo Grande','rotulo-grande'],['Rotulo Chico','rotulo-chico']].map(async([n,p])=>{const f=new FontFace(n,`url(${new URL(`./kroje/${p}.woff2`,import.meta.url).href})`);await f.load();document.fonts.add(f)})).then(()=>kroje.sa=true,()=>false)}
/* znaki, których nie ma w mniejszym kroju: litera i dorysowany znak */
const ZNAK={ą:'a,',ę:'e,',ć:"c'",ź:"z'",ż:'z.',ś:"s'",ń:"n'"};
/* ---------- pędzel ---------- */
const lisc=(g,x,y,k,l,b,kol)=>{g.fillStyle=kol;g.save();g.translate(x,y);g.rotate(k);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.28,-b*1.7,l*.72,-b*1.2,l,0);g.bezierCurveTo(l*.72,b*1.2,l*.28,b*1.7,0,0);g.fill();g.restore()};
const kula=(g,x,y,r,kol)=>{g.fillStyle=kol;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const bez=(a,b,c,d,n=56)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[0,1].map(j=>u*u*u*a[j]+3*u*u*t*b[j]+3*u*t*t*c[j]+t*t*t*d[j])});
const kreska=(g,p,g0,g1,kol)=>{g.strokeStyle=kol;g.lineCap='round';for(let i=0;i<p.length-1;i++){g.lineWidth=g0+(g1-g0)*i/p.length;g.beginPath();g.moveTo(...p[i]);g.lineTo(...p[i+1]);g.stroke()}};
const platki=(g,x,y,r,z,k0=0,n=5)=>{for(let i=0;i<n;i++)lisc(g,x,y,k0+i*2*PI/n,r,r*.34,z.k);g.globalAlpha=.45;for(let i=0;i<n;i++)lisc(g,x,y,k0+i*2*PI/n,r*.62,r*.16,z.s);g.globalAlpha=1;kula(g,x,y,r*.22,z.s)};
/* liście: każda gałązka ma swój kształt; s – strona łodygi */
const LISCIE={
  kwiaty:(g,x,y,k,c)=>lisc(g,x,y,k,46,9,c),
  roze:(g,x,y,k,c)=>lisc(g,x,y,k,46,12,c),
  jagody:(g,x,y,k,c)=>lisc(g,x,y,k,44,11,c),
  oliwka:(g,x,y,k,c)=>lisc(g,x,y,k,62,6.5,c),
  dzwonki:(g,x,y,k,c)=>lisc(g,x,y,k,50,6,c),
  lawenda:(g,x,y,k,c)=>lisc(g,x,y,k,44,4.5,c),
  koniczyna:(g,x,y,k,c)=>{const a=x+Math.cos(k)*26,b=y+Math.sin(k)*26;kreska(g,[[x,y],[a,b]],4,3,c);for(const q of [-1.25,0,1.25]){const e=a+Math.cos(k+q)*13,f=b+Math.sin(k+q)*13;kula(g,e,f,11.5,c)}},
  bluszcz:(g,x,y,k,c)=>{const a=x+Math.cos(k)*12,b=y+Math.sin(k)*12;g.fillStyle=c;g.save();g.translate(a,b);g.rotate(k);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(2,-26,22,-24,24,-13);g.bezierCurveTo(34,-14,42,-6,48,0);g.bezierCurveTo(42,6,34,14,24,13);g.bezierCurveTo(22,24,2,26,0,0);g.fill();g.restore()},
  dab:(g,x,y,k,c)=>{g.fillStyle=c;g.save();g.translate(x,y);g.rotate(k);g.beginPath();for(let i=0;i<=40;i++){const t=i/40,b=(8+13*Math.sin(PI*t))*(.72+.28*Math.sin(t*22))*Math.min(1,(1-t)*5,t*6+.2);g[i?'lineTo':'moveTo'](t*62,-b)}for(let i=40;i>=0;i--){const t=i/40,b=(8+13*Math.sin(PI*t))*(.72+.28*Math.sin(t*22))*Math.min(1,(1-t)*5,t*6+.2);g.lineTo(t*62,b)}g.fill();g.restore()}};
/* kwiaty i owoce: duży pośrodku (d=1), mniejsze po bokach */
const KWIATY={
  kwiaty:(g,x,y,d,z)=>platki(g,x,y,d?34:25,z,.3),
  koniczyna:(g,x,y,d,z)=>{const r=d?25:19;for(let j=0;j<3;j++)for(let i=0;i<9-j*2;i++){const k=-PI*.95+i*PI*.9/(8-j*2);lisc(g,x+Math.cos(k)*r*.2,y+6+Math.sin(k)*r*.2,k,r*(1.15-j*.28),r*.13,j%2?z.s:z.k)}},
  oliwka:(g,x,y,d,z)=>{for(const [a,b] of d?[[-19,8],[17,2],[0,24]]:[[0,13]]){g.fillStyle=z.k;g.beginPath();g.ellipse(x+a,y+b,12,16,.2,0,7);g.fill();g.globalAlpha=.55;kula(g,x+a-4,y+b-6,3.4,z.s);g.globalAlpha=1}},
  bluszcz:(g,x,y,d,z)=>{for(let i=0;i<(d?9:5);i++){const k=i*2.4,r=Math.sqrt(i)*9;kula(g,x+Math.cos(k)*r,y+Math.sin(k)*r,6.2,i%3?z.k:z.s)}},
  dab:(g,x,y,d,z)=>{for(const s of d?[-1,1]:[1]){g.save();g.translate(x+s*(d?19:0),y+8);g.rotate(-s*.35);g.fillStyle=z.s;g.beginPath();g.moveTo(-13,0);g.bezierCurveTo(-13,24,-5,32,0,37);g.bezierCurveTo(5,32,13,24,13,0);g.fill();g.fillStyle=z.k;g.beginPath();g.ellipse(0,0,17,10,0,PI,0);g.quadraticCurveTo(0,9,-17,0);g.fill();g.fillRect(-2.5,-17,5,10);g.restore()}},
  roze:(g,x,y,d,z)=>{const r=d?31:23;kula(g,x,y,r,z.k);g.strokeStyle=z.s;g.lineCap='round';for(let i=0;i<6;i++){const k=i*1.15,q=r*(.86-i*.13);g.lineWidth=4.4-i*.35;g.globalAlpha=.8;g.beginPath();g.arc(x,y,q,k,k+2.3);g.stroke()}g.globalAlpha=1},
  lawenda:(g,x,y,d,z)=>{for(const s of d?[-1.32,-.86,.86,1.32]:[x<SW/2?-1.1:1.1]){const a=x,b=y;for(let i=0;i<7;i++){const h=12+i*8.4,e=a+Math.sin(s)*h,f=b-Math.cos(s)*h,q=(7-i)*.9+4;for(const u of [-1,1])lisc(g,e,f,-PI/2+s+u*.9,q+5,3.6,i%2?z.s:z.k)}}},
  dzwonki:(g,x,y,d,z)=>{for(const s of d?[-1,0,1]:[0]){g.save();g.translate(x+s*25,y+(s?2:9));g.rotate(-s*.35);g.fillStyle=z.k;g.beginPath();g.moveTo(-5,0);g.bezierCurveTo(-13,5,-11,20,-18,28);g.lineTo(-8,25);g.lineTo(0,31);g.lineTo(8,25);g.lineTo(18,28);g.bezierCurveTo(11,20,13,5,5,0);g.fill();g.globalAlpha=.6;kreska(g,[[-4,6],[-6,22]],3,2,z.s);g.globalAlpha=1;kula(g,0,0,5,z.l);g.restore()}},
  jagody:(g,x,y,d,z)=>{for(const [a,b] of d?[[-15,6],[14,4],[0,22]]:[[-8,7],[9,11]]){kula(g,x+a,y+b,11.5,z.k);g.globalAlpha=.7;kula(g,x+a-3.5,y+b-4,3.2,z.s);g.globalAlpha=1}},
  klosy:(g,x,y,d,z)=>{const r=d?30:20;for(let i=0;i<4;i++)kula(g,x+Math.cos(i*PI/2+.5)*r*.45,y+Math.sin(i*PI/2+.5)*r*.45,r*.56,z.k);kula(g,x,y,r*.27,z.s);for(let i=0;i<8;i++)kula(g,x+Math.cos(i*.785)*r*.44,y+Math.sin(i*.785)*r*.44,2.2,z.s)}};
const ryba=(g,x,y,q,z)=>{g.save();g.translate(x,y);g.scale(q,q);g.rotate(-.06);g.fillStyle=z.k;g.beginPath();g.moveTo(-34,0);g.bezierCurveTo(-18,-19,14,-17,28,-2);g.lineTo(46,-15);g.quadraticCurveTo(39,0,46,14);g.lineTo(28,2);g.bezierCurveTo(14,17,-18,18,-34,0);g.fill();kula(g,-20,-3,3,z.s);g.globalAlpha=.7;for(const a of [-8,2,12])kreska(g,[[a,-8],[a+4,0],[a,8]],2.4,2.4,z.s);g.globalAlpha=1;g.restore()};
function galazka(g,z,sr,pol,Y,r){const o=z.o;
  if(o==='fale'){for(const [h,a,c] of [[0,0,z.l],[26,.9,z.m]]){const p=[];for(let i=0;i<=120;i++){const t=i/120*2-1;p.push([sr+t*pol*(h?.72:1),Y+18+h+Math.sin(t*PI*5+a)*11])}kreska(g,p,h?5:8,h?5:8,c)}for(const s of [-1,1]){const x=sr+s*pol*1.0;kreska(g,Array.from({length:40},(_,i)=>{const t=i/39*4.6;return[x+s*17*Math.sin(t)*(1-t*.09),Y-2+17*Math.cos(t)*(1-t*.09)]}),8,3,z.l)}for(const [a,q] of [[-.52,1],[0,1.35],[.52,1]])ryba(g,sr+a*pol,Y-4-(a?0:6),q,z);return}
  for(const s of [1,-1]){
    if(o==='klosy'){/* kłosy: łodyga i ziarna, po jednym z każdej strony maku */const p=bez([sr+s*30,Y+10],[sr+s*pol*.3,Y+44],[sr+s*pol*.6,Y+4],[sr+s*pol*.95,Y-4]);kreska(g,p,8,4,z.l);
      for(let i=24;i<55;i+=3){const [x,y]=p[i],[u,v]=p[i+1],k=Math.atan2(v-y,u-x);for(const q of [-1,1]){lisc(g,x,y,k+q*.5,36,7.5,i%2?z.l:z.m);kreska(g,[[x+Math.cos(k+q*.5)*32,y+Math.sin(k+q*.5)*32],[x+Math.cos(k+q*.38)*58,y+Math.sin(k+q*.38)*58]],2.2,1.2,z.l)}}
      lisc(g,...p[12],s>0?-.5:PI+.5,70,8,z.m);lisc(g,...p[16],s>0?.55:PI-.55,60,7,z.l);continue}
    const p=bez([sr,Y],[sr+s*pol*.34,Y+54],[sr+s*pol*.62,Y-32],[sr+s*pol*.97,Y+10]);kreska(g,p,12,7,z.l);
    kreska(g,Array.from({length:50},(_,i)=>{const t=i/49;return[sr+s*(pol*.97+34*Math.sin(t*5)*(1-t*.45)),Y+10-34*(1-Math.cos(t*5))*(1-t*.3)]}),7,3.5,z.l);
    const gest=o==='koniczyna'||o==='bluszcz'||o==='dab'?7:o==='oliwka'?4:5;for(let i=5,n=0;i<p.length-3;i+=gest,n++){const [x,y]=p[i],[u,v]=p[i+1],k=Math.atan2(v-y,u-x);LISCIE[o]?.(g,x,y,k+(n%2?1:-1)*(.8+(r()-.5)*.25),n%3===1?z.m:z.l)}
    KWIATY[o]?.(g,...p[34],0,z)}
  KWIATY[o]?.(g,sr,Y,1,z)}
/* mały księżyc: podpis malarki. 1 – w rogu, 2 – ledwie widoczny pod farbą deski, 3 – nad falami */
function ksiezyc(g,z,rodz){const x=SW-104,y=98,r=33;g.save();g.translate(x,y);g.rotate(-.35);g.globalAlpha=rodz===2?.28:.92;g.fillStyle=z.t;g.beginPath();g.arc(0,0,r,PI*.32,PI*1.68);g.bezierCurveTo(-r*.28,-r*.62,-r*.28,r*.62,r*Math.cos(PI*.32),r*Math.sin(PI*.32));g.fill();g.restore()}
/* ---------- napis ---------- */
/* zwraca dwie warstwy: litery i ozdobę; kto maluje, najpierw kładzie litery */
export function rotulo(id,napis,W,H){const z=wzor(id),k=W/SW,r=rng(5),nowa=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.setTransform(k,0,0,H/SH,0,0);return[c,g]},[L,g]=nowa(),[O,h]=nowa();if(!napis)return{L,O};
  /* litery: pierwsze dwa słowa zaczynają się dużą, z zawijasem */
  const l=[];let x=0;const wielka=(s,i)=>i<2&&!/^(de|del|y)$/.test(s);napis.split(' ').forEach((s,i)=>{if(i)x+=256*.30;[...s].forEach((c,j)=>{const duza=!j&&(wielka(s,i)||c!==c.toLowerCase()),q=duza?c.toUpperCase():c,zn=!duza&&ZNAK[q];g.font=duza?`306px ${G}`:`256px ${M}`;const w=g.measureText(zn?zn[0]:q).width;l.push({q:zn?zn[0]:q,zn:zn&&zn[1],f:g.font,x,w,a:(r()-.5)*.028,y:(r()-.5)*7});x+=w-(duza?14:0)})});
  const sk=Math.min(1,1500/x),o=!!z.o,bl=o?316:344;
  const pisz=(c,dx,dy)=>{for(const q of l){c.save();c.translate(q.x+q.w/2+dx,q.y+dy);c.rotate(q.a);c.font=q.f;c.textAlign='center';c.textBaseline='alphabetic';c.fillText(q.q,0,0);if(q.zn){c.beginPath();if(q.zn==='.')c.arc(0,-152,17,0,7);else if(q.zn==="'"){c.moveTo(-4,-136);c.lineTo(10,-176);c.lineTo(42,-184);c.closePath()}else{c.moveTo(26,-6);c.bezierCurveTo(0,20,6,58,52,46);c.bezierCurveTo(24,42,28,14,48,-4)}c.fill()}c.restore()}};
  /* ogon ostatniej litery: długi, jak fala */
  const ogon=(c,g0)=>{if(!z.ogon)return;const e=x-18;kreska(c,bez([e-10,-6],[e+130,8],[e+84,86],[e-130,56],50).concat(bez([e-130,56],[e-300,32],[e-420,80],[e-640,46],50)),g0,g0*.35,c.fillStyle)};
  /* środek deski liczony z tego, co naprawdę zajmują litery (pochylenie przesuwa je w lewo) */
  const uklad=c=>{c.save();c.translate(SW/2+POCHYL*sk*96-x*sk/2+(z.ogon?-6:0),bl);c.transform(sk,0,POCHYL*sk,sk,0,0)};
  uklad(g);g.fillStyle='rgba(150,150,132,.75)';pisz(g,9,10);g.fillStyle=z.t;ogon(g,15);pisz(g,0,0);g.restore();
  /* pociągnięcia pędzla: farba miejscami cieńsza i ciemniejsza */
  g.save();g.globalCompositeOperation='source-atop';for(let i=0;i<150;i++){const a=r()*SW,b=r()*SH,d=60+r()*170;g.strokeStyle=r()<.5?'rgba(255,240,225,.10)':'rgba(30,8,10,.12)';g.lineWidth=3+r()*7;g.beginPath();g.moveTo(a,b);g.lineTo(a+d*.97,b-d*.24);g.stroke()}g.restore();
  /* światło wzdłuż lewej krawędzi liter */
  {const [c,s]=nowa();uklad(s);s.fillStyle=z.j;pisz(s,7,2);s.globalCompositeOperation='destination-out';pisz(s,14,5);s.restore();const [m,n]=nowa();uklad(n);pisz(n,0,0);n.restore();s.save();s.setTransform(1,0,0,1,0,0);s.globalCompositeOperation='destination-in';s.drawImage(m,0,0);s.restore();g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=.85;g.drawImage(c,0,0);g.restore()}
  if(o)galazka(h,z,SW/2,Math.min(800,x*sk/2+(l.length<7?150:0)),z.ogon?428:410,rng(3));
  if(z.ks)ksiezyc(h,z,z.ks);
  /* podpis, który ktoś zamalował: jaśniejsza plama w rogu, a pod nią ślad */
  if(z.plama){h.globalAlpha=.35;kreska(h,bez([SW-250,452],[SW-215,420],[SW-190,470],[SW-120,440]),6,3,z.t);h.globalAlpha=.92;for(let i=0;i<9;i++)lisc(h,SW-276+i*5,428+i*4.4,-.06+(i%3)*.05,196-i*7,8,i%2?'#e2d3b0':'#ead9b4');h.globalAlpha=1}
  return{L,O}}
