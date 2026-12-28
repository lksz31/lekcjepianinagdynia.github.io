/* Pranie na sznurach. W dniu prania rano kosz z mokrymi rzeczami stoi przy drzwiach; Carmen albo María niesie go pod sznur i wiesza wszystko po kolei.
   Po południu zdejmuje, składa na pół i jeszcze raz na pół, układa w koszu i zanosi do domu. Co jest czyimś ubraniem, trafia na niego:
   fartuch wkłada się od razu przy sznurze, koszulkę i sukienkę dzieci mają na sobie od następnego ranka do kolejnego prania.
   Klamerki zostają na sznurze. Stoi tu: słupy i sznur przy młynie (era.js: pranie), przed pralnią nad jeziorem (zapasy.js: pralnia), w ogrodzie cioci (obejscia.js: rosa_), kosz pod sznurem albo obok drzwi. */
import {graj} from './nagrania.js';
import * as X from './silnik.js';
import * as W from './swiat.js';
import {kij,obrecz} from './obejscia.js';
import {ZAJECIA} from './zajecia.js';
import {SZNURY,RZECZY,PRANIE} from './colada-dane.js';
import {deszczDnia} from './lluvia.js';
const {THREE,V,daj,grupa,klocek,walec,kl,mix,scena}=X,{sin,cos,PI,abs,max,min,hypot,atan2,sqrt}=Math;
const gl=u=>{u=kl(u,0,1);return u*u*(3-2*u)},kat=(a,b)=>atan2(sin(a-b),cos(a-b)),_v=V(),_w=V();
/* sznur wieszają teraz naprawdę, więc znika losowe zajęcie z jedną szmatką */
ZAJECIA.carmen=ZAJECIA.carmen.filter(z=>z.m!=='ml_sznur');ZAJECIA.rosa=ZAJECIA.rosa.filter(z=>z.m!=='rosa2');

/* ---------- krój: u −1…1 w poprzek, v 0…1 z góry na dół ---------- */
const KROJ={plachta:()=>1,koszula:v=>v<.26?1:v<.34?.66:.62,fartuch:v=>v<.30?.56:1,rura:v=>v<.2?.80:.90+.10*v,sukienka:v=>.62+.38*v,skarpety:()=>1};
const RURA={rura:1,sukienka:1};
function plaska(it,u,v,o){const f=KROJ[it.kroj](v);if(RURA[it.kroj]){const a=abs(u),s=u<0?-1:1;return o.set((a<=.5?2*a:2-2*a)*s*it.w/2*f,-it.h*v-(v<.01&&a<.22?.03:0),a>.5?-.007:.007)}return o.set(u*it.w/2*f,-it.h*v-(it.kroj==='koszula'&&v<.01&&abs(u)<.3?.035:0),0)}
/* ubranie na ciele, w jednostkach postaci: korpus to jajo o środku na .33 */
function naCiele(it,u,v,o){const a=it.kroj==='fartuch'?u*KROJ.fartuch(v)*1.18:u*PI,y=mix(.472,it.kroj==='fartuch'?.115:it.kroj==='rura'?.16:.075,v),q=y>.33?sqrt(max(0,1-((y-.33)/.245)**2)):1,c=.030+(it.kroj==='sukienka'?.10*v**1.4:it.kroj==='fartuch'?.030*v:.012*v)+.007*sin(a*9)*v;return o.set(sin(a)*(.27*q+c),y,cos(a)*(.235*q+c)+(q<.95?.012:0))}
const NU=16,NV=12;
function tkanina(it){const g=new THREE.BufferGeometry(),n=(NU+1)*(NV+1),kol=new Float32Array(n*3),ix=[],a=new THREE.Color(it.k),b=new THREE.Color(it.pas??it.k);
  for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const w=j*(NU+1)+i,p=it.wzor?it.wzor(i/NU*2-1,j/NV):0,c=p?b:a;c.toArray(kol,w*3);if(i<NU&&j<NV&&!(it.kroj==='skarpety'&&(i===7||i===8)))ix.push(w,w+NU+1,w+1,w+1,w+NU+1,w+NU+2)}
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new THREE.BufferAttribute(kol,3));g.setIndex(ix);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:THREE.DoubleSide}));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;
  /* zagięcia: na przemian dół do góry i prawa strona na lewą, aż pakunek mieści się w koszu */
  it.zg=[];let W_=it.w,H_=it.h;while(W_>.36||H_>.36){if(H_>.36){H_/=2;it.zg.push(['y',-H_])}if(W_>.36){W_/=2;it.zg.push(['x',-it.w/2+W_])}}it.W1=W_;it.H1=H_;return m}
