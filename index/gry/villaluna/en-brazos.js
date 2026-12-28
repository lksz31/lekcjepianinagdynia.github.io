/* Zwierzęta na rękach. Krótkie kliknięcie głaszcze (widać łapę na grzbiecie), dłuższe przytrzymanie podnosi, kliknięcie ziemi stawia z powrotem.
   Kto co niesie, jest we wspólnym stanie: S.brz = {g3: numer osoby}; litera to rodzaj (g kot, k kura, e jeż, v krowa i owca – tylko do głaskania), liczba – które z kolei.
   Każdy rodzaj daje: jest(i), poz(i) → {x,y,z,k}, grz(i) – jak wysoko ma grzbiet, imie(i) → [es,pl,czy żeńskie], glask(i,od) – głaskane, widzą to wszyscy,
   poglaskane(i) – co z tego ma ten, kto głaszcze, a gdy da się je nieść: nies(i,M) – trzymane w miejscu M, pusc(i,p) – postawione w p, zdanie(i). czekaj(i): ktoś podchodzi, więc oswojone zwierzę przystaje. */
import * as X from './silnik.js';
import * as W from './swiat.js';
const {THREE,V,mix,gl,kl}=X,{sin,cos,hypot,min,max,abs,atan2,PI}=Math;
/* jak się je trzyma: d – przed sobą, h – w dół od oczu, k – obrót, r – rozstaw dłoni, u – dłonie względem środka zwierzęcia.
   Kota (g dorosły, m kociak) przytula się do piersi: leży z głową wyżej, przy lewym barku; lewe przedramię podtrzymuje go od spodu, a prawa łapa
   obejmuje z przodu. b – przesunięcie w lewo, rx – uniesiona głowa, rz – brzuch zwrócony do piersi; l, q – dłonie [w lewo, w górę, w przód] od kota, E – łokcie */
