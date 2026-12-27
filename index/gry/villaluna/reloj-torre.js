/* Zegar na wieży naprawdę bije w dzwon (życzenie OP). Ciężar ciągnie sznur, sznur obraca bęben, na bębnie siedzi koło z dwunastoma kołkami.
   Każdy kołek naciska dźwignię, dźwignia ściąga drut, drut odchyla młotek przy dzwonie; kołek zeskakuje z dźwigni i młotek spada na dzwon.
   Jeden obrót koła to dwanaście uderzeń, czyli jedno południe. Szybkość trzymają łopatki wiatraczka.
   Oba ciężary przez dobę zjeżdżają do izby, a rano Zorro wchodzi po drabinie i nakręca je korbą (życzenie OP: „Zorro nakręca zegar”).
   Wspólny stan: S.rel = {t, b: godziny od początku gry, o których nakręcono ciężar chodu i bicia; d: dzień, w którym zrobił to Zorro;
   x, xt: o ile ktoś sam podciągnął ciężar bicia i kiedy}. Wszystko w układzie wieży: +z to rynek. */
import * as X from './silnik.js';
import {kij,obrecz} from './obejscia.js';
import {DRABINY,gdzie} from './drabina.js';
const {THREE,V,w,tu,macierz,daj,grupa,klocek,walec,toczony,czas}=X,{sin,cos,PI,abs,min,max,floor,hypot,atan2,exp}=Math;
const kl=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t,obr=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*t,kul=(q,n=14)=>new THREE.SphereGeometry(q,n,max(6,n*.7|0));
const FE=0x4a4a4e,MO=0xc09a4a,SZ=0xd2b684;
/* co ile sekund uderza i jaka część tego czasu to podnoszenie młotka; o której Zorro nakręca */
export const CO=2.1,UDERZEN=12;const PODN=.93,OD=10.12,DO=11.2;
/* koło bicia, dźwignia i drut (x, y nad podłogą komory, z) */
const KB={x:.92,y:1.02,z:1.18,r:.215},PIW={x:.62,y:1.035},DR={x:.98,z:1.085},KOR=[[-.18,1.02],[.92,.70]],KZ=1.03,KR=.165;
/* młotek na piętrze dzwonu: słupek stoi w narożniku, ramię patrzy na środek dzwonu */
const RD=hypot(DR.x,DR.z),RP=RD-.25,KY=atan2(DR.x,DR.z),MY=.84;
/* ciężary w izbie: x, z, skala, najwyżej, najniżej (nad podłogą izby) */
const PES=[[-1.38,1.30,1,4.72,2.45],[-1.05,1.42,.78,4.86,2.75]];
const R={};
const ruchomy=(D,x,y,z,f)=>{const g=grupa(f),o=new THREE.Group();o.applyMatrix4(tu());g.position.set(x,y,z);o.add(g);(D.ruch??=[]).push(o);return g};
/* koło zębate w płaszczyźnie xy */
export const kolo=(q,n,g,k,ram=5)=>{daj('metal',obrecz(q*.90,q*.055,max(28,n)).scale(1,1,g/(q*.11)),0,0,0,0,0,0,k);for(let i=0;i<n;i++){const a=i/n*2*PI;daj('metal',klocek(q*2*PI/n*.46,q*.13,g),sin(a)*q*.985,cos(a)*q*.985,0,0,0,-a,k)}for(let i=0;i<ram;i++){const a=i/ram*PI*2;daj('metal',klocek(q*.075,q*.84,g*.55),sin(a)*q*.44,cos(a)*q*.44,0,0,0,-a,k)}daj('metal',walec(q*.16,q*.16,g*1.5,18).rotateX(PI/2),0,0,0,0,0,0,k)};
/* ---------- ciężary w izbie Zorra (torre.js) ---------- */
export function pesas(D,su,S){R.pes=PES.map(([x,z,s,g,d])=>{const y0=g-.3;
  const c=ruchomy(D,x,y0,z,()=>{daj('zelazo',obrecz(.035,.008,14),0,.30*s,0);daj('gladki',toczony([[0,-.24],[.12,-.23],[.145,-.18],[.135,.16],[.10,.22],[.03,.24],[0,.24]],18),0,0,0,0,0,0,0xb8b0a4,s);daj('zelazo',walec(.012,.012,.08,8),0,.26*s,0)}),
    l=ruchomy(D,x,su,z,()=>daj('lina',walec(.008,.008,1,7),0,-.5,0,0,0,0,0xb09a70));S('la pesa','ciężar, odważnik',x,y0,z,.18);return{c,l,s,g,d,su,cel:X.cele.at(-1),f:null}})}
