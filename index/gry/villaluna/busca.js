/* Po filmie wstępnym (życzenie OP: „niech się szuka domku cioci”): osoba grająca wysiada na pomoście z rozmytym listem, na którym zostało
   tylko „la última casa”, i pyta mieszkańców «¿Dónde vive Rosa?». Wystarczy podejść i dotknąć kogoś (łapa pokazuje list, a on sam
   wypowiada pytanie) albo powiedzieć to na głos. Każdy odpowiada i pokazuje łapą kierunek prawdziwej drogi. Kto się zgubi, tego
   prowadzą dzieci. Na końcu Rosa stoi w drzwiach, wchodzi się za nią do środka i zaczyna się obiad (gra.js: obiad).
   P.busca=1: ta osoba szuka. S.busca={o:[numery szukających], f:{ines,mar,pedro,rosa,nen,nico}}: kto na kogo czeka, liczy gospodarz. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {trasa,staj} from './chodzenie.js';
import {GORA as KONIEC} from './cuesta-uklad.js';
import {Pismo,wczytajLitery} from './pismo.js';
import {dym} from './cocina.js';
const {THREE,czas,mix,gl,kl}=X,{sin,cos,atan2,hypot,PI,exp,min,max}=Math,obr=(k,c,t)=>k+atan2(sin(c-k),cos(c-k))*t;
export const START_BUSCA=[73,-79.5,0];
const INES={x:72.35,z:-75.2,k:atan2(.6,-2.1)},MAR={x:74.05,z:-84.75,k:.35},MUR={nico:{x:-1.1,z:-29.6,k:PI},trini:{x:.4,z:-29.7,k:PI-.3}},GORA=(q=>({x:q.x-1.6,z:q.z-.4}))(KONIEC.w(KONIEC.L));/* górny koniec uliczki */
const T={pyt:['¿Dónde vive Rosa?','Gdzie mieszka Rosa?'],ines:[['Rosa vive en la última casa.','Rosa mieszka w ostatnim domu.'],['Pregunta: «¿Dónde vive Rosa?»','Pytaj: „Gdzie mieszka Rosa?”']],ven:['¡Ven!','Chodź!'],
  mar:['Arriba, en el pueblo. Sube la cuesta.'],abajo:['Sube la cuesta y pregunta arriba.'],arriba:['Todo recto, hasta la plaza.'],derecha:['En el cruce, a la derecha.','Ve hasta el cruce. Luego, a la derecha.'],izquierda:['En el cruce, a la izquierda.','Ve hasta el cruce. Luego, a la izquierda.'],recto:['Todo recto, por el camino.'],humo:['Sigue el humo. Es la última casa.','Es la última casa. ¿Ves el humo?'],
  hola:['Hola. ¿Buscas a alguien?','Cześć. Szukasz kogoś?'],perdido:['¿Te has perdido? ¡Ven!','¿Os habéis perdido? ¡Venid!'],rosa:[['¡Ya estás aquí! Pasa, que la sopa no espera.','Nareszcie jesteś! Wchodź, zupa nie będzie czekać.'],['¡Ya estáis aquí! Pasad, que la sopa no espera.','Nareszcie jesteście! Wchodźcie, zupa nie będzie czekać.']]};
