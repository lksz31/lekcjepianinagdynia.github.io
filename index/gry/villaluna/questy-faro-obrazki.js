/* Quest 5: kto zapala latarnię. Obrazki na kartkę rozmowy (tabliczka Luisa z zegarami, płomyki długie i krótkie) i rzeczy w świecie:
   ślady w wieży, słoiki ze świecami, latarenka, światło daleko na morzu i trąbka z papieru.
   Zegary nie mają cyfr, tylko kreski: cyfry też odeszły razem z pismem. */
import * as X from './silnik.js';
import {blaskT} from './faro.js';
const {THREE,V,daj,klocek,walec,toczony,grupa,macierz,w,mix,kl}=X,{PI,sin,cos,min,max,abs,hypot,atan2}=Math;
const plotno=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},kul=(q,a=1,b=1,c=1,n=12)=>new THREE.SphereGeometry(q,n,max(6,n*.7|0)).scale(a,b,c);
/* kreda: kilka cieniutkich, urywanych linii obok siebie */
function kreda(g,p,sz,r,kol='245,242,230'){for(let i=0;i<5;i++){const o=()=>(r()-.5)*sz*.8;g.strokeStyle=`rgba(${kol},${.24+r()*.22})`;g.lineWidth=sz*(.25+r()*.45);g.setLineDash([sz*(2+r()*6),sz*(.1+r()*.5)]);g.beginPath();p.forEach(([x,y],j)=>{const a=x+o(),b=y+o();j?g.lineTo(a,b):g.moveTo(a,b)});g.stroke()}g.setLineDash([])}
const kolo=(x,y,q,n=40)=>Array.from({length:n+1},(_,i)=>[x+sin(i/n*2*PI)*q,y-cos(i/n*2*PI)*q]);

/* ---------- tabliczka: cztery zegary; godziny – co Luis już narysował (null: jeszcze pusty), zle – który właśnie jest źle ---------- */
export function tabliczka(godz,zle=-1){const W=960,H=330,c=plotno(W,H),g=c.getContext('2d'),r=X.rng(77);g.lineCap=g.lineJoin='round';
  /* drewniana ramka i łupek z resztkami startej kredy */g.fillStyle='#8a5f38';g.fillRect(0,0,W,H);for(let i=0;i<60;i++){g.fillStyle=`rgba(${r()<.5?'60,36,16':'190,140,90'},.16)`;g.fillRect(0,r()*H,W,1+r()*4)}g.fillStyle='#33403f';g.fillRect(24,24,W-48,H-48);
  g.save();g.beginPath();g.rect(24,24,W-48,H-48);g.clip();for(let i=0;i<240;i++){g.fillStyle=`rgba(${r()<.5?'20,28,30':'210,220,214'},${.02+r()*.035})`;g.beginPath();g.ellipse(r()*W,r()*H,20+r()*110,5+r()*22,(r()-.5)*.5,0,7);g.fill()}
  godz.forEach((h,i)=>{const x=24+(W-48)*(i+.5)/4,y=H/2,q=88,kol=i===zle?'255,206,150':undefined;
    if(h===null){g.save();g.globalAlpha=.34;kreda(g,kolo(x,y,q),4,r);g.restore();return}
    kreda(g,kolo(x,y,q),6,r,kol);for(let j=0;j<12;j++){const a=j*PI/6,d=j%3?10:20;kreda(g,[[x+sin(a)*(q-6),y-cos(a)*(q-6)],[x+sin(a)*(q-6-d),y-cos(a)*(q-6-d)]],j%3?4:6,r,kol)}
    const a=h%12*PI/6;/* duża wskazówka na dwunastej, mała na godzinie; o dwunastej leżą jedna na drugiej */kreda(g,[[x,y],[x,y-q*.72]],6,r,kol);kreda(g,[[x-sin(a)*8,y+cos(a)*8],[x+sin(a)*q*.46,y-cos(a)*q*.46]],12,r,kol);g.fillStyle='rgba(245,242,230,.8)';g.beginPath();g.arc(x,y,6,0,7);g.fill()});
  g.restore();c.className='skrawek';c.dataset.s=.60;c.setAttribute('aria-label','la pizarra de Luis');return c}

/* ---------- długie i krótkie płomyki: wzór, ile już wypowiedziano, widzi – czy pokazać te, które dopiero nadejdą ---------- */
function plomyk(g,x,y,h,moc){const q=g.createRadialGradient(x,y-h*.45,2,x,y-h*.45,h*.95);q.addColorStop(0,`rgba(255,206,110,${.55*moc})`);q.addColorStop(1,'rgba(255,170,60,0)');g.fillStyle=q;g.beginPath();g.arc(x,y-h*.45,h*.95,0,7);g.fill();
  const pl=(s,k,a)=>{g.globalAlpha=a;g.fillStyle=k;g.beginPath();g.moveTo(x,y-h*s);g.bezierCurveTo(x+h*.10*s+8,y-h*.55*s,x+20*s+h*.04,y-h*.22*s,x,y);g.bezierCurveTo(x-20*s-h*.04,y-h*.22*s,x-h*.10*s-4,y-h*.50*s,x,y-h*s);g.fill()};pl(1,'#e8782a',.92*moc);pl(.78,'#ffc04a',.95*moc);pl(.45,'#fff2c0',.95*moc);g.globalAlpha=1}
