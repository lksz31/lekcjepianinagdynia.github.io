/* Most linowy nad kanionem: stare, nierówne deski na dwóch linach nośnych, wieszaki przeplecione między deskami i poręcze ze skręcanej liny.
   Most jest sprężysty: ugina się pod każdą osobą, drga od kroków i kołysze się na wietrze. Ten sam ruch liczy gra (gdzie są stopy) i karta graficzna (gdzie są deski). */
import * as X from './silnik.js';
import {podlogi,sciana,ziemia,MOSTX} from './swiat.js';
const {THREE,V,MOST,R,mix,kl,gl,rng,w,macierz,daj,grupa,klocek,walec,decha,slowo,scena,spokojnie,cele,mat}=X;
const N=32,L=MOST.b-MOST.a,Z=MOST.z,LINA=0xc9ab78,uMo={value:Array.from({length:N+1},()=>V())},dy=new Float32Array(N+1),vy=new Float32Array(N+1),sila=new Float32Array(N+1);let bok=0,vb=0,prz=0,reszta=0;
/* most wisi: najniżej w środku */
const wis=x=>-1.12*(1-Math.pow((x-MOST.a)/L*2-1,2)),nach=x=>4.48/L*((x-MOST.a)/L*2-1);
/* o ile w tym miejscu deski są teraz niżej lub wyżej, przesunięte w bok i przechylone */
export function ruchMostu(x){const t=kl((x-MOST.a)/L,0,1)*N,i=Math.min(N-1,t|0),a=uMo.value[i],b=uMo.value[i+1],f=t-i;return{y:mix(a.x,b.x,f),z:mix(a.y,b.y,f),p:mix(a.z,b.z,f)}}
export const naMoscie=(x,z)=>Math.abs(z-Z)<1.2&&x>MOST.a&&x<MOST.b;
/* chodzący: [{x, z, krok, v}]; wiatr 0–1 */
export function tykMostu(dt,chodzacy,wiatr){
  if(spokojnie)return;const s=1/90;reszta=Math.min(.2,reszta+dt);const p0=new Float32Array(N+1);
  while(reszta>=s){reszta-=s;prz+=s;sila.fill(0);let pch=0;for(const q of chodzacy){const t=(q.x-MOST.a)/L*N,i=Math.floor(t);if(i<0||i>=N)continue;const f=t-i,F=12.5*(1+Math.min(1,q.v/3.8)*.75*Math.sin(q.krok*2+q.v*prz*.0));sila[i]+=F*(1-f);sila[i+1]+=F*f;pch+=Math.min(1,q.v/3.8)*Math.sin(q.krok)*.16}
    for(let i=1;i<N;i++)vy[i]+=(290*(dy[i-1]-2*dy[i]+dy[i+1])-32*dy[i]-1.9*vy[i]-sila[i])*s;for(let i=1;i<N;i++)dy[i]+=vy[i]*s;
    const w=(.10+.50*wiatr*wiatr)*(Math.sin(prz*1.9)+.6*Math.sin(prz*3.1+1)+.4*Math.sin(prz*.83));vb+=(-6.2*bok-.9*vb+w*.42+pch)*s;bok+=vb*s}
  for(const q of chodzacy){const t=(q.x-MOST.a)/L*N;for(let i=Math.max(1,Math.ceil(t-3));i<=Math.min(N-1,t+3);i++)p0[i]+=(q.z-Z)*.055*(1-Math.abs(i-t)/3.4)}
  const e=1-Math.exp(-dt*7);for(let i=0;i<=N;i++){const v=uMo.value[i],k=Math.sin(i/N*Math.PI);v.x=dy[i];v.y=bok*k;v.z=mix(v.z,-p0[i]+bok*k*.25,e)}}
