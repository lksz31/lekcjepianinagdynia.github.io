/* Ciało kota: jedna gładka bryła na szkielecie (kręgosłup, łapy, osiem kręgów ogona). Bryła powstaje z pola odległości, więc bark
   przechodzi w szyję, a udo w brzuch bez szwów. Łapy same szukają ziemi, dlatego pozę opisuje kilka liczb, a nie kąty wszystkich stawów. */
import {THREE,V,kl,mix,gl,rng,grupa,daj} from './silnik.js';
const {sin,cos,PI,abs,min,max,floor,sqrt,exp,hypot}=Math;
/* ---------- proporcje: dorosły kot i kociak (krótsze łapy, duża głowa, cienki ogon) ---------- */
export const DOROSLY={no:1,dl:1,gl:1,og:1,gr:1},KOCIAK={no:.84,dl:.86,gl:1.52,og:.74,gr:.96};
const OG=8;
/* inne czworonogi na tym samym szkielecie (perro-model.js): K z własnymi kosci(K), bryly(K,B), uszy, twarz i masci */
export const GATUNKI={};
function kosci(K){if(K.kosci)return K.kosci(K);const o=(1-K.no)*.165,Y=y=>y>.15?y-o:y*K.no,Z=z=>z*K.dl,B=[],d=(n,r,x,y,z)=>{B.push({n,r,p:[x,Y(y),Z(z)]});return B.length-1};
  d('bio',-1,0,.205,-.130);d('krz',0,0,.207,-.012);d('kla',1,0,.208,.085);d('szy',2,0,.226,.148);const sz=B[3].p;B.push({n:'glo',r:3,p:[0,sz[1]+.052,sz[2]+.048]});B.push({n:'zuc',r:4,p:[0,sz[1]+.052-.010*K.gl,sz[2]+.048+.036*K.gl]});
  for(const e of [1,-1]){const a=d('ram',2,e*.034,.182,.118),b=d('prz',a,e*.037,.117,.097);d('dlo',b,e*.037,.036,.114)}
  for(const e of [1,-1]){const a=d('udo',0,e*.036,.186,-.122),b=d('gol',a,e*.045,.116,-.084);d('sto',b,e*.043,.060,-.168)}
  const o0=[0,Y(.222),Z(-.172)];for(let i=0;i<OG;i++)B.push({n:'og'+i,r:i?B.length-1:0,p:[0,o0[1],o0[2]-i*.036*K.og]});return B}
/* bryły: [kość, od, promień, do, promień, strefa] albo elipsoida [kość, środek, [a,b,c], strefa] */
function bryly(K,B){if(K.bryly)return K.bryly(K,B);const P=i=>B[i].p,q=(i,x,y,z)=>[P(i)[0]+x,P(i)[1]+y,P(i)[2]+z],G=K.gl,g=(x,y,z)=>q(4,x*G,y*G,z*G),L=[],w=K.gr;
  L.push([0,q(0,0,.004,-.012),.056*w,q(1,0,-.002,0),.057*w,'tul'],[1,q(1,0,-.002,0),.057*w,q(2,0,-.006,-.01),.059*w,'tul'],[2,q(2,0,-.008,-.01),.060*w,q(2,0,.004,.040),.053*w,'tul'],[1,q(0,0,-.022,.05),.045*w,q(2,0,-.026,-.02),.050*w,'brzuch']);
  L.push([3,q(2,0,.012,.045),.046*w,q(3,0,.020,.022),.038*w,'szyja'],[3,q(3,0,.012,.012),.039*w,q(4,0,-.004,-.004),.034*w,'szyja']);
  L.push([4,g(0,.012,.014),[.046*G,.040*G,.044*G],'glowa'],[4,g(0,.026,.010),[.034*G,.026*G,.034*G],'glowa']);for(const e of [1,-1])L.push([4,g(e*.024,-.002,.026),[.0215*G,.0195*G,.022*G],'glowa'],[4,g(e*.0095,-.0065,.0565),[.0125*G,.0100*G,.0125*G],'pysk']);
  L.push([4,g(0,.004,.050),[.0125*G,.0120*G,.020*G],'pysk'],[5,g(0,-.0165,.046),[.0125*G,.0075*G,.0135*G],'broda']);
  for(let e=0;e<2;e++){const a=6+e*3,s=e?-1:1;L.push([a,q(a,-s*.004,.012,-.006),.033*w,q(a+1,0,.004,.002),.0195,'lapa'],[a+1,q(a+1,0,0,0),.0190,q(a+2,0,.004,0),.0128,'lapa'],[a+2,q(a+2,0,.002,0),.0128,q(a+2,0,-.019*K.no,.010),.0125,'lapa'],[a+2,q(a+2,0,-.0225*K.no,.018),[.0165,.0125,.0215],'stopa'])
    const u=12+e*3;L.push([u,q(u,-s*.006,.006,-.004),.046*w,q(u+1,-s*.003,.010,-.004),.029,'lapa'],[u+1,q(u+1,0,0,0),.0265,q(u+2,0,.006,.004),.0140,'lapa'],[u+2,q(u+2,0,0,0),.0132,q(u+2,0,-.040*K.no,.030),.0118,'lapa'],[u+2,q(u+2,0,-.0475*K.no,.044),[.0160,.0122,.0225],'stopa'])}
  for(let i=0;i<OG;i++){const b=18+i,k=.036*K.og,r=t=>(.0185-.0062*Math.pow(t/OG,.8))*w;L.push([b,q(b,0,0,i?0:.018),r(i)*(i?1:1.15),q(b,0,0,-k),r(i+1),'ogon'])}return L}
