/* Jezioro z jaskinią we własnym układzie współrzędnych: źródło, duże jezioro z zarastającym rozlewiskiem u ujścia północnego strumyka i odpływ,
   który żlebem spada do leja krasowego i ginie w jaskini. Woda płynie nią do końca i znika w szczelinach, w których człowiek się nie zmieści,
   a wychodzi dopiero w ścianie kanionu (kras.js). Nad jaskinią zostaje zwykła łąka. Tu jest tylko rzeźba terenu (same liczby, bez three.js);
   wodę, skały i rośliny stawia krasowe.js. PRZES mówi, o ile ten układ jest przesunięty na mapie: zmiana dwóch liczb przenosi całość. */
export const PRZES=[-12,16];
const kG=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},kM=(a,b,t)=>a+(b-a)*t,kK=x=>Math.max(0,Math.min(1,x));
export const kFala=(x,z)=>Math.sin(x*.61+1.3*Math.sin(z*.37))*.5+Math.sin(z*.83+x*.29+2)*.3+Math.sin(x*1.7-z*1.3)*.2;
/* woda: lustro jeziora; jezioro to dwa zlane owale (jezD), a bagD to rozlewisko: płycizna z trzcinami; ponor: środek leja, promień dna; x0–x1: jaskinia wzdłuż x */
export const KRAS={woda:1.6,ponor:[59.4,61.6,3.1],x0:64,x1:81.8,brod:50.3,zrodlo:[[46.6,84,3.6],[45,82,2.7],[43.2,80,1.95],[41.4,78,1.6]],
  leje:[[67.6,48.8,4.4,1.7],[74.6,50.4,3,1.1],[53.4,73.4,3.2,1.2]]};
