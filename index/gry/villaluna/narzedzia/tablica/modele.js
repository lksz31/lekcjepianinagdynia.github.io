/* Rzeczy z lekcji o liczbie mnogiej i zdrobnieniach, najpierw jako modele 3D. Koty są te same, które chodzą po wsi (gatos-model.js).
   MODELE[nazwa] = {kam:[oko, cel, kąt], slonce, buduj(scena)}; userData bryły: kr – kolor kredy (b biała, c koralowa, z zielona),
   cien – ile kredy na jasnej stronie (0–1), gladki – bez kresek na załamaniach, gr – wspólny obrys kilku brył. */
import * as THREE from 'three';
import {warsztat,siatka} from '../../postacie3d.js';
import {Kot,POZY} from '../../gatos-model.js';
const {sin,cos,PI,abs,min,max,pow}=Math,V=(x,y,z)=>new THREE.Vector3(x,y,z);let S=null;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const M=(g,o={},x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(g);m.position.set(x,y,z);m.rotation.set(rx,ry,rz,'YXZ');m.userData={...o};m.castShadow=m.receiveShadow=true;(o.do||S).add(m);return m};
const P=(a,b,c,x,y,z,o,rx,ry,rz)=>M(new THREE.BoxGeometry(a,b,c),o,x,y,z,rx,ry,rz),C=(r1,r2,h,x,y,z,o,rx,ry,rz)=>M(new THREE.CylinderGeometry(r1,r2,h,24),{gladki:1,...o},x,y,z,rx,ry,rz),K=(r,x,y,z,o,a=1,b=1,c=1)=>M(new THREE.SphereGeometry(r,28,20).scale(a,b,c),{gladki:1,...o},x,y,z);
const R=(p,r,o,n=40)=>M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q=>V(...q))),n,r,9),{gladki:1,...o}),G=(x=0,y=0,z=0,ry=0,s=1)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);S.add(g);return g};
/* miękko sklejona bryła, jak postacie w grze */
const glina=(f,h,o,do_)=>{const w=warsztat();f(w);const q=siatka(w.br,h),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(q.N,3));g.setIndex(q.X);return M(g,{gladki:1,do:do_,...o})};
/* gdzie na boku bryły (w układzie grupy g) leży punkt (x,y): promień od strony +z */
const naBoku=(g,m)=>(x,y,d=0)=>{g.updateMatrixWorld(true);const o=V(x,y,3).applyMatrix4(g.matrixWorld),k=V(x,y,-3).applyMatrix4(g.matrixWorld).sub(o).normalize(),h=new THREE.Raycaster(o,k).intersectObject(m)[0];return h?[x,y,g.worldToLocal(h.point).z+d]:[x,y,0]};
const plat=(pts,gr,o,...m)=>{const s=new THREE.Shape();pts.forEach((p,i)=>p.length>2?s.bezierCurveTo(...p):s[i?'lineTo':'moveTo'](...p));return M(new THREE.ExtrudeGeometry(s,{depth:gr,bevelEnabled:true,bevelSize:gr*.5,bevelThickness:gr*.5,bevelSegments:2,curveSegments:20}).translate(0,0,-gr/2),{gladki:1,...o},...m)};

/* ---------- kot ze wsi, zastygły w pozie ---------- */
function kot(x,z,ry,s,poza,o={}){const k=new Kot(o.kociak?'fraczek':'ruda',{kociak:o.kociak}),p=POZY[poza];k.g.position.set(x,0,z);k.g.rotation.y=ry;k.g.scale.setScalar(s);S.add(k.g);k.ustaw({...p,L:p.L.map(l=>[...l]),...o.p},0,0);k.g.updateMatrixWorld(true);const q=G(),v=V(0,0,0),id='kot'+x+z;
  k.g.traverse(m=>{if(!m.isMesh||!m.visible)return;const g=m.geometry.clone(),a=g.attributes.position,n=a.count,W=new Float32Array(n*3);for(let i=0;i<n;i++){v.fromBufferAttribute(a,i);if(m.isSkinnedMesh)m.applyBoneTransform(i,v);v.applyMatrix4(m.matrixWorld);W[i*3]=v.x;W[i*3+1]=v.y;W[i*3+2]=v.z}const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.BufferAttribute(W,3));if(g.index)h.setIndex(g.index);h.computeVertexNormals();M(h,{gladki:1,do:q,gr:m.isSkinnedMesh?id:undefined,cien:m.isSkinnedMesh?.55:0})});S.remove(k.g);return q}

