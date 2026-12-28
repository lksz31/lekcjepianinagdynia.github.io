/* Lina z węzłem nad jeziorem (pomysł OP: „lina, na której można się rozbujać”). Wisi na gałęzi dębu przy płaskim brzegu, a cienki sznurek trzyma ją przy trawie.
   Łapie się ją i leci nad wodę. Póki palec dotyka ekranu (albo trzyma się klawisz ruchu), łapy trzymają; nad głęboką wodą wystarczy go podnieść, a na komputerze także
   kliknąć albo nacisnąć spację. Nad trawą i nad płycizną nic się nie dzieje. Kto się nie puści, wraca na brzeg i zsiada; kto dalej trzyma, odbija się jeszcze raz, wyżej.
   Ruch w przód i w tył w rytm lotu dokłada rozmachu. Skok nie zaczyna się, gdy ktoś pływa tam, gdzie się spadnie.
   Lina puszczona buja się sama i trzeba ją ściągnąć sznurkiem. Wahadło jest liczone naprawdę: kat – odchylenie w stronę wody, om – prędkość. Lot i plusk: rzuc() w salto.js. */
import * as X from './silnik.js';import * as W from './swiat.js';
import {lina} from './most.js';import {zawczasu} from './zawczasu.js';import {KRAS} from './kras-uklad.js';import {MYSLI} from './cuerda-dane.js';
const {THREE,V,scena,czas,grupa,daj,walec,rng,pek}=X,{sin,cos,hypot,abs,min,max,PI,exp,sqrt,asin}=Math;
export const LINA_J={x:28.8,z:72,y:7.5,r:4.9};
const {x:LX,z:LZ,y:LY,r:L}=LINA_J,LAD=-.61,OMK=9.8/L,GLOWA=4.42,DLON=[3.98,4.13],BOK=-.13,OCZY=1.17,G=12,MAKS=.80;
/* kołek na brzegu; trawa wokół jest wydeptana */
const KOL={x:LX+.52,z:LZ+L*sin(LAD)-.55};X.WYDEPTANE.push([LX,LZ+L*sin(LAD)-.1,1.15]);
/* gałąź z liśćmi: l – punkty, a, b – grubość na początku i na końcu, bocz – odgałęzienia [gdzie, dx, dy, dz, wielkość kępy] */
function galaz(l,a,b,bocz,r,kol=0x8a6a4c){const C=new THREE.CatmullRomCurve3(l.map(q=>V(...q))),m=9,rura=(C,a,b,n)=>{const g=new THREE.TubeGeometry(C,n,1,m),p=g.attributes.position,o=V();for(let i=0;i<p.count;i++){const j=i/(m+1)|0,t=j/n,c=C.getPointAt(min(1,t));o.fromBufferAttribute(p,i).sub(c).multiplyScalar((a+(b-a)*Math.pow(t,.8))*(1+.10*sin(i%(m+1)/m*6.283*2+t*7)+.08*sin(t*23)));p.setXYZ(i,c.x+o.x,c.y+o.y,c.z+o.z)}g.computeVertexNormals();daj('kora',g,0,0,0,0,0,0,kol)};rura(C,a,b,26);
  const ile=n=>X.dotyk?n*.6|0:n,lis=(p,s,n)=>{for(let i=0;i<n;i++){const q=r()*6.283,u=r()*2-1,v=sqrt(1-u*u)*s;pek('dab',p.x+cos(q)*v,p.y+u*s*.55,p.z+sin(q)*v,cos(q)*.6,u*.5+.6,sin(q)*.6,.26+r()*.2,.62+.36*max(0,u*.5+.5)+r()*.1)}};
  for(const [t,dx,dy,dz,s] of bocz){const A=C.getPointAt(t),B=A.clone().add(V(dx*.5,dy*.5+.05,dz*.5)),E=A.clone().add(V(dx,dy,dz));rura(new THREE.CatmullRomCurve3([A,B,E]),(a+(b-a)*t)*.5,.015,8);lis(E,s,ile(60));lis(B,s*.55,ile(18))}lis(C.getPointAt(1),.55,ile(45))}
