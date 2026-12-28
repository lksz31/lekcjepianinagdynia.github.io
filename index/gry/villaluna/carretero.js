/* Własny wóz od Pedra. Zamawia się go u niego i wybiera kolor, a drewno i żelazo zostawia pod boczną ścianą warsztatu.
   Kiedy wszystko już jest, Pedro robi wóz naprawdę, część po części: rozstawia kozły, bierze deski ze stosu, kładzie je i przybija,
   składa koła z obręczy, maluje burty i odstawia kozły pod ścianę. Trwa to kilka godzin gry, tylko w dzień i tylko wtedy, gdy nikt go nie zagaduje.
   S.tal = {k: dla kogo, c: kolor, m: {madera, hierro} – ile już przyniesiono, n: który krok (brak – jeszcze zbieramy)}.
   Krok liczy gospodarz, a ruch w jego trakcie każde urządzenie samo. Gotowy wóz trafia do S.wozy (woz.js).
   Miejsce: przy warsztacie Pedra, od strony pola (MJ); kozły stoją tam zawsze, oparte przy ścianie. */
import {zawczasu} from './zawczasu.js';
import {graj} from './nagrania.js';
import * as X from './silnik.js';
import * as W from './swiat.js';
import {KOLO,OSI,KOLORY,DESKI,kolo,vara,osG,poprz,deskaG,bokG,przodG,tylG} from './woz.js';
import {CZESCI,ZDANIA} from './carretero-dane.js';
const {THREE,V,w,macierz,daj,grupa,klocek,walec,decha,scena,przeszkody,rng,mix,kl}=X,{sin,cos,atan2,hypot,abs,max,min,PI,floor,round}=Math;
export const MJ={x:35.57,z:20.2,k:.79},POTRZEBA={madera:10,hierro:3};
const SC=-2.18/* gdzie kończy się ściana warsztatu, w układzie wozu */,TYL=-1.95/* stos desek */,OBOK=1.02;
const gl=t=>{t=kl(t);return t*t*(3-2*t)};
const kat=(a,b)=>atan2(sin(a-b),cos(a-b)),godz=h=>h>=9.1&&h<13.4||h>=16.1&&h<19.3;
/* punkt z układu wozu na mapie */
const pt=(a,b)=>[MJ.x+a*cos(MJ.k)+b*sin(MJ.k),MJ.z-a*sin(MJ.k)+b*cos(MJ.k)];
/* ---------- kroki ---------- */
/* n – co to za część · c – środek części, za który się ją trzyma · o – wzdłuż czego jest długa · z – skąd ją bierze [x,y,z,obrót,przechył] · na – dokąd trafia
   sk, st – gdzie staje, żeby ją wziąć i położyć [x,z] i dokąd patrzy ('s' do ściany, 'p' od ściany, 't' do tyłu, 'd' do przodu) */
const KIER={s:-PI/2,p:PI/2,t:PI,d:0},ST=[0,.10,TYL,PI/2,0],ZS=[0,-1.30,'t'],P_=(z=0)=>[OBOK,z,'s'],L_=(z=0)=>[-OBOK,z,'p'];
const kozioly=[[SC+.20,0,-1.30,PI/2,0],[SC+.20,0,-.10,PI/2,0]],naW=[[0,0,-.36,0,0],[0,0,.98,0,0]],kolaS=[[SC+.10,KOLO-.01,.72,0,.16],[SC+.10,KOLO-.01,1.56,0,.16]];
const KROKI=[
  ...[0,1].map(i=>({n:'koz'+i,c:[0,.48,0],o:'x',z:kozioly[i],na:naW[i],sk:[SC+.72,kozioly[i][2],'s'],st:[-OBOK,naW[i][2],'p']})),
  {n:'vara1',c:[.39,.57,1.0],o:'z',z:ST,na:0,sk:ZS,st:P_(.75),b:1},{n:'vara-1',c:[-.39,.57,1.0],o:'z',z:ST,na:0,sk:ZS,st:L_(.75),b:1},{n:'os',c:[0,.50,0],o:'x',z:ST,na:0,sk:ZS,st:P_(),b:1},
  ...[3,4,5,6,2,1,0].map(i=>({n:'d'+i,c:[-.435+i*.145,.63,0],o:'z',z:ST,na:0,sk:ZS,st:i>2?P_(.02):L_(.02),b:1})),
  {n:'bok1',c:[.51,.80,0],o:'z',z:ST,na:0,sk:ZS,st:P_(),b:1},{n:'bok-1',c:[-.51,.80,0],o:'z',z:ST,na:0,sk:ZS,st:L_(),b:1},{n:'przod',c:[0,.80,.59],o:'x',z:ST,na:0,sk:ZS,st:P_(.62),b:1},{n:'tyl',c:[0,.72,-.59],o:'x',z:ST,na:0,sk:ZS,st:[0,-1.16,'d'],b:1},
  ...[0,1].flatMap(i=>[{robi:i,sk:[SC+.72,kolaS[i][2],'s']},{n:'kolo'+i,c:[0,0,0],o:'z',z:kolaS[i],na:[i?OSI:-OSI,KOLO,0,i?0:PI,0],sk:[SC+.72,kolaS[i][2],'s'],st:i?[OBOK+.12,0,'s']:[-OBOK-.12,0,'p'],b:1,nisko:1}]),
  ...['bok1','bok-1','tyl','przod'].map(m=>({mal:m,sk:m==='bok1'?P_():m==='bok-1'?L_():m==='tyl'?[0,-1.16,'d']:[.80,.98,'s']})),
  ...[1,0].map(i=>({n:'koz'+i,c:[0,.48,0],o:'x',z:naW[i],na:kozioly[i],sk:[-OBOK,naW[i][2],'p'],st:[SC+.72,kozioly[i][2],'s']}))];
