/* Ciocia Rosa zarabia szyciem. Pod daszkiem przy ścianie jej domu stoi maszyna po jej mamie, napędzana nogami: pedał rusza korbowodem, korbowód dużym kołem,
   pas kręci małym kołem przy maszynie, a ono rusza igłą. Sukno naprawdę przesuwa się pod stopką i zostają na nim ściegi.
   Każdego dnia Rosa szyje jedną rzecz (costura-dane.js), po południu zawiesza ją na belce daszku, a następnego dnia właściciel przychodzi, płaci i zabiera
   (spotkania 'zakupy:rosa+…' w charla.js). Monety z jej kieszeni (handel.js) leżą w puszce na stole. Raz dziennie można nawlec jej igłę: też płaci.
   Układ stołu: x wzdłuż blatu (koło po stronie +x, przy ścianie), +z w stronę Rosy, y od ziemi. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {MIEJSCE} from './obejscia.js';
import {siedzisko} from './asiento.js';
import {graj} from './nagrania.js';
import {zawczasu} from './zawczasu.js';
import {PRACA_ROSY,WIESZA,ILE_WIESZA,ZLECENIA,zlecenie,PYTANIA_C,POMOC} from './costura-dane.js';
const {THREE,V,daj,walec,klocek,decha,toczony,macierz,grupa,kl,gl,mix,scena,cele}=X,{sin,cos,PI,max,min,floor,hypot,abs,atan2,acos,sqrt,sign}=Math;
const C=W.CIOCIA,DOM=macierz(C.x,C.y,C.z,C.ry).clone(),STOL=DOM.clone().multiply(macierz(-3.78,0,4.98,PI/2)),STOP=new THREE.Matrix4().copy(STOL).invert();
const HAKI=[-2.90,-2.17],ZB=5.92,YH=1.30;/* belka daszku i dwa haki na gotowe rzeczy, w układzie domu */
const YS=.24,X0=-.02,Z0=.52;/* gdzie siedzi Rosa */
const kat=(M,dx,dz)=>{const e=M.elements;return atan2(e[0]*dx+e[8]*dz,e[2]*dx+e[10]*dz)};
/* miejsca pracy, przeszkody i wydeptana ziemia: razem ze światem, zanim powstanie trawa */
{const m=V(X0,0,Z0).applyMatrix4(STOL),d=(x,z)=>V(x,0,z).applyMatrix4(DOM);MIEJSCE.costura={x:m.x,z:m.z,k:kat(STOL,0,-1),y:0};
  HAKI.forEach((x,i)=>{const p=d(x,ZB-.44);MIEJSCE['percha'+i]={x:p.x,z:p.z,k:kat(DOM,0,1),y:0}});
  for(const [x,z,r] of [[-3.2,5.0,1.5],[-4.1,4.8,1.2],[-2.2,5.2,1.3],[-1.0,5.2,1.0]]){const p=d(x,z);X.WYDEPTANE.push([p.x,p.z,r])}
  for(const [x,z,r] of [[-3.80,4.62,.22],[-3.80,4.98,.22],[-3.80,5.34,.22],[-4.45,ZB,.09],[-1.74,ZB,.09],[-3.36,5.72,.17]]){const p=d(x,z);X.przeszkody.push({x:p.x,z:p.z,r,y:C.y})}}
let ZAJETY=()=>false;X.w(STOL.clone().multiply(macierz(X0,0,Z0,PI)),()=>siedzisko({typ:'taburete',stala:1,oc:1.16,nie:()=>ZAJETY()}));

