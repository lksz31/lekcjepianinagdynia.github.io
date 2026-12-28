/* Gołębie na dachach. Stado siedzi rzędem na kalenicy, czyści pióra, grucha i co jakiś czas całe przelatuje na inny dach albo na plac;
   na noc zbiera się na gzymsie wieży. Pod ulubionymi miejscami zostają białe plamy, które z czasem szarzeją.
   Gdzie siedzi stado i gdzie są plamy, wynika z dnia i godziny, więc każda osoba widzi to samo; spłoszyć je można tylko na placu. */
import {graj} from './nagrania.js';
import * as X from './silnik.js';
import {DOMY} from './izby.js';
import {siatka,kula} from './nidos.js';
const {THREE,V,rng,scena,macierz,kl,gl,mix,dotyk}=X,{sin,cos,PI,abs,hypot,min,max,floor,atan2,pow,random:L}=Math;
const kat=a=>atan2(sin(a),cos(a)),lag=(t,dt)=>1-Math.exp(-dt*t),K=c=>new THREE.Color(c),los=(a,b=0)=>{const s=sin(a*127.1+b*311.7+7.3)*43758.5453;return s-floor(s)};
const SK=1.16,NN=dotyk?9:13,MNIEJ=dotyk?3:4;               // skala, ile gołębi, ile z nich trzyma się osobno
const TURA=1.1,RANO=6.5,WIECZ=20.1,PLAMY=34;               // co ile godzin przelatują; pora wstawania i snu; przez ile tur widać plamy
const GDZIE=['paco','luz','maria','plaza','duende','ines','kram','luis'],PL=[4.7,5.3],KD=.42,PLACYK={x:4.7,z:5.3,r:1.9}; // PL: okruchy na placu; KD: nachylenie dachów

/* ---------- ptak: w jednej siatce tułów z ogonem, osobno głowa z szyją, skrzydła i nogi ---------- */
const SZ=K(0x8d97a6),JS=K(0xb4bcc8),CZ=K(0x22252c),RUD=K(0xc85a4a),BI=K(0xe9ecef),pas=(z,a,b)=>z>a&&z<b;
const CIALO=()=>siatka((d,plat)=>{d(kula(.066,.94,.92,1.72,16),(x,y,z)=>z<-.060?JS:z>.055?K(0x757f96):y<.10?K(0x9aa4b2):SZ,macierz(0,.128,0,0,-.22));
  plat(4,4,(u,v)=>[(u-.5)*mix(.055,.080,v),mix(.118,.062,v)-.006*pow(2*u-1,2),mix(-.075,-.212,v)],(u,v)=>v>.78?CZ:v>.7?JS:SZ)});
const GLOWA=()=>siatka(d=>{/* szyja mieni się zielenią i fioletem */const zi=K(0x4e7f7a),fi=K(0x7a6590),gr=K(0x67718a);
  for(let i=0;i<5;i++){const t=i/4;d(kula(mix(.041,.024,t),1,1.05,.98,11),(x,y,z)=>t>.8?gr:zi.clone().lerp(fi,gl(-.6,.6,sin(y*46+x*30-z*22+i*.9))),macierz(0,mix(-.012,.066,t),mix(.0,.036,t)))}
  d(kula(.0245,.92,.95,1.16,12),gr,macierz(0,.086,.048));d(new THREE.ConeGeometry(.0068,.026,7).rotateX(PI/2),CZ,macierz(0,.080,.084,0,.16));d(kula(.0062,1.15,.7,1.1,7),BI,macierz(0,.0865,.077));
  for(const q of [-1,1]){d(kula(.0052,.6,1,1,8),K(0xe8792a),macierz(q*.0205,.0905,.057));d(kula(.0027,.8,1,1,6),K(0x0c0908),macierz(q*.0232,.0905,.0575))}});
const ZLOZ=()=>siatka(d=>{for(const q of [-1,1]){d(kula(.055,.30,.74,2.05,12),(x,y,z)=>pas(z,-.068,-.050)||pas(z,-.040,-.022)?CZ:z<-.085?K(0x4a505c):JS,macierz(q*.050,.136,-.020,q*.10,-.16));
  d(kula(.030,.22,.36,2.6,8),K(0x3a3f4a),macierz(q*.020,.105,-.130,q*-.12,-.28))}});
