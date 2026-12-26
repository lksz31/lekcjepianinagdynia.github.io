/* Mogot z bliska: jasny wapień, pionowe żłobki po deszczu, półki, brzuch wiszący nad wodą i nisza podcięta przez fale, a w niej nacieki.
   Wierzchołek to zwykły teren (mogot.js); tutaj są ściany, krzewy uczepione szczelin, sosny wygięte od wiatru, kamienne stopnie i małe skałki obok. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {MOGOT,MOSTEK,krzywizna,wierzch,naSciezce,sciezkaM} from './mogot.js';
import {glaz} from './krasowe.js';
const {THREE,V,kl,gl,mix,rng,fbm,w,macierz,daj,klocek,walec,slowo,scena,mat,cele,dotyk,przeszkody,pek,MORZE}=X,{sin,cos,PI,abs,hypot,min,max,pow}=Math;
const r=rng(8451),odc=(k,a=.12)=>new THREE.Color(k).multiplyScalar(1-a+r()*a*2),DOL=MORZE-2.2;
/* szum na ścianie: fa – ile zmian na promień skały, fy – ile na metr w pionie; bierze się ten bok, na który ściana patrzy */
const T=(a,y,fa,fy,o,z)=>{const s=sin(a),c=cos(a),k=gl(.35,.65,s*s),A=k<1?fbm(s*fa/8+5,y*fy/8+z*.13,8,o,z):0,B=k>0?fbm(c*fa/8+9,y*fy/8+z*.13+4,8,o,z+100):0;return A*(1-k)+B*k},
  rowek=(n,sz,p)=>pow(max(0,1-abs(n-.5)*sz),p);
/* ściana: a – kąt, t – 0 u góry, 1 pod wodą; zwraca promień w metrach. m – rozmiar skały (1 to duża) */
function promien(a,t,y,m=1){
  const ram=pow(gl(-.02,.30,t),.75),brzuch=ram*(2.0+(T(a,0,1.6,0,2,41)-.5)*3.4)*gl(1.35,.55,t),bul=(T(a,y,3.2,.13,3,47)-.5)*2.9*gl(.0,.16,t),
    szcz=rowek(T(a,y,2.7,.012,2,52),8,1.4)*1.9*gl(.03,.22,t),                                          // kilka głębokich szczelin od góry do dołu
    zl=rowek(T(a,y,13,.03,2,44),4.5,1.3)*.55*gl(.05,.16,t)+rowek(T(a,y,34,.05,2,45),4,1.2)*.17,           // żłobki po deszczu
    f=(y+T(a,0,2.4,0,2,46)*6)/5.1,i=Math.floor(f),pol=f-i,ws=gl(0,.55,1-pol)*gl(1,.90,1-pol)*1.05*gl(.38,.62,T(a,i*7,2.2,1,2,48))*gl(.04,.15,t),  // półki: każda wystaje dołem
    nisza=gl(.855,.925,t)*gl(1.05,.965,t)*1.5;
  return max(MOGOT.r+.42+.35*gl(0,.05,t)+.35*gl(.5,.95,t),MOGOT.r+.62+brzuch+bul+ws-szcz-zl-nisza+(T(a,y,26,.8,2,49)-.5)*.35)*m}
const barwy=(k,a,y,t,ny,wn)=>{const n=T(a,y,9,.5,3,61),s=gl(.50,.64,T(a,y,11,.035,3,62)),rd=gl(.52,.68,T(a,y,4.5,.10,3,63));
  k.setRGB(1.34,1.27,1.12).multiplyScalar(.74+.46*n);k.lerp(_k.setRGB(1.22,.80,.46),rd*.62);k.lerp(_k.setRGB(.40,.41,.42),s*.66*gl(.0,.10,t));         // rdzawe plamy i ciemne smugi po wodzie
  k.lerp(_k.setRGB(.46,.62,.24),gl(.34,.70,ny)*.85*gl(.9,.6,t));k.multiplyScalar(1-.30*wn);
  k.lerp(_k.setRGB(.30,.30,.22),gl(MORZE+2.3,MORZE+.5,y+n*1.4)*.85);k.lerp(_k.setRGB(.20,.27,.17),gl(MORZE+.7,MORZE-.1,y)*.8)},_k=new THREE.Color();
