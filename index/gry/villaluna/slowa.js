/* Słowa do znalezienia na zdjęciach: części domów, drzew i mebli, niebo, ziemia pod nogami oraz drobne stworzenia,
   które widać dopiero z bliska. Każdy wpis: hiszpański, polski, miejsce, promień. */
import {THREE,V,rng,H,w,macierz,tu,daj,cele,klocek,walec,toczony,slowo,odDrogi,trawaTu,srodekKan,lustroRzeki,MORZE,PLAC,slonceU,ciala,uklad} from './silnik.js';
import {ziemia,ziemiaS,DRZEWA,CIOCIA} from './swiat.js';
import {GAT,nowy} from './especies.js';import {plat} from './gleba.js';import {mieszka,rusza,wzory,blotka} from './robaczki.js';
/* słowa w bieżącym układzie: [es, pl, x, y, z, r]; o – dodatkowe cechy (np. drobne: rzecz wielkości owada) */
export const sl=(l,o)=>{for(const [es,pl,x,y,z,r] of l){slowo(es,pl,x,y,z,r);if(o)Object.assign(cele.at(-1),o)}};

/* ---------- części, które budowniczowie dopinają do swoich rzeczy ---------- */
export const CZ={
 dom(o){const f=o.gl/2,dx=o.dx||0,b=o.sz/2;sl([['la puerta','drzwi',dx,1.2,f,.8],['la aldaba','kołatka',dx+(o.izba?0:.32),o.izba?1.46:1.12,f+.1,.1],...(o.izba?[['la manilla','klamka',dx+.44,1.04,f+.06,.09],...(!o.zamek?[]:[['la cerradura','zamek',dx+.467,.84,f+.03,.08]])]:[]),['el clavo','gwóźdź',dx-.42,.88,f+.08,.05],['el escalón','stopień',dx,.12,f+.35,.35],['el arco','łuk',dx,2.55,f+.1,.4],['el farol','latarenka',dx+1.25,2.3,f+.35,.18],
   ['la pared','ściana',b*.55,1.1,f,.8],['la esquina','róg',b,1.7,f,.4],['el zócalo','cokół',-b+.8,.4,f,.35],['la fachada','fasada',0,o.wy*.62,f,1.5],['la viga','belka',b*.5,o.wy+.06,f+.4,.28],['la teja','dachówka',-b*.5,o.wy+.75,f*.55,.28],['el tejado','dach',0,o.wy+1.3,f*.35,1.4],['la casa','dom',0,o.wy*.5,0,3]]);
  for(const [X,Y,q] of o.okna){const kw=q&&'kwiaty' in q?q.kwiaty:o.kwiaty,n=o.nisko&&Y<3?.52:0;sl([['la ventana','okno',X,Y,f,.8],['el cristal','szyba',X+.2,Y+.3,f,.22],['la contraventana','okiennica',X-.75,Y,f+.1,.34],['el alféizar','parapet',X+.4,Y-.73,f+.18,.22],['el marco','rama',X,Y+.76,f+.08,.22]]);if(kw)sl([['la maceta','doniczka',X+.3,Y-.55-n,f+.2,.13],['el geranio','pelargonia',X-.3,Y-.36-n,f+.2,.18]])}
  if(o.balkon){const [X,Y]=o.balkon;sl([['el balcón','balkon',X,Y+.5,f+.6,1],['la barandilla','balustrada',X+.5,Y+.95,f+.92,.35]])}
  if(o.pnacze){const [X,,Hh]=o.pnacze;sl([['la enredadera','pnącze',X,Hh*.6,f+.25,.8],['el pétalo','płatek',X+.15,Hh*.45,f+.32,.05]])}},
 chata(X,Z,etap){if(etap>=2)sl([['la esquina','róg',X,1.7,Z,.4],['el zócalo','cokół',X*.6,.34,Z+.16,.35]]);if(etap>=3)sl([['el umbral','próg',0,.24,Z,.4],['la bisagra','zawias',-.55,1.9,Z+.2,.08]]);if(etap>=4)sl([['la contraventana','okiennica',3.55,1.8,Z+.2,.34],['el cristal','szyba',2.7,2.05,Z,.25]]);if(etap>=5)sl([['la teja','dachówka',-2,4.2,Z*.6,.3]])},
 wChacie(X,Z,etap,g){sl([['el azulejo','kafelek',1.6,.24,1.2,.22],['la esquina','róg',-X+.2,1.4,Z-.2,.35],...(etap>=5?[['la viga','belka',0,3.15,.4,.25],['el techo','sufit',-1.5,4.4,.6,.7]]:[]),...(etap>=4?[['la ventana','okno',2.2,1.8,-Z,.65],['el cristal','szyba',-2.4,2.1,-Z,.22]]:[]),...(etap>=6?[['el ladrillo','cegła',X-.55,.9,-2.45,.14],['la ceniza','popiół',X-.45,.26,-1.45,.14],['la leña','drewno na opał',X-.5,.36,-1.8,.18],['la repisa','gzyms kominka',X-.5,1.76,-1.4,.22]]:[])],{wn:g})},
 latarnia(){sl([['la farola','latarnia uliczna',0,2.4,0,.7],['el poste','słupek',0,1.2,0,.2],['el hierro','żelazo',0,.3,0,.16]])},
 pomarancza(){sl([['el naranjo','drzewko pomarańczowe',0,2.6,0,1.3],['la naranja','pomarańcza',.9,2.5,.9,.14],['la hoja','liść',-.7,2.9,.9,.12],['el tronco','pień',0,.8,0,.28],['la rama','gałąź',.15,1.6,.1,.25]])},
 oliwka(){sl([['el olivo','drzewo oliwne',0,2.6,0,1.8],['el tronco','pień',0,.7,0,.35],['la corteza','kora',.2,1.0,.2,.14],['la rama','gałąź',.3,1.8,.2,.3]])},
 cyprys(h){sl([['el ciprés','cyprys',0,h*.5,0,1.3],['la punta','czubek',0,h*.94,0,.4]])},
 donica(){sl([['la maceta','doniczka',0,.2,0,.2],['el geranio','pelargonia',0,.55,0,.22]])},
 lawka(){sl([['el banco','ławka',0,.6,0,.9],['el respaldo','oparcie',.4,.78,-.3,.25],['la tabla','deska',-.5,.48,.1,.18],['el tornillo','śruba',.78,.47,.2,.04]])},
 beczka(){sl([['el barril','beczka',0,.45,0,.42],['el aro','obręcz',0,.7,.31,.12],['la tapa','wieko',0,.85,0,.2]])},
 skrzynka(){sl([['la caja','skrzynka',0,.1,.2,.26]])},
 kamien(s){sl([['la piedra','kamień',0,s*.3,0,s*.8],['la grieta','pęknięcie',s*.3,s*.4,s*.6,s*.22]])},
 slonecznik(){sl([['el girasol','słonecznik',0,0,.1,.3],['el pétalo','płatek',.16,.1,.05,.06],['la semilla','nasiono',0,0,.06,.07]])},
 szyld(){sl([['el letrero','szyld',0,0,.05,.6],['la letra','litera',-.25,.02,.06,.1]])}
};
/* meble: dodatkowe części dopisywane do tablicy mebli */
export const CZ_MEBLI={
 mesa:[['la pata de la mesa','noga stołu',.66,.35,.33,.18],['la tabla','deska',.3,.79,0,.22]],
 silla:[['el respaldo','oparcie',0,.78,-.19,.18],['el asiento','siedzisko',0,.49,0,.16]],
 cama:[['la manta','koc',.2,.66,.45,.32],['la sábana','prześcieradło',.2,.62,-.32,.16],['el colchón','materac',.44,.48,-.45,.12]],
 estanteria:[['el libro','książka',-.32,1.2,.05,.15],['el estante','półka',.3,.98,.1,.18],['el lomo','grzbiet książki',-.1,.76,.08,.06]],
 alfombra:[['el círculo','koło',0,.03,0,.28],['el borde','brzeg',1,.03,0,.15]],
 reloj:[['la aguja','wskazówka',.02,1.5,.17,.05],['el péndulo','wahadło',0,.78,.15,.1],['la hora','godzina',-.02,1.44,.15,.13]],
 florero:[['la flor','kwiat',.1,.62,0,.09],['el tallo','łodyga',0,.45,0,.06]],
 baul:[['la cerradura','zamek (na klucz)',0,.4,.3,.07],['la tapa','wieko',.2,.62,0,.2]],
 espejo:[['el marco','rama',-.3,1.1,.05,.1],['el reflejo','odbicie',.08,1.1,.06,.18]]
};
/* stół i kuchnia cioci Rosy */
export function uCioci(){w(macierz(CIOCIA.x,CIOCIA.y+.22,CIOCIA.z,CIOCIA.ry),()=>{const o={wn:'rosa'};
  w(macierz(-.6,0,.1),()=>sl([['el mantel','obrus',.62,.815,0,.2],['la manzana','jabłko',-.95,.89,.09,.06],['la naranja','pomarańcza',-1.0,.89,-.03,.06],['el limón','cytryna',-.92,.92,-.09,.05],['el zumo','sok',-.42,.85,.30,.05],['la miga','okruch',.06,.83,.06,.03],['la corteza del pan','skórka chleba',-.2,.93,.03,.06],['la tabla de cortar','deska do krojenia',.12,.83,.05,.08],['el asa','ucho dzbanka',.47,.93,-.03,.05],['el borde','brzeg',.95,1.0,.18,.05],['la pata de la mesa','noga stołu',1.1,.4,.45,.18]],o));
  w(macierz(-3.95,0,-1.6,Math.PI/2),()=>sl([['el horno','piekarnik',-.6,.42,.37,.2],['la encimera','blat kuchenny',.3,.93,.1,.25],['el estante','półka',.3,1.92,-.1,.25],['el tarro','słoik',-.2,2.05,-.18,.1],['la salsa','sos',-.6,1.05,0,.1]],o));
  sl([['la vela','świeca',4.05,.76,1.62,.07],['la llama','płomień',4.05,.83,1.62,.03],['la cera','wosk',4.05,.68,1.62,.04],['el mar pintado','namalowane morze',-3.1,1.76,-3.26,.14],['la sombra','cień',1.4,.24,.9,.4]],o)})}
