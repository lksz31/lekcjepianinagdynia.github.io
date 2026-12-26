/* Mostek na mogot z latarnią: stary, wpół zniszczony. Brakuje desek, jedna poręcz pękła i zwisa, a całość kołysze się pod każdym krokiem
   dużo mocniej niż wielki most nad kanionem. Ruch liczy się tu, a karta graficzna wygina według niego deski i liny (jak w most.js).
   Nikt z niego nie spada: po bokach trzymają liny, a przez dziury robi się po prostu większy krok. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {lina} from './most.js';
import {MOSTEK,naMostku} from './mogot.js';
const {THREE,V,mix,kl,gl,rng,daj,grupa,walec,decha,scena,spokojnie,cele,mat,MORZE}=X,{sin,cos,PI,abs,min,max,hypot,pow,exp}=Math;
const N=22,A=MOSTEK.a,B=MOSTEK.b,L=A-B,XM=MOSTEK.x,uMk={value:Array.from({length:N+1},()=>V())},dy=new Float32Array(N+1),vy=new Float32Array(N+1),sila=new Float32Array(N+1);
let b1=0,v1=0,b2=0,v2=0,sk=0,vs=0,prz=0,reszta=0,odl=0;
const st=z=>kl((A-z)/L,0,1),zS=s=>A-s*L,wis=s=>mix(MOSTEK.ya,MOSTEK.yb,s)-1.30*(1-pow(s*2-1,2)),nach=s=>((MOSTEK.yb-MOSTEK.ya)+1.30*4*(s*2-1)*1)/L;
export const poziomMostku=z=>wis(st(z))+ruchMostku(z).y;
/* o ile deski w tym miejscu są niżej, przesunięte w bok i przechylone */
export function ruchMostku(z){const t=st(z)*N,i=min(N-1,t|0),a=uMk.value[i],b=uMk.value[i+1],f=t-i;return{y:mix(a.x,b.x,f),x:mix(a.y,b.y,f),p:mix(a.z,b.z,f)}}
/* chodzący: [{x,z,krok,v}]; wiatr 0–1 */
export function tykMostku(dt,l,wiatr){PETA.tyk(dt,l);if(spokojnie)return;const s=1/90;reszta=min(.2,reszta+dt);
  while(reszta>=s){reszta-=s;prz+=s;sila.fill(0);let p1=0,p2=0,ps=0;
    for(const q of l){const t=st(q.z)*N,i=min(N-1,Math.floor(t)),f=t-i,m=min(1,q.v/3.8),F=17*(1+m*.95*sin(q.krok*2)),e=t/N;sila[i]+=F*(1-f);sila[i+1]+=F*f;const k=m*sin(q.krok)*.62;p1+=k*sin(e*PI);p2+=k*.8*sin(e*2*PI);ps+=(q.x-XM)*1.6*sin(e*PI)}
    for(let i=1;i<N;i++)vy[i]+=(150*(dy[i-1]-2*dy[i]+dy[i+1])-19*dy[i]-1.25*vy[i]-sila[i])*s;for(let i=1;i<N;i++)dy[i]+=vy[i]*s;
    const w=(.16+.75*wiatr*wiatr)*(sin(prz*1.55)+.6*sin(prz*2.7+1)+.4*sin(prz*.71));v1+=(-3.6*b1-.42*v1+w*.62+p1)*s;b1+=v1*s;v2+=(-11*b2-.7*v2+w*.25*sin(prz*.9)+p2)*s;b2+=v2*s;vs+=(-26*sk-2.2*vs-ps*3.2+v1*2.2)*s;sk+=vs*s}
  for(let i=0;i<=N;i++){const e=i/N,k=sin(e*PI),o=uMk.value[i];o.x=max(-1.1,dy[i]);o.y=kl(b1,-.62,.62)*k+kl(b2,-.25,.25)*sin(e*2*PI);o.z=kl(sk,-.24,.24)*k+o.y*.16}}
