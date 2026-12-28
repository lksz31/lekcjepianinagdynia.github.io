/* Poranna kąpiel w jeziorze z jaskinią. Między dwoma drzewami na brzegu od strony wsi wisi sznur na ręczniki. Kto się kąpie, wchodzi po płyciźnie, pływa po swojemu
   (żabką, na plecach, kraulem, sama głowa nad wodą), wraca w to samo miejsce, otrząsa się i wyciera swoim ręcznikiem. Położenie w wodzie wynika z godziny gry, więc wszyscy
   widzą to samo. Ręcznik każdy przynosi z domu zwinięty pod pachą, wiesza, a potem zabiera i zostawia przy swoich drzwiach (do środka trafia, gdy nikt nie patrzy). Pływać może też osoba grająca (salto.js); drugiej osobie układa się wtedy ciało tak samo.
   Stoi tu: sznur między drzewami (33,1; 68,95) i (29,7; 66,5), nic więcej. Kto i kiedy: bano-dane.js. */
import {graj} from './nagrania.js';
import * as X from './silnik.js';
import * as W from './swiat.js';
import {KRAS,jezD} from './kras.js';
import {kij} from './obejscia.js';
import {kapiel,OSOBY,CZYN,WIESZA,KLADZIE,WCHODZI,WYCHODZI,OTRZASA,ZAPROSZENIA,Z_WODY,PO_KAPIELI,ZIMNA,CZY_PLYWA,KTO} from './bano-dane.js';
const {THREE,V,daj,grupa,kl,mix,scena,rng}=X,{sin,cos,PI,abs,max,min,hypot,atan2,sqrt,exp}=Math;
const gl=(a,b,x)=>{x=kl((x-a)/(b-a),0,1);return x*x*(3-2*x)},obr=(k,c,t)=>k+atan2(sin(c-k),cos(c-k))*t,H_=80;
export const LUSTRO=KRAS.woda,wJeziorze=(x,z)=>x>2&&x<40&&z>66&&z<106&&jezD(x,z)<.6;
const A=[33.10,68.95],B=[29.68,66.48];

/* ---------- układ ciała w wodzie ---------- */
/* p: pochylenie, y: miednica względem lustra (w wysokościach ciała), oc: jak wysoko patrzy */
const POZY={zabka:{p:.56,y:-.205,oc:.62},grzbiet:{p:-1.34,y:-.05,oc:0},kraul:{p:.90,y:-.125,oc:.55},oczy:{p:.26,y:-.325,oc:.05},pion:{p:.10,y:-.17,oc:0},chlapie:{p:.12,y:-.17,oc:0}};
const KL=[[0,.07,.92,.20],[.34,.07,.92,.20],[.52,.36,.80,.14],[.70,.38,.56,.18],[.84,.10,.50,.32],[1,.07,.92,.20]];
function lapaZabka(f,e,p){f=((f%1)+1)%1;let i=0;while(i<KL.length-2&&f>KL[i+1][0])i++;const a=KL[i],b=KL[i+1],t=gl(a[0],b[0],f);return p.set(e*mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t))}
const _v=V(),_p=V(),_e=new THREE.Euler(0,0,0,'YXZ');
/* q: postać, w: {pl: 0 stoi na dnie, 1 pływa; typ, t, v} */
export function ulozPlywaka(q,w,dt){const m=q.b?.m,C=q.b?.chw;if(!m||!q.jest)return;const P=POZY[w.typ]||POZY.pion,e=1-exp(-dt*2.4),t=w.t,pl=w.pl,h=q.h;w.p=mix(w.p??0,P.p*pl,e);w.yp=mix(w.yp??P.y,P.y+(w.nur||0),e);
  const lok=h/q.s,bob=.010*sin(t*1.7+(q.f||0))+.006*sin(t*2.9),y=mix(q.y+.35*h,LUSTRO0(q)+w.yp*h+bob*h,pl),kr=w.typ==='kraul',rol=kr?.34*sin(w.fz*PI*2)*pl:w.typ==='grzbiet'?.05*sin(t*.7)*pl:.04*sin(t*1.3)*pl;
  m.rotation.set(w.p,q.k,rol,'YXZ');_e.set(w.p,q.k,rol,'YXZ');_v.set(0,.35*h,0).applyEuler(_e);m.position.set(q.x-_v.x,y-_v.y,q.z-_v.z);if(pl>.02||w.mokro)q.sl.visible=false;
  if(q.b.ruch.z!==undefined){const l=kr?.34*sin(t*9.5):w.typ==='zabka'?0:w.typ==='grzbiet'?.20*sin(t*2.6):.34*sin(t*3.1),z=w.typ==='zabka'?.55*sin(w.fz*PI*2+.6):0;q.b.ruch.x=mix(q.b.ruch.x,l+z,pl);q.b.ruch.y=mix(q.b.ruch.y,-l+z,pl)}
  const wp=max(pl,w.brodzi||0);if(C)for(const i of [0,1]){const s=i?-1:1;if(w.typ==='zabka'&&pl>.5)lapaZabka(w.fz,s,_p);
      else if(kr&&pl>.5){const a=(w.fz+(i?.5:0))*PI*2;_p.set(s*.23,.60+.31*cos(a),.03+.27*sin(a))}
      else if(w.typ==='grzbiet'&&pl>.5)_p.set(s*(.42+.02*sin(t*1.1)),.60+.05*sin(t*.9+i),.02);
      else if(w.typ==='chlapie'&&pl>.5){const c=(t/3.4+(q.f||0))%1,z=c<.18?gl(0,.18,c):c<.30?1-gl(.18,.30,c):0;_p.set(s*(.20-.04*z),.50+.10*z,.22+.20*z)}
      else _p.set(s*(.33+.05*sin(t*2.5)),mix(.60,.50,pl),.14+.08*cos(t*2.5+i));
      _p.multiplyScalar(lok);C[i].p.copy(C[i].w>.02?C[i].p:_p).lerp(_p,1-exp(-dt*(kr?16:9)));C[i].w=wp}
  if(q.b.spojrz&&w.oczy)q.b.spojrz(w.oczy[0],w.oczy[1]+P.oc*pl,max(pl,.3))}
