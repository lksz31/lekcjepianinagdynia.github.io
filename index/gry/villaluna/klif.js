/* Urwisko nad portem: gdzie stoją schody, dźwig i droga do nich, oraz jak wycięta jest pod nie skała (same liczby, bez three.js).
   Układ urwiska: u biegnie wzdłuż krawędzi, v – od wsi w stronę plaży. */
const lG=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},lM=(a,b,t)=>a+(b-a)*t;
const KAT=.86,C=Math.cos(KAT),S=Math.sin(KAT),X0=63,Z0=-34;
export const doUV=(x,z)=>[(x-X0)*C+(z-Z0)*S,(x-X0)*S-(z-Z0)*C],zUV=(u,v)=>[X0+u*C+v*S,Z0+u*S-v*C];
/* sześć biegów po 25 stopni; g – góra, d – piasek na dole, L – połowa długości biegu, sz – szerokość, sp – spocznik */
export const SCH={kat:KAT,n:6,st:25,g:1.5,d:-24.55,L:3.65,sz:1.9,sp:1.9,v0:7.05};SCH.h=(SCH.g-SCH.d)/SCH.n;
/* dźwig: środek platformy, jej połówki i miejsce na krawędzi */
export const DZW={u:-12.2,v:9.75,a:1.25,b:1.5,dol:-24.42,gora:1.5};
/* wysokość schodów w punkcie; null poza nimi */
export function naSchodach(u,v){const {L,sz,sp,v0,g,h,n}=SCH,i=Math.floor((v-v0)/sz);
  if(u>=-L&&u<=L)return i<0||i>=n?null:g-h*(i+(i%2?L-u:L+u)/(2*L));
  const lewo=u<0;if(Math.abs(u)>L+sp||v<v0||v>v0+sz*n)return null;
  // spocznik łączy bieg i z następnym: po prawej 0–1, 2–3, 4–5, po lewej góra–0, 1–2, 3–4, 5–plaża
  const k=lewo?Math.floor((i+1)/2)*2:Math.floor(i/2)*2+1;return g-h*k}
/* lico skały pod dźwigiem: jak daleko od wsi zaczyna się powietrze */
export const licoSkaly=u=>7.75+Math.max(0,Math.abs(u-DZW.u)-2.5)*1.2+Math.sin(u*1.3)*.22+Math.sin(u*.53+1)*.3;
export const DROGA_PORT=[[44,12,1.2],[48,-4,1.3],[51.5,-18,1.4],[55.5,-30,1.5],[58.6,-39.6,1.5]];
export function rzezbaPortu(x,z,h,odl){
  if(x<38||x>92||z<-62||z>16)return h;
  if(z<13){const [s,y]=odl(x,z,DROGA_PORT);if(s<9)h=lM(h,y,lG(8,2.3,s))}
  const [u,v]=doUV(x,z);if(u<-24||u>16||v<-8||v>24)return h;
  // równa półka przed dźwigiem i schodami
  const a=Math.max(-16.5-u,u+3.4,1.2-v,v-7.6),q=Math.sin(u*1.7+v)*.35+Math.sin(v*1.1-u*.6)*.3;
  if(a<6)h=v>7.6?h:lM(1.42,h,lG(.2,5.5,a+q*.5));
  // pionowa ściana pod dźwigiem
  if(v>4.2){const k=v-licoSkaly(u)+3;h=Math.min(h,lM(h,-24.55,lG(0,1.3,k)))}
  // skała schodzi pod stopnie: najniższy bieg w pobliżu, z zapasem na oczko siatki
  let m=1e9;for(const p of [-1.9,-.95,0,.95,1.9])for(const r of [-1.7,0,1.7]){const s=naSchodach(u+p,v+r);if(s!==null)m=Math.min(m,s)}if(m<1e8)h=Math.min(h,Math.max(m-.4,-24.72));
  return h}
