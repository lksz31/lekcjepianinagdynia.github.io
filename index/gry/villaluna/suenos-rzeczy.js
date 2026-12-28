/* Rzeczy we śnie. Każde słowo ma w świecie swoją rzecz (X.cele), a sen pokazuje dokładnie tę samą: wycina z siatek wsi całe kawałki, które mieszczą się
   w kuli wokół tego miejsca (kubek bez stołu, dom bez ziemi), i składa z nich osobną, ruchomą bryłę z tych samych materiałów.
   Nieruchoma wieś nie trzyma siatek w pamięci (zapomnij w silnik.js), więc brakujące dane odczytuje się z karty graficznej. Dzieje się to za zamkniętymi
   powiekami, po jednej rzeczy na klatkę. Czego nie da się ładnie wyciąć (morze, ściana, ziemia), to oddaje null i słowo wraca kiedy indziej w rozmowie. */
import {THREE,rend,scena,cele} from './silnik.js';
const {min,max,abs,hypot,round}=Math,V=(x,y,z)=>new THREE.Vector3(x,y,z);
/* ---------- dane siatki z karty ---------- */
const TYP={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5124:Int32Array,5125:Uint32Array,5126:Float32Array},DZIEL={5120:127,5121:255,5122:32767,5123:65535};
let proba=null,pamiec=new Map();
const bufory=new WeakMap();
/* karta podłącza bufory przy pierwszym rysowaniu nowym programem: wtedy widać, który jest który */
function podejrzyj(g){let b=bufory.get(g);if(b)return b;const gl=rend.getContext(),A=gl.ARRAY_BUFFER,E=gl.ELEMENT_ARRAY_BUFFER;
  if(!proba){const mat=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:'layout(location=0) in vec3 position;layout(location=1) in vec3 normal;layout(location=2) in vec3 color;layout(location=3) in vec2 uv;out vec3 k;void main(){k=normal+color+uv.xyx;gl_Position=vec4(position*1e-6+vec3(9.),1.);}',fragmentShader:'precision mediump float;in vec3 k;out vec4 o;void main(){o=vec4(k,1.);}'}),s=new THREE.Scene(),m=new THREE.Mesh(new THREE.BufferGeometry(),mat);m.frustumCulled=false;s.add(m);proba={s,m,k:new THREE.Camera(),c:new THREE.WebGLRenderTarget(4,4)}}
  b={at:{},ix:null};let ost=null;const f=gl.bindBuffer,v=gl.vertexAttribPointer,wi=gl.vertexAttribIPointer,cel=rend.getRenderTarget(),dr={...g.drawRange},cz=rend.shadowMap.autoUpdate;
  gl.bindBuffer=function(t,q){if(t===A)ost=q;else if(t===E&&q)b.ix=q;return f.call(gl,t,q)};gl.vertexAttribPointer=function(l,n,t,no,st,od){b.at[l]={b:ost,n,t,no,st,od};return v.call(gl,l,n,t,no,st,od)};
  try{proba.m.geometry=g;g.setDrawRange(0,3);rend.shadowMap.autoUpdate=false;rend.setRenderTarget(proba.c);rend.render(proba.s,proba.k)}finally{delete gl.bindBuffer;delete gl.vertexAttribPointer;if(gl.bindBuffer!==f)gl.bindBuffer=f;if(gl.vertexAttribPointer!==v)gl.vertexAttribPointer=v;g.setDrawRange(dr.start,dr.count);rend.shadowMap.autoUpdate=cz;rend.setRenderTarget(cel)}
  bufory.set(g,b);return b}
