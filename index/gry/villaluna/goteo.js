/* Jaskinia, w której kapie: na końcu większych nacieków zbiera się kropla, robi się ciężka, spada i pluska tam, gdzie naprawdę doleci – w strumyk,
   w kałużę, na czubek stalagmitu albo na skałę. Kręgi, bryzgi i dźwięk biorą się z tej samej chwili. Skała jest mokra: spływa po niej cienka błona wody. */
import * as X from './silnik.js';
import {DX,DZ,ziemia,scena} from './kras-plac.js';
const {THREE,V,gl,mix,kl,rng,fbm,mat,czas,wstrzyk,dotyk,daj,cele}=X,{sin,cos,PI,abs,min,max,hypot,sqrt,floor}=Math;
/* [x, y czubka, z, długość nacieku, y miejsca, w które trafia kropla, co tam jest: 0 skała, 1 woda] */
export const SOPLE=[];
/* pod ziemią w mokrej skale odbijają się lampy, a nie niebo z zewnątrz */
const bezNieba=(s,ile)=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
#if defined(RE_IndirectSpecular)
radiance*=${ile.toFixed(2)};
#endif`)};
/* mokra odmiana skały: ciemniejsza, z błyszczącymi zaciekami, po których bardzo powoli schodzi woda */
export function mokraSkala(){if(mat.mokra)return;const m=mat.skala.clone(),baza=mat.skala.onBeforeCompile;mat.mokra=wstrzyk(m,s=>{baza(s);s.uniforms.uC=czas;
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform float uC;float hM(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float nM(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hM(i),hM(i+vec2(1,0)),f.x),mix(hM(i+vec2(0,1)),hM(i+1.),f.x),f.y);}`)
   .replace('#include <roughnessmap_fragment>',`float nY=abs(normalize(vNs).y),uM=vSw.x*.83+vSw.z*.71+vSw.y*.12*nY;
float wM=smoothstep(.40,.66,nM(vec2(uM*1.7,vSw.y*.30))*.62+nM(vec2(uM*5.3+3.,vSw.y*.55+7.))*.38+.10*nY);
diffuseColor.rgb*=mix(1.02,.58,wM);float roughnessFactor=mix(.80,.17,wM);`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float a=nM(vec2(uM*9.,vSw.y*1.6+uC*.33)),b=nM(vec2(uM*9.+.35,vSw.y*1.6+uC*.33)),c=nM(vec2(uM*9.,vSw.y*1.6+.35+uC*.33));normal=normalize(mix(normal,normalize(vNormal)*(gl_FrontFacing?1.:-1.),wM*.72)+(vec3(a-b,a-c,0.))*.55*wM);}`);bezNieba(s,.10)});
  /* podziemne jezioro też nie odbija łąki ani nieba, tylko ciemne sklepienie */{const p=mat.podziemne,b=p.onBeforeCompile;p.onBeforeCompile=s=>{b(s);bezNieba(s,.10)};p.customProgramCacheKey=()=>'podziemne'}
  mat.szybaKaluzy=wstrzyk(new THREE.MeshStandardMaterial({color:0x1d160f,roughness:.05}),s=>bezNieba(s,.10))}
