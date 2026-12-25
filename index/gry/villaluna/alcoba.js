/* Alkowa cioci Rosy: jej łóżko stoi pod strychem, za zasłoną zawieszoną na belce, a obok na stołku leżą okulary i budzik.
   O dziesiątej Rosa wchodzi do domu, zaciąga zasłonę i kładzie się spać, o siódmej wstaje i wychodzi do ogrodu.
   Tu są też składane łóżka dla trzeciej i czwartej osoby: gdy nikt ich nie potrzebuje, stoją złożone przy regale. */
import * as X from './silnik.js';
import * as W from './swiat.js';
const {THREE,V,w,tu,macierz,daj,grupa,klocek,walec,toczony,scena,cele}=X,{sin,cos,PI,atan2,hypot,min,max}=Math;
const miek=t=>t*t*(3-2*t),obr=(k,c,t)=>k+atan2(sin(c-k),cos(c-k))*t;
/* współrzędne wnętrza: środek łóżka, bok, z którego się wstaje, i belka strychu, na której wisi zasłona */
export const LOZE={x:-3.44,z:1.02,k:PI/2,s:.90,g:.56,bok:[-3.02,1.84]},ZASLONA={x:-2.36,a:.42,b:1.70,y:2.10};
/* od progu za otwarte skrzydło drzwi; od zamkniętych drzwi do łóżka */
const DOM=[[0,4.3],[0,2.0],[-.95,1.98]],LOZKO=[[-.55,2.3],[-1.35,2.12],[-2.55,2.24],LOZE.bok];
export const Z={zas:null,u:.26,zloz:[]};
const S=(es,pl,x,y,z,q,o)=>{X.slowo(es,pl,x,y,z,q);Object.assign(cele.at(-1),{wn:'rosa'},o)};

/* płótno z fałdami: przód i tył, u góry przewinięte przez drążek; szerokość 1 wzdłuż z, rozsuwa się skalą */
function plotno(y0,y1,k,gr=.010){const nz=64,ny=6,p=[],ix=[],fal=(t,y)=>.036*sin(t*PI*2*7.5)*(1-.45*Math.pow((y-.05)/2.05,3))+.012*sin(t*23+1);
  for(const e of [-1,1])for(let j=0;j<=ny;j++)for(let i=0;i<=nz;i++){const t=i/nz,y=y0+(y1-y0)*j/ny;p.push(fal(t,y)+e*gr/2,y,t)}const n=(nz+1)*(ny+1);
  for(const e of [0,1])for(let j=0;j<ny;j++)for(let i=0;i<nz;i++){const a=e*n+j*(nz+1)+i,b=a+1,c=a+nz+1,d=c+1;e?ix.push(a,c,b,b,c,d):ix.push(a,b,c,b,d,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();daj('kolor',g,0,0,0,0,0,0,k)}
const kij=(x,y,z,a,b,c,r,k,m='drewno')=>{const d=V(a-x,b-y,c-z),l=d.length();const g=walec(r,r,l,7);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));daj(m,g,(x+a)/2,(y+b)/2,(z+c)/2,0,0,0,k)};
/* łóżko polowe: skrzyżowane nogi, płótno, cienki materac, koc i poduszka; środek w (0,0), głowa w stronę −z */
export function catre(kol){const D=0xb98f5e;for(const z of [-.90,0,.90]){kij(-.40,.02,z,.38,.40,z,.017,D);kij(.40,.02,z,-.38,.40,z,.017,D)}for(const e of [-1,1])kij(e*.40,.41,-.98,e*.40,.41,.98,.021,D);
  daj('kolor',klocek(.80,.022,1.94),0,.415,0,0,0,0,0x9a9468);daj('kolor',klocek(.78,.075,1.88),0,.462,0,0,0,0,0xf0e6cf);for(const e of [-.62,-.2,.22,.64])daj('kolor',klocek(.784,.078,.035),0,.462,e,0,0,0,0x7a96ac);daj('kolor',klocek(.82,.055,1.28),0,.502,.30,0,0,0,kol);daj('kolor',klocek(.825,.057,.10),0,.503,-.26,0,0,0,0xf6efdf);daj('kolor',new THREE.SphereGeometry(.27,16,10).scale(1.15,.30,.62),0,.535,-.70,0,0,0,0xffffff)}
/* złożone: listwy i zwinięte płótno, związane sznurkiem */
function zlozone(){const D=0xb98f5e;for(const [a,b] of [[-.05,.02],[.05,.02],[-.02,-.04],[.03,-.045]])daj('drewno',walec(.018,.018,1.06,7),a,.53,b,0,0,0,D);daj('kolor',walec(.062,.062,.90,16),0,.50,.055,0,0,0,0x9a9468);for(const y of [.24,.78])daj('kolor',new THREE.TorusGeometry(.082,.007,6,20).rotateX(PI/2).scale(1,1,1.05),0,y,.02,0,0,0,0xe8dcb8)}

