/* Gdzie wieś trzyma jedzenie na zimę i gdzie się myje: piwnica pod klapą i strych nad kuchnią u cioci Rosy, umywalka na stojaku,
   wychodek za domem i wspólna pralnia. Łazienek z wanną nikt tu nie ma: po wodę chodzi się do studni, a prać do wspólnego basenu. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {dodajDrabine} from './drabina.js';
import {W_,kij,obrecz,MIEJSCE} from './obejscia.js';
import {SZNURY} from './colada-dane.js';
/* części wozu (woz.js), kamienie i paprocie (krasowe.js) podaje swiat.js: import stąd zapętlałby moduły */let kolo,osG,poprz,vara,deskaG,bokG,przodG,OSI,KOLO,glaz,kepy,paproc;
import {worekG,DOMY,bezKwiatow} from './izby.js';
import {REKA} from './pismo.js';
import {aguamanil} from './retrete.js';
const {THREE,V,rng,w,tu,macierz,daj,grupa,klocek,decha,walec,toczony,scena,cele,przeszkody,mat,lampy,polac,pek}=X,{sin,cos,PI,abs,min,max,hypot}=Math;
const kul=(q,a=1,b=1,c=1,n=12)=>new THREE.SphereGeometry(q,n,max(6,n*.7|0)).scale(a,b,c),mix=(a,b,t)=>a+(b-a)*t;
const DR=0xa8845c,CI=0x6a5038,JA=0xc9a878,r=rng(1946),odc=(k,s=.14)=>new THREE.Color(k).multiplyScalar(1-s/2+r()*s),na=(x,y,z,ry,f,s=1)=>w(macierz(x,y,z,ry,0,0,s),f);
/* własna losowość ławek przy wychodkach, żeby reszta rzeczy stała tak jak dotąd */const rA=rng(5304),odcA=(k,s=.18)=>new THREE.Color(k).multiplyScalar(1-s/2+rA()*s);
let wnT='';const S=(es,pl,x,y,z,q,o)=>{X.slowo(es,pl,x,y,z,q);const c=cele.at(-1);if(wnT)c.wn=wnT;if(o)Object.assign(c,o)};
/* piwnica i strych leżą nad sobą, więc przeszkody mają numer poziomu: −1 pod podłogą, 1 nad kuchnią */
const mu=(poz,x,z,q)=>{const p=V(x,0,z).applyMatrix4(tu());przeszkody.push({x:p.x,z:p.z,r:q,poz})},bl=(poz,a,b,c,d,q=.05)=>Object.assign(W.sciana(a,b,c,d,q),{poz,yy:0,yr:1e9});
export const Z={lina:null,wieko:null,luc:null,kran:null,klapa:null,d:null,ds:null,gr:null,kufer:null,drz:[],kat:0,sloj:null,obr:0};

/* ---------- drobne rzeczy ---------- */
export const sloik=(x,y,z,k,h=.15,q=.048,cap=0xc9a040)=>na(x,y,z,r()*6,()=>{daj('kolor',walec(q*.90,q*.90,h*.80,14),0,h*.42,0,0,0,0,k);daj('szklo',toczony([[0,0],[q*.96,0],[q,.012],[q,h*.80],[q*.78,h*.92],[q*.78,h]],16),0,0,0);if(cap)daj('kolor',walec(q*.86,q*.88,.022,14),0,h+.006,0,0,0,0,cap)});
const szynka=(x,y,z,ry,s=1)=>w(macierz(x,y,z,ry,.06,0,s),()=>{daj('zelazo',walec(.004,.004,.16,5),0,.04,0);daj('kolor',toczony([[0,-.80],[.05,-.79],[.105,-.72],[.128,-.60],[.112,-.46],[.066,-.32],[.036,-.20],[.034,-.12],[0,-.11]],18).scale(1,1,.66),0,0,0,0,0,0,0x8c4a26);daj('kolor',toczony([[0,-.795],[.052,-.785],[.108,-.72],[.120,-.62]],18).scale(1.01,1,.68),0,-.004,.006,0,0,0,0xe2c08a);daj('kolor',walec(.026,.036,.07,10),0,-.08,0,0,0,0,0x2a201a);daj('kolor',obrecz(.036,.006,12).rotateX(PI/2),0,-.14,0,0,0,0,0xe8dcb8)});
const chorizo=(x,y,z,ry,n=3)=>na(x,y,z,ry,()=>{for(let i=0;i<n;i++){const o=(i-(n-1)/2)*.10,c=new THREE.CatmullRomCurve3([V(-.045,0,o),V(-.06,-.18,o),V(-.045,-.34,o),V(0,-.40,o),V(.045,-.34,o),V(.06,-.18,o),V(.045,0,o)]);daj('gladki',new THREE.TubeGeometry(c,22,.017,8),0,-.02,0,0,0,0,odc(0x8a2a18));kij(-.045,-.02,o,.045,-.02,o,.003,0xe8dcb8,'kolor')}});
const ristra=(x,y,z,n,f,ds=.040,R=.030)=>{kij(x,y,z,x,y-n*ds-.12,z,.005,0xc8b070,'kolor');for(let i=0;i<n;i++)na(x+sin(i*2.2)*R,y-.12-i*ds,z+cos(i*2.2)*R,i*2.2,f)};
const beczka=(L,R,k=0xa07850)=>{const p=[[0,-L/2+.03],[R*.74,-L/2+.03],[R*.74,-L/2],[R*.80,-L/2],[R*.92,-L*.28],[R,0],[R*.92,L*.28],[R*.80,L/2],[R*.74,L/2],[R*.74,L/2-.03],[0,L/2-.03]];daj('drewno',toczony(p,28,1.4),0,0,0,0,0,0,k);for(const [y,q] of [[-.43,.84],[-.27,.935],[.27,.935],[.43,.84]])daj('zelazo',new THREE.CylinderGeometry(R*q+.006,R*q+.006,.035,28,1,true),0,y*L,0)};
const siec=(ry,R=.42)=>na(0,0,0,ry,()=>{const n=5;for(let i=0;i<=n;i++){const a=i/n*PI/2;kij(0,0,0,sin(a)*R,-.08*R,cos(a)*R,.0012,0xe8e8e4,'kolor')}for(let j=1;j<6;j++)for(let i=0;i<n;i++){const a=i/n*PI/2,b=(i+1)/n*PI/2,q=j/6*R;kij(sin(a)*q,-.08*q,cos(a)*q,sin(b)*q,-.08*q,cos(b)*q,.0010,0xe8e8e4,'kolor')}});
const drab=(st,sz,szer,os,k=0xc8a478)=>{/* os: 'x' lub 'z' – w którą stronę leżą szczeble */const d=V(...sz).sub(V(...st)),L=d.length(),o=e=>os==='z'?[0,0,e]:[e,0,0];for(const e of [-1,1]){const p=o(e*szer/2);kij(st[0]+p[0],st[1],st[2]+p[2],sz[0]+p[0],sz[1],sz[2]+p[2],.030,odc(k),'drewno',.027)}for(let y=.30;y<d.y-.06;y+=.30){const t=y/d.y,p=o(szer/2+.02),x=st[0]+d.x*t,z=st[2]+d.z*t;kij(x-p[0],st[1]+y,z-p[2],x+p[0],st[1]+y,z+p[2],.018,odc(0xd8b88a),'drewno')}};
const sw=(x,y,z)=>V(x,y,z).applyMatrix4(tu());
/* własny układ: podłoga w domu cioci to y = 0 */
const DOM=()=>macierz(W.CIOCIA.x,W.CIOCIA.y+.22,W.CIOCIA.z,W.CIOCIA.ry);