/* ---------- ryba ---------- */
function ryba(g,o={}){const m=o.mala?1.28:1,a={do:g,gr:'ryba'+g.id};
  const b=naBoku(g,glina(w=>w.jajo([0,0,0],[.42,.20*m,.115],0,{k:.05}).jajo([.24,-.005,0],[.20,.135*m,.095],0,{k:.10}).kij([-.30,0,0],[-.47,0,0],.075,.040,0,{k:.09}),.011,{...a,cien:.55}));
  plat([[-.44,-.02],[-.50,.10,-.60,.22,-.72,.24],[-.65,.10,-.65,-.10,-.72,-.24],[-.60,-.22,-.50,-.10,-.44,.02]],.018,{do:g,kr:'c',cien:1});
  plat([[-.20,.15*m],[-.14,.30*m,.02,.33*m,.12,.30*m],[.08,.24*m,.12,.18*m,.16,.16*m]],.014,{do:g,kr:'c',cien:1});plat([[-.10,-.16*m],[-.16,-.26*m,-.12,-.30*m,-.02,-.30*m],[-.03,-.24*m,.03,-.18*m,.05,-.16*m]],.014,{do:g,kr:'c',cien:1});
  plat([[0,0],[-.06,.05,-.15,.05,-.19,.0],[-.15,-.06,-.07,-.07,0,-.03]],.010,{do:g,kr:'c',cien:1},...b(.06,-.035,.012),0,.10,-.25);
  M(new THREE.TorusGeometry(.034*m,.007,8,30),{do:g},...b(.285,.045*m,.004),0,.42);K(.017*m,...b(.287,.045*m,.004),{do:g,pelne:1},1,1,.6);
  R([b(.185,.120*m,.002),b(.150,.05*m,.003),b(.150,-.05*m,.003),b(.185,-.110*m,.002)],.006,{do:g});R([b(.405,-.040),b(.375,-.052,.002),b(.340,-.046,.002)],.006,{do:g});
  for(const [x,y] of o.mala?[[-.06,.08],[-.18,.07],[-.20,-.05]]:[[.02,.085],[-.08,.03],[-.05,-.075],[-.17,.085],[-.18,-.03],[-.27,.03]])R([0,1,2,3,4].map(i=>{const f=(i/4-.5)*2.6;return b(x-cos(f)*.030,y+sin(f)*.036,.002)}),.0045,{do:g,cienka:1},16)}
const babelki=l=>l.forEach(([x,y,z,r])=>M(new THREE.TorusGeometry(r,.006,8,30),{},x,y,z));

/* ---------- mysz ---------- */
function mysz(g,o={}){const m=o.mala,u=m?1.18:1,h=m?1.16:1,a={do:g,gr:'mysz'+g.id};
  const b=naBoku(g,glina(w=>{w.jajo([-.10,.20,0],[.25,.20,.18],0,{k:.06}).jajo([.02,.17,0],[.20,.155,.15],0,{k:.08}).jajo([.22,.235*h,0],[.135*h,.115*h,.110*h],0,{k:.09}).kij([.27,.22*h,0],[.375*h,.195*h,0],.075*h,.026,0,{k:.05});for(const s of [1,-1])w.jajo([.10,.035,s*.075],[.060,.028,.030],0,{k:.03}).jajo([-.12,.035,s*.115],[.085,.030,.036],0,{k:.03}).jajo([-.12,.11,s*.10],[.12,.11,.075],0,{k:.05})},.0095,{...a,cien:.6}));
  for(const s of [1,-1]){const e=M(new THREE.SphereGeometry(1,28,18).scale(.090*u,.100*u,.020),{do:g,gladki:1,gr:'ucho'+s+g.id,cien:.5},.150,.375*h,s*.085,-.12,s*.42+.35,0);M(new THREE.SphereGeometry(1,24,16).scale(.056*u,.064*u,.012),{do:e,gladki:1,kr:'c',cien:1},.0,-.004,.016)}
  K(.019*h,...b(.285*h,.262*h,.002),{do:g,pelne:1},1,1.15,.7);K(.021,.392*h,.198*h,0,{do:g,kr:'c',pelne:1});for(const [y,q] of [[.225,.05],[.200,.01],[.18,-.03]])R([[.345*h,.198*h,.040],[.40*h,y*h,.12],[.42*h,(y+q)*h,.21]],.0035,{do:g,cienka:1},16);
  R(m?[[-.33,.10,0],[-.44,.05,.02],[-.54,.08,.03],[-.58,.19,.02],[-.53,.25,.01]]:[[-.33,.10,0],[-.46,.035,.02],[-.62,.03,.05],[-.74,.10,.03],[-.80,.22,0],[-.74,.31,0]],.0125,{do:g,kr:'c'},60)}