/* skała jako siatka: G(a) – wysokość brzegu u góry */
function sciany(cx,cz,G,m,nu,nv,ziarno,czubek){
  const P=[],K=[],U=[],I=[],k=new THREE.Color(),pkt=(i,j)=>{const a=i/nu*2*PI,kr=krzywizna(a+ziarno),gy=G(a);
    if(czubek&&j<=czubek){const u=j/czubek,q=promien(a+ziarno,.03,gy,m)*kr*u;return V(cx+sin(a)*q,gy+(1-pow(u,2.4))*m*5.2+(T(a+ziarno,j,5,.6,2,50)-.5)*m*6*u*(1-u),cz+cos(a)*q)}
    const jj=j-(czubek||0),nn=nv-(czubek||0);if(!czubek&&jj<2){const q=(jj?MOGOT.r+.30:MOGOT.r-.95)*kr;return V(cx+sin(a)*q,jj?gy+.10+(T(a,0,9,0,2,51)-.5)*.5:gy-.5,cz+cos(a)*q)}
    const t=(jj-(czubek?0:1.4))/(nn-(czubek?0:1.4)),y=mix(gy+(czubek?0:.02),DOL,t),q=promien(a+ziarno,t,y+ziarno*3,m)*kr;return V(cx+sin(a)*q,y,cz+cos(a)*q)};
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=pkt(i%nu,j);P.push(p.x,p.y,p.z);U.push(i/nu*8,p.y*.1);if(i<nu&&j<nv){const q=j*(nu+1)+i;I.push(q,q+nu+1,q+1,q+nu+1,q+nu+2,q+1)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  const N=g.attributes.normal,n=V();for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu;n.set(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,n.x,n.y,n.z);N.setXYZ(b,n.x,n.y,n.z)}
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=j*(nu+1)+i,a=i%nu/nu*2*PI+ziarno,y=P[q*3+1],pro=hypot(P[q*3]-cx,P[q*3+2]-cz),l=max(0,j-3)*(nu+1)+i,wyz=hypot(P[l*3]-cx,P[l*3+2]-cz);barwy(k,a,y,j/nv,N.getY(q),gl(.05,.9,wyz-pro)+gl(-.2,-.75,N.getY(q))*.5);K.push(k.r,k.g,k.b)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));const o=new THREE.Mesh(g,mat.skala);o.castShadow=o.receiveShadow=true;scena.add(o);return{pkt,g,P,N,nu,nv}}
/* kępa liści uczepiona skały */
const kepa=(rodz,p,nx,nz,s,ile=5)=>{for(let i=0;i<ile;i++)pek(rodz,p.x+(r()-.5)*s*.9+nx*s*.25,p.y+(r()-.35)*s*.6,p.z+(r()-.5)*s*.9+nz*s*.25,nx+(r()-.5)*.8,.6+r()*.6,nz+(r()-.5)*.8,s*(.55+r()*.5),.62+r()*.45)};
/* sosna wygięta od wiatru, który wieje od morza: pień kładzie się w stronę lądu */
function sosna(x,z,h,k,dy=0){const y0=W.ziemia(x,z)-.1+dy,u=sin(k),v=cos(k),C=new THREE.CatmullRomCurve3([V(x,y0,z),V(x+u*h*.06,y0+h*.35,z+v*h*.06),V(x+u*h*.28,y0+h*.70,z+v*h*.28),V(x+u*h*.62,y0+h*.93,z+v*h*.62)]);
  const g=new THREE.TubeGeometry(C,14,1,8),p=g.attributes.position,o=V();for(let i=0;i<p.count;i++){const t=(i/9|0)/14,c=C.getPointAt(min(1,t));o.fromBufferAttribute(p,i).sub(c).multiplyScalar(h*mix(.055,.018,t)*(1+.18*sin(i*2.1+t*9)));p.setXYZ(i,c.x+o.x,c.y+o.y,c.z+o.z)}g.computeVertexNormals();daj('kora',g,0,0,0,0,0,0,0x9a8470);
  for(const [t,s,d] of [[.62,.75,.3],[.80,.95,.5],[.97,1.05,.4]]){const c=C.getPointAt(t);for(let i=0;i<(dotyk?16:28);i++){const a=r()*6.283,q=pow(r(),.6)*s*h*.26;pek('sosna',c.x+cos(a)*q+u*d*.4,c.y+(r()-.25)*h*.13+.10,c.z+sin(a)*q+v*d*.4,cos(a)*.5+u*.3,.9,sin(a)*.5+v*.3,.52+r()*.3,.66+r()*.42)}}return C.getPointAt(.9)}
