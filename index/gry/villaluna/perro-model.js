/* Bruno, pies Quique: kundel z szorstką sierścią, jedno ucho stoi, drugie się łamie. Szkielet, rzeźbienie i chód są te same co u kotów (gatos-model.js);
   tu są jego proporcje, głowa, maść, kudły i pozy. Kudły to jedna siatka rysowana w kilku warstwach (InstancedBufferGeometry), tylko z bliska. */
import {THREE,V,kl,mix,gl,grupa,daj,dotyk} from './silnik.js';
import {Kot,GATUNKI,MASCI,S0,poza,chod} from './gatos-model.js';
const {sin,cos,PI,abs,min,max,hypot}=Math,c=k=>new THREE.Color(k),OG=8;
/* ---------- proporcje ---------- */
function kosci(){const B=[],d=(n,r,x,y,z)=>{B.push({n,r,p:[x,y,z]});return B.length-1};
  d('bio',-1,0,.226,-.122);d('krz',0,0,.230,-.012);d('kla',1,0,.224,.082);d('szy',2,0,.254,.136);d('glo',3,0,.322,.176);d('zuc',4,0,.306,.200);
  for(const e of [1,-1]){const a=d('ram',2,e*.036,.186,.104),b=d('prz',a,e*.041,.116,.082);d('dlo',b,e*.041,.036,.098)}
  for(const e of [1,-1]){const a=d('udo',0,e*.038,.198,-.116),b=d('gol',a,e*.048,.124,-.078);d('sto',b,e*.046,.066,-.164)}
  for(let i=0;i<OG;i++)d('og'+i,i?B.length-1:0,0,.250,-.158-i*.024);return B}
function bryly(K,B){const P=i=>B[i].p,q=(i,x,y,z)=>[P(i)[0]+x,P(i)[1]+y,P(i)[2]+z],g=(x,y,z)=>q(4,x,y,z),L=[];
  /* głęboka klatka, podciągnięty brzuch */
  L.push([0,q(0,0,.000,-.006),.055,q(1,0,-.006,0),.055,'tul'],[1,q(1,0,-.008,0),.057,q(2,0,-.018,-.01),.066,'tul'],[2,q(2,0,-.020,-.01),.067,q(2,0,-.008,.036),.056,'tul'],[1,q(0,0,-.018,.05),.043,q(2,0,-.046,-.012),.051,'brzuch']);
  L.push([3,q(2,0,.010,.036),.052,q(3,0,.014,.010),.044,'szyja'],[3,q(3,0,.008,.004),.044,q(4,0,-.014,-.012),.038,'szyja']);
  L.push([4,g(0,.012,.004),[.045,.040,.046],'glowa'],[4,g(0,.030,.012),[.034,.022,.030],'glowa']);for(const e of [1,-1])L.push([4,g(e*.021,-.006,.022),[.0235,.0235,.027],'glowa'],[4,g(e*.018,.0300,.0375),[.0120,.0065,.0095],'brew'],[4,g(e*.0095,-.0135,.080),[.0130,.0120,.0170],'pysk']);
  L.push([4,g(0,-.0010,.036),.0225,g(0,-.0055,.090),.0150,'pysk'],[4,g(0,.0010,.099),[.0115,.0095,.0095],'pysk'],[5,q(5,0,-.012,.012),.0135,q(5,0,-.0115,.052),.0100,'broda'],[5,q(5,0,-.026,.050),[.0125,.0140,.0120],'broda']);
  for(let e=0;e<2;e++){const a=6+e*3,s=e?-1:1;L.push([a,q(a,-s*.003,.016,-.006),.036,q(a+1,0,.004,.002),.0220,'lapa'],[a+1,q(a+1,0,0,0),.0215,q(a+2,0,.004,0),.0165,'lapa'],[a+2,q(a+2,0,.002,0),.0165,q(a+2,0,-.018,.008),.0160,'lapa'],[a+2,q(a+2,0,-.0215,.018),[.0195,.0145,.0245],'stopa']);
    const u=12+e*3;L.push([u,q(u,-s*.005,.004,-.004),.048,q(u+1,-s*.003,.010,-.004),.030,'lapa'],[u+1,q(u+1,0,0,0),.0275,q(u+2,0,.006,.004),.0170,'lapa'],[u+2,q(u+2,0,0,0),.0160,q(u+2,0,-.044,.030),.0150,'lapa'],[u+2,q(u+2,0,-.0520,.044),[.0190,.0140,.0250],'stopa'])}
  for(let i=0;i<OG;i++){const b=18+i,r=t=>.0215*(1-.45*Math.pow(t/OG,1.6));L.push([b,q(b,0,0,i?0:.016),r(i),q(b,0,0,-.024),r(i+1),'ogon'])}return L}
