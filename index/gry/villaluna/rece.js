/* To, co postać trzyma: każda rzecz jest bryłą przed oczami, nie obrazkiem na ekranie. */
import {THREE,macierz,w,daj,grupa,klocek,toczony,walec} from './silnik.js';
import {MODELE} from './linterna.js';
import {MOCHILA} from './mochila.js';
const D=0xa9794a,M=0xc4ccd4;
const B={
 mano(){},
 camara(){daj('kolor',klocek(.24,.15,.10),0,0,0,0,0,0,0xf0e6d2);daj('kolor',klocek(.24,.035,.102),0,-.03,0,0,0,0,0x2f6a9a);daj('kolor',klocek(.20,.05,.12),0,-.095,0,0,0,0,0x2a2a30);daj('kolor',walec(.052,.058,.07,24).rotateX(Math.PI/2),0,.01,-.08,0,0,0,0x2a2a30);daj('metal',walec(.036,.036,.075,24).rotateX(Math.PI/2),0,.01,-.082,0,0,0,0x5a7a9a);daj('kolor',klocek(.06,.035,.03),.075,.05,-.045,0,0,0,0xfdfdf4);daj('kolor',walec(.012,.012,.02,12),-.08,.082,0,0,0,0,0xc8281e);daj('kolor',klocek(.045,.03,.02),-.03,.085,.02,0,0,0,0x2a2a30)},
 hacha(){daj('drewno',walec(.016,.02,.62,9),0,.08,0,0,0,0,D);daj('metal',klocek(.03,.12,.17),0,.33,-.07,0,0,0,M);daj('metal',klocek(.012,.17,.05),0,.33,-.165,0,0,0,0xf0f4f8)},
 pico(){daj('drewno',walec(.016,.02,.66,9),0,.08,0,0,0,0,D);daj('metal',new THREE.TorusGeometry(.26,.02,7,18,1.7).rotateZ(.72).rotateY(Math.PI/2),0,.14,0,0,0,0,M)},
 azada(){daj('drewno',walec(.015,.018,.8,9),0,.05,0,0,0,0,D);daj('metal',klocek(.17,.012,.13),0,.43,-.07,0,.5,0,M)},
 regadera(){daj('metal',toczony([[0,0],[.10,0],[.105,.19],[.09,.2],[.09,.02]],22),0,-.08,0,0,0,0,0x5a9a8a);daj('metal',walec(.014,.02,.27,9),0,.06,-.19,0,-1,0,0x5a9a8a);daj('metal',walec(.045,.02,.04,14),0,.13,-.31,0,-1,0,0xd0a040);daj('metal',new THREE.TorusGeometry(.09,.011,7,20,3.3).rotateY(Math.PI/2),0,.10,.03,0,0,0,0xd0a040)},
 pala(){daj('drewno',walec(.015,.018,.72,9),0,.02,0,0,0,0,D);daj('drewno',klocek(.13,.022,.03),0,-.34,0,0,0,0,D);daj('metal',klocek(.15,.20,.012),0,.46,-.02,0,.16,0,M);daj('metal',walec(.075,.075,.012,16,1,0,3.1416).rotateX(Math.PI/2),0,.56,-.036,0,.16,0,M)},
 /* papier z pieczęcią i narysowanym domem; litery z niego dawno odeszły */
 permiso(){w(macierz(.02,-.02,.03,-.12,0,.05,.62),()=>{const y=.02;daj('kolor',klocek(.27,.36,.004),0,y,0,0,-.5,0,0xf6ecd2);w(macierz(0,y,.003,0,-.5),()=>{const l=(a,b,c,d,k=0x2f5f8f)=>daj('kolor',klocek(Math.hypot(c-a,d-b)+.004,.005,.002),(a+c)/2,(b+d)/2,.002,0,0,Math.atan2(d-b,c-a),k);l(-.09,-.10,.09,-.10);l(-.09,-.10,-.09,.06);l(.09,-.10,.09,.06);l(-.09,.06,.09,.06);l(-.04,-.06,.03,-.06);l(-.04,-.06,-.04,0);l(.03,-.06,.03,0);l(-.05,0,-.005,.035);l(.04,0,-.005,.035);daj('kolor',walec(.030,.030,.004,22).rotateX(Math.PI/2),.075,-.135,.002,0,0,0,0xb5382c);daj('kolor',walec(.020,.020,.005,22).rotateX(Math.PI/2),.075,-.135,.002,0,0,0,0xd86a52);for(const q of [.10,.125,.15])daj('kolor',klocek(.16,.003,.001),0,q,.002,0,0,0,0xe2d3ae)})})},
 cana(){daj('drewno',walec(.004,.015,1.7,7),0,.55,-.45,0,-.65,0,D);daj('metal',walec(.03,.03,.03,16).rotateZ(Math.PI/2),0,-.02,-.02,0,0,0,0xb8382c)}};

