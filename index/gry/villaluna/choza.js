/* Chata Mariny przy pomoście: ściany z desek, dach z dachówki i jedna izba, w której śpi się między sieciami.
   Marina czuwa nocą w latarni, więc u siebie śpi po południu (RYTM w goscina.js). Meble i drzwi działają tak samo jak w innych domach (izby.js). */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {izba,U,PRACA,NARZ,swieca} from './izby.js';
import {kij,obrecz,siatkaM} from './obejscia.js';import {aparat,WYS,STACJE} from './telefono-aparat.js';
const {THREE,V,w,tu,macierz,daj,klocek,decha,walec,toczony,rng,okno,polac,cienPod,domy,przeszkoda,MORZE}=X,{sin,cos,PI,abs,min,max,tan,round,sign}=Math;
const {mu,bl,na,odc,krz,stolik,worek,kubek,kuchnia,dywan,kul,D_}=NARZ,S=(...a)=>NARZ.S(...a),r=rng(6205);
export const CHOZA={x:63.6,z:-56.6,y:MORZE+1.38,ry:1.72,sz:5.0,gl:4.0,wy:2.75,dx:-1.2};
const T=.26,NIEB=0xc4e8f6,KREM=0xfff2da,CI=0x7a5a40,odc2=(k,a=.1)=>new THREE.Color(k).multiplyScalar(1-a+r()*a*2);
/* ściana z desek: z zewnątrz malowane na niebiesko, od środka bielone; szpary po obu stronach mijają się */
const deski=(a,b,c,x,y0,z)=>{if(a>1&&c>1){const n=round(c/.22);for(let i=0;i<n;i++)daj('drewno',decha(a,b,c/n-.006),x,y0+b/2,z-c/2+(i+.5)*c/n,0,0,0,odc2(KREM,.05));return}
  const bok=a<c,L=bok?c:a,sg=sign(bok?x:z)||1;for(const [q,k,sr] of [[1,NIEB,.215],[-1,KREM,.185]]){const n=max(1,round(L/sr)),s=L/n;for(let i=0;i<n;i++){const u=-L/2+(i+.5)*s,d=sg*q*(T/4+(r()-.5)*.004),kk=odc2(k,q>0?.09:.04);bok?daj('drewno',decha(b,s-.003,T/2-.004),x+d,y0+b/2,z+u,PI/2,0,PI/2,kk):daj('drewno',decha(b,s-.003,T/2-.004),x+u,y0+b/2,z+d,0,0,PI/2,kk)}}};
