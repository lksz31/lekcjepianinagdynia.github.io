/* Boisko na plaży obok pomostu: siatka rybacka rozpięta między dwoma palami, linie z liny. Mieszkańcy grają dwoje na dwoje;
   piłka leci tak, jak naprawdę leci piłka, a osoby biegną tam, gdzie spadnie. Czasem ktoś nie zdąży. */
import {THREE,V,w,macierz,daj,walec,scena,slowo,przeszkoda} from './silnik.js';
import * as W from './swiat.js';
const X0=67.3,Z0=-65.3,DL=3.3,SZ=2.0,SIATKA=1.72,G=9.0,R=.14,mix=(a,b,t)=>a+(b-a)*t,kl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export function boisko(){
  const H=W.ziemia,h=Math.max(H(X0,Z0-SZ),H(X0,Z0+SZ));
  for(const q of [-1,1]){const z=Z0+q*(SZ+.25),y=H(X0,z);daj('drewno',walec(.045,.065,h-y+SIATKA+.75,8),X0,(h+y+SIATKA)/2-.15,z,q*.035,0,.02,0x9a8468);w(macierz(X0,y,z),()=>przeszkoda(0,0,.1));
    const a=V(X0,h+SIATKA+.05,z),b=V(X0,H(X0,z+q*1.2),z+q*1.2),l=a.distanceTo(b),g=walec(.010,.010,l,5);daj('kolor',g,X0,(a.y+b.y)/2,(a.z+b.z)/2,Math.atan2(b.z-a.z,b.y-a.y),0,0,0xd8c090)}
  /* oczka sieci, u góry korkowe pływaki */
  const n=30,m=6,A=2*(SZ+.2),spad=u=>-.09*(1-(u*2-1)**2),odc=(z1,y1,z2,y2,r,k)=>{const l=Math.hypot(z2-z1,y2-y1);daj('kolor',walec(r,r,l,4),X0,(y1+y2)/2,(z1+z2)/2,Math.atan2(z2-z1,y2-y1),0,0,k)};
  for(let j=0;j<=m;j++)for(let i=0;i<10;i++){const u=i/10,v=u+.1,y=h+SIATKA-j*.115;odc(Z0-A/2+u*A,y+spad(u),Z0-A/2+v*A,y+spad(v),j&&j<m?.005:.013,j&&j<m?0xe8e2cf:0xc9a86a)}
  for(let i=1;i<n;i++){const u=i/n,z=Z0-A/2+u*A;odc(z,h+SIATKA+spad(u),z,h+SIATKA-m*.115+spad(u),.005,0xe8e2cf);if(i%5===0)daj('kolor',new THREE.SphereGeometry(.055,10,8).scale(1,.8,1.3),X0,h+SIATKA+.02+spad(u),z,0,0,0,0xd8772e)}
  const lina=(x1,z1,x2,z2)=>{const k=Math.ceil(Math.hypot(x2-x1,z2-z1)/.6);for(let i=0;i<k;i++){const a=i/k,b=(i+1)/k,p=V(mix(x1,x2,a),0,mix(z1,z2,a)),q=V(mix(x1,x2,b),0,mix(z1,z2,b));p.y=H(p.x,p.z)+.015;q.y=H(q.x,q.z)+.015;const l=p.distanceTo(q),s=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),q.clone().sub(p).normalize()));daj('kolor',walec(.016,.016,l*1.03,5),(p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2,s.x,s.y,s.z,0xe6d6ae)}};
  for(const q of [-1,1]){lina(X0-DL,Z0+q*SZ,X0+DL,Z0+q*SZ);lina(X0+q*DL,Z0-SZ,X0+q*DL,Z0+SZ)}
  slowo('la red de voleibol','siatka do siatkówki',X0,h+SIATKA-.35,Z0,1.2,h+SIATKA+.5);
}
function kula(){const g=new THREE.SphereGeometry(R,24,16),p=g.attributes.position,k=[],K=[0xf7f3e6,0xf2b632,0x2f6fb5].map(x=>new THREE.Color(x));for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i))+p.getY(i)*4,c=K[((Math.floor((a+20)/1.0472))%3+3)%3];k.push(c.r,c.g,c.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(k,3));const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}));m.castShadow=true;return m}
export function stworzSiatkowke({npc,rusz,wzrok,puk}){
  const DR=[['pedro','kram'],['luis','maria']],DOM=[[1.35,-.75],[2.5,.75]];let pi=null,gr=null,b=null,t=0,czyn=null;const los=(a,c)=>a+Math.random()*(c-a),H=(x,z)=>W.ziemia(x,z);
  const dom=(s,i)=>[X0+(s?-1:1)*DOM[i][0],Z0+DOM[i][1]*(s?-1:1)];
  function zacznij(){
    pi??=kula();scena.add(pi);gr=DR.map((d,s)=>d.map((id,i)=>{const q=npc[id],[x,z]=dom(s,i);Object.assign(q,{x,z,y:H(x,z),k:s?Math.PI/2:-Math.PI/2,siad:0,ide:0,jest:true});return{q,s,i,x,z,odb:-9,typ:'dol',v:0}}));t=0;czyn=null;serwis(gr[0][1],.8)}
  const partner=g=>gr[g.s][1-g.i];
  /* lot: od punktu do punktu w czasie T; wysokość wynika z ciążenia */
  function lec(p,q,T,kto,typ){b={p,q,T,t0:t,h:G*T*T/8,kto,typ,dotk:kto?0:9};if(kto){kto.odb=t+T;kto.typ=typ}}
  const wys=(g,typ)=>H(g.q.x,g.q.z)+g.q.h*(typ==='dol'?.62:typ==='atak'?1.30:1.10);
  function cel(s,g,rozrzut){const z=(s?-1:1),x=kl(g?z*(g.x-X0)+los(-rozrzut,rozrzut):los(1,2.8),.75,DL-.35),y=kl(g?g.z-Z0+los(-rozrzut,rozrzut):los(-1.3,1.3),-SZ+.35,SZ-.35);return[X0+z*x,Z0+y]}
  function podaj(g,typ,dotk){
    const p=V(pi.position.x,pi.position.y,pi.position.z),przez=dotk>=3||dotk===2&&Math.random()<.18;let n,T,nt;
    if(przez){const s=1-g.s,o=gr[s][Math.random()<.5?0:1],[x,z]=cel(s,o,.95);n=o;nt='dol';T=typ==='atak'?.82:1.4;const y=H(x,z)+o.q.h*.62;wyslij(p,x,y,z,T,n,nt,1)}
    else{n=partner(g);nt=dotk===1?'gora':Math.random()<.6?'atak':'gora';const [x,z]=cel(g.s,n,dotk===1?.55:.4);T=nt==='atak'?1.28:1.16;wyslij(p,x,H(x,z)+n.q.h*(nt==='atak'?1.30:1.10),z,T,n,nt,dotk+1)}
    puk?.(p)}
  function wyslij(p,x,y,z,T,n,nt,dotk){/* mniej więcej co dziesiąta piłka jest za daleko */const zle=dotk===1&&ile>5&&Math.random()<.34;ile++;if(zle){x+=los(.9,1.3)*(n.s?-1:1);z+=los(-.6,.6);y=H(x,z)+R;ile=0}lec(p,V(x,y,z),zle?T*1.06:T,n,nt);b.dotk=dotk;b.zle=zle;n.cx=x+(n.s?-1:1)*.24;n.cz=z}
  let ile=0;
  function serwis(g,za){czyn={g,etap:'niesie',do:t+za};b=null}
  function poza(g,dt){ // dokąd biegnie, jak stoi i co robi rękami
    const q=g.q,odb=g.odb-t,mam=b&&b.kto===g&&odb>-.02,d0=dom(g.s,g.i);let x=mam?g.cx:d0[0],z=mam?g.cz:d0[1],max=1.25;if(czyn&&czyn.g===g&&czyn.x!==undefined){x=czyn.x;z=czyn.z}
    const a=x-q.x,c=z-q.z,d=Math.hypot(a,c);if(mam)max=kl(d/Math.max(.08,odb-.10),0,b.zle?2.5:3.6);const s=Math.min(d,max*dt);if(d>.03){q.x+=a/d*s;q.z+=c/d*s}g.v=mix(g.v,d>.03?Math.min(1,max/1.6):0,1-Math.exp(-dt*12));q.krok+=s*2.9/q.h;g.x=q.x;g.z=q.z;
    q.y=mix(q.y,H(q.x,q.z),1-Math.exp(-dt*14));const P=pi.position,cel=Math.atan2(P.x-q.x,P.z-q.z);let r=(cel-q.k)%(Math.PI*2);r=(r+Math.PI*3)%(Math.PI*2)-Math.PI;q.k+=r*(1-Math.exp(-dt*7));q.jest=true;q.siad=0;q.mowi=0;rusz(q,g.v,t,dt);
    /* ręce: przed odbiciem idą do piłki, po odbiciu wracają */
    const u=t-g.odb,w0=g.odb>0?(u<0?kl(1+u/.34):kl(1-u/.30)):0,e=w0*w0*(3-2*w0),gotow=-.42-.06*Math.sin(t*5+g.i*2),do_=g.typ==='dol'?-1.35-(u>0?.25:0):g.typ==='atak'?-2.75+(u>0?1.1:0):-2.55;let L=mix(gotow,do_,e),Pr=L;if(g.typ==='atak'&&e>.02)L=mix(gotow,-1.6,e);
    let sk=0;if(g.typ==='atak'&&g.odb>0){const f=(u+.32)/.62;if(f>0&&f<1)sk=.40*4*f*(1-f)}if(g.typ==='dol'&&e>0)q.b.m.scale.y*=1-.10*e;
    if(czyn&&czyn.g===g){if(czyn.etap==='niesie'){L=Pr=-1.0}else if(czyn.etap==='schyla'){q.b.m.scale.y*=.84;L=Pr=-.9}}
    if(g.cieszy>t){sk=Math.abs(Math.sin((g.cieszy-t)*8))*.13;L=Pr=-2.5}
    wzrok(q,pi.position,dt);q.b.ruch.z=L;q.b.ruch.w=Pr;q.b.m.position.y+=sk;g.sk=sk}
  function tyk(dt){
    if(!gr)zacznij();t+=dt;const P=pi.position;
    if(b){const u=(t-b.t0)/b.T;if(u<1){P.lerpVectors(b.p,b.q,u);P.y+=4*b.h*u*(1-u);pi.rotation.x+=dt*5;pi.rotation.z+=dt*2}
      else if(b.zle){ // piłka spadła: odbija się coraz niżej i toczy
        const g=b.kto,o=gr[1-g.s];for(const x of o)x.cieszy=t+1.3;const kx=(b.q.x-b.p.x)/b.T*.35,kz=(b.q.z-b.p.z)/b.T*.35;czyn={g,etap:'toczy',t0:t,p:b.q.clone(),kx,kz};b=null;puk?.(P,1)}
      else{P.copy(b.q);const g=b.kto,d=b.dotk,ty=b.typ;podaj(g,ty,d)}}
    else if(czyn){const g=czyn.g,q=g.q;
      if(czyn.etap==='toczy'){const u=t-czyn.t0,e=1-Math.exp(-u*1.8);P.x=czyn.p.x+czyn.kx*e*.7;P.z=czyn.p.z+czyn.kz*e*.7;const f=u/.42,n=Math.floor(f),v=f-n;P.y=H(P.x,P.z)+R+(n<3?.34*Math.pow(.42,n)*4*v*(1-v):0);pi.rotation.z-=dt*4*(1-e);if(u>.9){czyn.x=P.x+(g.s?1:-1)*.25;czyn.z=P.z}if(u>1&&Math.hypot(czyn.x-q.x,czyn.z-q.z)<.08){czyn.etap='schyla';czyn.do=t+.45}}
      else if(czyn.etap==='schyla'){if(t>czyn.do){const [x,z]=dom(g.s,1);czyn={g,etap:'niesie',do:t+.9,x:x+(g.s?-1:1)*.4,z}}}
      else{const s=Math.sin(q.k),c=Math.cos(q.k);P.set(q.x+s*.34,q.y+q.h*.52,q.z+c*.34);if(t>czyn.do&&(czyn.x===undefined||Math.hypot(czyn.x-q.x,czyn.z-q.z)<.1)){g.typ='gora';g.odb=t+.01;czyn=null;ile=0;const n=gr[1-g.s][Math.random()<.5?0:1],[x,z]=cel(1-g.s,n,.8);P.y=q.y+q.h*1.05;wyslij(P.clone(),x,H(x,z)+n.q.h*.62,z,1.55,n,'dol',1);puk?.(P)}}}
    for(const s of gr)for(const g of s)poza(g,dt)}
  return{tyk,gra:()=>!!gr,pilka:()=>pi,schowaj(){if(!gr)return;scena.remove(pi);for(const s of gr)for(const g of s)Object.assign(g.q,{krok:0,mowi:0});gr=null;b=czyn=null}};
}
