/* Dom numer 10 nad skarpą: mieszkają w nim Salvador, Nuria i Quique (los Palomeros) i odnawiają go na oczach całej wsi.
   Tu jest bryła domu, izba, podwórko i gołębnik. Co z remontu już widać, ustawia OBRA.ustaw(dzień); kto i kiedy przy nim pracuje: palomeros.js.
   Działka i podwórko: cuesta-uklad.js. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {siedzisko} from './asiento.js';
import {izba,U,PRACA,NARZ,skrzydloD,DOMY as IZBY} from './izby.js';
import {kij,obrecz,MIEJSCE} from './obejscia.js';
import {DOMY as DZIALKI,PODW} from './cuesta-uklad.js';
import {mur,glaz,ciosany,kam} from './cuesta.js';
import {RODZINA,DOMOWNICY} from './familia.js';
const {THREE,V,w,tu,macierz,grupa,daj,klocek,decha,walec,toczony,rng,mix,okno,cienPod,domy,pek,korona,H}=X,{sin,cos,PI,abs,min,max,hypot,atan2,round,ceil}=Math;
const {mu,bl,na,odc,polka,obraz,lampaW,swieca,krz,stolik,buty,kubek,ksiazkaG,kul,D_}=NARZ,S=(...a)=>NARZ.S(...a),r=rng(1983),K=(...c)=>c[r()*c.length|0],kl=(x,a=0,b=1)=>max(a,min(b,x));
const T=.26,WY=2.74,WZN=1.36,WAPNO=0xfbf6ea,STARY=0xd8c8a4,NOWE=[0xc09a66,0xb98d5a,0xc7a474],NIEB=0x4f8296;
const d=DZIALKI.find(q=>q.n==='palomar');
export const DOM_P=d&&{...d,wy:WY,dx:1.15,m:macierz(d.x,d.y,d.z,d.k)};
/* z układu domu do świata: x w prawo (patrząc od środka na drzwi), z w stronę morza */
export const pod=(x,z)=>{const p=V(x,0,z).applyMatrix4(DOM_P.m);return[p.x,p.z]};
export const naPodw=(x,z,k)=>{const [a,b]=pod(x,z);return{x:a,z:b,k:DOM_P.k+k}};
const cegla=()=>new THREE.Color(K(0xc4643f,0xb85838,0xcf7449,0xa94f34)).multiplyScalar(.85+r()*.25);
const rynna=(l=.46)=>new THREE.CylinderGeometry(.115,.13,l,9,1,false,-PI/2,PI).rotateX(-PI/2);
/* mur z kamienia, od środka bielony; strop to zwykły tynk */
const mury=(a,b,c,x,y0,z)=>{if(a>1&&c>1){daj('mur',klocek(a,b,c,.8),x,y0+b/2+.012,z);daj('tynk',klocek(a-2*T+.02,.03,c-2*T+.02),x,y0+.005,z,0,0,0,0xf4ecda);return}const bok=a<c,s=Math.sign(bok?x:z)||1,g=.03;
  if(bok){daj('mur',klocek(T-g,b,c,.8),x+s*g/2,y0+b/2,z);daj('tynk',klocek(g,b,c),x-s*(T-g)/2,y0+b/2,z,0,0,0,0xf4ecda)}else{daj('mur',klocek(a,b,T-g,.8),x,y0+b/2,z+s*g/2);daj('tynk',klocek(a,b,g),x,y0+b/2,z-s*(T-g)/2,0,0,0,0xf4ecda)}};
/* tynk na zewnątrz ściany długiej na L, wysokiej na h0 z lewej i h1 z prawej; dz: otwory [środek, szerokość, dół, góra]; strzep: stary, trzyma się już tylko dołem */
function lico(L,h0,h1,dz,strzep){const s=new THREE.Shape(),gora=x=>mix(h0,h1,x/L+.5);s.moveTo(-L/2,-.32);s.lineTo(L/2,-.32);
  if(!strzep){s.lineTo(L/2,h1);s.lineTo(-L/2,h0)}else{const n=round(L/.12),f=r()*6;for(let i=n;i>=0;i--){const x=-L/2+L*i/n,h=gora(x);let y=max(.05,h*(.62-.20*sin(x*1.7+f)-.09*sin(x*5.1+f*2))-r()*.10);for(const [q,w_,,b] of dz){const e=abs(x-q)-w_/2;if(e<.18)y=min(h-.03,max(y,b+.08+.05*sin(x*9)))}s.lineTo(x,y)}}s.closePath();
  for(const [x,sz,a,b] of dz){const p=new THREE.Path();p.moveTo(x-sz/2,a);p.lineTo(x-sz/2,b);p.lineTo(x+sz/2,b);p.lineTo(x+sz/2,a);p.closePath();s.holes.push(p)}
  const g=new THREE.ExtrudeGeometry(s,{depth:.026,bevelEnabled:false}),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*.42,u.getY(i)*.42);return g}
