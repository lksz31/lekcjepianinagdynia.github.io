/* Malowany obraz: gotową klatkę zamalowują trzy warstwy pociągnięć pędzla, od szerokich do drobnych.
   Pociągnięcia układają się wzdłuż kształtów, a przy obracaniu głowy jadą razem ze światem, nie z ekranem. */
import {THREE,rend,scena,kam,dotyk,ciala,niebo,nieboU,koniec} from './silnik.js';import {pedzelSwiata} from './pedzel.js';import {FARO,KOD_FARO,KOD_PROMIEN} from './swiatlo-latarni.js';import {mgla,MG,KOD_MGLY} from './mgla.js';import {ZAR,KOD_ZAR} from './calor.js';
const spokojnie=matchMedia('(prefers-reduced-motion:reduce)').matches;
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const cel=o=>new THREE.WebGLRenderTarget(4,4,{depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,...o});
const obraz=cel({}),kier=cel({type:THREE.HalfFloatType}),farba=cel({generateMipmaps:false,minFilter:THREE.LinearFilter});
const mk=(f,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false});
const U={uZa:{value:new THREE.Vector4()},uZb:{value:new THREE.Vector4()},...MG,uCm:nieboU.uCm,uTc:nieboU.uTc,uFl:FARO.uFl,uFo:FARO.uFo,uFd:FARO.uFd,uFz:FARO.uFz,uFod:{value:null},uFsw:{value:null},uFoko:{value:kam.position},uFg:{value:null},tO:{value:obraz.texture},tK:{value:kier.texture},tF:{value:farba.texture},uR:{value:new THREE.Vector2()},uPrz:{value:new THREE.Vector2()},uSk:{value:1},uNoc:{value:0},uDrobne:{value:1},uNieb:{value:1},uPole:{value:1},uOstrz:{value:1},uT:{value:0},uPlo:{value:.028},uKx:{value:new THREE.Vector3()},uKy:{value:new THREE.Vector3()},uKz:{value:new THREE.Vector3()},uSlo:ciala.slo,uKsi:ciala.ksi,uWid:ciala.wid,uFar:FARO.uFar,uTw:{value:Array.from({length:6},()=>new THREE.Vector4())}};
/* kierunek kształtów (tensor struktury); wygładzają go mipmapy */
const mKier=mk(`varying vec2 vUv;uniform sampler2D tO;uniform vec2 uR;uniform float uSk;
  vec3 s(float x,float y){return textureLod(tO,vUv+vec2(x,y)*uSk*1.6/uR,1.+log2(max(uSk,1.))).rgb;}
  void main(){vec3 a=s(-1.,-1.),b=s(0.,-1.),c=s(1.,-1.),d=s(-1.,0.),e=s(1.,0.),f=s(-1.,1.),g=s(0.,1.),h=s(1.,1.);
    vec3 X=(c+2.*e+h-a-2.*d-f)*.25,Y=(f+2.*g+h-a-2.*b-c)*.25;gl_FragColor=vec4(dot(X,X),dot(X,Y),dot(Y,Y),1.);}`,U);
