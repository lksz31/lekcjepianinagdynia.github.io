/* Własna działka. Nie ma gotowych pól: kto ma pozwolenie, chodzi z nim po okolicy, a na ziemi widać zarys działki tam,
   gdzie patrzy. Miejsce można zająć, jeśli nie wchodzi na cudzą ziemię, drogę ani wodę i nie leży na skarpie.
   Potem teren równa się łopatą, kawałek po kawałku, i dopiero na równym staje dom. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {MIEJSCE,SCHOWKI} from './obejscia.js';
import {jezD,bagD,strumyk,nadJaskinia,lejD} from './kras.js';
import {mokroD} from './dorzecze.js';
const {THREE,V,kl,gl,mix,mat,daj,walec,klocek,grupa,w,macierz,scena,przeszkody,GS,gX,gZ}=X,{sin,cos,hypot,abs,round,floor,min,max,PI}=Math;
/* prostokąt działki względem środka domu: przód (brama) po stronie +z */
export const PR={x0:-7.5,x1:7.5,z0:-5,z1:13},KOL=5,RZ=6,PR_K=3,CIOSY=3,CENA=200;
const DOM=[4.4,3.4];
/* tak stały działki, zanim każdy wybierał miejsce; stare zapisy z rozpoczętą budową zostają na nich */
const STARE=[[15,42,-PI/2,.8],[-15,38,PI/2,.6],[-15,55,PI/2,1],[16,60,-PI/2,1.2]];
export const sw=(d,a,b)=>[d[0]+a*cos(d[2])+b*sin(d[2]),d[1]-a*sin(d[2])+b*cos(d[2])];
export const lok=(d,x,z)=>{const a=x-d[0],b=z-d[1],c=cos(d[2]),s=sin(d[2]);return[a*c-b*s,a*s+b*c]};
const wPr=(a,b,m=0)=>a>PR.x0-m&&a<PR.x1+m&&b>PR.z0-m&&b<PR.z1+m;
/* grządki we własnym ogrodzie: sześć z przodu, po lewej od ścieżki */
/* kozioł do piłowania drewna stoi w głębi podwórza, przy boku domu */
export const KOZIOL=[5.95,7.4];
export const grzadkaXZ=(d,i)=>sw(d,[-6,-3.9][i%2],[6.4,8.7,11][i/2|0]);
/* czyja to ziemia: [x, z, promień albo prostokąt, zdanie] */
/* stare domy na górze (monte.js); osobno, bo o CUDZE pytają też losowania roślin */
export const CUDZE_GORA=[[-24.2,94.4,7,'Aquí vivían los Aguadores.','Tu mieszkali Los Aguadores.'],[-31,8,5.5,'Esta casa era de dos hermanas.','Ten dom należał do dwóch sióstr.'],[-34,23,6,'Aquí dormían las ovejas.','Tu spały owce.'],[34,-6,5,'Aquí lavaba Herminia.','Tu prała Herminia.'],[159,-36,8,'Esta casa es del faro.','Ten dom należy do latarni.'],[152,33.6,6.5,'Aquí estaba la venta.','Tu był zajazd.'],[144.5,35,6,'Aquí descargaban los mulos.','Tu rozładowywano muły.'],[39,58,6,'Aquí vivían los Silleros.','Tu mieszkali Los Silleros.'],[-39,82,6,'Aquí vivían los mineros.','Tu mieszkali górnicy.'],[-39,90,6,'Aquí vivían los mineros.','Tu mieszkali górnicy.'],[-39,98,6,'Aquí vivían los mineros.','Tu mieszkali górnicy.'],[-39,106,6,'Aquí vivían los mineros.','Tu mieszkali górnicy.'],[178,-12,8,'Aquí vivía Higinio.','Tu mieszkał Higinio.'],[173.9,-3.5,7,'Esto es la era.','To jest klepisko.'],[131.4,87.4,6,'Este arco es muy antiguo.','Ten łuk jest bardzo stary.']];
export const CUDZE=[[-52,14,15,'Aquí vive tía Rosa.','Tu mieszka ciocia Rosa.'],[-63,3,13,'Este olivar es de tía Rosa.','Ten gaj oliwny należy do cioci Rosy.'],[-42,31,6,'Estos naranjos son de tía Rosa.','Te drzewka pomarańczowe są cioci Rosy.'],[-62.5,24.5,5,'Aquí viven las abejas.','Tu mieszkają pszczoły.'],[-42,64,13,'Este campo es de María.','To pole należy do Maríi.'],[-37.6,94,4,'El heno es de María.','Siano należy do Maríi.'],[-57,62,5,'El heno es de María.','Siano należy do Maríi.'],[-63,41,8,'Aquí pastan las vacas.','Tu pasą się krowy.'],
 [33,23,11.5,'Este taller es de Pedro.','To warsztat Pedra.'],[152,-34,15,'Esto es del faro.','To teren latarni.'],[151,-68,20,'Esto es del faro.','To teren latarni.'],[140,66,12,'Esto es del molino.','To teren młyna.'],[151,76,10,'Aquí vive la familia del molino.','Tu mieszka rodzina z młyna.'],[150.5,61.8,6.5,'Este trigo es de Benito.','Ta pszenica jest Benita.'],[62,-57,12,'Aquí trabaja Marina.','Tu pracuje Marina.'],[74.3,-17.6,9,'Aquí vive Remedios.','Tu mieszka Remedios.'],[43.5,-37,9.5,'Aquí descansa la gente del pueblo.','Tu spoczywają ludzie ze wsi.'],[45,-9,11.5,'La lavanda es de todos.','Lawenda jest wspólna.'],[-25.5,67.6,5,'El pozo es de todos.','Studnia jest wspólna.'],[-79.5,57,8,'Aquí está la torreta. Este sitio es de todos.','Tu stoi ambona. To miejsce jest wspólne.'],[-107,98,11,'Delante de la cueva no se puede.','Przed jaskinią nie można.'],[0,0,26,'La plaza es de todos.','Plac jest wspólny.'],[0,-24,14,'La calle es de todos.','Ulica jest wspólna.']];
