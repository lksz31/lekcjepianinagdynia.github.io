/* Wiatr: porywy, które słychać, widać po trawie i moście, a czasem też po malowanych smugach i unoszonych liściach.
   Dźwięk powstaje na żywo z szumu; każda osoba słyszy wiatr tam, gdzie sama stoi. */
import * as X from './silnik.js';
import {ziemia,DRZEWA} from './swiat.js';
const {THREE,V,MOST,MORZE,scena,kam,mix,kl,gl,rng,wiatrU,spokojnie,dotyk}=X,{sin,cos,PI,random,floor,max,min,hypot}=Math;
const los=n=>{const s=sin(n*127.1+31.7)*43758.5453;return s-floor(s)},fala=t=>{const i=floor(t),f=t-i,u=f*f*(3-2*f);return mix(los(i),los(i+1),u)};
export const wiatr={moc:.3,k:1.15};
/* siła 0–1: długi oddech i krótsze porywy; kierunek zmienia się powoli */
const sila=t=>kl(.10+gl(.38,.92,fala(t/9)*.72+fala(t/3.1+50)*.28)*.95,0,1);
/* ---------- smugi ---------- */
const ILE=dotyk?4:6,SEG=56,smugi=[];let siatkaS=null,odS=2;
function zbudujSmugi(){
  const g=new THREE.InstancedBufferGeometry(),p=[],ix=[];for(let i=0;i<=SEG;i++)for(const q of [-1,1])p.push(i/SEG,q,0);for(let i=0;i<SEG;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);const at=(n,k)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(ILE*k),k);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a};
  const A=at('aP',4),B=at('aK',4),C=at('aC',4);g.instanceCount=ILE;
  // aP: środek i kąt; aK: długość drogi, promień pętli, miejsce pętli, wysokość fali; aC: postęp, długość smugi, faza, krycie
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uK:{value:new THREE.Color(1,1,1)},uG:{value:.0042}},vertexShader:`attribute vec4 aP,aK,aC;varying float vA;varying float vQ;uniform float uG;
    vec3 droga(float s){float L=aK.x,r=aK.y,z=aK.z,x=s*L,o=0.,h=0.;float pe=6.2832*r,p0=z*L;if(r>.01){float u=clamp((x-p0)/pe,0.,1.);float a=6.2832*u;o=r*sin(a);h=r*(1.-cos(a));x=min(x,p0)+max(0.,x-p0-pe)+o;}
      h+=aK.w*sin(s*7.+aC.z)+aK.w*.4*sin(s*17.+aC.z*2.);float b=aK.w*1.2*sin(s*5.+aC.z*1.7);x-=L*.5;vec2 d=vec2(sin(aP.w),cos(aP.w));return vec3(aP.x+d.x*x+d.y*b,aP.y+h,aP.z+d.y*x-d.x*b);}
    void main(){float u=position.x,gl0=aC.x*(1.+aC.y)-aC.y,s=gl0+u*aC.y,q=clamp(s,0.,1.);vec3 a=droga(q),b=droga(min(1.,q+.004)),c=droga(max(0.,q-.004));vec4 A=viewMatrix*vec4(a,1.),T=viewMatrix*vec4(b-c,0.);vec2 t=T.xy;t=length(t)>1e-5?normalize(t):vec2(1.,0.);
      float w=uG*max(1.2,-A.z)*sin(3.1416*pow(u,.7))*(.55+.45*sin(3.1416*q));A.xy+=vec2(-t.y,t.x)*position.y*w;vA=aC.w*smoothstep(0.,.10,s)*smoothstep(1.,.90,s)*smoothstep(0.,.35,u)*smoothstep(1.,.86,u)*smoothstep(1.5,4.,-A.z);vQ=position.y;gl_Position=projectionMatrix*A;}`,
    fragmentShader:'varying float vA,vQ;uniform vec3 uK;void main(){float a=vA*smoothstep(1.,.45,abs(vQ));if(a<.01)discard;gl_FragColor=vec4(uK,a);}'});
  siatkaS=new THREE.Mesh(g,m);siatkaS.frustumCulled=false;siatkaS.renderOrder=5;scena.add(siatkaS);siatkaS.userData={A,B,C};for(let i=0;i<ILE;i++)smugi.push({t:1})}
function nowaSmuga(moc){const s=smugi.find(q=>q.t>=1);if(!s)return;const d=7+random()*13,a=Math.atan2(kam.matrixWorld.elements[8],kam.matrixWorld.elements[10])+PI+(random()-.5)*1.5,x=kam.position.x+sin(a)*d,z=kam.position.z+cos(a)*d,y=max(ziemia(x,z)+.5,kam.position.y-1.6)+random()*2.6,petla=random()<.55;
  Object.assign(s,{t:0,x,y,z,k:wiatr.k+(random()-.5)*.22,L:(petla?17:14)+random()*8,r:petla?.55+random()*.6:0,zp:.35+random()*.2,h:.14+random()*.20,dl:.50+random()*.2,f:random()*6.28,v:(.16+moc*.17)*(.85+random()*.3),kr:.50+moc*.35})}
