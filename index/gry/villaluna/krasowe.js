/* Teren krasowy: jeziorko, bagienko, strumyk, jaskinia z naciekami i wodospad. Rzeźbę liczy kras.js, tu powstaje wszystko, co na niej stoi.
   Losowania mają własne ziarno, żeby reszta wsi została na swoim miejscu. */
import * as X from './silnik.js';
import {ziemia,podloga} from './swiat.js';
import * as W from './swiat.js';
import {KRAS,strumyk,lustroS,osJaskini,szerJaskini,dnoJaskini,jezD,bagD,zrodloD} from './kras.js';
import {sl,postaw} from './slowa.js';
const {THREE,V,kl,gl,mix,rng,fbm,w,tu,macierz,daj,grupa,klocek,walec,slowo,scena,mat,cele,czas,wiatrU,wstrzyk,dotyk,lampy,przeszkody,srodekKan,lustroRzeki,spokojnie}=X,{sin,cos,PI,abs,hypot,min,max}=Math;
const X0=59.6,X1=83,szum=(x,y,z)=>fbm(x/60+3+z/140,y/60+z/60+5,14,3,71)-.5;
/* ---------- jaskinia: sklepienie nad korytarzem ---------- */
const polW=x=>szerJaskini(x)+.9,wysJ=x=>3.05+1.9*Math.exp(-Math.pow((x-70)/4.2,2))+.35*sin(x*.9);
const kopula=(x,z)=>{const xx=kl(x,X0,X1),o=osJaskini(xx),q=abs(z-o)/(polW(xx)+2.4);return dnoJaskini(xx)+wysJ(xx)+1.25*(1-q*q*.55)+szum(x*1.4,0,z*1.4)*1.5};
/* wierzch skały nad jaskinią; null poza nią */
export function dachK(x,z){if(x<X0-.2||x>X1+.2||z<50||z>74)return null;const w=polW(kl(x,60,82)),q=abs(z-osJaskini(x));if(q>w+2.5)return null;return mix(kopula(x,z),ziemia(x,z)-.2,gl(w+.7,w+2.5,q))}
const glab=x=>gl(60.5,66,x)*gl(82,77,x); // 0 przy wyjściach, 1 w środku
export function barwaKrasu(x,z,y,k){
  const j=jezD(x,z),b=bagD(x,z),s=x>46&&x<60?abs(z-strumyk(x))-2:9,zr=zrodloD(x,z)[0]-1.6,d=min(j,b,s,zr);
  if(d<1.3){const u=gl(1.3,-.2,d+(fbm(x/20+1,z/20+1,14,2,91)-.5)*1.4);const bl=b<j&&b<s;k.lerp(new THREE.Color(...(bl?[.44,.34,.22]:[.60,.52,.38])),u*.92);if(j<-1)k.lerp(new THREE.Color(.30,.34,.24),gl(-1,-4,j))}
  if(x>58.5&&x<83.5&&abs(z-osJaskini(x))<polW(x)+1.6){k.lerp(new THREE.Color(.78,.72,.62),gl(58.5,60.5,x)*.85);k.multiplyScalar(1-.36*glab(x))}
}
/* bryła wapienia: nieregularna, jasnoszara, z rowkami wymytymi przez deszcz */
function glaz(r,x,y,z,s,kol=0xd8d2c2,sp=.75,kr=1,mt='skala'){const g=new THREE.IcosahedronGeometry(s,s>.7?3:2),p=g.attributes.position,f=r()*9;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),n=1+.20*sin(a/s*2.3+f)*cos(c/s*2.1+f)+.10*sin(b/s*4+f*2)-kr*.07*Math.pow(abs(sin(a/s*5.5+f)),6)*max(0,b/s+.4);p.setXYZ(i,a*n,b*n*sp,c*n)}g.computeVertexNormals();daj(mt,g,x,y,z,mt==='teren'?0:r()*6,0,0,new THREE.Color(kol).multiplyScalar(.82+r()*.3))}
function siatka(P,n,m,kol,uv=.22){ // P(i,j) → punkt; kol(i,j) → kolor
  const g=new THREE.BufferGeometry(),p=[],k=[],u=[],ix=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=P(i,j),c=kol(i,j,a);p.push(a.x,a.y,a.z);k.push(c.r,c.g,c.b);u.push(a.x*uv,a.z*uv);if(i<n&&j<m){const q=j*(n+1)+i;ix.push(q,q+n+1,q+1,q+n+1,q+n+2,q+1)}}
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(k,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g}
const dodaj=(g,m,cien=1)=>{const q=new THREE.Mesh(g,m);q.receiveShadow=true;q.castShadow=!!cien;scena.add(q);return q};
function jaskinia(r){
  const N=dotyk?30:44,M=dotyk?18:26,xi=i=>mix(X0,X1,i/N),K=new THREE.Color(0xcfc4ae),K2=new THREE.Color(0xa87a58);
  const wn=(x,a)=>{const w=polW(x),o=osJaskini(x),c=cos(a),s=max(0,sin(a)),n=1+szum(x*2.2,s*9,c*9+x)*.34;return V(x+(szum(c*12,x*2,s*12))*.7,dnoJaskini(x)-.75+Math.pow(s,.72)*(wysJ(x)+.75)*n,o+c*w*n)};
  dodaj(siatka((i,j)=>wn(xi(i),PI*j/M),N,M,(i,j,p)=>K.clone().lerp(K2,kl(.5+szum(p.x*1.5,p.y*5,p.z*1.5)*2)).multiplyScalar((1.05-.42*glab(p.x))*(.8+.4*(fbm(p.x/20,p.y/9+p.z/30,10,2,17)))),.3),mat.skala);
  // wierzch: skała porośnięta mchem, brzegi wchodzą w zbocze
  const B=dotyk?12:18,wierzch=(x,q)=>{const o=osJaskini(kl(x,60,82)),z=o+q*(polW(kl(x,60,82))+2.6);return V(x,mix(kopula(x,z),ziemia(x,z)-.35,gl(.74,1,abs(q))),z)};
  const cieply=new THREE.Color(1.0,.66,.42),mech=(i,j,p)=>new THREE.Color(.92,.88,.78).lerp(cieply,gl(73,80,p.x)*.85).lerp(new THREE.Color(.42,.52,.24),kl((szum(p.x*2,0,p.z*2)+.12)*3)*.75);
  // od strony kanionu ta sama czerwona skała co w ścianie, od strony jeziorka szary wapień
  const XP=75,NP=dotyk?12:18;dodaj(siatka((i,j)=>wierzch(mix(X0,XP+.15,i/N),1-2*j/B),N,B,mech),mat.skala);dodaj(siatka((i,j)=>{const x=mix(XP,X1,i/NP),q=wierzch(x,1-2*j/B);q.y+=i?0:-.12;return q},NP,B,(i,j,p)=>new THREE.Color(1.02,.98,.92)),mat.teren);
  // progi: poszarpana krawędź między sklepieniem a wierzchem
  for(const [x,s] of [[X0,-1],[X1,1]]){const Q=(i,j)=>{const a=PI*i/M,p=wn(x,a),c=cos(a),q=wierzch(x,kl(c*1.06,-1,1)),t=j/4,g=p.clone().lerp(q,t);g.x+=s*sin(t*PI)*(.55+szum(a*8,1,x)*(s>0?.6:1.1));return g};const g=siatka((i,j)=>Q(s>0?M-i:i,j),M,4,(i,j,p)=>new THREE.Color(s>0?0xffffff:0xd6cdb8).multiplyScalar(.82+fbm(p.y/12,p.z/12,9,2,5)*.4));dodaj(g,s>0?mat.teren:mat.skala)}
  // ściany nie przepuszczają ani od środka, ani z zewnątrz
  for(const q of [-1,1])for(let x=60.4;x<81.6;x+=1.4){const a=min(81.8,x+1.4);W.sciany.push({x1:x,z1:osJaskini(x)+q*(polW(x)-.28),x2:a,z2:osJaskini(a)+q*(polW(a)-.28),r:.12,yy:1.2,yr:2.2})}
  // głazy po bokach wejścia, od strony jeziorka
  for(const [dx,q,s] of [[-.6,1.06,1.5],[-1.5,1.35,1.1],[-.5,-1.1,1.6],[-1.6,-1.42,1.05],[-.2,1.6,1.7],[-.3,-1.65,1.8],[-2.6,1.62,.6],[-2.7,-1.25,.5]]){const x=60+dx,z=osJaskini(60)+q*polW(60);glaz(r,x,ziemia(x,z)+s*.15,z,s);przeszkody.push({x,z,r:s*.8})}
  for(const [dx,q,s] of [[.1,1.15,1.3],[.2,-1.12,1.4],[-1.1,1.7,1.5],[-1.0,-1.7,1.5]]){const z=osJaskini(82)+q*polW(82);glaz(r,82.2+dx,min(ziemia(80.4,z),4)+s*.05,z,s,0xffffff,.75,1,'teren')}
  // nierówny próg nad przepaścią
  for(let i=0;i<9;i++){const q=-1+i/4,z=osJaskini(82)+q*polW(82)*.92;if(abs(z-strumyk(82))<1.15)continue;const s=.34+r()*.3;glaz(r,81.9+r()*.45,dnoJaskini(81.8)-.02-r()*.08,z,s,0xffffff,.55,1,'teren')}
  // nacieki
  const naciek=(x,z,y,d,g,kier)=>{const k=[];for(let i=0;i<=7;i++){const t=i/7;k.push(new THREE.Vector2(max(.004,g*Math.pow(1-t,.8)*(1+.22*sin(t*17+x*5))),d*t))}const q=new THREE.LatheGeometry(k,8);if(kier<0)q.rotateX(PI);daj('skala',q,x,y,z,r()*6,0,0,new THREE.Color(0xe6d8bc).multiplyScalar((.55+r()*.3)*(1-.2*glab(x))))};
  let st=null,sm=null;for(let i=0;i<(dotyk?34:62);i++){const x=62+r()*18,a=.5+r()*(PI-1),p=wn(x,a),d=.25+r()*r()*1.5*(.5+glab(x));naciek(p.x,p.z,p.y+.10,d,.05+d*.085,-1);if(d>.9&&(!st||abs(x-69)<abs(st.x-69)))st=V(p.x,p.y-d*.4,p.z);
    if(i%4===0){const q=r()<.5?1:-1,X=x,Z=osJaskini(x)+q*(polW(x)-.75-r()*.4),h=.25+r()*.9;if(q>0&&abs(Z-strumyk(X))<.7)continue;naciek(X,Z,ziemia(X,Z)-.05,h,.09+h*.13,1);if(h>.6)sm=V(X,ziemia(X,Z)+h*.45,Z)}}
  // kolumna: naciek, który urósł od sufitu do ziemi
  {const x=70.6,z=osJaskini(70.6)-3.2,y=ziemia(x,z),h=wn(x,acosK(x,z)).y-y+.2,k=[];for(let i=0;i<=14;i++){const t=i/14;k.push(new THREE.Vector2((.17+.30*Math.pow(abs(t-.5)*2,2.4))*(1+.12*sin(t*31)),h*t))}daj('skala',new THREE.LatheGeometry(k,12),x,y-.05,z,0,0,0,0x8f8068);przeszkody.push({x,z,r:.3});cele.push({es:'la columna',pl:'kolumna',p:V(x,y+1.4,z),r:.4,q:V(x,y+1.4,z),dal:12})}
  const maly=(es,pl,p,r,dal=14)=>p&&cele.push({es,pl,p,r,q:p,dal});maly('la estalactita','stalaktyt (naciek zwisający z sufitu)',st,.32);maly('la estalagmita','stalagmit (naciek rosnący z ziemi)',sm,.34);
  // nietoperze śpią głową w dół
  for(let i=0;i<7;i++){const x=71+r()*3.5,p=wn(x,1.15+r()*.8);w(macierz(p.x,p.y+.06,p.z,r()*6),()=>{daj('kolor',new THREE.SphereGeometry(.045,9,7).scale(1,1.7,.9),0,-.13,0,0,0,0,0x3a2c26);daj('kolor',new THREE.SphereGeometry(.03,8,6),0,-.23,.012,0,0,0,0x4a382e);for(const q of [-1,1]){daj('kolor',new THREE.ConeGeometry(.012,.03,5),q*.016,-.262,.012,PI,0,0,0x3a2c26);daj('kolor',new THREE.SphereGeometry(.05,8,6).scale(.42,1.75,.62),q*.036,-.12,.01,0,0,q*.12,0x2a201c)}daj('kolor',walec(.004,.004,.06,4),0,-.02,0,0,0,0,0x2a201c);if(i===2)slowo('el murciélago','nietoperz',0,-.14,0,.12);if(i===2)Object.assign(cele.at(-1),{dal:9,drobne:1})})}
  // latarnia naftowa na haku: ktoś tu czasem zagląda
  {const x=66.4,z=osJaskini(x)-polW(x)*.62,y=ziemia(x,z);daj('drewno',walec(.045,.06,1.9,7),x,y+.9,z,0,0,.04,0x7a6450);daj('zelazo',klocek(.3,.02,.02),x+.12,y+1.8,z);daj('lampa',walec(.055,.07,.16,8),x+.25,y+1.58,z);daj('zelazo',walec(.02,.08,.05,8),x+.25,y+1.69,z);daj('zelazo',walec(.085,.085,.03,8),x+.25,y+1.48,z);const p=V(x+.25,y+1.58,z+.1);p.stale=1;lampy.push(p);cele.push({es:'la lámpara de aceite',pl:'lampa oliwna',p:V(x+.25,y+1.58,z),r:.16,q:V(x+.25,y+1.58,z),dal:12})}
  cele.push({es:'la gruta',pl:'grota, jaskinia krasowa',p:V(60.2,3,osJaskini(60)),r:1.7,q:V(59.4,3,osJaskini(60)),dal:60},{es:'el sumidero',pl:'ponor (miejsce, gdzie woda znika pod ziemią)',p:V(61,1.2,strumyk(61)),r:.9,q:V(60.4,1.6,strumyk(61)),dal:22});
}
const acosK=(x,z)=>Math.acos(kl((z-osJaskini(x))/polW(x),-1,1));
/* ---------- woda ---------- */
function tafla(warunek,y,x0,x1,z0,z1,k,m){const p=[],ix=[],id=new Map(),pt=(i,j)=>{const q=i+j*999;if(!id.has(q)){id.set(q,p.length/3);p.push(x0+i*k,y,z0+j*k)}return id.get(q)};for(let j=0;j<(z1-z0)/k;j++)for(let i=0;i<(x1-x0)/k;i++){const x=x0+i*k,z=z0+j*k;if(!warunek(x+k/2,z+k/2)||min(ziemia(x,z),ziemia(x+k,z),ziemia(x,z+k),ziemia(x+k,z+k),ziemia(x+k/2,z+k/2))>y+.03)continue;const a=pt(i,j),b=pt(i+1,j),c=pt(i,j+1),d=pt(i+1,j+1);ix.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));g.setIndex(ix);return dodaj(g,m,0)}
/* taśma wody wzdłuż punktów [x,y,z,pół szerokości] */
function tasma(l,m,sz=4){const p=[],a=[],ix=[],n=[];let d=0;l.forEach((q,i)=>{const o=l[max(0,i-1)],e=l[min(l.length-1,i+1)],u=e[0]-o[0],v=e[2]-o[2],h=hypot(u,v)||1;if(i)d+=hypot(q[0]-o[0],q[1]-o[1],q[2]-o[2]);for(let j=0;j<=sz;j++){const t=j/sz*2-1;p.push(q[0]-v/h*q[3]*t,q[1],q[2]+u/h*q[3]*t);n.push(0,1,0);a.push(t*q[3],d);if(i&&j){const c=i*(sz+1)+j,b=c-sz-1;ix.push(b-1,b,c-1,b,c,c-1)}}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('aP',new THREE.Float32BufferAttribute(a,2));g.setIndex(ix);return dodaj(g,m,0)}
const LEJ={x:KRAS.lej[0],z:strumyk(81.8)};LEJ.y=lustroRzeki(LEJ.z);
let mgla=null,kaczki=[],kapie=0;
function wody(){
  tafla((x,z)=>jezD(x,z)<2.2||bagD(x,z)<1.6||x>44&&x<48.5&&abs(z-strumyk(x))<3,KRAS.woda,18,49,49,82,.7,mat.jezioro);
  {const l=[];for(let x=47.4;x<=82.7;x+=x>81?.2:.6)l.push([x,lustroS(x)+(x>59?0:.015)-.5*Math.pow(max(0,x-82),2),strumyk(min(x,82)),1.75-.35*gl(56,61,x)-.45*gl(79,82,x)]);tasma(l,mat.strumyk)}
  {const l=[],Z=KRAS.zrodlo;for(let i=0;i<Z.length-1;i++)for(let t=0;t<1;t+=.2){const a=Z[i],b=Z[i+1];l.push([mix(a[0],b[0],t),mix(a[2],b[2],t)+.03,mix(a[1],b[1],t),.95])}tasma(l,mat.strumyk)}
  // jeziorko pod wodospadem i odpływ
  tafla((x,z)=>hypot(x-LEJ.x,z-LEJ.z)<KRAS.lej[1]+1.6&&x>82.4||x>87&&x<srodekKan(z)-8.4&&abs(z-LEJ.z+(x-LEJ.x)*.22)<3,LEJ.y+.02,82,102,52,74,.7,mat.rzeka);
  // wodospad: trzy zasłony, każda leci trochę inaczej
  const g=9.4,y0=lustroS(81.8)-.06,T=Math.sqrt(2*(y0-LEJ.y+.1)/g);for(const [v,sz,d,z0] of [[1.55,1.15,0,0],[1.2,.8,.37,.35],[1.95,.62,.71,-.3]]){const N=26,p=[],n=[],a=[],ix=[];for(let i=0;i<=N;i++){const t=T*Math.pow(i/N,.7),y=y0-.5*g*t*t,x=82.45+v*t,s=sz*(1+.42*t/T);for(let j=0;j<=6;j++){const q=j/6*2-1;p.push(x+(1-q*q)*.22,y,LEJ.z+z0+q*s*1.25);n.push(.8,.55,q*.3);a.push(q,y0-y+t*1.2,d);if(i&&j){const c=i*7+j,b=c-7;ix.push(b-1,c-1,b,b,c-1,c)}}}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));G.setAttribute('aP',new THREE.Float32BufferAttribute(a,3));G.setIndex(ix);const m=dodaj(G,mat.wodospad,0);m.renderOrder=3+d}
  // piana i mgła na dole
  {const n=dotyk?26:46,po=new Float32Array(n*3),a=new Float32Array(n*4),r=rng(818);for(let i=0;i<n;i++)a.set([r(),r(),r(),r()],i*4);const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(po,3));G.setAttribute('aO',new THREE.BufferAttribute(a,4));
    const M=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uC:czas,uP:{value:900},uJ:{value:1}},vertexShader:`attribute vec4 aO;uniform float uC,uP;varying float vA,vS;void main(){float t=fract(uC*(.10+aO.x*.12)+aO.y);float a=aO.z*6.283;vec3 p=vec3(${LEJ.x.toFixed(2)}-1.5,${LEJ.y.toFixed(2)}+.1,${LEJ.z.toFixed(2)})+vec3(cos(a)*(.4+t*3.1)+t*.9,t*(1.2+aO.w*3.2),sin(a)*(.6+t*2.6));vA=sin(t*3.14159)*(.09+.13*aO.w);vS=aO.x*7.;vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(420.,uP*(.9+t*2.2)/-q.z);}`,
      fragmentShader:'uniform float uJ;varying float vA,vS;void main(){vec2 p=gl_PointCoord*2.-1.;float k=atan(p.y,p.x),r=length(p)*(1.+.16*sin(k*3.+vS)+.10*sin(k*7.-vS*2.));float a=smoothstep(1.,.15,r)*vA;if(a<.004)discard;gl_FragColor=vec4(vec3(.93,.97,.98)*uJ,a);}'});
    mgla=new THREE.Points(G,M);mgla.frustumCulled=false;mgla.renderOrder=6;scena.add(mgla)}
  const c=(es,pl,x,y,z,r,dal)=>cele.push({es,pl,p:V(x,y,z),r,q:V(x,y+.4,z),dal});
  c('el lago','jezioro',37,KRAS.woda,60,4.5,90);c('el pantano','bagno',30.5,KRAS.woda+.2,72.5,3,45);c('el arroyo','strumyk',52.5,lustroS(52.5),strumyk(52.5),1.2,30);c('la cascada','wodospad',84.2,LEJ.y+12,LEJ.z,4,190);c('la espuma','piana',86,LEJ.y+.3,LEJ.z,1.2,60);c('el manantial','źródło',42.2,3.35,79.3,1.1,25);
}
/* ---------- brzeg: trzciny, pałki, lilie, głazy, stworzenia ---------- */
const KOLYSZ='uniform float uC,uWi;attribute vec4 aO;';
function kepy(l,geo,kol,sila){const g=new THREE.InstancedBufferGeometry();for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);if(geo.index)g.setIndex(geo.index);const m=wstrzyk(new THREE.MeshStandardMaterial({vertexColors:true,color:kol,roughness:.8,side:THREE.DoubleSide}),s=>{s.uniforms.uC=czas;s.uniforms.uWi=wiatrU;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+KOLYSZ).replace('#include <begin_vertex>',`vec3 transformed=position;`).replace('#include <project_vertex>',`vec4 mvPosition=instanceMatrix*vec4(transformed,1.);float hh=max(0.,position.y);mvPosition.xz+=vec2(sin(uC*1.3+mvPosition.x*.5+mvPosition.z*.3)*.7+sin(uC*3.1+mvPosition.x*1.7)*.3,cos(uC*1.1+mvPosition.z*.6)*.4)*${sila.toFixed(3)}*hh*hh*(.25+uWi);mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`)});m.customProgramCacheKey=()=>'kepy'+sila;
  const M=new THREE.InstancedMesh(geo,m,l.length),o=new THREE.Object3D(),c=new THREE.Color();l.forEach(([x,y,z,ry,s,j],i)=>{o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.set(s,s,s);o.updateMatrix();M.setMatrixAt(i,o.matrix);M.setColorAt(i,c.setRGB(j,j,j*.96))});M.castShadow=M.receiveShadow=true;scena.add(M);return M}
