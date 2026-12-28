/* Opuszczone domy, każdy zniszczony inaczej:
   – PUENTE: dom przy moście; runął narożnik i pół dachu, na podłodze leży połamany stół, a w izbie wyrósł figowiec,
   – PASTOR: okrągła chatka pasterza z kamieni bez zaprawy, na wzgórzu za kanionem; połowa kopuły leży w środku,
   – CARBON: dom węglarza w lesie; zostały niskie mury w mchu i bluszczu i sam komin.
   Świat budują ruinas() (wywołuje je swiat.js), a to, co można zrobić, stworzRuinas() w gra.js: figi, nacięcia na odrzwiach, dzwonek. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {kij,obrecz} from './obejscia.js';
import {bezKwiatow} from './izby.js';
import {drzewko as drzewoOwocowe,owoceD} from './arboles.js';
import {siedzisko} from './asiento.js';
import {RUDAS as RUDAS_,MYSLI} from './ruinas-dane.js';import {LUGARES,RUDAS_CUESTA,stworzCuestaR} from './cuesta-recuerdos.js';import {LUGARES_MONTE,RUDAS_MONTE,stworzMonteR} from './monte-recuerdos.js';import {zawczasu} from './zawczasu.js';import {stworzAguadores} from './aguadores.js';
const {THREE,V,w,tu,macierz,daj,grupa,scena,klocek,decha,walec,toczony,rng,fbm,pek,cienPod,slowo,H}=X,{sin,cos,PI,abs,min,max,tan,hypot,floor,atan2,sqrt,pow}=Math;
const gl=(a,b,x)=>{const u=min(1,max(0,(x-a)/(b-a)));return u*u*(3-2*u)},na=(x,y,z,ry,f,rx=0,rz=0)=>w(macierz(x,y,z,ry,rx,rz),f);
const wytnij=(x,z,a,b)=>w(macierz(x,0,z),()=>{const m=tu().clone().invert();X.WYCIETE.push({m:m.elements,a,b});bezKwiatow(k=>{const p=V(k.x,0,k.z).applyMatrix4(m);return abs(p.x)<a+.1&&abs(p.z)<b+.1})});
export const PUENTE={x:64.4,z:27.0,A:4.1,B:2.6,H:2.55,T:.46,s:.42,dx:.35},PASTOR={x:143.4,z:-36.4,R:1.62,T:.46},CARBON={x:-88.6,z:96.6,A:3.0,B:2.25,T:.44};
/* ---------- kamień: nieregularna bryła, każda inna; na każdym jeden kamień z rysunku muru, bez fug ---------- */
let nrK=0;const KA=[0xd8ccb2,0xcabca0,0xe0d6c0,0xbfb094,0xd2c4a6,0xb8ab95];
function kamulec(a,b,c){const g=new THREE.BoxGeometry(a,b,c,2,2,2),p=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal,s=nrK++*7.31,ci=nrK%3,ri=(nrK*5)%6,sz=(x,y,z,k)=>{const q=sin(x*127.1+y*311.7+z*74.7+s+k*41.3)*43758.5453;return q-floor(q)-.5};
  for(let i=0;i<p.count;i++){const x=p.getX(i)/a*2,y=p.getY(i)/b*2,z=p.getZ(i)/c*2,d=pow(pow(abs(x),5)+pow(abs(y),5)+pow(abs(z),5),.2)||1,q=max(1,d),kx=Math.round(x),ky=Math.round(y),kz=Math.round(z),J=.13;
    const X_=(x/q+sz(kx,ky,kz,0)*J)*a/2,Y=(y/q+sz(kx,ky,kz,1)*J)*b/2,Z=(z/q+sz(kx,ky,kz,2)*J)*c/2,ox=abs(n.getX(i))>.5,oy=abs(n.getY(i))>.5;p.setXYZ(i,X_,Y,Z);
    u.setXY(i,(ci+.5+(ox?z:x)*.30-(ri%2)*.5)/3,(ri+.5+(oy?z:y)*.30)/6)}
  g.computeVertexNormals();return g}
/* wapien z pola jest szary, a rysunek muru brązowy, więc kolor go chłodzi i rozjaśnia */const WAP=[[1.62,1.86,2.40],[1.48,1.70,2.18],[1.74,1.96,2.46],[1.36,1.58,2.06],[1.66,1.82,2.22]];let wapien=false;
const barwaK=(r,mech=0)=>{const k=(wapien?new THREE.Color().setRGB(...WAP[floor(r()*WAP.length)]):new THREE.Color(KA[floor(r()*KA.length)])).multiplyScalar(.86+r()*.22);if(wapien&&mech>0)return k.lerp(new THREE.Color().setRGB(.72,1.02,.62),mech);return mech>0?k.lerp(new THREE.Color(0x7f8f52),mech):k};
/* Mur układany rzędami. o: L – długość, T – grubość, h(x) – ile z niego zostało, otw – otwory [x1,x2,y1,y2], mech(x,y) – omszenie, zapr – kolor zaprawy
   (brak: mur bez zaprawy), gdzie(x,y,f) – ustawienie kamienia; domyślnie prosty mur wzdłuż x */
function mur(o,nr){const r=rng(nr),{L,T,h,otw=[],mech=()=>0,skal=1}=o,gdzie=o.gdzie||((x,y,f)=>na(x,y,0,0,f)),wOtw=(x,y,m=0)=>otw.find(q=>x>q[0]-m&&x<q[1]+m&&y>q[2]-m&&y<q[3]+m);let Hm=0;for(let x=-L/2;x<=L/2;x+=.1)Hm=max(Hm,h(x));
  let y=-.22;while(y<Hm){const rh=(.15+r()*.11)*skal,cy=y+rh/2;let x=-L/2-r()*.10;while(x<L/2-.06){let b=(.22+r()*r()*.42)*skal,x2=min(L/2,x+b);const q=wOtw((x+x2)/2,cy)||wOtw(x+.02,cy);let x1=max(-L/2,x);x=x2;if(L/2-x2<.10)x=x2=L/2;
        /* przy otworach kamień kończy się równo z węgarem */
        if(q){if(x1<q[0]&&q[0]-x1>.10)x2=q[0];else if(x2>q[1]&&x2-q[1]>.10)x1=q[1];else continue}else{const p=wOtw(x2-.02,cy);if(p){if(p[0]-x1<.08)continue;x2=p[0]}}
        const cx=(x1+x2)/2,ost=h(cx)-cy;if(ost<-.02||ost<.05&&r()<.4)continue;const lu=ost<rh?1:0;
        gdzie(cx,cy,()=>daj('mur',kamulec(x2-x1+.012,rh+.010,T+(r()-.5)*.07),0,0,(r()-.5)*.02,(r()-.5)*(lu?.30:.035),(r()-.5)*(lu?.14:.02),(r()-.5)*(lu?.18:.03),barwaK(r,mech(cx,cy)))) }
    y+=rh}
  if(o.zapr!==undefined)for(let x=-L/2+.07;x<L/2-.10;x+=.24){const cx=min(x+.12,L/2-.19),g=h(cx)-.16;const c=[[-.25,g]];for(const q of otw)if(cx>q[0]-.16&&cx<q[1]+.16){const [a,b]=c.pop();if(q[2]>a+.05)c.push([a,q[2]-.10]);if(b>q[3])c.push([q[3]+.10,b])}
    for(const [a,b] of c)if(b-a>.05)gdzie(cx,(a+b)/2,()=>daj('tynk',klocek(.25,b-a,T-.075),0,0,0,0,0,0,o.zapr))}}
