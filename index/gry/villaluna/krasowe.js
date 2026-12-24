/* Teren krasowy: jezioro z rozlewiskiem, strumyk, jaskinia z naciekami i wodospad. Rzeźbę liczy kras.js, tu powstaje wszystko, co na niej stoi.
   Losowania mają własne ziarno, żeby reszta wsi została na swoim miejscu. */
import * as X from './silnik.js';
import {ziemia,ziemiaD,podloga} from './swiat.js';
import * as W from './swiat.js';
import {KRAS,PROGI,strumyk,lustroS,osJaskini,szerJaskini,dnoJaskini,jezD,bagD,zrodloD,lejD,nadJaskinia} from './kras.js';
import {sl,postaw} from './slowa.js';
import {zyly} from './zyly.js';
const {THREE,V,kl,gl,mix,rng,fbm,w,tu,macierz,daj,grupa,klocek,walec,slowo,scena,mat,cele,czas,wiatrU,wstrzyk,dotyk,lampy,przeszkody,srodekKan,lustroRzeki,spokojnie}=X,{sin,cos,PI,abs,hypot,min,max}=Math;
const [X0,X1]=X.KRAWEDZ,szum=(x,y,z)=>fbm(x/60+3+z/140,y/60+z/60+5,14,3,71)-.5;
/* ---------- jaskinia: sklepienie nad korytarzem, a nad nim zwykła łąka ---------- */
export const polW=x=>szerJaskini(x)+.9,wysJ=x=>3.1+3.2*Math.exp(-Math.pow((x-73)/4.6,2))+.35*sin(x*.9)+.5*gl(66,64,x);
/* wysokość łąki nad jaskinią; null poza nią */
export function dachK(x,z){return x<X0-.05||x>X1+.05||!nadJaskinia(x,z)?null:ziemiaD(x,z)}
const glab=x=>gl(64,69.5,x)*gl(82,77.5,x); // 0 przy wyjściach, 1 w środku
export function barwaKrasu(x,z,y,k,wn){
  if(wn){const n=fbm(x/12+4,z/12+2,16,3,93);k.setRGB(.86,.78,.66).lerp(new THREE.Color(.58,.40,.27),gl(.45,.72,n)*.8);k.multiplyScalar((1-.34*glab(x))*(.82+.34*fbm(x/5,z/5,14,2,94)));return}
  const j=jezD(x,z),b=bagD(x,z),s=x>46&&x<64?abs(z-strumyk(x))-2:9,zr=zrodloD(x,z)[0]-1.6,d=min(j,b,s,zr);
  if(d<1.3){const u=gl(1.3,-.2,d+(fbm(x/20+1,z/20+1,14,2,91)-.5)*1.4);const bl=b<.6&&b<s;k.lerp(new THREE.Color(...(bl?y>KRAS.woda?[.48,.53,.25]:[.46,.45,.28]:[.60,.52,.38])),u*.92);if(j<-1)k.lerp(new THREE.Color(.30,.34,.24),gl(-1,-4,j));if(b<.6&&y<KRAS.woda)k.lerp(new THREE.Color(.36,.40,.24),gl(.6,-1.5,b)*.6)}
  // ściany leja: jasny wapień; dno: naniesiony żwir i glina
  const [q,po]=lejD(x,z);if(q<1.5){const u=gl(1.45,1.0,q)*(1-po);k.lerp(new THREE.Color(1.12,1.08,1.0),u);const n=fbm(x/10,z/10,18,3,97);k.lerp(new THREE.Color(.74,.62,.46).multiplyScalar(.75+.5*n),gl(.22,-.02,q)*.9)}
  for(const [a,c,r] of KRAS.leje){const e=hypot(x-a,z-c)/r;if(e<.5)k.lerp(new THREE.Color(.66,.60,.42),gl(.42,.1,e)*.7)}
}
/* bryła wapienia: nieregularna, jasnoszara, z rowkami wymytymi przez deszcz */
export function glaz(r,x,y,z,s,kol=0xd8d2c2,sp=.75,kr=1,mt='skala'){const g=new THREE.IcosahedronGeometry(s,s>.7?3:2),p=g.attributes.position,f=r()*9;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),n=1+.20*sin(a/s*2.3+f)*cos(c/s*2.1+f)+.10*sin(b/s*4+f*2)-kr*.07*Math.pow(abs(sin(a/s*5.5+f)),6)*max(0,b/s+.4);p.setXYZ(i,a*n,b*n*sp,c*n)}g.computeVertexNormals();daj(mt,g,x,y,z,mt==='teren'?0:r()*6,0,0,new THREE.Color(kol).multiplyScalar(.82+r()*.3))}
function siatka(P,n,m,kol,uv=.22){ // P(i,j) → punkt; kol(i,j) → kolor
  const g=new THREE.BufferGeometry(),p=[],k=[],u=[],ix=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=P(i,j),c=kol(i,j,a);p.push(a.x,a.y,a.z);k.push(c.r,c.g,c.b);u.push(a.x*uv,a.z*uv);if(i<n&&j<m){const q=j*(n+1)+i;ix.push(q,q+n+1,q+1,q+n+1,q+n+2,q+1)}}
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(k,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g}
const dodaj=(g,m,cien=1)=>{const q=new THREE.Mesh(g,m);q.receiveShadow=true;q.castShadow=!!cien;scena.add(q);return q};
/* punkt na ścianie albo sklepieniu; a: 0 – strona strumyka, π/2 – strop, π – strona przeciwna */
export const scianaJ=(x,a)=>{const w=polW(x),o=osJaskini(x),c=cos(a),s=max(0,sin(a)),n=1+szum(x*2.2,s*9,c*9+x)*.36;return V(x+(szum(c*12,x*2,s*12))*.7*gl(X0,X0+1.5,x)*gl(X1,X1-1.5,x),dnoJaskini(x)-.75+Math.pow(s,.72)*(wysJ(x)+.75)*n,o+c*w*n)};
function jaskinia(r){const wn=scianaJ;
  const N=dotyk?34:52,M=dotyk?20:30,xi=i=>mix(X0,X1,i/N),K=new THREE.Color(0xcfc4ae),K2=new THREE.Color(0xa87a58);
  dodaj(siatka((i,j)=>wn(xi(i),PI*j/M),N,M,(i,j,p)=>K.clone().lerp(K2,kl(.5+szum(p.x*1.5,p.y*5,p.z*1.5)*2)).multiplyScalar((1.05-.42*glab(p.x))*(.8+.4*(fbm(p.x/20,p.y/9+p.z/30,10,2,17)))),.3),mat.skala);
  // okap: poszarpana krawędź między sklepieniem a łąką nad nim
  for(const [x,s,tyl] of [[X0,-1,0],[X1,1,0],[X0+.22,-1,1],[X1-.22,1,1]]){/* druga warstwa tuż za pierwszą zatyka szpary na styku z rzadszą siatką terenu */const nn=dotyk?6:9,Q=(i,j)=>{const a=PI*i/M,p=wn(x,a),z=osJaskini(min(x,82))+cos(a)*(polW(x)+2.35+tyl*1.9),q=V(x,ziemiaD(x,z)+(j===nn?0:.0),z),t=j/nn,g=p.clone().lerp(q,t),b=tyl?0:sin(t*PI)*gl(.05,.75,sin(a));g.x+=s*b*(.62+szum(a*4.2,t*2.4,x)*.62+.16*sin(t*11+a*2));g.y+=b*szum(a*5,2,x+t*3)*.35;return g};
    const g=siatka((i,j)=>Q(s>0?M-i:i,j),M,nn,(i,j,p)=>new THREE.Color(1.10,1.07,1.0).multiplyScalar(.95+fbm(p.y/12,p.z/12,9,2,5)*.12));dodaj(g,mat.teren)}
  // ściany nie przepuszczają od środka; na łące nad jaskinią można chodzić
  for(const q of [-1,1])for(let x=X0-.6;x<81.6;x+=1.2){const a=min(81.8,x+1.2);W.sciany.push({x1:x,z1:osJaskini(x)+q*(polW(x)-.28),x2:a,z2:osJaskini(a)+q*(polW(a)-.28),r:.12,yy:-6.2,yr:2.6})}
  // głazy po bokach otworu i rumosz na dnie leja
  for(const [dx,q,s] of [[-1.0,1.12,1.25],[-1.9,1.42,.9],[-1.0,-1.16,1.3],[-2.0,-1.5,.95],[-3.1,-1.62,.5],[-2.6,1.62,.55],[-.2,-1.0,.7]]){const x=X0+dx,z=osJaskini(X0)+q*polW(X0);glaz(r,x,ziemia(x,z)+s*.12,z,s);przeszkody.push({x,z,r:s*.8,y:ziemia(x,z)})}
  for(let i=0;i<(dotyk?26:54);i++){const f=r()*6.283,d=1.2+r()*3.2,x=KRAS.ponor[0]+cos(f)*d,z=KRAS.ponor[1]+sin(f)*d,s=.07+r()*r()*.34;if(abs(z-strumyk(x))<1.3||X.odDrogi(x,z)<1.1||stromoZ(x,z)>.8)continue;glaz(r,x,ziemia(x,z)+s*.15,z,s)}
  // blok, który kiedyś spadł z krawędzi
  {const x=58.4,z=58.6+6.4,s=1.05;glaz(r,x,ziemia(x,z)+.25,z,s,0xd8d2c2,.7);przeszkody.push({x,z,r:.9,y:ziemia(x,z)})}
  for(const [dx,q,s] of [[.1,1.15,1.3],[.2,-1.12,1.4],[-1.1,1.7,1.2],[-1.0,-1.7,1.2]]){const z=osJaskini(82)+q*polW(82);glaz(r,82.4+dx,dnoJaskini(82)+.2+s*.3,z,s,0xffffff,.75,1,'teren')}
  // nierówny próg nad przepaścią
  for(let i=0;i<9;i++){const q=-1+i/4,z=osJaskini(82)+q*polW(82)*.92;if(abs(z-strumyk(82))<1.15)continue;const s=.34+r()*.3;glaz(r,81.9+r()*.45,dnoJaskini(81.8)-.02-r()*.08,z,s,0xffffff,.55,1,'teren')}
  // nacieki
  const naciek=(x,z,y,d,g,kier)=>{const k=[];for(let i=0;i<=7;i++){const t=i/7;k.push(new THREE.Vector2(max(.004,g*Math.pow(1-t,.8)*(1+.22*sin(t*17+x*5))),d*t))}const q=new THREE.LatheGeometry(k,8);if(kier<0)q.rotateX(PI);daj('skala',q,x,y,z,r()*6,0,0,new THREE.Color(0xe6d8bc).multiplyScalar((.55+r()*.3)*(1-.2*glab(x))))};
  const wolna=(x,z,m=.9)=>abs(z-strumyk(x))>m&&abs(z-osJaskini(x))<polW(x)-.4&&!(abs(z-(osJaskini(x)-polW(x)*.30))<.85);
  let st=null,sm=null;for(let i=0;i<(dotyk?64:130);i++){const x=X0+.6+r()*(X1-X0-1.6),a=.42+r()*(PI-.84),p=wn(x,a),g=glab(x),d=.18+r()*r()*2.6*(.25+g)*sin(a);naciek(p.x,p.z,p.y+.12,d,.04+d*.075,-1);if(d>1.1&&(!st||abs(x-71)<abs(st.x-71)))st=V(p.x,p.y-d*.4,p.z);
    // pod większym soplem kapie, więc z dna rośnie do niego stalagmit
    if(d>.55&&wolna(p.x,p.z)){const h=d*(.35+r()*.5),y=ziemia(p.x,p.z);naciek(p.x,p.z,y-.05,h,.10+h*.16,1);if(h>.5)przeszkody.push({x:p.x,z:p.z,r:.12+h*.10,y});if(h>.6&&(!sm||h>sm.h)){sm=V(p.x,y+h*.45,p.z);sm.h=h}}}
  // stalagmity pod ścianami, grupami
  for(let i=0;i<(dotyk?22:46);i++){const x=X0+1.5+r()*(X1-X0-4),q=r()<.5?1:-1,z=osJaskini(x)+q*(polW(x)-.5-r()*1.1);if(!wolna(x,z))continue;const h=(.16+r()*r()*1.5)*(.4+.8*glab(x)),y=ziemia(x,z);naciek(x,z,y-.05,h,.07+h*.15,1);if(h>.7){przeszkody.push({x,z,r:.12+h*.1,y});if(!sm||h>sm.h){sm=V(x,y+h*.45,z);sm.h=h}}}
  // kolumny: sople, które spotkały się ze stalagmitami
  let kol=null;for(const [x,dz,g] of [[70.8,-4.4,.30],[72.2,-5.0,.20],[74.6,3.9,.26],[76.0,-4.3,.24],[68.4,-2.9,.17]]){const z=osJaskini(x)+dz,y=ziemia(x,z),h=wn(x,acosK(x,z)).y-y+.25,k=[];if(h<1)continue;for(let i=0;i<=18;i++){const t=i/18;k.push(new THREE.Vector2((g*.6+g*1.2*Math.pow(abs(t-.46)*2,2.3))*(1+.13*sin(t*37+x)+.06*sin(t*83)),h*t))}daj('skala',new THREE.LatheGeometry(k,13),x,y-.08,z,r()*6,0,0,0xa89678);przeszkody.push({x,z,r:g+.12,y});kol??=V(x,y+1.5,z)}
  cele.push({es:'la columna',pl:'kolumna',p:kol,r:.45,q:kol,dal:14});
  // zasłony naciekowe: pofałdowane płachty wapienia zwisające ze skośnego stropu
  for(const [x,a,L,d] of [[69.3,.95,1.7,1.1],[73.6,2.15,2.2,1.5],[76.2,1.0,1.6,1.0],[71.6,.72,1.3,.9]]){const n=22,G=siatka((i,j)=>{const u=i/n,p=wn(x+(u-.5)*L,a+(u-.5)*.25),t=j/5;return V(p.x+.10*sin(u*19)*t,p.y+.1-d*t*(.45+.55*sin(u*PI))*(1+.10*sin(u*31)),p.z+.16*sin(u*13+1)*t)},n,5,(i,j)=>new THREE.Color(i%5<1?0xb06a3a:0xd9c39a).multiplyScalar(.62+.1*sin(i)));dodaj(G,mat.skala)}
  // misy martwicowe: płytkie, tarasowe kałuże pod ścianą
  let mis=null;for(const [x,q,R,h] of [[71.2,-1,1.0,.10],[72.4,-1,.72,.24],[70.3,-1,.6,.05],[75.2,-1,.7,.10]]){const z=osJaskini(x)+q*(polW(x)-1.7-(x*7%1)*.6),y=ziemia(x,z)+h,k=t=>R*(1+.14*sin(t*3+x)+.08*sin(t*7));
    dodaj(siatka((i,j)=>{const t=i/28*6.2832,u=[1.22,1.08,1.0,.93,.9][j],v=[-h-.12,-.05,.035,.02,-.05][j];return V(x+cos(t)*k(t)*u,y+v,z+sin(t)*k(t)*u)},28,4,(i,j)=>new THREE.Color(0xe2d2b0).multiplyScalar(.62+.06*j)),mat.skala);
    const g=new THREE.CircleGeometry(1,28),p=g.attributes.position;for(let i=1;i<p.count;i++){const t=(i-1)/28*6.2832;p.setXYZ(i,cos(t)*k(t)*.95,sin(t)*k(t)*.95,0)}p.setXYZ(0,0,0,0);g.rotateX(-PI/2).scale(1,1,-1);daj('szyba',g,x,y,z,0,0,0,0x9fc4c0);mis??=V(x,y,z)}
  cele.push({es:'la poza',pl:'kałuża w skale, mała sadzawka',p:mis,r:.7,q:V(mis.x,mis.y+.2,mis.z),dal:14});
  const maly=(es,pl,p,r,dal=14)=>p&&cele.push({es,pl,p,r,q:p,dal});maly('la estalactita','stalaktyt (naciek zwisający z sufitu)',st,.36);maly('la estalagmita','stalagmit (naciek rosnący z ziemi)',sm,.36);
  // nietoperze śpią głową w dół
  for(let i=0;i<(dotyk?8:14);i++){const x=71+r()*4.5,p=wn(x,1.05+r()*.9);w(macierz(p.x,p.y+.06,p.z,r()*6),()=>{daj('kolor',new THREE.SphereGeometry(.045,9,7).scale(1,1.7,.9),0,-.13,0,0,0,0,0x3a2c26);daj('kolor',new THREE.SphereGeometry(.03,8,6),0,-.23,.012,0,0,0,0x4a382e);for(const q of [-1,1]){daj('kolor',new THREE.ConeGeometry(.012,.03,5),q*.016,-.262,.012,PI,0,0,0x3a2c26);daj('kolor',new THREE.SphereGeometry(.05,8,6).scale(.42,1.75,.62),q*.036,-.12,.01,0,0,q*.12,0x2a201c)}daj('kolor',walec(.004,.004,.06,4),0,-.02,0,0,0,0,0x2a201c);if(i===2)slowo('el murciélago','nietoperz',0,-.14,0,.12);if(i===2)Object.assign(cele.at(-1),{dal:9,drobne:1})})}
  // latarnia naftowa na haku: ktoś tu czasem zagląda
  {const x=68,z=osJaskini(x)-polW(x)*.66,y=ziemia(x,z);daj('drewno',walec(.045,.06,1.9,7),x,y+.9,z,0,0,.04,0x7a6450);daj('zelazo',klocek(.3,.02,.02),x+.12,y+1.8,z);daj('lampa',walec(.055,.07,.16,8),x+.25,y+1.58,z);daj('zelazo',walec(.02,.08,.05,8),x+.25,y+1.69,z);daj('zelazo',walec(.085,.085,.03,8),x+.25,y+1.48,z);const p=V(x+.25,y+1.58,z+.1);p.stale=1;lampy.push(p);cele.push({es:'la lámpara de aceite',pl:'lampa oliwna',p:V(x+.25,y+1.58,z),r:.16,q:V(x+.25,y+1.58,z),dal:12});
    // druga stoi na skale w dużej komorze
    const X2=76.4,Z2=osJaskini(X2)-polW(X2)*.60,Y2=ziemia(X2,Z2);glaz(r,X2,Y2+.12,Z2,.42,0xb8a888,.7);daj('lampa',walec(.055,.07,.16,8),X2,Y2+.55,Z2);daj('zelazo',walec(.02,.08,.05,8),X2,Y2+.66,Z2);daj('zelazo',walec(.085,.085,.03,8),X2,Y2+.45,Z2);const p2=V(X2,Y2+.62,Z2+.1);p2.stale=1;lampy.push(p2);przeszkody.push({x:X2,z:Z2,r:.45,y:Y2})}
  cele.push({es:'la gruta',pl:'grota, jaskinia krasowa',p:V(X0-.2,-4.2,osJaskini(X0)),r:1.7,q:V(X0-1,-4.2,osJaskini(X0)),dal:40},{es:'la dolina',pl:'dolina, zagłębienie terenu (tu: lej krasowy)',p:V(KRAS.ponor[0],-4.6,KRAS.ponor[1]),r:3,q:V(KRAS.ponor[0],1,KRAS.ponor[1]),dal:45},{es:'el sumidero',pl:'ponor (miejsce, gdzie woda znika pod ziemią)',p:V(X0+.6,-5.7,strumyk(X0+.6)),r:.9,q:V(X0-.2,-5.2,strumyk(X0)),dal:22});
}
const stromoZ=(x,z)=>hypot(ziemia(x+.4,z)-ziemia(x-.4,z),ziemia(x,z+.4)-ziemia(x,z-.4))/.8;
const acosK=(x,z)=>Math.acos(kl((z-osJaskini(x))/polW(x),-1,1));
/* ---------- woda ---------- */
export function tafla(warunek,y,x0,x1,z0,z1,k,m){const p=[],ix=[],id=new Map(),pt=(i,j)=>{const q=i+j*999;if(!id.has(q)){id.set(q,p.length/3);p.push(x0+i*k,y,z0+j*k)}return id.get(q)};for(let j=0;j<(z1-z0)/k;j++)for(let i=0;i<(x1-x0)/k;i++){const x=x0+i*k,z=z0+j*k;if(!warunek(x+k/2,z+k/2)||min(ziemia(x,z),ziemia(x+k,z),ziemia(x,z+k),ziemia(x+k,z+k),ziemia(x+k/2,z+k/2))>y+.03)continue;const a=pt(i,j),b=pt(i+1,j),c=pt(i,j+1),d=pt(i+1,j+1);ix.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));g.setIndex(ix);return dodaj(g,m,0)}
/* taśma wody wzdłuż punktów [x,y,z,pół szerokości] */
export function tasma(l,m,sz=4){const p=[],a=[],ix=[],n=[];let d=0;l.forEach((q,i)=>{const o=l[max(0,i-1)],e=l[min(l.length-1,i+1)],u=e[0]-o[0],v=e[2]-o[2],h=hypot(u,v)||1;if(i)d+=hypot(q[0]-o[0],q[1]-o[1],q[2]-o[2]);for(let j=0;j<=sz;j++){const t=j/sz*2-1;p.push(q[0]-v/h*q[3]*t,q[1],q[2]+u/h*q[3]*t);n.push(0,1,0);a.push(t*q[3],d);if(i&&j){const c=i*(sz+1)+j,b=c-sz-1;ix.push(b-1,b,c-1,b,c,c-1)}}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('aP',new THREE.Float32BufferAttribute(a,2));g.setIndex(ix);return dodaj(g,m,0)}
const LEJ={x:KRAS.lej[0],z:strumyk(81.8)};LEJ.y=lustroRzeki(LEJ.z);
/* spadająca woda: trzy zasłony, każda leci trochę inaczej */
export function opad(x0,yg,yd,zs,vv,ss,N,u=1,w=0){const g=9.4,y0=yg,T=Math.sqrt(2*(y0-yd)/g);for(const [v,sz,d,z0] of [[1.55,1.15,0,0],[1.2,.8,.37,.35],[1.95,.62,.71,-.3]]){const p=[],n=[],a=[],ix=[];for(let i=0;i<=N;i++){const t=T*Math.pow(i/N,.7),y=y0-.5*g*t*t,x=x0+v*vv*t,s=sz*ss*(1+.42*t/T);for(let j=0;j<=6;j++){const q=j/6*2-1;{const f=x-x0+(1-q*q)*.22*ss,b=z0*ss+q*s*1.25;p.push(x0+u*f-w*b,y,zs+w*f+u*b);n.push(.8*u-w*q*.3,.55,.8*w+u*q*.3)}a.push(q,y0-y+t*1.2,d);if(i&&j){const c=i*7+j,b=c-7;ix.push(b-1,c-1,b,b,c-1,c)}}}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));G.setAttribute('aP',new THREE.Float32BufferAttribute(a,3));G.setIndex(ix);const m=dodaj(G,mat.wodospad,0);m.renderOrder=3+d}}
let mgla=null,kaczki=[],kapie=0;
function wody(){
  tafla((x,z)=>jezD(x,z)<2.2||bagD(x,z)<1.6||x>44&&x<48.5&&abs(z-strumyk(x))<3,KRAS.woda,11,51,49,90,.7,mat.jezioro);
  {const l=[];for(let x=47.4;x<=82.7;x+=x>81||x>53&&x<57.4?.11:.5)l.push([x,lustroS(x)+(x>64?0:.015)-.5*Math.pow(max(0,x-82),2),strumyk(min(x,82)),1.75-.75*gl(52,53.4,x)+.45*gl(57,59.5,x)-.45*gl(79,82,x)]);tasma(l,mat.strumyk);
    // progi w żlebie: woda skacze z jednego kociołka do drugiego
    PROGI.forEach(([p,a,b],i)=>opad(p-.02,a-.02,b+.02,strumyk(p),.95+.12*i,i<2?.72:.85,dotyk?12:18))}
  {const l=[],Z=KRAS.zrodlo;for(let i=0;i<Z.length-1;i++)for(let t=0;t<1;t+=.2){const a=Z[i],b=Z[i+1];l.push([mix(a[0],b[0],t),mix(a[2],b[2],t)+.03,mix(a[1],b[1],t),.95])}tasma(l,mat.strumyk)}
  // jeziorko pod wodospadem i odpływ
  tafla((x,z)=>hypot(x-LEJ.x,z-LEJ.z)<KRAS.lej[1]+1.6&&x>82.4||x>87&&x<srodekKan(z)-8.4&&abs(z-LEJ.z+(x-LEJ.x)*.22)<3,LEJ.y+.02,82,102,52,74,.7,mat.rzeka);
  opad(82.45,lustroS(81.8)-.06,LEJ.y-.1,LEJ.z,1,1,26);
  // piana i mgła na dole
  {const n=dotyk?26:46,po=new Float32Array(n*3),a=new Float32Array(n*4),r=rng(818);for(let i=0;i<n;i++)a.set([r(),r(),r(),r()],i*4);const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(po,3));G.setAttribute('aO',new THREE.BufferAttribute(a,4));
    const M=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uC:czas,uP:{value:900},uJ:{value:1}},vertexShader:`attribute vec4 aO;uniform float uC,uP;varying float vA,vS;void main(){float t=fract(uC*(.10+aO.x*.12)+aO.y);float a=aO.z*6.283;vec3 p=vec3(${LEJ.x.toFixed(2)}-1.5,${LEJ.y.toFixed(2)}+.1,${LEJ.z.toFixed(2)})+vec3(cos(a)*(.4+t*3.1)+t*.9,t*(1.2+aO.w*3.2),sin(a)*(.6+t*2.6));vA=sin(t*3.14159)*(.09+.13*aO.w);vS=aO.x*7.;vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(420.,uP*(.9+t*2.2)/-q.z);}`,
      fragmentShader:'uniform float uJ;varying float vA,vS;void main(){vec2 p=gl_PointCoord*2.-1.;float k=atan(p.y,p.x),r=length(p)*(1.+.16*sin(k*3.+vS)+.10*sin(k*7.-vS*2.));float a=smoothstep(1.,.15,r)*vA;if(a<.004)discard;gl_FragColor=vec4(vec3(.93,.97,.98)*uJ,a);}'});
    mgla=new THREE.Points(G,M);mgla.frustumCulled=false;mgla.renderOrder=6;scena.add(mgla)}
  const c=(es,pl,x,y,z,r,dal)=>cele.push({es,pl,p:V(x,y,z),r,q:V(x,y+.4,z),dal});
  c('el lago','jezioro',35.5,KRAS.woda,68,6,130);c('el humedal','mokradło, rozlewisko',21.4,KRAS.woda+.2,80.4,2.8,45);c('el arroyo','strumyk',48.9,lustroS(48.9),strumyk(48.9),1.2,30);c('la cascada','wodospad',84,LEJ.y+8,LEJ.z,3.6,190);c('el salto de agua','próg, z którego spada woda',55.6,-1.2,strumyk(55.5),1.3,26);c('el precipicio','urwisko, przepaść',66.2,-1.5,67.6,1.7,30);c('la espuma','piana',86,LEJ.y+.3,LEJ.z,1.2,60);c('el manantial','źródło',46.2,3.6,83.6,1.1,25);
}
/* ---------- brzeg: trzciny, pałki, lilie, głazy, stworzenia ---------- */
const KOLYSZ='uniform float uC,uWi;attribute vec4 aO;';
export function kepy(l,geo,kol,sila){const g=new THREE.InstancedBufferGeometry();for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);if(geo.index)g.setIndex(geo.index);const m=wstrzyk(new THREE.MeshStandardMaterial({vertexColors:true,color:kol,roughness:.8,side:THREE.DoubleSide}),s=>{s.uniforms.uC=czas;s.uniforms.uWi=wiatrU;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+KOLYSZ).replace('#include <begin_vertex>',`vec3 transformed=position;`).replace('#include <project_vertex>',`vec4 mvPosition=instanceMatrix*vec4(transformed,1.);float hh=max(0.,position.y);mvPosition.xz+=vec2(sin(uC*1.3+mvPosition.x*.5+mvPosition.z*.3)*.7+sin(uC*3.1+mvPosition.x*1.7)*.3,cos(uC*1.1+mvPosition.z*.6)*.4)*${sila.toFixed(3)}*hh*hh*(.25+uWi);mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`)});m.customProgramCacheKey=()=>'kepy'+sila;
  const M=new THREE.InstancedMesh(geo,m,l.length),o=new THREE.Object3D(),c=new THREE.Color();l.forEach(([x,y,z,ry,s,j],i)=>{o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.set(s,s,s);o.updateMatrix();M.setMatrixAt(i,o.matrix);M.setColorAt(i,c.setRGB(j,j,j*.96))});M.castShadow=M.receiveShadow=true;scena.add(M);return M}
