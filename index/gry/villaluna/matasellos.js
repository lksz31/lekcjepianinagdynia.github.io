/* Quest 4: list, który zawsze wraca. Koperta ze stemplami, trzynaście księżyców z tyłu, kartka czytana pod światło, ślad klamry i popiół.
   Pismo odeszło, więc z każdego stempla została tylko obrączka i rysunek w środku. Kolejność widać po tym, który stempel leży na którym:
   późniejszy przerywa kreski wcześniejszego.
   Kartkę pod światło rysuje swiatlo(): płomień wędruje wzdłuż wiersza, a rowki po piórze widać tylko tuż przy nim. */
import * as X from './silnik.js';
const {THREE,daj,klocek,walec}=X,{PI,sin,cos,min,max,abs}=Math,REKA='Caveat,"Segoe Print","Bradley Hand",cursive',W=880,H=560;
const plotno=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const luk=(g,p)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))};
/* papier: ciepłe plamy, włókna i lekko przybrudzone brzegi */
function papier(g,w,h,s,kol='#eee3c8'){const r=X.rng(s);g.fillStyle=kol;g.fillRect(0,0,w,h);for(let i=0;i<420;i++){g.fillStyle=`rgba(${r()<.5?'150,118,70':'255,250,232'},${.02+r()*.045})`;g.beginPath();g.ellipse(r()*w,r()*h,8+r()*70,4+r()*26,r()*3,0,7);g.fill()}
  g.strokeStyle='rgba(120,92,54,.13)';for(let i=0;i<150;i++){const x=r()*w,y=r()*h,a=r()*3;g.lineWidth=.6+r();g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+cos(a)*9,y+sin(a)*9+3,x+cos(a)*18,y+sin(a)*18);g.stroke()}
  const q=g.createRadialGradient(w/2,h/2,min(w,h)*.42,w/2,h/2,max(w,h)*.62);q.addColorStop(0,'rgba(120,84,40,0)');q.addColorStop(1,'rgba(120,84,40,.26)');g.fillStyle=q;g.fillRect(0,0,w,h)}

