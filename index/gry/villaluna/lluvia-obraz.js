/* Jak wygląda i brzmi pogoda. Kiedy pada, mówi lluvia.js; tutaj z tego samego zegara wynikają chmury, światło, krople, kałuże, burza i tęcza,
   więc każda osoba widzi to samo, a siecią nic nie idzie. Co kiedy:
   chmury zbierają się na ponad dwie godziny gry przed deszczem i rozchodzą po nim; ziemia moknie od razu, kałuże rosną wolniej, a wysychają jeszcze
   kilka godzin; mocne deszcze to burze (błyskawica, a grzmot tyle później, ile daleko uderzyła); gdy po deszczu słońce stoi nisko, naprzeciw niego jest tęcza.
   W pogodne dni niebo też nie jest zawsze takie samo: raz bez jednej chmury, raz z wieloma.
   Krople lecą w pudle wokół kamery i liczą się na karcie; dachy (najbliższe osiem) są dla nich prostokątami, pod którymi nic nie pada. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {petla,graj,wczytajNagrania} from './nagrania.js';
import {zawczasu} from './zawczasu.js';
import {deszcz,deszczDnia} from './lluvia.js';
import {PRAL,COBERTIZO,DACH_H} from './zapasy.js';
import {LUSTRO,wJeziorze} from './bano.js';
import {porywy} from './wiatr.js';
import {mokro} from './zajecia.js';
import {nubes,CH} from './nubes.js';import {BURZA} from './nubes-dane.js';import {GODZ} from './czas.js';
const {THREE,V,kl,gl,mix,rng,dotyk,spokojnie,MOKRO,nieboU,scena,kam,ciala}=X,{sin,cos,PI,min,max,abs,floor,hypot,sqrt,random}=Math;
const los=(a,b=0)=>{let h=Math.imul(a*7919+b*104729+17|0,2654435761);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
const lagodny=(u)=>u*u*(3-2*u),fala=(t,n)=>{const i=floor(t);return mix(los(i,n),los(i+1,n),lagodny(t-i))};
/* pada 0–1, chm 0–1 zachmurzenie od deszczu, baza −.3…+.25 zwykłe chmury danego dnia, mok 0–1 mokra ziemia, kal 0–1 kałuże, tecza 0–1, burza 0|1 */
export const pogoda={pada:0,chm:0,baza:0,mok:0,kal:0,tecza:0,burza:0,blysk:0,idzie:null};
export function pogodaO(dz,h,o={}){const T=dz*24+h,d=deszcz(dz,h);o.pada=d.pada;o.idzie=d.idzie;o.chm=o.mok=o.kal=o.tecza=o.burza=o.podmuch=0;o.od=o.wieza=null;
  for(const D of [dz-1,dz,dz+1]){const r=deszczDnia(D);if(!r)continue;const przed=r.od-T,po=T-r.do;if(przed>3||po>9)continue;if(r.moc>BURZA&&przed<1.9&&po<1.6)o.wieza=r.od;/* wał mija wieś tuż przed ulewą, a z nim zimny podmuch */if(r.moc>BURZA&&przed>0)o.podmuch=gl(.62,.30,przed);
    o.chm=max(o.chm,przed>0?(r.moc>BURZA?gl(1.05,.06,przed)/* burza: ciemno robi się dopiero pod wieżą */:gl(2.6,.25,przed)):po>0?gl(1.35,.02,po):1);if(przed>0)continue;
    const t=min(T,r.do)-r.od,u=max(0,po);o.mok=max(o.mok,gl(0,.22,t)*(1-gl(.6,5.5,u)));o.kal=max(o.kal,(.35+.65*r.moc)*gl(.08,.8,t)*(1-gl(1,7.5,u)));if(r.moc>.74){o.burza=po<0?1:0;o.od=r.od}
    if(po>0)o.tecza=max(o.tecza,gl(.12,.34,po)*(1-gl(.95,1.5,po)))}
  o.baza=-.30+.55*fala(dz+h/24,3)*(.7+.3*fala(T/2.3,5));o.tecza*=gl(38,31,Math.asin(kl(ciala.slo.value.y,-1,1))*180/PI)*gl(-1,3,Math.asin(kl(ciala.slo.value.y,-1,1))*180/PI);return o}
