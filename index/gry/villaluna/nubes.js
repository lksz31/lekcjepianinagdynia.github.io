/* Obraz chmur. Całe niebo mieści się w jednej małej mapie (kierunek → ile chmury, jak jasna, włóknista czy kłębiasta, ile deszczu pod nią).
   Mapa liczy się po kawałku, jeden kafel na klatkę, zawsze na chwilę, która dopiero nadejdzie; niebo przechodzi płynnie z poprzedniej do następnej.
   Dzięki temu chmury są prawdziwymi bryłami (promień idzie przez wieżę burzową i szuka w niej słońca), a klatka kosztuje tyle co kilka odczytów z obrazka.
   Kiedy jaka chmura płynie, mówi nubes-dane.js; jak się ją maluje pędzlem: `KOD_CHMUR`, wołane z malarstwo.js. */
import {THREE,rend,dotyk,nieboU,ciala,kl,mix} from './silnik.js';
import {nieboO} from './nubes-dane.js';
import {zawczasu} from './zawczasu.js';
const {sin,cos,min,max,floor,hypot}=Math;
const SZ=dotyk?896:1024,WY=dotyk?224:256,KX=8,KY=4,ILE=KX*KY,BU=5;
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const mk=(f,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false});
const cel=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{depthBuffer:false,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping,...o});
/* wysokość nad horyzontem jest w mapie rozciągnięta: najwięcej miejsca ma pas przy ziemi, gdzie chmury są daleko i małe */
export const KOD_UV='vec2 uvCh(vec3 w){return vec2(atan(w.x,w.z)/6.2831853+.5,sqrt(max(asin(clamp(w.y,0.,1.))/1.5707963,0.)));}';
/* ---------- szum w bryle: r – gładki, g – kłębiasty (kalafior), b – drobny kłębiasty, a – włókna ---------- */
const N=64;let szum=null;
const KOD_SZUM=`varying vec2 vUv;uniform float uW;vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
  float wa(vec3 p,float n){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float s=0.;for(int k=0;k<8;k++){vec3 o=vec3(float(k&1),float((k>>1)&1),float((k>>2)&1)),m=mix(1.-f,f,o);s+=m.x*m.y*m.z*h3(mod(i+o,n)+7.).x;}return s;}
  float wo(vec3 p,float n){vec3 i=floor(p),f=fract(p);float d=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 o=vec3(float(x),float(y),float(z)),q=o+h3(mod(i+o,n)+31.)-f;d=min(d,dot(q,q));}return 1.-min(1.,sqrt(d));}
  void main(){vec3 p=vec3(vUv,uW);float a=wa(p*4.,4.)*.5+wa(p*8.,8.)*.28+wa(p*16.,16.)*.15+wa(p*32.,32.)*.07,b=wo(p*4.,4.)*.62+wo(p*8.,8.)*.38,c=wo(p*12.,12.)*.6+wo(p*24.,24.)*.4;gl_FragColor=vec4(a,b,c,wa(p*24.,24.)*.6+wa(p*48.,48.)*.4);}`;
