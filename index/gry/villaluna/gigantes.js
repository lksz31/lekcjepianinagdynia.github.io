/* Wielkie drzewa ciepłych wysp (życzenie OP: „bardzo duże drzewa […] jak awokado czy inne, duże strelitzie”). Żadne nie jest stąd: sadzonki przywozili
   latarnicy i marynarze, więc stoją przy drogach i domach, nie w lesie. Nie ścina się ich i nie ma ich na liście DRZEWA (drzewa z listy mają numery w zapisie gry).
   Wzór gatunku powstaje raz, każde następne drzewo to jego kopia. Losowość własna, nic nie idzie ze wspólnego R.
   Figowiec stoi na samej krawędzi nad portem, a na jego konarze wisi huśtawka (COLGADO; rusza nią columpio.js). Nowy gatunek: wpis w G, rysunek w RYS, miejsce w GDZIE. */
import {THREE,V,rng,gl,w,macierz,daj,grupa,scena,kam,cele,dotyk,przeszkody,WYDEPTANE,walec,klocek,toczony} from './silnik.js';
import * as W from './swiat.js';
import {rura,luk,kepa,material,owal,przejscie} from './especies.js';import {lina} from './most.js';import {bezKwiatow} from './izby.js';
const {sin,cos,PI,hypot,max,min,abs,sqrt,atan2}=Math,TAU=PI*2;
/* gatunek, x, z, obrót, wielkość */
export const GDZIE=[['ficus',72.1,-.9,0,1],['aguacate',.2,76.6,1.2,1],['aguacate',-10.5,66,3.9,.86],['ave',5.2,71.8,.5,1],['ave',-8.5,50,2.2,.9],['ave',-19.5,70.4,4.1,1.05],['drago',60,14,.8,1],['drago',147,-18,2.6,.88],['palma',48,14.2,.4,1],['palma',49.6,6,2.1,.9],['palma',14.6,29.4,3.7,.94]];
/* huśtawka na konarze: x, z i kierunek k (przód: morze, a obok latarnia), L długość lin */
export const COLGADO={g:null,x:69.9,y:0,z:-2,k:atan2(.45,-.89),L:3.75,R:.30};
export const FICUS={x:72.1,z:-.9};
const ile=n=>dotyk?Math.round(n*.68):n;