export const ZDANIA_BUSCA=T;
const AQUI=['¡Aquí! ¡Ven!','Tutaj! Chodź!'];
const goly=t=>' '+t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z ]+/g,' ').replace(/\s+/g,' ').trim()+' ';
export function stworzBusca(G){
  const {P,ja,npc}=G,S=()=>G.S(),st=()=>S().busca,f=()=>st()?.f||null,D=()=>W.DRZWI.rosa,odl=(a,b)=>hypot(a.x-b.x,a.z-b.z),osoba=j=>j===G.nr()?ja:G.osoby[j]||null;
  let ust=0,list=null,ht=0,scena=null,stoje=0,ostatnie=null,ven=0,wstep=0,pokaz=0,zaraz=null,mial={},postep={},pedro=null;
  const trwa=()=>P.busca===1&&P.intro===0;
  /* ---------- droga i odpowiedź ---------- */
  const droga=q=>trasa(q.x,q.z,D().x,D().z)||[{x:D().x,z:D().z}],dlug=(q,t)=>t.reduce((s,p,i)=>s+odl(p,i?t[i-1]:q),0);
  function naDrodze(q,t,m){let a=q;for(const p of t){const d=odl(a,p);if(d>=m)return{x:mix(a.x,p.x,m/d),z:mix(a.z,p.z,m/d)};m-=d;a=p}return a}
  function strefa(q,t){if(q.z<-45||q.y<-10)return'abajo';if(odl(q,GORA)<24)return'arriba';if(dlug(q,t)<48)return'humo';
    /* w którą stronę naprawdę skręca droga: kierunek pierwszych metrów i ten za skrzyżowaniem */const A=naDrodze(q,t,6),B=naDrodze(q,t,26),C=naDrodze(q,t,40),a=atan2(A.x-q.x,A.z-q.z)-atan2(C.x-B.x,C.z-B.z),k=atan2(sin(a),cos(a));return k>.45?'derecha':k<-.45?'izquierda':'recto'}
  function odpowiedz(id){const q=npc[id],t=droga(q),s=strefa(q,t),l=id==='mar'?T.mar:T[s],c=naDrodze(q,t,13);mial[id]=(mial[id]||0)+1;
    G.zrob('pet',{id,co:'reka',x:+c.x.toFixed(1),z:+c.z.toFixed(1),y:null,s:6,es:l[(mial[id]-1)%l.length]})}
  /* dotknięty mieszkaniec: pokazuje mu się list, on go wącha, sam mówi pytanie i odpowiada */
  function pyta(id){if(scena||pokaz>0)return;wstep=0;const q=npc[id];q.k0=atan2(ja.x-q.x,ja.z-q.z);if(id==='rosa')return G.rzuca(id,...AQUI,true);pokaz=2.5;zaraz={id,t:2.4};G.rzuca(id,...T.pyt,true)}
  /* powiedziane na głos: dobra jest każda próba, w której słychać, o co chodzi; samo powitanie dostaje powitanie */
  function slyszy(id,t){if(!trwa()||scena)return false;const g=goly(t);if(id==='rosa'){G.rzuca(id,...AQUI,true);return true}if(/ (rosa|donde|casa|tia|vive|ultima|busco|carta) /.test(g)||mial['?'+id]){P.buscaG=1;zaraz={id,t:.35};return true}mial['?'+id]=1;G.rzuca(id,...T.hola,true);return true}
  /* ---------- kto gdzie czeka ---------- */
  function miejscePedra(){if(pedro)return pedro;const t=droga(GORA),a=naDrodze(GORA,t,3.2),b=naDrodze(GORA,t,6),k=atan2(b.x-a.x,b.z-a.z);return pedro={x:a.x-cos(k)*1.7,z:a.z+sin(k)*1.7,k:k+PI}}
  function cel(id){const w=f();if(!w)return null;const z=o=>({...o,v:2.2,dokl:1,smialo:1});
    if(id==='ines'&&w.ines)return z(INES);if(id==='mar'&&w.mar)return z(MAR);if(id==='pedro'&&w.pedro)return z(miejscePedra());
    /* kto już siedzi u niej przy stole, ten jej nie traci, gdy inna osoba dopiero szuka */if(id==='rosa'&&w.rosa&&(trwa()||P.intro>1))return z({x:D().x,z:D().z,k:D().k});if(MUR[id]){if(w.nico!=null){const o=osoba(w.nico)||ja,q=npc[id];/* z daleka idzie się drogą, dopiero blisko krok w krok */if(q&&odl(q,o)>60)return{...z({x:Math.round(o.x/8)*8,z:Math.round(o.z/8)*8}),v:4.4};return{za:()=>osoba(w.nico)||ja,smialo:1}}if(w.nen)return z(MUR[id])}return null}
  function ustaw(od){if(!f()&&!od)return;/* po ponownym wejściu do gry na pomoście już nikt nie czeka */const dol=ja.z<-60;for(const [id,m] of [...(dol?[['ines',INES],['mar',MAR]]:[]),['pedro',miejscePedra()],['nico',MUR.nico],['trini',MUR.trini]]){const q=npc[id];if(!q||!od&&!cel(id))continue;G.stop(q);staj(q);Object.assign(q,{x:m.x,z:m.z,k:m.k,k0:m.k,zaj:null,mpr:null,y:W.grunt(m.x,m.z)})}}
  /* ---------- gospodarz ---------- */
  function regula(kto,d){const s=S();if(d.v){s.busca??={o:[],f:{ines:1,mar:1,pedro:1,nen:1}};if(!s.busca.o.includes(kto))s.busca.o.push(kto)}else if(s.busca){s.busca.o=s.busca.o.filter(i=>i!==kto);if(!s.busca.o.length)delete s.busca}G.rozglos()}
  function host(dt){const s=st();if(!s||(ht+=dt)<.5)return;const kr=ht;ht=0;const l=s.o.map(osoba).filter(Boolean),w=s.f;let zm=0;if(!l.length)return;const blisko=q=>min(...l.map(o=>odl(o,q))),gasz=k=>{if(w[k]){delete w[k];zm=1}};
    if(blisko(INES)>20){gasz('ines');gasz('mar')}
    if(w.pedro){const d=blisko(npc.pedro);if(d<8)w.pedro=2;else if(d>17&&w.pedro===2)gasz('pedro')}
    const r=blisko(D());if(r<18&&!w.rosa){w.rosa=1;zm=1}else if(r>30)gasz('rosa');
    /* ktoś błądzi: droga do Rosy nie robi się krótsza od 45 s, choć osoba chodzi */
    if(w.nico==null&&w.nen)for(const i of s.o){const o=osoba(i);if(!o||o.z<-34||r<26)continue;const p=postep[i]??={n:1e9,t:0,l:0};if((p.l-=kr)<0){p.l=3;const L=dlug(o,droga(o));if(L<p.n-5){p.n=L;p.t=0}}if((p.t+=kr)>45){w.nico=i;zm=1;break}}
    if(w.nico!=null){const o=osoba(w.nico);if(!o||r<14){delete w.nico;delete w.nen;zm=1}else if(odl(npc.nico,o)<3.4){const c=naDrodze(D(),droga(o).slice().reverse(),5),i=w.nico;delete w.nico;delete w.nen;zm=1;G.prowadz(i,{id:'nico',co:'lleva',x:+c.x.toFixed(2),z:+c.z.toFixed(2),fin:'',es:T.perdido[s.o.length>1?1:0]})}}
    if(zm)G.rozglos()}
  /* ---------- pomost: pierwsze słowa Inés ---------- */
  /* najpierw wszyscy na swoje miejsca, zanim kamera ruszy z miejsca, potem pierwsze słowa Inés */
  function przygotuj(){P.busca=1;ust=0;ven=0;G.zapisz();G.zrob('busca',{v:1});ustaw(1)}
  function start(){if(odl(ja,{x:START_BUSCA[0],z:START_BUSCA[1]})<2)wstep=.01}
  /* rozmyty list: widać już tylko „la última casa”; na czas pytania łapy podnoszą go przed oczy */
  function robList(){const c=document.createElement('canvas');c.width=760;c.height=540;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    const p=new Pismo(c,t,(g,W,H)=>{g.fillStyle='#f6eed9';g.fillRect(0,0,W,H);for(let i=0;i<46;i++){const y=[.14,.26,.74,.86][i%4]*H,x=(.10+.80*((i*.618)%1))*W,r=18+(i*7)%26,a=g.createRadialGradient(x,y,0,x,y,r*1.6);a.addColorStop(0,'rgba(107,68,35,.13)');a.addColorStop(1,'rgba(107,68,35,0)');g.fillStyle=a;g.fillRect(x-r*2,y-r*.9,r*4,r*1.8)}g.strokeStyle='#e2d5b4';g.lineWidth=9;g.strokeRect(0,0,W,H)},{kol:'#6b4423',mg:46});
    const pisz=k=>p.ustaw('la última casa',{kol:'#6b4423',reka:1,px:98,k});pisz(0);wczytajLitery('la última casa').then(()=>pisz(1));list=new THREE.Mesh(new THREE.PlaneGeometry(.25,.178),new THREE.MeshStandardMaterial({map:t,roughness:.95,side:THREE.DoubleSide}));list.frustumCulled=false;list.visible=false;list.rotation.order='YXZ';G.scena.add(list);return list}
  const naList=()=>gl(0,.4,2.5-pokaz)*gl(0,.45,pokaz),_v=new THREE.Vector3();
  function tykListu(){const u=pokaz>0?naList():0;if(u<=.01){if(list)list.visible=false;return}const m=list||robList(),k=G.kam,s=sin(ja.k),c=cos(ja.k),h=Math.tan(k.fov*PI/360)*.44;m.visible=true;m.position.set(k.position.x+s*.44,k.position.y+Math.tan(ja.g)*.44-h*mix(1.55,.57,u),k.position.z+c*.44);m.rotation.set(-.34,ja.k+PI,0);m.updateMatrixWorld()}
  function dlonie(){if(!list?.visible)return null;return[1,-1].map(q=>new THREE.Vector3(q*-.119,-.040,.004).applyMatrix4(list.matrixWorld))}
  function tyk(dt){pokaz=max(0,pokaz-dt);tykListu();dymek(dt);if(!trwa())return;/* list opada i dopiero wtedy pada odpowiedź: widać wyciągniętą łapę */if(zaraz&&(zaraz.t-=dt)<=0){const {id}=zaraz;zaraz=null;if(!scena)odpowiedz(id)}if(!ust&&f()){ust=1;if(ja.z<-60)ustaw()}
    {const l=G.lodka();if(l){const y=l.userData.y0??=l.position.y;l.position.y=y+sin(czas.value*.9)*.045;l.rotation.z=sin(czas.value*.7)*.03}}
    if(G.lodka()&&hypot(ja.x-73,ja.z+80)>60)G.bezLodki();
    if(wstep>0){const t0=wstep;wstep+=dt;const na=a=>t0<a&&wstep>=a;if(na(1.3))G.rzuca('ines',...T.ines[0],true);if(na(4.6)){G.rzuca('ines',...T.ines[1],true);const c=naDrodze(INES,droga(INES),13);G.zrob('pet',{id:'ines',co:'reka',x:+c.x.toFixed(1),z:+c.z.toFixed(1),y:null,s:6,es:''})}if(wstep>6.4){wstep=0;ostatnie=null}return}
    /* kto stoi na pomoście i nie wie, co dalej */if(!ven&&!scena&&f()?.ines&&ja.z<-72){const r=ostatnie;if(!r||odl(r,ja)>.6){ostatnie={x:ja.x,z:ja.z};stoje=0}else if((stoje+=dt)>5){ven=1;G.rzuca('ines',...T.ven,true);G.zrob('pet',{id:'ines',co:'gest',g:'saluda',es:''});G.drazek()}}
    const ro=npc.rosa;if(!scena&&f()?.rosa&&ro&&odl(ja,D())<3.9&&odl(ro,D())<1.3)wejscie();
    if(scena)krokSceny(dt)}
  /* dym z komina cioci: widać go z daleka, kto dojdzie do ostatniego domu, ten już wie dokąd */
  let kom=null,moc=0;const KOM=(([x,z])=>new THREE.Vector3(x,W.CIOCIA.y+5.9,z))(G.wCioci(...G.KOMIN));
  function dymek(dt){const c=f()?1:0;moc=max(0,min(1,moc+(c?dt/3:-dt/6)));if(!moc)return void(kom&&(kom.m.visible=false));kom??=dym(34,{v:.06,wys:7.5,roz:.34,k:0xc9c6c4,d:1.9});kom.ust(KOM,.20*moc,czas.value,[6.5,-2.6])}
  /* ---------- drzwi cioci: ona wchodzi pierwsza, osoba grająca za nią i siada ---------- */
  function wejscie(){const raz=S().busca?.o.length>1?1:0,w=(a,b)=>{const [x,z]=G.wCioci(a,b);return{x,z}},m=G.miejsce();ja.scenka=1;ja.idzie=null;G.rzuca('rosa',...T.rosa[raz],true);
    scena={t:0,ja0:{x:ja.x,z:ja.z},ros:[w(1.55,5.6),w(1.55,3.4),w(1.75,.5),w(1.6,-.86),w(...G.ROSA_STOL)],my:[w(1.55,7.3),w(1.55,5.2),w(1.55,3.1),w(m[0]+.1,2.1),w(...m)]}}
  function idz(o,tr,v,dt){let s=v*dt;while(tr.length&&s>0){const p=tr[0],d=odl(o,p);if(d<=s){o.x=p.x;o.z=p.z;tr.shift();s-=d}else{const a=atan2(p.x-o.x,p.z-o.z);o.x+=sin(a)*s;o.z+=cos(a)*s;return a}}return null}
  function krokSceny(dt){const c=scena,q=npc.rosa;c.t+=dt;const e=1-exp(-dt*5);if(c.t<4.1){/* kto stoi w samym progu, cofa się o krok */const d=odl(ja,D());if(d<1.9&&c.t<2){const a=atan2(ja.x-D().x,ja.z-D().z),z=d<.35?D().k:a;ruszJa(sin(z)*1.3*dt,cos(z)*1.3*dt)}else c.v=0;ja.k=obr(ja.k,atan2(q.x-ja.x,q.z-ja.z),e);ja.g=mix(ja.g,-.03,e);return}
    {const x0=ja.x,z0=ja.z,a=idz(ja,c.my,1.55,dt),kon=!c.my.length,/* patrzy tam, dokąd idzie: w drzwi, a przy stole na Rosę */cz=c.my.length>3?c.my[2]:q,do_=kon||c.my.length<2||c.my.length>3?atan2(cz.x-ja.x,cz.z-ja.z):a;c.v=hypot(ja.x-x0,ja.z-z0)/max(dt,.001);ja.krok+=c.v*dt*2.1;if(do_!=null)ja.k=obr(ja.k,do_,1-exp(-dt*3.2));const u=c.siad=kon||c.my.length<2?min(1,(c.siad||0)+dt/1.1):0;ja.y=mix(W.grunt(ja.x,ja.z,ja.y+.3),W.CIOCIA.y+.22,gl(0,1,u));ja.oczy=mix(1.45,1.28,gl(0,1,u));ja.g=mix(ja.g,u>.2?-.16:-.04,e);
      if(kon&&u>=1&&!c.ros.length)return koniec()}}
  const ruszJa=(a,b)=>{ja.x+=a;ja.z+=b;scena.v=1.3;ja.krok+=hypot(a,b)*2.1;ja.y=W.grunt(ja.x,ja.z,ja.y+.3)};
  function koniec(){scena=null;ja.scenka=0;ja.siedzi=true;P.busca=2;G.zrob('busca',{v:0});G.zapisz();G.siadla();G.obiad()}
  /* Rosa w czasie wejścia: idzie do stołu; oddaje prędkość dla rusz() albo null */
  function krok(id,q,dt){if(id!=='rosa'||!scena)return null;if(q.tr)staj(q);q.zaj=null;if(scena.t<2.4){q.k=obr(q.k,atan2(ja.x-q.x,ja.z-q.z),1-exp(-dt*6));return q.ide=mix(q.ide||0,0,1-exp(-dt*9))}const a=idz(q,scena.ros,1.5,dt);q.k=obr(q.k,a??W.CIOCIA.ry,1-exp(-dt*7));/* przy stole siada: tak samo wysoko sadza ją rosaTu() */q.y=mix(q.y,scena.ros.length>3?W.grunt(q.x,q.z,q.y+.3):W.CIOCIA.y+(scena.ros.length?.22:.5),1-exp(-dt*(scena.ros.length?10:3.4)));if(a!=null)q.krok+=1.5*dt*2.73/q.h;return q.ide=mix(q.ide||0,a!=null?.6:0,1-exp(-dt*9))}
  return{trwa,przygotuj,/* w scence nogi prowadzi scenka: z jaką prędkością */idzie:()=>scena?scena.v||0:null,scena:()=>!!scena,pyta,slyszy,cel,ustaw,regula,host,start,tyk,krok,dlonie,/* wszyscy obecni dopiero szukają: słońce czeka z zachodem */czeka:()=>!!f()&&S().h>18.4&&S().h<19&&st().o.length>=G.obecni().length,stan:()=>({f:f(),wstep,scena,postep,pokaz})}}