/* ucho: płatek od nasady do czubka; e strona, zl – jak mocno się łamie (0 stoi). Dwie strony: sierść na zewnątrz, różowe od środka */
const UW=9,UD=14;
function ucho(e,kol,sr){const R=.030,H=.062,N=(UW+1)*(UD+1),g=new THREE.BufferGeometry(),ko=[],ix=[];for(let s=0;s<2;s++)for(let j=0;j<=UD;j++)for(let i=0;i<=UW;i++){const u=i/UW*2-1,k=(s?sr:kol).clone().multiplyScalar(s?mix(.8,1,j/UD)*(1-.35*u*u):.86+.22*abs(sin(i*7.3+j*3.1)));ko.push(k.r,k.g,k.b)}
  for(let s=0;s<2;s++)for(let j=0;j<UD;j++)for(let i=0;i<UW;i++){const a=s*N+j*(UW+1)+i,b=a+1,p=a+UW+1,q=p+1;s?ix.push(a,b,p,b,q,p):ix.push(a,p,b,b,p,q)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(N*6),3));g.setAttribute('color',new THREE.Float32BufferAttribute(ko,3));g.setIndex(ix);
  const m=new THREE.Mesh(g,matU??=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}));m.e=e;
  /* zgina płatek od połowy wysokości: na bok i do przodu */
  m.ulam=zl=>{zl=Math.round(zl*40)/40;if(m.zl===zl)return;m.zl=zl;const p=g.attributes.position;for(let s=0;s<2;s++)for(let j=0;j<=UD;j++)for(let i=0;i<=UW;i++){const v=j/UD,u=i/UW*2-1,sz=R*Math.pow(1-v,.62)*(1+.30*sin(PI*min(1,v*1.4)))+.0014,f=max(0,v-.42)/.58,a=zl*gl(0,.55,f),y0=min(v,.42)*H,l=max(0,v-.42)*H,z=l*sin(a),y=y0+l*cos(a);p.setXYZ(s*N+j*(UW+1)+i,u*sz,y,z+(1-u*u)*-.010*(1-v)+(s?.0016:-.0016)*cos(a))}p.needsUpdate=true;g.computeVertexNormals()};m.ulam(0);return m}
let matU=null;
const K={h:.0076,no:1,dl:1,gl:1,og:1,gr:1,kosci,bryly,oko:[.0205,.0130,.0462,.34,.90],
  uszy:(glo,kol,h)=>[1,-1].map(e=>{const u=ucho(e,kol(e*.03,h[1]+.045,h[2]).multiplyScalar(.80),c(0xa27a68));u.position.set(e*.0295,.034,-.004);u.castShadow=false;glo.add(u);return u}),
  twarz:()=>grupa(()=>{const J=(a,b,d,x,y,z,k,rx=0,rz=0)=>daj('gladki',new THREE.SphereGeometry(1,14,10).scale(a,b,d),x,y,z,0,rx,rz,k);J(.0098,.0076,.0074,0,.0042,.1070,0x1c1616);for(const e of [1,-1])J(.0026,.0020,.0020,e*.0048,.0028,.1128,0x060404);J(.0011,.0085,.0016,0,-.0065,.1062,0x241a18);for(const e of [1,-1])J(.0080,.0010,.0020,e*.0065,-.0150,.0985,0x2a1c1a,0,e*.42)}),
  /* p.us: nasłuchuje (+) albo kładzie uszy po sobie (−); prawe zawsze trochę się łamie */
  rusza(kot,p,t){for(const u of kot.uszy){const e=u.e,us=p.us||0,d=.05*sin(t*1.7+e)*max(0,1-abs(us));u.rotation.set(-.10+min(0,us)*.75,e*(.55-us*.25),-e*(.34-us*.10+(e<0?.10:0)),'YXZ');u.ulam(kl((e>0?.55:2.15)-us*(e>0?.5:.65)+d+(kot.trzep||0)*sin(t*31+e)*.8,0,2.6))}}};
GATUNKI.b=K;
/* ---------- maść: czekoladowobrązowy, jaśniejszy na łapach i pysku, biała plama na piersi ---------- */
const h3=(a,b,d)=>{const s=sin(a*127.1+b*311.7+d*74.7)*43758.5453;return s-Math.floor(s)};
MASCI.bruno={oko:0x6a3c16,f(x,y,z,s,n,B){const k=c(0x4e3626).lerp(c(0x6b4d38),n*.75);k.lerp(c(0x31221a),gl(.262,.290,y)*(s==='tul'?.55:0));const G=B[4].p;if(s==='brzuch'||s==='tul'&&y<.185)k.lerp(c(0x8f7050),.55);
  if(s==='lapa')k.lerp(c(0xa98a66),gl(.105,.050,y+n*.03)*.9);if(s==='stopa')k.copy(c(0xd9b98c)).lerp(c(0xf1e2c8),n);if(s==='pysk')k.lerp(c(0xb8976e),.45+.40*gl(G[1]+.004,G[1]-.016,y));if(s==='broda')k.copy(c(0xd8bb90)).lerp(c(0xefe0c6),n);if(s==='brew')k.copy(c(0xb08c60));
  if((s==='tul'||s==='szyja'||s==='brzuch')&&z>B[2].p[2]+.030&&y<B[3].p[1]-.012+n*.016&&abs(x)<.030+n*.010)k.copy(c(0xf4ead8));if(s==='ogon'&&z<B[24].p[2]+.006)k.copy(c(0xf0e2ca));return k}};