/* ---------- jedna chwila nieba ---------- */
const uv4=n=>({value:Array.from({length:n},()=>new THREE.Vector4())}),v3=()=>({value:new THREE.Vector3()});
const U={tN:{value:null},uS:{value:new THREE.Vector3(0,1,0)},uF:{value:new THREE.Vector2(0,-1)},uWi:{value:new THREE.Vector2()},uCi:v3(),uCs:v3(),uAs:v3(),uNs:v3(),uDe:v3(),uCu:v3(),uSt:{value:new THREE.Vector2()},uWa:{value:new THREE.Vector2()},uIB:{value:0},/* pusty klin nieba przed wieżą: x, z kierunek, z – kosinus kąta, w – jak pusto */uPo:{value:new THREE.Vector4(0,-1,1,0)},uA:uv4(BU),uB:uv4(BU),uC:uv4(BU)};
const KOD=`precision highp float;precision highp sampler3D;varying vec2 vUv;uniform sampler3D tN;uniform vec3 uS,uCi,uCs,uAs,uNs,uDe,uCu;uniform vec2 uF,uWi,uSt,uWa;uniform vec4 uPo;uniform int uIB;uniform vec4 uA[${BU}],uB[${BU}],uC[${BU}];
  float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  vec4 h4(vec2 p){vec4 q=fract(vec4(p.xyxy)*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
  vec4 sz(vec3 p){return textureLod(tN,p,0.);}
  /* jak daleko (km) promień dochodzi do wysokości h; ziemia jest kulą, więc warstwy opadają za horyzont */
  float do_(float y,float h){float a=6371.*y;return sqrt(a*a+12742.*h)-a;}
  float wys(vec3 w,float t){return t*w.y+t*t*(1.-w.y*w.y)/12742.;}
  vec4 ac=vec4(0.);/* zebrane: krycie, światło·krycie, włókna·krycie, deszcz */
  void kladz(float a,float g,float f){a*=1.-ac.x;ac.x+=a;ac.y+=a*g;ac.z+=a*f;}
  float pas(float s,vec2 k,float m){return smoothstep(k.x-m,k.x+m,s)*smoothstep(k.y+m,k.y-m,s);}
  vec2 naWietrze(vec2 p){return vec2(dot(p,uF),p.x*uF.y-p.y*uF.x);}
  /* ---- cirrus: jasna główka i długi ogon włókien, na końcu zagięty jak haczyk ---- */
  float haczyki(vec2 p,float L,float W,float z,float ile){float o=0.;vec2 c=vec2(L*.62,W*1.05),g=floor(p/c);
    /* smuga jest dłuższa niż oczko siatki, więc szuka się jej aż trzy oczka w tył: inaczej kończy się równym cięciem */for(int j=-2;j<=2;j++)for(int i=-3;i<=1;i++){vec2 id=g+vec2(float(i),float(j));vec4 r=h4(id+z);if(r.x>ile)continue;vec2 q=p-(id+vec2(.5)+(r.yz-.5)*.8)*c;float l=L*(.55+.6*r.w),u=q.x/l;if(u<-.06||u>1.)continue;
      float zg=r.y<.5?1.:-1.,v=(q.y-zg*W*(.62*pow(1.-max(u,0.),6.)+.16*u*u))/W,sr=mix(.07,.40,pow(max(u,0.),.7))*(1.-.55*smoothstep(.6,1.,u)),e=v/sr;if(abs(e)>1.6)continue;
      float wl=sz(vec3(v*1.7+r.w*3.,u*.24+r.x*7.,r.z)).r*.75+sz(vec3(v*4.6+r.y*5.,u*.40,r.x)).r*.45;
      o=max(o,exp(-e*e*1.1)*smoothstep(-.06,.10,u)*pow(1.-max(u,0.),1.05)*smoothstep(.50,.74,wl+.20*smoothstep(.16,.02,u)));}
    return o;}
  float odl=1.;/* jak daleko jest liczony punkt: z daleka drobne kłęby zlewają się w większe */
  /* ---- cumulus: osobne kopuły na wspólnej płaskiej podstawie ---- */
  float kopuly(vec3 P){vec2 p=P.xz-uWi,c=vec2(3.4),g=floor(p/c),l=step(.5,fract(p/c));float H=uCu.y,y=P.y-1.15,o=-9.;
    for(int j=0;j<=1;j++)for(int i=0;i<=1;i++){vec2 id=g+vec2(float(i),float(j))+l-1.;vec4 r=h4(id+91.);/* chmury trzymają się w gromadach, a między nimi jest czysto */if(r.x>uCu.x*1.25*smoothstep(.34,.60,sz(vec3(id*3.4/64.,.4)).r))continue;if(uPo.w>.01){vec2 m=(id+.5)*c+uWi;float l=length(m);if(l>2.5&&dot(m,uPo.xy)/l>uPo.z&&r.x*.9<uPo.w)continue;}vec2 q=p-(id+.5+(r.yz-.5)*.55)*c;float R=(.42+1.05*r.w)*mix(.62,1.12,min(H,1.2)),h=H*(.45+.9*r.w*r.w),yy=y/h;
      if(yy>1.6)continue;float s=1.-length(vec2(length(q)/R,max(yy,0.)*.92));o=max(o,s*min(R,h*1.4));}
    return o;}
  float gestCu(vec3 P){float s=kopuly(P);if(s<-.7)return s;vec3 z=vec3(P.xz-uWi,P.y);return min(s+(sz(z/3.9).g-.47)*1.25+(sz(z/2.2).b-.45)*.34*smoothstep(26.,7.,odl),(P.y-1.15-.05*s)*5.);}
  /* ---- cumulonimbus ---- */
  vec3 uklB(int k,vec3 P){vec2 q=naWietrze(P.xz-uA[k].xy);q.x/=uC[k].x;return vec3(q.x,P.y,q.y);}
  /* wieża z osobnych kłębów: z jednej podstawy wyrasta kilka baszt, każda następna wyższa, a bruzdy między nimi zostają w cieniu */
  float wieza(int k,vec3 P,float drob){vec3 q=uklB(k,P);float H=uA[k].z,R=uA[k].w,d=length(q.xz);if(d>R*1.9||P.y>H*1.1)return -max(.3,d-R*1.6);float z0=uB[k].w,s=min(R*.80-d,(H*.17+.6-P.y)*.9)*.8,T=H-1.;
    for(int i=0;i<9;i++){float f=float(i)/8.;vec4 r=h4(vec2(float(i)*3.7,z0));float a=r.x*6.283+float(i)*2.4,o=R*(.72-.62*f)*(.6+.5*r.y),rr=R*mix(.44,.58,f)*(.85+.35*r.z);vec3 c=vec3(sin(a)*o,1.+T*(.10+.72*f*(.80+.20*r.w)),cos(a)*o);vec3 e=q-c;e.y*=e.y<0.?.45:min(1.,1.6*rr/max(H-c.y,.1));s=max(s,(rr-length(e))*.9);}
    vec3 z=vec3(q.x,q.z,P.y)+z0;s+=(sz(z/vec3(7.5,7.5,8.5)).g-.46)*min(R,5.)*.72;if(drob>.5)s+=(sz(z/6.).b-.45)*1.5*smoothstep(75.,18.,odl);return min(s,(P.y-1.0)*4.);}
  float kowadlo(int k,vec3 P,out float war){float K=uB[k].x,H=uA[k].z;war=0.;if(K<.5)return -9.;vec3 q=uklB(k,P);/* rozlewa się z wiatrem, głównie przed burzę */q.x+=K*.34;float d=length(q.xz*vec2(.82,1.)),u=d/K;if(u>1.35)return -1.;
    float a=atan(q.z,q.x),br=sz(vec3(sin(a)*.55+uB[k].w,cos(a)*.55,u*.22)).r,wl=sz(vec3(sin(a)*2.3,cos(a)*2.3+uB[k].w,u*.30)).r,gr=mix(1.25,.30,smoothstep(.05,1.,u)),sr=H*.965-.22*u;war=smoothstep(.45,.95,u);return min((1.02-u-(br-.5)*.75-(wl-.5)*.40)*K*.30,gr*(1.+.7*(br-.5))-abs(P.y-sr)*(P.y<sr?1.:2.2));}
  float gestB(int k,vec3 P,float drob){float w;return max(wieza(k,P,drob),kowadlo(k,P,w));}
  /* niski ciemny wał przed ulewą: długi zwinięty rulon, gładki i prążkowany */
  float wal(vec3 P){vec2 q=naWietrze(P.xz);float s=q.x-uWa.y-q.y*q.y*.011-(sz(vec3(q.y/19.,.2,.7)).r-.5)*2.2,y=P.y;if(abs(s)>4.||y>2.2||abs(q.y)>24.)return -.6;float pr=sin((s*2.4+y*6.5)+sz(vec3(q.y/11.,s/7.,y)).r*3.)*.055;
    float r=1.-length(vec2((s+.2)/1.25,(y-.80)/.40)),tyl=min(s+.2,min(y-.62-.064*s,1.9-y));return max(r*.5,tyl*.55)-.5*smoothstep(13.,24.,abs(q.y))+pr+(sz(vec3(q.y/3.2,s/4.5,y/1.8)).g-.5)*.22;}
  float cienB(int k,vec3 P){float t=0.,d=.35,l=0.;for(int i=0;i<5;i++){l+=d;t+=clamp(gestB(k,P+uS*l,i<2?1.:0.)*1.5,0.,1.)*d*1.1;d*=1.75;}return exp(-t*.85);}
  void burza(vec3 w,int k,float zi){float ho=length(w.xz),Rb=max(uA[k].w*2.*max(1.,uC[k].x),uB[k].x*1.65);vec2 o=w.xz/ho;float b=dot(uA[k].xy,o),c=dot(uA[k].xy,uA[k].xy)-Rb*Rb,D=b*b-c;if(D<0.)return;D=sqrt(D);if(b+D<0.)return;
    float t0=max(0.,(b-D)/ho),t1=min((b+D)/ho,do_(w.y,uA[k].z*1.10));if(t1<=t0)return;float tb=do_(w.y,.98);
    /* deszcz pod podstawą: zasłona ze smugami, jaśniejsza niż spód chmury */
    if(uB[k].z>.01&&t0<tb){float m=0.,a=min(t1,tb);for(int i=0;i<7;i++){float t=mix(t0,a,(float(i)+zi)/7.);vec3 q=uklB(k,w*t);float R=uA[k].w*.80;m+=smoothstep(R,R*.55,length(q.xz))*(a-t0)/7.;}m=1.-exp(-m*.75*uB[k].z);float az=atan(w.x,w.z);m*=.62+.55*sz(vec3(az*2.6,w.y*.5,.4)).r+.20*(sz(vec3(az*11.,w.y*1.2,.1)).a-.5);ac.w=max(ac.w,m*(1.-ac.x));}
    t0=max(t0,tb*.98);float t=t0;for(int i=0;i<80;i++){if(t>t1||ac.x>.985)break;vec3 P=w*t;P.y=wys(w,t);odl=t;float wa,s1=wieza(k,P,1.),s2=kowadlo(k,P,wa),s=max(s1,s2);if(s<0.){t+=clamp(-s*.55,.10+t*.003,2.6);continue;}
      float st=min(.18+t*.003,.6),a=1.-exp(-s*(s1>s2?9.:3.2)*st),sl=cienB(k,P+uS*.15),yy=P.y/uA[k].z;vec3 z=uklB(k,P).xzy+uB[k].w;float bi=sz(z/vec3(7.5,7.5,8.5)).g,dr=mix(.45,sz(z/6.).b,smoothstep(75.,18.,t));
      float g=.10+.30*smoothstep(.05,.9,yy)+.62*sl*(.60+.40*smoothstep(.28,.62,mix(bi,dr,.55)));g*=mix(.62,1.08,smoothstep(.30,.60,mix(bi,dr,.45)));g=mix(g,g*.55,smoothstep(1.9,.95,P.y));if(s2>s1)g=mix(.50+.42*sl,.80+.16*sl,wa)*mix(.86,1.,smoothstep(.3,.6,bi));
      kladz(a*uC[k].y,g,s2>s1?.36+.46*wa:0.);t+=st;}}
  void main(){float el=vUv.y*vUv.y*1.5707963,A=(vUv.x-.5)*6.2831853;vec3 w=vec3(sin(A)*cos(el),max(sin(el),.0006),cos(A)*cos(el));float zi=h1(gl_FragCoord.xy),mu=max(dot(w,uS),0.),sun=smoothstep(-.03,.12,uS.y);
    /* wał nad głową i przed burzą */
    if(uWa.x>.01){float t0=do_(w.y,.32),t1=min(do_(w.y,2.0),46.),t=t0;for(int i=0;i<44;i++){if(t>t1||ac.x>.98)break;vec3 P=w*t;P.y=wys(w,t);float s=wal(P);if(s<0.){t+=clamp(-s*.8,.07+t*.012,1.6);continue;}float st=.10+t*.012;kladz((1.-exp(-s*26.*st))*uWa.x,.05+.30*smoothstep(.60,1.45,P.y)+.13*(sz(vec3(P.xz/3.2,P.y/1.3)).g-.35),.55);t+=st;}}
    /* niski poranny stratus nad morzem */
    if(uSt.x>.01){float t=do_(w.y,.34);if(t<70.){vec2 p=w.xz*t;float n=sz(vec3((p-uWi*.5)/vec2(17.,9.),.2)).r,s=-p.y-uSt.y-(n-.5)*7.,k=smoothstep(0.,3.5,s)*smoothstep(.077,.055,w.y)*smoothstep(.30,.52,n+uSt.x*.32);kladz(k*uSt.x*.94,.46+.34*n+.14*sun*mu,.7);}}
    /* cumulusy */
    if(uCu.x>.01&&ac.x<.98){float H=uCu.y*1.5+.25,t0=do_(w.y,1.12),t1=min(do_(w.y,1.12+H),58.);if(t0<58.){float t=t0;for(int i=0;i<56;i++){if(t>t1||ac.x>.98)break;vec3 P=w*t;P.y=wys(w,t);odl=t;float s=gestCu(P);if(s<0.){t+=clamp(-s*.8,.03+t*.0035,1.2);continue;}
        float st=.06+t*.006,sl=0.,d=.12,l=.05;for(int j=0;j<4;j++){l+=d;sl+=clamp(gestCu(P+uS*l)*3.,0.,1.)*d;d*=1.9;}sl=exp(-sl*3.4);float yy=clamp((P.y-1.15)/(uCu.y*.9),0.,1.),bi=mix(mix(.45,sz(vec3(P.xz-uWi,P.y)/2.2).b,smoothstep(26.,7.,t)),sz(vec3(P.xz-uWi,P.y)/3.9).g,.5);
        float g=.40+.22*yy+.52*sl*(.62+.38*smoothstep(.32,.58,bi));g*=mix(.80,1.05,smoothstep(.02,.35,yy));kladz((1.-exp(-s*16.*st))*smoothstep(58.,40.,t),g,0.);t+=st;}}}
    /* burze: bliższa zasłania dalszą, więc idą po kolei (kolejność ustala przygotuj) */
    for(int k=0;k<${BU};k++){if(k>=uIB||ac.x>.985)break;burza(w,k,zi);}
    /* nimbostratus: ciemny, równy, od spodu postrzępiony; pod nim z daleka widać smugi deszczu */
    if(uNs.x>.01&&ac.x<.99){float t=do_(w.y,.95);vec2 p=w.xz*t;float n=sz(vec3((p-uWi)/11.,.35)).r,m=sz(vec3((p-uWi*1.4)/4.2,.6)).g,s=dot(p,uF)+(n-.5)*6.;
      /* strzępy niżej niż podstawa */float ts=do_(w.y,.55);vec2 q=w.xz*ts;float fr=sz(vec3((q-uWi*2.)/vec2(5.2,3.1),.1)).g*.7+sz(vec3((q-uWi*2.)/1.3,.8)).b*.3,ks=pas(dot(q,uF),uNs.yz+vec2(1.2,-1.),1.5)*smoothstep(.50,.62,fr);kladz(ks*uNs.x*.75,.13+.12*n,.2);
      kladz(pas(s,uNs.yz,1.7)*uNs.x*smoothstep(62.,38.,t),.17+.34*smoothstep(.30,.72,n*.55+m*.45),.35);}
    if(uDe.x>.01){float az=atan(w.x,w.z),sm=0.;for(int i=0;i<10;i++){float t=1.5+pow((float(i)+zi)/10.,1.6)*40.,s=dot(w.xz*t,uF);if(wys(w,t)<1.)sm+=pas(s,uDe.yz,1.2)*(5.+t*.5)*.035*(.35+1.3*smoothstep(.36,.62,sz(vec3(az*1.7+t*.02,t/31.,.7)).r));}
      sm*=uDe.x*(.70+.5*sz(vec3(az*4.,w.y*.8,.4)).r);ac.w=max(ac.w,(1.-exp(-sm*1.7))*smoothstep(.30,.02,w.y));}
    /* altostratus: szara równa zasłona z łagodnymi falami */
    if(uAs.x>.01&&ac.x<.99){float t=do_(w.y,3.6);vec2 p=w.xz*t;float n=sz(vec3((p-uWi)/37.,.8)).r,f=sin(dot(p,uF)*1.1+n*9.)*.5+.5,s=dot(p,uF)+(n-.5)*26.+(sz(vec3((p-uWi)/9.,.15)).r-.5)*7.,k=pas(s,uAs.yz,4.5);kladz(k*uAs.x*(.90+.10*n),.33+.30*n+.06*f+.30*sun*pow(mu,14.),.5);}
    /* cirrostratus: mleczna zasłona */
    if(uCs.x>.01&&ac.x<.99){float t=do_(w.y,7.5);vec2 p=w.xz*t,q=naWietrze(p-uWi);float n=sz(vec3(q.x/90.,q.y/34.,.4)).r,m=sz(vec3(q.x/46.,q.y/7.,.9)).r,s=dot(p,uF)+(n-.5)*50.;kladz(pas(s,uCs.yz,16.)*uCs.x*(.42+.42*n+.22*m),.86+.10*m,.9);}
    if(uCi.x>.01&&ac.x<.99){float t=do_(w.y,9.);vec2 p=w.xz*t,q=naWietrze(p-uWi*1.5);q.y+=(sz(vec3(q/110.,.2)).r-.5)*16.;float k=pas(dot(p,uF)+(sz(vec3(q/70.,.6)).r-.5)*30.,uCi.yz,14.)*uCi.x;
      float c=max(haczyki(q,38.,12.,13.,.30+.34*uCi.x),haczyki(q+vec2(41.,17.),19.,6.,57.,.16+.22*uCi.x)*.8);kladz(k*min(c*1.15,.94)*smoothstep(-.005,.05,w.y),.98,1.);}
    gl_FragColor=ac.x>.001?vec4(ac.x,ac.y/ac.x,ac.z/ac.x,ac.w):vec4(0.,.8,0.,ac.w);}`;