/* Płat tynku o wykruszonym brzegu: f(x,y)>0 tam, gdzie się jeszcze trzyma; brzeg ma grubość, więc rzuca cień */
function tynk(x1,x2,y1,y2,f,z,k,g=.028,s=.11){const nx=Math.ceil((x2-x1)/s),ny=Math.ceil((y2-y1)/s),P=[],U=[],F=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)F.push(f(x1+i*s,y1+j*s));
  const tr=(a,b,c)=>{for(const q of [a,b,c]){P.push(q[0],q[1],g);U.push(q[0]*.42,q[1]*.42)}},bok=(a,b)=>{for(const [q,d] of [[a,g],[a,-.03],[b,g],[b,g],[a,-.03],[b,-.03]]){P.push(q[0],q[1],d);U.push(q[0]*.42,q[1]*.42+d)}};
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const r=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>({p:[x1+a*s,y1+b*s],v:F[b*(nx+1)+a]})),w_=[],kr=[];
    for(let q=0;q<4;q++){const A=r[q],B=r[(q+1)%4];if(A.v>0)w_.push(A.p);if(A.v>0!==B.v>0){const t=A.v/(A.v-B.v),c=[A.p[0]+(B.p[0]-A.p[0])*t,A.p[1]+(B.p[1]-A.p[1])*t];w_.push(c);kr.push(c)}}
    for(let q=1;q<w_.length-1;q++)tr(w_[0],w_[q],w_[q+1]);if(kr.length===2){bok(kr[0],kr[1]);bok(kr[1],kr[0])}}
  if(!P.length)return;const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setIndex([...Array(P.length/3).keys()]);G.computeVertexNormals();daj('tynk',G,0,0,z,0,0,0,k)}
const szum=(x,y,n)=>fbm((x*.061+.31+n*.173)%1,(y*.061+.47+n*.071)%1,16,4,n+3);
/* rumowisko: ziemia z zaprawą, a w niej kamienie i dachówki, najwięcej u góry i na skraju */
function rumowisko(x,z,R,h,nr,{ka=40,da=0,k=0xa3927a,sz=1,y0=()=>0}={}){const r=rng(nr),fh=(a,b)=>{const d=hypot(a/sz,b)/R*(1+.22*sin(atan2(a,b)*3+nr)+.10*sin(atan2(a,b)*7));return h*pow(max(0,1-d*d),1.25)*(1+.35*(fbm(.5+a*.04,.5+b*.04,12,4,nr)-.5))};
  w(macierz(x,0,z),()=>{const g=new THREE.PlaneGeometry(2.3*R*sz,2.3*R,26,26).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getZ(i),q=fh(a,b);p.setY(i,q>.002?q+(fbm(.5+a*.11,.5+b*.11,16,3,nr+7)-.5)*.09-.02:-.25)}g.computeVertexNormals();const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*1.6,u.getY(i)*1.6);daj('tynk',g,0,0,0,0,0,0,k);
    for(let i=0;i<ka;i++){const a=r()*6.283,q=R*(.12+.92*sqrt(r())),m=(.10+r()*r()*.26)*(1.1-.4*q/R),X_=sin(a)*q*sz,Z=cos(a)*q;daj('mur',kamulec(m*1.3,m*.8,m),X_,fh(X_,Z)+m*.12+y0(X_,Z),Z,r()*6,(r()-.5)*.8,(r()-.5)*.8,barwaK(r))}
    for(let i=0;i<da;i++){const a=r()*6.283,q=R*(.05+.98*sqrt(r())),X_=sin(a)*q*sz,Z=cos(a)*q;X.dachowka(tu().clone().multiply(macierz(X_,fh(X_,Z)+.045+r()*.03,Z,r()*6.283,(r()-.5)*.9,r()<.5?PI+(r()-.5)*.6:(r()-.5)*.6)),.58+r()*.5,r())}})}
/* bluszcz pnie się po ścianie: gęsty przy korzeniu, ku górze rzednie; f(x) – jak wysoko sięga */
const bluszcz=(L,f,z,kier,nr,ile)=>{const r=rng(nr);for(let i=0;i<ile;i++){const x=(r()-.5)*L,g=f(x);if(g<.15)continue;const y=g*pow(r(),1.25),s=.26+r()*.16;pek('hiedra',x,y,z+kier*(.03+r()*.07),(r()-.5)*.5,.35,kier,s,.62+.50*r()*(y>g*.7?1.15:.9))}};
const pokrzywy=(l,nr)=>{const r=rng(nr);for(const [x,z,R,ile] of l)for(let i=0;i<ile;i++){const a=r()*6.283,q=R*sqrt(r()),X_=x+sin(a)*q,Z=z+cos(a)*q,h=.45+r()*.40,p=V(X_,0,Z).applyMatrix4(tu()),y=W.ziemia(p.x,p.z)-tu().elements[13],px=(r()-.5)*.16,pz=(r()-.5)*.16;kij(X_,y-.03,Z,X_+px,y+h,Z+pz,.0055,0x5f7a34,'kolor',.0035);for(let j=0;j<5;j++){const t=.28+j*.18;pek('ortiga',X_+px*t,y+h*t-.05,Z+pz*t,(r()-.5)*.6,1,(r()-.5)*.6,.30-.03*j,.72+.10*j)}}};