/* na wschodnim końcu ściany schodzą się w zaokrąglony, ślepy koniec */
export const KONIEC=81.4,konJ=x=>x<78.2?1:Math.sqrt(Math.max(0,1-((x-78.2)/(KONIEC-78.2))**2));
const szerB=x=>3+.5*kG(66,62,x)+3.1*Math.exp(-Math.pow((x-73)/4,2));
export const osJaskini=x=>61.5+.9*Math.sin((x-60)*.25),szerJaskini=x=>(szerB(x)+.9)*konJ(x)-.9,dnoJaskini=x=>kM(-5.7,-7.1,kK((x-61)/20.8));
/* wielka sala: za strumykiem ściana odsuwa się w głąb skały o tyle metrów */
export const extJ=x=>10.5*kG(66.6,69.8,x)*kG(79.4,75.6,x);
/* jezioro podziemne w sali, korytarz w jej tylnej ścianie i komora z kryształami: [x, z] osi, pół szerokości; środek i półosie */
export const JEZP={x:74.3,z:73.0,a:3.5,b:3.1,y:-6.6,dop:[76.6,74.6]},GAL={os:[[71.3,76.2],[71.25,79.2],[71.6,81.6],[71.9,84.6]],r:1.25},KOM={x:71.9,z:87.6,a:5.2,b:4.3,wys:4.4};
export const jezP=(x,z)=>(Math.hypot((x-JEZP.x)/JEZP.a,(z-JEZP.z)/JEZP.b)-1)*3.3+kFala(x*1.4,z*1.4)*.35;
export function galD(x,z){let m=99;const l=GAL.os;for(let i=0;i<l.length-1;i++){const [a,b]=l[i],u=l[i+1][0]-a,v=l[i+1][1]-b,t=kK(((x-a)*u+(z-b)*v)/(u*u+v*v));m=Math.min(m,Math.hypot(x-a-u*t,z-b-v*t))}return m-GAL.r}
export const komD=(x,z)=>(Math.hypot((x-KOM.x)/KOM.a,(z-KOM.z)/KOM.b)-1)*4.6;
/* ile metrów do ściany jaskini; ujemne: w środku */
export function wnJ(x,z){const X=Math.min(x,81.8),s=z-osJaskini(X),w=szerJaskini(X)+.9;let d=-s-w;if(s>0){const e=extJ(X),g=(extJ(X+.05)-extJ(X-.05))*10;d=(s-w-e)/Math.sqrt(1+g*g)}if(x>79.5)d=Math.max(d,(x-KONIEC+.35)*1.2);return x>66&&x<78&&z>74?Math.min(d,galD(x,z),komD(x,z)):d}
/* za ścianą wielkiej sali skała zaczyna się trochę dalej, bo ściana jest tam bardziej pofalowana */
const zapasJ=(x,z)=>z>66?.6*kK(extJ(Math.min(x,81.8))/3+(z>79?1:0)):0;
const zSkala=x=>osJaskini(x)+Math.min(szerB(x)-1.5,3.4);
/* strumyk: z(x) i wysokość lustra od wypływu z jeziorka po próg wodospadu; w żlebie spada trzema progami */
export const strumyk=x=>x>=63?zSkala(x):kM(61,zSkala(63),kG(52,63,x))+.9*Math.sin((x-47)*.6)*kG(47,49.5,x)*kG(63,57,x);
export const PROGI=[[53.2,1.15,.05],[54.9,-.02,-2.15],[56.6,-2.22,-5.75]];
export const lustroS=x=>{if(x>=57.6)return Math.min(-5.78-.12*kK((x-57.6)/4),dnoJaskini(x)-.25);let y=kM(1.6,1.18,kG(47.5,52.6,x));for(const [p,a,b] of PROGI)if(x>p)y=kM(a,b,kG(p,p+.42,x));return y};
/* ciasne dziury w dnie jaskini, w które ucieka woda: [x, z, promień światła, strużka od źródła do dziury, lustro na jej początku i na końcu] */
export const GATERY=[[72.05,68.6,.24,[[73.25,69.6],[72.75,69.4],[72.35,69.0],[72.05,68.6]],-6.65,-6.92],[77.15,67.4,.30,[[76.1,70.5],[76.35,69.6],[76.95,68.8],[77.15,67.4]],-6.62,-6.94],[78.75,59.1,.19,[[78.35,57.55],[78.45,58.2],[78.75,59.1]],-6.86,-7.10]];
/* [odległość od strużki, lustro w tym miejscu] */
export const struzka=(x,z,[,,,l,y0,y1])=>{let m=9,u0=0;const n=l.length-1;for(let i=0;i<n;i++){const [a,b]=l[i],u=l[i+1][0]-a,v=l[i+1][1]-b,t=kK(((x-a)*u+(z-b)*v)/(u*u+v*v)),d=Math.hypot(x-a-u*t,z-b-v*t);if(d<m){m=d;u0=(i+t)/n}}return[m,kM(y0,y1,u0)]};
/* gładka suma dwóch owali */
export const zlane=(a,b,k)=>{const t=Math.max(0,k-Math.abs(a-b))/k;return Math.min(a,b)-t*t*k*.25};
export const jezD=(x,z)=>zlane((Math.hypot((x-38)/10.5,(z-60.5)/7.5)-1)*8.6,(Math.hypot((x-33.5)/14,(z-72.5)/11.5)-1)*12,5)+kFala(x,z)*.9,bagD=(x,z)=>(Math.hypot((x-21.6)/6.8,(z-80.6)/5)-1)*5.6+kFala(x,z)*1.1;
export function zrodloD(x,z){let d=99,y=0;const l=KRAS.zrodlo;for(let i=0;i<l.length-1;i++){const [a,b,c]=l[i],u=l[i+1][0]-a,v=l[i+1][1]-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v))),e=Math.hypot(x-a-u*t,z-b-v*t);if(e<d){d=e;y=kM(c,l[i+1][2],t)}}return[d,y]}
/* lej krasowy: [ile wewnątrz: 0 dno, 1 krawędź, >1 poza nim; głębokość żlebka na skale]. Od południa łagodny stok, z pozostałych stron urwisko */
export function lejD(x,z){const [a,b,rd]=KRAS.ponor,u=x-a,v=z-b,r=Math.hypot(u,v),k=Math.atan2(v,u),po=kG(.30,.92,-v/(r||1)),n=kFala(x*1.3,z*1.3),L=kM(3.1+n*.5,10.2,po),R=rd+.35*Math.sin(k*3+1)*(1-po);
  // żłobki: deszcz spływający po wapieniu
  const zl=(1-po)*.34*Math.pow(Math.abs(Math.sin(k*8+n*1.6)),3);return[(r-R-zl)/L,po,r,k]}
