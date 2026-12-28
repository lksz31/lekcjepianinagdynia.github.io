/* Telefon na korbkę (życzenie OP): jeden aparat w latarni, drugi w chacie Mariny, i łączą się tylko ze sobą. Kręci się korbą, po drugiej
   stronie dzwoni, a odbiera ten, kto jest blisko: Marina («¿Diga?») albo druga osoba grająca. Gdy nikogo nie ma, nikt nie odbiera.
   Rozmowa z Mariną to zwykłe mow() ze swobodnym rozumieniem; tematy i odpowiedzi, zależne od pogody, barki i lampy, są w telefono-dane.js.
   Czasem dzwoni ona: najwyżej raz dziennie, tylko gdy ktoś jest przy drugim aparacie, i po kilku dzwonkach daje spokój.
   Wspólny stan prowadzi gospodarz: S.tel = {n: która to rozmowa, z: skąd ('faro' | 'choza'), a: kto dzwoni (numer osoby albo 'mar'),
   st: 'idzie' (Marina dopiero podchodzi do swojego aparatu) | 'dzwoni' | 'rozmowa', w: kto idzie odebrać, b: kto odebrał, co: z czym dzwoni}.
   Aparaty (wygląd): telefono-aparat.js. Dzwonek: dzwieki/telefono.mp3. */