/* skok na deski */
export function tupnij(x){const i=Math.round((x-MOST.a)/L*N);for(let k=-1;k<2;k++)if(i+k>0&&i+k<N)vy[i+k]-=k?.35:.7}
const RUCH=`uniform vec3 uMo[${N+1}];vec3 ruszaj(vec3 p){float t=clamp((p.x-${MOST.a.toFixed(3)})/${L.toFixed(3)},0.,1.)*${N}.;int i=int(min(t,${N-1}.));vec3 d=mix(uMo[i],uMo[i+1],t-float(i));return p+vec3(0.,d.x+(p.z-${Z.toFixed(1)})*d.z,d.y);}`;
const zywy=m=>{const q=m.clone(),f=s=>{s.uniforms.uMo=uMo;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+RUCH).replace('#include <begin_vertex>','vec3 transformed=ruszaj(position);')};q.onBeforeCompile=f;q.customProgramCacheKey=()=>'most'+m.type;return q};
/* skręcana lina: ukośne sploty na zwykłej rurce */
function materialLiny(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),d=g.createImageData(64,64),r=rng(5);for(let y=0;y<64;y++)for(let x=0;x<64;x++){const f=((x/64+y/64*1)*2)%1,k=Math.pow(Math.sin(f*Math.PI),.55),w=.86+.14*Math.sin((x*.9-y*2.3))+(r()-.5)*.10,q=(y*64+x)*4,v=(.34+.66*k)*w*255;d.data.set([v,v*.95,v*.86,255],q)}g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return new THREE.MeshStandardMaterial({map:t,vertexColors:true,roughness:.92})}
/* lina wzdłuż punktów */
export function lina(p,r,kol=LINA,n=7,splot=.16){const c=new THREE.CatmullRomCurve3(p,false,'centripetal'),l=c.getLength(),g=new THREE.TubeGeometry(c,Math.max(1,(p.length-1)*2),r,n,false),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*l/splot,u.getY(i));daj('lina',g,0,0,0,0,0,0,kol)}
export function zbudujMost(){
  mat.lina??=materialLiny();const r=rng(1931),W=wis,y=x=>MOST.y+W(x),porecz=x=>y(x)+1.02+.30*Math.pow(Math.abs((x-MOST.a)/L*2-1),3)-.012*Math.sin(x*2.6);
  // świat za mostem ma zostać taki, jaki był: tyle samo liczb z losowania
  for(let i=Math.round(L/.42)*2;i--;)R();
  const g=grupa(()=>{
    // deski: różne szerokości, długości i wiek; co kilka przerwa na wieszak
    const DR=[[.80,.80,.80],[.66,.66,.68],[.92,.88,.82],[.74,.70,.64],[.58,.58,.60],[.84,.76,.66]],wiesz=[MOST.a+.05];let x=MOST.a+.10,nr=0,od=0;
    while(x<MOST.b-.12){const s=.19+r()*.15,xs=x+s/2,k=r(),t=k<.035&&nr>6,nowa=k>.965,peka=!nowa&&k>.90,D=2.02+(r()-.5)*.26,kol=new THREE.Color(...DR[r()*DR.length|0]).multiplyScalar(.70+r()*.42);if(nowa)kol.setRGB(1.35,1.18,.92);
      if(!t){const q=(dl,z,kr,ob)=>daj('drewno',decha(dl,.042+r()*.016,s),xs+(r()-.5)*.012,y(xs)-.02+(r()-.5)*.012,Z+z,Math.PI/2+kr,-Math.atan(nach(xs))+(r()-.5)*.05,ob,kol),zz=(r()-.5)*.10,kr=(r()-.5)*(r()<.12?.16:.05);
        // pęknięta deska: dwa kawałki, jeden trochę niżej
        if(peka){const c=(r()-.5)*.8;q(D/2-c-.02,zz+(D/2+c)/2+.01,kr,.012);q(D/2+c-.02,zz-(D/2-c)/2-.01,kr+(r()-.5)*.07,-.03)}else q(D,zz,kr,(r()-.5)*.018);
        for(const e of [-1,1])if(r()<.8)daj('zelazo',new THREE.CircleGeometry(.011,5).rotateX(-Math.PI/2),xs+(r()-.5)*s*.4,y(xs)+.034,Z+e*(.86+(r()-.5)*.03))}
      x+=s+.012+r()*.022;od+=s;nr++;if(od>1.02+r()*.2){wiesz.push(x+.018);x+=.040;od=0}}
    wiesz.push(MOST.b-.05);
    for(const q of [-1,1]){
      // lina nośna pod deskami, poręcz i cieńsza lina w połowie
      const P=(f,z,dl=1.3)=>{const l=[];for(let i=0,n=Math.ceil(L/dl);i<=n;i++){const x=MOST.a+i*L/n;l.push(V(x,f(x),Z+q*z(x)))}return l};
      lina(P(x=>y(x)-.075,()=>.84),.026,0xa88c60,6,.14);lina(P(porecz,()=>1.13),.034,LINA,8,.19);lina(P(x=>mix(y(x),porecz(x),.50)-.02*Math.abs(Math.sin(x*2.8)),()=>1.02),.016,0xb89a6a,5,.10);
      // wieszaki: od węzła na poręczy, przez szparę między deskami, do pętli na linie nośnej
      for(const x of wiesz){const g=porecz(x),d=y(x),l=(r()-.5)*.03;lina([V(x+l,g+.035,Z+q*1.13),V(x+l*.6,mix(d,g,.5),Z+q*(1.02+(r()-.5)*.012)),V(x,d+.01,Z+q*.905),V(x,d-.115,Z+q*.835)],.0125,0xbfa273,5,.08);
        daj('lina',walec(.047,.047,.075,8).rotateZ(Math.PI/2),x+l,g,Z+q*1.13,0,0,0,0xa98a58);daj('lina',new THREE.SphereGeometry(.030,7,5),x,d+.035,Z+q*.912,0,0,0,0xa98a58);daj('lina',walec(.036,.036,.05,7).rotateZ(Math.PI/2),x,d-.075,Z+q*.84,0,0,0,0x94784c);
        if(r()<.16)lina([V(x+l,g-.03,Z+q*1.135),V(x+l+.03,g-.10,Z+q*1.16),V(x+l+.015,g-.17-r()*.08,Z+q*1.15)],.007,0xb89a6a,4,.06)}}
  });
  g.traverse(m=>{if(!m.isMesh)return;const zy=Q=>Q.zywy??=zywy(Q);m.material=zy(m.material);m.customDepthMaterial=DEP;m.frustumCulled=true});scena.add(g);
  // słupy z surowych pni, odciągi do kołków w ziemi
  for(const [x0,s] of [[MOST.a,-1],[MOST.b,1]])for(const q of [-1,1]){const x=x0+s*.12,z=Z+q*1.22,g=ziemia(x,z),h=1.72+r()*.12,k=(r()-.5)*.05;daj('kora',walec(.115,.155,MOST.y+h-g+.5,9),x,(MOST.y+h+g-.5)/2,z,r()*3,k,s*.03,0xb9a78e);
    for(let i=0;i<4;i++)daj('lina',new THREE.TorusGeometry(.137,.022,5,12).rotateX(Math.PI/2),x,porecz(x0)-.07+i*.043,z,0,(r()-.5)*.1,0,LINA);for(let i=0;i<3;i++)daj('lina',new THREE.TorusGeometry(.145,.018,5,12).rotateX(Math.PI/2),x,MOST.y-.02+i*.036,z,0,(r()-.5)*.1,0,0xa88c60);
    const kx=x0+s*2.7,kz=Z+q*1.75,ky=ziemia(kx,kz);lina([V(x,porecz(x0)+.02,z),V((x+kx)/2,mix(porecz(x0),ky,.5)-.05,(z+kz)/2),V(kx,ky+.16,kz)],.024,LINA,6,.16);daj('kora',walec(.05,.075,.62,7),kx,ky+.10,kz,0,0,-s*.35,0x9a866a);X.przeszkoda(kx,kz,.12)}
  for(const q of [-1,1])sciana(MOST.a+.4,Z+q*1.1,MOST.b-.4,Z+q*1.1,.08);
  podlogi.push({x:(MOST.a+MOST.b)/2,z:Z,a:L/2+.6,b:1.05,c:1,s:0,get y(){return MOST.y+W(kl(MOSTX.x,MOST.a,MOST.b))+ruchMostu(MOSTX.x).y},most:1});
  slowo('el puente','most',MOST.a+8,MOST.y,Z,2.4,MOST.y+1.5);
  for(const f of [.12,.5,.86]){const x=MOST.a+L*f;cele.push({es:'la tabla',pl:'deska',p:V(x,y(x),Z+.3),r:.22,q:V(x,y(x)+.05,Z+.3),dal:9},{es:'la cuerda',pl:'lina',p:V(x+1.2,porecz(x+1.2),Z+1.13),r:.2,q:V(x+1.2,porecz(x+1.2),Z+1.13),dal:9},{es:'el nudo',pl:'węzeł',p:V(x+2,porecz(x+2),Z-1.13),r:.12,q:V(x+2,porecz(x+2),Z-1.13),dal:6})}
}
const DEP=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});DEP.onBeforeCompile=s=>{s.uniforms.uMo=uMo;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+RUCH).replace('#include <begin_vertex>','vec3 transformed=ruszaj(position);')};DEP.customProgramCacheKey=()=>'mostG';
