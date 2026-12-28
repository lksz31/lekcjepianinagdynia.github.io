/* Prześcieradło na tyczce nad kanionem: znak dla wsi, że w młynie jest gotowa mąka. Wisi w dni, gdy wóz jedzie do Paca, aż do jego powrotu,
   i w dzień poprzedni; na noc ktoś je zdejmuje. Kołysze się na wietrze, a z daleka stoi, żeby nic nie kosztowało. */
import * as X from './silnik.js';import {KURS,POWROT} from './era.js';
const {THREE,V}=X,{sin,cos,hypot}=Math;
export const TYCZKA={x:134,z:50,k:-.85};
export const maka=(dz,h)=>KURS(dz)?h>6.6&&h<POWROT:h>9&&h<20.3;
export function stworzSabane(){let m=null,p0,t=0,licz=0;
  function buduj(){const g=new THREE.PlaneGeometry(1.75,1.9,16,12).rotateY(Math.PI/2);p0=g.attributes.position.array.slice();m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0xfbf8f0,roughness:.9,side:THREE.DoubleSide}));m.castShadow=true;m.applyMatrix4(X.macierz(TYCZKA.x,X.H(TYCZKA.x,TYCZKA.z),TYCZKA.z,TYCZKA.k).multiply(X.macierz(.05,4.0,.95)));X.scena.add(m);ruch(0)}
  /* u góry trzymają ją klamerki, dół ucieka z wiatrem i faluje */
  function ruch(t){const p=m.geometry.attributes.position,w=X.wiatrU.value??1,s=.75+.25*sin(t*.55);for(let i=0;i<p.count;i++){const y=p0[i*3+1],u=p0[i*3+2],v=(.95-y)/1.9;p.setXYZ(i,-.44*v*v*s+(.03+.10*w)*sin(u*4.2+v*3.6-t*2.6)*v,y+.08*v*sin(u*2+t*.9),u+.05*v*sin(t*1.1+v*2))}p.needsUpdate=true;m.geometry.computeVertexNormals()}
  return{wisi:()=>!!m?.visible,tyk(dt,S,ja){t+=dt;if((licz+=dt)<.03)return;licz=0;const d=hypot(ja.x-TYCZKA.x,ja.z-TYCZKA.z);if(!m){if(d<160&&!ja.jask)buduj();else return}m.visible=maka(S.dz,S.h)&&!ja.jask;if(m.visible&&d<55)ruch(t)}}}
