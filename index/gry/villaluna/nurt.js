/* Woda i życie nad strumykami z dorzecze.js: tafle, bystrza, progi, źródła, trzciny, kładka, ponor, czapla. Losowania mają własne ziarno. */
import * as X from './silnik.js';
import {ziemia,podloga} from './swiat.js';
import {glaz,tafla,opad,kepy,kepa,paproc} from './krasowe.js';
import {RZEKI,STAWY,BAGNA,PONOR2,KLADKA,ciek,stawD,bagnoD,ponorD,mokroD,gdzie} from './dorzecze.js';
import {postaw} from './slowa.js';
import {kaskada} from './kaskada.js';import {grietas,szumSzczelin} from './grietas.js';
const {THREE,V,kl,gl,mix,rng,fbm,w,macierz,daj,grupa,klocek,walec,scena,mat,cele,dotyk,przeszkody}=X,{sin,cos,PI,hypot,min,max,abs}=Math;
/* przy wodzie glina i mokry piasek, na dnie laguny i rozlewiska zielonkawy muł */
const kB=new THREE.Color();
export function barwaBrzegu(x,z,y,k){const d=mokroD(x,z);if(d>1.6)return;const i=gdzie(x,z),n=(fbm(x/18+2,z/18+5,14,2,95)-.5)*1.3;let bl=0,g=0;for(const q of BAGNA)if(q.ob===i&&bagnoD(q,x,z)<.8)bl=1;for(const q of STAWY)if(q.ob===i&&i<2)g=max(g,gl(-.6,-2.6,stawD(q,x,z)));
  k.lerp(kB.setRGB(...(bl?y>-.6?[.47,.52,.24]:[.44,.44,.27]:[.62,.53,.39])),gl(1.5,-.1,d+n)*.9);if(g)k.lerp(kB.setRGB(.30,.35,.23),g);if(i===1){const p=ponorD(x,z);if(p<4)k.lerp(kB.setRGB(.22,.20,.18),gl(3.2,1.6,p))}}