/* ---------- piwnica ---------- */
function piwnica(){
  {const {KL:k}=W,c=V((k.x0+k.x1)/2,0,(k.z0+k.z1)/2);W.DZIURY.push({m:DOM().multiply(macierz(c.x,0,c.z)).invert(),x0:k.x0-c.x,x1:k.x1-c.x,z0:k.z0-c.z,z1:k.z1-c.z,c:c.applyMatrix4(DOM())})}
  const {PIW,KL,LUC}=W,{x0,x1,z0,z1,y:YP,su}=PIW,cx=(x0+x1)/2,cz=(z0+z1)/2,A=x1-x0,B=z1-z0,H=su-YP;mat.lampa_sotano??=mat.lampa.clone();mat.lampa_sotano.emissiveIntensity=.05;mat.luc??=new THREE.MeshBasicMaterial({color:0xffffff});
  // klapa i drabina
  Z.klapa=grupa(()=>{const a=KL.x1-KL.x0-.03,b=KL.z1-KL.z0-.02;for(let i=0;i<5;i++)daj('drewno',decha(b,.04,a/5-.006),-a/2+(i+.5)*a/5,0,b/2+.01,PI/2,0,0,odc(0x9a7448));for(const z of [.14,b-.12])daj('drewno',klocek(a-.10,.045,.08),0,-.042,z,0,0,0,CI);for(const e of [-1,1]){daj('zelazo',klocek(.045,.008,.30),e*.36,.024,.15);daj('zelazo',walec(.012,.012,.07,8).rotateZ(PI/2),e*.36,.020,.004);for(const q of [.08,.18,.27])daj('zelazo',kul(.008),e*.36,.030,q)}daj('zelazo',klocek(.10,.006,.10),0,.023,b-.12);daj('zelazo',obrecz(.055,.008,18).rotateX(PI/2),0,.030,b-.17)});
  {const p=sw((KL.x0+KL.x1)/2,0,KL.z0);Z.klapa.position.copy(p);Z.klapa.rotation.set(0,W.CIOCIA.ry,0,'YXZ');scena.add(Z.klapa)}
  wnT='rosa';S('la trampilla','klapa w podłodze',(KL.x0+KL.x1)/2,.03,(KL.z0+KL.z1)/2-.1,.40);S('la argolla','kółko, uchwyt',(KL.x0+KL.x1)/2,.05,KL.z1-.17,.09,{gdy:()=>Z.kat<.1});wnT='';
  for(const [a,b,c,d] of [[KL.x1-KL.x0+.14,.07,0,KL.z0-.035],[KL.x1-KL.x0+.14,.07,0,KL.z1+.035]])daj('drewno',klocek(a,.05,b),(KL.x0+KL.x1)/2,-.012,d,0,0,0,CI);for(const x of [KL.x0-.035,KL.x1+.035])daj('drewno',klocek(.07,.05,KL.z1-KL.z0),x,-.012,(KL.z0+KL.z1)/2,0,0,0,CI);
  {const b=[bl(0,KL.x0+.05,KL.z0+.05,KL.x1-.05,KL.z0+.05,.04),bl(0,KL.x0+.05,KL.z1-.05,KL.x1-.05,KL.z1-.05,.04),bl(0,KL.x0+.05,KL.z0+.05,KL.x0+.05,KL.z1-.05,.04),bl(0,KL.x1-.05,KL.z0+.05,KL.x1-.05,KL.z1-.05,.04)];for(const s of b)s.yr=-1;Z.brzeg=b}
  const dz=(KL.z0+KL.z1)/2,st=[-2.36,YP,dz],sz=[-1.94,-.07,dz];
  Z.d=dodajDrabine({es:'la escalera de mano',pl:'drabina',st:sw(...st),sz:sw(...sz),podl:sw(0,0,0).y,przed:sw(-3.0,YP,dz),gora:sw(-1.28,0,dz)});Z.d.zam=()=>Z.kat<.9;
  Z.gr=grupa(()=>w(DOM(),()=>w(macierz(0,YP,0),()=>{wnT='sotano';
    const KA=0xb8a890,sc=(a,h,b,x,y,z)=>daj('mur',klocek(a,h,b,.75),x,y,z,0,0,0,KA);
    sc(.3,H+.1,B+.6,x0-.15,H/2,cz);sc(.3,H+.1,B+.6,x1+.15,H/2,cz);sc(A,H+.1,.3,cx,H/2,z1+.15);
    // tylna ściana z okienkiem pod sufitem: szyb idzie skosem do kraty przy ziemi
    {const l=LUC.x-LUC.a/2,p=LUC.x+LUC.a/2,d=LUC.y-LUC.b/2-YP,g=LUC.y+LUC.b/2-YP;sc(l-x0,H+.1,.3,(l+x0)/2,H/2,z0-.15);sc(x1-p,H+.1,.3,(p+x1)/2,H/2,z0-.15);sc(LUC.a,d+.05,.3,LUC.x,(d-.05)/2,z0-.15);sc(LUC.a,H+.05-g,.3,LUC.x,(g+H+.05)/2,z0-.15);
      w(macierz(LUC.x,(d+g)/2,z0-.3),()=>{const L=.62;for(const e of [-1,1])daj('tynk',klocek(.05,LUC.b+.7,L),e*(LUC.a/2+.02),.2,-L/2,0,0,0,0xd8cdb8);daj('tynk',klocek(LUC.a+.1,.05,L+.2),0,-LUC.b/2+.10,-L/2,0,.42,0,0xe0d6c0);daj('tynk',klocek(LUC.a+.1,.05,L+.2),0,LUC.b/2+.12,-L/2,0,.42,0,0xc8bca6);daj('luc',new THREE.PlaneGeometry(LUC.a+.1,LUC.b+.5),0,.24,-L+.06)});
      for(let i=0;i<5;i++)daj('zelazo',walec(.010,.010,LUC.b,7),LUC.x-LUC.a/2+(i+.5)*LUC.a/5,(d+g)/2,z0-.10);daj('mur',klocek(LUC.a+.16,.07,.12,.8),LUC.x,d-.02,z0+.02,0,0,0,0xcabca4);S('el tragaluz','okienko przy ziemi, świetlik',LUC.x,(d+g)/2,z0-.05,.24);S('la reja','krata',LUC.x-.2,(d+g)/2,z0-.09,.10)}
    // klepisko z płaskich kamieni
    daj('mur',klocek(A+.2,.12,B+.2,.55),cx,-.06,cz,0,0,0,0x9a8468);
    // strop: belki i deski, z dziurą na klapę
    for(const x of [KL.x0-.13,KL.x1+.13,-.72,.28,1.28])daj('drewno',klocek(.14,.17,B),x,H-.085,cz,0,0,0,odc(0x7a5a3a));daj('drewno',klocek(KL.x1-KL.x0+.26,.15,.11),(KL.x0+KL.x1)/2,H-.075,KL.z1+.055,0,0,0,0x7a5a3a);
    {const n=Math.round(B/.21),s=B/n;for(let i=0;i<n;i++){const z=z0+(i+.5)*s,wK=z+s/2>KL.z0-.01&&z-s/2<KL.z1+.01;for(const [a,b] of wK?[[x0,KL.x0],[KL.x1,x1]]:[[x0,x1]])daj('drewno',decha(b-a,.04,s-.008),(a+b)/2,H+.02,z,0,0,0,odc(0xa88a62))}}
    drab([st[0],0,st[2]],[sz[0],sz[1]-YP,sz[2]],.46,'z');mu(-1,st[0]+.1,st[2],.12);
    S('la escalera de mano','drabina',-2.24,1.1,dz,.40);S('el peldaño','szczebel',-2.30,.62,dz,.18);S('la viga','belka',-.72,H-.10,-.4,.20);S('el sótano','piwnica',-.4,1.2,-.6,.9,{duzy:1});S('la piedra','kamień',-1.35,1.0,z1,.35);

    // beczki z moszczem na legarach, pod prawą ścianą
    for(const [i,z] of [[0,-2.25],[1,-1.18]])w(macierz(x1-.62,0,z),()=>{for(const e of [-.30,.30]){daj('drewno',klocek(.10,.14,.92),e,.07,0,0,0,0,CI);for(const q of [-1,1])daj('drewno',klocek(.12,.10,.16),e,.18,q*.30,0,q*.5,0,CI)}w(macierz(0,.55,0,0,0,PI/2),()=>beczka(.96,.42,odc(i?0x9a7048:0xa88058)));
      daj('drewno',walec(.022,.028,.10,10).rotateZ(PI/2),-.50,.30,0,0,0,0,0xd8b88a);daj('drewno',walec(.016,.016,.08,8),-.53,.33,0,0,0,0,0xc09a68);daj('kolor',walec(.035,.03,.05,12),0,.985,0,0,0,0,0xd0b080)});
    S('el tonel','duża beczka',x1-.75,.62,-2.25,.40);S('el grifo','kurek, kran',x1-1.13,.31,-1.18,.10);S('el corcho','korek',x1-.62,.99,-1.18,.07);bl(-1,x1-.95,-2.7,x1-.95,-.75,.16);bl(-1,x1-.95,-.75,x1,-.75,.10);
    na(x1-1.14,0,-1.18,.4,()=>{daj('kolor',toczony([[0,0],[.075,0],[.105,.06],[.10,.15],[.055,.21],[.050,.235],[.062,.25],[.050,.25],[.040,.22],[.085,.15],[.09,.06],[0,.012]],22),0,0,0,0,0,0,0xb8643c);daj('kolor',obrecz(.045,.010,14).rotateY(PI/2),0,.17,.115,0,0,0,0xb8643c)});S('el mosto','moszcz, sok z winogron',x1-1.14,.16,-1.18,.13);
    // szynki i kiełbasy pod sufitem
    kij(.62,H-.16,-.18,x1,H-.16,-.18,.022,0x8a6a48);szynka(.82,H-.18,-.18,.3);szynka(1.22,H-.18,-.18,-.2,1.06);szynka(1.64,H-.18,-.18,.5,.95);S('el jamón','szynka (dojrzewająca)',1.22,H-.72,-.18,.24);S('la pezuña','kopytko',.82,H-.26,-.18,.06);
    kij(-1.55,H-.20,z0+.22,-.05,H-.20,z0+.22,.018,0x8a6a48);chorizo(-1.36,H-.21,z0+.22,PI/2,2);chorizo(-1.10,H-.21,z0+.22,PI/2,3);S('el chorizo','kiełbasa chorizo',-1.12,H-.45,z0+.24,.20);
    ristra(-.72,H-.20,z0+.22,11,()=>W_.cebolla(),.075,.045);ristra(-.44,H-.20,z0+.22,14,()=>W_.ajo());ristra(-.22,H-.20,z0+.22,12,()=>W_.ajo());S('la cebolla','cebula',-.72,H-.70,z0+.24,.20);S('la ristra de ajos','warkocz czosnku',-.33,H-.58,z0+.24,.22);
    // skrzynia z ziemniakami, worki z mąką
    na(-.80,0,z0+.36,0,()=>{for(const e of [-1,1])for(const y of [.10,.24,.38]){daj('drewno',decha(1.06,.022,.125),0,y,e*.29,0,PI/2,0,odc(JA));}for(const e of [-1,1])for(const y of [.10,.24,.38])daj('drewno',decha(.58,.022,.125),e*.52,y,0,PI/2,PI/2,0,odc(JA));for(const a of [-1,1])for(const b of [-1,1])daj('drewno',klocek(.045,.47,.045),a*.50,.235,b*.265,0,0,0,CI);daj('kolor',klocek(1.0,.30,.54),0,.17,0,0,0,0,0x6a5238);for(let i=0;i<58;i++)na((r()-.5)*.88,.31+r()*.04+(1-abs(i%9-4)/4)*.03,(r()-.5)*.44,r()*6,()=>W_.patata())});S('la patata','ziemniak',-.80,.40,z0+.38,.22);S('la caja de madera','drewniana skrzynia',-.80,.20,z0+.66,.30);bl(-1,-1.32,z0+.34,-.28,z0+.34,.26);
    const wor=(x,z,s=1,biel)=>na(x,0,z,r()*3,()=>{daj('kolor',worekG(),0,0,0,0,0,0,odc(0xdccfae,.08));daj('kolor',kul(.17,1.08,biel?.34:.22,.92),0,.445,0,0,0,0,biel?0xfbf8ee:0xb89a6a);for(let i=0;i<7;i++)daj('kolor',klocek(.004,.07+r()*.05,.003),sin(i*.9)*.262,.17+r()*.12,cos(i*.9)*.232,i*.9,0,(r()-.5)*.3,0xc4b48c)},s);
    wor(.18,z0+.33,1,1);wor(.70,z0+.32,.96);wor(.45,z0+.72,.92);S('el saco de harina','worek mąki',.18,.36,z0+.36,.24);S('la harina','mąka',.18,.50,z0+.33,.14);S('el saco','worek',.45,.22,z0+.76,.24);bl(-1,.18,z0+.32,.72,z0+.32,.26);mu(-1,.45,z0+.72,.24);daj('kolor',kul(.10,1.4,.10,1),.05,.012,z0+.66,0,0,0,0xf6f0e0);
    na(.50,.53,z0+.30,.9,()=>{daj('metal',toczony([[0,0],[.045,0],[.055,.05],[.05,.05],[.042,.008],[0,.008]],16),0,0,0,0,0,0,0xb8bec4);kij(.05,.03,0,.19,.045,0,.008,0xb98a5a)});
    // półki z przetworami na przedniej ścianie
    const P0=-.95,P1=1.55,PG=.36,pz=z1-PG/2,KP=[[0xb02a18,'tomate'],[0xe8a030,'melo'],[0x5a7a2a,'oliwki'],[0x7a1a3a,'dzem'],[0xd88a20,'miod']];for(const y of [.42,.92,1.42]){daj('drewno',decha(P1-P0,.032,PG),(P0+P1)/2,y,pz,0,0,0,odc(DR));}for(const x of [P0+.03,(P0+P1)/2,P1-.03])daj('drewno',klocek(.045,1.72,PG),x,.86,pz,0,0,0,CI);
    for(const [iy,y] of [.436,.936,1.436].entries())for(let row=0;row<2;row++)for(let i=0;i<18;i++){const x=P0+.13+i*.132+(row?.05:0);if(abs(x-(P0+P1)/2)<.07||x>P1-.09||(iy===1&&!row&&x>1.05&&x<1.24)||(iy===1&&row&&x>1.05&&x<1.24)||!iy)continue;if(!row&&r()<.12)continue;const k=KP[(i/3.6|0)%5];sloik(x,y,pz+(row?.075:-.075),odc(k[0],.18),.13+(k[1]==='miod'?-.02:.02)*r()+.01,.050,k[1]==='dzem'?[0xb5483a,0xe8e0d0,0x3f6f8a][i%3]:0xc4a24a)}
    S('el tarro','słoik',P0+.13+.264,1.50,pz-.09,.09);S('el tomate en conserva','pomidory w słoiku',P0+.26,1.01,pz-.09,.10);S('el melocotón en almíbar','brzoskwinie w syropie',P0+.13+5*.132,1.01,pz-.09,.09);S('las aceitunas','oliwki',P0+.13+8*.132,1.01,pz-.09,.09);S('la mermelada','dżem',P0+.13+12*.132,1.51,pz-.09,.09);S('la tapa','wieczko',P0+.13+13*.132,1.585,pz-.09,.045);S('el estante','półka',.0,.92,pz-PG/2,.16);
    // na dolnej półce: jabłka na słomie i sery
    daj('kolor',klocek(1.0,.02,.30),.92,.445,pz,0,0,0,0xd8bc6a);for(let i=0;i<34;i++)daj('kolor',klocek(.10,.004,.005),.45+r()*.95,.46+r()*.01,pz-.13+r()*.26,r()*6,0,0,odc(0xe0c878,.2));for(let i=0;i<17;i++)na(.50+(i%9)*.105+(i>8?.05:0),.455,pz+(i>8?.07:-.07),r()*6,()=>{const k=[0xc83224,0xd8a030,0xb8c040][r()*3|0];daj('gladki',toczony([[0,.006],[.016,0],[.036,.014],[.044,.040],[.036,.066],[.014,.074],[0,.066]],14),0,0,0,0,0,0,k);kij(0,.066,0,.004,.09,0,.0018,0x5a3a20)});S('la manzana','jabłko',.50+2*.105,.50,pz-.08,.08);S('la paja','słoma',1.30,.47,pz-.12,.10);bl(-1,P0,pz,P1,pz,.16);
    for(const [x,q,k,h] of [[-.70,.135,0xe0b050,.10],[-.40,.125,0xd8c890,.09],[-.12,.105,0xc08a3a,.10],[-.69,.120,0xd0a040,.09]].map((a,i)=>[...a,i]))w(macierz(x,.438+(q===.120?.102:0),pz-.01),()=>daj('kolor',toczony([[0,0],[q-.012,0],[q,.02],[q,h-.02],[q-.012,h],[0,h]],26),0,0,0,0,0,0,odc(k,.06)));S('el queso curado','ser dojrzewający',-.40,.50,pz-.12,.12);
    // słoik z tyłu, etykietą do ściany: karteczki, której nikt nie widział, tamta noc nie zmyła
    Z.sloj=grupa(()=>{const h=.17,q=.056;daj('kolor',walec(q*.9,q*.9,h*.78,16),0,h*.42,0,0,0,0,0x5a3040);daj('szklo',toczony([[0,0],[q*.96,0],[q,.012],[q,h*.80],[q*.78,h*.92],[q*.78,h]],18),0,0,0);daj('kolor',toczony([[0,h+.022],[.050,h+.020],[.060,h-.004],[.070,h-.030],[.066,h-.030],[.052,h]],14),0,0,0,0,0,0,0xe8ddc4);daj('kolor',obrecz(.050,.004,16).rotateX(PI/2),0,h-.008,0,0,0,0,0xb5483a);
      const c=document.createElement('canvas');c.width=256;c.height=150;const g=c.getContext('2d');g.fillStyle='#efe3c6';g.fillRect(0,0,256,150);g.strokeStyle='#b89a6a';g.lineWidth=4;g.strokeRect(7,7,242,136);const pis=()=>{g.fillStyle='#3a2a4a';g.textAlign='center';g.font='700 54px '+REKA;g.fillText('Higos',128,62);g.font='700 32px '+REKA;g.fillText('para cuando vuelvas',128,112);t.needsUpdate=true};const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;pis();document.fonts?.load?.('700 40px Caveat').then(()=>{g.fillStyle='#efe3c6';g.fillRect(12,12,232,126);pis()},()=>{});
      Z.ety=new THREE.Mesh(new THREE.CylinderGeometry(q+.0015,q+.0015,.075,18,1,true,-.72,1.44),new THREE.MeshStandardMaterial({map:t,roughness:.9}))});Z.ety.position.y=.070;Z.sloj.add(Z.ety);
    {const p=V(1.145,.936,pz+.075).applyMatrix4(tu());Z.sloj.userData.p=p;Z.slojT=V(1.145,.936,pz-.10).applyMatrix4(tu())}
    S('la etiqueta','etykieta',1.145,1.01,pz-.10,.07,{gdy:()=>Z.obr>.9});S('el higo','figa',1.145,1.03,pz+.02,.07,{gdy:()=>Z.obr>.9});
    // lewa ściana: drewno na opał, węgiel, balia, gąsiory w wiklinie
    {const X0=x0+.24;for(const z of [-1.12,.10])daj('drewno',klocek(.05,1.0,.05),X0+.2,.5,z,0,0,0,CI);let k=0;for(let y=0;y<6;y++)for(let i=0;i<8-(y%2);i++){const q=.062+r()*.012;daj('kora',walec(q,q*1.05,.44,9).rotateZ(PI/2),X0+r()*.03,.07+y*.128,-1.02+i*.142+(y%2)*.07,0,r()*6,0,odc(0xa89078));daj('kolor',walec(q*.92,q*.92,.004,9).rotateZ(PI/2),X0+.222+r()*.0,.07+y*.128,-1.02+i*.142+(y%2)*.07,0,0,0,odc(0xe0c090));k++}}
    S('la leña','drewno na opał',x0+.42,.45,-.52,.34);bl(-1,x0+.24,-1.15,x0+.24,.12,.22);
    na(x0+.34,0,.48,.3,()=>{daj('zelazo',toczony([[0,0],[.12,0],[.17,.25],[.165,.25],[.115,.015],[0,.015]],20),0,0,0);daj('zelazo',obrecz(.165,.006,20,PI),0,.24,0,PI/2);for(let i=0;i<22;i++)daj('kolor',new THREE.IcosahedronGeometry(.036+r()*.018,0),(r()-.5)*.22,.215+r()*.05,(r()-.5)*.22,r()*6,r()*6,0,[0x1c1a1c,0x262326,0x141214][i%3])});S('el carbón','węgiel',x0+.34,.24,.48,.17);mu(-1,x0+.34,.48,.18);
    for(const [z,s] of [[.84,1]])na(x0+.34,0,z,0,()=>{daj('szklo',toczony([[0,.01],[.16,.02],[.20,.12],[.18,.30],[.08,.42],[.035,.46],[.034,.55],[.042,.56],[.042,.575],[.03,.575]],24),0,0,0,0,0,0,0x3f6a3a);daj('kolor',toczony([[0,.02],[.150,.03],[.185,.12],[.165,.29],[.07,.40],[0,.40]],20),0,0,0,0,0,0,0x3a4a20);for(let i=0;i<9;i++)daj('drewno',obrecz(.168+.040*sin((i+1)/10*PI),.012,22).rotateX(PI/2),0,.02+i*.026,0,0,0,0,odc(0xc09a60,.2));for(let i=0;i<16;i++){const a=i/16*PI*2;kij(sin(a)*.17,0,cos(a)*.17,sin(a)*.214,.245,cos(a)*.214,.007,0xa8824c)}daj('kolor',walec(.024,.020,.05,10),0,.59,0,0,0,0,0xc8a070)},s);S('la garrafa','gąsior, butla',x0+.34,.42,.84,.18);S('el mimbre','wiklina',x0+.34,.13,.84,.15);mu(-1,x0+.34,.84,.2);
    na(x0+.03,1.50,-.50,PI/2,()=>{w(macierz(0,0,.0,0,PI/2,0),()=>{const g=toczony([[0,0],[.29,0],[.36,.34],[.375,.345],[.375,.36],[.35,.35],[.28,.018],[0,.018]],34);g.scale(1.55,1,1);daj('kolor',g,0,0,0,0,0,0,0xa4acae);for(const e of [-1,1])daj('zelazo',obrecz(.05,.008,12,PI),e*.56,.33,0,0,0,-e*PI/2)});for(const e of [-1,1])daj('zelazo',walec(.008,.008,.09,6).rotateX(PI/2),e*.20,.40,.03)});S('la bañera de zinc','cynkowa balia do kąpieli',x0+.30,1.50,-.50,.42);
    // lampa naftowa na haku w belce
    X.naftowa('lampa_sotano',-1.55,H-.42,-1.35,.30,0x7f8f86);Z.lina=[-1.55,H-.62,-1.35];S('el quinqué','lampa naftowa',-1.55,H-.44,-1.35,.16);S('la mecha','knot',-1.55,H-.415,-1.35,.03);
    lampy.push(Object.assign(sw(-1.55,H-.70,-1.35),{dom:'sotano',wsr:1,pali:()=>!!Z.pali,moc0:11}),Object.assign(sw((KL.x0+KL.x1)/2,H-.35,(KL.z0+KL.z1)/2),{dom:'sotano',wsr:1,pali:()=>Z.kat>.4,moc:5,kolor:0xfff0dc,zas:7}));
    // pajęczyna, miotła, wiadro
    na(x1,H-.02,z1,PI,()=>siec(0,.5));S('la telaraña','pajęczyna',x1-.22,H-.06,z1-.22,.20);
    kij(1.86,0,z1-.12,1.92,1.25,z1-.04,.014,0xc9a26a);daj('kolor',toczony([[.03,.20],[.05,.16],[.12,-.10],[0,-.10]],12).scale(1.2,1,.5),1.86,.10,z1-.14,0,0,0,0xd8b45a);S('la escoba','miotła',1.88,.35,z1-.12,.20);
    W.wnetrza.push({id:'sotano',x:sw(cx,0,cz).x,z:sw(cx,0,cz).z,m:tu().clone().multiply(macierz(cx,0,cz)).invert(),a:A/2+.05,b:B/2+.05,y0:W.CIOCIA.y+.22+YP,y1:W.CIOCIA.y+.22-.95,dach:true,okna:[[LUC.x-cx,-B/2,0,1]],yo:LUC.y-YP-2.15,sila:.55,lampa:26});
    bl(-1,x0,z0,x1,z0,.05);bl(-1,x0,z1,x1,z1,.05);bl(-1,x0,z0,x0,z1,.05);bl(-1,x1,z0,x1,z1,.05);wnT=''})));
  Z.gr.add(Z.sloj);Z.sloj.position.copy(Z.sloj.userData.p);Z.sloj.rotation.y=W.CIOCIA.ry;scena.add(Z.gr);Z.gr.visible=false;
  // krata na zewnątrz, w kamiennej ramie przy ścianie
  w(macierz(LUC.x,-.22,-W.IZBA.gl/2-.42),()=>{daj('kolor',klocek(.86,.02,.44),0,.006,0,0,0,0,0x14110f);for(const e of [-1,1]){daj('mur',klocek(.14,.12,.62,.8),e*.49,.04,0,0,0,0,0xd8ccb4)}daj('mur',klocek(1.12,.12,.12,.8),0,.04,-.26,0,0,0,0xd8ccb4);for(let i=0;i<7;i++)daj('zelazo',walec(.010,.010,.46,7).rotateX(PI/2),-.36+i*.12,.06,0);for(const z of [-.10,.10])daj('zelazo',klocek(.86,.012,.020),0,.055,z);S('el respiradero','kratka wentylacyjna piwnicy',0,.10,0,.32)});
}

