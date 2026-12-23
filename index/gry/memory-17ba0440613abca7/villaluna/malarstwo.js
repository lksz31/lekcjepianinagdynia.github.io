/* Malowany obraz: gotową klatkę zamalowują trzy warstwy pociągnięć pędzla, od szerokich do drobnych.
   Pociągnięcia układają się wzdłuż kształtów, a przy obracaniu głowy jadą razem ze światem, nie z ekranem. */
import {THREE,rend,scena,kam,dotyk} from './silnik.js';
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const cel=o=>new THREE.WebGLRenderTarget(4,4,{depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,...o});
const obraz=cel({}),kier=cel({type:THREE.HalfFloatType}),farba=cel({});
const mk=(f,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false});
const U={tO:{value:obraz.texture},tK:{value:kier.texture},tF:{value:farba.texture},uR:{value:new THREE.Vector2()},uPrz:{value:new THREE.Vector2()},uSk:{value:1},uNoc:{value:0},uDrobne:{value:1},uNieb:{value:1},uPole:{value:1},uKx:{value:new THREE.Vector3()},uKy:{value:new THREE.Vector3()},uKz:{value:new THREE.Vector3()},uTw:{value:Array.from({length:6},()=>new THREE.Vector4())}};
/* kierunek kształtów (tensor struktury); wygładzają go mipmapy */
const mKier=mk(`varying vec2 vUv;uniform sampler2D tO;uniform vec2 uR;uniform float uSk;
  vec3 s(float x,float y){return textureLod(tO,vUv+vec2(x,y)*uSk*1.6/uR,1.+log2(max(uSk,1.))).rgb;}
  void main(){vec3 a=s(-1.,-1.),b=s(0.,-1.),c=s(1.,-1.),d=s(-1.,0.),e=s(1.,0.),f=s(-1.,1.),g=s(0.,1.),h=s(1.,1.);
    vec3 X=(c+2.*e+h-a-2.*d-f)*.25,Y=(f+2.*g+h-a-2.*b-c)*.25;gl_FragColor=vec4(dot(X,X),dot(X,Y),dot(Y,Y),1.);}`,U);
