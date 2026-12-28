/* Rodzina z domu numer 10 (los Palomeros): plan dnia, remont z pomocą sąsiadów i zupa, którą Rosa zostawia pod drzwiami.
   Dom i to, co z remontu widać: palomeros-dom.js, wszystkie teksty: palomeros-dane.js. Który to dzień remontu, wie gospodarz (S.obra = {d: dzień początku});
   reszta wynika z godziny, więc każda osoba grająca widzi to samo. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {GODZ} from './czas.js';
import {WIEDZA,RETRETE} from './pytania.js';
import {ZAJECIA,przyMiejscu} from './zajecia.js';
import {MIEJSCE,kij,obrecz} from './obejscia.js';
import {PODW} from './cuesta-uklad.js';
import {WIEDZA_P,O_NICH,ESCALONES,DIEZ,CZYN,POMOC_M,OBRA_M,SOPA,ZUPA_M} from './palomeros-dane.js';
import {spotkania} from './charla.js';
import {klienci} from './cola.js';
import {OBRA,KIEDY,DOM_P,naPodw,pod} from './palomeros-dom.js';
import {zupaOd,ODDAJE} from './palomeros-plan.js';
import {stworzEscalones} from './palomeros-escalones.js';
import {DAJE} from './gatos.js';
import {KARMI} from './perro.js';
const {THREE,V,daj,grupa,klocek,walec,toczony,decha,kl,mix,scena}=X,{sin,cos,PI,abs,min,max,hypot,atan2,floor}=Math;
Object.assign(WIEDZA,WIEDZA_P);for(const [a,b,t] of O_NICH)(WIEDZA[a].am??={})[b]=t;for(const i in ESCALONES)WIEDZA[i].esc=ESCALONES[i]+'.';for(const i in DIEZ)WIEDZA[i].diez=DIEZ[i]+'.';
Object.assign(RETRETE,{salva:'palomar',nuria:'palomar',quique:'palomar'});
const kul=(q,a=1,b=1,c=1,n=12)=>new THREE.SphereGeometry(q,n,max(6,n*.7|0)).scale(a,b,c),gl=(a,b,x)=>{const t=kl((x-a)/(b-a),0,1);return t*t*(3-2*t)},F=DOM_P.gl/2;
const _b=V(),_t=V(),_g=V(0,1,0),drag=(q,b,t)=>{_b.set(...b);q.quaternion.setFromUnitVectors(_g,_t.set(...t).sub(_b).normalize());q.position.copy(_b)};
const raz=(t,o)=>{const f=t/o%1;return f<.62?Math.pow(f/.62,.7):f<.72?1-(f-.62)/.1:0};
/* ---------- co się robi: każdy ruch raz, a zdanie do zdjęcia inne dla każdej osoby ---------- */
const mlotek=()=>{daj('drewno',walec(.012,.014,.26,8),0,.02,0,0,0,0,0xa9825a);daj('zelazo',klocek(.042,.042,.11),0,.15,.01,0,0,0,0x5a5e64)},dachowka=()=>daj('gladki',new THREE.CylinderGeometry(.095,.11,.40,9,1,false,-PI/2,PI).rotateX(-PI/2),0,0,0,0,0,0,0xc4643f);
const RUCH={
 teja:{k:[0,1.10,.36],rz:{teja:dachowka},r(t,u){/* jedna dłoń trzyma drabinę, druga podnosi dachówkę, dosuwa ją i dobija */const w=st.wsp;if(w){const s=t*5.2;for(const i of [1,-1])u.chwyt(i>0?1:2,i*.19,.80+.13*sin(s+(i>0?0:PI)),.42);u.teja.visible=false;return{l:-1.6,p:-1.6,poch:-.04,kol:.03*sin(s)}}
   const c=t/5.2%1,a=gl(.10,.42,c),b=gl(.80,.96,c),y=mix(.52,1.17,a)-.02*(c>.5&&c<.78?raz(t,.42):0),z=mix(.26,.30,a);u.teja.visible=c<.90;u.teja.position.set(-.19,y,z);u.teja.rotation.set(.25*a,0,0);u.chwyt(1,.20,.88,.40);u.chwyt(2,-.19,y-.05+.10*b,z-.12);return{l:-1.6,p:-1.4-.9*a,poch:-.05*a,obr:-.10*(1-a)}}},
 encalar:{k:[0,1.25,.55],rz:{brocha(){kij(0,0,0,0,1.42,0,.012,0xc0a070);daj('drewno',klocek(.17,.05,.05),0,1.44,0,0,0,0,0x8a6340);daj('kolor',klocek(.16,.10,.045),0,1.51,0,0,0,0,0xf6f4ec)}},
   r(t,u){const s=sin(t*2.3),x=.20*sin(t*.37);drag(u.brocha,[x*.4,.36+.20*s,.30],[x,1.70+.24*s,.66]);u.chwyt(1,0,.30,0,u.brocha);u.chwyt(2,0,.66,0,u.brocha);return{l:-1.4,p:-1.7,poch:-.05+.04*s,obr:x*.4}}},
 /* mały pędzel przy drzwiach: maczany w puszce trzymanej w drugiej łapie, potem długie pociągnięcia w dół */
 pintar:{k:[-.10,.80,.50],rz:{pedzel(){daj('drewno',walec(.010,.013,.15,8),0,0,0,0,0,0,0xa9825a);daj('metal',klocek(.046,.030,.018),0,.088,0,0,0,0,0xb8bec4);daj('kolor',klocek(.044,.055,.016),0,.128,0,0,0,0,0xa8703c)},puszka(){daj('metal',toczony([[0,0],[.060,0],[.060,.11],[.055,.11],[.055,.085],[0,.085]],20),0,0,0,0,0,0,0x9aa2a6);daj('kolor',walec(.054,.054,.004,18),0,.086,0,0,0,0,0xa8703c)}},
   r(t,u){const c=t/6.4%1,m=gl(.0,.10,c)*(1-gl(.16,.26,c)),f=(t*.62)%1,d=f<.7?gl(0,.7,f):1-gl(.7,1,f),x=mix(-.13+.05*sin(floor(t*.62)*1.9),.12,m),y=mix(1.06-.42*d,.70,m),z=mix(.47,.34,m);u.puszka.position.set(.14,.50,.32);u.pedzel.position.set(x,y,z);u.pedzel.rotation.set(mix(.95,2.7,m),0,0);u.chwyt(2,0,-.05,0,u.pedzel);u.chwyt(1,0,.06,-.06,u.puszka);return{l:-1.0,p:-1.4,poch:.05+.08*(1-m)*d}}},
 mezclar:{k:[0,.30,.62],rz:{azada(){kij(0,0,0,0,1.02,0,.014,0xb98a5a);daj('zelazo',klocek(.15,.10,.012),0,.0,.0,0,.2,0)}},r(t,u){const a=t*2.1;drag(u.azada,[.22*sin(a),.17,.66+.10*cos(a)],[.05+.05*sin(a),.98,.24]);u.chwyt(1,0,.56,0,u.azada);u.chwyt(2,0,.84,0,u.azada);return{l:-1.2,p:-1.2,poch:.16+.05*cos(a),obr:.12*sin(a)}}},
 serrar:{k:[-.06,.74,.52],rz:{sierra(){daj('metal',klocek(.004,.095,.50),0,-.02,.10,0,0,0,0xb8c0c6);daj('drewno',klocek(.026,.13,.10),0,.0,-.19,0,0,0,0x8a5c34)}},r(t,u){const s=sin(t*5.4),y=.80-.03*(t*.11%1);u.sierra.position.set(-.10,y,.52+.12*s);u.sierra.rotation.set(.32,0,0);u.chwyt(2,0,.01,-.20,u.sierra);u.chwyt(1,.17,.79,.52);return{l:-1.1,p:-1.2+.2*s,poch:.20+.03*s,obr:-.05*s}}},
 clavar:{k:[-.12,.72,.50],rz:{mlotek},r(t,u){const s=raz(t,.92);u.mlotek.position.set(-.13,.76+.22*s,.38-.09*s);u.mlotek.rotation.x=.22-1.2*s;u.chwyt(2,0,-.05,0,u.mlotek);u.chwyt(1,.12,.76,.44);return{l:-1.1,p:-1.2-.5*s,poch:.14-.04*s}}},
 pasar:{k:[0,.45,.42],rz:{teja:dachowka},r(t,u){const c=t/3.6%1,a=gl(.16,.40,c)*(1-gl(.84,1,c)),d=gl(.46,.62,c)*(1-gl(.84,1,c));u.teja.visible=c>.12&&c<.80;u.teja.position.set(-.34*d,.34+.36*a,.46);u.teja.rotation.set(0,PI/2,0);u.chwyt(1,.17-.34*d,.36+.36*a,.42);u.chwyt(2,-.17-.34*d,.36+.36*a,.42);return{l:-1.1,p:-1.1,poch:.40*(1-a),kuca:.14*(1-a),obr:-.62*d}}},
 punto:{k:[0,.56,.30],rz:{robotka(){for(const e of [-1,1]){const n=walec(.0045,.0045,.26,6);daj('metal',n,e*.045,.01,0,0,0,e*1.05,0xb8bec4)}const g=new THREE.PlaneGeometry(.19,.20,6,6),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.012*sin(p.getX(i)*40)+.03*(.1-p.getY(i)));g.computeVertexNormals();const d=g.clone(),x=d.index.array;for(let i=0;i<x.length;i+=3){const e=x[i];x[i]=x[i+1];x[i+1]=e}d.computeVertexNormals();for(const q of [g,d])daj('kolor',q,0,-.11,.0,0,0,0,0xb5613c);for(let i=0;i<5;i++)daj('kolor',klocek(.19,.010,.006),0,-.04-i*.036,.004+.004*i,0,0,0,i%2?0xf0e4c8:0x2f7f86)},klebek(){daj('kolor',kul(.065,1,.92,1,14),0,.06,0,0,0,0,0xb5613c);for(let i=0;i<4;i++)daj('kolor',obrecz(.064,.004,18),0,.06,0,i*.8,.5*i,0,0xa4532f)}},
   r(t,u){const s=sin(t*5.6),h=u.h;u.robotka.position.set(0,.47*h,.27);u.robotka.rotation.set(-.25,0,.03*s);u.klebek.position.set(.30,0,.34);u.klebek.rotation.y=.3*sin(t*.7);u.chwyt(1,.105,.475*h+.010*s,.25);u.chwyt(2,-.105,.475*h-.012*s,.25);return{l:-1.1,p:-1.1,poch:.05+.012*sin(t*.8),obr:.03*sin(t*.31),nogi:-1.35}}},
 sujetar:{k:[0,.70,.40],rz:{},r(t,u){const s=sin(t*1.1),h=u.h;u.chwyt(1,.17,.70*h,.36);u.chwyt(2,-.17,.62*h,.36);return{l:-1.4,p:-1.3,poch:-.10+.02*s,obr:.03*s}}},
 apuntar:{k:[0,.56,.30],rz:{libreta(){for(const q of [-1,1]){daj('kolor',klocek(.105,.008,.15),q*.054,0,0,0,0,q*.10,0x3f6f8c);daj('kolor',klocek(.098,.008,.142),q*.052,.007,0,0,0,q*.10,0xf6f1e2);for(let i=0;i<5;i++)daj('kolor',klocek(.06+.012*(i%3),.002,.004),q*.052,.0125,-.05+i*.024,0,0,q*.10,0x6a7484)}},lapiz(){daj('kolor',walec(.006,.006,.13,7),0,.075,0,0,0,0,0xe0a030);daj('drewno',new THREE.ConeGeometry(.006,.018,7).rotateX(PI),0,.002,0,0,0,0,0xe8d0a8)}},
   r(t,u){const c=t/7%1,mysli=c>.72?gl(.72,.78,c)*(1-gl(.94,1,c)):0,h=u.h,x=.030+.045*(t*.9%1),z=.27-.026*(floor(t*.9)%4);u.libreta.position.set(0,.40*h,.27);u.libreta.rotation.x=.42;const a=[mix(x,-.10,mysli),mix(.425*h,.62*h,mysli)+.006*sin(t*17)*(1-mysli),mix(z,.24,mysli)];drag(u.lapiz,a,[a[0]-.05,a[1]+.11,a[2]-.05]);u.chwyt(1,.10,-.005,.02,u.libreta);u.chwyt(2,0,.05,0,u.lapiz);return{l:-1.1,p:-1.1,poch:.16*(1-mysli)-.10*mysli,obr:.05*sin(t*.3),nogi:-1.35}}},
 comer:{k:[0,.60,.32],rz:{kromka(){daj('kolor',klocek(.12,.022,.085),0,0,0,0,0,0,0xe0b878);daj('kolor',klocek(.108,.006,.072),0,.013,0,0,0,0,0xd8503a)}},r(t,u){const c=t/4.6%1,a=gl(.30,.48,c)*(1-gl(.62,.80,c)),h=u.h;u.kromka.position.set(-.05*a-.07*(1-a),mix(.44,.665,a)*h,mix(.30,.245,a));u.kromka.rotation.x=.5*a;u.chwyt(2,-.05,-.012,-.01,u.kromka);u.chwyt(1,.08,.40*h,.25);return{l:-1.0,p:-1.2-.6*a,poch:.03*a,nogi:-1.35}}},
 regar:{k:[-.15,.52,.52],rz:{jarra(){daj('gladki',toczony([[0,0],[.05,0],[.066,.07],[.046,.14],[.056,.17],[.044,.165],[0,.13]],18),0,-.08,0,0,0,0,0x5f8a7a)},krople:null},r(t,u){const p=.75+.12*sin(t*1.3);u.jarra.position.set(-.13,.58,.36);u.jarra.rotation.x=p;u.chwyt(2,0,.02,-.05,u.jarra);u.krople.position.copy(u.jarra.position);u.krople.children.forEach((k,i)=>{const f=(t*1.8+i*.137)%1;k.position.set((i%4-1.5)*.008,.0-f*f*.34,.10+f*.05+(i%3)*.008);k.scale.setScalar(.6)});return{l:-.15,p:-1.3,poch:.18}}},
 reparar:{k:[0,.34,.52],rz:{motor(){daj('drewno',klocek(.52,.26,.36),0,.13,.58,0,0,0,0x9a7850);daj('zelazo',walec(.10,.10,.24,16).rotateZ(PI/2),-.04,.37,.58,0,0,0,0x5a6468);daj('metal',walec(.075,.075,.03,18).rotateZ(PI/2),.11,.37,.58,0,0,0,0xa8b0b4);daj('metal',obrecz(.11,.012,22).rotateY(PI/2),.14,.37,.58,0,0,0,0x7a8286);for(let i=0;i<5;i++)daj('zelazo',klocek(.012,.05,.18),-.14+i*.045,.47,.58,0,0,0,0x4a5458)},klucz(){daj('metal',klocek(.022,.20,.010),0,0,0,0,0,0,0xb4bcc2);daj('metal',obrecz(.022,.008,12,PI*1.4),0,.115,0,0,0,-.6,0xb4bcc2)}},
   r(t,u){const a=.75*sin(t*1.7);u.motor.position.set(0,0,0);u.klucz.position.set(-.06,.47,.46);u.klucz.rotation.set(.5,0,a);u.chwyt(2,0,-.07,0,u.klucz);u.chwyt(1,.15,.40,.44);return{l:-1.2,p:-1.2,poch:.36,kuca:.12,obr:.05*a}}}};
