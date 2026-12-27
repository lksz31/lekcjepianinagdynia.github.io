/* Dźwig, który na linie wozi platformę z desek między krawędzią urwiska a plażą, i ławka nad portem (pieszo schodzi się uliczką: cuesta.js). Gdzie jest platforma, mówi gospodarz gry (S.winda: 1 – na górze, 0 – na dole), a kto pcha
   kołowrót, jest w S.kor; ruch liczy każdy u siebie. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {KAT,DZW,KOLOWROT,zUV,SKARPA} from './klif.js';
import {lina} from './most.js';
import {MIEJSCE} from './obejscia.js';
const {THREE,V,kl,mix,rng,w,macierz,daj,grupa,klocek,walec,decha,scena,cele,przeszkody}=X,{sin,cos,PI,abs,min,max}=Math;
const GO=1.5,UK=macierz(63,0,-34,-KAT);
/* w układzie urwiska: x = u, z = −v */
export const p3=(u,y,v)=>V(u,y,-v).applyMatrix4(UK);
const sciana=(u1,v1,u2,v2,yy,yr)=>{const a=p3(u1,0,v1),b=p3(u2,0,v2);W.sciany.push({x1:a.x,z1:a.z,x2:b.x,z2:b.z,r:.1,yy,yr})};
const podl=(u,y,v,a,b,nx=0)=>{const o=W.podloga(u,y,-v,a,b);if(nx)o.nx=nx;return o};
/* miejsce, w którym ktoś pracuje, w układzie, który akurat jest ustawiony */
const tutaj=(n,x,z,k)=>{const e=X.tu(),p=V(x,0,z).applyMatrix4(e),q=V(x+sin(k),0,z+cos(k)).applyMatrix4(e);MIEJSCE[n]={x:p.x,z:p.z,k:Math.atan2(q.x-p.x,q.z-p.z),y:0};X.WYDEPTANE.push([p.x,p.z,1.9])};
/* ławka na górze uliczki: gdzie się siada, w którą stronę patrzy i gdzie się staje, wstając */
export const LAWKA={x:63.4,y:0,z:-27.2,k:2.86,wyj:null};
/* deski i bale: spłowiałe, każdy kawałek trochę inny */
const SPLOW=[[.82,.80,.76],[.70,.68,.66],[.92,.86,.76],[.76,.70,.62]],deska=(r,j=.78)=>new THREE.Color(...SPLOW[r()*4|0]).multiplyScalar(j+r()*.4);
/* okrągły bal między dwoma punktami (układ urwiska), cieńszy ku końcowi */
function bal(r,a,b,g,kol,mt='drewno',n=8){const A=V(a[0],a[1],-a[2]),B=V(b[0],b[1],-b[2]),d=B.clone().sub(A),l=d.length();if(l<.05)return;const G=new THREE.CylinderGeometry(g*(.82+r()*.08),g,l,n,1);G.rotateY(r()*6);G.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));A.add(B).multiplyScalar(.5);daj(mt,G,A.x,A.y,A.z,0,0,0,kol||deska(r,.62))}
/* połówka bala wzdłuż osi x, płaskim do góry (gora=1) albo do dołu; ma też płaską stronę, więc nie widać przez nią na wylot */
function polbal(r,g,l,x,y,z,gora,kol,ry=0){const a=new THREE.CylinderGeometry(g,g,l,14,1,false,PI/2,PI);a.rotateX(-PI/2);a.rotateY(PI/2);const b=new THREE.PlaneGeometry(l,2*g);b.rotateX(-PI/2);for(const q of [a,b]){if(!gora)q.rotateX(PI);daj('drewno',q,x,y,z,ry,0,0,kol)}}
/* lina owinięta kilka razy wokół węzła: tak trzymają się bale */
const wiaz=(u,y,v,g)=>{for(let i=0;i<3;i++)daj('lina',new THREE.TorusGeometry(g+.012,.014,5,12).rotateX(PI/2),u,y-.03+i*.03,-v,0,(i-1)*.12,.08*(i-1),0xb99a68)};
/* ---------- ławka z połówki bala na końcu uliczki: stąd widać cały port ---------- */
function lawka(r){const {x,z,k}=LAWKA,y=LAWKA.y=X.H(x,z);w(macierz(x,y,z,k),()=>{polbal(r,.21,1.9,0,.47,0,1,deska(r,.8));for(const q of [-.62,.62])bal(r,[q,-.15,0],[q,.34,0],.13,null,'kora',10);
    const p=V(0,.4,0).applyMatrix4(X.tu());cele.push({es:'el banco',pl:'ławka',p,r:.7,q:p.clone(),dal:16});for(const q of [-.55,0,.55]){const s=V(q,0,0).applyMatrix4(X.tu());przeszkody.push({x:s.x,z:s.z,r:.27})}
    const v=V(0,6,60).applyMatrix4(X.tu());cele.push({es:'el puerto',pl:'port',p:V(71,X.MORZE+1.5,-66),r:3.5,q:V(71,X.MORZE+3,-66),dal:70})});LAWKA.wyj=V(x+sin(k)*.8,y,z+cos(k)*.8)}
