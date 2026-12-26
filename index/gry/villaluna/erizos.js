/* Jeże: w dzień śpią w gniazdach z suchych liści, po zmroku wychodzą i do świtu obchodzą swoje ścieżki – węszą, grzebią nosem w ziemi, chrupią chrząszcze.
   Drogę liczy się z godziny, więc wszyscy widzą to samo. Kto podbiegnie, zobaczy tylko kolczastą kulkę; kto stoi spokojnie, doczeka się, aż jeż się rozwinie i pójdzie dalej. */
import {THREE,V,kl,mix,gl,rng,w,macierz,daj,grupa,walec,scena,przeszkody,WYDEPTANE,dotyk} from './silnik.js';
import {GODZ} from './czas.js';
import {ziemia,grunt,CIOCIA} from './swiat.js';import {trasa} from './chodzenie.js';
const {sin,cos,PI,atan2,hypot,min,max,abs,floor,sqrt}=Math;
const OD=22,DO=5.6,NOC=(DO+24-OD)*GODZ;
const dc=(x,z)=>{const c=cos(CIOCIA.ry),s=sin(CIOCIA.ry);return[CIOCIA.x+x*c+z*s,CIOCIA.z-x*s+z*c]};
/* gniazdo i ścieżka, którą jeż obchodzi; mlode – tyle małych drepcze za matką */
const RODY=[
  {gn:dc(-6.7,5.3),v:.27,mlode:3,l:[[-5.75,3.0],[-5.65,-.6],[-5.45,-3.7],[-3.4,-4.55],[0,-4.5],[3.4,-4.55],[5.45,-3.9],[5.65,-.5],[5.65,2.6],[6.4,5.1],[4.7,5.6],[2.2,5.45],[.4,6.0],[-2.2,5.9],[-4.7,5.6]].map(q=>dc(...q))},
  {gn:[-56.2,54.1],v:.34,l:[[-53.6,54.5],[-49.5,54.6],[-45,54.7],[-40,54.6],[-35.5,54.7],[-32.2,54.4],[-35.2,54.0],[-41,54.1],[-46.5,54.0],[-51.5,54.0]]},
  {gn:[4.9,17.4],v:.36,l:[[2.9,18.7],[1.7,20.8],[5,21.2],[9,21.7],[12.6,21.0],[8.6,22.3],[3.2,22.2],[1.3,25],[.9,29],[2.0,32.6],[2.2,28],[1.8,24],[-3,21.6],[-7.6,21],[-3.8,20.6],[1,19.7]]},
  {gn:[15.4,18.4],v:.33,l:[[17.4,17],[18.5,14.6],[21,12.6],[26,12.6],[31,12.8],[34.5,12.3],[30,12.1],[24.4,13.5],[20.5,15.6],[20.2,18.4],[18,20.4],[14.4,21.2],[16.6,19.6]]}];
for(const r of RODY)WYDEPTANE.push([...r.gn,1.0]);
const h3=(a,b,c)=>{const s=sin(a*127.1+b*311.7+c*74.7)*43758.5453;return s-floor(s)};