const IL=KROKI.length,PIERWSZE=KROKI.findIndex(k=>k.mal);
/* ---------- rzeczy ---------- */
const kij=(a,b,g,k)=>{const d=b.clone().sub(a),l=walec(g*.94,g,d.length(),8);l.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));const m=a.clone().add(b).multiplyScalar(.5);daj('drewno',l,m.x,m.y,m.z,0,0,0,k)};
function koziolek(){daj('drewno',klocek(1.06,.075,.095,.9),0,.4925,0,0,0,0,0xb08a5c);for(const q of [-1,1]){for(const p of [-1,1])kij(V(q*.40,.47,p*.02),V(q*.47,.0,p*.17),.021,p>0?0xa07a50:0x94704a);daj('drewno',klocek(.035,.045,.23),q*.435,.23,0,0,0,0,0x8a6640)}daj('drewno',klocek(.88,.040,.03),0,.235,0,0,0,0,0x94704a)}
const kosc=r=>new THREE.Color(1,.90,.74).multiplyScalar(.80+r()*.30);
const obrecz=()=>daj('zelazo',new THREE.TorusGeometry(KOLO-.012,.017,6,36).rotateY(PI/2),0,0,0);
/* koło w trakcie składania: piasta, a potem po jednej szprysze i kawałku dzwona */
const kawalki=r=>[()=>daj('drewno',walec(.062,.062,.17,14).rotateZ(PI/2),0,0,0,0,0,0,0x7d5c3a),...Array.from({length:10},(_,i)=>()=>{const a=i/10*2*PI;daj('drewno',new THREE.CylinderGeometry(.014,.019,KOLO-.10,6).translate(0,(KOLO-.10)/2+.04,0).rotateX(a),0,0,0,0,0,0,kosc(r));daj('drewno',new THREE.TorusGeometry(KOLO-.045,.034,7,5,2*PI/10+.01).rotateY(PI/2),0,0,0,0,-a+PI/2,0,0x9a7650)})];
/* młotek i pędzel: praca przy wozie; u i dłonie jak w zajecia.js */
const raz=(t,o)=>{const f=t/o%1;return f<.62?Math.pow(f/.62,.7):f<.72?1-(f-.62)/.1:0};
const mlotek=()=>{daj('drewno',walec(.013,.015,.30,9).rotateX(PI/2),0,0,.10,0,0,0,0xc9a26a);daj('metal',klocek(.036,.10,.036,.9),0,-.005,.24,0,0,0,0x5a6066);daj('metal',walec(.022,.022,.03,12),0,-.065,.24)};
let malE=0;/* ile już pomalowane: pędzel idzie razem z farbą */
const Z_BIJE={v:['clavar','wbijać (gwóźdź)'],zd:['Pedro está haciendo un carro.','Pedro robi wóz.'],k:[-.2,.78,.5],rz:{mlotek},r(t,u){const s=raz(t,.92);u.mlotek.position.set(-.14,.69+.20*s,.36-.09*s);u.mlotek.rotation.x=.18-1.2*s;u.chwyt(2,0,0,-.01,u.mlotek);u.chwyt(1,.12,.66,.46);return{l:-1.0,p:-1.1,poch:.16-.05*s}}};
const Z_KOLO={v:['montar','składać, montować'],zd:['Pedro está montando una rueda.','Pedro składa koło.'],k:[-.1,.42,.5],rz:{mlotek},r(t,u){const s=raz(t,.92);u.mlotek.position.set(-.13,.44+.18*s,.30-.08*s);u.mlotek.rotation.x=.30-1.2*s;u.chwyt(2,0,0,-.01,u.mlotek);u.chwyt(1,.17,.46,.44);return{l:-1.0,p:-1.1,poch:.26-.05*s,kuca:.16}}};
const Z_FARBA={v:['pintar','malować'],zd:['Pedro está pintando un carro.','Pedro maluje wóz.'],k:[0,.70,.45],rz:{pedzel(){daj('drewno',walec(.010,.014,.17,9).rotateX(PI/2),0,0,-.02,0,0,0,0xb98a5a);daj('metal',klocek(.050,.024,.035),0,0,.080,0,0,0,0xc8ccd0);daj('kolor',klocek(.052,.022,.055),0,0,.120,0,0,0,0xf0e4cc)}},
  r(t,u){const x=.46-.92*malE,y=.80+.075*sin(t*4.4);u.pedzel.position.set(x*.62-.03,y-.02,.40);u.pedzel.rotation.set(.12+.18*cos(t*4.4),x*.35,0);u.chwyt(2,0,-.005,-.055,u.pedzel);u.chwyt(1,.16,.62,.33);return{l:-1.0,p:-1.2,poch:.13,obr:x*.28}}};