/* ---------- część bijąca w komorze (campanario.js) ---------- */
export function soneria(D,Y,S){
  /* druga połowa żelaznej ramy */for(const z of [1.02,1.54])daj('drewno',klocek(.64,.16,.14),1.07,Y+.08,z,0,0,0,0x6b4a30);
  for(const z of [1.05,1.51]){daj('zelazo',klocek(.05,1.62,.05),1.30,Y+.97,z,0,0,0,FE);daj('zelazo',kul(.040),1.30,Y+1.82,z);for(const y of [.24,1.76])daj('zelazo',klocek(.70,.05,.045),.95,Y+y,z,0,0,0,FE)}daj('zelazo',klocek(.70,.05,.045),.95,Y+1.02,1.51,0,0,0,FE);for(const y of [.24,1.76])daj('zelazo',klocek(.045,.045,.46),1.30,Y+y,1.28,0,0,0,FE);
  /* sznur drugiego ciężaru biegnie pod sufitem nad oba mechanizmy */daj('zelazo',obrecz(.075,.016,22),.97,Y+2.32,1.42);daj('zelazo',klocek(.03,1.83,.03),.97,Y+3.24,1.39);kij(-1.05+.07,Y+2.39,1.42,.97,Y+2.39,1.42,.008,0xb09a70,'lina');kij(1.045,Y+2.32,1.42,KB.x+.118,Y+KB.y,1.42,.008,0xb09a70,'lina');
  R.beb=ruchomy(D,KB.x,Y+KB.y,1.37,()=>{daj('drewno',walec(.110,.110,.20,26).rotateX(PI/2),0,0,0,0,0,0,0x8a6844);for(let i=0;i<7;i++)daj('lina',obrecz(.117,.011,26),0,0,-.08+i*.027,0,0,0,SZ);w(macierz(0,0,-.135),()=>kolo(.20,30,.028,0xb0883e))});
  /* koło z kołkami */R.kolo=ruchomy(D,KB.x,Y+KB.y,KB.z,()=>{kolo(.29,42,.040,MO);for(let i=0;i<UDERZEN;i++){const a=i/UDERZEN*2*PI;daj('metal',walec(.0105,.0105,.060,10).rotateX(PI/2),sin(a)*KB.r,cos(a)*KB.r,-.045,0,0,0,0x8a8a90)}});
  R.sred=ruchomy(D,1.05,Y+1.43,1.20,()=>kolo(.14,20,.030,0xb0883e,4));
  /* wiatraczek: łopatki biją o powietrze i zegar nie dzwoni za szybko */R.wia=ruchomy(D,.93,Y+1.58,1.22,()=>{kolo(.055,10,.028,MO,3);daj('zelazo',walec(.007,.007,.16,8).rotateX(PI/2),0,0,.07);for(const e of [-1,1]){daj('zelazo',klocek(.12,.010,.010),e*.06,0,.105);daj('metal',klocek(.085,.004,.09),e*.155,0,.105,0,0,0,0x9a9aa0)}});
  /* zębatki do nakręcania i kwadratowe czopy na korbę */R.nak=ruchomy(D,KOR[1][0],Y+KOR[1][1],1.235,()=>{kolo(.12,18,.030,MO,4);daj('zelazo',walec(.013,.013,.20,10).rotateX(PI/2),0,0,-.09)});daj('zelazo',walec(.013,.013,.16,10).rotateX(PI/2),KOR[0][0],Y+KOR[0][1],1.09);
  for(const [x,y] of KOR)daj('zelazo',klocek(.020,.020,.05),x,Y+y,KZ+.015,0,0,0,0x7a7a80);
  /* dźwignia i drut */R.dzw=ruchomy(D,PIW.x,Y+PIW.y,DR.z,()=>{daj('zelazo',walec(.020,.020,.05,14).rotateX(PI/2),0,0,0);daj('zelazo',klocek(.50,.022,.016),.25,0,0,0,0,0,0x5a5a5e);daj('zelazo',klocek(.020,.022,.070),.492,0,.034,0,0,0,0x5a5a5e);daj('zelazo',obrecz(.012,.004,12),DR.x-PIW.x,.018,0)});daj('zelazo',klocek(.05,.05,.05),PIW.x,Y+PIW.y,1.06,0,0,0,FE);
  R.drutD=ruchomy(D,DR.x,Y+PIW.y+.02,DR.z,()=>{daj('zelazo',walec(.0035,.0035,10.0-Y-PIW.y,6),0,(10.0-Y-PIW.y)/2,0,0,0,0,0x9a9aa0)});daj('zelazo',obrecz(.022,.006,14).rotateX(PI/2),DR.x,9.985,DR.z);
  /* korba: jedna do obu mechanizmów, przekłada się ją z czopa na czop */R.korba=ruchomy(D,KOR[0][0],Y+KOR[0][1],KZ-.03,()=>{daj('zelazo',klocek(.042,.042,.045));daj('zelazo',klocek(.026,KR+.02,.014),0,-KR/2,-.012);daj('zelazo',walec(.008,.008,.13,10).rotateX(PI/2),0,-KR,-.07);daj('drewno',toczony([[0,-.052],[.014,-.050],[.019,-.02],[.018,.02],[.013,.050],[0,.052]],16).rotateX(PI/2),0,-KR,-.085,0,0,0,0x9a6a3c)});
  S('la manivela','korba',KOR[0][0],Y+KOR[0][1]-.1,KZ-.08,.16);R.sKor=X.cele.at(-1);S('la palanca','dźwignia',.80,Y+PIW.y,1.09,.10);S('el alambre','drut',DR.x,Y+1.75,DR.z,.12);S('la rueda','koło',KB.x,Y+KB.y,1.16,.24);S('la aleta','łopatka; płetwa',.93,Y+1.58,1.30,.15);S('la pesa','ciężar, odważnik',-1.05,Y+.6,1.42,.12);
  R.m=tu().clone();R.r=new THREE.Matrix4().extractRotation(R.m);R.Y=Y;R.mi=R.m.clone().invert()}