import * as X from './silnik.js';
import {STACJE,WYS,WIDELKI,OS,RAMIE,GALKA,PULKA,SZNUR,czesci,ulozSznur} from './telefono-aparat.js';
import {TEMATY_TEL,LLAMADAS,TEL} from './telefono-dane.js';
import {FARO,strazMariny,samoSwieci,nocLatarni} from './faro.js';
import {DOMY} from './izby.js';
import {deszcz} from './lluvia.js';
import {graj,wczytajNagrania} from './nagrania.js';
import {zawczasu} from './zawczasu.js';
const {THREE,V,mix,kam}=X,{sin,cos,abs,min,max,hypot,atan2,exp,PI,tan}=Math,Q=()=>new THREE.Quaternion();
const los=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
const DRUGA={faro:'choza',choza:'faro'},WN={faro:'faro',choza:'mar'},gl=t=>{t=max(0,min(1,t));return t*t*(3-2*t)},M='mar';
/* jeden obrót korbą i dzwonek, potem cisza; ile razy dzwoni się, gdy nikt nie idzie i gdy ktoś jest w drodze */
const KRECI=1.35,OKRES=5.2,ILE=5,ILE_IDZIE=12,ILE_DO_NAS=5;
const HAB={v:['hablar por teléfono','rozmawiać przez telefon'],zd:['Marina está hablando por teléfono.','Marina rozmawia przez telefon.'],k:[.12,.95,.25],rz:{},r:()=>({l:-1.2,p:-.5})};
export function stworzTelefono(G){
  const {ja,npc,osoby,DZ,poznaj,doSiebie}=G,S=()=>G.S(),tel=()=>S()?.tel||null,nr=()=>G.nr(),C_={};let gotowe=false,hostByl=0;
  /* ---------- aparaty ---------- */
  function buduj(){if(gotowe||!STACJE.faro?.gr?.()||!STACJE.choza?.gr?.())return;gotowe=true;for(const id in STACJE){const s=STACJE[id],c=czesci(id),m=s.m,p=V(0,-WYS,.60).applyMatrix4(m),w=V(0,0,0).applyMatrix4(m),kq=Q().setFromRotationMatrix(m);
      C_[id]=Object.assign(c,{id,m,kq,w,st:{x:p.x,z:p.z,y:p.y,k:atan2(w.x-p.x,w.z-p.z)},wid0:V().copy(WIDELKI).applyMatrix4(m),widQ:kq.clone().multiply(Q().setFromAxisAngle(V(0,1,0),PI)),sznur:V().copy(SZNUR).applyMatrix4(m),osk:V(1,0,0).applyQuaternion(kq),u:0,kto:null,kat:0,dz:9,hk:0,ruch:1,cel:X.cele.find(q=>q.es==='el auricular'&&hypot(q.p.x-w.x,q.p.z-w.z)<.5)});s.gr().add(c.g);if(id==='faro')s.st={...C_[id].st,y:0,podl:s.podl,wej:[...s.wej,{x:p.x,z:p.z}],zaj:HAB,dokl:1,smialo:1,v:1.6};uloz(C_[id],0)}}
  zawczasu('telefon',buduj);
  /* gdzie w tej chwili jest gałka korby */
  const galka=(c,o)=>o.set(OS.x+GALKA,OS.y-RAMIE*cos(c.kat),OS.z-RAMIE*sin(c.kat)).applyMatrix4(c.m),pulka=(c,o)=>o.copy(PULKA).applyMatrix4(c.m);
  /* ---------- kto przy którym aparacie ---------- */
  const strona=(t,l)=>!t?null:l===t.z?t.a:t.b,moja=()=>{const t=tel();return!t?null:t.a===nr()&&t.st!=='idzie'?t.z:t.b===nr()?DRUGA[t.z]:null},
    /* aparat, przy którym Marina ma teraz być */jej=()=>{const t=tel();if(t){if(t.a===M)return t.z;if(t.b===M||t.w===M)return DRUGA[t.z]}for(const l in C_)if(C_[l].kto===M&&C_[l].u>0)return l;return null},
    przyAp=l=>{const c=C_[l],q=npc[M];return!!c&&!!q&&hypot(q.x-c.st.x,q.z-c.st.z)<.14&&abs(q.y-c.st.y)<.5&&abs(atan2(sin(c.st.k-q.k),cos(c.st.k-q.k)))<.25},
    /* kto z grających jest przy aparacie: w środku albo tuż za drzwiami */obok=(l,r)=>{const c=C_[l];return[{...ja,nr:nr(),x:ja.x,z:ja.z,y:ja.y},...Object.entries(osoby).filter(([,o])=>o.jest!==false&&!o.wj).map(([i,o])=>({nr:+i,x:o.x,z:o.z,y:o.y}))].filter(o=>hypot(o.x-c.st.x,o.z-c.st.z)<r&&abs(o.y-c.st.y)<(l==='faro'?16:3))};
  const samo=()=>samoSwieci(nocLatarni(S().h,S().dz));
  /* czy Marina usłyszy dzwonek i może podejść */
  function slyszyM(l){const q=npc[M],s=S();if(!q||q.lodz||!C_[l]||!G.wolna(M)||(q.lt||0)>0||q.siad&&!q.iz||q.iz?.s==='spi')return false;
    if(l==='faro')return hypot(q.x-FARO.x,q.z-FARO.z)<2.9&&q.y<FARO.y+1;
    /* rozwozi gazety: do domu wraca dopiero, gdy skończy */if(G.trasa(M,{h:s.h,dz:s.dz})||s.h>17.05&&s.h<17.35||strazMariny(s.h,s.dz)||['stoi','pilnuje','szuka','spi'].includes(q.iz?.s))return false;const p=DOMY.mar?.prog;return!!q.iz||!!p&&hypot(q.x-p.x,q.z-p.z)<46&&abs(q.y-C_.choza.st.y)<6}
  /* ---------- wspólny stan: liczy gospodarz ---------- */
  let ht=0,hn=-1,hx=0;
  function regula(kto,d){const s=S(),t=s.tel;
    if(d.co==='llama'){const l=d.l;if(!C_[l])return false;if(t){if(t.st==='dzwoni'&&l===DRUGA[t.z])return regula(kto,{co:'coge',l});G.powiedz(kto,{tel:{zaj:1}});return false}s.tel={n:(s.telN=(s.telN||0)+1),z:l,a:kto,st:'dzwoni'};return true}
    if(d.co==='coge'){if(!t||t.st!=='dzwoni'||d.l!==DRUGA[t.z]||t.a===kto)return false;t.b=kto;delete t.w;t.st='rozmowa';return true}
    if(d.co==='cuelga'){if(!t||t.a!==kto&&t.b!==kto)return false;s.tel=null;return true}
    if(d.co==='dice'){const i=t?.st==='rozmowa'?t.a===kto?t.b:t.b===kto?t.a:null:null;if(typeof i==='number'&&typeof d.t==='string')G.powiedz(i,{tel:{t:d.t.slice(0,300),od:kto}});return false}
    return false}
  const koniec=()=>{S().tel=null;G.rozglos()};
  function host(dt){const s=S();if(!s||!gotowe)return;if(!hostByl){hostByl=1;if(s.tel){s.tel=null;G.rozglos()}}const t=s.tel;if(!t)return dzwoniDoNas(dt);if(t.n!==hn||hx!==t.st){hn=t.n;hx=t.st;ht=0}ht+=dt;
    if(t.st==='idzie'){if(przyAp(t.z)){t.st='dzwoni';return G.rozglos()}if(ht>45||!obok(DRUGA[t.z],14).length)koniec();return}
    if(t.st==='dzwoni'){const l=DRUGA[t.z];
      if(t.a===M)return void(ht>ILE_DO_NAS*OKRES&&koniec());
      if(!t.w){if(ht>1.2&&ht<ILE*OKRES-2&&slyszyM(l)&&!obok(l,1.6).length){t.w=M;G.rozglos()}}else if(przyAp(l)){t.b=M;delete t.w;t.st='rozmowa';return G.rozglos()}else if(!slyszyM(l)&&!npc[M].iz){delete t.w;G.rozglos()}
      if(ht>(t.w?ILE_IDZIE:ILE)*OKRES+3)koniec();return}
    /* ktoś odszedł albo Marina musi iść */if([t.a,t.b].some(k=>typeof k==='number'&&k!==nr()&&!osoby[k]))koniec()}
  /* ---------- telefon do nas ---------- */
  let dz_=0,czeka=0,byl=-1;
  const stan=()=>{const s=S(),h=s.h,dz=s.dz;return{gdzie:jej()||'choza',h,dz,d:deszcz(dz,h),barco:s.barco,ladunek:G.ladunek(),swieci:!!s.faro?.on,naciag:dz*24+h-(s.faro?.c??-99),samo:samo()}};
  function dzwoniDoNas(dt){const s=S();if((dz_+=dt)<1)return;const d=dz_;dz_=0;if(byl===s.dz||s.telD===s.dz||!G.wolno()||s.sen)return;if(los(s.dz,'llamada')>.62&&!window.TELEFON)return;
    /* w noc, w którą nie dyżuruje, nie dzwoni w ogóle */if(samo()&&(s.h>18||s.h<7))return;const C=stan();let ev=null;for(const e of LLAMADAS)if(e.jest(C)&&obok(DRUGA[e.z],e.z==='choza'?6:9).length&&slyszyM(e.z)&&!obok(e.z,5).length){ev=e;break}
    /* dopiero gdy ktoś jest tam od dłuższej chwili */if(!ev){czeka=0;return}if((czeka+=d)<14)return;czeka=0;s.telD=byl=s.dz;s.tel={n:(s.telN=(s.telN||0)+1),z:ev.z,a:M,st:'idzie',co:ev.id};G.rozglos()}
  /* ---------- Marina idzie do aparatu ---------- */
  function cel(id){if(id!==M||!gotowe)return null;const l=jej();if(!l)return null;if(l==='faro')return STACJE.faro.st;const q=npc[M],p=DOMY.mar?.prog;return q?.iz||!p?null:{x:p.x,z:p.z,k:p.k,v:2.5,smialo:1,dokl:1}}
  /* w chacie prowadzi ją goscina.js; ten hak przejmuje ją od progu do aparatu */
  function przy(id,q,dt,{D,droga,idz,stoi}){if(id!==M||!gotowe)return null;const c=C_.choza,iz=q.iz;if(jej()!=='choza'||['stoi','pilnuje','szuka','spi','okna'].includes(iz.s)||(q.lt||0)>0){if(c.szla){c.szla=0;iz.s='idzie';iz.do=null;iz.tr=[];iz.drzwi=0}return null}
    if(iz.drzwi&&iz.tr.length&&iz.s!=='wychodzi')return{v:idz(q,dt,1.9)};
    if(!c.szla){c.szla=1;q.zaj=null;q.siad=0;q.cel=null;iz.s='idzie';iz.do=null;iz.drzwi=0;iz.tr=droga(D,q,c.st)}
    if(iz.tr.length)return{v:idz(q,dt,1.7)};const e=1-exp(-dt*8);if(hypot(q.x-c.st.x,q.z-c.st.z)>.7){iz.tr=droga(D,q,c.st);if(!iz.tr.length)iz.tr=[{x:c.st.x,z:c.st.z}];return{v:0}}q.x=mix(q.x,c.st.x,e);q.z=mix(q.z,c.st.z,e);return{v:stoi(q,c.st.k,dt),po(){}}}
  /* ---------- słuchawka, korba i łapy ---------- */
  const _p=V(),_q=Q(),_e=new THREE.Euler(),_g=V(),_h=V(),_m=new THREE.Matrix4(),A=V(),B=V(),OSS=V(),OSK=V(),_s=V(1,1,1);
  /* przy uchu: u postaci liczy się od jej głowy, u osoby grającej od kamery */
  function przyUchu(k){if(k===nr()&&typeof k==='number'){const pol=.36*tan(kam.fov*PI/360),x=-min(.215,pol*kam.aspect*.80);_p.set(x,-pol*.40,-.36).applyMatrix4(kam.matrixWorld);_q.setFromEuler(_e.set(-.42,.95,.20,'YXZ')).premultiply(kam.quaternion);return true}
    const q=typeof k==='number'?osoby[k]:npc[k];if(!q?.b)return false;const m=q.b.m,u=ucho(q);m.updateMatrix();/* górna muszla przy uchu, dolna w stronę pyska, trochę od policzka */_p.set(u.x+.034/q.s,u.y-.080/q.s,u.z+.046/q.s).applyMatrix4(m.matrix);_q.copy(PRZY_UCHU).premultiply(m.quaternion);return true}
  function uloz(c){c.kor.rotation.x=c.kat;const e=gl(c.u);c.wid.rotation.z=.30*gl(c.u*4);
    if(c.u>0&&c.kto!==null&&przyUchu(c.kto)){c.sl.position.copy(c.wid0).lerp(_p,e);/* najpierw od widełek, dopiero potem do ucha */_h.set(0,.05,.10).applyQuaternion(c.kq);c.sl.position.addScaledVector(_h,sin(PI*min(1,c.u))*.9);c.sl.quaternion.copy(c.widQ).slerp(_q,e)}else{c.sl.position.copy(c.wid0);c.sl.quaternion.copy(c.widQ)}
    c.sl.updateMatrix();ulozSznur(c.sz,c.sznur,_g.set(0,-.120,-.012).applyMatrix4(c.sl.matrix));if(c.cel){c.cel.p.copy(c.sl.position);c.cel.q?.copy(c.sl.position)}}
  const chwyt=(c,o)=>o.set(0,-.012,-.010).applyMatrix4(c.sl.matrix);
  /* postać: lewa łapa przy słuchawce, prawa na korbie albo na półeczce */
  function lapyP(c,q){const C=q.b?.chw;if(!C)return;const m=q.b.m;m.updateMatrix();_m.copy(m.matrix).invert();const e=gl(c.u*5);if(e>0){chwyt(c,_h).applyMatrix4(_m);C[0].p.copy(_h);C[0].w=max(C[0].w,e)}
    const k=gl(c.hk);if(k>0||c.u>.2){pulka(c,A);if(k>0){galka(c,B);A.lerp(B,k)}A.applyMatrix4(_m);C[1].p.copy(A);C[1].w=max(C[1].w,max(k,gl((c.u-.2)*2)))}}
  function lapy(){if(!gotowe)return;for(const l in C_){const c=C_[l];if(c.kto===null||c.kto===nr()&&typeof c.kto==='number'||!(c.u>0||c.hk>0))continue;const q=typeof c.kto==='number'?osoby[c.kto]:npc[c.kto];if(!q||q.jest===false)continue;uloz(c);lapyP(c,q)}}
  /* osoba grająca, własnymi oczami: wołane po ustawieniu kamery */
  function dlonie(){const l=mojAp;if(!l)return null;const c=C_[l];if(!(c.u>0||c.hk>0)||c.kto!==nr())return null;uloz(c);const s=min(1,c.u*4),p=[V(),V()];chwyt(c,p[0]);if(s<1){/* zanim weźmie słuchawkę, przytrzymuje skrzynkę */_g.set(-.125,-.13,.12).applyMatrix4(c.m);p[0].lerp(_g,1-gl(s))}pulka(c,p[1]);galka(c,B);p[1].lerp(B,gl(c.hk));OSS.set(0,1,0).applyQuaternion(c.sl.quaternion);OSK.copy(c.osk);
    return{p,k:c.st.k,ch:[s>.5?{os:OSS}:'bok',c.hk>.5?{os:OSK}:'gora']}}
  /* ---------- dźwięk ---------- */
  function dzwonek(l){const c=C_[l],o=hypot(ja.x-c.w.x,ja.z-c.w.z),dy=abs(ja.y-c.st.y),wn=G.wewn()===WN[l];c.dz=0;if(ja.jask)return;const L=hypot(o,dy);
    /* za drzwiami ciszej i ciemniej, na szczycie latarni ledwo */if(wn)graj('telefono',.34/(1+L*.16),{rowno:1,lp:L>5?5200-L*180:11000,pan:pan(c.w,L)});else if(L<(l==='faro'?26:34))graj('telefono',.15*(1-L/36)*(G.wewn()?.35:1),{rowno:1,lp:2600-L*50,pan:pan(c.w,L)})}
  const pan=(w,L)=>{const a=w.x-ja.x,b=w.z-ja.z;return .6*(-cos(ja.k)*a+sin(ja.k)*b)/max(L,1)},wPoblizu=(l,r)=>G.wewn()===WN[l]&&hypot(ja.x-C_[l].w.x,ja.z-C_[l].w.z,ja.y-C_[l].st.y)<r;
  /* ---------- rozmowa po mojej stronie ---------- */
  let mojAp=null,mojT=0,klN='',otw=0,pust=0,poszed=0,zle='',ostatni='';
  const mowi=()=>{const t=tel();return!!t&&t.st==='rozmowa'&&moja()!==null},rozmawia=id=>mowi()&&(tel().a===id||tel().b===id),
    patrz=()=>{const w=C_[moja()]?.w;return w?{x:w.x,y:w.y-.42,z:w.z,h:.6}:null},cuelga=()=>G.zrob('tel',{co:'cuelga'});
  function opcje(){const C=stan(),o=[];for(const k in TEMATY_TEL){const t=TEMATY_TEL[k];if(t.jest&&!t.jest(C)||uzyte.has(k))continue;o.push({es:t.es,pl:t.pl,f:()=>{uzyte.add(k);G.mow(M,...t.o(stan()),opcje(),{wolna:M})}});if(o.length>4)break}o.push({es:TEL.adios,pl:'Do zobaczenia.',nieMow:1,f:()=>{}});return o}
  const uzyte=new Set();
  /* to samo powiedziane inaczej: «¿Llueve en el puerto?», «¿Está encendida la lámpara?» */
  function slysz(id,l){if(id!==M||!rozmawia(M))return false;const C=stan();for(const x of Array.isArray(l)?l:[l]){const t=(x||'').toLowerCase().trim();if(/^(adi[oó]s|hasta (luego|mañana|pronto)|chao)\b/.test(t)&&t.length<26){G.naGlos(null,x,'');G.zamknij();return true}for(const k in TEMATY_TEL){const q=TEMATY_TEL[k];if(k!=='cuerda'&&q.jest&&!q.jest(C)&&k!=='venir'&&k!=='volver')continue;if(C.samo&&(k==='lampara'||k==='cuerda'))continue;if(!q.w.test(t))continue;uzyte.add(k);G.naGlos(null,x,'');G.mow(M,...q.o(C),opcje(),{wolna:M,przed:G.mojeZdanie(x)});return true}}return false}
  /* druga osoba grająca: co powie jedna, to pojawia się u drugiej; głos przenosi zwykła rozmowa głosowa (glos.js) */
  function doOsoby(od,t,odb){ostatni=t;const im=G.imie(od),p=G.el('p','maly',im);G.mow('os',t,'',[...(odb?[{es:TEL.diga[0],pl:TEL.diga[1],tem:['¿diga?','słucham?','diga dígame quién es hola'],f:()=>{G.zrob('tel',{co:'dice',t:TEL.diga[0]});doOsoby(od,ostatni)}}]:[]),{es:TEL.adios,pl:'Do zobaczenia.',tem:['adiós','do widzenia','hasta luego adiós chao'],nieMow:1,f:()=>{}}],{cicho:1,przed:p,probuj:(l,k)=>{if(!k||!l[0]?.trim())return false;if(/^(adi[oó]s|hasta (luego|mañana|pronto)|chao)[.!]?$/i.test(l[0].trim())){G.zrob('tel',{co:'dice',t:l[0]});G.zamknij();return true}G.zrob('tel',{co:'dice',t:l[0]});G.przestan();doOsoby(od,ostatni);const m=G.mojeZdanie(l[0]);document.querySelector('#mowa .kwestia')?.append(m);return true}})}
  function wiesc(d){if(d.zaj)return doSiebie(TEL.ocupado);const t=tel();if(d.t&&mowi()&&t){DZ.wez();doOsoby(d.od,d.t)}}
  function zacznij(t){uzyte.clear();otw=1;pust=0;const i=t.a===nr()?t.b:t.a;G.sluchawka(true);if(i===M){const e=t.a===M&&LLAMADAS.find(q=>q.id===t.co);if(e){if(t.co!=='barca'&&t.co!=='barcaF')uzyte.add('tiempo');G.mow(M,...e.es,opcje(),{wolna:M})}else G.mow(M,...TEL.diga,opcje(),{wolna:M})}else doOsoby(i,'…',t.b===nr())}
  function bierz(l,co){poznaj('el teléfono','telefon',null,true);wczytajNagrania('telefono');G.szykujGlos();mojAp=l;mojT=0;poszed=0;ja.idzie=null;G.zrob('tel',{co,l})}
  function oferty(daje,patrzy,of,wn){if(!gotowe)return;
    if(mojAp&&moja()){daje(5,()=>of('el auricular','słuchawka','Cuelga',cuelga));return}
    for(const l in C_){if(wn!==WN[l])continue;const c=C_[l],t=tel();if(hypot(ja.x-c.w.x,ja.z-c.w.z)>3.2||abs(ja.y-c.st.y)>1||c.u>0||c.hk>0)continue;/* dzwoni: podnosi się słuchawkę; cisza: kręci się korbą */const dzwoni=t?.st==='dzwoni'&&l===DRUGA[t.z];
      daje(patrzy(c.w.x,c.w.y,c.w.z,2.6,.45,[.24,.42,.24])*1.03,()=>dzwoni?of('el teléfono','telefon','Contesta',()=>bierz(l,'coge')):of('el teléfono','telefon','Gira la manivela',()=>bierz(l,'llama')))}}
  /* ---------- co klatkę ---------- */
  function tyk(dt){buduj();if(!gotowe||!S())return;const t=tel(),n=nr();
    for(const l in C_){const c=C_[l];let k=strona(t,l);if(k===M&&(t.st==='idzie'||!przyAp(l)&&!(c.u>0)))k=null;/* gdy ktoś odkłada, trzyma jeszcze słuchawkę, aż wróci na widełki */if(k!==null&&k!==undefined&&c.kto!==k&&!(c.u>0)){c.kto=k;c.t=0}
      const trzyma=k!==null&&k!==undefined&&c.kto===k,dzw=trzyma&&t.st==='dzwoni'&&l===t.z;if(trzyma)c.t+=dt;
      const f=dzw?c.t%OKRES:9,kreci=dzw&&f>.45&&f<.45+KRECI,odb=trzyma&&(!dzw||c.t>.45+KRECI+.15),u0=c.u,hk0=c.hk;c.hk=max(0,min(1,c.hk+(dzw&&f<.45+KRECI+.1?dt/.40:-dt/.35)));
      if(kreci){c.kat+=dt*11.5;if((c.zg=(c.zg||0)-dt)<=0){c.zg=.40;if(wPoblizu(l,9))graj('korba',.10/(1+hypot(ja.x-c.w.x,ja.z-c.w.z)*.2),{v:1.5,lp:4200})}const nrD=Math.floor(c.t/OKRES);if(c.nrD!==nrD||c.nrT!==t.n){c.nrD=nrD;c.nrT=t.n;c.ile=nrD+1;dzwonek(DRUGA[l]);C_[DRUGA[l]].bije=1.15;/* w słuchawce słychać ten sam dzwonek, cicho */if(c.kto===n)graj('telefono',.028,{rowno:1,lp:1500,za:.05})}}
      else{/* puszczona korba opada */const r=atan2(sin(c.kat),cos(c.kat));if(abs(r)>.01){c.kat-=r*min(1,dt*5);c.ruch=2}}
      c.u=max(0,min(1,c.u+(odb?dt/.62:-dt/.62)));if(u0===0&&c.u>0||u0>0&&c.u===0){if(wPoblizu(l,9))DZ.stuk()}if(c.u===0&&!trzyma&&c.hk===0)c.kto=null;
      /* serce między gongami */c.bije=max(0,(c.bije||0)-dt);c.ser.rotation.z=c.bije>0?.13*sin(X.czas.value*2*PI*12.5):0;
      if(c.u!==u0||c.hk!==hk0||c.u>0&&c.kto!==n)c.ruch=2;if(c.ruch>0&&c.g.parent?.visible&&!(c.kto===n&&c.u>0)){uloz(c);c.ruch--}}
    ja_(dt,t,n)}
  function ja_(dt,t,n){const l=moja(),kl=t?t.n+t.st+l:'';if(l&&!mojAp){mojAp=l;mojT=0}
    if(mojAp&&!l&&mojT>1.2){/* rozłączone: Marina albo druga osoba odłożyła, albo nikt nie odebrał */if(otw&&G.kartaTel()){G.zamknij();doSiebie(TEL.colgo)}else if(!otw&&!poszed&&klN.includes('dzwoni')&&C_[mojAp].kto===n)doSiebie(TEL.nadie);if(otw)G.sluchawka(false);otw=0;if(!(C_[mojAp].u>0))mojAp=null}
    ja.tel=mojAp;if(!mojAp){klN=kl;return}mojT+=dt;const c=C_[mojAp];
    if(!l){klN=kl;if(mojT>6&&!(c.u>0))mojAp=null;return}
    /* staje przed skrzynką i patrzy na nią; kto odejdzie dalej, niż sięga sznur, odkłada słuchawkę */
    if(mojT<.9){const e=1-exp(-dt*6);ja.x=mix(ja.x,c.st.x,e);ja.z=mix(ja.z,c.st.z,e);const a=atan2(c.w.x-ja.x,c.w.z-ja.z);ja.k+=atan2(sin(a-ja.k),cos(a-ja.k))*e;ja.g=mix(ja.g,-.10,e)}else if(!poszed&&(hypot(ja.x-c.st.x,ja.z-c.st.z)>.55||ja.idzie)){poszed=1;cuelga()}
    if(t.st==='rozmowa'){if(!otw&&c.u>=1)zacznij(t);else if(otw){pust=G.kartaTel()?0:pust+dt;if(pust>.45&&!poszed){poszed=1;cuelga()}}}klN=kl}
  return{cel,przy,lapy,dlonie,tyk,host,regula,wiesc,oferty,opcje,slysz,mowi,rozmawia,patrz,cuelga,mam:()=>!!mojAp&&!!moja(),zajeta:id=>id===M&&!!tel()&&(tel().a===M||tel().b===M)&&!rozmawia(M),
    /* dom czeka na Marinę, gdy dzwoni tam telefon (goscina.js) */doDomu:(id,C)=>id===M&&!C?.proba&&gotowe&&jej()==='choza',
    odeszla(i){const t=tel();if(t&&(t.a===i||t.b===i))S().tel=null},stan:()=>({tel:tel(),st:Object.fromEntries(Object.entries(C_).map(([k,c])=>[k,{u:c.u,kto:c.kto,hk:c.hk,x:c.st.x,z:c.st.z,k:c.st.k}])),moj:mojAp,C:stan(),slyszy:{faro:slyszyM('faro'),choza:slyszyM('choza')},jej:jej(),przy:jej()&&przyAp(jej())}),C_}}