function odl(b,x,y,z){if(b.length===4){const [,c,r]=b,a=(x-c[0])/r[0],e=(y-c[1])/r[1],f=(z-c[2])/r[2],k=sqrt(a*a+e*e+f*f),n=sqrt((a/r[0])**2+(e/r[1])**2+(f/r[2])**2)||1;return k*(k-1)/n}
  const [,a,r1,c,r2]=b,u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2],p=x-a[0],q=y-a[1],s=z-a[2],t=kl((p*u+q*v+s*w)/(u*u+v*v+w*w||1));return hypot(p-u*t,q-v*t,s-w*t)-mix(r1,r2,t)}
const obw=b=>b.length===4?[0,1,2].map(i=>[b[1][i]-b[2][i],b[1][i]+b[2][i]]):[0,1,2].map(i=>[min(b[1][i]-b[2],b[3][i]-b[4]),max(b[1][i]+b[2],b[3][i]+b[4])]);
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25};
/* siatka z pola odległości (surface nets) i wagi kości z odległości do brył */
function wyrzezb(K,h){const B=kosci(K),L=bryly(K,B),MR=.034,O=L.map(obw),lo=[0,1,2].map(i=>min(...O.map(o=>o[i][0]))-h*2.5),n=[0,1,2].map(i=>Math.ceil((max(...O.map(o=>o[i][1]))+h*2.5-lo[i])/h)+1),[nx,ny,nz]=n,F=new Float32Array(nx*ny*nz).fill(.06),I=(i,j,k)=>i+nx*(j+ny*k);
  L.forEach((b,q)=>{const o=O[q].map((r,i)=>[max(0,floor((r[0]-MR-lo[i])/h)),min(n[i]-1,Math.ceil((r[1]+MR-lo[i])/h))]),K_=b.at(-1)==='lapa'||b.at(-1)==='stopa'?.016:b.at(-1)==='pysk'||b.at(-1)==='broda'?.007:.024;for(let k=o[2][0];k<=o[2][1];k++)for(let j=o[1][0];j<=o[1][1];j++)for(let i=o[0][0];i<=o[0][1];i++){const e=I(i,j,k);F[e]=smin(F[e],odl(b,lo[0]+i*h,lo[1]+j*h,lo[2]+k*h),K_)}});
  const nr=new Int32Array(nx*ny*nz).fill(-1),P=[],ix=[],KR=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const f=[];let m=0;for(let c=0;c<8;c++){f[c]=F[I(i+(c&1),j+(c>>1&1),k+(c>>2&1))];if(f[c]<0)m|=1<<c}if(!m||m===255)continue;let x=0,y=0,z=0,s=0;for(const [a,b] of KR){if((f[a]<0)===(f[b]<0))continue;const t=f[a]/(f[a]-f[b]);x+=mix(a&1,b&1,t);y+=mix(a>>1&1,b>>1&1,t);z+=mix(a>>2&1,b>>2&1,t);s++}nr[I(i,j,k)]=P.length/3;P.push(lo[0]+(i+x/s)*h,lo[1]+(j+y/s)*h,lo[2]+(k+z/s)*h)}
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=F[I(i,j,k)]<0;const Q=(b,p,q,r,s)=>{if(a===b)return;const v=a?[p,q,r,s]:[p,s,r,q];ix.push(v[0],v[1],v[2],v[0],v[2],v[3])};
    Q(F[I(i+1,j,k)]<0,nr[I(i,j-1,k-1)],nr[I(i,j,k-1)],nr[I(i,j,k)],nr[I(i,j-1,k)]);Q(F[I(i,j+1,k)]<0,nr[I(i-1,j,k-1)],nr[I(i-1,j,k)],nr[I(i,j,k)],nr[I(i,j,k-1)]);Q(F[I(i,j,k+1)]<0,nr[I(i-1,j-1,k)],nr[I(i,j-1,k)],nr[I(i,j,k)],nr[I(i-1,j,k)])}
  const N=P.length/3,NO=new Float32Array(N*3),SI=new Uint16Array(N*4),SW=new Float32Array(N*4),ST=[];const pole=(x,y,z)=>{const u=(x-lo[0])/h,v=(y-lo[1])/h,w=(z-lo[2])/h,i=min(nx-2,max(0,floor(u))),j=min(ny-2,max(0,floor(v))),k=min(nz-2,max(0,floor(w))),a=u-i,b=v-j,c=w-k,f=(p,q,r)=>F[I(i+p,j+q,k+r)];return mix(mix(mix(f(0,0,0),f(1,0,0),a),mix(f(0,1,0),f(1,1,0),a),b),mix(mix(f(0,0,1),f(1,0,1),a),mix(f(0,1,1),f(1,1,1),a),b),c)};
  for(let i=0;i<N;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],e=h*.9,a=pole(x+e,y,z)-pole(x-e,y,z),b=pole(x,y+e,z)-pole(x,y-e,z),c=pole(x,y,z+e)-pole(x,y,z-e),l=hypot(a,b,c)||1;NO[i*3]=a/l;NO[i*3+1]=b/l;NO[i*3+2]=c/l;
    const d=L.map(q=>odl(q,x,y,z)),m=min(...d),W={};let naj=0;d.forEach((v,q)=>{if(v===m)naj=q;const g=exp(-(v-m)/.0085);if(g>.02)W[L[q][0]]=max(W[L[q][0]]||0,g)});const s=Object.entries(W).sort((p,q)=>q[1]-p[1]).slice(0,4),t=s.reduce((p,q)=>p+q[1],0);s.forEach(([b,v],q)=>{SI[i*4+q]=+b;SW[i*4+q]=v/t});ST.push(L[naj].at(-1))}
  return{B,P:new Float32Array(P),N:NO,ix,SI,SW,ST,K}}
