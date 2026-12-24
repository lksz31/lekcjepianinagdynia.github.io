/* Stół do gry w litery: prawdziwe siedzenie naprzeciwko mieszkańca. Blat i stołki stoją w malowanym świecie,
   a plansza, stojaki i płytki rysują się po farbie, więc litery są ostre. Układ odniesienia: +z to moja strona stołu. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {N,PKT,rama,pole,rysujPlansze} from './litery.js';
const {THREE,kl,mix}=X,{PI,sin,cos,min,max,hypot,exp}=Math,DRUK='"Alegreya Sans",system-ui,sans-serif',REKA='Caveat,"Segoe Print",cursive';
export const BLAT=.755,SIEDZ=1.14,BOK=1.46;const PL=.80,SRO=-.085,STO=.50,NACH=.92,ROZ=.0675,AB='abcdefghijklmnopqrstuvwxyzñ';
const v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),_o=v3(),_q=v3();
/* miejsca przy stole: zakładający partię, naprzeciwko mieszkaniec, po bokach osoby, które się dosiadły */
export const STRONY=[0,PI,PI/2,-PI/2];

/* ---------- wspólne kształty ---------- */
let wsp=null;
function wspolne(){
  if(wsp)return wsp;const C=192,c=document.createElement('canvas');c.width=C*7;c.height=C*5;const g=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  const rys=()=>{g.fillStyle='#f3e2bb';g.fillRect(0,0,c.width,c.height);g.fillStyle='#c79c60';g.fillRect(0,C*4,C*2,C);g.fillStyle='#2b2620';for(let i=0;i<27;i++){const x=i%7*C,y=(i/7|0)*C,l=AB[i];g.textAlign='center';g.textBaseline='alphabetic';g.font=`800 ${C*.70}px ${DRUK}`;g.fillText(l.toUpperCase(),x+C*.46,y+C*.72);g.font=`800 ${C*.24}px ${DRUK}`;g.textAlign='right';g.fillText(PKT[l],x+C*.93,y+C*.90)}t.needsUpdate=true};rys();document.fonts?.load(`800 40px "Alegreya Sans"`).then(rys,()=>{});
  // płytka: zaokrąglony klocek, na wierzchu litera
  const a=.0620,r=.008,h=.0135,b=.0018,x=a/2-b,s=new THREE.Shape();s.moveTo(-x+r,-x);s.lineTo(x-r,-x);s.quadraticCurveTo(x,-x,x,-x+r);s.lineTo(x,x-r);s.quadraticCurveTo(x,x,x-r,x);s.lineTo(-x+r,x);s.quadraticCurveTo(-x,x,-x,x-r);s.lineTo(-x,-x+r);s.quadraticCurveTo(-x,-x,-x+r,-x);
  const kl0=new THREE.ExtrudeGeometry(s,{depth:h-2*b,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:4});kl0.translate(0,0,b-h/2);kl0.rotateX(-PI/2);const P0=kl0.attributes.position,N0=kl0.attributes.normal;
  const geo={};for(const l of [...AB,'']){const i=AB.indexOf(l),q=new THREE.PlaneGeometry(a-.006,a-.006).rotateX(-PI/2).translate(0,h/2+.0004,0).toNonIndexed(),n0=P0.count,n=n0+(l?q.attributes.position.count:0),p=new Float32Array(n*3),nn=new Float32Array(n*3),uv=new Float32Array(n*2);p.set(P0.array);nn.set(N0.array);
    for(let j=0;j<n0;j++){const g0=N0.getY(j)>.8;uv[j*2]=g0?(6.5/7):(1/7);uv[j*2+1]=.1}
    if(l){p.set(q.attributes.position.array,n0*3);nn.set(q.attributes.normal.array,n0*3);for(let j=0;j<q.attributes.uv.count;j++){uv[(n0+j)*2]=(i%7+q.attributes.uv.getX(j))/7;uv[(n0+j)*2+1]=1-((i/7|0)+1-q.attributes.uv.getY(j))/5}}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(p,3));G.setAttribute('normal',new THREE.BufferAttribute(nn,3));G.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo[l]=G}
  const m=(k,e=0,o={})=>new THREE.MeshStandardMaterial({map:t,color:k,roughness:.55,emissive:k,emissiveIntensity:0,emissiveMap:e?t:null,...o});
  const cie=document.createElement('canvas');cie.width=cie.height=64;const cg=cie.getContext('2d'),gr=cg.createRadialGradient(32,32,4,32,32,32);gr.addColorStop(0,'#1a0e06bb');gr.addColorStop(.55,'#1a0e0660');gr.addColorStop(1,'#1a0e0600');cg.fillStyle=gr;cg.fillRect(0,0,64,64);
  return wsp={geo,mat:{zw:m(0xffffff),nowa:m(0xfff0b8),ost:m(0xffdf96),wyb:m(0xffd05a)},cien:new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cie),transparent:true,depthWrite:false}),h}}