const LUSTRO0=q=>q.lustro??LUSTRO;

export function stworzBano(G){
  const {npc,ja,P,LUDZIE,zapisz,mow,rzuca,lubGo,poznaj,DZ}=G,S=()=>G.S(),st={},gl_=o=>max(0,1-hypot(o.x-ja.x,o.z-ja.z)/16),HD=()=>{const h=S().h;return h<5?h+24:h},dzien=()=>S().dz-(S().h<5?1:0);let T=0;
  /* ---------- krople i kręgi ---------- */
  const N=X.dotyk?60:150,r=rng(4417),K=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,4),new THREE.MeshStandardMaterial({color:0xe6f4f4,roughness:.15,transparent:true,opacity:.85}),N),kr_=Array(N).fill(null),o=new THREE.Object3D(),NIC=new THREE.Matrix4().makeScale(0,0,0);let kn=0,zywe=0;
  for(let i=0;i<N;i++)K.setMatrixAt(i,NIC);K.frustumCulled=false;K.visible=false;K.renderOrder=5;scena.add(K);
  const kropla=(x,y,z,u,v,w,s)=>{kr_[kn]={x,y,z,u,v,w,s};kn=(kn+1)%N;zywe=1;K.visible=true};
  const prysk=(x,y,z,n,sila,kx=0,kz=0)=>{for(let i=0;i<n;i++){const a=r()*6.283,q=(.3+r()*.9)*sila;kropla(x+cos(a)*.08,y,z+sin(a)*.08,cos(a)*q+kx,(1.1+r()*1.8)*sila,sin(a)*q+kz,.007+r()*r()*.020)}};
  /* krąg gaśnie w obie strony, żeby nie wyglądał jak narysowana obręcz */
  const gK=new THREE.RingGeometry(.80,1,44,4).rotateX(-PI/2);{const p=gK.attributes.position,c=[];for(let i=0;i<p.count;i++){const q=(hypot(p.getX(i),p.getZ(i))-.80)/.20;c.push(1,1,1,q<.01||q>.99?0:q>.6?1:.45)}gK.setAttribute('color',new THREE.Float32BufferAttribute(c,4))}
  const NK=X.dotyk?10:18,kregi=Array.from({length:NK},()=>{const m=new THREE.Mesh(gK,new THREE.MeshStandardMaterial({color:0xe4f3f2,vertexColors:true,roughness:.4,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true}));m.visible=false;m.renderOrder=4;scena.add(m);return{m,t:9,s:1}});let kk=0;
  const krag=(x,z,s=1)=>{const k=kregi[kk];kk=(kk+1)%NK;k.t=0;k.s=s;k.m.position.set(x,LUSTRO+.028+kk*.0007,z)};
  function tykWody(dt){for(const k of kregi){if(k.t>2.6)continue;k.t+=dt;k.m.visible=k.t<2.6;const R=(.24+k.t*.46)*k.s;k.m.scale.set(R,1,R);k.m.material.opacity=.34*gl(0,.18,k.t)*(1-gl(.3,2.5,k.t))*min(1,k.s)}
    if(!zywe)return;zywe=0;for(let i=0;i<N;i++){const q=kr_[i];if(!q)continue;q.v-=9.8*dt;q.x+=q.u*dt;q.y+=q.v*dt;q.z+=q.w*dt;if(q.y<max(LUSTRO-.03,X.MORZE)&&q.v<0||q.y<W.ziemia(q.x,q.z)){kr_[i]=null;K.setMatrixAt(i,NIC);continue}zywe++;o.position.set(q.x,q.y,q.z);o.scale.set(q.s,q.s*(1+min(1.4,abs(q.v)*.16)),q.s);o.updateMatrix();K.setMatrixAt(i,o.matrix)}K.instanceMatrix.needsUpdate=true;if(!zywe)K.visible=false}
  /* ---------- sznur i ręczniki ---------- */
  const a=V(A[0],0,A[1]),b=V(B[0],0,B[1]),dl=hypot(b.x-a.x,b.z-a.z),dx=(b.x-a.x)/dl,dz=(b.z-a.z)/dl,nx=-dz*(dx>0?1:-1),nz=dx*(dx>0?1:-1),ry=atan2(-dz,dx),na=t=>V(mix(a.x,b.x,t),mix(a.y,b.y,t)-sin(PI*t)*.10,mix(a.z,b.z,t));
  /* moduł powstaje, zanim gotowy jest teren, więc sznur wiesza się dopiero w pierwszej klatce */
  let zb=false;function zbuduj(){zb=true;a.y=W.ziemia(...A)+1.24;b.y=W.ziemia(...B)+1.10;for(const id in TOW){TOW[id].p.copy(na(OSOBY[id].tw));TOW[id].g.position.copy(TOW[id].p)}
  scena.add(grupa(()=>{const c=new THREE.CatmullRomCurve3(Array.from({length:9},(_,i)=>na(i/8)));daj('lina',new THREE.TubeGeometry(c,40,.0085,6),0,0,0,0,0,0,0xd8c8a0);for(const [p,R] of [[a,.27],[b,.30]])for(const y of [0,.022,.043])daj('lina',new THREE.TorusGeometry(R,.0095,6,30).rotateX(PI/2),p.x,p.y+y-.02,p.z,0,.05,0,0xcbb98e)}));
  W.sciany.push({x1:mix(a.x,b.x,.10),z1:mix(a.z,b.z,.10),x2:mix(a.x,b.x,.90),z2:mix(a.z,b.z,.90),r:.08})}
  const mT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,side:THREE.DoubleSide}),PAS=(v,k)=>{const c=new THREE.Color(k[0]),j=new THREE.Color(k[1]);const p=v<.5?v*2:2-v*2;return p<.10||p>.18&&p<.24||p>.55&&p<.80?j:c};
  /* przewieszony przez sznur: przód dłuższy niż tył */
  function recznik(k){const SZ=.50,D1=.62,D2=.46,NU=8,NV=22,g=new THREE.BufferGeometry(),p=[],c=[],ix=[];for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const u=i/NU*2-1,v=j/NV,s=v*(D1+D2)-D2,z=(s>0?1:-1)*(.012+.030*min(1,abs(s)*3))+.016*sin(u*5+(s>0?0:2))*min(1,abs(s)*2.5);p.push(u*SZ/2*(1-.05*abs(s)),.010-abs(s),z);PAS(v,k).toArray(c,c.length);if(i<NU&&j<NV){const q=j*(NU+1)+i;ix.push(q,q+NU+1,q+1,q+1,q+NU+1,q+NU+2)}}
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,mT);m.castShadow=m.receiveShadow=true;return m}
  /* zgnieciony w łapach, w układzie postaci */
  const wLapach=k=>{const NU=12,NV=9,g=new THREE.BufferGeometry(),p=[],c=[],ix=[];for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const u=i/NU*2-1,v=j/NV;p.push(u*.185*(1-.12*sin(v*PI)),.02-v*.30-.025*(1-u*u),.05*(1-u*u)*(1-v*.4)+.014*sin(u*9+v*4)*(.3+v));PAS(v,k).toArray(c,c.length);if(i<NU&&j<NV){const q=j*(NU+1)+i;ix.push(q,q+NU+1,q+1,q+1,q+NU+1,q+NU+2)}}
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,mT);m.castShadow=true;return m};
  /* zwinięty w rulon, pod pachą */
  const rulon=k=>{const NU=20,NV=16,p=[],c=[],ix=[],g=new THREE.BufferGeometry(),wn=new THREE.Color(k[0]).multiplyScalar(.55),D=.17;for(let j=-2;j<=NV+2;j++)for(let i=0;i<=NU;i++){const f=i/NU*PI*2,v=kl(j/NV,0,1),kon=j<0?(j===-2?0:.8):j>NV?(j===NV+2?0:.8):1,R=(.056+.004*sin(f*2+1)+.0025*sin(v*21))*kon;p.push(cos(f)*R*1.08,sin(f)*R*.94,(v*2-1)*D+(kon<1?(j<0?-1:1)*(kon?.006:-.004):0));(kon<1?wn:PAS(v*.5+.02,k)).toArray(c,c.length);if(i<NU&&j<NV+2){const q=(j+2)*(NU+1)+i;ix.push(q,q+1,q+NU+1,q+1,q+NU+2,q+NU+1)}}
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,mT);m.castShadow=true;return m};
  const TOW={},SEC={},ZAW={},rol={},zaw={},nies={},ziel={},KLA={},odl={},sus={};
  /* miejsce na rulon przy drzwiach i miejsce, gdzie się przy nim staje */
  const przyDrzwiach=id=>{const O=OSOBY[id];return O.dr??=(()=>{const d=W.DRZWI[O.dom],x=d.x+cos(d.k)*O.bok-sin(d.k)*1.30,z=d.z-sin(d.k)*O.bok-cos(d.k)*1.30;return{x,z,y:W.grunt(x,z),k:d.k,st:{x:x+sin(d.k)*.46,z:z+cos(d.k)*.46,k:d.k+PI}}})()};
  for(const id in OSOBY){const O=OSOBY[id];if(!O.kol)continue;const p=na(O.tw),g=new THREE.Group(),m=recznik(O.kol);g.position.copy(p);g.rotation.order='YXZ';g.rotation.y=atan2(nx,nz);g.add(m);scena.add(g);TOW[id]={g,p};const n=LUDZIE[id].i;
    O.wyc={x:p.x+nx*.56,z:p.z+nz*.56,k:atan2(-nx,-nz)};
    SEC[id]={bano:1,cicho:1,v:['secarse','wycierać się'],zd:[`${n} se está secando con la toalla.`,`${n} wyciera się ręcznikiem.`],k:[0,.6,.4],rz:{toalla(){}},
      /* brzuch, potem głowa */r(t,u){if(!u.toalla.children.length)u.toalla.add(SEC[id].siatka=wLapach(O.kol));const c=(t/7.5)%1,g=gl(.42,.52,c)*(1-gl(.92,1,c)),s=sin(t*8.2),h=u.h;u.toalla.position.set(.055*s,h*mix(.62,.88,g)+.045*sin(t*4.1),h*mix(.29,.21,g));u.toalla.rotation.set(-.30*g,0,.16*s);u.chwyt(1,.17,-.03,.01,u.toalla);u.chwyt(2,-.17,-.03,.01,u.toalla);return{l:-1.2,p:-1.2,obr:.10*s,poch:.05+.10*g,kol:.03*s}}}}
  /* wieszanie: ręcznik idzie w łapach do sznura, potem wisi */
  for(const id in SEC){const O=OSOBY[id];ZAW[id]={bano:1,cicho:1,...WIESZA(LUDZIE[id].i),k:[0,.85,.42],rz:{toalla(){}},
    r(t,u){if(!u.toalla.children.length){u.toalla.add(wLapach(O.kol));u.t0=T}const c=T-u.t0,g=gl(.5,1.7,c),d=1-gl(2.4,3.2,c),h=u.h,y=mix(h*.52,min(1.16,h*.93),g);u.toalla.visible=c<1.75;if(c>1.75&&zaw[id]!==dzis)zaw[id]=dzis;if(c>3.3)ziel[id]=dzis;const s=c>1.75?.05*sin(c*9)*d:0;u.toalla.position.set(0,y,mix(h*.29,.46,g));u.chwyt(1,.17,y-.03,mix(h*.29,.46,g)+s);u.chwyt(2,-.17,y-.03,mix(h*.29,.46,g)-s);return{l:-1.6,p:-1.6,poch:.04+.05*g}}}}
  /* odkładanie przy drzwiach */
  for(const id in SEC)KLA[id]={bano:1,cicho:1,...KLADZIE(LUDZIE[id].i),k:[0,.15,.42],rz:{rulon(){}},r(t,u){if(!u.rulon.children.length){u.rulon.add(rulon(OSOBY[id].kol));u.t0=T}const c=T-u.t0,g=gl(.3,1.3,c),h=u.h;u.rulon.visible=c<1.45;u.rulon.rotation.set(0,PI/2*g,0);u.rulon.position.set(mix(-.20*h,0,g),mix(h*.47,.17,g),mix(.10,.44,g));if(c>1.45)odl[id]=dzis;const w=1-gl(1.6,2.2,c);if(w>.05){u.chwyt(1,mix(.10,.12,g),mix(h*.46,.20,g),mix(.24,.43,g));u.chwyt(2,mix(-.20*h,-.12,g),mix(h*.43,.20,g),mix(.18,.43,g))}return{l:-1.2,p:-1.2,poch:.62*g*w,kuca:.20*g*w}}};
  const lezy={};
  /* czy ta osoba grająca może to teraz widzieć */
  const widac=q=>{const x=q.x-ja.x,z=q.z-ja.z,d=hypot(x,z);return q.jest&&!ja.jask&&(d<3||d<60&&(x*sin(ja.k)+z*cos(ja.k))/d>.35)};
  /* rulon pod pachą: rano w tę stronę, potem z powrotem do domu */
  function reczniki(dt){const h=HD();for(const id in TOW){const q=npc[id],O=OSOBY[id],m=TOW[id].g;if(!q)continue;const tak=dzisiaj().includes(id)&&h>=O.t0,s=st[id];if(s&&s.st!=='otrzasa'&&zaw[id]!==dzis)zaw[id]=ziel[id]=dzis;
      /* z daleka zajęcia nie są rysowane, więc liczą się od razu */if(!q.jest){if(q.zaj===ZAW[id])zaw[id]=ziel[id]=dzis;if(q.zaj===SEC[id])TOW[id].wzial=dzis;if(q.zaj===KLA[id])odl[id]=dzis}const suszy=q.zaj===SEC[id]&&(q.zajS||0)>.72;if(suszy)TOW[id].wzial=dzis;const poWszystkim=TOW[id].wzial===dzis&&q.zaj!==SEC[id]||h>O.out+1.8;if(tak&&h>O.out+3&&odl[id]!==dzis&&!widac(q))odl[id]=dzis;
      m.visible=tak&&zaw[id]===dzis&&!suszy&&!poWszystkim&&!ja.jask&&hypot(ja.x-a.x,ja.z-a.z)<130;
      let chce=tak&&!q.iz&&!q.wDomu&&(zaw[id]!==dzis?h<O.out&&q.zaj!==ZAW[id]:poWszystkim&&odl[id]!==dzis&&q.zaj!==KLA[id]);
      if(chce!==!!nies[id]&&(!widac(q)||zaw[id]===dzis&&TOW[id].wzial===dzis&&chce||!chce&&(q.zaj===ZAW[id]||q.zaj===KLA[id])))nies[id]=chce;
      /* rulon przy drzwiach */{const ma=tak&&odl[id]===dzis&&TOW[id].wzial===dzis&&h<24;let l=lezy[id];if(ma&&!l){const d=przyDrzwiach(id);l=lezy[id]=rulon(O.kol);l.position.set(d.x,d.y+.055,d.z);l.rotation.y=d.k+PI/2;l.vis=0;scena.add(l)}if(l){const d=przyDrzwiach(id),od=hypot(d.x-ja.x,d.z-ja.z),wid=!ja.jask&&od<40&&((d.x-ja.x)*sin(ja.k)+(d.z-ja.z)*cos(ja.k))/max(od,.1)>.35;if(!ma||h>O.out+2.6&&!wid)l.vis=0;else if(ma&&h<O.out+2.6)l.vis=1;l.visible=!!l.vis&&od<120&&!ja.jask}}
      if(nies[id]&&!rol[id]){const r=rol[id]=rulon(O.kol);r.scale.setScalar(1/q.s);q.b.m.add(r)}if(rol[id])rol[id].visible=!!nies[id];
      if(nies[id]&&q.jest){const R=q.b.rece?.[1],x=R?R.S.x-.055:-.24,y=.475,z=.05,C=q.b.chw?.[1];rol[id].position.set(x,y,z);rol[id].rotation.set(-.10,-.08,0);if(C&&!q.zaj){C.p.set(x-.012,y-.05,z+.075);C.w=max(C.w,1)}}}}
  /* ---------- kto dziś, w jakiej chwili ---------- */
  let dzis=null,lista=[];const dzisiaj=()=>{const d=dzien();if(d!==dzis){dzis=d;lista=kapiel(d)}return lista};
  const naBrzegu=id=>{const [x,z]=OSOBY[id].brz;return{x,z,k:atan2(OSOBY[id].tor.x-x,OSOBY[id].tor.z-z)}};
  function cel(id,h){const O=OSOBY[id],{x,z,a,b,v,kat=0}=O.tor,f=h*H_*v/sqrt((a*a+b*b)/2),c=cos(f)*a,s=sin(f)*b;return{x:x+c*cos(kat)+s*sin(kat),z:z-c*sin(kat)+s*cos(kat)}}
  function plan(id,C){const O=OSOBY[id];if(!O)return null;const h=C.h<5?C.h+24:C.h,d=C.dz-(C.h<5?1:0);if(h<O.t0||h>O.out+3||!(d===dzis?lista:kapiel(d)).includes(id))return null;const SU=O.wyc&&{...O.wyc,pilne:1,dokl:1,zaj:SEC[id]};
    if(C.proba)return h<O.out?{...naBrzegu(id),pilne:1,dokl:1}:h<O.out+.4?SU:null;if(st[id])return{...naBrzegu(id),pilne:1,dokl:1};
    if(sus[id]?.d===dzis)return SU?T-sus[id].t<25?SU:doDomu(id,C):null;if(h>=O.out-.06){/* nie zdążyło popływać, ale ręcznik wisi: trzeba po niego wrócić */if(zaw[id]===dzis)sus[id]={d:dzis,t:T};return null}
    return O.wyc&&ziel[id]!==dzis&&h<O.out-.4?{...O.wyc,pilne:1,dokl:1,v:O.v||1.5,zaj:ZAW[id]}:{...naBrzegu(id),pilne:1,dokl:1,v:O.v||1.5}}
  /* po kąpieli najpierw do domu, odłożyć ręcznik */
  function doDomu(id,C){const O=OSOBY[id];if(!O?.wyc||C.proba||TOW[id].wzial!==dzis||odl[id]===dzis&&npc[id].zaj!==KLA[id])return null;const h=C.h<5?C.h+24:C.h;if(h>O.out+3)return null;const c=npc[id].zajRz?.z===KLA[id]?T-npc[id].zajRz.u.t0:0;if(c>2.3){odl[id]=dzis;return null}return{...przyDrzwiach(id).st,pilne:1,dokl:1,v:1.4,zaj:KLA[id]}}
  const slychac=(q,co,g,v=1)=>{const s=gl_(q);if(s>0&&!ja.jask)graj(co,g*s,{v})};
  /* zwraca {v,po}, dopóki prowadzi: od brzegu, przez wodę, do brzegu */
  function tyk(id,q,dt,t){const O=OSOBY[id];if(!O)return null;let w=st[id];const h=HD(),jd=dzisiaj().includes(id);
    if(!w){if(!jd||h<O.t0||h>=O.out-.06||q.iz||q.wDomu||q.cel||G.cel(id))return null;const d=hypot(q.x-O.brz[0],q.z-O.brz[1]),poza=!q.jest||ja.jask,sz=O.wyc&&ziel[id]===dzis&&hypot(q.x-O.wyc.x,q.z-O.wyc.z)<.6;if(d>.55&&!sz&&!(poza&&h>O.t0+.95))return null;if(G.rozm(id))return null;
      w=st[id]={st:'wchodzi',t:T,f:0,fz:0,v:0,typ:'pion',pl:0,brodzi:0,p:0,kr:0,k:q.k};G.stop(q);if(sz)w.st='schodzi';else if(d>.55){const c=cel(id,h);q.x=c.x;q.z=c.z;w.st='plywa';w.pl=1}}
    const n=LUDZIE[id].i,rozm=G.rozm(id),blisko=hypot(q.x-ja.x,q.z-ja.z);w.f+=dt;w.t+=dt;
    const koniec=h>=O.out||!jd||q.cel||G.cel(id);if(koniec&&(w.st==='plywa'||w.st==='wchodzi'||w.st==='schodzi'))w.st='wraca',w.f=0;
    /* nikt nie patrzy: nie trzeba liczyć drogi krok po kroku */if(koniec&&(!q.jest||ja.jask)&&w.st!=='koniec'){Object.assign(q,naBrzegu(id));w.st='koniec'}
    let c=null,vm=0;const lad=w.st==='schodzi'||w.st==='podchodzi';const dno=W.ziemia(q.x,q.z),gb=LUSTRO-dno;
    /* między sznurem a wodą idzie się prosto po trawie */if(lad){c=w.st==='schodzi'?naBrzegu(id):O.wyc;vm=1.15;if(hypot(c.x-q.x,c.z-q.z)<(w.st==='schodzi'?.25:.12)||w.f>7){w.st=w.st==='schodzi'?'wchodzi':'koniec';w.f=0}}
    else if(w.st==='wchodzi'||w.st==='plywa'){c=cel(id,h);const d=hypot(c.x-q.x,c.z-q.z);if(w.st==='wchodzi'&&d<.5)w.st='plywa';vm=w.pl>.6?(w.st==='plywa'?min(1.3,O.tor.v*.6+d*1.2):.85):.62}
    else if(w.st==='wraca'){c=naBrzegu(id);vm=w.pl>.6?.95:.70;if(hypot(c.x-q.x,c.z-q.z)<.12){w.st='otrzasa';w.f=0;w.s0=0}}
    else if(w.st==='otrzasa'){if(w.f>(O.wyc?1.7:2.4)){w.st=O.wyc&&!q.cel&&!G.cel(id)?'podchodzi':'koniec';w.f=0}}
    if(w.st==='koniec'){if(O.wyc&&hypot(q.x-O.wyc.x,q.z-O.wyc.z)<.1)q.k=O.wyc.k;delete st[id];sus[id]={d:dzis,t:T};for(const i of [0,1])if(q.b?.chw)q.b.chw[i].w=0;q.y=W.grunt(q.x,q.z);G.stop(q);q.mysl=0;return null}
    if(rozm&&w.st!=='otrzasa'){c=null}
    /* ruch */let v=0;if(c){const ux=c.x-q.x,uz=c.z-q.z,d=hypot(ux,uz);v=min(vm,d/max(dt,.001));if(d>.001){q.x+=ux/d*v*dt;q.z+=uz/d*v*dt;w.kier=atan2(ux,uz)}}
    w.v=mix(w.v,v,1-exp(-dt*3));w.nur=0;const d2=LUSTRO-W.ziemia(q.x,q.z);w.pl=gl(.50,.66,d2/q.h);w.brodzi=gl(.10,.34,d2/q.h)*(1-w.pl);q.y=max(W.ziemia(q.x,q.z),LUSTRO-.60*q.h);
    const plyw=w.st==='plywa'&&!rozm;w.typ=w.st==='otrzasa'?'pion':plyw?O.typ:w.pl>.5&&w.v>.3&&!rozm?(O.typ==='oczy'?'oczy':'zabka'):O.typ==='oczy'?'oczy':'pion';
    /* na plecach płynie się głową do przodu, więc przodem ciała w przeciwną stronę */let kc=q.k;if(rozm)kc=atan2(ja.x-q.x,ja.z-q.z);else if(w.st==='otrzasa')kc=atan2(O.brz[0]-O.tor.x,O.brz[1]-O.tor.z);else if(O.typ==='chlapie'&&plyw){const l=npc[lista.includes('ines')?'ines':'maria'];kc=l&&st[l.id]?atan2(l.x-q.x,l.z-q.z):q.k}else if(O.typ==='grzbiet'&&plyw)kc=.9+h*.8;else if(w.kier!==undefined&&w.v>.05)kc=w.kier;
    if(O.typ==='oczy'&&blisko<11&&!rozm&&w.pl>.6){/* zauważony: patrzy, a z bliska znika pod wodą na chwilę */kc=atan2(ja.x-q.x,ja.z-q.z);w.nur=blisko<7&&(T%9)<2.6?-.30:-.03}
    q.k=obr(q.k,kc,1-exp(-dt*(w.pl>.5?1.7:4)));w.fz=(w.fz+dt*(w.typ==='kraul'?.62:w.typ==='zabka'?.46+.20*w.v:.5))%1;
    /* plusk */w.kr-=dt*(w.pl>.4?.55+w.v*1.1:w.brodzi*w.v*2.2);if(w.kr<=0&&d2>.08&&q.jest){w.kr=1;krag(q.x+(r()-.5)*.1,q.z+(r()-.5)*.1,w.nur<-.2?1.5:O.typ==='oczy'?.8:1);if(w.pl<.5&&w.v>.2)slychac(q,'chlup',.10)}
    const fl=(w.fz*2|0);if(fl!==w.fl){w.fl=fl;if(plyw&&w.typ==='kraul'&&blisko<45){const s=fl?-1:1;prysk(q.x+sin(q.k)*.75+cos(q.k)*s*.3,LUSTRO+.05,q.z+cos(q.k)*.75-sin(q.k)*s*.3,5,.7);slychac(q,'chlup',.12,.9)}else if(w.typ==='zabka'&&!fl)slychac(q,'chlup',.07,.75)}
    if(plyw&&O.typ==='chlapie'){const ch=(T/3.4+(q.f||0))%1;if(ch>.16&&w.ch<=.16&&blisko<45){prysk(q.x+sin(q.k)*.55,LUSTRO+.08,q.z+cos(q.k)*.55,16,1.05,sin(q.k)*1.7,cos(q.k)*1.7);krag(q.x+sin(q.k)*.6,q.z+cos(q.k)*.6,.9);slychac(q,'plusk',.12,1.15);}w.ch=ch}
    w.oczy=rozm||blisko<9&&!plyw?[kl(atan2(sin(atan2(ja.x-q.x,ja.z-q.z)-q.k),cos(atan2(ja.x-q.x,ja.z-q.z)-q.k)),-1.1,1.1),.05]:[.35*sin(T*.23+(q.f||0)*3),.04];
    q.robi=lad?null:w.st==='otrzasa'?OTRZASA(n):w.st==='wraca'?WYCHODZI(n):w.st==='wchodzi'&&w.pl<.6?WCHODZI(n):CZYN[id];
    if(w.st==='otrzasa'&&q.jest&&blisko<45){const s=sin(PI*kl(w.f/1.4,0,1));if(w.f<1.4&&(w.s0=(w.s0||0)+dt*70*s)>1){const i=w.s0|0;w.s0-=i;for(let j=0;j<i;j++){const g=r()*6.283,y=.25+r()*.65;kropla(q.x+cos(g)*.24*q.h,q.y+y*q.h,q.z+sin(g)*.24*q.h,cos(g)*(1.2+r()*1.6),.6+r()*1.4,sin(g)*(1.2+r()*1.6),.006+r()*.012)}}if(!w.szum){w.szum=1;slychac(q,'plusk',.15);setTimeout(()=>slychac(q,'chlup',.12),260)}}
    /* odzywa się z wody */if(blisko<13&&!ja.jask&&!rozm&&G.wolno()&&w.st==='plywa'&&w.f>1.5){const py=P.bano??={};if(py[id]!==dzis&&!(gadal>T)){py[id]=dzis;gadal=T+9;zapisz();rzuca(id,...Z_WODY[id]);q.mowi=1.7}}
    if(w.st==='otrzasa'&&PO_KAPIELI[id]&&blisko<11&&w.f>1.5&&!w.po){w.po=1;if(G.wolno())rzuca(id,...PO_KAPIELI[id])}
    const zyw=w.pl<.5&&w.st!=='otrzasa'?min(1,w.v/.7):0;q.krok+=w.v*dt*2.4;q.ide=zyw;if(lad)return{v:zyw};
    return{v:zyw,po:()=>{if(!q.jest)return;const z=q.b.m;if(w.st==='otrzasa'){const s=sin(PI*kl(w.f/1.4,0,1));z.rotation.set(.16*s,q.k+.30*s*sin(w.f*31),.20*s*sin(w.f*31+.9),'YXZ');return}w.t=T;w.mokro=d2>.05;ulozPlywaka(q,w,dt)}}}
  let gadal=0;
  /* druga osoba grająca pływa: to samo ułożenie ciała */const inni={};
  function osoba(i,q,dt){const s=G.strefa(q.x,q.z),dno=s?W.ziemia(q.x,q.z):0,w=inni[i];if(!s||q.jest===false||s.y-dno<.72||q.y>s.y-.55){if(w){if((w.pl=max(0,w.pl-dt*3))<=0){delete inni[i];q.lustro=undefined;if(q.b?.chw)for(const c of q.b.chw)c.w=0}}else return;if(!inni[i])return}
    const u=inni[i]??={pl:0,fz:0,p:0,kr:0,x:q.x,z:q.z,v:0};q.lustro=s?s.y:q.lustro;if(s)u.pl=min(1,u.pl+dt*2.5);u.v=mix(u.v,hypot(q.x-u.x,q.z-u.z)/max(dt,.001),1-exp(-dt*4));u.x=q.x;u.z=q.z;u.typ=u.v>.35?'zabka':'pion';u.fz=(u.fz+dt*.62)%1;u.t=T;if((u.kr-=dt*(.5+u.v))<=0&&s?.y===LUSTRO){u.kr=1;krag(q.x,q.z,1)}ulozPlywaka(q,u,dt)}
  return{plan,tyk,osoba,krag,prysk,recznik:{wLapach,rulon},stan:()=>({dzis,lista:dzisiaj(),st}),wWodzie:id=>!!st[id],
    tykSam(dt){if(!zb)zbuduj();T+=dt;tykWody(dt);reczniki(dt);const od=hypot(ja.x-a.x,ja.z-a.z);for(const id in TOW){const g=TOW[id].g,q=npc[id],m=SEC[id].siatka;if(m&&q?.zaj===SEC[id])m.visible=(q.zajS||0)>.72;if(g.visible&&od<40)g.rotation.x=.045*sin(T*1.1+OSOBY[id].tw*9)+.02*sin(T*2.3)}},
    wola(id){const Z=ZAPROSZENIA[id],h=HD();if(!Z||!dzisiaj().includes(id)||h>OSOBY[id].t0+1||h<5.5||st[id]||zaw[id]===dzis)return null;const py=P.bano??={};if(py['z'+id]===dzis)return null;py['z'+id]=dzis;return Z},
    oferty(daje,patrzy,of,wn){if(wn||hypot(ja.x-a.x,ja.z-a.z)>9)return;for(const id in TOW)if(TOW[id].g.visible){const p=TOW[id].p;daje(patrzy(p.x,p.y-.26,p.z,3,.30,[.30,.30,.26])*.98,()=>of('la toalla','ręcznik','',()=>{poznaj('la toalla','ręcznik',null,true);DZ.szum?.()}))}},
    opcje(id){const py=P.bano??={},l=[],O=OSOBY[id];if(st[id]&&py['f'+id]!==dzis)l.push({es:'¿Está fría el agua?',pl:'Zimna ta woda?',f:()=>{py['f'+id]=dzis;zapisz();lubGo(id,.3);mow(id,...ZIMNA[id])}});
      const zna=Object.keys(py).some(k=>OSOBY[k])||hypot(ja.x-28,ja.z-76)<40;if(!st[id]&&zna&&py['p'+id]!==dzis){if(O)l.push({es:'¿Te bañas en el lago?',pl:'Kąpiesz się w jeziorze?',f:()=>{py['p'+id]=dzis;zapisz();mow(id,...CZY_PLYWA[id])}});else if(LUDZIE[id]&&id!=='duende')l.push({es:'¿Quién se baña en el lago?',pl:'Kto kąpie się w jeziorze?',f:()=>{py['p'+id]=dzis;zapisz();mow(id,...(KTO[id]||KTO['*']))}})}return l},
    cele(){const l=[];if(hypot(ja.x-a.x,ja.z-a.z)<45){const e=(es,pl,p,R,x)=>l.push({es,pl,p,q:p,r:R,...x});for(const id in TOW)if(TOW[id].g.visible)e('la toalla','ręcznik',V(TOW[id].p.x,TOW[id].p.y-.28,TOW[id].p.z),.26,{dal:26});e('la cuerda','sznur, lina',na(.08),.06,{drobne:1,dal:10})}
      for(const id in OSOBY)if(npc[id]?.zaj===SEC[id]&&npc[id].jest){const q=npc[id];l.push({es:'la toalla','pl':'ręcznik',p:V(q.x+sin(q.k)*.4,q.y+.6*q.h,q.z+cos(q.k)*.4),r:.2,zyje:1,dal:20})}return l}}}
export const SLOWA_BANO=()=>[['la toalla','ręcznik'],['nadar','pływać'],['flotar','unosić się na wodzie'],['salpicar','chlapać, pryskać'],['secarse','wycierać się'],['sacudirse','otrząsać się'],['bañarse','kąpać się'],['la orilla','brzeg'],['mojado','mokry']];
