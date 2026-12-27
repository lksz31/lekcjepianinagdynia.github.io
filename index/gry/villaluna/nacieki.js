/* Kształt nacieków, wspólny dla wszystkich poziomów jaskini: sople, stalagmity i kolumny. Nieregularne, z pierścieniami przyrostu,
   lekko przechylone, bo woda nie kapie zawsze w to samo miejsce. Tu są same bryły; gdzie stoją, mówią krasowe.js i pozo.js. */
import {THREE,dotyk} from './silnik.js';
const {sin,cos,PI,max,pow,abs}=Math;
const faluj=(q,d,f,m0=1,prosto=0)=>{const p=q.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),a=Math.atan2(Z,X),t=Y/d,m=1+m0*(.10*sin(a*3+f+Y*4)+.07*sin(a*5+f*2)+.09*sin(Y*15+f+sin(a*2)*.8));const b=prosto?.05*sin(t*PI):t,h=prosto?1:d;p.setXYZ(i,X*m+.05*h*sin(t*2.4+f)*b,Y,Z*m+.04*h*sin(t*3.1+f*2)*b)}q.computeVertexNormals();return q};
/* d – długość, g – grubość u nasady, kier: 1 rośnie z ziemi, −1 zwisa; f – ziarno kształtu. Stalagmit jest tępy i szeroki u dołu, sopel się zwęża */
export function naciekG(d,g,kier,f){const N=dotyk?9:14,k=[];for(let i=0;i<=N;i++){const t=i/N,u=kier>0?g*(.56*pow(1-t,.34)+.62*pow(1-t,5)):g*pow(1-t,.85);k.push(new THREE.Vector2(max(.004,u),d*t))}const q=faluj(new THREE.LatheGeometry(k,dotyk?9:13),d,f);if(kier<0)q.rotateX(PI);return q}
/* kolumna: sopel zrósł się ze stalagmitem, najwęższa trochę powyżej środka */
export function kolumnaG(h,g,f){const k=[],s=.52+.12*sin(f);for(let i=0;i<=20;i++){const t=i/20,b=t<s?pow(1-t/s,2.6):pow((t-s)/(1-s),3.2);k.push(new THREE.Vector2(g*(.72+(t<s?1.05:.75)*b)*(1+.05*sin(t*41+f)+.04*sin(t*83)),h*t))}return faluj(new THREE.LatheGeometry(k,dotyk?11:17),h,f,.75,1)}
