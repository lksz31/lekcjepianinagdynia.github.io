/* Teren krasowy na północ od mostu: źródło, duże jezioro z zarastającym rozlewiskiem u ujścia północnego strumyka i odpływ, który żlebem spada do leja krasowego, ginie w jaskini,
   a po drugiej stronie wypada z niej wodospadem do kanionu i zasila rzekę. Nad jaskinią zostaje zwykła łąka: otwór jest niżej
   niż ziemia dookoła. Tu jest tylko rzeźba terenu (same liczby, bez three.js); wodę, skały i rośliny stawia krasowe.js. */
const kG=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},kM=(a,b,t)=>a+(b-a)*t,kK=x=>Math.max(0,Math.min(1,x));
export const kFala=(x,z)=>Math.sin(x*.61+1.3*Math.sin(z*.37))*.5+Math.sin(z*.83+x*.29+2)*.3+Math.sin(x*1.7-z*1.3)*.2;
/* woda: lustro jeziora; jezioro to dwa zlane owale (jezD), a bagD to rozlewisko: płycizna z trzcinami; ponor: środek leja, promień dna; x0–x1: jaskinia wzdłuż x; lej: jeziorko pod wodospadem */
export const KRAS={woda:1.6,ponor:[59.4,61.6,3.1],x0:64,x1:81.8,brod:50.3,lej:[87.2,4.3],zrodlo:[[46.6,84,3.6],[45,82,2.7],[43.2,80,1.95],[41.4,78,1.6]],
  leje:[[67.6,48.8,4.4,1.7],[74.6,50.4,3,1.1],[53.4,73.4,3.2,1.2]]};
export const osJaskini=x=>61.5+.9*Math.sin((x-60)*.25),szerJaskini=x=>3+.5*kG(66,62,x)+3.1*Math.exp(-Math.pow((x-73)/4,2)),dnoJaskini=x=>kM(-5.7,-7.1,kK((x-61)/20.8));
const zSkala=x=>osJaskini(x)+Math.min(szerJaskini(x)-1.5,3.4);
/* strumyk: z(x) i wysokość lustra od wypływu z jeziorka po próg wodospadu; w żlebie spada trzema progami */
export const strumyk=x=>x>=63?zSkala(x):kM(61,zSkala(63),kG(52,63,x))+.9*Math.sin((x-47)*.6)*kG(47,49.5,x)*kG(63,57,x);
export const PROGI=[[53.2,1.15,.05],[54.9,-.02,-2.15],[56.6,-2.22,-5.75]];
export const lustroS=x=>{if(x>=57.6)return Math.min(-5.78-.12*kK((x-57.6)/4),dnoJaskini(x)-.25);let y=kM(1.6,1.18,kG(47.5,52.6,x));for(const [p,a,b] of PROGI)if(x>p)y=kM(a,b,kG(p,p+.42,x));return y};
/* gładka suma dwóch owali */
export const zlane=(a,b,k)=>{const t=Math.max(0,k-Math.abs(a-b))/k;return Math.min(a,b)-t*t*k*.25};
export const jezD=(x,z)=>zlane((Math.hypot((x-38)/10.5,(z-60.5)/7.5)-1)*8.6,(Math.hypot((x-33.5)/14,(z-72.5)/11.5)-1)*12,5)+kFala(x,z)*.9,bagD=(x,z)=>(Math.hypot((x-21.6)/6.8,(z-80.6)/5)-1)*5.6+kFala(x,z)*1.1;
export function zrodloD(x,z){let d=99,y=0;const l=KRAS.zrodlo;for(let i=0;i<l.length-1;i++){const [a,b,c]=l[i],u=l[i+1][0]-a,v=l[i+1][1]-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v))),e=Math.hypot(x-a-u*t,z-b-v*t);if(e<d){d=e;y=kM(c,l[i+1][2],t)}}return[d,y]}
/* ścieżka od wsi brzegiem jeziorka, potem trawiastym stokiem na dno leja */
export const SCIEZKA=[[1.2,48],[12,50.8],[25,50.3],[37,49.6],[47.5,50.6],[54,49.4],[58.2,50.2],[61.2,52.6],[59.8,55.4],[60.2,58],[62.2,60.2]];
/* lej krasowy: [ile wewnątrz: 0 dno, 1 krawędź, >1 poza nim; głębokość żlebka na skale]. Od południa łagodny stok, z pozostałych stron urwisko */
export function lejD(x,z){const [a,b,rd]=KRAS.ponor,u=x-a,v=z-b,r=Math.hypot(u,v),k=Math.atan2(v,u),po=kG(.30,.92,-v/(r||1)),n=kFala(x*1.3,z*1.3),L=kM(3.1+n*.5,10.2,po),R=rd+.35*Math.sin(k*3+1)*(1-po);
  // żłobki: deszcz spływający po wapieniu
  const zl=(1-po)*.34*Math.pow(Math.abs(Math.sin(k*8+n*1.6)),3);return[(r-R-zl)/L,po,r,k]}
