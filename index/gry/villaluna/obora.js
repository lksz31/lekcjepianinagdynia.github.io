/* Gospodarstwo za wsią: obora dwóch krów Maríi, łąka w płocie, chlewik i suszarnia mięsa Pedra.
   Tu są budynki i to, co w nich stoi; krowy, dojenie i świnie ożywia krowy.js. Obora stoi przodem do drogi (+z w jej układzie to północ). */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {kij,obrecz} from './obejscia.js';
import {bezKwiatow} from './izby.js';
const {THREE,V,w,tu,macierz,daj,klocek,decha,walec,toczony,rng,polac,cienPod,domy,przeszkody,slowo}=X,{sin,cos,PI,abs,min,max,tan,hypot,round,atan2}=Math;
const wytnij=(a,b)=>{const m=tu().clone().invert();X.WYCIETE.push({m:m.elements,a,b});bezKwiatow(k=>{const p=V(k.x,0,k.z).applyMatrix4(m);return abs(p.x)<a+.15&&abs(p.z)<b+.15})};
const r=rng(8114),odc=(k,a=.12)=>new THREE.Color(k).multiplyScalar(1-a+r()*a*2),kul=(q,a=1,b=1,c=1,n=14)=>new THREE.SphereGeometry(q,n,max(6,n*.7|0)).scale(a,b,c),na=(x,y,z,ry,f)=>w(macierz(x,y,z,ry),f);
const TY=0xf4ecdc,KA=0xd9cfba,CI=0x6a4e34,JA=0xa87f54,SO=0xd9b862;
/* wymiary obory (połowy długości i głębokości, wysokość muru) oraz przejście na wprost: od drogi na łąkę */
export const OB={x:9,z:42.8,y:.90,A:4.4,B:2.9,H:2.5,dx:.7,P:.09,T:.34};
export const doOb=(a,b)=>[OB.x-a,OB.z-b];/* układ obory → mapa */
/* stanowiska krów w układzie obory: łby do żłobu, czyli w stronę −x */
export const STAN=[1.36,-1.36].map(z=>({x:-2.26,z}));
export const LAKA={wej:[8.3,53.9],pol:.95,l:[[7.1,53.9],[6.7,59.8],[7.3,65.0],[12.2,66.2],[18.2,65.6],[19.4,60],[18.2,54.6]]};
export const CHLEW={x:18.1,z:43.0,y:.86,a:2.1,b:1.45};
export const SECA={x:23.7,z:42.6,y:.95};
/* ściana z otworami: kontur w metrach, wycięcia od samej ziemi należą do konturu, a okienka są dziurami */
function mur(L,h,drzwi,okna,k,szczyt){const T=OB.T,s=new THREE.Shape(),p=[[-L/2,0]];for(const [a,b,y] of drzwi)p.push([a,0],[a,y],[b,y],[b,0]);p.push([L/2,0],[L/2,h]);if(szczyt)p.push([0,h+szczyt]);p.push([-L/2,h]);p.forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));
  for(const [a,b,c,d] of okna){const o=new THREE.Path();o.moveTo(a,c);o.lineTo(a,d);o.lineTo(b,d);o.lineTo(b,c);o.closePath();s.holes.push(o)}
  const g=new THREE.ExtrudeGeometry(s,{depth:T,bevelEnabled:false}),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*.42,u.getY(i)*.42);daj('tynk',g.translate(0,0,-T/2),0,0,0,0,0,0,k)}