/* szczyt pod dachem: deski przycięte do skosu */
const szczyt=(e,sz,g,wy,s)=>{const n=20,q=g/n,h=z=>tan(s)*(g/2-abs(z));for(let i=0;i<n;i++){const a=-g/2+i*q+.003,b=a+q-.006,sh=new THREE.Shape([[a,0],[b,0],[b,h(b)],[a,h(a)]].map(p=>new THREE.Vector2(...p)));daj('drewno',new THREE.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:false}),e*(sz/2-.06)-.06,wy,0,PI/2,0,0,odc2(NIEB,.09))}};
export function choza({szyld,drzwi,skrzynka}){const {x,z,y,ry,sz,gl:g,wy,dx}=CHOZA,o={sz,gl:g,wy,dx,Y:y,okna:[[1.2,1.52]],drzwi:0xe6d8ba,okien:0xf0e6d0,obr:0xf2ead6,stol:0xf0e6d0,pas:0x8a9aa0,kol:0xffffff,kwiaty:0};
  w(macierz(x,y,z,ry),()=>{const s=.42,f=g/2,sk=(f+.45)/cos(s),top=wy+tan(s)*f;
    izba('mar',{podl:[0x9a7a58],h1:2.55,tyl:[],bezDolu:1,bezStrychu:1,mur:deski})(o);okno(1.2,1.52,f,{...o,sz:.95,wy:1.35});
    // fundament z kamieni i belek, narożne słupy
    for(const e of [-1,1]){daj('drewno',decha(sz+.2,.20,.18),0,.04,e*(f+.02),0,0,0,CI);daj('drewno',decha(g+.1,.20,.18),e*(sz/2+.02),.04,0,PI/2,0,0,CI);for(const q of [-1,1]){daj('mur',klocek(.55,.42,.5,.8),e*(sz/2-.05),-.16,q*(f-.05),e*q*.2,0,0);daj('drewno',klocek(.20,wy,.20),e*(sz/2-.03),wy/2,q*(f-.03),0,0,0,0xf2ead6)}}
    for(const e of [-1,1])szczyt(e,sz,g,wy,s);daj('drewno',decha(g+.02,.15,.05),sz/2+.04,wy,0,PI/2,0,0,0xf2ead6);daj('drewno',decha(g+.02,.15,.05),-sz/2-.04,wy,0,PI/2,0,0,0xf2ead6);
    polac(0,top+.10,0,sz+.5,sk,s,0);polac(0,top+.10,0,sz+.5,sk,s,PI);for(const e of [-1,1])for(const q of [-1,1])daj('drewno',decha(sk,.16,.05),e*(sz/2+.24),top+.10-tan(s)*(f+.45)/2-.02,q*(f+.45)/2,PI/2,0,q*s,0xf2ead6);
    // odrzwia, próg i pomost z desek przed wejściem
    w(macierz(dx,0,f),()=>{for(const e of [-1,1])daj('drewno',klocek(.13,2.14,.12),e*.655,1.07,.03,0,0,0,0xf2ead6);daj('drewno',klocek(1.52,.17,.14),0,2.13,.04,0,0,0,0xf2ead6);for(let i=0;i<5;i++)daj('drewno',decha(1.9+(r()-.5)*.14,.05,.172),(r()-.5)*.05,.112+(r()-.5)*.014,.10+i*.200,(r()-.5)*.022,0,0,odc2(0xe2c8a0,.16));for(const e of [-1,1])daj('drewno',decha(.95,.12,.10),e*.75,.03,.50,PI/2,0,0,CI);
      /* podkowa nad drzwiami i lampka na haku */daj('zelazo',obrecz(.075,.013,16,PI*1.35).rotateZ(-PI*.175),0,2.36,.05);X.slowo('la herradura','podkowa',0,2.36,.07,.14)});
    szyld('pescado',.95,2.56,2.16,1.45);drzwi('mar',dx,.4);X.slowo('la cabaña','chata, domek',0,2.0,f+.1,1.3,2.4);
    // komin piecyka
    daj('zelazo',walec(.075,.075,1.5,14),-sz/2+.62,top+.28,-.75);daj('zelazo',new THREE.ConeGeometry(.16,.10,14),-sz/2+.62,top+1.10,-.75);X.slowo('la chimenea','komin',-sz/2+.62,top+.8,-.75,.3);
    // przy ścianie: wiosła, sieć z korkami i skrzynka ryb
    for(const [a,b] of [[2.12,.10],[2.30,-.06]]){kij(a,.02,f+.42,a+b*.4,2.0,f+.10,.020,0xc8a070);daj('drewno',klocek(.13,.46,.022,.8),a+b*.42,2.18,f+.075,0,-.12,0,0xb5483a)}X.slowo('el remo','wiosło',2.2,1.5,f+.25,.35);przeszkoda(2.2,f+.35,.22);
    w(macierz(.30,0,f+.42),()=>{skrzynka(0,0,0,.1,()=>new THREE.SphereGeometry(.05,10,7).scale(2.6,.8,.7),[0x9ab4c4,0xc4d0d8]);X.slowo('el pescado','ryba (do jedzenia)',0,.2,0,.34,.6);przeszkoda(0,0,.30)});
    cienPod(0,0,sz,g);domy.push({x,z,r:Math.hypot(sz,g)*.44,h:top})});
  const p=(a,b)=>V(a,0,b).applyMatrix4(macierz(x,0,z,ry));for(const [a,b,q] of [[dx,3.4,1.1],[dx,4.8,1.2]]){const c=p(a,b);X.WYDEPTANE.push([c.x,c.z,q])}}