/* pojedyncze rzeczy we wsi i w okolicy */
export function drobiazgi(){
  sl([['la plaza','rynek',3,.1,5,3],['el adoquín','kostka brukowa',2.2,.06,6.2,.16],['el adoquín','kostka brukowa',-4.2,.06,3.4,.16],['el adoquín','kostka brukowa',4,.06,-6,.16],['el chorro','strumień wody',.75,1.35,.2,.25],['la gota','kropla',.9,1.0,.35,.05],['el reflejo','odbicie',1.3,.6,-.9,.25],['el borde','brzeg',2.1,.68,.4,.2],['el muro','murek',-3.95,.6,-22,.8],['la terraza','taras',0,.1,-28,1.6]]);
  w(macierz(-13.5,0,-17.5,.7),()=>sl([['la torre','wieża',0,5,2,2.6],['la veleta','wiatrowskaz',0,17,0,.5],['el nudo','węzeł',1.35,1.22,2.2,.08],['la hora','godzina',0,8.3,2.05,.45],['el ladrillo','cegła',-1.2,.6,2.1,.25],['el arco','łuk',0,12.3,1.8,.6]]));
}
/* ---------- drobne stworzenia i znaleziska ---------- */
const kk=(r,a,b,c,x,y,z,k,m='kolor')=>daj(m,new THREE.SphereGeometry(r,10,7).scale(a,b,c),x,y,z,0,0,0,k);
/* pręcik od punktu do punktu */
const pat=(x,y,z,X,Y,Z,r,k)=>{const d=new THREE.Vector3(X-x,Y-y,Z-z),l=d.length(),g=walec(r*.8,r,l,5);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));daj('kolor',g,(x+X)/2,(y+Y)/2,(z+Z)/2,0,0,0,k)};
const nog=(n,x,z,dz,dl,k,kat=1.05)=>{for(const q of [-1,1])for(let i=0;i<n;i++)daj('kolor',walec(.0028,.0022,dl,4),q*(x+dl*.30),dl*.24,z+i*dz,(i-(n-1)/2)*-.35*q,0,q*kat,k)};
const czulki=(z,y,k,dl=.035)=>{for(const q of [-1,1])daj('kolor',walec(.0016,.0016,dl,4),q*.012,y+dl*.35,z+dl*.35,0,.9,q*.35,k)};
const wezyk=(k,r,n,fala,dl,k2)=>{for(let i=0;i<n;i++){const t=i/(n-1);kk(r*(i&&i<n-1?1:.8),1,1,1.25,Math.sin(t*fala)*dl*.16,r*.9,(t-.5)*dl,i%4===0&&k2?k2:k)}};
export const STWOR={
 escarabajo:['el escarabajo','żuk',.075,()=>{kk(.036,1,.72,1.35,0,.030,0,0x16382e,'metal');kk(.022,1.1,.8,.8,0,.026,.052,0x0f2620,'metal');daj('kolor',klocek(.002,.004,.085),0,.056,-.004,0,0,0,0x081512);nog(3,.026,-.026,.028,.05,0x101614);czulki(.062,.028,0x101614,.026)}],
 mariquita:['la mariquita','biedronka',.05,()=>{kk(.026,1,.78,1.1,0,.022,0,0xd3210f,'gladki');kk(.013,1,.8,.8,0,.018,.027,0x151213);for(const [x,z] of [[.012,.008],[-.012,.008],[.014,-.011],[-.014,-.011],[0,-.002]])kk(.0052,1,.5,1,x,.040-Math.abs(x)*.35,z,0x151213);nog(3,.016,-.012,.013,.022,0x151213)}],
 lombriz:['la lombriz','dżdżownica',.10,()=>wezyk(0xb9685c,.011,16,8,.22,0xd08a78)],
 gusano:['el gusano','robak',.07,()=>wezyk(0xe6d3a6,.012,9,4,.10,0xc9b080)],
 oruga:['la oruga','gąsienica',.08,()=>{for(let i=0;i<8;i++)kk(.016,1,1,1,Math.sin(i*.8)*.012,.017+Math.max(0,Math.sin(i*1.05))*.014,-.055+i*.017,i%2?0x7ab33a:0x5c9428);kk(.017,1,1,1,Math.sin(6.4)*.012,.022,.088,0xc8602a);czulki(.095,.030,0x2b2018,.018);nog(6,.010,-.04,.018,.018,0x3a2a18)}],
 caracol:['el caracol','ślimak',.08,()=>{kk(.020,.8,.55,3,0,.012,.01,0xb9a184);const t=new THREE.TorusGeometry(.020,.015,8,18);daj('kolor',t,0,.045,-.012,Math.PI/2,0,0,0x9c6a3a);kk(.030,.55,1,1,0,.045,-.012,0xc08a50);for(const q of [-1,1]){daj('kolor',walec(.002,.0026,.03,5),q*.008,.034,.062,0,.3,q*.2,0xb9a184);kk(.0035,1,1,1,q*.011,.050,.066,0x2b2018)}}],
 babosa:['la babosa','ślimak bez skorupy',.07,()=>{kk(.017,1,.75,3.2,0,.013,0,0x7a5a3c);for(const q of [-1,1])daj('kolor',walec(.0018,.0024,.024,5),q*.007,.030,.046,0,.3,q*.2,0x7a5a3c)}],
 arana:['la araña','pająk',.06,()=>{kk(.020,1,.85,1.2,0,.026,-.018,0x2b2220);kk(.012,1,.8,1,0,.022,.012,0x3a2c28);nog(4,.010,-.014,.011,.062,0x2b2220,1.25)}],
 saltamontes:['el saltamontes','konik polny',.09,()=>{kk(.014,.85,1,3.2,0,.034,0,0x86a83a);kk(.014,.9,1.15,.9,0,.040,.045,0x86a83a);for(const q of [-1,1]){daj('kolor',walec(.004,.006,.075,5),q*.020,.044,-.030,0,-.7,q*.15,0x6d8c2c);daj('kolor',walec(.0024,.0024,.075,5),q*.024,.030,-.060,0,.55,q*.1,0x6d8c2c);kk(.0038,1,1,1,q*.011,.048,.052,0x1c1512)}nog(2,.010,.008,.022,.036,0x6d8c2c);czulki(.055,.046,0x6d8c2c,.05)}],
 grillo:['el grillo','świerszcz',.07,()=>{kk(.015,1,.85,2.2,0,.022,0,0x2f2119);for(const q of [-1,1])daj('kolor',walec(.004,.005,.05,5),q*.018,.030,-.022,0,-.7,q*.15,0x3d2b20);nog(2,.012,0,.02,.03,0x2f2119);czulki(.03,.026,0x2f2119,.055)}],
 mosca:['la mosca','mucha',.045,()=>{kk(.010,1,.9,1.5,0,.016,0,0x24282c,'metal');kk(.007,1.3,1,.9,0,.017,.017,0x7a241c);for(const q of [-1,1])daj('szklo',new THREE.SphereGeometry(.016,8,5).scale(.45,.06,1),q*.010,.024,-.008,q*.35,0,0,0xdfe8ee);nog(3,.006,-.006,.007,.018,0x24282c)}],
 avispa:['la avispa','osa',.06,()=>{for(let i=0;i<5;i++)kk(.011-Math.abs(i-1.5)*.0018,1,1,.55,0,.028,-.034+i*.009,i%2?0x1b1613:0xf2b81c);kk(.010,1,1,1,0,.030,.018,0x1b1613);kk(.0085,1,1,.9,0,.030,.034,0xf2b81c);for(const q of [-1,1])daj('szklo',new THREE.SphereGeometry(.026,8,5).scale(.32,.05,1),q*.018,.038,-.004,q*.7,0,0,0xe8eef0);nog(3,.006,.006,.008,.026,0x1b1613)}],
 mariposa:['la mariposa','motyl',.10,()=>{kk(.007,.8,.8,4,0,.05,0,0x2b2018);for(const q of [-1,1]){daj('kolor',new THREE.SphereGeometry(.05,12,6).scale(.85,.03,.75),q*.038,.070,.018,0,0,q*.75,0xf07a1c);daj('kolor',new THREE.SphereGeometry(.036,12,6).scale(.8,.03,.85),q*.030,.063,-.030,0,0,q*.75,0xf6c23c);kk(.008,1,.3,1,q*.055,.090,.026,0xfaf3e2)}czulki(.026,.054,0x2b2018,.03)}],
 libelula:['la libélula','ważka',.11,()=>{for(let i=0;i<9;i++)kk(.0068,1,1,1.4,0,.06,-.09+i*.014,i%2?0x2f8fa8:0x1f6f8c);kk(.013,1,1,1.2,0,.062,.040,0x1f6f8c);kk(.011,1.4,1,.9,0,.064,.060,0x3aa06a);for(const q of [-1,1])for(const z of [.018,.044])daj('szklo',new THREE.SphereGeometry(.06,10,5).scale(1,.02,.16),q*.062,.072,z,q*.12,0,0,0xe2f2f6);nog(3,.006,.03,.008,.03,0x20303a)}],
 ciempies:['el ciempiés','wij',.10,()=>{for(let i=0;i<15;i++){const x=Math.sin(i*.55)*.018,z=-.09+i*.0125;kk(.0088,1.2,.7,1,x,.012,z,i%2?0x8a4320:0x6d3216);for(const q of [-1,1])daj('kolor',walec(.0014,.0012,.022,4),x+q*.016,.009,z,0,0,q*1.2,0xc08a50)}czulki(.09,.012,0x6d3216,.03)}],
 grilloCueva:['el grillo de cueva','świerszcz jaskiniowy',.13,()=>{for(let i=0;i<6;i++)kk(.017-Math.abs(i-2.4)*.0022,1,1,.8,0,.040+Math.sin(i*.62)*.014,-.034+i*.014,i%2?0xd9b98c:0xb8916a);kk(.012,.95,1.1,1,0,.040,.056,0xc9a478);for(const q of [-1,1]){kk(.0022,1,1,1,q*.009,.044,.063,0x2b1c14);pat(q*.012,.036,-.020,q*.040,.092,-.055,.0046,0xc09a6c);pat(q*.040,.092,-.055,q*.052,.004,-.125,.0024,0xb08a5e);pat(q*.052,.004,-.125,q*.058,.003,-.160,.0018,0xb08a5e);let A=[q*.006,.048,.066];for(let j=1;j<9;j++){const t=j/8,B=[q*(.006+.085*t),.048+.055*Math.sin(t*2.6),.066+.17*t];pat(...A,...B,.0013,0x9a7a56);A=B}for(const z of [.012,.034]){pat(q*.012,.034,z,q*.050,.058,z+.012,.0026,0xc09a6c);pat(q*.050,.058,z+.012,q*.086,.002,z+.026,.0017,0xb08a5e)}}}],
 escarabajoCiego:['el escarabajo ciego','chrząszcz jaskiniowy bez oczu',.09,()=>{kk(.030,.95,.85,1.25,0,.034,-.018,0xc8762e,'gladki');kk(.012,.9,.8,1.2,0,.028,.026,0xb5642a,'gladki');kk(.010,.9,.8,1.5,0,.026,.050,0xb5642a,'gladki');daj('kolor',klocek(.0016,.003,.060),0,.059,-.018,0,0,0,0x7a3c18);nog(3,.014,.004,.018,.062,0xb5642a,1.12);czulki(.060,.026,0xa85a26,.075)}],
 opilion:['el opilión','kosarz',.16,()=>{kk(.017,1,.8,1.25,0,.062,0,0x6a4a34);for(const q of [-1,1]){kk(.0022,1,1,1,q*.005,.078,.008,0x15100c);for(let i=0;i<4;i++){const a=q*(1.05+(i-1.5)*.46)+(q<0?0:0),x=Math.sin(a),z=Math.cos(a)*(1.0),K=(r1,y1,r2,y2,g)=>{const l=Math.hypot(r2-r1,y2-y1),m=(r1+r2)/2;w(macierz(x*m,(y1+y2)/2,z*m,Math.atan2(x,z)),()=>daj('kolor',walec(g,g*1.2,l,4),0,0,0,0,Math.atan2(r2-r1,y2-y1),0,0x4a3426))};K(.014,.062,.068,.112,.0018);K(.068,.112,.128,.052,.0013);K(.128,.052,.150,.002,.0010)}}}],
 pseudoescorpion:['el pseudoescorpión','zaleszczotek',.08,()=>{for(let i=0;i<5;i++)kk(.017-Math.abs(i-1.6)*.0022,1.1,.55,.6,0,.016,-.034+i*.011,i%2?0xd0905a:0xb8743e);kk(.012,1,.6,1,0,.016,.022,0xa85e30);for(const q of [-1,1]){daj('kolor',walec(.0035,.003,.040,5),q*.026,.020,.036,q*.75,1.45,0,0xb8743e);daj('kolor',walec(.0032,.0035,.032,5),q*.040,.022,.062,-q*.15,1.45,0,0xb8743e);kk(.0085,.8,.7,1.6,q*.037,.022,.084,0xc8663a);for(const e of [-1,1])daj('kolor',new THREE.ConeGeometry(.0026,.024,5),q*.037+e*.004,.022,.106,e*.12,PI2,0,0x8c3e22)}nog(4,.008,-.012,.011,.030,0xd8a878,1.15)}],
 ciempiesBlanco:['el ciempiés blanco','biały wij jaskiniowy',.12,()=>{for(let i=0;i<17;i++){const x=Math.sin(i*.42)*.026,z=-.10+i*.0125;kk(.0085,1.1,.75,1,x,.018,z,i%2?0xf2ead8:0xddd0b8);for(const q of [-1,1])daj('kolor',walec(.0011,.0011,.036+.010*Math.sin(i*.19),4),x+q*.024,.014,z,q*(i-8)*.05,0,q*1.12,0xe9dcc4)}czulki(.104,.018,0xe0d2ba,.06)}],
 rana:['la rana','żaba',.13,()=>{kk(.050,1,.75,1.2,0,.045,0,0x5f9a34);kk(.040,1.1,.75,1,0,.068,.045,0x6cab3c);for(const q of [-1,1]){kk(.013,1,1,1,q*.026,.098,.050,0xe8c23a);kk(.0065,1,1,1,q*.029,.100,.061,0x171310);kk(.030,.6,.7,1.3,q*.048,.030,-.024,0x4f8429);kk(.012,1,.4,1.9,q*.056,.008,.045,0x5f9a34)}kk(.032,1.1,.6,.8,0,.040,.052,0xe6e2b0)}],
 lagartija:['la lagartija','jaszczurka',.14,()=>{for(let i=0;i<14;i++){const t=i/13;kk(.021*(1-Math.pow(Math.abs(t-.62)*1.35,2))+.003,1,.6,1.2,Math.sin(t*5)*.018*(1-t),.016,-.16+t*.25,i%3?0x7f8a45:0x5b6631)}kk(.019,1,.65,1.45,0,.020,.108,0x7f8a45);for(const q of [-1,1]){kk(.0035,1,1,1,q*.014,.029,.115,0x15120e);for(const z of [-.01,.06])daj('kolor',walec(.004,.003,.045,5),q*.030,.012,z,0,.3,q*1.25,0x6d783a)}}],
 raton:['el ratón','mysz',.12,()=>{kk(.036,1,.95,1.45,0,.036,0,0x9a8f86);kk(.024,.95,.95,1.25,0,.044,.055,0x9a8f86);for(const q of [-1,1]){kk(.015,1,1,.35,q*.020,.070,.046,0xd9a79c);kk(.004,1,1,1,q*.013,.050,.075,0x15120e)}kk(.0045,1,1,1,0,.043,.086,0xd98a80);for(let i=0;i<9;i++)kk(.0042-i*.0003,1,1,2,Math.sin(i*.6)*.02,.010,-.058-i*.013,0xd9a79c)}],
 cangrejo:['el cangrejo','krab',.13,()=>{kk(.050,1.35,.55,1,0,.040,0,0xd0522a,'gladki');for(const q of [-1,1]){daj('kolor',walec(.006,.008,.06,6),q*.075,.045,.035,q*.4,.9,q*.6,0xc0461f);kk(.021,.9,.6,1.4,q*.085,.050,.075,0xd0522a);daj('kolor',walec(.003,.003,.026,5),q*.018,.070,.040,0,.2,0,0xc0461f);kk(.006,1,1,1,q*.018,.084,.043,0x15120e)}nog(4,.052,-.032,.02,.055,0xc0461f,1.15)}],
 estrella:['la estrella de mar','rozgwiazda',.12,()=>{for(let i=0;i<5;i++){const a=i*1.2566;for(let j=0;j<6;j++)kk(.020-j*.0026,1,.6,1,Math.sin(a)*j*.017,.012,Math.cos(a)*j*.017,j%2?0xe0803a:0xc9602a)}}],
 seta:['la seta','grzyb',.11,()=>{for(const [x,z,s] of [[0,0,1],[.07,.03,.62],[-.05,.05,.5]]){daj('kolor',walec(.014*s,.020*s,.08*s,10),x,.04*s,z,0,0,0,0xf0e6d2);daj('kolor',new THREE.SphereGeometry(.048*s,14,8,0,6.283,0,1.6).scale(1,.75,1),x,.072*s,z,0,0,0,0xa8562c);for(let i=0;i<5;i++)kk(.006*s,1,.5,1,x+Math.sin(i*1.9)*.026*s,.103*s-i*.0016,z+Math.cos(i*1.9)*.026*s,0xf6ead2)}}],
 bellota:['la bellota','żołądź',.06,()=>{for(const [x,z,k] of [[0,0,.4],[.06,.02,2]])w(macierz(x,.018,z,k,1.35),()=>{kk(.017,1,1.45,1,0,0,0,0xb07a34,'gladki');daj('kolor',new THREE.SphereGeometry(.0195,10,6,0,6.283,0,1.4),0,.008,0,0,0,0,0x6d4a2a);daj('kolor',walec(.002,.0026,.014,5),0,.032,0,0,0,0,0x6d4a2a)})}],
 pina:['la piña','szyszka',.08,()=>{for(let j=0;j<6;j++)for(let i=0;i<7;i++){const a=i*.8976+j*.45,r=.026*Math.sin((j+1.2)/7*Math.PI);kk(.012,1,.5,1,Math.cos(a)*r,.022+Math.sin(a)*r,-.038+j*.015,j%2?0x8a5a34:0x74482a)}}],
 hoja:['la hoja seca','suchy liść',.09,()=>{for(const [x,z,k,c] of [[0,0,.3,0xc8752a],[.09,.05,1.9,0xb08a3a],[-.07,.07,4,0x9c5a2a]]){const g=new THREE.SphereGeometry(.045,10,6).scale(.6,.05,1.15);daj('kolor',g,x,.010,z,k,.12,.1,c);daj('kolor',walec(.0014,.0014,.05,4),x-Math.sin(k)*.055,.010,z-Math.cos(k)*.055,k,1.5,0,0x7a4a24)}}],
 ramita:['la ramita','gałązka',.10,()=>{daj('kora',walec(.005,.007,.24,6),0,.010,0,.4,1.57,0,0x8a6a48);daj('kora',walec(.003,.004,.09,5),.04,.014,.05,1.2,1.5,0,0x8a6a48)}],
 pluma:['la pluma','pióro',.09,()=>{daj('kolor',new THREE.SphereGeometry(.075,12,6).scale(.24,.04,1),0,.012,0,.5,.05,.1,0xf2efe8);daj('kolor',walec(.0016,.0022,.19,5),-.008,.014,-.02,.5,1.55,0,0xcfc4ae)}],
 huella:['la huella','ślad',.13,()=>{for(let i=0;i<4;i++)w(macierz((i%2?.10:-.10),0,-.3+i*.2),()=>{kk(.040,1,.12,1.15,0,.006,0,0x4a3220);for(let j=-1;j<2;j++)kk(.015,1,.15,1,j*.030,.006,.056-Math.abs(j)*.012,0x4a3220)})}],
 moneda:['la moneda','moneta',.05,()=>{daj('metal',walec(.020,.020,.004,20),0,.008,0,0,.1,.08,0xd9a83a)}],
 boton:['el botón','guzik',.045,()=>{daj('gladki',walec(.017,.017,.005,18),0,.007,0,0,.08,0,0x2f6a9a);for(const [x,z] of [[.005,.005],[-.005,.005],[.005,-.005],[-.005,-.005]])daj('kolor',walec(.0022,.0022,.002,6),x,.010,z,0,0,0,0x14263a)}],
 telarana:['la telaraña','pajęczyna',.22,()=>{const L=(a,b,c,d)=>{const l=Math.hypot(c-a,d-b);daj('kolor',walec(.0014,.0014,l,3),(a+c)/2,(b+d)/2,0,0,0,Math.atan2(-(c-a),d-b),0xf4f4f0)};for(let i=0;i<9;i++){const a=i*.698;L(0,0,Math.cos(a)*.21,Math.sin(a)*.21);for(let j=1;j<6;j++){const r=j*.038;L(Math.cos(a)*r,Math.sin(a)*r,Math.cos(a+.698)*r,Math.sin(a+.698)*r)}}}],
 nido:['el nido','gniazdo',.18,()=>{const r=rng(9);for(let i=0;i<46;i++){const a=r()*6.283,h=r();daj('kora',walec(.004,.005,.13,4),Math.cos(a)*(.085+h*.02),.03+h*.06,Math.sin(a)*(.085+h*.02),-a,1.5+(r()-.5)*.5,0,r()<.5?0x9a7a50:0x7a5c3a)}for(const [x,z] of [[0,.025],[.028,-.02],[-.03,-.015]])kk(.022,.85,1,.85,x,.065,z,0x9fc7d4,'gladki')}]
};
const PI2=Math.PI/2;
const DROBNE={drobne:1,dal:9};
/* postaw stworzenie: x, y, z, obrót, wielkość; po – pochylenie (np. na ścianie albo pniu) */
export function postaw(n,x,y,z,ry=0,s=1,po=0){const [es,pl,r,f]=STWOR[n],zywe=rusza(n);w(macierz(x,y,z,ry,po,0,s),()=>{if(!zywe)f();sl([[es,pl,0,r*.4,0,r]],n==='telarana'?{...DROBNE,duch:1}:n==='arana'||n==='opilion'?{...DROBNE,cienkie:1}:DROBNE)});if(zywe){const p=V(x,y,z).applyMatrix4(tu());mieszka(n,macierz(x,y,z,ry,po,0,s),cele.at(-1),!po&&Math.abs(p.y-ziemia(p.x,p.z))<.09)}}
wzory(STWOR);
const zie=(n,x,z,ry,s)=>postaw(n,x,ziemia(x,z)+.012,z,ry,s);
/* błotko: płat z własną rzeźbą i kałużą (gleba.js), a w nim dżdżownice i ślady */
const bloto=(x,z,r,n)=>{const q=plat({x,z,a:r*1.18,b:r*.98,ry:n*1.3,rodz:'bloto',nr:n+1,oczko:.34+.05*(n%3),ox:n%2?.18:-.14,oz:n%3?.12:-.16});
  ['lombriz','escarabajo','gusano','huella','babosa'].forEach((g,i)=>{const [X,Z]=q.pkt(.62+.16*(i%2));postaw(g,X,q.na(X,Z)+.004,Z,q.r()*6.283)});return q};
