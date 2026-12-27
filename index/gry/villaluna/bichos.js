/* Małe zwierzęta w łapie (życzenie OP: „ma się móc łapać więcej małych zwierząt w ręce”). Bierze się te same, które chodzą po trawie, murkach i pniach (robaczki.js):
   klik albo przytrzymanie, a potem klik odkłada je tam, gdzie się patrzy. W łapie każde żyje po swojemu: ślimak sunie po dłoni, biedronka idzie na czubek palca
   i odlatuje, konik polny i żaba w końcu skaczą, jaszczurka ucieka. Os, pająków i myszy się nie bierze. Druga osoba widzi je w łapie (pole en: '~nazwa', enmano.js). */
import {THREE,V,grupa,scena,kl,gl,mix} from './silnik.js';
import * as W from './swiat.js';
import {wzor,ozywNogi} from './robaczki.js';
const {sin,cos,PI,min,max,hypot,abs,atan2,random}=Math,miek=t=>t*t*(3-2*t);
/* s – wielkość w łapie, r – jak daleko chodzi po dłoni, v – tempo, z – z jakiej odległości się bierze, ile – po ilu sekundach samo odchodzi (0: czeka na odłożenie), jak – lot, skok, bieg;
   zd – co się czuje, sl – słowo, ko – zdanie i słowo na koniec */
export const ZYWE={
 mariquita:{s:.62,r:.026,v:.016,ile:[13,20],jak:'lot',zd:'Me hace cosquillas en la palma.',sl:['las cosquillas','łaskotki'],ko:['Ha subido hasta la punta del dedo y ha echado a volar.','echar a volar','odlecieć, wzbić się']},
 mariposa:{s:.80,r:0,v:0,ile:[9,15],jak:'lot',zd:'No pesa nada.',sl:['pesar','ważyć'],ko:['Se ha ido con el viento.','el viento','wiatr']},
 saltamontes:{s:.80,r:0,v:0,z:1.35,ile:[6,11],jak:'skok',zd:'Tiene las patas dobladas. Va a saltar.',sl:['saltar','skakać'],ko:['¡Qué salto!','el salto','skok']},
 grillo:{s:.85,r:0,v:0,z:1.35,ile:[8,14],jak:'skok',zd:'Mueve las antenas. No canta si lo miran.',sl:['la antena','antena; czułek'],ko:['Ha vuelto a la hierba.','la hierba','trawa']},
 rana:{s:.74,r:0,v:0,ile:[11,18],jak:'skok',zd:'Está fría y resbala.',sl:['resbalar','ślizgać się'],ko:['Se me ha escurrido entre los dedos.','escurrirse','wyślizgnąć się']},
 lagartija:{s:.72,r:0,v:0,ile:[8,14],jak:'bieg',zd:'Tiene la barriga caliente del sol.',sl:['la barriga','brzuch'],ko:['Ya no está. ¡Qué rápida!','rápido','szybki']},
 caracol:{s:.78,r:.024,v:.0045,ile:0,zd:'Va despacio y deja un rastro en la palma.',sl:['el rastro','ślad']},
 babosa:{s:.72,r:.022,v:.004,ile:0,zd:'Me deja la mano pegajosa.',sl:['pegajoso','lepki']},
 oruga:{s:.66,r:.022,v:.008,ile:0,zd:'Se encoge y se estira.',sl:['encogerse','kurczyć się']},
 gusano:{s:.72,r:.018,v:.005,ile:0,zd:'Es blando y no para quieto.',sl:['quieto','nieruchomy, spokojny']},
 lombriz:{s:.62,r:.016,v:.005,ile:0,zd:'Con la punta busca la tierra.',sl:['la tierra','ziemia']},
 escarabajo:{s:.70,r:.024,v:.014,ile:0,zd:'La espalda le brilla como el metal.',sl:['brillar','błyszczeć']}};
const SKRZYDLA={mariposa:1};
/* jedno stworzenie do trzymania: te same siatki co na ziemi, z nogami poruszanymi przebytą drogą */
export function zywe(n){const G=new THREE.Group(),aD=new THREE.InstancedBufferAttribute(new Float32Array(1),1);aD.setUsage(THREE.DynamicDrawUsage);const g=grupa(wzor(n)),I=new THREE.Matrix4();
  for(const m of g.children){m.geometry.setAttribute('aDr',aD);const i=new THREE.InstancedMesh(m.geometry,ozywNogi(m.material,n),1);i.setMatrixAt(0,I);i.frustumCulled=false;i.castShadow=false;i.receiveShadow=true;G.add(i)}
  G.scale.setScalar(ZYWE[n].s);return{G,droga(d){aD.array[0]=d;aD.needsUpdate=true}}}