/* ile chmur widać na niebie, razem z tymi zwykłymi */
const chmur=()=>mix(pogoda.baza,1,pogoda.chm);
/* chmura frontu albo burzy przed słońcem gasi jego blask, zanim jeszcze zasnuje całe niebo; zwykłe cumulusy światła nie zmieniają */
const przedSloncem=()=>nubes.stan.rozb?nubes.zas:0;
export const kluczPogody=()=>pogoda.chm.toFixed(2)+pogoda.baza.toFixed(1)+przedSloncem().toFixed(2);
/* światło pory dnia pod chmurami: szare, miękkie, bez ostrych cieni i smug; w deszczu dalekie rzeczy giną za zasłoną wody */
const _s=new THREE.Color(),_b=new THREE.Color(.92,.97,1);
export function zachmurz(p){const c=pogoda.chm,d=pogoda.pada,z=przedSloncem();if(c<.004&&d<.004&&z<.01)return p;const o={...p},l=q=>q.r*.3+q.g*.59+q.b*.11,L=l(p.hor)*.60+l(p.zen)*.25;_s.setRGB(.90*L,.985*L,1.09*L).multiplyScalar(1+1.1*p.noc);
  o.zen=p.zen.clone().lerp(_s.clone().multiplyScalar(.70),c*.94);o.hor=p.hor.clone().lerp(_s,c*.88);o.ch=p.ch.clone().lerp(_s.clone().multiplyScalar(.80),c*.97);o.bl=p.bl.clone().multiplyScalar(1-c*.95);
  o.sl=p.sl.clone().lerp(_b,c*.65);o.mo=p.mo*(1-c*.84)*(1-z*mix(.45,.80,kl((.4-ciala.slo.value.y)*4,0,1))*(1-p.noc));o.ray=p.ray*(1-c)*(1-z);o.mg=p.mg+c*.00018+d*.00130;o.env=p.env*(1+c*.16);o.eks=p.eks*(1+c*.13);return o}
/* ---------- dachy ---------- */
const NAJ=8,uA={value:Array.from({length:NAJ},()=>new THREE.Vector4())},uB={value:Array.from({length:NAJ},()=>new THREE.Vector4(0,0,-999,0))};let dachy=null;
function zbierzDachy(){const m=new Map(),i=new THREE.Matrix4();dachy=[];
  for(const n of W.wnetrza){if(!n.dach||n.id==='sotano')continue;const c=V(0,0,0).applyMatrix4(i.copy(n.m).invert()),k=Math.round(c.x)+','+Math.round(c.z),e=n.m.elements,q=Math.hypot(e[0],e[8])||1,okap=n.kolo?.35:.62,d=m.get(k);
    if(d){d.a=max(d.a,n.a+okap);d.b=max(d.b,n.b+okap);d.y=max(d.y,n.y1+.4)}else m.set(k,{x:c.x,z:c.z,c:e[0]/q,s:e[8]/q,a:n.a+okap,b:n.b+okap,y:n.y1+.4})}
  dachy.push(...m.values());const doda=(x,z,ry,a,b,y,ox=0,oz=0)=>dachy.push({x:x+cos(ry)*ox+sin(ry)*oz,z:z-sin(ry)*ox+cos(ry)*oz,c:cos(ry),s:-sin(ry),a,b,y});
  /* wspólna pralnia, wiata mulników, płócienny daszek nad straganem i daszek studni */
  doda(PRAL.x,PRAL.z,PRAL.ry,3.1,2.45,PRAL.y+DACH_H);doda(COBERTIZO.x,COBERTIZO.z,COBERTIZO.ry,3.1,2.45,W.ziemia(COBERTIZO.x,COBERTIZO.z)+DACH_H);doda(-6.6,9.6,2.5,1.44,1.02,W.ziemia(-6.6,9.6)+2.4,0,.04);
  /* daszek nad maszyną cioci (costura.js) */doda(W.CIOCIA.x,W.CIOCIA.z,W.CIOCIA.ry,1.53,1.18,W.CIOCIA.y+2.42,-3.10,4.82);}
