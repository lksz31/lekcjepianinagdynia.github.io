/* Widok z pierwszej osoby: rozglądasz się po miejscu, dotykasz rzeczy, a aparatem robisz zdjęcia, na których też można wszystko zbadać.
   Zdjęcie to zapis kadru (miejsce i prostokąt), więc obraz powstaje zawsze od nowa. */
window.stworzSceny=function(api){
'use strict';
const {el,mebel,sqW,umie,ranga,iks}=api,SCENY=window.SWIAT_SCENY,W=1600,H=900;
const lagodnie=matchMedia('(prefers-reduced-motion:reduce)');
/* ---------- pędzle ---------- */
const rr=(g,x,y,w,h,r,f)=>{g.fillStyle=f;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const pion=(g,y0,y1,...k)=>{const q=g.createLinearGradient(0,y0,0,y1);k.forEach((c,i)=>q.addColorStop(i/(k.length-1),c));return q};
const kolo=(g,x,y,a,b,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
const los=z=>()=>{z=z+0x6D2B79F5|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const poswiata=(g,x,y,r,k)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,k);q.addColorStop(1,k.slice(0,7)+'00');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
const fale=(g,y,wys,okres,f,faza=0,dol=H)=>{g.fillStyle=f;g.beginPath();g.moveTo(0,dol);for(let x=0;x<=W;x+=20)g.lineTo(x,y+Math.sin(x/okres+faza)*wys+Math.sin(x/okres*2.3+faza*2)*wys*.35);g.lineTo(W,dol);g.fill()};
const niebo=(g,...k)=>{g.fillStyle=pion(g,0,650,...k);g.fillRect(0,0,W,H)};
const obloki=(g,k,z=3)=>{const r=los(z);for(let i=0;i<6;i++){const x=r()*W,y=60+r()*230,s=.7+r()*.7;for(const [a,b,c] of [[-55,8,42],[0,-10,58],[58,6,44],[12,16,60]])kolo(g,x+a*s,y+b*s,c*s*1.25,c*s*.72,k)}};
const trawa=(g,y0,y1,k1,k2,ile=260,z=5)=>{const r=los(z);for(let i=0;i<ile;i++){const x=r()*W,y=y0+r()*(y1-y0),h=(12+r()*20)*(.6+(y-y0)/(y1-y0||1)*.8);g.fillStyle=r()<.5?k1:k2;for(const d of [-6,0,6]){g.beginPath();g.moveTo(x+d*.5-3,y);g.quadraticCurveTo(x+d,y-h*.6,x+d*1.7,y-h);g.quadraticCurveTo(x+d+3,y-h*.5,x+d*.5+3,y);g.fill()}}};
const kwiatki=(g,y0,y1,ile=26,z=9)=>{const r=los(z);for(let i=0;i<ile;i++){const x=r()*W,y=y0+r()*(y1-y0),s=5+r()*4,k=['#ffffff','#fbd0dd','#fff0a0','#cfd8ff'][i%4];for(let j=0;j<5;j++)kolo(g,x+Math.cos(j*1.257)*s,y+Math.sin(j*1.257)*s*.8,s*.62,s*.55,k);kolo(g,x,y,s*.45,s*.4,'#f3bd3c')}};
const kepa=(g,x,y,s,a,b,c)=>{for(const [dx,dy,q,k] of [[0,12,1,c],[-.55,8,.72,c],[.55,8,.72,c],[0,0,.94,b],[-.5,-4,.66,b],[.5,-4,.66,b],[-.18,-.22*s,.6,a],[.3,-.3*s,.42,a]])kolo(g,x+dx*s,y+dy,s*q*.78,s*q*.6,k)};
const las=(g,y,k,z,s=1)=>{const r=los(z);g.fillStyle=k;for(let x=-40;x<W+40;x+=46*s){const h=(190+r()*150)*s,w=(58+r()*26)*s;for(let j=0;j<4;j++){g.beginPath();g.moveTo(x,y-h+j*h*.2);g.lineTo(x+w*(.45+j*.2),y-h*.62+j*h*.2);g.lineTo(x-w*(.45+j*.2),y-h*.62+j*h*.2);g.fill()}}g.fillRect(0,y-20,W,H)};
const pienKora=(g,sciezka,k,jasny,ciemny)=>{g.fillStyle=k;g.beginPath();sciezka(g);g.fill();g.save();g.clip();const r=los(4);g.lineCap='round';for(let i=0;i<150;i++){const x=r()*W,y=r()*H;g.strokeStyle=i%2?jasny:ciemny;g.lineWidth=3+r()*5;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+r()*12-6,y+30,x+r()*14-7,y+40+r()*50);g.stroke()}g.restore()};
const deski=(g,x,y,w,h,ile,k,pionowo)=>{for(let i=0;i<ile;i++)pionowo?rr(g,x+i*w/ile+1,y,w/ile-2,h,4,k[i%k.length]):rr(g,x,y+i*h/ile+1,w,h/ile-2,4,k[i%k.length])};
const gora=(g,x,y,w,h,k,k2,snieg)=>{g.fillStyle=k;g.beginPath();g.moveTo(x-w,y);g.lineTo(x-w*.36,y-h*.62);g.lineTo(x-w*.22,y-h*.6);g.lineTo(x,y-h);g.lineTo(x+w*.3,y-h*.56);g.lineTo(x+w*.44,y-h*.52);g.lineTo(x+w,y);g.fill();g.fillStyle=k2;g.beginPath();g.moveTo(x,y-h);g.lineTo(x+w*.3,y-h*.56);g.lineTo(x+w*.44,y-h*.52);g.lineTo(x+w,y);g.lineTo(x+w*.1,y);g.lineTo(x-w*.06,y-h*.5);g.fill();if(snieg){g.fillStyle='#fff';g.beginPath();g.moveTo(x,y-h);g.lineTo(x+w*.2,y-h*.7);g.lineTo(x+w*.1,y-h*.66);g.lineTo(x+w*.03,y-h*.74);g.lineTo(x-w*.06,y-h*.64);g.lineTo(x-w*.12,y-h*.72);g.lineTo(x-w*.2,y-h*.7);g.fill()}};
/* pokój: ściana, listwa, podłoga w perspektywie */
const pokoj=(g,sc,sc2,wzor,pod=['#d9a673','#cf9a66','#e0b07f'],y=640)=>{
  g.fillStyle=pion(g,0,y,sc,sc2);g.fillRect(0,0,W,y);if(wzor==='pasy')for(let x=20;x<W;x+=80)rr(g,x,0,34,y,0,'#ffffff38');if(wzor==='kropki')for(let j=0;j<11;j++)for(let i=0;i<28;i++)kolo(g,i*60+(j%2)*30,30+j*60,6,6,'#ffffff55');
  g.save();g.beginPath();g.rect(0,y,W,H-y);g.clip();for(let i=-18;i<19;i++){g.fillStyle=pod[(i+18)%3];g.beginPath();g.moveTo(800+i*62,y);g.lineTo(800+(i+1)*62,y);g.lineTo(800+(i+1)*118,H);g.lineTo(800+i*118,H);g.fill()}g.fillStyle=pion(g,y,H,'#5a341c55','#5a341c00');g.fillRect(0,y,W,H-y);g.restore();
  rr(g,0,y-22,W,26,0,'#fffaf0');rr(g,0,y+2,W,5,0,'#00000022');
};
const okno=(g,x,y,w,h)=>{rr(g,x-16,y-16,w+32,h+32,16,'#fffaf0');g.save();g.beginPath();g.roundRect(x,y,w,h,8);g.clip();g.fillStyle=pion(g,y,y+h,'#8fd0f2','#e2f5fb');g.fillRect(x,y,w,h);kolo(g,x+w*.25,y+h*.3,w*.16,h*.08,'#ffffffd0');kolo(g,x+w*.36,y+h*.26,w*.12,h*.08,'#ffffffd0');kolo(g,x+w*.3,y+h*1.05,w*.5,h*.3,'#8cc063');kolo(g,x+w*.85,y+h*1.08,w*.45,h*.36,'#73ab50');g.restore();rr(g,x+w/2-6,y,12,h,0,'#fffaf0');rr(g,x,y+h/2-6,w,12,0,'#fffaf0');rr(g,x-28,y+h+12,w+56,18,8,'#e9dcc4')};
const zaslony=(g,x,y,w,h,k,k2)=>{rr(g,x-70,y-40,w+140,12,6,'#a8713f');for(const z of [-1,1]){const a=z<0?x-60:x+w-24;for(let i=0;i<4;i++)rr(g,a+i*21,y-32,22,h+60,[0,0,11,11],i%2?k:k2)}};
const plotno=(w,h,q)=>{const c=document.createElement('canvas');c.width=w*q;c.height=h*q;const g=c.getContext('2d');g.scale(q,q);return[c,g]};

/* ---------- tła: [daleki plan, bliski plan] ---------- */
const TLA={
drzewo:[g=>{niebo(g,'#bfe6d9','#e9f6d2','#f7f3c4');las(g,640,'#a9cf9f',2,1.25);las(g,680,'#83b27b',8,1.05);for(let i=0;i<5;i++){g.fillStyle='#fffbd01f';g.beginPath();g.moveTo(200+i*280,0);g.lineTo(330+i*280,0);g.lineTo(130+i*280,H);g.lineTo(-120+i*280,H);g.fill()}},g=>{
  fale(g,650,12,170,'#7fae4c');fale(g,700,14,220,'#93bf57',2);trawa(g,680,H,'#6f9f45','#a9d163',300);kwiatki(g,740,880,18);
  for(const [x,y,s] of [[250,150,210],[520,90,240],[800,60,270],[1090,80,250],[1370,130,220]])kepa(g,x,y,s,'#6fa548','#5a8f3c','#457530');
  const pien=q=>{q.moveTo(655,790);q.quadraticCurveTo(735,690,705,430);q.quadraticCurveTo(690,360,560,372);q.quadraticCurveTo(420,392,285,345);q.quadraticCurveTo(430,350,540,320);q.quadraticCurveTo(690,290,700,120);q.lineTo(900,120);q.quadraticCurveTo(905,300,1060,318);q.quadraticCurveTo(1230,330,1400,290);q.quadraticCurveTo(1290,365,1090,372);q.quadraticCurveTo(930,372,905,470);q.quadraticCurveTo(885,690,965,790);q.quadraticCurveTo(880,765,810,800);q.quadraticCurveTo(740,765,655,790)};
  kolo(g,810,795,230,30,'#3d5a1f55');pienKora(g,pien,pion(g,100,800,'#8d6239','#a6764a'),'#b98a5a66','#6d472766');
  kolo(g,800,468,78,96,'#6d4727');kolo(g,800,474,64,82,'#2f1c10');
  for(const [x,y,s] of [[190,265,120],[330,215,130],[1430,215,130],[1300,185,120],[640,120,130],[980,120,140]])kepa(g,x,y,s,'#8cc05c','#6fa548','#5a8f3c');}],
polana:[g=>{niebo(g,'#24305e','#5b5a92','#e39a7c');const r=los(6);for(let i=0;i<90;i++)kolo(g,r()*W,r()*380,1.5+r()*2,1.5+r()*2,'#ffffffcc');las(g,660,'#3b4a63',5,1.3);las(g,690,'#2c3b45',11,1.05)},g=>{
  fale(g,650,10,180,'#4b6b3f');fale(g,700,12,240,'#587c45',1);trawa(g,690,H,'#466a37','#7da156',280,8);poswiata(g,760,720,420,'#ffb04a88');
  rr(g,150,250,86,470,20,'#4e3423');rr(g,165,250,20,470,10,'#6a4830');rr(g,215,330,120,22,10,'#4e3423');for(const [x,y,s] of [[190,200,190],[60,260,140],[320,250,130]])kepa(g,x,y,s,'#4f7a45','#3f673a','#30522e');
  for(const [x,y,s] of [[1500,560,170],[1400,600,110],[1590,610,130]])kepa(g,x,y,s,'#3f673a','#30522e','#223d24');
  kolo(g,300,745,110,22,'#1e2d1a66');rr(g,215,640,170,105,[10,10,30,30],'#7a5334');for(let i=0;i<6;i++)rr(g,228+i*27,660,7,80,3,'#65432a');kolo(g,300,642,86,24,'#d9ad78');for(const q of [62,40,18]){g.strokeStyle='#a8764a';g.lineWidth=4;g.beginPath();g.ellipse(300,642,q,q*.28,0,0,7);g.stroke()}
  kolo(g,760,772,120,24,'#1e2d1a88');for(let i=0;i<9;i++)kolo(g,760+Math.cos(i*.7)*112,772+Math.sin(i*.7)*22,22,15,i%2?'#8f8a84':'#a8a29a');g.lineCap='round';for(const a of [[690,775,825,752],[830,776,700,750]]){g.strokeStyle='#6a4327';g.lineWidth=24;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(a[2],a[3]);g.stroke()}}],
farma:[g=>{niebo(g,'#8fd3f4','#cdecf8','#fff6d8');obloki(g,'#ffffffcc',4);fale(g,480,26,210,'#a9cf78');fale(g,520,20,150,'#93bf57',3)},g=>{
  fale(g,560,14,260,'#c9d16a',1);for(let i=0;i<9;i++){g.fillStyle=i%2?'#d8b65a':'#c9a24a';g.beginPath();g.moveTo(520+i*50,575);g.lineTo(570+i*50,575);g.lineTo(430+i*92,660);g.lineTo(338+i*92,660);g.fill()}fale(g,650,10,200,'#9cc65a');trawa(g,660,H,'#7fae4c','#b9da78',260,3);kwiatki(g,720,890,22,4);
  // stodoła
  rr(g,1130,330,460,350,6,'#c4503f');deski(g,1130,330,460,350,14,['#c4503f','#b84636'],true);g.fillStyle='#8f3529';g.beginPath();g.moveTo(1095,345);g.lineTo(1190,210);g.lineTo(1360,130);g.lineTo(1530,210);g.lineTo(1625,345);g.fill();g.fillStyle='#c4503f';g.beginPath();g.moveTo(1150,335);g.lineTo(1215,235);g.lineTo(1360,168);g.lineTo(1505,235);g.lineTo(1570,335);g.fill();
  kolo(g,1360,268,44,44,'#fffaf0');kolo(g,1360,268,34,34,'#5b2a20');rr(g,1265,430,190,250,6,'#fffaf0');rr(g,1277,442,166,238,4,'#8f3529');g.strokeStyle='#fffaf0';g.lineWidth=12;g.beginPath();g.moveTo(1280,446);g.lineTo(1440,676);g.moveTo(1440,446);g.lineTo(1280,676);g.stroke();
  // płot
  for(const y of [610,650])rr(g,0,y,760,20,8,'#c98f5c');for(let i=0;i<9;i++){rr(g,18+i*88,570,28,130,[14,14,4,4],'#a8713f');rr(g,22+i*88,574,9,122,5,'#c98f5c')}}],
stragan:[g=>{niebo(g,'#8fd3f4','#d8f0f8','#fff2d6');obloki(g,'#ffffffcc',7);for(let i=0;i<9;i++){const x=i*190-60,h=250+(i*53%120);rr(g,x,620-h,180,h+60,4,['#f1d2b0','#e8b89a','#f5e0c0','#d9c2dd'][i%4]);g.fillStyle=['#c9695a','#b5574a'][i%2];g.beginPath();g.moveTo(x-14,620-h);g.lineTo(x+90,540-h);g.lineTo(x+194,620-h);g.fill();for(let a=0;a<2;a++)for(let b=0;b<2;b++)rr(g,x+34+a*70,650-h+b*90,42,56,6,'#8fb7cc')}},g=>{
  g.fillStyle=pion(g,640,H,'#e6bf86','#f0d3a2');g.fillRect(0,640,W,H-640);const r=los(12);for(let j=0;j<6;j++)for(let i=-1;i<15;i++)rr(g,i*118+(j%2)*58+4,650+j*44,108,38,12,['#dcb078','#f0cf9c','#e6bf86'][r()*3|0]);
  for(const x of [214,1360])rr(g,x,150,26,650,8,'#a8713f');rr(g,214,432,1172,20,6,'#8d5f3e');rr(g,214,424,1172,16,6,'#c98f5c');rr(g,240,240,1120,190,0,'#7a4e2c33');
  rr(g,200,590,1200,30,8,'#dca876');rr(g,214,616,1172,190,6,'#b97f4c');deski(g,214,616,1172,190,18,['#c98f5c','#bd8450'],true);rr(g,560,660,480,96,14,'#fff6e0');g.fillStyle='#9c2f1e';g.font='800 62px "Alegreya Sans",sans-serif';g.textAlign='center';g.fillText('MERCADO',800,730);
  for(let i=0;i<12;i++){const x=150+i*108.4;g.fillStyle=i%2?'#fff6e0':'#e8604f';g.beginPath();g.moveTo(200+i*100,90);g.lineTo(300+i*100,90);g.lineTo(x+108.4,250);g.arc(x+54.2,250,54.2,0,Math.PI);g.fill()}rr(g,196,76,1208,20,8,'#c4412d')}],
kuchnia:[null,(g,k)=>{
  pokoj(g,k||'#fff0cf',k?k+'cc':'#f7dcae','kropki',['#e9e2d6','#d6ccbc','#f4efe6']);
  for(let j=0;j<3;j++)for(let i=0;i<8;i++)rr(g,340+i*44,500-j*44,40,40,5,(i+j)%2?'#bfe3dd':'#e4f4f1');
  okno(g,680,165,220,215);zaslony(g,680,165,220,215,'#f58fb0','#fbc3d3');
  rr(g,1090,330,460,18,6,'#a8713f');for(const x of [1130,1500])rr(g,x,346,14,40,4,'#8d5f3e');for(const [x,k2] of [[1130,'#93dcc6'],[1220,'#f6c64e'],[1310,'#e8604f'],[1400,'#8fb7ee']]){rr(g,x,120,4,34,2,'#8d5f3e');rr(g,x-24,150,54,46,[6,6,22,22],k2);g.strokeStyle=k2;g.lineWidth=8;g.beginPath();g.arc(x+36,170,13,0,7);g.stroke()}rr(g,1080,112,470,12,6,'#a8713f');
  kolo(g,1060,850,380,34,'#5a341c33');for(const x of [760,1330])rr(g,x,640,40,205,8,'#a8713f');rr(g,720,600,690,46,20,'#dca876');rr(g,720,632,690,18,9,'#b97f4c');rr(g,820,596,480,60,[0,0,26,26],'#e8604f');for(let i=0;i<8;i++)rr(g,820+i*60,596,30,60,[0,0,14,14],'#fff6e0')}],
salon:[null,(g,k)=>{
  pokoj(g,k||'#dfe9f7',k?k+'cc':'#c4d4ec','pasy');rr(g,796,0,8,90,0,'#5b6472');g.fillStyle='#f6c64e';g.beginPath();g.moveTo(740,150);g.lineTo(860,150);g.lineTo(826,86);g.lineTo(774,86);g.fill();poswiata(g,800,190,260,'#fff0a077');
  kolo(g,760,815,400,74,'#c95c82');kolo(g,760,813,362,64,'#fbe3ea');kolo(g,760,811,300,50,'#f58fb0');kolo(g,760,810,200,32,'#fff6e0');rr(g,275,692,110,48,8,'#a8713f');rr(g,282,700,96,14,4,'#c98f5c')}],
sypialnia:[null,(g,k)=>{
  pokoj(g,k||'#f3e3f4',k?k+'cc':'#e2c8e6','kropki',['#d9a673','#cf9a66','#e0b07f'],620);
  // łazienka za ścianą
  g.fillStyle='#d8eef4';g.fillRect(1190,0,410,620);for(let j=0;j<11;j++)for(let i=0;i<8;i++)rr(g,1193+i*52,3+j*56,48,52,5,(i+j)%2?'#c4e4ee':'#e6f5f9');for(let j=0;j<5;j++)for(let i=0;i<6;i++)rr(g,1190+i*70,622+j*58,68,56,4,(i+j)%2?'#aacbd6':'#eef7fa');rr(g,1172,0,24,H,0,'#fffaf0');
  okno(g,560,130,190,230);zaslony(g,560,130,190,230,'#a58be0','#c9b8f0');rr(g,1400,424,185,16,6,'#fffaf0');
  rr(g,960,196,110,10,5,'#a8713f');rr(g,1006,200,8,20,3,'#8d5f3e');
  rr(g,540,560,120,20,6,'#dca876');rr(g,550,578,100,120,6,'#b97f4c');rr(g,560,592,80,40,5,'#c98f5c');kolo(g,600,612,6,6,'#f6c64e')}],
ulica:[g=>{niebo(g,'#8fd3f4','#d5eefa','#fff4dc');obloki(g,'#ffffffcc',9);for(let i=0;i<14;i++)rr(g,i*120-20,330+(i*71%130),104,320,4,i%2?'#c3d5e6':'#d4e1ee')},g=>{
  g.fillStyle='#b9c98a';g.fillRect(0,540,W,60);rr(g,0,560,W,70,0,'#d9d2c6');for(let i=0;i<20;i++)rr(g,i*82,564,78,30,4,i%2?'#cfc7ba':'#e4ddd2');
  g.fillStyle=pion(g,625,790,'#6d7480','#545b68');g.fillRect(0,625,W,165);for(let i=0;i<9;i++)rr(g,30+i*185,700,100,13,5,'#fff6c8');rr(g,0,618,W,12,0,'#f1ece2');
  rr(g,0,786,W,12,0,'#f1ece2');rr(g,0,796,W,110,0,'#d9d2c6');for(let j=0;j<2;j++)for(let i=-1;i<14;i++)rr(g,i*124+j*60,802+j*48,118,44,5,(i+j)%2?'#cfc7ba':'#e4ddd2');
  for(const x of [90,455])rr(g,x-6,545,12,x<99?250:62,5,'#a9b1bd');
  rr(g,692,350,16,250,6,'#3f4a5c');rr(g,660,345,80,14,7,'#3f4a5c');kolo(g,665,372,24,28,'#fff3b0');kolo(g,735,372,24,28,'#fff3b0');rr(g,676,592,48,14,5,'#2f3848');
  rr(g,1452,360,34,230,10,'#8d5f3e');kepa(g,1470,300,130,'#8cc05c','#6fa548','#5a8f3c')}],
teatr:[null,g=>{
  g.fillStyle=pion(g,0,640,'#3a1c3f','#6e2f55');g.fillRect(0,0,W,H);for(const x of [420,800,1180]){g.fillStyle='#fff3b01f';g.beginPath();g.moveTo(x-30,0);g.lineTo(x+30,0);g.lineTo(x+230,680);g.lineTo(x-230,680);g.fill()}
  for(let i=0;i<20;i++)rr(g,i*80,90,42,520,0,'#00000018');
  g.fillStyle=pion(g,600,720,'#c98f5c','#a8713f');g.beginPath();g.moveTo(190,600);g.lineTo(1410,600);g.lineTo(1560,720);g.lineTo(40,720);g.fill();for(let i=-8;i<9;i++){g.strokeStyle='#8d5f3e88';g.lineWidth=4;g.beginPath();g.moveTo(800+i*76,600);g.lineTo(800+i*95,720);g.stroke()}rr(g,20,716,1560,46,6,'#7a4e2c');for(let i=0;i<20;i++)kolo(g,60+i*78,740,11,11,'#fff3b0');
  g.fillStyle=pion(g,760,H,'#3b2333','#241521');g.fillRect(0,762,W,H-762);
  for(const z of [-1,1])for(let i=0;i<6;i++){const x=z<0?i*48-6:W-(i+1)*48+6;rr(g,x,0,50,700-i*22,[0,0,24,24],i%2?'#b92f3a':'#d5434d')}
  for(let i=0;i<16;i++){rr(g,i*100,0,102,120,[0,0,50,50],i%2?'#c4353f':'#e0525b')}rr(g,0,0,W,26,0,'#f4c44e')}],
gory:[g=>{niebo(g,'#86bfe8','#cfe7f5','#f3f6fb');obloki(g,'#ffffffcc',2);gora(g,280,600,420,390,'#a9bdd3','#8ea6c0',true);gora(g,1180,600,480,470,'#a3b8d0','#879fbb',true)},g=>{
  gora(g,760,640,430,470,'#8f9db0','#74839a',true);gora(g,1310,690,360,520,'#7f8b9c','#66727f',true);gora(g,240,640,260,250,'#8a7468','#6d5a50',false);
  fale(g,600,20,240,'#dbe8f0',1);fale(g,660,14,180,'#eef5f9',2);kolo(g,1390,650,140,20,'#aebfcd');kolo(g,1390,600,115,95,'#5f6a78');kolo(g,1390,612,88,78,'#262d38');fale(g,700,14,300,'#ffffff',4);const r=los(3);for(let i=0;i<70;i++)kolo(g,r()*W,700+r()*190,16+r()*40,5+r()*7,i%2?'#e6f0f6':'#d6e6ef');
  g.lineCap='round';for(const d of [-34,34]){g.strokeStyle='#8d5f3e';g.lineWidth=12;g.beginPath();g.moveTo(130+d*.4,590);g.lineTo(130+d,705);g.stroke()}
  rr(g,548,590,24,130,6,'#8d5f3e');kolo(g,560,722,46,12,'#c9dbe6');for(const [x,y,s] of [[70,640,1],[1500,660,.9]])for(let j=0;j<3;j++){g.fillStyle=j%2?'#4d7a6c':'#5c8d7d';g.beginPath();g.moveTo(x,y-230*s+j*50*s);g.lineTo(x+(50+j*18)*s,y-110*s+j*50*s);g.lineTo(x-(50+j*18)*s,y-110*s+j*50*s);g.fill()}}],
plaza:[g=>{niebo(g,'#6fc3f0','#bfe7fa','#fff3d2');obloki(g,'#ffffffcc',5)},g=>{
  // morze, dalekie molo z kolejką, klif
  g.fillStyle=pion(g,390,620,'#3f9fd0','#8fdbe6');g.fillRect(0,390,W,240);const r=los(8);g.lineCap='round';for(let i=0;i<60;i++){g.strokeStyle='#ffffff77';g.lineWidth=3;const x=r()*W,y=400+r()*180;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+16,y-6,x+32,y);g.stroke()}
  g.fillStyle=pion(g,250,600,'#d9b48a','#a87a55');g.beginPath();g.moveTo(1150,600);g.lineTo(1190,470);g.lineTo(1175,380);g.lineTo(1215,280);g.lineTo(W,260);g.lineTo(W,640);g.fill();for(let i=0;i<5;i++)rr(g,1190+i*8,330+i*55,420,9,4,'#8d5f3e44');g.fillStyle='#93bf57';g.beginPath();g.moveTo(1195,290);g.quadraticCurveTo(1400,235,W,250);g.lineTo(W,285);g.quadraticCurveTo(1400,290,1195,305);g.fill();
  fale(g,590,9,90,'#ffffffcc',1);fale(g,602,9,90,'#ecd2a0',1);fale(g,622,8,140,'#f7e3b8',3);const q=los(5);for(let i=0;i<170;i++)kolo(g,q()*W,640+q()*250,3+q()*4,2+q()*2,i%2?'#dcc08a':'#fff3d6')}],
jezioro:[g=>{niebo(g,'#ffcf9e','#ffe6c4','#fff6e2');obloki(g,'#ffffff99',6);fale(g,370,36,230,'#c9cfa6',2)},g=>{
  poswiata(g,1080,270,330,'#fff0b0cc');kolo(g,1080,270,80,80,'#ffd45e');kolo(g,1080,270,66,66,'#ffe58c');las(g,430,'#7ea682',7,.7);
  g.fillStyle=pion(g,400,700,'#f3cfa4','#8fc4d4','#5fa3c4');g.fillRect(0,400,W,320);const r=los(4);g.lineCap='round';for(let i=0;i<70;i++){g.strokeStyle=i%3?'#ffffff55':'#fff2d088';g.lineWidth=4;const x=r()*W,y=410+r()*280,d=30+r()*70;g.beginPath();g.moveTo(x,y);g.lineTo(x+d,y);g.stroke()}
  for(const [x,y] of [[610,668],[700,690],[540,690],[200,560]]){kolo(g,x,y+4,46,16,'#4d8a44');kolo(g,x,y,44,14,'#79b45a')}
  for(let i=0;i<5;i++)rr(g,1190+i*66,610,16,110+i*8,5,'#7a4e2c');g.fillStyle='#c98f5c';g.beginPath();g.moveTo(1150,596);g.lineTo(1420,596);g.lineTo(1610,730);g.lineTo(1190,730);g.fill();for(let i=0;i<8;i++){g.strokeStyle='#8d5f3e';g.lineWidth=4;g.beginPath();g.moveTo(1152+i*5,600+i*18);g.lineTo(1426+i*26,600+i*18);g.stroke()}
  fale(g,715,16,190,'#7fae4c',5);trawa(g,725,H,'#6f9f45','#a9d163',240,6);kwiatki(g,760,890,20,7);
  for(const x of [30,64,100,1010,1050,1540,1575]){g.strokeStyle='#5f8f45';g.lineWidth=8;g.beginPath();g.moveTo(x,760);g.quadraticCurveTo(x+6,640,x+16,560);g.stroke();rr(g,x+9,520,17,58,8,'#7a4e2c')}}],
magia:[null,g=>{
  g.fillStyle=pion(g,0,H,'#2b1f4a','#4a2f6b','#35264f');g.fillRect(0,0,W,H);const r=los(7);for(let i=0;i<70;i++)kolo(g,r()*W,r()*640,30+r()*70,22+r()*40,i%2?'#ffffff08':'#00000014');
  g.fillStyle='#1f1636';g.beginPath();g.moveTo(0,0);for(let i=0;i<=20;i++)g.lineTo(i*80,i%2?40+(i*37%60):110+(i*53%130));g.lineTo(W,0);g.fill();
  g.fillStyle='#1f1636';kolo(g,1240,290,170,160,'#1f1636');g.save();g.beginPath();g.ellipse(1240,290,146,138,0,0,7);g.clip();g.fillStyle=pion(g,150,430,'#0f1b4a','#3f4f9e');g.fillRect(1090,150,300,290);for(let i=0;i<40;i++)kolo(g,1090+r()*300,150+r()*280,2,2,'#fff');g.restore();
  for(const [x,y,k,s] of [[90,640,'#9fe3ff',1.2],[1560,650,'#d9a6ff',1.1],[1480,640,'#9fe3ff',.7],[200,640,'#d9a6ff',.6]]){poswiata(g,x,y-60*s,150*s,k+'66');for(const d of [-28,0,28]){g.fillStyle=d?k+'aa':k;g.beginPath();g.moveTo(x+d*s-16*s,y);g.lineTo(x+d*s-20*s,y-(80-Math.abs(d))*s);g.lineTo(x+d*s,y-(130-Math.abs(d)*1.4)*s);g.lineTo(x+d*s+20*s,y-(80-Math.abs(d))*s);g.lineTo(x+d*s+16*s,y);g.fill()}}
  g.fillStyle=pion(g,640,H,'#5b4478','#3a2a55');g.fillRect(0,640,W,H-640);for(let i=0;i<40;i++)kolo(g,r()*W,660+r()*230,20+r()*40,6+r()*8,'#00000022');
  rr(g,510,380,190,14,5,'#a8713f');kolo(g,600,372,52,20,'#f6c64e');for(let i=0;i<12;i++)kolo(g,560+i*7.4,360-Math.sin(i/11*3.14)*22,10,6,i%2?'#ffe07a':'#e0a52e');poswiata(g,600,350,110,'#ffe07a88');
  poswiata(g,800,560,330,'#ffb86a66');rr(g,610,590,500,30,12,'#8d5f3e');rr(g,610,584,500,20,10,'#b97f4c');for(const x of [650,1040])rr(g,x,615,26,110,6,'#7a4e2c');
  kolo(g,800,826,130,20,'#00000044');kolo(g,800,760,105,72,'#2a2a38');rr(g,690,690,220,26,13,'#3d3d50');kolo(g,800,702,96,15,'#7ddc8a');for(const [a,b,c] of [[770,692,14],[820,684,18],[850,698,10]])kolo(g,a,b,c,c,'#a9f0b0')}]
};
/* obrazy trzymane w pamięci: ostatnie miejsca i pojedyncze rzeczy */
const tla=new Map(),rzeczyC=new Map();
function tlo(id,k){
  const kl=id+(k||'');let c=tla.get(kl);if(c)return c;
  const q=Math.min(1.5,Math.max(1,window.devicePixelRatio||1));c=TLA[id].map(f=>{if(!f)return null;const [p,g]=plotno(W,H,q);f(g,k);return p});
  tla.set(kl,c);if(tla.size>3)tla.delete(tla.keys().next().value);return c;
}
const sprajt=r=>r.e.startsWith('s:')?r.e.slice(2):window.SWIAT_SQ.slowa[r.es]&&r.e[0]!=='m'&&r.e!=='-'?window.SWIAT_SQ.slowa[r.es]:null;
function obrazRzeczy(r){
  const s=sprajt(r),kl=r.e+r.r+(s||'');let c=rzeczyC.get(kl);if(c)return c;
  const q=Math.min(2,r.r>280?1.2:2),b=r.r*2.2,[p,g]=plotno(b,b,q);g.translate(b/2,b*.92);
  if(r.e.startsWith('m:')){g.scale(r.r,r.r);if(!api.gotowe())return null;mebel(g,r.e.slice(2))}
  else if(s){if(!api.gotowe())return null;sqW(g,s,r.r)}
  else{g.font=`${r.r*.88}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;g.textAlign='center';g.textBaseline='alphabetic';g.fillText(r.e,0,-r.r*.1)}
  rzeczyC.set(kl,p);if(rzeczyC.size>90)rzeczyC.delete(rzeczyC.keys().next().value);return p;
}
const jest=r=>!!r.pl||ranga(r.es)>0;
const rzeczy=id=>SCENY[id].rzeczy.filter(jest);
const zna=r=>r.pl?api.znane().includes(r.es):umie(r.es);
/* pole, które rzecz zajmuje: środek i połowa boku */
const pole=r=>{const m=r.e.startsWith('m:');return m?[r.x,r.y-r.r*.7,r.r*.5]:r.e==='-'?[r.x,r.y-r.r*.5,r.r*.5]:[r.x,r.y-r.r*.45,r.r*.5]};
const WISI=/🐿|🐦|🦜|🦇|🦋|🐝|🕊|🛫|🪂|🦅|☁|👻|🎈|🕷/u,PLYWA=/⛵|🚣|🦢|🦆|🐠/u;
/* x, y: lewy górny róg kadru w punktach sceny; s: ile pikseli ma punkt */
function maluj(g,id,x,y,s,w,h,k,t=0){
  const [dal,blis]=tlo(id,k);g.save();g.beginPath();g.rect(0,0,w,h);g.clip();g.scale(s,s);g.imageSmoothingQuality='high';
  if(dal)g.drawImage(dal,-x*.6,-y,W,H);g.drawImage(blis,-x,-y,W,H);
  const r=SCENY[id].rzeczy.filter(q=>jest(q)||q.e[0]==='m');r.forEach((q,i)=>{
    if(q.e==='-'||q.x+q.r*1.1<x||q.x-q.r*1.1>x+w/s)return;const c=obrazRzeczy(q);if(!c)return;
    const b=q.r*2.2,lot=WISI.test(q.e),wod=PLYWA.test(q.e),dy=t&&(lot||wod)?Math.sin(t/(lot?520:900)+i*2)*q.r*.035:0;
    if(!lot&&!wod&&q.e[0]!=='m'&&q.y>590&&q.r>40){g.fillStyle='#2a200f30';g.beginPath();g.ellipse(q.x-x,q.y-y-q.r*.02,q.r*.4,q.r*.075,0,0,7);g.fill()}
    g.drawImage(c,q.x-x-b/2,q.y-y-b*.92+dy,b,b);
  });
  g.restore();
}

/* polaroid od strony oka: okienko wizjera jest dziurą, przez którą widać kadr (120 × 90 w miejscu 140, 60) */
const KORPUS=`<svg viewBox="0 0 400 340" aria-hidden="true"><path fill="#f4ead6" fill-rule="evenodd" d="M60 40h280q26 0 28 26l10 228q0 34-34 34H56q-34 0-34-34L32 66q2-26 28-26ZM118 44v116a28 28 0 0 0 28 28h108a28 28 0 0 0 28-28V44Z"/><path fill="#d9cbb0" d="M23 270h354l1 24q0 34-34 34H56q-34 0-34-34Z"/><g><path fill="#e5483d" d="M28 212h344l.6 11H27.4Z"/><path fill="#f6a94f" d="M27.4 223h345.2l.6 11H26.8Z"/><path fill="#f6d64e" d="M26.8 234h346.4l.5 11H26.3Z"/><path fill="#5fb878" d="M26.3 245h347.4l.5 11H25.8Z"/><path fill="#4f8fd8" d="M25.8 256h348.4l.5 11H25.3Z"/></g><rect class="szybka" x="140" y="60" width="120" height="90" rx="8" fill="#1b2438"/><circle cx="338" cy="92" r="17" fill="#e5483d" stroke="#b5302a" stroke-width="4"/><rect x="46" y="76" width="42" height="28" rx="6" fill="#3a3342"/><path fill="#2a2430" fill-rule="evenodd" d="M130 24h140q20 0 20 20v116q0 22-22 22H132q-22 0-22-22V44q0-20 20-20ZM148 60q-8 0-8 8v74q0 8 8 8h104q8 0 8-8V68q0-8-8-8Z"/><rect x="138" y="58" width="124" height="94" rx="9" fill="none" stroke="#0e0b12" stroke-width="4"/><rect x="60" y="292" width="280" height="12" rx="6" fill="#2a2430"/></svg>`;
const korpus=()=>{const d=el('div','scKorpus');d.innerHTML=KORPUS;return d};
/* ---------- widok na żywo ---------- */
let V=null; // {id,k,x,y,zoom,aparat,root,...}
const ogranicz=()=>{const w=V.w/V.s,h=V.h/V.s;V.x=Math.max(0,Math.min(W-w,V.x));V.y=Math.max(0,Math.min(H-h,V.y))};
function skala(z){if(!V.w){V.zoom=z;return}const mx=V.x+V.w/V.s/2,my=V.y+V.h/V.s/2;V.zoom=Math.max(1,Math.min(2.6,z));V.s=Math.max(V.h/H,V.w/W)*V.zoom;V.x=mx-V.w/V.s/2;V.y=my-V.h/V.s/2;ogranicz()}
/* na wąskim ekranie widać część miejsca: zaczynamy tam, gdzie jest najwięcej rzeczy, możliwie blisko środka */
function start(id,w){if(id==='drzewo')return Math.min(W-w,350);let x=(W-w)/2,naj=-1;for(let i=0;i<=20;i++){const a=(W-w)*i/20,n=rzeczy(id).filter(r=>r.x-r.r*.4>a&&r.x+r.r*.4<a+w).length-Math.abs(i-10)*.05;if(n>naj){naj=n;x=a}}return x}
function mierz(){
  const r=V.widok.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);if(!r.width||V.w===r.width&&V.h===r.height&&V.d===d)return;
  const pierwszy=!V.w;V.w=r.width;V.h=r.height;V.d=d;V.c.width=r.width*d;V.c.height=r.height*d;if(!pierwszy)return skala(V.zoom);
  V.s=Math.max(V.h/H,V.w/W)*V.zoom;if(V.x===null){V.x=start(V.id,V.w/V.s);V.y=(H-V.h/V.s)/2}ogranicz();
}
/* kadr aparatu w pikselach widoku: zawsze 4 : 3 */
const kadr=()=>{const w=Math.min(V.w*.9,(V.h-134)*4/3,760),h=w*.75;return[(V.w-w)/2,64+Math.max(0,V.h-134-h)/2,w,h]};
function klatka(v,t){
  if(V!==v)return v.obs.disconnect();if(!v.root.isConnected){v.obs.disconnect();V=null;return}
  requestAnimationFrame(t=>klatka(v,t));if(t-(V.ost||0)<30)return;V.ost=t;mierz();if(!V.w)return;
  if(V.cel){V.x+=(V.cel[0]-V.x)*.18;V.y+=(V.cel[1]-V.y)*.18;ogranicz();if(Math.hypot(V.cel[0]-V.x,V.cel[1]-V.y)<2)V.cel=null}
  if(V.kier){V.x+=V.kier*13;ogranicz()}
  const ruch=!lagodnie.matches,kx=V.x,ky=V.y;const g=V.c.getContext('2d');g.setTransform(V.d,0,0,V.d,0,0);maluj(g,V.id,kx,ky,V.s,V.w,V.h,V.k,ruch?t:0);
  ustawPola(V.pola,kx,ky,V.s,V.w,V.h);
  V.lewo.hidden=V.x<8;V.prawo.hidden=V.x>W-V.w/V.s-8;
  if(V.aparat){const [a,b,w,h]=kadr(),q=V.ramka.style;q.left=a+'px';q.top=b+'px';q.width=w+'px';q.height=h+'px';const sk=w/120,kq=V.korpus.style;kq.width=400*sk+'px';kq.height=340*sk+'px';kq.left=a-140*sk+'px';kq.top=b-60*sk+'px';const n=wKadrze(kadrSceny()).length;V.licz.textContent=n?`W kadrze: ${n}`:'Pusty kadr'}
}
/* przyciski leżą dokładnie na rzeczach, więc działają też klawiatura i czytnik ekranu */
function polaRzeczy(id,klik){
  const p=el('div','scPola');for(const r of rzeczy(id)){const b=el('button','scRzecz');b.type='button';b.rz=r;b.onclick=()=>klik(r,b);p.append(b)}opiszPola(p);return p;
}
function opiszPola(p){for(const b of p.children){const r=b.rz,z=zna(r);b.className='scRzecz'+(z?' znana':r.pl?' drobna':' nowa r'+ranga(r.es));b.setAttribute('aria-label',z?`${r.es}, ${r.pl||api.polski(r.es)}`:'Nieznana rzecz: zbadaj')}}
function ustawPola(p,x,y,s,w,h){for(const b of p.children){const [a,c,r]=pole(b.rz),q=Math.max(44,r*2*s),X=(a-x)*s,Y=(c-y)*s,wid=X>-q*.3&&X<w+q*.3&&Y>-q*.3&&Y<h+q*.3;if(b.hidden===wid)b.hidden=!wid;if(wid){b.style.width=b.style.height=q.toFixed(1)+'px';b.style.transform=`translate(${(X-q/2).toFixed(1)}px,${(Y-q/2).toFixed(1)}px)`}}}
const postep=id=>{const r=rzeczy(id);return[r.filter(zna).length,r.length]};
/* pasek pod widokiem: co to jest; pierwszy raz dodaje rzecz do poznanych */
const licznik=id=>{const [a,b]=postep(id);return`Poznane: ${a} z ${b}`};
function opis(info,r){
  const nowe=api.poznaj(r);info.replaceChildren();const s=el('b','',r.es);s.lang='es';const t=el('div');t.append(s,el('span','',r.pl||api.polski(r.es)));if(r.zd){const z=el('em','',r.zd);z.lang='es';t.append(z)}
  info.append(t,api.glosnik(r.es));if(nowe)info.append(el('small','','+2 pkt'));
}
function zbadaj(r,b,info,gdzie,powrot){
  for(const x of b.parentNode.children)x.classList.toggle('wybrana',x===b);
  if(r.pl||umie(r.es)){opis(info,r);opiszPola(b.parentNode);if(gdzie)V.ile.textContent=licznik(V.id);b.classList.add('wybrana');return}
  if(gdzie){V.cel=[r.x-V.w/V.s/2,V.y]}
  info.replaceChildren(el('p','','¿Qué es? Sprawdzasz, co to jest…'));setTimeout(()=>{if(b.isConnected)api.nowe(r.es,powrot)},420);
}
function otworz(id,o={}){
  const root=el('div','scena'),widok=el('div','scWidok'),c=el('canvas'),info=el('div','scInfo'),S=SCENY[id];info.setAttribute('role','status');c.setAttribute('aria-hidden','true');
  const znow=()=>otworz(V0.id,Object.assign({},o,{x:V0.x,y:V0.y,zoom:V0.zoom,aparat:V0.aparat}));
  const V0=V={id,k:o.k,x:o.x??null,y:o.y??0,zoom:o.zoom||1,aparat:!!o.aparat,root,widok,c,w:0,h:0,s:1,o};
  const pola=V.pola=polaRzeczy(id,(r,b)=>zbadaj(r,b,info,true,znow));
  const gora=el('div','scGora'),ty=el('div','scTytul');ty.append(el('h2','',S.pl),V.ile=el('small','',licznik(id)));gora.append(ty);
  const but=(t,kl,f,et)=>{const b=el('button',kl,t);b.type='button';b.onclick=f;if(et)b.setAttribute('aria-label',et);return b};
  gora.append(but('✕','scX',()=>V0.aparat?ustawAparat(false):api.zamknij(),'Zamknij'));
  V.lewo=but('‹','scStrzalka lewo',()=>{V0.cel=[V0.x-V0.w/V0.s*.6,V0.y]},'Popatrz w lewo');V.prawo=but('›','scStrzalka prawo',()=>{V0.cel=[V0.x+V0.w/V0.s*.6,V0.y]},'Popatrz w prawo');
  V.ramka=el('div','scRamka');V.licz=el('span','scLicz');V.ramka.append(el('i'),el('i'),el('i'),el('i'),V.licz);V.korpus=korpus();
  const dol=el('div','scDol'),zwykly=el('div','scPrzyciski'),foto=el('div','scPrzyciski foto');
  if(o.pokoje){const p=el('div','scPokoje');for(const x of o.pokoje)p.append(Object.assign(but(SCENY[x].pl.split(' ')[0],'',()=>otworz(x,Object.assign({},o,{x:null,zoom:1,aparat:V0.aparat}))),{ariaPressed:String(x===id)}));gora.append(p)}
  zwykly.append(but('📷 Aparat','glowny',()=>ustawAparat(true)),but(`🖼️ Zdjęcia (${api.zdjecia().length})`,'drugi',()=>album(znow)));
  foto.append(but('−','scZoom',()=>skala(V0.zoom/1.25),'Oddal'),but('','scMigawka',()=>pstryk(znow),'Zrób zdjęcie'),but('+','scZoom',()=>skala(V0.zoom*1.25),'Przybliż'));
  dol.append(info,zwykly,foto);const podpowiedz=t=>{const p=el('p','',t);info.replaceChildren(p);setTimeout(()=>p.remove(),5000)};
  function ustawAparat(wl){
    const bylo=root.classList.contains('aparat');V0.aparat=wl;root.classList.toggle('aparat',wl);
    // polaroid unosi się z dołu do oka, aż wizjer wypełni kadr
    if(wl&&!bylo&&!lagodnie.matches){V0.korpus.firstChild.animate([{transform:'translateY(38%) scale(.16) rotate(-9deg)'},{transform:'translateY(9%) scale(.2) rotate(-3deg)',offset:.4},{transform:'none'}],{duration:820,easing:'cubic-bezier(.5,0,.2,1)'});V0.ramka.animate([{opacity:0},{opacity:0,offset:.8},{opacity:1}],{duration:950})}
    if(!wl)skala(1);podpowiedz(wl?'Patrzysz przez wizjer. Celuj, przesuwając obraz, przybliż i zrób zdjęcie.':'Przeciągnij, żeby się rozejrzeć. Dotknij rzeczy, żeby ją zbadać.')}
  widok.append(c,pola,V.korpus,V.ramka,V.lewo,V.prawo);root.append(widok,gora,dol);
  // rozglądanie: przeciąganie po całym obrazie, także zaczęte na rzeczy
  let d=null,ciag=false;const palce=new Map();
  widok.addEventListener('pointerdown',e=>{palce.set(e.pointerId,[e.clientX,e.clientY]);if(palce.size===1){d=[e.clientX,e.clientY,V0.x,V0.y];ciag=false;V0.cel=null}else if(V0.aparat){const [a,b]=[...palce.values()];d=null;V0.szczyp=[Math.hypot(a[0]-b[0],a[1]-b[1]),V0.zoom];ciag=true}});
  widok.addEventListener('pointermove',e=>{if(!palce.has(e.pointerId))return;palce.set(e.pointerId,[e.clientX,e.clientY]);
    if(palce.size===2&&V0.szczyp){const [a,b]=[...palce.values()];skala(V0.szczyp[1]*Math.hypot(a[0]-b[0],a[1]-b[1])/V0.szczyp[0]);return}
    if(!d)return;const a=e.clientX-d[0],b=e.clientY-d[1];if(!ciag&&Math.hypot(a,b)>7){ciag=true;widok.setPointerCapture(e.pointerId)}if(ciag){V0.x=d[2]-a/V0.s;V0.y=d[3]-b/V0.s;ogranicz()}});
  const pusc=e=>{palce.delete(e.pointerId);V0.szczyp=null;if(!palce.size)d=null};widok.addEventListener('pointerup',pusc);widok.addEventListener('pointercancel',pusc);
  widok.addEventListener('click',e=>{if(ciag){e.stopPropagation();e.preventDefault();ciag=false}},true);
  widok.addEventListener('wheel',e=>{e.preventDefault();if(V0.aparat)skala(V0.zoom*(e.deltaY<0?1.12:1/1.12));else{V0.x+=(e.deltaX||e.deltaY)/V0.s;ogranicz()}},{passive:false});
  V.obs=new ResizeObserver(mierz);V.obs.observe(widok);api.okno(root,'scena');ustawAparat(V.aparat);if(o.zoom>1)V.zoom=o.zoom;requestAnimationFrame(t=>klatka(V0,t));
}
/* ---------- zdjęcia ---------- */
const kadrSceny=()=>{const [a,b,w,h]=kadr();return[V.x+a/V.s,V.y+b/V.s,w/V.s,h/V.s]};
const zawiera=([x,y,w,h],r)=>{const [a,b]=pole(r);return a>x&&a<x+w&&b>y&&b<y+h};
const wKadrze=(q,id=V.id)=>rzeczy(id).filter(r=>zawiera(q,r));
function pstryk(znow){
  const q=kadrSceny().map(n=>Math.round(n)),z={sc:V.id,q,t:Date.now()};if(V.k)z.k=V.k;const co=wKadrze(q).map(r=>r.es);api.zrobione(z,co);zdjecie(z,znow,true);
}
const wKadrzeZ=z=>rzeczy(z.sc).filter(r=>zawiera(z.q,r));
function obrazZdjecia(z,szer){const c=el('canvas');const d=Math.min(2,window.devicePixelRatio||1);c.width=szer*d;c.height=szer*d*z.q[3]/z.q[2];const rys=()=>{const g=c.getContext('2d');maluj(g,z.sc,z.q[0],z.q[1],c.width/z.q[2],c.width,c.height,z.k)};rys();if(!api.gotowe())api.poWczytaniu(rys);c.setAttribute('aria-hidden','true');return c}
function zdjecie(z,wroc,nowe){
  const root=el('div','scZdjecie'),p=el('div','scPolaroid'+(nowe?' wywolywane':'')),info=el('div','scInfo'),r=wKadrzeZ(z),k=()=>r.filter(zna).length;info.setAttribute('role','status');
  const kart=el('div','scObraz'),znow=()=>zdjecie(z,wroc);
  const pola=polaRzeczy(z.sc,(q,b)=>{zbadaj(q,b,info,false,znow);pod.textContent=podpis()});for(const b of [...pola.children])if(!r.includes(b.rz))b.remove();
  const podpis=()=>`${SCENY[z.sc].pl} · ${r.length?`poznane ${k()} z ${r.length}`:'pusty kadr'}`,pod=el('p','scPodpis',podpis());
  kart.append(obrazZdjecia(z,760),pola);p.append(kart,pod);info.append(el('p','',r.length?'Dotknij rzeczy na zdjęciu, żeby ją poznać.':'Na tym zdjęciu nic nie ma. Spróbuj inny kadr.'));
  const g=el('div','scPrzyciski'),a=el('button','glowny',nowe?'📷 Następne zdjęcie':'Wracam'),b=el('button','drugi','Usuń zdjęcie');a.type=b.type='button';a.onclick=wroc;b.onclick=()=>{api.usun(z);wroc()};g.append(a,b);
  root.append(p,info,g);api.okno(root,'scena');
  /* tło: rozmyte miejsce za aparatem; polaroid opuszcza się od oka i wysuwa zdjęcie, które potem się wywołuje */
  const tl=obrazZdjecia(z,320);tl.className='scTlo';root.prepend(tl);
  if(nowe&&!lagodnie.matches){
    const k=korpus();k.classList.add('opuszczany');root.append(k);const R=root.getBoundingClientRect(),f=p.getBoundingClientRect(),w=Math.min(330,R.width*.8),h=w*.85,x=(R.width-w)/2,y=R.height-h*.92,czas=3000;
    Object.assign(k.style,{width:w+'px',height:h+'px',left:x+'px',top:y+'px'});const s0=Math.min(6,R.width*.9/(w*.3)),q=w*.56/f.width,px=R.width/2-(f.left-R.left+f.width/2),srodek=f.top-R.top+f.height/2,tr=(cy,s,o=0)=>`translate(${px}px,${cy-srodek}px) scale(${s}) rotate(${o}deg)`,ph=f.height*q;
    k.firstChild.animate([{transform:`translateY(${R.height*.4-(y+h*.31)}px) scale(${s0})`,transformOrigin:'50% 31%'},{transform:'none',transformOrigin:'50% 31%',offset:.27,easing:'linear'},{transform:'translateY(4px)',offset:.33},{transform:'translateY(-2px)',offset:.4},{transform:'translateY(2px)',offset:.48},{transform:'none',offset:.62,easing:'ease-in'},{transform:'translateY(130%) rotate(5deg)',offset:.86},{transform:'translateY(130%)'}],{duration:czas,easing:'cubic-bezier(.4,0,.2,1)'}).onfinish=()=>k.remove();
    p.animate([{transform:tr(y+h*.14+ph/2,q),opacity:0},{transform:tr(y+h*.14+ph/2,q),opacity:0,offset:.26},{transform:tr(y+h*.14+ph/2,q),opacity:1,offset:.29,easing:'linear'},{transform:tr(y+h*.14-ph/2,q),opacity:1,offset:.6,easing:'cubic-bezier(.3,0,.2,1)'},{transform:tr(srodek,1.03,-2),offset:.88},{transform:'none'}],{duration:czas});
    for(const e of [info,g])e.animate([{opacity:0},{opacity:0,offset:.85},{opacity:1}],{duration:czas});setTimeout(()=>root.isConnected&&api.wysuwa(),czas*.29);
  }
  const uloz=()=>{if(!root.isConnected)return obs.disconnect();const w=kart.clientWidth;if(w)ustawPola(pola,z.q[0],z.q[1],w/z.q[2],w,w*z.q[3]/z.q[2])};const obs=new ResizeObserver(uloz);obs.observe(kart);uloz();
}
function album(wroc){
  const root=el('div','scAlbum'),l=el('div','scLista'),zdj=api.zdjecia(),znow=()=>album(wroc),x=el('button','glowny','Wracam');x.type='button';x.onclick=wroc;
  for(const z of [...zdj].reverse()){const r=wKadrzeZ(z),b=el('button','scPolaroid');b.type='button';b.append(obrazZdjecia(z,260),el('span','',SCENY[z.sc].pl),el('small','',`poznane ${r.filter(zna).length} z ${r.length}`));b.onclick=()=>zdjecie(z,znow);l.append(b)}
  root.append(el('h2','','Twoje zdjęcia'),zdj.length?l:el('p','','Nie masz jeszcze zdjęć. Podejdź do drzewa, straganu albo plaży, wybierz „Przyjrzyj się” i włącz aparat.'),x);api.okno(root,'scena');
}
addEventListener('keydown',e=>{
  if(!V||!V.root.isConnected||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();V.cel=null;V.kier=e.key==='ArrowLeft'?-1:1}
  else if(e.key===' '&&V.aparat&&!e.repeat&&!e.target.closest('button')){e.preventDefault();V.root.querySelector('.scMigawka').click()}
  else if(e.key==='Escape'){e.preventDefault();V.root.querySelector('.scX').click()}
});
addEventListener('keyup',e=>{if(V&&/^Arrow(Left|Right)$/.test(e.key))V.kier=0});
return {otworz,album,postep,nowe:id=>rzeczy(id).some(r=>!r.pl&&!umie(r.es)),maluj,rzeczy,pole};
};