/* ---------- strych nad kuchnią ---------- */
function strych(){
  const {x0,x1,z:ZS,y:Y}=W.STR,O=W.OTW,L=x1-x0;
  // legary, belka na słupach i deski, z otworem na drabinę
  daj('drewno',klocek(.14,.20,2*ZS),x1,Y-.14,0,0,0,0,0x8a6844);for(const z of [-3.27,1.80]){daj('drewno',klocek(.11,Y-.24,.11),x1,(Y-.24)/2,z,0,0,0,0x8a6844);przeszkody.push(Object.assign({x:sw(x1,0,z).x,z:sw(x1,0,z).z,r:.10}))}for(const e of [-1,1])kij(x1,Y-.55,1.80+e*.05,x1,Y-.24,1.80+e*.36,.035,0x8a6844);
  for(const z of [-3.0,-2.3,-1.62,O.z0-.06,O.z1+.06,.98,1.80,2.45,3.15])daj('drewno',klocek(L,.10,.09),(x0+x1)/2,Y-.09,z,0,0,0,odc(0x957250));
  {const n=Math.round(L/.20),s=L/n;for(let i=0;i<n;i++){const x=x0+(i+.5)*s,wO=x+s/2>O.x0+.01&&x-s/2<O.x1-.01;for(const [a,b] of wO?[[-ZS,O.z0],[O.z1,ZS]]:[[-ZS,ZS]])daj('drewno',decha(b-a,.04,s-.007),x,Y-.02,(a+b)/2,PI/2,0,0,odc(0xe2c69c))}}
  W.podloga((x0+x1)/2,Y,0,L,2*ZS);const at=(x,z)=>W.GORA(z)-Y;
  // poręcz od strony izby i wokół otworu
  for(const z of [-3.1,-2.1,-1.0,.36,1.55,2.75])daj('drewno',klocek(.055,min(.80,at(0,z)-.05),.055),x1,Y+min(.80,at(0,z)-.05)/2,z,0,0,0,DR);for(const h of [.42,.78]){const m=h>.5?2.75:3.1;daj('drewno',klocek(.045,.06,m*2-.1),x1,Y+h,-.15,0,0,0,odc(JA))}
  const xm=(O.x0+O.x1)/2,st=[xm,0,-.47],sz=[xm,3.12,.27];drab(st,sz,.48,'x');Z.ds=dodajDrabine({es:'la escalera de mano',pl:'drabina',st:sw(...st),sz:sw(...sz),podl:sw(0,Y,0).y,przed:sw(xm,0,-1.06),gora:sw(xm,Y,.80)});{const p=sw(xm,0,-.42);przeszkody.push({x:p.x,z:p.z,r:.13})}
  bl(1,-4.0,-1.5,-4.0,1.5,.06);bl(1,x1,-3.3,x1,3.3,.06);bl(1,x0,-1.52,x1,-1.52,.10);bl(1,x0,1.42,x1,1.42,.10);bl(1,O.x0,O.z0,O.x0,O.z1,.03);bl(1,O.x0,O.z0,x1,O.z0,.03);bl(1,O.x0,O.z1,x1,O.z1,.03);
  lampy.push(Object.assign(sw(x0+.7,Y+1.25,0),{dom:'rosa',wsr:1,mala:1,pali:()=>X.kam.position.y>W.CIOCIA.y+Y,moc:4.5,kolor:0xfff4e4,zas:6}));
  wnT='rosa';const s=(es,pl,x,y,z,q,o={})=>S(es,pl,x,Y+y,z,q,{...o,gdy:()=>nag()&&(!o.gdy||o.gdy())}),nag=()=>X.kam.position.y>W.CIOCIA.y+.22+Y+.25;
  S('el desván','strych',(x0+x1)/2,Y+.35,.6,.8,{duzy:1,dal:14});S('la escalera de mano','drabina',xm,1.2,-.2,.4);
  // okrągłe okienko i gniazdo jaskółki
  w(macierz(-W.IZBA.sz/2,W.OKO.y-.22,0,PI/2),()=>{daj('drewno',obrecz(W.OKO.r+.01,.028,30),0,0,.12,0,0,0,0x8a6844);daj('drewno',klocek(.026,W.OKO.r*2,.026),0,0,0,0,0,0,0x8a6844);daj('drewno',klocek(W.OKO.r*2,.026,.026),0,0,0,0,0,0,0x8a6844)});s('el ventanuco','okienko',-W.IZBA.sz/2+.1,W.OKO.y-.22-Y,0,.24);
  w(macierz(x0+.09,Y+W.GORA(.55)-Y-.30,.62,PI/2),()=>{for(let i=0;i<70;i++){const a=r()*PI,h=r();daj('kolor',kul(.016+r()*.008,1,.8,1,6),cos(a)*(.045+h*.055),-.06+h*.10,sin(a)*(.04+h*.05)-.02,0,0,0,odc([0xa88a68,0x8f7252,0xbca07a][i%3],.2))}for(let i=0;i<8;i++)daj('kolor',klocek(.07,.003,.004),(r()-.5)*.12,.045,.0+r()*.05,r()*3,.3,0,0xd8c080)});s('el nido','gniazdo',x0+.12,W.GORA(.55)-Y-.30,.62,.12);s('el barro','błoto, glina',x0+.14,W.GORA(.55)-Y-.36,.58,.05,{drobne:1});
  // tył: kufer z okrągłym wiekiem, walizka, klatka, pudło na kapelusz
  w(macierz(-3.35,Y,-2.12),()=>{for(const [a,b,c,x,y,z] of [[.96,.36,.03,0,.18,.25],[.96,.36,.03,0,.18,-.25],[.03,.36,.50,-.465,.18,0],[.03,.36,.50,.465,.18,0],[.96,.03,.50,0,.02,0]])daj('drewno',klocek(a,b,c),x,y,z,0,0,0,0x7a4a30);for(const x of [-.34,.34])daj('metal',klocek(.05,.365,.525),x,.183,0,0,0,0,0xb08a4a);daj('kolor',klocek(.88,.12,.44),0,.24,0,0,0,0,0x8a3f34);for(let i=0;i<5;i++)daj('kolor',klocek(.05,.123,.445),-.36+i*.18,.24,0,0,0,0,0xe8d8b0);daj('kolor',klocek(.34,.05,.26),.16,.32,.02,.2,0,0,0xf4eee0);for(let i=0;i<6;i++)daj('kolor',kul(.018,1,1,1,9),-.30+(i%3)*.05,.318,-.06+(i/3|0)*.06,0,0,0,0xfafafa)});
  Z.kufer=grupa(()=>{const g=new THREE.CylinderGeometry(.262,.262,.96,22,1,false,0,PI).rotateZ(PI/2);daj('drewno',g,0,0,.25,0,-PI/2+PI/2,0,0x7a4a30);for(const x of [-.34,.34])daj('metal',new THREE.CylinderGeometry(.268,.268,.05,22,1,true,0,PI).rotateZ(PI/2),x,0,.25,0,0,0,0xb08a4a);daj('metal',klocek(.09,.11,.02),0,.0,.515,0,0,0,0xd0a040)});{const p=sw(-3.35,Y+.365,-2.37);Z.kufer.position.copy(p);Z.kufer.rotation.set(0,W.CIOCIA.ry,0,'YXZ');scena.add(Z.kufer)}
  s('el baúl','kufer',-3.35,.42,-2.05,.42);s('la manta de lana','wełniany koc',-3.55,.32,-2.05,.18,{gdy:()=>Z.kufO>.8});s('la bola de naftalina','kulka na mole',-3.60,.33,-2.15,.05,{gdy:()=>Z.kufO>.8,drobne:1});s('el encaje','koronka',-3.19,.36,-2.10,.13,{gdy:()=>Z.kufO>.8});
  w(macierz(-2.68,Y,-2.30,.12),()=>{daj('kolor',klocek(.56,.38,.17),0,.19,0,0,-.10,0,0x9a6a3a);for(const e of [-1,1])for(const h of [.03,.35])daj('kolor',klocek(.07,.07,.178),e*.248,h,-.02+.016*(h>.2?-1:1),0,-.10,0,0x5a3a20);daj('gladki',obrecz(.05,.010,12,PI),0,.385,-.03,0,0,0,0x5a3a20);for(const e of [-1,1])daj('metal',klocek(.04,.035,.012),e*.17,.32,.055,0,-.1,0,0xd0b060);daj('kolor',klocek(.13,.09,.004),-.12,.20,.088,0,-.10,.12,0x3f7aa0);daj('kolor',walec(.045,.045,.004,18).rotateX(PI/2),.12,.17,.090,0,-.1,0,0xc84a34)});s('la maleta','walizka',-2.68,.20,-2.22,.26);s('la pegatina','naklejka',-2.80,.20,-2.21,.07,{drobne:1});
  w(macierz(-2.62,Y,-1.78,0),()=>{daj('kolor',walec(.17,.17,.19,26),0,.095,0,0,0,0,0xd8a8a0);daj('kolor',walec(.178,.178,.05,26),0,.20,0,0,0,0,0xc08880);daj('kolor',walec(.179,.179,.012,26),0,.185,0,0,0,0,0xf4ead8)});s('la sombrerera','pudło na kapelusz',-2.62,.13,-1.76,.18);
  // przód: kołyska, kołowrotek, koń na biegunach, orzechy na gazecie bez liter, figi na macie
  w(macierz(-3.45,Y,2.30,.15),()=>{for(const e of [-1,1]){daj('drewno',decha(.62,.022,.20),0,.24,e*.17,0,PI/2+e*.22,0,0xb98a5c);daj('drewno',new THREE.TorusGeometry(.34,.018,6,18,1.35).rotateZ(-PI/2-.675),e*.24,.36,0,PI/2,0,0,0x8a6240)}daj('drewno',klocek(.62,.02,.28),0,.15,0,0,0,0,0xb98a5c);daj('drewno',klocek(.022,.36,.36),-.31,.30,0,0,0,0,0xa87a4c);daj('drewno',klocek(.022,.24,.34),.31,.24,0,0,0,0,0xa87a4c);daj('kolor',kul(.14,1.9,.34,.95),.02,.24,0,0,0,0,0xf2ead8);daj('kolor',kul(.075,.8,.5,1.2),-.21,.28,0,0,0,0,0xffffff)});s('la cuna','kołyska',-3.45,.28,2.18,.30);
  w(macierz(-2.72,Y,2.35,.5),()=>{for(const a of [0,2.1,4.2])kij(0,.30,0,sin(a)*.20,0,cos(a)*.20,.014,0x8a6240);daj('drewno',klocek(.42,.035,.12),0,.31,0,0,0,0,0x9a7048);daj('drewno',obrecz(.20,.014,30),-.10,.56,0,0,0,0,0x9a7048);for(let i=0;i<8;i++){const a=i/8*PI*2;kij(-.10,.56,0,-.10+sin(a)*.20,.56+cos(a)*.20,0,.007,0xc09a68)}daj('drewno',walec(.026,.026,.07,12).rotateX(PI/2),-.10,.56,0,0,0,0,0x6a4a30);for(const e of [-1,1])kij(-.10,.31,e*.045,-.10,.57,e*.045,.011,0x8a6240);kij(.16,.31,0,.18,.72,0,.012,0x8a6240);daj('kolor',kul(.05,1,1.9,1),.185,.70,0,0,0,0,0xf0e8d8);kij(.18,.60,0,-.10,.76,0,.0014,0xf0e8d8,'kolor')});s('la rueca','kołowrotek',-2.76,.45,2.28,.26);s('la lana','wełna',-2.57,.70,2.27,.09);
  w(macierz(-3.55,Y,1.72,1.9),()=>{const k=0xc89a5a;for(const e of [-1,1]){daj('drewno',new THREE.TorusGeometry(.42,.014,6,20,1.1).rotateZ(-PI/2-.55),0,.44,e*.08,0,0,0,0xb5483a);for(const q of [-1,1])kij(q*.10,.21,e*.045,q*.17,.05,e*.08,.013,k)}daj('drewno',kul(.075,1.9,.95,.85),0,.24,0,0,0,0,k);kij(.10,.27,0,.19,.40,0,.034,k,'drewno',.026);daj('drewno',kul(.040,1.7,.9,.85),.225,.405,0,0,0,-.5,k);for(let i=0;i<6;i++)daj('kolor',kul(.018,1,1.4,.6,6),.10+i*.014,.33+i*.018,0,0,0,0,0x6a3a20);daj('kolor',klocek(.10,.02,.12),-.01,.315,0,0,0,0,0x2f6a78)});s('el caballito de madera','drewniany konik',-3.55,.28,1.70,.22);
  {daj('kolor',klocek(.62,.004,.42),-2.72,Y+.004,1.72,.08,0,0,0xeae6da);for(let i=0;i<8;i++)daj('kolor',klocek(.25,.0045,.003),-2.72+(i%2?.15:-.15),Y+.0045,1.57+(i/2|0)*.035,.08,0,0,0xd4d0c4);for(let i=0;i<26;i++)daj('kolor',kul(.019,1,.92,.86,8),-2.95+r()*.46,Y+.022,1.60+r()*.26,r()*6,0,0,odc(0xb88a54,.2))}s('la nuez','orzech włoski',-2.72,.03,1.72,.10);s('el periódico viejo','stara gazeta',-2.50,.01,1.62,.12);
  // pod dachem: papryka, kukurydza, zioła
  for(const z of [-1.28,1.24])kij(x0+.05,W.GORA(z)-.07,z,x1+.20,W.GORA(z)-.07,z,.016,0x8a6844);const zg=-1.28,yg=W.GORA(zg)-.08,sch=()=>daj('gladki',toczony([[0,-.075],[.007,-.062],[.016,-.02],[.018,.006],[.007,.012],[0,.012]],8).scale(1,1,.6),0,0,.012,0,.35,0,odc(0xa01a14,.3));
  for(const [x,n] of [[-2.55,13],[-2.78,15],[-3.66,12]])ristra(x,yg,zg,n,sch,.042,.018);s('el pimiento seco','suszona papryka',-2.66,yg-Y-.40,zg,.20);
  const kolba=()=>{daj('kolor',toczony([[0,-.17],[.012,-.165],[.026,-.12],[.030,-.04],[.026,.02],[0,.03]],12),0,-.04,.03,0,.16,0,odc(0xe8b030,.16));for(const a of [-.5,.5])daj('kolor',kul(.02,.5,1.9,.3,7),a*.03,.02,.025,0,0,a*.7,0xe0d0a0)};for(const x of [-3.08,-3.32]){kij(x,yg,zg,x,yg-.34,zg,.005,0xc8b070,'kolor');for(let i=0;i<9;i++)na(x,yg-.12-(i/3|0)*.10,zg,i*2.1,kolba)}s('la mazorca','kolba kukurydzy',-3.20,yg-Y-.32,zg,.20);
  const zq=1.24,yq=W.GORA(zq)-.08,pecz=(x,k,kk)=>na(x,yq,zq,r()*6,()=>{for(let i=0;i<16;i++){const a=r()*6.28,q=.035+r()*.05;kij(0,-.05,0,sin(a)*q,-.30-r()*.08,cos(a)*q,.0022,k,'kolor')}for(let i=0;i<26;i++){const a=r()*6.28,q=.02+r()*.075;daj('kolor',kul(.009,1,1.3,1,5),sin(a)*q,-.26-r()*.13,cos(a)*q,0,0,0,odc(kk,.2))}daj('kolor',obrecz(.018,.005,10).rotateX(PI/2),0,-.07,0,0,0,0,0xd8c8a0)});pecz(-2.60,0x7a8a5a,0x8a78b8);pecz(-2.86,0x8a9a5a,0xf4e8a0);pecz(-3.12,0x6a7a4a,0x9a8ac8);pecz(-3.40,0x8a9a5a,0xf0e090);s('la lavanda','lawenda',-2.60,yq-Y-.28,zq,.12);s('la manzanilla','rumianek',-2.86,yq-Y-.28,zq,.12);
  na(x0+.02,W.GORA(-.35)-.12,-.30,PI/2,()=>siec(0,.36));s('la telaraña','pajęczyna',x0+.16,W.GORA(-.35)-Y-.16,-.42,.16);s('la teja','dachówka',-3.2,W.GORA(.9)-Y,.9,.22);wnT='';
}