/* ---------- rysunki w stemplach: układ −1…1 ---------- */
const kola=(g,l)=>{for(const [x,y,r] of l){g.beginPath();g.arc(x,y,r,0,7);g.stroke()}};
const RYS={
  /* księżyc nad falami, jak na szyldach */luna(g){g.save();g.translate(.02,-.20);g.scale(.84,.84);g.rotate(-.35);g.beginPath();g.arc(-.04,0,.66,.62,2*PI-.62);g.arc(.24,0,.49,2*PI-.95,.95,true);g.closePath();g.fill();g.restore();g.lineWidth=.075;g.lineCap='round';for(const [y,a] of [[.46,.60],[.66,.40]]){g.beginPath();g.moveTo(-a,y);for(let x=-a;x<a-.05;x+=a*.5)g.quadraticCurveTo(x+a*.125,y-.11,x+a*.25,y),g.quadraticCurveTo(x+a*.375,y+.11,x+a*.5,y);g.stroke()}},
  ancla(g){g.lineWidth=.13;g.lineCap='round';g.beginPath();g.arc(0,-.56,.15,0,7);g.stroke();luk(g,[[0,-.40],[0,.62]]);g.stroke();luk(g,[[-.30,-.20],[.30,-.20]]);g.stroke();g.beginPath();g.arc(0,.06,.56,.30,PI-.30);g.stroke();for(const q of [-1,1]){luk(g,[[q*.68,.02],[q*.42,.20],[q*.66,.40]]);g.closePath();g.fill()}},
  tren(g){g.lineWidth=.07;g.lineCap='round';g.fillRect(-.62,-.12,.78,.34);g.fillRect(.10,-.48,.42,.70);g.fillRect(-.50,-.42,.15,.32);g.fillRect(-.10,-.26,.14,.16);g.save();g.globalCompositeOperation='destination-out';g.fillRect(.20,-.36,.22,.22);g.restore();kola(g,[[-.40,.38,.15],[-.04,.38,.15],[.34,.34,.20]]);luk(g,[[-.74,.60],[.72,.60]]);g.stroke();luk(g,[[-.62,.10],[-.78,.30],[-.60,.24]]);g.closePath();g.fill();for(const [x,y,r] of [[-.36,-.62,.11],[-.12,-.72,.14],[.20,-.76,.10]]){g.beginPath();g.arc(x,y,r,0,7);g.stroke()}},
  palmera(g){g.lineCap='round';g.lineWidth=.13;g.beginPath();g.moveTo(.10,.62);g.quadraticCurveTo(.16,.10,-.06,-.22);g.stroke();for(const [a,b,c,d] of [[-.40,-.62,-.72,-.18],[-.52,-.34,-.62,.16],[.30,-.70,.66,-.26],[.44,-.36,.58,.10],[.02,-.66,.10,-.74]]){g.beginPath();g.moveTo(-.06,-.22);g.quadraticCurveTo(a,b,c,d);g.quadraticCurveTo(a*.66,b*.52,-.06,-.22);g.closePath();g.fill()}g.lineWidth=.07;g.beginPath();g.moveTo(-.56,.62);g.quadraticCurveTo(-.2,.52,.1,.62);g.quadraticCurveTo(.4,.70,.62,.60);g.stroke();for(const x of [-.12,.04]){g.beginPath();g.arc(x,-.12,.075,0,7);g.fill()}},
  /* dłoń ze wskazującym palcem: tak poczta oznaczała listy, które mają wrócić */
  mano(g){g.lineWidth=.075;g.lineJoin=g.lineCap='round';luk(g,[[.74,-.30],[.40,-.32],[.10,-.34],[-.14,-.24],[-.72,-.22],[-.80,-.13],[-.72,-.04],[-.18,-.02],[-.18,.14],[-.12,.28],[-.02,.40],[.24,.42],[.42,.34],[.74,.34]]);g.closePath();g.stroke();for(const [a,b] of [[-.16,.13],[-.08,.27]]){luk(g,[[a,b],[.16,b-.02]]);g.stroke()}luk(g,[[.0,-.32],[-.06,-.46],[.10,-.50],[.26,-.32]]);g.stroke();g.fillRect(.62,-.42,.14,.86)}
};
const KOL={luna:'#5b3570',ancla:'#8f2f22',tren:'#2c2a2e',palmera:'#3d6b37',mano:'#b04a34'};
/* odcisk stempla: farba nie wszędzie dochodzi, a litery w obrączce się rozpłynęły */
function stempel(n,R,s,sila=1){const c=plotno(R*2.3|0,R*2.3|0),g=c.getContext('2d'),r=X.rng(s),m=c.width/2;g.translate(m,m);g.strokeStyle=g.fillStyle=KOL[n];g.lineWidth=R*.055;g.beginPath();g.arc(0,0,R*.98,0,7);g.stroke();g.lineWidth=R*.030;g.beginPath();g.arc(0,0,R*.70,0,7);g.stroke();
  /* po literach zostały smugi */g.save();g.globalAlpha=.20;for(let i=0;i<26;i++){const a=r()*6.28;g.save();g.rotate(a);g.beginPath();g.ellipse(R*.84,0,R*(.02+r()*.05),R*(.03+r()*.10),0,0,7);g.fill();g.restore()}g.restore();
  g.save();g.scale(R*.62,R*.62);RYS[n](g);g.restore();g.globalCompositeOperation='destination-out';for(let i=0;i<R*3.4;i++){const a=r()*6.28,d=Math.sqrt(r())*R*1.05;g.globalAlpha=.25+r()*.75;g.beginPath();g.arc(cos(a)*d,sin(a)*d,.5+r()*R*.017,0,7);g.fill()}
  const a=r()*6.28,q=g.createLinearGradient(cos(a)*R,sin(a)*R,-cos(a)*R,-sin(a)*R);q.addColorStop(0,`rgba(0,0,0,${.05+(1-sila)*.5})`);q.addColorStop(1,`rgba(0,0,0,${.02+(1-sila)*.7})`);g.globalAlpha=1;g.fillStyle=q;g.fillRect(-m,-m,m*2,m*2);return c}
