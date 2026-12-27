/* Maszyna do pisania Luisa: kształt, klawisze, wałek, kartka i czcionki. Nic tu nie wie o grze, więc da się ją obejrzeć na osobnej stronie.
   Układ odniesienia: środek podstawy maszyny, +z w stronę osoby piszącej, metry. To maszyna o dużej czcionce, bo Luis robi na niej napisy do klasy. */
import * as THREE from 'three';
const {PI,sin,cos,min,max,abs,exp,hypot}=Math,mix=(a,b,t)=>a+(b-a)*t,kl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const P0=.020,RZEDY=['1234567890','QWERTYUIOP','ASDFGHJKLÑ','ZXCVBNM,.´'],GORA={',':';','.':':','´':'¨'};
/* kolumna i wiersz na kartce: 6,5 mm i 12,5 mm; w wierszu mieści się 26 znaków */
export const KOL=26,CP=.0065,LP=.0125,ARK={w:.210,h:.297,mg:.0205,gora:.034};
const ROZ=[-.30,-.10,.10,.30],RY=[.100,.088,.076,.064,.052],RZ=[.044,.0665,.089,.1115,.1375];
/* klawisze: znak, co jest na wierzchu, środek, połowa szerokości */
export const KLAW=[];RZEDY.forEach((r,j)=>[...r].forEach((z,i)=>KLAW.push({z,x:(i-4.5+ROZ[j])*P0,y:RY[j],zz:RZ[j],a:.0088})));
KLAW.push({z:'may',x:-4.35*P0,y:RY[4],zz:RZ[4],a:.0115},{z:'¿',x:-3.05*P0,y:RY[4],zz:RZ[4],a:.0088},{z:'¡',x:-2.05*P0,y:RY[4],zz:RZ[4],a:.0088},{z:' ',x:0,y:RY[4]-.002,zz:RZ[4]+.002,a:.0285},{z:'!',x:2.05*P0,y:RY[4],zz:RZ[4],a:.0088},{z:'?',x:3.05*P0,y:RY[4],zz:RZ[4],a:.0088},{z:'<',x:4.35*P0,y:RY[4],zz:RZ[4],a:.0115});
export const WAL={y:.128,z:-.080,r:.020},KD=.17,KS=.44;/* druk na wysokości KD, od KS kartka odchodzi prosto w górę i do tyłu */
const TY=cos(KS),TZ=-sin(KS),SY=WAL.y+WAL.r*sin(KS),SZ=WAL.z+WAL.r*cos(KS),LUK=WAL.r*(KS-KD);
/* punkt kartki: u – ile metrów nad linią druku; n – o ile nad papierem */
export function naKartce(u,n=0){if(u>=LUK)return[SY+TY*(u-LUK)+sin(KS)*n,SZ+TZ*(u-LUK)+cos(KS)*n];const k=max(-1.9,KD+u/WAL.r),r=WAL.r+n;return[WAL.y+r*sin(k),WAL.z+r*cos(k)]}
export const DRUK={y:naKartce(0)[0],z:naKartce(0)[1]};
export const CZCIONKA='"Special Elite","Courier Prime","Courier New",monospace';
const ZN=' abcdefghijklmnñopqrstuvwxyzABCDEFGHIJKLMNÑOPQRSTUVWXYZáéíóúüÁÉÍÓÚÜ0123456789,.;:¿?¡!´¨-"()',AW=1024,AH=1024,KW=64,KH=96;
export const jestZnak=z=>ZN.includes(z);
export function stworzMaszyne({ostro=8}={}){
  const gr=new THREE.Group(),woz=new THREE.Group(),CZOP={x:-.147,y:WAL.y+.022,z:-.082};gr.add(woz);const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_k=new THREE.Color();
  /* jeden obrazek na czcionki, opisy klawiszy i biały punkt dla gładkich części */
  const c=document.createElement('canvas');c.width=AW;c.height=AH;const g=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.anisotropy=ostro;
  const kom=i=>[(i%16)*KW,(i/16|0)*KH],OP0=6*KH,OK=80,op=i=>[(i%12)*OK+0,OP0+(i/12|0)*OK];
  const opisy=[...KLAW.map(k=>k.z==='may'?'may':k.z==='<'?'<':k.z)];
  function rysuj(){g.clearRect(0,0,AW,AH);g.fillStyle='#fff';g.fillRect(960,OP0+300,64,64);g.textAlign='center';g.textBaseline='alphabetic';
    g.font=`78px ${CZCIONKA}`;[...ZN].forEach((z,i)=>{const [x,y]=kom(i);if(z!==' ')g.fillText(z,x+KW/2,y+KH*.72,KW-2)});
    opisy.forEach((z,i)=>{const [x,y]=op(i),X=x+OK/2,Y=y+OK/2;if(z===' ')return;if(z==='may'||z==='<'){g.save();g.translate(X,Y);if(z==='<')g.rotate(-PI/2);g.lineWidth=5;g.strokeStyle='#fff';g.lineJoin='round';g.beginPath();if(z==='<'){g.moveTo(0,-20);g.lineTo(0,20);g.moveTo(-13,-6);g.lineTo(0,-20);g.lineTo(13,-6)}else{g.moveTo(0,-23);g.lineTo(21,0);g.lineTo(9,0);g.lineTo(9,20);g.lineTo(-9,20);g.lineTo(-9,0);g.lineTo(-21,0);g.closePath()}g.stroke();g.restore();return}
      const G=GORA[z];g.font=G?`800 40px "Alegreya Sans",sans-serif`:`800 ${/[¿?¡!]/.test(z)?52:50}px "Alegreya Sans",sans-serif`;if(z==="´"){g.font=`800 78px "Alegreya Sans",sans-serif`;g.fillText("´",X-15,Y+44);g.font=`800 50px "Alegreya Sans",sans-serif`;g.fillText("¨",X+17,Y+28)}else if(G){g.font=`800 54px "Alegreya Sans",sans-serif`;g.fillText(z,X,Y+25);g.font=`800 40px "Alegreya Sans",sans-serif`;g.fillText(G,X,Y-6)}else g.fillText(z,X,Y+17)});t.needsUpdate=true}
  rysuj();if(document.fonts)Promise.all([document.fonts.load(`78px "Special Elite"`,'añ¿é'),document.fonts.load('800 40px "Alegreya Sans"')]).then(rysuj,()=>{});
  const BIALY=[(992)/AW,1-(OP0+332)/AH];
  /* ---------- składanie bryły z kawałków ---------- */
  const zbior=()=>({p:[],n:[],u:[],c:[]});
  function dod(B,geo,kol,x=0,y=0,z=0,rx=0,ry=0,rz=0,uv=null){const G=geo.index?geo.toNonIndexed():geo;_m.compose(V(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),V(1,1,1));G.applyMatrix4(_m);const P=G.attributes.position,N=G.attributes.normal,U=G.attributes.uv,od=B.p.length/3;_k.set(kol);for(let i=0;i<P.count;i++){B.p.push(P.getX(i),P.getY(i),P.getZ(i));B.n.push(N.getX(i),N.getY(i),N.getZ(i));if(uv)B.u.push(mix(uv[0],uv[2],U.getX(i)),mix(uv[1],uv[3],U.getY(i)));else B.u.push(...BIALY);B.c.push(_k.r,_k.g,_k.b)}G.dispose();return[od,P.count]}
  const zrob=(B,m)=>{const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(B.u,2));G.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3));const o=new THREE.Mesh(G,m);o.frustumCulled=false;return o};
  const lak=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55}),met=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.30,metalness:.25}),nap=new THREE.MeshBasicMaterial({map:t,vertexColors:true,transparent:true,alphaTest:.05,depthWrite:false});
  const pud=(a,b,d)=>new THREE.BoxGeometry(a,b,d),wal=(r,R,h,n=20)=>new THREE.CylinderGeometry(r,R,h,n);
  const pudO=(a,b,d,r)=>{const s=new THREE.Shape(),x=a/2-r,y=d/2-r,w=min(r*.6,b*.3);s.moveTo(-x-r+w,-y);s.quadraticCurveTo(-x-r+w,-y-r+w,-x,-y-r+w);s.lineTo(x,-y-r+w);s.quadraticCurveTo(x+r-w,-y-r+w,x+r-w,-y);s.lineTo(x+r-w,y);s.quadraticCurveTo(x+r-w,y+r-w,x,y+r-w);s.lineTo(-x,y+r-w);s.quadraticCurveTo(-x-r+w,y+r-w,-x-r+w,y);const q=new THREE.ExtrudeGeometry(s,{depth:b-2*w,bevelSize:w,bevelThickness:w,bevelSegments:3,curveSegments:8});q.rotateX(-PI/2);q.translate(0,w,0);return q};
  const LA=0x7d9184,LA2=0x63766a,CI=0x25272a,CH=0xc3c6c4,CH2=0x8d9291;
  const A=zbior(),M=zbior();
  /* boki: wysoki tył, spływający przód */
  {const s=new THREE.Shape();s.moveTo(-.150,.004);s.lineTo(.160,.004);s.quadraticCurveTo(.172,.006,.172,.020);s.lineTo(.171,.040);s.quadraticCurveTo(.169,.052,.156,.055);s.lineTo(.060,.098);s.quadraticCurveTo(.040,.113,.014,.114);s.lineTo(-.040,.114);s.lineTo(-.060,.092);s.lineTo(-.140,.092);s.quadraticCurveTo(-.150,.092,-.150,.080);s.closePath();
   for(const e of [-1,1]){const q=new THREE.ExtrudeGeometry(s,{depth:.016,bevelSize:.004,bevelThickness:.004,bevelSegments:3,curveSegments:8});q.rotateY(-PI/2);dod(A,q,LA,e*.131+.008,0,0)}}
  dod(A,pudO(.250,.030,.022,.008),LA,0,.006,.160);dod(A,pud(.250,.010,.330),CI,0,.006,0);
  /* ciemne dno pod klawiszami, schodkami w górę */
  dod(A,pud(.246,.004,.140),0x1b1d1f,0,.040,.088,.50);
  /* pokrywa z półokrągłym wycięciem na dźwigienki */
  {const s=new THREE.Shape(),a=.123;s.moveTo(-a,.038);s.lineTo(-a,-.026);s.quadraticCurveTo(-a,-.034,-a+.008,-.034);s.lineTo(a-.008,-.034);s.quadraticCurveTo(a,-.034,a,-.026);s.lineTo(a,.038);s.lineTo(.066,.038);for(let i=0;i<=24;i++){const k=PI/2-i/24*PI;s.lineTo(sin(k)*.066,.030-cos(k)*.052)}s.lineTo(-.066,.038);s.closePath();const q=new THREE.ExtrudeGeometry(s,{depth:.012,bevelSize:.003,bevelThickness:.003,bevelSegments:2,curveSegments:8});q.rotateX(-PI/2);dod(A,q,LA,0,.100,0,.0)}
  for(const e of [-1,1]){dod(A,wal(.026,.027,.007,30),LA2,e*.092,.118,-.004);dod(M,wal(.008,.009,.004,18),CH2,e*.092,.1235,-.004)}
  dod(A,pud(.246,.070,.020),LA2,0,.060,-.140);dod(A,pud(.240,.020,.090),CI,0,.080,-.090);
  /* koszyk z dźwigienkami czcionek: wachlarz zbiegający się przy wałku */
  dod(A,wal(.064,.064,.006,40),0x191a1c,0,.088,-.026);
  const PIW=V(0,.092,-.034);for(let i=0;i<31;i++){const k=(i/30-.5)*2.72,s=sin(k),d=cos(k);dod(M,pud(.0020,.0026,.040),CH2,PIW.x+s*.034,.0935,PIW.z+d*.034,0,k);dod(M,pud(.0034,.0052,.0060),CH,PIW.x+s*.056,.0950,PIW.z+d*.054,0,k)}
  dod(M,new THREE.TorusGeometry(.0600,.0022,8,40,PI).rotateX(PI/2),CH2,0,.0965,-.034);
  /* prowadnica przy miejscu uderzenia i taśma */
  for(const e of [-1,1]){dod(M,pud(.0024,.026,.0016),CH,e*.0082,DRUK.y-.012,DRUK.z+.0036,-.10);dod(M,pud(.030,.0030,.0016),CH2,e*.026,DRUK.y-.0125,DRUK.z+.0030,-.10)}
  const stoi=zrob(A,lak),stoiM=zrob(M,met);gr.add(stoi,stoiM);
  const tasma=new THREE.Mesh(pud(.052,.0105,.0008),new THREE.MeshStandardMaterial({color:0x1d1b20,roughness:.9}));tasma.position.set(0,DRUK.y-.0135,DRUK.z+.0020);tasma.rotation.x=-.12;gr.add(tasma);
  const pal=new THREE.Group();
  /* wózek: wałek, gałki, dźwignia nowego wiersza */
  {const B=zbior(),C=zbior(),X=PI/2;dod(B,wal(WAL.r,WAL.r,.232,40),0x232326,0,WAL.y,WAL.z,0,0,X);for(const e of [-1,1]){dod(C,wal(.0065,.0065,.024,16),CH,e*.126,WAL.y,WAL.z,0,0,X);dod(B,wal(.0185,.0185,.017,30),0x2c2a2a,e*.143,WAL.y,WAL.z,0,0,X);for(let i=0;i<18;i++){const k=i/18*2*PI;dod(B,pud(.0165,.0024,.0024),0x3c3a39,e*.143,WAL.y+sin(k)*.0186,WAL.z+cos(k)*.0186,-k)}dod(B,pudO(.012,.040,.056,.005),LA,e*.121,WAL.y-.030,WAL.z)}
   dod(C,pud(.250,.0050,.0120),CH2,0,.1035,-.052);dod(C,pud(.236,.0022,.0060),CH,0,WAL.y+.0235,WAL.z-.0065,-.5);
   woz.add(zrob(B,lak),zrob(C,met));
   /* dźwignia obraca się na czopie z tyłu; pchnięta w prawo podnosi papier o wiersz i zabiera ze sobą wózek */
   const D=zbior();dod(D,pud(.0050,.0050,.060),CH,-.003,-.002,.030,.06,.08);dod(D,pudO(.0135,.0056,.038,.005),CH,-.0075,-.0030,.072,.06,.08);dod(D,wal(.0075,.0075,.006,18),CH2);pal.position.set(CZOP.x,CZOP.y,CZOP.z);pal.add(zrob(D,met));woz.add(pal)}
  /* ---------- klawisze: jedna bryła, wciśnięty klawisz przesuwa swoje punkty ---------- */
  const KB=zbior(),KN=zbior(),zak=[];
  for(const [i,k] of KLAW.entries()){const sp=k.z===' ',sz=k.z==='may'||k.z==='<',a=k.a,od=KB.p.length/3;
    if(sp){dod(KB,pudO(a*2,.0062,.0135,.0055),0xe9e0cb,k.x,k.y-.003,k.zz);for(const e of [-1,1])dod(KB,pud(.0022,.022,.0022),CH2,k.x+e*.019,k.y-.014,k.zz-.002)}
    else{if(sz)dod(KB,pudO(a*2+.0014,.0036,.0178,.0070),CH2,k.x,k.y-.0032,k.zz),dod(KB,pudO(a*2-.0018,.0040,.0150,.0060),0xb9bfae,k.x,k.y-.0026,k.zz);
      else{dod(KB,wal(a,a,.0030,28),CH,k.x,k.y-.0016,k.zz,.22);dod(KB,wal(a-.0015,a-.0010,.0032,28),0xefe6d2,k.x,k.y-.0008,k.zz,.22)}
      dod(KB,pud(.0020,.020,.0024),CH2,k.x,k.y-.013,k.zz-.003)}
    const b=KB.p.length/3-od;let n=null;if(!sp){const [x,y]=op(i),s=sz?.0150:.0158;n=dod(KN,new THREE.PlaneGeometry(s,s).rotateX(-PI/2),0x26231f,k.x,k.y+(sz?.0018:.0012),k.zz,sz?0:.22,0,0,[x/AW,1-(y+OK)/AH,(x+OK)/AW,1-y/AH])}
    zak.push({od,b,n,d:0,cel:0,v:0})}
  const kb=zrob(KB,lak),kn=zrob(KN,nap);kn.renderOrder=3;gr.add(kb,kn);const pK=kb.geometry.attributes.position,pN=kn.geometry.attributes.position;pK.setUsage(THREE.DynamicDrawUsage);pN.setUsage(THREE.DynamicDrawUsage);
  function przesun(z,d){const r=d-z.d;z.d=d;for(let i=z.od;i<z.od+z.b;i++)pK.array[i*3+1]-=r;pK.needsUpdate=true;if(z.n){for(let i=z.n[0];i<z.n[0]+z.n[1];i++)pN.array[i*3+1]-=r;pN.needsUpdate=true}}
  /* ---------- kartka: pas papieru wygięty na wałku; wyc: o ile już wyciągnięta ---------- */
  const NS=30,ark=new THREE.BufferGeometry(),pa=new Float32Array((NS+1)*2*3),na=new Float32Array((NS+1)*2*3),ua=new Float32Array((NS+1)*2*2),ix=[];for(let i=0;i<NS;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}ark.setAttribute('position',new THREE.BufferAttribute(pa,3).setUsage(THREE.DynamicDrawUsage));ark.setAttribute('normal',new THREE.BufferAttribute(na,3));ark.setAttribute('uv',new THREE.BufferAttribute(ua,2));ark.setIndex(ix);
  const pap=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#f6efdd';g.fillRect(0,0,256,256);for(let i=0;i<900;i++){g.fillStyle=`rgba(${i%3?120:255},${i%3?96:250},${i%3?60:235},${.03+Math.random()*.05})`;g.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*5,1)}const q=new THREE.CanvasTexture(c);q.colorSpace=THREE.SRGBColorSpace;q.anisotropy=ostro;return q})();
  const mArk=new THREE.MeshStandardMaterial({map:pap,roughness:.95,side:THREE.DoubleSide}),kartka=new THREE.Mesh(ark,mArk);kartka.frustumCulled=false;woz.add(kartka);
  /* ---------- odbite litery: każda to mały kwadrat na papierze ---------- */
  const NL=420,lg=new THREE.BufferGeometry(),lp=new Float32Array(NL*8*3),lu=new Float32Array(NL*8*2),lc=new Float32Array(NL*8*3),li=[];for(let i=0;i<NL;i++)for(let j=0;j<3;j++){const a=i*8+j*2;li.push(a,a+1,a+2,a+1,a+3,a+2)};for(const [n,a,s] of [['position',lp,3],['uv',lu,2],['color',lc,3]])lg.setAttribute(n,new THREE.BufferAttribute(a,s).setUsage(THREE.DynamicDrawUsage));lg.setIndex(li);
  const litery=new THREE.Mesh(lg,nap);litery.frustumCulled=false;litery.renderOrder=2;woz.add(litery);
  /* biały pasek korekty i kreska w miejscu, w które trafi następna litera */
  const mBi=new THREE.MeshBasicMaterial({color:0xfbf0da}),paski=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),mBi,24);paski.frustumCulled=false;paski.count=0;woz.add(paski);
  const zn=new THREE.Mesh(new THREE.PlaneGeometry(CP*.86,.0011),new THREE.MeshBasicMaterial({color:0xa43a22,transparent:true,opacity:.75}));zn.renderOrder=4;gr.add(zn);
  /* kółka ołówkiem: wstęga na papierze, dwa niedomknięte okrążenia, jak ręką */
  const NO=6,PO=46,og=new THREE.BufferGeometry(),op_=new Float32Array(NO*PO*2*3),oi=[];for(let i=0;i<NO;i++)for(let j=0;j<PO-1;j++){const a=(i*PO+j)*2;oi.push(a,a+1,a+2,a+1,a+3,a+2)}og.setAttribute('position',new THREE.BufferAttribute(op_,3).setUsage(THREE.DynamicDrawUsage));og.setIndex(oi);og.setDrawRange(0,0);
  const kola=new THREE.Mesh(og,new THREE.MeshBasicMaterial({color:0xb0402c,transparent:true,opacity:.82,side:THREE.DoubleSide,depthWrite:false}));kola.frustumCulled=false;kola.renderOrder=3;woz.add(kola);
  /* cztery ruchome dźwigienki */
  const dzw=[0,1,2,3].map(()=>{const o=new THREE.Mesh(pud(.0026,.0034,1),met.clone());o.material.vertexColors=false;o.material.color.set(CH);const gl=new THREE.Mesh(pud(.0062,.0085,.0050),o.material);o.visible=gl.visible=false;gr.add(o,gl);return{o,gl,t:9,k:0}});let nd=0;
  const LX=k=>-KOL*CP/2+(k+.5)*CP;
  const s={gr,woz,KLAW,x:LX(0)*-1,cx:-LX(0),wier:0,cw:0,wyc:0,cwyc:0,uklad:[],jasno:1};
  /* uklad: [{z, r, k, jit}], r – wiersz, k – kolumna */
  s.pisz=(l,r,k)=>{s.uklad=l;s.r=r;s.k=k;s.brud=1};
  s.doKol=k=>{s.cx=-LX(k)};s.doWiersza=r=>{s.cw=r};
  const los=(a,b)=>{const x=sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)};
  function skladaj(){const w=s.wier,wy=s.wyc,gora=w*LP+ARK.gora+wy,dol=max(gora-ARK.h,-.052+wy*.0),oy=[];
    for(let i=0;i<=NS;i++){const f=i/NS,u=i<14?mix(dol,LUK+.002,f/(14/NS)):mix(LUK+.002,max(gora,LUK+.004),(f-14/NS)/(1-14/NS)),[y,z]=naKartce(u,.0004),[y2,z2]=naKartce(u,1.0004);for(let e=0;e<2;e++){const j=(i*2+e)*3;pa[j]=(e-.5)*ARK.w;pa[j+1]=y;pa[j+2]=z;na[j]=0;na[j+1]=y2-y;na[j+2]=z2-z;ua[(i*2+e)*2]=.05+e*.9;ua[(i*2+e)*2+1]=.03+(u-gora+ARK.h)/ARK.h*.94}}
    ark.attributes.position.needsUpdate=ark.attributes.normal.needsUpdate=ark.attributes.uv.needsUpdate=true;
    let n=0;_k.set(0x1f1c22);const qh=KH/78*.0112,qw=KW/78*.0112;for(const q of s.uklad){if(q.z===' '||n>=NL)continue;const i=ZN.indexOf(q.z);if(i<0)continue;const [a,b]=kom(i),j=q.n??(q.r*31+q.k),dx=(los(j,1)-.5)*.0005,du=(los(j,2)-.5)*.0009,x=LX(q.k)+dx,u0=(w-q.r)*LP+wy+du-qh*.30,u1=u0+qh;if(u0<-.03)continue;const g0=.72+.28*los(j,3);
      for(let e=0;e<8;e++){const f=(e>>1)/3,[y,z]=naKartce(mix(u0,u1,f),.0008),p=(n*8+e)*3;lp[p]=x+(e%2-.5)*qw;lp[p+1]=y;lp[p+2]=z;lu[(n*8+e)*2]=(a+(e%2)*KW)/AW;lu[(n*8+e)*2+1]=1-(b+(1-f)*KH)/AH;const v=mix(.62,1,1-g0);lc[p]=_k.r*3*(1-g0)+_k.r;lc[p+1]=_k.g*3*(1-g0)+_k.g;lc[p+2]=_k.b*3*(1-g0)+_k.b}n++}
    lg.setDrawRange(0,n*18);for(const a of ['position','uv','color'])lg.attributes[a].needsUpdate=true;
    let m=0;for(const q of s.pas||[]){if(m>=24)break;const u=(w-q.r)*LP+wy+LP*.18,[y,z]=naKartce(u,.0006);_m.compose(V(LX(q.k),y,z),_q.setFromEuler(_e.set(u>LUK?-KS:-(KD+u/WAL.r),0,(los(q.k,q.r)-.5)*.10)),V(CP*1.02,LP*.80,1));paski.setMatrixAt(m++,_m)}paski.count=m;paski.instanceMatrix.needsUpdate=true;
    let o=0;for(const q of s.kola||[]){if(o>=NO)break;const xa=LX(q.k0)-CP*.9,xb=LX(q.k1)+CP*.9,cx=(xa+xb)/2,rx=(xb-xa)/2,cu=(w-q.r)*LP+wy+.0024,ry=LP*.56,f0=los(q.k0,q.r)*2;if(cu+ry<-.02)continue;for(let j=0;j<PO;j++){const f=j/(PO-1),a=2.4+f0*.3+f*PI*2*1.16,p=1+.05*sin(a*2+f0*3)+(f-.5)*.09,ca=cos(a),sa=sin(a);for(let e=0;e<2;e++){const g=(e-.5)*(.0009+.0005*sin(f*PI)),[y,z]=naKartce(cu+sa*(ry*p+g),.0010),n=((o*PO+j)*2+e)*3;op_[n]=cx+ca*(rx*p+g);op_[n+1]=y;op_[n+2]=z}}o++}og.setDrawRange(0,o*(PO-1)*6);og.attributes.position.needsUpdate=true}
  /* uderzenie: dźwigienka leci do wałka i wraca */
  s.uderz=i=>{const k=KLAW[i],d=dzw[nd++%4];d.t=0;d.k=kl(k.x/.10,-1,1)*1.25;s.tas=1};
  s.wcis=(i,n)=>{if(zak[i])zak[i].cel=n?1:0};
  s.tyk=dt=>{for(const z of zak)if(z.cel!==z.d/.0062){const c=z.cel*.0062,v=dt*(z.cel?.16:.085);przesun(z,abs(c-z.d)<v?c:z.d+Math.sign(c-z.d)*v)}
    const x0=s.x,w0=s.wier,y0=s.wyc;s.x+=(s.cx-s.x)*(1-exp(-dt*(abs(s.cx-s.x)>.02?11:38)));if(abs(s.cx-s.x)<1e-5)s.x=s.cx;woz.position.x=s.x;s.wier+=(s.cw-s.wier)*(1-exp(-dt*16));if(abs(s.cw-s.wier)<1e-3)s.wier=s.cw;s.wyc+=(s.cwyc-s.wyc)*(1-exp(-dt*14));if(abs(s.cwyc-s.wyc)<1e-4)s.wyc=s.cwyc;if(s.brud||w0!==s.wier||y0!==s.wyc){s.brud=0;skladaj()}
    s.tas=max(0,(s.tas||0)-dt*9);tasma.position.y=DRUK.y-.0135+min(1,s.tas*1.6)*.011;zn.visible=!s.bezZnaku;{const [y,z]=naKartce(-.0045,.0012);zn.position.set(0,y,z);zn.rotation.x=-(KD-.0045/WAL.r)}
    for(const d of dzw){d.t+=dt;const T=.115,on=d.t<T;d.o.visible=d.gl.visible=on;if(!on)continue;const f=d.t<T*.42?d.t/(T*.42):1-(d.t-T*.42)/(T*.58),e=f*f*(3-2*f),x=mix(sin(d.k)*.056,0,e),z=mix(PIW.z+cos(d.k)*.054,DRUK.z+.004,e),y=mix(.097,DRUK.y,e)+sin(e*PI)*.018,a=sin(d.k)*.014*(1-e*.4),b=PIW.z+cos(d.k)*.014,ln=hypot(x-a,y-.094,z-b);d.o.position.set((x+a)/2,(y+.094)/2,(z+b)/2);d.o.scale.z=ln;d.o.lookAt(gr.localToWorld(V(x,y,z)));d.gl.position.set(x,y,z);d.gl.rotation.set(-e*1.3,d.k*(1-e),0)}};
  /* dźwignia: kąt k; gdzie jest jej skrzydełko (w układzie maszyny) */
  s.palka=k=>{pal.rotation.y=k};s.skrzydelko=(k=pal.rotation.y)=>[s.x+CZOP.x+sin(k)*.072-cos(k)*.0075,CZOP.y-.003,CZOP.z+cos(k)*.072+sin(k)*.0075];
  s.zwolnij=()=>{gr.removeFromParent();gr.traverse(o=>{o.geometry?.dispose()});t.dispose();pap.dispose()};
  s.LX=LX;s.czcionki=rysuj;return s}