/* ---------- wygląd ---------- */
const FUTRO=0xd0b48e,MASKA=0x7e6248,KOLEC=0x6e5840,CZUBEK=0xfff2d6;
const J=(a,b,c,x,y,z,k,rx=0)=>daj('gladki',new THREE.SphereGeometry(1,14,10).scale(a,b,c),x,y,z,0,rx,0,k);
const _q=new THREE.Quaternion(),_g=V(0,1,0);
/* jeden kolec: ciemny u nasady, jasny na czubku */
function kolec(x,y,z,d,dl){const g=(h,r1,r2,o)=>new THREE.CylinderGeometry(r1,r2,h,4,1,true).translate(0,o,0).applyQuaternion(_q.setFromUnitVectors(_g,d)),a=dl*.46;daj('gladki',g(a,.0028,.0036,a/2),x,y,z,0,0,0,KOLEC);daj('gladki',g(dl-a,.0005,.0028,a+(dl-a)/2),x,y,z,0,0,0,CZUBEK)}
function kolce(ile,c,R,gdzie,kier,r,roz=.30){for(let i=0;i<ile;i++){const y=1-2*(i+.5)/ile,a=i*2.39996,q=sqrt(1-y*y),n=V(cos(a)*q,y,sin(a)*q);if(!gdzie(n))continue;const d=kier(n.clone()).add(V(r()-.5,r()-.5,r()-.5).multiplyScalar(roz)).normalize();kolec(c[0]+n.x*R[0]*.94,c[1]+n.y*R[1]*.94,c[2]+n.z*R[2]*.94,d,.030+r()*.010)}}
let WZ=null;
function wzor(){const r=rng(77),N=dotyk?360:620;
  const tul=grupa(()=>{J(.070,.062,.112,0,.072,-.022,KOLEC);J(.058,.045,.105,0,.050,-.012,FUTRO);
    kolce(N,[0,.072,-.022],[.074,.068,.118],n=>n.y>-.12-.2*abs(n.x)&&!(n.z>.80&&n.y<.62),n=>n.multiplyScalar(.72).add(V(0,.06,-.62)),r)});
  const glowa=grupa(()=>{J(.050,.046,.045,0,.0,-.020,FUTRO);J(.041,.038,.046,0,0,.020,FUTRO);J(.026,.023,.042,0,-.008,.055,MASKA,.10);J(.014,.013,.026,0,-.010,.088,MASKA,-.12);J(.0085,.0075,.0075,0,-.004,.113,0x120d0b);
    for(const e of [-1,1]){J(.0068,.0068,.0068,e*.026,.012,.052,0x0b0807);J(.0020,.0020,.0020,e*.0295,.0155,.0565,0xffffff);J(.0125,.0135,.006,e*.034,.028,.016,0x7a5e46);J(.0080,.0090,.004,e*.0345,.027,.0205,0xc49a80)}});
  const noga=grupa(()=>{daj('gladki',walec(.011,.009,.040,8),0,-.018,0,0,0,0,MASKA);J(.0125,.0065,.020,0,-.037,.008,MASKA);for(let i=-1;i<2;i++)J(.0022,.0022,.006,i*.006,-.040,.027,0x2a1c14)});
  const kula=grupa(()=>{J(.088,.082,.092,0,0,0,KOLEC);kolce(N*1.35|0,[0,0,0],[.090,.084,.094],()=>true,n=>n,r,1.05)});
  return{tul,glowa,noga,kula}}
function jez(s){WZ??=wzor();const g=new THREE.Group(),o={g,s,tul:WZ.tul.clone(),glowa:WZ.glowa.clone(),kula:WZ.kula.clone(),nogi:[]};g.add(o.tul,o.glowa,o.kula);for(const [x,z] of [[.042,.050],[-.042,.050],[.046,-.085],[-.046,-.085]]){const n=WZ.noga.clone();n.position.set(x,.043,z);g.add(n);o.nogi.push(n)}
  g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});g.scale.setScalar(s);g.visible=false;scena.add(g);return o}
const LISCIE=[0x8a5a2e,0xa8743a,0x6e4a2a,0xb98a4a,0x94632f,0x7c5a3a];
function gniazdo([x,z],nr,ku){const r=rng(300+nr),y=ziemia(x,z),k=atan2(ku[0]-x,ku[1]-z),g=grupa(()=>{J(.37,.150,.33,0,.015,-.04,0x5a3e26);J(.13,.085,.10,0,.055,.27,0x140d09);
    for(let i=0;i<(dotyk?300:460);i++){const a=r()*6.283,d=sqrt(r())*(i%2?.86:1.28),X=sin(a)*d*.42,Z=cos(a)*d*.38-.03,h=.200*sqrt(max(0,1-d*d))+.006;if(Z>.22&&abs(X)<.11&&d<1)continue;const q=.036+r()*.024;daj('kolor',new THREE.SphereGeometry(1,7,4).scale(q*.62,.0035,q),X,h+r()*.012,Z,r()*6.28,(r()-.5)*.9+(d<1?Z*1.1:0),(r()-.5)*.9-(d<1?X*1.1:0),LISCIE[r()*LISCIE.length|0])}});
  g.position.set(x,y,z);g.rotation.y=k;g.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=true}});scena.add(g);return{g,k,p:V(x,y+.12,z)}}

