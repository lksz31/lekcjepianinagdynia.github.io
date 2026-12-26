/* Plac budowy jeziora i jaskini: krasowe.js, zyly.js i goteo.js liczą wszystko w układzie z kras-uklad.js, a stąd biorą scenę, słowa, przeszkody
   i wysokość ziemi już przesunięte na mapę o PRZES. uKrasu(f) włącza przesunięcie na czas budowania; poza nim te same funkcje działają zwyczajnie. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {PRZES} from './kras-uklad.js';
export const [DX,DZ]=PRZES;
let dx=0,dz=0;const pkt=p=>p&&p.clone().add(X.V(dx,0,dz));
export const ziemia=(x,z)=>W.ziemia(x+dx,z+dz),ziemiaD=(x,z)=>W.ziemiaD(x+dx,z+dz),odDrogi=(x,z)=>X.odDrogi(x+dx,z+dz);
export const scena={add(q){q.position.x+=dx;q.position.z+=dz;X.scena.add(q)}};
export const cele={push(...l){for(const c of l)X.cele.push(dx||dz?{...c,p:pkt(c.p),q:pkt(c.q)}:c)},at:i=>X.cele.at(i)};
export const przeszkody={push(p){X.przeszkody.push({...p,x:p.x+dx,z:p.z+dz})}};
export const sciany={push(s){W.sciany.push({...s,x1:s.x1+dx,x2:s.x2+dx,z1:s.z1+dz,z2:s.z2+dz})}};
export const lampy={push(p){p.x+=dx;p.z+=dz;X.lampy.push(p)}};
export function uKrasu(f){dx=DX;dz=DZ;try{X.w(X.macierz(DX,0,DZ),f)}finally{dx=dz=0}}
