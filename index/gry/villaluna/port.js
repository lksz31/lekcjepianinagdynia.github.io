/* Zejście do portu: kamienne schody w sześciu biegach przy urwisku, taras widokowy i drewniany dźwig, który na linie wozi platformę
   z desek między krawędzią a plażą. Platformą rządzi gospodarz gry (S.winda: 1 – na górze, 0 – na dole), ruch liczy każdy u siebie. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {SCH,DZW,zUV,licoSkaly} from './klif.js';
import {lina} from './most.js';
const {THREE,V,kl,mix,rng,w,macierz,daj,grupa,klocek,walec,decha,scena,cele,lampy,przeszkody}=X,{sin,cos,PI,abs,min,max}=Math;
const {kat,n:NB,st:ST,g:GO,L,sz:SZ,sp:SP,v0:V0,h:HB}=SCH,UK=macierz(63,0,-34,-kat),yB=i=>GO-HB*i,vB=i=>V0+SZ*i;
/* w układzie urwiska: x = u, z = −v */
const p3=(u,y,v)=>V(u,y,-v).applyMatrix4(UK);
const mur=(pts,v,d,kol)=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))),g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),u=g.attributes.uv,p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<u.count;i++){const a=abs(n.getZ(i))>.5;u.setXY(i,(a?p.getX(i):p.getZ(i))*.5,(abs(n.getY(i))>.7?p.getX(i):p.getY(i))*.5)}daj('mur',g,0,0,-v-d,0,0,0,kol)};
const sciana=(u1,v1,u2,v2,yy,yr)=>{const a=p3(u1,0,v1),b=p3(u2,0,v2);W.sciany.push({x1:a.x,z1:a.z,x2:b.x,z2:b.z,r:.1,yy,yr})};
const podl=(u,y,v,a,b,nx=0)=>{const o=W.podloga(u,y,-v,a,b);if(nx)o.nx=nx;return o};
const K=(r,a=0,s=.18)=>(a?new THREE.Color(a):new THREE.Color(1.75,1.55,1.25)).multiplyScalar(1-s/2+r()*s);
/* murek z kamienną koroną: od (u1,v1,y1) do (u2,v2,y2) */
function murek(r,u1,v1,y1,u2,v2,y2,h=.86){
  const d=Math.hypot(u2-u1,v2-v1),k=Math.atan2(-(-(v2-v1)),u2-u1),s=(y2-y1);w(macierz(u1,0,-v1,Math.atan2(v2-v1,u2-u1)),()=>{
    const G=(yd,yg,gr,mt,kol)=>{const sh=new THREE.Shape([[0,y1+yd],[d,y2+yd],[d,y2+yg],[0,y1+yg]].map(p=>new THREE.Vector2(...p))),g=new THREE.ExtrudeGeometry(sh,{depth:gr,bevelEnabled:false}),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)*.6+p.getZ(i)*.4,p.getY(i)*.6+p.getZ(i)*.3);daj(mt,g,0,0,-gr/2,0,0,0,kol)};
    G(-.3,h,.24,'tynk',K(r,0xfff4e0,.06));G(h,h+.075,.34,'gladki',K(r,0xd99a6a,.10))});
}
function schody(r){
  w(UK,()=>{
    // taras nad schodami i górny spocznik
    const TV=4.7,TL=L+SP;daj('mur',klocek(2*TL,6.4,V0-TV,.5),0,GO-3.2,-(V0+TV)/2,0,0,0,K(r));podl(0,GO,(V0+TV)/2,2*TL,V0-TV);
    for(let i=0;i<14;i++)for(let j=0;j<3;j++){const a=2*TL/14,b=(V0-TV)/3;daj('gladki',klocek(a-.025,.05,b-.025,.7),-TL+a*(i+.5),GO+.012+r()*.008,-(TV+b*(j+.5)),0,0,0,K(r,0xdccbaa,.24))}
    // spoczniki: lewe (parzyste) i prawe (nieparzyste)
    for(let k=0;k<=NB;k++){const lewo=k%2===0,u=(lewo?-1:1)*(L+SP/2),va=k===0?V0:vB(k-1),vb=k===NB?vB(k):vB(k+1),y=yB(k),d=k>=NB-1?-25.4:yB(k+2)-.5;
      daj('mur',klocek(SP,y-d-.05,vb-va,.5),u,(y-.05+d)/2,-(va+vb)/2,0,0,0,K(r));podl(u,y,(va+vb)/2,SP,vb-va);
      for(let i=0;i<3;i++)for(let j=0,m=Math.round((vb-va)/.63);j<m;j++)daj('gladki',klocek(SP/3-.02,.06,(vb-va)/m-.02,.7),u+(i-1)*SP/3,y-.02+r()*.008,-(va+(vb-va)*(j+.5)/m),0,0,0,K(r,0xdccbaa,.24));
      if(k===NB)continue;const e=(lewo?-1:1)*(L+SP-.12);murek(r,e,va,y,e,vb,y);murek(r,lewo?-TL:L,vb-.12,y,lewo?-L:TL,vb-.12,y);sciana(e,va,e,vb,y,2);sciana(lewo?-TL:L,vb-.12,lewo?-L:TL,vb-.12,y,2)}
    // biegi
    for(let i=0;i<NB;i++){const s=i%2?-1:1,v=vB(i),ya=yB(i),yb=yB(i+1),dolA=i===NB-1?-25.4:ya-2*HB-.5,dolB=i===NB-1?-25.4:yb-.5;
      mur(s>0?[[-L,ya-.2],[-L,dolA],[L,dolB],[L,yb-.2]]:[[L,ya-.2],[L,dolA],[-L,dolB],[-L,yb-.2]].reverse(),v,SZ,K(r));
      const a=2*L/ST,b=HB/ST;for(let j=0;j<ST;j++){const y=ya-b*(j+.5)+.02,u=s*(-L+a*(j+.5));for(let q=0;q<2;q++){const c=.5+(r()-.5)*.3,W1=q?SZ*(1-c):SZ*c,zz=q?SZ*c+W1/2:W1/2;daj('gladki',klocek(a+.035,.30,W1-.012,.7),u,y-.15+(r()-.5)*.010,-(v+zz),0,0,(r()-.5)*.012,K(r,0xd6c6a6,.26))}}
      podl(0,(ya+yb)/2,v+SZ/2,2*L,SZ,-s*HB/(2*L));
      murek(r,-L,v+SZ-.12,s>0?ya:yb,L,v+SZ-.12,s>0?yb:ya);sciana(-L,v+SZ-.12,L,v+SZ-.12,(ya+yb)/2,3.6);
      if(!i)sciana(-L,V0+.02,L,V0+.02,(ya+yb)/2-.6,2.4);else sciana(-L,v-.05,L,v-.05,(ya+yb)/2,3.0)}
    // ślepe łuki w murze i kwiaty zwisające z murków
    for(let i=1;i<NB-1;i++){const s=i%2?-1:1,v=vB(i)+SZ,u=-s*(L-1.45),g=yB(i+1)-1.05-HB*.62;w(macierz(u,g,-v),()=>{daj('szyba',new THREE.PlaneGeometry(1.3,1.5).rotateY(PI),0,.75,-.012);daj('szyba',new THREE.CircleGeometry(.65,16,0,PI).rotateY(PI),0,1.5,-.012);daj('mur',X.luk(.65,.24,.10),0,1.5,-.10,0,0,0,K(r,0,.1));for(const q of [-1,1])daj('mur',klocek(.24,1.5,.10,.8),q*.77,.75,-.05,0,0,0,K(r,0,.1))})}
    for(const [i,f] of [[0,.62],[1,.2],[2,.75],[3,.35],[4,.6]]){const s=i%2?-1:1,u0=s*(-L+2*L*f),y0=yB(i)-HB*f+.9;for(let j=0;j<(X.dotyk?40:95);j++){const a=r()*r()*2.1,b=(r()-.5)*(1.5-a*.45);X.pek('kwiat',u0+b,y0-a-abs(b)*.25,-(vB(i)+SZ+.05+r()*.18),(r()-.5)*.7,.3,-1,.30+r()*.2,.6+r()*.5)}}
    // balustrada tarasu: od schodów i od strony rzeki
    murek(r,-L+.1,V0-.12,GO,TL,V0-.12,GO);murek(r,TL-.12,TV,GO,TL-.12,V0,GO);sciana(-L+.1,V0-.12,TL,V0-.12,GO,1.4);sciana(TL-.12,TV-.6,TL-.12,V0,GO,1.4);
    // ławka na tarasie
    for(let i=0;i<4;i++)daj('drewno',klocek(1.8,.045,.1),1.9,GO+.47,-(TV+.55+i*.125),0,0,0,0xb98a5c);for(const q of [-.7,.7])daj('mur',klocek(.18,.46,.44,.9),1.9+q,GO+.23,-(TV+.73),0,0,0,0xe2d6be);{const p=p3(1.9,0,TV+.73);for(const q of [-.55,0,.55]){const s=p3(1.9+q,0,TV+.73);przeszkody.push({x:s.x,z:s.z,r:.27})}cele.push({es:'el banco',pl:'ławka',p:V(p.x,GO+.45,p.z),r:.7,q:V(p.x,GO+.6,p.z),dal:16})}
    // lampy na spocznikach
    for(const k of [0,2,3,5]){const s=k%2?1:-1,u=s*(TL-.14),v=(k?vB(k):V0+.25)+.2,y=yB(k);daj('zelazo',walec(.028,.036,1.5,7),u,y+1.5,-v);daj('zelazo',klocek(.36,.03,.03),u-s*.16,y+2.22,-v);daj('lampa',walec(.10,.065,.24,6),u-s*.3,y+2.02,-v);daj('zelazo',new THREE.ConeGeometry(.15,.12,6),u-s*.3,y+2.2,-v);lampy.push(p3(u-s*.3,y+2.0,v))}
  });
  const c=(es,pl,u,y,v,R,dal=26)=>cele.push({es,pl,p:p3(u,y,v),r:R,q:p3(u,y+.2,v),dal});
  c('la escalera','schody',0,yB(.5),vB(.5),1.6,70);c('el escalón','stopień',-1.6,yB(.28),vB(.5),.3,9);c('el descansillo','spocznik (między biegami schodów)',L+SP/2,yB(1),vB(1),.8,20);c('el mirador','taras widokowy',.4,GO+.5,5.6,1.6,40);c('la barandilla','balustrada',3,GO+.9,V0-.12,.5,18);
}
/* ---------- dźwig ---------- */
export const winda={p:1,v:0,y:GO,gr:null};let beben=null,kolo=null,linaG=null,przec=null,linaP=null,dzwignie=[];
const {u:DU,v:DV,a:DA,b:DB,dol:DD}=DZW,SZCZ=GO+4.35,OBR=.24;
/* lico skały pod dźwigiem: gęstsza siatka niż teren, z półkami i załomami */
function skala(){const n=X.dotyk?26:40,m=X.dotyk?34:54,f=(a,b)=>X.fbm(a/40+5,b/40+9,12,4,63)-.5,p=[],k=[],uv=[],ix=[],U0=-21.5,U1=-5.75;
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const u=U0+(U1-U0)*i/n,t=j/m,TR=.92,rim=max(0,(t-TR)/(1-TR)),kon=W.ziemia(...zUV(u,licoSkaly(u)-5.6)),g=min(1.47,kon+.05),y=rim?mix(g,kon+.03,rim*rim):mix(-25.2,g,t/TR),st=((y*.45)%1+1)%1,pol=(.42*X.gl(.2,.9,st)-.1)*(1-X.gl(.8,TR,t)),v=licoSkaly(u)+f(u*2.2,y*1.6)*2.1*(rim?0:1-X.gl(.8,TR,t)*.8)+pol+(1-t)*.9-rim*5.5,q=p3(u,y,v);p.push(q.x,q.y,q.z);k.push(1.02,.98,.92);uv.push(q.x*.22,q.z*.22);if(i<n&&j<m){const a=j*(n+1)+i;ix.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(k,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const q=new THREE.Mesh(g,X.mat.teren);q.castShadow=q.receiveShadow=true;scena.add(q);return q}
function dzwig(r){skala();
  const D=(l,b,s)=>decha(l,b,s),SZ_=[[.82,.80,.76],[.70,.68,.66],[.92,.86,.76],[.76,.70,.62]],kol=()=>new THREE.Color(...SZ_[r()*4|0]).multiplyScalar(.78+r()*.4),belka=(a,b,g,k=0xd2c6b2)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),l=d.length(),q=new THREE.Quaternion().setFromUnitVectors(V(1,0,0),d.normalize()),G=klocek(l,g,g);G.applyQuaternion(q);const m=A.add(B).multiplyScalar(.5);daj('drewno',G,m.x,m.y,m.z,0,0,0,new THREE.Color(k).multiplyScalar(.85+r()*.3))};
  w(UK,()=>{
    // pomost nad krawędzią: podłużne belki wpuszczone w skałę, na nich deski
    const v1=4.6,v2=DV-DB-.06;for(let v=v1+.1,i=0;v<v2-.04;v+=.2,i++)daj('drewno',D(3.1+(r()-.5)*.14,.06,.186),DU+(r()-.5)*.05,GO-.03+(r()-.5)*.012,-v,(r()-.5)*.015,0,0,kol());
    for(const q of [-1.25,0,1.25])belka([DU+q,GO-.16,-v1],[DU+q,GO-.16,-v2+.02],.2,0xa8987f);for(const q of [-1.25,1.25])belka([DU+q,GO-.2,-v2+.15],[DU+q,GO-2.4,-v2+2.1],.16,0xa8987f);podl(DU,GO,(v1+v2)/2,3.1,v2-v1);
    // dwa kozły i wysięgnik
    for(const q of [-1,1]){belka([DU+q*1.35,GO-.2,-5.2],[DU+q*.42,SZCZ-.3,-6.7],.2);belka([DU+q*1.35,GO-.2,-7.7],[DU+q*.42,SZCZ-.3,-6.7],.2);belka([DU+q*.42,SZCZ-.2,-4.3],[DU+q*.42,SZCZ+.05,-DV-.55],.22);belka([DU+q*1.12,GO+1.35,-5.55],[DU+q*1.12,GO+1.35,-7.35],.12);belka([DU+q*.42,GO+2.7,-6.95],[DU+q*.42,SZCZ-.12,-DV+.9],.14);
      daj('zelazo',walec(.03,.03,.34,7).rotateZ(PI/2),DU+q*.42,SZCZ-.28,-6.7)}
    for(const [v,y] of [[4.45,SZCZ-.2],[6.7,SZCZ-.1],[DV+.42,SZCZ+.05]])belka([DU-.62,y+.17,-v],[DU+.62,y+.17,-v],.13);belka([DU-1.12,GO+1.35,-6.45],[DU+1.12,GO+1.35,-6.45],.12);
    for(const q of [-1,1])lina([V(DU+q*.42,SZCZ-.08,-4.35),V(DU+q*.8,GO+2,-3.4),V(DU+q*1.1,1.5,-2.5)],.022,0xb99a68,6,.14);
    // kołowrót: stojaki i dźwignia; bęben i koła obracają się razem z liną
    for(const q of [-1,1]){belka([DU+q*.8,GO-.1,-4.95],[DU+q*.66,GO+1.05,-5.35],.13);belka([DU+q*.8,GO-.1,-5.75],[DU+q*.66,GO+1.05,-5.35],.13)}
    // odbojnice na dole i słup z dźwignią przy plaży
    for(const q of [-1,1])for(const e of [-1,1])daj('kora',walec(.10,.13,1.5,8),DU+q*(DA+.28),DD+.45,-(DV+e*(DB-.1)),r()*3,(r()-.5)*.05,0,0xa8937a);
    for(let i=0;i<5;i++)daj('drewno',D(2.4,.06,.19),DU+(r()-.5)*.06,DD-.06,-(DV+DB+.2+i*.215),(r()-.5)*.03,0,0,kol());
  });
  const przy=(u,v,r)=>{const p=p3(u,0,v);przeszkody.push({x:p.x,z:p.z,r})};przy(DU-1.35,5.2,.16);przy(DU+1.35,5.2,.16);przy(DU-1.35,7.7,.14);przy(DU+1.35,7.7,.14);for(const q of [-1,1])for(const e of [-1,1])przy(DU+q*(DA+.28),DV+e*(DB-.1),.14);przy(DU,5.35,.5);
  const ruch=(f,u,y,v)=>{const g=grupa(f);g.position.copy(p3(u,y,v));g.rotation.y=-kat;scena.add(g);return g};
  beben=ruch(()=>{daj('drewno',walec(.17,.17,1.2,14).rotateZ(PI/2),0,0,0,0,0,0,0x94785a);for(let i=0;i<13;i++)daj('lina',new THREE.TorusGeometry(.186,.018,5,16).rotateY(PI/2),-.30+i*.036,0,0);for(const q of [-1,1]){daj('drewno',walec(.27,.27,.05,18).rotateZ(PI/2),q*.5,0,0,0,0,0,0x84694c);for(let i=0;i<4;i++)daj('drewno',klocek(.045,1.05,.06),q*.86,0,0,0,i*PI/4,0,0xa58a66);daj('zelazo',walec(.03,.03,.4,7).rotateZ(PI/2),q*.74,0,0)}},DU,GO+1.02,5.35);
  const krazek=()=>{daj('drewno',walec(OBR,OBR,.07,20).rotateZ(PI/2),0,0,0,0,0,0,0x8a6c4c);daj('zelazo',new THREE.TorusGeometry(OBR,.022,6,24).rotateY(PI/2),-.03,0,0);daj('zelazo',new THREE.TorusGeometry(OBR,.022,6,24).rotateY(PI/2),.03,0,0);for(let i=0;i<3;i++)daj('zelazo',klocek(.078,OBR*1.8,.035),0,0,0,0,i*PI/3);daj('zelazo',walec(.025,.025,.9,7).rotateZ(PI/2),0,0,0)};
  kolo=[ruch(krazek,DU,SZCZ-.02,DV-OBR),ruch(krazek,DU,SZCZ-.10,6.0)];
  // platforma: deski na dwóch legarach, listwy na brzegach i cztery liny zebrane w pierścieniu
  winda.gr=ruch(()=>{for(let i=0;i<15;i++)daj('drewno',D(2*DA,.055,.19),(r()-.5)*.03,-.03+(r()-.5)*.008,-DB+.1+i*.2,(r()-.5)*.012,0,0,kol());for(const q of [-.95,0,.95])daj('drewno',klocek(.14,.15,2*DB),q,-.13,0,0,0,0,0x7a6450);
    for(const q of [-1,1]){daj('drewno',klocek(.09,.11,2*DB),q*(DA-.045),.05,0,0,0,0,0x8f7452);for(const e of [-1,1]){daj('zelazo',new THREE.TorusGeometry(.055,.013,6,14),q*(DA-.12),.10,e*(DB-.14));lina([V(q*(DA-.12),.13,e*(DB-.14)),V(q*.62,1.45,e*.72),V(0,2.62,0)],.020,0xc9ab78,6,.13)}}
    daj('zelazo',new THREE.TorusGeometry(.10,.024,7,18),0,2.68,0);daj('zelazo',new THREE.TorusGeometry(.055,.018,6,14,4.4),0,2.83,0,PI/2);
    // sznur, za który się ciągnie, i skrzynki, które zawsze ktoś zostawi
    lina([V(.52,1.9,-.86),V(.50,1.5,-.92),V(.51,1.16,-.90)],.013,0xe0c89a,5,.08);daj('lina',new THREE.SphereGeometry(.035,8,6),.51,1.13,-.90,0,0,0,0xb99a68);
    for(const [x,z,k,s] of [[-.72,.98,.1,1],[-.70,.40,-.07,.86]])w(macierz(x,0,z,k),()=>{for(const q of [-1,1]){daj('drewno',klocek(.62*s,.30,.025),0,.16,q*.21,0,0,0,0xc9a878);daj('drewno',klocek(.025,.30,.42),q*.30*s,.16,0,0,0,0,0xbd9a68)}daj('drewno',klocek(.6*s,.03,.4),0,.03,0,0,0,0,0xa88a5e);for(let i=0;i<9;i++)daj('gladki',new THREE.SphereGeometry(.062,9,7),(-.19+(i%3)*.19)*s,.25+(r()-.5)*.03,-.12+(i/3|0)*.12,0,0,0,s<1?0xe8d24a:0xee7a10)})},DU,GO,DV);
  winda.gr.traverse(m=>{m.frustumCulled=true});
  const pr=p3(DU,0,DV);winda.podl={x:pr.x,z:pr.z,a:DA,b:DB,c:cos(-kat),s:sin(-kat),get y(){return winda.y},winda:1};W.podlogi.push(winda.podl);
  // przeciwwaga: skrzynia kamieni po drugiej stronie liny
  przec=ruch(()=>{for(const q of [-1,1]){daj('drewno',klocek(.72,.7,.05),0,0,q*.25,0,0,0,0x8a6c4c);daj('drewno',klocek(.05,.7,.5),q*.34,0,0,0,0,0,0x84694c)}daj('drewno',klocek(.7,.05,.5),0,-.33,0,0,0,0,0x7a6045);for(let i=0;i<9;i++)daj('skala',new THREE.IcosahedronGeometry(.13+r()*.05,1).scale(1.1,.8,1),(-.2+(i%3)*.2),.30+r()*.1,-.14+(i/3|0)*.14,r()*6,0,0,0xcfc6b2);for(const q of [-1,1])lina([V(q*.32,.34,0),V(0,.95,0)],.018,0xc9ab78,5,.12)},DU+DA+.72,GO,DV-1.1);
  // liny o zmiennej długości: jednostkowe walce rozciągane w pionie
  const M=new THREE.MeshStandardMaterial({color:0xc2a472,roughness:.9}),pal=(u,v)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.028,.028,1,7).translate(0,-.5,0),M);m.position.copy(p3(u,SZCZ-.02,v));m.castShadow=true;scena.add(m);return m};
  linaG=pal(DU,DV);linaP=pal(DU+DA+.72,DV-1.1);
  const sta=(a,b,g=.028)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(g,g,a.distanceTo(b),7),M);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());m.castShadow=true;scena.add(m)};
  sta(p3(DU,SZCZ+OBR-.02,DV-OBR),p3(DU,SZCZ+OBR-.10,6.0));sta(p3(DU,SZCZ-.10,6.0-OBR),p3(DU,GO+1.2,5.35));sta(p3(DU,SZCZ+.24,DV-1.1),p3(DU+DA+.72,SZCZ+.02,DV-1.1));
  {const g=grupa(()=>daj('drewno',klocek(DA+1.1,.12,.12),0,0,0,0,0,0,0x94785a));g.position.copy(p3(DU+.85,SZCZ+.12,DV-1.1));g.rotation.y=-kat;scena.add(g)}
  // dźwignie: na górze, na dole
  for(const [u,v,y] of [[DU+1.95,6.5,GO],[DU+1.95,DV+DB+.75,DD-.1]]){w(UK,()=>{daj('drewno',klocek(.16,1.0,.16),u,y+.45,-v,.1,0,0,0x8a6c4c);daj('zelazo',walec(.07,.07,.05,12).rotateZ(PI/2),u-.1,y+.86,-v)});const g=ruch(()=>{daj('zelazo',klocek(.03,.72,.04),0,.34,0);daj('drewno',walec(.034,.03,.2,9),0,.72,0,0,0,0,0xb8382c)},u-.12,y+.86,v);g.rotation.order='YXZ';dzwignie.push({g,p:p3(u-.12,y+1.15,v),gora:y>0});przy(u,v,.14)}
  const c=(es,pl,u,y,v,R,dal=40)=>cele.push({es,pl,p:p3(u,y,v),r:R,q:p3(u,y,v),dal});
  c('la grúa','dźwig, żuraw',DU,SZCZ-.6,7.4,1.3,110);c('la polea','krążek, blok do liny',DU,SZCZ,DV-OBR,.28,24);c('el cabrestante','kołowrót',DU,GO+1.02,5.35,.5,20);c('la palanca','dźwignia',DU+1.83,GO+1.2,6.5,.3,14);c('la palanca','dźwignia',DU+1.83,DD+1.05,DV+DB+.75,.3,14);c('el gancho','hak',DU,GO+2.8,DV,.14,8);cele.at(-1).p=winda.hak=V();cele.at(-1).q=winda.hak;
  winda.ce=V();winda.pw=V();cele.push({es:'el montacargas',pl:'winda towarowa',p:winda.ce,r:1.4,q:winda.ce,dal:60},{es:'el contrapeso',pl:'przeciwwaga',p:winda.pw,r:.45,q:winda.pw,dal:30});
  winda.dzw=dzwignie;winda.sznur=V();ustaw();
}
function ustaw(){const y=winda.y=mix(DD,GO,winda.p),z=mix(GO-1.1,DD+.5,winda.p),d=(GO-y);winda.gr.position.y=y;przec.position.y=z;linaG.scale.y=max(.05,SZCZ-.02-(y+2.86));linaP.scale.y=max(.05,SZCZ-.02-(z+.95));beben.rotation.set(d/.19,-kat,0,'YXZ');kolo[0].rotation.set(-d/OBR,-kat,0,'YXZ');kolo[1].rotation.set(-d/OBR,-kat,0,'YXZ');
  winda.ce.copy(p3(DU,y+.2,DV));winda.pw.copy(p3(DU+DA+.72,z,DV-1.1));winda.hak.copy(p3(DU,y+2.8,DV));winda.sznur.copy(p3(DU+.51,y+1.25,DV+.9))}