/* ---------- liście ---------- */
const NL=dotyk?9:16,liscie=[];let siatkaL=null,odL=4;
function zbudujLiscie(){
  // zgięty wzdłuż nerwu listek z ogonkiem
  const g=new THREE.BufferGeometry(),z=[[0,-.5,0],[.17,-.22,.05],[.21,.05,.06],[.12,.32,.04],[0,.52,0],[-.12,.32,.04],[-.21,.05,.06],[-.17,-.22,.05],[0,0,0]],p=[];for(let i=0;i<8;i++)p.push(...z[8],...z[i],...z[(i+1)%8]);p.push(0,-.5,0,.018,-.72,.02,-.018,-.72,.02);g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();
  siatkaL=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.7}),NL);siatkaL.frustumCulled=false;siatkaL.castShadow=!dotyk;const k=new THREE.Color(),K=[0x7fa040,0xb9a13a,0xd08a2c,0x9c5a26,0x6d8f3a];for(let i=0;i<NL;i++){liscie.push({t:9,dl:1});siatkaL.setColorAt(i,k.set(K[i%5]));siatkaL.setMatrixAt(i,new THREE.Matrix4().makeScale(0,0,0))}scena.add(siatkaL)}
const O=new THREE.Object3D();
function garsc(moc){const n=1+floor(random()*(1+moc*4));let x,z,y,d=null,naj=22;for(const q of DRZEWA){if(q.g&&!q.g.visible)continue;const o=hypot(q.x-kam.position.x,q.z-kam.position.z);if(o>4&&o<naj&&random()<.6){naj=o;d=q}}
  if(d){x=d.x;z=d.z;y=ziemia(x,z)+2.4}else{const a=wiatr.k+PI+(random()-.5)*1.3,o=8+random()*5;x=kam.position.x+sin(a)*o;z=kam.position.z+cos(a)*o;y=max(ziemia(x,z)+.4,kam.position.y-1.2)+random()*2}
  for(let i=0;i<n;i++){const l=liscie.find(q=>q.t>=q.dl);if(!l)return;Object.assign(l,{t:0,dl:5+random()*4,x:x+(random()-.5)*2.4,y:y+(random()-.5)*1.4,z:z+(random()-.5)*2.4,vx:0,vy:.6,vz:0,a:random()*6,b:random()*6,c:random()*6,s:.10+random()*.07,f:random()*9,lezy:0})}}
/* ---------- dźwięk ---------- */
let D=null;function dzwiek(o,moc){const c=window.Glosnia?.ctx();if(!c||c.state!=='running'&&!c.startRendering)return;
  if(!D){const n=c.sampleRate*6|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let a=0,e=0;for(let i=0;i<n;i++){const w=random()*2-1;a=a*.97+w*.16;e=e*.80+w*.12;d[i]=a*.55+e*.5}for(let i=0;i<9000;i++){const u=i/9000;d[i]=d[i]*u+d[n-9000+i]*(1-u)}
    const tor=(typ,f,q,g0)=>{const s=c.createBufferSource(),fi=c.createBiquadFilter(),v=c.createGain();s.buffer=b;s.loop=true;s.loopEnd=(n-9000)/c.sampleRate;fi.type=typ;fi.frequency.value=f;fi.Q.value=q;v.gain.value=0;s.connect(fi).connect(v);let w=v;if(c.createStereoPanner){const p=c.createStereoPanner();v.connect(p);p.connect(c.destination);w=p}else v.connect(c.destination);s.start(0,random()*4);return{f:fi.frequency,g:v.gain,p:w.pan,g0}};
    D={dol:tor('lowpass',330,.5,.34),sr:tor('bandpass',620,.8,.30),gwizd:tor('bandpass',930,9,.20),lisc:tor('highpass',3000,.4,.085)}}
  const t=c.currentTime,u=(p,v,s=.5)=>p&&p.setTargetAtTime(v,t,s),m=o.cicho?0:moc;
  u(D.dol.g,D.dol.g0*(.16+m)*o.otw*(o.cicho?0:1));u(D.dol.f,240+260*m);u(D.sr.g,D.sr.g0*m*m*o.otw);u(D.sr.f,430+520*m,.8);u(D.gwizd.g,D.gwizd.g0*max(0,m-.45)*o.wys);u(D.gwizd.f,760+520*m+60*sin(t*2.3),.4);u(D.lisc.g,D.lisc.g0*(.10+m)*o.liscie*(o.cicho?0:1));u(D.sr.p,.5*sin(t*.23));u(D.lisc.p,.6*sin(t*.31+2));u(D.gwizd.p,.7*sin(t*.17+1))}
