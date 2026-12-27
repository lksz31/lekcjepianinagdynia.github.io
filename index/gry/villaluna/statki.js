/* Barka z ładunkiem. Co drugi dzień rano Marina wchodzi na pokład, wypływa, a koło południa wraca z towarem dla wsi. Skrzynki stoją na
   pokładzie, aż ktoś je wyładuje: w łapach na pomost, wozem albo w łapach na platformę dźwigu, dźwigiem na górę i dalej do wsi.
   Póki na pokładzie coś leży, barka nie wypływa, więc czego nikt nie wziął do popołudnia następnego dnia, to Marina sama przenosi na pomost.
   S.barco = {e: 0 stoi, 1 Marina idzie na pokład, 2 w rejsie, 3 Marina przenosi towar na pomost; t – od kiedy (dz·24+h); dz – dzień
   ostatniego rejsu; zal – towar już wzięty; nr – który to rejs; prz – kiedy ostatnio przypłynęła}. Gdzie jest barka, liczy każde urządzenie z tego samego zegara. */
import {zawczasu} from './zawczasu.js';
import * as X from './silnik.js';
import {GODZ} from './czas.js';
import * as W from './swiat.js';
import {lina} from './most.js';
import {worekG} from './izby.js';
import {rodzaj} from './ladunek.js';
import {KOLEJ} from './pesca-dane.js';
const {THREE,V,w,macierz,daj,grupa,klocek,decha,walec,toczony,scena,cele,rng,mix,gl,kl,MORZE}=X,{sin,cos,atan2,hypot,abs,max,min,PI}=Math;
const kul=(q,a=1,b=1,c=1,n=12)=>new THREE.SphereGeometry(q,n,max(6,n*.7|0)).scale(a,b,c),pier=(R,g,n=20)=>new THREE.TorusGeometry(R,g,6,n).rotateX(PI/2);
/* ---------- towary ---------- */
export const sk=(a,h,b,k=0xc9a878)=>{const n=max(2,Math.round(h/.13)),e=h/n;for(let i=0;i<n;i++){for(const q of [-1,1]){daj('drewno',decha(a,e-.012,.022),0,e*(i+.5),q*(b/2-.011),0,0,0,k);daj('drewno',decha(b-.04,e-.012,.022).rotateY(PI/2),q*(a/2-.011),e*(i+.5),0,0,0,0,k)}}for(const q of [-1,1])for(const p of [-1,1])daj('drewno',klocek(.035,h,.035),q*(a/2-.035),h/2,p*(b/2-.035),0,0,0,0x94714c);daj('drewno',klocek(a-.03,.025,b-.03),0,.02,0,0,0,0,0xa88a5e);for(const q of [-1,1])daj('lina',new THREE.TorusGeometry(.05,.011,6,14,PI),q*(a/2+.004),h*.62,0,PI/2,0,0,0xb99a68)};
export const worek=(k,wz,s=.90)=>{daj('kolor',worekG(),0,0,0,0,0,0,k,s);daj('kolor',pier(.205*s,.012).scale(1.05,1,.9),0,.47*s,0,0,0,0,wz)};
rodzaj('sal',{es:'la sal',pl:'sól',w:.46,h:.50,d:.42,dla:'paco',monety:16,bud(){worek(0xf0ece2,0x4f7fa8);daj('kolor',kul(.155,1.05,.34,.9),0,.445,0,0,0,0,0xffffff)},
 pyt:['¿Para quién es la sal?','Dla kogo jest ta sól?'],komu:['La sal es para Paco. Sin sal no hay pan.','Sól jest dla Paca. Bez soli nie ma chleba.'],moje:['¡Para mí! El pan sin sal es muy triste.','Dla mnie! Chleb bez soli jest bardzo smutny.'],dzieki:['¡Por fin, la sal! Mañana el pan va a saber a pan.','Nareszcie sól! Jutro chleb będzie smakował jak chleb.']});
rodzaj('clavos',{es:'los clavos',pl:'gwoździe',w:.42,h:.24,d:.34,dla:'pedro',monety:18,bud(){sk(.42,.22,.34);const r=rng(41);for(let i=0;i<70;i++){const x=(r()-.5)*.32,z=(r()-.5)*.24,a=r()*6;daj('zelazo',walec(.005,.005,.10,5).rotateZ(PI/2),x,.185+r()*.03,z,a,0,(r()-.5)*.5,0x8c949c);daj('zelazo',walec(.012,.012,.004,7).rotateZ(PI/2),x+cos(a)*.05,.19+r()*.03,z-sin(a)*.05,a,0,0,0xa4acb4)}},
 pyt:['¿Para quién son los clavos?','Dla kogo są te gwoździe?'],komu:['Los clavos son para Pedro, el carpintero.','Gwoździe są dla Pedra, stolarza.'],moje:['Son míos. Tengo tres sillas esperando.','To moje. Trzy krzesła na nie czekają.'],dzieki:['¡Mis clavos! Ya puedo terminar esa silla.','Moje gwoździe! Mogę wreszcie skończyć to krzesło.']});
