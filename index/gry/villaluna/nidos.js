/* Gniazda jaskółek pod okapami domów. Czarka z grudek błota przylepiona do ściany tuż pod gzymsem; para jaskółek poprawia ją, wysiaduje,
   a potem przez cały dzień nosi owady: młode wystawiają głowy i otwierają dzioby, gdy któreś z rodziców nadlatuje. W nocy śpią wszystkie.
   Etap gniazda wynika z numeru dnia, więc każda osoba widzi to samo. Jaskółki nad placem latają osobno w ptaki.js. */
import * as X from './silnik.js';
import {DOMY} from './izby.js';
const {THREE,V,rng,scena,macierz,daj,grupa,w,klocek,decha,kl,gl,mix,dotyk}=X,{sin,cos,PI,abs,hypot,min,max,floor,atan2,pow,random:L}=Math;
/* dom, x wzdłuż ściany (0 to środek domu), przesunięcie cyklu w dniach; tabla: deseczka przybita pod gniazdem, żeby nie brudziło progu */
const GDZIE=[['maria',2.35,13],['maria',-3.35,24],['luis',-1.35,16],['luis',-3.45,4],['luz',2.45,10],['duende',-2.75,20],['pedro',-1.40,18,{tabla:1}],['paco',-1.05,7],['kram',1.45,1],['ines',1.02,14]];
const CYKL=26,SK=1.45,RG=.165,lag=(t,dt)=>1-Math.exp(-dt*t),kat=a=>atan2(sin(a),cos(a)),K=c=>new THREE.Color(c);
const etap=(g,dz)=>{const d=((dz+g.c)%CYKL+CYKL)%CYKL;return d<4?['remont',0]:d<12?['huevos',0]:d<23?['crias',kl((d-11)/9,.2,1)]:['pusto',0]};

/* ---------- ptak: jedna siatka z barwą w wierzchołkach ---------- */
export function siatka(f){const p=[],n=[],c=[],dod=(g,k,M)=>{if(M)g.applyMatrix4(M);const q=g.index?g.toNonIndexed():g,P=q.attributes.position,N=q.attributes.normal;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),b=typeof k==='function'?k(x,y,z):k;p.push(x,y,z);const l=hypot(N.getX(i),N.getY(i),N.getZ(i));if(l<.01)n.push(0,1,0);else n.push(N.getX(i),N.getY(i),N.getZ(i));c.push(b.r,b.g,b.b)}};
  /* płat z dwóch warstw: wierzch i spód mają inną barwę */const plat=(a,b,P,k)=>{for(const go of [1,0])for(let i=0;i<a;i++)for(let j=0;j<b;j++)for(const [e,h] of [[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]]){const u=(i+e)/a,v=(j+h)/b,[x,y,z]=P(u,v),q=k(u,v,go);p.push(x,y+(go?.0018:-.0018),z);n.push(0,go?1:-1,0);c.push(q.r,q.g,q.b)}};
  f(dod,plat);const g=new THREE.BufferGeometry(),F=a=>new THREE.Float32BufferAttribute(a,3);g.setAttribute('position',F(p));g.setAttribute('normal',F(n));g.setAttribute('color',F(c));return g}
export const kula=(r,a,b,c,s=12)=>new THREE.SphereGeometry(r,s,max(6,s*.7|0)).scale(a,b,c),NI=K(0x1f2f5c),KR=K(0xf3e6d2),RD=K(0xa8402a),CZ=K(0x17181b),SP=K(0x4a4f63);
const CIALO=()=>siatka((d,plat)=>{d(kula(.021,.92,.80,2.5),(x,y)=>y>.046?NI:KR,macierz(0,.048,0));d(kula(.0185,1,.95,1.15),(x,y,z)=>y>.055?NI:RD,macierz(0,.054,.052));d(new THREE.ConeGeometry(.006,.016,7).rotateX(PI/2),CZ,macierz(0,.052,.078));for(const q of [-1,1])d(kula(.0028,1,1,1,7),K(0x0c0908),macierz(q*.0155,.058,.060));
  for(const q of [-1,1])plat(5,1,(s,c)=>[q*(.006+s*.034)+(c-.5)*.018*(1-s*.85),.046,mix(-.03,-.155,s)],()=>NI)});
