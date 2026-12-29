/* Koszyczek: na straganie klika się to, co chce się kupić, i rzecz wędruje do koszyczka w łapach. Płaci się u Loli,
   która liczy na głos. Kto odejdzie bez płacenia, zostawia koszyczek: wraca on na swoje miejsce przed straganem.
   Stoi tam (punkt [1.18, 1.66] w układzie straganu), zawsze z drugim, pustym. */
import * as X from './silnik.js';
import {ziemia} from './swiat.js';
import {W_,kij,obrecz} from './obejscia.js';
import {RZECZY} from './dane.js';
import {cenaDla,skupDla} from './handel.js';
import {COSAS,MODELE} from './linterna.js';
const {THREE,V,daj,grupa,walec,macierz,scena,kl}=X,{sin,cos,PI,min,max,sqrt,floor,hypot}=Math;
/* co leży w której skrzynce: x, wysokość, z (układ straganu), promień klikania, cena, jeden, wiele */
const TOWAR={lechuga:[-1,.62,.98,.30,8,'una lechuga','lechugas'],tomate:[-.335,.62,.98,.30,13,'un tomate','tomates'],calabacin:[.33,.62,.98,.30,6,'un calabacín','calabacines'],naranja:[.995,.62,.98,.30,8,'una naranja','naranjas'],
  berenjena:[-1,1.06,.32,.30,8,'una berenjena','berenjenas'],pimiento:[-.335,1.06,.32,.30,6,'un pimiento','pimientos'],melocoton:[.33,1.06,.32,.30,6,'un melocotón','melocotones'],
  huevo:[1.02,.98,-.12,.14,6,'un huevo','huevos'],cereza:[.62,.96,-.12,.14,5,'una cereza','cerezas'],uva:[.18,.97,-.13,.14,8,'un racimo de uvas','racimos de uvas'],higo:[-1.05,.96,-.14,.15,5,'un higo','higos']};
/* z walizki obok straganu: kupuje się raz, trafia do narzędzi (linterna.js) */
for(const n in COSAS)TOWAR[n]=[...COSAS[n].m,COSAS[n].cena,COSAS[n].un,''];
const coTo=n=>COSAS[n]?[COSAS[n].es,COSAS[n].pl]:RZECZY[n],bryla=n=>COSAS[n]?MODELE[n]():W_[n]();
const KRAM={x:-6.6,z:9.6,k:2.5},DOM=[1.18,0,1.66],ILE=12;
export const ROZMOWA={
  dzieki:[['Bien.','Dobrze.'],['Gracias. ¡Que aproveche!','Dziękuję. Smacznego!'],['Gracias, cielo. ¡Vuelve mañana!','Dziękuję, skarbie. Wróć jutro!']],
  pelna:['En esa cesta no cabe nada más.','W tym koszyku nic się już nie zmieści.'],eh:['¡Eh! La cesta se queda aquí.','Hej! Koszyk zostaje tutaj.']};
/* wiklina: dno, pionowe pręty, oploty i pałąk */
const wiklina=()=>{const R=.165,h=.12;daj('kolor',walec(R*.80,R*.78,.012,24),0,.008,0,0,0,0,0x9a7040);for(let i=0;i<7;i++){const t=obrecz(R*(.80+i*.036),.0095,30);t.rotateX(PI/2);daj('kolor',t,0,.014+i*h/6.6,0,0,0,0,i%2?0xc09a60:0xa87a44)}
  for(let i=0;i<20;i++){const a=i/20*PI*2;kij(sin(a)*R*.79,.008,cos(a)*R*.79,sin(a)*R*1.03,h+.006,cos(a)*R*1.03,.0052,0xb98a52,'kolor')}{const t=obrecz(R*1.03,.012,34);t.rotateX(PI/2);daj('kolor',t,0,h+.006,0,0,0,0,0x8f6a38)}
  for(const e of[-.007,.007]){const c=new THREE.CatmullRomCurve3([V(0,h-.02,-R),V(0,h+.10,-R*.93),V(0,h+.19,-R*.45),V(0,h+.215,0),V(0,h+.19,R*.45),V(0,h+.10,R*.93),V(0,h-.02,R)]);daj('kolor',new THREE.TubeGeometry(c,30,.0065,7),e,0,0,0,0,0,e<0?0xa87a44:0xb98a52)}};