export function tupnijMostek(z){const i=Math.round(st(z)*N);for(let k=-1;k<2;k++)if(i+k>0&&i+k<N)vy[i+k]-=k?.6:1.2;v1+=.25*(Math.random()<.5?-1:1)}
const RUCH=`uniform vec3 uMk[${N+1}];vec3 ruszaj(vec3 p){float t=clamp((${A.toFixed(3)}-p.z)/${L.toFixed(3)},0.,1.)*${N}.;int i=int(min(t,${N-1}.));vec3 d=mix(uMk[i],uMk[i+1],t-float(i));float r=p.x-${XM.toFixed(1)};return p+vec3(d.y,d.x+r*d.z,0.);}`;
const wgiety=s=>{s.uniforms.uMk=uMk;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+RUCH).replace('#include <begin_vertex>','vec3 transformed=ruszaj(position);')};
const zywy=m=>{const q=m.clone();q.onBeforeCompile=wgiety;q.customProgramCacheKey=()=>'mostek'+m.type;return q},DEP=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});DEP.onBeforeCompile=wgiety;DEP.customProgramCacheKey=()=>'mostekG';
/* deska, która już ledwo się trzyma: urywa się pod pierwszą osobą i spada do morza */
const PETA={g:null,s:.735,stan:0,v:0,k:0,plusk:null,ups:null,tyk(dt,l){const g=this.g;if(!g||this.stan===2)return;if(!this.stan){const r=ruchMostku(zS(this.s));g.position.set(XM+r.x,wis(this.s)+r.y,zS(this.s));g.rotation.z=r.p;for(const q of l)if(abs(st(q.z)-this.s)*L<.22){this.stan=1;this.v=.4;this.ups?.(q);break}return}
  this.v-=9.8*dt;g.position.y+=this.v*dt;g.rotation.x+=dt*2.1;g.rotation.z+=dt*1.3;if(g.position.y<MORZE){this.stan=2;g.visible=false;this.plusk?.(g.position.x,g.position.z)}}};
