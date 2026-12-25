/* Drzewo rodziny na ścianie u cioci Rosy: gałęzie namalowane wprost na tynku, a na nich portrety w ramkach.
   Portrety to prawdziwe postacie z gry, raz ustawione do obrazu i przemalowane plamkami; tabliczki z imionami są puste. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {postac3d} from './postacie3d.js';
import {czystyWyg} from './wyglad.js';
import {PORTRETY,SLAD,DRZEWO,MOJE,RAMKA,ZAGADKI} from './krewni.js';
const szP=p=>p.id==='padres'?SP:SR;
const {THREE,V,rng,macierz,tu,w,daj,grupa,klocek,walec,toczony,scena,cele}=X,PI=Math.PI,{sin,cos,hypot,max,min}=Math;
const SCI=[3.770,4.355],SR=.27,SW=.335,SP=.46,YP=()=>W.CIOCIA.y+.22;/* komin i ściana za nim; szerokość i wysokość ramki, szerokość ramki rodziców */
const DOM=f=>w(macierz(W.CIOCIA.x,YP(),W.CIOCIA.z,W.CIOCIA.ry),f),NA=(sc,f)=>DOM(()=>w(macierz(SCI[sc],0,0,-PI/2),f));
const S=(es,pl,x,y,r,o={})=>{X.slowo(es,pl,x,y,.03,r,y+r);Object.assign(cele.at(-1),{wn:'rosa',...o})};
/* atlas: 4 × 4 pola po 256 × 320; rodzice zajmują dwa, cztery ostatnie są dla gości */
const PX=256,PY=320,POLE=i=>i===0?[0,0,2]:i<9?[(i+1)%4,(i+1)/4|0,1]:[i-9,3,1],AW=PX*4,AH=PY*4;
const ramka=(sz,wy,k=0x7a5638)=>{const b=.034,o=(a,h,x,y)=>daj('drewno',klocek(a,h,.032,.9),x,y,.016,0,0,0,k);o(sz,b,0,wy/2-b/2);o(sz,b,0,-wy/2+b/2);o(b,wy-2*b,-sz/2+b/2,0);o(b,wy-2*b,sz/2-b/2,0);daj('kolor',klocek(sz*.44,.034,.008),0,-wy/2-.030,.006,0,0,0,0xe9dcc0);for(const q of [-1,1])daj('metal',walec(.004,.004,.004,6).rotateX(PI/2),q*sz*.19,-wy/2-.030,.011,0,0,0,0xc8a050)};
const kartkaG=(sz,wy,i)=>{const g=new THREE.PlaneGeometry(sz-.06,wy-.06),[a,b,n]=POLE(i),u=g.attributes.uv,wsk=n*PX/PY,cel=(sz-.06)/(wy-.06),s=min(1,cel/wsk);for(let j=0;j<4;j++)u.setXY(j,(a+n*(.5+(u.getX(j)-.5)*s))/4,(b+u.getY(j))/4);return g};
/* pociągnięcie pędzla: wstęga coraz węższa ku końcowi */
function wstega(p,r0,r1,z,k,n=44){const c=new THREE.CatmullRomCurve3(p.map(([x,y])=>V(x,y,0))),q=[],m=[],u=[],ix=[];for(let i=0;i<=n;i++){const t=i/n,o=c.getPoint(t),d=c.getTangent(t),r=(r0+(r1-r0)*t)*(1+.07*sin(i*.9+p[0][0]*9)+.04*sin(i*2.1));for(const s of [1,-1]){q.push(o.x-d.y*r*s,o.y+d.x*r*s,z);m.push(0,0,1);u.push(t,s)}if(i<n){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(m,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);daj('kolor',g,0,0,0,0,0,0,k);return c}
let plotna=null,moje=[];const mapaU={value:null};
export function rodowod(){const r=rng(77),BR=0x6a4a30,BJ=0x8a6844,L=[0x5a7a3a,0x7a9a48,0x8fae5a,0x4a6a3c,0xa8b860];
  const G=(p,a,b,k=BR)=>{const c=wstega(p,a,b,.004,k);wstega(p.map(([x,y])=>[x+.006,y+.009]),a*.34,b*.4,.0055,BJ);return c};
  const RM=[0,1].map(sc=>[...PORTRETY.filter(p=>(p.sc||0)===sc).map(p=>[p.u,p.y,szP(p)/2]),...(sc?MOJE.map(([a,b])=>[a,b,SR/2]):[[SLAD.u,SLAD.y,SR/2]])]);
  /* liście: gęściej ku końcom, nigdy pod ramką ani za rogiem */
  const lis=(gal,sc,X0,X1,ge,Y1=3.5)=>gal.forEach(c=>{const il=Math.round(c.getLength()*ge);for(let i=0;i<il;i++){const t=.12+.90*Math.pow(r(),.8),p=c.getPoint(min(1,t)),a=r()*6.283,d=.02+r()*.11,x=p.x+cos(a)*d,y=p.y+sin(a)*d*.9;if(y<1.62||y>Y1||x<X0||x>X1||(RM[sc]||[]).some(q=>Math.abs(x-q[0])<q[2]+.02&&y-q[1]<SW/2+.02&&y-q[1]>-SW/2-.06))continue;const s=.6+r()*.7;daj('kolor',new THREE.CircleGeometry(.028*s,7).scale(1,.40,1),x,y,.0065+r()*.004,0,0,a+(r()-.5)*1.2,L[r()*5|0]);if(r()<.09)daj('kolor',new THREE.CircleGeometry(.010,8),x+.02,y-.02,.0112,0,0,0,r()<.5?0x4a3a50:0x6a7a34)}});
  // na kominie: pień, korona, a między rzędami ramek dwie długie gałęzie, które wychodzą za róg
  NA(0,()=>{G([[-1.57,1.50],[-1.57,1.80],[-1.60,2.06],[-1.69,2.30],[-1.69,2.62],[-1.66,2.95],[-1.73,3.30]],.075,.014);
    const l=[G([[-1.61,2.04],[-1.80,2.115],[-2.08,2.10],[-2.355,2.125]],.034,.022),G([[-1.60,2.02],[-1.42,2.105],[-1.22,2.10],[-1.045,2.09]],.034,.022)],k=[G([[-1.69,2.60],[-1.90,2.76],[-2.08,2.80],[-2.26,2.92]],.026,.006),G([[-1.69,2.66],[-1.50,2.80],[-1.32,2.82],[-1.14,2.94]],.026,.006),G([[-1.67,2.86],[-1.86,3.02],[-2.10,3.10]],.018,.005),G([[-1.67,2.90],[-1.48,3.06],[-1.26,3.14]],.018,.005),G([[-1.70,3.10],[-1.86,3.26],[-1.96,3.36]],.012,.004),G([[-1.71,3.12],[-1.56,3.28],[-1.46,3.38]],.012,.004)];
    lis(l,0,-2.33,-1.07,60);lis(k,0,-2.33,-1.07,170)});
  DOM(()=>{w(macierz(0,0,-2.355,PI),()=>lis([G([[-3.775,2.125],[-4.06,2.17],[-4.36,2.17]],.022,.020)],2,-4.33,-3.80,50));w(macierz(0,0,-1.045,0),()=>lis([G([[3.775,2.09],[4.06,2.14],[4.36,2.13]],.022,.020)],2,3.80,4.33,50))});
  NA(1,()=>{const l=[G([[-2.355,2.17],[-2.55,2.23],[-2.84,2.225],[-3.08,2.21],[-3.28,2.27]],.020,.006),G([[-2.80,2.22],[-2.83,2.40],[-2.81,2.60],[-2.86,2.80]],.013,.005),G([[-2.62,2.23],[-2.64,2.10],[-2.66,2.0]],.010,.006),G([[-2.98,2.22],[-3.02,2.10],[-3.02,2.0]],.010,.006)],m=[G([[-1.045,2.13],[-.86,2.21],[-.52,2.22],[-.18,2.205],[.10,2.27]],.020,.006),G([[-.50,2.22],[-.52,2.40],[-.49,2.60],[-.52,2.82]],.013,.005),G([[-.66,2.21],[-.69,2.10],[-.70,2.0]],.010,.006),G([[-.32,2.21],[-.34,2.10],[-.34,2.0]],.010,.006)];
    lis(l,1,-3.32,-2.38,70,2.86);lis(m,1,-1.02,.16,70,2.86)});
    // ramki, a pod każdą tabliczka bez imienia
  const g=[];PORTRETY.forEach((p,i)=>NA(p.sc||0,()=>{const sz=szP(p),wy=SW;w(macierz(p.u,p.y,.008,0,0,(r()-.5)*.05),()=>{ramka(sz,wy,[0x7a5638,0x8a6a40,0x5e452e][i%3]);const m=kartkaG(sz,wy,i);m.applyMatrix4(tu().clone().multiply(new THREE.Matrix4().makeTranslation(0,0,.014)));g.push(m)});S(p.es,p.pl,p.u,p.y,sz*.42)}));
    // jaśniejszy ślad i gwóźdź po portrecie, którego nie ma
    NA(0,()=>{daj('kolor',klocek(SR,SW,.002),SLAD.u,SLAD.y,.0125,0,0,0,0xfffaf0);for(const q of [-1,1]){for(const [d,k] of [[.004,0xb9a68c],[.013,0xcdbda6],[.024,0xe0d4c2]]){daj('kolor',klocek(.011,SW+d*2,.0022),SLAD.u+q*(SR/2+d),SLAD.y,.0126-d*.04,0,0,0,k);daj('kolor',klocek(SR+d*2,.011,.0022),SLAD.u,SLAD.y+q*(SW/2+d),.0126-d*.04,0,0,0,k)}}daj('zelazo',walec(.004,.004,.035,6).rotateX(PI/2),SLAD.u,SLAD.y+SW/2-.03,.03);daj('zelazo',walec(.010,.010,.004,8).rotateX(PI/2),SLAD.u,SLAD.y+SW/2-.03,.048);S('la marca','ślad',SLAD.u,SLAD.y-.04,.12);S('el clavo','gwóźdź',SLAD.u,SLAD.y+SW/2-.03,.04);
    S('el árbol genealógico','drzewo genealogiczne',-1.69,2.74,.16);S('la hoja','liść',-2.12,2.86,.11);S('la placa','tabliczka',PORTRETY[0].u,PORTRETY[0].y-SW/2-.03,.05)});NA(1,()=>S('la rama','gałąź',-.88,2.20,.07));
    const poz=[],nor=[],uv=[],ix=[];for(const m of g){const n=poz.length/3;poz.push(...m.attributes.position.array);nor.push(...m.attributes.normal.array);uv.push(...m.attributes.uv.array);ix.push(...[...m.index.array].map(i=>i+n))}const G2=new THREE.BufferGeometry();G2.setAttribute('position',new THREE.Float32BufferAttribute(poz,3));G2.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));G2.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G2.setIndex(ix);
    plotna=new THREE.Mesh(G2,new THREE.MeshStandardMaterial({color:0xefe4cc,roughness:.85}));plotna.receiveShadow=true;scena.add(plotna);
  // ramki dla gości wiszą osobno: tyle, ile osób gra
  moje=MOJE.map(([u,y],i)=>{let pl;const gr=grupa(()=>NA(1,()=>w(macierz(u,y,.008,0,0,[-.02,.025,.02,-.03][i]),()=>{ramka(SR,SW,0xa8854a);pl=kartkaG(SR,SW,9+i);pl.applyMatrix4(tu().clone().multiply(new THREE.Matrix4().makeTranslation(0,0,.014)))})));const m=new THREE.Mesh(pl,plotna.material);m.receiveShadow=true;gr.add(m);gr.visible=i===0;scena.add(gr);NA(1,()=>S('el marco','ramka',u,y,.12,{gdy:()=>gr.visible}));return gr})}