/* ---------- umywalka na stojaku ---------- */
function umywalka(){w(macierz(2.16,0,-3.06),()=>{const zl=0x2c2e33;for(const [a,b] of [[-.24,-.17],[.24,-.17],[-.24,.17],[.24,.17]])kij(a*1.12,0,b*1.12,a,.74,b,.011,zl,'zelazo');daj('zelazo',obrecz(.225,.011,30).rotateX(PI/2),0,.74,0);daj('zelazo',klocek(.46,.012,.34),0,.24,0);
  daj('gladki',toczony([[0,.60],[.09,.605],[.19,.69],[.235,.755],[.25,.76],[.245,.775],[.225,.765],[.18,.70],[.085,.62],[0,.615]],34),0,0,0,0,0,0,0xf6f4ee);daj('kolor',obrecz(.245,.005,30).rotateX(PI/2),0,.772,0,0,0,0,0x2f5a9a);daj('szyba',new THREE.CircleGeometry(.205,28).rotateX(-PI/2),0,.725,0,0,0,0,0x9cc4d4);
  daj('gladki',toczony([[0,.25],[.06,.25],[.10,.31],[.10,.40],[.055,.49],[.055,.54],[.075,.56],[.06,.56],[.045,.53],[0,.52]],24),-.02,0,0,0,0,0,0xf6f4ee);daj('kolor',obrecz(.098,.004,24).rotateX(PI/2),-.02,.35,0,0,0,0,0x2f5a9a);daj('gladki',obrecz(.055,.011,14,PI).rotateZ(-PI/2),.075,.43,0,0,0,0,0xf6f4ee);
  // z tyłu wspornik z lusterkiem i półeczką na mydło, z boku ręcznik
  kij(0,.74,-.21,0,1.02,-.23,.011,zl,'zelazo');daj('zelazo',klocek(.20,.010,.10),0,.98,-.19);daj('kolor',klocek(.085,.030,.052,1),.01,1.00,-.19,.2,0,0,0xe8dca0);kij(.29,.60,-.17,.29,.60,.17,.009,zl,'zelazo');kij(.24,.60,-.17,.29,.60,-.17,.008,zl,'zelazo');kij(.24,.60,.17,.29,.60,.17,.008,zl,'zelazo');for(const e of [-1,1])daj('kolor',klocek(.007,.36,.24),.29+e*.012,.43,0,0,0,0,0xf2ead8);for(const h of [.29,.33])daj('kolor',klocek(.034,.016,.242),.29,h,0,0,0,0,0xb5483a);
  wnT='rosa';S('el palanganero','stojak z umywalką',0,.30,.18,.26);S('la palangana','miska do mycia',0,.74,.10,.20);S('el aguamanil','dzban na wodę do mycia',-.02,.42,.08,.13);S('el jabón','mydło',.01,1.01,-.18,.07);S('la toalla','ręcznik',.31,.44,.04,.17);wnT='';const p=sw(0,0,0);przeszkody.push({x:p.x,z:p.z,r:.28});Z.umyw=sw(0,.78,.05)})}