const kamien=(a,b,c)=>daj('mur',klocek(a,b,c,.8),0,0,0,(r()-.5)*.03,0,(r()-.5)*.02,odc(KA,.12));
/* węgary z kamieni i drewniane nadproże wokół przejścia */
const wegary=(a,b,h,z)=>{for(const [x,e] of [[a,-1],[b,1]])for(let i=0;i<5;i++)na(x+e*(.10+(i%2)*.07),.05+h/5*(i+.5),z,0,()=>kamien(.30+(i%2)*.14,h/5-.02,OB.T+.10));daj('drewno',klocek(b-a+.9,.22,OB.T+.12),(a+b)/2,h+.10,z,0,0,0,CI)};
const zdzbla=(n,x,z,a,b,y,k=SO,g=.0034)=>{for(let i=0;i<n;i++){const d=.14+r()*.16;daj('kolor',walec(g*.8,g,d,4),x+(r()-.5)*2*a,y+r()*.03,z+(r()-.5)*2*b,r()*6.3,PI/2-.06+(r()-.5)*.24,0,odc(k,.16))}};
/* kopka: spłaszczona kula o poszarpanym brzegu, obłożona źdźbłami */
const kopka=(R,h,k,n)=>{const g=new THREE.SphereGeometry(R,26,12,0,PI*2,0,PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=atan2(x,z),q=1+.10*sin(a*5+1)+.06*sin(a*11);p.setXYZ(i,x*q,y*h/R*(1+.10*sin(a*4+y*9)),z*q)}g.computeVertexNormals();daj('kolor',g,0,0,0,0,0,0,k);for(let i=0;i<n;i++){const a=r()*6.283,b=Math.acos(r()*.96),x=sin(b)*sin(a),y=cos(b),z=sin(b)*cos(a);daj('kolor',walec(.0032,.004,.20+r()*.20,4),x*R*.98,y*h*.97+.01,z*R*.98,a+r()-.5,PI/2-.5+b*.5*(r()<.5?1:-.4),0,odc(k,.18))}};
export const lechera=(k=0xb8bec4)=>{daj('gladki',toczony([[0,0],[.13,0],[.145,.03],[.145,.32],[.09,.41],[.075,.45],[.095,.47],[.095,.50],[0,.51]],24),0,0,0,0,0,0,k);for(const e of [-1,1])daj('metal',new THREE.TorusGeometry(.042,.009,7,14),e*.14,.36,0,0,0,0,0x9aa2a8);for(const y of [.04,.31])daj('metal',obrecz(.146,.004,28).rotateX(PI/2),0,y,0,0,0,0,0x9aa2a8);daj('metal',new THREE.TorusGeometry(.028,.008,7,12),0,.53,0,0,0,0,0x9aa2a8)};
export const cubo=(k=0xc4ccd0)=>{daj('metal',toczony([[0,0],[.098,0],[.128,.215],[.137,.222],[.132,.230],[.121,.220],[.092,.010],[0,.010]],26),0,0,0,0,0,0,k);daj('metal',obrecz(.112,.004,26).rotateX(PI/2),0,.10,0,0,0,0,0x9aa4aa)};
export const taburete=(h=.30)=>{daj('drewno',walec(.155,.145,.034,20),0,h,0,0,0,0,0xb98a5a);for(let i=0;i<3;i++){const a=i*2.094+.5;kij(sin(a)*.085,h-.01,cos(a)*.085,sin(a)*.150,0,cos(a)*.150,.013,0x8a6440)}};
function obora(){const {A,B,H,dx,T}=OB,s=.42,sk=(B+.52)/cos(s),top=H+tan(s)*B,g=2*B+T,L=2*A+T;
  w(macierz(OB.x,OB.y,OB.z,PI),()=>{
    /* mury; od strony stanowisk tylko wąskie szpary, żeby krowom było ciepło, a w kąciku na mleko okienko na północ */
    na(0,0,B,0,()=>mur(L,H,[[dx-1.1,dx+1.1,2.24]],[[-3.16,-2.98,1.35,1.95],[-1.70,-1.52,1.35,1.95],[2.85,3.55,1.25,1.85]],TY));
    na(0,0,-B,0,()=>mur(L,H,[[dx-.95,dx+.95,2.24]],[[-3.16,-2.98,1.35,1.95],[-1.70,-1.52,1.35,1.95],[3.05,3.40,1.35,1.80]],TY));
    for(const e of [-1,1])na(e*A,0,0,PI/2,()=>mur(g-2*T,H,[],[[-.17,.17,H+.30,H+.64]],TY,tan(s)*(g/2-T)));
    for(const e of [-1,1])for(const q of [-1,1])for(let i=0;i<7;i++)na(e*(A+.02),.17+i*.345,q*(B+.02),0,()=>kamien(i%2?.62:.44,.33,i%2?.44:.62));
    /* podmurówka z polnych kamieni */
    for(const [x0,x1,z,o] of [[-A,dx-1.35,B,0],[dx+1.35,A,B,0],[-A,dx-1.2,-B,0],[dx+1.2,A,-B,0],[-B,B,-A,1],[-B,B,A,1]])for(let j=0;j<2;j++){let x=x0+.32+(j%2)*.12;while(x<x1-.30){const b=.30+r()*.22;const d=(z<0?-1:1)*(abs(z)+T/2-.035);o?na(d,.13+j*.27,x+b/2,PI/2,()=>kamien(b-.02,.25,.14)):na(x+b/2,.13+j*.27,d,0,()=>kamien(b-.02,.25,.14));x+=b}}
    wegary(dx-1.1,dx+1.1,2.24,B);wegary(dx-.95,dx+.95,2.24,-B);for(const [x,q] of [[3.2,B],[3.22,-B]])daj('drewno',klocek(q>0?1.0:.65,.10,T+.06),x,q>0?1.90:1.86,q,0,0,0,CI);for(const x of [3.03,3.2,3.37])daj('zelazo',walec(.009,.009,.62,8),x,1.55,B);
    /* dach: krokwie, jętki i dachówka */
    for(const e of [0,PI])polac(0,top+.10,0,2*A+.8,sk,s,e);for(let i=0;i<=10;i++){const x=-A+.12+i*(2*A-.24)/10;for(const e of [-1,1])daj('drewno',klocek(.085,.12,sk-.06),x,top-.02-tan(s)*(B+.46)/2,e*(B+.46)/2,0,e*s,0,odc(0x7a5a3c,.08))}daj('drewno',klocek(2*A+.5,.16,.12),0,top-.03,0,0,0,0,CI);
    for(const x of [-2.9,-1.05,2.45])daj('drewno',klocek(.17,.20,2*B+.1),x,H-.02,0,0,0,0,odc(CI,.06));for(const e of [-1,1])daj('drewno',klocek(2*A,.12,.16),0,H+.02,e*(B-.02),0,0,0,CI);
    /* posadzka z płaskich kamieni, rynsztok za krowami i pochylnie przed wejściami */
    daj('mur',klocek(2*A,.10,2*B),0,.015,0,0,0,0,0xa89c86);for(let i=0;i<12;i++)for(let j=0;j<12;j++){const x=-1.02+(i+.5)*(A+1.02)/12,z=-B+T/2+(j+.5)*(2*B-T)/12;daj('mur',klocek(.42,.03,.42,1.1),x+(r()-.5)*.02,.072+r()*.010,z+(r()-.5)*.02,(r()-.5)*.06,0,0,odc(0xc0b49c,.13))}
    daj('mur',klocek(.26,.03,2*B-T),-1.18,.062,0,0,0,0,0x7a6a54);
    for(const [z,h] of [[B+.62,-.055],[-B-.50,-.01]])for(let i=0;i<5;i++)daj('mur',klocek(.44,.10,1.0,.8),dx-.88+i*.44+(r()-.5)*.02,h+(r()-.5)*.01,z,(r()-.5)*.03,z>0?.10:-.05,0,odc(KA,.12));
    W.podloga(0,OB.P,0,2*A,2*B);
    const S=(a,b,c,d)=>W.sciana(a,b,c,d,T/2+.02);S(-A,B,dx-1.15,B);S(dx+1.15,B,A,B);S(-A,-B,dx-1.0,-B);S(dx+1.0,-B,A,-B);S(-A,-B,-A,B);S(A,-B,A,B);
    /* stanowiska: ściółka, żłób z sianem, ścianka z desek, kółka do uwiązania */
    for(const q of STAN){daj('kolor',klocek(2.72,.05,2.36),-2.66,.095,q.z*.995,0,0,0,0xc9a650);zdzbla(150,-2.62,q.z,1.32,1.12,.125)}
    na(-A+.42,0,0,0,()=>{for(let i=0;i<9;i++)daj('mur',klocek(.13,.60,.58,.8),.30,.33,-2.32+i*.58,0,0,0,odc(0xd2c6ae,.09));daj('drewno',decha(5.22,.13,.045).rotateY(PI/2),.30,.66,0,0,0,0,JA);daj('mur',klocek(.44,.40,5.2),0,.20,0,0,0,0,0x9a8e78);for(const z of [-1.9,-.9,.75,1.75])na(.02,.36,z,z*3,()=>kopka(.42,.24,0xb9a852,34));for(const z of [STAN[0].z,STAN[1].z]){daj('zelazo',obrecz(.050,.008,18),.375,.50,z,PI/2,0,0,0x55504a)}
      slowo('el pesebre','żłób',.1,.62,0,.5);slowo('el heno','siano',0,.62,1.75,.35);slowo('la argolla','żelazne kółko do uwiązania',.38,.50,STAN[0].z,.09)});
    for(let i=0;i<8;i++)daj('drewno',decha(1.02+(i%3)*.02,.225,.035),-3.72+i*.235,.62,0,0,0,PI/2,odc(JA,.10));for(const y of [.32,.95])daj('drewno',klocek(1.95,.09,.05),-2.92,y,.035,0,0,0,CI);daj('drewno',klocek(.13,1.32,.13),-1.96,.70,0,0,0,0,CI);for(const x of [-3.6,-2.8,-2.0])przeszkoda2(x,0,.16);przeszkoda2(-3.95,0,.30);
    slowo('la paja','słoma',-2.2,.16,1.9,.5);slowo('el establo','obora',0,1.9,B+.3,2.2,3.4);slowo('la viga','belka',-1.05,H-.02,.4,.35);
    /* kącik na mleko: kamienna ława, zimna woda w korycie i miarki na hakach */
    na(A-T/2-.30,0,-.35,-PI/2,()=>{for(const e of [-1.05,0,1.05])daj('mur',klocek(.18,.72,.52),e,.42,0,0,0,0,odc(KA,.06));daj('mur',klocek(2.5,.09,.62),0,.82,0,0,0,0,0xe2dac8);
      na(-.86,.865,0,.4,()=>lechera());na(-.48,.865,-.06,1.7,()=>lechera(0xaeb6bc));slowo('la lechera','kanka na mleko',-.68,1.15,0,.32);
      na(.10,.865,.06,0,()=>{cubo();/* cedzak z płótnem na wiadrze */daj('metal',toczony([[.062,.20],[.150,.285],[.158,.290],[.154,.296],[.058,.206]],26),0,0,0,0,0,0,0xaab4ba);const p=new THREE.CircleGeometry(.150,30).rotateX(-PI/2),q=p.attributes.position;for(let i=0;i<q.count;i++){const d=hypot(q.getX(i),q.getZ(i));q.setY(i,.286-.055*(1-(d/.15)**2)+.004*sin(atan2(q.getX(i),q.getZ(i))*9))}p.computeVertexNormals();daj('kolor',p,0,0,0,0,0,0,0xfaf6ec);for(let i=0;i<9;i++){const a=i/9*6.283;daj('kolor',klocek(.05,.075,.004),sin(a)*.156,.262,cos(a)*.156,a,.10,(r()-.5)*.2,0xf4eee0)}});slowo('el colador','cedzak',.10,1.15,.06,.17);
      for(const [x,q,k] of [[.52,.062,.11],[.70,.048,.085],[.85,.036,.066]])na(x,.865,.04,x*5,()=>{daj('metal',toczony([[0,0],[q,0],[q,k],[q*1.06,k+.004],[q*.94,k+.002],[q*.93,.006],[0,.006]],20),0,0,0,0,0,0,0xb4bcc2);daj('metal',new THREE.TorusGeometry(k*.36,.0045,7,14,PI),q,k*.52,0,0,0,-PI/2,0x9aa4aa)});slowo('la medida','miarka',.66,.93,.04,.15);
      /* na ścianie: półka z glinianymi dzbanami i skopek */daj('drewno',decha(1.9,.035,.24),-.10,1.62,-.18,0,0,0,JA);for(const x of [-.85,.65])daj('drewno',klocek(.04,.18,.20),x,1.52,-.18,0,0,0,CI);for(const [x,k,s_] of [[-.75,0xb5613c,1],[-.42,0xc87850,.84],[-.12,0xa8542f,1.1],[.28,0xd9c39a,.9]])na(x,1.638,-.17,x*4,()=>{daj('gladki',toczony([[0,0],[.055,0],[.090,.07],[.082,.15],[.048,.20],[.058,.235],[.050,.235],[.040,.20],[0,.19]].map(p=>p.map(c=>c*s_)),24),0,0,0,0,0,0,k);daj('gladki',new THREE.TorusGeometry(.050*s_,.010*s_,8,16,PI*1.1),.066*s_,.155*s_,0,0,0,-PI/2+.1,k)});slowo('la jarra','dzban',-.12,1.76,-.17,.16);
      przeszkodaL(-1.1,0,1.1,0,.34)});
    /* koryto z zimną wodą: kanki stoją w nim aż po szyjkę, bo mleko ma się nie zsiąść */
    na(3.45,0,B-T/2-.42,0,()=>{for(const e of [-1,1]){daj('mur',klocek(1.24,.40,.11),0,.26,e*.31,0,0,0,0xcabfa8);daj('mur',klocek(.11,.40,.52),e*.565,.26,0,0,0,0,0xcabfa8)}daj('mur',klocek(1.1,.10,.56),0,.10,0,0,0,0,0x8a8070);daj('mokra',klocek(1.02,.012,.52),0,.385,0,0,0,0,0x6f98a2);na(-.27,.07,.02,.7,()=>lechera(0xb2bac0));na(.16,.07,-.03,2,()=>lechera());slowo('el agua fría','zimna woda',.38,.40,.08,.16);przeszkoda2(-.3,0,.36);przeszkoda2(.3,0,.36)});
    /* siano w kącie, a obok widły, łopata i miotła */
    na(3.35,.08,-B+1.02,0,()=>{kopka(.86,1.05,0xb8a64e,150);slowo('el montón de heno','kopka siana',0,.75,0,.7);przeszkoda2(0,0,.78)});zdzbla(60,2.5,-1.9,.5,.8,.095,0xb8a64e);
    na(1.92,0,-B+T/2+.06,0,()=>{na(0,0,.12,0,()=>{kij(0,.02,.05,-.02,1.32,-.08,.0145,0xb98a5a);w(macierz(-.022,1.32,-.085,0,-.10,0),()=>{daj('zelazo',walec(.012,.016,.10,8),0,.03,0);for(const x of [-.075,-.025,.025,.075])kij(x*.8,.09,0,x,.36,.05,.0052,0x5a564e,'zelazo');daj('zelazo',klocek(.16,.014,.014),0,.09,0)})});slowo('la horca','widły do siana',-.02,1.45,.05,.22)});
    /* drzwi od strony łąki: furtka z desek rusza się, robi ją krowy.js */
    wytnij(A+.1,B+.1);cienPod(0,0,2*A+.3,2*B+.3);domy.push({x:OB.x,z:OB.z,r:hypot(A,B)*.80,h:top})});
  for(const [a,b,q] of [[dx,B+1.4,1.6],[dx,B+3.2,1.5],[dx,-B-1.5,1.7],[dx,-B-3.4,1.7],[dx,-B-5.2,1.5],[dx,-B-7.2,1.6]]){const [x,z]=doOb(a,b);X.WYDEPTANE.push([x,z,q])}}
