/* Pociągnięcia pędzla przypięte do świata.
   W zwykłym malowaniu ślady pędzla leżą na siatce ekranu, więc gdy się idzie, ściany prześlizgują się pod nimi i krawędzie falują.
   Tutaj siatka leży na samej powierzchni: na ścianie, dachu albo ziemi. Głębia obrazu mówi, jaki punkt świata jest pod pikselem,
   a pochylenie wybiera płaszczyznę. Rozmiar pociągnięć na ekranie zostaje podobny: siatki różnią się dwukrotnie i przenikają się
   płynnie, gdy ktoś podchodzi bliżej. Pociągnięcie nigdy nie wychodzi poza swoją powierzchnię, więc krawędzie stoją. */
const KOD=`uniform sampler2D tG;uniform mat4 uOd,uSwi,uPr;uniform vec3 uOko;uniform float uFoc,uNbR;uniform sampler2D tNb;
  /* odwrotność rzutu perspektywy ma tylko kilka liczb różnych od zera, więc odległość to jedno dzielenie */
  float gleb(vec2 u){return 1./(uOd[2][3]*(textureLod(tG,u,0.).r*2.-1.)+uOd[3][3]);}
  vec3 widok(vec2 u){vec2 e=u*2.-1.;return vec3(e.x*uOd[0][0]+uOd[3][0],e.y*uOd[1][1]+uOd[3][1],-1.)*gleb(u);}
  /* kierunek o połowie kąta wektora v, bez liczenia kątów */
  vec2 polowa(vec2 v){float c=v.x/(length(v)+1e-12);return vec2(sqrt(max(0.,.5+.5*c)),(v.y<0.?-1.:1.)*sqrt(max(0.,.5-.5*c)));}
  vec2 naEkran(vec3 P){vec4 q=uPr*vec4(P,1.);return q.xy/q.w*.5+.5;}
  /* płaszczyzna, na której maluje się ten kawałek: T w poziomie, B w górę, K wybrana normalna; kierunki są skokowe, więc na jednej ścianie zawsze te same */
  void plaszczyzna(vec3 N,out vec3 T,out vec3 B,out vec3 K,out float nr){
    if(abs(N.y)>.93){T=vec3(1.,0.,0.);B=vec3(0.,0.,-1.);K=vec3(0.,sign(N.y),0.);nr=1.;return;}
    float k=floor(atan(N.x,N.z)/.3926991+.5),a=k*.3926991,f=abs(N.y)<.26?0.:sign(N.y)*(abs(N.y)<.70?.48:.90);vec3 h=vec3(sin(a),0.,cos(a));T=vec3(cos(a),0.,-sin(a));B=vec3(0.,cos(f),0.)-h*sin(f);K=h*cos(f)+vec3(0.,sin(f),0.);nr=3.+k+f*31.;}
  void naSwiecie(inout vec4 c,float tw,float os){
    float s=uSk;vec2 px=1./uR;vec3 V0=widok(vUv);float z=-V0.z;
    /* odstęp o całe piksele: przy połówkach głębia trafia raz w ten, raz w tamten piksel i robi się szew */
    vec3 a=widok(vUv+vec2(px.x*2.,0.))-V0,b=V0-widok(vUv-vec2(px.x*2.,0.)),e=widok(vUv+vec2(0.,px.y*2.))-V0,d=V0-widok(vUv-vec2(0.,px.y*2.));
    /* na samym brzegu ekranu z jednej strony nie ma już obrazu */
    if(vUv.x<px.x*2.6)b=a;if(vUv.x>1.-px.x*2.6)a=b;if(vUv.y<px.y*2.6)d=e;if(vUv.y>1.-px.y*2.6)e=d;
    vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(e.z)<abs(d.z)?e:d)),n2=normalize(cross(abs(a.z)<abs(b.z)?b:a,abs(e.z)<abs(d.z)?d:e));
    vec3 P=(uSwi*vec4(V0,1.)).xyz,W=normalize(P-uOko),N=mat3(uSwi)*n;if(dot(N,W)>0.)N=-N;
    /* liście i trawa: pochylenie zmienia się co piksel, więc maluje się je jak stojące przed okiem */
    float gladko=smoothstep(.80,.97,dot(n,n2));if(gladko<.5)N=normalize(vec3(-W.x,0.,-W.z));
    vec3 T,B,K;float nr;plaszczyzna(N,T,B,K,nr);float nk=dot(N,K);if(abs(nk)<.3){N=K;nk=1.;}
    float co=max(.16,abs(dot(N,W))),m=uFoc/z*sqrt(co),luz=1.+.55*(1.-os),L=log2(30.*s*luz/m),w0=exp2(floor(L)+1.);
    vec2 q=vec2(dot(P,T),dot(P,B)),e0=naEkran(P),jt=(naEkran(P+T*z*.004)-e0)*uR/(z*.004),jb=(naEkran(P+B*z*.004)-e0)*uR/(z*.004);float wy=sign(jt.x*jb.y-jt.y*jb.x);
    /* przesunięcie po ścianie jest na ekranie zawsze sumą tych samych dwóch kierunków */vec4 c0=uPr*vec4(P,1.),cT=uPr*vec4(T-K*(dot(N,T)/nk),0.),cB=uPr*vec4(B-K*(dot(N,B)/nk),0.);
    /* od wierzchu do spodu: gdy punkt jest już zamalowany, tego, co leży głębiej, nie widać i nie trzeba tego liczyć. ac: farba do tej pory, kr: ile zakrywa */
    vec4 ac=vec4(0.);float kr=0.;for(int l=3;l>=0;l--){if(kr>.99)break;float w=w0*exp2(-float(l)),S=w*m/s,Sn=S/luz;   // Sn: od 30 do 60 w pierwszej siatce, potem po połowie; na granicy obie strony malują to samo
      float baza=l==0?1.-smoothstep(42.,60.,Sn):l==1?smoothstep(17.,29.,Sn):0.,mn=smoothstep(6.4,14.,S),od=mix(.035,.014,mn),doo=mix(.085,.042,mn),fade=smoothstep(3.8,6.2,Sn),lod=log2(max(1.,S*s*.30));if(S<17.&&os<mix(.40,.13,mn))continue;if(max(baza,l>0?smoothstep(mix(.55,.28,mn),mix(.85,.62,mn),os+.15)*fade:0.)<.02)continue;   // próg zależy od rozmiaru na ekranie, więc przy zmianie siatki nie ma szwu
      float dl=1.14,sz0=mix(.52,.62,smoothstep(12.,30.,S)),ziarno=nr*7.+floor(L)*13.-float(l)*13.;vec2 p=q/w,g=floor(p);
      for(int j=1;j>=-1;j--)for(int i=1;i>=-1;i--){if(kr>.99)break;
        vec2 id=g+vec2(float(i),float(j));vec4 r=h4(mod(id,1024.)+ziarno);vec2 so=id+.5+(r.xy-.5)*.8,dd=p-so;if(dot(dd,dd)>dl*dl+sz0*sz0)continue;/* pociągnięcie nie sięga tego miejsca, jakkolwiek by leżało */vec2 dq=-dd*w;
        vec4 cl=c0+cT*dq.x+cB*dq.y;vec2 uv=clamp(cl.xy/cl.w*.5+.5,px,1.-px);
        bool swoj=cl.w>.05&&abs(gleb(uv)-cl.w)<.05+cl.w*.02;if(!swoj)uv=vUv;
        vec3 k=textureLod(tK,uv,2.).rgb;float en=k.x+k.z,det=sqrt(en);
        float wi=baza;if(l>0){float dw=smoothstep(od,doo,det+(r.z-.5)*od*.8+tw*.05);dw=max(smoothstep(od*.35,doo*.6,det)*os,dw)*smoothstep(mix(.55,.28,mn),mix(.85,.62,mn),os+(r.x-.5)*.30)*fade;wi=max(wi,dw);}if(wi<.02)continue;
        /* pociągnięcie układa się wzdłuż kształtu, a na gładkiej ścianie spokojną falą, zawsze taką samą w tym miejscu */
        vec2 an=vec2(k.x-k.z,2.*k.y);float si=length(an)/(en+.0008);vec2 ek=polowa(-an),pl=normalize(vec2(ek.x*jb.y-ek.y*jb.x,ek.y*jt.x-ek.x*jt.y)*wy+1e-6);
        float fa=(sz(so*w/1.7+nr)-.5)*2.6+(nr<1.5?.5:0.)+(r.w-.5)*mix(.35,.7,smoothstep(.03,.12,det));vec2 pod=vec2(pl.x*pl.x-pl.y*pl.y,2.*pl.x*pl.y)*si+vec2(cos(2.*fa),sin(2.*fa))*.22;vec2 t=polowa(pod);float u=dot(dd,t)/dl,v=dot(dd,vec2(-t.y,t.x))/sz0;if(abs(u)>1.||abs(v)>1.)continue;
        float wl=sz(vec2(v*5.5+r.x*91.,u*1.1+r.y*37.)),wl2=sz(vec2(v*13.+r.y*51.,u*2.+r.z*17.)),mi=1.-os,wo=smoothstep(.06,.20,det)*(1.-mi*.75)*.7;
        float al=smoothstep(1.,.58,abs(v)+(wl-.5)*.30*wo)*smoothstep(1.,.50,abs(u)*mix(1.06,1.,wo)+(wl2-.35)*.42*wo)*wi;al*=mix(1.,smoothstep(.12,.5,wl*.6+wl2*.5),smoothstep(-.1,.95,u)*.6*wo);
        vec3 bb=swoj?textureLod(tO,uv,lod).rgb:tuK;al*=1.-smoothstep(mix(.14,.08,gran),mix(.36,.23,gran),distance(bb,tuK)*(1.-.35*max(bb.g,tuK.g)))*mix(.35,mix(.80,.97,gran),smoothstep(.35,.95,os));
        float sp=mix(.55,1.,smoothstep(.006,.05,det)),ww=((r.z-.5)*(.05+.08*wo+mi*.07)+(wl-.5)*.07*wo)*mix(sp,1.,mi);bb*=1.+ww;bb+=(vec3(r.x,r.y,r.w)-.5)*(.014+.016*wo+mi*.012);
        al*=1.-kr;kr+=al;ac+=al*vec4(bb,mix(.46+r.w*.05-abs(v)*.05,.34+wl*.36+wl2*.16-abs(v)*.16+r.w*.10,wo));
      }}c=ac+(1.-kr)*c;}
  /* Latarnia morska na nocnym niebie: pociągnięcie, którego środek leży w snopie albo w aureoli, dostaje ciepłą farbę.
     x: ile światła, y: jak blisko środka snopa albo lampy */
  uniform vec4 uFl,uFo,uFd;uniform vec2 uFz;
  vec2 latNieba(vec3 D){if(uFl.w<.02||uFz.x>0.)return vec2(0.);vec3 w=uOko-uFl.xyz,A=normalize(vec3(uFd.x,0.,uFd.z));float d0=dot(D,w),tl=max(0.,-d0),dl=length(w+D*tl),b=dot(D,A),e=dot(A,w),t0=clamp((b*e-d0)/max(.0004,1.-b*b),0.,900.);vec2 o=vec2(0.);
    for(int i=0;i<2;i++){float zn=i==0?1.:-1.;vec3 X=w+D*t0;float s=dot(X,A)*zn;if(s<0.){X=w+D*tl;s=max(0.,dot(X,A)*zn);}float q=distance(X,A*zn*s)/(.55+s*uFd.w),a=smoothstep(1.,.62,q)*pow(max(0.,1.-s/230.),.7)*smoothstep(0.,1.,s+.4)*uFo.x*(.40+.60*uFd.y);if(a>o.x)o=vec2(a,1.-q*.8);}
    float R=dl/max(uFo.y,.01);if(uFo.y>.01&&R<1.){float k=(R<.20?1.:smoothstep(-.35,.45,cos((R-.20)*20.))*smoothstep(1.,.55,R))*(uFz.y>0.?uFz.y:1.)*(.55+.45*uFd.y)*uFl.w;if(k>o.x)o=vec2(k,1.-R);}
    return o;}
  /* Niebo: pociągnięcia leżą na kuli, każde ma swoje miejsce na niebie i zostaje tam, gdy ktoś się rozgląda albo idzie.
     Siatka to pasy wysokości podzielone na kratki tej samej wielkości, więc nigdzie się nie ściska i nie ma szwu.
     C: wielkość kratki w radianach, wi: ile z tej warstwy widać, od: jaka część pociągnięć w niej wypada */
  void naNiebie(inout vec4 ac,inout float kr,vec3 w,float C,float z,float wi,float od){if(wi<.02)return;float el=asin(clamp(w.y,-1.,1.)),az=atan(w.x,w.z),b0=floor(el/C),lodN=log2(max(1.,C*uNbR/3.1415927*.5));
    for(int j=1;j>=-1;j--){float b=b0+float(j),ce=(b+.5)*C;if(abs(ce)>1.5707)continue;float n=max(3.,floor(6.2831853*cos(ce)/C+.5)),cw=6.2831853/n,a0=floor(az/cw);int M=n<9.?4:1;
      for(int i=M;i>=-M;i--){if(kr>.99)return;float ia=a0+float(i);if(M>1&&abs(float(i))>n*.5)continue;vec4 r=h4(vec2(mod(ia+n*2.,n),b)+z),n4=h4(vec2(b,mod(ia+n*2.,n))+z*1.7+9.);if(r.w<od)continue;
        float wg=smoothstep(0.,.35,wi*1.35-r.y*.999);if(wg<.02)continue;
        float A=(ia+.5+(r.x-.5)*.5)*cw,E=ce+(n4.x-.5)*.5*C,sA=sin(A),cA=cos(A),sE=sin(E),cE=cos(E);vec3 S=vec3(sA*cE,sE,cA*cE),D=w-S;vec2 d=vec2(dot(D,vec3(-cA,0.,sA)),dot(D,vec3(-sA*sE,cE,-cA*sE)))/C;if(dot(d,d)>1.36||dot(S,w)<0.)continue;
        vec4 wr=wiryK(S);float th=atan(wr.y,wr.x)+(r.w-.5)*.20;vec2 t=vec2(cos(th),sin(th));float u=dot(d,t)/1.16,v=dot(d,vec2(-t.y,t.x))/(.43+r.y*.13);if(abs(u)>1.||abs(v)>1.)continue;
        float pl=sz(vec2(v*1.6+r.x*91.,u*1.3+r.y*37.)),a=smoothstep(1.,.79,length(vec2(u*.98,v))+(pl-.5)*.26)*wg*(od>0.?.92:1.);if(a<.01)continue;
        /* kolor bierze się z mapy całego nieba, ze środka pociągnięcia */
        vec3 k=textureLod(tNb,vec2(atan(S.x,S.z)/6.2831853+.5,E/3.1415927+.5),lodN).rgb;
        vec3 b3=kolorNieba(k,wr,vec4(r.x,n4.yzw))+(vec3(r.x,r.y,r.w)-.5)*.010;
        if(uFl.w>.02){vec2 la=latNieba(S);if(la.x>.02)b3=mix(b3,(n4.z<.30+.35*la.y?vec3(1.,.93,.62):n4.z<.78?vec3(1.,.82,.36):vec3(.97,.69,.22))*(.93+.14*n4.w)*mix(vec3(.74,.60,.50),vec3(1.),smoothstep(.15,.75,la.x)),/* całe pociągnięcie jest ciepłe albo zostaje niebem: pół na pół dawałoby szarość */smoothstep(n4.y*.62,n4.y*.62+.16,la.x)*.96);}a*=1.-kr;kr+=a;ac+=a*vec4(b3,.42+r.w*.16+pl*.10);}}}
  /* przy zbliżeniu aparatu i lunety duże pociągnięcia przechodzą w dwa razy mniejsze */
  void niebo(inout vec4 c){vec2 e=vUv*2.-1.;vec3 w=normalize(uKz+uKx*e.x+uKy*e.y);float F=uR.y*.5/.70021,C=30.*uSk/F,t=log2(uFoc/F),l=floor(t),f=smoothstep(.25,.75,t-l);
    vec4 ac=vec4(0.);float kr=0.;/* brzegi chmur maluje cienki pędzel, i tylko tam */float br=smoothstep(.10,.42,textureLod(tCk,uvCh(w),0.).w);if(br>.02)naNiebie(ac,kr,w,C*exp2(-t)*.25,151.,br,.24);
    if(f>.01){float q=C*exp2(-l-1.);naNiebie(ac,kr,w,q*.47,88.+l*17.,f,.36);naNiebie(ac,kr,w,q,20.+l*17.,f,0.);}
    if(f<.99){float q=C*exp2(-l);naNiebie(ac,kr,w,q*.47,71.+l*17.,1.,.36);naNiebie(ac,kr,w,q,3.+l*17.,1.,0.);}c=ac+(1.-kr)*c;}
`;
/* ten sam shader co zwykle, tylko siatka leży na powierzchni, a na niebie na kuli nad głową */
export function pedzelSwiata(frag){const i=frag.lastIndexOf('void main(){'),glowa=frag.slice(0,i),cialo=frag.slice(i),a=cialo.indexOf('warstwa(c,tw,30.*s'),b=cialo.indexOf('tarcze(c,vUv');
  if(a<0||b<0)throw Error('pedzel: shader się zmienił');
  return glowa+KOD+cialo.slice(0,a)+'if(uNieb*(1.-textureLod(tO,vUv,0.).a)>.5){'+'niebo(c);}else naSwiecie(c,tw,os);\n    '+cialo.slice(b)}