/* ---------- kudły ---------- */
const WARSTW=dotyk?6:9,DL={tul:.0140,brzuch:.0170,szyja:.0165,glowa:.0085,brew:.0130,pysk:.0055,broda:.0150,lapa:.0110,stopa:.0050,ogon:.0190};
let GF=null,MF=null;
function kudly(kot){const g=kot.m.geometry;if(!GF){GF=new THREE.InstancedBufferGeometry();for(const n in g.attributes)GF.setAttribute(n,g.attributes[n]);const P=g.attributes.position,n=P.count,f=new Float32Array(n),B=kot.B,L=bryly(K,B),od=(b,x,y,z)=>{if(b.length===4)return(hypot((x-b[1][0])/b[2][0],(y-b[1][1])/b[2][1],(z-b[1][2])/b[2][2])-1)*min(...b[2]);const [,a,r1,e,r2]=b,u=e[0]-a[0],v=e[1]-a[1],w=e[2]-a[2],t=kl(((x-a[0])*u+(y-a[1])*v+(z-a[2])*w)/(u*u+v*v+w*w||1));return hypot(x-a[0]-u*t,y-a[1]-v*t,z-a[2]-w*t)-mix(r1,r2,t)},h=B[4].p;
      for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);let s=0,S=0;for(const b of L){const e=Math.exp(-max(0,od(b,x,y,z))/.006);s+=e*DL[b.at(-1)];S+=e}let d=s/S;for(const e of [1,-1])d*=gl(.013,.024,hypot(x-e*.0205,y-h[1]-.0135,z-h[2]-.0475));d*=gl(.008,.022,hypot(x,y-h[1]-.004,z-h[2]-.107));f[i]=d*(.75+.5*h3(Math.round(x*90),Math.round(y*90),Math.round(z*90)))}
      GF.setAttribute('aFut',new THREE.BufferAttribute(f,1));GF.setIndex(g.index);GF.instanceCount=WARSTW;
      MF=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95});MF.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aFut;varying float vW,vF;varying vec3 vPo;')
          .replace('#include <begin_vertex>',`#include <begin_vertex>\nvPo=position;vF=aFut;vW=(float(gl_InstanceID)+1.)/${WARSTW}.;transformed+=normal*aFut*vW;transformed.y-=aFut*vW*vW*.75;transformed.z-=aFut*vW*vW*.55;`);
        s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying float vW,vF;varying vec3 vPo;float hh(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float nn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
          .replace('#include <color_fragment>','#include <color_fragment>\nfloat kk=nn(vPo*vec3(210.,120.,120.))*.60+nn(vPo*vec3(430.,300.,300.)+5.)*.40;if(vF<.0012||kk<.32+vW*.36)discard;diffuseColor.rgb*=mix(.60,1.22,vW)*(.86+.28*nn(vPo*vec3(90.,34.,34.)+3.));')};MF.customProgramCacheKey=()=>'perro'+WARSTW}
  const f=new THREE.SkinnedMesh(GF,MF);f.frustumCulled=false;f.receiveShadow=true;f.bindMode=kot.m.bindMode;f.bind(kot.m.skeleton,kot.m.bindMatrix);kot.m.parent.add(f);return f}
