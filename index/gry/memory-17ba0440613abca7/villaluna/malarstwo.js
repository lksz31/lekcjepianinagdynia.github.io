/* Malowany obraz: gotową klatkę zamalowują trzy warstwy pociągnięć pędzla, od szerokich do drobnych.
   Pociągnięcia układają się wzdłuż kształtów, a przy obracaniu głowy jadą razem ze światem, nie z ekranem. */
import {THREE,rend,scena,kam,dotyk} from './silnik.js';
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const cel=o=>new THREE.WebGLRenderTarget(4,4,{depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,...o});
const obraz=cel({}),kier=cel({type:THREE.HalfFloatType}),farba=cel({generateMipmaps:false,minFilter:THREE.LinearFilter});
const mk=(f,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false});
const U={tO:{value:obraz.texture},tK:{value:kier.texture},tF:{value:farba.texture},uR:{value:new THREE.Vector2()},uPrz:{value:new THREE.Vector2()},uSk:{value:1},uNoc:{value:0},uDrobne:{value:1},uTw:{value:Array.from({length:6},()=>new THREE.Vector4())}};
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
  /* rozmiar kratki, długość i szerokość pędzla, od jakiej ilości szczegółu warstwa się pojawia */
  void warstwa(inout vec4 c,float tw,float s,float dl,float sz0,float od,float doo,float zi){
    vec2 fr=vUv*uR,p=fr+uPrz,g=floor(p/s);float lod=log2(max(1.,s*.30));
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 id=g+vec2(float(i),float(j));vec4 r=h4(id+zi);vec2 q=(id+.5+(r.xy-.5)*.8)*s-uPrz,uv=q/uR;
      vec3 k=textureLod(tK,uv,2.).rgb;float e=k.x+k.z,det=sqrt(e);float wi=smoothstep(od,doo,det+(r.z-.5)*od*.8+tw*.05);if(wi<.02)continue;
      vec2 an=vec2(k.x-k.z,2.*k.y);float si=length(an)/(e+.0008);
      float fa=(sz((q+uPrz)/(150.*uSk))-.5)*3.2+.5+(r.w-.5)*.7;                         // w gładkich miejscach pędzel idzie falą
      vec2 pod=-an/(length(an)+1e-6)*si+vec2(cos(2.*fa),sin(2.*fa))*.22;float th=.5*atan(pod.y,pod.x);
      vec2 t=vec2(cos(th),sin(th)),d=fr-q;float u=dot(d,t)/(s*dl),v=dot(d,vec2(-t.y,t.x))/(s*sz0);
      if(abs(u)>1.||abs(v)>1.)continue;
      float wl=sz(vec2(v*5.5+r.x*91.,u*1.1+r.y*37.)),wl2=sz(vec2(v*13.+r.y*51.,u*2.+r.z*17.));  // włosie
      float a=smoothstep(1.,.72,abs(v)+(wl-.5)*.34)*smoothstep(1.,.62,abs(u)+(wl2-.35)*.5)*wi;a*=mix(1.,smoothstep(.12,.5,wl*.6+wl2*.5),smoothstep(-.1,.95,u)*.75);
      vec3 b=textureLod(tO,uv,lod).rgb;float sp=mix(.55,1.,smoothstep(.006,.05,det));float w=((r.z-.5)*.13+(wl-.5)*.07)*sp;b*=1.+w;b+=(vec3(r.x,r.y,r.w)-.5)*.034*sp;
      c=vec4(mix(c.rgb,b,a),mix(c.a,.34+wl*.36+wl2*.16-abs(v)*.16+r.w*.10,a));
    }}
  void main(){float s=uSk,tw=twarz(vUv*uR);vec3 o=textureLod(tO,vUv,0.).rgb;vec4 c=vec4(textureLod(tO,vUv,2.+log2(max(s,1.))).rgb,.35);
    warstwa(c,tw,30.*s,1.14,.62,-1.,-.5,3.);
    warstwa(c,tw,14.*s,1.12,.56,.020,.055,71.);
    if(uDrobne>.5)warstwa(c,tw,6.4*s,1.12,.52,.055,.12,143.);
    // oczy, litery i cienkie linie zostają czytelne
    vec3 k=textureLod(tK,vUv,1.).rgb;float d=sqrt(k.x+k.z);c.rgb=mix(c.rgb,o,max(smoothstep(.10,.34,d)*.46,tw*(.10+.78*smoothstep(.012,.07,d))));
    gl_FragColor=vec4(clamp(c.rgb,0.,1.),c.a);}`,U);
const mKon=mk(`varying vec2 vUv;uniform sampler2D tF;uniform vec2 uR,uPrz;uniform float uSk,uNoc;
  float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float sz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
  void main(){vec2 x=vec2(1.2*uSk/uR.x,0.),y=vec2(0.,1.2*uSk/uR.y);vec4 f=texture2D(tF,vUv);vec3 c=f.rgb;
    // grubość farby łapie światło z lewej góry
    float gx=texture2D(tF,vUv+x).a-texture2D(tF,vUv-x).a,gy=texture2D(tF,vUv+y).a-texture2D(tF,vUv-y).a,sw=clamp(gx-gy,-.5,.5);
    float l=dot(c,vec3(.3,.59,.11));
    // paleta malarska: cienie w błękit i fiolet, światła w ciepły krem
    c=mix(vec3(l),c,1.20);float cie=clamp((c.r-c.b)*2.2+.35,0.,1.);c+=mix(vec3(.022,.014,.075),mix(vec3(-.012,.006,.035),vec3(.040,.020,-.014),cie),smoothstep(.10,.75,l))*(1.-uNoc*.6);
    c=mix(c,vec3(1.,.975,.92),smoothstep(.82,1.06,l)*.35);
    c*=1.+sw*.24;
    // płótno pod farbą
    vec2 p=(vUv*uR+uPrz)/uSk;float pl=(sin(p.x*2.1+sz(p*.25)*2.)*sin(p.y*2.1+sz(p*.25+9.)*2.))*.5+(sz(p*.8)-.5)*.8;c*=1.+pl*.028*(1.4-l);
    gl_FragColor=vec4(c,1.);}`,U);
const sc=new THREE.Scene(),km=new THREE.OrthographicCamera(-1,1,1,-1,0,1),tr=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)).setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2)));tr.frustumCulled=false;sc.add(tr);
const przejscie=(m,c)=>{tr.material=m;rend.setRenderTarget(c);rend.render(sc,km)};
export const KARTKI=1; // warstwa kartek: rysuje się po farbie, więc pismo jest ostre
export const malarz={U,rozmiar(w,h){obraz.setSize(w,h);kier.setSize(Math.ceil(w/2),Math.ceil(h/2));farba.setSize(w,h);U.uR.value.set(w,h);U.uSk.value=Math.max(.55,Math.min(w,h*1.25)/1000)},
  /* przesunięcie śladów pędzla razem z obrotem głowy */
  kotwica(x,y){U.uPrz.value.set(x,y)},
  maluj(sklad,dt){const a=rend.autoClear,s=rend.shadowMap.autoUpdate;kam.layers.set(0);sklad.renderToScreen=false;sklad.render(dt);
    kopia.uniforms.t.value=sklad.readBuffer.texture;rend.autoClear=false;przejscie(kopia,obraz);przejscie(mKier,kier);przejscie(mFarba,farba);przejscie(mKon,null);
    rend.shadowMap.autoUpdate=false;kam.layers.set(KARTKI);rend.render(scena,kam);kam.layers.set(0);rend.autoClear=a;rend.shadowMap.autoUpdate=s}};
const kopia=mk('varying vec2 vUv;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,vUv).rgb,1.);}',{t:{value:null}});
