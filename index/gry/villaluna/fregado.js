/* Mycie naczyń po kolacji. Kto sam gotuje, sam zmywa; u młynarzy gotuje Carmen, a zmywa Benito: zbiera talerze ze stołu i niesie je do kuchni.
   Kolejno: talerze na blat, deska pod ścianę, miska z haka, woda z dzbanka, ścierka na blat, zmywak do wody, a potem każdy talerz osobno:
   do miski, szorowanie, wypłukanie i dnem do góry na ścierkę. Gracz może je potem wytrzeć. Rano wszystko stoi na swoim miejscu.
   Układ jak w cocina.js: x wzdłuż ściany, z od ściany ku osobie, y od podłogi. Stoi tu: miska na haku (−.56), dzbanek (−.74) i zmywak (−.62) na półce,
   ścierka na drążku zasłonki (−.95). */
import * as X from './silnik.js';
import {kij} from './obejscia.js';
const {THREE,V,daj,grupa,klocek,toczony,kl,mix}=X,{sin,cos,PI,max,min,floor,hypot}=Math;
const gl=u=>{u=kl(u,0,1);return u*u*(3-2*u)},trap=(p,a,b,d=.4)=>gl((p-a)/d)*gl((b-p)/d);
const BX=-.70,BZ=.33,PX=-.955,PZ=.32,TAL=[-.485,.17],PL0=8.9,TM=4.8;
export const TMK=n=>PL0+n*TM+2.8,TZB=n=>n>1?n*1.5+.6:0,ORD={benito:['nico','benito','carmen','trini'],nuria:['quique','salva','nuria']},ZMYWA={carmen:'benito',salva:'nuria'},MYJE=kto=>ZMYWA[kto]||kto;

const MISKA=()=>grupa(()=>{daj('gladki',toczony([[0,0],[.088,0],[.098,.008],[.120,.092],[.127,.096],[.126,.101],[.116,.098],[.093,.012],[.084,.006],[0,.006]],36),0,0,0,0,0,0,0xf4f1e8);daj('gladki',toczony([[.1165,.0975],[.1285,.0965],[.1280,.1015],[.1165,.1020]],36),0,0,0,0,0,0,0x2c4a78)});
const DZBAN=()=>grupa(()=>{daj('gladki',toczony([[0,0],[.046,0],[.052,.008],[.062,.060],[.058,.105],[.040,.145],[.042,.178],[.048,.190],[.044,.190],[.037,.176],[.035,.146],[0,.140]],30),0,0,0,0,0,0,0xf0ede2);daj('gladki',toczony([[.0615,.052],[.0628,.060],[.0612,.070]],30),0,0,0,0,0,0,0x3f6aa0);
  const h=[[.045,.176],[.082,.172],[.098,.130],[.090,.085],[.060,.060]];for(let i=1;i<h.length;i++)kij(h[i-1][0],h[i-1][1],0,h[i][0],h[i][1],0,.0075,0x3f6aa0,'gladki',.0075);daj('gladki',new THREE.ConeGeometry(.020,.045,12).rotateZ(PI/2+.5),-.056,.180,0,0,0,0,0xf0ede2)});
const ZMYWAK=()=>grupa(()=>{daj('kolor',new THREE.SphereGeometry(.036,12,8).scale(1.15,.55,.9),0,0,0,0,0,0,0xcdb26a);for(let i=0;i<34;i++){const a=i*2.4,b=(i*.37)%1*2-1,c=Math.sqrt(1-b*b);daj('kolor',new THREE.TorusGeometry(.011+.006*((i*.61)%1),.0011,4,9),cos(a)*c*.039,b*.018,sin(a)*c*.030,a,i*1.3,i*.7,i%3?0xd8c07c:0xb89a54)}});
const SCIERKA=k=>grupa(()=>{daj('kolor',klocek(.25,.0035,.34),0,0,0,0,0,0,0xf6f2e6);for(const z of [-.140,-.122,.122,.140])daj('kolor',klocek(.2505,.0040,.008),0,0,z,0,0,0,k);for(const x of [-.105,.105])daj('kolor',klocek(.006,.0040,.3405),x,0,0,0,0,0,k)});

