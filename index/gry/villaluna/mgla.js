/* Poranna mgła: prawdziwa objętość powietrza, a nie zasłona na ekranie. Dla każdego punktu obrazu promień idzie od oka w głąb i zbiera mgłę po drodze.
   Leży tam, gdzie naprawdę zbiera się zimne, wilgotne powietrze: w zagłębieniach, nad jeziorami i strumykami, na dnie kanionu, cienko nad łąkami.
   Gęstnieje przed świtem, po wschodzie słońce ją rozrywa i unosi, a najdłużej zostaje nad wodą. Nocą nad wodą snuje się cienki opar.
   Barwę oddaje malarstwu przed położeniem farby, więc mgła też jest malowana. Gdy jej nie ma, nic nie kosztuje. */
import {THREE,rend,kam,dotyk,fbm,gl,mix,kl,V,SW,MORZE,ciala,slonce,czas} from './silnik.js';
import {jezD,bagD} from './kras.js';import {mokroD} from './dorzecze.js';import {srodekRzeki,srodekKan} from './silnik.js';
const NX=128,NZ=102,{hypot,max,min,abs,sin,cos,PI}=Math;
const puste=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);puste.needsUpdate=true;
const cel=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
const KROKI=dotyk?9:16,DZIEL=dotyk?3:2,ZASIEG=340;
const u={tG:{value:null},uOd:{value:null},uSwi:{value:null},uOko:{value:kam.position},tMp:{value:null},tSz:{value:null},tCi:{value:puste},uCm:{value:slonce.shadow.matrix},uCi:{value:0},uIle:{value:new THREE.Vector3()},uDz:{value:0},uWz:{value:0},uSt:{value:0},uSlo:ciala.slo,uCz:czas,uA:{value:V(.70,.78,.85)},uB:{value:V(1,.86,.66)},uSw:{value:0}};
const mat=new THREE.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 vUv;uniform sampler2D tG,tMp,tSz,tCi;uniform mat4 uOd,uSwi,uCm;uniform vec3 uOko,uIle,uSlo,uA,uB;uniform float uDz,uWz,uSt,uCz,uCi,uSw;
  /* tMp: r wysokość, na której leży mgła, g gęstość nad lądem, b gęstość nad wodą, a grubość warstwy */
  float ro(vec3 P){vec2 k=(P.xz-vec2(${SW.x.toFixed(1)},${SW.z.toFixed(1)}))/vec2(${SW.w.toFixed(1)},${SW.d.toFixed(1)});vec2 r=smoothstep(vec2(-.02),vec2(.03),k)*smoothstep(vec2(1.02),vec2(.97),k);vec4 m=texture2D(tMp,clamp(k,.004,.996));
    float y=P.y-m.r-uWz*(.35+m.g),g=(m.g*uIle.x+m.b*uIle.y)*r.x*r.y;if(g<.002)return 0.;
    float w=texture2D(tSz,P.xz*.0105+vec2(uCz*.0016,uCz*.0009)+P.y*.006).r;${dotyk?'':'w=mix(w,texture2D(tSz,P.xz*.041-vec2(uCz*.0035,-uCz*.002)+P.y*.03).r,.36);'}
    float t=m.a*(.55+w*.95);return g*exp(-max(0.,y)*max(0.,y)/(t*t))*smoothstep(-6.,-1.5,y)*smoothstep(uDz-.16,uDz+.26,w)*1.5;}
  float cien(vec3 P){if(uCi<.5)return 1.;vec4 q=uCm*vec4(P,1.);vec3 c=q.xyz/q.w;if(min(c.x,c.y)<.01||max(c.x,c.y)>.99||c.z>1.)return 1.;return step(c.z-.002,dot(texture2D(tCi,c.xy),vec4(1.,1./256.,1./65536.,1./16777216.)*(255./256.)));}
  void main(){float g=texture2D(tG,vUv).r;vec4 q=uOd*vec4(vec3(vUv,min(g,.9999))*2.-1.,1.);vec3 X=(uSwi*vec4(q.xyz/q.w,1.)).xyz,D=normalize(X-uOko);float T=g>.99999?${ZASIEG.toFixed(1)}:min(distance(X,uOko),${ZASIEG.toFixed(1)});
    if(T<=uSt){gl_FragColor=vec4(uA,0.);return;}
    float zi=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),L=T-uSt,tr=1.,t0=0.,c=dot(D,uSlo),fa=.16+.30*pow(.5+.5*c,2.)+.85*pow(max(0.,c),9.);vec3 s=vec3(0.);
    for(int i=0;i<${KROKI};i++){float a=(float(i)+1.)/${KROKI.toFixed(1)},t1=a*a,tm=mix(t0,t1,zi);vec3 P=uOko+D*(uSt+L*tm);float d=ro(P);
      if(d>.0005){float e=exp(-d*(t1-t0)*L*uIle.z),o=min(1.,fa*uSw*cien(P)*(1.+smoothstep(0.,3.,P.y-uOko.y+2.)*.25));s+=tr*(1.-e)*mix(uA*(.90+.10*o),uB,o);tr*=e;if(tr<.02){tr=0.;break;}}t0=t1;}
    float al=1.-tr;gl_FragColor=vec4(al>.001?s/max(1.-tr,.001):uA,al*.97);}`});
/* do przejść malarskich: ten sam obraz mgły, dociągnięty do krawędzi przedmiotów według głębi */
export const MG={tMg:{value:cel.texture},uMg:{value:0},uMr:{value:new THREE.Vector2(4,4)}};
export const KOD_MGLY=`uniform sampler2D tMg;uniform float uMg;uniform vec2 uMr;
  float dalM(float g,mat4 m){return 1./max(1e-6,(m*vec4(0.,0.,g*2.-1.,1.)).w);}
  /* głębia to sampler obrazu świata, odwr: odwrotność rzutu kamery */
  void mgla(inout vec3 c,vec2 uv,sampler2D tg,mat4 odwr){if(uMg<.004)return;float z=dalM(textureLod(tg,uv,0.).r,odwr),sw=0.;vec4 s=vec4(0.);vec2 p=uv*uMr-.5,i=floor(p),f=p-i;
    for(int k=0;k<4;k++){vec2 o=vec2(float(k&1),float(k>>1)),q=(i+o+.5)/uMr;float w=mix(1.-f.x,f.x,o.x)*mix(1.-f.y,f.y,o.y)+.02;w/=.02+abs(dalM(textureLod(tg,q,0.).r,odwr)-z)/z;s+=textureLod(tMg,q,0.)*w;sw+=w;}
    s/=sw;c=mix(c,s.rgb,s.a);}`;
/* raz, po policzeniu terenu */
export function mapaMgly(ziemia){const n=NX*NZ,h=new Float32Array(n),wo=new Float32Array(n),X=i=>SW.x+(i+.5)/NX*SW.w,Z=j=>SW.z+(j+.5)/NZ*SW.d,kan=new Float32Array(n);
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X(i),z=Z(j),q=j*NX+i,je=jezD(x,z),d=min(je,mokroD(x,z),bagD(x,z));let y=ziemia(x,z);if(je<.5)y=max(y,1.6);y=max(y,MORZE);h[q]=y;wo[q]=gl(15,-1,d);
    if(y<-10){/* dno kanionu albo morze */const r=abs(x-srodekRzeki(z)),k=abs(x-srodekKan(z))<34&&z>-40;kan[q]=k?gl(30,6,r):0;wo[q]=max(wo[q],k?gl(26,4,r):y<MORZE+.5?.22:0)}}
  /* zimne powietrze spływa: podstawa mgły to najniższe miejsce w pobliżu, potem wygładzone */
  const okno=(a,r,f)=>{const o=new Float32Array(n);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){let s=f?0:1e9,k=0;for(let b=-r;b<=r;b++)for(let c=-r;c<=r;c++){const v=a[max(0,min(NZ-1,j+b))*NX+max(0,min(NX-1,i+c))];if(f){s+=v;k++}else s=min(s,v)}o[j*NX+i]=f?s/k:s}return o};
  const baza=okno(okno(h,1),1,1),sr=okno(h.map(y=>max(y,-4)),7,1),g2=okno(wo,1,1),d=new Uint16Array(n*4),H=THREE.DataUtils.toHalfFloat;mapaMgly.d=new Float32Array(n*4);
  for(let q=0;q<n;q++){const dol=sr[q]-max(baza[q],-4),su=(.40+.70*gl(.2,4.5,dol))*(1-gl(1.5,7,max(0,h[q]-sr[q])))+kan[q]*.35,l=[baza[q],su,g2[q]*g2[q]*1.15,2.4+1.5*g2[q]+kan[q]*3.2];for(let k=0;k<4;k++){d[q*4+k]=H(l[k]);mapaMgly.d[q*4+k]=l[k]}}
  const t=u.tMp.value=new THREE.DataTexture(d,NX,NZ,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;
  const S=dotyk?96:128,b=new Uint8Array(S*S*4);let lo=9,hi=-9;const f=new Float32Array(S*S);for(let j=0;j<S;j++)for(let i=0;i<S;i++){const v=f[j*S+i]=fbm(i/S,j/S,4,4,911);lo=min(lo,v);hi=max(hi,v)}f.forEach((v,i)=>{const x=(v-lo)/(hi-lo)*255;b.set([x,x,x,255],i*4)});
  const s=u.tSz.value=new THREE.DataTexture(b,S,S);s.wrapS=s.wrapT=THREE.RepeatWrapping;s.minFilter=s.magFilter=THREE.LinearFilter;s.needsUpdate=true}
/* jak mocna jest dziś mgła: rano prawie zawsze jakaś, co kilka dni bardzo gęsta, czasem tylko ślad */
const dzien=dz=>{const s=sin(dz*127.1+31.7)*43758.5453,r=s-Math.floor(s);return dz<=1?.85:r<.18?.32:r>.72?1.15:.62+r*.4};
/* → [nad lądem, nad wodą, dziury 0–1, o ile metrów się podniosła] */
export function pogodaMgly(h,dz){const d=dzien(h>18?dz+1:dz),w=gl(3.6,5.9,h),ro=gl(7.0,9.7,h),op=max(gl(20.8,23,h),1-gl(3,4.6,h))*.24;
  return[h>12?0:d*w*(1-gl(7.4,9.4,h)),max(h>12?0:d*w*(1-gl(8.1,10.1,h)),op*min(1,d)),ro*.62,ro*ro*2.6]}
export const mgla={cel,mat,U:u,wlacz:true,moc:1,ile:0,
  rozmiar(w,h){cel.setSize(Math.ceil(w/DZIEL),Math.ceil(h/DZIEL));MG.uMr.value.set(cel.width,cel.height)},
  /* co klatkę; wn: 0–1, jak bardzo jest się w domu, mrok: jak głęboko w jaskini */
  ustaw(h,dz,{wn=0,mrok=0,brak=false}={}){const [a,b,dzi,wz]=pogodaMgly(h,dz),s=brak||!mgla.wlacz||!u.tMp.value?0:mgla.moc*(1-mrok);u.uIle.value.set(a*s,b*s,.058);mgla.ile=max(a,b)*s;MG.uMg.value=mgla.ile>.01?1:0;if(!MG.uMg.value)return;
    u.uDz.value=dzi;u.uWz.value=wz;u.uSt.value=wn>.05?7*wn:0;
    /* barwy: przed świtem chłodny błękit, o wschodzie perłowa szarość i miód od strony słońca */
    const el=Math.asin(kl(ciala.slo.value.y,-1,1))*180/PI,j=gl(-13,5,el),z=gl(26,4,el);u.uA.value.set(mix(.30,mix(.80,.70,z),j),mix(.38,mix(.86,.755,z),j),mix(.52,mix(.90,.815,z),j));u.uB.value.set(1,mix(.95,.83,z),mix(.84,.60,z));u.uSw.value=gl(-3,3,el)*(1-.35*gl(20,45,el));
    const m=slonce.shadow.map;u.tCi.value=m?m.texture:puste;u.uCi.value=m&&slonce.castShadow&&wn<.4?1:0},
  /* rysuje mgłę do małego obrazu; głębia i kamera z ostatniej klatki */
  licz(przejscie,glebia){if(!MG.uMg.value)return;u.tG.value=glebia;u.uOd.value=kam.projectionMatrixInverse;u.uSwi.value=kam.matrixWorld;przejscie(mat,cel)},
  /* gęstość przy ziemi w tym miejscu, 0–1,5: słyszą ją dźwięki i widzą myśli bohatera */
  tu(x,z){const d=mapaMgly.d;if(!d||mgla.ile<.02)return 0;const i=max(0,min(NX-1,(x-SW.x)/SW.w*NX|0)),j=max(0,min(NZ-1,(z-SW.z)/SW.d*NZ|0)),q=(j*NX+i)*4;return(d[q+1]*u.uIle.value.x+d[q+2]*u.uIle.value.y)*(1-u.uDz.value*.6)}};