function czytaj(b,Typ){let t=pamiec.get(b);if(t)return t;const gl=rend.getContext(),C=gl.COPY_READ_BUFFER;gl.bindBuffer(C,b);const n=gl.getBufferParameter(C,gl.BUFFER_SIZE);t=new Uint8Array(n);gl.getBufferSubData(C,0,t);gl.bindBuffer(C,null);pamiec.set(b,t);return t}
const NR={position:0,normal:1,color:2,uv:3};
/* {t, k, o, n, d}: tablica, krok, przesunięcie, ile liczb, przez ile dzielić */
function pole(g,nazwa){const a=g.attributes[nazwa];if(!a)return null;const t=a.isInterleavedBufferAttribute?a.data.array:a.array;if(t)return{t,k:a.isInterleavedBufferAttribute?a.data.stride:a.itemSize,o:a.offset||0,n:a.itemSize,d:a.normalized?DZIEL[{Int8Array:5120,Uint8Array:5121,Int16Array:5122,Uint16Array:5123}[t.constructor.name]]||1:1};
  const q=podejrzyj(g).at[NR[nazwa]];if(!q?.b||!TYP[q.t])return null;const T=TYP[q.t],B=T.BYTES_PER_ELEMENT,u=czytaj(q.b);return{t:new T(u.buffer,0,u.length/B|0),k:(q.st||q.n*B)/B,o:q.od/B,n:q.n,d:q.no?DZIEL[q.t]||1:1}}
function indeks(g){const i=g.index;if(!i)return null;if(i.array)return i.array;const b=podejrzyj(g).ix;if(!b)return undefined;const u=czytaj(b);return i.count*4<=u.length&&u.length!==i.count*2?new Uint32Array(u.buffer,0,i.count):new Uint16Array(u.buffer,0,i.count)}

/* ---------- wycinanie ---------- */
const kula=new THREE.Sphere(),_v=V(0,0,0),_m=new THREE.Matrix4();
const DOBRE=m=>m&&!Array.isArray(m)&&(m.isMeshStandardMaterial)&&!(m.transparent&&m.opacity<.35);
/* wnętrza domów, w których nikogo nie ma, są schowane w całości: grupa w zerze świata */const izba=o=>!o.isMesh&&o.children.length>3&&o.position.lengthSq()===0;
/* siatki, które mogą mieć coś w tej okolicy; omija: korzenie postaci */
function wPoblizu(p,R,omija){const l=[];const f=o=>{if(!o.visible&&!izba(o)||omija.has(o))return;if(o.isMesh&&!o.isSkinnedMesh&&DOBRE(o.material)&&!o.geometry.isInstancedBufferGeometry){const g=o.geometry;if(o.isInstancedMesh)l.push(o);else{if(!g.boundingSphere)try{g.computeBoundingSphere()}catch{}if(g.boundingSphere){kula.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);if(kula.center.distanceTo(p)<kula.radius+R)l.push(o)}}}for(const q of o.children)f(q)};f(scena);return l}
/* trójkąty tych kawałków siatki, które całe leżą w kuli; kawałek, który z niej wystaje, odpada w całości */
function kawalki(o,p,R){const g=o.geometry,P=pole(g,'position');if(!P)return null;const ix=indeks(g);if(ix===undefined)return null;const e=o.matrixWorld.elements,inv=_m.copy(o.matrixWorld).invert(),c=_v.copy(p).applyMatrix4(inv),s=o.matrixWorld.getMaxScaleOnAxis(),r=R/s,n=P.t.length/P.k|0,T=P.t,K=P.k,O=P.o,w=new Uint8Array(n),r2=r*r;let sa=0;
  for(let i=0,j=O;i<n;i++,j+=K){const x=T[j]-c.x,y=T[j+1]-c.y,z=T[j+2]-c.z;if(x*x+y*y+z*z<r2){w[i]=1;sa++}}if(!sa)return null;
  const od=ix?max(0,g.drawRange.start):0,ile=ix?min(ix.length-od,g.drawRange.count):n,ro=new Map(),kl=new Int32Array(n).fill(-1),rod=[],zle=[];
  const kor=a=>{while(rod[a]!==a)a=rod[a]=rod[rod[a]];return a},wez=i=>{if(kl[i]>=0)return kl[i];const j=O+i*K,k=round(T[j]*2e3)+','+round(T[j+1]*2e3)+','+round(T[j+2]*2e3);let q=ro.get(k);if(q===undefined){q=rod.length;rod.push(q);zle.push(0);ro.set(k,q)}return kl[i]=q};
  const tr=[];for(let i=od;i+2<od+ile;i+=3){const a=ix?ix[i]:i,b=ix?ix[i+1]:i+1,d=ix?ix[i+2]:i+2,q=w[a]+w[b]+w[d];if(!q)continue;if(q<3){for(const v of [a,b,d])if(w[v])zle[kor(wez(v))]=1;continue}let x=kor(wez(a));for(const v of [b,d]){const y=kor(wez(v));if(y!==x){rod[y]=x;zle[x]|=zle[y]}}tr.push(a,b,d)}
  const gr=new Map();for(let i=0;i<tr.length;i+=3){const k=kor(kl[tr[i]]);if(zle[k])continue;let q=gr.get(k);if(!q)gr.set(k,q={t:[],a:[1e9,1e9,1e9],b:[-1e9,-1e9,-1e9]});q.t.push(tr[i],tr[i+1],tr[i+2]);for(let h=0;h<3;h++){const j=O+tr[i+h]*K,x=T[j],y=T[j+1],z=T[j+2],X=e[0]*x+e[4]*y+e[8]*z+e[12],Y=e[1]*x+e[5]*y+e[9]*z+e[13],Z=e[2]*x+e[6]*y+e[10]*z+e[14],A=q.a,B=q.b;if(X<A[0])A[0]=X;if(Y<A[1])A[1]=Y;if(Z<A[2])A[2]=Z;if(X>B[0])B[0]=X;if(Y>B[1])B[1]=Y;if(Z>B[2])B[2]=Z}}
  return gr.size?{o,l:[...gr.values()]}:null}
