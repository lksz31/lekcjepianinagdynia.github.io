/* Pismo w Villalunie. Co napisze mieszkaniec, spływa z deski, kartki albo tablicy. Zostaje tylko to, co pisze osoba,
   której tamtej nocy tu nie było, i tylko wtedy, gdy napis zgadza się z tym, co stoi przed oczami. Nikt o tym nie mówi: to widać. */
import {THREE,V,rng,scena} from './silnik.js';
export const REKA='Caveat,"Segoe Print","Bradley Hand",cursive',SZYLD='Georgia,"Times New Roman",serif';
const zywe=new Set(),{min,max,sin}=Math,kl=(x,a=0,b=1)=>min(b,max(a,x));
/* tlo(g,W,H) maluje pustą powierzchnię; kol – farba; reka – pismo osoby grającej */
export class Pismo{
  constructor(c,t,tlo,o={}){Object.assign(this,{c,t,tlo,o,napis:'',stan:'puste',cz:0,dl:0,czeka:null});this.z=document.createElement('canvas');this.z.width=c.width;this.z.height=c.height;this.maluj()}
  /* litery na osobnym płótnie, żeby mogły się z niego osunąć */
  wzor(napis,s){const g=this.z.getContext('2d'),W=this.z.width,H=this.z.height,w=napis.split('\n'),mg=this.o.mg??W*.06;g.clearRect(0,0,W,H);if(!napis)return;g.fillStyle=s.kol||this.o.kol||'#1c4f9c';g.textAlign='center';g.textBaseline='middle';const f=s.reka?q=>`700 ${q}px ${REKA}`:q=>`italic 700 ${q}px ${this.o.font||SZYLD}`;
    let px=s.px||this.o.px||H/w.length*(s.reka?.80:.62);do{g.font=f(px);px*=.95}while(max(...w.map(x=>g.measureText(x).width))>W-2*mg&&px>9);const wys=px*(s.reka?1.0:1.2);w.forEach((x,i)=>g.fillText(x,W/2,H/2+(i-(w.length-1)/2)*wys+px*.05))}
  ustaw(napis,s={}){if(this.stan==='jest'&&this.napis===napis&&this.klucz===JSON.stringify(s))return;this.klucz=JSON.stringify(s);this.napis=napis;this.s=s;this.wzor(napis,s);this.stan=napis?'jest':'puste';this.sciek=null;zywe.delete(this);this.maluj()}
  /* litera po literze; potem f albo spłynięcie */
  pisz(napis,s={},f){this.klucz=JSON.stringify(s);this.napis=napis;this.s=s;this.wzor(napis,s);this.stan='pisze';this.sciek=null;this.cz=0;this.dl=s.czas||.5+napis.length*.13;this.po=f;zywe.add(this)}
  splyn(f){if(!this.napis)return f&&f();this.sciek=null;this.stan='splywa';this.cz=0;this.dl=this.s?.wolno||4.2;this.po=f;this.kapie=0;zywe.add(this)}
  /* strużki zaczynają się tam, gdzie farba jest najniżej w swojej kolumnie */
  strugi(){const W=this.z.width,H=this.z.height,d=this.z.getContext('2d').getImageData(0,0,W,H).data,r=rng(this.napis.length*31+7),l=[];const wiele=this.napis.includes('\n'),gr=this.o.gr||1;for(let x=0;x<W;x+=2){let pod=0;for(let j=H-1;j>=0;j-=2){const jest=d[(j*W+x)*4+3]>130;if(jest&&!pod){l.push([x,j]);if(!wiele)break}pod=jest}}
    const n=min(l.length,Math.round((8+l.length/9)*(wiele?.8:1))),w=[];for(let i=0;i<n;i++){const [x,y]=l[r()*l.length|0];if(w.some(q=>Math.abs(q.x-x)<W*.008))continue;w.push({x:x+r()*2,y,od:r()*.30,v:.55+r()*.75,g:H*(.012+r()*.022)*gr})}
    this.kol=[];for(let x=0;x<W;x+=4)this.kol.push([.55+r()*.45,r()*6.28]);return w}
  maluj(){const g=this.c.getContext('2d'),W=this.c.width,H=this.c.height;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;this.tlo(g,W,H);if(this.stan==='jest')g.drawImage(this.z,0,0);
    else if(this.stan==='pisze'){const p=kl(this.cz/this.dl),x=W*(.03+p*.95);g.save();g.beginPath();g.moveTo(0,0);g.lineTo(x+H*.10,0);g.lineTo(x-H*.10,H);g.lineTo(0,H);g.clip();g.drawImage(this.z,0,0);g.restore()}
    else if(this.stan==='splywa'){this.sciek??=this.strugi();const p=kl(this.cz/this.dl),kol=this.s?.kol||this.o.kol||'#1c4f9c';
      // litery najpierw mokną, potem osuwają się kolumnami i bledną od góry
      const u=kl((p-.06)/.80),zn=u*u;for(let i=0;i<this.kol.length;i++){const [v,f]=this.kol[i],x=i*4,dy=H*.55*zn*v+sin(f+p*7)*H*.006*u;g.globalAlpha=kl(1-u*1.15*(.75+v*.4))**1.2;if(g.globalAlpha>.01)g.drawImage(this.z,x,0,4,H,x,dy,4,H*(1+zn*.55*v))}
      for(const s of this.sciek){const q=kl((p-s.od)/(1-s.od));if(q<=0)continue;const dl=(H*1.15-s.y)*kl(q*s.v*1.5)**1.6,al=kl((1-q)*2.2)*.92;g.globalAlpha=al;g.strokeStyle=g.fillStyle=kol;g.lineCap='round';g.lineWidth=s.g*(1-q*.45);g.beginPath();g.moveTo(s.x,s.y);g.lineTo(s.x+sin(s.x+q*3)*s.g*.5,s.y+dl);g.stroke();g.beginPath();g.ellipse(s.x+sin(s.x+q*3)*s.g*.5,s.y+dl,s.g*.95,s.g*1.35,0,0,7);g.fill();if(s.y+dl>H&&!s.kap){s.kap=1;this.o.kap?.(s.x/W)}}
      // mokry ślad, który też wysycha
      g.globalAlpha=.09*kl((1-p)*3)*u;g.fillStyle=kol;for(const s of this.sciek)g.fillRect(s.x-s.g,s.y,s.g*2,H-s.y);g.globalAlpha=1}
    this.t.needsUpdate=true}
  tyk(dt){this.cz+=dt;if(this.cz>=this.dl){const f=this.po;this.po=null;zywe.delete(this);if(this.stan==='pisze'){this.stan='jest';this.maluj()}else{this.stan='puste';this.napis='';this.sciek=null;this.maluj()}f&&f();return}this.maluj()}
}
/* krople farby spadające z deski i plamki, które po chwili wysychają */
const N=36,kr=[];let mK=null,mP=null;const O=new THREE.Object3D();
function przygotuj(){const k=new THREE.MeshStandardMaterial({color:0x1c4f9c,roughness:.25});mK=new THREE.InstancedMesh(new THREE.SphereGeometry(.016,8,6).scale(1,1.5,1),k,N);mP=new THREE.InstancedMesh(new THREE.CircleGeometry(.05,14).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x1c4f9c,roughness:.3,transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}),N);for(const m of [mK,mP]){m.frustumCulled=false;O.scale.setScalar(0);O.updateMatrix();for(let i=0;i<N;i++)m.setMatrixAt(i,O.matrix);scena.add(m)}}
export function kapnij(p,dno){if(!mK)przygotuj();const i=kr.length<N?kr.length:kr.findIndex(q=>q.t>9);if(i<0)return;kr[i]={p:p.clone(),v:0,dno,t:0,s:.6+Math.random()*.7}}
export function tykPisma(dt){for(const p of [...zywe])p.tyk(dt);if(!mK||!kr.length)return;kr.forEach((q,i)=>{if(q.t>10)return;q.t+=dt;const lec=q.p.y>q.dno+.01;if(lec){q.v+=9.8*dt;q.p.y=max(q.dno+.008,q.p.y-q.v*dt)}else if(!q.lad)q.lad=q.t;const s=lec?q.s:0;O.position.copy(q.p);O.scale.setScalar(s);O.updateMatrix();mK.setMatrixAt(i,O.matrix);const w=q.lad?min(1,(q.t-q.lad)*9)*kl((9.5-q.t)/3)*q.s:0;O.scale.setScalar(w);O.updateMatrix();mP.setMatrixAt(i,O.matrix)});mK.instanceMatrix.needsUpdate=mP.instanceMatrix.needsUpdate=true}