/* ---------- dom ze wsi ---------- */
function dom(g,o={}){const m=o.maly,b=m?.62:1,h=m?.62:.78,d=m?.60:.86,D=m?.36:.36,a={do:g};P(b,h,d,0,h/2,0,{...a,cien:.20});const t=new THREE.Shape([[-b/2,0],[b/2,0],[0,D]].map(p=>new THREE.Vector2(...p)));M(new THREE.ExtrudeGeometry(t,{depth:d,bevelEnabled:false}).translate(0,0,-d/2),{...a,cien:.20},0,h,0);
  const kat=Math.atan2(D,b/2),L=Math.hypot(D,b/2)+.11;for(const s of [1,-1]){const q=new THREE.Group();q.position.set(0,h+D+.012,0);q.rotation.z=s>0?-kat:PI+kat;g.add(q);const y=s>0?1:-1;P(L,.040,d+.18,L/2,y*.005,0,{do:q,kr:'c',cien:.95,gr:'dach'+s+g.id});const n=m?5:7;for(let i=1;i<n;i++)P(.012,.012,d+.18,i*L/n,y*.028,0,{do:q,kr:'c',cienka:1})}
  C(.030,.030,d+.20,0,h+D+.030,0,{...a,kr:'c'},PI/2);const kx=b*.24;P(.11,.30,.13,kx,h+D+.02,-d*.16,{...a,cien:.5});P(.145,.035,.165,kx,h+D+.18,-d*.16,a);R([[kx,h+D+.26,-d*.16],[kx+.05,h+D+.35,-d*.16],[kx-.03,h+D+.44,-d*.16],[kx+.06,h+D+.55,-d*.16]],.010,a);
  const dw=m?.19:.21,dh=m?.36:.44,dx=m?0:-.20;P(dw+.06,dh+.03,.02,dx,dh/2+.015,d/2+.008,a);P(dw,dh,.03,dx,dh/2,d/2+.016,{...a,kr:'z',cien:1});for(const q of [-1,0,1])P(.006,dh-.02,.006,dx+q*dw*.25,dh/2,d/2+.034,{...a,kr:'z',cienka:1});K(.013,dx+dw*.34,dh*.48,d/2+.042,{...a,pelne:1});
  const okno=(x,y,w,H)=>{P(w,H,.02,x,y,d/2+.010,a);P(.010,H,.014,x,y,d/2+.022,a);P(w,.010,.014,x,y,d/2+.022,a);for(const s of [1,-1])P(w*.52,H+.02,.022,x+s*w*.80,y,d/2+.016,{...a,kr:'z',cien:1});P(w+.10,.024,.05,x,y-H/2-.018,d/2+.022,a)};if(m)M(new THREE.TorusGeometry(.055,.010,8,26),{...a},0,h+.10,d/2+.006);else{okno(.24,.36,.15,.21);okno(0,h+.05,.12,.15)}
  P(dw+.16,.035,.12,dx,.017,d/2+.06,a)}