rodzaj('aceite',{es:'el aceite',pl:'oliwa',w:.40,h:.48,d:.40,dla:'kram',monety:16,bud(){daj('drewno',toczony([[0,0],[.155,0],[.195,.22],[.155,.44],[0,.44]],18),0,0,0,0,0,0,0x9a7248);for(const [y,q] of [[.05,.170],[.22,.200],[.39,.170]])daj('zelazo',pier(q,.010,24),0,y,0);daj('drewno',walec(.025,.03,.05,10),.05,.455,.04,0,0,0,0xd8b87c);for(const [x,z,k] of [[-.05,.02,.7],[-.07,-.05,-.4],[.0,-.07,2.2]])daj('gladki',kul(.034,.42,.12,1.5,10),x,.443,z,k,0,0,0x6f8a3c);for(const [x,z] of [[-.02,-.02],[-.10,.05]])daj('gladki',kul(.018,1,.5,1.25,10),x,.445,z,.5,0,0,0x3c4a22)},
 pyt:['¿Para quién es el aceite?','Dla kogo jest ta oliwa?'],komu:['El aceite es para Lola, la del mercado.','Oliwa jest dla Loli, tej z targu.'],moje:['¡Mío! Bueno, mío hasta que lo venda.','Moja! To znaczy moja, dopóki jej nie sprzedam.'],dzieki:['¡Qué bien, el aceite! Se vende solo.','Super, oliwa! Sama się sprzedaje.']});
rodzaj('papel',{es:'el papel',pl:'papier',w:.42,h:.28,d:.34,dla:'ines',monety:14,bud(){for(let i=0;i<9;i++)daj('kolor',klocek(.40,.026,.30),sin(i*2.1)*.006,.018+i*.030,cos(i*1.7)*.006,sin(i*3)*.02,0,0,i%3?0xf6efdc:0xece2c6);daj('lina',klocek(.41,.008,.012),0,.282,0,0,0,0,0xb99a68);daj('lina',klocek(.012,.008,.315),0,.284,0,0,0,0,0xb99a68);for(const q of [-1,1]){daj('lina',klocek(.008,.28,.012),q*.206,.14,0,0,0,0,0xb99a68);daj('lina',klocek(.012,.28,.008),0,.14,q*.158,0,0,0,0xb99a68)}for(const q of [-1,1])daj('lina',new THREE.TorusGeometry(.03,.006,5,12),q*.03,.30,0,0,1.2,0,0xb99a68)},
 pyt:['¿Para quién es el papel?','Dla kogo jest ten papier?'],komu:['El papel es para Inés, para sus cartas.','Papier jest dla Inés, do jej listów.'],moje:['Es para mí. La gente sigue mandando cartas, aunque lleguen vacías.','Dla mnie. Ludzie dalej wysyłają listy, choć dochodzą puste.'],dzieki:['¡Papel nuevo! Huele a viaje.','Nowy papier! Pachnie podróżą.']});
rodzaj('cera',{es:'la cera',pl:'wosk',w:.42,h:.28,d:.34,dla:'luz',monety:15,bud(){sk(.42,.22,.34,0xb99466);for(const [x,z,k,y] of [[-.09,-.06,.1,0],[.09,-.05,-.1,0],[-.08,.08,-.05,0],[.10,.08,.12,0],[.0,.01,.5,.075]])daj('gladki',klocek(.165,.075,.115,.4),x,.18+y,z,k,0,0,0xeec45a)},
 pyt:['¿Para quién es la cera?','Dla kogo jest ten wosk?'],komu:['La cera es para Luz. Hace velas con ella.','Wosk jest dla Luz. Robi z niego świece.'],moje:['Para mí. De aquí salen muchas noches con luz.','Dla mnie. Wyjdzie z tego wiele jasnych nocy.'],dzieki:['Gracias. Esta noche habrá una vela más.','Dziękuję. Dziś w nocy zapali się o jedną świecę więcej.']});
rodzaj('semillas',{es:'las semillas',pl:'nasiona',w:.46,h:.50,d:.42,dla:'maria',monety:16,bud(){worek(0xcdb27c,0x5a8a3a);const r=rng(17);daj('kolor',kul(.155,1.05,.30,.9),0,.440,0,0,0,0,0x8a6a34);for(let i=0;i<46;i++){const a=r()*6.283,q=Math.sqrt(r())*.13;daj('kolor',kul(.012,1,.7,1.7,6),sin(a)*q,.485-q*q*1.6,cos(a)*q*.86,r()*6,0,0,i%3?0xc49a50:0x5f4526)}},
 pyt:['¿Para quién son las semillas?','Dla kogo są te nasiona?'],komu:['Las semillas son para María. Ella las siembra.','Nasiona są dla Maríi. To ona je sieje.'],moje:['Son para mí. La tierra ya está esperando.','To dla mnie. Ziemia już czeka.'],dzieki:['¡Las semillas! Dentro de un mes, mira el campo.','Nasiona! Za miesiąc spójrz na pole.']});
rodzaj('cafe',{es:'el café',pl:'kawa',w:.40,h:.46,d:.36,dla:'rosa',monety:18,reszta:{miel:1},bud(){worek(0xb08a58,0x7a3b2a,.82);daj('kolor',kul(.14,1.05,.32,.9),0,.36,0,0,0,0,0x4a2c1a);const r=rng(23);for(let i=0;i<40;i++){const a=r()*6.283,q=Math.sqrt(r())*.12;daj('kolor',kul(.013,1,.7,1.4,6),sin(a)*q,.405-q*q*1.5,cos(a)*q*.86,r()*6,0,0,i%2?0x5a3620:0x3a2012)}},
 pyt:['¿Para quién es el café?','Dla kogo jest ta kawa?'],komu:['El café es para Rosa. Si no, no se levanta.','Kawa jest dla Rosy. Inaczej nie wstanie.'],moje:['Es mío, cariño. Sin café no hay mañana.','To moja, kochanie. Bez kawy nie ma poranka.'],dzieki:['¡Mi café! Toma un poco de miel, cariño.','Moja kawa! Weź trochę miodu, kochanie.']});
