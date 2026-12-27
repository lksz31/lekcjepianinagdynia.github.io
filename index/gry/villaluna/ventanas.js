/* Okna, które się otwierają: skrzydła na zawiasach w domach, do których się wchodzi (życzenie OP: „Npc mają otwierać czasem okna i wietrzyć”).
   Skrzydło idzie do środka i staje wzdłuż muru; okiennice (okiennice.js) są na zewnątrz i działają osobno.
   Co jest otwarte, trzyma gospodarz w S.ven ({'paco:0':1}); ruch każde urządzenie liczy u siebie. Mieszkaniec sam podchodzi i łapie skrzydło:
   rano wietrzy, a zamyka, zanim zacznie padać i przed snem. Miejsca okien zbiera okno() z silnik.js do X.OKNA. */
import * as X from './silnik.js';
import {DOMY} from './izby.js';
import {RODZINA} from './familia.js';
import {deszcz} from './lluvia.js';
import {AIRE} from './ventanas-dane.js';
import {upalnie,zar} from './calor.js';import {CIERRA} from './calor-dane.js';
const {THREE,V,macierz,daj,grupa,klocek,scena,mix}=X,{sin,cos,PI,min,max,abs,hypot,atan2,exp}=Math;
const ZAW=.03,OTW=1.50,CZAS=1.15,los=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296},obr=(k,c,t)=>k+atan2(sin(c-k),cos(c-k))*t,miek=t=>t*t*(3-2*t),_m=new THREE.Matrix4();
export const okna={};let gotowe=false;
/* skrzydło: rama, jedna szprosa i gałka; środek bryły w (0,0,0), więc lewe i prawe to ta sama bryła obrócona o pół obrotu */
const rama=(a,b,kol)=>{const s=a/2,g=grupa(()=>{for(const e of [-1,1]){daj('drewno',klocek(.045,b,.045),e*(s/2-.0225),0,0,0,0,0,kol);daj('drewno',klocek(s,.045,.045),0,e*(b/2-.0225),0,0,0,0,kol)}daj('drewno',klocek(s-.06,.030,.034),0,b*.17,0,0,0,0,kol)});return g.children[0]};
/* ciemność za otwartym oknem, gdy wnętrza akurat nie rysujemy; od środka jej nie widać */
let ciemno=null;
export function buduj(){if(gotowe||!X.OKNA.length||!X.mat.drewno)return;gotowe=true;ciemno=new THREE.MeshBasicMaterial({color:0x17120e});
  for(const o of X.OKNA)(okna[o.id]??=[]).push(o);
  const ramy={},nowe=[];for(const id in okna){const l=okna[id],D=DOMY[id];if(!D){delete okna[id];continue}
    l.forEach((o,i)=>{const p=V(0,0,0).applyMatrix4(o.m).applyMatrix4(D.m.clone().invert());Object.assign(o,{i,kl:id+':'+i,x:p.x,y:p.y,z:p.z,przod:p.z>0,gora:!!D.p2&&p.y>D.p2,kat:0,cel:0,lok:null})});
    const o0=l[0],sz={};for(const o of l)(sz[o.szyba]??=[]).push(o);
    const g=new THREE.PlaneGeometry(o0.a/2-.05,o0.b-.05),S_=Object.entries(sz).map(([n,q])=>{const m=new THREE.InstancedMesh(g.clone(),X.mat[n],q.length*2);m.receiveShadow=true;q.forEach((o,j)=>{o.sm=m;o.sj=j});return m});
    for(const o of l){(ramy[o.a+'x'+o.b]??=[]).push(o);o.w=V(0,0,0).applyMatrix4(o.m);o.wy=o.w.y;const t=new THREE.Mesh(new THREE.PlaneGeometry(o.a+.02,o.b+.02),ciemno);o.m.decompose(t.position,t.quaternion,t.scale);t.position.copy(V(0,0,-.30).applyMatrix4(o.m));t.visible=false;o.tlo=t;scena.add(t)}nowe.push(...S_)}
  for(const k in ramy){const l=ramy[k],r=rama(l[0].a,l[0].b,0xffffff),m=new THREE.InstancedMesh(r.geometry,r.material,l.length*2),c=new THREE.Color();m.castShadow=m.receiveShadow=true;l.forEach((o,j)=>{o.dm=m;o.dj=j;for(const e of [0,1])m.setColorAt(j*2+e,c.set(o.kol))});nowe.push(m)}
  for(const id in okna)okna[id].forEach(uloz);
  for(const m of nowe){m.computeBoundingBox();m.boundingBox.expandByScalar(.6);m.computeBoundingSphere();m.boundingSphere.radius+=.6;scena.add(m)}}
