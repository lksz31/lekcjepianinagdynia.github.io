/* To, co rzeka zostawia na łachach i co zabiera z podciętych brzegów: otoczaki ułożone smugami, wyrzucone drewno, zdarta darń z korzeniami.
   Wszystko stoi od początku i nic się nie przesuwa. Liczby rzeki są w rzeka.js. */
import {THREE,V,mix,gl,rng,fbm,w,macierz,daj,grupa,walec,cele,dotyk,scena,mat,srodekRzeki,lustroRzeki,RZEKA,wPoprzek} from './silnik.js';
import {ziemia} from './swiat.js';
const {sin,cos,PI,abs,sqrt,hypot}=Math,{pol,z0,z1,zakret,skos}=RZEKA;
/* punkt o r metrów od środka nurtu (w poprzek), na wysokości z */
const wbok=(z,r)=>[srodekRzeki(z)+r*skos(z),z];
const kij=(a,b,g,k,g2=g*.7)=>{const d=b.clone().sub(a),l=walec(g2,g,d.length(),8);l.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));daj('drewno',l,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,0,0,0,k)};
export function lachy(){const r=rng(913),KOL=[0xd9cdb8,0xb9a88f,0x9a9186,0xc8b49a,0xe6dcc8,0x8a7a6c,0xb5785a],
  /* szczyty zakoli: tam, gdzie łuk jest najostrzejszy */zak=[];
  for(let z=z0+6;z<z1-8;z+=1){const k=abs(zakret(z));if(k>.6&&k>=abs(zakret(z-1))&&k>abs(zakret(z+1))&&(!zak.length||z-zak.at(-1).z>14))zak.push({z,s:Math.sign(zakret(z))})}
  // otoczaki: wspólna bryła w wielu kopiach, najwięcej przy głowie łachy, gdzie prąd był najsilniejszy
  const G=new THREE.IcosahedronGeometry(1,1),mt=new THREE.MeshStandardMaterial({roughness:.82}),D=new THREE.Object3D(),K=new THREE.Color();
  zak.forEach((q,nr)=>{const n=dotyk?110:230,l=[];for(let i=0;i<n*3&&l.length<n;i++){const u=r(),z=q.z+(u-.38)*24,b=pol*.72+r()*r()*7.5,[x]=wbok(z,-q.s*b),[a,k]=wPoprzek(x,z);if(k>-.16)continue;const smuga=fbm(z/6+nr,a/2.2,5,2,37);if(smuga<.46&&r()<.8)continue;const y=ziemia(x,z);if(abs(ziemia(x+.7,z)-ziemia(x-.7,z))>.6)continue;l.push([x,y,z,(.035+r()*r()*.15)*mix(1.25,.7,u)])}
    if(!l.length)return;const m=new THREE.InstancedMesh(G,mt,l.length);l.forEach(([x,y,z,s],i)=>{D.position.set(x,y+s*.18,z);D.rotation.set((r()-.5)*.5,r()*6.3,(r()-.5)*.5);D.scale.set(s*(1.1+r()*.6),s*(.55+r()*.25),s*(.9+r()*.4));D.updateMatrix();m.setMatrixAt(i,D.matrix);m.setColorAt(i,K.setHex(KOL[r()*KOL.length|0]).multiplyScalar(.82+r()*.3))});m.receiveShadow=true;m.castShadow=!dotyk;m.computeBoundingSphere();scena.add(m);
    if(nr===1||nr===4){const o=l.reduce((a,b)=>b[3]>a[3]?b:a);cele.push({es:'el canto rodado',pl:'otoczak',p:V(o[0],o[1]+.05,o[2]),r:.35,q:V(o[0],o[1]+.3,o[2]),dal:22})}});
  // drewno: wybielony pień z odłamanymi konarami, zawsze przy wyższym brzegu łachy, wzdłuż prądu
  zak.forEach((q,nr)=>{if(nr%2)return;const z=q.z-4+r()*5,[x]=wbok(z,-q.s*(pol+3.4+r()*1.5)),k=(r()-.5)*.7,L=2.2+r()*1.5,y=ziemia(x,z);
    grupa(()=>{const P=(t,h=0,b=0)=>{const a=x+sin(k)*t+cos(k)*b,c=z+cos(k)*t-sin(k)*b;return V(a,ziemia(a,c)+h,c)};let p=P(-L/2,.10);for(let i=1;i<5;i++){const n=P(-L/2+L*i/4,.12+.05*sin(i*2),sin(i*1.4)*.13);kij(p,n,.15-.022*i,0xcfc3b2,.135-.022*i);p=n}
      for(let i=0;i<4;i++){const t=-L*.3+i*L*.22;kij(P(t,.14,sin(t)*.1),P(t+.45,.42+r()*.35,(i%2?-1:1)*(.35+r()*.4)),.05,0xbfb2a0,.018)}
      for(let i=0;i<7;i++){const f=i*.9;kij(P(-L/2,.12),P(-L/2-.28-r()*.2,.12+sin(f)*.34,cos(f)*.34),.035,0xa89a88,.010)}});
    if(!nr||nr===4)cele.push({es:'el tronco varado',pl:'pień wyrzucony przez rzekę',p:V(x,y+.2,z),r:1,q:V(x,y+.7,z),dal:40})});
  // podcięty brzeg: bryły ziemi z darnią, które zsunęły się do wody, i korzenie sterczące ze skarpy
  zak.forEach((q,nr)=>{grupa(()=>{for(let i=0;i<(dotyk?4:7);i++){const z=q.z+(r()-.5)*15,b=pol-.75+r()*.6,[x]=wbok(z,q.s*b),y=ziemia(x,z),s=.24+r()*.28;w(macierz(x,Math.max(y,lustroRzeki(z)-.30)+s*.30,z,r()*6,(r()-.5)*.8,(r()-.5)*.8),()=>{const g=new THREE.IcosahedronGeometry(s,1),p=g.attributes.position;for(let j=0;j<p.count;j++){const c=1+.2*sin(p.getX(j)*9+i)*cos(p.getZ(j)*8);p.setXYZ(j,p.getX(j)*1.25*c,p.getY(j)*.62,p.getZ(j)*c)}g.computeVertexNormals();daj('kolor',g,0,0,0,0,0,0,0x8a6240);for(let j=0;j<(dotyk?9:16);j++){const f=j*2.4,d=sqrt(j/16)*s*.95,h=.16+r()*.2;daj('kolor',new THREE.ConeGeometry(.016,h,3),cos(f)*d*1.15,s*.40+h*.4,sin(f)*d,sin(f)*.5,0,-cos(f)*.5,j%3?0x6c8a34:0x86a044)}})}
      for(let i=0;i<(dotyk?5:9);i++){const z=q.z+(r()-.5)*15,[x]=wbok(z,q.s*(pol+.62)),y=ziemia(x,z)+.12;kij(V(x+q.s*.35,y+.12,z),V(x-q.s*(.22+r()*.35),y-.18-r()*.35,z+(r()-.5)*.6),.026,0x6a4a32,.008)}})});
  const opis=(q,s,es,pl,h,rr)=>{if(!q)return;const [x]=wbok(q.z,s*q.s*(pol+(s<0?3:.6))),y=ziemia(x,q.z);cele.push({es,pl,p:V(x,y+h,q.z),r:rr,q:V(x,y+h+1.2,q.z),dal:95})};
  opis(zak[1],-1,'el banco de arena','łacha piasku',.1,2.6);opis(zak[3],-1,'el banco de arena','łacha piasku',.1,2.6);opis(zak[2],1,'el talud','skarpa, podcięty brzeg',.2,1.6);
  {const z=48,[x]=wbok(z,0);cele.push({es:'el meandro',pl:'zakole rzeki, meander',p:V(x,lustroRzeki(z),z),r:5,q:V(x,lustroRzeki(z)+2,z),dal:110})}
  return zak}
