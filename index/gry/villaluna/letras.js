/* Mieszkańcy grają ze sobą w układanie słów na rynku. Zasady i punkty są te same, co w grze z osobą grającą (litery.js), a na planszy leżą tylko słowa, które mają polskie znaczenie,
   więc można do stolika podejść, popatrzeć i kliknąć każde z nich. Całą partię da się policzyć z dnia i stolika, dlatego przez sieć idzie tylko numer ruchu (S.let) i wszyscy widzą to samo.
   Nic nie układa się samo: łapa bierze płytkę z podstawki, niesie ją na pole, a potem sięga do woreczka. Do pól po drugiej stronie nikt nie sięga: grający obraca planszę do siebie.
   Stoi tu: plansza, dwie podstawki i woreczek na każdym z dwóch stolików z litery.js. Kto i kiedy gra: letras-dane.js. */
import {graj} from './nagrania.js';
import * as X from './silnik.js';
import * as W from './swiat.js';
import {N,PKT,CELE,norm,ocen,ruchy,dobierz,dwujezyczny,rysujPlansze,rama,pole} from './litery.js';
import {GRACZE_L,ZLOTE,GADKI} from './litery-dane.js';
import {wspolne} from './stol.js';
import {stworzDymekSlowa} from './dymek-slowa.js';
import {partidas,GANA,KTO_GRA,los} from './letras-dane.js';
const {THREE,V,daj,grupa,klocek,toczony,kl,mix,scena,rng}=X,{sin,cos,PI,abs,max,min,hypot,atan2,exp,round}=Math,H_=80;
const gl=(a,b,x)=>{x=kl((x-a)/(b-a),0,1);return x*x*(3-2*x)},obr=(k,c)=>atan2(sin(c-k),cos(c-k));
const PL=.62,Y0=.77,YP=Y0+.018,HP=.0105,AP=.046,ROZ=.050,ZR=.487,KRZ=.86,SIEDZ=.485,WOR=[.507,0],RUCHOW=15;
const srP=i=>[(-.5+rama+(i%N+.5)*pole)*PL,(-.5+rama+((i/N|0)+.5)*pole)*PL];
/* miejsce na podstawce, od strony siedzącego: j od lewej do prawej */
const srR=(s,j)=>{const e=s?-1:1;return[e*(j-3)*ROZ,Y0+.028,e*(ZR-.003)]};
const SILA=[.45,.55,.62,.72,.8,.86];

/* ---------- jedna partia: ruchy po kolei, zawsze te same dla tego samego dnia i stolika ---------- */
let slow=null;
const slownik=()=>{if(slow)return slow;const dw=dwujezyczny(Object.values(window.SLOWKA||{}).flatMap((l,n)=>l.map(w=>[w[0],w[1],n]))),s=new Set([...dw.keys()].filter(k=>k.length>1)),z=[0,1,2,3,4,5].map(n=>[...dw].filter(([k,v])=>k.length>1&&k.length<9&&v[2]<=n).map(q=>q[0]));return slow={dw,s,z}};
const gry=new Map(),ILE={a:11,e:11,o:8,i:6,s:5,n:5,l:4,r:5,u:4,t:4,d:4,g:2,c:4,b:2,m:3,p:3,h:2,f:1,v:2,y:1,q:1,j:1,ñ:1,x:1,z:1};
function partia(e,st){const k=e.d+'|'+st+'|'+e.a+'|'+e.b;let g=gry.get(k);if(g)return g;const r=rng((los(k)*1e9|0)+7),w=Object.entries(ILE).flatMap(([l,n])=>Array(n).fill(l));for(let i=w.length-1;i>0;i--){const j=r()*(i+1)|0;[w[i],w[j]]=[w[j],w[i]]}
  const kto=[e.a,e.b],zl=kto.map(id=>(ZLOTE[id]||[]).map(z=>norm(z[0])).filter(z=>z.length<8));g={k,kto,r,w,zl,pl:Array(N*N).fill(''),st:[[],[]],p:[0,0],uz:[],ru:[]};for(const s of [0,1]){zlote(g,s);dobierz(g.st[s],w)}g.pocz=g.st.map(q=>[...q]);if(gry.size>7)gry.delete(gry.keys().next().value);gry.set(k,g);return g}