/* ---------- dźwięk: węszenie, chrupanie i szelest, tylko z bliska ---------- */
let szumB=null;
function szmer(co,o){const c=window.Glosnia?.ctx?.();if(!c||c.state!=='running'||document.hidden)return;szumB??=(()=>{const b=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b})();
  const S=gl(7,1,o),puf=(t,dl,g,f,q)=>{const s=c.createBufferSource(),b=c.createBiquadFilter(),v=c.createGain();s.buffer=szumB;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f*.72,t+dl);v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(g*S,t+dl*.35);v.gain.exponentialRampToValueAtTime(.0001,t+dl);s.connect(b).connect(v).connect(c.destination);s.start(t,Math.random()*.6,dl+.02)};
  let t=c.currentTime+.02;if(co==='wesz')for(let i=0;i<4+Math.random()*4;i++){puf(t,.07,.030,1150+Math.random()*500,2.2);t+=.10+Math.random()*.06}
  else if(co==='chrup')for(let i=0;i<5;i++){puf(t,.035,.050,2600+Math.random()*1500,1.4);t+=.13+Math.random()*.09}
  else if(co==='fuka')for(let i=0;i<3;i++){puf(t,.16,.050,820,1.1);t+=.24}
  else for(let i=0;i<7;i++){puf(t,.05,.022,3200+Math.random()*2400,.8);t+=.05+Math.random()*.08}}

/* ---------- droga: czas od zmroku → miejsce i zajęcie ---------- */
let L=null,LU=new Map();
const CO=['huele','cava','come','huele','rasca','cava'];
function przygotuj(R,nr){const P=[R.gn,...R.l],c=new THREE.CatmullRomCurve3(P.map(([x,z])=>V(x,0,z)),true,'centripetal'),D=c.getLength(),n=P.length,pl=[];c.arcLengthDivisions=400;c.updateArcLengths();
  const l=c.getLengths(400);let t=0,d0=0;/* postoje w punktach ścieżki; ostatni odcinek wraca do gniazda */
  for(let i=1;i<=n;i++){const d1=i===n?D:l[Math.round(i/n*400)];pl.push({t,do:t+(d1-d0)/R.v,a:d0,b:d1});t+=(d1-d0)/R.v;if(i<n){const p=5+6*h3(nr,i,3);pl.push({t,do:t+p,a:d1,b:d1,i});t+=p}d0=d1}
  return{c,D,pl,T:t,ile:max(1,floor((NOC-20*nr)/t)),od:9+nr*14}}
function gdzie(q,t,dz){const W=q.dr;t-=W.od;if(t<=0||t>=W.T*W.ile)return null;const n=floor(t/W.T),u=t-n*W.T,e=W.pl.find(p=>u<p.do)||W.pl.at(-1);return{d:e.a===e.b?e.a:mix(e.a,e.b,(u-e.t)/(e.do-e.t)),co:e.i?CO[floor(h3(dz+n,e.i,q.nr)*CO.length)]:'anda',u:e.i?(u-e.t)/(e.do-e.t):0}}
const pun=(q,d)=>{const p=q.dr.c.getPointAt(kl(d/q.dr.D,0,1));return[p.x,p.z]};
function buduj(){L=[];RODY.forEach((R,nr)=>{const gn=gniazdo(R.gn,nr,R.l[0]),dr=przygotuj(R,nr);for(let i=0;i<=(R.mlode||0);i++){const q={nr,i,R,dr,gn,...jez(i?.62-.04*(i%2):1.18),x:0,z:0,y:0,k:0,krok:0,u:0,cel:0,op:0,spok:0,nowe:1,poza:'',f:h3(nr,i,9)*6.28,nast:0};L.push(q);
    przeszkody.push({zywy:1,get x(){return q.x},get z(){return q.z},get y(){return q.y},get r(){return q.g.visible&&!q.nie?.10*q.s:0}})}})}

/* gdzie jest jeż, który zszedł ze swojej ścieżki: na rękach, w domu, w który go wniesiono, albo w drodze do miejsca, gdzie ścieżka na niego czeka */
function pozaDroga(q,dt,X,Z,K,lu){if(q.nie)return[q.nie.x,q.nie.z,q.nie.k];const naj=lu.reduce((a,o)=>min(a,hypot(o.x-q.x,o.z-q.z)),99);
  if(q.dm){if(naj>9){q.dm=0;q.nowe=1}return[q.x,q.z,q.k]}if(!q.wr)return[q.x,q.z,q.k];if(naj>34){q.wr=null;q.nowe=1;return[X,Z,K]}if(q.u>.05||q.gp>TERAZ)return[q.x,q.z,q.k];
  const w=q.wr;if(!w.k){const t=trasa(q.x,q.z,X,Z);if(!t){q.dm=1;q.wr=null;return[q.x,q.z,q.k]}w.k=[...t.map(p=>[p.x,p.z]),[X,Z]]}const p=w.k[0]||[X,Z],dx=p[0]-q.x,dz=p[1]-q.z,d=hypot(dx,dz);if(d<.04){if(w.k.length)w.k.shift();else q.wr=null;return[q.x,q.z,q.k]}const s=min(d,.42*dt);return[q.x+dx/d*s,q.z+dz/d*s,atan2(dx,dz)]}