const mFarba=mk(`varying vec2 vUv;uniform sampler2D tO,tK;uniform vec2 uR,uPrz;uniform float uSk,uDrobne;uniform vec4 uTw[6];uniform sampler2D tC;vec3 tuK;float gran;
  vec4 h4(vec2 p){vec4 q=fract(vec4(p.xyxy)*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
  float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float sz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
  /* twarze: tam pędzel jest drobniejszy, a rysy zostają */
  float twarz(vec2 q){float t=0.;for(int i=0;i<6;i++){if(uTw[i].z>0.)t=max(t,uTw[i].w*(1.-smoothstep(.72,1.05,distance(q,uTw[i].xy)/uTw[i].z)));}return t;}
  uniform float uNoc,uNieb,uPole,uT;uniform vec3 uKx,uKy,uKz;
  /* niebo jak u van Gogha: wiry przypięte do kierunku patrzenia, więc zostają na swoim miejscu.
     .xy = kierunek pędzla, .z = siła wiru, .w = kręgi */
  /* słońce i księżyc: odległość kątowa od środka tarczy (gS, gM); pędzel obiega je dookoła */
  uniform float uCm,uTc;uniform vec3 uSlo,uKsi,uWid;uniform vec4 uFar;float gS=9.,gM=9.;vec2 naTarczy(vec3 w,vec3 s){vec3 a=normalize(vec3(-s.z,0.,s.x)),b=cross(a,s);return dot(w,s)>0.?vec2(dot(w,a),dot(w,b)):vec2(9.);}
  vec3 gW=vec3(0.,1.,0.);
  vec4 wiryK(vec3 w){gW=w;float N=13.,C=6.2831853/N,el=asin(clamp(w.y,-1.,1.));vec2 p=vec2(-atan(w.x,w.z),el),g=floor(p/C);
    vec2 k=vec2(1.,(sz(w.xz*3.1+vec2(el*4.,9.))-.5)*2.4);float m=0.,ph=0.;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 id=g+vec2(float(i),float(j));vec4 r=h4(vec2(mod(id.x+N*8.,N),id.y+40.)+517.);if(fract(r.x*7.31)<=mix(.66,.74,uNoc))continue;vec2 d=p-(id+.5+(r.xy-.5)*.6)*C;d.x*=max(.3,cos(el));float R=C*(.19+r.z*r.z*.34),l=length(d);if(l>R*3.2)continue;float v=exp(-l*l/(R*R));/* zostaje co trzeci, czwarty wir, i to bez tarczy w środku */
      k+=vec2(-d.y,d.x)/(l+.001)*(r.w<.5?-1.:1.)*v*4.5+d/(l+.001)*v*.7;if(v>m){m=v;ph=sin(l/(R*.125)+atan(d.y,d.x)*(r.w<.5?1.:-1.)-uT*.02);}}
    vec2 ds=naTarczy(w,uSlo),dm=naTarczy(w,uKsi);gS=length(ds);gM=length(dm);float vs=exp(-gS*gS/.030)*uWid.x,vm=exp(-gM*gM/.060)*uWid.y,vv=max(vs,vm);m*=1.-smoothstep(.10,.55,vv);vec2 q=vs>vm?ds:dm;k=mix(normalize(k),vec2(q.y,-q.x)/(length(q)+.001)*(1.+.0*ph),smoothstep(.06,.4,vv));
    /* przy latarni nie ma gwiezdnych wirów, a pociągnięcia obiegają lampę */
    if(uFar.w>.002){vec2 dl=naTarczy(w,uFar.xyz);float gl=length(dl)/uFar.w;m*=smoothstep(.9,1.9,gl);k=mix(k,vec2(dl.y,-dl.x)/(length(dl)+.001),smoothstep(1.5,.7,gl)*.9);}
    return vec4(normalize(k),m,ph);}
  vec4 wiry(vec2 uv){vec2 e=uv*2.-1.;return wiryK(normalize(uKz+uKx*e.x+uKy*e.y));}
  /* droga mleczna: jaśniejszy, poszarpany pas w poprzek nieba */
  float mleczna(vec3 w){float d=dot(w,vec3(.6218,.4212,-.6603)),f=sz(vec2(dot(w,vec3(.7296,0.,.6839))*5.+3.,d*9.)),g=sz(vec2(dot(w,vec3(.7296,0.,.6839))*13.,d*26.+5.));return exp(-pow(d+(f-.5)*.10,2.)/.020)*(.35+.95*f)*(.55+.9*g);}
  /* nocne niebo: głęboki granat w górze, ku horyzontowi jaśniejszy błękit; bliskie sobie odcienie, żadnych wielkich plam */
  vec3 noca(float l,vec4 wr,vec4 r){float y=max(gW.y,0.),ch=sz(gW.xz/(.30+y)*1.7+4.),pa=wr.w*.5+.5;vec3 n=mix(vec3(.135,.265,.490),vec3(.030,.070,.225),smoothstep(-.04,.58,y+(ch-.5)*.22));
    n=mix(n,mix(vec3(.050,.105,.300),vec3(.175,.300,.540),smoothstep(.25,.75,pa)),wr.z*.55);n+=vec3(.105,.120,.165)*mleczna(gW)*smoothstep(.02,.25,y);n=mix(n,vec3(.165,.245,.400),smoothstep(.13,.36,l)*.40);
    n*=.84+.32*r.z;return mix(n,n*1.22+vec3(.012,.024,.045),step(.80,r.y)*.75);}
  /* niebo w dzień: głębszy błękit w górze, mleczny nad horyzontem, obłoki z jasnym brzegiem i liliowym cieniem. Gdy słońce jest nisko:
     złoto i morela po jego stronie, róż wyżej, a naprzeciwko chłodny fiolet */
  vec3 dzienna(vec3 b,float l,vec4 wr,vec4 r){float y=max(gW.y,0.),ni=smoothstep(.34,.03,uSlo.y),fal=(sz(gW.xz/(.22+y)*vec2(2.2,3.4)+7.)-.5)*.20,h=clamp(y+fal*(.4+y),0.,1.),st=.5+.5*dot(normalize(gW.xz+1e-5),normalize(uSlo.xz+1e-5));
    vec3 d=mix(mix(vec3(.80,.90,.95),vec3(.42,.67,.92),smoothstep(0.,.26,h)),vec3(.13,.36,.78),smoothstep(.18,.85,h));
    vec3 z=mix(mix(vec3(.98,.70,.34),vec3(.96,.55,.46),smoothstep(.02,.16,h)),mix(vec3(.72,.50,.66),vec3(.24,.32,.62),smoothstep(.30,.75,h)),smoothstep(.12,.38,h)),p=mix(mix(vec3(.88,.66,.66),vec3(.60,.56,.76),smoothstep(.02,.22,h)),vec3(.22,.32,.62),smoothstep(.18,.70,h));z=mix(p,z,smoothstep(.15,.85,st));d=mix(d,z,ni);
    /* obłoki: tam, gdzie prawdziwe niebo jest jaśniejsze i mniej niebieskie */float ob=smoothstep(.56,.84,l+(r.z-.5)*.10)*smoothstep(.34,.10,b.b-b.r)*smoothstep(.02,.14,y),ce=smoothstep(.30,.75,sz(gW.xz/(.22+y)*3.1+2.)+(r.x-.5)*.3);
    vec3 o=mix(mix(vec3(.985,.985,.965),vec3(.80,.85,.93),ce*.75),mix(vec3(1.,.84,.62),vec3(.78,.56,.66),ce),ni);d=mix(d,o,ob*.88);
    d=mix(d,d*mix(.90,1.08,smoothstep(.3,.7,wr.w*.5+.5)),wr.z*.8);return d*(.955+.09*r.x);}
  /* pod deszczowymi chmurami: szarości z liliowym i zielonkawym odcieniem, jaśniejsze przerwy; chmury nachodzą płatami, a nie wszędzie naraz */
  vec3 pochmurna(vec3 ni,vec3 b,float l,vec4 wr,vec4 r){float y=max(gW.y,0.),k=smoothstep(.0,.30,uCm*1.30-sz(gW.xz/(.28+y)*1.25+3.)*.95-(r.y-.5)*.10);if(k<.01)return ni;
    float j=smoothstep(mix(.34,.06,uNoc),mix(.88,.30,uNoc),l+(r.z-.5)*mix(.075,.03,uNoc)+(wr.w*.03+.02)*wr.z);vec3 g=mix(mix(vec3(.315,.355,.430),vec3(.690,.715,.735),j),mix(vec3(.042,.056,.105),vec3(.105,.130,.190),j),uNoc);
    g=mix(g,r.x<.5?g*vec3(.96,.99,1.05):g*vec3(1.03,1.,.96),step(.6,r.w)*.8);g=mix(g,b*.98,.42);/* nad samym horyzontem niebo ma tę samą barwę co deszczowa mgła na dalekich wzgórzach */g=mix(g,b,smoothstep(.17,.01,y)*.9);return mix(ni,g*(.98+.04*r.x),k);}
  vec3 kolorNieba(vec3 b,vec4 wr,vec4 r){float l=dot(b,vec3(.3,.59,.11)),cie=clamp((b.r-b.b)*3.+.15,0.,1.)*(1.-uNoc),pa=wr.w*.5+.5;
    vec3 ni=mix(mix(vec3(.12,.36,.78),vec3(.80,.88,.93),smoothstep(.45,.82,l)),mix(vec3(.06,.13,.38),vec3(.24,.42,.72),smoothstep(.05,.30,l)),uNoc);
    vec3 ja=mix(vec3(.74,.87,.95),vec3(.55,.74,.86),uNoc),ci=mix(vec3(.12,.34,.74),vec3(.04,.09,.30),uNoc);
    vec3 nD=ni;ni=mix(ni,b*1.06,cie*.75);ja=mix(ja,vec3(1.,.86,.62),cie);ci=mix(ci,vec3(.78,.52,.56),cie*.8);
    ni=mix(ni,mix(ci,ja,smoothstep(.30,.62,pa+(r.z-.5)*.4)),wr.z*mix(.26,.66,uNoc));
    ni=mix(ni,mix(vec3(.94,.97,.99),vec3(.98,.79,.27),uNoc),0.);
    ni=mix(ni,r.w<.5?ci:ja,step(.80,r.y)*mix(.12,.0,uNoc)*(1.-wr.z*.8));if(uNoc<.99)ni=mix(dzienna(b,l,wr,r),ni,.22);if(uNoc>.01)ni=mix(ni,noca(l,wr,r),uNoc);if(uCm>.01)ni=pochmurna(ni,b,l,wr,r);
    /* tęczę maluje się tym, co ma w sobie obraz nieba, tylko mocniej */if(uTc>.02&&gW.y>-.02){float ka=degrees(acos(clamp(dot(normalize(gW),-uSlo),-1.,1.)))+(r.x-.5)*.5;for(int i=0;i<2;i++){float t=i==0?(ka-39.4)/4.6:(55.6-ka)/5.6,w1=smoothstep(-.06,.10,t)*smoothstep(1.06,.92,t)*(i==0?.70:.17*smoothstep(.56,.46,uSlo.y))*uTc;if(w1<.01)continue;vec3 q=clamp(1.55-abs(vec3(t)*4.-vec3(3.45,2.05,.62)),0.,1.);q+=vec3(.42,0.,.12)*smoothstep(.24,0.,t);ni=mix(ni,ni*.42+q*vec3(.62,.56,.60),w1);}if(ka<39.4)ni*=1.+.05*uTc;}
    // blask wokół tarczy: jaśniejsze i ciemniejsze kręgi
    float ni0=smoothstep(.32,.02,uSlo.y),ks=.5+.5*sin(gS*74.+r.x*2.2),hs=exp(-gS*gS/.017)*uWid.x,km=.5+.5*sin(gM*56.+r.x*2.2),hm=exp(-gM*gM/.024)*uWid.y;
    ni=mix(ni,mix(mix(vec3(1.,.82,.36),vec3(1.,.95,.70),ks),mix(vec3(1.,.50,.20),vec3(1.,.76,.40),ks),ni0),clamp(hs*1.15,0.,.94));ni=mix(ni,mix(vec3(.38,.56,.70),vec3(.93,.88,.58),km),clamp(hm*.90,0.,.74));
    /* światło latarni na nocnym niebie: ciepłe pociągnięcia tam, gdzie w obrazie jest ciepło */
    float fa=smoothstep(.05,.34,b.r-b.b)*uNoc*step(.002,uFar.w);ni=mix(ni,(r.z<.30?vec3(1.,.95,.66):r.z<.72?vec3(1.,.83,.36):vec3(.98,.70,.20))*(.80+.20*smoothstep(.4,.95,l)),fa*(.72+.28*step(r.y,.8)));
    return ni*(1.+(r.z-.5)*.10);}
  /* tarcze słońca i księżyca są nałożone grubym pędzlem: trzy warstwy osobnych pociągnięć, kładzionych łukiem wokół środka.
     Kolor zależy od tego, gdzie leży pociągnięcie, a nie piksel, więc brzeg i rożek są poszarpane jak na płótnie.
     f: faza (tylko księżyc), ks: 1 księżyc, 0 słońce, ni0: jak nisko nad horyzontem */
  void tarcza(inout vec4 c,vec2 d,float R,float ks,float f,float ni0,float si){float l=length(d);if(l>R*1.5||si<.01)return;vec4 o=vec4(0.);float kr=0.;
    for(int n=0;n<3;n++){float w=float(n),C=R*(n==0?.66:n==1?.50:.42)*mix(1.,.82,ks);vec2 pz=vec2(.37,.61)*w+vec2(.5),g=floor(d/C+pz);
      for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 id=g+vec2(float(i),float(j));vec4 h=h4(id*1.7+w*37.+91.+ks*13.);if(n==2&&h.w<.38)continue;vec2 s=(id-pz+.5+(h.xy-.5)*.8)*C;float r=length(s);
        float gr=R*(n==0?.92:.98);if(r>gr)continue;vec2 u=normalize(vec2(-s.y,s.x)+vec2(.0001,0.));float z0=(h.z-.5)*(r<R*.3?2.6:.55);u=vec2(u.x*cos(z0)-u.y*sin(z0),u.x*sin(z0)+u.y*cos(z0));vec2 v=vec2(-u.y,u.x),q=d-s;
        float a=dot(q,u)/(C*(1.05+h.w*.45)),b=dot(q,v)/(C*(.36+h.y*.16));b+=a*a*C*(1.05+h.w*.45)*.5/max(r,R*.35)*-1.*sign(dot(s,v))*-.9;
        float wl=sz(vec2(b*5.+h.x*40.,a*1.1+h.y*17.)),e=a*a+b*b*.9+abs(a)*(wl-.5)*.75,m=smoothstep(1.,.80,e);if(m<.01)continue;
        vec3 k;if(ks>.5){float x=f<.5?s.x:-s.x,t=cos(6.2832*(f<.5?f:1.-f))*sqrt(max(0.,R*R-s.y*s.y)),q0=(x-t)/R;
          // rożek: żółć, ochra i pomarańcz; reszta tarczy: blada poświata z zielenią i błękitem; na styku ciemniejszy kontur
          k=q0>0.?(h.w<.24?vec3(1.,.95,.62):h.w<.62?vec3(1.,.82,.26):h.w<.88?vec3(1.,.70,.14):vec3(.97,.58,.12)):(h.w<.42?vec3(.84,.88,.64):h.w<.72?vec3(.93,.92,.68):h.w<.9?vec3(.66,.79,.70):vec3(.50,.68,.74));if(n==1&&abs(q0-.05)<.07&&abs(t)<R*.9)k=vec3(.92,.50,.13);}
        else k=mix(r<R*.45?(h.w<.6?vec3(1.,.98,.82):vec3(1.,.92,.55)):h.w<.5?vec3(1.,.86,.36):h.w<.8?vec3(1.,.93,.60):vec3(.99,.72,.20),r<R*.45?(h.w<.6?vec3(1.,.90,.58):vec3(1.,.80,.40)):h.w<.5?vec3(.99,.60,.24):h.w<.8?vec3(1.,.74,.36):vec3(.94,.42,.18),ni0);
        k*=.90+wl*.20;float gb=(.30+.60*wl)*(1.-b*b*.55)*(.8+.2*h.x);o=vec4(mix(o.rgb,k,m),mix(o.a,gb,m));kr=mix(kr,1.,m);}}
    o.a=mix(c.a,o.a,smoothstep(R*1.02,R*.72,l));o.rgb/=max(kr,.001);c=mix(c,vec4(o.rgb,o.a),smoothstep(.1,.9,kr)*si);}
  /* gwiazdy: dużo drobnych kropek farby, trochę większych i tylko kilka z krótkimi pociągnięciami dookoła. Każda ma stałe miejsce na niebie
     i nigdy nie jest mniejsza niż piksel, więc przy obracaniu nic nie miga. C: kratka, ile: jaka część kratek ma gwiazdę, dr: same drobne */
  void gwiazdy(inout vec4 c,vec3 w,float si,float C,float zi,float ile,float dr){float el=asin(clamp(w.y,-1.,1.)),az=atan(w.x,w.z),b0=floor(el/C),px=2.*length(uKy)/uR.y;
    for(int j=-1;j<=1;j++){float b=b0+float(j),ce=(b+.5)*C;if(ce<.0||ce>1.5)continue;float n=max(3.,floor(6.2831853*cos(ce)/C+.5)),cw=6.2831853/n,a0=floor(az/cw);
      for(int i=-1;i<=1;i++){float ia=mod(a0+float(i)+n*2.,n);vec4 h=h4(vec2(ia,b)+zi),g=h4(vec2(b,ia)*1.31+zi*2.+5.);float A=(a0+float(i)+.5+(h.x-.5)*.62)*cw,E=ce+(h.y-.5)*.62*C,sA=sin(A),cA=cos(A),sE=sin(E),cE=cos(E);vec3 S=vec3(sA*cE,sE,cA*cE);
        if(g.x>ile+(dr>.5?mleczna(S)*.8:0.))continue;vec3 D=w-S;vec2 d=vec2(dot(D,vec3(-cA,0.,sA)),dot(D,vec3(-sA*sE,cE,-cA*sE)));float l=length(d);if(l>C*.6)continue;
        float du=dr>.5?0.:step(.945,h.w),sr=dr>.5?0.:step(.74,h.w),rc=dr>.5?.0011+.0009*h.z:.0021+.0013*h.z+sr*.0019+du*.0036,wid=smoothstep(.03,.22,S.y)*smoothstep(.10,.22,distance(S,uKsi)+1.-uWid.y)*si,sl=min(1.,rc/(px*1.15));rc=max(rc,px*1.15);
        vec2 u=d/(l+1e-6);vec3 k=g.y<.55?vec3(1.,.94,.70):g.y<.82?vec3(.88,.94,1.):vec3(1.,.82,.48);
        if(sr>.5){float RH=du>.5?.026+.012*h.z:.0105+.004*h.z,nr=du>.5?3.:2.,t=(l-rc)/(RH-rc);if(t>0.&&t<1.){float q=floor(t*nr),f=fract(t*nr),ns=5.+q*4.,a=(atan(d.y,d.x)/6.2831853+.5+h.x+q*.13)*ns,s=mod(floor(a),ns);vec4 v=h4(vec2(s+q*17.,zi+ia*3.+b*7.));float nn=sz(vec2(a*2.6,f*3.+v.x*9.));
            float m=smoothstep(.50,.30,abs(fract(a)-.5+(v.y-.5)*.14)+(nn-.5)*.16)*smoothstep(.50,.22,abs(f-.5+(v.z-.5)*.2)+(nn-.5)*.2)*step(.16,v.w)*(1.-t*.72)*(du>.5?.62:.50)*wid;c=vec4(mix(c.rgb,mix(k*vec3(.92,.90,.74),vec3(.42,.60,.86),clamp(t*.9+(v.x-.5)*.5,0.,1.)),m),mix(c.a,.5,m));}}
        float m=smoothstep(1.22,.78,l/rc+(sz(u*1.5+h.xy*40.)-.5)*.42)*sl*wid*(dr>.5?.75:.96);c=vec4(mix(c.rgb,k,m),mix(c.a,.62,m));}}}
  void tarcze(inout vec4 c,vec2 uv,float nieba){if(nieba<.02)return;vec2 e=uv*2.-1.;vec3 w=normalize(uKz+uKx*e.x+uKy*e.y);if(uNoc>.03&&w.y>-.02&&uCm<.6){float gw_=nieba*uNoc*smoothstep(.6,.2,uCm);gwiazdy(c,w,gw_,.034,311.,.22,1.);gwiazdy(c,w,gw_,.105,57.,.62,0.);}float ni0=smoothstep(.32,.02,uSlo.y);
    tarcza(c,naTarczy(w,uSlo),.056+ni0*.010,0.,0.,ni0,nieba*uWid.x);tarcza(c,naTarczy(w,uKsi),.070,1.,uWid.z,0.,nieba*uWid.y);}
  /* rozmiar kratki, długość i szerokość pędzla, od jakiej ilości szczegółu warstwa się pojawia */
  /* jak dokładnie namalowane: 1 w dużym środku, potem stopniowo coraz luźniej, bez rozmywania */
  float ostre(vec2 uv){vec2 e=abs(uv-.5)*vec2(1.88,1.92);float r=pow(e.x*e.x*e.x+e.y*e.y*e.y,.3333);vec2 q=(uv*uR+uPrz)/uSk;r+=(sz(q/190.)-.5)*.17+(sz(q/60.+7.)-.5)*.06;return 1.-.70*smoothstep(.34,1.24,r*uPole);}
  void warstwa(inout vec4 c,float tw,float s,float dl,float sz0,float od,float doo,float zi,float q0,float q1){
    vec2 fr=vUv*uR,p=fr+uPrz,g=floor(p/s);float lod=log2(max(1.,s*.30));
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 id=g+vec2(float(i),float(j));vec4 r=h4(id+zi);vec2 q=(id+.5+(r.xy-.5)*.8)*s-uPrz,uv=q/uR;
      vec3 k=textureLod(tK,uv,2.).rgb;float e=k.x+k.z,det=sqrt(e);float ku=uNieb*smoothstep(.55,.95,1.-textureLod(tO,uv,lod).a);bool ni=ku>.5;
      float wi=smoothstep(od,doo,det+(r.z-.5)*od*.8+tw*.05);float os=ostre(uv);if(od>.05)wi=max(smoothstep(od*.35,doo*.6,det)*os,wi);if(ni)wi=od<0.?1.:zi>100.?0.:.92;wi*=smoothstep(min(q0,q1),max(q0,q1),os+(r.x-.5)*.30)*sign(q1-q0)+step(q1,q0);if(wi<.02)continue;
      vec2 an=vec2(k.x-k.z,2.*k.y);float si=length(an)/(e+.0008);
      float fa=(sz((q+uPrz)/(150.*uSk))-.5)*3.2+.5+(r.w-.5)*mix(.35,.7,smoothstep(.03,.12,det));                         // w gładkich miejscach pędzel idzie falą
      vec2 pod=-an/(length(an)+1e-6)*si+vec2(cos(2.*fa),sin(2.*fa))*.22;float th=.5*atan(pod.y,pod.x);
      vec4 wr=vec4(0.);float zy=1.;
      // niebo żyje: każda ciapka powoli płynie z wiatrem, znika i pojawia się od nowa z innym kolorem
      if(ni){float fz=uT*(.115+.05*r.y)+r.x*5.3+r.w*3.1,cy=floor(fz),f=fz-cy;vec4 n=h4(id+zi+cy*31.7);r=vec4(r.x,n.yzw);if(od>=0.)wi=step(.36,r.w)*.92*smoothstep(min(q0,q1),max(q0,q1),os+(r.x-.5)*.30);
        zy=smoothstep(0.,.20,f)*smoothstep(1.,.80,f);wr=wiry(uv);q=(id+.5+(vec2(r.x,n.x)-.5)*.46)*s-uPrz+wr.xy*s*(f-.5)*.62*smoothstep(.5,.9,ku);th=atan(wr.y,wr.x)+(r.w-.5)*.20;}
      vec2 t=vec2(cos(th),sin(th)),d=fr-q;float u=dot(d,t)/(s*(ni?1.16:dl)),v=dot(d,vec2(-t.y,t.x))/(s*(ni?.43+r.y*.13:sz0));
      if(abs(u)>1.||abs(v)>1.)continue;
      float wl=sz(vec2(v*5.5+r.x*91.,u*1.1+r.y*37.)),wl2=sz(vec2(v*13.+r.y*51.,u*2.+r.z*17.));  // włosie
      float mi=1.-os,wo=smoothstep(.06,.20,det)*(1.-mi*.75)*.7,a=smoothstep(1.,.58,abs(v)+(wl-.5)*.30*wo)*smoothstep(1.,.50,abs(u)*mix(1.06,1.,wo)+(wl2-.35)*.42*wo)*wi;a*=mix(1.,smoothstep(.12,.5,wl*.6+wl2*.5),smoothstep(-.1,.95,u)*.6*wo);   // wo: ślady włosia tylko tam, gdzie coś się dzieje; gładka ściana zostaje gładka
      // ciapka na niebie: krótka, gruba i miękka, bez śladów włosia
      float pl=sz(vec2(v*1.6+r.x*91.,u*1.3+r.y*37.));if(ni)a=smoothstep(1.,.78+mi*.06,length(vec2(u*.98,v))+(pl-.5)*.26)*wi*zy;
      vec3 b=textureLod(tO,uv,lod).rgb;if(!ni)a*=1.-smoothstep(mix(.14,.08,gran),mix(.36,.23,gran),distance(b,tuK)*(1.-.35*max(b.g,tuK.g)))*mix(.35,mix(.80,.97,gran),smoothstep(.35,.95,os));float sp=mix(.55,1.,smoothstep(.006,.05,det));float w=((r.z-.5)*(.05+.08*wo+mi*.07)+(wl-.5)*.07*wo)*mix(sp,1.,mi);if(ni)b=kolorNieba(b,wr,r);else b*=1.+w;
      b+=(vec3(r.x,r.y,r.w)-.5)*(.014+.016*wo+mi*.012)*(ni?.6:1.);
      c=vec4(mix(c.rgb,b,a),mix(c.a,ni?.42+r.w*.16+pl*.10:mix(.46+r.w*.05-abs(v)*.05,.34+wl*.36+wl2*.16-abs(v)*.16+r.w*.10,wo),a));
    }}
  uniform sampler2D tMg;uniform float uMg;
  void main(){float s=uSk,tw=twarz(vUv*uR);vec3 o=textureLod(tO,vUv,0.).rgb;float os=ostre(vUv),ob=textureLod(tO,vUv,2.).a;{vec2 q=2.2*s/uR;gran=max(max(texture2D(tC,vUv+q).b,texture2D(tC,vUv-q).b),max(texture2D(tC,vUv+vec2(q.x,-q.y)).b,texture2D(tC,vUv+vec2(-q.x,q.y)).b));}tuK=textureLod(tO,vUv,.8+log2(max(s,1.))).rgb;vec4 c=vec4(textureLod(tO,vUv,mix(3.2,1.0,os)+log2(max(s,1.))).rgb,.35);if(uNieb*(1.-textureLod(tO,vUv,2.).a)>.6)c.rgb=kolorNieba(c.rgb,wiry(vUv),vec4(.5,.5,.5,.9));
    warstwa(c,tw,30.*s,1.14,.62,-1.,-.5,3.,-2.,-1.);
    if(os>.12)warstwa(c,tw,14.*s,1.12,.56,.014,.042,71.,.28,.62);
    if(uDrobne>.5&&os>.45)warstwa(c,tw,6.4*s,1.12,.52,.035,.085,143.,.55,.85);
    if(os<.62)warstwa(c,tw,36.*s,1.16,.50,-1.,-.5,211.,.55,.20);   // przy brzegach same szerokie pociągnięcia
    tarcze(c,vUv,uNieb*smoothstep(.75,.25,textureLod(tO,vUv,0.).a));
    /* niebo ma własne pociągnięcia, więc mgłę przed nim kładzie się osobno: grubsza farba bierze jej trochę więcej */if(uMg>.5&&uNieb*(1.-textureLod(tO,vUv,0.).a)>.5){vec4 m=textureLod(tMg,vUv,0.);c.rgb=mix(c.rgb,m.rgb,clamp(m.a*(.80+c.a*.45),0.,1.));}
    // oczy, litery i cienkie linie zostają czytelne
    vec3 k=textureLod(tK,vUv,1.).rgb;float d=sqrt(k.x+k.z),oq=smoothstep(.35,1.,os);c.rgb=mix(c.rgb,o,max((smoothstep(.05,.17,d)*mix(.50,.80,gran)+.10)*oq*mix(1.,ob,uNieb),tw*oq*(.10+.78*smoothstep(.012,.07,d))));
    gl_FragColor=vec4(clamp(c.rgb,0.,1.),c.a);}`,U);
