/* Wszystko, na czym można usiąść: krzesła w domach, ławki, zydle. Kto stawia taką rzecz, woła siedzisko() w jej układzie (przodem do +z);
   kto na niej siada, co się psuje i kto to naprawia: asientos.js. Krzesła domowe są osobnymi bryłami, bo bywają u stolarza. */
import * as X from './silnik.js';
const {THREE,V,daj,grupa,klocek,decha,w,macierz}=X,{atan2,PI}=Math;
export const SIEDZENIA=[];
const JASNA=0xe6c48e,_o=new THREE.Vector3(1,0,-1).normalize(),PRZECHYL=.19;
/* nowa: przednia prawa noga jest już od stolarza i widać to po jaśniejszym drewnie; bez: tej nogi nie ma (rysuje ją zepsute) */
export function krzeslo(k=0xa98058,nowa,bez){for(const p of [-1,1])for(const q of [-1,1]){const ta=p>0&&q>0;if(ta&&bez)continue;/* deska bez ciemnych rowków, żeby nowe drewno było widać z daleka, i klin pod siedziskiem */if(ta&&nowa){daj('drewno',decha(.45,.05,.05),p*.19,.225,q*.19,0,0,PI/2,JASNA);daj('drewno',decha(.13,.05,.03),p*.19-.07,.40,q*.19,0,0,-.75,JASNA);continue}daj('drewno',klocek(.045,q<0?.95:.45,.045),p*.19,q<0?.475:.225,q*.19,0,0,0,k)}daj('drewno',klocek(.44,.045,.44),0,.46,0,0,0,0,0xd8b878);for(let i=0;i<3;i++)daj('drewno',klocek(.38,.07,.025),0,.62+i*.14,-.19,0,0,0,k)}
/* pęknięta noga ucieka w bok, a krzesło klęka na ten róg */
function zepsute(k){w(new THREE.Matrix4().makeRotationAxis(_o,PRZECHYL),()=>krzeslo(k,0,1));
  const g=V(.19,.45,.19).applyAxisAngle(_o,PRZECHYL),d=Math.sqrt(.45*.45-(g.y-.02)**2)/Math.SQRT2,s=V(g.x+d,.02,g.z+d),q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),g.clone().sub(s).normalize());
  w(new THREE.Matrix4().compose(g.clone().add(s).multiplyScalar(.5),q,V(1,1,1)),()=>{daj('drewno',klocek(.045,.45,.045),0,0,0,0,0,0,k);/* jasne drzazgi tam, gdzie pękło */for(const [x,z,h,a] of [[-.014,.010,.075,.20],[.012,-.008,.10,-.16],[.002,.016,.055,.34],[-.004,-.016,.065,-.3]])daj('drewno',klocek(.009,h,.007),x,.215+h/2,z,0,a,a*.7,0xf0d8a8)})}
const caja=()=>{for(const e of [-1,1]){for(let i=0;i<4;i++)daj('drewno',klocek(.44,.095,.016),0,.058+i*.118,e*.17,0,0,0,i%2?0xc49a66:0xb98d58);for(const x of [-.20,.20])daj('drewno',klocek(.035,.45,.035),x,.225,e*.143,0,0,0,0x9a7446)}for(const e of [-1,1])for(let i=0;i<4;i++)daj('drewno',klocek(.016,.095,.32),e*.222,.058+i*.118,0,0,0,0,i%2?0xb98d58:0xc49a66);for(let i=0;i<4;i++)daj('drewno',klocek(.46,.018,.080),0,.468,-.132+i*.088,0,0,0,i%2?0xc8a06a:0xbc9260)};
const wz={},wzor=(n,f)=>(wz[n]??=grupa(f)).clone();
export const brylaKrzesla=(k,st)=>st==='zep'?wzor('p'+k,()=>zepsute(k)):wzor((st==='nowa'?'n':'z')+k,()=>krzeslo(k,st==='nowa')),brylaSkrzynki=()=>wzor('caja',caja);
/* o: typ (silla, taburete, banco), dom, kol; stala: bryłę rysuje już kto inny i nigdy się nie psuje; sz: szerokość ławki na dwie osoby; oc: wysokość oczu siedzącej osoby; kto: grupa, do której należy ruchoma bryła */
export function siedzisko(o){const m=X.tu(),e=m.elements,p=V(0,0,0).applyMatrix4(m),k=atan2(e[8],e[0]),s={typ:'silla',...o,x:p.x,y:p.y,z:p.z,k};
  if(!s.stala){s.key=s.dom+SIEDZENIA.filter(q=>q.dom===s.dom&&!q.stala).length;s.g=new THREE.Group();s.g.add(brylaKrzesla(s.kol));s.g.position.copy(p);s.g.rotation.y=k;if(s.kto)s.kto.push(s.g);else X.scena.add(s.g)}
  SIEDZENIA.push(s);return s}
export const zdejmijSiedzisko=s=>{const i=SIEDZENIA.indexOf(s);if(i>=0)SIEDZENIA.splice(i,1)};
export const placu=()=>{for(const [a,r] of [[.95,8.2],[-.95,8.2],[2.25,8.6],[-2.25,8.6]])w(macierz(Math.sin(a)*r,0,Math.cos(a)*r,a+PI),()=>siedzisko({typ:'banco',stala:1,sz:.43}))};