const mFarba=mk(`varying vec2 vUv;uniform sampler2D tO,tK;uniform vec2 uR,uPrz;uniform float uSk,uDrobne;uniform vec4 uTw[6];
  vec4 h4(vec2 p){vec4 q=fract(vec4(p.xyxy)*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
  float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float sz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
  /* twarze: tam pędzel jest drobniejszy, a rysy zostają */
  float twarz(vec2 q){float t=0.;for(int i=0;i<6;i++){if(uTw[i].z>0.)t=max(t,uTw[i].w*(1.-smoothstep(.72,1.05,distance(q,uTw[i].xy)/uTw[i].z)));}return t;}
  uniform float uNoc,uNieb,uPole;uniform vec3 uKx,uKy,uKz;
  /* niebo jak u van Gogha: wiry przypięte do kierunku patrzenia, więc zostają na swoim miejscu.
     .xy = kierunek pędzla, .z = siła wiru, .w = kręgi */
  vec4 wiry(vec2 uv){vec2 e=uv*2.-1.;vec3 w=normalize(uKz+uKx*e.x+uKy*e.y);float N=13.,C=6.2831853/N,el=asin(clamp(w.y,-1.,1.));vec2 p=vec2(-atan(w.x,w.z),el),g=floor(p/C);
    vec2 k=vec2(1.,(sz(w.xz*3.1+vec2(el*4.,9.))-.5)*2.4);float m=0.,ph=0.;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 id=g+vec2(float(i),float(j));vec4 r=h4(vec2(mod(id.x+N*8.,N),id.y+40.)+517.);vec2 d=p-(id+.5+(r.xy-.5)*.6)*C;d.x*=max(.3,cos(el));float R=C*(.19+r.z*r.z*.34),l=length(d),v=exp(-l*l/(R*R));
      k+=vec2(-d.y,d.x)/(l+.001)*(r.w<.5?-1.:1.)*v*4.5+d/(l+.001)*v*.7;if(v>m){m=v;ph=sin(l/(R*.125)+atan(d.y,d.x)*(r.w<.5?1.:-1.));}}
    return vec4(normalize(k),m,ph);}
  vec3 kolorNieba(vec3 b,vec4 wr,vec4 r){float l=dot(b,vec3(.3,.59,.11)),cie=clamp((b.r-b.b)*3.+.15,0.,1.)*(1.-uNoc),pa=wr.w*.5+.5;
    vec3 ni=mix(mix(vec3(.12,.36,.78),vec3(.80,.88,.93),smoothstep(.45,.82,l)),mix(vec3(.06,.13,.38),vec3(.24,.42,.72),smoothstep(.05,.30,l)),uNoc);
    vec3 ja=mix(vec3(.74,.87,.95),vec3(.55,.74,.86),uNoc),ci=mix(vec3(.12,.34,.74),vec3(.04,.09,.30),uNoc);
    ni=mix(ni,b*1.06,cie*.75);ja=mix(ja,vec3(1.,.86,.62),cie);ci=mix(ci,vec3(.78,.52,.56),cie*.8);
    ni=mix(ni,mix(ci,ja,smoothstep(.30,.62,pa+(r.z-.5)*.4)),wr.z*mix(.50,.66,uNoc));
    ni=mix(ni,mix(vec3(1.,.96,.82),vec3(.98,.79,.27),uNoc),mix(smoothstep(.70,.92,wr.z),smoothstep(.80,.88,wr.z+(r.x-.5)*.05),uNoc)*mix(.42,.97,uNoc));
    ni=mix(ni,vec3(.86,.88,.62),smoothstep(.10,.03,abs(wr.z-.56+(r.x-.5)*.06))*.62*uNoc);   // nocą gwiazdy, w dzień jasne kłęby
    return mix(ni,r.w<.5?ci:ja,step(.76,r.y)*mix(.26,.40,uNoc)*(1.-wr.z*.8))*(1.+(r.z-.5)*.10);}
  /* rozmiar kratki, długość i szerokość pędzla, od jakiej ilości szczegółu warstwa się pojawia */
  /* pole ostrości: 1 w dużym środku, 0 przy brzegach; granica nieregularna, żeby nie robił się tunel */
  float ostre(vec2 uv){vec2 e=abs(uv-.5)*vec2(1.88,1.92);float r=pow(e.x*e.x*e.x+e.y*e.y*e.y,.3333);vec2 q=(uv*uR+uPrz)/uSk;r+=(sz(q/190.)-.5)*.17+(sz(q/60.+7.)-.5)*.06;return 1.-smoothstep(.60,1.03,r*uPole);}
  void warstwa(inout vec4 c,float tw,float s,float dl,float sz0,float od,float doo,float zi){
    vec2 fr=vUv*uR,p=fr+uPrz,g=floor(p/s);float lod=log2(max(1.,s*.30));
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 id=g+vec2(float(i),float(j));vec4 r=h4(id+zi);vec2 q=(id+.5+(r.xy-.5)*.8)*s-uPrz,uv=q/uR;
      vec3 k=textureLod(tK,uv,2.).rgb;float e=k.x+k.z,det=sqrt(e);float ku=uNieb*smoothstep(.55,.95,1.-textureLod(tO,uv,lod).a);bool ni=ku>.5;
      float wi=smoothstep(od,doo,det+(r.z-.5)*od*.8+tw*.05);if(od>.05){float q=ostre(uv);wi=max(smoothstep(od*.35,doo*.6,det)*q,wi*smoothstep(.15,.6,q));}if(ni)wi=od<0.?1.:zi>100.?0.:step(.42,r.w)*.92;if(wi<.02)continue;
      vec2 an=vec2(k.x-k.z,2.*k.y);float si=length(an)/(e+.0008);
      float fa=(sz((q+uPrz)/(150.*uSk))-.5)*3.2+.5+(r.w-.5)*.7;                         // w gładkich miejscach pędzel idzie falą
      vec2 pod=-an/(length(an)+1e-6)*si+vec2(cos(2.*fa),sin(2.*fa))*.22;float th=.5*atan(pod.y,pod.x);
      vec4 wr=vec4(0.);if(ni){wr=wiry(uv);th=atan(wr.y,wr.x)+(r.w-.5)*.20;}
      vec2 t=vec2(cos(th),sin(th)),d=fr-q;float u=dot(d,t)/(s*(ni?1.16:dl)),v=dot(d,vec2(-t.y,t.x))/(s*(ni?.43+r.y*.13:sz0));
      if(abs(u)>1.||abs(v)>1.)continue;
      float wl=sz(vec2(v*5.5+r.x*91.,u*1.1+r.y*37.)),wl2=sz(vec2(v*13.+r.y*51.,u*2.+r.z*17.));  // włosie
      float a=smoothstep(1.,.72,abs(v)+(wl-.5)*.34)*smoothstep(1.,.62,abs(u)+(wl2-.35)*.5)*wi;a*=mix(1.,smoothstep(.12,.5,wl*.6+wl2*.5),smoothstep(-.1,.95,u)*.75);
      // ciapka na niebie: krótka, gruba i miękka, bez śladów włosia
      float pl=sz(vec2(v*1.6+r.x*91.,u*1.3+r.y*37.));if(ni)a=smoothstep(1.,.78,length(vec2(u*.98,v))+(pl-.5)*.26)*wi;
      vec3 b=textureLod(tO,uv,lod).rgb;float sp=mix(.55,1.,smoothstep(.006,.05,det));float w=((r.z-.5)*.13+(wl-.5)*.07)*sp;if(ni)b=kolorNieba(b,wr,r);else b*=1.+w;
      b+=(vec3(r.x,r.y,r.w)-.5)*.034*sp*(ni?.4:1.);
      c=vec4(mix(c.rgb,b,a),mix(c.a,ni?.42+r.w*.16+pl*.10:.34+wl*.36+wl2*.16-abs(v)*.16+r.w*.10,a));
    }}
  void main(){float s=uSk,tw=twarz(vUv*uR);vec3 o=textureLod(tO,vUv,0.).rgb;vec4 c=vec4(textureLod(tO,vUv,2.+log2(max(s,1.))).rgb,.35);
    warstwa(c,tw,30.*s,1.14,.62,-1.,-.5,3.);
    warstwa(c,tw,14.*s,1.12,.56,.020,.055,71.);
    if(uDrobne>.5)warstwa(c,tw,6.4*s,1.12,.52,.055,.12,143.);
    // oczy, litery i cienkie linie zostają czytelne
    vec3 k=textureLod(tK,vUv,1.).rgb;float d=sqrt(k.x+k.z),os=ostre(vUv);c.rgb=mix(c.rgb,o,max((smoothstep(mix(.16,.05,os),mix(.44,.24,os),d)*mix(.22,.66,os)+os*.12)*mix(1.,textureLod(tO,vUv,2.).a,uNieb),tw*(.10+.78*smoothstep(.012,.07,d))));
    gl_FragColor=vec4(clamp(c.rgb,0.,1.),c.a);}`,U);
