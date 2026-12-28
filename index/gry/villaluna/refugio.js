/* Przed deszczem (życzenie OP): wszyscy zbierają pranie (colada.js), Lola zakrywa stragan (cierre.js), a w parku pan Luis spuszcza płachty
   na obie tablice i razem z sąsiadami wynosi krzesła pod wiatę mulników. Kiedy pada, każdy idzie do domu. Po deszczu wszystko wraca na miejsce.
   Osoba grająca może pomóc: wziąć krzesło w łapy (to zwykła rzecz do noszenia, ladunek.js, rodzaj sillaClase) i pociągnąć płachtę.
   Kiedy pada, mówi lluvia.js. Stan prowadzi gospodarz pokoju:
   S.ref = {k: cztery krzesła, 0 = stoi w klasie, inaczej numer rzeczy w ladunek.js; t: [0|1, 0|1] czy tablica jest zakryta;
            a: zimowy płaszcz cioci: 0 wisi na sznurze, 1 niesie go ciocia, 2 jest w domu;
            w: {kto: {j:'k2'|'t0'|'a0', od}} kto co teraz robi; pom: {osoba: 1} kto z grających pomógł}. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {brylaKrzesla} from './asiento.js';
import {rodzaj} from './ladunek.js';
import {COBERTIZO} from './zapasy.js';
import {SILLAS,PIZARRAS,WY,SZ,DOL} from './escuela.js';
import {GODZ} from './czas.js';
import {zawczasu} from './zawczasu.js';
import {deszcz} from './lluvia.js';
import {ANTES,LLUEVE,DESPUES,RESP,AYUDA,GRACIAS,NAZWY} from './refugio-dane.js';
const {THREE,V,daj,grupa,walec,macierz,scena,cele,kl,mix}=X,{sin,cos,PI,abs,min,max,hypot,atan2,sign,exp}=Math;
const gl=(a,b,x)=>{const u=kl((x-a)/(b-a),0,1);return u*u*(3-2*u)},odl=(a,b)=>hypot(a.x-b.x,a.z-b.z),CZAS=3.6,PRZED=2.3;
/* pod wiatą, od strony parku: gdzie stoi krzesło i gdzie staje ten, kto je przynosi (układ wiaty) */
const DACH=[.45,.98,-1.30,-1.83,/* zapas, gdy ktoś postawił coś po swojemu */-2.33,1.42].map(a=>{const sw=(x,z)=>({x:COBERTIZO.x+x*cos(COBERTIZO.ry)+z*sin(COBERTIZO.ry),z:COBERTIZO.z-x*sin(COBERTIZO.ry)+z*cos(COBERTIZO.ry)});return{...sw(a,-1.56),k:COBERTIZO.ry,st:{...sw(a,-2.26),k:COBERTIZO.ry}}});
const podDachem=q=>{const a=q.x-COBERTIZO.x,b=q.z-COBERTIZO.z,c=cos(COBERTIZO.ry),s=sin(COBERTIZO.ry);return abs(a*c-b*s)<3.1&&abs(a*s+b*c)<2.35};
/* ---------- płachta: zwinięta na górnej listwie tablicy, spuszcza się na obie strony ---------- */
const YT=DOL+WY+.075,NU=30,NV=30,GR=.27;
const krzywa=l=>{const c=new THREE.CatmullRomCurve3(l.map(([z,y])=>V(0,y,z)),false,'centripetal'),p=c.getSpacedPoints(60),L=c.getLength();return s=>{const u=kl(s/L,0,1)*60,i=min(59,u|0),f=u-i;return[mix(p[i].z,p[i+1].z,f),mix(p[i].y,p[i+1].y,f)]}};
const PRZOD=[[0,YT+.045],[.055,YT+.02],[.085,YT-.10],[.092,YT-.45],[.10,DOL+.10],[.135,DOL-.02],[.15,DOL-.15]],TYL=[[0,YT+.045],[-.07,YT+.01],[-.13,YT-.16],[-.19,YT-.40],[-.25,YT-.62]];
const dl=l=>l.slice(1).reduce((a,p,i)=>a+hypot(p[0]-l[i][0],p[1]-l[i][1]),0),LP=dl(PRZOD),LT=dl(TYL),fP=krzywa(PRZOD),fT=krzywa(TYL);
/* punkt płótna w układzie tablicy: u −1…1 w poprzek, v 0…1 od tylnego rąbka przez listwę do przedniego */
function punkt(u,v,p,nr){const pf=gl(0,.92,p),pt=gl(0,.6,p),x=u*(SZ/2+.085),a=abs(u);let s,z,y;
  if(v<GR){s=(GR-v)/GR*LT*pt;[z,y]=fT(s);z-=.012*sin(x*7+nr)*gl(0,.3,s)}
  else{s=(v-GR)/(1-GR)*LP*pf;[z,y]=fP(s);const luz=gl(.05,.5,s);z+=luz*(.010*sin(x*9+nr*2)+.007*sin(x*17+s*3))+.018*luz*(1-abs(u));/* rąbek w łapach odstaje, dopóki się go ciągnie */z+=.17*exp(-(LP*pf-s)/.10)*gl(0,.12,p)*(1-gl(.9,1,p));y+=.02*sin(x*6+nr)*gl(LP-.35,LP,s)}
  /* boki zawijają się do tyłu */z-=.055*gl(.93,1,a)*gl(.03,.12,s);return[x-sign(u)*.012*gl(.93,1,a),y,z]}
