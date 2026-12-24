/* Teren krasowy na północ od mostu: źródło, bagienko, jeziorko i strumyk, który ginie w jaskini, a po drugiej stronie skały
   wypada z niej wodospadem do kanionu i zasila rzekę. Tu jest tylko rzeźba terenu (same liczby, bez three.js); wodę, skały
   i rośliny stawia krasowe.js. Woda na całej drodze płynie w dół. */
const kG=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},kM=(a,b,t)=>a+(b-a)*t;
const kFala=(x,z)=>Math.sin(x*.61+1.3*Math.sin(z*.37))*.5+Math.sin(z*.83+x*.29+2)*.3+Math.sin(x*1.7-z*1.3)*.2;
/* woda: lustro jeziorka i bagienka; jez, bag: środek i półosie; jaskinia biegnie wzdłuż x od x0 do x1; lej: jeziorko pod wodospadem */
export const KRAS={woda:1.6,jez:[38,60.5,10.5,7.5],bag:[31,72.5,8.5,6.5],x0:60,x1:81.8,lej:[87.2,4.3],zrodlo:[[42.5,79.5,3.3],[39,77,2.5],[35.5,75.5,1.8],[33,73.5,1.6]]};
export const osJaskini=x=>61.5+.9*Math.sin((x-60)*.25),szerJaskini=x=>3.3+2.2*Math.exp(-Math.pow((x-70)/3.8,2)),dnoJaskini=x=>kM(1.35,.85,Math.max(0,Math.min(1,(x-60)/21.8)));
const zSkala=x=>osJaskini(x)+szerJaskini(x)-1.5;
/* strumyk: z(x) i wysokość lustra od wypływu z jeziorka po próg wodospadu */
export const strumyk=x=>x>=60?zSkala(x):kM(61,zSkala(60),kG(47,60,x))+.9*Math.sin((x-47)*.6)*kG(47,49.5,x)*kG(60,57,x);
export const lustroS=x=>x>=60?dnoJaskini(x)-.25:kM(1.6,1.1,kG(47.5,60,x));
export const jezD=(x,z)=>(Math.hypot((x-38)/10.5,(z-60.5)/7.5)-1)*8.6+kFala(x,z)*.9,bagD=(x,z)=>(Math.hypot((x-31)/8.5,(z-72.5)/6.5)-1)*7.2+kFala(x,z)*1.2;
export function zrodloD(x,z){let d=99,y=0;const l=KRAS.zrodlo;for(let i=0;i<l.length-1;i++){const [a,b,c]=l[i],u=l[i+1][0]-a,v=l[i+1][1]-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v))),e=Math.hypot(x-a-u*t,z-b-v*t);if(e<d){d=e;y=kM(c,l[i+1][2],t)}}return[d,y]}
/* ścieżka od wsi brzegiem jeziorka do jaskini */
export const SCIEZKA=[[1.2,48],[12,50.8],[25,50.3],[37,49.6],[47.5,53.6],[55,58],[60,60.4]];
/* gdzie w okolicy jeziorka nie rośnie trawa: woda, błoto, korytarz jaskini i skały nad nim (1 – rośnie) */
export function bezTrawyKras(x,z){if(!wKrasie(x,z))return 1;const d=Math.min(jezD(x,z),bagD(x,z)+.6,x>46&&x<61?Math.abs(z-strumyk(x))-1.7:99,zrodloD(x,z)[0]-1.2);let t=kG(.2,1.4,d);if(x>58.5&&x<84)t*=kG(szerJaskini(x)+2.2,szerJaskini(x)+4.2,Math.abs(z-osJaskini(x)));return t}
export const wKrasie=(x,z)=>x>16&&x<108&&z>45&&z<92;
export function rzezbaKrasu(x,z,h,dno,lus,srodek){
  if(!wKrasie(x,z))return h;const n=kFala(x,z),j=jezD(x,z),b=bagD(x,z),dS=x>46&&x<61?Math.abs(z-strumyk(x)):99,d=Math.min(j,b,dS-1.8),zS=dS-1.8<Math.min(j,b);
  // niecka: łagodne brzegi, dalej dawny teren
  if(d<11){const br=(zS?lustroS(x)+.32:1.86)+Math.max(0,d)*.07+n*.07;h=kM(br,h,kG(1.5,10,d))}
  {const [a,y]=zrodloD(x,z);if(a<7&&b>-1){h=kM(y+.3,h,kG(1.2,6.5,a));h=Math.min(h,kM(y-.28,y+.4,kG(.4,1.6,a)))}}
  if(b<1.5){const hm=1.65+(.55*Math.sin(x*1.9+Math.sin(z*1.3)*1.4)*Math.sin(z*1.7+1)+n*.35)*.32;h=kM(hm,h,kG(-.4,1.5,b))}
  if(j<.6)h=Math.min(h,kM(1.86,-.35,kG(.6,-4.6,j)));
  if(dS<3)h=Math.min(h,lustroS(x)-.45+.8*kG(.7,1.9,dS));
  if(x>58&&x<104){const o=osJaskini(Math.min(x,82)),q=Math.abs(z-o);
    // grzbiet skalny, w którym siedzi jaskinia, i sam korytarz (dach jest osobną skałą)
    if(h<5.2)h=kM(h,5.2,kG(12.5,7.5,q)*kG(62,67,x)*kG(83.2,82,x));
    if(x<84){const w=szerJaskini(x)+.9,f=dnoJaskini(Math.min(x,81.8)),k=kG(59,61,x);let t=kM(f,h,kG(w,w+1.7,q));t=Math.min(t,f-.72+.8*kG(.6,1.7,Math.abs(z-strumyk(Math.min(x,82)))));if(q<w+1.7)h=kM(h,t,k)}
    // urwisko pod wodospadem, jeziorko u jego stóp i odpływ do rzeki
    const zW=strumyk(81.8),r=z-zW+.8+n*1.1;if(x>80.5&&Math.abs(r)<14){const xf=82.5+.085*r*r+(Math.abs(r)>2?n*.9:0);h=Math.min(h,kM(h,dno+.35+n*.4,kG(xf,xf+2+Math.abs(r)*.12,x)));
      const [px,pr]=KRAS.lej,p=Math.hypot(x-px,(z-zW)*.92)-pr+n*.5;if(p<1.4&&x>83.4)h=Math.min(h,kM(lus-1.6,lus+.7,kG(-2.6,1.2,p)));
      if(x>87&&x<srodek)h=Math.min(h,kM(lus-.8,h,kG(1.1,2.9,Math.abs(z-zW+(x-px)*.22))))}}
  return h}