/* ---------- składanie: przejście między dwiema chwilami i kierunek, w którym idzie pędzel ---------- */
const uK={tA:{value:null},tB:{value:null},uM:{value:0},uF:U.uF,uPk:{value:new THREE.Vector2(1/SZ,1/WY)}};
const KOD_SKLAD=`precision highp float;varying vec2 vUv;uniform sampler2D tA,tB;uniform float uM;uniform vec2 uF,uPk;layout(location=1) out vec4 oK;
  vec4 q(vec2 u){vec4 a=textureLod(tA,u,0.),b=textureLod(tB,u,0.);float s=mix(a.x,b.x,uM);return vec4(s,s>.001?mix(a.yz*a.x,b.yz*b.x,uM)/s:mix(a.yz,b.yz,uM),mix(a.w,b.w,uM));}
  float j(vec2 u){vec4 a=q(u);return a.x*(.35+a.y);}
  void main(){vec4 c=q(vUv);float el=max(vUv.y*vUv.y*1.5707963,.004),A=(vUv.x-.5)*6.2831853,dv=3.1415927*vUv.y+.02,D=.022;
    vec2 x=vec2(D/6.2831853/max(cos(el),.08),0.),y=vec2(0.,min(D/dv,.05));float a=j(vUv+x),b=j(vUv-x),d=j(vUv+y),e=j(vUv-y);vec2 g=vec2(a-b,d-e);/* x: w prawo (rosnący azymut), y: w górę */
    float ost=length(g);vec2 t=vec2(-g.y,g.x)/(ost+1e-4);
    /* włókna leżą wzdłuż wiatru: równoległe linie na wysokości zbiegają się na horyzoncie */
    vec3 w=vec3(sin(A)*cos(el),sin(el),cos(A)*cos(el)),W=vec3(uF.x,0.,uF.y);W-=w*dot(w,W);vec2 v=normalize(vec2(dot(W,vec3(cos(A),0.,-sin(A))),dot(W,vec3(-sin(A)*sin(el),cos(el),-cos(A)*sin(el))))+1e-5);
    float f=smoothstep(.3,.8,c.z);vec2 K=mix(vec2(t.x*t.x-t.y*t.y,2.*t.x*t.y)*smoothstep(.04,.30,ost),vec2(v.x*v.x-v.y*v.y,2.*v.x*v.y),f);K=mix(K,vec2(-1.,0.),smoothstep(.15,.5,c.w)*(1.-c.x*.6));
    float sila=clamp(max(length(K)*smoothstep(.08,.5,c.x),c.w),0.,1.);oK=vec4(K*.5+.5,sila,clamp(ost*1.6,0.,1.));gl_FragColor=c;}`;