rodzaj('tizas',{es:'las tizas',pl:'kreda (kawałki)',w:.38,h:.24,d:.32,dla:'luis',monety:14,bud(){sk(.38,.20,.32,0xd2b488);const K=[0xfafafa,0xf6f2e4,0xf4c8c0,0xc4dcec,0xf4e4a0];for(let i=0;i<34;i++)daj('kolor',walec(.012,.012,.10,8).rotateZ(PI/2),-.105+(i%3)*.105,.165+((i/3|0)%2)*.022,-.115+(i/3|0)*.0205,sin(i*5)*.12,0,0,K[i%7%5])},
 pyt:['¿Para quién son las tizas?','Dla kogo jest ta kreda?'],komu:['Las tizas son para Luis, el maestro.','Kreda jest dla Luisa, nauczyciela.'],moje:['Son para la escuela. Aquí dibujamos mucho.','To do szkoły. Dużo tu rysujemy.'],dzieki:['¡Tizas de colores! Mañana dibujamos un pez azul.','Kolorowa kreda! Jutro rysujemy niebieską rybę.']});
/* co przypływa: pięć rzeczy, za każdym rejsem trochę inne; Rosa i sąsiedzi z rynku nie dostają dwa razy z rzędu tego samego */
const TOWARY=['sal','clavos','cera','aceite','papel','semillas','cafe','tizas'],REJS=n=>[0,1,2,3,4].map(i=>TOWARY[(n*5+i)%TOWARY.length]);
/* co odpływa na sprzedaż: następnego dnia ta osoba odbiera od Mariny pieniądze (pesca.js) */
const krzeslo=()=>{for(const q of [-1,1]){daj('drewno',klocek(.030,.30,.030),q*.13,.15,.12,0,0,0,0xb98a55);daj('drewno',klocek(.030,.62,.030),q*.13,.31,-.13,0,0,0,0xb98a55);daj('drewno',klocek(.022,.022,.24),q*.13,.14,0,0,0,0,0xa57a48)}for(let i=0;i<3;i++)daj('drewno',decha(.30,.018,.090),0,.305,-.092+i*.094,0,0,0,0xc99a62);for(const y of [.42,.52])daj('drewno',decha(.25,.055,.016),0,y,-.13,0,0,0,0xc99a62)};
const WYWOZ={pedro(){w(macierz(-.40,0,-.70,.15),krzeslo);w(macierz(.12,0,-.62,-.10),krzeslo);w(macierz(-.13,.62,-.70,.05,0,PI),krzeslo);daj('lina',new THREE.TorusGeometry(.33,.010,6,26).rotateX(PI/2).scale(1.15,1,.62),-.14,.36,-.68,0,0,0,0xb99a68)},
 maria(){for(const [x,z,y] of [[-.36,-.72,0],[.24,-.70,0]])w(macierz(x,y,z,.08-x*.1),()=>{sk(.50,.20,.40,0xcfb184);for(const [a,b] of [[-.115,-.075],[.115,-.080],[0,.085]]){daj('gladki',toczony([[0,.03],[.082,.03],[.092,.055],[.092,.115],[.082,.140],[0,.142]],24),a,.04,b,0,0,0,0xe8c264);daj('kolor',walec(.030,.030,.002,14),a,.183,b,0,0,0,0xb5483a)}})},
 paco(){for(const [x,z,k,c] of [[-.34,-.76,.1,0x4f7fa8],[.10,-.70,-.2,0xb5483a],[-.10,-.24,.4,0xe0b040]]){daj('metal',walec(.150,.150,.18,26),x,.09,z,k,0,0,c);daj('metal',walec(.156,.156,.035,26),x,.195,z,k,0,0,0xd8cfb8);daj('lina',new THREE.TorusGeometry(.152,.005,5,24).rotateX(PI/2),x,.10,z,0,0,0,0xe8d8b0);daj('lina',new THREE.TorusGeometry(.024,.005,5,12),x,.232,z,k,0,0,0xe8d8b0)}}},
 wywozi=dz=>(KOLEJ[dz%6]||[]).find(l=>l[1]==='cuenta')?.[0]||null;