/* płachta: płótno zwisa między tym, na czym leży */
const plachta=(a,b,zw,k)=>{const n=10,g=new THREE.PlaneGeometry(a,b,n,n).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/a*2,v=p.getZ(i)/b*2;p.setY(i,-zw*(1-u*u)*(1-v*v)-.04*sin(u*7)*(1-abs(v))+.02*sin(v*9+u*3))}g.computeVertexNormals();const h=g.clone(),q=h.index.array;for(let i=0;i<q.length;i+=3){const t=q[i];q[i]=q[i+1];q[i+1]=t}h.computeVertexNormals();for(const e of [g,h])daj('tynk',e,0,0,0,0,0,0,k)};
/* ---------- to, czego przybywa ---------- */
/* dni remontu: dach, potem ściany, drzwi, altana; ułamek dnia to praca od rana do popołudnia */
export const KIEDY={deski:1,dach:[0,5],przod:6.6,ulica:8.6,sciezka:9.6,drzwi:10.7,slupy:11.6,trzcina:12.7,winorosl:13.5,lawka:14.5,koniec:15};
export const OBRA={dzien:-1,czesci:{},/* drabina idzie za robotą: od środka dachu do narożnika */drabX:e=>mix(-.25,-2.5,kl(e/KIEDY.dach[1])),ustaw(e){const c=this.czesci,D_=KIEDY;if(e===this.dzien||!c.skrz)return;this.dzien=e;
  const t=kl((e-D_.dach[0])/(D_.dach[1]-D_.dach[0]));c.dach.count=round(mix(c.n0,c.nn,t));c.deski.visible=e>=D_.deski;c.plachty.forEach((g,i)=>g.visible=t<(i+1)/c.plachty.length-.02);c.stos.count=round(c.stosN*(1-t));c.wiadra.visible=t<1;
  for(const [n,a,k] of [['przod',D_.dach[1],D_.przod],['ulica',D_.przod,D_.ulica],['sciezka',D_.ulica,D_.sciezka]]){const L=c[n],u=(e-a)/(k-a);L[0].visible=e<k;L[1].visible=e>=k;L[2].forEach((g,i)=>g.visible=u<1&&u>(i+.6)/L[2].length)}c.farba(e>=D_.drzwi);
  c.okap.visible=e<D_.slupy;c.slupy.forEach((g,i)=>g.visible=e>=D_.slupy-.55+i*.15);c.trzcina.count=round(112*kl((e-D_.trzcina+.65)/.65));c.winorosl.visible=e>=D_.winorosl;c.winorosl.scale.y=.45+.55*kl((e-D_.winorosl)/20);c.lawka.visible=e>=D_.lawka;c.budowa.visible=e<D_.koniec;c.wapno.visible=e>=D_.dach[1]&&e<D_.drzwi;
  c.drabina.visible=e<D_.koniec;c.drabina.position.copy(V(this.drabX(e),0,d.gl/2+.02).applyMatrix4(DOM_P.m));c.drabina.rotation.y=DOM_P.k}};
const osobno=f=>{const g=grupa(()=>w(DOM_P.m,f));X.scena.add(g);return g};
function dach(){const {sz,gl}=d,kat=Math.atan2(WZN,gl),dl=sz+.46,sk=(gl+.28+.52)/cos(kat),y0=WY+WZN*(1+.28/gl)+.15,z0=-gl/2-.28,wD=f=>w(macierz(0,y0,z0),f),na_=(x,s,h)=>[x,-sin(kat)*s+h*cos(kat),cos(kat)*s+h*sin(kat)];
  // krokwie, łaty i ściany szczytowe pod dachem
  wD(()=>{for(let i=0;i<9;i++){const p=na_(-dl/2+.24+i*(dl-.48)/8,sk/2,-.13);daj('drewno',klocek(.10,.14,sk),...p,0,kat,0,NOWE[i%3])}for(let i=0;i<10;i++){const p=na_(0,.25+i*(sk-.42)/9,-.045);daj('drewno',klocek(dl,.03,.075),...p,0,kat,0,0xbf9866)}});
  for(const q of [-1,1]){/* układ ściany: w prawo od patrzącego z zewnątrz */const s=new THREE.Shape([[-gl/2,0],[gl/2,0],[q*gl/2,WZN]].map(p=>new THREE.Vector2(...p))),g=new THREE.ExtrudeGeometry(s,{depth:T,bevelEnabled:false});daj('mur',g,q*(sz/2-T),WY,0,q*PI/2)}
  daj('mur',klocek(sz,WZN,T,.8),0,WY+WZN/2,-gl/2+T/2);
  // komin z dwóch dachówek
  daj('tynk',klocek(.44,1.5,.44),2.2,WY+WZN+.05,-1.75,0,0,0,0xe6dcc6);daj('tynk',klocek(.54,.08,.54),2.2,WY+WZN+.80,-1.75,0,0,0,0xd8ccb0);for(const q of [-1,1])daj('gladki',rynna(.5),2.2+q*.11,WY+WZN+.90,-1.75,0,0,q*.95,cegla());
  /* dachówki w tej kolejności, w jakiej się je kładzie: kolumnami od strony ścieżki, od okapu w górę */
  const nx=round(dl/.235),nr=ceil(sk/.40);let n0=0,nn=0;const gd=grupa(()=>w(DOM_P.m,()=>wD(()=>{for(let i=nx-1;i>=0;i--){for(let j=nr-1;j>=0;j--)for(const s of [0,1]){const a=min((j+.55)*.40,sk-.20);X.dachowka(tu().clone().multiply(macierz(-dl/2+(i+.25+s*.5)*dl/nx,-sin(kat)*a+(s?.075:.028)+.02+(r()-.5)*.012,cos(kat)*a,(r()-.5)*.05,kat+(s?-.045:-.02),s?0:PI)),.80+r()*.5,r());nn++}if(i===(nx>>1))n0=nn}})));
  const c=OBRA.czesci;c.dach=gd.children[0];c.dach.castShadow=true;c.dach.computeBoundingSphere();c.n0=n0;c.nn=nn;X.scena.add(gd);
  // deskowanie: pod gotową częścią od początku, pod resztą od dnia, w którym przyszły deski
  const desk=(a,b)=>wD(()=>{const n=round((b-a)/.26),q=(b-a)/n;for(let i=0;i<n;i++)daj('drewno',klocek(q-.008,.022,sk),...na_(a+(i+.5)*q,sk/2,-.012),0,kat,0,odc(0xb98d5a,.12))});desk(0,dl/2);c.deski=osobno(()=>desk(-dl/2,0));
  // trzy płachty na niegotowej połowie, przyciśnięte kamieniami
  c.plachty=[0,1,2].map(i=>osobno(()=>wD(()=>{const b=dl/2/3,x=-b*(i+.5);w(macierz(...na_(x,sk/2,.13+i*.012),0,kat,0),()=>plachta(b+.16,sk+.22,.05,[0xcbbf98,0xc2b48c,0xd2c7a2][i]));for(const s of [.5,sk-.55])w(macierz(...na_(x-.05+(i-1)*.12,s,.15),r()*3,kat),()=>daj('gladki',glaz(.26,.13,.20,.3),0,.02,0,0,0,0,kam(.9)))})));
  X.slowo('el tejado','dach',.9,WY+.9,.4,1.3,3.2);X.slowo('la teja','dachówka',1.9,WY+.35,gl/2+.2,.5);X.slowo('la viga','belka',-1.9,WY+.05,gl/2+.38,.4);X.slowo('el toldo','płachta',-1.6,WY+.75,1.0,.6)}
