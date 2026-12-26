/* Światło latarni morskiej, malowane razem z niebem i lądem. Trzy sposoby do wyboru:
   1 – malowany snop: dwa szerokie pasy z ciepłych pociągnięć,
   2 – aureola: kręgi farby wokół lampy, jak wielka gwiazda, która mruga,
   3 – światło na okolicy: przesuwający się blask na morzu, skałach i domach, a nad nim cienki snop.
   4 – wybrane przez osobę prowadzącą (25.12): cienka linia światła z małą aureolą; ląd jaśnieje tylko w miejscu,
       w które promień naprawdę trafia (np. stok wyżej niż lampa), i tam promień się kończy.
   5 – wybrane ostatecznie (26.12: „Twoje światło latarni było lepsze”): cienki snop z malowanych pociągnięć jak w 3, do tego delikatna,
       mniejsza aureola z 2; ziemi i skał nic nie rozjaśnia, zostaje tylko odbicie lampy w wodzie.
   Wartości trafiają do malarstwo.js (uniformy FARO); kto i kiedy kręci lampą, wie historie.js. */
import {THREE,V,MORZE,kl,gl,mix} from './silnik.js';
export const FARO={uFar:{value:new THREE.Vector4(0,1,0,0)},uFl:{value:new THREE.Vector4(0,0,0,0)},uFo:{value:new THREE.Vector4(0,0,0,0)},uFm:{value:MORZE},uFd:{value:new THREE.Vector4(0,0,1,0)},uFz:{value:new THREE.Vector2(0,0)}};
export const KOD_FARO=`
  uniform vec4 uFl,uFo,uFd;uniform float uFm;uniform vec2 uFz;uniform mat4 uFod,uFsw;uniform vec3 uFoko;uniform sampler2D uFg;
  /* uFl: położenie lampy i ogólna siła; uFo: snop, aureola, światło na lądzie, odbicie w wodzie; uFd: kierunek snopa, błysk; uFz: jak daleko sięga cienki promień w obie strony (0 = zwykły snop) */
  float szf(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(12.9,78.2)),dot(i+vec2(1.,0.),vec2(12.9,78.2)),dot(i+vec2(0.,1.),vec2(12.9,78.2)),dot(i+1.,vec2(12.9,78.2))))*43758.5);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
  void faro(inout vec4 c,vec2 uv){if(uFl.w<.01)return;float g=texture2D(uFg,uv).r;bool nie=c.a<.95;vec4 q=uFod*vec4(vec3(uv,nie?.9999:g)*2.-1.,1.);vec3 P=(uFsw*vec4(q.xyz/q.w,1.)).xyz,D=normalize(P-uFoko);float T=nie?900.:distance(P,uFoko);
    vec3 L=uFl.xyz,w=uFoko-L,A=normalize(vec3(uFd.x,0.,uFd.z));vec3 cie=vec3(1.,.80,.40);
    float tl=max(0.,dot(-w,D)),dl=length(w+D*tl),widac=step(tl,T+1.5);
    /* snop: odległość promienia patrzenia od osi snopa, w obie strony */
    float b=dot(D,A),d0=dot(D,w),e=dot(A,w),m=max(.0004,1.-b*b),t0=clamp((b*e-d0)/m,0.,T),sn=0.;
    for(int i=0;i<2;i++){float zn=i==0?1.:-1.,t=t0;vec3 X=uFoko+D*t;float s=dot(X-L,A)*zn;if(s<0.){t=clamp(tl,0.,T);X=uFoko+D*t;s=max(0.,dot(X-L,A)*zn);}float d=distance(X,L+A*zn*s);if(uFz.x>0.)continue;float r=.55+s*uFd.w;sn=max(sn,smoothstep(1.,.62,d/r)*pow(max(0.,1.-s/210.),.8)*smoothstep(0.,1.,s+.4));}
    sn*=uFo.x*uFd.y;
    /* aureola: kręgi wokół lampy */
    float kr=0.,R=dl/max(uFo.y,.01),pr=0.;if(uFz.x<=0.&&uFo.y>.01&&widac>.5){vec3 X=uFoko+D*tl-L,bo=normalize(vec3(-w.z,0.,w.x));float ka2=atan(X.y,dot(X,bo));pr=pow(.5+.5*cos(ka2*12.+uFl.w*.0),3.);kr=(uFz.y>0.?uFz.y:1.)*(R<.17?1.:max((.5+.5*cos((R-.17)*24.))*smoothstep(.80,.50,R),pr*smoothstep(1.,.45,R)*step(.17,R))*(.35+.65*uFd.y));}
    /* z bliska (galeria, izba lampy) blask zostaje przy samej lampie i nie zalewa widoku */float gw=smoothstep(min(uFd.w>.05?3.2:2.4,length(w)*.40),.1,dl)*widac*(.45+.55*uFd.y);
    float s=clamp(max(sn,max(kr,gw)),0.,1.);
    if(nie){s=pow(s,.65);c.rgb=mix(c.rgb,mix(cie*vec3(1.,.80,.45),vec3(1.,.93,.66),max(gw,max(smoothstep(.30,.0,R)*step(.01,kr),sn*.6))),s);return;}
    c.rgb+=cie*(max(sn*.38,gw)+kr*.22*step(tl,T));
    /* ląd: jasno tam, gdzie właśnie pada snop, i tylko na tym, co zwrócone do lampy */
    vec3 l=P-L;float od=length(l.xz),ka=abs(dot(normalize(l.xz),A.xz)),pas=smoothstep(.9835,.9985,ka)*smoothstep(330.,60.,od)*smoothstep(3.,14.,od)*uFd.y;
    vec3 N=normalize(cross(dFdx(P),dFdy(P)));if(dot(N,D)>0.)N=-N;float pada=.22+.78*smoothstep(-.05,.45,dot(N,-normalize(l)));bool woda=abs(P.y-uFm)<.55;
    /* cienki promień: plama tylko tam, gdzie linia dotyka ziemi */
    if(uFz.x>0.){float s=dot(l,A),j=abs(s),z=distance(l,A*s),k=smoothstep(1.,.25,z/(.5+j*.018))*smoothstep(4.,9.,j)*step(j,(s>0.?uFz.x:uFz.y)+4.)*max(0.,1.-j/230.)*pada*uFl.w*uFo.x;c.rgb=c.rgb*(1.+k*vec3(3.2,2.7,1.9))+cie*k*.10;}
    else if(uFo.z>.01){float k=pas*uFo.z*(woda?1.:pada);c.rgb=woda?mix(c.rgb,cie*(.20+.30*szf(P.xz*vec2(.35,.9))),k*.75):c.rgb*(1.+k*mix(1.,.34,smoothstep(70.,150.,od))*vec3(2.7,2.4,1.8))+cie*k*.05*smoothstep(170.,60.,od);}
    if(woda&&uFo.w>.01){vec2 u=normalize(-w.xz),v=P.xz-uFoko.xz;float bok=abs(v.x*u.y-v.y*u.x),wz=dot(v,u),sz=1.1+wz*.035,f=.5*szf(vec2(v.x*.55,v.y*.55)*vec2(1.,2.2))+.5*szf(vec2(bok*.8+9.,wz*(26./(7.+wz*.5))));sz*=.55+.9*szf(vec2(3.,wz*(14./(6.+wz*.4))));c.rgb+=cie*uFo.w*smoothstep(sz,sz*.2,bok)*step(0.,wz)*step(wz,length(w.xz))*smoothstep(.36,.66,f)*(.35+.65*uFd.y)*.62;}
  }`;