/* ---------- rysunki liści ---------- */
const plotno=(a,b,f,tlo)=>{const c=document.createElement('canvas');c.width=a;c.height=b;const g=c.getContext('2d');g.lineCap=g.lineJoin='round';f(g);const o=document.createElement('canvas');o.width=a;o.height=b;const h=o.getContext('2d');h.fillStyle=tlo;h.globalAlpha=.012;h.fillRect(0,0,a,b);h.globalAlpha=1;h.drawImage(c,0,0);const t=new THREE.CanvasTexture(o);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
const kepka=(r,g,n,f)=>{for(let b=0;b<5;b++){const k=-PI/2+(b-2)*.52;g.strokeStyle='#6a5a44';g.lineWidth=2.6;g.beginPath();g.moveTo(128,218);g.quadraticCurveTo(128+cos(k)*36,176,128+cos(k)*92,180+sin(k)*112);g.stroke()}for(let i=0;i<n;i++){const k=-PI/2+(r()-.5)*2.7,q=sqrt(r())*82;f(128+cos(k)*q,180+sin(k)*q*1.2,k+(r()-.5)*1.7)}};
const RYS={
  ficus:()=>plotno(256,256,g=>{const r=rng(611);kepka(r,g,30,(x,y,k)=>owal(g,x,y,k,46+r()*18,13+r()*4,r()<.16?['#8a6238','#b98a52']:[['#24401f','#4d7434'],['#2c4b24','#5b843c'],['#1d361b','#406430']][r()*3|0]))},'#2c4b24'),
  aguacate:()=>plotno(256,256,g=>{const r=rng(612);kepka(r,g,34,(x,y,k)=>owal(g,x,y,k,48+r()*20,10+r()*3,r()<.12?['#a8744a','#c79a62']:[['#335a28','#68973f'],['#3d6a2e','#78a84a'],['#2b4d22','#57843a']][r()*3|0]))},'#3d6a2e'),
  /* jeden wielki liść: długi, z jasnym nerwem i rozdarciami od wiatru */
  ave:()=>plotno(160,512,g=>{const r=rng(613),q=przejscie(g,80,['#3f6d36','#6f9c4e']);g.translate(80,0);g.fillStyle=(()=>{const q=g.createLinearGradient(-78,0,78,0);q.addColorStop(0,'#4d7f3c');q.addColorStop(.47,'#76a552');q.addColorStop(.5,'#d4dca4');q.addColorStop(.53,'#6a9a4a');q.addColorStop(1,'#44743a');return q})();g.beginPath();g.moveTo(0,512);g.bezierCurveTo(-70,490,-84,380,-76,230);g.bezierCurveTo(-70,110,-34,40,0,4);g.bezierCurveTo(34,40,70,110,76,230);g.bezierCurveTo(84,380,70,490,0,512);g.fill();
    for(const e of[-1,1])for(let i=0;i<46;i++){const y=30+i*10.4;g.strokeStyle=i%3?'#ffffff16':'#1f3f1c30';g.lineWidth=1.4;g.beginPath();g.moveTo(0,y+16);g.quadraticCurveTo(e*40,y+4,e*80,y-10);g.stroke()}
    g.globalCompositeOperation='destination-out';for(let i=0;i<13;i++){const e=i%2?1:-1,y=70+r()*380,s=3+r()*7,d=18+r()*46;g.beginPath();g.moveTo(e*86,y-14-s);g.lineTo(e*(80-d),y);g.lineTo(e*86,y-14+s);g.fill()}g.globalCompositeOperation='source-over'},'#5c8c44'),
  drago:()=>plotno(256,256,g=>{const r=rng(614);for(let i=0;i<64;i++){const k=-PI/2+(r()-.5)*3.3,d=92+r()*42,x=128+(r()-.5)*16,y=196+(r()-.5)*12,s=4.4+r()*2;g.save();g.translate(x,y);g.rotate(k);g.fillStyle=przejscie(g,s,[['#4c7265','#8fb09a'],['#5a8070','#a3c0a6'],['#3f6458','#7c9f88']][r()*3|0]);g.beginPath();g.moveTo(0,-s*.7);g.quadraticCurveTo(d*.5,-s*1.2,d,0);g.quadraticCurveTo(d*.5,s*1.2,0,s*.7);g.fill();g.restore()}},'#5a8070'),
  /* pióropusz palmy: gruba oś, a z niej wąskie listki w obie strony */
  palma:()=>plotno(192,512,g=>{const r=rng(615);g.translate(96,0);for(let i=0;i<74;i++){const u=i/74,y=500-u*486,d=92*sin(PI*(.16+u*.80))**.7;for(const e of[-1,1]){const k=e*(1.02-.42*u)+(r()-.5)*.14,L=d*(.86+r()*.24);g.strokeStyle=['#486e34','#5f8a40','#76a04c','#3d602e'][r()*4|0];g.lineWidth=5.2-2.2*u;g.beginPath();g.moveTo(0,y);g.quadraticCurveTo(sin(k)*L*.6,y-cos(k)*L*.62,sin(k)*L,y-cos(k)*L*.80+L*.10);g.stroke()}}g.strokeStyle='#b9a868';g.lineWidth=7;g.beginPath();g.moveTo(0,512);g.lineTo(0,240);g.stroke();g.lineWidth=4;g.beginPath();g.moveTo(0,240);g.lineTo(0,20);g.stroke()},'#5f8a40')};
/* duży liść jako wygięty pasek: y wzdłuż liścia (0 u nasady), z w górę; zg jak mocno opada, fa jak mocno złożony wzdłuż nerwu */
function pasek(sz,dl,n,zg,fa){const g=new THREE.PlaneGeometry(sz,1,2,n).translate(0,.5,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i),x=p.getX(i);p.setXYZ(i,x,dl*t*(1-.16*zg*t),fa*abs(x)-dl*.42*zg*t*t)}g.computeVertexNormals();return g}
const plat=new THREE.PlaneGeometry(1,1).translate(0,.18,0);
const wzS={};/* wspólny materiał liści, ze stałą siłą wiatru */
function siatka(n,M,geo=plat){{const r=rng(77+M.length);for(let i=M.length-1;i>0;i--){const j=r()*(i+1)|0;[M[i],M[j]]=[M[j],M[i]]}}const [mt,md]=wzS[n]??=material(W.wzory()[1],RYS[n]()),m=new THREE.InstancedMesh(geo.clone(),mt,M.length),aN=new Float32Array(M.length*3),k=new THREE.Color();M.forEach(([x,q,b],i)=>{m.setMatrixAt(i,x);aN.set([q.x,q.y,q.z],i*3);m.setColorAt(i,k.setRGB(...b))});m.geometry.setAttribute('aN',new THREE.InstancedBufferAttribute(aN,3));m.castShadow=m.receiveShadow=true;m.customDepthMaterial=md;return m}
/* kępy z listy L (kepa w especies.js) → macierze */
const zKep=(L,r,pl=2.2)=>{const o=new THREE.Object3D();return L.map(([p,q,s,b])=>{o.position.copy(p);o.rotation.set((r()-.5)*1.5,r()*TAU,(r()-.5)*pl);o.scale.setScalar(s);o.updateMatrix();return[o.matrix.clone(),q,b]})};
/* liść-pasek: nasada p, kierunek d, góra u */
const _b=new THREE.Matrix4();const lisc=(p,d,u,s,b)=>{const y=d.clone().normalize(),x=y.clone().cross(u).normalize(),z=x.clone().cross(y);_b.makeBasis(x,y,z).setPosition(p);const m=_b.clone().scale(V(s,s,s));return[m,z.clone().addScaledVector(V(0,1,0),.5).normalize(),b]};

