/* Lżejsze postacie gęstej siatki. Wierzchołki, które leżą w tym samym oczku kratki i mają podobny kierunek i barwę, zastępuje jeden z nich, a trójkąty,
   które się przez to złożyły, odpadają. Zostają te same wierzchołki, dochodzą tylko krótsze listy trójkątów na końcu indeksu. Cienki pręt zostaje prętem
   o czterech bokach, kulka ośmiościanem, więc nic nie znika. Wybiera między nimi widac.js: z bliska zawsze pełna siatka.
   Geometria dostaje w userData.lod: st: [[od, ile], …] w indeksie (najpierw pełna), progi: od ilu metrów każda następna, cien: którą rysować do cieni.
   Oczko w metrach powinno mieć najwyżej półtora punktu ekranu, czyli ok. próg/540; rzecz wielkości dłoni ma własne, bliższe progi. */
import * as THREE from 'three';
export const JAK={oczka:[.045,.12],progi:[24,60]};
const DO_CIENI=.05;/* punkt mapy cienia ma ok. 2 cm */
const lod=(st,j)=>({st,progi:j.progi,cien:j.oczka.reduce((a,o,i)=>o<=DO_CIENI?i+1:a,0)});
/* p: pozycje; os(i): 0–5, w którą stronę patrzy powierzchnia; barwa(i): 0–63; ix: indeks albo null; n: ile wierzchołków */
function zloz(p,ix,m0,ile,os,barwa,oczko,n,a,b,c){
  let q=1;while(q<ile*1.4)q*=2;const kl=new Float64Array(q).fill(-1),wa=new Int32Array(q),rep=new Int32Array(n).fill(-1),o=1/oczko,w=[];
  const r=i=>{let v=rep[i];if(v>=0)return v;const X=(p[i*3]-a)*o|0,Y=(p[i*3+1]-b)*o|0,Z=(p[i*3+2]-c)*o|0,E=barwa(i)*8+os(i),k=((X*8192+Y)*8192+Z)*512+E;let h=(Math.imul(X,73856093)^Math.imul(Y,19349663)^Math.imul(Z,83492791)^Math.imul(E,39916801))>>>0;h=(h^h>>>15)&q-1;while(kl[h]!==-1){if(kl[h]===k)return rep[i]=wa[h];h=h+1&q-1}kl[h]=k;wa[h]=i;return rep[i]=i};
  for(let i=m0;i<m0+ile;i+=3){const x=r(ix?ix[i]:i),y=r(ix?ix[i+1]:i+1),z=r(ix?ix[i+2]:i+2);if(x!==y&&y!==z&&x!==z)w.push(x,y,z)}return w}
function stopnie(p,ix,n,os,barwa,oczka){const m=ix?ix.length:n;let a=1e9,b=1e9,c=1e9;for(let i=0;i<n*3;i+=3){if(p[i]<a)a=p[i];if(p[i+1]<b)b=p[i+1];if(p[i+2]<c)c=p[i+2]}
  const st=[[0,m]],l=[];let t=ix,ile=m,od=m;for(const o of oczka){const w=zloz(p,t,0,ile,os,barwa,o,n,a,b,c);if(w.length>ile*.72){st.push(st.at(-1));continue}st.push([od,w.length]);l.push(w);od+=w.length;t=w;ile=w.length}
  if(!l.length)return null;const w=new(n>65535?Uint32Array:Uint16Array)(od);if(ix)w.set(ix);else for(let i=0;i<m;i++)w[i]=i;let j=m;for(const q of l){w.set(q,j);j+=q.length}return{ix:w,st}}
const strona=(x,y,z)=>{const X=Math.abs(x),Y=Math.abs(y),Z=Math.abs(z);return X>Y?X>Z?x>0?0:1:z>0?4:5:Y>Z?y>0?2:3:z>0?4:5};
/* siatka z silnik.js: normalna i barwa w jednej tablicy po 16 bitów */
export const uprosc=(p,nb,ix,n,j=JAK)=>{const D=stopnie(p,ix,n,i=>strona(nb[i*6],nb[i*6+1],nb[i*6+2]),i=>((nb[i*6+3]>>13)&3)*16+((nb[i*6+4]>>13)&3)*4+((nb[i*6+5]>>13)&3),j.oczka);return D&&{ix:D.ix,lod:lod(D.st,j)}};
/* dowolna gotowa bryła, na przykład ciało postaci; skala: ile metrów ma jej jednostka */
export function lzej(g,skala=1,j=JAK){const P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,p=P.array,n=P.count,k=v=>v<.12?0:v<.3?1:v<.6?2:3;if(P.isInterleavedBufferAttribute||g.userData.lod)return g;
  const D=stopnie(p,g.index?.array,n,N?i=>strona(N.getX(i),N.getY(i),N.getZ(i)):()=>0,C?i=>k(C.getX(i))*16+k(C.getY(i))*4+k(C.getZ(i)):()=>0,j.oczka.map(o=>o/skala));if(D){g.setIndex(new THREE.BufferAttribute(D.ix,1));g.userData.lod=lod(D.st,j);g.setDrawRange(...D.st[0])}return g}
