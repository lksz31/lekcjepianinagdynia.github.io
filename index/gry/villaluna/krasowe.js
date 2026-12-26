/* Teren krasowy: jezioro z rozlewiskiem, strumyk, jaskinia z naciekami i wodospad. Rzeźbę liczą kras.js i kras-uklad.js, tu powstaje wszystko, co na niej stoi.
   Budowa idzie w układzie jeziora (kras-uklad.js) i w całości trafia na mapę przez kras-plac.js; to, co eksportowane dla świata, bierze współrzędne mapy.
   Losowania mają własne ziarno, żeby reszta wsi została na swoim miejscu. */
import * as X from './silnik.js';
import {podloga} from './swiat.js';
import * as W from './swiat.js';
import {DX,DZ,ziemia,ziemiaD,odDrogi,scena,cele,przeszkody,sciany,lampy,uKrasu} from './kras-plac.js';
import {KRAS,PROGI,strumyk,lustroS,osJaskini,szerJaskini,dnoJaskini,jezD,bagD,zrodloD,lejD,extJ,JEZP,jezP,GAL,KOM,wnJ,KONIEC,konJ,GATERY} from './kras-uklad.js';
import {KRAS as NA_MAPIE,odplyw,zWodosp,WYP,nadJaskinia,polkaD,POLKA} from './kras.js';
import {gatera,szczeliny} from './gateras.js';
import {sl,postaw} from './slowa.js';
import {zyly} from './zyly.js';
import {SOPLE,mokraSkala,goteo} from './goteo.js';
import {BOCA,przySimie,podziemie,SPADA,RZEKA_P,POZ,SIMA} from './pozo-uklad.js';
import {podziemia,dzwig} from './pozo.js';
const {THREE,V,kl,gl,mix,rng,fbm,w,tu,macierz,daj,grupa,klocek,walec,slowo,mat,czas,wiatrU,wstrzyk,dotyk,srodekRzeki,lustroRzeki,spokojnie}=X,{sin,cos,PI,abs,hypot,min,max}=Math;
const X0=X.KRAWEDZ[0]-DX,X1=KONIEC,szum=(x,y,z)=>fbm(x/60+3+z/140,y/60+z/60+5,14,3,71)-.5;
/* ---------- jaskinia: sklepienie nad korytarzem, a nad nim zwykła łąka ---------- */
export const polW=x=>szerJaskini(x)+.9,polP=x=>polW(x)+extJ(x),wysJ=x=>(3.1+3.2*Math.exp(-Math.pow((x-73)/4.6,2))+.35*sin(x*.9)+.5*gl(66,64,x)+.24*extJ(x))*Math.pow(konJ(x),.7);
/* wysokość łąki nad jaskinią; null poza nią */
export function dachK(x,z){return x<X.KRAWEDZ[0]-.05||x>X.KRAWEDZ[1]+.05||!nadJaskinia(x,z)?null:W.ziemiaD(x,z)}
const glab=x=>gl(64,69.5,x); // 0 przy wyjściu, 1 w środku
export function barwaKrasu(x,z,y,k,wn){const [pol,yp]=polkaD(x,z);if(pol<1.4&&abs(y-yp)<.6)k.lerp(new THREE.Color(.78,.70,.58),gl(1.3,.5,pol+(fbm(x/8,z/8,12,2,92)-.5)*.6)*.7);x-=DX;z-=DZ;
  if(wn){const n=fbm(x/12+4,z/12+2,16,3,93);k.setRGB(.86,.78,.66).lerp(new THREE.Color(.58,.40,.27),gl(.45,.72,n)*.8);k.multiplyScalar((1-.34*glab(x))*(.82+.34*fbm(x/5,z/5,14,2,94)));return}
  const j=jezD(x,z),b=bagD(x,z),s=x>46&&x<64?abs(z-strumyk(x))-2:9,zr=zrodloD(x,z)[0]-1.6,d=min(j,b,s,zr);
  if(d<1.3){const u=gl(1.3,-.2,d+(fbm(x/20+1,z/20+1,14,2,91)-.5)*1.4);const bl=b<.6&&b<s;k.lerp(new THREE.Color(...(bl?y>KRAS.woda?[.48,.53,.25]:[.46,.45,.28]:[.60,.52,.38])),u*.92);if(j<-1)k.lerp(new THREE.Color(.30,.34,.24),gl(-1,-4,j));if(b<.6&&y<KRAS.woda)k.lerp(new THREE.Color(.36,.40,.24),gl(.6,-1.5,b)*.6)}
  // ściany leja: jasny wapień; dno: naniesiony żwir i glina
  const [q,po]=lejD(x,z);if(q<1.5){const u=gl(1.45,1.0,q)*(1-po);k.lerp(new THREE.Color(1.12,1.08,1.0),u);const n=fbm(x/10,z/10,18,3,97);k.lerp(new THREE.Color(.74,.62,.46).multiplyScalar(.75+.5*n),gl(.22,-.02,q)*.9)}
  for(const [a,c,r] of KRAS.leje){const e=hypot(x-a,z-c)/r;if(e<.5)k.lerp(new THREE.Color(.66,.60,.42),gl(.42,.1,e)*.7)}
}
/* bryła wapienia: nieregularna, jasnoszara, z rowkami wymytymi przez deszcz */
export function glaz(r,x,y,z,s,kol=0xd8d2c2,sp=.75,kr=1,mt='skala'){const g=new THREE.IcosahedronGeometry(s,s>.7?3:2),p=g.attributes.position,f=r()*9;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),n=1+.20*sin(a/s*2.3+f)*cos(c/s*2.1+f)+.10*sin(b/s*4+f*2)-kr*.07*Math.pow(abs(sin(a/s*5.5+f)),6)*max(0,b/s+.4);p.setXYZ(i,a*n,b*n*sp,c*n)}g.computeVertexNormals();daj(mt,g,x,y,z,mt==='teren'?0:r()*6,0,0,new THREE.Color(kol).multiplyScalar(.82+r()*.3))}
function siatka(P,n,m,kol,uv=.22,dziura){ // P(i,j) → punkt; kol(i,j) → kolor; dziura(środek oczka) → bez oczka
  const g=new THREE.BufferGeometry(),p=[],k=[],u=[],ix=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=P(i,j),c=kol(i,j,a);p.push(a.x,a.y,a.z);k.push(c.r,c.g,c.b);u.push(a.x*uv,a.z*uv);if(i<n&&j<m){const q=j*(n+1)+i;if(dziura){const b=P(i+1,j+1);if(dziura((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2))continue}ix.push(q,q+n+1,q+1,q+n+1,q+n+2,q+1)}}
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(k,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g}
const dodaj=(g,m,cien=1)=>{const q=new THREE.Mesh(g,m);q.receiveShadow=true;q.castShadow=!!cien;scena.add(q);return q};
/* punkt na ścianie albo sklepieniu; a: 0 – strona strumyka, π/2 – strop, π – strona przeciwna */
export const scianaJ=(x,a)=>{const w=polW(x),e=extJ(x),o=osJaskini(x),c=cos(a),s=max(0,sin(a)),n=1+szum(x*2.2,s*9,c*9+x)*.36,z=o+(c>0?c*(w*n+e*(1+(n-1)*.35)):c*w*n),X=x+(szum(c*12,x*2,s*12))*.7*gl(X0,X0+1.5,x)*gl(X1,X1-1.5,x);let y=dnoJaskini(x)-.75+Math.pow(s,.72)*(wysJ(x)+.75)*n;
  // wielka sala jest wysoka, ale nad nią zawsze zostaje kawał skały
  if(e>.05){const m=ziemiaD(X,z)-.9;if(y>m-1)y=m-Math.exp(-(y-m+1))}return V(X,y,z)};
/* komora z kryształami: x od lewej do prawej, a jak wyżej */
export const scianaK=(x,a)=>{const u=kl((x-KOM.x)/KOM.a,-1,1),q=Math.sqrt(1-u*u),c=cos(a),s=max(0,sin(a)),n=1+szum(x*2.6,s*8+3,c*7-x)*.34;return V(x,dnoJaskini(x)-.5+Math.pow(s,.75)*(KOM.wys*Math.pow(q,.7)+.5)*n,KOM.z+c*(KOM.b*q*n+.02))};
/* kąt, przy którym ściana sięga wysokości y; st: 1 strona strumyka, −1 przeciwna */
export const katNaY=(P,x,y,st=1)=>{let a=0,b=1.45;for(let i=0;i<18;i++){const m=(a+b)/2;P(x,st>0?m:PI-m).y<y?a=m:b=m}return st>0?a:PI-a};
/* korytarz do komory z kryształami: przekrój jak brama, oś łamana z kras.js */
const GY=()=>dnoJaskini(70.6)+.30,osG=t=>{const l=GAL.os,q=kl(t,0,.9999)*(l.length-1),i=q|0,f=q-i,P=k=>l[max(0,min(l.length-1,k))],[a,b,c,d]=[P(i-1),P(i),P(i+1),P(i+2)],m=k=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f);return[m(0),m(1)]};
/* otwory: 0 – w tylnej ścianie sali, 1 – w ścianie komory; prawda, jeśli punkt leży w świetle korytarza */
const LUK=1.55,WYS=2.35,wOtworze=k=>(x,y,z)=>{if(k?z>KOM.z-1:z<75)return false;const [cx]=k?GAL.os.at(-1):GAL.os[1],u=(x-cx)/(LUK*1.16),v=(y-GY())/(WYS*1.12);return v<1&&u*u+max(0,v)*max(0,v)<1};
const chodnik=(x,z)=>x>67.9&&x<72.6&&z>64&&z<79&&abs(x-mix(69.6,71.3,gl(72,77,z)))<.95;
function sala(r,K,K2){const kol=(p,m=1)=>K.clone().lerp(K2,kl(.5+szum(p.x*1.5,p.y*5,p.z*1.5)*2)).multiplyScalar(m*(.62+.4*fbm(p.x/20,p.y/9+p.z/30,10,2,17)));
  // komora: ściany i strop
  const n=dotyk?30:46,m=dotyk?20:30,xk=i=>KOM.x-cos(PI*i/n)*KOM.a;dodaj(siatka((i,j)=>scianaK(xk(i),PI*(j/m-.09*sin(j/m*2*PI))),n,m,(i,j,p)=>kol(p),.3,wOtworze(1)),mat.mokra);
  // korytarz: na obu końcach rozchyla się i siada na ścianie, więc nie widać krawędzi otworu
  const T=dotyk?14:22,A=dotyk?14:20,y0=GY();dodaj(siatka((i,j)=>{const a=PI*j/A,t=(i-1)/(T-2),e=i===0?0:i===T?1:-1,[x,z]=osG(kl(t*.55+.26,0,1)),[x2,z2]=osG(kl(t*.55+.31,0,1)),h=hypot(x2-x,z2-z)||1,u=(z2-z)/h,v=-(x2-x)/h,g=1+szum(z*2+a*3,a*5,x)*.30,k=(e<0?1:1.42)*g,X=cos(a)*LUK*k,Y=y0-.45+Math.pow(sin(a),.8)*(WYS+.45)*k;
    if(e<0)return V(x+u*X,Y,z+v*X);const P=e?scianaK:scianaJ,cx=(e?GAL.os.at(-1):GAL.os[1])[0]+X,q=P(cx,katNaY(P,cx,Y,e?-1:1));return V(cx,Y,q.z+(e?.05:-.05))},T,A,(i,j,p)=>kol(p,i===0||i===T?1:.8),.3),mat.mokra);
  // niewidzialne ściany: wzdłuż prawdziwych, z przerwami przy korytarzu
  const mur=(l,yy=-6.2)=>{for(let i=1;i<l.length;i++)if(l[i-1]&&l[i])sciany.push({x1:l[i-1][0],z1:l[i-1][1],x2:l[i][0],z2:l[i][1],r:.12,yy,yr:2.6})};
  const brz={};const przerwa=(l,k)=>{const a=l.indexOf(null);brz[k]=[l[a-1],l[l.lastIndexOf(null)+1]]};
  {const l=[];for(let x=66;x<=80;x+=.35){const y=dnoJaskini(x)+1.1,p=scianaJ(x,katNaY(scianaJ,x,y)),q=scianaJ(x+.1,katNaY(scianaJ,x+.1,y)),u=q.x-p.x,v=q.z-p.z,h=hypot(u,v)||1;l.push(abs(x-GAL.os[1][0])<1.25?null:[p.x+v/h*.22*(u>0?1:-1),p.z-abs(u)/h*.22])}mur(l);przerwa(l,'s')}
  const kon=[];for(const st of [-1,1]){const l=[];for(let i=0;i<=26;i++){const x=KOM.x-cos(PI*i/26)*(KOM.a-.25),p=scianaK(x,katNaY(scianaK,x,min(-5.2,scianaK(x,PI/2).y-.1),st)),u=(x-KOM.x)/KOM.a;l.push(st<0&&abs(x-GAL.os.at(-1)[0])<1.25?null:[p.x-u*.2,p.z-st*.22])}mur(l);kon.push(l[0],l[26]);if(st<0)przerwa(l,'k')}mur([kon[0],kon[2]]);mur([kon[1],kon[3]]);
  for(const st of [-1,1]){const l=[];for(let i=0;i<=10;i++){const t=i/10*.57+.24,[x,z]=osG(t),[x2,z2]=osG(t+.03),h=hypot(x2-x,z2-z)||1;l.push([x+(z2-z)/h*st*1.22,z-(x2-x)/h*st*1.22])}mur([brz.s[st<0?0:1],...l,brz.k[st<0?0:1]])}
  // jezioro, rynna do strumyka i woda, która spływa ze szczeliny w ścianie: to strumyk z lasu
  tafla((x,z)=>jezP(x,z)<1.1&&wnJ(x,z)<.7,JEZP.y,69,80,68,79,.35,mat.podziemne);
  {const l=[];for(let z=70.9;z>65.2;z-=.4)l.push([73.3+.35*sin(z*1.3),mix(-6.70,JEZP.y-.03,gl(65.4,70.0,z)),z,.62]);tasma(l,mat.strumyk)}
  const [dx,dz]=JEZP.dop,yy=-3.3,p=scianaJ(dx,katNaY(scianaJ,dx,yy)),dl=hypot(JEZP.x-p.x,JEZP.z-p.z),u=(JEZP.x-p.x)/dl,v=(JEZP.z-p.z)/dl;WLOT.set(p.x+u*.3+DX,JEZP.y,p.z+v*.3+DZ);
  opad(p.x-u*.25,yy,JEZP.y+.02,p.z-v*.25,.55,.5,dotyk?10:16,u,v,mat.sacz);{// ciemna szczelina pod okapem skalnym; skały siedzą głęboko w ścianie, wystają tylko ich brzegi
    const K0=[0x9c7a5a,0x8a6c52,0xa88866];for(const [a,b,s,g] of [[-.55,.74,.72,.42],[.35,.80,.80,.46],[1.05,.45,.62,.34],[-1.12,.22,.66,.36],[1.22,-.25,.55,.30],[-1.02,-.42,.58,.32],[.86,-.78,.46,.24],[-.70,-.95,.40,.20],[.02,.52,.52,.20]])glaz(r,p.x-v*a-u*g,yy+b,p.z+u*a-v*g,s,K0[(r()*3)|0],.62,1.6);
    {const g=new THREE.SphereGeometry(1,16,10);g.scale(.74,.34,.16);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x040405}));m.position.set(p.x-u*.02,yy+.06,p.z-v*.02);m.rotation.y=Math.atan2(u,v);scena.add(m)}
    // naciek pod szczeliną: woda zostawia na ścianie jasne żebra
    for(let i=0;i<7;i++){const a=(i-3)*.20+(r()-.5)*.1,y=yy-.7-r()*.4,q=scianaJ(dx-v*a,katNaY(scianaJ,dx-v*a,y-.6)),h=1.2+r()*1.1;w(macierz(q.x,y-h*.45,q.z,0),()=>{const g=new THREE.CylinderGeometry(.10+r()*.05,.17+r()*.08,h,8,3);daj('mokra',g,0,0,0,r()*3,0,0,0xb8ac98)})}}
  // skały przy wejściu do korytarza i na brzegu
  for(const [x,z,s] of [[69.55,75.9,.62],[73.2,77.3,.55],[69.1,74.7,.34],[73.9,76.8,.30],[70.9,69.6,.42],[70.6,71.4,.26],[77.0,70.3,.55],[74.9,69.2,.36],[67.8,68.9,.7],[67.9,66.9,.45]]){const y=ziemia(x,z);glaz(r,x,y+s*.15,z,s,0xb0a088,.8);if(s>.33)przeszkody.push({x,z,r:s*.85,y})}
  // kamienie, po których przechodzi się strumyk suchą nogą
  for(const [x,d] of [[69.5,-.62],[69.7,.08],[69.45,.72]]){const z=strumyk(x)+d,y=lustroS(x)+.10;w(macierz(x,y-.16,z,r()*6),()=>daj('mokra',new THREE.CylinderGeometry(.27+r()*.05,.36,.34,9,2),0,0,0,0,(r()-.5)*.05,0,0xb0a48e));podloga(x,y,z,.62,.70)}
  // komora: kryształy górskie i ametysty wyrastają pękami z jednego miejsca w skale, najdłuższe w środku; z podłogi gipsowe igły
  const pek=(x,a,f,R)=>{const p=scianaK(x,a),q=scianaK(x,a+.03),e=scianaK(x+.05,a),n=q.sub(p).cross(e.sub(p)).normalize(),c=V(KOM.x,-3.6,KOM.z).sub(p);if(n.dot(c)<0)n.negate();const t1=V(0,1,0).cross(n).normalize(),t2=n.clone().cross(t1),up=V(0,1,0);glaz(r,p.x-n.x*R*.45,p.y-n.y*R*.45,p.z-n.z*R*.45,R*.95,f?0x5a4660:0x8a8078,.9);
    for(let i=0;i<(dotyk?22:40);i++){const k=r()*6.283,d=Math.sqrt(i/40),h=R*(1.15-.75*d)*(.55+r()*.6),s0=R*(.085+.05*r())*(1.15-.5*d),D=n.clone().addScaledVector(t1,cos(k)*d*1.15+(r()-.5)*.3).addScaledVector(t2,sin(k)*d*1.15+(r()-.5)*.3).normalize(),o=p.clone().addScaledVector(t1,cos(k)*d*R*.62).addScaledVector(t2,sin(k)*d*R*.62).addScaledVector(n,R*.12*(1-d)),m=f?'ametyst':'kwarc',col=new THREE.Color(f?[0x8a55d0,0x6a38b4,0xb48cf0][i%3]:[0xe4eef4,0xc4d8e4,0xf0e8f4][i%3]).multiplyScalar(.6+r()*.4);
      w(new THREE.Matrix4().compose(o,new THREE.Quaternion().setFromUnitVectors(up,D),V(1,1,1)),()=>{daj(m,new THREE.CylinderGeometry(s0*.92,s0,h,6).toNonIndexed(),0,h/2-R*.1,0,r()*3,0,0,col);daj(m,new THREE.ConeGeometry(s0*.92,s0*2,6).toNonIndexed(),0,h-R*.1+s0,0,0,0,0,col)})}return p.addScaledVector(n,R*.4)};
  let ge=null,am=null;[[68.7,2.35,0,.42],[69.6,.62,1,.55],[72.6,.50,1,.72],[74.6,.85,0,.55],[75.6,2.2,1,.40],[74.6,2.6,0,.36],[71.2,1.05,0,.62],[70.3,1.8,1,.36],[73.3,1.5,0,.40]].forEach(([x,a,f,R],g)=>{const p=pek(x,a,f,R);if(g===2)am=p;if(g===6)ge=p});
  for(const [x,z] of [[69.0,89.0],[74.6,86.2],[72.6,90.2],[70.2,85.4]]){const y=ziemia(x,z);for(let i=0;i<7;i++){const f=r()*6.283,h=.25+r()*r()*1.1,s=.03+h*.05;w(macierz(x+cos(f)*r()*.35,y-.06,z+sin(f)*r()*.35,f,.15+r()*.45),()=>{daj('kwarc',new THREE.CylinderGeometry(s*.8,s,h,5).toNonIndexed(),0,h/2,0,0,0,0,new THREE.Color(0xd8ccb8).multiplyScalar(.7+r()*.25));daj('kwarc',new THREE.ConeGeometry(s*.8,s*2.6,5).toNonIndexed(),0,h+s*1.3,0,0,0,0,0xe0d4c0)})}przeszkody.push({x,z,r:.42,y})}
  // dwie lampy: jedna na skale przy korytarzu, druga w komorze
  for(const [x,z,s] of [[69.55,75.9,.62],[74.4,85.7,0]]){let y=ziemia(x,z)+(s?s*.95:0);if(!s){glaz(r,x,y+.14,z,.40,0xb8a888,.7);przeszkody.push({x,z,r:.42,y});y+=.36}daj('lampaC',walec(.055,.07,.16,8),x,y+.12,z);daj('zelazo',walec(.02,.08,.05,8),x,y+.23,z);daj('zelazo',walec(.085,.085,.03,8),x,y+.02,z);const p=V(x+(s?.1:-.1),y+.22,z+(s?-.15:.1));p.stale=1;lampy.push(p)}
  const c=(es,pl,x,y,z,R,dal,o={})=>cele.push({es,pl,p:V(x,y,z),r:R,q:V(x,y,z),dal,...o});
  // szczelina w stropie: wpada nią smuga światła; na łące nad nią leżą głazy, więc nikt tam nie wpadnie
  {const x=72.9,z=70.6,a=acosK(x,z),q=scianaJ(x,a),yl=ziemiaD(x,z),D=V(.10,-1,.16).normalize(),h=q.y+7.2;smugaS=smugaSwiatla(q.x,q.y+.25,q.z,D,h);
    // sama szczelina: jasna, poszarpana plama nieba w stropie
    const N=17,P=[0,0,0],I=[];for(let i=0;i<=N;i++){const f=i/N*6.2832,R=(.34+.16*sin(f*3+1)+.09*sin(f*7))*(1+.7*abs(cos(f-.6)));P.push(cos(f)*R,0,sin(f)*R);if(i)I.push(0,i,i+1)}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setIndex(I);niebkoS=new THREE.Mesh(G,new THREE.MeshBasicMaterial({color:0xdcecff,side:THREE.DoubleSide,fog:false}));niebkoS.position.set(q.x,q.y-.06,q.z);scena.add(niebkoS);for(let i=0;i<9;i++){const f=i*.698+r()*.3,s=.16+r()*.18;glaz(r,q.x+cos(f)*(.62+.25*abs(cos(f-.6))),q.y+.02,q.z+sin(f)*(.5+.2*abs(cos(f-.6))),s,0x9a8a74,.8)}
    const L=V(q.x+.3,q.y-3.4,q.z+.5);L.stale=1;L.moc=26;L.kolor=0xc4d8f4;L.zas=17;lampy.push(L);c('el tragaluz','świetlik, otwór, którym wpada światło',q.x,q.y-.1,q.z,.7,16);c('el rayo de luz','promień światła',q.x+.35,q.y-4,q.z+.55,1,20);
    const kr=new THREE.CircleGeometry(.8,18);kr.rotateX(-PI/2);daj('kolor',kr,x,yl+.05,z,0,0,0,0x0a0c0a);for(let i=0;i<8;i++){const f=i*.785+r()*.35,s=.42+r()*.38,X=x+cos(f)*(.95+r()*.2),Z=z+sin(f)*(.95+r()*.2);glaz(r,X,ziemiaD(X,Z)+s*.18,Z,s,0xd8d2c2,.85)}przeszkody.push({x,z,r:1.5,y:yl});cele.push({es:'la grieta',pl:'szczelina, pęknięcie',p:V(x,yl+.3,z),r:.8,q:V(x,yl+.8,z),dal:22})}
  c('el lago subterráneo','jezioro podziemne',JEZP.x,JEZP.y,JEZP.z,2.1,30);{const p=scianaJ(73,.95);c('la bóveda','sklepienie',p.x,p.y-.2,p.z,1.7,26)}c('la galería','korytarz w jaskini',71.3,-4.6,78.4,1.1,24);c('la geoda','geoda (skała z kryształami w środku)',ge.x,ge.y,ge.z,.8,12);c('la amatista','ametyst',am.x,am.y,am.z,.6,12);c('la filtración','przesiąkająca woda',p.x+u*.2,yy-1.2,p.z+v*.2,.6,20)}