/* ---------- gatunki; układ drzewa: y=0 na ziemi. Zwraca siatki liści ---------- */
const BUD={
  /* figowiec: pień zrośnięty z wielu, korzenie jak ścianki, konary na boki, z nich korzenie powietrzne aż do ziemi */
  ficus(r){const K=0x9a8d7e,L=[],so=V(0,6.6,0),HU=V(COLGADO.x-FICUS.x,0,COLGADO.z-FICUS.z),dy=grOb(COLGADO.x,COLGADO.z)-grOb(FICUS.x,FICUS.z),yk=dy+.49+COLGADO.L,kh=HU.clone().normalize(),zi=(x,z)=>grOb(FICUS.x+x,FICUS.z+z)-grOb(FICUS.x,FICUS.z);
    rura([V(0,-.6,0),V(.05,.9,.04),V(.02,2.2,-.05),V(.15,3.3,.05)],1.02,.66,K,14);
    for(let i=0;i<7;i++){const a=i*.9+.3,x=sin(a)*.52,z=cos(a)*.52;rura([V(x*1.25,-.6,z*1.25),V(x*1.05,1.1,z*1.05),V(x*.75,2.4,z*.75),V(x*1.3,3.5,z*1.3)],.40+r()*.12,.26,new THREE.Color(K).multiplyScalar(.90+r()*.18),9)}
    /* korzenie: szeroko po ziemi, nad krawędzią zwisają w dół skały */
    for(let i=0;i<11;i++){const a=i/11*TAU+r()*.25,x=sin(a),z=cos(a);if(x*kh.x+z*kh.z>.72)continue;const d=2.1+r()*1.5,q=[V(x*.55,1.15+r()*.5,z*.55),V(x*1.15,.42,z*1.15)];for(const t of [.55,.8,1])q.push(V(x*d*t+(r()-.5)*.3,max(-3.4,zi(x*d*t,z*d*t))+.07,z*d*t+(r()-.5)*.3));rura(q,.27,.06,new THREE.Color(K).multiplyScalar(.86+r()*.2),7)}
    /* konar huśtawki: idzie nisko i prosto, dalej podnosi się ku morzu */
    {const b=V(kh.x*.5,2.55,kh.z*.5),c=V(HU.x,yk+.10,HU.z);rura([b,V(kh.x*1.3,yk-.16,kh.z*1.3),c,V(HU.x+kh.x*1.7,yk+.42,HU.z+kh.z*1.7),V(HU.x+kh.x*3.3,yk+1.35,HU.z+kh.z*3.3)],.36,.13,K,10);
      for(const [t,e] of [[1.7,1],[2.6,-1],[3.4,1]]){const p=V(HU.x+kh.x*t,yk+.42+max(0,t-1.7)*.6,HU.z+kh.z*t),q=p.clone().add(V(-kh.z*e*1.5+kh.x*.5,1.3,kh.x*e*1.5+kh.z*.5));rura(luk(r,p,q,.3),.10,.035,K,6);kepa(L,r,q,1.45,.85,ile(20),1.30,so)}
      kepa(L,r,V(HU.x+kh.x*3.4,yk+1.8,HU.z+kh.z*3.4),1.6,.9,ile(24),1.30,so)}
    const konce=[];for(let i=0;i<8;i++){const a=atan2(kh.x,kh.z)+.75+i*.72+(r()-.5)*.2,q=3.3+r()*1.2,h=5.6+r()*1.2,p=V(sin(a)*.55,2.7+r()*.6,cos(a)*.55),m=V(sin(a)*q*.55,h*.74,cos(a)*q*.55),k=V(sin(a)*q,h,cos(a)*q);rura([p,m,k],.36,.15,K,9);konce.push([m,k]);
      for(const [e,d,y] of [[-.55,2.0,1.1],[.10,2.4,1.5],[.62,1.9,.9]]){const c=V(k.x+sin(a+e)*d,k.y+y*(.8+r()*.5),k.z+cos(a+e)*d);rura(luk(r,k,c,.45),.13,.04,K,6);kepa(L,r,c,1.55,.98,ile(21),1.34,so)}}
    for(let i=0;i<7;i++){const a=i*.9+.2,q=i?2.5:0,c=V(sin(a)*q,9.0+(i?0:.8)+r()*.5,cos(a)*q);rura(luk(r,V(sin(a)*.4,3.4,cos(a)*.4),c,.6,4),.24,.06,K,7);kepa(L,r,c,1.75,1.10,ile(25),1.38,so)}
    /* korzenie powietrzne: cienkie sznury, kilka doszło do ziemi i zgrubiało */
    for(let i=0;i<26;i++){const [m,k]=konce[i%8],t=r(),p=m.clone().lerp(k,t).add(V((r()-.5)*.3,-.05,(r()-.5)*.3)),u=p.x*kh.x+p.z*kh.z;if(u>1.1)continue;const zm=zi(p.x,p.z),do_=i%4===0&&zm>-1?zm-.1:p.y-(.8+r()*2.2),g=i%4===0?.045+r()*.03:.011+r()*.008,x=(r()-.5)*.25,z=(r()-.5)*.25;rura([p,V(p.x+x*.6,(p.y+do_)/2,p.z+z*.6),V(p.x+x,do_,p.z+z)],g,i%4?g*.5:g*1.3,0x8c7a66,5)}
    return[siatka('ficus',zKep(L,r))]},
  /* awokado: prosty pień, wysoka gęsta kopuła, w niej ciężkie owoce na długich ogonkach */
  aguacate(r){const K=0x8b7a68,L=[],so=V(0,6,0),k0=V(.15,3.0,-.1);rura([V(0,-.3,0),V(-.08,1.2,.06),k0],.44,.32,K,11);for(let i=0;i<5;i++){const a=i*1.257;rura([V(sin(a)*.25,.55,cos(a)*.25),V(sin(a)*.75,.02,cos(a)*.75),V(sin(a)*1.15,-.1,cos(a)*1.15)],.17,.05,K,6)}
    const k=[];for(let i=0;i<7;i++){const a=i*.9+r()*.3,q=2.1+r()*.6,c=V(sin(a)*q,4.5+(i%3)*1.0+r()*.4,cos(a)*q);rura(luk(r,k0,c,.5),.19,.06,K,7);kepa(L,r,c,1.45,1.05,ile(26),1.16,so);k.push(c);const d=V(sin(a+.45)*(q+.6),c.y-1.0,cos(a+.45)*(q+.6));rura(luk(r,c.clone().lerp(k0,.4),d,.3,2),.07,.025,K,5);kepa(L,r,d,1.05,.75,ile(13),1.08,so);k.push(d)}
    for(const [x,y,z,s] of [[0,8.6,0,1.5],[.9,7.6,.7,1.5],[-1,7.4,-.4,1.5]]){rura(luk(r,k0,V(x,y,z),.5),.17,.05,K,7);kepa(L,r,V(x,y,z),s,1.1,ile(28),1.16,so)}
    for(let i=0;i<34;i++){const c=k[i%k.length],a=r()*TAU,q=.7+r()*.8,x=c.x+sin(a)*q,z=c.z+cos(a)*q,y=c.y-.45-r()*.35,o=.16+r()*.16;daj('kora',walec(.006,.006,o,4),x,y+o/2,z,0,0,0,0x7c8a4a);daj('gladki',toczony([[0,-.155],[.045,-.145],[.064,-.10],[.060,-.05],[.036,.0],[.016,.03],[0,.034]],10),x,y-.03,z,0,(r()-.5)*.2,(r()-.5)*.2,[0x3f5f2c,0x4d6f34,0x34502a][i%3])}
    return[siatka('aguacate',zKep(L,r))]},
  /* strelicja olbrzymia: kępa smukłych pni, na każdym wachlarz ogromnych liści */
  ave(r){const M=[],zd=[[0,0,4.6,.2],[.75,.35,3.1,1.0],[-.6,.55,2.2,-.7],[-.25,-.75,3.6,.6],[.65,-.65,1.2,1.7],[-.95,-.15,.7,2.3]];for(const [x,z,h,f] of zd){const g=V(x*1.5,h,z*1.5),K=0x8f8468;rura([V(x,-.3,z),V(x*1.15,h*.5,z*1.15),g],.15,.12,K,9);for(let y=.25;y<h;y+=.21){const t=y/h;w(macierz(x+(g.x-x)*t*(.3+.7*t),y,z+(g.z-z)*t*(.3+.7*t),r()*6,(r()-.5)*.12),()=>daj('kora',walec(.150-.022*t,.158-.022*t,.035,10),0,0,0,0,0,0,0x6f654e))}
      const n=h>3?9:7,fx=cos(f),fz=-sin(f);for(let i=0;i<n;i++){const t=n>1?i/(n-1)*2-1:0,k=t*1.12+(r()-.5)*.08,d=V(sin(k)*fx,cos(k),sin(k)*fz),o=(1.15+.35*(1-abs(t)))*(h>1?1:.8),B=g.clone().addScaledVector(d,-.05),E=B.clone().addScaledVector(d,o).add(V(0,-.10*abs(t),0));rura([B,B.clone().lerp(E,.5).add(V(0,.05,0)),E],.045,.022,0x7f9a56,6);
        const u=V(-sin(k)*fx*.7+(r()-.5)*.5-fz*.55*(i%2?1:-1),.55+abs(sin(k)),-sin(k)*fz*.7+(r()-.5)*.5+fx*.55*(i%2?1:-1)),j=.74+r()*.22;M.push(lisc(E.clone().addScaledVector(d,-.06),d.clone().add(V(0,-.22*abs(t),0)),u,(h>1?1:.78)*(.88+r()*.24),[j,j,j*.94]))}
      /* kwiat: ciemny dziób, z którego wychodzą białe płatki */if(h>2)for(const e of [-1,1]){const q=V(g.x+fx*.30*e,h-.25,g.z+fz*.30*e);w(macierz(q.x,q.y,q.z,atan2(fx*e,fz*e)),()=>{daj('gladki',new THREE.ConeGeometry(.06,.42,8).rotateX(PI/2).scale(.7,1,1),0,0,.20,0,-.18,0,0x3a3142);for(let j=0;j<4;j++)daj('kolor',new THREE.ConeGeometry(.026,.24,5).scale(1,1,.4),0,.13,.02+j*.075,0,.35-.1*j,(j%2-.5)*.4,0xf6f3ea)})}}
    return[siatka('ave',M,pasek(.66,2.05,7,.55,.34))]},
  /* smokowiec: gruby pień, który dzieli się i dzieli, a na końcach pęki sztywnych liści; razem parasol */
  drago(r){const K=0xb3a596,L=[],so=V(0,4.6,0);rura([V(0,-.3,0),V(.05,.9,0),V(0,2.0,.04)],.66,.50,K,13);for(let i=0;i<5;i++){const a=i*1.257+.4;rura([V(sin(a)*.42,.6,cos(a)*.42),V(sin(a)*.78,.05,cos(a)*.78),V(sin(a)*1.05,-.12,cos(a)*1.05)],.20,.07,K,6)}
    const dziel=(p,a,q,R,n)=>{const m=n===0?6:n===1?3:2;for(let i=0;i<m;i++){const b=n===0?i/m*TAU+r()*.2:a+(i-(m-1)/2)*(n===1?.62:.62)+(r()-.5)*.15,d=q*(.9+r()*.2),e=V(p.x+sin(b)*d*(n?.70:.86),p.y+d*(n?.66:.62),p.z+cos(b)*d*(n?.70:.86));rura([p.clone().add(V(0,-.12,0)),p.clone().lerp(e,.5).add(V(0,-.05,0)),e],R,R*.80,new THREE.Color(K).multiplyScalar(.92+r()*.14),8);if(n<2)dziel(e,b,q*.78,R*.66,n+1);else{for(let j=0;j<(dotyk?7:10);j++){const k=j*2.4+r()*.6,f=V(sin(k)*.55,.75,cos(k)*.55).normalize(),t=(.70+r()*.30)*(.70+.30*gl(-.4,.8,f.y));L.push([V(e.x+sin(k)*.20,e.y+.04+r()*.12,e.z+cos(k)*.20),f,1.12+r()*.26,[t,t,t*.96]])}}}};
    dziel(V(0,2.0,.04),0,1.30,.33,0);const o=new THREE.Object3D(),M=L.map(([p,f,s,b])=>{o.position.copy(p);o.rotation.set((r()-.5)*.9,r()*TAU,(r()-.5)*.9);o.scale.setScalar(s);o.updateMatrix();return[o.matrix.clone(),f,b]});return[siatka('drago',M)]},
  /* palma: wysoki pień w łuski po dawnych liściach, pióropusz długich pierzastych liści */
  palma(r){const H=8.2,C=new THREE.CatmullRomCurve3([V(0,-.3,0),V(.10,2.6,.05),V(.05,5.6,-.03),V(.22,H,.02)]),R=t=>.40-.10*gl(0,.18,t)+.07*gl(.86,1,t);rura(C.points,.40,.31,0x8c7a62,12);
    for(let i=0;i<30;i++)for(let j=0;j<8;j++){const t=.03+i/30*.93,a=(j+(i%2)*.5)/8*TAU,c=C.getPointAt(t);w(macierz(c.x+sin(a)*(R(t)-.03),c.y,c.z+cos(a)*(R(t)-.03),a,-.18),()=>daj('kora',new THREE.SphereGeometry(1,5,3).scale(.125,.115,.055),0,0,0,0,0,0,new THREE.Color(0x9c8a70).multiplyScalar(.80+r()*.3)))}
    const g=C.getPointAt(1);daj('kora',new THREE.SphereGeometry(.46,12,8).scale(1,1.15,1),g.x,g.y+.12,g.z,0,0,0,0x8a7048);const M=[],n=dotyk?34:46;for(let i=0;i<n;i++){const u=i/(n-1),a=i*2.39996,k=1.38-u*1.75+(r()-.5)*.1,d=V(sin(a)*cos(k),sin(k),cos(a)*cos(k)),up=V(-sin(a)*sin(k),cos(k),-cos(a)*sin(k)),j=.80+r()*.22,s=u>.93;M.push(lisc(V(g.x+d.x*.22,g.y+.25+d.y*.2,g.z+d.z*.22),d,up,.92+r()*.18,s?[1.05,.80,.52]:[j,j,j*.9]))}
    /* grona drobnych daktyli */for(let i=0;i<4;i++){const a=i*1.57+.5;for(let j=0;j<26;j++)daj('gladki',new THREE.SphereGeometry(.026,5,4),g.x+sin(a)*(.55+j*.012)+(r()-.5)*.16,g.y-.10-j*.022+(r()-.5)*.08,g.z+cos(a)*(.55+j*.012)+(r()-.5)*.16,0,0,0,j%3?0xc98a3a:0xa86a2c);rura([V(g.x+sin(a)*.2,g.y+.2,g.z+cos(a)*.2),V(g.x+sin(a)*.6,g.y+.12,g.z+cos(a)*.6),V(g.x+sin(a)*.8,g.y-.6,g.z+cos(a)*.8)],.03,.014,0xc7a24e,5)}
    return[siatka('palma',M,pasek(1.18,3.5,9,.95,-.38))]}};