/* ta sama bryła do koła ekwipunku */
B.linterna=()=>MODELE.linterna(1);B.prismaticos=()=>MODELE.prismaticos();B.mochila=()=>MOCHILA();
/* w kole latarka stoi soczewką do patrzącego, a lornetkę widać trochę z góry */
const KOLEM={mochila:[.10,Math.PI+.5,0],linterna:[-.12,Math.PI+.35,0],prismaticos:[1.02,.42,.10]};
export const rzecz=n=>{const k=KOLEM[n];if(!k)return grupa(B[n]);const g=grupa(B[n]),o=new THREE.Group();g.rotation.set(...k);o.add(g);return o};
export const KOL={C:0xad9068,G:0x2a2a30,H:0xf0ece6,F:0xecca5a,A:0x678a66,D:0xa66f5f,E:0x90939a};
export function stworzRece(kam,futro,w={}){
  const rek=w.ub&&w.ub!=='peto'?w.uk??0x2f6a9a:futro;
  const gr=new THREE.Group(),m={};kam.add(gr);const lapa=grupa(()=>{daj('kolor',new THREE.SphereGeometry(.062,18,12).scale(1,.9,1.25),0,-.09,.03,0,0,0,futro);daj('kolor',walec(.052,.07,.34,14).rotateX(Math.PI/2),0,-.13,.2,0,-.25,0,rek)});gr.add(lapa);
  let co='mano',zam=0,kroki=0;
  /* obie łapy na czymś, co stoi w świecie: na drążku kołowrotu albo na dyszlach wozu; przedramię wychodzi z dołu obrazu */
  const dw=new THREE.Group();kam.parent?.add(dw);dw.visible=false;const pary=[0,1].map(()=>{const d=grupa(()=>{daj('kolor',new THREE.SphereGeometry(.074,18,12).scale(1.08,.80,1.15),0,0,0,0,0,0,futro);for(let i=-1;i<2;i++)daj('kolor',new THREE.SphereGeometry(.030,10,8).scale(1,1,1.35),i*.044,.004,.060,0,.75,0,futro)}),r=grupa(()=>{daj('kolor',new THREE.CylinderGeometry(.047,.070,.86,14).translate(0,.57,0),0,0,0,0,0,0,rek);daj('kolor',new THREE.CylinderGeometry(.040,.044,.12,12).translate(0,.10,0),0,0,0,0,0,0,futro);daj('kolor',new THREE.TorusGeometry(.046,.012,8,20).rotateX(Math.PI/2),0,.145,0,0,0,0,rek)});for(const q of [d,r])q.traverse(x=>{x.castShadow=false;x.frustumCulled=false});dw.add(d,r);return{d,r}}),_a=new THREE.Vector3(),_b=new THREE.Vector3(),_y=new THREE.Vector3(0,1,0);let trz=0;
  /* pk: dwa punkty w świecie (lewy, prawy) i kąt, w którym patrzą dłonie; bez punktów łapy puszczają */
  function trzymaj(pk,kat,dt){trz=pk?Math.min(1,trz+dt*4):0;dw.visible=!!pk&&trz>0;if(!pk)return;for(const i of [0,1]){const {d,r}=pary[i],s=i?-1:1;_a.copy(pk[i]);_a.y-=(1-trz)*.35;d.position.copy(_a);d.rotation.set(0,kat,0);_b.set(-s*.30,-.50,.02).applyQuaternion(kam.quaternion);_b.y-=.10;_b.add(kam.position);r.position.copy(_a);const l=_b.sub(_a).length();r.scale.set(1,l,1);r.quaternion.setFromUnitVectors(_y,_b.multiplyScalar(1/l))}}
  return{gr,trzymaj,precz(){kam.remove(gr);dw.parent?.remove(dw)},wez(n){co=n;for(const k in m)m[k].visible=false;if(!m[n]){m[n]=grupa(B[n]);m[n].traverse(x=>{x.castShadow=false;x.frustumCulled=false});gr.add(m[n])}m[n].visible=true},zamach(){zam=1},zam:()=>zam,co:()=>co,
   tyk(dt,krok,ped,widac,t){gr.visible=widac&&!dw.visible;/* obie łapy zajęte: narzędzie czeka */zam=Math.max(0,zam-dt*2.6);const s=Math.sin(zam*Math.PI),a=co==='mano';const wys=innerWidth<innerHeight?.12:.27;gr.position.set(wys+Math.sin(krok)*.012*ped,-.25+Math.abs(Math.cos(krok))*.014*ped+Math.sin(t*1.4)*.004+(a?-.06:0)+s*.07,-.52-s*.16);gr.rotation.set(['hacha','pico','azada','pala'].includes(co)?-.35-s*1.15:co==='regadera'?-s*.8:co==='camara'?.08:-s*.35,co==='camara'?.25:.1,['hacha','pico','azada','pala'].includes(co)?.12:0)}};
}