/* ================= dom przy moście ================= */
function domPrzyMoscie(){const {A,B,T,s,dx}=PUENTE,Hs=PUENTE.H,r=rng(4471),yy=H(PUENTE.x,PUENTE.z)-.02,top=Hs+tan(s)*B,LZ=2*A+T,Lb=2*B-T;
  w(macierz(PUENTE.x,yy,PUENTE.z),()=>{const po=(x,n,a=.16)=>(szum(x*1.7,n,n)-.5)*2*a;
    /* ile zostało z każdej ściany; narożnik od frontu po lewej runął */
    const hF=x=>x>dx+.4?Hs:x>dx-.9?2.36+po(x,1,.05):max(.26,.34+2.0*gl(-3.1,-.75,x)+po(x,2)),hL=t=>max(.24,.42+1.95*gl(1.6,-2.1,t)+po(t,3)),hT=x=>x>-1.1?Hs:max(1.2,Hs-.62*gl(-1.1,-3.2,x)+po(x,4)),hP=t=>Hs+tan(s)*max(0,B-abs(t))-.03;
    const drz=[dx-.55,dx+.55,-.3,2.02],oF=[2.05,2.90,.95,1.90],oT=[-2.75,-2.25,1.25,1.80],oP=[1.30,1.72,1.15,1.70],Z_=0xb7a588;
    na(0,0,B,0,()=>mur({L:LZ,T,h:hF,otw:[drz,oF],zapr:Z_},11));na(0,0,-B,0,()=>mur({L:LZ,T,h:hT,otw:[oT],zapr:Z_},12));
    na(-A,0,0,-PI/2,()=>mur({L:Lb,T,h:hL,zapr:Z_},13));na(A,0,0,PI/2,()=>mur({L:Lb,T,h:t=>hP(t),otw:[oP],zapr:Z_},14));
    /* tynk trzyma się tam, gdzie osłania go dach; w środku był niebieski, jak bielona izba w tych stronach */
    const wo=(x,y,l)=>l.every(q=>x<q[0]-.05||x>q[1]+.05||y<q[2]-.05||y>q[3]+.05)?1:-1,ZE=0xf1e6cb,NI=0x9fc0cf,f=(h,l,n,prog)=>(x,y)=>min(h(x)-y-.10,(szum(x*2.1,y*2.1,n)-prog(x,y))*2.4,wo(x,y,l)),d2=T/2+.012;
    na(0,0,B,0,()=>{tynk(-A,A+T/2,.02,Hs,f(hF,[drz,oF],21,(x,y)=>.56-.20*gl(.6,3.2,x)-.14*gl(.9,2.3,y)+.16*gl(.7,.0,y)),d2,ZE);na(0,0,0,PI,()=>tynk(-A,A,.02,Hs,f(x=>hF(-x),[drz,oF].map(q=>[-q[1],-q[0],q[2],q[3]]),22,(x,y)=>.52-.22*gl(-.4,-3,x)+.12*gl(.6,0,y)),d2,NI))});
    na(0,0,-B,0,()=>{tynk(-A,A-T/2,.02,Hs,f(hT,[oT],23,(x,y)=>.54-.22*gl(-.6,1.8,x)+.10*gl(.6,0,y)),d2,NI);na(0,0,0,PI,()=>tynk(-A-T/2,A+T/2,.02,Hs,f(x=>hT(-x),[oT].map(q=>[-q[1],-q[0],q[2],q[3]]),24,(x,y)=>.55-.10*gl(1,2.4,y)+.18*gl(.8,0,y)),d2,ZE))});
    na(A,0,0,PI/2,()=>{tynk(-B-T/2,B+T/2,.02,top,f(t=>hP(t)-.02,[oP],25,(x,y)=>.50-.10*gl(1,2.6,y)+.16*gl(.7,0,y)),d2,ZE);na(0,0,0,PI,()=>tynk(-B+T/2,B-T/2,.02,top,f(t=>hP(-t)-.05,[[-oP[1],-oP[0],oP[2],oP[3]]],26,(x,y)=>.40-.06*gl(.6,2,y)+.10*gl(.4,0,y)),d2,NI))});
    na(-A,0,0,-PI/2,()=>tynk(-B,B,.02,2.3,f(hL,[],27,(x,y)=>.57+.10*gl(.6,0,y)),d2,ZE));
    /* nadproża i odrzwia; na prawym słupku nacięcia */
    const ST=0x7c6c58,SZ=0x978672;for(const e of [-1,1])daj('drewno',klocek(1.75,.17,.17),dx+.05,2.12,B+e*.13,0,0,e*.006,ST);daj('drewno',klocek(1.25,.13,T-.04),2.475,1.98,B,0,0,0,ST);daj('drewno',klocek(.80,.11,T-.04),-2.5,1.87,-B,0,0,0,ST);daj('drewno',klocek(T-.04,.11,.72),A,1.77,-1.51,0,0,0,ST);na(A,1.42,-1.51,0,()=>{GDZIE.okno=tu().clone()});slowo('el ventanuco','małe okienko',A,1.42,-1.51,.22);
    for(const e of [-1,1])daj('drewno',decha(2.06,.13,.11),dx+e*.485,1.0,B-.06,PI/2,0,PI/2,SZ);
    na(dx+.485-.057,0,B-.06,-PI/2,()=>{GDZIE.slup=tu().clone();for(const [y,q] of NACIECIA)daj('kolor',klocek(.046,.0075,.010),q?.030:-.030,y,.0,0,0,(sin(y*50))*.07,0x2c2219)});slowo('la muesca','nacięcie w drewnie',dx+.42,1.18,B-.06,.10);
    /* okno bez szyb, jedna okiennica wisi na dolnym zawiasie */
    daj('drewno',klocek(.90,.05,.07),2.475,.99,B+.05,0,0,0,SZ);for(const e of [-1,1])daj('drewno',klocek(.05,.90,.07),2.475+e*.40,1.42,B+.05,0,0,0,SZ);daj('drewno',klocek(.045,.42,.05),2.475,1.70,B+.05,0,0,.10,SZ);
    const okienn=()=>{for(let i=0;i<4;i++)if(i!==2)daj('drewno',decha(.88,.105,.022),-.17+i*.110,0,0,0,0,PI/2,[0x5f8a92,0x56808a,0x678f94,0x5a858c][i]);for(const y of [-.28,.28])daj('drewno',klocek(.44,.07,.022),0,y,-.022,0,0,0,0x50767e);daj('zelazo',klocek(.20,.022,.006),-.12,-.28,.014,0,0,0,0x6a4630)};
    na(1.86,1.28,B+T/2+.07,.10,okienn,0,-.30);na(3.32,.40,B+T/2+.34,.5,okienn,-1.05,.25);slowo('la contraventana','okiennica',1.86,1.3,B+T/2+.1,.36);
    /* drzwi leżą na progu do środka */
    na(dx-.10,.075,B-1.25,.16,()=>{for(let i=0;i<5;i++)daj('drewno',decha(1.94,.196,.040),-.40+i*.2,(i%2)*.004,0,PI/2,PI/2,0,[0x7d5231,0x74492b,0x84583a,0x6f4a30,0x7a5034][i]);for(const z of [-.62,.62])daj('drewno',klocek(.98,.045,.12),0,.040,z,0,0,0,0x65452e);daj('zelazo',obrecz(.055,.010,18).rotateX(PI/2),.30,.050,.08,0,0,0,0x7a4a30)},-.045);slowo('la puerta rota','wyłamane drzwi',dx-.1,.15,B-1.25,.55);
    /* dach: kalenica, krokwie, deski i dachówka, coraz rzadsze w stronę wyrwy */
    const KR=0x6f5a44,sk=(B+.45)/cos(s),kon=(e,j)=>(e>0?1.75:.35)+(szum(j*3.1,e*2+3,31)-.5)*1.9;daj('drewno',klocek(5.0,.17,.15),A-2.35,top-.10,0,0,0,0,KR);
    for(let i=0;i<9;i++){const x=A-.28-i*.80;for(const e of [-1,1]){const g=kon(e,sk*.5)-.5,pel=x>g,zl=!pel&&x>g-1.7;if(!pel&&!zl)continue;const L=pel?sk-.05:sk*(.30+.25*r());/* złamana krokiew trzyma się muru */if(zl&&(e>0?hF(x):hT(x))<2.2)continue;na(x,top-.13,0,e>0?0:PI,()=>daj('drewno',klocek(.085,.12,L),0,pel?-L/2*sin(s):-(sk-L/2)*sin(s),pel?L/2*cos(s):(sk-L/2)*cos(s),0,s+(zl?.05+r()*.12:0),0,new THREE.Color(KR).multiplyScalar(.85+r()*.3)))}}
    for(const x of [2.55,.55])daj('drewno',klocek(.16,.18,2*B+.2),x,Hs-.04,0,0,0,0,KR);
    const NR=Math.ceil(sk/.40),K=.235,A2=A+.30;for(const e of [-1,1])na(0,top+.05,0,e>0?0:PI,()=>{for(let j=0;j<NR;j++){const d=(j+.5)*.40,g=kon(e,d),L=A2-g+.14,cx=(g-.14+A2)/2;/* pod dachówką deski z prześwitami */if(L>.2)for(const q of [-.095,.095])daj('drewno',decha(L,.022,.17),(e>0?1:-1)*(cx+(r()-.5)*.06),-sin(s)*(d+q)-.045,cos(s)*(d+q),0,s,0,new THREE.Color(0x85705a).multiplyScalar(.82+r()*.3));
        for(let i=0;;i++){const x=A2-(i+.25)*K;if(x<g)break;for(const u of [0,1]){if(x<g+.55&&r()<.45*(1-(x-g)/.55)+.10||r()<.018)continue;const lu=x<g+.4?1:.35;X.dachowka(tu().clone().multiply(macierz((e>0?1:-1)*(x-u*K/2),-sin(s)*d+(u?.075:.028)+(r()-.5)*.012,cos(s)*d,(r()-.5)*.16*lu,s+(u?-.045:-.02)+(r()-.5)*.08*lu,u?0:PI)),.60+r()*.5,r())}}}});
    for(let i=0;i<9;i++){const x=A+.25-i*.38;X.dachowka(tu().clone().multiply(macierz(x,top+.09,0,PI/2,0,(r()-.5)*.1,V(1.25,1.25,1))),.62+r()*.4,r())}
    /* złamana kalenica zwisa do środka, obok spadły krokwie */
    const bel=(a,b,g,k)=>{const q=V(...a),c=V(...b),d=c.clone().sub(q),L=d.length();const G=klocek(g,g*1.1,L);G.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,0,1),d.normalize()));daj('drewno',G,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,0,0,0,k)};
    bel([-.70,top-.20,.05],[-3.0,.42,.75],.15,KR);bel([-1.0,2.42,-2.45],[-2.55,.30,-.35],.095,0x75604a);bel([-3.7,.50,-1.3],[-1.55,.42,1.05],.095,0x6a543f);bel([-3.95,.62,1.9],[-2.2,.36,2.9],.085,0x75604a);slowo('la viga','belka',-1.75,1.55,.38,.40);
    rumowisko(-2.75,1.25,1.85,.62,51,{ka:46,da:62});w(macierz(-4.35,0,2.95),()=>{});rumowisko(-4.25,2.75,1.25,.30,52,{ka:26,da:14});rumowisko(1.2,0,.9,.10,53,{ka:3,da:9,k:0x9a8870});slowo('los escombros','gruz',-2.9,.55,1.4,.8);slowo('la teja','dachówka',-2.2,.50,.75,.16);
    /* palenisko z okapem przy szczycie i komin nad dachem */
    na(A-T/2,0,.10,-PI/2,()=>{daj('mur',klocek(1.45,.22,.80,.8),0,.09,.40,0,0,0,0xb9aa90);for(const e of [-1,1])for(let i=0;i<7;i++)na(e*.66,.28+i*.18,.24,0,()=>daj('mur',kamulec(.20,.185,.46),0,0,0,0,0,0,barwaK(r)));daj('drewno',klocek(1.62,.15,.16),0,1.58,.48,0,0,.012,0x5e4b3a);
      const g=new THREE.CylinderGeometry(.36,.98,1.5,4,1).rotateY(PI/4),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,max(0,p.getZ(i)*.62+.02));g.computeVertexNormals();daj('tynk',g,0,2.38,.0,0,0,0,0xd9d2c2);/* sadza */daj('kolor',klocek(1.14,1.30,.02),0,.86,.052,0,0,0,0x1d1916);daj('kolor',klocek(1.30,.012,.70),0,.205,.40,0,0,0,0x3a332c);
      for(let i=0;i<7;i++)kij((r()-.5)*.5,.23,.30+r()*.2,(r()-.5)*.6,.24+r()*.05,.35+r()*.25,.018,0x2a2420,'kora');/* łańcuch z haczykiem na kociołek */for(let i=0;i<11;i++)daj('zelazo',obrecz(.021,.0045,10,PI*2).scale(.7,1,1),0,1.52-i*.036,.33,i%2*PI/2,0,0,0x6b4a38);
      na(.24,.30,.52,.7,()=>{daj('zelazo',toczony([[0,0],[.10,.01],[.155,.09],[.150,.19],[.165,.215],[.158,.218],[.140,.19],[.145,.09],[.09,.02],[0,.015]],26),0,0,0,0,0,0,0x4c3a30);daj('zelazo',obrecz(.158,.006,22,PI),0,.205,0,0,0,0,0x5a4234)},1.15,.25);slowo('el hogar','palenisko',0,.55,.45,.42);slowo('la cadena','łańcuch',0,1.35,.33,.14);slowo('la olla','garnek',.24,.36,.52,.2)});
    na(A-.42,top-.35,.10,0,()=>{mur({L:.62,T:.62,h:x=>1.72,zapr:0xa8987e},61)});slowo('la chimenea','komin',A-.42,top+.95,.10,.42);
    /* podłoga z glinianych płytek: pod dachem jeszcze jest, w stronę wyrwy znika pod ziemią i trawą */
    {const r2=rng(79),x0=.15,x1=A-T/2-.02,zz=B-T/2-.02,br=(x,z)=>x-x0-.35-.55*(szum(z*2.2,3,35)-.5)*2-(z>1.2&&abs(x-dx)<.7?-.3:0),nx=34,nz=40,P=[],I=[],U=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+(x1-x0)*i/nx,z=-zz+2*zz*j/nz,b=br(x,z);P.push(x,b>0?.024+(szum(x*3,z*3,36)-.5)*.03:.024-.35*min(1,-b*3),z);U.push(x*.5,z*.5)}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;I.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();daj('tynk',g,0,0,0,0,0,0,0xa08a6c);
      for(let i=0;i<13;i++)for(let j=0;j<16;j++){const x=x1-.14-i*.283,z=-zz+.15+j*.283,b=br(x,z);if(b<.05||r2()<.16+.55*gl(1.2,.1,b)||z>zz-.1)continue;const lu=r2()<.25+.5*gl(1,.1,b)?1:.15;daj('gladki',klocek(.272,.022,.272),x,.036+(lu===1?.006:0),z,(r2()-.5)*.10*lu,(r2()-.5)*.07*lu,(r2()-.5)*.07*lu,new THREE.Color([0xb0735a,0xa86a4e,0xb97f62,0x9d6650][floor(r2()*4)]).multiplyScalar(.82+r2()*.24))}slowo('la baldosa','płytka podłogowa',2.9,.05,.9,.25)}
    /* z mebli zostało to, czego nikt nie chciał zabrać: stół przygnieciony belką, z dwiema złamanymi nogami, i rama jednego krzesła */
    na(1.55,0,-1.15,.32,()=>{const D=0x857868,D2=0x6f6254,r2=rng(77);/* blat: jeden koniec leży na ziemi, dwóch desek brakuje */na(0,.335,0,0,()=>{for(let i=0;i<4;i++){const L=[1.36,.74,1.30,.52][i];daj('drewno',decha(L,.030,.178),(1.36-L)/2*(i%2?1:-1),(r2()-.5)*.012,-.28+i*.187,(r2()-.5)*.05,0,(r2()-.5)*.02,new THREE.Color(D).multiplyScalar(.80+r2()*.25))}daj('drewno',klocek(.06,.05,.70),.44,-.035,0,0,0,0,D2);daj('drewno',klocek(.06,.05,.70),-.46,-.035,0,0,0,0,D2)},0,-.50);
      for(const b of [-1,1])daj('drewno',klocek(.062,.60,.062),.52,.29,b*.28,0,b*.03,.05,D2);daj('drewno',klocek(.060,.52,.060),-.92,.035,.30,1.1,PI/2-.04,0,D2);daj('drewno',klocek(.060,.40,.060),-.55,.035,-.46,-.5,PI/2-.04,0,D2);
      slowo('la mesa rota','połamany stół',.05,.40,0,.55);X.przeszkoda(.1,0,.55)});
    /* belka, która spadła na stół, i dachówki z tego miejsca */bel([2.35,.80,-1.95],[.35,.10,-.30],.10,0x6a543f);
    na(3.05,.17,-2.05,.9,()=>{const D2=0x6f6254;/* krzesło bez siedziska, przewrócone na bok */for(const a of [-1,1])for(const b of [-1,1]){if(a>0&&b>0)continue;daj('drewno',klocek(.034,b<0?.86:.43,.034),a*.17,b<0?.43:.215,b*.16,0,0,0,D2)}for(const y of [.60,.79])daj('drewno',klocek(.32,.065,.018),0,y,-.165,0,0,y>.7?.16:0,D2);for(const e of [-1,1])daj('drewno',klocek(.022,.022,.30),e*.17,.40,0,0,0,0,D2);daj('drewno',klocek(.32,.022,.022),0,.40,-.16,0,0,0,D2);slowo('la silla rota','połamane krzesło',0,.45,0,.3)},0,PI/2-.02);
    /* skorupy miski na podłodze */{const r2=rng(78);for(let i=0;i<7;i++){const g=new THREE.SphereGeometry(.10,7,4,r2()*6,.7+r2()*.6,1.7,.55);daj('gladki',g,.55+r2()*.42,.055+r2()*.015,-1.75+r2()*.34,r2()*6,r2()*.9,r2()*.7,i%3?0xb9ad94:0xa9694a)}}slowo('los pedazos','skorupy, kawałki',.75,.07,-1.58,.24);
    slowo('la telaraña','pajęczyna',A-.45,2.25,-B+.45,.35);{const n=new THREE.BufferGeometry(),P=[],c=[A-T/2-.02,2.42,-B+T/2+.02],e=[[-.85,0,0],[-.62,-.42,.0],[0,-.80,0],[0,-.45,.55],[0,.02,.82]].map(q=>V(c[0]+q[0],c[1]+q[1],c[2]+q[2]));for(let i=0;i<e.length;i++){const o=V(...c);P.push(o,e[i]);if(i)for(let j=1;j<8;j++){const t=j/8,a=o.clone().lerp(e[i-1],t),b=o.clone().lerp(e[i],t),m=a.clone().add(b).multiplyScalar(.5).lerp(o,.07);P.push(a,m,m.clone(),b)}}for(let i=0;i<P.length;i+=2)kij(P[i].x,P[i].y,P[i].z,P[i+1].x,P[i+1].y,P[i+1].z,.0011,0xd8d6cc,'kolor')}
    /* jaśniejszy ślad po obrazku i sam gwóźdź */
    na(.10,1.62,-B+T/2+.045,0,()=>{daj('tynk',klocek(.42,.54,.006),0,0,0,0,0,0,0xb9d6e2);kij(0,.24,0,0,.255,.045,.004,0x4a3a30,'zelazo')});slowo('el clavo','gwóźdź',.10,1.87,-B+T/2+.08,.09);
    slowo('el hueco','dziura, wyrwa',-3.4,1.6,2.4,.7);slowo('la grieta','pęknięcie',-1.0,1.9,B+.2,.3);slowo('la ruina','ruina',-.4,2.0,B+.5,2.6,3.4);
    /* figowiec wyrósł z gruzu tam, gdzie wpadło światło */na(FIGA.x,W.ziemia(PUENTE.x+FIGA.x,PUENTE.z+FIGA.z)-tu().elements[13],FIGA.z,0,()=>{GDZIE.figa=tu().clone();drzewoOwocowe('higuera',4.3,211)});slowo('la higuera','figowiec',FIGA.x,2.3,FIGA.z,.9);X.przeszkoda(FIGA.x,FIGA.z,.2);
    na(2.6,0,-B-T/2,PI,()=>bluszcz(3.0,x=>2.5*gl(1.5,.5,abs(x)),0,1,71,130));na(-A-T/2,0,-1.5,-PI/2,()=>bluszcz(1.9,x=>1.9*gl(1.0,.2,abs(x)),0,1,72,60));slowo('la hiedra','bluszcz',2.6,1.4,-B-T/2-.1,.7);
    pokrzywy([[-5.1,1.0,.55,9],[-2.2,3.45,.5,8],[3.9,-3.4,.6,8],[-3.45,-2.0,.35,5]],81);slowo('la ortiga','pokrzywa',-5.1,.45,1.0,.4);
    const S=(a,b,c,d)=>W.sciana(a,b,c,d,T/2+.03);S(-2.4,B,dx-.62,B);S(dx+.62,B,A,B);S(-A,-B,A,-B);S(A,-B,A,B);S(-A,-B,-A,.2);X.przeszkoda(-3.35,1.25,.5);X.przeszkoda(-4.4,2.5,.5);X.przeszkoda(A-.5,.1,.62);
    for(const [a,b,c,d] of [[1.7,B,5.0,1.1],[0,-B,2*A+.6,1.1],[A,0,1.1,2*B+.4]])cienPod(a,b,c,d)});
  wytnij(PUENTE.x+2.2,PUENTE.z,2.1,2.7);wytnij(PUENTE.x-2.75,PUENTE.z+1.25,1.3,1.3);X.WYDEPTANE.push([PUENTE.x+dx,PUENTE.z+B+1.1,1.2]);X.domy.push({x:PUENTE.x+1.2,z:PUENTE.z,r:3.4,h:top})}