const CZEKA=2.6,G=9.8;let kr=null,br=null,kg=null,L=[],ostatnie=0;
/* wspólny początek: gdzie jest kropla i ile czasu minęło, odkąd upadła */
const START=`attribute vec4 aK,aT;uniform float uC;float hK(float n){return fract(sin(n*12.9898)*43758.5453);}
void chwila(out float u,out float tf,out float h){u=mod(uC+aT.y,aT.x);h=aK.y-aK.w;tf=sqrt(max(.01,2.*h/9.8));u-=aT.x-${CZEKA.toFixed(1)};}`;
const mater=(v,f,o={})=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uC:czas,uJ:{value:1}},vertexShader:START+v,fragmentShader:'uniform float uJ;'+f,...o});
const powiel=(geo,m,n,rz)=>{const g=new THREE.InstancedBufferGeometry();g.index=geo.index;for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);const K=new Float32Array(L.length*n*4),T=new Float32Array(L.length*n*4);L.forEach((q,i)=>{for(let j=0;j<n;j++){K.set([q.x,q.y,q.z,q.d],(i*n+j)*4);T.set([q.T,q.f,q.w,j+i*7.3],(i*n+j)*4)}});g.setAttribute('aK',new THREE.InstancedBufferAttribute(K,4));g.setAttribute('aT',new THREE.InstancedBufferAttribute(T,4));g.instanceCount=L.length*n;const q=new THREE.Mesh(g,m);q.frustumCulled=false;q.renderOrder=rz;q.visible=false;X.scena.add(q);return q};
/* mapa: czyste miejsca na kałuże; suche(x,z) – czy to podłoga jaskini, a nie strumyk, jeziorko albo ściana */
export function goteo(suche,swiatla=[]){const r=rng(60600),l=SOPLE.slice().sort((a,b)=>b[3]-a[3]),blisko=(q,m)=>L.some(o=>hypot(o.x-q[0],o.z-q[2])<m);
  /* najpierw nad wodą, tam widać kręgi, potem największe; krople nie idą gęsto obok siebie */
  for(const q of [...l.filter(q=>q[5]),...l.filter(q=>!q[5])]){if(L.length>=(dotyk?22:46))break;if(q[1]-q[4]<.7||blisko(q,q[5]?.8:.7)||q[5]&&L.length>(dotyk?7:15))continue;L.push({x:q[0],y:q[1],z:q[2],d:q[4]+.012,w:q[5],sop:q[3],T:6.5+r()*r()*24,f:r()*20,n:-1})}
  /* tam, gdzie krople padają na płaskie dno, stoją kałuże */
  const kal=[];for(const q of L){if(q.w||q.d-ziemia(q.x,q.z)>.06||!suche(q.x,q.z)||kal.length>=(dotyk?7:14))continue;const R=.24+r()*.34,f0=r()*9;let zly=0,lo=9,hi=-9;for(let i=0;i<10;i++){const a=i*.628,y=ziemia(q.x+cos(a)*R,q.z+sin(a)*R);lo=min(lo,y);hi=max(hi,y);if(!suche(q.x+cos(a)*(R+.15),q.z+sin(a)*(R+.15)))zly=1}if(zly||hi-lo>.16)continue;
    const n=26,k=4,g=new THREE.RingGeometry(.001,R,n,k),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getY(i),a=Math.atan2(z,x),d=hypot(x,z)/R,m=1+.24*sin(a*2+f0)+.13*sin(a*5+f0*3);const X1=q.x+x*m,Z1=q.z+z*m;p.setXYZ(i,X1,ziemia(X1,Z1)+.024*(1-d*d*d*1.25),Z1)}g.setIndex([...g.index.array].map((_,i,a)=>a[i-i%3+[0,2,1][i%3]]));g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,0,1,0);daj('szybaKaluzy',g);q.w=1;q.d=ziemia(q.x,q.z)+.028;kal.push([q.x,q.d,q.z,R])}
  /* mokre dno: połyskujące, ciemniejsze plamy, większe pod naciekami */
  {const x0=64.4,x1=80.6,z0=55.5,z1=72,k=dotyk?.55:.36,p=[],c=[],ix=[],id=new Map(),pt=(i,j)=>{const q=i*1000+j;if(!id.has(q)){id.set(q,p.length/3);const x=x0+i*k,z=z0+j*k,n=fbm(x/7+3.3,z/7+1.2,11,4,97),b=L.reduce((m,o)=>max(m,o.w&&o.d>-6.9?0:gl(1.5,.1,hypot(o.x-x,o.z-z))),0),a=suche(x,z)?gl(.44,.60,n+.22*b):0;p.push(x,ziemia(x,z)+.016,z);c.push(.13,.095,.06,a*.62)}return id.get(q)};
    for(let i=0;i<(x1-x0)/k;i++)for(let j=0;j<(z1-z0)/k;j++){const x=x0+(i+.5)*k,z=z0+(j+.5)*k;if(!suche(x,z))continue;const a=pt(i,j),b=pt(i+1,j),d=pt(i,j+1),e=pt(i+1,j+1);if(max(c[a*4+3],c[b*4+3],c[d*4+3],c[e*4+3])>.01)ix.push(a,d,b,b,d,e)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,4));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,wstrzyk(new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,roughness:.20,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),s=>bezNieba(s,.08)));m.receiveShadow=true;m.renderOrder=0;scena.add(m)}
  /* dalej już we współrzędnych mapy */for(const q of L){q.x+=DX;q.z+=DZ}for(const k of kal){k[0]+=DX;k[2]+=DZ}
  /* kropla: łezka zwrócona do patrzącego, w locie dłuższa */
  kr=powiel(new THREE.PlaneGeometry(2,2),mater(`varying vec2 vQ;varying float vA;void main(){float u,tf,h;chwila(u,tf,h);vQ=position.xy;vec3 c=aK.xyz;float s=.021,d=1.35;vA=1.;
if(u<0.){float g=clamp(1.+u/(aT.x-${CZEKA.toFixed(1)}),0.,1.);s*=.35+.65*g;d=1.1+.5*g*g;c.y-=s*d*.7;}else{float y=min(h,4.9*u*u);c.y-=y+s;d=1.35+min(4.5,u*7.5);if(u>tf)vA=0.;}
vec4 q=viewMatrix*vec4(c,1.);vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);vec3 bok=normalize(cross(up,-q.xyz));q.xyz+=bok*vQ.x*s+up*vQ.y*s*d;gl_Position=projectionMatrix*q;if(vA<.5)gl_Position=vec4(2.,2.,2.,1.);}`,
    `varying vec2 vQ;varying float vA;void main(){vec2 p=vQ;p.x/=mix(1.,.35,smoothstep(-.2,1.,p.y));float r=length(p);if(r>1.)discard;float b=smoothstep(.55,.0,length(p-vec2(-.28,-.18)));gl_FragColor=vec4(mix(vec3(.42,.52,.56),vec3(1.,1.,.96),b)*uJ,smoothstep(1.,.7,r)*.92);}`),1,5);
  /* bryzgi: kilka drobnych kropelek z każdego uderzenia */
  const B=dotyk?5:8;br=powiel(new THREE.PlaneGeometry(2,2),mater(`varying vec2 vQ;void main(){float u,tf,h;chwila(u,tf,h);vQ=position.xy;float t=u-tf,a=hK(aT.w)*6.283,v=(.35+.75*hK(aT.w+3.1)),w=(.9+1.3*hK(aT.w+7.7))*(aT.z>.5?1.15:.8);vec3 c=vec3(aK.x,aK.w,aK.z)+vec3(cos(a)*v*t,w*t-4.9*t*t,sin(a)*v*t);float zy=step(0.,t)*step(t,w/4.9);
vec4 q=viewMatrix*vec4(c,1.);q.xy+=vQ*.0085*(.6+hK(aT.w+1.3))*zy;gl_Position=zy>.5?projectionMatrix*q:vec4(2.,2.,2.,1.);}`,`varying vec2 vQ;void main(){float r=length(vQ);if(r>1.)discard;gl_FragColor=vec4(vec3(.86,.93,.95)*uJ,.8*smoothstep(1.,.5,r));}`),B,5);
  /* kręgi: na wodzie szerokie i długie, na skale tylko krótki mokry rozbryzg */
  kg=powiel(new THREE.PlaneGeometry(2,2).rotateX(-PI/2),mater(`varying vec2 vQ;varying float vT,vW;void main(){float u,tf,h;chwila(u,tf,h);vT=u-tf;vW=aT.z;vQ=position.xz;float R=vW>.5?.62:.13;vec3 c=vec3(aK.x,aK.w+.004,aK.z)+vec3(position.x*R,0.,position.z*R);gl_Position=vT>0.?projectionMatrix*viewMatrix*vec4(c,1.):vec4(2.,2.,2.,1.);}`,
    `varying vec2 vQ;varying float vT,vW;void main(){float r=length(vQ);if(r>1.)discard;float a;if(vW>.5){float f=vT*.72;a=0.;for(int i=0;i<3;i++){float R=f-float(i)*.17;if(R>0.)a+=exp(-pow((r-R)*mix(26.,13.,clamp(R,0.,1.)),2.))*(1.-float(i)*.26);}a*=smoothstep(1.,.55,r)*exp(-vT*1.7)*.62;}else a=smoothstep(1.,.2,r)*exp(-vT*5.)*.55;gl_FragColor=vec4(vec3(.80,.90,.94)*uJ,a);}`,{polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),1,4);
  const c=(es,pl,x,y,z,R,dal)=>cele.push({es,pl,p:V(x,y,z),r:R,q:V(x,y+.15,z),dal});const k=kal[0],s=L.find(q=>!q.w)||L[0];if(k)c('el charco','kałuża',k[0],k[1],k[2],k[3]*.8,12);if(s)c('la gota','kropla',s.x,s.y,s.z,.16,9);return kal}
