/* Niższe poziomy jaskini: z wielkiej sali schodzi się po drabinie pionową czeluścią (la sima) do dawnego wyrobiska, a stamtąd drugą czeluścią
   nad podziemną rzekę. Tu są tylko liczby, bez three.js: kształt skały (skala), podłoga, po której się chodzi, i miejsca rzeczy.
   Układ ten sam co w kras-uklad.js (układ jeziora); funkcje z „na mapie” w opisie biorą współrzędne mapy. */
import {PRZES,GATERY} from './kras-uklad.js';
const {sin,cos,abs,hypot,sqrt,pow,min,max,floor}=Math,kl=(x,a=0,b=1)=>x<a?a:x>b?b:x,gl=(a,b,x)=>{x=kl((x-a)/(b-a));return x*x*(3-2*x)};
export const [DX,DZ]=PRZES,SALA=-6.72;
/* podłogi: 0 – wyrobisko, 1 – rzeka */
export const POZ=[{f:-12.2,h:3.2},{f:-17.4,h:3.9}];
/* czeluście: [x, z, promień, od, do]; pierwsza z sali do wyrobiska, druga niżej */
export const SIMA=[{x:76.5,z:65.3,r:1.15,g:SALA,d:POZ[0].f},{x:65.2,z:76.1,r:.98,g:POZ[0].f,d:POZ[1].f}];
/* otwór nad pierwszą czeluścią: tędy chodzi kosz dźwigu z łąki aż na dno wyrobiska */
export const KOSZ={x:77.05,z:65.3},BOCA={x:77.05,z:65.3,r:.95};
/* sale: [poziom, x, z, a, b, wysokość]; korytarze: [poziom, promień, wysokość, punkty osi] */
const SALE=[[0,76.3,65.5,2.75,2.55,3.2],[0,71.2,69.3,3.3,2.5,2.95],[0,65.5,75.3,2.7,2.5,2.9],[1,65.3,76.6,2.4,2.3,3.0],[1,70.6,79.0,4.6,3.0,3.9]];
const KOR=[[0,1.30,2.35,[[75.2,66.3],[73.6,67.6],[72.4,68.6]]],[0,1.22,2.25,[[69.6,70.6],[68.6,72.2],[67.1,73.2],[66.0,74.6]]],[1,1.35,2.5,[[66.6,77.0],[68.2,78.0],[69.4,78.6]]],[1,1.05,1.9,[[73.6,79.6],[75.6,80.4],[77.0,80.2]]],[1,.95,1.55,[[67.6,80.4],[65.8,82.0],[64.4,83.0]]]];
/* podziemna rzeka: wypływa spod ściany, przecina dolną salę i znika w zalanym korytarzu (el sifón); y – lustro */
export const RZEKA_P={y:POZ[1].f-.16,os:[[64.4,83.0],[65.8,82.0],[67.6,80.9],[69.6,80.6],[71.6,80.5],[73.6,80.2],[75.6,80.4],[77.0,80.2]],r:.78},SIFON={x:75.9,z:80.3,a:1.35,b:.95};
/* strużki z ciasnych dziur w sali spadają tu ze stropu, zbiegają się i razem spływają do drugiej czeluści */
export const SPADA=[[GATERY[0][0],GATERY[0][1]],[GATERY[1][0],GATERY[1][1]]];
export const STRUGA=[[[77.15,67.35],[76.4,67.55],[75.2,67.15],[74.0,67.95],[73.1,68.45],[72.2,68.75]],[[72.05,68.6],[71.0,69.2],[69.8,70.0],[69.2,71.1],[68.55,72.0],[67.6,72.55],[66.7,73.25],[66.25,74.2],[65.95,75.05],[65.6,75.45]]];
const odl=(x,z,l)=>{let m=99;for(let i=0;i<l.length-1;i++){const [a,b]=l[i],u=l[i+1][0]-a,v=l[i+1][1]-b,t=kl(((x-a)*u+(z-b)*v)/(u*u+v*v)),d=hypot(x-a-u*t,z-b-v*t);if(d<m)m=d}return m};
export const doStrugi=(x,z)=>min(odl(x,z,STRUGA[0]),odl(x,z,STRUGA[1])),doRzeki=(x,z)=>odl(x,z,RZEKA_P.os),sifonD=(x,z)=>(hypot((x-SIFON.x)/SIFON.a,(z-SIFON.z)/SIFON.b)-1)*SIFON.b;
const zlej=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25},wiecej=(a,b,k)=>-zlej(-a,-b,k);
const szum=(x,y,z)=>sin(x*1.15+1.7*sin(z*.71))*cos(y*1.05+x*.35)*.5+sin(z*1.37+y*.8+2*sin(x*.53))*.32+sin(x*2.9+z*2.3)*sin(y*2.7+z*1.1)*.20,drobny=(x,y,z)=>sin(x*6.1+z*3.7+sin(y*4))*sin(y*5.3+z*4.1)*.5+sin(y*9+szum(x,y,z)*5)*.5;
/* podłoga bez ścian: lekko nierówna, z rowkiem strugi i korytem rzeki */
export function dno(p,x,z){const f=POZ[p].f+.07*sin(x*1.9+sin(z*1.3))*sin(z*2.1)+.03*sin(x*5+z*4);if(!p)return f-.09*gl(.34,.10,doStrugi(x,z));const d=doRzeki(x,z);return min(f-.52*gl(1.15,.45,d),f-1.5*gl(.35,-.55,sifonD(x,z)))}
/* odległość od skały: ujemna w powietrzu, dodatnia w skale */
export function skala(x,y,z){let d=9;
  for(const p of [0,1]){const F=POZ[p].f;if(y>F+5.2||y<F-2.6)continue;const v=max(0,y-F),q=v*v*v;let e=9;
    for(const [n,a,b,ra,rb,h] of SALE){if(n!==p)continue;const X=abs(x-a),Z=abs(z-b);if(X>ra+2||Z>rb+2)continue;const k=min(ra,rb,h),u=X/ra,w=Z/rb;e=zlej(e,(Math.cbrt(pow(hypot(u,w),3)+q/(h*h*h))-1)*k,.7)}
    for(const [n,r,h,l] of KOR){if(n!==p)continue;const m=odl(x,z,l);if(m>r+2)continue;e=zlej(e,(pow(pow(m/r,2.6)+pow(v/h,2.6),.3846)-1)*min(r,h)*.95,.6)}
    if(e<2.2){e+=szum(x,y,z)*.34+drobny(x,y,z)*.045;/* tuż nad podłogą ściana nie wchodzi pod nogi */e=wiecej(e,dno(p,x,z)-y,.22)}d=min(d,e)}
  for(const s of SIMA){if(y<s.d+1.2||y>s.g+1)continue;const m=hypot(x-s.x,z-s.z);if(m>s.r+2.4)continue;d=zlej(d,m-s.r-.10+szum(x*1.6,y*1.3,z*1.6)*.12+drobny(x,y,z)*.04,.55)}
  return d}