/* jak stromo jeszcze wolno: najniższy grunt, nachylenie w punkcie, spadek za płotem i różnica wysokości na działce */
export const LIM={dol:-3,st:.9,br:.9,roz:6};
const stromo=(x,z)=>hypot(W.ziemia(x+1,z)-W.ziemia(x-1,z),W.ziemia(x,z+1)-W.ziemia(x,z-1))/2;
const gx0=gX(0)-3,gx1=gX(GS.n)+3,gz0=gZ(0)-3,gz1=gZ(GS.m)+3;
/* dwa obrócone prostokąty z odstępem: osobne, jeśli rozdziela je któraś z czterech osi */
function zachodza(a,b,m){const rogi=(d,o)=>[[PR.x0-o,PR.z0-o],[PR.x1+o,PR.z0-o],[PR.x1+o,PR.z1+o],[PR.x0-o,PR.z1+o]].map(q=>sw(d,...q)),A=rogi(a,m/2),B=rogi(b,m/2);for(const k of [a[2],a[2]+PI/2,b[2],b[2]+PI/2]){const c=cos(k),s=-sin(k),f=l=>l.map(q=>q[0]*c+q[1]*s),p=f(A),q=f(B);if(max(...p)<min(...q)||max(...q)<min(...p))return false}return true}
export const drzewaNa=(d,S,m=0,dom=false)=>W.DRZEWA.filter(t=>!(t.id in S.ciete)&&(()=>{const [a,b]=lok(d,t.x,t.z);return dom?abs(a)<DOM[0]+m&&abs(b)<DOM[1]+m:wPr(a,b,m)})());
/* poziom gruntu pod domem: tyle samo się ścina, ile dosypuje */
export function poziom(d){let s=0,n=0;for(let a=-4.5;a<=4.5;a+=1.5)for(let b=-3.5;b<=3.5;b+=1.75){s+=W.ziemia(...sw(d,a,b));n++}return round(s/n*100)/100}
/* null – wolno; inaczej [zdanie, po polsku] */
export function ocen(d,S,nr){
  const zle=(es,pl)=>[es,pl];let lo=1e9,hi=-1e9;
  for(const [x,z] of [[PR.x0,PR.z0],[PR.x1,PR.z0],[PR.x1,PR.z1],[PR.x0,PR.z1]].map(q=>sw(d,...q)))if(x<-186||x>226||z<-92||z>226)return zle('Demasiado lejos del pueblo.','Za daleko od wsi.');
  for(let n=0;n<S.domy.length;n++)if(n!==nr&&S.domy[n]&&S.domy[n].dz&&zachodza(d,S.domy[n].dz,5))return zle('Esa tierra es de '+(S.osoby[n]?.imie||'otra persona')+'.','Ta ziemia już do kogoś należy.');
  for(const [x,z,r,es,pl] of [...CUDZE,...CUDZE_GORA]){const [a,b]=lok(d,x,z);if(hypot(a-kl(a,PR.x0,PR.x1),b-kl(b,PR.z0,PR.z1))<r-2)return zle(es,pl)}
  for(let a=PR.x0;a<=PR.x1+.01;a+=1.5)for(let b=PR.z0;b<=PR.z1+.01;b+=1.5){const [x,z]=sw(d,a,b),h=W.ziemia(x,z);lo=min(lo,h);hi=max(hi,h);
    if(X.odDrogi(x,z)<2.3)return zle('Por aquí pasa el camino.','Tędy biegnie droga.');
    if(mokroD(x,z)<3||z<118&&z>40&&(jezD(x,z)<2.4||bagD(x,z)<1.6||x>32&&x<52&&abs(z-strumyk(x))<3.4))return zle('Aquí la tierra está mojada.','Tu ziemia jest podmokła.');
    if(lejD(x,z)[0]<2.6||nadJaskinia(x,z,3)||x>gx0&&x<gx1&&z>gz0&&z<gz1)return zle('Debajo hay una cueva. Es peligroso.','Pod spodem jest jaskinia. To niebezpieczne.');
    if(h<LIM.dol||stromo(x,z)>LIM.st)return zle('Aquí hay mucha cuesta.','Tu jest za stromo.')}
  // krawędź urwiska: parę metrów za płotem ziemia nie może uciekać w dół
  for(const [a,b,u,v] of [...[-6,0,6].flatMap(a=>[[a,PR.z0,0,-1],[a,PR.z1,0,1]]),...[-3,4,11].flatMap(b=>[[PR.x0,b,-1,0],[PR.x1,b,1,0]])]){const h=W.ziemia(...sw(d,a,b));for(const r of [2.5,5,7])if(h-W.ziemia(...sw(d,a+u*r,b+v*r))>r*LIM.br+.6)return zle('Está demasiado cerca del borde.','Za blisko krawędzi.')}
  if(hi-lo>LIM.roz)return zle('Aquí hay mucha cuesta.','Tu jest za stromo.');
  // do bramy trzeba dojść: przed nią ziemia leży mniej więcej na poziomie domu
  {const L=poziom(d);for(const a of [-1.5,1.5])for(const b of [13.5,16.5])if(abs(W.ziemia(...sw(d,a,b))-L)>(b>14?1.9:1.6))return zle('Así la entrada queda contra la cuesta. Mira desde otro lado.','Tak wejście wypada na stromiźnie. Spójrz z innej strony.')}
  const dr=new Set(W.DRZEWA.map(t=>t.kol));for(const p of przeszkody){if(!p.r||p.zywy||dr.has(p)||p.dz===nr||typeof p.x!=='number'||Object.getOwnPropertyDescriptor(p,'x')?.get)continue;const [a,b]=lok(d,p.x,p.z);if(wPr(a,b,p.r+.6))return p.r>.5&&p.r<1.6?zle('Aquí hay una piedra muy grande.','Tu leży duży kamień.'):zle('Aquí ya hay algo.','Tu już coś stoi.')}
  for(const s of W.sciany){if(s.dz===nr)continue;for(const [x,z] of [[s.x1,s.z1],[(s.x1+s.x2)/2,(s.z1+s.z2)/2],[s.x2,s.z2]]){const [a,b]=lok(d,x,z);if(wPr(a,b,1.4))return zle('Aquí ya hay algo.','Tu już coś stoi.')}}
  for(const k in MIEJSCE){const m=MIEJSCE[k],[a,b]=lok(d,m.x,m.z);if(wPr(a,b,1.6))return zle('Aquí trabaja la gente del pueblo.','Tu pracują mieszkańcy.')}
  for(const k in SCHOWKI){const e=SCHOWKI[k].mac.elements,[a,b]=lok(d,e[12],e[14]);if(wPr(a,b,1))return zle('Aquí ya hay algo.','Tu już coś jest.')}
  return null}