const zaj={};/* zajęcie danej osoby: ruch z RUCH i zdanie z palomeros-dane.js */
const Z=(id,n)=>zaj[id+n]??=(()=>{const [v,es,pl]=CZYN[n],i=IMIE(id);return{m:'pal_'+n,v,zd:[es.replace('{n}',i),pl.replace('{n}',i)],...RUCH[n]}})();
let IMIE=id=>id;
/* ---------- gdzie: układ domu, x w prawo od drzwi, z w stronę morza ---------- */
const LAWA=.30,MUREK=.33,st={y:0,wsp:0,chce:0,z:null,t:0},SCIANY=['przod','ulica','sciezka'];
const p_=(x,z,k,o={})=>({...naPodw(x,z,k),y:0,podl:PODW.y,...o});
/* którym dniem remontu jest ta chwila: ułamek to praca od 9 do 17 */
const POCZ=9,KON=17;
export const dzienObry=(s,h=s.h,dz=s.dz)=>s.obra?max(0,dz-s.obra.d)+kl((h-POCZ)/(KON-POCZ),0,1):0;
const MIEJSCA={
 mezclar:()=>p_(.10,3.92,0),serrar:()=>p_(2.6,4.90,0),clavar:()=>p_(2.6,4.90,0),pasar:()=>p_(-1.42,3.78,-PI/2),
 teja:e=>p_(OBRA.drabX(e),F+.75,PI),punto:()=>p_(.58,5.38,PI,{y:LAWA}),regar:()=>p_(2.12,F+.95,PI),reparar:()=>p_(-.6,4.1,2.6),
 sujetar:e=>p_(OBRA.drabX(e)+.50,F+.72,PI+.62),murek:()=>p_(-.62,5.62,PI-.12,{y:MUREK}),
 encalar:e=>{const K=KIEDY;if(e<K.przod){const t=kl((e-K.dach[1])/(K.przod-K.dach[1]),0,1);return p_(mix(2.5,-2.4,t),F+.78,PI)}if(e<K.ulica)return p_(-2.72,F+.74,PI+.42);return p_(3.42,mix(F+.25,F-1.2,kl((e-K.ulica)/(K.sciezka-K.ulica),0,1)),-PI/2)}};