/* granice siatki, z której powstaje ściana */
export const SIATKA={x:[60.6,80.4],y:[-19.2,SALA+.12],z:[61.6,84.4]};
/* wysokość podłogi, po której się idzie; tam, gdzie nie da się stanąć, bardzo wysoka. Liczona po kawałku i zapamiętywana */
const KR=.2,pam=[new Map(),new Map()];
function wezel(p,i,j){const k=i*4096+j,M=pam[p];let v=M.get(k);if(v!==undefined)return v;const x=i*KR,z=j*KR,F=POZ[p].f;let a=dno(p,x,z);
  if(skala(x,a+.12,z)>-.02){/* kamień albo ściana: szuka wierzchu */a=F+4}
  for(const h of [.35,.8,1.3,1.7])if(a<F+2&&skala(x,a+h,z)>-.26)a=F+4;
  if(a<F-.86)a=F+4;/* druga czeluść i głęboka woda */const s=SIMA[1];if(!p&&hypot(x-s.x,z-s.z)<s.r+.30)a=F+4;M.set(k,a);return a}
export function podloga(p,x,z){const u=x/KR,v=z/KR,i=floor(u),j=floor(v),f=u-i,g=v-j,a=wezel(p,i,j),b=wezel(p,i+1,j),c=wezel(p,i,j+1),d=wezel(p,i+1,j+1);return(a+(b-a)*f)*(1-g)+(c+(d-c)*f)*g}
const wObrysie=(x,z)=>x>SIATKA.x[0]&&x<SIATKA.x[1]&&z>SIATKA.z[0]&&z<SIATKA.z[1];
/* na mapie: 0 – nigdzie tutaj, 1 – wyrobisko, 2 – rzeka; y to wysokość stóp */
export const podziemie=(x,z,y)=>y>-9.4||y<-20||!wObrysie(x-DX,z-DZ)?0:y>-14.6?1:2;
export const gruntPodziemi=(x,z,y)=>podloga(podziemie(x,z,y)-1,x-DX,z-DZ);
/* czy w tym miejscu sali jest otwór (układ jeziora) */
export const przySimie=(x,z,m=0)=>hypot(x-SIMA[0].x,z-SIMA[0].z)<SIMA[0].r+m;
/* otwory w siatkach terenu, na mapie: w dnie sali i w łące */
export const wOtworze=(x,z,gora)=>gora?hypot(x-DX-BOCA.x,z-DZ-BOCA.z)<BOCA.r+.12:hypot(x-DX-SIMA[0].x,z-DZ-SIMA[0].z)<SIMA[0].r+.16;
/* punkt na ścianie poziomu p, widziany ze środka (x, z) w kierunku a na wysokości y (układ jeziora); n – kierunek od ściany do wnętrza */
export function promien(p,x,z,a,y){const u=sin(a),v=cos(a);let d=.3,b=.12;while(d<8&&skala(x+u*d,y,z+v*d)<0)d+=b;for(let i=0;i<5;i++){b/=2;d+=skala(x+u*d,y,z+v*d)<0?b:-b}const X=x+u*d,Z=z+v*d,e=.05,o=skala(X,y,Z);let q=o-skala(X+e,y,Z),r=o-skala(X,y+e,Z),t=o-skala(X,y,Z+e);const l=hypot(q,r,t)||1;return{x:X,y,z:Z,d,n:[q/l,r/l,t/l]}}
/* czy między okiem k a punktem p (na mapie) jest skała: dotyczy tylko niższych poziomów; null – nie dotyczy */
export function zaSkala(k,p){const a=k.y<-9,b=p.y<-9;if(!a&&!b)return null;const L=hypot(p.x-k.x,p.y-k.y,p.z-k.z),n=min(24,Math.ceil(L/.4));for(let i=1;i<n;i++){const t=i/n;if((1-t)*L<.7)break;const y=k.y+(p.y-k.y)*t;if(y>SALA-.2){if(hypot(k.x+(p.x-k.x)*t-DX-SIMA[0].x,k.z+(p.z-k.z)*t-DZ-SIMA[0].z)>6)return true;continue}if(skala(k.x+(p.x-k.x)*t-DX,y,k.z+(p.z-k.z)*t-DZ)>.12)return true}return false}
/* bryły, które da się wydobyć: [rodzaj, x, z, kąt, pod którym siedzi w ścianie]; miejsce liczy pozo.js */
export const BRYLY=[['alabastro',71.2,69.3,1.50],['mena',71.2,69.3,-2.62],['marmol',71.2,69.3,.02],['geoda',65.5,75.3,-2.44],['mena',76.3,65.5,-2.62],['alabastro',65.5,75.3,.87]];
