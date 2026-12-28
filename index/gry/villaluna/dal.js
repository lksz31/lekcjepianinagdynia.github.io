/* Drzewa w oddali. Z daleka drzewo ma kilka, kilkanaście punktów wysokości, więc zamiast tysiąca liści wystarczy jego płaska odbitka:
   dwa trójkąty, które zawsze stoją przodem do patrzącej osoby. Odbitki powstają przy wczytywaniu z tych samych drzew, które rosną blisko,
   dlatego kształt i barwa się zgadzają, a światło dostają to samo co reszta świata (rano, wieczorem i w nocy).
   Trzy rzeczy: lasy na dalekich wzgórzach i u stóp gór (tam nikt nie dojdzie), rzędy oliwek na zboczach i zamiana prawdziwych drzew
   na odbitki, gdy ktoś jest od nich daleko. */
import {THREE,V,gl,mix,fbm,rend,scena,rng,dotyk,MORZE,SW,grupa,pien,korona,slonceK,slonceU} from './silnik.js';
import {DRZEWA,DAL,wzory} from './swiat.js';
const {sin,cos,PI,atan2,hypot,sqrt,min,max,abs}=Math;
const SX=20,SZ=70,R0=150,RZ=2600;
/* wysokość dalekiego terenu dokładnie na jego siatce, żeby żadne drzewo nie wisiało w powietrzu; [y, jak płasko] */
function dalY(x,z){const {p,N,M}=DAL,r=hypot(x-SX,z-SZ);if(r<R0+1||r>R0+RZ-20)return null;const a=((atan2(x-SX,z-SZ)/6.2832)%1+1)%1*N,i=min(N-1,a|0),j=min(M-1,sqrt((r-R0)/RZ)*M|0),W=N+1,q=[j*W+i,(j+1)*W+i,j*W+i+1,(j+1)*W+i+1];
  const P=k=>[p[k*3],p[k*3+1],p[k*3+2]];for(const t of [[q[0],q[1],q[2]],[q[1],q[3],q[2]]]){const [A,B,C]=t.map(P),d=(B[2]-C[2])*(A[0]-C[0])+(C[0]-B[0])*(A[2]-C[2]);if(abs(d)<1e-6)continue;const u=((B[2]-C[2])*(x-C[0])+(C[0]-B[0])*(z-C[2]))/d,v=((C[2]-A[2])*(x-C[0])+(A[0]-C[0])*(z-C[2]))/d,w=1-u-v;if(u<-.02||v<-.02||w<-.02)continue;
    if(min(A[1],B[1],C[1])<-55)return null;const n=V(B[0]-A[0],B[1]-A[1],B[2]-A[2]).cross(V(C[0]-A[0],C[1]-A[1],C[2]-A[2])).normalize();return[u*A[1]+v*B[1]+w*C[1],abs(n.y)]}return null}

/* ---------- odbitki: w dolnym rzędzie dwie kępy, w środkowym dawne drzewa, w górnym nowe gatunki (especies.js) ---------- */
const TW=1024,TH=768,T3=1/3,KAF=[/* u, v, szer., wys. w atlasie; ile metrów mieści kafel */
  [0,T3,.25,T3,8.4],[.25,T3,.25,T3,8.4],[.5,T3,.25,T3,8.4],[.75,T3,.25,T3,7.2],[0,0,.5,T3,13],[.5,0,.5,T3,13],
  /* 6 encina, 7 álamo, 8 pino piñonero, 9 algarrobo, 10 madroño */[0,2*T3,224/TW,T3,5.8],[224/TW,2*T3,160/TW,T3,9.8],[384/TW,2*T3,224/TW,T3,7.9],[608/TW,2*T3,256/TW,T3,5.6],[864/TW,2*T3,160/TW,T3,4]];