export {PETA};
export function mostek(){
  const r=rng(4177),y=wis,por=(s,q)=>y(s)+.98+.34*pow(abs(s*2-1),3)-(q>0?.10*sin(s*PI):0),DR=[[.72,.72,.74],[.60,.61,.62],[.84,.80,.74],[.68,.63,.56],[.52,.53,.55],[.78,.70,.60]],LI=0xb0966c;
  /* dziury między deskami: [od, do] w ułamku długości */
  const DZIURY=[[.205,.232],[.318,.372],[.518,.590],[.628,.652],[.812,.846]],dziura=s=>DZIURY.some(([a,b])=>s>a&&s<b),peka=[.405,.665];
  const g=grupa(()=>{let s=.006,nr=0;const wiesz=[.004];let od=0;
    const deska=(s,sz,dl,x,kr,ob,kol,dol=0)=>daj('drewno',decha(dl,.038+r()*.014,sz),XM+x,y(s)-.02-dol,zS(s),kr,Math.atan(nach(s))*-1+(r()-.5)*.07,ob,kol);
    while(s<.994){const sz=.16+r()*.13,m=s+sz/2/L;if(dziura(m)||abs(m-PETA.s)<.013){s+=sz/L;od+=sz;continue}
      const k=r(),kol=new THREE.Color(...DR[r()*DR.length|0]).multiplyScalar(.66+r()*.40),kr=(r()-.5)*(r()<.22?.22:.07),dl=1.16+(r()-.5)*.20,x=(r()-.5)*.08;
      if(k<.10)deska(m,sz,dl*(.44+r()*.2),(r()<.5?-1:1)*dl*.24,kr*1.6,(r()-.5)*.10,kol,.01);                                   // została połowa
      else if(k<.17){const c=(r()-.5)*.3;deska(m,sz,dl/2-c-.02,(dl/2+c)/2+.01,kr,.05,kol);deska(m,sz,dl/2+c-.02,-(dl/2-c)/2-.01,kr+.05,-.09,kol,.02)}   // pęknięta
      else if(k>.955&&nr>4)deska(m,sz,dl+.05,x,kr*.3,0,new THREE.Color(1.30,1.10,.82));                                            // ktoś kiedyś wstawił nową
      else deska(m,sz,dl,x,kr,(r()-.5)*.05,kol);
      for(const e of [-1,1])if(k>.17&&r()<.7)daj('zelazo',new THREE.CircleGeometry(.011,5).rotateX(-PI/2),XM+e*(.50+(r()-.5)*.04),y(m)+.026,zS(m));
      s+=(sz+.014+r()*.035)/L;od+=sz;nr++;if(od>.95+r()*.3){wiesz.push(s);od=0}}
    wiesz.push(.997);
    const P=(f,x,a=0,b=1,n=22)=>Array.from({length:n+1},(_,i)=>{const s=mix(a,b,i/n);return V(XM+(typeof x==='function'?x(s):x),f(s),zS(s))});
    // liny nośne pod deskami; w dużej dziurze widać tylko je
    for(const q of [-1,1]){lina(P(s=>y(s)-.070,q*.50),.024,LI,6,.14);lina(P(s=>y(s)-.066,s=>q*.44+.02*sin(s*50)),.011,0x9a8258,5,.09)}
    // lewa poręcz cała, choć obwisła; prawa pękła w środku i oba końce wiszą
    lina(P(s=>por(s,-1),-.70),.028,LI,8,.18);lina(P(s=>mix(y(s),por(s,-1),.48)-.05*abs(sin(s*21)),-.63),.013,0xa08a5c,5,.09);
    lina([...P(s=>por(s,1),.70,0,peka[0],10),V(XM+.76,por(peka[0],1)-.55,zS(peka[0]+.018)),V(XM+.74,y(peka[0])-.25,zS(peka[0]+.022)),V(XM+.77,y(peka[0])-1.15,zS(peka[0]+.019))],.028,LI,8,.18);
    lina([V(XM+.73,y(peka[1])-1.75,zS(peka[1]-.012)),V(XM+.78,y(peka[1])-.7,zS(peka[1]-.016)),V(XM+.75,por(peka[1],1)-.45,zS(peka[1]-.012)),...P(s=>por(s,1),.70,peka[1],1,8)],.028,LI,8,.18);
    // rozplecione końce
    for(const [s,d] of [[peka[0]+.019,1.15],[peka[1]-.012,1.75]])for(let i=0;i<6;i++){const a=i*1.05;lina([V(XM+.76,y(s)-d+.04,zS(s)),V(XM+.76+cos(a)*.04,y(s)-d-.08,zS(s)+sin(a)*.04),V(XM+.76+cos(a)*.05,y(s)-d-.20-r()*.08,zS(s)+sin(a)*.055)],.006,0xa89064,4,.05)}
    // wieszaki od poręczy do liny nośnej; tam, gdzie poręczy nie ma, zostały urwane sznurki
    for(const s of wiesz)for(const q of [-1,1]){const l=(r()-.5)*.06/L*10,brak=q>0&&s>peka[0]-.01&&s<peka[1]+.01;if(brak){if(r()<.75)lina([V(XM+.50,y(s)-.08,zS(s)),V(XM+.62,y(s)-.02,zS(s)),V(XM+.64,y(s)-.28-r()*.5,zS(s)+(r()-.5)*.1)],.010,0xa08a5c,5,.08);continue}
      if(r()<.12)continue;const gr=por(s,q);lina([V(XM+q*.70,gr+.03,zS(s+l*.01)),V(XM+q*(.62+(r()-.5)*.03),mix(y(s),gr,.5),zS(s)),V(XM+q*.53,y(s)-.10,zS(s))],.0115,0xa89064,5,.08);daj('lina',walec(.040,.040,.065,8).rotateX(PI/2),XM+q*.70,gr,zS(s),0,0,0,0x94784c);daj('lina',new THREE.SphereGeometry(.026,7,5),XM+q*.535,y(s)-.07,zS(s),0,0,0,0x94784c)}
    // deski, które oderwały się z jednej strony i wiszą na sznurku
    for(const [s,q,k] of [[.33,-1,1.25],[.575,1,1.42],[.838,-1,1.1]]){const sz=.20;daj('drewno',decha(1.10,.04,sz),XM+q*(.50-cos(k)*.55),y(s)-.10-sin(k)*.55,zS(s),0,.12,q*k,new THREE.Color(...DR[1]).multiplyScalar(.8))}
    // łata z grubego sznura: ktoś obwiązał pęknięte miejsce
    for(const [s,q] of [[.45,-1],[.70,-1],[.15,1]])for(let i=0;i<6;i++)daj('lina',new THREE.TorusGeometry(.036,.012,5,10),XM+q*.70,por(s,q)+(i%2)*.002,zS(s)+i*.021,0,(r()-.5)*.2,0,0xd8c090)});
  g.traverse(m=>{if(!m.isMesh)return;const zy=Q=>Q.zywyM??=zywy(Q);m.material=zy(m.material);m.customDepthMaterial=DEP;m.frustumCulled=false});scena.add(g);
  PETA.g=grupa(()=>daj('drewno',decha(1.14,.04,.21),0,-.02,0,.09,0,.04,new THREE.Color(.70,.62,.52)));scena.add(PETA.g);
  // słupy: krzywe, jeden pęknięty i podparty; od lądu odciągi do kołków, od strony skały liny obwiązane wokół głazu
  for(const [z0,e] of [[A,1],[B,-1]])for(const q of [-1,1]){const zl=e>0&&q>0,x=XM+q*.78,z=z0+e*.12,h=zl?1.02:1.52+r()*.16,gr=W.ziemia(x,z),k=(r()-.5)*.10+(zl?.12:0),yg=MOSTEK[e>0?'ya':'yb'];daj('kora',walec(zl?.075:.085,.125,yg+h-gr+.5,9),x,(yg+h+gr-.5)/2,z,r()*3,k,-e*q*.03,0x9a8a78);
    if(zl){/* odłamany czubek wisi na drzazgach, a słup podpiera żerdź */daj('kora',walec(.07,.078,.58,9),x+.20,yg+1.08,z+.10,0,.5,-1.05,0x9a8a78);const gx=x+.62,gz=z+.85;daj('kora',new THREE.CylinderGeometry(.045,.05,1.55,7),(x+gx)/2,(yg+.86+W.ziemia(gx,gz))/2+.05,(z+gz)/2,0,-.62,.42,0x8a7a62)}
    for(let i=0;i<4;i++)daj('lina',new THREE.TorusGeometry(.112,.019,5,12).rotateX(PI/2),x,min(yg+h-.1,por(e>0?0:1,q))-.08+i*.038,z,0,(r()-.5)*.12,0,0xb8a070);for(let i=0;i<3;i++)daj('lina',new THREE.TorusGeometry(.128,.017,5,12).rotateX(PI/2),x,yg-.05+i*.034,z,0,(r()-.5)*.1,0,0x94784c);
    if(e>0){const kx=x+q*.55,kz=z0+2.3,ky=W.ziemia(kx,kz);lina([V(x,yg+min(h-.1,1.28),z),V((x+kx)/2,mix(yg+1.2,ky,.5)-.06,(z+kz)/2),V(kx,ky+.14,kz)],.020,0xb8a070,6,.16);daj('kora',walec(.045,.065,.52,7),kx,ky+.10,kz,0,.35,0,0x8a7a62);X.przeszkody.push({x:kx,z:kz,r:.10})}
    X.przeszkody.push({x,z,r:.10})}
  daj('drewno',decha(1.5,.09,.34),XM,MOSTEK.ya+.0,A+.12,0,0,0,0x8a7c68);daj('drewno',decha(1.5,.09,.34),XM,MOSTEK.yb+.0,B-.12,0,0,0,0x8a7c68);
  for(const q of [-1,1])W.sciany.push({x1:XM+q*.78,z1:A-.35,x2:XM+q*.78,z2:B+.35,r:.08,y:MOSTEK.yb});
  W.podlogi.push({x:XM,z:(A+B)/2,a:.70,b:L/2+.1,c:1,s:0,get y(){return poziomMostku(W.MOSTX.z)},most:1});
  const c=(es,pl,p,r,dal)=>cele.push({es,pl,p,q:p.clone().add(V(0,.1,0)),r,dal});c('el puente colgante','most wiszący',V(XM,y(.5)+.5,zS(.5)),1.4,70);c('la tabla rota','złamana deska',V(XM+.4,y(.575)-.5,zS(.575)),.3,9);c('la cuerda rota','zerwana lina',V(XM+.75,y(peka[0])-.3,zS(peka[0]+.02)),.3,9);c('el hueco','dziura, przerwa',V(XM,y(.555),zS(.555)),.25,7);c('el poste','słup',V(XM-.78,MOSTEK.ya+.9,A+.12),.2,9);c('el abismo','przepaść',V(XM,-14,-67),4,40)}