export function plomyki(wzor,ile=wzor.length,widzi=true){const n=max(wzor.length,2),W=190*n,H=300,c=plotno(W,H),g=c.getContext('2d'),r=X.rng(9);g.fillStyle='#23304a';g.fillRect(0,0,W,H);for(let i=0;i<260;i++){g.fillStyle=`rgba(${r()<.5?'14,20,40':'74,98,140'},${.05+r()*.10})`;g.beginPath();g.ellipse(r()*W,r()*H,10+r()*60,4+r()*14,(r()-.5)*.6,0,7);g.fill()}
  [...wzor].forEach((z,i)=>{const x=W*(i+.5)/wzor.length,y=H-52,juz=i<ile;if(!juz&&!widzi)return;/* knot */g.strokeStyle='rgba(20,14,10,.9)';g.lineWidth=7;g.beginPath();g.moveTo(x,y+16);g.lineTo(x+2,y-6);g.stroke();g.fillStyle='#efe4c6';g.fillRect(x-21,y+14,42,40);if(juz)plomyk(g,x,y,z==='l'?196:88,1);else{g.save();g.globalAlpha=.55;g.strokeStyle='#ffd48a';g.lineWidth=4;g.setLineDash([12,10]);const h=z==='l'?196:88;g.beginPath();g.moveTo(x,y-h);g.bezierCurveTo(x+h*.10+8,y-h*.55,x+20+h*.04,y-h*.22,x,y);g.bezierCurveTo(x-20-h*.04,y-h*.22,x-h*.10-4,y-h*.50,x,y-h);g.stroke();g.restore()}});
  c.className='skrawek';c.dataset.s=min(.62,.15*n);c.setAttribute('aria-label','luces largas y cortas');return c}
export const jestFaro=n=>typeof n==='string'&&/^(luz|reloj):/.test(n);
/* 'luz:clc' – płomyki; 'reloj:20,-,12!,-' – zegary, wykrzyknik: narysowany źle */
export const obrazekFaro=n=>{if(n.startsWith('luz:'))return plomyki(n.slice(4));const l=n.slice(6).split(',');return tabliczka(l.map(x=>x==='-'?null:parseInt(x)),l.findIndex(x=>x.endsWith('!')))};

/* ---------- rekwizyty (rekwizyty.js woła je razem z resztą) ---------- */
const slojG=pali=>{daj('szklo',toczony([[0,.004],[.058,.004],[.066,.018],[.068,.10],[.064,.128],[.050,.146],[.050,.160],[.055,.163],[.055,.168],[.046,.168]],22,1),0,0,0);
  daj('kolor',toczony([[0,.010],[.060,.010],[.0625,.050],[.040,.056],[0,.053]],20),0,0,0,0,0,0,0xf4efe0);daj('kolor',walec(.019,.021,.085,14),0,.092,0,0,0,0,0xf6ecd2);daj('kolor',walec(.0022,.0022,.016,5),0,.142,0,0,0,0,0x2a2018);
  /* sznurek dookoła szyjki */for(const y of [.150,.155])daj('lina',new THREE.TorusGeometry(.0525,.0024,6,24).rotateX(PI/2),0,y,0,0,0,0,0xb99a68);if(pali)daj('lampa',kul(.0115,1,2.1,1,10),0,.163,0)};
