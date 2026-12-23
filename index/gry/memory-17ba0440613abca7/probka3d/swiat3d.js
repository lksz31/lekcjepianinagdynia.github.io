/* Próbka: hiszpańskie miasteczko w 3D. Tekstury, budynki i rośliny powstają w kodzie, bez pobierania modeli. */
import * as THREE from 'three';
import {EffectComposer} from './vendor/postprocessing/EffectComposer.js';
import {RenderPass} from './vendor/postprocessing/RenderPass.js';
import {ShaderPass} from './vendor/postprocessing/ShaderPass.js';
import {postac3d,GRACZE} from './postacie3d.js?v=1';
import {UnrealBloomPass} from './vendor/postprocessing/UnrealBloomPass.js';

const $=id=>document.getElementById(id),V=(x,y,z)=>new THREE.Vector3(x,y,z),dotyk=matchMedia('(pointer:coarse)').matches,spokojnie=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rng=z=>()=>{z=z+0x6D2B79F5|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const R=rng(2024),kl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),gl=(a,b,x)=>{x=kl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
let plotno=$('plotno'),rend;
try{rend=new THREE.WebGLRenderer({canvas:plotno,antialias:false,powerPreference:'high-performance'})}catch(e){$('stan').textContent='Ta przeglądarka nie pokaże świata 3D, bo nie ma WebGL 2.';throw e}
rend.shadowMap.enabled=true;rend.shadowMap.type=THREE.PCFSoftShadowMap;rend.toneMapping=THREE.NoToneMapping;
const scena=new THREE.Scene(),kam=new THREE.PerspectiveCamera(62,1,.08,6000),czas={value:0},slonceU={value:V(0,1,0)},slonceK={value:new THREE.Color()},wiatrU={value:spokojnie?0:1},srodekU={value:new THREE.Vector2()};

/* ---------- tekstury: wysokość, kolor i szorstkość liczone dla każdego punktu, bez szwów ---------- */
const siec=(x,y,n,z)=>{x=(x%n+n)%n;y=(y%n+n)%n;let h=Math.imul(x*374761393+y*668265263+z*1442695041|0,1274126177);h=Math.imul(h^h>>>13,1103515245);return((h^h>>>16)>>>0)/4294967296};
function szum(u,v,n,z){const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,a=f*f*(3-2*f),b=g*g*(3-2*g);return mix(mix(siec(i,j,n,z),siec(i+1,j,n,z),a),mix(siec(i,j+1,n,z),siec(i+1,j+1,n,z),a),b)}
const fbm=(u,v,n,o,z)=>{let s=0,a=.5,w=0;for(let i=0;i<o;i++){s+=a*szum(u,v,n,z+i);w+=a;a*=.5;n*=2}return s/w};
function komorki(u,v,n,z){const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y);let a=9,b=9,id=0;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const d=Math.hypot(i+p+.5+(siec(i+p,j+q,n,z)-.5)*.72-x,j+q+.5+(siec(i+p,j+q,n,z+1)-.5)*.72-y);if(d<a){b=a;a=d;id=siec(i+p,j+q,n,z+2)}else if(d<b)b=d}return[a,b,id]}
const aniz=Math.min(8,rend.capabilities.getMaxAnisotropy());
function tkanina(n,sila,f){
  const H=new Float32Array(n*n),k=new Uint8Array(n*n*4),r=new Uint8Array(n*n*4),m=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,[h,a,b,c,s]=f(x/n,y/n);H[i]=h;k[i*4]=kl(a)*255;k[i*4+1]=kl(b)*255;k[i*4+2]=kl(c)*255;k[i*4+3]=255;r[i*4]=255;r[i*4+1]=kl(s)*255;r[i*4+2]=0;r[i*4+3]=255}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,dx=(H[y*n+(x+1)%n]-H[y*n+(x+n-1)%n])*sila,dy=(H[(y+1)%n*n+x]-H[(y+n-1)%n*n+x])*sila,l=1/Math.hypot(dx,dy,1);m[i*4]=(-dx*l*.5+.5)*255;m[i*4+1]=(-dy*l*.5+.5)*255;m[i*4+2]=(l*.5+.5)*255;m[i*4+3]=255}
  const t=(d,srgb)=>{const q=new THREE.DataTexture(d,n,n);q.wrapS=q.wrapT=THREE.RepeatWrapping;q.magFilter=THREE.LinearFilter;q.minFilter=THREE.LinearMipmapLinearFilter;q.generateMipmaps=true;q.anisotropy=aniz;if(srgb)q.colorSpace=THREE.SRGBColorSpace;q.needsUpdate=true;return q};
  return{map:t(k,true),normalMap:t(m),roughnessMap:t(r)};
}
const TK={
  tynk:()=>tkanina(512,9,(u,v)=>{const a=fbm(u,v,5,6,3),b=fbm(u,v,28,3,9),p=gl(.62,.8,fbm(u,v,3,4,20)),k=.93+a*.09-p*.025;return[a*.35+b*.24,k,k*.985,k*.95-p*.01,.86+b*.1]}),
  bruk:()=>tkanina(1024,16,(u,v)=>{const w=fbm(u,v,6,3,7)*.012,[a,b,id]=komorki(u+w,v-w,17,11),s=b-a,g=gl(.03,.22,s),n=fbm(u,v,40,4,31),k=(.40+id*.24)*(.80+n*.36),c=id*7%1;return[g*(.55+.18*(1-a))+n*.10+id*.10,mix(.23,k*(1.02+c*.10),g),mix(.205,k*.965,g),mix(.165,k*(.90-c*.07),g),mix(.96,.52+n*.28,g)]}),
  mur:()=>tkanina(512,14,(u,v)=>{const w=(fbm(u,v,8,3,5)-.5)*.03,r=Math.floor((v+w)*6),x=(u+w)*3+(r%2)*.5,i=Math.floor(x),f=x-i,g=(v+w)*6-r,e=Math.min(f*2.1,(1-f)*2.1,g,1-g),z=gl(.03,.16,e),n=fbm(u,v,18,5,40),id=siec(i%3,r,6,17),k=(.62+id*.16)*(.74+n*.44);return[z*.7+n*.32,mix(.42,k,z),mix(.38,k*.92,z),mix(.31,k*.78,z),.85+n*.12]}),
  drewno:()=>tkanina(512,8,(u,v)=>{const i=Math.floor(u*5),f=u*5-i,e=gl(0,.05,Math.min(f,1-f)),n=fbm(u*1+siec(i,0,5,3),v*.12,64,4,21),z=fbm(u,v,24,3,2),k=(.55+siec(i,1,5,8)*.22)*(.6+n*.75);return[e*.7+n*.35,k*e+.05,k*.80*e+.04,k*.60*e+.03,.62+z*.25]}),
  ziemia:()=>tkanina(1024,8,(u,v)=>{const a=fbm(u,v,8,6,50),b=fbm(u,v,70,3,60),[c,d,id]=komorki(u,v,40,70),kam=id>.86?gl(.42,.2,c):0,k=.60+a*.30+b*.16;return[a*.5+b*.35+kam*.5,mix(k*.66,.62,kam),mix(k*.56,.57,kam),mix(k*.38,.47,kam),.94-kam*.2]}),
  kora:()=>tkanina(256,12,(u,v)=>{const n=fbm(u+fbm(u,v,4,3,2)*.1,v*.25,20,4,4),k=.32+n*.45;return[n,k,k*.86,k*.70,.95]}),
  dach:()=>tkanina(256,5,(u,v)=>{const n=fbm(u,v,10,5,12),p=gl(.60,.78,fbm(u,v,6,3,33)),k=.72+n*.40;return[n*.5,mix(k*.98,.62,p),mix(k*.57,.55,p),mix(k*.40,.40,p),.88]}),
  woda:()=>tkanina(512,9,(u,v)=>{const a=fbm(u,v,7,5,80),b=1-Math.abs(fbm(u,v,11,4,90)*2-1);return[a*.6+b*.5,1,1,1,1]})
};
const te={};
/* liście: gałązka namalowana na przezroczystym tle */
function galazka(rodz){
  const n=256,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),r=rng(rodz.length*77);g.lineCap='round';
  const lisc=(x,y,k,d,s,kol)=>{g.save();g.translate(x,y);g.rotate(k);const q=g.createLinearGradient(0,-s,0,s);q.addColorStop(0,kol[0]);q.addColorStop(.5,kol[1]);q.addColorStop(1,kol[0]);g.fillStyle=q;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(d*.45,-s,d,0);g.quadraticCurveTo(d*.45,s,0,0);g.fill();g.strokeStyle='#ffffff30';g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.lineTo(d*.9,0);g.stroke();g.restore()};
  const P={oliwka:[[['#5f7350','#8a9c78'],['#75886a','#a7b596'],['#4f6343','#73865f']],58,40,6],pomarancza:[[['#24461f','#46702f'],['#30562a','#5c853f'],['#1c3a1b','#355c29']],46,52,15],kwiat:[[['#b01a63','#e0408f'],['#c92474','#f264a8'],['#8f1450','#cc2f7c'],['#3d6a2b','#5d8f3d']],64,28,13],pelargonia:[[['#b51419','#ec3b34'],['#d5202a','#ff6256'],['#2f6a2a','#4f9140'],['#285c26','#43803a']],60,26,14],cyprys:[[['#17351d','#2c5230'],['#1e4224','#3a653a'],['#122c18','#244728']],150,30,4]}[rodz];
  for(let b=0;b<7;b++){const k=-Math.PI/2+(b-3)*.42;g.strokeStyle='#5a4a30';g.lineWidth=2.4;g.beginPath();g.moveTo(n/2,n*.9);g.quadraticCurveTo(n/2+Math.cos(k)*50,n*.7,n/2+Math.cos(k)*112,n*.72+Math.sin(k)*150);g.stroke()}
  for(let i=0;i<P[1];i++){const k=-Math.PI/2+(r()-.5)*2.7,q=Math.sqrt(r())*96;lisc(n/2+Math.cos(k)*q,n*.72+Math.sin(k)*q*1.25,k+(r()-.5)*1.7,P[2]*(.7+r()*.5),P[3]*(.8+r()*.4),P[0][r()*P[0].length|0])}
  // kolor rozlany pod przezroczystością, żeby z daleka nie było ciemnych obwódek
  const o=document.createElement('canvas');o.width=o.height=n;const h=o.getContext('2d');h.fillStyle=P[0][0][0];h.globalAlpha=.012;h.fillRect(0,0,n,n);h.globalAlpha=1;h.drawImage(c,0,0);
  const t=new THREE.CanvasTexture(o);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniz;return t;
}

