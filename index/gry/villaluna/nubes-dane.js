/* Chmury: kiedy jaka płynie i skąd (życzenie OP: idzie front, a burza ma wysokie chmury). Wszystko wynika z numeru dnia i godziny,
   więc obie osoby widzą to samo niebo, a siecią nic nie idzie. Same liczby, bez rysowania: obraz jest w nubes.js, deszcz w lluvia.js.
   Odległości w kilometrach od wsi, liczone w stronę, z której idzie front (f): warstwa leży tam, gdzie droga > `od` i < `do`.
   Front ciepły (zwykły deszcz): cirrusy → cirrostratus → altostratus → nimbostratus → deszcz → przejaśnienie od morza.
   Burza (deszcz mocniejszy niż .74): cumulusy rosną w wieże, wieże w cumulonimbusy z kowadłem, przed ulewą niski wał. */
import {deszczDnia} from './lluvia.js';
const {sin,cos,PI,min,max,floor}=Math,kl=(x,a=0,b=1)=>x<a?a:x>b?b:x,gl=(a,b,x)=>{const t=kl((x-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
const los=(a,b=0)=>{let h=Math.imul(a*7919+b*104729+17|0,2654435761);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
export const BURZA=.74;/* od tej mocy deszcz jest burzą, tak samo jak w lluvia-obraz.js */
/* z której strony świata przychodzi pogoda tego dnia: zawsze od morza (−z), raz trochę z lewej, raz z prawej */
export const skad=dz=>PI+(los(dz,71)-.5)*1.1;
/* zwykły dzień: sucho (bez jednej chmury), cirros, cumulos; do tego czasem rano niski stratus nad morzem, a po południu daleka wieża nad górami */
export function rodzajDnia(dz){if(dz<=1)return{ci:.35,cu:.8,st:0,lad:0};const a=los(dz,31),b=los(dz,32);return{ci:a<.22?0:a<.48?.95:.25*b,cu:a<.48?0:.55+.45*b,st:los(dz,33)<.34?1:0,lad:a>.70&&los(dz,34)<.6?1:0}}
/* doba ma swój rytm: cumulusy budzą się po dziewiątej, są największe ok. szesnastej i gasną po zachodzie */
const doba=(h,r,o)=>{o.cu=max(o.cu,r.cu*gl(9,12.2,h)*(1-gl(18.6,21,h)));o.wys=max(o.wys,.25+.75*gl(9.5,16,h)*(1-.6*gl(18.4,20.8,h)));const s=r.st*gl(3.6,5.6,h)*(1-gl(9.0,11.2,h));if(s>o.st){o.st=s;o.stOd=3.2+gl(7.4,11,h)*26}};
export const PREDKOSC=10;/* burza: kilometrów na godzinę gry */
/* całe niebo w jednej chwili */
export function nieboO(dz,h,o={}){const T=dz*24+h;Object.assign(o,{T,az:skad(dz),ci:0,ciOd:-999,ciDo:999,cs:0,csOd:-999,csDo:999,as:0,asOd:999,asDo:999,ns:0,nsOd:999,nsDo:999,cu:0,wys:0,st:0,stOd:3,wal:0,walS:99,des:0,desOd:999,desDo:999,burze:[],rozb:0,burza:0,front:0,moc:0,x:-99,y:-99});
  /* cirrusy zostają na noc i przechodzą płynnie w następny dzień */
  const r=rodzajDnia(dz),j=rodzajDnia(dz+1),w=rodzajDnia(dz-1),n=gl(22,24,h)*.5,p=(1-gl(0,2,h))*.5;o.ci=mix(mix(r.ci,j.ci,n),w.ci,p)*min(gl(0,.8,h),gl(24,23.2,h));/* o północy zmienia się wiatr, więc na tę chwilę niebo pustoszeje */doba(h,r,o);
  /* daleka burza nad górami: cały wieczór stoi na horyzoncie i nigdy tu nie dochodzi */
  if(r.lad){const g=gl(12.2,16.5,h)*(1-gl(21,23.5,h));if(g>.02){const a=.55+los(dz,35)*.9,d=27+5*los(dz,36);o.burze.push({x:sin(a)*d,z:cos(a)*d,top:2.2+8.6*g,r:2.4+3.4*g,kow:gl(.62,1,g)*10,n:los(dz,37)*40,w:1,des:.7*gl(.8,1,g)*(1-gl(19.5,21.5,h))})}}
  for(const D of [dz-1,dz,dz+1]){const q=deszczDnia(D);if(!q)continue;const x=T-q.od,y=T-q.do;if(x<-9||y>7)continue;const az=skad(D),fx=sin(az),fz=cos(az),V=PREDKOSC;o.az=az;o.rozb=1;o.x=x;o.y=y;o.moc=q.moc;
    const suchy=1-gl(-9,-7,x)*(1-gl(1.2,3.5,y));/* zwykłe chmury dnia ustępują tym, które niosą deszcz */
    if(q.moc<=BURZA){o.front=1;const kr=(v,x0)=>-v*(x-x0),ty=(v,y0)=>-v*(y-y0);
      o.cu*=suchy;o.st*=suchy;o.burze.length*=suchy>.5?1:0;const zos=1-gl(.6,3,y);
      /* gdy cirrusy były od rana, tylko gęstnieją; inaczej nadciągają od morza */if(o.ci>.3){o.ci=mix(o.ci,.95,gl(-7,-5,x))*zos}else if(x<-7)o.ci*=suchy;else{o.ci=.95*zos;o.ciOd=kr(62,-5.1)}o.ciDo=y>-3?ty(70,.55)+40:999;
      o.cs=.85*zos;o.csOd=kr(50,-3.5);o.csDo=y>-3?ty(60,.42):999;
      o.as=1*zos;o.asOd=kr(27,-1.95);o.asDo=y>-3?ty(34,.30):999;
      o.ns=1*zos;o.nsOd=kr(15,-.55);o.nsDo=y>-3?ty(17,.14):999;
      o.des=(.55+.6*q.moc)*zos;o.desOd=kr(15,-.05);o.desDo=y>-3?ty(17,-.02):999;
      /* po deszczu zostają białe cumulusy, jeśli jest jeszcze dzień */
      const po=gl(.25,1.1,y)*(1-gl(18.6,21,h))*gl(6,9,h)*(1-gl(5,7,y));if(po>.01){o.cu=max(o.cu,.75*po);o.wys=max(o.wys,.55)}}
    else{o.burza=1;const dl=q.do-q.od,mid=(q.od+q.do)/2,s=V*(mid-T),a=V*dl/2+1.0,g=gl(-5.2,-2.9,x),kon=1-gl(2.2,5,y),px=cos(az),pz=-sin(az);
      /* ciepły dzień: najpierw zwykłe cumulusy, coraz wyższe; gdy wieże są już blisko, małe chmury gasną w ich cieniu */
      const u=h+(D-dz)*24;o.cu=max(o.cu*suchy,.8*gl(-7.5,-4.5,x)*gl(8.2,10.5,h)*(1-gl(-1.3,-.35,x)));o.wys=max(o.wys*suchy,mix(.5,1.35,gl(-6,-2,x)));o.ci=max(o.ci*suchy,.25);
      if(x>-5.4&&kon>.02){const b=(d,bok,R,H,k,nr,war=1)=>{const G=gl(-5.2+war*.35,-2.9+war*.4,x);if(G<.02)return;o.burze.push({x:fx*d+px*bok,z:fz*d+pz*bok,top:1.9+(H-1.9)*G*(.55+.45*kon),r:mix(1.5,R,G)*(.6+.4*kon),wzd:nr===0?mix(1,a/R,gl(-2.2,-.6,x)):1,kow:k*gl(.72,1,G)*(1+1.2*gl(-1.9,-.2,x)),n:los(D,40+nr)*40+nr*7,w:kon,des:gl(-3.2,-2.2,x)*(1-gl(.9,2.4,y))*(nr?.8:1.1)})};
        b(s,(los(D,51)-.5)*3,7.0,11.2,8.6,0,0);b(s+3.5,-15-4*los(D,52),4.6,8.8+los(D,54),6,1,1);b(s+6,14+6*los(D,53),4.2,7.6+1.4*los(D,55),6,2,2.2)}
      o.wal=gl(-1.9,-1.0,x)*(1-gl(.05,.35,x));o.walS=s+a;o.walS=-V*(x+.10);
      const po=gl(.45,1.3,y)*(1-gl(18.6,21,h))*gl(6,9,h)*(1-gl(5,7,y));if(po>.01){o.cu=max(o.cu,.7*po);o.wys=max(o.wys,.6)}}}
  return o}