/* ---------- gdzie i kiedy ---------- */
/* przy końcu pomostu od zachodu, burtą do desek, dziobem w morze; BRZEG – stąd Marina schodzi na pokład */
const PORT={x:70.15,z:-83.9,k:PI},BRZEG={x:72.2,z:-81.25},RUFA={x:0,y:.60,z:-2.7},POKLAD=.60;
export const NA_BRZEGU={x:BRZEG.x,z:BRZEG.z,k:-PI/2};
const krzywa=l=>{const c=new THREE.CatmullRomCurve3(l.map(([x,z])=>V(x,0,z)),false,'centripetal');c.arcLengthDivisions=400;return c};
const TAM=krzywa([[70.15,-83.9],[69.9,-92],[71.6,-106],[82,-138],[108,-200],[140,-290],[176,-420]]),ZPOW=krzywa([[112,-420],[94,-290],[78,-200],[63,-140],[55,-106],[53.4,-92],[53.7,-81.5],[56.05,-75.85],[61.7,-73.5],[67.35,-75.85],[69.65,-81.0],[70.15,-83.9]]);
/* sekundy rejsu: wejście, odpływanie, za horyzontem, powrót, zejście */
const T1=5,T2=66,T3=84,T4=84,T5=5,RAZEM=T1+T2+T3+T4+T5,RUSZA=[7.5,9.2];
const _p=V(),_q=V();
/* położenie barki w sekundzie s; ruch: rusza powoli, a przy pomoście zwalnia */
export function tor(s){
  if(s<=T1||s>=RAZEM-T5)return{...PORT,v:0,y:0};
  if(s<T1+T2){const t=(s-T1)/T2,e=t<.25?t*t*2:t*1.0-.125,u=min(1,e/.875),c=TAM.getPointAt(u,_p),d=TAM.getTangentAt(max(.001,u),_q);return{x:c.x,z:c.z,k:atan2(d.x,d.z),v:min(1,t*4),y:-gl(-330,-420,c.z)*7}}
  if(s<T1+T2+T3)return null;
  const t=(s-T1-T2-T3)/T4,u=1-Math.pow(1-t,1.9),c=ZPOW.getPointAt(min(1,u),_p),d=ZPOW.getTangentAt(min(.999,u),_q);return{x:c.x,z:c.z,k:atan2(d.x,d.z),v:min(1,(1-t)*3),y:-gl(-330,-420,c.z)*7}}
/* ---------- kadłub ---------- */
const L0=-4.1,L1=4.3,pol=t=>t<.42?mix(.96,1.32,gl(0,.42,t)):1.32*Math.pow(max(0,1-Math.pow((t-.42)/.58,2.4)),.82)+.02,burta=t=>.94+.52*t*t*t+.14*(1-t)*(1-t),stepka=t=>mix(-.55,.25,gl(.72,1,t)),NZ=26,NJ=9;
const punkt=(i,j,o=0)=>{const t=i/NZ,u=j/NJ,b=max(.01,pol(t)-o),y0=stepka(t),y1=burta(t);return[b*Math.pow(sin(u*PI/2),.62),y0+(y1-y0)*Math.pow(u,1.5),L0+(L1-L0)*t+(u-.3)*.35*gl(.75,1,t)]};
function pas(j0,j1,kol,mt='gladki',o=0,wn=0){for(const q of [-1,1]){const p=[],uv=[],ix=[],n=j1-j0+1;for(let i=0;i<=NZ;i++)for(let j=j0;j<=j1;j++){const [x,y,z]=punkt(i,j,o);p.push(q*x,y,z);uv.push(z*.5,y*.7)}for(let i=0;i<NZ;i++)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+n,f=[a,b,a+1,b,b+1,a+1];if((q>0)!==!!wn)ix.push(f[0],f[2],f[1],f[3],f[5],f[4]);else ix.push(...f)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();daj(mt,g,0,0,0,0,0,0,kol)}}
function rura(l,g,kol,mt='drewno',n=30){daj(mt,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map(q=>V(...q)),false,'centripetal'),n,g,7),0,0,0,0,0,0,kol)}
const szer=z=>pol((z-L0)/(L1-L0));
function kadlub(){const r=rng(733),D=(k=.75)=>new THREE.Color(1,.90,.76).multiplyScalar(k+r()*.34);
  pas(0,4,0x7e2f28);pas(4,5,0xf4ecdc);pas(5,NJ,0x2f7f86);pas(5,NJ,0xe6d8bc,'gladki',.05,1);
  // pawęż
  {const p=[],ix=[],uv=[];for(const q of [-1,1])for(let j=0;j<=NJ;j++){const [x,y,z]=punkt(0,j);p.push(q*x,y,z);uv.push(q*x,y)}const n=NJ+1;for(let j=0;j<NJ;j++){const a=j,b=j+n;ix.push(a,a+1,b,a+1,b+1,b);ix.push(a,b,a+1,a+1,b,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix.filter((_,i)=>i%12<6));g.computeVertexNormals();daj('gladki',g,0,0,0,0,0,0,0x2f7f86);const h=g.clone(),e=h.index.array;for(let i=0;i<e.length;i+=3){const c=e[i];e[i]=e[i+1];e[i+1]=c}h.computeVertexNormals();daj('gladki',h,0,0,.02,0,0,0,0xe6d8bc)}
  // pokład z desek, listwy na burtach, odbijacz
  for(let z=L0+.10;z<L1-.55;z+=.17){const b=szer(z)*.965;daj('drewno',klocek(2*b-.03,.02,.19),0,POKLAD-.062,z,0,0,0,0x4a3624);daj('drewno',decha(2*b,.05,.158),0,POKLAD-.025+(r()-.5)*.006,z,0,0,0,D())}
  for(const q of [-1,1]){rura(Array.from({length:14},(_,i)=>{const [x,y,z]=punkt(i*2,NJ);return[q*(x-.02),y+.02,z]}),.045,0xa9824e);rura(Array.from({length:14},(_,i)=>{const [x,y,z]=punkt(i*2,7);return[q*(x+.02),y,z]}),.030,0xf4ecdc,'gladki');
    for(const z of [-2.0,-.2,1.6])daj('lina',kul(.075,1,1.9,1,10),q*(szer(z)+.07),.62,z,0,0,0,0xc9ab78)}
  daj('drewno',klocek(1.86,.06,.12),0,burta(0)+.02,L0+.03,0,0,0,0xa9824e);
  // ładownia: niska rama wokół miejsca na towar
  for(const q of [-1,1])daj('drewno',klocek(.05,.10,2.62),q*.90,POKLAD+.05,-.25,0,0,0,0x84623e);for(const z of [-1.56,1.06])daj('drewno',klocek(1.85,.10,.05),0,POKLAD+.05,z,0,0,0,0x84623e);
  // maszt, wanty, kabestan na dziobie, kotwica, zwoje liny
  daj('drewno',walec(.055,.085,5.7,12),0,POKLAD+2.85,1.55,0,0,0,0xb08a5c);daj('zelazo',pier(.10,.02),0,POKLAD+.06,1.55);daj('drewno',kul(.075),0,POKLAD+5.72,1.55,0,0,0,0x8a6440);
  const rz=.10;for(const q of [-1,1])for(const z of [1.05,1.55,2.05]){const a=V(0,POKLAD+5.1,1.55),b=V(q*(szer(z)-.05),burta((z-L0)/(L1-L0)),z),d=b.clone().sub(a),l=walec(.011,.011,d.length(),5);l.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));daj('lina',l,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,0,0,0,0xb99a68)}
  daj('drewno',walec(.10,.12,.42,12),0,POKLAD+.21,2.75,0,0,0,0x7d5c3a);daj('zelazo',pier(.115,.016),0,POKLAD+.40,2.75);for(let i=0;i<4;i++)daj('lina',pier(.17-i*.006,.022),.42,POKLAD+.02+i*.038,2.35,0,0,0,0xb99a68);
  w(macierz(-.42,POKLAD+.05,2.55,.7,-PI/2+.12),()=>{daj('zelazo',walec(.022,.022,.62,8),0,.0,0);daj('zelazo',new THREE.TorusGeometry(.20,.022,6,16,PI).rotateZ(PI),0,-.12,0);daj('zelazo',walec(.016,.016,.34,7).rotateZ(PI/2),0,.24,0);daj('zelazo',new THREE.TorusGeometry(.05,.012,6,14),0,.35,0)});
  // rufa: skrzynia silnika, ławka, rumpel, kapok na haku
  daj('drewno',klocek(.72,.40,.52,.8),0,POKLAD+.20,-1.95,0,0,0,0x8a6a48);daj('drewno',decha(.78,.035,.58),0,POKLAD+.42,-1.95,0,0,0,0xb08a5c);daj('zelazo',walec(.030,.030,.62,9),.27,POKLAD+.72,-2.08);daj('zelazo',kul(.040,1,.6,1),.27,POKLAD+1.03,-2.08);
  daj('drewno',decha(1.5,.04,.26),0,POKLAD+.34,-3.72,0,0,0,0xb08a5c);daj('gladki',klocek(.06,1.15,.34),0,.02,L0-.17,0,0,0,0x7e2f28)}