const grOb=(x,z)=>W.ziemia(x,z);

/* ---------- słowa: nazwa, znaczenie, wysokość i promień korony, promień pnia, co się wtedy myśli; na: coś na samym drzewie [słowo, znaczenie, wysokość, promień od pnia, zdanie] ---------- */
export const G={
  ficus:{es:'el ficus',pl:'figowiec, fikus',h:7.4,kor:4.8,r:1.15,zd:['Cabe el pueblo entero debajo. Y sobra sombra.','Zmieści się pod nim cała wieś. I jeszcze zostanie cień.'],na:['la raíz aérea','korzeń powietrzny',1.7,1.3,['Una raíz que baja del cielo. Va sin prisa.','Korzeń, który schodzi z nieba. Nie spieszy się.']]},
  aguacate:{es:'el aguacate',pl:'awokado (drzewo i owoc)',h:6,kor:3,r:.5,zd:['El aguacate no madura en el árbol. Primero hay que cogerlo y luego esperar.','Awokado nie dojrzewa na drzewie. Najpierw trzeba je zerwać, a potem poczekać.']},
  ave:{es:'el ave del paraíso',pl:'strelicja (kwiat i roślina)',h:4.2,kor:1.9,r:.75,zd:['Se llama ave, tiene pico y no vuela. Pero lo intenta.','Nazywa się „ptak rajski”, ma dziób i nie lata. Ale próbuje.']},
  drago:{es:'el drago',pl:'smokowiec, drzewo smocze',h:4.6,kor:2.4,r:.72,zd:['Su savia es roja. Por eso la llaman sangre de dragón.','Jego sok jest czerwony. Dlatego nazywają go smoczą krwią.'],na:['la savia','sok drzewa',1.4,.62,['Una gota roja en la corteza. Ya está seca.','Czerwona kropla na korze. Już zaschła.']]},
  palma:{es:'la palmera',pl:'palma (drzewo)',h:8.4,kor:2.2,r:.42,zd:['Allí arriba siempre hay viento. Aquí abajo, solo se oye.','Tam w górze zawsze wieje. Tu na dole tylko to słychać.']}};

