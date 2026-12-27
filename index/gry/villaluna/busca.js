/* Po filmie wstępnym (życzenie OP: „niech się szuka domku cioci”): osoba grająca wysiada na pomoście z rozmytym listem, na którym zostało
   tylko „la última casa”, i pyta mieszkańców «¿Dónde vive Rosa?». Wystarczy podejść i dotknąć kogoś (łapa pokazuje list, a on sam
   wypowiada pytanie) albo powiedzieć to na głos. Każdy odpowiada i pokazuje łapą kierunek prawdziwej drogi. Kto się zgubi, tego
   prowadzą dzieci. Na końcu Rosa stoi w drzwiach, wchodzi się za nią do środka i zaczyna się obiad (gra.js: obiad).
   P.busca=1: ta osoba szuka. S.busca={o:[numery szukających], f:{ines,mar,pedro,rosa,nen,nico}}: kto na kogo czeka, liczy gospodarz. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {trasa,staj} from './chodzenie.js';
import {SCHODY_PIESZO} from './port.js';
const {czas,mix,gl,kl}=X,{sin,cos,atan2,hypot,PI,exp,min,max}=Math,obr=(k,c,t)=>k+atan2(sin(c-k),cos(c-k))*t;
export const START_BUSCA=[73,-79.5,0];
const INES={x:73,z:-75.5,k:PI},MAR={x:74.05,z:-84.75,k:.35},MUR={nico:{x:-1.1,z:-29.6,k:PI},trini:{x:.4,z:-29.7,k:PI-.3}},GORA=SCHODY_PIESZO[0];
const T={pyt:['¿Dónde vive Rosa?','Gdzie mieszka Rosa?'],ines:[['Rosa vive en la última casa.','Rosa mieszka w ostatnim domu.'],['Pregunta: «¿Dónde vive Rosa?»','Pytaj: „Gdzie mieszka Rosa?”']],ven:['¡Ven!','Chodź!'],
  mar:['Arriba, en el pueblo. Sube la escalera.'],abajo:['Sube la escalera y pregunta arriba.'],arriba:['Todo recto, hasta la plaza.'],cruce:['En el cruce, a la derecha.','Ve hasta el cruce. Luego, a la derecha.'],humo:['Sigue el humo. Es la última casa.','Es la última casa. ¿Ves el humo?'],
  hola:['Hola. ¿Buscas a alguien?','Cześć. Szukasz kogoś?'],perdido:['¿Te has perdido? ¡Ven!','¿Os habéis perdido? ¡Venid!'],rosa:[['¡Ya estás aquí! Pasa, que la sopa no espera.','Nareszcie jesteś! Wchodź, zupa nie będzie czekać.'],['¡Ya estáis aquí! Pasad, que la sopa no espera.','Nareszcie jesteście! Wchodźcie, zupa nie będzie czekać.']]};
export const ZDANIA_BUSCA=T;
const goly=t=>' '+t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z ]+/g,' ').replace(/\s+/g,' ').trim()+' ';
export function stworzBusca(G){
  const {P,ja,npc}=G,S=()=>G.S(),st=()=>S().busca,f=()=>st()?.f||null,D=()=>W.DRZWI.rosa,odl=(a,b)=>hypot(a.x-b.x,a.z-b.z),osoba=j=>j===G.nr()?ja:G.osoby[j]||null;
  let ht=0,scena=null,stoje=0,ostatnie=null,ven=0,wstep=0,pokaz=0,mial={},postep={},pedro=null;
  const trwa=()=>P.busca===1&&P.intro===0,wstrzymaj=()=>trwa()&&(!!scena||wstep>0);
  /* ---------- droga i odpowiedź ---------- */
  const droga=q=>trasa(q.x,q.z,D().x,D().z)||[{x:D().x,z:D().z}],dlug=(q,t)=>t.reduce((s,p,i)=>s+odl(p,i?t[i-1]:q),0);
  function naDrodze(q,t,m){let a=q;for(const p of t){const d=odl(a,p);if(d>=m)return{x:mix(a.x,p.x,m/d),z:mix(a.z,p.z,m/d)};m-=d;a=p}return a}
  function strefa(q,t){if(q.z<-45||q.y<-10)return'abajo';if(odl(q,GORA)<24)return'arriba';return dlug(q,t)>58&&q.z<16?'cruce':'humo'}
  function odpowiedz(id){const q=npc[id],t=droga(q),s=strefa(q,t),l=id==='mar'?T.mar:T[s],c=naDrodze(q,t,13);mial[id]=(mial[id]||0)+1;
    G.zrob('pet',{id,co:'reka',x:+c.x.toFixed(1),z:+c.z.toFixed(1),y:null,s:6,es:l[(mial[id]-1)%l.length]})}
  /* dotknięty mieszkaniec: pokazuje mu się list, on go wącha, sam mówi pytanie i odpowiada */
  function pyta(id){if(scena||pokaz>0)return;const q=npc[id];q.k0=atan2(ja.x-q.x,ja.z-q.z);pokaz=3.4;G.rzuca(id,...T.pyt,true);setTimeout(()=>trwa()&&!scena&&odpowiedz(id),2300)}
  /* powiedziane na głos: dobra jest każda próba, w której słychać, o co chodzi; samo powitanie dostaje powitanie */
  function slyszy(id,t){if(!trwa()||scena)return false;const g=goly(t);if(/ (rosa|donde|casa|tia|vive|ultima|busco|carta) /.test(g)||mial['?'+id]){P.buscaG=1;setTimeout(()=>trwa()&&odpowiedz(id),350);return true}mial['?'+id]=1;G.rzuca(id,...T.hola,true);return true}
  /* ---------- kto gdzie czeka ---------- */
  function miejscePedra(){if(pedro)return pedro;const t=droga(GORA),a=naDrodze(GORA,t,3.2),b=naDrodze(GORA,t,6),k=atan2(b.x-a.x,b.z-a.z);return pedro={x:a.x-cos(k)*1.7,z:a.z+sin(k)*1.7,k:k+PI}}
  function cel(id){const w=f();if(!w)return null;const z=o=>({...o,v:2.2,dokl:1,smialo:1});
    if(id==='ines'&&w.ines)return z(INES);if(id==='mar'&&w.mar)return z(MAR);if(id==='pedro'&&w.pedro)return z(miejscePedra());
    if(id==='rosa'&&w.rosa)return z({x:D().x,z:D().z,k:D().k});if(MUR[id]){if(w.nico!=null)return{za:()=>osoba(w.nico)||ja,smialo:1};if(w.nen)return z(MUR[id])}return null}
  function ustaw(){if(!f())return;for(const [id,m] of [['ines',INES],['mar',MAR],['pedro',miejscePedra()],['nico',MUR.nico],['trini',MUR.trini]]){const q=npc[id];if(!q||!cel(id))continue;G.stop(q);staj(q);Object.assign(q,{x:m.x,z:m.z,k:m.k,k0:m.k,zaj:null,mpr:null,y:W.grunt(m.x,m.z)})}}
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
  function start(){P.busca=1;G.zapisz();G.zrob('busca',{v:1});wstep=.01}
  function tyk(dt){pokaz=max(0,pokaz-dt);if(!trwa())return;
    if(G.lodka()&&hypot(ja.x-73,ja.z+80)>60)G.bezLodki();
    if(wstep>0){const t0=wstep;wstep+=dt;const na=a=>t0<a&&wstep>=a;if(na(1.3))G.rzuca('ines',...T.ines[0],true);if(na(4.6)){G.rzuca('ines',...T.ines[1],true);const c=naDrodze(INES,droga(INES),13);G.zrob('pet',{id:'ines',co:'reka',x:+c.x.toFixed(1),z:+c.z.toFixed(1),y:null,s:6,es:''})}if(wstep>6.4){wstep=0;ostatnie=null}return}
    /* kto stoi na pomoście i nie wie, co dalej */if(!ven&&!scena&&f()?.ines&&ja.z<-72){const r=ostatnie;if(!r||odl(r,ja)>.6){ostatnie={x:ja.x,z:ja.z};stoje=0}else if((stoje+=dt)>5){ven=1;G.rzuca('ines',...T.ven,true);G.zrob('pet',{id:'ines',co:'gest',g:'saluda',es:''});G.drazek()}}
    const ro=npc.rosa;if(!scena&&f()?.rosa&&ro&&odl(ja,D())<3.9&&odl(ro,D())<1.3)wejscie();
    if(scena)krokSceny(dt)}
  /* ---------- drzwi cioci: ona wchodzi pierwsza, osoba grająca za nią i siada ---------- */
  function wejscie(){const raz=S().busca?.o.length>1?1:0,w=(a,b)=>{const [x,z]=G.wCioci(a,b);return{x,z}},m=G.miejsce();ja.scenka=1;ja.idzie=null;G.rzuca('rosa',...T.rosa[raz],true);
    scena={t:0,ja0:{x:ja.x,z:ja.z},ros:[w(1.55,5.6),w(1.55,3.4),w(1.75,.5),w(1.6,-.86),w(...G.ROSA_STOL)],my:[w(1.55,5.5),w(1.55,3.1),w(m[0]+.1,2.1),w(...m)]}}
  function idz(o,tr,v,dt){let s=v*dt;while(tr.length&&s>0){const p=tr[0],d=odl(o,p);if(d<=s){o.x=p.x;o.z=p.z;tr.shift();s-=d}else{const a=atan2(p.x-o.x,p.z-o.z);o.x+=sin(a)*s;o.z+=cos(a)*s;return a}}return null}
  function krokSceny(dt){const c=scena,q=npc.rosa;c.t+=dt;const e=1-exp(-dt*5);if(c.t<2.6){ja.k=obr(ja.k,atan2(q.x-ja.x,q.z-ja.z),e);ja.g=mix(ja.g,-.03,e);return}
    if(c.t>4.1){const a=idz(ja,c.my,1.55,dt),kon=!c.my.length,do_=kon||c.my.length<2?atan2(q.x-ja.x,q.z-ja.z):a;if(do_!=null)ja.k=obr(ja.k,do_,1-exp(-dt*3.2));const u=c.siad=kon||c.my.length<2?min(1,(c.siad||0)+dt/1.1):0;ja.y=mix(W.grunt(ja.x,ja.z,ja.y+.3),W.CIOCIA.y+.22,gl(0,1,u));ja.oczy=mix(1.45,1.28,gl(0,1,u));ja.g=mix(ja.g,u>.2?-.16:-.04,e);
      if(kon&&u>=1&&!c.ros.length)return koniec()}}
  function koniec(){scena=null;ja.scenka=0;ja.siedzi=true;P.busca=2;G.zrob('busca',{v:0});G.zapisz();G.siadla();G.obiad()}
  /* Rosa w czasie wejścia: idzie do stołu; oddaje prędkość dla rusz() albo null */
  function krok(id,q,dt){if(id!=='rosa'||!scena||scena.t<2.2)return null;if(q.tr)staj(q);q.zaj=null;const a=idz(q,scena.ros,1.5,dt);q.k=obr(q.k,a??W.CIOCIA.ry,1-exp(-dt*7));q.y=mix(q.y,scena.ros.length>3?W.grunt(q.x,q.z,q.y+.3):W.CIOCIA.y+.22,1-exp(-dt*10));if(a!=null)q.krok+=1.5*dt*2.73/q.h;return q.ide=mix(q.ide||0,a!=null?.6:0,1-exp(-dt*9))}
  return{trwa,wstrzymaj,scena:()=>!!scena,pyta,slyszy,cel,ustaw,regula,host,start,tyk,krok,/* 0…1: jak wysoko łapa trzyma list */list:()=>gl(0,.4,pokaz)*gl(3.4,3.0,pokaz),stan:()=>({f:f(),wstep,scena,postep})}}