const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.7,...o});
const klocek=(a,b,c,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);return q};
const cienPod=(a,b,x,z)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(a,b).rotateX(-PI/2),wspolne().cien);q.position.set(x,.0012,z);q.renderOrder=1;return q};
/* podpórka na siedem płytek: niska listwa z przodu, wyższa ścianka od strony rywala */
function stojak(kol){const g=new THREE.Group(),m=mat(kol),d=mat(new THREE.Color(kol).multiplyScalar(.78));g.add(cienPod(.64,.17,0,.0),klocek(.51,.012,.086,m,0,.006,.004),klocek(.51,.064,.011,d,0,.038,-.028,-.42),klocek(.51,.017,.010,d,0,.018,.043));for(const q of [-1,1])g.add(klocek(.012,.050,.066,m,q*.258,.026,.006,-.10));return g}
function karteczka(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return{c,g:c.getContext('2d'),t,m:new THREE.MeshBasicMaterial({map:t,transparent:true}),k:''}}

/* ---------- jeden stół ---------- */
export function stworzStol({scena,karty,kam}){
  const A=wspolne(),swiat=new THREE.Group(),ost=new THREE.Group();let zyje=true,od=0,cel=1;
  /* blat i stołki w malowanym świecie */
  const blat=X.grupa(()=>{W.stol(BOK,BOK,BLAT-.03)});swiat.add(blat);
  const stolki=STRONY.map((a,i)=>{const g=X.grupa(()=>{X.daj('drewno',X.walec(.21,.20,.05,16),0,.455,0,0,0,0,0xd8b878);for(let j=0;j<3;j++){const k=j*PI*2/3+.5;X.daj('drewno',X.walec(.022,.028,.45,8),sin(k)*.14,.225,cos(k)*.14,0,cos(k)*.16,-sin(k)*.16,0x8a5a36)}});g.position.set(sin(a)*SIEDZ,0,cos(a)*SIEDZ);g.visible=i<2;swiat.add(g);return g});
  /* plansza: ramka, pola premiowe i podświetlenie miejsca pod literą */
  const pc=document.createElement('canvas');pc.width=pc.height=1408;const pt=new THREE.CanvasTexture(pc);pt.colorSpace=THREE.SRGBColorSpace;pt.anisotropy=8;const rysP=()=>{rysujPlansze(pc,Array(N*N).fill(''));pt.needsUpdate=true};rysP();document.fonts?.load(`800 40px "Alegreya Sans"`).then(rysP,()=>{});
  const deska=new THREE.Group();deska.add(cienPod(PL*1.16,PL*1.16,0,.01),klocek(PL+.016,.020,PL+.016,mat(0x6d4326),0,.010,0));const lico=new THREE.Mesh(new THREE.PlaneGeometry(PL,PL).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:pt,roughness:.75}));lico.position.y=.0206;deska.add(lico);deska.position.z=SRO;ost.add(deska);
  const znak=new THREE.Group(),zm=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,depthWrite:false});{const a=PL*pole,g=.0045;for(const [w,h,x,z] of [[a,g,0,-a/2+g/2],[a,g,0,a/2-g/2],[g,a,-a/2+g/2,0],[g,a,a/2-g/2,0]]){const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h).rotateX(-PI/2),zm);q.position.set(x,0,z);znak.add(q)}}znak.visible=false;ost.add(znak);
  const cienR=new THREE.Mesh(new THREE.PlaneGeometry(.085,.085).rotateX(-PI/2),A.cien);cienR.visible=false;cienR.renderOrder=2;ost.add(cienR);
  /* stojaki: mój jest zawsze od mojej strony */
  const KOLS=[0x9a6a40,0x7a4c2c,0x8c5a50,0x6a6a48],stoj=STRONY.map((_,i)=>{const g=stojak(KOLS[i]);g.visible=false;ost.add(g);return g});
  /* rzeczy na stole: dzwonek zatwierdza, worek wymienia, słownik podpowiada, kartka liczy punkty */
  const rz={},metki={};
  {const mo=mat(0xe0b040,{metalness:.55,roughness:.28}),cz=mat(0x3a2f2a),dz=new THREE.Group();dz.add(cienPod(.13,.13,0,0));const p=new THREE.Mesh(new THREE.CylinderGeometry(.040,.044,.010,28),cz);p.position.y=.005;const k=new THREE.Mesh(new THREE.SphereGeometry(.036,28,14,0,PI*2,0,PI/2),mo);k.position.y=.012;const g=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.012,12),mo);g.position.y=.052;const u=new THREE.Mesh(new THREE.SphereGeometry(.0095,14,10),mo);u.position.y=.060;dz.add(p,k,g,u);dz.userData={u,k};rz.dzwonek=dz;
   const w=new THREE.Group(),pl=mat(0xcdb48c,{roughness:.95}),pr=[[.001,0],[.040,.002],[.056,.018],[.060,.040],[.050,.064],[.030,.080],[.022,.086],[.031,.098],[.036,.108]].map(q=>new THREE.Vector2(...q));w.add(cienPod(.19,.19,0,0));const l=new THREE.Mesh(new THREE.LatheGeometry(pr,26),pl);l.material.side=THREE.DoubleSide;const s=new THREE.Mesh(new THREE.TorusGeometry(.0235,.0036,8,24).rotateX(PI/2),mat(0xb5483a));s.position.y=.086;w.add(l,s);rz.worek=w;
   const b=new THREE.Group(),ok=mat(0x2d5a8a,{roughness:.8}),ka=mat(0xf7efdc);b.add(cienPod(.20,.24,0,0),klocek(.128,.006,.172,ok,0,.004,0),klocek(.120,.026,.164,ka,.003,.019,0),klocek(.128,.006,.172,ok,0,.035,0),klocek(.007,.037,.172,ok,-.063,.0195,0));const n=karteczka(256,340);n.g.fillStyle='#2d5a8a';n.g.fillRect(0,0,256,340);n.g.strokeStyle='#e8cf88';n.g.lineWidth=5;n.g.strokeRect(16,16,224,308);const pis=()=>{n.g.fillStyle='#f4e2ac';n.g.textAlign='center';n.g.font=`700 62px ${REKA}`;n.g.fillText('palabras',128,130);n.g.font=`700 84px ${REKA}`;n.g.fillText('A–Z',128,236);n.t.needsUpdate=true};pis();document.fonts?.load('700 60px Caveat').then(pis,()=>{});const f=new THREE.Mesh(new THREE.PlaneGeometry(.126,.170).rotateX(-PI/2),n.m);f.position.y=.0386;b.add(f);rz.ksiazka=b;
   for(const k in rz){const n=karteczka(320,104);n.o=new THREE.Mesh(new THREE.PlaneGeometry(.112,.0364),n.m);n.o.rotation.x=-.95;metki[k]=n;ost.add(rz[k],n.o)}}
  const notka=karteczka(640,768),lk=new THREE.Mesh(new THREE.PlaneGeometry(.30,.36).rotateX(-PI/2),notka.m),lc=cienPod(.38,.43,0,0),listek=new THREE.Group();lk.position.y=.003;listek.add(lc,lk);ost.add(listek);
  const M={x:0,y:0,z:0,k:0};let ja=0,pion=false,widz=false,nad='',ile=2;const zaj=new Set();
  /* widok z mojego krzesła */
  const PAT={y:0,g:0,z:0,z0:0,we:0};let ukl=null;
  const UKL=p=>p?{oko:[.84,1.12],g:-.79,fov:80,rz:{dzwonek:[.01,.645],worek:[.19,.645],ksiazka:[-.185,.645]},listek:null}:{oko:[.76,1.0],g:-.565,fov:61,rz:{dzwonek:[.355,.53],worek:[.515,.49],ksiazka:[.60,.27]},listek:[-.592,.40,.07]};
  function ustaw(){ukl=UKL(pion);for(const k in rz){const [x,z]=ukl.rz[k];rz[k].position.set(x,0,z);metki[k].o.position.set(x,.020,z+(k==='ksiazka'?.105:.072))}listek.visible=!!ukl.listek&&!widz;if(ukl.listek){listek.position.set(ukl.listek[0],0,ukl.listek[1]);listek.rotation.y=ukl.listek[2]}
    stoj.forEach((g,i)=>{const a=STRONY[i]-STRONY[ja];g.position.set(sin(a)*STO,0,cos(a)*STO);g.rotation.y=a;g.visible=zaj.has(i)});stolki.forEach((g,i)=>{g.visible=zaj.has(i)});for(const k in rz){rz[k].visible=metki[k].o.visible=!widz}}
  const swiatowe=(x,y,z,o=_o)=>{const k=M.k+STRONY[ja],c=cos(k),s=sin(k);return o.set(M.x+x*c+z*s,M.y+y,M.z-x*s+z*c)};
  /* płytki */
  const kafle=new Set();
  function kafel(l,x,y,z,czek=0){const m=new THREE.Mesh(A.geo[l],A.mat.zw),k={m,l,p:v3(x,y,z),q:new THREE.Quaternion(),czek,luk:0,cp:v3(x,y,z),cq:new THREE.Quaternion(),sz:11};m.position.copy(k.p);ost.add(m);kafle.add(k);return k}
  const usun=k=>{if(k&&kafle.delete(k))ost.remove(k.m)},litera=(k,l)=>{k.l=l;k.m.geometry=A.geo[l]},wyglad=(k,n)=>{k.m.material=A.mat[n]};
  const _e=new THREE.Euler(0,0,0,'YXZ'),gdzie=(k,x,y,z,ry=0,rx=0,rz0=0)=>{k.cp.set(x,y,z);k.cq.setFromEuler(_e.set(rx,ry,rz0))};
  const srP=i=>[(-.5+rama+(i%N+.5)*pole)*PL,(-.5+rama+((i/N|0)+.5)*pole)*PL+SRO];
  const naPole=(k,i)=>{const [x,z]=srP(i);gdzie(k,x,.0206+A.h/2,z)};
  /* j – które miejsce na stojaku, s – strona stołu względem mnie */
  const naStojak=(k,j,s=ja,wys=0)=>{const a=STRONY[s]-STRONY[ja],x=(j-3)*ROZ,y=.0415+wys,z=STO+.004+wys*.25,c=cos(a),d=sin(a);gdzie(k,x*c+z*d,y,-x*d+z*c,a,NACH)};
  const doWorka=(k,j)=>{const [x,z]=ukl.rz.worek;gdzie(k,x-.075+(j%3)*.018,.012+j*.011,z+.02-(j%2)*.03,.4+j*.5)},zWorka=()=>{const [x,z]=ukl.rz.worek;return[x,.09,z]};
  /* celowanie */
  const pr=new THREE.Raycaster(),_n=new THREE.Vector2();
  const promien=m=>{pr.setFromCamera(_n.set(m.x/innerWidth*2-1,1-m.y/innerHeight*2),kam);const k=-(M.k+STRONY[ja]),c=cos(k),s=sin(k),o=pr.ray.origin,d=pr.ray.direction,a=o.x-M.x,b=o.z-M.z;return{o:v3(a*c+b*s,o.y-M.y,-a*s+b*c),d:v3(d.x*c+d.z*s,d.y,-d.x*s+d.z*c)}};
  const plaszcz=(m,y)=>{const {o,d}=promien(m);if(d.y>-.02)return null;const t=(y-o.y)/d.y;return t>0&&t<4?v3(o.x+d.x*t,y,o.z+d.z*t):null};
  const ekran=p=>{swiatowe(p.x,p.y,p.z,_q).project(kam);return[(_q.x*.5+.5)*innerWidth,(.5-_q.y*.5)*innerHeight,_q.z<1]};
  const poleW=p=>{if(!p)return-1;const x=(p.x/PL+.5-rama)/pole,y=((p.z-SRO)/PL+.5-rama)/pole,a=Math.floor(x),b=Math.floor(y);return a>=0&&b>=0&&a<N&&b<N?b*N+a:-1};
  const blisko=(m,p,r)=>{const [x,y,ok]=ekran(p);return ok?hypot(m.x-x,m.y-y)-r:9e9};
  const promienPx=(p,r)=>{const [a,b]=ekran(p),k=cos(0);_q.copy(p);const [c,d]=ekran(v3(p.x+r,p.y,p.z));return hypot(a-c,b-d)*k};
  function rzecz(m){let naj=6,co='';for(const k in rz){const p=rz[k].position.clone();p.y=.03;const r=max(24,promienPx(p,k==='ksiazka'?.085:.066)),d=blisko(m,p,r);if(d<naj){naj=d;co=k}}return widz?'':co}
  /* kartki */
  const opisz=(k,es,pl='',waz=false)=>{const n=metki[k],kk=es+pl+waz;if(n.k===kk)return;n.k=kk;const g=n.g;g.clearRect(0,0,320,104);if(es){g.fillStyle=waz?'#ffdf7a':'#f7efdc';g.beginPath();g.roundRect(4,8,312,88,12);g.fill();g.strokeStyle='#b99a63';g.lineWidth=4;g.stroke();g.textBaseline='middle';g.font=`700 58px ${REKA}`;const a=g.measureText(es).width;g.font=`700 40px ${DRUK}`;const b=pl?g.measureText(pl).width+14:0,s=min(1,292/(a+b));g.save();g.translate(160,53);g.scale(s,s);g.textAlign='left';g.fillStyle='#1c4f9c';g.font=`700 58px ${REKA}`;g.fillText(es,-(a+b)/2,0);g.fillStyle='#2b2a33';g.font=`700 40px ${DRUK}`;g.fillText(pl,-(a+b)/2+a+14,2);g.restore()}n.t.needsUpdate=true};
  function zapis({tytul,cel:do_,osoby,zlote}){const k=JSON.stringify([tytul,do_,osoby,zlote]);if(notka.k===k)return;notka.k=k;const g=notka.g;g.clearRect(0,0,640,768);g.fillStyle='#fbf5e4';g.fillRect(0,0,640,768);g.fillStyle='#8fb0d048';for(let y=140;y<760;y+=66)g.fillRect(24,y,592,3);g.fillStyle='#a43a22';g.textBaseline='alphabetic';g.textAlign='left';g.font=`700 80px ${REKA}`;g.fillText(tytul,34,92);g.textAlign='right';g.font=`700 60px ${REKA}`;g.fillText('do '+do_,606,90);let y=186;
    const hh=osoby.length>2?72:86;for(const [i,p,ruch] of osoby){g.textAlign='left';g.fillStyle=ruch?'#1c4f9c':'#2b2a33';g.font=`700 ${hh}px ${REKA}`;g.fillText((ruch?'→ ':'')+i,34,y,440);g.textAlign='right';g.font=`700 ${hh+10}px ${REKA}`;g.fillText(p,606,y);y+=hh+2}
    y+=osoby.length>2?16:30;g.fillStyle='#a43a2266';g.fillRect(34,y-62,572,4);g.textAlign='left';for(const [es,pl,jest] of zlote){g.fillStyle=jest?'#7a8a5a':'#1c4f9c';g.font=`700 70px ${REKA}`;const e='★ '+es,w=g.measureText(e).width;g.fillText(e,34,y);if(jest)g.fillRect(34,y-20,w+4,6);g.fillStyle='#4a4553';g.font=`500 42px ${DRUK}`;g.fillText(pl,34,y+44,572);y+=osoby.length>2?108:122}notka.t.needsUpdate=true}
  /* ustawienie w świecie */
  function poloz(m,strona,{pionowo=false,obserwuje=false}={}){Object.assign(M,m);ja=strona;pion=pionowo;widz=obserwuje;swiat.position.set(M.x,M.y,M.z);swiat.rotation.y=M.k;ost.position.set(M.x,M.y+BLAT,M.z);ost.rotation.y=M.k+STRONY[ja];M.y+=BLAT;scena.add(swiat);(widz?scena:karty).add(ost);ustaw()}
  /* w trzy osoby stołki stoją dalej, żeby nikt nie zasłaniał planszy */
  const daleko=()=>SIEDZ+(ile>2?.26:0),miejsce=i=>{const d=daleko(),a=M.k+STRONY[i];return{x:M.x+sin(a)*d,z:M.z+cos(a)*d,k:a+PI,y:M.y-BLAT}};
  function siada(i,h,podl){const g=stolki[i];/* stołek ma wysokość dobraną do wzrostu */g.position.y=podl-(M.y-BLAT);g.scale.y=max(.35,h/.48);zaj.add(i);ustaw()}
  function wstaje(i){zaj.delete(i);ustaw()}
  /* każda klatka */
  function tyk(dt,t){if(!zyje)return false;od=kl(od+(cel?dt*1.7:-dt*2.6));const e=1-Math.pow(1-od,3);swiat.scale.set(mix(.55,1,e),mix(.04,1,e),mix(.55,1,e));ost.scale.setScalar(mix(.5,1,kl(od*2-1)));ost.visible=od>.5;
    for(const k of kafle){if(k.czek>0){k.czek-=dt;if(k.czek<=0){k.luk=hypot(k.cp.x-k.p.x,k.cp.z-k.p.z)}k.m.visible=k.widok!==0;continue}const a=1-exp(-dt*k.sz),d=hypot(k.cp.x-k.p.x,k.cp.z-k.p.z);k.p.lerp(k.cp,a);k.q.slerp(k.cq,a);k.m.position.copy(k.p);if(k.luk>.05)k.m.position.y+=sin(PI*kl(1-d/k.luk))*min(.16,k.luk*.35);k.m.quaternion.copy(k.q)}
    if(rz.dzwonek.userData.b>0){const b=rz.dzwonek.userData.b-=dt*3;rz.dzwonek.userData.u.position.y=.060-max(0,b-.6)*.02;rz.dzwonek.rotation.z=sin(b*40)*.03*max(0,b)}
    for(const k in rz){const s=nad===k?1.10:1,q=rz[k].scale.x;rz[k].scale.setScalar(mix(q,s,1-exp(-dt*14)))}zm.opacity=.75+sin(t*6)*.2;
    if(!cel&&od<=0){zwolnij();return false}return true}
  function zwolnij(){if(!zyje)return;zyje=false;scena.remove(swiat);ost.removeFromParent();swiat.traverse(o=>o.geometry&&o.geometry.dispose());ost.traverse(o=>{if(o.isMesh&&!Object.values(A.geo).includes(o.geometry))o.geometry.dispose()});pt.dispose();lico.material.dispose();for(const n of [notka,...Object.values(metki)])n.t.dispose(),n.m.dispose();kafle.clear()}
  /* kamera: siedzenie, rozglądanie się i pochylenie nad planszę */
  const _kp=v3(),_kq=new THREE.Quaternion(),_ke=new THREE.Euler(0,0,0,'YXZ');
  function kamera(k,dt){PAT.we=kl(PAT.we+(cel?dt/1.1:-dt/.8));const e=PAT.we*PAT.we*(3-2*PAT.we);PAT.z=mix(PAT.z,PAT.z0,1-exp(-dt*9));const [oy,oz]=ukl.oko,z=PAT.z,y=mix(oy,pion?.86:.74,z),zz=mix(oz,pion?.42:.34,z),g=mix(ukl.g,pion?-1.02:-1.10,z)+PAT.g;swiatowe(0,y,zz,_kp);_kq.setFromEuler(_ke.set(g,M.k+STRONY[ja]+PAT.y,0));const kat=(M.k+STRONY[ja]+PAT.y+PI);
    k.position.lerp(_kp,e);k.quaternion.slerp(_kq,e);const f=mix(k.fov,mix(ukl.fov,pion?70:52,z),e);if(Math.abs(f-k.fov)>.02){k.fov=f;k.updateProjectionMatrix()}k.updateMatrixWorld();const d=k.getWorldDirection(_q);return{k:Math.atan2(d.x,d.z),g:Math.asin(kl(d.y,-1,1)),kat}}
  const patrz=(a,b,s)=>{PAT.y=kl(PAT.y-a*s,-1.5,1.5);PAT.g=kl(PAT.g-b*s,-.75,.85)},pochyl=d=>{PAT.z0=kl(PAT.z0+d);if(d>0){PAT.y*=.6;PAT.g*=.6}},prosto=()=>{PAT.y=PAT.g=0};
  return{M,PAT,A,poloz,miejsce,siada,wstaje,kafel,usun,litera,wyglad,naPole,naStojak,doWorka,zWorka,gdzie,srP,swiatowe,plaszcz,ekran,poleW,blisko,promienPx,rzecz,opisz,zapis,tyk,kamera,patrz,pochyl,prosto,rz,ost,
    zwin(){cel=0},ile(n){ile=n;stolki.forEach((g,i)=>{const a=STRONY[i],d=daleko();g.position.x=sin(a)*d;g.position.z=cos(a)*d})},czyZwija:()=>!cel,zyje:()=>zyje,zwolnij,dzyn(){rz.dzwonek.userData.b=1},nad(k){nad=k},obrocPion(p){if(p===pion)return;pion=p;ustaw()},stojakPod:p=>p&&p.z>STO-.075&&p.z<STO+.10&&Math.abs(p.x)<.29,
    cel(i){znak.visible=i>=0;if(i>=0){const [x,z]=srP(i);znak.position.set(x,.0222,z)}},cien(p){cienR.visible=!!p;if(p)cienR.position.set(p.x,Math.abs(p.x)<PL/2&&Math.abs(p.z-SRO)<PL/2?.0218:.0014,p.z)},STO,widz:()=>widz};
}
