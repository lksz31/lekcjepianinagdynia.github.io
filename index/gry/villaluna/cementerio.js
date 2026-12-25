/* Mały, stary cmentarz między wsią a lawendą, przy drodze do portu: niski kamienny mur, z którego odpada tynk, drewniana furtka, dwa cyprysy i trawa, której nikt nie kosi.
   Na kamieniach nic nie ma; kto gdzie leży, mówią rzeczy, które ktoś przy grobie zostawił, i ludzie we wsi (difuntos.js). Tył cmentarza stoi pusty, tam jest miejsce na nowe groby.
   Furtkę pcha się po prostu, idąc: skrzydła odchylają się od tego, kto przechodzi, i same wracają. Pedro przychodzi co drugi dzień pod wieczór, ciocia Rosa co trzeci przed południem. */
import * as X from './silnik.js';
import {kij,obrecz} from './obejscia.js';
import {wachlarz,spirala} from './conchas.js';
import {ZAJECIA} from './zajecia.js';
import {sciana} from './swiat.js';
const {THREE,V,rng,gl,kl,mix,w,macierz,tu,daj,grupa,klocek,decha,walec,toczony,polac,pek,cele,przeszkody,scena,dotyk,WYDEPTANE}=X,{sin,cos,PI,abs,min,max,hypot,sqrt,pow,exp,atan2,floor,round,sign}=Math;
/* środek, wysokość gruntu (ta sama w silnik.js, H) i połowa boków; brama jest po stronie +z, przy drodze */
export const CEM={x:37.65,z:4.15,y:.95,a:5.25,b:4.75};
const {x:CX,z:CZ,y:CY,a:A,b:B}=CEM,r=rng(1931),odc=(k,s=.16)=>new THREE.Color(k).multiplyScalar(1-s/2+r()*s),sw=(x,z)=>({x:CX+x,z:CZ+z});
for(const a of [-3.7,-1.25,1.25,3.7])for(const b of [-3.3,-1.1,1.1,3.3])WYDEPTANE.push([CX+a,CZ+b,1.75]);WYDEPTANE.push([CX,CZ+B+1.0,1.7],[CX,CZ+B+2.2,1.7]);X.WYCIETE.push({m:macierz(CX,0,CZ,0).invert().elements,a:A+.05,b:B+.05});
const WEJ=.66;
const obr=(k,c,t)=>k+atan2(sin(c-k),cos(c-k))*t;

/* ---------- drobiazgi ---------- */
/* kwiat cięty: łodyga i pięć płatków; zw – jak bardzo zwiądł (0–1) */
function kwiatek(x,y,z,dx,dz,h,k,zw=0,q=.030){const kon=V(x+dx,y+h*(1-.38*zw),z+dz),sr=V(x+dx*.35,y+h*.72,z+dz*.35),C=new THREE.CatmullRomCurve3([V(x,y,z),sr,kon.clone().add(V(dx*.3*(1+zw*2),zw*.012,dz*.3*(1+zw*2))),kon]);
  daj('kolor',new THREE.TubeGeometry(C,6,.0026,4),0,0,0,0,0,0,zw?0x8a7a4a:0x5f8a3c);const K=new THREE.Color(k).lerp(new THREE.Color(0x9a7450),zw*.75),os=V(dx,h*.9*(1-1.7*zw),dz).normalize();
  w(new THREE.Matrix4().compose(kon,new THREE.Quaternion().setFromUnitVectors(V(0,1,0),os),V(1,1,1)),()=>{for(let i=0;i<6;i++){const a=i*PI/3;daj('kolor',new THREE.SphereGeometry(1,8,5).scale(q*.44,q*.12,q*(.62-.2*zw)),sin(a)*q*.62,q*(.10-.5*zw),cos(a)*q*.62,a,-.35+1.1*zw,0,K)}daj('kolor',new THREE.SphereGeometry(q*.30,8,6).scale(1,.7,1),0,q*.14,0,0,0,0,zw?0x7a5a30:0xf2c04a)})}
const bukiet=(x,y,z,n,k,zw=0,h=.17)=>{const g=rng(n*17+(x*100|0)+(zw?5:0));for(let i=0;i<n;i++){const a=i*2.39996+g(),d=.020+.062*sqrt(i/n)*(1+.4*zw);kwiatek(x,y,z,sin(a)*d,cos(a)*d,h*(1.12-.35*sqrt(i/n)+.12*g()),k[i%k.length],zw)}for(let i=0;i<6;i++){const a=i*1.05+g();daj('kolor',new THREE.SphereGeometry(1,7,4).scale(.012,.003,.045),x+sin(a)*.040,y+h*(.42-.16*zw),z+cos(a)*.040,a,-.7+1.0*zw,0,zw?0x8a7f4c:0x55843a)}};
const wazon=(x,y,z,k=0xf2ece0,pas=0x3f6f9f,s=1)=>{daj('gladki',toczony([[0,0],[.038,0],[.050,.030],[.056,.070],[.040,.120],[.034,.140],[.044,.158],[.038,.158],[.028,.140],[0,.136]].map(q=>[q[0]*s,q[1]*s]),20),x,y,z,0,0,0,k);daj('kolor',obrecz(.0555*s,.0035*s,22).rotateX(PI/2),x,y+.072*s,z,0,0,0,pas)};
const SWIATLA=[];let szkloM=null,zarM=null,aurM=null;
/* latarenka z czerwonym szkłem; płomyk widać od zmierzchu */
function latarenka(x,y,z,ry=0){w(macierz(x,y,z,ry),()=>{for(const [h,b] of [[.008,.068],[.150,.062]])daj('zelazo',klocek(b*2,.014,b*2),0,h,0,0,0,0,0x3a4040);for(const a of [-1,1])for(const b of [-1,1])daj('zelazo',walec(.0042,.0042,.14,6),a*.052,.080,b*.052,0,0,0,0x3a4040);daj('kolor',walec(.020,.022,.060,14),0,.046,0,0,0,0,0xf2e6cc);
  daj('zelazo',new THREE.ConeGeometry(.088,.058,4,1).rotateY(PI/4),0,.186,0,0,0,0,0x3a4040);daj('zelazo',obrecz(.017,.0034,14),0,.228,0,0,0,0,0x3a4040);szkloM??=new THREE.MeshStandardMaterial({color:0xb01e18,roughness:.12,transparent:true,opacity:.62});zarM??=new THREE.MeshBasicMaterial({color:0xff5a24,transparent:true,opacity:.50,depthWrite:false});
  aurM??=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),d=q.createRadialGradient(32,32,2,32,32,32);d.addColorStop(0,'rgba(255,120,60,.85)');d.addColorStop(.25,'rgba(255,70,30,.34)');d.addColorStop(1,'rgba(255,40,10,0)');q.fillStyle=d;q.fillRect(0,0,64,64);return new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})})();
  const sz=new THREE.Mesh(new THREE.BoxGeometry(.098,.128,.098),szkloM);sz.applyMatrix4(tu().clone().multiply(macierz(0,.080,0)));scena.add(sz);const g=grupa(()=>{daj('zar',new THREE.SphereGeometry(.011,10,8).scale(1,2.0,1),0,.096,0,0,0,0,0xffc060)}),z=new THREE.Mesh(new THREE.BoxGeometry(.102,.130,.102),zarM),a=new THREE.Sprite(aurM);z.position.y=a.position.y=.082;z.rotation.y=ry;a.scale.setScalar(.85);g.add(z,a);g.position.setFromMatrixPosition(tu());g.visible=false;scena.add(g);SWIATLA.push(g);X.slowo('el farol','latarenka',0,.10,0,.11)})}
