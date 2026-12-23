/* Oświetlenie otwartego świata: gotowa klatka 2D przechodzi przez shadery WebGL 2 i wraca na ten sam ekran.
   1 szum proceduralny, 2 mapy normalnych, 3 mapa szorstkości, 4 okluzja otoczenia, 5 miękkie cienie,
   6 światło prześwitujące przez liście, 7 odbicia w wodzie, 8 kaustyki, 9 światło na krawędziach (Fresnel),
   10 mgła, 11 poświata źródeł światła, 12 tonowanie ACES.
   Bez WebGL 2 zwraca null i gra rysuje jak dotąd. */
window.stworzSwiatlo=function(){
'use strict';
const plot=document.createElement('canvas'),gl=plot.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});
if(!gl)return null;
const LAMP=20,MS=.5; // najwięcej lamp naraz; maska i odbicia mają połowę rozmiaru ekranu
const maska=document.createElement('canvas'),lustro=document.createElement('canvas'),gm=maska.getContext('2d'),go=lustro.getContext('2d');

const WIERZ=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const GLOWA=`#version 300 es
precision highp float;precision highp int;out vec4 wynik;uniform vec2 uRoz;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec4 koduj(vec3 c){return vec4(sqrt(clamp(c*.25,0.,1.)),1.);} vec3 odkoduj(vec3 c){return c*c*4.;}
`;
const SCENA=GLOWA+`
uniform sampler2D uScena,uMaska,uLustro,uTeren,uSzum;
uniform vec2 uKam,uMapa,uSlonce,uJa;uniform vec4 uDom;uniform float uT,uCzas,uDzien,uZloto;uniform int uIle;uniform vec4 uLampy[${LAMP}];uniform vec3 uBarwy[${LAMP}];
float jas(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec4 szum(vec2 p){return texture(uSzum,p);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRoz.y-gl_FragCoord.y),uv=p/uRoz,w=uKam+p/uT,px=1./uRoz;
  vec2 pol=vec2(uT)/uRoz; // jedno pole w układzie tekstury
  vec3 s=texture(uScena,uv).rgb;vec4 m=texture(uMaska,uv),te=texture(uTeren,w/uMapa);
  float ob=m.b,wew=step(uDom.x,w.x)*step(w.x,uDom.z)*step(uDom.y,w.y)*step(w.y,uDom.w); // wew: wnętrze domu, w którym stoi gracz
  // 1. szum proceduralny: plamy na ziemi, chmury, fale i mgła korzystają z jednej tekstury
  vec4 sz=szum(w*.043),drobny=szum(w*.31);float chmury=szum(w*.011+uCzas*vec2(.0011,.0006)).r;
  float woda=smoothstep(.22,.5,te.r)*smoothstep(.07,.2,s.b-s.r)*(1.-ob);
  float ziemia=(1.-ob)*(1.-woda);
  // 3. szorstkość: woda gładka, śnieg i bruk pośrodku, trawa matowa
  float szor=mix(mix(mix(.93,.52,te.g),.4,te.b),.62,ob*.6);szor=clamp(szor+(drobny.g-.5)*.35,.2,1.);
  // 2. normalne: ziemia z szumu i rysunku, fale z dwóch przesuwających się warstw
  float j0=jas(s),jx=jas(texture(uScena,uv+vec2(1.6*px.x,0.)).rgb),jy=jas(texture(uScena,uv+vec2(0.,1.6*px.y)).rgb);
  vec2 rel=vec2(jx-j0,jy-j0)*mix(1.5,.55,ob)+(vec2(szum(w*.31+vec2(.006,0.)).g,szum(w*.31+vec2(0.,.006)).g)-drobny.g)*2.6*ziemia*(1.-wew);
  vec2 f1=w*.085+uCzas*vec2(.010,.006),f2=w*.13-uCzas*vec2(.007,.011);
  vec2 fala=vec2(szum(f1+vec2(.008,0.)).r-szum(f1-vec2(.008,0.)).r,szum(f1+vec2(0.,.008)).r-szum(f1-vec2(0.,.008)).r)+vec2(szum(f2+vec2(.008,0.)).g-szum(f2-vec2(.008,0.)).g,szum(f2+vec2(0.,.008)).g-szum(f2-vec2(0.,.008)).g);
  vec3 N=normalize(vec3(-rel,1.)),Nw=normalize(vec3(-fala*2.4,1.)),L=normalize(vec3(uSlonce,.95)),V=normalize(vec3(0.,.5,1.));
  // 5. miękkie cienie i 4. okluzja: im dalej od podstawy, tym szerszy półcień
  float cien=0.,ao=0.,grub=0.;
  for(int i=0;i<8;i++){float k=float(i)*2.4+.5,r=.035+.0125*float(i);vec4 q=texture(uMaska,uv+vec2(cos(k),sin(k))*r*pol);cien+=q.r;ao+=q.g;grub+=q.b;}
  cien=(cien+m.r)/9.*(1.-ob);ao=(ao+m.g)/9.*(1.-ob);grub/=8.;
  vec3 kolS=mix(vec3(.50,.62,1.),mix(vec3(1.,.975,.93),vec3(1.,.80,.62),uZloto),uDzien);
  vec3 nieboK=mix(vec3(.10,.15,.38),mix(vec3(.72,.82,1.),vec3(.86,.62,.72),uZloto),uDzien);
  float moc=mix(.30,.92,uDzien),chm=mix(1.+.12*wew,smoothstep(.36,.60,chmury)*.30+.78,uDzien*(1.-wew));
  float pada=clamp(dot(N,L)/L.z,.35,1.7);
  vec3 swiatlo=kolS*moc*pada*chm*(1.-cien*.62)+nieboK*mix(.62,.34,uDzien);
  // lampy, ogniste kule i światło wokół graczy
  vec3 lam=vec3(0.),wmgle=vec3(0.);
  for(int i=0;i<uIle;i++){vec2 d=uLampy[i].xy-w;float r=length(d*vec2(1.,1.25))/uLampy[i].z,a=max(0.,1.-r*r);a*=a;vec3 k=uBarwy[i]*uLampy[i].w*a;lam+=k*clamp(dot(N,normalize(vec3(d,1.1)))/.75,.5,1.6);wmgle+=k*a;}
  swiatlo+=lam;swiatlo*=1.-ao*.5;
  vec3 alb=lin(s);
  alb*=1.+ziemia*(1.-wew)*((sz.r-.5)*.42+(drobny.a-.5)*.16);
  vec3 c=alb*swiatlo;
  // odblask zależny od szorstkości
  vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),pol2=mix(90.,5.,szor);c+=kolS*moc*pow(nh,pol2)*(1.-szor)*(1.-szor)*.55*(1.-cien);
  // 6. liście i futro przepuszczają światło na cienkich brzegach
  float zielen=clamp((s.g-s.b)*2.6,0.,1.),cienko=ob*(1.-smoothstep(.45,1.,grub));
  c+=alb*kolS*moc*cienko*(.35+.95*zielen)*mix(.35,1.,uDzien);
  // 9. światło na krawędziach od strony słońca
  vec2 e=.055*pol,gr=vec2(texture(uMaska,uv-vec2(e.x,0.)).b-texture(uMaska,uv+vec2(e.x,0.)).b,texture(uMaska,uv-vec2(0.,e.y)).b-texture(uMaska,uv+vec2(0.,e.y)).b);
  float kr=clamp(length(gr),0.,1.),fres=pow(kr,2.2),str=kr>.01?max(dot(-gr/kr,normalize(uSlonce)),0.):0.;
  c+=ob*fres*str*(kolS*moc*.4+lam*.35)*(.35+alb);
  // woda
  if(woda>.01){
    float brzeg=1.-smoothstep(.45,1.,te.r),cosv=clamp(dot(Nw,V),0.,1.),F=.05+.95*pow(1.-cosv,3.2);
    vec2 uz=uv+Nw.xy*.11*pol*mix(1.,.3,brzeg);vec3 dno=texture(uScena,uz).rgb;if(dno.b-dno.r<.07||texture(uMaska,uz).b>.2)dno=s;
    vec3 wd=lin(dno)*mix(mix(vec3(.75,.8,.85),vec3(.66,.88,1.),uDzien),vec3(1.),brzeg)*(kolS*moc*(1.-cien*.45)*chm+nieboK*mix(.62,.34,uDzien)+lam);
    // 8. kaustyki: dwie warstwy siatki komórek, najjaśniejsze na płyciźnie
    vec2 k=w*.105+Nw.xy*.03;float ka=min(szum(k+uCzas*vec2(.006,.004)).b,szum(k*1.21-uCzas*vec2(.005,.0065)+.37).b);
    wd+=lin(dno)*kolS*moc*pow(ka,2.6)*(1.+1.4*brzeg)*mix(.45,1.,uDzien)*(1.-cien);
    // 7. odbicia: niebo z chmurami i odwrócone sylwetki z brzegu
    vec4 od=texture(uLustro,uv+Nw.xy*vec2(.34,.18)*pol);vec3 niebo=nieboK*(.75+.6*smoothstep(.45,.7,szum(w*.017+Nw.xy*.02+uCzas*.0012).g));
    wd=mix(wd,niebo,clamp(F*.9+.06,0.,.6));wd=mix(wd,lin(od.rgb/max(od.a,.004))*swiatlo*.8,od.a*.72);
    float isk=smoothstep(.62,.85,szum(w*.9+uCzas*.013).g*.55+szum(w*.37-uCzas*.009).r*.45+.12);wd+=kolS*moc*isk*pow(max(dot(Nw,H),0.),60.)*(.5+.7*uZloto)*(1.-cien)+lam*pow(max(1.-length(fala*3.),0.),6.)*.12;
    c=mix(c,wd,woda);
  }
  // 10. mgła: gęstsza rano, wieczorem i w lesie, prawie znika przy postaci; świecą w niej lampy i smugi słońca
  float g1=szum(w*.021+uCzas*vec2(.0019,.0007)).r,g2=szum(w*.047-uCzas*vec2(.0012,.0016)).g;
  float mgla=smoothstep(.40,.74,g1*.62+g2*.38)*(.045+.25*uZloto+.16*(1.-uDzien)+.12*te.a)*mix(.35,1.,smoothstep(1.2,5.5,distance(w,uJa)))*(1.-wew);
  vec2 pr=normalize(vec2(-uSlonce.y,uSlonce.x));float smuga=smoothstep(.5,.72,szum(vec2(dot(w,pr)*.035,uCzas*.0016)).r)*uDzien*(.035+.10*uZloto)*(1.-wew);
  vec3 kolM=mix(vec3(.12,.17,.36),mix(vec3(.78,.86,.95),vec3(1.,.74,.56),uZloto),uDzien);
  c=mix(c,kolM+wmgle*.9,clamp(mgla,0.,.5))+kolS*smuga*(.4+mgla)+wmgle*.05*(1.-uDzien);
  wynik=koduj(c);
}`;
// 11. poświata: jasne miejsca, dwa rozmycia, dodanie do obrazu
const JASNE=GLOWA+`uniform sampler2D uObraz;uniform float uProg;void main(){vec2 uv=gl_FragCoord.xy/uRoz;vec3 c=vec3(0.);vec2 d=.25/uRoz;
c+=odkoduj(texture(uObraz,uv+d).rgb)+odkoduj(texture(uObraz,uv-d).rgb)+odkoduj(texture(uObraz,uv+vec2(d.x,-d.y)).rgb)+odkoduj(texture(uObraz,uv+vec2(-d.x,d.y)).rgb);c*=.25;
float j=max(c.r,max(c.g,c.b));wynik=koduj(c*smoothstep(uProg,uProg+.7,j));}`;
const ROZMYJ=GLOWA+`uniform sampler2D uObraz;uniform vec2 uKier;void main(){vec2 uv=gl_FragCoord.xy/uRoz,d=uKier/uRoz;vec3 c=odkoduj(texture(uObraz,uv).rgb)*.227;
c+=(odkoduj(texture(uObraz,uv+d*1.385).rgb)+odkoduj(texture(uObraz,uv-d*1.385).rgb))*.316+(odkoduj(texture(uObraz,uv+d*3.231).rgb)+odkoduj(texture(uObraz,uv-d*3.231).rgb))*.0703;wynik=koduj(c);}`;
// 12. tonowanie ACES, z ekspozycją dobraną tak, żeby kolory rysunków zostały na miejscu
const KONIEC=GLOWA+`uniform sampler2D uObraz,uPoswiata;uniform float uSila;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 uv=gl_FragCoord.xy/uRoz;vec3 c=odkoduj(texture(uObraz,uv).rgb)+odkoduj(texture(uPoswiata,uv).rgb)*uSila;
c*=.8;float jas=max(dot(c,vec3(.2126,.7152,.0722)),1e-4);c=mix(aces(c),min(c*aces(vec3(jas)).r/jas,1.),.65);float j=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(j),c,1.03),0.);wynik=vec4(pow(c,vec3(1./2.2)),1.);}`;

