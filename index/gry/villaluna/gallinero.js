/* Kurnik, który Pedro zbił sam: z lewej domek z desek na gniazda, z prawej klatka z listew z grzędą w środku, nad całością dach z gontów.
   Drzwiczki klatki stoją otworem, bo jego kury chodzą, gdzie chcą. Rysuje się w układzie zagrody; przód to +z. */
import * as X from './silnik.js';
const {THREE,daj,klocek,decha,walec,toczony,w,macierz,rng}=X,{PI,abs,min,max,hypot,atan2,sin,cos}=Math;
const r=rng(2207),odc=(k,s=.16)=>new THREE.Color(k).multiplyScalar(1-s/2+r()*s);
export const L=1.45,D=.62,PRZEGR=-.30,DRZWI=[.42,.94];                                       // połowy długości i głębokości, ścianka, otwór drzwiczek
const OK=1.16,KAL=1.62,LISTWA=0xfff2da,BELKA=0xc8a078,DESKA=0xf0d4ae,GONT=0xcdbca4;         // okap, kalenica, kolory drewna
export function gallinero(){
  const dach=z=>OK+(KAL-OK)*(1-abs(z)/D);
  // kamienie, podwaliny, słupki i oczepy
  for(const x of [-L,PRZEGR,L])for(const z of [-D,D])daj('mur',klocek(.24,.16,.24),x,.0,z,r()*.4,0,0,0xcfc4b0);
  for(const z of [-D,D]){if(z<0)daj('drewno',klocek(2*L+.1,.09,.09),0,.12,z,0,0,0,BELKA);else{daj('drewno',klocek(DRZWI[0]+L+.05,.09,.09),(DRZWI[0]-L-.05)/2,.12,z,0,0,0,BELKA);daj('drewno',klocek(L+.05-DRZWI[1],.09,.09),(DRZWI[1]+L+.05)/2,.12,z,0,0,0,BELKA)}daj('drewno',klocek(2*L+.24,.08,.09),0,OK-.02,z,0,0,0,BELKA)}
  for(const x of [-L,L])daj('drewno',klocek(.09,.09,2*D),x,.12,0,0,0,0,BELKA);
  for(const x of [-L,PRZEGR,L])for(const z of [-D,D])daj('drewno',klocek(.085,OK-.12,.085),x,(OK+.12)/2,z,0,0,0,BELKA);
  daj('drewno',klocek(2*L+.36,.09,.07),0,KAL-.05,0,0,0,0,BELKA);
  // domek na gniazda: deski na zakład, od dołu do góry
  const na=(x1,x2,z,h1,h2,ob)=>{const n=Math.round((h2-h1)/.125),a=x2-x1;for(let i=0;i<n;i++)daj('drewno',decha(a,.018,.145),(x1+x2)/2,h1+(i+.5)*(h2-h1)/n,z,ob,PI/2-.09,0,odc(DESKA))};
  na(-L,PRZEGR,D+.012,.16,OK-.05,0);na(-L,PRZEGR,-D-.012,.16,OK-.05,PI);
  for(const x of [-L,PRZEGR]){const n=9;for(let i=0;i<n;i++){const z=-D+(i+.5)*2*D/n,h=dach(z)-.10,wej=x===PRZEGR&&abs(z-.14)<.17;daj('drewno',decha(h-(wej?.62:.14),.02,2*D/n-.005),x,(h+(wej?.62:.14))/2,z,0,0,PI/2,odc(DESKA))}}
  // okienko z żaluzją i zawias klapy do sprzątania
  w(macierz(-.88,.78,D+.035),()=>{daj('drewno',klocek(.46,.34,.012),0,0,-.012,0,0,0,0x2c2219);for(let i=0;i<5;i++)daj('drewno',klocek(.42,.016,.055),0,-.12+i*.06,.008,0,.62,0,odc(LISTWA));for(const e of [-1,1]){daj('drewno',klocek(.05,.42,.035),e*.235,0,.01,0,0,0,BELKA);daj('drewno',klocek(.52,.05,.035),0,e*.185,.012,0,0,0,BELKA)}});
  // szczyty nad klatką: jedna deska z okrągłym otworem wentylacyjnym
  {const s=new THREE.Shape([[-D-.04,OK+.02],[D+.04,OK+.02],[0,KAL-.02]].map(q=>new THREE.Vector2(...q))),o=new THREE.Path();o.absarc(0,OK+.17,.075,0,PI*2,true);s.holes.push(o);for(const [x,k] of [[L+.012,PI/2],[-L-.034,PI/2]])daj('drewno',new THREE.ExtrudeGeometry(s,{depth:.022,bevelEnabled:false,curveSegments:16}),x,0,0,k,0,0,odc(DESKA))}
  // klatka: pionowe listwy między dwiema poprzeczkami, każda trochę inna
  const listwy=(x1,z1,x2,z2,h1,h2)=>{const l=hypot(x2-x1,z2-z1),k=atan2(-(z2-z1),x2-x1),n=Math.round(l/.082);for(let i=0;i<n;i++){const t=(i+.5)/n;daj('drewno',klocek(.034,h2-h1+(r()-.5)*.014,.017),x1+(x2-x1)*t,(h1+h2)/2,z1+(z2-z1)*t,k,0,(r()-.5)*.012,odc(LISTWA,.22))}},
    poprz=(x1,z1,x2,z2,h)=>daj('drewno',klocek(hypot(x2-x1,z2-z1),.05,.024),(x1+x2)/2,h,(z1+z2)/2,atan2(-(z2-z1),x2-x1),0,0,odc(BELKA));
  listwy(PRZEGR+.05,-D-.02,L-.05,-D-.02,.14,OK-.04);poprz(PRZEGR,-D,L,-D,.62);
  listwy(L+.02,-D+.05,L+.02,D-.05,.14,OK-.02);poprz(L,-D,L,D,.62);
  listwy(PRZEGR+.05,D+.02,DRZWI[0]-.05,D+.02,.14,OK-.04);poprz(PRZEGR,D,DRZWI[0],D,.62);listwy(DRZWI[1]+.05,D+.02,L-.05,D+.02,.14,OK-.04);poprz(DRZWI[1],D,L,D,.62);
  for(const x of DRZWI)daj('drewno',klocek(.05,OK-.12,.06),x,(OK+.12)/2,D,0,0,0,BELKA);
  {const a=DRZWI[1]-DRZWI[0];daj('drewno',klocek(a,.05,.05),(DRZWI[0]+DRZWI[1])/2,.90,D,0,0,0,BELKA);listwy(DRZWI[0]+.03,D+.02,DRZWI[1]-.03,D+.02,.92,OK-.04);
    // drzwiczki odchylone na bok i podparte kamykiem
    w(macierz(DRZWI[1]+.01,0,D+.04,2.05),()=>{const b=a-.02;for(const h of [.20,.84])daj('drewno',klocek(b,.055,.024),-b/2,h,0,0,0,0,BELKA);for(const x of [-.025,-b+.025])daj('drewno',klocek(.05,.70,.024),x,.52,0,0,0,0,BELKA);const n=5;for(let i=0;i<n;i++)daj('drewno',klocek(.032,.64,.015),-.085-(b-.17)*i/(n-1),.52,.016,0,0,0,odc(LISTWA,.22));daj('drewno',klocek(hypot(b-.1,.58),.036,.014),-b/2,.52,-.018,0,0,.93,odc(BELKA));daj('zelazo',new THREE.TorusGeometry(.022,.005,6,14),-b+.03,.56,.03);daj('gladki',new THREE.IcosahedronGeometry(.07,1).scale(1.2,.7,1),-b+.06,.03,.07,0,0,0,0xb0a898);for(const h of [.26,.78])daj('kolor',klocek(.09,.05,.006),-.02,h,.016,0,0,0,0x5a3c26)})}
  // w środku: grzęda na dwóch wspornikach, słoma, koryto i miska
  daj('drewno',walec(.026,.028,L-PRZEGR-.02,9).rotateZ(PI/2),(L+PRZEGR)/2,.47,-.20,0,0,0,0xa8845c);for(const x of [.05,1.2])daj('drewno',klocek(.045,.40,.045),x,.26,-.20,0,0,0,BELKA);
  daj('kolor',klocek(2*L-.1,.03,2*D-.08),0,.045,0,0,0,0,0xcfae58);for(let i=0;i<90;i++)daj('kolor',walec(.0028,.0034,.12+r()*.10,4),PRZEGR+.05+r()*(L-PRZEGR-.1),.065+r()*.02,(r()-.5)*2*(D-.08),r()*6,PI/2-.05+(r()-.5)*.2,0,r()<.5?0xe2c470:0xc09a48);
  for(let i=0;i<22;i++)daj('kolor',walec(.0028,.0034,.12+r()*.08,4),(DRZWI[0]+DRZWI[1])/2+(r()-.5)*.5,.03,D+.08+r()*.3,r()*6,PI/2-.05,0,0xd8b860);
  w(macierz(1.12,.06,.26,.2),()=>{for(const e of [-1,1])daj('drewno',decha(.42,.016,.12),0,.07,e*.055,0,e*1.0,0,odc(DESKA));for(const e of [-1,1])daj('drewno',klocek(.02,.13,.20),e*.21,.065,0,0,0,0,BELKA);daj('kolor',klocek(.38,.02,.07),0,.075,0,0,0,0,0xd8b04a)});
  // gonty: rzędy zachodzą na siebie, każdy łupany osobno
  const H=KAL-OK,sp=atan2(H,D),dl=hypot(H,D)+.20,RZ=6,kr=dl/RZ;
  for(const e of [-1,1])w(macierz(0,KAL+.012,0,e>0?0:PI),()=>w(macierz(0,0,0,0,sp),()=>{daj('drewno',klocek(2*L+.30,.016,dl-.04),0,-.012,dl/2,0,0,0,BELKA);
    for(let j=RZ-1;j>=0;j--){let x=-L-.19-(j%2)*.06;while(x<L+.17){const s=.105+r()*.055,b=min(s,L+.19-x);if(b>.03)daj('drewno',decha(kr*1.45+(r()-.5)*.025,.013,b-.006),x+b/2,.012+(r()-.5)*.004,(j+.62)*kr,PI/2,0,.055+(r()-.5)*.02,odc(GONT,.34));x+=s}}}));
  daj('drewno',klocek(2*L+.40,.022,.13),0,KAL+.030,.05,0,sp,0,odc(GONT));daj('drewno',klocek(2*L+.40,.022,.13),0,KAL+.034,-.05,0,-sp,0,odc(GONT))}
/* którędy wchodzą kury i gdzie siadają na noc (w układzie zagrody) */
export const SCIEZKA=[[(DRZWI[0]+DRZWI[1])/2,0,D+.45],[(DRZWI[0]+DRZWI[1])/2,.05,D],[(DRZWI[0]+DRZWI[1])/2,.07,-.02]],GRZEDA=i=>[.16+i*.42,.505,-.20];
export const OPISY=[['el gallinero','kurnik',-.6,.75,D,.6,{duzy:1}],['la jaula','klatka',.55,.65,D,.45,{duzy:1}],['el listón','listwa',.0,.70,D+.02,.10],['la tejuela','gont',-.5,1.36,.40,.30],['el tejado','dach',.5,1.42,.30,.45],['la percha','grzęda dla kur',.85,.47,-.20,.14],['la paja','słoma',.68,.06,D+.2,.16],['la portezuela','drzwiczki',1.12,.52,D+.26,.24],['la persiana','żaluzja',-.88,.78,D+.05,.2]];