/* ---------- bryły ---------- */
/* gładki pręt albo rękaw: P to punkty [x, y, promień w poprzek, promień w głąb], pl<1 spłaszcza przód, fal robi fałdy */
function rura(P,n=16,pl=1,fal=0){const pos=[],ix=[],pw=(v)=>sign(v)*abs(v)**pl;P.forEach((p,i)=>{const a=P[max(0,i-1)],b=P[min(P.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1,N=[dy/l,-dx/l],f=i/(P.length-1);
    for(let j=0;j<=n;j++){const t=j%n/n*2*PI,q=1+fal*f*sin(t*9+1),c=pw(cos(t))*p[2]*q,s=pw(sin(t))*p[3]*q;pos.push(p[0]+N[0]*c,p[1]+N[1]*c,s)}});const m=n+1;
  for(let i=0;i<P.length-1;i++)for(let j=0;j<n;j++){const a=i*m+j;ix.push(a,a+m,a+1,a+1,a+m,a+m+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();
  const N=g.attributes.normal;for(let i=0;i<P.length;i++){const a=i*m,b=a+n,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=hypot(x,y,z)||1;for(const k of [a,b])N.setXYZ(k,x/l,y/l,z/l)}return g}
const pret=(x1,y1,z1,x2,y2,z2,g,k,m='kolor')=>{const a=V(x1,y1,z1),d=V(x2,y2,z2).sub(a),l=d.length();daj(m,walec(g,g,l,7).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())),(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,0,0,0,k)};
const pier=(R,g,n=26,luk=PI*2)=>new THREE.TorusGeometry(R,g,7,n,luk),wYZ=g=>g.rotateY(PI/2);
const KREM=0xf0e4c8,CZERW=0xb5382a,LAK=0x2b2624;
/* ściegi: krótkie nitki wzdłuż odcinka */
const szew=(x1,y1,x2,y2,z,k)=>{const l=hypot(x2-x1,y2-y1),n=max(2,Math.round(l/.017)),a=atan2(y2-y1,x2-x1);for(let i=0;i<n;i++){const t=(i+.5)/n;daj('kolor',klocek(.010,.003,.003),mix(x1,x2,t),mix(y1,y2,t),z,0,0,a,k)}};
const lata=(x,y,z,a,b,k,n,rz=0)=>X.w(macierz(x,y,z,0,0,rz),()=>{daj('kolor',klocek(a,b,.010),0,0,0,0,0,0,k);const p=a/2-.007,q=b/2-.007;for(const [u,v,s,t] of [[-p,q,p,q],[-p,-q,p,-q],[-p,-q,-p,q],[p,-q,p,q]])szew(u,v,s,t,.006,n)});
const guzik=(x,y,z,k)=>{daj('kolor',walec(.0085,.0085,.004,12).rotateX(PI/2),x,y,z,0,0,0,k);daj('kolor',walec(.0030,.0030,.005,6).rotateX(PI/2),x,y,z,0,0,0,0x5a4a3c)};
/* gotowa rzecz na wieszaku; zaczyna się w haku, a ramiona wieszaka są .10 niżej */
function ubranie(n){const q=ZLECENIA[n],k=q.k,c2=new THREE.Color(k),jas=c2.r+c2.g+c2.b>1.1,nit=jas?0x7a4a3a:KREM,cien=c2.clone().multiplyScalar(.72);
  daj('metal',pier(.022,.0032,16,PI*1.35).rotateZ(-.45),0,-.022,0,0,0,0,0x9a9690);daj('metal',walec(.0032,.0032,.045,6),0,-.066,0,0,0,0,0x9a9690);
  daj('kolor',rura([[-.150,-.128,.004,.004],[-.140,-.122,.010,.009],[-.070,-.098,.012,.010],[0,-.088,.013,.010],[.070,-.098,.012,.010],[.140,-.122,.010,.009],[.150,-.128,.004,.004]],10),0,0,0,0,0,0,0xb98a5a);
  const pas=(y,w,d,k_=cien)=>daj('kolor',rura([[0,y+.016,w*.98,d*.98],[0,y+.013,w+.003,d+.003],[0,y-.013,w+.003,d+.003],[0,y-.016,w*.98,d*.98]],24,.8),0,0,0,0,0,0,k_);
  if(q.kroj==='koszula'){const w=n===5?.94:1;X.w(macierz(0,-.10,0,0,0,0,1),()=>{daj('kolor',rura([[0,.004,.040,.026],[0,-.002,.075*w,.034],[0,-.022,.142*w,.044],[0,-.060,.150*w,.052],[0,-.16,.146*w,.055],[0,-.30,.142*w,.056],[0,-.42,.152*w,.060],[0,-.445,.153*w,.060],[0,-.440,.10,.030]],24,.78,.02),0,0,0,0,0,0,k);
      for(const s of [-1,1]){daj('kolor',rura([[s*.112,-.022,.020,.030],[s*.135,-.045,.050,.044],[s*.176,-.13,.046,.042],[s*.205,-.22,.042,.040],[s*.222,-.31,.040,.038],[s*.220,-.315,.02,.02]],14,.9),0,0,0,0,0,0,k);daj('kolor',rura([[s*.2205,-.290,.0425,.0405],[s*.2245,-.318,.0425,.0405]],14,.9),0,0,0,0,0,0,cien)}
      daj('kolor',pier(.045,.011,20).rotateX(PI/2+.25).scale(1,1,.8),0,-.002,.004,0,0,0,cien);daj('kolor',klocek(.022,.40,.006),0,-.225,.0565,0,0,0,cien);for(let i=0;i<5;i++)guzik(0,-.055-i*.082,.0615,jas?0x8a5a44:KREM);
      /* łata na łokciu */for(const s of q.kto==='luis'?[-1,1]:[1])lata(s*.186,-.165,.041,.062,.070,q.lata,KREM,s*.30)})}
  if(q.kroj==='falda'){daj('kolor',rura([[0,-.118,.105,.040],[0,-.150,.118,.048],[0,-.25,.150,.066],[0,-.38,.186,.086],[0,-.50,.212,.100],[0,-.545,.220,.104],[0,-.540,.15,.06]],36,.9,.07),0,0,0,0,0,0,k);pas(-.128,.107,.043);guzik(.055,-.128,.049,KREM);
    daj('kolor',rura([[0,-.492,.2125,.1015],[0,-.548,.2225,.1065]],36,.9,.066),0,0,0,0,0,0,q.lata);for(const y of [-.498,-.538])for(let i=0;i<34;i++){const a=i/34*2*PI,f=1.02+.066*sin(a*9+1);daj('kolor',klocek(.013,.003,.003),cos(a)*.216*f,y,sin(a)*.103*f,-a+PI/2,0,0,CZERW)}}
  if(q.kroj==='kamizelka'){daj('kolor',rura([[0,-.100,.060,.028],[0,-.118,.120,.042],[0,-.150,.136,.050],[0,-.25,.140,.056],[0,-.40,.146,.058],[0,-.415,.146,.058],[0,-.408,.09,.03]],24,.78),0,0,0,0,0,0,k);
    /* wycięcie: widać jasną podszewkę */const g=new THREE.Shape();g.moveTo(-.045,.0);g.lineTo(.045,0);g.lineTo(0,-.15);daj('kolor',new THREE.ExtrudeGeometry(g,{depth:.006,bevelEnabled:false}),0,-.104,.049,0,.03,0,0xe6d6b4);for(const s of [-1,1]){pret(s*.046,-.104,.054,0,-.254,.061,.0055,cien);lata(s*.075,-.335,.058,.082,.066,s>0?q.lata:cien,s>0?CZERW:KREM);pret(s*.036,-.301,.064,s*.114,-.301,.062,.0045,cien)}
    for(let i=0;i<3;i++)guzik(.010,-.275-i*.048,.0635,KREM)}
  if(q.kroj==='fartuch'){for(const s of [-1,1])pret(s*.055,-.215,.012,s*.030,-.085,0,.0055,KREM);daj('kolor',rura([[0,-.205,.082,.012],[0,-.212,.086,.014],[0,-.34,.100,.016],[0,-.365,.150,.022],[0,-.50,.172,.030],[0,-.62,.182,.034],[0,-.625,.12,.012]],28,.8,.06),0,0,0,0,0,0,k);
    for(const s of [-1,1])pret(s*.150,-.362,0,s*.215,-.50,.01,.005,KREM);lata(0,-.455,.032,.150,.090,q.lata,CZERW);for(let i=0;i<9;i++)daj('kolor',new THREE.SphereGeometry(.008,8,6).scale(1,1,.4),-.06+(i%5)*.03,-.60+(i>4?.012:0),.036,0,0,0,KREM)}
}
/* ta sama rzecz złożona w kostkę i przewiązana nitką: do łap przy odbiorze (charla.js) */
export function zlozone(n){const q=ZLECENIA[n],c=new THREE.Color(q.k);for(const [y,a,b,h,m] of [[0,.205,.150,.026,.86],[.024,.198,.146,.024,1],[.046,.190,.142,.022,1.04]])daj('kolor',rura([[-a/2,y,.001,.001],[-a/2,y,h*.46,b*.46],[-a/2+.012,y,h*.56,b*.5],[a/2-.012,y,h*.56,b*.5],[a/2,y,h*.46,b*.46],[a/2,y,.001,.001]],18,.5),0,0,0,0,0,0,c.clone().multiplyScalar(m));
  daj('kolor',klocek(.070,.004,.060),.045,.0605,.030,.2,0,0,q.lata);daj('kolor',klocek(.206,.080,.004),0,.024,0,0,0,0,CZERW);daj('kolor',klocek(.004,.080,.152),-.015,.024,0,0,0,0,CZERW);for(const s of [-1,1])daj('kolor',pier(.014,.0022,14).rotateX(PI/2-.5*s),-.015+s*.014,.069,.002,0,0,0,CZERW)}

const YB=.682,ZM=.03,XI=-.02,XK=.325;/* wierzch płyty maszyny, oś ramienia, igła, koło */
/* żeliwny bok stołu: nogi w S, ślimaki i kółko w środku */
function bok(x){X.w(macierz(x,0,0),()=>{const m='zelazo';for(const s of [-1,1]){for(const [a,b,c,d,g] of [[.02,s*.205,.10,s*.150,.013],[.10,s*.150,.24,s*.118,.012],[.24,s*.118,.42,s*.150,.011],[.42,s*.150,.635,s*.172,.012]])pret(0,a,b,0,c,d,g,0xffffff,m);daj(m,wYZ(pier(.036,.0075,16,PI*1.5).rotateZ(s>0?-.6:PI-.6+.4)),0,.555,s*.105);daj(m,wYZ(pier(.030,.0070,16,PI*1.5).rotateZ(s>0?.9:2.6)),0,.17,s*.100);daj(m,klocek(.030,.022,.055),0,.011,s*.205)}
    for(const [r,g] of [[.070,.009],[.030,.007]])daj(m,wYZ(pier(r,g)),0,.345,0);for(let i=0;i<6;i++){const a=i*PI/3;pret(0,.345+sin(a)*.03,cos(a)*.03,0,.345+sin(a)*.07,cos(a)*.07,.005,0xffffff,m)}pret(0,.630,-.19,0,.630,.19,.012,0xffffff,m);pret(0,.105,-.15,0,.105,.15,.009,0xffffff,m)})}
function stolik(){
  daj('drewno',decha(1.0,.026,.43),0,.647,0,0,0,0,0xb06a40);daj('drewno',decha(1.02,.014,.45),0,.630,0,0,0,0,0x8a4c2c);
  for(const s of [-1])X.w(macierz(s*.36,.565,.005),()=>{daj('drewno',decha(.20,.115,.38),0,0,0,0,0,0,0x8a4c2c);daj('drewno',decha(.172,.090,.016),0,0,.194,0,0,0,0xb06a40);daj('kolor',new THREE.SphereGeometry(.013,12,9),0,0,.212,0,0,0,KREM);for(const e of [-1,1])daj('kolor',new THREE.SphereGeometry(.011,10,7).scale(1.7,.8,.3),e*.045,0,.203,0,0,e*.5,CZERW)});
  bok(-.42);bok(.435);pret(-.42,.20,-.12,.435,.20,-.12,.009,0xffffff,'zelazo');pret(-.42,.44,-.10,.435,.20,-.10,.006,0xffffff,'zelazo');pret(-.42,.20,-.10,.435,.44,-.10,.006,0xffffff,'zelazo');pret(-.42,.115,.16,.435,.115,.16,.008,0xffffff,'zelazo');
  pret(.20,.33,ZM,.435,.33,ZM,.009,0xffffff,'zelazo');
  /* płyta, ramię i głowa: czarny lakier */
  daj('kolor',rura([[-.105,.671,.001,.001],[-.105,.671,.010,.080],[-.098,.671,.0115,.088],[.292,.671,.0115,.088],[.300,.671,.010,.080],[.300,.671,.001,.001]],20,.35),0,0,ZM,0,0,0,LAK);
  daj('kolor',rura([[.230,YB-.004,.058,.050],[.230,YB+.012,.050,.044],[.231,YB+.060,.036,.034],[.230,YB+.110,.033,.032],[.218,YB+.152,.033,.031],[.180,YB+.180,.030,.030],[.110,YB+.187,.027,.028],[.040,YB+.186,.026,.028],[-.020,YB+.184,.028,.030],[-.046,YB+.182,.024,.027],[-.052,YB+.181,.010,.012],[-.052,YB+.181,.001,.001]],20,.8),0,0,ZM,0,0,0,LAK);
  daj('kolor',rura([[XI,YB+.205,.001,.001],[XI,YB+.203,.018,.020],[XI,YB+.190,.027,.029],[XI,YB+.120,.027,.028],[XI,YB+.092,.022,.024],[XI,YB+.086,.010,.012],[XI,YB+.086,.001,.001]],20,.7),0,0,ZM,0,0,0,LAK);
  daj('metal',rura([[XI-.0275,YB+.195,.002,.018],[XI-.0275,YB+.105,.002,.018]],10,.6),0,0,ZM,0,0,0,0xc8c4bc);daj('metal',walec(.020,.020,.004,18).rotateZ(PI/2),.302-.04,YB+.165,ZM,0,0,0,0xb8b4ac);daj('metal',walec(.010,.010,.07,10).rotateZ(PI/2),.290,YB+.165,ZM,0,0,0,0xb8b4ac);
  /* naprężacz nitki, kołek ze szpulką, płytka pod igłą */
  daj('metal',walec(.013,.013,.003,16).rotateX(PI/2),XI+.004,YB+.130,ZM+.032,0,0,0,0xd0ccc4);daj('metal',walec(.013,.013,.003,16).rotateX(PI/2),XI+.004,YB+.130,ZM+.038,0,0,0,0xd0ccc4);daj('metal',walec(.004,.006,.014,8).rotateX(PI/2),XI+.004,YB+.130,ZM+.046,0,0,0,0xa8a49c);
  daj('metal',klocek(.080,.002,.070),XI-.012,YB+.002,ZM,0,0,0,0xb8b4ac);daj('metal',walec(.0025,.0025,.062,6),.105,YB+.240,ZM,0,0,0,0xb8b4ac);X.w(macierz(.105,YB+.214,ZM),()=>szpulka(CZERW));
  pret(.105,YB+.244,ZM+.013,.035,YB+.218,ZM+.012,.0011,CZERW);pret(.035,YB+.218,ZM+.012,XI+.004,YB+.142,ZM+.036,.0011,CZERW);daj('metal',pier(.005,.0014,10),.035,YB+.216,ZM+.012,0,0,0,0xb8b4ac);
  /* malowane kwiaty na ramieniu i na płycie */
  const kw=(x,y,z,r,k=CZERW)=>{for(let i=0;i<5;i++){const a=i*PI*.4+x*9;daj('kolor',new THREE.SphereGeometry(r*.62,8,6).scale(1,1,.22),x+cos(a)*r*.72,y+sin(a)*r*.72,z,0,0,0,k)}daj('kolor',new THREE.SphereGeometry(r*.42,8,6).scale(1,1,.4),x,y,z+.001,0,0,0,KREM)},li=(x,y,z,a,l=.014)=>daj('kolor',new THREE.SphereGeometry(l,8,6).scale(1,.32,.14),x,y,z,0,0,a,KREM);
  kw(.150,YB+.184,ZM+.0285,.0125);kw(.075,YB+.187,ZM+.0275,.0095,0xc86a4a);kw(.231,YB+.085,ZM+.033,.0125);for(const [x,y,a] of [[.178,.180,.5],[.122,.190,-.4],[.100,.182,.5],[.050,.188,-.3],[.022,.184,.4]])li(x,YB+y,ZM+.0280,a);for(const [x,y,a] of [[.214,.116,1.0],[.246,.112,2.0],[.222,.056,-.9],[.244,.050,-2.1]])li(x,YB+y,ZM+.0325,a);
  for(let i=0;i<7;i++)i%3===1?kw(-.05+i*.052,.671,ZM+.0885,.0065):li(-.05+i*.052,.671,ZM+.0885,i%2?.5:-.5,.013);
  /* nożyczki, poduszka z szpilkami, szpulki, miara */
  X.w(macierz(-.285,.6635,.105,.55),()=>{for(const s of [-1,1]){daj('metal',klocek(.012,.004,.105),s*.003,.002+s*.0015,-.050,s*.10,0,0,0xc8c8cc);daj('zelazo',pier(.017,.0042,16).rotateX(PI/2),s*.020,.004,.034)}daj('metal',walec(.004,.004,.009,8),0,.003,0,0,0,0,0x8a8a8e)});
  X.w(macierz(-.415,.660,.075),()=>{daj('kolor',toczony([[0,0],[.034,.002],[.042,.016],[.036,.034],[.016,.043],[0,.041]],16),0,0,0,0,0,0,CZERW);for(let i=0;i<6;i++){const a=i*PI/3;daj('kolor',pier(.026,.0014,12,PI*.8).rotateZ(PI*.1).rotateY(a),0,.018,0,0,0,0,KREM)}for(let i=0;i<9;i++){const a=i*2.4,q=.010+.0022*i,x=cos(a)*q,z=sin(a)*q,y=.040-.5*q;pret(x,y,z,x*1.7,y+.030,z*1.7,.0009,0xd0d0d4,'metal');daj('kolor',new THREE.SphereGeometry(.0032,7,5),x*1.7,y+.031,z*1.7,0,0,0,[KREM,0x4a6a4a,0xe08a5a][i%3])}});
  [[-.23,-.14,KREM],[-.19,-.155,0x6a4a34],[-.27,-.16,0x4a6a4a],[-.232,-.178,0x9a5a6a]].forEach(([x,z,k])=>X.w(macierz(x,.660,z),()=>szpulka(k)));
  daj('kolor',pier(.021,.0055,18).rotateX(PI/2).scale(1,1.6,1),-.165,.668,.150,0,0,0,0xe6d2a0);daj('kolor',klocek(.085,.0012,.014),-.112,.661,.170,.12,0,0,0xe6d2a0);for(let i=0;i<8;i++)daj('kolor',klocek(.0012,.0016,i%4?.006:.010),-.148+i*.010,.6616,.170-(i*.0012),.12,0,0,0x4a3a30);
  /* blaszana puszka na zapłatę */
  daj('kolor',new THREE.CylinderGeometry(.044,.044,.062,24,1,true),-.415,.692,-.120,0,0,0,CZERW);for(const y of [.664,.721])daj('metal',pier(.044,.0026,24).rotateX(PI/2),-.415,y,-.120,0,0,0,0xb8b4ac);daj('kolor',walec(.043,.043,.002,20),-.415,.663,-.120,0,0,0,0x8a847a);daj('kolor',rura([[0,.708,.0452,.0452],[0,.676,.0452,.0452]],24),-.415,0,-.120,0,0,0,KREM);kw(-.415,.692,-.120+.0465,.011)}
function szpulka(k){daj('drewno',walec(.0125,.0125,.004,12),0,.002,0,0,0,0,0xd8b078);daj('drewno',walec(.0125,.0125,.004,12),0,.034,0,0,0,0,0xd8b078);daj('kolor',rura([[0,.031,.004,.004],[0,.031,.0095,.0095],[0,.018,.0108,.0108],[0,.005,.0095,.0095],[0,.005,.004,.004]],12),0,0,0,0,0,0,k)}
/* daszek z dachówki, słupki, belka z hakami, stołek i kosz ze skrawkami; w układzie domu */
function daszek(){const y0=2.90,k=.182,yz=z=>y0-(z-3.64)*Math.tan(k),cx=-3.10,d=2.90;
  X.polac(cx,y0+.10,3.66,d+.16,2.42,k,0);for(const x of [-4.40,-3.53,-2.66,-1.80])X.w(macierz(x,yz(4.86)+.005,4.86,0,k),()=>daj('drewno',decha(2.44,.075,.075).rotateY(PI/2),0,0,0,0,0,0,0x8a5e3c));
  daj('drewno',decha(d+.12,.095,.095),cx,2.395,ZB,0,0,0,0x7d5231);daj('drewno',decha(d+.02,.085,.07),cx,2.80,3.69,0,0,0,0x7d5231);
  for(const x of [-4.45,-1.74]){daj('drewno',decha(2.36,.10,.10).rotateZ(PI/2),x,1.18,ZB,0,0,0,0x8a5e3c);daj('mur',klocek(.20,.12,.20,.8),x,.05,ZB);for(const s of [-1,1])if((x<-3)===(s>0))X.w(macierz(x+s*.16,2.20,ZB,0,0,s*.80),()=>daj('drewno',decha(.055,.40,.055),0,0,0,0,0,0,0x7d5231))}
  for(const x of HAKI){pret(x,2.35,ZB,x,YH+.02,ZB,.0045,0xffffff,'zelazo');daj('zelazo',pier(.018,.0045,14,PI*1.3).rotateZ(PI*.85),x,YH+.012,ZB)}
  X.w(macierz(-3.78+Z0,0,4.98-X0,PI/2),()=>{daj('drewno',toczony([[0,.330],[.150,.330],[.162,.338],[.162,.352],[.152,.360],[0,.360]],22),0,0,0,0,0,0,0xa9764a);for(let i=0;i<3;i++){const a=i*2*PI/3+.5;pret(cos(a)*.095,.335,sin(a)*.095,cos(a)*.150,0,sin(a)*.150,.0155,0x9a6a42,'drewno')}daj('kolor',toczony([[0,.386],[.10,.384],[.140,.374],[.146,.364],[.13,.358],[0,.358]],22),0,0,0,0,0,0,0xa8443a)});
  X.w(macierz(-3.36,0,5.72,.4),()=>{for(let i=0;i<7;i++)daj('kolor',pier(.135+i*.006,.012,24).rotateX(PI/2),0,.014+i*.024,0,0,0,0,i%2?0xc09a5c:0xa87a44);daj('kolor',pier(.178,.014,24).rotateX(PI/2),0,.180,0,0,0,0,0xb98a52);for(let i=0;i<18;i++){const a=i/18*2*PI;pret(sin(a)*.133,0,cos(a)*.133,sin(a)*.172,.180,cos(a)*.172,.005,0xc8a468)}daj('kolor',walec(.133,.130,.012,20),0,.007,0,0,0,0,0x9a7040);
    /* skrawki materiału */[[-.06,.150,.03,0xdfe3dc,.4],[.07,.155,.04,0xc8503c,1.7],[.02,.165,-.07,0x8a5a3a,2.6],[-.05,.170,-.06,0xe8c8a0,.9],[.05,.185,-.01,0x7a8a6a,2.1],[-.01,.190,.05,0xb06a4a,.2]].forEach(([x,y,z,k,a])=>daj('kolor',rura([[-.075,0,.002,.02],[-.060,.010,.012,.05],[-.02,.018,.016,.058],[.03,.010,.015,.052],[.07,-.012,.010,.04],[.082,-.02,.002,.015]],12,.7,.18),x,y,z,a,.3,0,k))})}

/* ---------- sukno pod igłą: l to odległość od igły wzdłuż materiału, dodatnia za igłą ---------- */
const schod=(a,b,x)=>{const t=kl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function droga(l,o){const p=abs(l)<.085?0:schod(.085,.118,abs(l)+(l>0?.004:-.002)),y=YB+.0045-.022*p;if(l<-.186){const e=-.186-l;o[1]=y-max(0,e-.010)*.96;o[2]=ZM+.186+min(.026,e*.55)}else if(l>.232){const e=l-.232;o[1]=y-max(0,e-.010)*.96;o[2]=ZM-.232-min(.026,e*.55)}else{o[1]=y;o[2]=ZM-l}return o}
const NU=16,NV=30,SU=.27,V0=-.20,V1=.16,SZWY=[-.066,-.022,.022,.066],ILE=30,OD=.10,ODSTEP=.0074;
/* cykl pracy w sekundach: ręka rozpędza koło, szew, stop, nowy szew */
const T=15.6,predkosc=f=>schod(.7,1.7,f)-schod(10.6,11.3,f);

export function stworzCostura({npc,ja,P,S,zapisz,poznaj,mow,zrob,powiedz,rozglos,doSiebie,DZ,corro,handel,charla,mokro=()=>false}){
  let G=null,pedal,kolo,kolko,drag,pas,igla,stopka,dzwig,nic,sukno,sciegi,monety,rzeczy=[],nos=null,f=0,szewNr=0,u=0,vel=0,phi=0,kat_=0,sam=0,byloP,brzek=0,near=false,brudne=true,naw=null,cisza=0;const c0=V(XI,.75,ZM).applyMatrix4(STOL),zlozona={};
  const tmp=[0,0,0],M=new THREE.Matrix4(),q_=new THREE.Quaternion(),e_=new THREE.Euler(),_a=V(),_b=V(),_c=V(),jeden=V(1,1,1);
  const praca=h=>PRACA_ROSY.some(([a,b])=>h>=a&&h<b),R=()=>npc.rosa,siedzi=()=>R()?.zaj===Z&&R().jest!==false,szyje=()=>siedzi()&&R().zajS>.5;ZAJETY=()=>siedzi()||praca(S().h)&&hypot(R().x-MIEJSCE.costura.x,R().z-MIEJSCE.costura.z)<3;
  /* prośba o nawleczenie: 1 – Rosa czeka, 2 – zrobione */
  const D=()=>{const d=P.cosD??={};if(d.dz!==S().dz)Object.assign(d,{dz:S().dz,n:0,p:[],o:0});return d},czeka=()=>P.cosD?.dz===S().dz&&P.cosD.n===1&&!naw?.ok;
  const slych=(n,g,o)=>{const d=hypot(ja.x-c0.x,ja.z-c0.z);if(d<13&&!ja.jask)graj(n,g*(1-d/14),o)};
  const bierz=()=>u<=0?0:u;
  /* łapy Rosy w układzie stołu */
  const L=(x,y,z)=>[X0-x,y-YS,Z0-z];
  const Z={m:'costura',v:['coser','szyć'],zd:['La tía Rosa está cosiendo a máquina.','Ciocia Rosa szyje na maszynie.'],k:[0,.52,.46],rz:{},
    r(t,uz){const cof=schod(11.9,13.8,f),koloW=schod(.10,.45,f)-schod(.95,1.35,f),n=(u*3)%1,off=n<.86?-.055*n/.86:-.055*(1-(n-.86)/.14),up=n<.86?0:.018*sin((n-.86)/.14*PI),pil=vel>.05||cof>0&&cof<1?1:0,ciag=sin(cof*PI),y=YB+.030;
      if(czeka()){uz.chwyt(1,...L(-.17,y-.004,ZM+.13));uz.chwyt(2,...L(.12,y-.004,ZM+.13));return{l:-1,p:-1,poch:.03+.01*sin(t*1.4),siedzi:1}}
      uz.chwyt(1,...L(-.135-.04*ciag,y+up+.05*ciag,ZM+.075+off+.10*ciag));
      const a=f*5.2,W_=[XK+.030,YB+.165+.045*cos(a),ZM+.030+.045*sin(a)],P_=[.070+.05*ciag,y+up+.05*ciag,ZM+.085+off+.10*ciag];uz.chwyt(2,...L(...P_.map((v,i)=>mix(v,W_[i],koloW))));
      return{l:-1.1,p:-1.1,poch:.115+.012*sin(phi)*pil-.05*ciag,obr:-.16*koloW,siedzi:1}}};
  /* po południu zawiesza gotową rzecz na belce */
  const Z2=[0,1].map(i=>({m:'percha'+i,v:['colgar','wieszać'],zd:['La tía Rosa está colgando la ropa arreglada.','Ciocia Rosa wiesza naprawione ubranie.'],k:[0,.95,.40],rz:{},r(t,uz){const w=wies(),g=.5-.5*cos(kl((w-.62)/.3,0,1)*PI*4);if(w<.6){const y=mix(.62,YH-.135,schod(.12,.55,w)),z=mix(.34,.41,schod(.12,.55,w));uz.chwyt(1,.12,y,z);uz.chwyt(2,-.12,y,z);return{l:-1.6,p:-1.6,poch:.05*schod(.1,.5,w)}}uz.chwyt(1,.13,YH-.20-.26*g,.38);uz.chwyt(2,-.13,YH-.20-.26*g,.38);return{l:-1.3,p:-1.3,poch:.06*g}}}));
  /* S.cost.wh: o której zaczęła wieszać, S.cost.w: którego dnia skończyła */const wies=()=>{const s=S().cost;return s?.wh?kl((S().h-s.wh)/ILE_WIESZA,0,1):0},powiesila=()=>S().cost?.w===S().dz||S().h>=WIESZA[1],doPowieszenia=(h=S().h)=>h>=WIESZA[0]&&!powiesila();

  /* ---------- budowa ---------- */
  const kroki=[()=>{if(G)return;G=new THREE.Group();G.applyMatrix4(STOL);scena.add(G);G.add(grupa(stolik))},()=>{if(G.dach)return;G.dach=grupa(daszek);G.dach.applyMatrix4(DOM);scena.add(G.dach)},
    ()=>{if(pedal)return;pedal=grupa(()=>{const m='zelazo';for(const s of [-1,1]){pret(s*.17,0,-.15,s*.17,0,.285,.009,0xffffff,m)}for(let i=0;i<9;i++)pret(-.17,0,-.13+i*.050,.17,0,-.13+i*.050,.0065,0xffffff,m);for(const s of [-1,1])daj(m,pier(.050,.006,20).rotateX(PI/2),s*.085,.002,.02);pret(.17,0,-.15,XK-.045,0,-.15,.008,0xffffff,m);
        /* drewniane klocki przewiązane sznurkiem, bo Rosa ma krótkie nogi */for(const s of [-1,1]){daj('drewno',decha(.125,.075,.150),s*.153,.045,.205,0,0,0,0xc49a66);daj('drewno',decha(.120,.070,.152),s*.153,.119,.205,0,.35,0,0xd0a874);daj('kolor',klocek(.131,.082,.0045),s*.153,.045,.225,0,0,0,0x9a8258);daj('kolor',klocek(.126,.077,.0045),s*.153,.113,.222,0,.35,0,0x9a8258)}});pedal.position.set(X0,.115,.16);
      kolo=grupa(()=>{const m='zelazo';daj(m,wYZ(pier(.155,.010,40)),0,0,0);daj('kolor',wYZ(pier(.157,.0050,40)),0,0,0,0,0,0,0x7a4a2c);daj(m,walec(.022,.022,.040,14).rotateZ(PI/2),0,0,0);for(let i=0;i<5;i++){const a=i*2*PI/5;for(let j=0;j<4;j++){const r1=.020+j*.033,r2=r1+.034,b=a+.32*sin(j/4*PI),c=a+.32*sin((j+1)/4*PI);pret(0,cos(b)*r1,sin(b)*r1,0,cos(c)*r2,sin(c)*r2,.0065,0xffffff,m)}}daj('metal',walec(.007,.007,.045,8).rotateZ(PI/2),-.026,.035,0,0,0,0,0xb8b4ac);daj(m,klocek(.008,.055,.018),-.006,.020,0)});kolo.position.set(XK,.33,ZM);
      kolko=grupa(()=>{daj('kolor',wYZ(pier(.047,.0105,28)),0,0,0,0,0,0,LAK);daj('metal',wYZ(pier(.0565,.0030,28)),0,0,0,0,0,0,0xc8c4bc);daj('kolor',wYZ(pier(.0385,.0040,24)),-.012,0,0,0,0,0,0x7a4a2c);daj('kolor',walec(.018,.018,.022,14).rotateZ(PI/2),0,0,0,0,0,0,LAK);daj('metal',walec(.012,.012,.030,14).rotateZ(PI/2),.004,0,0,0,0,0,0xc8c4bc);for(let i=0;i<3;i++){const a=i*2*PI/3;pret(0,cos(a)*.016,sin(a)*.016,0,cos(a)*.044,sin(a)*.044,.0070,LAK)}});kolko.position.set(XK,YB+.165,ZM);
      const pr=(g,k,m='kolor')=>{const o=new THREE.Group();o.add(grupa(()=>daj(m,walec(g,g,1,7),0,0,0,0,0,0,k)));return o};drag=pr(.006,0xffffff,'zelazo');pas=[pr(.0042,0x7a4a2c),pr(.0042,0x7a4a2c)];nic=[pr(.0010,CZERW),pr(.0010,CZERW),pr(.0014,CZERW)];nic[2].visible=false;G.add(pedal,kolo,kolko,drag,...pas,...nic)},
    ()=>{if(igla)return;igla=grupa(()=>{daj('metal',walec(.0042,.0042,.105,8),0,.092,0,0,0,0,0xd0ccc4);daj('metal',walec(.0062,.0062,.014,8),0,.043,0,0,0,0,0xa8a49c);daj('metal',walec(.0018,.0007,.040,6),0,.020,0,0,0,0,0xe0dcd4)});stopka=grupa(()=>{daj('metal',walec(.0034,.0034,.095,8),0,.054,-.012,0,0,0,0xc0bcb4);for(const s of [-1,1]){daj('metal',klocek(.007,.0032,.036),s*.0062,.0016,.002,0,0,0,0xd0ccc4);daj('metal',klocek(.007,.0032,.013),s*.0062,.0050,.0245,0,-.65,0,0xd0ccc4)}daj('metal',klocek(.020,.010,.007),0,.008,-.010,0,0,0,0xb8b4ac)});dzwig=grupa(()=>{daj('metal',klocek(.0045,.020,.022),0,0,0,0,0,0,0xd0ccc4);daj('metal',pier(.0045,.0014,10).rotateY(PI/2),0,.004,.014,0,0,0,0xd0ccc4)});G.add(igla,stopka,dzwig)},
    ()=>{if(sukno)return;const n=(NU+1)*(NV+1),g=new THREE.BufferGeometry(),ix=[];for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const a=j*(NU+1)+i;ix.push(a,a+1,a+NU+1,a+1,a+NU+2,a+NU+1)}g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setIndex(ix);
      sukno=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:THREE.DoubleSide}));sukno.frustumCulled=false;sukno.castShadow=sukno.receiveShadow=true;G.add(sukno);
      sciegi=new THREE.InstancedMesh(new THREE.BoxGeometry(.0024,.0020,.0052),new THREE.MeshStandardMaterial({color:CZERW,roughness:.7}),ILE*SZWY.length);sciegi.frustumCulled=false;sciegi.count=0;G.add(sciegi);
      const mg=grupa(()=>daj('metal',walec(.0125,.0125,.0026,14),0,0,0,0,0,0,0xc9a86a)).children[0];monety=new THREE.InstancedMesh(mg.geometry,mg.material,26);monety.count=0;G.add(monety);const los=X.rng(77);for(let i=0;i<26;i++){const a=los()*2*PI,r=.026*sqrt(los());monety.setMatrixAt(i,M.compose(V(-.415+cos(a)*r,.6655+floor(i/4.2)*.0034+los()*.002,-.120+sin(a)*r),q_.setFromEuler(e_.set((los()-.5)*.5,0,(los()-.5)*.5)),jeden))}},
    ...ZLECENIA.map((_,i)=>()=>{if(rzeczy[i])return;const g=grupa(()=>ubranie(i));g.visible=false;g.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});scena.add(g);rzeczy[i]=g}),
    ()=>{if(G.slowa)return;G.slowa=1;const s=(es,pl,x,y,z,r,o={},A=STOL)=>cele.push({es,pl,p:V(x,y,z).applyMatrix4(A),r,dal:10,...o}),dl={dal:5,drobne:1};
      s('la máquina de coser','maszyna do szycia',.11,YB+.14,ZM,.16,{dal:22});s('la aguja','igła',XI,YB+.03,ZM+.01,.030,dl);s('el carrete','szpulka',.105,YB+.232,ZM,.030,dl);s('las tijeras','nożyczki',-.285,.672,.09,.055,{dal:6});s('el alfiletero','poduszka na igły',-.415,.69,.075,.045,{dal:6});s('el pedal','pedał',X0,.16,.24,.16,{dal:9});s('la rueda','koło',XK,.33,ZM,.15,{dal:9});s('la lata','blaszana puszka',-.415,.70,-.12,.05,{dal:6});
      s('la tela','materiał, tkanina',-.10,YB+.02,ZM+.13,.08,{dal:8,gdy:()=>sukno.visible});s('el taburete','stołek, taboret',X0,.34,Z0,.17,{gdy:()=>!siedzi()});s('el cesto','kosz',-3.36,.16,5.72,.18,{},DOM);
      HAKI.forEach((x,i)=>{for(const [n,z] of ZLECENIA.entries())s(...z.krotko,x,YH-.34,ZB+.05,.20,{dal:20,gdy:()=>wisi(i)===n},DOM);s('la percha','wieszak',x,YH-.07,ZB,.05,{dal:7,gdy:()=>wisi(i)>=0},DOM)})}];
  zawczasu('costura',()=>kroki.slice());
  const buduj=()=>{for(const k of kroki)k()};

  /* ---------- co gdzie wisi ---------- */
  /* na haku dz%2 dzisiejsza rzecz, na drugim wczorajsza, dopóki właściciel po nią nie przyjdzie */
  /* kiedy ktoś nie mógł przyjść, rzecz wisi dalej do wieczora */const odebrana=()=>S().cost?.od===S().dz||S().h>=20,nrZ=dz=>((dz%6)+6)%6;
  const wisi=i=>{const {dz,h}=S();if(i===((dz%2)+2)%2)return powiesila()||S().cost?.wh?nrZ(dz):-1;return odebrana()?-1:nrZ(dz-1)};
  const wraca=(g,i,t)=>{const w=R()?.zaj===Z2[i]?wies():1,k=schod(.12,.55,w),a=w<.6?0:.10*sin(t*6)*(1-kl((w-.6)/.4,0,1)),b=.035*sin(t*1.3+i*2)+.02*sin(t*2.9+i);_a.set(HAKI[i],mix(.72,YH,k),mix(ZB-.10,ZB,k)).applyMatrix4(DOM);g.position.copy(_a);g.rotation.set(0,kat(DOM,0,1)+b*1.6,(b+a)*k,'YXZ')};

  /* ---------- sukno i ściegi ---------- */
  let kolS=-1;const _k=new THREE.Color();
  function maluj(){const n=nrZ(S().dz);if(kolS===n)return;kolS=n;const z=ZLECENIA[n],A=sukno.geometry.attributes.color,a=new THREE.Color(z.k),b=new THREE.Color(z.lata);for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const U=(i/NU-.5)*SU,v=mix(V0,V1,j/NV),l=abs(U)<.074&&v>-.128&&v<.108;_k.copy(l?b:a).multiplyScalar(i%NU&&j%NV?1:.82).toArray(A.array,(j*(NU+1)+i)*3)}A.needsUpdate=true}
  function uloz(){maluj();const cof=schod(11.9,13.8,f),s=mix(-OD,-OD+ILE*ODSTEP,bierz())*(1-cof)-OD*cof,g=sin(cof*PI),xs=mix(SZWY[szewNr],SZWY[(szewNr+1)%4],cof),PO=sukno.geometry.attributes.position,szum=(U,v)=>.0045*(sin(U*41+v*23+szewNr)+sin(U*19-v*37+2))*.5+.0045;
    const pkt=(U,v,o)=>{const l=v+s,x=XI+U-xs;droga(l-.05*g,o);o[0]=x;const d=hypot(x-XI,l);o[1]+=szum(U,v)*schod(.02,.07,d)*(o[1]>.655?1:0)+.045*g*Math.exp(-100*d*d);if(x<-.10)o[1]-=.021*schod(-.10,-.128,x)*(1-schod(.085,.118,abs(l)));if(o[1]<.655)o[2]+=.010*sin(U*34+1)*kl((.655-o[1])/.05,0,1);return o};
    for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){pkt((i/NU-.5)*SU,mix(V0,V1,j/NV),tmp);PO.setXYZ(j*(NU+1)+i,...tmp)}PO.needsUpdate=true;sukno.geometry.computeVertexNormals();
    let n=0;const dod=(k,do_)=>{for(let j=0;j<do_;j++){const v=OD-j*ODSTEP,A=pkt(SZWY[k],v,[0,0,0]),B=pkt(SZWY[k],v-.004,[0,0,0]);M.makeRotationX(atan2(-(A[1]-B[1]),B[2]-A[2])+PI);M.setPosition(A[0],A[1]+.0012,A[2]);sciegi.setMatrixAt(n++,M)}};
    for(let k=0;k<szewNr;k++)dod(k,ILE);dod(szewNr,floor(bierz()*ILE));sciegi.count=n;sciegi.instanceMatrix.needsUpdate=true}
  const odcinek=(o,a,b)=>{_c.copy(b).sub(a);const l=_c.length()||1e-4;o.position.copy(a).addScaledVector(_c,.5);o.quaternion.setFromUnitVectors(_b.set(0,1,0),_c.divideScalar(l));o.scale.set(1,l,1)};
  /* cały napęd z jednego kąta dużego koła */
  function naped(){const rc=.035,a=.15,yp=.115,zp=.16,yw=.33,zw=ZM,cy=yw+rc*cos(phi),cz=zw+rc*sin(phi),dl=hypot(yw-yp,zw-(zp-a)),dy=cy-yp,dz=zp-cz,d=hypot(dy,dz);kat_=atan2(dy,dz)-acos(kl((a*a+d*d-dl*dl)/(2*a*d),-1,1));
    pedal.rotation.x=kat_;kolo.rotation.x=phi;kolko.rotation.x=phi*2.7;odcinek(drag,_a.set(XK-.045,yp+a*sin(kat_),zp-a*cos(kat_)),V(XK-.045,cy,cz));for(const [i,s] of [[0,1],[1,-1]])odcinek(pas[i],_a.set(XK,.335,ZM+s*.156),V(XK-.010,YB+.165,ZM+s*.040));
    const c=cos(phi*2.7),y=YB+.012+.022*c,st=.016*(schod(11.3,11.7,f)-schod(14.1,14.6,f)),l=YB+.158+.020*sin(phi*2.7+.6);igla.position.set(XI,y,ZM);stopka.position.set(XI,YB+.005+st,ZM);dzwig.position.set(XI+.012,l,ZM+.030);
    const oko=V(XI,y+.006,ZM+.0025),br=czeka()||naw&&!naw.ok;nic[0].visible=nic[1].visible=true;odcinek(nic[0],_a.set(XI+.004,YB+.128,ZM+.038),V(XI+.012,l+.004,ZM+.046));if(br)odcinek(nic[1],_a.set(XI+.012,l+.004,ZM+.046),V(XI+.020,l-.075,ZM+.052));else odcinek(nic[1],_a.set(XI+.012,l+.004,ZM+.046),oko)}
  /* nogi na klockach pedału, ruszają się razem z nim */
  function nogi(q){if(!szyje()||!q.b?.ruch)return;const a=-.32+kat_*1.2;q.b.ruch.x=mix(q.b.ruch.x,a,q.zajS);q.b.ruch.y=mix(q.b.ruch.y,a,q.zajS)}

  /* ---------- gracz ---------- */
  const okoIgly=()=>V(XI,YB+.030,ZM).applyMatrix4(STOL);
  function nawlecz(){if(naw)return;naw={t:0};DZ.wez?.()}
  const placi=()=>zrob('costura',{m:1});
  function opcje(id){if(id!=='rosa')return[];const o=[],d=D(),n=S().h,co=siedzi()?zlecenie(S().dz):wisi(0)>=0?ZLECENIA[wisi(0)]:wisi(1)>=0?ZLECENIA[wisi(1)]:null;
    if(siedzi()&&d.n===0)o.push({es:POMOC.es,pl:POMOC.pl,f:()=>{d.n=1;naw=null;zapisz();poznaj('enhebrar','nawlekać',null,true);mow('rosa',...POMOC.prosi)}});else if(d.n===2&&!d.o){o.push({es:POMOC.es,pl:POMOC.pl,f:()=>{d.o=1;zapisz();mow('rosa',...POMOC.juz)}})}
    if(co&&!d.p.includes('ropa'))o.push({es:'¿De quién es esta ropa?',pl:'Czyje to ubranie?',f:()=>{d.p.push('ropa');zapisz();mow('rosa',...co.czyje)}});
    else for(const q of PYTANIA_C)if(!d.p.includes(q.id)){o.push({es:q.es,pl:q.pl,f:()=>{d.p.push(q.id);zapisz();mow('rosa',...q.odp)}});break}return o}
  function oferty(daje,patrzy,of){if(!G||hypot(ja.x-c0.x,ja.z-c0.z)>5)return;
    if(czeka()&&!naw&&siedzi()){const p=okoIgly(),a=patrzy(p.x,p.y,p.z,2.3,.30,[.10,.08,.08]);patrzy.p=[p.x,p.y+.10,p.z];daje(a*1.4+.05*(a>0),()=>of('la aguja','igła','Enhebra la aguja',nawlecz))}
    if(!siedzi()&&!sam){const p=V(X0,.18,.26).applyMatrix4(STOL),a=patrzy(p.x,p.y,p.z,2.3,.30,[.16,.10,.16]);patrzy.p=[p.x,p.y+.14,p.z];daje(a,()=>of('el pedal','pedał','Pisa el pedal',()=>{zrob('costura',{p:1});poznaj('el pedal','pedał',null,true)}))}}
  function tykNaw(dt){if(!naw)return;naw.t+=dt;if(!siedzi()||hypot(ja.x-c0.x,ja.z-c0.z)>2.6){naw=null;nic[2].visible=false;return}
    if(!naw.ok&&naw.t>2.3){naw.ok=1;DZ.tyk?.(1);const d=D();d.n=2;zapisz();placi()}if(naw.t>3.0){naw=null;nic[2].visible=false}}
  /* łapy gracza: prawa niesie koniec nitki do ucha igły, lewa podtrzymuje */
  function dlonie(){if(!naw||naw.t>2.9)return null;const t=naw.t,k=gl(.15,1.25,t)-gl(2.45,2.9,t),dr=.004*sin(t*7)*(t>1.2&&t<2.2?1:0),A=V(-.12,YB+.10,ZM+.14).applyMatrix4(STOL),B=V(XI+mix(.13,.022,k),YB+mix(.15,.032,k)+dr,ZM+mix(.19,.030,k)).applyMatrix4(STOL);return[A,B]}

  /* ---------- gospodarz ---------- */
  const St=()=>{const s=S();if(!s.cost||typeof s.cost!=='object')s.cost={p:0,dz:s.dz,kto:[]};if(s.cost.dz!==s.dz){s.cost.dz=s.dz;s.cost.kto=[];s.cost.wh=0}return s.cost};
  function regula(kto,d){const s=St();if(d?.p){s.p=(s.p||0)+1;return true}if(d?.m){if(s.kto.includes(kto)){return}s.kto.push(kto);handel().zKasy('rosa',1);powiedz(kto,{cost:1});return true}}
  function wiesc(){cisza=9;P.monety+=1;zapisz();DZ.moneta();mow('rosa',...POMOC.dzieki)}

  /* ---------- właściciel niesie paczkę do domu ---------- */
  function niesie(dt){const e=charla.odbior();if(e&&S().h>=e.h1-.01&&S().h<e.h1+.05&&e.trwa&&!nos)nos={id:e.kto,n:nrZ(S().dz-1),t:0};if(!nos)return;nos.t+=dt;const q=npc[nos.id],o=zlozona[nos.n]??=(()=>{const g=grupa(()=>zlozone(nos.n));scena.add(g);return g})();
    if(!q||q.jest===false||nos.t>75||q.iz||q.siad||q.zaj&&nos.t>4||nos.t>8&&hypot(q.x-(W.DRZWI[nos.id]?.x??0),q.z-(W.DRZWI[nos.id]?.z??0))<2){o.visible=false;nos=null;return}
    const h=q.s,Cz=q.b.chw,w=min(1,nos.t*3);/* na zgiętej łapie, przy boku; każda figura ma łapy innej długości, więc miejsce bierze się z niej */const d=q.b.dlon(2,-1.02,_b);d.z*=.94;d.x*=.98;Cz[1].p.copy(d);Cz[1].w=max(Cz[1].w,w);q.b.m.updateMatrixWorld();o.position.copy(q.b.m.localToWorld(_a.set(d.x*(nos.id==='maria'?1.02:.90),d.y+(nos.id==='maria'?.098:.048),d.z-(nos.id==='maria'?.01:.045))));o.rotation.set(0,q.k+PI/2,0);o.visible=true}

  return{Z,regula,wiesc,test:{nos:(id,n)=>{for(const o of Object.values(zlozona))o.visible=false;nos={id,n,t:1}}},opcje,oferty,dlonie,wisi,/* pomagamy jej przy igle: nie zaczyna wtedy innej sprawy */zajeta:()=>czeka()||!!naw||cisza>0,host(){const s=St(),e=charla.odbior(),h=S().h,z=R()?.zaj,i=Z2.indexOf(z);if(i>=0&&!s.wh&&R().zajS>.6&&!(R().przerwa>0)){s.wh=h;rozglos()}if(s.wh&&s.w!==s.dz&&h>s.wh+ILE_WIESZA){s.w=s.dz;rozglos()}if(s.od!==s.dz&&e?.trwa&&S().h>=e.h0+.03){s.od=s.dz;rozglos()}},
    /* czy już pora wstać od stołu i siąść do maszyny */
    pora:h=>!mokro()&&(praca(h)||doPowieszenia(h)),
    plan(id,K){if(id!=='rosa')return null;if(K.proba?K.h>=WIESZA[0]&&K.h<WIESZA[0]+ILE_WIESZA:doPowieszenia(K.h)){const i=((K.dz%2)+2)%2,m=MIEJSCE['percha'+i];return{...m,pilne:1,dokl:1,zaj:Z2[i]}}if(!praca(K.h)||ja.law&&hypot(ja.law.x-MIEJSCE.costura.x,ja.law.z-MIEJSCE.costura.z)<.3)return null;const m=MIEJSCE.costura;return{x:m.x,z:m.z,k:m.k,y:siedziY(),pilne:1,dokl:1,zaj:Z}},
    tyk(dt,t){if(!sukno||!G.slowa)buduj();cisza=max(0,cisza-dt);const dist=hypot(ja.x-c0.x,ja.z-c0.z),h=S().h;G.visible=dist<75&&!ja.jask;G.dach.visible=dist<220&&!ja.jask;tykNaw(dt);niesie(dt);
      for(const [n,g] of rzeczy.entries()){const i=wisi(0)===n?0:wisi(1)===n?1:-1;g.visible=i>=0&&dist<60&&!ja.jask;if(g.visible)wraca(g,i,t)}
      const sp=S().cost?.p||0;if(byloP===undefined)byloP=sp;if(sp!==byloP){byloP=sp;sam=3.4}if(sam)sam=max(0,sam-dt);
      if(!G.visible)return;near=dist<16;const pr=szyje()&&!(R().przerwa>0)&&!czeka()&&!naw;
      /* czas pracy: rozpędza, szyje, hamuje, przekłada materiał */
      if(pr){const f0=f;f+=dt;u=kl(u+dt*predkosc(f)/9.75,0,1);if(f>11.3)u=1;if(f>=T){f=0;u=0;szewNr=(szewNr+1)%4}brudne=true;if(f0<11.9&&f>=11.9)slych('szelest',.05,{v:1.1,dl:.6});if(f0<11.4&&f>=11.4||f0<14.3&&f>=14.3)slych('noz',.05,{v:1.7})}
      const cel=pr?predkosc(f):sam>.6?.8:0;vel+=(cel-vel)*(1-Math.exp(-dt*(cel>vel?4:3)));if(vel<.004&&!cel)vel=0;if(vel>0){const p0=phi;phi+=vel*2*PI*1.18*dt;
        /* stuk igły i cichy pomruk pedału */const k=x=>floor(x*2.7/(2*PI));if(k(phi)!==k(p0)&&dist<13)slych('zapadka',.045+.02*vel,{v:1.5+.12*Math.random(),dl:.045,nr:0});if(floor(phi/(2*PI))!==floor(p0/(2*PI)))slych('stuk',.035,{v:.62})}
      if(!near&&!vel)return;naped();nogi(R());sukno.visible=sciegi.visible=h>=PRACA_ROSY[0][0]&&!powiesila()&&!S().cost?.wh;if(sukno.visible&&(brudne||kolS!==nrZ(S().dz))){uloz();brudne=false}
      const m=min(26,handel().ma('rosa'));if(monety.count!==m){monety.count=m;monety.visible=m>0}
      if(naw&&!naw.ok){const d=dlonie();nic[2].visible=!!d;if(d)odcinek(nic[2],V(XI+.020,YB+.09,ZM+.052),_a.copy(d[1]).applyMatrix4(STOP).add(_b.set(-.018,.004,-.012)))}else nic[2].visible=false},
    stan:()=>({f,u,szewNr,vel,phi,wisi:[wisi(0),wisi(1)],sam,naw,nos,c0:c0.toArray(),miejsce:MIEJSCE.costura,cost:S().cost,d:P.cosD})}}
const siedziY=()=>YS;
