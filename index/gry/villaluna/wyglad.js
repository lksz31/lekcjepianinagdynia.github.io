/* Wygląd postaci osoby grającej: zwierzę, futro, budowa, ubranie. Każda osoba ustawia swoją postać, a reszta widzi ją taką samą.
   Ubrania są mierzone na bryle ciała, dlatego pasują na każde zwierzę i każdą budowę. */
import * as THREE from 'three';
export const WYB={la:['','manchas','rayas','calcetines','antifaz'],ub:['','camiseta','marinera','peto','vestido'],sz:['','panuelo','bufanda','lazo','collar'],na:['','sombrero','gorra','boina','gorro','flor'],ok:['','gafas','sol'],lu:['','mar','huerto','montana','cocina','musica','libros']};
export const ZAKR={wz:[.86,1.16],bu:[.82,1.26],gl:[.88,1.16],us:[.6,1.5],oc:[.8,1.35]};
const HEX=['f','b','o','lk','uk','sk','nk','mk'];
/* z sieci i z pamięci przyjmuję tylko znane pola w dozwolonych granicach */
export function czystyWyg(d){const o={};if(!d||typeof d!=='object')return o;for(const k in WYB)if(d[k]&&WYB[k].includes(d[k]))o[k]=d[k];for(const k in ZAKR){const n=+d[k];if(Number.isFinite(n)&&Math.abs(n-1)>.004)o[k]=Math.round(Math.max(ZAKR[k][0],Math.min(ZAKR[k][1],n))*100)/100}for(const k of HEX)if(Number.isInteger(d[k])&&d[k]>=0&&d[k]<=0xffffff)o[k]=d[k];return o}
/* które barwy wzoru są futrem, a które jaśniejszą częścią (brzuch, łapy, wnętrze uszu) */
const BARWY={C:{f:{0xbfe0c6:1},b:{0xd4ecd8:1,0xe9f3ea:.96}},G:{f:{0xf4f2ee:1},b:{0x2c2c31:1}},H:{f:{0xf6f4f2:1},b:{0xf29bb2:1,0xf9cfd6:1.05}},F:{f:{0xf9d75c:1},b:{0xf2a233:1}},A:{f:{0x7d9ce8:1,0x6c8bdd:.74},b:{0x92aef0:1}},D:{f:{0xee8e98:1,0xe37a87:.74},b:{0xf5a7ae:1}},E:{f:{0x9fafc4:1},b:{0xb9b2c2:1,0xf0a3a6:1}}};
export function barwy(zw,w){const m=new Map();for(const p of ['f','b'])if(w[p]!==undefined)for(const h in BARWY[zw]?.[p]||{})m.set(+h,new THREE.Color(w[p]).multiplyScalar(BARWY[zw][p][h]));return m.size?m:null}
export const SZYJA={C:.485,G:.485,H:.355,F:.50,A:.50,D:.54,E:.485};
const UCHO={C:{t:b=>!b.t&&b.c[1]>.86&&Math.abs(b.c[0])>.12,f:q=>q.a[1]>.87&&Math.abs(q.a[0])>.17,o:[.19,.85,-.01]},G:{t:b=>!b.t&&b.c[1]>.86&&Math.abs(b.c[0])>.12,f:()=>false,o:[.21,.86,-.02]},H:{t:b=>b.t&&b.a[1]>.6,f:q=>q.a[1]>.7,o:[.095,.67,-.02]},E:{t:b=>!b.t&&Math.abs(b.c[0])>.3&&b.r[2]<.06,f:q=>Math.abs(q.a[0])>.34,o:[.23,.73,-.02]}};
const kolec=(zw,b)=>!b.t&&b.c[0]===0&&b.c[2]<.03&&(zw==='A'&&b.k===.018||zw==='D'&&b.k===.02);
/* uszy, kolce albo czubek: zmienia bryłę, więc dzieje się przed zrobieniem siatki */
export function uszy(zw,w,wyg){const s=wyg.us??1,u=UCHO[zw];if(u&&s!==1){const g=(p)=>{const q=Math.sign(p[0])||1,o=[u.o[0]*q,u.o[1],u.o[2]];return p.map((v,i)=>o[i]+(v-o[i])*s)};
    for(const b of w.br)if(u.t(b)){if(b.t){b.a=g(b.a);b.b=g(b.b);b.r1*=Math.sqrt(s);b.r2*=Math.sqrt(s)}else{b.c=g(b.c);b.r=b.r.map(v=>v*s)}}for(const q of w.far)if(u.f(q)){q.a=g(q.a);q.b=g(q.b);q.r*=s}}
  else if(zw==='F'&&s>.7&&(!wyg.na||wyg.na==='flor')){for(const [x,y,z,r] of [[0,1.0,-.03,.045],[.03,1.02,-.07,.036],[-.03,1.015,-.075,.036]])w.jajo([x,y-(1-s)*.05,z],[r*.7*s,r*1.5*s,r*.8*s],0xf9d75c,{k:.03,rx:-.5})}
  else for(const b of w.br)if(kolec(zw,b))b.r=b.r.map((v,i)=>v*(i?s:Math.sqrt(s)))}