export const DRZEWA_G=[];
export function gigantes(){const wz={};for(const [n,x,z,k,s] of GDZIE){const q=G[n],y=W.ziemia(x,z)-.05;let o=wz[n];if(!o){const r=rng(5200+n.length*37+n.charCodeAt(0));let L;o=wz[n]=grupa(()=>{L=BUD[n](r);if(n==='drago')for(let i=0;i<5;i++)daj('gladki',new THREE.SphereGeometry(1,6,5).scale(.020,.045+.02*i%.05,.010),.60*sin(.4+i*.05),1.46-i*.10,.60*cos(.4+i*.05),.4,0,0,0x8a1f1a)});for(const m of L)o.add(m)}else{const p=o;o=o.clone();/* kopia nie przejmuje materiału cienia */p.children.forEach((c,i)=>{if(c.customDepthMaterial)o.children[i].customDepthMaterial=c.customDepthMaterial})}
    o.position.set(x,y,z);o.rotation.y=k;o.scale.setScalar(s);scena.add(o);bezKwiatow(f=>hypot(f.x-x,f.z-z)<q.r*s+.3);przeszkody.push({x,z,r:q.r*s});WYDEPTANE.push([x,z,q.r*s+(n==='ficus'?1.6:.5)]);DRZEWA_G.push({n,x,y,z,k,s,l:o.children.filter(c=>c.isInstancedMesh).map(m=>[m,m.count])})}
  /* huśtawka */
  const C=COLGADO,L=C.L;C.y=W.ziemia(C.x,C.z);const kon=C.y+.49+L;
  C.g=grupa(()=>{for(const e of [-C.R,C.R]){lina([V(e,.06,0),V(e,-L*.5,0),V(e,-L-.02,0)],.017,0xcdb891,10,.06);for(let i=0;i<4;i++)daj('lina',new THREE.TorusGeometry(.215,.017,6,18).rotateY(PI/2),e+(i-1.5)*.032,.10,0,0,0,0,0xcdb891);daj('lina',new THREE.SphereGeometry(.040,10,8),e,-L-.05,0,0,0,0,0xcdb891)}
    daj('drewno',klocek(.76,.05,.27),0,-L,0,0,0,0,0xa58a68);for(const q of [-.10,.10])daj('drewno',new THREE.SphereGeometry(.13,18,8).scale(1,.05,.72),q,-L+.022,0,0,0,0,0xd2bd98)});
  C.g.position.set(C.x,kon,C.z);/* najpierw obrót w stronę morza, potem bujanie */C.g.rotation.order='YXZ';C.g.rotation.y=C.k;scena.add(C.g);{const p=V(C.x,C.y+.5,C.z);cele.push({es:'el columpio',pl:'huśtawka',p,q:p,r:.4})}WYDEPTANE.push([C.x,C.z,1.0],[C.x+sin(C.k)*1.1,C.z+cos(C.k)*1.1,1.0],[C.x+sin(C.k)*2.3,C.z+cos(C.k)*2.3,.9],[C.x-sin(C.k)*.9,C.z-cos(C.k)*.9,.7])}