const kamyk=(x,y,z,s,k)=>daj('skala',new THREE.IcosahedronGeometry(s,1).scale(1.2,.72,1),x,y,z,r()*6,r()*.4,0,k);

/* ---------- roślinność: nikt tu nie kosi ---------- */
const TRW=[0x7f9a4a,0x93a457,0xa8a25a,0x6d8a42,0xb9ad6a];
function kepa(x,z,n,h,R=.12){for(let i=0;i<n;i++){const a=r()*6.283,d=R*sqrt(r()),H=h*(.55+r()*.6),p=(r()-.5)*.9,q=(r()-.5)*.9,g=new THREE.CylinderGeometry(.0006,.0052,H,3,3,true).translate(0,H/2,0),P=g.attributes.position;for(let j=0;j<P.count;j++){const y=P.getY(j),t=y/H;P.setXYZ(j,P.getX(j)*2.0+p*t*t*H,y*(1-.16*t),P.getZ(j)*.6+q*t*t*H)}g.computeVertexNormals();daj('kolor',g,x+sin(a)*d,-.01,z+cos(a)*d,r()*3,0,0,odc(TRW[r()*TRW.length|0],.2))}}
function mak(x,z,h){kij(x,.0,z,x+(r()-.5)*.05,h,z+(r()-.5)*.05,.0026,0x6f9448,'kolor');w(macierz(x,h,z,r()*6,(r()-.5)*.7),()=>{for(let q=0;q<4;q++){const a=q*PI/2;daj('kolor',new THREE.SphereGeometry(1,8,5).scale(.021,.006,.021),sin(a)*.016,.006,cos(a)*.016,a,-.55,0,odc(0xe03a24,.2))}daj('kolor',new THREE.SphereGeometry(.0075,8,6),0,.010,0,0,0,0,0x2a2020)})}
const porost=(n,sx,sy,z,y0=0)=>{for(let i=0;i<n;i++)daj('kolor',new THREE.SphereGeometry(1,9,6).scale(.014+r()*.030,.012+r()*.024,.004),(r()-.5)*sx,y0+(r()-.5)*sy,z,0,0,r()*3,[0xa8ac78,0xb8a468,0x8e9668,0xc8c4b0][i%4])};
/* kamienie dookoła grobu: nierówne, kilku już brakuje */
function obwodka(sz,dl,brak=.12,k=0xd8cdb8,s0=.066){const L=2*(sz+dl),n=round(L/(s0*2.35));for(let i=0;i<n;i++){if(r()<brak)continue;let t=i/n*L,x,z;if(t<sz){x=t-sz/2;z=dl/2}else if((t-=sz)<dl){x=sz/2;z=dl/2-t}else if((t-=dl)<sz){x=sz/2-t;z=-dl/2}else{t-=sz;x=-sz/2;z=t-dl/2}kamyk(x+(r()-.5)*.04,.022+r()*.018,z+(r()-.5)*.04,s0*(.8+r()*.55),odc(k,.32))}}
const kopczyk=(a,h,b,k=0x94794f)=>daj('gleba',new THREE.SphereGeometry(1,26,12).scale(a,h,b),0,-.012,0,0,0,0,k);

/* ---------- mur, furtka, ścieżka ---------- */
const gladko=(s,q)=>{const n=q.length,m=i=>{const a=q[(i+n)%n],b=q[(i+1+n)%n];return[(a[0]+b[0])/2,(a[1]+b[1])/2]};s.moveTo(...m(-1));for(let i=0;i<n;i++)s.quadraticCurveTo(...q[i],...m(i));s.closePath()};
/* suchy kamień, z którego tynk dawno odpada; u: kawałek, gdzie mur się osypał [od, do] w metrach */
function murek(x1,z1,x2,z2,u){const L=hypot(x2-x1,z2-z1);w(macierz((x1+x2)/2,0,(z1+z2)/2,atan2(-(z2-z1),x2-x1)),()=>{const cz=u?[[-L/2,u[0]-L/2,.80],[u[0]-L/2,u[1]-L/2,.26],[u[1]-L/2,L/2,.80]]:[[-L/2,L/2,.80]];
    for(const [a,b,h] of cz){daj('mur',klocek(b-a,h+.3,.30),(a+b)/2,h/2-.15,0,0,0,0,0xe6dac2);for(let x=a+.10;x<b-.06;){const s=.11+r()*.10;daj('skala',new THREE.IcosahedronGeometry(1,2).scale(s*1.05,.060+r()*.045,.165+r()*.03),x+s*.8,h+.022+r()*.02,(r()-.5)*.03,(r()-.5)*.3,0,(r()-.5)*.12,odc(0xe2d6c0,.28));x+=s*1.75}
      /* resztki tynku */if(h>.5)for(const e of [-1,1])for(let x=a+.25+r()*.6;x<b-.3;){const W=.55+r()*1.15,H=.34+r()*.30,y=r()<.6?.10+r()*.16:.36+r()*.08,X0=min(x+W/2,b-W/2-.04),s=new THREE.Shape(),n=26,q=[];for(let i=0;i<n;i++){const t=i/n*2*PI,m=.86+r()*.22,c=cos(t),d=sin(t);q.push([sign(c)*pow(abs(c),.55)*W/2*m,sign(d)*pow(abs(d),.55)*H/2*m])}gladko(s,q);if(X0-W/2>a+.02&&y+H*.6<h)daj('tynk',uvM(new THREE.ExtrudeGeometry(s,{depth:.016,bevelEnabled:false})),X0,y,e>0?.140:-.156,0,0,0,odc([0xcfc0a0,0xc4b594,0xd8caae][r()*3|0],.12));x+=W+.25+r()*.9}
      /* mchy i trawa u dołu */for(let x=a+.2;x<b;x+=.55+r()*.7)for(const e of [-1,1])if(r()<.62)kepa(x,e*(.20+r()*.05),5+r()*4|0,.20+r()*.22,.09)}
    if(u)for(let i=0;i<15;i++){const s=.07+r()*.09;daj('skala',new THREE.IcosahedronGeometry(s,1).scale(1.25,.8,1),(u[0]+u[1])/2-L/2+(r()-.5)*1.7,s*.30,(r()<.5?-1:1)*(.20+r()*.55),r()*6,r(),0,odc(0xdccfb8,.3))}});sciana(x1,z1,x2,z2,.16)}