/* ruch platformy; cel: 0 albo 1; od razu – przy wejściu do gry. Zwraca prędkość (0–1), żeby gra mogła skrzypieć */
export function tykWindy(dt,cel,odRazu){
  if(!winda.gr)return 0;if(odRazu){winda.p=cel;winda.v=0;ustaw()}
  const d=cel-winda.p;if(!d&&!winda.v)return 0;const H=GO-DD,vm=1.9/H,a=1.1/H,zast=winda.v*winda.v/(2*a),kier=Math.sign(d);
  winda.v=abs(d)<=zast+1e-4?max(.12/H,winda.v-a*dt):min(vm,winda.v+a*dt);const s=winda.v*dt;if(s>=abs(d)){winda.p=cel;winda.v=0}else winda.p+=kier*s;ustaw();
  for(const q of dzwignie)q.g.rotation.x=(cel?-1:1)*.5;return winda.v/vm}
export const naPlatformie=(x,z)=>{const p=winda.podl;if(!p)return false;const a=x-p.x,b=z-p.z;return abs(a*p.c-b*p.s)<DA&&abs(a*p.s+b*p.c)<DB};
/* droga pieszych ze wsi na plażę: środkiem biegów i spoczników */
export const SCHODY_PIESZO=(()=>{const l=[zUV(-(L+SP/2),5.6)];for(let i=0;i<NB;i++){const s=i%2?1:-1;l.push(zUV(s*(L+SP*.45),vB(i)+SZ/2-.06));l.push(zUV(-s*(L+SP*.45),vB(i)+SZ/2-.06))}l.push(zUV(-(L+SP/2),vB(NB)+.9));l.push(zUV(-(L+SP/2)-.5,vB(NB)+2.4));return l.map(([x,z])=>({x,z}))})();
export function port(){const r=rng(3107);schody(r);dzwig(r)}