export function stworzBichos({ja,kam,P,DZ,poznaj,doSiebie,kartka,zapisz,wybierz,otwarte,wolne,robaczki,miejsce,uzyj}){
  let q=null,czas=0;const _e=new THREE.Euler(),_a=V(),_x=V(),_z=V(),lec=[];
  const pion=()=>kam.aspect<1,zK=(o,x,y,z)=>o.set(x,y,z).applyQuaternion(kam.quaternion).add(kam.position);
  const zaj=()=>hypot(ja.vx||0,ja.vz||0);
  function wez(r){if(!r||!ZYWE[r.n])return false;if(!wolne()){doSiebie('Con las manos ocupadas, no puedo.');return false}if(q)odloz();const D=ZYWE[r.n];if(!robaczki.wez(r))return false;if(ja.narz!=='mano')wybierz('mano',true);
    const b=zywe(r.n);scena.add(b.G);q={n:r.n,r,D,b,t:0,od:V(r.px??r.x,r.py??r.y,r.pz??r.z),a:random()*6,x:0,z:0,dr:0,k:random()*6,st:0,idz:1,ile:D.ile?D.ile[0]+random()*(D.ile[1]-D.ile[0]):0};
    DZ.wez();const [es,pl]=robaczki.imie(r.n);poznaj(es,pl,null,true);P.bich??=[];if(!P.bich.includes(r.n))P.bich.push(r.n);if(P.bich.length===1&&!P.bichK){P.bichK=1;setTimeout(()=>q&&kartka('Un toque y lo dejas en el suelo.',es,5200),5200)}zapisz();return true}
  /* gdzie leży na dłoni i jak jest zwrócone */
  function uloz(){const w=pion(),ch=sin(ja.krok*2)*.005*min(1,zaj()/2),f=miek(gl(0,.45,q.t)),wy=(1-f)*.10,h=q.poz??=V();zK(h,w?.050:.085,(w?-.150:-.150)-wy+ch+sin(czas*1.3)*.002,-.42);q.dlon=(q.dlon||V()).copy(h);
    _z.set(sin(ja.k),0,cos(ja.k));_x.set(-cos(ja.k),0,sin(ja.k));/* układ dłoni: x w prawo, z od siebie; dłoń jest uniesiona od strony palców */
    const p=_a.copy(h).addScaledVector(_x,q.x).addScaledVector(_z,q.z);p.y+=.004+q.z*.35;q.b.G.position.copy(p).lerp(q.od,1-f);q.b.G.position.y+=sin(f*PI)*.05;
    q.b.G.quaternion.setFromEuler(_e.set(-.33*cos(q.k),ja.k-q.k,0,'YXZ'));const s=q.D.s;q.b.G.scale.set(s,s,s);
    if(SKRZYDLA[q.n]){const u=abs(sin(czas*1.5+q.a))*.6;q.b.G.scale.x=s*(1-u*.75)}else if(['oruga','gusano','lombriz'].includes(q.n))q.b.G.scale.z=s*(1+.10*sin(q.dr*170+czas*1.4));else if(!q.D.v)q.b.G.scale.y=s*(1+.035*sin(czas*(q.n==='rana'?3.4:2.2)));else if(q.n==='caracol'||q.n==='babosa')q.b.G.scale.z=s*(1+.05*sin(czas*1.1))}
  function chodz(dt){const D=q.D;if(!D.v){/* siedzi, czasem się obraca */if((q.st-=dt)<=0){q.st=2+random()*4;q.nk=q.k+(random()-.5)*1.4}q.k+=((q.nk??q.k)-q.k)*(1-Math.exp(-dt*7));return}
    /* pod koniec biedronka wspina się ku czubkom palców */const koniec=q.ile&&q.t>q.ile-3.2;if((q.st-=dt)<=0){q.idz=q.idz&&random()<.4?0:1;q.st=q.idz?1.5+random()*3:.5+random()*1.2;q.nk=q.k+(random()-.5)*2}
    if(koniec){q.idz=1;q.nk=0}else if(hypot(q.x,q.z)>D.r)q.nk=atan2(-q.x,-q.z);const d=atan2(sin((q.nk??q.k)-q.k),cos((q.nk??q.k)-q.k));q.k+=max(-1.6*dt,min(1.6*dt,d));if(!q.idz)return;const v=D.v*dt*(koniec?1.4:1);
    /* kierunek q.k liczony od przodu gracza: 0 – od siebie */q.x+=sin(q.k)*v;q.z+=cos(q.k)*v;if(!koniec){const l=hypot(q.x,q.z),R=D.r*1.15;if(l>R){q.x*=R/l;q.z*=R/l}}q.dr+=v/D.s;q.b.droga(q.dr)}
  function tyk(dt){czas+=dt;for(let i=lec.length-1;i>=0;i--)if(leci(lec[i],dt)){scena.remove(lec[i].b.G);lec.splice(i,1)}
    if(!q)return;q.t+=dt;if(ja.narz!=='mano'||!wolne()||ja.plyn||ja.lezy||ja.stol||ja.siedzi&&q.t>.5||ja.ap||ja.jask)return odloz();
    chodz(dt);uloz();if(q.t>.9&&!q.rzekl){q.rzekl=1;doSiebie(q.D.zd);poznaj(...q.D.sl,null,true)}
    if(q.ile&&(q.t>q.ile||q.t>1.5&&zaj()>4.6))samo()}
  /* odchodzi samo: odlatuje, skacze albo ucieka */
  function samo(){const D=q.D,o=q;q=null;const k=ja.k+(random()-.5)*.8;o.f=D.jak;o.u=0;o.p0=o.b.G.position.clone();o.k0=k;if(D.jak!=='lot'){const d=D.jak==='bieg'?1.1:1.5,x=ja.x+sin(k)*d,z=ja.z+cos(k)*d;o.p1=V(x,W.grunt(x,z,ja.y+.4),z)}lec.push(o);doSiebie(D.ko[0]);poznaj(D.ko[1],D.ko[2],null,true)}
  /* odłożone kliknięciem: ląduje tam, gdzie się patrzy */
  function odloz(){if(!q)return;const o=q;q=null;const p=miejsce()||{x:ja.x+sin(ja.k)*.6,z:ja.z+cos(ja.k)*.6,y:ja.y};o.f='kladzie';o.u=0;o.p0=o.b.G.position.clone();o.k0=ja.k;o.p1=V(p.x,p.y??W.grunt(p.x,p.z,ja.y+.4),p.z);lec.push(o)}
  function leci(o,dt){const G=o.b.G,s=o.D.s;o.u+=dt/(o.f==='lot'?3.4:o.f==='kladzie'?.45:o.f==='skok'?.55:.40);const u=min(1,o.u);
    if(o.f==='lot'){const d=u*u*6,w=sin(u*9+o.a)*.35*u;G.position.set(o.p0.x+sin(o.k0)*d+cos(o.k0)*w,o.p0.y+.25*sin(min(1,u*3)*PI/2)+u*u*3.4,o.p0.z+cos(o.k0)*d-sin(o.k0)*w);G.rotation.set(-.35,o.k0+w,0,'YXZ');G.scale.set(s*(SKRZYDLA[o.n]?1-abs(sin(czas*18))*.8:1),s,s).multiplyScalar(gl(1,.72,u));return u>=1}
    const e=o.f==='skok'?u:miek(u);G.position.lerpVectors(o.p0,o.p1,e);G.position.y+=sin(u*PI)*(o.f==='skok'?.42:.06);G.rotation.set(o.f==='skok'?-.5+u:0,o.k0,0,'YXZ');G.scale.setScalar(mix(s,1,u));if(u<1)return false;robaczki.pusc(o.r,o.p1.x,o.p1.y+.004,o.p1.z,o.k0);return true}
  const bierz=(r,n=0)=>{const p=robaczki.gdzie(r);if(!p)return;const d=hypot(p.x-ja.x,p.z-ja.z),z=ZYWE[r.n].z||1.05;if(d<=z+.25)return wez(r);if(n>3)return;const [es,pl]=robaczki.imie(r.n);uzyj({es,pl,czyn:'',c:[p.x,p.z,z],f:()=>bierz(r,n+1)})};
  return{tyk,odloz,mam:()=>!!q,co:()=>q?.n,
    klik(){if(q&&q.t>.35)odloz();return true},
    dlonie(){if(!q)return null;if(!q.dlon)uloz();return{p:[zK(V(),-.30,-.75,-.20),q.dlon.clone()],k:ja.k,ch:['bok','spod']}},
    oferty(daje,patrzy,of){if(q||ja.jask||!wolne())return;for(const r of robaczki.lapalne(ZYWE)){const p=robaczki.gdzie(r);if(!p)continue;const s=patrzy(p.x,p.y+.03,p.z,2.7,.10,[.07,.09,.13]);const [es,pl]=robaczki.imie(r.n);patrzy.p=[p.x,p.y+.16,p.z];daje(s,()=>Object.assign(of(es,pl,/^la /.test(es)?'Cógela con cuidado':'Cógelo con cuidado',()=>bierz(r)),{bich:()=>bierz(r)}))}},
    stan:()=>q&&{n:q.n,t:q.t,ile:q.ile,x:q.x,z:q.z,k:q.k},lataja:()=>lec.length,_wez:wez}}
export const SLOWA_BICHOS=()=>Object.values(ZYWE).flatMap(d=>[d.sl,...(d.ko?[[d.ko[1],d.ko[2]]]:[])]);