const mKon=mk(`varying vec2 vUv;uniform sampler2D tF;uniform vec2 uR,uPrz;uniform float uSk,uNoc,uNieb,uPole;
  float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float sz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
  /* pole ostrości: 1 w dużym środku, 0 przy brzegach; granica nieregularna, żeby nie robił się tunel */
  float ostre(vec2 uv){vec2 e=abs(uv-.5)*vec2(1.88,1.92);float r=pow(e.x*e.x*e.x+e.y*e.y*e.y,.3333);vec2 q=(uv*uR+uPrz)/uSk;r+=(sz(q/190.)-.5)*.17+(sz(q/60.+7.)-.5)*.06;return 1.-smoothstep(.60,1.03,r*uPole);}
  void main(){vec2 x=vec2(1.2*uSk/uR.x,0.),y=vec2(0.,1.2*uSk/uR.y);vec4 f=textureLod(tF,vUv,0.);vec3 c=f.rgb;float os=ostre(vUv),br=1.-os;
    // środek wyostrzony, brzegi rozmyte jak mokry pastel
    if(os>.02){vec2 q=1.5*uSk/uR;vec3 b=(textureLod(tF,vUv+vec2(q.x,0.),0.).rgb+textureLod(tF,vUv-vec2(q.x,0.),0.).rgb+textureLod(tF,vUv+vec2(0.,q.y),0.).rgb+textureLod(tF,vUv-vec2(0.,q.y),0.).rgb)*.25;c+=clamp(c-b,-.16,.16)*.55*os;}
    if(br>.02){ // pastel roztarty palcem: szeroko i wszędzie w jednym kierunku, z ziarnem papieru
      vec2 kt=vec2(.83,.56),kp=vec2(-.56,.83),q=(vUv*uR+uPrz)/uSk;float pr=smoothstep(0.,.55,br)*uSk,a=h1(floor(vUv*uR))*6.28;vec3 s=vec3(0.);float w=0.;
      float fal=(sz(q/60.)-.5)*22.*pr;for(int i=0;i<18;i++){float k=float(i)*2.39996+a*.15,r=sqrt((float(i)+.5)/18.),g=1.-r*.55;s+=textureLod(tF,vUv+(kt*(cos(k)*r*58.*pr+fal)+kp*sin(k)*r*30.*pr)/uR,log2(1.+11.*pr)).rgb*g;w+=g;}
      c=mix(c,s/w,smoothstep(.02,.22,br));
      float kre=sz(vec2(dot(q,kt)*.018,dot(q,kp)*.17))*.6+sz(vec2(dot(q,kt)*.05+5.,dot(q,kp)*.45))*.4,zi=sz(q*.95)*.6+sz(q*.45+3.)*.4;c*=1.+((kre-.5)*.17+(zi-.5)*.13)*smoothstep(.1,.7,br);}
    // grubość farby łapie światło z lewej góry
    float gx=textureLod(tF,vUv+x,0.).a-textureLod(tF,vUv-x,0.).a,gy=textureLod(tF,vUv+y,0.).a-textureLod(tF,vUv-y,0.).a,sw=clamp(gx-gy,-.5,.5);
    float l=dot(c,vec3(.3,.59,.11));
    // paleta malarska: cienie w błękit i fiolet, światła w ciepły krem
    float sa=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));c=mix(vec3(l),c,mix(1.34,1.03,smoothstep(.22,.70,sa)));c=mix(c,c*c*(3.-2.*c),mix(.06,.56,os));c=mix(c,max((c-.028)/.972,0.),os);float cie=clamp((c.r-c.b)*2.2+.35,0.,1.);c+=mix(vec3(.006,.002,.045),mix(vec3(-.020,-.002,.020),vec3(.024,.006,-.030),cie),smoothstep(.10,.75,l))*(1.-uNoc*.6)*mix(1.,.55,os);
    // pastel ku brzegom: jaśniej, bielej, bez głębokich cieni; nocą i pod ziemią tylko lekko
    {float g=dot(c,vec3(.3,.59,.11)),si=br*mix(.30,1.,uNieb*(1.-uNoc));c=mix(c,mix(vec3(g),c,.92)*.70+vec3(.290,.274,.262),si*.85);}
    c=mix(c,vec3(1.,.975,.92),smoothstep(.86,1.06,l)*.16*br);
    c*=1.+sw*mix(.12,.26,os);
    // płótno pod farbą
    vec2 p=(vUv*uR+uPrz)/uSk;float pl=(sin(p.x*2.1+sz(p*.25)*2.)*sin(p.y*2.1+sz(p*.25+9.)*2.))*.5+(sz(p*.8)-.5)*.8;c*=1.+pl*.028*(1.4-l);
    gl_FragColor=vec4(c,1.);}`,U);