/* kępa źdźbeł; palki – ile brązowych kolb */
function kepa(r,n,h,gr,palki,K1,K2){const p=[],k=[],a=new THREE.Color(K1),b=new THREE.Color(K2),c=new THREE.Color(0x5a3418),q=new THREE.Color();
  for(let i=0;i<n;i++){const f=r()*6.283,d=Math.sqrt(r())*.17,x=cos(f)*d,z=sin(f)*d,H=h*(.6+r()*.5),pr=.10+r()*.34,kx=cos(f+r()),kz=sin(f+r()),bx=-kz*gr,bz=kx*gr,P=t=>[x+kx*pr*t*t*H*.6,H*t,z+kz*pr*t*t*H*.6];for(let j=0;j<4;j++){const t=j/4,u=(j+1)/4,A=P(t),B=P(u),e=1-t*t*.8,g=u===1?0:1-u*u*.8;for(const [Q,s,m,T] of [[A,-1,e,t],[A,1,e,t],[B,-1,g,u],[B,-1,g,u],[A,1,e,t],[B,1,g,u]]){p.push(Q[0]+bx*s*m,Q[1],Q[2]+bz*s*m);q.copy(a).lerp(b,T);k.push(q.r,q.g,q.b)}}
    if(i<palki){const T=P(1),g=new THREE.CylinderGeometry(.016,.018,.17,6,1).toNonIndexed(),v=g.attributes.position;for(let j=0;j<v.count;j++){p.push(v.getX(j)+T[0]*.8,v.getY(j)+T[1]*1.06,v.getZ(j)+T[2]*.8);k.push(c.r,c.g,c.b)}const s=new THREE.CylinderGeometry(.004,.006,T[1]*1.06,4,1).toNonIndexed(),y=s.attributes.position;for(let j=0;j<y.count;j++){p.push(y.getX(j)+T[0]*.8,y.getY(j)+T[1]*.5,y.getZ(j)+T[2]*.8);k.push(b.r,b.g,b.b)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(k,3));g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,N.getX(i)*.4,.8,N.getZ(i)*.4);return g}
function brzeg(r){
  const tr=[],pa=[],mo=[],pr=[];let p0=null,t0=null,m0=null,f0=null;
  for(let i=0;i<9000&&(tr.length<(dotyk?90:210)||pa.length<(dotyk?50:110)||mo.length<(dotyk?80:200));i++){const x=17+r()*42,z=48+r()*36,j=jezD(x,z),b=bagD(x,z),y=ziemia(x,z),g=KRAS.woda-y;if(X.odDrogi(x,z)<1.7)continue;
    const kepami=fbm(x/40+2,z/40+7,16,2,44);
    if(b<.8&&b>-6&&g>-.35&&g<.4&&kepami>.40&&pa.length<(dotyk?50:110)){pa.push([x,y-.04,z,r()*6,.8+r()*.5,.8+r()*.4]);if(!p0&&g>-.1)p0=V(x,y+1.4,z)}
    else if((j<.9&&j>-1.4&&(x<34||z>63.5)||b<.6)&&g>-.3&&g<.5&&kepami>.46&&tr.length<(dotyk?90:210)){tr.push([x,y-.04,z,r()*6,.75+r()*.55,.8+r()*.4]);if(!t0&&j>-.6)t0=V(x,y+.9,z)}
    else if(min(j,b)<3.2&&g<-.05&&g>-1.2&&mo.length<(dotyk?80:200)&&kepami<.52){mo.push([x,y-.03,z,r()*6,.7+r()*.7,.75+r()*.45])}}
  kepy(tr,kepa(r,15,1.55,.013,0,0x3a5a24,0x8a9a4a),0xffffff,.07);kepy(pa,kepa(r,12,1.75,.015,4,0x35592a,0x7a9a48),0xffffff,.055);kepy(mo,kepa(r,16,.42,.008,0,0x3f5a20,0x9aa046),0xffffff,.16);
  // paprocie przy źródle i przed jaskinią
  const lisc=()=>{const p=[],k=[],q=new THREE.Color();for(let i=0;i<9;i++){const f=i*.698+r()*.3,L=.5+r()*.25,P=t=>[cos(f)*t*L,sin(t*2.1)*.30*L/.6,sin(f)*t*L],bx=-sin(f),bz=cos(f);for(let j=1;j<11;j++){const t=j/11,A=P(t),B=P(t+.075),W=.17*sin(t*PI*.92+.18)*L/.6;for(const s of [-1,1]){const T=[A[0]+bx*s*W+cos(f)*.05,A[1]-.025,A[2]+bz*s*W+sin(f)*.05];p.push(...A,...B,...T);q.setHex(0x3d6b28).lerp(new THREE.Color(0x86a83e),t);for(let z=0;z<3;z++)k.push(q.r,q.g,q.b)}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(k,3));g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,N.getX(i)*.4,.8,N.getZ(i)*.4);return g};
  for(const [cx,cz,n,R] of [[42.8,80.6,16,2.6],[44.6,79,8,1.4],[59,56.4,9,1.6],[58.6,66.4,8,1.5],[40,79,8,1.6]])for(let i=0;i<n;i++){const f=r()*6.283,d=R*Math.sqrt(r()),x=cx+cos(f)*d,z=cz+sin(f)*d;if(zrodloD(x,z)[0]<1||X.odDrogi(x,z)<1.6)continue;const y=ziemia(x,z);pr.push([x,y-.03,z,r()*6,.8+r()*.8,.75+r()*.4]);f0??=V(x,y+.25,z)}
  kepy(pr,lisc(),0xffffff,.1);
  const c=(es,pl,p,R,dal=16)=>p&&cele.push({es,pl,p,r:R,q:p,dal});c('la espadaña','pałka wodna',p0,.5);c('el junco','sitowie',t0,.6);c('el helecho','paproć',f0,.45);
  // głazy wapienne: przy źródle, nad brzegiem, na zboczu nad jeziorkiem
  for(const [x,z,s,d] of [[43.9,80.9,1.5,.2],[41.4,81.6,1.2,.2],[45.1,79.2,1.1,.1],[40.2,82,.9,.1],[44.9,77.6,.7,0],[26.8,62.3,.9,0],[28.2,57.6,.6,0],[45.8,66.6,1.1,.1],[47.9,64.9,.8,0],[31.4,51.9,.55,0],[43.6,51.4,.5,0],[49.4,69.6,1.6,.2],[53.6,68.4,1.3,.2],[22.2,75.9,.7,0],[35.4,80.3,.8,.1]]){const y=ziemia(x,z);if(s>.6||jezD(x,z)>-.5){glaz(r,x,y+s*.12+d,z,s);przeszkody.push({x,z,r:s*.85});for(let i=0;i<3;i++){const f=r()*6.283,e=s*(1.1+r()*.6),q=.12+r()*.2,X1=x+cos(f)*e,Z1=z+sin(f)*e;glaz(r,X1,ziemia(X1,Z1)+q*.1,Z1,q)}}}
  cele.push({es:'la roca caliza',pl:'skała wapienna',p:V(49.4,ziemia(49.4,69.6)+.8,69.6),r:1.3,q:V(49.4,ziemia(49.4,69.6)+.9,69.6),dal:40});
  // kamienie, po których przechodzi się przez strumyk
  for(let i=0;i<5;i++){const x=52.2+sin(i*2.1)*.16,z=strumyk(52.2)-1.7+i*.84,y=lustroS(x)+.10;w(macierz(x,y-.16,z,r()*6),()=>daj('skala',new THREE.CylinderGeometry(.30+r()*.05,.38,.34,9,2),0,0,0,0,(r()-.5)*.05,0,0xc9c2b2));podloga(x,y,z,.68,.86)}
  cele.push({es:'el vado',pl:'bród, przejście przez wodę',p:V(52.2,lustroS(52.2)+.1,strumyk(52.2)),r:.6,q:V(52.2,lustroS(52.2)+.2,strumyk(52.2)),dal:18});
  // lilie wodne
  let l0=null;for(let i=0;i<(dotyk?26:44);i++){const f=r()*6.283,x=33.5+cos(f)*3.6*Math.sqrt(r())+(i%3?0:9),z=61+sin(f)*3.6*Math.sqrt(r())+(i%3?0:1.5);if(jezD(x,z)>-1.1)continue;const s=.17+r()*.15,g=new THREE.CircleGeometry(s,16,.25,5.9);g.rotateX(-PI/2);daj('kolor',g,x,KRAS.woda+.014+r()*.006,z,r()*6,0,0,new THREE.Color(0x4f7a34).multiplyScalar(.75+r()*.5));
    if(i%5===0){const y=KRAS.woda+.03;for(let k=0;k<3;k++)for(let j=0;j<7;j++)w(macierz(x,y,z,j*.898+k*.4),()=>daj('kolor',new THREE.SphereGeometry(.05,7,5).scale(.45,.18,1.25),0,.02+k*.018,.055-k*.012,0,-.35-k*.32,0,k?0xfdf3f4:0xf2c6d2));daj('kolor',new THREE.SphereGeometry(.02,7,5),x,y+.05,z,0,0,0,0xf2c02e);l0??=V(x,y+.05,z)}}
  c('el nenúfar','lilia wodna',l0,.22,14);
  // błoto: gładkie, mokre łachy między kępami, ślady ptaków
  for(let i=0;i<9;i++){const f=r()*6.283,x=31+cos(f)*(4+r()*3.4),z=72.5+sin(f)*(3+r()*2.6),R=.5+r()*.6,g=new THREE.RingGeometry(.001,R,18,3);g.rotateX(-PI/2);const p=g.attributes.position;for(let q=0;q<p.count;q++){const a=p.getX(q),b=p.getZ(q),n=1+.22*sin(Math.atan2(b,a)*3+i);p.setXYZ(q,a*n,ziemia(x+a*n,z+b*n)+.028*(1.1-hypot(a,b)/R),b*n)}g.computeVertexNormals();daj('gladki',g,x,0,z,0,0,0,[0x4a3a28,0x54422c,0x3e3224][i%3]);if(!i){const y=ziemia(x,z);cele.push({es:'el barro',pl:'błoto',p:V(x,y+.05,z),r:.45,q:V(x,y+.1,z),dal:12})}}
  // stworzenia
  const n=(s,x,z,k,h=1)=>postaw(s,x,max(ziemia(x,z),KRAS.woda-.02)+.012,z,k,h);n('rana',29.6,64.2,1.2,1.2);n('rana',35.2,71.8,3.4);n('rana',27.4,70.4,.3,1.1);postaw('libelula',30.8,KRAS.woda+.75,65.8,1,1.2);postaw('libelula',44.6,KRAS.woda+.6,57.2,2.4,1.1);n('caracol',36.9,51.9,2);n('babosa',33.8,75.8,1);
}
/* kaczka: kadłub, szyja, dziób, ogon; pływa powoli po jeziorku */
function kaczka(kol,mala){return grupa(()=>w(macierz(0,0,0,0,0,0,mala?.5:1),()=>{const k=(s,a,b,c,x,y,z,kk)=>daj('gladki',new THREE.SphereGeometry(s,14,10).scale(a,b,c),x,y,z,0,0,0,kk);const [c,g,sz]=kol;k(.17,.78,.62,1.35,0,.075,0,c);k(.10,.7,.55,1.1,0,.13,-.20,c);daj('gladki',walec(.045,.065,.16,10),0,.21,.17,0,.25,0,sz);k(.072,.9,.95,1.1,0,.31,.20,g);daj('gladki',new THREE.SphereGeometry(.035,8,6).scale(.8,.38,1.6),0,.295,.285,0,.1,0,0xe0a020);for(const q of [-1,1]){k(.010,1,1,1,q*.048,.33,.238,0x120d0a);daj('gladki',new THREE.SphereGeometry(.12,10,8).scale(.30,.55,1.35),q*.115,.115,-.02,0,0,0,new THREE.Color(c).multiplyScalar(.72))}}))}
function kaczki_(){const K=[[[0x9a8468,0x2f6a48,0xf0ece0],0],[[0x9c7a52,0x8a6844,0x9c7a52],0],[[0xe0c050,0xe0c050,0xe0c050],1],[[0xdcb84a,0xdcb84a,0xdcb84a],1],[[0xe4c65c,0xe4c65c,0xe4c65c],1]];K.forEach(([k,m],i)=>{const g=kaczka(k,m);scena.add(g);kaczki.push({g,i,m})});cele.push({es:'el pato',pl:'kaczka',p:kaczki[1].g.position,r:.3,q:kaczki[1].g.position,dal:35},{es:'el patito',pl:'kaczątko',p:kaczki[3].g.position,r:.16,q:kaczki[3].g.position,dal:18})}
/* co klatkę: kaczki, jasność mgły; kto: miejsce patrzącego */
export function tykKrasu(t,jasno,wys){
  if(mgla){mgla.material.uniforms.uJ.value=jasno;mgla.material.uniforms.uP.value=wys||900}
  const S=u=>{const a=u*.045;return[37.5+cos(a)*5.2+sin(a*2.3)*1.2,60.5+sin(a)*3.3+cos(a*1.7)*.7]};
  for(const k of kaczki){const u=k.i<2?t+k.i*11:t+11-2.2*(k.i-1)*2.4,[x,z]=S(u),[a,b]=S(u+.4);k.g.position.set(x,KRAS.woda+.004+sin(t*1.7+k.i)*.008,z);k.g.rotation.set(sin(t*1.3+k.i*2)*.03,Math.atan2(a-x,b-z),sin(t*1.9+k.i)*.03)}
}
/* jak głośno słychać tu wodę: [siła, częstotliwość filtra] */
export function szumKrasu(p,y){if(p.x<10||p.x>120||p.z<20||p.z>110)return null;const wd=hypot(p.x-85.5,(y-LEJ.y)*.55,p.z-LEJ.z),wg=hypot(p.x-81.8,y-1,p.z-LEJ.z);let s=max(gl(46,6,wd)*.10,gl(17,2,wg)*.075),f=mix(620,1100,gl(30,6,wd));const st=p.x>47&&p.x<83?abs(p.z-strumyk(p.x)):99,zr=zrodloD(p.x,p.z)[0],m=max(gl(8,1,st)*.032,gl(9,1.5,zr)*.034);if(m>s){s=m;f=1500}return s>.001?[s,f]:null}
export const wJaskini=(x,z,y)=>x>60.5&&x<82&&abs(z-osJaskini(x))<polW(x)&&y<3;
export function krasowe(){const r=rng(60615);jaskinia(r);wody();brzeg(r);kaczki_()}