const SKRZ=()=>siatka((d,plat)=>plat(12,2,(s,c)=>{const a=.018*sin(PI*min(1,s/.7))-.105*pow(s,1.7),e=.052*(1-pow(s,1.4))+.004;return[s*.165,.018*sin(PI*s)-.03*s*s+.004*sin(PI*c),a-c*e]},(s,c,g)=>g?NI:c<.4?KR:SP));
const ZLOZ=()=>siatka((d,plat)=>{for(const q of [-1,1])plat(8,2,(s,c)=>{const e=.034*(1-pow(s,1.6))+.003;return[q*(.0205-.017*s-.004*c),.060-c*e*.75-.010*s,mix(.030,-.135,s)]},()=>NI)});
const GLOWA=()=>siatka(d=>{d(kula(.0175,1,.95,1.05,9),(x,y)=>y>.004?K(0x2b3350):K(0xb98a72),null);for(const q of [-1,1]){d(kula(.0055,1.3,.55,1,6),K(0xf4d25e),macierz(q*.010,-.002,.0145));d(kula(.0022,1,1,1,5),CZ,macierz(q*.0145,.005,.008))}d(new THREE.ConeGeometry(.0075,.011,6).rotateX(PI/2),K(0x5a5348),macierz(0,0,.021));for(let i=0;i<5;i++)d(kula(.0022,1,3.2,1,4),K(0xb8b2a8),macierz((i-2)*.005,.019,-.003,0,(i%2-.5)*.7,(i-2)*-.3))});
/* rozdziawiony dziób: żółty brzeg i pomarańczowe gardło */
const DZIOB=()=>siatka(d=>{d(new THREE.ConeGeometry(.0165,.024,9,1,true).rotateX(PI),(x,y)=>y>.004?K(0xf8dc62):K(0xe06a2a));d(new THREE.CircleGeometry(.0125,9).rotateX(-PI/2).translate(0,.004,0),K(0xd8521e))});

/* ---------- gniazdo: grudki błota w rzędach, w brzegu źdźbła i piórko ---------- */
const BLOTO=[0x8f7252,0xa08462,0x7a5f44,0xae926e,0x86684a];
function gniazdo(r,o){const N=dotyk?86:132;daj('kolor',new THREE.SphereGeometry(RG*.93,16,8,0,PI,PI*.5,PI*.5).scale(1,.86,.92),0,0,0,0,0,0,0x7d6246);
  for(let i=0;i<N;i++){const t=(i+.5)/N,f=1-pow(1-t,.8),h=-f*.86*RG*.99,a=i*2.39996%PI,R=RG*pow(max(0,1-f*f),.5)*(.99+r()*.05);daj('kolor',new THREE.IcosahedronGeometry(.0165+r()*.009,0),cos(a)*R,h+(r()-.5)*.008,sin(a)*R*.95,r()*3,r()*3,0,K(BLOTO[r()*5|0]).multiplyScalar(.86+r()*.26))}
  for(let i=0;i<9;i++){const a=.15+r()*2.85,l=.05+r()*.09;daj('kolor',klocek(l,.0035,.0035),cos(a)*RG*.96,-.004-r()*.05,sin(a)*RG*.95,-a+PI/2+(r()-.5)*1.4,0,(r()-.5)*.9-.25,[0xd8c080,0xc4a868][i%2])}
  for(let i=0;i<3;i++){const a=.5+r()*2.1;daj('kolor',kula(.013,.45,.10,1.9,6),cos(a)*RG*.90,.006,sin(a)*RG*.86,a,.5,0,0xf2ece0)}
  /* smugi na ścianie i na ziemi */if(!o?.tabla)for(let i=0;i<7;i++)daj('kolor',kula(.012+r()*.012,1,1.5+r()*2.2,.12,7),(r()-.5)*.26,-.30-r()*1.0,.004,0,0,0,0xe9e6da)}