/* 1 na trawiastym stoku od południa */
export const stokLeja=(x,z)=>{if(Math.abs(x-59)>16||Math.abs(z-60)>17)return 0;const [q,po]=lejD(x,z);return q<1.3?po:0};
export const nadJaskinia=(x,z,m=0)=>x>KRAS.x0+.3-m&&x<82.9+m&&Math.abs(z-osJaskini(Math.min(x,82)))<szerJaskini(x)+2.6+m;
/* gdzie w okolicy jeziorka nie rośnie trawa: woda, błoto, urwiska i dno leja (1 – rośnie) */
export function bezTrawyKras(x,z){if(!wKrasie(x,z))return 1;const d=Math.min(jezD(x,z),bagD(x,z)+.6,x>46&&x<64?Math.abs(z-strumyk(x))-(x>52?2.6:1.7):99,zrodloD(x,z)[0]-1.2);let t=kG(.2,1.4,d);const [q,po]=lejD(x,z);if(q<1.4)t*=Math.max(kG(1.02,1.3,q),po*kG(.12,.3,q));if(x>79.6&&x<84&&Math.abs(z-osJaskini(82))<7.5)t*=kG(81.4,80,x);return t}
export const wKrasie=(x,z)=>x>1&&x<108&&z>42&&z<99;
/* dach=1: teren razem z łąką nad jaskinią; bez tego korytarz jest otwarty od góry */
export function rzezbaKrasu(x,z,h,dno,lus,srodek,dach=0){
  if(!wKrasie(x,z))return h;const n=kFala(x,z),j=jezD(x,z),b=bagD(x,z),dS=x>46&&x<64?Math.abs(z-strumyk(x)):99,dN=x<57?dS:99,d=Math.min(j,b,dN-1.8),zS=dN-1.8<Math.min(j,b);
  // niecka: łagodne brzegi, dalej dawny teren
  if(d<11){const br=(zS?kM(1.92,1.5,kG(47.5,56,x)):1.86)+Math.max(0,d)*.07+n*.07;h=kM(br,h,Math.max(kG(1.5,10,d),kG(22,18.5,x)*kG(71,67,z)))}
  {const [a,y]=zrodloD(x,z);if(a<7&&b>-1){h=kM(y+.3,h,kG(1.2,6.5,a));h=Math.min(h,kM(y-.28,y+.4,kG(.4,1.6,a)))}}
  if(b<1.5){const hm=1.34+(.55*Math.sin(x*1.3+Math.sin(z*.9)*1.4)*Math.sin(z*1.2+1)+n*.45)*.36;h=kM(hm,h,kG(-.4,1.5,b))}
  if(j<.6)h=Math.min(h,kM(1.86,-.35,kG(.6,-4.6,j))-1.1*kG(-4.6,-10,j));
  // łąka nad jaskinią dochodzi równo do krawędzi kanionu
  if(x>58&&x<84){const q=Math.abs(z-osJaskini(Math.min(x,82)));if(h<1.3)h=kM(h,1.3+n*.12,kG(12.5,7.5,q)*kG(60,66,x)*kG(83.4,82.2,x));else if(h>2.6)h=kM(h,2.6+(h-2.6)*.35,kG(12,7,q)*kG(58,64,x))}
  // mniejsze leje na łące: suche, porośnięte trawą
  for(const [a,c,r,g] of KRAS.leje){const e=Math.hypot(x-a,(z-c)*1.12)/(r*(1+.10*Math.sin(Math.atan2(z-c,x-a)*3+a)));if(e<1.3)h-=g*kG(1.25,.12,e)}
  // suche żleby zbiegające do leja od północy i zachodu
  const [q,po,r,k]=lejD(x,z);
  if(q<2.6){for(const [kz,g,sz] of [[.95,1.5,.85],[1.75,1.1,.7],[2.5,1.7,.8]]){const f=k-kz-.12*Math.sin(r*.7),p=r*Math.sin(f);if(Math.cos(f)>0)h-=g*Math.exp(-p*p/(sz*sz))*kG(2.5,1,q)*kG(0,.5,q)}
    // sam lej: stok od południa, z pozostałych stron wapienne ściany z półkami
    if(q<1){const f=dnoJaskini(61)+.10*n+.5*kG(2.4,3.6,Math.hypot(x-57.6,z-65.4)<3?3.6-Math.hypot(x-57.6,z-65.4):0),t=kK(q),pol=(Math.floor(t*4)+kG(.25,.95,t*4%1))/4,p=kM(kM(t,pol,.72),t*t*(3-2*t)*.55+t*.45,po);h=kM(f,h,p)}}
  // strumyk: koryto, a od progu coraz głębszy żleb
  if(dS<9){const l=lustroS(x),g=kG(52.4,54,x);h=Math.min(h,l-.45+.8*kG(.7,1.9,dS)+Math.max(0,dS-1.6)*kM(.5,2.1,g)+(g<.01&&dS>2.2?99:0))}
  if(x>58&&x<104){const o=osJaskini(Math.min(x,82)),q=Math.abs(z-o);
    if(!dach&&x<84){const w=szerJaskini(x)+.9,f=dnoJaskini(Math.min(x,81.8))+.06*n,k=kG(KRAS.x0-2.8,KRAS.x0-1.6,x);let t=kM(f,h,kG(w,w+1.5,q));t=Math.min(t,lustroS(Math.min(x,81.8))-.45+.8*kG(.6,1.7,Math.abs(z-strumyk(Math.min(x,82)))));if(q<w+1.5&&t<h)h=kM(h,t,k)}
    // urwisko pod wodospadem, jeziorko u jego stóp i odpływ do rzeki
    const zW=strumyk(81.8),r=z-zW+.8+n*1.1;if(x>80.5&&Math.abs(r)<14){const xf=82.5+.085*r*r+(Math.abs(r)>2?n*.9:0);h=Math.min(h,kM(h,dno+.35+n*.4,kG(xf,xf+2+Math.abs(r)*.12,x)));
      const [px,pr]=KRAS.lej,p=Math.hypot(x-px,(z-zW)*.92)-pr+n*.5;if(p<1.4&&x>83.4)h=Math.min(h,kM(lus-1.6,lus+.7,kG(-2.6,1.2,p)));
      if(x>87&&x<srodek)h=Math.min(h,kM(lus-.8,h,kG(1.1,2.9,Math.abs(z-zW+(x-px)*.22))))}}
  return h}
