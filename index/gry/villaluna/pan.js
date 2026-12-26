/* Chleb: bochenek, bagietka i bułka. Nacięcia są w samej skórce: rozchylone, z jasnym miąższem w środku i przypieczonym brzegiem.
   Kształt jest liczony raz na rodzaj, a kolory siedzą w wierzchołkach. */
import * as X from './silnik.js';
const {THREE,rng,kl}=X,{sin,cos,PI,abs,min,max,pow,sqrt,hypot,sign}=Math,gl=(a,b,x)=>{const u=kl((x-a)/(b-a),0,1);return u*u*(3-2*u)};
const RODZ={
  /* a, b, c: połowa długości, wysokość nad spodem, połowa szerokości; t: jak tępe są końce; n: ile nacięć, kat: kąt do osi chleba,
     L i s: połowa długości i szerokości nacięcia, od: rozstaw na długości; sk: skórka z boku i na wierzchu */
  barra:{a:.180,b:.062,c:.045,t:.62,n:4,kat:.80,L:.042,s:.0085,od:.225,sk:[0xd39a50,0xa9622a],m:.10,N:58,M:22},
  hogaza:{a:.150,b:.105,c:.120,t:.50,n:3,kat:1.36,L:.082,s:.0115,od:.17,sk:[0xc98a48,0x97552a],m:.34,N:46,M:28},
  pan:{a:.170,b:.110,c:.092,t:.50,n:3,kat:1.02,L:.066,s:.0110,od:.21,sk:[0xce9048,0x9c5a2a],m:.24,N:46,M:26},
  bollo:{a:.058,b:.060,c:.052,t:.50,n:1,kat:.12,L:.040,s:.0065,od:0,sk:[0xdca25a,0xb26c30],m:.18,N:24,M:16}};
const gotowe={};
export function pan(rodzaj,nr=0){const kk=rodzaj+nr%3;if(gotowe[kk])return gotowe[kk];
  const o=RODZ[rodzaj],r=rng(9041+nr%3*77+rodzaj.length*13),f=[r()*6,r()*6,r()*6],P=[],K=[],U=[],I=[],{N,M}=o,c=new THREE.Color(),bok=new THREE.Color(o.sk[0]),gora=new THREE.Color(o.sk[1]),mia=new THREE.Color(0xf0d6a0),jas=new THREE.Color(0xf7e8c6),brz=new THREE.Color(0x74401e),maka=new THREE.Color(0xf3ead6);
  const ciecia=Array.from({length:o.n},(_,i)=>{const x=(i-(o.n-1)/2)*o.od*2*o.a*(.97+.06*r()),k=o.kat,L=o.L*(.92+.16*r())*(o.n>2&&(i===0||i===o.n-1)?.86:1);return{x,z:(r()-.5)*.006,c:cos(k),s:sin(k),L}});
  for(let i=0;i<=N;i++){const u=-cos(i/N*PI),R=pow(max(0,1-u*u),o.t);
    for(let j=0;j<M;j++){const a=j/M*2*PI,sa=sin(a),ca=cos(a),fa=1+.035*sin(u*5+f[0])*sin(a*2+f[1])+.02*sin(u*11+a*3+f[2]);
      /* siatka jest skośna, tak jak nacięcia, więc ich brzegi nie są ząbkowane */const u1=kl(u+(o.kat>.3?cos(o.kat)/sin(o.kat):0)*sa*R*o.c/o.a*(1-u*u),-1,1),R1=pow(max(0,1-u1*u1),o.t);
      let x=u1*o.a,z=sa*R1*o.c*fa,y=ca>0?ca*R1*o.b*.80*fa+o.b*.20*min(1,R1*2):o.b*.20*min(1,R1*2)*(1-pow(-ca,.55));
      const wierzch=gl(.05,.9,ca)*min(1,R1*1.4);let ot=0,ra=0;
      if(ca>0)for(const q of ciecia){const dx=x-q.x,dz=z-q.z,w=dx*q.c+dz*q.s,p=-dx*q.s+dz*q.c,e=1-(w/q.L)*(w/q.L);if(e<=0){continue}const s=o.s*sqrt(e),d=p/s;ot=max(ot,gl(1.05,.55,abs(d))*min(1,e*3));/* po jednej stronie skórka odstaje bardziej */ra=max(ra,gl(2.1,1.15,abs(d))*(1-gl(1.15,.75,abs(d)))*min(1,e*2.2)*(d>0?1:.55))}
      y+=(ra*.075-ot*.085)*o.b;P.push(x,y,z);U.push(u*.5,a/6.28);
      c.copy(bok).lerp(gora,wierzch*(.72+.28*sin(u*7+a*2+f[1])));if(ca<-.2)c.lerp(gora,.35);c.lerp(maka,o.m*gl(.25,.95,sin(u*9+f[0])*sin(a*4+u*5+f[2])*.5+.5)*wierzch*.8);c.lerp(brz,ra*.62);c.lerp(mia,ot*.95);c.lerp(jas,ot*ot*.45);K.push(c.r,c.g,c.b)}}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*M+j,b=i*M+(j+1)%M;I.push(a,b,a+M,b,b+M,a+M)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  return gotowe[kk]=g}
/* spód chleba leży w punkcie (x,y,z); s: wielkość */
export const chleb=(rodzaj,x=0,y=0,z=0,ry=0,s=1,nr=0,rx=0,rz=0)=>X.daj('kolor',pan(rodzaj,nr),x,y,z,ry,rx,rz,null,s);