function przeszkoda2(x,z,q){const p=V(x,0,z).applyMatrix4(tu());przeszkody.push({x:p.x,z:p.z,r:q})}
function przeszkodaL(a,b,c,d,q){W.sciana(a,b,c,d,q)}
/* płot z okorowanych żerdzi: krzywe słupki, dwie poprzeczki, a na nich gdzieniegdzie kępka sierści */
function plot(){const l=LAKA.l,[gx,gz]=LAKA.wej,p=LAKA.pol,odc_=[[gx+p,gz],...l.slice().reverse(),[gx-p,gz]];/* od jednego słupka furtki dookoła do drugiego */
  const pk=[];for(let i=0;i<odc_.length-1;i++){const [a,b]=odc_[i],[c,d]=odc_[i+1],n=max(1,round(hypot(c-a,d-b)/1.85));for(let j=0;j<n;j++)pk.push([a+(c-a)*j/n,b+(d-b)*j/n])}pk.push(odc_.at(-1));
  pk.forEach(([x,z],i)=>{const y=W.ziemia(x,z),kr=i===0||i===pk.length-1,h=kr?1.32:1.10+r()*.10;w(macierz(x,y,z,r()*6),()=>daj('kora',walec(kr?.075:.050,kr?.085:.060,h+.3,9),0,h/2-.15,0,0,(r()-.5)*.05,(r()-.5)*.05,odc(0x9a7a56,.10)));przeszkody.push({x,z,r:.10});
    if(i<pk.length-1){const [c,d]=pk[i+1],y2=W.ziemia(c,d);for(const h2 of [.46,.92])kij(x,y+h2+(r()-.5)*.05,z,c,y2+h2+(r()-.5)*.05,d,.030+r()*.008,odc(0xa88862,.12),'kora',.026);W.sciany.push({x1:x,z1:z,x2:c,z2:d,r:.08,y})}});
  {const [x,z]=l[2];slowo('la cerca','płot, ogrodzenie',(l[2][0]+l[1][0])/2,W.ziemia(x,z)+.8,(l[2][1]+l[1][1])/2,.9);slowo('el prado','łąka',13,W.ziemia(13,60)+.05,60,2.4)}
  /* poidło z jednego kamienia i bryła soli na paliku */
  {const x=15.9,z=55.9,y=W.ziemia(x,z);w(macierz(x,y,z,.16),()=>{for(const e of [-1,1]){daj('mur',klocek(1.7,.50,.13),0,.22,e*.30,0,0,0,0xc8bda6);daj('mur',klocek(.13,.50,.50),e*.785,.22,0,0,0,0,0xc8bda6)}daj('mur',klocek(1.5,.1,.5),0,.05,0,0,0,0,0x8a8070);daj('mokra',klocek(1.46,.012,.49),0,.40,0,0,0,0,0x5f8f94);for(let i=0;i<9;i++)daj('kolor',kul(.05,1.6,.25,1,8),(r()-.5)*1.5,.47,(r()<.5?-1:1)*.31,r()*6,0,0,0x7a8a4a);slowo('el abrevadero','poidło dla zwierząt',0,.42,0,.6);for(const q of [-.5,0,.5])przeszkoda2(q,0,.34)});X.WYDEPTANE.push([x,z+.9,1.5])}
  {const x=10.4,z=63.6,y=W.ziemia(x,z);w(macierz(x,y,z,.5),()=>{daj('kora',walec(.05,.06,.95,9),0,.42,0,0,0,0,0x9a7a56);daj('gladki',new THREE.IcosahedronGeometry(.135,2).scale(1,.8,1.05),0,.96,0,.4,0,0,0xf0dcd4);slowo('la piedra de sal','bryła soli do lizania',0,.96,0,.17)});przeszkody.push({x,z,r:.14});X.WYDEPTANE.push([x,z,1.2])}
  X.WYDEPTANE.push([gx,gz+1.4,1.6])}