export const BLOTA=[],GRZYBY=[];
export function stworzenia(){
  const r=rng(4142);
  // błotka przy studni, bramie pola, na polnych drogach i nad rzeką
  for(const [x,z,R] of [[-12.4,64.4,.95],[-30.2,58.2,1],[-6.6,33.5,.8],[-38,33.5,.85],[7.6,33,.8],[-67.5,77.5,.95]]){for(let i=0;i<36;i++)r();BLOTA.push([x,z,R,bloto(x,z,R,BLOTA.length).na])}blotka(BLOTA);
  // mrówki żyją tylko przy mrowiskach (insectos.js); rynek: jaszczurka na murku, żaba na fontannie, pająk na targu, mysz za beczką
  postaw('lagartija',-3.95,.985,-19.4,.3);postaw('lagartija',3.95,.985,-26.3,2.8);postaw('rana',1.42,.725,1.52,.9,.95);postaw('raton',-8.2,ziemia(-8.2,12.4)+.02,12.4,2.4);postaw('raton',13.8,ziemia(13.8,7.9)+.02,7.9,4);
  postaw('pluma',2.9,.045,8.4,1);postaw('moneda',-1.9,.05,4.4);postaw('boton',5.1,.05,-1.8,1);postaw('mosca',-5.2,.05,7.2,2);postaw('caracol',-3.96,.985,-16.15,.2,1,0);postaw('grillo',9.2,.045,-3.4,2);postaw('mariquita',-3.95,1.0,-24.1,1);
  w(macierz(-6.6,H(-6.6,9.6),9.6,2.5),()=>{/* w kącie między słupkiem, krokwią i zastrzałem daszku (markiza.js) */postaw('telarana',1.30,2.418,-.481,Math.PI/2,.90);postaw('arana',1.312,2.39,-.44,Math.PI/2,.9,1.4);sl([['la verdura','warzywa',-.1,.85,.7,.4],['la raya','pasek',-.4,2.46,.5,.14]])});
  // pajęczyna pod belką i ćma u cioci
  // drzewa w lesie i na łąkach: gniazda, grzyby, żołędzie, szyszki, robaki na korze
  const przyDrodze=DRZEWA.filter(d=>!nowy(d)&&odDrogi(d.x0,d.z0,1)<13).slice(0,70);przyDrodze.forEach((d,i)=>{const a=r()*6.283,q=.55*d.s+.22,X=d.x+Math.cos(a)*q,Z=d.z+Math.sin(a)*q,n=d.rodz===0?['pina','seta','ramita','hoja'][i%4]:['seta','bellota','hoja','ramita','oruga'][i%5],ob=r()*6;/* grzyby da się zbierać: stawia je setas.js */if(n==='seta')GRZYBY.push([X,Z,ob]);else zie(n,X,Z,ob);const b=r()*6.283,rp=(d.rodz===1?.27:.19)*d.s,m=['escarabajo','oruga','arana','ciempies','mariquita'][i%5],y=.75+r()*.7;postaw(m,d.x+Math.sin(b)*rp,ziemia(d.x,d.z)+y,d.z+Math.cos(b)*rp,b,1,-1.45);
    if(i%6===0&&d.rodz===1)postaw('nido',d.x+Math.cos(a)*.42*d.s,ziemia(d.x,d.z)+2.25*d.s,d.z+Math.sin(a)*.42*d.s,r()*6)});
  // pobocza dróg
  const L=['saltamontes','escarabajo','mariquita','oruga','caracol','avispa','mariposa','grillo','ciempies','pluma','babosa','mosca','lombriz'];let j=0;for(let i=0;i<900&&j<64;i++){const x=-108+r()*150,z=-28+r()*150,o=odDrogi(x,z,1);if(Math.hypot(x,z)<PLAC+1||o>2.4||o<.8||trawaTu(x,z,1)>.35||Math.abs(ziemiaS(x+1,z)-ziemiaS(x-1,z))>.9)continue;zie(L[j%L.length],x,z,r()*6);j++}
  // nad wodą
  for(const [n,x,z] of [['cangrejo',62.4,-65.2],['cangrejo',69,-66.6],['estrella',64.6,-66.4],['estrella',60.4,-66.8],['pluma',66.6,-63.8]])zie(n,x,z,r()*6);
  for(let i=0;i<7;i++){const z=-20+i*26,x=srodekKan(z)+(i%2?1:-1)*10.5;if(ziemia(x,z)>lustroRzeki(z)+.15)zie(['rana','libelula','caracol'][i%3],x,z,r()*6,1.1)}
  // pszczoły, osy i motyle przy ulach, kwiatach i lawendzie
  for(let i=0;i<4;i++){const x=39+i*2.4,z=-4-i*2.1;postaw(i%2?'mariposa':'avispa',x,ziemia(x,z)+.62,z,r()*6,1.15)}postaw('mariposa',-1.2,1.02,-31.6,2);postaw('avispa',-63.1,ziemia(-62.5,24.5)+1.02,24.5,1);
}
/* ---------- słowa liczone na bieżąco: niebo, ziemia, najbliższe drzewa, pole, mieszkańcy ---------- */
const PK=(es,pl,x,y,z,r,o)=>({es,pl,p:V(x,y,z),r,...o}),_d=V();
const KTO={ // część ciała albo ubrania: [es, pl, bok, wysokość, przód, promień] w skali wzrostu
 benito:[['la cabra','koza',0,.55,0,.3],['el cuerno','róg (zwierzęcia)',.11,1.02,-.03,.08],['la barba','broda',0,.47,.32,.08]],carmen:[['la oveja','owca',0,.55,0,.3],['el pañuelo','chusta',0,.90,.05,.14],['el pendiente','kolczyk',.335,.65,.03,.05]],nico:[['el cabrito','koźlątko',0,.55,0,.3],['el cuerno','róg (zwierzęcia)',.10,.95,0,.05]],salva:[['el tejón','borsuk',0,.55,0,.3],['la gorra','czapka z daszkiem',0,.95,.05,.13],['la bufanda','szalik',0,.52,.2,.08]],nuria:[['la ardilla','wiewiórka',0,.55,0,.3],['la cola','ogon',0,.55,-.28,.16],['el pañuelo','chusta',0,.50,.2,.09]],remedios:[['la foca','foka',0,.55,0,.3],['el pañuelo','chusta',0,.92,.02,.15],['el chal','szal',0,.50,.2,.10]],quique:[['el tejón','borsuk',0,.55,0,.3],['la bufanda','szalik',0,.52,.2,.08]],trini:[['el cordero','jagnię',0,.55,0,.3],['el lazo','kokarda',.10,1.01,.09,.07]],
 rosa:[['la oveja','owca',0,.55,0,.3],['el pañuelo','chusta',0,.50,.22,.09],['la lana','wełna',.18,.33,.15,.1]],maria:[['la vaca','krowa',0,.55,0,.3],['el sombrero','kapelusz',0,.95,0,.16]],luis:[['el búho','sowa',0,.5,0,.32],['las gafas','okulary',.1,.74,.26,.08],['el ala','skrzydło',.28,.35,0,.1]],pedro:[['el burro','osioł',0,.55,0,.3],['la bufanda','szalik',0,.5,.2,.08]],
 ladron:[['el zorro','lis',0,.55,0,.3],['la pajarita','muszka',0,.5,.22,.06],['la cola','ogon',.1,.3,-.35,.12]],paco:[['el erizo','jeż',0,.45,0,.3],['la púa','kolec',.25,.7,-.1,.08]],ines:[['el tigre','tygrys',0,.55,0,.3],['la raya','pasek',.2,.72,.15,.08],['la cola','ogon',.3,.3,-.27,.08]],duende:[['el lirón','żołędnica (małe nocne zwierzę z czarną maską, podobne do popielicy)',0,.55,0,.3],['la boina','beret',0,.98,0,.14],['la cola','ogon',.24,.36,-.46,.10],['el tambor','bębenek',0,.36,.42,.1]],kram:[['la liebre','zając',0,.55,0,.3],['el delantal','fartuch',0,.40,.24,.1]],luz:[['el gato','kot',0,.55,0,.3],['el bigote','wąsy',.2,.63,.24,.07],['la cola','ogon',.2,.2,-.38,.08]],mar:[['la foca','foka',0,.5,0,.3],['la aleta','płetwa',.3,.32,.06,.1],['el collar','naszyjnik',0,.48,.22,.08],['la perla','perła',.06,.47,.23,.03]],
 krowa:[['el cencerro','dzwonek krowi',0,.55,.45,.06],['el cuerno','róg (zwierzęcia)',.1,.95,.5,.06],['la ubre','wymię',0,.38,-.28,.07],['la pezuña','kopyto',.12,.05,.2,.05]],owca:[['la lana','wełna',0,.6,-.05,.2],['la pezuña','kopyto',.1,.05,.2,.05]]};