export function stworzNidos({P,zapisz,poznaj,mow,cicho=()=>false}){
  let G=null,M=null,T=0,cw=0;const q4=new THREE.Quaternion(),eu=new THREE.Euler(),m1=new THREE.Matrix4(),m2=new THREE.Matrix4(),p=V(),s=V(),o1=new THREE.Color();
  function buduj(){const r=rng(5207);G=GDZIE.map(([id,x,c,o={}],i)=>{const D=DOMY[id];if(!D)return null;/* między krokwiami, które wystają spod dachu co 60 cm */x=-D.sz/2+.6*Math.round((x+D.sz/2)/.6);const y=D.wy-.12-.085,n=D.na(x,D.f,y),z=D.na(x,D.f+1,y),k=atan2(z.x-n.x,z.z-n.z);
      const g=grupa(()=>{gniazdo(r,o);if(o.tabla){daj('drewno',decha(.52,.26,.024),0,-.50,.13,0,0,0,0xb08a58);for(const e of [-1,1]){daj('drewno',klocek(.03,.17,.03),e*.17,-.60,.02,0,0,0,0x8a6844);daj('drewno',klocek(.026,.20,.026),e*.17,-.59,.095,0,.95,0,0x8a6844)}for(let j=0;j<6;j++)daj('kolor',kula(.012+r()*.010,1.3,.12,1,7),(r()-.5)*.22,-.486,.08+r()*.12,0,0,0,0xe9e6da)}
        else for(let j=0;j<8;j++)daj('kolor',kula(.012+r()*.013,1.2,.10,1,7),(r()-.5)*.30,D.y-D.wy+.205+.012,.10+r()*.20,r()*3,0,0,0xe4e0d2)});
      g.position.copy(n);g.rotation.y=k;scena.add(g);
      return{i,id,x:n.x,y:n.y,z:n.z,k,c,o,g,gl:0,pis:0}}).filter(Boolean);
    const mt=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:THREE.DoubleSide}),I=(g,n)=>{const m=new THREE.InstancedMesh(g,mt,n);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.count=0;scena.add(m);return m};
    M={cialo:I(CIALO(),G.length*2),skrz:I(SKRZ(),G.length*4),zloz:I(ZLOZ(),G.length*2),glowa:I(GLOWA(),G.length*4),dziob:I(DZIOB(),G.length*4)};M.cialo.castShadow=M.zloz.castShadow=true;
    G.forEach(g=>{g.par=[0,1].map(i=>({i,g,st:'lot',f:0,t:0,ph:i*2+g.i,k:g.k,x:g.x,y:g.y,z:g.z,m:1,zl:0,nowa:1}))})}
  /* lot: wylatuje prosto od ściany, krąży nad placem i wraca pod okap od przodu. Układ gniazda: u wzdłuż ściany, w od ściany */
  function plan(q){const r=()=>.8+L()*.4,A=(q.g.id==='pedro'?6.5:9.5)*r();Object.assign(q,{A,B:A*.34*(L()<.5?-1:1),r:min(2.6,A*.27)*r(),fi:(1+floor(L()*3))*2*PI,Tl:A*.46,h:.9+L()*1.6,f1:L()*6,f2:L()*6})}
  function polozenie(q,t){/* t w sekundach od startu; oddaje [u,y,w] albo null, gdy już wrócił */
    const {A,B,r,fi,Tl,h}=q,H=Tl/2,om=2*PI*abs(B)/Tl/r,Tk=fi/om,e=t<H?.5*pow(t/H,1.15):t<H+Tk?.5:.5+.5*(1-pow(max(0,1-(t-H-Tk)/(H*1.35)),1.35));if(t>=H+Tk+H*1.35)return null;
    let u=B*sin(2*PI*e)*sin(PI*e),wz=RG+.02+A*sin(PI*e),y=-.75*sin(3*PI*e)*(1-.4*sin(PI*e))+h*pow(sin(PI*e),2)+.35*sin(e*9+q.f1)*sin(PI*e);
    if(t>H&&t<H+Tk){const f=(t-H)*om,ob=pow(sin(PI*f/fi),2);u-=Math.sign(B)*r*sin(f)*(1+.25*ob*sin(f*.41+q.f1));wz+=r*(cos(f)-1)+ob*1.5*sin(f*.53+q.f2);y+=ob*(.9*sin(f*.7+q.f2)-.25)}
    return[u,y,wz]}
  const swiat=(g,u,y,wz)=>[g.x+cos(g.k)*u+sin(g.k)*wz,g.y+y,g.z-sin(g.k)*u+cos(g.k)*wz];
  function ruch(q,dt,et,D){const g=q.g,wys=et==='huevos';q.t+=dt;
    if(q.st==='lot'){if(q.nowa){plan(q);q.t=L()*9;q.nowa=0;q.nw=1}const a=polozenie(q,q.t);if(!a){q.st='brzeg';q.t=0;q.ile=et==='crias'?1.7+L()*1.4:et==='remont'?2.6+L()*2:1.2+L()*2;q.niesie=0;return ruch(q,0,et,D)}
      const [x,y,z]=swiat(g,...a);if(q.nw){[q.x,q.y,q.z]=[x,y,z];q.nw=0}const d=max(dt,.001),vx=(x-q.x)/d,vz=(z-q.z)/d,vy=(y-q.y)/d,v=hypot(vx,vz);if(dt>0&&v>.4){const dk=kat(atan2(vx,vz)-q.k),b=dk*lag(q.t<.5?14:9,dt);q.k+=b;q.om=mix(q.om||0,b/d,lag(5,dt))}
      q.bk=mix(q.bk||0,-kl(atan2(v*(q.om||0),9.8),-1.1,1.1),lag(7,dt));q.px=mix(q.px||0,-atan2(vy,max(v,2.5))*.8,lag(7,dt));[q.x,q.y,q.z]=[x,y,z];q.v=v;q.zl=mix(q.zl,0,lag(16,dt));
      /* macha, gdy się wznosi, startuje albo hamuje; resztę szybuje */q.m=mix(q.m,max(gl(-.2,1.4,vy),q.t<.7?1:0,v<4?1:0,gl(.45,.65,.5+.5*sin(q.t*1.7+q.f1))),lag(9,dt));q.ph+=dt*(30+q.m*14);
      q.blisko=a[2]<3.4&&q.t>q.Tl/2;return}
    /* na brzegu albo w środku gniazda */
    const wsr=q.st==='wsrodku',[x,y,z]=wsr?swiat(g,.012,-.052*SK+.012,.055):swiat(g,(q.i?-.075:.075),-.040*SK-.012,RG+.012);const kc=wsr?g.k+PI/2+(q.i?PI:0):g.k+PI-(q.i?-.25:.25);
    q.x=mix(q.x,x,lag(12,dt||.02));q.y=mix(q.y,y,lag(12,dt||.02));q.z=mix(q.z,z,lag(12,dt||.02));q.k+=kat(kc-q.k)*lag(10,dt);q.bk=mix(q.bk||0,0,lag(9,dt));q.px=mix(q.px||0,wsr?-.06:-.62,lag(9,dt));q.zl=mix(q.zl,1,lag(10,dt));q.m=0;q.v=0;q.blisko=!wsr;q.om=0;
    const drugi=g.par[1-q.i],siedzi=drugi.st==='wsrodku';
    if(D<.4){/* noc: jedna śpi w gnieździe (jeśli nie ma w nim dużych młodych), druga na brzegu */if(!wsr&&!siedzi&&et!=='crias'&&q.t>1)q.st='wsrodku';return}
    if(wsr){/* zmiana: wylatuje dopiero, gdy druga wróci */if(!wys?q.t>1+q.i:q.t>14&&drugi.st==='brzeg'){q.st='lot';q.t=0;plan(q)}return}
    if(q.t<(q.ile||2))return;if(wys&&!siedzi){q.st='wsrodku';q.t=0;return}if(wys&&siedzi&&q.t<(q.ile||2)+1.2)return;if(D<.75&&q.t<30&&q.i)return;q.st='lot';q.t=0;plan(q)}
  function pisk(d){const c=window.Glosnia?.ctx?.();if(!c||c.state!=='running'||cicho())return;const t=c.currentTime,v0=.010*pow(1-d/11,1.5);for(let i=0;i<9;i++){const o=c.createOscillator(),v=c.createGain(),u=t+.02+i*.085+L()*.03,f=4700+L()*900;o.frequency.setValueAtTime(f,u);o.frequency.exponentialRampToValueAtTime(f*.86,u+.05);v.gain.setValueAtTime(.0001,u);v.gain.exponentialRampToValueAtTime(v0*(.5+L()*.5),u+.012);v.gain.exponentialRampToValueAtTime(.0002,u+.055);o.connect(v).connect(c.destination);o.start(u);o.stop(u+.07)}}
  const mac=(x,y,z,rx,ry,rz,sc)=>m1.compose(p.set(x,y,z),q4.setFromEuler(eu.set(rx,ry,rz,'YXZ')),s.setScalar(sc));
  function tyk(dt,h,dz){if(!G){if(!DOMY.maria)return;buduj()}T+=dt;const D=gl(5.9,6.6,h)*gl(20.9,20.2,h);let nc=0,ns=0,nz=0,ng=0,nd=0;const od=g=>hypot(g.x-X.kam.position.x,g.z-X.kam.position.z);
    for(const g of G){const [et,r]=etap(g,dz),d=od(g);g.et=et;g.d=d;g.g.visible=d<75;const lad=g.et0!==undefined&&(abs(dz-g.dz)>0||abs(h-g.h)>1);g.dz=dz;g.h=h;if(lad||g.et0===undefined)for(const q of g.par){/* po śnie albo przy wejściu do gry każda jest tam, gdzie o tej porze powinna */q.st=D>.4&&!(et==='huevos'&&!q.i)?'lot':et!=='crias'&&!q.i?'wsrodku':'brzeg';q.nowa=q.st==='lot'?1:0;q.t=D>.4?0:9}g.et0=et;
      if(d>85)continue;const blisko=dt>0?dt:0;let karmi=0;
      for(const q of g.par){ruch(q,blisko,et,D);if(q.blisko&&D>.4)karmi=q;
        const sc=SK*(1+.5*gl(14,60,hypot(q.x-X.kam.position.x,q.y-X.kam.position.y,q.z-X.kam.position.z))),kiwa=q.st==='lot'?0:sin(T*2.1+g.i+q.i*2)>.93?.12:0;mac(q.x,q.y,q.z,(q.px||0)+kiwa,q.k,q.bk||0,sc);M.cialo.setMatrixAt(nc++,m1);
        if(q.zl>.5)M.zloz.setMatrixAt(nz++,m1);else for(const e of [-1,1]){const a=.08+q.m*.85*sin(q.ph)+(q.st==='lot'?0:.4);m2.makeRotationZ(e*a).setPosition(e*.016,.053,.022);m2.scale(p.set(e,1,1));m2.premultiply(m1);M.skrz.setMatrixAt(ns++,m2)}}
      if(et==='crias'){const n=3+(g.i*5+floor((dz+g.c)/CYKL))%2;g.pis=mix(g.pis,karmi?1:0,lag(karmi?7:2.2,dt));if(karmi&&!g.byl&&d<11)pisk(d);g.byl=!!karmi;
        for(let i=0;i<n;i++){const f=T*(1.1+i*.13)+i*2.7+g.i,wy=D<.3?0:max(g.pis,gl(.55,.9,sin(f*.6))*.45),u=(i-(n-1)/2)*.066,drz=g.pis*sin(T*31+i*2)*.0035;const [x,y,z]=swiat(g,u+(sin(f*.4)*.008),-.022*(1-wy)+.020*wy*(.6+.5*r)+drz,.080+.025*wy);
          const cel=karmi?atan2(karmi.x-x,karmi.z-z):g.k+.9*sin(f*.5);mac(x,y,z,-.75*g.pis,g.k+kat(cel-g.k)*(karmi?.75:1),drz*20,SK*(.72+.42*r));M.glowa.setMatrixAt(ng++,m1);
          if(g.pis>.12){m2.makeRotationX(1.05).setPosition(0,.004,.0195);m2.scale(p.setScalar(g.pis*(.92+.12*sin(T*23+i))));m2.premultiply(m1);M.dziob.setMatrixAt(nd++,m2)}}}else g.pis=0}
    for(const [n,k] of [['cialo',nc],['skrz',ns],['zloz',nz],['glowa',ng],['dziob',nd]]){M[n].count=k;M[n].visible=k>0;M[n].instanceMatrix.needsUpdate=true}}
  const W_={remont:[['Trae barro en el pico y arregla el nido.','Przynosi w dziobie błoto i naprawia gniazdo.']],huevos:[['Está sentada sobre los huevos. Se turnan.','Siedzi na jajkach. Zmieniają się.']],crias:[['Se oyen antes de verse: tienen hambre.','Najpierw je słychać, potem widać: są głodne.'],['Entra, da de comer y sale. Y otra vez.','Wlatuje, karmi, wylatuje. I od nowa.']],pusto:[['El nido está vacío. Ya vuelan todos.','Gniazdo jest puste. Wszystkie już latają.']]};
  const OD={maria:['Llegan en marzo, antes que el calor. Dicen que traen suerte, y yo no lo discuto.','Przylatują w marcu, przed upałem. Mówią, że przynoszą szczęście, a ja się nie spieram.'],luis:['Un día los conté: cuatrocientos viajes para dar de comer a cuatro hijos. Y nadie les pone nota.','Kiedyś policzyłem: czterysta lotów, żeby nakarmić czworo dzieci. I nikt nie stawia im ocen.'],luz:['Ensucian la pared, sí. La pared se limpia. Un verano sin golondrinas, no.','Brudzą ścianę, to prawda. Ścianę się myje. Lata bez jaskółek się nie naprawi.'],pedro:['La tabla la puse yo, debajo. El nido es suyo, pero la puerta es mía.','Tę deskę pod spodem przybiłem ja. Gniazdo jest ich, ale drzwi są moje.'],paco:['Se despiertan antes que yo. Y yo hago pan.','Wstają wcześniej niż ja. A ja piekę chleb.'],kram:['No pagan alquiler. Son las únicas en Lunares.','Czynszu nie płacą. Jako jedyne na Lunares.'],ines:['Vuelven de África y encuentran esta pared sin dirección ni sello. Deberían repartir ellas.','Wracają z Afryki i trafiają pod tę ścianę bez adresu i bez znaczka. To one powinny roznosić listy.'],duende:['Ellas hacen ruido por la mañana y yo por la noche. Nos entendemos.','One hałasują rano, a ja w nocy. Dogadujemy się.']};
  return{tyk,OD,
    oferty(daje,patrzy,of){if(!G)return;for(const g of G){if(g.d>9)continue;const a=patrzy(g.x+sin(g.k)*.1,g.y,g.z+cos(g.k)*.1,8.5,.26,[.25,.25,.30]);patrzy.p=[g.x+sin(g.k)*.2,g.y-(dotyk?.75:.48),g.z+cos(g.k)*.2];daje(a,()=>of('el nido','gniazdo','Mira el nido',()=>{const l=W_[g.et],n=(P.nid??={v:{},o:{}});n.v[g.id]=1;zapisz();poznaj(g.et==='crias'?'la cría':g.et==='huevos'?'incubar':'la golondrina',g.et==='crias'?'młode (zwierzęcia)':g.et==='huevos'?'wysiadywać (jajka)':'jaskółka',l[floor(T)%l.length])}))}},
    opcje(id){return P.nid?.v[id]&&!P.nid.o[id]&&OD[id]?[{es:'Hay un nido de golondrinas en tu casa.',pl:'Na Twoim domu jest gniazdo jaskółek.',f:()=>{P.nid.o[id]=1;zapisz();mow(id,...OD[id])}}]:[]},
    cele(){const l=[];if(!G)return l;for(const g of G){if(g.d>16)continue;l.push({es:'el nido',pl:'gniazdo',p:V(g.x+sin(g.k)*.09,g.y-.06,g.z+cos(g.k)*.09),r:.17,dal:16});if(g.et==='crias')l.push({es:'la cría',pl:'młode (zwierzęcia)',p:V(g.x+sin(g.k)*.09,g.y+.02,g.z+cos(g.k)*.09),r:.05,zyje:1,drobne:1,dal:8});if(g.o.tabla)l.push({es:'la tabla',pl:'deska',p:V(g.x+sin(g.k)*.13,g.y-.5,g.z+cos(g.k)*.13),r:.2,dal:9});
        const k=g.par.find(q=>q.st!=='lot')||g.par[0];l.push({es:'la golondrina',pl:'jaskółka',p:V(k.x,k.y+.07,k.z),r:.13,zyje:1,cienkie:1,dal:15});if(g.pis>.5)l.push({es:'dar de comer',pl:'karmić',zd:['La golondrina da de comer a sus crías.','Jaskółka karmi młode.'],p:V(g.x+sin(g.k)*.16,g.y+.03,g.z+cos(g.k)*.16),r:.10,zyje:1,czyn:1,dal:12});else if(g.et==='huevos'&&k.st==='wsrodku')l.push({es:'incubar',pl:'wysiadywać (jajka)',zd:['La golondrina está incubando los huevos.','Jaskółka wysiaduje jajka.'],p:V(k.x,k.y+.07,k.z),r:.10,zyje:1,czyn:1,dal:12})}return l},
    stan:()=>G?.map(g=>({id:g.id,x:g.x,y:g.y,z:g.z,k:g.k,et:g.et,pis:g.pis,par:g.par.map(q=>[q.st,+q.t.toFixed(1),+q.x.toFixed(2),+q.y.toFixed(2),+q.z.toFixed(2),+(q.v||0).toFixed(1)])}))}}
export const SLOWA_GNIAZD=()=>[['incubar','wysiadywać (jajka)'],['la cría','młode (zwierzęcia)']];