export function stworzKoszyk({ja,P,S,npc,kam,corro,poznaj,zapisz,DZ,mow,rzuca,liczba,place,LUDZIE,kartka,maleta}){
  let g=null,l=[],ucieka=[],faza=0,uprz=false;const M=()=>macierz(KRAM.x,ziemia(KRAM.x,KRAM.z),KRAM.z,KRAM.k),na=(x,y,z)=>V(x,y,z).applyMatrix4(M()),dom=V(),reka=V(),_p=V(),mam=()=>l.length>0;
  const cena=n=>{const s=corro.poziom('kram');return COSAS[n]?cenaDla(TOWAR[n][4],s):max(cenaDla(TOWAR[n][4],s),skupDla(RZECZY[n][3],s)+1)},suma=()=>l.reduce((a,q)=>a+cena(q.n),0);
  function postaw(){if(g)return;dom.copy(na(...DOM));dom.y=ziemia(dom.x,dom.z);const drugi=grupa(wiklina);drugi.position.copy(dom);drugi.rotation.y=.5;scena.add(drugi);g=grupa(wiklina);dom.y+=.062;g.position.copy(dom);g.rotation.y=1.1;g.traverse(m=>{m.frustumCulled=false});scena.add(g);X.przeszkody.push({x:dom.x,z:dom.z,r:.17})}
  /* gdzie w koszyku leży rzecz nr i */
  const slot=i=>{const w=floor(i/5),a=i*2.4+w,r=w<1?(i%5?.092:0):.066;return _p.set(sin(a)*r,.022+w*.052,cos(a)*r)};
  /* skad: skąd leci, gdy nie ze skrzynki (bascula.js) */function wez(n,skad){if(l.length>=ILE)return lola()?rzuca('kram',...ROZMOWA.pelna,1):kartka(ROZMOWA.pelna[0]);const [x,y,z]=TOWAR[n],q=grupa(()=>bryla(n));q.traverse(m=>{m.castShadow=true;m.frustumCulled=false});q.rotation.y=l.length*1.7;if(COSAS[n]){maleta().wKoszu(n,1);q.rotation.set(-PI/2+(n==='linterna'?.35:PI/2),1.1,0,'YXZ')}q.scale.setScalar(n==='lechuga'?.72:n==='calabacin'||n==='berenjena'?.82:1);scena.add(q);l.push({n,g:q,t:0,od:na(x,y,z),st:skad});uprz=false;poznaj(...coTo(n),null,true);DZ.wez()}
  /* rzeczy odkładane wracają do skrzynki, a kupione do plecaka */
  const odloz=q=>{ucieka.push({...q,t:0,z:q.g.position.clone(),do:()=>_p.copy(q.od)})},doPlecaka=q=>{ucieka.push({...q,t:0,z:q.g.position.clone(),do:()=>_p.set(kam.position.x-sin(ja.k)*.25,kam.position.y-.45,kam.position.z-cos(ja.k)*.25)})};
  const pusc=()=>{for(const q of l)odloz(q);l=[]};
  const lista=()=>{const m=new Map();for(const q of l)m.set(q.n,(m.get(q.n)||0)+1);const e=[],p=[];for(const [n,i] of m){e.push(i===1?TOWAR[n][5]:`${liczba(i)} ${TOWAR[n][6]}`);p.push(`${coTo(n)[1]} ×${i}`)}const t=e.length>1?e.slice(0,-1).join(', ')+' y '+e.at(-1):e[0]||'';return[t[0].toUpperCase()+t.slice(1),p.join(', ')]};
  const mon=n=>n===1?'una moneda':`${liczba(n).replace(/uno$/,'una').replace('cientos','cientas').replace('quinientos','quinientas')} monedas`,lola=()=>{const L=npc.kram;return!!L&&L.jest!==false&&!L.wDomu&&hypot(L.x-KRAM.x,L.z-KRAM.z)<3.6};
  /* po(ile): co dalej, gdy zapłata wynika z zadania */function plac(po){if(!mam())return;const s=suma(),b=s-P.monety,[e,p]=lista(),lub=corro.poziom('kram');
    const ost={es:'Dejo la última cosa.',pl:'Odkładam ostatnią rzecz.',f(){const q=l.pop();if(q)odloz(q);if(mam())plac(po)}},nic={es:'Hoy no compro nada.',pl:'Dziś nic nie kupuję.',f:pusc};
    if(b>0)return mow('kram',`${e}. Son ${mon(s)}. Te ${b===1?'falta':'faltan'} ${mon(b)}.`,`${p}. Razem ${s} monet. Brakuje ci ${b}.`,[ost,nic]);
    mow('kram',`${e}. ${lub>0?'Para ti, ':'Son '}${mon(s)}.`,`${p}. ${lub>0?'Dla ciebie':'Razem'} ${s} monet.`,[{es:'Aquí tienes.',pl:'Proszę.',f(){if(!mam()||P.monety<suma())return;const s=kup();if(typeof po==='function')return po(s);mow('kram',...ROZMOWA.dzieki[lub<0?0:lub>0?2:1])}},ost])}
  const kup=()=>{const s=suma();place('kram',s);for(const q of l){if(COSAS[q.n])maleta().kup(q.n);else P.plecak[q.n]=(P.plecak[q.n]||0)+1;doPlecaka(q)}l=[];zapisz();return s};
  function sama(){if(!mam())return;const b=suma()-P.monety;if(b>0)return kartka(`Te ${b===1?'falta':'faltan'} ${mon(b)}.`);kartka(`−${kup()} monedas`)}
  return{mam,wez,plac,suma,cena,mon,lista,lola,wolne:()=>ILE-l.length,TOWAR,stan:()=>({l:l.map(q=>q.n),suma:mam()?suma():0,faza}),
    oferty(daje,patrzy,of){if(hypot(ja.x-KRAM.x,ja.z-KRAM.z)>30||S().puesto?.c)return;
      for(const n in TOWAR){if(COSAS[n]&&!maleta().moze(n))continue;const [x,y,z,r]=TOWAR[n],q=na(x,y,z);daje(patrzy(q.x,q.y,q.z,3.3,.34,[.08,.08,r])*.97,()=>of(...coTo(n),'A la cesta',()=>wez(n)))}
      /* Loli nie ma: monety zostawia się w skrzynce na ladzie */
      if(mam()&&!lola()){const q=na(-.125,.95,-.13);daje(patrzy(q.x,q.y,q.z,3.6,.34,[.08,.10,.24])*1.03,()=>of('las monedas','monety','Déjalas en la caja',sama))}
      const L=npc.kram;if(mam()&&lola()){const w=patrzy(L.x,L.y+L.h*.6,L.z,3.8,.6,[L.h*.45,L.h*.35,.5]);patrzy.p=[L.x,L.y+L.h*.12,L.z];daje(w*1.04,()=>of(LUDZIE.kram.i,LUDZIE.kram.pl,'Paga',plac))}},
    /* co klatkę, po ustawieniu kamery; zwraca miejsca dla łap */
    uloz(dt){if(hypot(ja.x-KRAM.x,ja.z-KRAM.z)>60&&!mam()&&!ucieka.length)return null;postaw();faza=kl(faza+(mam()?dt/.45:-dt/.6),0,1);const u=faza*faza*(3-2*faza),wa=kam.aspect<1,s=sin(ja.k),c=cos(ja.k),z=wa?.47:.60;
      reka.set(kam.position.x+s*z,kam.position.y-(wa?.70:.43)+.10*kl(-ja.g,-.3,.8)+sin(ja.krok*2)*.008,kam.position.z+c*z);g.position.lerpVectors(dom,reka,u);g.position.y+=.12*sin(u*PI);g.rotation.set(0,1.1+(ja.k+PI/2-1.1)*u,0);g.visible=!ja.ap;
      g.updateMatrixWorld();l.forEach((q,i)=>{q.t=min(1,q.t+dt/.5);slot(i).applyMatrix4(g.matrixWorld);q.g.position.lerpVectors(q.st||q.od,_p,q.t);q.g.position.y+=.22*sin(q.t*PI);q.g.visible=!ja.ap});
      ucieka=ucieka.filter(q=>{q.t+=dt/.45;const k=q.do();q.g.position.lerpVectors(q.z,k,min(1,q.t));q.g.position.y+=.16*sin(min(1,q.t)*PI);if(q.t<1)return true;scena.remove(q.g);if(COSAS[q.n])maleta().wKoszu(q.n,0);return false});
      /* koszyk zostaje przy straganie */
      if(mam()){const d=hypot(ja.x-KRAM.x,ja.z-KRAM.z);if(d>5.2&&!uprz&&lola()){uprz=true;rzuca('kram',...ROZMOWA.eh,1)}if(d>7.5||S().puesto?.c)pusc()}
      if(!mam()||faza<.5||ja.ap)return null;return[V(g.position.x+c*.172,g.position.y+.10,g.position.z-s*.172),V(g.position.x-c*.172,g.position.y+.10,g.position.z+s*.172)]}}}