/* ---------- ściany, okno, drzwi, fundament ---------- */
export const TYNK_BOK=[];
function sciany(o){const {sz,gl}=d,f=gl/2,c=OBRA.czesci,hb=WY+WZN-.05,dz=[[o.dx,1.26,-.29,2.12],[-1.3,1.0,.86,2.26]];
  const komplet=(m,L,a,b,otw)=>[1,0].map(st=>osobno(()=>w(m,()=>{daj('tynk',lico(L,a,b,otw,st),0,0,0,0,0,0,st?STARY:WAPNO);if(st){/* druga, jaśniejsza warstwa trzyma się tylko między otworami */let l=-L/2;for(const [x,s] of [...otw].sort((p,q)=>p[0]-q[0]).concat([[L/2,0]])){const p=x-s/2-.09;if(p-l>.3)w(macierz((l+p)/2,0,.012),()=>daj('tynk',lico(p-l,mix(a,b,(l+L/2)/L)*.60,mix(a,b,(p+L/2)/L)*.60,[],1),0,0,0,0,0,0,0xeee5d0));l=x+s/2+.09}}})));
  const caly=komplet;/* do tego nowy tynk w pasach: przybywa go za pędzlem, od prawej do lewej (patrząc na ścianę) */
  const pasy=(m,L,a,b,otw,n)=>[...Array(n).keys()].map(i=>osobno(()=>w(m,()=>w(macierz(0,0,.004),()=>{const x1=L/2-L*i/n,x0=L/2-L*(i+1)/n,ci=[x0,x1];for(const [x,s] of otw)for(const e of [x-s/2,x+s/2])if(e>x0&&e<x1)ci.push(e);ci.sort((p,q)=>p-q);const gora=x=>mix(a,b,x/L+.5),pl=(l,p,y0,yl,yp)=>{const s=new THREE.Shape([new THREE.Vector2(l,y0),new THREE.Vector2(p,y0),new THREE.Vector2(p,yp),new THREE.Vector2(l,yl)]),g=new THREE.ExtrudeGeometry(s,{depth:.026,bevelEnabled:false}),u=g.attributes.uv;for(let j=0;j<u.count;j++)u.setXY(j,u.getX(j)*.42,u.getY(j)*.42);daj('tynk',g,0,0,0,0,0,0,WAPNO)};
    for(let j=0;j<ci.length-1;j++){const l=ci[j],p=ci[j+1],q=otw.find(([x,s])=>abs((l+p)/2-x)<s/2);if(p-l<.004)continue;if(!q)pl(l,p,-.32,gora(l),gora(p));else{if(q[2]>-.3)pl(l,p,-.32,q[2],q[2]);pl(l,p,q[3],gora(l),gora(p))}}}))));
  const zPasami=(n,...a)=>[...caly(...a),pasy(...a,n)];c.przod=zPasami(12,macierz(0,0,f),sz,WY-.03,WY-.03,dz);c.sciezka=zPasami(9,macierz(sz/2,0,0,PI/2),gl,WY-.03,hb,[]);c.ulica=zPasami(9,macierz(-sz/2,0,0,-PI/2),gl,hb,WY-.03,[]);daj('tynk',lico(sz,hb,hb,[],0),0,0,-f,PI,0,0,STARY);
  okno(-1.3,1.56,f,{...o,izba:1,sz:.95,wy:1.35,kwiaty:0});
  // futryna i próg
  w(macierz(o.dx,0,f),()=>{for(const e of [-1,1])daj('drewno',klocek(.13,2.14,.12),e*.655,1.07,.03,0,0,0,0xb98d5a);daj('drewno',klocek(1.56,.17,.16),0,2.14,.04,0,0,0,0xa87c4c);daj('gladki',ciosany(1.7,.18,.60,.04,'y',.03),0,.06,.30,0,0,0,kam(1.02))});
  // fundament widać od strony uliczki
  daj('mur',klocek(sz+.10,3.4,gl+.10,.8),0,-1.72,0,0,0,0,0xd8ccb2);cienPod(0,0,sz,gl);const p=V(0,0,0).applyMatrix4(tu());domy.push({x:p.x,z:p.z,r:hypot(sz,gl)*.44,h:WY+WZN});
  X.slowo('la casa','dom',-.2,2.5,f+.1,1.2,3.0);X.slowo('la pared','ściana',2.5,1.3,f+.1,.5);X.slowo('la puerta','drzwi',o.dx,1.2,f+.1,.7,1.5)}