const _d=V(),_g=V(0,1,0),napnij=(m,a,b)=>{m.position.copy(a);_d.copy(b).sub(a);const l=_d.length();m.scale.set(1,l,1);m.quaternion.setFromUnitVectors(_g,_d.multiplyScalar(1/l))};
/* łapy na rąbku; układ postaci, która stoi .64 przed deską przodem do niej */
const lapa=(p,i)=>{const [x,y,z]=punkt(i?.62:-.62,1,p,0);return[-x*.62,kl(y,.30,1.16),.64-z-.02]};
const robota=(kto,i,v)=>{const o={cicho:1,v:[v?'tapar':'destapar',v?'zakrywać':'odkrywać'],zd:v?[`${i} está tapando la pizarra.`,`${i} zakrywa tablicę.`]:[`${i} está destapando la pizarra.`,`${i} odkrywa tablicę.`],k:[0,.85,.42],rz:{},p:()=>0,r(t,u){const p=o.p();for(const q of [0,1])u.chwyt(q+1,...lapa(p,q));const n=gl(.45,1,p);return{l:-1.2,p:-1.2,poch:.02+.30*n,kuca:.10*n,skok:.004*abs(sin(t*3))}}};return o};
rodzaj('sillaClase',{es:'la silla',pl:'krzesło',w:.42,h:.9,d:.42,przod:1,bryla:q=>{const s=SILLAS[+(q.sil||'e0').slice(1)]||SILLAS[0],g=new THREE.Group(),b=brylaKrzesla(s.kol);b.scale.setScalar(s.s);g.add(b);return g}});

