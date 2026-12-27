/* Rysuje się tylko to, co naprawdę widać. Silnik sam pomija rzeczy poza kadrem; tutaj odpadają jeszcze te, które są w kadrze, ale zasłania je dom albo
   wzgórze, a gdy ktoś stoi w domu: wszystko, czego nie widać przez okna i drzwi. Liczy to procesor tuż przed każdą klatką, więc nic nie pojawia się z opóźnieniem.
   Zasada: w razie wątpliwości rzecz się rysuje. Cienie zostają zawsze: zasłonięty dom dalej rzuca cień.
   Dom o prostej bryle zgłasza się samą obecnością w DOMY (izby.js); inne bryły: bryla({m,a,b,y0,y1}). */
import {THREE,rend,scena,kam,SW,TERU,slonce,slonceU} from './silnik.js';
import {DOMY} from './izby.js';
import {wnetrza} from './swiat.js';
const {min,max,abs,floor,ceil,hypot}=Math;
const domy=[],spis=new Map(),kula=new THREE.Sphere(),pud=new THREE.Box3(),fr=new THREE.Frustum(),mP=new THREE.Matrix4();
/* m: z układu świata do układu domu; a, b: pół szerokości i pół głębokości po obrysie; otw: dziury w ścianach [x1,z1,x2,z2,nx,nz], n na zewnątrz */
export function bryla({m,a,b,y0,y1,otw=[],wn=false}){const e=m.elements,c=new THREE.Vector3(0,0,0).applyMatrix4(m.clone().invert());domy.push({e:[...e],a,b,y0,y1,otw,wn,x:c.x,z:c.z,r:hypot(a,b),C:[0,0,0],bl:0,pary:[],w:false,od:0})}
function zDomow(){for(const n of wnetrza)if(n.bryla)bryla(n.bryla);
  for(const id in DOMY){const D=DOMY[id];if(!D.przod)continue;const o=[...D.przod.map(([x,w])=>[x-w/2-.12,D.f,x+w/2+.12,D.f,0,1]),...D.tyl.map(([x,w])=>[x-w/2-.12,-D.f,x+w/2+.12,-D.f,0,-1])];
  /* wieża z dzwonem ma u góry otwarte łuki, więc od środka niczego nie zasłania */bryla({m:D.m.clone().invert(),a:D.sz/2,b:D.f,y0:D.y,y1:D.y+D.wy,otw:o,wn:id!=='ladron'})}}
/* najniższy grunt w oczkach co 4 m: wzgórze zasłania tylko tyle, ile na pewno zasłania */
const OK=4,GX=ceil(SW.w/OK),GZ=ceil(SW.d/OK);let dol=null,gora=null;
function grunt(){const t=TERU.value?.image;if(!t)return;const n=t.width,d=t.data;dol=new Float32Array(GX*GZ).fill(1e9);gora=new Float32Array(GX*GZ).fill(-1e9);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const h=d[(j*n+i)*4],a=min(GX-1,(i+.5)/n*SW.w/OK|0),b=min(GZ-1,(j+.5)/n*SW.d/OK|0),q=b*GX+a;if(h<dol[q])dol[q]=h;if(h>gora[q])gora[q]=h}
  /* sąsiednie oczka też muszą być wysokie: skraj urwiska nie zasłania za dużo */const k=dol.slice();for(let j=0;j<GZ;j++)for(let i=0;i<GX;i++){let v=1e9;for(let b=max(0,j-1);b<=min(GZ-1,j+1);b++)for(let a=max(0,i-1);a<=min(GX-1,i+1);a++)v=min(v,k[b*GX+a]);dol[j*GX+i]=v-.35}}