/* ---------- młotek przy dzwonie; widać go też z dworu ---------- */
export function martillo(P3){w(macierz(DR.x*RP/RD,P3,DR.z*RP/RD,KY),()=>{
  for(const e of [-1,1]){kij(e*.055,0,.05,e*.030,MY+.03,0,.013,FE,'zelazo');kij(e*.055,0,-.09,e*.030,MY-.10,0,.010,FE,'zelazo')}daj('zelazo',klocek(.17,.012,.22),0,.006,-.02,0,0,0,FE);daj('zelazo',walec(.012,.012,.09,12).rotateZ(PI/2),0,MY,0);
  const g=grupa(()=>{kij(0,0,0,0,.34,-.50,.013,FE,'zelazo',.011);kij(0,0,0,0,0,.255,.011,FE,'zelazo');daj('zelazo',obrecz(.012,.004,12),0,0,.255);daj('zelazo',walec(.044,.050,.15,20).rotateX(PI/2),0,.345,-.535,0,0,0,0x3a3a3e);daj('zelazo',walec(.052,.052,.02,20).rotateX(PI/2),0,.345,-.605,0,0,0,0x55555a)}),d=grupa(()=>daj('zelazo',walec(.0035,.0035,MY+.02,6),0,-(MY+.02)/2,0,0,0,0,0x9a9aa0));
  const o=new THREE.Group();o.applyMatrix4(tu());g.position.set(0,MY,0);d.position.set(0,MY,.25);o.add(g,d);X.scena.add(o);R.mlot=g;R.drutG=d});
  daj('zelazo',obrecz(.022,.006,14).rotateX(PI/2),DR.x,P3+.006,DR.z);return V(DR.x*(RP-.5)/RD,P3+MY+.34,DR.z*(RP-.5)/RD)}