/* gdzie leżą stemple na kopercie: [x, y, promień, obrót], w kolejności podróży */
export const SELLOS=['luna','ancla','tren','palmera','mano'];
const GDZIE={luna:[652,184,96,-.22],ancla:[700,322,92,.18],tren:[570,398,98,-.12],palmera:[436,326,94,.16],mano:[300,396,96,-.10]};
function koperta(g,bez){papier(g,W,H,5);if(bez)return;
  /* znaczek: łódka na wodzie, ząbkowane brzegi */const x0=684,y0=44,a=132,b=160;g.save();g.translate(x0+a/2,y0+b/2);g.rotate(.03);g.fillStyle='#f7efdb';g.shadowColor='rgba(60,40,20,.35)';g.shadowBlur=6;g.fillRect(-a/2,-b/2,a,b);g.shadowBlur=0;g.fillStyle='#d9a877';g.fillRect(-a/2+12,-b/2+12,a-24,b-24);g.fillStyle='#7f9a86';g.fillRect(-a/2+12,18,a-24,b/2-30);g.fillStyle='#6a3b2a';luk(g,[[-34,14],[34,14],[22,32],[-22,32]]);g.closePath();g.fill();g.fillStyle='#f7efdb';luk(g,[[-3,10],[-3,-44],[-32,6]]);g.closePath();g.fill();luk(g,[[4,10],[4,-34],[26,6]]);g.closePath();g.fill();g.fillStyle='#e6d8ba';for(let i=0;i<9;i++)for(const q of [-1,1]){g.beginPath();g.arc(-a/2+i*a/8,q*b/2,5,0,7);g.fill()}for(let i=0;i<11;i++)for(const q of [-1,1]){g.beginPath();g.arc(q*a/2,-b/2+i*b/10,5,0,7);g.fill()}g.restore()}
/* późniejszy stempel wyciska farbę wcześniejszego: tam, gdzie przechodzi jego kreska, dolna jest przerwana */
function warstwa(g,n,i){const [x,y,R,k]=GDZIE[n],s=stempel(n,R,31+i*7,.96),m=s.width/2,t=plotno(W,H),q=t.getContext('2d');q.translate(x,y);q.rotate(k);for(const [dx,dy] of [[-4,0],[4,0],[0,-4],[0,4],[3,3],[-3,-3],[3,-3],[-3,3]])q.drawImage(s,dx-m,dy-m);q.setTransform(1,0,0,1,0,0);return{t,rys:c=>{c.save();c.translate(x,y);c.rotate(k);c.drawImage(s,-m,-m);c.restore()}}}
let tusz=null;const stemple=()=>{if(tusz)return tusz;tusz=plotno(W,H);const g=tusz.getContext('2d');SELLOS.forEach((n,i)=>{const w=warstwa(g,n,i);g.globalCompositeOperation='destination-out';for(let j=0;j<3;j++)g.drawImage(w.t,0,0);g.globalCompositeOperation='source-over';w.rys(g)});return tusz};
/* tył: klapka i trzynaście małych księżyców, po jednym na każdy powrót */
function tyl(g){papier(g,W,H,12);const r=X.rng(8);g.strokeStyle='rgba(110,82,48,.55)';g.lineWidth=3;luk(g,[[0,0],[W*.44,H*.56],[W*.50,H*.60],[W*.56,H*.56],[W,0]]);g.stroke();g.strokeStyle='rgba(255,250,235,.7)';g.lineWidth=2;luk(g,[[0,5],[W*.44,H*.56+5],[W*.50,H*.60+5],[W*.56,H*.56+5],[W,5]]);g.stroke();g.strokeStyle='rgba(110,82,48,.30)';g.lineWidth=2;luk(g,[[0,H],[W*.45,H*.54]]);g.stroke();luk(g,[[W,H],[W*.55,H*.54]]);g.stroke();
  /* trzynaście: pięć, pięć i trzy */[[5,120,150],[5,104,300],[3,130,446]].forEach(([n,x,y],j)=>{for(let i=0;i<n;i++){const s=stempel('luna',54,100+j*9+i,.35+r()*.6),m=s.width/2;g.save();g.translate(x+i*158+(r()-.5)*26,y+(r()-.5)*30);g.rotate((r()-.5)*1.1);g.drawImage(s,-m,-m);g.restore()}})}