/* ---------- dźwig ---------- */
/* Kozły stoją szeroko, a między nimi nic nie ma: środkiem wjeżdża się na platformę wozem i tą samą drogą zjeżdża.
   Lina biegnie z haka górą po wysięgniku, skręca w bok i nawija się na wysoki bęben kołowrotu. Kołowrót obraca się tylko wtedy,
   gdy ktoś chodzi dookoła i pcha drążek. Osiem obrotów to cała droga między plażą a krawędzią. */
export const winda={p:1,v:0,e:0,y:GO,gr:null};let kab=null,kolo=null,linaG=null,linaB=null,przec=null,linaP=null,zapadka=null,zwoje=[];
export const DZWIG_U=DZW.u;
const {u:DU,v:DV,a:DA,b:DB,dol:DD}=DZW,{u:KU,v:KV,dl:KL}=KOLOWROT,SZCZ=GO+4.35,OBR=.24,PN=2.0,V1=5.3,V2=7.8,VS=7.15,VB=6.2,DROGA=GO-DD,OBROT=KOLOWROT.ob*2*PI,RB=DROGA/OBROT,YB=GO+2.42,SKOK=.068,HAK=2.86;
const KO=p3(KU,0,KV);
export const OS={x:KO.x,z:KO.z,y:0,r:KOLOWROT.r};
/* kąt pierwszego drążka: zależy tylko od położenia platformy, więc wszyscy widzą kołowrót w tym samym miejscu */
export const katKolowrotu=(p=winda.p)=>.6+p*OBROT;
/* lico skały: gęstsza siatka niż teren, z półkami i załomami, dookoła całego cypla; w szybie dźwigu ścięte równo, żeby platforma miała miejsce.
   zwraca, jak daleko od krawędzi wystaje skała na danej wysokości (t: 0 – stopa, 1 – góra) */