/* ---------- teren ---------- */
const naDrodze=(x,z)=>Math.abs(x-Math.sin(z*.07)*2.2)-1.7;
function H(x,z){ // płasko w miasteczku, pagórki za nim, urwisko do morza
  const d=Math.min(Math.hypot(x,z)-25,Math.max(Math.abs(x)-8,Math.abs(z+22)-14)),k=gl(0,26,d),n=(fbm(x/160+5,z/160+5,8,4,101)-.38)*17+fbm(x/160+5,z/160+5,40,3,120)*.8;
  let h=k*Math.max(n,-.4)+gl(24,90,z)*5*k;const kr=-33.2-Math.abs(Math.sin(x*.09))*2.5*gl(4,12,Math.abs(x))-gl(9,40,Math.abs(x))*9-gl(30,80,Math.abs(x))*10;return mix(-17,h,gl(kr-12,kr,z));
}
const PLAC=13.2,trawaTu=(x,z)=>{const d=Math.min(Math.hypot(x,z)-PLAC-.2,Math.max(Math.abs(x)-3.6,Math.abs(z+21)-11));return gl(.05,1.6,d)*(z>12?gl(-.2,1.1,naDrodze(x,z)):1)*gl(-37,-33.5,z)};

/* ---------- materiały ---------- */
const wstrzyk=(m,f)=>{m.onBeforeCompile=f;m.customProgramCacheKey=()=>f.toString();return m};
const SWIAT_V='#include <common>\nvarying vec3 vSw;',PO_V='#include <project_vertex>\n vec4 sw0=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n sw0=instanceMatrix*sw0;\n#endif\n vSw=(modelMatrix*sw0).xyz;';
const mat={};
function materialy(){
  const std=(t,o={})=>new THREE.MeshStandardMaterial({...te[t],vertexColors:true,...o});
  // tynk: zacieki pod dachem, ciemniej przy ziemi; to zastępuje cień zetknięcia
  mat.tynk=wstrzyk(std('tynk',{normalScale:new THREE.Vector2(.75,.75)}),s=>{s.vertexShader=s.vertexShader.replace('#include <common>',SWIAT_V).replace('#include <project_vertex>',PO_V);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSw;').replace('#include <color_fragment>','#include <color_fragment>\n float dol=smoothstep(0.,1.1,vSw.y);vec4 pl=texture2D(map,vSw.xz*.031+vSw.y*vec2(.013,.021));diffuseColor.rgb*=mix(vec3(.60,.56,.50),vec3(1.),dol)*mix(.86,1.,smoothstep(.84,.95,pl.r));')});
  mat.mur=std('mur');mat.drewno=std('drewno');mat.kora=std('kora');mat.bruk=std('bruk',{normalScale:new THREE.Vector2(1.25,1.25)});
  mat.gladki=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,normalMap:te.tynk.normalMap,normalScale:new THREE.Vector2(.3,.3)});mat.zelazo=new THREE.MeshStandardMaterial({color:0x24262a,roughness:.5,metalness:.75});
  mat.szyba=new THREE.MeshStandardMaterial({color:0x10161c,roughness:.06,metalness:.2,envMapIntensity:1.5,emissive:0xffa648,emissiveIntensity:0});
  mat.lampa=new THREE.MeshStandardMaterial({color:0xfff1d0,roughness:.4,emissive:0xffb45c,emissiveIntensity:0});
  mat.dach=new THREE.MeshStandardMaterial({...te.dach,side:THREE.DoubleSide});
  mat.teren=wstrzyk(new THREE.MeshStandardMaterial({...te.ziemia,vertexColors:true,normalScale:new THREE.Vector2(.9,.9)}),s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec4 z1=texture2D(map,vMapUv),z2=texture2D(map,vMapUv*.137+.3);diffuseColor.rgb*=mix(z1.rgb,z2.rgb,.45)*1.25;')});
  // morze i fontanna: fale z dwóch warstw, połysk słońca, jaśniejsza woda przy brzegu
  const woda=(o,kod)=>wstrzyk(new THREE.MeshStandardMaterial(o),s=>{s.uniforms.uC=czas;s.uniforms.uW={value:te.woda.normalMap};s.vertexShader=s.vertexShader.replace('#include <common>',SWIAT_V).replace('#include <project_vertex>',PO_V);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSw;uniform float uC;uniform sampler2D uW;').replace('#include <normal_fragment_maps>',kod)});
  mat.morze=woda({color:0x0b4456,roughness:.09,metalness:0},`float od=length(vSw-cameraPosition);vec2 q=vSw.xz;vec2 f=(texture2D(uW,q*.045+uC*vec2(.011,.017)).xy+texture2D(uW,q*.11-uC*vec2(.021,.012)).xy+texture2D(uW,q*.012+uC*vec2(-.004,.006)).xy*1.3)-1.65;
    f*=mix(1.05,.22,smoothstep(30.,900.,od));normal=normalize((viewMatrix*vec4(normalize(vec3(f.x,1.35,f.y)),0.)).xyz);float br=smoothstep(-78.,-46.,vSw.z);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.42,.42),br*.75);
    float pi=smoothstep(.62,.9,texture2D(uW,q*.05+uC*.01).x+.42*smoothstep(-52.,-43.,vSw.z+sin(uC*.7+vSw.x*.12)*2.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85),pi*.7*smoothstep(-54.,-45.,vSw.z));`);
  mat.fontanna=woda({color:0x2c7f86,roughness:.05,transparent:true,opacity:.80},`vec2 q=vSw.xz;float r=length(q),a=sin(r*17.-uC*7.)*exp(-abs(r-1.25)*1.5);vec2 f=texture2D(uW,q*.42+uC*.05).xy+texture2D(uW,q*.7-uC*.06).xy-1.;f=f*.9+normalize(q+.001)*a*.32;normal=normalize((viewMatrix*vec4(normalize(vec3(f.x,1.3,f.y)),0.)).xyz);`);
}
/* liście, trawa i kwiaty: wiatr w shaderze wierzchołków, światło prześwituje, gdy patrzy się pod słońce */
const WIATR='uniform float uC,uWi;vec3 wieje(vec3 p,float s){float a=sin(uC*1.3+p.x*.32+p.z*.21)*.6+sin(uC*2.9+p.x*1.1+p.z*.8)*.25+sin(uC*6.1+p.x*3.7+p.y*4.)*.10;return p+vec3(a,-.12*abs(a),a*.45)*s*uWi;}';
function liscie(t,sila){
  const m=wstrzyk(new THREE.MeshStandardMaterial({map:t,alphaTest:.32,side:THREE.DoubleSide,roughness:.62}),s=>{
    s.uniforms.uC=czas;s.uniforms.uWi=wiatrU;s.uniforms.uSl=slonceU;s.uniforms.uSk=slonceK;s.uniforms.uSi={value:sila};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+WIATR+'uniform float uSi;attribute vec3 aN;varying vec3 vSw;').replace('#include <defaultnormal_vertex>','vec3 transformedNormal=normalize(normalMatrix*aN);')
      .replace('#include <project_vertex>','vec4 mvPosition=instanceMatrix*vec4(transformed,1.);mvPosition.xyz=wieje(mvPosition.xyz,uSi);vSw=mvPosition.xyz;mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSw;uniform vec3 uSl,uSk;').replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;','float faceDirection=1.;').replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
      .replace('#include <opaque_fragment>','float prz=pow(max(dot(normalize(vSw-cameraPosition),uSl),0.),5.);outgoingLight+=diffuseColor.rgb*uSk*(prz*.30+.03);\n#include <opaque_fragment>')});
  return m;
}

/* ---------- budowanie: bryły o tym samym materiale trafiają do jednej siatki ---------- */
const kosze={},uklad=[new THREE.Matrix4()],bialy=new THREE.Color(1,1,1),dachowki=[],cele=[],przeszkody=[];
const macierz=(x,y,z,ry=0,rx=0,rz=0,s=1)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),typeof s==='number'?V(s,s,s):s);
const tu=()=>uklad[uklad.length-1],w=(m,f)=>{uklad.push(tu().clone().multiply(m));f();uklad.pop()};
function daj(k,geo,x=0,y=0,z=0,ry=0,rx=0,rz=0,kol=bialy,s=1){
  let g=geo.index?geo.toNonIndexed():geo.clone();g.applyMatrix4(tu().clone().multiply(macierz(x,y,z,ry,rx,rz,s)));const n=g.attributes.position.count,c=new Float32Array(n*3);kol=kol.isColor?kol:new THREE.Color(kol);for(let i=0;i<n;i++)c.set([kol.r,kol.g,kol.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));(kosze[k]??=[]).push(g);
}
function zlej(){
  for(const k in kosze){const l=kosze[k],n=l.reduce((a,g)=>a+g.attributes.position.count,0),g=new THREE.BufferGeometry();for(const [a,i] of [['position',3],['normal',3],['uv',2],['color',3]]){const d=new Float32Array(n*i);let o=0;for(const q of l){d.set(q.attributes[a].array,o);o+=q.attributes[a].array.length}g.setAttribute(a,new THREE.BufferAttribute(d,i))}
    l.forEach(q=>q.dispose());const m=new THREE.Mesh(g,mat[k]);m.castShadow=k!=='szyba'&&k!=='lampa';m.receiveShadow=true;scena.add(m)}
}
const skl=.42; // powtórzeń tekstury na metr
function klocek(a,b,c,k=skl){const g=new THREE.BoxGeometry(a,b,c),u=g.attributes.uv,n=g.attributes.normal,p=g.attributes.position;for(let i=0;i<u.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i));nx>.5?u.setXY(i,Z*k,Y*k):ny>.5?u.setXY(i,X*k,Z*k):u.setXY(i,X*k,Y*k)}return g}
const toczony=(p,n=32,k=1)=>{const g=new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),n),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*4*k,u.getY(i)*2*k);return g};
const walec=(a,b,h,n=10)=>new THREE.CylinderGeometry(a,b,h,n);
const luk=(r,g,gl0,n=14)=>{const s=new THREE.Shape();s.absarc(0,0,r+g,0,Math.PI);s.absarc(0,0,r,Math.PI,0,true);const q=new THREE.ExtrudeGeometry(s,{depth:gl0,bevelEnabled:false,curveSegments:n});return q};
function slowo(es,pl,x,y,z,r,zn=y){const p=V(x,y,z).applyMatrix4(tu()),q=V(x,zn,z).applyMatrix4(tu());cele.push({es,pl,p,r,q})}
const przeszkoda=(x,z,r)=>{const p=V(x,0,z).applyMatrix4(tu());przeszkody.push({x:p.x,z:p.z,r})};