/* ---------- w środku ---------- */
const siec=(a,b,k,zw=.12)=>{const q=new THREE.PlaneGeometry(a,b,18,12),p=q.attributes.position,u=q.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i)/a+.5,y=p.getY(i)/b+.5;p.setXYZ(i,p.getX(i),p.getY(i)-zw*sin(x*PI*2.5)**2*y-.10*sin(x*PI),.115+.04*sin(x*17+y*2)*(1.2-y)+.08*(1-y));u.setXY(i,u.getX(i)*a*3.2,u.getY(i)*b*3.2)}q.computeVertexNormals();daj('siatka',q,0,0,0,0,0,0,k)};
const plaszcz=(x,k,s,brud)=>na(x,1.86,.06,0,()=>{kij(0,.10,-.05,0,.12,.05,.010,0x3a3c40,'zelazo');const g=new THREE.CylinderGeometry(.115,.30,1.02,26,10,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const X_=p.getX(i),Y=p.getY(i),Z=p.getZ(i),a=Math.atan2(X_,Z),t=.51-Y;p.setXYZ(i,X_*(1+.05*sin(a*7+t*3)*t),Y,Z*.42+.10*t*.5+.012*sin(a*9)*t)}g.computeVertexNormals();daj('gladki',g,0,-.46,.06,0,0,0,k);
  daj('gladki',kul(.135,1.35,.62,.62),0,.05,.05,0,0,0,k);/* kaptur */daj('gladki',kul(.11,1,1.05,.62),0,.10,.075,0,0,0,k);daj('kolor',kul(.082,1,1,.5),0,.075,.125,0,0,0,0x5a4a20);for(const e of [-1,1]){daj('gladki',walec(.075,.062,.66,14),e*.225,-.32,.085,0,0,e*.13,k);daj('gladki',walec(.064,.066,.05,14),e*.268,-.64,.085,0,0,e*.13,new THREE.Color(k).multiplyScalar(.8))}for(let i=0;i<4;i++)daj('metal',walec(.012,.012,.008,10).rotateX(PI/2),.012,-.16-i*.19,.185+i*.018,0,0,0,0xc8a850);if(brud)for(const e of [-1,1])daj('kolor',kul(.10,1.1,.18,.62),e*.12,.125,.05,0,0,-e*.45,0xcfc7ae)},s);