/* ---------- malowanie portretów ---------- */
const std=(k,o={})=>new THREE.MeshStandardMaterial({color:k,roughness:.8,...o});
const DODATKI={
 beret(g,m){m(new THREE.SphereGeometry(.17,20,10).scale(1.05,.42,1.05),0x3a4450,.02,1.005,.03,.10,0,-.14);m(new THREE.SphereGeometry(.016,8,6),0x3a4450,.045,1.085,.03);for(const s of [-1,1])m(new THREE.SphereGeometry(.036,12,8).scale(1.6,.55,.6),0xe8e2d4,s*.046,.700,.345,0,0,s*-.35)},
 kok(g,m){m(new THREE.SphereGeometry(.080,16,12),0xe6dccb,0,1.075,.0);m(new THREE.TorusGeometry(.062,.012,8,20).rotateX(PI/2),0xb5483a,0,1.020,.0);m(new THREE.TorusGeometry(.19,.030,8,28).rotateX(PI/2).scale(1,1,.9),0x7a5a7a,0,.495,.03)},
 kwiat(g,m){for(let i=0;i<6;i++)m(new THREE.SphereGeometry(.026,10,8).scale(1,.8,.6),0xd23a4a,.19+cos(i*1.05)*.030,.935+sin(i*1.05)*.030,.215);m(new THREE.SphereGeometry(.016,8,6),0xf0c040,.19,.935,.235)},
 korale(g,m){for(let i=0;i<13;i++){const a=(i/12-.5)*2.7;m(new THREE.SphereGeometry(.022,10,8),0xc8382a,sin(a)*.19,.50-cos(a)*.045,cos(a)*.20+.045)}for(const s of [-1,1])m(new THREE.TorusGeometry(.030,.006,6,16),0xe0b040,s*.275,.675,.03,0,.6)},
 marynarz(g,m){m(new THREE.CylinderGeometry(.145,.135,.055,24),0x24467a,0,.985,.05,.12,0,.10);m(new THREE.SphereGeometry(.19,22,10).scale(1,.34,1),0xf6f3ea,-.005,1.035,.04,.12,0,.10);m(new THREE.TorusGeometry(.19,.034,8,28).rotateX(PI/2).scale(1,1,.92),0x24467a,0,.495,.03)},
 walizka(g,m){m(new THREE.BoxGeometry(.27,.20,.09),0x6a3520,.17,.19,-.30,0,.1);for(const q of [-.07,.07])m(new THREE.BoxGeometry(.018,.205,.094),0xd8b070,.17+q,.19,-.30,0,.1);m(new THREE.TorusGeometry(.030,.008,6,14,PI),0x4a2a1a,.17,.29,-.30);m(new THREE.CylinderGeometry(.20,.21,.02,26),0x4a3c32,0,1.0,0);m(new THREE.CylinderGeometry(.125,.14,.10,24),0x4a3c32,0,1.055,0);m(new THREE.CylinderGeometry(.141,.142,.024,24),0xa8452e,0,1.018,0)}};