const MS=192,MW=48,KOD_MALA='precision highp float;varying vec2 vUv;uniform sampler2D tA;void main(){vec2 d=vec2(.25/192.,.25/48.);gl_FragColor=(textureLod(tA,vUv+d,0.)+textureLod(tA,vUv-d,0.)+textureLod(tA,vUv+vec2(d.x,-d.y),0.)+textureLod(tA,vUv+vec2(-d.x,d.y),0.))*.25;}';let mala=null,mL=null,odM=0,czeka=0,bufM=null;
const pusta=new THREE.DataTexture(new Uint8Array([128,128,0,0]),1,1);pusta.needsUpdate=true;
/* to czytają: niebo (silnik.js) i malarstwo.js. uBl_: skąd i jak mocno błyska w środku chmury (ustawia lluvia-obraz.js); uHa: halo, jasny pierścień 22 stopnie od słońca w mlecznej zasłonie */
export const CH={tCh:nieboU.tCh,tCk:{value:pusta},uBl_:{value:new THREE.Vector4(0,1,0,0)},uHa:{value:0}};
export const nubes={wlacz:1,/* 0–1: jak bardzo zwykłe chmury dnia znikają, bo niebo ma być czyste */sucho:0,/* poza grą (menu) niebo jest zwyczajne, bez deszczu */menu:0,stan:{},okres:2.4,pelne:0,buduj,CH,U,odswiez(){Tost=null},
  /* mała kopia mapy dla gry: czytaj – czy ją pobierać; przy(w) → [krycie, jasność, włóknistość, deszcz] w kierunku w; zas – ile chmury jest przed słońcem */czytaj:false,male:null,zas:0,
  przy(w){const m=nubes.male;if(!m)return null;const x=min(MS-1,floor((Math.atan2(w.x,w.z)/6.2831853+.5)*MS)),y=min(MW-1,floor(Math.sqrt(max(0,Math.asin(kl(w.y,0,1)))/1.5707963)*MW)),i=(y*MS+x)*4;return[m[i]/255,m[i+1]/255,m[i+2]/255,m[i+3]/255]},get mat(){return mM}};