/* ---------- równanie terenu ---------- */
const niv=(m,a,b)=>{const i=kl(floor((a-PR.x0)/PR_K),0,KOL-1),j=kl(floor((b-PR.z0)/PR_K),0,RZ-1);return(m.niv?.[j*KOL+i]||0)/CIOSY};
export const pole=(d,x,z)=>{const [a,b]=lok(d,x,z);return wPr(a,b)?kl(floor((b-PR.z0)/PR_K),0,RZ-1)*KOL+kl(floor((a-PR.x0)/PR_K),0,KOL-1):-1};
export const srodekPola=(d,i)=>sw(d,PR.x0+(i%KOL+.5)*PR_K,PR.z0+((i/KOL|0)+.5)*PR_K);
/* ile wyrównania w punkcie: miękko między polami, a za granicą działki łagodna skarpa */
function ileRowno(m,a,b){let s=0;for(const [p,q,v] of [[0,0,2],[.6,0,1],[-.6,0,1],[0,.6,1],[0,-.6,1]])s+=v*niv(m,kl(a+p,PR.x0+.01,PR.x1-.01),kl(b+q,PR.z0+.01,PR.z1-.01));const o=hypot(a-kl(a,PR.x0,PR.x1),b-kl(b,PR.z0,PR.z1));return s/6*gl(2.6,.2,o)}
export const drzewoWPolu=(S,d,i)=>{const [x,z]=srodekPola(d,i);return W.DRZEWA.some(t=>!(t.id in S.ciete)&&hypot(t.x-x,t.z-z)<2.3)};
export const czyjaZiemia=(S,t)=>!!t&&S.domy.some(m=>m?.dz&&wPr(...lok(m.dz,t.x,t.z),1));
/* pniak znika, gdy w tym miejscu wyrównano ziemię albo stoi dom */
export const bezPniaka=(S,t)=>S.domy.some(m=>{if(!m?.dz)return false;const [a,b]=lok(m.dz,t.x,t.z);return wPr(a,b)&&(m.niv?.[pole(m.dz,t.x,t.z)]>0||m.etap>0&&abs(a)<DOM[0]+.7&&abs(b)<DOM[1]+.7)});
/* która z sześciu grządek leży pod punktem (−1: żadna) */
export const ktoraGrzadka=(d,x,z)=>{for(let i=0;i<6;i++){const [a,b]=lok(d,...grzadkaXZ(d,i)),[p,q]=lok(d,x,z);if(abs(p-a)<1&&abs(q-b)<1.12)return i}return-1};
/* najbardziej wystająca albo zapadnięta część pola względem poziomu domu */
export function nierowno(d,i){let n=0;const [x,z]=srodekPola(d,i);for(const [a,b] of [[0,0],[1.1,1.1],[-1.1,1.1],[1.1,-1.1],[-1.1,-1.1]])n=max(n,abs(W.ziemia(x+a,z+b)-d[3]));return n}
export function gotowyGrunt(d,S){if(drzewaNa(d,S,1,true).length)return['Primero corta los árboles donde va la casa.','Najpierw zetnij drzewa tam, gdzie stanie dom.'];for(let a=-DOM[0];a<=DOM[0]+.01;a+=1.4)for(let b=-DOM[1];b<=DOM[1]+.01;b+=1.3)if(abs(W.ziemia(...sw(d,a,b))-d[3])>.17)return['Primero allana la tierra donde va la casa. Pedro tiene la pala.','Najpierw wyrównaj ziemię tam, gdzie stanie dom. Łopatę ma Pedro.'];return null}
const byloT=[];
export function teren(S){
  const zm=[];for(let n=0;n<S.domy.length;n++){const m=S.domy[n],d=m&&m.dz,k=d?[d.join(),(m.niv||[]).join(''),m.etap>0?1:0,m.etap>=8?1:0,S.dz-(m.nd||0)>=2?1:0].join('|'):'';if((byloT[n]?.k||'')===k)continue;const stare=byloT[n]?.d;byloT[n]={k,d:d&&[...d]};for(const q of [stare,d])if(q)zm.push(sw(q,0,4));
    for(const q of [stare,d])if(q){const r=[[PR.x0-3,PR.z0-3],[PR.x1+3,PR.z0-3],[PR.x1+3,PR.z1+3],[PR.x0-3,PR.z1+3]].map(e=>sw(q,...e)),xs=r.map(e=>e[0]),zs=r.map(e=>e[1]);W.zmienTeren(min(...xs),min(...zs),max(...xs),max(...zs),(x,z,h)=>naDzialkach(S,x,z,h))}}
  if(zm.length)for(const t of W.DRZEWA){const y=W.ziemia(t.x,t.z)-.05;if(abs(t.g.position.y-y)>.01)t.g.position.y=y}
  return zm.length?zm:null}
