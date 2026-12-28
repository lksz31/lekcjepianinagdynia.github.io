/* Zakupy i gotowanie mieszkańców. Kto kupi coś u Loli albo u Paca, wkłada to do siatki, zanosi do domu i odkłada na blat.
   Wieczorem każdy gotuje u siebie: kroi jarzyny na plasterki, zdejmuje pokrywkę, zsuwa je z deski do garnka, miesza, próbuje, nakłada i je.
   U młynarzy gotuje Carmen, niesie garnek do stołu i nalewa całej rodzinie. Co i kiedy: cocina-dane.js.
   Kuchnie stoją: María przy piecu na prawej ścianie, młynarze przy piecu na lewej, Lola, Pedro, Luis, Inés i Luz – murowany blat przy lewej ścianie.
   Układ kuchni: x wzdłuż ściany (garnek −.20, talerz −.485, deska −.79), z od ściany ku kucharzowi (stoi w x −.46, z .80), y od podłogi. */
import {graj} from './nagrania.js';
import * as X from './silnik.js';
import {DOMY,KUCHNIE,DODATKI,NARZ} from './izby.js';
import {W_,kij,obrecz} from './obejscia.js';
import {GODZ} from './czas.js';
import {wiatr} from './wiatr.js';
import {chleb} from './pan.js';
import {ksztalt} from './bultos.js';
import {KUCHARZE,CZYNY,NAZWY,JARZYNY,FRIEGA} from './cocina-dane.js';
import {stworzFregado,SLOWA_FREGADO} from './fregado.js';
const {THREE,V,rng,macierz,daj,grupa,klocek,walec,toczony,kl,mix,scena}=X,{sin,cos,PI,abs,min,max,hypot,floor,atan2,sqrt}=Math,PR=.16;
const kul=(q,a=1,b=1,c=1,n=12)=>new THREE.SphereGeometry(q,n,max(6,n*.7|0)).scale(a,b,c),gl=u=>{u=kl(u,0,1);return u*u*(3-2*u)},trap=(p,a,b,d=.4)=>gl((p-a)/d)*gl((b-p)/d),lag=(k,dt)=>1-Math.exp(-dt*k),los=n=>{const s=sin(n*127.1+3.7)*43758.5453;return s-floor(s)};
/* gdzie stoi kuchnia: początek układu w domu [x, z, obrót], wysokość blatu; piec – żeliwna kuchnia już tam jest */
const GDZIE={maria:{o:D=>[D.A,-.7,-PI/2],piec:1,y:.70},benito:{o:D=>[-D.A,-1.5,PI/2],piec:1,y:.70},kram:{o:D=>[-D.A,-1.35,PI/2],y:.50,k:0xc8402e},pedro:{o:D=>[-D.A,1.12,PI/2],y:.62,k:0x5a6a4a,stolek:[.07,1.42]},luis:{o:D=>[-D.A,1.45,PI/2],y:.62,k:0x3f5f8a},ines:{o:D=>[-D.A,-2.25,PI/2],y:.62,k:0x2f6a78,stolek:[1.115,-.75]},luz:{o:D=>[-D.A,1.15,PI/2],y:.62,k:0x6a4a90},nuria:{o:D=>[D.A,.45,-PI/2],y:.62,k:0x5f8a7a},remedios:{o:D=>[-D.A,-.90,PI/2],y:.62,k:0xb5483a}};
/* gdzie na stole stoi talerz: x, y, z w domu */
const STOL={maria:{maria:[-1.96,.797,.62]},kram:{kram:[-1.02,.795,.70]},luis:{luis:[-1.35,.806,2.06]},luz:{luz:[.20,.785,.60]},pedro:{pedro:[.07,.462,1.42]},ines:{ines:[1.115,.462,-.75]},benito:{nico:[-.17,.785,-.85],trini:[1.27,.785,-.85],benito:[.10,.785,-.61],carmen:[1.0,.785,-.61]},nuria:{nuria:[-.89,.787,.98],salva:[-1.71,.787,.98],quique:[-1.30,.787,.73]},remedios:{remedios:[-1.22,.787,1.33]}};
const KOLT={nico:0xe08a2c,trini:0xf2c85a,benito:0x5f8fb5,carmen:0xe8c8a0,maria:0x9cc0d8,kram:0xe8c878,luis:0xf4efe2,luz:0xb8a0d0,pedro:0xd8cbb0,ines:0x8fb8a8,salva:0x7fa0a8,nuria:0xf0e6d0,quique:0xd8a24a,remedios:0xf0e6d0};
const GAR=[-.20,.32],TAL=[-.485,.17],DES=[-.79,.30],KU=[-.46,.80];
/* dwie rodziny jedzą razem: kto gotuje, stawia garnek na stole i nalewa po kolei; mes: gdzie wtedy stoi, gar: gdzie stoi garnek. Dom nazywa się od osoby, która zmywa. */
const ROD={carmen:{dom:'benito',kol:['nico','trini','benito','carmen'],mes:{x:.55,z:-.03,k:PI,gar:[.55,.785,-.55]}},salva:{dom:'nuria',kol:['quique','nuria','salva'],mes:{x:-1.30,z:1.68,k:PI,gar:[-1.30,.787,1.15]}}};
/* przebieg: trzy jarzyny po siedem sekund, pokrywka, deska nad garnkiem, mieszanie, nakładanie */
const TV=[0,7,14],LID=21,TIP=22.8,MIE=27.4,T0=39.5,NAL=2.6,LB=T0+2*NAL,TAK=LB+1.4,TS=TAK+1.5,TC=T0+2.4,JE=40,SR=1.4+4*NAL+1.4;
const naT=K=>ROD[K.kto]?TC:TS;

/* ---------- meble: murowany blat z kafelkami, kuchenka na gaz z butlą, półka ---------- */
const r=rng(90217),odc=(k,a=.09)=>new THREE.Color(k).multiplyScalar(1-a+r()*a*2);
function meble(D,id){const g=GDZIE[id],[x0,z0,ry]=g.o(D),yb=g.y,{na}=NARZ,S=(...a)=>NARZ.S(...a),L=g.piec?[-1.10,-.50]:[-1.10,.10],sz=L[1]-L[0],sr=(L[0]+L[1])/2,h=yb-.045;
  const p=V(KU[0],0,KU[1]).applyMatrix4(macierz(x0,0,z0,ry));KUCHNIE[id]={x:p.x,z:p.z,k:ry+PI,kto:KTO[id],get zaj(){return kuchnie[id]?.zaj||null},pory:[],trwa:(h,C)=>trwa(id,h,C)};
  const RD=ROD[KTO[id]],MES=RD?.mes;if(RD){KUCHNIE[id].myj={x:p.x,z:p.z,k:ry+PI,trwa:(h,C)=>!!FR?.trwa(id,KTO[id],h,C,2),get zaj(){return kuchnie[id]?.zajW||null}};KUCHNIE[id].mes2={x:MES.x,z:MES.z,k:MES.k,trwa:(h,C)=>!!FR?.trwa(id,KTO[id],h,C,1),get zaj(){return kuchnie[id]?.zajZ||null}};
  KUCHNIE[id].mes={x:MES.x,z:MES.z,k:MES.k,trwa:(h,C)=>podaje(id,h,C),get zaj(){return kuchnie[id]?.zajM||null}}}
  na(x0,0,z0,ry,()=>{
    for(const x of g.piec?[L[0]+.035,L[1]-.035]:[L[0]+.035,-.49,L[1]-.035])daj('tynk',klocek(.07,h,.50),x,h/2,.25,0,0,0,0xf4eadb);daj('tynk',klocek(sz,h,.03),sr,h/2,.015,0,0,0,0xe9dcc6);daj('tynk',klocek(sz,.05,.49),sr,.025,.245,0,0,0,0xe2d2b8);
    daj('drewno',klocek(sz+.03,.045,.55),sr,yb-.0235,.275,0,0,0,0x8a6844);
    const n=Math.round(sz/.118),a=sz/n;for(let i=0;i<n;i++)for(let j=0;j<5;j++)daj('gladki',klocek(a-.007,.010,.098),L[0]+a*(i+.5),yb-.002,.055+j*.105,0,0,0,odc((i+j)%2?0xf0ebdd:g.k||0x5f8fb5,.05));
    for(let i=0;i<n;i++)for(let j=0;j<2;j++)daj('gladki',klocek(a-.007,.098,.010),L[0]+a*(i+.5),yb+.058+j*.105,.006,0,0,0,odc((i+j)%2?g.k||0x5f8fb5:0xf0ebdd,.05));S('el azulejo','kafelek',-.92,yb+.10,.02,.12);S('el poyo','murowany blat (w kuchni)',-.79,yb-.02,.54,.16);
    /* za zasłonką stoją wiadra i ziemniaki */const zx=g.piec?[-1.03,-.57]:[-1.03,-.53],m=9,b=(zx[1]-zx[0])/m;for(let i=0;i<m;i++)daj('kolor',klocek(b*1.12,h-.09,.010),zx[0]+b*(i+.5),(h-.09)/2+.055,.462+(i%2?.012:-.006),(i%2?1:-1)*.25,0,0,odc(i%3?0xf0e6d0:g.k||0x5f8fb5,.06));daj('zelazo',walec(.005,.005,zx[1]-zx[0]+.06,6).rotateZ(PI/2),(zx[0]+zx[1])/2,h-.030,.468);S('la cortina','zasłona',-.80,h*.5,.47,.18);
    /* półka: sól, oliwa, pieprz */na(-.74,0,0,0,()=>NARZ.polka(.68,yb+.40,.17,0x9a7650));const y=yb+.418;daj('kolor',toczony([[0,0],[.038,0],[.042,.02],[.040,.075],[.030,.088],[0,.088]],20),-1.00,y,.085,0,0,0,0xf4efe2);daj('drewno',walec(.026,.028,.024,14),-1.00,y+.098,.085,0,0,0,0xb98a5c);S('la sal','sól',-1.00,y+.05,.085,.08);
    daj('szklo',toczony([[0,0],[.030,0],[.034,.015],[.034,.12],[.012,.165],[.011,.20],[0,.20]],18),-.90,y,.08,0,0,0,0xd8b040);daj('drewno',walec(.010,.009,.025,8),-.90,y+.21,.08,0,0,0,0xb08050);S('el aceite','oliwa',-.90,y+.10,.08,.09);
    /* mała lampa naftowa na ścianie nad blatem: bez niej kucharz sam sobie zasłania światło; pali się razem z lampą w izbie */{const x=-.34,y=yb+.86,z=.30;/* blaszany krążek za płomieniem odbija światło na blat */daj('metal',walec(.075,.075,.008,24).rotateX(PI/2),x,y+.07,.030,0,0,0,0xd8d2c0);kij(x,y-.035,.01,x,y-.035,.10,.007,0xc8a040,'metal');daj('metal',toczony([[0,-.075],[.030,-.072],[.044,-.050],[.042,-.022],[.018,-.008],[.016,.010],[0,.010]],22),x,y,.12,0,0,0,0xc8a040);daj('szklo',toczony([[.015,.010],[.025,.035],[.026,.055],[.014,.095],[.012,.170],[.013,.173]],18),x,y,.12);daj('lampa_'+id,kul(.014,1,2,.8),x,y+.040,.12);S('el aplique','kinkiet',x,y+.04,.12,.12);X.lampy.push(Object.assign(V(x,y-.02,z+.02).applyMatrix4(X.tu()),{dom:id,wsr:1,mala:1,pali:()=>D.sw,moc0:1.15}))}
    if(!g.piec){/* kuchenka na dwa palniki i pomarańczowa butla pod blatem */const yk=yb+.003;daj('gladki',klocek(.40,.045,.36),-.20,yk+.026,.31,0,0,0,0xf2ede0);daj('metal',klocek(.40,.012,.015),-.20,yk+.012,.492,0,0,0,0x9aa0a6);for(const e of [-1,1])daj('gladki',walec(.017,.019,.022,14).rotateX(PI/2),-.20+e*.10,yk+.026,.500,0,0,0,0x2a2a2c);
      daj('zelazo',toczony([[0,0],[.045,0],[.050,.010],[.032,.018],[0,.019]],20),-.20,yk+.048,GAR[1]);daj('zelazo',obrecz(.095,.005,26).rotateX(PI/2),-.20,yk+.066,GAR[1]);for(let i=0;i<4;i++)daj('zelazo',klocek(.075,.007,.007),-.20+sin(i*PI/2+.785)*.085,yk+.070,GAR[1]+cos(i*PI/2+.785)*.085,i*PI/2-.785);S('el hornillo','kuchenka gazowa (mała)',-.06,yk+.03,.49,.12);
      const o=0xe06a1e;daj('gladki',toczony([[0,.012],[.125,.012],[.138,.030],[.140,.26],[.120,.315],[.060,.345],[.040,.350],[0,.350]],30),-.20,.05,.25,0,0,0,o);daj('zelazo',obrecz(.126,.010,28).rotateX(PI/2),-.20,.058,.25,0,0,0,0x9a4a18);daj('gladki',obrecz(.062,.009,20,PI*1.5).rotateX(PI/2),-.20,.415,.25,0,0,0,o);for(const e of [0,1,2])daj('gladki',walec(.007,.007,.05,6),-.20+sin(e*2.1)*.062,.392,.25+cos(e*2.1)*.062,0,0,0,o);daj('metal',walec(.016,.020,.05,12),-.20,.42,.25,0,0,0,0xc8a040);
      const l=[[-.20,.44,.25],[-.10,.45,.30],[-.04,.40,.44],[-.02,yb-.05,.50],[-.06,yk+.02,.50]];for(let i=1;i<l.length;i++)kij(...l[i-1],...l[i],.007,0xd87a30,'gladki',.007);S('la bombona','butla z gazem',-.20,.24,.36,.16)}
    if(!g.piec)NARZ.bl(L[0]+.18,.27,L[1]-.18,.27,.27);else NARZ.bl(L[0]+.16,.27,L[1]-.16,.27,.25)});
  if(g.stolek)na(g.stolek[0],0,g.stolek[1],.4,()=>{daj('drewno',walec(.185,.175,.030,28),0,.446,0,0,0,0,0xb98a5c);for(let i=0;i<3;i++){const a=i*2.094;kij(sin(a)*.10,.435,cos(a)*.10,sin(a)*.17,0,cos(a)*.17,.016,0x8a6844)}NARZ.mu(0,0,.16);S('la mesita','stolik',0,.44,.14,.14)})}