const dolTu=(x,z)=>{const i=floor((x-SW.x)/OK),j=floor((z-SW.z)/OK);return i<0||j<0||i>=GX||j>=GZ?-1e9:dol[j*GX+i]};
const goraTu=(x,z)=>{const i=floor((x-SW.x)/OK),j=floor((z-SW.z)/OK);return i<0||j<0||i>=GX||j>=GZ?-1e9:gora[j*GX+i]};
/* czy promień z oka do punktu wchodzi pod ziemię, zanim do niego dojdzie */
function podZiemia(x,y,z){const p=kam.position,a=x-p.x,b=y-p.y,c=z-p.z,L=hypot(a,c),n=min(110,ceil(L/3.2));for(let i=1;i<n;i++){const t=i/n;if(p.y+b*t<dolTu(p.x+a*t,p.z+c*t))return true}return false}
/* rzeczy w scenie; ruchome też, bo pudełko liczy się od nowa, gdy zmieni się położenie */
let kiedy=0;const zle=new WeakSet(),futra=[];
function przejrzyj(){for(const o of spis.keys()){let r=o;while(r.parent)r=r.parent;if(r!==scena)spis.delete(o)}
  const f=o=>{if(o.isMesh&&o.frustumCulled&&!o.isSkinnedMesh&&!spis.has(o)&&!zle.has(o)&&o.geometry?.attributes.position){const g=o.geometry;let l=null;
      if(o.isInstancedMesh){if(o.instanceMatrix.usage!==THREE.StaticDrawUsage||o.count>40000){zle.add(o);return}if(!g.boundingBox&&g.attributes.position.array)g.computeBoundingBox();if(g.boundingBox){if(!o.boundingBox)o.computeBoundingBox();l=o.boundingBox}}
      else if(g.isInstancedBufferGeometry){zle.add(o);if(o.userData.futro)futra.push(o);return}
      else{if(!g.boundingBox&&g.attributes.position.array)g.computeBoundingBox();l=g.boundingBox}
      if(!l||l.isEmpty()){zle.add(o);return}const q={o,l,g,lod:g.userData.lod,n:0,wew:null,wer:o.isInstancedMesh?o.instanceMatrix.version:0,k:[NaN,0,0,0,0,0],b:new Float32Array(6),c:[0,0,0],r:0,pod:false,ma:0};spis.set(o,q);if(q.lod)haki(q)}
    for(const q of o.children)f(q)};f(scena)}
/* lżejsza siatka na czas jednego rysowania: ta sama bryła bywa u kilku rzeczy naraz, więc zaraz potem wraca pełna */
function haki(q){q.hak=1;const o=q.o,br=o.onBeforeRender,bs=o.onBeforeShadow,na=n=>{if(!q.lod)return;const s=q.lod.st[n];q.g.setDrawRange(s[0],s[1])};
  o.onBeforeRender=function(r,s,c,ge,m,gr){br.call(o,r,s,c,ge,m,gr);if(q.n&&c===kam)na(q.n)};o.onAfterRender=()=>na(0);
  /* piksel mapy cienia ma 2 cm, więc drobniejszych szczegółów i tak w niej nie widać; w izbie piksel jest mniejszy */o.onBeforeShadow=function(r,b,c,k,ge,m,gr){bs.call(o,r,b,c,k,ge,m,gr);na(wDomu||widac.pelne||!q.lod?q.n:max(q.lod.cien,q.n))};o.onAfterShadow=o.onAfterRender}
function pudelko(q){const e=q.o.matrixWorld.elements,k=q.k;if(q.o.geometry!==q.g){q.g=q.o.geometry;if(!q.g.boundingBox)q.g.computeBoundingBox();q.l=q.g.boundingBox;k[0]=NaN;q.n=0;q.lod=q.g.userData.lod;if(q.lod&&!q.hak)haki(q)}
  if(k[0]===e[12]&&k[1]===e[13]&&k[2]===e[14]&&k[3]===e[0]&&k[4]===e[5]&&k[5]===e[6])return;ruszone.add(q);k[0]=e[12];k[1]=e[13];k[2]=e[14];k[3]=e[0];k[4]=e[5];k[5]=e[6];
  pud.copy(q.l).applyMatrix4(q.o.matrixWorld);const {min:a,max:b}=pud,m=.12;q.b.set([a.x-m,a.y-m,a.z-m,b.x+m,b.y+m,b.z+m]);q.c[0]=(a.x+b.x)/2;q.c[1]=(a.y+b.y)/2;q.c[2]=(a.z+b.z)/2;q.r0=hypot(b.x-a.x,b.y-a.y,b.z-a.z)/2;q.r=q.r0+m*1.8;
  /* to, co leży pod ziemią (piwnica, jaskinia), widać przez właz albo otwór w skale */if(dol){q.pod=b.y<goraTu(q.c[0],q.c[2])+.3;/* cała głęboko pod ziemią, także na brzegach */q.gl=q.pod&&b.y<min(dolTu(q.c[0],q.c[2]),dolTu(a.x,a.z),dolTu(a.x,b.z),dolTu(b.x,a.z),dolTu(b.x,b.z))}
  /* rzecz, która cała mieści się w domu */q.wew=null;for(const d of domy)if(d.wn&&hypot(q.c[0]-d.x,q.c[2]-d.z)+q.r0<d.r&&a.y>d.y0-.4&&b.y<d.y1+.3){doDomu(d,q.b);let ok=true;for(let i=0;i<8;i++)if(abs(X[i])>d.a||abs(Z[i])>d.b){ok=false;break}if(ok){q.wew=d;break}}}