const uvM=(g,k=.42)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*k,u.getY(i)*k);return g};
let SKR=[];
function brama(){w(macierz(0,0,B),()=>{for(const e of [-1,1]){w(macierz(e*(WEJ+.22),0,0,e*.05,0,e>0?-.055:.012),()=>{daj('mur',klocek(.40,1.62,.40),0,.51,0,0,0,0,0xe6dac2);daj('skala',klocek(.50,.075,.50),0,1.345,0,.06,0,0,0xd6cab4);if(e<0)daj('skala',new THREE.IcosahedronGeometry(.17,2).scale(1,.86,1),0,1.50,0,0,0,0,0xdccfb8);
        const s=new THREE.Shape();gladko(s,e<0?[[-.16,.02],[.05,-.02],[.17,.05],[.16,.30],[.10,.46],[-.03,.40],[-.15,.52],[-.19,.28]]:[[-.19,.0],[-.02,-.02],[.18,.0],[.19,.16],[.08,.13],[.02,.27],[-.10,.22],[-.18,.36],[-.20,.18]]);daj('tynk',uvM(new THREE.ExtrudeGeometry(s,{depth:.016,bevelEnabled:false})),0,.10,.188,0,0,0,0xcfc0a0)});sciana(e*(WEJ+.10),B,e*1.10,B,.19)}
    /* dwa skrzydła z szarych desek; jedno opadło na zawiasie, w drugim brakuje deski */
    const L=WEJ-.012;for(const e of [-1,1]){const g=grupa(()=>w(macierz(0,e<0?-.035:0,0,0,0,e<0?.045:0),()=>{const k=()=>odc(0x9f937f,.22);for(let i=0;i<5;i++){if(e<0&&i===2)continue;const x=.055+i*(L-.09)/4,h=.86+.10*sin(i*2.1+e)+.10*(i/4);daj('drewno',klocek(.092,h,.020),e*x,.07+h/2,0,0,0,(r()-.5)*.03,k())}for(const y of [.24,.76])daj('drewno',klocek(L-.02,.075,.026),e*L/2,y,-.022,0,0,0,k());daj('drewno',klocek(hypot(L-.12,.46),.070,.022),e*L/2,.50,-.024,0,0,e*atan2(.46,L-.12),k());
        for(const y of [.24,.76]){daj('zelazo',klocek(.20,.030,.008),e*.10,y,.014,0,0,0,0x5a3a28);daj('zelazo',walec(.014,.014,.07,8),0,y,0,0,0,0,0x5a3a28)}if(e>0)daj('zelazo',obrecz(.034,.006,16),e*(L-.05),.70,.018,0,0,0,0x5a3a28)}));
      g.position.set(CX-e*WEJ+e*.006,CY,CZ+B);scena.add(g);SKR.push({g,e,k:0,v:0,ost:0})}
    X.slowo('la cancela','furtka',.2,.62,.02,.30);cele.at(-1).dal=20;X.slowo('el cementerio','cmentarz',0,1.4,0,2.2,3.1);cele.at(-1).dal=95})}
/* wydeptana ziemia i kilka płaskich kamieni, które trawa już prawie zarosła */
function sciezka(){const z0=-2.0,z1=B+1.2,s=new THREE.PlaneGeometry(1,z1-z0,6,46).rotateX(-PI/2),p=s.attributes.position,u=s.attributes.uv;for(let i=0;i<p.count;i++){const t=p.getX(i)*2,z=p.getZ(i)+(z0+z1)/2,sz=(.34+.07*sin(z*2.3)+.05*sin(z*5.1+1))*gl(z0-.1,z0+.9,z)*(1-.6*gl(B+.5,z1,z)),x=t*sz+.07*sin(z*.9),W=z>B?X.H(CX+x,CZ+z)-CY:0;p.setXYZ(i,x,W+.016-.030*pow(abs(t),3),p.getZ(i));u.setXY(i,x*.6,z*.6)}s.computeVertexNormals();daj('gleba',s,0,0,(z0+z1)/2,0,0,0,0x8a7650);
  for(let z=z0+.7,i=0;z<B+.6;z+=.40+r()*.24,i++){const q=.13+r()*.09;daj('skala',new THREE.CylinderGeometry(q,q*1.08,.05,7+(i%3),1).scale(1.15,1,.9),(i%2?.12:-.10)+.07*sin(z*.9)+(r()-.5)*.10,.004+(z>B?X.H(CX,CZ+z)-CY:0),z,r()*6,(r()-.5)*.10,(r()-.5)*.10,odc(0xe0d4be,.22))}}
