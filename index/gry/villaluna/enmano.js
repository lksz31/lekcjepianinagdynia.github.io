/* Rzecz w łapie: klik na rzecz (na kocu z plecaka) bierze ją do łapy, klik odkłada, a przytrzymanie używa: jedzenie idzie do pyska kęs po kęsie,
   muszlę otwiera się nożykiem i czasem wyjmuje perłę. Dopóki rzecz nie jest zjedzona ani otwarta, liczy się dalej w plecaku. */
import {MYSLI as PER} from './periodico-dane.js';
import {THREE,V,grupa,daj,walec,scena,kl,gl,mix} from './silnik.js';
import {graj} from './nagrania.js';
import {bulto,ROZM} from './bultos.js';import {sakiewka,SLOWA_MONEDERO} from './monedero.js';
import {polowka} from './conchas.js';
import {swiecaWLapie} from './velas.js';
import {stworzBichos,zywe,ZYWE,SLOWA_BICHOS} from './bichos.js';
import {wMuszli,losuj,opis,bryla,cenaPerly,dobra} from './perlas.js';
const {sin,cos,PI,min,max,floor,hypot,abs}=Math,miek=t=>t*t*(3-2*t);
/* co się czuje, gdy się to zje: zdanie i słowo, które z niego zostaje */
const SMAK={tomate:['Está jugoso. Me chorrea por la barbilla.','jugoso','soczysty'],zanahoria:['Cruje con cada bocado.','crujir','chrupać'],fresa:['Está dulce. Quiero otra.','dulce','słodki'],mora:['Dulce y un poco ácida.','ácido','kwaśny'],
 granada:['Está llena de granos rojos.','el grano','ziarnko'],lechuga:['Está fresca, como el agua del pozo.','fresco','świeży, chłodny'],pimiento:['No pica. Menos mal.','picar','być ostrym; szczypać'],melocoton:['Está blando y dulce.','blando','miękki'],
 cereza:['Cuidado con el hueso.','el hueso','pestka; kość'],uva:['Una, dos, tres. No puedo parar.','parar','przestać'],higo:['Por dentro es como la miel.','por dentro','w środku'],naranja:['El zumo me ha salpicado en un ojo.','salpicar','pryskać'],
 limon:['¡Qué ácido! Se me cierran los ojos.','ácido','kwaśny'],almendra:['Está un poco amarga.','amargo','gorzki'],jamon:['Salado, y con sabor a bellota.','salado','słony'],chocolate:['Se deshace en la boca. Amargo y dulce a la vez.','deshacerse','rozpuszczać się, rozpływać się'],pan:['La corteza cruje y por dentro está blando.','la corteza','skórka; kora'],leche:['Está tibia y huele a hierba.','tibio','letni, ledwie ciepły'],miel:['Con el dedo sabe mejor.','saber','smakować; wiedzieć'],
 ostra:['Sabe a mar.','saber a','smakować czymś'],almeja:['Está salada. Y tiene un poco de arena.','salado','słony'],mejillon:['Está salado y blando.','salado','słony']};
const SUROWE=['maiz','calabaza','trigo','harina','calabacin','berenjena','niscalo','boleto','huevo','sardina','dorada','trucha','pulpo','cangrejo'],MUSZLE=['ostra','almeja','mejillon'],KESY={mora:1,cereza:1,almendra:1,uva:2,fresa:2,ostra:1,almeja:1,mejillon:1,miel:2};
const WIELK={ostra:.056,almeja:.060,mejillon:.066},MIESO={ostra:0xc9bda6,almeja:0xe6cfa6,mejillon:0xd9803c},JAK={ostra:'la ostra',almeja:'la almeja',mejillon:'el mejillón'};
let muszlaM=null,perlowa=null,mieso=null;
/* perła w łapie jest pokazana większa niż naprawdę, bo ogląda się ją z bliska */const duza=m=>.0085+.0021*m;
const siatka=(g,m)=>{const o=new THREE.Mesh(g,m);o.castShadow=false;o.receiveShadow=true;o.frustumCulled=false;return o};
/* nożyk rybacki: drewniana rączka z nitami i krótkie, szerokie ostrze; środek chwytu w początku układu, ostrze w stronę +y */
export const navaja=()=>grupa(()=>{daj('drewno',new THREE.CapsuleGeometry(.0085,.062,6,12).scale(1.12,1,.80),0,-.006,0,0,0,0,0x8a5a34);for(const y of [-.026,.012])for(const e of[-1,1])daj('metal',walec(.0026,.0026,.0016,10).rotateX(PI/2),0,y,e*.0066,0,0,0,0xd8b060);daj('metal',walec(.0092,.0088,.006,14).scale(1.1,1,.82),0,.032,0,0,0,0,0xc4ccd4);
  const s=new THREE.Shape();s.moveTo(-.0070,0);s.lineTo(-.0076,.040);s.quadraticCurveTo(-.0060,.058,.0030,.064);s.quadraticCurveTo(.0084,.044,.0070,0);s.closePath();daj('metal',new THREE.ExtrudeGeometry(s,{depth:.0014,bevelEnabled:true,bevelSize:.0008,bevelThickness:.0006,bevelSegments:2}).translate(0,0,-.0007),0,.034,0,0,0,0,0xdfe6ec)});