const X=new Float32Array(8),Y=new Float32Array(8),Z=new Float32Array(8);
const doDomu=(d,b)=>{const e=d.e;for(let i=0;i<8;i++){const x=b[i&1?3:0],y=b[i&2?4:1],z=b[i&4?5:2];X[i]=e[0]*x+e[4]*y+e[8]*z+e[12];Y[i]=y;Z[i]=e[2]*x+e[6]*y+e[10]*z+e[14]}};
/* czy cokolwiek z ośmiu rogów leży w klinie: z oka przez otwór */
const klin=(d,o)=>{const cx=d.C[0],cz=d.C[2],ax=o[0]-cx,az=o[1]-cz,bx=o[2]-cx,bz=o[3]-cz,s=ax*bz-az*bx<0?-1:1;let L=false,P=false;for(let i=0;i<8;i++){const x=X[i]-cx,z=Z[i]-cz;if((ax*z-az*x)*s>=0)L=true;if((x*bz-z*bx)*s>=0)P=true;if(L&&P)return true}return false};
function promien(d,i){/* odcinek oko–róg przechodzi przez bryłę domu, zanim dojdzie do rogu */const {C,a,b}=d;let t0=0,t1=1;for(let k=0;k<3;k++){const p=C[k],v=(k===0?X[i]:k===1?Y[i]:Z[i])-p,lo=k===0?-a+.22:k===1?d.y0-2:-b+.22,hi=k===0?a-.22:k===1?d.y1-.12:b-.22;if(abs(v)<1e-7){if(p<lo||p>hi)return false;continue}let u=(lo-p)/v,w=(hi-p)/v;if(u>w){const q=u;u=w;w=q}if(u>t0)t0=u;if(w<t1)t1=w;if(t0>=t1)return false}return true}
function zaDomem(d,b){doDomu(d,b);
  /* rzeczy w tym domu i na jego ścianach nie są za nim */let wx0=1e9,wx1=-1e9,wz0=1e9,wz1=-1e9,wy0=1e9;for(let i=0;i<8;i++){wx0=min(wx0,X[i]);wx1=max(wx1,X[i]);wz0=min(wz0,Z[i]);wz1=max(wz1,Z[i]);wy0=min(wy0,Y[i])}
  if(wx0<d.a&&wx1>-d.a&&wz0<d.b&&wz1>-d.b)return false;
  for(let i=0;i<8;i++)if(!promien(d,i))return false;for(const [p,q] of d.pary)if(klin(d,p)&&klin(d,q))return false;return true}