export function alkowa(){
  const C=W.CIOCIA;w(macierz(C.x,C.y+.22,C.z,C.ry),()=>{
    w(macierz(LOZE.x,0,LOZE.z,LOZE.k,0,0,LOZE.s),()=>{W.lozko1(0x8a4a66,0xf2dfe0);W.sciana(0,-.62,0,.62,.38);daj('kolor',klocek(.94,.05,.42),0,.425,.70,0,.02,0,0xf4ecdc);for(let i=0;i<9;i++)daj('kolor',walec(.006,.006,.09,5),-.42+i*.105,.40,.925,0,0,0,0xf4ecdc)});
    // stołek z rzeczami na noc
    w(macierz(-4.12,0,.24),()=>{for(const [a,b] of [[-.10,-.10],[.10,-.10],[-.10,.10],[.10,.10]])kij(a*1.25,0,b*1.25,a,.42,b,.015,0x8a6240);daj('drewno',walec(.17,.17,.03,20),0,.435,0,0,0,0,0xa87a4c);
      daj('kolor',walec(.052,.052,.045,20).rotateX(PI/2),-.05,.512,-.03,.5,0,0,0xb8433a);daj('kolor',walec(.044,.044,.047,20).rotateX(PI/2),-.05,.512,-.03,.5,0,0,0xfaf4e2);for(const e of [-1,1])daj('metal',new THREE.SphereGeometry(.020,10,6).scale(1,.7,1),-.05+e*.030,.572,-.03-e*.016,0,0,0,0xd8b050);for(const e of [-1,1])daj('metal',walec(.005,.005,.03,6),-.05+e*.03,.46,-.03-e*.016,0,0,e*.3,0xd8b050);
      for(const e of [-1,1]){daj('zelazo',new THREE.TorusGeometry(.024,.0032,6,20).rotateX(PI/2),.05+e*.030,.456,.075,0,0,0,0x5a4030);kij(.05+e*.054,.456,.075,.05+e*.050,.456,-.01,.0025,0x5a4030,'zelazo')}daj('zelazo',klocek(.014,.004,.004),.05,.457,.075,0,0,0,0x5a4030)});
    for(const e of [-1,1]){daj('kolor',new THREE.SphereGeometry(.055,12,8).scale(1,.62,2.1),-3.05+e*.075,.032,1.62,PI*.9+e*.08,0,0,0x6a7fa0);daj('kolor',new THREE.SphereGeometry(.020,8,6),-3.05+e*.078,.058,1.575,0,0,0,0xf4ecdc)}
    kij(ZASLONA.x,ZASLONA.y,ZASLONA.a-.06,ZASLONA.x,ZASLONA.y,ZASLONA.b+.04,.013,0x8a6240);
    S('la cama','łóżko',LOZE.x,.52,LOZE.z,.6);S('la almohada','poduszka',LOZE.x-.65,.60,LOZE.z,.24);S('la colcha','narzuta',LOZE.x+.2,.60,LOZE.z,.28);S('el fleco','frędzle',LOZE.x+.83,.37,LOZE.z,.10);S('la banqueta','stołek',-4.12,.36,.24,.17);S('el despertador','budzik',-4.17,.52,.21,.08);S('las gafas','okulary',-4.07,.46,.315,.06);S('las zapatillas','kapcie',-3.05,.05,1.62,.13);
    S('la cortina','zasłona',ZASLONA.x,1.15,(ZASLONA.a+ZASLONA.b)/2,.45,{gdy:()=>Z.u>.9});S('la cortina','zasłona',ZASLONA.x,1.15,ZASLONA.a+.15,.30,{gdy:()=>Z.u<.5});S('el pliegue','fałda',ZASLONA.x,.75,ZASLONA.a+.10,.12,{gdy:()=>Z.u<.5});S('la barra','drążek',ZASLONA.x,ZASLONA.y,1.35,.14);
    Z.zas=grupa(()=>{plotno(.05,.17,0xb5483a);plotno(.17,.21,0xf4ecdc);plotno(.21,.33,0x2f6a78);plotno(.33,2.115,0xe6dabd)});const p=V(ZASLONA.x,0,ZASLONA.a).applyMatrix4(tu());Z.zas.position.copy(p);Z.zas.rotation.y=C.ry;scena.add(Z.zas);
    for(const [x,z,r] of [[1.60,-3.30,.1],[1.76,-3.30,-.25]]){const g=grupa(zlozone),q=V(x,0,z).applyMatrix4(tu());g.position.copy(q);g.rotation.set(-.07,C.ry+r,0,'YXZ');scena.add(g);Z.zloz.push(g)}
    S('el catre','łóżko polowe',1.68,.55,-3.22,.26,{gdy:()=>Z.zloz[0].visible})})}