/* dwoje dzieci, dwa rzędy: im wyżej, tym starsze; [wysokość, rząd] */
export const FIGA={x:-2.55,z:-1.05};
/* [wysokość, które dziecko]: młodsze prawie dogania starsze */
export const NACIECIA=[[.70,0],[.79,0],[.875,0],[.955,0],[1.03,0],[.81,1],[.88,1],[.945,1],[.995,1],[1.04,1],[1.08,1],[1.11,1]];
/* układy miejsc, w których coś się dzieje; wypełniają się przy budowie */
const GDZIE={};

/* ================= chatka pasterza ================= */
/* OKP: w którą stronę chatki wychodzi okienko (we własnym układzie) */
const OKP=1.106;
function chatkaPasterza(){const {x,z,R,T}=PASTOR,y=H(x,z)-.03;w(macierz(x,y,z,.35),()=>{const Hw=1.55,Hk=3.05,rr=q=>q<Hw?R:R*sqrt(max(.02,1-pow((q-Hw)/(Hk-Hw+.12),2))),wyrwa=a=>{const d=abs(atan2(sin(a-2.35),cos(a-1.45)));return d},r=rng(911);
    /* kąt 0 to wejście (+z); kopuła runęła po prawej, więc z drogi widać środek */
    const ile=a=>{const d=wyrwa(a);return min(Hk,.62+2.7*gl(.42,1.30,d)+(szum(a*2,3,41)-.5)*.5)};
    let q=-.20;while(q<Hk){const rh=.105+r()*.075,cy=q+rh/2,Rq=rr(cy),n=6.283*Rq;let a=r()*.4;const k=a+6.283;while(a<k-.06){const b=min((.24+r()*.30)/Rq,k-a),c=a+b/2;a+=b;if(cy>ile(c))continue;const dd=abs(atan2(sin(c),cos(c)))*Rq;if(cy<1.74&&dd<.40+b*Rq*.42)continue;{const od=atan2(sin(c-OKP),cos(c-OKP))*Rq;if(cy>.98&&od>-.34&&od<.34)continue}const lu=ile(c)-cy<.2;
        na(sin(c)*Rq,cy,cos(c)*Rq,c,()=>daj('mur',kamulec(b*Rq+.02,rh+.012,T+(r()-.5)*.10),0,0,0,(r()-.5)*(lu?.3:.06),(r()-.5)*(lu?.25:.05)-(cy>Hw?.10:0),(r()-.5)*.05,barwaK(r,cy>1.0?.10+r()*.18:r()*.08)))}q+=rh}
    /* w szparach widać ciemność, nie światło */
    {const P=[],I=[],N=40,M=12;for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const a=i/N*6.283,h=min(ile(a)-.14,-.1+(Hk+.02)*j/M),Rq=rr(h);P.push(sin(a)*Rq,h,cos(a)*Rq)}for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=(i+.5)/N*6.283,d=abs(atan2(sin(a),cos(a)))*R;if(d<.50&&j<8)continue;{const od=atan2(sin(a-OKP),cos(a-OKP))*R,h=-.1+(Hk+.02)*(j+1)/M;if(h>.95&&od>-.46&&od<.46)continue}const s=j*(N+1)+i;I.push(s,s+1,s+N+1,s+1,s+N+2,s+N+1,s,s+N+1,s+1,s+1,s+N+1,s+N+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(P.length/3*2).fill(.1),2));g.setIndex(I);g.computeVertexNormals();daj('kolor',g,0,0,0,0,0,0,0x5b5648)}
    /* pół okienka: patrzy prosto na czerwone drzwi domu latarników (monte.js) */na(sin(OKP)*R,0,cos(OKP)*R,OKP,()=>{const q=rng(913);daj('mur',kamulec(.98,.10,T+.14),0,1.02,0,0,0,0,barwaK(q));let y=1.07;for(const h of [.24,.20,.22]){daj('mur',kamulec(.22,h+.01,T+.04),-.40,y+h/2,0,0,0,0,barwaK(q));y+=h}daj('mur',kamulec(.52,.10,T+.10),-.36,y+.05,0,0,0,.02,barwaK(q));daj('mur',kamulec(.24,.23,T+.02),.42,1.18,0,0,0,0,barwaK(q));daj('mur',kamulec(.22,.14,T),.44,1.35,0,0,0,.12,barwaK(q))});slowo('la ventana','okno',sin(OKP)*R,1.35,cos(OKP)*R,.30);
    /* wejście: dwa stojące kamienie i płaska płyta */
    for(const e of [-1,1]){let y=-.05;for(const h of [.42,.30,.40,.26,.44]){daj('mur',kamulec(.25+r()*.05,h+.015,T+.05),e*.515,y+h/2,R-.03,e*-.12+(r()-.5)*.06,0,(r()-.5)*.03,barwaK(r));y+=h}}daj('mur',kamulec(1.52,.20,T+.18),.02,1.84,R-.06,0,.02,.012,barwaK(r));daj('mur',kamulec(1.0,.12,.55),0,-.01,R+.20,.05,0,0,barwaK(r));
    rumowisko(1.02,.10,.92,.42,55,{ka:30,k:0x9b927c});rumowisko(2.35,.25,1.05,.34,56,{ka:34,k:0x9b927c});
    /* ława z płyty, a na kołku w ścianie dzwonek owcy przewodniczki; kij pasterza stoi oparty */
    daj('mur',kamulec(1.05,.13,.42),-.86,.42,-.20,PI/2-.25,0,0,barwaK(r));for(const e of [-.34,.34])daj('mur',kamulec(.24,.38,.34),-.86+e*.24,.19,-.20+e,PI/2,0,0,barwaK(r));na(-.86,0,-.20,PI/2-.25,()=>siedzisko({typ:'banco',stala:1,sz:.485,oc:1.16}));slowo('el banco de piedra','kamienna ławka',-.86,.48,-.2,.4);
    kij(-1.18,1.12,.62,-1.02,1.16,.54,.013,0x7a6248);na(DZW[0],DZW[1]+.15,DZW[2],-1.05,()=>{GDZIE.dzw=tu().clone()});slowo('el cencerro','dzwonek na szyję owcy albo krowy',DZW[0],DZW[1]+.02,DZW[2],.12);
    {const p=[];for(let i=0;i<=16;i++){const t=i/16;p.push(t<.72?V(0,t/.72*1.22,0):V(.085-.085*cos((t-.72)/.28*PI*1.25),1.22+.085*sin((t-.72)/.28*PI*1.25),0))}na(-.735,.02,.955,.7,()=>daj('drewno',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),40,.0135,8),0,0,0,0,0,0,0x8f6c46),-.14,.13)}slowo('el cayado','kij pasterza',-.80,.85,.98,.3);
    /* popiół po ognisku na środku i trochę słomy */
    daj('kolor',new THREE.CircleGeometry(.24,20).rotateX(-PI/2),-.10,.055,.05,0,0,0,0x4a443c);for(let i=0;i<7;i++){const a=i*.9;daj('mur',kamulec(.13,.09,.10),-.10+sin(a)*.26,.07,.05+cos(a)*.26,a,0,0,barwaK(r).multiplyScalar(.6))}
    slowo('el refugio','schronienie',0,2.1,R+.2,1.5,2.6);slowo('la losa','płyta kamienna',.02,1.84,R+.15,.35);
    /* zagroda dla owiec: niski mur bez zaprawy, przerwany tam, gdzie się rozsypał */
    const RK=6.2,C=[-2.6,-3.2];for(const [a1,a2,nr] of [[1.95,3.55,63],[3.95,5.85,64]]){const L=(a2-a1)*RK,am=(a1+a2)/2;mur({L,T:.42,skal:1.1,h:t=>max(.12,(.86-.75*gl(L/2-.9,L/2,abs(t))+(szum(t,5,nr)-.5)*.35)),mech:(a,b)=>b>.55?.2:.05,gdzie:(t,h,f)=>{const a=am+t/RK,X_=C[0]+sin(a)*RK,Z=C[1]+cos(a)*RK,p=V(X_,0,Z).applyMatrix4(tu());na(X_,h+W.ziemia(p.x,p.z)-tu().elements[13],Z,a,f)}},nr);
      for(let i=0;i<Math.ceil(L/1.4);i++){const a=a1+.12+(i/Math.ceil(L/1.4))*(a2-a1-.24),b=a1+.12+((i+1)/Math.ceil(L/1.4))*(a2-a1-.24);W.sciana(C[0]+sin(a)*RK,C[1]+cos(a)*RK,C[0]+sin(b)*RK,C[1]+cos(b)*RK,.24)}}
    w(macierz(C[0]+sin(3.75)*RK,0,C[1]+cos(3.75)*RK),()=>rumowisko(0,0,.85,.12,57,{ka:22,k:0x8f8468}));slowo('el corral','zagroda',C[0]+sin(3)*RK,.6,C[1]+cos(3)*RK,1.0);
    pokrzywy([[2.4,.6,.5,7],[-2.3,-1.0,.4,5]],83);
    for(let i=0;i<14;i++){const a=.62+i*(5.03/14),b=.62+(i+1)*(5.03/14);W.sciana(sin(a)*R,cos(a)*R,sin(b)*R,cos(b)*R,T/2)}X.przeszkoda(1.05,.12,.5);X.przeszkoda(-.86,-.2,.3);{const N=30,P=[0,.02,0],I=[],U=[.5,.5];for(let i=0;i<N;i++){const a=i/N*6.283,q=R-.05;P.push(sin(a)*q,-.005,cos(a)*q);U.push(.5+sin(a)*.6,.5+cos(a)*.6);I.push(0,1+i,1+(i+1)%N)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();daj('tynk',g,0,.03,0,0,0,0,0x9a8a6c)}});wytnij(x,z,1.25,1.25);
  X.domy.push({x,z,r:2.0,h:2.6});const q=V(0,0,R+1.0).applyMatrix4(macierz(x,0,z,.35));X.WYDEPTANE.push([q.x,q.z,.9],[x,z,1.6])}
