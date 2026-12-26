/* Sadzenie drzew. Miejsca są wyznaczone: Pedro wykopał dołki wzdłuż drogi do mostu, przy polu Maríi i przy młynie, obok każdego leży
   kopczyk ziemi. Sadzonki w puszkach stoją u Maríi przy bramie pola; niesie się je w łapach albo wiezie wozem (ladunek.js).
   Drzewko się wsadza, zasypuje i podlewa. Podlane rośnie szybciej, ale niepodlane też nie usycha. Owoce są po kilku dniach.
   S.arb = {nr miejsca: {t – gatunek, e – ile urosło (0–5), k – zasypane, w – podlane, z – dzień ostatniego zbioru}}, S.viv = {nr puszki: dzień, w którym ją wzięto}. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {zawczasu} from './zawczasu.js';
import {rodzaj,RODZAJE} from './ladunek.js';
import {CUDZE,czyjaZiemia} from './dzialka.js';
import {W_,kij} from './obejscia.js';
const {THREE,V,w,macierz,daj,grupa,klocek,walec,toczony,scena,rng,mix,gl,kl,fbm,pek}=X,{sin,cos,PI,abs,min,max,hypot,floor,sqrt}=Math;
/* gatunek: nazwa drzewa, owoc, liście, kora, szerokość korony, jak bardzo gałęzie idą w górę, ile owoców na raz */
export const GAT={
  naranjo:{es:'el naranjo',pl:'drzewo pomarańczowe',o:'naranja',l:'naranjo',kora:0xa08c72,sz:.95,gora:.9,n:3,ile:15},
  limonero:{es:'el limonero',pl:'drzewo cytrynowe',o:'limon',l:'limonero',kora:0xa89a7c,sz:.90,gora:1.0,n:3,ile:16},
  cerezo:{es:'el cerezo',pl:'czereśnia (drzewo)',o:'cereza',l:'cerezo',kora:0x7a4a3a,sz:.92,gora:1.35,n:5,ile:30},
  higuera:{es:'la higuera',pl:'figowiec',o:'higo',l:'higuera',kora:0xb4aa9a,sz:1.18,gora:.55,n:4,ile:14},
  almendro:{es:'el almendro',pl:'migdałowiec',o:'almendra',l:'almendro',kora:0x5e4a3e,sz:1.0,gora:1.05,n:4,ile:24},
  granado:{es:'el granado',pl:'drzewo granatu',o:'granada',l:'granado',kora:0x9a8468,sz:.88,gora:1.2,n:2,ile:11}};
const KOLEJ=Object.keys(GAT);
/* aleja przy drodze do mostu, trzy miejsca przy polu, dwa przy młynie */
export const MIEJSCA=[[5,37.6],[11,37.6],[17,37.6],[22.6,37.6],[9.6,30.4],[20,30.4],[26,30.4],[32,30.4],[-10,58.7],[-16,58.9],[-22,59.2],[143.2,56],[136.3,55.9]];
for(const [x,z] of MIEJSCA){CUDZE.push([x,z,3.4,'Este sitio es para un árbol.','To miejsce jest na drzewo.']);X.WYDEPTANE.push([x,z,1.7])}
/* sadzonki u Maríi: niska ławka z deski na cegłach, wzdłuż płotu pola, od strony drogi */
const VIV={x:-30.55,z:56.2,k:PI/2,odst:.50},viv=i=>({x:VIV.x,z:VIV.z+(i-2.5)*VIV.odst});CUDZE.push([VIV.x,VIV.z,4,'Aquí María cuida sus arbolitos.','Tu María pielęgnuje swoje drzewka.']);X.WYDEPTANE.push([VIV.x+.3,VIV.z-1,1.1],[VIV.x+.3,VIV.z,1.1],[VIV.x+.3,VIV.z+1,1.1]);
export const ROZM={
  nie:['Ese no, por favor. Es para otra persona.','To nie, proszę. Jest dla kogoś innego.'],
  gdzie:['¡Claro que sí! Los arbolitos están al lado de la valla. Los hoyos ya están hechos: en el camino del puente, aquí y en el molino.','Pewnie! Drzewka stoją przy płocie. Dołki są już wykopane: przy drodze do mostu, tutaj i przy młynie.'],
  hoyos:['Los hoyos los hice yo. Los arbolitos los tiene María, al lado del campo.','Dołki wykopałem ja. Drzewka ma María, obok pola.'],
  otro:['Pregunta a María. Ella tiene arbolitos.','Zapytaj Maríę. Ona ma drzewka.'],
  widzi:g=>{const n=GAT[g].es.replace(/^(el|la) /,'');return[[`He visto tu ${n}. ¡Qué bien crece!`,'Widziałam twoje drzewko. Jak dobrze rośnie!'],[`¿${g==='higuera'?'Esa':'Ese'} ${n} es ${g==='higuera'?'tuya':'tuyo'}? ¡Qué bonito está el camino!`,'To drzewko jest twoje? Jak ładnie jest teraz przy drodze!'],[`Un árbol más. El pueblo te da las gracias.`,'Jedno drzewo więcej. Wieś ci dziękuje.']]}};