export function stworzCuerda({ja,P,npc,osoby,skok,DZ,poznaj,doSiebie,zapisz,wolno}){
  let g=null,sz=null,st='brzeg',kat=LAD,om=0,t0=0,palce=new Set(),chce=0,byl=false,raz=0,ost=-99,wid=true,stare=9;const p=V(),q_=V(),lk=[V(),V()],N=14,o=new THREE.Object3D();
  const jest=()=>ja.law?.hus===3,wezel=(k=kat,d=L)=>[LX,LY-cos(k)*d,LZ+sin(k)*d];
  function zbuduj(){if(g)return;const r=rng(4107),g0=W.ziemia(29.7,66.5),ky=W.ziemia(KOL.x,KOL.z);KOL.y=ky+.46;
    scena.add(grupa(()=>{galaz([[29.7,g0+2.5,66.5],[29.6,g0+3.15,67.2],[29.42,LY-1.05,68.4],[29.15,LY-.50,69.7],[28.9,LY-.16,71.1],[28.7,LY+.10,72.6],[28.5,LY+.34,73.8]],.19,.05,[[.42,.9,.7,.2,.6],[.6,-.9,.6,.5,.65],[.78,.8,.45,.6,.55],[.9,-.5,.5,.6,.5]],r);
      for(let i=0;i<4;i++)daj('lina',new THREE.TorusGeometry(.10,.022,6,16),LX,LY+.02,LZ+(i-1.5)*.04,0,0,0,0xcdb891);
      daj('drewno',walec(.032,.044,.78,8),KOL.x,ky+.16,KOL.z,0,.07,-.04,0x8d7f6b);for(const y of [0,.018,.036])daj('lina',new THREE.TorusGeometry(.040,.007,5,14).rotateX(PI/2),KOL.x,KOL.y-.02+y,KOL.z,0,.06,0,0xd8cba8);
      /* reszta sznurka w pętlach na trawie */for(let i=0;i<5;i++)daj('lina',new THREE.TorusGeometry(.15+i*.012,.007,5,26).rotateX(PI/2),KOL.x+.26+(r()-.5)*.05,ky+.022+i*.010,KOL.z-.05+(r()-.5)*.05,r()*6,(r()-.5)*.1,0,0xd8cba8)}));
    g=grupa(()=>{lina([V(0,0,0),V(0,-L/2,0),V(0,-L,0)],.024,0xcdb891,12,.08);daj('lina',new THREE.SphereGeometry(.085,12,9).scale(1,1.15,1),0,-L+.12,0,0,0,0,0xc4ae86);for(const e of [-1,1])daj('lina',new THREE.TorusGeometry(.055,.024,6,14),0,-L+.12+e*.035,0,e*.7,PI/2+e*.35,0,0xc4ae86);for(let i=0;i<9;i++)daj('lina',walec(.004,.007,.24,4),(r()-.5)*.05,-L-.04,(r()-.5)*.05,0,(r()-.5)*.5,(r()-.5)*.5,0xcdb891)});g.position.set(LX,LY,LZ);scena.add(g);
    sz=new THREE.InstancedMesh(new THREE.CylinderGeometry(.007,.007,1,5).rotateX(PI/2),new THREE.MeshStandardMaterial({color:0xd8cba8,roughness:.95}),N);sz.frustumCulled=false;scena.add(sz);poloz()}
  zawczasu('cuerda',()=>zbuduj());
  /* lina i cienki sznurek: zwisa między węzłem a kołkiem, a nadmiar leży na trawie i na wodzie */
  function poloz(){g.rotation.x=-kat;if(abs(stare-kat)<.0008)return;stare=kat;const [x,y,z]=wezel(kat,L-.02),d=hypot(x-KOL.x,y-KOL.y,z-KOL.z),zw=min(1.5,sqrt(max(0,.375*d*(max(d+.05,1.9+max(0,d-1.2)*1.06)-d)))),a=V(),b=V(),pt=(i,v)=>{const u=i/N;v.set(x+(KOL.x-x)*u,y+(KOL.y-y)*u-4*zw*u*(1-u),z+(KOL.z-z)*u);v.y=max(v.y,(i&&i<N)?max(KRAS.woda+.01,W.ziemia(v.x,v.z)+.02):v.y)};
    pt(0,a);for(let i=0;i<N;i++){pt(i+1,b);o.position.copy(a).add(b).multiplyScalar(.5);o.lookAt(b);o.scale.set(1,1,a.distanceTo(b)*1.03);o.updateMatrix();sz.setMatrixAt(i,o.matrix);a.copy(b)}sz.instanceMatrix.needsUpdate=true}
  /* druga osoba na linie: widać to po tym, gdzie wisi */
  const inny=()=>{for(const i in osoby){const q=osoby[i];if(q.jest!==false&&q.siad&&abs(q.x-LX)<.5&&abs(q.z-LZ)<3.6&&q.y>1.75)return q}return null};
  const kolo=(x,z)=>hypot(ja.x-x,ja.z-z);
  function oferty(daje,patrzy,of){if(!g||jest()||ja.plyn||ja.lot||kolo(LX,LZ-3)>4||!wolno()||ja.law||inny())return;
    if(st==='brzeg'){const [x,y,z]=wezel();daje(patrzy(x,y+.2,z,2.7,.45,[.45,.6,.35]),()=>of('la cuerda','lina','Agárrate',lap))}
    else if(st==='luz')daje(patrzy(KOL.x,KOL.y,KOL.z,2.7,.45,[.45,.35,.4]),()=>of('el cordel','sznurek','Tira del cordel',()=>{poznaj('el cordel','sznurek',null,true);st='ciag';t0=0;DZ.wez?.()}))}
  function lap(){if(!skok.wolno())return doSiebie(['Con las manos ocupadas, no.','Z zajętymi rękami nie.']);const m={x:ja.x,z:ja.z,y:ja.y,k:0};ja.idzie=null;ja.law={hus:3,m,b:{...m},x:ja.x,z:ja.z,y:ja.y,k:0,t:0,k0:ja.k,pchn:0,n:0};st='ja';om=0;chce=0;byl=false;palce.clear();DZ.wez?.();poznaj('la cuerda','lina',null,true);poznaj('agarrarse','trzymać się, łapać się',null,true);if((P.cue||0)<2)setTimeout(()=>jest()&&doSiebie(MYSLI.jak),700)}
  /* gdzie się spadnie, gdy puści się teraz */
  const lot=()=>{const d=GLOWA,vz=d*cos(kat)*om,vy=d*sin(kat)*om,H=max(.2,ja.y+1-KRAS.woda),T=(vy+sqrt(vy*vy+2*G*H))/G;return{vz,vy,z:ja.z+vz*T}};
  const ktosTam=z=>[...Object.values(npc),...Object.values(osoby)].some(q=>q.jest!==false&&hypot(q.x-ja.x,q.z-z)<1.8&&q.y<KRAS.woda+.6);
  function pusc(){const l=lot();if(l.z<73.2||l.z>79)return false;if(ktosTam(l.z)){if(czas.value-ost>5){ost=czas.value;doSiebie(MYSLI.ojo)}chce=0;return false}
    ja.law=null;st='luz';P.cue=min(9,(P.cue||0)+1);zapisz();DZ.skrzyp?.(.2);poznaj('soltar','puszczać',null,true);skok.rzuc(l.vz,l.vy);return true}
  /* z powrotem nad trawą: zsiada i odkłada linę na miejsce */
  function zsiadz(){ja.law=null;st='brzeg';kat=LAD;om=0;ja.skokL={x:ja.x,z:69.05,t:0,z0:ja.z,y0:ja.y};if(!raz++&&(P.cue||0)<1)setTimeout(()=>doSiebie(MYSLI.vuelta),500)}
  for(const [n,f] of [['pointerdown',e=>{if(jest())palce.add(e.pointerId)}],['pointerup',e=>{if(jest()){palce.delete(e.pointerId);if(!palce.size&&ja.law.t>.7)chce=.35}}],['pointercancel',e=>palce.delete(e.pointerId)]])addEventListener(n,f,true);
  function idz(dt,a,b){
    if(ja.skokL){const q=ja.skokL;q.t+=dt;const u=min(1,q.t/.45),e=u*u*(3-2*u),z=W.grunt(ja.x,q.z,3);ja.z=q.z0+(q.z-q.z0)*e;ja.y=q.y0+(z-q.y0)*u*u;ja.oczy+=(1.45-ja.oczy)*(1-exp(-dt*8));ja.vx=ja.vz=0;if(u>=1){ja.skokL=null;ja.lad=1;DZ.krok('')}return true}
    const q=ja.law;if(q?.hus!==3)return false;q.t+=dt;ja.idzie=null;const rusza=hypot(a,b)>.3,trzyma=rusza||palce.size>0;if(byl&&!trzyma&&q.t>.7)chce=.35;byl=trzyma;chce=max(0,chce-dt);
    if(!q.pchn){if(q.t>.55){q.pchn=1;om=.62;DZ.skrzyp?.(.28);DZ.krok('')}}
    else{const zw=cos(ja.k)<0?-1:1,r=abs(b)>.3?Math.sign(b)*zw:0;if(r&&r===Math.sign(om)&&om*om+OMK*kat*kat<OMK*MAKS*MAKS)om+=r*.16*dt;const n=max(1,Math.ceil(dt/.02)),h=dt/n;for(let i=0;i<n;i++){om+=(-OMK*sin(kat)-om*.018)*h;kat+=om*h}
      if(chce>0&&pusc())return true;
      if(kat<-.42&&om>=0&&q.pchn===2){/* z powrotem na brzegu */if(!trzyma||chce>0){zsiadz();return true}q.pchn=1;q.n++;om=min(.62+q.n*.12,.95);const E=OMK*MAKS*MAKS-OMK*kat*kat;om=min(om,sqrt(max(.01,E)));DZ.skrzyp?.(.34);DZ.krok('')}
      if(om<0)q.pchn=2}
    const [,y,z]=wezel(kat,GLOWA),e=1-exp(-dt*(q.t<.55?8:60)),zc=z-.40*cos(kat);ja.x+=(LX+BOK-ja.x)*e;ja.z+=(zc-ja.z)*e;ja.y+=(y-OCZY-ja.y)*e;ja.oczy+=(OCZY-ja.oczy)*(1-exp(-dt*7));ja.vx=ja.vz=0;ja.sk=ja.vs=0;
    q.m.x=ja.x;q.m.z=z-.20;q.m.y=ja.y;q.b.x=ja.x;q.b.z=ja.z;q.b.y=ja.y;q.b.k=0;if(q.t<.9){const o=1-exp(-dt*6);ja.k+=Math.atan2(sin(-ja.k),cos(-ja.k))*o;ja.g+=(-.10-ja.g)*o}return true}
  return{oferty,idz,jest,skok(){if(jest()&&ja.law.t>.7)chce=.35},poz:()=>jest()?ja.law.m:null,
    dlonie(){if(!jest()||ja.law.t<.25)return null;for(const i of [0,1])lk[i].set(LX+(i?.012:-.012),LY-cos(kat)*DLON[i],LZ+sin(kat)*DLON[i]-.01);return{p:lk,k:0,ch:{os:p.set(0,cos(kat),-sin(kat))}}},
    /* po kroku osoby: lina puszczona, ściągana albo z kimś innym */
    rysuj(dt){const o=kolo(LX,LZ);if(!g){if(o>70)return;zbuduj()}g.visible=sz.visible=o<90;if(o>90)return;const i=jest()?null:inny();
      if(i){kat+=(asin(max(-.8,min(.8,(i.z+.20-LZ)/GLOWA)))-kat)*(1-exp(-dt*14));om=0;st='ktos'}else if(st==='ktos'){st=kat<-.4?'brzeg':'luz';if(st==='luz')om=.4}
      else if(st==='luz'){const n=max(1,Math.ceil(dt/.02)),h=dt/n;for(let j=0;j<n;j++){om+=(-OMK*sin(kat)-om*.28)*h;kat+=om*h}if(o>45){st='brzeg';kat=LAD;om=0}}
      else if(st==='ciag'){t0+=dt;const u=min(1,t0/1.5);kat+=(LAD-kat)*(1-exp(-dt*(1+u*5)));if(t0>2.2){st='brzeg';kat=LAD;om=0}}
      else if(st==='brzeg')kat=LAD+.004*sin(czas.value*1.3);
      if(o<60||jest())poloz()},
    stan:()=>({st,kat,om,chce,lot:jest()?lot().z:null})}}
