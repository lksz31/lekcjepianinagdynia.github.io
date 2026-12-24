/* Aparat i notes: dwa prawdziwe przedmioty w rogu widoku. Kliknięty aparat wędruje do oka i odwraca się obiektywem do świata. */
import {THREE} from './silnik.js';
const m=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.55,...o}),{PI,sin,min,max}=Math,mix=(a,b,t)=>a+(b-a)*t;
function bryla(a,b,c,r,mat){const x=a/2-r,y=b/2-r,f=min(.03,r*.6),s=new THREE.Shape();s.moveTo(-x,-b/2);s.lineTo(x,-b/2);s.absarc(x,-y,r,-PI/2,0);s.lineTo(a/2,y);s.absarc(x,y,r,0,PI/2);s.lineTo(-x,b/2);s.absarc(-x,y,r,PI/2,PI);s.lineTo(-a/2,-y);s.absarc(-x,-y,r,PI,PI*1.5);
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
function notes(){
  const g=new THREE.Group(),ok=m(0xb5483a,{roughness:.75});daj(g,bryla(.80,1.06,.05,.05,ok),0,0,.075);daj(g,bryla(.80,1.06,.05,.05,ok),0,0,-.075);daj(g,bryla(.76,1.0,.11,.02,m(0xfbf5e4)),.025,0,0);daj(g,bryla(.07,1.06,.19,.03,ok),-.385,0,0);
  daj(g,bryla(.46,.28,.012,.02,m(0xf7efdc)),.02,.20,.108);for(const y of [.26,.20,.14])daj(g,bryla(y<.15?.2:.34,.018,.006,.002,m(0x2d5fae)),y<.15?-.05:.02,y,.117);daj(g,bryla(.045,1.08,.22,.01,m(0x2b2a33)),.27,0,0);
  const o=new THREE.Group();daj(o,new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.86,6),m(0xf0b030)),0,0);daj(o,new THREE.Mesh(new THREE.ConeGeometry(.035,.10,6),m(0xf1d9b0)),0,.48);daj(o,new THREE.Mesh(new THREE.ConeGeometry(.012,.035,6),m(0x222228)),0,.515);daj(o,new THREE.Mesh(new THREE.CylinderGeometry(.036,.036,.07,10),m(0xe58a94)),0,-.46);daj(g,o,.47,.02,.04,0,0,-.05);return g;
}
function metka(t){const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d'),x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;const rys=()=>{g.clearRect(0,0,256,96);g.fillStyle='#f7efdc';g.beginPath();g.roundRect(6,10,244,76,10);g.fill();g.strokeStyle='#b99a63';g.lineWidth=3;g.stroke();g.fillStyle='#1c4f9c';g.font='700 60px Caveat,"Segoe Print",cursive';g.textAlign='center';g.textBaseline='middle';g.fillText(t,128,49);x.needsUpdate=true};rys();if(document.fonts)document.fonts.load('700 60px Caveat').then(rys,()=>{});return new THREE.Mesh(new THREE.PlaneGeometry(1,.375),new THREE.MeshBasicMaterial({map:x,transparent:true}))}
export function stworzKieszen(gr,guz){
  const hem=new THREE.HemisphereLight(0xfff6e6,0x8a7a90,2.0),dir=new THREE.DirectionalLight(0xfff0d8,2.6);dir.position.set(-.8,1.3,1.2);gr.add(hem,dir,dir.target);
  const r={ap:{m:aparat(),t:metka('aparat')},no:{m:notes(),t:metka('notes')}};for(const k in r)Object.assign(r[k],{nad:0,ch:1,b:guz[k]}),gr.add(r[k].m,r[k].t);
  for(const k in r){r[k].b.addEventListener('pointerenter',e=>{r[k].mysz=e.pointerType==='mouse'});r[k].b.addEventListener('pointerleave',()=>{r[k].mysz=false})}
  let wyj=0;
  return{r,uloz(vw,vh,dt,t,{pion,zakryte,ap,wzywa,jasno}){
    const e=1-Math.exp(-dt*11);wyj+=((ap?1:0)-wyj)*(1-Math.exp(-dt*9));if(Math.abs(wyj-(ap?1:0))<.004)wyj=ap?1:0;hem.intensity=2.0*jasno;dir.intensity=2.6*jasno;
    const G=pion?{ap:[vw/2-.066,-vh/2+.088,.076],no:[vw/2-.062,-vh/2+.212,.058]}:{ap:[vw/2-.098,-vh/2+.092,.096],no:[vw/2-.212,-vh/2+.088,.072]};
    for(const k in r){const q=r[k],[x,y,s]=G[k],b=q.b,wid=!b.hidden||k==='ap'&&wyj>.01;q.ch+=((wid&&!zakryte?0:1)-q.ch)*e;q.nad+=((q.mysz||b.matches(':focus-visible')?1:0)-q.nad)*e;
      const w=k==='ap'?wyj:0,ww=w*w*(3-2*w),pod=wzywa===k?Math.abs(sin(t*3.2))*.016:0,X=mix(x,0,ww),Y=mix(y-q.ch*.26+q.nad*.012+pod,-.04,ww),S=s*(1+q.nad*.08)*mix(1,2.5,ww);
      q.m.visible=q.ch<.98&&w<.97;q.t.visible=q.m.visible&&w<.02;q.m.position.set(X,Y+.012,mix(-.6,-.5,ww));q.m.scale.setScalar(S);const bu=sin(t*1.1+(k==='ap'?0:2))*.03;q.m.rotation.set(.10+q.nad*.06,mix(k==='ap'?-.42:.34,PI,ww)+bu,(k==='ap'?.05:-.10)*(1-ww)+bu*.6);
      q.t.position.set(x,y-q.ch*.26+pod-s*(k==='ap'?.62:.74),-.58);q.t.scale.setScalar(s*(k==='ap'?.86:1.02));q.t.rotation.z=k==='ap'?-.04:.03;q.t.material.color.setScalar(min(1,jasno));
      const px=innerWidth*(.5+x/vw),py=innerHeight*(.5-y/vh),d=max(56,s*1.28/vh*innerHeight),kl=[px|0,py|0,d|0].join();if(q.kl!==kl){q.kl=kl;Object.assign(b.style,{left:px-d/2+'px',top:py-d/2+'px',width:d+'px',height:d*1.08+'px'})}}
  }};
}