const trawka=l=>l.forEach(([x,z,s=1])=>{for(const [d,h,k] of [[-.02,.055,-.5],[0,.085,0],[.022,.06,.5]])C(.0015,.006,h*s,x+d*s,h*s/2,z,{kr:'z'},0,0,-k)});

/* ---------- łódka z żaglem ---------- */
function lodka(g,o={}){const m=o.mala,L=m?.34:.52,H=m?.19:.17,B=m?.17:.16,a={do:g},n=40,k=10,ps=[],ix=[];for(let i=0;i<=n;i++){const u=i/n*2-1,s=max(0,1-pow(abs(u),u>0?2.2:3.4)),w=B*pow(s,.62),y0=.10*pow(abs(u),2)*(u>0?1.2:.8);for(let j=0;j<=k;j++){const f=(j/k*2-1)*PI/2;ps.push(u*L*(1-.10*(1-abs(sin(f)))),y0+H*(1-cos(f)*pow(s,.35))-(0),w*sin(f))}}
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){const q=i*(k+1)+j;ix.push(q,q+1,q+k+1,q+1,q+k+2,q+k+1)}const G0=new THREE.BufferGeometry();G0.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));G0.setIndex(ix);G0.computeVertexNormals();M(G0,{...a,gladki:1,cien:.9,gr:'kad'+g.id});
  for(const s of [1,-1])R([...Array(15)].map((_,i)=>{const u=i/7-1,q=max(0,1-pow(abs(u),u>0?2.2:3.4));return[u*L,H+.10*u*u*(u>0?1.2:.8)+.004,s*(B*pow(q,.62)+.004)]}),.012,{...a,kr:'c'},60);
  for(const y of [.36,.66])R([...Array(13)].map((_,i)=>{const u=(i/6-1)*.93,q=max(0,1-pow(abs(u),u>0?2.2:3.4)),f=Math.acos(1-y)/1;return[u*L*(1-.10*(1-sin(f))),.10*u*u*(u>0?1.2:.8)+H*(1-cos(f)*pow(q,.35)),B*pow(q,.62)*sin(f)+.004]}),.0035,{...a,cienka:1},50);
  const mh=m?.62:.98;C(.011,.016,mh,.02,H*.4+mh/2,0,a);const zag=(p,wy,kol)=>{const q=[],xi=[],N=14;for(let i=0;i<=N;i++)for(let j=0;j<=N-i;j++){const u=i/N,v=j/N,w=1-u-v,x=p[0][0]*w+p[1][0]*u+p[2][0]*v,y=p[0][1]*w+p[1][1]*u+p[2][1]*v;q.push(x,y,wy*27*u*v*w+wy*2.2*u*v)}let c=0;for(let i=0;i<N;i++){const r=N-i+1;for(let j=0;j<r-1;j++){xi.push(c+j,c+j+1,c+r+j);if(j<r-2)xi.push(c+j+1,c+r+j+1,c+r+j)}c+=r}const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(q,3));h.setIndex(xi);h.computeVertexNormals();M(h,{...a,gladki:1,cien:.55,kr:kol})};
  const t=H*.4+mh;zag([[.0,H+.10,0],[-L*.92,H+.13,0],[.0,t-.05,0]],.055,'b');zag([[.045,H+.13,0],[.045,t-.14,0],[L*.94,H+.12,0]],.045,'b');C(.008,.008,L*.95,-L*.46,H+.095,0,a,0,0,PI/2-.03);
  plat([[0,0],[.13,-.035],[0,-.075]],.006,{...a,kr:'c',cien:1},.025,t+.0,0,0,.25)}
const fale=l=>l.forEach(([x,z,w])=>R([...Array(9)].map((_,i)=>[x+i/8*w,.012+.018*sin(i/8*PI*4),z]),.0065,{kr:'z'},50));