let bylM=0;let A=null,B=null,C=null,skl=null,mM=null,mS=null,sc=null,km=null,tr=null,kaf=-1,Ta=0,Tb=0,Tc=0,doK=0,odS=9,Tost=null,tempo=1/80;
const rys=(m,c,w=0)=>{tr.material=m;rend.setRenderTarget(c,w);rend.render(sc,km)};
function buduj(){if(A)return;const e=rend.getRenderTarget(),ac=rend.autoClear;rend.autoClear=false;
  sc=new THREE.Scene();km=new THREE.OrthographicCamera(-1,1,1,-1,0,1);tr=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)).setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2)));tr.frustumCulled=false;sc.add(tr);
  szum=new THREE.WebGL3DRenderTarget(N,N,N,{depthBuffer:false,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping});szum.texture.wrapR=THREE.RepeatWrapping;
  const mZ=mk(KOD_SZUM,{uW:{value:0}});for(let i=0;i<N;i++){mZ.uniforms.uW.value=(i+.5)/N;rys(mZ,szum,i)}mZ.dispose();U.tN.value=szum.texture;
  A=cel(SZ,WY);B=cel(SZ,WY);C=cel(SZ,WY);skl=cel(SZ,WY,{count:2});mM=mk(KOD,U);mS=mk(KOD_SKLAD,uK);mala=cel(MS,MW);mL=mk(KOD_MALA,{tA:{value:skl.textures[0]}});bufM=new Uint8Array(MS*MW*4);CH.tCh.value=skl.textures[0];CH.tCk.value=skl.textures[1];rend.setRenderTarget(e);rend.autoClear=ac}