const pod=(d,x,z)=>{const p=x-d.x,q=z-d.z;return abs(d.c*p+d.s*q)<d.a&&abs(-d.s*p+d.c*q)<d.b};
/* czy nad tym miejscem jest dach */
export const podDachem=(x,z,y=-99)=>{if(!dachy)zbierzDachy();for(const d of dachy)if(y<d.y&&pod(d,x,z))return d;return null};
/* ---------- krople ---------- */
const ILE=dotyk?2200:4200,CIAG=8;let sKr=null,sBr=null,uKr=null,uBr=null;
const KOD_DACHU=`uniform vec4 uA[${NAJ}],uB[${NAJ}];bool podDachem(vec3 p){for(int i=0;i<${NAJ};i++){if(p.y<uB[i].z){vec2 d=p.xz-uA[i].xy;if(abs(uA[i].z*d.x+uA[i].w*d.y)<uB[i].x&&abs(-uA[i].w*d.x+uA[i].z*d.y)<uB[i].y)return true;}}return false;}`;
function zbudujKrople(){const g=new THREE.InstancedBufferGeometry(),r=rng(4711),o=new Float32Array(ILE*4);g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);for(let i=0;i<ILE*4;i++)o[i]=r();g.setAttribute('aO',new THREE.InstancedBufferAttribute(o,4));
  uKr={uA,uB,uK:{value:V()},uS:{value:V()},uW:{value:V()},uPx:{value:.001},uKo:{value:new THREE.Color()},uIl:{value:0},uSp:{value:0}};
  /* co trzecia kropla leci w większym pudle: z daleka deszcz jest zasłoną z dłuższych, bledszych kresek */
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,uniforms:uKr,vertexShader:`attribute vec4 aO;uniform vec3 uK,uS,uW;uniform float uPx,uIl;varying float vA,vQ,vU;${KOD_DACHU}
    void main(){bool da=aO.w<.36;vec3 B=da?vec3(38.,20.,38.):vec3(12.,9.,12.);float w=fract(aO.w*37.13),v=1.+floor(w*4.)/${CIAG}.;
      vec3 p=vec3(aO.x*B.x+uS.x,aO.y*B.y-uS.y*v,aO.z*B.z+uS.z);p=uK+mod(p-uK,B)-B*.5;
      vec3 ru=normalize(vec3(uW.x,-9.5*v,uW.z));float dl=(da?.95:.42)*(.7+.6*w);vec4 a=viewMatrix*vec4(p,1.),b=viewMatrix*vec4(p-ru*dl,1.);float od=-a.z;
      vec2 k=b.xy/max(.1,-b.z)-a.xy/max(.1,od);k=length(k)>1e-5?normalize(k):vec2(0.,1.);vec4 P=mix(a,b,position.y);float gr=max(da?.0085:.0030,uPx*od*.72);P.xy+=vec2(-k.y,k.x)*position.x*gr;
      float e=length(P.xyz);vA=smoothstep(.45,1.3,od)*smoothstep(B.x*.5,B.x*.30,e)*(da?.80*smoothstep(3.5,8.,e):1.);vQ=position.x;vU=position.y;
      if(od<.4||podDachem(p)||podDachem(p-ru*dl))P=vec4(0.,0.,9.,1.);gl_Position=projectionMatrix*P;}`,
    fragmentShader:'varying float vA,vQ,vU;uniform vec3 uKo;uniform float uSp;void main(){float a=vA*(1.-vQ*vQ*.7)*smoothstep(0.,.18,vU)*smoothstep(1.,.35,vU)*uSp;if(a<.01)discard;gl_FragColor=vec4(uKo,a);}'});
  sKr=new THREE.Mesh(g,m);sKr.frustumCulled=false;sKr.renderOrder=6;sKr.visible=false;scena.add(sKr)}