/* ---------- ruch ---------- */
const _i=new THREE.Matrix4(),_p=V(),_q=V();
export function stworzReloj(G){
  /* G: {ja, osoby, S, gosc, zrob, rozglos, rozm, cel, rzuca, doSiebie, poznaj, slychac, graj, wolno, wysoko(): osoba grająca jest w komorze, drabiny()} */
  const {ja}=G,teraz=()=>G.S().dz*24+G.S().h;
  /* kiedy zegar był ostatnio nakręcony; gdy nikt nie widział, jak Zorro kręcił (sen, przeskok czasu), liczy się jego zwykła pora */
  const kiedy=(p='t')=>{const s=G.S().rel?.[p],T=teraz();return max(isFinite(s)?s:-1e9,floor((T-DO)/24)*24+DO)},poludni=(a,b)=>floor((b-12)/24)-floor((a-12)/24);
  let ile=0,rozped=0,wiaA=0,mA=.045,mV=0,zab=0,st=null,k0=0,bebW=0,korP=0,kOff=0,korR=0,krec=null,byl=-1;
  /* ile który ciężar już zjechał (0: nakręcony, 1: na dole) */
  const zjazd=b=>{const T=teraz(),t=kiedy(),u=kiedy('b'),n=poludni(u,T),s=G.S().rel;return[kl((T-t)/25),kl((b?n-1+min(1,(b.n+b.p)/UDERZEN):n)*.92-(s?.x&&s.xt>u?s.x:0))]};
  const naSwiat=(x,y,z,o=V())=>o.set(x,y,z).applyMatrix4(R.m),kolA=()=>-(ile+PI/2-.12),nakA=()=>-(kolA()+bebW)*.20/.12,kA=i=>i?nakA():k0;
  const klik=(s=1)=>{const p=naSwiat(KOR[korP][0],R.Y+1,1,_p),q=G.slychac(p.x,p.y,p.z,3.2*s);if(q&&q.g>.02)G.graj('zapadka',.11*q.g,{v:.72+Math.random()*.10,pan:q.pan,lp:q.lp})};
  const uchwyt=o=>{const k=R.korba.position;return o.set(k.x+sin(korR)*KR,k.y-cos(korR)*KR,k.z-.085).applyMatrix4(R.m)};
  /* korba obraca się o tyle, a ciężar i jedzie w górę */
  function kreci(da,i){if(i)bebW-=da*.6;else k0+=da;const p=R.pes?.[i];if(p&&p.f!==null)p.f=max(0,p.f-da/(2*PI)*.075);zab+=da;if(zab>PI/4){zab%=PI/4;klik()}}
  /* ---------- Zorro ---------- */
  let dr=null;const lad=()=>dr??=DRABINY.find(d=>abs(d.st.y-R.m.elements[13]-.16)<.4&&hypot(d.st.x-R.m.elements[12],d.st.z-R.m.elements[14])<2)||null,zajetaDr=()=>ja.drab?.d===dr||Object.values(G.osoby).some(o=>o.jest&&o.dr===dr?.nr);
  const ZAJ={v:['dar cuerda','nakręcać (zegar)'],zd:['El Zorro está dando cuerda al reloj.','Zorro nakręca zegar.'],k:[0,.70,.45],rz:{},r(){const a=korR;return{l:-1.2,p:-1.2,poch:.12-.06*cos(a),kuca:.04-.05*cos(a)+(st?.i===1?.09:0),obr:.05*sin(a)}}};
  const ida=(q,p,dt,v=1.2)=>{const a=p.x-q.x,b=p.z-q.z,d=hypot(a,b);if(d<.04)return stoj(q,dt);q.k=obr(q.k,atan2(a,b),1-exp(-dt*8));const s=min(d,v*max(.15,cos(atan2(a,b)-q.k))*dt);q.x+=a/d*s;q.z+=b/d*s;q.krok+=s*2.73/q.h;return q.ide=mix(q.ide||0,.62,1-exp(-dt*8))},stoj=(q,dt)=>q.ide=mix(q.ide||0,0,1-exp(-dt*9));
  /* obie łapy na uchwycie korby */
  function lapy(q,moc){const C=q.b.chw;if(!C)return;q.b.m.updateMatrixWorld();_i.copy(q.b.m.matrixWorld).invert();uchwyt(_q).applyMatrix4(_i);for(const i of [0,1]){C[i].p.set(_q.x+(i?-.028:.028),_q.y+(i?.018:-.018),_q.z-.02);C[i].w=moc}}
  const KROKI=['idzie','gora','do','kreci','do2','kreci','wraca','dol'],STOP=new Set(['stoi','pilnuje','szuka']);
  function zorro(id,q,dt,{c,D,droga,idz,stoi,doRozm}){if(id!=='ladron'||!R.korba||!R.pes)return null;const {h,dz}=G.S(),d=lad();if(!d)return null;
    if(!st){if(c!=='praca'||byl===dz||h>DO||h<OD||q.iz.drzwi||STOP.has(q.iz.s)||q.iz.s==='wychodzi'||q.iz.s==='siedzi'||G.rozm(id)||G.cel(id)||G.S().rel?.d===dz)return null;
      st={n:0,t:0,s:0,i:korP};q.zaj=null;q.siad=0;q.iz.s='idzie';q.iz.do=null;q.iz.tr=droga(D,q,{x:d.P[0].x,z:d.P[0].z,y:D.y+.16})}
    const f=KROKI[st.n],pilne=!!G.cel(id),rozm=G.rozm(id),dalej=o=>{st.n++;st.t=0;Object.assign(st,o)};st.t+=dt;q.gora=st.n>0;
    if(f==='idzie'){if(rozm||pilne||STOP.has(q.iz.s)){st=null;q.iz.do=null;q.iz.tr=[];return null}if(q.iz.tr.length)return{v:idz(q,dt,1.25)};if(!zajetaDr())dalej({s:0});return{v:stoj(q,dt)}}
    if(f==='gora'||f==='dol'){const w_=f==='gora'?1:-1,L=d.L[3],na=st.s>d.L[1]&&st.s<d.L[2],y0=q.y;if(!na&&(rozm||zajetaDr())){q.y=mix(q.y,st.s<=0?d.P[0].y:d.P[3].y,1-exp(-dt*12));return{v:rozm?stoi(q,doRozm(q),dt):stoj(q,dt)}}
      if(!rozm)st.s=kl(st.s+w_*dt*(na?.62*(1+.3*sin((q.y-d.st.y)/.30*2*PI)):.75),0,L);const p=gdzie(d,st.s);q.x=mix(q.x,p.x,1-exp(-dt*20));q.z=mix(q.z,p.z,1-exp(-dt*20));q.y=mix(q.y,p.y,1-exp(-dt*24));q.k=obr(q.k,d.k,1-exp(-dt*7));
      const n=floor((q.y-d.st.y)/.30),v=abs(q.y-y0)/max(dt,.001);if(na&&n!==st.sz){st.sz=n;const o=G.slychac(q.x,q.y,q.z,2.4);if(o&&o.g>.03)G.graj('skrzyp',.05*o.g,{pan:o.pan,lp:o.lp,dl:.16,v:1.1+Math.random()*.2})}
      if(w_>0?st.s>=L:st.s<=0){if(w_>0)dalej();else{st=null;q.gora=false;q.iz.do=null;q.iz.tr=[]}return{v:stoj(q,dt)}}
      if(na){q.krok+=v*dt*4.4;q.ide=.3;return{v:min(.8,v),po:()=>G.drabiny().lapy(q,d.nr)}}q.krok+=.75*dt*2.73/q.h;return{v:q.ide=mix(q.ide||0,.5,1-exp(-dt*8))}}
    q.y=mix(q.y,R.m.elements[13]+R.Y,1-exp(-dt*12));
    if(rozm){q.zaj=null;if(f!=='do2'||st.w)return{v:stoi(q,doRozm(q),dt)}}
    if(pilne&&st.n<6&&f!=='do2'){st.n=6;st.t=0;q.zaj=null;return{v:stoj(q,dt)}}
    if(f==='do'||f==='do2'){if(f==='do2'&&!st.zm){st.zm=1;st.i=1-korP;st.od=R.korba.position.clone()}const p=naSwiat(KOR[st.i][0],0,.45,_p),l=hypot(p.x-q.x,p.z-q.z),v=ida(q,p,dt);q.zaj=null;
      if(f==='do')return l<.06&&dalej(),{v};
      /* zdejmuje korbę z czopa, niesie ją przed sobą i nasadza na drugi czop */
      const K=R.korba.position,t1=kl(st.t/.5),e=kl((l-.05)/.5);_q.set(q.x,0,q.z).applyMatrix4(R.mi);const nx=mix(KOR[st.i][0],_q.x,e),ny=R.Y+mix(KOR[st.i][1],.90,e),nz=KZ-.03-.13*max(e,1-kl((st.t-.5)/.4)*(1-e)*0)*min(1,e*3);K.set(mix(st.od.x,nx,t1),mix(st.od.y,ny,t1),mix(st.od.z-.10*sin(t1*PI),nz,t1));korR=obr(korR,0,1-exp(-dt*3));
      if(l<.06&&st.t>.6){korP=st.i;kOff=korR-kA(korP);K.set(KOR[korP][0],R.Y+KOR[korP][1],KZ-.03);klik(1.4);st.zm=0;dalej()}return{v,po:()=>lapy(q,.95)}}
    if(f==='kreci'){q.k=obr(q.k,atan2(R.m.elements[8],R.m.elements[0]),1-exp(-dt*7));stoj(q,dt);if(st.t<.6&&st.n===3)return{v:q.ide,po:()=>lapy(q,kl(st.t*1.8))};q.zaj=ZAJ;q.przerwa=0;
      if(!st.pow&&G.wysoko()&&G.wolno()){st.pow=1;G.rzuca('ladron','Le doy cuerda al reloj. Si no, se para.','Nakręcam zegar. Inaczej stanie.')}
      /* w dół pcha się lżej, w górę ciężej */kreci(5.6*(1+.32*sin(korR))*dt,st.i);
      if(R.pes[st.i].f<=.004){q.zaj=null;if(st.n===3)dalej();else{byl=dz;if(!G.gosc()){const t=+teraz().toFixed(3);G.S().rel={t,b:t,d:dz};G.rozglos()}dalej()}}
      return{v:q.ide,po:()=>lapy(q,.95)}}
    /* wraca do klapy */q.zaj=null;const p=d.P[3],v=ida(q,p,dt);if(hypot(p.x-q.x,p.z-q.z)<.06&&!zajetaDr()){byl=dz;dalej({s:d.L[3],sz:-1})}return{v}}
  /* ---------- co klatkę: b = bicie w południe {n: ile już było, p: 0…1 do następnego}, blisko: jesteśmy w wieży, rozk: dzwon rozkołysany liną ---------- */
  function tyk(dt,b,blisko,rozk){
    /* młotek: kołek powoli go odchyla, potem młotek spada; gdy ktoś ciągnie za linę, stoi odsunięty, żeby dzwon o niego nie zaczepił */
    const pod=b&&b.p<PODN;if(b||rozk||mV||abs(mA-.045)>.001){if(pod||rozk){mV=0;mA=mix(mA,pod?.045+.27*b.p/PODN:.95,1-exp(-dt*(rozk?16:14)))}else if(mV||mA>.05||b){mV-=dt*46;mA+=mV*dt;if(mA<-.06){mA=-.06;mV=0;if(!b)mA=-.05}}else mA=mix(mA,.045,1-exp(-dt*8));
      if(!b&&!rozk&&mA<0){mV=0;mA=mix(mA,.045,1-exp(-dt*8))}if(R.mlot){R.mlot.rotation.x=mA;R.drutG.position.y=MY-sin(mA)*.25;R.drutG.position.z=.25*cos(mA)}}
    if(b)ile=(b.n+(pod?.9*b.p/PODN:.9+.1*(b.p-PODN)/(1-PODN)))*PI/6;
    if(!blisko&&!st&&!krec||!R.kolo||!R.pes)return;
    const z=zjazd(b);R.pes.forEach((p,i)=>{if(p.f===null)p.f=z[i];else if(!st&&krec?.i!==i)p.f=abs(p.f-z[i])<.0005?z[i]:mix(p.f,z[i],1-exp(-dt*1.1));const y=mix(p.g,p.d,p.f);if(y===p.y)return;p.y=y;p.c.position.y=y;p.l.scale.y=max(.02,p.su-y-.30*p.s);for(const k of ['p','q'])if(p.cel[k])p.cel[k].y=R.m.elements[13]+.16+y});
    R.kolo.rotation.z=kolA();R.beb.rotation.z=kolA()+bebW;R.nak.rotation.z=nakA();R.sred.rotation.z=ile*2.07;
    rozped=mix(rozped,b?13:0,1-exp(-dt*(b?5:1.2)));wiaA+=rozped*dt;R.wia.rotation.z=wiaA;
    const o=min(.066,(sin(mA)-sin(.045))*.25);R.dzw.rotation.z=-Math.asin(o/(DR.x-PIW.x));R.drutD.position.y=R.Y+PIW.y+.02-o;
    if(krec){krec.t+=dt;if(hypot(ja.x-krec.x,ja.z-krec.z)>.6)krec=null;else if(krec.t>3.6){G.zrob('rel',{i:krec.i});krec=null}else if(krec.t>.4)kreci(5.2*(1+.25*sin(korR))*dt,krec.i)}
    if(!st?.zm){korR=kA(korP)+kOff;R.korba.position.set(KOR[korP][0],R.Y+KOR[korP][1],KZ-.03)}R.korba.rotation.z=korR;const c=R.sKor;if(c&&(st||c.kp!==korP)){c.kp=korP;const k=R.korba.position;naSwiat(k.x,k.y-.08,k.z-.05,c.p);c.q?.copy?.(c.p)}}
  return{zorro,tyk,naDrabinie:()=>!!st&&(KROKI[st.n]==='gora'||KROKI[st.n]==='dol'),stan:()=>({st:st&&{...st,f:KROKI[st.n]},f:R.pes?.map(p=>p.f===null?null:+p.f.toFixed(3)),korP,byl,mA:+mA.toFixed(3),krec:!!krec}),
    /* osoba grająca też może pokręcić: ciężar podjeżdża o kawałek */
    oferty(daje,patrzy,of,wn){if(wn!=='ladron2'||krec||st||!R.korba)return;const k=R.korba.position,p=naSwiat(k.x,k.y-.08,k.z,V());daje(patrzy(p.x,p.y,p.z,2.0,.4),()=>of('la manivela','korba','Dale cuerda',()=>{G.poznaj('la manivela','korba',null,true);if((R.pes[korP].f||0)<.02)return G.doSiebie('No gira más. Ya tiene cuerda.');krec={t:0,i:korP,x:ja.x,z:ja.z}}))},
    regula(d){const s=G.S(),T=+teraz().toFixed(3),r=s.rel||{};s.rel=d.i?{...r,x:min(.92,(r.x&&r.xt>kiedy('b')?r.x:0)+.23),xt:T}:{...r,t:min(T,+(kiedy()+6).toFixed(3))}},
    dlonie(){if(!krec)return null;const p=uchwyt(V());return[p.clone(),p.add(V(0,.02,0))]}}}