/* ---------- wychodek: budka z desek i drzwi z serduszkiem ---------- */
function wychodek(k,x,z,ry,kol=0xb89a78){const y=min(...[[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]].map(([a,b])=>W.ziemia(x+a,z+b)));
  w(macierz(x,y+.10,z,ry),()=>{wytnij(.72,.76);const A=.62,B=.66,H1=2.12,H0=1.86;daj('mur',klocek(1.44,.26,1.52,.8),0,-.08,0,0,0,0,0xc8bca4);for(const [a,b,h] of [[-A,-B,H0],[A,-B,H0],[-A,B,H1],[A,B,H1]])daj('drewno',klocek(.07,h,.07),a,h/2,b,0,0,0,CI);
    for(const e of [-1,1])for(let i=0;i<8;i++){const zz=-B+(i+.5)*2*B/8,h=mix(H0,H1,(zz+B)/(2*B))-.02;daj('drewno',decha(h,.022,2*B/8-.006),e*(A+.02),h/2+.03,zz,0,0,PI/2,odc(kol,.24))}for(let i=0;i<8;i++)daj('drewno',decha(H0-.02,.022,2*A/8-.006),-A+(i+.5)*2*A/8,H0/2+.03,-B-.02,PI/2,0,PI/2,odc(kol,.24));
    // przód: słupki i nadproże, drzwi osobno
    for(const e of [-1,1])daj('drewno',klocek(.16,H1,.03),e*(A-.06),H1/2,B+.02,0,0,0,odc(kol));daj('drewno',klocek(1.0,.24,.03),0,H1-.12,B+.02,0,0,0,odc(kol));
    const nach=Math.atan2(H1-H0,2*B);for(let i=0;i<7;i++)daj('drewno',decha(1.80,.022,.30),-.78+i*.26,(H0+H1)/2+.05+(i%2?.022:0),.02,PI/2,0,-nach,odc(0x9a8a78,.2));
    // w środku: ława z dziurą i pokrywą, gazeta bez liter na gwoździu, wiaderko wapna
    daj('drewno',klocek(1.18,.44,.03),0,.24,-.10,0,0,0,odc(kol));{const s=new THREE.Shape([new THREE.Vector2(-.59,-.27),new THREE.Vector2(.59,-.27),new THREE.Vector2(.59,.27),new THREE.Vector2(-.59,.27)]),h=new THREE.Path();h.absellipse(0,0,.13,.155,0,PI*2);s.holes.push(h);const g=new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false,curveSegments:18}).rotateX(-PI/2);daj('drewno',g,0,.455,-.37,0,0,0,0xd0ac80)}daj('kolor',walec(.15,.15,.01,18),0,.30,-.37,0,0,0,0x0c0a08);
    na(.36,.485,-.33,.4,()=>{daj('drewno',walec(.16,.16,.022,22),0,.011,0,0,0,0,0xb98a5c);daj('drewno',klocek(.12,.03,.03),0,.035,0,0,0,0,CI)});for(let i=0;i<7;i++)daj('kolor',klocek(.004,.17-.006*i,.13),-A+.035+i*.0035,.92-.004*i,-.06+(i%3)*.004,0,0,.04,[0xe8e4d6,0xded9ca][i%2]);kij(-A+.02,1.01,-.06,-A+.08,1.02,-.06,.003,0x3a3a3a,'zelazo');
    na(-.36,.05,.30,.3,()=>{daj('metal',toczony([[0,0],[.095,0],[.125,.20],[.12,.20],[.09,.012],[0,.012]],18),0,0,0,0,0,0,0xaab2b8);daj('kolor',walec(.112,.10,.03,16),0,.155,0,0,0,0,0xf6f6f2);kij(.02,.16,.02,.10,.33,.06,.009,0xb98a5a)});
    const bs=(a,b,c,d)=>W.sciana(a,b,c,d,.06);bs(-A,-B,-A,B);bs(A,-B,A,B);bs(-A,-B,A,-B);bs(-A,-.10,A,-.10);const zam=bs(-A,B,A,B);W.podloga(0,.055,0,1.3,1.4);
    const g=grupa(()=>{const D=.95,HD=1.80,n=5;for(let i=0;i<n;i++){const xx=(i+.5)*D/n;if(i===2){daj('drewno',decha(1.30,.022,D/n-.005),xx,.65,0,PI/2,0,PI/2,odc(kol,.2));daj('drewno',decha(.30,.022,D/n-.005),xx,1.65,0,PI/2,0,PI/2,odc(kol,.2));/* serce wycięte w środkowej desce */const sh=new THREE.Shape([new THREE.Vector2(-D/n/2+.003,1.30),new THREE.Vector2(D/n/2-.003,1.30),new THREE.Vector2(D/n/2-.003,1.50),new THREE.Vector2(-D/n/2+.003,1.50)]),s=.062,p=new THREE.Path();p.moveTo(0,1.345);p.bezierCurveTo(s*.4,1.375,s,1.392,s,1.425);p.bezierCurveTo(s,1.462,s*.25,1.468,0,1.438);p.bezierCurveTo(-s*.25,1.468,-s,1.462,-s,1.425);p.bezierCurveTo(-s,1.392,-s*.4,1.375,0,1.345);sh.holes.push(p);daj('drewno',new THREE.ExtrudeGeometry(sh,{depth:.022,bevelEnabled:false,curveSegments:10}),xx,0,-.011,0,0,0,odc(kol,.1))}else daj('drewno',decha(HD,.022,D/n-.005),xx,HD/2,0,PI/2,0,PI/2,odc(kol,.2))}for(const h of [.28,1.12+.45])daj('drewno',klocek(D-.04,.09,.025),D/2,h,-.024,0,0,0,CI);for(const h of [.28,1.57])daj('zelazo',klocek(.26,.035,.008),.13,h,.016);daj('zelazo',klocek(.10,.03,.012),D-.06,.98,.020);daj('drewno',klocek(.03,.12,.03),D-.10,.86,.03,0,0,0,CI)});
    const p=sw(-.475,.04,B+.02);g.position.copy(p);const e=tu().elements,ry0=Math.atan2(e[8],e[0]);g.rotation.y=ry0;scena.add(g);const o={k,g,ry:ry0,zam,kat:0,cel:0,kto:null,p:sw(0,1.0,B),sr:sw(0,0,.25),/* przed drzwiami, kolejka, miejsce do mycia łap (aseos.js) */sw0:sw(0,0,-.02),prz:sw(.10,0,B+1.25),kol:[sw(1.25,0,B+2.0),sw(2.0,0,B+2.9),sw(.6,0,B+3.4)],umy:sw(.962+.60,0,.32),mis:sw(.962,0,.32),y1:sw(0,.055,0).y};Z.drz.push(o);
    {const q=sw(.96,0,.42),dol=y+.10-W.ziemia(q.x,q.z);aguamanil({sz:.602,odc:odcA,S,dol});for(const zz of [.15,.42,.68]){const m=sw(.96,0,zz);przeszkody.push({x:m.x,z:m.z,r:.16})}}
    S('el retrete','wychodek, ustęp',0,1.5,B,.7,{duzy:1});S('el corazón','serce',0,1.45,B+.03,.09,{gdy:()=>o.kat<.2});S('el pestillo','zasuwka',.37,1.02,B+.05,.07,{gdy:()=>o.kat<.2});const ot=()=>o.kat>.7;S('la tapa','pokrywa',.36,.51,-.33,.15,{gdy:ot});S('el papel de periódico','papier gazetowy',-A+.05,.90,-.06,.10,{gdy:ot});S('la cal','wapno',-.36,.23,.30,.12,{gdy:ot})})}

/* ---------- wspólna pralnia nad jeziorem: dwa baseny pod dachem, pochyłe kamienie do prania po obu stronach. Ściana z rurą wchodzi w zbocze; woda spływa do niej
   drewnianą rynną ze źródełka wyżej. Od 1885 nikt nie pierze przy wodzie do picia, więc pralnia stoi daleko od studni. y – podłoga bez .08.
   Dawna wiata mulników między placem a studnią (COBERTIZO) ma ten sam dach; tam przed deszczem zanosi się krzesła szkolne (refugio.js). ---------- */
export const PRAL={x:23.1,z:62,y:1.68,ry:PI-.12},COBERTIZO={x:-9,z:38.5,ry:PI/2+.10},DACH_H=2.75;
const PX=2.75,PZ=1.95,HS=2.50;
/* sześć słupów i dach z dachówek */
function wiata(x,z,y,K){for(const a of [-PX,0,PX])for(const e of [-1,1]){daj('mur',klocek(.30,.30,.30,.9),a,.20,e*PZ,0,0,0,K);daj('drewno',klocek(.15,HS-.3,.15),a,.30+(HS-.3)/2,e*PZ,0,0,0,0x8a6844);const p=sw(a,0,e*PZ);przeszkody.push({x:p.x,z:p.z,r:.17});for(const q of [-1,1])if(abs(a+q)<PX)kij(a,HS-.42,e*PZ,a+q*.40,HS-.02,e*PZ,.036,0x8a6844)}
    for(const e of [-1,1])daj('drewno',klocek(2*PX+.7,.16,.16),0,HS+.05,e*PZ,0,0,0,0x8a6844);const s=.46,sk=(PZ+.55)/cos(s),top=HS+.13+Math.tan(s)*PZ;for(const a of [-PX,0,PX]){daj('drewno',klocek(.13,.14,2*PZ),a,HS+.17,0,0,0,0,0x80603e);daj('drewno',klocek(.11,top-HS-.2,.11),a,(top+HS)/2,0,0,0,0,0x80603e)}for(let i=0;i<8;i++)for(const q of [-1,1])daj('drewno',klocek(.08,.10,sk-.1),-PX-.2+i*(2*PX+.4)/7,top-Math.tan(s)*(PZ+.55)/2-.02,q*(PZ+.55)/2,0,q*s,0,0x8a6a48);
    daj('drewno',klocek(2*PX+.7,.14,.14),0,top-.06,0,0,0,0,0x80603e);polac(0,top+.12,0,2*PX+.8,sk,s,0);polac(0,top+.12,0,2*PX+.8,sk,s,PI);W.bryly.push({x,z,r:2.6,h:y+top,id:'pralnia',luz:1})}
function cobertizo(){const {x,z,ry}=COBERTIZO,y=W.ziemia(x,z),K=0xcfc2a8,q=rng(1902);for(let i=0;i<7;i++)X.WYDEPTANE.push([mix(x,-1.5,i/6),mix(z,36,i/6),1.7]);X.WYDEPTANE.push([x,z,4.6],[x,z-3,2.6],[x,z+3,2.6]);
  w(macierz(x,y,z,ry),()=>{wytnij(3.2,2.3);daj('mur',klocek(6.4,.5,4.6,.5),0,-.17,0,0,0,0,0xb8ac94);W.podloga(0,.08,0,6.4,4.6);wiata(x,z,y,K);
    /* stary wóz oparty na dyszlach; jedno koło stoi obok */
    w(macierz(-1.15,.08,.78,PI/2+.05),()=>w(macierz(0,0,0,0,.215),()=>{osG();poprz();for(const e of [-1,1])vara(e);for(const i of [0,1,2,4,5])deskaG(i,q);bokG(-1,q);przodG(q);w(macierz(OSI,KOLO,0,0,.4),()=>kolo(q))}));
    for(let i=0;i<4;i++)daj('mur',klocek(.30-i*.02,.10,.26,.9),-1.12+(q()-.5)*.03,.13+i*.10,1.34,(q()-.5)*.4,0,0,odcQ(q,0xb8ab92));
    w(macierz(1.32,.08+KOLO*.97,1.62,PI/2,0,.17),()=>kolo(q));
    /* kilka worków i zwinięty sznur */for(const [a,b,k,h] of [[2.15,1.30,.3,1],[2.28,.72,1.9,.9],[1.72,.86,2.6,.82]])w(macierz(a,.08,b,k,0,0,h),()=>{daj('kolor',worekG(),0,0,0,0,0,0,odcQ(q,0xc2ad84))});
    const D={dal:20};S('el cobertizo','wiata, szopa',0,1.7,0,1.9,{duzy:1,dal:50});S('el carro viejo','stary wóz',-1.1,.7,.78,.55,D);S('la rueda','koło',1.32,.48,1.62,.34,D);S('el saco','worek',2.2,.32,1.05,.32);S('el poste','słup',PX,1.4,PZ,.3,D);
    const s4=(a,b,c,d,q=.04)=>W.sciana(a,b,c,d,q);s4(-1.75,.78,-.55,.78,.52);s4(-.55,.42,1.15,.42,.08);s4(-.55,1.14,1.15,1.14,.08);s4(1.05,1.62,1.62,1.62,.10);for(const [a,b] of [[2.15,1.30],[2.28,.72],[1.72,.86]]){const p=sw(a,0,b);przeszkody.push({x:p.x,z:p.z,r:.22})}})}
const odcQ=(q,k,s=.14)=>new THREE.Color(k).multiplyScalar(1-s/2+q()*s);
/* źródełko w zboczu, rynna z trzech desek na rozwidlonych kijach i ławeczka z kamieni */
function zrodelko(){const {x,z,y,ry}=PRAL,q=rng(1886);w(macierz(x,y,z,ry),()=>{const XA=-2.52,XB=-5.62,YA=1.235,yz=(a,b=0)=>{const p=sw(a,0,b);return W.ziemia(p.x,p.z)-y},g0=yz(XB),YB=max(YA+.06,g0+.10),L=hypot(XA-XB,YB-YA),k=Math.atan2(YB-YA,XA-XB),sr=[(XA+XB)/2,(YA+YB)/2];w(macierz(sr[0]-.1,0,0),()=>wytnij(1.7,.34));w(macierz(XB-.05,0,0),()=>wytnij(.95,.95));{const p=sw(XB+.3,0,0);X.WYDEPTANE.push([p.x,p.z,1.1])}
    w(macierz(sr[0],sr[1],0,0,0,-k),()=>{daj('drewno',decha(L,.022,.155),0,0,0,0,0,0,0x7d6648);for(const e of [-1,1])daj('drewno',decha(L,.022,.105),0,.040,e*.076,0,PI/2+e*.22,0,odcQ(q,0x8a7254));daj('pralWoda',new THREE.PlaneGeometry(L-.02,.135).rotateX(-PI/2),0,.042,0)});
    for(const u of [.30,.74]){const a=mix(XA,XB,u),h=mix(YA,YB,u)-.03,g=yz(a);if(h-g>.12){for(const e of [-1,1])kij(a,g-.15,e*.20,a,h+.05,-e*.10,.024,0x7a5f42,'kora');daj('lina',obrecz(.040,.009,12).rotateX(PI/2),a,mix(g,h,.70),0,0,0,0,0xc4ae86)}}
    /* otwór w zboczu, kamienie dookoła i woda */daj('kolor',kul(.23,1,.9,1.2,14),XB-.20,YB-.01,0,0,0,0,0x1c2420);daj('pralWoda',new THREE.CircleGeometry(.24,18).rotateX(-PI/2),XB+.02,YB+.048,0);
    for(const [a,h,b,s,kk] of [[-.34,.20,0,.34,.80],[-.20,.02,-.34,.27,.85],[-.20,.00,.35,.29,.80],[-.62,.16,-.36,.33,.85],[-.60,.10,.42,.30,.75],[.10,-.14,-.27,.15,.80],[.13,-.16,.27,.14,.85],[.02,-.20,0,.19,.70],[.36,-.24,.36,.10,.70]])glaz(q,XB+a,YB+h,b,s,q()<.5?0xc9c2ae:0xb7ae98,kk);
    const pr=[];for(const [a,b,s] of [[-.05,-.62,.62],[-.10,.66,.70],[-.55,-.72,.80],[-.62,.78,.74],[-.95,.05,.66],[.42,.52,.48]]){const p=sw(XB+a,0,b);pr.push([p.x,W.ziemia(p.x,p.z)-.03,p.z,q()*6,s,s*.95])}kepy(pr,paproc(q),0xffffff,.1);
    S('el manantial','źródło',XB+.05,YB+.10,0,.32,{dal:22});S('el canal','rynna, kanał',sr[0],sr[1]+.06,0,.30,{dal:18});
    W.sciana(XA-.1,0,XB-.2,0,.14);for(const e of [-.36,.36]){const p=sw(XB-.2,0,e);przeszkody.push({x:p.x,z:p.z,r:.30})}})}
