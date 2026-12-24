/* Kaskada w ścianie kanionu: jedna ciągła woda od krawędzi do rzeki. Pod nią stoi osobna, gęsta skała (martwica wapienna) z misami i okrągłymi progami;
   woda trzyma się skały, dzieli się na sznury, pieni tam, gdzie uderza, i zwalnia w misach. Liczby (przekrój, oś) są w dorzecze.js. */
import * as X from './silnik.js';
import {ziemia} from './swiat.js';
import {glaz,kepy,kepa,paproc} from './krasowe.js';
import {KASK,osK} from './dorzecze.js';
const {THREE,V,kl,gl,mix,rng,fbm,scena,mat,cele,dotyk,wstrzyk,czas,te}=X,{sin,cos,PI,hypot,min,max,abs}=Math;
let mgla=null;
/* rzędy od góry do dołu: x na osi, skała, lustro, szerokości, spadek 0–1, piana 0–1, droga */
function rzedy(){
  const S=KASK,n=S.length,c=[0],k=q=>hypot(1,osK(q)[1]);for(let i=1;i<n;i++)c.push(c[i-1]+hypot((S[i][0]-S[i-1][0])*k(S[i][0]),S[i][1]-S[i-1][1]));
  const nach=(i,j)=>{const a=max(0,i-1),b=min(n-1,i+1);return(S[b][j]-S[a][j])/(c[b]-c[a])},R=[],kr=dotyk?.40:.20;
  for(let i=0;i<n-1;i++){const d=c[i+1]-c[i],m=max(1,Math.round(d/kr));for(let e=0;e<m+(i===n-2?1:0);e++){const t=e/m,t2=t*t,t3=t2*t,h=j=>(2*t3-3*t2+1)*S[i][j]+(t3-2*t2+t)*nach(i,j)*d+(3*t2-2*t3)*S[i+1][j]+(t3-t2)*nach(i+1,j)*d,l=j=>mix(S[i][j],S[i+1][j],t),a=S[i][2],b=S[i+1][2];
    R.push({p:l(0)*.5+h(0)*.5,y:l(1)*.45+h(1)*.55,l:a!==null&&b!==null?l(2):null,b:l(3)*1.22,w:l(4),o:l(5),c:c[i]+d*t,s:0,f:0,al:1})}}
  // normalna w przekroju: jak bardzo skała patrzy w dół strumienia, a jak bardzo w górę
  R.forEach((q,i)=>{const a=R[max(0,i-2)],b=R[min(R.length-1,i+2)],dp=(a.p-b.p)*k(q.p),dy=b.y-a.y,h=hypot(dp,dy)||1;q.np=-dy/h;q.ny=dp/h});
  // lustra: skała poniżej lustra następnej misy jest już pod wodą
  let L=null;for(let i=R.length-1;i>=0;i--){const q=R[i];if(q.l!==null)L=q.l;else if(q.y+.05<L){q.l=L;q.pod=1}}
  // spadek i piana
  R.forEach((q,i)=>{if(q.l===null)q.s=1;else{let d=9;for(let j=i;j>=0&&q.p-R[j].p>-2.6;j--)if(R[j].l===null&&R[j].y>q.l){d=(R[j].p-q.p)*k(q.p);break}q.f=d<9?gl(q.l<-19?2.6:1.5,.1,d):0}});
  for(let e=0;e<3;e++){const s=R.map(q=>q.s);R.forEach((q,i)=>{q.s=(s[max(0,i-1)]+s[i]*2+s[min(R.length-1,i+1)])/4})}
  const A=R[0].c,B=R.at(-1).c;for(const q of R)q.al=gl(0,.7,q.c-A)*gl(0,1.1,B-q.c);return R}