/* ---------- kartka pod światło ---------- */
/* wiersze listu: po dwie połowy; lewą widzi jedna osoba, prawą druga */
export const CARTA=[
 [['Si lees esto,','Jeśli to czytasz,',['lees','esto']],['ya has empezado a olvidar.','to już zaczynasz zapominać.',['empezado','olvidar']]],
 [['Prometiste tirar de la cuerda','Obietnica była taka: pociągniesz za linę',['prometiste','tirar','cuerda']],['a las dos de la noche.','o drugiej w nocy.',['dos','noche']]],
 [['Tenías la cuerda en la mano','Lina była już w Twojej ręce',['tenías','cuerda','mano']],['y te dio miedo el viento.','i wystraszył Cię wiatr.',['miedo','viento']]],
 [['Esta carta vuelve siempre','Ten list zawsze wraca,',['carta','vuelve','siempre']],['para que no la olvides.','żeby pamięć nie uciekła.',['olvides']]]];
const PX=58,PY=[128,230,332,434],DUZE=47;
/* jedna litera naraz: rowek z jasnym i ciemnym brzegiem; światło pada z boku */
const mierz=(()=>{const M={};return(g,i,j)=>{const jest=document.fonts?.check?.(`700 ${DUZE}px Caveat`)??true;return M[i+'.'+j+jest]??=(()=>{g.font=`700 ${DUZE}px ${REKA}`;const l=[];let x=j?W-PX-g.measureText(CARTA[i][1][0]).width:PX;for(const z of CARTA[i][j][0]){const w=g.measureText(z).width;l.push([z,x,w]);x+=w}return l})()}})();
const wiersz=(i,j)=>PY[i]+(j?48:0);
/* n – ile połówek już ktoś wypowiedział; widzi(k) – czy ta połówka leży po mojej stronie; t – czas */
function kartkaPodSwiatlo(g,n,widzi,t){const cel=min(7,n),i=cel>>1,l=n<8?mierz(g,i,cel&1):null,x0=l?l[0][1]:200,x1=l?l.at(-1)[1]+l.at(-1)[2]:680,f=.5-.5*cos(t*.62),fx=n<8?x0-30+(x1-x0+60)*f+sin(t*9)*2:W*.5+sin(t*.5)*160,fy=(n<8?wiersz(i,cel&1):300)-14+sin(t*7.3)*2,dr=1+.05*sin(t*11)+.04*sin(t*17.3);
  g.globalCompositeOperation='source-over';g.globalAlpha=1;if(!kartkaPodSwiatlo.p){kartkaPodSwiatlo.p=plotno(W,H);const q=kartkaPodSwiatlo.p.getContext('2d');papier(q,W,H,21,'#e2cb98');/* zgięcia */q.strokeStyle='rgba(110,76,36,.35)';q.lineWidth=2;for(const y of [H*.335,H*.665]){luk(q,[[0,y],[W,y+3]]);q.stroke()}klamra(q,150,H-50,.55,.55)}
  g.drawImage(kartkaPodSwiatlo.p,0,0);
  /* noc: papier gaśnie z dala od płomienia */const m=g.createRadialGradient(fx,fy,24,fx,fy,470*dr);m.addColorStop(0,'rgba(120,64,20,.02)');m.addColorStop(.22,'rgba(110,58,20,.16)');m.addColorStop(.48,'rgba(76,38,16,.50)');m.addColorStop(.75,'rgba(48,24,12,.74)');m.addColorStop(1,'rgba(32,16,10,.86)');g.fillStyle=m;g.fillRect(0,0,W,H);
  /* płomień prześwituje przez papier */const q=g.createRadialGradient(fx,fy+26,2,fx,fy+14,70*dr);q.addColorStop(0,'rgba(255,248,214,.95)');q.addColorStop(.35,'rgba(255,214,122,.55)');q.addColorStop(1,'rgba(255,190,90,0)');g.fillStyle=q;g.fillRect(0,0,W,H);
  g.textBaseline='alphabetic';g.textAlign='left';g.font=`700 ${DUZE}px ${REKA}`;
  for(let k=0;k<8;k++){const a=k>>1,b=k&1,y=wiersz(a,b);if(k<n){/* wypowiedziane: głos trzyma litery */g.globalAlpha=.94;g.fillStyle='#ffe9b8';for(const [z,x] of mierz(g,a,b))g.fillText(z,x+1.4,y+1.6);g.fillStyle='#4a2410';for(const [z,x] of mierz(g,a,b))g.fillText(z,x,y)}
   else if(k===n&&widzi(k)){for(const [z,x,w] of mierz(g,a,b)){const d=abs(x+w/2-fx),al=max(0,1-d/215);if(al<=0)continue;const s=x+w/2<fx?1:-1;g.globalAlpha=min(1,al*1.5)*.95;g.fillStyle='#fff3cf';g.fillText(z,x+s*2,y+1.8);g.fillStyle='#6b3413';g.globalAlpha=min(1,al*1.6)*.80;g.fillText(z,x,y)}}
  }g.globalAlpha=1}
