/* Własny tułów: gdy patrzy się w dół, widać brzuch, ubranie, szelki plecaka i stopy tej samej figury, którą widzą inne osoby.
   Głowa i te łapy, które właśnie coś trzymają (rece.js), są schowane, bo patrzy się z ich miejsca. Cień na ziemi rzuca cała postać. */
import * as W from './swiat.js';
const {sin,cos,min,max,exp,abs}=Math;
export function stworzCuerpo({ja,kam,rusz,mochila,podst,drabiny,wozy}){
  let sch=0;
  /* cała figura, tak jak widzą ją inni */
  const cala=q=>{q.b.bez.set(0,0,0);const [o,glo]=q.b.oczy;if(glo){glo.visible=true;o.visible=false}else o.visible=true;if(q.b.futro)q.b.futro.visible=true};
  const plecak=(q,dt)=>{const p=mochila.pole();/* narzędzie w łapie pokazuje rece.js, a rozłożony koc – mochila.js */delete p.na;delete p.mp;delete p.mi;mochila.odbierz(q,{...p,x:ja.x,z:ja.z});mochila.lapy(q,dt);if(q.moch)q.moch.K.visible=q.jest&&!mochila.jest()&&!q.trajeN};
  /* q: figura; w: czy patrzy się własnymi oczami; pr: prędkość chodu; zaj: 0 – łapy wolne, 1 – prawa trzyma narzędzie, 2 – obie zajęte */
  return{cala,tyk(q,dt,t,pr,w,zaj){const B=q.b.bez,dr=ja.drab?drabiny.pole().dr:null,siad=!!(ja.siedzi||ja.stol||ja.law),m=ja.stol?ja.stolP:ja.law?.b;q.jest=w;
    if(!w){q.b.m.visible=q.sl.visible=false;plecak(q,dt);return}
    const k=ja.woz?wozy.widok(ja.woz.i)?.k??ja.k:ja.drab?ja.drab.k??ja.k:m?m.k:ja.law?.k??ja.k;
    /* trochę za oczami, żeby nie patrzeć w środek szyi */sch+=((ja.law?.06:siad?.22:.20)+max(0,1.45-ja.oczy)*.25-sch)*(1-exp(-dt*8));
    const x=m?m.x:ja.x,z=m?m.z:ja.z;Object.assign(q,{x:x-sin(k)*sch,z:z-cos(k)*sch,y:(m?m.y:ja.y+(ja.sk||0))+(siad?podst(q):0),k,krok:ja.krok,siad,mowi:0});q.cx=q.x;q.cz=q.z;q.cy=q.y;q.ck=k;
    let ide=siad?0:min(1,pr/2.5);if(dr!==null&&dr!==undefined)ide=drabiny.postac(q,dr,dt);rusz(q,ide,t,dt);/* oczy są wyżej niż głowa figury, więc tułów jest z własnych oczu wyższy i smuklejszy; zza brzucha widać wtedy stopy */if(!siad)q.b.m.scale.y*=1.28*min(1,.45+.55*ja.oczy/1.45);q.b.m.scale.x*=.88;q.b.m.scale.z*=.80;
    plecak(q,dt);
    /* rusz() pokazuje całą figurę; dalej ukrywam to, czego nie widać własnymi oczami */
    B.set(1,zaj>1?1:0,zaj>0?1:0);for(const o of q.b.oczy)if(o)o.visible=false;const wd=kam.getWorldDirection(q._w??=kam.position.clone()).y<(kam.aspect<1?-.12:-.22);if(q.b.futro)q.b.futro.visible=wd}}
}