/* całe niebo w jednym małym obrazie, niezależnym od tego, gdzie ktoś patrzy: stąd pociągnięcia biorą kolor, więc przy obracaniu nic nie miga */
const nMapa=cel({type:THREE.HalfFloatType,wrapS:THREE.RepeatWrapping});nMapa.setSize(dotyk?512:1024,dotyk?256:512);let mMapa=null,mapaOd=9;
function mapaNieba(dt){mapaOd+=dt;const k=nieboU.uNoc.value+nieboU.uZen.value.r*7+koniec.uniforms.uEks.value*3+nieboU.uCm.value*2+nieboU.uTc.value;if(mapaOd<.8&&(Math.abs(k-mapaNieba.k)<.004||mapaOd<.12))return;mapaOd=0;mapaNieba.k=k;
  if(!mMapa){const f=niebo.material.fragmentShader,a=f.lastIndexOf('gl_FragColor=');mMapa=mk('varying vec2 vUv;uniform float uEks,uProm;\n'+f.slice(0,a).replace('varying vec3 vD;','').replace('void main(){','vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}\n  void main(){float A=(vUv.x-.5)*6.2831853,E=(vUv.y-.5)*3.1415927;vec3 vD=vec3(sin(A)*cos(E),sin(E),cos(A)*cos(E));')+'c+=uBl*uProm*(pow(mu,26.)*.55+pow(mu,160.)*.7)*(1.-uNoc);c*=uEks/.6;c=aces(c);float l=dot(c,vec3(.2126,.7152,.0722));c=pow(max(mix(vec3(l),c,1.10),0.),vec3(1./2.2));gl_FragColor=vec4(c,0.);}',{...nieboU,uEks:koniec.uniforms.uEks,uProm:koniec.uniforms.uProm})}
  przejscie(mMapa,nMapa)}