const WLOT=V(0,-99,0);let smugaS=null,niebkoS=null;const smugi=[];
/* smuga światła dziennego: stożek od (x,y,z) w stronę D, długi na h; r0, r1 – promień u góry i na dole, jas – jak mocna */
export function smugaSwiatla(x,y,z,D,h,r0=.42,r1=1.55,jas=1){const g=new THREE.CylinderGeometry(r0,r1,h,28,1,true);g.translate(0,-h/2,0);const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,blending:THREE.AdditiveBlending,uniforms:{uC:czas,uJ:{value:1},uH:{value:h}},vertexShader:'varying vec3 vP,vN,vE;void main(){vP=position;vec4 q=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vE=-q.xyz;gl_Position=projectionMatrix*q;}',
      fragmentShader:'uniform float uC,uJ,uH;varying vec3 vP,vN,vE;float ha(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float sz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+1.),f.x),f.y);}void main(){float k=abs(dot(normalize(vN),normalize(vE))),t=-vP.y/uH,a=atan(vP.z,vP.x);float s=.45+.75*sz(vec2(a*2.6,t*1.4-uC*.02))*sz(vec2(a*6.,t*.7+3.));gl_FragColor=vec4(vec3(.86,.93,1.)*pow(k,2.2)*s*smoothstep(0.,.04,t)*mix(.34,.05,t)*uJ,1.);}'}));
  m.position.set(x,y,z);m.quaternion.setFromUnitVectors(V(0,-1,0),D.clone().normalize());m.renderOrder=5;scena.add(m);smugi.push([m,jas]);return m}