/* jedna rozprężona płachta łacińska i ta sama zwinięta na rei */
const REJA=[V(.10,1.55,3.55),V(.10,6.35,-.95)],ROG=V(.34,1.75,-1.85);
function zagiel(){const N=14,p=[],uv=[],ix=[];for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const a=i/N,b=j/N,g=V().lerpVectors(REJA[0],REJA[1],a),d=V().lerpVectors(REJA[0],ROG,a),c=g.lerp(d,b);c.x+=.62*sin(a*PI*.85)*sin(b*PI)*1.0;p.push(c.x,c.y,c.z);uv.push(a*3,b*3);if(i<N&&j<N){const q=i*(N+1)+j;ix.push(q,q+1,q+N+1,q+1,q+N+2,q+N+1)}}
  for(const o of [0,1]){const g=new THREE.BufferGeometry(),I=ix.slice();if(o)for(let i=0;i<I.length;i+=3)[I[i],I[i+1]]=[I[i+1],I[i]];g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(I);g.computeVertexNormals();daj('kolor',g,0,0,0,0,0,0,0xf6ead2)}
  for(const f of [.35,.62]){const a=V().lerpVectors(REJA[0],REJA[1],f),b=V().lerpVectors(REJA[0],ROG,f);rura([[a.x,a.y,a.z],[(a.x+b.x)/2+.62*sin(f*PI*.85)+.015,(a.y+b.y)/2,(a.z+b.z)/2],[b.x,b.y,b.z]],.012,0xb5613c,'kolor',14)}}