export function stworzRefugio(G){
  const {ja,npc,P,LUDZIE,zrob,rozglos,poznaj,doSiebie,lubGo,zapisz}=G,S=()=>G.S(),T=()=>S().dz*24+S().h,st=()=>S().ref??={k:[0,0,0,0,0],t:[0,0],w:{},pom:{}},teraz=()=>deszcz(S().dz,S().h),lad=()=>G.ladunek;
  const zaj={},mowil={},cz={},byl=[];let ht=0,moja=null;
  /* ---------- pora ---------- */
  /* 'chowaj' przed deszczem, 'oddaj' po nim, kiedy obeschnie, a następny nie idzie */
  function pora(){const {dz,h}=S(),d=deszcz(dz,h);if(d.pada>0)return'pada';if(d.idzie!=null&&d.idzie<PRZED)return'chowaj';const r=S().ref;return r&&(r.k.some(Boolean)||r.t.some(Boolean)||r.a)&&(d.po==null||d.po>.3)&&h>7.2&&h<20.3?'oddaj':null}
  /* czy ta osoba siedzi teraz w domu z powodu deszczu; kto ma daleko, wychodzi wcześniej, a raz podjętej decyzji nie zmienia */
  const schron={};
  function wDomu(id,C){const d=deszcz(C.dz,C.h);if(!C.proba&&(S().ref?.w?.[id]||G.zajety?.(id)))return false;if(C.proba)return d.pada>.1||d.idzie!=null&&d.idzie<.12;if(d.idzie==null||d.idzie>1.2){if(schron[id]&&!(d.po!=null&&d.po<.12))schron[id]=0;return!!schron[id]}if(schron[id]===d.od)return true;const q=npc[id],D=G.prog(id);if(!q||!D)return d.pada>.1;const t=min(1.05,odl(q,D)/(2.2*GODZ)*1.35+.10);if(d.pada>0||d.idzie<t){schron[id]=d.od;return true}return false}
  /* ---------- miejsca ---------- */
  const naMiejscu=i=>{const s=SILLAS[i];return{x:s.x-sin(s.k)*.62,z:s.z-cos(s.k)*.62,k:s.k}},/* na środku tablicy, a gdy stoi tam ktoś z grających, z boku */
    przedTab=n=>{const t=PIZARRAS()[n],m=u=>({x:t.x+sin(t.k)*.64+cos(t.k)*u,z:t.z+cos(t.k)*.64-sin(t.k)*u,k:t.k+PI});return[0,.62,-.62].map(m).find(o=>[ja,...Object.values(G.osoby)].every(q=>hypot((q.cx??q.x)-o.x,(q.cz??q.z)-o.z)>.62))||m(0)};
  const rzecz=i=>{const l=st().k[i];return l?lad().npc.rzecz(l):null};
  /* dokąd idzie ten, kto ma robotę w */
  /* miejsce pod dachem dla krzesła nr: własne, a gdy coś tam już stoi, najbliższe wolne */
  const pod=nr=>[nr,5,4,0,1,2,3].map(i=>DACH[i]).find((m,i)=>{if(i&&[0,1,2,3,4].some(k=>k!==nr&&DACH[k]===m&&!podDachemNr(k)))return false;return!lad().npc.naZiemi(m.x,m.z,.44).some(q=>q.id!==st().k[nr])})||DACH[nr],podDachemNr=k=>{const q=rzecz(k);return!!q&&podDachem(q)};
  function cel_(id,w){const nr=+w.j[1];if(w.j[0]==='a'){const a=st().a||0,c=przyPlaszczu(),d=progRosy();if(!c)return null;return a===1?w.do?{...c,nies:1}:{...d,nies:1}:w.do?d:{...c,zaj:zajA}}if(w.j[0]==='t')return{...przedTab(nr),zaj:zajecie(id,w)};const niesie=lad().npc.uNpc(id);if(niesie!=null)return w.do?{...naMiejscu(nr),nies:1}:{...pod(nr).st,nies:1};
    const q=rzecz(nr);if(!st().k[nr])return naMiejscu(nr);if(!q||q.m!=='z')return null;const n=npc[id],a=atan2(n.x-q.x,n.z-q.z);if(podDachem(q)){const s=DACH.map(d=>d.st).sort((a,b)=>odl(a,q)-odl(b,q))[0];return{...s,k:atan2(q.x-s.x,q.z-s.z)}}return{x:q.x+sin(a)*.62,z:q.z+cos(a)*.62,k:a+PI}}
  function zajecie(id,w){const n=+w.j[1],v=w.do?0:1,kl_=id+v;const z=zaj[kl_]??=robota(id,LUDZIE[id].i,v);z.p=()=>prog[n];return z}
  /* płaszcz wisi na końcu sznura; ciocia staje po jego stronie i bierze go oburącz */
  let plB=null;const plaszcz=()=>{const g=G.plaszcz();if(g&&!plB){g.updateWorldMatrix(true,false);const p=V().setFromMatrixPosition(g.matrixWorld),k=g.rotation.y;plB={r:g.parent,p:g.position.clone(),q:g.quaternion.clone(),s:g.scale.clone(),w:p,k:atan2(g.matrixWorld.elements[8],g.matrixWorld.elements[10])}}return g};
  const przyPlaszczu=()=>{if(!plaszcz())return null;const {w,k}=plB;return{x:w.x+sin(k)*.62,z:w.z+cos(k)*.62,k:k+PI}},progRosy=()=>{const d=W.DRZWI.rosa;return{x:d.x,z:d.z,k:d.k}};
  const zajA={cicho:1,v:['descolgar','zdejmować (z wieszaka, ze sznura)'],zd:['Tía Rosa está descolgando el abrigo.','Tía Rosa zdejmuje płaszcz ze sznura.'],k:[0,.95,.42],rz:{},r(t,u){const p=gl(0,.5,t%2.4);for(const q of [0,1])u.chwyt(q+1,(q?-1:1)*.13,mix(.55,.86,p)*u.h,.34*u.h);return{l:-1.6,p:-1.6,poch:.04,skok:.004*abs(sin(t*2))}}};
  const praceRosy=p=>{const q=npc.rosa,a=st().a||0;if(st().w.rosa||!q||q.stol||q.wDomu||!wolny('rosa')||!plaszcz())return false;return p==='chowaj'?a!==2:a!==0};
  /* ---------- gospodarz ---------- */
  const DZIECI={nico:1,trini:1,quique:1},CHETNI=['luis','nico','trini','quique','pedro','duende','ines','paco'];
  function wolny(id){const q=npc[id];if(!q||q.jest===false||q.iz||q.wDomu||q.siad||q.cel||q.lodz||G.cel(id)||G.rozm(id)||G.klasa(id)||lad().npc.uNpc(id)!=null)return false;if(q.mpr?.pilne&&(q.zaj||q.tr))return false;return id==='rosa'||odl(q,SILLAS[0])<(id==='luis'?130:DZIECI[id]?100:62)}
  function roboty(p,wsz){const s=st(),l=[];for(const n of [0,1])if(p==='chowaj'?!s.t[n]:s.t[n])l.push('t'+n);for(const i of SILLAS.keys()){const q=rzecz(i);if(p==='chowaj'?!s.k[i]&&!G.zajete(i)||q?.m==='z'&&!podDachem(q)&&odl(q,SILLAS[i])<60:q?.m==='z'&&odl(q,SILLAS[i])<70)l.push('k'+i)}return wsz?l:l.filter(j=>!Object.values(s.w).some(w=>w.j===j))}
  function doKlasy(i){const s=st(),l=s.k[i];if(l)lad().usunRzecz(l);s.k[i]=0}
  function host(dt){if((ht+=dt)<.35)return;const kr=ht;ht=0;const r=S().ref,p=pora();if(!p&&!r)return;const s=st();let zm=false;
    /* przed lekcją wszystko musi stać na miejscu, choćby ktoś zapomniał */
    if(p!=='pada'&&p!=='chowaj'&&(S().h>9.05&&S().h<13)&&(s.k.some(Boolean)||s.t.some(Boolean))){for(let i=0;i<SILLAS.length;i++)if(s.k[i])doKlasy(i);s.t=[0,0];s.w={};zm=true}
    /* krzesło odstawione przez kogoś przy swoim miejscu wskakuje na nie */
    for(let i=0;i<SILLAS.length;i++){const q=rzecz(i);if(s.k[i]&&!q){s.k[i]=0;zm=true}else if(q?.m==='z'&&p!=='chowaj'&&p!=='pada'&&odl(q,SILLAS[i])<1.6){doKlasy(i);zm=true}}
    for(const id in s.w){const w=s.w[id],q=npc[id],nies=lad().npc.uNpc(id),zle=!p||p==='pada'&&nies==null&&w.s==null||(p==='oddaj')!==!!w.do&&p!=='pada'||T()-w.od>1.6||G.cel(id)||!q||q.iz;
      if(zle){if(nies!=null)lad().npc.odloz(id);delete s.w[id];zm=true;continue}
      if(w.s!=null){if((T()-w.s)*GODZ>CZAS+.4){delete s.w[id];if(q.zaj?.cicho){q.zaj=null;q.mysl=0}zm=true}continue}
      const c=cel_(id,w);if(!c){delete s.w[id];zm=true;continue}const d=odl(q,c);/* ktoś zastawił drogę: sięga z miejsca, do którego doszedł */if(d<1.9)w.b=(w.b||0)+kr;if(d>(w.j==='a0'?.62:w.b>6?1.9:.46)||G.rozm(id)){w.t=0;continue}w.t=(w.t||0)+kr;const nr=+w.j[1];
      if(w.j==='a0'){const a=s.a||0;if(w.t<(a===1?.5:w.do?.6:1.3))continue;w.t=w.b=0;q.mysl=0;if(a!==1)s.a=1;else{s.a=w.do?0:2;delete s.w[id]}zm=true;continue}
      if(w.j[0]==='t'){if(q.zaj===zajecie(id,w)&&(q.zajS||0)>.45){s.t[nr]=w.do?0:1;w.s=+T().toFixed(4);zm=true}}
      else if(w.t<.7)continue;
      else if(nies==null){let l=s.k[nr];if(!l){const m=SILLAS[nr];l=s.k[nr]=lad().dodaj('sillaClase',{m:'z',x:+m.x.toFixed(2),z:+m.z.toFixed(2),y:+m.y.toFixed(2),k:+m.k.toFixed(2),sil:'e'+nr,dz:S().dz})}if(!lad().npc.wez(l,id,-1))delete s.w[id];w.t=w.b=0;zm=true}
      else{if(w.do){lad().npc.odloz(id);doKlasy(nr)}else{const m=pod(nr);lad().npc.odloz(id);const o=rzecz(nr);if(o)Object.assign(o,{x:+m.x.toFixed(2),z:+m.z.toFixed(2),y:+W.grunt(m.x,m.z,DACH_Y()+.4).toFixed(2),k:+m.k.toFixed(2)})}delete s.w[id];zm=true}}
    /* daleko od wszystkich grających nikt nie chodzi naprawdę: robota idzie w podobnym tempie, tylko nie widać rąk */
    const daleko=(o,r)=>[ja,...Object.values(G.osoby)].every(q=>hypot((q.cx??q.x)-o.x,(q.cz??q.z)-o.z)>r),robi=p==='chowaj'||p==='oddaj'&&(teraz().idzie??9)>PRZED;
    if(robi&&!G.lekcja()&&T()-(cz.k||0)>.09){cz.k=T();if(daleko(SILLAS[0],75)){const j=roboty(p,1)[0];if(j){const n=+j[1];if(j[0]==='t')s.t[n]=p==='chowaj'?1:0;else if(p==='oddaj')doKlasy(n);else{const m=pod(n),o={m:'z',x:+m.x.toFixed(2),z:+m.z.toFixed(2),y:+W.grunt(m.x,m.z,DACH_Y()+.4).toFixed(2),k:+m.k.toFixed(2),dz:S().dz},q=rzecz(n);if(q)Object.assign(q,o);else s.k[n]=lad().dodaj('sillaClase',{...o,sil:'e'+n})}for(const id in s.w)if(s.w[id].j===j)delete s.w[id];zm=true}}
      const a=s.a||0,a2=p==='chowaj'?2:0;if(a!==a2&&plaszcz()&&daleko(plB.w,75)&&daleko(npc.rosa,60)){s.a=a2;delete s.w.rosa;zm=true}}
    if(robi&&praceRosy(p)){s.w.rosa={j:'a0',od:+T().toFixed(3),...(p==='oddaj'?{do:1}:{})};npc.rosa.mysl=0;zm=true}
    if((p==='chowaj'||p==='oddaj')&&!G.lekcja()&&!(p==='oddaj'&&(teraz().idzie??9)<PRZED)){const l=roboty(p);if(l.length&&Object.keys(s.w).filter(i=>i!=='rosa').length<3){const kto=CHETNI.filter(id=>!s.w[id]&&wolny(id)).sort((a,b)=>odl(npc[a],SILLAS[0])-odl(npc[b],SILLAS[0]));
        const id=kto.includes('luis')?'luis':kto[0];if(id){const j=id==='luis'?l[0]:l.filter(j=>j[0]==='k')[0]||(kto.includes('luis')||s.w.luis||DZIECI[id]?null:l[0]);if(j){s.w[id]={j,od:+T().toFixed(3),...(p==='oddaj'?{do:1}:{})};npc[id].mysl=0;zm=true}}}
      if(p==='chowaj'&&!l.length&&!Object.keys(s.w).some(i=>i!=='rosa')&&s.pom){const pod=[0,1,2,3].every(i=>{const q=rzecz(i);return q&&podDachem(q)});if(pod){for(const k in s.pom)G.powiedz(+k,{ref:1});if(Object.keys(s.pom).length)zm=true;s.pom={}}}}
    if(zm)rozglos()}
  let yP=null;const DACH_Y=()=>yP??=W.ziemia(COBERTIZO.x,COBERTIZO.z);
  function regula(kto,d){const s=st(),p=pora();if(d.co==='silla'){const m=SILLAS[d.i];if(!m||p!=='chowaj'||s.k[d.i]||lad().nesie(kto)||G.zajete(d.i))return false;for(const id in s.w)if(s.w[id].j==='k'+d.i)delete s.w[id];const l=s.k[d.i]=lad().dodaj('sillaClase',{m:'z',x:+m.x.toFixed(2),z:+m.z.toFixed(2),y:+m.y.toFixed(2),k:+m.k.toFixed(2),sil:'e'+d.i,dz:S().dz});if(!lad().regula(kto,{co:'wez',id:l}))return false;s.pom[kto]=1;return true}
    if(d.co==='lona'){const v=d.v?1:0;if(!(d.n in s.t)||s.t[d.n]===v||(v?p!=='chowaj':p!=='oddaj'))return false;s.t[d.n]=v;for(const id in s.w)if(s.w[id].j==='t'+d.n)delete s.w[id];if(v)s.pom[kto]=1;return true}return false}
  /* ---------- obraz ---------- */
  const prog=[0,0],progB=[-1,-1],plotno=[];let krzesla=null;
  /* raz, za obrazem wczytywania: krzesła i płachty stają tam, gdzie wyznaczył je park (escuela.js) */
  function buduj(){if(krzesla||!SILLAS.length)return;
  krzesla=SILLAS.map((s,i)=>{const g=brylaKrzesla(s.kol);g.scale.setScalar(s.s);g.position.set(s.x,s.y,s.z);g.rotation.y=s.k;scena.add(g);const p=V(s.x,s.y+.5*s.s,s.z);cele.push({es:'la silla',pl:'krzesło',p,q:p,r:.34*s.s,dal:18,gdy:()=>g.visible});if(s.sied)s.sied.nie=()=>!g.visible;return g});
  const mat=new THREE.MeshStandardMaterial({color:0x8f9168,roughness:.95,side:THREE.DoubleSide});
  PIZARRAS().forEach((t,n)=>{const g=new THREE.Group();g.position.set(t.x,t.y,t.z);g.rotation.y=t.k;scena.add(g);const geo=new THREE.PlaneGeometry(1,1,NU,NV),m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;g.add(m);
    const rolka=new THREE.Mesh(new THREE.CylinderGeometry(1,1,SZ+.17,16).rotateZ(PI/2),mat);rolka.castShadow=true;rolka.position.set(0,YT+.03,-.008);g.add(rolka);
    /* trzy sznurki, którymi zwinięta płachta jest przywiązana do listwy */const sz=new THREE.MeshStandardMaterial({color:0xcbb283,roughness:1}),wiaz=[-.5,0,.5].map(x=>{const o=new THREE.Mesh(new THREE.TorusGeometry(.060,.006,6,18).rotateY(PI/2),sz);o.position.set(x,YT+.028,-.008);g.add(o);return o});
    const linki=[-1,1].map(()=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(.0055,.0055,1,6).translate(0,.5,0),sz);o.castShadow=true;g.add(o);return o});
    const p=V(0,DOL+WY*.55,.12).applyMatrix4(macierz(t.x,t.y,t.z,t.k));cele.push({es:'la lona',pl:'płachta, plandeka',p,q:p,r:.5,dal:24,gdy:()=>prog[n]>.6});const r=V(0,YT+.03,0).applyMatrix4(macierz(t.x,t.y,t.z,t.k));cele.push({es:'la lona',pl:'płachta, plandeka',p:r,q:r,r:.16,dal:14,gdy:()=>prog[n]<.1});plotno.push({g,geo,m,rolka,wiaz,linki,sr:p});uloz(n)})}
  zawczasu('refugio',buduj);
  function uloz(n){const o=plotno[n],p=prog[n],A=o.geo.attributes.position;o.m.visible=p>.004;if(o.m.visible){for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++)A.setXYZ(j*(NU+1)+i,...punkt(i/NU*2-1,j/NV,p,n));A.needsUpdate=true;o.geo.computeVertexNormals()}
    const r=mix(.056,.016,p);o.rolka.scale.set(1,r,r);for(const w of o.wiaz)w.visible=p<.02;o.linki.forEach((l,i)=>{l.visible=p>=1;if(l.visible){const e=i?1:-1,[x,y,z]=punkt(e*.94,1,1,n);napnij(l,V(x,y+.02,z),V(e*.665,.10,-.02))}})}
  /* płaszcz: na sznurze, na rękach cioci (przełożony w poprzek) albo w domu; wołane po ustawieniu postaci */
  let plA=0;function rysujPlaszcz(a){if(!a&&!plA)return;const g=plaszcz();if(!g)return;const q=npc.rosa;if(a!==plA){plA=a;g.wisi=a===0;if(a===1)scena.add(g);else{plB.r.add(g);g.position.copy(plB.p);g.quaternion.copy(plB.q);g.scale.copy(plB.s)}}
    g.visible=a===0||a===1&&!!q?.jest;if(a===1&&q){const h=q.h,s=sin(q.k),c=cos(q.k),C=q.b.chw;g.rotation.set(0,q.k,-PI/2,'YXZ');g.scale.set(.9,.72,.8);/* kołnierz po lewej, dół po prawej */g.position.set(q.x+s*.33*h+c*.33,q.y+.47*h,q.z+c*.33*h-s*.33);if(C)for(const i of [0,1]){C[i].p.set((i?-1:1)*.17*h/q.s,.42*h/q.s,.37*h/q.s);C[i].w=1}}}
  const pora_=()=>pora();let prT=0,prP=null;
  function tyk(dt){if(!krzesla){buduj();if(!krzesla)return}if((prT-=dt)<0){prT=.5;prP=pora_()}const s=S().ref;SILLAS.forEach((m,i)=>{const w=!s?.k[i],o=krzesla[i];if(!w){const q=lad().npc.rzecz(s.k[i]);const n=q?.m==='n'?npc[q.id]:null;byl[i]=q?.m==='z'?{x:q.x,z:q.z,k:q.k,t:0}:n?{x:n.x+sin(n.k)*.5,z:n.z+cos(n.k)*.5,k:n.k,t:0}:null}else if(byl[i]){/* odstawione obok swojego miejsca dosuwa się na nie */const b=byl[i],e=kl((b.t+=dt)/.5,0,1),p=e*e*(3-2*e),dx=b.x-m.x,dz=b.z-m.z;if(e>=1||hypot(dx,dz)>2.2){byl[i]=null;o.position.set(m.x,m.y,m.z);o.rotation.y=m.k}else{o.position.set(m.x+dx*(1-p),m.y,m.z+dz*(1-p));o.rotation.y=m.k+atan2(sin(b.k-m.k),cos(b.k-m.k))*(1-p)}}o.visible=w;if(m.prz)m.prz.r=w?m.prz.r0??m.prz.r:0});
    for(const n of [0,1]){const c=s?.t[n]?1:0,t=PIZARRAS()[n];if(prog[n]!==c)prog[n]=odl(ja,t)>60?c:c?min(1,prog[n]+dt/CZAS):max(0,prog[n]-dt/CZAS);if(prog[n]!==progB[n]){progB[n]=prog[n];uloz(n)}}
    if(moja){/* podchodzi krok, żeby dosięgnąć rąbka */const c=plotno[moja.n].sr,d=odl(ja,c);if((moja.t-=dt)<0||d>3)moja=null;else if(d>1.02&&!ja.idzie){const w=min(d-1.02,dt*1.9)/d;ja.x+=(c.x-ja.x)*w;ja.z+=(c.z-ja.z)*w}}}
  /* ---------- to, co mówią ---------- */
  const zn=(id,k,f)=>{const m=P.llu??={};if(m[id]===k)return null;return f?(m[id]=k,zapisz(),true):true},lubi=(l,id,d)=>l[(id.charCodeAt(0)+id.length+d)%l.length];
  /* zaczepka na dworze: raz przed deszczem, raz w deszczu, raz po nim */
  function wola(id){const d=teraz(),q=npc[id];if(!q||q.iz||q.wDomu)return null;const e=d.pada>.1?'w':d.idzie>0&&d.idzie<PRZED?'p':d.po!=null&&d.po<1.6?'k':null;if(!e)return null;const nr=Math.round((d.od??T()-d.po)/12)+e;if(!zn(id,nr))return null;const l=e==='p'?ANTES[id]:e==='w'?lubi(LLUEVE,id,S().dz):lubi(DESPUES,id,S().dz);if(!l)return null;zn(id,nr,1);poznaj(...NAZWY.lluvia,null,true);return l}
  return{host,regula,tyk,wDomu,wola,pora,/* ciocia ma jeszcze coś do zabrania ze sznura albo powieszenia */wzywa(){const p=pora(),a=S().ref?.a||0;return!!plaszcz()&&(p==='chowaj'&&a!==2||p==='oddaj'&&a>0)},test:{krzesla:()=>krzesla},stan:()=>({pora:pora(),d:teraz(),s:S().ref,prog}),pracuje:id=>!!S().ref?.w?.[id],
    lapy(id){if(id==='rosa')rysujPlaszcz(S().ref?.a||0)},
    plan(id,C){if(C.proba)return null;const w=S().ref?.w?.[id];if(!w)return null;const c=cel_(id,w);return c?{x:c.x,z:c.z,k:c.k,...(c.zaj?{zaj:c.zaj}:{}),pilne:1,dokl:1,v:c.nies?1.7:2.1}:null},
    wiesc(){const l=['luis','pedro','nico','trini'].filter(id=>npc[id]?.jest!==false&&!npc[id]?.iz&&odl(npc[id],ja)<18).sort((a,b)=>odl(npc[a],ja)-odl(npc[b],ja));lubGo('luis',.6);for(const id of l.slice(0,1)){if(id!=='luis')lubGo(id,.4);setTimeout(()=>G.rzuca(id,...GRACIAS[id],true),400)}},
    /* łapy grającej osoby na rąbku płachty */
    dlonie(){if(!moja||ja.ap)return null;const t=PIZARRAS()[moja.n],M=macierz(t.x,t.y,t.z,t.k),q=u=>V(...punkt(u,1,prog[moja.n],moja.n)).applyMatrix4(M);return[q(-.34),q(.34)]},
    oferty(daje,patrzy,of,wn){if(wn||odl(ja,SILLAS[0])>9)return;const p=prP;if(p!=='chowaj'&&p!=='oddaj')return;const s=st();
      if(!lad().mam()){if(p==='chowaj')SILLAS.forEach((m,i)=>{if(s.k[i]||G.zajete(i))return;daje(patrzy(m.x,m.y+.45*m.s,m.z,2.6,.5,[.4,.45,.34])*1.06+.05,()=>of(...NAZWY.silla,'Llévala debajo del tejado',()=>{G.stuk();poznaj(...NAZWY.silla,null,true);if(!mowil.dach){mowil.dach=1;doSiebie('El lavadero tiene tejado.')}zrob('ref',{co:'silla',i})}))});
        for(const n of [0,1]){const v=p==='chowaj'?1:0;if(!!s.t[n]===!!v||moja)continue;const o=plotno[n].sr;daje(patrzy(o.x,o.y+.1,o.z,2.7,.62,[.7,.55,.3])*1.08,()=>of(...NAZWY.lona,v?'Baja la lona':'Recoge la lona',()=>{poznaj(...NAZWY.lona,null,true);moja={n,t:CZAS+.2};G.szelest();zrob('ref',{co:'lona',n,v})}))}}},
    opcje(id){const d=teraz(),p=pora(),l=[];if(d.idzie!=null&&d.idzie<PRZED+3||d.po!=null&&d.po<3)l.push({es:'¿Va a llover?',pl:'Będzie padać?',f:()=>{poznaj(...NAZWY.lluvia,null,true);G.mow(id,...(d.pada>0?RESP.ya:d.idzie==null?RESP.despues:d.idzie<PRZED?ANTES[id]&&!mowil[id+S().dz]?(mowil[id+S().dz]=1,ANTES[id]):RESP.pronto:RESP.lejos))}});
      if(p==='chowaj'&&(id==='luis'||S().ref?.w?.[id])&&odl(npc[id],SILLAS[0])<40)l.push({es:'¿Te ayudo con las sillas?',pl:'Pomóc ci z krzesłami?',f:()=>G.mow(id,...(roboty('chowaj').some(j=>j[0]==='k')?AYUDA.si:AYUDA.ya))});return l},
    /* odpowiedź na zwykłe pytanie o pogodę (pytania.js) */
    pogoda(){const d=teraz();return d.pada>0?RESP.ya[0]:d.idzie==null?null:d.idzie<PRZED?RESP.pronto[0]:d.idzie<PRZED+3?RESP.lejos[0]:null},
    ustaw(){if(G.gosc())return;const r=S().ref;if(r)for(const id in r.w)delete r.w[id]}}}