const pekiGrup={};
/* pęki liści: [rodzaj] → pozycje, kierunek od środka korony i odcień */
function pek(rodz,x,y,z,nx,ny,nz,s,j=1){const p=V(x,y,z).applyMatrix4(tu()),n=V(nx,ny,nz).transformDirection(tu());(pekiGrup[rodz]??=[]).push([p,n,s,j])}
function korona(rodz,cx,cy,cz,rx,ry,rz,ile,s){for(let i=0;i<ile;i++){const a=R()*6.283,u=R()*2-1,q=Math.sqrt(1-u*u),r=.62+.40*Math.cbrt(R()),nx=q*Math.cos(a),nz=q*Math.sin(a);pek(rodz,cx+nx*rx*r,cy+u*ry*r,cz+nz*rz*r,nx,u+.25,nz,s*(.75+R()*.5),(.62+.38*gl(-.9,.6,u))*(.62+.38*gl(.6,1,r))*(.85+R()*.3))}}
function zlejLiscie(){
  const geo=new THREE.PlaneGeometry(1,1);geo.translate(0,.18,0);
  for(const rodz in pekiGrup){const l=pekiGrup[rodz],t=galazka(rodz),m=new THREE.InstancedMesh(geo.clone(),liscie(t,{cyprys:.05,pelargonia:.03,kwiat:.05}[rodz]||.11),l.length),aN=new Float32Array(l.length*3),k=new THREE.Color(),o=new THREE.Object3D();
    l.forEach(([p,n,s,j],i)=>{o.position.copy(p);o.rotation.set((R()-.5)*1.5,R()*6.283,(R()-.5)*(rodz==='cyprys'?.5:2.4));o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix);aN.set([n.x,n.y,n.z],i*3);k.setRGB(j,j,j*(.92+R()*.12));m.setColorAt(i,k)});
    m.geometry.setAttribute('aN',new THREE.InstancedBufferAttribute(aN,3));m.castShadow=m.receiveShadow=true;m.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:t,alphaTest:.4,side:THREE.DoubleSide});m.frustumCulled=false;scena.add(m)}
}
function pien(x,y,z,h,r,kr,ile,kol){ // pień z rozgałęzieniami; zwraca końce gałęzi
  const konce=[];const g=(a,k,d,r0,gen)=>{const b=a.clone().addScaledVector(k,d),s=a.clone().lerp(b,.5),q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),k),geo=walec(r0*.72,r0,d*1.06,8);geo.applyQuaternion(q);daj('kora',geo,s.x,s.y,s.z,0,0,0,kol);if(!gen){konce.push(b);return}
    for(let i=0;i<ile;i++){const f=i/ile*6.283+R()*1.2;g(b,k.clone().add(V(Math.cos(f)*kr,.12+R()*.3,Math.sin(f)*kr)).normalize(),d*(.62+R()*.2),r0*.66,gen-1)}};
  g(V(x,y-.1,z),V((R()-.5)*.25,1,(R()-.5)*.25).normalize(),h,r,2);return konce;
}
function drzewoP(x,z,s=1){const y=H(x,z);w(macierz(x,y,z,R()*6,0,0,s),()=>{for(const k of pien(0,0,0,1.35,.13,.5,3,0xb8a890))korona('pomarancza',k.x*.9,k.y+.1,k.z*.9,.62,.52,.62,26,.62);korona('pomarancza',0,2.75,0,1.25,.95,1.25,110,.66);
  for(let i=0;i<26;i++){const a=R()*6.28,u=R()*1.5-.8,q=Math.sqrt(1-Math.min(1,u*u));daj('gladki',new THREE.SphereGeometry(.062,10,8),Math.cos(a)*q*1.3,2.72+u*.92,Math.sin(a)*q*1.3,0,0,0,R()<.3?0xf39a1e:0xee7a10)}
  daj('mur',toczony([[.62,0],[.7,.0],[.7,.16],[.58,.18]],20,.6),0,.02,0)});przeszkoda(x,z,.6)}
function oliwka(x,z,s=1){const y=H(x,z);w(macierz(x,y,z,R()*6,0,0,s),()=>{for(const k of pien(0,0,0,1.15,.27,.75,3,0xa79e90))korona('oliwka',k.x,k.y+.15,k.z,.85,.6,.85,34,.72);korona('oliwka',0,2.9,0,1.9,1,1.9,90,.75)});przeszkoda(x,z,.55*s)}
function cyprys(x,z,h=8){const y=H(x,z);w(macierz(x,y,z,R()*6),()=>{daj('kora',walec(.08,.17,h*.9,8),0,h*.42,0,0,0,0,0x8f7d68);const n=h*62|0;for(let i=0;i<n;i++){const t=Math.pow(R(),.85),a=R()*6.283,r=(.16+.72*Math.pow(Math.sin(Math.PI*Math.pow(t*.93+.05,.62)),.9))*(.75+R()*.3)*h/8;pek('cyprys',Math.cos(a)*r,.35+t*h*.97,Math.sin(a)*r,Math.cos(a),.35,Math.sin(a),.62+R()*.4,.7+R()*.5)}});przeszkoda(x,z,.6)}
function donica(x,z,s=1,rodz='pelargonia',y=0){w(macierz(x,y,z,R()*6,0,0,s),()=>{daj('gladki',toczony([[0,0],[.15,0],[.17,.03],[.23,.3],[.26,.31],[.26,.36],[.21,.36],[.2,.32],[0,.32]],18),0,0,0,0,0,0,0xb5613c);korona(rodz,0,.52,0,.24,.2,.24,16,.34)})}

function okno(x,y,z,o){const a=o.sz||.95,b=o.wy||1.35;w(macierz(x,y,z),()=>{
  daj('szyba',new THREE.PlaneGeometry(a,b),0,0,.035);daj('gladki',klocek(a+.34,.16,.14),0,b/2+.09,.05,0,0,0,o.obr);daj('gladki',klocek(a+.44,.1,.30),0,-b/2-.05,.12,0,0,0,o.obr);for(const q of [-1,1])daj('gladki',klocek(.15,b,.12),q*(a/2+.08),0,.05,0,0,0,o.obr);
  for(const [X,W,Y,Hh] of [[0,.05,0,b],[-a/2+.03,.05,0,b],[a/2-.03,.05,0,b],[0,a,b*.17,.045],[0,a,-b/2+.03,.05],[0,a,b/2-.03,.05]])daj('drewno',klocek(W,Hh,.05),X,Y,.055,0,0,0,o.stol);
  for(const q of [-1,1])w(macierz(q*(a/2+.17),0,.10,q*.12),()=>{daj('gladki',klocek(a/2+.04,b+.04,.045,1.4),q*(a/4),0,0,0,0,0,o.okien);for(let i=0;i<9;i++)daj('gladki',klocek(a/2-.07,.035,.03),q*(a/4),-b/2+.16+i*(b-.3)/8,.03,0,.5,0,o.okien)});
  if(o.kwiaty)for(let i=0;i<3;i++)donica((i-1)*.3,.17,.52,'pelargonia',-b/2)})}
function latarnia(x,z,ry=0){w(macierz(x,H(x,z),z,ry),()=>{daj('zelazo',toczony([[.2,0],[.2,.1],[.12,.18],[.09,.6],[.055,.7],[.045,2.9],[.07,2.95],[.03,3.05]],14));daj('lampa',walec(.17,.10,.36,6),0,3.28,0);daj('zelazo',new THREE.ConeGeometry(.24,.2,6),0,3.56,0);for(let i=0;i<6;i++){const a=i*Math.PI/3;daj('zelazo',klocek(.018,.38,.018),Math.sin(a)*.145,3.28,Math.cos(a)*.145)}lampy.push(V(0,3.25,0).applyMatrix4(tu()))});przeszkoda(x,z,.3)}
const lampy=[];
/* dachówka: połówka rury; układana rzędami, każda trochę inna */
function polac(x,y,z,dl,sk,kat,ry){w(macierz(x,y,z,ry),()=>{const k=.235,r=.40,nx=Math.round(dl/k),nr=Math.ceil(sk/r);daj('gladki',klocek(dl,.08,sk),0,-Math.sin(kat)*sk/2-.03,Math.cos(kat)*sk/2,0,kat,0,0x7c4630);
  for(let j=0;j<nr;j++)for(let i=0;i<nx;i++)for(const s of [0,1]){const d=(j+.55)*r;dachowki.push([tu().clone().multiply(macierz(-dl/2+(i+.25+s*.5)*k*dl/(nx*k),-Math.sin(kat)*d+(s?.075:.028)+(R()-.5)*.012,Math.cos(kat)*d,(R()-.5)*.05,kat+(s?-.045:-.02),s?0:Math.PI)),.72+R()*.5,R()])}
})}
function dom(k,r,o){
  const x=Math.sin(k)*r,z=Math.cos(k)*r,{sz,wy,gl:g}=o;w(macierz(x,0,z,k+Math.PI),()=>{
    const s=.42,sk=(g/2+.45)/Math.cos(s),top=wy+Math.tan(s)*(g/2);
    daj('tynk',klocek(sz,wy,g),0,wy/2,0,0,0,0,o.kol);daj('tynk',klocek(sz+.06,.75,g+.06),0,.375,0,0,0,0,o.pas);
    const sh=new THREE.Shape([new THREE.Vector2(-g/2,0),new THREE.Vector2(g/2,0),new THREE.Vector2(0,Math.tan(s)*g/2)]),t=new THREE.ExtrudeGeometry(sh,{depth:sz,bevelEnabled:false}),u=t.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*skl,u.getY(i)*skl);daj('tynk',t,-sz/2,wy,0,Math.PI/2,0,0,o.kol);
    polac(0,top+.10,0,sz+.5,sk,s,0);polac(0,top+.10,0,sz+.5,sk,s,Math.PI);for(let i=0;i<(sz+.5)/.38;i++)dachowki.push([tu().clone().multiply(macierz(-sz/2-.1+i*.38,top+.13,0,Math.PI/2,0,0,V(1.25,1.25,1))),.7+R()*.4,R()]);
    daj('gladki',klocek(sz+.3,.14,.24),0,wy-.05,g/2+.1,0,0,0,o.obr);for(let i=0;i<sz/.6;i++)daj('drewno',klocek(.09,.12,.5),-sz/2+.3+i*.6,wy+.06,g/2+.22,0,0,0,0x8b6a4c);
    // drzwi w kamiennym łuku
    const f=g/2,dx=o.dx||0;w(macierz(dx,0,f),()=>{for(const q of [-1,1])daj('mur',klocek(.26,2.05,.22,.9),q*.72,1.02,.06);daj('mur',luk(.59,.26,.17),0,2.05,0);daj('drewno',klocek(1.18,2.05,.07,.9),0,1.02,.03,0,0,0,o.drzwi);daj('drewno',new THREE.CircleGeometry(.59,20,0,Math.PI),0,2.05,.05,0,0,0,o.drzwi);
      for(let i=0;i<4;i++)for(let j=0;j<4;j++)daj('zelazo',new THREE.SphereGeometry(.026,8,6),-.42+i*.28,.4+j*.48,.075);daj('zelazo',new THREE.TorusGeometry(.065,.013,6,16),.32,1.12,.10);daj('mur',klocek(1.7,.16,.55,.8),0,.08,.3);
      w(macierz(1.25,2.35,.05),()=>{daj('zelazo',klocek(.03,.03,.32),0,.16,.16);daj('lampa',walec(.085,.06,.2,6),0,-.02,.3);daj('zelazo',new THREE.ConeGeometry(.12,.1,6),0,.13,.3)})});
    for(const [X,Y,q] of o.okna)okno(X,Y,f,{...o,sz:.95,wy:1.35,...(q||{})});
    if(o.balkon){const [X,Y,W]=o.balkon;w(macierz(X,Y,f),()=>{daj('gladki',klocek(W,.14,.95),0,0,.47,0,0,0,o.obr);for(const q of [-1,1])daj('zelazo',klocek(.05,.35,.6),q*(W/2-.2),-.22,.3,0,.6);const n=W/.12|0;for(let i=0;i<=n;i++)daj('zelazo',klocek(.016,.92,.016),-W/2+.03+i*(W-.06)/n,.53,.92);for(const q of [-1,1])for(let i=0;i<7;i++)daj('zelazo',klocek(.016,.92,.016),q*(W/2-.03),.53,.05+i*.14);daj('zelazo',klocek(W,.035,.045),0,1,.92);for(const q of [-1,1])daj('zelazo',klocek(.045,.035,.92),q*(W/2-.03),1,.47);for(let i=0;i<W/.6;i++)donica(-W/2+.35+i*.6,.72,.8,'pelargonia',.07)})}
    if(o.pnacze){const [X,W,Hh]=o.pnacze;for(let i=0;i<W*Hh*26;i++){const a=R(),b=Math.pow(R(),.7),q=(R()-.5)*W*(.35+.65*b);pek(R()<.8?'kwiat':'pomarancza',X+q,.3+b*Hh,f+.08+R()*.28*b,(R()-.5)*.8,.35,1,.42+R()*.25,.65+R()*.5+a*.05)}daj('kora',walec(.04,.07,Hh*.8,7),X,Hh*.4,f+.09,0,0,.05,0x8f7d68)}
    for(let a=-1;a<2;a++)przeszkody.push(...[-1,0,1].map(b=>{const p=V(a*(sz/2-g*.25),0,b*g*.28).applyMatrix4(tu());return{x:p.x,z:p.z,r:g*.36}}));
    if(o.slowa)o.slowa();
    cienPod(0,0,sz,g);domy.push({x,z,r:Math.hypot(sz,g)*.44,h:top});
  });
}
const domy=[{x:-13.5,z:-17.5,r:2.6,h:15}],plamy=[];function cienPod(x,z,a,b){plamy.push([tu().clone().multiply(macierz(x,.035,z)),a,b])}
function dzwonnica(x,z){w(macierz(x,0,z,.7),()=>{
  daj('tynk',klocek(4,10,4),0,5,0,0,0,0,0xfff6e6);daj('mur',klocek(4.2,1.1,4.2,.5),0,.55,0);for(const y of [6.6,10])daj('gladki',klocek(4.4,.22,4.4),0,y,0,0,0,0,0xe8c88f);
  for(const a of [-1,1])for(const b of [-1,1])daj('tynk',klocek(.95,2.9,.95),a*1.52,11.5,b*1.52,0,0,0,0xfff6e6);for(let i=0;i<4;i++)w(macierz(0,0,0,i*Math.PI/2),()=>{daj('gladki',luk(1.05,.22,.25),0,11.9,1.8,0,0,0,0xe8c88f)});daj('tynk',klocek(4,.5,4),0,13.15,0,0,0,0,0xfff6e6);daj('gladki',klocek(4.5,.22,4.5),0,13.45,0,0,0,0,0xe8c88f);
  for(let i=0;i<4;i++)w(macierz(0,15.6,0,i*Math.PI/2),()=>{const kat=.79,sk=3;daj('gladki',new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,-.03,0,-2.15,-2.13,2.15,2.15,-2.13,2.15],3)).setAttribute('normal',new THREE.Float32BufferAttribute([0,.7,.7,0,.7,.7,0,.7,.7],3)).setAttribute('uv',new THREE.Float32BufferAttribute([0,0,0,1,1,1],2)),0,0,0,0,0,0,0x7c4630);
    for(let j=0;j<8;j++){const d=(j+.55)*.38,W=d*Math.cos(kat)*2,n=Math.max(1,W/.235|0);for(let q=0;q<n;q++)dachowki.push([tu().clone().multiply(macierz(-W/2+(q+.5)*W/n,-Math.sin(kat)*d+.05,Math.cos(kat)*d,0,kat,0)),.7+R()*.5,R()])}});
  daj('zelazo',klocek(.05,1.1,.05),0,16.2,0);daj('zelazo',klocek(.5,.05,.05),0,16.4,0);
  mat.braz??=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.85,roughness:.38});daj('braz',toczony([[0,.95],[.2,.93],[.33,.8],[.38,.45],[.5,.12],[.62,0],[.55,.02]],28),0,11.25,0,0,0,0,0xb98a3e);daj('drewno',klocek(3,.16,.16),0,12.25,0,0,0,0,0x7a5a3c);
  daj('szyba',new THREE.CircleGeometry(.62,28),0,8.3,2.02);daj('gladki',new THREE.TorusGeometry(.68,.10,8,32),0,8.3,2.02,0,0,0,0xe8c88f);
  slowo('la campana','dzwon',0,11.7,0,1.5);slowo('la torre','wieża',0,5,0,3.2,4.6);przeszkoda(0,0,3);cienPod(0,0,4,4)})}

