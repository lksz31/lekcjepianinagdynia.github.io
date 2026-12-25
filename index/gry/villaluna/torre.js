/* Wieża z dzwonem: na dole mieszka Zorro. Izba jest wąska, za to wysoka na dwa piętra, bo to zwykły szyb wieży: drabina idzie do klapy pod dzwonem,
   z góry zwisa lina i kamienne ciężary zegara. Rzeczy są jego: muszki na sznurku, pasjans, kreski węglem przy stole. */
import * as X from './silnik.js';
import {izba,U,PRACA,NARZ} from './izby.js';
import {kij,obrecz} from './obejscia.js';
const {THREE,V,w,tu,macierz,daj,klocek,decha,walec,luk,toczony,rng}=X,{sin,cos,PI,abs}=Math;
const {mu,bl,na,odc,polka,lampaW,swieca,lozko,krz,stolik,buty,kubek,dywan,kul,D_}=NARZ,S=(...a)=>NARZ.S(...a),r=rng(1717);
const H1=5.6,TYL=[[0,.66,1.40,2.40]],GORA=[0,.46,4.45,5.25];
export const LINA_W=[.66,1.55,-1.36];                                                        // lina w środku (układ wieży)
/* mury dolnej części wieży; dzwonnica() z silnik.js woła to zamiast pełnej bryły */
export const mury=izba('ladron',{h1:H1,tyl:TYL,przod:[GORA],pietra:[[0,3],[3,H1]],podl:[0xc8b8a0,1],pas:0xb8765a,klapa:[1.14,-1.02],bezDolu:1,moc:3});
export function wiezaDol(){const KOL=0xe8c88f,DRZ=0x5a4030;mury({sz:4,wy:10,gl:4,dx:0,okna:[],kol:0xfff6e6,pas:0xd8c4a4,drzwi:DRZ,okien:DRZ,izba:1});
  // kamienny cokół z przerwą na drzwi
  daj('mur',klocek(4.2,1.1,.14,.5),0,.55,-2.03);for(const e of [-1,1]){daj('mur',klocek(.14,1.1,4.2,.5),e*2.03,.55,0);daj('mur',klocek(1.25,1.1,.14,.5),e*1.475,.55,2.03)}
  // odrzwia, łuk i próg
  w(macierz(0,0,2),()=>{for(const q of [-1,1])daj('mur',klocek(.26,2.05,.24,.9),q*.72,1.02,.05);daj('mur',luk(.59,.26,.19),0,2.05,0);daj('drewno',new THREE.CircleGeometry(.59,20,0,PI),0,2.05,.05,0,0,0,DRZ);daj('mur',klocek(1.7,.16,.55,.8),0,.08,.3);
    // wąskie okienko wysoko nad drzwiami
    w(macierz(GORA[0],(GORA[2]+GORA[3])/2,0),()=>{const a=GORA[1],b=GORA[3]-GORA[2];daj('szyba_ladron',new THREE.PlaneGeometry(a,b),0,0,-.10);for(const e of [-1,1])daj('mur',klocek(.12,b+.24,.10,.9),e*(a/2+.06),0,.03);daj('mur',klocek(a+.24,.12,.10,.9),0,b/2+.06,.03);daj('mur',klocek(a+.34,.09,.16,.9),0,-b/2-.045,.05);daj('drewno',klocek(.035,b,.03),0,0,-.08,0,0,0,DRZ)})});
  for(const [x,a,d,g] of TYL)w(macierz(x,(d+g)/2,-2,PI),()=>{const b=g-d;daj('szyba_ladron',new THREE.PlaneGeometry(a,b),0,0,-.04);daj('gladki',klocek(a+.34,.14,.14),0,b/2+.07,.03,0,0,0,KOL);daj('gladki',klocek(a+.40,.09,.26),0,-b/2-.045,.09,0,0,0,KOL);for(const e of [-1,1])daj('gladki',klocek(.13,b,.11),e*(a/2+.065),0,.03,0,0,0,KOL);daj('drewno',klocek(.04,b,.04),0,0,-.02,0,0,0,DRZ);daj('drewno',klocek(a,.04,.04),0,b*.12,-.02,0,0,0,DRZ);for(let i=0;i<4;i++)daj('zelazo',walec(.010,.010,b,7),-a/2+(i+.5)*a/4,0,.07)})}