/* ---------- bryzgi na ziemi i kręgi na wodzie ---------- */
const NB=dotyk?90:180,bryzgi=[];
function zbudujBryzgi(){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);const at=n=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(NB*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a},A=at('aP'),B=at('aT');
  for(let i=0;i<NB;i++)bryzgi.push({t:9,T:.3+i*.004});uBr={uKo:uKr.uKo,uSp:{value:0}};
  /* aP: miejsce i wielkość; aT: jak daleko w czasie, rodzaj (0 bryzg, 1 krąg), los */
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,uniforms:uBr,vertexShader:`attribute vec4 aP,aT;varying vec2 vP;varying float vU,vR,vL;
    void main(){vP=position.xy;vU=aT.x;vR=aT.y;vL=aT.z;vec4 A;if(aT.x>=1.)A=vec4(0.,0.,9.,1.);else if(aT.y>.5)A=viewMatrix*vec4(aP.x+position.x*aP.w,aP.y+.012,aP.z+position.y*aP.w,1.);else{A=viewMatrix*vec4(aP.xyz,1.);A.xy+=vec2(position.x,(position.y+1.)*.62)*aP.w;}gl_Position=projectionMatrix*A;}`,
    fragmentShader:`varying vec2 vP;varying float vU,vR,vL;uniform vec3 uKo;uniform float uSp;void main(){float a=0.;
      if(vR>.5){float r=length(vP),w=.12+vU*.80;a=smoothstep(.10,.02,abs(r-w))*(1.-vU)*.8+smoothstep(.07,.015,abs(r-w*.55))*(1.-vU)*.45;}
      else{/* korona: kilka kropelek leci łukiem na boki, w środku krótki słupek */vec2 q=vec2(vP.x,vP.y+1.);for(int i=0;i<5;i++){float f=float(i)/4.*2.-1.,s=fract(sin(vL*91.+float(i)*47.)*437.),vx=f*(.62+.3*s),vy=2.5+1.3*s;vec2 c=vec2(vx*vU,vy*vU-3.6*vU*vU*(.8+.4*s));a+=smoothstep(.13,.03,length(q-c)*(1.+vU*.5));}a=min(a,1.)*(1.-vU*vU)+smoothstep(.16,.03,abs(q.x))*smoothstep(.75*(1.-vU),0.,q.y)*(1.-vU)*.6;}
      a*=uSp;if(a<.02)discard;gl_FragColor=vec4(uKo*1.08,a);}`});
  sBr=new THREE.Mesh(g,m);sBr.frustumCulled=false;sBr.renderOrder=6;sBr.visible=false;sBr.userData={A,B};scena.add(sBr)}
