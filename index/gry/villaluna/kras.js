/* Kras na mapie: jezioro z jaskinią (kras-uklad.js, przesunięte o PRZES) i miejsce w ścianie kanionu, w którym ich woda wychodzi ze szczeliny,
   spada wodospadem do jeziorka i zasila rzekę. Między końcem jaskini a kanionem jest dziesięć metrów litej skały. Same liczby, bez three.js. */
import * as K from './kras-uklad.js';
const [DX,DZ]=K.PRZES,kG=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},kM=(a,b,t)=>a+(b-a)*t,naMapie=([x,z,...r])=>[x+DX,z+DZ,...r];
export const {kFala,zlane,extJ:extU,PROGI}=K;
/* lej: jeziorko pod wodospadem [x, promień]; reszta jak w kras-uklad.js, ale we współrzędnych mapy */
export const KRAS={...K.KRAS,ponor:naMapie(K.KRAS.ponor),x0:K.KRAS.x0+DX,x1:K.KRAS.x1+DX,brod:K.KRAS.brod+DX,zrodlo:K.KRAS.zrodlo.map(naMapie),leje:K.KRAS.leje.map(naMapie),lej:[87.2,4.3]};
export const JEZP={...K.JEZP,x:K.JEZP.x+DX,z:K.JEZP.z+DZ,dop:naMapie(K.JEZP.dop)},KOM={...K.KOM,x:K.KOM.x+DX,z:K.KOM.z+DZ};
const f2=n=>(x,z)=>K[n](x-DX,z-DZ);
export const jezD=f2('jezD'),bagD=f2('bagD'),jezP=f2('jezP'),wnJ=f2('wnJ'),lejD=f2('lejD'),stokLeja=f2('stokLeja'),nadJaskinia=(x,z,m=0)=>K.nadJaskinia(x-DX,z-DZ,m);
export const osJaskini=x=>K.osJaskini(x-DX)+DZ,szerJaskini=x=>K.szerJaskini(x-DX),strumyk=x=>K.strumyk(x-DX)+DZ;
/* wodospad: z(x) wypływu i odpływ z jeziorka aż do nurtu rzeki; omija od północy wielki głaz i przecina łachę */
export const zWodosp=64.86,WYP={y:-7.3},odplyw=x=>zWodosp-(x-KRAS.lej[0])*.22+.75*Math.sin((x-91)*.42)*kG(90,94,x);
/* ścieżka od wsi brzegiem jeziora, potem trawiastym stokiem na dno leja */
export const SCIEZKA=[[1.2,48],[12,50.8],[23,52.4],[30.5,58.6],[36.4,64.6],[42,65.4],[46.2,66.2],[49.2,68.6],[47.8,71.4],[48.2,74],[50.2,76.2]];
/* półka skalna: ścieżka, którą schodzi się z łąki po ścianie kanionu do progu obok wodospadu; [x, z, wysokość] */
export const POLKA=[[77.6,91.6,4.7],[79.6,88.6,4.3],[81.5,85.2,2.4],[82.7,81.2,-.1],[83,77,-2.7],[82.9,73,-4.9],[82.6,69.6,-6.4],[82.35,66.4,-6.75]];
export function polkaD(x,z){let d=99,y=0;if(x>74&&x<87&&z>63&&z<96)for(let i=1;i<POLKA.length;i++){const [a,b,c]=POLKA[i-1],q=POLKA[i],u=q[0]-a,v=q[1]-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v))),e=Math.hypot(x-a-u*t,z-b-v*t);if(e<d){d=e;y=kM(c,q[2],t)}}return[d,y]}
const uSkarpy=(x,z)=>x>74&&x<114&&z>46&&z<96;
export const wKrasie=(x,z)=>K.wKrasie(x-DX,z-DZ)||uSkarpy(x,z);
export function bezTrawyKras(x,z){const t=K.bezTrawyKras(x-DX,z-DZ);return uSkarpy(x,z)&&x<85&&Math.abs(z-zWodosp)<4?t*kG(82.8,81.8,x):t*kG(.5,1.5,polkaD(x,z)[0])}
/* dach=1: teren razem z łąką nad jaskinią; bez tego korytarz jest otwarty od góry */
export function rzezbaKrasu(x,z,h,dno,lus,srodek,dach=0){
  if(K.wKrasie(x-DX,z-DZ))h=K.rzezbaJeziora(x-DX,z-DZ,h,dach);if(!uSkarpy(x,z))return h;
  // krawędź kanionu nad wodospadem: równa, bez samotnych iglic
  {const q=Math.abs(z-61.6),f=kG(12.5,7.5,q)*kG(74,80,x);if(h<1.3)h=kM(h,1.3+kFala(x,z)*.12,f*kG(83.4,82.2,x));else if(h>2.6)h=kM(h,2.6+(h-2.6)*.35,f)}
  // urwisko pod wodospadem, jeziorko u jego stóp i odpływ do rzeki
  const n=kFala(x,z),r=z-zWodosp+.8+n*1.1;if(x>80.5&&Math.abs(r)<14){const xf=82.5+.085*r*r+(Math.abs(r)>2?n*.9:0);h=Math.min(h,kM(h,dno+.35+n*.4,kG(xf,xf+2+Math.abs(r)*.12,x)));
    const [px,pr]=KRAS.lej,p=Math.hypot(x-px,(z-zWodosp)*.92)-pr+n*.5;if(p<4)h=Math.min(h,kM(h,kM(lus-3.3,lus+.7,kG(-3.1,1.2,p)),kG(4,1.4,p)*kG(82.9,84.4,x)));
    if(x>87&&x<srodek)h=Math.min(h,kM(lus-.8,h,kG(1.1,2.9+.9*kG(101,106,x),Math.abs(z-odplyw(x))+n*.22)))}
  // półka wykuta w skale
  const [d,y]=polkaD(x,z);if(d<2){const t=kM(y+n*.03,h,kG(.85,1.85,d));h=t<h?t:kM(h,t,Math.max(kG(1.5,1.1,d),kG(3.5,1.2,y-h)))}
  return h}
