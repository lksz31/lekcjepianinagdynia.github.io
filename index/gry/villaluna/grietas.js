/* Woda ze szczelin: deszcz wsiąka na łące, idzie warstwami skały i wychodzi w kilku miejscach w ścianach kanionu. Każda strużka spływa tak,
   jak każe jej skała: po stromym prosto w dół, po półce szuka krawędzi, a na dnie dochodzi do rzeki. Dookoła skała jest ciemna od wilgoci, rośnie mech i paprocie. */
import * as X from './silnik.js';
import {ziemia} from './swiat.js';
import {kepy,kepa,paproc} from './krasowe.js';
import {mokroD} from './dorzecze.js';
const {THREE,V,rng,scena,mat,cele,dotyk,mix,gl}=X,{sin,cos,PI,hypot,min,max,abs,atan2,sqrt}=Math;
/* [z, strona (−1 od wsi, 1 od młyna), wysokość wypływu, ile wody] */
const SKAD=[[14,-1,-4.6,.8],[22,1,-7.5,1],[48,1,-5.2,.9],[60,1,-10.4,.7],[97,-1,-6.2,1],[104,1,-8,.8],[76,-1,-7.6,.7]];
export const STRUZKI=[];
/* droga wody: od wypływu po największym spadku */
function tor(z0,s,y0){const os=X.srodekKan(z0);let x=os+s*46;while(abs(x-os)>4&&ziemia(x,z0)>y0)x-=s*.12;let z=z0,u=-s,v=0,d=0;const l=[[x,ziemia(x,z),z,0]];
  for(let i=0;i<620;i++){const e=.35,gx=(ziemia(x+e,z)-ziemia(x-e,z))/(2*e),gz=(ziemia(x,z+e)-ziemia(x,z-e))/(2*e),g=hypot(gx,gz),k=X.srodekRzeki(z)-x,kr=k>0?1:-1;/* na płaskim ciągnie ją ku rzece, z lekkim krążeniem */
    let a=-gx*1.0+kr*.16,b=-gz*1.0+mix(.13,.42*g,gl(.6,1.6,g))*(sin(d*.55+z0)+.6*sin(d*1.45+z0*2));const n=hypot(a,b)||1;a/=n;b/=n;const q=g>.8?.55:.16;u=mix(u,a,q);v=mix(v,b,q);const m=hypot(u,v)||1;u/=m;v/=m;const kk=.24/sqrt(1+g*g);x+=u*max(.07,kk);z+=v*max(.07,kk);
    const y=ziemia(x,z),p=l.at(-1);d+=hypot(x-p[0],y-p[1],z-p[2]);l.push([x,y,z,d]);if(y<X.lustroRzeki(z)-.10||mokroD(x,z)<-.2)break}
  return l}
/* wstęga przyklejona do skały; pol – pół szerokości, bok – przesunięcie w bok, od – odsunięcie od ściany */
function wstega(l,pol,od,{kol,bok=()=>0,sz=4}={}){const p=[],n=[],a=[],c=[],ix=[],N=V(),T=V(),B=V();
  l.forEach((q,i)=>{const o=l[max(0,i-3)],e=l[min(l.length-1,i+3)];T.set(e[0]-o[0],e[1]-o[1],e[2]-o[2]).normalize();const h=.3;N.set(-(ziemia(q[0]+h,q[2])-ziemia(q[0]-h,q[2])),2*h,-(ziemia(q[0],q[2]+h)-ziemia(q[0],q[2]-h))).normalize();B.crossVectors(T,N).normalize();const sp=gl(.05,.9,-T.y),W=pol(q,i),b=bok(q,i),O=od(q);
    for(let j=0;j<=sz;j++){const t=j/sz*2-1,m=t*W+b,X0=q[0]+B.x*m,Z0=q[2]+B.z*m;/* boki leżą na skale, a nie w powietrzu */const y=mix(q[1]+B.y*m,ziemia(X0,Z0),N.y>.55?1:.35);p.push(X0+N.x*O,y+N.y*O+.004,Z0+N.z*O);n.push(N.x,N.y,N.z);if(kol)c.push(...kol(q,t,W));else a.push(t,q[3],sp);if(i&&j){const g=i*(sz+1)+j,b=g-sz-1;ix.push(b-1,b,g-1,b,g,g-1)}}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));if(kol)g.setAttribute('color',new THREE.Float32BufferAttribute(c,4));else g.setAttribute('aP',new THREE.Float32BufferAttribute(a,3));g.setIndex(ix);return g}