const KTO={};for(const k in KUCHARZE)KTO[KUCHARZE[k].dom]=k;for(const id in GDZIE)DODATKI[id]=D=>meble(D,id);
/* którą godzinę liczy się jako dalszy ciąg wieczoru */
const wiecz=h=>h<5?h+24:h,kuchnie={};let FR=null;
const RANO={maria:[5.05,6.1],benito:[6.4,8.3]};
/* druga część kolacji w rodzinie: osoba, która gotuje, stoi z garnkiem przy stole i nalewa */
function podaje(id,h,C){const K=kuchnie[id],hh=wiecz(h);if(C?.proba||!K){const a=KUCHARZE[KTO[id]].od+TC/GODZ;return hh>=a&&hh<a+SR/GODZ+.05}return K.p>=TC&&K.s<SR&&hh<22.4}
function trwa(id,h,C){const K=kuchnie[id],a=KUCHARZE[KTO[id]].od,hh=wiecz(h),r=RANO[id];if(r&&h>=r[0]&&h<r[1])return true;if(hh<a)return false;const T=(ROD[KTO[id]]?TC:TS)/GODZ;if(C?.proba||!K?hh<a+T:K.p<naT(K)&&hh<a+T+.7)return true;return !ROD[KTO[id]]&&!!FR?.trwa(id,KTO[id],h,C,2)}

/* ---------- jarzyny z plasterków: profil (0 – prawy koniec, 1 – lewy), długość, liczba cięć, skórka, środek ---------- */
const JAR={zanahoria:{L:.17,n:7,f:u=>.020*sqrt(min(1,u*14))*(1-.55*u),k:[0xe87a1c,0xf4a040]},cebolla:{L:.080,n:5,f:u=>.040*sqrt(max(0,1-(2*u-1)**2)),k:[0xc98a3e,0xf6eedc]},patata:{L:.105,n:5,f:u=>.037*Math.pow(max(0,1-(2*u-1)**2),.42),k:[0xb08a5a,0xf0dc98]},ajo:{L:.050,n:4,f:u=>.026*sqrt(max(0,1-(2*u-1)**2)),k:[0xf0e8d8,0xfaf4e2]},tomate:{L:.082,n:5,f:u=>.044*Math.pow(max(0,1-(2*u-1)**2),.46),k:[0xd8301c,0xf0604a]},pimiento:{L:.115,n:6,f:u=>.036*Math.pow(max(0,1-(2*u-1)**4),.6)*(1-.22*u),k:[0xc8201a,0xe8604a]},calabacin:{L:.175,n:7,f:u=>.027*Math.pow(max(0,1-(2*u-1)**6),.5),k:[0x4a7230,0xe8eebc]},calabaza:{L:.125,n:6,f:u=>.046*Math.pow(max(0,1-(2*u-1)**4),.5),k:[0xd87a20,0xf6b040]},queso:{L:.12,n:5,f:()=>.034,k:[0xe0b040,0xf6e6a0]},pan:{L:.16,n:6,f:u=>.038*Math.pow(max(0,1-(2*u-1)**4),.5),k:[0xb8783a,0xf4e6c8]}};
const plaster=(j,i)=>grupa(()=>{const J=JAR[j],a=i/J.n,b=(i+1)/J.n,p=[],m=(a+b)/2;for(let q=0;q<=4;q++){const u=a+(b-a)*q/4;p.push([max(.0008,J.f(kl(u,0,1))),(m-u)*J.L])}p.reverse();
  w_(()=>{daj('kolor',new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),18),0,0,0,0,0,0,odc(J.k[0],.05));const e=p[p.length-1],d=p[0];daj('kolor',new THREE.CircleGeometry(e[0]*.985,18).rotateX(-PI/2),0,e[1]+.0002,0,0,0,0,i?J.k[1]:J.k[0]);daj('kolor',new THREE.CircleGeometry(d[0]*.985,18).rotateX(PI/2),0,d[1]-.0002,0,0,0,0,i<J.n-1?J.k[1]:J.k[0]);
    if(j==='cebolla'&&i)for(const q of [.45,.72])daj('kolor',new THREE.TorusGeometry(e[0]*q,.0011,4,18).rotateX(PI/2),0,e[1]+.0006,0,0,0,0,0xc8b090);if(j==='zanahoria'&&i)daj('kolor',new THREE.CircleGeometry(e[0]*.45,12).rotateX(-PI/2),0,e[1]+.0008,0,0,0,0,0xffc060);if(j==='tomate'&&i)for(let q=0;q<5;q++)daj('kolor',kul(.0045,1,.4,1.5,6),sin(q*1.257)*e[0]*.55,e[1]+.0006,cos(q*1.257)*e[0]*.55,q*1.257,0,0,0xf4d070);if(j==='calabacin'&&i)for(let q=0;q<7;q++)daj('kolor',kul(.0022,1,.4,1.6,5),sin(q*.9)*e[0]*.42,e[1]+.0006,cos(q*.9)*e[0]*.42,q*.9,0,0,0xf8f6e0);if(j==='pimiento'&&i)daj('kolor',new THREE.CircleGeometry(e[0]*.60,12).rotateX(-PI/2),0,e[1]+.0008,0,0,0,0,0x9a1a14)})});
const w_=f=>X.w(macierz(0,0,0,0,0,-PI/2),f);