/* 1 na trawiastym stoku od południa */
export const stokLeja=(x,z)=>{if(Math.abs(x-59)>16||Math.abs(z-60)>17)return 0;const [q,po]=lejD(x,z);return q<1.3?po:0};
export const nadJaskinia=(x,z,m=0)=>x>KRAS.x0+.3-m&&x<83.2+m&&(x<78&&Math.abs(z-osJaskini(x))<szerJaskini(x)+2.6+m||x>=78&&wnJ(x,z)<1.9+m||z>62&&z<98&&wnJ(x,z)<1.7+m+zapasJ(x,z));
/* gdzie w okolicy jeziorka nie rośnie trawa: woda, błoto, urwiska i dno leja (1 – rośnie) */
export function bezTrawyKras(x,z){if(!wKrasie(x,z))return 1;const d=Math.min(jezD(x,z),bagD(x,z)+.6,x>46&&x<64?Math.abs(z-strumyk(x))-(x>52?2.6:1.7):99,zrodloD(x,z)[0]-1.2);let t=kG(.2,1.4,d);const [q,po]=lejD(x,z);if(q<1.4)t*=Math.max(kG(1.02,1.3,q),po*kG(.12,.3,q));return t}
export const wKrasie=(x,z)=>x>0&&x<88&&z>42&&z<99;
/* dach=1: teren razem z łąką nad jaskinią; bez tego korytarz jest otwarty od góry */
export function rzezbaJeziora(x,z,h,dach=0){
  if(!wKrasie(x,z))return h;const n=kFala(x,z),j=jezD(x,z),b=bagD(x,z),dS=x>46&&x<64?Math.abs(z-strumyk(x)):99,dN=x<57?dS:99,d=Math.min(j,b,dN-1.8),zS=dN-1.8<Math.min(j,b);
  // niecka: łagodne brzegi, dalej dawny teren
  if(d<11){const br=(zS?kM(1.92,1.5,kG(47.5,56,x)):1.86)+Math.max(0,d)*.07+n*.07;h=kM(br,h,Math.max(kG(1.5,10,d),kG(9.5,7.5,Math.hypot(x-16+PRZES[0],z-60+PRZES[1]))))}
  {const [a,y]=zrodloD(x,z);if(a<7&&b>-1){h=kM(y+.3,h,kG(1.2,6.5,a));h=Math.min(h,kM(y-.28,y+.4,kG(.4,1.6,a)))}}
  if(b<1.5){const hm=1.34+(.55*Math.sin(x*1.3+Math.sin(z*.9)*1.4)*Math.sin(z*1.2+1)+n*.45)*.36;h=kM(hm,h,kG(-.4,1.5,b))}
  if(j<.6)h=Math.min(h,kM(1.86,-.35,kG(.6,-4.6,j))-1.1*kG(-4.6,-10,j));
  // łąka nad jaskinią
  if(x>58&&x<88){const q=Math.abs(z-osJaskini(Math.min(x,82))),f=kG(88,81,x);if(h<1.3)h=kM(h,1.3+n*.12,kG(12.5,7.5,q)*kG(60,66,x)*f);else if(h>2.6)h=kM(h,2.6+(h-2.6)*.35,kG(12,7,q)*kG(58,64,x)*f)}
  // mniejsze leje na łące: suche, porośnięte trawą
  for(const [a,c,r,g] of KRAS.leje){const e=Math.hypot(x-a,(z-c)*1.12)/(r*(1+.10*Math.sin(Math.atan2(z-c,x-a)*3+a)));if(e<1.3)h-=g*kG(1.25,.12,e)}
  // suche żleby zbiegające do leja od północy i zachodu
  const [q,po,r,k]=lejD(x,z);
  if(q<2.6){for(const [kz,g,sz] of [[.95,1.5,.85],[1.75,1.1,.7],[2.5,1.7,.8]]){const f=k-kz-.12*Math.sin(r*.7),p=r*Math.sin(f);if(Math.cos(f)>0)h-=g*Math.exp(-p*p/(sz*sz))*kG(2.5,1,q)*kG(0,.5,q)}
    // sam lej: stok od południa, z pozostałych stron wapienne ściany z półkami
    if(q<1){const f=dnoJaskini(61)+.10*n+.5*kG(2.4,3.6,Math.hypot(x-57.6,z-65.4)<3?3.6-Math.hypot(x-57.6,z-65.4):0),t=kK(q),pol=(Math.floor(t*4)+kG(.25,.95,t*4%1))/4,p=kM(kM(t,pol,.72),t*t*(3-2*t)*.55+t*.45,po);h=kM(f,h,p)}}
  // strumyk: koryto, a od progu coraz głębszy żleb
  if(dS<9){const l=lustroS(x),g=kG(52.4,54,x);h=Math.min(h,l-.45+.8*kG(.7,1.9,dS)+Math.max(0,dS-1.6)*kM(.5,2.1,g)+(g<.01&&dS>2.2?99:0))}
  if(x>58&&x<88){const o=osJaskini(Math.min(x,82)),q=Math.abs(z-o);
    if(!dach){const w=szerJaskini(x)+.9,z1=z-o,za=kK((extJ(Math.min(x,81.8))+(z>79?9:0))/4),f=dnoJaskini(Math.min(x,81.8))+.06*n+(z1>0?.30*za*kG(4.6,7,z1):0),k=kG(KRAS.x0-2.8,KRAS.x0-1.6,x),d=z>62||x>78?wnJ(x,z)-1.1*kG(78.2,80.4,x):q-w,r=zapasJ(x,z);let t=kM(f,h,kG(r,r+1.5,d));
      // misa podziemnego jeziora i rynna, którą jego woda spływa do strumyka
      if(z>66&&x>68&&x<80){const e=jezP(x,z);if(d<r)t=Math.min(t,kM(JEZP.y-1.35,t,kG(-2.1,.45,e)));const c=Math.abs(x-73.3-.35*Math.sin(z*1.3));if(z<71.5&&c<1.6)t=Math.min(t,kM(kM(-6.98,-6.82,kK((z-66)/5)),t,kG(.35,1.5,c)))}
      if(x<KONIEC+.7)t=Math.min(t,lustroS(Math.min(x,81.8))-.45+.8*kG(.6,1.7,Math.abs(z-strumyk(Math.min(x,82)))));for(const q of GATERY){const e=Math.hypot(x-q[0],z-q[1]);if(e>5)continue;const [m,y]=struzka(x,z,q);t=Math.min(t,kM(y-.08,t,kG(.22,.8,m)),kM(q[5]-.42,t,kG(.12,.62+q[2],e)))}
      if((x<78&&q<w+1.5||d<r+1.5)&&t<h)h=kM(h,t,k)}}
  return h}