/* stare korytko z deszczówką i pogięta konewka */
function woda(){w(macierz(-3.55,0,-B+.62,.10,0,.02),()=>{const s=new THREE.Shape();s.moveTo(-.34,-.21);s.lineTo(.33,-.20);s.lineTo(.34,.20);s.lineTo(-.33,.21);s.closePath();const o=new THREE.Path();o.moveTo(-.26,-.13);o.lineTo(-.26,.13);o.lineTo(.26,.13);o.lineTo(.26,-.13);o.closePath();s.holes.push(o);daj('skala',uvM(new THREE.ExtrudeGeometry(s,{depth:.30,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2}),1).rotateX(-PI/2),0,-.03,0,0,0,0,0xd6cab4);daj('gladki',klocek(.53,.004,.27),0,.165,0,0,0,0,0x5a6e52);for(const [x,z] of [[-.12,.04],[.14,-.05],[.05,.08]])daj('kolor',new THREE.SphereGeometry(1,7,4).scale(.022,.002,.040),x,.169,z,r()*6,0,0,0xa8803c);
    w(macierz(0,0,.225),()=>porost(8,.5,.16,0,.13));X.slowo('la pila','kamienne korytko',0,.20,.1,.22);X.przeszkoda(-.15,0,.26);X.przeszkoda(.15,0,.26)});
  w(macierz(-2.86,.075,-B+.70,.5,0,PI/2-.10,1),()=>{const c=0x9a9c92;daj('metal',toczony([[0,0],[.100,0],[.104,.010],[.096,.20],[.088,.205],[.086,.012],[0,.012]],24).scale(1,1,.86),0,0,0,0,0,0,c);daj('metal',obrecz(.092,.0075,22,PI).scale(1,1.25,1),0,.195,0,PI/2,0,0,c);kij(0,.055,.090,0,.225,.235,.013,c,'metal',.010);daj('metal',new THREE.ConeGeometry(.036,.045,16).rotateX(-2.2),0,.240,.250,0,0,0,0x8a5a3a);X.slowo('la regadera','konewka',0,.13,.05,.17)})}

/* ---------- groby: głowa po stronie −z, stopy w stronę ścieżki ---------- */
const prz=(sz,dl)=>{for(const a of sz>1?[-sz/4,sz/4]:[0])for(let z=-dl/2+.3;z<=dl/2-.2;z+=.42)X.przeszkoda(a,z,sz>1?.40:.44)};
/* młynarz i jego żona: w głowach stary, pęknięty kamień młyński, do połowy w ziemi */
function mlynarz(){kopczyk(.56,.10,.82);obwodka(1.24,1.76,.16);const s=new THREE.Shape();s.absarc(0,0,.50,0,PI*2);const o=new THREE.Path();o.absarc(0,0,.085,0,PI*2,true);s.holes.push(o);
  w(macierz(.03,.24,-.80,.06,-.20,.5),()=>{daj('skala',uvM(new THREE.ExtrudeGeometry(s,{depth:.15,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:2,curveSegments:40}),1.2),0,0,-.075,0,0,0,0xe0d6c2);for(let i=0;i<10;i++){const a=i*PI/5;for(const [d,l] of [[.12,.34],[.42,.20]]){const b=a+d;daj('kolor',klocek(.010,l,.004),cos(b)*(.470-l/2),sin(b)*(.470-l/2),.0905,0,0,b-PI/2+.30,0x8f8470)}}
    /* pęknięcie */let x=.09,y=.02;for(let i=0;i<7;i++){const X1=x+.058+r()*.01,Y1=y+(r()-.42)*.07;kij(x,y,.0915,X1,Y1,.0915,.0055,0x3a342c,'kolor');x=X1;y=Y1}porost(17,.8,.8,.0915)});
  daj('skala',new THREE.CylinderGeometry(.30,.32,.07,8,1).scale(1,1,.8),.10,.095,.22,.4,.03,0,0xd2c6b0);
  /* snopek z zeszłego roku */w(macierz(.10,.135,.24,.5),()=>{for(let i=0;i<20;i++){const a=i*2.4,d=.030*sqrt(i/20),L=.34+r()*.09,e=.9+r()*.8;kij(sin(a)*d*2.4,.022+cos(a)*d*.6,-.20,sin(a)*d*3*e,.022+cos(a)*d*.8*e,-.20+L,.0022,odc(0xb89c60),'kolor');if(i%3)daj('kolor',new THREE.SphereGeometry(1,6,8).scale(.0075,.0065,.028),sin(a)*d*3.2*e,.022+cos(a)*d*.8*e,-.18+L,0,0,0,odc(0xc09a52))}daj('kolor',obrecz(.034,.0050,20).scale(1.5,.72,1),0,.024,-.035,0,0,0,0x94504a)});
  for(let i=0;i<9;i++)kepa((r()-.5)*1.1,(r()-.5)*1.6,6,.16+r()*.16);X.slowo('la muela','kamień młyński',0,.42,-.68,.40);X.slowo('el trigo','pszenica',.10,.17,.24,.20);X.slowo('la tumba','grób',-.36,.10,.45,.30);prz(1.24,1.76)}
let DZWON=null;
/* pasterz i jego żona: krzywy kij pasterski, a na nim dzwonek owcy */
function pasterz(){kopczyk(.54,.13,.84);obwodka(1.18,1.78,.10,0xe0d6c4,.074);const lk=V(.02,0,-.66),c=new THREE.CatmullRomCurve3([[0,-.15,0],[.012,.35,.01],[-.010,.75,0],[.020,1.10,0],[.030,1.24,0],[.085,1.335,0],[.165,1.320,0],[.190,1.245,0],[.165,1.195,0]].map(q=>V(...q).add(lk)));daj('drewno',new THREE.TubeGeometry(c,60,.0165,9),0,0,0,0,0,0,0x9c8768);for(const t of [.22,.47,.60]){const q=c.getPointAt(t);daj('drewno',new THREE.SphereGeometry(.021,9,7).scale(1,.7,1),q.x+.006,q.y,q.z,0,0,0,0x8a7456)}for(let i=0;i<7;i++){const a=i*.9,s=.075+r()*.04;kamyk(lk.x+sin(a)*.09,.09,lk.z+cos(a)*.09,s*.8,odc(0xd8cdb8,.3))}
  const g=grupa(()=>{const k=0x9a7c48;daj('kolor',klocek(.016,.11,.005),0,-.055,0,0,0,0,0x5e4028);daj('metal',toczony([[.012,0],[.034,-.008],[.040,-.030],[.046,-.085],[.052,-.112],[.047,-.112],[.040,-.080],[.034,-.030],[0,-.014]],22),0,-.105,0,0,0,0,k);daj('metal',obrecz(.0515,.0032,24).rotateX(PI/2),0,-.214,0,0,0,0,k);daj('drewno',walec(.004,.007,.085,7),0,-.175,0,0,0,0,0x8a6a48)});
  const p=V(.168,1.200,0).add(lk).applyMatrix4(tu());g.position.copy(p);scena.add(g);const pk=V(p.x,p.y-.16,p.z);DZWON={g,p:pk};cele.push({es:'el cencerro',pl:'dzwonek owcy',p:pk,r:.10,q:pk,dal:14});
  wazon(-.26,.02,.66,0xc08a66,0xc08a66,.9);bukiet(-.26,.145,.66,8,[0xf2efe6,0xf6d860],0,.14);latarenka(.22,.045,.70,.3);for(let i=0;i<6;i++)kepa((r()-.5)*1.0,(r()-.5)*1.2-.2,5,.12+r()*.12);
  X.slowo('la tumba','grób',.1,.16,.1,.34);prz(1.18,1.78)}