/* ---------- maści ---------- */
const c=k=>new THREE.Color(k),h3=(a,b,c)=>{const s=sin(a*127.1+b*311.7+c*74.7)*43758.5453;return s-floor(s)};
function szum(x,y,z){const i=floor(x),j=floor(y),k=floor(z),s=t=>t*t*(3-2*t),a=s(x-i),b=s(y-j),d=s(z-k),f=(p,q,r)=>h3(i+p,j+q,k+r);return mix(mix(mix(f(0,0,0),f(1,0,0),a),mix(f(0,1,0),f(1,1,0),a),b),mix(mix(f(0,0,1),f(1,0,1),a),mix(f(0,1,1),f(1,1,1),a),b),d)}
const pas=(x,y,z,st,n)=>st==='ogon'?gl(.1,.7,sin(z*105+n*1.2)):st==='lapa'||st==='stopa'?gl(.25,.85,sin(y*150+n*2))*.85:st==='glowa'?gl(.35,.9,cos(x*175+n*.8))*gl(.285,.312,y)+gl(.4,.9,sin(y*190+z*60))*gl(.030,.042,abs(x))*.8:gl(.12,.75,sin(z*92+abs(x)*24+n*2.6))*gl(.150,.205,y);
export const MASCI={
  ruda:{oko:0xc98a1e,f(x,y,z,s,n,B){const k=c(0xd8863a).lerp(c(0xf2bd82),gl(.20,.145,y)*.8);k.lerp(c(0x9c4d16),pas(x,y,z,s,n)*.78);const b=s==='pysk'||s==='broda'||s==='stopa'&&y<.05+n*.02||s==='szyja'&&z>B[3].p[2]+.004&&y<B[3].p[1]+n*.03||s==='tul'&&z>B[2].p[2]+.045&&y<.215+n*.02;return b?c(0xfaf1e4):k}},
  czarna:{oko:0xe0b21c,f(x,y,z,s,n){const k=c(0x18161a).lerp(c(0x3a302c),n*.34);return s==='szyja'&&abs(x)<.012&&z>.165&&y<.232?c(0xf0ece4):k}},
  maka:{oko:0x9ab04a,f(x,y,z,s,n){const k=c(0x858b96).lerp(c(0xc6cace),gl(.20,.14,y)*.75);k.lerp(c(0x5c616c),pas(x,y,z,s,n)*.5);const p=szum(x*210,y*210,z*210)*.55+szum(x*60+9,y*60,z*60)*.45;/* mąka osiada na grzbiecie i na łapach */const w=s==='stopa'?.75:(s==='tul'?gl(.215,.262,y):s==='glowa'?gl(.30,.325,y)*.8:.12);k.lerp(c(0xffffff),gl(.42,.62,p)*w);return s==='pysk'||s==='broda'?c(0xf2f0ec):k}},
  bura:{oko:0xa8a03a,f(x,y,z,s,n){const k=c(0x94795a).lerp(c(0xcbb492),gl(.20,.14,y)*.75);k.lerp(c(0x33281f),pas(x,y,z,s,n)*.88);return s==='broda'?c(0xeadfca):s==='pysk'?c(0xcdb898):k}},
  laciata:{oko:0x86a84a,f(x,y,z,s,n){const a=szum(x*15+3.1,y*15+7,z*13+1.3)*.7+szum(x*42,y*42,z*42)*.3,b=szum(x*17+31,y*17+2,z*14+8)*.7+szum(x*42+5,y*42,z*42)*.3;if(s==='glowa'&&y>.283)return x>.004+n*.006?c(0xd58136):x<-.012+n*.01?c(0x201c1c):c(0xf8f2e8);if(s==='ogon')return z<-.27?c(0x201c1c):c(0xd58136).lerp(c(0xa85a20),gl(.3,.8,sin(z*105))*.6);if(s==='pysk'||s==='broda'||s==='stopa'||y<.13)return c(0xf8f2e8);return a>.545?c(0x231e1d):b>.52?c(0xd58136):c(0xf8f2e8)}},
  kremowa:{oko:0x6f9fc0,f(x,y,z,s,n,B){const G=B[4].p;if(s==='glowa'&&y>G[1]+.030+n*.012&&abs(x)>.010)return c(0xe3a565);if(s==='ogon')return c(0xe3a565).lerp(c(0xc47c3c),gl(.2,.8,sin(z*120))*.6);const a=szum(x*24+8,y*24,z*20+4);return s==='tul'&&a>.60&&y>.17?c(0xe3a565):c(0xfaf0de)}},
  fraczek:{oko:0x7aa6b4,f(x,y,z,s,n,B){const G=B[4].p,b=s==='pysk'||s==='broda'||s==='stopa'||s==='brzuch'&&z>0||s==='glowa'&&abs(x)<.009+max(0,(G[1]+.02-y))*.55&&z>G[2]+.02||s==='szyja'&&z>B[3].p[2]-.004&&y<B[3].p[1]+.014||s==='ogon'&&z<B[25].p[2]-.004;return b?c(0xfbf6ec):c(0x1d1a1d).lerp(c(0x3a3130),n*.3)}}};