/* w domu: widać to, co w środku, i to, co mieści się w klinie któregoś okna albo drzwi */
function zaSciana(d,b){/* piwnicę widać przez klapę w podłodze */if(b[4]<d.y0+.3&&hypot((b[0]+b[3])/2-d.x,(b[2]+b[5])/2-d.z)<14)return false;doDomu(d,b);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<8;i++){x0=min(x0,X[i]);x1=max(x1,X[i]);z0=min(z0,Z[i]);z1=max(z1,Z[i])}if(x0<d.a+.5&&x1>-d.a-.5&&z0<d.b+.5&&z1>-d.b-.5)return false;for(const o of d.otw)if(klin(d,o))return false;return true}
const maski=[],WEJSCIE=[[52,-1,78],[52,-4,78],[49,-2,78],[55,-2,78],[52,-2,75],[52,-2,82]];let czynne=[],wDomu=null,naZew=false;
export const widac={wlacz:true,/* cienie co drugą klatkę */oszcz:true,/* następna klatka ma mieć świeże cienie (zdjęcia) */swiezo(){stare_=1e9},/* do porównań: wszystko pełne, żadnych skrótów */pelne:false,get wDomu(){return wDomu?wDomu.id||1:0},/* wysokość obrazu w pikselach */wys:900,ile:[0,0,0,0,0,0,0,0],/* cienie: ile sprawdzonych, ile pominiętych */spis,domy,
  start(){zDomow();grunt();przejrzyj();
    const r=rend.shadowMap,f=r.render;/* silnik układa listę rzeczy do narysowania, a potem rysuje cienie: wtedy zasłonięte są już z powrotem */r.render=function(l,s,c){odkryj();if(s!==scena||c!==kam)return f.call(r,l,s,c);if(!widac.wlacz||!dol||widac.pelne){stare_=1e9;return f.call(r,l,s,c)}if(!czas_na_cienie())return;rzucaja();try{f.call(r,l,s,c)}finally{odkryj()}};
    const p=scena.onBeforeRender,k=scena.onAfterRender;scena.onBeforeRender=(re,s,c,t)=>{p.call(scena,re,s,c,t);if(c===kam&&widac.wlacz)zakryj()};scena.onAfterRender=(...a)=>{odkryj();k.apply(scena,a)}},
  /* rzeczy dołożone do sceny w trakcie gry (nowe meble, ładunek) */tyk(dt){if((kiedy-=dt)<0){kiedy=2.5;przejrzyj()}},kratki:[]};
/* Cienie liczą się co drugą klatkę: są zapisane w świecie, więc to, co stoi, ma je dokładnie na swoim miejscu, także gdy się idzie i rozgląda. Częściej tylko wtedy,
   gdy różnicę dałoby się zobaczyć: ktoś blisko przesunął się o ponad centymetr, oko szybko się obróciło albo zmienił się obszar mapy */
let stare_=1e9;const ruszone=new Set(),oK={x:0,y:0,z:-1,px:0,py:0,pz:0,z0:0,fov:0,dom:null},ZAPAS=.14;
function czas_na_cienie(){const e=kam.matrixWorld.elements,p=kam.position,s=slonce.shadow.camera.right;let tak=!widac.oszcz||++stare_>1||-(e[8]*oK.x+e[9]*oK.y+e[10]*oK.z)<.9945||hypot(p.x-oK.px,p.y-oK.py,p.z-oK.pz)>.4||s!==oK.z0||kam.fov!==oK.fov||wDomu!==oK.dom;
  if(!tak)for(const q of ruszone){if(!q.o.castShadow||!q.o.visible)continue;const c=q.c,k=q.cs;if(!k){tak=true;break}const d=hypot(c[0]-p.x,c[1]-p.y,c[2]-p.z);if(d<40&&hypot(c[0]-k[0],c[1]-k[1],c[2]-k[2])>.010+.0025*d){tak=true;break}}
  widac.cieni=[(widac.cieni?.[0]||0)+(tak?1:0),(widac.cieni?.[1]||0)+1];if(!tak)return false;
  stare_=0;oK.x=-e[8];oK.y=-e[9];oK.z=-e[10];oK.px=p.x;oK.py=p.y;oK.pz=p.z;oK.z0=s;oK.fov=kam.fov;oK.dom=wDomu;for(const q of ruszone)q.cs=[q.c[0],q.c[1],q.c[2]];ruszone.clear();return true}
/* Które rzeczy rzucają cień w kadr. Cień leci od rzeczy w stronę od słońca, aż schowa się w ziemi; jeśli cała ta smuga jest poza kadrem, cienia nie widać.
   Z zamkniętego domu cień mebla też nie wychodzi, bo słońce zatrzymuje dach */