const SKRZ=()=>siatka((d,plat)=>plat(12,5,(s,c)=>{const a=.040*sin(PI*min(1,s/.75))-.115*pow(max(0,s-.45),1.5)*2.2,e=s<.45?.125-.01*s:.121*pow(1-(s-.45)/.55,.62)+.006;return[s*.30,.012*sin(PI*s)+.010*sin(PI*c),a-c*e]},(s,c,g)=>!g?BI:s<.62&&(pas(c,.50,.60)||pas(c,.74,.86))?CZ:c>.88||s>.72?K(0x4a505c):JS));
const NOGI=()=>siatka(d=>{for(const q of [-1,1]){d(new THREE.CylinderGeometry(.0042,.0048,.062,6),RUD,macierz(q*.021,.033,.004));for(const a of [-.55,0,.55,PI])d(new THREE.CylinderGeometry(.0022,.0034,a>1?.016:.028,5).rotateX(PI/2).translate(0,0,a>1?.008:.014),RUD,macierz(q*.021,.004,.004,a))}});
/* plama: nierówny brzeg, oliwkowy środek; r>0 układa ją na zaokrąglonej dachówce */
const PLAMA=r=>{const p=[],c=[],ix=[],n=13,R=rng(911);const dod=(x,z,k)=>{p.push(r?r*sin(x/r):x,r?r*cos(x/r)-r:0,z);c.push(k.r,k.g,k.b)};dod(.05,.05,K(0x6e6a48));for(let i=0;i<n;i++){const a=i/n*6.283,q=.42+.10*R();dod(cos(a)*q,sin(a)*q,K(0xd8d6c4))}for(let i=0;i<n;i++){const a=i/n*6.283,q=.74+.34*R();dod(cos(a)*q,sin(a)*q,K(0xf6f4ea))}
  for(let i=0;i<n;i++){const j=(i+1)%n;ix.push(0,1+j,1+i,1+i,1+j,1+n+i,1+j,1+n+j,1+n+i)}const g=new THREE.BufferGeometry(),F=a=>new THREE.Float32BufferAttribute(a,3);g.setAttribute('position',F(p));g.setAttribute('color',F(c));g.setIndex(ix);g.computeVertexNormals();return g};
/* części ptaka, wspólne dla stada z placu i z gołębnika (palomar.js) */let CZ_=null;const czesci=()=>CZ_??={cialo:CIALO(),glowa:GLOWA(),zloz:ZLOZ(),skrz:SKRZ(),nogi:NOGI()};
/* maści: zwykły, ciemny, rudy, jasny */
export const MASC=[[1,1,1],[.62,.64,.70],[1,1,1],[1.18,.84,.70],[.80,.82,.88],[1.75,1.70,1.60],[1,1,1],[.66,.66,.70]];

/* ruch jednego stada: siatki, lot po torze i życie na miejscu. n: ile ptaków; st.T: zegar, st.B: ptaki, st.M: siatki.
   Ptak: {i,x,y,z,k,masc,st,dom,…}; dom to jego miejsce {x,y,z,k,luz,kx,plac:{x,z,r}}; schow: siedzi w środku i go nie widać. */
