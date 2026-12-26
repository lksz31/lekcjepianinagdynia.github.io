/* Perły: każda jest inna. Kształt, kolor i wielkość widać w łapie, a od nich zależy cena. Perła to [kształt, kolor, milimetry]. */
import {THREE} from './silnik.js';
const {sin,cos,PI,max,min,round,pow,abs}=Math;
export const FORMA={r:['redonda','okrągła',1.6],g:['en forma de gota','w kształcie kropli',1.3],b:['achatada','spłaszczona',1],i:['irregular','nieregularna',.7]};
/* nazwa, mnożnik ceny, barwa i odblask, który widać na brzegu */
export const COLOR={w:['blanca','biała',1,0xf6f2ec,0xf4c4d2],k:['color crema','kremowa',.9,0xf1e0bd,0xf6cfae],r:['rosada','różowa',1.25,0xf2c2c0,0xf7e2f0],s:['plateada','srebrzysta',1.15,0xc3cad2,0xbfe0d2],d:['dorada','złota',1.5,0xe6b956,0xf6e6b0],n:['negra','czarna',1.9,0x2c3038,0x5f8f86]};
export const ILEMM=m=>m<4.5?['diminuta','maleńka']:m<6.5?['pequeña','mała']:m<8.5?['mediana','średnia']:m<11?['grande','duża']:['enorme','ogromna'];
export const dobra=p=>Array.isArray(p)&&p.length===3&&Object.hasOwn(FORMA,p[0])&&Object.hasOwn(COLOR,p[1])&&p[2]>=2&&p[2]<=14;
export const cenaPerly=([f,c,m])=>max(2,round(5*pow(m/4,2.1)*FORMA[f][2]*COLOR[c][2]));
const wyb=(l,x)=>{for(const [k,w] of l){if((x-=w)<0)return k}return l[0][0]};
/* co kryje się w muszli: ostryga najczęściej, omułek i małż prawie nigdy i tylko drobiazg */
export const SZANSA={ostra:.24,mejillon:.05,almeja:.05};
export function wMuszli(co,r=Math.random){if(r()>=(SZANSA[co]||0))return null;return losuj(co,r)}
export function losuj(co='ostra',r=Math.random){const o=co==='ostra';return[wyb(o?[['i',.42],['b',.18],['g',.16],['r',.24]]:[['i',.7],['b',.3]],r()),wyb(o?[['w',.38],['k',.22],['r',.16],['s',.12],['d',.08],['n',.04]]:co==='mejillon'?[['s',.5],['n',.3],['w',.2]]:[['w',.6],['r',.4]],r()),+(o?3.4+8.6*pow(r(),1.9):2.6+2.6*r()).toFixed(1)]}
/* „Es pequeña, rosada e irregular.” */
export function opis([f,c,m]){const a=ILEMM(m),k=COLOR[c],q=FORMA[f];return f==='g'?[`Tiene forma de gota. Es ${a[0]} y ${c==='k'?'de '+k[0]:k[0]}.`,`Ma kształt kropli. Jest ${a[1]} i ${k[1]}.`]:[`Es ${a[0]}, ${c==='k'?'de '+k[0]:k[0]} ${f==='i'?'e':'y'} ${q[0]}.`,`Jest ${a[1]}, ${k[1]} i ${q[1]}.`]}
export const nazwaPerly=([f,c,m])=>`la perla ${COLOR[c][0]}, ${ILEMM(m)[0]}, ${FORMA[f][0]}`;
/* bryła o średnicy 1; nieregularna jest za każdym razem inna */
let mat=null;
export function bryla([f,c,m]){const g=new THREE.SphereGeometry(.5,f==='i'?34:26,f==='i'?26:20),p=g.attributes.position,s=m*7.3,ko=new Float32Array(p.count*3),a=new THREE.Color(COLOR[c][3]),b=new THREE.Color(COLOR[c][4]),k=new THREE.Color();
  for(let i=0;i<p.count;i++){let x=p.getX(i)*2,y=p.getY(i)*2,z=p.getZ(i)*2;const n=[x,y,z];if(f==='b')y*=y<0?.42:.74;else if(f==='g'){const t=(y+1)/2,w=1-.80*pow(t,2.6);x*=w*.88;z*=w*.88;y=y*1.18+.12}
    else if(f==='i'){const q=1+.20*sin(x*2.6+s)*cos(z*2.1-s)+.13*sin(y*4.2+s*2+x*1.7)+.05*sin(z*8+s)*sin(x*7-s);x*=q*(1.12+.2*sin(s));y*=q*(.80+.12*cos(s*3));z*=q*.95}
    p.setXYZ(i,x/2,y/2,z/2);const o=.5+.5*sin(n[0]*2.2+n[1]*3.1+s)*cos(n[2]*2.4-s);k.copy(a).lerp(b,.18+.42*o);ko.set([k.r,k.g,k.b],i*3)}
  g.setAttribute('color',new THREE.BufferAttribute(ko,3));g.computeVertexNormals();mat??=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.13,metalness:.18,emissive:0xffffff,emissiveIntensity:.03});const o=new THREE.Mesh(g,mat);o.castShadow=o.receiveShadow=true;return o}