/* ta sama maszyna w malowanym świecie: mniej szczegółów, odrobinę mniejsza, żeby schowała się w ostrej */
export function maszynaNaBiurko({daj,klocek,walec}){const LA=0x7d9184,CI=0x25272a;daj('gladki',klocek(.27,.090,.150),0,.052,-.070,0,0,0,LA);daj('gladki',klocek(.262,.030,.170),0,.022,.075,0,0,0,LA);for(const e of [-1,1])daj('gladki',klocek(.016,.050,.150),e*.130,.050,.066,0,.34,0,LA);daj('gladki',klocek(.236,.012,.130),0,.052,.085,0,.50,0,CI);
  for(let j=0;j<4;j++)for(let i=0;i<10;i++)daj('kolor',walec(.0080,.0080,.004,8),(i-4.5+ROZ[j])*P0,RY[j]-.006,RZ[j],0,.2,0,0xefe6d2);daj('kolor',klocek(.054,.005,.011),0,RY[4]-.008,RZ[4],0,0,0,0xe9e0cb);
  daj('gladki',walec(.019,.019,.226,16).rotateZ(PI/2),0,WAL.y,WAL.z,0,0,0,0x232326);for(const e of [-1,1])daj('gladki',walec(.0175,.0175,.014,14).rotateZ(PI/2),e*.140,WAL.y,WAL.z,0,0,0,0x2c2a2a);daj('kolor',klocek(.200,.150,.0015),0,WAL.y+.080,WAL.z-.022,0,-KS,0,0xf6efdd)}