function jaskinia(r){const wn=scianaJ;mokraSkala();
  const N=dotyk?52:88,M=dotyk?28:44,xi=i=>{const t=i/N,g=.78,m=mix(X0,X1,g);if(t<=g)return mix(X0,X1,t);const s=(t-g)/(1-g);return mix(m,X1,1-Math.pow(1-s,1.9))},kat=(j,m)=>PI*(j/m-.10*sin(j/m*2*PI)),K=new THREE.Color(0xcfc4ae),K2=new THREE.Color(0xa87a58);
  dodaj(siatka((i,j)=>wn(xi(i),kat(j,M)),N,M,(i,j,p)=>K.clone().lerp(K2,kl(.5+szum(p.x*1.5,p.y*5,p.z*1.5)*2)).multiplyScalar((1.05-.42*glab(p.x))*(.8+.4*(fbm(p.x/20,p.y/9+p.z/30,10,2,17)))),.3,(x,y,z)=>wOtworze(0)(x,y,z)||y>-4&&podBoca(x,z,.22)),mat.mokra);
  sala(r,K,K2);
  // okap: poszarpana krawędź między sklepieniem a łąką nad nim
  for(const [x,s,tyl] of [[X0,-1,0],[X0+.22,-1,1]]){/* druga warstwa tuż za pierwszą zatyka szpary na styku z rzadszą siatką terenu */const nn=dotyk?6:9,Q=(i,j)=>{const a=kat(i,M),p=wn(x,a),z=osJaskini(min(x,82))+cos(a)*(polW(x)+2.35+tyl*1.9),q=V(x,ziemiaD(x,z)+(j===nn?0:.0),z),t=j/nn,g=p.clone().lerp(q,t),b=tyl?0:sin(t*PI)*gl(.05,.75,sin(a));g.x+=s*b*(.62+szum(a*4.2,t*2.4,x)*.62+.16*sin(t*11+a*2));g.y+=b*szum(a*5,2,x+t*3)*.35;return g};
    const g=siatka((i,j)=>Q(s>0?M-i:i,j),M,nn,(i,j,p)=>new THREE.Color(1.10,1.07,1.0).multiplyScalar(.95+fbm(p.y/12,p.z/12,9,2,5)*.12));dodaj(g,mat.teren)}
  // ściany nie przepuszczają od środka; na łące nad jaskinią można chodzić
  {const l=[];for(let x=X0-.6;x<78;x+=1.2)l.push(x);for(let x=78.4;x<80.75;x+=.4)l.push(x);const E=l.at(-1),b=q=>osJaskini(E)+q*(polW(E)-.28);sciany.push({x1:E,z1:b(-1),x2:E,z2:b(1),r:.12,yy:-6.2,yr:2.6});
  for(const q of [-1,1])for(let i=1;i<l.length;i++){const x=l[i-1],a=l[i];if(q>0&&a>66.4&&x<78.9)continue;sciany.push({x1:x,z1:osJaskini(x)+q*(polW(x)-.28),x2:a,z2:osJaskini(a)+q*(polW(a)-.28),r:.12,yy:-6.2,yr:2.6})}}
  // głazy po bokach otworu i rumosz na dnie leja
  for(const [dx,q,s] of [[-1.0,1.12,1.25],[-1.9,1.42,.9],[-1.0,-1.16,1.3],[-2.0,-1.5,.95],[-3.1,-1.62,.5],[-2.6,1.62,.55],[-.2,-1.0,.7]]){const x=X0+dx,z=osJaskini(X0)+q*polW(X0),y=min(...[0,1,2,3,4,5,6,7].map(i=>ziemia(x+cos(i*.785)*s*.8,z+sin(i*.785)*s*.8)));/* na stromej ścianie głaz siada na dole, a nie w powietrzu */glaz(r,x,y+s*.22,z,s);przeszkody.push({x,z,r:s*.8,y})}
  for(let i=0;i<(dotyk?26:54);i++){const f=r()*6.283,d=1.2+r()*3.2,x=KRAS.ponor[0]+cos(f)*d,z=KRAS.ponor[1]+sin(f)*d,s=.07+r()*r()*.34;if(abs(z-strumyk(x))<1.3||odDrogi(x,z)<1.1||stromoZ(x,z)>.8)continue;glaz(r,x,ziemia(x,z)+s*.15,z,s)}
  // blok, który kiedyś spadł z krawędzi
  {const x=58.4,z=58.6+6.4,s=1.05;glaz(r,x,ziemia(x,z)+.25,z,s,0xd8d2c2,.7);przeszkody.push({x,z,r:.9,y:ziemia(x,z)})}
  szczeliny(r);
  // nacieki
  const naciek=(x,z,y,d,g,kier)=>{const k=[];for(let i=0;i<=7;i++){const t=i/7;k.push(new THREE.Vector2(max(.004,g*Math.pow(1-t,.8)*(1+.22*sin(t*17+x*5))),d*t))}const q=new THREE.LatheGeometry(k,8);if(kier<0)q.rotateX(PI);daj('mokra',q,x,y,z,r()*6,0,0,new THREE.Color(0xe6d8bc).multiplyScalar((.55+r()*.3)*(1-.2*glab(x))))};
  const wolna=(x,z,m=.9)=>abs(z-strumyk(x))>m&&!gatera(x,z,1.0)&&!przySimie(x,z,1.15)&&wnJ(x,z)<-.45&&(z<66||jezP(x,z)>.5&&!chodnik(x,z)&&!gatera(x,z,1.1)&&!(z<71.5&&abs(x-73.3)<1.1))&&!(abs(z-(osJaskini(x)-polW(x)*.30))<.85);
  let st=null,sm=null;for(let i=0;i<(dotyk?110:230);i++){const sa=i%5>2,x=sa?68.5+r()*8:X0+.6+r()*(X1-X0-1.6),a=sa?.38+r()*1.2:.42+r()*(PI-.84),p=wn(x,a),g=glab(x),d=.18+r()*r()*2.6*(.25+g)*sin(a);if(podBoca(p.x,p.z,1.0))continue;naciek(p.x,p.z,p.y+.12,d,.04+d*.075,-1);if(d>1.1&&(!st||abs(x-71)<abs(st.x-71)))st=V(p.x,p.y-d*.4,p.z);
    // pod większym soplem kapie, więc z dna rośnie do niego stalagmit
    const spad=[p.x,p.y+.14-d,p.z,d,0,0];if(d>.26){const st=p.x<82&&abs(p.z-strumyk(p.x))<.95&&p.z<66,je=jezP(p.x,p.z)<-.05;spad[4]=je?JEZP.y:st?max(lustroS(p.x)+.015,ziemia(p.x,p.z)):ziemia(p.x,p.z);spad[5]=je||st?1:0;for(const [kx,kd] of [[69.5,-.62],[69.7,.08],[69.45,.72]])if(hypot(p.x-kx,p.z-strumyk(kx)-kd)<.42){spad[4]=lustroS(kx)+.112;spad[5]=0}if(wnJ(p.x,p.z)<0)SOPLE.push(spad)}
    if(d>.55&&wolna(p.x,p.z)){const h=d*(.35+r()*.5)*(sa?1.25:1),y=ziemia(p.x,p.z);spad[4]=y-.05+h;naciek(p.x,p.z,y-.05,h,.10+h*.16,1);if(h>.5)przeszkody.push({x:p.x,z:p.z,r:.12+h*.10,y});if(h>.6&&(!sm||h>sm.h)){sm=V(p.x,y+h*.45,p.z);sm.h=h}}}
  // stalagmity pod ścianami, grupami
  for(let i=0;i<(dotyk?34:74);i++){const x=X0+1.5+r()*(X1-X0-4),q=r()<.55?1:-1,z=osJaskini(x)+q*((q>0?polP(x):polW(x))-.5-r()*1.4);if(!wolna(x,z))continue;const h=(.16+r()*r()*1.5)*(.4+.8*glab(x)),y=ziemia(x,z);naciek(x,z,y-.05,h,.07+h*.15,1);if(h>.7){przeszkody.push({x,z,r:.12+h*.1,y});if(!sm||h>sm.h){sm=V(x,y+h*.45,z);sm.h=h}}}
  // kolumny: sople, które spotkały się ze stalagmitami
  let kol=null;for(const [x,dz,g] of [[70.8,-4.4,.30],[72.2,-5.0,.20],[74.75,6.9,.26],[76.0,-4.3,.24],[68.4,-2.9,.17],[71.7,5.7,.46],[68.1,7.2,.34],[78.1,5.9,.30],[74.0,15.6,.24]]){const z=osJaskini(x)+dz,y=ziemia(x,z),h=wn(x,acosK(x,z)).y-y+.25,k=[];if(h<1)continue;for(let i=0;i<=18;i++){const t=i/18;k.push(new THREE.Vector2((g*.6+g*1.2*Math.pow(abs(t-.46)*2,2.3))*(1+.13*sin(t*37+x)+.06*sin(t*83)),h*t))}daj('mokra',new THREE.LatheGeometry(k,13),x,y-.08,z,r()*6,0,0,0xa89678);przeszkody.push({x,z,r:g+.12,y});kol??=V(x,y+1.5,z)}
  cele.push({es:'la columna',pl:'kolumna',p:kol,r:.45,q:kol,dal:14});
  // zasłony naciekowe: pofałdowane płachty wapienia zwisające ze skośnego stropu
  for(const [x,a,L,d] of [[69.3,.95,1.7,1.1],[73.6,2.15,2.2,1.5],[76.2,1.0,1.6,1.0],[71.6,.72,1.3,.9],[72.6,.62,3.0,1.9],[74.8,.95,2.6,1.6],[70.6,.5,1.8,1.3]]){const n=22,G=siatka((i,j)=>{const u=i/n,p=wn(x+(u-.5)*L,a+(u-.5)*.25),t=j/5;return V(p.x+.10*sin(u*19)*t,p.y+.1-d*t*(.45+.55*sin(u*PI))*(1+.10*sin(u*31)),p.z+.16*sin(u*13+1)*t)},n,5,(i,j)=>new THREE.Color(i%5<1?0xb06a3a:0xd9c39a).multiplyScalar(.62+.1*sin(i)));dodaj(G,mat.mokra)}
  // misy martwicowe: płytkie, tarasowe kałuże pod ścianą
  let mis=null;for(const [x,q,R,h] of [[71.2,-1,1.0,.10],[72.4,-1,.72,.24],[70.3,-1,.6,.05],[75.2,-1,.7,.10]]){const z=osJaskini(x)+q*(polW(x)-1.7-(x*7%1)*.6),y=ziemia(x,z)+h,k=t=>R*(1+.14*sin(t*3+x)+.08*sin(t*7));
    dodaj(siatka((i,j)=>{const t=i/28*6.2832,u=[1.22,1.08,1.0,.93,.9][j],v=[-h-.12,-.05,.035,.02,-.05][j];return V(x+cos(t)*k(t)*u,y+v,z+sin(t)*k(t)*u)},28,4,(i,j)=>new THREE.Color(0xe2d2b0).multiplyScalar(.62+.06*j)),mat.mokra);
    const g=new THREE.CircleGeometry(1,28),p=g.attributes.position;for(let i=1;i<p.count;i++){const t=(i-1)/28*6.2832;p.setXYZ(i,cos(t)*k(t)*.95,sin(t)*k(t)*.95,0)}p.setXYZ(0,0,0,0);g.rotateX(-PI/2).scale(1,1,-1);daj('szyba',g,x,y,z,0,0,0,0x9fc4c0);mis??=V(x,y,z)}
  cele.push({es:'la poza',pl:'kałuża w skale, mała sadzawka',p:mis,r:.7,q:V(mis.x,mis.y+.2,mis.z),dal:14});
  const maly=(es,pl,p,r,dal=14)=>p&&cele.push({es,pl,p,r,q:p,dal});maly('la estalactita','stalaktyt (naciek zwisający z sufitu)',st,.36);maly('la estalagmita','stalagmit (naciek rosnący z ziemi)',sm,.36);
  // nietoperze śpią głową w dół
  for(let i=0;i<(dotyk?8:14);i++){const x=i===2?67.6:69+r()*7,p=wn(x,i===2?1.5:.9+r()*1.1);w(macierz(p.x,p.y+.06,p.z,r()*6),()=>{daj('kolor',new THREE.SphereGeometry(.045,9,7).scale(1,1.7,.9),0,-.13,0,0,0,0,0x3a2c26);daj('kolor',new THREE.SphereGeometry(.03,8,6),0,-.23,.012,0,0,0,0x4a382e);for(const q of [-1,1]){daj('kolor',new THREE.ConeGeometry(.012,.03,5),q*.016,-.262,.012,PI,0,0,0x3a2c26);daj('kolor',new THREE.SphereGeometry(.05,8,6).scale(.42,1.75,.62),q*.036,-.12,.01,0,0,q*.12,0x2a201c)}daj('kolor',walec(.004,.004,.06,4),0,-.02,0,0,0,0,0x2a201c);if(i===2)slowo('el murciélago','nietoperz',0,-.14,0,.12);if(i===2)Object.assign(cele.at(-1),{dal:9,drobne:1})})}
  // latarnia naftowa na haku: ktoś tu czasem zagląda
  {const x=68,z=osJaskini(x)-polW(x)*.66,y=ziemia(x,z);daj('drewno',walec(.045,.06,1.9,7),x,y+.9,z,0,0,.04,0x7a6450);daj('zelazo',klocek(.3,.02,.02),x+.12,y+1.8,z);daj('lampaC',walec(.055,.07,.16,8),x+.25,y+1.58,z);daj('zelazo',walec(.02,.08,.05,8),x+.25,y+1.69,z);daj('zelazo',walec(.085,.085,.03,8),x+.25,y+1.48,z);const p=V(x+.25,y+1.58,z+.1);p.stale=1;lampy.push(p);cele.push({es:'la lámpara de aceite',pl:'lampa oliwna',p:V(x+.25,y+1.58,z),r:.16,q:V(x+.25,y+1.58,z),dal:12});
    // druga stoi na skale w dużej komorze
    const X2=76.4,Z2=osJaskini(X2)-polW(X2)*.60,Y2=ziemia(X2,Z2);glaz(r,X2,Y2+.12,Z2,.42,0xb8a888,.7);daj('lampaC',walec(.055,.07,.16,8),X2,Y2+.55,Z2);daj('zelazo',walec(.02,.08,.05,8),X2,Y2+.66,Z2);daj('zelazo',walec(.085,.085,.03,8),X2,Y2+.45,Z2);const p2=V(X2,Y2+.62,Z2+.1);p2.stale=1;lampy.push(p2);przeszkody.push({x:X2,z:Z2,r:.45,y:Y2})}
  podziemia();dzwig();
  goteo((x,z)=>!przySimie(x,z,.9)&&x>X0+.4&&x<80.6&&wnJ(x,z)<-.30&&abs(z-strumyk(x))>1.15&&jezP(x,z)>.45&&!(z>65&&z<71.5&&abs(x-73.3)<1.0)&&!gatera(x,z,.8));
  cele.push({es:'la gruta',pl:'grota, jaskinia krasowa',p:V(X0-.2,-4.2,osJaskini(X0)),r:1.7,q:V(X0-1,-4.2,osJaskini(X0)),dal:40},{es:'la dolina',pl:'dolina, zagłębienie terenu (tu: lej krasowy)',p:V(KRAS.ponor[0],-4.6,KRAS.ponor[1]),r:3,q:V(KRAS.ponor[0],1,KRAS.ponor[1]),dal:45},{es:'el sumidero',pl:'ponor (miejsce, gdzie woda znika pod ziemią)',p:V(X0+.6,-5.7,strumyk(X0+.6)),r:.9,q:V(X0-.2,-5.2,strumyk(X0)),dal:22});
}
const stromoZ=(x,z)=>hypot(ziemia(x+.4,z)-ziemia(x-.4,z),ziemia(x,z+.4)-ziemia(x,z-.4))/.8;
export const acosK=(x,z)=>{const s=z-osJaskini(x);return Math.acos(kl(s/(s>0?polP(x):polW(x)),-1,1))};
/* ---------- woda ---------- */
/* y – wysokość albo funkcja miejsca; dosun – przesuwa x punktu, żeby brzeg tafli stykał się z rzeką */
export function tafla(warunek,y,x0,x1,z0,z1,k,m,dosun=x=>x){const p=[],ix=[],id=new Map(),pt=(i,j)=>{const q=i+j*999;if(!id.has(q)){id.set(q,p.length/3);p.push(dosun(x0+i*k,z0+j*k),Y(x0+i*k,z0+j*k),z0+j*k)}return id.get(q)},Y=typeof y==='function'?y:()=>y;for(let j=0;j<(z1-z0)/k;j++)for(let i=0;i<(x1-x0)/k;i++){const x=x0+i*k,z=z0+j*k;if(!warunek(x+k/2,z+k/2)||min(ziemia(x,z),ziemia(x+k,z),ziemia(x,z+k),ziemia(x+k,z+k),ziemia(x+k/2,z+k/2))>Y(x,z)+.03)continue;const a=pt(i,j),b=pt(i+1,j),c=pt(i,j+1),d=pt(i+1,j+1);ix.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));g.setIndex(ix);return dodaj(g,m,0)}
/* taśma wody wzdłuż punktów [x,y,z,pół szerokości] */
export function tasma(l,m,sz=4){const p=[],a=[],ix=[],n=[];let d=0;l.forEach((q,i)=>{const o=l[max(0,i-1)],e=l[min(l.length-1,i+1)],u=e[0]-o[0],v=e[2]-o[2],h=hypot(u,v)||1;if(i)d+=hypot(q[0]-o[0],q[1]-o[1],q[2]-o[2]);for(let j=0;j<=sz;j++){const t=j/sz*2-1;p.push(q[0]-v/h*q[3]*t,q[1],q[2]+u/h*q[3]*t);n.push(0,1,0);a.push(t*q[3],d);if(i&&j){const c=i*(sz+1)+j,b=c-sz-1;ix.push(b-1,b,c-1,b,c,c-1)}}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('aP',new THREE.Float32BufferAttribute(a,2));g.setIndex(ix);return dodaj(g,m,0)}
const LEJ={x:NA_MAPIE.lej[0],z:zWodosp};LEJ.y=lustroRzeki(LEJ.z);
/* spadająca woda: trzy zasłony, każda leci trochę inaczej */
export function opad(x0,yg,yd,zs,vv,ss,N,u=1,w=0,M=mat.wodospad){const g=9.4,y0=yg,T=Math.sqrt(2*(y0-yd)/g);for(const [v,sz,d,z0] of [[1.55,1.15,0,0],[1.2,.8,.37,.35],[1.95,.62,.71,-.3]]){const p=[],n=[],a=[],ix=[];for(let i=0;i<=N;i++){const t=T*Math.pow(i/N,.7),y=y0-.5*g*t*t,x=x0+v*vv*t,s=sz*ss*(1+.42*t/T);for(let j=0;j<=6;j++){const q=j/6*2-1;{const f=x-x0+(1-q*q)*.22*ss,b=z0*ss+q*s*1.25;p.push(x0+u*f-w*b,y,zs+w*f+u*b);n.push(.8*u-w*q*.3,.55,.8*w+u*q*.3)}a.push(q,y0-y+t*1.2,d);if(i&&j){const c=i*7+j,b=c-7;ix.push(b-1,c-1,b,b,c-1,c)}}}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));G.setAttribute('aP',new THREE.Float32BufferAttribute(a,3));G.setIndex(ix);const m=dodaj(G,M,0);m.renderOrder=3+d}}
let mgla=null,kaczki=[],kapie=0;
/* zejście po półce: lina na żelaznych kołkach od strony skały, a na łące kopczyki z kamieni, które pokazują drogę od jeziora */
function polka(r){const P=[];for(let i=2;i<POLKA.length;i++)for(const t of i===POLKA.length-1?[0,.5,1]:[0,.5]){const a=POLKA[i-1],b=POLKA[i],u=b[0]-a[0],v=b[1]-a[1],h=hypot(u,v),x=mix(a[0],b[0],t)+v/h*1.12,z=mix(a[1],b[1],t)-u/h*1.12,y=mix(a[2],b[2],t)+.82;daj('zelazo',walec(.014,.018,.34,6),x,y,z,0,0,-.95,0x5a4a40);daj('zelazo',new THREE.TorusGeometry(.035,.008,6,12),x+.13,y+.09,z,r()*.4,0,0,0x5a4a40);P.push(V(x+.13,y+.07,z))}
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],k=[];for(let j=0;j<=8;j++){const t=j/8;k.push(a.clone().lerp(b,t).add(V(0,-.16*4*t*(1-t),0)))}daj('lina',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(k),14,.012,5),0,0,0,0,0,0,0xb09a72)}
  const s=P[3];cele.push({es:'la cuerda',pl:'lina',p:s,r:.3,q:s,dal:14});const o=POLKA[4];cele.push({es:'la cornisa',pl:'półka skalna',p:V(o[0],o[2]+.1,o[1]),r:.9,q:V(o[0],o[2]+.5,o[1]),dal:60});
  let h0=null;for(const [x,z,s] of [[49.6,80.6,.8],[57.5,84.5,1],[66.6,89.4,.9],[74.6,92.2,1.1]]){let y=ziemiaD(x,z);for(let i=0;i<6;i++){const q=(.25-.032*i)*s;glaz(r,x+(r()-.5)*.05,y+q*.34,z+(r()-.5)*.05,q,0xd8d2c2,.52,.4);y+=q*.72}for(let i=0;i<4;i++){const f=r()*6.283,q=.07+r()*.08;glaz(r,x+cos(f)*.42,ziemiaD(x+cos(f)*.42,z+sin(f)*.42)+q*.2,z+sin(f)*.42,q)}przeszkody.push({x,z,r:.30,y:ziemiaD(x,z)});h0??=V(x,ziemiaD(x,z)+.45,z);cele.push({es:'el hito de piedras',pl:'kopczyk z kamieni, który wskazuje drogę',p:V(x,ziemiaD(x,z)+.45,z),r:.4,q:V(x,ziemiaD(x,z)+.5,z),dal:26})}}
