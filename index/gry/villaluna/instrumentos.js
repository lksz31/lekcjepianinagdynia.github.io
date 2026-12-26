/* Instrumenty: bębenek Duende (skóra naciągnięta sznurem, pasek przez ramię). Tylko budowa rzeczy; kto i kiedy gra, wie musica.js. */
import * as X from './silnik.js';
const {THREE,V,daj,walec,toczony}=X,{sin,cos,PI}=Math;
export const BEB={r:.150,h:.215};                          // promień i wysokość; początek układu w środku dna
const nic=(l,g,k,m='lina')=>daj(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map(a=>V(...a))),l.length*7,g,6),0,0,0,0,0,0,k);
/* pas: 1 – na ramieniu osoby grającej, 0 – zwinięty przy bębenku */
export function bebenek(){const {r,h}=BEB;
  daj('drewno',toczony([[r*.90,.006],[r*.99,h*.30],[r*1.02,h*.55],[r*.98,h-.010]],30),0,0,0,0,0,0,0xa5623e);daj('drewno',walec(r*.88,r*.88,.008,26),0,.006,0,0,0,0,0x6e4430);
  daj('gladki',toczony([[r*1.045,h-.022],[r*1.00,h-.002],[r*.80,h+.003],[0,h+.004]],32),0,0,0,0,0,0,0xf1e4cb);daj('kolor',walec(r*.36,r*.42,.0012,22),.012,h+.0042,.008,0,0,0,0xdcc6a0);
  for(const [y,q,k] of [[h-.020,1.052,0xd9b98a],[.020,.965,0xd9b98a]])daj('drewno',new THREE.TorusGeometry(r*q,.0115,8,34).rotateX(PI/2),0,y,0,0,0,0,k);
  const l=[];for(let i=0;i<=32;i++){const a=i/32*2*PI,g=i%2;l.push([sin(a)*r*(g?1.075:1.0),g?h-.022:.022,cos(a)*r*(g?1.075:1.0)])}for(let i=0;i<32;i++){const a=l[i],b=l[i+1],m=[(a[0]+b[0])/2*1.02,(a[1]+b[1])/2,(a[2]+b[2])/2*1.02];nic([a,m,b],.0038,0xf3e6cf)}
  for(let i=0;i<16;i++){const a=(i+.5)/16*2*PI;daj('kolor',new THREE.TorusGeometry(.0085,.0036,5,9),sin(a)*r*1.075,h*.56,cos(a)*r*1.075,a,0,0,0x8a3a2a)}}
export function pasek(){const {r,h}=BEB;nic([[r*1.03,h*.80,0],[r*1.05,h+.09,-.09],[.105,h+.235,-.25],[0,h+.262,-.33],[-.105,h+.235,-.25],[-r*1.05,h+.09,-.09],[-r*1.03,h*.80,0]],.0085,0x6a4a34,'kolor')}
export function pasekLezy(){const {r,h}=BEB;nic([[r*1.03,h*.80,0],[r*1.22,h*.45,.05],[r*1.30,.010,.10],[r*1.05,.010,.22],[r*.25,.011,.235],[-r*.7,.010,.215],[-r*1.25,.010,.12],[-r*1.22,h*.45,.03],[-r*1.03,h*.80,0]],.0085,0x6a4a34,'kolor')}
