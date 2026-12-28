/* Villaluna: teren, kanion, morze, latarnia, wieś i domy. Tu powstaje to, co się nie zmienia, oraz domy budowane etapami. */
import {rodowod} from './drzewo.js';import {krzeslo,siedzisko,zdejmijSiedzisko,SIEDZENIA} from './asiento.js';
import {CZ,CZ_MEBLI,uCioci,drobiazgi,stworzenia} from './slowa.js';import {zlejGlebe} from './gleba.js';import {kury} from './kury.js';import {cementerio} from './cementerio.js';import {domMlynarza} from './familia.js';import {choza} from './choza.js';import {domPalomeros,poMeblach} from './palomeros-dom.js';import {stolPodWinorosla} from './mesa.js';import {podworko} from './era.js';import {mlyn,podlogaMlyna} from './molino.js';import {ogrodki} from './ogrodki.js';
import {domy as X_domy,OKIENNICE as X_OKIENNICE,lampaNr as X_lampaNr,naftowa as X_naftowa,TERU,THREE,V,dotyk,rng,R,kl,gl,mix,scena,czas,slonceU,srodekU,fbm,MORZE,SW,srodekKan,srodekRzeki,lacha,skarpa,MOST,ZEJSCIE,DROGI,odLinii,odDrogi,dnoKan,lustroRzeki,RZEKA,H,trawaTu,PLAC,mat,CZE,cele,przeszkody,macierz,tu,w,daj,zlej,grupa,klocek,decha,toczony,walec,luk,slowo,przeszkoda,pek,korona,zlejLiscie,pien,drzewoP,oliwka,cyprys,donica,okno,kinkiet,lampy,polac,dom,dzwonnica,plac,trawa,dachy,cienie,krople,stanKr,NX,NZ,GS,GSY,gX,gZ,KRAWEDZ} from './silnik.js';
import {gdzie,mokroD} from './dorzecze.js';
import {gatunki,miejsca} from './especies.js';
import {zbudujMost} from './most.js';
import {izba,umebluj} from './izby.js';
import {parque} from './escuela.js';
import {buduj as okiennice} from './okiennice.js';import {buduj as ventanas} from './ventanas.js';
import {zapasy} from './zapasy.js';
import {SX,SZ,murStudni} from './studnia.js';import {bezTrawyKras,jezD,bagD,wKrasie,strumyk,osJaskini,szerJaskini,nadJaskinia,lejD} from './kras.js';
import {podziemie,gruntPodziemi,wOtworze as otworJ} from './pozo-uklad.js';export {podziemie};
import {cuesta} from './cuesta.js';import * as CZ_WOZU from './woz.js';import * as CZ_KRASU from './krasowe.js';import {monte} from './monte.js';import {gigantes} from './gigantes.js';import {naCuescie,rosnieTu} from './cuesta-uklad.js';
import {krasowe,dachK,barwaKrasu} from './krasowe.js';import {mogot} from './mogot-skala.js';import {faro,podlogaFaro} from './faro.js';import {mostek} from './mostek.js';
import {alkowa} from './alcoba.js';import {wieza} from './wieza.js';
import {nurt,barwaBrzegu} from './nurt.js';import {gospodarstwo} from './obora.js';import {ruinas} from './ruinas.js';
import {urwiska} from './urwiska.js';import {eratyki} from './eratyki.js';import {retrete} from './retrete.js';
import {lachy} from './lachy.js';
import {port} from './port.js';
import {Pismo,kapnij} from './pismo.js';import {deska,kroje} from './rotulos.js';
import {obejscia,stragan} from './obejscia.js';
import {markiza} from './markiza.js';import {chleb} from './pan.js';
import {wiezaDol} from './torre.js';import {gora,cuerda} from './campanario.js';

/* ---------- siatka terenu: raz policzona, potem czytana przez obraz, trawę i chodzenie ---------- */
const HT=new Float32Array((NX+1)*(NZ+1));
export function policzTeren(){for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++)HT[j*(NX+1)+i]=H(SW.x+i/NX*SW.w,SW.z+j/NZ*SW.d);
  GSY.forEach((b,nr)=>{const {k,n,m}=b,h=b.h=new Float32Array((n+1)*(m+1)),d=b===GS?b.d=new Float32Array((n+1)*(m+1)):null;for(let j=b.j0;j<b.j1;j++)for(let i=b.i0;i<b.i1;i++)KTORY[j*NX+i]=nr+1;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const q=j*(n+1)+i,x=b.X(i),z=b.Z(j);h[q]=H(x,z);if(d)d[q]=h[q];if(!i||!j||i===n||j===m)continue;if(d)d[q]=nadJaskinia(x,z,2)?Math.max(h[q],H(x,z,0,1)):h[q]}});GSY.forEach(brzegB)}
/* brzeg gęstego kawałka leży dokładnie na rzadszej siatce, więc nigdzie nie ma szpary; gdzie stykają się dwa gęste, zostaje gęsty (strumyk płynie przez styk) */
function brzegB(b){const {k,n,m,h,d}=b,g=(i,j)=>HT[(b.j0+j)*(NX+1)+b.i0+i],obok=(i,j)=>KTORY[(b.j0+j)*NX+b.i0+i];for(let j=0;j<=m;j++)for(let i=0;i<=n;i+=!j||j===m?1:n){const q=j*(n+1)+i,a=i/k|0,c=j/k|0,f=i/k-a,e=j/k-c;if(f>.001&&obok(a,j?c:-1)||e>.001&&obok(i?a:-1,c))continue;h[q]=f>.001?mix(g(a,c),g(a+1,c),f):e>.001?mix(g(a,c),g(a,c+1),e):g(a,c);if(d)d[q]=h[q]}}
/* który gęsty kawałek leży w tym oczku rzadkiej siatki (0 – żaden) */
const KTORY=new Uint8Array(NX*NZ);
const zGestej=(B,T,u,v)=>{const {k,n,m}=B;u=kl((u-B.i0)*k,0,n-.001);v=kl((v-B.j0)*k,0,m-.001);const i=u|0,j=v|0,f=u-i,g=v-j,q=j*(n+1)+i,a=T[q],b=T[q+1],c=T[q+n+1],d=T[q+n+2];return f+g<1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g)};
/* łąka nad jaskinią; poza nią to samo co ziemia */
export function ziemiaD(x,z){const u=(x-SW.x)/SW.w*NX,v=(z-SW.z)/SW.d*NZ;return u>=GS.i0&&u<GS.i1&&v>=GS.j0&&v<GS.j1?zGestej(GS,GS.d,u,v):ziemia(x,z)}
export function ziemia(x,z){ // ten sam podział na trójkąty co w siatce
  const u=kl((x-SW.x)/SW.w*NX,0,NX-.001),v=kl((z-SW.z)/SW.d*NZ,0,NZ-.001);const i=u|0,j=v|0,w=KTORY[j*NX+i];if(w)return zGestej(GSY[w-1],GSY[w-1].h,u,v);const f=u-i,g=v-j,q=j*(NX+1)+i,a=HT[q],b=HT[q+1],c=HT[q+NX+1],d=HT[q+NX+2];return f+g<1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g);
}
/* ta sama siatka, ale sprzed schodów, jeziorka i jaskini: czytają ją tylko losowania roślin, żeby nic innego nie zmieniło miejsca */
const nowe=(x,z)=>x>14&&x<110&&z>43&&z<96||x>-2&&x<78&&z>60&&z<116||x>34&&x<96&&z>-64&&z<18||x>55&&x<96&&z>17&&z<33||gdzie(x,z)>=0||x>130&&z<-24;
/* wykopy szosy i drogi do latarni (silnik.js) */const wykop=(x,z)=>x>137&&x<191&&z>-3&&z<37;
export function ziemiaS(x,z){if(!nowe(x,z)&&!wykop(x,z))return ziemia(x,z);const u=kl((x-SW.x)/SW.w*NX,0,NX-.001),v=kl((z-SW.z)/SW.d*NZ,0,NZ-.001),i=u|0,j=v|0,f=u-i,g=v-j,h=(a,b)=>Math.fround(H(SW.x+(i+a)/NX*SW.w,SW.z+(j+b)/NZ*SW.d,1)),b=h(1,0),c=h(0,1);if(f+g<1){const a=h(0,0);return a+(b-a)*f+(c-a)*g}const d=h(1,1);return d+(c-d)*(1-f)+(b-d)*(1-g)}
const stromoS=(x,z)=>Math.hypot(ziemiaS(x+1,z)-ziemiaS(x-1,z),ziemiaS(x,z+1)-ziemiaS(x,z-1))/2;
const stromo=(x,z)=>Math.hypot(ziemia(x+1,z)-ziemia(x-1,z),ziemia(x,z+1)-ziemia(x,z-1))/2;

/* podłogi nad ziemią: most, pomost, domy; [x1,z1,x2,z2,y] w osiach świata albo funkcja */
export const podlogi=[],sciany=[],wnetrza=[],bryly=[];
const JASK={x:3000,z:0,r:60};
export {JASK};
/* ---------- dom cioci ma trzy poziomy: piwnicę pod klapą, izbę i strych nad kuchnią (układ domu, y od podłogi izby) ---------- */
export const PIW={x0:-3.7,x1:2.1,z0:-3.05,z1:1.15,y:-3.0,su:-.80},KL={x0:-2.95,x1:-1.85,z0:-2.75,z1:-1.90},LUC={x:.62,y:-1.17,a:.74,b:.40},STR={x0:-4.36,x1:-2.32,z:3.36,y:2.35},OTW={x0:-3.22,x1:-2.42,z0:-.95,z1:.22},OKO={y:3.86,r:.24},GORA=z=>2.98+Math.tan(.4)*(3.5-Math.abs(z));
/* otwory w ziemi pod klapami w podłogach: m – z świata do układu klapy, c – środek */
export const DZIURY=[{r:.88,c:{x:SX,z:SZ}}];/* r: okrągły otwór studni */
const lokC=(x,z)=>{const c=Math.cos(CIOCIA.ry),s=Math.sin(CIOCIA.ry),a=x-CIOCIA.x,b=z-CIOCIA.z;return[a*c-b*s,a*s+b*c]};
/* −1 w piwnicy, 1 na strychu, 0 wszędzie indziej */
export function poziom(x,z,y){if(Math.abs(x-CIOCIA.x)>6||Math.abs(z-CIOCIA.z)>6)return 0;const Y=y-CIOCIA.y-.22;if(Y>-.95&&Y<STR.y-.5)return 0;const [a,b]=lokC(x,z);return Y<0?a>PIW.x0-.1&&a<PIW.x1+.1&&b>PIW.z0-.1&&b<PIW.z1+.1?-1:0:Y<STR.y+2&&a>STR.x0&&a<STR.x1+.2&&Math.abs(b)<STR.z?1:0}
export function grunt(x,z,y=1e9){
  if(Math.abs(x-JASK.x)<90)return 0;if(y<-9.4&&podziemie(x,z,y))return gruntPodziemi(x,z,y);if(poziom(x,z,y)<0)return CIOCIA.y+.22+PIW.y;
  let h=ziemia(x,z);MOSTX.x=x;MOSTX.z=z;for(const p of podlogi){const a=x-p.x,b=z-p.z,X=a*p.c-b*p.s,Z=a*p.s+b*p.c;if(Math.abs(X)>p.a||Math.abs(Z)>p.b)continue;const q=p.nx?p.y+p.nx*X:p.y;if(q>h&&q<y+.7)h=q}
  {const c=naCuescie(x,z);if(c!==null&&c>h&&c<y+.7)h=c}const s=dachK(x,z);if(s!==null&&s>h&&s<y+.7)h=s;const m=x<147?podlogaMlyna(x,z,y):podlogaFaro(x,z,y);if(m!==null&&m>h)h=m;return h;
}
export function podloga(x,y,z,a,b,ry=0){const p=V(x,y,z).applyMatrix4(tu()),e=tu().elements,k=Math.atan2(e[8],e[0])+ry;const o={x:p.x,z:p.z,a:a/2,b:b/2,c:Math.cos(k),s:Math.sin(k),y:p.y};podlogi.push(o);return o}
/* ściana: odcinek, przez który się nie przejdzie */
export function sciana(x1,z1,x2,z2,r=.12){const a=V(x1,0,z1).applyMatrix4(tu()),b=V(x2,0,z2).applyMatrix4(tu()),o={x1:a.x,z1:a.z,x2:b.x,z2:b.z,r,y:a.y};sciany.push(o);return o}

/* zmiana kawałka terenu w trakcie gry (działki): f(x,z,wysokość naturalna) → [wysokość, goła ziemia 0–1, trawa 0–1].
   Zawsze liczona od stanu naturalnego, więc można ją powtarzać. Gęsta siatka przy leju zostaje nietknięta. */
