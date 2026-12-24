/* Dorzecze: trzy strumyki, które zbierają wodę ze wzgórz. Północny zasila duże jezioro przy drodze, młyński spada progami do kanionu,
   a leśny wpada do laguny pod domem cioci i ginie w ponorze: ta woda wraca do rzeki przez jaskinię. Strumyki płyną bez przerwy;
   zarasta tylko rozlewisko, czyli płycizna tam, gdzie strumyk wpada do jeziora i zostawia muł.
   Tu są same liczby (bez three.js): gdzie płynie woda, na jakiej wysokości i jak wycina teren. Wodę i rośliny stawia nurt.js. */
import {kFala,zlane,jezD,bagD} from './kras.js';
const gl=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,{abs,hypot,min,max}=Math;
/* [x, z, lustro wody, pół szerokości]; dwa punkty tuż obok siebie z różnym lustrem to próg, z którego woda spada */
export const RZEKI=[
  {id:'norte',ob:[-12,32,70,118],p:[[4.6,112,8.7,.45],[3.4,108,6.7,.55],[1.0,104,5.1,.6],[2.4,99.9,4.35,.7],[2.0,96.6,3.95,.75],[2.8,93.9,3.7,.8],[5.8,91.6,3.4,.8],[9.4,89.4,3.05,.85],[12.8,87.3,2.65,.9],[15.4,85.2,2.2,.95],[17.4,83.2,1.8,1.05],[19.6,81.4,1.61,1.3],[22.6,79.6,1.6,1.5],[26,77.6,1.6,1.7]]},
  {id:'bosque',ob:[-107,-54,2,110],p:[[-62.8,103.8,10.3,.45],[-66.4,100.4,8.9,.5],[-70,96.8,7.4,.6],[-73,92.8,6.2,.65],[-74.7,88.6,5.4,.7],[-75,84.4,4.9,.75],[-73.4,79,4.2,.75],[-71.6,74,3.45,.8],[-69.8,69.2,2.75,.8],[-67.6,64.8,2.2,.85],[-66.8,61,1.85,.9],[-67.4,57.4,1.5,.9],[-69.2,54,1.1,.9],[-71.2,50.6,.6,.95],[-73.6,47.4,.05,1],[-76.2,44.6,-.45,1.15],[-78.4,41.6,-.61,1.4],[-80.4,38,-.62,1.6],[-81.4,33,-.62,1.6],[-81,20,-.62,1.4],[-81.4,16.4,-.63,1.1],[-81.9,13.9,-.75,.95],[-82.2,12.4,-1.05,.85],[-82.4,11.2,-1.5,.8]]},
  {id:'molino',ob:[108,168,70,108],p:[[159.4,101.8,15.4,.45],[155.8,98.8,13.8,.55],[151.6,95.6,12.5,.65],[147.6,92.4,11.5,.7],[145.2,90.2,10.95,.75],[142.4,88.2,10.4,.8],[138.6,86.4,9.7,.8],[135.2,85.2,8.9,.75],[132.2,84,7.8,.8],[129.9,83.2,6.9,.85],[129.5,83.1,1.7,.95],[127.9,82.7,1.5,1.0],[126.9,82.5,1.4,.9],[126.5,82.4,-5.0,1],[124.6,82,-5.2,1.05],[122.9,81.7,-5.3,.95],[122.5,81.65,-12.2,1],[120.4,81.4,-12.4,1.1],[118.5,81.2,-12.5,1],[118.1,81.15,-19.6,1.2],[115,81,-19.68,1.5],[111,80.6,-19.7,1.6]]}];
/* laguna to dwa zlane owale, e2 to kipiel pod wodospadem: [środek, półosie], lustro, głębokość; x, z, a, b – prostokąt dookoła */
export const STAWY=[
  {id:'laguna',ob:1,x:-85.5,z:29.5,a:16.5,b:16,ow:[[-79.6,26.6,9,11.4],[-87.6,35.6,14,9]],y:-.62,g:2.7},{id:'e2',ob:2,x:116,z:81.1,a:2.9,b:2.6,y:-19.66,g:1.3}];