zawczasu('nubes',buduj);
/* chmury na godzinę T (liczoną od początku gry) */
function przygotuj(T){const dz=floor(T/24),o=nieboO(nubes.menu?1:dz,T-dz*24,nubes.stan);if(!o.rozb){const s=1-nubes.sucho;o.cu*=s;o.ci*=s;o.st*=s}U.uF.value.set(sin(o.az),cos(o.az));const s=ciala.slo.value,m=ciala.ksi.value;/* świeci to, co akurat widać: słońce albo księżyc */U.uS.value.copy(s.y>-.05?s:m);if(U.uS.value.y<.02)U.uS.value.y=.02;U.uS.value.normalize();
  /* wiatr na górze: 14 km na godzinę gry, w tę samą stronę co front */const d=(T*14)%4032;U.uWi.value.set(-sin(o.az)*d,-cos(o.az)*d);
  const w=(u,a,b,c)=>u.value.set(a,kl(b,-900,900),kl(c,-900,900));w(U.uCi,o.ci,o.ciOd,o.ciDo);w(U.uCs,o.cs,o.csOd,o.csDo);w(U.uAs,o.as,o.asOd,o.asDo);w(U.uNs,o.ns,o.nsOd,o.nsDo);w(U.uDe,o.des,o.desOd,o.desDo);U.uCu.value.set(o.cu,max(.2,o.wys),0);U.uSt.value.set(o.st,o.stOd);U.uWa.value.set(o.wal,o.walS);
  const l=o.burze.sort((a,b)=>hypot(a.x,a.z)-hypot(b.x,b.z)).slice(0,BU);U.uIB.value=l.length;{const g=o.burze.filter(q=>q.top>3.4).sort((a,b)=>b.r-a.r)[0];if(g){const d=hypot(g.x,g.z)||1;U.uPo.value.set(g.x/d,g.z/d,cos(min(1.5,Math.atan((g.r*1.5+(o.burza?13:3))/d))),kl((g.top-3)/3,0,1))}else U.uPo.value.w=0}l.forEach((q,i)=>{U.uA.value[i].set(q.x,q.z,q.top,q.r);U.uB.value[i].set(q.kow,0,q.des,q.n);U.uC.value[i].set(q.wzd||1,q.w,0,0)});return o}