export const DZW=[-1.02,1.02,.54];

/* ================= dom węglarza ================= */
function domWeglarza(){const {x,z,A,B,T}=CARBON,y=H(x,z),r=rng(2203);w(macierz(x,y,z,.12),()=>{const gr=(a,b)=>{const p=V(a,0,b).applyMatrix4(tu());return W.ziemia(p.x,p.z)-tu().elements[13]},L=2*A+T,Lb=2*B-T,mech=(a,b)=>min(.85,.30+.45*szum(a*2,b*2,44)+(b>.7?.15:0));
    const po=(t,n)=>(szum(t*1.6,n,n)-.5)*.55,h1=t=>max(.16,.95*gl(-3.3,-1.6,t)*gl(3.3,2.3,t)+.25+po(t,45)),h2=t=>max(.25,1.25+.7*gl(.6,2.9,t)-.6*gl(-1,-3,t)+po(t,46)),h3=t=>max(.15,.55+.5*gl(-1,1.6,-t)+po(t,47)),h4=t=>max(.6,1.7-.4*gl(0,1.6,t)+po(t,48));
    const g=(a,b,k)=>(t,h,f)=>{const X_=k?a:t,Z=k?b(t):b;na(X_,h+gr(X_,Z),Z,k,f)};
    mur({L,T,h:h1,otw:[[-.55,.45,-.4,3]],mech,zapr:0x8d8068,gdzie:g(0,B,0)},31);mur({L,T,h:h2,mech,zapr:0x8d8068,gdzie:g(0,-B,0)},32);mur({L:Lb,T,h:h3,mech,zapr:0x8d8068,gdzie:g(-A,t=>-t,PI/2)},33);mur({L:Lb,T,h:h4,mech,zapr:0x8d8068,gdzie:g(A,t=>-t,PI/2)},34);
    /* komin stoi sam, z otwartym paleniskiem */
    na(A-.62,gr(A-.62,-B+.62),-B+.62,-PI/4,()=>{for(const e of [-1,1])for(let i=0;i<7;i++)daj('mur',kamulec(.26,.19,.62),e*.50,.05+i*.185,.05,0,0,(r()-.5)*.04,barwaK(r,.25));daj('mur',kamulec(1.40,.22,.66),0,1.40,.06,0,0,.01,barwaK(r,.2));daj('kolor',klocek(.80,1.25,.04),0,.62,-.22,0,0,0,0x1e1a16);
      let yk=1.50,i=0;while(yk<3.75){const u=gl(1.5,2.5,yk),a=1.16-.44*u,b=.70-.06*u,rh=.15+r()*.06,n=a>.9?4:3;for(const e of [-1,1]){for(let j=0;j<n;j++)daj('mur',kamulec(a/n+.01,rh+.01,.22),-a/2+(j+.5)*a/n+(i%2?.04:-.04),yk+rh/2,e*(b/2-.10),0,0,(r()-.5)*.05,barwaK(r,.12+.3*r()));daj('mur',kamulec(.22,rh+.01,b-.30),e*(a/2-.10),yk+rh/2,0,0,0,(r()-.5)*.05,barwaK(r,.12+.3*r()))}yk+=rh;i++;if(yk>3.35&&i%2)break}
      na(0,.0,.40,0,()=>bluszcz(1.2,a=>3.1*gl(-.62,-.15,-a)+.3,0,1,73,70));slowo('la chimenea','komin',0,2.9,0,.55)});
    na(-.4,gr(-.4,-B)-.05,-B+T/2,0,()=>bluszcz(4.2,t=>1.5*gl(2.1,1.0,abs(t)),0,1,74,120));na(-A-T/2,gr(-A,0)-.05,0,-PI/2,()=>bluszcz(3.6,t=>.95*gl(1.9,1.0,abs(t)),0,1,75,60));na(1.6,gr(1.6,B)-.05,B+T/2,0,()=>bluszcz(1.8,t=>1.1*gl(.95,.5,abs(t)),0,1,76,34));slowo('la hiedra','bluszcz',-.6,1.0,-B+T/2+.1,.6);slowo('el musgo','mech',-1.7,.75,B+.05,.3);
    /* dębczak wyrósł na środku izby */
    {const kon=[],g0=gr(-1.1,-.3),gal=(a,k,d,q,gen)=>{const b=a.clone().addScaledVector(k,d);kij(a.x,a.y,a.z,b.x,b.y,b.z,q,0x7d6c58,'kora',q*.70);if(!gen)return kon.push(b);for(let i=0;i<3;i++){const f=i*2.094+r()*1.2;gal(b,k.clone().add(V(sin(f)*.62,.10+r()*.3,cos(f)*.62)).normalize(),d*(.60+r()*.2),q*.64,gen-1)}};gal(V(-1.1,g0-.1,-.3),V(.06,1,-.04).normalize(),2.05,.105,2);
      for(const k of kon)for(let i=0;i<13;i++){const a=r()*6.283,u=r()*2-1,q=sqrt(1-u*u),R=.62+.4*Math.cbrt(r());pek('dab',k.x+q*sin(a)*.72*R,k.y+.15+u*.55*R,k.z+q*cos(a)*.72*R,q*sin(a),u+.25,q*cos(a),.80*(.75+r()*.5),(.62+.38*gl(-.9,.6,u))*(.85+r()*.3))}X.przeszkoda(-1.1,-.3,.24);slowo('el roble','dąb',-1.1,4.0,-.3,1.0)}
    rumowisko(-2.1,1.35,1.15,.34,58,{ka:30,da:16,k:0x857862,y0:()=>0});rumowisko(1.5,.6,.9,.16,59,{ka:12,da:12,k:0x857862});
    /* mielerz: czarna ziemia, na której nic nie rośnie, i resztka węgla */
    na(5.0,gr(5.0,1.4),1.4,0,()=>{const R=1.75,G=new THREE.CircleGeometry(R,40,0,PI*2),p=G.attributes.position;G.rotateX(-PI/2);{const N=12,M=44,P=[],I=[],U=[];for(let j=0;j<=N;j++)for(let i=0;i<M;i++){const a=i/M*6.283,q=R*j/N*(1+.16*sin(a*3+1)+.08*sin(a*7));const X_=sin(a)*q,Z=cos(a)*q;P.push(X_,gr0(X_,Z,tu)+.05*pow(1-j/N,.5)+.018-.05*gl(.88,1,j/N)+(fbm(.5+X_*.09,.5+Z*.09,16,3,5)-.5)*.05,Z);U.push(X_*.5,Z*.5)}for(let j=0;j<N;j++)for(let i=0;i<M;i++){const a=j*M+i,b=j*M+(i+1)%M;I.push(a,a+M,b,b,a+M,b+M)}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));q.setIndex(I);q.computeVertexNormals();daj('tynk',q,0,0,0,0,0,0,0x3d362f)}
      for(let i=0;i<26;i++){const a=r()*6.283,q=.1+r()*r()*.75,L=.10+r()*.16;daj('gladki',walec(.020+r()*.014,.022+r()*.014,L,7),sin(a)*q+.2,.075+r()*.05,cos(a)*q-.1,r()*6,PI/2+(r()-.5)*.5,0,0x1b1917)}slowo('el carbón','węgiel',.2,.12,-.1,.5)});
    pokrzywy([[-3.9,.9,.5,8],[2.4,2.9,.45,7]],85);slowo('la ruina','ruina',0,.8,B+.5,2.2,2.6);
    const S=(a,b,c,d)=>W.sciana(a,b,c,d,T/2+.02);S(-A+.4,B,-.62,B);S(.52,B,A,B);S(-A,-B,A,-B);S(-A,-B,-A,B-.4);S(A,-B,A,B);X.przeszkoda(A-.62,-B+.62,.68);X.przeszkoda(-2.2,1.4,.5)});
  const q=V(5.0,0,1.4).applyMatrix4(macierz(x,0,z,.12)),d=V(0,0,B+1.1).applyMatrix4(macierz(x,0,z,.12));X.WYDEPTANE.push([q.x,q.z,2.0],[d.x,d.z,.8]);X.domy.push({x,z,r:2.6,h:2})}