/* wysokość, goła ziemia i trawa w punkcie: [h, ziemia 0–1, trawa 0–1] */
function naDzialkach(S,x,z,h){let zi=0,tr=1;for(const m of S.domy){const d=m&&m.dz;if(!d||hypot(x-d[0],z-d[1])>20)continue;const [a,b]=lok(d,x,z);if(!wPr(a,b,3))continue;const t=ileRowno(m,a,b);h=mix(h,d[3],t);const swieze=S.dz-(m.nd||0)<2;let g=min(1,t*1.5);if(!swieze)g*=.18;
    if(m.etap>0){const o=max(abs(a)-4.9,abs(b)-3.9);g=max(g,gl(.7,-.1,o))}
    // ścieżka od bramy do drzwi i ziemia przy grządkach
    if(m.etap>=3&&b>3.4&&b<PR.z1)g=max(g,gl(1.15,.65,abs(a+.1*sin(b*1.7)))*.95);if(m.etap>0&&a<-2.7&&a>-7.2&&b>5.1&&b<12.3)g=max(g,.85);g=max(g,gl(1.7,.8,hypot(a-KOZIOL[0],b-KOZIOL[1]))*.8);zi=max(zi,g);tr=min(tr,1-g)}
  return[h,zi,tr]}

/* ---------- co widać na działce: paliki ze sznurkiem, a przy gotowym domu płot ---------- */
const obw=(d,kr)=>{const l=[],R=[[PR.x0,PR.z1],[PR.x0,PR.z0],[PR.x1,PR.z0],[PR.x1,PR.z1]];for(let i=0;i<4;i++){const [a,b]=R[i],[c,e]=R[(i+1)%4],n=round(hypot(c-a,e-b)/kr);for(let j=0;j<n;j++)l.push([mix(a,c,j/n),mix(b,e,j/n),i])}return l};
const byloO=[],byloS=[];
/* zwraca środki działek, na których coś się zmieniło (siatka chodzenia liczy je od nowa) */
export function ogrodzenia(S){
  const zm=[],usun=n=>{for(let i=W.sciany.length-1;i>=0;i--)if(W.sciany[i].dz===n)W.sciany.splice(i,1)};
  for(let n=0;n<S.domy.length;n++){const m=S.domy[n],d=m&&m.dz,k=d?[d.join(),(m.niv||[]).join(''),m.etap>=8?1:0].join('|'):'',o=byloO[n];if((o?.k||'')===k)continue;
    if(o){scena.remove(o.g);o.g.traverse(e=>e.isMesh&&!e.isInstancedMesh&&e.geometry.dispose());usun(n);zm.push(o.c)}delete byloO[n];
    const [tx,tz]=d?sw(d,-2.5,PR.z1+.12):[0,0],ty=d?W.ziemia(tx,tz):0,ks=d?d.join()+ty.toFixed(1):'',t=byloS[n];if((t?.k||'')!==ks){if(t){scena.remove(t.g);t.g.traverse(e=>e.isMesh&&e.geometry.dispose())}delete byloS[n];
      // tabliczka z imieniem przy bramie
      if(d){const G=new THREE.Group(),g=grupa(()=>w(macierz(tx,ty,tz,d[2]),()=>{for(const q of [-1,1])daj('drewno',walec(.045,.05,1.5,8),q*.85,.7,0,0,0,0,0x7a5a3c);G.add(W.szyld('dz'+n,0,1.15,.06,1.7))}));G.add(g);scena.add(G);byloS[n]={k:ks,g:G}}}
    if(!d)continue;const plot=m.etap>=8,y=(a,b)=>W.ziemia(...sw(d,a,b));
    const g=grupa(()=>{const bl=(a,b)=>{const [x,z]=sw(d,a,b);return[x,y(a,b),z]},L=obw(d,plot?1.88:3.75);
      L.forEach(([a,b,i],j)=>{const [c,e]=L[(j+1)%L.length],br=i===3&&(a+c)/2>-1.6&&(a+c)/2<1.6,P0=bl(a,b),P1=bl(c,e),D=hypot(P1[0]-P0[0],P1[2]-P0[2]),k=Math.atan2(P1[0]-P0[0],P1[2]-P0[2]),nk=-Math.atan2(P1[1]-P0[1],D),L3=hypot(D,P1[1]-P0[1]),X0=(P0[0]+P1[0])/2,Y0=(P0[1]+P1[1])/2,Z0=(P0[2]+P1[2])/2;
        if(plot){daj('drewno',walec(.05,.065,1.15,7),P0[0],P0[1]+.45,P0[2],0,0,0,0x94714c);if(!br)for(const q of [.38,.76])daj('drewno',klocek(.04,.085,L3+.06),X0,Y0+q,Z0,k,nk,0,0xa07c54)}
        else{daj('drewno',walec(.03,.042,.72,6),P0[0],P0[1]+.26,P0[2],0,0,.04*((j%3)-1),0xc9a878);if(!br)daj('kolor',walec(.008,.008,L3,4).rotateX(PI/2),X0,Y0+.52,Z0,k,nk,0,0xf6e8c8)}});
      {const A=sw(d,-3.35,PR.z1+.12),B=sw(d,-1.65,PR.z1+.12);W.sciana(A[0],A[1],B[0],B[1],.08).dz=n}
      if(plot)for(const [a,b,c,e] of [[PR.x0,PR.z1,PR.x0,PR.z0],[PR.x0,PR.z0,PR.x1,PR.z0],[PR.x1,PR.z0,PR.x1,PR.z1],[PR.x1,PR.z1,1.4,PR.z1],[-1.4,PR.z1,PR.x0,PR.z1]]){const A=sw(d,a,b),B=sw(d,c,e);W.sciana(A[0],A[1],B[0],B[1],.1).dz=n}
    });scena.add(g);const c=sw(d,0,4);byloO[n]={k,g,c};zm.push(c)}
  return zm}