function rzucaja(){const s=slonceU.value,t=slonce.target.position,z=slonce.shadow.camera.right*1.42,I=widac.ile,P=fr.planes,p=kam.position;I[6]=I[7]=0;
  for(const q of spis.values()){const o=q.o;if(!o.castShadow||!o.visible||!o.layers.mask||q.zm)continue;const c=q.c,r=q.r0,x=c[0]-t.x,y=c[1]-t.y,v=c[2]-t.z,k=x*s.x+y*s.y+v*s.z;if(x*x+y*y+v*v-k*k>(z+r)*(z+r))continue;I[6]++;
    let precz=q.wew&&q.wew!==wDomu||r<.018||q.gl&&naZew;if(!precz){let L=2;for(;L<130;L*=1.5){if(c[1]-s.y*L+r<dolTu(c[0]-s.x*L,c[2]-s.z*L))break}const X=c[0]-s.x*L,Y=c[1]-s.y*L,Z=c[2]-s.z*L,w=r+.3,/* zapas na obrót oka, zanim cienie policzą się znowu */w1=w+ZAPAS*hypot(c[0]-p.x,c[1]-p.y,c[2]-p.z),w2=w+ZAPAS*hypot(X-p.x,Y-p.y,Z-p.z);for(let i=0;i<6;i++){const n=P[i].normal,e=P[i].constant;if(n.x*c[0]+n.y*c[1]+n.z*c[2]+e<-w1&&n.x*X+n.y*Y+n.z*Z+e<-w2){precz=true;break}}}
    if(precz){I[7]++;maski.push(o,o.layers.mask);o.layers.mask=0}}}
function odkryj(){for(let i=0;i<maski.length;i+=2)maski[i].layers.mask=maski[i+1];maski.length=0}
function przygotuj(){const p=kam.position;czynne=[];wDomu=null;for(const d of domy){const e=d.e,C=d.C;C[0]=e[0]*p.x+e[4]*p.y+e[8]*p.z+e[12];C[1]=p.y;C[2]=e[2]*p.x+e[6]*p.y+e[10]*p.z+e[14];d.od=hypot(p.x-d.x,p.z-d.z);
    const ax=abs(C[0]),az=abs(C[2]);if(ax<d.a+.05&&az<d.b+.05){if(p.y>d.y0-.2&&p.y<d.y1+.6&&d.wn&&ax<d.a-.32&&az<d.b-.32)wDomu=d;continue}
    if(d.od>170)continue;kula.center.set(d.x,(d.y0+d.y1)/2,d.z);kula.radius=d.r+d.y1-d.y0;if(!fr.intersectsSphere(kula))continue;d.bl=d.r/d.od;czynne.push(d);
    /* na wylot: okno od strony oka i dziura po drugiej stronie, przez którą widać dalej */d.pary=[];const pr=d.otw.filter(o=>(C[0]-o[0])*o[4]+(C[2]-o[1])*o[5]>0),ty=d.otw.filter(o=>(C[0]-o[0])*o[4]+(C[2]-o[1])*o[5]<=0);
    for(const a of pr)for(const b of ty){for(let i=0;i<8;i++){const s=i&1;X[i]=s?b[0]:b[2];Z[i]=s?b[1]:b[3]}if(klin(d,a))d.pary.push([a,b])}}
  czynne.sort((a,b)=>b.bl-a.bl);if(czynne.length>9)czynne.length=9}