const ZERO=new THREE.Matrix4().makeScale(0,0,0);
export function stadoPalom(n,cicho=()=>false){
  const st={T:0,B:null,M:null},eu=new THREE.Euler(),q4=new THREE.Quaternion(),q5=new THREE.Quaternion(),m1=new THREE.Matrix4(),m2=new THREE.Matrix4(),p=V(),s=V(),kol=new THREE.Color();let M,B,oG=0;
  const mt=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,side:THREE.DoubleSide}),I=(g,n,m=mt)=>{const o=new THREE.InstancedMesh(g,m,n);o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);o.frustumCulled=false;o.count=0;scena.add(o);return o};
  {const c=czesci();M=st.M={cialo:I(c.cialo,n),glowa:I(c.glowa,n),zloz:I(c.zloz,n),skrz:I(c.skrz,n*2),nogi:I(c.nogi,n)};for(const n of ['cialo','zloz'])M[n].castShadow=true}
  B=st.B=[...Array(n)].map((_,i)=>({i,masc:MASC[i%8],f:los(i,11)*6.28,st:'stoi',t:L()*4,ile:2+L()*4,gl:0,gk:0,gx:0,zl:1,x:0,y:0,z:0,k:0,krok:0}));
  function lec(q,dt){q.t+=dt;if(q.t<0){q.gl=mix(q.gl,.25,lag(8,dt));return}const zost=q.dl-q.s,vc=max(.9,min(9.8+los(q.i,41)*1.4,2.2+q.t*7,1.1+zost*1.35));q.pred=mix(q.pred||1.5,vc,lag(5,dt));q.s=min(q.dl,q.s+q.pred*dt);const[x0,y0,z0]=[q.x,q.y,q.z],a=q.tor.getPointAt(q.s/q.dl,p);q.x=a.x;q.y=a.y;q.z=a.z;
    const d=max(dt,.001),vx=(q.x-x0)/d,vz=(q.z-z0)/d,vy=(q.y-y0)/d,v=hypot(vx,vz);if(dt>0&&v>.3){const b=kat(atan2(vx,vz)-q.k)*lag(9,dt);q.k+=b;q.om=mix(q.om||0,b/d,lag(5,dt))}
    q.bk=mix(q.bk||0,-kl(atan2(v*(q.om||0),9.8),-.95,.95),lag(6,dt));q.px=mix(q.px||0,zost<2.2?-.62:-atan2(vy,max(v,2.5))*.7,lag(7,dt));q.zl=0;q.v=v;
    /* gołąb bije skrzydłami prawie cały czas, a przed lądowaniem szybuje ze skrzydłami w V */const sz=zost<9&&zost>2.4?1:gl(.72,.86,.5+.5*sin(q.t*1.1+q.f*2));q.m=mix(q.m||1,q.t<1.1||zost<2.2?1.15:1-sz*.92,lag(8,dt));q.ph=(q.ph||0)+dt*(q.t<1.1||zost<2.2?56:42);q.v0=mix(q.v0||0,sz,lag(6,dt));
    if(q.s>=q.dl-.02){q.st='stoi';q.t=0;q.ile=.8+L()*2;q.zl=0;q.tor=null;q.v=0;q.x=q.dom.x;q.y=q.dom.y;q.z=q.dom.z;q.lad=1}}
  /* na miejscu: stoi, przechadza się, czyści pióra, grucha i kłania się, dziobie okruchy; w nocy śpi z głową wtuloną w pióra */
  function siedz(q,dt,noc,kto){const d=q.dom;q.t+=dt;q.zl=mix(q.zl,1,lag(9,dt));q.px=mix(q.px||0,0,lag(8,dt));q.bk=mix(q.bk||0,0,lag(8,dt));q.m=0;let ck=q.k,gl_=0,gk=0,gx=0,idzie=0;
    if(noc&&!d.plac){ck=d.k;q.st='spi';q.gl=mix(q.gl,-.75,lag(1.2,dt));q.gk=mix(q.gk,q.i%3===1?2.5:.1,lag(.8,dt));q.gx=mix(q.gx,q.i%3===1?.45:.30,lag(.8,dt));q.x=mix(q.x,d.x,lag(3,dt));q.z=mix(q.z,d.z,lag(3,dt));q.k+=kat(ck-q.k)*lag(3,dt);return}
    if(q.st==='spi')q.st='stoi';
    if(q.kupa>0){q.kupa-=dt;q.k+=kat(d.k-q.k)*lag(8,dt);const e=sin(PI*kl(1-q.kupa/1.1,0,1));q.px=mix(q.px,.34*e,.6);q.gl=mix(q.gl,-.2*e,lag(9,dt));q.gx=mix(q.gx,0,lag(8,dt));if(!d.plac){q.x=mix(q.x,d.x,lag(5,dt));q.z=mix(q.z,d.z,lag(5,dt))}return}
    if(q.st==='stoi'){/* głowa przeskakuje z miejsca na miejsce, jak u prawdziwego ptaka */const n=floor(st.T*1.3+q.f*3);gk=(los(n,q.i)-.5)*1.7;gl_=.06*(los(n,q.i+40)-.5);if(q.t>q.ile){const r=L();q.t=0;if(d.plac){q.st=r<.62?'dziob':r<.95?'idz':'czysci'}else q.st=r<.34?'idz':r<.72?'czysci':r<.88?'gruch':'stoi';q.ile=q.st==='idz'?6:q.st==='czysci'?3+L()*4:q.st==='gruch'?3.6:q.st==='dziob'?1.4+L()*2:2+L()*5;
        if(q.st==='idz'){if(d.plac){const a=L()*6.28,r=d.plac.r*Math.sqrt(L());q.cx=d.plac.x+cos(a)*r;q.cz=d.plac.z+sin(a)*r}else{const u=(L()*2-1)*d.luz;q.cx=d.x+sin(d.kx||0)*u;q.cz=d.z+cos(d.kx||0)*u}}if(q.st==='gruch'&&!cicho()){const D=hypot(q.x-X.kam.position.x,q.y-X.kam.position.y,q.z-X.kam.position.z),e=X.kam.matrixWorld.elements;if(D<26&&st.T-oG>5){oG=st.T;graj('golab',.11*pow(1-D/27,1.5),{pan:kl(((q.x-X.kam.position.x)*e[0]+(q.z-X.kam.position.z)*e[2])/max(D,1),-.8,.8)})}}}}
    else if(q.st==='idz'){const dx=q.cx-q.x,dz=q.cz-q.z,D=hypot(dx,dz);if(D<.03||q.t>q.ile){q.st='stoi';q.t=0;q.ile=1.5+L()*4}else{ck=atan2(dx,dz);if(abs(kat(ck-q.k))<.7){let zaj=0;if(d.plac)for(const o of B)if(o!==q&&o.st!=='lot'&&hypot(o.x-q.x-dx/D*.2,o.z-q.z-dz/D*.2)<.2)zaj=1;if(zaj&&q.t>.4){q.st='stoi';q.t=0;q.ile=.6+L()}else if(!zaj){const v=min(d.plac?.34:.16,D*3)*dt;q.x+=dx/D*v;q.z+=dz/D*v;q.krok+=v;idzie=1}}}
      /* przy chodzeniu głowa stoi w miejscu i doskakuje do przodu */const f=(q.krok/.075)%1;gx=idzie?(f<.7?mix(.5,-.5,f/.7):mix(-.5,.5,(f-.7)/.3)):0}
    else if(q.st==='czysci'){const e=sin(q.t*7)*.5+.5;gl_=.55+.12*e;gk=(q.i%2?1:-1)*(1.75+.25*sin(q.t*1.3));gx=.2}
    else if(q.st==='gruch'){/* nadyma szyję, kłania się i obraca */gl_=.5+.42*sin(q.t*5.2);gx=.25;ck=q.k+1.5*dt*8;q.nad=1}
    else if(q.st==='dziob'){const f=(q.t*1.9+q.f)%1;gl_=f<.45?1.75*sin(PI*f/.45):.15;gx=f<.45?.35*sin(PI*f/.45):0}
    if(q.st!=='idz'&&q.st!=='stoi'&&q.t>q.ile){q.st='stoi';q.t=0;q.ile=1.5+L()*5}q.nad=mix(q.nad||0,q.st==='gruch'?1:0,lag(5,dt));
    /* na placu schodzi z drogi temu, kto idzie obok */if(d.plac&&kto&&q.st!=='idz'){const a=atan2(q.x-kto.x,q.z-kto.z)+(q.i%2?.5:-.5);q.st='idz';q.t=0;q.ile=3;const R=d.plac.r+.4;q.cx=kl(q.x+sin(a)*.9,d.plac.x-R,d.plac.x+R);q.cz=kl(q.z+cos(a)*.9,d.plac.z-R,d.plac.z+R)}
    q.k+=kat(ck-q.k)*lag(q.st==='idz'?10:4,dt);q.gl=mix(q.gl,gl_,lag(11,dt));q.gk=mix(q.gk,gk,lag(16,dt));q.gx=mix(q.gx,gx,lag(20,dt))}
  function rysuj(){let ns=0,nz=0,nn=0;for(let i=0;i<n;i++){const q=B[i];if(q.schow){for(const c of ['cialo','glowa'])M[c].setMatrixAt(i,ZERO);continue}const zk=X.kam.position,sc=SK*(1+.35*gl(16,70,hypot(q.x-zk.x,q.y-zk.y,q.z-zk.z))),l=q.st==='lot'&&q.t>=0,osiad=q.st==='spi'?-.040:0;
      q4.setFromEuler(eu.set(q.px||0,q.k,q.bk||0,'YXZ'));m1.compose(p.set(q.x,q.y+osiad*sc-(l?.06*sc:0),q.z),q4,s.setScalar(sc));M.cialo.setMatrixAt(i,m1);
      /* szyja obraca się u nasady, a głowa zostaje w poziomie */const na=1+.30*(q.nad||0);m2.compose(p.set(0,.158+(l?-.014:0),.066+(q.gx||0)*.030+(l?.012:0)),q5.setFromEuler(eu.set(l?1.05-(q.px||0)*.4:q.gl||0,l?0:q.gk||0,0,'YXZ')),s.set(na,1,na));m2.premultiply(m1);M.glowa.setMatrixAt(i,m2);
      if(!l)M.zloz.setMatrixAt(nz++,m1),M.zloz.setColorAt(nz-1,kol.setRGB(...q.masc));else for(const e of [-1,1]){const a=.10+.42*(q.v0||0)+q.m*.95*sin(q.ph);m2.makeRotationZ(e*a).setPosition(e*.040,.156,.040);m2.scale(p.set(e,1,1));m2.premultiply(m1);M.skrz.setMatrixAt(ns,m2);M.skrz.setColorAt(ns++,kol.setRGB(...q.masc))}
      if(!l&&q.st!=='spi')M.nogi.setMatrixAt(nn++,m1.compose(p.set(q.x,q.y,q.z),q4.setFromEuler(eu.set(0,q.k,0,'YXZ')),s.setScalar(sc)));
      for(const c of ['cialo','glowa'])M[c].setColorAt(i,kol.setRGB(...q.masc))}
    for(const [c,k] of [['cialo',n],['glowa',n],['zloz',nz],['skrz',ns],['nogi',nn]]){M[c].count=k;M[c].instanceMatrix.needsUpdate=true;if(M[c].instanceColor)M[c].instanceColor.needsUpdate=true}}
  return Object.assign(st,{I,lec,siedz,rysuj})}

