/* Drobne stworzenia. W pamięci jest po jednym wzorze każdego gatunku, a rysowane są tylko te, które są parę kroków od gracza:
   jedne mieszkają na stałe w swoich miejscach (LISTA), inne wychodzą z trawy, błota i spod drzew tam, gdzie akurat się idzie.
   Kto gdzie żyje i o jakiej porze wychodzi, mówi siedliska.js: wynika to z miejsca, dnia, godziny i pogody, więc dwie osoby obok siebie widzą to samo. */
import {THREE,V,scena,grupa,tu,macierz,kl,mix,gl,dotyk,srodekRzeki,lustroRzeki,MORZE,WYDEPTANE} from './silnik.js';
import {ziemia,grunt} from './swiat.js';
import {zawczasu} from './zawczasu.js';import {stworzCienie,slad} from './cienie-owadow.js';
import {jezD,bagD} from './kras.js';import {h3,zegary,ZEGARY,siedlisko,lokator,maPore,naMurze,mysz} from './siedliska.js';import {MURY,MYSZY} from './siedliska-dane.js';
const {sin,cos,PI,hypot,min,max,abs,atan2,floor}=Math;
let WZORY=null,klatka=1;const LISTA=[],PULA={},OSOBY=new Map();
/* po jednym gatunku na krok: pierwszy żuk na ścieżce nie może zatrzymać gry */
export const wzory=o=>{WZORY=o;zawczasu('robaczki',()=>Object.keys(RUCH).filter(n=>WZORY[n]?.[3]).map(n=>()=>pula(n)))};
/* kto jak się rusza: v – tempo (m/s), r – jak daleko odchodzi, s – sposób, plochy – ucieka, gdy ktoś się nachyli */
const RUCH={escarabajo:{v:.050,r:.42,s:'idzie',plochy:1},mariquita:{v:.022,r:.20,s:'idzie'},lombriz:{v:.006,r:.05,s:'pelza'},gusano:{v:.005,r:.04,s:'pelza'},oruga:{v:.012,r:.18,s:'pelza'},caracol:{v:.004,r:.10,s:'sunie'},babosa:{v:.004,r:.10,s:'sunie'},
  arana:{v:.09,r:.28,s:'idzie',plochy:1},ciempies:{v:.09,r:.42,s:'idzie',plochy:1},saltamontes:{v:0,r:0,s:'skacze'},grillo:{v:0,r:0,s:'skacze'},mosca:{v:.06,r:.09,s:'idzie'},avispa:{v:.03,r:.08,s:'idzie'},mariposa:{v:0,r:0,s:'macha'},libelula:{v:0,r:0,s:'wisi'},rana:{v:0,r:0,s:'oddycha'},lagartija:{v:0,r:0,s:'oddycha'},raton:{v:0,r:0,s:'oddycha'},
  grilloCueva:{v:0,r:0,s:'oddycha'},escarabajoCiego:{v:.02,r:.20,s:'idzie'},opilion:{v:.02,r:.14,s:'idzie'},pseudoescorpion:{v:.008,r:.06,s:'idzie'},ciempiesBlanco:{v:.03,r:.16,s:'idzie'},cangrejo:{v:.12,r:.40,s:'bokiem',plochy:1}};
export const rusza=n=>n in RUCH,wzor=n=>WZORY[n][3];
/* nogi: [gdzie wychodzą z tułowia, długość, odstęp]. Wymach zależy od przebytej drogi: stopa na ziemi stoi w miejscu, a gdy owad przystanie, nogi też stoją.
   Sąsiednie nogi i obie strony idą na przemian, jak u prawdziwych owadów. */