/* jeden kafel mapy */
function kafel(c,i){const x=i%KX,y=floor(i/KX),w=SZ/KX,h=WY/KY;c.scissorTest=true;c.scissor.set(x*w,y*h,w,h);rys(mM,c);c.scissorTest=false}
function cala(c,T){przygotuj(T);for(let i=0;i<ILE;i++)kafel(c,i);rend.getContext().flush()}
/* T: godziny od początku gry, dt: sekundy. Wołane raz na klatkę, gdy widać niebo */
nubes.licz=(dt,T)=>{if(!nubes.wlacz)return;if(!A)buduj();const e=rend.getRenderTarget(),ac=rend.autoClear;rend.autoClear=false;
  if(Tost!==null&&dt>0&&T>Tost&&T-Tost<.2)tempo=mix(tempo,kl((T-Tost)/dt,1/400,1/8),.05);if(bylM!==nubes.menu){bylM=nubes.menu;Tost=null}const skok=Tost===null||T<Tost-.001||T-Tost>.25;Tost=T;
  if(skok){Ta=T;cala(A,T);Tb=T+nubes.okres*tempo;cala(B,Tb);kaf=-1;odS=9;nubes.pelne++}
  /* pogoda i światło ustawiają się raz, przed pierwszym kaflem, żeby cała mapa była z jednej chwili */
  if(kaf<0){Tc=max(Tb,T)+nubes.okres*tempo;const o=przygotuj(Tc);nubes.okres=o.wal>.01||o.burza&&o.x>-1.2&&o.y<.6?1.5:2.4;kaf=0;doK=0}
  if(kaf<ILE){doK+=ILE*dt/(nubes.okres*.92);let n=min(3,floor(doK));while(n-->0&&kaf<ILE){kafel(C,kaf++);doK--}}
  if(kaf>=ILE&&T>=Tb){const a=A;A=B;B=C;C=a;Ta=Tb;Tb=Tc;kaf=-1;odS=9}
  {const o=nubes.stan,d=ciala.slo.value.y;CH.uHa.value=mix(CH.uHa.value,(o.cs||0)*(1-(o.as||0)*(o.asOd<-6?1:0))*kl((d-.12)*6,0,1),min(1,dt*.5))}
  if((odS+=dt)>.11){odS=0;uK.tA.value=A.texture;uK.tB.value=B.texture;uK.uM.value=kl((T-Ta)/max(1e-6,Tb-Ta),0,1);rys(mS,skl)}
  /* kopia wraca z karty bez czekania, co półtorej sekundy */
  if(nubes.czytaj&&(odM-=dt)<0&&!czeka){odM=1.5;czeka=1;rys(mL,mala);rend.readRenderTargetPixelsAsync(mala,0,0,MS,MW,bufM).then(()=>{(nubes.male??=new Uint8Array(bufM.length)).set(bufM);czeka=0},()=>{czeka=0;odM=20});/* three zostawia swój bufor podpięty aż do odpowiedzi karty, a wtedy zwykły odczyt (zdjęcie z polaroida) nie działa */const g=rend.getContext();g.bindBuffer(g.PIXEL_PACK_BUFFER,null)}
  {const s=ciala.slo.value,q=s.y>.01&&nubes.przy(s);nubes.zas=mix(nubes.zas,q?kl((q[0]-.45)*2.2,0,1)*(1-.5*q[2]*(q[1]>.7?1:0)):0,min(1,dt*.4))}
  rend.setRenderTarget(e);rend.autoClear=ac};
