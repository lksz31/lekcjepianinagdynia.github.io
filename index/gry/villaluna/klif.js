/* Urwisko nad portem: gdzie stoją schody, dźwig i droga do nich, oraz jak wycięta jest pod nie skała (same liczby, bez three.js).
   Układ urwiska: u biegnie wzdłuż krawędzi, v – od wsi w stronę plaży. */
const lG=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},lM=(a,b,t)=>a+(b-a)*t;
const KAT=.86,C=Math.cos(KAT),S=Math.sin(KAT),X0=63,Z0=-34;
export const doUV=(x,z)=>[(x-X0)*C+(z-Z0)*S,(x-X0)*S-(z-Z0)*C],zUV=(u,v)=>[X0+u*C+v*S,Z0+u*S-v*C];
/* sześć biegów po 25 stopni; g – góra, d – piasek na dole, L – połowa długości biegu, sz – szerokość, sp – spocznik */
export const SCH={kat:KAT,n:6,st:25,g:1.5,d:-24.55,L:3.65,sz:1.9,sp:1.9,v0:7.05};SCH.h=(SCH.g-SCH.d)/SCH.n;
/* dźwig: środek platformy i jej połówki; platforma wisi tak daleko od skały, żeby nigdzie o nią nie zaczepiała */
export const DZW={u:-12.2,v:10.9,a:1.35,b:1.75,dol:-24.42,gora:1.5};
/* kołowrót: stoi z boku, więc przez bramę dźwigu da się przejechać wozem. r – jak daleko od osi trzyma się drążek, dl – długość drążka */
export const KOLOWROT={u:-17.7,v:2.5,r:1.5,dl:1.85,ob:8};
/* wysokość schodów w punkcie; null poza nimi */
export function naSchodach(u,v){const {L,sz,sp,v0,g,h,n}=SCH,i=Math.floor((v-v0)/sz);
  if(u>=-L&&u<=L)return i<0||i>=n?null:g-h*(i+(i%2?L-u:L+u)/(2*L));
  const lewo=u<0;if(Math.abs(u)>L+sp||v<v0||v>v0+sz*n)return null;
  // spocznik łączy bieg i z następnym: po prawej 0–1, 2–3, 4–5, po lewej góra–0, 1–2, 3–4, 5–plaża
  const k=lewo?Math.floor((i+1)/2)*2:Math.floor(i/2)*2+1;return g-h*k}
/* krawędź cypla widziana z góry: od schodów, za dźwigiem, dookoła kołowrotu i dalej w zbocze nad morzem.
   SKARPA: [u, v, kierunek w stronę powietrza (2 liczby), droga od początku]; doSkarpy: odległość od krawędzi, dodatnia w powietrzu */
const KRAWEDZ=[[-3.2,14.6],[-4.7,11.6],[-6.4,9.3],[-8.4,8.1],[-10.3,7.75],[-14.2,7.75],[-16.4,8.15],[-18.8,8.2],[-21.1,6.9],[-22.4,4.4],[-22.4,1.6],[-20.9,-.9]];
export const SKARPA=(()=>{const l=[],P=i=>KRAWEDZ[Math.max(0,Math.min(KRAWEDZ.length-1,i))];
  for(let i=0;i<KRAWEDZ.length-1;i++)for(let j=0;j<8;j++){const t=j/8,[a,b,c,d]=[P(i-1),P(i),P(i+1),P(i+2)];l.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)))}l.push(KRAWEDZ.at(-1));
  const s=[0];for(let i=1;i<l.length;i++)s.push(s[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));const n=Math.round(s.at(-1)/.6),o=[];
  for(let k=0,i=0;k<=n;k++){const c=s.at(-1)*k/n;while(i<l.length-2&&s[i+1]<c)i++;const t=(c-s[i])/(s[i+1]-s[i]);o.push([lM(l[i][0],l[i+1][0],t),lM(l[i][1],l[i+1][1],t)])}
  return o.map((p,i)=>{const a=o[Math.max(0,i-1)],b=o[Math.min(n,i+1)],u=b[0]-a[0],v=b[1]-a[1],d=Math.hypot(u,v);return[...p,v/d,-u/d,s.at(-1)*i/n]})})();