function plac(){
  // bruk: okrągły rynek i ulica na taras nad morzem
  const kolo=new THREE.CircleGeometry(PLAC,72);kolo.rotateX(-Math.PI/2);const ul=new THREE.PlaneGeometry(7.2,22,8,20);ul.rotateX(-Math.PI/2);ul.translate(0,-.012,-21);
  for(const g of [kolo,ul]){const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)*.5,p.getZ(i)*.5);daj('bruk',g,0,.03,0,0,0,0,0xe9dcc6)}
  const n=118;for(let i=0;i<n;i++){const a=i/n*6.283,x=Math.sin(a)*PLAC,z=Math.cos(a)*PLAC;if(z<-10&&Math.abs(x)<3.6||z>10&&Math.abs(x)<2.2)continue;daj('mur',klocek(.68,.2,.28,.7),x,.05,z,a,(R()-.5)*.05,0,new THREE.Color().setScalar(.85+R()*.3))}
  // fontanna
  const os=toczony([[2.25,0],[2.3,.08],[2.2,.14],[2.12,.5],[2.26,.56],[2.28,.68],[1.95,.7],[1.9,.62],[1.88,.2],[0,.18]],8,1.2);daj('mur',os.toNonIndexed(),0,.02,0,Math.PI/8,0,0,0xf5ead8);
  daj('mur',toczony([[.42,.1],[.42,.5],[.3,.6],[.2,.8],[.17,1.2],[.28,1.38],[.75,1.55],[.98,1.72],[1,1.78],[.9,1.78],[.6,1.66],[.16,1.62],[.13,1.95],[.2,2.05],[.42,2.2],[.44,2.25],[.36,2.25],[.09,2.18],[.07,2.4],[.12,2.48],[0,2.56]],36,.8),0,0,0,0,0,0,0xf5ead8);
  const v=(r,y)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,48).rotateX(-Math.PI/2),mat.fontanna);m.position.y=y;m.receiveShadow=true;scena.add(m)};v(1.93,.58);v(.9,1.75);v(.37,2.235);przeszkoda(0,0,2.55);
  slowo('la fuente','fontanna',0,1.2,0,2,2.95);slowo('el agua','woda',0,.6,1.45,.55,.8);
  // ławki, latarnie, donice
  for(const [a,r] of [[.95,8.2],[-.95,8.2],[2.25,8.6],[-2.25,8.6]])w(macierz(Math.sin(a)*r,0,Math.cos(a)*r,a+Math.PI),()=>{for(let i=0;i<4;i++)daj('drewno',klocek(1.9,.045,.1),0,.46,-.17+i*.125,0,0,0,0xb98a5c);for(let i=0;i<3;i++)daj('drewno',klocek(1.9,.1,.04),0,.62+i*.14,-.27-i*.035,0,-.22,0,0xb98a5c);for(const q of [-.78,.78]){daj('zelazo',klocek(.05,.46,.05),q,.23,.2);daj('zelazo',klocek(.05,1,.05),q,.48,-.26,0,-.16);daj('zelazo',klocek(.05,.05,.5),q,.43,-.02);daj('zelazo',klocek(.045,.045,.46),q,.68,0)}for(const q of [-.6,0,.6])przeszkoda(q,0,.35);if(a===.95)slowo('el banco','ławka',0,.6,0,.9,1.25)});
  for(const a of [.52,-.52,1.75,-1.75])latarnia(Math.sin(a)*10.9,Math.cos(a)*10.9);latarnia(3.3,-24);latarnia(-3.3,-24);w(macierz(Math.sin(-.52)*10.9,0,Math.cos(.52)*10.9),()=>slowo('la farola','latarnia uliczna',0,2.4,0,.7,2.4));
  for(const [a,s] of [[1.4,1.05],[-1.4,1],[2.72,1.05],[-2.72,.95]])drzewoP(Math.sin(a)*8.9,Math.cos(a)*8.9,s);w(macierz(Math.sin(-2.72)*8.9,0,Math.cos(-2.72)*8.9),()=>slowo('el naranjo','drzewko pomarańczowe',0,2.6,0,1.4,2.1));
  // murki przy ulicy i taras
  for(const q of [-1,1]){daj('mur',klocek(.42,.95,17,.6),q*3.95,.42,-22.6);daj('gladki',klocek(.56,.09,17.1),q*3.95,.93,-22.6,0,0,0,0xe9dcc6);for(let i=0;i<30;i++)przeszkoda(q*3.95,-14.3-i*.58,.4);for(let i=0;i<5;i++)donica(q*3.95,-15.5-i*3.4,.95,i%2?'pelargonia':'kwiat',.97)}
  daj('mur',klocek(8.3,.95,.42,.6),0,.42,-31.6);daj('gladki',klocek(8.4,.09,.56),0,.93,-31.6,0,0,0,0xe9dcc6);for(let i=0;i<15;i++)przeszkoda(-4+i*.58,-31.6,.4);w(macierz(1.9,0,-31.6),()=>slowo('el muro','murek',0,.6,0,.8,1.25));
}
function miasto(){
  const B={obr:0xefe0c2,stol:0xf4efe4,okien:0x2f6a78,pas:0xd8a24a,kol:0xffffff,drzwi:0x7d5231,kwiaty:1};
  dom(.68,18.2,{...B,sz:8.4,wy:6.2,gl:6,dx:-1.9,okna:[[1.6,1.75],[-2.6,4.5],[2.6,4.5,{kwiaty:0}]],balkon:[0,3.45,2.6],okien:0x3f6f4a,slowa(){okno(0,4.65,3,{...B,sz:1.1,wy:2.1,kwiaty:0,okien:0x3f6f4a});slowo('el balcón','balkon',0,3.9,3.6,1.1,4.6)}});
  dom(1.3,18.4,{...B,sz:9,wy:4.3,gl:6.2,dx:.6,pas:0x5f8fb5,okna:[[-2.6,1.8],[3.1,1.8]],pnacze:[-.95,2.6,3.9],drzwi:0x2d6f8f,slowa(){slowo('la puerta','drzwi',.6,1.3,3.1,.9,1.6);slowo('las flores','kwiaty',-.95,2.9,3.2,1.2,3.1)}});
  dom(1.92,18.4,{...B,sz:8,wy:6.6,gl:6,dx:1.9,kol:0xffe9c4,okien:0x7a3b2a,pas:0xb5613c,okna:[[-1.7,1.8],[-2,4.7],[2,4.7],[0,4.7]]});
  dom(2.5,19.4,{...B,sz:7.4,wy:4.6,gl:6,dx:-1.2,okna:[[1.7,1.85]],okien:0x4a6fa0,pas:0x4a6fa0,drzwi:0x3e5f94,pnacze:[.2,1.5,3.6]});
  dom(-.68,18.2,{...B,sz:8.4,wy:4.6,gl:6,dx:1.7,okna:[[-2.4,1.85],[-.2,1.85]],okien:0x4a6fa0,pas:0x4a6fa0,slowa(){slowo('la ventana','okno',-2.4,1.85,3,.95,2.75);slowo('el tejado','dach',.6,5.3,1.7,1.5,5.6)}});
  dom(-1.3,18.4,{...B,sz:9,wy:6.4,gl:6.2,dx:-.4,kol:0xffd9b0,pas:0x9c4a33,okna:[[-3,1.8],[2.7,1.8],[-3,4.6],[2.9,4.6]],balkon:[-.2,3.5,2.8],slowa(){okno(-.2,4.7,3.1,{...B,sz:1.1,wy:2.1,kwiaty:0});slowo('la casa','dom',2.7,3.2,3.1,1.4,3.2)}});
  dom(-1.92,18.4,{...B,sz:8,wy:4.4,gl:6,dx:1.8,okna:[[-1.9,1.8]],okien:0x3f6f4a,pnacze:[.4,1.7,3.8],pas:0x6f8f5a});
  dzwonnica(-13.5,-17.5);
  for(const [x,z,h] of [[8.2,-19,8.5],[-7.4,-24.5,9],[9.5,-25,7.5],[-8,-31,8],[16,22,9],[-15,23,8.5],[-19,27,9.5],[21,27,8]])cyprys(x,z,h);w(macierz(8.2,0,-19),()=>slowo('el ciprés','cyprys',0,4,0,1.3,2.4));
  for(let i=0;i<16;i++){const x=(i%4-1.5)*9.5+(R()-.5)*3+(i%4<2?-4:4),z=26+(i/4|0)*8.5+(R()-.5)*3;if(naDrodze(x,z)>1.4)oliwka(x,z,.9+R()*.4)}oliwka(6.6,-29,.95);w(macierz(6.6,0,-29),()=>slowo('el olivo','drzewo oliwne',0,2.4,0,1.5,2.1));
}
function krajobraz(){
  const n=220,g=new THREE.PlaneGeometry(190,170,n,n);g.rotateX(-Math.PI/2);g.translate(0,0,25);const p=g.attributes.position,c=new Float32Array(p.count*3),u=g.attributes.uv,k=new THREE.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=H(x,z),t=trawaTu(x,z),s=Math.abs(H(x+1,z)-H(x-1,z))+Math.abs(H(x,z+1)-H(x,z-1)),f=fbm(x/90+3,z/90+3,12,3,140);p.setY(i,y);u.setXY(i,x*.22,z*.22);k.setRGB(mix(1.12,mix(.80,1.02,f),t),mix(1,mix(.92,.98,f),t),mix(.86,.62,t));if(s>1.6)k.lerp(new THREE.Color(1.15,1.02,.86),gl(1.6,3,s));c.set([k.r,k.g,k.b],i*3)}
  g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();const m=new THREE.Mesh(g,mat.teren);m.receiveShadow=true;scena.add(m);
  // góry w oddali: lądem i po drugiej stronie zatoki
  const N=420,M=64,q=new THREE.BufferGeometry(),ps=[],ks=[],ix=[];for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const a=i/N*6.283,r=90+Math.pow(j/M,1.7)*2300,x=Math.sin(a)*r,z=25+Math.cos(a)*r,lad=gl(-.62,-.15,Math.cos(a)+.10*Math.sin(a*7)),X=x/2600+9,Z=z/2600+9,gr=1-Math.abs(fbm(X,Z,7,6,160)*2-1),h=lad*gl(90,1500,r)*Math.pow(gr,1.7)*330*(.45+.8*fbm(X,Z,4,2,170))+(lad>.02?mix(-14,4,gl(.02,.3,lad)):-20)-gl(120,90,r)*9,s=fbm(X,Z,60,4,180);ps.push(x,h,z);const v=gl(30,190,h);ks.push(mix(.30,.47,v)*(.7+s*.6),mix(.34,.43,v)*(.7+s*.6),mix(.17,.36,v)*(.7+s*.6))}
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;ix.push(a,b,a+1,b,b+1,a+1)}q.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));q.setAttribute('color',new THREE.Float32BufferAttribute(ks,3));q.setIndex(ix);q.computeVertexNormals();scena.add(new THREE.Mesh(q,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide})));
  const mo=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000).rotateX(-Math.PI/2),mat.morze);mo.position.set(0,-12,-4530);scena.add(mo);
  cele.push({es:'el mar',pl:'morze',p:V(3,-10,-90),r:22,q:V(-3,-3,-75),duzy:1},{es:'la montaña',pl:'góra',p:V(-560,70,420),r:170,q:V(-420,95,330),duzy:1});
  // żaglówka
  const lo=new THREE.Group(),b=new THREE.MeshStandardMaterial({color:0xf6f1e6,roughness:.6,side:THREE.DoubleSide}),kad=new THREE.Mesh(new THREE.SphereGeometry(1,20,10,0,6.283,Math.PI/2,Math.PI/2).scale(1.1,.9,4),b),za=(l)=>new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(l,3)).setAttribute('normal',new THREE.Float32BufferAttribute([1,.2,0,1,.2,0,1,.2,0],3)),b);
  kad.position.y=.7;lo.add(kad,za([0,1.4,-.2,0,9.5,-.2,.6,1.5,3.6]),za([0,1.4,-.5,0,8.6,-.4,.5,1.2,-3.7]),new THREE.Mesh(walec(.06,.08,9,6).translate(0,5,-.3),mat.drewno));lo.position.set(-22,-12,-125);lo.rotation.y=1.1;lo.scale.setScalar(1.5);scena.add(lo);cele.push({es:'el barco',pl:'łódź',p:V(-22,-6,-125),r:9,q:V(-22,4,-125),duzy:1});return lo;
}
/* trawa: jedna kępa powielona wokół gracza; położenie, wysokość i brak trawy na bruku czyta z tekstury terenu */
function trawa(ile){
  const n=256,d=new Float32Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=(x+.5)/n*190-95,Z=(y+.5)/n*170-60;d.set([H(X,Z),trawaTu(X,Z),fbm(X/60+2,Z/60+2,9,3,200),1],(y*n+x)*4)}
  const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=rend.extensions.has('OES_texture_float_linear')?THREE.LinearFilter:THREE.NearestFilter;t.needsUpdate=true;
  const g=new THREE.InstancedBufferGeometry(),ps=[],ns=[],us=[];for(let b=0;b<5;b++){const a=b*1.31,r=.05+b*.022,x=Math.cos(a*2.1)*r,z=Math.sin(a*2.1)*r,c=Math.cos(a),s=Math.sin(a),h=.7+((b*37)%10)/22,q=[0,.35,.7,1];for(let i=0;i<3;i++){const v=(k,e)=>{const W=.011*(1-q[k]*q[k]*.96)*e,o=q[k]*q[k]*.16;return[x+c*W+s*o,q[k]*h,z+s*W-c*o,q[k]]};for(const [k,e] of [[i,-1],[i,1],[i+1,-1],[i+1,-1],[i,1],[i+1,1]]){const f=v(k,e);ps.push(f[0],f[1],f[2]);us.push(f[3],b/5);ns.push(s*.5,1,-c*.5)}}}
  g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(ns,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(us,2));const o=new Float32Array(ile*4);for(let i=0;i<ile;i++)o.set([R(),R(),R(),R()],i*4);g.setAttribute('aO',new THREE.InstancedBufferAttribute(o,4));g.instanceCount=ile;
  const m=wstrzyk(new THREE.MeshStandardMaterial({roughness:.8,side:THREE.DoubleSide}),s=>{Object.assign(s.uniforms,{uC:czas,uSr:srodekU,uWi:wiatrU,uTe:{value:t},uSl:slonceU,uSk:slonceK});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+WIATR+'uniform sampler2D uTe;uniform vec2 uSr;attribute vec4 aO;varying vec3 vSw,vKo;varying float vG;').replace('#include <project_vertex>',`const float S=38.;vec2 q=uSr+mod(aO.xy*S-uSr,S)-S*.5;vec4 te=texture2D(uTe,vec2((q.x+95.)/190.,(q.y+60.)/170.));float od=length(q-uSr),kr=1.-smoothstep(S*.34,S*.5,od);float sk=(te.g>.12+aO.z*.6?1.:0.)*kr*mix(.16,.52,te.b*te.b*1.6*(.5+aO.w));
      float a=aO.z*6.283;mat2 ob=mat2(cos(a),sin(a),-sin(a),cos(a));vec3 l=transformed;l.xz=ob*l.xz*(.8+sk);l.y*=sk;if(sk<.02)l=vec3(0.);vec3 P=vec3(q.x,te.r-.02,q.y)+l;P=mix(P,wieje(P,.16),position.y*position.y);vSw=P;vG=uv.x;
      vKo=mix(mix(vec3(.10,.17,.035),vec3(.18,.25,.06),aO.w),vec3(.42,.34,.13),smoothstep(.40,.72,te.b*.7+aO.z*.32));vec4 mvPosition=viewMatrix*vec4(P,1.);gl_Position=projectionMatrix*mvPosition;`).replace('#include <worldpos_vertex>','vec4 worldPosition=vec4(vSw,1.);').replace('#include <defaultnormal_vertex>','vec3 transformedNormal=normalize((viewMatrix*vec4(normalize(vec3(normal.x*.6,1.,normal.z*.6)),0.)).xyz);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSw,vKo;varying float vG;uniform vec3 uSl,uSk;').replace('#include <color_fragment>','diffuseColor.rgb=vKo*mix(.42,1.45,vG);').replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
      .replace('#include <opaque_fragment>','float prz=pow(max(dot(normalize(vSw-cameraPosition),uSl),0.),4.);outgoingLight+=diffuseColor.rgb*uSk*prz*vG*.5;\n#include <opaque_fragment>')});
  const s=new THREE.Mesh(g,m);s.frustumCulled=false;s.receiveShadow=true;scena.add(s);
  // maki
  const mk=[];for(let i=0;i<900;i++){const x=(R()-.5)*70,z=18+R()*48;if(trawaTu(x,z)>.8&&fbm(x/60+2,z/60+2,14,2,210)>.52&&Math.hypot(x,z)>24)mk.push([x,z])}
  const fg=new THREE.SphereGeometry(.045,8,5,0,6.283,0,1.7).rotateX(Math.PI),fm=new THREE.InstancedMesh(fg,new THREE.MeshStandardMaterial({color:0xd3210f,roughness:.6,side:THREE.DoubleSide}),mk.length),ob=new THREE.Object3D();mk.forEach(([x,z],i)=>{ob.position.set(x,H(x,z)+.34+R()*.2,z);ob.rotation.set((R()-.5)*.8,R()*6,(R()-.5)*.8);ob.scale.setScalar(.8+R()*.6);ob.updateMatrix();fm.setMatrixAt(i,ob.matrix)});scena.add(fm);if(mk.length){const c=mk.reduce((a,b)=>Math.hypot(b[0]-3,b[1]-27)<Math.hypot(a[0]-3,a[1]-27)?b:a);cele.push({es:'la amapola',pl:'mak',p:V(c[0],H(...c)+.4,c[1]),r:.6,q:V(c[0],H(...c)+.85,c[1])})}
  return g;
}
function dachy(){const g=new THREE.CylinderGeometry(.088,.105,.44,7,1,true,-Math.PI/2,Math.PI);g.rotateX(-Math.PI/2);g.rotateX(Math.PI);const m=new THREE.InstancedMesh(g,mat.dach,dachowki.length),k=new THREE.Color();dachowki.forEach(([a,j,h],i)=>{m.setMatrixAt(i,a);k.setRGB(j,j*(.86+h*.2),j*(.80+h*.26));m.setColorAt(i,k)});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scena.add(m)}
function cienie(){ // miękkie przyciemnienie ziemi pod ścianami
  const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=Math.max(0,Math.abs(x/n*2-1)-.76)/.24,b=Math.max(0,Math.abs(y/n*2-1)-.70)/.30;d.data[(y*n+x)*4+3]=150*Math.pow(kl(1-Math.hypot(a,b)),1.8)}g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c),m=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  for(const [M,a,b] of plamy){const q=new THREE.Mesh(new THREE.PlaneGeometry(a/.76,b/.70).rotateX(-Math.PI/2),m);q.applyMatrix4(M);q.position.y=.045;scena.add(q)}
}
function krople(){ // woda z fontanny: tory liczone w shaderze
  const n=1500,g=new THREE.BufferGeometry(),a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set([R(),R(),R(),i%3],i*4);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('aO',new THREE.BufferAttribute(a,4));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uC:czas,uK:{value:new THREE.Color()},uP:{value:1}},vertexShader:`attribute vec4 aO;uniform float uC,uP;varying float vA;void main(){float t=fract(uC*(aO.w<1.?.95:.8)+aO.x),k=floor(aO.y*(aO.w<1.?14.:18.))/(aO.w<1.?14.:18.)*6.283+aO.z*.05;vec3 p;
    if(aO.w<1.){float s=t*.72;p=vec3(cos(k)*(.09+s*.42),2.5+s*2.1-4.9*s*s,sin(k)*(.09+s*.42));vA=p.y>1.75?1.:0.;}else{float s=t*.58,r=.99+s*.55;p=vec3(cos(k)*r,1.77+s*.12-4.9*s*s,sin(k)*r);vA=p.y>.58?1.:0.;}
    p+=(vec3(aO.z,aO.x,aO.y)-.5)*.035;vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(uP*(.018+.03*aO.z)/-q.z,1.,40.);}`,fragmentShader:`uniform vec3 uK;varying float vA;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p*vec2(1.7,1.),p*vec2(1.7,1.));if(d>1.||vA<.5)discard;gl_FragColor=vec4(uK*(.75+.6*(1.-d)),.62*(1.-d*.6));}`});
  const s=new THREE.Points(g,m);s.frustumCulled=false;scena.add(s);return m.uniforms;
}