/* chlewik: niska kamienna chatka z półokrągłym wejściem, przed nią podwórko za murkiem i błoto */
function chlewik(){const {x,z,y,a,b}=CHLEW;w(macierz(x,y,z,PI),()=>{wytnij(a+.3,b+.3);
  const kam=(X_,Z,k,n=3,h=.25,b_=.40)=>{for(let j=0;j<n;j++)na(X_,.08+j*h+(r()-.5)*.02,Z,k+(r()-.5)*.10,()=>daj('mur',klocek(b_*(.85+r()*.35),h+.02,.30+r()*.05,.9),0,0,0,0,(r()-.5)*.05,(r()-.5)*.05,odc(0xd0c4ac,.15)))};
  for(const [x0,z0,x1,z1] of [[-a,b,a,b],[a,b,a,-b],[-a,-b,-a,b]]){const L=hypot(x1-x0,z1-z0),n=round(L/.42),k=atan2(-(z1-z0),x1-x0);for(let i=0;i<=n;i++)kam(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n,k);W.sciana(x0,z0,x1,z1,.17)}
  slowo('la pocilga','chlewik',0,.85,b+.2,1.2,1.4);
  /* chatka zajmuje tylną część podwórka */
  na(-.85,0,-b-.35,0,()=>{const h=1.12,A=1.18,B=.82;for(const e of [-1,1])for(let i=0;i<5;i++)kam(e*A,-B+i*.41,PI/2,5,.24,.42);for(let i=0;i<7;i++)kam(-A+i*.393,-B,0,5,.24,.42);for(const e of [-1,1])for(let i=0;i<2;i++)kam(e*(A-.08-i*.38),B,0,5,.24,.40);daj('drewno',klocek(1.5,.16,.34),0,h-.02,B,0,0,0,CI);daj('kolor',klocek(1.3,h,.04),0,h/2,-B+.20,0,0,0,0x2a221c);
    const s=.34,sk=(B+.30)/cos(s),t=h+.10+tan(s)*B;for(const e of [0,PI])polac(0,t+.08,0,2*A+.6,sk,s,e);for(const e of [-1,1]){const q=new THREE.Shape([[-B,0],[B,0],[0,tan(s)*B+.06]].map(p=>new THREE.Vector2(...p)));daj('mur',new THREE.ExtrudeGeometry(q,{depth:.26,bevelEnabled:false}),e*A-.13,h,0,PI/2,0,0,0xcabea6)}
    daj('kolor',klocek(2*A-.2,.05,2*B),0,.03,0,0,0,0,0xb8963e);zdzbla(70,0,.2,.9,.8,.06);W.sciana(-A,-B,A,-B,.17);W.sciana(-A,-B,-A,B,.17);W.sciana(A,-B,A,B,.17);W.sciana(-A,B,-.42,B,.17);W.sciana(.42,B,A,B,.17);wytnij(1.25,.95);cienPod(0,0,2.5,1.9);const c=V(0,0,0).applyMatrix4(tu());domy.push({x:c.x,z:c.z,r:1.1,h:1.8})});
  kam(1.30,-b,0);kam(.80,-b,0);kam(1.72,-b,0);W.sciana(.4,-b,a,-b,.17);
  /* błoto i koryto przy murku od strony drogi */
  daj('mokra',new THREE.CircleGeometry(.92,30).rotateX(-PI/2).scale(1.15,1,.72),.75,.022,-.35,0,0,0,0x5e4632);daj('kolor',new THREE.CircleGeometry(1.15,30).rotateX(-PI/2).scale(1.25,1,.85),.70,.014,-.35,0,0,0,0x7a5c40);slowo('el barro','błoto',.9,.03,-.35,.5);
  na(-.75,0,b-.42,0,()=>{for(const e of [-1,1]){daj('drewno',decha(1.25,.03,.24),0,.17,e*.10,0,e*.72,0,odc(0x8a6440));daj('drewno',klocek(.03,.26,.42),e*.62,.14,0,0,0,0,CI)}daj('kolor',klocek(1.18,.02,.20),0,.17,0,0,0,0,0x9a7a48);for(const [q,k] of [[-.4,0xe0803a],[-.15,0xb8d070],[.12,0xd8c070],[.36,0xc8502e],[.0,0x8fb050]])daj('kolor',kul(.034,1.3,.7,1,9),q,.195,(r()-.5)*.1,r()*6,0,0,k);slowo('el comedero','koryto do karmienia',0,.22,0,.4);W.sciana(-.55,0,.55,0,.16)})});
  for(const [p,q,s] of [[x+.2,z-.2,2.7],[x,z-2.4,1.3]])X.WYDEPTANE.push([p,q,s])}