/* plusk kropli: krótki, coraz wyższy ton (w wodzie niższy i pełniejszy), a za nim dwa odbicia od ścian */
function kap(sila,woda,pan){const c=window.Glosnia?.ctx?.();if(!c||c.state!=='running')return;const t=c.currentTime+.01,f=woda?620+Math.random()*620:1700+Math.random()*1300,wy=c.createStereoPanner?c.createStereoPanner():c.createGain();if(wy.pan)wy.pan.value=kl(pan,-.9,.9);wy.connect(c.destination);
  for(const [d,g] of [[0,1],[.13+Math.random()*.05,.30],[.31+Math.random()*.08,.13]]){const o=c.createOscillator(),v=c.createGain(),T=woda?.085:.030;o.type='sine';o.frequency.setValueAtTime(f,t+d);o.frequency.exponentialRampToValueAtTime(f*(woda?2.3:1.25),t+d+T*.8);v.gain.setValueAtTime(0,t+d);v.gain.linearRampToValueAtTime(sila*g*(woda?.060:.032),t+d+.004);v.gain.exponentialRampToValueAtTime(.0004,t+d+T);o.connect(v).connect(wy);o.start(t+d);o.stop(t+d+T+.02)}setTimeout(()=>wy.disconnect(),900)}
/* co klatkę; jasno – ile światła jest w jaskini, slychac – czy osoba grająca jest w środku */
export function tykGoteo(kam,jasno,slychac){if(!kr)return;const p=kam.position,d=hypot(p.x-73-DX,p.z-64-DZ),wid=d<26&&p.y<2;kr.visible=wid;br.visible=wid;kg.visible=wid;if(!wid)return;for(const q of [kr,br,kg])q.material.uniforms.uJ.value=mix(.42,.86,jasno);
  const t=czas.value;if(!slychac||t<ostatnie||t-ostatnie>1){ostatnie=t;for(const q of L)q.n=floor((t+q.f-q.T+CZEKA-sqrt(2*(q.y-q.d)/G))/q.T);return}ostatnie=t;
  for(const q of L){const n=floor((t+q.f-q.T+CZEKA-sqrt(2*(q.y-q.d)/G))/q.T);if(n===q.n)continue;q.n=n;const dx=q.x-p.x,dz=q.z-p.z,o=hypot(dx,q.d-p.y,dz);if(o>10)continue;const m=kam.matrixWorld.elements;kap(gl(11,1,o)*(.55+.45*Math.random()),q.w,(dx*m[0]+dz*m[2])/max(1.5,o)*.85)}}
export const KROPLE=()=>L;