/* rozlewiska: płycizna z trzcinami u ujścia strumyka (to przy dużym jeziorze liczy kras.js) */
export const BAGNA=[{id:'b2',ob:1,x:-79.4,z:42.4,a:7.4,b:4.8,y:-.62}];
/* ponor leśnego strumyka: środek, promień dna, dno */
export const PONOR2={x:-82.5,z:9.2,r:1.55,dno:-6.2};
/* gdzie droga przecina leśny strumyk */
export const KLADKA={x:-75,z:85.75,ry:Math.atan2(12,34)};
/* wygładzona oś co pół metra: [x, z, lustro, pół szerokości, droga od źródła] */
for(const r of RZEKI){const P=i=>r.p[max(0,min(r.p.length-1,i))],l=[];let s=0;
  for(let i=0;i<r.p.length-1;i++){const [a,b,c,d]=[P(i-1),P(i),P(i+1),P(i+2)],L=hypot(c[0]-b[0],c[1]-b[1]),n=max(1,Math.round(L/.55));
    for(let j=0;j<n;j++){const t=j/n,k=L<.8?2:0,q=u=>k?mix(b[u],c[u],t):.5*(2*b[u]+(c[u]-a[u])*t+(2*a[u]-5*b[u]+4*c[u]-d[u])*t*t+(3*b[u]-a[u]-3*c[u]+d[u])*t*t*t);l.push([q(0),q(1),mix(b[2],c[2],t),mix(b[3],c[3],t)*.78,0])}}
  l.push([...r.p.at(-1),0]);for(let i=1;i<l.length;i++)l[i][4]=s+=hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);r.os=l;
  /* progi: [x, z, lustro nad i pod, kierunek] */r.progi=[];for(let i=0;i<r.p.length-1;i++){const a=r.p[i],b=r.p[i+1],d=hypot(b[0]-a[0],b[1]-a[1]);if(a[2]-b[2]>1.2&&d<.8)r.progi.push({x:a[0],z:a[1],g:a[2],d:b[2],u:(b[0]-a[0])/d,v:(b[1]-a[1])/d,w:a[3]})}}
const wOb=(o,x,z)=>x>o[0]&&x<o[1]&&z>o[2]&&z<o[3];
export const gdzie=(x,z)=>{for(let i=0;i<3;i++)if(wOb(RZEKI[i].ob,x,z))return i;return -1};
/* najbliższy punkt strumyka: [odległość od osi, lustro, pół szerokości, droga] */
export function ciek(i,x,z){const l=RZEKI[i].os;let m=1e9,k=0,T=0;for(let j=0;j<l.length-1;j++){const a=l[j],b=l[j+1];if(abs(a[0]-x)>14&&abs(b[0]-x)>14)continue;const u=b[0]-a[0],v=b[1]-a[1],t=max(0,min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v))),p=a[0]+u*t-x,q=a[1]+v*t-z,d=p*p+q*q;if(d<m){m=d;k=j;T=t}}
  if(m>1e8)return[99,0,0,0];const a=l[k],b=l[k+1];return[Math.sqrt(m),a[2]-b[2]>1.2?T<.5?a[2]:b[2]:mix(a[2],b[2],T),mix(a[3],b[3],T),mix(a[4],b[4],T)]}