const TWARZ=[['el ojo','oko',.115,.72,.24,.04],['la nariz','nos',0,.67,.33,.035],['la oreja','ucho',.24,.86,0,.07],['la pata','łapa',.16,.05,.12,.08],['la barriga','brzuch',0,.33,.24,.12]];
let pole0=null;
/* środki wirów namalowanych na niebie (te same liczby co wiry() w malarstwo.js): azymut, wysokość, promień */
const WIRY=(()=>{const f=x=>x-Math.floor(x),N=13,C=Math.PI*2/N,l=[];for(let i=0;i<N;i++)for(let j=0;j<3;j++){const a=i+517,b=j+40+517,q=[f(a*.1031),f(b*.1030),f(a*.0973),f(b*.1099)],d=q[0]*(q[3]+33.33)+q[1]*(q[2]+33.33)+q[2]*(q[0]+33.33)+q[3]*(q[1]+33.33),[x,y,z,w]=q.map(v=>v+d),r=[f((x+y)*z),f((x+z)*y),f((y+z)*w)];
  l.push([-(i+.5+(r[0]-.5)*.6)*C,(j+.5+(r[1]-.5)*.6)*C,C*(.19+r[2]*r[2]*.34)])}return l.filter(q=>q[2]>.15&&q[1]>.12&&q[1]<1.2)})();