/* ---------- niebo i pory dnia ---------- */
const nieboU={uSl:slonceU,uC:czas,uZen:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uBl:{value:new THREE.Color()},uCh:{value:new THREE.Color()},uNoc:{value:0},uTar:{value:1}};
const niebo=new THREE.Mesh(new THREE.SphereGeometry(4500,32,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:nieboU,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 vD;uniform vec3 uSl,uZen,uHor,uBl,uCh;uniform float uC,uNoc,uTar;
  float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
  void main(){vec3 d=normalize(vD);float y=max(d.y,0.),mu=max(dot(d,uSl),0.);vec3 c=mix(uZen,uHor,pow(1.-y,4.2));c+=uBl*(pow(mu,5.)*.22*pow(1.-y,2.)+pow(mu,48.)*.45);
    if(uNoc>.01&&d.y>0.){vec2 g=vec2(atan(d.x,d.z)*160.,d.y*200.);vec2 k=floor(g);float s=h(k);c+=uNoc*step(.988,s)*smoothstep(.42,.0,length(fract(g)-.5))*vec3(.8,.88,1.)*(.35+.65*sin(uC*1.7+s*999.)*.5+.3)*smoothstep(0.,.2,d.y);}
    vec2 p=d.xz/(d.y+.16)*.95+uC*.0025;float a=fb(p*1.15),b=smoothstep(.47,.80,a+.13*fb(p*4.)),cie=smoothstep(.0,.35,fb((p+uSl.xz*.13)*1.15)-.42);float bz=smoothstep(.015,.20,d.y);
    c=mix(c,mix(uCh,uHor*.62+uZen*.25,cie*.75)+uBl*pow(mu,7.)*.55*(1.-cie*.6),b*bz*.86);
    c+=uTar*uBl*(smoothstep(.99955,.9998,mu)*mix(26.,3.,uNoc))*(1.-b*bz*.8);if(d.y<0.)c=mix(c,uHor*.55,smoothstep(0.,-.12,d.y));gl_FragColor=vec4(c,1.);}`}));niebo.frustumCulled=false;
const kS=(a,b,c)=>new THREE.Color(a,b,c);
const PORY={
  dzien:{el:50,az:-140,sl:kS(1,.95,.86),mo:4.0,zen:kS(.10,.27,.66),hor:kS(.58,.74,.92),bl:kS(1,.93,.8),ch:kS(1.15,1.15,1.15),mg:.00042,eks:.80,noc:0,env:.85,poz:0,ray:.12},
  zachod:{el:13,az:-166,sl:kS(1,.60,.30),mo:4.6,zen:kS(.13,.23,.50),hor:kS(.98,.60,.36),bl:kS(1.25,.62,.24),ch:kS(1.12,.70,.50),mg:.00062,eks:.95,noc:0,env:.95,poz:.25,ray:.42},
  noc:{el:34,az:-152,sl:kS(.50,.64,1),mo:.55,zen:kS(.006,.011,.032),hor:kS(.028,.046,.095),bl:kS(.10,.13,.20),ch:kS(.035,.048,.085),mg:.00055,eks:1.55,noc:1,env:1.15,poz:1,ray:.05}};
const slonce=new THREE.DirectionalLight(0xffffff,1);slonce.castShadow=true;const sm=dotyk?1536:3072;slonce.shadow.mapSize.set(sm,sm);slonce.shadow.bias=-.00025;slonce.shadow.normalBias=.035;slonce.shadow.radius=2.2;
const pmrem=new THREE.PMREMGenerator(rend),scNieba=new THREE.Scene();let env=null,stan=null,cel=null,envOd=0;
const swiatlaL=[];
function ustawPore(p){
  const el=p.el*Math.PI/180,az=p.az*Math.PI/180;slonceU.value.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));slonce.color.copy(p.sl);slonce.intensity=p.mo;slonceK.value.copy(p.sl).multiplyScalar(p.mo);
  nieboU.uZen.value.copy(p.zen);nieboU.uHor.value.copy(p.hor);nieboU.uBl.value.copy(p.bl);nieboU.uCh.value.copy(p.ch);nieboU.uNoc.value=p.noc;scena.fog.color.copy(p.hor).lerp(p.zen,.22);scena.fog.density=plasko?0:p.mg;scena.environmentIntensity=p.env;
  koniec.uniforms.uEks.value=p.eks;koniec.uniforms.uProm.value=p.ray;mat.szyba.emissiveIntensity=p.poz*1.1;mat.lampa.emissiveIntensity=p.poz*7+.05;for(const l of swiatlaL)l.intensity=p.poz*17;kr.uK.value.copy(p.hor).multiplyScalar(.75).add(p.sl.clone().multiplyScalar(p.mo*.09));
}
function otoczenie(){scNieba.add(niebo);niebo.position.set(0,0,0);nieboU.uTar.value=0;const n=pmrem.fromScene(scNieba,.01,1,6000);nieboU.uTar.value=1;scena.add(niebo);if(env)env.dispose();env=n;scena.environment=n.texture}
const mieszaj=(a,b,t)=>{const o={};for(const k in a)o[k]=a[k].isColor?a[k].clone().lerp(b[k],t):mix(a[k],b[k],t);return o};
function pora(n,odRazu){for(const b of document.querySelectorAll('[data-p]'))b.setAttribute('aria-pressed',b.dataset.p===n);if(odRazu){stan=PORY[n];ustawPore(stan);otoczenie()}else cel={od:stan,do:PORY[n],t:0}}

/* ---------- obraz końcowy: smugi słońca, poświata, tonowanie, winieta ---------- */
const koniec=new ShaderPass({uniforms:{tDiffuse:{value:null},uSl:{value:new THREE.Vector3()},uEks:{value:1},uProm:{value:0},uC:czas,uMak:{value:0},uMal:{value:0},uPx:{value:new THREE.Vector2()}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 vUv;uniform sampler2D tDiffuse;uniform vec3 uSl;uniform float uEks,uProm,uC,uMak,uMal;uniform vec2 uPx;
  float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
  void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;vec3 b=(texture2D(tDiffuse,vUv+vec2(uPx.x,0.)).rgb+texture2D(tDiffuse,vUv-vec2(uPx.x,0.)).rgb+texture2D(tDiffuse,vUv+vec2(0.,uPx.y)).rgb+texture2D(tDiffuse,vUv-vec2(0.,uPx.y)).rgb)*.25;c=max(c+clamp(c-b,-.25,.25)*.28,0.);
    float ro=uMak*smoothstep(.20,.52,abs(vUv.y-.47));if(ro>.01){vec3 s=c;for(int i=0;i<20;i++){float k=float(i)*2.4+h(gl_FragCoord.xy)*.6,r=sqrt(float(i)+.5)/4.5;s+=min(texture2D(tDiffuse,vUv+vec2(cos(k)*uPx.x/uPx.y,sin(k))*r*ro*.0085).rgb,3.);}c=s/21.;}
    // 2D: filtr Kuwahary zamienia obraz w płaskie plamy farby, a krawędzie dostają cienki kontur
    if(uMal>0.&&texture2D(tDiffuse,vUv).a>-1.){vec2 px=uPx*max(1.,1./(uPx.y*900.));vec3 naj=c;float nw=1e9;for(int k=0;k<4;k++){vec2 zn=vec2(k==0||k==3?-1.:1.,k<2?-1.:1.);vec3 s=vec3(0.),q=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec3 t=min(texture2D(tDiffuse,vUv+zn*vec2(float(i),float(j))*px).rgb,2.);s+=t;q+=t*t;}s/=16.;float w=dot(abs(q/16.-s*s),vec3(1.))/(dot(s,s)+.02);if(w<nw){nw=w;naj=s;}}
      vec3 a=texture2D(tDiffuse,vUv+px*1.6).rgb,b2=texture2D(tDiffuse,vUv-px*1.6).rgb,d=texture2D(tDiffuse,vUv+px*vec2(1.6,-1.6)).rgb,e=texture2D(tDiffuse,vUv+px*vec2(-1.6,1.6)).rgb;float kr=(length(a-b2)+length(d-e))/(length(a+b2+d+e)*.5+.1);
      c=mix(naj,c,.18)*(1.-.30*smoothstep(.5,1.2,kr));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.22)*1.12;}
    if(uSl.z>0.&&uProm>0.){vec2 d=(uSl.xy-vUv)/22.;vec2 p=vUv+d*h(gl_FragCoord.xy);vec3 s=vec3(0.);float w=1.;for(int i=0;i<18;i++){vec3 q=texture2D(tDiffuse,clamp(p,0.,1.)).rgb;s+=min(max(q-.85,0.),1.6)*w;w*=.93;p+=d;}c+=s/18.*uProm*uSl.z*(1.-smoothstep(.2,1.15,distance(vUv,uSl.xy)));}
    c*=uEks/.6;c=aces(c);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.10);c=pow(c,vec3(1./2.2));vec2 v=vUv-.5;c*=1.-dot(v,v)*.42;c+=(h(gl_FragCoord.xy+fract(uC)*91.)-.5)*.014;gl_FragColor=vec4(c,1.);}`});