let siatkaT=null,HT0=null,KS0=null,TR0=null,czekaT=0;
export const KWIATY=[];
const glina=new THREE.Color(.92,.66,.46),kT=new THREE.Color();
export function zmienTeren(x0,z0,x1,z1,f){
  if(!siatkaT)return;const {ps,ks,ns,aP,aK,aN}=siatkaT,W=NX+1,dx=SW.w/NX,dz=SW.d/NZ;HT0??=HT.slice();KS0??=ks.slice();
  const i0=kl(Math.floor((x0-SW.x)/dx),1,NX-1),i1=kl(Math.ceil((x1-SW.x)/dx),1,NX-1),j0=kl(Math.floor((z0-SW.z)/dz),1,NZ-1),j1=kl(Math.ceil((z1-SW.z)/dz),1,NZ-1);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(i>=GS.i0&&i<=GS.i1&&j>=GS.j0&&j<=GS.j1)continue;const q=j*W+i,[h,g]=f(SW.x+i*dx,SW.z+j*dz,HT0[q]);HT[q]=h;ps[q*3+1]=h;kT.setRGB(KS0[q*3],KS0[q*3+1],KS0[q*3+2]).lerp(glina,g*.92);ks[q*3]=kT.r;ks[q*3+1]=kT.g;ks[q*3+2]=kT.b}
  const v=V();for(let j=j0-1;j<=j1+1;j++)for(let i=i0-1;i<=i1+1;i++){if(i<1||j<1||i>=NX||j>=NZ)continue;const q=j*W+i;v.set((HT[q-1]-HT[q+1])/(2*dx),1,(HT[q-W]-HT[q+W])/(2*dz)).normalize();ns[q*3]=v.x;ns[q*3+1]=v.y;ns[q*3+2]=v.z}
  for(const a of [aP,aK,aN]){for(let j=j0-1;j<=j1+1;j++)a.addUpdateRange((j*W+i0-1)*3,(i1-i0+3)*3);a.needsUpdate=true}
  // gęste kawałki nad strumykami (przy jaskini budować nie wolno)
  for(const b of GSY){if(!b.g||x1<b.X(0)||x0>b.X(b.n)||z1<b.Z(0)||z0>b.Z(b.m))continue;const {k,n,m,h,g}=b,S=n+1;b.h0??=h.slice();b.k0??=g.ks.slice();
    const a0=kl((i0-b.i0)*k-k,0,n),a1=kl((i1-b.i0)*k+k,0,n),c0=kl((j0-b.j0)*k-k,0,m),c1=kl((j1-b.j0)*k+k,0,m);
    for(let j=c0;j<=c1;j++)for(let i=a0;i<=a1;i++){const q=j*S+i,[y,u]=f(b.X(i),b.Z(j),b.h0[q]);h[q]=y;kT.setRGB(b.k0[q*3],b.k0[q*3+1],b.k0[q*3+2]).lerp(glina,u*.92);g.ks[q*3]=kT.r;g.ks[q*3+1]=kT.g;g.ks[q*3+2]=kT.b}
    brzegB(b);for(let j=c0;j<=c1;j++)for(let i=a0;i<=a1;i++){const q=j*S+i;g.ps[q*3+1]=h[q]}normalneB(b,h,g.ns,a0,a1,c0,c1);for(const a of [g.aP,g.aN,g.aK]){for(let j=c0;j<=c1;j++)a.addUpdateRange((j*S+a0)*3,(a1-a0+1)*3);a.needsUpdate=true}}
  // trawa i kwiaty czytają to samo
  const t=TERU.value;if(t){const d=t.image.data,n=t.image.width;TR0??=d.slice();const a0=kl(Math.floor((x0-SW.x)/SW.w*n-.5),0,n-1),a1=kl(Math.ceil((x1-SW.x)/SW.w*n),0,n-1),b0=kl(Math.floor((z0-SW.z)/SW.d*n-.5),0,n-1),b1=kl(Math.ceil((z1-SW.z)/SW.d*n),0,n-1);
    for(let b=b0;b<=b1;b++)for(let a=a0;a<=a1;a++){const q=(b*n+a)*4,x=(a+.5)/n*SW.w+SW.x,z=(b+.5)/n*SW.d+SW.z,o=f(x,z,TR0[q]);d[q]=o[0];d[q+1]=TR0[q+1]*o[2]}clearTimeout(czekaT);czekaT=setTimeout(()=>{t.needsUpdate=true},60)}
  const zm=new Set();for(const k of KWIATY){if(k.x<x0||k.x>x1||k.z<z0||k.z>z1)continue;const [h,g]=f(k.x,k.z,k.h);k.m.getMatrixAt(k.i,mT);mT.elements[13]=g>.3?-90:k.y+h-k.h;k.m.setMatrixAt(k.i,mT);zm.add(k.m)}for(const m of zm)m.instanceMatrix.needsUpdate=true;
}
const mT=new THREE.Matrix4();
/* ---------- krajobraz ---------- */
const vN=V();function normalneB(b,T,no,i0=0,i1=b.n,j0=0,j1=b.m){const {n,m}=b,S=n+1,dx=SW.w/NX/b.k,dz=SW.d/NZ/b.k;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const q=j*S+i;if(!i||!j||i===n||j===m){const x=b.X(i),z=b.Z(j);vN.set((ziemia(x-1,z)-ziemia(x+1,z))/2,1,(ziemia(x,z-1)-ziemia(x,z+1))/2)}else if(b.d){/* nad jaskinią są dwie warstwy: sąsiad to ta, która leży bliżej */const y=T[q],s=e=>Math.abs(b.d[e]-y)<Math.abs(b.h[e]-y)?b.d[e]:b.h[e];vN.set((s(q-1)-s(q+1))/(2*dx),1,(s(q-S)-s(q+S))/(2*dz))}else vN.set((T[q-1]-T[q+1])/(2*dx),1,(T[q-S]-T[q+S])/(2*dz));vN.normalize();no[q*3]=vN.x;no[q*3+1]=vN.y;no[q*3+2]=vN.z}}
/* kolor ziemi w tym miejscu, żeby to, co stoi na łące, mogło się z nią zlać */
export let barwaTerenu=null;
export const DAL={p:null};
export function krajobraz(){
  const n=(NX+1)*(NZ+1),ps=new Float32Array(n*3),ks=new Float32Array(n*3),us=new Float32Array(n*2),k=new THREE.Color(),W=NX+1;
  const barwa=(x,z,y,wn,h0)=>{const t=trawaTu(x,z,0,undefined,h0),f=fbm(x/90+3,z/90+3,12,3,140),mokro=gl(-24.6,-26,y);
    k.setRGB(mix(1.12,mix(.42,.80,f),t),mix(1,mix(.88,1.02,f),t),mix(.86,.34,t));
    const pl=gl(-19,-23.2,y),dol=Math.abs(x-srodekKan(z))<22&&z>-50;k.lerp(new THREE.Color(1.74,1.72,1.74),pl);
    /* łachy: jasny, a tuż nad wodą mokry piasek; podcięty brzeg: ciemniejsza, świeżo odsłonięta ziemia */
    if(dol){const nad=y-lustroRzeki(z),la=lacha(x,z),sk=skarpa(x,z),fi=.93+.14*fbm(x/9+z/31,z/9,8,2,19);if(la>0)k.lerp(new THREE.Color(1.80*fi,1.76*fi,1.72*fi),la*gl(-1.2,-.2,nad));if(sk>0)k.lerp(new THREE.Color(1.14*fi,.98*fi,.78*fi),sk*gl(-.9,-.1,nad)*.9);if(nad<.34)k.multiplyScalar(1-.34*gl(.34,.06,nad)*Math.max(la,sk))}k.multiplyScalar(1-mokro*.35);
    const po=Math.max(Math.abs(x+42)-10.5,Math.abs(z-64)-8.5);if(po<0)k.lerp(new THREE.Color(.62,.45,.34),gl(0,-1.2,po));if(wKrasie(x,z))barwaKrasu(x,z,y,k,wn);if(gdzie(x,z)>=0)barwaBrzegu(x,z,y,k);return k};barwaTerenu=(x,z,y)=>barwa(x,z,y,0);
  for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const q=j*W+i,x=SW.x+i/NX*SW.w,z=SW.z+j/NZ*SW.d,y=HT[q];ps.set([x,y,z],q*3);us.set([x*.22,z*.22],q*2);barwa(x,z,y,0,y);ks.set([k.r,k.g,k.b],q*3)}
  const aP=new THREE.BufferAttribute(ps,3),aK=new THREE.BufferAttribute(ks,3),aU=new THREE.BufferAttribute(us,2),ns=new Float32Array(n*3),dx=SW.w/NX,dz=SW.d/NZ,v=V();
  for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const h=(a,b)=>HT[kl(b,0,NZ)*W+kl(a,0,NX)];v.set((h(i-1,j)-h(i+1,j))/(2*dx),1,(h(i,j-1)-h(i,j+1))/(2*dz)).normalize();ns.set([v.x,v.y,v.z],(j*W+i)*3)}
  const aN=new THREE.BufferAttribute(ns,3),KX=8,KZ=6;siatkaT={ps,ks,ns,aP,aK,aN};
  // pod klapami do piwnic ziemia ma otwory: kilka oczek siatki dzieli się na drobne, a te pod klapą znikają
  const lata=[],dziura=(i,j)=>{const x=SW.x+(i+.5)*dx,z=SW.z+(j+.5)*dz;return DZIURY.some(q=>Math.hypot(x-q.c.x,z-q.c.z)<.75+Math.hypot(dx,dz)/2)},wDziurze=(x,z)=>DZIURY.some(q=>{if(Math.abs(x-q.c.x)>1||Math.abs(z-q.c.z)>1)return false;if(q.r)return Math.hypot(x-q.c.x,z-q.c.z)<q.r;const p=V(x,0,z).applyMatrix4(q.m);return p.x>q.x0-.03&&p.x<q.x1+.03&&p.z>q.z0-.03&&p.z<q.z1+.03});
  for(let b=0;b<KZ;b++)for(let a=0;a<KX;a++){const ix=[],i0=a*NX/KX|0,i1=(a+1)*NX/KX|0,j0=b*NZ/KZ|0,j1=(b+1)*NZ/KZ|0,bb=new THREE.Box3();for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){if(KTORY[j*NX+i])continue;const q=j*W+i;if(dziura(i,j)){lata.push([i,j]);continue}ix.push(q,q+W,q+1,q+W,q+W+1,q+1);bb.expandByPoint(v.set(ps[q*3],ps[q*3+1],ps[q*3+2]))}
    const g=new THREE.BufferGeometry();g.setAttribute('position',aP);g.setAttribute('normal',aN);g.setAttribute('color',aK);g.setAttribute('uv',aU);g.setIndex(ix);g.boundingBox=bb;g.boundingSphere=bb.getBoundingSphere(new THREE.Sphere());g.boundingSphere.radius+=2;const m=new THREE.Mesh(g,mat.teren);m.receiveShadow=true;m.castShadow=true;scena.add(m)}
  {const N=12,p=[],c=[],u=[],ix=[];for(const [i,j] of lata)for(let b=0;b<N;b++)for(let a=0;a<N;a++){const o=[[0,0],[1,0],[0,1],[1,1]].map(([e,f])=>[SW.x+(i+(a+e)/N)*dx,SW.z+(j+(b+f)/N)*dz]);if(o.some(q=>wDziurze(...q)))continue;const n=p.length/3;for(const [x,z] of o){const y=ziemia(x,z);p.push(x,y,z);u.push(x*.22,z*.22);barwa(x,z,y,0);c.push(k.r,k.g,k.b)}ix.push(n,n+2,n+1,n+2,n+3,n+1)}
    const g=new THREE.BufferGeometry();for(const [n,l,e] of [['position',p,3],['color',c,3],['uv',u,2]])g.setAttribute(n,new THREE.Float32BufferAttribute(l,e));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,mat.teren);m.receiveShadow=true;scena.add(m)}
  // gęste kawałki: ziemia, a nad jaskinią druga warstwa – łąka
  for(const b of GSY){const {n,m,h:G,d:D}=b,S=n+1;for(const T of D?[G,D]:[G]){const p=new Float32Array(S*(m+1)*3),c=new Float32Array(p.length),no=new Float32Array(p.length),uv=new Float32Array(S*(m+1)*2),ix=[];
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const q=j*S+i,x=b.X(i),z=b.Z(j);p.set([x,T[q],z],q*3);uv.set([x*.22,z*.22],q*2);barwa(x,z,T[q],D&&T===G&&D[q]-G[q]>1.2?1:0);c.set([k.r,k.g,k.b],q*3)}normalneB(b,T,no);
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=j*S+i,l=[q,q+1,q+S,q+S+1];/* otwory jaskini: czeluść w dnie sali i komin w łące (pozo.js) */if(D&&(otworJ(b.X(i),b.Z(j),T===D)||otworJ(b.X(i+1),b.Z(j),T===D)||otworJ(b.X(i),b.Z(j+1),T===D)||otworJ(b.X(i+1),b.Z(j+1),T===D)))continue;if(T===D&&(gX(i)<KRAWEDZ[0]-.01||gX(i+1)>KRAWEDZ[1]+.01||!l.some(e=>D[e]-G[e]>.02)))continue;ix.push(q,q+S,q+1,q+S,q+S+1,q+1)}
    const g=new THREE.BufferGeometry(),aP=new THREE.BufferAttribute(p,3),aN=new THREE.BufferAttribute(no,3),aK=new THREE.BufferAttribute(c,3);g.setAttribute('position',aP);g.setAttribute('normal',aN);g.setAttribute('color',aK);g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(ix);const o=new THREE.Mesh(g,mat.teren);o.receiveShadow=true;o.castShadow=true;scena.add(o);if(!D)b.g={ps:p,ks:c,ns:no,aP,aN,aK}}}
  // dal: dalszy ciąg wybrzeża i góry (punkty siatki bierze dal.js)
  const N=360,M=56,q=new THREE.BufferGeometry(),p2=[],k2=[],ix=[];for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const a=i/N*6.2832,r=150+Math.pow(j/M,2)*2600,x=20+Math.sin(a)*r,z=70+Math.cos(a)*r,wsr=x>SW.x+2&&x<SW.x+SW.w-2&&z>SW.z+2&&z<SW.z+SW.d-2,X=x/2600+9,Z=z/2600+9,gr=1-Math.abs(fbm(X,Z,7,6,160)*2-1),da=gl(-40,320,z+Math.abs(x-20)*.12),g0=da*gl(230,1500,r)*Math.pow(gr,1.7)*360*(.45+.8*fbm(X,Z,4,2,170));
    let h=wsr?-60:H(x,z)*gl(1200,300,r)+g0;if(z<-60)h=mix(h,-40,gl(-60,-130,z));p2.push(x,h,z);const s=fbm(X,Z,60,4,180),vv=gl(30,190,h);k2.push(mix(.32,.47,vv)*(.7+s*.6),mix(.34,.43,vv)*(.7+s*.6),mix(.15,.36,vv)*(.7+s*.6))}
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;ix.push(a,b,a+1,b,b+1,a+1)}q.setAttribute('position',new THREE.Float32BufferAttribute(p2,3));q.setAttribute('color',new THREE.Float32BufferAttribute(k2,3));q.setIndex(ix);q.computeVertexNormals();scena.add(new THREE.Mesh(q,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide})));Object.assign(DAL,{p:p2,q,N,M});
  const mo=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000).rotateX(-Math.PI/2),mat.morze);mo.position.set(0,MORZE,-4400);scena.add(mo);
  // rzeka na dnie kanionu
  const rp=[],ru=[],ri=[];for(let i=0;i<=120;i++){const [z,...x]=RZEKA.rzadRz(i),y=lustroRzeki(z);for(const s of [-1,1]){rp.push(x[s>0?1:0],y,z);ru.push(s,z*.1)}if(i<120){const a=i*2;ri.push(a,a+1,a+2,a+1,a+3,a+2)}}
  const rz=new THREE.BufferGeometry();rz.setAttribute('position',new THREE.Float32BufferAttribute(rp,3));rz.setAttribute('uv',new THREE.Float32BufferAttribute(ru,2));rz.setIndex(ri);rz.computeVertexNormals();const rm=new THREE.Mesh(rz,mat.rzeka);rm.receiveShadow=true;scena.add(rm);
  cele.push({es:'el mar',pl:'morze',p:V(-20,-20,-130),r:26,q:V(-20,-14,-120),duzy:1},{es:'la montaña',pl:'góra',p:V(-560,70,420),r:170,q:V(-420,95,330),duzy:1},{es:'el cañón',pl:'kanion',p:V(srodekKan(60),-6,60),r:16,q:V(srodekKan(60),-2,60),dal:120},{es:'el río',pl:'rzeka',p:V(srodekRzeki(20),lustroRzeki(20),20),r:7,q:V(srodekRzeki(20),lustroRzeki(20)+1,20),dal:110},{es:'la playa',pl:'plaża',p:V(70,-24,-62),r:7,q:V(70,-23,-62),dal:90});
}

