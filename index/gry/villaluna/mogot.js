/* Mogot: stroma krasowa skała, która została w morzu, kiedy fale zabrały resztę wapienia. Na niej stoi latarnia, a z brzegu prowadzi do niej
   stary mostek. Tu są same liczby, bez three.js: kształt wierzchołka, ścieżka wykuta dookoła i miejsce mostku. Kąt 0 patrzy na ląd (+z). */
const lG=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},lM=(a,b,t)=>a+(b-a)*t;
export const MOGOT={x:151,z:-85,gora:13.4,dol:7.3,rg:6.9,r:10.5};
/* skała nie jest okrągła: ten sam mnożnik mają brzeg, ścieżka i ściany */
export const krzywizna=a=>1+.060*Math.sin(2*a+2.2)+.045*Math.sin(3*a+.5)-.02*Math.cos(a);
/* mostek: a – przy lądzie, b – przy skale; wzdłuż osi z */
export const MOSTEK={x:151,a:-58.5,b:-74.3,ya:8.36,yb:7.46};
/* ścieżka: t od 0 (mostek) do 1 (przed drzwiami latarni); kąt rośnie, skała zostaje po lewej ręce */
const OBROT=5.62,SR=t=>lM(9.35,5.7,Math.pow(t,1.25)),WY=t=>lM(MOGOT.dol,MOGOT.gora,lG(-.10,1.06,t)*1.0);
export const naSciezce=t=>{const a=t*OBROT,q=SR(t)*krzywizna(a);return[MOGOT.x+Math.sin(a)*q,MOGOT.z+Math.cos(a)*q,WY(t),a]};
const biegun=(x,z)=>{const u=x-MOGOT.x,v=z-MOGOT.z,q=Math.hypot(u,v);let a=Math.atan2(u,v);if(a<0)a+=6.283185;return[q/krzywizna(a),a,q]};
export const naMogocie=(x,z,zapas=0)=>{const u=x-MOGOT.x,v=z-MOGOT.z;return u*u+v*v<169&&biegun(x,z)[0]<MOGOT.r+zapas};
export const przyMostku=(x,z)=>Math.abs(x-MOSTEK.x)<1.5&&z<MOSTEK.a+1&&z>MOSTEK.b-1;
export const naMostku=(x,z)=>Math.abs(x-MOSTEK.x)<.95&&z<MOSTEK.a&&z>MOSTEK.b;
/* odległość od ścieżki i jej wysokość */
export function sciezkaM(x,z){const [q,a]=biegun(x,z);let d=9,y=0;for(const k of [a,a-6.283185,a+6.283185]){const t=Math.max(0,Math.min(1,k/OBROT)),e=t===k/OBROT?Math.abs(q-SR(t)):Math.hypot(q-SR(t),(k-t*OBROT)*SR(t));if(e<d){d=e;y=WY(t)}}return[d,y]}
/* wysokość łąki na wierzchołku, bez ścieżki: płasko przy latarni, dalej coraz stromiej w dół */
const kopula=q=>MOGOT.gora-Math.pow(Math.max(0,q-MOGOT.rg)/3.6,1.7)*4.6;
export function wierzch(x,z){const [q]=biegun(x,z),[d,y]=sciezkaM(x,z),g=(Math.sin(x*1.9+z*.7)+Math.sin(z*2.3-x*.8+1)+Math.sin((x+z)*3.4)*.6)*.34,h=kopula(Math.min(q,MOGOT.r+.6))+g*lG(7.0,8.0,q);return lM(y,h,lG(.95,2.1,d))}
export function rzezbaMogotu(x,z,h){
  if(x<128||x>174||z>-44||z<-108)return h;
  // brzeg klifu przy mostku: wydeptany, równy kawałek
  {const e=Math.hypot((x-MOSTEK.x)*.9,z+56.2);if(e<6&&z>-59.2)h=lM(MOSTEK.ya-.05,h,lG(1.7,5.6,e))}
  const u=x-MOGOT.x,v=z-MOGOT.z;if(u*u+v*v>420)return h;const [q]=biegun(x,z);
  if(q<MOGOT.r)return wierzch(x,z);
  // ściana schowana jest za skałą z mogot-skala.js; wokół niej pod wodą płytka półka, którą wyrównały fale
  const pol=lM(-26.55,-35,Math.pow(Math.min(1,(q-MOGOT.r)/7.5),.8));
  return Math.max(h,q<MOGOT.r+.4?lM(wierzch(x,z),pol,lG(MOGOT.r,MOGOT.r+.35,q)):pol)}
/* ile trawy: na ścieżce i pod latarnią nic nie rośnie */
export const trawaMogotu=(x,z)=>naMogocie(x,z,.5)?lG(.75,1.5,sciezkaM(x,z)[0])*lG(4.4,5.2,Math.hypot(x-MOGOT.x,z-MOGOT.z)):1;
/* droga od wsi do mostku */
export const DROGA_MOSTKU=[[151,-24],[156.6,-30],[157.4,-39],[152.6,-49],[151,-57.8]];
/* droga pieszych: od brzegu przez mostek i dookoła skały pod drzwi */
export const PRZEZ_MOSTEK=[[151,-57.0],...Array.from({length:9},(_,i)=>[151,lM(MOSTEK.a,MOSTEK.b,i/8)]),...Array.from({length:25},(_,i)=>naSciezce(.012+.988*i/24).slice(0,2))].map(([x,z])=>({x,z}));