/* o ile w poziomie (w stronę od skały) trzeba się przesunąć z (px,pz), żeby stać na ścianie na wysokości h */
function doSciany(px,pz,ox,oz,h){let a=-3,b=3;for(let i=0;i<14;i++){const m=(a+b)/2;if(ziemia(px+ox*m,pz+oz*m)>h)a=m;else b=m}return(a+b)/2}
/* szczelina wzdłuż warstwy: górna ława wystaje jak brew, pod nią ciemna wnęka, dolny próg wygładziła woda; barwy i warstwy te same co na ścianie, a brzegi łagodnie w nią wchodzą */
function szczelina(x,y,z,ry,ile,nr){const U=2.5*ile,A=dotyk?36:64,B=dotyk?34:58,ox=sin(ry),oz=cos(ry),p=[],c=[],u_=[],ix=[],K=new THREE.Color(),M=new THREE.Color(.34,.50,.12);
  for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const u=(i/A*2-1)*U,v=mix(-1.35,1.75,j/B)*ile,f=X.fbm(u/5+nr*.37+.5,v/5+.5,9,4,83)-.5,f2=X.fbm(u/2.4+nr*.21+.5,v/9+.5,12,3,29),vc=.07*sin(u*2.1+nr)+.05*u*(nr%3-1)+f*.20,
      ro=hypot(u/U,v/(v>0?1.75*ile:1.35*ile))+f*.45,bl=gl(.98,.30,ro),th=.17*ile*max(0,1-Math.pow(abs(u)/(U*.44),2)*(.7+f2*.7)),h=v-vc,otw=gl(.52*U,.30*U,abs(u));
    let d;if(h>th)d=(.52*Math.exp(-(h-th)*1.5)+f*.34)*mix(.35,1,otw);else if(h>-th)d=mix(.30,.03,gl(0,.05,th-abs(h)));else d=(.24*Math.exp((h+th)*2.2)+f*.22)*mix(.35,1,otw);d=d*bl-.13*(1-bl);
    const px=x+oz*u,pz=z-ox*u,hh=y+.12+v,s=doSciany(px,pz,ox,oz,hh)+d;p.push(px+ox*s,hh,pz+oz*s);u_.push(u*.22+nr*.3,v*.22);
    K.setRGB(1.12,1,.86).multiplyScalar(mix(1,.80+f2*.42,bl));const srod=gl(.45*U,.1,abs(u));if(h<th)K.multiplyScalar(mix(1,.50,srod*gl(-1.2,-.1,h)));if(abs(h)<=th)K.multiplyScalar(mix(.5,.08,gl(0,.05,th-abs(h))));K.lerp(M,gl(.50,.62,f2+.10*srod)*gl(.45,.05,abs(h-th))*.75*srod);c.push(K.r,K.g,K.b)}
  for(let j=1;j<=B;j++)for(let i=1;i<=A;i++){const q=j*(A+1)+i,b=q-A-1;ix.push(b-1,b,q-1,b,q,q-1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u_,2));g.setIndex(ix);g.computeVertexNormals();return g}
