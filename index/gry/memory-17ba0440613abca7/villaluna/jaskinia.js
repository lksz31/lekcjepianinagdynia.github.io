/* Jaskinia: poziomy losowane z numeru dnia i piętra, więc każdy w pokoju widzi te same. Ogląda się ją z góry. */
import {THREE,V,rng,mat,macierz,w,daj,grupa,klocek,walec,scena} from './silnik.js';
import {JASK} from './swiat.js';
export const KX=22,KZ=16,KR=1.8;
export const sr=i=>[JASK.x+(i%KX-KX/2+.5)*KR,(Math.floor(i/KX)-KZ/2+.5)*KR];
export const pole=(x,z)=>{const a=Math.floor((x-JASK.x)/KR+KX/2),b=Math.floor(z/KR+KZ/2);return a<0||b<0||a>=KX||b>=KZ?-1:b*KX+a};
export function plan(p,dz){
  const r=rng(dz*977+p*131+5),g=new Uint8Array(KX*KZ);let x=KX>>1,z=KZ-3;const start=z*KX+x;for(let i=0,n=130+p*6;n>0&&i<4000;i++){const q=z*KX+x;if(!g[q]){g[q]=1;n--}const k=r()*4|0;x=Math.max(1,Math.min(KX-2,x+[1,-1,0,0][k]));z=Math.max(1,Math.min(KZ-2,z+[0,0,1,-1][k]))}
  for(const d of [0,1,-1,-KX,-KX+1,-KX-1])g[start+d]=1;
  const wolne=[...g.keys()].filter(i=>g[i]&&Math.hypot(i%KX-start%KX,(i/KX|0)-(start/KX|0))>2.2);for(let i=wolne.length-1;i>0;i--){const j=r()*(i+1)|0;[wolne[i],wolne[j]]=[wolne[j],wolne[i]]}
  const dalekie=[...wolne].sort((a,b)=>Math.hypot(b%KX-start%KX,(b/KX|0)-(start/KX|0))-Math.hypot(a%KX-start%KX,(a/KX|0)-(start/KX|0))),zejscie=dalekie[0],kand=3+(r()*4|0),skaly={};
  // skrzynia nie może zagrodzić drogi do zejścia
  const wolna=q=>{const b=new Set([start,q]),k=[start];while(k.length){const i=k.pop();if(i===zejscie)return true;for(const e of [1,-1,KX,-KX])if(g[i+e]&&!b.has(i+e)){b.add(i+e);k.push(i+e)}}return false},skrzynia=dalekie.slice(kand).find(wolna)??dalekie.at(-1);
  let n=0;for(const i of wolne){if(i===zejscie||i===skrzynia||n>=36)continue;const t=r(),q=Math.min(.16,p*.03);skaly[i]=t<.44-q?'piedra':t<.66?'cobre':t<.86?'hierro':t<.94-q*.2?'cristal':'oro';n++}
  return{g,start,zejscie,skrzynia,skaly};
}
const KOL={cobre:0xd8783a,hierro:0xb8c4d0,oro:0xffc83a,cristal:0x7fd8ff};let wz=null,zbud=null;
const glaz=(s,k,f)=>{const g=new THREE.IcosahedronGeometry(s,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),n=1+.2*Math.sin(a*5+f)*Math.cos(c*4+f);p.setXYZ(i,a*n,b*n*.85,c*n)}g.computeVertexNormals();return g};
const wzor=t=>(wz??={})[t]??=grupa(()=>{daj('skala',glaz(.62,0,t.length),0,.38,0,0,0,0,t==='cristal'?0x8a90a8:0xb0a294);if(KOL[t])for(let i=0;i<8;i++){const a=i*.8,b=.35+(i%3)*.28;t==='cristal'?daj('krysztal',new THREE.OctahedronGeometry(.17+.05*(i%3)).scale(.6,1.6,.6),Math.cos(a)*.42,b+.1,Math.sin(a)*.42,a,.5,0,KOL[t]):daj('metal',new THREE.IcosahedronGeometry(.13,0),Math.cos(a)*.52,b,Math.sin(a)*.52,a,a,0,KOL[t])}});
export function pokaz(p,dz,wyb){
  const kl=p+':'+dz;if(!zbud||zbud.kl!==kl){ukryj();const l=plan(p,dz),r=rng(p*7+dz),gr=grupa(()=>{
      const pod=new THREE.PlaneGeometry(KX*KR+30,KZ*KR+30,40,30);pod.rotateX(-Math.PI/2);daj('skala',pod,JASK.x,0,0,0,0,0,0x8a7462);
      for(let i=0;i<KX*KZ;i++){if(l.g[i])continue;const [x,z]=sr(i),ob=[1,-1,KX,-KX,KX+1,KX-1,-KX+1,-KX-1].some(d=>l.g[i+d]);daj('skala',glaz(ob?1.28:1.5,0,i),x+(r()-.5)*.2,ob?.75:1.5,z+(r()-.5)*.2,r()*6,0,0,ob?0x8c7664:0x463a34);if(ob&&r()<.10)daj('krysztal',new THREE.OctahedronGeometry(.24).scale(.6,1.9,.6),x,2,z+.5,r()*3,.3,.2,[0x7fd8ff,0xc79cff,0x9cffc8][r()*3|0])}
      const [a,b]=sr(l.start);w(macierz(a,0,b+KR*.9),()=>{for(const q of [-.3,.3])daj('drewno',klocek(.09,2.2,.09),q,.9,.3,0,.7,0,0xb08a58);for(let i=0;i<5;i++)daj('drewno',klocek(.6,.07,.07),0,.2+i*.33,-.28+i*.28,0,0,0,0xb08a58)});
      const [c,d]=sr(l.zejscie);w(macierz(c,0,d),()=>{daj('szyba',new THREE.CircleGeometry(.72,24).rotateX(-Math.PI/2),0,.03,0);for(let i=0;i<12;i++)daj('skala',glaz(.2,0,i),Math.cos(i*.524)*.8,.08,Math.sin(i*.524)*.8,0,0,0,0xa08c78);for(const q of [-.24,.24])daj('drewno',klocek(.08,1.1,.08),q,.4,-.4,0,.2,0,0xb08a58);for(let i=0;i<3;i++)daj('drewno',klocek(.5,.06,.06),0,.2+i*.3,-.4,0,.2,0,0xb08a58)})});
    scena.add(gr);const sk={};for(const i in l.skaly){const m=wzor(l.skaly[i]).clone(),[x,z]=sr(+i);m.position.set(x,0,z);m.rotation.y=r()*6;scena.add(m);sk[i]=m}
    const kuf=n=>{const g=grupa(()=>{daj('drewno',klocek(.95,.45,.6),0,.24,0,0,0,0,0x9a6238);for(const q of [-.3,.3])daj('metal',klocek(.07,.47,.62),q,.24,0,0,0,0,0xd0a040);if(n){daj('drewno',klocek(.95,.1,.6),0,.75,-.38,0,-1.2,0,0x9a6238);for(let i=0;i<9;i++)daj('metal',walec(.07,.07,.02,12),(i%3-1)*.2,.47,((i/3|0)-1)*.14,0,.3*i,0,0xffc83a)}else{daj('drewno',klocek(.95,.2,.6),0,.56,0,0,0,0,0x9a6238);daj('metal',klocek(.14,.16,.04),0,.46,.31,0,0,0,0xffd060)}});const [x,z]=sr(l.skrzynia);g.position.set(x,0,z);scena.add(g);return g},zamk=kuf(0),otw=kuf(1);zbud={kl,l,gr,sk,zamk,otw}}
  for(const i in zbud.sk)zbud.sk[i].visible=!wyb.includes(+i);const o=wyb.includes(zbud.l.skrzynia);zbud.zamk.visible=!o;zbud.otw.visible=o;return zbud.l;
}
export function trzes(i){return zbud&&zbud.sk[i]}
export function ukryj(){if(!zbud)return;scena.remove(zbud.gr,zbud.zamk,zbud.otw);for(const g of [zbud.gr,zbud.zamk,zbud.otw])g.traverse(m=>m.isMesh&&m.geometry.dispose());for(const i in zbud.sk)scena.remove(zbud.sk[i]);zbud=null}
/* czy w tym miejscu da się stać */
export function stoi(l,wyb,x,z){for(const [a,b] of [[.35,0],[-.35,0],[0,.35],[0,-.35]]){const i=pole(x+a,z+b);if(i<0||!l.g[i]||l.skaly[i]&&!wyb.includes(i)||i===l.skrzynia)return false}return true}