const belka=(a,b,g,k,mt='drewno',g2=g)=>{const d=b.clone().sub(a),l=walec(g2,g,d.length(),9);l.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));const m=a.clone().add(b).multiplyScalar(.5);daj(mt,l,m.x,m.y,m.z,0,0,0,k)};
export function stworzStatki({ja,S,npc,gosc,rozglos,ladunek,zycie,rusz,questCel,mow,taca=()=>null}){
  const g=new THREE.Group();g.rotation.order='YXZ';
  /* materiały powstają dopiero w trakcie wczytywania, dlatego barka buduje się przy pierwszym użyciu */
  let plotno,zwoj,rumpel,linki;zawczasu('statki',()=>{if(!plotno)buduj()});const buduj=()=>{g.add(grupa(kadlub));
  const reja=grupa(()=>belka(REJA[0].clone().add(V(0,-.08,.08)),REJA[1].clone().add(V(0,.2,-.18)),.050,0xb08a5c,'drewno',.032));plotno=grupa(zagiel);zwoj=grupa(()=>{const l=[];for(let i=0;i<=16;i++){const c=V().lerpVectors(REJA[0],REJA[1],.06+i/16*.86);l.push([c.x+.03,c.y-.10-.02*sin(i*2.4),c.z-.03])}rura(l,.085,0xf2e6cc,'kolor',40);for(let i=1;i<8;i++){const c=V().lerpVectors(REJA[0],REJA[1],.06+i/8*.86);daj('lina',new THREE.TorusGeometry(.105,.012,5,14).rotateX(PI/2-.75),c.x+.02,c.y-.08,c.z-.02,0,0,0,0xb99a68)}});g.add(reja,plotno,zwoj);
  rumpel=grupa(()=>{belka(V(0,0,0),V(0,.10,1.05),.030,0xa9824e,'drewno',.022);daj('drewno',kul(.034),0,.10,1.05,0,0,0,0x7d5c3a)});rumpel.position.set(0,POKLAD+.58,L0+.06);g.add(rumpel);
  /* cumy: od burty do polera i do słupa latarni na pomoście, tylko na postoju */
  linki=grupa(()=>{const y=MORZE+1.14;for(const [x,z,q,h,a] of [[72,-80.2,.085,.12,-80.9],[71.82,-85.2,.072,.22,-86.2]]){for(let i=0;i<2;i++)daj('lina',pier(q+.012,.017),x,y+h+i*.034,z,0,0,(i-.5)*.10,0xc9ab78);lina([V(x-q,y+h,z),V(71.62,y+.03,mix(z,a,.35)),V(71.32,MORZE+.99,a)],.017,0xc9ab78,6,.1)}});scena.add(linki)};
  // piana: dwa pasy za rufą, widać je tylko w ruchu
  const mP=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,vertexColors:true}),piana=(()=>{const p=[],c=[],ix=[];for(const q of [-1,1])for(let i=0;i<=12;i++){const t=i/12,z=1.8-t*13,b=t<.45?szer(kl(z,-4,3))*.98:.98+(t-.45)*3.4;for(const e of [0,1]){p.push(q*(b+e*(.10+t*.75)),.035,z);const v=(1-t)*(e?.25:1);c.push(v,v,v)}if(i<12){const a=(q>0?26:0)+i*2;q>0?ix.push(a,a+1,a+2,a+1,a+3,a+2):ix.push(a,a+2,a+1,a+1,a+2,a+3)}}const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.setAttribute('color',new THREE.Float32BufferAttribute(c,3));o.setIndex(ix);mP.blending=THREE.AdditiveBlending;mP.side=THREE.DoubleSide;const m=new THREE.Mesh(o,mP);m.renderOrder=2;return m})();g.add(piana);
  scena.add(g);g.visible=false;
  const slowa=[['el barco de carga','statek towarowy',0,.7,.2,1.7],['el mástil','maszt',0,3.6,1.55,.6],['la cubierta','pokład',.95,.62,-.6,.35],['el timón','ster',0,1.2,-3.3,.35],['la vela del barco','żagiel',.2,4.0,.9,1.0],['la proa','dziób statku',0,1.2,4.0,.5],['la popa','rufa (tył statku)',0,1.0,-3.95,.5],['el ancla','kotwica',-.42,.70,2.55,.26]].map(([es,pl,x,y,z,r])=>{const p=V(0,-999,0);cele.push({es,pl,p,q:p,r,zyje:1,dal:r>.55?150:30});return{l:V(x,y,z),p}});
  const st=()=>S()?.barco,teraz=()=>S().dz*24+S().h,mar=()=>npc.mar;
  let sek=null,wsiad=null,byla=false,cz=0,ost=null;
  /* ile sekund trwa rejs: ze wspólnego zegara, wygładzone, bo zegar gościa dostaje poprawki */
  function rejs(dt){const b=st();if(b?.e!==2){sek=null;return null}let p=(teraz()-b.t)*GODZ;if(p<-600)p+=24*GODZ;/* gość po północy: godzina już nowa, dzień jeszcze stary */if(sek===null||abs(p-sek)>4)sek=p;else sek+=dt+(p-sek-dt)*(1-Math.exp(-dt*1.2));return sek}
  /* towar na wywóz leży na pokładzie od wieczora przed rejsem i nie wraca; pojawia się tylko wtedy, gdy nikt nie stoi blisko */
  const naWywoz={};let wyw=null;function wywoz(s,p){const S_=S(),b=st();let k=null;if(S_&&b&&g.visible){const przed=b.e<2&&!naPokladzie()&&(S_.dz%2===1?b.dz!==S_.dz&&S_.h<RUSZA[1]||b.e===1:S_.h>20.2),plynie=b.e===2&&s!==null&&s<T1+T2;k=przed?wywozi(S_.dz+(S_.dz%2===1?1:2)):plynie?wywozi(S_.dz+1):null}
    if(k!==wyw&&(!p||p.v>0||s!==null||hypot(ja.x-g.position.x,ja.z-g.position.z)>16||wyw===null&&S_?.h>20.2&&hypot(ja.x-g.position.x,ja.z-g.position.z)>9)){if(wyw&&naWywoz[wyw])naWywoz[wyw].visible=false;wyw=k;if(k){const o=naWywoz[k]??=(()=>{const o=grupa(()=>w(macierz(.14,POKLAD,.42),WYWOZ[k]));g.add(o);return o})();o.visible=true}}}
  const naPokladzie=()=>ladunek.wpis().some(([,q])=>q.m==='b'&&typeof q.s==='number');
  function zaladuj(b){const n=b.nr||0;REJS(n).forEach((t,i)=>ladunek.dodaj(t,{m:'b',s:i}));b.nr=n+1}
  /* gdzie Marina odkłada na pomoście to, czego nikt nie wziął: rząd przy zachodniej krawędzi, bliżej plaży, przejście zostaje wolne */
  const naPomoscie=()=>{for(let i=0;i<14;i++){const x=72.26,z=-75.15+i*.62;if(!X.przeszkody.some(p=>p.r>0&&hypot(p.x-x,p.z-z)<p.r+.22&&(p.y===undefined||abs(p.y-MORZE-1.1)<1.5)))return[x,z,PI/2+(i*37%7-3)*.03]}return null},
    niesie=()=>ladunek.wpis().some(([,q])=>q.m==='n'&&q.id==='mar'),/* w dni parzyste po południu (rano łowi: pesca.js), a gdy nie zdążyła, rano przed samym rejsem */poraNosic=s=>s.dz%2?s.h>=6.95&&s.h<8.4:s.h>=16.42&&s.h<17.1;
  /* miejsca na pokładzie: dwa rzędy w ramie, za masztem */
  const MIEJSCA=[[.44,-1.08],[-.44,-1.02],[.44,-.32],[-.42,-.26],[.42,.46],[-.44,.50]];
  const T={
    RAZEM,grupa:g,sekunda:()=>sek,wRejsie:()=>st()?.e===2,stan:()=>st()?.e??0,/* kiedy (dz·24+h) barka przypływa albo niedawno przypłynęła */przyplyw(){const b=st();return!b?null:b.e===2?b.t+RAZEM/GODZ:b.e===0&&b.prz&&teraz()-b.prz<2.6?b.prz:null},/* Marina nie ma teraz czasu na kołowrót */zajeta:()=>st()?.e===2,
    poklad:s=>{const m=MIEJSCA[s%6];return{g,x:m[0],y:POKLAD,z:m[1],k:(s*37%7-3)*.05}},
    cel(){const e=st()?.e;return e===1?taca()||{...NA_BRZEGU,v:2.5}:e===3&&!niesie()?{...NA_BRZEGU,v:1.7}:null},
    host(dt){cz+=dt;if(cz<.5)return;cz=0;const s=S(),q=mar();if(!s||!q)return;let b=s.barco;if(!b){b=s.barco={e:0,t:0,dz:s.dz,nr:0};zaladuj(b);return rozglos()}
      if(b.e===0){if(s.dz%2===1&&s.dz!==b.dz&&s.h>=RUSZA[0]&&s.h<RUSZA[1]&&!naPokladzie()&&!s.wind&&!s.kor?.f&&!questCel('mar')){b.e=1;b.t=teraz();b.dz=s.dz;rozglos()}
        else if(poraNosic(s)&&b.dz!==s.dz&&b.nie!==s.dz&&naPokladzie()&&!s.wind&&!s.kor?.f&&!questCel('mar')&&!q.iz){b.e=3;b.t=teraz();rozglos()}}
      else if(b.e===3){const l=ladunek.wpis().filter(([,o])=>o.m==='b'&&typeof o.s==='number'),n=niesie();if(questCel('mar')||s.kor?.f||!n&&(s.dz%2===0?s.h>=17.25:teraz()-b.t>1.6)||!l.length&&!n){b.e=0;if(l.length)b.nie=s.dz;rozglos()}
        else if(!n&&!q.tr&&hypot(q.x-BRZEG.x,q.z-BRZEG.z)<.7){const m=naPomoscie();if(!m){b.e=0;b.nie=s.dz}else{const o=l[0][1];delete o.s;Object.assign(o,{m:'n',id:'mar',na:m,h:teraz()})}rozglos()}}
      else if(b.e===1){if(questCel('mar')||teraz()-b.t>2.2){b.e=0;rozglos()}else if(!s.wind&&!s.kor?.f&&!q.iz&&hypot(q.x-BRZEG.x,q.z-BRZEG.z)<.7){b.e=2;b.t=teraz();delete b.zal;rozglos()}}
      else{const p=(teraz()-b.t)*GODZ;if(!b.zal&&p>T1+T2+T3*.5){b.zal=1;zaladuj(b);rozglos()}if(p>=RAZEM){b.e=0;b.prz=b.t+RAZEM/GODZ;delete b.zal;rozglos()}}},
    /* Marina na barce: zwraca true, kiedy jej krokiem rządzi rejs, a nie zwykły dzień */
    wiezie(id,q,dt,t){if(id!=='mar')return false;const s=sek;if(s===null||st()?.e!==2){if(wsiad){/* koniec rejsu: stoi na pomoście tam, gdzie zeszła */wsiad=null;q.lodz=0;if(abs(q.x-BRZEG.x)>.5||abs(q.z-BRZEG.z)>.5||q.y>MORZE+2||q.y<MORZE+.9)Object.assign(q,{x:BRZEG.x,z:BRZEG.z,k:PI/2});q.y=W.grunt(q.x,q.z,MORZE+2);q.ide=0;q.mysl=.6}return false}
      if(!wsiad){zycie().stop(q);q.iz=null;q.mpr=null;q.wDomu=false;wsiad={x:hypot(q.x-BRZEG.x,q.z-BRZEG.z)<12?q.x:BRZEG.x,z:hypot(q.x-BRZEG.x,q.z-BRZEG.z)<12?q.z:BRZEG.z,k:q.k}}
      q.lodz=1;const wej=gl(0,3.2,s),zej=gl(RAZEM-3.4,RAZEM-.2,s),na=min(wej,1-zej);let v=0;
      _p.set(RUFA.x,RUFA.y,RUFA.z);g.updateMatrixWorld();g.localToWorld(_p);const kL=g.rotation.y;
      if(na<1){const A=zej>0?BRZEG:wsiad,yA=MORZE+1.14;q.x=mix(A.x,_p.x,na);q.z=mix(A.z,_p.z,na);q.y=mix(yA,_p.y,gl(.30,.72,na))+.16*sin(gl(.22,.80,na)*PI);q.k=zej>0?mix(kL,kL-PI/2,gl(0,.25,zej)):mix(kL+PI/2,kL,gl(.75,1,wej));v=na>0&&na<1?.8:0;q.krok+=dt*3.2}else{q.x=_p.x;q.z=_p.z;q.y=_p.y;q.k=kL}
      q.jest=!!g.visible&&!ja.jask&&hypot(q.x-ja.x,q.z-ja.z)<130;rusz(q,v,t,dt);const C=q.b.chw;if(C&&na>=1){rumpel.updateWorldMatrix(true,false);_q.set(0,.12,.98).applyMatrix4(rumpel.matrixWorld);const a=_q.x-q.x,b=_q.z-q.z,c=cos(-q.k),d=sin(-q.k);C[1].p.set((a*c+b*d)/q.s,(_q.y-q.y)/q.s,(-a*d+b*c)/q.s);C[1].w=1}return true},
    tyk(dt,t,gra){const b=st(),s=rejs(dt),p=!gra||!b?undefined:s===null?{...PORT,v:0,y:0}:tor(s);
      if(p&&!plotno)buduj();if(plotno)wywoz(s,p);g.visible=!!p&&!ja.jask;if(linki)linki.visible=g.visible&&!p.v&&(s===null||s<T1-1.4||s>RAZEM-T5+1.2);
      if(p){const kr=ost===null?0:atan2(sin(p.k-ost),cos(p.k-ost))/max(dt,.001);ost=p.k;const fal=.6+.5*p.v;g.position.set(p.x,MORZE+p.y+sin(t*.9)*.035*fal,p.z);g.rotation.set(sin(t*.72)*.010*fal,p.k,sin(t*.61)*.018*fal+.05*p.v-kl(kr,-.4,.4)*.10);
        const z=p.v;plotno.visible=z>.03;zwoj.visible=!plotno.visible;if(plotno.visible){const e=max(.04,gl(.03,.7,z));plotno.scale.set(1,1,1);plotno.children.forEach(m=>{m.scale.set(1,1,1)});plotno.position.set(REJA[0].x*(1-e),REJA[0].y*0,0);plotno.scale.x=e*(1+.05*sin(t*2.3))}
        rumpel.rotation.y=kl(-kr*1.6,-.45,.45);mP.opacity=.42*z;piana.visible=z>.05}
      else ost=null;
      g.updateMatrixWorld();for(const q of slowa)if(g.visible&&!(q===slowa[4]&&!plotno.visible))q.p.copy(q.l).applyMatrix4(g.matrixWorld);else q.p.set(0,-999,0);if(!gra||!b)return;byla=true},
    opcje(id){if(id!=='mar')return[];return[...(naPokladzie()?[{es:'¿Qué llevas en el barco?',pl:'Co wieziesz na statku?',f:()=>mow('mar','Lo que han pedido en el pueblo. Cada cosa tiene su dueño: si dudas, pregunta.','To, co zamówiono we wsi. Każda rzecz ma właściciela: w razie wątpliwości pytaj.')}]:[]),{es:'¿Cuándo sales al mar?',pl:'Kiedy wypływasz w morze?',f:()=>mow('mar','Un día sí y otro no, por la mañana. Pero con la cubierta llena no salgo.','Co drugi dzień, rano. Ale z pełnym pokładem nie wypływam.')}]},
    ustaw(){const s=S();if(gosc())return;const b=s.barco;if(!b)return;if(b.e===1||b.e===3){if(b.e===1)b.dz=0;b.e=0}else if(b.e===2){/* gra była wyłączona w trakcie rejsu: barka jest już w porcie, z towarem */if(!b.zal)zaladuj(b);b.e=0;delete b.zal}}};
  return T}
