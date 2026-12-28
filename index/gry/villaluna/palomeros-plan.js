/* Kiedy rodzina z domu nr 10 spotyka się z sąsiadami, kupuje i zarabia (wiersze do charla.js) oraz kiedy Rosa niesie zupę. Dni liczą się modulo 6, tak jak reszta spotkań. */
import {deszczDnia} from './lluvia.js';
import {ZAKUPY} from './handel-dane.js';
import {ZAPLATY} from './pesca-dane.js';
import {CENA_P} from './palomeros-dane.js';
const {atan2}=Math;
/* dzień → o której Rosa wychodzi z garnkiem; o której Nuria go oddaje (tego dnia rozmawiają: 'rosa+nuria') */
const ZUPA={0:15.05,3:11.8};export const ODDAJE={1:15.3,4:10.45};
/* w deszcz Rosa czeka z wyjściem, aż przestanie padać */
export const zupaOd=dz=>{const t=ZUPA[((dz%6)+6)%6],r=t!==undefined&&deszczDnia(dz);if(!r)return t;const a=r.od-dz*24,b=r.do-dz*24;return t<b&&t+1.3>a?b+.06:t};
export function spotkaniaP(dz,E,uDrzwi,kram){const d=((dz%6)+6)%6,U=(sp,kto,h,m)=>E('zakupy:'+sp+'+'+kto,h,m,{w:ZAKUPY[sp+'+'+kto],sp}),zap=(n,sp,h,m)=>E(n,h,m,{w:ZAPLATY[n],ile:1,sp});
  /* zakupy: Lola w dni parzyste, chleb w nieparzyste, deski co sześć dni */
  if(kram&&(d===0||d===2))U('kram','nuria',9.02,kram('nuria'));if(d%2)U('paco','nuria',9.3,uDrzwi('paco','nuria',1.35,-.3));if(d===0)U('pedro','salva',9.45,uDrzwi('pedro','salva',1.35,.3));
  /* zarobki: maszyna w młynie, nawóz dla Maríi, robótki dla Loli */
  if(d===3)zap('jornal:benito+salva','salva',12.4,uDrzwi('benito','salva',1.35,.3));if(d===5)zap('palomina:maria+salva','salva',9.55,uDrzwi('maria','salva',1.35,.3));if(kram&&d===4)zap('punto:kram+nuria','nuria',15.65,kram('nuria'));
  /* pogawędki */
  if(d===4)E('pedro+salva',9.55,uDrzwi('salva','pedro',1.6,-.3));if(d===0)E('benito+salva',17.35,uDrzwi('salva','benito',1.6,-.3));if(d===1)E('carmen+nuria',12.35,uDrzwi('nuria','carmen',1.6,-.3));if(d===3)E('mar+nuria',15.6,uDrzwi('nuria','mar',1.6,-.3));if(d===5)E('luis+nuria',15.1,uDrzwi('luis','nuria',1.35,.3));
  if(ODDAJE[d])E('rosa+nuria',ODDAJE[d],uDrzwi('rosa','nuria',1.35,.3),{ile:1});
  /* w parku: w parzyste na przerwie, w nieparzyste po lekcji; stają obok krzeseł, koło drzewa */
  {const a={x:-14.6,z:24.7},b={x:-13.6,z:23.9},k=(p,q)=>atan2(q.x-p.x,q.z-p.z),m=i=>({[i]:{...a,k:k(a,b)},quique:{...b,k:k(b,a)}});if(d%2)E('nico+quique',10.98,m('nico'),{ile:1});else E('quique+trini',10.98,m('trini'),{ile:1})}
  /* kolacja we własnym domu */
  E('cenaP',20.85,Object.fromEntries(['quique','nuria','salva'].map(i=>[i,{x:0,z:0,k:0,siad:1}])),{w:CENA_P,wDomu:1,ile:1})}