function pralnia(){const {x,z,ry,y}=PRAL;for(let i=0;i<7;i++)X.WYDEPTANE.push([mix(x-1.5,8,i/6),mix(z-3.4,50,i/6),1.5]);X.WYDEPTANE.push([x-.6,z-.2,4.4],[x-1,z-3.4,2.4],[x-2.2,z+3,2.2]);zrodelko();
  w(macierz(x,y,z,ry),()=>{wytnij(3.75,2.95);const K=0xd8ccb4;daj('mur',klocek(6.4,.9,4.6,.5),0,-.37,0,0,0,0,0xc4b8a0);W.podloga(0,.08,0,6.4,4.6);
    /* stopień dookoła, od strony wsi i jeziora */daj('mur',klocek(7.1,.6,5.5,.5),.05,-.50,0,0,0,0,0xb5a98f);W.podloga(.05,-.20,0,7.1,5.5);
    // basen: długi do mydlenia, krótki do płukania; woda płynie z krótkiego
    const L=4.2,B=1.34,H=.74,T=.18,x0=-L/2,xs=x0+1.25,sc=(a,h,b,cx,cz,k=K)=>daj('mur',klocek(a,h,b,.8),cx,.08+h/2,cz,0,0,0,k);for(const e of [-1,1])sc(L,H-.10,T,0,e*(B/2-T/2));for(const cx of [x0+T/2,L/2-T/2])sc(T,H,B,cx,0);sc(T,H-.06,B-2*T,xs,0);
    for(const e of [-1,1])for(let i=0;i<6;i++){const xx=x0+.20+i*.76;daj('gladki',klocek(.72,.07,.46),xx+.0,.08+H-.09,e*(B/2-.09),0,e*.30,0,odc(0xe4dccb,.08));for(let j=0;j<5;j++)daj('gladki',klocek(.60,.012,.020),xx,.08+H-.045-.022*(j-2)*.62*-1*-1+(j-2)*-.0,e*(B/2-.09)+(j-2)*.07*e,0,e*.30,0,0xc8bfae)}
    mat.pralWoda??=mat.szyba.clone();Object.assign(mat.pralWoda,{emissiveIntensity:0});mat.pralWoda.color.set(0x6a98a0);daj('pralWoda',new THREE.PlaneGeometry(1.25-T,B-2*T,1,1).rotateX(-PI/2),(x0+xs)/2+.02,.08+H-.16,0);daj('pralWoda',new THREE.PlaneGeometry(L-1.25-T*1.5,B-2*T,1,1).rotateX(-PI/2),(xs+L/2)/2,.08+H-.24,0);daj('kolor',klocek(L-.3,.02,B-.3),0,.30,0,0,0,0,0x5a7a70);
    for(let i=0;i<34;i++)daj('kolor',kul(.016+r()*.026,1,.55,1,8),xs+.3+r()*2.3,.08+H-.235,(r()-.5)*.8,0,0,0,0xfafcfc);
    // ściana z rurą, z której leci woda
    sc(.34,1.55,1.6,x0-.32,0,0xcfc2a8);daj('mur',klocek(.46,.10,1.76,.8),x0-.32,1.67,0,0,0,0,K);daj('metal',walec(.030,.030,.34,12).rotateZ(PI/2),x0-.02,1.16,0,0,0,0,0xa07848);kij(x0+.12,1.16,0,x0+.15,1.10,0,.032,0xa07848,'metal');{const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(x0+.15,1.10,0),V(x0+.20,.98,0),V(x0+.225,.82,0),V(x0+.235,.66,0)]),14,.017,8);daj('szklo',g,0,0,0,0,0,0,0xd8f0f8)}Z.kran=sw(x0+.23,.7,0);
    daj('kolor',kul(.05,1.6,.18,1.6,12),x0+.24,.67,0,0,0,0,0xf4fafa);
    wiata(x,z,y,K);
    // rzeczy: kosze, deska do prania, mydło, wiadro, szczotka
    const kosz=(a,b,f)=>na(a,.08,b,r()*3,()=>{for(let i=0;i<8;i++)daj('drewno',obrecz(.20+i*.008,.014,24).rotateX(PI/2),0,.02+i*.026,0,0,0,0,odc(0xc8a468,.2));daj('kolor',walec(.20,.19,.02,20),0,.02,0,0,0,0,0xa88450);for(const e of [-1,1])daj('drewno',obrecz(.055,.012,12,PI),e*.262,.21,0,PI/2,0,0,0xb08a50);f()}),
      szmatki=l=>{for(let i=0;i<l.length;i++)daj('kolor',kul(.12,1+r()*.4,.42,.9+r()*.3,12),(r()-.5)*.14,.17+i*.045,(r()-.5)*.14,r()*6,(r()-.5)*.5,(r()-.5)*.5,l[i])};
    kosz(1.35,1.62,()=>szmatki([0xf0e8d8,0x7fb0d0,0xe8e0d0,0xc86a5a]));kosz(-.65,-1.62,()=>szmatki([0xd8c090,0xe8e4da,0x8aa06a]));{for(const [a,b] of [[1.35,1.62],[-.65,-1.62]]){const p=sw(a,0,b);przeszkody.push({x:p.x,z:p.z,r:.26})}}
    na(.35,.73,.56,.3,()=>daj('kolor',klocek(.11,.05,.07),0,.035,0,0,0,0,0xc8a850));na(1.05,.74,-.56,1.2,()=>{daj('drewno',klocek(.15,.022,.055),0,.045,0,0,0,0,0xc09a68);for(let i=0;i<18;i++)daj('kolor',walec(.003,.003,.022,4),-.06+(i%6)*.024,.024,-.016+(i/6|0)*.016,0,0,0,0xe8d8a8)});
    na(1.72,.08,-1.45,.4,()=>{daj('metal',toczony([[0,0],[.11,0],[.15,.25],[.155,.255],[.145,.255],[.105,.015],[0,.015]],22),0,0,0,0,0,0,0xaab4bc);daj('zelazo',obrecz(.15,.006,20,PI),0,.25,0,0,.9,0);daj('szyba',new THREE.CircleGeometry(.135,20).rotateX(-PI/2),0,.20,0,0,0,0,0x8ab0b8)});{const p=sw(1.72,0,-1.45);przeszkody.push({x:p.x,z:p.z,r:.16})}
    w(macierz(L/2+.30,.08,.45,-.3,-.16,0),()=>{daj('drewno',klocek(.36,.62,.03),0,.40,0,0,0,0,0xc8a070);for(let i=0;i<10;i++)daj('metal',walec(.012,.012,.28,8).rotateZ(PI/2),0,.22+i*.036,.018,0,0,0,0xb8c0c6);for(const e of [-1,1])daj('drewno',klocek(.035,.72,.035),e*.165,.36,0,0,0,0,0xb08858)});
    // słowa
    const D={dal:18};S('el lavadero','wspólna pralnia',0,1.6,0,1.9,{duzy:1,dal:50});S('la pila','kamienny basen',1.0,.55,B/2,.5,D);S('el caño','rura, z której leci woda',x0+.05,1.16,0,.13);S('el chorro','strumień wody',x0+.22,.90,0,.13);S('la espuma','piana',.7,.62,.1,.24);S('la piedra de lavar','kamień do prania',-.10,.80,B/2-.09,.26);S('el jabón','mydło',.35,.78,.56,.07);S('el cepillo','szczotka',1.05,.79,-.56,.09);S('la ropa sucia','brudne ubrania',1.35,.32,1.62,.22);S('el cesto','kosz (wiklinowy)',-.65,.20,-1.62,.24);S('el cubo','wiadro',1.72,.22,-1.45,.16);S('la tabla de lavar','tara do prania',L/2+.30,.48,.45,.24);S('el poste','słup',PX,1.4,PZ,.3,D);
    S('el charco','kałuża',-.9,.10,1.25,.24);daj('szyba',kul(.24,1.4,.02,.8,16),-.9,.085,1.25,.4,0,0,0x8aa8a8);
    const s4=(a,b,c,d,q=.04)=>W.sciana(a,b,c,d,q);s4(x0-.4,-.5,x0-.4,.5,.25);s4(x0,-B/2+.1,L/2,-B/2+.1,.18);s4(x0,B/2-.1,L/2,B/2-.1,.18);s4(x0,0,L/2,0,.4);
    // miejsca do pracy: naprzeciwko siebie, żeby dało się gadać
    const m=(n,a,b,k,h=.08)=>{const p=sw(a,.08,b),q=sw(a+sin(k),.08,b+cos(k));MIEJSCE[n]={x:p.x,z:p.z,k:Math.atan2(q.x-p.x,q.z-p.z),y:h}};m('pral1',-.10,1.12,PI,.33);m('pral2',.55,-1.12,0);
    // podest dla niższych: z desek na dwóch belkach
    w(macierz(-.10,.08,1.16),()=>{for(const q of [-1,1])daj('drewno',klocek(.09,.22,.52),q*.34,.11,0,0,0,0,0x6b4c32);for(let i=0;i<4;i++)daj('drewno',decha(.94,.032,.135),0,.235,-.21+i*.14,0,0,0,odc(0x9a7a54));S('la tarima','podest z desek',.30,.22,.18,.18)});Z.pral=sw(.35,.85,0)});
  /* sznur na pranie na słońcu, na równej trawie przed pralnią; co na nim wisi, liczy colada.js */
  const A=[21.3,53.6],B=[21.5,58.4],YS=[A,B].map(([a,b])=>{const g=W.ziemia(a,b);kij(a,g-.2,b,a,g+1.30,b,.045,0xa88a68,'kora');przeszkody.push({x:a,z:b,r:.10});return g+1.20}),pp=[];for(let i=0;i<=12;i++)pp.push(V(mix(A[0],B[0],i/12),mix(YS[0],YS[1],i/12)-.05*sin(i/12*PI),mix(A[1],B[1],i/12)));daj('lina',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pp),24,.008,6),0,0,0,0,0,0,0xe8dcc0);SZNURY.pral={a:V(A[0],YS[0],A[1]),b:V(B[0],YS[1],B[1]),zw:.05};W.sciany.push({x1:A[0],z1:A[1],x2:B[0],z2:B[1],r:.08,y:YS[0]-1.2});S('el tendedero','sznur na pranie',B[0],YS[1]+.04,B[1]-.06,.22);for(const u of [.2,.5,.8])X.WYDEPTANE.push([mix(A[0],B[0],u)-.4,mix(A[1],B[1],u),1.2])}

/* ---------- drzwi od strychu i kratki piwnic przy innych domach ---------- */
/* stryszek pod dachem: drzwiczki w szczycie, nad nimi belka z bloczkiem, którym wciąga się worki; w środku klapa w suficie */
const SZCZYT={benito:-1,paco:1,maria:1,ines:-1,luis:1,pedro:1,kram:-1};
const BL=.98,KR=.215;   // bloczek: jak daleko od ściany i jak szeroko rozsuwa liny (worek i odważniki mijają się bez ocierania)
/* dwa żeliwne odważniki na pręcie: równoważą ładunek, więc worek wciąga jedna osoba */
function odwazniki(y,z){daj('zelazo',obrecz(.030,.007,12).rotateY(PI/2),0,y-.03,z);daj('zelazo',walec(.009,.009,.46,8),0,y-.29,z);daj('zelazo',walec(.034,.034,.016,14),0,y-.515,z);
  for(const [h,q,g] of [[.44,.118,.12],[.285,.098,.105]]){daj('gladki',toczony([[0,0],[q-.012,0],[q,.012],[q,g-.014],[q-.014,g],[.030,g],[.026,g-.01],[0,g-.01]],26),0,y-h-.06,z,0,0,0,0x4a4e55);daj('metal',toczony([[q+.0015,g*.38],[q+.004,g*.42],[q+.004,g*.58],[q+.0015,g*.62]],26),0,y-h-.06,z,0,0,0,0xb08a48)}}