/* ---------- budowa ---------- */
const etap=async(t,f)=>{$('stan').textContent=t;await new Promise(r=>setTimeout(r,16));return f()};
let kr,lodz,gTrawy,skladacz,poswiata,rozd=Math.min(devicePixelRatio||1,dotyk?1.5:2);
scena.fog=new THREE.FogExp2(0xffffff,.0005);scena.add(slonce,slonce.target);
await etap('Mieszam tynk i układam bruk…',()=>{for(const k in TK)te[k]=TK[k]();materialy()});
await etap('Buduję domy…',()=>{plac();miasto();zlej();dachy();cienie()});
await etap('Sadzę drzewa i trawę…',()=>{zlejLiscie();gTrawy=trawa(dotyk?9000:22000);lodz=krajobraz();kr=krople()});
for(const p of [lampy[0],lampy[1],lampy[2],lampy[3]]){const l=new THREE.PointLight(0xffa550,0,17,1.7);l.position.copy(p);scena.add(l);swiatlaL.push(l)}
/* kropki nad rzeczami, których słowa jeszcze nie są poznane */
const punktTx=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#fff';g.beginPath();g.arc(32,32,13,0,7);g.fill();g.strokeStyle='#ffffffcc';g.lineWidth=4;g.beginPath();g.arc(32,32,25,0,7);g.stroke();return new THREE.CanvasTexture(c)})();
let znane;try{znane=new Set(JSON.parse(localStorage.getItem('memoes-3d')||'[]').filter(x=>cele.some(c=>c.es===x)))}catch{znane=new Set()}
for(const c of cele){c.zn=new THREE.Sprite(new THREE.SpriteMaterial({map:punktTx,transparent:true,depthWrite:false,fog:false,toneMapped:false}));c.zn.position.copy(c.q);c.zn.visible=!znane.has(c.es);scena.add(c.zn)}
const licz=()=>$('licznik').textContent=`${znane.size} z ${cele.length} słów`;licz();