const plyta=(sz,h,gr,b=.10)=>{const s=new THREE.Shape(),q=sz/2;s.moveTo(-q*1.02,-.25);s.lineTo(q*.98,-.25);s.lineTo(q,h*.72);s.bezierCurveTo(q*.96,h*.92,q*.45,h*1.02,b,h);s.bezierCurveTo(-q*.45,h*.985,-q*1.0,h*.90,-q*.97,h*.66);s.closePath();return uvM(new THREE.ExtrudeGeometry(s,{depth:gr,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:12}),1)};
/* nikt już nie pamięta, czyj to grób: kamień się przechylił, a na ziemi rosną maki */
function nieznany(){kopczyk(.36,.11,.84,0x8f744c);for(let i=0;i<24;i++){if(r()<.16)continue;const a=i/24*2*PI;kamyk(sin(a)*.42,.030,cos(a)*.90,.058+r()*.034,odc(0xe0d6c0,.3))}
  w(macierz(.03,0,-.84,.16,-.17,.14),()=>{daj('skala',plyta(.44,.60,.11,.05),0,0,-.055,0,0,0,0xd8ccb6);w(macierz(0,.30,0),()=>porost(20,.36,.46,.068))});for(let i=0;i<17;i++){const x=(r()-.5)*.52,z=(r()-.5)*1.35;mak(x,z,.24+r()*.17);if(i%2)daj('kolor',new THREE.SphereGeometry(1,6,4).scale(.010,.003,.050),x+.03,.055,z,r()*6,-.5,0,0x6a9444)}for(let i=0;i<7;i++)kepa((r()-.5)*.7,(r()-.5)*1.5,5,.14+r()*.16);
  X.slowo('la amapola','mak',.05,.30,.1,.30);X.slowo('la lápida','płyta nagrobna',.04,.42,-.80,.26);prz(.85,1.8)}
/* Teresa: wszystko z drewna, bo Pedro jest stolarzem; jedyny grób, o który ktoś dba co drugi dzień */
let SWIEZE=null,ZWIEDLE=null;
function teresa(){for(const e of [-1,1]){daj('drewno',decha(1.82,.15,.045),e*.41,.035,0,PI/2,0,0,odc(0xb39a7a));daj('drewno',decha(.86,.15,.045),0,.035,e*.90,0,0,0,odc(0xb39a7a))}for(const a of [-1,1])for(const b of [-1,1])daj('drewno',klocek(.070,.20,.070),a*.41,.035,b*.90,0,0,0,0xa08868);
  daj('gleba',new THREE.PlaneGeometry(.80,1.76,10,18).rotateX(-PI/2),0,.075,0,0,0,0,0xa08262);
  /* deska w głowach; Pedro wyrzeźbił na niej jeden kwiat i nic więcej */w(macierz(0,0,-.80,0,-.03),()=>{const s=new THREE.Shape();s.moveTo(-.25,-.25);s.lineTo(.25,-.25);s.lineTo(.25,.52);s.bezierCurveTo(.25,.74,-.25,.74,-.25,.52);s.closePath();daj('drewno',uvM(new THREE.ExtrudeGeometry(s,{depth:.045,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2,curveSegments:18}),1.2),0,0,-.022,0,0,0,0xb99a74);
    kij(0,.20,.034,0,.43,.034,.007,0x9a7a54,'drewno');for(const e of [-1,1])daj('drewno',new THREE.SphereGeometry(1,9,6).scale(.014,.045,.007),e*.032,.29,.034,0,0,-e*.7,0x9a7a54);for(let i=0;i<8;i++){const a=i*PI/4;daj('drewno',new THREE.SphereGeometry(1,9,6).scale(.020,.042,.009),cos(a)*.052,.47+sin(a)*.052,.036,0,0,a-PI/2,0xcfae86)}daj('drewno',new THREE.SphereGeometry(.021,12,8).scale(1,1,.6),0,.47,.038,0,0,0,0x8f6c46)});
  for(let i=0;i<(dotyk?12:22);i++){const e=i%2?1:-1,z=-.60+r()*1.15;pek('lawenda',e*(.24+r()*.09),.165,z,e*.4,1,(r()-.5)*.5,.26+r()*.12,.80+r()*.35)}
  wazon(0,.075,.62,0x3f6f9f,0xf2ece0,1.12);const M=tu().clone(),gr=f=>{const g=grupa(()=>w(M,f));scena.add(g);return g};SWIEZE=gr(()=>bukiet(0,.250,.62,11,[0xf6f2ea,0xe05a70,0xf6f2ea,0xf2b8c4],0,.20));ZWIEDLE=gr(()=>bukiet(0,.250,.62,9,[0xd8cdb8,0xb87a70],1,.19));ZWIEDLE.visible=false;latarenka(.23,.080,-.48,.2);
  const p=V(0,.40,.62).applyMatrix4(tu());cele.push({es:'las flores',pl:'kwiaty',p,r:.13,q:p,dal:12});X.slowo('la madera','drewno',0,.42,-.76,.24);X.slowo('la lavanda','lawenda',.27,.22,-.05,.18);prz(.86,1.82)}