/* ---------- drzewko: ten sam pień rośnie z dnia na dzień, bo losy gałęzi zależą tylko od miejsca ---------- */
const WYS=[.72,1.10,1.62,2.25,2.90,3.40],mie=(l,e)=>{const i=min(4,floor(e)),f=min(5,e)-i;return mix(l[i],l[i+1],f)};
function galezie(g,e,nr){const G=GAT[g],r=rng(nr*977+g.length*31+5),H=mie(WYS,e),gr=mie([.011,.017,.028,.046,.066,.084],e),hp=H*mie([.52,.46,.42,.38,.36,.35],e),k=r()*6.283,x1=sin(k)*H*.035,z1=cos(k)*H*.035,kon=[],kije=[];
  const ile=e<1?3:e<3?4:5;kije.push([0,-.06,0,x1*.6,hp*.55,z1*.6,gr*1.12,gr*.92],[x1*.6,hp*.55,z1*.6,x1,hp,z1,gr*.92,gr*.80]);
  for(let i=0;i<ile;i++){const a=k+i*2.4+(r()-.5)*.5,u=i/ile,y0=hp*(.80+.20*u),L=H*(.34+.10*r()),b=.62+.25*r(),dx=sin(a),dz=cos(a),up=(.55+.55*r())*G.gora,q=L/hypot(b*G.sz,up),mx=x1*(.8+.2*u)+dx*b*G.sz*q*.5,mz=z1*(.8+.2*u)+dz*b*G.sz*q*.5,my=y0+up*q*.42,kx=x1+dx*b*G.sz*q,kz=z1+dz*b*G.sz*q,ky=y0+up*q;
    kije.push([x1*(.8+.2*u),y0,z1*(.8+.2*u),mx,my,mz,gr*.62,gr*.46],[mx,my,mz,kx,ky,kz,gr*.46,gr*.24]);
    const m=e<2?1:2;for(let j=0;j<m;j++){const c=a+(j?1:-1)*(.6+r()*.5),l=L*(.42+.2*r()),px=mx+sin(c)*l*.8*G.sz,pz=mz+cos(c)*l*.8*G.sz,py=my+l*(.35+.4*r())*G.gora;kije.push([mx,my,mz,px,py,pz,gr*.34,gr*.17]);kon.push([px,py,pz])}kon.push([kx,ky,kz])}
  {/* czubek nie wystaje ponad gałęzie */const Y=min(H*.86,max(...kon.map(q=>q[1]))+H*.05);kije.push([x1,hp,z1,x1*1.1,Y,z1*1.1,gr*.62,gr*.20]);for(const [a,b] of[[0,0],[.10,.12],[-.11,.06],[.03,-.13]])kon.push([x1+a*H,Y-(a||b?.06*H:0),z1+b*H])}return{H,kon,kije,r}}
