/* Okiennice domów, do których się wchodzi: skrzydła na zawiasach, które gospodarz zamyka na noc i otwiera rano własnymi rękami. */
import * as X from './silnik.js';
import {DOMY} from './izby.js';
const {THREE,V,macierz,daj,grupa,klocek,walec,scena,kl}=X,{sin,cos,PI,min,max,abs,hypot,atan2}=Math;
const A=.95,B=1.35,ZX=.60,ZZ=.118,SZ=.592,H=B+.04;let siatki=null;const _m=new THREE.Matrix4(),okna={},/* dom cioci nie należy do izby.js, więc niesie swój opis ze sobą */dom=o=>o.D||DOMY[o.id];
const skrzydlo=e=>{const g=grupa(()=>{daj('gladki',klocek(SZ,H,.036,1.4),e*SZ/2,0,0,0,0,0,0xf4f4f4);for(const s of [-1,1]){for(let i=0;i<9;i++)daj('gladki',klocek(SZ-.11,.034,.022),e*SZ/2,-B/2+.16+i*(B-.3)/8,s*.022,0,s*.5,0,0xdcdcdc);for(const x of [.026,SZ-.026])daj('gladki',klocek(.05,H,.012),e*x,0,s*.022,0,0,0,0xffffff);for(const y of [-1,1])daj('gladki',klocek(SZ,.06,.012),e*SZ/2,y*(H/2-.03),s*.022,0,0,0,0xffffff)}});return g.children[0]};
export function buduj(){const l=X.OKIENNICE;if(!l.length)return;siatki=[1,-1].map(e=>{const s=skrzydlo(e),m=new THREE.InstancedMesh(s.geometry,s.material,l.length);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scena.add(m);return m});
  l.forEach((o,i)=>{const D=dom(o),p=V(0,0,0).applyMatrix4(o.m).applyMatrix4(D.m.clone().invert()),q=Object.assign(o,{i,x:p.x,y:p.y,z:p.z,przod:p.z>0,dol:p.y<3,kat:[0,0],luz:i%2?.045:-.035});(okna[o.id]??=[]).push(q);const k=new THREE.Color(o.kol);for(const m of siatki)m.setColorAt(i,k);for(const j of [0,1])poloz(q,j)});for(const m of siatki)m.instanceMatrix.needsUpdate=true}
/* kąt 0: skrzydło przy ścianie, 1: zamknięte. j=0 prawe, 1 lewe (patrząc z domu na zewnątrz) */
const alfa=(o,j)=>o.luz+(PI-.012*(j?1:-1)-o.luz)*o.kat[j];
export function poloz(o,j,kat){if(kat!==undefined)o.kat[j]=kat;const e=j?-1:1;_m.copy(o.m).multiply(macierz(e*ZX,0,ZZ,-e*alfa(o,j)));siatki[j].setMatrixAt(o.i,_m);siatki[j].instanceMatrix.needsUpdate=true;const w=dom(o).wn?.okna.find(q=>o.D?abs(q[0]-o.x)<.3&&abs(q[1]-o.z)<.3:(q[3]<0)===o.przod&&abs(q[0]-o.x)<.2);if(w&&o.dol)w.zam=o.kat[0]+o.kat[1]>1.6}
/* skrzydła, do których gospodarz sięga z dworu: od najbliższego drzwiom */
const moje=id=>(okna[id]||[]).filter(o=>o.przod&&o.dol);
export const trzeba=(id,cel)=>moje(id).some(o=>o.kat[0]!==cel||o.kat[1]!==cel);
export const lista=(id,cel)=>moje(id).sort((a,b)=>abs(a.x-DOMY[id].dx)-abs(b.x-DOMY[id].dx)).flatMap(o=>{const k=o.x<DOMY[id].dx?[0,1]:[1,0];return k.filter(j=>o.kat[j]!==cel).map(j=>({o,j,cel}))});
export function ustaw(id,cel){for(const o of moje(id))for(const j of [0,1]){o.kat[j]=cel;poloz(o,j)}}
const kraw=({o,j},y=0)=>{const a=alfa(o,j),e=j?-1:1;return V(e*(ZX+(SZ-.03)*cos(a)),y,ZZ+(SZ-.03)*sin(a)).applyMatrix4(o.m)};
/* gdzie stoi się przy skrzydle: o wyciągnięcie ręki przed jego krawędzią */
export function miejsce(z,h){const a=alfa(z.o,z.j),e=z.j?-1:1,/* przed oknem coś stoi (ciasno): prowadzi skrzydło z boku, tuż przy ścianie */b=z.o.ciasno===z.j,p=(b?V(e*(ZX+(SZ-.03)*cos(a)+.17*(cos(a)+1)+.20*sin(a)),0,ZZ+.22+.13*h):V(e*(ZX+(SZ-.03)*cos(a)),0,ZZ+(SZ-.03)*sin(a)+.30+.13*h)).applyMatrix4(z.o.m),k=V(0,0,-1).transformDirection(z.o.m);return{x:p.x,z:p.z,k:atan2(k.x,k.z)}}
export function rusz(z,u){const p=z.od??=z.o.kat[z.j];z.o.kat[z.j]=u>=1?z.cel:p+(z.cel-p)*u*u*(3-2*u);poloz(z.o,z.j)}
/* dłonie na krawędzi skrzydła; wołane po ustawieniu postaci */
export function dlonie(q,z,sila){const C=q.b.chw,p=kraw(z,-H/2+.13),a=p.x-q.x,b=p.z-q.z,c=cos(q.k),s=sin(q.k),h=q.s;for(const i of [0,1]){C[i].p.set((a*c-b*s)/h+(i?-.035:.035),(p.y+(i?-.03:.09)-q.y)/h,(a*s+b*c)/h);C[i].w=sila}}
export const wszystkie=okna;