/* gdzie uderza kropla: w wodę (krąg) czy w ziemię (bryzg) */
function gdzie(x,z){const y=W.ziemia(x,z);if(wJeziorze(x,z)&&LUSTRO>y)return[LUSTRO,1];if(abs(x-X.srodekRzeki(z))<16){const r=X.lustroRzeki(z);if(r>y&&y>r-6)return[r,1]}if(y<X.MORZE)return[X.MORZE,1];if(hypot(x,z)<X.PLAC)return[max(y,.03),kaluza(x,z)>.5?1:0];return[y+.01,kaluza(x,z)>.5?1:0]}
/* te same kałuże co w shaderze ziemi (silnik.js, KOD_MOKRE) */
const hK=(x,y)=>{const f=v=>v-floor(v);let a=f(x*.1031),b=f(y*.1031),c=f(x*.1031);const d=a*(b+33.33)+b*(c+33.33)+c*(a+33.33);a+=d;b+=d;c+=d;return f((a+b)*c)},nK=(x,y)=>{const i=floor(x),j=floor(y),u=lagodny(x-i),v=lagodny(y-j);return mix(mix(hK(i,j),hK(i+1,j),u),mix(hK(i,j+1),hK(i+1,j+1),u),v)};
export const kaluza=(x,z)=>MOKRO.uKa.value<.02?0:kl((nK(x*.36,z*.36)*.52+nK(x*.97+7,z*.97+7)*.33+nK(x*2.6+3,z*2.6+3)*.15-mix(.88,.645,MOKRO.uKa.value))/.05,0,1);
function posiej(b){const k=Math.atan2(-kam.matrixWorld.elements[8],-kam.matrixWorld.elements[10])+(random()-.5)*2.3,o=1+9*sqrt(random()),x=kam.position.x+sin(k)*o,z=kam.position.z+cos(k)*o;b.t=0;if(podDachem(x,z,kam.position.y-1)){b.t=1;b.T=.12;return}const [y,w]=gdzie(x,z);if(abs(y-kam.position.y)>7){b.t=1;b.T=.2;return}
  Object.assign(b,{x,y,z,w,T:w?.45+random()*.35:.20+random()*.10,r:w?.05+random()*.09:.035+random()*.03,l:random()})}
/* ---------- błyskawica ---------- */
let grom=null,gromP=null,ostSlot=-1,ostSr=null;const glowna=()=>(nubes.stan.burze||[]).reduce((a,q)=>!a||q.r>a.r?q:a,null);const SLOT=.26;
function zbudujGrom(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(900*3),3));grom=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:new THREE.Color(5,5.6,7.5),transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,forceSinglePass:true}));grom.frustumCulled=false;grom.visible=false;grom.renderOrder=91;scena.add(grom)}
/* zygzak od chmur do ziemi z kilkoma gałęziami; dalej od nas jest po prostu mniejszy */
function narysujGrom(n,az,dal){const r=rng(n*31+7),p=grom.geometry.attributes.position,a=p.array;let i=0;const bok=V(cos(az),0,-sin(az)),O=V(kam.position.x+sin(az)*dal,0,kam.position.z+cos(az)*dal),nic=(x,y,X_,Y_,g0,g1)=>{const dx=X_-x,dy=Y_-y,d=hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,P=(u,v,g)=>{a[i++]=O.x+bok.x*(u+nx*g);a[i++]=v+ny*g;a[i++]=O.z+bok.z*(u+nx*g)};if(i>880*3)return;P(x,y,-g0);P(x,y,g0);P(X_,Y_,g1);P(x,y,-g0);P(X_,Y_,g1);P(X_,Y_,-g1)};
  const galaz=(x,y,do_,g,kr,gl_)=>{const h=(y-do_)/kr;for(let j=0;j<kr;j++){const X_=x+(r()-.5)*h*1.5+gl_*h,Y_=y-h*(.7+r()*.6);nic(x,y,X_,Y_,g*(1-j/kr*.5),g*(1-(j+1)/kr*.5));x=X_;y=Y_;if(g>dal*.0007&&r()<.30)galaz(x,y,y-(y-do_)*(.25+r()*.4),g*.42,5,(r()<.5?-1:1)*(.7+r()*.8))}};
  gromP=V(O.x,dal*.2,O.z);galaz(0,dal*.42,X.MORZE,dal*.0018,15,(r()-.5)*.5);a.fill(0,i);p.needsUpdate=true;grom.geometry.setDrawRange(0,i/3)}
