/* Miękki cień pod drobnym stworzeniem. Cień od słońca jest na nie za gruby (jedna kropka mapy cieni ma ponad dwa centymetry),
   więc bez tej plamki owad wygląda, jakby wisiał nad ziemią. Taką samą plamkę mają postacie (gra.js, cienM). Wszystkie plamki jednej grupy to jedno rysowanie. */
import {THREE,scena} from './silnik.js';
const {min,max}=Math;let mat=null;
function material(){if(mat)return mat;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(0,0,0,.95)');q.addColorStop(.55,'rgba(0,0,0,.60)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64);
  return mat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3})}
/* ile miejsca na ziemi zajmuje wzór: [szerokość, długość, środek w przód]; długie nogi i czułki prawie nie dają cienia, dlatego szerokość jest ograniczona */
export function slad(siatki){const b=new THREE.Box3(),d=new THREE.Box3();for(const m of siatki){m.geometry.boundingBox||m.geometry.computeBoundingBox();b.union(d.copy(m.geometry.boundingBox))}const x=b.max.x-b.min.x,z=b.max.z-b.min.z;return[min(x,z*.9)*1.45,min(z,x*4)*1.45,(b.max.z+b.min.z)/2]}
export function stworzCienie(ile){const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),material(),ile);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.count=0;m.visible=false;m.renderOrder=-1;scena.add(m);const A=new THREE.Matrix4(),s=new THREE.Vector3();let n=0;
  return{od(){n=0},
    /* M: macierz stworzenia, S: jego ślad, w: jak wysoko jest nad ziemią. Im wyżej, tym plamka mniejsza */
    pod(M,[a,b,c],w=0){if(n>=ile||w>.5)return;const k=1-min(.8,max(0,w)*1.8);A.copy(M).multiply(_t.makeTranslation(0,.0015,c)).scale(s.set(a*k,1,b*k));if(w>0)A.elements[13]-=w;m.setMatrixAt(n++,A)},
    do(){m.count=n;m.visible=n>0;if(n)m.instanceMatrix.needsUpdate=true}}}
const _t=new THREE.Matrix4();