let mSwiat=null;/* pociągnięcia przypięte do ścian zamiast do ekranu; włącza je malarz.swiat */
/* zasłona między ujęciami filmu: kształt, który na chwilę zakrywa cały kadr. uZa: x – co (1 skrzydło, 2 cień, 3 mąka, 4 kartka, 5 piana), y – 0…1 (w połowie nie widać już nic); uZb: skąd się bierze (x, y w wysokościach ekranu od środka, z – wielkość) */
const mKon=mk(`varying vec2 vUv;uniform vec4 uZa,uZb;uniform sampler2D tF;uniform vec2 uR,uPrz;uniform float uSk,uNoc,uNieb,uPole,uOstrz,uPlo;
  float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float sz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
  /* jak dokładnie namalowane: 1 w dużym środku, potem stopniowo coraz luźniej, bez rozmywania */
  float ostre(vec2 uv){vec2 e=abs(uv-.5)*vec2(1.88,1.92);float r=pow(e.x*e.x*e.x+e.y*e.y*e.y,.3333);vec2 q=(uv*uR+uPrz)/uSk;r+=(sz(q/190.)-.5)*.17+(sz(q/60.+7.)-.5)*.06;return 1.-.70*smoothstep(.34,1.24,r*uPole);}
  ${KOD_PROMIEN}
  float fz(vec2 p){float a=0.,b=.5;for(int i=0;i<4;i++){a+=b*sz(p);p=p*2.03+vec2(7.1,3.7);b*=.5;}return a;}
  void zaslona(inout vec3 c,vec2 uv){float as=uR.x/uR.y,p=uZa.y,e=1.6/uR.y;vec2 q=vec2((uv.x-.5)*as,uv.y-.5);float pe=(fz(vec2(q.x*9.,q.y*38.))-.5);
    if(uZa.x<1.5){/* skrzydło przelatuje w prawo: z przodu gładki brzeg, z tyłu końce piór */
      float W=as+1.5,X=mix(-W-.1,W+.1,p)*1.0,s=q.x-X+q.y*.34-q.y*q.y*.30;float n=(q.y+.10*s)*5.2+s*s*.16+20.,i=floor(n),f=fract(n),dl=.10+.16*h1(vec2(i,3.));
      float tyl=-W*.5-dl*(1.-pow(abs(f*2.-1.),2.2))+.18,prz=W*.5;float a=smoothstep(prz+e,prz-e,s)*smoothstep(tyl-e,tyl+e,s);if(a<=0.)return;
      float g=(prz-s)/W;vec3 k=mix(vec3(.965,.965,.95),vec3(.62,.68,.74),smoothstep(.04,.22,g+pe*.06));k=mix(k,vec3(.95,.95,.94),smoothstep(.52,.60,g+pe*.05+.03*h1(vec2(i,9.))));k=mix(k,vec3(.10,.11,.13),smoothstep(.80,.86,g+pe*.05+.05*h1(vec2(i,5.))));k=mix(k,vec3(.95),smoothstep(.95,.965,g)*smoothstep(1.02,.99,g));
      k*=.80+.24*smoothstep(0.,.42,f)-.16*smoothstep(.86,1.,f)*step(.1,g);k*=1.+.16*pe+.05*sin(s*70.+f*9.)*smoothstep(.1,.3,g);k*=1.-.05*smoothstep(.06,0.,abs(f-.5))*step(.25,g);c=mix(c,k,a);}
    else if(uZa.x<2.5){/* cień mewy: rośnie, aż zakryje wszystko, potem zsuwa się w prawo */
      if(p<.5){float t=p*2.,r=.10+pow(t,2.2)*6.5;vec2 u=(q-mix(vec2(.12*as,-.22),vec2(0.),t))/r;u.x=abs(u.x);float sk=.16-.10*u.x+.09*sin(u.x*5.2)-abs(u.y-.10*sin(u.x*4.4)+.04)*1.25;float d=max(min(sk,1.05-u.x),.30-length(u*vec2(2.1,1.0)));c*=mix(vec3(1.),vec3(.16,.19,.27)*(1.-.75*smoothstep(.55,1.,t)),smoothstep(-.03,.05,d+pe*.05));if(t>.93)c=mix(c,vec3(.03,.035,.05),smoothstep(.93,1.,t));}
      else{float t=p*2.-1.,s=q.x-mix(-as*.5-.35,as*.5+.45,t*t*(3.-2.*t))-.16*sin(q.y*4.6+.7)+pe*.05;c=mix(c,vec3(.03,.035,.05)*1.0,smoothstep(-.05,.12,s)*.985);}}
    else if(uZa.x<3.5){/* chmura mąki */
      float n=fz(q*2.6+vec2(-p*1.3,-p*.9))*.75+fz(q*7.+vec2(3.-p*2.,p))*.25,d=length(q-uZb.xy)/(as*.62+.3);float a=p<.5?smoothstep(.0,.26,p*3.1-d*.72-(1.-n)*.62):1.-smoothstep(.0,.42,(p-.5)*2.6-(n)*.85);
      float l=fz(q*2.6+vec2(-p*1.3+.10,-p*.9-.12))*.75+.25*fz(q*7.+vec2(3.-p*2.,p));vec3 k=mix(vec3(.965,.945,.895),vec3(.80,.79,.80),clamp((l-n)*5.+.22,0.,1.)*(1.-smoothstep(.36,.5,p)*step(p,.5)-step(.5,p)));c=mix(c,k,a);}
    else if(uZa.x<4.5){/* kartka: przelatuje tuż przed okiem */
      float t=p<.5?p*2.:2.-p*2.,r=uZb.z+pow(t,2.4)*(as*1.9+1.),o=(p<.5?1.2*(1.-t):-1.5*(1.-t));vec2 m=mix(uZb.xy,vec2(0.),t);vec2 u=q-m;u=vec2(u.x*cos(o)-u.y*sin(o),u.x*sin(o)+u.y*cos(o))/r;u.y+=.05*sin(u.x*4.+p*20.);float a=smoothstep(e/r+.004,-.004,max(abs(u.x)-.40,abs(u.y)-.53));
      vec3 k=vec3(.975,.955,.900)*(1.-.10*smoothstep(-.4,.4,u.x+.5*sin(u.y*3.+p*9.)))*(1.+.05*pe);k*=1.-.05*smoothstep(.012,0.,abs(u.y))*step(t,.9);c=mix(c,k,a);}
    else{/* piana po plusku */
      float g=p<.5?mix(-.75,1.35,smoothstep(0.,1.,p*2.)):0.;vec2 u=q*vec2(5.,5.)+vec2(0.,p*1.6);float n=fz(u)*.6+.4*fz(u*2.7),b=1.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 k=floor(u*1.8)+vec2(i,j);vec2 o=vec2(h1(k),h1(k+31.));b=min(b,length(u*1.8-k-o)/(.45+.5*h1(k+7.)));}
      float a=p<.5?smoothstep(-.10,.10,g-(q.y+.5)+(n-.5)*.9-.35*b*(1.-p*2.)):1.-smoothstep(.0,.30,(p-.5)*2.5-(1.-b*.7)*.55-n*.5);vec3 k=mix(vec3(.93,.985,.985),vec3(.42,.72,.80),smoothstep(.55,.95,b)*.75);k=mix(k,vec3(.20,.50,.62),smoothstep(.52,.36,n)*.35);c=mix(c,k,a);}
  }
  void main(){vec2 x=vec2(1.2*uSk/uR.x,0.),y=vec2(0.,1.2*uSk/uR.y);vec4 f=textureLod(tF,vUv,0.);vec3 c=f.rgb;float os=ostre(vUv),br=1.-os;
    // środek wyostrzony; dalej o wyrazistości decyduje już tylko wielkość pociągnięć
    if(os>.02){vec2 q=1.5*uSk/uR;vec3 b=(textureLod(tF,vUv+vec2(q.x,0.),0.).rgb+textureLod(tF,vUv-vec2(q.x,0.),0.).rgb+textureLod(tF,vUv+vec2(0.,q.y),0.).rgb+textureLod(tF,vUv-vec2(0.,q.y),0.).rgb)*.25;c+=clamp(c-b,-.16,.16)*.42*uOstrz*os;}
    // grubość farby łapie światło z lewej góry
    float gx=textureLod(tF,vUv+x,0.).a-textureLod(tF,vUv-x,0.).a,gy=textureLod(tF,vUv+y,0.).a-textureLod(tF,vUv-y,0.).a,sw=clamp(gx-gy,-.5,.5);
    float l=dot(c,vec3(.3,.59,.11));
    // paleta malarska: cienie w błękit i fiolet, światła w ciepły krem
    float sa=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));c=mix(vec3(l),c,mix(1.34,1.03,smoothstep(.22,.70,sa)));c=mix(c,c*c*(3.-2.*c),mix(.06,.56,os));c=mix(c,max((c-.028)/.972,0.),os);float cie=clamp((c.r-c.b)*2.2+.35,0.,1.);c+=mix(vec3(.006,.002,.045),mix(vec3(-.020,-.002,.020),vec3(.024,.006,-.030),cie),smoothstep(.10,.75,l))*(1.-uNoc*.6)*mix(1.,.55,os);
    // pastel ku brzegom: jaśniej, bielej, bez głębokich cieni; nocą i pod ziemią tylko lekko
    {float g=dot(c,vec3(.3,.59,.11)),si=br*mix(.12,.34,uNieb*(1.-uNoc));c=mix(c,mix(vec3(g),c,.92)*.70+vec3(.290,.274,.262),si*.85);}
    c=mix(c,vec3(1.,.975,.92),smoothstep(.86,1.06,l)*.16*br);
    c*=1.+sw*mix(.34,.26,os);
    // płótno pod farbą
    vec2 p=(vUv*uR+uPrz)/uSk;float pl=(sin(p.x*2.1+sz(p*.25)*2.)*sin(p.y*2.1+sz(p*.25+9.)*2.))*.5+(sz(p*.8)-.5)*.8;c*=1.+pl*uPlo*(1.4-l);
    promien(c,vUv);if(uZa.x>.5)zaslona(c,vUv);gl_FragColor=vec4(c,1.);}`,U);