/* ---------- szyldy: puste deski, na które wracają litery ---------- */
export const szyldy={};
export function szyld(id,x,y,z,sz=1.9,ry=0){
  const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*.27);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  let m0=null;w(macierz(x,y,z,ry),()=>{daj('drewno',klocek(sz+.12,sz*.27+.12,.06),0,0,0,0,0,0,0x8a6440);daj('zelazo',klocek(.03,.16,.03),-sz*.36,sz*.17+.06,0);daj('zelazo',klocek(.03,.16,.03),sz*.36,sz*.17+.06,0);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(sz,sz*.27),new THREE.MeshStandardMaterial({map:t,roughness:.8}));m.applyMatrix4(tu().clone().multiply(macierz(0,0,.035)));m.receiveShadow=true;scena.add(m);m0=m;const p=V(0,0,.1).applyMatrix4(tu()),mac=m.matrix.clone();
    szyldy[id]={c,t,p,m,sz,napis:null,pismo:new Pismo(c,t,deska(id),{rotulo:id,trwaly:1,kap:u=>{const q=V((u-.5)*sz,-sz*.135-.03,.05).applyMatrix4(mac);kapnij(q,ziemia(q.x,q.z)+.01)}})}});
  piszSzyld(id,'');{const s=szyldy[id];if(!kroje.sa)kroje().then(()=>s.pismo.odnow())}return m0;
}
/* słowo wraca na deskę ozdobnym pismem (rotulos.js); pusta deska zostaje pusta */
export function piszSzyld(id,napis,caly){
  const s=szyldy[id];if(!s||s.napis===napis+caly)return;const byl=s.napis,p=s.pismo;s.napis=napis+caly;
  if(caly&&napis&&byl!==null&&!/true$/.test(byl))return id.startsWith('dz')?p.pisz(napis,{czas:2.2+napis.length*.2}):p.wraca(napis,{czas:3.4});
  p.ustaw(napis)}

/* ---------- drobiazgi z okolicy ---------- */
const KOL={bialy:0xf6f0e2,krem:0xe9d9b8,drewno:0xa98058,ciemne:0x7a5a3c,glina:0xb5613c,nieb:0x2f6a9a};
export function stol(a=1.6,b=.9,h=.76,k=KOL.drewno){daj('drewno',klocek(a,.06,b),0,h,0,0,0,0,k);for(const p of [-1,1])for(const q of [-1,1])daj('drewno',klocek(.08,h,.08),p*(a/2-.09),h/2,q*(b/2-.09),0,0,0,k);daj('drewno',klocek(a-.16,.09,.04),0,h-.08,b/2-.08,0,0,0,k);daj('drewno',klocek(a-.16,.09,.04),0,h-.08,-b/2+.08,0,0,0,k)}
export {krzeslo};
const talerz=(x,y,z,k=0xfbf8f0)=>{daj('kolor',toczony([[0,.004],[.08,.004],[.13,.022],[.135,.028],[.08,.014],[0,.012]],26),x,y,z,0,0,0,k);const t=new THREE.TorusGeometry(.115,.006,5,28);t.rotateX(Math.PI/2);daj('kolor',t,x,y+.022,z,0,0,0,0x2f6a9a)};
export function beczka(x,z,s=1,y=H(x,z)){w(macierz(x,y,z,R()*6,0,0,s),()=>{daj('drewno',toczony([[0,0],[.27,0],[.34,.42],[.27,.84],[0,.84]],16),0,0,0,0,0,0,0x9a7248);for(const q of [.14,.42,.70]){const t=new THREE.TorusGeometry(q===.42?.345:.305,.014,5,24);t.rotateX(Math.PI/2);daj('zelazo',t,0,q,0)}CZ.beczka()});przeszkody.push({x,z,r:.34*s})}
function plot(l,h=1){for(let i=0;i<l.length-1;i++){const [a,b]=l[i],[c,d]=l[i+1],L=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(L/1.8)),k=Math.atan2(c-a,d-b);for(let j=0;j<=n;j++){const x=mix(a,c,j/n),z=mix(b,d,j/n);daj('drewno',walec(.055,.07,h+.2,7),x,H(x,z)+h/2,z,0,0,0,0x94714c)}for(let j=0;j<n;j++){const x=mix(a,c,(j+.5)/n),z=mix(b,d,(j+.5)/n),y0=H(mix(a,c,j/n),mix(b,d,j/n)),y1=H(mix(a,c,(j+1)/n),mix(b,d,(j+1)/n)),e=L/n;for(const q of [.42,.80])daj('drewno',klocek(.04,.09,Math.hypot(e,y1-y0)+.05),x,(y0+y1)/2+q*h,z,k,-Math.atan2(y1-y0,e),0,0xa07c54)}sciana(a,b,c,d,.1)}}
function kamien(x,z,s,y=H(x,z)){const g=new THREE.IcosahedronGeometry(s,2),p=g.attributes.position,f=R()*9;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),n=1+.22*Math.sin(a/s*2.3+f)*Math.cos(c/s*2.1+f)+.12*Math.sin(b/s*4+f*2);p.setXYZ(i,a*n,b*n*.72,c*n)}g.computeVertexNormals();daj('skala',g,x,y+s*.12,z,R()*6,0,0,new THREE.Color(.95,.82,.66).multiplyScalar(.8+R()*.4));if(s>.4&&Math.abs(x)>1)w(macierz(x,y,z),()=>CZ.kamien(s))}
function skrzynka(x,y,z,ry,co,kk){w(macierz(x,y,z,ry),()=>{daj('drewno',klocek(.62,.03,.42),0,.015,0,0,0,0,0xc09a68);for(const q of [-1,1]){daj('drewno',klocek(.62,.2,.02),0,.1,q*.2,0,0,0,0xb88f5e);daj('drewno',klocek(.02,.2,.42),q*.3,.1,0,0,0,0,0xb88f5e)}for(let i=0;i<14;i++)daj('kolor',co(),(i%5-2)*.115,.17+(i%3)*.018,((i/5|0)-1)*.12,R()*6,0,0,kk instanceof Array?kk[i%kk.length]:kk);CZ.skrzynka()})}
const kula=(r,s=1)=>()=>new THREE.SphereGeometry(r,12,9).scale(1,s,1);