/* suszarnia: kamienny dół, ściany z listew, przez które wieje; szynki wiszą tu od zimy */
export const jamon=(s=1)=>{const k=0x8a4a2c;daj('gladki',toczony([[0,-.26],[.06,-.255],[.115,-.20],[.130,-.12],[.105,.0],[.060,.12],[.034,.22],[.026,.30],[0,.31]].map(p=>p.map(c=>c*s)),24).scale(1,1,.62),0,0,0,0,0,0,k);daj('gladki',kul(.10*s,1,1.2,.30,16),.012*s,-.10*s,.052*s,0,0,.15,0xd8b27c);daj('kolor',kul(.030*s,.9,1.6,1.1,10),0,.345*s,.006*s,0,0,0,0x2e2824);kij(0,.36*s,0,0,.50*s,0,.004,0xd8c8a0,'lina');daj('lina',obrecz(.030*s,.004,14),0,.34*s,0,0,PI/2,0,0xd8c8a0)};
const chorizos=n=>{for(let i=0;i<n;i++){const y=-.03-i*.135;for(let j=0;j<5;j++)daj('gladki',kul(.026,1,1.25,1,10),.010*sin(j*1.2+i),y-.012-j*.023,.006*cos(j+i),0,0,0,odc(0xa8402a,.10));daj('lina',obrecz(.012,.003,8).rotateX(PI/2),0,y,0,0,0,0,0xe8dcc0)}};
function suszarnia(){const {x,z,y}=SECA,A=1.5,B=1.35,H=2.15,s=.42,sk=(B+.42)/cos(s),top=H+tan(s)*B;w(macierz(x,y,z,PI),()=>{
  daj('mur',klocek(2*A+.3,.32,2*B+.3),0,-.09,0,0,0,0,0xb8ac94);for(let i=0;i<6;i++)for(let j=0;j<5;j++)daj('mur',klocek(.49,.03,.52,1.1),-A+.25+i*.5,.075+r()*.01,-B+.27+j*.54,(r()-.5)*.05,0,0,odc(0xc4b8a0,.12));W.podloga(0,.085,0,2*A,2*B);
  for(const e of [-1,1])for(const q of [-1,1])daj('drewno',klocek(.13,H,.13),e*A,H/2,q*B,0,0,0,CI);
  const lis=(x0,z0,x1,z1,y0)=>{const L=hypot(x1-x0,z1-z0),n=round(L/.115),k=atan2(-(z1-z0),x1-x0);for(let i=0;i<n;i++){const u=(i+.5)/n;daj('drewno',klocek(.062,H-y0,.022),x0+(x1-x0)*u,(H+y0)/2,z0+(z1-z0)*u,k,0,(r()-.5)*.01,odc(0xb8906a,.12))}for(const h of [y0+.04,1.45,H-.06])daj('drewno',klocek(L,.08,.05),(x0+x1)/2,h,(z0+z1)/2,k,0,0,CI)},
    niski_=(x0,z0,x1,z1)=>{const L=hypot(x1-x0,z1-z0),n=round(L/.42),k=atan2(-(z1-z0),x1-x0);for(let i=0;i<n;i++)for(let j=0;j<3;j++)na(x0+(x1-x0)*(i+.5+(j%2)*.0)/n,.14+j*.25,z0+(z1-z0)*(i+.5)/n,k,()=>kamien(L/n-.01,.245,.24));W.sciana(x0,z0,x1,z1,.15)};
  for(const l of [[-A,-B,A,-B],[-A,-B,-A,B],[A,-B,A,B],[-A,B,-.62,B],[.62,B,A,B]]){niski_(...l);lis(...l,.78)}for(const e of [-1,1])daj('drewno',klocek(.10,H,.12),e*.62,H/2,B,0,0,0,CI);daj('drewno',klocek(1.4,.14,.14),0,2.0,B,0,0,0,CI);
  for(const e of [-1,1]){const q=new THREE.Shape([[-B-.06,0],[B+.06,0],[0,tan(s)*(B+.06)]].map(p=>new THREE.Vector2(...p)));daj('drewno',new THREE.ExtrudeGeometry(q,{depth:.05,bevelEnabled:false}),e*A-.025,H,0,PI/2,0,0,0x9a7650)}for(const e of [0,PI])polac(0,top+.09,0,2*A+.6,sk,s,e);
  /* żerdzie i to, co na nich wisi */
  for(const q of [-.62,.18])daj('drewno',walec(.028,.028,2*A,10).rotateZ(PI/2),0,H-.10,q,0,0,0,0x8a6440);
  for(const [q,s_,k] of [[-1.15,1,.2],[-.72,.94,-.1],[-.28,1.05,.25],[.18,.92,-.2]])na(q,H-.60,-.62,k,()=>jamon(s_));slowo('el jamón','szynka dojrzewająca',-.5,H-.68,-.60,.45);for(const q of [.55,.70,.86,1.02,1.18])na(q,H-.13,-.62,q*4,()=>chorizos(4+round(q*3)%2));slowo('el chorizo','kiełbasa paprykowa',.86,H-.42,-.62,.26);
  for(const q of [-1.1,-.92])na(q,H-.13,.18,0,()=>{kij(0,0,0,0,-.10,0,.003,0xe8dcc0,'lina');daj('gladki',kul(.042,1,5.0,1,14),0,-.30,0,0,0,0,0x7a3226);for(let i=0;i<5;i++)daj('lina',obrecz(.043,.003,14).rotateX(PI/2),0,-.16-i*.07,0,0,0,0,0xe8dcc0)});slowo('el lomo','suszony schab',-1.0,H-.42,.18,.2);
  /* stół do krojenia, nóż, skrzynia z solą i waga na haku */
  na(.92,0,-.92,0,()=>{daj('drewno',klocek(.96,.07,.56),0,.80,0,0,0,0,0xc49a68);for(const e of [-1,1])for(const q of [-1,1])daj('drewno',klocek(.07,.72,.07),e*.40,.42,q*.20,0,0,0,CI);na(.16,.84,.05,.5,()=>{daj('zelazo',klocek(.20,.030,.003).rotateX(PI/2),.02,.004,0,0,0,0,0xc8d0d4);daj('drewno',klocek(.11,.022,.026),-.13,.010,0,0,0,0,0x4a3422)});na(-.22,.835,0,.2,()=>{daj('drewno',klocek(.36,.025,.24),0,.012,0,0,0,0,0xa87848);daj('gladki',kul(.075,1.5,.62,1,16),0,.065,0,0,0,0,0x8a3a28);daj('gladki',walec(.050,.050,.010,20).rotateZ(PI/2),.115,.063,0,0,0,0,0xb8584a)});slowo('el cuchillo','nóż',.16,.85,.05,.13);slowo('la mesa de cortar','stół do krojenia',0,.76,.28,.3);W.sciana(-.4,0,.4,0,.24)});
  na(-.98,0,.92,0,()=>{for(const e of [-1,1]){daj('drewno',klocek(.74,.40,.035),0,.28,e*.24,0,0,0,JA);daj('drewno',klocek(.035,.40,.46),e*.355,.28,0,0,0,0,JA)}daj('kolor',klocek(.68,.26,.44),0,.26,0,0,0,0,0xf4f0ea);{const g=new THREE.PlaneGeometry(.68,.44,16,12).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,.40+.022*sin(p.getX(i)*13+1)*cos(p.getZ(i)*15)+r()*.006);g.computeVertexNormals();daj('kolor',g,0,0,0,0,0,0,0xfaf8f4)}slowo('la sal','sól',0,.42,0,.28);przeszkoda2(0,0,.34)});
  wytnij(A+.15,B+.15);slowo('el secadero','suszarnia mięsa',0,2.4,B+.1,1.0,3.0);cienPod(0,0,2*A+.2,2*B+.2);domy.push({x,z,r:1.6,h:top})});
  X.WYDEPTANE.push([x,z-B-1.1,1.4],[x-1.4,z-B-3.0,1.2])}
export function gospodarstwo(){obora();plot();chlewik();suszarnia();
  /* czy ktoś jest w środku: wtedy jest ciemniej, a słońce wpada przejściami i szparami */
  const {A,B,H,dx,T}=OB;W.wnetrza.push({id:'establo',x:OB.x,z:OB.z,m:macierz(OB.x,OB.y,OB.z,PI).clone().invert(),a:A-T/2+.04,b:B-T/2+.04,y0:OB.y+OB.P,y1:OB.y+H+1.2,dach:true,okna:[[dx,B,0,-1],[dx,-B,0,1],[3.2,B,0,-1],[-3.07,B,0,-1],[-1.6,-B,0,1]],yo:0})}
