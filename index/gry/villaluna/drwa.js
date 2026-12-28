/* Drewno od drzewa do domu. Drzewo pada tam, gdzie patrzy ten, kto je ściął (chyba że coś stoi na drodze), i leży. Potem obcina się
   gałęzie, tnie pień na kłody, a kłody wozi się wozem na kozioł: przy warsztacie Pedra albo na własnej działce. Dopiero z przepiłowanej
   kłody jest drewno do budowy. S.pnie = {numer drzewa: {k – w którą stronę padło, n – ile kłód, g – 0–3 ile gałęzi obciętych,
   c – maska cięć, w – maska kłód już osobno, dz – dzień}}, S.kob = {kozioł: {c – ruchy piły, kto, n – ile kłód już przepiłowano}}.
   Same kłody to rzeczy z ladunek.js (rodzaj 'tronco'). */
import {graj} from './nagrania.js';
import * as X from './silnik.js';
import * as W from './swiat.js';
import {rodzaj} from './ladunek.js';
import {LEZA} from './chodzenie.js';import {GAT} from './especies.js';
import {sw,lok,KOZIOL} from './dzialka.js';
const {THREE,V,w,macierz,daj,grupa,klocek,walec,pek,scena,przeszkody,rng,mix,gl,kl}=X,{sin,cos,atan2,hypot,abs,max,min,PI,floor}=Math;
export const DL_K=.95,R0=.118;const RUCHY=6;
const ile=d=>3+(d.s>.95)+(d.s>1.18),grub=j=>.142-.011*j,pienOd=d=>.36*d.s+.10;
/* kłoda leży wzdłuż osi z, spodem na y=0 */
const KORA=[0xb09078,0xa08a74,0xe8e2d6];for(const i in GAT)KORA[i]=GAT[i].kora;
function kloda(r=R0,rodz=1,l=DL_K){daj('kora',walec(r*.97,r,l,14,1,true).rotateX(PI/2),0,r,0,0,0,0,KORA[rodz]);for(const q of [-1,1]){daj('drewno',new THREE.CircleGeometry(r*.985,18).rotateY(q>0?0:PI),0,r,q*l/2,0,0,0,0xe6c48e);for(const [a,k] of [[.30,0xb98d58],[.58,0xc49a64],[.82,0xb98d58]])daj('kolor',new THREE.TorusGeometry(r*a,.0028,4,22),.006,r+.004,q*(l/2+.001),0,0,0,k)}}
rodzaj('tronco',{es:'el tronco',pl:'kłoda, pień',w:.24,h:.236,d:DL_K,dl:1,bud:()=>kloda()});
/* kozioł: dwa krzyżaki i poprzeczki; kłoda leży w widłach */
const WYS=.50;
function koziolG(){const kij=(a,b,g,k)=>{const d=b.clone().sub(a),l=walec(g*.92,g,d.length(),8);l.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));const m=a.clone().add(b).multiplyScalar(.5);daj('drewno',l,m.x,m.y,m.z,0,0,0,k)};
  for(const z of [-.30,.30])for(const q of [-1,1])kij(V(q*.34,0,z+q*.022),V(-q*.20,.80,z+q*.022),.032,q>0?0xb98f60:0xa98050);for(const [x,y] of [[.17,.25],[-.17,.25],[0,.49]])kij(V(x,y,-.40),V(x,y,.40),.024,0x94714c);for(const z of [-.30,.30])daj('zelazo',new THREE.SphereGeometry(.020,8,6),0,.49,z+.05)}