/* ---------- para i dym ---------- */
const DYM_V=`attribute vec4 aS;uniform float uT,uW,uR,uD,uM;uniform vec3 uP;uniform vec2 uWi;varying float vA,vF;
void main(){float f=fract(uT*aS.w+aS.x),a=aS.y*6.283;vec3 p=uP+vec3(sin(a+f*3.*aS.z)*uR*(.35+f),f*uW,cos(a+f*2.6)*uR*(.35+f));p.xz+=uWi*f*f;vA=uM*smoothstep(0.,.18,f)*(1.-smoothstep(.45,1.,f));vF=aS.x*9.+f*2.;vec4 q=modelViewMatrix*vec4(p,1.);gl_PointSize=uD*(.45+f*1.25)*(.7+aS.z*.6)/max(.2,-q.z);gl_Position=projectionMatrix*q;}`;
const DYM_F=`uniform vec3 uK;varying float vA,vF;float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 u=gl_PointCoord*2.-1.;float d=length(u)+(n(u*2.2+vF)-.5)*.75;float a=vA*(1.-smoothstep(.25,.95,d));if(a<.004)discard;gl_FragColor=vec4(uK*(.90+.16*n(u*3.+vF*1.7)),a);
#include <colorspace_fragment>
}`;
export function dym(ile,o){const g=new THREE.BufferGeometry(),a=new Float32Array(ile*4);for(let i=0;i<ile;i++)a.set([i/ile,los(i*3+1),los(i*5+2),o.v*(.8+.4*los(i*7+3))],i*4);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(ile*3),3));g.setAttribute('aS',new THREE.BufferAttribute(a,4));
  const m=new THREE.Points(g,new THREE.ShaderMaterial({vertexShader:DYM_V,fragmentShader:DYM_F,transparent:true,depthWrite:false,uniforms:{uT:{value:0},uW:{value:o.wys},uR:{value:o.roz},uD:{value:1},uM:{value:0},uP:{value:V()},uWi:{value:new THREE.Vector2()},uK:{value:new THREE.Color(o.k)}}}));m.frustumCulled=false;m.renderOrder=6;m.visible=false;scena.add(m);
  return{m,ust(p,moc,t,wi=[0,0]){const u=m.material.uniforms;m.visible=moc>.01;if(!m.visible)return;u.uP.value.copy(p);u.uM.value=moc;u.uT.value=t;u.uWi.value.set(...wi);u.uD.value=o.d*X.rend.domElement.height*X.kam.projectionMatrix.elements[5]*.5}}}

/* ---------- naczynia i narzędzia ---------- */
const GARNEK=k=>grupa(()=>{daj('gladki',toczony([[0,0],[.120,0],[.132,.010],[.134,.095],[.142,.100],[.141,.105],[.128,.102],[.126,.014],[.115,.008],[0,.008]],34),0,0,0,0,0,0,k);daj('kolor',toczony([[.1285,.101],[.1435,.1035],[.1425,.1062],[.1285,.1035]],34),0,0,0,0,0,0,0x1d2430);for(const e of [-1,1])daj('gladki',obrecz(.028,.0065,14,PI).rotateX(PI/2).rotateY(e*PI/2+PI),e*.133,.082,0,0,0,0,k)});
const TAPA=k=>grupa(()=>{daj('gladki',toczony([[0,.026],[.05,.022],[.105,.010],[.138,.002],[.142,-.002],[.136,-.003],[.10,.004],[0,.020]],34),0,0,0,0,0,0,k);daj('kolor',toczony([[.137,.0032],[.1432,-.0015],[.1405,-.0035],[.136,-.002]],34),0,0,0,0,0,0,0x1d2430);daj('gladki',kul(.015,1,.8,1),0,.044,0,0,0,0,0x1d2430);daj('metal',walec(.006,.006,.02,8),0,.030,0)});
const DESKA=()=>grupa(()=>{daj('drewno',klocek(.36,.020,.24),0,0,0,0,0,0,0xd2b07c);daj('drewno',klocek(.361,.021,.018),0,0,-.085,0,0,0,0xb98a5c);for(let i=0;i<9;i++)daj('kolor',klocek(.0012,.0006,.05+.06*los(i)),-.13+i*.022,.0102,(los(i+9)-.5)*.10,(los(i+4)-.5)*.3,0,0,0xa8845a)});
/* ostrze w dół, czubek ku −z, trzonek ku +z */
const NOZ=()=>grupa(()=>{const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(.13,0);s.quadraticCurveTo(.175,.004,.180,.030);s.lineTo(0,.034);daj('metal',new THREE.ExtrudeGeometry(s,{depth:.0018,bevelEnabled:false}).translate(0,0,-.0009).rotateY(PI/2),0,0,0,0,0,0,0xd4d8dc);daj('drewno',klocek(.016,.024,.105),0,.020,.053,0,0,0,0x5a3a24);for(const z of [.025,.075])daj('metal',walec(.003,.003,.018,6).rotateZ(PI/2),0,.020,z,0,0,0,0xc8a040)});
/* czerpak na dole w początku układu, trzonek w górę */
const LYZKA=()=>grupa(()=>{daj('drewno',kul(.024,1,1.35,.42,14),0,.012,0,0,0,0,0xc89a62);kij(0,.030,0,0,.30,0,.0075,0xc89a62,'drewno',.006)});
const CHOCHLA=()=>grupa(()=>{daj('metal',toczony([[0,-.030],[.018,-.026],[.031,-.012],[.035,.004],[.033,.004],[.029,-.011],[.016,-.023],[0,-.027]],20),0,0,0,0,0,0,0xb8bec4);kij(0,.002,.034,0,.27,.050,.0050,0xb8bec4,'metal',.004);daj('metal',obrecz(.010,.0035,10,PI*1.4),0,.278,.044,PI/2,0,0,0xb8bec4)});
const TALERZ=k=>grupa(()=>daj('gladki',toczony([[0,0],[.048,0],[.052,.004],[.082,.024],[.108,.032],[.112,.036],[.106,.0365],[.080,.029],[.050,.009],[0,.007]],30),0,0,0,0,0,0,k));
const LYZKA_S=()=>grupa(()=>{daj('metal',new THREE.CylinderGeometry(.0045,.006,.15,7).rotateX(PI/2),0,0,.06,0,0,0,0xc8c8cc);daj('metal',kul(.019,.8,.32,1.25,10),0,-.003,.148,0,0,0,0xd0d0d4)});
const BUKA=()=>[0,1,2,3,4,5].map(i=>grupa(()=>{const a=i/6,b=(i+1)/6,L=.42,f=u=>.041*Math.pow(max(0,1-(2*u-1)**6),.4);X.w(macierz(0,0,0,0,0,-PI/2),()=>{for(const e of [-1,1]){const p=[];for(let q=0;q<=3;q++){const u=a+(b-a)*q/3;p.push(new THREE.Vector2(max(.001,f(u)),(.5-u)*L))}p.reverse();daj('kolor',new THREE.LatheGeometry(p,10,e>0?0:PI,PI),e*.007,0,0,0,0,0,e>0?0xb98046:0xcf9a5c)}{const m=(a+b)/2,k=i&&i<5?1:.8;daj('kolor',new THREE.CylinderGeometry(f(m)*.9*k,f(m)*.9*k,L/6*(i&&i<5?.97:.5),12),0,(.5-m)*L+(i?i<5?0:.010:-.010),0,0,0,0,0xf3e0b4)}daj('kolor',klocek(.012,L/6,.084),0,(.5-(a+b)/2)*L,0,0,0,0,i%2?0xf0d890:0xd87a5a)})}));
/* siatka na zakupy: sznurkowe oczka, w środku widać, co kupione */
const PRO=[[.006,0],[.010,-.09],[.055,-.15],[.088,-.22],[.082,-.29],[.040,-.335],[.004,-.345]];
const SIATKA=rz=>{const g=grupa(()=>{const N=11,M=12,f=u=>{const a=u*(PRO.length-1),i=min(PRO.length-2,floor(a)),e=a-i;return[mix(PRO[i][0],PRO[i+1][0],e),mix(PRO[i][1],PRO[i+1][1],e)]};for(const s of [-1,1])for(let j=0;j<N;j++)for(let i=0;i<M;i++){const [ra,ya]=f(.17+.83*i/M),[rb,yb]=f(.17+.83*(i+1)/M),a=j/N*2*PI+s*i*.30,b=a+s*.30,p=V(sin(a)*ra,ya,cos(a)*ra),q=V(sin(b)*rb,yb,cos(b)*rb),d=q.clone().sub(p),l=new THREE.CylinderGeometry(.0021,.0021,d.length(),4);l.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));daj('kolor',l,(p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2,0,0,0,0xd8483a)}
    for(const e of [-1,1]){kij(0,0,e*.010,e*.006,-.10,e*.012,.0035,0xd8483a,'kolor');daj('kolor',obrecz(.013,.0035,10),e*.004,-.006,0,0,0,0,0xc03a30)}});
  const t=grupa(()=>{if(rz==='pan'){X.w(macierz(.012,-.150,-.024,0,0,.16),()=>chleb('barra',0,0,0,PI/2,1,0,0,PI/2))}else if(rz==='sardina'){for(let i=0;i<3;i++)X.w(macierz((i-1)*.030,-.285-i%2*.02,(i-1)*.012,.4+i*.5,0,1.25+i*.12),()=>ksztalt('sardina',X.rng(5+i)))}else for(let i=0;i<6;i++){const a=i*2.4,d=i<3?.038:.036,y=i<3?-.325:-.262;X.w(macierz(sin(a)*d,y,cos(a)*d,a,rz==='zanahoria'?-1.2:0,0,.86),()=>W_[rz]?.())}});g.add(t);scena.add(g);g.tresc=t;return g};
const MARCHEW=()=>[0,1,2,3,4,5,6].map(i=>plaster('zanahoria',i));