/* ---------- dom, w którym można chodzić. etap 0–8: tyle części już stoi ---------- */
export const CZESCI=[['el suelo','podłoga'],['la pared','ściana'],['la puerta','drzwi'],['la ventana','okno'],['el tejado','dach'],['la chimenea','kominek'],['la lámpara','lampa'],['el jardín','ogród']];
export const IZBA={sz:9,gl:7,wy:3};
export function chata(id,x,y,z,ry,etap,o={}){
  const {sz,gl:g,wy}=IZBA,kol=o.kol||0xffffff,akc=o.akc||0x2f6a78,X=sz/2,Z=g/2,n0=[podlogi.length,sciany.length,cele.length];let wn=null;
  const gr=grupa(()=>w(macierz(x,y,z,ry),()=>{
    if(etap<1){for(const a of [-1,1])for(const b of [-1,1])daj('drewno',walec(.03,.04,.7,6),a*X,.3,b*Z,0,0,0,0xc9a878);for(const b of [-1,1])daj('kolor',klocek(sz,.012,.012),0,.52,b*Z,0,0,0,0xf6e8c8);for(const a of [-1,1])daj('kolor',klocek(.012,.012,g),a*X,.52,0,0,0,0,0xf6e8c8);return}
    /* płyta z otworem na klapę: cztery kawałki, ale wzór kamienia biegnie przez nie bez szwu */
    const plyta=(mt,a,h,b,y,k,kl)=>{const o_=o.klapa;for(const [p,q,u,v] of o_?[[-a/2,a/2,-b/2,o_.z0],[-a/2,a/2,o_.z1,b/2],[-a/2,o_.x0,o_.z0,o_.z1],[o_.x1,a/2,o_.z0,o_.z1]]:[[-a/2,a/2,-b/2,b/2]]){const g=klocek(q-p,h,v-u,k),t=g.attributes.uv,n=g.attributes.normal,cx=(p+q)/2,cz=(u+v)/2;if(o_)for(let i=0;i<t.count;i++)if(Math.abs(n.getY(i))>.5)t.setXY(i,t.getX(i)+cx*k,t.getY(i)+cz*k);daj(mt,g,cx,y,cz,0,0,0,kl)}};
    plyta('mur',sz+.5,.7,g+.5,-.17,.6);plyta('plytki',sz-.1,.04,g-.1,.2,.55,0xffffff);podloga(0,.22,0,sz+.4,g+.4);daj('mur',klocek(2,.18,.7,.7),0,.03,Z+.5);podloga(0,.12,Z+.55,2,.9);
    if(etap<2)return;
    const rog=.14,mur=(a,b,c,d,e,f)=>{daj('tynk',klocek(a,b,c),d,e,f,0,0,0,kol)},gr2=.28,y0=.2;
    // przód z drzwiami i oknem, boki z oknami, tył z dwoma oknami
    const przebij=(L,otw,ust)=>{let p=-L/2;for(const [s,sz1,d,h] of otw.sort((a,b)=>a[0]-b[0])){const a=s-sz1/2;if(a>p)ust((p+a)/2,a-p,0,wy);if(d>0)ust(s,sz1,0,d);if(h<wy)ust(s,sz1,h,wy);p=s+sz1/2}if(p<L/2)ust((p+L/2)/2,L/2-p,0,wy)};
    const okna=[],ow=[1.2,.95,2.25];
    przebij(sz,[[0,1.3,0,2.25],[2.7,...ow],[-2.7,...ow]],(s,L,a,b)=>{const e=(Math.abs(s-L/2+X)<.01?-rog:0)+(Math.abs(s+L/2-X)<.01?rog:0);mur(L+Math.abs(e),b-a,gr2,s+e/2,y0+(a+b)/2,Z);if(a===0)sciana(s-L/2,Z,s+L/2,Z,.2)});okna.push([2.7,Z,0],[-2.7,Z,0]);
    przebij(sz,[[2.2,...ow],[-2.2,...ow]],(s,L,a,b)=>{const e=(Math.abs(s-L/2+X)<.01?-rog:0)+(Math.abs(s+L/2-X)<.01?rog:0);mur(L+Math.abs(e),b-a,gr2,s+e/2,y0+(a+b)/2,-Z)});sciana(-X,-Z,X,-Z,.2);okna.push([2.2,-Z,Math.PI],[-2.2,-Z,Math.PI]);
    for(const q of [-1,1]){const l=q>0?[[.9,...ow]]:[[1.6,...ow]];przebij(g,l,(s,L,a,b)=>mur(gr2,b-a,L,q*X,y0+(a+b)/2,s));sciana(q*X,-Z,q*X,Z,.2);okna.push([q*X,l[0][0],q*Math.PI/2])}
    daj('tynk',klocek(sz+.34,.5,gr2+.06),0,.32,-Z,0,0,0,akc);for(const q of [-1,1])daj('tynk',klocek(gr2+.06,.5,g+.34),q*X,.32,0,0,0,0,akc);for(const q of [-1,1])daj('tynk',klocek(X-.65,.5,gr2+.06),q*(X+.65)/2,.32,Z,0,0,0,akc);
    wn={id,x,z,m:tu().clone().invert(),a:X,b:Z,y0:y,y1:y+wy+2.4,dach:etap>=5,okna:okna.map(([a,b,k])=>[a,b,-Math.sin(k),-Math.cos(k)])};
    /* pełna bryła z dziurami dla widac.js; tylko dom, który się już nie zmienia */if(o.ruchome&&etap>=5)wn.bryla={m:wn.m,a:X+gr2/2,b:Z+gr2/2,y0:y+y0,y1:y+y0+wy,wn:true,otw:[[0,Z,0,.65],...okna.map(q=>[...q,.6]),[-X,0,-Math.PI/2,(o.oko?.r||0)+.05]].map(([a,b,k,s])=>{const c=Math.cos(k)*(s+.12),n=Math.sin(k)*(s+.12);return[a-c,b+n,a+c,b-n,Math.sin(k),Math.cos(k)]})};
    const cg=(es,pl,a,b,c,r,zz=b)=>{slowo(es,pl,a,b,c,r,zz);cele.at(-1).wn=id};
    cg('el suelo','podłoga',-1.2,.25,1.6,.55,.3);cg('la pared','ściana',-X+.2,1.9,-1.4,.6);
    if(etap>=3){daj('drewno',klocek(1.5,.16,.42),0,2.52,Z,0,0,0,KOL.ciemne);for(const q of [-1,1])daj('drewno',klocek(.1,2.25,.36),q*.62,1.32,Z,0,0,0,KOL.ciemne);if(!o.ruchome)w(macierz(-.58,.2,Z+.14,-1.75),()=>{daj('drewno',klocek(1.14,2.18,.07,.9),.57,1.1,0,0,0,0,akc);daj('metal',new THREE.SphereGeometry(.04,12,8),1.03,1.05,.06,0,0,0,0xd0a040);for(const q of [.35,1.85])daj('zelazo',klocek(.7,.05,.085),.4,q,0)});if(!o.ruchome)slowo('la puerta','drzwi',-.9,1.3,Z+.7,.6)}
    if(etap>=4)for(const [a,b,k] of okna)w(macierz(a,1.8,b,k),()=>{daj('szklo',new THREE.PlaneGeometry(1.2,1.3),0,0,0);for(const [p,q,r,s] of [[0,0,.045,1.3],[0,0,1.2,.045],[0,.63,1.24,.07],[0,-.63,1.24,.07],[-.6,0,.07,1.3],[.6,0,.07,1.3]])daj('drewno',klocek(r,s,.07),p,q,0,0,0,0,0xf4efe4);daj('gladki',klocek(1.5,.09,.5),0,-.72,.05,0,0,0,0xefe0c2);
      /* u cioci okiennice mają zawiasy: okiennice.js i casa.js */if(o.ruchome)X_OKIENNICE.push({id,m:tu().clone().multiply(macierz(0,.03,.05)),kol:akc,D:{m:wn.m.clone().invert(),dx:0,f:Z,wn}});else for(const q of [-1,1])w(macierz(q*.66,0,.16,q*-.16),()=>{daj('gladki',klocek(.62,1.34,.045),q*.32,0,0,0,0,0,akc);for(let i=0;i<8;i++)daj('gladki',klocek(.5,.035,.03),q*.32,-.52+i*.15,.03,0,.5,0,akc)})});
    if(etap>=4){const [a,b]=okna[2];cg('la ventana','okno',a,1.8,b,.65)}
    if(etap>=5){const s=.40,sk=(Z+.55)/Math.cos(s),top=y0+wy+Math.tan(s)*Z;const sh=new THREE.Shape([new THREE.Vector2(-Z-.02,0),new THREE.Vector2(Z+.02,0),new THREE.Vector2(0,Math.tan(s)*Z)]);for(const q of [-1,1]){if(q>0)sh.holes=[];else if(o.oko){const h=new THREE.Path();h.absarc(0,o.oko.y-y0-wy,o.oko.r,0,Math.PI*2);sh.holes=[h]}const t=new THREE.ExtrudeGeometry(sh,{depth:gr2,bevelEnabled:false}),u=t.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*.42,u.getY(i)*.42);daj('tynk',t,q*X-gr2/2,y0+wy,0,Math.PI/2,0,0,kol)}
      polac(0,top+.12,0,sz+.7,sk,s,0);polac(0,top+.12,0,sz+.7,sk,s,Math.PI);
      for(let i=0;i<5;i++){const a=-X+.5+i*(sz-1)/4;daj('drewno',klocek(.16,.18,g+.9),a,y0+wy-.02,0,0,0,0,0x80603e);for(const q of [-1,1])daj('drewno',klocek(.12,.14,sk-.1),a,y0+wy+Math.tan(s)*Z/2+.02,q*Z/2,0,q*s,0,0x80603e)}daj('drewno',klocek(sz,.16,.16),0,top-.12,0,0,0,0,0x80603e);slowo('el tejado','dach',1.5,top-.5,Z*.55,1.6,top+.3);bryly.push({x,z,r:3.4,h:y+top,id})}
    CZ.chata(X,Z,etap);CZ.wChacie(X,Z,etap,id);
    if(etap>=6)w(macierz(X-.5,.2,-1.7,-Math.PI/2),()=>{daj('mur',klocek(.3,1.25,.7,.8),-.72,.62,0);daj('mur',klocek(.3,1.25,.7,.8),.72,.62,0);daj('mur',klocek(1.76,.28,.76,.8),0,1.36,0);daj('drewno',klocek(1.95,.09,.86),0,1.55,0,0,0,0,KOL.ciemne);daj('tynk',klocek(1.3,etap>=5?4.4:2.6,.55),0,1.55+(etap>=5?2.2:1.3),-.05,0,0,0,kol);if(etap>=5){daj('mur',klocek(1.45,.3,.7,.8),0,5.8,-.05)}daj('mur',klocek(1.2,.06,.7,.8),0,.03,0,0,0,0,0x777068);daj('mur',klocek(1.2,1.25,.06,.8),0,.62,-.3,0,0,0,0x4a4440);
      for(let i=0;i<4;i++)daj('kora',walec(.055,.06,.7,8).rotateZ(Math.PI/2),0,.13+(i>2?.1:0),(i%3-1)*.13,.2*(i-1.5),0,0,0x8f7d68);for(let i=0;i<9;i++)daj('zar',new THREE.IcosahedronGeometry(.035+R()*.03,0),(R()-.5)*.55,.09,(R()-.5)*.3,0,0,0,0xff8a3a);
      cg('la chimenea','kominek',0,.8,.3,.8);cg('el fuego','ogień',0,.35,.1,.32,.5);const p=V(0,.5,.5).applyMatrix4(tu());ognie.push({p,id});sciana(-.9,.4,.9,.4,.1)});
    if(etap>=7){const nr=X_lampaNr('wew_'+id,0,2.02,.2,{rodz:'sufit',dom:id,kto:id==='rosa'?'rosa':'',tip:[0,2.28,.2],st:[0,0,.9]});X_naftowa('lampa',0,2.33,.2,1.05,0xc08a3a,nr);cg('la lámpara','lampa',0,2.38,.2,.30);cg('el quinqué','lampa naftowa',0,2.24,.2,.10);w(macierz(1.05,2.36,Z+.09),()=>kinkiet(.36,'zew_'+id,{rodz:'zewn',dom:id,moc0:5.5,kto:id==='rosa'?'rosa':''}))}
    if(etap>=8){for(const a of [-3.9,-1.35,1.35,3.9])donica(...(o.ruchome?{[-3.9]:[-4.98,-1.2],[-1.35]:[-.90,Z+.44],1.35:[.90,Z+.44],3.9:[4.98,-2.4]}[a]:[a,Z+.55]),1.1,Math.abs(a)>2?'kwiat':'pelargonia',o.ruchome&&Math.abs(a)<2?.12:0);const PN=o.ruchome?[-1.13,.60,-1.06]:[-1.55,.8,-1.4];for(let i=0;i<190;i++){const b=Math.pow(R(),.7),q=(R()-.5)*1.5*(.4+b);pek(R()<.8?'kwiat':'pomarancza',PN[0]+q*PN[1]+b*.4,.3+b*2.9,Z+.2+R()*.25*b,(R()-.5)*.8,.35,1,.36+R()*.2,.65+R()*.5)}daj('kora',walec(.03,.06,2.6,7),PN[2],1.4,Z+.2,0,0,.1,0x8f7d68);for(let i=0;i<26;i++)korona(i%3?'lawenda':'pelargonia',(i%2?1:-1)*(1.5+(i/2|0)*.26),.22,Z+(o.ruchome&&!(i%2)?2.85:1.35)+R()*.2,.16,.15,.16,5,.34);slowo('el jardín','ogród',3,.4,Z+1.4,.8,.9)}
  }));
  const usun={p:podlogi.slice(n0[0]),s:sciany.slice(n0[1]),c:cele.slice(n0[2])};scena.add(gr);if(wn)wnetrza.push(wn);
  return{gr,wn,etap,zdejmij(){scena.remove(gr);gr.traverse(m=>{if(m.isMesh){m.geometry!==undefined&&!m.isInstancedMesh&&m.geometry.dispose();m.isInstancedMesh&&m.dispose()}});for(const [l,u] of [[podlogi,usun.p],[sciany,usun.s],[cele,usun.c]])for(const e of u){const i=l.indexOf(e);if(i>=0)l.splice(i,1)}for(const [l,f] of [[wnetrza,e=>e===wn],[bryly,e=>e.id===id],[ognie,e=>e.id===id],[lampy,e=>e.dom===id]])for(let i=l.length-1;i>=0;i--)if(f(l[i]))l.splice(i,1)}};
}
export const ognie=[];

/* łóżko dla jednej osoby: wezgłowie przy -z */
export function lozko1(k=0x2f6a9a,pas=0xf0c860){for(const q of [-1,1])for(const e of [-.98,.98])daj('drewno',klocek(.09,e<0?1.08:.62,.09),q*.48,e<0?.54:.31,e,0,0,0,KOL.ciemne);daj('drewno',klocek(1.0,.20,1.96),0,.30,0,0,0,0,KOL.drewno);daj('drewno',klocek(.90,.50,.05,.9),0,.78,-1.0,0,0,0,KOL.drewno);daj('drewno',klocek(.90,.22,.05,.9),0,.46,1.0,0,0,0,KOL.drewno);
  daj('kolor',klocek(.93,.18,1.92),0,.48,0,0,0,0,0xf4ecdd);daj('kolor',klocek(.985,.09,1.30),0,.572,.31,0,0,0,k);daj('kolor',klocek(.99,.094,.15),0,.573,-.26,0,0,0,pas);for(const e of [.12,.62])daj('kolor',klocek(.988,.092,.04),0,.5725,e,0,0,0,pas);daj('kolor',new THREE.SphereGeometry(.3,18,11).scale(1.22,.36,.66),0,.64,-.70,0,0,0,0xffffff)}
/* łóżka u cioci: dwa stałe, a dla trzeciej i czwartej osoby rozkłada się łóżka polowe (współrzędne wnętrza); łóżko Rosy jest w alcoba.js */
export const LOZKA=[{x:3.30,z:2.62,k:-Math.PI/2,kol:0x2f6a9a,pas:0xf0c860},{x:3.30,z:.62,k:-Math.PI/2,kol:0xb5533a,pas:0xf4e6c4},{x:2.78,z:-1.52,k:0,kol:0x5a7a4a,m:1},{x:1.66,z:-1.58,k:0,kol:0x7a5a8a,m:1}];