/* ---------- figura ---------- */
const WZ={},MA={};let matF=null;
const wzor=k=>WZ[k]??=wyrzezb(GATUNKI[k]||(k==='k'?KOCIAK:DOROSLY),GATUNKI[k]?.h||.0076);
export const przygotuj=()=>{wzor('d');wzor('k')};
function kolory(w,mk){const M=MASCI[mk],n=w.P.length/3,o=new Float32Array(n*3);for(let i=0;i<n;i++){const x=w.P[i*3],y=w.P[i*3+1],z=w.P[i*3+2],k=M.f(x,y,z,w.ST[i],szum(x*75,y*75,z*75),w.B),j=.90+.20*szum(x*260,y*90,z*150);o[i*3]=k.r*j;o[i*3+1]=k.g*j;o[i*3+2]=k.b*j}return o}
const _m=()=>new THREE.Matrix4(),_v=V(),_a=V(),_b=V(),_c=V(),_t=V(),_u=V(),_h=V(),_i=_m(),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_e=new THREE.Euler();
export class Kot{
  constructor(masc,o={}){const rodz=o.rodz||(o.kociak?'k':'d'),w=wzor(rodz),K=w.K;this.B=w.B;this.K=K;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(w.P,3));const nn=w.N.slice();for(let i=0;i<nn.length;i++)nn[i]+=(h3(i,3,7)-.5)*.22;g.setAttribute('normal',new THREE.BufferAttribute(nn,3));g.setAttribute('color',new THREE.BufferAttribute(MA[masc+rodz]??=kolory(w,masc),3));g.setAttribute('skinIndex',new THREE.BufferAttribute(w.SI,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(w.SW,4));g.setIndex(w.ix);
    matF??=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88});this.m=new THREE.SkinnedMesh(g,matF);this.m.castShadow=this.m.receiveShadow=true;this.m.frustumCulled=false;this.k=w.B.map(b=>{const q=new THREE.Bone();q.rotation.order='YXZ';return q});w.B.forEach((b,i)=>{const r=b.r<0?[0,0,0]:w.B[b.r].p;this.k[i].position.set(b.p[0]-r[0],b.p[1]-r[1],b.p[2]-r[2]);if(b.r>=0)this.k[b.r].add(this.k[i])});this.m.add(this.k[0]);this.m.updateMatrixWorld(true);this.m.bind(new THREE.Skeleton(this.k));
    this.g=new THREE.Group();this.g.add(this.m);this.g.scale.setScalar(o.s||1);const F=MASCI[masc],G=K.gl,kolG=(x,y,z)=>F.f(x,y,z,'glowa',.4,w.B),h=w.B[4].p;
    /* uszy, oczy, nos i wąsy siedzą na kości głowy */
    const glo=this.k[4];this.uszy=K.uszy?K.uszy(glo,kolG,h):[1,-1].map(e=>{const u=grupa(()=>{const st=(R,H,k,z,dz)=>{const q=new THREE.CylinderGeometry(.0016,R,H,16,6,true),p=q.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/H+.5,b=1+.22*sin(PI*y);p.setXYZ(i,p.getX(i)*b,p.getY(i)+H/2,p.getZ(i)*.50*b+(y*y)*-.004+dz);if(o.karb&&e<0&&y>.62&&p.getX(i)>0)p.setX(i,p.getX(i)*.1)}q.computeVertexNormals();daj('gladki',q,0,0,0,0,0,0,k)};st(.0205*G,.040*G,kolG(e*.03,h[1]+.045*G,h[2]).multiplyScalar(.93),0,0);st(.0145*G,.031*G,c(0xd79a8c),0,.0052*G)});u.position.set(e*.0265*G,.036*G,.006*G);u.rotation.set(-.12,e*.30,-e*.30,'YXZ');glo.add(u);u.e=e;return u});
    matO[masc]??=[new THREE.MeshStandardMaterial({color:F.oko,roughness:.10,emissive:F.oko,emissiveIntensity:.10}),new THREE.MeshStandardMaterial({color:0x060505,roughness:.06}),new THREE.MeshBasicMaterial({color:0xffffff})];const [mi,mz,mb]=matO[masc],kula=(r,m)=>new THREE.Mesh(new THREE.SphereGeometry(r,16,12),m);
    this.oczy=[1,-1].map(e=>{const q=new THREE.Group(),i=kula(.0112*G,mi),z=kula(.0106*G,mz),b=kula(.0019*G,mb),ob=kula(.0122*G,mz);ob.position.z=-.0016*G;z.position.z=.0012*G;b.position.set(-.0028*G,.0040*G,.0104*G);q.add(ob,i,z,b);const O=K.oko||[.0212,.0145,.0470,.42,1];q.position.set(e*O[0]*G,O[1]*G,O[2]*G);q.scale.setScalar(O[4]);q.oc=O[4];q.rotation.set(-.10,e*O[3],0,'YXZ');q.zr=z;q.bl=b;glo.add(q);return q});
    const tw=K.twarz?K.twarz(kolG,h):grupa(()=>{const J=(a,b,d,x,y,z,k,rx=0,rz=0)=>daj('gladki',new THREE.SphereGeometry(1,12,9).scale(a*G,b*G,d*G),x*G,y*G,z*G,0,rx,rz,k);J(.0056,.0036,.0036,0,.0052,.0695,masc==='czarna'?0x2a2022:0xd98a86);J(.0009,.0042,.0012,0,-.0005,.0692,0x4a2c2a);for(const e of [1,-1]){J(.0050,.0008,.0016,e*.0042,-.0050,.0672,0x4a2c2a,0,-e*.35);for(let i=0;i<4;i++)daj('gladki',new THREE.CylinderGeometry(.00022*G,.00050*G,.052*G,4).translate(0,.026*G,0),e*.012*G,(-.004+.0036*(i-1.5))*G,.060*G,e*(.25+.10*i),0,-e*(PI/2+.16-.13*i),masc==='czarna'?0xb8b0a8:0xfffaf2)}J(.0078,.0040,.0100,0,-.0125,.052,0x7a2f34)});glo.add(tw);
    this.g.traverse(m=>{if(m.isMesh&&m!==this.m)m.castShadow=false});this.p={...POZY.stoi,L:POZY.stoi.L.map(l=>[...l])};this.krok=0;this.fala=o.f||0;
    /* długości i kierunki spoczynkowe łap */
    this.lapy=[6,9,12,15].map((a,i)=>{const P=j=>V(...w.B[j].p),s=P(a),l=P(a+1),n=P(a+2),st=i<2?V(w.B[a+2].p[0],.0125*K.no,w.B[a+2].p[2]+.018):V(w.B[a+2].p[0],.0125*K.no,w.B[a+2].p[2]+.044);return{a,ty:i>1,ro:i>1?0:2,u:l.clone().sub(s),l:n.clone().sub(l),f:st.clone().sub(n),st,la:l.distanceTo(s),lb:n.distanceTo(l),uk:l.clone().sub(s).normalize(),lk:n.clone().sub(l).normalize()}})}
  /* poza p: hy wysokość bioder (1 = stoi), hz, px/ry/rz obrót miednicy, s1/s2 grzbiet, n szyja, g głowa, o ogon, L łapy: [x,y,z,stopa] względem stania */
  ustaw(p,t,dt,{v=0,ped=0}={}){const k=this.k,B=this.B,K=this.K,r=(i,x,y=0,z=0)=>k[i].rotation.set(x,y,z,'YXZ'),W=B[0].p[1];const od=sin(t*2.1+this.fala)*.5+.5;
    k[0].position.set(p.hx||0,W*p.hy+(p.po||0),B[0].p[2]+p.hz);r(0,p.px,p.ry,p.rz);r(1,p.s1,p.s1y,p.s1z||0);r(2,p.s2,p.s2y,p.s2z||0);const od_=1+.018*od;k[1].scale.set(od_,od_,1);k[2].scale.set(1/od_,1/od_,1);r(3,p.n,p.ny);{/* sk skraca tułów, pu go napusza, sc wciąga szyję, oh opuszcza nasadę ogona */const {sk,pu}=p,b=i=>B[i].p,q=B[0].p;k[0].scale.set(pu,pu,1);for(const i of [1,2,3])k[i].position.z=(b(i)[2]-b(i-1)[2])*(i<3?sk:mix(1,sk,.6))-(i===3?p.sc:0);k[3].position.y=b(3)[1]-b(2)[1]-(p.sc?p.sc*.25:0);k[3].scale.set(1/pu,1/pu,1);k[4].position.z=b(4)[2]-b(3)[2]-p.sc*.5;k[18].scale.set(1/pu,1/pu,1);k[18].position.y=b(18)[1]-q[1]-p.oh}r(4,p.g,p.gy,p.gz);r(5,p.zu);
    for(let i=0;i<OG;i++){const f=i/OG,s=p.mach*(sin(t*p.tem-i*.55+this.fala)*(.3+f));r(18+i,(i?p.oc:p.o)+(i>4?p.ok||0:0),(i?p.oy:p.oy0||0)+s*.5)}
    const o=p.oko,z=p.zre;for(const q of this.oczy){q.scale.y=max(.10,o)*(q.oc||1);q.zr.scale.set(max(.16,z),.92,.995);q.bl.visible=o>.4}if(K.rusza)K.rusza(this,p,t);else for(const u of this.uszy){u.rotation.set(-.12+p.us*.10-(p.ut||0)*.9,u.e*(.30+p.us*.55),-u.e*(.30+(p.ut||0)*.75),'YXZ')}
    k[0].updateMatrix();const M0=k[0].matrix,M1=_M1.copy(M0).multiply((k[1].updateMatrix(),k[1].matrix)),M2=_M2.copy(M1).multiply((k[2].updateMatrix(),k[2].matrix));
    this.lapy.forEach((l,j)=>{const M=l.ty?M0:M2,q=p.L[j],f=q[3],lw=l.ty?p.lt:p.lp,la=l.la*lw,lb=l.lb*lw;k[l.a].scale.setScalar(lw);_i.copy(M).invert();
      _t.set(l.st.x+q[0],l.st.y+q[1],l.st.z+q[2]);/* wektor stopy: od nadgarstka do łapy; f kładzie ją płasko albo podwija */_c.copy(l.f).applyAxisAngle(OX,f);_t.sub(_c);_t.applyMatrix4(_i);_c.transformDirection(_i).multiplyScalar(l.f.length()*lw);
      _t.sub(k[l.a].position);let d=_t.length();const D=kl(d,abs(la-lb)+.004*lw,(la+lb)*.998);_u.copy(_t).multiplyScalar(1/(d||1));d=D;const x=(la*la-lb*lb+d*d)/(2*d),hh=sqrt(max(0,la*la-x*x));_h.set(0,0,l.ty?1:-1).addScaledVector(_u,-(_u.z*(l.ty?1:-1)));if(_h.lengthSq()<1e-4)_h.set(0,1,0);_h.normalize();
      _a.copy(_u).multiplyScalar(x).addScaledVector(_h,hh);_b.copy(_u).multiplyScalar(d).sub(_a).normalize();_a.normalize();
      k[l.a].quaternion.setFromUnitVectors(l.uk,_a);_q.copy(k[l.a].quaternion).invert();_b.applyQuaternion(_q);k[l.a+1].quaternion.setFromUnitVectors(l.lk,_b);_q2.copy(k[l.a+1].quaternion).invert();_c.normalize().applyQuaternion(_q).applyQuaternion(_q2);k[l.a+2].quaternion.setFromUnitVectors(_v.copy(l.f).normalize(),_c)})}
  /* płynne przejście do pozy; w: jak szybko */
  dojdz(c,dt,w=6){const p=this.p,e=1-exp(-dt*w);for(const i in c)if(i!=='L')p[i]=(p[i]??0)+(c[i]-(p[i]??0))*e;for(const i in p)if(i!=='L'&&!(i in c))p[i]+=((POZY.stoi[i]??0)-p[i])*e;for(let j=0;j<4;j++)for(let i=0;i<4;i++)p.L[j][i]+=(c.L[j][i]-p.L[j][i])*e;return p}
  usun(){this.g.parent?.remove(this.g);this.m.geometry.dispose();this.m.skeleton.dispose()}
}
const matO={},OX=V(1,0,0),_M1=_m(),_M2=_m();
/* ---------- pozy ---------- */
export const S0={hy:1,hz:0,px:0,ry:0,rz:0,s1:0,s1y:0,s2:0,s2y:0,n:-.22,ny:0,g:.20,gy:0,gz:0,zu:0,o:-.55,oc:.10,oy:0,mach:.10,tem:1.3,oko:1,zre:.45,us:0,ut:0,po:0,hx:0,sk:1,pu:1,sc:0,lp:1,lt:1,oh:0};export const poza=(o,L)=>({...S0,...o,L:L||[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]]});
export const POZY={
  stoi:poza({}),
  siedzi:poza({hy:.40,hz:.012,px:-.66,s1:-.02,s2:.16,n:.02,g:.52,o:.42,oc:-.02,oy:-.30,oy0:-.35,mach:.05,tem:.8},[[-.004,0,-.052,0],[.004,0,-.052,0],[.012,-.001,.125,-.70],[-.012,-.001,.125,-.70]]),
  /* bochenek: krótki, okrągły, łapy schowane pod sobą, szyja wciągnięta, ogon owinięty przy boku */
  chleb:poza({hy:.335,hz:.03,px:-.10,s1:.05,s2:.08,n:-.55,g:.55,sk:.60,pu:1.30,sc:.030,lp:.55,lt:.80,oh:.030,o:-.35,oc:.045,oy0:-1.05,oy:-.27,mach:.004,tem:.5,oko:.22,zre:.3},[[-.006,.016,-.088,1.5],[.006,.016,-.088,1.5],[.004,0,.070,-.72],[-.004,0,.070,-.72]]),
  spi:poza({hy:.29,hx:-.05,hz:-.02,rz:0,px:.02,s1:.05,s1y:.95,s2:.07,s2y:1.0,n:.12,ny:.85,g:.42,gy:.4,gz:0,o:-.02,oc:0,oy:-.36,oy0:-.62,mach:.004,tem:.5,oko:.02,zre:.2,us:.2},[[.10,.012,-.115,1.3],[.075,.012,-.085,1.3],[.070,.004,.075,-.72],[.095,.010,.060,-.72]]),
  lezy:poza({hy:.30,rz:1.32,px:0,s1y:.10,s2:.0,s2y:.08,s2z:-.25,n:-.05,ny:.1,g:.15,gy:0,gz:-.55,o:-.1,oc:.03,oy:.14,mach:.10,tem:1.0,oko:.12,zre:.2},[[.150,.030,.030,.2],[.200,.022,.055,.2],[.145,.030,-.030,-.3],[.200,.020,.0,-.3]]),
  czai:poza({hy:.54,px:.10,s1:-.06,s2:.02,n:.26,g:-.20,o:-.25,oc:.02,mach:.10,tem:5.2,zre:.95,us:-.2},[[0,0,.018,0],[0,0,-.030,0],[.006,0,.040,-.30],[-.006,0,.012,-.30]]),
  je:poza({hy:.58,px:.20,s1:.02,s2:.12,n:.62,g:.34,o:-.45,oc:.10,mach:.05,oko:.65},[[.008,0,-.030,0],[-.008,0,-.030,0],[.008,0,.050,-.35],[-.008,0,.050,-.35]]),
  myje:poza({hy:.40,hz:.012,px:-.60,s1:0,s2:.22,n:.38,ny:.10,g:.62,gy:.12,o:.42,oc:-.02,oy:-.30,oy0:-.35,mach:.03,oko:.25},[[-.020,.128,-.012,1.05],[.004,0,-.050,0],[.012,-.001,.125,-.70],[-.012,-.001,.125,-.70]]),
  ciagnie:poza({hy:1.06,px:.46,s1:.04,s2:-.16,n:-.55,g:-.05,o:.95,oc:.07,mach:.10,oko:.1,zu:.0},[[0,0,.085,0],[0,0,.075,0],[0,0,-.012,0],[0,0,-.004,0]]),
  mizia:poza({hy:1.03,px:-.03,n:-.30,g:-.12,gz:.30,gy:.15,o:1.20,oc:.03,ok:.10,mach:.10,tem:2.2,oko:.08,us:.1}),
  siad_mizia:poza({hy:.40,hz:.012,px:-.66,s1:-.02,s2:.12,n:-.12,g:.26,gz:.28,o:.42,oc:-.02,oy:-.30,oy0:-.35,mach:.08,tem:1.4,oko:.06},[[-.004,0,-.052,0],[.004,0,-.052,0],[.012,-.001,.125,-.70],[-.012,-.001,.125,-.70]]),
  grzbiet:poza({hy:1.10,px:.30,s1:.42,s2:-.62,n:-.10,g:.38,o:1.15,oc:.05,mach:.06,tem:7,zre:1,ut:1,zu:.35},[[0,0,-.030,0],[0,0,-.030,0],[0,0,.035,0],[0,0,.035,0]]),
  skok:poza({hy:1.04,px:-.10,s1:-.06,s2:0,n:-.10,g:.10,o:.10,oc:.03,mach:.03,zre:.9},[[0,.060,.110,-.5],[0,.050,.095,-.5],[0,.020,-.115,1.0],[0,.030,-.100,1.0]]),
  lapa:poza({hy:.42,hz:.012,px:-.62,s1:0,s2:.20,n:.10,g:.42,o:.42,oy:-.30,oy0:-.35,mach:.16,tem:3,zre:.95,us:-.2},[[-.006,.095,.020,-.2],[.004,0,-.050,0],[.012,-.001,.125,-.70],[-.012,-.001,.125,-.70]]),
  /* na rękach: zwinięty na dłoniach, ogon zwisa */
  rece:poza({hy:.40,px:.04,s1:-.06,s2:.04,n:-.30,g:.34,o:-1.15,oc:-.09,oy:.10,mach:.12,tem:.9,oko:.6,zre:.35},[[-.012,.004,-.045,1.5],[.012,.004,-.045,1.5],[.012,-.012,.072,-.72],[-.012,-.012,.072,-.72]])};