/* szczelina w ścianie kanionu: między dwiema ławami wapienia, wilgotna i ciemna w środku, za wąska dla człowieka */
function wyplyw(r){const z=LEJ.z,y=WYP.y;{const g=new THREE.SphereGeometry(1,18,12);g.scale(.55,.34,1.25);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x050607}));m.position.set(82.75,y+.18,z);scena.add(m)}
  for(const [u,b,a,s] of [[-.75,1.02,-.55,1.35],[.75,1.08,-.50,1.40],[-1.95,.55,-.45,1.15],[1.90,.35,-.40,1.0],[-.70,-.92,-.45,1.10],[.62,-.95,-.42,1.10],[-1.75,-.55,-.50,1.0]])glaz(r,82.75+a,y+b,z+u,s,0xffffff,.62,1.2,'teren')}
function wody(){
  /* tafla jeziora opada razem ze strumykiem i schodzi pod niego, a strumyk wyłania się spod niej: nie widać, gdzie jedno się kończy */
  tafla((x,z)=>jezD(x,z)<2.2&&x<49||bagD(x,z)<1.6||x>44&&x<51&&abs(z-strumyk(x))<2.8,(x,z)=>x>47.5&&z>56?lustroS(x)-.012-.55*gl(49.2,50.9,x):KRAS.woda,11,52,49,90,.7,mat.jezioro);
  {const l=[];for(let x=47.4;x<=KONIEC;x+=x>80.4||x>53&&x<57.4?.11:.5)l.push([x,lustroS(x)+(x>64?0:.015)-.62*(1-gl(47.4,49.4,x))-.5*Math.pow(max(0,x-80.95),2),strumyk(x),1.75-.75*gl(52,53.4,x)+.45*gl(57,59.5,x)-.75*gl(78.6,81,x)]);tasma(l,mat.strumyk);
    // progi w żlebie: woda skacze z jednego kociołka do drugiego
    PROGI.forEach(([p,a,b],i)=>opad(p-.02,a-.02,b+.02,strumyk(p),.95+.12*i,i<2?.72:.85,dotyk?12:18))}
  {const l=[],Z=KRAS.zrodlo;for(let i=0;i<Z.length-1;i++)for(let t=0;t<1;t+=.2){const a=Z[i],b=Z[i+1];l.push([mix(a[0],b[0],t),mix(a[2],b[2],t)+.03,mix(a[1],b[1],t),.95])}tasma(l,mat.strumyk)}
  const c=(es,pl,x,y,z,r,dal)=>cele.push({es,pl,p:V(x,y,z),r,q:V(x,y+.4,z),dal});
  c('el lago','jezioro',35.5,KRAS.woda,68,6,130);c('el humedal','mokradło, rozlewisko',21.4,KRAS.woda+.2,80.4,2.8,45);c('el arroyo','strumyk',48.9,lustroS(48.9),strumyk(48.9),1.2,30);c('el salto de agua','próg, z którego spada woda',55.6,-1.2,strumyk(55.5),1.3,26);c('el precipicio','urwisko, przepaść',66.2,-1.5,67.6,1.7,30);c('el manantial','źródło',46.2,3.6,83.6,1.1,25);
}
/* otwór w stropie nad czeluścią (pozo.js): tu nie ma sklepienia ani nacieków */
const podBoca=(x,z,m)=>hypot(x-BOCA.x,z-BOCA.z)<BOCA.r+m;
/* w ścianie kanionu, już we współrzędnych mapy: woda ze strumyka wychodzi ze szczeliny i spada do jeziorka */
function wodospad(){
  // jeziorko pod wodospadem i odpływ
  tafla((x,z)=>hypot(x-LEJ.x,z-LEJ.z)<NA_MAPIE.lej[1]+1.6&&x>82.4||x>87&&x<X.RZEKA.krawRz(z,-1)+.4&&abs(z-odplyw(x))<4.2,(x,z)=>mix(LEJ.y+.02,lustroRzeki(z),gl(91,101,x)),82,109,52,74,.6,mat.rzeka,(x,z)=>min(x,X.RZEKA.krawRz(z,-1)));
  opad(82.35,WYP.y,LEJ.y-.1,LEJ.z,1,1,26);wyplyw(rng(4411));polka(rng(4412));
  // piana i mgła na dole
  {const n=dotyk?26:46,po=new Float32Array(n*3),a=new Float32Array(n*4),r=rng(818);for(let i=0;i<n;i++)a.set([r(),r(),r(),r()],i*4);const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(po,3));G.setAttribute('aO',new THREE.BufferAttribute(a,4));
    const M=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uC:czas,uP:{value:900},uJ:{value:1}},vertexShader:`attribute vec4 aO;uniform float uC,uP;varying float vA,vS;void main(){float t=fract(uC*(.10+aO.x*.12)+aO.y);float a=aO.z*6.283;vec3 p=vec3(${LEJ.x.toFixed(2)}-1.5,${LEJ.y.toFixed(2)}+.1,${LEJ.z.toFixed(2)})+vec3(cos(a)*(.4+t*3.1)+t*.9,t*(1.2+aO.w*3.2),sin(a)*(.6+t*2.6));vA=sin(t*3.14159)*(.09+.13*aO.w);vS=aO.x*7.;vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(420.,uP*(.9+t*2.2)/-q.z);}`,
      fragmentShader:'uniform float uJ;varying float vA,vS;void main(){vec2 p=gl_PointCoord*2.-1.;float k=atan(p.y,p.x),r=length(p)*(1.+.16*sin(k*3.+vS)+.10*sin(k*7.-vS*2.));float a=smoothstep(1.,.15,r)*vA;if(a<.004)discard;gl_FragColor=vec4(vec3(.93,.97,.98)*uJ,a);}'});
    mgla=new THREE.Points(G,M);mgla.frustumCulled=false;mgla.renderOrder=6;scena.add(mgla)}
  const c=(es,pl,x,y,z,r,dal)=>cele.push({es,pl,p:V(x,y,z),r,q:V(x,y+.4,z),dal});c('la cascada','wodospad',84,LEJ.y+8,LEJ.z,3.6,190);c('la espuma','piana',86,LEJ.y+.3,LEJ.z,1.2,60);
}
/* ---------- brzeg: trzciny, pałki, lilie, głazy, stworzenia ---------- */
const KOLYSZ='uniform float uC,uWi;attribute vec4 aO;';
export function kepy(l,geo,kol,sila){const g=new THREE.InstancedBufferGeometry();for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);if(geo.index)g.setIndex(geo.index);const m=wstrzyk(new THREE.MeshStandardMaterial({vertexColors:true,color:kol,roughness:.8,side:THREE.DoubleSide}),s=>{s.uniforms.uC=czas;s.uniforms.uWi=wiatrU;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+KOLYSZ).replace('#include <begin_vertex>',`vec3 transformed=position;`).replace('#include <project_vertex>',`vec4 mvPosition=instanceMatrix*vec4(transformed,1.);float hh=max(0.,position.y);mvPosition.xz+=vec2(sin(uC*1.3+mvPosition.x*.5+mvPosition.z*.3)*.7+sin(uC*3.1+mvPosition.x*1.7)*.3,cos(uC*1.1+mvPosition.z*.6)*.4)*${sila.toFixed(3)}*hh*hh*(.25+uWi);mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`)});m.customProgramCacheKey=()=>'kepy'+sila;
  /* każde 40 m osobno: rysuje się tylko to, co w kadrze */const kom={};for(const q of l)(kom[Math.floor(q[0]/40)+','+Math.floor(q[2]/40)]??=[]).push(q);const o=new THREE.Object3D(),c=new THREE.Color();for(const l of Object.values(kom)){const M=new THREE.InstancedMesh(geo,m,l.length);l.forEach(([x,y,z,ry,s,j],i)=>{o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.set(s,s,s);o.updateMatrix();M.setMatrixAt(i,o.matrix);M.setColorAt(i,c.setRGB(j,j,j*.96))});M.castShadow=M.receiveShadow=true;scena.add(M)}}