/* ślad klamry, na której ktoś oparł kartkę: ramka bez jednego rogu, bolec i szew paska */
function klamra(g,x,y,s,moc=1){g.save();g.translate(x,y);g.rotate(-.10);g.scale(s,s);g.lineJoin=g.lineCap='round';const p=()=>{luk(g,[[-62,-44],[62,-44],[62,44],[-34,44]]);g.stroke();luk(g,[[-62,-44],[-62,18]]);g.stroke();luk(g,[[-62,0],[30,0]]);g.stroke();g.setLineDash([13,11]);for(const q of [-26,26]){luk(g,[[70,q],[170,q]]);g.stroke()}g.setLineDash([])};
  for(const [dx,dy,k,w] of [[2,2.6,'rgba(255,246,214,.95)',7],[-1.4,-1.4,'rgba(70,40,16,.70)',7],[0,0,'rgba(150,108,58,.95)',5]]){g.save();g.translate(dx,dy);g.globalAlpha=moc;g.strokeStyle=k;g.lineWidth=w;p();g.restore()}g.restore()}
/* popiół na talerzu: z całego listu daje się odczytać jedno słowo */
function popiol(g,w,h){const r=X.rng(17);g.fillStyle='#8d6f4d';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.fillStyle=`rgba(${r()<.5?'60,40,24':'200,164,116'},.10)`;g.fillRect(0,r()*h,w,1+r()*5)}g.fillStyle='rgba(40,24,12,.35)';g.beginPath();g.ellipse(w/2+8,h/2+14,w*.44,h*.45,0,0,7);g.fill();for(const [k,c] of [[1,'#efe6d2'],[.93,'#dccfb2'],[.74,'#f3ecdb']]){g.fillStyle=c;g.beginPath();g.ellipse(w/2,h/2,w*.44*k,h*.45*k,0,0,7);g.fill()}
  const plat=(x,y,a,b,k,c)=>{g.save();g.translate(x,y);g.rotate(k);g.beginPath();const n=22;for(let i=0;i<n;i++){const q=i/n*6.283,u=.72+.30*r();g.lineTo(cos(q)*a*u,sin(q)*b*u)}g.closePath();g.fillStyle=c;g.shadowColor='rgba(30,18,10,.6)';g.shadowBlur=9;g.shadowOffsetY=4;g.fill();g.shadowBlur=0;g.shadowOffsetY=0;g.strokeStyle='rgba(150,146,150,.55)';g.lineWidth=2;g.stroke();g.restore()};
  for(let i=0;i<26;i++)plat(w/2+(r()-.5)*w*.5,h/2+(r()-.5)*h*.5,10+r()*34,8+r()*22,r()*3,['#2b2728','#3a3435','#1e1b1c','#514a48'][i%4]);plat(w*.50,h*.50,w*.235,h*.18,-.06,'#262223');g.save();g.translate(w*.50,h*.535);g.rotate(-.07);g.font=`700 ${h*.17|0}px ${REKA}`;g.textAlign='center';g.fillStyle='rgba(20,16,16,.9)';g.fillText('vuelve',-2,-2);g.fillStyle='#b9b2ae';g.fillText('vuelve',0,0);g.restore();for(let i=0;i<120;i++){g.fillStyle=`rgba(${r()<.5?'40,36,36':'170,164,160'},.8)`;g.beginPath();g.arc(w/2+(r()-.5)*w*.7,h/2+(r()-.5)*h*.6,.8+r()*2.4,0,7);g.fill()}}
