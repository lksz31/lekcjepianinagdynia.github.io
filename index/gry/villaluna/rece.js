/* To, co postać trzyma: każda rzecz jest bryłą przed oczami, nie obrazkiem na ekranie. */
import {THREE,V,macierz,w,daj,grupa,klocek,toczony,walec} from './silnik.js';
import {MODELE} from './linterna.js';
import {MOCHILA} from './mochila.js';
import {stworzDlonie,NADG} from './dlonie.js';
const {sin,cos,abs,min,max,PI}=Math;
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
/* gdzie prawa łapa trzyma każdą rzecz: p – środek chwytu, x – kierunek trzonka w stronę kciuka, y – kierunek grzbietu dłoni */
const UCHWYT={...Object.fromEntries(['hacha','pico','azada','pala'].map(n=>[n,{p:[0,-.09,0],x:[0,1,0],y:[.87,0,-.5]}])),cana:{p:[0,.064,-.081],x:[0,.796,-.605],y:[.9,-.2,-.4]},regadera:{p:[0,.186,.03],x:[0,0,1],y:[.5,.86,0]},permiso:{poza:'kartka',p:[.03,-.085,.105],x:[1,0,0],y:[0,-.479,-.878]},linterna:{p:[.006,-.072,.004],x:[0,1,0],y:[.87,0,-.5]}};
export function stworzRece(kam,futro,w={},zw='C'){
  const D=stworzDlonie({zw,kol:futro,wyg:w}),gr=new THREE.Group(),m={},_a=V(),_b=V(),_x=V(),_y=V(),_z=V(),_p=V(),_q=new THREE.Quaternion(),_m=new THREE.Matrix4(),GORA=V(0,1,0);kam.add(gr);
  const baza=(o,x,y,z)=>o.quaternion.setFromRotationMatrix(_m.makeBasis(x,y,z));
  /* przedramię od nadgarstka danej łapy do łokcia E (w tym samym układzie co łapa) */
  const wRekaw=(r,d,E)=>{r.position.set(...NADG).applyQuaternion(d.quaternion).add(d.position);_p.copy(E).sub(r.position);const l=_p.length();r.quaternion.setFromUnitVectors(GORA,_p.multiplyScalar(1/l));r.rozciagnij(l)};
  /* łapa z narzędziem: każda poza powstaje dopiero, gdy jest potrzebna */
  const lapy={},ramie=D.ramie();gr.add(ramie);
  const lapa=n=>{const U=UCHWYT[n];if(!U)return null;const k=U.poza||'chwyt',d=lapy[k]??=(q=>(gr.add(q),q))(D.dlon(-1,k));_x.set(...U.x).normalize();_y.set(...U.y).addScaledVector(_x,-_x.dot(_y)).normalize();baza(d,_x,_y,_z.crossVectors(_x,_y));d.position.set(...U.p);return d};
  let co='mano',zam=0,teraz=null;
  /* obie łapy na czymś, co stoi w świecie; ch mówi, jak to chwycić:
     'x' – drążek w poprzek, 'para' – drążek biegnący od łapy do łapy, 'dyszel' – drążek biegnący do przodu, 'bok' – dłonie po bokach rzeczy,
     'gora' – dłoń leży z wierzchu, 'arriba' – otwarta łapa w górze, 'cuna' i 'abrazo' – od spodu i z przodu w poprzek (pk.E: łokcie), 'karta' – palce z tyłu, kciuk z przodu, {os} – trzonek o podanym kierunku */
  const dw=new THREE.Group();kam.parent?.add(dw);dw.visible=false;const pary=[0,1].map(()=>{const r=D.ramie();dw.add(r);return{r,d:{}}}),F=V(),R=V();let trz=0;
  function ustawDlon(i,ch,P,E,pk){const s=i?-1:1,poza=ch==='karta'?'kartka':ch==='gora'||ch==='bok'||ch==='spod'||ch==='arriba'||ch==='cuna'||ch==='abrazo'?'luz':'chwyt',l=pary[i].d,d=l[poza]??=(q=>(dw.add(q),q))(D.dlon(s,poza));for(const k in l)l[k].visible=k===poza;d.position.copy(P);
    if(ch==='dyszel'){const c=cos(.72),o=sin(.72);_x.copy(F).multiplyScalar(-s*c).addScaledVector(GORA,-s*o);_z.copy(F).multiplyScalar(o).addScaledVector(GORA,-c);_y.crossVectors(_z,_x)}
    else if(ch==='bok'){_y.copy(R).multiplyScalar(-s*.88).addScaledVector(GORA,-.48);_z.copy(F).multiplyScalar(.94).addScaledVector(GORA,.10).addScaledVector(R,s*.30);_z.addScaledVector(_y,-_z.dot(_y)).normalize();_x.crossVectors(_y,_z);d.position.addScaledVector(_y,-.012)}
    else if(ch==='gora'){_y.copy(GORA);_z.copy(F).addScaledVector(R,s*.35).normalize();_x.crossVectors(_y,_z);d.position.y-=.022}
    else if(ch==='spod'){/* rzecz leży na otwartej dłoni, zwróconej trochę do patrzącego */_y.copy(GORA).multiplyScalar(-.80).addScaledVector(F,.60);_z.copy(F).multiplyScalar(.62).addScaledVector(R,s*.55).addScaledVector(GORA,.52).normalize();_y.addScaledVector(_z,-_z.dot(_y)).normalize();_x.crossVectors(_y,_z);d.position.addScaledVector(_y,.030).addScaledVector(_z,-.012)}
    else if(ch==='arriba'){/* łapa podniesiona jak w szkole: palce w górę, dłoń do przodu */_z.copy(GORA).addScaledVector(F,.16).addScaledVector(R,-s*.10).normalize();_y.copy(F).multiplyScalar(-1).addScaledVector(R,-s*.22);_y.addScaledVector(_z,-_z.dot(_y)).normalize();_x.crossVectors(_y,_z)}
    else if(ch==='cuna'){/* podtrzymuje od spodu: dłoń do góry, palce w poprzek */_y.copy(GORA).multiplyScalar(-1).addScaledVector(F,-.25);_z.copy(R).multiplyScalar(s).addScaledVector(F,.25);_z.addScaledVector(_y.normalize(),-_z.dot(_y)).normalize();_x.crossVectors(_y,_z)}
    else if(ch==='abrazo'){/* obejmuje z przodu: dłoń do siebie, palce w poprzek */_y.copy(F).addScaledVector(GORA,.45).normalize();_z.copy(R).multiplyScalar(s).addScaledVector(GORA,.30);_z.addScaledVector(_y,-_z.dot(_y)).normalize();_x.crossVectors(_y,_z)}
    else if(ch==='karta'){_z.copy(GORA).addScaledVector(R,s*.25).normalize();_y.copy(F).addScaledVector(_z,-_z.dot(F)).normalize();_x.crossVectors(_y,_z);d.position.addScaledVector(_y,-.030).addScaledVector(_z,-.035)}
    else{if(ch.os)_x.copy(ch.os).multiplyScalar(-s);else if(ch==='para'){_x.copy(pk[0]).sub(pk[1]).normalize();if(_x.dot(R)>0)_x.negate()}else _x.copy(R).negate();_z.copy(P).sub(E);_z.addScaledVector(_x,-_z.dot(_x)).normalize();_y.crossVectors(_z,_x)}
    baza(d,_x,_y,_z);return d}
  /* pk: dwa punkty w świecie (lewy, prawy) i kąt, w którym patrzą dłonie; bez punktów łapy puszczają */
  function trzymaj(pk,kat,dt,ch='x'){trz=pk?min(1,trz+dt*4):0;dw.visible=!!pk&&trz>0;if(!pk)return;F.set(sin(kat),0,cos(kat));R.set(-cos(kat),0,sin(kat));
    for(const i of [0,1]){const s=i?-1:1;_a.copy(pk[i]);_a.y-=(1-trz)*.35;_b.set(-s*.36,-.56,.10).applyQuaternion(kam.quaternion);_b.y-=.10;_b.add(kam.position);if(pk.E)_b.copy(pk.E[i]);wRekaw(pary[i].r,ustawDlon(i,Array.isArray(ch)?ch[i]:ch,_a,_b,pk),_b)}}
  const TRZONEK=['hacha','pico','azada','pala'];
  return{gr,trzymaj,zajete:()=>dw.visible?2:gr.visible?1:0,precz(){kam.remove(gr);dw.parent?.remove(dw);D.zwolnij()},wez(n){co=n;for(const k in m)m[k].visible=false;if(!m[n]){m[n]=grupa(B[n]);m[n].traverse(x=>{x.castShadow=false;x.frustumCulled=false});gr.add(m[n])}m[n].visible=true;teraz=lapa(n);for(const k in lapy)lapy[k].visible=lapy[k]===teraz;ramie.visible=!!teraz},zamach(){zam=1},zam:()=>zam,co:()=>co,
   /* koniec wędki w świecie: szczyt walca z B.cana */punta(){gr.updateWorldMatrix(true,false);return V(0,.55+.85*cos(.65),-.45-.85*sin(.65)).applyMatrix4(gr.matrixWorld)},
   tyk(dt,krok,ped,widac,t){gr.visible=widac&&!dw.visible;/* obie łapy zajęte: narzędzie czeka */zam=max(0,zam-dt*2.6);const s=sin(zam*PI),tr=TRZONEK.includes(co),pion=innerWidth<innerHeight;
    gr.position.set((pion?.12:.27)+sin(krok)*.012*ped,-.25+abs(cos(krok))*.014*ped+sin(t*1.4)*.004+(co==='mano'?-.06:tr||co==='cana'?.07:co==='permiso'?.05:0)+s*.07,-.52-s*.16);gr.rotation.set(tr?-.35-s*1.15:co==='regadera'?-s*.8:co==='camara'?.08:-s*.35,co==='camara'?.25:.1,tr?.12:0);
    if(teraz&&gr.visible){_b.set(pion?.27:.45,-.66,.02).sub(gr.position).applyQuaternion(_q.copy(gr.quaternion).invert());wRekaw(ramie,teraz,_b)}}};
}
