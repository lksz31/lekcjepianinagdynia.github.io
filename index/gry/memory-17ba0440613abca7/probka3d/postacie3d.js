/* Postacie ze Squishy wyrzeźbione w 3D: miękko sklejone bryły (pole odległości) zamienione na jedną gładką siatkę.
   Przód patrzy w +z, stopy stoją na y = 0, wysokość to około 1. Farba (paski, uśmiech, łaty) liczy się w shaderze, więc jest ostra. */
import * as THREE from 'three';
const {hypot,sin,cos,max,min,abs,PI,exp,sqrt}=Math,kl=(x,a=0,b=1)=>max(a,min(b,x)),K=h=>new THREE.Color(h);
const rng=z=>()=>{z=z+0x6D2B79F5|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

function warsztat(){
  const br=[],far=[],dod=[],oczy=[],os=[null,null,null,null];
  const w={br,far,dod,oczy,os,
    // jajo: środek, promienie, kolor; k – jak miękko się skleja, cz – numer ruchomej części 0–3, rx/rz – pochylenie
    jajo(c,r,kol,o={}){const k=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0)).transpose().elements;br.push({t:0,c,r,kol:K(kol),k:o.k??.05,cz:o.cz??-1,m:o.rx||o.ry||o.rz?k:null});return w},
    // kiełbaska: od punktu do punktu, z promieniem na obu końcach
    kij(a,b,r1,r2,kol,o={}){br.push({t:1,a,b,r1,r2,kol:K(kol),k:o.k??.05,cz:o.cz??-1});return w},
    para(f){f(1);f(-1);return w},
    farba(a,b,r,kol,m=.15){far.push({a,b,r,kol:K(kol),m});return w},
    // pasek przyklejony do powierzchni między dwoma punktami
    pas(a,b,r,kol){const q=[0,.5,1].map(t=>{let p=[0,1,2].map(i=>a[i]+(b[i]-a[i])*t);for(let i=0;i<6;i++){const d=pole(br,...p),N=norm(br,...p);p=p.map((c,j)=>c-N[j]*d)}return p});w.farba(q[0],q[1],r*.8,kol,.2).farba(q[1],q[2],r,kol,.2);return w},
    // farba na powierzchni od przodu: punkty podane jako [x, y]
    kreska(p,r,kol){const q=p.map(([x,y])=>w.naPrzod(x,y));for(let i=0;i<q.length-1;i++)w.farba(q[i],q[i+1],r,kol,.3);return w},
    naPrzod(x,y,z=1.1){for(let i=0;i<90&&z>-1;i++){const d=pole(br,x,y,z);if(d<.0008)break;z-=max(.0015,d*.75)}return[x,y,z]},
    oko(x,y,r,o={}){const p=w.naPrzod(x,y),e=.004,n=norm(br,...p,e);oczy.push({p,n,r,...o});return w},
    geo(g,kol,x=0,y=0,z=0,rx=0,ry=0,rz=0){g=g.index?g.toNonIndexed():g;g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(1,1,1)));dod.push([g,K(kol)]);return w}};
  return w;
}
function odl(b,x,y,z){
  if(b.t){const {a,b:c}=b,ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],t=kl((px*ux+py*uy+pz*uz)/(ux*ux+uy*uy+uz*uz));return hypot(px-ux*t,py-uy*t,pz-uz*t)-(b.r1+(b.r2-b.r1)*t)}
  let px=x-b.c[0],py=y-b.c[1],pz=z-b.c[2];if(b.m){const m=b.m;[px,py,pz]=[m[0]*px+m[4]*py+m[8]*pz,m[1]*px+m[5]*py+m[9]*pz,m[2]*px+m[6]*py+m[10]*pz]}
  const [a,c,d]=b.r,k0=hypot(px/a,py/c,pz/d),k1=hypot(px/a/a,py/c/c,pz/d/d);return k1<1e-6?-min(a,c,d):k0*(k0-1)/k1;
}
function pole(br,x,y,z){let d=9;for(const b of br){const e=odl(b,x,y,z),h=max(b.k-abs(d-e),0)/b.k;d=min(d,e)-h*h*b.k*.25}return d}
function norm(br,x,y,z,e=.004){const a=pole(br,x+e,y,z)-pole(br,x-e,y,z),b=pole(br,x,y+e,z)-pole(br,x,y-e,z),c=pole(br,x,y,z+e)-pole(br,x,y,z-e),l=hypot(a,b,c)||1;return[a/l,b/l,c/l]}

