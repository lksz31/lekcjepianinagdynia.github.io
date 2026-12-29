/* Bruno, pies Quique. Chodzi za nim po śladach: do szkoły (na lekcji śpi za jego krzesłem), na La Cuesta, pod murek i do gołębi; gdy Quique jest w domu,
   Bruno leży na kocu pod drzwiami numeru 10. Je rano i wieczorem, gdy Quique napełni miskę. Kogo zna, tego wita, a pogłaskany z czasem kładzie się na grzbiet.
   Liczy go u siebie każda osoba, tak jak koty; głaskanie idzie przez en-brazos.js, więc widzą je wszyscy. Figura i pozy: perro-model.js, słowa: perro-dane.js. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {trasa} from './chodzenie.js';
import {przygotuj} from './gatos-model.js';
import {Pies,PP,krokiem} from './perro-model.js';
import {naPodw,DOM_P} from './palomeros-dom.js';
import {naCuescie,PODW} from './cuesta-uklad.js';
import {SILLAS} from './escuela.js';
import {deszcz} from './lluvia.js';
import {graj} from './nagrania.js';
import {zawczasu} from './zawczasu.js';
import {WIEDZA} from './pytania.js';
import {O_PSIE,GLASK,WIDZE,oBruno} from './perro-dane.js';
const {THREE,V,scena,grupa,daj,w,macierz,toczony,kl,gl,mix}=X,{sin,cos,PI,abs,hypot,min,max,atan2,random:L}=Math;
const lag=(t,dt)=>1-Math.exp(-dt*t),kat=a=>atan2(sin(a),cos(a)),F=DOM_P.gl/2,OD=1.05;
const m_=(x,z,k)=>{const p=naPodw(x,z,k);return{...p,y:PODW.y}};
/* miejsca przy domu nr 10: koc pod oknem, miska obok, cień przy gołębniku */
export const KOC=()=>m_(-.17,F+.42,.28),MISKA=()=>m_(-.84,F+.30,PI),KARMI=()=>m_(-.84,F+.96,PI);
export function stworzPerro({ja,S,P,npc,pogladz,zapisz,poznaj,mow,ludzie,liczy=()=>false,cicho=()=>false}){
  /* polecenia głosem (perro-ordenes.js): hak.krok prowadzi psa, dopóki słucha, hak.po rysuje to, co ma w pysku */let hak=null,B=null,T=0,hO=null,miska=null,zarcie=null,koc=null;const M={l:0},G=()=>P.perro??={v:0,z:0,d:0,o:{}};
  const grunt=(x,z,y)=>naCuescie(x,z,1)??W.grunt(x,z,y===undefined?1e9:y+.7),odl=(a,b)=>hypot(a.x-b.x,a.z-b.z);
  function buduj(){if(B||!DOM_P.k)return;przygotuj();const kot=new Pies();scena.add(kot.g);const p=KOC();B={kot,...p,v:0,sl:[],m:'koc',poza:'lezy',od:null,cisza:20,wita:40,t0:0,mok:0,pat:0,nowy:1};
    const r=X.rng(4177);koc=grupa(()=>w(macierz(p.x,p.y+.012,p.z,p.k),()=>{const g=new THREE.PlaneGeometry(.86,.60,26,18).rotateX(-PI/2),a=g.attributes.position,c=[];for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),b=max(abs(x)/.43,abs(z)/.30);a.setY(i,.012+.010*sin(x*19+z*7)*sin(z*17)+.016*gl(.62,.95,b)+r()*.003);const q=abs(((x+1)*9)%1-.5)<.13?0xe6d8b8:abs(((z+1)*8)%1-.5)<.13?0xc9b48c:0x5d7466,k=new THREE.Color(q).multiplyScalar(.86+r()*.2);c.push(k.r,k.g,k.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}));m.receiveShadow=true;m.applyMatrix4(macierz(p.x,p.y,p.z,p.k));koc_=m}));koc=koc_;scena.add(koc);
    const q=MISKA();miska=grupa(()=>daj('gladki',toczony([[0,.004],[.098,.004],[.104,0],[.116,0],[.122,.052],[.126,.055],[.116,.057],[.096,.018],[0,.016]],30),0,0,0,0,0,0,0x7f9a9a));zarcie=grupa(()=>{daj('kolor',new THREE.SphereGeometry(.098,18,10).scale(1,.24,1),0,.026,0,0,0,0,0xa8784c);for(let i=0;i<26;i++){const a=r()*6.28,o=Math.sqrt(r())*.080;daj('kolor',new THREE.SphereGeometry(.012,6,5),cos(a)*o,.046+r()*.004,sin(a)*o,0,0,0,[0x8a5a34,0xd8b27a,0xb0482e][i%3])}});for(const g of [miska,zarcie]){g.position.set(q.x,q.y,q.z);scena.add(g)}zarcie.visible=false}
  let koc_=null;zawczasu('perro',()=>[()=>przygotuj(),()=>buduj()]);
  /* pytania własnymi słowami: najpierw o psa, potem to, co dana osoba miała dotąd */const gdzieJest=()=>!B?'quique':/^(koc|misa)$/.test(B.m||'')?'casa':B.m==='klasa'?'escuela':'quique';for(const id in WIEDZA){const W_=WIEDZA[id],s=W_.slyszy;W_.slyszy=t=>oBruno(id,t,gdzieJest())||s?.(t)||null}
  /* ---------- gdzie ma być; null: idzie za Quique ---------- */
  const krzeslo=q=>{const s=q.siad?q:SILLAS[4],a=s.k;return{x:s.x-sin(a)*.86+cos(a)*.10,z:s.z-cos(a)*.86-sin(a)*.10,k:a+.5}};
  function gdzie(h){const q=npc.quique;if(M.l>.03&&(B.m==='misa'||odl(q||B,B)<9||odl(B,MISKA())<5)){const s=MISKA(),k=s.k+PI/2;return{x:s.x-sin(k)*.50,z:s.z-cos(k)*.50,k,n:'misa',p:'je'}}
    const dom=!q||q.iz||q.wDomu;if(dom&&q&&h<21.2&&h>6.6&&odl(q,W.DRZWI.nuria)>9){/* Quique wszedł gdzieś indziej (np. w gościnie): czeka przed wejściem */if(!B.czek&&odl(q,B)<6){const p=[...B.trop||[]].reverse().find(p=>odl(p,q)>1.5&&wolne(p.x,p.z))||B;B.czek={x:p.x,z:p.z,k:atan2(q.x-p.x,q.z-p.z)}}if(B.czek)return{...B.czek,n:'czeka',p:'lezy'}}else B.czek=null;
    if(dom||h>21.2||h<6.6)return{...KOC(),n:'koc',p:h>20.7||h<6.9||h>13&&h<15?'spi':'lezy'};
    if(q.siad||odl(q,SILLAS[4])<.7)return{...krzeslo(q),n:'klasa',p:'klasa'};
    const m=q.zaj?.m;if(m==='pal_apuntar'||m==='pal_comer'){const p=m_(-1.46,4.42,.62);return{...p,n:m,p:m==='pal_comer'?'siedzi':'lezy'}}
    if(m==='pal_sujetar'||m==='palomar_m')return{...(m==='palomar_m'?m_(.42,3.74,-1.1):m_(-.78,4.02,.9)),n:m,p:m==='palomar_m'?'siedzi':'lezy'};return null}
  /* ---------- droga ---------- */
  function droga(c){B.sl=[];const d=odl(c,B);if(d>1.4){const t=trasa(B.x,B.z,c.x,c.z);if(t)for(const p of t)B.sl.push({x:p.x,z:p.z})}B.sl.push({x:c.x,z:c.z,kon:1})}
  function krokDo(e,dt,v){const dx=e.x-B.x,dz=e.z-B.z,d=hypot(dx,dz);if(d<1e-4)return 0;const c=atan2(dx,dz),r=abs(kat(c-B.k)),ob=dt*(v>1.6?10:7);B.k+=kl(kat(c-B.k),-ob,ob);const s=min(d,B.v*gl(1.9,.4,r)*dt),a=r<.6?c:B.k;B.x+=sin(a)*s;B.z+=cos(a)*s;B.y=mix(B.y,grunt(B.x,B.z,B.y),lag(15,dt));return s}
  /* idzie po wierzchołkach; prawda, gdy doszedł */
  function idz(dt,vm){while(B.sl.length>1&&odl(B.sl[0],B)<.28)B.sl.shift();const e=B.sl[0];if(!e){B.v=mix(B.v,0,lag(9,dt));return true}const d=odl(e,B),ost=B.sl.length===1;if(ost&&d<.04){B.sl.shift();return true}B.v=mix(B.v,vm*(ost?min(1,.20+d*1.4):1),lag(6,dt));krokDo(e,dt,B.v);return false}
  /* ślad Quique: co kawałek zapisany punkt */
  function slad(q){const l=B.trop??=[],e=l.at(-1);if(!e||odl(e,q)>.32){if(e&&odl(e,q)>3)l.length=0;l.push({x:q.x,z:q.z});if(l.length>110)l.shift()}}
  function zaNim(q,dt){const l=B.trop,D=odl(q,B);if(!B.za){/* zaczyna od najbliższego punktu śladu, a gdy jest daleko, najpierw do niego dochodzi */B.za=1;let j=-1,m=1.6;l.forEach((p,i)=>{const d=odl(p,B);if(d<=m){m=d;j=i}});if(j>=0)l.splice(0,j);else if(D>1.6){const t=trasa(B.x,B.z,q.x,q.z);l.length=0;if(t)for(const p of t)l.push({x:p.x,z:p.z});l.push({x:q.x,z:q.z})}}
    while(l.length&&odl(l[0],B)<.24)l.shift();let s=0,a=B;for(const p of l){s+=odl(a,p);a=p}s=l.length?s+odl(a,q):D;const zost=s-OD,qv=q.v_||0;
    /* dogania truchtem, a gdy został daleko, biegiem */const cel=zost<.05&&qv<.3?0:kl(qv+zost*1.15,0,zost>5?4.8:3.4);B.v=mix(B.v,cel,lag(5,dt));if(B.v<.06&&zost<.3){B.v=0;return true}if(l.length)krokDo(l[0],dt,B.v);else if(D>OD)krokDo(q,dt,B.v);else B.v=0;return false}
  const wolne=(x,z,l=.22)=>abs(grunt(x,z,B.y)-B.y)<.22&&!X.przeszkody.some(p=>!p.zywy&&hypot(p.x-x,p.z-z)<(p.r||.3)+l)&&!W.sciany.some(s=>{const u=s.x2-s.x1,v=s.z2-s.z1,t=kl(((x-s.x1)*u+(z-s.z1)*v)/(u*u+v*v||1),0,1);return hypot(x-s.x1-u*t,z-s.z1-v*t)<(s.r||.2)+l});
  /* nikomu nie stoi na nogach: ustępuje o krok w bok */
  function ustap(dt){for(const o of ludzie()){const x=B.x-o.x,z=B.z-o.z,d=hypot(x,z);if(d>.62||d<1e-3||abs((o.y??B.y)-B.y)>.7||o.siad||o.wDomu)continue;const s=min(.62-d,.9*dt),a=B.x+x/d*s,b=B.z+z/d*s;if(wolne(a,b,.10)){B.x=a;B.z=b;B.y=mix(B.y,grunt(a,b,B.y),lag(15,dt))}}}
  /* Quique stoi: siada, obwąchuje okolicę, drapie się, w końcu się kładzie */
  function czas(q,dt){const c=B.c??={co:'stoi',t:.6,od:T};c.t-=dt;
    /* stanął w wąskim przejściu albo tuż przy ścianie: odchodzi kawałek dalej */if(!c.sp){c.sp=1;if(!wolne(B.x,B.z,.20)){let n=null;for(let i=0;i<16&&!n;i++)for(const o of [.6,.95,1.35]){const a=i*PI/8+B.k+PI,x=B.x+sin(a)*o,z=B.z+cos(a)*o;if(wolne(x,z,.26)&&hypot(x-q.x,z-q.z)>.8){n={x,z,kon:1};break}}if(n){B.sl=[n];c.co='idzie';c.t=3}}}if(c.co==='idzie'){const st=idz(dt,.75);if(st||c.t<-5){c.co='weszy';c.t=1.8+L()*2;B.sl=[]}return null}
    if(c.t<=0){const r=L(),dl=T-c.od;if(dl>16&&r<.62){c.co='lezy';c.t=9+L()*9}else if(r<.40&&!liczy()){const a=L()*6.28,o=.7+L()*1.1,x=q.x+cos(a)*o,z=q.z+sin(a)*o;if(wolne(x,z)){B.sl=[{x,z,kon:1}];c.co='idzie';c.t=3}else{c.co='weszy';c.t=1.6}}else if(r<.50){c.co='drapie';c.t=2.4}else{c.co='siedzi';c.t=4+L()*6}}
    if(c.co==='siedzi'||c.co==='stoi')B.k+=kat(atan2(q.x-B.x,q.z-B.z)-B.k)*lag(2,dt);return c.co}
  const osoba=()=>{let n=null,D=1e9;for(const o of ludzie()){const d=odl(o,B)+abs((o.y??B.y)-B.y)*.8;if(d<D){D=d;n=o}}return[n,D]};
  const szczek=(g=1)=>{if(cicho())return;const e=X.kam.matrixWorld.elements,dx=B.x-X.kam.position.x,dz=B.z-X.kam.position.z,d=hypot(dx,dz)||1;if(d>38)return;graj('pies',.26*g*(1-d/38)**2,{v:1.12+L()*.05,pan:kl((e[0]*dx+e[2]*dz)/d,-1,1)*.6});B.szcz=T};
  /* ---------- co klatkę ---------- */
  function tyk(dt,h,dz){if(!B){if(!npc.quique)return;buduj();if(!B)return}dt=min(.1,dt);T+=dt;const q=npc.quique,pk=X.kam.position,dk=hypot(B.x-pk.x,B.z-pk.z),lad=hO===null||abs(kat((h-hO)/24*2*PI))*24/(2*PI)>.7;hO=h;
    if(q){const vx=B.qx===undefined?0:hypot(q.x-B.qx,q.z-B.qz)/max(dt,.001);q.v_=mix(q.v_||0,vx>9?0:vx,lag(6,dt));B.qx=q.x;B.qz=q.z;slad(q)}
    /* miska: sypie ten, kto przy niej kuca */const s=MISKA();if(lad)M.l=0;if([q,npc.nuria].some(q=>q?.zaj?.m==='pal_perro'&&odl(q,KARMI())<.7)){M.t=(M.t||0)+dt;if(M.t>1.6&&M.t<4)M.l=min(1,M.l+dt/1.6)}else M.t=0;if(B.poza==='je')M.l=max(0,M.l-dt*.030);zarcie.visible=M.l>.02;zarcie.scale.set(.6+.4*M.l,max(.12,M.l),.6+.4*M.l);
    const c=B.cel=gdzie(h),cx=c||q;let co=null;
    /* po wczytaniu, po śnie i gdy został daleko, a nikt nie patrzy, jest od razu na miejscu */
    const D=cx?odl(cx,B):0;if(B.nowy||lad&&dk>14&&hypot(cx.x-pk.x,cx.z-pk.z)>14||D>34&&dk>22&&hypot(cx.x-pk.x,cx.z-pk.z)>22){B.nowy=0;const p=c||{x:q.x-sin(q.k)*OD,z:q.z-cos(q.k)*OD,k:q.k};Object.assign(B,{x:p.x,z:p.z,k:p.k??0,y:grunt(p.x,p.z,(cx.y??0)+.3),v:0,sl:[],m:c?.n||null,trop:[],za:c?0:1,od:null,c:null})}
    const [o,d]=osoba(),od=B.od;B.wita-=dt;if(od&&T>od.do){B.od=od.po||null;B.m=null;B.za=0;B.c=null}
    const spoki=B.v<.4&&c?.p!=='je'&&h>6.9&&h<21&&!liczy();
    if(!B.od&&o&&B.wita<0&&spoki&&c?.n!=='klasa'&&d<7&&d>1.3&&abs((o.y??B.y)-B.y)<1.1&&(!c||c.p!=='spi')){/* poznaje i biegnie się przywitać */B.wita=170+L()*90;const a=atan2(B.x-o.x,B.z-o.z);droga({x:o.x+sin(a)*.95,z:o.z+cos(a)*.95});B.od={t:'wita',do:T+9};B.m=null}
    if(B.od?.t==='wita'){const st=idz(dt,2.9);if(st){const u=B.od.u??=T;B.k+=kat(atan2(o.x-B.x,o.z-B.z)-B.k)*lag(6,dt);co=T-u<1.5?'prosi':'mizia';if(!B.od.sz&&T-u>.25){B.od.sz=1;szczek()}B.od.do=min(B.od.do,u+5.5);if(d>2.4)B.od.do=min(B.od.do,T+.6)}}
    else if(B.od?.t==='glask'){B.v=0;const u=T-B.od.od;B.k+=kat(B.od.k-B.k)*lag(4,dt);co=B.od.lez?'lezyM':u>2.5&&B.od.br?'brzuch':u>5.2&&B.od.br===0&&(G().z||0)>1?'lapa':'mizia'}
    else if(B.od?.t==='czeka'){B.v=mix(B.v,0,lag(9,dt));if(o)B.k+=kat(atan2(o.x-B.x,o.z-B.z)-B.k)*lag(3,dt);co='siedzi'}
    else if(B.od?.t==='orden'){co=hak?.krok(dt,c,h)??null}
    else if(B.od?.t==='otrzasa'){B.v=0;co='otrzasa'}
    else if(c){B.za=0;B.c=null;if(B.m!==c.n){B.m=c.n;droga(c);B.t0=0}if(!B.sl.length&&odl(c,B)>.5&&c.n!=='misa')droga(c);const st=idz(dt,odl(c,B)>5?2.7:1.25);if(st){B.t0||=T;const t=T-B.t0;B.k+=kat(c.k-B.k)*lag(4,dt);co=c.p;if(c.p==='klasa')co=t<9?'siedzi':(t%95<14?'lezy':'spi');else if(c.p==='lezy')co=t<4?'siedzi':t%70>58?'spi':'lezy';else if(c.p==='siedzi'&&c.n==='pal_comer')co='siedzi'}}
    else if(q){B.m=null;const st=zaNim(q,dt);if(st&&(q.v_||0)<.25)co=czas(q,dt)??null;else B.c=null}
    if(!c||c.n!=='klasa'&&c.n!=='misa'&&B.poza!=='spi')ustap(dt);
    /* po deszczu się otrząsa */{const r=deszcz(dz,h),pod=c?.n==='koc'&&B.v<.1;if(r.pada>.25&&!pod)B.mok=1;else if(B.mok&&r.pada<.05&&B.v<.3&&!B.od&&co!=='spi'){B.mok=0;B.od={t:'otrzasa',do:T+1.7}}}
    rys(co,dt,h,dk,o,d,q)}
  function rys(co,dt,h,dk,o,d,q){const K=B.kot,g=K.g;g.visible=dk<75&&!ja.jask;K.f.visible=dk<16;K.f.geometry.instanceCount=dk<8?K.warstw:Math.ceil(K.warstw*.6);koc.visible=miska.visible=hypot(koc.position.x-X.kam.position.x,koc.position.z-X.kam.position.z)<60;let c;
    B.poza=B.v>.08?(B.v>1.9?'biegnie':'idzie'):co==='lezyM'?'mizia':co||'stoi';if(!g.visible)return;
    if(B.v>.08&&co!=='weszy')c=krokiem(K,B.v,dt);else c={...(co==='lezyM'?{...PP.lezy,mach:.36,tem:10,oko:.25,us:-.5,zu:.08}:PP[co]||PP.stoi)};
    if(B.v<.08){const sen=co==='spi'||co==='drapie'||co==='brzuch'||co==='je'||co==='weszy'||co==='otrzasa';if(!sen){const p=B.od?.t==='orden'&&B.patrzy||(B.od&&o?o:d<4&&o?o:q);let a=0,b=0;if(p){a=kl(kat(atan2(p.x-B.x,p.z-B.z)-B.k),-1.2,1.2);const D=max(.5,odl(p,B));b=kl(atan2((p.y??B.y)+(p.h||1.3)*.85-B.y-.5,D),-.2,.9)}B.pat=mix(B.pat,a,lag(4,dt));B.paty=mix(B.paty||0,b,lag(4,dt));const m=co==='mizia'||co==='lezyM'?.35:1;c.ny=(c.ny||0)+B.pat*.45*m;c.gy=(c.gy||0)+B.pat*.45*m;c.g=(c.g||0)-B.paty*.62*m;
      /* przekrzywia głowę, gdy słucha albo nie rozumie */const z=B.prz||0;if(z){c.gz=(c.gz||0)+.52*z;c.us=max(c.us||0,.6*abs(z))}}
      if(co==='siedzi'&&B.m==='pal_comer'){c.mach=.34;c.tem=9;c.us=.5}if(co==='weszy'){c.n+=.05*sin(T*9);c.ny=.22*sin(T*1.7)}if(co==='je'){c.n+=.05*sin(T*8);c.zu=.10+.09*sin(T*14)}if(co==='drapie'){const s=sin(T*24);c.L=c.L.map((l,j)=>j===2?[l[0],l[1]+.020*s,l[2]+.024*s,l[3]]:l)}if(co==='brzuch'){const s=sin(T*7);c.L=c.L.map((l,j)=>[l[0],l[1]+.008*sin(T*7+j*2),l[2]+.006*s,l[3]])}if(co==='spi'&&T%37<2.4&&h1())c.L=c.L.map((l,j)=>j===3?[l[0],l[1],l[2]+.008*sin(T*19),l[3]]:l)}
    if(co==='otrzasa'){const s=sin(T*32);c.rz=.20*s;c.s2z=-.16*s;c.gz=.30*s}K.trzep=mix(K.trzep||0,co==='otrzasa'?1:0,lag(12,dt));
    if(co!=='spi'&&(T%4.7<.13||(T+2)%7.9<.12))c.oko=.05;if(T-(B.szcz??-9)<.34)c.zu=.26*sin((T-B.szcz)/.34*PI);
    /* po biegu i w upale ziaje z językiem na wierzchu */B.zm=kl((B.zm||0)+dt*(B.v>2?.25:-.05),0,1);const zi=(B.zm>.25||co==='mizia'||co==='brzuch'||B.poza==='biegnie')&&co!=='je'&&co!=='weszy';if(zi)c.zu=max(c.zu||0,.13+.035*sin(T*13));K.jez.visible=zi&&K.p.zu>.09;K.jez.position.z=.004*sin(T*13);
    if(h>20.5||h<6.2)c.zre=.95;const p=K.dojdz(c,dt,co==='otrzasa'?22:B.v>.08?13:co==='drapie'||co==='je'?9:5),bx=sin(B.k)*.24,bz=cos(B.k)*.24;B.nach=mix(B.nach||0,atan2(grunt(B.x-bx,B.z-bz,B.y)-grunt(B.x+bx,B.z+bz,B.y),.48),lag(6,dt));
    g.position.set(B.x,B.y,B.z);g.rotation.set(kl(B.nach,-.55,.55),B.k,0,'YXZ');K.ustaw(p,T,dt,{v:B.v});hak?.po()}
  const h1=()=>B.m==='koc';
  /* ---------- głaskanie (en-brazos.js) ---------- */
  const nosz={jest:()=>!!B&&B.kot.g.visible,poz:()=>B,bl:()=>1.0,grz:()=>/^(spi|lezy|brzuch)$/.test(B.poza)?.27:.44,imie:()=>['Bruno','pies Quique'],czekaj(){if(!B.od||B.od.t==='wita')B.od={t:'czeka',do:T+5};if(B.od.t!=='orden')B.sl=[]},
    glask(i,kto){const o=ludzie().find(o=>o.nr===kto)||ja,lez=B.poza==='spi'||B.poza==='lezy';/* pogłaskany w trakcie „quieto”, potem dalej czeka */const po=B.od?.t==='orden'&&hak?.trzyma()?B.od:B.od?.po;B.od={t:'glask',po,od:T,do:T+(lez?5:6.8),k:lez?B.k:atan2(o.x-B.x,o.z-B.z)+.95,lez,br:!lez&&(G().z||0)>=3&&L()<.6?1:0};B.sl=[];B.wita=120},
    poglaskane(){const g=G();g.v=1;if(g.d!==S().dz){g.z=min(9,(g.z||0)+1);g.d=S().dz}else g.z=max(1,g.z||0);zapisz();const l=GLASK[(g.n=(g.n||0)+1)%3===0&&g.z>=3?2:g.n%2?0:1];poznaj(l[0],l[1],l[2],true)}};
  const cel3=(x,y,z)=>{const s=B.kot.g.scale.x;return V(B.x+(x*cos(B.k)+z*sin(B.k))*s,B.y+y*s,B.z+(z*cos(B.k)-x*sin(B.k))*s)};
  return{tyk,nosz,
    oferty(daje,patrzy,of,wn){if(!B||wn||!B.kot.g.visible||abs(B.y-ja.y)>1.7)return;const d=odl(B,ja);if(d>5)return;const y=B.y+(nosz.grz()<.3?.16:.32);const s=patrzy(B.x,y,B.z,2.8,.36,[.24,.24,.30]);patrzy.p=[B.x,y+.34,B.z];daje(s*1.02,()=>Object.assign(of('el perro','pies','Acarícialo',()=>pogladz('b0')),{brz:'b0',/* gdy słucha albo przyniósł patyk, podpis nie zasłania mu pyska */...(hak?.cicho()?{cicho:1}:{})}))},
    opcje(id){const l=O_PSIE[id],g=P.perro;if(!l||!B||!(g?.v||odl(B,ja)<12))return[];const o=G().o,i=l.findIndex((_,i)=>!o[id+i]);if(i<0||i&&o.kiedy===S().dz+id)return[];const [es,pl,a,b]=l[i];return[{es,pl,f:()=>{o[id+i]=1;o.kiedy=S().dz+id;zapisz();mow(id,a,b)}}]},
    cele(){if(!B)return[];const l=[],k=KOC(),m=MISKA(),dk=hypot(k.x-ja.x,k.z-ja.z);if(dk<9){l.push({es:'la manta',pl:'koc',p:V(k.x,k.y+.05,k.z),r:.28,dal:9});l.push({es:'el cuenco',pl:'miseczka',p:V(m.x,m.y+.04,m.z),r:.12,dal:9})}const d=odl(B,ja);if(!B.kot.g.visible||d>24)return l;const n=nosz.grz()<.3;l.push({es:'el perro',pl:'pies',p:cel3(0,n?.09:.19,0),r:.26,dal:24,zyje:1});
      if(d<8){const gg=B.kot.k[4].getWorldPosition(V()),og=B.kot.k[22].getWorldPosition(V()),p5=B.kot.k[5].getWorldPosition(V());l.push({es:'la cola',pl:'ogon',p:og,r:.08,dal:8,zyje:1,drobne:1},{es:'la oreja',pl:'ucho',p:gg.clone().add(V(0,.10,0)),r:.07,dal:8,zyje:1,drobne:1},{es:'el hocico',pl:'pysk (psa)',p:p5.clone().add(V(sin(B.k)*.10,0,cos(B.k)*.10)),r:.06,dal:7,zyje:1,drobne:1})}
      const c=WIDZE[B.poza];if(c&&d<14)l.push({es:c[0],pl:c[1],zd:c[2],p:cel3(0,n?.12:.22,.04),r:.20,zyje:1,czyn:1});return l},
    /* czy ktoś (np. gołąb) ma się go bać */gdzie:()=>B&&{x:B.x,z:B.z,v:B.v},stan:()=>B&&{x:+B.x.toFixed(2),y:+B.y.toFixed(2),z:+B.z.toFixed(2),k:+B.k.toFixed(2),v:+B.v.toFixed(2),m:B.m,poza:B.poza,od:B.od?.t,c:B.c?.co,sl:B.sl.length,trop:B.trop?.length,mis:+M.l.toFixed(2)},
    test:()=>B,
    /* dla perro-ordenes.js */cialo:{B:()=>B,T:()=>T,G,droga,idz,wolne,grunt,szczek,podepnij(h){hak=h}}}}