/* ---------- podwórko ---------- */
const drabina=()=>{for(const q of [-.21,.21])kij(q,0,.86,q,3.15,.04,.026,0x9c7850);for(let i=0;i<9;i++){const t=(i+.6)/9.4;kij(-.21,3.15*t,.86-.82*t,.21,3.15*t,.86-.82*t,.017,0xa98558)}};
const wiadro=(x,z,k=0x9aa0a6,co=null)=>na(x,0,z,r()*6,()=>{daj('metal',toczony([[0,0],[.10,0],[.14,.22],[.146,.226],[.134,.22],[.096,.012],[0,.012]],20),0,0,0,0,0,0,k);if(co!==null)daj('kolor',walec(.128,.120,.012,18),0,.16,0,0,0,0,co);daj('zelazo',obrecz(.14,.005,18,PI),0,.215,0,0,1.0)});
function podworko(){const {sz,gl}=d,f=gl/2,y=PODW.y-d.y,c=OBRA.czesci;
  // mur oporowy od strony morza i uliczki, z niskim murkiem do siedzenia
  const sw=(a,b)=>pod(a,b),brzeg=[[-3.12,2.75],[-3.12,5.86],[3.35,5.96]],dol=([a,b])=>min(H(a,b),PODW.y)-.35,n=[[-cos(d.k),sin(d.k)],[sin(d.k),cos(d.k)]];
  for(let i=0;i<2;i++){const [p,q]=[brzeg[i],brzeg[i+1]],m=ceil(hypot(q[0]-p[0],q[1]-p[1])/1.6);for(let j=0;j<m;j++){const a=sw(mix(p[0],q[0],j/m),mix(p[1],q[1],j/m)),b=sw(mix(p[0],q[0],(j+1)/m),mix(p[1],q[1],(j+1)/m)),[nx,nz]=n[i],g=v=>dol([v[0]+nx*1.15,v[1]+nz*1.15]);POZA.push(()=>mur(a,b,max(g(a),PODW.y-3.6),max(g(b),PODW.y-3.6),PODW.y+.44,PODW.y+.44,nx,nz,.34,2))}
    const a=sw(...p),b=sw(...q);W.sciany.push({x1:a[0],z1:a[1],x2:b[0],z2:b[1],r:.2,yy:PODW.y+.5,yr:1.5})}
  X.slowo('el muro','mur',-.4,y+.3,5.9,.8);
  // udeptana ziemia i kilka płaskich kamieni przed progiem
  for(const [a,b,q] of [[1.2,3.6,1.7],[1.4,5.0,1.7],[-.8,4.2,1.8],[-2.2,4.6,1.4],[3.4,4.4,1.7],[4.6,4.6,1.5]]){const [x,z]=pod(a,b);X.WYDEPTANE.push([x,z,q])}for(const [a,b,q] of [[1.15,3.35,.9],[1.35,3.95,.75],[1.9,4.5,.8],[2.7,4.75,.7],[3.5,4.7,.6]])daj('gladki',ciosany(q,.10,.46,.10,'y',.03),a,y+.0,b,(r()-.5)*.5,0,0,kam(.95));
  // płachta nad wejściem na dwóch żerdziach, potem altana: słupy, trzcina, winorośl
  c.okap=osobno(()=>{for(const x of [-.1,2.55])kij(x,y,f+1.62,x+(r()-.5)*.1,2.62,f+1.55,.036,0x8a6b48);w(macierz(1.22,2.60,f+.86,0,.06),()=>plachta(2.75,1.62,.18,0xd6caa4))});
  const SL=[[-2.55,f+2.05],[.05,f+2.05],[2.65,f+2.05]];c.slupy=[...SL.map(([x,z])=>osobno(()=>{daj('mur',klocek(.34,.5,.34,.8),x,y+.24,z);daj('drewno',klocek(.12,2.05,.12),x,y+1.45,z,0,0,0,0xa87c4c)})),osobno(()=>daj('drewno',klocek(5.6,.13,.11),.05,2.42,f+2.05,0,0,0,0xb98d5a)),osobno(()=>{for(let i=0;i<7;i++)daj('drewno',klocek(.08,.09,2.35),-2.6+i*.88,2.53,f+1.05,0,.02,0,NOWE[i%3])})];
  {const m=new THREE.InstancedMesh(walec(.012,.015,2.28,5).rotateX(PI/2),new THREE.MeshStandardMaterial({roughness:.85}),112);for(let i=0;i<112;i++){m.setMatrixAt(i,DOM_P.m.clone().multiply(macierz(-2.72+i*.0498,2.595+(i%3)*.008,f+1.05+(r()-.5)*.08,(r()-.5)*.02,.02,0)));m.setColorAt(i,new THREE.Color(0xc9ab6c).multiplyScalar(.86+r()*.28))}m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();c.trzcina=m;X.scena.add(m)}osobno(()=>{X.slowo('la caña','trzcina',.4,2.5,f+1.6,.5)});
  c.winorosl=osobno(()=>{const [x,z]=[2.65,f+2.22];let p=[x,y,z];for(let i=1;i<9;i++){const q=[x+.05*sin(i*1.9),y+i*.30,z-.03*i];kij(...p,...q,.020-.0014*i,0x7a5c40,'kora');p=q}for(let i=0;i<26;i++){const a=i*2.4,h=.5+i*.085;pek('hiedra',x+sin(a)*.12,y+h,z+cos(a)*.10-.03*h,sin(a),.4,cos(a),.16+r()*.08,1)}});
  c.lawka=osobno(()=>{w(macierz(-1.35,y,f+.42),()=>{daj('drewno',decha(1.55,.05,.36),0,.44,0,0,0,0,0xb98a5c);for(const q of [-.58,.58])for(const e of [-.12,.12])kij(q,.42,e,q*1.08,0,e*1.35,.024,0x8a6b48)})});
  for(const q of [-1.9,-1.35,-.8]){const [x,z]=pod(q,f+.42);X.przeszkody.push({x,z,r:.24,y:PODW.y})}
  // materiał: stos dachówek, deski, beczka z wodą, piasek, wiadra; ubywa go razem z remontem
  {const m=new THREE.InstancedMesh(rynna(),new THREE.MeshStandardMaterial({roughness:.8,side:THREE.DoubleSide}),96),e=new THREE.Matrix4();for(let i=0;i<96;i++){const q=i%12,h=i/12|0;m.setMatrixAt(i,DOM_P.m.clone().multiply(macierz(-2.62+(q%3)*.27,y+.03+h*.075,3.05+(q/3|0)*.47+(r()-.5)*.02,(r()-.5)*.05,0,0)));m.setColorAt(i,cegla())}m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();c.stos=m;c.stosN=96;X.scena.add(m);const [x,z]=pod(-2.35,3.75);X.przeszkody.push({x,z,r:.72,y:PODW.y})}X.slowo('las tejas','dachówki',-2.35,y+.45,3.75,.5);
  c.budowa=osobno(()=>{for(let i=0;i<7;i++)daj('drewno',decha(2.7,.045,.20),3.45+(i%2)*.22,y+.05+(i/2|0)*.05,1.2+(r()-.5)*.2,PI/2+(r()-.5)*.03,0,0,odc(0xc7a06a,.1));/* piasek z łopatą i miara */
    daj('kolor',kul(.62,1,.42,.9,18),-.95,y+.0,5.15,0,0,0,0xd8c08c);daj('kolor',kul(.40,1.2,.36,1,14),-1.45,y-.01,5.25,0,0,0,0xcfb680);kij(-.72,y+.16,5.10,-.52,y+1.28,5.02,.016,0xa98558);na(-.75,y+.10,5.12,.4,()=>daj('metal',klocek(.20,.26,.012),0,0,0,0,.35,0,0x8a9096));
    wiadro(-.15,4.9,0x7a6a58,0xb8ac94)});X.slowo('la tabla','deska',3.5,y+.25,1.2,.4);
  /* kozły do piłowania */{const g=c.budowa;g.add(...grupa(()=>w(DOM_P.m,()=>w(macierz(2.6,y,5.42),()=>{for(const e of [-1,1]){for(const q of [-1,1])kij(e*.42,.72,q*.03,e*.44,0,q*.22,.022,0x9c7850);daj('drewno',klocek(.07,.06,.30),e*.42,.71,0,0,0,0,0xa98558)}daj('drewno',decha(1.45,.035,.19),-.06,.76,0,0,0,0,0xc7a06a);daj('kolor',kul(.20,1.2,.14,1,12),-.10,.01,-.02,0,0,0,0xe0c48c)}))).children);X.slowo('el serrín','trociny',2.5,y+.08,5.40,.2)}
  /* doniczka pietruszki koło drzwi */w(macierz(2.10,y,f+.34),()=>{daj('gladki',toczony([[0,0],[.10,0],[.135,.20],[.148,.20],[.148,.235],[.125,.235],[.115,.19],[0,.19]],22),0,0,0,0,0,0,0xc4643f);for(let i=0;i<22;i++){const a=i*2.4,q=.02+.0042*i,h=.12+.03*(i%4);kij(sin(a)*q*.5,.19,cos(a)*q*.5,sin(a)*q*1.25,.19+h,cos(a)*q*1.25,.0025,0x6a9a3a,'kolor');for(const e of [-1,0,1])daj('kolor',kul(.020,1.3,.4,1,7),sin(a+e*.25)*q*1.35,.20+h+.008*e,cos(a+e*.25)*q*1.35,a,.3,0,odc(0x4f8a34,.2))}});X.slowo('el perejil','pietruszka',2.10,y+.36,f+.34,.17);X.slowo('la arena','piasek',-1.0,y+.25,5.15,.45);X.slowo('la pala','łopata',-.56,y+.9,5.04,.2);
  daj('drewno',toczony([[0,0],[.25,0],[.29,.36],[.25,.76],[.225,.76],[.225,.70],[0,.70]],20),2.75,y,f+.36,0,0,0,0x8a6340);for(const q of [.14,.58])daj('zelazo',obrecz(.272,.012,24).rotateX(PI/2),2.75,y+q,f+.36);daj('kaluza',walec(.215,.215,.01,20),2.75,y+.70,f+.36);X.slowo('el barril','beczka',2.75,y+.4,f+.36,.3);{const [x,z]=pod(2.75,f+.36);X.przeszkody.push({x,z,r:.32,y:PODW.y})}
  // dół z wapnem w skrzyni, pędzel na kiju
  c.wapno=osobno(()=>{w(macierz(.10,y,4.56,.1),()=>{for(const e of [-1,1]){daj('drewno',decha(1.0,.18,.03),0,.10,e*.32,0,0,0,0xa98558);daj('drewno',decha(.66,.18,.03),e*.50,.10,0,PI/2,0,0,0xa98558)}daj('kolor',klocek(.98,.012,.62),0,.11,0,0,0,0,0xf8f6f0);kij(.30,.14,.05,.62,1.5,-.35,.012,0xc0a070);daj('kolor',walec(.055,.035,.16,14),.29,.14,.06,0,-.3,.2,0xf4f0e4)})});
  // ławka z deski na dwóch kamieniach pod murkiem: tu się siada od pierwszego dnia
  w(macierz(1.0,y,5.42),()=>{daj('drewno',decha(1.7,.05,.32),0,.42,0,0,0,0,0xa88050);for(const q of [-.6,.6])daj('gladki',glaz(.30,.40,.30,.1),q,.19,0,0,0,0,kam(.95))});for(const q of [.4,1.0,1.6]){const [x,z]=pod(q,5.42);X.przeszkody.push({x,z,r:.22,y:PODW.y})}X.slowo('el banco','ławka',1.0,y+.42,5.42,.4);w(macierz(1.0,y,5.42,PI),()=>siedzisko({typ:'banco',stala:1,sz:.42}));
  golebnik(-2.15,5.05,PI/2)}