const KOSZ=()=>grupa(()=>{for(let i=0;i<8;i++)daj('kolor',obrecz(.185+i*.006,.013,26).rotateX(PI/2),0,.014+i*.026,0,0,0,0,i%2?0xc09a5c:0xa87a44);daj('kolor',obrecz(.236,.015,28).rotateX(PI/2),0,.215,0,0,0,0,0xb98a52);for(let i=0;i<22;i++){const a=i/22*2*PI;kij(sin(a)*.183,0,cos(a)*.183,sin(a)*.232,.215,cos(a)*.232,.0055,0xc8a468,'kolor')}daj('kolor',walec(.182,.180,.012,24),0,.007,0,0,0,0,0x9a7040);for(const e of [-1,1])daj('kolor',obrecz(.050,.010,12,PI),e*.238,.215,0,PI/2,0,0,0xa87a44)});

export function stworzColada(G){
  const {npc,ja,P,LUDZIE,zapisz,mow,doSiebie,lubGo,poznaj,zrob}=G,S=()=>G.S(),L_={},_i=new THREE.Matrix4();let T=0;
  /* szelest tkaniny (i trzask klamerki), słychać go tylko z bliska */
  const szel=(o,klam)=>{const g=1-hypot(o.x-ja.x,o.z-ja.z)/10;if(g<=0)return;graj('szelest',.05*g,{v:.8,dl:.5});if(klam)graj('noz',.08*g,{v:1.3})};
  const dzien=()=>S().dz-(S().h<5?1:0),/* przed deszczem zbiera się pranie wcześniej, tak żeby zdążyć je złożyć */wcz=(L,dz=dzien())=>min(L.o.wiecz,max(L.o.rano+2.4,(deszczDnia(dz)?.od??1e9)-dz*24-2.1)),pierze=(L,dz)=>dz>0&&(dz+L.o.od)%2===0,HD=L=>{const h=S().h;return h<5?h+24:h};
  function zbuduj(id){const s=SZNURY[id],o=PRANIE[id];if(!s||!o||!npc[o.kto])return null;const d=V().subVectors(s.b,s.a),dl=hypot(d.x,d.z);d.set(d.x/dl,0,d.z/dl);
    const L={id,o,a:s.a,b:s.b,dl,d,n:V(-d.z,0,d.x),ry:atan2(-d.z,d.x),st:'',i:0,t:0,sch:0,it:[],y:t=>mix(s.a.y,s.b.y,t)-sin(PI*kl(t,0,1))*s.zw,kosz:KOSZ(),kp:V(),kk:0};scena.add(L.kosz);
    L.it=RZECZY[id].map((r,i)=>{const it={...r,nr:i,L,s:1,z:0,gdzie:'dom',xc:r.x};it.m=tkanina(it);scena.add(it.m);return it});L.sr=V((s.a.x+s.b.x)/2,0,(s.a.z+s.b.z)/2);
    const kl_=grupa(()=>{for(const it of L.it)for(const e of [-1,1]){const x=it.xc+e*it.w*.40*(it.kroj==='rura'?.8:it.kroj==='sukienka'?.62:it.kroj==='fartuch'?.56:1);daj('drewno',klocek(.015,.066,.021),s.a.x+d.x*x,L.y(x/dl)+.008,s.a.z+d.z*x,L.ry,0,0,0xd8b47c)}});scena.add(kl_);
    const st=x=>({x:s.a.x+d.x*x+L.n.x*.64,z:s.a.z+d.z*x+L.n.z*.64,k:L.ry+PI});L.stoj=st;L.xk=dl/2;L.pod=V(s.a.x+d.x*L.xk+L.n.x*.20,0,s.a.z+d.z*L.xk+L.n.z*.20);L.pod.y=W.grunt(L.pod.x,L.pod.z);
    const n=LUDZIE[o.kto],r=t=>({poch:.03+.30*L.sch+.015*sin(t*1.7),kuca:.13*L.sch,skok:.022*abs(sin(L.kr*9))*L.id_,kol:.05*sin(L.kr*9)*L.id_,obr:.03*sin(t*.9)});L.kr=0;L.id_=0;
    L.zT={cicho:1,v:['tender','rozwieszać (pranie)'],zd:[`${n.i} está tendiendo la ropa.`,`${n.i} rozwiesza pranie.`],k:[0,.95,.42],rz:{},r};L.zR={cicho:1,v:['doblar','składać'],zd:[`${n.i} está doblando la ropa.`,`${n.i} składa pranie.`],k:[0,.85,.42],rz:{},r};L.zK={cicho:1,v:['coger','brać, chwytać'],zd:[`${n.i} está cogiendo la cesta.`,`${n.i} bierze kosz.`],k:[0,.55,.45],rz:{},r};L.rob={v:['llevar','nosić, nieść'],zd:[`${n.i} lleva la cesta de la ropa.`,`${n.i} niesie kosz z praniem.`]};return L}
  /* ---------- kształt tkaniny ---------- */
  const zagiecia=(it,f)=>{let x0=-it.w/2,x1=it.w/2,y0=-it.h,cx=0,xr=x1,nr=0;const K=it.zg.length;it.zg.forEach(([o,c],k)=>{const a=gl(kl(f*K-k,0,1));if(o==='x'){if(a<1&&a>0||a<=0&&xr===x1)xr=x1;if(a>=1){xr=c;nr=k+1}x1=mix(x1,c,a)}else y0=mix(y0,c,a)});return{cx:(x0+x1)/2,H:-y0,x0,x1,xr,nr}};
  function zloz(it,p,f){const K=it.zg.length;let gr=.004;for(let k=0;k<K;k++){const a=gl(kl(f*K-k,0,1)),[o,c]=it.zg[k];if(a>0){const co=cos(PI*a),si=sin(PI*a);if(o==='y'){if(p.y<c){const d=c-p.y;p.y=c-d*co;p.z=p.z*co+d*si+gr*a}}else if(p.x>c){const d=p.x-c;p.x=c+d*co;p.z=p.z*co+d*si+gr*a}}gr*=1.9}return p}
  const fazy=it=>({e1:gl((it.s-.10)/.15),f:kl((it.s-.25)/.45,0,1),e2:gl((it.s-.80)/.19)});
  /* gdzie trzyma się rzecz: przed piersią tej osoby */
  function piers(it){const o=it.os,B=it.pB??={o:V(),k:0};if(!o)return B;if(o.b?.m){const u=o.h/o.s;o.b.m.updateMatrixWorld();B.o.set(0,mix(.66,.60,it.s)*u,.40*u).applyMatrix4(o.b.m.matrixWorld);B.k=o.k}else{B.o.set(o.x+sin(o.k)*.66,o.y+(o.oczy||1.25)-.30,o.z+cos(o.k)*.66);B.k=o.k}return B}
  /* punkt tkaniny w świecie */
  function punkt(it,p,F,R,t){const L=it.L,q=it.F,B=q.B;const X0=p.x,Y0=p.y;zloz(it,p,F.f);let x=0,y=0,z=0;
    if(F.e1<1){const xx=it.xc+X0,g=(-Y0)/it.h,s=(sin(t*1.25+it.nr*1.9+X0*4.2-g*1.7)*.030+sin(t*.47+it.nr)*.022)*g*q.w+.012*sin(X0*17+it.nr*2)*g;x=L.a.x+L.d.x*xx+L.n.x*(p.z+s);y=L.y(xx/L.dl)+Y0-.004;z=L.a.z+L.d.z*xx+L.n.z*(p.z+s)}
    if(F.e1>0){const c=cos(B.k+PI),n=sin(B.k+PI),a=p.x-R.cx,ch=B.o.x+c*a+n*p.z,cy=B.o.y+p.y,cz=B.o.z-n*a+c*p.z;x=mix(x,ch,F.e1);y=mix(y,cy,F.e1);z=mix(z,cz,F.e1)}
    if(F.e2>0){const c=cos(L.kk),n=sin(L.kk),a=p.x-R.cx,b=-(p.y+R.H/2),Y=L.kp.y+.030+q.wys+p.z*.6;x=mix(x,L.kp.x+c*a+n*b,F.e2);y=mix(y,Y,F.e2)+.05*sin(PI*F.e2);z=mix(z,L.kp.z-n*a+c*b,F.e2)}
    return p.set(x,y,z)}
  const naCialo=(it,o)=>{const q=npc[it.nosi];return q?.b?.m?o.applyMatrix4(q.b.m.matrixWorld):o};
  function rysuj(it,t,wiatr=1){const F=fazy(it),R=zagiecia(it,F.f),P_=it.m.geometry.attributes.position;it.F={B:piers(it),w:wiatr,wys:it.warstwa??0};it.R=R;const z=it.z>0?gl(it.z/1.3):0;if(z>0)npc[it.nosi]?.b.m.updateMatrixWorld();
    for(let j=0,n=0;j<=NV;j++)for(let i=0;i<=NU;i++,n++){const u=i/NU*2-1,v=j/NV;punkt(it,plaska(it,u,v,_v),F,R,t);if(z>0){naCialo(it,naCiele(it,u,v,_w));_v.lerp(_w,z)}P_.setXYZ(n,_v.x,_v.y,_v.z)}P_.needsUpdate=true;it.m.geometry.computeVertexNormals()}
  /* rzecz na właścicielu: siatka jedzie razem z ciałem, nic już nie trzeba liczyć */
  function zaloz(it){const q=npc[it.nosi];if(!q?.b?.m)return;const P_=it.m.geometry.attributes.position;for(let j=0,n=0;j<=NV;j++)for(let i=0;i<=NU;i++,n++){naCiele(it,i/NU*2-1,j/NV,_v);P_.setXYZ(n,_v.x,_v.y,_v.z)}P_.needsUpdate=true;it.m.geometry.computeVertexNormals();q.b.m.add(it.m);it.m.userData.ubior=1;it.m.visible=true;it.m.material.color.setScalar(1);it.gdzie='cialo';
    if(it.kroj==='fartuch'&&!it.tas){it.tas=grupa(()=>{const t=new THREE.TorusGeometry(.285,.011,6,40);t.scale(1,.88,1.6);t.rotateX(PI/2);daj('kolor',t,0,.375,.004,0,0,0,it.pas??it.k);for(const e of [-1,1]){const p=new THREE.TorusGeometry(.030,.009,6,14);p.scale(1.3,.8,1);daj('kolor',p,e*.040,.378,-.262,0,0,e*.35,it.pas??it.k);kij(e*.008,.37,-.262,e*.045,.27,-.285,.009,it.pas??it.k,'kolor',.012)}});it.tas.userData.ubior=1;q.b.m.add(it.tas)}if(it.tas)it.tas.visible=true}
  function zdejmij(it){if(it.gdzie==='cialo'){scena.add(it.m);it.m.position.set(0,0,0)}if(it.tas)it.tas.visible=false;it.z=0;it.gdzie='kosz'}
  const wKoszu=it=>{if(it.gdzie==='cialo')zdejmij(it);it.gdzie='kosz';it.s=1;it.z=0},naSznur=it=>{if(it.gdzie==='cialo')zdejmij(it);it.gdzie='sznur';it.s=0;it.z=0;it.os=null};
  function warstwy(L){let y=0;for(const it of [...L.it].reverse())if(it.gdzie==='kosz'){it.warstwa=y;y+=.026}}
  const drzwi=L=>L.dr??=(()=>{const d=W.DRZWI[L.o.dom],s=L.o.bok,x=d.x+cos(d.k)*s-sin(d.k)*L.o.cof,z=d.z-sin(d.k)*s-cos(d.k)*L.o.cof;return{x,z,y:W.grunt(x,z),k:d.k,st:{x:x+sin(d.k)*.60,z:z+cos(d.k)*.60,k:d.k+PI}}})();
  function postaw(L,co){const d=drzwi(L);if(co==='drzwi'){L.kp.set(d.x,d.y,d.z);L.kk=d.k}else{L.kp.copy(L.pod);L.kk=L.ry}L.rk=0}
  /* co widać o tej godzinie, kiedy nikt tego nie widział z bliska */
  function zGodziny(L){const h=HD(L),o=L.o,pr=pierze(L,dzien());L.t=0;L.i=0;L.sch=0;L.px=null;const ub=()=>{for(const it of L.it){if(it.nosi){if(it.gdzie!=='cialo')zaloz(it)}else{it.gdzie='dom';it.m.visible=false}}};
    if(!pr||h>=21.6){L.st='dom';ub();return}
    if(h<o.rano+.35){L.st='rano';for(const it of L.it)wKoszu(it);postaw(L,'drzwi')}
    else if(h<wcz(L)+.35){L.st='wisi';for(const it of L.it)zabrane(L,it.nr)?wKoszu(it):naSznur(it);postaw(L,'pod')}
    else{L.st='prog';for(const it of L.it)if(it.nosi===o.kto){if(it.gdzie!=='cialo')zaloz(it)}else wKoszu(it);postaw(L,'drzwi')}
    warstwy(L);for(const it of L.it)it.nowe=1}
  const zabrane=(L,i)=>{const s=S().ropa;return s&&s.dz===dzien()?s.l[L.id+i]:undefined};
  const _q=V();
  function chwyc(q,i,k,p,dt){const C=q.b.chw[i-1],b=(q.kcP??={})[i]??={k:null,t:0,f:V(),n:-9};_q.copy(p).applyMatrix4(_i);if(b.k!==k||T-b.n>.25){b.f.copy(C.w>.05||T-b.n<.25&&b.k?b.l||_q:q.b.dlon(i,-.6,V()));b.k=k;b.t=0}b.n=T;b.t+=dt;C.p.copy(b.f).lerp(_q,gl(b.t/.34));(b.l??=V()).copy(C.p);C.w=max(C.w,gl(b.t/.12+.4))}
  /* ---------- przebieg ---------- */
  const W_TOKU={bierzR:1,niesieR:1,stawiaR:1,wiesza:1,zbiera:1,bierzW:1,niesieW:1,stawiaW:1};
  function tykL(L,dt){const q=npc[L.o.kto],h=HD(L),od=min(hypot(L.sr.x-ja.x,L.sr.z-ja.z),L.kosz.visible?hypot(L.kp.x-ja.x,L.kp.z-ja.z):1e9),blisko=od<62&&!ja.jask,wid=od<130&&!ja.jask,dz=dzien(),t=X.czas.value;L.wid=blisko;L.kto=q;
    if(!L.st||L.dz!==dz||!blisko){const kl_=[dz,h<L.o.rano+.35?0:h<wcz(L,dz)+.35?1:h<21.6?2:3].join();if(L.kl!==kl_||!L.st||L.bylo){if(L.dz!==dz&&L.st&&blisko&&od<22&&h<7){/* rano czeka, aż nikt nie patrzy */}else{L.kl=kl_;L.dz=dz;L.bylo=0;zGodziny(L)}}}
    if(blisko)L.bylo=W_TOKU[L.st]?1:0;if(L.st==='prog'&&h>21.6&&od>16)zGodziny(L);
    const pr=pierze(L,dz),jest=q&&q.jest&&!q.iz&&!q.wDomu,roz=G.rozm(L.o.kto),bl=c=>hypot(q.x-c.x,q.z-c.z)<.52&&!q.tr,stoi=c=>q.zaj===L.zK&&(q.zajS||0)>.4&&hypot(q.x-c.x,q.z-c.z)<.10&&abs(kat(q.k,c.k))<.25,d=drzwi(L);L.R={};let sch=0,ide=0;
    if(blisko&&jest&&pr&&!G.cel(L.o.kto)){const st=L.st;
      if(st==='rano'&&h>=L.o.rano&&h<L.o.rano+3)nowy(L,'bierzR');
      else if(st==='wisi'&&h>=wcz(L)&&h<wcz(L)+2.4)nowy(L,'zbiera');
      else if(st==='bierzR'||st==='bierzW'){const c=st==='bierzR'?d.st:L.stoj(L.xk);if(!roz&&(stoi(c)||L.t>0))L.t+=dt;L.rk=gl((L.t-.7)/.9);sch=gl(L.t/.6)*(1-gl((L.t-.8)/.8));if(L.t>1.7)nowy(L,st==='bierzR'?'niesieR':'niesieW')}
      else if(st==='niesieR'||st==='niesieW'){L.rk=1;if(bl(st==='niesieR'?L.stoj(L.xk):d.st))nowy(L,st==='niesieR'?'stawiaR':'stawiaW')}
      else if(st==='stawiaR'||st==='stawiaW'){const c=st==='stawiaR'?L.stoj(L.xk):d.st;if(!roz&&(stoi(c)||L.t>0))L.t+=dt;L.rk=1-gl((L.t-.1)/.9);sch=gl(L.t/.7)*(1-gl((L.t-1.0)/.6));if(L.t>1.6){if(st==='stawiaR'){L.i=0;L.px=L.xk;nowy(L,'wiesza')}else nowy(L,'prog')}}
      else if(st==='wiesza'||st==='zbiera'){const w=st==='wiesza',l=w?L.it:[...L.it].reverse();let it=l[L.i];
        while(it&&(w?it.gdzie==='sznur':it.gdzie==='kosz'&&!it.wTrakcie||it.gdzie==='cialo'))it=l[++L.i];L.akt=it;L.px??=L.xk;
        if(!it){L.akt=null;const cx=L.xk-L.px;if(abs(cx)>.02){L.px+=kl(cx,-dt*.85,dt*.85);ide=1}else nowy(L,w?'wisi':'bierzW')}
        else{it.os=q;const doK=w?it.s>.74:it.s>=.74&&!(it.nosi===L.o.kto),cel=doK?L.xk:it.xc,cx=cel-L.px;if(abs(cx)>.02){L.px+=kl(cx,-dt*.85,dt*.85);ide=1}
          const m=L.stoj(L.px),naM=q.zaj===(w?L.zT:L.zR)&&(q.zajS||0)>.4&&hypot(q.x-m.x,q.z-m.z)<.3&&abs(kat(q.k,m.k))<.5,wM=abs(cx)<=.03;
          if(naM&&!roz){if(w){if(it.gdzie==='kosz'){it.gdzie='rece';it.wTrakcie=1}const s0=it.s;if(it.s>.75||it.s<=.72){if(wM)it.s=max(0,it.s-dt/6.4)}else it.s=max(.70,it.s-dt/6.4);if(s0>=.25&&it.s<.25)szel(q,1);if(it.s<=0){naSznur(it);it.wTrakcie=0;L.i++}}
            else{if(it.gdzie==='sznur'){it.gdzie='rece';it.wTrakcie=1;szel(q,1)}if(it.nosi===L.o.kto){if(it.s<.25){if(wM)it.s=min(.25,it.s+dt/7)}else{it.z+=dt;if(it.z>3.1){it.wTrakcie=0;zaloz(it);L.i++}}}
              else{const s0=it.s;if(it.s<.74){if(wM)it.s=min(.74,it.s+dt/7)}else if(wM)it.s=min(1,it.s+dt/6);if(s0<.42&&it.s>=.42)szel(q);if(it.s>=1){wKoszu(it);it.wTrakcie=0;warstwy(L);L.i++}}}}
          if(it.s>.80)sch=gl((it.s-.80)/.12);else if(w&&it.gdzie==='kosz')sch=1;L.zR.v=it.z>0?['ponerse','zakładać (ubranie)']:it.s<.22?['recoger','zbierać']:['doblar','składać'];const n=LUDZIE[L.o.kto].i;L.zR.zd=it.z>0?[`${n} se está poniendo el delantal.`,`${n} zakłada fartuch.`]:it.s<.22?[`${n} está recogiendo la ropa.`,`${n} zdejmuje pranie ze sznura.`]:[`${n} está doblando la ropa.`,`${n} składa pranie.`]}}}
    L.sch=mix(L.sch,sch,1-Math.exp(-dt*7));L.id_=mix(L.id_,ide,1-Math.exp(-dt*9));L.kr+=dt*(ide?1:.0);
    /* rzeczy zdjęte przez graczy */for(const it of L.it){const z=zabrane(L,it.nr);if(z!==undefined&&it.gdzie==='sznur'&&L.st==='wisi'){const o=z===G.moj()?ja:G.ludzie().find(p=>p.nr===z);if(o&&blisko){it.gdzie='rece';it.gr=o;it.os=o;szel(o,1)}else wKoszu(it)}
      if(it.gr){it.os=it.gr;it.s=min(1,it.s+dt/4.2);if(it.s>=1){it.gr=null;wKoszu(it);warstwy(L)}}}
    L.kosz.visible=wid&&L.st!=='dom';for(const it of L.it)if(it.gdzie!=='cialo'){it.m.visible=wid&&it.gdzie!=='dom';const mokre=pr?1-gl((h-L.o.rano-.3)/3):0;it.m.material.color.setScalar(1-.30*mokre)}
    L.t_=t;L.od=od}
  function nowy(L,st){L.st=st;L.t=0;if(st==='zbiera'||st==='wiesza'){L.i=0;L.px=L.xk}{const q=npc[L.o.kto];if(q&&st!=='wisi'&&st!=='prog'){q.mysl=0;if(st==='niesieR'||st==='niesieW')q.zaj=null}}if(st==='wisi'||st==='prog'){const q=npc[L.o.kto];if(q){q.mysl=0;if(q.zaj===L.zT||q.zaj===L.zR||q.zaj===L.zK)q.zaj=null}postaw(L,st==='wisi'?'pod':'drzwi');L.rk=0}}
  /* wołane po ustawieniu postaci: kosz, tkanina i dłonie */
  function lapy(dt){for(const id in L_){const L=L_[id],q=L.kto;if(!L.kosz.visible){continue}const st=L.st,t=L.t_;
      if(L.wid&&q?.b&&q.jest){q.b.m.updateMatrixWorld();_i.copy(q.b.m.matrixWorld).invert()}
      const zR=st==='bierzR'||st==='stawiaW'||st==='rano'||st==='prog',G0=zR?drzwi(L):null,k0=G0?G0.k:L.ry;
      if(W_TOKU[st]&&st!=='wiesza'&&st!=='zbiera'&&q){const u=q.h/q.s,e=L.rk||0;_v.set(0,.37*u,.425*u).applyMatrix4(q.b.m.matrixWorld);const p0=G0?_w.set(G0.x,G0.y,G0.z):_w.copy(L.pod);L.kp.copy(p0).lerp(_v,e);L.kk=k0+kat(q.k+PI,k0)*e;
        if(e>0||L.t>.1)for(const i of [1,2]){_v.set((i>1?-1:1),0,0).transformDirection(q.b.m.matrixWorld);chwyc(q,i,'kosz',_w.copy(L.kp).addScaledVector(_v,.245).add(V(0,.225,0)),dt)}if(!q.zaj)q.robi=L.rob;else L.zK.zd=st[0]==='b'?[`${LUDZIE[L.o.kto].i} está cogiendo la cesta.`,`${LUDZIE[L.o.kto].i} bierze kosz.`]:[`${LUDZIE[L.o.kto].i} está dejando la cesta en el suelo.`,`${LUDZIE[L.o.kto].i} stawia kosz na ziemi.`]}
      L.kosz.position.copy(L.kp);L.kosz.rotation.y=L.kk;const rusza=W_TOKU[st];
      for(const it of L.it){if(it.gdzie==='cialo'||it.gdzie==='dom')continue;const wR=it.gdzie==='rece';if(it.gdzie==='sznur'){if(L.od>38&&!it.nowe)continue;/* z daleka tkanina liczy się co drugą klatkę: jej ruch jest wolny, a połowa rzeczy wypada raz w jednej, raz w drugiej */if(L.od>11&&!it.nowe&&(it.nr+(it.kl=(it.kl||0)+1))%2)continue;rysuj(it,t,kl((42-L.od)/14,.25,1))}else if(wR||rusza||it.nowe||it.w0!==it.warstwa){rysuj(it,t);it.w0=it.warstwa}it.nowe=0;
        if(wR&&!it.gr&&it===L.akt&&q){const R=it.R,F=fazy(it),rog=(x,y)=>punkt(it,V(x,y,0),F,R,t);if(it.z>0){const c=it.z<1.2?.35:.40;for(const i of [1,2])chwyc(q,i,it.z<1.2?'wkl':'wiaz',naCialo(it,V((i>1?-1:1)*(it.z<1.2?.27:.25+.02*sin(it.z*9)),c,it.z<1.2?.12:-.10)),dt)}
          else if(it.s>.78){const y=-R.H/2;chwyc(q,1,'kl',rog(R.x0+.02,y),dt);chwyc(q,2,'kp',rog(R.x1-.02,y),dt)}else{const sz=it.w/2*(it.s<.24?KROJ[it.kroj](0):1);chwyc(q,1,'rl',rog(-sz+.015,-.012),dt);chwyc(q,2,'rp'+R.nr,rog((R.nr?R.xr:sz)-.015,-.012),dt)}}}
      if(L.akt&&L.akt.gdzie==='kosz'&&st==='wiesza'&&q&&L.sch>.3){for(const i of [1,2]){_v.set(i>1?-1:1,0,0).transformDirection(q.b.m.matrixWorld);chwyc(q,i,'wez',_w.copy(L.kp).addScaledVector(_v,.12).add(V(0,.10,0)),dt)}}}}
  /* ---------- kto tam idzie ---------- */
  function plan(id,C){for(const k in L_){const L=L_[k],o=L.o;if(o.kto!==id)continue;const dz=C.dz-(C.h<5?1:0),h=C.h;if(!pierze(L,dz))return null;const w=C.proba?0:L.wid,st=L.st,wi=wcz(L,dz);
      if(!w){if(h>=o.rano&&h<o.rano+.5)return{...L.stoj(L.xk),pilne:1,dokl:1,zaj:L.zT};if(h>=wi&&h<wi+.6)return{...L.stoj(L.xk),pilne:1,dokl:1,zaj:L.zR};return null}
      if(st==='bierzR'||st==='niesieW'||st==='stawiaW')return{...drzwi(L).st,pilne:1,dokl:1,...(st==='niesieW'?{v:1.25}:{zaj:L.zK})};if(st==='rano'&&h>=o.rano-.15&&h<o.rano+3)return{...drzwi(L).st,pilne:1,dokl:1};
      if(st==='niesieR'||st==='stawiaR'||st==='bierzW')return{...L.stoj(L.xk),pilne:1,dokl:1,v:1.25,...(st==='niesieR'?{}:{zaj:L.zK})};if(st==='wisi'&&h>=wi-.15&&h<wi+2.4)return{...L.stoj(L.xk),pilne:1,dokl:1};
      if(st==='wiesza'||st==='zbiera')return{...L.stoj(L.px??L.xk),pilne:1,dokl:1,zaj:st==='wiesza'?L.zT:L.zR};return null}return null}
  /* ---------- gracz: zdejmuje suche rzeczy ---------- */
  const suche=L=>HD(L)>min(L.o.rano+3,wcz(L)),srodek=it=>V(it.L.a.x+it.L.d.x*it.xc,it.L.y(it.xc/it.L.dl)-it.h*.45,it.L.a.z+it.L.d.z*it.xc);
  function regula(kto,d){const L=L_[d.l],it=L?.it[d.i];if(!it&&!(RZECZY[d.l]?.[d.i]))return false;let s=S().ropa;if(!s||s.dz!==dzien())s=S().ropa={dz:dzien(),l:{}};if(s.l[d.l+d.i]!==undefined)return false;s.l[d.l+d.i]=kto;return true}
  function zbierz(L,it){poznaj(it.es,it.pl,null,true);zrob('ropa',{l:L.id,i:it.nr});const py=P.col??={};py[L.id]=S().dz;zapisz();const q=npc[L.o.kto];if(q?.jest&&!q.iz&&hypot(q.x-ja.x,q.z-ja.z)<9&&py['d'+L.id]!==S().dz&&!G.rozm(L.o.kto)){py['d'+L.id]=S().dz;zapisz();lubGo(L.o.kto,.5);G.rzuca(L.o.kto,...L.o.dzieki,true)}}
  const api={stan:()=>L_,lapy,plan,regula,/* ktoś właśnie zbiera albo rozwiesza: tego się nie przerywa */zajeta:id=>Object.values(L_).some(L=>L.o.kto===id&&L.wid&&W_TOKU[L.st]),
    tyk(dt){T+=dt;for(const id in SZNURY){const L=L_[id]??=zbuduj(id);if(L)tykL(L,dt);else delete L_[id]}},
    /* łapy gracza, gdy sam składa */dlonie(){if(ja.ap)return null;for(const id in L_)for(const it of L_[id].it)if(it.gr===ja&&it.F&&it.s<.95){const F=fazy(it),R=it.R,t=L_[id].t_,rog=(x,y)=>punkt(it,V(x,y,0),F,R,t),sz=it.w/2*(it.s<.24?KROJ[it.kroj](0):1);return[rog((R.nr?R.x0:-sz)+.02,-.02),rog((R.nr?R.xr:sz)-.02,-.02)]}return null},
    oferty(daje,patrzy,of,wn){if(wn)return;for(const id in L_){const L=L_[id];if(L.st!=='wisi'||L.od>12)continue;for(const it of L.it)if(it.gdzie==='sznur'){const p=srodek(it);daje(patrzy(p.x,p.y,p.z,2.6,.34,[.42,.36,it.w*.5]),()=>suche(L)?of(it.es,it.pl,it.cz[0],()=>zbierz(L,it)):of(it.es,it.pl,it.cz[1],()=>{poznaj(it.es,it.pl,null,true);doSiebie(it.cz[2]);szel(ja)}))}}},
    opcje(id){for(const k in L_){const L=L_[k];if(L.o.kto!==id||!pierze(L,dzien()))continue;const py=P.col??={},h=S().h,o=[];if(h>L.o.rano&&h<wcz(L)+1.5&&py['p'+k]!==S().dz)o.push({es:'¿Te ayudo con la ropa?',pl:'Pomóc ci z praniem?',f:()=>{py['p'+k]=S().dz;zapisz();poznaj('la colada','pranie (rzeczy do prania)',null,true);mow(id,...(suche(L)?L.o.suche:L.o.mokre))}});
        if(py[k]===S().dz&&py['d'+k]!==S().dz)o.push({es:'He recogido tu ropa.',pl:'Twoje pranie jest już zdjęte ze sznura.',f:()=>{py['d'+k]=S().dz;zapisz();lubGo(id,.5);mow(id,...L.o.dzieki)}});return o}return[]},
    cele(){const l=[],e=(es,pl,p,r,o)=>l.push({es,pl,p,q:p,r,...o});for(const id in L_){const L=L_[id];if(L.od>40)continue;if(L.kosz.visible)e('la cesta','kosz',V(L.kp.x,L.kp.y+.14,L.kp.z),.22,{dal:22});const it=L.it.find(i=>i.gdzie==='sznur');if(it)e('la pinza','klamerka do bielizny',V(L.a.x+L.d.x*(it.xc-it.w*.4),L.y(it.xc/L.dl)+.02,L.a.z+L.d.z*(it.xc-it.w*.4)),.05,{drobne:1,dal:9});
        for(const it of L.it)if(it.gdzie==='sznur'||it.gdzie==='rece'&&it.s<.3)e(it.es,it.pl,srodek(it),.24,{dal:26})}
      for(const id in L_)for(const it of L_[id].it)if(it.gdzie==='cialo'){const q=npc[it.nosi];if(q?.jest&&hypot(q.x-ja.x,q.z-ja.z)<16){const p=V(.10,.27,.30).applyMatrix4(q.b.m.matrixWorld);e(it.es,it.pl,p,.14,{zyje:1,dal:14})}}return l}};
  return api}
export const SLOWA_PRANIA=()=>[...Object.values(RZECZY).flat().map(r=>[r.es,r.pl]),['la cesta','kosz'],['la colada','pranie (rzeczy do prania)'],['doblar','składać'],['recoger','zbierać'],['ponerse','zakładać (ubranie)'],['llevar','nosić, nieść']];