/* ---------- drzewo ---------- */
function drzewo(g,o={}){const m=o.male,r=rng(o.s||5),a={do:g};if(m){glina(w=>w.kij([0,0,0],[.012,.30,0],.022,.016,0,{k:.03}).kij([.012,.30,0],[-.004,.46,0],.016,.012,0,{k:.02}),.007,{...a,cien:.7,gr:'pien'+g.id});glina(w=>{w.jajo([0,.60,0],[.115,.125,.11],0,{k:.03});for(const [x,y,z,q] of [[-.105,.53,.03,.080],[.110,.55,.02,.082],[-.080,.66,.03,.078],[.085,.68,.02,.080],[.0,.76,0,.082],[.01,.55,.09,.072]])w.jajo([x,y,z],[q,q*.92,q],0,{k:.020})},.011,{...a,kr:'z',cien:.9});
    C(.010,.010,.44,.085,.22,.03,a);for(const y of [.25,.28])R([[.0,y,.026],[.05,y+.012,.045],[.098,y,.040],[.05,y-.012,.012],[.0,y,.026]],.0045,{...a,kr:'c'});return}
  glina(w=>{w.kij([0,0,0],[.02,.26,0],.088,.060,0,{k:.05}).kij([.02,.26,0],[.0,.52,0],.060,.045,0,{k:.05}).kij([.01,.38,0],[-.19,.60,.02],.036,.022,0,{k:.05}).kij([.01,.40,0],[.20,.62,.0],.036,.022,0,{k:.05}).kij([0,.02,0],[-.15,-.005,.03],.045,.012,0,{k:.07}).kij([0,.02,0],[.15,-.005,.05],.045,.012,0,{k:.07}).kij([0,.02,0],[.02,-.005,.14],.045,.012,0,{k:.07})},.012,{...a,cien:.8,gr:'pien'+g.id});
  glina(w=>{w.jajo([0,.86,0],[.27,.24,.25],0,{k:.07});for(const [x,y,z,q] of [[-.27,.72,.05,.165],[.28,.74,.03,.170],[-.21,.95,.04,.160],[.21,.98,.02,.165],[.0,1.10,0,.170],[-.08,.72,.19,.140],[.12,.75,.18,.130],[-.05,.94,.21,.120]])w.jajo([x+(r()-.5)*.03,y+(r()-.5)*.03,z],[q,q*.88,q*.95],0,{k:.035})},.016,{...a,kr:'z',cien:.95});
  for(const [x,y,z] of [[-.27,.70,.225],[-.03,.68,.335],[.21,.72,.27],[.32,.86,.17],[.03,.90,.345],[-.21,.93,.205],[.15,1.04,.19],[-.03,1.13,.185]])K(.034,x,y,z,{...a,kr:'c',cien:1,obw:1})}