/* ściana po wewnętrznej stronie ścieżki: od kamiennych stopni aż po trawę na wierzchołku. Nad głową trochę się wybrzusza, niżej nie wchodzi na drogę */
function scianaSciezki(){const nu=dotyk?150:260,nv=dotyk?11:20,P=[],K=[],U=[],I=[],k=new THREE.Color(),wys=[];
  const pkt=(i,j)=>{const t=-.03+.975*i/nu,[px,pz,,]=naSciezce(max(0,t)),a=t*5.62,q0=(t<0?hypot(...[naSciezce(0)[0]-MOGOT.x,naSciezce(0)[1]-MOGOT.z]):hypot(px-MOGOT.x,pz-MOGOT.z))-.93,S=q=>[MOGOT.x+sin(a)*q,MOGOT.z+cos(a)*q],y0=W.ziemia(...S(q0+.5))-.25,y1=W.ziemia(...S(q0-1.25))+.07,h=max(.05,y1-y0);wys[i]=h;
    if(j===nv){const [x,z]=S(q0-1.75);return V(x,W.ziemia(x,z)-.30,z)}const v=j/(nv-1),y=mix(y0,y1+(T(a,3,9,0,2,51)-.5)*.35*gl(.6,2,h),v),nad=gl(1.7,2.5,y-y0),
    b=((T(a,y,5.5,.55,3,81)-.45)*1.5+rowek(T(a,y,8,.05,2,82),5,1.3)*-.75+(T(a,y,24,1.4,2,83)-.5)*.35)*sin(PI*min(1,v*1.02))*gl(.5,2.2,h),pl=gl(0,.6,1-((y*.62+T(a,0,4,0,2,84)*3)%1))*.30*gl(.8,2.4,h)*gl(.1,.3,v)*gl(1,.8,v),
    q=q0-1.05*pow(v,2.3)+min(b+pl,mix(.10,.62,nad));const [x,z]=S(max(q,q0-1.05*pow(v,1.5)-.16));return V(x,y,z)};
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=pkt(i,j);P.push(p.x,p.y,p.z);U.push(i/nu*9,p.y*.12);if(i<nu&&j<nv){const q=j*(nu+1)+i;I.push(q,q+1,q+nu+1,q+nu+1,q+1,q+nu+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const N=g.attributes.normal;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=j*(nu+1)+i,a=(-.03+.975*i/nu)*5.62,gora=min(nv-1,j+3)*(nu+1)+i,cien=hypot(P[gora*3]-MOGOT.x,P[gora*3+2]-MOGOT.z)-hypot(P[q*3]-MOGOT.x,P[q*3+2]-MOGOT.z);barwy(k,a,P[q*3+1],.4,N.getY(q)*.8,gl(-.15,.6,cien)*.9+gl(.12,0,j/nv)*.5);K.push(k.r,k.g,k.b)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));const o=new THREE.Mesh(g,mat.skala);o.castShadow=o.receiveShadow=true;scena.add(o);
  // z krawędzi zwisają pnącza, w szczelinach trzymają się małe kępy
  for(let n=0;n<(dotyk?26:64);n++){const i=r()*nu|0,h=wys[i];if(h<1)continue;const a=(-.03+.975*i/nu)*5.62,gorna=r()<.62,j=gorna?nv-1:2+r()*(nv-5)|0,q=(j*(nu+1)+i)*3,x=P[q]+sin(a)*.08,y=P[q+1],z=P[q+2]+cos(a)*.08;if(!gorna&&(y-W.ziemia(x+sin(a)*.8,z+cos(a)*.8)<1.6||N.getY(q/3)<.1))continue;const l=gorna?2+r()*min(7,(h-.6)*3)|0:2;for(let m=0;m<l;m++)pek(r()<.12?'lawenda':'dab',x+(r()-.5)*.35,y+.06-m*.27,z+(r()-.5)*.35,sin(a),.35,cos(a),(gorna?.46:.34)*(1-m/l*.45),.55+r()*.4)}}