const sc=new THREE.Scene(),km=new THREE.OrthographicCamera(-1,1,1,-1,0,1),tr=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)).setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2)));tr.frustumCulled=false;sc.add(tr);
const przejscie=(m,c)=>{tr.material=m;rend.setRenderTarget(c);rend.render(sc,km)};
/* duży obraz maluje się pasami: jedno bardzo długie polecenie potrafi zawiesić kartę graficzną, a wtedy przeglądarka zabiera grze cały obraz */
function pasami(m,c,ile){const n=ile?Math.ceil(c.width*c.height/ile):1;if(n<2)return przejscie(m,c);const g=rend.getContext();c.scissorTest=true;for(let i=0;i<n;i++){const y=Math.floor(c.height*i/n);c.scissor.set(0,y,c.width,Math.floor(c.height*(i+1)/n)-y);przejscie(m,c);g.flush()}c.scissorTest=false;c.scissor.set(0,0,c.width,c.height)}
function farbaTeraz(sklad){U.uPlo.value=malarz.swiat?0:.028;if(!malarz.swiat)return mFarba;mSwiat??=mk(pedzelSwiata(mFarba.fragmentShader),{...U,tG:{value:null},uOd:{value:null},uSwi:{value:null},uPr:{value:new THREE.Matrix4()},uOko:{value:kam.position},uFoc:{value:1},tNb:{value:nMapa.texture},uNbR:{value:nMapa.height}});
  const u=mSwiat.uniforms;u.tG.value=sklad.writeBuffer.depthTexture;u.uOd.value=kam.projectionMatrixInverse;u.uSwi.value=kam.matrixWorld;u.uPr.value.multiplyMatrices(kam.projectionMatrix,kam.matrixWorldInverse);u.uFoc.value=U.uR.value.y*.5/Math.tan(kam.fov*Math.PI/360);return mSwiat}
