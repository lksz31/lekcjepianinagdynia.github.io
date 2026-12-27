/* Gazeta do czytania we wsi: gdzie leżą egzemplarze, kto co o nich mówi i co z nich wynika.
   – Bieżący numer: własny w łapie (enmano.js, przytrzymanie) albo cioci, na jej stole, gdy już go obejrzała. Stare numery stoją w koszyku przy kominku.
   – «¿Qué dice el periódico?»: każdy ma w tym tygodniu swoje zdanie albo pytanie (gaceta-dane.js; pytania zadaje preguntas.js, więc odpowiada się
     własnymi słowami). Marina mówi pierwszą stronę z pamięci, a co powiedziane na głos, to wraca na papier.
   – Przed siódmym numerem Marina pyta, co przekazać panu z dworca. Od odpowiedzi zależy dalszy ciąg powieści.
   S.gaz = {cr: {numer: litery krzyżówki}, v: 'A'|'B'} – wspólne dla wszystkich; prowadzi to gospodarz. */
import * as X from './silnik.js';
import {CIOCIA} from './swiat.js';
import {gazetaBulto,druk} from './periodico-hoja.js';
import {NUMERY,CENY,nrDnia} from './periodico-textos.js';
import {numer} from './periodico-lam.js';
import {litera} from './crucigrama.js';
import {VOCES,SIEMPRE,LEE,VOTO,MIO} from './gaceta-dane.js';
import {DICE} from './periodico-dane.js';
const {THREE,V,w,macierz,grupa,daj,scena,slowo,przeszkoda,cele,rng}=X,{PI,min,max,cos,sin,hypot}=Math;
/* w układzie domu cioci: wolny brzeg stołu i kąt między umywalką a kominkiem; góra strony patrzy od siedzącego */
const STOL={x:-.62,y:.80,z:-.325,k:PI+.10},KOSZ={x:3.02,z:-3.06,k:.35},CZYTA=.55/* godziny: tyle ciocia ogląda, zanim odłoży */;
export function stworzGacete(G){
  const {P,ja,doSiebie,poznaj,zapisz}=G,S=()=>G.S(),B=()=>S()?.per,teraz=()=>S().dz*24+S().h,nr=()=>{const b=B();return b?nrDnia(b.dz):0},droga=()=>S().gaz?.v||'B',D=n=>numer(n,droga());
  const uRosy=()=>{const l=B()?.l?.rosa;if(!l||l.co==='jug'||l.co==='puerta'&&!l.w)return false;return teraz()-(l.w||l.h)>CZYTA},stare=()=>Array.from({length:max(0,nr()-1)},(_,i)=>nr()-1-i);
  /* ---------- rzeczy w domu cioci ---------- */
  const DOM=()=>macierz(CIOCIA.x,CIOCIA.y+.22,CIOCIA.z,CIOCIA.ry);let zbud=null,ile=-1,jest=null,nrG=0;
  function buduj(){const M=DOM().clone(),z={};z.stol=gazetaBulto();z.stol.applyMatrix4(M.clone().multiply(macierz(STOL.x,STOL.y,STOL.z,STOL.k)));scena.add(z.stol);
    z.pS=V(STOL.x,STOL.y,STOL.z).applyMatrix4(M);z.pK=V(KOSZ.x,.26,KOSZ.z).applyMatrix4(M);
    /* wiklinowy koszyk: żebra i oplot, każdy rząd trochę inny */
    const r=rng(733),K=M.clone().multiply(macierz(KOSZ.x,0,KOSZ.z,KOSZ.k)),kol=()=>[0xa9793f,0xb98a4e,0x9c6d38,0xc0935a][r()*4|0],R=y=>.165+.045*Math.sin(min(1,y/.27)*1.35);
    const kosz=grupa(()=>{daj('drewno',new THREE.CylinderGeometry(.165,.165,.012,20),0,.008,0,0,0,0,0x8a6034);for(let i=0;i<18;i++){const a=i/18*PI*2,y=.13;daj('drewno',new THREE.CylinderGeometry(.0052,.0052,.265,5),cos(a)*R(y),y+.006,sin(a)*R(y),0,-a,-.16,0x8f6536)}
      for(let i=0;i<15;i++){const y=.014+i*.0172,g=new THREE.TorusGeometry(R(y),.0098,5,26);g.rotateX(PI/2);const p=g.attributes.position;for(let j=0;j<p.count;j++){const a=Math.atan2(p.getZ(j),p.getX(j)),q=1+(i%2?1:-1)*.030*sin(a*9);p.setX(j,p.getX(j)*q);p.setZ(j,p.getZ(j)*q)}g.computeVertexNormals();daj('drewno',g,0,y,0,0,r()*.1,0,kol())}
      for(const [y,q] of [[.272,.0145],[.288,.011]]){const g=new THREE.TorusGeometry(R(y)+.004,q,6,30);g.rotateX(PI/2);daj('drewno',g,0,y,0,0,0,0,0xa57440)}for(const e of [-1,1]){const g=new THREE.TorusGeometry(.055,.0085,6,14,PI);daj('drewno',g,e*.212,.285,0,0,PI/2,0,0x9c6d38)}});
    kosz.applyMatrix4(K);scena.add(kosz);z.kosz=kosz;
    /* numery stoją grzbietem do góry, lekko przechylone, każdy inaczej */
    z.w=Array.from({length:6},(_,i)=>{const o=new THREE.Group(),b=gazetaBulto();b.rotation.set(PI/2+.10,0,(r()-.5)*.16);b.position.set((r()-.5)*.02,.155+r()*.03,-.090+i*.036);b.scale.setScalar(.94);o.add(b);o.applyMatrix4(K);o.visible=false;scena.add(o);return o});
    w(M.clone().multiply(macierz(KOSZ.x,0,KOSZ.z,0)),()=>przeszkoda(0,0,.24));
    for(const [es,pl,p,rr] of [['la cesta','kosz',z.pK,.24],['el mimbre','wiklina',z.pK.clone().add(V(0,-.14,0)),.12]])cele.push({es,pl,p,q:p,r:rr,wn:'rosa'});
    const pG=V(0,-999,0);cele.push({es:'el periódico',pl:'gazeta',p:pG,q:pG,r:.15,wn:'rosa'});z.cel=pG;return z}
  function tyk(){const s=S();if(!s)return;const n=nr();if(n!==nrG){nrG=n;if(n)druk(D(n),n,droga())}if(hypot(ja.x-CIOCIA.x,ja.z-CIOCIA.z)>45)return;const Z=zbud??=buduj(),k=stare().length,u=uRosy();if(k!==ile){ile=k;Z.w.forEach((o,i)=>o.visible=i<k)}if(u!==jest){jest=u;Z.stol.visible=u;Z.cel.copy(u?Z.pS:V(0,-999,0))}}
  /* ---------- czytanie ---------- */
  const otworz=(n,o)=>{poznaj('el periódico','gazeta',null,true);G.lector().otworz(n,o)};
  function oferty(daje,patrzy,of){const Z=zbud;if(!Z)return;if(uRosy()&&hypot(Z.pS.x-ja.x,Z.pS.z-ja.z)<2.6)daje(patrzy(Z.pS.x,Z.pS.y+.02,Z.pS.z,2.6,.26,[.15,.04,.11])*1.02,()=>of(...MIO.mesa,'Léelo',()=>otworz(nr())));
    if(hypot(Z.pK.x-ja.x,Z.pK.z-ja.z)<2.8)daje(patrzy(Z.pK.x,Z.pK.y-.06,Z.pK.z,2.8,.34,[.22,.18,.22]),()=>of(...(stare().length?MIO.cesta:['la cesta','kosz']),'Mira',()=>{poznaj('la cesta','kosz',null,true);const l=stare();if(!l.length)return doSiebie(MIO.vacia);if(!P.gazC){P.gazC=1;zapisz();doSiebie(MIO.una)}otworz(l[0],{lista:l})}))}
  /* ---------- rozmowy ---------- */
  const glos=(n,id)=>{const v=VOCES[min(n,11)]?.[id];return v?.A?v[droga()]:v};
  /* pytanie o ten numer dla preguntas.js; Marina ma jedno ważne, zanim wyjdzie siódmy */
  const glosuje=()=>nr()===6&&!S().gaz?.v&&!('mar:voto' in (P.preg?.r||{}));
  function pytanie(id,pilne){const n=nr(),b=B();if(!n)return null;if(id==='mar')return glosuje()?{...VOTO,f:v=>v!=='-'&&G.zrob('per',{a:'v',v})}:null;if(pilne)return null;const l=b.l[id],v=glos(n,id);if(!v?.q||teraz()-b.dz*24>110||!(l&&l.co!=='jug'&&(l.co!=='puerta'||l.w))&&!'nico trini carmen benito'.includes(id))return null;const k='gaz'+n;return id+':'+k in(P.preg?.r||{})?null:{k,...v}}
  function mowi(id){const n=nr(),q=pytanie(id),v=glos(n,id);if(q)return G.wolna(id,G.preguntas().zadajTo(id,q));const d=v?.d||(n===1?DICE[id]:null)||SIEMPRE[id]||DICE[id];G.wolna(id,d)}
  /* Marina: pierwsza strona z pamięci, po dwa–trzy zdania */
  const kawalki=t=>{const l=[];for(const z of t.match(/[^.!?»]+[.!?»]+(?:\s|$)/g)||[t]){const o=l.at(-1);if(o&&(o+z).length<150)l[l.length-1]+=z;else l.push(z)}return l.map(z=>z.trim())};
  function czyta(){const n=nr(),d=D(n);if(!n)return;G.seria('mar',[LEE.antes,...d.p.flatMap(kawalki).map(t=>[t,''])],()=>G.wolna('mar',LEE.despues));G.lector().przeczytana(n,'n')}
  /* ---------- wspólne: litery krzyżówki i wiadomość dla pana z dworca ---------- */
  function regula(kto,d){if(d?.a!=='l'&&d?.a!=='v')return false;const g=S().gaz??={cr:{}};if(d.a==='l'){if(!litera(g,d))return true}else{if(d.v!=='A'&&d.v!=='B'||g.v||nr()!==6)return true;g.v=d.v}G.rozglos();return true}
  return{nr,regula,oferty,tyk,pytanie,mowi,czyta,moja:()=>{if(!P.perNr||P.perNr>nr())P.perNr=nr();return P.perNr||0},/* jeden towar w tygodniu drożej u Loli: tak piszą na ostatniej stronie */drozej:i=>{const n=nr();return n&&D(n).sube===i?1.5:1},co:()=>nr()?CENY[D(nr()).sube]?.[0]:null,test:{uRosy,stare,glos,kawalki,zbud:()=>zbud,STOL,KOSZ}}}