/* kępa źdźbeł; palki – ile brązowych kolb */
export function kepa(r,n,h,gr,palki,K1,K2){const p=[],k=[],a=new THREE.Color(K1),b=new THREE.Color(K2),c=new THREE.Color(0x5a3418),q=new THREE.Color();
  for(let i=0;i<n;i++){const f=r()*6.283,d=Math.sqrt(r())*.17,x=cos(f)*d,z=sin(f)*d,H=h*(.6+r()*.5),pr=.10+r()*.34,kx=cos(f+r()),kz=sin(f+r()),bx=-kz*gr,bz=kx*gr,P=t=>[x+kx*pr*t*t*H*.6,H*t,z+kz*pr*t*t*H*.6];for(let j=0;j<4;j++){const t=j/4,u=(j+1)/4,A=P(t),B=P(u),e=1-t*t*.8,g=u===1?0:1-u*u*.8;for(const [Q,s,m,T] of [[A,-1,e,t],[A,1,e,t],[B,-1,g,u],[B,-1,g,u],[A,1,e,t],[B,1,g,u]]){p.push(Q[0]+bx*s*m,Q[1],Q[2]+bz*s*m);q.copy(a).lerp(b,T);k.push(q.r,q.g,q.b)}}
    if(i<palki){const T=P(1),g=new THREE.CylinderGeometry(.016,.018,.17,6,1).toNonIndexed(),v=g.attributes.position;for(let j=0;j<v.count;j++){p.push(v.getX(j)+T[0]*.8,v.getY(j)+T[1]*1.06,v.getZ(j)+T[2]*.8);k.push(c.r,c.g,c.b)}const s=new THREE.CylinderGeometry(.004,.006,T[1]*1.06,4,1).toNonIndexed(),y=s.attributes.position;for(let j=0;j<y.count;j++){p.push(y.getX(j)+T[0]*.8,y.getY(j)+T[1]*.5,y.getZ(j)+T[2]*.8);k.push(b.r,b.g,b.b)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(k,3));g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,N.getX(i)*.4,.8,N.getZ(i)*.4);return g}
export function paproc(r){const p=[],k=[],q=new THREE.Color();for(let i=0;i<9;i++){const f=i*.698+r()*.3,L=.5+r()*.25,P=t=>[cos(f)*t*L,sin(t*2.1)*.30*L/.6,sin(f)*t*L],bx=-sin(f),bz=cos(f);for(let j=1;j<11;j++){const t=j/11,A=P(t),B=P(t+.075),W=.17*sin(t*PI*.92+.18)*L/.6;for(const s of [-1,1]){const T=[A[0]+bx*s*W+cos(f)*.05,A[1]-.025,A[2]+bz*s*W+sin(f)*.05];p.push(...A,...B,...T);q.setHex(0x3d6b28).lerp(new THREE.Color(0x86a83e),t);for(let z=0;z<3;z++)k.push(q.r,q.g,q.b)}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(k,3));g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,N.getX(i)*.4,.8,N.getZ(i)*.4);return g}
function brzeg(r){
  const tr=[],pa=[],mo=[],pr=[];let p0=null,t0=null,m0=null,f0=null;
  for(let i=0;i<14000&&(tr.length<(dotyk?120:300)||pa.length<(dotyk?60:150)||mo.length<(dotyk?90:240));i++){const x=11+r()*48,z=48+r()*42,j=jezD(x,z),b=bagD(x,z),y=ziemia(x,z),g=KRAS.woda-y;if(odDrogi(x,z)<1.7)continue;
    const kepami=fbm(x/40+2,z/40+7,16,2,44);
    if(b<1&&b>-5&&g>-.3&&g<.42&&kepami>.44&&pa.length<(dotyk?60:150)){pa.push([x,y-.04,z,r()*6,.8+r()*.5,.8+r()*.4]);if(!p0&&g>-.1)p0=V(x,y+1.4,z)}
    else if((j<.9&&j>-1.4&&(x<32||z>72)||b<.8)&&g>-.3&&g<.5&&kepami>.44&&tr.length<(dotyk?120:300)){tr.push([x,y-.04,z,r()*6,.75+r()*.55,.8+r()*.4]);if(!t0&&j>-.6)t0=V(x,y+.9,z)}
    else if(min(j,b)<3.2&&g<-.05&&g>-1.2&&mo.length<(dotyk?90:240)&&kepami<.52){mo.push([x,y-.03,z,r()*6,.7+r()*.7,.75+r()*.45])}}
  kepy(tr,kepa(r,15,1.55,.013,0,0x3a5a24,0x8a9a4a),0xffffff,.07);kepy(pa,kepa(r,12,1.75,.015,4,0x35592a,0x7a9a48),0xffffff,.055);kepy(mo,kepa(r,16,.42,.008,0,0x3f5a20,0x9aa046),0xffffff,.16);
  // paprocie przy źródle i przed jaskinią
  const lisc=()=>paproc(r);
  for(const [cx,cz,n,R] of [[47,85,16,2.6],[48.4,83.4,8,1.4],[56.8,58.6,9,1.4],[61.6,65.4,9,1.6],[54.2,59.6,6,1],[57.6,65.6,7,1.2],[43.6,83.4,8,1.6]])for(let i=0;i<n;i++){const f=r()*6.283,d=R*Math.sqrt(r()),x=cx+cos(f)*d,z=cz+sin(f)*d;if(zrodloD(x,z)[0]<1||odDrogi(x,z)<1.6)continue;const y=ziemia(x,z);pr.push([x,y-.03,z,r()*6,.8+r()*.8,.75+r()*.4]);f0??=V(x,y+.25,z)}
  kepy(pr,lisc(),0xffffff,.1);
  const c=(es,pl,p,R,dal=16)=>p&&cele.push({es,pl,p,r:R,q:p,dal});c('la espadaña','pałka wodna',p0,.5);c('el junco','sitowie',t0,.6);c('el helecho','paproć',f0,.45);
  // głazy wapienne: przy źródle, nad brzegiem, na zboczu nad jeziorkiem
  for(const [x,z,s,d] of [[48,85.4,1.5,.2],[45.5,86.2,1.2,.2],[49.2,83.7,1.1,.1],[44.3,86.5,.9,.1],[48.9,82.1,.7,0],[22.6,65.2,.9,0],[28.2,57.6,.6,0],[45.8,66.6,1.1,.1],[47.9,64.9,.8,0],[31.4,51.9,.55,0],[43.6,51.4,.5,0],[49.4,69.6,1.6,.2],[51.2,69.2,1.1,.2],[55.6,69.6,1.2,.1],[52.2,57.2,.8,.1],[67.8,70.6,.9,.1],[17.4,75.4,.7,0],[36.4,85.4,.8,.1]]){const y=ziemia(x,z);if(s>.6||jezD(x,z)>-.5){glaz(r,x,y+s*.12+d,z,s);przeszkody.push({x,z,r:s*.85});for(let i=0;i<3;i++){const f=r()*6.283,e=s*(1.1+r()*.6),q=.12+r()*.2,X1=x+cos(f)*e,Z1=z+sin(f)*e;glaz(r,X1,ziemia(X1,Z1)+q*.1,Z1,q)}}}
  cele.push({es:'la roca caliza',pl:'skała wapienna',p:V(49.4,ziemia(49.4,69.6)+.8,69.6),r:1.3,q:V(49.4,ziemia(49.4,69.6)+.9,69.6),dal:40});
  // kamienie, po których przechodzi się przez strumyk
  for(let i=0;i<5;i++){const x=KRAS.brod+sin(i*2.1)*.16,z=strumyk(KRAS.brod)-1.7+i*.84,y=lustroS(x)+.10;w(macierz(x,y-.16,z,r()*6),()=>daj('skala',new THREE.CylinderGeometry(.30+r()*.05,.38,.34,9,2),0,0,0,0,(r()-.5)*.05,0,0xc9c2b2));podloga(x,y,z,.68,.86)}
  cele.push({es:'el vado',pl:'bród, przejście przez wodę',p:V(KRAS.brod,lustroS(KRAS.brod)+.1,strumyk(KRAS.brod)),r:.6,q:V(KRAS.brod,lustroS(KRAS.brod)+.2,strumyk(KRAS.brod)),dal:18});
  // lilie wodne
  let l0=null;for(let i=0;i<(dotyk?40:80);i++){const f=r()*6.283,R=4.2*Math.sqrt(r()),[a,b]=[[25.5,75.5],[27.5,66.5],[40.5,76.5]][i%3],x=a+cos(f)*R,z=b+sin(f)*R;if(jezD(x,z)>-1.1||jezD(x,z)<-5.5)continue;const s=.17+r()*.15,g=new THREE.CircleGeometry(s,16,.25,5.9);g.rotateX(-PI/2);daj('kolor',g,x,KRAS.woda+.014+r()*.006,z,r()*6,0,0,new THREE.Color(0x4f7a34).multiplyScalar(.75+r()*.5));
    if(i%5===0){const y=KRAS.woda+.03;for(let k=0;k<3;k++)for(let j=0;j<7;j++)w(macierz(x,y,z,j*.898+k*.4),()=>daj('kolor',new THREE.SphereGeometry(.05,7,5).scale(.45,.18,1.25),0,.02+k*.018,.055-k*.012,0,-.35-k*.32,0,k?0xfdf3f4:0xf2c6d2));daj('kolor',new THREE.SphereGeometry(.02,7,5),x,y+.05,z,0,0,0,0xf2c02e);l0??=V(x,y+.05,z)}}
  c('el nenúfar','lilia wodna',l0,.22,14);
  // błoto: gładkie, mokre łachy między kępami, ślady ptaków
  for(let i=0,p=0;i<9&&p<900;p++){const x=13+r()*17,z=74+r()*13,R=.5+r()*.6;if(bagD(x,z)>2.4||ziemia(x,z)<KRAS.woda+.03||ziemia(x,z)>KRAS.woda+.32||odDrogi(x,z)<2)continue;i++;const g=new THREE.RingGeometry(.001,R,18,3);g.rotateX(-PI/2);const p=g.attributes.position;for(let q=0;q<p.count;q++){const a=p.getX(q),b=p.getZ(q),n=1+.22*sin(Math.atan2(b,a)*3+i);p.setXYZ(q,a*n,ziemia(x+a*n,z+b*n)+.028*(1.1-hypot(a,b)/R),b*n)}g.computeVertexNormals();daj('gladki',g,x,0,z,0,0,0,[0x4a3a28,0x54422c,0x3e3224][i%3]);if(i===1){const y=ziemia(x,z);cele.push({es:'el barro',pl:'błoto',p:V(x,y+.05,z),r:.45,q:V(x,y+.1,z),dal:12})}}
  // stworzenia
  const n=(s,x,z,k,h=1)=>postaw(s,x,max(ziemia(x,z),KRAS.woda-.02)+.012,z,k,h);n('rana',29.6,57.4,1.2,1.2);n('rana',24.4,81.6,3.4);n('rana',19.8,78.6,.3,1.1);postaw('libelula',24.8,KRAS.woda+.75,78.2,1,1.2);postaw('libelula',44.6,KRAS.woda+.6,57.2,2.4,1.1);n('caracol',36.9,51.9,2);n('babosa',42.6,83.8,1);
}
/* kaczka: kadłub, szyja, dziób, ogon; pływa powoli po jeziorku */
function kaczka(kol,mala){return grupa(()=>w(macierz(0,0,0,0,0,0,mala?.5:1),()=>{const k=(s,a,b,c,x,y,z,kk)=>daj('gladki',new THREE.SphereGeometry(s,14,10).scale(a,b,c),x,y,z,0,0,0,kk);const [c,g,sz]=kol;k(.17,.78,.62,1.35,0,.075,0,c);k(.10,.7,.55,1.1,0,.13,-.20,c);daj('gladki',walec(.045,.065,.16,10),0,.21,.17,0,.25,0,sz);k(.072,.9,.95,1.1,0,.31,.20,g);daj('gladki',new THREE.SphereGeometry(.035,8,6).scale(.8,.38,1.6),0,.295,.285,0,.1,0,0xe0a020);for(const q of [-1,1]){k(.010,1,1,1,q*.048,.33,.238,0x120d0a);daj('gladki',new THREE.SphereGeometry(.12,10,8).scale(.30,.55,1.35),q*.115,.115,-.02,0,0,0,new THREE.Color(c).multiplyScalar(.72))}}))}
function kaczki_(){const K=[[[0x9a8468,0x2f6a48,0xf0ece0],0],[[0x9c7a52,0x8a6844,0x9c7a52],0],[[0xe0c050,0xe0c050,0xe0c050],1],[[0xdcb84a,0xdcb84a,0xdcb84a],1],[[0xe4c65c,0xe4c65c,0xe4c65c],1]];K.forEach(([k,m],i)=>{const g=kaczka(k,m);scena.add(g);kaczki.push({g,i,m})});X.cele.push({es:'el pato',pl:'kaczka',p:kaczki[1].g.position,r:.3,q:kaczki[1].g.position,dal:35},{es:'el patito',pl:'kaczątko',p:kaczki[3].g.position,r:.16,q:kaczki[3].g.position,dal:18})}
/* co klatkę: kaczki, jasność mgły; kto: miejsce patrzącego */
export function tykKrasu(t,jasno,wys){
  if(smugaS){for(const [m,k] of smugi)m.material.uniforms.uJ.value=(gl(.16,1,jasno)*.94+.06)*k;mat.sacz.color.setRGB(.21,.27,.29).multiplyScalar(mix(.30,1,gl(.16,1,jasno)));niebkoS.material.color.setRGB(.62,.80,1).multiplyScalar(mix(.05,1.25,gl(.16,1,jasno)))}
  if(mgla){mgla.material.uniforms.uJ.value=jasno;mgla.material.uniforms.uP.value=wys||900}
  const S=u=>{const a=u*.036;return[DX+35.6+cos(a)*6.4+sin(a*2.3)*1.2,DZ+68.2+sin(a)*6.6+cos(a*1.7)*.8]};
  for(const k of kaczki){const u=k.i<2?t+k.i*11:t+11-2.2*(k.i-1)*2.4,[x,z]=S(u),[a,b]=S(u+.4);k.g.position.set(x,KRAS.woda+.004+sin(t*1.7+k.i)*.008,z);k.g.rotation.set(sin(t*1.3+k.i*2)*.03,Math.atan2(a-x,b-z),sin(t*1.9+k.i)*.03)}
}
/* jak głośno słychać tu wodę: [siła, częstotliwość filtra] */
export function szumKrasu(p,y){if(p.x<-8||p.x>120||p.z<20||p.z>122)return null;const X=p.x-DX,Z=p.z-DZ,wd=hypot(p.x-85.5,(y-LEJ.y)*.55,p.z-LEJ.z),wg=min(hypot(p.x-82.5,y-WYP.y,p.z-LEJ.z),hypot(p.x-WLOT.x,(y-WLOT.y)*.8,p.z-WLOT.z)+1.5,hypot(X-56.4,(y+3)*.6,Z-62)+1,hypot(X-81.2,(y+7)*.8,Z-62.3)+1.8,...(y<-2?GATERY.map(([a,b])=>hypot(X-a,(y+7),Z-b)*2.2+5):[]));let s=max(gl(46,6,wd)*.10,gl(17,2,wg)*.075),f=mix(620,1100,gl(30,6,wd));if(y<-8.5){/* niżej słychać tylko to, co płynie tutaj */const dno=y>-14,a=dno?min(...SPADA.map(([a,b])=>hypot(X-a,(y+11)*.8,Z-b)),hypot(X-SIMA[1].x,(y+13)*.6,Z-SIMA[1].z)+1.2):hypot(max(0,abs(X-70)-5),(y+17)*.8,Z-80.5);s=dno?gl(8,1,a)*.045:gl(9,1,a)*.075;f=dno?1500:900;return s>.001?[s,f]:null}const st=X>47&&X<KONIEC?abs(Z-strumyk(X)):99,zr=zrodloD(X,Z)[0],m=max(gl(8,1,st)*.032,gl(9,1.5,zr)*.034);if(m>s){s=m;f=1500}return s>.001?[s,f]:null}
export const wJaskini=(x,z,y)=>podziemie(x,z,y)>0||(x-=DX)>X0&&x<KONIEC&&y<-2.5&&wnJ(x,z-DZ)<.2;
/* jak ciemno w tym miejscu jaskini (0 przy wyjściach) */
export const mrokJaskini=(x,z)=>z-DZ>71?1:gl(X0-.5,X0+4.5,x-DX);
export function krasowe(){const r=rng(60615);uKrasu(()=>{jaskinia(r);wody();brzeg(r);zyly()});wodospad();kaczki_()}
