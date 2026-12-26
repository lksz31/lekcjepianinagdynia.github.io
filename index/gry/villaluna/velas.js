/* Świece Luz (W TOKU, jeszcze niepodpięte w gra.js). Knoty wiszą na kiju na stojaku obok kotła; Luz bierze kij oburącz, zanurza knoty w wosku,
   podnosi, czeka, aż skapie, i odwiesza. Z każdym zanurzeniem świece są grubsze, wieczorem schną, a rano trafiają na stół do sprzedaży.
   Grubość wynika z godziny, więc każda osoba widzi to samo.
   Zakupy świec u Luz ok. 17:50 są już w grze (sesja A: charla.js, handel.js, gdy dz%3!==2) i mają zostać.
   ZOSTAŁO: zdjąć siedem stałych świec ze stojaka w obejscia.js (luz_), dopisać zajęcie „luz3” do ZAJECIA.luz i miejsce tutaj('luz3',.45,0,…),
   zapas S.velas (robi gospodarz: +6 rano, dom zużywa jedną na wieczór), zakupy sąsiadów u Luz ('luz+paco', 'luz+ines', 'luz+rosa', 'luz+pedro'
   w handel-dane.js i charla.js), RZECZY.vela i sprzedaż dla gracza (handel.js: START.luz, MOWI.luz), nagrania od N746, tematy, pochodzenie słów. */
import * as X from './silnik.js';
const {THREE,V,daj,walec,toczony,grupa,kl}=X,{sin,PI,max,min,floor}=Math;
export const ILE=6,ODSTEP=.105,RANO=9,KONIEC=17.4,ZANURZEN=14;
/* 0 – same knoty, 1 – gotowa świeca */
export const grubosc=h=>h<8.6?1:h<RANO?0:min(1,floor((h-RANO)/(KONIEC-RANO)*ZANURZEN+1)/ZANURZEN);
/* świeca maczana: wąska u góry, z kroplą na dole; środek układu w miejscu, gdzie knot wisi na kiju */
const swieca=(x,k)=>daj('kolor',toczony([[0,-.345],[.010,-.340],[.021,-.315],[.022,-.27],[.0205,-.16],[.0165,-.10],[.008,-.082],[0,-.080]],14),x,0,0,0,0,0,k);
export const kijZeSwiecami=()=>{const g=new THREE.Group(),kij=grupa(()=>{daj('drewno',walec(.011,.011,ILE*ODSTEP+.16,8).rotateZ(PI/2),0,0,0,0,0,0,0xb98a5a);for(let i=0;i<ILE;i++)daj('kolor',walec(.0016,.0016,.33,4),(i-(ILE-1)/2)*ODSTEP,-.165,0,0,0,0,0xd8ccb0)}),wosk=[];
  for(let i=0;i<ILE;i++){const q=grupa(()=>swieca(0,[0xf6ecd2,0xf3e2bc,0xf6ecd2,0xf0d9a4,0xf6ecd2,0xf3e2bc][i]));q.position.x=(i-(ILE-1)/2)*ODSTEP;g.add(q);wosk.push(q)}g.add(kij);
  g.grub=u=>{for(const q of wosk){q.visible=u>.02;q.scale.set(.22+.78*u,.93+.07*u,.22+.78*u)}};return g};
/* ruch: kij nad kotłem, w dół, chwila w wosku, w górę i skapywanie; c 0–1 w cyklu */
export const wysokosc=c=>{const s=(a,b)=>X.gl(kl((c-a)/(b-a),0,1));return .92-.27*s(.12,.32)+.27*s(.46,.70)};