const wystaje=([u,,,,s],y,t)=>{const f=(a,b)=>X.fbm(a/40+5,b/40+9,12,4,63)-.5,g=1-X.gl(.8,.92,t),st=((y*.45)%1+1)%1,o=.35*g+f(s*2.2,y*1.6)*2.3*(.25+.75*g)+(.42*X.gl(.2,.9,st)-.1)*g+(1-t)*1.1,m=.55+f(s*3.1+40,y*2.3)*.4+max(0,abs(u-DU)-2.3)*1.2,d=max(0,1-abs(o-m)/.6);return max(-.3,min(o,m)-d*d*.15)};
function skala(){const L=SKARPA,n=L.length-1,m=X.dotyk?34:54,TR=.92,p=[],k=[],uv=[],ix=[],w=(q,a)=>W.ziemia(...zUV(q[0]+q[2]*a,q[1]+q[3]*a));
  // górna krawędź: równa z łąką, lekko wykruszona, bez zębów
  let G=L.map(q=>min(1.47,max(w(q,-3.3),w(q,-4.2),w(q,-5))+.05));for(let e=0;e<5;e++)G=G.map((a,i)=>(G[max(0,i-1)]+2*a+G[min(n,i+1)])/4);G=G.map((a,i)=>a-.10-X.gl(.42,.7,X.fbm(L[i][4]/40,.3,14,3,71))*.34);
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const q=L[i],t=j/m,rim=max(0,(t-TR)/(1-TR)),g=G[i],y0=mix(-25.2,g,min(1,t/TR)),o=rim?mix(wystaje(q,g,TR),-4.1,rim):wystaje(q,y0,t),y=rim?mix(g,max(w(q,-4.1)-.10,min(g,1.3)-.4),rim)+sin(rim*PI)*.10:y0,c=p3(q[0]+q[2]*o,y,q[1]+q[3]*o);p.push(c.x,c.y,c.z);k.push(1.02,.98,.92);uv.push(c.x*.22,c.z*.22);if(i<n&&j<m){const a=j*(n+1)+i;ix.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(k,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  // trójkąty mają patrzeć w powietrze, niezależnie od kierunku krawędzi
  g.setIndex(ix);g.computeVertexNormals();{const N=g.attributes.normal,i=((m>>1)*(n+1)+(n>>1)),q=L[n>>1],a=p3(q[0],0,q[1]),b=p3(q[0]+q[2],0,q[1]+q[3]);if(N.getX(i)*(b.x-a.x)+N.getZ(i)*(b.z-a.z)<0){for(let e=0;e<ix.length;e+=3)[ix[e+1],ix[e+2]]=[ix[e+2],ix[e+1]];g.setIndex(ix);g.computeVertexNormals()}}
  const q=new THREE.Mesh(g,X.mat.teren);q.castShadow=q.receiveShadow=true;scena.add(q);
  // u stóp skały nie da się w nią wejść
  let a=null;for(let i=0;i<=n;i+=2){const e=L[i],h=W.ziemia(...zUV(e[0]+e[2]*1.6,e[1]+e[3]*1.6));let o=0;for(const d of [0,.5,1.1,1.6])o=max(o,wystaje(e,h+d,(h+d+25.2)/26.6*TR));const c=[e[0]+e[2]*o,e[1]+e[3]*o,h];if(a&&h<-3&&a[2]<-3)sciana(a[0],a[1],c[0],c[1],(h+a[2])/2,3.2);a=c}return q}
const jednostka=(g,M)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(g,g,1,7).translate(0,.5,0),M);m.castShadow=true;scena.add(m);return m},_n=V(0,1,0),_a=V();
const rozepnij=(m,a,b)=>{m.position.copy(a);_a.copy(b).sub(a);const l=_a.length();m.scale.set(1,l,1);m.quaternion.setFromUnitVectors(_n,_a.multiplyScalar(1/l))};
function dzwig(r){skala();
  const D=(l,b,s)=>decha(l,b,s),SZ_=[[.82,.80,.76],[.70,.68,.66],[.92,.86,.76],[.76,.70,.62]],kol=()=>new THREE.Color(...SZ_[r()*4|0]).multiplyScalar(.78+r()*.4),belka=(a,b,g,k=0xd2c6b2)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),l=d.length(),q=new THREE.Quaternion().setFromUnitVectors(V(1,0,0),d.normalize()),G=klocek(l,g,g);G.applyQuaternion(q);const m=A.add(B).multiplyScalar(.5);daj('drewno',G,m.x,m.y,m.z,0,0,0,new THREE.Color(k).multiplyScalar(.85+r()*.3))};
  /* bel: [u, wysokość nad krawędzią, v] → koniec */
  const bel=(a,b,g,k)=>belka([a[0],GO+a[1],-a[2]],[b[0],GO+b[1],-b[2]],g,k),sruba=(u,y,v,os='x')=>daj('zelazo',os==='x'?walec(.035,.035,.34,7).rotateZ(PI/2):walec(.035,.035,.34,7).rotateX(PI/2),u,GO+y,-v);
  const v1=4.6,v2=DV-DB-.07,szP=2.15;
  w(UK,()=>{
    // pomost nad krawędzią: podłużne belki wpuszczone w skałę, na nich deski
    for(let v=v1+.1,i=0;v<v2-.04;v+=.2,i++)daj('drewno',D(2*szP+(r()-.5)*.14,.06,.186),DU+(r()-.5)*.05,GO-.03+(r()-.5)*.012,-v,(r()-.5)*.015,0,0,kol());
    for(const q of [-1.9,-.65,.65,1.9]){belka([DU+q,GO-.16,-v1],[DU+q,GO-.16,-v2+.02],.2,0xa8987f);belka([DU+q,GO-.24,-v2+.2],[DU+q,GO-2.3,-v2+1.75],.15,0xa8987f)}bel([DU-2.05,-.32,v2-.3],[DU+2.05,-.32,v2-.3],.14,0xa8987f);
    podl(DU,GO,(v1+v2+.1)/2,2*szP,v2-v1+.1);podl(DU,1.45,5.7,8.2,3.0);
    // dwa kozły i wysięgnik; kozły są szerokie u dołu, żeby między nimi zmieścił się wóz
    for(const q of [-1,1]){const n=(h,g=DU+q*PN)=>g+(DU+q*.42-g)*h/(SZCZ-GO-.1);bel([DU+q*PN,-.2,V1],[DU+q*.42,SZCZ-GO-.3,VS],.2);bel([DU+q*PN,-.2,V2],[DU+q*.42,SZCZ-GO-.3,VS],.2);bel([DU+q*.42,SZCZ-GO-.2,V1-1],[DU+q*.42,SZCZ-GO+.05,DV+.55],.22);bel([n(1.35),1.35,V1+.35],[n(1.35),1.35,V2-.05],.12);bel([DU+q*.42,2.75,VS+.28],[DU+q*.42,SZCZ-GO-.12,DV-.95],.14);sruba(DU+q*.42,SZCZ-GO-.28,VS)}
    for(const [v,y] of [[V1-.85,SZCZ-.2],[VS,SZCZ-.1],[DV+.42,SZCZ+.05]])belka([DU-.62,y+.17,-v],[DU+.62,y+.17,-v],.13);
    // odciągi z tyłu: lina od końca wysięgnika do kołków wbitych po bokach, z dala od przejazdu
    for(const q of [-1,1]){const u=DU+q*2.45;lina([V(DU+q*.42,SZCZ-.08,-(V1-.95)),V(DU+q*1.45,GO+2.1,-3.2),V(u,1.60,-2.05)],.022,0xb99a68,6,.14);bal(r,[u-q*.1,.7,2.25],[u+q*.05,1.84,1.98],.07);for(let i=0;i<3;i++)daj('lina',new THREE.TorusGeometry(.085,.017,5,12).rotateX(PI/2),u,1.58+i*.035,-2.05,0,.1,0,0xb99a68)}
    // skrzynki, które zawsze ktoś zostawi: stoją z boku, nie na platformie
    for(const [u,v,k,s,y] of [[DU+2.9,5.35,.2,1,1.45],[DU+2.86,5.30,.32,.92,1.76],[DU+3.6,5.6,-.25,.86,1.45]])w(macierz(u,y,-v,k),()=>{for(const q of [-1,1]){daj('drewno',klocek(.62*s,.30,.025),0,.16,q*.21,0,0,0,0xc9a878);daj('drewno',klocek(.025,.30,.42),q*.30*s,.16,0,0,0,0,0xbd9a68)}daj('drewno',klocek(.6*s,.03,.4),0,.03,0,0,0,0,0xa88a5e);for(let i=0;i<9;i++)daj('gladki',new THREE.SphereGeometry(.062,9,7),(-.19+(i%3)*.19)*s,.25+(r()-.5)*.03,-.12+(i/3|0)*.12,0,0,0,s<.9?0xe8d24a:0xee7a10)});
    // krążek poziomy: tu lina skręca w stronę kołowrotu
    daj('drewno',walec(.23,.23,.07,20),DU-.22,SZCZ+.26,-VB,0,0,0,0x8a6c4c);for(const q of [-.03,.03])daj('zelazo',new THREE.TorusGeometry(.23,.02,6,24).rotateX(PI/2),DU-.22,SZCZ+.26+q,-VB);daj('zelazo',walec(.03,.03,.44,8),DU-.22,SZCZ+.14,-VB);
    /* kołowrót: dwa słupy z belką u góry, w której obraca się wał */
    for(const q of [-1,1]){const v=KV+q*2.45;bel([KU,-.6,v],[KU,3.62,v],.2);for(const e of [-1,1])bel([KU+e*1.05,-.15,v+q*.10],[KU+e*.02,2.3,v],.11);bel([KU,2.95,v-q*.02],[KU,3.6,v-q*.62],.10);sruba(KU,3.62,v);daj('skala',new THREE.IcosahedronGeometry(.22,1).scale(1.2,.6,1),KU+.16,GO-.05,-(v+.1),r()*6,0,0,0xcfc6b2)}
    bel([KU,3.70,KV-2.75],[KU,3.70,KV+2.75],.2);daj('zelazo',klocek(.30,.05,.34),KU,GO+3.58,-KV);
    // kamień z żelaznym gniazdem, zębata obręcz i ubita ścieżka dookoła
    daj('skala',walec(.44,.52,.16,14),KU,GO-.03,-KV,.4,0,0,0xcfc6b2);daj('zelazo',walec(.37,.37,.05,24),KU,GO+.07,-KV);for(let i=0;i<24;i++){const a=i/24*2*PI;daj('zelazo',klocek(.05,.05,.075),KU+sin(a)*.385,GO+.07,-KV+cos(a)*.385,a+.5)}
    // odbojnice i deski na plaży, po których zjeżdża wóz
    for(const q of [-1,1])for(const e of [-1,1])daj('kora',walec(.10,.13,1.5,8),DU+q*(DA+.30),DD+.45,-(DV+e*(DB-.1)),r()*3,(r()-.5)*.05,0,0xa8937a);
    for(let i=0;i<9;i++)daj('drewno',D(2.5,.06,.19),DU+(r()-.5)*.06,DD-.06-i*.012,-(DV+DB+.17+i*.215),(r()-.5)*.03,.055,0,kol());
    // słupy z dzwonkami: jeden na krawędzi, drugi na plaży
    bal(r,[DU+2.75,.8,3.75],[DU+2.7,GO+1.75,3.7],.08);bal(r,[DU+2.7,GO+1.62,3.7],[DU+2.3,GO+1.72,3.66],.035);bal(r,[DU+2.35,DD-.7,DV+DB+.95],[DU+2.3,DD+1.72,DV+DB+.9],.08);bal(r,[DU+2.3,DD+1.60,DV+DB+.9],[DU+1.88,DD+1.70,DV+DB+.86],.035);
  });
  w(UK,()=>{podl(DU,DD-.03,DV+DB+1.05,2.5,2.0);/* kłoda, o którą opierają się nogi albo koła, zanim zjedzie się za platformę */bal(r,[DU-1.25,DD-.02,DV-DB-.24],[DU+1.25,DD+.02,DV-DB-.20],.15,0x9a8670);for(const q of [-1,1])bal(r,[DU+q*1.0,DD-.3,DV-DB-.42],[DU+q*.98,DD+.24,DV-DB-.40],.05)});sciana(DU-1.25,DV-DB-.22,DU+1.25,DV-DB-.22,DD,1.1);
  const przy=(u,v,r,y)=>{const p=p3(u,0,v);przeszkody.push({x:p.x,z:p.z,r,...(y===undefined?{}:{y})})};
  for(const q of [-1,1]){for(const v of [V1,V2])przy(DU+q*PN,v,.13,GO);przy(DU+q*2.45,2.05,.12,GO);przy(KU,KV+q*2.45,.15,GO);for(const e of [-1,1])przy(DU+q*(DA+.30),DV+e*(DB-.1),.12,DD);sciana(DU+q*1.72,V1+.2,DU+q*1.72,V2-.2,GO,1.6)}
  przy(KU,KV,.34,GO);przy(DU+2.75,3.75,.06,GO);przy(DU+2.35,DV+DB+.95,.06,DD);przy(DU+2.9,5.35,.36,GO);przy(DU+3.6,5.6,.32,GO);X.WYDEPTANE.push([KO.x,KO.z,2.6]);{const p=p3(DU,0,2.4);X.WYDEPTANE.push([p.x,p.z,2.6])}
  const ruch=(f,u,y,v)=>{const g=grupa(f);g.position.copy(p3(u,y,v));g.rotation.y=-KAT;scena.add(g);return g};
  // wał z bębnem wysoko nad głowami i czterema drążkami na wysokości piersi
  kab=ruch(()=>{daj('drewno',walec(.135,.15,3.5,12),0,1.83,0,0,0,0,0x9a7f5e);daj('zelazo',walec(.165,.165,.05,14),0,.28,0);daj('zelazo',walec(.165,.165,.05,14),0,1.35,0);
    daj('drewno',walec(RB-.03,RB-.03,.72,22),0,YB-GO+.30,0,0,0,0,0x94785a);for(const h of [-.08,.68])daj('drewno',walec(RB+.13,RB+.13,.055,24),0,YB-GO+h,0,0,0,0,0x84694c);for(let i=0;i<14;i++){const a=i/14*2*PI;daj('drewno',klocek(.07,.70,.03),sin(a)*(RB-.02),YB-GO+.30,cos(a)*(RB-.02),a,0,0,i%2?0xa58a66:0x8f7452)}
    for(let i=0;i<4;i++){const a=i*PI/2,s=sin(a),c=cos(a);w(macierz(0,0,0,a),()=>{daj('drewno',new THREE.CylinderGeometry(.038,.062,KL-.1,9).rotateX(PI/2),0,.92,.1+(KL-.1)/2,0,0,0,0xb59a74);daj('gladki',new THREE.CylinderGeometry(.043,.046,.62,9).rotateX(PI/2),0,.92,KOLOWROT.r,0,0,0,0xcbb48e);daj('drewno',klocek(.13,.16,.24),0,.92,.2,0,0,0,0x84694c);const l=new THREE.CylinderGeometry(.016,.016,1.28,5),q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),V(0,-.62,1.12).normalize());l.applyQuaternion(q);daj('zelazo',l,0,1.25,.70)})}},KU,GO,KV);
  // zwoje liny na bębnie: tyle, ile lina się już nawinęła
  const mL=new THREE.MeshStandardMaterial({color:0xc2a472,roughness:.9}),gZ=new THREE.TorusGeometry(RB+.02,.027,6,30).rotateX(PI/2);for(let i=0;i<=KOLOWROT.ob;i++){const m=new THREE.Mesh(gZ,mL);m.position.y=YB-GO+i*SKOK;m.castShadow=true;kab.add(m);zwoje.push(m)}
  zapadka=ruch(()=>{daj('zelazo',klocek(.045,.05,.42),0,0,-.2);daj('zelazo',walec(.03,.03,.16,8),0,.02,0)},KU+.62,GO+.10,KV+.55);
  const krazek=()=>{daj('drewno',walec(OBR,OBR,.07,20).rotateZ(PI/2),0,0,0,0,0,0,0x8a6c4c);daj('zelazo',new THREE.TorusGeometry(OBR,.022,6,24).rotateY(PI/2),-.03,0,0);daj('zelazo',new THREE.TorusGeometry(OBR,.022,6,24).rotateY(PI/2),.03,0,0);for(let i=0;i<3;i++)daj('zelazo',klocek(.078,OBR*1.8,.035),0,0,0,0,i*PI/3);daj('zelazo',walec(.025,.025,.74,7).rotateZ(PI/2),0,0,0)};
  kolo=ruch(krazek,DU,SZCZ,DV-OBR);
  /* platforma: deski na legarach, listwy na brzegach i cztery liny zebrane w pierścieniu; oba końce są wolne */
  const ra=DA-.12,rb=DB-.14;
  winda.gr=ruch(()=>{for(let i=0;i<17;i++)daj('drewno',D(2*DA,.055,.196),(r()-.5)*.03,-.03+(r()-.5)*.008,-DB+.11+i*.2055,(r()-.5)*.012,0,0,kol());for(const q of [-1.05,0,1.05])daj('drewno',klocek(.14,.15,2*DB),q,-.13,0,0,0,0,0x7a6450);
    for(const q of [-1,1]){daj('drewno',klocek(.09,.11,2*DB),q*(DA-.045),.05,0,0,0,0,0x8f7452);for(const e of [-1,1]){daj('zelazo',new THREE.TorusGeometry(.055,.013,6,14),q*ra,.10,e*rb);lina([V(q*ra,.13,e*rb),V(q*.72,1.45,e*.84),V(0,2.62,0)],.020,0xc9ab78,6,.13)}}
    daj('zelazo',new THREE.TorusGeometry(.10,.024,7,18),0,2.68,0);daj('zelazo',new THREE.TorusGeometry(.055,.018,6,14,4.4),0,2.83,0,PI/2);lina([V(1.0,.80,-.52),V(1.02,.78,0),V(1.0,.80,.52)],.016,0xc9ab78,5,.10)},DU,GO,DV);
  const pr=p3(DU,0,DV);winda.podl={x:pr.x,z:pr.z,a:DA,b:DB,c:cos(-KAT),s:sin(-KAT),get y(){return winda.y},winda:1};W.podlogi.push(winda.podl);
  const zywa=(u1,z1,u2,z2,yy,yr)=>{const a=p3(u1,0,z1),b=p3(u2,0,z2);W.sciany.push({x1:a.x,z1:a.z,x2:b.x,z2:b.z,r:.05,get yy(){return yy()},get yr(){return yr()}})};
  for(const q of [-1,1])zywa(DU+q*ra,DV-rb,DU+q*ra,DV+rb,()=>winda.y,()=>.9);
  // przeciwwaga: skrzynia kamieni po drugiej stronie, na osobnej linie
  const PU=DU+DA+.80,PV=DV-1.1;przec=ruch(()=>{for(const q of [-1,1]){daj('drewno',klocek(.72,.7,.05),0,0,q*.25,0,0,0,0x8a6c4c);daj('drewno',klocek(.05,.7,.5),q*.34,0,0,0,0,0,0x84694c)}daj('drewno',klocek(.7,.05,.5),0,-.33,0,0,0,0,0x7a6045);for(let i=0;i<9;i++)daj('skala',new THREE.IcosahedronGeometry(.13+r()*.05,1).scale(1.1,.8,1),(-.2+(i%3)*.2),.30+r()*.1,-.14+(i/3|0)*.14,r()*6,0,0,0xcfc6b2);for(const q of [-1,1])lina([V(q*.32,.34,0),V(0,.95,0)],.018,0xc9ab78,5,.12)},PU,GO,PV);
  linaG=jednostka(.028,mL);linaP=jednostka(.024,mL);linaB=jednostka(.028,mL);const sta=(a,b,g=.028)=>rozepnij(jednostka(g,mL),a,b);
  // lina po belce: od krążka nad platformą do krążka poziomego
  sta(p3(DU,SZCZ+OBR,DV-OBR),p3(DU,SZCZ+OBR+.02,VB));sta(p3(DU,SZCZ+.24,PV),p3(PU,SZCZ+.10,PV),.024);
  {const g=grupa(()=>daj('drewno',klocek(DA+1.2,.12,.12),0,0,0,0,0,0,0x94785a));g.position.copy(p3(DU+.92,SZCZ+.12,PV));g.rotation.y=-KAT;scena.add(g)}
  // krowie dzwonki na sznurkach: kto chce jechać, dzwoni po Fermína
  const dzw=()=>{daj('zelazo',new THREE.CylinderGeometry(.045,.082,.15,10,1,true).scale(1,1,.78),0,-.11,0);daj('zelazo',new THREE.SphereGeometry(.045,10,6,0,6.3,0,1.6).scale(1,.6,.78),0,-.035,0);daj('zelazo',new THREE.SphereGeometry(.022,7,6),0,-.19,0);daj('lina',new THREE.CylinderGeometry(.007,.007,.42,5),0,-.40,0,0,0,0,0xe0c89a);daj('lina',new THREE.SphereGeometry(.028,8,6),0,-.62,0,0,0,0,0xb99a68);daj('lina',new THREE.CylinderGeometry(.008,.008,.08,5),0,.03,0,0,0,0,0xb99a68)};
  winda.dzwonki=[['gora',DU+2.32,GO+1.66,3.66],['dol',DU+1.92,DD+1.64,DV+DB+.86],['plat',DU,GO,DV]].map(([co,u,y,v])=>{const g=ruch(dzw,u,y,v),d={co,g,k:0,p:V()};if(co==='plat'){scena.remove(g);winda.gr.add(g);g.position.set(.80,1.27,-.76);g.rotation.y=0}else d.p.copy(p3(u,y-.35,v));return d});
  // skrzynia, na której siedzi Marina, kiedy czeka na dzwonek, i zwój liny obok
  w(UK,()=>w(macierz(KU-.3,1.42,.55,PI),()=>{for(const q of [-1,1]){daj('drewno',klocek(.70,.38,.03),0,.20,q*.23,0,0,0,0xb99a6c);daj('drewno',klocek(.03,.38,.46),q*.34,.20,0,0,0,0,0xa98a5e)}for(let i=0;i<4;i++)daj('drewno',D(.72,.028,.118),0,.402,-.18+i*.12,(r()-.5)*.02,0,0,kol());
    for(let i=0;i<5;i++)daj('lina',new THREE.TorusGeometry(.20-i*.006,.026,6,22).rotateX(PI/2),.74,.03+i*.045,.06,0,0,0,0xb99a68);tutaj('mar3',0,.02,0)}));przy(KU-.3,-.55,.32,GO);
  const c=(es,pl,u,y,v,R,dal=40)=>cele.push({es,pl,p:p3(u,y,v),r:R,q:p3(u,y,v),dal});
  c('la grúa','dźwig, żuraw',DU,SZCZ-.6,7.6,1.3,110);c('la polea','krążek, blok do liny',DU,SZCZ,DV-OBR,.28,24);c('el cabrestante','kołowrót',KU,YB+.3,KV,.6,40);c('el gancho','hak',DU,GO+2.8,DV,.14,10);cele.at(-1).p=winda.hak=V();cele.at(-1).q=winda.hak;
  c('el trinquete','zapadka (nie pozwala, żeby kołowrót się cofnął)',KU+.5,GO+.12,KV+.45,.22,7);c('el eje','oś, wał',KU,GO+1.7,KV,.18,12);
  winda.ce=V();winda.pw=V();winda.dr=V();cele.push({es:'el montacargas',pl:'winda towarowa',p:winda.ce,r:1.4,q:winda.ce,dal:60},{es:'el contrapeso',pl:'przeciwwaga',p:winda.pw,r:.45,q:winda.pw,dal:30},{es:'la barra',pl:'drążek',p:winda.dr,r:.3,q:winda.dr,dal:12});
  for(const d of winda.dzwonki)cele.push({es:'el cencerro',pl:'dzwonek pasterski (jak u krów)',p:d.co==='plat'?(d.p):d.p.clone().add(V(0,.25,0)),r:.11,q:d.p,dal:9});
  ustaw();
}
const _p=V(),_r=V();
function ustaw(){const y=winda.y=mix(DD,GO,winda.p),z=mix(GO-1.1,DD+.5,winda.p),d=GO-y,PU=DU+DA+.80,PV=DV-1.1;winda.gr.position.y=y;przec.position.y=z;
  rozepnij(linaG,_p.copy(p3(DU,y+HAK-.02,DV)),_r.copy(p3(DU,SZCZ,DV)));rozepnij(linaP,_p.copy(p3(PU,z+.93,PV)),_r.copy(p3(PU,SZCZ+.08,PV)));
  // lina z bębna schodzi stycznie, a im więcej zwojów, tym wyżej
  const n=winda.p*KOLOWROT.ob;rozepnij(linaB,_p.copy(p3(KU+.05,YB+n*SKOK,KV+RB+.02)),_r.copy(p3(DU-.24,SZCZ+.26,VB-.23)));for(let i=0;i<zwoje.length;i++)zwoje[i].visible=i<=n+.02;
  kab.rotation.y=katKolowrotu();kolo.rotation.set(-d/OBR,-KAT,0,'YXZ');zapadka.rotation.set(.10*abs(sin(katKolowrotu()*12)),-KAT+2.5,0,'YXZ');
  winda.ce.copy(p3(DU,y+.2,DV));winda.pw.copy(p3(PU,z,PV));winda.hak.copy(p3(DU,y+HAK,DV));const f=katKolowrotu();winda.dr.set(OS.x+sin(f)*1.4,GO+.92,OS.z+cos(f)*1.4);for(const q of winda.dzwonki)if(q.co==='plat')q.p.copy(p3(DU+.80,y+.95,DV+.76))}