/* słowa na zdjęciu: paliki, sznurek, płot i sama działka */
const PK=(es,pl,x,y,z,r)=>({es,pl,p:V(x,y,z),r,zyje:1});
export function cele(S,ja){const l=[];for(const m of S.domy){const d=m?.dz;if(!d||hypot(ja.x-d[0],ja.z-d[1])>26)continue;const p=(a,b,h)=>{const [x,z]=sw(d,a,b);return[x,W.ziemia(x,z)+h,z]};
    if(m.etap<1)l.push(PK('la parcela','działka',...p(0,5,.1),2.2));
    if(m.etap<8)for(const [a,b] of [[PR.x0,PR.z1],[PR.x1,PR.z1],[PR.x0,PR.z0],[PR.x1,PR.z0]]){l.push(PK('la estaca','palik',...p(a,b,.35),.22));l.push(PK('la cuerda','sznurek',...p(a,b+(b>0?-1.8:1.8),.52),.25))}
    else for(const [a,b] of [[PR.x0,8],[PR.x1,8],[PR.x0,0],[PR.x1,0]])l.push(PK('la valla','płot',...p(a,b,.6),.7));
    if((m.niv||[]).some(v=>v>0)&&m.etap<1)l.push(PK('el terreno llano','równy teren',...p(0,0,.05),1.6))}return l}

