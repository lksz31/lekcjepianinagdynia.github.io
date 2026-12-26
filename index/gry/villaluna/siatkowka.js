/* Boisko do siatkówki plażowej obok pomostu. Mieszkańcy grają dwoje na dwoje;
   piłka leci tak, jak naprawdę leci piłka, a osoby biegną tam, gdzie spadnie. Czasem ktoś nie zdąży. */
import {THREE,V,w,macierz,daj,walec,scena,slowo,przeszkoda,rng} from './silnik.js';
import {BOISKO} from './klif.js';
import * as W from './swiat.js';
const {x:X0,z:Z0,dl:DL,sz:SZ}=BOISKO,SIATKA=1.72,G=9.0,R=.125,mix=(a,b,t)=>a+(b-a)*t,kl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
/* Wymiary jak na prawdziwej plaży, tylko w skali mieszkańców: pole dwa razy dłuższe niż szersze, siatka trochę wyższa od graczy,
   słupki stoją poza boiskiem i trzymają je odciągi, a liniami są taśmy przypięte do piasku. */
export function boisko(){
  const H=W.ziemia,h=H(X0,Z0),PZ=SZ+.62,GORA=h+SIATKA,WYS=.72,r=rng(6531),A=2*(SZ+.16);
  const kreska=(p,q,g,k,mt='kolor',n=6)=>{const l=p.distanceTo(q),s=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),q.clone().sub(p).normalize()),'YXZ');daj(mt,walec(g,g,l,n),(p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2,s.y,s.x,s.z,k)};
  for(const q of [-1,1]){const z=Z0+q*PZ,y=H(X0,z);daj('drewno',walec(.050,.058,GORA-y+.42,14),X0,(GORA+y)/2-.13,z,0,0,0,0xb08a5a);daj('kolor',walec(.056,.056,.05,14),X0,GORA+.08,z,0,0,0,0x3a5f8a);daj('kolor',walec(.072,.072,.95,14),X0,y+.62,z,0,0,0,0x2f5f96);for(const u of [.16,1.08])daj('kolor',walec(.075,.075,.035,14),X0,y+u,z,0,0,0,0xf0ead8);w(macierz(X0,y,z),()=>przeszkoda(0,0,.13));
    // linki siatki i odciągi do śledzi wbitych w piasek
    for(const [a,u] of [[GORA-.02,.004],[GORA-WYS+.02,.004]])kreska(V(X0,a,z),V(X0,a-.01,Z0+q*A/2),.007,0xe8e0c8);
    for(const x of [-.95,.95]){const e=V(X0+x,H(X0+x,z+q*1.05)+.05,z+q*1.05);kreska(V(X0,GORA+.05,z),e,.008,0xe8dcb8);daj('drewno',walec(.018,.012,.22,7),e.x,e.y-.01,e.z,0,-q*.35,x*.3,0x8a6440)}}
  // siatka: drobne oczka, białe taśmy dookoła
  {const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,64,5);g.fillRect(0,0,5,64);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.repeat.set(Math.round(A/.075),Math.round(WYS/.075));
    const p=new THREE.PlaneGeometry(A,WYS,24,4),q=p.attributes.position;for(let i=0;i<q.count;i++){const u=q.getX(i)/A*2;q.setY(i,q.getY(i)-.035*(1-u*u));q.setZ(i,.02*Math.sin(u*5+q.getY(i)*3))}p.computeVertexNormals();
    const m=new THREE.Mesh(p,new THREE.MeshStandardMaterial({color:0x2c3a4c,alphaMap:t,transparent:true,side:THREE.DoubleSide,forceSinglePass:true,roughness:.9,depthWrite:false}));m.position.set(X0,GORA-WYS/2,Z0);m.rotation.y=Math.PI/2;m.renderOrder=1;scena.add(m)}
  const spad=u=>-.035*(1-(u*2-1)**2),N=16;for(let i=0;i<N;i++){const u=(i+.5)/N,z=Z0-A/2+u*A,l=A/N*1.01;for(const [y,wy,k] of [[GORA-.028,.062,0xf6f2e6],[GORA-WYS+.02,.042,0xf0ebdc]])daj('kolor',new THREE.BoxGeometry(.014,wy,l),X0,y+spad(u),z,0,0,0,k)}
  for(const q of [-1,1]){daj('kolor',new THREE.BoxGeometry(.016,WYS,.045),X0,GORA-WYS/2,Z0+q*(A/2-.02),0,0,0,0xf6f2e6);/* antenki nad liniami bocznymi */for(let i=0;i<9;i++)daj('kolor',walec(.009,.009,.145,7),X0+.016,GORA-WYS+.07+i*.145,Z0+q*SZ,0,0,0,i%2?0xf6f2e6:0xc83226)}
  // taśmy na piasku, w rogach przypięte sznurkiem
  const tasma=(x1,z1,x2,z2)=>{const l=Math.hypot(x2-x1,z2-z1),k=Math.ceil(l/.42),ry=Math.atan2(x2-x1,z2-z1);for(let i=0;i<k;i++){const u=(i+.5)/k,x=mix(x1,x2,u)+(r()-.5)*.006,z=mix(z1,z2,u)+(r()-.5)*.006;daj('kolor',new THREE.BoxGeometry(.052,.010,l/k*1.03),x,H(x,z)+.012,z,ry+(r()-.5)*.012,0,0,0x2a5fa6)}};
  for(const q of [-1,1]){tasma(X0-DL,Z0+q*SZ,X0+DL,Z0+q*SZ);tasma(X0+q*DL,Z0-SZ,X0+q*DL,Z0+SZ);for(const s of [-1,1]){const a=V(X0+q*DL,0,Z0+s*SZ),b=V(X0+q*(DL+.30),0,Z0+s*(SZ+.30));a.y=H(a.x,a.z)+.016;b.y=H(b.x,b.z)+.03;kreska(a,b,.007,0xe8dcb8);daj('drewno',walec(.017,.012,.13,7),b.x,b.y,b.z,0,-s*.3,q*.3,0x8a6440);daj('metal',new THREE.TorusGeometry(.028,.006,6,14).rotateX(Math.PI/2),a.x,a.y,a.z,0,0,0,0xb8bcc0)}}
  // rozdeptany piasek: odciski stóp gęściej tam, gdzie się stoi
  for(let i=0;i<150;i++){const s=r()<.5?-1:1,u=r()<.65,x=X0+s*(u?1.0+r()*r()*3.0:.5+r()*(DL-.3)),z=Z0+(r()-.5)*2*(SZ-.15),k=r()*6.283;daj('kolor',new THREE.SphereGeometry(.062+r()*.03,8,5).scale(.62,.045,1.25),x,H(x,z)+.001,z,k,0,0,[0xdcb870,0xe6c67e,0xd8b26a,0xecd08c][i%4])}
  slowo('la red de voleibol','siatka do siatkówki',X0,GORA-.35,Z0,1.2,GORA+.5);slowo('la varilla','pręt przy siatce',X0,GORA+.35,Z0+SZ,.25,GORA+.7);slowo('la línea','linia',X0+DL-1,h+.03,Z0+SZ,.35,h+.2);slowo('la estaca','śledź, palik',X0+.95,h+.08,Z0+PZ+1.05,.12,h+.25);
}
/* piłka plażowa: osiemnaście paneli ze szwami */
function kula(){const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d'),K=['#f2c230','#f5f0e0','#2d66b0'];for(let j=0;j<3;j++)for(let i=0;i<6;i++){g.fillStyle=K[(i+j)%3];g.beginPath();const x=i/6*512+j*22,y=j*86,h=86;for(const q of [0,512,-512]){g.moveTo(x+q,y);g.lineTo(x+q+86,y);g.lineTo(x+q+108,y+h);g.lineTo(x+q+22,y+h)}g.fill()}g.strokeStyle='rgba(40,40,60,.55)';g.lineWidth=4;for(let j=0;j<=3;j++){g.beginPath();g.moveTo(0,j*86);g.lineTo(512,j*86);g.stroke()}for(let j=0;j<3;j++)for(let i=-1;i<7;i++){g.beginPath();g.moveTo(i/6*512+j*22,j*86);g.lineTo(i/6*512+j*22+22,j*86+86);g.stroke()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;const m=new THREE.Mesh(new THREE.SphereGeometry(R,28,18),new THREE.MeshStandardMaterial({map:t,roughness:.6}));m.castShadow=true;return m}
export function stworzSiatkowke({npc,rusz,wzrok,puk}){
  const DR=[['pedro','kram'],['luis','maria']],DOM=[[1.75,-.95],[3.45,.95]];let pi=null,gr=null,b=null,t=0,czyn=null;const los=(a,c)=>a+Math.random()*(c-a),H=(x,z)=>W.ziemia(x,z);
  const dom=(s,i)=>[X0+(s?-1:1)*DOM[i][0],Z0+DOM[i][1]*(s?-1:1)];
  function zacznij(){
    pi??=kula();scena.add(pi);gr=DR.map((d,s)=>d.map((id,i)=>{const q=npc[id],[x,z]=dom(s,i);Object.assign(q,{x,z,y:H(x,z),k:s?Math.PI/2:-Math.PI/2,siad:0,ide:0,jest:true});return{q,s,i,x,z,odb:-9,typ:'dol',v:0}}));t=0;czyn=null;serwis(gr[0][1],.8)}
  const partner=g=>gr[g.s][1-g.i];
  /* lot: od punktu do punktu w czasie T; wysokość wynika z ciążenia */
  function lec(p,q,T,kto,typ){b={p,q,T,t0:t,h:G*T*T/8,kto,typ,dotk:kto?0:9};if(kto){kto.odb=t+T;kto.typ=typ}}
  const wys=(g,typ)=>H(g.q.x,g.q.z)+g.q.h*(typ==='dol'?.62:typ==='atak'?1.30:1.10);
  function cel(s,g,rozrzut){const z=(s?-1:1),x=kl(g?z*(g.x-X0)+los(-rozrzut,rozrzut):los(1.2,3.8),.8,DL-.4),y=kl(g?g.z-Z0+los(-rozrzut,rozrzut):los(-1.7,1.7),-SZ+.35,SZ-.35);return[X0+z*x,Z0+y]}
  function podaj(g,typ,dotk){
    const p=V(pi.position.x,pi.position.y,pi.position.z),przez=dotk>=3||dotk===2&&Math.random()<.18;let n,T,nt;
    if(przez){const s=1-g.s,o=gr[s][Math.random()<.5?0:1],[x,z]=cel(s,o,.95);n=o;nt='dol';T=typ==='atak'?.82:1.4;const y=H(x,z)+o.q.h*.62;wyslij(p,x,y,z,T,n,nt,1)}
    else{n=partner(g);nt=dotk===1?'gora':Math.random()<.6?'atak':'gora';const [x,z]=cel(g.s,n,dotk===1?.55:.4);T=nt==='atak'?1.28:1.16;wyslij(p,x,H(x,z)+n.q.h*(nt==='atak'?1.30:1.10),z,T,n,nt,dotk+1)}
    puk?.(p)}
  function wyslij(p,x,y,z,T,n,nt,dotk){/* mniej więcej co dziesiąta piłka jest za daleko */const zle=dotk===1&&ile>5&&Math.random()<.34;ile++;if(zle){x+=los(.9,1.3)*(n.s?-1:1);z+=los(-.6,.6);y=H(x,z)+R;ile=0}/* łuk musi przejść nad siatką */const un=(X0-p.x)/(x-p.x);if(un>.04&&un<.96){const hh=(H(X0,Z0)+SIATKA+R+.10-(p.y+(y-p.y)*un))/(4*un*(1-un));T=Math.max(T,Math.sqrt(Math.max(0,hh)*8/G))}lec(p,V(x,y,z),zle?T*1.06:T,n,nt);b.dotk=dotk;b.zle=zle;n.cx=x+(n.s?-1:1)*.24;n.cz=z}
  let ile=0;
  function serwis(g,za){czyn={g,etap:'niesie',do:t+za};b=null}
  function poza(g,dt){ // dokąd biegnie, jak stoi i co robi rękami
    const q=g.q,odb=g.odb-t,mam=b&&b.kto===g&&odb>-.02,d0=dom(g.s,g.i);let x=mam?g.cx:d0[0],z=mam?g.cz:d0[1],max=1.25;if(czyn&&czyn.g===g&&czyn.x!==undefined){x=czyn.x;z=czyn.z}
    const a=x-q.x,c=z-q.z,d=Math.hypot(a,c);if(mam)max=kl(d/Math.max(.08,odb-.10),0,b.zle?2.6:4.3);const s=Math.min(d,max*dt);if(d>.03){q.x+=a/d*s;q.z+=c/d*s}g.v=mix(g.v,d>.03?Math.min(1,max/1.6):0,1-Math.exp(-dt*12));q.krok+=s*2.9/q.h;g.x=q.x;g.z=q.z;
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
      else if(czyn.etap==='schyla'){if(t>czyn.do){const [,z]=dom(g.s,1);czyn={g,etap:'niesie',do:t+.9,x:X0+(g.s?-1:1)*(DL+.12),z}}}
      else{const s=Math.sin(q.k),c=Math.cos(q.k);P.set(q.x+s*.34,q.y+q.h*.52,q.z+c*.34);if(t>czyn.do&&(czyn.x===undefined||Math.hypot(czyn.x-q.x,czyn.z-q.z)<.1)){g.typ='gora';g.odb=t+.01;czyn=null;ile=0;const n=gr[1-g.s][Math.random()<.5?0:1],[x,z]=cel(1-g.s,n,.8);P.y=q.y+q.h*1.05;wyslij(P.clone(),x,H(x,z)+n.q.h*.62,z,1.55,n,'dol',1);puk?.(P)}}}
    for(const s of gr)for(const g of s)poza(g,dt)}
  return{tyk,gra:()=>!!gr,pilka:()=>pi,schowaj(){if(!gr)return;scena.remove(pi);for(const s of gr)for(const g of s)Object.assign(g.q,{krok:0,mowi:0});gr=null;b=czyn=null}};
}