const boja=(x,y,z,q,k)=>{daj('szklo',kul(q,1,1,1,20),x,y,z,0,0,0,k);for(let i=0;i<4;i++)daj('lina',obrecz(q+.004,.004,22),x,y,z,i*PI/4,0,0,0xc9ab78);daj('lina',obrecz(q+.004,.005,22).rotateX(PI/2),x,y,z,0,0,0,0xc9ab78)};
const latarenka=(x,y,z)=>{const M='lampa_mar',m=0x5f7f6a;kij(x,y+.50,z,x,y+.28,z,.005,0x3a3c40,'zelazo');daj('metal',toczony([[0,0],[.085,0],[.088,.05],[.055,.075],[.05,.09],[0,.09]],22),x,y,z,0,0,0,m);daj('szklo',toczony([[.045,.09],[.066,.15],[.05,.22],[.045,.235]],22),x,y,z,0,0,0,0xf4f8f4);daj(M,kul(.020,1,2.1,1),x,y+.145,z);daj('metal',toczony([[.055,.235],[.05,.26],[.03,.28],[.03,.30],[0,.31]],20),x,y,z,0,0,0,m);for(const e of [-1,1])kij(x+e*.082,y+.05,z,x+e*.055,y+.25,z,.006,m,'metal');S('la lámpara de queroseno','lampa naftowa',x,y+.15,z,.16)};
U.mar=D=>{const {A,B,h1}=D;siatkaM();
  na(-A,0,-.80,PI/2,()=>{kuchnia(h1);S('la estufa','piecyk',0,.4,.5,.3)});
  na(-A+.36,0,-B+.30,.1,()=>{for(let i=0;i<9;i++)daj('kora',walec(.042,.05,.44,8).rotateZ(PI/2),0,.05+(i/3|0)*.085,-.12+(i%3)*.11,(r()-.5)*.1,0,0,odc(0xa88a68,.12));mu(0,0,.26);S('la leña','drewno na opał',0,.22,.08,.2)});
  // koja jak na statku: szuflady, burta z deski i koc w paski
  na(A-1.02,0,-B+.50,-PI/2,()=>{const a=.94,b=1.98;daj('drewno',klocek(a,.40,b),0,.20,0,0,0,0,0x8fb0ba);for(const q of [-.49,.49]){daj('drewno',klocek(.03,.26,.86),-a/2-.004,.20,q,0,0,0,0xa9cbd6);daj('lina',obrecz(.05,.008,12,PI).rotateY(PI/2).rotateX(PI),-a/2-.022,.23,q,0,0,0,0xc9ab78)}daj('drewno',decha(b,.16,.035),-a/2,.44,0,PI/2,0,0,D_.zl);
    daj('kolor',klocek(a-.06,.10,b-.04),.01,.45,0,0,0,0,0xf4efe2);daj('kolor',klocek(a-.04,.05,1.32),.01,.505,.30,0,0,0,0x2f5f8a);for(let i=0;i<4;i++)daj('kolor',klocek(a-.035,.052,.055),.01,.506,-.22+i*.30,0,0,0,0xf4efe2);daj('kolor',kul(.24,1.35,.34,.72),.01,.54,-.76,0,0,0,0xfaf6ea);bl(0,-.68,0,.68,.40);S('la litera','koja, prycza',0,.5,.2,.45);S('la manta','koc',0,.55,.35,.3);S('la almohada','poduszka',0,.6,-.74,.2);S('el cajón','szuflada',-a/2,.22,.49,.16)});D.kolK=0x2f5f8a;D.loz={x:A-1.02,z:-B+.50,k:-PI/2,g:.52,bok:[.85,-.38]};
  // półka nad koją: statek w butelce, muszle, zdjęcie rodziców na łodzi
  na(A-1.05,1.50,-B,0,()=>{daj('drewno',decha(1.7,.035,.24),0,0,.12,0,0,0,D_.zl);for(const e of [-1,1])daj('drewno',klocek(.03,.16,.18),e*.7,-.09,.09,0,0,0,D_.zl);daj('drewno',klocek(1.7,.03,.012),0,.06,.235,0,0,0,D_.zl);
    na(-.46,.10,.12,.15,()=>{daj('szklo',toczony([[0,-.19],[.075,-.185],[.082,-.15],[.082,.07],[.03,.13],[.026,.19],[.034,.20]],24).rotateZ(-PI/2),0,0,0,0,0,0,0xd8ecec);daj('drewno',klocek(.17,.028,.035),-.04,-.035,0,0,0,0,0x7a3a2a);for(const q of [-.07,0]){kij(q,-.03,0,q,.045,0,.0022,D_.so);for(const h of [.0,.022])daj('kolor',klocek(.036-h*.5,.018,.003),q,.005+h,0,0,0,0,0xfaf6ea)}daj('kolor',walec(.024,.024,.03,12).rotateZ(PI/2),.20,0,0,0,0,0,0xb08a58);for(const e of [-1,1])daj('drewno',klocek(.02,.05,.10),-.05+e*.07,-.085,0,0,0,0,D_.ci);S('el barco en la botella','statek w butelce',0,0,0,.18)});
    for(const [q,k,s] of [[-.05,0xf2d8c0,1],[.07,0xe8b8a0,.8],[.17,0xf6efe2,1.1]])na(q,.018,.12,q*9,()=>{for(let i=0;i<7;i++)daj('kolor',kul(.040,.22,.55,1.1,10),sin((i-3)*.32)*.030,.022,cos((i-3)*.32)*.012,(i-3)*.32,-.5,0,odc(k,.05))},s);S('la concha','muszla',.06,.05,.12,.13);
    na(.48,.13,.09,-.15,()=>{daj('drewno',klocek(.26,.20,.018),0,0,0,0,-.14,0,D_.ci);daj('kolor',klocek(.22,.16,.02),0,0,.001,0,-.14,0,0xa8bcc4);daj('kolor',klocek(.13,.030,.022),0,-.045,.006,0,-.14,0,0x4a5a6a);for(const e of [-1,1]){daj('kolor',kul(.020,1,1.1,.3),e*.028,.028,.004,0,-.14,0,0x6a6460);daj('kolor',kul(.026,.9,1,.3),e*.028,-.014,.009,0,-.14,0,e>0?0x5a4a44:0x8a8078)}S('la foto de los padres','zdjęcie rodziców',0,0,.02,.14)})});
  // sieć rozwieszona na tylnej ścianie i kufer z linami
  na(-.62,1.55,-B+.02,0,()=>{siec(1.55,1.30,0x4f8a80);kij(-.80,.66,.03,.80,.66,.03,.016,D_.so);for(let i=0;i<9;i++)daj('kolor',kul(.036,1,.8,1),-.72+i*.18,.62-.10*sin((i*.18-.72)/1.55*PI+PI/2)+.04,.055,0,0,0,odc(0xc89a5a,.12));S('la red','sieć',0,0,.10,.45);S('el corcho','korek',.35,.58,.07,.09)});
  na(-.72,0,-B+.33,0,()=>{W.MEBLE.baul[4]();S('el baúl','kufer',0,.35,0,.40);bl(-.42,0,.42,0,.25);na(-.10,.685,.0,.3,()=>{for(let i=0;i<5;i++)daj('lina',obrecz(.125-i*.004,.017,26).rotateX(PI/2),(i%2)*.006,.012+i*.026,0,i,0,0,0xc9ab78);S('la cuerda','lina, sznur',0,.08,0,.15)})});
  // stół pod oknem: mapa, na której zostały same głębokości, i kubek
  na(1.30,0,B-.36,PI,()=>{stolik(1.05,.58,.74,D_.zl);daj('kolor',klocek(.62,.004,.42),.10,.765,.02,.06,0,0,0xe9e2c8);for(let i=0;i<4;i++){let p=null;for(let j=0;j<9;j++){const q=[-.18+j*.07,.769,-.12+i*.075+.03*sin(j*.9+i)];if(p)kij(...p,...q,.0016,0x6a93ac,'kolor');p=q}}kij(.12,.775,.12,.17,.782,.02,.0035,D_.oc,'metal');kij(.12,.775,.12,.10,.782,.02,.0035,D_.oc,'metal');kubek(-.36,.765,.10,0x2f6a9a);
    na(.44,.765,-.12,0,()=>{daj('metal',walec(.045,.045,.024,22),0,.012,0,0,0,0,D_.oc);daj('kolor',walec(.038,.038,.026,22),0,.013,0,0,0,0,0xf6f0e2);kij(-.022,.028,-.012,.022,.028,.012,.003,0xb5281a,'kolor')});swieca(-.42,.765,-.13,.15,0xf6ecd2,'mar');S('la vela','świeca',-.42,.86,-.13,.09);S('la carta marina','mapa morska',.05,.78,.05,.24);S('el compás','cyrkiel',.13,.79,.07,.07);S('la brújula','kompas',.44,.79,-.12,.07);S('la taza','filiżanka, kubek',-.36,.80,.10,.07);S('la mesa','stół',-.2,.72,.26,.2)});krz(1.30,.72,0,0xa9cbd6);D.stol={x:1.30,z:.72,k:0,s:.20};
  // między drzwiami a oknem: dwa płaszcze od deszczu, mały i duży
  na(0,0,B,PI,()=>{plaszcz(-.24,0xe8b828,.88);plaszcz(.36,0xc9a43a,1.12,1);daj('drewno',decha(1.15,.09,.025),.06,1.98,.012,0,0,0,D_.zl);S('el impermeable','płaszcz przeciwdeszczowy',.36,1.45,.16,.36);
    for(const [q,s,k] of [[-.24,.86,0x2f5a4a],[.36,1.16,0x3a3a34]])for(const e of [-1,1])na(q+e*.085,0,.18,e*.1,()=>{daj('gladki',walec(.060,.055,.34,14),0,.19,-.03,0,0,0,k);daj('gladki',kul(.062,1,.72,1.75),0,.044,.05,0,0,0,k);daj('gladki',walec(.062,.062,.02,14),0,.35,-.03,0,0,0,new THREE.Color(k).multiplyScalar(1.6))},s);S('las botas de agua','kalosze',.0,.2,.2,.22);bl(-.30,.16,.42,.16,.14)});
  // telefon na korbkę, przy piecyku (telefono.js)
  na(-A+.008,WYS,.34,PI/2,()=>aparat('choza',S));STACJE.choza.gr=()=>D.gr;
  // kąt za drzwiami: wędki i podbierak; pod belkami boje ze szkła
  na(-A+.10,0,B-.12,0,()=>{for(const [a,l] of [[.0,2.35],[.09,2.2]])kij(a,.02,-.02,a-.02,l,.06,.013,0xb98a5a,'drewno',.004);kij(.02,.02,-.14,.0,1.7,-.02,.014,D_.so);daj('zelazo',obrecz(.15,.008,20),.0,1.86,.0,PI/2);S('la caña de pescar','wędka',.05,1.3,.0,.22);S('el salabre','podbierak',0,1.86,0,.17)});
  for(const [x,z,d,q,k] of [[1.78,.05,.44,.115,0x9fe0c4],[1.52,.28,.62,.09,0xa8dcec],[-1.95,.25,.40,.10,0xc0e4a0]]){kij(x,h1-.10,z,x,h1-d+q,z,.004,0xc9ab78,'lina');boja(x,h1-d,z,q,k)}S('la boya de cristal','szklana boja',1.78,h1-.44,.05,.14);
  na(-.05,0,.10,.08,()=>dywan(1.35,.95,0x9cb0a8,[0x2f5f8a,0xf0e6d0,0xb5483a]));
  latarenka(.35,1.72,.05);D.lam=[.35,1.80,.05]};
PRACA.mar={x:-.62,z:-.95,k:PI-.1};