const NOGI={escarabajo:[.026,.050,.028],mariquita:[.016,.022,.013],oruga:[.010,.018,.036],arana:[.012,.062,.022],mosca:[.006,.018,.007],avispa:[.007,.026,.008],ciempies:[.018,.022,.050],escarabajoCiego:[.016,.062,.018],opilion:[.020,.150,.060],pseudoescorpion:[.012,.040,.012],ciempiesBlanco:[.020,.036,.050],cangrejo:[.056,.055,.020]};
export function ozywNogi(m,n,N=NOGI[n]){if(!N)return m;const k=m.clone(),byl=m.onBeforeCompile,[x,l,o]=N.map(q=>+q),A=l*.24,f=q=>q.toFixed(5),bok=n==='cangrejo';
  k.onBeforeCompile=(s,r)=>{s.vertexShader='attribute float aDr;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    {float b=smoothstep(${f(x)},${f(x+l*.55)},abs(position.x)),f=aDr/${f(A)}+position.z*${f(PI/o)}+step(0.,position.x)*3.14159;
     ${bok?`transformed.x+=sin(f)*${f(A)}*b*step(position.y,.045);`:`transformed.z+=sin(f)*${f(A)}*b;`}transformed.y+=max(0.,cos(f))*${f(A*.55)}*b;
     ${n==='oruga'?'transformed.y+=.012*max(0.,sin((position.z-aDr*2.)*52.))-.004;':''}}`);byl?.call(k,s,r)};
  k.customProgramCacheKey=()=>'nogi-'+n+(byl||'');return k}
/* zapisuje stworzenie w bieżącym układzie; c – jego wpis ze słowem (kropka idzie razem z nim) */
export function mieszka(n,m,c,lezy){const M=tu().clone().multiply(m),p=new THREE.Vector3().setFromMatrixPosition(M);const q={n,M,x:p.x,y:p.y,z:p.z,c,lezy,f:abs(p.x*7.3+p.z*3.1)%6.283,widac:0,nr:'s'+LISTA.length};c.p=c.p.clone();c.gdy=()=>q.widac===klatka;LISTA.push(q)}
const ILE=dotyk?18:32,NAGAT=dotyk?5:7,ZASIEG=dotyk?10:15;
function pula(n){if(PULA[n])return PULA[n];const g=grupa(WZORY[n][3]),l=[];const aD=new THREE.InstancedBufferAttribute(new Float32Array(NAGAT),1);aD.setUsage(THREE.DynamicDrawUsage);for(const m of g.children){m.geometry.setAttribute('aDr',aD);const i=new THREE.InstancedMesh(m.geometry,ozywNogi(m.material,n),NAGAT);i.frustumCulled=false;i.castShadow=false;i.receiveShadow=true;i.count=0;i.visible=false;scena.add(i);l.push(i)}return PULA[n]={l,ile:0,aD,sl:slad(l)}}
let BL=[];
export const blotka=l=>{BL=l};
/* mury i myszy ze stałych miejsc (siedliska-dane.js): na jednym murze w słońcu siedzi jaszczurka, a po deszczu sunie ślimak */
for(const [x,z] of MYSZY)WYDEPTANE.push([x,z,.5]);
function zasiedl(){const wpis=(n,M,nr,jest,lezy)=>{const p=V().setFromMatrixPosition(M);LISTA.push({n,M,x:p.x,y:p.y,z:p.z,c:{p:p.clone(),r:WZORY[n][2]},wl:1,lezy,f:abs(p.x*7.3+p.z*3.1)%6.283,widac:0,nr,jest})},Y=V(),t=V(),X=V();
  MURY.forEach(([x,y,z,a,b,c],i)=>{for(const n of ['lagartija','caracol']){Y.set(a,b,c).normalize();/* głowa w górę, w bok albo w dół muru */const k=(h3(i,n.length,2)-.5)*(n==='lagartija'?5.2:2.6);t.set(0,1,0).addScaledVector(Y,-Y.y);if(t.lengthSq()<.05)t.set(1,0,0).addScaledVector(Y,-Y.x);t.normalize();X.crossVectors(Y,t);t.multiplyScalar(cos(k)).addScaledVector(X,sin(k));X.crossVectors(Y,t);const e=(n==='caracol'?.42:0);
    wpis(n,new THREE.Matrix4().makeBasis(X,Y,t).scale(V(1,1,1).multiplyScalar(.85+.25*h3(i,5,n.length))).setPosition(x+a*.004+X.x*e,y+b*.004+X.y*e*.1,z+c*.004+X.z*e),'m'+n[0]+i,(g,h)=>naMurze(n,i,g,h))}});
  MYSZY.forEach(([x,z,k],i)=>wpis('raton',macierz(x,ziemia(x,z)+.004,z,k),'y'+i,g=>mysz(i,g),1))}
const KR=1.15;
const mokra=(x,z)=>woda(x,z,ziemia(x,z)),woda=(x,z,y)=>y<MORZE+.1||z>-66&&abs(x-srodekRzeki(z))<10&&y<lustroRzeki(z)+.1||x>10&&x<92&&z>45&&z<92&&(jezD(x,z)<.2||bagD(x,z)<.1);
export function stworzRobaczki({ja,wewn=()=>null,zlapany=()=>false}){
  /* stały mieszkaniec, którego pora minęła, chowa się powoli i wraca, gdy znów jest jego czas */const obecny=(q,Z,h)=>{q.zg??=floor(q.f*7)%ZEGARY;q.kl??=q.lezy||q.y-ziemia(q.x,q.z)<.2?siedlisko(q.x,q.z,ziemia(q.x,q.z),BL,mokra)?.kl||'woda':'mur';return q.jest?q.jest(Z[q.zg],h):q.y<ziemia(q.x,q.z)-1.5||RUCH[q.n].jaskinia||!(q.n==='grillo'&&q.kl==='bruk')&&maPore(q.n,q.kl,Z[q.zg].st)};
  /* wzięte w łapę znikają ze swojego miejsca, a odłożone zostają tam, gdzie je położono, do końca dnia (bichos.js) */const wziete=new Set(),luzem=[];let nrL=0;
  let nast=0,bliskie=[],bylo='';const cienie=stworzCienie(ILE);const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=V(1,1,1),_p=V(),_l=new THREE.Matrix4();
  /* goście z trawy: komórki siatki wokół gracza; ta sama komórka tego samego dnia ma tego samego lokatora */
  function zaludnij(Z){const R=dotyk?3.6:5.2,ci=floor(ja.x/KR),cj=floor(ja.z/KR),n=Math.ceil(R/KR),zos=new Set();if(!wewn()&&!ja.jask&&ja.y>ziemia(ja.x,ja.z)-1.6)for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const a=ci+i,b=cj+j,k=a+','+b;const x=(a+.15+.7*h3(a,b,1))*KR,z=(b+.15+.7*h3(a,b,2))*KR;if(hypot(x-ja.x,z-ja.z)>R)continue;zos.add(k);let c=OSOBY.get(k);
      if(c===undefined){const y=ziemia(x,z),s=abs(grunt(x,z,y+.2)-y)>.10||woda(x,z,y)||abs(ziemia(x+.3,z)-ziemia(x-.3,z))>.42||abs(ziemia(x,z+.3)-ziemia(x,z-.3))>.42?null:siedlisko(x,z,y,BL,mokra);OSOBY.set(k,c=s?{a,b,x,z,y,kl:s.kl,na:s.na,zg:floor(h3(a,b,8)*ZEGARY),q:null}:null)}
      if(!c)continue;const n=lokator(c.kl,a,b,Z[c.zg]),q=c.q;if(q&&q.n===n){q.odch=0;continue}/* pora się zmieniła: poprzedni najpierw chowa się w trawie */if(q&&q.nowy>0&&q.widac>klatka-40&&!wziete.has(q.nr)){q.odch=1;continue}
      if(!n){c.q=null;continue}const [es,pl,r]=WZORY[n];c.q={n,nr:n==='cangrejo'?k:k+n,x,z,y:(c.na?c.na(x,z):y0(c))+.004+(n==='libelula'?.42+.3*h3(a,b,11):0),k0:h3(a,b,4)*6.283,s:.85+h3(a,b,6)*.35,f:h3(a,b,7)*6.283,es,pl,r,nowy:0,M:null,widac:0}}
    for(const [k] of OSOBY)if(!zos.has(k))OSOBY.delete(k)}
  const y0=c=>c.y,goscie=()=>{const l=[];for(const c of OSOBY.values())if(c?.q)l.push(c.q);return l};
  function wybierz(Z,h){const l=[];for(const q of LISTA){const a=q.x-ja.x,b=q.z-ja.z;if(abs(a)>ZASIEG||abs(b)>ZASIEG||abs(q.y-ja.y)>7)continue;q.d=hypot(a,b);if(q.d>=ZASIEG)continue;const t=obecny(q,Z,h);if(q.widac<klatka-40)q.nowy=t?1:0;q.odch=t?0:1;if(t||q.nowy>0)l.push(q)}for(const q of [...goscie(),...luzem]){q.d=hypot(q.x+(q.hx||0)-ja.x,q.z+(q.hz||0)-ja.z);l.push(q)}l.sort((a,b)=>a.d-b.d);const il={};bliskie=[];for(const q of l){if(bliskie.length>=ILE)break;if((il[q.n]=(il[q.n]||0)+1)>NAGAT)continue;if(!wziete.has(q.nr))bliskie.push(q)}}
  /* marsz: wybiera kierunek, idzie, przystaje, skręca łukiem i wraca, gdy oddali się od swojego miejsca. Kto mieszka na pniu, murze albo meblu, chodzi tylko tam i z powrotem po wąskim pasku */
  const zawin=a=>atan2(sin(a),cos(a));
  function marsz(q,R,t,dt){const waski=q.c&&!q.lezy,zas=waski?min(R.r,.06):R.r;if(q.kr===undefined){q.wx=q.wz=0;q.kr=q.c?0:q.k0;q.nk=q.kr;q.v=0;q.dr=q.f*.1;q.st=0;q.idz=1}
    const strach=R.plochy&&!q.c&&q.d<.75&&!q.boi;if(strach){q.boi=2.2;q.idz=1;q.st=1.4;q.nk=atan2(q.x+q.wx-ja.x,q.z+q.wz-ja.z)+(Math.random()-.5)*1.2}q.boi=max(0,(q.boi||0)-dt);
    if((q.st-=dt)<=0){q.idz=q.idz&&Math.random()<.55?0:1;q.st=q.idz?1.2+Math.random()*4:.5+Math.random()*2.6;if(q.idz)q.nk=waski?(q.wz>0?PI:0):q.kr+(Math.random()-.5)*2.4}
    const od=hypot(q.wx,q.wz);if(waski?abs(q.wz)>zas:od>zas&&!q.boi){q.nk=waski?(q.wz>0?PI:0):atan2(-q.wx,-q.wz)}
    const cel=q.idz?R.v*(q.boi?2.4:1):0,sk=zawin(q.nk-q.kr),ob=R.v>.03?4:1.6;q.v+=(cel-q.v)*min(1,dt*6);if(q.idz)q.kr+=max(-ob*dt,min(ob*dt,sk));
    const d=q.v*dt*(abs(sk)>1.4?.35:1);q.wx+=sin(q.kr)*d*(waski?.0:1);q.wz+=cos(q.kr)*d;q.dr+=d;return[q.wx,q.wz,q.kr+(R.s==='bokiem'?PI/2:0),0,1,0]}
  /* położenie w tej chwili: [bok, przód, obrót, w górę, rozciągnięcie, rozchylenie] */
  function krok(q,t,dt){const R=RUCH[q.n];if(!R)return null;const f=q.f;switch(R.s){
    case'idzie':case'bokiem':return marsz(q,R,t,dt);
    case'pelza':case'sunie':{const r=marsz(q,R,t,dt);r[4]=1+(R.s==='pelza'?.13:.05)*sin(q.dr*(R.s==='pelza'?170:220)+t*.6);return r}
    case'skacze':{q.hx??=0;q.hz??=0;q.hk??=q.k0??0;if(!q.sk&&q.d<.95&&!q.c&&t>(q.odp||0)){const k=atan2(q.x+q.hx-ja.x,q.z+q.hz-ja.z)+sin(f*9+t)*.7;q.sk={t0:t,x:q.hx,z:q.hz,k,d:.7+.5*abs(sin(t*3+f))};q.hk=k}if(q.sk){const u=(t-q.sk.t0)/.42;if(u>=1){q.hx=q.sk.x+sin(q.sk.k)*q.sk.d;q.hz=q.sk.z+cos(q.sk.k)*q.sk.d;q.sk=null;q.odp=t+.8}else return[q.sk.x+sin(q.sk.k)*q.sk.d*u,q.sk.z+cos(q.sk.k)*q.sk.d*u,q.hk,.34*4*u*(1-u),1,0]}return[q.hx,q.hz,q.hk,0,1+.02*sin(t*5+f),0]}
    /* motyl co jakiś czas podrywa się, robi pętlę i siada w tym samym miejscu */
    case'macha':{q.lo??=t+2+f;const u=(t-q.lo)/5;if(u>1)q.lo=t+7+Math.random()*12;if(u>0&&u<1){const w=sin(PI*u),a=u*2*PI;return[sin(a)*.42*w,(1-cos(a))*.30*w,(q.k0??0)+a,.34*w+sin(t*9)*.03*w,1,abs(sin(t*17))*.85]}return[0,0,q.k0??0,0,1,abs(sin(t*1.3+f))*.55]}
    case'wisi':return[sin(t*1.7+f)*.05,cos(t*1.1+f)*.05,(q.k0??0)+sin(t*.4+f)*.8,sin(t*2.3+f)*.03,1,0];
    default:return[0,0,q.k0??0,0,1+.03*sin(t*2.1+f),0]}}
  return{
    tyk(dt,t,dz,noc,h=noc?23:12){nast-=dt;if(nast<=0){nast=.3;if(!LISTA.wl){LISTA.wl=1;zasiedl()}const Z=zegary(dz,h),k=Z[2].d+Z[2].st;if(k!==bylo){bylo=k;wziete.clear();for(let i=luzem.length-1;i>=0;i--)if(hypot(luzem[i].x-ja.x,luzem[i].z-ja.z)>7)luzem.splice(i,1)}zaludnij(Z);wybierz(Z,h)}klatka++;cienie.od();for(const n in PULA)PULA[n].ile=0;
      for(const q of bliskie){if(q.n==='cangrejo'&&zlapany(q.nr)||wziete.has(q.nr))continue;q.nowy=min(1,max(0,q.nowy+(q.odch?-dt*1.1:dt*2.5)));if(q.nowy<=0)continue;const u=pula(q.n),r=krok(q,t,dt);if(u.ile>=NAGAT)continue;q.widac=klatka;q.gora=r?r[3]:0;u.aD.setX(u.ile,q.dr||0);
        if(q.c){if(r){_l.makeRotationFromEuler(_e.set(r[5]*0,r[2]-(q.k0??0),0,'YXZ')).setPosition(r[0],r[3],r[1]);_l.scale(_s.set(1-r[5]*.75,1,r[4]));_m.multiplyMatrices(q.M,_l);if(q.lezy&&(r[0]||r[1])){const x=_m.elements[12],z=_m.elements[14];_m.elements[13]=q.y+(ziemia(x,z)-ziemia(q.x,q.z))}q.c.p.set(_m.elements[12],_m.elements[13]+q.c.r*.4,_m.elements[14])}else _m.copy(q.M);if(q.nowy<1)_m.scale(_s.setScalar(q.nowy))}
        else{const x=q.x+r[0],z=q.z+r[1],y=q.y+ziemia(x,z)-ziemia(q.x,q.z)+r[3],e=.16,nx=(ziemia(x+e,z)-ziemia(x-e,z))/(2*e),nz=(ziemia(x,z+e)-ziemia(x,z-e))/(2*e),c=cos(r[2]),s=sin(r[2]);_q.setFromEuler(_e.set(-(nz*c+nx*s),r[2],nx*c-nz*s,'YXZ'));q.px=x;q.py=y;q.pz=z;_m.compose(_p.set(x,y,z),_q,_s.set(q.s*q.nowy*(1-r[5]*.75),q.s*q.nowy,q.s*q.nowy*r[4]))}
        if(q.n==='cangrejo'){const e=_m.elements;q.kX=e[12];q.kY=e[13];q.kZ=e[14];q.kK=atan2(e[8],e[10])}for(const m of u.l)m.setMatrixAt(u.ile,_m);u.ile++;/* kto siedzi na kwiatku, ścianie albo wisi w powietrzu, nie ma plamki pod sobą */if((!q.c||q.lezy)&&q.n!=='libelula')cienie.pod(_m,u.sl,r?.[3])}cienie.do();
      for(const n in PULA){const u=PULA[n];for(const m of u.l){m.count=u.ile;m.visible=u.ile>0;if(u.ile)m.instanceMatrix.needsUpdate=true}if(u.ile)u.aD.needsUpdate=true}},
    /* co można teraz wziąć w łapę: widać to, jest blisko i akurat nie skacze ani nie fruwa */
    lapalne:Z=>bliskie.filter(q=>Z[q.n]&&q.widac===klatka&&!wziete.has(q.nr)&&!q.odch&&q.d<4&&(q.gora||0)<.06),
    gdzie(q){if(wziete.has(q.nr)||q.widac<klatka-2)return null;return q.c?q.c.p:q.px===undefined?null:{x:q.px,y:q.py,z:q.pz}},
    imie:n=>WZORY[n].slice(0,2),
    wez(q){if(wziete.has(q.nr))return false;wziete.add(q.nr);const i=luzem.indexOf(q);if(i>=0)luzem.splice(i,1);return true},
    pusc(q,x,y,z,k){const [es,pl,r]=WZORY[q.n];luzem.push({n:q.n,nr:'l'+(++nrL),x,z,y,k0:k,s:1,f:q.f||0,es,pl,r,nowy:1,M:null});if(luzem.length>14)luzem.shift()},
    /* do zdjęć: goście z trawy (stali mieszkańcy mają własne kropki) */
    /* kraby, które widać: łapie się je w conchas.js */
    kraby:()=>bliskie.filter(q=>q.n==='cangrejo'&&q.widac===klatka).map(q=>({id:q.nr,x:q.kX,y:q.kY,z:q.kZ,k:q.kK,uciekaj(){q.boi=2.6;q.idz=1;q.st=1.8;q.nk=atan2(q.kX-ja.x,q.kZ-ja.z)}})),
    kadr(PK){return bliskie.filter(q=>q.wl&&!wziete.has(q.nr)&&q.widac===klatka).map(q=>PK(...WZORY[q.n].slice(0,2),q.c.p.x,q.c.p.y,q.c.p.z,q.c.r,{drobne:1,dal:9})).concat(bliskie.filter(q=>!q.c&&!q.odch&&!wziete.has(q.nr)&&q.px!==undefined&&!(q.n==='cangrejo'&&zlapany(q.nr))).map(q=>PK(q.es,q.pl,q.px,q.py+q.r*.4,q.pz,q.r,{drobne:1,dal:9})))},
    stan:()=>({stali:LISTA.length,goscie:goscie().map(q=>q.n),bliskie:bliskie.map(q=>({n:q.n,nr:q.nr,x:q.px??q.x,y:q.py??q.y,z:q.pz??q.z,wl:q.wl,c:!!q.c,w:q.widac===klatka})),kl:[...OSOBY.values()].map(c=>c?.kl),widac:bliskie.length,wzorow:Object.keys(PULA).length})}}
