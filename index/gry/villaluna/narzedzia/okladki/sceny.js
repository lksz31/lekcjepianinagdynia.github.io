/* Sceny na okładki książek z historią (historie-dane.js): numer książki → {kolor, kam, slonce, buduj}. Bez liter i bez zdradzania zakończeń. */
import * as THREE from '../../vendor/three.module.min.js';
import {rng} from './szkic.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),{sin,cos,PI}=Math;
export const K={};let S=null,gr=0;
const M=(g,x=0,y=0,z=0,o={},rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(g);m.position.set(x,y,z);m.rotation.set(rx,ry,rz,'YXZ');m.userData={gr:o.gr,...o};m.castShadow=m.receiveShadow=true;(o.do||S).add(m);return m};
const P=(a,b,c,x,y,z,o,rx,ry,rz)=>M(new THREE.BoxGeometry(a,b,c),x,y,z,o,rx,ry,rz),C=(r1,r2,h,x,y,z,o,rx,ry,rz,n=28)=>M(new THREE.CylinderGeometry(r1,r2,h,n),x,y,z,o,rx,ry,rz),B=(r,x,y,z,o={},sx=1,sy=1,sz=1)=>M(new THREE.SphereGeometry(r,40,28).scale(sx,sy,sz),x,y,z,{gladki:1,...o});
const T=(l,z,o={})=>M(new THREE.LatheGeometry(l.map(([x,y])=>new THREE.Vector2(x,y)),48),...z,{gladki:1,...o}),R=(pts,r,o={},n=40)=>M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,8),0,0,0,{gladki:1,...o});
const G=(x,y,z,ry=0,rx=0,rz=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.set(rx,ry,rz,'YXZ');S.add(g);return g};
/* zwykłe wiejskie krzesło z plecionym siedziskiem */
function krzeslo(g,o={}){const a={do:g,...o};for(const x of [-.2,.2]){C(.018,.021,.46,x,.23,.19,a);const l=C(.016,.021,.98,x,.49,-.19,a,.0);l.rotation.x=-.07}for(const [y,z] of [[.13,.19],[.24,.19]])C(.011,.011,.40,0,y,z,a,0,0,PI/2);for(const x of [-.2,.2])for(const y of [.17,.29])C(.011,.011,.38,x,y,0,a,PI/2);P(.44,.03,.42,0,.455,0,{...a,kol:o.siedz??.0,wzdluz:[1,0,0]});for(let i=0;i<7;i++)P(.44,.006,.006,0,.473,-.18+i*.06,{...a,czysty:1});for(const y of [.62,.76,.90])P(.40,.055,.016,0,y,-.205-(y-.49)*.07,a)}

K[3]={kolor:'#d9772b',kam:[[.95,1.12,3.25],[.03,.80,0],31],slonce:[2.2,2.6,2.4],buduj(){
  /* próg, drzwi z desek i kreski kredą; pomarańcza sama na stopniu */
  P(5,.5,3,0,-.25,1.2,{});P(1.5,.16,.62,0,.08,.36,{});P(4,4,.3,2.62,2,-.16,{czysty:0});P(4,4,.3,-2.62,2,-.16,{});P(.10,2.4,.12,-.58,1.2,-.02,{});P(.10,2.4,.12,.58,1.2,-.02,{});for(let i=0;i<6;i++)P(.172,2.3,.05,-.447+i*.179,1.31,-.12,{ciemny:.12,wzdluz:[0,1,0]});for(const y of [.42,1.95])P(1.06,.12,.03,0,y,-.083,{ciemny:.1,wzdluz:[1,0,0]});
  C(.035,.035,.03,.40,1.02,-.07,{ciemny:.4},PI/2);M(new THREE.TorusGeometry(.055,.010,8,24),.40,.955,-.045,{ciemny:.5});
  const r=rng(5);for(let w=0;w<4;w++)for(let i=0;i<(w===3?4:5);i++){const x=-.36+w*.155+(i<4?i*.026:.040),y=1.42-(w%2)*.012;P(.0085,i<4?.105:.15,.004,x,y,-.092,{czysty:1,kol:1},0,0,i<4?(r()-.5)*.16:1.02)}
  B(.125,.10,.282,.40,{kol:1},1,.95,1);C(.009,.014,.03,.105,.408,.40,{ciemny:.5});const l=M(new THREE.SphereGeometry(.085,18,12).scale(1,.12,.46),.19,.425,.41,{ciemny:.35,gladki:1},0,.5,.35)}};
