/* Waga Loli naprawdę waży: Lola schyla się pod ladę, wyciąga to, o co ktoś poprosił, i rzuca na szalę. Wskazówka skacze
   po każdej sztuce, a na koniec wszystko przesypuje się do koszyka (cesta.js). Zamawia się głosem: questy-compra.js. */
import * as X from './silnik.js';
import {ziemia} from './swiat.js';
import {W_} from './obejscia.js';
const {THREE,V,daj,grupa,walec,klocek,macierz,scena,kl}=X,{sin,cos,PI,min,max,sqrt,hypot,exp}=Math;
const KRAM={x:-6.6,z:9.6,k:2.5},WAGA=[1.02,.895,.30,.1],SZALA=.492,TARCZA=2;/* tyle kilogramów to pełny obrót */
/* ile sztuk wchodzi na kilogram */
export const NA_KILO={tomate:6,naranja:4,pimiento:6,melocoton:6,calabacin:4,berenjena:4,cereza:10,uva:2,higo:12,lechuga:2,huevo:16};
let Z=null;
/* Lola: schyla się, wstaje z rzeczą w łapach i rzuca; faza f idzie od 0 do 1 na każdą sztukę */
export const PESA={v:['pesar','ważyć'],zd:['Lola está pesando la compra.','Lola waży zakupy.'],k:[0,.70,.36],rz:{},
 r(t,u){const f=Z?.f??0,dol=f<.22?f/.22:f<.44?1-(f-.22)/.22:0,rzut=f>.62?sin(min(1,(f-.62)/.38)*PI):0,d=dol*dol*(3-2*dol);u.chwyt(1,.06,.70-.42*d+.24*rzut,.34);u.chwyt(2,-.06,.70-.42*d+.24*rzut,.34);return{l:-1.4-.5*rzut,p:-1.4-.5*rzut,poch:.05+.62*d-.10*rzut,obr:.62*(1-d)}}};
export function stworzBascule({npc,ja,DZ,kam}){
  let ig=null,kat=0,v=0,kg=0,lez=[],leci=[];const M=new THREE.Matrix4(),q=V(),a=V();
  function postaw(){M.copy(macierz(KRAM.x,ziemia(KRAM.x,KRAM.z),KRAM.z,KRAM.k)).multiply(macierz(...WAGA));const o=new THREE.Group();o.applyMatrix4(M);
    ig=new THREE.Group();ig.position.set(0,.30,.037);ig.add(grupa(()=>{daj('kolor',klocek(.0055,.088,.003),0,.036,0,0,0,0,0xc0281e);daj('kolor',walec(.009,.009,.005,12).rotateX(PI/2),0,0,.001,0,0,0,0x2a2a30)}));ig.traverse(m=>{m.frustumCulled=false});o.add(ig);scena.add(o)}
  /* miejsce sztuki nr i na szali */
  const slot=(i,na)=>{const w=i/6|0,n=i%6,r=(n?.082:0)*(w?.8:1),c=n*1.257+w*.6;return a.set(sin(c)*r,SZALA+w*.062,cos(c)*r).applyMatrix4(na)};
  const lapy=()=>{const L=npc.kram,d=Z.f<.22?Z.f/.22:Z.f<.44?1-(Z.f-.22)/.22:0,y=.72-.42*d*d*(3-2*d);return q.set(L.x+sin(L.k)*.36,(L.y||0)+y,L.z+cos(L.k)*.36)};
  const rzecz=n=>{const g=grupa(()=>W_[n]());g.traverse(m=>{m.castShadow=true;m.frustumCulled=false});g.rotation.y=(lez.length+leci.length)*1.9;scena.add(g);return g};
  const sprzatnij=()=>{for(const s of[...lez,...leci])scena.remove(s.g);if(Z?.g)scena.remove(Z.g);lez=[];leci=[];kg=0};
  return{trwa:()=>!!Z,
    /* n: co, ile, waga jednej sztuki, potem: co zrobić, gdy wszystko leży (dostaje miejsca sztuk) */
    waz(n,ile,potem,o={}){sprzatnij();Z={n,ile,i:0,f:0,g:null,jedna:o.kg??1/NA_KILO[n],tempo:ile>6?1.5:1.05,potem,czeka:0,moje:!!o.moje}},
    przerwij(){sprzatnij();Z=null},zdejmij:sprzatnij,kg:()=>kg,
    /* gdzie leżą teraz sztuki, żeby koszyk wiedział, skąd lecą */
    miejsca:()=>lez.map(s=>s.g.position.clone()),
    klatka(dt){if(hypot(ja.x-KRAM.x,ja.z-KRAM.z)>60){if(Z||lez.length){sprzatnij();Z=null}return}if(!ig)postaw();
      if(Z&&Z.i<Z.ile){const f0=Z.f;Z.f+=dt*Z.tempo;if(f0<.22&&Z.f>=.22)Z.g=rzecz(Z.n);if(Z.g)Z.g.position.copy(lapy());
        if(f0<.72&&Z.f>=.72&&Z.g){leci.push({g:Z.g,od:Z.g.position.clone(),t:0,i:lez.length+leci.length});Z.g=null}if(Z.f>=1){Z.f=0;Z.i++}}
      else if(Z&&!leci.length&&(Z.czeka+=dt)>.7){const p=Z.potem;Z=null;p?.()}
      for(const s of leci){s.t=min(1,s.t+dt/.46);s.g.position.lerpVectors(s.od,slot(s.i,M),s.t);s.g.position.y+=.52*sin(s.t*PI);s.g.rotation.x=(1-s.t)*5;if(s.t>=1){s.g.rotation.x=0;lez.push(s);kg+=Z?.jedna??0;DZ.stuk?.()}}
      leci=leci.filter(s=>s.t<1);
      /* na wąskim ekranie waga nie mieści się obok Loli: wzrok sam idzie między nie */
      if(Z?.moje&&kam.aspect<1&&hypot(ja.vx||0,ja.vz||0)<.3){const w=q.setFromMatrixPosition(M),L=npc.kram,c=Math.atan2((w.x*1.3+L.x*.7)/2-ja.x,(w.z*1.3+L.z*.7)/2-ja.z),r=Math.atan2(sin(c-ja.k),cos(c-ja.k));ja.k+=r*(1-exp(-dt*3))}
      /* wskazówka na sprężynie */
      const cel=kg/TARCZA*PI*2;v+=((cel-kat)*70-v*7)*min(dt,.04);kat+=v*min(dt,.04);ig.rotation.z=-kat-.02}}}