function muszla(co){const f=Math.random()*6,o=WIELK[co],G=new THREE.Group(),d=new THREE.Group(),g=new THREE.Group(),m=new THREE.Group();muszlaM??=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.62});perlowa??=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,color:0xb9b6b2,roughness:.30,metalness:.06});
  mieso??=(()=>{const q=new THREE.SphereGeometry(1,24,14),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),k=1+.08*sin(Math.atan2(x,z)*7);p.setXYZ(i,x*k,p.getY(i)*(1+.35*sin(x*4+z*3)),z*k)}q.computeVertexNormals();return q})();
  for(const [gr,q] of [[d,polowka(co,f,o,false)],[g,polowka(co,f,o,true)]]){const zr=q=>q.isBufferGeometry?q:q[0];gr.add(siatka(zr(q[0]),muszlaM),siatka(zr(q[1]),perlowa))}
  const c=co==='ostra'?.86:co==='almeja'?.70:.70,b=siatka(mieso,new THREE.MeshStandardMaterial({color:MIESO[co],roughness:.24}));b.scale.set(o*(co==='mejillon'?.17:.44),o*.075,o*(co==='mejillon'?.38:.46));b.position.set(0,co==='ostra'?-.004:-o*.10,o*c);m.add(b);m.visible=false;G.add(d,g,m);
  return{G,g,m,o,c:V(o*.12,co==='ostra'?.004:-o*.04,o*(c+.10)),dl:co==='ostra'?o*1.86:co==='almeja'?o*1.42:o*1.24,otw:co==='ostra'?2.45:1.75}}