/* muszka: dwa trójkąty z materiału i węzeł */
const muszka=(k,k2)=>{for(const e of [-1,1]){const g=new THREE.SphereGeometry(.052,12,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+.052,u=x/.104;p.setXYZ(i,e*(.012+x*.72),p.getY(i)*(.35+u*.75),p.getZ(i)*.32*(1.2-u*.5)+sin(u*5)*.003)}if(e<0){const q=g.index.array;for(let i=0;i<q.length;i+=3){const t=q[i];q[i]=q[i+1];q[i+1]=t}}g.computeVertexNormals();daj('kolor',g,0,0,0,0,0,0,k)}daj('kolor',kul(.016,.9,1.2,.8,8),0,0,.004,0,0,0,k2)};
U.ladron=D=>{const {A,B,h1}=D,su=h1-.16,LEW=-A;
  // łóżko pod oknem, w nogach złożony koc
  na(-A+1.02,0,-B+.56,PI/2,()=>lozko(0x7a4632,0xe0b070));D.loz={x:-A+1.02,z:-B+.56,k:PI/2,g:.62,bok:[.36,-.34]};na(.02,0,-.12,.1,()=>dywan(1.05,.66,0x8a4a34,[0xe0b070,0x4a5a4a]));
  // drabina do klapy pod dzwonem
  {const x0=.98,x1=1.42,z=-1.02;for(const e of [-1,1])kij(x0,0,z+e*.21,x1,su-.02,z+e*.19,.030,D_.zl);for(let i=0;i<17;i++){const t=(i+.7)/17.4,x=x0+(x1-x0)*t;kij(x,su*t,z-.21,x,su*t,z+.21,.017,D_.so)}mu(1.04,z,.17);S('la escalera de mano','drabina',1.08,1.4,z,.32);S('el peldaño','szczebel; stopień',1.02,.75,z,.14)}
  // oliwiarka przy drabinie: co wieczór smaruje oś dzwonu
  na(1.50,0,-.62,.7,()=>{daj('metal',toczony([[0,0],[.060,0],[.064,.012],[.060,.050],[.030,.095],[.014,.115],[.012,.125],[0,.125]],22),0,0,0,0,0,0,0x5a7a8a);kij(0,.12,0,.10,.20,0,.006,0xb0a070,'metal',.0035);daj('metal',obrecz(.032,.006,14,PI),-.062,.055,0,0,0,PI/2,0x4a6a7a);S('la aceitera','oliwiarka',.02,.10,0,.11)});
  // lina dzwonu: przechodzi przez dziurę w suficie, na końcu węzły, a nadmiar leży zwinięty
  {const [x,,z]=LINA_W;daj('zelazo',obrecz(.075,.016,20).rotateX(PI/2),x,su-.01,z);daj('gladki',walec(.06,.06,.012,20),x,su-.004,z,0,0,0,0x1c1814);let a=[x,su,z];for(let i=1;i<=9;i++){const t=i/9,b=[x+sin(t*2.6)*.018,su-(su-.42)*t,z+sin(t*3.9)*.014];kij(...a,...b,.015,0xd2b684,'lina',.015);a=b}for(const y of [.46,.95,1.42])daj('lina',kul(.034,1,1.15,1,10),x+.004,y,z,0,0,0,0xc8a870);for(let i=0;i<3;i++)daj('lina',obrecz(.13-.012*i,.016,26).rotateX(PI/2),x+.02,.018+i*.028,z+.02,0,0,0,0xd2b684);S('la cuerda','lina',x,1.35,z,.20);S('el nudo','węzeł',x,.95,z,.08)}
  // kamienne ciężary zegara wiszą w rogu wysoko nad głową
  for(const [x,z,y,s] of [[-1.38,1.30,3.05,1],[-1.05,1.42,3.95,.78]]){kij(x,su,z,x,y+.30*s,z,.008,0x8a8a86,'zelazo');daj('zelazo',obrecz(.035,.008,14),x,y+.30*s,z);daj('gladki',toczony([[0,-.24],[.12,-.23],[.145,-.18],[.135,.16],[.10,.22],[.03,.24],[0,.24]],18),x,y,z,0,0,0,0xb8b0a4,s);S('la pesa','ciężar, odważnik',x,y,z,.18)}
  // stół przy ścianie: pasjans, świeca i kubek; nad nim kreski kredą po pięć
  na(A-.37,0,.02,0,()=>{stolik(.64,.66,.76,D_.ci);const K=[0xb0302a,0x2a2a30,0xc8902a,0x2f5f8a];let n=0;for(let i=0;i<4;i++)for(let j=0;j<=(i*2+1)%3+1;j++)na(-.20+i*.10,.798+j*.0012+n*.00002,-.10+j*.052,(r()-.5)*.06,()=>{daj('kolor',klocek(.062,.0012,.095),0,0,0,0,0,0,0xfaf4e4);daj('kolor',klocek(.022,.0006,.026),0,.0010,-.018,0,0,0,K[(i+j)%4]);n++});daj('kolor',klocek(.064,.018,.097),.23,.804,.20,.2,0,0,0x3a4f7a);swieca(.24,.795,-.20,.11,0xf0dcb0);kubek(-.22,.795,.24,0x9a5a3a);S('la mesa','stół',-.1,.74,.30,.25);S('la baraja','talia kart',.23,.80,.20,.09);S('la carta','karta',-.05,.79,-.05,.13);S('la vela','świeca',.24,.88,-.20,.08)});D.swie=[A-.13,1.01,-.18];krz(A-.42,.74,PI,D_.ci);D.stol={x:A-.42,z:.74,k:PI,s:.20};
  w(macierz(A-.004,1.42,.05,-PI/2),()=>{for(let i=0;i<23;i++){const g=i/5|0,j=i%5,x=-.34+(g%3)*.26,y=.10-(g/3|0)*.20;daj('kolor',klocek(j<4?.009:.15,j<4?.13:.009,.004),x+(j<4?j*.032:.048),y+(r()-.5)*.01,0,0,0,j<4?(r()-.5)*.14:.62,0x3c342e)}S('la raya','kreska',-.1,.05,.02,.26)});
  // toaletka na lewej ścianie: półka, lustro i muszki na sznurku
  na(LEW,0,.42,PI/2,()=>{polka(.86,1.04,.20,D_.ci);daj('drewno',walec(.165,.165,.022,32).rotateX(PI/2),0,1.40,.012,0,0,0,D_.ja);daj('metal',walec(.145,.145,.008,32).rotateX(PI/2),0,1.40,.026,0,0,0,0xe4ecf0);S('el espejo','lustro',0,1.40,.04,.17);
    let p=[-.80,1.80,.03];for(let i=1;i<=8;i++){const t=i/8,q=[-.80+1.6*t,1.80-.09*sin(PI*t),.03];kij(...p,...q,.003,0xe8dcc0,'kolor');p=q}[[0xb0302a,0x7a1e1a],[0x2f5f8a,0x1f3f5e],[0xe0b030,0xa87a18],[0x3a3a40,0x1e1e22],[0x5a7a4a,0x3a5230]].forEach(([a,b],i)=>{const t=(i+.6)/5.4,x=-.80+1.6*t,y=1.80-.09*sin(PI*t);w(macierz(x,y-.052,.045,0,0,(r()-.5)*.22),()=>{muszka(a,b);daj('drewno',klocek(.010,.055,.012),0,.040,.006,0,0,0,0xd8b888)})});S('la pajarita','muszka',-.16,1.68,.06,.20);S('la pinza','klamerka do bielizny',.24,1.76,.06,.08);
    daj('metal',walec(.032,.032,.075,18),-.30,1.095,.10,0,0,0,0xb8a070);for(let i=0;i<3;i++)kij(-.30+(i-1)*.012,1.10,.10,-.30+(i-1)*.03,1.24,.09+i*.012,.004,[0xb0302a,0xd8b888,0x3a5230][i]);daj('drewno',klocek(.16,.022,.045),.05,1.070,.10,.3,0,0,0x7a5236);daj('kolor',klocek(.15,.022,.038),.05,1.090,.10,.3,0,0,0xe8dcc4);S('el cepillo','szczotka',.05,1.09,.10,.10);
    // kufer z okuciami
    daj('drewno',klocek(.86,.36,.42),0,.20,.22,0,0,0,0x7a5236);daj('drewno',new THREE.CylinderGeometry(.215,.215,.86,20,1,false,0,PI).rotateZ(PI/2).scale(1,.55,1),0,.385,.22,0,0,0,0x86603e);for(const e of [-1,1]){daj('zelazo',klocek(.045,.37,.435),e*.28,.20,.22);daj('zelazo',new THREE.CylinderGeometry(.220,.220,.045,20,1,false,0,PI).rotateZ(PI/2).scale(1,.57,1),e*.28,.387,.22);daj('zelazo',obrecz(.05,.009,14,PI),e*.44,.24,.22,PI/2,0,PI)}daj('metal',klocek(.07,.09,.012),0,.36,.436,0,0,0,D_.oc);bl(-.32,.22,.32,.22,.23);S('el baúl','kufer',0,.30,.40,.30)});
  // przy drzwiach: skrzynka z prymusem, buty i parasol
  na(A-.28,0,B-.30,0,()=>{for(let i=0;i<4;i++)for(const e of [-1,1]){daj('drewno',decha(.42,.016,.088),0,.06+i*.105,e*.19,0,PI/2,0,odc(0xb08a5a));daj('drewno',decha(.38,.016,.088),e*.20,.06+i*.105,0,PI/2,PI/2,0,odc(0xb08a5a))}daj('drewno',klocek(.44,.018,.42),0,.445,0,0,0,0,0xb99468);daj('metal',toczony([[0,0],[.085,0],[.095,.02],[.090,.065],[.02,.085],[.018,.12],[.05,.128],[.05,.14],[0,.14]],24),0,.455,0,0,0,0,0xc89a3a);for(let i=0;i<3;i++){const a=i*2.094;kij(sin(a)*.085,.50,cos(a)*.085,sin(a)*.085,.62,cos(a)*.085,.004,0x5a5a58,'zelazo')}daj('zelazo',obrecz(.085,.005,22).rotateX(PI/2),0,.62,0);daj('metal',toczony([[0,0],[.078,0],[.086,.10],[.090,.105],[.082,.105],[.074,.010],[0,.010]],24),0,.625,0,0,0,0,0x9aa4a8);kij(.08,.70,0,.24,.73,.02,.009,0x2a2624,'gladki');mu(0,0,.24);S('el hornillo','kuchenka turystyczna, prymus',0,.52,0,.13);S('el cazo','rondelek',0,.68,0,.10)});
  buty(-A+.24,B-.22,PI-.2,0x3a2a22);
  {const x=-A+.10,z=B-.10;kij(x+.10,.02,z-.05,x+.02,.80,z,.030,0x2f3a4a,'kolor',.012);kij(x+.02,.80,z,x+.01,.92,z,.008,0x7a5236);daj('drewno',obrecz(.034,.008,14,PI),x+.044,.92,z,0,0,0,0x7a5236);S('el paraguas','parasol',x+.05,.55,z,.16)}
  S('la torre','wieża',-.4,3.6,-B+.1,.7);D.lam=lampaW(.12,su,.30,0x9a4a34,3.05)};
PRACA.ladron={x:-.86,z:.36,k:-PI/2};