/* cel: obraz, do którego powstaje zdjęcie; bez niego maluje się na ekranie */
export const malarz={U,swiat:1,cel:null,rozmiar(w,h){obraz.setSize(w,h);kier.setSize(Math.ceil(w/2),Math.ceil(h/2));farba.setSize(w,h);cien.setSize(Math.ceil(w/2),Math.ceil(h/2));mgla.rozmiar(w,h);mCien.uniforms.uPk.value.set(2/w,2/h);U.uR.value.set(w,h);malarz.pedzel=U.uSk.value=Math.max(.55,Math.min(w,h*1.25)/1120)},
  /* przesunięcie śladów pędzla razem z obrotem głowy */
  kotwica(x,y){U.uPrz.value.set(x,y)},
  /* izba, w której stoi osoba grająca: jej okna rozjaśniają to, co blisko */
  izba(wn,ile,dzien){const m=mCien.uniforms;if(wn){m.uYo.value=wn.yo||0;m.uWy.value=wn.wy||4.9;m.uIz.value.copy(wn.m);m.uOkna.value.forEach((v,i)=>{const o=wn.okna[i];o&&!o.zam?v.set(o[0],o[1],o[2],o[3]):v.set(0,99,0,0);m.uOw.value[i]=o?.[4]??1.8})}m.uIzba.value.set(wn?wn.a:m.uIzba.value.x,wn?wn.b:m.uIzba.value.y,ile);m.uDz.value=dzien},
  /* kartki, aparat i notes mają własną scenę: rysują się po farbie, więc pismo jest ostre */
  maluj(sklad,dt,karty){U.uT.value+=spokojnie?0:dt;const e=kam.matrixWorld.elements,h=Math.tan(kam.fov*Math.PI/360);U.uKx.value.set(e[0],e[1],e[2]).multiplyScalar(h*kam.aspect);U.uKy.value.set(e[4],e[5],e[6]).multiplyScalar(h);U.uKz.value.set(-e[8],-e[9],-e[10]);
    const a=rend.autoClear,s=rend.shadowMap.autoUpdate;sklad.renderToScreen=false;/* świat zawsze trafia do tego samego obrazu: tylko on ma głębię i wygładzanie, drugi jest mały i lekki */if(sklad.readBuffer!==sklad.renderTarget2)sklad.swapBuffers();sklad.render(dt);
    kopia.uniforms.t.value=sklad.readBuffer.texture;rend.autoClear=false;const m=mCien.uniforms;m.tG.value=sklad.writeBuffer.depthTexture;m.uOd.value=kam.projectionMatrixInverse;m.uSwi.value=kam.matrixWorld;m.uOg.value=.5/Math.tan(kam.fov*Math.PI/360);przejscie(mCien,cien);mgla.licz(przejscie,m.tG.value);{const u=kopia.uniforms;u.uFg.value=m.tG.value;u.uFod.value=m.uOd.value;u.uFsw.value=m.uSwi.value;U.uFg.value=m.tG.value;U.uFod.value=m.uOd.value;U.uFsw.value=m.uSwi.value}przejscie(kopia,obraz);przejscie(mKier,kier);if(malarz.swiat&&niebo.visible)mapaNieba(dt);pasami(farbaTeraz(sklad),farba,malarz.cel?3e5:0);przejscie(mKon,malarz.cel||null);if(malarz.cel){rend.autoClear=a;return}
    rend.shadowMap.autoUpdate=false;rend.clearDepth();if(karty)rend.render(karty,kam);rend.autoClear=a;rend.shadowMap.autoUpdate=s}};
