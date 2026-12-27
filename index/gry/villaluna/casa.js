/* Dom cioci Rosy na noc: o zmierzchu ciocia obchodzi dom dookoła i zamyka okiennice, skrzydło po skrzydle, a gdy wchodzi spać, zamyka od środka drzwi.
   Rano otwiera wszystko w tej samej kolejności. Drzwi może otworzyć i zamknąć też osoba grająca: S.pr = 1, gdy są zamknięte. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import * as Okn from './okiennice.js';
import {skrzydloD} from './izby.js';
const {THREE,V,macierz,scena,cele,mix}=X,{sin,cos,PI,abs,min,max,hypot,atan2}=Math;
const C=W.CIOCIA,ZD=W.IZBA.gl/2-.10,OTW=1.72,KLAMKA=1.0,CZAS=1.9;
const miek=t=>t*t*(3-2*t),obr=(k,c,t)=>k+atan2(sin(c-k),cos(c-k))*t;
/* którędy ciocia obchodzi dom: przed każdym oknem punkty, przez które do niego idzie (współrzędne domu) */
const OBCHOD=[{o:[2.7,3.5],d:[[.75,5.5],[.92,4.7]]},{o:[4.5,.9],d:[[4.0,4.05],[5.35,4.0]]},{o:[2.2,-3.5],d:[[5.7,-2.4],[5.3,-4.5]]},{o:[-2.2,-3.5],d:[]},{o:[-4.5,1.6],d:[[-5.3,-4.5],[-5.75,-1.2]]},{o:[-2.7,3.5],ciasno:1,d:[[-5.4,4.3],[-4.6,4.02]]/* między ścianą a maszyną do szycia (costura.js) */}],KONIEC=[[-.85,4.75],[0,5.4]];
export function stworzCase({npc,ja,S,P,gosc,zrob,rozglos,rozm,cel,DZ,obecni,wCioci,poznaj,zajeta}){
  const M=macierz(C.x,C.y,C.z,C.ry),na=(x,y,z)=>V(x,y,z).applyMatrix4(M),pkt=([x,z])=>{const [a,b]=wCioci(x,z);return{x:a,z:b}};
  /* skrzydło drzwi na zawiasach po lewej stronie, otwiera się do izby */
  let g=null;const a=na(-.68,0,ZD),b=na(.68,0,ZD),mur={x1:a.x,z1:a.z,x2:b.x,z2:b.z,r:.14,yy:C.y+.9,yr:-1};
  const klamka=(kat=k,y=1.05)=>{const t=OTW*(1-kat);return na(-.58+KLAMKA*cos(t),y+.2,ZD-KLAMKA*sin(t))},srodek=V();
  let k=0,byl,reka=null,lok=null,pust=0;/* k: 0 otwarte, 1 zamknięte */
  const noc=(h=S().h)=>h>=22||h<7,chce=(h=S().h)=>h>=20.8||h<7?1:0,wolno=()=>P.intro>=2&&!(window.BEZ_SPACERU&&!window.Z_DOMEM);
  const okna=()=>Okn.wszystkie.rosa||[],okno=o=>okna().find(q=>hypot(q.x-o[0],q.z-o[1])<.6),zamk=()=>{const q=okno(OBCHOD[0].o);return!!q&&q.kat[0]+q.kat[1]>1.6};
  /* drzwi i słowa powstają dopiero, gdy świat ma już swoje materiały */
  function buduj(){if(g||!X.mat.drewno||!cele.some(c=>c.es==='la contraventana'))return;g=skrzydloD(0x5a98a6);g.scale.y=1.155;g.position.copy(na(-.58,.035,ZD));scena.add(g);W.sciany.push(mur);cele.push({es:'la puerta',pl:'drzwi',p:srodek,r:.55,q:srodek});
    for(const c of cele)if(c.es==='la contraventana'&&hypot(c.p.x-C.x,c.p.z-C.z)<7)c.gdy=()=>!zamk();{const p=na(3.0,1.8,3.78);cele.push({es:'la contraventana',pl:'okiennica',p,r:.5,q:p,gdy:zamk})}}
  function obroc(){if(!g)buduj();if(!g)return;g.rotation.y=C.ry+OTW*(1-k);mur.yr=k>.5?1.4:-1;srodek.copy(klamka(k,1.1)).lerp(na(-.58,1.3,ZD),.5)}
  const zmien=v=>{if(!gosc()){if((S().pr||0)!==v){S().pr=v;rozglos()}}lok={v,do:X.czas.value+4}};
  /* ---------- obchód ---------- */
  let st=null;
  const trzeba=c=>okna().some(o=>o.kat[0]!==c||o.kat[1]!==c);
  function zacznij(r){const c=chce(),l=[];let n=0;OBCHOD.forEach(({o,d,ciasno},i)=>{const q=okno(o);if(q&&ciasno!==undefined)q.ciasno=ciasno;const j=q?[1,0].filter(j=>q.kat[j]!==c):[];/* przez rogi idzie się także wtedy, gdy przy oknie nie ma już nic do zrobienia */l.push({d:d.map(pkt),z:j.map(j=>({o:q,j,cel:c}))})});while(l.length&&!l.at(-1).z.length)l.pop();
    st={cel:c,l,tr:[],e:0,u:0,t:0,koniec:0};r.zaj=null;r.tr=null;r.dokad=null;r.mpr=null;r.wDomu=true;r.iz={s:'okna',cel:c,e:0}}
  function puszcza(r){st=null;if(r.iz?.s==='okna')r.iz=null;r.wDomu=false;r.k0=W.DRZWI.rosa.k;r.mysl=0}
  function idz(r,dt,tr,v){if(!tr.length)return 0;let c=tr[0],a=c.x-r.x,b=c.z-r.z,d=hypot(a,b);while(d<.13&&tr.length>1){tr.shift();c=tr[0];a=c.x-r.x;b=c.z-r.z;d=hypot(a,b)}if(d<.05){tr.length=0;return 0}
    if([ja,...obecni()].some(o=>{const u=o.x-r.x,s=o.z-r.z,l=hypot(u,s);return l<.8&&(u*a+s*b)/(l*d+.001)>.5})&&(st.t+=dt)<2.6)return r.ide=mix(r.ide||0,0,1-Math.exp(-dt*9));
    r.k=obr(r.k,atan2(a,b),1-Math.exp(-dt*8));const s=min(d,v*max(.2,cos(atan2(a,b)-r.k))*dt);r.x+=a/d*s;r.z+=b/d*s;r.y=mix(r.y,W.grunt(r.x,r.z,r.y+.1),1-Math.exp(-dt*12));r.krok+=s*2.73/r.h;st.t=max(0,st.t-dt*.3);return r.ide=mix(r.ide||0,min(1,.5+v*.14),1-Math.exp(-dt*8))}
  const stoi=(r,kk,dt)=>{r.k=obr(r.k,kk,1-Math.exp(-dt*7));r.y=mix(r.y,W.grunt(r.x,r.z,r.y+.1),1-Math.exp(-dt*12));return r.ide=mix(r.ide||0,0,1-Math.exp(-dt*9))};
  function przyOknie(r,z,dt){if(st.e===0){const m=Okn.miejsce(z,r.h);if(!st.szedl){st.szedl=1;st.tr=[...st.l[0].d,m];st.l[0].d=[]}if(st.tr.length)return{v:idz(r,dt,st.tr,1.45)};const v=stoi(r,m.k,dt);if(abs(atan2(sin(m.k-r.k),cos(m.k-r.k)))<.12){st.e=1;st.u=0}return{v}}
    const sila=st.e===1?st.u:st.e===2?1:1-st.u;st.u+=dt/(st.e===2?1.4:.32);let v=0;if(st.e===2){Okn.rusz(z,min(1,st.u));const m=Okn.miejsce(z,r.h),s=hypot(m.x-r.x,m.z-r.z);r.x=m.x;r.z=m.z;r.krok+=s*2.73/r.h;v=min(.6,s/max(dt,.001)*.4);r.k=obr(r.k,m.k,1-Math.exp(-dt*9))}r.y=mix(r.y,W.grunt(r.x,r.z,r.y+.1),1-Math.exp(-dt*12));
    const po=()=>Okn.dlonie(r,z,max(0,min(1,sila)));if(st.u>=1){const d=hypot(r.x-ja.x,r.z-ja.z);if(st.e===1&&d<14)DZ.skrzyp?.(max(.1,1-d/14));if(st.e===2&&d<16)DZ.stuk();st.e++;st.u=0;if(st.e>3){st.e=0;st.szedl=0;st.l[0].z.shift()}}return{v:r.ide=mix(r.ide||0,v,1-Math.exp(-dt*9)),po}}
  /* zwraca ruch cioci, dopóki obchodzi dom; potem oddaje ją jej zwykłym zajęciom */
  function tyk(r,dt){if(!wolno())return;
    if(!st){if(zajeta()||r.cel||r.siad||r.za||r.dom||r.stol||r.wDomu||cel('rosa')||rozm()||!okna().length||!trzeba(chce()))return;const d=W.DRZWI.rosa;if(hypot(r.x-d.x,r.z-d.z)>1.3)return;zacznij(r)}
    if(cel('rosa')&&st.e===0)return puszcza(r);if(rozm()&&st.e!==2)return{v:stoi(r,atan2(ja.x-r.x,ja.z-r.z),dt)};
    while(st.l.length&&!st.l[0].z.length){st.tr=[];st.szedl=0;const d=st.l.shift().d;if(st.l.length)st.l[0].d=[...d,...st.l[0].d]}
    if(!r.iz)return puszcza(r);r.iz.e=st.e;if(st.l.length)return przyOknie(r,st.l[0].z[0],dt);
    if(!st.koniec){st.koniec=1;const D=W.DRZWI.rosa,[lx,lz]=(()=>{const p=V(r.x,0,r.z).applyMatrix4(M.clone().invert());return[p.x,p.z]})();st.tr=[...(lz>3.6&&lx<0?KONIEC:[]).map(pkt),{x:D.x,z:D.z}]}
    if(st.tr.length)return{v:idz(r,dt,st.tr,1.3)};puszcza(r);return{v:0}}
  /* ---------- drzwi od środka: ciocia chwyta klamkę i idzie razem ze skrzydłem ---------- */
  const przy=u=>{const t=OTW*(1-u),h=[-.58+KLAMKA*cos(t),ZD-KLAMKA*sin(t)],p=pkt([h[0]-sin(t)*.43,h[1]-cos(t)*.43]);return{...p,k:C.ry+t}};
  function pchaj(r,dt,c){reka??={u:0,e:0,od:k,t:0};const q=reka,m=przy(q.e===0?k:k);let v=0;
    if(q.e===0){q.u+=dt/.45;r.k=obr(r.k,m.k,1-Math.exp(-dt*9));if(q.u>=1){q.e=1;q.u=0;q.od=k;if(hypot(ja.x-r.x,ja.z-r.z)<13)DZ.skrzyp?.(.5)}}
    else if(q.e===1){q.u=min(1,q.u+dt/CZAS);k=mix(q.od,c,miek(q.u));obroc();const n=przy(k),s=hypot(n.x-r.x,n.z-r.z);r.x=n.x;r.z=n.z;r.k=obr(r.k,n.k,1-Math.exp(-dt*9));r.krok+=s*2.73/r.h;v=min(.6,s/max(dt,.001)*.4);if(q.u>=1){q.e=2;q.u=0;zmien(c);byl=c;if(c&&hypot(ja.x-r.x,ja.z-r.z)<14)DZ.klamka?.()}}
    else{q.u+=dt/.4;if(q.u>=1){reka=null;return null}}
    r.y=mix(r.y,W.grunt(r.x,r.z,r.y+.1),1-Math.exp(-dt*12));const sila=q.e===0?q.u:q.e===1?1:1-q.u;
    return{v:r.ide=mix(r.ide||0,v,1-Math.exp(-dt*9)),po:()=>{const K=r.b.chw;if(!K)return;const p=klamka(k,1.02),a=p.x-r.x,b=p.z-r.z,c_=cos(r.k),s_=sin(r.k),h=r.s;for(const i of [0,1]){K[i].p.set((a*c_-b*s_)/h+(i?-.10:0),(p.y-r.y)/h+(i?.10:0),(a*s_+b*c_)/h);K[i].w=max(0,min(1,sila))}}}}
  return{tyk,pchaj,przy:u=>przy(u),zamkniete:()=>k>.5,otwarte:()=>k<.25,
    /* ciocia wraca, a drzwi ktoś zamknął */otworz(){if((S().pr||0)&&!reka)zmien(0)},
    plan(id){if(id!=='rosa'||!wolno()||st||zajeta()||!okna().length)return null;const h=S().h,c=chce(h);if(!(h>=20.8&&h<22.4||h>=7&&h<10)||!trzeba(c))return null;const d=W.DRZWI.rosa;return{x:d.x,z:d.z,k:d.k,pilne:1}},
    drzwi(dt){if(!g)obroc();if(ja.jask)return;const s=S(),c=lok&&lok.do>X.czas.value?lok.v:s.pr?1:0;if(lok&&(lok.do<X.czas.value||(s.pr?1:0)===lok.v))lok=null;
      if(!reka&&k!==c){if(byl!==undefined&&byl!==c&&hypot(ja.x-srodek.x,ja.z-srodek.z)<14)DZ.drzwi?.(c?0:1,.5);byl=c;k=k<c?min(c,k+dt*1.7):max(c,k-dt*1.7);obroc()}byl??=c;
      /* w nocy drzwi nie zostają otwarte: gdy nikogo przy nich nie ma, same się domykają */
      if(!gosc()&&!s.pr&&noc()&&wolno()&&!st&&!reka){const r=npc.rosa,p=na(0,0,ZD),bl=o=>hypot(o.x-p.x,o.z-p.z)<2;pust=[ja,...obecni()].some(bl)||r&&r.iz?.s!=='spi'?0:pust+dt;if(pust>5){pust=0;zmien(1)}}else pust=0},
    host(kto,d){if((S().pr||0)!==(d.v?1:0)){S().pr=d.v?1:0;rozglos()}},
    ustaw(){st=null;reka=null;lok=null;const c=wolno()?chce():0;if(okna().length&&(c||!trzebaPoranna()))for(const o of okna())for(const j of [0,1])Okn.poloz(o,j,c);if(!gosc()&&wolno()){if(noc())S().pr=1;else if(S().h<8)S().pr=0}k=S().pr?1:0;byl=k;obroc()},
    /* wystarczy patrzeć na skrzydło, nie na samą klamkę, także z bliska */
    oferty(daje,patrzy,of){if(reka||!g)return;const e=.72,q=klamka(k,1.05).lerp(na(-.58,1.25,ZD),1-e),d=hypot(srodek.x-ja.x,srodek.z-ja.z);if(d>3)return;const p=klamka(k,1.05),s=max(patrzy(q.x,q.y,q.z,2.5,.42,[1.0,1.05,.5]),patrzy(srodek.x,srodek.y,srodek.z,2.5,.42,[1.0,1.05,.55]));patrzy.p=[p.x,p.y,p.z];daje(s*.96,()=>{const z=S().pr?1:0;return of('la puerta','drzwi',z?'Ábrela':'Ciérrala',()=>{poznaj('la puerta','drzwi',null,true);DZ.klamka?.();zrob('pr',{v:z?0:1})})})},
    stan:()=>({k,st:st&&{cel:st.cel,l:st.l.length,e:st.e},okna:okna().map(o=>o.kat.join())})};
  function trzebaPoranna(){return false}}