function instancje(o,p,R){const m=o.instanceMatrix.array;if(!m)return null;const g=o.geometry;if(!g.boundingSphere)try{g.computeBoundingSphere()}catch{return null}const rg=g.boundingSphere.radius,l=[],a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let i=0;i<o.count;i++){const j=i*16;_v.set(m[j+12],m[j+13],m[j+14]).applyMatrix4(o.matrixWorld);const s=hypot(m[j],m[j+1],m[j+2])*rg;if(s<.004||_v.distanceTo(p)+s*.6>R)continue;l.push(i);const q=[_v.x,_v.y,_v.z];for(let k=0;k<3;k++){a[k]=min(a[k],q[k]-s*.6);b[k]=max(b[k],q[k]+s*.6)}}return l.length?{o,l,a,b}:null}
function zloz(cz,sr){const G=new THREE.Group();for(const {o,l} of cz.siatki){const g=o.geometry,ids=new Map(),ix=[];for(const q of l)for(const i of q.t){let v=ids.get(i);if(v===undefined)ids.set(i,v=ids.size);ix.push(v)}const n=ids.size,N=new THREE.BufferGeometry(),nm=new THREE.Matrix3().getNormalMatrix(o.matrixWorld);
    for(const k of ['position','normal','color','uv']){const P=pole(g,k);if(!P)continue;const t=new Float32Array(n*P.n);for(const [i,v] of ids)for(let h=0;h<P.n;h++)t[v*P.n+h]=P.t[P.o+i*P.k+h]/P.d;const a=new THREE.BufferAttribute(t,P.n);if(k==='position'){a.applyMatrix4(o.matrixWorld);for(let i=0;i<n;i++)a.setXYZ(i,a.getX(i)-sr.x,a.getY(i)-sr.y,a.getZ(i)-sr.z)}if(k==='normal')a.applyNormalMatrix(nm);N.setAttribute(k,a)}
    N.setIndex(ix);const m=new THREE.Mesh(N,o.material);m.castShadow=o.castShadow;m.receiveShadow=false;if(o.customDepthMaterial)m.customDepthMaterial=o.customDepthMaterial;m.userData.wlasna=1;G.add(m)}
  for(const {o,l} of cz.inst){const g=new THREE.BufferGeometry(),z=o.geometry;g.index=z.index;for(const k in z.attributes){const a=z.attributes[k];if(!a.isInstancedBufferAttribute){g.setAttribute(k,a);continue}const t=new a.array.constructor(l.length*a.itemSize);l.forEach((i,j)=>t.set(a.array.subarray(i*a.itemSize,(i+1)*a.itemSize),j*a.itemSize));g.setAttribute(k,new THREE.InstancedBufferAttribute(t,a.itemSize,a.normalized))}g.boundingSphere=z.boundingSphere;
    const m=new THREE.InstancedMesh(g,o.material,l.length),k=new THREE.Color();l.forEach((i,j)=>{o.getMatrixAt(i,_m);_m.premultiply(o.matrixWorld);_m.elements[12]-=sr.x;_m.elements[13]-=sr.y;_m.elements[14]-=sr.z;m.setMatrixAt(j,_m);if(o.instanceColor){o.getColorAt(i,k);m.setColorAt(j,k)}});m.castShadow=o.castShadow;m.receiveShadow=false;m.customDepthMaterial=o.customDepthMaterial;m.userData.wlasna=1;G.add(m)}
  return G}
