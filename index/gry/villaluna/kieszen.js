/* Koło ekwipunku: przytrzymanie palca albo myszy rozkłada przed oczami rzeczy, które ma się przy sobie. Poza tym na ekranie nic nie leży.
   Wybrany aparat wędruje do oka i odwraca się obiektywem do świata. */
import {THREE} from './silnik.js';
import {rzecz} from './rece.js';import {sakiewka} from './monedero.js';
const m=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.55,...o}),{PI,sin,min,max}=Math,mix=(a,b,t)=>a+(b-a)*t;
export function bryla(a,b,c,r,mat){const x=a/2-r,y=b/2-r,f=min(.03,r*.6),s=new THREE.Shape();s.moveTo(-x,-b/2);s.lineTo(x,-b/2);s.absarc(x,-y,r,-PI/2,0);s.lineTo(a/2,y);s.absarc(x,y,r,0,PI/2);s.lineTo(-x,b/2);s.absarc(-x,y,r,PI/2,PI);s.lineTo(-a/2,-y);s.absarc(-x,-y,r,PI,PI*1.5);
  const g=new THREE.ExtrudeGeometry(s,{depth:c-2*f,bevelSize:f*.9,bevelThickness:f,bevelSegments:3,curveSegments:8});g.translate(0,0,-(c-2*f)/2);return new THREE.Mesh(g,mat)}