/* kadr: środek w górę i pół wysokości; całą postać widać tylko u wujka */
const KADR={tomas:[.60,.60],benito:[.82,.44],nico:[.78,.40],padres:[.77,.41]};
const PRZEMALUJ=`varying vec2 vUv;uniform sampler2D uO;uniform vec3 uTlo;uniform float uSt,uT,uWsk,uSk;
 float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 vec4 plama(vec2 u,float n,float k0){vec2 q=u*vec2(uWsk,1.)*n,c=floor(q);float D=9.;vec2 b=vec2(0.);float los=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 e=c+vec2(i,j),o=e+.5+(vec2(h1(e+k0),h1(e+k0+7.3))-.5)*.9,d=q-o;float a=h1(e+k0+3.1)*1.2-.6+k0,l=length(vec2(cos(a)*d.x+sin(a)*d.y,(-sin(a)*d.x+cos(a)*d.y)*2.1))-h1(e+k0+1.7)*.25;if(l<D){D=l;b=o;los=h1(e+k0+5.);}}return vec4(b/n/vec2(uWsk,1.),los,D);}
 vec3 z(vec2 u){vec4 a=texture2D(uO,clamp(u,.002,.998)*vec2(uSk,1.));float s=length((u-vec2(.5,.56))*vec2(uWsk,1.));vec3 t=uTlo*mix(1.18,.62,smoothstep(.05,.62,s));return t*(1.-a.a)+a.rgb;}
 void main(){vec4 A=plama(vUv,26.,.0),B=plama(vUv,54.,11.);vec3 ost=z(vUv),c=mix(z(A.xy),z(B.xy),.62);c*=.92+.16*A.z;c=mix(c,ost,.40);float l=dot(c,vec3(.3,.59,.11));c=mix(c,l*vec3(1.16,.93,.66)+vec3(.012,.006,0.),uSt*.66);
 vec2 e=min(vUv,1.-vUv)*vec2(uWsk,1.);float br=smoothstep(.0,.035,min(e.x,e.y)+(A.z-.5)*.03);vec3 pl=vec3(.80,.72,.55)*(.94+.08*h1(floor(vUv*vec2(200.*uWsk,200.))));float juz=smoothstep(A.z*.8+(1.-vUv.y)*.35,A.z*.8+(1.-vUv.y)*.35+.05,uT*1.25);gl_FragColor=vec4(mix(pl,c,br*juz),1.);}`;