function lawka(){const k=()=>odc(0xa8998a,.16);for(const e of [-1,1]){for(const z of [-.13,.13])daj('drewno',klocek(.055,.40,.055),e*.44,.17,z,0,0,0,k());daj('drewno',decha(.30,.045,.045),e*.44,.12,0,PI/2,0,0,k())}for(let i=0;i<3;i++)daj('drewno',decha(1.04,.030,.108),0,.385,-.115+i*.116,0,0,i===1?.012:0,k());X.slowo('el banco','ławka',0,.40,0,.32);for(const x of [-.34,0,.34])X.przeszkoda(x,0,.18)}
/* rybak: morskie kamyki, płaski łupek i wiosło; na łupku muszle, kto chce, dokłada swoją */
const MUSZLE=[],LUPEK=.092;
function rybak(){const g=new THREE.PlaneGeometry(.84,1.74,8,14).rotateX(-PI/2);daj('gleba',g,0,.018,0,0,0,0,0xd6c096);obwodka(.92,1.80,.05,0xe8e6e0,.062);for(let i=0;i<46;i++){const x=(r()-.5)*.78,z=(r()-.5)*1.62;if(abs(x)<.32&&abs(z-.10)<.66)continue;kamyk(x,.022,z,.022+r()*.020,odc([0xdedbd2,0xb8bcbc,0xe6d6c0,0x9aa2a6][i%4],.2))}
  const s=new THREE.Shape(),q=[[-.31,-.60],[-.05,-.64],[.29,-.61],[.32,-.10],[.30,.55],[.10,.64],[-.27,.61],[-.33,.15]];s.moveTo(...q[0]);for(const u of q.slice(1))s.lineTo(...u);s.closePath();daj('skala',uvM(new THREE.ExtrudeGeometry(s,{depth:.055,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:1}),1).rotateX(-PI/2),0,LUPEK-.063,.10,0,0,0,0x9aa4a8);
  w(macierz(0,0,-.92,.3,.05,.09),()=>{kij(0,-.10,0,0,1.16,0,.021,0xb0a48e,'drewno',.018);const s=new THREE.Shape();s.moveTo(-.018,0);s.bezierCurveTo(-.030,.10,-.082,.16,-.080,.30);s.lineTo(-.074,.50);s.lineTo(-.02,.515);s.lineTo(.012,.47);s.lineTo(.034,.505);s.lineTo(.074,.50);s.lineTo(.080,.30);s.bezierCurveTo(.082,.16,.030,.10,.018,0);s.closePath();daj('drewno',uvM(new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:true,bevelSize:.005,bevelThickness:.005,bevelSegments:2,curveSegments:10}),1.4),0,1.10,-.006,0,0,0,0xb8aa92);daj('kolor',klocek(.150,.055,.0232),0,1.49,0,0,0,0,0x5f8494);
    for(let i=0;i<5;i++)daj('kolor',obrecz(.0245,.0060,16).rotateX(PI/2),0,.80+i*.0115,0,0,.05*(i%2?1:-1),0,0xc4b490)});
  {const m=V(0,1.0,-.90).applyMatrix4(tu()),q=V(-.1,1.35,-.92).applyMatrix4(tu());cele.push({es:'el remo',pl:'wiosło',p:q,r:.24,q:m})}X.slowo('la tumba','grób',0,.06,.80,.24);X.slowo('la concha','muszla',-.2,.12,-.1,.14);prz(.9,1.8);
  /* miejsca na muszle: dookoła po brzegu, potem środkiem; pierwsze są Mariny */for(let i=0;i<10;i++)for(const e of [-1,1])MUSZLE.push([e*(.235+.02*sin(i*5)),.62-i*.118+(e>0?.05:0)]);for(let i=0;i<24;i++)MUSZLE.push([(i%3-1)*.115+.015*sin(i*7),.60-(i/3|0)*.140]);RYB=tu().clone()}
let RYB=null;
/* najstarsze kamienie, prawie całkiem w ziemi */
function stare(){for(const [x,z,k,s,p,q] of [[-4.45,-2.75,1.45,.42,-.22,.12],[-4.52,-3.42,1.62,.34,.10,-.20],[4.42,-3.02,-1.50,.38,-.28,.06]]){w(macierz(x,0,z,k,p,q),()=>{daj('skala',plyta(s,s*.92,.10,.02),0,-.06,-.05,0,0,0,0xcfc3ac);w(macierz(0,s*.40,0),()=>porost(15,s*.8,s*.7,.064));X.przeszkoda(0,0,.24)});for(let i=0;i<4;i++)kepa(x+(r()-.5)*.5,z+(r()-.5)*.5,7,.22+r()*.16)}}
function cyprys(x,z,h,ch=1){w(macierz(x,-.05,z,r()*6,0,ch<1?.045:0),()=>{daj('kora',walec(.07,.19,h*.9,9),0,h*.42,0,0,0,0,0x8f7d68);const n=h*(dotyk?46:70)*ch|0;for(let i=0;i<n;i++){const t=pow(r(),.85),a=r()*6.283,R=(.13+.56*pow(sin(PI*pow(t*.93+.05,.62)),.9))*(.75+r()*.3)*h/8;pek('cyprys',cos(a)*R,.42+t*h*.97,sin(a)*R,cos(a),.35,sin(a),.56+r()*.36,.7+r()*.5)}
    if(ch<1)for(let i=0;i<7;i++){const a=i*2.4,y=.9+i*.33;kij(0,y,0,sin(a)*.34,y+.30,cos(a)*.34,.013,0x9a8a74,'kora',.005)}});X.przeszkoda(x,z,.34);const p=V(x,h*.5,z).applyMatrix4(tu());cele.push({es:'el ciprés',pl:'cyprys',p,r:.9,q:p,dal:70})}