const daj=(gr,q,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{q.position.set(x,y,z);q.rotation.set(rx,ry,rz);gr.add(q);return q},walec=(a,b,h,mat)=>new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,30).rotateX(PI/2),mat);
function aparat(){
  const g=new THREE.Group(),krem=m(0xf3ead6),czar=m(0x24242a,{roughness:.4}),sz=m(0x3a3a42);
  daj(g,bryla(1,.40,.56,.08,krem),0,-.22,.02);daj(g,bryla(.92,.50,.40,.09,krem),0,.18,-.04);daj(g,bryla(.80,.42,.08,.05,czar),0,.17,.16);daj(g,bryla(.72,.05,.05,.02,sz),0,-.32,.30);
  daj(g,walec(.235,.25,.10,sz),0,.12,.22);daj(g,walec(.19,.215,.14,czar),0,.12,.28);daj(g,walec(.13,.13,.02,m(0x2e5f8c,{roughness:.08,metalness:.35})),0,.12,.352);daj(g,new THREE.Mesh(new THREE.TorusGeometry(.17,.018,10,32),m(0xc9ced6,{metalness:.6,roughness:.3})),0,.12,.35);daj(g,new THREE.Mesh(new THREE.SphereGeometry(.03,12,10),new THREE.MeshBasicMaterial({color:0xffffff})),-.045,.17,.355);
  daj(g,bryla(.24,.11,.05,.03,m(0xfffdf2,{emissive:0xfff6d8,emissiveIntensity:.25})),.25,.315,.20);daj(g,bryla(.15,.11,.05,.03,m(0x4a5a6a,{roughness:.15})),-.27,.315,.20);daj(g,walec(.055,.055,.05,m(0xd8362a)),-.31,.13,.21);
  [0xe0483a,0xf0962e,0xf4cf46,0x5aa861,0x3f7fc4].forEach((c,i)=>daj(g,bryla(.036,.30,.012,.004,m(c)),-.075+i*.0375,-.21,.302));
  const pa=new THREE.CatmullRomCurve3([[-.48,.30,-.05],[-.60,.62,-.10],[-.25,.92,-.14],[.25,.92,-.14],[.60,.62,-.10],[.48,.30,-.05]].map(p=>new THREE.Vector3(...p)));daj(g,new THREE.Mesh(new THREE.TubeGeometry(pa,40,.022,8),m(0x8a5230,{roughness:.8})));return g;
}
/* notes w kole i notes w łapie (libreta.js) to jedna i ta sama rzecz: czerwona okładka, naklejka, czarna gumka, żółty ołówek */
export const CUADERNO={okl:0xb5483a,guma:0x2b2a33,naklejka:0xf7efdc,tusz:0x2d5fae};
function notes(){
  const g=new THREE.Group(),ok=m(0xb5483a,{roughness:.75});/* zwykły zeszyt A5 (148 × 210) */daj(g,bryla(.78,1.107,.05,.05,ok),0,0,.075);daj(g,bryla(.78,1.107,.05,.05,ok),0,0,-.075);daj(g,bryla(.74,1.05,.11,.02,m(0xfbf5e4)),.025,0,0);daj(g,bryla(.07,1.107,.19,.03,ok),-.375,0,0);
  daj(g,bryla(.46,.28,.012,.02,m(0xf7efdc)),.02,.20,.108);for(const y of [.26,.20,.14])daj(g,bryla(y<.15?.2:.34,.018,.006,.002,m(0x2d5fae)),y<.15?-.05:.02,y,.117);daj(g,bryla(.045,1.127,.22,.01,m(0x2b2a33)),.265,0,0);
  const o=new THREE.Group();daj(o,new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.86,6),m(0xf0b030)),0,0);daj(o,new THREE.Mesh(new THREE.ConeGeometry(.035,.10,6),m(0xf1d9b0)),0,.48);daj(o,new THREE.Mesh(new THREE.ConeGeometry(.012,.035,6),m(0x222228)),0,.515);daj(o,new THREE.Mesh(new THREE.CylinderGeometry(.036,.036,.07,10),m(0xe58a94)),0,-.46);daj(g,o,.46,.02,.04,0,0,-.05);return g;
}
const NOWA=()=>{const c=document.createElement('canvas');c.width=c.height=1024;const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;return[c,x]};
/* rzeczy trzymane w ręce mają różne wielkości, a w kole zajmują tyle samo miejsca */
function naMiare(q){const g=new THREE.Group(),b=new THREE.Box3().setFromObject(q),s=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());q.position.sub(c);g.add(q);g.scale.setScalar(1.5/Math.hypot(s.x,s.y,s.z));const z=new THREE.Group();z.add(g);return z}
export function stworzKolo(gr,{el,sekcja,lista,wez,monety=()=>0}){
  const hem=new THREE.HemisphereLight(0xfff6e6,0x8a7a90,2.0),dir=new THREE.DirectionalLight(0xfff0d8,2.6);dir.position.set(-.8,1.3,1.2);gr.add(hem,dir,dir.target);
  const [c,tx]=NOWA(),tarcza=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));/* leży za rzeczami, więc rysuje się tylko tam, gdzie ich nie ma */tarcza.visible=false;gr.add(tarcza);
  let sak=null;const mod={},model=k=>{if(mod[k])return mod[k];const q=k==='camara'?aparat():k==='cuaderno'?notes():k==='monedero'?naMiare((sak=sakiewka(monety())).G):naMiare(rzecz(k));q.traverse(x=>{x.frustumCulled=false;x.castShadow=false});gr.add(q);q.visible=false;return mod[k]=q};
  const oko=aparat();oko.traverse(x=>{x.frustumCulled=false});oko.visible=false;gr.add(oko);
  let l=[],wyb=-1,otw=0,wyj=0,R=.2,sr=[0,0],kl='',start=null;
  const jest=()=>!sekcja.hidden,ust=i=>{if(i!==wyb){wyb=i;kl=''}},nazwa=i=>l[i]?l[i][1]:'';
  function maluj(){const g=c.getContext('2d'),n=l.length,K=PI*2/n;g.clearRect(0,0,1024,1024);g.translate(512,512);
    for(let i=0;i<n;i++){const a=i*K-PI/2-K/2,w=i===wyb;g.beginPath();if(n<2){g.arc(0,0,w?506:492,0,PI*2);g.moveTo(196,0);g.arc(0,0,196,PI*2,0,true)}else{g.arc(0,0,w?506:492,a+.012,a+K-.012);g.arc(0,0,196,a+K-.03,a+.03,true)}g.closePath();g.fillStyle=w?'#f3c55aee':'#f7efdcd8';g.fill();g.lineWidth=w?7:4;g.strokeStyle=w?'#a43a22':'#b99a63';g.stroke()}
    g.beginPath();g.arc(0,0,182,0,7);g.fillStyle='#f7efdcf0';g.fill();g.lineWidth=4;g.strokeStyle='#b99a63';g.stroke();g.textAlign='center';g.textBaseline='middle';const t=wyb>=0?nazwa(wyb).split(' '):['¿Qué','quieres','sacar?'],w=wyb>=0?[t[0],t.slice(1).join(' ')]:t;g.fillStyle=wyb>=0?'#1c4f9c':'#2b2a33';w.forEach((x,i)=>{let r=wyb>=0?i?86:58:60;g.font=`700 ${r}px Caveat,"Segoe Print",cursive`;const q=g.measureText(x).width;if(q>330)g.font=`700 ${r*330/q|0}px Caveat,"Segoe Print",cursive`;g.fillText(x,0,(i-(w.length-1)/2)*62)});g.setTransform(1,0,0,1,0,0);tx.needsUpdate=true}
  /* pole pod wskaźnikiem: kierunek liczy się od miejsca przytrzymania albo od środka koła */
  const zKata=(a,b)=>{const n=l.length,K=PI*2/n;return Math.floor(((Math.atan2(b,a)+PI/2+K/2)%(PI*2)+PI*2)%(PI*2)/K)%n};
  function zamknij(){sekcja.hidden=true;start=null}
  function bierz(i){const q=l[i];zamknij();if(q)wez(q[0])}
  return{jest,zamknij,bierz,
    otworz(x,y,trzyma){l=lista();if(!l.length)return false;sak?.ustaw(monety());wyb=-1;kl='';start=trzyma?{x,y}:null;sekcja.replaceChildren(...l.map(([,t],i)=>{const b=el('button','',t);b.type='button';b.onfocus=()=>ust(i);b.onclick=()=>bierz(i);return b}));sekcja.hidden=false;return true},
    /* trzyma: palec albo przycisk wciąż wciśnięty */
    ruch(x,y){if(start){const a=x-start.x,b=y-start.y;ust(Math.hypot(a,b)>26?zKata(a,b):-1);return}const a=x-sr[0],b=y-sr[1],d=Math.hypot(a,b)/sr[2];ust(d>.34&&d<1.12?zKata(a,b):-1)},
    pusc(x,y){if(!start)return;this.ruch(x,y);const i=wyb;start=null;if(i>=0)bierz(i)},
    klik(x,y){start=null;this.ruch(x,y);if(wyb>=0)bierz(wyb);else zamknij()},
    klawisz(e){const n=l.length;if(e.key==='Escape'||e.code==='KeyQ')zamknij();else if(/^[1-9]$/.test(e.key)&&l[e.key-1])bierz(e.key-1);else if(/^Arrow/.test(e.key)||e.key==='Tab')sekcja.children[((wyb<0&&/Left|Up/.test(e.key)?0:wyb)+(/Left|Up/.test(e.key)||e.shiftKey?-1:1)+n)%n].focus();else if(e.key==='Enter'||e.code==='Space'){if(wyb>=0)bierz(wyb)}else return;e.preventDefault()},
    test:()=>({l:l.map(q=>q[0]),wyb,sr,otw}),
    uloz(vw,vh,dt,t,{ap,jasno}){
      const wid=jest();otw+=((wid?1:0)-otw)*(1-Math.exp(-dt*16));if(!wid&&otw<.02)otw=0;wyj+=((ap?1:0)-wyj)*(1-Math.exp(-dt*9));if(Math.abs(wyj-(ap?1:0))<.004)wyj=ap?1:0;hem.intensity=2.0*jasno;dir.intensity=2.6*jasno;
      oko.visible=wyj>.01&&wyj<.97;if(oko.visible){const w=wyj*wyj*(3-2*wyj);oko.position.set(mix(.10,0,w),mix(-vh*.62,-.04,w),mix(-.6,-.5,w));oko.scale.setScalar(mix(.13,.24,w));oko.rotation.set(.1,mix(-.42,PI,w),mix(.05,0,w))}
      R=min(vh*.35,vw*.46);sr=[innerWidth/2,innerHeight/2,R/vh*innerHeight];tarcza.visible=otw>.01;for(const k in mod)mod[k].visible=false;if(!tarcza.visible)return;
      const k2=l.length+'/'+wyb;if(kl!==k2){kl=k2;maluj()}const s=R*2*(.7+.3*otw);tarcza.scale.set(s*1.4,s*1.4,1);tarcza.position.set(0,0,-.84);tarcza.material.opacity=otw;tarcza.material.color.setScalar(mix(.75,1,jasno));
      l.forEach(([k],i)=>{const q=model(k),a=i*PI*2/l.length-PI/2,w=i===wyb,r=R*.655*(.7+.3*otw);q.visible=otw>.25;q.position.set(Math.cos(a)*r,-sin(a)*r,-.6);q.scale.setScalar(R*min(.36,2.5/l.length)*(w?1.2:1)*otw);q.rotation.set(k==='monedero'?.62:.12,(k==='cuaderno'?.34:k==='camara'?-.42:-.5)+(w?sin(t*2.4)*.35:0),k==='cuaderno'?-.1:.05)})}
  }}