/* ---------- pozy ---------- */
const pp=(o,L)=>({...poza({n:-.10,g:.10,o:.75,oc:.13,mach:.10,tem:5,zre:.8,...o},L)});
export const PP={
  stoi:pp({}),
  siedzi:pp({hy:.46,hz:.022,px:-.70,s1:-.04,s2:.12,n:.14,g:.54,o:.60,oc:.02,oy:-.06,mach:.10,tem:5},[[-.004,0,-.030,0],[.004,0,-.030,0],[.016,-.001,.118,-.80],[-.016,-.001,.118,-.80]]),
  /* „quieto”: stoi jak wryty, uszy do przodu, ogon prawie nieruchomo */
  quieto:pp({n:-.16,g:.12,o:.62,mach:.03,tem:3,us:.55}),
  /* leży na brzuchu, łapy przed sobą, głowa w górze */
  lezy:pp({hy:.34,px:-.03,s1:.02,s2:-.02,n:.02,g:.16,o:-.05,oc:.02,oy:.05,mach:.05,tem:3},[[.010,.004,.090,1.5],[-.010,.004,.090,1.5],[.026,0,.092,-.78],[-.026,0,.092,-.78]]),
  /* głowa na łapach, oczy przymknięte */
  spi:pp({hy:.33,rz:.10,px:.02,s1:.05,s1y:.18,s2:.14,s2y:.20,n:.66,ny:.10,g:-.10,gz:.16,o:-.15,oc:.0,oy:.16,mach:.006,tem:.7,oko:.03,us:-.35},[[.012,.004,.094,1.5],[.000,.004,.070,1.5],[.050,0,.085,-.78],[.004,0,.100,-.78]]),
  /* wącha ziemię */
  weszy:pp({hy:.95,px:.10,s1:.04,s2:.14,n:.92,g:.20,o:.55,oc:.10,mach:.12,tem:7,us:.2},[[.006,0,.012,0],[-.006,0,.024,0],[0,0,.014,0],[0,0,-.006,0]]),
  je:pp({hy:.93,px:.12,s1:.05,s2:.18,n:1.02,g:.10,o:.70,oc:.12,mach:.16,tem:8,oko:.7},[[.010,0,-.006,0],[-.010,0,-.006,0],[0,0,.016,0],[0,0,.016,0]]),
  /* zaprasza do zabawy: przód nisko, zad w górze */
  prosi:pp({hy:1.02,px:.52,s1:.02,s2:-.20,n:-.62,g:-.02,o:.95,oc:.12,mach:.55,tem:13,us:.6,zu:.12},[[.010,0,.080,1.35],[-.010,0,.080,1.35],[0,0,-.010,0],[0,0,-.010,0]]),
  /* głaskany: przymyka oczy i nadstawia głowę */
  mizia:pp({hy:.46,hz:.022,px:-.68,s1:-.04,s2:.10,n:.02,g:.10,gz:.22,o:.70,oc:.03,mach:.42,tem:10,oko:.22,us:-.55,zu:.10},[[-.004,0,-.030,0],[.004,0,-.030,0],[.016,-.001,.118,-.80],[-.016,-.001,.118,-.80]]),
  /* na grzbiet, brzuchem do góry */
  brzuch:pp({hy:.36,rz:2.72,px:.05,s1y:.10,s2y:-.08,n:-.30,ny:.25,g:.05,gy:.2,o:.10,oc:.06,mach:.30,tem:9,oko:.45,us:-.2,zu:.16},[[.052,.225,-.010,1.6],[-.025,.210,.012,1.6],[.075,.190,.030,.6],[-.040,.205,.020,.6]]),
  /* drapie się za uchem tylną łapą */
  drapie:pp({hy:.47,hz:.020,px:-.66,rz:-.10,s1:.02,s1y:.16,s2:.20,s2y:.22,n:.24,ny:.30,g:.40,gz:.34,o:.40,oc:.02,mach:.02,oko:.25},[[-.004,0,-.026,0],[.004,0,-.034,0],[.030,.165,.205,-.5],[-.016,-.001,.118,-.80]]),
  otrzasa:pp({n:.12,g:.10,o:.4,mach:.5,tem:26,oko:.1,us:-.3}),
  /* podaje łapę */
  lapa:pp({hy:.46,hz:.022,px:-.68,s1:-.04,s2:.12,n:.05,g:.32,o:.62,oc:.03,mach:.30,tem:9,us:.4},[[.004,.100,.036,-.2],[.004,0,-.030,0],[.016,-.001,.118,-.80],[-.016,-.001,.118,-.80]])};
/* chód jak u kota, ale ogon w górze i większy krok; bieg z uszami do tyłu */
export const krokiem=(kot,v,dt,o={})=>({...chod(kot,v*.80,dt),n:v>1.9?.02:-.06,g:v>1.9?.10:.14,o:v>1.9?.35:.80,oc:v>1.9?.05:.13,mach:v>1.9?.10:.26,tem:v>1.9?5:8,us:v>1.9?-.45:.05,zu:v>1.6?.14:.03,...o});
export class Pies extends Kot{constructor(s=1.78){super('bruno',{rodz:'b',s,f:.7});this.p={...PP.stoi,L:PP.stoi.L.map(l=>[...l])};this.f=kudly(this);this.warstw=WARSTW;
    /* język, widoczny przy ziajaniu; siedzi na żuchwie */
    this.jez=grupa(()=>daj('gladki',new THREE.SphereGeometry(1,12,8).scale(.0072,.0018,.0200),0,-.0025,.050,0,.22,0,0xd8737a));this.k[5].add(this.jez);this.jez.visible=false}}
