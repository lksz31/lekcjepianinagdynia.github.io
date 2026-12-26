/* Rysunek kredą z modelu 3D: kontury liczą się z głębi i krawędzi prawdziwych brył, a kreda kładzie się bokiem tam, gdzie pada światło
   (na ciemnej tablicy rysuje się światło, nie cień). Wyjście: płótno z przezroczystym tłem, gotowe na tablicę w grze (escuela.js). */
import * as THREE from 'three';
const {hypot,abs,min,max,floor,round}=Math;
export const KREDY={b:[242,238,226],c:[236,150,122],z:[164,204,146]};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export function kreda({scena,kam,ren,W=520,H=460,ziarno=1,grub=5.2}){
  const SS=2,w=W*SS,h=H*SS,czyt=(mat,tlo)=>{const st=[];scena.traverse(o=>{if(o.isMesh){st.push([o,o.material]);o.material=mat(o)}});const T=new THREE.WebGLRenderTarget(w,h,{type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});ren.setRenderTarget(T);ren.setClearColor(tlo,1);ren.clear();ren.render(scena,kam);const b=new Float32Array(w*h*4);ren.readRenderTargetPixels(T,0,0,w,h,b);ren.setRenderTarget(null);T.dispose();for(const [o,m] of st)o.material=m;return b};
  scena.updateMatrixWorld(true);let nid=1;const mat={};scena.traverse(o=>{if(o.isMesh){o.userData.id=nid++;mat[o.userData.id]=o.userData}});
  const sh=(f,u={})=>new THREE.ShaderMaterial({uniforms:u,side:THREE.DoubleSide,vertexShader:'varying vec3 n;varying vec4 e;void main(){n=normalize(mat3(modelMatrix)*normal);e=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*e;}',fragmentShader:'varying vec3 n;varying vec4 e;'+f});
  const N=czyt(o=>sh('uniform float id;void main(){vec3 m=normalize(n);if(!gl_FrontFacing)m=-m;gl_FragColor=vec4(m,id);}',{id:{value:o.userData.id}}),0),D=czyt(()=>sh('void main(){gl_FragColor=vec4(-e.z,0.,0.,1.);}'),0),bial=new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide}),L=czyt(()=>bial,0);
  const ton=new Float32Array(w*h),id=new Uint16Array(w*h),dl=new Float32Array(w*h),pi=j=>((h-1-floor(j/w))*w+j%w)*4;for(let j=0;j<w*h;j++){const i=pi(j),t=N[i]||N[i+1]||N[i+2];id[j]=t?round(N[i+3]):0;dl[j]=t?D[i]:99;ton[j]=t?min(1,L[i]):0}
  /* ---------- kontury ---------- */
  const kr=new Uint8Array(w*h),gr=k=>mat[k]?.gr??k,m=new Uint8Array(w*h);
  for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){const j=y*w+x;let e=0;for(const d of [1,w]){const a=j-d,b=j+d;if(id[a]!==id[b]&&(gr(id[a])!==gr(id[b])||!id[a]!==!id[b]))e=2;else if(id[j]&&id[a]&&id[b]){if(abs(dl[a]+dl[b]-2*dl[j])>.012*dl[j])e=2;else if(!mat[id[j]]?.gladki){const p=pi(a),q=pi(b);if(N[p]*N[q]+N[p+1]*N[q+1]+N[p+2]*N[q+2]<.80)e=max(e,1)}}}kr[j]=e;m[j]=e?1:0}
  for(let it=0,zm=1;zm&&it<14;it++){zm=0;for(const f of [0,1]){const us=[];for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const j=y*w+x;if(!m[j])continue;const p=[m[j-w],m[j-w+1],m[j+1],m[j+w+1],m[j+w],m[j+w-1],m[j-1],m[j-w-1]];let s=0,a=0;for(let k=0;k<8;k++){s+=p[k];if(!p[k]&&p[(k+1)%8])a++}if(s<2||s>6||a!==1)continue;if(f?p[0]*p[2]*p[6]||p[0]*p[4]*p[6]:p[0]*p[2]*p[4]||p[2]*p[4]*p[6])continue;us.push(j)}for(const j of us)m[j]=0;zm+=us.length}}
  const SAS=[-1,1,-w,w,-w-1,-w+1,w-1,w+1],uz=new Uint8Array(w*h),linie=[],ile=j=>SAS.reduce((s,d)=>s+m[j+d],0),kx=d=>{const x=((d%w)+w)%w;return x>w/2?x-w:x},ky=d=>round((d-kx(d))/w);
  const idz=j=>{const l=[j];uz[j]=1;let vx=0,vy=0;for(;;){let n=-1,nb=-9;for(const d of SAS){const k=j+d;if(!m[k]||uz[k])continue;const b=(kx(d)*vx+ky(d)*vy)/hypot(kx(d),ky(d));if(b>nb){nb=b;n=k}}if(n<0)break;const d=n-j;vx=vx*.8+kx(d)*.2;vy=vy*.8+ky(d)*.2;j=n;uz[j]=1;l.push(j)}return l};
  for(const kon of [1,0])for(let j=w;j<w*h-w;j++)if(m[j]&&!uz[j]&&(!kon||ile(j)===1)){const l=idz(j);if(l.length>12)linie.push(l)}
  /* ---------- kreda ---------- */
  const r=rng(91*ziarno+7),sz=new Float32Array(4096).map(()=>r()),szum=(x,y)=>{const X=floor(x),Y=floor(y),a=x-X,b=y-Y,q=(i,j)=>sz[((Y+j)&63)*64+((X+i)&63)],u=a*a*(3-2*a),v=b*b*(3-2*b);return(q(0,0)*(1-u)+q(1,0)*u)*(1-v)+(q(0,1)*(1-u)+q(1,1)*u)*v};
  const war=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return[c,c.getContext('2d',{willReadFrequently:true})]},rgb=(k,a=1)=>`rgba(${KREDY[k||'b']},${a})`;
  /* bok kredy: szerokie, prawie równoległe pociągnięcia tylko tam, gdzie jasno */
  const [bc,bg]=war();bg.lineCap='round';const maska=new Float32Array(W*H);
  for(let y=0;y<H;y+=5.5)for(let x=-10;x<W;x+=26){let X=x+(r()-.5)*20,Y=y+(r()-.5)*4;const l=26+r()*30;let p=null;const kat=-.62+(szum(x/90,y/90)-.5)*.5;for(let s=0;s<=l;s+=3){const a=X+Math.cos(kat)*s,b=Y+Math.sin(kat)*s,j=(b*SS|0)*w+(a*SS|0),o=a>1&&b>1&&a<W-1&&b<H-1&&mat[id[j]],T=o?ton[j]:0,q=o&&!o.pelne?(o.cien||0)*max(0,min(1,(T-.42)/.42)):0;if(q>.04&&p){bg.strokeStyle=rgb(o.kr,.10+.56*q);bg.lineWidth=5.4;bg.beginPath();bg.moveTo(...p);bg.lineTo(a,b);bg.stroke()}p=q>.04?[a,b]:null}}
  /* pełne plamki: oczy, nos, gałka */
  const pd=bg.getImageData(0,0,W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=mat[id[y*SS*w+x*SS]];if(o?.pelne){const k=KREDY[o.kr||'b'],i=(y*W+x)*4;pd.data[i]=k[0];pd.data[i+1]=k[1];pd.data[i+2]=k[2];pd.data[i+3]=235}}bg.putImageData(pd,0,0);
  const [lc,lg]=war();lg.lineCap=lg.lineJoin='round';
  for(const l of linie){let p=[];for(let i=0;i<l.length;i+=5)p.push([(l[i]%w)/SS,floor(l[i]/w)/SS]);p.push([(l.at(-1)%w)/SS,floor(l.at(-1)/w)/SS]);for(let n=0;n<4;n++)p=p.map((q,i)=>i&&i<p.length-1?[(p[i-1][0]+2*q[0]+p[i+1][0])/4,(p[i-1][1]+2*q[1]+p[i+1][1])/4]:q);if(p.length<3)continue;
    /* czyja to krawędź: bryła bliższa oka */const gl={};let S=0,C=0;for(let i=0;i<l.length;i+=3){let b=0,q=1e9;for(const d of [0,-2,2,-2*w,2*w]){const k=l[i]+d;if(id[k]&&dl[k]<q){q=dl[k];b=id[k]}}const o=mat[b]||{};gl[o.kr||'b']=(gl[o.kr||'b']||0)+1;if(kr[l[i]]===2)S++;if(o.cienka)C++}const n=Math.ceil(l.length/3),kol=Object.entries(gl).sort((a,b)=>b[1]-a[1])[0][0],G=grub*(C/n>.6?.42:S/n>.4?1:.60),f0=r()*60;
    lg.strokeStyle=rgb(kol);let d=0;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],q=hypot(a[0]-b[0],a[1]-b[1]),t=(e,s)=>(szum(e/30+f0,s)-.5)*2.6;d+=q;lg.globalAlpha=.74+.26*szum(d/26+f0,7);lg.lineWidth=G*(.72+.5*szum(d/40+f0,2));lg.beginPath();lg.moveTo(a[0]+t(d-q,3),a[1]+t(d-q,9));lg.lineTo(b[0]+t(d,3),b[1]+t(d,9));lg.stroke()}}
  /* szorstka tablica: kreda zostaje na wypukłościach, więc między ziarnami prześwituje deska */
  const [c,g]=war(),A=bg.getImageData(0,0,W,H).data,B=lg.getImageData(0,0,W,H).data,o=g.createImageData(W,H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,z=szum(x/1.25,y/1.25)*.55+szum(x/2.9+9,y/2.9)*.30+szum(x/9,y/3.4+4)*.15,a=A[i+3]/255*max(0,min(1,(z-.40)*5.2)),b=B[i+3]/255*max(0,min(1,(z-.17)*6)),t=b+a*(1-b);if(t<=0)continue;for(let k=0;k<3;k++)o.data[i+k]=(B[i+k]*b+A[i+k]*a*(1-b))/t;o.data[i+3]=255*min(1,t)}
  g.putImageData(o,0,0);return c}
