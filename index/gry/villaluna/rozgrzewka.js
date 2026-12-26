/* Rozgrzewka: karta graficzna dostaje programy, tekstury i bryły zawczasu i małymi porcjami, więc gra nie staje w miejscu, gdy pierwszy raz
   się na coś spojrzy. programy(): na raz, za obrazem startowym, a sterownik układa je obok gry. krok(ms): kilka brył na klatkę, od najbliższych.
   Tylko okolica (PROMIEN): cała wyspa naraz nie zmieściłaby się w pamięci słabszych urządzeń. */
import {THREE,rend,scena,kam} from './silnik.js';import {mgla} from './mgla.js';
const PROMIEN=75,CO=2500;/* metry i co ile milisekund przeglądamy okolicę od nowa */
const spij=ms=>new Promise(r=>setTimeout(r,ms));
let mg0=null,cel=null,mini=null,oko=null,lista=[],kiedy=-1e9;const byly=new WeakSet(),teks=new WeakSet(),kula=new THREE.Sphere();
/* sklad: gra rysuje do jego obrazu, a nie prosto na ekran, i od tego zależy, jaki program powstanie */
/* karty: scena z napisami, która rysuje się prosto na ekran */
export async function programy(sklad,ms=15000,karty=null){const c=rend.getRenderTarget();rend.setRenderTarget(sklad.renderTarget2);const p=[];try{p.push(rend.compileAsync(scena,kam));const l=cienie(),mg=scena.fog;/* cienie rysują się bez mgły, a mgła należy do klucza programu */if(l.length)try{scena.fog=null;p.push(rend.compileAsync({traverse:f=>l.forEach(([o,s])=>{s();f(o)}),traverseVisible(){}},kam,scena))}finally{scena.fog=mg}/* mgła: przebieg na cały obraz, który włącza się dopiero nocą i o świcie */if(!mg0){mg0=new THREE.Scene();mg0.add(new THREE.Mesh(new THREE.PlaneGeometry(1,1),mgla.mat))}rend.setRenderTarget(mgla.cel);p.push(rend.compileAsync(mg0,kam));if(karty){rend.setRenderTarget(null);p.push(rend.compileAsync(karty,kam))}}finally{rend.setRenderTarget(c)}await Promise.race([Promise.all(p).catch(()=>{}),spij(ms)])}
/* Cienie mają własne programy, a compileAsync ich nie zna. Dla każdego rodzaju siatki, która rzuca cień, dajemy mu tę samą siatkę z materiałem głębi, takim, jaki
   wybierze potem rysowanie cieni (three: getDepthMaterial). Jeden przedstawiciel na rodzaj wystarczy, programy są wspólne */
const STRONA=[1,0,2],znaneC=new Set();
function cienie(){const l=[];scena.traverse(o=>{if(!o.isMesh||!o.castShadow||!o.geometry?.attributes.position)return;for(const m of [].concat(o.material)){if(!m)continue;const a=o.geometry.attributes,wl=o.customDepthMaterial,at=m.alphaTest>0,str=m.shadowSide??STRONA[m.side];
    const k=[wl?wl.uuid:'',o.isInstancedMesh?1:0,o.isInstancedMesh&&o.instanceColor?1:0,o.isSkinnedMesh?1:0,!!a.uv,!!a.normal,a.color?.itemSize,!!a.tangent,at,!!m.map&&m.map.channel,!!m.alphaMap,str,m.map?.colorSpace].join();if(znaneC.has(k))continue;znaneC.add(k);
    const d=wl||new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
    l.push([Object.create(o,{material:{value:d}}),()=>{d.side=str;d.map=m.map;d.alphaMap=m.alphaMap;d.alphaTest=m.alphaTest}])}});return l}
/* rzeczy, których karta jeszcze nie ma: najbliższa na końcu listy */
function przejrzyj(x,z){lista=[];const f=o=>{if((o.isMesh||o.isPoints||o.isLine)&&o.geometry?.attributes.position&&!byly.has(o.geometry)){const g=o.geometry;if(!g.boundingSphere&&g.attributes.position.array)g.computeBoundingSphere();if(g.boundingSphere){kula.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);const d=Math.hypot(kula.center.x-x,kula.center.z-z)-kula.radius;/* to, czego teraz nie widać (mieszkańcy przed wejściem do gry, rzeczy w skrzyniach), idzie później i tylko, gdy jest niewielkie */const wid=o.visible&&o.parent?.visible!==false;if(d<PROMIEN&&(wid||g.attributes.position.count<4e4))lista.push([wid?d:d+PROMIEN,o])}}for(const q of o.children)f(q)};f(scena);lista.sort((a,b)=>b[0]-a[0])}
const obrazy=m=>{for(const k of ['map','normalMap','roughnessMap','emissiveMap','alphaMap']){const t=m[k];if(t&&!teks.has(t)){teks.add(t);if(t.image)rend.initTexture(t)}}};
/* x, z: okolica; ms: ile czasu wolno zużyć w tej klatce. Zwraca, ile rzeczy zostało */
export function krok(x,z,ms){
  const t0=performance.now();if(!lista.length){if(t0-kiedy<CO)return 0;kiedy=t0;przejrzyj(x,z);if(!lista.length)return 0}
  if(!cel){cel=new THREE.WebGLRenderTarget(1,1,{depthBuffer:false});oko=new THREE.PerspectiveCamera();mini=new THREE.Scene();mini.matrixAutoUpdate=mini.matrixWorldAutoUpdate=false;mini.overrideMaterial=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false})}
  const c=rend.getRenderTarget(),cien=rend.shadowMap.autoUpdate,cz=rend.autoClear;rend.shadowMap.autoUpdate=false;rend.autoClear=false;rend.setRenderTarget(cel);
  try{do{const [,o]=lista.pop(),g=o.geometry;if(byly.has(g)||!g.attributes.position)continue;byly.add(g);for(const m of [].concat(o.material))if(m)obrazy(m);
    /* rysujemy sam ten przedmiot, bez dzieci, prostym materiałem i poza kadrem: chodzi tylko o wysłanie brył na kartę */
    const dz=o.children,fr=o.frustumCulled,pr=o.onBeforeRender,wi=o.visible;o.visible=true;o.children=[];o.frustumCulled=false;o.onBeforeRender=()=>{};mini.children=[o];try{rend.render(mini,oko)}finally{o.visible=wi;o.children=dz;o.frustumCulled=fr;o.onBeforeRender=pr;mini.children=[]}
  }while(lista.length&&performance.now()-t0<ms)}finally{rend.setRenderTarget(c);rend.shadowMap.autoUpdate=cien;rend.autoClear=cz}
  return lista.length}