/* odległość od oka w punktach ostatniej klatki: po niej poznaje się, czy rzecz naprawdę widać na zdjęciu */
const mGl=mk(`varying vec2 vUv;uniform sampler2D tG;uniform mat4 uOd;void main(){float g=textureLod(tG,vUv,0.).r;vec4 p=uOd*vec4(vec3(vUv,g)*2.-1.,1.);float v=(g>=.99999?255.:min(254.,-p.z/p.w))/256.;vec3 e=fract(v*vec3(1.,255.,65025.));e-=e.yzz*vec3(1./255.,1./255.,0.);gl_FragColor=vec4(e,1.);}`,{tG:{value:null},uOd:{value:null}});
let gleb=null;
export function glebia(sklad,czekaj){const w=czekaj?320:1024,h=Math.max(64,Math.round(w/kam.aspect));if(!gleb||gleb.height!==h||gleb.width!==w){gleb?.dispose();gleb=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false})}
  const c0=rend.getRenderTarget();mGl.uniforms.tG.value=sklad.writeBuffer.depthTexture;mGl.uniforms.uOd.value=kam.projectionMatrixInverse;przejscie(mGl,gleb);const b=new Uint8Array(w*h*4);
  /* u, v: od lewego dolnego rogu ekranu; niebo ma 255 m */
  const e=[...kam.matrixWorld.elements],ty=Math.tan(kam.fov*Math.PI/360),tx=ty*kam.aspect;
  const q={mac:new THREE.Matrix4().multiplyMatrices(kam.projectionMatrix,kam.matrixWorldInverse),oko:kam.position.clone(),przod:new THREE.Vector3(0,0,-1).applyQuaternion(kam.quaternion),d(u,v){if(u<0||v<0||u>=1||v>=1)return -1;const i=((v*h|0)*w+(u*w|0))*4;return(b[i]+b[i+1]/255+b[i+2]/65025)/255*256},
    /* punkt świata, który widać w tym miejscu klatki; mówi, jak daleko od oka (255 – niebo) */
    pkt(u,v,o){const x=u*w|0,y=v*h|0,g=q.d((x+.5)/w,(y+.5)/h);if(g>0){const a=((x+.5)/w*2-1)*tx*g,c=((y+.5)/h*2-1)*ty*g;o.set(e[12]+e[0]*a+e[4]*c-e[8]*g,e[13]+e[1]*a+e[5]*c-e[9]*g,e[14]+e[2]*a+e[6]*c-e[10]*g)}return g}};
  if(czekaj){const p=rend.readRenderTargetPixelsAsync(gleb,0,0,w,h,b).then(()=>q,()=>null),g=rend.getContext();g.bindBuffer(g.PIXEL_PACK_BUFFER,null);rend.setRenderTarget(c0);return p}rend.readRenderTargetPixels(gleb,0,0,w,h,b);rend.setRenderTarget(c0);return q}