/* ---------- postacie ze Squishy: rzeźba 3D (postacie3d.js) i ten sam rysunek 2D do porównania ---------- */
const SQ=window.SQUISHY,postacie=[],GOSCIE=[['tymek',-4.2,4.6,1.2],['jurek',4.4,2.4,1.1],['owca',-6.4,-3.4,1.25],['bebniak',5.6,-6.2,1.1],['krowa',-9.5,30,1.6],['krolik',4.6,21.5,.7]];
let mojSq='C';try{mojSq=localStorage.getItem('memoes-3d-postac')||window.SWIAT_SQ.gracz[JSON.parse(localStorage.getItem('memoes-ust')).postac]}catch{}if(!GRACZE.includes(mojSq))mojSq='C';
const atlas=await new THREE.TextureLoader().loadAsync('../squishy/atlas.webp?v=8').catch(()=>new THREE.DataTexture(new Uint8Array(4),1,1));
const plamaM=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'#000c');q.addColorStop(.5,'#0006');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3})})();
function postac(n,x,z,h){
  const [a,b,c,d]=SQ[n],t=atlas.clone(),W=atlas.image.width,Hh=atlas.image.height;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniz;t.repeat.set(c/W,d/Hh);t.offset.set(a/W,1-(b+d)/Hh);t.needsUpdate=true;
  const g=new THREE.PlaneGeometry(h*c/d,h).translate(0,h/2,0),m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,alphaTest:.5,roughness:.75,side:THREE.DoubleSide,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.16}));
  // ujemna przezroczystość to znak dla ostatniego przebiegu: tego rysunku nie zamieniaj w plamy farby
  m.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.a=-8.;')};
  // normalne do góry: rysunek ma już swoje cieniowanie, więc światło pada na całą postać równo
  const nn=g.attributes.normal;for(let i=0;i<nn.count;i++)nn.setXYZ(i,0,.8,.6);m.castShadow=true;m.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:t,alphaTest:.5,side:THREE.DoubleSide});
  const sl=new THREE.Mesh(new THREE.PlaneGeometry(h*.95,h*.55).rotateX(-Math.PI/2),plamaM);scena.add(sl);m.position.set(x,H(x,z)+.04,z);scena.add(m);const b3=postac3d(n,h,{slonceU,slonceK});scena.add(b3.m);const q={m,b3,x,z,sl,f:R()*6,k:Math.atan2(-x,9-z),k0:Math.atan2(-x,9-z)};postacie.push(q);return q;
}
for(const [n,x,z,h] of GOSCIE){if(postac(n,x,z,h))przeszkody.push({x,z,r:.35})}
let moja=postac(mojSq,0,0,1.35);
function zmienPostac(n){postacie.splice(postacie.indexOf(moja),1);scena.remove(moja.m,moja.sl,moja.b3.m);moja.b3.zwolnij();moja.m.material.map.dispose();moja.m.material.dispose();moja.m.geometry.dispose();const k=moja.k;moja=postac(mojSq=n,ja.x,ja.z,1.35);moja.k=k;try{localStorage.setItem('memoes-3d-postac',n)}catch{}}
const pyt=new URLSearchParams(location.search);let plasko=pyt.get('styl')==='2d',zGory=plasko||pyt.get('widok')==='gora';
const kat={k:Math.PI,odl:21,p:.74};
/* kamera unosi się, gdy między nią a postacią stoi dom */
function nachylenie(){for(let p=.74;p<1.3;p+=.07){const a=-Math.sin(kat.k),b=-Math.cos(kat.k);if(!domy.some(d=>{const u=(d.x-ja.x)*a+(d.z-ja.z)*b,w=Math.abs((d.x-ja.x)*b-(d.z-ja.z)*a);return u>0&&w<d.r+.6&&Math.max(.5,u-d.r*.6)*Math.tan(p)+.8<d.h&&u-d.r<Math.cos(p)*kat.odl}))return p}return 1.3}
/* do porównania: to samo miejsce jako płaska, malowana ilustracja, bez perspektywy */
function styl(p){plasko=p;if(p!==zGory&&p)widok(true);$('styl').textContent=p?'🧊 3D':'🎨 2D';$('styl').setAttribute('aria-label',p?'Pokaż w 3D':'Pokaż dla porównania w 2D');koniec.uniforms.uMal.value=p?1:0;kat.odl=p?190:21;scena.fog.density=p?0:stan?stan.mg:.0005;rozmiar();if(p){kat.k=Math.PI;kat.p=nachylenie()}}
function widok(g){zGory=g;if(!g&&plasko)styl(false);$('postac').hidden=!g;$('widok').textContent=g?'👁️ Z oczu':'🗺️ Z góry';$('widok').setAttribute('aria-label',g?'Przełącz na widok z oczu postaci':'Przełącz na widok z góry');$('rada').textContent=(g?(dotyk?'Dotknij miejsca albo użyj drążka, żeby iść. Przeciągnij, żeby obrócić widok':'Kliknij miejsce albo chodź strzałkami. Przeciągnij, żeby obrócić widok'):dotyk?'Chodź drążkiem, rozglądaj się palcem':'Chodź strzałkami albo WASD, rozglądaj się, przeciągając myszą')+'. Dotykaj rzeczy z kropką';idzDo=null;if(g){kat.k=Math.PI;kat.p=nachylenie()}else{ja.g=.015}rozmiar()}
let idzDo=null;