/* ruchome części bloczka: każda grupa ma początek tam, gdzie trzyma ją lina */
export const HAKI={};
function hak(id,D,zH,zO){const wy=D.wy,H=HAKI[id]={id,m:tu().clone(),wy,zH,zO,wys:id==='paco'?.72:.62},zn=(...a)=>{S(...a);return cele.at(-1)};
  H.hak=grupa(()=>{daj('zelazo',obrecz(.022,.006,12).rotateY(PI/2),0,.10,0);daj('zelazo',obrecz(.040,.009,14,PI*1.45),0,.04,0,PI/2,0,-.7)});
  H.lad=grupa(()=>{if(id==='maria')w(macierz(0,-.42,0,.3),()=>{daj('kolor',klocek(.62,.40,.40,1),0,0,0,0,0,0,0xd8b85a);for(let i=0;i<60;i++)daj('kolor',klocek(.10,.004,.005),(r()-.5)*.6,(r()-.5)*.41,(r()<.5?-1:1)*.202,0,0,(r()-.5)*1.6,odc(0xe6cc78,.25));for(const q of [-.18,.18]){daj('kolor',klocek(.012,.415,.415),q,0,0,0,0,0,0xb09050);kij(q,.205,0,0,.42,0,.007,0xd8c090,'lina')}});
    /* worek: szyja związana sznurkiem, nad nią pętla, a dopiero w pętli hak – każda rzecz osobno, nic w nic nie wchodzi */
    else w(macierz(0,-.72,0,.5),()=>{daj('kolor',worekG(),0,0,0,0,0,0,0xdccfae);daj('kolor',toczony([[.205,.43],[.190,.455],[.120,.500],[.066,.535],[.056,.552],[.070,.580],[.105,.612],[.092,.618],[.040,.590],[0,.584]],22),0,0,0,0,0,0,0xdccfae);daj('lina',new THREE.TorusGeometry(.060,.010,7,18).rotateX(PI/2),0,.548,0,0,0,0,0xb08a50);daj('lina',new THREE.TorusGeometry(.060,.009,7,18).rotateX(PI/2),.002,.561,0,0,.08,0,0xb08a50);for(const q of [-1,1])kij(q*.058,.555,0,q*.006,.722,0,.008,0xb08a50,'lina')})});
  H.waga=grupa(()=>odwazniki(0,0));H.lina=()=>grupa(()=>kij(0,0,0,0,-1,0,.010,0xd8c090,'lina'));
  H.zwoj=grupa(()=>{for(let i=0;i<4;i++)daj('lina',new THREE.TorusGeometry(.105-.012*(i%2),.010,7,26).rotateX(PI/2),.006*(i%3),.012+i*.019,0,0,0,0,0xd8c090)});
  /* podest, żeby ładunek nie stał na mokrej ziemi */
  const p=sw(0,0,zH),g=W.grunt(p.x,p.z,D.y+1)-D.y-wy;H.g=g;for(const q of [-1,1])daj('drewno',klocek(.07,.09,.46),q*.26,g+.045,zH,0,0,0,CI);for(let i=0;i<4;i++)daj('drewno',decha(.70,.03,.105),0,g+.105,zH-.18+i*.12,0,0,0,0x9a7a54);przeszkody.push({x:p.x,z:p.z,r:.30});w(macierz(0,0,.85),()=>wytnij(.62,.62));
  H.zn={lina:zn('la cuerda','lina, sznur',0,0,zH,.14,{dal:18}),hak:zn('el gancho','hak',0,0,zH,.07),waga:zn('la pesa','odważnik',0,0,zO,.17,{dal:22}),lad:id==='paco'?zn('el saco','worek',0,0,zH,.27,{dal:22}):zn('la paca de heno','bela siana',0,0,zH,.36,{dal:24})}}
function domyWsi(){for(const id in SZCZYT){const D=DOMY[id],e=SZCZYT[id],{wy,sz}=D;w(D.m,()=>w(macierz(e*sz/2,wy,0,e*PI/2),()=>{const k=D.o.drzwi;for(const q of [-1,1])daj('drewno',klocek(.08,.98,.07),q*.44,.52,.02,0,0,0,CI);daj('drewno',klocek(.96,.08,.07),0,1.0,.02,0,0,0,CI);daj('drewno',klocek(1.0,.07,.14),0,.03,.05,0,0,0,CI);
    for(let i=0;i<4;i++)daj('drewno',decha(.90,.03,.195),-.30+i*.20,.52,.025,PI/2,0,PI/2,odc(k));for(const h of [.24,.80])daj('drewno',klocek(.74,.07,.03),0,h,.05,0,0,0,k);for(const h of [.24,.80])daj('zelazo',klocek(.26,.03,.01),-.24,h,.07);daj('zelazo',obrecz(.035,.007,12),.28,.52,.06);
    // belka z bloczkiem i lina
    daj('drewno',klocek(.11,.13,1.45),0,1.12,.50,0,0,0,0x7a5a3c);kij(0,.66,.04,0,1.04,.62,.030,0x7a5a3c);w(macierz(0,.93,BL),()=>{daj('zelazo',walec(.010,.010,.14,6),0,.08,0);daj('drewno',toczony([[0,-.022],[KR+.018,-.022],[KR,-.006],[KR,.006],[KR+.018,.022],[0,.022]],26).rotateZ(PI/2),0,-.05,0,0,0,0,0x9a7048);daj('zelazo',walec(.012,.012,.09,8).rotateZ(PI/2),0,-.05,0);for(const q of [-1,1])daj('zelazo',klocek(.006,.20,.04),q*.034,-.02,0)});
    S('el altillo','stryszek, poddasze na zapasy',0,.52,.1,.5,{dal:40});S('la polea','bloczek, krążek z liną',0,.88,BL,.18,{dal:26});
    const zH=BL+KR,zO=BL-KR;   // z przodu ładunek na haku, od strony ściany drugi koniec liny
    /* u Paca i Maríi lina chodzi: ruchome części zabiera stąd polea.js */
    if(id==='paco'||id==='maria'){hak(id,D,zH,zO);return}
    const dl=min(wy-1.0,3.4),od=dl+.5;
    kij(0,.88,zH,0,.90-dl,zH,.010,0xd8c090,'lina');kij(0,.88,zO,0,.88-od,zO,.010,0xd8c090,'lina');
    daj('zelazo',obrecz(.022,.006,12).rotateY(PI/2),0,.885-dl,zH);daj('zelazo',obrecz(.040,.009,14,PI*1.45),0,.825-dl,zH,PI/2,0,-.7);daj('lina',kul(.022,1,1.3,1),0,.87-od,zO,0,0,0,0xd8c090);
    S('la cuerda','lina, sznur',0,.88-dl*.6,zH,.14,{dal:18});S('el gancho','hak',0,.825-dl,zH,.07)}))}
  // klapa w suficie: na strych wchodzi się od środka, po składanej drabince
  for(const id in DOMY){const D=DOMY[id];if(D.q.bezStrychu)continue;const y=(D.p2?D.wy-.10:D.h1)-.015,x=D.q.klapa?.[0]??-Math.sign(D.dx||1)*(D.A-1.0),z=D.q.klapa?.[1]??(D.p2?.2:-D.B+1.0);if(D.sch&&abs(x-D.sch.sx)<1.1)continue;const g=grupa(()=>w(D.m,()=>{for(const e of [-1,1]){daj('drewno',klocek(.86,.04,.07),x,y,z+e*.38,0,0,0,CI);daj('drewno',klocek(.07,.04,.70),x+e*.395,y,z,0,0,0,CI)}for(let i=0;i<4;i++)daj('drewno',decha(.70,.03,.175),x-.27+i*.18,y+.004,z,PI/2,0,0,odc(0xa88a64));daj('zelazo',obrecz(.035,.006,14),x,y-.045,z+.22);kij(x,y-.07,z+.22,x,y-.62,z+.22,.004,0xd8c8a0,'lina');wnT=id+(D.p2?'2':'');S('la trampilla del techo','klapa w suficie',x,y-.03,z,.34);wnT=''}));D.gr.add(g)}}
/* trawa i kwiaty nie rosną przez kamienną podłogę ani w wychodku */
const BEZ=[];const wytnij=(a,b)=>{const m=tu().clone().invert();X.WYCIETE.push({m:m.elements,a,b});BEZ.push({m,a,b})};

export function zapasy(czesci){({kolo,osG,poprz,vara,deskaG,bokG,przodG,OSI,KOLO,glaz,kepy,paproc}=czesci);w(DOM(),()=>{piwnica();strych();umywalka()});
  {const C=W.CIOCIA,c=cos(C.ry),s=sin(C.ry),lz=(x,z)=>[C.x+x*c+z*s,C.z-x*s+z*c],[a,b]=lz(-3.4,-7.6);wychodek('rosa',a,b,C.ry+PI/2-.2)}
  pralnia();X.osobneR(1902,cobertizo);wychodek('pral',-17,34.5,1.9,0xa89a80);wychodek('taller',24,18.5,-2.5,0xb09070);domyWsi();
  // za domami na północy, przy domu młynarzy i pod skarpą w porcie
  wychodek('norte',22,-16.5,-PI/2,0xa8b0a0);wychodek('molino',151,66.3,-PI/2+.06,0xc0a888);wychodek('puerto',69,-50.6,PI-.12,0xc8c0b0);wychodek('palomar',60.0,-25.3,-.5,0xc4a878);
  bezKwiatow(k=>BEZ.some(q=>{const p=V(k.x,0,k.z).applyMatrix4(q.m);return abs(p.x)<q.a+.1&&abs(p.z)<q.b+.1}))}

/* co mówi gospodarz, kiedy ktoś zagląda do jego zapasów */
export const ZAPAS={
  benito:['Eso es para sembrar. Lo de comer está en el saco de la izquierda.','To jest na siew. Do jedzenia jest worek po lewej.'],
  paco:['¡Cierra, cierra! Que los ratones también comen harina.','Zamykaj, zamykaj! Myszy też jedzą mąkę.'],
  maria:['Ese queso tiene dos años. No lo despiertes.','Ten ser ma dwa lata. Nie budź go.'],
  ines:['Es membrillo de mi hermana. Hay para un año entero.','To galaretka z pigwy od mojej siostry. Starczy na cały rok.'],
  luis:['Elige una lata. Yo tampoco sé qué lleva dentro.','Wybierz puszkę. Ja też nie wiem, co jest w środku.'],
  luz:['Cuidado con la miel. Engancha, como las preguntas.','Uważaj na miód. Wciąga, tak jak pytania.'],
  pedro:['Patatas, nabos y gaseosa. Soy un hombre sencillo.','Ziemniaki, rzepa i oranżada. Prosty ze mnie człowiek.'],
  kram:['Las zanahorias están durmiendo. Cierra despacio, cielo.','Marchewki śpią. Zamknij cicho, skarbie.'],
  duende:['Alguien ha cenado aquí. Y no hace mucho.','Ktoś tu jadł kolację. I to niedawno.']};
/* ---------- co się z tym wszystkim robi ---------- */
const DZIEN={noc:0x0a1226,dzien:0xf6f1df},_k=new THREE.Color(),_w=V(),blisko=(a,b,t)=>a+(b-a)*(1-Math.exp(-t));
export const HIGOS={
  zle:['Este tarro… mira a la pared. ¿Por qué?','Ten słoik… stoi przodem do ściany. Dlaczego?'],
  czyta:['«Higos. Para cuando vuelvas.» ¡Aquí todavía hay letras!','„Figi. Na kiedy wrócisz”. Tu wciąż są litery!'],
  pyt:['¿Para quién son los higos del sótano?','Dla kogo są figi z piwnicy?'],
  odp:['¿Los higos? Para nadie. Se me olvidó tirarlos.','Figi? Dla nikogo. Zapomniałam je wyrzucić.'],
  a:[['En el tarro pone «para cuando vuelvas».','Na słoiku jest napisane „na kiedy wrócisz”.'],['Lo has leído. Hacía mucho que nadie leía nada en esta casa. Déjalo como estaba, mirando a la pared.','Przeczytane. Dawno nikt w tym domu niczego nie czytał. Zostaw go tak, jak stał, przodem do ściany.'],1],
  b:[['Entonces, ¿me los puedo comer?','To mogę je zjeść?'],['¡No! Ese tarro no se toca. Come mermelada, que hay de sobra.','Nie! Tego słoika się nie rusza. Jedz dżem, jest go aż za dużo.'],-.5],
  c:[['Perdona. No pregunto más.','Przepraszam. Już nie pytam.'],['No pasa nada, cielo. Otro día. Hoy no.','Nic się nie stało, skarbie. Innym razem. Nie dziś.'],.5]};