/* p, r: miejsce i wielkość celu; omija: Set korzeni postaci. Zwraca {g, s – prawdziwa wielkość, tr – ile trójkątów} albo null */
export function wytnij(p,r,omija=new Set()){p=V(p.x,p.y,p.z);let naj=null;const RR=[1.15,1.6,2.3,3.4].map(k=>r*k+.03),l=wPoblizu(p,RR.at(-1),omija);
  for(const R of RR){const sia=[],ins=[];let tr=0;const A=[1e9,1e9,1e9],B=[-1e9,-1e9,-1e9],dod=(a,b)=>{for(let k=0;k<3;k++){A[k]=min(A[k],a[k]);B[k]=max(B[k],b[k])}};let bl=1e9;
    for(const o of l)if(o.isInstancedMesh){const q=instancje(o,p,R);if(q){ins.push(q);dod(q.a,q.b);tr+=q.l.length*2;bl=min(bl,0)}}else{const q=kawalki(o,p,R);if(q){sia.push(q);for(const z of q.l){dod(z.a,z.b);tr+=z.t.length/3;bl=min(bl,hypot(...[p.x,p.y,p.z].map((c,k)=>max(0,z.a[k]-c,c-z.b[k]))))}}}
    if(!tr)continue;const s=max(B[0]-A[0],B[1]-A[1],B[2]-A[2]);/* coś musi leżeć blisko środka i mieć mniej więcej tę wielkość, na którą się klika */const w={siatki:sia,inst:ins,tr,s,R,bl,sr:V((A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2),w:B[1]-A[1]};if(bl<r*.7&&s>r*.7&&tr>=8){naj=w;break}}
  if(!naj)return null;const g=zloz(naj,naj.sr);return{g,s:naj.s,w:naj.w,tr:naj.tr,R:naj.R/r}}
/* koniec wycinania: odczytane dane nie są już potrzebne */
export const posprzataj=()=>{pamiec.clear();proba?.c.dispose();if(proba){proba.m.material.dispose();proba=null}};
export const wyrzuc=g=>{g?.removeFromParent();g?.traverse(o=>{if(o.userData.wlasna){if(o.isInstancedMesh){o.dispose()}o.geometry.dispose()}})};
/* rzeczy o tej nazwie, zawsze w tej samej kolejności (od domu cioci); słowa z nieba, z horyzontu i duchy nie dają się wyciąć */
export const kandydaci=es=>cele.filter(c=>c.es===es&&c.p&&c.p.y>-90&&!c.niebo&&!c.hor&&!c.duch&&(!c.gdy||c.gdy())).map(c=>[hypot(c.p.x+50,c.p.z-16),c]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