/* siatka z pola: jeden wierzchołek na komórkę przeciętą powierzchnią, dosunięty dokładnie do niej */
function siatka(br,s){
  const lo=[9,9,9],hi=[-9,-9,-9];for(const b of br){const p=b.t?[[b.a,b.r1],[b.b,b.r2]]:[[b.c,b.m?max(...b.r):b.r]];for(const [c,r] of p)for(let i=0;i<3;i++){const R=r[i]??r;lo[i]=min(lo[i],c[i]-R);hi[i]=max(hi[i],c[i]+R)}}
  const n=[0,1,2].map(i=>{lo[i]-=s*2;return Math.ceil((hi[i]+s*2-lo[i])/s)+1}),[A,B,C]=n,F=new Float32Array(A*B*C),I=(i,j,k)=>(k*B+j)*A+i;
  for(let k=0;k<C;k++)for(let j=0;j<B;j++)for(let i=0;i<A;){const d=pole(br,lo[0]+i*s,lo[1]+j*s,lo[2]+k*s);F[I(i,j,k)]=d;let q=1;const skok=(d/s*.5|0)-1;while(skok>0&&q<=skok&&i+q<A){F[I(i+q,j,k)]=d;q++}i+=q} // daleko od powierzchni można przeskoczyć kilka pól
  const id=new Int32Array(A*B*C).fill(-1),P=[],E=[];for(let a=0;a<8;a++)for(let b=0;b<3;b++)if(!(a>>b&1))E.push([a,a|1<<b]);
  for(let k=0;k<C-1;k++)for(let j=0;j<B-1;j++)for(let i=0;i<A-1;i++){let m=0;const v=[];for(let a=0;a<8;a++){v[a]=F[I(i+(a&1),j+(a>>1&1),k+(a>>2&1))];if(v[a]<0)m|=1<<a}if(!m||m===255)continue;
    let x=0,y=0,z=0,q=0;for(const [a,b] of E)if(v[a]<0!==v[b]<0){const t=v[a]/(v[a]-v[b]);x+=(a&1)+((b&1)-(a&1))*t;y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;z+=(a>>2&1)+((b>>2&1)-(a>>2&1))*t;q++}
    let p=[lo[0]+(i+x/q)*s,lo[1]+(j+y/q)*s,lo[2]+(k+z/q)*s];for(let u=0;u<2;u++){const d=kl(pole(br,...p),-s*.5,s*.5),N=norm(br,...p);p=p.map((c,h)=>c-N[h]*d)}id[I(i,j,k)]=P.length/3;P.push(...p)}
  const X=[],N=new Float32Array(P.length);for(let i=0;i<P.length;i+=3)N.set(norm(br,P[i],P[i+1],P[i+2],.006),i);
  const tr=(a,b,c)=>{const u=[0,1,2].map(i=>P[b*3+i]-P[a*3+i]),v=[0,1,2].map(i=>P[c*3+i]-P[a*3+i]),g=(u[1]*v[2]-u[2]*v[1])*(N[a*3]+N[b*3]+N[c*3])+(u[2]*v[0]-u[0]*v[2])*(N[a*3+1]+N[b*3+1]+N[c*3+1])+(u[0]*v[1]-u[1]*v[0])*(N[a*3+2]+N[b*3+2]+N[c*3+2]);g>0?X.push(a,b,c):X.push(a,c,b)};
  for(let k=1;k<C-1;k++)for(let j=1;j<B-1;j++)for(let i=1;i<A-1;i++){const m=F[I(i,j,k)]<0;for(const [e,q] of [[I(i+1,j,k),[[0,0,0],[0,-1,0],[0,-1,-1],[0,0,-1]]],[I(i,j+1,k),[[0,0,0],[-1,0,0],[-1,0,-1],[0,0,-1]]],[I(i,j,k+1),[[0,0,0],[-1,0,0],[-1,-1,0],[0,-1,0]]]])if(F[e]<0!==m){const [a,b,c,d]=q.map(o=>id[I(i+o[0],j+o[1],k+o[2])]);if(a<0||b<0||c<0||d<0)continue;tr(a,b,c);tr(a,c,d)}}
  return{P,N,X};
}
/* wzory postaci */
const R=rng(77),czern=0x1c1a1d;
const usmiech=(w,y,s,r=.0065,kol=0x3a2a2a,x0=0)=>w.kreska([-1,-.6,-.2,.2,.6,1].map(t=>[x0+t*s,y+t*t*s*.55]),r,kol);
const pyszczek=(w,y,s,r=.0065,kol=0x3a2526)=>w.kreska([[-1,.45],[-.8,.05],[-.45,-.08],[-.12,.12],[0,.42],[.12,.12],[.45,-.08],[.8,.05],[1,.45]].map(([a,b])=>[a*s,y+b*s]),r,kol);
function kulki(w,c,r,ile,wiel,kol,warunek){const g=PI*(3-sqrt(5));for(let i=0;i<ile;i++){const y=1-(i+.5)/ile*2,q=sqrt(1-y*y),a=i*g,n=[cos(a)*q,y,sin(a)*q];if(warunek&&!warunek(n))continue;w.geo(new THREE.SphereGeometry(wiel*(.85+R()*.35),9,7),typeof kol==='function'?kol():kol,c[0]+n[0]*r[0],c[1]+n[1]*r[1],c[2]+n[2]*r[2])}}
const WZORY={
 C(w){const k=0xbfe0c6,j=0xd4ecd8;w.jajo([0,.30,-.01],[.335,.29,.285],k,{k:.03}).jajo([0,.69,0],[.315,.255,.275],k,{k:.045}).jajo([0,.62,.06],[.31,.17,.22],k,{k:.10}).para(s=>w.jajo([s*.215,.915,-.01],[.105,.105,.058],0xe9f3ea,{k:.03,rz:-s*.3}).farba([s*.215,.905,.06],[s*.222,.925,.06],.060,0xf2a0b2).kij([s*.265,.43,.10],[s*.165,.37,.265],.075,.058,k,{k:.035,cz:s>0?2:3}).jajo([s*.165,.045,.12],[.095,.055,.125],j,{k:.03,cz:s>0?0:1}))
  .jajo([0,.645,.262],[.085,.058,.05],j,{k:.05}).jajo([0,.682,.318],[.034,.024,.02],czern,{k:.004}).oko(.155,.715,.031).oko(-.155,.715,.031);pyszczek(w,.632,.040,.0055);w.jajo([0,.16,-.29],[.06,.06,.05],j,{k:.04})},
 G(w){const b=0xf4f2ee,c=0x2c2c31;w.jajo([0,.33,0],[.30,.25,.255],b,{k:.03}).jajo([0,.70,0],[.32,.255,.275],b,{k:.045}).jajo([0,.63,.05],[.31,.165,.22],b,{k:.09}).para(s=>w.jajo([s*.235,.915,-.02],[.095,.095,.06],c,{k:.02}).kij([s*.265,.45,.02],[s*.325,.24,.07],.085,.082,c,{k:.02,cz:s>0?2:3}).kij([s*.145,.18,.01],[s*.15,.075,.04],.125,.105,c,{k:.02,cz:s>0?0:1}).jajo([s*.15,.05,.10],[.095,.05,.10],c,{k:.03,cz:s>0?0:1}).farba([s*.118,.735,.24],[s*.165,.672,.24],.068,c,.10))
  .jajo([0,.655,.262],[.075,.05,.04],b,{k:.05}).jajo([0,.678,.306],[.030,.020,.018],czern,{k:.004}).oko(.140,.710,.030).oko(-.140,.710,.030);pyszczek(w,.625,.042,.006)},
 H(w){const b=0xf6f4f2,r=0xf29bb2;w.jajo([0,.24,0],[.215,.19,.185],b,{k:.03}).jajo([0,.52,0],[.25,.205,.215],b,{k:.045}).jajo([0,.47,.03],[.245,.14,.185],b,{k:.08}).para(s=>w.kij([s*.095,.68,-.02],[s*.135,.92,-.03],.062,.070,b,{k:.03}).farba([s*.103,.73,.05],[s*.132,.905,.05],.036,r,.2).kij([s*.185,.31,.03],[s*.235,.18,.07],.060,.056,b,{k:.03,cz:s>0?2:3}).kij([s*.10,.11,.01],[s*.105,.055,.04],.082,.066,b,{k:.03,cz:s>0?0:1}).jajo([s*.105,.04,.09],[.07,.042,.085],b,{k:.03,cz:s>0?0:1}).farba([s*.155,.452,.2],[s*.155,.452,.2],.034,0xf9cfd6,.6))
  .jajo([0,.17,-.20],[.065,.065,.055],b,{k:.03}).jajo([0,.500,.212],[.022,.015,.014],r,{k:.004}).oko(.112,.522,.027).oko(-.112,.522,.027);pyszczek(w,.468,.032,.0055,0x7a4a50)},
 F(w){const k=0xf9d75c,p=0xf2a233,d=0xe2503f;w.jajo([0,.33,-.01],[.315,.27,.28],k,{k:.03}).jajo([0,.73,0],[.30,.265,.275],k,{k:.05}).jajo([0,.65,.03],[.30,.16,.24],k,{k:.09}).para(s=>w.jajo([s*.315,.36,-.01],[.075,.155,.12],k,{k:.035,rz:s*.38,cz:s>0?2:3}).kij([s*.12,.10,.01],[s*.125,.05,.03],.055,.05,p,{k:.02,cz:s>0?0:1}).jajo([s*.13,.030,.10],[.095,.032,.12],p,{k:.02,cz:s>0?0:1}))
  .jajo([0,.678,.300],[.120,.034,.095],d,{k:.012}).jajo([0,.642,.285],[.095,.026,.075],0xc93f33,{k:.006}).jajo([0,.70,.27],[.05,.045,.05],d,{k:.03}).jajo([0,.36,-.30],[.09,.07,.09],k,{k:.06,rx:.6}).oko(.165,.765,.031).oko(-.165,.765,.031)},
 A(w){const k=0x7d9ce8,j=0x92aef0;w.jajo([0,.33,0],[.215,.235,.20],k,{k:.03}).jajo([0,.71,-.02],[.225,.195,.205],k,{k:.045}).jajo([0,.645,.215],[.175,.088,.215],k,{k:.06}).para(s=>w.jajo([s*.075,.715,.385],[.045,.036,.045],k,{k:.03}).farba([s*.080,.735,.425],[s*.080,.735,.425],.014,0x4c68b4,.3).jajo([s*.095,.875,.085],[.078,.088,.07],k,{k:.03}).kij([s*.185,.46,.03],[s*.235,.29,.12],.062,.052,k,{k:.03,cz:s>0?2:3}).kij([s*.125,.16,0],[s*.13,.07,.03],.095,.082,k,{k:.03,cz:s>0?0:1}).jajo([s*.13,.042,.10],[.085,.045,.11],j,{k:.03,cz:s>0?0:1}).oko(s*.098,.892,.064,{bialko:1}))
  .kij([0,.17,-.12],[0,.13,-.36],.135,.085,k,{k:.06}).kij([0,.13,-.36],[0,.25,-.53],.085,.018,k,{k:.05});for(const [y,z,r] of [[.93,-.06,.036],[.88,-.16,.04],[.79,-.215,.042],[.67,-.215,.04],[.54,-.185,.036],[.42,-.215,.042],[.30,-.235,.045],[.265,-.33,.042],[.25,-.42,.034]])w.jajo([0,y,z],[r*.55,r,r],0x6c8bdd,{k:.018});
  w.kreska([[-.165,.665],[-.12,.622],[-.05,.600],[.05,.600],[.12,.622],[.165,.665]],.0065,0x41579c)},
 D(w){const k=0xee8e98,j=0xf5a7ae;w.jajo([0,.33,-.01],[.235,.26,.225],k,{k:.03}).kij([0,.42,-.01],[0,.66,0],.20,.165,k,{k:.09}).jajo([0,.77,.015],[.205,.175,.195],k,{k:.05}).jajo([0,.715,.15],[.165,.108,.135],k,{k:.07}).para(s=>w.farba([s*.052,.765,.275],[s*.052,.765,.275],.010,0xb85a68,.3).kij([s*.165,.47,.10],[s*.115,.40,.235],.058,.044,k,{k:.03,cz:s>0?2:3}).kij([s*.15,.20,.01],[s*.155,.08,.04],.115,.09,k,{k:.03,cz:s>0?0:1}).jajo([s*.155,.045,.115],[.088,.048,.11],j,{k:.03,cz:s>0?0:1}).oko(s*.135,.805,.029))
  .kij([0,.17,-.14],[0,.11,-.36],.13,.075,k,{k:.07}).kij([0,.11,-.36],[0,.17,-.52],.075,.018,k,{k:.05});for(const [y,z,r] of [[.945,-.02,.036],[.905,-.12,.038],[.82,-.185,.038],[.71,-.19,.036],[.60,-.205,.036],[.48,-.23,.036],[.36,-.245,.036]])w.jajo([0,y,z],[r*.6,r,r],0xe37a87,{k:.02});usmiech(w,.672,.105,.0065,0xa84a58)},
 E(w){const k=0x9fafc4,r=0xf0a3a6;w.jajo([0,.30,0],[.235,.21,.20],k,{k:.03}).jajo([0,.72,0],[.265,.245,.245],k,{k:.045}).jajo([0,.65,.04],[.25,.15,.20],k,{k:.08}).para(s=>w.jajo([s*.345,.735,-.05],[.175,.205,.042],k,{k:.045,ry:-s*.35,rz:-s*.12}).farba([s*.36,.70,.02],[s*.385,.78,.02],.085,0xb9b2c2,.5).kij([s*.20,.41,.03],[s*.285,.25,.07],.066,.062,k,{k:.03,cz:s>0?2:3}).kij([s*.12,.15,0],[s*.125,.075,.02],.10,.088,k,{k:.03,cz:s>0?0:1}).jajo([s*.125,.04,.07],[.085,.042,.085],k,{k:.03,cz:s>0?0:1}).oko(s*.135,.745,.031).kreska([[s*.10,.830],[s*.135,.845],[s*.17,.832]],.006,0x5a6a80))
  .kij([0,.690,.22],[0,.625,.345],.078,.062,k,{k:.05}).kij([0,.625,.345],[0,.655,.445],.062,.052,k,{k:.03}).kij([0,.655,.445],[0,.735,.475],.052,.050,k,{k:.02}).farba([0,.795,.482],[0,.795,.482],.034,r,.2).kij([0,.25,-.20],[0,.16,-.25],.016,.022,k,{k:.02});usmiech(w,.585,.06,.006,0x55647a)},
 tymek(w){const k=0xf8b72e,c=0x3d2a1c;w.jajo([0,.255,-.05],[.255,.25,.235],k,{k:.03}).jajo([0,.695,.01],[.325,.245,.265],k,{k:.045}).jajo([0,.64,.05],[.32,.17,.225],k,{k:.08}).para(s=>w.jajo([s*.245,.915,-.01],[.095,.095,.058],k,{k:.03,rz:-s*.3}).farba([s*.248,.905,.06],[s*.252,.925,.06],.050,0xffd98a,.3).kij([s*.105,.33,.13],[s*.115,.07,.185],.082,.070,k,{k:.03,cz:s>0?2:3}).jajo([s*.118,.042,.225],[.075,.044,.08],k,{k:.02,cz:s>0?2:3}).jajo([s*.215,.13,0],[.115,.13,.165],k,{k:.03,cz:s>0?0:1}).jajo([s*.235,.042,.13],[.075,.042,.095],k,{k:.03,cz:s>0?0:1}).oko(s*.150,.710,.033)
   )
  .jajo([0,.655,.262],[.075,.05,.045],0xffd070,{k:.05}).jajo([0,.682,.312],[.034,.024,.02],c,{k:.004})
  .kij([.10,.09,-.25],[.27,.15,-.29],.045,.045,k,{k:.03}).kij([.27,.15,-.29],[.335,.31,-.27],.045,.045,k,{k:.02}).kij([.335,.31,-.27],[.30,.40,-.25],.045,.040,c,{k:.02}).farba([.25,.21,-.28],[.38,.17,-.28],.018,c).farba([.27,.29,-.27],[.40,.26,-.27],.018,c);w.para(s=>w.pas([s*.36,.745,.10],[s*.265,.728,.23],.020,c).pas([s*.37,.685,.09],[s*.275,.680,.22],.020,c).pas([s*.36,.625,.09],[s*.265,.635,.215],.020,c).pas([s*.20,.265,.18],[s*.115,.235,.27],.020,c).pas([s*.20,.19,.18],[s*.125,.165,.28],.020,c).pas([s*.30,.36,-.10],[s*.24,.33,.10],.020,c).pas([s*.32,.27,-.12],[s*.26,.25,.08],.020,c)).pas([0,.945,.16],[0,.835,.25],.019,c).pas([-.075,.935,.15],[.075,.935,.15],.019,c).pas([-.06,.885,.215],[.06,.885,.215],.019,c);pyszczek(w,.630,.05,.0065);for(const [z,y] of [[-.20,.42],[-.26,.33],[-.285,.24]])w.pas([-.17,y-.03,z],[.17,y-.03,z],.018,c)},
 jurek(w){const k=0xf7e08a,z=0xe3bb3c;w.jajo([0,.42,-.02],[.355,.355,.36],k,{k:.03}).jajo([0,.37,.21],[.275,.255,.215],k,{k:.10}).jajo([0,.375,.43],[.075,.065,.07],k,{k:.08}).jajo([0,.395,.505],[.036,.032,.03],0xf0cb62,{k:.01}).para(s=>w.jajo([s*.205,.625,.225],[.068,.068,.042],k,{k:.02}).farba([s*.207,.618,.28],[s*.207,.618,.28],.040,0xe9c65c,.3).kij([s*.18,.13,.20],[s*.185,.05,.22],.07,.062,k,{k:.03,cz:s>0?2:3}).kij([s*.18,.13,-.18],[s*.185,.05,-.17],.07,.062,k,{k:.03,cz:s>0?1:0}).oko(s*.150,.435,.034));usmiech(w,.305,.055,.006,0x8a6a2a);
  const g=PI*(3-sqrt(5));for(let i=0;i<330;i++){const y=1-(i+.5)/330*2,q=sqrt(1-y*y),a=i*g,n=new THREE.Vector3(cos(a)*q,y,sin(a)*q);if(n.y<-.55||n.z>.30+.18*n.y&&n.y<.93||n.z>.55)continue;const luska=new THREE.SphereGeometry(1,8,6);luska.scale(.052,.030,.075);luska.translate(0,0,.035);
   const os=n.clone().multiplyScalar(.45).add(new THREE.Vector3(0,-.25,-.85)).normalize(),x=new THREE.Vector3().crossVectors(n,os).normalize(),zz=os,yy=new THREE.Vector3().crossVectors(zz,x);luska.applyMatrix4(new THREE.Matrix4().makeBasis(x,yy,zz).setPosition(n.x*.362,.42+n.y*.362,-.02+n.z*.367));w.geo(luska,K(z).multiplyScalar(.90+R()*.22))}},
 bebniak(w){const k=0xaaa69c,j=0xb9b5aa;w.jajo([0,.40,0],[.345,.335,.285],k,{k:.04}).jajo([0,.62,0],[.285,.275,.25],k,{k:.12}).para(s=>w.kij([s*.30,.44,.06],[s*.165,.36,.30],.078,.060,j,{k:.04,cz:s>0?2:3}).kij([s*.155,.12,0],[s*.16,.06,.03],.11,.092,k,{k:.03,cz:s>0?0:1}).jajo([s*.16,.045,.09],[.09,.045,.09],j,{k:.03,cz:s>0?0:1}).oko(s*.125,.655,.046));usmiech(w,.595,.05,.007,0x35312c);
  kulki(w,[0,.50,-.03],[.335,.40,.265],620,.034,()=>K(0x86a55a).multiplyScalar(.72+R()*.55),n=>n.z<-.05&&n.y>-.72||n.z<.12&&n.y>.80);
  w.geo(new THREE.CylinderGeometry(.115,.105,.15,26),0xb77f62,0,.335,.375,.12).geo(new THREE.CylinderGeometry(.118,.118,.012,26),0xf3e6cc,0,.413,.384,.12);for(const [y,z,r] of [[.405,.383,.117],[.262,.366,.110]])w.geo(new THREE.TorusGeometry(r,.013,8,30),0xe2c49c,0,y,z,PI/2+.12);for(let i=0;i<14;i++){const a=i/14*2*PI,b=(i+.5)/14*2*PI;for(const c of [a,a+2*PI/14]){const p=new THREE.Vector3(cos(c)*.117,.068,sin(c)*.117),q=new THREE.Vector3(cos(b)*.108,-.068,sin(b)*.108),d=q.clone().sub(p),l=new THREE.CylinderGeometry(.004,.004,d.length(),5);l.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));l.translate((p.x+q.x)/2,0,(p.z+q.z)/2);w.geo(l,0xf0e2c8,0,.335,.375,.12)}}},
 owca(w){const c=0x3b3431,b=0xe9e1d0;w.kij([0,.56,-.28],[0,.57,.20],.225,.215,b,{k:.05}).kij([0,.66,.28],[0,.82,.40],.13,.095,b,{k:.08}).jajo([0,.84,.46],[.082,.098,.115],c,{k:.03}).jajo([0,.80,.555],[.058,.056,.065],c,{k:.05}).para(s=>w.jajo([s*.125,.845,.41],[.075,.030,.040],c,{k:.02,rz:-s*.35}).kij([s*.115,.36,.19],[s*.115,.045,.20],.050,.034,c,{k:.02,cz:s>0?2:3}).kij([s*.115,.36,-.27],[s*.115,.045,-.29],.054,.034,c,{k:.02,cz:s>0?1:0}).oko(s*.052,.870,.019,{bok:s}));
  kulki(w,[0,.565,-.04],[.215,.20,.42],330,.052,()=>K(b).multiplyScalar(.88+R()*.2),n=>!(n.z>.8&&n.y>.1));kulki(w,[0,.73,.33],[.105,.13,.11],70,.040,()=>K(b).multiplyScalar(.88+R()*.2),n=>n.z<.45);kulki(w,[0,.94,.42],[.065,.035,.07],26,.034,()=>K(b).multiplyScalar(.92+R()*.18));w.jajo([0,.55,-.51],[.05,.10,.05],b,{k:.03})},
 krowa(w){const k=0xa4552f,b=0xf3e9dc,r=0xe8b3a2;w.kij([0,.60,-.40],[0,.62,.22],.205,.200,k,{k:.05}).jajo([0,.70,-.44],[.17,.11,.13],k,{k:.08}).kij([0,.68,.30],[0,.82,.50],.135,.095,k,{k:.08}).jajo([0,.85,.565],[.098,.105,.115],k,{k:.05}).kij([0,.83,.60],[0,.765,.715],.078,.070,b,{k:.04}).jajo([0,.755,.745],[.074,.052,.045],r,{k:.02}).para(s=>w.farba([s*.032,.765,.792],[s*.032,.765,.792],.011,0x8a5a50,.3).jajo([s*.165,.875,.51],[.085,.036,.048],k,{k:.02,rz:-s*.25}).kij([s*.065,.94,.52],[s*.135,1.0,.52],.026,.020,0xe6d9bd,{k:.01}).kij([s*.135,1.0,.52],[s*.125,1.065,.53],.020,.007,0xb8a888,{k:.01}).kij([s*.115,.44,.20],[s*.115,.06,.20],.066,.044,b,{k:.05,cz:s>0?2:3}).kij([s*.115,.46,-.42],[s*.12,.06,-.44],.082,.044,b,{k:.05,cz:s>0?1:0}).jajo([s*.115,.028,.21],[.050,.032,.058],0x4a3a30,{k:.01,cz:s>0?2:3}).jajo([s*.12,.028,-.43],[.050,.032,.058],0x4a3a30,{k:.01,cz:s>0?1:0}).oko(s*.072,.880,.021))
  .jajo([0,.40,-.28],[.085,.06,.10],r,{k:.04}).kij([0,.74,-.60],[0,.38,-.645],.020,.016,k,{k:.02}).jajo([0,.33,-.65],[.032,.07,.032],b,{k:.02}).farba([0,.93,.66],[0,.84,.70],.034,b,.2);for(const [x,y,z,q,a,c] of [[.2,.72,.02,.095,.05,.10],[.22,.50,-.30,.10,.02,.12],[-.2,.66,-.18,.12,.04,.08],[-.21,.55,.16,.08,.03,.06],[.12,.82,-.38,.07,.0,.05],[-.1,.81,.08,.07,0,.05],[0,.44,.10,.13,0,.18]])w.farba([x,y,z-c],[x,y+a,z+c],q,b,.18);
  w.geo(new THREE.TorusGeometry(.125,.014,8,24),0x4a3426,0,.735,.385,.95).geo(new THREE.CylinderGeometry(.026,.046,.075,16),0xc9a14a,0,.575,.475)},
 krolik(w){const k=0x9b8a76,j=0xc9bba6;w.jajo([0,.27,-.12],[.205,.235,.265],k,{k:.05}).jajo([0,.36,.12],[.15,.20,.15],k,{k:.10}).jajo([0,.62,.19],[.125,.115,.145],k,{k:.07}).jajo([0,.585,.30],[.075,.066,.065],k,{k:.06}).para(s=>w.kij([s*.055,.70,.12],[s*.085,.95,.02],.042,.044,k,{k:.02}).farba([s*.062,.76,.145],[s*.092,.94,.075],.026,0xc79a8c,.3).kij([s*.085,.22,.20],[s*.09,.05,.25],.055,.042,k,{k:.03,cz:s>0?2:3}).jajo([s*.09,.035,.29],[.045,.034,.065],k,{k:.02,cz:s>0?2:3}).jajo([s*.165,.17,-.12],[.09,.15,.16],k,{k:.04,cz:s>0?0:1}).jajo([s*.17,.035,.0],[.05,.036,.13],k,{k:.03,cz:s>0?0:1}).oko(s*.088,.645,.027))
  .jajo([0,.605,.362],[.018,.013,.012],0x8a5a55,{k:.004}).jajo([0,.20,-.40],[.07,.075,.06],0xe6ddd0,{k:.03}).farba([0,.40,.27],[0,.25,.27],.10,j,.6);pyszczek(w,.565,.026,.005,0x5a463c)}
};
/* szum koloru: kamień, sierść, wełna */
const CETKI={bebniak:.20,krolik:.26,krowa:.08,owca:.05};
export const GRACZE=['C','G','H','F','A','D','E'];
const gotowe=new Map();
export function postac3d(nazwa,wys,swiat){
  let g=gotowe.get(nazwa);if(!g)gotowe.set(nazwa,g=wyrzezb(nazwa));
  const ruch={value:new THREE.Vector4()},m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.58}),gr=new THREE.Group(),{ile,osie}=g;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uR:ruch,uOs:{value:osie},uFar:{value:g.far},uSl:swiat.slonceU,uSk:swiat.slonceK,uCe:{value:CETKI[nazwa]||0}});
    const obr=v=>`for(int i=0;i<4;i++){float a=uR[i]*aCz[i],c=cos(a),s=sin(a);${v}}`;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec4 uR;uniform vec3 uOs[4];attribute vec4 aCz;attribute float aCien;varying vec3 vPo;varying float vCien;')
      .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+obr('objectNormal.yz=vec2(objectNormal.y*c-objectNormal.z*s,objectNormal.y*s+objectNormal.z*c);'))
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvPo=position;vCien=aCien;'+obr('vec2 q=transformed.yz-uOs[i].yz;transformed.yz=uOs[i].yz+vec2(q.x*c-q.y*s,q.x*s+q.y*c);'));
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vPo;varying float vCien;uniform highp sampler2D uFar;uniform vec3 uSl,uSk;uniform float uCe;
      float hh(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float nn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>',`#include <color_fragment>\nvec3 farba=diffuseColor.rgb;for(int i=0;i<${ile};i++){vec4 A=texelFetch(uFar,ivec2(0,i),0),B=texelFetch(uFar,ivec2(1,i),0);vec3 u=B.xyz-A.xyz,p=vPo-A.xyz;float t=clamp(dot(p,u)/max(dot(u,u),1e-6),0.,1.),d=length(p-u*t)/A.w,e=max(B.w,fwidth(vPo.y)/A.w);farba=mix(texelFetch(uFar,ivec2(2,i),0).rgb,farba,smoothstep(1.-e,1.+e*.3,d));}\n      diffuseColor.rgb=farba*vCien*.88;
      if(uCe>0.)diffuseColor.rgb*=1.+uCe*(nn(vPo*vec3(26.,18.,26.))+nn(vPo*vec3(90.,45.,90.))*.9-.95)*1.6;`)
      // miękki, lekko prześwitujący materiał jak w gniotku
      .replace('#include <opaque_fragment>','float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);outgoingLight+=diffuseColor.rgb*(uSk*.050*pow(1.-nv,2.2));\n#include <opaque_fragment>')};
  m.customProgramCacheKey=()=>'postac'+ile+(CETKI[nazwa]?1:0);
  const c=new THREE.Mesh(g.geo,m);c.castShadow=c.receiveShadow=true;gr.add(c);const o=new THREE.Mesh(g.oczy,g.matOczu);gr.add(o);gr.scale.setScalar(wys);
  return{m:gr,ruch:ruch.value,zwolnij(){m.dispose()}};
}
let matOczu;
function wyrzezb(nazwa){
  const w=warsztat();WZORY[nazwa](w);const {P,N,X}=siatka(w.br,.021),n=P.length/3,ko=[],cz=[],ci=[];
  for(let i=0;i<n;i++){const p=[P[i*3],P[i*3+1],P[i*3+2]],d=w.br.map(b=>odl(b,...p)),m=min(...d);let r=0,g=0,b=0,s=0,S=0;const c=[0,0,0,0];w.br.forEach((q,j)=>{const a=exp(-(d[j]-m)/.004),e=exp(-(d[j]-m)/.028);r+=q.kol.r*a;g+=q.kol.g*a;b+=q.kol.b*a;s+=a;S+=e;if(q.cz>=0)c[q.cz]+=e});ko.push(r/s,g/s,b/s);cz.push(...c.map(x=>x/S));let o=0;for(const h of [.03,.07,.13])o+=kl(pole(w.br,p[0]+N[i*3]*h,p[1]+N[i*3+1]*h,p[2]+N[i*3+2]*h)/h);ci.push(.42+.58*Math.pow(o/3,1.4)*(.80+.20*kl(p[1]/.3)))}
  const ps=[...P],ns=[...N],ix=[...X];for(const [g,k] of w.dod){const o=ps.length/3,q=g.attributes;for(let i=0;i<q.position.count;i++){ps.push(q.position.getX(i),q.position.getY(i),q.position.getZ(i));ns.push(q.normal.getX(i),q.normal.getY(i),q.normal.getZ(i));ko.push(k.r,k.g,k.b);cz.push(0,0,0,0);ci.push(.72+.28*kl(q.normal.getY(i)*.5+.5));ix.push(o+i)}}
  const geo=new THREE.BufferGeometry();for(const [a,d,i] of [['position',ps,3],['normal',ns,3],['color',ko,3],['aCz',cz,4],['aCien',ci,1]])geo.setAttribute(a,new THREE.Float32BufferAttribute(d,i));geo.setIndex(ix);
  // ruchome części obracają się wokół swojego najwyższego punktu
  const osie=[0,1,2,3].map(i=>{let y=-9,o=new THREE.Vector3();for(const b of w.br)if(b.cz===i){const c=b.t?b.a:b.c;if(c[1]>y){y=c[1];o.set(...c)}}return o});
  // oczy: czarna kulka z białym błyskiem, opcjonalnie na dużym białku
  const op=[],on=[],ok=[],kula=(x,y,z,r,k,sp=1,nn=null)=>{const g=new THREE.SphereGeometry(1,16,12).toNonIndexed(),v=new THREE.Vector3(),q=new THREE.Quaternion();if(nn)q.setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(...nn));const a=g.attributes.position;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);const e=v.clone();v.z*=sp;v.applyQuaternion(q);e.applyQuaternion(q);op.push(x+v.x*r,y+v.y*r,z+v.z*r);on.push(e.x,e.y,e.z);ok.push(k.r,k.g,k.b)}};
  for(const {p,n:e,r,bialko} of w.oczy){let [x,y,z]=p,R0=r;if(bialko){kula(x,y,z-r*.35,r,K(0xfbfbf8));z+=r*.50;R0=r*.52;kula(x-Math.sign(x)*r*.18,y-.004,z,R0,K(0x15141a),.55);kula(x-Math.sign(x)*r*.18+R0*.3,y+R0*.38,z+R0*.45,R0*.26,K(0xffffff));continue}kula(x,y,z,R0,K(0x121116),.62,e);kula(x+e[0]*R0*.5+R0*.28,y+e[1]*R0*.5+R0*.36,z+e[2]*R0*.42,R0*.25,K(0xffffff));kula(x+e[0]*R0*.55-R0*.25,y+e[1]*R0*.5-R0*.30,z+e[2]*R0*.46,R0*.11,K(0xd8d8e4))}
  const oczy=new THREE.BufferGeometry();for(const [a,d] of [['position',op],['normal',on],['color',ok]])oczy.setAttribute(a,new THREE.Float32BufferAttribute(d,3));matOczu??=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.12,emissive:0xffffff,emissiveIntensity:.0});
  const f=w.far,ile=f.length,d=new Float32Array(max(1,ile)*12);f.forEach((q,i)=>d.set([...q.a,q.r,...q.b,q.m,q.kol.r,q.kol.g,q.kol.b,1],i*12));const far=new THREE.DataTexture(d,3,max(1,ile),THREE.RGBAFormat,THREE.FloatType);far.needsUpdate=true;
  return{geo,oczy,matOczu,osie,far,ile};
}
