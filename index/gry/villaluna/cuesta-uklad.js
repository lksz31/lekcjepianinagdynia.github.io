/* La Cuesta: uliczka z plaży na górę zamiast dawnych drewnianych schodów (projekt zatwierdzony przez OP 27.12), działki pod domami i miejsce osuwiska.
   Same liczby, bez three.js. Zwroty domów jak w grze: k=π/2 patrzy na dolinę (+x).
   ETAP: ile z projektu stoi już w grze: 1 – uliczka i domy przy niej, 2 – krawędź i dom gołębiarzy, 3 – ucięty kawałek za wyrwą, 4 – dolna pętla. */
export const ETAP=4;
/* dom numer 10 i gołębnik: rodzina, która go odnawia (palomeros.js); 0 zostawia tam gołe zbocze */
export const RODZINA=1;
const lG=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mx=(a,b,t)=>a+(b-a)*t,PI=Math.PI;
/* odcinki: punkty, wysokość na początku i na końcu, ile serii po 12 stopni, po której stronie jest zbocze (1: na lewo od idącego) */
const DOL={p:[[74.5,-49],[78,-43],[80,-36],[80,-29],[78.8,-22],[79.2,-14],[80.6,-6],[81.1,-.4]],a:-24.5,b:-8.75,n:7,z:-1},
 GORA={p:[[78.4,.4],[77.4,-2.4],[77.0,-6.4],[75.2,-10.8],[71.4,-14.4],[68.4,-18.2],[66.2,-21.6],[63.2,-23.2]],a:-8.45,b:1.45,n:4,z:1},
 SLEPA={p:[[81.1,-.4],[81.5,2.4],[81.6,5.4]],a:-8.75,b:-8.0,n:0,z:-1};
/* kawałek starej uliczki po drugiej stronie wyrwy, zejście do źródła i ścieżka dolną półką; sz: szerokość, m: mury (2: oba, 1: tylko od zbocza, 0: bez), ziemia: udeptana, bez płyt */
const UCIETA={p:[[79.8,21],[78.6,25.4],[75.8,28.9],[72.3,30.4]],a:-1.7,b:3.05,n:2,z:-1},
 ESCALONES={p:[[80.6,-14.8],[82.6,-11.4],[83.6,-7.4],[84.0,-3.4]],a:-13.35,b:-17.3,n:2,z:-1,sz:1.3,m:1,dol:1},
 SENDA={p:[[84.0,-3.4],[85.2,-5.0],[85.1,-9],[84.4,-13.4],[85.0,-18],[84.0,-23],[84.3,-28],[83.3,-32.6],[82.9,-37.4]],a:-17.3,b:-21.85,n:0,z:1,sz:1.95,m:0,ziemia:1};
export const ODC=[DOL,GORA,SLEPA];if(ETAP>2)ODC.push(UCIETA);if(ETAP>3)ODC.push(ESCALONES,SENDA);export {DOL,GORA,SLEPA,UCIETA,ESCALONES,SENDA};
/* krawędzią skarpy: z góry uliczki, koło domu 10, nad wyrwą, do mostu; idzie po ziemi, jak jest */
export const BORDE=[[63.2,-23.2],[60.5,-19],[60,-13],[64,-6.5],[68.6,-1.5],[67.4,3],[64.9,8],[64.2,13],[65.9,19],[69.3,22.6],[70.2,26.2],[70.0,30],[68.4,33.6]];
export const PLACYK={x:79.6,z:1.4,y:-8.6,r:2.1};
export const STOPIEN=[.16,.36,12];
for(const O of ODC){const P=O.p,g=i=>P[Math.max(0,Math.min(P.length-1,i))],l=[];for(let i=0;i<P.length-1;i++)for(let j=0;j<24;j++){const t=j/24,[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];l.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)))}l.push(P.at(-1));
  const s=[0];for(let i=1;i<l.length;i++)s.push(s[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));O.L=s.at(-1);
  /* rampy równe, między nimi serie stopni */O.sz??=2.35;O.m??=2;const [h0,d,q]=STOPIEN,h=O.dol?-h0:h0,sch=O.n*q*d,R=(O.L-sch)/(O.n+1),nach=(O.b-O.a-O.n*q*h)/(O.L-sch);O.cz=[];let S=0,Y=O.a;for(let i=0;i<=O.n;i++){O.cz.push({s:S,l:R,y:Y,n:nach});S+=R;Y+=R*nach;if(i<O.n){O.cz.push({s:S,l:q*d,y:Y,n:h/d,st:q});S+=q*d;Y+=q*h}}
  O.y=v=>{const c=O.cz.findLast(c=>c.s<=v+1e-6)||O.cz[0];return c.y+(v-c.s)*c.n};
  O.w=v=>{v=Math.max(0,Math.min(O.L-1e-4,v));let i=0;while(i<s.length-2&&s[i+1]<v)i++;const t=(v-s[i])/(s[i+1]-s[i]),A=l[i],B=l[i+1],e=Math.hypot(B[0]-A[0],B[1]-A[1])||1;return{x:mx(A[0],B[0],t),z:mx(A[1],B[1],t),tx:(B[0]-A[0])/e,tz:(B[1]-A[1])/e,y:O.y(v)}};
  O.pr=[];for(let v=0;v<=O.L;v+=.35){const w=O.w(v);O.pr.push([w.x,w.z,O.y(v),v])}
  O.ob=[Math.min(...l.map(p=>p[0]))-4,Math.max(...l.map(p=>p[0]))+4,Math.min(...l.map(p=>p[1]))-4,Math.max(...l.map(p=>p[1]))+4]}