/* ---------- meble i sprzęty: [hiszpański, polski, cena, promień, budowa] ---------- */
export const MEBLE={
 mesa:['la mesa','stół',30,.85,()=>stol(1.5,.85)],
 silla:['la silla','krzesło',12,.3,()=>krzeslo()],
 cama:['la cama','łóżko',60,.75,()=>lozko1(),[['la almohada','poduszka',0,.66,-.72,.3]]],
 alfombra:['la alfombra','dywan',25,0,()=>{daj('kolor',walec(1.15,1.15,.02,40),0,.012,0,0,0,0,0xb5483a);daj('kolor',walec(.95,.95,.022,40),0,.013,0,0,0,0,0xf0d9a8);daj('kolor',walec(.75,.75,.024,40),0,.014,0,0,0,0,0x2f6a78);daj('kolor',walec(.3,.3,.026,30),0,.015,0,0,0,0,0xf0d9a8)}],
 estanteria:['la estantería','regał',45,.6,()=>{for(const q of [-1,1])daj('drewno',klocek(.05,1.9,.34),q*.6,.95,0,0,0,0,KOL.ciemne);daj('drewno',klocek(1.2,1.9,.03),0,.95,-.16,0,0,0,0x8a6a48);for(let i=0;i<5;i++)daj('drewno',klocek(1.2,.04,.33),0,.06+i*.45,0,0,0,0,KOL.ciemne);const r=rng(5),K=[0x9c3a2e,0x2f6a78,0xd0a040,0x3f6f4a,0x6a4a80,0xe0d0b0];for(let j=0;j<3;j++){let x=-.55;while(x<.45){const a=.03+r()*.035,h=.22+r()*.12;daj('kolor',klocek(a,h,.2),x+a/2,.08+j*.45+h/2,.02,0,0,0,K[r()*6|0]);x+=a+.004}}donica(.3,0,.5,'pomidor',1.43)}],
 reloj:['el reloj','zegar',35,.25,()=>{daj('drewno',klocek(.42,1.75,.28),0,.88,0,0,0,0,KOL.ciemne);daj('kolor',walec(.16,.16,.03,26).rotateX(Math.PI/2),0,1.45,.14,0,0,0,0xfbf6e6);daj('zelazo',klocek(.014,.12,.01),0,1.5,.16);daj('zelazo',klocek(.09,.014,.01),.04,1.45,.16);daj('metal',walec(.06,.06,.02,20).rotateX(Math.PI/2),0,.75,.145,0,0,0,0xd0a040);daj('metal',klocek(.012,.4,.01),0,.97,.145,0,0,0,0xd0a040)}],
 florero:['el florero','wazon',15,.2,()=>{daj('kolor',toczony([[0,0],[.09,0],[.14,.12],[.10,.26],[.06,.32],[.085,.36]],22),0,0,0,0,0,0,0x2f6a9a);for(let i=0;i<7;i++){const a=i*.9;daj('kolor',walec(.005,.006,.3,5),Math.cos(a)*.05,.45,Math.sin(a)*.05,a,.2,0,0x4a7a3a);daj('kolor',new THREE.SphereGeometry(.045,10,7),Math.cos(a)*.1,.60+(i%3)*.03,Math.sin(a)*.1,0,0,0,[0xd3210f,0xf0c040,0xf6f0e2][i%3])}}],
 baul:['el baúl','kufer',40,.5,()=>{daj('drewno',klocek(1,.42,.55),0,.21,0,0,0,0,0x8a5a38);daj('drewno',new THREE.CylinderGeometry(.275,.275,1,20,1,false,0,Math.PI).rotateZ(Math.PI/2),0,.42,0,0,-Math.PI/2+Math.PI/2,0,0x8a5a38);for(const q of [-.36,.36])daj('metal',klocek(.05,.44,.57),q,.215,0,0,0,0,0xc08a3a);daj('metal',klocek(.12,.14,.03),0,.4,.285,0,0,0,0xd0a040)}],
 espejo:['el espejo','lustro',28,.25,()=>{daj('drewno',klocek(.62,1.5,.05),0,.85,0,0,-.08,0,0xc09a50);daj('metal',klocek(.52,1.4,.02),0,.853,.03,0,-.08,0,0xe8f0f4)}]
};
export function mebel(n,x,y,z,ry,id){const M=MEBLE[n],n0=cele.length;const g=grupa(()=>w(macierz(x,y,z,ry),()=>{M[4]();slowo(M[0],M[1],0,n==='alfombra'?.1:.5,0,Math.max(.3,Math.min(.7,M[3])));for(const [a,b,c,d,e,r] of M[5]||[])slowo(a,b,c,d,e,r)}));const moje=cele.slice(n0);for(const c of moje)c.wn=id;const p=M[3]?{x,z,r:M[3]*.8,y}:null;if(p)przeszkody.push(p);scena.add(g);const sie=n==='silla'?SIEDZENIA[SIEDZENIA.push({typ:'silla',stala:1,x,y,z,k:ry,prz:p})-1]:null;
  return{g,zdejmij(){scena.remove(g);g.traverse(m=>m.isMesh&&!m.isInstancedMesh&&m.geometry.dispose());for(const c of moje)cele.splice(cele.indexOf(c),1);if(p)przeszkody.splice(przeszkody.indexOf(p),1);if(sie)zdejmijSiedzisko(sie)}}}

/* ---------- stół u cioci Rosy: obiad dla czterech, choć osób jest mniej ---------- */
export const CIOCIA={x:-50,z:16,ry:Math.PI/2+.12,y:1};
/* obie deski na książki u cioci: między drzwiami a oknem, bo pod nimi musi się zmieścić stołek (escabel.js); ry obraca deskę przodem do pokoju */
export const POLKA={x:1.36,z:3.24,ry:-Math.PI/2};
export function domCioci(){
  chata('rosa',CIOCIA.x,CIOCIA.y,CIOCIA.z,CIOCIA.ry,8,{kol:0xffffff,akc:0x2f6a78,klapa:KL,oko:OKO,ruchome:1});
  w(macierz(CIOCIA.x,CIOCIA.y+.22,CIOCIA.z,CIOCIA.ry),()=>{
    const S=(es,pl,x,y,z,r,q=y+r)=>{slowo(es,pl,x,y,z,r,q);cele.at(-1).wn='rosa'};
    w(macierz(-.6,0,.1),()=>{stol(2.5,1.15,.76);daj('kolor',klocek(2.3,.012,.55),0,.80,0,0,0,0,0xf3e4c4);for(const q of [-1,1])daj('kolor',klocek(2.3,.014,.05),0,.801,q*.2,0,0,0,0xb5483a);
      const m=[[-.62,.4,Math.PI],[.62,.4,Math.PI],[-.62,-.4,0],[.62,-.4,0]];m.forEach(([x,z],i)=>{const s=Math.sign(z);talerz(x,.80,z*.98);if(i!==2)daj('kolor',walec(.085,.07,.012,20),x,.826,z*.98,0,0,0,[0xe0a040,0xd8782e,0,0xd8782e][i]);daj('szklo',toczony([[0,0],[.032,0],[.038,.11]],16),x+.2,.80,z*.75);daj('kolor',walec(.030,.029,.06,14),x+.2,.835,z*.75,0,0,0,0xf39a1e);daj('metal',klocek(.012,.006,.17),x+.18,.805,z*1.05,0,0,0,0xdfe4ea);daj('metal',new THREE.SphereGeometry(.024,10,6).scale(1,.3,1.4),x+.18,.807,z*1.05-.1*s,0,0,0,0xdfe4ea);daj('metal',klocek(.014,.006,.2),x-.18,.805,z*1.05,0,0,0,0xdfe4ea);for(const e of [-1,0,1])daj('metal',klocek(.004,.005,.06),x-.18+e*.009,.805,z*1.05-.11*s,0,0,0,0xdfe4ea);
        w(macierz(x,0,z>0?1.02:-1.02,z>0?Math.PI:0),()=>{siedzisko({dom:'rosa',kol:KOL.drewno})});przeszkoda(x,z>0?1.02:-1.02,.24);SIEDZENIA.at(-1).prz=przeszkody.at(-1)});
      // chleb, dzban, miska z owocami, garnek z zupą, solniczka, ser
      daj('drewno',klocek(.5,.025,.24),-.06,.815,0,0,0,0,0xc9a070);chleb('pan',-.1,.827,0,.2,.95);
      daj('kolor',toczony([[0,0],[.08,0],[.12,.09],[.07,.22],[.075,.26],[.06,.25],[.05,.21],[0,.2]],24),.36,.80,-.03,0,0,0,0x2f6a9a);const u=new THREE.TorusGeometry(.055,.012,7,16);daj('kolor',u,.47,.93,-.03,0,0,0,0x2f6a9a);
      daj('drewno',toczony([[0,0],[.09,0],[.18,.08],[.17,.085],[.08,.02],[0,.02]],26),-.95,.80,0,0,0,0,0xa97a4a);for(const [a,b,k] of [[-.05,.03,0xf07a10],[.06,-.03,0xf39a1e],[0,.09,0xc8281e]])daj('kolor',kula(.055)(),-.95+a,.87,b,0,0,0,k);daj('kolor',kula(.05,1.2)(),-.92,.90,-.09,0,0,0,0xe8c832);
      daj('metal',toczony([[0,0],[.17,0],[.19,.03],[.19,.2],[.20,.205],[.17,.2],[.17,.03],[0,.03]],28),.95,.80,0,0,0,0,0xb9743a);daj('kolor',walec(.17,.17,.02,24),.95,.95,0,0,0,0,0xe0782a);
      daj('kolor',walec(.02,.024,.07,12),.1,.835,.17,0,0,0,0xfafafa);daj('kolor',new THREE.CylinderGeometry(.09,.09,.07,24,1,false,0,5),.17,.838,-.24,0,0,0,0xf0c84a);
      S('la mesa','stół',0,.72,.62,.42,.76);S('el pan','chleb',-.1,.88,0,.16);S('el vaso','szklanka',-.42,.86,.30,.09);S('la cuchara','łyżka',.80,.81,.42,.09);S('el tenedor','widelec',.44,.81,.42,.09);S('la jarra','dzbanek',.36,.92,-.03,.14);S('la fruta','owoce',-.95,.88,0,.18);S('la sopa','zupa',.95,.96,0,.19);S('la sal','sól',.1,.84,.17,.06);S('el queso','ser',.17,.84,-.24,.09);S('el plato vacío','pusty talerz',-.62,.82,-.4,.14);S('la silla','krzesło',.62,.6,1.05,.32);
      for(const q of [-1,-.4,.4,1])przeszkoda(q*.95,0,.55)});
    // tabliczka w ogrodzie
    w(macierz(3.3,-.2,IZBA.gl/2+2.7,-.1),()=>{for(const q of [-1,1])daj('drewno',walec(.045,.05,1.5,8),q*.8,.7,0,0,0,0,KOL.ciemne);szyld('flor',0,1.15,.06,1.6);sciana(-.8,0,.8,0,.1);drzwi('rosa',-1.7,-2.4)});
    // kuchnia pod ścianą, zegar, komoda, obraz, łóżko, dywan
    w(macierz(-3.95,0,-1.6,Math.PI/2),()=>{daj('mur',klocek(2.6,.86,.7,.8),0,.43,0);daj('gladki',klocek(2.7,.06,.78),0,.89,0,0,0,0,0xe9dcc6);daj('szyba',klocek(.5,.4,.02),-.6,.42,.36);daj('metal',toczony([[0,0],[.16,0],[.16,.14],[.17,.145],[.15,.14],[.15,.02],[0,.02]],24),-.6,.92,0,0,0,0,0x3a3c40);daj('kolor',walec(.15,.15,.01,20),-.6,1.03,0,0,0,0,0xd84a2a);daj('drewno',klocek(2.4,.05,.26),0,1.9,-.2,0,0,0,KOL.ciemne);for(let i=0;i<6;i++)daj('kolor',toczony([[0,0],[.07,0],[.09,.1],[.06,.17],[.065,.19]],16),-1+i*.4,1.925,-.2,0,0,0,[0x2f6a9a,0xb5613c,0xf0d9a8][i%3]);skrzynka(.75,.92,0,.1,kula(.05),[0xc8281e,0xd83a22]);S('la cocina','kuchnia',0,.6,.4,.6,1.1);S('la olla','garnek',-.6,1,0,.17);S('el tomate','pomidor',.75,1.1,0,.24);sciana(-1.35,.4,1.35,.4,.12)});
    const sprz=(n,x,z,k)=>w(macierz(x,0,z,k),()=>{const M=MEBLE[n];M[4]();S(M[0],M[1],0,n==='alfombra'?.08:.55,0,Math.max(.35,Math.min(.7,M[3])));for(const [a,b,c,d,e,r] of M[5]||[])S(a,b,c,d,e,r);if(M[3])przeszkoda(0,0,M[3]*.85)});
    for(const q of LOZKA)if(!q.m)w(macierz(q.x,0,q.z,q.k),()=>{lozko1(q.kol,q.pas);sciana(0,-.62,0,.62,.40);for(const [a,b,c,d,e,r] of [['la cama','łóżko',0,.55,0,.6],['la almohada','poduszka',0,.66,-.72,.26],...(CZ_MEBLI.cama||[])])S(a,b,c,d,e,r)});sprz('reloj',-1.4,-3.15,0);sprz('estanteria',.9,-3.1,0);sprz('alfombra',2.75,-1.55,0);sprz('baul',-4,2.4,Math.PI/2);sprz('espejo',-2.7,3.15,Math.PI);
    w(macierz(-3.1,1.9,-3.3),()=>{daj('drewno',klocek(.72,.56,.05),0,0,0,0,0,0,0xc09a50);daj('kolor',klocek(.62,.46,.055),0,0,0,0,0,0,0x9cc4d8);daj('kolor',klocek(.62,.16,.057),0,-.15,0,0,0,0,0x2f6a9a);daj('kolor',walec(.05,.05,.058,20).rotateX(Math.PI/2),.15,.1,0,0,0,0,0xf6e8c0);S('el cuadro','obraz',0,0,.05,.36)});
    daj('kolor',walec(.028,.03,.16,10),4.05,.72,1.62,0,0,0,0xf6ecd2);daj('drewno',klocek(.42,.62,.42),4.05,.31,1.62,0,0,0,KOL.drewno);daj('zar',new THREE.SphereGeometry(.014,8,6).scale(1,1.8,1),4.05,.825,1.62,0,0,0,0xffd080);przeszkoda(4.05,1.62,.24);S('la mesilla','stolik nocny',4.05,.4,1.62,.3,.7);
  });
}