/* chód: cztery łapy po kolei, bieg: pary łap i pracujący grzbiet; zwraca pozę do narysowania */
export function chod(kot,v,dt,c={}){const K=kot.K,bieg=v>1.5,dl=bieg?.30+.06*min(5,v):.17+.05*v;kot.krok=(kot.krok+dt*v/(dl*2*(kot.g.scale.x||1)*(K.no)))%1;const f=kot.krok,D=bieg?.40:.62,F=bieg?[.52,.62,.05,.16]:[.25,.75,0,.5],L=F.map((q,j)=>{const u=(f+q)%1,s=dl*K.no*(bieg?1:.62);if(u<D)return[0,0,s*(.5-u/D),j>1?0:0];const w=(u-D)/(1-D),e=w*w*(3-2*w);return[0,sin(PI*w)*(bieg?.052:.034)*K.no,s*(e-.5),sin(PI*w)*(j>1?.75:.95)]});
  const b=sin(f*2*PI),b2=sin(f*4*PI);return{...S0,...(bieg?{hy:.95,px:.10*b,s1:.14*b,s2:-.16*b,n:-.05-.08*b,g:.12,o:-.05,oc:.05,po:.018*max(0,sin(f*2*PI+.9)),mach:.05}:{hy:.985+.010*b2,ry:.035*b,s1y:-.03*b,s2y:-.035*b,n:-.05,g:.10+.012*b2,o:-.25,oc:.085,mach:.09,tem:1.7}),...c,L}}