/* ---------- pozwolenie w ręku: zarys działki leży tam, gdzie patrzysz ---------- */
export function zarys(){
  const NA=16,NB=19,g=new THREE.BufferGeometry(),p=new THREE.BufferAttribute(new Float32Array(NA*NB*3),3),ix=[];for(let j=0;j<NB-1;j++)for(let i=0;i<NA-1;i++){const q=j*NA+i;ix.push(q,q+NA,q+1,q+1,q+NA,q+NA+1)}g.setAttribute('position',p);g.setIndex(ix);
  const M=(o)=>new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,...o}),tlo=new THREE.Mesh(g,M({color:0xfff2b8,opacity:.26}));
  const O=66,gs=new THREE.BufferGeometry(),ps=new THREE.BufferAttribute(new Float32Array((O+1)*2*3),3),is=[];for(let i=0;i<O;i++){const q=i*2;is.push(q,q+1,q+2,q+1,q+3,q+2)}gs.setAttribute('position',ps);gs.setIndex(is);const sznur=new THREE.Mesh(gs,M({color:0xfffaf0,opacity:.95}));
  const gp=new THREE.InstancedMesh(new THREE.CylinderGeometry(.035,.045,.8,7),new THREE.MeshStandardMaterial({color:0xd8b888,roughness:.8}),12),dm=new THREE.BufferGeometry(),pd=new THREE.BufferAttribute(new Float32Array(5*3),3);dm.setAttribute('position',pd);const dom=new THREE.Line(dm,new THREE.LineBasicMaterial({color:0xfffaf0,transparent:true,opacity:.7}));
  const gr=new THREE.Group();gr.add(tlo,sznur,gp,dom);gr.visible=false;for(const m of gr.children)m.frustumCulled=false;scena.add(gr);const o=new THREE.Object3D();let byl='',zle=null;
  return{gr,zle:()=>zle,
    ukryj(){gr.visible=false;byl=''},
    pokaz(d,S,nr){const k=d.join();gr.visible=true;if(k===byl)return zle;byl=k;zle=ocen(d,S,nr);const y=(x,z)=>W.ziemia(x,z);
      for(let j=0;j<NB;j++)for(let i=0;i<NA;i++){const [x,z]=sw(d,mix(PR.x0,PR.x1,i/(NA-1)),mix(PR.z0,PR.z1,j/(NB-1)));p.setXYZ(j*NA+i,x,y(x,z)+.05,z)}p.needsUpdate=true;
      const L=obw(d,1);for(let i=0;i<=O;i++){const [a,b]=L[i%L.length],[x,z]=sw(d,a,b),h=y(x,z)+.5+.02*sin(i*2.1);ps.setXYZ(i*2,x,h-.022,z);ps.setXYZ(i*2+1,x,h+.022,z)}ps.needsUpdate=true;
      const P=obw(d,5.5).slice(0,12);for(let i=0;i<12;i++){const q=P[i%P.length],[x,z]=sw(d,q[0],q[1]);o.position.set(x,y(x,z)+.3,z);o.updateMatrix();gp.setMatrixAt(i,o.matrix)}gp.instanceMatrix.needsUpdate=true;
      [[-4.5,-3.5],[4.5,-3.5],[4.5,3.5],[-4.5,3.5],[-4.5,-3.5]].forEach(([a,b],i)=>{const [x,z]=sw(d,a,b);pd.setXYZ(i,x,y(x,z)+.12,z)});pd.needsUpdate=true;
      tlo.material.color.setHex(zle?0xe0402a:0xfff2b8);tlo.material.opacity=zle?.34:.30;sznur.material.color.setHex(zle?0xff8a70:0xfffaf0);dom.material.color.setHex(zle?0xff8a70:0xfffaf0);return zle}}}
/* zapis: dawne działki z rozpoczętym domem dostają swoje miejsce, reszta czeka na wybór */
export function przenies(S){for(let n=0;n<S.domy.length;n++){const m=S.domy[n];if(m&&!m.dz&&(m.etap>0||m.meble?.length))m.dz=[...STARE[n]]}}
export function zajmij(S,nr,d){const x=round(+d.x*4)/4,z=round(+d.z*4)/4,k=round(+d.k/(PI/12))*PI/12,m=S.domy[nr];if(!m||m.dz||!isFinite(x+z+k))return['Ya hay una parcela con tu nombre.','Masz już działkę.'];const e=[x,z,k,0],zle=ocen(e,S,nr);if(zle)return zle;e[3]=poziom(e);m.dz=e;m.niv=Array(KOL*RZ).fill(0);m.nd=-9;return null}
export function wyrownaj(S,n,i){const m=S.domy[n];if(!m?.dz||!(i>=0&&i<KOL*RZ))return;m.niv??=Array(KOL*RZ).fill(0);if(m.niv[i]>=CIOSY)return;if(drzewoWPolu(S,m.dz,i))return;m.niv[i]++;m.nd=S.dz;return 1}