export function tykJezy(dt,{h,dz,ludzie,mieszkancy=[],czas,widac=true}){
  if(!L)buduj();TERAZ=czas;const t=((h-OD+24)%24)*GODZ;
  /* jak szybko kto się rusza: przed biegiem jeż się chowa, przed stojącym nie */
  const lu=[...ludzie,...mieszkancy].map((o,i)=>{const kl_=o.id||'g'+i,b=LU.get(kl_)||{x:o.x,z:o.z,v:0};const v=min(9,hypot(o.x-b.x,o.z-b.z)/max(dt,.001));b.v+=(v-b.v)*(1-Math.exp(-dt*5));b.x=o.x;b.z=o.z;LU.set(kl_,b);return{x:o.x,y:o.y,z:o.z,v:b.v}});
  for(const q of L)if(!q.i)q.gn.g.visible=widac&&ludzie.some(o=>hypot(o.x-q.gn.p.x,o.z-q.gn.p.z)<48);
  for(const q of L){const m=L[L.indexOf(q)-q.i],lag=q.i*.27+(q.i?.10:0);
    if(!widac){q.g.visible=false;q.nowe=1;continue}
    // młode idą po śladzie matki
    let G=gdzie(q,t-(q.i?m.op:q.op),dz);const wol=q.nie||q.dm||q.wr||q.gp>czas;/* na rękach, postawiony gdzieś i w drodze powrotnej: jego ścieżka czeka */if(wol&&!q.i)q.op+=dt;if(!G&&wol)G={d:0,co:'huele'};if(!G){q.g.visible=false;q.nowe=1;q.op=0;q.u=q.cel=0;continue}
    const d=max(0,G.d-lag*(G.co==='anda'?1:.8)),[x,z]=pun(q,d),bok=q.i?sin(d*2.1+q.f)*.05:sin(d*1.3+q.f)*.10,[x2,z2]=pun(q,d+.12),K=atan2(x2-x,z2-z);let X=x+cos(K)*bok,Z=z-sin(K)*bok,kc=K;const wGn=!wol&&(d<.15||d>q.dr.D-.15);if(wol)[X,Z,kc]=pozaDroga(q,dt,X,Z,K,ludzie);
    if(!wol&&(q.nowe||hypot(X-q.x,Z-q.z)>1.5)){q.nowe=0;q.x=X;q.z=Z;q.k=K}
    let v=hypot(X-q.x,Z-q.z)/max(dt,.001);q.x=X;q.z=Z;q.y=q.nie?q.nie.y-.075*q.s:q.dm?q.y:ziemia(X,Z);const idzie=(G.co==='anda'||q.wr)&&!q.nie&&v>.03;v=min(v,1.2);
    q.k+=atan2(sin(kc-q.k),cos(kc-q.k))*(1-Math.exp(-dt*(q.nie?30:4)));q.krok+=v*dt*46/q.s;
    // strach
    let bl=0,nied=0,naj=99;for(const o of lu){const e=hypot(o.x-X,o.z-Z);if(abs(o.y-q.y)>2)continue;naj=min(naj,e);if(e<.55+min(2.1,o.v*.62)&&o.v>.25)bl=1;if(e<1.5+min(2.4,o.v*.7)&&o.v>.25)nied=1}
    if(q.nie){bl=nied=0;q.spok=0;q.cel=q.nie.t<6&&!(q.gp>czas)?1:0}else if(q.gp>czas)bl=nied=0;if(bl&&!q.cel){q.cel=1;q.spok=0;if(naj<7)szmer('fuka',naj)}if(q.cel&&!q.nie){q.spok=nied?0:q.spok+dt;if(q.spok>4.2+q.f*.35)q.cel=0}
    if(q.i&&m.cel&&!q.cel&&m.u>.3){q.cel=1;q.spok=0}if(!q.i&&L.some(o=>o.nr===q.nr&&o.i&&o.cel)&&!q.cel&&nied)q.cel=1;
    q.u+=(q.cel-q.u)*(1-Math.exp(-dt*(q.cel?7:1.6)));if(q.cel&&q.u>.995)q.u=1;if(!q.cel&&q.u<.004)q.u=0;
    if(!q.i&&!wol){const stoi=q.u>.02||nied||L.some(o=>o.nr===q.nr&&o.i&&o.u>.05);if(stoi)q.op+=dt;else if(q.op>0)q.op=max(0,q.op-dt*.35)}
    q.nied=(q.nied||0)+((nied&&!q.cel?1:0)-(q.nied||0))*(1-Math.exp(-dt*6));q.poza=q.u>.5?'bola':nied||q.nie||q.gp>czas?'escucha':q.wr?'anda':q.dm?'huele':G.co;
    // rysowanie
    const g=q.g,s=q.s,u=q.u,e=u*u*(3-2*u),W=wGn?gl(0,.15,min(d,q.dr.D-d)):1;g.visible=naj<34&&W>.02&&!q.nie?.chowa;if(!g.visible)continue;const plask=q.nie||q.dm,p1=plask?q.y:ziemia(X+sin(q.k)*.10*s,Z+cos(q.k)*.10*s),p0=plask?q.y:ziemia(X-sin(q.k)*.10*s,Z-cos(q.k)*.10*s),cz=czas+q.f;
    g.position.set(X,(p0+p1)/2+.002+(idzie?abs(sin(q.krok))*.004*s:0),Z);g.rotation.set(-atan2(p1-p0,.20*s)*(1-e),q.k,idzie?sin(q.krok)*.05:0,'YXZ');
    const cava=q.poza==='cava',huele=q.poza==='huele'||q.poza==='anda',come=q.poza==='come',rasca=q.poza==='rasca';
    q.tul.visible=u<.93;q.tul.scale.set(1+.10*e,(1+.32*e)*(1+sin(cz*2.4)*.012),1-.20*e);q.tul.position.y=-.004*e;q.tul.rotation.x=.12*q.nied;
    const G_=q.glowa;G_.visible=u<.8;G_.position.set(0,mix(.066,.050,e)-.010*q.nied,mix(.082,.012,e)-.014*q.nied);G_.scale.setScalar(1-.35*e);
    G_.rotation.x=mix((huele?.10+.09*sin(cz*13)*(sin(cz*1.7)>-.2?1:.2):cava?.42+.16*sin(cz*9):come?.20+.05*sin(cz*17):rasca?-.25:-.12)*(1-q.nied)-.10*q.nied,1.7,e);G_.rotation.y=(cava?.34*sin(cz*2.3):huele?.22*sin(cz*1.1):0)*(1-e);G_.rotation.z=rasca?.35*(1-e):0;
    const A=idzie?.62:0;q.nogi.forEach((n,j)=>{const f=q.krok+(j===1||j===2?PI:0);n.visible=u<.8;n.scale.y=1-.75*e;n.rotation.x=sin(f)*A+(rasca&&j===2?-1.1+.35*sin(cz*34):cava&&j<2?.35*sin(cz*9+j*PI):0);n.position.y=.043+max(0,cos(f))*A*.012+(rasca&&j===2?.022:0)});
    q.kula.visible=u>.30;const R=gl(.30,.95,u);q.kula.scale.setScalar((.72+.28*R)*(1+sin(cz*1.9)*.014));q.kula.position.set(0,.083,-.012);q.kula.rotation.x=.5*e;
    g.scale.set(s*max(.4,W),s*max(.4,W),s*max(.4,W));
    if(!q.i&&naj<7&&czas>q.nast&&u<.1){q.nast=czas+2.2+h3(floor(czas),q.nr,5)*4;szmer(come?'chrup':wGn||cava?'szel':'wesz',naj)}}}