const D=(kam,buduj,slonce=[-2.0,2.8,2.6])=>({kam,slonce,buduj(s){S=s;buduj()}});
export const MODELE={
  gato:D([[.62,.42,1.30],[.0,.185,.0],20],()=>{kot(0,0,.35,1,'siedzi')}),
  gatos:D([[.0,.46,1.75],[.01,.150,.0],22.5],()=>{kot(-.21,.02,.40,1,'siedzi',{p:{oy:-.42,oy0:-.45}});kot(.02,-.10,-.10,1,'siad_mizia',{p:{oy:0,oy0:0}});kot(.23,.10,-.35,1,'chleb',{p:{oy:.1,oy0:.1}})}),
  gatito:D([[.40,.34,1.20],[.0,.142,.0],20],()=>{kot(0,0,.30,.86,'siedzi',{kociak:1})}),
  gatitos:D([[.0,.44,1.75],[.01,.118,.0],20.5],()=>{kot(-.20,.04,.38,.84,'siedzi',{kociak:1,p:{oy:-.42,oy0:-.45}});kot(.02,-.10,-.10,.84,'siad_mizia',{kociak:1,p:{oy:0,oy0:0}});kot(.22,.08,-.35,.84,'chleb',{kociak:1,p:{oy:.1,oy0:.1}})}),
  pez:D([[.35,.30,3.2],[-.13,.0,0],27],()=>{ryba(G());babelki([[.50,.17,0,.030],[.58,.27,0,.020]])}),
  peces:D([[.25,.35,3.7],[-.06,.0,0],33],()=>{ryba(G(.34,.36,-.05,.10,.72));ryba(G(-.36,.0,.1,-.05,.72));ryba(G(.38,-.38,.05,.14,.72));babelki([[.86,.52,0,.026],[.93,.61,0,.018],[.16,.14,0,.022]])}),
  pececito:D([[.35,.30,3.2],[-.10,.0,0],20],()=>{ryba(G(0,0,0,.05,.62),{mala:1});babelki([[.36,.13,0,.022]])}),
  pececitos:D([[.25,.35,3.7],[-.04,.0,0],26],()=>{ryba(G(.30,.32,-.05,.10,.52),{mala:1});ryba(G(-.32,.0,.1,-.05,.52),{mala:1});ryba(G(.34,-.32,.05,.14,.52),{mala:1});babelki([[.68,.46,0,.022],[.74,.54,0,.016],[.10,.12,0,.018]])}),
  raton:D([[.75,.62,2.6],[-.15,.20,0],23],()=>{mysz(G())}),
  ratones:D([[.35,1.75,4.2],[-.02,.12,.05],27],()=>{mysz(G(-.42,0,-.55,.05,.8));mysz(G(.62,0,-.32,.25,.8));mysz(G(-.02,0,.52,-.05,.8))}),
  ratoncito:D([[.75,.62,2.6],[-.08,.16,0],16],()=>{mysz(G(0,0,0,0,.66),{mala:1})}),
  casa:D([[-1.55,1.15,3.6],[.02,.70,0],30],()=>{dom(G());trawka([[-.62,.40],[.62,.42],[.72,.10],[.30,.62]])}),
  casas:D([[-1.7,1.6,6.6],[.06,.58,-.1],30],()=>{dom(G(-1.18,0,.30,.10));dom(G(.10,0,-.45,-.02));dom(G(1.30,0,.30,-.18));trawka([[-.46,.75,1.5],[.62,.70,1.5]])}),
  casita:D([[-1.55,1.15,3.6],[.0,.55,0],24],()=>{dom(G(0,0,0,0,.92),{maly:1});trawka([[-.45,.36],[.44,.30]])}),
  barco:D([[.9,.62,3.4],[.0,.50,0],25],()=>{lodka(G(0,0,0,.18));fale([[-.72,.26,.46],[.10,.34,.52],[-.36,.52,.50]])}),
  barquito:D([[.9,.62,3.4],[.0,.36,0],18],()=>{lodka(G(0,0,0,.18,.9),{mala:1});fale([[-.46,.26,.34],[.06,.32,.36]])}),
  barquitos:D([[.6,1.25,5.6],[.03,.30,-.1],27.5],()=>{lodka(G(-.92,0,.35,.22,.9),{mala:1});lodka(G(.10,0,-.75,.10,.9),{mala:1});lodka(G(.98,0,.30,.26,.9),{mala:1});fale([[-1.40,.62,.42],[-.70,.72,.40],[.48,.62,.42],[1.16,.66,.36],[-.20,-.42,.40]])}),
  arbol:D([[.3,.95,4.0],[.0,.62,0],22],()=>{drzewo(G());trawka([[-.34,.16,1.3],[.36,.12,1.3],[.16,.34,1.3]])}),
  arboles:D([[.2,1.15,5.2],[.0,.60,0],27],()=>{drzewo(G(-.86,0,.05,.25),{s:7});drzewo(G(.03,0,-.55,-.35),{s:8});drzewo(G(.88,0,.15,.05),{s:9});trawka([[-.42,.40,1.4],[.34,.45,1.4],[1.24,.35,1.4]])}),
  arbolito:D([[.3,.75,4.0],[.02,.41,0],15],()=>{drzewo(G(),{male:1});trawka([[-.16,.10],[.20,.12]])}),
  arbolitos:D([[.2,.95,4.8],[.04,.42,0],18],()=>{drzewo(G(-.60,0,.05,.25),{male:1,s:7});drzewo(G(.03,0,-.40,-.35),{male:1,s:8});drzewo(G(.62,0,.12,.05),{male:1,s:9});trawka([[-.30,.30],[.28,.32],[.86,.26]])})};