export const GR={mlynarz:[-3.38,2.20,PI/2],pasterz:[-3.36,-.55,PI/2],nieznany:[3.42,2.78,-PI/2],teresa:[3.45,.86,-PI/2],rybak:[3.40,-1.22,-PI/2]},LAWKA=[1.32,.86,PI/2];
const naGr=(n,x,z)=>{const [a,b,k]=GR[n];return[a+x*cos(k)+z*sin(k),b-x*sin(k)+z*cos(k)]};
export function cementerio(){w(macierz(CX,CY,CZ),()=>{for(const [a,b,c,d,u] of [[-A,B,-1.05,B],[1.05,B,A,B],[A,B,A,-B,[6.7,8.1]],[A,-B,-A,-B],[-A,-B,-A,B]])murek(a,b,c,d,u);brama();sciezka();woda();stare();
    for(const [n,f] of [['mlynarz',mlynarz],['pasterz',pasterz],['nieznany',nieznany],['teresa',teresa],['rybak',rybak]]){const [x,z,k]=GR[n];w(macierz(x,0,z,k),f)}w(macierz(LAWKA[0],0,LAWKA[1],LAWKA[2],0,.015),lawka);
    cyprys(-4.50,4.0,7.6);cyprys(4.35,-4.0,6.4,.72);
    /* trawa między grobami; cały tył, za ławką, czeka pusty */for(let i=0;i<(dotyk?210:460);i++){const x=(r()*2-1)*(A-.3),z=(r()*2-1)*(B-.3),b=max(abs(x)/(A-.3),abs(z)/(B-.3));if(abs(x)<.55&&z>-2.2)continue;if(['mlynarz','pasterz','nieznany','teresa','rybak'].some(n=>hypot((x-GR[n][0])/1.15,(z-GR[n][1])/.72)<1)&&r()<.93)continue;if(hypot(x-LAWKA[0],z-LAWKA[1])<.7)continue;kepa(x,z,6+r()*4|0,.12+r()*.12+.17*gl(.62,.98,b)+(z<-2?.07:0),.17)}
    for(let i=0;i<(dotyk?20:44);i++){/* oset i dziki koper */const a=r(),x=a<.5?(r()<.5?-1:1)*(A-.45-r()*.35):(r()*2-1)*4.6,z=a<.5?(r()*2-1)*4.2:-B+.45+r()*1.1,h=.38+r()*.34;kij(x,0,z,x+(r()-.5)*.10,h,z+(r()-.5)*.10,.0042,odc(0x8f8a56),'kolor',.0024);for(let q=0;q<4;q++){const t=.35+q*.17,b=q*2.4+a*6;kij(x,h*t,z,x+sin(b)*.09,h*(t+.16),z+cos(b)*.09,.0026,odc(0x8f8a56),'kolor',.0014);daj('kolor',new THREE.SphereGeometry(1,8,6).scale(.013,.016,.013),x+sin(b)*.09,h*(t+.17),z+cos(b)*.09,0,0,0,i%3?odc(0xb49a5a,.2):0x9a78b4)}}
    for(let i=0;i<16;i++){const x=(r()*2-1)*4.6,z=-B+.5+r()*2.3;mak(x,z,.20+r()*.14)}
    for(let i=0;i<(dotyk?12:26);i++)pek('lawenda',4.86-r()*.16,.17,-1.9+r()*2.0,-.3,1,(r()-.5)*.4,.34+r()*.18,.70+r()*.4)});
}

/* ---------- zajęcia ---------- */
const PO=(()=>{const [x,z]=naGr('teresa',0,1.42),[a,b]=naGr('teresa',0,.62);return{x,z,k:atan2(a-x,b-z)}})(),PR=(()=>{const [x,z]=naGr('pasterz',.05,1.62),[a,b]=naGr('pasterz',.05,0);return{x,z,k:atan2(a-x,b-z)}})();
const DROGA_P=[[0,B+1.5],[0,B],[0,3.1],[.05,1.95],[1.78,1.80],[PO.x,PO.z]].map(q=>sw(...q)),DROGA_R=[[0,B+1.5],[0,B],[0,3.1],[-.1,.4],[-.75,-.70],[PR.x,PR.z]].map(q=>sw(...q));
/* cicho: przy grobie nikt sam nie zagaduje */
/* Pedro poprawia kwiaty, prostuje się i stoi chwilę ze złożonymi rękami */
const FLORES={cicho:1,m:'pedro_flores',v:['arreglar','układać, porządkować'],zd:['Pedro está arreglando las flores de Teresa.','Pedro układa kwiaty Teresy.'],k:[0,.52,.44],rz:{},r(t,u){const c=t%30,d=gl(0,1.6,c)*gl(13.5,11.6,c),s=sin(t*2.1),q=sin(t*1.3+1);if(d>.02)for(const i of [0,1]){const e=i?-1:1;u.chwyt(i+1,mix(e*.045,e*(.062+.018*s),d),mix(.44,.385+.030*(i?s:q),d),mix(.20,.655+.020*q*e,d))}else for(const i of [0,1])u.chwyt(i+1,(i?-1:1)*.030,.44,.20);return{l:-1,p:-1,poch:.10+.30*d,kuca:.17*d,obr:.03*sin(t*.4)}}};
let BAR=null;const BARRER=()=>BAR??=(()=>{const z=ZAJECIA.maria.find(q=>q.v[0]==='barrer');return{...z,cicho:1,m:'rosa_tumba',zd:['La tía Rosa está barriendo la tumba de sus padres.','Ciocia Rosa zamiata grób swoich rodziców.']}})();
const pedroJest=({dz,h})=>dz%2===1&&h>=17.0&&h<18.3,rosaJest=({dz,h})=>dz%3===1&&h>=10.5&&h<12.1;

const ROZM={pedro:['cem_p','¿Vienes mucho al cementerio?','Często przychodzisz na cmentarz?','Cuando termino una silla, vengo y se lo cuento. Teresa siempre encontraba la pata coja.','Kiedy skończę krzesło, przychodzę i jej opowiadam. Teresa zawsze znajdowała nogę, która się kiwa.'],
  rosa:['cem_r','¿De quién es el cencerro del cementerio?','Czyj jest ten owczy dzwonek na cmentarzu?','De la oveja que más se perdía. Mi padre la quería más que a las otras.','Owcy, która najczęściej się gubiła. Tata kochał ją bardziej niż inne.'],
  benito:['cem_b','¿Por qué hay una muela en el cementerio?','Dlaczego na cmentarzu stoi kamień młyński?','Es para mi padre. Decía que el mármol no ha trabajado nunca.','To dla mojego taty. Mówił, że marmur nigdy w życiu nie pracował.'],
  mar:['cem_m','¿Quién lleva conchas al cementerio?','Kto nosi muszle na cmentarz?','Yo. A mi padre las flores no le decían nada.','Ja. Mojemu tacie kwiaty nic nie mówiły.']};
