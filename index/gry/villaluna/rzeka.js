/* Rzeka na dnie kanionu, ułożona tak, jak ułożyłaby ją woda: nurt na zakręcie przyspiesza po zewnętrznej, podcina brzeg i pogłębia dno,
   a po wewnętrznej zwalnia i zostawia łachę piasku. Łachy leżą trochę poniżej zakrętu, bo piasek wędruje z prądem (rzeka płynie ku malejącemu z).
   Tu są same liczby, bez three.js; w trakcie gry nic się nie przesuwa. */
const gl=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,{sin,abs,min,max,sign,hypot}=Math;
export const srodekKan=z=>92+15*sin(z*.019+.6);
const AMP=5.4,POL=3.9;/* wychylenie nurtu od osi doliny i pół szerokości lustra wody */
/* przy z=76 wpadają dwa strumyki, więc tam nurt przecina środek doliny; u ujścia i na skraju świata zakola wygasają */
const zak=z=>gl(-50,-22,z)*gl(262,238,z),meander0=z=>AMP*zak(z)*(1+.16*sin(z*.043+1))*sin((76-z)*.1047+.32*(sin(z*.037+2)-sin(4.812)));
/* teren pyta o ten sam rząd z setki razy pod rząd, więc ostatnie wyniki czekają w pamięci */
const MZ=new Float64Array(512).fill(NaN),MW=new Float64Array(512),meander=z=>{const i=(z*61.7|0)&511;if(MZ[i]===z)return MW[i];MZ[i]=z;return MW[i]=meander0(z)};
export const srodekRzeki=z=>srodekKan(z)+meander(z);
const skos=z=>hypot(1,(srodekRzeki(z+.5)-srodekRzeki(z-.5))*zak(z));
/* −1…1: w którą stronę wygina się rzeka */
const zakret=z=>max(-1,min(1,meander(z+4.5)/AMP));
/* w poprzek rzeki: [ile metrów od środka nurtu, + brzeg podcinany, − łacha] */
export function wPoprzek(x,z){const r=(x-srodekRzeki(z))/skos(z),k=zakret(z);return[abs(r),k*sign(r)]}
/* tam, gdzie nurt dochodzi do ściany kanionu, odsuwa ją: pół szerokości płaskiego dna po stronie s */
export const szerDna=(z,s,F)=>max(F,s*meander(z)+POL*1.2*skos(z)+1.1);
/* wysokość dna doliny: dno – poziom doliny, n – drobna nierówność (−.5…5) */
export function dnoDoliny(x,z,dno,n){const [a,q]=wPoprzek(x,z),lus=dno-.35,t=gl(.12,.72,abs(q)),prosto=dno+n*.5*gl(4,9,a)-gl(5.2,3,a)*1.5;if(t<=0)return prosto;
  let h;if(q>0){/* podcięty brzeg: głęboka rynna, skarpa i zdarta z niej darń u stóp */const gora=lus+1.45+n*.5-max(0,a-POL-1.6)*.07;h=mix(lus-mix(1.15,1.95,gl(0,POL*.62,a)),max(gora,lus+.45),gl(POL-.25,POL+.95,a))}
  else{/* łacha: dno podnosi się powoli, a na suchym piasku zostają garby po dawnych brzegach */const s=a-POL*.86;h=a<POL*.5?mix(lus-1.15,lus-.34,gl(0,POL*.5,a)):lus+min(.72,s<0?s*.24:s*.10)+.055*sin(s*1.75+n*3)*gl(1,2.4,s)*gl(11,7,s)}
  return mix(prosto,h,t)}
/* ile tu piasku naniesionego przez wodę (0–1); y – nad lustrem */
export function lacha(x,z){const [a,q]=wPoprzek(x,z);return q>=0?0:gl(.10,.5,-q)*gl(12.5,8.2,a+1.1*sin(z*.7)+.6*sin(z*1.9+x))}
/* ile tu gołej skarpy: zewnętrzny brzeg */
export function skarpa(x,z){const [a,q]=wPoprzek(x,z);return q<=0?0:gl(.15,.55,q)*gl(POL-.9,POL,a)*gl(POL+2.3,POL+1.3,a)}
/* siatka lustra: 120 pasów; przy ujściu kaskady (z 72–84) prawy brzeg siatki jest węższy, bo dalej leży już woda strumyka.
   krawRz(z,s): gdzie dokładnie kończy się siatka po stronie s, żeby woda strumyków stykała się z nią na styk */
export const rzadRz=i=>{const z=259-329.5*i/120;return[z,srodekRzeki(z)-9,srodekRzeki(z)+9-3.7*gl(71,74.5,z)*gl(85,81.5,z)]};
export const krawRz=(z,s)=>{const t=max(0,min(119.99,(259-z)/329.5*120)),i=Math.floor(t),k=s<0?1:2;return mix(rzadRz(i)[k],rzadRz(i+1)[k],t-i)};
export const RZEKA={pol:POL,z0:-22,z1:238,zakret,skos,rzadRz,krawRz};
