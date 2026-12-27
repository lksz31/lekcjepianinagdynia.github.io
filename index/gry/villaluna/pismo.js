/* Pismo w Villalunie. Co napisze mieszkaniec, spływa z deski, kartki albo tablicy. Zostaje tylko to, co pisze osoba,
   której tamtej nocy tu nie było, i tylko wtedy, gdy napis zgadza się z tym, co stoi przed oczami. Nikt o tym nie mówi: to widać. */
import {THREE,V,rng,scena} from './silnik.js';import {rotulo} from './rotulos.js';
export const REKA='Caveat,"Segoe Print","Bradley Hand",cursive',SZYLD='Georgia,"Times New Roman",serif';
const zywe=new Set(),{min,max}=Math,kl=(x,a=0,b=1)=>min(b,max(a,x)),gl=(a,b,x)=>{x=kl((x-a)/(b-a));return x*x*(3-2*x)};
/* litery/<kod>.webp: każda litera ma własną, wcześniej wygenerowaną animację tuszu na mokrym papierze – mięknie, jaśnieje,
   puszcza strużki i wsiąka do zera. 24 klatki po 6 w rzędzie; komórka 1,5 × 2,15 wysokości pisma, linia pisma na 0,98. Częste litery mają dwie odmiany. */
const DWIE='aeosrnildtcu',KL=24,KOL=6,SZ=1.5,WY=2.15,BAZA=.98,LIT=new Map(),plik=(z,b)=>z.codePointAt(0).toString(16)+(b?'b':'');
const obraz=(z,b)=>{const a=LIT.get(plik(z,b));if(a?.ok)return a;const c=b&&LIT.get(plik(z));return c?.ok?c:null};
export function wczytajLitery(napis){const l=[];for(const z of new Set(napis.replace(/\s/g,'')))for(const b of DWIE.includes(z)?[0,1]:[0]){const k=plik(z,b);let i=LIT.get(k);if(!i){i=new Image();LIT.set(k,i);i.src=new URL(`litery/${k}.webp`,import.meta.url);i.gotowe=i.decode().then(()=>{i.ok=true},()=>{})}l.push(i.gotowe)}return Promise.all(l)}
/* tlo(g,W,H) maluje pustą powierzchnię; kol – farba; reka – pismo odręczne; trwaly – ten napis się nie rozpływa;
   rotulo – ozdobny szyld (rotulos.js): najpierw powstają litery, potem od środka wyrasta gałązka */