export const TRE_FARO={
 tarro0(){slojG(0)},tarro1(){slojG(1)},
 /* czysty, biały piasek na stopniu: rozsypana kupka i pojedyncze ziarna */
 arenablanca(){const r=X.rng(12);daj('kolor',kul(.085,1.35,.17,.8,16),0,.002,0,.3,0,0,0xf6f1e4);daj('kolor',kul(.05,1.5,.18,.9,12),.12,.002,.03,-.5,0,0,0xf3ecdc);for(let i=0;i<34;i++){const a=r()*6.28,q=.10+r()*.13;daj('kolor',kul(.0045+r()*.004,1.3,.6,1,6),sin(a)*q*1.3,.003,cos(a)*q*.7,0,0,0,r()<.5?0xfaf6ea:0xe9e0cc)}},
 /* krople wosku; w jednej został ślad pazura */
 gotascera(){const r=X.rng(5);for(const [x,z,s] of [[0,0,1],[.075,.035,.7],[-.06,.05,.55],[.03,-.07,.45],[-.10,-.03,.35]]){daj('kolor',kul(.026*s,1+r()*.3,.26,1,16),x,.002,z,r()*3,0,0,0xf4e6bc);daj('kolor',kul(.013*s,1,.30,1,10),x-.004,.007*s,z,0,0,0,0xfbf2d6)}daj('kolor',klocek(.022,.003,.0035),.002,.0086,.002,.5,0,0,0xb79c63)},
 /* zapałka rozcięta wzdłuż: płaska z jednej strony, nadpalona na końcu */
 mediacerilla(){daj('kolor',klocek(.046,.0022,.0034),0,.0016,0,0,0,0,0xe8d2a0);daj('kolor',klocek(.010,.0026,.0036),-.027,.0017,0,0,0,0,0x2a201a);daj('kolor',kul(.0036,1.2,.6,1,8),-.032,.0020,0,0,0,0,0x3a2620)},
 doscerillas(){for(const [z,k] of [[-.010,.10],[.010,-.14]]){daj('kolor',klocek(.052,.0034,.0034),0,.0022,z,k,0,0,0xe8d2a0);daj('kolor',kul(.0045,1.3,.9,.9,10),-.028*cos(k),.0030,z+.028*sin(k),0,0,0,0xb83a26)}},
 /* złożony koc, a na nim kamień wygrzany przy piecu */
 mantafaro(){for(const [y,q,k] of [[.030,1,0x8a4a3a],[.076,.985,0x94523f],[.120,.97,0x8a4a3a]]){daj('kolor',klocek(.56*q,.044,.40*q,.7),0,y,0,.02*(q-1)*30,0,0,k);for(const e of [-1,1])daj('kolor',klocek(.565*q,.012,.030),0,y+.002,e*.12*q,.02*(q-1)*30,0,0,0xe4d2a4)}daj('skala',kul(.085,1.25,.62,1,14),.02,.185,.01,.5,0,0,0x9c948a)}
};
/* trąbka z papieru: dzieci zrobiły ją Luisowi, żeby lepiej słyszał */
export const trompetaG=()=>{daj('kolor',toczony([[.010,0],[.016,.03],[.030,.10],[.052,.165],[.068,.20],[.066,.202],[.050,.167],[.028,.10],[.013,.03]],20,1),0,0,0,0,0,0,0xf2e8cf);for(const [y,q] of [[.06,.0225],[.15,.0480]])daj('kolor',new THREE.TorusGeometry(q,.0032,6,24).rotateX(PI/2),0,y,0,0,0,0,y<.1?0xc8503a:0x4f8a5a)};

/* ---------- latarenka, z którą Luz chodzi nocą ---------- */
export function latarenka(){const g=grupa(()=>{daj('metal',walec(.050,.056,.018,8),0,-.215,0,0,0,0,0x6a5a3c);daj('metal',new THREE.ConeGeometry(.062,.045,8),0,-.050,0,0,0,0,0x6a5a3c);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;daj('metal',walec(.0035,.0035,.135,6),sin(a)*.044,-.140,cos(a)*.044,0,0,0,0x6a5a3c)}daj('szklo',walec(.040,.040,.128,12),0,-.140,0);daj('metal',new THREE.TorusGeometry(.024,.0032,6,18),0,-.008,0,0,0,0,0x6a5a3c);daj('kolor',walec(.014,.015,.050,10),0,-.182,0,0,0,0,0xf6ecd2);daj('lampa',kul(.010,1,2.2,1,10),0,-.138,0)}),
    b=new THREE.Sprite(new THREE.SpriteMaterial({map:blaskT(),color:0xffc074,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));b.position.set(0,-.138,0);g.add(b);g.userData.blask=b;return g}

/* ---------- światło daleko na morzu: jasny punkt i drżąca smuga na wodzie w stronę patrzącej osoby ---------- */
export const NA_MORZU=V(24,X.MORZE+7,-470);
export function swiatloMorza(){const m=()=>({blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}),a=new THREE.Sprite(new THREE.SpriteMaterial({map:blaskT(),color:0xfff0c4,...m()})),n=18,p=[],k=[],ix=[];a.position.copy(NA_MORZU);
  for(let i=0;i<=n;i++){const u=i/n;for(const e of [-1,0,1]){p.push(e*(1.3+2.6*u)*(1+.4*sin(u*37)),0,u);const j=(e?0:.8)*Math.pow(1-u,1.2)*(.65+.35*sin(u*52));k.push(j,j*.86,j*.58)}if(i<n)for(const e of [0,1]){const q=i*3+e;ix.push(q,q+1,q+3,q+1,q+4,q+3)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(k,3));g.setIndex(ix);const s=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,forceSinglePass:true,...m()}));s.frustumCulled=false;s.position.set(NA_MORZU.x,X.MORZE+.35,NA_MORZU.z);X.scena.add(a,s);
  return{moc(v,kam){a.visible=s.visible=v>.01;if(!a.visible)return;const d=a.position.distanceTo(kam.position);a.material.opacity=min(1,v);a.scale.setScalar(max(9,d*.036)*(.6+.4*v));s.material.opacity=v*.8;s.rotation.y=atan2(kam.position.x-NA_MORZU.x,kam.position.z-NA_MORZU.z);s.scale.set(1.6,1,d*.42)}}}