/* piła ramowa: brzeszczot wzdłuż x, rączki na końcach, u góry skręcony sznur */
function pilaG(){daj('metal',klocek(.70,.042,.004),0,.021,0,0,0,0,0xc8d0d6);for(let i=0;i<34;i++)daj('metal',new THREE.ConeGeometry(.009,.014,4),-.335+i*.0203,-.005,0,0,PI,0,0xaab4bc);for(const q of [-1,1]){daj('drewno',walec(.013,.018,.34,8),q*.345,.13,0,0,0,q*.05,0xa9794a);daj('drewno',new THREE.SphereGeometry(.019,10,8),q*.352,-.035,0,0,0,0,0x8a5f38)}daj('drewno',walec(.011,.011,.68,8).rotateZ(PI/2),0,.14,0,0,0,0,0xb98a5a);daj('lina',walec(.007,.007,.70,6).rotateZ(PI/2),0,.285,0,0,0,0,0xd8c49a);daj('drewno',klocek(.016,.15,.010),.02,.22,.004,0,0,0,0x8a5f38)}
export function stworzDrwa({ja,P,S,nr,osoby,npc,gosc,zrob,rozglos,dar,ladunek,odbij,wybierz,zamach,odpryski,DZ,czas,poznaj,kartka,mow}){
  const ob={},koz={};let pierwszy=true,moje=null,piluje=null;
  const pnie=()=>S()?.pnie||{},ma=(m,i)=>!!(m&(1<<i));
  const _q=new THREE.Quaternion(),_y=new THREE.Quaternion(),_o=V(),_p=V(),_r=V(),GORA=V(0,1,0);
  /* środek kłody j drzewa d, które padło w stronę k */
  const poz=(d,k,j)=>{const a=pienOd(d)+DL_K*(j+.5),x=d.x+sin(k)*a,z=d.z+cos(k)*a;return{x,z,y:W.ziemia(x,z)}},styk=(d,k,i)=>{const a=pienOd(d)+DL_K*i,x=d.x+sin(k)*a,z=d.z+cos(k)*a;return{x,z,y:W.ziemia(x,z)}};
  /* niepocięty pień jest prosty: leży na linii opartej o najwyższe miejsce pod sobą; d.lin: wysokości obu końców */
  function linia(d,p){const K=p.k+'|'+p.n+'|'+styk(d,p.k,1).y.toFixed(2)+styk(d,p.k,p.n).y.toFixed(2);if(d.linK!==K){const L=DL_K*p.n,a=styk(d,p.k,0).y,b=styk(d,p.k,p.n).y;let u=0;for(let i=1;i<p.n*2;i++){const q=styk(d,p.k,i/2);u=max(u,q.y-(a+(b-a)*i/2/p.n))}d.linK=K;d.lin=[a+u,b+u,L]}return d.lin}
  const naLinii=(d,p,u)=>{const [a,b]=linia(d,p);return a+(b-a)*u/p.n};
  /* w którą stronę może paść: jak najbliżej tej, w którą się patrzy, ale nie na dom, drzewo ani na nikogo */
  function kierunek(d,k0){let naj=k0,ocena=-1e9;const lud=[ja,...Object.values(osoby),...Object.values(npc)].filter(q=>hypot(q.x-d.x,q.z-d.z)<9);
    for(const o of [0,.35,-.35,.7,-.7,1.05,-1.05,1.4,-1.4,1.8,-1.8,2.2,-2.2,2.7,-2.7]){const k=k0+o;let wolne=0;for(let a=1.3;a<5.2*d.s;a+=.45){const x=d.x+sin(k)*a,z=d.z+cos(k)*a,y=W.ziemia(x,z),[u,v]=odbij(x,z,undefined,.5,y);if(hypot(u-x,v-z)>.02||W.grunt(x,z)-y>.1||lud.some(q=>hypot(q.x-x,q.z-z)<1.3))break;wolne=a}
      const wy=abs(W.ziemia(d.x+sin(k)*4,d.z+cos(k)*4)-W.ziemia(d.x,d.z)),oc=min(wolne,4.6)*2-abs(o)*.9-max(0,wy-1.2)*2;if(oc>ocena+.01){ocena=oc;naj=k}}return+atan2(sin(naj),cos(naj)).toFixed(3)}
  /* ---------- zasady ---------- */
  function regula(kto,d){const s=S();
    if(d.co==='pila'){const j=String(d.j),e=ladunek.wpis().find(([,q])=>q.m==='k'&&q.j===j);if(!e)return false;const b=((s.kob??={})[j]??={c:0,n:0});b.c++;b.kto=kto;if(b.c>=RUCHY){delete s.lad.r[e[0]];b.c=0;b.n=(b.n||0)+1;dar(kto,{madera:2})}return true}
    const t=W.DRZEWA[d.id],p=s.pnie?.[d.id];if(!t||!p)return false;
    if(d.co==='ramas'){if(p.g>=3)return false;p.g++;return true}
    if(d.co==='corta'){const i=+d.i;if(p.g<3||!(i>=1&&i<p.n)||ma(p.c,i))return false;p.c|=1<<i;for(let j=0;j<p.n;j++)if(!ma(p.w,j)&&(j===0||ma(p.c,j))&&(j===p.n-1||ma(p.c,j+1))){p.w|=1<<j;const q=poz(t,p.k,j);ladunek.dodaj('tronco',{m:'z',x:+q.x.toFixed(2),z:+q.z.toFixed(2),y:+q.y.toFixed(2),k:+(p.k+((j*7+d.id)%5-2)*.05).toFixed(2),g:+(grub(j)/R0).toFixed(2),ro:t.rodz,dz:s.dz})}return true}
    return false}
  const padlo=(d,k)=>{const s=S();(s.pnie??={})[d.id]={k:isFinite(k)?+k:0,n:ile(d),g:0,c:0,w:0,dz:s.dz}};
  let co=0;function host(dt){co+=dt;if(co<1)return;co=0;const s=S();let zm=false;for(const id in s.pnie||{}){const p=s.pnie[id],d=W.DRZEWA[id],daleko=d&&[ja,...Object.values(osoby)].every(q=>hypot((q.cx??q.x)-d.x,(q.cz??q.z)-d.z)>30);if(!d||!(id in s.ciete)||s.dz-p.dz>=2&&daleko){delete s.pnie[id];zm=true}}if(zm)rozglos()}
  /* ---------- leżące drzewo ---------- */
  const liscie=(g,u)=>g.traverse(m=>{if(!m.isInstancedMesh)return;m.userData.ile??=m.count;m.count=floor(m.userData.ile*u)});
  function wstan(d){d.g.position.set(d.x,W.ziemia(d.x,d.z)-.05,d.z);d.g.rotation.set(0,d.k,0);liscie(d.g,1)}
  function zdejmij(id){const o=ob[id];if(!o)return;scena.remove(o.gr);for(const p of o.prz){przeszkody.splice(przeszkody.indexOf(p),1);LEZA.delete(p)}wstan(o.d);o.d.g.visible=!(o.d.id in S().ciete);delete ob[id]}
  const galaz=(r,rodz,l)=>{const K=GAT[rodz]?.gal??[0x8a6a4c,0x7d6a55,0xd8d2c6][rodz],li=GAT[rodz]?.li??['sosna','dab','dab'][rodz];let p=V(0,0,0),k=0;for(let i=0;i<4;i++){const q=p.clone().add(V((r()-.5)*.22,(r()-.4)*.10,l/4)),d=q.clone().sub(p),c=walec(.016-.003*i,.020-.003*i,d.length(),6);c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(GORA,d.normalize()));daj('kora',c,(p.x+q.x)/2,(p.y+q.y)/2+.04,(p.z+q.z)/2,0,0,0,K);if(i)for(const e of [-1,1])pek(li,q.x+e*(.12+r()*.10),max(.10,q.y+.10),q.z,e*.7,.7,.2,.42+r()*.22,.8+r()*.2);p=q}};
  function postaw(id,p,d){const o=ob[id]={d,t:pierwszy?9:0,gr:new THREE.Group(),prz:[],g:-1,k:'',cios:{},cg:0,kl:[],kr:[],ga:[]};scena.add(o.gr);const r=rng(500+ +id);
    for(let s=0;s<3;s++){const a=pienOd(d)+1.1+s*1.05*d.s,e=s%2?-1:1,x=d.x+sin(p.k)*a+cos(p.k)*e*.95,z=d.z+cos(p.k)*a-sin(p.k)*e*.95,g=grupa(()=>{for(let i=0;i<3;i++)w(macierz((r()-.5)*.35,.02+i*.05,(r()-.5)*.35,p.k+(r()-.5)*1.5+e*.5),()=>galaz(r,d.rodz,.8+r()*.5))});g.position.set(x,W.ziemia(x,z),z);g.visible=false;o.gr.add(g);o.ga.push(g)}
    for(let j=0;j<p.n;j++){const u=poz(d,p.k,j),o1={zywy:1,x:u.x,z:u.z,y:u.y,r:0};przeszkody.push(o1);LEZA.add(o1);o.prz.push(o1)}return o}
  /* pień po obcięciu gałęzi: kłody w jednym rzędzie; gdzie już przecięto, widać jasny ślad */
  const wzory={};const wzor=(r,rodz)=>(wzory[rodz]??=grupa(()=>kloda(R0,rodz))).clone();
  function kladz(m,d,p,j){const u=poz(d,p.k,j),l=linia(d,p),f=grub(j)/R0;m.position.set(u.x,naLinii(d,p,j+.5),u.z);m.rotation.set(-atan2(l[1]-l[0],l[2]),p.k,0,'YXZ');m.scale.set(f,f,1.012)}
  function tykPnia(id,p,dt){const d=W.DRZEWA[id];if(!d)return;const o=ob[id]||postaw(id,p,d);
    if(p.g<3){/* pada: powoli rusza, potem coraz szybciej, i lekko odbija od ziemi */
      o.t+=dt;const y0=W.ziemia(d.x,d.z),L=3.2*d.s,sk=atan2(W.ziemia(d.x+sin(p.k)*L,d.z+cos(p.k)*L)-y0,L),A=PI/2-sk-.06;let a=min(A,o.t*o.t*.62+o.t*.05);if(a>=A){o.tl??=o.t;const u=o.t-o.tl;a=A-.06*abs(sin(u*7))*Math.exp(-u*3.4);if(!o.huk&&o.t<8){o.huk=1;if(moje===+id){moje=null;graj('trzask',.26,{v:.62});graj('szelest',.10,{za:.1})}}}
      const e=a/A;_q.setFromAxisAngle(_o.set(cos(p.k),0,-sin(p.k)),a);_y.setFromAxisAngle(GORA,d.k);d.g.quaternion.copy(_q).multiply(_y);d.g.position.set(d.x+sin(p.k)*.30*d.s*e,y0-.05+e*(.20*d.s+.05),d.z+cos(p.k)*.30*d.s*e);d.g.visible=true}
    else if(d.g.visible)d.g.visible=false;
    linia(d,p);if(o.lk!==d.linK){o.lk=d.linK;o.k='';for(const l of [o.kl,o.kr])l.forEach((m,i)=>{m&&o.gr.remove(m);l[i]=null});for(const g of o.ga)g.position.y=W.ziemia(g.position.x,g.position.z);o.prz.forEach((q,j)=>q.y=poz(d,p.k,j).y)}
    const kk=[p.g,p.c,p.w].join();if(kk===o.k)return;o.k=kk;liscie(d.g,1-p.g*.30);o.ga.forEach((g,i)=>g.visible=p.g>i);
    for(let j=0;j<p.n;j++){const jest=p.g>=3&&!ma(p.w,j);if(jest&&!o.kl[j]){const m=o.kl[j]=wzor(R0,d.rodz);kladz(m,d,p,j);o.gr.add(m)}else if(!jest&&o.kl[j]){o.gr.remove(o.kl[j]);o.kl[j]=null}o.prz[j].r=ma(p.w,j)?0:p.g<3?.34:.20;
      if(j&&ma(p.c,j)&&!o.kr[j]&&p.g>=3){const m=o.kr[j]=grupa(()=>{daj('drewno',walec(R0*1.02,R0*1.02,.035,16,1,true).rotateX(PI/2),0,R0,0,0,0,0,0xf0d4a0)}),a=styk(d,p.k,j),f=grub(j-.5)/R0;m.position.set(a.x,naLinii(d,p,j),a.z);m.rotation.y=p.k;m.scale.set(f,f,1);o.gr.add(m)}if(o.kr[j])o.kr[j].visible=!(ma(p.w,j)&&ma(p.w,j-1))}}
  /* uderzenie siekierą: f po trafieniu */
  function cios(x,y,z,kol,f){if(!P.narz.includes('hacha'))return kartka('Con las manos no puedo cortarlo.');if(ja.narz!=='hacha')wybierz('hacha',true);ja.odloz=czas.value+6;if(ja.zajete>czas.value)return;ja.zajete=czas.value+.42;zamach();setTimeout(()=>{DZ.rab();odpryski({p:V(x,y,z),n:V(0,.6,0),x,y,z},kol);f()},150)}
  const mamS=()=>P.narz.includes('hacha');
  /* ---------- kozły ---------- */
  const uP=(a,b)=>[31+a*cos(-2.35)+b*sin(-2.35),24-a*sin(-2.35)+b*cos(-2.35)],KP=uP(-4.2,6.0);
  const kozly=()=>{const l=[{j:'p',x:KP[0],z:KP[1],k:-2.35+.35}];(S()?.domy||[]).forEach((m,n)=>{if(!m?.dz)return;const [x,z]=sw(m.dz,...KOZIOL);if(!W.DRZEWA.some(t=>!(t.id in S().ciete)&&hypot(t.x-x,t.z-z)<1.3))l.push({j:'d'+n,x,z,k:m.dz[2]+.2})});return l};
  function koziol(j){const o=koz[j];return o?{x:o.x,y:o.y+WYS,z:o.z,k:o.kk}:null}
  let wK=null,wP=null;
  function tykKozlow(dt){const l=kozly(),s=S();for(const j in koz)if(!l.some(q=>q.j===j)){const o=koz[j];scena.remove(o.g);for(const p of o.prz){przeszkody.splice(przeszkody.indexOf(p),1);LEZA.delete(p)}delete koz[j]}
    for(const q of l){let o=koz[q.j];if(!o){wK??=grupa(koziolG);wP??=grupa(pilaG);const g=new THREE.Group(),pi=wP.clone(),tr=grupa(()=>{const r=rng(61);for(let i=0;i<46;i++){const a=r()*6.283,u=Math.sqrt(r())*.34;daj('kolor',new THREE.SphereGeometry(.012+r()*.014,6,4).scale(1.5,.4,1),sin(a)*u,.010+(.34-u)*.10*r(),cos(a)*u,r()*6,0,0,r()<.5?0xe6c890:0xd8b478)}});g.add(wK.clone(),pi,tr);scena.add(g);o=koz[q.j]={g,pi,tr,x:1e9,prz:[-.24,.24].map(()=>({zywy:1,x:0,z:0,y:0,r:.30})),c:0,ruch:9,str:1};przeszkody.push(...o.prz);for(const p of o.prz)LEZA.add(p)}
      const y=W.ziemia(q.x,q.z);if(o.x!==q.x||o.z!==q.z||abs(o.y-y)>.004){Object.assign(o,{x:q.x,z:q.z,y,kk:q.k});o.g.position.set(q.x,y,q.z);o.g.rotation.y=q.k;o.prz.forEach((p,i)=>{const e=i?.24:-.24;p.x=q.x+sin(q.k)*e;p.z=q.z+cos(q.k)*e;p.y=y})}
      o.g.visible=!ja.jask&&hypot(q.x-ja.x,q.z-ja.z)<150;const b=s.kob?.[q.j],c=b?.c||0,jest=ladunek.wpis().some(([,r])=>r.m==='k'&&r.j===q.j);o.jest=jest;
      if(c!==o.c){if(!pierwszy&&(c>o.c||b?.n!==o.n)&&b.kto!==nr()){o.ruch=0;const kt=osoby[b.kto];if(kt)o.str=bok(o,kt)}o.c=c}o.n=b?.n;o.kto=b?.kto;o.ruch+=dt;o.tr.visible=!!b?.n||c>0;o.tr.scale.setScalar(min(1,.35+(b?.n||0)*.12));
      const m=kl(o.ruch/.5,0,1),sz=jest?(m<1?sin(m*PI*2)*.15:0):0;if(jest)o.pi.position.set(o.str*.16+sz,WYS+.236-(c/RUCHY)*.215,0),o.pi.rotation.set(0,0,0);else o.pi.position.set(.05,.47,.39),o.pi.rotation.set(.12,0,.06)}}
  const bok=(o,q)=>((q.x-o.x)*cos(o.kk)-(q.z-o.z)*sin(o.kk))>=0?1:-1;
  function pilij(j){const o=koz[j];if(!o||!o.jest||ja.zajete>czas.value)return;ja.zajete=czas.value+.52;o.str=bok(o,ja);o.ruch=0;piluje={o,t:czas.value};graj('pila',.20);poznaj('la sierra','piła',null,true);odpryski({p:V(o.x,o.y+WYS+.02,o.z),n:V(0,.1,0),x:o.x,y:o.y+WYS+.02,z:o.z},0xe6c890);zrob('drwa',{co:'pila',j})}
  /* dwa punkty dla łap przy piłowaniu: jedna na rączce piły, druga przytrzymuje kłodę */
  function punkty(o){o.pi.updateWorldMatrix(true,false);_p.set(o.str*.350,.10,0).applyMatrix4(o.pi.matrixWorld);_r.set(o.str*.05,WYS+.236,o.str*.27).applyMatrix4(o.g.matrixWorld);return[_r,_p]}
  const T={
    kierunek,regula,padlo,host,koziol,kozly,
    trzyma:id=>{const p=pnie()[id];return!!p&&p.g<3},
    zetnij(d){moje=d.id;zrob('tnij',{id:d.id,k:kierunek(d,ja.k)})},
    tyk(dt){if(!S())return;const l=pnie();for(const id in ob)if(!l[id])zdejmij(id);for(const id in l)tykPnia(id,l[id],dt);tykKozlow(dt);pierwszy=false},
    dlonie(){if(!piluje||czas.value-piluje.t>.75||ja.ap||!piluje.o.jest)return null;return punkty(piluje.o)},
    lapy(i,q){const C=q.b?.chw;if(!C)return;for(const j in koz){const o=koz[j];if(o.kto!==i||o.ruch>.7||!o.jest)continue;const l=punkty(o);for(const n of [0,1]){const u=l[n],a=u.x-q.x,b=u.z-q.z,c=cos(-q.k),s=sin(-q.k);C[n].p.set((a*c+b*s)/q.s,(u.y-q.y)/q.s,(-a*s+b*c)/q.s);C[n].w=1}}},
    oferty(daje,patrzy,of){const m=ladunek.mam();
      for(const j in koz){const o=koz[j];if(!o.g.visible||abs(o.y-ja.y)>1.6||hypot(o.x-ja.x,o.z-ja.z)>9)continue;const s=()=>{const v=patrzy(o.x,o.y+.62,o.z,2.6,.55,[.45,.35,.5]);patrzy.c=[o.x,o.z,1.45];return v};/* do piłowania trzeba podejść, żeby łapy sięgnęły */
        if(m){if(m.t==='tronco'&&!o.jest)daje(s()*1.03,()=>of('el tronco','kłoda','Ponlo en el caballete',()=>{DZ.stuk();poznaj('el caballete','kozioł',null,true);zrob('lad',{co:'koziol',id:m.id,j})}))}
        else if(o.jest)daje(s()*1.08,()=>of('el tronco','kłoda','Sierra',()=>pilij(j),()=>!!koz[j]?.jest&&hypot(o.x-ja.x,o.z-ja.z)<1.6));
        else daje(s()*.9,()=>of('el caballete','kozioł (do piłowania drewna)','Aquí se sierran los troncos',()=>poznaj('el caballete','kozioł')))}
      if(m)return;const l=pnie();
      for(const id in l){const p=l[id],d=W.DRZEWA[id],o=ob[id];if(!d||!o||abs(d.x-ja.x)>9||abs(d.z-ja.z)>9||p.w===(1<<p.n)-1)continue;
        if(p.g<3){if(o.t<1.7)continue;for(const a of [1.3,2.5,3.7]){const x=d.x+sin(p.k)*a*d.s,z=d.z+cos(p.k)*a*d.s,y=W.ziemia(x,z);daje(patrzy(x,y+.55,z,2.9,.6,[.5,.7,.7])*.98,()=>of('la rama','gałąź',mamS()?'Corta las ramas':'',()=>cios(x,y+.5,z,0xb99a6a,()=>{poznaj('la rama','gałąź',null,true);if(++o.cg>=2){o.cg=0;zrob('drwa',{co:'ramas',id:+id})}}),()=>mamS()&&pnie()[id]?.g<3))}}
        else for(let i=1;i<p.n;i++){if(ma(p.c,i))continue;const u=styk(d,p.k,i);u.y=naLinii(d,p,i);daje(patrzy(u.x,u.y+.15,u.z,2.6,.42,[.22,.30,.34]),()=>of('el tronco','pień, kłoda',mamS()?'Corta aquí':'',()=>cios(u.x,u.y+.22,u.z,0xe6c48e,()=>{poznaj('el tronco','pień, kłoda',null,true);if((o.cios[i]=(o.cios[i]||0)+1)>=3){o.cios[i]=0;zrob('drwa',{co:'corta',id:+id,i})}}),()=>mamS()&&!!pnie()[id]&&!ma(pnie()[id].c,i)))}}},
    /* kłody i pnie leżące tam, gdzie ma stanąć dom */
    wDomu(dz){const w1=(x,z)=>{const [a,b]=lok(dz,x,z);return abs(a)<4.9&&abs(b)<3.9},l=pnie();return ladunek.wpis().some(([,q])=>q.m==='z'&&w1(q.x,q.z))||Object.keys(l).some(id=>{const p=l[id];for(let j=0;j<p.n;j++)if(!ma(p.w,j)){const u=poz(W.DRZEWA[id],p.k,j);if(w1(u.x,u.z))return true}return false})?['Primero quita los troncos de donde va la casa.','Najpierw zabierz kłody z miejsca, gdzie stanie dom.']:null},
    opcje(id){return id==='pedro'&&mamS()?[{es:'¿Cómo traigo los troncos?',pl:'Jak mam przywieźć kłody?',f:()=>mow('pedro','Con el carro. En brazos cabe uno; en el carro caben diez.','Wozem. W ramionach zmieści się jedna, a na wozie dziesięć.')},{es:'¿Dónde puedo serrar un tronco?',pl:'Gdzie mogę przepiłować kłodę?',f:()=>mow('pedro','Fuera, en el caballete. De un tronco salen dos maderas: una recta y una con carácter.','Na zewnątrz, na koźle. Z jednej kłody wychodzą dwa kawałki drewna: jeden prosty, a drugi z charakterem.')}]:[]},
    /* słowa na zdjęcia */
    cele(){const l=[],PK=(es,pl,x,y,z,r)=>l.push({es,pl,p:V(x,y,z),r,zyje:1,dal:24}),s=S(),bl=(x,z)=>abs(x-ja.x)<20&&abs(z-ja.z)<20;
      for(const id in s.ciete||{}){const d=W.DRZEWA[id];if(d&&bl(d.x,d.z))PK('el tocón','pniak',d.x,W.ziemia(d.x,d.z)+.22,d.z,.24*d.s)}
      for(const id in ob){const o=ob[id],p=pnie()[id],d=o.d;if(!p||!bl(d.x,d.z))continue;if(p.g<3){const u=poz(d,p.k,1);PK('el árbol caído','powalone drzewo',u.x,u.y+.5,u.z,1.1);PK('la rama','gałąź',d.x+sin(p.k)*3*d.s,u.y+.6,d.z+cos(p.k)*3*d.s,.5)}else for(let j=0;j<p.n;j++)if(!ma(p.w,j)){const u=poz(d,p.k,j);PK('el tronco','pień, kłoda',u.x,u.y+.13,u.z,.3);PK('la corteza','kora',u.x,u.y+.22,u.z,.10);break}o.ga.forEach(g=>g.visible&&PK('la rama','gałąź',g.position.x,g.position.y+.2,g.position.z,.45))}
      for(const j in koz){const o=koz[j];if(!bl(o.x,o.z))continue;PK('el caballete','kozioł (do piłowania drewna)',o.x,o.y+.35,o.z,.40);const u=o.pi.getWorldPosition(V());PK('la sierra','piła',u.x,u.y+.12,u.z,.24);if(o.tr.visible)PK('el serrín','trociny',o.x,o.y+.03,o.z,.22)}return l},
    ustaw(){if(gosc())return;const s=S();s.pnie??={};s.kob??={};for(const j in s.kob)s.kob[j].c=0}};
  return T}