export function stworzCementerio({ja,S,P,osoby,npc,zrob,rozglos,poznaj,DZ,mow,zapisz,gosc}){
  const bl=()=>hypot(ja.x-CX,ja.z-CZ),wSr=q=>abs(q.x-CX)<A-.1&&abs(q.z-CZ)<B-.1,st=()=>S().cem?.l||'';
  let T=0,dz0=-9,ms=null,ile=-1,zeg=0;
  /* muszle leżące na grobie rybaka: dziewięć Mariny i te, które ktoś doniósł */
  function muszle(){const l='010010100'+st(),n=min(l.length,MUSZLE.length);if(n===ile||!RYB)return;ile=n;if(ms){scena.remove(ms);ms.traverse(o=>o.geometry?.dispose())}ms=new THREE.Group();const M=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,side:THREE.DoubleSide});for(let i=0;i<n;i++){const q=rng(900+i*13),s=l[i]==='1',m=new THREE.Mesh(s?spirala(q,.0155+q()*.004,{}):wachlarz(q,.048+q()*.018,q()*5|0),M);m.position.set(MUSZLE[i][0],LUPEK+.004,MUSZLE[i][1]);m.rotation.y=q()*6.28;m.castShadow=m.receiveShadow=true;ms.add(m)}ms.applyMatrix4(RYB);scena.add(ms)}
  /* skrzydło ustępuje temu, kto idzie, w tę stronę, w którą idzie; potem wraca, trochę się kołysząc */
  function furtka(dt){const l=[ja,...Object.values(osoby),...Object.values(npc)].filter(q=>q&&(q===ja||q.jest!==false)&&abs(q.x-CX)<.95&&abs(q.z-CZ-B)<1.25&&abs((q.y??CY)-CY)<1.2);let c=0,nd=9;for(const q of l){const z=q.z-CZ-B;if(abs(z)<nd){nd=abs(z);q.stronaB??=0;c=gl(1.12,.42,abs(z))*1.42}}
    if(!l.length)strona=0;else if(!strona&&c>.02){const q=l.reduce((a,b)=>abs(a.z-CZ-B)<abs(b.z-CZ-B)?a:b);strona=q.z>CZ+B?1:-1}
    for(const s of SKR){const cel=c*(strona||s.st||1);if(c>.02){s.st=strona;const p=s.k;s.k+=(cel-s.k)*(1-exp(-dt*7));s.v=(s.k-p)/max(dt,.001)}else{s.v+=(-s.k*5.5-s.v*2.3)*dt;s.k+=s.v*dt;if(abs(s.k)<.004&&abs(s.v)<.02){s.k=0;s.v=0}}s.g.rotation.y=s.k*s.e}
    const s=SKR[0];if(s&&bl()<16){const d=1-hypot(ja.x-CX,ja.z-CZ-B)/16;if(abs(s.v)>.5&&T-s.ost>2.2){s.ost=T;DZ.skrzyp?.(.55*max(.1,d))}if(s.by>.12&&abs(s.k)<=.12&&c<.02&&T-(s.kl||-9)>2){s.kl=T;DZ.klamka?.()}s.by=abs(s.k)}}
  let strona=0;
  return{
    regula(kto,d){if(gosc()||!['0','1'].includes(d.v))return;const s=S(),l=st();if(l.length>=MUSZLE.length-9)s.cem={l:l.slice(1)+d.v};else s.cem={l:l+d.v};ile=-1;rozglos()},
    tyk(dt){T+=dt;if(!SKR.length||bl()>75)return;const {h,dz}=S();furtka(dt);const nc=h>19.2||h<6.6;for(const g of SWIATLA)if(g.visible!==nc)g.visible=nc;if(nc&&bl()<14)SWIATLA.forEach((g,i)=>g.scale.y=1+.14*sin(T*9+i*2)+.08*sin(T*23+i));
      const sw_=dz%2===1?h>=17.35:h<21;if(SWIEZE&&SWIEZE.visible!==sw_){SWIEZE.visible=sw_;ZWIEDLE.visible=!sw_}
      if(DZWON){const a=.10*sin(T*1.7)*(.5+.5*sin(T*.23))+.03*sin(T*3.1);DZWON.g.rotation.z=a;DZWON.g.rotation.x=.05*sin(T*1.1);if(hypot(ja.x-DZWON.p.x,ja.z-DZWON.p.z)<9&&sin(T*.23)>.93&&T-zeg>7){zeg=T;DZ.cencerro?.(.22*(1-hypot(ja.x-DZWON.p.x,ja.z-DZWON.p.z)/10))}}
      if((ile<0||ile!==min(9+st().length,MUSZLE.length))&&bl()<60)muszle();if(!P.cem&&wSr(ja)){P.cem=1;zapisz()}},
    plan(id,C){if(id==='pedro'&&pedroJest(C))return{...sw(PO.x,PO.z),k:PO.k,zaj:FLORES,pilne:1,wej:DROGA_P};if(id==='rosa'&&rosaJest(C))return{...sw(PR.x,PR.z),k:PR.k,zaj:BARRER(),pilne:1,wej:DROGA_R};return null},
    /* muszlę kładzie się na brzegu grobu rybaka */
    oferty(daje,patrzy,of){if(!wSr(ja)||!RYB)return;const co=(P.plecak.concha||0)>0?'concha':(P.plecak.caracola||0)>0?'caracola':null;if(!co)return;const p=V(0,.10,.35).applyMatrix4(RYB),q=patrzy(p.x,p.y,p.z,2.4,.75,[.5,.25,.6]);patrzy.p=[p.x,p.y+.42,p.z];daje(q,()=>of('la tumba','grób',co==='concha'?'Deja una concha':'Deja una caracola',()=>{if(!(P.plecak[co]>0))return;P.plecak[co]--;P.cemW=1;zapisz();DZ.stuk?.();poznaj('la tumba','grób',null,true);zrob('cem',{v:co==='concha'?'0':'1'})}))},
    /* Marina widzi, że przybyła muszla, i mówi o tym, nie wiedząc, komu */
    wola(id){if(id!=='mar'||P.cemW!==1||S().h<8)return null;P.cemW=2;zapisz();return['Hay una concha nueva en la tumba de mi padre. No es mía.','Na grobie mojego taty leży nowa muszla. Nie moja.']},
    opcje(id){const q=ROZM[id];if(!q||!P.cem||(P.cemR??=[]).includes(id))return[];return[{es:q[1],pl:q[2],f:()=>{P.cemR.push(id);zapisz();mow(id,q[3],q[4])}}]},
    ustaw(){ile=-1},stan:()=>({k:SKR.map(s=>+s.k.toFixed(2)),ile,strona,sw:SWIEZE?.visible,noc:SWIATLA[0]?.visible}),miejsca:{PO:sw(PO.x,PO.z),PR:sw(PR.x,PR.z),GR,naGr:(n,x,z)=>sw(...naGr(n,x,z))}}}