/* gdzie na głowie jest miejsce na słuchawkę: na wysokości oczu, za nimi, na samym boku futra. Każda postać ma inną głowę, więc raz na postać
   szuka się go w jej siatce (układ ciała: +x to jej lewa strona, +z przód) */
const PRZY_UCHU=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0,.50,.866),V(-.12,.86,-.4965).normalize(),V(-1,-.12,.07).normalize())).normalize(),UCHA=new WeakMap();
function ucho(q){let u=UCHA.get(q.b);if(u)return u;const H=q.h/q.s;u=V(.2*H,.8*H,.02*H);let g=null,o=null;const os=q.b.oczy?.[0]?.geometry;q.b.m.traverse(c=>{const n=c.geometry?.attributes.position?.count||0;if(n>(g?.attributes.position.count||0))g=c.geometry});
  if(os){os.computeBoundingBox();o=os.boundingBox}if(o&&g){const y=(o.min.y+o.max.y)/2+.03*H,z=o.min.z-.085*H,p=g.attributes.position,d=.035*H;let x=0;for(let i=0;i<p.count;i++)if(abs(p.getY(i)-y)<d&&abs(p.getZ(i)-z)<d&&p.getX(i)>x)x=p.getX(i);if(x>0)u.set(x,y,z)}UCHA.set(q.b,u);return u}