export function stworzCarretero({ja,P,S,nr,osoby,npc,gosc,zrob,rozglos,dar,rozm,cel,mow,rzuca,poznaj,doSiebie,liczba,ile,zapisz,DZ,stop}){
  let G=null,T=0,cz=0,ost=-1;const c={},Z={n:-1,f:'',t:0,droga:null,ma:null,pr:null},_i=new THREE.Matrix4(),_q=V(),_v=V(),_w=V(),tal=()=>S()?.tal,pedro=()=>npc.pedro;
  const suma=t=>t.m.madera>=POTRZEBA.madera&&t.m.hierro>=POTRZEBA.hierro,robota=t=>t&&t.n!==undefined;
  /* ---------- budowa ---------- */
  zawczasu('carretero',()=>{if(!G)zbuduj()});
  function zbuduj(){G=new THREE.Group();G.position.set(MJ.x,W.grunt(MJ.x,MJ.z),MJ.z);G.rotation.y=MJ.k;scena.add(G);const r=rng(912),d=(n,f)=>{const g=c[n]=new THREE.Group();g.rotation.order='YXZ';g.add(grupa(f));G.add(g);g.visible=false};
    d('koz0',koziolek);d('koz1',koziolek);for(const [i,z] of kozioly.entries())ustawR(c['koz'+i],z);
    /* przechylana reszta: to, co już przybite */c.woz=new THREE.Group();G.add(c.woz);
    for(const q of [1,-1])d('vara'+q,()=>vara(q));d('os',()=>{osG();poprz()});for(let i=0;i<DESKI;i++)d('d'+i,()=>deskaG(i,r));for(const q of [1,-1])d('bok'+q,()=>bokG(q,r));d('przod',()=>przodG(r));d('tyl',()=>tylG(r));
    for(const i of [0,1]){const g=c['kolo'+i]=new THREE.Group();g.rotation.order='YXZ';g.add(grupa(obrecz));for(const f of kawalki(r))g.add(grupa(f));const cale=grupa(()=>kolo(r));g.add(cale);G.add(g);g.visible=false;g.userData.cale=cale}
    /* stos: deski jedna na drugiej, sztaba na oś leży obok */c.stos=Array.from({length:POTRZEBA.madera},(_,i)=>{const g=grupa(()=>daj('drewno',decha(1.42-(i*7%3)*.06,.036,.15),0,0,0,0,0,0,kosc(r)));g.position.set((i*5%4-1.5)*.03,.018+.036*(i>>1),TYL-.05+(i%2?.082:-.082));g.rotation.y=((i*37%11)-5)*.006;G.add(g);g.visible=false;return g});
    c.sztaba=grupa(()=>daj('zelazo',walec(.022,.022,1.12,8).rotateZ(PI/2),0,0,0));c.sztaba.position.set(.05,.022,TYL-.34);c.sztaba.rotation.y=.05;G.add(c.sztaba);
    c.farba=new THREE.Group();c.farba.position.set(SC+.24,0,-2.35);G.add(c.farba);
    /* przeszkody: kozły przy ścianie, stos i wóz w robocie */
    const [ax,az]=pt(SC+.20,-1.30),[bx,bz]=pt(SC+.20,-.10),[sx,sz]=pt(0,TYL),[wx,wz]=pt(0,0);przeszkody.push({x:ax,z:az,get r(){return c.koz0.userData.sc?.30:0}},{x:bx,z:bz,get r(){return c.koz1.userData.sc?.30:0}},{x:sx,z:sz,get r(){return tal()?.m.madera?.42:0}},{x:wx,z:wz,get r(){return robota(tal())?.56:0}});
    for(const [es,pl,f,rr] of [['el caballete','kozioł (podpórka stolarska)',()=>c.koz0,.35],['la madera','drewno',()=>c.stos[0],.4],['el aro','obręcz',()=>c.kolo0,.36]]){const p=V(0,-999,0);X.cele.push({es,pl,p,q:p,r:rr,dal:22,zyje:1});(c.cele??=[]).push([p,f])}}
  function ustawR(g,z){g.position.set(z[0],z[1],z[2]);g.rotation.set(0,z[3],z[4])}
  function farba(k){if(c.farba.userData.k===k)return;c.farba.userData.k=k;c.farba.clear();const kol=KOLORY[k];if(kol===null||kol===undefined)return;c.farba.add(grupa(()=>{daj('metal',walec(.085,.075,.16,18),0,.08,0,0,0,0,0x9aa2a8);daj('gladki',walec(.078,.078,.012,18),0,.150,0,0,0,0,kol);daj('gladki',walec(.012,.018,.09,7),.083,.105,.01,0,0,.06,kol)}));
    const r=rng(913);for(const [n,f] of [['bok1',()=>bokG(1,r,kol,.006)],['bok-1',()=>bokG(-1,r,kol,.006)],['przod',()=>przodG(r,kol,.006)],['tyl',()=>tylG(r,kol,.006)]]){c['m_'+n]&&c.woz.remove(c['m_'+n]);const g=c['m_'+n]=new THREE.Group();g.add(grupa(f));c.woz.add(g)}}
  /* ---------- zasady ---------- */
  const moj=k=>(S().wozy||[]).some(q=>q.wl===k);
  function regula(kto,d){const s=S();if(d.co==='pide'){if(s.tal||moj(kto))return false;s.tal={k:kto,c:kl(d.c|0,0,4),m:{madera:0,hierro:0}};return true}
    if(d.co==='da'){const t=s.tal,r=d.r,ma=d.n|0;if(!(r in POTRZEBA)||ma<1)return false;const n=t&&!robota(t)?min(ma,POTRZEBA[r]-t.m[r]):0;if(n<ma)dar(kto,{[r]:ma-n});if(!n)return false;t.m[r]+=n;if(suma(t))t.n=0;return true}return false}
  function dalej(){const s=S(),t=s.tal;t.n++;const kr=KROKI[t.n];if(kr?.mal&&KOLORY[t.c]===null)t.n=PIERWSZE+4;if(t.n>=IL){(s.wozy??=[]).push({x:MJ.x,z:MJ.z,k:MJ.k,kto:null,lad:[],wl:t.k,c:t.c});delete s.tal}rozglos()}
  /* ---------- Pedro ---------- */
  const strona=a=>a>.62?1:a<-.62?-1:0,lok=q=>{const a=q.x-MJ.x,b=q.z-MJ.z;return[a*cos(MJ.k)-b*sin(MJ.k),a*sin(MJ.k)+b*cos(MJ.k)]};
  /* droga dookoła wozu: z boku na bok przechodzi się z tyłu, między stosem a skrzynią */
  function droga(q,cel){const [a,b]=lok(q),s0=strona(a),s1=strona(cel[0]),l=[];if(s0!==s1){if(s0&&b>-1.1)l.push([s0*1.02,-1.24]);if(s1)l.push([s1*1.02,-1.24])}l.push(cel);return l}
  const pora=()=>robota(tal())&&godz(S().h),naMiejscu=q=>{const [a,b]=lok(q);return a>SC+.3&&a<2.4&&b>-2.4&&b<2.6};
  function plan(id,C){if(id!=='pedro'||!robota(tal())||!godz(C.h)||C.proba)return null;const kr=KROKI[tal().n],s=kr?.sk||ZS,[x,z]=pt(s[0],s[1]);return{x,z,k:MJ.k+KIER[s[2]],pilne:1,dokl:1,...(Z.q&&Z.zaj?{zaj:Z.zaj,x:Z.q.x,z:Z.q.z,k:Z.q.k}:{})}}
  const faza=f=>{Z.f=f;Z.t=0;Z.droga=null};
  function idz(q,cel,v,dt){Z.droga??=droga(q,cel);const [a,b]=Z.droga[0],[x,z]=pt(a,b),d=hypot(x-q.x,z-q.z),kon=Z.droga.length===1;if(d<(kon?.03:.16)){if(!kon){Z.droga.shift();return v}const k=MJ.k+KIER[cel[2]];q.k+=kat(k,q.k)*(1-Math.exp(-dt*7));if(abs(kat(k,q.k))<.06){q.k=k;return -1}return 0}
    const u=min(1,v*dt/d),k=atan2(x-q.x,z-q.z);q.k+=kat(d<.30&&kon?MJ.k+KIER[cel[2]]:k,q.k)*(1-Math.exp(-dt*7));const e=kon?min(1,.35+d*1.6):1;q.x+=(x-q.x)*u*e;q.z+=(z-q.z)*u*e;q.y=W.grunt(q.x,q.z);return v*e}
  /* rządzi krokami Pedra, gdy już jest przy wozie; zwraca {v} albo null */
  function tyk(id,q,dt){if(id!=='pedro')return null;Z.q=null;if(!pora()||cel('pedro')||rozm('pedro')||!naMiejscu(q)||q.iz||q.wDomu){if(Z.zaj&&!pora()){Z.zaj=null}return null}
    const t=tal(),kr=KROKI[t.n];if(!kr)return null;if(!Z.wzial){Z.wzial=1;stop(q)}Z.q=q;if(Z.n!==t.n){Z.n=t.n;Z.zaj=null;faza('po')}Z.t+=dt;let v=0;
    if(Z.f==='po'){v=idz(q,kr.sk,1.35,dt);if(v<0){v=0;faza(kr.robi!==undefined?'robi':kr.mal?'maluje':'bierze')}}
    else if(Z.f==='robi'){Z.zaj=Z_KOLO;if(Z.t>12.5)koniec()}else if(Z.f==='maluje'){Z.zaj=Z_FARBA;malE=kl((Z.t-.8)/10);if(Z.t>11.6)koniec()}
    else if(Z.f==='bierze'){if(Z.t>1.15)faza('niesie')}
    else if(Z.f==='niesie'){v=idz(q,kr.st,1.05,dt);if(v<0){v=0;faza('kladzie')}}
    else if(Z.f==='kladzie'){if(Z.t>1.35){blisko(q)&&graj('stuk',.10);if(kr.b)faza('bije');else koniec()}}
    else if(Z.f==='bije'){Z.zaj=kr.nisko?Z_KOLO:Z_BIJE;if(Z.t>5.2)koniec()}
    else if(Z.f==='czeka'){Z.zaj=null}
    q.zaj=Z.zaj;q.mysl=.5;if(Z.zaj&&Z.zaj!==Z_FARBA&&q.jest){const f=(T+q.f)/.92,n=floor(f-.72);if(n!==ost){ost=n;const d=hypot(q.x-ja.x,q.z-ja.z);if(d<22&&q.zajS>.6){const g=.30*(1-d/22)**2;graj('mlotek',g*.8)}}}
    if(v)q.krok+=v*dt*2.1;q.ide=v?min(1,v/1.6):0;return{v:q.ide}}
  const blisko=q=>hypot(q.x-ja.x,q.z-ja.z)<14;
  function koniec(){Z.zaj=null;faza('czeka');if(!gosc())dalej()}
  /* ---------- łapy i rzecz w nich ---------- */
  function chwyc(q,i,k,p,dt){const C=q.b.chw[i-1],b=(q.kcC??={})[i]??={k:null,t:0,f:V(),n:-9};_q.copy(p).applyMatrix4(_i);if(b.k!==k||T-b.n>.25){b.f.copy(C.w>.05&&b.l?b.l:q.b.dlon(i,-.6,V()));b.k=k;b.t=0}b.n=T;b.t+=dt;C.p.copy(b.f).lerp(_q,gl(b.t/.30));(b.l??=V()).copy(C.p);C.w=max(C.w,gl(b.t/.12+.4))}
  function lapy(dt){const q=pedro(),t=tal();if(!q?.b||!q.jest||!G||!robota(t))return;const kr=KROKI[t.n];if(!kr?.n||Z.n!==t.n||!Z.ma)return;const nies=Z.f==='niesie'||Z.f==='bierze'||Z.f==='kladzie';if(!nies)return;const m=q.b.m,u=Z.f==='bierze'?sin(kl(Z.t/1.15)*PI):Z.f==='kladzie'&&(kr.nisko||!kr.b)?sin(kl(Z.t/1.35)*PI)*.6:Z.f==='kladzie'?sin(kl(Z.t/1.35)*PI)*.35:0;
    m.rotation.x+=.30*u;if(Z.f==='bierze')m.scale.y*=1-.16*u;m.updateMatrixWorld();_i.copy(m.matrixWorld).invert();const g=c[kr.n];g.updateWorldMatrix(true,false);const w_=.21,A=[1,-1].map(e=>V(kr.c[0]+(kr.o==='x'?e*w_:0),kr.c[1],kr.c[2]+(kr.o==='z'?e*w_:0)).applyMatrix4(g.matrixWorld)),B=A.map(p=>p.clone().applyMatrix4(_i).x),[l,r]=B[0]>B[1]?A:[A[1],A[0]];
    const d=hypot((l.x+r.x)/2-q.x,(l.z+r.z)/2-q.z);if(d>.80||Z.f==='bierze'&&Z.t<.12||Z.f==='kladzie'&&Z.t>1.2)return;chwyc(q,1,Z.f==='bierze'?'b':'n',l,dt);chwyc(q,2,Z.f==='bierze'?'b':'n',r,dt)}
  /* gdzie jest niesiona część: w układzie wozu [x,y,z,obrót,przechył] */
  function wRekach(kr,q){const [a,b]=lok(q),k=kat(q.k,MJ.k),zK=KIER[(Z.f==='bierze'?kr.sk:kr.st)[2]];let y=k;if(kr.o==='z')y=k+(kat((kr.na||[0,0,0,0])[3]-(KIER[kr.st[2]]+PI/2),0)**2<.5?PI/2:-PI/2);else if(!kr.b||kr.n==='tyl')y=k+(abs(kat((Z.f==='bierze'?kr.z:kr.na||[0,0,0,0])[3],k))>PI/2+.05?PI:0);
    const H=.36*q.h+(kr.nisko?.03:0),D=.255*q.h+(kr.nisko?.06:kr.n.startsWith('koz')?.10:.02),x=a+sin(k)*D,z=b+cos(k)*D,cx=kr.c[0]*cos(y)+kr.c[2]*sin(y),cz=-kr.c[0]*sin(y)+kr.c[2]*cos(y);return[x-cx,H-kr.c[1]+(kr.n.startsWith('koz')?.02:0),z-cz,y,0]}
  const przejdz=(A,B,e)=>[mix(A[0],B[0],e),mix(A[1],B[1],e),mix(A[2],B[2],e),A[3]+kat(B[3],A[3])*e,mix(A[4],B[4],e)];
  function rysuj(){const t=tal(),n=robota(t)?t.n:-1,q=pedro();Z.ma=null;for(const k of ['koz0','koz1'])c[k].visible=true;
    /* ułożone i jeszcze nie zaczęte */const stan={};KROKI.forEach((k,i)=>{if(!k.n)return;if(i<n)stan[k.n]=k.na||[0,0,0,0,0];else if(stan[k.n]===undefined&&i>=n&&!k.n.startsWith('koz')&&!k.n.startsWith('kolo'))stan[k.n]=null});
    for(const k of ['koz0','koz1']){const z=stan[k]||kozioly[+k[3]];ustawR(c[k],z);c[k].userData.sc=z===kozioly[+k[3]]}
    for(const k in stan){if(k.startsWith('koz')||k.startsWith('kolo'))continue;const z=stan[k];c[k].visible=!!z;if(z)ustawR(c[k],z)}
    for(const i of [0,1]){const g=c['kolo'+i];g.visible=!!t&&t.m.hierro>i+1;if(!g.visible)continue;const jr=KROKI.findIndex(k=>k.robi===i),e=n>jr?1:n===jr&&Z.n===n&&Z.f==='robi'?kl((Z.t-.9)/10.5):0,m=e>=1?99:Math.ceil(e*11.5);g.children.forEach((q,j)=>{q.visible=q===g.userData.cale?m>11:j===0?m<=11:m<=11&&j<=m});ustawR(g,stan['kolo'+i]||kolaS[i])}
    /* część w ruchu */const kr=KROKI[n];if(kr?.n&&q?.b&&Z.n===n&&(Z.f==='bierze'&&Z.t>.42||Z.f==='niesie'||Z.f==='kladzie'||Z.f==='bije'||Z.f==='czeka')){const g=c[kr.n],zN=kr.na||[0,0,0,0,0];let z;if(Z.f==='bije'||Z.f==='czeka')z=zN;else{const R=wRekach(kr,q);if(Z.f==='bierze'){const s=kr.z===ST?[R[0],.30-kr.c[1],R[2],R[3],0]:kr.z;z=przejdz(s,R,gl((Z.t-.42)/.70));Z.ma=1}else if(Z.f==='niesie'){z=R;Z.ma=1}else{const e=gl((Z.t-.1)/1.05);z=przejdz(R,zN,e);z[1]+=sin(e*PI)*(kr.b&&!kr.nisko?.10:.04);Z.ma=1}}g.visible=true;ustawR(g,z);if(kr.n.startsWith('koz'))g.userData.sc=0}
    else if(kr?.n&&kr.z!==ST&&Z.f==='bierze')Z.ma=1;
    /* stos maleje, sztaba idzie na oś */const uzyte=n<0?0:KROKI.slice(0,n+(Z.f&&Z.f!=='po'&&Z.n===n?1:0)).filter(k=>k.z===ST).length;c.stos.forEach((g,i)=>g.visible=!!t&&i<t.m.madera-round(uzyte*POTRZEBA.madera/14));c.sztaba.visible=!!t&&t.m.hierro>0&&n<KROKI.findIndex(k=>k.n==='os');
    /* farba przybywa od lewej łapy ku prawej */farba(t?t.c:4);c.farba.visible=robota(t);for(const [i,m] of ['bok1','bok-1','tyl','przod'].entries()){const g=c['m_'+m];if(!g)continue;const j=PIERWSZE+i,e=!t||KOLORY[t.c]===null?0:n>j?1:n===j&&Z.n===n&&Z.f==='maluje'?malE:0;g.visible=e>.01;const D=m[0]==='b'?.63:.52,os=m[0]==='b'?'z':'x',zn=m==='bok1'?1:m==='bok-1'?-1:m==='tyl'?1:1;g.scale.set(1,1,1);g.position.set(0,0,0);g.scale[os]=max(.01,e);g.position[os]=zn*D*(1-e)}
    /* bez przedniego kozła dyszle opadają na ziemię */const ostK=IL-2,tilt=n>ostK?1:n===ostK&&Z.n===n&&(Z.f==='bierze'?Z.t>.42:Z.f!=='po')?gl((Z.f==='bierze'?Z.t-.42:9)/.8):0;
    const p=Math.asin(kl(.865/2.66,-.3,.6))*tilt;for(const k of Object.keys(c)){if(!/^(vara|os|d\d|bok|przod|tyl)/.test(k)||!c[k].visible||KROKI[n]?.n===k)continue;if(p){c[k].rotation.x=p;c[k].position.set(0,KOLO-KOLO*cos(p),-KOLO*sin(p))}}c.woz.rotation.x=p;c.woz.position.set(0,KOLO-KOLO*cos(p),-KOLO*sin(p))}
  /* ---------- z graczem ---------- */
  const brak=t=>Object.keys(POTRZEBA).map(k=>[k,POTRZEBA[k]-t.m[k]]).filter(([,n])=>n>0);
  function daje_(r){const t=tal();if(!t||robota(t))return;const n=min(ile(r),POTRZEBA[r]-t.m[r]);if(n<1)return;P.plecak[r]-=n;zapisz();if(r==='hierro')graj('lancuch',.18);else DZ.stuk();zrob('tal',{co:'da',r,n})}
  const czego=t=>{const l=brak(t).map(([k,n])=>k==='madera'?[n===1?'una madera':liczba(n)+' maderas',n]:[n===1?'un hierro':liczba(n)+' hierros',n]);const s=l.map(x=>x[0]).join(' y '),ile_=l.reduce((a,x)=>a+x[1],0);return(ile_===1?'Falta ':'Faltan ')+s+'.'};
  const etap=n=>n<3?0:n<13?1:n<17?2:n<21?3:n<25?4:5;
  /* przy wozie Pedro mówi o wozie, a nie swoje zwykłe zaczepki: najpierw o tym, co właśnie robi, a potem coś przy robocie */
  let mowE=-1,mowN=0;function slowo(id){if(id!=='pedro'||!Z.q||!pora())return null;const e=etap(tal().n);if(e!==mowE){mowE=e;return ZDANIA.etapy[e]}return ZDANIA.obok[mowN++%ZDANIA.obok.length]}
  return{regula,plan,tyk,lapy,slowo,stan:()=>({Z,c,G,KROKI,IL}),MJ,
    klatka(dt){T+=dt;if(!S())return;const d=hypot(ja.x-MJ.x,ja.z-MJ.z);if(!G){if(d>60)return;zbuduj()}G.visible=d<90&&!ja.jask;if(!pora())Z.wzial=0;if(d<90)rysuj();
      if(c.cele&&(cz+=dt)>.3){cz=0;for(const [p,f] of c.cele){const g=f();if(G.visible&&g.visible){g.getWorldPosition(p);p.y+=g===c.koz0?.45:.05}else p.set(0,-999,0)}
        /* gotowy: Pedro mówi o tym przy pierwszym spotkaniu */const q=pedro(),i=(S().wozy||[]).findIndex(o=>o.wl===nr());if(i>=0&&!P.carro&&q?.jest&&!q.iz&&hypot(q.x-ja.x,q.z-ja.z)<7&&!rozm('pedro')){P.carro=1;zapisz();rzuca('pedro',...ZDANIA.gotowe,true);poznaj('el carro','wóz',null,true)}}},
    oferty(daje,patrzy,of){const t=tal();if(!t||robota(t)||hypot(ja.x-MJ.x,ja.z-MJ.z)>9)return;const [x,z]=pt(0,TYL),y=W.grunt(x,z);
      const co=brak(t).map(([k])=>k),mam=co.find(k=>ile(k)>0);const f=()=>mam==='madera'?of('la madera','drewno','Deja aquí la madera',()=>daje_('madera')):mam==='hierro'?of('el hierro','żelazo','Deja aquí el hierro',()=>daje_('hierro')):of('los materiales','materiały','Mira qué falta',()=>{poznaj('los materiales','materiały',null,true);doSiebie(czego(t))});
      daje(patrzy(x,y+.22,z,3.4,.75,[.35,.4,.8]),f);const [a,b]=pt(SC+.2,-.7);daje(patrzy(a,y+.35,b,3.4,.7,[.35,.35,.9])*.97,f)},
    opcje(id){if(id!=='pedro')return[];const t=tal(),o=[];if(!t&&!moj(nr()))o.push({es:'¿Me haces un carro?',pl:'Zrobisz mi wóz?',f:()=>mow('pedro',...ZDANIA.kolor,KOLORY.map((_,c)=>({es:CZESCI[c][0],pl:CZESCI[c][1],f:()=>{zrob('tal',{co:'pide',c});mow('pedro',...ZDANIA.trae)}})))});
      else if(t&&t.k!==nr()&&!moj(nr()))o.push({es:'¿Me haces un carro?',pl:'Zrobisz mi wóz?',f:()=>mow('pedro',...ZDANIA.kolejka)});
      if(t&&!robota(t)){const mam=brak(t).map(([k])=>k).filter(k=>ile(k)>0);if(mam.length)o.push({es:'Te traigo material para el carro.',pl:'Mam materiał na wóz.',f:()=>{mam.forEach(daje_);mow('pedro',...ZDANIA.dziek)}});else o.push({es:'¿Qué falta para el carro?',pl:'Czego brakuje do wozu?',f:()=>{const b=brak(t);mow('pedro',...ZDANIA[b.length>1?'oba':b[0]?.[0]==='madera'?'madera':'hierro'])}})}
      else if(t)o.push({es:'¿Cómo va el carro?',pl:'Jak idzie robota przy wozie?',f:()=>mow('pedro',...(godz(S().h)||etap(t.n)>0?ZDANIA.etapy[etap(t.n)]:ZDANIA.etapy[0]))});return o}}
}
/* słowa do słownika */
export const SLOWA_CARRO=()=>[['el caballete','kozioł (podpórka stolarska)'],['el aro','obręcz'],['los materiales','materiały'],['montar','składać, montować'],['pintar','malować'],...CZESCI.flatMap(z=>z[2]?[z[2]]:[])];