const MIRAR=PER.mirar;
export function stworzEnMano({ja,P,kam,DZ,poznaj,kartka,doSiebie,zapisz,wybierz,wolne,otwarte,RZECZY,zna,niesie,dinero=()=>'',robaczki,miejsce,uzyj,leer}){
  let q=null,czas=0,dl=false,nastP=0;const _a=V(),_b=V(),_c=V(),_q=new THREE.Quaternion(),_m=new THREE.Matrix4(),_x=V(),_y=V(),_z=V();
  const zK=(o,x,y,z)=>o.set(x,y,z).applyQuaternion(kam.quaternion).add(kam.position),kier=(o,x,y,z)=>o.set(x,y,z).applyQuaternion(kam.quaternion).normalize(),pion=()=>kam.aspect<1;
  const perly=()=>{const l=P.perlas=(Array.isArray(P.perlas)?P.perlas:[]).filter(dobra),n=P.plecak.perla||0;while(l.length<n)l.push(losuj());l.length=min(l.length,n);return l};
  const jadalne=i=>!!SMAK[i];
  function precz(){if(!q)return;scena.remove(q.G);if(q.per)scena.remove(q.per);if(q.noz)scena.remove(q.noz);q.mon?.precz();q=null}
  /* sakiewka: otwarta, przechylona do oczu, a w środku tyle monet, ile się ma; przytrzymana brzęczy */
  function monedero(){if(!wolne())return doSiebie('Con las manos ocupadas, no puedo.'),false;if(q){const ta=q.mon;odloz(true);if(ta||q)return false}if(ja.narz!=='mano')wybierz('mano',true);const mon=sakiewka(P.monety),G=new THREE.Group();G.add(mon.G);scena.add(G);q={i:'$',G,mon,mu:null,sw:null,t:0,u:0,f:0,o:0,k:0,trz:0,kes:0,R:.075,br:0};DZ.wez();if(P.monety>0)graj('moneta',.10,{v:.9});poznaj('el monedero','portmonetka, sakiewka na monety',null,true);doSiebie(dinero());return true}
  function wez(i){if(i==='$')return monedero();if(!(P.plecak[i]>0)||!RZECZY[i])return false;if(!wolne())return doSiebie('Con las manos ocupadas, no puedo.'),false;if(q)precz();if(ja.narz!=='mano')wybierz('mano',true);let q9=null;const mu=MUSZLE.includes(i)?muszla(i):null,G=new THREE.Group();
    let sw=null;if(mu)G.add(mu.G);else if(i==='vela')G.add(sw=swiecaWLapie());else{const b=i==='perla'?bryla(q9=perly()[nastP++%P.perlas.length]):bulto(i,1);if(i==='perla')b.scale.setScalar(duza(q9[2]));if(i==='periodico')b.rotation.y+=Math.PI;/* tytułem do czytającego */b.traverse(m=>{if(m.isMesh){m.frustumCulled=false;m.castShadow=false}});G.add(b)}
    scena.add(G);q={i,G,mu,sw,t:0,u:0,f:0,o:0,k:0,trz:0,kes:0,R:ROZM[i]?.[0]||.06};DZ.wez();if(q9){q.R=.075;q.pr=duza(q9[2]);doSiebie(opis(q9)[0])}if(i==='periodico'&&P.enM?.includes('leer'))doSiebie(MIRAR[(P.perM=(P.perM??-1)+1)%MIRAR.length]);const [es,pl]=RZECZY[i];poznaj(es,pl,null,true);
    const w=mu?'navaja':sw?'vela':i==='periodico'?'leer':jadalne(i)?'comer':'';P.enM??=[];if(w&&!P.enM.includes(w)){if(w==='navaja'&&!P.navaja)return true;P.enM.push(w);zapisz();kartka(w==='leer'?'Mantén pulsado para leerlo. Un toque y vuelve a la mochila.':sw?'Mantén pulsado para encenderla o apagarla. Un toque y vuelve a la mochila.':mu?'Mantén pulsado y se abre con la navaja. Un toque y vuelve a la mochila.':'Mantén pulsado para comer. Un toque y vuelve a la mochila.',es,6500)}return true}
  function odloz(cicho){if(!q||q.kes>0&&q.f===0&&q.u>0)return;if(q.f===2)return doTorby();if(q.f>0){/* otwarta muszla: zostaje dla mew */if(!cicho){doSiebie('Las gaviotas se comerán el resto.');poznaj('la gaviota','mewa',null,true)}}if(q.pali)gasi();if(!cicho)graj('szelest',.07,{v:.9});precz()}
  /* ---------- świeca: przytrzymanie zapala ją albo gasi, bieg gasi, a po czterech godzinach gry zostaje tylko ogarek ---------- */
  const PALI_SIE=320;
  function zapal(){q.pali=1;q.bieg=0;graj('zapalka',.16,{v:1});poznaj('encender','zapalać',null,true)}
  function gasi(wiatr){q.pali=0;graj('dmuch',.10,{v:1.1});poznaj('apagar','gasić',null,true);if(wiatr)doSiebie('El viento la ha apagado.');zapisz()}
  function swieca(dt){if(q.trz){q.trz=0;q.pali?gasi():zapal()}if(!q.pali)return;q.bieg=hypot(ja.vx||0,ja.vz||0)>5?(q.bieg||0)+dt:0;if(q.bieg>.5)return gasi(1);P.velaR=(P.velaR??1)-dt/PALI_SIE;if(P.velaR>0)return;delete P.velaR;P.plecak.vela--;if(!(P.plecak.vela>0))delete P.plecak.vela;graj('dmuch',.06,{v:.8});precz();zapisz();doSiebie('Se ha acabado la vela.')}
  /* ---------- muszla ---------- */
  function otwiera(){const i=q.i;q.f=1;q.o=0;q.w=wMuszli(i);P.plecak[i]--;if(!(P.plecak[i]>0))delete P.plecak[i];zapisz();graj('muszla',.22,{v:.85});graj('kropla',.10,{v:.8,za:.10});poznaj('abrir','otwierać',null,true);if(q.w){q.per=bryla(q.w);q.per.scale.setScalar(duza(q.w[2])*.72);q.per.traverse(m=>{m.frustumCulled=false});scena.add(q.per)}}
  function bierze(){q.f=2;q.p=0;graj('kropla',.08,{v:1.3})}
  function doTorby(){const p=q.w;q.f=3;q.p=1;q.w=null;perly();P.plecak.perla=(P.plecak.perla||0)+1;P.perlas.push(p);zapisz();DZ.wez();kartka(opis(p)[0],'la perla',4200)}
  const PUSTE=['Nada. Solo agua de mar.','Está vacía. Otra vez será.','No hay perla. Pero huele a mar.'];let ktora=floor(Math.random()*3);
  /* ---------- jedzenie ---------- */
  function zjada(){const i=q.i,z=SMAK[i];if(q.f===0){P.plecak[i]--;if(!(P.plecak[i]>0))delete P.plecak[i]}zapisz();precz();poznaj('comer','jeść',null,true);if(z){doSiebie(z[0]);poznaj(z[1],z[2],null,true)}}
  function kes(){q.kes++;graj(MUSZLE.includes(q.i)?'kropla':'gryz',.20,{v:.94+Math.random()*.12});if(!MUSZLE.includes(q.i))graj('gryz',.12,{v:1.05,za:.22})}
  const DO=.62;/* tyle trwa jeden kęs */
  function tyk(dt){czas+=dt;if(!q)return;/* oddana komuś rzecz znika z łapy */if(!q.mon&&q.f===0&&!(P.plecak[q.i]>0))return precz();q.t+=dt;if(ja.narz!=='mano'||!wolne()||ja.plyn||ja.lezy||ja.stol||ja.ap&&q.f<1)return odloz(true);if(otwarte())q.trz=0;if(q.sw)return swieca(dt);if(q.mon){if(q.mon.ustaw(P.monety))q.br=.5;q.br=max(0,q.br-dt);if(q.trz&&(q.brz=(q.brz||0)-dt)<=0&&P.monety>0){q.brz=.34;q.br=.4;graj('moneta',.09,{v:.85+Math.random()*.4})}return}
    if(q.mu&&q.f===0){/* nożyk szuka szpary, a potem się obraca */if(q.trz&&!P.navaja){q.trz=0;doSiebie(P.bezN?'Marina abre ostras todos los días. Algo tendrá.':'Está cerrada. Sin una navaja no se abre.');P.bezN=1;return}const c=q.trz?1:-1.6,u0=q.u;q.u=kl(q.u+dt*c/1.7,0,1);if(q.u>.42&&u0<=.42||q.u>.66&&u0<=.66)graj('muszla',.10,{v:1.2});if(q.u>.50&&u0<=.50||q.u>.76&&u0<=.76)graj('noz',.09,{v:1.1});if(q.u>=1){q.trz=0;otwiera()}}
    else if(q.mu&&q.f===1){q.o=min(1,q.o+dt*1.5);q.mu.m.visible=true;if(q.o>=1&&!q.rzekl){q.rzekl=1;if(q.w){doSiebie('¡Una perla!');poznaj('la perla','perła',null,true)}else doSiebie(PUSTE[ktora++%3])}if(q.trz&&q.o>=1){if(q.w){q.trz=0;bierze()}else jedz(dt)}else if(q.k>0)jedz(dt)}
    else if(q.f===2){const p0=q.p;q.p=min(1,q.p+dt/.9);if(p0<1&&q.p>=1){doSiebie(opis(q.w)[0]);if(q.w[0]==='i')poznaj('irregular','nieregularny',null,true)}}
    else if(q.f===3){q.p-=dt/.45;if(q.p<=0){scena.remove(q.per);q.per=null;q.f=1;q.rzekl=1}}
    else if(q.i==='periodico'){if(q.trz){q.trz=0;leer()}}
    else if(!q.mu&&(q.trz||q.k>0)){if(jadalne(q.i))jedz(dt);else{q.trz=0;doSiebie(SUROWE.includes(q.i)?'Crudo no. En la cocina, quizá.':'Esto no se come.');if(SUROWE.includes(q.i))poznaj('crudo','surowy',null,true)}}}
  /* k: droga do pyska i z powrotem; ugryzione zjada się do końca */
  function jedz(dt){const ile=KESY[q.i]||3;q.k+=dt/DO;if(q.k>=.5&&q.kes<=floor(q.n||0)){kes();if(q.kes>=ile)return zjada()}if(q.k>=1){q.k=0;q.n=(q.n||0)+1;q.u=1}if(q.k>0&&!q.trz&&q.kes===0&&q.k<.4)q.k=0}
  /* ---------- gdzie to jest i jak trzymają łapy ---------- */
  function uloz(){const w=pion(),ch=sin(ja.krok*2)*.005*min(1,hypot(ja.vx||0,ja.vz||0)/2),wy=(1-miek(gl(0,.35,q.t)))*.22,od=sin(czas*1.3)*.002;
    if(q.sw){zK(q.G.position,w?.095:.165,(w?-.150:-.165)-wy+ch+od,w?-.40:-.43);kier(_z,0,0,-1);_z.y=0;_z.normalize();_y.set(0,1,0);kier(_x,1,0,0);_y.addScaledVector(_x,.10).normalize();_z.addScaledVector(_y,-_y.dot(_z)).normalize();_x.crossVectors(_y,_z);q.G.quaternion.setFromRotationMatrix(_m.makeBasis(_x,_y,_z));q.pl=q.sw.ustaw(P.velaR??1,q.pali,czas,min(1,hypot(ja.vx||0,ja.vz||0)/6));return}
    if(q.mu){const M=q.mu,ob=w?.80:1,u=q.u,e=miek(q.o),jd=q.k>0?miek(sin(min(1,q.k)*PI)):0,X0=(-.105*ob)+jd*.10+(w?.030*e:0),Y0=-.118-wy+ch+od-jd*.03,Z0=-.43+jd*.24;
      zK(q.G.position,X0,Y0,Z0);_z.copy(kier(_z,1,-.05-.0*e,.18));_y.copy(kier(_y,0,.80-jd*.6,.62));_y.addScaledVector(_z,-_y.dot(_z)).normalize();_x.crossVectors(_y,_z);q.G.quaternion.setFromRotationMatrix(_m.makeBasis(_x,_y,_z));
      const drg=q.f===0&&u>.35?sin(czas*21)*.012*gl(.35,.6,u):0;M.g.rotation.x=-M.otw*e-(q.f===0?.10*gl(.62,1,u):0)-drg*.4;
      if(q.per&&q.f===1){q.per.position.copy(M.c).applyQuaternion(q.G.quaternion).add(q.G.position);q.per.quaternion.copy(q.G.quaternion)}
      return}
    if(q.mon){const d=q.br>0?sin(czas*34)*.004*min(1,q.br*4):0;zK(q.G.position,(w?.012:.045)+d,(w?-.125:-.118)-wy+ch+od+abs(d)*.6,w?-.30:-.31);kier(_y,-.10,.62,.78);kier(_z,.25,-.70,.66);_z.addScaledVector(_y,-_y.dot(_z)).normalize();_x.crossVectors(_y,_z);q.G.quaternion.setFromRotationMatrix(_m.makeBasis(_x,_y,_z));q.G.scale.setScalar(mix(1.15,.95,min(1,(q.mon.h()-.044)/.05)));return}
    const e=q.k>0?miek(sin(min(1,q.k)*PI)):0,n=(KESY[q.i]||3),s=(1-.62*min(1,(q.kes)/n))*(q.i==='perla'?1:min(1.15,.075/q.R));
    const pe=q.i==='perla';zK(q.G.position,mix(pe?.050:w?.055:.095,.005,e),mix(pe?-.085:-.145,-.100,e)-wy+ch+od,mix(pe?-.32:-.42,-.15,e));kier(_z,.25,0,-1);_z.y*=.35;_z.normalize();_y.set(0,1,0);kier(_x,0,.35,.94);_y.lerp(_x,(q.i==='periodico'?.55:.22)+.35*e);_y.addScaledVector(_z,-_y.dot(_z)).normalize();_x.crossVectors(_y,_z);q.G.quaternion.setFromRotationMatrix(_m.makeBasis(_x,_y,_z));q.G.scale.setScalar(s)}
  function dlonie(){if(!q)return null;uloz();const w=pion(),sch=zK(_c,-.30,-.75,-.20);
    if(q.sw)return{p:[sch.clone(),q.G.position.clone()],k:ja.k,ch:['bok',{os:V(0,1,0).applyQuaternion(q.G.quaternion)}]};
    if(!q.mu){const p=_b.copy(q.G.position);_a.set(0,q.i==='perla'?-q.pr*.42:-.004,0);return{p:[sch.clone(),p.clone().add(_a)],k:ja.k,ch:['bok','spod']}}
    const M=q.mu,l=_a.set(0,-M.o*(q.i==='ostra'?.10:.24)-.004,M.dl*.30).applyQuaternion(q.G.quaternion).add(q.G.position).clone(),ob=w?.80:1;let r,ch;
    if(q.f<=1&&P.navaja&&!(q.k>0)&&!(q.f===1&&q.o>=1&&!q.w)){/* nożyk: czeka obok, wsuwa się w szparę i obraca */
      if(!q.noz){q.noz=navaja();q.noz.traverse(m=>{m.frustumCulled=false;m.castShadow=false});scena.add(q.noz)}q.noz.visible=true;const u=q.f===0?q.u:1-miek(q.o),wj=miek(gl(0,.40,u)),obr=gl(.45,1,u);
      const X=mix(.150,.098,wj)*ob+sin(czas*17)*.0016*gl(.4,.5,u),lip=_b.set(0,.002,M.dl).applyQuaternion(q.G.quaternion).add(q.G.position);kier(_y,-1,.10*(1-wj),-.12-.10*(1-wj));r=zK(V(),X,-.128-.03*(1-wj),-.40);/* ostrze trafia w brzeg muszli */if(wj>0)r.lerp(lip.addScaledVector(_y,-(.082-.030*gl(.38,.8,u))),wj);
      kier(_x,0,.2,1);_x.addScaledVector(_y,-_x.dot(_y)).normalize();_z.crossVectors(_x,_y);q.noz.quaternion.setFromRotationMatrix(_m.makeBasis(_x,_y,_z)).multiply(_q.setFromAxisAngle(V(0,1,0),PI/2+sin(obr*PI*1.5)*.85));q.noz.position.copy(r);ch={os:_y.clone()}}
    else{if(q.noz)q.noz.visible=false;
      if(q.f>=2&&q.per){const u=miek(kl(q.p,0,1)),z=_b.copy(M.c).applyQuaternion(q.G.quaternion).add(q.G.position),d=q.f===3?zK(V(),.10,-.30,-.30):z;r=d.clone().lerp(zK(V(),.060*ob,-.075,-.30),u);q.per.position.copy(r);q.per.quaternion.copy(kam.quaternion).multiply(_q.setFromAxisAngle(V(.2,1,0).normalize(),czas*.7));q.per.scale.setScalar(duza((q.f===2?q.w:P.perlas.at(-1))[2])*mix(.72,1,u));r.y-=duza((q.f===2?q.w:P.perlas.at(-1))[2])*.42;ch='spod'}
      else{r=zK(V(),.34,-.62,-.25);ch='bok'}}
    return{p:[l,r],k:ja.k,ch:['spod',ch]}}
  const _s=V();
  const rzecz={wez,odloz,duza,tyk,dlonie,perly,mam:()=>!!q,co:()=>q&&q.f===0?q.i:'',jadalne,
    /* przytrzymanie palca albo myszy zaczyna używanie, puszczenie kończy */
    trzymaj(){if(!q)return false;if(q.f<2)q.trz=1;return dl=true},pusc(){const b=dl;dl=false;if(q)q.trz=0;return b},zajety:()=>!!q&&(q.f===2||q.f===3||q.k>0||q.f===1&&!!q.w),
    klik(){if(!q)return false;if(q.t<.35)return true;if(q.f===1&&q.w){if(q.o>=1)bierze();return true}if(q.f===2){if(q.p>=1)doTorby();return true}if(q.f===3||q.k>0)return true;odloz();return true},
    /* co widzą inni: rzecz w łapie i to, że ktoś właśnie je */
    /* gdzie palą się świece trzymane w łapach: własna i innych osób */plomienie(osoby){const l=[];if(q?.pali&&q.pl){/* światło stoi trochę przed płomieniem, żeby nie wybielało samej łapy */const p=zK(V(),.06,0,-1.15);p.y=max(p.y,ja.y+.55);l.push([p.x,p.y,p.z])}for(const i in osoby){const o=osoby[i];if(o.en==='vela'&&o.enJ&&o.enG&&o.jest!==false){const p=o.enG.getWorldPosition(V());l.push([p.x+sin(o.k)*.12,p.y+.25,p.z+cos(o.k)*.12])}}return l},
    pole:()=>q?{en:q.mon?'$'+q.mon.ile():q.i+(q.k>0||q.pali?'!':'')}:{},odbierz(o,d){const s=typeof d.en==='string'?d.en.slice(0,14):'';o.enJ=s.endsWith('!');const i=s.replace('!','');o.en=RZECZY[i]||/^\$\d{1,6}$/.test(i)||i[0]==='~'&&ZYWE[i.slice(1)]?i:''},
    lapy(o,dt){if(o.en!==o.enB){if(o.enG)o.enG.removeFromParent();o.enG=null;o.enB=o.en;if(o.en){const g=o.enG=new THREE.Group();o.enS=null;g.add(o.en==='vela'?(o.enS=swiecaWLapie()):o.en[0]==='~'?zywe(o.en.slice(1)).G:o.en[0]==='$'?sakiewka(+o.en.slice(1)).G:bulto(o.en,1));o.b.m.add(g);g.scale.setScalar(1/(o.s||1.35))}}if(!o.enG)return;const C=o.b.chw;o.enU=(o.enU||0)+((o.enJ&&!o.enS?1:0)-(o.enU||0))*(1-Math.exp(-dt*9));const u=o.enU,p=[mix(-.17,-.05,u),mix(.50,.60,u),mix(.33,.40,u)];if(C&&!o.siad){C[1].p.set(...p);C[1].w=1}const sa=o.en[0]==='$';/* sakiewka stoi na łapie, trochę przechylona, żeby było widać monety */o.enG.position.set(p[0],p[1]+(sa?.088:.045),p[2]+(sa?.055:.02));o.enG.rotation.x=sa?.34:0;o.enS?.ustaw(1,o.enJ,czas)},
    /* nazwy na zdjęciach robi plecak; tu tylko to, co leży w łapie innej osoby */
    test:()=>q&&{i:q.i,f:q.f,u:q.u,o:q.o,p:q.p,k:q.k,kes:q.kes,w:q.w},_ust(w){if(q)q.w=w}};
  /* małe zwierzę w łapie (bichos.js) zajmuje to samo miejsce co rzecz: jest albo jedno, albo drugie */
  const b=stworzBichos({ja,kam,P,DZ,poznaj,doSiebie,kartka,zapisz,wybierz,otwarte,robaczki,miejsce,uzyj,wolne:()=>wolne()&&!q});
  return{...rzecz,bicho:b,oferty:b.oferty,mam:()=>!!q||b.mam(),co:()=>b.mam()?'~'+b.co():rzecz.co(),
    wez(i){if(b.mam())b.odloz();return wez(i)},odloz(c){b.mam()?b.odloz():odloz(c)},tyk(dt){tyk(dt);b.tyk(dt)},dlonie:()=>b.mam()?b.dlonie():dlonie(),
    klik:()=>b.mam()?b.klik():rzecz.klik(),trzymaj:()=>b.mam()?b.klik():rzecz.trzymaj(),pole:()=>b.mam()?{en:'~'+b.co()}:rzecz.pole(),
    /* przytrzymane zwierzę pod palcem albo myszą */chwyc(o){if(!o?.bich)return false;o.bich();return true}}}
export const SLOWA_MANO=()=>[...SLOWA_MONEDERO(),...SLOWA_BICHOS(),['la navaja','nożyk, scyzoryk'],['el nácar','masa perłowa'],['la barbilla','broda (część twarzy)'],['el bocado','kęs'],['jugoso','soczysty'],['crudo','surowy'],['amargo','gorzki'],['salado','słony'],['blando','miękki'],['irregular','nieregularny'],['achatado','spłaszczony'],['diminuto','maleńki'],['en forma de','w kształcie'],['chorrear','ściekać'],['salpicar','pryskać'],['la gota','kropla']];