/* ---------- wieś ---------- */
export const DRZWI={}; // przy kim stanąć: id → {x,z,k}
const B={obr:0xefe0c2,stol:0xf4efe4,okien:0x2f6a78,pas:0xd8a24a,kol:0xffffff,drzwi:0x7d5231,kwiaty:1};
const kram=(co)=>w(macierz(co.x,H(co.x,co.z),co.z,co.k),()=>{markiza(co.kol,KOL.drewno);daj('drewno',klocek(2.7,.07,.95),0,.86,.15,0,0,0,KOL.drewno);daj('kolor',klocek(2.72,.7,.03),0,.5,.62,0,0,0,co.kol);co.f();sciana(-1.35,.2,1.35,.2,.5)});
export function wies(){
  dom(.68,18.2,{...B,izba:izba('paco',{p2:3.5,balk:[.5,4.65,1.1,2.1],sch:1,podl:[0xd8b490,1],pas:0xe0b070}),sz:8.4,wy:6.2,gl:6,dx:-1.9,okna:[[1.6,1.75],[-2.6,4.7],[2.6,4.5,{kwiaty:0}]],balkon:[0.5,3.45,2.6],okien:0x3f6f4a,slowa(){okno(.5,4.65,3,{...B,sz:1.1,wy:2.1,kwiaty:0,okien:0x3f6f4a});slowo('el balcón','balkon',.5,3.9,3.6,1.1,4.6);szyld('pan',-2.3,3.45,3.14,1.7);drzwi('paco',-1.9)}});
  dom(1.3,18.4,{...B,nisko:1,izba:izba('maria',{podl:[0xe8dcc8,1],pas:0x9cc0d8}),sz:9,wy:4.3,gl:6.2,dx:.6,pas:0x5f8fb5,okna:[[-2.6,1.8],[3.1,1.8]],pnacze:[-1.35,1.9,3.6],drzwi:0x2d6f8f,slowa(){szyld('leche',.75,3.45,3.24,1.8);slowo('la puerta','drzwi',.6,1.3,3.1,.9,1.6);slowo('las flores','kwiaty',-1.35,2.7,3.2,1.1,3.1);drzwi('maria',.6)}});
  dom(1.92,18.4,{...B,izba:izba('ines',{p2:3.4,sch:-1,pas:0xc89a6a}),sz:8,wy:6.6,gl:6,dx:1.9,kol:0xffe9c4,okien:0x7a3b2a,pas:0xb5613c,okna:[[-1.7,1.8],[-2,4.9],[2,4.9],[0,4.9]],slowa(){szyld('carta',1.9,3.45,3.14,1.8);drzwi('ines',1.9);w(macierz(.45,0,3.35),()=>{daj('kolor',walec(.24,.24,1.05,20),0,.55,0,0,0,0,0xe8b420);daj('kolor',new THREE.SphereGeometry(.24,20,8,0,6.283,0,1.57),0,1.07,0,0,0,0,0xe8b420);daj('zelazo',klocek(.26,.03,.03),0,.95,.23);przeszkoda(0,0,.28);slowo('el buzón','skrzynka na listy',0,.7,0,.4,1.4)})}});
  dom(2.5,19.4,{...B,izba:izba('luz',{podl:[0x7a5a40],pas:0x8a6aa0}),sz:7.4,wy:4.6,gl:6,dx:-1.2,okna:[[1.7,1.85]],okien:0x4a3a78,pas:0x6a4a90,drzwi:0x4e3e84,pnacze:[.2,1.2,2.6],slowa(){szyld('vela',-1.2,3.5,3.14,1.8);drzwi('luz',-1.2)}});
  dom(-.68,18.2,{...B,nisko:1,izba:izba('luis',{podl:[0x8f6a44],pas:0x6a86a8}),sz:8.4,wy:4.6,gl:6,dx:1.7,okna:[[-2.4,1.85],[-.2,1.85]],okien:0x4a6fa0,pas:0x4a6fa0,slowa(){szyld('libro',1.7,3.5,3.14,1.8);slowo('la ventana','okno',-2.4,1.85,3,.95,2.75);slowo('el tejado','dach',.6,5.3,1.7,1.5,5.6);drzwi('luis',1.7)}});
  dom(-1.3,18.4,{...B,nisko:1,izba:izba('kram',{p2:3.8,balk:[-.2,4.95,1.1,2.1],sch:1,podl:[0xc88a60,1],pas:0xe8a878}),sz:9,wy:6.4,gl:6.2,dx:-.4,kol:0xffd9b0,pas:0x9c4a33,okna:[[-3,1.8],[2.7,1.8],[-3,4.6],[2.9,4.6]],balkon:[-.2,3.75,2.8],slowa(){okno(-.2,4.95,3.1,{...B,sz:1.1,wy:2.1,kwiaty:0});slowo('la casa','dom',2.7,3.2,3.1,1.4,3.2)}});
  dom(-1.92,18.4,{...B,izba:izba('duende',{podl:[0x9a9080]}),sz:8,wy:4.4,gl:6,dx:1.8,kol:0xe8e2d4,okna:[[-1.9,1.8,{kwiaty:0}]],okien:0x7a8a7a,drzwi:0x8a7a68,pnacze:[.3,1.5,3],pas:0x8f9a88,slowa(){szyld('ventana',1.8,3.45,3.14,1.8);drzwi('duende',1.8)}});
  dzwonnica(-13.5,-17.5,wiezaDol,gora);w(macierz(-13.5,0,-17.5,.7),()=>{szyld('campana',0,3.3,2.06,1.9);cuerda();slowo('la cuerda','lina',1.35,1.9,2.2,.45,2.2);drzwi('ladron',.2,2.3);
    // zegar na wieży: tarcza, a wskazówki rusza gra
    daj('kolor',walec(.6,.6,.03,36).rotateX(Math.PI/2),0,8.3,2.03,0,0,0,0xfbf4e2);for(let i=0;i<12;i++){const a=i*Math.PI/6;daj('zelazo',klocek(.035,.12,.02),Math.sin(a)*.5,8.3+Math.cos(a)*.5,2.05,0,0,-a)}const p=V(0,8.3,2.07).applyMatrix4(tu());for(const [n,l] of [['godz',.3],['min',.46]]){const m=new THREE.Mesh(klocek(.045,l,.015).translate(0,l/2-.05,0),mat.zelazo);m.position.copy(p);m.rotation.set(0,.7,0,'YXZ');scena.add(m);ZEGAR[n]=m}slowo('el reloj','zegar',0,8.3,2,.8,9.1)});
  // tablica Alby na rynku: ostatni, niczyj szyld
  w(macierz(3.4,0,-9.6,-.35),()=>{for(const q of [-1,1])daj('drewno',walec(.06,.07,2.3,8),q*1.1,1.15,0,0,0,0,KOL.ciemne);daj('drewno',klocek(2.4,.08,.3),0,2.32,0,0,0,0,KOL.ciemne);szyld('alba',0,1.65,.06,2);przeszkoda(-1.1,0,.2);przeszkoda(1.1,0,.2);sciana(-1.1,0,1.1,0,.1);slowo('el letrero','szyld',0,1.65,.1,.6,2.4)});
  kram({x:-6.6,z:9.6,k:2.5,kol:0xc8402e,f:stragan});
  cuesta(B);monte(B);
  // warsztat Pedra
  dom(0,0,{...B,izba:izba('pedro',{podl:[0xb89468]}),X:31,Z:24,Y:.8,RY:-2.35,sz:7,wy:3.6,gl:5.4,dx:-1.4,okna:[[1.5,1.8,{kwiaty:0}]],kol:0xf4e2c4,pas:0x7a5a3c,drzwi:0x5a6a50,okien:0x5a6a50,slowa(){szyld('llave',1.4,3.0,2.84,1.7);drzwi('pedro',-1.4);w(macierz(1.4,0,3.9),()=>{stol(1.7,.7,.82);daj('metal',klocek(.05,.03,.4),-.4,.87,0,.4,0,0,0xaab4bc);daj('drewno',walec(.02,.02,.32,8).rotateZ(Math.PI/2),.2,.87,.1,.3,0,0,0xb98a5a);daj('metal',klocek(.09,.07,.16),.36,.88,.05,.3,0,0,0x6a7076);sciana(-.8,0,.8,0,.35);slowo('el martillo','młotek',.28,.9,.08,.22);slowo('la herramienta','narzędzie',-.4,.9,0,.25)});for(let i=0;i<10;i++)daj('kora',walec(.13,.14,1.7,9).rotateX(Math.PI/2),3.0+(i%4)*.27-(i>7?0:i>3?.0:0),.15+(i/4|0)*.24,3.1,0,0,0,0xb09a80);slowo('la madera','drewno',3.4,.4,3.4,.6,1);sciana(2.8,3.1,3.9,3.1,.7);w(macierz(-3.1,0,3.5),()=>{daj('kora',walec(.3,.34,.55,12),0,.27,0,0,0,0,0xa89478);daj('drewno',walec(.02,.025,.7,7),.1,.85,0,0,0,-.5,0xb98a5a);daj('metal',klocek(.05,.14,.22),-.03,.6,0,0,0,-.5,0x9aa4ac);przeszkoda(0,0,.4);slowo('el hacha','siekiera',.1,.8,0,.4,1.3)})}});
  // zieleń w miasteczku
  for(const [x,z,h] of [[8.2,-19,8.5],[-7.4,-24.5,9],[9.5,-25,7.5],[-8,-31,8],[10,24.5,9],[-10,25,8.5],[-26,-4,8],[27,-5,9],[-27,24,8.5],[-37,3,9],[-60,4,9.5],[-63,28,8.5],[-36,30,8]])cyprys(x,z,h);w(macierz(8.2,0,-19),()=>slowo('el ciprés','cyprys',0,4,0,1.3,2.4));
  beczka(-12.6,8.3,1);beczka(13.21,8.86,.9);beczka(35,17.5,1);w(macierz(-12.6,0,8.3),()=>slowo('el barril','beczka',0,.5,0,.4,1.1));
  // studnia przy drodze na pole
  w(macierz(SX,H(SX,SZ),SZ),murStudni);
}
export const drzwi=(id,dx,dz=2)=>{const p=V(dx,0,3+dz).applyMatrix4(tu()),q=V(dx,0,3+dz+2).applyMatrix4(tu());DRZWI[id]={x:p.x,z:p.z,k:Math.atan2(q.x-p.x,q.z-p.z)}};
export const ZEGAR={};