export function stworzZapasy({ja,P,S,nr,osoby,DZ,poznaj,doSiebie,mow,kartka,zapisz,zrob,powiedz,lubGo,wewn,npc,rzuca,dozw}){
  const mowily={},stan=()=>S().piw||{},poz=()=>W.poziom(ja.x,ja.z,ja.y),SZ=Math.sin(W.CIOCIA.ry),CZ=Math.cos(W.CIOCIA.ry);let hig=0,kuf=0,myc=null,kap=0,ostKap=0,stukT=0;
  const niziej=()=>[ja,...Object.values(osoby)].some(q=>q.y<W.CIOCIA.y-.55&&W.poziom(q.x,q.z,q.y)<0||q.drab?.d===Z.d||q.dr===Z.d?.nr);
  const wBudce=(o,q)=>hypot(q.x-o.sr.x,q.z-o.sr.z)<.62&&abs(q.y-o.sr.y)<1;
  /* reguły gospodarza pokoju */
  function regula(kto,d){const p=S().piw??={};if('o'in d){if(!d.o&&niziej()){powiedz(kto,{k:'Hay alguien abajo. La trampilla se queda abierta.'});return false}p.o=d.o?1:0}else if('l'in d)p.l=d.l?1:0;else if(d.w){(p.w??={})[d.w]=d.v?1:0}else return false;return true}
  function myj(p,es,pl,zd,twarz){if(myc)return;myc={t:0,p:p.clone(),k0:ja.k,twarz,ch:0};ja.idzie=null;ja.vx=ja.vz=0;poznaj(es,pl,zd,true)}
  return{Z,osobno:()=>poz()!==0,wPiwnicy:()=>poz()<0,mycie:()=>!!myc,myj,regula,
    oferty(daje,patrzy,of,wn){const n=poz(),st=stan();
      if(wn==='rosa'&&!n){{const o=Z.kat>.5,p=sw0(-2.4,o?.55:.02,o?-2.88:-2.25);daje(patrzy(p.x,p.y,p.z,2.9,.42,o?[.35,.35,.45]:[.35,.3,.45])*(o?1.5:1),()=>of('la trampilla','klapa w podłodze',st.o?'Ciérrala':'Ábrela',()=>{if(st.o&&niziej())return kartka('Hay alguien abajo. La trampilla se queda abierta.');zrob('piw',{o:st.o?0:1});poznaj('la trampilla','klapa w podłodze',null,true)}))}
        const p=Z.umyw;daje(patrzy(p.x,p.y,p.z,2.5,.42,[.3,.25,.3]),()=>of('la palangana','miska do mycia','Lávate la cara',()=>myj(p,'lavarse','myć się',['Me lavo la cara con agua fría.','Myję twarz zimną wodą.'],1)))}
      if(n<0){{const p=sw0(-1.55,W.PIW.su-.46,-1.35);daje(patrzy(p.x,p.y,p.z,2.6,.40,[.35,.12,.25]),()=>of('el quinqué','lampa naftowa',st.l?'Apaga la lámpara':'Enciende la lámpara',()=>{zrob('piw',{l:st.l?0:1});DZ.zapalka(st.l?0:1);poznaj(st.l?'apagar':'encender',st.l?'gasić':'zapalać',st.l?['Soplo por arriba y la llama se apaga.','Dmucham od góry i płomień gaśnie.']:['Enciendo la mecha con una cerilla.','Zapalam knot zapałką.'],true)}))}
        {const p=sw0(W.PIW.x1-1.13,W.PIW.y+.31,-1.18);daje(patrzy(p.x,p.y,p.z,2.4,.40,[.2,.2,.3]),()=>of('el grifo','kurek','Prueba el mosto',()=>{DZ.kropla(1);setTimeout(()=>DZ.kropla(1.2),260);setTimeout(()=>DZ.kropla(.8),600);poznaj('el mosto','moszcz, sok z winogron',['El mosto es zumo de uva. Es muy dulce.','Moszcz to sok z winogron. Jest bardzo słodki.'],true)}))}
        {const p=Z.slojT,o=Z.obr>.5;daje(patrzy(p.x,p.y+.09,p.z,2.3,.36,[.14,.14,.22]),()=>of('el tarro','słoik',o?'Déjalo como estaba':'Dale la vuelta',()=>{hig=hig?0:1;DZ.kropla(.5);DZ.stuk();if(hig){poznaj('la etiqueta','etykieta',['La etiqueta mira a la pared.','Etykieta jest zwrócona do ściany.'],true);setTimeout(()=>hig&&doSiebie(HIGOS.czyta),1500);if(!P.hig){P.hig=1;zapisz()}}}))}}
      {const D=wn&&DOMY[wn],q=D?.dol;if(q&&!n){const o=q.cel,p=o?q.po:q.p,id=wn;daje(patrzy(p.x,p.y,p.z,2.5,.42,[.3,.3,.42]),()=>of('la trampilla','klapa w podłodze',o?'Ciérrala':'Ábrela',()=>{zrob('piw',{w:'d_'+id,v:o?0:1});q.ja=o?0:1;poznaj(o?'la trampilla':'la despensa',o?'klapa w podłodze':'spiżarnia',o?null:['Debajo del suelo hay una despensa pequeña.','Pod podłogą jest mała spiżarnia.'],true);
          if(!o&&!mowily[id]){const k=npc[id],w=k?.iz&&k.iz.s!=='spi';if(id==='duende'){mowily[id]=1;setTimeout(()=>doSiebie(ZAPAS.duende),900)}else if(w&&dozw(id)&&hypot(k.x-ja.x,k.z-ja.z)<6){mowily[id]=1;setTimeout(()=>rzuca(id,...ZAPAS[id]),800)}}}))}}
      if(n>0){const p=sw0(-3.35,W.STR.y+.42,-2.12);daje(patrzy(p.x,p.y,p.z,2.6,.5,[.4,.35,.5]),()=>of('el baúl','kufer',kuf?'Ciérralo':'Ábrelo',()=>{kuf=kuf?0:1;DZ.drzwi(kuf,.5);poznaj('el baúl','kufer',['Mi tía guarda las mantas en el baúl del desván.','Ciocia trzyma koce w kufrze na strychu.'],true)}))}
      if(!wn&&!n){for(const o of Z.drz){if(hypot(o.p.x-ja.x,o.p.z-ja.z)>5)continue;const ot=o.cel,p=o.p,w=wBudce(o,ja);daje(patrzy(p.x,p.y,p.z,2.6,.55,[.5,.6,.4]),()=>of('el retrete','wychodek',ot?(w?'Cierra con el pestillo':'Cierra la puerta'):w?'Abre la puerta':'Abre la puerta',()=>{
          /* w środku jest mieszkaniec */if(o.kto){if(!w&&o.kat<.3){DZ.aldaba();o.kto.puk()}return}
          if(!ot&&!w){const kt=Object.values(osoby).find(q=>wBudce(o,q));if(kt){if(czas()-stukT>2){stukT=czas();DZ.aldaba();zrob('piw',{puk:o.k});kartka('¡Ocupado!')}return}}
          zrob('piw',{w:o.k,v:ot?0:1});poznaj(ot&&w?'el pestillo':'el retrete',ot&&w?'zasuwka':'wychodek, ustęp',ot&&w?['Cierro con el pestillo para que no entre nadie.','Zamykam na zasuwkę, żeby nikt nie wszedł.']:['El retrete está fuera de la casa, en el jardín.','Ustęp jest poza domem, w ogrodzie.'],true)}))}
        const p=Z.kran;if(p&&hypot(p.x-ja.x,p.z-ja.z)<8)daje(patrzy(p.x,p.y,p.z,3.0,.45,[.3,.4,.35]),()=>of('el caño','rura, z której leci woda','Lávate las manos',()=>myj(p,'lavarse las manos','myć ręce',['Me lavo las manos en el lavadero.','Myję ręce w pralni.'],0)))}},
    opcje(id){if(id!=='rosa'||P.hig!==1)return[];const H=HIGOS;return[{es:H.pyt[0],pl:H.pyt[1],f:()=>mow('rosa',...H.odp,[H.a,H.b,H.c].map(([o,r,l])=>({es:o[0],pl:o[1],f:()=>{P.hig=2;lubGo('rosa',l);zapisz();mow('rosa',...r)}})))}]},
    dlonie(){if(!myc)return null;const m=myc,t=m.t,c=ja.k,fx=sin(c),fz=cos(c),bx=-cos(c),bz=sin(c);const wd=[m.p.x,m.p.y-.02,m.p.z],tw=[ja.x+fx*.20,ja.y+ja.oczy-.12,ja.z+fz*.20],e=m.twarz?m.uni:.12*abs(sin(t*7));return{k:c,p:[-1,1].map(s=>_w.clone().set(mix(wd[0],tw[0],e)+bx*-s*(.075+.05*sin(t*9+s)*(1-e)),mix(wd[1],tw[1],e)+.012*sin(t*13+s),mix(wd[2],tw[2],e)+bz*-s*(.075+.05*sin(t*9+s)*(1-e))))}},
    idz(dt){const m=myc;if(!m)return false;m.t+=dt;ja.vx=ja.vz=0;const a=Math.atan2(m.p.x-ja.x,m.p.z-ja.z);ja.k+=Math.atan2(sin(a-ja.k),cos(a-ja.k))*(1-Math.exp(-dt*7));const d=hypot(m.p.x-ja.x,m.p.z-ja.z);
      const f=(m.t-.5)/1.25,c=f<0?-1:f|0,u=f-c;m.uni=m.twarz&&c>=0&&c<2?max(0,sin(min(1,max(0,(u-.28)/.72))*PI)):0;m.uni=m.uni**.7;ja.g=blisko(ja.g,mix(Math.atan2(m.p.y-ja.y-ja.oczy,d)*.82,-.10,m.uni),dt*6);
      if(c>=0&&c!==m.ch-1&&c<3){m.ch=c+1;DZ.plusk();setTimeout(()=>DZ.kropla(1),330);setTimeout(()=>DZ.kropla(.8),560)}
      if(m.t>(m.twarz?3.3:2.4)){myc=null;if(P.lapy){P.lapy=null;zapisz()}if(m.twarz){P.myte=S().dz;zapisz()}}return true},
    slyszy(d){if(d.puk){const o=Z.drz.find(q=>q.k===d.puk);if(o&&wBudce(o,ja)){DZ.aldaba();doSiebie(['¡Ocupado!','Zajęte!'])}}},
    tyk(dt,gosc,noc){const st=stan(),n=poz(),d=hypot(ja.x-W.CIOCIA.x,ja.z-W.CIOCIA.z);const c=st.o?1:0,k0=Z.kat;
      if(c!==Z.cel){if(Z.cel!==undefined&&d<14)DZ.drzwi(c,.8);Z.cel=c}Z.kat=c>Z.kat?min(1,Z.kat+dt*1.15):max(0,Z.kat-dt*1.5);const e=Z.kat*Z.kat*(3-2*Z.kat);Z.klapa.rotation.x=-e*1.80;for(const s of Z.brzeg)s.yr=Z.kat>.02?1e9:-1;if(k0>0&&Z.kat===0&&d<14)DZ.stuk();
      if(!gosc&&st.o&&d>14&&!niziej()&&Object.values(osoby).every(q=>hypot(q.x-W.CIOCIA.x,q.z-W.CIOCIA.z)>14)&&(Z.zam=(Z.zam||0)+dt)>6){Z.zam=0;zrob('piw',{o:0})}
      Z.noc=noc;Z.pali=!!st.l;Z.gr.visible=n<0||Z.kat>.02&&d<9;const wl=Z.wl=blisko(Z.wl||0,st.l?1:0,dt*14);mat.lampa_sotano.emissiveIntensity=.05+wl*6;
      if(Z.gr.visible){_k.set(DZIEN.dzien).lerp(_w0.set(DZIEN.noc),min(1,noc*1.05));mat.luc.color.copy(_k);Z.obr=blisko(Z.obr,hig,dt*4.5);const u=sin(Z.obr*PI);Z.sloj.position.lerpVectors(Z.sloj.userData.p,Z.slojT,Z.obr);Z.sloj.position.y+=.035*u;Z.sloj.rotation.y=W.CIOCIA.ry+Z.obr*PI}
      if(n>=0&&hig&&d>10)hig=0;if(d>12)kuf=0;Z.kufO=blisko(Z.kufO||0,kuf,dt*4);Z.kufer.rotation.x=-Z.kufO*1.45;
      for(const o of Z.drz){const w=o.kto?o.kto.v:S().piw?.w?.[o.k]?1:0;if(o.cel!==w){if(o.byl&&hypot(o.p.x-ja.x,o.p.z-ja.z)<12)DZ.drzwi(w,.6);o.cel=w;o.byl=1}o.kat=blisko(o.kat,w,dt*5);o.g.rotation.y=o.ry-o.kat*1.9;o.zam.r=o.kat>.55?-9:.06}
      for(const id in DOMY){const D=DOMY[id],q=D.dol;if(!q)continue;const w=st.w?.['d_'+id]?1:0;if(q.cel===undefined)q.cel=w;if(q.cel!==w){q.cel=w;if(hypot(q.p.x-ja.x,q.p.z-ja.z)<9)DZ.drzwi(w,.6)}if(q.kat!==w||q.byl===undefined){q.byl=1;q.kat=w>q.kat?min(1,q.kat+dt*1.6):max(0,q.kat-dt*2);const e=q.kat*q.kat*(3-2*q.kat);q.g.rotation.x=-e*1.62;q.wn.visible=q.kat>.02;for(const s of q.brz)s.yr=q.kat>.02?1.5:-1;if(!q.kat&&hypot(q.p.x-ja.x,q.p.z-ja.z)<9)DZ.stuk()}
        /* kto otworzył i odszedł, ten zamyka za sobą */if(q.ja&&w&&hypot(q.p.x-ja.x,q.p.z-ja.z)>2.7){q.ja=0;zrob('piw',{w:'d_'+id,v:0})}}
      if(Z.pral&&hypot(ja.x-Z.pral.x,ja.z-Z.pral.z)<11&&(ostKap-=dt)<0){ostKap=.32+Math.random()*.7;DZ.kropla(max(.12,.8-hypot(ja.x-Z.pral.x,ja.z-Z.pral.z)/13))}}};
  function sw0(x,y,z){return V(x,y,z).applyMatrix4(DOM())}function czas(){return X.czas.value}}
const _w0=new THREE.Color();
