/* Mosiężny dzwon na pomoście, przy miejscu, gdzie cumuje barka: Marina schodzi na deski i dzwoni trzy razy, że już przypłynęła
   (campanero.js). Można też pociągnąć za sznurek samemu. Wisi na słupie pomostu, przedłużonym w górę. */
import * as X from './silnik.js';
import {kij,obrecz} from './obejscia.js';
import {zawczasu} from './zawczasu.js';
const {THREE,V,w,macierz,daj,grupa,walec,klocek,toczony,scena,cele,przeszkody,MORZE}=X,{PI,sin,hypot,min,max,exp}=Math;
const Y0=MORZE+1.14,SX=71.75,SZ=-81.75,DX=SX+.33,YB=Y0+1.80,YS=Y0+1.02,kul=(q,a=1,b=1,c=1)=>new THREE.SphereGeometry(q,14,10).scale(a,b,c),gl=t=>{t=max(0,min(1,t));return t*t*(3-2*t)};
/* miejsce dla tego, kto dzwoni: bokiem do słupa, twarzą do plaży, sznurek pod prawą łapą */
export const PUERTO={x:DX,y:YS+.06,z:SZ,skok:.10,stoi:{x:DX+.32,z:SZ-.10,k:0}};
export function stworzCampanePuerto({ja,DZ,poznaj,slychac,zajety}){
  let b=null,s=null,t=9,m=1,d=0,a=0,v=0;
  zawczasu('dzwon w porcie',()=>{const sl=grupa(()=>{daj('drewno',walec(.105,.118,1.30,10),SX,Y0+1.42,SZ,.3,0,0,0x7a6450);daj('zelazo',walec(.118,.118,.035,18),SX,Y0+2.05,SZ);daj('drewno',walec(.03,.112,.09,10),SX,Y0+2.11,SZ,.3,0,0,0x6a5440);
      daj('zelazo',klocek(.44,.028,.028),SX+.22,Y0+1.96,SZ);kij(SX+.10,Y0+1.72,SZ,SX+.30,Y0+1.95,SZ,.010,0x3a3c40,'zelazo');daj('zelazo',obrecz(.022,.006,14),DX,Y0+1.93,SZ,PI/2)});
    b=grupa(()=>{daj('braz',toczony([[0,.005],[.030,0],[.052,-.018],[.064,-.055],[.074,-.115],[.092,-.160],[.112,-.185],[.114,-.194],[.104,-.196],[.086,-.166],[.066,-.112],[.054,-.055],[.040,-.028],[0,-.020]],36),0,0,0,0,0,0,0xc89a44);for(const [y,q] of [[-.150,.0885],[-.058,.066]])daj('braz',obrecz(q,.0032,36).rotateX(PI/2),0,y,0,0,0,0,0xa87a34);daj('zelazo',obrecz(.018,.006,14),0,.014,0,PI/2)});b.position.set(DX,Y0+1.895,SZ);
    /* serce ze sznurkiem i węzłem na końcu */s=grupa(()=>{daj('zelazo',walec(.006,.006,.15,8),0,-.10,0);daj('zelazo',kul(.021),0,-.175,0);const y=YS-(Y0+1.895);daj('lina',walec(.008,.008,-y-.19,8),0,(y-.19)/2,0,0,0,0,0xd2b684);daj('lina',kul(.024,1,1.5,1),0,y,0,0,0,0,0xc8a870);daj('lina',kul(.017,1,1.2,1),0,y+.12,0,0,0,0,0xc8a870)});s.position.copy(b.position);
    scena.add(sl,b,s);const p=V(DX,Y0+1.80,SZ),q=V(DX,YS+.25,SZ);cele.push({es:'la campana',pl:'dzwon',p,q:p,r:.16,dal:14},{es:'la cuerda',pl:'lina, sznurek',p:q,q,r:.10,dal:8})});
  przeszkody.push({x:SX,z:SZ,r:.13});
  const slych=()=>slychac(DX,YB,SZ,34),uderz=()=>{v+=v||a?(v<0?-1:1)*.9*m:1.2*m;const o=slych();if(o)DZ.dzwon(o.g,{...o,v:1.72})},DOL=.20;
  const ciagnij=(q=1)=>{t=0;m=q};
  return{ciagnij,slychac:slych,glebia:()=>d,
    oferty(daje,patrzy,of,wn){if(wn||zajety()||hypot(ja.x-DX,ja.z-SZ)>4||ja.y<MORZE+.6)return;daje(patrzy(DX,YS+.15,SZ,2.3,.35,[.3,.8,.3]),()=>of('la campana','dzwon','Toca',()=>{poznaj('la campana','dzwon',null,true);if(t>.7)ciagnij()}))},
    tyk(dt){if(!b||t>8&&!a&&!v)return;const b0=t;t=min(9,t+dt);if(b0<DOL&&t>=DOL)uderz();d=t<DOL?gl(t/DOL):t<.75?1-gl((t-DOL)/.5):0;
      v+=(-60*sin(a)-v*1.6)*dt;a+=v*dt;if(t>8)a=v=0;b.rotation.z=a*.55;/* sznurek idzie za łapą, a puszczony jeszcze się buja */const o=t>.75?.05*exp(-(t-.75)*.8)*sin((t-.75)*5):0;s.rotation.z=.12*d+o}}}