export function drzewko(g,e,nr){const G=GAT[g],{H,kon,kije,r}=galezie(g,e,nr);for(const [a,b,c,d,f,h,q,p] of kije)kij(a,b,c,d,f,h,q,G.kora,'kora',p);
  const n=mie([5,7,10,14,18,21],e),R=H*mie([.13,.15,.165,.175,.18,.185],e),s=mie([.19,.24,.29,.34,.38,.41],e)*(g==='higuera'?1.2:1);
  for(const [x,y,z] of kon)for(let i=0;i<n;i++){const a=r()*6.283,u=r()*2-1,q=sqrt(1-u*u),o=.45+.60*Math.cbrt(r()),nx=q*sin(a),nz=q*cos(a),Y=y+u*R*.82*o;if(Y<H*.24)continue;pek(G.l,x+nx*R*1.15*o,Y,z+nz*R*1.15*o,nx+x*.6/H,u+.30,nz+z*.6/H,s*(.75+r()*.5),(.62+.38*gl(-.9,.6,u))*(.66+.34*gl(H*.35,H*.9,Y))*(1.02+r()*.28))}}
/* owoce wiszą u dołu i z boków korony; zielone, póki drzewo młode */
/* e: wiek drzewa, gdy inny niż dorosły; cz: [która część, z ilu], gdy owoce zrywa się po trochu */
export function owoceD(g,nr,zielone,e=zielone?3.5:5,cz){const G=GAT[g],{H,kon,r}=galezie(g,e,nr),R=H*.185;for(let i=0;i<G.ile;i++){const [x,y,z]=kon[floor(r()*kon.length)],a=Math.atan2(x,z)+(r()-.5)*2.2,q=R*(1.02+r()*.22),Y=max(H*.30,y-R*(.10+r()*.62)),kr=r()*6;if(!cz||i%cz[1]===cz[0])w(macierz(x+sin(a)*q,Y,z+cos(a)*q,kr,0,0,(g==='cereza'?1.3:1.25)*(zielone?.62:1)),()=>{
    kij(0,.075,0,0,.13,0,.0022,0x5f7a38,'kolor');if(zielone||g==='almendro')daj('kolor',new THREE.SphereGeometry(.026,10,7).scale(.85,1.3,.7),0,.05,0,0,0,0,g==='almendro'?0x9aae72:0x7f9a3e);else if(g==='limonero')w(macierz(0,.045,0,0,-1.45),W_.limon);else if(g==='granado')w(macierz(0,.10,0,0,PI),W_.granada);else W_[G.o]()})}}
/* ---------- puszka z sadzonką: tak się ją niesie ---------- */
const PUSZKA=[0xc8b04a,0x4a7a9a,0xb8482e,0x5a8a5a,0xd0c8b4,0xb87a3a];
const puszka=(g,i)=>{const k=PUSZKA[i];daj('kolor',new THREE.CylinderGeometry(.115,.112,.225,26,1,true),0,.118,0,0,0,0,k);for(const y of[.008,.222])daj('metal',new THREE.TorusGeometry(.1155,.005,6,30).rotateX(PI/2),0,y,0,0,0,0,0xb8b4a8);daj('kolor',new THREE.CylinderGeometry(.1165,.1165,.070,26,1,true),0,.125,0,0,0,0,0xf0e6cc);daj('kolor',walec(.109,.109,.02,22),0,.192,0,0,0,0,0x4a3020);const r=rng(i*7+3);for(let j=0;j<16;j++){const a=r()*6.283,q=r()*.09;daj('kolor',new THREE.SphereGeometry(.010+r()*.008,6,5).scale(1,.6,1),sin(a)*q,.203,cos(a)*q,0,0,0,j%3?0x5a3a24:0x3c2618)}w(macierz(0,.20,0,0,0,0,.62),()=>drzewko(g,.2,i+40))};
KOLEJ.forEach((g,i)=>rodzaj('pl_'+g,{es:GAT[g].es,pl:GAT[g].pl,arb:g,w:.28,h:.32,d:.28,bud(){puszka(g,i)}}));
const lawka=()=>{const D=6*VIV.odst+.12;for(const q of[-1,0,1]){for(let i=0;i<2;i++)daj('kolor',klocek(.24,.062,.115,1),0,.034+i*.066,q*(D/2-.24)+(i?.012:0),0,0,0,[0xb0583a,0xa04c30][(q+1+i)%2])}daj('drewno',X.decha(D,.035,.30),0,.150,0,PI/2,0,0,0x9a7a54)};
/* ---------- ziemia: siatka biegunowa ułożona na terenie ---------- */
const matZ=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}),K=[0x3a2818,0x64472c,0x8a6a44,0xa88a58].map(k=>new THREE.Color(k));
function gleba(x,z,R,prof,barwa,nr){const A=46,B=17,P=[],C=[],I=[],k=new THREE.Color(),y0=W.ziemia(x,z),r=rng(nr*53+9),
    /* grudki: kilkadziesiąt bryłek różnej wielkości wystających z powierzchni */gr=[];for(let i=0;i<70;i++){const a=r()*6.283,q=R*sqrt(.10+.75*r());gr.push([x+sin(a)*q,z+cos(a)*q,.025+r()*r()*.075])}
  for(let j=0;j<=B;j++)for(let i=0;i<A;i++){const a=i/A*6.283+(j%2)*.06,sz=fbm(.5+cos(a)*.21+nr*.013,.5+sin(a)*.21,6,3,71),sw=fbm(.5+cos(a)*.17-nr*.017,.5+sin(a)*.17,9,3,29),q=R*Math.pow(j/B,.85)*(.74+.52*sz),X_=x+sin(a)*q,Z=z+cos(a)*q,g=fbm((X_*1.7+50)%1,(Z*1.7+50)%1,9,4,17+nr),u=j/B,kr=1-gl(.80,1,u);let b=0;for(const [p,s,m] of gr){const d=hypot(X_-p,Z-s)/m;if(d<1)b=max(b,m*.75*sqrt(1-d*d))}
    P.push(X_-x,W.ziemia(X_,Z)-y0+prof(u,sw)+((g-.5)*.050+b)*kr,Z-z);barwa(k,u,g+b*3.2);C.push(k.r,k.g,k.b)}
  for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*A+i,b=j*A+(i+1)%A;I.push(a,a+A,b,b,a+A,b+A)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,matZ);m.position.set(x,y0,z);m.receiveShadow=m.castShadow=true;return m}