/* gołębnik: skrzynia na czterech słupkach, dwa piętra okrągłych wejść i półeczki */
export const GOLEBNIK={x:0,z:0,y:0,k:0};
function golebnik(x,z,k){const y=PODW.y-d.y;w(macierz(x,y,z,k,0,0,.88),()=>{const p=V(0,0,0).applyMatrix4(tu());Object.assign(GOLEBNIK,{x:p.x,y:p.y,z:p.z,k:DOM_P.k+k,m:tu().clone()});X.przeszkody.push({x:p.x,z:p.z,r:.62,y:PODW.y});
  for(const [a,b] of [[-.62,-.36],[.62,-.36],[-.62,.36],[.62,.36]])daj('drewno',walec(.05,.06,1.62,8),a,.81,b,0,0,0,0x7d6040);daj('drewno',klocek(1.52,.07,.98),0,1.62,0,0,0,0,0x8a6b48);
  for(let i=0;i<9;i++)daj('drewno',decha(1.10,.022,.160),-.65+i*.1625,2.20,.445,PI/2,0,PI/2,[0xa9825a,0xb58e62,0x9c774f][i%3]);for(const e of [-1,1])for(let i=0;i<5;i++)daj('drewno',decha(1.10,.022,.172),e*.735,2.20,-.35+i*.176,0,0,PI/2,odc(0xa07a52,.14));daj('drewno',klocek(1.40,1.10,.84),0,2.20,-.01,0,0,0,0x6e5238);
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){const u=-.51+i*.34,h=1.98+j*.48;daj('kolor',walec(.085,.085,.012,18).rotateX(PI/2),u,h,.462,0,0,0,0x1f1812);daj('drewno',obrecz(.088,.010,20),u,h,.468,0,0,0,0x7d5a3a);daj('drewno',klocek(.25,.022,.13),u,h-.115,.525,0,0,0,0xc09a66)}
  for(const q of [-1,1])w(macierz(0,2.92,q*.28,0,q*.55),()=>{for(let i=0;i<8;i++)daj('gladki',rynna(.72).scale(1,.62,1),-.74+i*.21,0,0,0,0,0,cegla())});for(let i=0;i<5;i++)daj('gladki',rynna(.40).scale(1.1,.7,1),-.66+i*.33,3.10,0,PI/2,0,0,cegla());
  kij(-.95,1.60,.10,-.95,1.60,.75,.012,0x8a6b48);X.slowo('el palomar','gołębnik',0,2.2,.5,.65,3.2);X.slowo('la paloma','gołąb',.3,2.55,.6,.2)})}