const sc=new THREE.Scene(),km=new THREE.OrthographicCamera(-1,1,1,-1,0,1),tr=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)).setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2)));tr.frustumCulled=false;sc.add(tr);
const przejscie=(m,c)=>{tr.material=m;rend.setRenderTarget(c);rend.render(sc,km)};
export const malarz={U,rozmiar(w,h){obraz.setSize(w,h);kier.setSize(Math.ceil(w/2),Math.ceil(h/2));farba.setSize(w,h);U.uR.value.set(w,h);U.uSk.value=Math.max(.55,Math.min(w,h*1.25)/1000)},
  /* przesunięcie śladów pędzla razem z obrotem głowy */
  kotwica(x,y){U.uPrz.value.set(x,y)},
  /* kartki, aparat i notes mają własną scenę: rysują się po farbie, więc pismo jest ostre */
  maluj(sklad,dt,karty){const e=kam.matrixWorld.elements,h=Math.tan(kam.fov*Math.PI/360);U.uKx.value.set(e[0],e[1],e[2]).multiplyScalar(h*kam.aspect);U.uKy.value.set(e[4],e[5],e[6]).multiplyScalar(h);U.uKz.value.set(-e[8],-e[9],-e[10]);
    const a=rend.autoClear,s=rend.shadowMap.autoUpdate;sklad.renderToScreen=false;sklad.render(dt);
    kopia.uniforms.t.value=sklad.readBuffer.texture;rend.autoClear=false;przejscie(kopia,obraz);przejscie(mKier,kier);przejscie(mFarba,farba);przejscie(mKon,null);
    rend.shadowMap.autoUpdate=false;rend.clearDepth();if(karty)rend.render(karty,kam);rend.autoClear=a;rend.shadowMap.autoUpdate=s}};
const kopia=mk('varying vec2 vUv;uniform sampler2D t;void main(){vec4 c=texture2D(t,vUv);gl_FragColor=vec4(c.rgb,step(.95,c.a));}',{t:{value:null}});