/* spojrzenie na drzewo: nazwa, a przy znanym już słowie sama myśl po dotknięciu */
export function stworzGigantes({ja,poznaj,zna,doSiebie}){const bl=m=>ja.jask?[]:DRZEWA_G.filter(d=>hypot(d.x-ja.x,d.z-ja.z)<m);
  /* z daleka liście są drobne: część wystarcza; kolejność w liście jest przemieszana, więc korona rzednie równo */let t=0,i=0;
  return{tyk(dt){if((t+=dt)<.12||!DRZEWA_G.length)return;t=0;const d=DRZEWA_G[i=(i+1)%DRZEWA_G.length],o=hypot(d.x-kam.position.x,d.z-kam.position.z),u=o<45?1:o<90?.78:.58;for(const [m,n] of d.l)m.count=Math.round(n*u)},
    oferty(daje,patrzy,of){for(const d of bl(11)){const q=G[d.n],od=hypot(d.x-ja.x,d.z-ja.z);daje(patrzy(d.x,(od<5?ja.y:d.y)+1.2,d.z,q.r+4,.5,[q.r*.8,3.4,q.r*.8])*.90,()=>{const k=of(q.es,q.pl,'Mira',()=>{poznaj(q.es,q.pl);doSiebie(q.zd)});if(zna(q.es))k.cicho=1;return k});
        if(q.na&&od<4.6){const [es,pl,h,R,zd]=q.na,a=d.n==='drago'?d.k+.45:atan2(ja.x-d.x,ja.z-d.z)+.5;daje(patrzy(d.x+sin(a)*R*d.s,d.y+h*d.s,d.z+cos(a)*R*d.s,3,.34,[.12,.5,.12])*.92,()=>{const k=of(es,pl,'Mira',()=>{poznaj(es,pl);doSiebie(zd)});if(zna(es))k.cicho=1;return k})}}},
    cele:()=>bl(34).map(d=>{const q=G[d.n];return{es:q.es,pl:q.pl,p:V(d.x,d.y+q.h*d.s,d.z),r:q.kor*d.s*.7,zyje:1,dal:40}})}}