/* ---------- izba ---------- */
const skrz=(a,b,h,k=0xc2a070)=>{for(const e of [-1,1]){for(let i=0;i<3;i++)daj('drewno',klocek(a,h/3-.012,.014),0,(i+.5)*h/3,e*(b/2-.007),0,0,0,odc(k,.12));for(let i=0;i<3;i++)daj('drewno',klocek(.014,h/3-.012,b-.03),e*(a/2-.007),(i+.5)*h/3,0,0,0,0,odc(k,.12))}daj('drewno',klocek(a-.02,.012,b-.02),0,.01,0,0,0,0,k)};
/* walizka z dwoma paskami, związana jeszcze sznurkiem: nikt jej nie rozpakował */
const walizka=()=>{daj('gladki',klocek(.74,.24,.46),0,.12,0,0,0,0,0x7a4a2c);daj('gladki',klocek(.745,.018,.465),0,.145,0,0,0,0,0x5a3420);for(const e of [-1,1]){daj('gladki',klocek(.045,.248,.47),e*.21,.12,0,0,0,0,0xa06a3a);daj('metal',klocek(.05,.05,.012),e*.21,.15,.236,0,0,0,D_.oc);for(const q of [-1,1])for(const h of [.02,.22])daj('metal',kul(.024,1,1,1,8),e*.36,h,q*.22,0,0,0,0xb09050)}daj('lina',klocek(.752,.012,.474),0,.09,0,0,0,0,0xd8c090);daj('lina',klocek(.014,.252,.476),.02,.12,0,0,0,0,0xd8c090);daj('gladki',obrecz(.055,.011,12,PI),0,.14,.236,0,PI/2-1.2,0,0x3a2618)};
const LOZ={x:-1.78,z:-1.62};
U.nuria=D=>{const {A,B,h1}=D,TX=-1.30,TZ=.98;
  // duże łóżko w głębi, za prześcieradłem na sznurku
  na(-A+1.02,0,LOZ.z,PI/2,()=>{w(new THREE.Matrix4().makeScale(1.46,1,1),()=>W.lozko1(0x8a5a4a,0xe8dcc0));S('la cama de matrimonio','łóżko małżeńskie',0,.6,.3,.5);S('la almohada','poduszka',.34,.66,-.72,.2);S('la manta','koc',-.2,.62,.5,.3);bl(-.32,-.62,-.32,.62,.38);bl(.32,-.62,.32,.62,.38)});D.loz={x:-A+1.02,z:LOZ.z-.34,k:PI/2,g:.62,bok:[-.42,-1.75]};D.kolK=0x8a5a4a;
  {const y=2.12;let p=[-A,y,-.80];for(let i=1;i<=8;i++){const q=[-A+i*.27,y-.05*sin(i/8*PI),-.80];kij(...p,...q,.005,0xc8b070,'kolor');p=q}const g=new THREE.PlaneGeometry(1.15,1.72,22,6),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),t=.5-P.getY(i)/1.72;P.setZ(i,.045*sin(x*17)*(.6+.4*t)+.02*sin(x*39+2))}g.computeVertexNormals();const h=g.clone().rotateY(PI);for(const e of [g,h])daj('kolor',e,-A+.62,y-.90,-.80,0,0,0,0xe9e2d0);S('la sábana','prześcieradło',-A+.6,1.3,-.78,.4);S('la cuerda','sznur',-A+1.6,2.08,-.80,.2);bl(-A+.1,-.80,-A+1.1,-.80,.05)}
  // walizka: stoi w nogach łóżka i służy za stolik, na niej złożony płaszcz
  na(.28,0,-B+.36,.06,()=>{walizka();S('la maleta','walizka',0,.14,.24,.32);daj('kolor',klocek(.46,.07,.34),-.04,.275,0,.1,0,0,0x6a7a8a);daj('kolor',klocek(.45,.02,.33),-.04,.32,.0,.1,0,0,0x5f6f80);S('el abrigo','płaszcz',-.04,.31,0,.18);mu(-.15,0,.24);mu(.18,0,.24)});
  // łóżko Quique'a po drugiej stronie, z latawcem z gazety nad głową
  na(A-.86,0,-B+.42,-PI/2,()=>{W.lozko1(0x5f8a9a,0xf0e4c8);S('la camita','łóżeczko',0,.6,.3,.45);bl(0,-.6,0,.6,.34)},.84);
  na(A-1.72,0,-B+.24,0,()=>{skrz(.40,.34,.42);daj('drewno',klocek(.42,.02,.36),0,.43,0,0,0,0,D_.so);swieca(-.09,.44,0,.13,0xf6ecd2,'nuria');daj('kolor',walec(.052,.052,.05,20).rotateX(PI/2),.09,.50,.02,0,0,0,0x5a7a6a);daj('kolor',walec(.043,.043,.052,20).rotateX(PI/2),.09,.50,.022,0,0,0,0xfbf6e6);for(const e of [-1,1])daj('metal',kul(.02,1,.7,1),.09+e*.033,.56,.02,0,0,0,D_.oc);S('la vela','świeca',-.09,.52,0,.09);S('el despertador','budzik',.09,.52,.03,.09);S('la caja','skrzynka',0,.2,.18,.2);mu(0,0,.22)});
  // kreski kredą na ścianie: codziennie inna, bo codziennie wychodzi mu inaczej
  na(A,1.28,-1.45,-PI/2,()=>{for(let i=0;i<23;i++){const g=i/5|0,j=i%5;daj('kolor',klocek(j<4?.008:.17,j<4?.10+r()*.02:.007,.004),-.44+(g%3)*.26+(j<4?j*.036:.055),.16-(g/3|0)*.17,.004,0,0,j<4?(r()-.5)*.12:.45,0xf8f6ee)}daj('kolor',klocek(1.0,.56,.004),-.06,.08,-.001,0,0,0,0x7a8a80);S('la cuenta','rachunek; liczenie',-.05,.08,.02,.3);S('la raya','kreska',-.38,.16,.02,.10)});
  // stół pod oknem, trzy krzesła, każde z innego domu
  na(TX,0,TZ,0,()=>{stolik(1.20,.78,.75,0xa87c50);daj('kolor',klocek(1.22,.008,.80),0,.782,0,0,0,0,0xd8e0d8);for(let i=0;i<6;i++)daj('kolor',klocek(.05,.0095,.80),-.50+i*.2,.7825,0,0,0,0,0x7a9a8a);for(let i=0;i<4;i++)daj('kolor',klocek(1.22,.010,.05),0,.783,-.30+i*.2,0,0,0,0x7a9a8a);
    na(.36,.787,.16,.4,()=>{daj('kolor',toczony([[0,0],[.06,0],[.088,.08],[.056,.17],[.066,.21],[.052,.20],[.043,.16],[0,.15]],22),0,0,0,0,0,0,0x5f8a7a);for(let i=0;i<7;i++)kij(sin(i)*.012,.17,cos(i)*.012,sin(i*2.4)*.09,.36+.02*(i%3),cos(i*2.4)*.09,.0025,0x6a8a4a,'kolor');for(let i=0;i<7;i++)daj('kolor',kul(.024,1,.6,1,8),sin(i*2.4)*.09,.37+.02*(i%3),cos(i*2.4)*.09,0,0,0,[0xe8b830,0xf4efe0,0xd8604a][i%3])});S('el jarrón','wazon',.36,.88,.16,.12);S('la flor silvestre','polny kwiat',.36,1.14,.16,.12);S('la mesa','stół',-.3,.75,.40,.26);S('el hule','cerata',-.1,.79,.1,.2)});
  krz(TX-.98,TZ,PI/2,0x6f8f7a);krz(TX+.98,TZ,-PI/2,0xb5613c);krz(TX,TZ-.80,0,D_.zl);
  // kuchnia (cocina.js) stoi przy tej samej ścianie; obok niej półka na kubki i słoiki
  na(A,1.56,1.28,-PI/2,()=>{daj('drewno',decha(1.05,.035,.20),.02,0,.10,0,0,0,D_.zl);for(const e of [-1,1])kij(e*.40,-.02,.15,e*.40,-.20,.01,.010,0x3a3c40,'zelazo');for(let i=0;i<3;i++)kubek(-.40+i*.13,.018,.10,[0xf0e6d0,0x7fa0a8,0xd8a24a][i]);for(let i=0;i<3;i++)daj('gladki',toczony([[0,0],[.07,0],[.115,.022],[.115,.027],[.07,.008],[0,.008]],24),.05,.018+i*.016,.10,0,0,0,0xf4efe2);for(const [x,q,h,k] of [[.25,.040,.15,0xd8a040],[.36,.043,.12,0xb8c0b0],[.47,.038,.16,0x8a3a2a]]){daj('szklo',toczony([[0,0],[q,0],[q,h*.8],[q*.8,h]],16),x,.018,.11);daj('kolor',walec(q*.9,q*.9,h*.7,14),x,.02+h*.35,.11,0,0,0,k);daj('metal',walec(q*.84,q*.84,.02,14),x,.02+h,.11,0,0,0,0xb8bec4)}S('la repisa','półeczka',-.2,.02,.2,.16);S('la taza','filiżanka, kubek',-.40,.06,.13,.10);S('el plato','talerz',.05,.05,.13,.11);S('el tarro','słoik',.36,.10,.13,.12)});
  // przy drzwiach: buty, kurtka robocza, kielnia i poziomica w skrzynce
  na(A-.24,0,B-.42,-PI/2,()=>{skrz(.52,.30,.24,0xb0946a);kij(-.16,.10,0,.10,.34,.02,.013,0xa97c4c);daj('metal',klocek(.11,.16,.006),-.20,.12,.02,.3,0,.4,0xb0b6bc);daj('drewno',klocek(.44,.05,.022),.02,.27,-.06,0,0,.05,0xd8b040);daj('szklo',walec(.010,.010,.05,8).rotateZ(PI/2),.02,.30,-.06,0,0,0,0xb8d860);daj('drewno',walec(.013,.015,.26,9),.16,.28,.05,0,0,.5,D_.so);daj('metal',klocek(.10,.04,.04),.10,.39,.05,0,0,.5,0x5a5e64);mu(0,0,.24);S('la caja de herramientas','skrzynka z narzędziami',0,.18,.12,.2);S('el nivel','poziomica',.05,.30,-.05,.12);S('la paleta','kielnia',-.18,.16,.03,.09)});
  buty(A-.62,B-.20,PI+.1,0x5a4636);buty(A-.92,B-.19,PI-.1,0x7a4a3a);na(A-1.16,0,B-.20,PI,()=>buty(0,0,0,0x3f5f7a),.78);S('las botas','buty z cholewami',A-.8,.16,B-.2,.16);
  na(.16,1.72,B,PI,()=>{for(const e of [-.16,.16])kij(e,0,0,e,-.02,.07,.008,0x3a3c40,'zelazo');daj('kolor',klocek(.30,.66,.03),-.16,-.36,.055,0,.05,0,0x4a5f78);daj('kolor',klocek(.09,.52,.03),-.33,-.32,.055,0,.05,.10,0x44586f);daj('kolor',klocek(.26,.58,.02),.18,-.32,.05,0,.04,0,0xd8cdb0);S('la chaqueta','kurtka',-.16,-.32,.07,.24);S('el delantal','fartuch',.18,-.32,.06,.2)});
  // na ścianie: zdjęcie domu z dawnych lat (dach cały, gołębie na kalenicy) i brzoskwiniowe lusterko
  na(-1.75,1.62,-B,0,()=>{obraz(.52,.40,0x5e452e,()=>{daj('kolor',klocek(.43,.31,.002),0,0,0,0,0,0,0xcfc4a8);daj('kolor',klocek(.24,.11,.003),0,-.05,.001,0,0,0,0xf4eede);daj('kolor',klocek(.28,.045,.003),0,.028,.002,0,0,0,0x8a7a68);daj('kolor',klocek(.035,.07,.003),.05,-.068,.003,0,0,0,0x5a5044);daj('kolor',klocek(.43,.05,.003),0,-.13,.001,0,0,0,0xa09478);for(let i=0;i<4;i++)daj('kolor',kul(.009,1.4,.9,.3,8),-.09+i*.055,.058,.003,0,0,0,0xf6f2e6)});S('la foto de la casa','zdjęcie domu',0,0,.03,.2)});
  // wiadra pod dziurawą połową dachu
  {const m=tu().clone(),g=grupa(()=>w(m,()=>{wiadro(-.50,.10,0x9aa0a6,0x7a8a90);na(.35,0,-.95,.4,()=>daj('gladki',toczony([[0,0],[.12,0],[.19,.10],[.20,.105],[.18,.10],[.11,.014],[0,.014]],22),0,0,0,0,0,0,0xe8e2d2));daj('kaluza',kul(.14,1.2,.02,1),-.24,.003,.22)}));(D.ruch??=[]).push(g);OBRA.czesci.wiadra=g}
  na(.55,0,.15,.05,()=>NARZ.dywan(1.15,.85,0x8a7a68,[0xb5613c,0x5f8a9a,0xd8c898]));
  D.lam=lampaW(TX+.1,h1,TZ-.05,0x5f8a7a,.55);D.stol={x:TX+.98,z:TZ,k:-PI/2,s:.20}};