/* kępa źdźbeł; palki – ile brązowych kolb */
export function kepa(r,n,h,gr,palki,K1,K2){const p=[],k=[],a=new THREE.Color(K1),b=new THREE.Color(K2),c=new THREE.Color(0x5a3418),q=new THREE.Color();
  for(let i=0;i<n;i++){const f=r()*6.283,d=Math.sqrt(r())*.17,x=cos(f)*d,z=sin(f)*d,H=h*(.6+r()*.5),pr=.10+r()*.34,kx=cos(f+r()),kz=sin(f+r()),bx=-kz*gr,bz=kx*gr,P=t=>[x+kx*pr*t*t*H*.6,H*t,z+kz*pr*t*t*H*.6];for(let j=0;j<4;j++){const t=j/4,u=(j+1)/4,A=P(t),B=P(u),e=1-t*t*.8,g=u===1?0:1-u*u*.8;for(const [Q,s,m,T] of [[A,-1,e,t],[A,1,e,t],[B,-1,g,u],[B,-1,g,u],[A,1,e,t],[B,1,g,u]]){p.push(Q[0]+bx*s*m,Q[1],Q[2]+bz*s*m);q.copy(a).lerp(b,T);k.push(q.r,q.g,q.b)}}
    if(i<palki){const T=P(1),g=new THREE.CylinderGeometry(.016,.018,.17,6,1).toNonIndexed(),v=g.attributes.position;for(let j=0;j<v.count;j++){p.push(v.getX(j)+T[0]*.8,v.getY(j)+T[1]*1.06,v.getZ(j)+T[2]*.8);k.push(c.r,c.g,c.b)}const s=new THREE.CylinderGeometry(.004,.006,T[1]*1.06,4,1).toNonIndexed(),y=s.attributes.position;for(let j=0;j<y.count;j++){p.push(y.getX(j)+T[0]*.8,y.getY(j)+T[1]*.5,y.getZ(j)+T[2]*.8);k.push(b.r,b.g,b.b)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(k,3));g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,N.getX(i)*.4,.8,N.getZ(i)*.4);return g}
export function paproc(r){const p=[],k=[],q=new THREE.Color();for(let i=0;i<9;i++){const f=i*.698+r()*.3,L=.5+r()*.25,P=t=>[cos(f)*t*L,sin(t*2.1)*.30*L/.6,sin(f)*t*L],bx=-sin(f),bz=cos(f);for(let j=1;j<11;j++){const t=j/11,A=P(t),B=P(t+.075),W=.17*sin(t*PI*.92+.18)*L/.6;for(const s of [-1,1]){const T=[A[0]+bx*s*W+cos(f)*.05,A[1]-.025,A[2]+bz*s*W+sin(f)*.05];p.push(...A,...B,...T);q.setHex(0x3d6b28).lerp(new THREE.Color(0x86a83e),t);for(let z=0;z<3;z++)k.push(q.r,q.g,q.b)}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(k,3));g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,N.getX(i)*.4,.8,N.getZ(i)*.4);return g}
function brzeg(r){
  const tr=[],pa=[],mo=[],pr=[];let p0=null,t0=null,m0=null,f0=null;
  for(let i=0;i<14000&&(tr.length<(dotyk?120:300)||pa.length<(dotyk?60:150)||mo.length<(dotyk?90:240));i++){const x=11+r()*48,z=48+r()*42,j=jezD(x,z),b=bagD(x,z),y=ziemia(x,z),g=KRAS.woda-y;if(X.odDrogi(x,z)<1.7)continue;
    const kepami=fbm(x/40+2,z/40+7,16,2,44);
    if(b<1&&b>-5&&g>-.3&&g<.42&&kepami>.44&&pa.length<(dotyk?60:150)){pa.push([x,y-.04,z,r()*6,.8+r()*.5,.8+r()*.4]);if(!p0&&g>-.1)p0=V(x,y+1.4,z)}
    else if((j<.9&&j>-1.4&&(x<32||z>72)||b<.8)&&g>-.3&&g<.5&&kepami>.44&&tr.length<(dotyk?120:300)){tr.push([x,y-.04,z,r()*6,.75+r()*.55,.8+r()*.4]);if(!t0&&j>-.6)t0=V(x,y+.9,z)}
    else if(min(j,b)<3.2&&g<-.05&&g>-1.2&&mo.length<(dotyk?90:240)&&kepami<.52){mo.push([x,y-.03,z,r()*6,.7+r()*.7,.75+r()*.45])}}
  kepy(tr,kepa(r,15,1.55,.013,0,0x3a5a24,0x8a9a4a),0xffffff,.07);kepy(pa,kepa(r,12,1.75,.015,4,0x35592a,0x7a9a48),0xffffff,.055);kepy(mo,kepa(r,16,.42,.008,0,0x3f5a20,0x9aa046),0xffffff,.16);
  // paprocie przy źródle i przed jaskinią
  const lisc=()=>paproc(r);
  for(const [cx,cz,n,R] of [[47,85,16,2.6],[48.4,83.4,8,1.4],[56.8,58.6,9,1.4],[61.6,65.4,9,1.6],[54.2,59.6,6,1],[57.6,65.6,7,1.2],[43.6,83.4,8,1.6]])for(let i=0;i<n;i++){const f=r()*6.283,d=R*Math.sqrt(r()),x=cx+cos(f)*d,z=cz+sin(f)*d;if(zrodloD(x,z)[0]<1||X.odDrogi(x,z)<1.6)continue;const y=ziemia(x,z);pr.push([x,y-.03,z,r()*6,.8+r()*.8,.75+r()*.4]);f0??=V(x,y+.25,z)}
  kepy(pr,lisc(),0xffffff,.1);
  const c=(es,pl,p,R,dal=16)=>p&&cele.push({es,pl,p,r:R,q:p,dal});c('la espadaña','pałka wodna',p0,.5);c('el junco','sitowie',t0,.6);c('el helecho','paproć',f0,.45);
  // głazy wapienne: przy źródle, nad brzegiem, na zboczu nad jeziorkiem
  for(const [x,z,s,d] of [[48,85.4,1.5,.2],[45.5,86.2,1.2,.2],[49.2,83.7,1.1,.1],[44.3,86.5,.9,.1],[48.9,82.1,.7,0],[22.6,65.2,.9,0],[28.2,57.6,.6,0],[45.8,66.6,1.1,.1],[47.9,64.9,.8,0],[31.4,51.9,.55,0],[43.6,51.4,.5,0],[49.4,69.6,1.6,.2],[51.2,69.2,1.1,.2],[55.6,69.6,1.2,.1],[52.2,57.2,.8,.1],[67.8,70.6,.9,.1],[17.4,75.4,.7,0],[36.4,85.4,.8,.1]]){const y=ziemia(x,z);if(s>.6||jezD(x,z)>-.5){glaz(r,x,y+s*.12+d,z,s);przeszkody.push({x,z,r:s*.85});for(let i=0;i<3;i++){const f=r()*6.283,e=s*(1.1+r()*.6),q=.12+r()*.2,X1=x+cos(f)*e,Z1=z+sin(f)*e;glaz(r,X1,ziemia(X1,Z1)+q*.1,Z1,q)}}}
  cele.push({es:'la roca caliza',pl:'skała wapienna',p:V(49.4,ziemia(49.4,69.6)+.8,69.6),r:1.3,q:V(49.4,ziemia(49.4,69.6)+.9,69.6),dal:40});
  // kamienie, po których przechodzi się przez strumyk
  for(let i=0;i<5;i++){const x=KRAS.brod+sin(i*2.1)*.16,z=strumyk(KRAS.brod)-1.7+i*.84,y=lustroS(x)+.10;w(macierz(x,y-.16,z,r()*6),()=>daj('skala',new THREE.CylinderGeometry(.30+r()*.05,.38,.34,9,2),0,0,0,0,(r()-.5)*.05,0,0xc9c2b2));podloga(x,y,z,.68,.86)}
  cele.push({es:'el vado',pl:'bród, przejście przez wodę',p:V(KRAS.brod,lustroS(KRAS.brod)+.1,strumyk(KRAS.brod)),r:.6,q:V(KRAS.brod,lustroS(KRAS.brod)+.2,strumyk(KRAS.brod)),dal:18});
  // lilie wodne
  let l0=null;for(let i=0;i<(dotyk?40:80);i++){const f=r()*6.283,R=4.2*Math.sqrt(r()),[a,b]=[[25.5,75.5],[27.5,66.5],[40.5,76.5]][i%3],x=a+cos(f)*R,z=b+sin(f)*R;if(jezD(x,z)>-1.1||jezD(x,z)<-5.5)continue;const s=.17+r()*.15,g=new THREE.CircleGeometry(s,16,.25,5.9);g.rotateX(-PI/2);daj('kolor',g,x,KRAS.woda+.014+r()*.006,z,r()*6,0,0,new THREE.Color(0x4f7a34).multiplyScalar(.75+r()*.5));
    if(i%5===0){const y=KRAS.woda+.03;for(let k=0;k<3;k++)for(let j=0;j<7;j++)w(macierz(x,y,z,j*.898+k*.4),()=>daj('kolor',new THREE.SphereGeometry(.05,7,5).scale(.45,.18,1.25),0,.02+k*.018,.055-k*.012,0,-.35-k*.32,0,k?0xfdf3f4:0xf2c6d2));daj('kolor',new THREE.SphereGeometry(.02,7,5),x,y+.05,z,0,0,0,0xf2c02e);l0??=V(x,y+.05,z)}}
  c('el nenúfar','lilia wodna',l0,.22,14);
  // błoto: gładkie, mokre łachy między kępami, ślady ptaków
  for(let i=0;i<9;i++){const f=r()*6.283,x=31+cos(f)*(4+r()*3.4),z=72.5+sin(f)*(3+r()*2.6),R=.5+r()*.6,g=new THREE.RingGeometry(.001,R,18,3);g.rotateX(-PI/2);const p=g.attributes.position;for(let q=0;q<p.count;q++){const a=p.getX(q),b=p.getZ(q),n=1+.22*sin(Math.atan2(b,a)*3+i);p.setXYZ(q,a*n,ziemia(x+a*n,z+b*n)+.028*(1.1-hypot(a,b)/R),b*n)}g.computeVertexNormals();daj('gladki',g,x,0,z,0,0,0,[0x4a3a28,0x54422c,0x3e3224][i%3]);if(!i){const y=ziemia(x,z);cele.push({es:'el barro',pl:'błoto',p:V(x,y+.05,z),r:.45,q:V(x,y+.1,z),dal:12})}}
  // stworzenia
  const n=(s,x,z,k,h=1)=>postaw(s,x,max(ziemia(x,z),KRAS.woda-.02)+.012,z,k,h);n('rana',29.6,57.4,1.2,1.2);n('rana',24.4,81.6,3.4);n('rana',19.8,78.6,.3,1.1);postaw('libelula',24.8,KRAS.woda+.75,78.2,1,1.2);postaw('libelula',44.6,KRAS.woda+.6,57.2,2.4,1.1);n('caracol',36.9,51.9,2);n('babosa',42.6,83.8,1);
}
/* kaczka: kadłub, szyja, dziób, ogon; pływa powoli po jeziorku */
function kaczka(kol,mala){return grupa(()=>w(macierz(0,0,0,0,0,0,mala?.5:1),()=>{const k=(s,a,b,c,x,y,z,kk)=>daj('gladki',new THREE.SphereGeometry(s,14,10).scale(a,b,c),x,y,z,0,0,0,kk);const [c,g,sz]=kol;k(.17,.78,.62,1.35,0,.075,0,c);k(.10,.7,.55,1.1,0,.13,-.20,c);daj('gladki',walec(.045,.065,.16,10),0,.21,.17,0,.25,0,sz);k(.072,.9,.95,1.1,0,.31,.20,g);daj('gladki',new THREE.SphereGeometry(.035,8,6).scale(.8,.38,1.6),0,.295,.285,0,.1,0,0xe0a020);for(const q of [-1,1]){k(.010,1,1,1,q*.048,.33,.238,0x120d0a);daj('gladki',new THREE.SphereGeometry(.12,10,8).scale(.30,.55,1.35),q*.115,.115,-.02,0,0,0,new THREE.Color(c).multiplyScalar(.72))}}))}
function kaczki_(){const K=[[[0x9a8468,0x2f6a48,0xf0ece0],0],[[0x9c7a52,0x8a6844,0x9c7a52],0],[[0xe0c050,0xe0c050,0xe0c050],1],[[0xdcb84a,0xdcb84a,0xdcb84a],1],[[0xe4c65c,0xe4c65c,0xe4c65c],1]];K.forEach(([k,m],i)=>{const g=kaczka(k,m);scena.add(g);kaczki.push({g,i,m})});cele.push({es:'el pato',pl:'kaczka',p:kaczki[1].g.position,r:.3,q:kaczki[1].g.position,dal:35},{es:'el patito',pl:'kaczątko',p:kaczki[3].g.position,r:.16,q:kaczki[3].g.position,dal:18})}
/* co klatkę: kaczki, jasność mgły; kto: miejsce patrzącego */
export function tykKrasu(t,jasno,wys){
  if(mgla){mgla.material.uniforms.uJ.value=jasno;mgla.material.uniforms.uP.value=wys||900}
  const S=u=>{const a=u*.036;return[35.6+cos(a)*6.4+sin(a*2.3)*1.2,68.2+sin(a)*6.6+cos(a*1.7)*.8]};
  for(const k of kaczki){const u=k.i<2?t+k.i*11:t+11-2.2*(k.i-1)*2.4,[x,z]=S(u),[a,b]=S(u+.4);k.g.position.set(x,KRAS.woda+.004+sin(t*1.7+k.i)*.008,z);k.g.rotation.set(sin(t*1.3+k.i*2)*.03,Math.atan2(a-x,b-z),sin(t*1.9+k.i)*.03)}
}
/* jak głośno słychać tu wodę: [siła, częstotliwość filtra] */
export function szumKrasu(p,y){if(p.x<10||p.x>120||p.z<20||p.z>110)return null;const wd=hypot(p.x-85.5,(y-LEJ.y)*.55,p.z-LEJ.z),wg=min(hypot(p.x-81.8,y+7,p.z-LEJ.z),hypot(p.x-56.4,(y+3)*.6,p.z-62)+1);let s=max(gl(46,6,wd)*.10,gl(17,2,wg)*.075),f=mix(620,1100,gl(30,6,wd));const st=p.x>47&&p.x<83?abs(p.z-strumyk(p.x)):99,zr=zrodloD(p.x,p.z)[0],m=max(gl(8,1,st)*.032,gl(9,1.5,zr)*.034);if(m>s){s=m;f=1500}return s>.001?[s,f]:null}
export const wJaskini=(x,z,y)=>x>X0&&x<82&&abs(z-osJaskini(x))<polW(x)&&y<-2.5;
/* jak ciemno w tym miejscu jaskini (0 przy wyjściach) */
export const mrokJaskini=x=>gl(X0-.5,X0+4.5,x)*gl(82.4,77.5,x);
export function krasowe(){const r=rng(60615);jaskinia(r);wody();brzeg(r);kaczki_();zyly()}