K[6]={kolor:'#4f7d78',kam:[[.42,1.06,2.35],[-.03,.575,0],31],slonce:[-2.4,2.6,1.9],buduj(){
  /* słój ze wskazówkami zegarów między soczewicą i mydłem, na półce */
  P(3.4,.07,.62,0,.215,0,{wzdluz:[1,0,0]});P(3.6,3,.06,0,1.2,-.36,{});for(const x of [-.95,.95])P(.05,.24,.40,x,.06,0,{});
  const szk={gladki:1,czysty:1,gr:'szklo'},s=(q,y)=>[q,y];const prof=[[0,.0],[.215,.0],[.235,.03],[.235,.40],[.19,.475],[.175,.49],[.175,.535]];
  /* sylwetka szkła: cienkie obręcze zamiast ścianki, żeby było widać środek */for(const [q,y,g] of [[.235,.03,.006],[.232,.40,.004],[.18,.50,.007],[.18,.535,.007]])M(new THREE.TorusGeometry(q,g,8,60),0,.25+y,0,{gladki:1,czysty:1},PI/2);for(const a of [0,PI])R(prof.slice(1).map(([q,y])=>[cos(a+.17)*q,.25+y,-sin(a+.17)*q]),.005,{czysty:1});
  C(.195,.195,.055,0,.815,0,{kol:1});C(.03,.04,.045,0,.862,0,{kol:1});
  const r=rng(12);for(let i=0;i<46;i++){const a=r()*6.28,q=.03+r()*.155,y=.285+(i/46)*.33,d=i%3===0,L=d?.105+r()*.05:.075+r()*.03,g=G(cos(a)*q*.8,y,sin(a)*q*.8,r()*6.28,(r()-.5)*1.5,(r()-.5)*2.6),o={do:g,ciemny:i%4?.55:.2,kol:i%5===0?1:0};const sh=new THREE.Shape();sh.moveTo(-.007,-.02);sh.lineTo(-.011,L*.45);sh.lineTo(d?-.004:-.024,L*.62);sh.lineTo(0,L);sh.lineTo(d?.004:.024,L*.62);sh.lineTo(.011,L*.45);sh.lineTo(.007,-.02);sh.closePath();M(new THREE.ExtrudeGeometry(sh,{depth:.005,bevelEnabled:false}),0,0,0,o);M(new THREE.TorusGeometry(.013,.005,6,14),0,-.028,.002,o)}
  /* woreczek soczewicy i kostka mydła */T([[0,0],[.15,0],[.185,.06],[.18,.17],[.10,.27],[.055,.30],[.06,.32],[.11,.37],[.09,.375],[0,.33]],[-.56,.25,.02],{ciemny:.08});M(new THREE.TorusGeometry(.060,.012,8,24),-.56,.555,.02,{kol:1},PI/2);for(let i=0;i<26;i++)B(.013,-.40+r()*.17,.258,.12+r()*.15,{kol:.8,ciemny:.2},1,.45,1);
  P(.24,.10,.15,.52,.30,.06,{gladki:0},0,.35);P(.20,.012,.11,.52,.352,.06,{czysty:1},0,.35)}};
K[11]={kolor:'#3f6480',kam:[[1.75,1.55,3.9],[.18,.50,-.4],33],slonce:[-1.6,2.6,-2.2],buduj(){
  /* kuchenne krzesło na plaży, przodem do morza; na oparciu koc, obok ślady bosych stóp */
  const r=rng(3),z=new THREE.PlaneGeometry(14,9,90,60).rotateX(-PI/2),p=z.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getZ(i);p.setY(i,.05*sin(x*1.1+y*.5)+.03*sin(x*2.7-y*1.3)+(y<-1.6?-(-1.6-y)*.10:0))}z.computeVertexNormals();M(z,0,-.02,1.4,{gladki:1});
  const m=new THREE.PlaneGeometry(40,26,1,60).rotateX(-PI/2),q=m.attributes.position;for(let i=0;i<q.count;i++)q.setY(i,.035*sin(q.getZ(i)*3.1));m.computeVertexNormals();M(m,0,-.17,-14.6,{kol:1,gladki:1,wzdluz:[1,0,0]});
  const g=G(0,.02,0,PI-.35);krzeslo(g,{});const ks=[];const koc=new THREE.PlaneGeometry(.40,.92,16,44),k=koc.attributes.position;for(let i=0;i<k.count;i++){const x=k.getX(i),s=(k.getY(i)+.46)/.92,L=s*.92;let y,zz;if(L<.40){y=.965-(.40-L);zz=-.262-.004*sin(x*30)}else if(L<.46){const a=(L-.40)/.06*PI;y=.965+.018*sin(a);zz=-.245-.018*cos(a)}else{y=.965-(L-.46);zz=-.222+.012*sin(x*26+L*3)+(L-.46)*.10}k.setXYZ(i,x*(1+.05*sin(L*9)),y,zz)}koc.computeVertexNormals();M(koc,0,0,0,{do:g,kol:1,gladki:1,wzdluz:[0,1,0]});
  for(let i=0;i<9;i++){const t=i/8,x=.35+t*1.5+(i%2?.10:-.10),y=.75+t*2.1;const f=M(new THREE.SphereGeometry(.075,14,8).scale(.62,.10,1.3),x,.052*sin(x*1.1+(y-1.4)*.5)+.015,y,{ciemny:.62,gladki:1},0,.55)}
  M(new THREE.SphereGeometry(.42,40,30),-1.2,2.75,-13,{czysty:1,gladki:1})}};
export function zrob(nr){S=new THREE.Scene();const D=K[nr];D.buduj();S.add(new THREE.AmbientLight(0xffffff,.55));const s=new THREE.DirectionalLight(0xffffff,3.0);s.position.set(...D.slonce).multiplyScalar(2);s.castShadow=true;s.shadow.mapSize.set(2048,2048);Object.assign(s.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:20});s.shadow.bias=-.0006;s.shadow.normalBias=.01;S.add(s);const kam=new THREE.PerspectiveCamera(D.kam[2],7/9,.05,60);kam.position.set(...D.kam[0]);kam.lookAt(...D.kam[1]);kam.updateMatrixWorld();return{scena:S,kam,kolor:D.kolor}}