function zakryj(){if(!dol)return;const p=kam.position,I=widac.ile;I.fill(0);const drobne=Math.tan(kam.fov*Math.PI/360)/widac.wys*1.5;/* przy zbliżeniu aparatem próg się odsuwa */const lup=min(6,.6/Math.tan(kam.fov*Math.PI/360)),ost=lup*min(1.5,max(.75,widac.wys/1080));mP.multiplyMatrices(kam.projectionMatrix,kam.matrixWorldInverse);fr.setFromProjectionMatrix(mP);przygotuj();const wGorze=p.y>dolTu(p.x,p.z)+.3||dolTu(p.x,p.z)<-1e8;
  /* podziemia widać z powierzchni tylko przez wejście do jaskini w leju przy jeziorku, i to z bliska */naZew=wGorze&&!wDomu&&!widac.pelne;let otwor=false;if(naZew)for(const [x,y,z] of WEJSCIE)if(!podZiemia(x,y,z)){otwor=true;break}
  for(const f of widac.kratki)f(fr,p,wDomu);
  /* włoski sierści widać tylko z bliska albo przez aparat */for(const o of futra){const e=o.matrixWorld.elements;if(o.visible&&hypot(e[12]-p.x,e[13]-p.y,e[14]-p.z)>14*lup){maski.push(o,o.layers.mask);o.layers.mask=0}}
  for(const q of spis.values()){const o=q.o;if(!o.visible||!o.layers.mask)continue;if(q.wer&&o.instanceMatrix.version!==q.wer&&!q.zm){q.zm=1;continue}if(q.zm)continue;
    pudelko(q);const b=q.b;if(q.lod){const x=max(b[0]-p.x,0,p.x-b[3]),y=max(b[1]-p.y,0,p.y-b[4]),z=max(b[2]-p.z,0,p.z-b[5]),d=hypot(x,y,z)/ost,P=q.lod.progi;let n=0;if(!widac.pelne)while(n<P.length&&d>P[n])n++;q.n=n;if(n)I[5]++}if(q.r>95||p.x>b[0]-.5&&p.x<b[3]+.5&&p.z>b[2]-.5&&p.z<b[5]+.5&&p.y>b[1]-.5&&p.y<b[4]+.5)continue;
    kula.center.set(q.c[0],q.c[1],q.c[2]);kula.radius=q.r;if(!fr.intersectsSphere(kula))continue;I[0]++;let z=0;if(q.gl&&naZew&&!otwor&&hypot(q.c[0]-p.x,q.c[2]-p.z)-q.r>26){I[3]++;maski.push(o,o.layers.mask);o.layers.mask=0;continue}/* mniejsze niż półtora piksela */if(q.r0<drobne*(hypot(q.c[0]-p.x,q.c[1]-p.y,q.c[2]-p.z)-q.r)){I[4]++;maski.push(o,o.layers.mask);o.layers.mask=0;continue}
    if(wDomu){if(zaSciana(wDomu,b))z=1}else if(q.wew&&!widac.pelne){const d=q.wew;doDomu(d,b);z=1;for(const o of d.otw)if((d.C[0]-o[0])*o[4]+(d.C[2]-o[1])*o[5]>0&&klin(d,o)){z=0;break}}
    if(!z)for(const d of czynne){if(d.od-d.r>hypot(q.c[0]-p.x,q.c[2]-p.z)+q.r)continue;if(zaDomem(d,b)){z=2;break}}
    if(!z&&wGorze&&!q.pod){const L=hypot(q.c[0]-p.x,q.c[2]-p.z);if(L-q.r>14){const x=b[3]-b[0],w=b[5]-b[2],n=max(x,w)>24?5:max(x,w)>6?3:2;z=3;petla:for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(!podZiemia(b[0]+x*i/(n-1),b[4],b[2]+w*j/(n-1))){z=0;break petla}}}
    if(z){I[z]++;maski.push(o,o.layers.mask);o.layers.mask=0}}}
/* trawa rośnie wokół patrzącej osoby na płytkach, które się zawijają: każda krata ma w świecie jedno miejsce albo dwa, gdy przecina ją brzeg */
export function kratyTrawy(T){const {S,KR,kraty,krople}=T,w=S/KR,os=(c,s)=>{/* kawałki kraty na jednej osi */const l=[],a=s-S/2,b=s+S/2;if(!(b>a))return l;const c0=c*w-S/2;/* tak samo liczy shader trawy */for(let k=floor((a-c0-w)/S);;k++){const u=c0+k*S;if(u>=b)break;const x=max(u,a),y=min(u+w,b);if(y>x+.01)l.push([x,y])}return l};
  widac.kratki.push((fr,p)=>{for(let i=0;i<KR;i++){const X=os(i,p.x);for(let j=0;j<KR;j++){const n=i*KR+j,Z=os(j,p.z);let v=false,bl=99;for(const [a,b] of X)for(const [c,d] of Z){const dx=max(a-p.x,0,p.x-b),dz=max(c-p.z,0,p.z-d),o=hypot(dx,dz);if(o>S*.5)continue;let lo=1e9,hi=-1e9;for(let x=a;;x=min(b,x+OK)){for(let z=c;;z=min(d,z+OK)){const g=dolTu(x,z),h=goraTu(x,z);if(h>-1e8){lo=min(lo,g);hi=max(hi,h)}if(z>=d)break}if(x>=b)break}if(hi<-1e8)continue;pud.min.set(a-.4,lo-.5,c-.4);pud.max.set(b+.4,hi+1.4,d+.4);if(fr.intersectsBox(pud)){v=true;bl=min(bl,o)}}
      kraty[n].visible=v;krople[n].visible=v&&bl<9}}})}
