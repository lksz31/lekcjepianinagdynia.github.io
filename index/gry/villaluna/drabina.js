/* Drabiny: kto kliknie, wchodzi szczebel po szczeblu, ręka za ręką; nikt nie przeskakuje od razu na górę.
   Do przodu – wyżej, do tyłu – niżej, a bez klawiszy wspinaczka trwa dalej sama. Po sieci idzie numer drabiny (pole „dr”). */
import {THREE} from './silnik.js';
const {sin,cos,atan2,hypot,min,max,floor,abs,PI,sign}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),gl=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
export const DRABINY=[],SZCZEBEL=.30;
/* st: podstawa, sz: szczyt poręczy, podl: wysokość podłogi u góry, przed: miejsce na ziemi, gora: miejsce na podłodze (wszystko w świecie); od: jak daleko od drabiny trzyma się ciało;
   k: w którą stronę patrzy ten, kto się wspina – podać, gdy na górze schodzi się z drabiny tyłem albo bokiem */
export function dodajDrabine({es,pl,st,sz,podl,przed,gora,od=.40,k=atan2(gora.x-przed.x,gora.z-przed.z)}){
  const v=sz.clone().sub(st),u=v.clone().divideScalar(v.y),na=y=>st.clone().addScaledVector(u,y-st.y),cofnij=p=>p.add(V(-sin(k)*od,0,-cos(k)*od)),a=cofnij(na(st.y+.02)),b=cofnij(na(podl-.12));
  const P=[przed.clone(),a,b,gora.clone()],L=[0];for(let i=1;i<4;i++)L.push(L[i-1]+P[i].distanceTo(P[i-1]));
  const d={es,pl,st,sz,podl,k,u,na,P,L,nr:DRABINY.length,maks:floor((podl-st.y-.05)/SZCZEBEL)};DRABINY.push(d);return d}
export const gdzie=(d,s)=>{let i=1;while(i<3&&s>d.L[i])i++;return d.P[i-1].clone().lerp(d.P[i],max(0,min(1,(s-d.L[i-1])/(d.L[i]-d.L[i-1]))))};
/* dłoń: trzyma co drugi szczebel, a gdy jest już za nisko, sięga po następny; powyżej podłogi trzyma poręcz */
function dlon(d,y,i){const n=(y-d.st.y)/SZCZEBEL,u=(n-i)/2,c=floor(u),e=gl(.58,.98,u-c),m=max(0,2*(c+e)+i),yy=d.st.y+m*SZCZEBEL,p=d.na(min(yy,d.sz.y-.06)),por=gl(d.maks-.3,d.maks+.5,m),luz=sin(e*PI)*.09*(1-por),w=(i?1:-1)*(.15+.08*por);
  return p.add(V(-cos(d.k)*w-sin(d.k)*(.03+luz),.02,sin(d.k)*w-cos(d.k)*(.03+luz)))}
export function stworzDrabiny({ja,DZ,poznaj,stop=()=>{}}){
  let mam=null;
  function start(d,kier){if(mam)return;stop();const s=kier>0?0:d.L[3];mam=ja.drab={d,s,kier,t:0,x:ja.x,y:ja.y,z:ja.z,k0:ja.k,g0:ja.g,szcz:-1};ja.idzie=null;ja.vx=ja.vz=0;poznaj(d.es,d.pl,null,true)}
  const koniec=()=>{const m=mam;mam=null;ja.drab=null;ja.dobre=[ja.x,ja.z,ja.y];return m};
  return{start,jest:()=>!!mam,
    oferty(daje,patrzy,of){if(mam)return;for(const d of DRABINY){if(abs(d.st.x-ja.x)>12||abs(d.st.z-ja.z)>12)continue;if(d.zam?.())continue;const g=ja.y>d.podl-.9;if(ja.y>d.podl+1.6)continue;
      if(g){const p=d.na(d.podl+.45);daje(patrzy(p.x,p.y-.2,p.z,2.3,.45,[.7,.6,.42]),()=>of(d.es,d.pl,'Baja',()=>start(d,-1)))}
      else if(abs(ja.y-d.P[0].y)<1.6){const p=d.na(ja.y+1.15),w=patrzy(p.x,p.y,p.z,2.7,.55,[1.1,2.1,.5]);patrzy.c=[d.P[0].x,d.P[0].z,1.15];daje(w,()=>of(d.es,d.pl,'Sube',()=>start(d,1)))}}},
    idz(dt,b,zajete){const m=mam,d=m.d;m.t+=dt;const y0=ja.y,e=gl(0,.55,m.t);
      if(m.t<.55){const p=gdzie(d,m.s);ja.x=m.x+(p.x-m.x)*e;ja.z=m.z+(p.z-m.z)*e;ja.y=m.y+(p.y-m.y)*e;ja.k=m.k0+atan2(sin(d.k-m.k0),cos(d.k-m.k0))*e;ja.g=m.g0+((m.kier>0?.16:-.34)-m.g0)*e;return 0}
      const kr=zajete?0:abs(b)>.25?sign(b):m.kier;if(kr)m.kier=kr;const na=m.s>d.L[1]&&m.s<d.L[2];m.s+=kr*dt*(na?.92*(1+.28*sin(((ja.y-d.st.y)/SZCZEBEL)*PI*2)):1.5);
      if(m.s<=0&&kr<0||m.s>=d.L[3]&&kr>0){const p=d.P[kr>0?3:0];ja.x=p.x;ja.z=p.z;ja.y=p.y;DZ.krok(kr>0?'most':'');koniec();return 0}
      const p=gdzie(d,m.s),n=floor((p.y-d.st.y)/SZCZEBEL),bok=na?sin((p.y-d.st.y)/SZCZEBEL*PI)*.022:0;ja.x=p.x+cos(d.k)*bok;ja.z=p.z-sin(d.k)*bok;ja.y=p.y;if(na&&n!==m.szcz){m.szcz=n;DZ.krok('most')}ja.vx=ja.vz=0;return abs(ja.y-y0)/max(dt,.001)*.6},
    /* własne łapy; null: nie trzymają */
    dlonie(){const m=mam;if(!m)return null;const d=m.d;if(m.s<d.L[1]-.35||m.s>d.L[2]+.45||m.t<.3)return null;return{p:[dlon(d,ja.y+1.32,0),dlon(d,ja.y+1.32,1)],k:d.k}},
    /* ktoś inny na drabinie: figura po rusz, łapy na szczeblach */
    postac(q,nr,dt){const d=DRABINY[nr];if(!d)return 0;const v=abs(q.y-(q.dry??q.y))/max(dt,.001);q.dry=q.y;q.krok+=v*dt*4.4;q.drk=d.k;return min(.8,v)},
    lapy(q,nr){const d=DRABINY[nr],C=q.b.chw;if(!d||!C||q.y<d.st.y-.2)return;for(const i of [0,1]){const p=dlon(d,q.y+q.h*.80,i),X=p.x-q.x,Z=p.z-q.z,s=sin(-q.k),c=cos(-q.k);C[i].p.set((X*c+Z*s)/q.s,(p.y-q.y)/q.s,(-X*s+Z*c)/q.s);C[i].w=1}},
    pole:()=>mam?{dr:mam.d.nr}:{}}}