/* głębia → miękkie cienie w kątach i pod rzeczami (r) ile światła z okien dochodzi w głąb izby (g) i gdzie kończy się przedmiot (b) */
const mCien=mk(`varying vec2 vUv;uniform sampler2D tG;uniform mat4 uOd,uSwi,uIz;uniform vec4 uOkna[6];uniform float uOw[6],uWy;uniform vec3 uIzba;uniform vec2 uPk;uniform float uOg,uDz,uYo;
  float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  /* zawsze środek piksela głębi: ten obraz jest o połowę mniejszy, więc bez tego punkt i jego głębia rozjeżdżały się i ściany pod ostrym kątem dostawały pionowe smugi */
  vec3 mj(vec2 u){vec2 R=vec2(textureSize(tG,0));u=(clamp(floor(u*R),vec2(0.),R-1.)+.5)/R;vec4 p=uOd*vec4(vec3(u,textureLod(tG,u,0.).r)*2.-1.,1.);return p.xyz/p.w;}
  void main(){float g=textureLod(tG,vUv,0.).r;if(g>=.99999){gl_FragColor=vec4(1.,1.,0.,1.);return;}
    vec3 P=mj(vUv),a=mj(vUv+vec2(uPk.x,0.))-P,b=P-mj(vUv-vec2(uPk.x,0.)),c=mj(vUv+vec2(0.,uPk.y))-P,d=P-mj(vUv-vec2(0.,uPk.y));if(vUv.x<uPk.x)b=a;if(vUv.x>1.-uPk.x)a=b;if(vUv.y<uPk.y)d=c;if(vUv.y>1.-uPk.y)c=d;vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
    float gn=smoothstep(.006,.030,max(abs(a.z-b.z),abs(c.z-d.z))/-P.z);
    float R=mix(.75,.62,uIzba.z),r=clamp(R*uOg/-P.z,.006,.16),f=h1(gl_FragCoord.xy)*6.283,s=0.;
    for(int i=0;i<12;i++){float t=(float(i)+.6)/12.,k=f+float(i)*2.4;vec3 v=mj(vUv+vec2(cos(k)*uPk.x/uPk.y,sin(k))*r*t)-P;float l=dot(v,v);s+=max(0.,dot(v,n)-.02-.004*-P.z)/(l+.02)*(1.-smoothstep(R*R*.5,R*R*1.6,l));}
    float ao=max(0.,1.-s/12.*mix(.50,.72,uIzba.z)*R*1.9),sw=1.;ao=mix(ao,1.,smoothstep(22.,60.,-P.z));
    if(uIzba.z>.01){vec3 L=(uIz*(uSwi*vec4(P,1.))).xyz;L.y-=uYo;vec3 N=mat3(uIz)*(mat3(uSwi)*n);
      if(abs(L.x)<uIzba.x+.05&&abs(L.z)<uIzba.y+.05&&L.y>.1&&L.y<uWy){float e=0.;for(int i=0;i<6;i++){vec4 o=uOkna[i];vec3 q=vec3(o.x,uOw[i],o.y)-L;float l=dot(q,q);q/=sqrt(l);e+=(max(0.,dot(N,q))*.8+.2)*max(0.,-dot(q.xz,o.zw))*2.4/(l+1.3);}
        sw=mix(1.,mix(.90,.56+e*1.0,uDz),uIzba.z);}else sw=1.+.25*uDz*uIzba.z;}
    gl_FragColor=vec4(ao,min(sw,1.25)*.8,gn,1.);}`,{tG:{value:null},uOd:{value:null},uSwi:{value:null},uIz:{value:new THREE.Matrix4()},uOkna:{value:Array.from({length:6},()=>new THREE.Vector4(0,99,0,0))},uIzba:{value:new THREE.Vector3(1,1,0)},uPk:{value:new THREE.Vector2()},uOg:{value:1},uDz:{value:1},uYo:{value:0},uWy:{value:4.9},uOw:{value:[1.8,1.8,1.8,1.8,1.8,1.8]}});
const cien=cel({generateMipmaps:false,minFilter:THREE.LinearFilter});
U.tC={value:cien.texture};
const kopia=mk(`varying vec2 vUv;uniform sampler2D t,tC;uniform vec2 uPk;${KOD_FARO}${KOD_MGLY}${KOD_ZAR}
  void main(){vec4 c=texture2D(t,zar(vUv,uFg,uFod,uFsw));vec2 q=(texture2D(tC,vUv+uPk*vec2(1.,.5)).rg+texture2D(tC,vUv+uPk*vec2(-.5,1.)).rg+texture2D(tC,vUv-uPk*vec2(1.,.5)).rg+texture2D(tC,vUv-uPk*vec2(-.5,1.)).rg)*.25;float l=dot(c.rgb,vec3(.3,.59,.11)),j=smoothstep(.80,1.,l)*.55,w=mix(q.y/.8,1.,q.y<.8?j:0.);
  c.rgb*=mix(vec3(.26,.22,.33),vec3(1.),mix(q.x,1.,j*.6))*mix(vec3(1.02,.97,.98),vec3(1.),smoothstep(.4,1.,w))*w;mgla(c.rgb,vUv,uFg,uFod);faro(c,vUv);gl_FragColor=vec4(c.rgb,step(.95,c.a));}`,{...MG,...ZAR,t:{value:null},tC:{value:cien.texture},uPk:mCien.uniforms.uPk,uFl:FARO.uFl,uFo:FARO.uFo,uFd:FARO.uFd,uFz:FARO.uFz,uFm:FARO.uFm,uFod:{value:null},uFsw:{value:null},uFoko:{value:kam.position},uFg:{value:null}});