/* kartka, która wisi na ścianie: słowa trzymają się, bo co wieczór ktoś czyta je na głos */
function strona(g,w,h){papier(g,w,h,21,'#e6d2a2');const s=w/W;g.save();g.scale(s,s);g.strokeStyle='rgba(110,76,36,.35)';g.lineWidth=3;for(const y of [190,380]){luk(g,[[0,y],[W,y+4]]);g.stroke()}klamra(g,150,H-18,.6,.7);g.fillStyle='#4a2410';g.textBaseline='alphabetic';for(let a=0;a<4;a++)for(const b of [0,1]){g.font=`700 ${DUZE}px ${REKA}`;for(const [z,x] of mierz(g,a,b))g.fillText(z,x,wiersz(a,b)+24)}g.restore()}

/* ---------- obrazki na kartkę rozmowy: nazwa → [szerokość, wysokość, wielkość na kartce] ---------- */
const WZ={sobre:[W,H,.62],sobreI:[430,H,.42],sobreD:[430,H,.42],trece:[W,H,.60],hebilla:[420,300,.40],ceniza:[520,360,.46]};
export const jestCarta=n=>n in WZ;
export function obrazekCarta(n){const [w,h,s]=WZ[n],c=plotno(w,h),g=c.getContext('2d');c.className='skrawek';c.dataset.s=s;c.setAttribute('aria-label','la carta');
  if(n.startsWith('sobre')){const x=n==='sobreI'?170:n==='sobreD'?W-430:0;g.translate(-x,0);koperta(g);g.drawImage(stemple(),0,0)}else if(n==='trece')tyl(g);else if(n==='hebilla'){papier(g,w,h,21,'#dcc28c');klamra(g,170,150,1.7)}else if(n==='ceniza')popiol(g,w,h);return c}
/* zwykła koperta (listy od babci): 'bez' – jeszcze bez znaczka, a inaczej stemple, które już na niej są; adresu nie widać, bo pismo odeszło */
export function kopertaC(l){const c=plotno(W,H),g=c.getContext('2d'),b=l.includes('bez');c.className='skrawek';c.setAttribute('aria-label','el sobre');koperta(g,b);if(!b)l.forEach((n,i)=>{const s=stempel(n,92,77+i*5,.96),m=s.width/2;g.save();g.translate(i?452:664,i?236:196);g.rotate(i?-.2:.16);g.drawImage(s,-m,-m);g.restore()});
  g.strokeStyle='rgba(90,72,44,.10)';g.lineCap='round';for(let i=0;i<3;i++){g.lineWidth=16-i*3;luk(g,[[250,300+i*56],[560-i*60,296+i*56]]);g.stroke()}return c}
/* kartka rozmowy rysuje się od nowa po każdej zmianie atrybutu */
export function swiatlo(ile,widzi){const c=plotno(W,H),g=c.getContext('2d'),t0=performance.now();c.className='skrawek';c.dataset.s=.72;c.setAttribute('aria-label','la carta');const rys=()=>{kartkaPodSwiatlo(g,ile(),widzi,(performance.now()-t0)/1000);c.dataset.k=(+c.dataset.k||0)+1};rys();document.fonts?.load?.(`700 ${DUZE}px Caveat`).then(rys,()=>{});
  const i=setInterval(()=>{if(c.isConnected)rys();else if(performance.now()-t0>1500)clearInterval(i)},140);return c}