let prog={},tek={},ramki={},bufor=null,zgubiony=false,terenM=null;
function program(fs){
  const p=gl.createProgram();for(const [t,z] of [[gl.VERTEX_SHADER,WIERZ],[gl.FRAGMENT_SHADER,fs]]){const s=gl.createShader(t);gl.shaderSource(s,z);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error('shader: '+gl.getShaderInfoLog(s));gl.attachShader(p,s)}
  gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error('program: '+gl.getProgramInfoLog(p));
  const u={};return{p,u:n=>n in u?u[n]:u[n]=gl.getUniformLocation(p,n)};
}
function tekstura(powt,mip){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const z=powt?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,z);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,z);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t}
/* szum, który się powtarza bez szwów: r, g chmury o kilku oktawach, b siatka komórek, a drobne ziarno */
let szumDane=null;
function zrobSzum(){
  if(szumDane)return szumDane;
  const n=256,d=new Uint8Array(n*n*4);let z=1234567;const r=()=>{z=Math.imul(z^z>>>15,2246822519)+0x6D2B79F5|0;return((z^z>>>13)>>>0)/4294967296};
  const oktawy=(k,ile)=>{const s=[];for(let o=0,m=k;o<ile;o++,m*=2)s.push([m,Float32Array.from({length:m*m},r)]);return(x,y)=>{let v=0,a=.5,sum=0;for(const [m,t] of s){const X=x/n*m,Y=y/n*m,i=X|0,j=Y|0,f=X-i,g=Y-j,u=f*f*(3-2*f),w=g*g*(3-2*g),q=(a,b)=>t[(b%m)*m+a%m];v+=a*((q(i,j)*(1-u)+q(i+1,j)*u)*(1-w)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*w);sum+=a;a*=.5}return v/sum}};
  const A=oktawy(5,5),B=oktawy(7,5),C=9,pk=Array.from({length:C*C},()=>[r(),r()]);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const X=x/n*C,Y=y/n*C,i=X|0,j=Y|0;let a=9,b=9;
    for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const o=pk[((j+q+C)%C)*C+(i+p+C)%C],e=Math.hypot(i+p+o[0]-X,j+q+o[1]-Y);if(e<a){b=a;a=e}else if(e<b)b=e}
    const k=(y*n+x)*4;d[k]=A(x,y)*255;d[k+1]=B(x,y)*255;d[k+2]=255*Math.max(0,1-(b-a)*2.6);d[k+3]=r()*255;
  }
  return szumDane=d;
}
function przygotuj(){
  prog={scena:program(SCENA),jasne:program(JASNE),rozmyj:program(ROZMYJ),koniec:program(KONIEC)};
  bufor=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bufor);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  tek={scena:tekstura(),maska:tekstura(),lustro:tekstura(),teren:tekstura(),szum:tekstura(true,true)};
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,zrobSzum());gl.generateMipmap(gl.TEXTURE_2D);
  ramki={};terenM=null;
}
function ramka(n,w,h){let r=ramki[n];if(!r||r.w!==w||r.h!==h){if(r){gl.deleteTexture(r.t);gl.deleteFramebuffer(r.f)}const t=tekstura();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);r=ramki[n]={t,f,w,h}}return r}
function rysuj(p,cel,teks,liczby){
  gl.bindFramebuffer(gl.FRAMEBUFFER,cel?cel.f:null);const w=cel?cel.w:plot.width,h=cel?cel.h:plot.height;gl.viewport(0,0,w,h);gl.useProgram(p.p);gl.uniform2f(p.u('uRoz'),w,h);
  teks.forEach(([n,t],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(p.u(n),i)});
  for(const n in liczby){const v=liczby[n];Array.isArray(v)?gl.uniform2f(p.u(n),v[0],v[1]):gl.uniform1f(p.u(n),v)}
}
const trojkat=()=>gl.drawArrays(gl.TRIANGLES,0,3);
/* rodzaj podłoża dla każdego pola: woda, kamień, śnieg i piasek, las */
function teren(M,W,H){
  if(terenM===M)return;terenM=M;const d=new Uint8Array(W*H*4);
  for(let i=0;i<W*H;i++){const k=M.kaf[i];d[i*4]=k===3||k===7?255:0;d[i*4+1]=k===1||k===8?255:0;d[i*4+2]=k===4?255:k===2?90:0;d[i*4+3]=k===6?255:k===4?150:0}
  gl.bindTexture(gl.TEXTURE_2D,tek.teren);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,d);
}
const sylwetki=new WeakMap();
function sylwetka(c,dpr){
  let s=sylwetki.get(c);if(!s){s=['#f00','#00f'].map(k=>{const o=document.createElement('canvas');o.width=Math.max(1,Math.ceil(c.width/dpr*MS));o.height=Math.max(1,Math.ceil(c.height/dpr*MS));const g=o.getContext('2d');g.drawImage(c,0,0,o.width,o.height);g.globalCompositeOperation='source-in';g.fillStyle=k;g.fillRect(0,0,o.width,o.height);return o});sylwetki.set(c,s)}
  return s;
}
/* z zapisanych rysunków powstają: czerwone cienie, zielona okluzja, niebieskie sylwetki i osobno odbicia */
function maski(rzeczy,w,h,dpr,cx,cy,sila,nadWoda){
  const mw=Math.ceil(w/dpr*MS),mh=Math.ceil(h/dpr*MS),k=MS/dpr;for(const c of [maska,lustro])if(c.width!==mw||c.height!==mh){c.width=mw;c.height=mh}
  gm.setTransform(1,0,0,1,0,0);gm.globalCompositeOperation='source-over';gm.fillStyle='#000';gm.fillRect(0,0,mw,mh);go.setTransform(1,0,0,1,0,0);go.clearRect(0,0,mw,mh);
  gm.globalCompositeOperation='lighten';
  for(const q of rzeczy){
    const m=q.m,G=q.grunt,s=sylwetka(q.c,dpr);
    gm.setTransform(k,0,-cx*k,-cy*k,G*cx*k,G*(1+cy)*k);gm.transform(m.a,m.b,m.c,m.d,m.e,m.f);gm.globalAlpha=sila;gm.drawImage(s[0],q.x,q.y,q.w,q.h);gm.globalAlpha=1;
    const X=(m.a*(q.x+q.w/2)+m.c*(q.y+q.h)+m.e)*k,R=Math.min(q.w*.46,q.h*.62)*Math.abs(m.d)*k;gm.setTransform(1,0,0,.42,X,G*k);
    const g=gm.createRadialGradient(0,0,R*.25,0,0,R*1.25);g.addColorStop(0,'#0f0');g.addColorStop(1,'#000');gm.fillStyle=g;gm.fillRect(-R*1.3,-R*1.3,R*2.6,R*2.6);
    if(nadWoda(q)){go.setTransform(k,0,0,-k*.85,0,G*k*1.85);go.transform(m.a,m.b,m.c,m.d,m.e,m.f);go.drawImage(q.c,q.x,q.y,q.w,q.h)}
  }
  gm.globalCompositeOperation='source-over';
  for(const q of rzeczy){gm.setTransform(k,0,0,k,0,0);const m=q.m;gm.transform(m.a,m.b,m.c,m.d,m.e,m.f);gm.drawImage(sylwetka(q.c,dpr)[1],q.x,q.y,q.w,q.h)}
}
const wgraj=(t,c)=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,c)};
plot.addEventListener('webglcontextlost',e=>{e.preventDefault();zgubiony=true});
plot.addEventListener('webglcontextrestored',()=>{try{przygotuj();zgubiony=false}catch(e){console.warn(e)}});
try{przygotuj()}catch(e){console.warn(e);return null}