const CHWYT={g:{d:.28,b:.03,h:.41,k:1.42,rx:-.50,rz:.06,r:.10,u:-.045,l:[-.07,-.075,-.035],q:[-.02,.005,.085],E:[[.42,-.56,.04],[-.36,-.56,.12]]},m:{d:.25,b:.02,h:.33,k:1.25,rx:-.50,rz:.04,r:.055,u:-.035,l:[-.035,-.045,-.02],q:[-.035,.0,.06],E:[[.36,-.54,.04],[-.34,-.56,.10]]},k:{d:.42,h:.42,k:1.45,r:.115,u:-.03},p:{d:.36,h:.35,k:1.2,r:.05,u:-.03},e:{d:.38,h:.37,k:1.3,r:.085,u:-.05}},GT=2.9;
export function stworzBrazos({ja,S,nr,P,osoby,npc,LUDZIE,kam,zrob,powiedz,gosc,DZ,poznaj,kartka,ladunek,razem,zagadaj,mow,zapisz,rodz,uzyj,celuj,wewn,otwarte}){
  /* krowy i owce z pastwiska: podchodzi się i głaszcze po boku */
  const bydlo=()=>Object.values(npc).filter(q=>q.pasie),owca=q=>q.h<1.4;
  rodz={...rodz,v:{jest:i=>!!bydlo()[i],poz:i=>bydlo()[i],bl:i=>owca(bydlo()[i])?1.15:1.35,grz:i=>bydlo()[i].h*.62,imie:i=>owca(bydlo()[i])?['la oveja','owca',1]:['la vaca','krowa',1],poglaskane:i=>owca(bydlo()[i])?poznaj('la lana','wełna',['La lana está llena de sol.','Wełna jest pełna słońca.'],true):poznaj('masticar','żuć, przeżuwać',['La vaca sigue masticando. Le parece bien.','Krowa dalej żuje. Nie ma nic przeciwko.'],true)}};
  const wpisy=()=>Object.entries(S()?.brz||{}),rozb=k=>[rodz[k[0]],+k.slice(1),k],moj=()=>wpisy().find(([k,o])=>o===nr()&&!wolne[k])?.[0]||null,sty=k=>{const [r,i]=rozb(k);return CHWYT[r.styl?.(i)||k[0]]};
  const trzym={},wolne={};let cisza=0,gla=null,nis=0;const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_c=V(),UP=V(0,1,0);
  /* ---------- zasady (gospodarz) ---------- */
  function regula(kto,d){const b=S().brz??={};if(typeof d.kl==='string'&&!/^[gkevb]\d{1,3}$/.test(d.kl))return false;
    if(d.co==='wez'){if(!d.kl||/^[vb]/.test(d.kl)||b[d.kl]!==undefined||Object.values(b).includes(kto)||ladunek.nesie(kto))return false;b[d.kl]=kto;return true}
    if(d.co==='glask'&&d.kl){powiedz('*',{brz:{gl:d.kl,od:kto}});return false}
    if(d.co==='pusc'){const e=Object.entries(b).find(([,k])=>k===kto);if(!e||![d.x,d.y,d.z,d.k].every(Number.isFinite))return false;delete b[e[0]];powiedz('*',{brz:{kl:e[0],x:d.x,y:d.y,z:d.z,k:d.k,dm:d.dm?1:0,u:d.u?1:0}});return true}return false}
  function wiesc(d){const [r,i,k]=rozb(d.gl||d.kl);if(!r?.jest(i))return;if(d.gl)return r.glask?.(i,d.od);delete trzym[k];wolne[k]=.8;postaw(r,i,d)}
  /* w domu, na wieży i w jaskini zwierzę czeka, aż nikt nie patrzy, i samo wraca do siebie; na dworze idzie pieszo */
  const postaw=(r,i,d)=>r.pusc(i,{...d,dm:d.dm||abs(d.y-W.ziemia(d.x,d.z))>.9});
  /* ---------- gdzie wypadają ręce ---------- */
  function przedSoba(k){const c=sty(k),s=sin(ja.k),o=cos(ja.k),wa=kam.aspect<1,D=c.d*(wa?c.l?1.14:1.08:1),b=(c.b||0)-(wa&&c.l?.055:0);return{x:kam.position.x+s*D+o*b,y:kam.position.y-c.h-(wa&&!c.l?.07:0)-nis+(c.l?.03:.10)*kl(-ja.g,-.3,.8)+sin(ja.krok*2)*.007,z:kam.position.z+o*D-s*b,k:ja.k+c.k,rx:c.rx||0,rz:c.rz||0}}
  /* kot leży na piersi, inne zwierzęta na dłoniach przed sobą */const DO=(c,q)=>c.l?[.24*q.h+.14,.46*q.h]:[.24*q.h+.07,.45*q.h];
  function przedKims(k,q){const c=sty(k),[z,h]=DO(c,q);return{x:q.x+sin(q.k)*z,y:q.y+h,z:q.z+cos(q.k)*z,k:q.k+c.k,rx:(c.rx||0)*.8,rz:(c.rz||0)*.8}}
  function tyk(dt){nis+=((otwarte()?.16:0)-nis)*(1-Math.exp(-dt*6));for(const k in wolne)if((wolne[k]-=dt)<=0)delete wolne[k];
    for(const k in trzym)if(S().brz?.[k]===undefined){/* ktoś wyszedł z gry: zwierzę zostaje tam, gdzie było */const [r,i]=rozb(k),m=trzym[k].m;delete trzym[k];if(m)postaw(r,i,{x:m.x,z:m.z,y:W.grunt(m.x,m.z,m.y),k:m.k})}
    for(const [k,kto] of wpisy()){const [r,i]=rozb(k);if(wolne[k]||!r?.jest(i))continue;const moje=kto===nr(),q=moje?null:osoby[kto];if(!moje&&!q)continue;const p=r.poz(i),t=trzym[k]??={t:0,od:{x:p.x,y:p.y+r.grz(i)*.5,z:p.z},kto};t.t+=dt;const m=q?przedKims(k,q):przedSoba(k),f=gl(0,.42,t.t);if(f<1){m.x=mix(t.od.x,m.x,f);m.y=mix(t.od.y,m.y,f)+.10*sin(f*PI);m.z=mix(t.od.z,m.z,f);m.rx=(m.rx||0)*f;m.rz=(m.rz||0)*f}m.chowa=moje?ja.ap||ja.jask:!!q.wj||q.jest===false;m.t=t.t;m.kto=kto;t.m=m;r.nies(i,m)}
    cisza-=dt;const k=moj();if(k&&cisza<=0){const [r,i]=rozb(k);if(ja.jask||ja.lezy||ja.siedzi||ja.lot||ja.plyn||ja.drab||ja.woz||ja.korba||ja.lina||ja.scenka||r.ucieka?.(i,trzym[k]?.t||0)){cisza=1.2;pusc(null,1)}}
    if(gla){const [r,i]=rozb(gla.kl);gla.t+=dt;if(gla.t>GT||!r.jest(i)||gla.t>.7&&hypot(ja.vx||0,ja.vz||0)>.9||otwarte()||ja.ap)gla=null}}
  /* tam, gdzie się klika, a gdy to za daleko – tuż przed sobą */
  const tuz=()=>ladunek.miejsce()||ladunek.miejsce(null);
  function pusc(p,samo){const k=moj();if(!k)return false;p??=tuz()||{x:ja.x+sin(ja.k)*.5,z:ja.z+cos(ja.k)*.5,y:ja.y};gla=null;zrob('brz',{co:'pusc',x:+p.x.toFixed(2),y:+p.y.toFixed(2),z:+p.z.toFixed(2),k:+(ja.k+(samo?0:sty(k).k)).toFixed(2),...(wewn()?{dm:1}:{}),...(samo?{u:1}:{})});return true}
  /* podejść na długość ręki; zwierzę tymczasem mogło się ruszyć, więc parę razy poprawia się drogę */
  function dojdz(k,zas,f,n=0){const [r,i]=rozb(k);if(!r?.jest(i))return;const p=r.poz(i),d=hypot(p.x-ja.x,p.z-ja.z);if(d<=zas+.30)return f(r,i,k);if(n>3)return;r.czekaj?.(i);const [es,pl]=r.imie(i);uzyj({es,pl,czyn:'',c:[p.x,p.z,zas],f:()=>dojdz(k,zas,f,n+1)})}
  function wez(r,i,k){if(moj()||ladunek.mam())return;const nie=r.niechce?.(i);if(nie)return nie();gla=null;DZ.wez();zrob('brz',{co:'wez',kl:k});poznaj('en brazos','na rękach',r.zdanie(i),true);P.brz=1;zapisz()}
  const glaszcz=k=>{const [r,i]=rozb(k);if(moj()===k)return pogl(r,i,k);dojdz(k,r.bl?.(i)||1.05,pogl)};
  function pogl(r,i,k){gla={kl:k,t:0};zrob('brz',{co:'glask',kl:k});r.poglaskane(i);if(r.nies&&!P.brz&&!P.brzP){/* raz: podpowiedź, że można też podnieść */P.brzP=1;zapisz();setTimeout(()=>kartka('Mantén pulsado y lo coges en brazos.'),4200)}}
  const e_=()=>gla?gl(0,.5,gla.t)*gl(GT,GT-.55,gla.t):0;
  return{regula,wiesc,tyk,mam:moj,glaszcz,pusc,wez:k=>wez(...rozb(k)),
    /* przytrzymanie: zwierzę pod palcem w chwili dotknięcia albo teraz (bo mogło zrobić krok) */
    pod(x,y){return moj()||ladunek.mam()?null:celuj(x,y)?.brz||null},
    chwyc(x,y,k){k=this.pod(x,y)||(!moj()&&!ladunek.mam()?k:null);if(!k||/^[vb]/.test(k))return false;dojdz(k,1.30,wez);return true},
    /* głaszcząc, pochyla się i patrzy na zwierzę */
    wychyl(){const u=e_();if(!u||moj()===gla.kl)return;const [r,i]=rozb(gla.kl),p=r.poz(i),g=r.grz(i),a=p.x-ja.x,b=p.z-ja.z,d=hypot(a,b)||1,l=min(.75,max(0,d-(gla.kl[0]==='v'?owca(p)?.95:1.40:.60)))*u,y=max(p.y+g+.40,ja.y+.45);kam.position.x+=a/d*l;kam.position.z+=b/d*l;kam.position.y=mix(kam.position.y,min(kam.position.y,y),u);_m.lookAt(kam.position,_c.set(p.x,p.y+g*.8,p.z),UP);kam.quaternion.slerp(_q.setFromRotationMatrix(_m),u*.92)},
    /* dłonie osoby patrzącej własnymi oczami: [lewa, prawa], obrót */
    dlonie(){if(ja.ap||ja.jask)return null;const k=moj(),u=e_(),s=sin(ja.k),o=cos(ja.k),ruch=(p,g,l)=>{const f=gla.t*3.1,a=cos(f)*l;return V(p.x-sin(p.k)*a,p.y+g+.022+.018*max(0,sin(f)),p.z-cos(p.k)*a)};
      if(k){const m=trzym[k]?.m;if(!m)return null;const c=sty(k),od=([a,b,c])=>V(m.x+o*a+s*c,m.y+b,m.z-s*a+o*c);if(c.l){/* kot przytulony: lewa pod spodem, prawa obejmuje, a przy głaskaniu wędruje po grzbiecie */const l=od(c.l),q=od(c.q),p0=kam.position,E=c.E.map(([a,b,d])=>V(p0.x+o*a+s*d,p0.y+b,p0.z-s*a+o*d)),gl_=u&&gla.kl===k;if(gl_){const f=sin(gla.t*3.1)*.5+.5,x=c===CHWYT.g?-.10+.15*f:-.05+.08*f;q.lerp(od([x,(c===CHWYT.g?.125:.085)+.55*x,.015]),u)}return{p:Object.assign([l,q],{E}),k:ja.k,ch:['cuna',gl_&&u>.4?'gora':'abrazo']}}
        const l=V(m.x+o*c.r-s*.03,m.y+c.u,m.z-s*c.r-o*.03),q=V(m.x-o*c.r-s*.03,m.y+c.u-.01,m.z+s*c.r-o*.03);if(u&&gla.kl===k){/* prawa głaszcze od swojej strony, lewa podtrzymuje */const h=ruch(m,sty(k)===CHWYT.g?.085:.07,.05);h.x-=o*.045;h.z+=s*.045;q.lerp(h,u);l.lerp(_c.set(m.x+o*.05,m.y+c.u-.01,m.z-s*.05),u*.6)}return{p:[l,q],k:ja.k,ch:['bok',u>.4&&gla.kl===k?'gora':'bok']}}
      if(u<.12)return null;const [r,i]=rozb(gla.kl),p=r.poz(i),h=r.grz(i),a=atan2(p.x-ja.x,p.z-ja.z),q=ruch(p,h,gla.kl[0]==='v'?.16:h>.17?.09:.05);if(h<.13){/* przy maluchu dłoń zostaje z boku, żeby go było widać */q.x-=sin(a)*.075;q.z-=cos(a)*.075;q.y+=.01}if(gla.kl[0]==='v'){/* po boku, od strony, z której się stoi */const b=.30*bydlo()[i].h;q.x-=sin(a)*b;q.z-=cos(a)*b}const e=kam.matrixWorld.elements;return{p:[_c.set(kam.position.x-e[0]*.34+e[8]*.35,kam.position.y-.9,kam.position.z-e[2]*.34+e[10]*.35).clone(),q],k:a,ch:['gora','gora']}},
    /* figury innych osób naprawdę trzymają (po rusz) */
    lapy(i,q){const e=wpisy().find(([,k])=>k===i);if(!e||q.jest===false||wolne[e[0]])return;const C=q.b.chw,c=sty(e[0]);if(!C)return;const [z,h]=DO(c,q);for(const j of [0,1]){if(c.l){const a=j?c.q:c.l;C[j].p.set(a[0]/q.s,(h+a[1])/q.s,(z+a[2])/q.s)}else C[j].p.set((j?-1:1)*(c.r+.01)/q.s,(h+c.u)/q.s,(z-.02)/q.s);C[j].w=1}},
    oferty(daje,patrzy,of){const k=moj();
      if(!k){for(const [i,q] of bydlo().entries()){if(hypot(q.x-ja.x,q.z-ja.z)>5)continue;const s=patrzy(q.x,q.y+q.h*.5,q.z,3.4,.5,[q.h*.4,q.h*.45,q.h*.42]);const [es,pl]=rodz.v.imie(i);daje(s,()=>Object.assign(of(es,pl,'Acaríciala',()=>glaszcz('v'+i)),{brz:'v'+i}))}return}
      const [r,i]=rozb(k),[es,pl,f]=r.imie(i),m=trzym[k]?.m;for(const id in LUDZIE){const q=npc[id];if(!q||!q.jest||q.lodz||!razem(q))continue;const s=patrzy(q.x,q.y+q.h*.6,q.z,3.2,.6,[q.h*.45,q.h*.35,.55]);patrzy.p=[q.x,q.y+q.h*.12,q.z];daje(s,()=>Object.assign(of(LUDZIE[id].i,LUDZIE[id].pl,'Hablar',()=>zagadaj(id)),{gada:id}))}
      if(m&&!gla)daje(patrzy(m.x,m.y+.02,m.z,2,.13,[.05,.08,.11])*1.1,()=>Object.assign(of(es,pl,f?'Acaríciala':'Acarícialo',()=>glaszcz(k)),{cicho:1}));
      /* podpis znika po chwili, żeby nie zasłaniał zwierzęcia */const cicho=(trzym[k]?.t||0)>6?1:0,p=tuz();if(p){patrzy.p=hypot(p.x-ja.x,p.z-ja.z)>1.3?[p.x,p.y+.12,p.z]:null;daje(.3,()=>Object.assign(of(es,pl,f?'Déjala aquí':'Déjalo aquí',()=>pusc(tuz())),{cicho}))}},
    /* „zobacz, kogo niosę”: odpowiada ten, kto zna to zwierzę */
    opcje(id){const k=moj();if(!k)return[];const [r,i]=rozb(k),o=r.mowi?.(i,id);return o?[{es:'Mira a quién traigo.',pl:'Zobacz, kogo niosę.',f:()=>mow(id,...o)}]:[]},
    odeszla(i){const b=S().brz||{};for(const k in b)if(b[k]===i)delete b[k]},ustaw(){if(!gosc())S().brz={}},stan:()=>({brz:S().brz,gla:gla&&{...gla},m:Object.fromEntries(Object.entries(trzym).map(([k,t])=>[k,t.m]))})}}
export const SLOWA_BRAZOS=()=>[['en brazos','na rękach'],['las plumas','pióra'],['la pelusa','puch, meszek'],['masticar','żuć, przeżuwać'],['la lana','wełna'],['pinchar','kłuć'],['fiarse','ufać, zaufać']];