/* wzór futra, ubranie i dodatki; T: narzędzia rzeźbiarskie z postacie3d.js. Zwraca pole ubrania: dodatnie tam, gdzie jest materiał */
export function ubierz(zw,w,wyg,pole){
  const S=SZYJA[zw]||.5,q=S/.5,C=w.br.filter(b=>b.cz<0&&!kolec(zw,b)&&!(b.t?b.b[2]<-.2:b.c[2]<-.15&&b.r[0]<.12)),{sin,cos,max,PI,abs,min}=Math;
  const promien=(y,k)=>{let r=.6;const s=sin(k),c=cos(k);for(let i=0;i<70&&r>.03;i++){const d=pole(C,s*r,y,c*r);if(d<.0012)break;r-=max(.002,d*.8)}return r},pkt=(y,k,o=0)=>{const r=promien(y,k)+o;return[sin(k)*r,y,cos(k)*r]},V=p=>new THREE.Vector3(...p);
  const gora=(x,z)=>{let y=1.35;for(let i=0;i<80&&y>.4;i++){const d=pole(C,x,y,z);if(d<.0012)break;y-=max(.002,d*.8)}return y};
  const rura=(p,r,kol,zam=false,n=52)=>w.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(V),zam),n,r,8,zam),kol),pas=(y,r,kol,wy=.5,fala=0)=>rura([...Array(26).keys()].map(i=>{const k=i/26*2*PI;return pkt(y-fala*max(0,cos(k)),k,r*wy)}),r,kol,true,60);
  /* --- wzór futra --- */
  const lk=wyg.lk??0x5a4030,naSk=(y,k,r)=>w.farba(pkt(y,k),pkt(y,k),r,lk,.12);
  if(wyg.la==='manchas')for(const [y,k,r] of [[.80,.75,.10],[.70,-2.5,.12],[.34,-1.15,.10],[.24,2.2,.12],[.42,2.9,.09],[.86,-.9,.07],[.18,.6,.07]])naSk(y*(zw==='H'?.74:1),k,r);
  else if(wyg.la==='rayas'){for(const y of [.17,.27,.37,.62,.72,.82])for(const s of [1,-1]){const Y=y*(zw==='H'?.74:1),p=[.72,1.5,2.3,3.05].map((k,i)=>pkt(Y+(i-1)*.012,k*s));for(let i=0;i<3;i++)w.farba(p[i],p[i+1],.014+i*.004,lk,.2)}}
  else if(wyg.la==='calcetines'){w.farba([-.30,.02,.06],[.30,.02,.06],.105,lk,.06);for(const b of w.br)if(b.cz>1&&(b.ram===undefined||b.ram===2&&!b.t)){const p=b.t?b.b:[b.c[0],b.c[1]-b.r[1]*.7,b.c[2]];w.farba(p,p,(b.t?b.r2:max(b.r[0],b.r[2]))*1.45,lk,.1)}}
  else if(wyg.la==='antifaz')for(const o of w.oczy){const p=o.p,s=Math.sign(p[0]);w.farba(p,[p[0]+s*.07,p[1]-.012,p[2]-.06],o.r*(o.bialko?1.35:2.1),lk,.10)}
  /* --- ubranie --- */
  const uk=wyg.uk??0x2f6a9a,ja=new THREE.Color(uk),pasW=.33*q,karcz=S-.012,dol=wyg.ub==='vestido'?.24*q:.20*q;let pol=null;
  const tarcza=(y,k,r,g,kol,o=.012)=>{const p=pkt(y,k,o);w.geo(new THREE.CylinderGeometry(r,r,g,14).rotateX(PI/2).rotateY(k),kol,...p)};
  if(['camiseta','marinera','vestido'].includes(wyg.ub)){pol=(p,b,t)=>b.cz>1?b.ram!==undefined?(.46-(b.t&&b.ram<2?(b.ram+t)/2:1))*.26:b.t?(.60-t)*.2:(p[1]-b.c[1]):b.cz>=0?p[1]-dol:kolec(zw,b)||(b.t?b.b[2]<-.2:b.c[2]<-.15&&b.r[0]<.12)?-.05:min(karcz-p[1],p[1]-dol);
    if(wyg.ub!=='vestido')pas(dol+.004,.0075,ja.clone().multiplyScalar(.8),.2);else{const N=40,P=[],X=[];for(const [y,m,o] of [[.30*q,1,.012],[.23*q,1.10,.02],[.13*q,1.26,.03],[.11*q,1.27,.03]])for(let i=0;i<=N;i++){const k=i/N*2*PI,r=(promien(max(y,.24*q),k)+o)*m*(1+.035*sin(k*9)*(m-1)*4);P.push(sin(k)*r,y,cos(k)*r)}
      for(let j=0;j<3;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;X.push(a,c,b,b,c,d)}const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(P,3)).setAttribute('uv',new THREE.Float32BufferAttribute(new Array(P.length/3*2).fill(0),2));g.setIndex(X);g.computeVertexNormals();w.geo(g,uk);pas(.30*q,.011,ja.clone().multiplyScalar(.72),.6)}}
  else if(wyg.ub==='peto'){const sz=.115;pol=(p,b)=>b.cz>1?-.05:b.cz>=0?p[1]-.10:(b.t?b.b[2]<-.2:b.c[2]<-.15&&b.r[0]<.12)||kolec(zw,b)?-.05:max(pasW-p[1],p[2]>0?min(sz-abs(p[0]),karcz-.045-p[1]):-.05);
    const c=ja.clone().multiplyScalar(.82);pas(pasW,.007,c,.2);for(const s of [1,-1]){const k=s*.42;rura([pasW+.05,karcz-.07,karcz-.02,karcz+.01].map(y=>pkt(y,k,.010)),.013,uk,false,12);rura([pasW-.01,pasW+.05,karcz-.04,karcz+.01].map(y=>pkt(y,PI-s*.45,.010)),.013,uk,false,12);tarcza(karcz-.075,k,.017,.012,0xd9b25a,.016)}tarcza((pasW+karcz)/2-.02,0,.040,.008,c,.011)}
  /* --- szyja --- */
  const sk=wyg.sk??0xb5483a;
  if(wyg.sz==='panuelo'){pas(S,.021,sk,.35);const p=pkt(S-.055,0,.022);w.geo(new THREE.ConeGeometry(.085,.13,3),sk,p[0],p[1],p[2],PI,0,0)}
  else if(wyg.sz==='bufanda'){pas(S+.006,.040,sk,.35);pas(S-.028,.034,new THREE.Color(sk).multiplyScalar(.88),.4);rura([S-.02,S-.09,S-.17,S-.22].map((y,i)=>pkt(y,.42+i*.02,.026)),.034,sk,false,14);for(let i=0;i<4;i++){const p=pkt(S-.25,.36+i*.055,.026);w.geo(new THREE.CylinderGeometry(.006,.005,.05,5),sk,...p)}}
  else if(wyg.sz==='lazo'){pas(S,.010,sk,.4);const p=pkt(S-.005,0,.022);for(const s of [1,-1])w.geo(new THREE.SphereGeometry(1,12,9).scale(.050,.036,.022),sk,p[0]+s*.048,p[1],p[2],0,0,s*.35);w.geo(new THREE.SphereGeometry(.019,10,8),new THREE.Color(sk).multiplyScalar(.8),p[0],p[1],p[2]+.012)}
  else if(wyg.sz==='collar')for(let i=0;i<17;i++){const k=(i/16-.5)*3.6,p=pkt(S-.012*(1+cos(k)),k,.012);w.geo(new THREE.SphereGeometry(.020,9,7),wyg.sk??0xfff4e8,...p)}
  /* --- głowa --- */
  const nk=wyg.nk??0xb5483a,Z=zw==='A'?-.05:-.02,Y=max(gora(0,Z),gora(.07,Z)-.01,gora(-.07,Z)-.01),R=promien(Y-.10,PI/2),cie=new THREE.Color(nk).multiplyScalar(.78);
  if(wyg.na==='sombrero'){w.geo(new THREE.CylinderGeometry(R*1.42,R*1.50,.020,34),0xe6c778,0,Y-.035,Z,-.08).geo(new THREE.CylinderGeometry(R*.66,R*.82,.13,26),0xe6c778,0,Y+.03,Z-.005,-.08).geo(new THREE.TorusGeometry(R*.81,.015,7,30).rotateX(PI/2),nk,0,Y-.012,Z,-.08)}
  else if(wyg.na==='gorra'){w.geo(new THREE.SphereGeometry(1,24,12,0,6.283,0,PI/2).scale(R*.96,.12,R*1.0),nk,0,Y-.055,Z,-.05).geo(new THREE.CylinderGeometry(R*.86,R*.86,.018,28,1,false,-1.0,2.0).scale(1,1,1.25),cie,0,Y-.062,Z+R*.52,.24).geo(new THREE.SphereGeometry(.016,8,6),cie,0,Y+.066,Z)}
  else if(wyg.na==='boina'){w.geo(new THREE.SphereGeometry(1,26,14).scale(R*1.12,.055,R*1.08),nk,.025,Y+.004,Z-.02,-.10,0,-.16).geo(new THREE.CylinderGeometry(R*.72,R*.76,.05,24),cie,0,Y-.035,Z).geo(new THREE.CylinderGeometry(.007,.009,.05,6),cie,.035,Y+.07,Z-.02,0,0,-.2)}
  else if(wyg.na==='gorro'){w.geo(new THREE.SphereGeometry(1,24,14,0,6.283,0,PI/2).scale(R*.92,.17,R*.94),nk,0,Y-.055,Z).geo(new THREE.TorusGeometry(R*.88,.028,9,30).rotateX(PI/2),cie,0,Y-.050,Z).geo(new THREE.IcosahedronGeometry(.044,2),0xf6efe2,0,Y+.135,Z)}
  else if(wyg.na==='flor'){const k=zw==='E'?.55:.95,p=pkt(Y-.085,k,.012),n=V([sin(k),.45,cos(k)]).normalize(),m=new THREE.Quaternion().setFromUnitVectors(V([0,0,1]),n);for(let i=0;i<6;i++){const v=V([cos(i*PI/3)*.036,sin(i*PI/3)*.036,0]).applyQuaternion(m);w.geo(new THREE.SphereGeometry(.026,10,8),nk,p[0]+v.x,p[1]+v.y,p[2]+v.z)}w.geo(new THREE.SphereGeometry(.021,10,8),0xf2c53d,p[0]+n.x*.014,p[1]+n.y*.014,p[2]+n.z*.014)}
  /* --- okulary: oprawka wokół prawdziwych oczu --- */
  if(wyg.ok){const s=[];for(const o of w.oczy){const n=V([o.n[0]*.55,0,1]).normalize(),k=Math.atan2(n.x,n.z),r=o.r*(o.bialko?1.25:2.05),z=o.r*(o.bialko?1.05:.75),p=[o.p[0]+n.x*z,o.p[1],o.p[2]+n.z*z+.008];s.push([p,r]);w.geo(new THREE.TorusGeometry(r,.0085,8,28),wyg.ok==='sol'?0x25211f:0xb98a3a,...p,0,k);if(wyg.ok==='sol')w.geo(new THREE.CylinderGeometry(r,r,.008,26).rotateX(PI/2),0x1d2a30,...p,0,k)}
    if(s.length===2){const [a,b]=s.sort((x,y)=>x[0][0]-y[0][0]),l=[a[0][0]+a[1],a[0][1]+.008,a[0][2]+.004],r=[b[0][0]-b[1],b[0][1]+.008,b[0][2]+.004];if(r[0]>l[0])rura([l,[0,l[1]+.010,max(l[2],r[2])+.012],r],.0065,wyg.ok==='sol'?0x25211f:0xb98a3a,false,8)}}
  return{pole:pol,kol:ja,kol2:new THREE.Color(wyg.ub==='marinera'?0xf4efe2:uk),pas:wyg.ub==='marinera'?1:0,gdzie:[dol,karcz]};
}
/* kolory do wyboru; nazwy po hiszpańsku, bo to pierwsze słowa, których się tu uczymy */
export const FUTRA=[['marrón','brązowy',0x8a5f3c],['canela','cynamonowy',0xb98350],['crema','kremowy',0xe2cda6],['blanco','biały',0xf0ebe0],['gris','szary',0x8d9095],['negro','czarny',0x37353c],['rojizo','rudy',0xb7562c],['dorado','złoty',0xdca640],['verde','zielony',0x6b8f5a],['azul','niebieski',0x5b81ad],['rosa','różowy',0xd6929c],['lila','liliowy',0x9682b4]];
export const MATERIALY=[['rojo','czerwony',0xb23a2e],['naranja','pomarańczowy',0xd97a2b],['amarillo','żółty',0xe3b23c],['verde','zielony',0x4f7f4a],['turquesa','turkusowy',0x2f8f8f],['azul','niebieski',0x2f5f9a],['violeta','fioletowy',0x6f4f8f],['rosa','różowy',0xd4798c],['blanco','biały',0xefe9dc],['negro','czarny',0x2f2e35]];
export const OCZY=[['marrones','brązowe',0x6b4324],['miel','miodowe',0xb98f34],['verdes','zielone',0x5f8a45],['azules','niebieskie',0x4a7fb0],['grises','szare',0x7a8288],['negros','czarne',0x241d1a]];
export const futroZ=(zw,wyg,dom)=>wyg?.f!==undefined?wyg.f:dom;