export function stworzDrzewo({przestan,ja,P,S:stan,nr,npc,wn,obecni,DZ,poznaj,doSiebie,zapisz,mow,rzuca,lubGo,wCioci,oglos,slonceU,slonceK}){
  let atlas=null,T1=null,sc=null,km=null,kw=null,mk=null,kol=[],gotowe=false,robi=false,anim=null,zegar=0;const mam={};
  const szukaj=(u,sc)=>wCioci(SCI[sc]-.04,u),blisko=()=>Math.hypot(W.CIOCIA.x-ja.x,W.CIOCIA.z-ja.z);
  function warsztat(){if(sc)return;atlas=new THREE.WebGLRenderTarget(AW,AH,{depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,colorSpace:THREE.SRGBColorSpace,anisotropy:4});T1=new THREE.WebGLRenderTarget(PX*4,PY*2,{colorSpace:THREE.SRGBColorSpace});
    sc=new THREE.Scene();const h=new THREE.HemisphereLight(0xfff4e2,0xa08c84,3.4),d=new THREE.DirectionalLight(0xfff0d6,4.2);d.position.set(-1.1,1.1,2.2);sc.add(h,d);km=new THREE.PerspectiveCamera(20,1,.1,20);
    mk=new THREE.ShaderMaterial({uniforms:{uO:{value:T1.texture},uTlo:{value:new THREE.Color()},uSt:{value:0},uT:{value:1},uWsk:{value:.8},uSk:{value:.5}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:PRZEMALUJ,depthTest:false,depthWrite:false});kw=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mk);kw.frustumCulled=false}
  /* jedna postać do portretu; to samo ciało co we wsi, więc bryły nie trzeba rzeźbić od nowa */
  function ustawPostac(naz,wyg,x,p){const b=postac3d(naz,1,{slonceU,slonceK,real:true},wyg||null),g=new THREE.Group();g.add(b.m);g.position.x=x;b.m.rotation.y=p?.tyl?PI-.35:-.16;if(p?.wlos)b.m.traverse(o=>{if(o.isMesh&&o.geometry.attributes.aFut)o.material.color.set(p.wlos)});if(p?.tyl)b.ruch.set(0,0,0,-.1);return{b,g}}
  const dodaj=(g,naz,tyl)=>{const h=new THREE.Group();h.rotation.y=tyl?PI-.35:-.16;DODATKI[naz]?.(h,(geo,k,x,y,z,rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(geo,std(k));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);h.add(m)});g.add(h);h.userData.dod=1};
  function zlecPortret(i){const p=PORTRETY[i],g=new THREE.Group(),l=[];p.k.forEach((n,j)=>{const q=ustawPostac(n,null,p.k.length>1?(j-.5)*.52:0,p);if(p.k.length>1)q.b.m.rotation.y=j?-.34:.20;if(p.d?.[j]){dodaj(q.g,p.d[j],p.tyl);q.g.children.at(-1).rotation.y=q.b.m.rotation.y}g.add(q.g);l.push(q.b)});return{i,g,l,p,K:KADR[p.id]||[.76,.38]}}
  function zdejmij(z){sc.remove(z.g);for(const b of z.l)b.zwolnij(false);z.g.traverse(o=>{if(o.isMesh&&o.parent.userData.dod){o.geometry.dispose();o.material.dispose()}})}
  /* postać → T1 (dwa razy większe) → pole atlasu, przemalowane plamkami */
  function odmaluj(z,t=1,znow=0){const R=X.rend,c0=R.getRenderTarget(),a0=R.autoClear,s0=R.shadowMap.autoUpdate,k0=R.getClearColor(new THREE.Color()),kA=R.getClearAlpha(),[a,b,n]=POLE(z.i),wsk=n*PX/PY;R.shadowMap.autoUpdate=false;
    if(!znow){km.aspect=wsk;const [y,h]=z.K,d=h/Math.tan(10*PI/180);km.position.set(0,y+.03,d);km.lookAt(0,y,0);km.updateProjectionMatrix();for(const o of sc.children)if(o.isGroup)o.visible=o===z.g;T1.viewport.set(0,0,PX*2*n,PY*2);T1.scissor.copy(T1.viewport);T1.scissorTest=true;R.setRenderTarget(T1);R.setClearColor(0x000000,0);R.autoClear=true;R.clear();R.render(sc,km)}
    const u=mk.uniforms;u.uTlo.value.set(z.p?.tlo??0x8fb0a8);u.uSt.value=z.p?.stare?1:0;u.uT.value=t;u.uWsk.value=wsk;u.uSk.value=n/2;R.autoClear=false;
    atlas.viewport.set(a*PX,b*PY,n*PX,PY);atlas.scissor.copy(atlas.viewport);atlas.scissorTest=true;R.setRenderTarget(atlas);R.render(kw,km);
    R.setRenderTarget(c0);R.autoClear=a0;R.shadowMap.autoUpdate=s0;R.setClearColor(k0,kA)}
  async function start(){if(robi)return;robi=true;warsztat();const l=PORTRETY.map((_,i)=>zlecPortret(i));for(const z of l)sc.add(z.g);try{await X.rend.compileAsync(sc,km)}catch{}kol=l}
  const klucz=i=>{const o=stan().osoby[i];return i===nr()?(P.marco?P.zw+JSON.stringify(P.wyg||{}):''):o?.mr?o.zw+JSON.stringify(o.w||{}):''};
  function gosc_(i,pokaz){const o=i===nr()?{zw:P.zw,w:P.wyg}:stan().osoby[i],q=ustawPostac(o.zw,czystyWyg(o.w||{}),0,null),z={i:9+i,g:q.g,l:[q.b],p:{tlo:[0x9ab8b0,0xc8a878,0xa8a0c0,0xb0b878][i]},K:[.72,.42]};sc.add(z.g);const n=async()=>{try{await X.rend.compileAsync(sc,km)}catch{}if(pokaz){odmaluj(z,0);anim={z,t:0}}else{odmaluj(z);zdejmij(z)}};n()}
  const rosa=()=>{const q=npc.rosa;return q&&q.jest&&q.iz?.s!=="spi"&&!q.lezy&&Math.hypot(q.x-ja.x,q.z-ja.z)<9&&Math.abs(q.y-ja.y)<1.4};
  const powie=(zd,f)=>rosa()?mow('rosa',...zd,f):doSiebie(['No sé quién es. Rosa lo sabrá.','Nie wiem, kto to. Rosa będzie wiedzieć.']);
  function ile(){return Object.keys(P.rodz||{}).length}
  function pytaj(p){poznaj(p.es,p.pl,null,true);if(rosa()){(P.rodz??={})[p.id]=1;zapisz()}powie(p.zd)}
  function powies(){if(!rosa())return doSiebie(['Un marco vacío. ¿Para quién será?','Pusta ramka. Dla kogo?']);if(P.marco){const w=obecni().length>1;return mow('rosa',...(w?RAMKA.kogos:RAMKA.pelna))}
    mow('rosa',...RAMKA.pusta,[{es:'¿Para mí?',pl:'Dla mnie?',f:()=>{P.marco=1;zapisz();oglos();DZ.ptaszek?.();mam[nr()]=klucz(nr());warsztat();gosc_(nr(),1);setTimeout(()=>rosa()&&rzuca('rosa',...RAMKA.pelna),4200);poznaj('el marco','ramka',null,true)}},{es:'Hoy no, gracias.',pl:'Dziś nie, dziękuję.',f:()=>{}}])}
  const tas=l=>{l=[...l];for(let i=l.length;i>1;){const j=Math.random()*i--|0;[l[i],l[j]]=[l[j],l[i]]}return l};
  /* zagadka bez odpowiedzi do wyboru: trzeba samemu nazwać pokrewieństwo; każde inne słowo z rodziny to pomyłka, a nie „nie rozumiem” */
  const KREWNI=/\b(madre|padre|t[ií][ao]|prim[ao]|herman[ao]|abuel[ao]|hij[ao]|niet[ao]|sobrin[ao]|suegr[ao]|nuera|yerno|cuñad[ao]|mujer|esposa|marido|amig[ao]|vecin[ao])s?\b/i;
  function zagadka(n,wst){const q=ZAGADKI.l[n];if(!q)return koniec(wst);const zle=()=>{DZ.nie?.();zagadka(n,q.nie)},gole=q.o[q.ok][0].replace(/^su |\.$/gi,'');
    mow('rosa',...(wst||q.q),tas(q.o.map(([es,pl],i)=>({es,pl,tem:[es.replace(/^Su |\.$/g,'').replace(/^/,'la '),pl.replace(/^(Jej|Jego|Ich) |\.$/g,''),''],f:()=>{if(i===q.ok){DZ.slowo?.();poznaj(...q.w,null,true);lubGo('rosa',.2);mow('rosa',...q.tak,[{pl:'Dalej',f:()=>zagadka(n+1)}])}else zle()}}))),
      {quiz:1,podp:[['la familia','rodzina']],probuj:(t,k)=>{if(!k)return false;const s=t.map(x=>(x.match(new RegExp(KREWNI,'gi'))||[]).at(-1)).find(Boolean);if(!s)return false;const goly=z=>z.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');if(goly(s)===goly(gole))return false;przestan?.();zle();return true}})}
  function koniec(){const K=ZAGADKI.koniec;mow('rosa',...K.q,tas(K.o.map(([o,r,l])=>({es:o[0],pl:o[1],f:()=>{lubGo('rosa',l);P.rodzZ=stan().dz||1;poznaj(...K.w,null,true);zapisz();mow('rosa',...r,[{pl:'Dalej',f:()=>mow('rosa',...K.po)}])}}))))}
  return{
    oferty(daje,patrzy,of,izba){if(izba!=='rosa')return;const Y=YP(),na=(u,y,sc,a,b,f)=>{const [x,z]=szukaj(u,sc);const ile=patrzy(x,Y+y,z,3.4,.3,[b,b,a]);/* karteczka pod ramką, żeby nie zasłaniała twarzy */patrzy.p[1]-=b+.12;daje(ile,f)};
      PORTRETY.forEach(p=>na(p.u,p.y,p.sc||0,szP(p)/2,.19,()=>of(p.es,p.pl,'¿Quién es?',()=>pytaj(p))));na(SLAD.u,SLAD.y,0,.13,.17,()=>of('la marca','ślad','¿Qué había aquí?',()=>{poznaj('la marca','ślad',null,true);powie(SLAD.zd)}));
      na(DRZEWO.u,DRZEWO.y,0,.5,.30,()=>of('el árbol genealógico','drzewo genealogiczne','¿Quién lo pintó?',()=>{poznaj('el árbol genealógico','drzewo genealogiczne',null,true);powie(DRZEWO.zd[P.drzP?1:0]);if(rosa()){P.drzP=1;zapisz()}}));
      MOJE.forEach(([u,y],i)=>moje[i]?.visible&&na(u,y,1,.14,.18,()=>{const o=stan().osoby[i];return of(mam[i]?'el retrato':'el marco vacío',mam[i]?'portret':'pusta ramka',i===nr()?(P.marco?'Mírate':'¿Y este?'):o?.imie||'¿Quién es?',()=>i===nr()?powies():mam[i]&&rosa()?mow('rosa',...RAMKA.kogos):doSiebie(['Un marco vacío. ¿Para quién será?','Pusta ramka. Dla kogo?']))}))},
    opcje:id=>id==='rosa'&&ile()>=3&&!P.rodzZ&&rosa()&&blisko()<9?[{es:ZAGADKI.start[0],pl:ZAGADKI.start[1],f:()=>zagadka(0)}]:[],
    tyk(dt,gram){if(!plotna)return;zegar-=dt;if(anim){anim.t+=dt/3.2;odmaluj(anim.z,min(1,anim.t),1);if(anim.t>=1){zdejmij(anim.z);anim=null}}
      if(kol.length){const z=kol.shift();odmaluj(z);zdejmij(z);if(!kol.length){gotowe=true;for(let i=0;i<4;i++)odmaluj({i:9+i},0,1);plotna.material.map=atlas.texture;plotna.material.color.set(0xffffff);plotna.material.needsUpdate=true}}
      if(zegar>0)return;zegar=.7;const d=blisko();moje.forEach((g,i)=>g.visible=i===0&&!stan().osoby[0]||!!stan().osoby[i]||i===nr());if(!gram||d>16||P.intro<1)return;if(!robi)return void start();if(!gotowe||anim)return;for(let i=0;i<4;i++){const k=klucz(i);if(k&&mam[i]!==k){mam[i]=k;gosc_(i,0);return}}},
    stan:()=>({gotowe,mam,robi}),zagadka}
}
