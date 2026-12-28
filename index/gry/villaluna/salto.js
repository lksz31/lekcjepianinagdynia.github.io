/* Skok z wodospadu: woda ze strumyka wypada ze szczeliny w ścianie kanionu, kilkanaście metrów nad jeziorkiem. Z półki obok da się skoczyć (spacja albo klik w wodę w dole):
   tor lotu jest policzony z góry i kończy się zawsze tam, gdzie najgłębiej, więc nie ma w co uderzyć. Potem chwila pod wodą, wypłynięcie
   i pływanie aż do miejsca, gdzie znowu sięga się dna. Do jeziorka można też wejść z brzegu, a tak samo pływa się w jeziorze przy jaskini. Lot widać u obu osób, bo leci zwykłe położenie. */
import {graj} from './nagrania.js';
import * as X from './silnik.js';
import {ziemia} from './swiat.js';
import {zWodosp,KRAS,odplyw,jezD} from './kras.js';
const {THREE,scena,czas,kl,mix,gl,rng}=X,{sin,cos,hypot,min,max,exp,abs,PI,sqrt}=Math;
export const JEZ={x:KRAS.lej[0]+.7,z:zWodosp,r:KRAS.lej[1]+1.5,y:X.lustroRzeki(zWodosp)+.02};
const PROG={x0:80.8,x1:84,z0:zWodosp+.7,z1:zWodosp+3.9},G=12,V0=4.4;
/* jeziorko razem z początkiem odpływu: tu się pływa */
export const wJeziorku=(x,z)=>x>82.6&&x<101&&z>54&&z<70&&(hypot(x-KRAS.lej[0],z-JEZ.z)<JEZ.r||x>87&&abs(z-odplyw(x))<3.4);
/* jezioro przy jaskini */
const LAGO={y:KRAS.woda},wLago=(x,z)=>x>2&&x<40&&z>66&&z<106&&jezD(x,z)<.6;
/* woda, w której się pływa: {y} – lustro */
export const strefa=(x,z)=>wJeziorku(x,z)?JEZ:wLago(x,z)?LAGO:null;
export function stworzSkok({ja,DZ,doSiebie,wolneRece,osoby}){
  /* ---------- plusk: krople, kręgi i bąble ---------- */
  const N=X.dotyk?40:90,r=rng(5511),kropla=new THREE.MeshStandardMaterial({color:0xe6f4f4,roughness:.15,transparent:true,opacity:.85}),M=new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,5),kropla,N),lec=[],o=new THREE.Object3D(),NIC=new THREE.Matrix4().makeScale(0,0,0);
  for(let i=0;i<N;i++){lec.push(null);M.setMatrixAt(i,NIC)}M.frustumCulled=false;M.visible=false;M.renderOrder=5;scena.add(M);
  const kregi=[0,1,2].map(i=>{const m=new THREE.Mesh(new THREE.RingGeometry(.80,1,44).rotateX(-PI/2),new THREE.MeshStandardMaterial({color:0xf2fafa,roughness:.5,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true}));m.visible=false;m.renderOrder=4;scena.add(m);return{m,t:9,i}});
  let ile=0,zaslona=null,brod=0,mok=0,grunt=0,lus=JEZ.y,lusK=JEZ.y;
  function chlup(x,z,sila=1,y=JEZ.y){lusK=y;for(let i=0;i<N;i++){const k=i/N,a=r()*6.283,w=k<.6?(.5+r()*1.5)*sila:(1.6+r()*2.2)*sila,up=k<.6?(3.6+r()*4.2)*sqrt(sila):(1.4+r()*2)*sila;lec[i]={x:x+cos(a)*.35,y:y+.05,z:z+sin(a)*.35,u:cos(a)*w,v:up,w:sin(a)*w,s:(.018+r()*r()*.055)*mix(.6,1,sila),t:0}}ile=N;M.visible=true;for(const k of kregi){k.t=-k.i*.28;k.s=sila;k.m.position.set(x,y+.035+k.i*.004,z)}}
  function tykWody(dt){if(ile){ile=0;for(let i=0;i<N;i++){const q=lec[i];if(!q)continue;q.t+=dt;q.v-=9.8*dt;q.x+=q.u*dt;q.y+=q.v*dt;q.z+=q.w*dt;if(q.y<lusK-.05&&q.v<0){lec[i]=null;M.setMatrixAt(i,NIC);continue}ile++;o.position.set(q.x,q.y,q.z);const e=1+min(1.6,abs(q.v)*.14);o.rotation.set(0,0,0);o.scale.set(q.s,q.s*e,q.s);o.updateMatrix();M.setMatrixAt(i,o.matrix)}M.instanceMatrix.needsUpdate=true;if(!ile)M.visible=false}
    for(const k of kregi){if(k.t>4)continue;k.t+=dt;const t=k.t;k.m.visible=t>0&&t<4;if(t>0){const R=(.4+t*1.15)*mix(.45,1,k.s);k.m.scale.set(R,1,R);k.m.material.opacity=.30*k.s*gl(0,.2,t)*gl(4,.6,t)}}}
  /* pod wodą: wszystko robi się zielone i ciemne, im głębiej, tym bardziej */
  function woda(g){if(g<=0&&!zaslona)return;if(!zaslona){zaslona=document.createElement('div');Object.assign(zaslona.style,{position:'fixed',inset:'0',pointerEvents:'none',background:'radial-gradient(circle at 50% 18%,rgba(74,158,156,.80),rgba(18,78,86,.90) 55%,rgba(8,44,54,.96))'});X.plotno.after(zaslona)}zaslona.style.opacity=g<=0?0:kl(.62+g*.35);zaslona.style.display=g<=0?'none':''}
  /* ---------- lot ---------- */
  const przyProgu=()=>!ja.jask&&!ja.lot&&!ja.plyn&&ja.x>PROG.x0&&ja.x<PROG.x1&&ja.z>PROG.z0&&ja.z<PROG.z1&&ja.y<-5.5&&ja.y>-9;
  const naZewnatrz=()=>sin(ja.k)>.62;
  function skocz(){if(!przyProgu())return false;if(!wolneRece()){doSiebie('Con las manos ocupadas, no.');return true}
    const y0=ja.y,H=y0+1.0-JEZ.y,T=(V0+sqrt(V0*V0+2*G*H))/G;ja.lot={f:'lot',t:0,T,x0:ja.x,z0:ja.z,y0,x1:JEZ.x,z1:JEZ.z+(r()-.5)*.8,s:JEZ,v0:V0};lus=JEZ.y;ja.idzie=ja.praca=null;ja.vx=ja.vz=0;ja.vs=ja.sk=0;DZ.krok('');return true}
  /* puszczona lina nad jeziorem (cuerda.js): leci się dalej z tą samą prędkością */
  function rzuc(vz,vy){const H=max(.2,ja.y+1.0-LAGO.y),T=(vy+sqrt(vy*vy+2*G*H))/G;ja.lot={f:'lot',t:0,T,x0:ja.x,z0:ja.z,y0:ja.y,x1:ja.x,z1:ja.z+vz*T,s:LAGO,v0:vy,lina:1};lus=LAGO.y;ja.idzie=ja.praca=null;ja.vx=ja.vz=0;ja.vs=ja.sk=0}
  /* zwraca true, dopóki lot albo woda same prowadzą */
  function lec_(dt){const q=ja.lot,LU=q.s.y;q.t+=dt;
    if(q.f==='lot'){const k=min(1,q.t/q.T),bok=q.lina?k:1-Math.pow(1-min(1,k*1.9),3);ja.x=mix(q.x0,q.x1,k);ja.z=mix(q.z0,q.z1,bok);ja.y=q.y0+q.v0*q.t-G/2*q.t*q.t;ja.oczy=mix(ja.oczy,1.36,1-exp(-dt*6));ja.g=mix(ja.g,k<.25?-.25:-.62,1-exp(-dt*2.4));
      if(k>=1){q.f='pod';q.t=0;q.v=-sqrt(2*G*max(1,q.y0-LU));q.y=ja.y;DZ.plusk();graj('plusk',.34,{nr:0,v:.72});graj('plusk',.16,{nr:0,v:1.05,za:.13});chlup(ja.x,ja.z,q.lina?.75:1,LU)}}
    else{/* woda hamuje, potem wypycha do góry */const dno=ziemia(ja.x,ja.z)+.35-ja.oczy*.35,cel=LU+.20-ja.oczy;q.v+=((cel-ja.y)*7.5+1.2-q.v*3.4*(1+abs(q.v)*.16))*dt;ja.y=max(dno,ja.y+q.v*dt);if(ja.y===dno)q.v=max(0,q.v);if(q.lina)ja.z+=.35*dt;else ja.x+=.45*dt;ja.g=mix(ja.g,.12,1-exp(-dt*1.6));
      if(q.t>.9&&ja.y>cel-.10){ja.lot=null;ja.plyn=1;lus=LU;brod=0;graj('chlup',.16);chlup(ja.x,ja.z,.35,LU);if(!mok++)doSiebie('¡Qué fría está el agua! ¡Otra vez!')}}
    return true}
  /* pływanie: a – w bok, b – do przodu */
  function plyn(dt,a,b,odbij){const l=hypot(a,b),t=1-exp(-dt*3.2),s=sin(ja.k),c=cos(ja.k),v=l>1?1.9/l:1.9,cel=lus+.17+.035*sin(czas.value*1.9)+.02*sin(czas.value*3.1+1)-ja.oczy;
    ja.vx=mix(ja.vx,(s*b-c*a)*v,t);ja.vz=mix(ja.vz,(c*b+s*a)*v,t);const x0=ja.x,z0=ja.z,ok=(x,z)=>strefa(x,z)?.y===lus&&ziemia(x,z)<lus+.12;let [nx,nz]=odbij(ja.x+ja.vx*dt,ja.z+ja.vz*dt);
    if(ok(nx,nz)){ja.x=nx;ja.z=nz}else if(ok(nx,z0)){ja.x=nx;ja.vz*=.5}else if(ok(x0,nz)){ja.z=nz;ja.vx*=.5}else ja.vx=ja.vz=0;
    ja.y=mix(ja.y,cel,1-exp(-dt*5));ja.oczy=mix(ja.oczy,1.36,1-exp(-dt*6));const pr=hypot(ja.x-x0,ja.z-z0)/max(dt,.001);if((brod+=pr*dt)>1.35){brod=0;graj('chlup',.10)}
    if(ziemia(ja.x,ja.z)>lus-.74){ja.plyn=0;ja.dobre=[ja.x,ja.z,ja.y]}return pr*.25}
  const byli={};
  return{przyProgu,skocz,rzuc,wolno:()=>wolneRece(),
    /* spacja: na progu, twarzą do wody */
    spacja:()=>przyProgu()&&naZewnatrz()?skocz():false,
    idz(dt,a,b,odbij){if(ja.lot){lec_(dt);return 0}const s=!ja.plyn&&!ja.jask?strefa(ja.x,ja.z):null;if(s&&ja.y<s.y-.3&&ziemia(ja.x,ja.z)<s.y-.86){lus=s.y;ja.plyn=1;brod=0;ja.idzie=null;if(s===LAGO){graj('chlup',.14);for(const k of kregi){k.t=-k.i*.28;k.s=.3;k.m.position.set(ja.x,lus+.035+k.i*.004,ja.z)}if(!grunt++)doSiebie('Aquí ya no toco el fondo.')}}return ja.plyn?plyn(dt,a,b,odbij):null},
    oferty(daje,patrzy,of){if(przyProgu()&&naZewnatrz()&&wolneRece())daje(max(patrzy(85.4,-10.2,JEZ.z,7,2.4),patrzy(JEZ.x,JEZ.y,JEZ.z,17,5)*.9),()=>of('la cascada','wodospad','Salta al agua',skocz))},
    tyk(dt,kam){tykWody(dt);woda(ja.jask?0:(ja.lot?.f==='pod'||ja.plyn)&&kam.position.y<lus-.02?min(1,(lus-kam.position.y)/1.6)+.001:0);
      /* druga osoba skacze: plusk widać także u nas */for(const i in osoby){const q=osoby[i],b=byli[i];if(q.jest&&b!==undefined&&b>JEZ.y+.9&&q.y<=JEZ.y+.9&&hypot(q.x-JEZ.x,q.z-JEZ.z)<2.4)chlup(q.x,q.z,1);else if(q.jest&&b>LAGO.y+.1&&q.y<=LAGO.y+.1&&abs(q.x-28.8)<1.5&&q.z>72.8&&q.z<80)chlup(q.x,q.z,.75,LAGO.y);byli[i]=q.jest?q.y:undefined}}}}