/* ---------- chodzenie i dotykanie ---------- */
const ja={x:1.7,z:11.2,k:Math.PI+.12,g:.015,vx:0,vz:0,krok:0},klaw=new Set(),dr={x:0,y:0};
const K={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'l',ArrowRight:'r',w:'w',s:'s',a:'a',d:'d'};
addEventListener('keydown',e=>{const k=K[e.key]||K[e.key.toLowerCase()];if(k&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();klaw.add(k);schowaj()}if((e.key==='e'||e.key==='E'||e.key==='Enter'&&e.target===document.body)&&!e.repeat)dotknij(0,0)});
addEventListener('keyup',e=>klaw.delete(K[e.key]||K[e.key.toLowerCase()]));addEventListener('blur',()=>klaw.clear());
let palec=null;plotno.addEventListener('pointerdown',e=>{if(palec)return;palec={id:e.pointerId,x:e.clientX,y:e.clientY,d:0};plotno.setPointerCapture(e.pointerId)});
plotno.addEventListener('pointermove',e=>{if(!palec||palec.id!==e.pointerId)return;const a=e.clientX-palec.x,b=e.clientY-palec.y;palec.d+=Math.abs(a)+Math.abs(b);palec.x=e.clientX;palec.y=e.clientY;const s=2.4/innerHeight;if(zGory){kat.k-=a*s;return}ja.k+=a*s;ja.g=kl(ja.g+b*s,-1.2,1.25);if(palec.d>30)schowaj()});
plotno.addEventListener('pointerup',e=>{if(!palec||palec.id!==e.pointerId)return;const d=palec.d;palec=null;if(d<9)dotknij(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)});plotno.addEventListener('pointercancel',()=>palec=null);
const dz=$('drazek'),gal=dz.firstElementChild,ster=e=>{const r=dz.getBoundingClientRect();let a=(e.clientX-r.left-r.width/2)/42,b=(e.clientY-r.top-r.height/2)/42;const l=Math.hypot(a,b);if(l>1){a/=l;b/=l}dr.x=a;dr.y=b;gal.style.transform=`translate(${a*36}px,${b*36}px)`;schowaj()},pusc=()=>{dr.x=dr.y=0;gal.style.transform=''};
dz.addEventListener('pointerdown',e=>{dz.setPointerCapture(e.pointerId);ster(e)});dz.addEventListener('pointermove',e=>{if(dz.hasPointerCapture(e.pointerId))ster(e)});dz.addEventListener('pointerup',pusc);dz.addEventListener('pointercancel',pusc);
let schowana=false;function schowaj(){if(schowana)return;schowana=true;setTimeout(()=>$('rada').style.opacity=0,2500)}
const prom=new THREE.Raycaster();let zegarS=0;
function dotknij(x,y){ // wygrywa rzecz, której środek jest najbliżej promienia, w stosunku do jej wielkości
  prom.setFromCamera(new THREE.Vector2(x,y),kam);const r=prom.ray;let naj=null,w=1;for(const c of cele){const o=c.p.distanceTo(r.origin)-(plasko?169:0);if(o>(c.duzy?2000:zGory?48:30))continue;for(const [p,R0] of [[c.p,c.r],[c.q,Math.max(.25,o*.03)]]){if(p.clone().sub(r.origin).dot(r.direction)<0)continue;const d=r.distanceToPoint(p)/R0*(1+Math.min(o,60)*.012);if(d<w){w=d;naj=c}}}
  if(!naj){if(zGory&&r.direction.y<-.05){const l=(ja.y-r.origin.y)/r.direction.y;idzDo=[r.origin.x+r.direction.x*l,r.origin.z+r.direction.z*l]}return}const s=$('slowo'),nowe=!znane.has(naj.es);znane.add(naj.es);naj.zn.visible=false;try{localStorage.setItem('memoes-3d',JSON.stringify([...znane]))}catch{}licz();const b=document.createElement('b');b.lang='es';b.textContent=naj.es;s.replaceChildren(b,naj.pl+(nowe&&znane.size===cele.length?' · To już wszystkie słowa!':''));s.hidden=false;clearTimeout(zegarS);zegarS=setTimeout(()=>s.hidden=true,4500);
}
function wejdz(x,z){for(let i=0;i<2;i++)for(const p of przeszkody){const a=x-p.x,b=z-p.z,d=Math.hypot(a,b),r=p.r+.32;if(d<r&&d>.001){x+=a/d*(r-d);z+=b/d*(r-d)}}const m=Math.hypot(x,z-10);if(m>52){x*=52/m;z=10+(z-10)*52/m}return[x,Math.max(z,Math.abs(x)<4?-31:-34)]}
function idz(dt){
  if(!zGory){if(klaw.has('l'))ja.k+=dt*1.7;if(klaw.has('r'))ja.k-=dt*1.7}let a=(klaw.has('d')||zGory&&klaw.has('r')?1:0)-(klaw.has('a')||zGory&&klaw.has('l')?1:0)+dr.x,b=(klaw.has('w')?1:0)-(klaw.has('s')?1:0)-dr.y;const l=Math.hypot(a,b);if(l>1){a/=l;b/=l}
  const kk=zGory?kat.k:ja.k,s=Math.sin(kk),c=Math.cos(kk),t=1-Math.exp(-dt*9),v=zGory?4.4:3.4;let wx=(s*b-c*a)*v,wz=(c*b+s*a)*v;
  if(l>.05)idzDo=null;else if(idzDo){const e=idzDo[0]-ja.x,f=idzDo[1]-ja.z,d=Math.hypot(e,f);if(d<.15||(idzDo[2]=(idzDo[2]||0)+dt)>12)idzDo=null;else{wx=e/d*v;wz=f/d*v}}
  ja.vx=mix(ja.vx,wx,t);ja.vz=mix(ja.vz,wz,t);[ja.x,ja.z]=wejdz(ja.x+ja.vx*dt,ja.z+ja.vz*dt);const pr=Math.hypot(ja.vx,ja.vz);ja.krok+=pr*dt*2.1;
  ja.y=mix(ja.y??H(ja.x,ja.z),H(ja.x,ja.z),1-Math.exp(-dt*12));
  if(zGory){kat.p=mix(kat.p,nachylenie(),1-Math.exp(-dt*3.5));const p=kat.p,o=kat.odl;kam.position.set(ja.x-Math.sin(kat.k)*Math.cos(p)*o,ja.y+.8+Math.sin(p)*o,ja.z-Math.cos(kat.k)*Math.cos(p)*o);kam.lookAt(ja.x,ja.y+.8,ja.z)}
  else{kam.position.set(ja.x,ja.y+1.66+(spokojnie?0:Math.sin(ja.krok*2)*.022*Math.min(1,pr/2)),ja.z);kam.lookAt(kam.position.x+Math.sin(ja.k)*Math.cos(ja.g),kam.position.y+Math.sin(ja.g),kam.position.z+Math.cos(ja.k)*Math.cos(ja.g));}
  // rysunki obracają się do kamery i lekko sprężynują, własna postać podskakuje w biegu
  moja.x=ja.x;moja.z=ja.z;moja.jest=zGory;const bok=ja.vx*Math.cos(kat.k)-ja.vz*Math.sin(kat.k);if(Math.abs(bok)>.4)moja.lewo=bok>0;
  for(const q of postacie){const ide=q===moja?Math.min(1,pr/2.5):0,f=ja.krok*2.2,b=Math.abs(Math.sin(f))*ide,e=1+Math.sin(czas.value*2+q.f)*.012-b*.03,y=H(q.x,q.z)+.01,jest=q.jest!==false,m=q.m,g=q.b3.m;
    // kto stoi blisko gracza, odwraca się do niego; gracz patrzy tam, gdzie idzie
    const cel=q===moja?(pr>.4?Math.atan2(ja.vx,ja.vz):q.k):Math.hypot(q.x-ja.x,q.z-ja.z)<5.5?Math.atan2(ja.x-q.x,ja.z-q.z):q.k0;q.k+=Math.atan2(Math.sin(cel-q.k),Math.cos(cel-q.k))*(1-Math.exp(-dt*(q===moja?11:3)));
    m.visible=jest&&plasko;g.visible=jest&&!plasko;q.sl.visible=jest;q.sl.position.set(q.x,y+.045,q.z);q.sl.rotation.y=plasko?Math.atan2(kam.position.x-q.x,kam.position.z-q.z):q.k;
    if(plasko){m.position.set(q.x,y+b*.14,q.z);m.rotation.set(0,q.sl.rotation.y,0,'YXZ');m.rotateX(-.34);m.scale.set((q.lewo?-1:1)*(2-e),e,1)}
    else{const s=g.userData.s??=g.scale.x;g.position.set(q.x,y+b*.055,q.z);g.rotation.set(0,q.k,Math.sin(f)*.045*ide,'YXZ');g.scale.set(s*(2-e),s*e,s*(2-e));const n=Math.sin(f)*.62*ide,o=Math.sin(czas.value*1.6+q.f)*.05;q.b3.ruch.set(n,-n,-n*.75+o,n*.75-o)}}
  srodekU.value.set(zGory?ja.x:kam.position.x,zGory?ja.z:kam.position.z);koniec.uniforms.uMak.value=zGory&&!plasko?1:0;
}

/* ---------- pętla ---------- */
const cel0=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:dotyk?2:4});skladacz=new EffectComposer(rend,cel0);skladacz.addPass(new RenderPass(scena,kam));poswiata=new UnrealBloomPass(new THREE.Vector2(256,256),.20,.6,1.15);skladacz.addPass(poswiata);skladacz.addPass(koniec);
function rozmiar(){const a=innerWidth,b=innerHeight;kam.aspect=a/b;kam.near=plasko?80:.08;kam.fov=plasko?(a<b?5.2:4):zGory?(a<b?46:36):a<b?74:60;kam.updateProjectionMatrix();rend.setPixelRatio(rozd);rend.setSize(a,b,false);skladacz.setPixelRatio(rozd);skladacz.setSize(a,b);koniec.uniforms.uPx.value.set(1/a/rozd,1/b/rozd);kr.uP.value=b*rozd}
addEventListener('resize',rozmiar);widok(zGory);styl(plasko);$('widok').onclick=()=>widok(!zGory);$('styl').onclick=()=>styl(!plasko);$('postac').onclick=()=>zmienPostac(GRACZE[(GRACZE.indexOf(mojSq)+1)%GRACZE.length]);for(const b of document.querySelectorAll('[data-p]'))b.onclick=()=>pora(b.dataset.p);pora('zachod',true);
let ost=performance.now(),suma=0,ile=0,start=ost;
function klatka(t){
  requestAnimationFrame(klatka);const ms=t-ost,dt=Math.min(.05,Math.max(0,ms/1000));ost=t;if(!spokojnie)czas.value+=dt;
  // gdy urządzenie nie nadąża, najpierw spada rozdzielczość, potem gęstość trawy
  if(t-start>2500&&!document.hidden&&ms<1000){suma+=ms;if(++ile>=45||suma>2500){const s=suma/ile;suma=ile=0;if(s>26&&!window.BEZ_TEMPA){if(rozd>.7){rozd=Math.max(.7,rozd*.8);rozmiar()}else if(gTrawy.instanceCount>6000)gTrawy.instanceCount=gTrawy.instanceCount*.7|0}}}
  if(cel){cel.t=Math.min(1,cel.t+dt/2.2);stan=mieszaj(cel.od,cel.do,gl(0,1,cel.t));ustawPore(stan);if(t-envOd>350||cel.t===1){envOd=t;otoczenie()}if(cel.t===1)cel=null}
  idz(dt);niebo.position.copy(kam.position);
  // cienie idą za graczem, skokami o cały piksel mapy, żeby nie migotały
  const z=30,kr0=z*2/sm*4,prz=zGory?0:16,fx=Math.round((ja.x+Math.sin(ja.k)*prz)/kr0)*kr0,fz=Math.round((ja.z+Math.cos(ja.k)*prz)/kr0)*kr0,c=slonce.shadow.camera;slonce.target.position.set(fx,0,fz);slonce.position.set(fx,0,fz).addScaledVector(slonceU.value,120);if(c.right!==z){c.left=c.bottom=-z;c.right=c.top=z;c.near=10;c.far=230;c.updateProjectionMatrix()}
  lodz.position.y=-12+Math.sin(czas.value*.8)*.15;lodz.rotation.z=Math.sin(czas.value*.6)*.05;
  for(const q of cele)if(q.zn.visible){const o=q.q.distanceTo(kam.position)-(plasko?169:0);q.zn.scale.setScalar(kl(o*.030,.10,60)*(1+Math.sin(t/420)*.08));q.zn.material.opacity=q.duzy?.8:(zGory?gl(46,34,o):gl(26,16,o))*.9}
  const p=kam.position.clone().addScaledVector(slonceU.value,1000).project(kam),przod=slonceU.value.dot(kam.getWorldDirection(new THREE.Vector3()));koniec.uniforms.uSl.value.set(p.x*.5+.5,p.y*.5+.5,gl(.15,.6,przod));skladacz.render(dt);
}
rend.compile(scena,kam);requestAnimationFrame(t=>{ost=start=t;klatka(t);$('start').style.opacity=0;setTimeout(()=>$('start').remove(),850)});
window.PROBKA={postac,zmienPostac,styl,postacie,ja,kam,widok,kat,doKad:()=>idzDo,cele,znane,pora:n=>pora(n,true),dotknij,klatka,stan:()=>({rozd,troj:rend.info.render.triangles,trawa:gTrawy.instanceCount,slowa:cele.map(c=>c.es)})};