/* najbliższy punkt uliczki: [odległość, wysokość, odcinek, droga] albo null, gdy uliczka jest dalej niż 3 m; próbki leżą w kratkach co 3 m, bo teren pyta o nie tysiące razy */
const KR=new Map(),kl_=(a,b)=>a*1000+b;for(const O of ODC)for(const p of O.pr)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const k=kl_(Math.floor(p[0]/3)+a,Math.floor(p[1]/3)+b);(KR.get(k)||KR.set(k,[]).get(k)).push([p,O])}
export function przyUliczce(x,z){if(x<58||x>90||z<-54||z>32)return null;const l=KR.get(kl_(Math.floor(x/3),Math.floor(z/3)));if(!l)return null;let d=9,o=null;for(const q of l){const p=q[0],a=p[0]-x,b=p[1]-z,e=a*a+b*b;if(e<d){d=e;o=q}}
  if(!o)return null;/* rzut na odcinek, żeby wysokość rosła równo, a nie skokami co próbkę */const O=o[1],p=o[0],w=O.w(p[3]),v=Math.max(0,Math.min(O.L,p[3]+(x-w.x)*w.tx+(z-w.z)*w.tz));return[Math.sqrt(d),O.y(v),O,v]}
/* podłoga uliczki i placyku pod nogami; null poza nimi. stopnie=1: każdy stopień osobno (stopy mieszkańców), inaczej równa pochyłość (oczy osoby grającej) */
export function naCuescie(x,z,stopnie=0){if(x<58||x>90||z<-54||z>32)return null;let h=null;const q=przyUliczce(x,z);
  if(q&&q[0]<q[2].sz/2+.12&&!q[2].ziemia){const O=q[2],v=q[3];h=q[1];const c=O.cz.findLast(c=>c.s<=v+1e-6);if(c?.st)h=stopnie?c.y+(Math.min(c.st-1,Math.floor((v-c.s)/STOPIEN[1]))+(O.dol?0:1))*(O.dol?-STOPIEN[0]:STOPIEN[0]):h+STOPIEN[0]*.5*Math.min(1,(v-c.s)/.3,(c.s+c.l-v)/.3)}
  if(Math.hypot(x-PLACYK.x,z-PLACYK.z)<PLACYK.r+.1&&(h===null||q[0]>.9))h=Math.max(h??-99,PLACYK.y);return h}
/* domy: środek x, z, zwrot, szerokość, głębokość, wysokość podłogi; w: wariant dziś; pietro, plaski: dawniej */
export const DOMY=[
 {n:'mur',x:74.4,z:-43.2,k:2.02,sz:4.6,gl:3.8,y:-23.2},
 {n:'lawka',x:82.9,z:-39.2,k:-PI/2,sz:4.4,gl:3.0,y:-21.9},
 {n:'kuchnia',x:76.2,z:-31.6,k:PI/2,sz:5.2,gl:4.4,y:-19.4},
 {n:'rzad',x:75.9,z:-26.1,k:PI/2-.05,sz:4.8,gl:4.2,y:-17.6},
 {n:'caly',x:74.3,z:-17.6,k:PI/2+.03,sz:5.4,gl:4.4,y:-14.7,dw:1.5},
 {n:'futryna',x:77.7,z:6.3,k:PI,sz:4.8,gl:4.4,y:-8.0},
 {n:'polka',x:76.3,z:19.6,k:PI/2+.02,sz:4.8,gl:4.2,y:-2.3,et:3},
 {n:'palomar',x:65.4,z:-13.4,k:PI+.42,sz:6.0,gl:5.2,y:2.7,et:2}].filter(d=>(!d.et||d.et<=ETAP)&&(d.n!=='palomar'||RODZINA));