/* cienki promień i mała aureola: rysowane na gotowym obrazie, bo linia cieńsza niż pociągnięcie pędzla ginęłaby w malowanym niebie */
export const KOD_PROMIEN=`uniform vec4 uFl,uFo,uFd;uniform vec2 uFz;uniform mat4 uFod,uFsw;uniform vec3 uFoko;uniform sampler2D uFg;
  void promien(inout vec3 c,vec2 uv){if(uFz.x<=0.||uFl.w<.01)return;float g=textureLod(uFg,uv,0.).r;vec4 q=uFod*vec4(vec3(uv,min(g,.99999))*2.-1.,1.);vec3 P=(uFsw*vec4(q.xyz/q.w,1.)).xyz,D=normalize(P-uFoko);float T=g>=.99999?900.:distance(P,uFoko);
    vec3 w=uFoko-uFl.xyz,A=normalize(vec3(uFd.x,0.,uFd.z));float b=dot(D,A),e=dot(A,w),d0=dot(D,w),m=max(.0004,1.-b*b),t=clamp((b*e-d0)/m,0.,T),s=dot(w+D*t,A),j=abs(s),d=distance(w+D*t,A*s),r=max(.16+j*uFd.w,t*.0048);
    /* linia z długich pociągnięć pędzla: dwie warstwy zachodzą na siebie, każde pociągnięcie ma swoją szerokość, odcień i postrzępiony brzeg */
    float bok=dot(w+D*t-A*s,normalize(cross(A,D)+vec3(1e-5)))/r,l=0.,od=0.,po=step(0.,s)*37.,zz=pow(max(0.,1.-j/210.),.6)*step(j,s>0.?uFz.x:uFz.y)*uFo.x*(.55+.45*uFd.y);
    if(d<r*1.6)for(int i=0;i<2;i++){float u=log2(1.+j*.16)*2.1+float(i)*.5,k=floor(u),f=u-k,a1=h1(vec2(k+po,3.+float(i)*7.)),a2=h1(vec2(k+po,11.+float(i)*5.)),y=bok-(a1-.5)*.55,sr=.50+.42*a2,wl=sz(vec2(f*5.+k*9.,y*6.+a1*31.)),ko=smoothstep(0.,.10,f)*smoothstep(1.,.80,f+(wl-.5)*.16),m1=smoothstep(sr,sr*.62,abs(y)+(wl-.5)*.42)*ko*(.72+.28*smoothstep(.25,.6,wl));od=mix(od,a2*.75+wl*.35,m1);l=max(l,m1);}
    l*=zz;
    float tl=max(0.,-d0),dl=length(w+D*tl),lw=length(w),R=max(min(uFo.y,lw*.42),tl*.050),a=max(0.,1.-dl/R)*step(tl,T+1.4);{/* aureola z krótkich pociągnięć dookoła lampy */vec3 X=w+D*tl;float ka2=atan(X.y,dot(X,normalize(vec3(-w.z,1e-4,w.x))));a*=.80+.34*sz(vec2(dl/R*7.,ka2*3.+floor(dl/R*7.)*4.7));}a=clamp(pow(a,1.7),0.,1.)*(.45+.55*uFd.y)*uFl.w;
    c=mix(c,vec3(1.,.80,.42),a*.95);c=mix(c,mix(vec3(1.,.74,.34),vec3(1.,.96,.76),clamp(od,0.,1.)),l*.92);c=mix(c,vec3(1.,.95,.74),smoothstep(.50,.85,a));}`;