PRACA.nuria={x:.45,z:1.30,k:PI+.5};
/* reszta domowników (familia.js): krzesło, łóżko, zajęcie przed wyjściem */
Object.assign(RODZINA,{salva:'nuria',quique:'nuria'});
Object.assign(DOMOWNICY,{salva:{stol:{x:-1.30-.98,z:.98,k:PI/2,s:.20},loz:{x:-2.74+1.02,z:LOZ.z+.34,k:PI/2,g:.62,bok:[-1.2,-.48]},pra:{x:.75,z:1.25,k:PI/2+.3},kol:0x8a5a4a},
 quique:{stol:{x:-1.30,z:.98-.80,k:0,s:.27},loz:{x:2.74-.86,z:-2.34+.42,k:-PI/2,g:.62,gl:.86,sk:.86,bok:[1.2,-.95]},pra:{x:.95,z:-.55,k:PI/2-.3},kol:0xd8a24a}});
/* ---------- */
const POZA=[];
export function domPalomeros(){if(!DOM_P)return;const {x,z,k,sz,gl,y}=d,o={sz,gl,wy:WY,dx:DOM_P.dx,Y:y,X:x,Z:z,RY:k,okna:[[-1.3,1.56]],drzwi:0xc7a474,okien:NIEB,obr:0xf4efe2,stol:0xb98d5a,pas:STARY,kol:0xffffff,kwiaty:0};
  const g=grupa(()=>{w(DOM_P.m,()=>{izba('nuria',{podl:[0xc0906a,1],h1:2.58,tyl:[],bezDolu:1,bezStrychu:1,mur:mury})(o);sciany(o);dach();podworko();W.drzwi('nuria',o.dx,gl/2-3+1.9)});for(const i in RODZINA)if(RODZINA[i]==='nuria')W.DRZWI[i]=W.DRZWI.nuria;for(const f of POZA)f()});X.scena.add(g);
  
  /* drzwi z surowego drewna, a kiedy przyjdzie farba: pomalowane */const izb=OBRA.czesci;izb.farba=wl=>{const s=izb.skrz;for(const c of s.children)c.visible=c.userData.farba?wl:!wl};
  izb.drabina=grupa(drabina);X.scena.add(izb.drabina);
  for(const [n,a,b,q] of [['obra',-1.05,3.55,PI],['tejado_p',-1.7,3.55,PI],['palomar_m',-1.25,5.0,-PI/2],['patio_n',1.35,5.0,PI],['encala',-1.0,3.35,PI]])MIEJSCE[n]={...naPodw(a,b,q),y:0};
}
/* po umebluj(): skrzydło drzwi już wisi, więc dostaje drugą, malowaną wersję */
export function poMeblach(){const D=IZBY.nuria;if(!D)return;const f=skrzydloD(NIEB);for(const c of f.children)c.userData.farba=1;while(f.children.length)D.skrz.add(f.children[0]);OBRA.czesci.skrz=D.skrz;OBRA.ustaw(0)}