/* karmienie Bruna: ten sam ruch co przy kotach, tylko głaszcze wyżej */
const PSU=id=>zaj[id+'perro']??={...DAJE(id),m:'pal_perro',zd:[`${IMIE(id)} está dando de comer a Bruno.`,`${IMIE(id)} karmi Bruna.`]};
/* co w danej chwili remontu robi Salvador; na zmianę, żeby nie stał cały dzień w jednym miejscu */
function robota(e,h){const K=KIEDY,q=floor(h*1.25)%4;if(e<K.dach[1])return q===2?'serrar':'teja';if(e<K.sciezka)return q===2?'mezclar':'encalar';if(e<K.drzwi)return'pintar';if(e<K.winorosl)return q===1?'serrar':'clavar';if(e<K.lawka)return'clavar';return null}
export function stworzPalomeros(G){
  const {npc,ja,P,LUDZIE,DZ}=G,S=()=>G.S(),dal=(x,z)=>hypot(x-ja.x,z-ja.z);let T=0,olla=null,pok=0;IMIE=id=>LUDZIE[id].i;
  const daj_=(id,n,e)=>({...(n==='pintar'?p_(1.15,F+.74,PI):MIEJSCA[n](e)),zaj:Z(id,n)});
  /* ---------- plan dnia ---------- */
  function plan(id,C){if(!DOM_P)return null;const {h,dz}=C,e=dzienObry(S(),h,dz);
    if(id==='rosa'||id==='nuria'){const z=zupa(id,C);if(z)return z}
    if(id==='salva'){if(h<7.3)return null;if(h<8.5)return{...przyMiejscu(GOLEB),podl:PODW.y};if(h>=POCZ&&h<13.3||h>=14.7&&h<KON){const r=robota(e,h);return r?daj_(id,r,e):h<16&&floor(h)%3?daj_(id,'reparar',e):null}if(h>=13.9&&h<14.6)return{...p_(1.42,5.38,PI,{y:LAWA}),zaj:Z(id,'comer')};if(h>=17.2&&h<18.2)return{...przyMiejscu(GOLEB),podl:PODW.y};return null}
    if(id==='nuria'){if(h>=8&&h<9)return{...p_(1.9,3.9,.4),zaj:MIOTLA};if(h>=13.15&&h<13.5)return{...KARMI(),y:0,podl:PODW.y,dokl:1,zaj:PSU(id)};if(h>=9.6&&h<12.2||h>=15&&h<16.4)return daj_(id,'punto',e);if(h>=12.3&&h<13)return daj_(id,'regar',e);if(h>=13.9&&h<14.6)return{...p_(.58,5.38,PI,{y:LAWA}),zaj:Z(id,'comer')};return null}
    /* Quique: rano szkoła (escuela.js), po obiedzie pomaga ojcu albo karmi gołębie, o piątej liczy stopnie, a wieczorem wszystko zapisuje */
    if(id==='quique'){const m=MIEJSCE.parque1,naMurku=n=>({...MIEJSCA.murek(),zaj:Z(id,n)});if(dz%2===0&&h>=10.2&&h<11.6&&m){const a={x:m.x-1.15,z:m.z-.75};return{...a,k:atan2(m.x-a.x,m.z-a.z)}}
      if(h>=18.3&&h<18.62)return{...KARMI(),y:0,podl:PODW.y,dokl:1,zaj:PSU(id)};if(h>=12&&h<13.3||h>=18.62&&h<19.25)return naMurku('apuntar');if(h>=13.9&&h<14.85)return naMurku('comer');if(h>=14.95&&h<15.9)return robota(e,h)==='teja'&&e<KIEDY.dach[1]?daj_(id,'sujetar',e):{...przyMiejscu(GOLEB_Q),podl:PODW.y};return licz.plan(C)}
    const p=POMOC_M[id];if(p&&S().obra){const k=ktoPomaga(dz-S().obra.d,dz),o=k&&k[0]===id&&pomoc(id,dz);if(o&&h>=o[0]&&h<o[1])return daj_(id,k[1],e)}return null}
  /* kto dziś przychodzi: osoba z tabeli, a jeśli nie ma czasu, ktoś inny, kto umie to samo */
  const dzis={};function ktoPomaga(d,dz){return dzis[d+':'+dz]??=(()=>{let co=null;for(const i in POMOC_M)for(const [n,c] of POMOC_M[i].k)if(n===d){co=c;if(pomoc(i,dz)[2])return[i,c]}if(!co)return 0;const l=['paco','maria','mar','pedro'];for(let i=0;i<4;i++){const a=l[(i+d)%4];if(pomoc(a,dz)[2])return[a,co]}return 0})()||null}
  /* najdłuższa wolna chwila między spotkaniami i zakupami tej osoby, razem z drogą w obie strony; za krótka: tego dnia nie przychodzi */
  const okna={};function pomoc(id,dz){return okna[id+dz]??=(()=>{const D=W.DRZWI[id],t=(hypot(D.x-W.DRZWI.nuria.x,D.z-W.DRZWI.nuria.z)*1.2+6)/118,z=[[0,9.3]];for(const e of spotkania(dz))if(e.m[id]&&!e.wDomu)z.push([e.h0-.1,e.h1]);for(const m of ['kram','paco'])for(const q of klienci(dz,m))if(q.id===id)z.push([q.h-.1,q.h+.45]);z.push([17,24]);z.sort((a,b)=>a[0]-b[0]);let n=null,k=0;for(const [a,b] of z){const c=a-k-2*t;if(c>.55&&(!n||c>n[2]))n=[k,a-t,c];k=max(k,b)}return n?[n[0],min(n[1],n[0]+t+2.4),n[2]]:[99,99,0]})()}
  const licz=stworzEscalones(G);
  const GOLEB={...ZAJECIA.rosa.find(z=>z.m==='kur_rosa'),m:'palomar_m',v:CZYN.palomas[0],zd:CZYN.palomas.slice(1).map(t=>t.replace('{n}',LUDZIE.salva.i))},GOLEB_Q={...ZAJECIA.rosa.find(z=>z.m==='kur_rosa'),m:'palomar_m',v:CZYN.palomas[0],zd:CZYN.palomas.slice(1).map(t=>t.replace('{n}',LUDZIE.quique.i))},MIOTLA={...ZAJECIA.maria.find(z=>z.m==='maria2'),m:'pal_miotla',v:CZYN.barrer[0],zd:CZYN.barrer.slice(1).map(t=>t.replace('{n}',LUDZIE.nuria.i))};
  /* kto stoi na drabinie, najpierw z niej schodzi, a dopiero potem idzie dalej */
  function zejdz(id,C,p){if(C.proba)return p;/* kto już niesie garnek, najpierw go doniesie */if(id==='rosa'&&st.z==='rosa')return zupa(id,C)||p;if(id!=='salva')return p;st.chce=p?.zaj===Z('salva','teja')?1:0;if(st.y<=.02)return p&&st.chce?{...p,y:st.y}:p;const m=st.m??daj_('salva','teja',dzienObry(S()));if(st.chce)st.m={...p};return{...(st.chce?p:m),zaj:Z('salva','teja'),y:st.y,pilne:1}}
  /* ---------- zupa ---------- */
  const PROG=p_(2.02,F+.30,PI),OKNO=p_(-1.3,F+.10,0),U_ROSY=()=>{const m=W.DRZWI.rosa;return{x:m.x+cos(m.k)*1.15,z:m.z-sin(m.k)*1.15,k:m.k}};
  const zKladzie=(id,n)=>zaj[id+n]??={m:'pal_'+n,cicho:1,v:CZYN[n][0],zd:[CZYN[n][1].replace('{n}',IMIE(id)),CZYN[n][2].replace('{n}',IMIE(id))],k:[0,.30,.46],rz:{},r(t,u){const a=gl(0,1.1,st.t)*(1-gl(2.0,3.0,st.t));return{poch:.50*a,kuca:.16*a,l:-1.1,p:-1.1}}};
  function zupa(id,C){if(C.proba)return null;const h=C.h;
    if(id==='rosa'){const t0=zupaOd(C.dz);if(t0===undefined||h<t0||h>t0+2.6)return null;if(st.z==='u'){const m=W.DRZWI.rosa;return{x:m.x,z:m.z,k:m.k,pilne:1}}if(st.z==='rosa')return{...p_(2.02,F+.80,PI),pilne:1,dokl:1,v:1.4,zaj:zKladzie('rosa','dejar')};return null}
    if(st.z==='prog'&&T-st.od>9)return{...p_(2.02,F+.80,PI),pilne:1,dokl:1,zaj:zKladzie('nuria','recoger')};if(st.z==='nuria')return{...p_(-1.3,F+.66,PI),pilne:1,dokl:1,zaj:zKladzie('nuria','poner')};return null}
  /* gdzie jest garnek po wejściu do gry: wynika z dnia i godziny */
  const gdzieByl=({dz,h})=>{const d=((dz%6)+6)%6,t=zupaOd(dz);if(t!==undefined&&h>t+1.6)return'okno';if(zupaOd(dz-1)!==undefined&&h<(ODDAJE[d]??0)-.9)return'okno';return'u'};
  function zrobOlla(){olla=grupa(()=>{daj('gladki',toczony([[0,0],[.105,0],[.128,.02],[.132,.135],[.138,.142],[.128,.142],[0,.13]],28),0,0,0,0,0,0,0xb5483a);daj('gladki',toczony([[.136,.142],[.120,.158],[.05,.176],[0,.180]],28),0,0,0,0,0,0,0xf0e6d0);daj('drewno',kul(.018,1,.8,1),0,.190,0,0,0,0,0x6a4526);for(const e of [-1,1])daj('zelazo',obrecz(.030,.007,12,PI),e*.132,.110,0,PI/2,0,-e*PI/2,0x3a3c40)});olla.visible=false;scena.add(olla);X.cele.push({es:'la olla',pl:'garnek',p:olla.position,r:.2,q:olla.position,gdy:()=>olla.visible})}
  function ollaTyk(dt){const s=S();const h_=s.dz*24+s.h;if(!st.z||abs(h_-st.h_)>.4){/* początek gry, sen albo przewinięty czas */st.z=gdzieByl(s);st.t=st.pol=0}st.h_=h_;
    const d=((s.dz%6)+6)%6,t0=zupaOd(s.dz),R=npc.rosa,N=npc.nuria;if(!R||!N)return;const faza=(z)=>{st.z=z;st.t=0;st.od=T};
    if(st.z==='u'&&t0!==undefined&&s.h>=t0&&s.h<t0+1.2){const m=W.DRZWI.rosa;if(hypot(R.x-m.x,R.z-m.z)<1.3&&!R.wDomu&&!R.iz&&!R.siad)faza('rosa')}
    /* ktoś zatrzymał Rosę na długo: garnek trafia na miejsce, gdy nikt nie patrzy */
    if((st.z==='rosa'||st.z==='prog'||st.z==='nuria')&&(s.h>t0+2.6||t0===undefined)&&dal(PROG.x,PROG.z)>25&&dal(R.x,R.z)>25)faza('okno');
    const przy=(q,n)=>!!q.zaj&&q.zaj===zaj[(q===R?'rosa':'nuria')+n]&&!(q.przerwa>0);
    if(st.z==='rosa'&&przy(R,'dejar')){st.t+=dt;if(st.t>1.6&&!st.pol){st.pol=1;slych('stuk',PROG)}if(st.t>3.1){faza('prog');st.pol=0;R.zaj=null;R.mysl=.1;if(dal(R.x,R.z)<9&&!G.rozm('rosa'))G.rzuca('rosa',...SOPA.puk)}}
    else if(st.z==='prog'&&przy(N,'recoger')){st.t+=dt;if(st.t>1.6)st.pol=1;if(st.t>3.1){faza('nuria');N.zaj=null;N.mysl=.1;st.pol=0;if(dal(N.x,N.z)<9&&!G.rozm('nuria'))G.rzuca('nuria',...SOPA.otra)}}
    else if(st.z==='nuria'&&przy(N,'poner')){st.t+=dt;if(st.t>1.3)st.pol=1;if(st.t>2.6){faza('okno');st.pol=0;N.zaj=null;N.mysl=.1}}
    else if(st.z==='okno'&&ODDAJE[d]!==undefined&&s.h>=ODDAJE[d]-.75&&s.h<ODDAJE[d]+1){if(hypot(N.x-W.DRZWI.nuria.x,N.z-W.DRZWI.nuria.z)<4.5||dal(N.x,N.z)>30)faza('oddaje')}
    else if(st.z==='oddaje'){const u=U_ROSY();if(s.h>ODDAJE[d]+.05&&hypot(N.x-u.x,N.z-u.z)<3.4){if(s.h>ODDAJE[d]+.55)faza('u')}else if((ODDAJE[d]===undefined||s.h>ODDAJE[d]+1.2)&&dal(N.x,N.z)>20)faza('u')}
    if(!olla)zrobOlla();const nies=st.z==='oddaje'?N:st.z==='rosa'&&!st.pol?R:st.z==='prog'&&st.pol?N:st.z==='nuria'&&!st.pol?N:null;st.nies=nies;olla.visible=true;
    if(nies){const c=cos(nies.k),q=sin(nies.k),h=nies.h,fz=.31;olla.position.set(nies.x+q*fz,nies.y+.40*h+.02*abs(sin(nies.krok*2.2))*(nies.ide||0),nies.z+c*fz);olla.rotation.y=nies.k;olla.visible=nies.jest!==false&&!ja.jask;if(nies.zaj&&st.t>0){const a=gl(0,1.1,st.t);const c2=st.z==='nuria'?OKNO:PROG,y=PODW.y+(st.z==='nuria'?.90:.02);olla.position.lerp(_b.set(c2.x,y,c2.z),st.z==='prog'?1-gl(1.6,2.8,st.t):gl(.4,1.3,st.t))}}
    else{/* u Rosy garnek stygnie przed drzwiami tylko w dniu, w którym go niesie albo dostała z powrotem; pojawia się i znika, gdy nikt nie patrzy z bliska */if(st.z==='u'){const u=U_ROSY(),ma=t0!==undefined&&s.h>t0-2&&s.h<t0+2||ODDAJE[d]!==undefined&&s.h>ODDAJE[d]&&s.h<ODDAJE[d]+2;if(dal(u.x,u.z)>16||st.wid===undefined)st.wid=ma}else st.wid=true;const m=st.z==='u'?U_ROSY():st.z==='okno'||st.z==='nuria'?OKNO:PROG;olla.position.set(m.x,st.z==='u'?W.grunt(m.x,m.z):PODW.y+(m===OKNO?.90:.02),m.z);olla.rotation.y=m.k||0;olla.visible=st.wid&&!ja.jask&&dal(m.x,m.z)<70&&!(m===OKNO&&(s.h>20.2||s.h<6.8))}}
  const slych=(n,q)=>{const d=dal(q.x,q.z);if(d<13)DZ[n]?.(max(.1,1-d/13))};
  /* obie dłonie na uszach garnka */
  function lapy(){licz.lapy();const q=st.nies;if(!q?.b?.chw||q.jest===false||!olla)return;const c=cos(-q.k),s=sin(-q.k),h=q.s;for(const e of [1,-1]){const x=olla.position.x-q.x+cos(q.k)*.145*e,z=olla.position.z-q.z-sin(q.k)*.145*e,C=q.b.chw[e>0?0:1];C.p.set((x*c+z*s)/h,(olla.position.y+.10-q.y)/h,(-x*s+z*c)/h);C.w=1}}
  /* ---------- co klatkę ---------- */
  function tyk(dt){T+=dt;const s=S();if(!s||!DOM_P)return;if(!s.obra){if(G.gosc())return;s.obra={d:s.dz};G.rozglos()}
    const e=dzienObry(s);if((pok-=dt)<=0){pok=.4;OBRA.ustaw(floor(e*160)/160)}
    /* na drabinę i z drabiny: szczebel po szczeblu */const q=npc.salva,Zt=Z('salva','teja');if(q){const na=q.zaj===Zt&&st.chce,cel=na?1.62:0,v=.55*dt;if(q.zaj!==Zt&&st.y>.02&&(q.tr||q.cel||q.iz))st.y=max(0,st.y-2.4*dt);else st.y=st.y<cel?min(cel,st.y+v):max(cel,st.y-v);st.wsp=q.zaj===Zt&&abs(st.y-cel)>.03?1:0;if(st.y<=.02)st.m=null}
    ollaTyk(dt);licz.tyk(dt)}
  /* ---------- rozmowy ---------- */
  function opcje(id){const o=[],q=npc[id],e=dzienObry(S()),mow=(a,b)=>G.mow(id,a,b),raz_=k=>(P.palomeros??={})[k]!==S().dz,uz=k=>{(P.palomeros??={})[k]=S().dz;G.zapisz()};
    if(id==='salva'&&raz_('obra'))o.push({es:OBRA_M.p[0],pl:OBRA_M.p[1],f(){uz('obra');mow(...OBRA_M.o.find(([d])=>e<d).slice(1))}});
    const p=POMOC_M[id];if(p&&q?.zaj&&Object.values(zaj).includes(q.zaj)&&!q.zaj.cicho&&raz_('pom'+id))o.push({es:OBRA_M.pom[0],pl:OBRA_M.pom[1],f(){uz('pom'+id);G.lubGo(id,.2);mow(...p.m)}});
    if(id==='quique')o.push(...licz.opcje(uz,raz_,(a,b,l)=>G.mow(id,a,b,l)));
    if(id==='rosa'&&(st.z==='rosa'||st.z==='prog')&&raz_('olla'))o.push({es:ZUPA_M.p[0],pl:ZUPA_M.p[1],f(){uz('olla');G.mow('rosa',...ZUPA_M.o,[{es:ZUPA_M.p2[0],pl:ZUPA_M.p2[1],f:()=>G.mow('rosa',...ZUPA_M.o2)}])}});
    if(id==='nuria'&&(st.z==='okno'||st.z==='nuria'||st.z==='prog')&&raz_('quien'))o.push({es:ZUPA_M.n[0],pl:ZUPA_M.n[1],f(){uz('quien');mow(...ZUPA_M.on)}});
    return o}
  return{cisza:q=>q===npc.quique&&licz.trwa(),plan,zejdz,pomoc,ktoPomaga,tyk,lapy,opcje,licz,/* dziecko liczy stopnie: samo prowadzi swoje kroki i wzrok */krok:(id,q,dt)=>id==='quique'?licz.krok(q,dt):null,patrz:id=>id==='quique'?licz.patrz():null,przerywa:id=>id==='quique'&&licz.przerywa(),dzien:()=>dzienObry(S()),stan:()=>({...st,nies:st.nies?.id})}}