export const OSUW={z:12.4,a:4.6,b:7.2,x:67.6};
/* podwórko domu nr 10 w układzie domu: v rośnie w stronę morza, u w stronę ścieżki krawędzią */
export const PODW={x:65.4,z:-13.4,k:PI+.42,u:.35,a:3.5,v:4.25,b:1.75,y:2.64};
export const wPodworku=(x,z)=>{const a=x-PODW.x,b=z-PODW.z,c=Math.cos(PODW.k),s=Math.sin(PODW.k);return[a*c-b*s,a*s+b*c]};
const szum=(x,z)=>Math.sin(x*.9+z*.55)*.45+Math.sin(z*1.3-x*.5)*.35+Math.sin(x*2.1+z*1.7)*.22;
export function rzezbaCuesty(x,z,h){if(x<58||x>95||z<-54||z>33)return h;const h0=h;
  {const c=Math.abs(z-OSUW.z+Math.sin(x*.5)*.8),m=lG(OSUW.b,OSUW.a,c-Math.max(0,x-80)*.12);if(m>0&&x>OSUW.x-1.5){/* łukowata ściana, rumowisko, garbaty jęzor */const g=OSUW.x+(c/OSUW.b)**2*3.2,q=x-g;let y=q<0?h:q<1.7?mx(h,-4.4,lG(0,1.7,q)):-4.4-(q-1.7)*.72+szum(x,z)*lG(1.7,6,q)*1.1;if(x>84)y=Math.max(y,mx(y,h+.7+szum(z,x)*.7,lG(84,89,x)*lG(95,90,x)));h=mx(h,x>86?y:Math.min(h,y),m)}}
  for(const d of DOMY){const a=x-d.x,b=z-d.z,c=Math.cos(d.k),s=Math.sin(d.k),u=a*c-b*s,v=a*s+b*c,e=Math.max(Math.abs(u)-d.sz/2-.1,Math.abs(v)-d.gl/2-.1);if(e<1.2&&!(d.n==='futryna'&&z>6.2))h=mx(d.y-.12,h,lG(.05,1.1,e))}
  /* podwórko domu, który ktoś odnawia */if(RODZINA){const [u,v]=wPodworku(x,z),e=Math.max(Math.abs(u-PODW.u)-PODW.a,Math.abs(v-PODW.v)-PODW.b);if(e<1.3)h=mx(PODW.y,h,lG(.05,u>PODW.u+PODW.a?1.3:.9,e))}
  /* metr podwórka przed domem Remedios */{const e=Math.max(Math.abs(x-77.2)-.9,Math.abs(z+17.7)-2.6);if(e<.8)h=mx(-14.8,h,lG(.05,.7,e))}
  /* podwórko przed pustą futryną */{const e=Math.max(Math.abs(x-77.6)-2.9,Math.abs(z-3.3)-1.3);if(e<1.2)h=mx(-8.12,h,lG(.05,1.1,e))}
  const q=przyUliczce(x,z);if(q&&q[0]<2.5){const w=q[2].sz/2;h=mx(q[1]-(q[2].ziemia?.02:.14),h,lG(w+.17,w+1.17,q[0]))}
  {const e=Math.hypot(x-PLACYK.x,z-PLACYK.z);if(e<PLACYK.r+1.2)h=Math.min(h,mx(PLACYK.y-.12,h,lG(PLACYK.r+.1,PLACYK.r+1.1,e)))}return h}
export const DROGA_CUESTY=[DOL,GORA].flatMap(O=>O.p);
/* czy może tu rosnąć drzewo albo krzak z losowania: nie na uliczce, w domach ani na rumowisku */
export function rosnieTu(x,z){if(x<56||x>92||z<-54||z>32)return true;const q=przyUliczce(x,z);if(q&&q[0]<2.6||Math.hypot(x-PLACYK.x,z-PLACYK.z)<PLACYK.r+1.2)return false;if(x>OSUW.x-1.5&&Math.abs(z-OSUW.z)<OSUW.b)return false;if(RODZINA){const [u,v]=wPodworku(x,z);if(Math.abs(u-PODW.u)<PODW.a+1&&Math.abs(v-PODW.v)<PODW.b+1)return false}
  return!DOMY.some(d=>{const a=x-d.x,b=z-d.z,c=Math.cos(d.k),s=Math.sin(d.k);return Math.abs(a*c-b*s)<d.sz/2+1.3&&Math.abs(a*s+b*c)<d.gl/2+1.3})}
