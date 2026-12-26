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
/* gitara: środek pudła w (0, 0, 0), gryf biegnie w stronę +x, struny patrzą w stronę +z; długość ok. 72 cm */
export const GIT={gryf:.125,siodelko:.395,z:.052};         // gdzie pudło przechodzi w gryf, gdzie kończą się struny, jak daleko od środka leżą
export function gitara(){const obrys=(q=1)=>{const s=new THREE.Shape(),p=[[-.200,0],[-.192,.070],[-.150,.112],[-.095,.118],[-.045,.092],[-.010,.076],[.035,.084],[.085,.090],[.120,.060],[.130,0]].map(([x,y])=>new THREE.Vector2(x*q,y*q)),d=[...p,...p.slice(1,-1).reverse().map(v=>new THREE.Vector2(v.x,-v.y))];s.setFromPoints(new THREE.SplineCurve([...d,d[0]]).getPoints(64));return s};
  daj('drewno',new THREE.ExtrudeGeometry(obrys(),{depth:.062,bevelEnabled:true,bevelThickness:.005,bevelSize:.004,bevelSegments:2,curveSegments:40}).translate(0,0,-.036),0,0,0,0,0,0,0x7a3f22);
  daj('drewno',new THREE.ExtrudeGeometry(obrys(.965),{depth:.004,bevelEnabled:false,curveSegments:40}),0,0,.0305,0,0,0,0xdba860);
  daj('kolor',new THREE.CircleGeometry(.036,28),.022,0,.0352,0,0,0,0x1c120c);for(const [r,k] of [[.039,0x5a2a18],[.0445,0xe8cf98],[.049,0x2f5a4a]])daj('kolor',new THREE.TorusGeometry(r,.0019,5,36),.022,0,.0350,0,0,0,k);
  daj('drewno',X.klocek(.016,.082,.010),-.108,0,.038,0,0,0,0x4a2a1a);daj('kolor',X.klocek(.003,.060,.004),-.104,0,.0445,0,0,0,0xf2ead8);
  daj('drewno',X.klocek(.300,.040,.016),.252,0,.034,0,0,0,0x6e4426);daj('drewno',X.klocek(.335,.041,.006),.235,0,.0445,0,0,0,0x2c1c16);for(let i=0;i<11;i++)daj('metal',X.klocek(.0016,.040,.0022),.395-.335*(1-Math.pow(2,-(i+1)/12))*1.25,0,.0480,0,0,0,0xd8d0b8);
  daj('kolor',X.klocek(.005,.042,.009),.397,0,.0455,0,0,0,0xf2ead8);daj('drewno',X.klocek(.088,.056,.013),.442,0,.0345,0,.14,0,0x6e4426);for(const e of [-1,1])for(let i=0;i<3;i++)daj('kolor',new THREE.SphereGeometry(.0072,8,6).scale(1,1.3,.7),.420+i*.024,e*.036,.032-i*.0035,0,0,0,0xf2ead8);
  for(let i=0;i<6;i++){const a=V(-.104,-.026+i*.0104,.0475),b=V(.397,-.0165+i*.0066,.0510),d=b.clone().sub(a),l=walec(i>2?.0011:.0008,i>2?.0011:.0008,d.length(),4);l.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));daj('kolor',l,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,0,0,0,i>2?0xc8a870:0xf0ece0)}}
/* pas gitary: z tyłu przez plecy, tylko przy graniu */
export function pasGitary(){nic([[-.196,0,0],[-.21,.10,-.12],[-.13,.21,-.30],[.02,.27,-.40],[.15,.24,-.32],[.20,.13,-.14],[.150,.03,.015]],.009,0x2f5a6a,'kolor')}