export function stworzCocina(G){
  const {npc,ja,P,zapisz,mow,doSiebie,lubGo,poznaj,DZ}=G,S=()=>G.S(),dom=G.dom,zak={},_a=V(),_b=V(),_q=new THREE.Quaternion(),_e=new THREE.Euler();let T=0;
  const danie=(K,dz=S().dz)=>K.o.d[dz%2?0:1],blisko=(p,z)=>max(0,1-hypot(p.x-ja.x,p.y-(ja.y||0)-1,p.z-ja.z)/z),wDomu=id=>(G.wewn()||'').replace(/2$/,'')===id;
  /* ---------- budowa ---------- */
  function buduj(id){const D=DOMY[id];if(!D?.wn||!D.KU&&!D.KUc)return null;const g=GDZIE[id],[x0,z0,ry]=g.o(D),kto=KTO[id],M=D.m.clone().multiply(macierz(0,PR,0)).multiply(macierz(x0,0,z0,ry)),gr=new THREE.Group();gr.matrixAutoUpdate=false;gr.matrix.copy(M);scena.add(gr);
    const o=KUCHARZE[kto],add=q=>{gr.add(q);return q},yb=g.y+.004,yp=g.piec?.713:g.y+.080,K=kuchnie[id]={id,D,kto,o,gr,M,Mi:M.clone().invert(),yb,yp,p:0,s:0,sila:0,r:0,je:{},siad:{},nab:{},zajB:{},gar:add(GARNEK(o.garnek)),tapa:add(TAPA(o.garnek)),des:add(DESKA()),noz:add(NOZ()),lyz:add(LYZKA()),cho:add(CHOCHLA()),tal:{},lys:{},jarz:{},poz:V(KU[0],0,KU[1]).applyMatrix4(M)};
    K.M.elements.length;const zup=new THREE.MeshStandardMaterial({roughness:.35,color:o.d[0].kol});K.woda=new THREE.Mesh(new THREE.CircleGeometry(1,30).rotateX(-PI/2),zup);K.woda.receiveShadow=true;gr.add(K.woda);K.wch=new THREE.Mesh(new THREE.CircleGeometry(.029,16).rotateX(-PI/2),zup);K.cho.add(K.wch);
    const Mi=D.m.clone().multiply(macierz(0,PR,0)).premultiply(K.Mi);K.wDom=(x,y,z)=>V(x,y,z).applyMatrix4(Mi);
    for(const i in STOL[id]){const [x,y,z]=STOL[id][i],t=K.tal[i]=add(TALERZ(KOLT[i]));t.st=K.wDom(x,y,z);t.zup=new THREE.Mesh(new THREE.CircleGeometry(1,24).rotateX(-PI/2),zup);t.add(t.zup);t.kaw=[0,1,2,3,4].map(j=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.011,7,5).scale(1.2,.6,1),new THREE.MeshStandardMaterial({roughness:.7}));m.position.set(sin(j*2.4)*.034,0,cos(j*2.4)*.034);t.add(m);return m});const l=K.lys[i]=add(LYZKA_S());
      const d=K.wDom(x,y,z).sub(K.wDom(...ZA[id]?.[i]||[x,y,z+.4]));d.y=0;d.normalize();t.przod=d;const b=V(d.z,0,-d.x);l.sp=t.st.clone().addScaledVector(b,-.15).addScaledVector(d,-.07).add(V(0,.008,0));l.sk=atan2(d.x,d.z)}
    K.kaw=[];for(let i=0;i<26;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.014,8,6).scale(1.15,.55,1),new THREE.MeshStandardMaterial({roughness:.7}));m.castShadow=false;m.visible=false;gr.add(m);K.kaw.push(m)}
    if(!g.piec){X.mat.plomien??=new THREE.MeshBasicMaterial({color:0x7ab4ff,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending});K.plo=add(grupa(()=>{for(let i=0;i<14;i++){const a=i*PI/7;daj('plomien',walec(.0015,.009,.034,7),-.20+sin(a)*.046,g.y+.066,GAR[1]+cos(a)*.046)}}));K.plo.traverse(m=>{m.castShadow=false})}
    K.para=dym(11,{v:.42,wys:.52,roz:.085,k:0xf4f2ee,d:.17});FR.dodaj(K);return K}
  function jarzyny(K){const d=danie(K);if(K.danie===d&&K.jd)return K.jd;for(const k in K.jarz)for(const l of K.jarz[k])for(const m of l.s)m.visible=false;K.danie=d;const kl_=d.sk.join();K.jd=K.jarz[kl_]??=d.sk.map((j,nr)=>{const J=JAR[j],s=[];for(let i=0;i<J.n;i++){const m=plaster(j,i);K.gr.add(m);s.push(m)}let rm=0;for(let u=0;u<=1;u+=.05)rm=max(rm,J.f(u));return{j,J,s,rm,nr}});
    K.woda.material.color.set(d.kol);const c=d.sk.map(j=>new THREE.Color(JAR[j].k[1])),b=d.sk.map(j=>new THREE.Color(JAR[j].k[0]));K.kaw.forEach((m,i)=>m.material.color.copy(i%4?c[i%3]:b[i%3]));for(const i in K.tal)K.tal[i].kaw.forEach((m,j)=>m.material.color.copy(c[j%3]));return K.jd}
  const daj1=(o,x,y,z,ry=0,rx=0,rz=0)=>{o.position.set(x,y,z);o.quaternion.setFromEuler(_e.set(rx,ry,rz,'YXZ'))};
  /* odchylenie narzędzia: tip – gdzie jest czerpak, dir – dokąd biegnie trzonek */
  const _y=V(0,1,0),_d=V(),stawia=(o,x,y,z,dx,dy,dz,e,R)=>{/* e: 0 leży na blacie (R), 1 pracuje */_q.setFromUnitVectors(_y,_d.set(dx,dy,dz).normalize());o.position.set(mix(R[0],x,e),mix(R[1],y,e)+.10*sin(PI*e)*(e<1?1:0),mix(R[2],z,e));o.quaternion.setFromEuler(_e.set(PI/2,0,0,'YXZ')).slerp(_q,e)},nar=(o,x,y,z)=>{o.updateMatrix();return V(x,y,z).applyMatrix4(o.matrix)};
  /* chochla: z garnka A do talerza B; c 0–1 */
  function nalej(K,A,B,c,e,R){const dip=c<.16?c/.16:c<.30?1:c<.42?1-(c-.30)/.12:0,go=gl((c-.40)/.20)-gl((c-.80)/.20),wyl=gl((c-.60)/.08)-gl((c-.76)/.06),x=mix(A.x,B.x,go),z=mix(A.z,B.z,go),y=mix(A.y+.17-.125*gl(dip),B.y+.10,go)+.05*sin(PI*kl(go,0,1)),k=V(K.ks.x-x,0,K.ks.z-z);k.y=0;k.normalize();
    stawia(K.cho,x,y,z,k.x*.42,.90,k.z*.42,e,R);if(wyl>.01){_q.setFromAxisAngle(V(k.z,0,-k.x),-0).multiply(new THREE.Quaternion().setFromAxisAngle(V(k.x,0,k.z),1.15*wyl));K.cho.quaternion.premultiply(_q)}K.wch.visible=c>.26&&c<.72;K.wch.position.y=-.006;return{leje:c>.60&&c<.78,L:gl((c-.60)/.16)}}
  /* ---------- układ wszystkiego na blacie w chwili p; zwraca, czego trzymają się dłonie (w układzie kuchni) ---------- */
  function uklad(K,q,dt){const jd=jarzyny(K),{p,yb,yp,sila}=K,R={},T_=naT(K),h=q?.h||1.3;K.ks=V(KU[0],0,KU[1]);
    /* deska */const tip=p-TIP,eT=trap(tip,.45,3.75,1.0)*(tip>0&&tip<4.4?1:0),bx=mix(DES[0],-.472,eT),by=mix(yb+.010,yp+.275,eT),bz=DES[1]+.01*eT;daj1(K.des,bx,by,bz,0,0,-.66*gl(eT*1.6-.6));K.des.updateMatrix();
    if(tip>0&&tip<4.3){R[1]={k:'des',p:nar(K.des,-.165,.004,.03)};R[2]={k:'des',p:nar(K.des,.02,.004,.122)}}
    /* jarzyny */let w_gar=0,ile=0,noz=null;for(const v of jd){const {J,s,rm,nr}=v,t=p-TV[nr],xl=-.165,me=gl((t-.2)/.85),cx=mix([-1.015,-.835,-.665][nr],DES[0]+xl+J.L/2,me),cy=mix(yb+rm,yb+.020+rm,me)+.075*sin(PI*me),cz=mix(.075,DES[1],me),jest=K.maJ(nr);
      const ciecie=5.1/(J.n-1);if(t>=0&&t<7){if(t<6.3)R[1]={k:'j'+nr,p:V(max(cx-J.L*.34,DES[0]+xl+.012),cy+rm*.75+.012,cz+.012)};const c=kl((t-1.1)/5.1,0,.9999)*(J.n-1),i=floor(c),f=t<1.1||t>6.2?.3:c-i,x=DES[0]+xl+J.L*(1-(i+1)/J.n),y=f<.58?1:f<.72?1-(f-.58)/.14:(f-.72)/.28;noz={x:t<1.1?DES[0]+xl+J.L*(1-1/J.n)+.02:t>6.2?DES[0]+.04:x,y:yb+.0205+(rm*2+.030)*gl(y),i:t>1.1&&t<6.2?nr*10+i+(f>.70?.5:0):-1};if(K.dn!==noz.i&&noz.i%1===.5&&dt)G.dzw(K,'ciach');K.dn=noz.i}
      for(let i=0;i<J.n;i++){const m=s[i];m.visible=jest;if(!jest)continue;ile++;const tc=TV[nr]+1.1+ciecie*(min(i,J.n-2)+.72),u=(i+.5)/J.n,f=gl((p-tc)/.22);if(p<tc){m.position.set(cx+J.L*(.5-u),cy,cz);m.quaternion.identity();continue}
        const n=nr*9+i,lx=.125+(los(n)-.5)*.055,lz=[-.078,.0,.078][nr]+(los(n+40)-.5)*.045,ly=.0105+J.L/J.n*.5+.010*(i%3)*(1-.3*los(n+9)),zl=nr*J.n+i,tz=1.55+1.75*((i+.5)/J.n*.34+nr*.33),g=tip-tz;
        let px=lx,py=ly,pz=lz,sp=0;if(g>0){const a=min(1,g/.34),b=kl((g-.34)/.30,0,1);px=mix(lx,.178,a*a);sp=b;if(b>=1){m.visible=false;w_gar++;continue}}
        _a.set(mix(DES[0]+xl+J.L*(1-u)-DES[0],px,f),mix(.0105+rm,py,f)+.012*sin(PI*f),mix(0,pz,f)).applyMatrix4(K.des.matrix);if(sp){_a.x=mix(_a.x,GAR[0]+(los(n+3)-.5)*.12,sp);_a.z=mix(_a.z,GAR[1]+(los(n+5)-.5)*.12,sp);_a.y=mix(_a.y,yp+.04,sp*sp)}m.position.copy(_a);m.quaternion.setFromEuler(_e.set(0,los(n+7)*6*f,(PI/2+(los(n+8)-.5)*.35)*f+sp*4,'YXZ')).premultiply(_q.copy(K.des.quaternion).slerp(K.des.quaternion,1))}
    }
    let zJ=0;for(const v of jd)zJ+=v.J.n;const wG=p>=MIE?1:w_gar/zJ;if(wG>(K.wG||0)+.001&&dt&&floor(wG*9)!==floor((K.wG||0)*9))G.dzw(K,'plum');K.wG=wG;
    /* nóż */const eN=trap(p,.85,20.7,.45)*sila,n=noz||{x:DES[0]+.05,y:yb+.09};K.nx=mix(K.nx??n.x,n.x,dt?lag(16,dt):1);K.noz.position.set(mix(-.80,K.nx,eN),mix(yb+.002,n.y,eN)+.06*sin(PI*eN)*(eN<1?1:0),mix(.480,DES[1]+.062,eN));K.noz.quaternion.setFromEuler(_e.set(0,PI/2*(1-eN),(1-eN)*PI/2*.96,'YXZ'));if(p>.45&&p<21)R[2]={k:'noz',p:nar(K.noz,0,.024,.058)};
    /* pokrywka: na garnku, potem oparta o ścianę */const o1=gl((p-LID-.35)/1.0)-(ROD[K.kto]?0:gl((p-LB-.25)/.9));daj1(K.tapa,mix(GAR[0],-.61,o1),mix(yp+.106,yb+.142,o1)+.10*sin(PI*o1),mix(GAR[1],.050,o1),0,1.36*gl(o1*1.3-.3),0);if(p>LID&&p<LID+1.6||!ROD[K.kto]&&p>LB&&p<TAK-.1)R[2]={k:'tapa',p:nar(K.tapa,0,.048,.006)};
    /* łyżka */const RL=[-.525,yb+.012,.285],RC=[-.445,yb+.036,.285],eL=(K.rano?trap(K.p2||0,.3,9e9,.6):trap(p,MIE,T0-.1,.55))*sila,a=T*2.3,st=K.rano?0:trap(p,MIE+5.6,MIE+8.9,.8),mx=GAR[0]+.058*cos(a),mz=GAR[1]+.050*sin(a);
    stawia(K.lyz,mix(mx,KU[0]+.05,st),mix(yp+.026,.585*h,st),mix(mz,KU[1]-.315*h,st),mix(-.02,.80,st),mix(.86,-.05,st),mix(.50,.35,st),eL,RL);if(K.rano?(K.p2||0)>.1:p>MIE-.25&&p<T0+.15)R[2]={k:'lyz',p:nar(K.lyz,0,.235,0)};
    if(!K.rano&&p>MIE-.4&&p<T0&&st<.5)R[1]={k:'ucho',p:V(GAR[0]-.150,yp+.088,GAR[1]+.03)};
    K.smak=st>.6;
    /* chochla i talerze */K.wch.visible=false;const A=V(GAR[0],yp,GAR[1]);
    if(!ROD[K.kto]){const c=(p-T0)/NAL,eC=trap(p,T0,LB,.45)*sila;if(c>=0&&c<2){const B=V(TAL[0],yb,TAL[1]),n=nalej(K,A,B,c%1,eC,RC);K.nal=max(K.nal||0,floor(c)*.5+n.L*.5);if(n.leje&&!K.lej&&dt)G.dzw(K,'leje');K.lej=n.leje;R[2]={k:'cho',p:nar(K.cho,0,.225,.047)};R[1]={k:'tal',p:V(TAL[0]-.105,yb+.040,TAL[1]+.045)}}else{stawia(K.cho,...RC,0,1,0,0,RC);if(p>=LB)K.nal=1}
      if(p>TAK)for(const i of [1,2])R[i]={k:'niesie',p:V(TAL[0]+(i>1?.112:-.112),yb+.036,TAL[1]+.02)}}
    else{/* Carmen wkłada chochlę do garnka i niesie garnek do stołu */const c=gl((p-T0-.2)/1.0);if(K.s<=0||K.s>SR-.05||p<T_){const Wg=[GAR[0]+.045,yp+.040,GAR[1]];stawia(K.cho,...Wg,.30,.90,.20,c,RC);if(p>T0&&p<T0+1.25)R[2]={k:'cho',p:nar(K.cho,0,.225,.047)}}if(p>T0+1.35)for(const i of [1,2])R[i]={k:'niesie',p:V(GAR[0]+(i>1?.158:-.158),yp+.082,GAR[1])}}
    return R}
  /* garnek z zawartością: gdzie stoi, ile w nim jest */
  function garnek(K,pos,ry=0){const g=K.gar;g.position.copy(pos);g.rotation.set(0,ry,0);const p=K.p,war=K.rano?1:p>0?1:0,nal=ROD[K.kto]?K.nalC||0:K.nal||0,poz_=mix(.046,.076,K.wG||0)*(1-.55*nal),pel=war&&(K.rano||p>0);K.woda.visible=!!pel;if(pel){const f=.118+.05*poz_;K.woda.scale.set(f,1,f);K.woda.position.set(pos.x,pos.y+poz_+.0012*sin(T*7),pos.z);if(K.rano)K.woda.material.color.set(0xfaf4e6);else K.woda.material.color.set(0xc8d2cc).lerp(_c.set(danie(K).kol),gl((p-TIP-1.5)/9))}
    const n=K.rano?0:floor((K.wG||0)*26*(1-.45*nal)),rus=p>MIE&&p<T0&&K.sila>.4?1:.12;K.ob=(K.ob||0)+rus*K.dt*1.15;K.kaw.forEach((m,i)=>{m.visible=i<n&&p>TIP;if(!m.visible)return;const a=i*2.4+K.ob*(1.2-.4*(i%3)),d=.018+.088*sqrt((i+.5)/26);m.position.set(pos.x+sin(a)*d,pos.y+poz_+.003+.004*sin(T*3+i*1.7)*rus,pos.z+cos(a)*d);m.rotation.set(sin(i)*.4,a,cos(i*2)*.3)})}
  const _c=new THREE.Color();
  function zupa(t,L){t.zup.visible=L>.03;const f=.050+.032*L;t.zup.scale.set(f,1,f);t.zup.position.y=.009+.017*L;t.kaw.forEach((m,i)=>{m.visible=L>.12+i*.16;m.position.y=.011+.017*L})}

  FR=stworzFregado({G,K0:{naT,SR,GODZ,od:k=>KUCHARZE[k].od,jest:id=>!!GDZIE[id]},JE,kuchnie,fig:q=>q.b.m.updateMatrixWorld()});
  /* ---------- czynności widoczne na zdjęciach i pozycja ciała ---------- */
  function zajecie(K,co){const n=G.LUDZIE[K.kto].i,c=CZYNY[co];return K.zajB[co]??={cicho:1,kuch:1,v:[c[0],c[1]],zd:[c[2](n),c[3](n)],k:co==='kroi'?[.30,K.yb+.09,.50]:co==='naklada'?[.04,K.yb+.12,.55]:[-.24,K.yp+.12,.48],rz:{},r:(t)=>({poch:co==='wsypuje'||co==='naklada'?.15:co==='smakuje'?.02:.12+.012*sin(t*2.2),obr:co==='kroi'?.10:co==='smakuje'?0:-.10+.02*sin(t*1.7)})}}
  const teraz=K=>{const p=K.p;return K.rano?'sniadanie':p<LID?'kroi':p<MIE?'wsypuje':p<T0?K.smak?'smakuje':'miesza':'naklada'};
  /* ---------- czas ---------- */
  function tykK(K,dt){const {D,o,kto}=K,{h,dz}=S(),hh=wiecz(h),q=npc[kto],wid=D.gr.visible&&!ja.jask,R=RANO[K.id],rano=!!R&&h>=R[0]-.05&&h<R[1]+.25;K.dt=dt;K.gr.visible=wid;K.D.kuch=K;
    const cel=(hh-o.od)*GODZ,T_=naT(K),nowy=dz+(h<5?-1:0);
    if(!wid||K.wid===undefined){/* z daleka wszystko jest tam, gdzie wypada o tej godzinie */K.wid=0;K.rano=0;K.p2=0;if(hh>=o.od){K.p=kl(cel,0,T_);K.s=ROD[kto]?kl(cel-T_-4,0,SR):0;K.nal=K.nalC=0;for(const i in K.tal){K.siad[i]=0;K.je[i]=kl(cel-T_-(ROD[kto]?SR+6:7),0,JE)}K.wG=0;K.dz=nowy;FR.zGodziny(K,cel)}else if(h>=5)czysto(K);if(!wid){if(K.para.m.visible)K.para.ust(_a,0,T);return}}
    if(!K.wid){K.wid=1;K.sila=0;if(K.p>=T_){K.nal=1;if(K.s>=SR)K.nalC=1}}
    if(h>=5&&hh<o.od&&K.p>0&&!wDomu(K.id))czysto(K);if(K.rano!==(rano?1:0)&&(rano?K.p===0:!wDomu(K.id))){K.rano=rano?1:0;K.p2=0}
    const przy=q&&q.iz&&!q.iz.tr.length&&q.zaj?.kuch&&(q.zajS||0)>.45&&!G.rozm(kto),wK=przy&&hypot(q.x-K.poz.x,q.z-K.poz.z)<.35;K.sila=mix(K.sila,wK?1:0,lag(9,dt));
    if(wK){if(K.rano)K.p2+=dt;else if(hh>=o.od&&K.p<T_){if(K.p===0){G.dzw(K,'gaz');K.dz=nowy;K.nal=K.nalC=K.s=0;K.je={};K.siad={}}K.p=min(T_,K.p+dt*(cel>K.p+4?1.45:1))}}
    K.zaj=zajecie(K,teraz(K));if(ROD[kto])K.zajM??={...zajecie(K,'naklada'),k:[0,.90,.52],r:t=>({poch:.03+.01*sin(t*2),obr:.04*sin(t*1.1)})};if(K.mw&&!ROD[kto])K.zaj=K.zajW;const Rk=uklad(K,q,dt);
    /* garnek: na piecu, w łapach, na stole */let gp=V(GAR[0],K.yp,GAR[1]),gr=0;
    if(ROD[kto]){const {mes:MES,kol}=ROD[kto],st=K.wDom(...MES.gar);K.naStole=0;if(K.p>=T_){const M_=D.MES,przyS=przy&&M_&&hypot(q.x-M_.x,q.z-M_.z)<.4;if(K.s<SR&&(przyS||K.s>0)&&(przyS))K.s=min(SR,K.s+dt);const f=gl(K.s/1.1);if(K.s<SR&&q?.iz&&K.s<1.15){fig(q);_a.set(0,.455*q.h/q.s,.36*q.h/q.s).applyMatrix4(q.b.m.matrixWorld).applyMatrix4(K.Mi);_a.y-=.08;gp=_a.clone().lerp(st,f);gr=mix(q.k-K.ry(),MES.k-K.ry(),f)}else{gp=st;gr=MES.k-K.ry()}
        K.naStole=f;const c=(K.s-1.4)/NAL,m4=macierz(gp.x,gp.y,gp.z,gr);if(c>=0&&c<kol.length){K.ks=K.Mi&&V(M_.x,D.y+PR,M_.z).applyMatrix4(K.Mi);const i=floor(c),B=K.tal[kol[i]].st,n=nalej(K,gp,B.clone().lerp(V(gp.x,B.y,gp.z),.10),c%1,1,[0,0,0]);K.tal[kol[i]].nal=max(K.tal[kol[i]].nal||0,n.L);if(n.leje&&!K.lej)G.dzw(K,'leje');K.lej=n.leje;K.nalC=(i+n.L)/kol.length;K.rs={k:'cho',p:nar(K.cho,0,.225,.047)}}
        else{K.rs=null;K.wch.visible=false;_a.set(.045,.040,0).applyMatrix4(m4);_q.setFromUnitVectors(_y,_d.set(.30,.90,.20).normalize());K.cho.position.copy(_a);K.cho.quaternion.setFromEuler(_e.set(0,gr,0,'YXZ')).multiply(_q);if(K.s>=SR-1.4)K.nalC=1}
        K.gm=m4}else for(const i in K.tal)K.tal[i].nal=0}
    garnek(K,gp,gr);
    /* talerze */for(const i in K.tal)talerz(K,i,dt,T_);FR.mycie(K,dt,cel,hh);
    const wrze=K.rano?gl((K.p2||0)/6):K.p>0&&K.p<T_?.35+.65*gl((K.p-LID)/2):K.p>=T_?max(0,.5-.5*(ROD[kto]?K.s/SR*.3:0))*max(0,1-(cel-T_)/60):0;_a.copy(gp).applyMatrix4(K.M);_a.y+=.07;K.para.ust(_a,(K.rano?.5:K.p<LID+.6?.16:1)*wrze*.42,T);if(K.plo){K.plo.visible=K.p>0&&K.p<LB+.6;K.plo.scale.y=1}
    if((K.bul=(K.bul||0)-dt)<0&&wrze>.3&&K.p<T_){K.bul=.35+Math.random()*.5;G.dzw(K,'wrze')}
    /* siatka i to, co z niej wyłożone */for(const n of ['naranja','pan']){const g=K['b_'+n];if(K.nab[n]===nowy){const z=g||(K['b_'+n]=poloz(K,n));z.visible=!(zak[kto]&&zak[kto].st==='dom'&&zak[kto].rz===n&&(zak[kto].t||0)<3.4)}else if(g)g.visible=false}
    K.rece=wK?Rk:null;K.przy=przy}
  const poloz=(K,n)=>{const y=K.yb+.414,g=grupa(()=>{if(n==='pan'){chleb('barra',-.63,y+.002,.085,0,.86)}else for(const [x,z] of [[-.70,.06],[-.59,.055],[-.645,.12]])X.w(macierz(x,y,z,x*40),()=>W_.naranja())});K.gr.add(g);return g};
  function czysto(K){FR.czysto(K);K.p=0;K.s=0;K.nal=K.nalC=0;K.wG=0;K.je={};K.siad={};for(const i in K.tal)K.tal[i].nal=0}
  const mm=new THREE.Matrix4(),fig=q=>q.b.m.updateMatrixWorld();
  /* talerz i kto z niego je */
  function talerz(K,i,dt,T_){const t=K.tal[i],q=npc[i],l=K.lys[i],carm=!!ROD[K.kto],got=carm?(t.nal||0)>.95||K.nalC>=1:K.p>=T_,jeS=K.je[i]||0;let L=carm?t.nal||(K.nalC>=1?1:0):K.p>=T_?1:K.nal||0;
    const siedzi=!!q&&q.siad&&q.iz?.s==='siedzi'&&got&&(!carm||K.s>=SR||i!==K.kto);K.siad[i]=siedzi?min(1,(K.siad[i]||0)+dt/.9):K.siad[i]>=1?1:0;const je=siedzi&&K.siad[i]>=1&&jeS<JE&&(!carm||K.s>=SR);
    if(je&&!(q.mowi>.05)&&!G.rozm(i))K.je[i]=jeS+dt;L*=1-gl(jeS/JE)*.97;t.position.copy(t.st);t.rotation.set(0,0,0);if(!carm){if(K.p<TAK+.2)t.position.set(TAL[0],K.yb,TAL[1]);else if(K.siad[i]<1&&jeS<=0){const f=gl(K.siad[i]);if(q?.iz&&q.iz.s!=='spi'){fig(q);_a.set(0,.42*q.h/q.s,.335*q.h/q.s).applyMatrix4(q.b.m.matrixWorld).applyMatrix4(K.Mi);const e=gl((K.p-TAK-.2)/1.2);_a.lerp(V(TAL[0],K.yb,TAL[1]),1-e);t.position.copy(_a).lerp(t.st,f)}}}
    zupa(t,L);t.updateMatrix();if(!je){l.position.copy(l.sp);l.rotation.set(0,l.sk,0)}t.je=je;t.L=L}
  /* ---------- łapy ---------- */
  const _i=new THREE.Matrix4();
  function chwyc(q,i,k,p,dt,w=1){const C=q.b.chw[i-1],b=(q.kch??={})[i]??={k:null,t:0,f:V(),n:-9};_b.copy(p).applyMatrix4(_i);if(b.k!==k||T-b.n>.25){b.f.copy(C.w>.05||T-b.n<.25&&b.k?b.l||_b:q.b.dlon(i,-.6,V()));b.k=k;b.t=0}b.n=T;b.t+=dt;const e=gl(b.t/.30);C.p.copy(b.f).lerp(_b,e);(b.l??=V()).copy(C.p);C.w=max(C.w,w*gl(b.t/.12+.4))}
  function lapy(id,q,t,dt){if(!q.b?.chw)return;zakupy(id,q,dt);if(!q.jest)return;const K=kuchnie[dom(id)];if(!K||!K.gr.visible||!q.iz)return id==='paco'?bocadillo(q,dt):undefined;fig(q);_i.copy(q.b.m.matrixWorld).invert();const naSw=p=>V().copy(p).applyMatrix4(K.M);
    if(zak[id]?.st==='dom')return;
    if(K.mR&&id===K.myj){for(const i of [1,2])if(K.mR[i])chwyc(q,i,K.mR[i].k,naSw(K.mR[i].p),dt);return}
    if(id===K.kto){if(K.rece&&K.sila>.25){for(const i of [1,2])if(K.rece[i])chwyc(q,i,K.rece[i].k,naSw(K.rece[i].p),dt)}
      else if(K.p>=naT(K)&&q.iz.s!=='spi'){if(ROD[K.kto]){if(K.s<1.35){for(const i of [1,2])chwyc(q,i,'niesie',V(i>1?-.158:.158,.082,0).applyMatrix4(K.gm).applyMatrix4(K.M),dt);if(!q.zaj)q.robi=rob('naklada',id)}else if(K.s<SR&&K.rs&&K.przy){chwyc(q,2,'cho',naSw(K.rs.p),dt);chwyc(q,1,'ucho',V(.152,.088,.01).applyMatrix4(K.gm).applyMatrix4(K.M),dt)}}
        else if(K.siad[id]<1&&!(K.je[id]>0)){const p=naSw(K.tal[id].position);for(const i of [1,2]){_a.set(i>1?-1:1,0,0).transformDirection(q.b.m.matrixWorld);chwyc(q,i,'niesie',V().copy(p).addScaledVector(_a,.112).add(V(0,.030,0)),dt)}if(!q.siad)q.robi=rob('naklada',id)}}}
    const tl=K.tal[id];if(tl?.je)je(K,id,q,tl,t,dt);else if(id==='paco')bocadillo(q,dt)}
  const robs={},rob=(co,id)=>robs[co+id]??=(()=>{const n=G.LUDZIE[id].i,c=CZYNY[co];return{v:[c[0],c[1]],zd:[c[2](n),c[3](n)]}})();
  /* łyżka z talerza do pyska; kto mówi, trzyma ją nad talerzem */
  function je(K,id,q,t,tt,dt){const L=K.lys[id],h=q.h/q.s;_a.copy(t.position).applyMatrix4(K.M).applyMatrix4(_i);const X_=_a.x,Y=_a.y,Z=_a.z,mowi=q.mowi>.05||G.rozm(id);q.jt=(q.jt??q.f*.7)+(mowi?0:dt);if(mowi&&q.jt%4.2>.35)q.jt+=dt*1.5;const f=q.jt%4.2/4.2,k=f<.14?0:f<.34?(f-.14)/.20:f<.46?1:f<.66?1-(f-.46)/.20:0,s=k*k*(3-2*k),b=f<.14||f>.66;
    const x=mix(X_-.045*h,-.07*h,s),yy=mix(Y+.10,.575*h,s),zz=mix(Z-.10,.40*h,s)+(b?.012*sin(tt*3):0);_a.set(x,yy,zz-.06).applyMatrix4(q.b.m.matrixWorld);if(!(q.gst&&/wskaz|obie|dlon|biodra|wzrusz|licz|piers|mach/.test(q.gst.g)))chwyc(q,2,'je',_a,dt);_a.set(X_+.105/q.s,Y+.03,Z-.03).applyMatrix4(q.b.m.matrixWorld);chwyc(q,1,'jetal',_a,dt,.95);
    const c=q.b.chw[1].p;_a.set(c.x+.01,c.y+.035*h,c.z+.03).applyMatrix4(q.b.m.matrixWorld).applyMatrix4(K.Mi);L.position.copy(_a);L.rotation.set(mix(.75,.05,s),q.k-K.ry()+mix(.05,.31,s),0,'YXZ');q.b.m.rotation.x+=.05+.05*(1-s);q.robi=rob('je',id);if(f>.10&&f<.13&&!q.brzek){q.brzek=1;G.dzw(K,'lyzka',q)}else if(f>.2)q.brzek=0}
  /* Paco wieczorem je bagietkę z serem */
  let buka=null;function bocadillo(q,dt){const h=S().h,D=DOMY.paco,je=q.siad&&q.iz?.s==='siedzi'&&h>19&&(buka?.t||0)<30;if(h<19&&buka)buka.t=0;if(!je||!D.gr.visible){if(buka)buka.g.visible=false;return}if(!buka){const g=new THREE.Group();buka={g,t:0,s:BUKA()};g.add(...buka.s);scena.add(g)}if(!G.rozm('paco')&&!(q.mowi>.05))buka.t+=dt;fig(q);_i.copy(q.b.m.matrixWorld).invert();const u=q.h/q.s,f=buka.t%5/5,s=gl(f/.16)-gl((f-.34)/.18),z=floor(buka.t/5+.72);buka.s.forEach((m,i)=>m.visible=i>=z);buka.g.visible=z<6;if(z>=6)return;
    _a.set(-.01,mix(.44,.60,s)*u,mix(.41,.42,s)*u).applyMatrix4(q.b.m.matrixWorld);buka.g.rotation.set(0,q.k+PI,mix(.28,.50,s),'YXZ');_d.set(1,0,0).applyEuler(buka.g.rotation);buka.g.position.copy(_a).addScaledVector(_d,-.21+.07*z);buka.g.updateMatrix();chwyc(q,1,'buka',V(-.165,-.035,.02).applyMatrix4(buka.g.matrix),dt);q.robi=rob('je','paco');const n=floor(buka.t/5+.72);if(n!==buka.n){buka.n=n;if(n)G.dzw({poz:q,id:'paco'},'gryz')}}

  /* ---------- zakupy: siatka w lewej łapie, droga do domu, wykładanie na blat ---------- */
  const siatki={},siatka=(id,rz)=>{const k=id+rz;return siatki[k]??=SIATKA(rz)};let march=null;
  const RZ={naranja:'naranja',tomate:'tomate',zanahoria:'zanahoria',bollo:'pan',sardina:'sardina'};
  function zakupy(id,q,dt){let z=zak[id];const k=G.charla.kupuje(id);if(k&&k.ma&&RZ[k.rz]&&(!z||z.e!==k.e)){if(z)koniecZ(id);z=zak[id]={e:k.e,rz:RZ[k.rz],dz:S().dz,st:'kupuje',n:0,t:0,cz:0};if(id==='duende'){z.st='kupuje'}else z.g=siatka(id,z.rz)}
    if(!z)return;if(z.dz!==S().dz&&!(z.st==='idzie'))return koniecZ(id);const K=kuchnie[dom(id)],u=q.h/q.s;z.n=min(1,z.n+dt/1.3);q.wSiatce=!!z.g&&z.n>.5;fig(q);_i.copy(q.b.m.matrixWorld).invert();
    if(id==='duende')return chrup(id,q,z,k,dt);
    if(z.st==='kupuje'&&!k&&!G.rozm(id)){z.st='idzie';z.cz=0}
    if(z.st==='idzie'){const D=DOMY[id];if(D?.KU&&KTO[id]===id){if(!G.goscina.wezw[id]&&!q.iz&&!G.cel(id)&&!q.cel&&!q.siadQ){z.cz+=dt;if(z.cz>.4){z.cz=-25;z.pr=(z.pr||0)+1;if(z.pr>3)return koniecZ(id);G.goscina.wezw[id]={t:0,zak:1};q.mysl=0}}if(q.iz?.do==='wraca'&&!q.iz.tr.length&&hypot(q.x-D.KU.x,q.z-D.KU.z)<.6/* kuchnia, do której nikt nie zaglądał, nie jest jeszcze zbudowana */){z.st='dom';z.t=0}}
      else if(id==='rosa'){const d=X.V(0,0,0);if(z.cel&&hypot(q.x-z.cel.x,q.z-z.cel.z)<.75){z.st='prog';z.t=0}}else{z.cz+=dt;if(z.cz>90)return koniecZ(id)}}
    /* kiedy nikt nie patrzy, zakupy i tak trafiają na miejsce */if(!q.jest){z.g.visible=z.st==='prog'&&!!z.pol;if(z.st!=='kupuje'){z.t+=dt;if(z.st==='dom'&&z.t>5.6)odlozone(id,K,z);if(z.st==='prog'&&z.t>9)koniecZ(id)}return}
    const g=z.g;g.visible=true;g.tresc.scale.setScalar(max(.01,gl(z.n)));
    /* na ziemi przy progu cioci */
    if(z.st==='prog'){z.t+=dt;const m=z.m??=(()=>{const c=z.cel;return V(c.x+cos(c.k)*.62,0,c.z-sin(c.k)*.62)})();m.y=G.grunt(m.x,m.z)+.345;const f=gl(z.t/1.0);if(z.t<1.3){reka(q,g,z,dt,u,m,f);return}g.position.copy(m);g.rotation.set(0,z.cel.k,0);z.pol=1;if(hypot(m.x-ja.x,m.z-ja.z)>24||S().h>21)koniecZ(id);return}
    if(z.st==='dom'&&K){/* wykłada: siatka na desce, prawa łapa przenosi rzeczy */z.t+=dt;const t=z.t,m=V(DES[0]+.02,K.yb+.020+.345,DES[1]).applyMatrix4(K.M);const f=gl(t/.9);if(t<1.2)reka(q,g,z,dt,u,m,f);else if(t<4.6){g.position.copy(m);g.rotation.set(0,q.k,0);chwyc(q,1,'siat',m,dt)}else{/* pusta wraca do kieszeni */const e=gl((t-4.6)/.9);_a.set(.13*u,.34*u,.06*u).applyMatrix4(q.b.m.matrixWorld);g.position.copy(m).lerp(_a,e);g.scale.set(1-.75*e,1-.80*e,1-.75*e);chwyc(q,1,'siat',g.position,dt)}
      const c=(t-1.2)/3.2;g.tresc.scale.setScalar(max(.01,1-gl(c)));if(c>0&&c<1){const s=.5-.5*cos(c*PI*2*3),A=V(DES[0],K.yb+.14,DES[1]),B=['pan','naranja'].includes(z.rz)?V(-.64,K.yb+.46,.10):V(-.84,K.yb+.06,.09);chwyc(q,2,'wyk',A.lerp(B,s).applyMatrix4(K.M),dt)}
      q.robi=rob('wyklada',id);if(t>2.8)K.nab[z.rz]=S().dz;if(t>5.6)odlozone(id,K,z);return}
    reka(q,g,z,dt,u);if(z.st==='idzie'&&!q.zaj)q.robi=rob('niesie',id)}
  /* siatka wisi w lewej łapie i kołysze się przy chodzeniu */
  function reka(q,g,z,dt,u,m,f=0){_a.set(.205*u,.375*u,.05*u).applyMatrix4(q.b.m.matrixWorld);if(f)_a.lerp(m,f);if(z.st==='kupuje'&&z.n<1)_a.lerp(_b.set(.14*u,.42*u,.22*u).applyMatrix4(q.b.m.matrixWorld),1-gl(z.n));chwyc(q,1,'siat',_a,dt);const c=q.b.chw[0];_b.copy(c.p).applyMatrix4(q.b.m.matrixWorld);g.position.copy(_b);const s=.6+.4*z.n;g.scale.set(s,.35+.65*gl(z.n),s);g.rotation.set(sin(q.krok*2.2)*.16*(q.ide||0),q.k,.05,'YXZ')}
  function odlozone(id,K,z){if(K)K.nab[z.rz]=S().dz;const w=G.goscina.wezw[id];if(w)w.dosc=1;koniecZ(id)}
  function koniecZ(id){const z=zak[id];if(npc[id])npc[id].wSiatce=false;if(z?.g){z.g.visible=false;z.g.scale.setScalar(1)}delete zak[id];if(march&&id==='duende')march.g.visible=false}
  /* Duende od razu zjada swoją marchewkę */
  function chrup(id,q,z,k,dt){if(k){return}if(!march){const g=new THREE.Group();march={g,s:MARCHEW()};g.add(...march.s);const n=grupa(()=>{for(let i=0;i<5;i++)daj('kolor',walec(.0015,.003,.085,4),-.125,.0,0,0,(i-2)*.16,PI/2+(i%2-.5)*.3,0x5a9a38)});g.add(n);scena.add(g);march.n=n}
    if(!q.jest){if(march)march.g.visible=false;z.t+=dt;if(z.t>18)koniecZ(id);return}z.t+=dt;const z0=7,n=floor(z.t/2.6),u=q.h/q.s,f=z.t%2.6/2.6,s=gl(f/.22)-gl((f-.40)/.22);if(n>=z0)return koniecZ(id);if(q.zaj&&(q.zajS||0)>.3||G.rozm(id)){march.g.visible=false;z.t-=dt;return}
    march.s.forEach((m,i)=>{const J=JAR.zanahoria;m.visible=i>=n;m.position.set(J.L*(.5-(i+.5)/J.n),0,0)});march.g.visible=true;_a.set(-.06*u,mix(.44,.545,s)*u,mix(.28,.36,s)*u).applyMatrix4(q.b.m.matrixWorld);march.g.position.copy(_a);march.g.rotation.set(0,q.k-PI/2+2.6,.35,'YXZ');march.g.updateMatrix();chwyc(q,2,'march',V(-.075,-.005,0).applyMatrix4(march.g.matrix),dt);q.robi=rob('chrupie',id);if(n!==z.nn){z.nn=n;G.dzw({poz:q,id:null},'gryz')}}

  /* ---------- dźwięki: tylko z bliska ---------- */
  G.dzw=(K,co,o)=>{const p=o||K.poz,d=hypot(p.x-ja.x,p.z-ja.z),wsr=K.id==null||wDomu(K.id),g=max(0,1-d/8)*(wsr?1:DOMY[K.id]?.cel?.45:.10);if(g<.03)return;
    const Q={ciach:['noz',.22],plum:['kropla',.14,.75],wrze:['wrze',.05,1,.35],leje:['leje',.13,1,.9],lyzka:['naczynie',.06,1.2],chlup:['chlup',.13],szor:['szelest',.06,1.2,.25],stuk:['naczynie',.12]}[co];if(Q)graj(Q[0],Q[1]*g,{v:Q[2]||1,dl:Q[3]});else if(co==='gaz')DZ.zapalka?.(1);else if(co==='gryz')for(let i=0;i<3;i++)graj('gryz',.12*g,{za:i*.3})};

  /* gracz wyciera talerz ścierką: kto zmywał, dziękuje */
  function secar(K){G.zrob('susz',{id:K.id});G.dzw(K,'stuk');poznaj('secar','wycierać, suszyć',['Seco el plato con el paño.','Wycieram talerz ścierką.']);const q=npc[K.myj],py=P.coc??={},d=S().dz;if(q?.iz&&q.iz.s!=='spi'&&hypot(q.x-ja.x,q.z-ja.z)<6&&py['s'+K.myj]!==d){py['s'+K.myj]=d;lubGo(K.myj,.5);zapisz();setTimeout(()=>G.rzuca(K.myj,...FRIEGA[K.myj][1]),900)}}
  const api={stan:()=>({kuchnie,zak,buka:()=>buka}),lapy,
    /* wołane po ruchu postaci, a przed ustawieniem łap */
    tyk(dt){T+=dt;for(const id in GDZIE){const D=DOMY[id];if(!D?.gr)continue;const K=kuchnie[id]||(D.gr.visible?buduj(id):null);if(K){K.maJ??=nr=>{const j=jarzyny(K)[nr].j;return danie(K).kup!==j||K.nab[j]===S().dz||K.p>0||S().h>19||S().h<5};K.ry??=()=>GDZIE[id].o(D)[2]+D.ry;tykK(K,dt)}}},
    /* Rosa niesie zakupy pod swoje drzwi */
    plan(id){const z=zak[id];if(id!=='rosa'||!z||z.st!=='idzie'&&z.st!=='prog'||z.pol)return null;const d=G.drzwi('rosa');z.cel??={x:d.x,z:d.z,k:d.k};return{...z.cel,pilne:1,dokl:1}},
    regula:(kto,d)=>FR.regula(kto,d),
    oferty(daje,patrzy,of,wn){if(!wn)return;for(const id in kuchnie){const K=kuchnie[id];if(K.gr.visible&&wn===id&&FR.mokre(K)&&!K.rano){const p=FR.gdzie(K);daje(patrzy(p.x,p.y,p.z,2.3,.30,[.14,.14,.14]),()=>of('el plato','talerz','Sécalo',()=>secar(K)))}if(!K.gr.visible||wn!==id||K.p<=TIP||K.rano)continue;const p=_a.copy(K.gar.position).applyMatrix4(K.M),d=danie(K);daje(patrzy(p.x,p.y+.08,p.z,2.3,.30,[.16,.14,.16])*.86,()=>of('la olla','garnek','Huele la comida',()=>{poznaj(...NAZWY.olla,null,true);poznaj(d.es,d.pl,[`Huele a ${d.es.replace(/^(el|la|los|las) /,'')}.`,`Pachnie: ${d.pl}.`]);DZ.wdech?.()}))}},
    opcje(id){if(kuchnie[id]&&ROD[KTO[id]]){const K=kuchnie[id],py=P.coc??={},fk='f'+id;return K.mw&&K.gr.visible&&py[fk]!==S().dz?[{es:'¿Te ayudo a fregar?',pl:'Pomóc ci zmywać?',f:()=>{py[fk]=S().dz;zapisz();poznaj('fregar','zmywać naczynia',null,true);mow(id,...FRIEGA[id][0])}}]:[]}const l=KUCHARZE[id]?.dom,K=kuchnie[l];if(!l)return[];const h=S().h,o=[],q=npc[id],H=wiecz(h),D_=KUCHARZE[id].d[S().dz%2?0:1],got=K&&K.gr.visible&&!K.rano&&K.p>0&&K.p<naT(K),je=K&&K.je[id]>0&&K.je[id]<JE,py=P.coc??={};
      if(got||je||h>16&&H<KUCHARZE[id].od&&py[id]!==S().dz)o.push({es:got?'¿Qué cocinas?':je?'¿Qué cenas?':'¿Qué hay hoy para cenar?',pl:got?'Co gotujesz?':je?'Co jesz na kolację?':'Co dziś na kolację?',f:()=>{py[id]=S().dz;zapisz();poznaj(D_.es,D_.pl,null,true);mow(id,...D_.mow)}});
      if(K&&K.mw&&K.gr.visible&&py['f'+id]!==S().dz)o.push({es:'¿Te ayudo a fregar?',pl:'Pomóc ci zmywać?',f:()=>{py['f'+id]=S().dz;zapisz();poznaj('fregar','zmywać naczynia',null,true);mow(id,...FRIEGA[id][0])}});
      if(got&&K.p>MIE&&py['p'+id]!==S().dz&&(P.lub?.[id]||0)>=0)o.push({es:'¡Qué bien huele!',pl:'Jak pięknie pachnie!',f:()=>{py['p'+id]=S().dz;lubGo(id,.5);zapisz();mow(id,'Prueba. Sopla un poco.','Spróbuj. Podmuchaj trochę.',[{es:'Está muy rico.',pl:'Bardzo smaczne.',f:()=>mow(id,'Pues mañana, más.','No to jutro znowu.')},{es:'Le falta sal.',pl:'Brakuje soli.',f:()=>mow(id,'La sal está en el estante. Yo no la toco: una vez me pasé.','Sól stoi na półce. Ja jej nie ruszam, bo raz było za dużo.')}])}});return o},
    cele(){const l=[],e=([es,pl],p,r,o={})=>l.push({es,pl,p:V().copy(p),r,...o});for(const id in kuchnie){const K=kuchnie[id];if(!K.gr.visible||hypot(K.poz.x-ja.x,K.poz.z-ja.z)>9)continue;const u=(x,y,z)=>V(x,y,z).applyMatrix4(K.M),g=q=>V().copy(q).applyMatrix4(K.M),d=danie(K),m={drobne:1,dal:9};
        {const p=g(K.gar.position);p.y+=.06;e(NAZWY.olla,p,.14,m);if(K.p>MIE&&!K.rano)e([d.es,d.pl],V(p.x,p.y+.03,p.z),.09,m);if(K.para.m.visible&&K.p>LID+1)e(NAZWY.vapor,V(p.x,p.y+.32,p.z),.10,m)}
        e(NAZWY.tapa,g(K.tapa.position),.10,m);e(NAZWY.tabla,nar(K.des,-.10,.01,.08).applyMatrix4(K.M),.10,m);e(NAZWY.cuchillo,nar(K.noz,0,.02,.05).applyMatrix4(K.M),.07,m);e(NAZWY.cuchara,nar(K.lyz,0,.17,0).applyMatrix4(K.M),.07,m);e(NAZWY.cucharon,nar(K.cho,0,.10,.04).applyMatrix4(K.M),.07,m);if(K.plo?.visible)e(NAZWY.llama,u(GAR[0]+.05,K.yp-.014,GAR[1]+.05),.05,m);
        for(const v of jarzyny(K)){if(!K.maJ(v.nr)||K.p>TIP+2)continue;if(K.p<TV[v.nr]+5)e(JARZYNY[v.j],g(v.s[v.s.length-1].position),.06,m);else if(v.nr===0)e(NAZWY.miga,g(v.s[1].position),.05,m)}
        FR.cele(K,e,m);for(const i in K.tal)e(NAZWY.plato,g(K.tal[i].position),.10,m);if(K.nab.naranja===S().dz)e(JARZYNY.naranja,u(-.645,K.yb+.46,.09),.10,m);if(K.nab.pan===S().dz)e(JARZYNY.pan,u(-.63,K.yb+.45,.09),.10,m)}
      for(const id in zak){const z=zak[id];if(z.g?.visible){e(NAZWY.bolsa,V(z.g.position.x,z.g.position.y-.12*z.g.scale.y,z.g.position.z),.09,{dal:14});e(NAZWY.compra,V(z.g.position.x,z.g.position.y-.27*z.g.scale.y,z.g.position.z),.10,{dal:14})}}if(buka?.g.visible)e(NAZWY.bocadillo,buka.g.position,.12,{drobne:1,dal:9});if(march?.g.visible)e(JARZYNY.zanahoria,march.g.position,.08,{drobne:1,dal:9});return l}};
  return api}
/* skąd siada się do talerza (x, y, z w domu): w tę stronę leży łyżka */
const ZA={maria:{maria:[-1.9,.79,1.12]},kram:{kram:[-1.0,.79,1.22]},luis:{luis:[-1.35,.8,1.49]},luz:{luz:[.35,.78,1.12]},pedro:{pedro:[-.3,.46,1.69]},ines:{ines:[1.55,.46,-.6]},benito:{nico:[-.74,.78,-.85],trini:[1.86,.78,-.85],benito:[.1,.78,-.08],carmen:[1.0,.78,-.08]},nuria:{nuria:[-.32,.78,.98],salva:[-2.28,.78,.98],quique:[-1.30,.78,.18]},remedios:{remedios:[-1.22,.78,.88]}};
export const SLOWA_KUCHNI=()=>[...SLOWA_FREGADO(),...Object.values(NAZWY),...Object.values(JARZYNY),...Object.values(CZYNY).map(c=>[c[0],c[1]]),...Object.values(KUCHARZE).flatMap(k=>k.d.map(d=>[d.es,d.pl]))];