/* wszystkie siatki jednego rodzaju w jedną, żeby karta graficzna rysowała je za jednym razem */
function razem(l){const g=new THREE.BufferGeometry(),ix=[];let n=0;for(const q of l){for(const i of q.index.array)ix.push(i+n);n+=q.attributes.position.count}for(const k in l[0].attributes){const a=new Float32Array(l.reduce((s,q)=>s+q.attributes[k].array.length,0));let i=0;for(const q of l){a.set(q.attributes[k].array,i);i+=q.attributes[k].array.length}g.setAttribute(k,new THREE.BufferAttribute(a,l[0].attributes[k].itemSize))}g.setIndex(ix);return g}
export function grietas(){const skaly=[],slady=[],wody=[],r=rng(71071),pr=[],mo=[],mokra=X.wstrzyk(new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,roughness:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide,forceSinglePass:true}),
  /* na krawędzi bardzo wąskiego trójkąta barwa i krycie potrafią wyjść daleko poza 0–1: jeden taki punkt dawał przy wejściu do jaskini jasny kwadrat */
  s=>{s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor=dot(gl_FragColor,vec4(1.))<60.?vec4(max(gl_FragColor.rgb,0.),clamp(gl_FragColor.a,0.,1.)):vec4(0.);')});
  SKAD.forEach(([z0,s,y0,ile],nr)=>{const l=tor(z0,s,y0),[x,y,z]=l[0],D=l.at(-1)[3],nx=ziemia(x+.4,z)-ziemia(x-.4,z),ry=atan2(-nx,-(ziemia(x,z+.4)-ziemia(x,z-.4)));STRUZKI.push({x,y,z,l,ile});skaly.push(szczelina(x,y,z,ry,ile,nr));
    /* woda zaczyna się w głębi szczeliny i przelewa przez jej próg */for(const h of[.05,.12]){const k=doSciany(x,z,sin(ry),cos(ry),y+h);l.unshift([x+sin(ry)*k,y+h,z+cos(ry)*k,-h])}const prog=q=>.27*ile*gl(1.3,.25,q[3])*gl(-.16,-.02,q[3]);
    const strom=i=>{const o=l[max(0,i-3)],e=l[min(l.length-1,i+3)];return(o[1]-e[1])/((e[3]-o[3])||1)};
    /* mokra skała: zacieki, które się rozchodzą i schodzą, ciemne w środku, z nalotem glonów */
    const sz=dotyk?10:18;slady.push(wstega(l,q=>ile*(.65+1.25*X.fbm(q[3]/16+nr*.31,.4,9,3,37))*gl(-1.2,1.6,q[3])*mix(1,.55,gl(D*.6,D,q[3])),q=>.028+prog(q),{sz,kol:(q,t,W)=>{const f=X.fbm(t*W/3.2+nr*.27+.5,q[3]/30+.2,14,3,41),f2=X.fbm(t*W/6+.3,q[3]/9+nr*.2,11,3,53),e=gl(1,.55,abs(t))*gl(.30,.56,f+.34*(1-abs(t)))*gl(D,D-1.5,q[3])*gl(-.1,.9,q[3]),z=gl(.52,.68,f2)*.8;return[mix(.17,.10,z)*(.7+f*.6),mix(.155,.135,z)*(.7+f*.6),mix(.13,.05,z),.72*e]}}));
    /* woda: jedna główna strużka i dwie cieńsze, które odchodzą od niej i wracają; na półkach zbierają się w jedną */
    [[0,1,0],[.34,.55,2.1],[-.42,.5,4.4]].forEach(([b,g,fz])=>{wody.push(wstega(l,(q,i)=>ile*g*(mix(.21,.085,gl(.2,.9,strom(i)))*(1+.45*sin(q[3]*1.3+fz+nr))+.12*gl(D*.6,D,q[3])),q=>.045+fz*.002+prog(q),{bok:(q,i)=>ile*(b*gl(.2,1.8,q[3])*(.55+.75*sin(q[3]*.42+fz+nr))+.10*sin(q[3]*1.1+fz*2+nr)+.05*sin(q[3]*3.1+fz))*mix(.25,1,gl(.25,.8,strom(i)))*gl(D,D*.7,q[3])}))});
    /* zieleń w kępach: gęsto pod okapem szczeliny i tam, gdzie woda zatrzymuje się na półce */
    const pol=l.map((_,i)=>i).filter(i=>i>4&&strom(i)<.62&&i<l.length*.9),kepki=[[0,.9,dotyk?6:13]];for(let k=0;k<4&&pol.length;k++)kepki.push([pol[r()*pol.length|0],.75,dotyk?5:11]);for(let k=0;k<2;k++)kepki.push([l.length*(.25+r()*.5)|0,.4,dotyk?2:4]);
    for(const [i0,R,n] of kepki)for(let k=0;k<n;k++){const q=l[min(l.length-1,max(0,i0+((r()-.5)*7|0)))],o=l[max(0,l.indexOf(q)-3)],t=(r()+r()-1)*R*ile*1.5,dx=i0?q[0]-o[0]:-sin(ry),dz=i0?q[2]-o[2]:-cos(ry),h=hypot(dx,dz)||1,a=q[0]-dz/h*t,b=q[2]+dx/h*t,yy=ziemia(a,b),st=hypot(ziemia(a+.3,b)-ziemia(a-.3,b),ziemia(a,b+.3)-ziemia(a,b-.3))/.6;if(yy<X.lustroRzeki(b)+.1||abs(t)<.10&&i0)continue;(r()<(st>1.2?.75:.4)?pr:mo).push([a,yy-.06,b,r()*6,.35+r()*r()*.75,.68+r()*.5])}
    const c=l[min(l.length-1,l.length*.35|0)],c2=l[min(l.length-1,l.length*.75|0)],A=(es,pl,q,R,dal)=>cele.push({es,pl,p:V(q[0],q[1]+.1,q[2]),r:R,q:V(q[0]-s*.3,q[1]+.4,q[2]),dal});A('la grieta','szczelina w skale',l[0],.5,34);A('el hilo de agua','strużka wody',c,.7,46);if(nr%2)A('el hilo de agua','strużka wody',c2,.7,30)});
  {const D=(g,m,o,c)=>{const q=new THREE.Mesh(razem(g),m);q.renderOrder=o;q.receiveShadow=true;q.castShadow=c;scena.add(q)};D(skaly,mat.teren,0,true);D(slady,mokra,0,false);D(wody,mat.potok,1,false)}
  if(pr.length)kepy(pr,paproc(r),0xffffff,.101);if(mo.length)kepy(mo,kepa(r,13,.32,.008,0,0x3f6420,0x8fb04a),0xffffff,.161)}
/* cichy szmer z bliska: [siła, częstotliwość filtra] */
export function szumSzczelin(p){let s=0;for(const q of STRUZKI){if(abs(q.x-p.x)>30||abs(q.z-p.z)>14)continue;for(let i=0;i<q.l.length;i+=6){const e=q.l[i],d=hypot(e[0]-p.x,(e[1]-p.y)*.7,e[2]-p.z);if(d<9)s=max(s,gl(9,1,d)*.020*q.ile)}}return s}