const cof=t=>min(1.6,t*t/4.84);
export function kaskada(){
  const r=rng(94094),R=rzedy(),N=dotyk?16:34,M=dotyk?8:14,skos=q=>{const [z,s]=osK(q.p),L=hypot(1,s);return{x:q.p,z,u:-1/L,v:-s/L}};
  /* punkt: q – rząd, t – ile metrów w bok, od – odsunięcie od skały, zn – ile drobnych fałdów */
  const garb=(q,t)=>(fbm(t/15+.37,q.c/46+.1,14,3,61)-.5)*mix(.25,1.15,q.s),fald=(q,t)=>(fbm(t/7+.2,q.c/60+.3,16,3,62)-.5)*mix(.18,.62,q.s)+(fbm(t/10,q.c/16,18,2,63)-.5)*.22;
  const punkt=(q,t,y,od)=>{const o=skos(q),b=-q.o*cof(t)+q.np*od;return[o.x+o.u*b-o.v*t,y+q.ny*od,o.z+o.v*b+o.u*t]};
  // ujemne t to północ albo południe zależnie od osi; znak nie ma znaczenia, bo skała jest nierówna po obu stronach
  const skala=(q,t)=>{const a=abs(t),e=gl(.50,1,a/q.b+(fbm(q.c/30+(t>0?.5:0),.3,14,2,66)-.5)*.34*gl(1,.8,a/q.b));let y=q.y;if(q.l!==null&&!q.pod)y+=max(0,q.l+.20+fald(q,t)*.5-y)*gl(q.w*.74,q.w+.32,a);
    const P=punkt(q,t,y,garb(q,t)+fald(q,t)-q.s*.22*Math.pow(max(0,a-q.w*.9),2));/* brzeg skały wchodzi w ścianę: w bok, tam gdzie teren idzie w górę */if(e>0){const o=skos(q),x=P[0]-o.u*.45,z=P[2]-o.v*.45,gx=(ziemia(x+.4,z)-ziemia(x-.4,z))/.8,gz=(ziemia(x,z+.4)-ziemia(x,z-.4))/.8,h=hypot(gx,gz)||1,g=.75*gl(.5,1.6,h)/h;return[mix(P[0],x+gx*g,e),mix(P[1],ziemia(x,z)-.35,e),mix(P[2],z+gz*g,e),e]}P.push(0);return P};
  const siatka=(p,ix,w)=>{for(let i=1;i<R.length;i++)for(let j=1;j<=w;j++){const c=i*(w+1)+j,b=c-w-1;ix.push(b-1,b,c-1,b,c,c-1)}};
  {const p=[],k=[],ix=[],K=new THREE.Color(),A=new THREE.Color(),B=new THREE.Color();
    for(const q of R)for(let j=0;j<=N;j++){const t=(j/N*2-1)*q.b,a=abs(t),P=skala(q,t);p.push(P[0],P[1],P[2]);
      const n=fbm(t/9+.6,q.c/22,15,3,64),n2=fbm(t/5,q.c/40+.4,15,2,65),pas=.5+.5*sin(P[1]*1.05+n*5);
      A.setRGB(1.18,.55,.24).lerp(B.setRGB(1.30,.90,.46),gl(.25,.75,pas));K.setRGB(1.16,.88,.56).multiplyScalar(.72+n*.5);K.lerp(A,gl(.24,.58,a/q.b+(n2-.5)*.6));
      // mokra skała jest ciemna; mech rośnie tam, gdzie pryska
      const mo=gl(q.w+.55,q.w*.5,a+(n-.5)*1.2);K.lerp(B.setRGB(.56,.40,.25),mo*mix(.5,.8,q.s));K.lerp(B.setRGB(.36,.56,.10).multiplyScalar(.7+n*.8),gl(.50,.62,n2+.07*gl(1.2,0,abs(a-q.w-.1)))*gl(q.w+1.5,q.w+.3,a+(n-.5))*.85);
      if(q.l!==null&&P[1]<q.l)K.lerp(B.setRGB(.44,.56,.44),gl(0,.35,q.l-P[1])*.8);
      k.push(K.r,K.g,K.b)}
    siatka(p,ix,N);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(k,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,mat.skala);m.castShadow=m.receiveShadow=true;scena.add(m)}
  mat.kaskada=wstrzyk(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.35,transparent:true,side:THREE.DoubleSide}),s=>{s.uniforms.uC=czas;s.uniforms.uW={value:te.woda.normalMap};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aP;attribute vec3 aM;varying vec4 vP;varying vec3 vM,vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=aP;vM=aM;vQ=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vP;varying vec3 vM,vQ;uniform float uC;uniform sampler2D uW;').replace('#include <color_fragment>',`float k=abs(vP.x),v=vP.y,sp=vP.z,pf=vP.w,m=vM.x+vM.z*3.7;
      float sz=texture2D(uW,vec2(m*.085+.02*sin(v*.6)+.31,v*.012+.2)).x*.6+texture2D(uW,vec2(m*.21+.03*sin(v*.8),v*.02+.6)).y*.4,sw=smoothstep(.462,.505,sz+(1.-k*k)*.045-.012);
      float a1=texture2D(uW,vec2(m*.42+.03*sin(v*.9),v*.10-uC*.46)).x,a2=texture2D(uW,vec2(m*.95+.4,v*.19-uC*.80)).y,a3=texture2D(uW,vec2(m*.15+.7,v*.045-uC*.25)).x;
      float bi=smoothstep(.462,.548,a1*.45+a2*.35+a3*.2),br=1.-smoothstep(.62,.98,k+(a2-.5)*1.1+(sz-.5)*1.3);
      vec3 cs=mix(vec3(.36,.62,.70),vec3(1.02,1.06,1.07),bi);float as=br*mix(sw,1.,.35*pf)*mix(.58,.97,bi);
      vec2 q=vQ.xz;float p1=texture2D(uW,q*.34+uC*vec2(-.055,.02)).x*.55+texture2D(uW,q*.83-uC*vec2(.05,.07)).y*.45,pi=smoothstep(.575-pf*.15,.63-pf*.13,p1);
      vec3 cp=mix(mix(vec3(.13,.47,.46),vec3(.34,.68,.64),pf*.6),vec3(1.1,1.13,1.12),pi*(.35+.65*pf));float ap=mix(.80,.97,max(pi,pf*.6));
      float kr=smoothstep(.25,.75,sp);diffuseColor.rgb=mix(cp,cs,kr);diffuseColor.a=mix(ap,as,kr)*vM.y;if(diffuseColor.a<.16)discard;`)
      .replace('#include <normal_fragment_maps>',`vec2 fq=texture2D(uW,q*.23+uC*vec2(-.05,.01)).xy+texture2D(uW,q*.52-uC*vec2(.03,.06)).xy-1.;vec3 ng=normalize((viewMatrix*vec4(normalize(vec3(fq.x*1.1,1.2,fq.y*1.1)),0.)).xyz);normal=normalize(mix(ng,normalize(normal*.9+ng*.8),sp));`)});
  // woda: warstwa przy skale i druga, węższa, która odrywa się od progu
  const woda=(od,sz,nr)=>{const p=[],a=[],m=[],ix=[];for(const q of R)for(let j=0;j<=M;j++){const k=j/M*2-1,W=q.l!==null&&!nr?q.w+.34:q.w*sz,t=k*W+(nr?.22*sin(q.c*.35):0);let y=q.y;const P=punkt(q,t,y,garb(q,t)*.92+od*mix(.8,1,q.s));if(q.l!==null){const o=skos(q),b=-q.o*cof(t);P[0]=mix(P[0],o.x+o.u*b-o.v*t,1-q.s);P[1]=q.pod?q.l+.03:mix(max(P[1],q.l),q.l+.02,1-q.s*.5);P[2]=mix(P[2],o.z+o.v*b+o.u*t,1-q.s)}
      p.push(...P);a.push(k,q.c,q.s,q.f);m.push(t,nr?gl(.72,1,q.s):q.al,nr)}siatka(p,ix,M);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aP',new THREE.Float32BufferAttribute(a,4));g.setAttribute('aM',new THREE.Float32BufferAttribute(m,3));g.setIndex(ix);g.computeVertexNormals();const o=new THREE.Mesh(g,mat.kaskada);o.receiveShadow=true;o.renderOrder=2+nr;scena.add(o)};
  woda(.13,1,0);woda(.34,.58,1);
  // miejsca, w które uderza woda
  const st=[];R.forEach((q,i)=>{if(i&&q.l!==null&&R[i-1].l===null&&R[i-1].y>q.l){const o=skos(q);st.push({x:o.x+o.u*.15,y:q.l,z:o.z+o.v*.15,w:q.w,l:q.l})}});
  // mgła wodna przy każdym uderzeniu, największa na samym dole
  {const n=dotyk?34:78,po=new Float32Array(n*3),a=new Float32Array(n*4),b=new Float32Array(n*4);for(let i=0;i<n;i++){const q=st[i%2?st.length-1:i/2%st.length|0],k=q.l<-19?1.5:.75;a.set([r(),r(),r(),r()],i*4);b.set([q.x,q.y,q.z,k],i*4)}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(po,3));G.setAttribute('aO',new THREE.BufferAttribute(a,4));G.setAttribute('aS',new THREE.BufferAttribute(b,4));
    mgla=new THREE.Points(G,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uC:czas,uP:{value:900},uJ:{value:1}},vertexShader:'attribute vec4 aO,aS;uniform float uC,uP;varying float vA,vS;void main(){float t=fract(uC*(.12+aO.x*.14)+aO.y),a=aO.z*6.283,k=aS.w;vec3 p=aS.xyz+vec3(cos(a)*(.3+t*1.5)*k-t*.5*k,.1+t*(.4+aO.w*1.5)*k,sin(a)*(.5+t*1.4)*k);vA=sin(t*3.14159)*(.10+.14*aO.w);vS=aO.x*7.;vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(360.,uP*(.45+t*1.25)*k/-q.z);}',
      fragmentShader:'uniform float uJ;varying float vA,vS;void main(){vec2 p=gl_PointCoord*2.-1.;float k=atan(p.y,p.x),r=length(p)*(1.+.16*sin(k*3.+vS)+.10*sin(k*7.-vS*2.));float a=smoothstep(1.,.15,r)*vA;if(a<.004)discard;gl_FragColor=vec4(vec3(.94,.97,.98)*uJ,a);}'}));mgla.frustumCulled=false;mgla.renderOrder=6;scena.add(mgla)}
  // paprocie i trawa trzymają się wilgotnych brzegów mis
  const pr=[],mo=[],misy=R.filter(q=>q.l!==null&&!q.pod&&q.l>-19&&q.p<130.4);
  for(let i=0;i<(dotyk?26:64);i++){const q=misy[r()*misy.length|0],t=(r()<.5?-1:1)*(q.w+.45+r()*1.0),P=skala(q,t);if(P[3]>.75)continue;(i%3?pr:mo).push([P[0],P[1]-.04,P[2],r()*6,.55+r()*.75,.75+r()*.45])}
  kepy(pr,paproc(r),0xffffff,.101);kepy(mo,kepa(r,14,.42,.008,0,0x44601f,0x9ab04c),0xffffff,.161);
  // głazy: na brzegach mis i dookoła kipieli, tam gdzie odpada skała
  for(const q of [R.find(q=>q.p<128.9),R.find(q=>q.p<126.1),R.find(q=>q.p<123.2),R.find(q=>q.p<121.9),R.find(q=>q.p<118.3)])for(const s of [-1,1]){const t=s*(q.w+.45+r()*.35),P=skala(q,t),g=.26+r()*.30;glaz(r,P[0],P[1]+g*.12,P[2],g,0xf2d2a4,.75)}
  for(let i=0;i<13;i++){const f=-2.3+i*.385+(r()-.5)*.2,d=3.2+r()*1.1,x=114.2+cos(f)*d*1.05,z=79+sin(f)*d,g=.24+r()*r()*(abs(f)<1.5?.75:.26);if(x<112.4&&abs(z-78.4)<1.9||ziemia(x,z)>-18.7||[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>ziemia(x+a*(g+.5),z+b*(g+.5))-ziemia(x,z)>.55))continue;glaz(r,x,ziemia(x,z)+g*.15,z,g,0xf2d2a4,.72);if(g>.45)X.przeszkody.push({x,z,r:g*.85,y:ziemia(x,z)})}
  const c=(es,pl,x,y,z,R,dal,o={})=>cele.push({es,pl,p:V(x,y,z),r:R,q:V(x-.3,y+.4,z),dal,...o}),Z=x=>osK(x)[0];
  c('la cascada','wodospad, kaskada',124.7,-5.6,Z(124.7),2.3,170);c('la cascada','wodospad, kaskada',116.6,-16.8,Z(116.6),2.3,170);
  c('la poza','głęboka misa z wodą w skale',122.8,-8.3,Z(122.8),1.7,60);c('la espuma','piana',st.at(-1).x-.4,-19.6,st.at(-1).z,1.3,34);
  return st}
export function tykKaskady(jasno,wys){if(mgla){mgla.material.uniforms.uJ.value=jasno*(.35+.65*jasno);mgla.material.uniforms.uP.value=wys||900}}