export function biezace(kam,S,npc,poleXZ,wSrodku){const l=[],k=kam.position,h=S.h,noc=h>=21||h<6;
  for(const id in npc){const q=npc[id];if(!q.jest||Math.hypot(q.x-k.x,q.z-k.z)>9)continue;const s=Math.sin(q.k),c=Math.cos(q.k),rod=id.split('-')[0];for(const [es,pl,a,b,f,r] of [...(KTO[rod]||[]),...(q.pasie?[]:TWARZ)])l.push(PK(es,pl,q.x+(a*c+f*s)*q.h,q.y+b*q.h,q.z+(-a*s+f*c)*q.h,r*q.h,{zyje:1}))}
  if(wSrodku)return l;
  // niebo: stałe kierunki, więc znaki nie jadą razem z widokiem
  const nb=(es,pl,az,el,r,o)=>{_d.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(700);l.push({es,pl,p:V().copy(k).add(_d),r,niebo:1,...o})};
  for(let i=0;i<8;i++)nb(noc?'la noche':'el cielo',noc?'noc':'niebo',i*.785,.62,60);
  // jasne kłęby i gwiazdy są na malowanym niebie w środkach wirów, a świt i zachód tam, gdzie słońce
  for(const [a,e,R] of WIRY)if(noc)nb('la estrella','gwiazda',a,e,R*400);/* chmury podpisuje nubes-palabras.js, tam gdzie naprawdę są */const sl=ciala.slo.value,as=Math.atan2(sl.x,sl.z);if(h>5&&h<8)nb('el amanecer','świt',as,.10,40);if(h>18.5&&h<21)nb('el atardecer','zachód słońca',as,.10,40);
  for(const [u,ile,es,pl] of [[ciala.slo.value,ciala.wid.value.x,'el sol','słońce'],[ciala.ksi.value,ciala.wid.value.y,'la luna','księżyc']])if(ile>.4&&u.y>.01)nb(es,pl,Math.atan2(u.x,u.z),Math.asin(u.y),32);l.push(PK('el horizonte','horyzont',k.x,MORZE+4,-900,40,{niebo:1,hor:1}));
  // ziemia: punkty na stałej kratce wokół
  const g=5.5,i0=Math.round(k.x/g),j0=Math.round(k.z/g);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const a=i0+i,b=j0+j,x=(a+.35*Math.sin(a*12.9+b*7.1))*g,z=(b+.35*Math.sin(a*3.7+b*11.3))*g,y=ziemia(x,z),d=Math.hypot(x,z),o=odDrogi(x,z);
    if(d<PLAC)continue;const st=Math.hypot(ziemia(x+1,z)-ziemia(x-1,z),ziemia(x,z+1)-ziemia(x,z-1))/2;
    if(z<-56&&y<MORZE+3)l.push(y>MORZE+.2?PK('la arena','piasek',x,y+.05,z,.5):PK('la ola','fala',x,MORZE+.1,z,.7));else if(st>1)l.push(PK('la roca','skała',x,y,z,.8),PK('el acantilado','urwisko',x,y+1,z,1.6));else if(o<1.7)l.push(PK('el camino','droga',x,y+.05,z,.6),PK('el polvo','kurz',x+.7,y+.03,z+.5,.12));else if(trawaTu(x,z)>.5)l.push(PK('la hierba','trawa',x,y+.25,z,.45),PK('la brizna','źdźbło',x+.6,y+.3,z-.4,.06));else l.push(PK('el suelo seco','sucha ziemia',x,y+.04,z,.4))}
  l.push(PK('la colina','wzgórze',-62,ziemia(-62,96)+3,96,9),PK('la orilla','brzeg (rzeki lub morza)',66,MORZE+.3,-71,1.2,{dal:60}),PK('la espuma','piana',61,MORZE+.15,-73,.5,{dal:40}),PK('el mástil','maszt',20,MORZE+3.5,-190,2.5,{dal:260}));
  // najbliższe drzewa
  let n=0;for(const d of DRZEWA){if(d.id in S.ciete||Math.abs(d.x-k.x)>17||Math.abs(d.z-k.z)>17||n++>12)continue;const y=ziemia(d.x,d.z),s=d.s,G=GAT[d.rodz],sx=slonceU.value.x,sz=slonceU.value.z;l.push(PK('el árbol','drzewo',d.x,y+3*s,d.z,1.7*s),PK(...(G?[G.es,G.pl]:[['el pino','sosna'],['el roble','dąb'],['el abedul','brzoza']][d.rodz]),d.x,y+(G?G.kor[0]:2.2)*s,d.z,(G?G.kor[1]:1.2)*s),PK('el tronco','pień',d.x,y+1*s,d.z,.28*s),PK('la corteza','kora',d.x,y+1.45*s,d.z,.12),PK('la raíz','korzeń',d.x,y+.06,d.z,.22*s),PK('la rama','gałąź',d.x+.4*s,y+2.5*s,d.z+.3*s,.35*s),PK('la hoja','liść',d.x-.8*s,y+3.4*s,d.z+.6*s,.1),PK('la copa del árbol','korona drzewa',d.x,y+4.8*s,d.z,1.1*s));if(!noc)l.push(PK('la sombra','cień',d.x-sx*3,ziemia(d.x-sx*3,d.z-sz*3)+.05,d.z-sz*3,1))}
  // grządki
  if(Math.hypot(k.x+42,k.z-64)<20)for(const i in S.pole){const p=S.pole[i];if(!p)continue;const [x,z]=poleXZ(+i),y=ziemia(x,z);l.push(PK('la tierra','ziemia',x+.5,y+.1,z,.4),PK('el surco','bruzda',x-.5,y+.08,z,.25));if(p.r){l.push(p.et<1?PK('la semilla','nasiono',x,y+.1,z,.08):p.et<3?PK('el brote','kiełek',x,y+.2,z,.14):PK('la cosecha','plon',x,y+.4,z,.35));if(p.w)l.push(PK('la humedad','wilgoć',x+.2,y+.08,z+.4,.2))}}
  return l}