/* ---------- kanion, most, latarnia, przystań, młyn ---------- */
/* łódka z dwiema ławkami, dziób w +z */
export const lodka=(kol,zagiel)=>grupa(()=>{const h=new THREE.SphereGeometry(1,22,12,0,6.283,Math.PI/2,Math.PI/2).scale(.78,.80,2.1);{const g=new THREE.CircleGeometry(1,40).rotateX(-Math.PI/2),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*1.4,u.getY(i)*1.6);daj('drewno',g.scale(.735,1,1.975),0,.19,0,0,0,0,0xa88a68);for(const z of [-1.1,-.3,.5,1.25])daj('drewno',klocek(1.3*Math.sqrt(1-(z/2.1)**2),.03,.09),0,.21,z,0,0,0,KOL.ciemne)}daj('skala',h,0,.45,0,0,0,0,kol);const t=new THREE.TorusGeometry(1,.045,6,36);t.rotateX(Math.PI/2);t.scale(.78,1,2.1);daj('drewno',t,0,.45,0,0,0,0,0xf0e4cc);for(const q of [-.8,.3])daj('drewno',klocek(1.25,.05,.28),0,.32,q,0,0,0,KOL.drewno);if(zagiel){daj('drewno',walec(.045,.06,5,8),0,2.8,.2,0,0,0,KOL.drewno);const s=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,1.1,.1,0,5.1,.1,.35,1.2,-1.9,0,1.1,.1,.35,1.2,-1.9,0,5.1,.1],3)).setAttribute('normal',new THREE.Float32BufferAttribute([1,.2,0,1,.2,0,1,.2,0,-1,.2,0,-1,.2,0,-1,.2,0],3)).setAttribute('uv',new THREE.Float32BufferAttribute(new Array(12).fill(0),2));daj('kolor',s,0,0,0,0,0,0,0xfaf4e6)}});
export const SMIGLA=new THREE.Group(),BLASK=new THREE.Group(),lodzie=[];
export function okolica(){
  zbudujMost();
  // snop światła latarni; sama latarnia stoi na mogocie: faro.js ustawia tu położenie lampy
  {const sm=new THREE.MeshBasicMaterial({color:0xfff0c0,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,fog:false});BLASK.userData.m=sm;for(const q of [0,Math.PI]){const g=new THREE.CylinderGeometry(.5,9,110,20,1,true);g.rotateX(-Math.PI/2);g.translate(0,0,55);g.rotateY(q);const u=g.attributes.position,al=new Float32Array(u.count*3);for(let i=0;i<u.count;i++){const v=Math.pow(1-Math.min(1,Math.abs(u.getZ(i))/110),2);al.set([v,v,v],i*3)}g.setAttribute('color',new THREE.BufferAttribute(al,3));BLASK.add(new THREE.Mesh(g,sm))}sm.vertexColors=true;scena.add(BLASK)}
  // przystań: pomost, chata rybacka, łodzie
  const PX=73,py=MORZE+1.1;for(let i=0;i<116;i++)R();
  // deski na całą szerokość, przybite do dwóch długich belek; na końcu sięgają aż do krawędzi bocznego podestu
  {const r=rng(73);for(let i=0;i<112;i++){const z=-61.9-i*.21,dl=z<-79.05,L=dl?5.66:2.5,x=PX+(dl?1.58:0)+(r()-.5)*.05;daj('drewno',decha(L,.07,.196),x,py+(r()-.5)*.008,z,(r()-.5)*.012,0,0,new THREE.Color(0xb89a78).multiplyScalar(.78+r()*.36));for(const q of dl?[-.95,.95,2.75,4.1]:[-.95,.95])for(const e of [-.05,.05])daj('zelazo',walec(.011,.011,.006,6),PX+q,py+.040,z+e)}
    for(const q of [-.95,.95])daj('drewno',decha(23.4,.16,.13),PX+q,py-.115,-73.6,Math.PI/2,0,0,0x7a6450);for(const q of [2.75,4.1])daj('drewno',decha(6.4,.16,.13),PX+q,py-.115,-82.2,Math.PI/2,0,0,0x7a6450);for(let i=0;i<9;i++)daj('drewno',decha(i>5?5.7:2.9,.16,.16),PX+(i>5?1.4:0),py-.27,-62.5-i*2.75,0,0,0,0x6a5644)}
  for(let i=0;i<9;i++)for(const q of [-1,1])daj('drewno',walec(.11,.13,i%2?5:3.4,8),PX+q*1.25,py-(i%2?1.6:1.4)-(q>0&&i>5?(i%2?.96:.36):0),-62.5-i*2.75,0,0,0,0x7a6450);podlogi.push({x:PX,z:-73.6,a:1.25,b:11.9,c:1,s:0,y:py+.04});slowo('el muelle','pomost',PX,py,-72,1.8,py+.8);
  sciana(PX-1.3,-71,PX-1.3,-85.4,.05);sciana(PX-1.3,-85.4,PX+4.3,-85.4,.05);sciana(PX+1.3,-71,PX+1.3,-79.1,.05);sciana(PX+1.3,-79.1,PX+4.3,-79.1,.05);sciana(PX+4.3,-79.1,PX+4.3,-85.4,.05);
  choza({szyld,drzwi,skrzynka});
  const lodkaM=(x,z,k,kol,zagiel)=>{const g=lodka(kol,zagiel);g.position.set(x,MORZE,z);g.rotation.y=k;g.userData.f=x;scena.add(g);lodzie.push(g)};
  lodkaM(PX-2.65,-72,-.06,0xb8382c);/* niebieska łódka Mariny pływa naprawdę (pesca.js), a dalekie statki mają swoje trasy (barcos-lejos.js) */cele.push({es:'el barco',pl:'łódź',p:V(PX-2.65,MORZE+.5,-72),r:1.5,q:V(PX-2.65,MORZE+1.4,-72),dal:60});
  // parasol na plaży; muszle, które można zbierać, są w conchas.js
  w(macierz(60.6,H(60.6,-64.4),-64.4),()=>{daj('drewno',walec(.03,.03,2.3,8),0,1.1,0,0,0,.1);const g=new THREE.ConeGeometry(1.4,.5,12,1,true);daj('kolor',g,-.12,2.2,0,0,0,.1,0xe8b83a);daj('kolor',klocek(.8,.02,1.8),1.1,.04,.2,.2,0,0,0x2f8a9a);slowo('la sombrilla','parasol plażowy',0,2,0,1,2.8);slowo('la toalla','ręcznik',1.1,.1,.2,.6,.5)});
  for(let i=0;i<24;i++)R();
  // jaskinia w skale na końcu leśnej drogi
  w(macierz(JAMA.x,H(JAMA.x,JAMA.z),JAMA.z,JAMA.k),()=>{for(let i=0;i<26;i++){const a=(i/25)*Math.PI,b=i%2;w(macierz(Math.cos(a)*(3.5+b*1.1),Math.sin(a)*(3.9+b*1.1)-.3,-1.6-b*1.2-R()*.6),()=>kamien(0,0,1.15+R()*.5,0))}for(let i=0;i<9;i++)w(macierz((R()-.5)*7,.8+R()*2.6,-5.6-R()*2),()=>kamien(0,0,2.5+R(),0));daj('szyba',new THREE.CircleGeometry(3.4,28),0,1.3,-2.3);for(const q of [-1,1])daj('drewno',klocek(.24,2.9,.24),q*1.5,1.4,.3,0,0,0,KOL.ciemne);daj('drewno',klocek(3.7,.28,.28),0,2.9,.3,0,0,0,KOL.ciemne);for(const q of [-1,1])for(let i=0;i<8;i++)daj('zelazo',klocek(.05,.05,.7),q*.4,.05,1+i*.7);for(let i=0;i<9;i++)daj('drewno',klocek(1.3,.05,.16),0,.02,.8+i*.62,0,0,0,KOL.ciemne);
    w(macierz(0,.1,4.6),()=>{daj('zelazo',klocek(.9,.5,1.2),0,.55,0);daj('kolor',klocek(.8,.1,1.1),0,.82,0,0,0,0,0x5a4a40);for(let i=0;i<9;i++)daj('krysztal',new THREE.OctahedronGeometry(.09),(R()-.5)*.6,.9,(R()-.5)*.8,R(),R(),0,[0x6fc8e8,0xe0a030,0xb080e0][i%3]);przeszkoda(0,0,.75);slowo('el carro','wózek',0,.6,0,.7,1.4)});for(const q of [-1,1]){przeszkoda(q*3,-1,1.6);przeszkoda(q*5,-2.5,2.2)}slowo('la cueva','jaskinia',0,1.5,-.5,1.8,3.4);const p=V(0,1.6,1).applyMatrix4(tu());lampy.push(p)});
}
export const JAMA={x:-107,z:98,k:2.2};

/* ---------- rośliny: las do ścinania, sad, lawenda, zwierzęta ---------- */
export const DRZEWA=[];
let wzoryD=null;
export const wzory=()=>wzoryD||=gatunki([
  ()=>{daj('kora',walec(.1,.26,6.2,8),0,3,0,0,0,0,0x9a7f68);for(let i=0;i<(dotyk?80:150);i++){const t=R(),a=R()*6.283,r=(1-t)*1.9*(.55+R()*.5)+.12;pek('sosna',Math.cos(a)*r,1.5+t*5.4,Math.sin(a)*r,Math.cos(a),.45,Math.sin(a),.95+R()*.5,.6+R()*.5)}},
  ()=>{for(const k of pien(0,0,0,1.7,.24,.55,3,0x93806a))korona('dab',k.x,k.y+.3,k.z,.95,.75,.95,dotyk?9:16,.95);korona('dab',0,4.1,0,2,1.4,2,dotyk?50:90,1.05)},
  ()=>{daj('kora',walec(.09,.17,3.4,8),0,1.6,0,0,0,.04,0xe4ded2);daj('kora',walec(.05,.09,1.7,7),.4,3.7,0,0,0,-.35,0xe4ded2);korona('dab',.1,4.2,0,1.3,1.7,1.3,dotyk?70:120,.72)}
 ].map(f=>grupa(f)));