/* o: {wn: w domu, jask: pod ziemią, film: czołówka ma własne dźwięki, widok: czy pokazywać smugi} */
let nast=0;
export function tykWiatru(t,dt,o){
  if(!siatkaS){zbudujSmugi();zbudujLiscie()}const moc=wiatr.moc=sila(t);wiatr.k=1.15+.42*sin(t*.021)+.16*sin(t*.057+2);wiatrU.value=spokojnie?0:.62+moc*1.15;
  if(t>nast){nast=t+.25;const p=kam.position,g=ziemia(p.x,p.z),nadM=p.z<-20||p.y<-15?1:.62,wys=p.y-g>4?1:p.x>120?.55:.12;let d=0;for(const q of DRZEWA)if(abs(q.x-p.x)<13&&abs(q.z-p.z)<13)d++;dzwiek({cicho:o.jask||o.film||document.hidden,otw:(o.wn?.16:wys>.5?1:nadM),wys:o.wn?.12:wys,liscie:(o.wn?.12:1)*min(1,.18+d*.22)},moc)}
  const widac=!o.wn&&!o.jask&&!spokojnie;siatkaS.visible=siatkaL.visible=widac;if(!widac)return;
  if((odS-=dt)<0){odS=moc>.42?.5+random()*2.4:1.5;if(moc>.42)nowaSmuga(moc)}
  const {A,B,C}=siatkaS.userData;smugi.forEach((s,i)=>{if(s.t<1)s.t=min(1,s.t+dt*s.v);if(s.t>=1){C.setXYZW(i,0,0,0,0);return}A.setXYZW(i,s.x,s.y,s.z,s.k);B.setXYZW(i,s.L,s.r,s.zp,s.h);C.setXYZW(i,s.t,s.dl,s.f,s.kr)});A.needsUpdate=B.needsUpdate=C.needsUpdate=true;siatkaS.material.uniforms.uK.value.setScalar(mix(.98,.34,o.noc||0));
  if((odL-=dt)<0){odL=5+random()*11-moc*4;if(moc>.3)garsc(moc)}
  let zm=0;liscie.forEach((l,i)=>{if(l.t>=l.dl){if(l.dl>1){l.dl=1;l.t=9;siatkaL.setMatrixAt(i,O.matrix.makeScale(0,0,0));zm=1}return}zm=1;l.t+=dt;const v=2.2+moc*5.2,w=sin(t*2.1+l.f),e=1-Math.exp(-dt*1.6),gr=ziemia(l.x,l.z)+.03;
    if(l.lezy){l.lezy-=dt;if(l.lezy<=0&&moc>.4){l.vy=1.1+random();l.lezy=0}}else{l.vx=mix(l.vx,sin(wiatr.k)*v+w*.9,e);l.vz=mix(l.vz,cos(wiatr.k)*v+cos(t*1.7+l.f)*.9,e);l.vy=mix(l.vy,-.55+moc*.55*sin(t*1.9+l.f*2)+.25*w,e);l.x+=l.vx*dt;l.z+=l.vz*dt;l.y+=l.vy*dt;l.a+=dt*(2.2+moc*4);l.b+=dt*(1.4+moc*2.6);l.c+=dt*.9;if(l.y<gr&&l.y>gr-1.5){l.y=gr;l.lezy=.6+random()*1.6;l.vx=l.vz=l.vy=0}}
    const s=l.s*min(1,l.t*3)*min(1,(l.dl-l.t)*1.5);O.position.set(l.x,l.y,l.z);l.lezy?O.rotation.set(PI/2,l.b,0):O.rotation.set(l.a,l.b,l.c);O.scale.setScalar(max(.0001,s));O.updateMatrix();siatkaL.setMatrixAt(i,O.matrix)});if(zm)siatkaL.instanceMatrix.needsUpdate=true}
const abs=Math.abs;
/* do zdjęć: wiatr da się sfotografować tylko wtedy, gdy go widać */
export const slowaWiatru=()=>{if(!siatkaS?.visible)return[];const l=[];for(const s of smugi){if(s.t>=1||s.kr<.5)continue;/* punkt leży na samej smudze, tam gdzie jest najwyraźniejsza; droga() jak w shaderze */
    const u=s.t*(1+s.dl)-s.dl*.42;if(u<.12||u>.88)continue;const pe=2*PI*s.r,p0=s.zp*s.L;let x=u*s.L,h=0,o=0;if(s.r>.01){const a=2*PI*kl((x-p0)/pe,0,1);o=s.r*sin(a);h=s.r*(1-cos(a));x=min(x,p0)+max(0,x-p0-pe)+o}
    h+=s.h*sin(u*7+s.f)+s.h*.4*sin(u*17+s.f*2);const b=s.h*1.2*sin(u*5+s.f*1.7);x-=s.L*.5;const p=V(s.x+sin(s.k)*x+cos(s.k)*b,s.y+h,s.z+cos(s.k)*x-sin(s.k)*b);l.push({es:'el viento',pl:'wiatr',p,r:.8,q:p,dal:30,duch:1})}
  for(const q of liscie)if(q.t<q.dl&&q.t>.4)l.push({es:q.lezy?'la hoja seca':'la hoja',pl:q.lezy?'suchy liść':'liść',p:V(q.x,q.y,q.z),r:.10,q:V(q.x,q.y,q.z),dal:16});return l};
export const probaWiatru={smuga:()=>nowaSmuga(.8),garsc:()=>garsc(1),smugi,liscie};