const gr0=(a,b)=>{const p=V(a,0,b).applyMatrix4(tu());return W.ziemia(p.x,p.z)-tu().elements[13]};
export function ruinas(){domPrzyMoscie();wapien=true;chatkaPasterza();domWeglarza();wapien=false}

/* ================= to, co można tu zrobić ================= */
const FIG=3,WRACA=2,dzwonek=()=>{kij(0,-.04,0,0,0,0,.006,0x5a4030,'lina');daj('zelazo',toczony([[.046,-.202],[.050,-.20],[.047,-.15],[.040,-.095],[.022,-.068],[0,-.065]],22).scale(1,1,.72),0,.02,0,0,0,0,0x8a6a40);daj('zelazo',new THREE.SphereGeometry(.013,10,8),0,-.186,0,0,0,0,0x4a3a30)};
/* pytania o trzy domy na górze i o uliczkę na skarpie: jedno po drugim, najpierw te o domach na górze */const RUDAS=Object.fromEntries([...new Set([RUDAS_,RUDAS_CUESTA,RUDAS_MONTE].flatMap(Object.keys))].map(i=>[i,[RUDAS_,RUDAS_CUESTA,RUDAS_MONTE].flatMap(q=>q[i]||[])]));
export function stworzRuinas({wieza,ja,S,P,nr,zapisz,zrob,rozglos,dar,poznaj,doSiebie,DZ,mow,gosc}){
  const st=()=>P.rui??={v:{},o:{}},sr=()=>S().rui||{},M=[['puente',PUENTE,5.5],['pastor',PASTOR,4.5],['carbon',CARBON,5],...LUGARES,...LUGARES_MONTE];const monteR=stworzMonteR({ja,poznaj,doSiebie,godz:()=>S().h,W});const cuestaR=stworzCuestaR({ja,st:()=>st().o,poznaj,doSiebie,DZ});const agua=stworzAguadores({ja,S,klucz:()=>!!st().o.m41,zrob,poznaj,mysl:monteR.mysl,DZ,wieza});let t=0,G=null,T=0;const roj=(m,x,y,z)=>V(x,y,z).applyMatrix4(m);
  /* figi dojrzewają na nowo dwa dni po zerwaniu; każda z trzech części korony osobno */
  const jest=k=>{const d=sr().hig?.[k];return d===undefined||d===null||S().dz-d>=WRACA},wolna=()=>{for(let k=0;k<FIG;k++)if(jest(k))return k;return-1};
  const wzrost=()=>1.35*(P.wyg?.wz??1);
  function buduj(){G={f:[],d:null,r:{}};for(let k=0;k<FIG;k++){const g=grupa(()=>owoceD('higuera',211,0,4.3,[k,FIG]));g.applyMatrix4(GDZIE.figa);scena.add(g);G.f.push(g)}
    G.d=new THREE.Group();const b=grupa(dzwonek);G.d.add(b);G.b=b;b.v=0;b.a=0;G.d.applyMatrix4(GDZIE.dzw);scena.add(G.d)}
  zawczasu('ruinas',()=>{if(!G&&GDZIE.figa){buduj();for(const g of G.f)g.visible=false;G.d.visible=false}});
  /* kreska węglem na wysokości czubka głowy, pod kreskami dzieci zostaje wolne drewno */
  function kreski(){const r=sr().ray||{};for(const i in r)if(!G.r[i]){const q=rng(77+i*13),g=grupa(()=>{for(let j=0;j<7;j++)daj('kolor',klocek(.012+q()*.006,.006+q()*.004,.004),-.036+j*.012,(q()-.5)*.005,.002,0,0,(q()-.5)*.25,0x15130f)});g.applyMatrix4(GDZIE.slup.clone().multiply(macierz(0,r[i],.004)));scena.add(g);G.r[i]=g}}
  const mysl=m=>doSiebie(MYSLI[m]);
  return{
    regula(kto,d){if(gosc())return;const s=S().rui??={};if(d.c==='higo'){const k=+d.k;if(!(k>=0&&k<FIG)||!jest(k))return;(s.hig??={})[k]=S().dz;dar(kto,{higo:2});rozglos()}else if(d.c==='agu'){const v=agua.regula(d);if(!v||s.agu===v)return;s.agu=v;rozglos()}else if(d.c==='raya'){const h=+d.h;if(!(h>.9&&h<1.75)||s.ray?.[kto])return;(s.ray??={})[kto]=+h.toFixed(3);rozglos()}},
    tyk(dt){T+=dt;cuestaR.tyk(S().h);monteR.tyk(dt,S());agua.tyk(dt);if((t+=dt)>.4){t=0;let bl=0;for(const [n,m,r] of M){const o=hypot(ja.x-m.x,ja.z-m.z);if(o<60&&n[2]!=='_')bl=1;if(!ja.jask&&o<r&&!st().v[n]&&(n.slice(0,3)!=='cu_'||abs(ja.y-m.y)<3.5)){st().v[n]=1;zapisz()}}if(!G&&GDZIE.figa)buduj();if(G){kreski();G.f.forEach((g,k)=>g.visible=bl&&jest(k));G.d.visible=!!bl}}
      if(G?.d.visible){const b=G.b;b.v+=(-b.a*42-b.v*1.1)*dt;b.a+=b.v*dt;b.rotation.z=b.a+.02*sin(T*1.3)}},
    wDomu:(...a)=>agua.oferty(...a),oferty(daje,patrzy,of){if(ja.jask)return;cuestaR.oferty(daje,patrzy,of);monteR.oferty(daje,patrzy,of);agua.oferty(daje,patrzy,of);if(!G)return;const p=(m,x,y,z)=>roj(m,x,y,z);
      if(hypot(ja.x-PUENTE.x,ja.z-PUENTE.z)<9){const q=p(GDZIE.slup,0,.95,.02),mam=sr().ray?.[nr()];daje(patrzy(q.x,q.y,q.z,2.3,.42,[.10,.30,.10])*1.05,()=>of('la muesca','nacięcie w drewnie',mam?'Busca tu raya':st().m?'Mídete con un carbón':'Cuenta las muescas',()=>{poznaj('la muesca','nacięcie w drewnie',null,true);if(mam)return mysl('miraya');if(!st().m){st().m=1;zapisz();return mysl('muescas')}DZ.stuk?.();zrob('rui',{c:'raya',h:wzrost()});mysl('raya')}));
        /* małe okno od strony kanionu: ze środka widać w nim cały most */if(ja.x<PUENTE.x+PUENTE.A-.2){const v=roj(GDZIE.okno,0,0,0),h=S().h;daje(patrzy(v.x,v.y,v.z,2.6,.42,[.10,.24,.22])*1.03,()=>of('el ventanuco','małe okienko','Mira por el ventanuco',()=>{poznaj('el ventanuco','małe okienko',null,true);mysl(h>20.7||h<5.6?'ventanoche':'ventanuco')}))}
        const k=wolna();if(k>=0){const f=p(GDZIE.figa,0,1.75,0);daje(patrzy(f.x,f.y,f.z,2.9,.6,[.95,.75,.95]),()=>of('el higo','figa','Coge unos higos',()=>{DZ.wez();poznaj('el higo','figa',null,true);zrob('rui',{c:'higo',k})}))}}
      if(hypot(ja.x-PASTOR.x,ja.z-PASTOR.z)<6){const q=p(GDZIE.dzw,0,-.13,0);daje(patrzy(q.x,q.y,q.z,2.1,.4,[.10,.14,.10])*1.05,()=>of('el cencerro','dzwonek owcy','Toca el cencerro',()=>{poznaj('el cencerro','dzwonek owcy',null,true);G.b.v+=4.2;DZ.cencerro?.(1.5)}))}},
    /* na zdjęciu widać figi, póki wiszą */
    cele(){if(!G||hypot(ja.x-PUENTE.x,ja.z-PUENTE.z)>22||wolna()<0)return[];const l=[];G.f.forEach((g,k)=>{if(!g.visible)return;const b=g.sr??=(()=>{const c=new THREE.Box3().setFromObject(g.children[0]||g),o=V(0,0,0);return c.getCenter(o)})();l.push({es:'el higo',pl:'figa',p:b,r:.5,zyje:1,dal:12})});return l.slice(0,1)},
    opcje(id){const q=RUDAS[id]?.find(q=>st().v[q[1]]&&!st().o[q[0]]&&(!q[6]||st().o[q[6]]));return q?[{es:q[2],pl:q[3],f:()=>{st().o[q[0]]=1;zapisz();if(q[0]==='m41'){DZ.klucz?.();poznaj('la llave de hierro','żelazny klucz',null,true)}mow(id,q[4],q[5])}}]:[]},
    stan:()=>({...sr(),agua:agua.stan(),v:st().v,fig:G?.f.map(g=>g.visible),dz:G?.b.a,slup:GDZIE.slup&&p3(GDZIE.slup),figa:p3(GDZIE.figa),dzw:p3(GDZIE.dzw)})}}
const p3=m=>[12,13,14].map(i=>+m.elements[i].toFixed(2));
export {mur,rumowisko,bluszcz,pokrzywy,wytnij};
