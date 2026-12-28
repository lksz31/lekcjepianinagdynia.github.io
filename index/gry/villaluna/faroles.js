/* Lampy we wsi są naftowe i żadna nie zapala się sama. Latarnie na placu i przy schodach pod górę zapala Zorro długą żerdzią, a o jedenastej
   gasi co drugą, bo nafta jest droga; reszta dopala się przed świtem. Marina zapala lampę na molo i na schodach, kiedy idzie na noc do latarni
   morskiej, a gasi je rano w drodze powrotnej. Lampę przy drzwiach zapala ten, kto wraca do domu; starcza jej nafty na jakieś cztery godziny.
   Osoby grające mogą zapalić każdą lampę, do której sięgną.
   Stan prowadzi gospodarz gry: S.far.z[nazwa] = godzina (liczona od początku gry), o której lampa zgaśnie; S.far.r[nazwa] = noc, w której ktoś już się nią zajął. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {RYTM} from './goscina.js';
import {DOMY} from './izby.js';
import {kij} from './obejscia.js';
const {THREE,V,daj,grupa,walec,toczony,scena,kl,gl,FAR,PAL}=X,{sin,cos,PI,abs,min,max,hypot,atan2,exp,floor}=Math;
const los=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
const kat=(a,b)=>atan2(sin(b-a),cos(b-a)),obr=(a,b,k)=>a+kat(a,b)*k;
/* w domu młynarzy lampę zapala ten z dorosłych, kto pierwszy wraca */
const DOROSLI={benito:['carmen','benito'],nuria:['nuria','salva']},T0=.55,T1=2.0,T2=2.7;
const ZAP=['encender','zapalać'],GAS=['apagar','gasić'];
export function stworzFaroles(G){
  const {npc,ja,P,LUDZIE,zrob,DZ,poznaj,doSiebie,rzuca,lubGo,mow,zapisz}=G,S=()=>G.S(),st=()=>{const s=S();const f=s.far??={};f.z??={};f.r??={};return f};
  const H=()=>S().dz*24+S().h,noc=()=>S().h<12?S().dz-1:S().dz,T=()=>H()-noc()*24;
  let gotowe=0,poprz=-1,odst=0;const kije={};
  /* ---------- kto i kiedy ---------- */
  function opisz(){if(gotowe===FAR.length&&FAR.every(p=>p.op))return;for(const p of FAR){if(p.op)continue;p.op=1;p.kto_=p.kto?[p.kto]:[];
      if(p.rodz==='dom'){let naj=null,nd=4.5;for(const id in DOMY){const d=DOMY[id].prog;if(!d||!LUDZIE[id])continue;const o=hypot(d.x-p.x,d.z-p.z);if(o<nd){nd=o;naj=id}}p.kto=naj;p.kto_=naj?DOROSLI[naj]||[naj]:[];p.n=naj?'d_'+naj:p.id}else p.n=p.id;
      if(p.rodz==='plac'){/* staje się od strony placu, a przy tylnej parze: od środka drogi */const c=p.z<-18?[0,p.z]:[0,0],d=hypot(c[0]-p.x,c[1]-p.z);p.st=V(p.x+(c[0]-p.x)/d*.95,0,p.z+(c[1]-p.z)/d*.95);p.lp=+p.id.slice(4)}
      if(p.st&&p.rodz!=='sufit')p.st.y=W.grunt(p.st.x,p.st.z,p.st.y+.4)}gotowe=FAR.length}
  /* godziny liczone od północy przed wieczorem: 19 to wieczór, 31 to siódma rano */
  function pora(p,n=noc()){switch(p.rodz){
      case'plac':return{on:19+[0,1,2,3,4,5].indexOf(KOLEJ.indexOf(p.lp))*.13,off:p.lp%2?30.1+los(p.n,n)*.5:22.95,gasi:p.lp%2===0,dl:1.1};
      case'schody':return{on:16.85,off:30.95,gasi:1,dl:1.6,poz:2.4};
      case'molo':return{on:16.75,off:31.2,gasi:1,dl:1.2,poz:2.6};
      case'dom':{if(!p.kto)return null;const w=min(...p.kto_.map(i=>{const r=RYTM[i]?.wr??20;return r<12?r+24:r})),on=max(19.2,w-.2);return{on,off:on+3.8+los(p.n,n)*1.4,dl:.9,doma:1}}
      case'zewn':return p.kto==='rosa'?{on:19.7,off:24.3+los(n)*.6,dl:.8}:null;
      case'sufit':return p.kto==='rosa'?{on:19.4,off:22.7,dl:.5,gasi:1}:null}return null}
  const KOLEJ=[1,0,2,3,5,4];
  /* czy trzeba teraz do niej podejść: 1 zapalić, -1 zgasić */
  function trzeba(p){const c=pora(p);if(!c)return 0;const f=st(),t=T(),z=f.z[p.n];if(!z)return f.r[p.n]!==noc()&&t>=c.on-.12&&t<min(c.off,c.on+3.2)?1:0;return c.gasi&&H()>=z-.12?-1:0}
  const wlacz=(p,n,kto)=>{const c=pora(p,n),f=st();f.z[p.n]=+(c&&T()<c.off-.3?n*24+c.off:min(H()+4,(n+1)*24+7)).toFixed(2);f.r[p.n]=n;if(kto!==undefined)(f.k??={})[p.n]=[n,kto]},gas=(p,n)=>{const f=st();delete f.z[p.n];f.r[p.n]=n};
  /* co jest zapalone o tej godzinie, gdy nikt nie patrzył: po wczytaniu gry, po śnie */
  function zGodziny(){opisz();const f=st(),n=noc(),t=T(),h=H();for(const p of FAR){const c=pora(p),z=f.z[p.n];if(z&&h>=z)delete f.z[p.n];if(!c)continue;if(!f.z[p.n]&&f.r[p.n]!==n&&t>=c.on+.25&&t<c.off)wlacz(p,n)}}
  function regula(kto,d){const p=FAR.find(q=>q.n===d.i);if(!p||!p.op)return false;if(d.v&&!st().z[p.n])wlacz(p,noc(),kto);else if(!d.v&&st().z[p.n])gas(p,noc());else return false;return true}
  function host(dt){if((odst+=dt)<.4)return;odst=0;const h=H(),f=st(),n=noc(),t=T();if(poprz<0||abs(h-poprz)>.3){poprz=h;const b=JSON.stringify(f);zGodziny();if(JSON.stringify(f)!==b)G.rozglos();return}poprz=h;let zm=0;
    for(const p of FAR){const c=pora(p),z=f.z[p.n],daleko=!G.ludzie().some(o=>hypot(o.x-p.x,o.z-p.z)<(p.rodz==='sufit'?0:32)&&abs((o.y??p.y)-p.y)<14);
      if(z){if(h>=z+(c?.gasi?(daleko?.5:c.poz||1.3):0)){delete f.z[p.n];zm=1}continue}
      if(c&&f.r[p.n]!==n&&t>=c.on+c.dl&&t<c.off&&daleko&&(!c.doma||p.kto_.some(i=>npc[i]?.iz))){wlacz(p,n);zm=1}}
    if(zm)G.rozglos()}
  /* ---------- zapalanie z bliska ---------- */
  const moje={};const lampyOsoby=id=>{const k=FAR.length;if(moje[id]?.k!==k)moje[id]={k,l:FAR.filter(p=>p.kto_?.includes(id)&&p.st)};return moje[id].l};
  const mozna=(id,q)=>!q.siad&&!(q.lt>0)&&!q.pasie&&!q.stol&&!G.rozm(id)&&!G.cel(id)&&(!q.iz||q.iz.s==='okna'&&!q.iz.e);
  function tyk(id,q,dt){if(!FAR.length||!gotowe)return null;const a=q.farA;
    if(!a){if(!q.jest||!mozna(id,q)||(q.farT=(q.farT||0)-dt)>0)return null;q.farT=.15;for(const p of lampyOsoby(id)){const w=p.rodz==='sufit',d=hypot(q.x-p.st.x,q.z-p.st.z);if(d>(w?2.4:1.55)||!w&&abs(q.y-p.st.y)>1.1||w&&!G.wDomuCioci(q))continue;const co=trzeba(p);if(!co||p.lok===co+':'+noc())continue;q.farA={p,co,t:0,w,sz:0};q.farK=q.k;return tyk(id,q,dt)}return null}
    const p=a.p;
    if(!a.t&&!a.w){/* jeszcze kilka kroków, żeby żerdź sięgnęła */const u=p.st.x-q.x,v=p.st.z-q.z,d=hypot(u,v);a.sz+=dt;if(d>.10&&a.sz<3){const s=min(d,1.1*dt);q.x+=u/d*s;q.z+=v/d*s;q.k=obr(q.k,atan2(u,v),1-exp(-dt*7));q.y+=(W.grunt(q.x,q.z,q.y+.15)-q.y)*(1-exp(-dt*12));q.krok+=s*2.73/q.h;return{v:.8}}}
    if(!a.t&&trzeba(p)!==a.co){q.farA=null;return null}
    q.k=obr(q.k,atan2(p.tip.x-q.x,p.tip.z-q.z),1-exp(-dt*7));if(abs(kat(q.k,atan2(p.tip.x-q.x,p.tip.z-q.z)))<.35||a.t)a.t+=dt;q.robi={v:a.co>0?ZAP:GAS,zd:a.co>0?[`${LUDZIE[id].i} está encendiendo ${p.rodz==='plac'?'una farola':'una lámpara'}.`,`${LUDZIE[id].i} zapala ${p.rodz==='plac'?'latarnię':'lampę'}.`]:[`${LUDZIE[id].i} está apagando ${p.rodz==='plac'?'una farola':'una lámpara'}.`,`${LUDZIE[id].i} gasi ${p.rodz==='plac'?'latarnię':'lampę'}.`]};
    if(a.t>1.35&&!a.ok){a.ok=1;p.lok=a.co+':'+noc();const o=hypot(ja.x-p.x,ja.z-p.z);if(o<11&&!ja.jask)DZ.zapalka(a.co>0?1:0);if(!G.gosc()){if(a.co>0)wlacz(p,noc());else gas(p,noc());G.rozglos()}}
    if(a.t>T2){q.farA=null;q.robi=null;q.farT=.5;podziekuj(id,q)}
    return{v:0}}
  /* ktoś już zapalił jego lampę: gospodarz to zauważa */
  function podziekuj(){}
  function zauwaz(id,q){const f=st();if(!f.k||!mozna(id,q)||hypot(q.x-ja.x,q.z-ja.z)>9)return;for(const p of lampyOsoby(id)){const k=f.k[p.n];if(!k||k[0]!==noc()||k[1]!==G.nr()||hypot(q.x-p.st.x,q.z-p.st.z)>3.2)continue;const m=P.farK??={};if(m[p.n]===noc())continue;m[p.n]=noc();lubGo(id,.5);zapisz();rzuca(id,...(id==='ladron'?['¿Ya está encendida? Hoy termino antes. Gracias.','Już się pali? Dziś skończę wcześniej. Dziękuję.']:id==='mar'?['¡Has encendido mi lámpara! Así subo más tranquila.','Moja lampa już się pali, dzięki Tobie! Teraz spokojniej wejdę na górę.']:['¡Qué bien, hay luz en mi puerta! Gracias.','Jak miło, przy moich drzwiach się świeci! Dziękuję.']),true);return}}
  /* ---------- żerdź: knot na końcu zapala, mosiężny stożek obok gasi ---------- */
  function kijek(id){if(kije[id])return kije[id];const k={g:new THREE.Group(),pr:grupa(()=>daj('drewno',walec(.013,.018,1,10),0,.5,0,0,0,0,0xc09a68)),gl:grupa(()=>{daj('metal',walec(.016,.016,.07,12),0,-.03,0,0,0,0,0xb5813c);daj('metal',toczony([[.004,.075],[.010,.070],[.032,.0],[.029,.0],[.008,.062]],16),.045,.0,0,0,0,0,0xb5813c);kij(0,-.02,0,.045,.045,0,.004,0xb5813c,'metal');daj('kolor',walec(.004,.004,.03,6),0,.015,0,0,0,0,0xe8dcc0)}),
      pl:grupa(()=>daj('knot',new THREE.SphereGeometry(.011,8,8).scale(1,2.2,1),0,.05,0))};k.g.add(k.pr,k.gl,k.pl);k.g.visible=false;scena.add(k.g);return kije[id]=k}
  const _a=V(),_b=V(),_u=V(),_q=new THREE.Quaternion(),GORA=V(0,1,0),_i=new THREE.Matrix4();
  /* stoi oparta o mur dzwonnicy, kiedy nikt jej nie niesie */
  const OPARTA=()=>{const d=W.DRZWI.ladron,a=d.k+PI/2,x=d.x+sin(a)*1.05,z=d.z+cos(a)*1.05,g=W.grunt(x,z);return[V(x,g+.02,z),V(x-sin(d.k)*.42,g+2.02,z-cos(d.k)*.42)]};
  function poloz(k,a,b,plom){const l=a.distanceTo(b);k.g.visible=true;_u.copy(b).sub(a).divideScalar(l);_q.setFromUnitVectors(GORA,_u);k.g.position.copy(a);k.g.quaternion.copy(_q);k.pr.scale.set(1,l,1);k.gl.position.y=l;k.pl.position.y=l;k.pl.visible=plom}
  /* czy Zorro jest w trakcie obchodu */
  const obchod=()=>{const q=npc.ladron;if(!q||q.iz||q.siad||G.cel('ladron'))return false;const h=S().h;return(h>=18.85&&h<21.2||h>=22.75&&h<23.4)&&(!!q.farA||FAR.some(p=>p.rodz==='plac'&&trzeba(p)))};
  function lapy(dt){if(!gotowe)return;
    for(const id in kije)if(!npc[id]?.farA&&id!=='ladron')kije[id].g.visible=false;
    for(const id in npc){const q=npc[id],a=q.farA,Z=id==='ladron';if(!a&&!Z)continue;const k=kijek(id);if(Z){const ob=obchod();k.w=kl((k.w||0)+(ob?dt:-dt)*1.6);if(!k.w||!q.jest){const blisko=!ja.jask&&hypot(ja.x+13.5,ja.z+17.5)<60;if(blisko&&!(q.jest&&k.w)){const [u,v]=k.op??=OPARTA();poloz(k,u,v,false)}else k.g.visible=false;continue}}else if(!q.jest){k.g.visible=false;continue}
      const u=q.h/1.3,s=sin(q.k),c=cos(q.k),dl=Z?2.05:a.w?.75:1.0,L=(x,y,z,o)=>o.set(q.x+x*c+z*s,q.y+y,q.z-x*s+z*c);
      const e=a?gl(0,T0,a.t)*(1-gl(T1,T2,a.t)):0;
      /* niesiona: przy boku, prawie pionowo, lekko do tyłu */
      const r0=L(-.27*u,(Z?.26:.42)*u,.20*u,V()),t0=L(-.30*u,(Z?.26:.42)*u+dl,(Z?-.12:.16)*u,V());
      let r1=r0,t1=t0;if(a){const p=a.p,b=L(-.10*u,.78*u,.18*u,V()),k1=p.tip.clone().sub(b),d=k1.length();k1.divideScalar(d);const m=a.w?0:.02*sin(a.t*9);t1=b.clone().addScaledVector(k1,min(d,dl+.34*u)).add(V(m,0,m));r1=t1.clone().addScaledVector(k1,-dl)}
      _a.copy(r0).lerp(r1,e);_b.copy(t0).lerp(t1,e);const D=_b.clone().sub(_a).normalize();_b.copy(_a).addScaledVector(D,dl);poloz(k,_a,_b,a?a.co>0:S().h<21.5);
      /* łapy: prawa na żerdzi zawsze, lewa pomaga przy podnoszeniu */
      const C=q.b.chw,w=Z?k.w:max(gl(0,.35,a.t)*(1-gl(T2-.35,T2,a.t)),0);q.b.m.updateMatrixWorld();_i.copy(q.b.m.matrixWorld).invert();const h2=mixv(Z?.62*u:.30,.10+.12*(dl>1.5?1:0),e),h1=h2+.34*u;
      C[1].p.copy(_a).addScaledVector(D,min(dl,mixv(Z?.62*u:.30,h1,e))).applyMatrix4(_i);C[1].w=max(C[1].w,w);if(e>.02){C[0].p.copy(_a).addScaledVector(D,h2).applyMatrix4(_i);C[0].w=max(C[0].w,e)}
      if(!Z&&!a)k.g.visible=false}}
  const mixv=(a,b,t)=>a+(b-a)*t;
  /* ---------- światło ---------- */
  function swiatla(dt,t,gram){opisz();for(const p of FAR){const on=!gram||(S().far?.z?.[p.n]?1:0);if(p.w===undefined||!gram)p.w=gram?on:1;p.w+=kl(on-p.w,-dt*1.1,dt*2.4);const z=S()?.far?.z?.[p.n],kon=z?kl((z-H())/.12):1;/* kończy się nafta: płomień skacze i maleje */
      const f=p.far*1.7,m=1-.05*(.5+.5*sin(t*7.3+f)*sin(t*3.1+f*2))-(1-kon)*(.35+.35*abs(sin(t*13+f)));p.pal=p.w*kl(m);PAL.value[p.far]=p.pal}}
  /* ---------- dokąd idzie ---------- */
  function plan(id,C){if(!gotowe||C.proba)return null;const h=C.h,do_=p=>({x:p.st.x,z:p.st.z,k:atan2(p.tip.x-p.st.x,p.tip.z-p.st.z),pilne:1,dokl:1});
    if(id==='ladron'){if(!(h>=18.85&&h<21.2||h>=22.75&&h<23.4))return null;const q=npc[id];if(q?.farA)return do_(q.farA.p);for(const i of KOLEJ){const p=FAR.find(p=>p.rodz==='plac'&&p.lp===i);if(p&&trzeba(p)&&p.lok!==trzeba(p)+':'+noc())return do_(p)}return null}
    if(id==='mar'){/* wieczorem najpierw molo, potem schodami na górę: lampy na spocznikach zapala po drodze; rano odwrotnie */const w=n=>FAR.find(p=>p.n===n),p=w('molo'),g=w('sch0'),r=h>=6.9&&h<10;if(!p||!g||!r&&!(h>=16.6&&h<18.4))return null;const sch=FAR.some(p=>p.rodz==='schody'&&trzeba(p)&&p.lok!==trzeba(p)+':'+noc());
      if(r){if(g.lok!=='-1:'+noc()&&trzeba(g)<0)return{...do_(g),v:1.9};return trzeba(p)<0?do_(p):null}
      if(st().r[p.n]!==noc()&&!st().z[p.n]&&h<17.6)return{...do_(p),v:1.8};if(sch&&g.lok!=='1:'+noc())return{...do_(g),v:1.9};return null}
    if(id==='rosa'){const p=FAR.find(p=>p.n==='zew_rosa');if(!p||!(h>=19.6&&h<20.75)||trzeba(p)<1)return null;const d=W.DRZWI.rosa;return{x:d.x,z:d.z,k:d.k,pilne:1}}
    return null}
  /* ---------- osoba grająca ---------- */
  function oferty(daje,patrzy,of,wn){if(!gotowe)return;for(const p of FAR){if(p.rodz==='sufit'?wn!==p.dom:wn)continue;const d=hypot(p.x-ja.x,p.z-ja.z);if(d>6||abs(p.y-ja.y-1.4)>2.6)continue;const pali=!!st().z[p.n],ciemno=S().h>17||S().h<7.5;
      if(p.rodz==='plac'){if(!ciemno||pali)continue;daje(patrzy(p.x,p.tip.y+.25,p.z,4.2,.4,[.3,.4,.3])*.9,()=>of('la farola','latarnia uliczna','Está muy alta',()=>{poznaj('la farola','latarnia uliczna',null,true);doSiebie(['Está muy alta para mí. Alguien la enciende con un palo largo.','Jest za wysoko. Ktoś zapala ją długim kijem.'])}));continue}
      if(!pali&&!ciemno&&p.rodz!=='sufit')continue;const moja=!p.kto||p.rodz==='sufit';if(pali&&!moja)continue;
      daje(patrzy(p.tip.x,p.tip.y+.10,p.tip.z,3.0,.42,[.25,.32,.25]),()=>of('la lámpara','lampa',pali?'Apágala':'Enciéndela',()=>{zrob('farol',{i:p.n,v:pali?0:1});DZ.zapalka(pali?0:1);poznaj(pali?'apagar':'encender',pali?'gasić':'zapalać',pali?['Bajo la mecha y apago la lámpara.','Skręcam knot i gaszę lampę.']:['Enciendo la lámpara con una cerilla.','Zapalam lampę zapałką.'],true)}))}}
  const ROZ={
    ladron:[['¿Enciendes tú las farolas de la plaza?','To Ty zapalasz latarnie na placu?','Todas las noches, con este palo. A las once apago la mitad: el queroseno es caro. Y desde aquí veo quién sale de noche.','Co wieczór, tym kijem. O jedenastej gaszę połowę: nafta jest droga. A stąd widzę, kto wychodzi w nocy.']],
    mar:[['¿Quién enciende las lámparas de la cuesta?','Kto zapala lampy przy uliczce?','Yo, cuando subo al faro. Y por la mañana las apago al bajar. Ciento treinta y dos escalones en la oscuridad no perdonan.','Ja, kiedy idę na latarnię. A rano gaszę je, schodząc. Sto trzydzieści dwa stopnie po ciemku nie wybaczają.']],
    rosa:[['¿Hay luz eléctrica en el pueblo?','Czy we wsi jest prąd?','¿Eléctrica? El cable nunca llegó hasta aquí. Tenemos queroseno, velas y buena vista.','Prąd? Kabel nigdy tu nie dotarł. Mamy naftę, świece i dobry wzrok.']],
    kram:[['¿De dónde viene el queroseno?','Skąd bierze się nafta?','En latas, en el barco. Yo la vendo por litros. Si el barco se retrasa, la gente se acuesta temprano.','W puszkach, statkiem. Sprzedaję ją na litry. Jak statek się spóźnia, ludzie wcześnie chodzą spać.']]};
  function opcje(id){if(P.intro<2)return[];const o=P.farQ??={},h=S().h;return(ROZ[id]||[]).filter(([es],i)=>!o[id+i]&&(id==='kram'||id==='rosa'||h>17||h<8)).map(([es,pl,a,b],i)=>({es,pl,f:()=>{o[id+i]=1;zapisz();mow(id,a,b)}}))}
  function cele(){const l=[],k=kije.ladron;if(k?.g.visible){const p=V(0,1.2,0).applyMatrix4(k.g.matrixWorld);if(hypot(p.x-ja.x,p.z-ja.z)<25)l.push({es:'el palo',pl:'kij, tyczka',p,q:p,r:.16,dal:20,zyje:1})}return l}
  return{regula,tyk,lapy,plan,oferty,opcje,cele,swiatla,trzeba,pora,opisz,FAR,
    ustaw(){opisz();poprz=-1;if(!G.gosc())zGodziny()},
    tykG(dt){if(!G.gosc())host(dt);if((this.zt=(this.zt||0)+dt)>.7){this.zt=0;for(const id in npc)if(moje[id]?.l.length)zauwaz(id,npc[id])}}}}
export const SLOWA_LAMP=()=>[['encender','zapalać'],['apagar','gasić'],['el quinqué','lampa naftowa'],['el queroseno','nafta'],['la mecha','knot'],['la cerilla','zapałka']];