const dol=(x,z,nr)=>gleba(x,z,.80,(u,b)=>{const h=.035+.105*b;return u<.40?.014:u<.60?mix(.014,h,gl(.40,.58,u)):mix(h,-.030,gl(.58,1,u))},(k,u,g)=>{k.copy(K[0]).lerp(K[1],gl(.38,.60,u)).lerp(K[2],gl(.55,.72,u)).lerp(K[3],gl(.80,1,u)*.8).multiplyScalar((.62+.38*gl(.30,.62,u))*(.80+.42*g))},nr);
const misa=(x,z,nr,mokro)=>gleba(x,z,.74,u=>u<.18?mix(.070,.040,u/.18):u<.62?mix(.040,.028,(u-.18)/.44)+.052*gl(.44,.62,u):mix(.080,-.035,gl(.62,1,u)),(k,u,g)=>{k.copy(K[1]).lerp(K[2],gl(.35,.75,u)).lerp(K[3],gl(.80,1,u)*.8).multiplyScalar((.80+.42*g)*(mokro?mix(.52,1,gl(.50,.85,u)):1))},nr);
const kopiec=(x,z,nr)=>gleba(x,z,.52,(u,b)=>(.24+.12*b)*(1-gl(.0,.98,u))-.03*gl(.9,1,u),(k,u,g)=>{k.copy(K[1]).lerp(K[2],.35+.5*g).lerp(K[3],gl(.75,1,u)*.5).multiplyScalar(.78+.45*g)},nr+50);
const palik=(e,x=.13)=>{const h=mie([.95,1.25,1.45,1.55,1.55,1.55],e);kij(x,-.05,.02,x+.015,h,.03,.017,0xb08a5c,'drewno',.014);if(e<4.2)for(const y of[h*.52,h*.86]){const t=new THREE.TorusGeometry(.5,.05,6,20).scale(x*1.25,.05*1.6,.06).rotateX(PI/2);daj('lina',t,x*.5,y,.012,0,0,0,0xd8bc80)}};
export function stworzDrzewka({ja,S,P,nr,npc,zrob,dar,rozglos,ladunek,corro,rzuca,mow,lubGo,zapisz,poznaj,kartka,wybierz,zamach,DZ,RZECZY,wolnoTu,otwarte}){
  const M=MIEJSCA.map(([x,z],i)=>{const l=X.DROGI.map(d=>X.odLinii(x,z,d)[0]),D=X.DROGI[l.indexOf(min(...l))];let o=[0,1],b=9e9;for(let a=0;a<12;a++){const q=[sin(a*.5236),cos(a*.5236)],d=-X.odLinii(x+q[0],z+q[1],D)[0];if(d<b){b=d;o=q}}/* kopczyk leży po stronie dalszej od drogi */const p={x,z,r:.34};X.przeszkody.push(p);return{i,x,z,k:x*1.7+z,kop:[x+o[0]*.86+o[1]*.42,z+o[1]*.86-o[0]*.42],p,g:null,st:''}}),L={g:null,s:[]};let t=9,cisza=6;
  const A=()=>S().arb||{},jest=i=>{const d=S().viv?.[i];return d===undefined||S().dz>d},moje=()=>{const m=ladunek.mam();return m&&RODZAJE[m.t]?.arb?m:null},cudze=q=>czyjaZiemia(S(),q),dojrz=a=>a.e>=4&&(a.z===undefined||S().dz-a.z>=2);
  /* ---------- zasady: liczy je gospodarz ---------- */
  function regula(kto,d){const s=S(),q=MIEJSCA[d.i],a=s.arb?.[d.i];
    if(d.co==='bierz'){const g=KOLEJ[d.i];if(!g||!jest(d.i)||ladunek.nesie(kto))return false;(s.viv??={})[d.i]=s.dz;const p=viv(d.i);ladunek.dodaj('pl_'+g,{m:'r',kto,od:{m:'z',x:p.x+.7,z:p.z,y:+W.grunt(p.x+.7,p.z).toFixed(2),k:0,dz:s.dz}});return true}
    if(!q)return false;
    if(d.co==='sadz'){const l=s.lad?.r,o=l?.[d.id];if(a||!o||o.m!=='r'||o.kto!==kto||!RODZAJE[o.t]?.arb)return false;(s.arb??={})[d.i]={t:RODZAJE[o.t].arb,e:0,k:0,w:0};delete l[d.id];return true}
    if(!a)return false;if(d.co==='zasyp'){if(a.k)return false;a.k=1;return true}if(d.co==='lej'){if(!a.k||a.w)return false;a.w=1;return true}
    if(d.co==='zryw'){if(!dojrz(a))return false;a.z=s.dz;dar(kto,{[GAT[a.t].o]:GAT[a.t].n});return true}return false}
  const szkolka=()=>{if(L.g)return;L.g=grupa(lawka);const y=W.ziemia(VIV.x,VIV.z);L.g.position.set(VIV.x,y,VIV.z);scena.add(L.g);KOLEJ.forEach((g,i)=>{const p=viv(i),o=grupa(()=>puszka(g,i));o.position.set(p.x,y+.168,p.z);o.rotation.y=i*1.9;scena.add(o);L.s.push(o)});L.g.visible=false;for(const o of L.s)o.visible=false};zawczasu('arboles',szkolka);
  /* każdej nocy drzewka rosną: podlane dwa razy szybciej */
  const ranek=()=>{for(const i in A()){const a=S().arb[i];if(!a.k)continue;a.e=min(5,a.e+(a.w?1:.5));a.w=0}};
  function widok(q){const a=A()[q.i],zl=cudze(q),d=hypot(q.x-ja.x,q.z-ja.z),bl=!ja.jask&&d<150&&!zl,k=zl?'x':a?[a.t,a.e,a.k,a.w,dojrz(a)?1:0].join():'0';q.p.r=zl?0:a?a.k?.12+.03*a.e:.34:.42;
    if(bl&&k!==q.st){if(q.g){scena.remove(q.g);q.g.traverse(m=>{if(m.isMesh&&m.material===matZ)m.geometry.dispose()})}const g=q.g=new THREE.Group(),y=W.ziemia(q.x,q.z);q.st=k;
      if(a?.k)g.add(misa(q.x,q.z,q.i,a.w));else g.add(dol(q.x,q.z,q.i),kopiec(...q.kop,q.i));
      if(a){const b=grupa(()=>{drzewko(a.t,a.e,q.i);palik(a.e);if(a.e>=3&&a.e<4)owoceD(a.t,q.i,1);else if(dojrz(a))owoceD(a.t,q.i,0)});b.position.set(q.x,y+(a.k?.03:.0),q.z);b.rotation.y=q.k;g.add(b)}
      else{const b=grupa(()=>{kij(.62,-.08,0,.63,.74,.01,.017,0xb08a5c,'drewno',.014);/* wstążka na paliku: tu jeszcze nic nie rośnie */daj('kolor',new THREE.PlaneGeometry(.16,.045,6,1),.72,.66,.01,0,0,-.35,0xc8402e);daj('kolor',new THREE.PlaneGeometry(.16,.045,6,1),.72,.66,.009,PI,0,.35,0xc8402e);daj('kolor',walec(.020,.020,.05,10),.63,.67,.01,0,0,0,0xc8402e)});b.position.set(q.x,y,q.z);b.rotation.y=q.k;g.add(b)}
      scena.add(g)}
    if(q.g)q.g.visible=bl}
  return{M,A,regula,ranek,moje,
    oferty(daje,patrzy,of){const m=moje();
      for(const q of M){if(hypot(q.x-ja.x,q.z-ja.z)>7||cudze(q))continue;const a=A()[q.i],y=W.ziemia(q.x,q.z);
        if(m){if(!a){const w=patrzy(q.x,y+.12,q.z,3.0,.55,[.12,.4,.6]);patrzy.p=[q.x,y+.35,q.z];daje(w*1.05,()=>of(GAT[RODZAJE[m.t].arb].es,GAT[RODZAJE[m.t].arb].pl,m.t==='pl_higuera'?'Plántala':'Plántalo',()=>{const g=RODZAJE[m.t].arb;DZ.ziemia();zrob('arbol',{co:'sadz',i:q.i,id:m.id});poznaj('plantar un árbol','posadzić drzewo',null,true);(P.arbM??=[]).push([q.i,g]);zapisz()}))}continue}
        if(ladunek.mam())continue;
        if(!a){const w=patrzy(q.x,y+.12,q.z,2.8,.5,[.12,.5,.6]);daje(w*.97,()=>of('el hoyo','dół','Mira',()=>{poznaj('el hoyo','dół',null,true);kartka('Un hoyo vacío. Aquí cabe un árbol.')}));continue}
        const G=GAT[a.t],H=mie(WYS,a.e),w=patrzy(q.x,y+min(1.5,H*.5),q.z,3.1,.5,[min(1.4,H*.5),H*.5,max(.4,H*.3)]);patrzy.p=[q.x,y+min(1.25,H*.6),q.z];
        if(!a.k){daje(w,()=>of('la tierra','ziemia','Tapa el hoyo',()=>{zamach();DZ.ziemia();poznaj('la tierra','ziemia',null,true);zrob('arbol',{co:'zasyp',i:q.i})}));continue}
        if(dojrz(a)){daje(w,()=>of(RZECZY[G.o][0],RZECZY[G.o][1],'Coge',()=>{DZ.wez();poznaj(RZECZY[G.o][0],RZECZY[G.o][1],null,true);zrob('arbol',{co:'zryw',i:q.i})}));continue}
        if(!a.w&&a.e<5)daje(w,()=>of(G.es,G.pl,!P.narz.includes('regadera')?'Tiene sed':P.woda?`Riega (${P.woda})`:'Llena la regadera en el pozo',()=>{poznaj(G.es,G.pl,null,true);if(!P.narz.includes('regadera'))return kartka('Tiene sed y no tengo con qué regar.');if(!P.woda)return DZ.nie();wybierz('regadera',true);zamach();DZ.plusk();P.woda--;zrob('arbol',{co:'lej',i:q.i});zapisz()}));
        else daje(w*.96,()=>of(G.es,G.pl,a.e<5?'Está creciendo':'Mira',()=>poznaj(G.es,G.pl)))}
      if(m||ladunek.mam()||hypot(VIV.x-ja.x,VIV.z-ja.z)>7)return;
      KOLEJ.forEach((g,i)=>{if(!jest(i))return;const p=viv(i),y=W.ziemia(p.x,p.z);daje(patrzy(p.x,y+.45,p.z,2.9,.32,[.28,.32,.22])*1.01,()=>of(GAT[g].es,GAT[g].pl,g==='higuera'?'Cógela':'Cógelo',()=>{const n=npc.maria;if(corro.poziom('maria')<-1&&n&&n.jest!==false&&!n.wDomu&&hypot(n.x-ja.x,n.z-ja.z)<12)return rzuca('maria',...ROZM.nie,1);DZ.stuk();poznaj(GAT[g].es,GAT[g].pl,null,true);zrob('arbol',{co:'bierz',i})}))})},
    opcje(id){return[{es:'¿Puedo plantar un árbol?',pl:'Mogę posadzić drzewo?',f:()=>mow(id,...(id==='maria'?ROZM.gdzie:id==='pedro'?ROZM.hoyos:ROZM.otro))}]},
    cele(){if(ja.jask)return[];const l=[];for(const q of M){const d=hypot(q.x-ja.x,q.z-ja.z);if(d>40||!q.g?.visible)continue;const a=A()[q.i],y=W.ziemia(q.x,q.z);if(!a){if(d<14)l.push({es:'el hoyo',pl:'dół',p:V(q.x,y+.10,q.z),r:.4,zyje:1,dal:14},{es:'la estaca',pl:'palik',p:V(q.x+.62*cos(q.k),y+.45,q.z-.62*sin(q.k)),r:.16,zyje:1,dal:14})}
        else{const G=GAT[a.t],H=mie(WYS,a.e);l.push({es:G.es,pl:G.pl,p:V(q.x,y+H*.66,q.z),r:max(.25,H*.28),zyje:1,dal:40});if(a.e<4&&d<12)l.push({es:'la estaca',pl:'palik',p:V(q.x+.13*cos(q.k),y+.5,q.z-.13*sin(q.k)),r:.12,zyje:1,dal:12});if(dojrz(a)&&d<14){const o=RZECZY[G.o],{kon}=galezie(a.t,5,q.i),c=kon.map(([x,Y,z])=>V(q.x+x*cos(q.k)+z*sin(q.k),y+Y-.25,q.z-x*sin(q.k)+z*cos(q.k))).sort((u,v)=>u.distanceTo(V(ja.x,ja.y+1.4,ja.z))-v.distanceTo(V(ja.x,ja.y+1.4,ja.z)))[0];l.push({es:o[0],pl:o[1],p:c,r:.25,zyje:1,dal:14})}}if(d<14&&!a?.k)l.push({es:'el montón de tierra',pl:'kopczyk ziemi',p:V(q.kop[0],y+.18,q.kop[1]),r:.35,zyje:1,dal:14})}
      if(L.g?.visible&&hypot(VIV.x-ja.x,VIV.z-ja.z)<14)KOLEJ.forEach((g,i)=>{if(!jest(i))return;const p=viv(i),y=W.ziemia(p.x,p.z);l.push({es:GAT[g].es,pl:GAT[g].pl,p:V(p.x,y+.72,p.z),r:.18,zyje:1,dal:12});if(i===2)l.push({es:'la lata',pl:'puszka',p:V(p.x,y+.28,p.z),r:.12,zyje:1,dal:9})});return l},
    tyk(dt){if((t+=dt)<.3)return;const kr=t;t=0;if(!S())return;for(const q of M)widok(q);
      const bl=!ja.jask&&hypot(VIV.x-ja.x,VIV.z-ja.z)<90;if(bl)szkolka();if(L.g){L.g.visible=bl;L.s.forEach((o,i)=>o.visible=bl&&jest(i))}
      /* ktoś z sąsiadów zauważa posadzone drzewko */
      if((cisza-=kr)>0||!P.arbM?.length||ja.jask||otwarte())return;cisza=1;const [i,g]=P.arbM[0],a=A()[i];if(!a){P.arbM.shift();return zapisz()}if(!a.k||a.e<.5)return;
      for(const id in npc){const n=npc[id];if(!n||n.jest===false||n.wDomu||n.dom||n.iz||n.lezy||hypot(n.x-ja.x,n.z-ja.z)>4.2||abs(n.y-ja.y)>1.5||corro.poziom(id)<0)continue;P.arbM.shift();lubGo(id,1);zapisz();const l=ROZM.widzi(g);rzuca(id,...l[(i+id.length)%l.length]);cisza=14;return}}}}
for(const [x,z] of [viv(0),viv(2),viv(3),viv(5)].map(q=>[q.x,q.z]))X.przeszkody.push({x,z,r:.24});