return {
  skala:1,
  /* o: {plotno, dpr, T, kam:[x,y] w polach, M, W, H, pora, czas, rzeczy, lampy:[{x,y,r,m,k}], ja, nadWoda} → płótno z gotowym obrazem albo null */
  klatka(o){
    if(zgubiony||gl.isContextLost())return null;
    const w=o.plotno.width,h=o.plotno.height,pw=Math.max(1,Math.round(w*this.skala)),ph=Math.max(1,Math.round(h*this.skala));if(!w||!h)return null;
    if(plot.width!==pw||plot.height!==ph){plot.width=pw;plot.height=ph}
    // słońce idzie ze wschodu na zachód i świeci lekko zza rzeczy; w nocy zastępuje je księżyc
    const k=o.pora*Math.PI*2,wys=-Math.cos(k),gl01=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
    const dzien=gl01(-.72,-.12,wys),zloto=Math.exp(-Math.pow((wys-.02)/.3,2)),sx=Math.sin(k)*(.25+.75*dzien)+.3;
    maski(o.rzeczy,w,h,o.dpr,-sx*.8,.3,.45+.55*dzien,o.nadWoda);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    wgraj(tek.scena,o.plotno);wgraj(tek.maska,maska);wgraj(tek.lustro,lustro);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);teren(o.M,o.W,o.H);
    const a=ramka('swiatlo',pw,ph),bw=Math.max(1,pw>>2),bh=Math.max(1,ph>>2),b=ramka('b1',bw,bh),c=ramka('b2',bw,bh),P=prog.scena,L=o.lampy.slice(0,LAMP);
    rysuj(P,a,[['uScena',tek.scena],['uMaska',tek.maska],['uLustro',tek.lustro],['uTeren',tek.teren],['uSzum',tek.szum]],{uKam:o.kam,uMapa:[o.W,o.H],uSlonce:[sx,-.55],uJa:o.ja,uT:o.T*o.dpr*this.skala,uCzas:o.czas,uDzien:dzien,uZloto:zloto*dzien});
    gl.uniform4fv(P.u('uDom'),o.dom||[0,0,-1,-1]);gl.uniform1i(P.u('uIle'),L.length);if(L.length){gl.uniform4fv(P.u('uLampy'),L.flatMap(l=>[l.x,l.y,l.r,l.m]));gl.uniform3fv(P.u('uBarwy'),L.flatMap(l=>l.k))}trojkat();
    rysuj(prog.jasne,b,[['uObraz',a.t]],{uProg:.95+.35*dzien});trojkat();
    for(const r of [1,2.2]){rysuj(prog.rozmyj,c,[['uObraz',b.t]],{uKier:[r,0]});trojkat();rysuj(prog.rozmyj,b,[['uObraz',c.t]],{uKier:[0,r]});trojkat()}
    rysuj(prog.koniec,null,[['uObraz',a.t],['uPoswiata',b.t]],{uSila:.75-.3*dzien});trojkat();
    return plot;
  }
};
};