export function doSkarpy(u,v){let n=1e9,z=1;for(let i=0;i<SKARPA.length-1;i++){const a=SKARPA[i],b=SKARPA[i+1],x=b[0]-a[0],y=b[1]-a[1],t=Math.max(0,Math.min(1,((u-a[0])*x+(v-a[1])*y)/(x*x+y*y))),p=u-a[0]-x*t,q=v-a[1]-y*t,d=p*p+q*q;if(d<n){n=d;z=p*y-q*x>0?1:-1}}return Math.sqrt(n)*z}
export const DROGA_PORT=[[44,12,1.2],[48,-4,1.3],[51.5,-18,1.4],[55.5,-30,1.5],[57.9,-38.6,1.5],[57.7,-44.2,1.5]];
/* odnoga drogi do tarasu na górze schodów */
export const DROGA_SCHODY=[[57.9,-38.6],[60.3,-38.5],[63.1,-38.3],[66.3,-38.2]];
/* boisko na plaży: wyrównany piasek */
export const BOISKO={x:66.2,z:-62.5,dl:4.6,sz:2.3,y:-26+1.27};
export const naBoisku=(x,z,h)=>{const d=Math.max(Math.abs(x-BOISKO.x)-BOISKO.dl-.8,Math.abs(z-BOISKO.z)-BOISKO.sz-.8);return d<2.4?lM(BOISKO.y,h,lG(0,2.4,d)):h};
/* wysokość łąki przy deskach na górze schodów: próg ma kilka centymetrów */
export const TARAS=1.45;
export function rzezbaPortu(x,z,h,odl){
  if(x<30||x>92||z<-72||z>16)return h;
  const [u,v]=doUV(x,z);
  // pagórki nad portem są niskie i łagodne, więc z drogi widać morze, a skarpa nie sterczy stożkami
  if(h>1.6)h=1.6+(h-1.6)*lM(.24,1,lG(12,25,Math.hypot(u+7,(v+3)*1.1)));
  if(x<38)return h;
  if(z<13){const [s,y]=odl(x,z,DROGA_PORT);if(s<9)h=lM(h,y,lG(8,2.3,s))}
  if(u<-30||u>16||v<-9.5||v>24)return h;
  // równy plac nad urwiskiem: droga ze wsi, dźwig, kołowrót i schody stoją na jednym poziomie
  const d=u<3&&v>-6?doSkarpy(u,v):-9,a=Math.max(-21.7-u,d*2.5,u+3.4,Math.min(1.2-v,Math.max(-3.4-v,u+8.6)),v-9),q=Math.sin(u*1.7+v)*.35+Math.sin(v*1.1-u*.6)*.3;
  if(a<6&&(v<7.6||u<-6.5))h=lM(1.42,h,lG(.2,5.5,a+q*.5));
  // urwisko: od krawędzi cypla w dół; u stóp, z obu stron szybu dźwigu, leży osypisko
  if(d>-2.2){const p=-24.55+Math.max(0,-17-u)+Math.max(0,-20.5-u)*1.2+Math.max(0,4.5-v)*6+Math.max(0,u+6.3)*1.5+q*lG(0,3,-17-u);h=Math.min(h,lM(h,p,lG(-2.2,-.9,d)))}
  // łąka dochodzi równo do desek tarasu, na całej jego szerokości, i kryje się pod nimi; dopiero potem zaczyna się urwisko
  {const b=Math.max(u-6.3,-6.3-u,v-6.6,1.7-v);if(b<2.4)h=lM(TARAS,h,lG(0,2.4,b))}
  // skała schodzi pod stopnie: najniższy bieg w pobliżu, z zapasem na oczko siatki (tu jest trzy razy gęstsza)
  let m=1e9;for(const p of [-.8,0,.8])for(const r of [-.8,0,.8]){const s=naSchodach(u+p,v+r);if(s!==null)m=Math.min(m,s)}if(m<1e8)h=Math.min(h,Math.max(m-.4,-24.72));
  return h}