export function drzewo(rodz,x,z,s,k){const g=wzory()[rodz].clone();g.position.set(x,ziemia(x,z)-.05,z);g.rotation.y=k;g.scale.setScalar(s);scena.add(g);return g}
/* drzewo, które stało tam, gdzie teraz jest woda, ścieżka albo skała, rośnie w najbliższym wolnym miejscu obok */
const zajeteT=(x,z)=>nowe(x,z)&&(nadJaskinia(x,z,2)||lejD(x,z)[0]<1.7||bezTrawyKras(x,z)<1||odDrogi(x,z)<2.6||stromo(x,z)>.75||ziemia(x,z)<-1||bagD(x,z)<1.5||jezD(x,z)<2||!rosnieTu(x,z)||mokroD(x,z)<1.3);
/* woda, bagno, leje i dach jaskini: tu nic nowego nie rośnie */export const podWoda=(x,z)=>nowe(x,z)&&(nadJaskinia(x,z,2)||lejD(x,z)[0]<1.7||bagD(x,z)<1.5||jezD(x,z)<2||mokroD(x,z)<1.3||!rosnieTu(x,z));
/* nowe domy na górze i ścieżka po grzbiecie: drzewo, które tu stało, przesuwa się o krok */const GORA3=[[-24.15,94.35,5.2],[-39,82,4],[-39,90,4],[-39,98,4.4],[-39,106,4],[-37.6,94,2.4],[39,58,4.8],[131.4,87.4,4],[178,-12,6.6],[173.9,-3.5,6.4],[183.4,-6,2.6],/* z drzwi cortijo widać młyn */[157.6,31.4,3],[166.2,13.5,3]],gora3=(x,z)=>GORA3.some(([a,b,r])=>Math.hypot(x-a,z-b)<r)||x>155&&x<180&&z>-20&&z<26&&odDrogi(x,z)<2.3;
const zajeteN=(x,z)=>zajeteT(x,z)||gora3(x,z)||wykop(x,z)&&(odDrogi(x,z)<3||stromo(x,z)>.7||Math.max(Math.abs(x-152)-3.6,Math.abs(z-33.6)-4.6)<1.6);
function naSuchym(x,z){if(!zajeteN(x,z))return[x,z];for(let r=1;r<26;r+=.75)for(let i=0;i<14;i++){const a=i*.449+r,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(!zajeteN(X,Z)&&!DRZEWA.some(d=>Math.hypot(d.x-X,d.z-Z)<3.2))return[X,Z]}return[x,z]}
const wolne=(x,z,m=2.6)=>odDrogi(x,z,1)>m&&stromoS(x,z)<.6&&Math.hypot(x,z)>32&&Math.max(Math.abs(x+42)-13,Math.abs(z-64)-11)>1.5&&[[-50,16,15],[15,42,9],[-15,38,9],[-15,55,9],[16,60,9],[31,24,9],[152,-34,11],[140,66,9],[-10,66,4],[JAMA.x,JAMA.z,9]].every(([a,b,r])=>Math.hypot(x-a,z-b)>r);
export function rosliny(){
  const r=rng(77);let id=0;const las=(cx,cz,rx,rz,n,rodz,r_=r,omin=null)=>{const r=r_;for(let i=0,p=0;i<n&&p<n*8;p++){const a=r()*6.283,q=Math.sqrt(r()),x=cx+Math.cos(a)*q*rx,z=cz+Math.sin(a)*q*rz;if(!wolne(x,z)||ziemiaS(x,z)<-1||omin?.(x,z)||DRZEWA.some(d=>Math.hypot(d.x0-x,d.z0-z)<3.4))continue;const t=rodz[r()*rodz.length|0],s=.8+r()*.55,k=r()*6;const [nx,nz]=naSuchym(x,z),d={id:id++,x:nx,z:nz,x0:x,z0:z,rodz:t,s,k,g:drzewo(t,nx,nz,s,k),kol:{x:nx,z:nz,r:.38*s}};przeszkody.push(d.kol);DRZEWA.push(d);i++}};
  las(-90,72,36,36,dotyk?40:80,[0,0,1,2]);las(-112,30,34,34,dotyk?16:40,[0,0,2]);las(42,84,30,24,dotyk?12:26,[1,2]);las(155,14,30,26,dotyk?10:22,[0,1]);las(-20,122,52,26,dotyk?16:36,[1,1,0,2]);las(-10,55,75,60,dotyk?14:30,[1,1,2]);las(170,110,36,46,dotyk?8:24,[0,1]);las(-150,0,50,50,dotyk?8:26,[0,1]);
  {const d=DRZEWA.reduce((a,b)=>Math.hypot(b.x+72,b.z-80)<Math.hypot(a.x+72,a.z-80)?b:a);cele.push({es:'el árbol',pl:'drzewo',p:V(d.x,ziemia(d.x,d.z)+2.6,d.z),r:1.8,q:V(d.x,ziemia(d.x,d.z)+1.6,d.z)});cele.push({es:'el bosque',pl:'las',p:V(-96,8,56),r:16,q:V(-90,9,58),dal:150})}
  /* więcej drzew (życzenie OP): własna losowość i na końcu listy, więc dawne drzewa stoją, gdzie stały, i mają te same numery */
  {const r2=rng(4177),omin=(x,z)=>zajeteT(x,z)||Math.hypot(x+39,z-97)<11||x>53&&z<36&&x<90||X_domy.some(d=>Math.hypot(d.x-x,d.z-z)<d.r+4)||przeszkody.some(p=>p.x!==undefined&&Math.hypot(p.x-x,p.z-z)<(p.r||.3)+1.6),wiecej=(a,b,c,d,n,t)=>las(a,b,c,d,dotyk?Math.round(n*.6):n,t,r2,omin);
    wiecej(-66,106,30,13,18,[1,1,2]);wiecej(18,106,26,15,14,[1,2]);wiecej(102,58,22,22,16,[0,1]);wiecej(68,122,30,20,14,[0,1]);wiecej(-132,72,26,30,16,[0,0,2]);wiecej(-88,8,24,18,12,[0,0,1]);wiecej(112,14,18,26,12,[0,1]);wiecej(-24,86,18,12,8,[1,2])}
  /* nowe gatunki (especies.js): też własna losowość i sam koniec listy */
  {const r3=rng(6203);for(const [x,z,t] of miejsca({wolne,zajete:zajeteT,ziemia:(x,z)=>wykop(x,z)?ziemiaS(x,z):ziemia(x,z),stromo:(x,z)=>wykop(x,z)?stromoS(x,z):stromo(x,z),DRZEWA,woda:(x,z)=>nowe(x,z)?Math.min(bagD(x,z),jezD(x,z),mokroD(x,z)):99}))las(x,z,0,0,1,[t],r3)}
  // gaj oliwny i pomarańczowy przy domu cioci
  for(let i=0;i<12;i++){const x=-72+(i%4)*6.5+(r()-.5)*2,z=-6+(i/4|0)*7+(r()-.5)*2-(i%4)*.6;if(Math.hypot(x+50,z-16)>13&&stromo(x,z)<.5)oliwka(x,z,.85+r()*.4)}
  for(const [x,z] of [[-41,24],[-43.5,30],[-38.5,29]])drzewoP(x,z,1);cele.push({es:'la naranja',pl:'pomarańcza',p:V(-41,H(-41,24)+2.7,24),r:1.2,q:V(-41,H(-41,24)+1.8,24)});{const x=-65.5,z=1;cele.push({es:'el olivo',pl:'drzewo oliwne',p:V(x,H(x,z)+2.4,z),r:2,q:V(x,H(x,z)+2,z)})}
  // pole lawendy między wsią a kanionem
  for(let j=0;j<9;j++)for(let i=0;i<(dotyk?20:34);i++){const x=36+i*(dotyk?.95:.56),z=-2-j*1.6-i*.1;if(stromoS(x,z)<.5&&odLinii(x,z,ZEJSCIE)[0]>3.5&&x<srodekKan(z)-30){const y=odDrogi(x,z)<1.7?-99:ziemia(x,z);for(let q=0;q<4;q++)pek('lawenda',x+(R()-.5)*.3,y+.24,z+(R()-.5)*.3,(R()-.5)*.5,1,(R()-.5)*.5,.62+R()*.3,.75+R()*.45)}}cele.push({es:'la lavanda',pl:'lawenda',p:V(42,H(42,-8)+.4,-8),r:2.4,q:V(42,H(42,-8)+1,-8)});
  // słoneczniki przy polu
  const sl=[];for(let i=0;i<34;i++){const x=-27.5+(r()-.5)*2.2,z=70+i*.42;sl.push([x,z]);const y=ziemia(x,z),h=1.4+r()*.6,k=r()*.8+2.6;daj('kolor',walec(.018,.026,h,6),x,y+h/2,z,0,0,0,0x5a8a3a);w(macierz(x,y+h,z,k,-.35),()=>{daj('kolor',walec(.1,.1,.04,16).rotateX(Math.PI/2),0,0,.03,0,0,0,0x5a3a1a);for(let j=0;j<12;j++)daj('kolor',new THREE.SphereGeometry(.05,7,5).scale(.7,1.9,.3),Math.sin(j*.5236)*.16,Math.cos(j*.5236)*.16,.02,0,0,-j*.5236,0xf5b81e);if(i%6===3)CZ.slonecznik()});pek('pomidor',x,y+h*.5,z,.3,.5,.2,.55,.9)}cele.push({es:'el girasol',pl:'słonecznik',p:V(sl[8][0],ziemia(...sl[8])+1.7,sl[8][1]),r:.6,q:V(sl[8][0],ziemia(...sl[8])+2.2,sl[8][1])});
  // kamienie na łąkach i w kanionie
  for(let i=0;i<150;i++){const kan=i>40,z=kan?-50+r()*300:-30+r()*200,x=kan?srodekKan(z)+(r()-.5)*40:-190+r()*270;if(kan?stromoS(x,z)>.45||Math.abs(x-srodekKan(z))<6:!wolne(x,z,2))continue;const s=(kan?.5:.25)+r()*r()*(kan?2.2:1.1),/* duży głaz ma mieć ziemię pod sobą, a nie wystawać ze ściany kanionu */wisi=kan&&s>.9&&[0,1,2,3,4,5].some(i=>stromoS(x+Math.cos(i*1.05)*s*.9,z+Math.sin(i*1.05)*s*.9)>.9),zle=wisi||zajeteT(x,z)||nowe(x,z)&&z<0&&Math.hypot(x-66,z+46)<13;kamien(x,z,s,zle?-90:undefined);if(s>.45&&!zle)przeszkody.push({x,z,r:s*.9});}{const x=-31,z=40;kamien(x,z,.9);przeszkody.push({x,z,r:.85});cele.push({es:'la piedra',pl:'kamień',p:V(x,H(x,z)+.3,z),r:.8,q:V(x,H(x,z)+1.2,z)})}
  // kwiaty na łąkach: kępami, najgęściej przy drogach
  {const K=[[0xe0240f,0xff5a3a],[0xf6c21c,0xffe27a],[0xf8f4ee,0xffffff],[0x7a4fd0,0xb08cf0],[0xe85a9a,0xff9cc8]],pl=[];for(let i=0;i<5;i++){const a=i*1.2566,b=a+1.05,m=a+.52;pl.push(0,0,0,Math.cos(a)*.07,.035,Math.sin(a)*.07,Math.cos(m)*.105,.045,Math.sin(m)*.105,0,0,0,Math.cos(m)*.105,.045,Math.sin(m)*.105,Math.cos(b)*.07,.035,Math.sin(b)*.07)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pl,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(pl.map((_,i)=>i%3===1?1:0),3));const M=new THREE.MeshStandardMaterial({roughness:.7,side:THREE.DoubleSide}),kom={},o=new THREE.Object3D(),k=new THREE.Color(),k2=new THREE.Color();let mak=null;
   for(let c=0;c<(dotyk?130:300);c++){const cx=-95+r()*165,cz=16+r()*110,t=r()*5|0,n=8+r()*16;for(let i=0;i<n;i++){const x=cx+(r()+r()-1)*4.5,z=cz+(r()+r()-1)*4.5;if(trawaTu(x,z,1)<.6||DRZEWA.some(d=>Math.abs(d.x0-x)<.5&&Math.abs(d.z0-z)<.5))continue;o.position.set(x,(nowe(x,z)&&trawaTu(x,z)<.5||Math.hypot(x-SX,z-SZ)<1.3?-90:ziemiaD(x,z))+.32+r()*.28,z);o.rotation.set((r()-.5)*.9,r()*6,(r()-.5)*.9);o.scale.setScalar(.8+r()*.7);o.updateMatrix();if(!t&&(!mak||Math.hypot(x,z-30)<Math.hypot(mak[0],mak[2]-30)))mak=[x,o.position.y,z];(kom[Math.round(x/45)+','+Math.round(z/45)]??=[]).push([o.matrix.clone(),k.set(K[t][0]).lerp(k2.set(K[t][1]),r()).clone()])}}
   for(const q in kom){const l=kom[q],m=new THREE.InstancedMesh(g,M,l.length);l.forEach(([a,b],i)=>{m.setMatrixAt(i,a);m.setColorAt(i,b);const e=a.elements;if(e[13]>-80)KWIATY.push({m,i,x:e[12],y:e[13],z:e[14],h:ziemia(e[12],e[14])})});m.receiveShadow=true;scena.add(m)}if(mak)slowoC('la amapola','mak',mak[0],mak[1],mak[2],.5)}
  // płoty: ogród cioci, pole, zagroda
  plot([[-31.5,55.5],[-52.5,55.5],[-52.5,73.5],[-31.5,73.5],[-31.5,65.5]]);plot([[-31.5,60.5],[-31.5,55.5]]);slowoC('la valla','płot',-42,H(-42,55.5)+.7,55.5,.7);slowoC('el campo','pole',-42,H(-42,66)+.1,66,3);
  // kopy siana i strach na wróble
  for(const [x,z] of [[-56,60],[-57.5,64]]){daj('kolor',new THREE.SphereGeometry(1.3,18,12).scale(1,.95,1),x,H(x,z)+.5,z,0,0,0,0xd8b45a);daj('kolor',new THREE.ConeGeometry(.8,.9,16),x,H(x,z)+1.8,z,0,0,0,0xcfa84e);przeszkody.push({x,z,r:1.3})}
  w(macierz(-51,H(-51,57),57,.7),()=>{daj('drewno',walec(.04,.05,2,7),0,1,0);daj('drewno',klocek(1.5,.06,.06),0,1.35,0);daj('kolor',klocek(.6,.7,.25),0,1.2,0,0,0,0,0x9c3a2e);for(const q of [-1,1])daj('kolor',klocek(.45,.2,.2),q*.5,1.38,0,0,0,0,0x9c3a2e);daj('kolor',kula(.2)(),0,1.78,0,0,0,0,0xe8d0a0);daj('kolor',walec(.36,.38,.03,20),0,1.92,0,0,0,0,0xd8b45a);daj('kolor',walec(.15,.2,.2,18),0,2.02,0,0,0,0,0xd8b45a);przeszkoda(0,0,.3);slowo('el espantapájaros','strach na wróble',0,1.5,0,.6,2.3)});
  // ule
  for(let i=0;i<3;i++){const x=-64+i*1.5,z=24+i*.5;w(macierz(x,H(x,z),z,.6),()=>{daj('drewno',klocek(.7,.08,.6),0,.35,0);for(const a of [-1,1])daj('drewno',klocek(.06,.35,.5),a*.28,.17,0);for(let j=0;j<5;j++){const t=new THREE.TorusGeometry(.30-j*.045,.065,8,22);t.rotateX(Math.PI/2);daj('kolor',t,0,.46+j*.1,0,0,0,0,0xd8a848)}daj('kolor',kula(.12)(),0,.95,0,0,0,0,0xd8a848);przeszkoda(0,0,.4)})}slowoC('la abeja','pszczoła',-62.5,H(-62.5,24.5)+1,24.5,.6);
}
const slowoC=(es,pl,x,y,z,r)=>cele.push({es,pl,p:V(x,y,z),r,q:V(x,y+r,z)});
export const MOSTX={x:0,z:0};
/* motyle nad łąką; ptaki i inne zwierzęta: ptaki.js */
export function motyle(){
  const n=70,bg=new THREE.BufferGeometry(),a=new Float32Array(n*4),po=new Float32Array(n*3);for(let i=0;i<n;i++){let x,z;do{x=-70+R()*110;z=-5+R()*110}while(trawaTu(x,z,1)<.7);po.set([x,ziemiaD(x,z)+.7,z],i*3);a.set([R(),R(),R(),R()],i*4)}bg.setAttribute('position',new THREE.BufferAttribute(po,3));bg.setAttribute('aO',new THREE.BufferAttribute(a,4));
  const bm=new THREE.ShaderMaterial({transparent:true,uniforms:{uC:czas,uP:{value:900}},vertexShader:'attribute vec4 aO;uniform float uC,uP;varying float vF;varying vec3 vK;void main(){float t=uC*(.5+aO.x*.4)+aO.y*40.;vec3 p=position+vec3(sin(t)*2.4+sin(t*2.3)*.6,sin(t*3.1)*.35+sin(t*1.3)*.25,cos(t*.8)*2.4);vF=abs(sin(uC*13.+aO.z*20.));vK=aO.w<.4?vec3(1.,.85,.35):aO.w<.7?vec3(.98,.98,.95):vec3(.45,.65,1.);vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(40.,uP*.11/-q.z);}',fragmentShader:'varying float vF;varying vec3 vK;void main(){vec2 p=gl_PointCoord*2.-1.;p.x/=.25+.75*vF;p.x=abs(p.x);float a=min(length((p-vec2(.42,-.25))/vec2(.42,.5)),length((p-vec2(.32,.35))/vec2(.30,.35)));if(a>1.)discard;gl_FragColor=vec4(vK*(.55+.45*(1.-a)),1.);}'});const pt=new THREE.Points(bg,bm);pt.frustumCulled=false;scena.add(pt);
}
for(const n in CZ_MEBLI)(MEBLE[n][5]??=[]).push(...CZ_MEBLI[n]);
export function zbuduj(){Object.assign(CZE,CZ);plac();wies();okolica();domCioci();obejscia();uCioci();alkowa();rodowod();rosliny();drobiazgi();stworzenia();krasowe();nurt();lachy();eratyki();mogot();faro();mostek();urwiska();retrete({ziemia});wieza();port();mlyn();domMlynarza();domPalomeros();stolPodWinorosla();podworko();umebluj();poMeblach();okiennice();ventanas();zapasy({...CZ_WOZU,...CZ_KRASU});kury();ogrodki();gospodarstwo();cementerio();ruinas();gigantes();parque();zlej();zlejGlebe(scena);dachy();cienie();zlejLiscie()}