/* ---------- malowanie: jedno pociągnięcie pędzla na chmurze ---------- */
export const KOD_CHMUR=`uniform sampler2D tCh,tCk;uniform vec4 uBl_;uniform float uHa;${KOD_UV}
  /* cztery odcienie od brzucha po słoneczny brzeg; osobno dzień, niskie słońce (po jego stronie i naprzeciwko) i noc */
  vec3 rampa(float g,vec3 a,vec3 b,vec3 c,vec3 d){return g<.30?mix(a,b,smoothstep(.02,.30,g)):g<.62?mix(b,c,smoothstep(.30,.62,g)):mix(c,d,smoothstep(.62,.90,g));}
  /* zas: ile nieba zasłania chmura w tym miejscu */
  vec3 naChmurze(vec3 ni,vec3 w,vec4 r,out float zas){vec4 q=textureLod(tCh,uvCh(w),0.);float y=max(w.y,0.);zas=q.x;if(q.x+q.w<.012)return ni;
    float st=.5+.5*dot(normalize(w.xz+1e-5),normalize(uSlo.xz+1e-5)),nis=smoothstep(.36,.05,uSlo.y)*smoothstep(-.22,-.06,uSlo.y),g=q.y+(r.z-.5)*mix(.105,.03,smoothstep(.1,.5,q.z))+(step(.86,r.x)-step(.86,r.w))*mix(.05,.0,smoothstep(.1,.5,q.z));
    vec3 k=rampa(g,vec3(.215,.255,.345),vec3(.475,.530,.640),vec3(.765,.815,.905),vec3(.990,.988,.965));
    if(nis>.01){/* niskie słońce świeci chmurom od spodu */float od=smoothstep(.45,1.,st),gz=clamp(g+nis*.16*od*smoothstep(.55,.10,y),0.,1.);vec3 z=mix(rampa(gz,vec3(.200,.205,.350),vec3(.400,.385,.570),vec3(.790,.590,.680),vec3(.985,.815,.745)),rampa(gz,vec3(.250,.200,.320),vec3(.560,.370,.480),vec3(.945,.560,.440),vec3(1.,.850,.560)),od);k=mix(k,z,nis);}
    if(uNoc>.01)k=mix(k,rampa(g,vec3(.020,.028,.066),vec3(.052,.076,.150),vec3(.125,.170,.300),vec3(.300,.375,.550)),uNoc);
    k*=mix(.965+.07*r.x,.985+.03*r.x,smoothstep(.1,.5,q.z));/* daleko nad horyzontem chmura bierze barwę powietrza */k=mix(k,ni,smoothstep(.13,.0,y)*.34);
    /* równe warstwy (stratus, nimbostratus) są szare, nie błękitne */k=mix(k,vec3(dot(k,vec3(.3,.59,.11)))*vec3(.985,1.,1.035)*.90,smoothstep(.12,.35,q.z)*smoothstep(.88,.62,q.y)*(1.-nis*.45)*.66);
    /* błysk w środku chmury: rozświetla ją od wewnątrz, najmocniej tam, gdzie jest gruba */
    if(uBl_.w>.01){float b=smoothstep(.55,1.,dot(w,uBl_.xyz))*uBl_.w*q.x*(1.-.45*g);k=mix(k,vec3(.86,.88,1.),clamp(b*(.75+.5*r.y),0.,.95));}
    /* kłąb ma brzeg: pociągnięcie jest chmurą albo niebem; włókna i zasłony prześwitują */
    float a=mix(smoothstep(.22,.62,q.x+(r.x-.5)*.30),mix(q.x*(.90+.20*r.y),1.,smoothstep(.55,.90,q.x)),smoothstep(.15,.6,q.z));vec3 o=mix(ni,k,clamp(a,0.,1.));
    if(uHa>.01){float c=dot(w,uSlo);/* czerwonawy brzeg od środka, biały na zewnątrz */o+=vec3(.20,.175,.15)*uHa*smoothstep(.9455,.932,c)*smoothstep(.888,.922,c)*smoothstep(.10,.45,q.x)*smoothstep(.6,.85,q.y)*(.75+.5*r.y);}
    /* smugi deszczu pod chmurą */
    if(q.w>.012){vec3 d=mix(mix(vec3(.36,.415,.515),vec3(.58,.63,.70),r.z*mix(.55,.12,smoothstep(.12,.45,y))+.2*q.y),vec3(.060,.080,.140),uNoc);d=mix(d,mix(d,vec3(.80,.58,.52),.45),nis*st*.7);o=mix(o,d*(.95+.1*r.x),clamp(q.w*mix(.70+.6*r.y,.62+.14*r.y,smoothstep(.12,.45,y)),0.,.93)*(1.-.55*a*smoothstep(.02,.10,y)));}
    return o;}
  /* ile tarczy słońca albo księżyca widać przez chmurę: przez cienką zasłonę jeszcze sporo, przez kłęby nic */
  float zaslona(vec3 w,vec3 s){if(dot(w,s)<.98)return 0.;return smoothstep(.92,.35,textureLod(tCh,uvCh(w),0.).x);}
`;