/* ---------- to samo w świecie ---------- */
const mat={},M=(k,w,h,f)=>mat[k]??=(()=>{const c=plotno(w,h);f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return new THREE.MeshStandardMaterial({map:t,roughness:.9,side:THREE.DoubleSide})})();
/* koperta leży na stole: 21 na 13,4 cm, trochę wybrzuszona, bo w środku coś jest */
export function sobreM(){const q=new THREE.PlaneGeometry(.21,.134,10,6).rotateX(-PI/2),p=q.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,.012+.006*cos(p.getX(i)/.105*PI/2)*cos(p.getZ(i)/.067*PI/2));q.computeVertexNormals();const g=new THREE.Group(),m=new THREE.Mesh(q,M('sobre',W/2,H/2,g=>{g.scale(.5,.5);koperta(g);g.drawImage(stemple(),0,0)}));m.castShadow=m.receiveShadow=true;g.add(m);return g}
export function stronaM(){const m=new THREE.Mesh(new THREE.PlaneGeometry(.34,.24),M('strona',704,496,strona));m.position.z=.012;m.receiveShadow=true;return m}
export function cenizaM(){const m=new THREE.Mesh(new THREE.CircleGeometry(.088,26).rotateX(-PI/2),M('ceniza',300,300,(g,w,h)=>{g.save();g.scale(w/520,h/360);popiol(g,520,360);g.restore()}));m.position.y=.0135;m.receiveShadow=true;return m}
/* bryły pod spód: rekwizyty.js woła je razem z resztą */
export const TRE_CARTA={
 sobre13(){daj('kolor',klocek(.208,.009,.132),0,.005,0,0,0,0,0xe6d9b8)},
 cartapared(){daj('drewno',klocek(.42,.30,.016),0,0,0,0,0,0,0x7a5a3c);for(const q of [-1,1]){daj('drewno',klocek(.45,.026,.03),0,q*.155,.006,0,0,0,0x94714c);daj('drewno',klocek(.026,.30,.03),q*.212,0,.006,0,0,0,0x94714c)}
  /* półeczka z ogarkiem pod kartką */daj('drewno',klocek(.24,.020,.10),0,-.225,.045,0,0,0,0x94714c);daj('metal',walec(.040,.034,.010,16),0,-.210,.050,0,0,0,0x9a7a48);daj('kolor',walec(.018,.020,.055,12),0,-.178,.050,0,0,0,0xf6ecd2);daj('kolor',walec(.0022,.0022,.016,5),0,-.144,.050,0,0,0,0x2a2018)},
 platoceniza(){daj('kolor',X.toczony([[0,0],[.060,0],[.105,.016],[.108,.020],[.100,.018],[.088,.012],[0,.010]],26),0,0,0,0,0,0,0xefe6d2)}
};
/* list w łapach Luz: płomień stoi za nim, więc papier świeci na wylot, a rowki rzucają cienie */
export function podSwiatloM(){const c=plotno(512,348),g=c.getContext('2d');g.scale(512/W,348/H);papier(g,W,H,21,'#e2cb98');g.strokeStyle='rgba(96,58,24,.55)';g.lineWidth=5;const r=X.rng(4);for(let i=0;i<8;i++){const y=92+i*52+(i&1?-6:0),x0=i&1?W-430:60,l=(i&1?370:330)*(.7+r()*.3);g.beginPath();g.moveTo(x0,y);for(let x=0;x<l;x+=14)g.lineTo(x0+x,y+(r()-.5)*15);g.stroke()}
 const q=g.createRadialGradient(W/2,H/2,20,W/2,H/2,W*.62);q.addColorStop(0,'rgba(255,214,120,.85)');q.addColorStop(.35,'rgba(255,170,70,.40)');q.addColorStop(1,'rgba(70,30,10,.55)');g.fillStyle=q;g.fillRect(0,0,W,H);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({color:0x6a5a44,map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:1.15,roughness:.9,side:THREE.DoubleSide})}