/* j=0 prawe, 1 lewe (patrząc z dworu); zawias przy krawędzi otworu */
const mac=(o,j)=>{const e=j?-1:1,t=OTW*miek(o.kat);return _m.copy(o.m).multiply(macierz(e*o.a/2,0,ZAW,e*t)).multiply(macierz(-e*o.a/4,0,0))};
function uloz(o){for(const j of [0,1]){mac(o,j);o.dm.setMatrixAt(o.dj*2+j,_m);o.sm.setMatrixAt(o.sj*2+j,_m)}o.dm.instanceMatrix.needsUpdate=o.sm.instanceMatrix.needsUpdate=true}
/* wolna krawędź skrzydła, na wysokości dłoni */
const kraw=(o,j,y)=>{const e=j?-1:1,t=OTW*miek(o.kat);return V(e*(o.a/2-(o.a/2-.03)*cos(t)),y,ZAW-(o.a/2-.03)*sin(t)-.03).applyMatrix4(o.m)};
export function stworzVentanas(G){
  const {ja,npc,DZ,poznaj,zrob,rozglos,gosc,P,zapisz}=G,S=()=>G.S(),stan=o=>S().ven?.[o.kl]?1:0,st={},moi=id=>RODZINA[id]?null:okna[id],mowione={};let kr=0;
  const pogoda=()=>{const d=deszcz(S().dz,S().h);return d.pada>.03||d.idzie!=null&&d.idzie<1.4},/* upał: rano otwarte u wszystkich, w południe zamknięte (siesta.js) */goraco=()=>zar(S().dz,S().h),wietrzy=(id,dz)=>upalnie(dz)||los(id,dz,'aire')<.8;
  /* przesuwa skrzydło; lok: ruch zaczęty tutaj, zanim stan przyjdzie od gospodarza */
  const zmien=(o,v)=>{o.lok={v,do:X.czas.value+5};if(!gosc()){ustawS(o,v);rozglos()}};
  const ustawS=(o,v)=>{const m=S().ven??={};if(v)m[o.kl]=1;else delete m[o.kl]};
  function skrzydla(dt){for(const id in okna){let ot=0;for(const o of okna[id]){if(o.lok&&(o.lok.do<X.czas.value||stan(o)===o.lok.v))o.lok=null;const c=o.lok?o.lok.v:stan(o);if(c!==o.cel){o.cel=c;const d=hypot(o.w.x-ja.x,o.w.z-ja.z);if(d<12)c?DZ.skrzyp(max(.08,.6-d/16)):setTimeout(()=>DZ.stuk(0,max(.1,.8-d/14)),CZAS*850)}
      if(o.kat!==c){o.kat=abs(c-o.kat)<dt/CZAS?c:o.kat+Math.sign(c-o.kat)*dt/CZAS;uloz(o)}/* wnętrze rysuje się tylko temu, kto z bliska patrzy w otwarte okno; z daleka wystarcza ciemność */if(o.kat>.02){const e=o.m.elements,a=ja.x-o.w.x,b=ja.z-o.w.z;if(a*e[8]+b*e[10]>0&&hypot(a,b)<10)ot=1}const D=DOMY[id];o.tlo.visible=o.kat>.02&&!D.gr?.visible}DOMY[id].okO=ot}}
  /* gdzie się staje: w środku, przed oknem; okno, do którego meble nie dają dojść, zostaje w spokoju */
  function dojscie(D,o,h){if(o.doj!==undefined)return o.doj;const y=D.y+(o.gora?D.p2:.16);for(const g of [.42,.55,.70])for(const dx of [0,.14,-.14]){const p=D.na(o.x+dx,(o.przod?1:-1)*(D.B-g)),t=G.droga(D,{x:D.PRA.x,z:D.PRA.z,y:D.PRA.y},{x:p.x,z:p.z,y}),a=t.at(-2)||D.PRA,b=t.at(-1);if(G.wolne(D,o.gora?1:0,p)){const w=D.na(o.x,(o.przod?1:-1)*(D.B+1));return o.doj={x:p.x,z:p.z,y,k:atan2(w.x-p.x,w.z-p.z)}}}return o.doj=null}
  const doRoboty=(id,D,v)=>{const l=okna[id].filter(o=>stan(o)!==v&&!o.lok&&dojscie(D,o)).sort((a,b)=>a.gora-b.gora||a.i-b.i);return v?l.filter((o,i)=>o.gora?l.findIndex(q=>q.gora)===i:l.filter(q=>!q.gora).indexOf(o)<2):l};
  /* ---------- mieszkaniec przy oknie; wołane z goscina.js ---------- */
  function przy(id,q,dt,{c,D,droga,idz,stoi,doRozm}){const l0=moi(id);if(!l0)return null;let s=st[id];const iz=q.iz,rozm=G.rozm(id),e=1-exp(-dt*9);
    if(!s){if(rozm||G.cel(id)||iz.drzwi||!['idzie','siedzi'].includes(iz.s)||iz.s==='idzie'&&iz.tr.length||(q.lt||0)>0)return null;const {h,dz}=S(),mokro=pogoda()||goraco();
      let v=null;if(c==='praca'&&h<12&&!mokro&&q.airD!==dz&&wietrzy(id,dz))v=1;else if(c==='spi'||mokro&&c==='siedzi')v=0;if(v===null)return null;if(v)q.airD=dz;const l=doRoboty(id,D,v);if(!l.length)return null;
      s=st[id]={v,l,e:0,u:0};q.zaj=null;q.siad=0;q.cel=null;iz.s='idzie';iz.do=null;iz.t=0;s.wst=1}
    const koniec=()=>{delete st[id];iz.do=null;iz.tr=[];return{v:0}},o=s.l[0];if(!o||iz.s!=='idzie'||G.cel(id)&&s.e===0)return koniec();
    if(s.e===0){const m=o.doj;if(s.wst){s.wst=0;iz.tr=droga(D,q,m)}if(rozm)return{v:stoi(q,doRozm(q),dt)};if(iz.tr.length)return{v:idz(q,dt,1.25)};if(hypot(q.x-m.x,q.z-m.z)>.6){s.l.shift();s.wst=1;return{v:0}}q.x=mix(q.x,m.x,e);q.z=mix(q.z,m.z,e);const v=stoi(q,m.k,dt);if(abs(atan2(sin(m.k-q.k),cos(m.k-q.k)))<.14){s.e=1;s.u=0}return{v}}
    /* chwyt, ruch razem ze skrzydłem, puszczenie; przy zamykaniu sięga się po skrzydła stojące przy murze */
    s.u+=dt/(s.e===1?.45:s.e===2?CZAS+.05:.5);if(s.e===1&&s.u>=1){s.e=2;s.u=0;zmien(o,s.v);mow(id,q,s.v)}else if(s.e===2&&s.u>=1){s.e=3;s.u=0}else if(s.e===3&&s.u>=1){s.l.shift();s.e=0;s.u=0;s.wst=1;return s.l.length?{v:0}:koniec()}
    const sila=s.e===1?min(1,s.u):s.e===2?1:max(0,1-s.u);return{v:stoi(q,o.doj.k,dt),po:()=>{const C=q.b.chw,y=min(.05,q.y+q.h*.72-(o.wy)),c_=cos(q.k),s_=sin(q.k),H=q.s;if(!C)return;for(const i of [0,1]){/* od środka prawa łapa trzyma skrzydło, które z dworu jest lewe */const p=kraw(o,i?0:1,max(-o.b/2+.1,y)),L=C[i],a=p.x-q.x,b=p.z-q.z,X1=(a*c_-b*s_)/H;L.p.set(X1,(p.y-q.y)/H,(a*s_+b*c_)/H);L.w=sila}
      /* każda łapa bierze to skrzydło, które ma po swojej stronie */if(C[0].p.x<C[1].p.x){const t=C[0].p.clone();C[0].p.copy(C[1].p);C[1].p.copy(t)}}}}
  /* jedno zdanie dziennie, i tylko gdy ktoś jest w pobliżu */
  function mow(id,q,v){const {dz}=S(),k=id+dz+v;if(mowione[k]||hypot(q.x-ja.x,q.z-ja.z)>7||G.otwarte())return;mowione[k]=1;const l=AIRE[id]?.[v?'abre':pogoda()?'lluvia':'cierra'],up=!v&&!pogoda()&&goraco()&&CIERRA[id];if(up||l)G.rzuca(id,...(up||l))}
  return{okna,/* czy ma jeszcze w domu okno do zamknięcia */doZamkniecia:id=>!!st[id]||!!moi(id)&&doRoboty(id,DOMY[id],0).length>0,
    przy,tyk(dt){buduj();if(!gotowe)return;skrzydla(dt);if(!gosc()&&(kr+=dt)>4){kr=0;zalegle()}},
    /* gdy nikogo nie ma w pobliżu (sen, przewinięty czas), okna są tam, gdzie powinny być o tej porze */
    ustaw(){buduj();if(!gosc())zalegle(1)},regula(kto,d){const [id,i]=String(d.o).split(':'),o=okna[id]?.[+i];if(!o)return false;ustawS(o,d.v?1:0);return true},
    oferty(daje,patrzy,of,wn){if(!wn)return;const d=wn.replace(/2$/,'');for(const o of okna[d]||[]){if(abs(o.w.y-ja.y-1.35)>1.2)continue;const p=o.kat>.5?kraw(o,0,0).lerp(kraw(o,1,0),.5):o.w;daje(patrzy(p.x,p.y,p.z,2.3,.5,[.5,.6,.5])*.97,()=>of('la ventana','okno',o.cel?'Ciérrala':'Ábrela',()=>{poznaj('la ventana','okno',null,true);o.lok={v:o.cel?0:1,do:X.czas.value+4};zrob('ven',{o:o.kl,v:o.lok.v})}))}},
    opcje(id){const d=RODZINA[id]||id;if(!okna[d]?.some(o=>o.cel)&&!P.aire)return[];const o=AIRE[id];return o?.porque?[{es:'¿Por qué abres las ventanas?',pl:'Dlaczego otwierasz okna?',f:()=>{P.aire=1;zapisz();G.mow(id,...o.porque)}}]:[]},
    stan:()=>({st:Object.fromEntries(Object.entries(st).map(([k,s])=>[k,{e:s.e,v:s.v,n:s.l.length}])),ot:Object.values(okna).flat().filter(o=>o.kat>.5).map(o=>o.kl)})};
  function zalegle(od){const {h,dz}=S(),mokro=pogoda()||goraco()&&(od||h>13.2);let zm=0;for(const id in okna){if(st[id])continue;const r=G.rytm(id),D=DOMY[id];if(!r)continue;const w=okna[id][0].w;if(!od&&[ja,...G.ludzie()].some(o=>hypot(o.x-w.x,o.z-w.z)<30))continue;const mie=(a,b)=>a<b?h>=a&&h<b:h>=a||h<b,dzien=mie(r.wy+.25,r.s-.1),noc=mie(r.s+.7,r.w);
      if(noc||mokro&&h>r.wy+1){for(const o of okna[id])if(stan(o)&&npc[id]?.iz?.s!=='siedzi'){ustawS(o,0);zm=1}}else if(od&&dzien&&!mokro&&wietrzy(id,dz)&&!Object.keys(S().ven||{}).some(k=>k.startsWith(id+':')))for(const o of doRoboty(id,D,1)){ustawS(o,1);zm=1}}
    if(zm)rozglos()}}