/* ile radianów na sekundę robi kołowrót, gdy pcha go jedna, dwie albo więcej osób */
const TEMPO=[0,1.2,2.0,2.5,2.9];
/* sila: suma pchających (dodatnia – w górę); od: położenie z zapisu przy wejściu do gry. Zwraca prędkość od 0 do 1, żeby gra mogła skrzypieć */
export function tykWindy(dt,sila,od){
  if(!winda.gr)return 0;if(od!==undefined){winda.p=kl(od);winda.v=winda.e=0;ustaw();return 0}
  for(const q of winda.dzwonki)if(q.k>.003){q.k*=Math.exp(-dt*2.2);q.f+=dt*11;q.g.rotation.z=sin(q.f)*q.k}
  const cel=Math.sign(sila)*TEMPO[min(4,abs(sila))]/OBROT;winda.v+=(cel-winda.v)*(1-Math.exp(-dt*(cel?4:9)));if(!cel&&abs(winda.v)<1e-5)winda.v=0;
  let d=winda.v*dt;if(winda.e){const e=winda.e*(1-Math.exp(-dt*3));winda.e-=e;d+=e;if(abs(winda.e)<1e-5)winda.e=0}if(!d)return 0;
  winda.p=kl(winda.p+d);if(winda.p<=0&&winda.v<0||winda.p>=1&&winda.v>0)winda.v=0;ustaw();return abs(winda.v)*OBROT/TEMPO[1]}
/* gospodarz podaje, gdzie naprawdę jest platforma; małe różnice wyrównują się niezauważalnie */
export function poprawWinde(p){const d=p-winda.p;if(abs(d)>.12)tykWindy(0,0,p);else winda.e=d}
export const zadzwon=q=>{q.k=.55;q.f=0};
export const naPlatformie=(x,z,zap=0)=>{const p=winda.podl;if(!p)return false;const a=x-p.x,b=z-p.z;return abs(a*p.c-b*p.s)<DA+zap&&abs(a*p.s+b*p.c)<DB+zap};
/* droga pieszych ze wsi na plażę: środkiem biegów i spoczników */
export function port(){const r=rng(3107);lawka(r);dzwig(r)}