/* zdanie do mieszkańca i jego odpowiedzi: nagrania N735–N739 */
export function stworzPalomas({P,zapisz,poznaj,mow,ludzie,cicho=()=>false}){
  let M=null,St=null,T=0,B=null,ostT=null,plamyOd='',lista=[];const G=[{nr:0,gdzie:null},{nr:1,gdzie:null}];
  const q4=new THREE.Quaternion(),q5=new THREE.Quaternion(),eu=new THREE.Euler(),m1=new THREE.Matrix4(),m2=new THREE.Matrix4(),p=V(),s=V(),kol=new THREE.Color();
  /* układ dachu: u wzdłuż kalenicy, d w dół po połaci (znak = strona) */
  const dach=(id,u,d,h=0)=>{const D=DOMY[id],top=D.wy+Math.tan(KD)*D.f+.10,e=d<0?-1:1,a=abs(d);if(a<.12)return D.na(u,0,top+.150+h);return D.na(u,e*(cos(KD)*a+sin(KD)*(.170+h)),top-sin(KD)*a+cos(KD)*(.170+h))};
  const WIEZA=(u,b)=>{const c=cos(.7),z=sin(.7),x=b?2.10:u,q=b?u:2.10;return[-13.5+c*x+z*q,6.712,-17.5-z*x+c*q,.7+(b?PI/2:0)]};
  /* swoje miejsce każdego gołębia: [x, y, z, zwrot, o ile może się przejść, oś spaceru] */
  function miejsce(g,q,id){const n=g.nr?MNIEJ:NN-MNIEJ,i=g.nr?q.i-(NN-MNIEJ):q.i;
    if(id==='torre'){const b=i+(g.nr?NN-MNIEJ:0),bok=b>6,u=bok?1.5-(b-7)*.52:[-1.82,-1.24,-.68,-.12,.42,.94,1.80][b],[x,y,z,k]=WIEZA(u,bok);return{x,y,z,k:k+(los(q.i,3)<.5?-1:1)*(1.15+.25*los(q.i,4)),luz:0,ku:k}}
    if(id==='plaza'){const a=i*2.4+g.nr,r=.5+1.35*Math.sqrt((i+.5)/n);return{x:PL[0]+cos(a)*r,y:.036,z:PL[1]+sin(a)*r,k:los(q.i,8)*6.28,luz:9,plac:PLACYK}}
    const D=DOMY[id],L0=D.sz-1.1,krok=L0/max(n-1,1),st=.5*(D.sz-1.1-min(.95,krok)*(n-1))*(los(g.nr,D.sz)*1.6-.8),u=(i-(n-1)/2)*min(.95,krok)+st+(los(q.i,2)-.5)*.22,e=los(q.i,floor(D.sz*10))<.62?1:-1,o=dach(id,u,0);return{x:o.x,y:o.y,z:o.z,k:D.ry+(e>0?0:PI)+(los(q.i,5)-.5)*.8,luz:min(.30,min(.95,krok)*.34),kx:D.ry+PI/2,u,e}}
  const gdzie=(g,t)=>{const h=((t%24)+24)%24,m=g.nr*.17;if(h<RANO+m||h>WIECZ+m)return'torre';const N=floor(t/TURA);return GDZIE[(N*3+floor(N/8)*2+g.nr*4)%8]};
  function buduj(){St=stadoPalom(NN,cicho);M=St.M;B=St.B;for(const q of B)q.g=G[q.i<NN-MNIEJ?0:1];const I=St.I;
    const mp=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});M.pd=I(PLAMA(1.9),PLAMY*6,mp);M.pp=I(PLAMA(0),PLAMY*3+40,mp);for(const n of ['pd','pp'])M[n].receiveShadow=true;
    ustaw(1)}
  /* po wejściu do gry i po śnie każdy jest od razu tam, gdzie o tej porze powinien */
  function ustaw(){for(const g of G){g.gdzie=gdzie(g,ostT);g.lot=0;for(const q of B)if(q.g===g){Object.assign(q,miejsce(g,q,g.gdzie),{st:'stoi',zl:1,t:0,v:0,px:0,bk:0,tor:null});q.dom=miejsce(g,q,g.gdzie)}}}
  /* przelot: w górę ku środkowi placu, jedno albo dwa koła nad dachami i lądowanie od strony placu */
  function odlec(g,cel,nagle=0){g.gdzie=cel;g.lot=1;const n0=floor(ostT/TURA)+g.nr*3,st=los(n0,1)<.5?-1:1,wys=10.6+los(n0,2)*2.2,R0=11.6+los(n0,3)*1.6,ob=nagle?1:1+(los(n0,4)<.4?1:0);
    for(const q of B)if(q.g===g){const d=miejsce(g,q,cel),S=V(q.x,q.y,q.z),E=V(d.x,d.y,d.z),a0=atan2(S.x,S.z),a1=atan2(E.x,E.z),o=(los(q.i,21)-.5),h=wys+(los(q.i,22)-.5)*2.2,r=R0+o*3.4,pl0=hypot(S.x,S.z)<PLACR,pl1=!!d.plac,ku=(P0,j)=>{const w=hypot(P0.x,P0.z)||1;return V(-P0.x/w*j,0,-P0.z/w*j)};
      const l=[S];if(pl0){const u=ku(S,-1);l.push(S.clone().addScaledVector(u,1.1).add(V(0,1.5,0)),S.clone().addScaledVector(u,2.6).add(V(0,4.6,0)))}else l.push(S.clone().add(ku(S,1.0)).add(V(0,.7,0)),S.clone().add(ku(S,3.4)).add(V(0,2.3,0)));
      let da=kat(a1-a0)*st;if(da<0)da+=2*PI;da+=2*PI*(ob-1);if(da<2.4)da+=2*PI;const N=Math.ceil(da/.85);for(let j=1;j<N;j++){const e=j/N,a=a0+st*da*e;l.push(V(sin(a)*r,h+sin(e*7+q.f)*.35,cos(a)*r))}
      if(pl1)l.push(E.clone().add(ku(E,-3.2)).add(V(0,4.2,0)),E.clone().add(ku(E,-1.1)).add(V(0,1.1,0)));else l.push(E.clone().add(ku(E,4.2)).add(V(0,2.4,0)),E.clone().add(ku(E,1.3)).add(V(0,.62,0)));l.push(E.clone().add(ku(E,pl1?-.25:.28)).add(V(0,.17,0)),E);
      q.tor=new THREE.CatmullRomCurve3(l,false,'centripetal');q.tor.arcLengthDivisions=l.length*8;q.dl=q.tor.getLength();q.st='lot';q.t=-(nagle?.02+.25*los(q.i,31):.1+1.5*los(q.i,n0));q.dom=d;q.s=0;q.pred=0;q.nowy=1}}
  const PLACR=9;
  /* ---------- plamy: w każdej turze pod kilkoma ptakami; najświeższa pojawia się na oczach patrzącej osoby ---------- */
  const ILE=3,FAZA=(N,g,j)=>.16+j*.26+.16*los(N*3+g,j+60);
  function plamyTury(N,g){const l=[],id=gdzie(g,(N+.5)*TURA),n=g.nr?MNIEJ:NN-MNIEJ;if(id==='torre'||gdzie(g,(N+.02)*TURA)!==id||!DOMY.paco)return l;
    for(let j=0;j<ILE;j++){const i=(floor(los(N,j+g.nr*9)*n)+(g.nr?NN-MNIEJ:0)),q=B[i],d=miejsce(g,q,id),t=(N+FAZA(N,g.nr,j))*TURA,r=.028+.022*los(N+i,j+3);
      if(d.plac){l.push({t,i,pl:1,x:d.x-sin(d.k)*.17,y:.035,z:d.z-cos(d.k)*.17,k:los(N,i)*6.28,r});continue}
      /* na dachu plama leży na grzbiecie najbliższej dachówki, po stronie ogona, i trochę spływa */const D=DOMY[id],w=D.sz+.5,nx=Math.round(w/.235),kk=w/nx,c=floor((d.u+w/2)/kk),u=-w/2+(c+.75)*kk,sz=.17+.20*los(N,i+7),o=dach(id,u,-d.e*sz,.004);l.push({t,i,x:o.x,y:o.y,z:o.z,k:D.ry+(d.e>0?PI:0),nach:KD,r,dl:1.2+1.1*los(N+j,i)})}return l}
  /* pod gzymsem, na którym śpią, bruk jest zawsze trochę zabrudzony */
  const STALE=[...Array(18)].map((_,i)=>{const u=-1.9+3.8*los(i,71),[x,,z]=WIEZA(u,0),k=.7,w=.05+.34*los(i,72);return{t:-9,x:x+sin(k)*w,y:.036,z:z+cos(k)*w,k:los(i,73)*6.28,r:.022+.03*los(i,74),pl:1}});
  function plamy(){const N=floor(ostT/TURA),n=lista.filter(q=>q.t<=ostT).length,klucz=N+'/'+n;if(klucz===plamyOd)return;if(!plamyOd.startsWith(N+'/')){lista=[...STALE];for(let i=N-PLAMY;i<=N;i++)if(i>=0)for(const g of G)lista.push(...plamyTury(i,g));for(const q of lista)if(q.t<=ostT)q.ur=-9}plamyOd=N+'/'+lista.filter(q=>q.t<=ostT).length;rysujPlamy()}
  function rysujPlamy(){let a=0,b=0;for(const q of lista){if(q.t>ostT)continue;const wiek=kl((ostT-q.t)/(PLAMY*TURA),0,1),w=q.t<0?.55:wiek,r=q.r*gl(-.05,.30,T-(q.ur??=T))*(1-.25*w);if(r<.002)continue;
      eu.set(q.nach||0,q.k,0,'YXZ');m1.compose(p.set(q.x,q.y,q.z),q4.setFromEuler(eu),s.set(r,r,r*(q.dl||1)));const o=q.pl?M.pp:M.pd,i=q.pl?b++:a++;if(i>=o.instanceMatrix.count)continue;o.setMatrixAt(i,m1);o.setColorAt(i,kol.setRGB(mix(1,.62,w),mix(1,.58,w),mix(1,.50,w)))}
    M.pd.count=min(a,M.pd.instanceMatrix.count);M.pp.count=min(b,M.pp.instanceMatrix.count);for(const n of ['pd','pp']){M[n].instanceMatrix.needsUpdate=true;if(M[n].instanceColor)M[n].instanceColor.needsUpdate=true}}

  const daleko=()=>hypot(X.kam.position.x,X.kam.position.z);
  function tyk(dt,h,dz,mieszk=[]){const t=dz*24+h;if(!M){if(!DOMY.paco||!DOMY.luis)return;ostT=t;buduj()}T+=dt;St.T=T;const skok=abs(t-ostT)>.9||t<ostT;ostT=t;if(skok)ustaw();
    const w=daleko()<125;for(const n in M)M[n].visible=w;if(!w){for(const g of G)if(g.lot||g.gdzie!==gdzie(g,t))ustaw();return}
    const os=ludzie(),noc=h<RANO-.1||h>WIECZ+.45;
    for(const g of G){const cel=gdzie(g,t),leci=B.some(q=>q.g===g&&q.st==='lot');g.lot=leci;if(cel!==g.plan){g.plan=cel;g.ucieka=0}
      if(!leci&&!g.ucieka&&cel!==g.gdzie){/* na plac zlatują tylko wtedy, gdy nikt tam nie stoi */if(cel==='plaza'&&os.some(o=>hypot(o.x-PL[0],o.z-PL[1])<6.5)){if(!g.czeka)g.czeka=T;if(T-g.czeka>14){g.ucieka=1;g.czeka=0}}else{g.czeka=0;odlec(g,cel)}}
      else if(!leci&&g.gdzie==='plaza'&&os.some(o=>hypot(o.x-PL[0],o.z-PL[1])<4.6&&B.some(q=>q.g===g&&hypot(q.x-o.x,q.z-o.z)<2.6))){g.ucieka=1;odlec(g,g.nr?'luis':'paco',1)}}
    for(const q of B){if(q.st==='lot')St.lec(q,dt);else{let kto=null;if(q.dom.plac)for(const o of mieszk)if(hypot(o.x-q.x,o.z-q.z)<.95)kto=o;St.siedz(q,dt,noc,kto)}}
    /* świeża plama: ptak najpierw unosi ogon */for(const q of lista)if(q.t>t&&!q.zap&&(q.t-t)*GODZs<.7){q.zap=1;const b=B[q.i];if(b.st!=='lot'&&!b.g.ucieka&&b.st!=='spi')b.kupa=1.1;else q.t=1e9}
    plamy();if(lista.some(q=>q.ur>0&&T-q.ur<.45))rysujPlamy();St.rysuj()}
  const GODZs=80;
  const MIRA=[['Se mueven todas a la vez, como si una pensara por todas.','Ruszają się wszystkie naraz, jakby jeden myślał za wszystkie.'],['Camina con la cabeza: adelante, quieta, adelante.','Chodzi głową: do przodu, stop, do przodu.'],['El cuello es verde, y si gira, morado.','Szyja jest zielona, a gdy się obróci – fioletowa.']];
  const OD={paco:['Les echo las migas del pan de ayer. Y mira cómo me lo agradecen: el tejado, blanco.','Sypię im okruchy z wczorajszego chleba. I patrz, jak mi dziękują: dach cały biały.'],maria:['Cuando se van todas a la vez, miro quién viene.','Kiedy odlatują wszystkie naraz, patrzę, kto idzie.'],luis:['Siempre vuelven al mismo sitio. No necesitan leer el nombre de la calle.','Zawsze wracają w to samo miejsce. Nie muszą czytać nazwy ulicy.'],ines:['Una paloma bien enseñada lleva una carta. Estas solo saben dejar manchas.','Dobrze wyszkolony gołąb zaniesie list. Te umieją tylko zostawiać plamy.'],luz:['De noche duermen en la torre, todas en fila. Mira hacia arriba antes de acostarte.','W nocy śpią na wieży, wszystkie w rzędzie. Spójrz w górę przed snem.']};
  const najblizszy=(m=30)=>{let b=null,d=m;if(B&&M.cialo.visible)for(const q of B){if(q.st==='lot')continue;const e=hypot(q.x-X.kam.position.x,q.y-X.kam.position.y,q.z-X.kam.position.z);if(e<d){d=e;b=q}}return b};
  return{tyk,OD,
    /* huk dzwonu: zrywają się, zataczają koło i wracają tam, gdzie siedziały */sploszy(){if(B&&M.cialo.visible)for(const g of G)if(!g.lot&&!B.some(q=>q.g===g&&(q.st==='lot'||q.st==='spi')))odlec(g,g.gdzie)},
    oferty(daje,patrzy,of){if(!B||!M.cialo.visible)return;for(const q of B){if(q.st==='lot'||abs(q.x-X.kam.position.x)>23||abs(q.z-X.kam.position.z)>23)continue;const a=patrzy(q.x,q.y+.16,q.z,23,.22,[.16,.18,.16]);if(!a)continue;patrzy.p=[q.x,q.y-.25,q.z];daje(a*.92,()=>of('la paloma','gołąb','Mira la paloma',()=>{const n=(P.pal??={v:{},o:{}}),id=q.g.gdzie;n.v[id]=1;zapisz();poznaj('la paloma','gołąb',MIRA[floor(T)%MIRA.length])}))}
      for(const q of lista){if(q.t>ostT||abs(q.x-X.kam.position.x)>3.4||abs(q.z-X.kam.position.z)>3.4||q.y>X.kam.position.y)continue;const a=patrzy(q.x,q.y+.02,q.z,3.4,.10,[.1,.04,.1]);if(!a)continue;patrzy.p=[q.x,q.y+.06,q.z];daje(a*.8,()=>of('la caca de paloma','gołębia kupa','Mira el suelo',()=>poznaj('la caca de paloma','gołębia kupa',['Blanca por fuera, verde por dentro. Mejor no pisarla.','Z wierzchu biała, w środku zielona. Lepiej w nią nie wdepnąć.'])))}},
    opcje(id){return P.pal?.v[id]&&!P.pal.o[id]&&OD[id]?[{es:'Hay palomas en tu tejado.',pl:'Na Twoim dachu siedzą gołębie.',f:()=>{P.pal.o[id]=1;zapisz();mow(id,...OD[id])}}]:[]},
    cele(){const l=[];if(!B||!M.cialo.visible)return l;const f=(es,pl,q,h,r,o)=>l.push({es,pl,p:V(q.x,q.y+h,q.z),r,zyje:1,...o});const q=najblizszy(26);if(q)f('la paloma','gołąb',q,.17,.14,{cienkie:1,dal:26});
      const c=n=>B.find(b=>b.st===n&&hypot(b.x-X.kam.position.x,b.z-X.kam.position.z)<20),g=c('gruch'),z=c('czysci'),d=c('dziob');if(g)f('arrullar','gruchać',g,.2,.10,{czyn:1,dal:20,zd:['La paloma arrulla y se inclina.','Gołąb grucha i się kłania.']});if(z)f('limpiarse las plumas','czyścić sobie pióra',z,.16,.10,{czyn:1,dal:20,zd:['La paloma se limpia las plumas.','Gołąb czyści sobie pióra.']});if(d)f('picotear','dziobać',d,.1,.10,{czyn:1,dal:20,zd:['La paloma picotea las migas.','Gołąb dziobie okruchy.']});
      let b=null,m=7;for(const e of lista){if(e.t>ostT||!e.pl)continue;const D=hypot(e.x-X.kam.position.x,e.z-X.kam.position.z);if(D<m){m=D;b=e}}if(b)l.push({es:'la caca de paloma',pl:'gołębia kupa',p:V(b.x,b.y+.01,b.z),r:.05,dal:7,drobne:1});return l},
    stan:()=>B&&{T:ostT,g:G.map(g=>[g.gdzie,g.plan,!!g.ucieka]),b:B.map(q=>[q.st,+q.x.toFixed(2),+q.y.toFixed(2),+q.z.toFixed(2),+(q.v||0).toFixed(1)]),plam:[M.pd.count,M.pp.count],swieze:lista.filter(q=>q.t>ostT&&q.t<1e8).map(q=>[+q.t.toFixed(2),q.i])}}}
export const SLOWA_PALOM=()=>[['la paloma','gołąb'],['la caca de paloma','gołębia kupa'],['arrullar','gruchać'],['picotear','dziobać'],['limpiarse las plumas','czyścić sobie pióra']];