const CZYNY={huele:[['olfatear','węszyć'],['El erizo está olfateando la tierra.','Jeż węszy przy ziemi.']],anda:[['pasear','spacerować'],['El erizo pasea de noche.','Jeż spaceruje nocą.']],cava:[['escarbar','grzebać, rozgrzebywać (ziemię)'],['El erizo está escarbando la tierra.','Jeż rozgrzebuje ziemię.']],come:[['comer','jeść'],['El erizo está comiendo un escarabajo.','Jeż je chrząszcza.']],rasca:[['rascarse','drapać się'],['El erizo se está rascando.','Jeż się drapie.']],escucha:[['escuchar','słuchać'],['El erizo escucha si viene alguien.','Jeż słucha, czy ktoś idzie.']],bola:[['hacerse una bola','zwinąć się w kulkę'],['El erizo se ha hecho una bola.','Jeż zwinął się w kulkę.']]};
/* nazwy na zdjęciach: jeż, kolce, pyszczek, młode i sterta suchych liści */
export function celeJezy(p){const l=[];if(!L)return l;for(const q of L){const o=hypot(q.x-p.x,q.z-p.z),s=q.s;if(q.i===0&&hypot(q.gn.p.x-p.x,q.gn.p.z-p.z)<18)l.push({es:'la hojarasca',pl:'suche, opadłe liście',p:q.gn.p,r:.4,dal:18});if(!q.g.visible||o>18)continue;const P=(x,y,z)=>V(q.x+(x*cos(q.k)+z*sin(q.k))*s,q.y+y*s,q.z+(z*cos(q.k)-x*sin(q.k))*s);
    l.push(q.i?{es:'la cría',pl:'młode (zwierzęcia)',p:P(0,.07,0),r:.08,zyje:1,dal:12}:{es:'el erizo',pl:'jeż',p:P(0,.08,-.02),r:.13,zyje:1,dal:18});if(q.i)continue;l.push({es:'las púas',pl:'kolce',p:P(.03,.13,-.05),r:.05,zyje:1,drobne:1,dal:6});if(q.u<.4)l.push({es:'el hocico',pl:'pyszczek, ryjek',p:P(0,.055,.17),r:.04,zyje:1,drobne:1,dal:6});
    const c=CZYNY[q.poza];if(c&&o<12)l.push({es:c[0][0],pl:c[0][1],zd:c[1],p:P(0,.05,.10),r:.10,zyje:1,czyn:1})}return l}