/* do podstawki trafiają czasem litery ulubionego słowa, żeby naprawdę padło */
function zlote(g,s){if(g.r()>.62)return;const l=g.zl[s].filter(z=>!g.uz.includes(z));if(!l.length)return;const z=l[g.r()*l.length|0],r=g.st[s].slice(),br=[...z].filter(c=>{const j=r.indexOf(c);if(j<0)return true;r.splice(j,1)});for(const c of br.slice(0,min(5,7-g.st[s].length))){const j=g.w.indexOf(c);if(j>=0)g.st[s].push(g.w.splice(j,1)[0])}}
function policz(g){const i=g.ru.length,s=i%2,id=g.kto[s],D=slownik(),byl=new Set(g.ru.map(m=>m.s)),bz=[...g.st[s]],l=ruchy(g.pl,g.st[s],D.z[GRACZE_L[id]??1],D.s,[],[]).filter(m=>!byl.has(m.s)&&m.uk.length>1);
  if(!l.length){const od=g.st[s].splice(0,min(4,g.w.length));g.w.unshift(...od);dobierz(g.st[s],g.w);g.ru.push({kto:s,pas:1,uk:[],bz,po:[...g.st[s]],p:[...g.p]});return}
  const zw=l.find(m=>g.zl[s].includes(m.s)),cel=l[0].pkt*SILA[GRACZE_L[id]??1];let m=zw;/* krótkie słówka tylko wtedy, gdy nic dłuższego się nie mieści */if(!m){const dl=l.filter(q=>q.s.length>3),k=(dl.length?dl:l).sort((a,b)=>abs(a.pkt-cel)-abs(b.pkt-cel)||(a.s<b.s?-1:1));m=k[g.r()*min(3,k.length)|0]}
  for(const u of m.uk){g.pl[u.i]=u.l;g.st[s].splice(g.st[s].indexOf(u.l),1)}g.p[s]+=m.pkt;if(zw)g.uz.push(m.s);zlote(g,s);dobierz(g.st[s],g.w);
  /* płytki kładzie się od początku słowa */
  g.ru.push({kto:s,s:m.s,pkt:m.pkt,uk:m.uk.slice().sort((a,b)=>a.i-b.i),zl:!!zw,slowa:m.slowa.map(q=>q.s),bz,po:[...g.st[s]],p:[...g.p]})}
const ruchN=(g,n)=>{while(g.ru.length<=n)policz(g);return g.ru[n]};
/* najpierw takie obrócenie planszy, przy którym do wszystkich pól jest blisko, a słowo stoi prosto */
function obrot(m,s,byl){let naj=9,o=byl;for(let r=0;r<4;r++){const c=[1,0,-1,0][r],d=[0,1,0,-1][r];let w=0;for(const u of m.uk){const [x,z]=srP(u.i),a=x*c+z*d,b=-x*d+z*c;w=max(w,hypot(a*.7,KRZ-(s?-b:b)))}w+=(r===(s?2:0)?0:r===(s?0:2)?.09:.05)+(r===byl?0:.03);if(w<naj-1e-6){naj=w;o=r}}return o}