export class Pismo{
  constructor(c,t,tlo,o={}){Object.assign(this,{c,t,tlo,o,napis:'',stan:'puste',cz:0,dl:0,czeka:null});this.z=document.createElement('canvas');this.z.width=c.width;this.z.height=c.height;this.maluj()}
  /* układ: każda litera osobno, żeby każda mogła się potem rozpłynąć po swojemu */
  uklad(napis,s){const g=this.z.getContext('2d'),W=this.z.width,H=this.z.height,w=napis.split('\n'),mg=this.o.mg??W*.06,l=this.lit=[];if(!napis)return l;
    const f=this.kroj=s.reka?q=>`700 ${q}px ${REKA}`:q=>`italic 700 ${q}px ${this.o.font||SZYLD}`;let px=s.px||this.o.px||H/w.length*(s.reka?.80:.62);do{g.font=f(px);px*=.95}while(max(...w.map(x=>g.measureText(x).width))>W-2*mg&&px>9);g.font=f(px);
    const wys=px*(s.reka?1.0:1.2);g.textBaseline='middle';const m=g.measureText('H').actualBoundingBoxAscent;g.textBaseline='alphabetic';const d=g.measureText('H').actualBoundingBoxAscent-m;this.px=px;
    w.forEach((x,i)=>{const cala=g.measureText(x).width,y=H/2+(i-(w.length-1)/2)*wys+px*.05+d;let j=0;for(const z of x){j+=z.length;if(z===' ')continue;const a=g.measureText(z).width;l.push({z,x:W/2-cala/2+g.measureText(x.slice(0,j)).width-a/2,y})}});return l}
  wzor(napis,s){if(this.o.rotulo){const q=rotulo(this.o.rotulo,napis,this.z.width,this.z.height);this.z=q.L;this.oz=q.O;return}const g=this.z.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,this.z.width,this.z.height);if(!this.uklad(napis,s).length)return;g.font=this.kroj(this.px);g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=s.kol||this.o.kol||'#1c4f9c';for(const q of this.lit)g.fillText(q.z,q.x,q.y);if(s.reka&&!this.o.trwaly)wczytajLitery(napis)}
  odnow(){if(!this.napis)return;this.wzor(this.napis,this.s);this.maluj()}
  ustaw(napis,s={}){if(this.stan==='jest'&&this.napis===napis&&this.klucz===JSON.stringify(s))return;this.klucz=JSON.stringify(s);this.napis=napis;this.s=s;this.wzor(napis,s);this.stan=napis?'jest':'puste';zywe.delete(this);this.maluj()}
  /* litera po literze; potem f albo rozpłynięcie */
  pisz(napis,s={},f){this.klucz=JSON.stringify(s);this.napis=napis;this.s=s;this.wzor(napis,s);this.stan='pisze';this.cz=0;this.dl=s.czas||.5+napis.length*.13;this.po=f;zywe.add(this)}
  /* stary napis wyłania się spod wytartej farby: najpierw blady ślad na całej desce, potem kolor plama po plamie */
  wraca(napis,s={},f){this.klucz=JSON.stringify(s);this.napis=napis;this.s=s;this.wzor(napis,s);this.stan='wraca';this.cz=0;this.dl=s.czas||3.4;this.po=f;const r=rng(napis.length*53+11),W=this.z.width,H=this.z.height;this.plamy=Array.from({length:46},(_,i)=>{const x=(i%12+.5+(r()-.5)*1.1)/12,y=((i/12|0)+.5+(r()-.5)*.9)/4;return{x:x*W,y:y*H,od:.62*min(1,Math.hypot((x-.5)*1.7,(y-.5)*.8))*.8+r()*.18,R:H*(.34+r()*.22)}});zywe.add(this)}
  splyn(f){if(!this.napis)return f&&f();wczytajLitery(this.napis);this.stan='splywa';this.cz=0;this.ost=-1;this.dl=this.s?.wolno||4.8;this.po=f;this.zmoknij();zywe.add(this)}
  /* woda rozchodzi się po kartce od kilku miejsc: tam litery rozpływają się najpierw */
  zmoknij(){const W=this.z.width,H=this.z.height,r=rng(this.napis.length*31+7),n=this.lit.length>30?4:2,pl=[];for(let i=0;i<n;i++)pl.push([r()*W,r()*H]);let mx=1;const b={};
    for(const q of this.lit){q.d=min(...pl.map(([x,y])=>Math.hypot(q.x-x,q.y-y)));mx=max(mx,q.d);b[q.z]=(b[q.z]||0)+1;q.b=b[q.z]%2===0&&DWIE.includes(q.z)}
    for(const q of this.lit){q.od=.34*q.d/mx+r()*.07;q.dl=min(1-q.od,.52+r()*.16);q.kap=r()<.45}
    /* te słowa zostają najdłużej */const o=this.s?.ostatnie?.replace(/\s/g,''),i=o?this.lit.map(q=>q.z).join('').indexOf(o):-1;if(i>=0)this.lit.forEach((q,j)=>{const t=j>=i&&j<i+o.length;q.od=t?.60+.05*(j-i)/o.length+r()*.03:q.od*.55;q.dl=t?.30:min(.44,q.dl)})}
  rozplyw(p){const g=this.z.getContext('2d'),W=this.z.width,H=this.z.height,px=this.px,w=px*SZ,h=px*WY;g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.globalCompositeOperation='lighter';g.fillStyle='#fff';g.font=this.kroj(px);g.textAlign='center';g.textBaseline='alphabetic';
    for(const q of this.lit){const f=kl((p-q.od)/q.dl),k=3+f*(KL-4);if(f>=1)continue;const im=this.s?.reka&&obraz(q.z,q.b),ostra=im?1-gl(3,5.6,k):(1-f)**1.5;
      if(ostra>.004){g.globalAlpha=ostra;g.fillText(q.z,q.x,q.y)}
      if(im&&ostra<1){const i=k|0,u=k-i,a=im.width/KOL,c=im.height/(KL/KOL),x=q.x-w/2,y=q.y-px*BAZA;for(const [j,v] of [[i,1-u],[min(i+1,KL-1),u]]){g.globalAlpha=v*(1-ostra);if(g.globalAlpha>.004)g.drawImage(im,(j%KOL)*a,(j/KOL|0)*c,a,c,x,y,w,h)}}
      if(f>.5&&q.kap){q.kap=0;this.o.kap?.(q.x/W)}}
    g.globalAlpha=1;g.globalCompositeOperation='source-in';g.fillStyle=this.s?.kol||this.o.kol||'#1c4f9c';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}
  maluj(){const g=this.c.getContext('2d'),W=this.c.width,H=this.c.height;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;this.tlo(g,W,H);if(this.stan==='jest'){if(this.oz)g.drawImage(this.oz,0,0);g.drawImage(this.z,0,0)}
    else if(this.stan==='pisze'){const c=kl(this.cz/this.dl),p=this.oz?kl(c/.68):c,x=W*(.03+p*.95);if(this.oz&&c>.6){const q=gl(.6,1,c)*W/2;g.drawImage(this.oz,W/2-q,0,q*2,H,W/2-q,0,q*2,H)}g.save();g.beginPath();g.moveTo(0,0);g.lineTo(x+H*.10,0);g.lineTo(x-H*.10,H);g.lineTo(0,H);g.clip();g.drawImage(this.z,0,0);g.restore()}
    else if(this.stan==='wraca'){const c=kl(this.cz/this.dl),M=Pismo.maska??=document.createElement('canvas'),B=Pismo.bufor??=document.createElement('canvas');for(const q of [M,B])if(q.width!==W||q.height!==H){q.width=W;q.height=H}const m=M.getContext('2d'),b=B.getContext('2d'),raz=q=>{if(this.oz)q.drawImage(this.oz,0,0);q.drawImage(this.z,0,0)};
      g.globalAlpha=.20*gl(0,.28,c);raz(g);g.globalAlpha=1;m.globalCompositeOperation='source-over';m.clearRect(0,0,W,H);for(const q of this.plamy){const u=gl(q.od,q.od+.34,c*1.02);if(!u)continue;const R=q.R*(.35+u*1.35),a=m.createRadialGradient(q.x,q.y,R*.25,q.x,q.y,R);a.addColorStop(0,`rgba(0,0,0,${min(1,u*1.5)})`);a.addColorStop(1,'rgba(0,0,0,0)');m.fillStyle=a;m.fillRect(q.x-R,q.y-R,R*2,R*2)}
      b.globalCompositeOperation='source-over';b.clearRect(0,0,W,H);raz(b);b.globalCompositeOperation='destination-in';b.drawImage(M,0,0);g.drawImage(B,0,0);const k=gl(.80,1,c);if(k){g.globalAlpha=k;raz(g);g.globalAlpha=1}}
    else if(this.stan==='splywa'){this.rozplyw(kl(this.cz/this.dl));g.drawImage(this.z,0,0)}
    this.t.needsUpdate=true}
  tyk(dt){this.cz+=dt;if(this.cz>=this.dl){const f=this.po;this.po=null;zywe.delete(this);if(this.stan==='pisze'||this.stan==='wraca'){this.stan='jest';this.maluj()}else{this.stan='puste';this.napis='';this.maluj()}f&&f();return}
    // rozpływanie jest powolne: 25 obrazów na sekundę wystarcza i oszczędza telefon
    if((this.stan==='splywa'||this.stan==='wraca')&&this.cz-this.ost<.04)return;this.ost=this.cz;this.maluj()}
}
/* krople farby spadające z deski i plamki, które po chwili wysychają */
const N=36,kr=[];let mK=null,mP=null;const O=new THREE.Object3D();
function przygotuj(){const k=new THREE.MeshStandardMaterial({color:0x1c4f9c,roughness:.25});mK=new THREE.InstancedMesh(new THREE.SphereGeometry(.016,8,6).scale(1,1.5,1),k,N);mP=new THREE.InstancedMesh(new THREE.CircleGeometry(.05,14).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x1c4f9c,roughness:.3,transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}),N);for(const m of [mK,mP]){m.frustumCulled=false;O.scale.setScalar(0);O.updateMatrix();for(let i=0;i<N;i++)m.setMatrixAt(i,O.matrix);scena.add(m)}}
export function kapnij(p,dno){if(!mK)przygotuj();const i=kr.length<N?kr.length:kr.findIndex(q=>q.t>9);if(i<0)return;kr[i]={p:p.clone(),v:0,dno,t:0,s:.6+Math.random()*.7}}
export function tykPisma(dt){for(const p of [...zywe])p.tyk(dt);if(!mK||!kr.length)return;kr.forEach((q,i)=>{if(q.t>10)return;q.t+=dt;const lec=q.p.y>q.dno+.01;if(lec){q.v+=9.8*dt;q.p.y=max(q.dno+.008,q.p.y-q.v*dt)}else if(!q.lad)q.lad=q.t;const s=lec?q.s:0;O.position.copy(q.p);O.scale.setScalar(s);O.updateMatrix();mK.setMatrixAt(i,O.matrix);const w=q.lad?min(1,(q.t-q.lad)*9)*kl((9.5-q.t)/3)*q.s:0;O.scale.setScalar(w);O.updateMatrix();mP.setMatrixAt(i,O.matrix)});mK.instanceMatrix.needsUpdate=mP.instanceMatrix.needsUpdate=true}