const owal=(q,x,z,f)=>(hypot((x-q.x)/q.a,(z-q.z)/q.b)-1)*(q.a+q.b)*.46+kFala(x*1.1+q.x,z*1.1)*f;
export const stawD=(q,x,z)=>q.ow?zlane(...q.ow.map(([X,Z,a,b])=>(hypot((x-X)/a,(z-Z)/b)-1)*(a+b)*.46),5)+kFala(x*.9,z*.9)*.95:owal(q,x,z,min(.8,q.a*.13)),bagnoD=(q,x,z)=>owal(q,x,z,1.1);
export const ponorD=(x,z)=>hypot(x-PONOR2.x,z-PONOR2.z);
/* ile metrów do najbliższej wody albo błota z tego dorzecza; ujemne: mokro */
export function mokroD(x,z){const i=gdzie(x,z);if(i<0)return 99;const [d,,w]=ciek(i,x,z);let m=d-w;for(const q of STAWY)if(q.ob===i)m=min(m,stawD(q,x,z));for(const q of BAGNA)if(q.ob===i)m=min(m,bagnoD(q,x,z)+.4);if(i===1)m=min(m,ponorD(x,z)-3);return m}
/* lustro wody w tym miejscu albo null; h – wysokość dna */
export function lustroD(x,z,h){const i=gdzie(x,z);if(i<0)return null;for(const q of STAWY)if(q.ob===i&&stawD(q,x,z)<.6&&h<q.y-.02)return q.y;for(const q of BAGNA)if(q.ob===i&&bagnoD(q,x,z)<.6&&h<q.y-.02)return q.y;const [d,y,w]=ciek(i,x,z);return d<w+.4&&h<y-.02?y:null}
export const stawTu=(x,z)=>{const i=gdzie(x,z);return i<0?null:STAWY.find(q=>q.ob===i&&stawD(q,x,z)<0)||null};
export function rzezbaDorzecza(x,z,h){
  const i=gdzie(x,z);if(i<0)return h;const n=kFala(x,z),[d,y,w]=ciek(i,x,z);
  // dolinka: im głębiej wcięta, tym szersza; brzeg wychodzi trochę ponad wodę
  if(d<w+12){const r=abs(h-y-.3),h0=h;h=mix(y+.27+n*.07+max(0,d-w-.6)*.06,h,gl(w+.5,w+2.4+min(9,r*(h>y?1.35:1.7)),d+n*.3));/* w rozlewisku i w jeziorze strumyk nie ma brzegów */if(!i&&x>8)h=mix(h0,h,gl(-.2,2.2,min(jezD(x,z),bagD(x,z))));if(i===1&&z>12&&z<54)h=mix(min(h,y-.2),h,gl(-.4,1.4,min(stawD(STAWY[0],x,z),bagnoD(BAGNA[0],x,z)+.6)))}
  for(const q of BAGNA)if(q.ob===i){const b=bagnoD(q,x,z);if(b<7)h=mix(q.y+.2+n*.06,h,gl(.8,3.5+abs(h-q.y)*1.6,b));if(b<1.2)h=mix(q.y-.27+(.55*Math.sin(x*1.3+Math.sin(z*.9)*1.4)*Math.sin(z*1.2+1)+n*.45)*.36,h,gl(-.3,1.2,b))}
  for(const q of STAWY)if(q.ob===i){const e=stawD(q,x,z);if(e<11){h=mix(q.y+.24+n*.06+max(0,e)*.07,h,gl(.8,2.6+min(8,abs(h-q.y-.3)*1.5),e));if(e<.7)h=min(h,mix(q.y+.24,q.y-q.g,gl(.7,-min(q.a,q.b)*.5,e)))}}
  if(d<w+1)h=min(h,mix(y-.18-w*.22,y+.25,gl(w*.2,w+.6,d+n*.08)));
  // ponor: skalna gardziel u stóp wzgórza
  if(i===1){const p=ponorD(x,z)+n*.28;if(p<5)h=min(h,mix(PONOR2.dno,h,gl(PONOR2.r,PONOR2.r+1.25,p)))}
  return h}
/* droga dla mieszkańców: nie w wodzie, chyba że po kładce */
export const naKladce=(x,z)=>{const a=x-KLADKA.x,b=z-KLADKA.z,c=Math.cos(KLADKA.ry),s=Math.sin(KLADKA.ry);return abs(a*c-b*s)<2.4&&abs(a*s+b*c)<.75};