export function mogot(){
  const kr=a=>{const q=(MOGOT.r-.15)*krzywizna(a);return wierzch(MOGOT.x+sin(a)*q,MOGOT.z+cos(a)*q)},D=sciany(MOGOT.x,MOGOT.z,kr,1,dotyk?170:330,dotyk?72:128,0);
  // dwie mniejsze skałki, które oderwały się od brzegu dawno temu
  const S1=sciany(170.5,-77.5,()=>-14.5,.29,dotyk?40:64,dotyk?26:40,2.3,6),S2=sciany(130.8,-92.5,()=>-19.5,.21,dotyk?36:56,dotyk?20:30,4.1,5);
  // zwalone bloki u stóp, częściowo pod wodą
  for(let i=0;i<13;i++){const a=.5+i*.49+r()*.3,q=(12.6+r()*2.8)*krzywizna(a),s=.55+r()*r()*1.5;glaz(r,MOGOT.x+sin(a)*q,MORZE-.35+r()*.35,MOGOT.z+cos(a)*q,s,0xc8c2b0,.7)}
  // nacieki pod okapem niszy i pod półkami: tam, gdzie woda długo ciekła po skale
  const n=V(),ile=dotyk?60:120;for(let i=0;i<ile;i++){const u=r()*D.nu|0,j0=D.nv*(.80+r()*.075)|0,p=D.pkt(u,j0),a=u/D.nu*2*PI,l=.25+r()*r()*1.5,q=.05+l*.075;daj('skala',new THREE.ConeGeometry(q,l,6,3).rotateX(PI),p.x-sin(a)*(.15+r()*.25),p.y-l*.42,p.z-cos(a)*(.15+r()*.25),r()*6,(r()-.5)*.1,0,odc(0xe4dac4,.14))}
  // krzewy i kępy uczepione półek
  let nr=0;for(let i=0;i<9000&&nr<(dotyk?150:430);i++){const u=r()*D.nu|0,j=2+pow(r(),2.1)*D.nv*.80|0,q=j*(D.nu+1)+u,a=u/D.nu*2*PI,t=j/D.nv;if(D.N.getY(q)<(t<.17?-.2:.24)||T(a,t*40,2.6,.12,2,70)<(t<.17?.40:.50))continue;const p=V(D.P[q*3],D.P[q*3+1],D.P[q*3+2]);if(p.y<MORZE+4||abs(p.x-MOSTEK.x)<1.9&&p.z>MOGOT.z+6&&p.y>4)continue;const s=(.55+r()*.8)*(t<.2?1.25:1);kepa(['dab','oliwka','dab','dab','sosna'][r()*5|0],p,sin(a),cos(a),s,dotyk?3:5);nr++;
    // pnącza zwisające z półek
    if(r()<.16&&!dotyk)for(let l=0,n=4+r()*7|0;l<n;l++)pek('dab',p.x+sin(a)*.22+(r()-.5)*.25,p.y-.25-l*.30,p.z+cos(a)*.22+(r()-.5)*.25,sin(a),.2,cos(a),.34*(1-l/n*.5),.55+r()*.3)}
  // wierzchołek: zarośla na zboczu między ścieżką a brzegiem, żadnego na drodze
  for(let i=0,m=0;i<2600&&m<(dotyk?60:150);i++){const a=r()*6.283,q=(5.6+r()*5.2)*krzywizna(a),x=MOGOT.x+sin(a)*q,z=MOGOT.z+cos(a)*q,d=sciezkaM(x,z)[0];if(d<1.7||hypot(x-MOGOT.x,z-MOGOT.z)<7.2&&r()<.93||hypot(x-MOSTEK.x,z-MOSTEK.b)<2.6)continue;const p=V(x,W.ziemia(x,z)+.12,z),s=(.45+r()*.6)*gl(1.5,2.4,d)+.15;kepa(['dab','oliwka','dab','lawenda','dab'][r()*5|0],p,sin(a)*.5,cos(a)*.5,s,dotyk?4:7);m++}
  /* powyginane sosny: jedna przy mostku, dwie od strony morza */
  const so=[[2.62,8.9,3.6],[4.15,9.3,3.0],[5.75,9.7,2.7]].map(([a,q,h])=>{const k=krzywizna(a);return sosna(MOGOT.x+sin(a)*q*k,MOGOT.z+cos(a)*q*k,h,.35+r()*.5)});cele.push({es:'el pino',pl:'sosna',p:so[0],r:.9,q:so[0].clone().add(V(0,.5,0)),dal:70});
  // kamienne stopnie na ścieżce: płaskie płyty, szersze od strony skały, wytarte
  {const N=46;for(let i=0;i<N;i++){const [x,z,y,a]=naSciezce(.03+.94*i/(N-1)),g=new THREE.CylinderGeometry(.62,.66,.13,7,1).scale(1.12,1,.62),p=g.attributes.position;for(let j=0;j<p.count;j++){const e=1+.12*sin(p.getX(j)*7+i*2.1)*cos(p.getZ(j)*6+i);p.setXYZ(j,p.getX(j)*e,p.getY(j),p.getZ(j)*e)}g.computeVertexNormals();daj('skala',g,x+(r()-.5)*.12,W.ziemia(x,z)-.015+r()*.012,z+(r()-.5)*.12,a+(r()-.5)*.25,(r()-.5)*.03,(r()-.5)*.04,odc(0xd8d0bc,.12))}}
  scianaSciezki();
  // kamienie na skraju ścieżki
  for(let i=0;i<34;i++){const t=.04+r()*.92,[x,z,,a]=naSciezce(t),e=1.12+r()*.35,s=.12+r()*r()*.30,X_=x+sin(a)*e,Z_=z+cos(a)*e;glaz(r,X_,W.ziemia(X_,Z_)+s*.12,Z_,s,0xd6cfbc,.7)}
  cele.push({es:'el mogote',pl:'mogot: stroma skała wapienna, która została, gdy reszta się rozpuściła',p:V(MOGOT.x,-6,MOGOT.z),r:9,q:V(MOGOT.x,-4,MOGOT.z+13),dal:260,duzy:1},{es:'el acantilado',pl:'klif, urwisko nad morzem',p:V(MOSTEK.x+9,-3,-60),r:4,q:V(MOSTEK.x+9,-1,-61),dal:90});
  for(const [S,x,y,z] of [[S1,170.5,-16,-77.5],[S2,130.8,-20,-92.5]])cele.push({es:'la roca',pl:'skała',p:V(x,y,z),r:2.6,q:V(x,y+3,z),dal:120})}