export function stworzFregado({G,K0,JE,kuchnie,fig}){
  const S=()=>G.S(),_a=V(),_b=V(),_e=new THREE.Euler(),_q=new THREE.Quaternion(),_r=new THREE.Quaternion();
  const poz=(o,a,b,e,l=[0,0,0])=>{const s=sin(PI*e);o.position.set(mix(a[0],b[0],e)+l[0]*s,mix(a[1],b[1],e)+l[1]*s,mix(a[2],b[2],e)+l[2]*s);_q.setFromEuler(_e.set(a[3]||0,a[4]||0,a[5]||0,'YXZ'));_r.setFromEuler(_e.set(b[3]||0,b[4]||0,b[5]||0,'YXZ'));o.quaternion.copy(_q.slerp(_r,e));o.updateMatrix()};
  const nar=(o,x,y,z)=>V(x,y,z).applyMatrix4(o.matrix),wiecz=h=>h<5?h+24:h;
  function dodaj(K){const add=q=>{K.gr.add(q);return q},{yb}=K;K.myj=MYJE(K.kto);K.ord=ORD[K.id]||[K.kto];K.m=0;K.zc=0;K.po=0;K.wz=0;K.mw=0;K.mi=add(MISKA());K.dzb=add(DZBAN());K.zmy=add(ZMYWAK());K.sci=add(SCIERKA(K.id==='kram'?0xc8402e:K.id==='luz'?0x6a4a90:0x3f6aa0));add(grupa(()=>kij(-.56,yb+.70,.002,-.56,yb+.708,.030,.004,0x8a8a8a,'metal')));
    const w=new THREE.MeshStandardMaterial({color:0xc4dcdc,roughness:.12});K.wmi=add(new THREE.Mesh(new THREE.CircleGeometry(1,28).rotateX(-PI/2),w));K.str=add(new THREE.Mesh(new THREE.CylinderGeometry(.0055,.0035,1,8).translate(0,-.5,0),w));const b=new THREE.MeshStandardMaterial({color:0xfdfdfb,roughness:.5});K.pia=[];for(let i=0;i<13;i++){const m=add(new THREE.Mesh(new THREE.SphereGeometry(.010+.010*((i*.618)%1),8,6).scale(1,.6,1),b));K.pia.push(m)}
    const n=G.LUDZIE[K.myj].i;K.zajW={cicho:1,kuch:1,v:['fregar','zmywać naczynia'],zd:[`${n} está fregando los platos.`,`${n} zmywa naczynia.`],k:[.22,yb+.10,.47],rz:{},r:t=>({poch:.13+.012*sin(t*2.6),obr:.08+.02*sin(t*1.3)})};K.zajZ={cicho:1,kuch:1,zb:1,v:['recoger la mesa','sprzątać ze stołu'],zd:[`${n} está recogiendo la mesa.`,`${n} sprząta ze stołu.`],k:[0,.85,.55],rz:{},r:t=>({poch:.12,obr:.05*sin(t*1.4)})};K.robW={v:K.zajZ.v,zd:K.zajZ.zd};spoczynek(K)}
  function czysto(K){K.m=K.zc=K.po=K.wz=K.mw=0}
  /* kiedy zaczyna się mycie, w sekundach od początku gotowania; gdy nikt nie patrzy, wszystko liczy się z godziny */
  const start=K=>K0.naT(K)+(ZMYWA[K.kto]?K0.SR+6:7)+JE+8,okno=(kto,T,n,h,cz)=>{const a=K0.od(kto)+T/K0.GODZ,z=n>1?14:6;return cz===1?h>=a&&h<a+10/K0.GODZ:h>=a&&h<a+(TMK(n)+z+4)/K0.GODZ};
  const zGodziny=(K,cel)=>{const n=K.ord.length,c=cel-start(K);K.po=c>0?9:0;K.zc=c>8?TZB(n):0;K.m=kl(c-(n>1?14:6),0,TMK(n));K.wz=K.m>0?1:0;K.mw=0};
  /* co: 1 – zbiera ze stołu, 2 – stoi przy misce */
  function trwa(id,kto,h,C,co){const K=kuchnie[id],n=(ORD[id]||[0]).length;if(C?.proba||!K||!K.wid)return okno(kto,K0.naT({kto})+(ZMYWA[kto]?K0.SR+6:7)+JE+8,n,wiecz(h),co);if(!K.mw)return false;return co===1?K.zc<TZB(n):K.zc>=TZB(n)}
  /* wszystko na swoim miejscu: tak jest w dzień */
  const REST=yb=>({mi:[-.56,yb+.580,.016,PI/2,0,0],dzb:[-.74,yb+.4185,.088,0,0,0],zmy:[-.625,yb+.440,.085,0,0,0],sci:[-.95,yb-.235,.488,PI/2,0,0]});
  function spoczynek(K){const r=REST(K.yb);for(const i in r)poz(K[i],r[i],r[i],0);K.wmi.visible=K.str.visible=false;for(const m of K.pia)m.visible=false}
  function mycie(K,dt,cel,hh){const {yb,ord}=K,n=ord.length,q=G.npc[K.myj],r=REST(yb),kon=TMK(n),u_=K.tal[K.myj];K.mR=null;
    if(K.p<K0.naT(K)||ZMYWA[K.kto]&&K.s<K0.SR){if(K.m||K.mByl){czysto(K);K.mByl=0;spoczynek(K)}return}
    if((K.je[K.myj]||0)>=JE||cel>start(K)+30)K.po+=dt;const poraH=hh<K0.od(K.kto)+start(K)/K0.GODZ+1.7;K.mw=K.po>6&&K.m<kon&&poraH?1:0;
    const blisko=q&&q.iz&&!q.iz.tr.length&&q.zaj?.kuch&&(q.zajS||0)>.45,przyM=blisko&&!q.zaj.zb&&hypot(q.x-K.poz.x,q.z-K.poz.z)<.35,R={},roz=G.rozm(K.myj);
    if(K.mw&&n>1&&K.zc<TZB(n)&&blisko&&q.zaj.zb&&!roz)K.zc+=dt;
    if(K.mw&&n===1&&!q.siad&&q.iz&&K.wz<1)K.wz=min(1,K.wz+dt/.8);
    const szor=(K.m-PL0)/TM,wS=szor>0&&szor<n&&szor%1>.16&&szor%1<.68;if(K.mw&&przyM&&(n===1?K.wz>=1:K.zc>=TZB(n))&&!(roz&&wS))K.m=min(kon,K.m+dt);
    const m=K.m,niesie=m<1&&(n===1?K.wz>0:K.zc>0);if(m>0||K.zc>0||K.wz>0)K.mByl=1;if(!K.mByl)return;
    /* gdzie w łapach jest stos talerzy */let st=null;if(m<1&&q?.iz){fig(q);const h=q.h/q.s;st=V(0,(n>1?.64:.42)*h,.345*h).applyMatrix4(q.b.m.matrixWorld).applyMatrix4(K.Mi)}
    /* deska */if(m>1){const e=gl((m-1.05)/1.0);poz(K.des,[-.79,yb+.010,.30],[-.90,yb+.126,.045,PI/2-.14,0,0],e,[0,.10,.06]);if(m<2.05)for(const i of [1,2])R[i]={k:'des',p:nar(K.des,i>1?.165:-.165,0,.09)}}
    /* miska z haka na blat */{const e=gl((m-2.2)/1.4);poz(K.mi,r.mi,[BX,yb+.001,BZ],e,[0,.04,.20]);if(m>2.0&&m<3.7)for(const i of [1,2])R[i]={k:'mi',p:nar(K.mi,i>1?.128:-.128,.070,.02)}}
    /* woda z dzbanka */{const u=m-3.8,e=gl(u/.7)*(1-gl((u-2.1)/.7)),tl=gl((u-.65)/.35)*(1-gl((u-1.85)/.3));poz(K.dzb,r.dzb,[BX+.165,yb+.255,BZ,0,0,1.22*tl],e,[0,.05,.10]);if(u>-.05&&u<2.75)R[2]={k:'dzb',p:nar(K.dzb,.088,.115,0)};const w=gl((u-.9)/1.1),y=yb+.012+.046*w,f=.090+.016*w;K.wmi.visible=w>.02;K.wmi.position.set(BX,y+.0008*sin(m*6),BZ);K.wmi.scale.set(f,1,f);const l=tl>.86&&m<6;K.str.visible=l;if(l){const p=nar(K.dzb,-.078,.196,0);K.str.position.copy(p);K.str.scale.set(1,max(.01,p.y-y),1);if(!K.lal){K.lal=1;G.dzw(K,'leje')}}else K.lal=0}
    /* ścierka na blat */{const e=gl((m-6.7)/.95);poz(K.sci,r.sci,[PX,yb+.005,PZ],e,[0,.10,.12]);if(m>6.55&&m<7.6)for(const i of [1,2])R[i]={k:'sci',p:nar(K.sci,i>1?.120:-.120,.004,.15)}}
    /* talerze: rząd zbierania k, mycia j */const kM=PL0+n*TM,suche=wytarte(K);let zlap=null;
    ord.forEach((id,k)=>{const t=K.tal[id],j=n-1-k,u=m-PL0-j*TM,s0=[TAL[0],yb+.0145*k,TAL[1]];t.zup.visible=t.zup.visible&&m<=0;
      if(m<1){if(n>1){const c=K.zc-k*1.5,e=gl((c-.55)/.75);if(c<=0||!st)return;const g=[st.x,st.y+.0145*k,st.z];poz(t,[t.st.x,t.st.y,t.st.z],g,e,[0,.08,0]);_a.copy(st).sub(t.st).setY(0).normalize();if(c<1.42)zlap={i:_b.set(1,0,0).transformDirection(q.b.m.matrixWorld).dot(V().copy(t.st).applyMatrix4(K.M).sub(V(q.x,0,q.z)))>0?1:2,p:V().copy(t.position).addScaledVector(_a,.10*(1-e)).add(V(0,.030,0))}}
        else if(st){const g=[st.x,st.y,st.z];poz(t,[t.st.x,t.st.y,t.st.z],g,gl(K.wz),[0,.04,0])}
        if(m>0&&st)poz(t,[st.x,st.y+.0145*k,st.z],s0,gl(m/.85),[0,.05,0]);return}
      if(u<=0)return poz(t,s0,s0,0);const e1=gl(u/.65),e2=gl((u-3.95)/.7),pl=trap(u,3.05,3.95,.35),kol=trap(u,.75,3.2,.3);
      if(e2<=0)poz(t,s0,[BX+.004*sin(u*5.2)*kol,yb+.122+.075*pl-.022*trap(u,2.95,3.45,.2),BZ-.012,1.08+.05*sin(u*2.6)*kol,.10*sin(u*2.6)*kol,0],e1,[0,.09,.02]);
      else{const w=j<n-suche?0:gl(K.wyt?.[j]??0);poz(t,[BX,yb+.122+.075*pl,BZ-.012,1.08,0,0],[PX,yb+.0445+.0135*j,PZ-.045,PI,0,0],e2,[0,.07,.05]);if(w>0)poz(t,[PX,yb+.0445+.0135*j,PZ-.045,PI,0,0],[TAL[0],yb+.0145*(n-1-j),TAL[1],0,0,0],w,[0,.16,.06])}
      if(u<4.62){R[1]={k:'t'+j,p:nar(t,-.098,.034,.035)};if(u<.72||u>3.5)R[2]={k:'t'+j,p:nar(t,.098,.034,.035)}}});
    /* zmywak: z półki do miski, potem w kółko po talerzu */{const u=(m-PL0)%TM,a=u*5.4,w=m>PL0&&m<kM?trap(u,.72,3.25,.32):0,e=gl((m-7.75)/.85)*(1-gl((m-kM-1.5)/.9)),wo=[BX+.050,yb+.062,BZ+.055];poz(K.zmy,r.zmy,wo,e,[0,.06,.14]);if(w>0){const id=ord[n-1-floor((m-PL0)/TM)],t=K.tal[id],p=nar(t,.050*cos(a),.040,.048*sin(a));K.zmy.position.lerp(p,w);K.zmy.quaternion.slerp(t.quaternion,w);if(!R[2])R[2]={k:'zmy',p:V().copy(K.zmy.position).add(V(.01,.022,.024))};const z=floor(a/PI);if(z!==K.zz&&dt){K.zz=z;G.dzw(K,'szor')}}else if(m>7.65&&m<8.6||m>kM+1.4&&m<kM+2.5)R[2]={k:'zmy',p:V().copy(K.zmy.position).add(V(.01,.022,.020))}}
    /* łyżki: na talerzach, w wodzie, na ścierce */ord.forEach((id,k)=>{const l=K.lys[id],t=K.tal[ord[n-1]];if(m<=7.9){const jest=n>1?gl((K.zc-k*1.5-.55)/.75):gl(K.wz);if(jest<=0&&m<=0)return;const p=n>1&&m<=0?st?V(st.x-.02+.016*k,st.y+.036+.0145*kl((K.zc-1)/1.5,0,n-1),st.z-.05):V().copy(l.position):nar(t,-.02+.016*k,.036,-.05);poz(l,[l.sp.x,l.sp.y,l.sp.z,0,l.sk,0],[p.x,p.y,p.z,0,.25*k-.3,0],m>0?1:jest);return}
      const wo=[BX-.03+.018*k,yb+.022,BZ-.085,0,.12*k-.2,0],g=nar(t,-.02+.016*k,.036,-.05),e=gl((m-8.0)/.7),f=gl((m-kM-.25)/1.0);if(f<=0)poz(l,e<1?[m<PL0?TAL[0]-.02+.016*k:wo[0],yb+.0145*(n-1)+.036,TAL[1]-.05,0,.25*k-.3,0]:wo,wo,e,[0,.09,.03]);else poz(l,wo,[PX-.075,yb+.013,PZ+.112+.017*k,0,PI/2,0],f,[0,.11,.04])});
    if(m>7.95&&m<8.75)R[1]={k:'lys',p:V().copy(K.lys[ord[0]].position).add(V(0,.02,.07))};if(m>kM+.05&&m<kM+1.3)R[1]={k:'lys',p:V().copy(K.lys[ord[0]].position).add(V(.03,.03,.03))};
    /* piana */const pi=gl((m-8.2)/2.5)*(1-.55*gl((m-kon+1)/1));K.pia.forEach((b,i)=>{b.visible=pi>.05;const a=i*2.4+m*.12,d=.024+.076*Math.sqrt((i+.5)/13);b.position.set(BX+sin(a)*d,yb+.060+.002*sin(m*3+i),BZ+cos(a)*d);b.scale.setScalar(max(.01,pi*(.8+.25*sin(m*1.7+i*1.9))))});
    if(floor(m)!==K.mS&&dt){K.mS=floor(m);const u=(m-PL0)%TM;if(m>PL0&&m<kM&&(u<1&&u>.0||u>3&&u<4))G.dzw(K,'chlup')}if(K.mG!==floor((m-PL0+.25)/TM)&&m>PL0){K.mG=floor((m-PL0+.25)/TM);if(m>PL0+4&&dt)G.dzw(K,'stuk')}
    /* łapy */if(niesie&&q?.iz&&q.iz.s!=='spi'&&st){const os=_b.set(1,0,0).transformDirection(q.b.m.matrixWorld),c=V();if(n>1&&K.zc<TZB(n)){const o=zlap?.i===1?2:1;if(zlap)R[zlap.i]={k:'zb'+floor(K.zc/1.5),p:zlap.p};R[o]={k:'stos',p:c.copy(st).applyMatrix4(K.M).addScaledVector(os,o>1?-.105:.105).applyMatrix4(K.Mi).add(V(0,.02,0))}}else if(m<.9)for(const o of [1,2])R[o]={k:'stos',p:V().copy(st).lerp(K.tal[ord[0]].position,m>0?1:0).applyMatrix4(K.M).addScaledVector(os,o>1?-.112:.112).applyMatrix4(K.Mi).add(V(0,.028,0))};if(!q.zaj)q.robi=K.robW}
    if(m<=0?niesie:przyM&&m<kon)K.mR=R}
  /* ---------- wycieranie: robi je gracz, stan jest wspólny ---------- */
  const dzien=()=>S().dz-(S().h<5?1:0),ile=id=>{const s=S().susz;return s&&s.dz===dzien()?s.l[id]||0:0};
  function wytarte(K){const n=K.ord.length,c=min(n,ile(K.id));K.wyt??=[];for(let j=0;j<n;j++)K.wyt[j]=j>=n-c?min(1,(K.wyt[j]||0)+(K.dt||0)/.9):0;return c}
  function regula(kto,d){if(!kuchnie[d.id]&&!K0.jest(d.id))return false;let s=S().susz;if(!s||s.dz!==dzien())s=S().susz={dz:dzien(),l:{}};s.l[d.id]=min((ORD[d.id]||[0]).length,(s.l[d.id]||0)+1);return true}
  const mokre=K=>K.m>=PL0+K.ord.length*TM&&ile(K.id)<K.ord.length,gdzie=K=>V(PX,K.yb+.05+.0135*(K.ord.length-ile(K.id)),PZ-.045).applyMatrix4(K.M);
  function cele(K,e,m){const g=(o,y=0)=>V().copy(o.position).add(V(0,y,0)).applyMatrix4(K.M);e(['el barreño','miska do zmywania'],K.m>2.9?g(K.mi,.05):V(-.56,K.yb+.58,.06).applyMatrix4(K.M),.12,m);e(['la jarra','dzbanek'],g(K.dzb,.09),.09,m);e(['el estropajo','zmywak'],g(K.zmy),.05,m);e(['el paño de cocina','ścierka kuchenna'],K.m>7?V(PX+.09,K.yb+.01,PZ+.13).applyMatrix4(K.M):g(K.sci),.11,m);if(K.m>PL0)e(['la espuma','piana'],V(BX,K.yb+.066,BZ).applyMatrix4(K.M),.08,m)}
  return{dodaj,czysto,zGodziny,trwa,mycie,regula,mokre,gdzie,cele}}
export const SLOWA_FREGADO=()=>[['el barreño','miska do zmywania'],['la jarra','dzbanek'],['el estropajo','zmywak'],['el paño de cocina','ścierka kuchenna'],['la espuma','piana'],['fregar','zmywać naczynia'],['secar','wycierać, suszyć'],['recoger la mesa','sprzątać ze stołu']];