export function stworzAlkowe({casa,npc,ja,S,P,wCioci,rozm,cel,DZ,goscina,obecni,kartka}){
  const q=()=>npc.rosa,pora=(h=S().h)=>h>=22||h<7,D={kolK:0x8a4a66,L:null};let st='',tr=[],t=0;
  const L=()=>D.L??=(()=>{const [x,z]=wCioci(LOZE.x,LOZE.z),[a,b]=wCioci(...LOZE.bok);return{x,z,y:W.CIOCIA.y+.22,k:LOZE.k+W.CIOCIA.ry,g:LOZE.g,gl:.86,sk:LOZE.s,bok:{x:a,z:b}}})();
  const pkt=l=>l.map(([a,b])=>{const [x,z]=wCioci(a,b);return{x,z}}),wolna=r=>!r.cel&&!r.siad&&!r.za&&!r.dom&&!r.stol&&!cel('rosa');
  const chce=()=>pora()&&P.intro>=2;
  /* przejście po wyznaczonych punktach; każdy krok widać */
  function idz(r,dt,v){if(!tr.length)return 0;let c=tr[0],a=c.x-r.x,b=c.z-r.z,d=hypot(a,b);while(d<.12&&tr.length>1){tr.shift();c=tr[0];a=c.x-r.x;b=c.z-r.z;d=hypot(a,b)}if(d<.05){tr=[];return 0}
    if([ja,...obecni()].some(o=>{const u=o.x-r.x,s=o.z-r.z,l=hypot(u,s);return l<.8&&(u*a+s*b)/(l*d+.001)>.5})&&(t+=dt)<2.6)return r.ide=X.mix(r.ide||0,0,1-Math.exp(-dt*9));
    r.k=obr(r.k,atan2(a,b),1-Math.exp(-dt*8));const s=min(d,v*max(.2,cos(atan2(a,b)-r.k))*dt);r.x+=a/d*s;r.z+=b/d*s;r.y=X.mix(r.y,W.grunt(r.x,r.z,r.y+.1),1-Math.exp(-dt*12));r.krok+=s*2.73/r.h;return r.ide=X.mix(r.ide||0,min(1,.5+v*.14),1-Math.exp(-dt*8))}
  /* ręce sięgają do brzegu zasłony, dokąd się da */
  function dlonie(r,sila){const C=r.b.chw;if(!C)return;const [x,z]=wCioci(ZASLONA.x,ZASLONA.a+(ZASLONA.b-ZASLONA.a)*Z.u);let a=x-r.x,b=z-r.z;const d=hypot(a,b),m=min(1,.60/(d||1));a*=m;b*=m;const c=cos(r.k),s=sin(r.k),h=r.s;for(const i of [0,1]){C[i].p.set((a*c-b*s)/h+(i?-.03:.03),(r.h*.80+(i?-.05:.07))/h,(a*s+b*c)/h);C[i].w=sila}}
  const stoi=(r,k,dt)=>{r.k=obr(r.k,k,1-Math.exp(-dt*5));return r.ide=X.mix(r.ide||0,0,1-Math.exp(-dt*9))};
  function leg(r,dt){goscina.lezy(r,Object.assign(D,{L:L()}),dt)}
  /* najpierw za skrzydło drzwi, żeby je zamknąć, a potem do łóżka */
  function doLozka(r){t=0;r.zaj=null;r.tr=null;r.dokad=null;r.mpr=null;r.wDomu=true;if(casa().zamkniete()&&r.wDomuR){st='idzie';tr=pkt(LOZKO);return}st='wchodzi';const p=casa().przy(0);const l=[...pkt(DOM),{x:p.x,z:p.z}];let n=0,m=99;l.forEach((p,i)=>{const d=hypot(p.x-r.x,p.z-r.z);if(d<m){m=d;n=i}});tr=l.slice(n)}
  const naDwor=()=>[...pkt(DOM).reverse(),{x:W.DRZWI.rosa.x,z:W.DRZWI.rosa.z}];
  function wyjdz(r){t=0;if(casa().zamkniete()){const p=casa().przy(1);st='doDrzwi';tr=[...pkt(LOZKO.slice(0,-1)).reverse(),{x:p.x,z:p.z}]}else{st='wychodzi';tr=[...pkt([[-2.55,2.24],[-1.35,1.98]]),...naDwor()]}}
  /* zwraca {v} – jak żywo idzie, {lezy:1}, gdy leży, albo nic, gdy Rosa zajmuje się czym innym */
  function tyk(r,dt){
    if(!st){if(!chce()||!wolna(r)||rozm())return;const d=W.DRZWI.rosa,wd=r.wDomu&&!r.tr;r.wDomuR=wd;if(!wd&&hypot(r.x-d.x,r.z-d.z)>1.3)return;doLozka(r)}
    const zostaje=chce()&&!cel('rosa');
    if(st==='wchodzi'){if(rozm())return{v:stoi(r,atan2(ja.x-r.x,ja.z-r.z),dt)};if(!casa().otwarte()){casa().otworz();return{v:stoi(r,r.k,dt)}}const v=idz(r,dt,.95);if(!tr.length)st='zamyka';return{v}}
    if(st==='zamyka'){const g=casa().pchaj(r,dt,1);if(g)return g;st='idzie';t=0;tr=pkt(LOZKO);return{v:0}}
    if(st==='doDrzwi'){const v=idz(r,dt,1);if(!tr.length)st='otwiera';return{v}}
    if(st==='otwiera'){const g=casa().zamkniete()||t?casa().pchaj(r,dt,0):null;t=g?1:0;if(g)return g;st='wychodzi';t=0;tr=naDwor();return{v:0}}
    if(st==='idzie'){if(rozm())return{v:stoi(r,atan2(ja.x-r.x,ja.z-r.z),dt)};if(!zostaje){wyjdz(r);return{v:0}}const v=idz(r,dt,.95);if(tr.length)return{v};const s=ZASLONA,[zx,zz]=wCioci(s.x,s.b);st='zaslania';t=0;r.k0z=atan2(zx-r.x,zz-r.z);return{v}}
    if(st==='zaslania'){t+=dt;if(t>.3&&!Z.ruch){Z.ruch=1;if(hypot(ja.x-r.x,ja.z-r.z)<9)DZ.kartkuj?.(.5)}const v=stoi(r,r.k0z,dt);if(t>1.5){st='spi';r.iz={s:'spi'};r.lt=0}return{v,po:()=>dlonie(r,min(1,t/.3)*(t>1.2?max(0,1-(t-1.2)/.3):1))}}
    if(st==='spi'){if(!zostaje){st='wstaje';r.iz=null}else{r.lt=min(1,(r.lt||0)+dt/1.6);leg(r,dt);return{lezy:1}}}
    if(st==='wstaje'){r.lt=max(0,(r.lt||0)-dt/1.6);leg(r,dt);if(!r.lt){r.b.spi?.(false);goscina.koldraPrecz('rosa');r.x=L().bok.x;r.z=L().bok.z;r.y=L().y;r.sl.visible=r.jest;Z.ruch=0;wyjdz(r)}return{lezy:1}}
    if(st==='wychodzi'){if(rozm())return{v:stoi(r,atan2(ja.x-r.x,ja.z-r.z),dt)};const v=idz(r,dt,1);if(!tr.length){st='';r.wDomu=false;r.k0=W.DRZWI.rosa.k;r.mysl=0}return{v}}}
  /* zasłona i złożone łóżka polowe */
  function rzeczy(dt,ile){const c=Z.ruch||st==='spi'?1:.26;Z.u+=(c-Z.u)*(1-Math.exp(-dt*3.2));if(Z.zas){const n=(ZASLONA.b-ZASLONA.a)*Z.u;Z.zas.scale.set(1+(1-Z.u)*1.5,1,n)}Z.zloz.forEach((g,i)=>{g.visible=ile<=2+i})}
  /* wejście do gry w nocy: Rosa już śpi */
  function ustaw(){st='';tr=[];const r=q();if(!r)return;if(r.iz?.s==='spi'){r.iz=null;r.lt=0}if(!chce()||!wolna(r))return;st='spi';r.zaj=r.tr=null;r.wDomu=true;r.iz={s:'spi'};r.lt=1;Z.ruch=1;Z.u=1;leg(r,0)}
  function oferty(daje,patrzy,of,wn){if(wn!=='rosa')return;const l=L(),s=patrzy(l.x,l.y+.5,l.z,2.8,.55,[.3,.3,.8]);patrzy.p=[l.x,l.y+.95,l.z];daje(s,()=>of('la cama','łóżko','Aquí duerme Rosa',()=>kartka(st==='spi'?'Rosa está durmiendo. Mejor no hacer ruido.':'Esta es la cama de Rosa. La tuya está al otro lado.')))}
  return{tyk,rzeczy,ustaw,oferty,stan:()=>st,pora}}