const cel=(es,pl,x,y,z,r,dal,o={})=>cele.push({es,pl,p:V(x,y,z),r,q:V(x,y+min(.4,r),z),dal,...o});
let czapla=null;
/* taśma potoku: punkty [x, lustro, z, pół szerokości, droga] */
function potok(l){const sz=6,p=[],a=[],n=[],ix=[];l.forEach((q,i)=>{const o=l[max(0,i-1)],e=l[min(l.length-1,i+1)],o2=l[max(0,i-3)],e2=l[min(l.length-1,i+3)],u=e[0]-o[0],v=e[2]-o[2],h=hypot(u,v)||1,sp=gl(.05,.38,(o2[1]-e2[1])/((e2[4]-o2[4])||1));for(let j=0;j<=sz;j++){const t=j/sz*2-1;p.push(q[0]-v/h*q[3]*t,q[1],q[2]+u/h*q[3]*t);n.push(0,1,0);a.push(t,q[4],sp);if(i&&j){const c=i*(sz+1)+j,b=c-sz-1;ix.push(b-1,b,c-1,b,c,c-1)}}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('aP',new THREE.Float32BufferAttribute(a,3));g.setIndex(ix);const m=new THREE.Mesh(g,mat.potok);m.receiveShadow=true;m.renderOrder=1;scena.add(m)}
function wody(r){
  for(const [i,R] of RZEKI.entries()){let l=[];const kon=()=>{if(l.length>2)potok(l);l=[]};
    R.os.forEach((p,j)=>{const w0=STAWY.some(q=>q.ob===i&&stawD(q,p[0],p[1])<-1.1),n=R.os[j+1];if(w0||i===2&&p[0]<131){kon();return}l.push([p[0],p[2]+.012,p[1],p[3]+.42,p[4]]);if(n&&p[2]-n[2]>1.2)kon()});kon();
    // kamienie w nurcie: woda się na nich łamie; w bystrzu gęściej
    for(let j=2;j<R.os.length-2;j++){const a=R.os[j],b=R.os[j+1],sp=(a[2]-b[2])/(b[4]-a[4]);if(i===2&&a[0]<131.4&&a[0]>112||sp>1.5||r()>.14+kl(sp*1.6,0,.7))continue;const u=(b[0]-a[0])/(b[4]-a[4]),v=(b[1]-a[1])/(b[4]-a[4]),q=(r()<.6?(r()<.5?-1:1)*(a[3]+.15+r()*.5):(r()-.5)*a[3]*1.2),x=a[0]-v*q,z=a[1]+u*q;if(X.odDrogi(x,z)<1.2)continue;const s=.10+r()*r()*.34;glaz(r,x,ziemia(x,z)+s*.25,z,s,0xc8bfae,.7)}}
  // kipiel pod kaskadą i jej odpływ to jedna tafla, która schodzi do poziomu rzeki
  {const q=STAWY.find(q=>q.id==='e2'),K=z=>X.RZEKA.krawRz(z,1);tafla((x,z)=>{if(x<K(z)-.35)return false;const [d,,w]=ciek(2,x,z);return stawD(q,x,z)<1.5||x<114&&d<w+1.6},(x,z)=>mix(X.lustroRzeki(z),q.y,gl(K(z),K(z)+2.7,x)),105,119.5,71,84.5,.5,mat.rzeka,(x,z)=>max(x,K(z)))}
  for(const q of STAWY)if(q.id!=='e2')tafla((x,z)=>stawD(q,x,z)<1.5,q.y,q.x-q.a*1.35-1,q.x+q.a*1.35+1,q.z-q.b*1.35-1,q.z+q.b*1.35+1,.5,mat.jezioro);
  for(const q of BAGNA)tafla((x,z)=>bagnoD(q,x,z)<1.4&&!STAWY.some(s=>s.ob===q.ob&&s.y===q.y&&stawD(s,x,z)<1.5),q.y,q.x-q.a*1.4,q.x+q.a*1.4,q.z-q.b*1.4,q.z+q.b*1.4,.5,mat.jezioro);
}
function rosliny(r){
  const tr=[],pa=[],mo=[],pr=[],T=dotyk?.45:1,ile={tr:[150*T,420*T,60*T],pa:[0,150*T,0],mo:[170*T,300*T,130*T]};
  for(const [i,R] of RZEKI.entries()){const [x0,x1,z0,z1]=R.ob,n0=[tr.length,pa.length,mo.length];
    for(let t=0;t<14000;t++){if(tr.length-n0[0]>=ile.tr[i]&&pa.length-n0[1]>=ile.pa[i]&&mo.length-n0[2]>=ile.mo[i])break;const xp=i===2?108:x0,x=xp+r()*(x1-xp),z=z0+r()*(z1-z0),d=mokroD(x,z);if(d>2.2||d<-2.4)continue;const st=min(9,...STAWY.filter(q=>q.ob===i).map(q=>stawD(q,x,z))),bg=min(9,...BAGNA.filter(q=>q.ob===i).map(q=>bagnoD(q,x,z)));
      if(X.odDrogi(x,z)<1.8||i===1&&ponorD(x,z)<4||i===2&&x<128)continue;const y=ziemia(x,z),n=fbm(x/36+4,z/36+9,16,2,45),j=[x,y-.04,z,r()*6,.7+r()*.6,.78+r()*.44];
      if(i===0&&x>13)continue;/* tam zaczyna się rozlewisko dużego jeziora: krasowe.js */
      if((bg<.7&&bg>-4||st<.5&&st>-1.6&&n>.55)&&n>.45&&r()<.45&&pa.length-n0[1]<ile.pa[i])pa.push(j);
      else if((bg<.9||st<.8&&st>-1.7||st>2&&d<.7&&d>-.3&&n>.52)&&n>.42&&tr.length-n0[0]<ile.tr[i])tr.push(j);
      else if((d>.1||bg<.9&&y>-.7)&&mo.length-n0[2]<ile.mo[i])mo.push(j)}
    // paprocie przy źródle
    const [sx,sz]=R.p[0];for(let k=0;k<(dotyk?12:26);k++){const f=r()*6.283,d=1+r()*3.2,x=sx+cos(f)*d,z=sz+sin(f)*d;if(mokroD(x,z)<.1)continue;pr.push([x,ziemia(x,z)-.03,z,r()*6,.8+r()*.9,.75+r()*.4])}}
  kepy(tr,kepa(r,15,1.5,.013,0,0x3a5a24,0x8a9a4a),0xffffff,.071);kepy(pa,kepa(r,12,1.75,.015,4,0x35592a,0x7a9a48),0xffffff,.056);kepy(mo,kepa(r,14,.38,.008,0,0x44601f,0x9ab04c),0xffffff,.161);kepy(pr,paproc(r),0xffffff,.101);
  const bl=(l,x,z)=>l.reduce((a,b)=>hypot(b[0]-x,b[2]-z)<hypot(a[0]-x,a[2]-z)?b:a),q=bl(tr,-71,30),p=bl(pa,-76,41),f=bl(pr,-63,104);
  if(q)cel('el junco','sitowie',q[0],q[1]+.9,q[2],.6,16);if(p)cel('la espadaña','pałka wodna',p[0],p[1]+1.4,p[2],.5,16);if(f)cel('el helecho','paproć',f[0],f[1]+.25,f[2],.45,14);
  // źródła: woda sączy się spod głazów porośniętych mchem
  for(const [i,R] of RZEKI.entries()){const [a,b]=[R.p[0],R.p[1]],u=b[0]-a[0],v=b[1]-a[1],L=hypot(u,v),X0=a[0]-u/L*1.1,Z0=a[1]-v/L*1.1;for(const [e,g,s] of [[0,0,1.05],[.9,.5,.75],[-1,.4,.8],[1.7,1.2,.45],[-1.6,1.4,.5],[.2,-1.2,.7]]){const x=X0-v/L*e+u/L*g*.8,z=Z0+u/L*e+v/L*g*.8,y=ziemia(x,z);glaz(r,x,y+s*.15,z,s,0xc4bcaa,.72);przeszkody.push({x,z,r:s*.8,y});
      const m=new THREE.SphereGeometry(s*.62,12,7,0,6.283,0,1.05),P=m.attributes.position;for(let k=0;k<P.count;k++){const n=1+.12*sin(P.getX(k)*9+i)*cos(P.getZ(k)*8);P.setXYZ(k,P.getX(k)*n,P.getY(k)*.55,P.getZ(k)*n)}m.computeVertexNormals();if(s>.6)daj('kolor',m,x,y+s*.62,z,r()*6,.1,0,new THREE.Color(0x5f7d2c).multiplyScalar(.8+r()*.3));if(!i&&!e)cel('el musgo','mech',x,y+s*.95,z,.45,12)}
    cel('el manantial','źródło',a[0],a[2]+.1,a[1],.9,24)}
  // lilie i grążele
  for(const s of STAWY){if(s.id==='e2')continue;for(let k=0;k<s.a*(dotyk?6:12);k++){const x=s.x+(r()*2-1)*s.a,z=s.z+(r()*2-1)*s.b,e=stawD(s,x,z);if(e>-.7||e<-4.5||fbm(x/12+3,z/12+1,16,2,46)<.46)continue;const R=.12+r()*.14,c=new THREE.CircleGeometry(R,14,.25,5.9);c.rotateX(-PI/2);daj('kolor',c,x,s.y+.012+r()*.006,z,r()*6,0,0,new THREE.Color(0x4f7a34).multiplyScalar(.75+r()*.5));
      if(k%6===0){for(let j=0;j<8;j++)w(macierz(x,s.y+.03,z,j*.785),()=>daj('kolor',new THREE.SphereGeometry(.04,6,5).scale(.5,.2,1.2),0,.02,.045,0,-.5,0,s.id==='laguna'?0xf4d23c:0xfdf3f4));daj('kolor',new THREE.SphereGeometry(.018,6,5),x,s.y+.055,z,0,0,0,0xf2c02e)}}}
}
/* kładka na drodze przez las: dwie żerdzie, nierówne dechy i poręcz z jednej strony */
function kladka(r){const {x,z,ry}=KLADKA,c=cos(ry),s=sin(ry),y=max(ziemia(x+c*2.2,z-s*2.2),ziemia(x-c*2.2,z+s*2.2))+.10;w(macierz(x,y,z,ry),()=>{for(const q of [-.45,.45])daj('drewno',walec(.09,.10,5.2,9),0,-.10,q,0,0,PI/2,0x7a6248);
  for(let i=0;i<17;i++){const u=-2.35+i*.294;daj('drewno',klocek(.235+r()*.03,.045,1.34+r()*.14),u+(r()-.5)*.02,.01+r()*.012,(r()-.5)*.06,(r()-.5)*.05,0,(r()-.5)*.02,new THREE.Color(0x9a8264).multiplyScalar(.75+r()*.4))}
  for(const u of [-2.2,0,2.2])daj('drewno',walec(.035,.045,1.15,7),u,.45,-.70,0,.03,0,0x7a6248);daj('drewno',walec(.03,.035,4.8,7),0,.95,-.72,0,0,PI/2,0x86705a);
  podloga(0,.035,0,5,1.45);X.slowo('la pasarela','kładka',0,.15,.2,.9,.5)});for(const u of [-2.2,-1.1,0,1.1,2.2])przeszkody.push({x:x+c*u-s*.80,z:z-s*u-c*.80,r:.10,y})}
/* ponor pod wzgórzem: woda wpada w skalną gardziel */
function ponor(r){const {x,z,dno}=PONOR2,R=RZEKI[1].p.at(-1);opad(R[0],R[2]+.02,dno+.6,R[1]-.1,.5,.62,dotyk?12:18,0,-1);
  for(let i=0;i<11;i++){const a=-PI/2+(i-5)*.44,d=2.75+r()*.5,X1=x+cos(a)*d,Z1=z+sin(a)*d,s=.75+r()*.5,y=ziemia(X1,Z1);glaz(r,X1,y+s*.18,Z1,s,0xb8ab98,.95);przeszkody.push({x:X1,z:Z1,r:s*.95})}
  for(const q of [-1,1]){const X1=x+q*1.9,Z1=z+2.1,s=.62;glaz(r,X1,ziemia(X1,Z1)+.1,Z1,s,0xb8ab98,.8);przeszkody.push({x:X1,z:Z1,r:.75})}
  daj('kolor',new THREE.CircleGeometry(2.1,20).rotateX(-PI/2),x,dno+.45,z,0,0,0,0x0c0f10);cel('el sumidero','ponor (miejsce, gdzie woda znika pod ziemią)',x,-1.4,z+.6,1.3,24)}
/* czapla: stoi na jednej nodze na brzegu laguny, czasem obraca głowę */
function ptak(){const q=STAWY.find(s=>s.id==='laguna');let x=-71,z=30;for(let f=-.3;f<6;f+=.1)for(let R=5;R<13;R+=.12){const a=-79.6+cos(f)*R,b=26.6+sin(f)*R,e=q.y-ziemia(a,b);if(x===-71&&stawD(q,a,b)>-1.8&&e>.10&&e<.26){x=a;z=b}}
  const y=ziemia(x,z),J=(s,a,b,c,X,Y,Z,rx,k)=>daj('gladki',new THREE.SphereGeometry(s,12,9).scale(a,b,c),X,Y,Z,0,rx,0,k),c=grupa(()=>{daj('gladki',walec(.010,.013,.62,6),0,.31,0,0,0,0,0x8a7a4a);daj('gladki',walec(.010,.010,.24,6),.03,.55,.09,0,1.1,0,0x8a7a4a);J(.17,.62,.72,1.35,0,.74,0,-.35,0x8b98a6);for(const s of [-1,1])J(.15,.22,.60,1.45,s*.085,.76,-.05,-.42,0x6f7d8d);J(.08,.5,.35,1.3,0,.63,-.24,-.6,0x59646f)}),
  g=grupa(()=>{const P=[[0,0,0],[0,.10,.05],[0,.20,.04],[0,.29,0],[0,.38,.02],[0,.44,.07]];for(let i=0;i<5;i++){const a=P[i],b=P[i+1],L=hypot(b[1]-a[1],b[2]-a[2]);daj('gladki',walec(.030-i*.002,.036-i*.002,L+.02,8),0,(a[1]+b[1])/2,(a[2]+b[2])/2,0,Math.atan2(b[2]-a[2],b[1]-a[1]),0,0xd9dee2)}J(.045,.8,.85,1.25,0,.455,.10,0,0xe6eaec);J(.030,.35,.3,2.6,0,.482,.04,-.2,0x23282e);const n=new THREE.ConeGeometry(.013,.17,7);daj('gladki',n,0,.448,.225,0,PI/2,0,0xd9a03a);for(const s of [-1,1])J(.007,1,1,1,s*.030,.465,.128,0,0x101010)});
  c.position.set(x,y,z);c.rotation.y=Math.atan2(q.x-x,q.z-z);g.position.set(0,.80,.15);c.add(g);scena.add(c);czapla={c,g};przeszkody.push({x,z,r:.25,y});cele.push({es:'la garza',pl:'czapla',p:V(x,y+.85,z),r:.42,q:V(x,y+.9,z),dal:34})}
export function tykNurtu(t){if(!czapla)return;const f=t*.13,a=Math.floor(f),h=n=>{const s=sin(n*127.1)*43758.5;return s-Math.floor(s)},k=gl(0,.12,f-a);czapla.g.rotation.y=mix((h(a)-.5)*2.2,(h(a+1)-.5)*2.2,k);czapla.g.rotation.x=mix(h(a+7)>.8?.5:0,h(a+8)>.8?.5:0,k)}
/* jak słychać strumyki: [siła, częstotliwość filtra] */
export function szumNurtu(p){const i=gdzie(p.x,p.z);let s=0,f=1500;if(i>=0){const [d,y,,m]=ciek(i,p.x,p.z);s=gl(9,1.2,hypot(d,max(0,p.y-y-2)*.6))*(m<14||i===2?.034:.024)}for(const R of RZEKI)for(const q of R.progi){const d=hypot(p.x-q.x,(p.y-q.d)*.6,p.z-q.z),e=gl(34,4,d)*.05;if(e>s){s=e;f=mix(700,1200,gl(26,6,d))}}const u=gl(12,2,hypot(p.x-PONOR2.x,p.z-PONOR2.z))*.05;if(u>s){s=u;f=900}const g=szumSzczelin(p);if(g>s){s=g;f=2300}return s>.001?[s,f]:null}
export function nurt(){const r=rng(86086);wody(r);rosliny(r);kladka(r);ponor(r);ptak();
  kaskada();grietas();
  const S=id=>STAWY.find(q=>q.id===id);
  cel('la laguna','laguna, płytkie jezioro',-81.5,-.62,30,6,130);cel('el carrizal','trzcinowisko, szuwary',BAGNA[0].x+1,.1,BAGNA[0].z,2.4,40);cel('el remanso','spokojna woda, zakole bez prądu',-76.4,-.62,38.4,1.6,30);cel('la desembocadura','ujście (rzeki, strumyka)',-74.6,-.2,46.2,1.3,30);
  const os=(i,m)=>RZEKI[i].os.reduce((a,b)=>abs(b[4]-m)<abs(a[4]-m)?b:a),A=(es,pl,i,m,R,dal)=>{const p=os(i,m);cel(es,pl,p[0],p[2],p[1],R,dal)};
  A('el arroyo','strumyk',1,34,1.1,28);A('el arroyo','strumyk',0,28,1.1,26);A('los rápidos','bystrze',0,6,1,22);A('la corriente','prąd wody',1,58,.9,20);A('el arroyo','strumyk',2,24,1.1,28);
  {const p=os(1,66);cel('la orilla','brzeg (wody)',p[0]+1.6,p[2]+.3,p[1],.8,18)}{cel('el afluente','dopływ',15.8,2.2,84.9,1.1,26)}
  // stworzenia
  const n=(s,q,f,k,h=1)=>{for(let e=4;e<20;e+=.12){const x=-81+cos(f)*e,z=29+sin(f)*e,y=ziemia(x,z);if(stawD(q,x,z)<-.8)continue;if(y>q.y-.03){postaw(s,x,y+.012,z,k,h);return[x,y,z]}}};
  {const L=S('laguna');n('rana',L,-.4,3,1.3);n('rana',L,.35,1,1.1);n('rana',L,1.3,5,1.2);n('rana',L,2.6,5);n('rana',L,-1.2,2,1.1);n('caracol',L,.1,1);n('babosa',L,1.0,3)}
  for(const [x,z,f] of [[-73.4,33,.4],[-76,40.6,4.4],[-79,43.4,2],[-73.6,20.6,3]])postaw('libelula',x,-.62+.6+(f%1)*.3,z,f,1.2);
  // kijanki na płyciźnie
  {const q=S('laguna');let x=-74.4,z=36;for(let e=0;e<6;e+=.1)if(q.y-ziemia(x,z)<.12||q.y-ziemia(x,z)>.3)x-=.08;for(let i=0;i<16;i++)w(macierz(x+(r()-.5)*.9,q.y-.035,z+(r()-.5)*.7,r()*6),()=>{daj('kolor',new THREE.SphereGeometry(.020,7,5).scale(.8,.6,1.15),0,0,0,0,0,0,0x1c1a16);daj('kolor',new THREE.ConeGeometry(.009,.05,5).scale(1,1,.4),0,0,-.042,0,-PI/2,0,0x2a261e)});cele.push({es:'el renacuajo',pl:'kijanka',p:V(x,q.y,z),r:.28,q:V(x,q.y+.1,z),dal:7,drobne:1})}
}