/* dwie tekstury: barwa liści (bez światła) i kierunek, w który zwrócony jest każdy liść; światło nakłada dopiero gra */
function atlas(){
  /* po 8 bitów na barwę: obie tekstury razem to ok. 8 MB */const nowy=colorSpace=>new THREE.WebGLRenderTarget(TW,TH,{colorSpace,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,anisotropy:4}),rt=[nowy(THREE.SRGBColorSpace),nowy(THREE.NoColorSpace)],wz=wzory(),r=rng(4411);
  /* sama bryła oliwki, bez przeszkody i bez słówka, które dokłada oliwka() z silnika */const ol=grupa(()=>{for(const k of pien(0,0,0,1.15,.27,.75,3,0xa79e90))korona('oliwka',k.x,k.y+.15,k.z,.85,.6,.85,34,.72);korona('oliwka',0,2.9,0,1.9,1,1.9,90,.75)});
  const sc=new THREE.Scene(),k=new THREE.OrthographicCamera(-1,1,1,-1,.1,200);sc.add(new THREE.AmbientLight(0xffffff,PI));
  const st=[rend.getRenderTarget(),rend.getClearColor(new THREE.Color()),rend.getClearAlpha(),rend.autoClear,rend.shadowMap.enabled],sk=slonceK.value.clone();slonceK.value.setRGB(0,0,0);rend.shadowMap.enabled=false;rend.autoClear=false;rend.setClearColor(0,0);
  const kier=new Map(),kierunki=m=>{let q=kier.get(m);if(!q){q=m.clone();q.onBeforeCompile=(s,w)=>{m.onBeforeCompile(s,w);s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor=vec4(normal*.5+.5,1.);')};q.customProgramCacheKey=()=>'kierunek'+m.customProgramCacheKey();kier.set(m,q)}return q};
  for(const t of rt){rend.setRenderTarget(t);rend.clear();t.scissorTest=true}
  KAF.forEach(([u,v,a,b,m],n)=>{const g=new THREE.Group(),dod=(q,x,z,s,k,y=0)=>{const c=q.clone();c.position.set(x,y,z);c.scale.setScalar(s);c.rotation.y=k;g.add(c)};
    if(n<3||n>5)dod(wz[n],0,0,1,1.3);else if(n===3)g.add(ol);else for(let i=0;i<13;i++){const x=(i/12-.5)*18+(r()-.5)*1.6,z=-3+(i*5%13)/13*6;dod(wz[n===4?(r()<.78?0:1):(r()<.72?1:r()<.6?2:0)],x,z,(.95+r()*.45)*(1-.42*abs(i/6-1)**2),r()*6);/* niższy rząd z przodu zasłania pnie: z daleka las jest zwartą, zaokrągloną masą */if(i<9)dod(wz[1],(i/8-.5)*13+(r()-.5),4+r(),.85+r()*.3,r()*6,-2.4-1.3*abs(i/4-1))}
    sc.add(g);g.traverse(c=>{if(c.isMesh)c.frustumCulled=false});const sz=m*(a*TW)/(b*TH);k.left=-sz/2;k.right=sz/2;k.bottom=0;k.top=m;k.position.set(0,0,60);k.updateProjectionMatrix();k.updateMatrixWorld();const vp=[u*TW,v*TH,a*TW,b*TH];
    rt.forEach((t,i)=>{t.viewport.set(...vp);t.scissor.set(...vp);rend.setRenderTarget(t);const m0=[];if(i)g.traverse(c=>{if(c.isMesh){m0.push([c,c.material]);c.material=kierunki(c.material)}});rend.render(sc,k);for(const [c,m] of m0)c.material=m});sc.remove(g)});
  for(const t of rt){t.scissorTest=false;t.viewport.set(0,0,TW,TH);t.scissor.set(0,0,TW,TH)}for(const q of kier.values())q.dispose();rend.setRenderTarget(st[0]);rend.setClearColor(st[1],st[2]);rend.autoClear=st[3];rend.shadowMap.enabled=st[4];slonceK.value.copy(sk);return rt}

/* ---------- materiał: odbitka obraca się tylko wokół pnia ---------- */
function material(t){/* pod słońce liście prześwitują tak samo jak w prawdziwych drzewach */const m=new THREE.MeshStandardMaterial({map:t[0].texture,alphaTest:.5,roughness:.95,side:THREE.DoubleSide});
  m.onBeforeCompile=s=>{s.uniforms.uKi={value:t[1].texture};s.uniforms.uSl=slonceU;s.uniforms.uSk=slonceK;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aM,aT;attribute vec3 aK;varying vec3 vBar,vSw,vPr,vDk;')
      .replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=aT.xy+vec2(aM.w<0.?1.-uv.x:uv.x,uv.y)*aT.zw;vBar=aK;')
      .replace('#include <beginnormal_vertex>','vec3 dK=cameraPosition-aM.xyz;dK.y=0.;dK=normalize(dK);vec3 pR=vec3(dK.z,0.,-dK.x);vec3 objectNormal=dK;vPr=pR*(aM.w<0.?-1.:1.);vDk=dK;')
      .replace('#include <begin_vertex>',`float wK=abs(aM.w);vec3 transformed=aM.xyz+pR*position.x*wK*(aT.z/aT.w*${(TW/TH).toFixed(5)})+vec3(0.,position.y*wK,0.);vSw=transformed;`);
    /* w pomniejszeniu przezroczyste brzegi zjadałyby drzewo, więc im mniejsza odbitka, tym łatwiej punkt zostaje */
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vBar,vSw,vPr,vDk;uniform vec3 uSl,uSk;uniform sampler2D uKi;').replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;','float faceDirection=1.;').replace('#include <normal_fragment_begin>','float faceDirection=1.;vec4 kI=texture2D(uKi,vMapUv);vec3 kN=kI.rgb/max(kI.a,.04)*2.-1.;vec3 normal=normalize((viewMatrix*vec4(vPr*kN.x+vec3(0.,kN.y,0.)+vDk*kN.z,0.)).xyz);vec3 nonPerturbedNormal=normal;')
      .replace('#include <map_fragment>',`vec4 oD=texture2D(map,vMapUv);vec2 dX=dFdx(vMapUv)*vec2(${TW}.,${TH}.),dY=dFdy(vMapUv)*vec2(${TW}.,${TH}.);float poz=max(0.,.5*log2(max(dot(dX,dX),dot(dY,dY))));oD.rgb/=max(oD.a,.04);oD.a*=1.+poz*.30;diffuseColor.rgb*=oD.rgb*vBar;diffuseColor.a*=oD.a;`)
      .replace('#include <opaque_fragment>','float prz=pow(max(dot(normalize(vSw-cameraPosition),uSl),0.),5.);outgoingLight+=diffuseColor.rgb*uSk*(prz*.30+.03);\n#include <opaque_fragment>')
      /* powietrze: im dalej, tym drzewo bledsze, jak góry za nim */.replace('#include <fog_fragment>','#include <fog_fragment>\ngl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,.30*smoothstep(260.,1500.,vFogDepth));')};
  return m}
/* odbitka stoi na siatce: x −½…½, y 0…1; wK to wysokość kafla w metrach, a jego szerokość wynika z atlasu */
function lasek(l,m){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));g.setIndex([0,1,2,2,1,3]);
  const M=new Float32Array(l.length*4),T=new Float32Array(l.length*4),K=new Float32Array(l.length*3);l.forEach(([x,y,z,n,s,b,od,zl],i)=>{const k=KAF[n];M.set([x,y,z,k[4]*s*(od?-1:1)],i*4);T.set([k[0]+.002,k[1]+.002,k[2]-.004,k[3]-.004],i*4);K.set([b*(1+zl*.35),b*(1+zl*.10),b*(1-zl*.25)],i*3)});
  g.setAttribute('aM',new THREE.InstancedBufferAttribute(M,4));g.setAttribute('aT',new THREE.InstancedBufferAttribute(T,4));g.setAttribute('aK',new THREE.InstancedBufferAttribute(K,3));g.instanceCount=l.length;const o=new THREE.Mesh(g,m);o.frustumCulled=false;scena.add(o);return o}

