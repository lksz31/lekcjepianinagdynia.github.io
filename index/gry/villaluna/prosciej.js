/* Uproszczona postać gęstej siatki na daleko. Wierzchołki, które leżą w tym samym oczku kratki i mają podobny kierunek i barwę, zastępuje jeden z nich,
   a trójkąty, które się przez to złożyły, odpadają. Zostają te same wierzchołki, dochodzi tylko krótka druga lista trójkątów na końcu indeksu.
   Zwraca {ix, bliz, dal}: wspólny indeks i ile jego pozycji należy do pełnej i do uproszczonej siatki, albo null, gdy się nie opłaca. */
export const OCZKO=.12,DALEKO=60;
export function uprosc(p,nb,ix,n){const m=ix?ix.length:n,rep=new Uint32Array(n),mapa=new Map();let a=1e9,b=1e9,c=1e9;for(let i=0;i<n*3;i+=3){if(p[i]<a)a=p[i];if(p[i+1]<b)b=p[i+1];if(p[i+2]<c)c=p[i+2]}
  for(let i=0;i<n;i++){const j=i*3,h=i*6,X=Math.abs(nb[h]),Y=Math.abs(nb[h+1]),Z=Math.abs(nb[h+2]),os=X>Y?X>Z?nb[h]>0?0:1:nb[h+2]>0?4:5:Y>Z?nb[h+1]>0?2:3:nb[h+2]>0?4:5;
    const k=((((p[j]-a)/OCZKO|0)*2048+((p[j+1]-b)/OCZKO|0))*2048+((p[j+2]-c)/OCZKO|0))*512+((nb[h+3]>>13)&3)*128+((nb[h+4]>>13)&3)*32+((nb[h+5]>>13)&3)*8+os;const r=mapa.get(k);if(r===undefined){mapa.set(k,i);rep[i]=i}else rep[i]=r}
  const dal=[];for(let i=0;i<m;i+=3){const x=rep[ix?ix[i]:i],y=rep[ix?ix[i+1]:i+1],z=rep[ix?ix[i+2]:i+2];if(x!==y&&y!==z&&x!==z)dal.push(x,y,z)}
  if(dal.length>m*.62)return null;const w=new(n>65535?Uint32Array:Uint16Array)(m+dal.length);if(ix)w.set(ix);else for(let i=0;i<m;i++)w[i]=i;w.set(dal,m);return{ix:w,bliz:m,dal:dal.length}}