const WIE=[['Por la noche busca caracoles y escarabajos.','W nocy szuka ślimaków i chrząszczy.'],['Si te quedas quieto, sigue su camino.','Jeśli stoisz spokojnie, pójdzie dalej.'],['No hay que darle leche: le sienta mal.','Nie wolno dawać mu mleka, bo mu szkodzi.'],['Tiene unas cinco mil púas.','Ma około pięciu tysięcy kolców.']];let wie=0;
export function ofertyJezy(daje,patrzy,of,poznaj,pogladz,wn){if(L)for(const q of L)if(q.g.visible&&!q.i){if(q.nie||wn&&!q.dm)continue;const s=patrzy(q.x,q.y+.08,q.z,2.8,.30,[.10,.14,.18]);patrzy.p=[q.x,q.y+(dotyk?.80:.50),q.z];daje(s,()=>Object.assign(q.u>.5?of('el erizo','jeż','Espera sin moverte',()=>poznaj('la bola','kulka, piłka',['El erizo se ha hecho una bola.','Jeż zwinął się w kulkę.'],true)):of('el erizo','jeż','Acarícialo con cuidado',()=>pogladz('e'+L.indexOf(q))),{brz:'e'+L.indexOf(q)}))}}
/* głaskanie i noszenie: en-brazos.js */
let TERAZ=0;
export const noszJeze=poznaj=>({jest:i=>!!L?.[i],poz:i=>L[i],bl:()=>1.15,grz:i=>.15*L[i].s,imie:()=>['el erizo','jeż'],nies(i,m){Object.assign(L[i],{nie:m,dm:0,wr:null,nowe:0});L[i].g.visible=true},
  pusc(i,p){const q=L[i];Object.assign(q,{nie:null,x:p.x,y:p.y,z:p.z,k:p.k,dm:p.dm?1:0,wr:p.dm?null:{k:null},spok:0,cel:1,nowe:0})},glask(i){L[i].gp=TERAZ+4},
  zdanie:()=>['Pincha un poco. Mejor con las dos manos.','Trochę kłuje. Lepiej obiema rękami.'],poglaskane(i){L[i].u>.5?poznaj('pinchar','kłuć',['Con cuidado: las púas pinchan.','Ostrożnie, kolce kłują.'],true):poznaj('el erizo','jeż',WIE[wie++%WIE.length],true)},
  mowi:(i,id)=>id==='luz'?['Déjalo donde lo has encontrado. Tiene su camino.','Zostaw go tam, skąd go masz. On ma swoją drogę.']:null});
export const stanJezy=()=>L?.map(q=>({nr:q.nr,i:q.i,x:q.x,z:q.z,u:q.u,poza:q.poza,widac:q.g.visible,op:q.op}));
export const TRASY=()=>{if(!L)buduj();return L.filter(q=>!q.i).map(q=>({nr:q.nr,D:q.dr.D,T:q.dr.T,ile:q.dr.ile,p:Array.from({length:Math.ceil(q.dr.D/.4)},(_,i)=>pun(q,i*.4))}))};
