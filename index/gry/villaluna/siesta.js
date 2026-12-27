/* Co mieszkańcy robią w upał (życzenie OP: „upał”). Kiedy jest gorąco, mówi calor.js; plan wynika z zegara, więc siecią nic nie idzie.
   Rano jak zwykle. W południe, kto mieszka blisko placu, wraca zamknąć okiennice i okna. Potem jest sjesta: jedni są w domu, a Duende, Zorro i Lola
   zostają na dworze, w cieniu, i się wachlują. Cykady grają wtedy głośniej (ptaki.js). Po drodze przez plac sąsiedzi chłodzą się przy fontannie. Kto ma o tej porze spotkanie albo lekcję, ten na nie idzie. */
import * as X from './silnik.js';
import {upal,upalnie,zar,ZAR} from './calor.js';
import {spotkania} from './charla.js';
import {MIEJSCE} from './obejscia.js';
import {ABANICAR,REFRESCAR,CALOR,SIEMPRE,CERRADO} from './calor-dane.js';
const {THREE,daj,klocek,gl,mix}=X,{sin,cos,PI,abs,hypot,atan2,floor}=Math;
const los=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
const SJESTA={benito:1,carmen:1,nico:1,trini:1,paco:1,maria:1,ines:1,luis:1,pedro:1,luz:1},ZAMYKA=['paco','maria','ines','luis','luz','pedro','duende','kram'],OKIENNICE={maria:1,luis:1,pedro:1,kram:1};
const FUENTE={ines:11.55,paco:12.3,luis:12.8,maria:13.1,pedro:13.5,nico:13.35,ladron:16.7,duende:17.1},ILE=.42,KOLOR={duende:0x3f7f8a,ladron:0x9a3030,kram:0xe08a2a};
/* wachlarz: listewki i papier rozpięty na 130 stopni; (0,0,0) to miejsce, w którym trzyma go dłoń */
const wachlarz=k=>()=>{const R=.185,A=2.3,p=PI/2-A/2;for(const s of [1,-1])daj('kolor',new THREE.RingGeometry(.075,R,18,1,p,A).rotateY(s>0?0:PI),0,0,s*.002,0,0,0,k);for(let i=0;i<=8;i++){const a=(i/8-.5)*A;daj('drewno',klocek(.007,R-.008,.006),sin(a)*(R-.008)/2,cos(a)*(R-.008)/2,0,0,0,-a,0xe8d3a0)}};
export function stworzSieste(G){
  const {ja,npc,P,LUDZIE,poznaj,zapisz}=G,S=()=>G.S(),zaj={},zamkn={},cz={},ma=(id,C)=>spotkania(C.dz).some(e=>e.kto.includes(id)&&C.h>e.h0-.28&&C.h<(e.h1||e.h0+.4));
  /* wachluje się prawą łapą: kilka szybkich ruchów, chwila przerwy */
  const abanicar=id=>zaj['a'+id]??={cicho:1,v:ABANICAR.v,zd:ABANICAR.zd(LUDZIE[id].i),k:[-.10,.80,.30],rz:{abanico:wachlarz(KOLOR[id]||0xb04a5a)},
    r(t,u){const s=gl(-.55,-.2,sin(t*.62)),f=sin(t*8.5)*s;u.abanico.position.set(-.13+.012*f,.70*u.h,.31+.02*f);u.abanico.rotation.set(.12-.42*f,.35,.22);u.chwyt(2,0,-.005,-.012,u.abanico);return{l:.05,p:-1.3,poch:-.05,kol:.03*sin(t*.5),n:.04*sin(t*.4)}}};
  /* nabiera wody w obie łapy i ochlapuje pysk */
  const refrescar=id=>zaj['f'+id]??={cicho:1,v:REFRESCAR.v,zd:REFRESCAR.zd(LUDZIE[id].i),k:[0,.62,.42],rz:{gotas(){for(let i=0;i<9;i++)daj('kolor',new THREE.SphereGeometry(.009+.003*(i%3),7,5),sin(i*2.4)*.07,-.02-.035*(i%4),cos(i*2.4)*.05,0,0,0,0xd6eef6)}},
    r(t,u){const c=t/3.4%1,g=gl(.30,.50,c)*(1-gl(.78,.97,c)),y=mix(.60,.80,g)*u.h,z=mix(.50,.27,g),d=c>.42&&c<.86;u.gotas.visible=d;if(d)u.gotas.position.set(0,y-.02-.22*gl(.46,.86,c),z+.03);for(const q of [1,2])u.chwyt(q,(q-1?-1:1)*.045,y,z);return{l:-1.2,p:-1.2,poch:mix(.36,.10,g),kuca:.05*(1-g)}}};
  /* cień: pod własną ścianą, a Lola pod daszkiem straganu */
  const wCieniu=id=>{if(cz[id]!==undefined)return cz[id];if(id==='kram'){const m=MIEJSCE.lola;return cz[id]=m?{x:m.x,z:m.z,k:m.k,y:m.y,zaj:abanicar(id),dokl:1}:null}const D=G.dom(id);if(!D?.na)return null;for(const u of id==='duende'?[-1.35,1.5,2.2]:[1.25,-1.3,1.7]){const p=D.na(D.dx+u,D.B+.62),q=D.na(D.dx+u,D.B+3);if(G.wolneDla(p.x,p.z))return cz[id]={x:p.x,z:p.z,k:atan2(q.x-p.x,q.z-p.z),y:0,zaj:abanicar(id),dokl:1}}return cz[id]=null};
  const przyWodzie=id=>{const a=Object.keys(FUENTE).indexOf(id)/8*2*PI+.35,r=2.93;return{x:sin(a)*r,z:cos(a)*r,k:a+PI,y:0,zaj:refrescar(id),dokl:1}};
  /* czy ta osoba jest teraz w domu z powodu upału (goscina.js, tak samo jak przed deszczem) */
  function wDomu(id,C){const {dz,h}=C;if(h<11.2||h>17||!upalnie(dz)||ma(id,C))return false;
    if(SJESTA[id]&&h>14+.4*los(id,dz,'s')&&h<16.1+.7*los(id,dz,'k'))return true;
    if(C.proba||h>13.9||!ZAMYKA.includes(id)||zamkn[id]===dz||h<11.3+.9*los(id,dz,'z'))return false;
    if(!G.otwarte_(id)&&!(OKIENNICE[id]&&G.okiennice(id))){zamkn[id]=dz;return false}return true}
  function plan(id,C){const {dz,h}=C;if(h<11||h>17.8||!upalnie(dz))return null;const f=FUENTE[id];if(f&&h>f&&h<f+ILE)return przyWodzie(id);
    if(id==='kram'?h>12&&h<17.2&&los(floor(h*2),dz,'w')<.62:(id==='duende'||id==='ladron')&&h>13.9&&h<16.5)return wCieniu(id);return null}
  return{wDomu,plan,zar:()=>zar(S().dz,S().h),
    tyk(dt,t){const c=G.gram()&&!ja.jask?upal(S().dz,S().h):0;ZAR.uZt.value=t%1000;ZAR.uZa.value=G.spokojnie?0:c*(1-(ja.wn||0));},
    /* zaczepka: raz w upalny dzień każda osoba */
    wola(id){const {dz,h}=S(),q=npc[id];if(h<11||h>18.3||!CALOR[id]||P.cal?.[id]===dz||!upalnie(dz)||!q||q.iz||q.wDomu)return null;(P.cal??={})[id]=dz;zapisz();poznaj('el calor','upał, gorąco',null,true);return CALOR[id]},
    pogoda(){const {dz,h}=S();return h>9&&h<20&&upalnie(dz)?'Hoy hace mucho calor. Bebe agua y busca la sombra.':null},
    opcje(id){const {dz,h}=S();if(h<10.5||h>19||!upalnie(dz))return[];const l=[{es:'¿Hace siempre tanto calor?',pl:'Czy zawsze jest tak gorąco?',f:()=>{poznaj('el calor','upał, gorąco',null,true);G.mow(id,...SIEMPRE[floor(los(id,dz)*SIEMPRE.length)])}}];
      if(h>12)l.push({es:'¿Por qué está todo cerrado?',pl:'Dlaczego wszystko jest zamknięte?',f:()=>{poznaj('la siesta','sjesta, drzemka po południu',null,true);G.mow(id,...CERRADO[h>13.8&&h<16.8?1:0])}});return l}}}