/* zmiana malowanego nieba: przy lampie nie ma gwiezdnych wirów, a pociągnięcia obiegają ją dookoła */
export const TRYBY={0:null,1:{snop:1,kr:0,lad:0,woda:.7,sz:.10,ile:1,pr:13},2:{snop:0,kr:21,lad:0,woda:1,sz:.03,ile:1,pr:19},3:{snop:.8,kr:0,lad:1,woda:1,sz:.036,ile:1,pr:10},4:{snop:1,kr:9,lad:0,woda:0,sz:.0066,ile:1,pr:6,cienki:1},5:{snop:.85,kr:12,lad:0,woda:.8,sz:.030,ile:1,pr:11,ak:.62}};
const _k=V(0,0,0);let widac=0,licz=0;
/* dokąd dolatuje promień w danym kierunku: do pierwszego stoku wyższego niż lampa (liczone raz dla każdego z 240 kierunków) */
const ZAS=[],zasieg=(p,kat,grunt)=>{const i=((Math.round(kat/(2*Math.PI)*240)%240)+240)%240;if(ZAS[i]===undefined){const a=i/240*2*Math.PI;let s=9;for(;s<210;s+=1.5)if(grunt(p.x+Math.sin(a)*s,p.z+Math.cos(a)*s)>p.y-.2)break;ZAS[i]=s+.8}return ZAS[i]};
export const promienie=ZAS;
/* dt, położenie lampy, kąt obrotu, jak ciemno (0–1), błysk (0–1), oko, czy na zewnątrz, wysokość gruntu */
export function swiec(tryb,dt,p,kat,ciemno,blysk,oko,dwor,grunt,wIzbie){const q=TRYBY[tryb],F=FARO;if(!q||!dwor||ciemno<.02){F.uFl.value.w=0;F.uFar.value.w=0;return}
  licz-=dt;if(licz<0){licz=.4;let z=1;for(let i=1;i<30;i++){const t=i/30;if(grunt(mix(oko.x,p.x,t),mix(oko.z,p.z,t))>mix(oko.y,p.y,t)+.5){z=0;break}}swiec.cel=z}
  widac=mix(widac,swiec.cel||0,1-Math.exp(-dt*4));
  F.uFl.value.set(p.x,p.y,p.z,ciemno);F.uFo.value.set(q.snop*ciemno,q.kr?q.kr*(.72+.28*blysk):0,wIzbie?0:q.lad*ciemno,q.woda*ciemno*widac);F.uFd.value.set(Math.sin(kat),blysk,Math.cos(kat),q.sz);
  F.uFz.value.set(q.cienki?zasieg(p,kat,grunt):0,q.cienki?zasieg(p,kat+Math.PI,grunt):q.ak||0);
  _k.copy(p).sub(oko);const d=_k.length();_k.divideScalar(d||1);F.uFar.value.set(_k.x,_k.y,_k.z,0);swiec.promien=q.pr/Math.max(d,24);F.uFar.value.w=Math.min(.8,swiec.promien)*ciemno*Math.max(widac,.001)*q.ile}