export function stworzDal({kam}){
  const m=material(atlas()),r=rng(9127),l=[],X=x=>x/RZ+9,wWsi=(x,z,o=3)=>x>SW.x+o&&x<SW.x+SW.w-o&&z>SW.z+o&&z<SW.z+SW.d-o,ile=dotyk?.55:1;
  /* gdzie las, a gdzie łąka; wyżej w górach drzewa rzedną i znikają */
  const gesto=(x,z,y,pl)=>{const f=fbm(X(x),X(z),17,3,175),g=fbm(X(x),X(z),70,2,176);return gl(.40,.50,f+.10*(g-.5)+.10*gl(150,20,y))*gl(.66,.80,pl)*gl(185+110*(g-.5),95+60*(g-.5),y)*gl(MORZE+5,MORZE+11,y)};
  /* ziemia pod dalekim lasem jest ciemnozielona, a łąki na niższych zboczach zielonkawe, więc drzewa wyrastają z lasu, a nie z gołej skały */
  {const {q:Q,p}=DAL,c=Q.attributes.color,n=Q.attributes.normal;for(let i=0;i<c.count;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2],d=hypot(x-SX,z-SZ);if(y<-50)continue;const las=gesto(x,z,y,abs(n.getY(i)))*gl(170,420,d)*.86,la=.55*gl(170,60,y)*gl(.6,.85,abs(n.getY(i)))*gl(170,420,d),a=[c.getX(i),c.getY(i),c.getZ(i)],b=[mix(a[0],.36,la),mix(a[1],.43,la),mix(a[2],.17,la)];c.setXYZ(i,mix(b[0],.115,las),mix(b[1],.185,las),mix(b[2],.075,las))}c.needsUpdate=true}
  /* rzędy oliwek na łagodnych zboczach */
  const GAJE=[];for(let i=0;i<900&&GAJE.length<7;i++){const a=r()*6.283,d=215+r()*250,x=SX+sin(a)*d,z=SZ+cos(a)*d,q=dalY(x,z);if(!q||wWsi(x,z,-45)||q[0]<MORZE+16||q[1]<.93||GAJE.some(g=>hypot(g[0]-x,g[1]-z)<130))continue;GAJE.push([x,z,r()*3.14,30+r()*18,20+r()*12])}
  const wGaju=(x,z,o=0)=>GAJE.some(([a,b,k,p,q])=>{const X=(x-a)*cos(k)-(z-b)*sin(k),Z=(x-a)*sin(k)+(z-b)*cos(k);return abs(X)<p+o&&abs(Z)<q+o});
  for(const [a,b,k,p,q] of GAJE)for(let i=-p;i<=p;i+=10.5)for(let j=-q;j<=q;j+=9){const u=i+(r()-.5)*.9,v=j+(r()-.5)*.9,x=a+u*cos(k)+v*sin(k),z=b-u*sin(k)+v*cos(k),y=dalY(x,z);if(!y||wWsi(x,z)||r()<.06)continue;l.push([x,y[0]-.15,z,3,.80+r()*.35,.85+r()*.25,r()<.5,(r()-.5)*.4])}
  const siatka=(kr,a,b,f)=>{for(let x=SX-b;x<SX+b;x+=kr)for(let z=SZ-b;z<SZ+b;z+=kr){const px=x+(r()-.5)*kr*.95,pz=z+(r()-.5)*kr*.95,los=r(),d=hypot(px-SX,pz-SZ);if(d<a||d>b||wWsi(px,pz)||pz<-150)continue;const q=dalY(px,pz);if(q)f(px,pz,q[0],q[1],los,d)}};
  siatka(8.5/sqrt(ile),R0+2,470,(x,z,y,pl,los)=>{if(wGaju(x,z,5))return;const g=gesto(x,z,y,pl);if(los>g*.80+(y>MORZE+8&&pl>.8?.022:0))return;const sos=fbm(X(x),X(z),40,2,177)>.5;l.push([x,y-.25,z,r()<.8?(sos?0:1):r()<.6?1:2,.85+r()*.65,.78+r()*.34,r()<.5,(r()-.5)*.7])});
  siatka(21/sqrt(ile),470,1350,(x,z,y,pl,los,d)=>{const g=gesto(x,z,y,pl);if(g<.3||los>g*.92)return;l.push([x,y-1.6,z,fbm(X(x),X(z),40,2,177)>.5?4:5,.85+r()*.55,.72+r()*.32,r()<.5,(r()-.5)*.6])});
  siatka(50/sqrt(ile),1350,2500,(x,z,y,pl,los)=>{const g=gesto(x,z,y,pl);if(g<.35||los>g*.9)return;l.push([x,y-3,z,r()<.6?4:5,1.6+r()*1.1,.70+r()*.28,r()<.5,(r()-.5)*.4])});
  const dalekie=lasek(l,m);DAL.p=null;
  /* ---------- prawdziwe drzewa: z daleka stoją zamiast nich odbitki ---------- */
  const PROG=dotyk?62:92,zam=lasek(DRZEWA.map(d=>[d.x,d.g.position.y,d.z,d.rodz,d.s,1,false,0]),m),aM=zam.geometry.attributes.aM,H=DRZEWA.map(d=>KAF[d.rodz][4]*d.s),bl=new Uint8Array(DRZEWA.length).fill(2);let co=0;
  const api={ile:()=>[l.length,DRZEWA.length,bl.reduce((a,b)=>a+(b?0:1),0)],odb:i=>aM.array[i*4+3],on:true,wlacz(t){api.on=t;dalekie.visible=t;zam.visible=t;if(!t)DRZEWA.forEach((d,i)=>{bl[i]=2;d.g.children.forEach(c=>c.visible=true)});co=0},
    tyk(dt){if(!api.on||(co-=dt)>0)return;co=.25;/* przez lornetkę drzewo jest bliżej */const k=kam.position,zb=Math.tan(kam.fov*PI/360)/.6009;let zm=0;DRZEWA.forEach((d,i)=>{const o=hypot(d.x-k.x,d.z-k.z)*zb,
      /* ścięte drzewo leży albo właśnie pada: odbitka umie tylko stać */lezy=abs(d.g.quaternion.x)+abs(d.g.quaternion.z)>.03,b=lezy||o<PROG+(bl[i]===1?5:0)?1:0;if(b!==bl[i]){bl[i]=b;for(const c of d.g.children)c.visible=!!b}const w=b||!d.g.visible?0:H[i];if(aM.array[i*4+3]!==w||aM.array[i*4+1]!==d.g.position.y){aM.array[i*4+3]=w;aM.array[i*4+1]=d.g.position.y;zm=1}});if(zm)aM.needsUpdate=true}};
  api.tyk(1);return api}