export function stworzLetras(G){
  const {npc,ja,LUDZIE,corro,mow,poznaj,DZ}=G,S=()=>G.S(),st=[];let zeg=0,co=0;const siadl={};
  const klucz=e=>e?e.d+'|'+e.a+'|'+e.b:'';
  /* ---------- co leży na stoliku ---------- */
  function zbuduj(){const T=G.stoly();if(!T.length)return;const A=wspolne(),plt=document.createElement('canvas');plt.width=plt.height=1100;const pt=new THREE.CanvasTexture(plt);pt.colorSpace=THREE.SRGBColorSpace;pt.anisotropy=8;const ry=()=>{rysujPlansze(plt,Array(N*N).fill(''));pt.needsUpdate=true};ry();document.fonts?.ready.then(ry);
    const matP=A.mat.zw.clone();matP.color.set(0xfff6e2);matP.emissive.set(0xfff0d0);matP.emissiveMap=matP.map;matP.emissiveIntensity=.10;
    T.forEach((t,n)=>{const g=new THREE.Group();g.position.set(t.x,t.y0,t.z);g.rotation.y=t.k;scena.add(g);
      const stale=grupa(()=>{/* podstawki: listwa z przodu, wyższa ścianka od strony rywala */for(const e of [1,-1])X.w(X.macierz(0,Y0,e*ZR,e>0?0:PI),()=>{daj('drewno',klocek(.376,.010,.060),0,.005,0,0,0,0,0x7a4c2c);daj('drewno',klocek(.376,.050,.009),0,.030,-.019,0,-.35,0,0x8f5d38);daj('drewno',klocek(.376,.014,.008),0,.015,.024,0,0,0,0x8f5d38)});
        /* płócienny woreczek na litery */daj('kolor',toczony([[0,0],[.030,.001],[.044,.012],[.050,.030],[.046,.050],[.034,.064],[.026,.070],[.031,.080],[.038,.088],[.030,.089],[.020,.076]],18),WOR[0],Y0,WOR[1],.4,0,0,0xcdb48c);daj('kolor',new THREE.TorusGeometry(.0285,.0030,6,20).rotateX(PI/2),WOR[0],Y0+.070,WOR[1],0,0,0,0xb5483a)});g.add(stale);
      const pl=new THREE.Group();pl.add(grupa(()=>{daj('drewno',klocek(PL+.012,.018,PL+.012),0,.009,0,0,0,0,0x6d4326)}));const lico=new THREE.Mesh(new THREE.PlaneGeometry(PL,PL).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:pt,roughness:.8,color:0xb3a48e}));lico.position.y=.0186;lico.receiveShadow=true;pl.add(lico);pl.position.y=Y0;g.add(pl);
      const M=()=>{const m=new THREE.Mesh(new THREE.BufferGeometry(),matP);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;return m},kaf=M(),pod=M(),reka=M();pl.add(kaf);g.add(pod,reka);reka.visible=false;
      st.push({t,n,g,pl,kaf,pod,reka,k:null,ile:0,lit:[],rek:[Array(7).fill(''),Array(7).fill('')],rot:0,kat:0,ak:null,po:0,rl:'',br:1})})}
  /* lekka płytka: klocek z literą na wierzchu; wszystkie leżące razem to jedna siatka */
  const KL=new THREE.BoxGeometry(AP,HP,AP),IDX=KL.index.array,AB='abcdefghijklmnopqrstuvwxyzñ';
  function siatka(m,l){const n=l.length,p=new Float32Array(n*72),no=new Float32Array(n*72),uv=new Float32Array(n*48),ix=new Uint16Array(n*36),q=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,'YXZ'),a=V(),b=V(),P=KL.attributes.position,Q=KL.attributes.normal,U=KL.attributes.uv;
    l.forEach((f,i)=>{q.setFromEuler(e.set(f.rx||0,f.ry||0,0));const L=AB.indexOf(f.l);for(let j=0;j<24;j++){a.fromBufferAttribute(P,j).applyQuaternion(q);b.fromBufferAttribute(Q,j).applyQuaternion(q);const o=(i*24+j)*3,w=(i*24+j)*2;p[o]=a.x+f.x;p[o+1]=a.y+f.y;p[o+2]=a.z+f.z;no[o]=b.x;no[o+1]=b.y;no[o+2]=b.z;if(j>=8&&j<12){uv[w]=(L%7+.03+U.getX(j)*.94)/7;uv[w+1]=1-((L/7|0)+.97-U.getY(j)*.94)/5}else{uv[w]=1/7;uv[w+1]=.1}}for(let j=0;j<36;j++)ix[i*36+j]=IDX[j]+i*24});
    m.geometry.dispose();const g=m.geometry=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(no,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(new THREE.BufferAttribute(ix,1));m.visible=n>0}
  /* płytki leżą odrobinę krzywo, każda po swojemu */
  const krzywo=i=>(los('k',i)-.5)*.10;
  function rysuj(T){const l=[];T.lit.forEach((c,i)=>{if(!c)return;const [x,z]=srP(i);l.push({l:c,x,y:.0186+HP/2,z,ry:krzywo(i)})});siatka(T.kaf,l);T.br=0}
  function rysujPod(T){const l=[];for(const s of [0,1])T.rek[s].forEach((c,j)=>{if(!c)return;const [x,y,z]=srR(s,j);l.push({l:c,x,y,z,ry:s?PI:0,rx:1.18})});siatka(T.pod,l)}
  /* ustawia stolik od razu na dany ruch, bez pokazywania: po wczytaniu gry i z daleka */
  function skocz(T,e){const g=partia(e,T.n);T.k=klucz(e);T.lit=Array(N*N).fill('');T.rek=g.pocz.map(q=>rozloz(q));T.rot=0;for(let i=0;i<e.n;i++){const m=ruchN(g,i);for(const u of m.uk)T.lit[u.i]=u.l;T.rek[m.kto]=rozloz(m.po);if(!m.pas)T.rot=obrot(m,m.kto,T.rot)}T.kat=T.rot*PI/2;T.ile=e.n;T.ak=null;T.po=0;T.reka.visible=false;rysuj(T);rysujPod(T)}
  const rozloz=l=>[...l,...Array(7)].slice(0,7).map(c=>c||'');

  /* ---------- ruch rozpisany na kolejne czynności łapy ---------- */
  function ulozRuch(T,g,m){const o=[],s=m.kto,D=(f,d,x={})=>o.push({f,d,s,...x});if(m.pas){D('mowi',1.1,{pas:1});D('worek',.8);D('dobiera',1.6,{po:m.po,od:1});return o}
    const r=obrot(m,s,T.rot);if(r!==T.rot)D('chwyta',.5),D('obraca',1.05,{od:T.rot*PI/2,o:obr(T.rot*PI/2,r*PI/2),r});const rek=[...T.rek[s]];for(const u of m.uk){const j=rek.indexOf(u.l);rek[j]='';const [x,z]=srP(u.i),k=r*PI/2,a=x*cos(k)+z*sin(k);/* własne „w prawo” siedzącego */const pr=(s?-a:a)>.02||abs(a)<=.02&&j>=3?1:0;D('bierze',.46,{j,u,h:pr});D('niesie',.62,{j,u,h:pr});D('kladzie',.20,{j,u,h:pr})}
    D('mowi',.7,{m});D('worek',.8);D('dobiera',.5+.22*m.uk.length,{po:m.po});return o}
  function ulozStart(T,g){const o=[],stare=T.lit.some(c=>c);if(stare)o.push({f:'zgarnia',d:3.0,s:0});for(const s of [1,0])o.push({f:'worek',d:.8,s},{f:'dobiera',d:2.0,s,po:g.pocz[s],od:1});return o}
  const suma=l=>l.reduce((a,c)=>a+c.d,0);
  const siedzi=id=>{const q=npc[id];return!!siadl[id]&&!!q.siad&&!q.wraca},razem=e=>siedzi(e.a)&&siedzi(e.b),wRozm=e=>corro.uczestnicy(e.a).length+corro.uczestnicy(e.b).length>0;
  const Duza=t=>t[0].toUpperCase()+t.slice(1),czyste=es=>es.replace(/^(el|la|los|las) /,''),znaczy=s=>slownik().dw.get(s)||[s,'',0];
  const dl=es=>max(2.1,1+es.length*.072);
  function mowi(id,es,pl,g){G.charla().powiedz(id,es,pl,dl(es),g)}
  /* co mówi po ułożeniu: swoje ulubione zdanie z tym słowem albo samo słowo */
  function poRuchu(T,e,m){const id=[e.a,e.b][m.kto];if(m.pas)return mowi(id,...GADKI.pas[1],'wzrusz');if(m.zl){const z=ZLOTE[id].find(q=>norm(q[0])===m.s);if(z)return mowi(id,z[2],z[3],'dlon')}const w=znaczy(m.s),te=los(T.k,T.ile,'t')<.3;mowi(id,Duza(czyste(w[0]))+'.'+(te?' Te toca.':''),w[1]+(te?'. Twoja kolej.':''),'')}
  function reakcja(T,e,m){const id=[e.b,e.a][m.kto];if(m.pas||m.zl||(m.pkt<13&&los(T.k,T.ile,'r')>.16))return;const l=GADKI.twoj[los(T.k,T.ile,'q')*GADKI.twoj.length|0];mowi(id,...l,m.pkt>15?'tak':'nie')}
  function koncz(T,e,g){const m=ruchN(g,max(0,e.n-1)),w=m.p[0]===m.p[1]?-1:m.p[0]>m.p[1]?0:1;if(w<0)return;const kto=[e.a,e.b],i=los(T.k,'kon')<.5?0:1;if(los(T.k,'kto')<.5)mowi(kto[w],...GADKI.wygr[i],'obie');else mowi(kto[1-w],...GADKI.przegr[1],'wzrusz')}

  /* ---------- plan dnia ---------- */
  const krzeslo=(T,s)=>{const e=s?-1:1,{x,z,k}=T.t,m=(a,b)=>({x:x+a*cos(k)+b*sin(k),z:z-a*sin(k)+b*cos(k)});return{...m(0,e*KRZ),k:k+(s?0:PI),bok:m(.72,e*(KRZ+.10)),kb:k-PI/2}};
  const poszedl={};
  function plan(id,C){if(!st.length)return null;for(const q of partidas(C.dz)){if(id!==q.a&&id!==q.b||C.h>=q.h1-.15)continue;const T=st[q.st];if(!T)continue;const c=krzeslo(T,id===q.a?0:1),p=npc[id],k=C.dz+id,d=hypot(p.x-c.bok.x,p.z-c.bok.z);if(C.proba?C.h<q.h0-.1:poszedl[id]!==k&&C.h<q.h0-.06-d*1.35/(1.45*H_))continue;if(!C.proba)poszedl[id]=k;return{...c.bok,k:c.kb,pilne:1,dokl:1}}return null}
  /* siadanie i wstawanie: bokiem na krzesło, tą samą drogą z powrotem */
  function sadzaj(){const {dz,h}=S(),l=partidas(dz);for(const q of l)if(h<q.h1-.15&&h>q.h0-.4)for(const [s,id] of [[0,q.a],[1,q.b]]){const p=npc[id],T=st[q.st];if(siadl[id]||!T||poszedl[id]!==dz+id||G.cel(id)||p.cel||p.siadQ||p.iz||p.tr||p.zaj||corro.uczestnicy(id).length)continue;const c=krzeslo(T,s);if(hypot(p.x-c.bok.x,p.z-c.bok.z)>.45)continue;
        siadl[id]=q;G.stop(p);p.dom={x:p.x,z:p.z,y:p.y,k:p.k};p.podl=W.grunt(c.x,c.z);p.siad=0;p.siadQ={x:c.x,z:c.z};p.cel={x:c.x,z:c.z,k:c.k,y:p.podl+SIEDZ-.085*p.h}}
    for(const id in siadl){const q=siadl[id],T=st[q.st];if(!l.includes(q)||G.cel(id)||h>=q.h1&&!T.ak&&!corro.uczestnicy(id).length||h>q.h1+.4||h<q.h0-.5){delete siadl[id];const p=npc[id];p.pochL=0;G.wstan(id)}}}

  /* ---------- przebieg ---------- */
  function tyk(dt){if(!st.length){zbuduj();if(!st.length)return}zeg+=dt;const {dz,h}=S(),l=partidas(dz);sadzaj();dymek?.tyk(dt,ja,1);
    for(const T of st){let e=(S().let||{})[T.n];if(!e)e={d:-1-T.n,a:T.n?'maria':'ines',b:T.n?'paco':'luis',n:8};const q=l.find(q=>q.st===T.n&&h>=q.h0-.3&&h<q.h1);
      /* gospodarz zaczyna partię i kolejne ruchy, kiedy oboje siedzą i nikt z nimi nie rozmawia */
      if(!G.gosc()&&q&&razem(q)&&!T.ak){const swoja=e.d===dz&&e.a===q.a;if(!swoja){if(T.po>1.2){S().let={...S().let,[T.n]:e={d:dz,a:q.a,b:q.b,n:0}};G.rozglos()}}else if(e.n===T.ile&&T.k===klucz(e)&&e.n<RUCHOW&&!wRozm(q)&&h<q.h1-.24&&T.po>2.6+los(T.k,e.n)*3.4){S().let={...S().let,[T.n]:e={...e,n:e.n+1}};G.rozglos()}}
      if(T.k!==klucz(e)){if(T.k===null||e.n>0||!razem(e)){if(T.k===null&&co++%3)continue;skocz(T,e);continue}const g=partia(e,T.n);T.k=klucz(e);T.ile=0;T.rot2=0;T.ak={l:ulozStart(T,g),i:0,t:0,start:1};T.stare=T.lit.map((c,i)=>{if(!c)return null;const [x,z]=srP(i),k=T.kat;return{l:c,x:x*cos(k)+z*sin(k),z:-x*sin(k)+z*cos(k),ry:krzywo(i)+k}}).filter(Boolean)}
      else if(!T.ak&&e.n>T.ile){if(e.n===T.ile+1&&razem(e)){const g=partia(e,T.n),m=ruchN(g,T.ile);T.ak={l:ulozRuch(T,g,m),i:0,t:0,m}}else{skocz(T,e);continue}}else if(e.n<T.ile){skocz(T,e);continue}
      T.po+=dt;if(T.ak)dalej(T,e,dt);
      if(q&&T.k===klucz(e)&&!T.ak&&T.kon!==T.k&&h>=q.h1-.16&&razem(q)&&e.n>1&&T.po>1.4&&!wRozm(q)){T.kon=T.k;koncz(T,e,partia(e,T.n))}
      if(!T.ak&&T.rek_)T.rek_=null}}
  const slyszy=T=>max(0,1-hypot(T.t.x-ja.x,T.t.z-ja.z)/9);
  const stuk=(T,co,g,o)=>{const s=slyszy(T);if(s>.05&&!ja.jask)graj(co,g*s,o)};
  function dalej(T,e,dt){const A=T.ak,c=A.l[A.i];if(!c){T.ak=null;T.po=0;T.reka.visible=false;if(!A.start){T.ile++;if(A.m)reakcja(T,e,A.m)}return}A.t+=dt;const u=kl(A.t/c.d,0,1);
    if(!c.byl){c.byl=1;if(c.f==='mowi'&&A.m)poRuchu(T,e,A.m);if(c.f==='worek')stuk(T,'szelest',.08);if(c.f==='obraca')stuk(T,'krokZ',.05,{v:.7});if(c.f==='zgarnia')stuk(T,'szelest',.09)}
    if(c.f==='obraca')T.kat=c.od+c.o*gl(0,1,u);
    if(c.f==='bierze'&&u>=1){T.rek[c.s][c.j]='';rysujPod(T);T.reka.visible=true;siatka(T.reka,[{l:c.u.l,x:0,y:0,z:0}])}
    if(c.f==='kladzie'&&u>=1){T.lit[c.u.i]=c.u.l;rysuj(T);T.reka.visible=false;stuk(T,'stuk',.12,{v:1.7,dl:.12})}
    if(c.f==='zgarnia'){/* łapa zsuwa wszystko do woreczka: płytki jadą przed nią */const f=mix(1.05,0,gl(.10,.92,u)),l=[];for(const p of T.stare){const dx=p.x-WOR[0],dz=p.z-WOR[1],r=hypot(dx,dz),n=min(r,f);if(n<.055)continue;l.push({...p,x:WOR[0]+dx/r*n,z:WOR[1]+dz/r*n,y:.0186+HP/2+(n<r?.4*HP:0)})}T.pl.rotation.y=T.kat=T.rot=0;siatka(T.kaf,l);if(u>=1){T.lit=Array(N*N).fill('');rysuj(T)}}
    if(c.f==='dobiera'){const R=T.rek[c.s];c.bylo??=c.od?Array(7).fill(''):[...R];c.nowe??=(()=>{const z=[...c.po];for(const x of c.bylo)if(x){const j=z.indexOf(x);if(j>=0)z.splice(j,1)}return z})();const wol=c.bylo.map((x,j)=>x?-1:j).filter(j=>j>=0),n=min(wol.length,c.nowe.length),k=round(gl(.18,.95,u)*n);if(c.k!==k){c.k=k;const r=[...c.bylo];for(let i=0;i<k;i++)r[wol[i]]=c.nowe[i];T.rek[c.s]=r;rysujPod(T);if(k)stuk(T,'stuk',.07,{v:1.9,dl:.10})}c.wol=wol}
    if(u>=1){A.i++;A.t=0;if(c.f==='obraca'){T.rot=c.r;T.kat=c.r*PI/2}}}

  /* ---------- łapy, pochylenie, wzrok ---------- */
  const _c=V(),_s=V(),_w=V(),stolikSwiat=(T,x,y,z,o)=>{const k=T.t.k;return o.set(T.t.x+x*cos(k)+z*sin(k),T.t.y0+y,T.t.z-x*sin(k)+z*cos(k))};
  const naPlanszy=(T,x,y,z,o)=>{const k=T.kat;return stolikSwiat(T,x*cos(k)+z*sin(k),y,-x*sin(k)+z*cos(k),o)};
  /* gdzie jest teraz łapa: punkt w świecie i która (0 prawa strona obrazu, 1 lewa) */
  function celLapy(T,s,o){const A=T.ak,c=A?.l[A.i];if(!c||c.s!==s)return-1;const u=kl(A.t/c.d,0,1),strona=(x)=>((s?-x:x)>0)?1:0,W_=(o2)=>stolikSwiat(T,WOR[0],Y0+.13,WOR[1],o2);
    switch(c.f){
      case'chwyta':case'obraca':{/* za róg planszy, bliższy na początku ruchu */const e=s?-1:1,o0=A.l.find(q=>q.f==='obraca'),d=(o0.o>0?1:-1)*e,k0=atan2(e*-d*.30,e*.30)+(c.f==='obraca'?c.o*gl(0,1,u):0);stolikSwiat(T,sin(k0)*.40,Y0+.035,cos(k0)*.40,o);if(c.f==='chwyta')o.y+=.10*(1-gl(.5,1,u));return abs(o0.o)>2?-2:strona(-d*e)}
      case'bierze':{const [x,y,z]=srR(s,c.j);stolikSwiat(T,x,y+.035+.07*(1-gl(.3,1,u)),z,o);return c.h}
      case'niesie':{const [x,y,z]=srR(s,c.j),[a,b]=srP(c.u.i),w=gl(0,1,u);stolikSwiat(T,x,y+.035,z,_w);naPlanszy(T,a,YP+.045,b,o);o.lerpVectors(_w,o.clone(),w);o.y+=.09*sin(w*PI);return c.h}
      case'kladzie':{const [a,b]=srP(c.u.i);naPlanszy(T,a,YP+.045-.020*gl(0,.7,u),b,o);return c.h}
      case'worek':W_(o);o.y+=.10*(1-gl(0,.5,u))-.055*gl(.35,.75,u);return strona(1);
      case'dobiera':{const l=c.wol?.length?c.wol:[3],[x,y,z]=srR(s,mix(l[0],l.at(-1),gl(.18,.95,u)));W_(_w);stolikSwiat(T,x,y+.045,z,o);const w=gl(0,.22,u);o.lerpVectors(_w,o.clone(),w);o.y+=.06*sin(w*PI);return strona(1)}
      case'zgarnia':{const f=mix(1.0,.05,gl(.10,.92,u)),a=PI/2+.42*sin(u*PI*4)*(1-u);stolikSwiat(T,WOR[0]-f*sin(a)*.86,YP+.05,WOR[1]+f*cos(a)*.5,o);return strona(1)}}
    return-1}
  function lapy(id,q,t,dt){const Q=siadl[id];if(!Q)return;const T=st[Q.st],C=q.b?.chw;if(!C||!T||!q.jest||!q.siad){q.pochL=0;return}const s=id===Q.a?0:1,m=q.b.m,h=q.h/q.s,n=celLapy(T,s,_c),rozm=corro.uczestnicy(id).length>0,L=q.LT??={p:V(),w:0,h:0};
    q.robi={v:['jugar a las letras','grać w litery'],zd:[`${LUDZIE[id].i} está jugando a las letras.`,`${LUDZIE[id].i} układa słowa z liter.`]};
    /* płytkę trzyma się końcem łapy, więc sama łapa zostaje odrobinę bliżej */const nios=n>=0&&/^(bierze|niesie|kladzie)$/.test(T.ak.l[T.ak.i].f);if(nios){(T.kp??=V()).copy(_c);const a=_c.x-q.x,b=_c.z-q.z,l=hypot(a,b)||1;_c.x-=a/l*.105;_c.z-=b/l*.105;_c.y+=.006}
    const f=[sin(q.k),cos(q.k)],kon=atan2(sin(q.k-T.t.k),cos(q.k-T.t.k));if(abs(kon-(s?0:PI))>.5&&abs(kon+(s?0:PI))>.5)return;
    /* ile się pochylić, żeby naprawdę dosięgnąć */let po=.10,un=0;const tr=n===-2,ind=tr?(sin(T.kat)>=0?1:0):n;if(n!==-1&&q.b.rece){const i=ind,r=q.b.rece[i],Z=(r.L||.28)*1.34*q.s,sx=r.S.x*q.s,sy=r.S.y*q.s,sz=r.S.z*q.s;for(let a=.06;a<=.86;a+=.04){un=.15*gl(.45,.86,a);const d=sy*sin(a)+sz*cos(a)+un,y=q.y+sy*cos(a)-sz*sin(a),px=q.x+f[0]*d+f[1]*sx,pz=q.z+f[1]*d-f[0]*sx;po=a;if(hypot(px-_c.x,y-_c.y,pz-_c.z)<Z)break}}
    q.pochL=mix(q.pochL||0,po,1-exp(-dt*5.5));q.unL=mix(q.unL||0,n===-1?0:un,1-exp(-dt*5.5));m.rotation.x+=q.pochL;m.position.x+=f[0]*q.unL;m.position.z+=f[1]*q.unL;m.position.y+=q.unL*.25;m.updateMatrixWorld();
    if(q.b.spojrz&&!rozm)q.b.spojrz(q.gy||0,kl((q.gx||0)+q.pochL*.75,-.9,.6),max(q.gw||0,.5));
    /* druga łapa leży przy podstawce, a kto myśli, drapie się po brodzie */const Y=(T.t.y0+Y0+.03-q.y)/q.s,z0=(KRZ-ZR-.02)/q.s,mysl=n===-1&&!T.ak&&!rozm&&T.ile%2===s&&(t*.13+q.f)%1<.6;
    for(const i of [0,1]){const e=i?-1:1;let w=.95;if(n!==-1&&(i===ind)){_s.copy(_c);m.worldToLocal(_s);if(!(L.w>.5&&L.h===i))L.p.copy(C[i].w>.4?C[i].p:_s);L.p.lerp(_s,1-exp(-dt*26));L.h=i;L.w=1;C[i].p.copy(L.p);C[i].w=1;continue}
      if(i===1&&mysl)_s.set(-.05*h,.60*h+.012*sin(t*5),.27*h);else _s.set(e*.235*h,Y*cos(q.pochL),z0*.92);if(C[i].w>.3)C[i].p.lerp(_s,1-exp(-dt*9));else C[i].p.copy(_s);C[i].w=max(C[i].w,w)}
    if(n===-1)L.w=0;
    /* płytka naprawdę w łapie */if(T.reka.visible&&nios){const c=T.ak.l[T.ak.i];{T.g.worldToLocal(_w.copy(T.kp));_w.y-=.022;T.reka.position.copy(_w);const u=c.f==='niesie'?gl(0,1,kl(T.ak.t/c.d,0,1)):c.f==='kladzie'?1:0;T.reka.rotation.set(mix(1.18,0,u)*(s?1:1),(s?PI:0)*(1-u)+u*(T.kat+krzywo(c.u.i)),0,'YXZ')}}}
  function oczy(id){const Q=siadl[id];if(!Q||!npc[id].siad)return null;const T=st[Q.st],s=id===Q.a?0:1,o=npc[id===Q.a?Q.b:Q.a],swoja=T.ak?T.ak.l[T.ak.i]?.s===s:T.ile%2===s,p=stolikSwiat(T,0,Y0,swoja?(s?-.2:.2):0,V());return{p,ja:false,s:0,na:swoja?4:2.4,poza:swoja?.6:1.4,w:swoja?[[(Math.random()-.5)*.3,-.75]]:[[0,-.05+(o.y+o.h-npc[id].y-npc[id].h)*.4]]}}
  /* ---------- słowa na planszy ---------- */
  const _o=V(),_d=V();
  function podWzrokiem(T){const {o,d}=G.promien(),k=-(T.t.k+T.kat);const y=T.t.y0+YP+HP;if(d.y>-.03)return null;const t=(y-o.y)/d.y;if(t<0||t>5)return null;const a=o.x+d.x*t-T.t.x,b=o.z+d.z*t-T.t.z,x=a*cos(k)+b*sin(k),z=-a*sin(k)+b*cos(k),c=Math.floor((x/PL+.5-rama)/pole),r=Math.floor((z/PL+.5-rama)/pole);if(c<0||r<0||c>=N||r>=N)return null;const i=r*N+c;if(!T.lit[i])return null;
    const ciag=p=>{let v=p?r:c;const id=t=>p?t*N+c:r*N+t;while(v>0&&T.lit[id(v-1)])v--;let w='',od=v;for(;v<N&&T.lit[id(v)];v++)w+=T.lit[id(v)];return{w,p:[od,v-1].map(id).map(srP).reduce((a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2])}},l=[ciag(0),ciag(1)].filter(q=>q.w.length>1&&slownik().s.has(q.w)).sort((a,b)=>b.w.length-a.w.length)[0];return l?{l:l.w,sr:naPlanszy(T,...[l.p[0],YP+.03,l.p[1]],V()),x:o.x+d.x*t,y,z:o.z+d.z*t}:null}
  /* kliknięte słowo tłumaczy się w dymku tuż nad nim, tak samo jak na tablicach */
  let dymek=null;
  function oferty(daje,patrzy,of){for(const T of st){if(hypot(T.t.x-ja.x,T.t.z-ja.z)>3.1)continue;const w=podWzrokiem(T);if(!w)continue;const [es,pl]=znaczy(w.l),d=dymek?.stan();daje(patrzy(w.x,w.y,w.z,3.4,.4,[.3,.3,.4])*1.35,()=>of(es,pl,d?.es===es&&!d.gasnie?'Cerrar':'Lee',()=>{dymek??=stworzDymekSlowa(G.scenaKart());const p=w.sr;dymek.pokaz(es,pl,p,atan2(ja.x-p.x,ja.z-p.z),hypot(p.x-ja.x,p.z-ja.z),ja);poznaj(es,pl,null);if(!G.Lektor().trwa())G.Lektor().mow(es)}))}}
  function opcje(id){const Q=siadl[id];if(Q){const T=st[Q.st],e=(S().let||{})[T.n];if(!e||e.n<1||T.k!==klucz(e)||!GANA[id])return[];const p=ruchN(partia(e,T.n),e.n-1).p,s=id===e.a?0:1,d=p[s]-p[1-s];let w=GANA[id][d>0?0:d<0?1:2];if(id==='luis'&&e.a!=='ines'&&d>0)w=['Yo, por ahora. Pero Luz juega sin prisa.','Ja, na razie. Ale Luz gra bez pośpiechu.'];return[{es:'¿Quién va ganando?',pl:'Kto wygrywa?',f:()=>mow(id,w[0],w[1])}]}
    return id==='pedro'||id==='kram'?[{es:'¿Quién juega a las letras en la plaza?',pl:'Kto gra w litery na rynku?',f:()=>mow(id,...KTO_GRA[id==='pedro'?0:1])}]:[]}
  return{plan,tyk,lapy,oczy,oferty,opcje,gra:id=>!!siadl[id],zajety:n=>Object.values(siadl).some(q=>q.st===n),stan:()=>({st,siadl}),partia,ruchN,partidas}
}
export const SLOWA_LETRAS=()=>[...Object.values(GANA).flat(),...KTO_GRA].map(z=>z[0]);