/* ---------- dźwięk ---------- */
const D={F:petla('lluviaF',{lp:12000}),F2:petla('lluviaF2',{lp:12000}),S:petla('lluviaS',{lp:12000}),S2:petla('lluviaS2',{lp:12000}),T:petla('lluviaT',{lp:9000})};
zawczasu('lluvia',()=>{if(!sKr){zbudujKrople();zbudujBryzgi();zbudujGrom()}});
export const SLOWA_LLUVIA=()=>[['la lluvia','deszcz'],['el charco','kałuża'],['la nube','chmura'],['la tormenta','burza'],['el relámpago','błyskawica'],['el trueno','grzmot'],['el arcoíris','tęcza'],['nublado','zachmurzony'],['mojado','mokry'],['despejado','bezchmurny']];
export function stworzLluvie({ja,P,S,wewn,jaskinia,gram,noc,zapisz,poznaj,doSiebie,cicho}){
  let od=0,sx=1e9,sz=1e9,bl=0,gromT=0,bylo=0;const raz=(k,es,...sl)=>{if(P[k]||cicho())return;P[k]=1;zapisz();if(sl.length)poznaj(...sl,null,true);doSiebie(es)};
  const dzwiek=(p,wn,dach,js)=>{const t=js?0:1,f=wn?1500:11500,o=wn?.42:1,m=p*p*.55+p*.45;D.F.ust(.17*max(0,m-.12)*o*t,.8,{f,pan:-.35});D.F2.ust(.12*max(0,m-.12)*o*t,.8,{f,pan:.4,v:.93});D.S.ust(.085*min(1,p*2.2)*o*t,.8,{f,pan:.45});D.S2.ust(.07*min(1,p*2.2)*o*t,.8,{f,pan:-.5,v:1.06});D.T.ust((wn||dach?.20:0)*m*t,.5,{f:wn?2600:8000})};
  return{stan:pogoda,
    /* zanim policzy się światło: pogoda na tę chwilę */
    ustaw(dz,h){pogodaO(dz,h,pogoda);if(!gram()){pogoda.pada=pogoda.chm=pogoda.mok=pogoda.kal=pogoda.tecza=pogoda.burza=pogoda.podmuch=0;pogoda.baza=0;pogoda.wieza=null}nubes.menu=gram()?0:1;nubes.sucho=gram()?gl(-.27,-.295,pogoda.baza):0;nieboU.uCm.value=chmur();nieboU.uTc.value=pogoda.tecza;MOKRO.uMo.value=pogoda.mok;MOKRO.uKa.value=pogoda.kal;MOKRO.uPd.value=pogoda.pada;ciala.chm=pogoda.chm;mokro.jest=pogoda.mok>.25;porywy.dod=.14*pogoda.chm*(pogoda.pada?1:pogoda.idzie===null?.2:1)+(pogoda.burza?.24:.08)*pogoda.pada+.42*pogoda.podmuch*(1-pogoda.pada);
      const m=X.mat.dach;m.color.setScalar(1-.36*pogoda.mok);m.roughness=mix(m.userData.r??=m.roughness,.42,pogoda.mok)},
    zmienia:()=>pogoda.chm>.004&&pogoda.chm<.996||nubes.stan.rozb>0&&nubes.zas>.01&&nubes.zas<.99,
    /* rozświetlenie całego obrazu przez błyskawicę */
    blask:()=>1+pogoda.blysk*(wewn()?.35:1),
    /* ptaki, cykady i świerszcze milkną */
    cisza:()=>gl(.02,.25,pogoda.pada),
    podDachem,
    tyk(dt,czasT){const p=pogoda.pada,wn=wewn(),js=ja.jask||jaskinia()||wn==='sotano';
      if((pogoda.idzie!==null&&pogoda.idzie<2.5||p>0)&&!bylo){bylo=1;wczytajNagrania('lluvia')}
      if((od-=dt)<0){od=.25;if(gram())this.patrz();dzwiek(document.hidden||!gram()?0:p,!!wn,!wn&&!!podDachem(ja.x,ja.z,ja.y+1),js)}
      /* burza: w każdym kawałku zegara najwyżej jeden piorun, wszędzie o tej samej chwili */
      if(pogoda.burza&&gram()){const T=S().dz*24+S().h-pogoda.od,s=floor(T/SLOT),w=T/SLOT-s,kiedy=.15+.6*los(s,1);if(s!==ostSlot&&w>kiedy&&w<kiedy+.12){ostSlot=s;const n=floor(pogoda.od)*100+s;if(los(n,2)<.82){const dal=700+2600*los(n,3)**1.3,az=PI+(los(n,4)-.5)*3.6;if(!grom)zbudujGrom();if(!spokojnie){narysujGrom(n,az,dal);gromT=.42;bl=mix(1.5,.45,(dal-700)/2600)*(js?0:1)}
            const e=kam.matrixWorld.elements,g=mix(.62,.20,(dal-700)/2600)*(wn?.55:1)*(js?.25:1);if(!document.hidden)graj('trueno',g,{za:dal/343,nr:dal>2000?2:los(n,5)<.5?0:1,pan:(sin(az)*e[0]+cos(az)*e[2])*.6,lp:mix(7000,1100,(dal-700)/2600)*(wn?.5:1),v:.9+los(n,6)*.15});if(gram()&&!P.truenoR&&dal<2200)setTimeout(()=>raz('truenoR','Un trueno. La tormenta está cerca.','el trueno','grzmot'),dal/343*1000+900)}}}
      this.wSrodku(js,wn);
      if(gromT>0){gromT-=dt;grom.visible=gromT>0&&!wn&&!js;grom.material.opacity=kl(gromT/.30,0,1)}pogoda.blysk=bl>.01?(bl*=Math.exp(-dt*7.5)):bl=0;
      const widac=p>.01&&gram()&&!js;if(!sKr){if(!widac)return;zbudujKrople();zbudujBryzgi()}sKr.visible=widac;sBr.visible=widac&&!wn;if(!widac)return;
      const K=kam.position,w=X.wiatrU.value,k=1.15;uKr.uK.value.copy(K);uKr.uW.value.set(sin(k)*(.7+1.5*w),0,cos(k)*(.7+1.5*w));const s=uKr.uS.value;s.x=(s.x+uKr.uW.value.x*dt)%690;s.z=(s.z+uKr.uW.value.z*dt)%690;s.y=(s.y+9.5*dt)%(264*CIAG);
      uKr.uPx.value=2*Math.tan(kam.fov*PI/360)/(X.rend.domElement.height||900);uKr.uKo.value.copy(nieboU.uHor.value).multiplyScalar(1.22).addScalar(.045+.03*(1-noc()));uKr.uSp.value=mix(.38,.66,p)*mix(1,.62,noc());sKr.geometry.instanceCount=floor(ILE*(.18+.82*p));
      if(hypot(K.x-sx,K.z-sz)>1.5){sx=K.x;sz=K.z;if(!dachy)zbierzDachy();const l=dachy.map(d=>[max(0,hypot(d.x-K.x,d.z-K.z)-max(d.a,d.b)),d]).sort((a,b)=>a[0]-b[0]);for(let i=0;i<NAJ;i++){const d=l[i]?.[1];if(d&&l[i][0]<34){uA.value[i].set(d.x,d.z,d.c,d.s);uB.value[i].set(d.a,d.b,d.y,0)}else uB.value[i].set(0,0,-999,0)}}
      if(sBr.visible){const {A,B}=sBr.userData,n=floor(NB*(.25+.75*p));uBr.uSp.value=mix(.42,.62,p)*mix(1,.55,noc());let ile=14;for(let i=0;i<NB;i++){const b=bryzgi[i];b.t+=dt/b.T;if(b.t>=1){if(i<n&&ile-->0)posiej(b);else b.t=1}if(b.t>=1){B.setX(i,1);continue}A.setXYZW(i,b.x,b.y,b.z,b.r);B.setXYZW(i,b.t,b.w,b.l,0)}A.needsUpdate=B.needsUpdate=true}
      if(p>.3&&!wn)raz('lluviaR','Está lloviendo. Huele a tierra mojada.','la lluvia','deszcz')},
    /* błyski w środku wieży: widać je z daleka, zanim zacznie padać, i jeszcze gdy burza odchodzi. Z zegara, więc u obu osób w tej samej chwili */
    wSrodku(js,wn){const v=CH.uBl_.value;v.w=0;if(pogoda.wieza===null||!gram()||js)return;const T=S().dz*24+S().h-pogoda.wieza,s=floor(T/.085),t=((T/.085-s)-.25)*.085*GODZ,n=floor(pogoda.wieza)*131+s;if(los(n,11)>.62||t<0)return;const g=glowna();if(!g)return;
      const d=hypot(g.x,g.z)||1,bliz=d<g.r*1.4,az=bliz?los(n,12)*6.28:Math.atan2(g.x,g.z)+(los(n,12)-.5)*1.3*Math.atan(g.r/d),el=bliz?.5+los(n,13)*.6:Math.atan(g.top*(.25+.5*los(n,13))/d);v.set(sin(az)*cos(el),sin(el),cos(az)*cos(el),0);
      if(!spokojnie)v.w=(Math.exp(-t*7)+.8*(t>.34?Math.exp(-(t-.34)*5):0))*(.75+.35*los(n,14));
      if(s!==ostSr){ostSr=s;if(t<.5&&los(n,15)<.45&&!document.hidden)graj('trueno',mix(.16,.05,kl(d/16,0,1))*(wn?.5:1),{za:min(22,1.5+d*1000/343),nr:2,pan:sin(az-Math.atan2(-kam.matrixWorld.elements[8],-kam.matrixWorld.elements[10]))*-.5,lp:mix(900,380,kl(d/16,0,1)),v:.85+los(n,16)*.12})}},
    /* do zdjęć i do czytania w widoku: deszcz przed nami, najbliższe kałuże, chmura i tęcza */
    kadr(){const l=[],e=kam.matrixWorld.elements,f=V(-e[8],0,-e[10]).normalize(),K=kam.position,wn=wewn();if(ja.jask||jaskinia())return l;const d=(es,pl,x,y,z,r,dal,o={})=>{const p=V(x,y,z);l.push({es,pl,p,r,q:p,dal,...o})};
      if(pogoda.pada>.12)d('la lluvia','deszcz',K.x+f.x*6+f.z*1.6,K.y+.5,K.z+f.z*6-f.x*1.6,.8,30,{duch:1});
      if(pogoda.kal>.2&&!wn){const g=[];for(let a=2;a<14;a+=.8)for(let b=-5;b<=5;b+=.8){const x=K.x+f.x*a+f.z*b,z=K.z+f.z*a-f.x*b;if(kaluza(x,z)>.95&&W.ziemia(x+.4,z)<W.ziemia(x,z)+.03&&abs(W.ziemia(x-.4,z)-W.ziemia(x,z))<.03&&!podDachem(x,z,K.y)&&X.trawaTu(x,z)<.2&&g.length<3&&!g.some(q=>hypot(q[0]-x,q[1]-z)<3))g.push([x,z])}for(const [x,z] of g)d('el charco','kałuża',x,hypot(x,z)<X.PLAC?.05:W.ziemia(x,z)+.03,z,.35,16)}
      if(grom?.visible&&gromP)d('el relámpago','błyskawica',gromP.x,gromP.y,gromP.z,50,4000,{duch:1});
      if(pogoda.tecza>.25){const s=ciala.slo.value,az=Math.atan2(-s.x,-s.z),el=42*PI/180-Math.asin(s.y);if(el>.05)d('el arcoíris','tęcza',K.x+sin(az)*600,K.y+Math.tan(el)*600,K.z+cos(az)*600,40,2000,{duch:1})}return l},
    /* pierwsza tęcza: dopiero gdy ktoś na nią spojrzy */
    patrz(){if(pogoda.tecza<.4||P.arcoR||wewn()||ja.jask)return;const s=ciala.slo.value,e=kam.matrixWorld.elements,d=hypot(s.x,s.z)||1;if((-e[8]*-s.x+-e[10]*-s.z)/d>.75)raz('arcoR','¡Un arcoíris! Siempre está al otro lado del sol.','el arcoíris','tęcza')}}}
