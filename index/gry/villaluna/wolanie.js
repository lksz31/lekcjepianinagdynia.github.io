/* Wołanie o pomoc. Kto usłyszy, ten przybiega; po trzecim krzyku przychodzi najbliższa osoba, nawet jeśli była daleko.
   Jeżeli ktoś naprawdę utknął, mieszkaniec staje na pewnym gruncie, rzuca linę i ciągnie. Nikt się nie przenosi:
   lina prowadzi po zboczu, przez krzaki i skały, a kończy się na ziemi, po której da się chodzić.
   Gospodarz wybiera, kto idzie (S.wol: numer osoby → kto, skąd, dokąd); linę liczy ten, kogo ciągną. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {brzeg,trasa,staj} from './chodzenie.js';
const {THREE,daj,grupa,walec,czas}=X,{hypot,atan2,sin,cos,min,max,abs,PI}=Math;
const goly=t=>' '+t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z ]+/g,' ').replace(/\s+/g,' ').trim()+' ';
const RODZ=[['pomoc',/ (socorro|auxilio|ayuda|ayudame|ayudadme|ayudenme|ayudeme|no puedo salir|no puedo moverme|me he caido|estoy atrapad[oa]|sacadme|sacame|saquenme|que alguien me ayude|necesito ayuda) /],['fuego',/ (fuego|incendio|se quema) /],['ladron',/ (ladron|ladrones|al ladron) /],['ktos',/ (hay alguien|me oye alguien|me oye|me ois|me oyen|alguien me oye|hay alguien ahi) /]],
  MOCNE=/ (socorro|auxilio|no puedo salir|no puedo moverme|me he caido|estoy atrapad[oa]|sacadme|saquenme|que alguien me ayude) /,CHWYT=/ (agarro|agarrada|agarrado|cuerda|tira|tirad|vale|ya|si|listo|lista|subeme|subidme|tengo|venga) /;
const SLYCHAC={szept:3,zwykle:9,glosno:24,krzyk:60},DZIECI=new Set(['nico','trini','quique']);
export const IDE={rosa:'¡Ay! ¡Aguanta, que ya voy!',paco:'¡Voy! ¡El pan puede esperar!',maria:'¡Voy corriendo! ¡No te muevas!',ines:'¡Voy! ¡Más rápido que una carta!',luis:'¡Ya voy! ¡Respira y cuenta hasta diez!',pedro:'¡Traigo una cuerda! ¡Aguanta!',mar:'¡Ya voy! ¡De cuerdas sé un rato!',duende:'¿Quién me llama? ¡Voy!',luz:'Te oigo. Ya voy.',ladron:'¿Y me llamas a mí? … Ya voy.',kram:'¡Que ya voy, que ya voy!',benito:'¡Voy! ¡Sigue gritando, que te oigo!',carmen:'¡Ya voy! ¡No te me pongas a llorar!',salva:'¡Voy! ¡Llevo la escalera!',nuria:'¡Voy! ¡Salvador, corre!',remedios:'¡Ya bajo! ¡Ciento treinta y tres escalones, espera!'};
const T={juz:['¡Ya voy, ya voy!','¡Te oigo! ¡Un momento!'],nie:['Otra vez con lo mismo…','Ahora no. Llama a otro.'],tu:['¡Aquí! ¿Quién llama?','¡Sí! ¡Por aquí!'],rzut:['¡Ahí va la cuerda! ¡Agárrate!','¡Agárrate a la cuerda!'],ciag:['¡Fuerte! ¡Uno, dos y… tres!','¡No la sueltes! ¡Tiro!'],kon:['Ya está. Respira.','Arriba. ¿Todo en su sitio?'],
  pomoc:['¿Qué pasa? ¿Estás bien?'],fuego:['¿Dónde está el fuego? No huelo a humo.'],ladron:['¿Por dónde se ha ido? ¿Qué te falta?'],darmo:['He venido corriendo. No grites si no pasa nada.'],
  nikt:['Nadie me oye. Tengo que gritar más fuerte.','¿Dónde está todo el mundo?'],utk:['No puedo salir de aquí. Si grito, alguien me oirá.']};
const jeden=l=>l[Math.random()*l.length|0];
export function stworzWolanie(G){
  const {ja,npc,LUDZIE,P}=G,ile={},patrza={},S=()=>G.S(),teraz=()=>performance.now()/1000;let f=null,zal='';const liny={};
  /* co ktoś woła; słowo powiedziane spokojnie do kogoś obok zostaje zwykłą rozmową */
  const rodzaj=t=>RODZ.find(q=>q[1].test(goly(t)))?.[0]||null;
  function slysz(t,glos,adresat){if(f?.faza==='czeka'&&CHWYT.test(goly(t))){chwyc();return true}const r=rodzaj(t);if(!r)return false;const gl=glos==='glosno'||glos==='krzyk';if(!gl&&!(r==='pomoc'&&MOCNE.test(goly(t)))&&r!=='ktos'&&adresat())return false;wolaj(r,glos);return true}
  const wolaj=(r,g='krzyk')=>G.zrob('wolam',{r,g,x:+ja.x.toFixed(2),y:+ja.y.toFixed(2),z:+ja.z.toFixed(2),nl:Object.keys(P.lub||{}).filter(i=>P.lub[i]<=-3)});
  /* miejsca: e – skraj, na którym kończy się lina; s – o krok dalej staje ten, kto ciągnie */
  function regula(kto,d){
    if(!isFinite(d.x+d.z+d.y)||!T[d.r]&&d.r!=='ktos')return false;const w=teraz(),q=ile[kto]??={n:0,t:0,darmo:0,dz:0};if(q.dz!==S().dz){q.dz=S().dz;q.darmo=0}if(w-q.t>75)q.n=0;q.t=w;q.n++;
    const akt=S().wol?.[kto];if(akt&&w-q.od<45){G.powiedz('*',{wol:{co:'juz',id:akt.id,kto}});return false}
    const zas=(SLYCHAC[d.g]||9)*(1+.5*(q.n-1)),l=Object.keys(LUDZIE).filter(id=>npc[id]&&!DZIECI.has(id)&&!npc[id].lodz&&!G.zajety(id)).map(id=>({id,d:hypot(npc[id].x-d.x,npc[id].z-d.z)*(npc[id].iz?1.5:1)})).sort((a,b)=>a.d-b.d),slysza=l.filter(o=>o.d<=zas);
    if(d.r==='ktos'){G.powiedz(slysza.length?'*':kto,{wol:slysza.length?{co:'tu',id:slysza[0].id,kto}:{co:'nikt',kto}});return false}
    const nie=o=>(d.nl||[]).includes(o.id)||q.darmo>1&&q.n<3,chetni=q.n>2?l:slysza.filter(o=>!nie(o));
    if(!chetni.length){G.powiedz(slysza.length?'*':kto,{wol:slysza.length?{co:'nie',id:slysza[0].id,kto}:{co:'nikt',kto}});return false}
    const m=brzeg(d.x,d.z,(x,z)=>G.wolneDla(x,z));let id=null;if(m)for(const o of chetni.slice(0,4)){const p=npc[o.id];if(hypot(p.x-m.s.x,p.z-m.s.z)<1||trasa(p.x,p.z,m.s.x,m.s.z)){id=o.id;break}}
    if(!id){G.powiedz(kto,{wol:{co:q.n>2?'brak':'nikt',kto}});return false}
    q.od=w;(S().wol??={})[kto]={id,r:d.r,x:m.s.x,z:m.s.z,k:atan2(d.x-m.s.x,d.z-m.s.z),ex:m.e.x,ez:m.e.z,f:''};G.powiedz('*',{wol:{co:'ide',id,kto,sl:slysza.filter(o=>o.id!==id).slice(0,4).map(o=>o.id),x:d.x,z:d.z}});return true}
  function regulaL(kto,d){const w=S().wol?.[kto];if(!w)return false;if(d.f==='koniec'||d.f==='darmo'){if(d.f==='darmo')(ile[kto]??={n:0,t:0,darmo:0}).darmo++;delete S().wol[kto];if(ile[kto])ile[kto].n=0;return true}if(d.f==='rzut'||d.f==='trzyma'){w.f=d.f;return true}return false}
  /* wiadomość do wszystkich: kto odpowiedział na wołanie i kto odwraca głowę */
  function wiesc(d){const id=d.id;if(d.co==='brak')return d.kto===G.nr()&&G.naDroge();if(d.co==='nikt')return d.kto===G.nr()&&G.doSiebie(jeden(T.nikt));if(!LUDZIE[id])return;const q=npc[id];
    G.rzuca(id,d.co==='ide'?IDE[id]||T.juz[0]:jeden(T[d.co]||T.tu),'',true);for(const i of d.sl||[]){const o=npc[i];if(o&&!o.iz&&!o.zaj&&!o.siad&&!o.cel){staj(o);patrza[i]={x:o.x,z:o.z,k:atan2(d.x-o.x,d.z-o.z),do:czas.value+4.5}}}if(d.co==='tu'&&q&&!q.iz&&!q.siad&&!q.cel){const c=d.kto===G.nr()?ja:G.osoby[d.kto];if(c){staj(q);patrza[id]={x:q.x,z:q.z,k:atan2(c.x-q.x,c.z-q.z),do:czas.value+5}}}}
  /* cel mieszkańca, który biegnie na pomoc; ważniejszy niż praca i dom, niższy niż scena questu */
  const biegnie=id=>{for(const k in S().wol||{}){const w=S().wol[k];if(w.id===id)return{x:w.x,z:w.z,k:w.k,v:4.8}}return null};
  function cel(id){const b=biegnie(id);if(b)return b;const p=patrza[id];if(p){if(czas.value>p.do)delete patrza[id];else return p}return null}
  /* ---- lina ---- */
  const N=26,M=7,GR=.019;function nowaLina(){const g=grupa(()=>daj('lina',new THREE.CylinderGeometry(1,1,1,M,N,true),0,0,0,0,0,0,0xe6d2a4)),w=grupa(()=>{daj('lina',new THREE.TorusGeometry(.062,.019,8,20),0,-.05,0,0,0,0,0xe6d2a4);daj('lina',new THREE.TorusKnotGeometry(.030,.018,44,8),0,.02,0,0,0,0,0xcbb488)}),s=grupa(()=>{for(let i=0;i<5;i++)daj('lina',new THREE.TorusGeometry(.13-.006*i,.014,6,22),0,i*.012,0,0,PI/2+.06*(i%2?1:-1),0,0xe6d2a4)});let me=null;for(const q of [g,w,s])q.traverse(m=>{m.frustumCulled=false});g.traverse(m=>{if(m.isMesh&&!me)me=m});X.scena.add(g,w,s);
    const p=me.geometry.attributes.position,no=me.geometry.attributes.normal,u=[];for(let i=0;i<p.count;i++)u.push([p.getY(i)+.5,atan2(p.getX(i),p.getZ(i))]);
    return{g,w,s,ustaw(a,b,zwis,rz=1){const A=X.V(),L=a.distanceTo(b),pk=t=>{const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;let y=a.y+(b.y-a.y)*t-zwis*4*t*(1-t);const gr=W.ziemia(x,z)+.02;if(rz&&y<gr&&t>.02&&t<.98)y=gr;return[x,y,z]};const ku=atan2(b.x-a.x,b.z-a.z),c=cos(ku),s=sin(ku);let ost=-1,P0=null;for(let i=0;i<u.length;i++){const [t,f]=u[i];if(t!==ost){ost=t;P0=pk(t);const q=pk(min(1,t+.02)),r=pk(max(0,t-.02)),h=hypot(q[0]-r[0],q[2]-r[2])||.001,v=q[1]-r[1],l=hypot(h,v);A.set(h/l,v/l,0)}const x=-sin(f)*GR,o=cos(f)*GR,wy=o*A.x,wp=-o*A.y;p.setXYZ(i,P0[0]+c*x+s*wp,P0[1]+wy,P0[2]-s*x+c*wp);no.setXYZ(i,(c*x+s*wp)/GR,wy/GR,(-s*x+c*wp)/GR)}p.needsUpdate=no.needsUpdate=true;w.position.copy(b);return L},widac(v){g.visible=v;w.visible=v;s.visible=false},precz(){X.scena.remove(g,w,s)}}}
  const lapyNpc=(q,V=X.V())=>V.set(q.x+sin(q.k)*.31*q.h,q.y+.42*q.h,q.z+cos(q.k)*.31*q.h);
  /* koniec liny przy osobie, która utknęła: z góry zwisa na wysokość piersi, po równym leży na ziemi */
  function koniecL(w){const q=npc[w.id],a=atan2(q.x-ja.x,q.z-ja.z),wys=q.y-ja.y>1.1,x=ja.x+sin(a)*.62,z=ja.z+cos(a)*.62;return X.V(x,wys?ja.y+1.12:max(W.ziemia(x,z),ja.y)+.06,z)}
  function chwyc(){if(f?.faza!=='czeka')return;f.faza='ciagnie';f.t=0;ja.lina=1;ja.idzie=null;G.DZ.wez();G.poznaj('la cuerda','lina, sznur',null,true);G.rzuca(f.w.id,jeden(T.ciag),'',true);G.zrob('lina',{f:'trzyma'})}
  const pusc=()=>{ja.lina=0;ja.utk=null;ja.vx=ja.vz=0;ja.dobre=[ja.x,ja.z,ja.y]};
  /* ruch ciągniętej osoby: po zboczu do góry i do przodu, w rytmie ciągnięcia */
  function idz(dt){if(!f||f.faza!=='ciagnie'){ja.lina=0;return 0}f.t+=dt;const w=f.w,dx=w.ex-ja.x,dz=w.ez-ja.z,l=hypot(dx,dz),pul=f.pul=.22+.9*max(0,sin(f.t*2*PI/1.15-PI/2)*.5+.5),n=min(l,2.4*pul*dt),nx=ja.x+(l?dx/l:0)*n,nz=ja.z+(l?dz/l:0)*n,g=l<1.2?W.grunt(w.ex,w.ez,npc[w.id].y+1):W.ziemia(nx,nz);
    if(g>ja.y+.32)ja.y+=min(1.9*pul*dt,g-ja.y);else{ja.x=nx;ja.z=nz;ja.y=g>ja.y?ja.y+(g-ja.y)*(1-Math.exp(-dt*12)):max(g,ja.y-2.6*dt)}
    if((f.szum=(f.szum||0)+dt)>1.15){f.szum=0;G.DZ.krok('')}
    if(l<.16&&abs(g-ja.y)<.2){ja.y=g;pusc();G.rzuca(w.id,jeden(T.kon),'',true);G.zrob('lina',{f:'koniec'});G.lubGo(w.id,.3);G.zapisz();f.faza='koniec';f.t=0}return 1.4*pul}
  const potrzebna=w=>{const d=hypot(w.ex-ja.x,w.ez-ja.z);if(d>70)return false;if(ja.utk)return true;return d>.9||abs(W.grunt(w.ex,w.ez,ja.y+1)-ja.y)>1?!G.droga(w.ex,w.ez,1.1):!G.wyjdz(ja.x,ja.z,ja.y)};
  function moja(dt){const w=S().wol?.[G.nr()];if(ja.utk&&!f&&hypot(ja.x-ja.utk.x,ja.z-ja.utk.z)>3.4)ja.utk=null;
    if(!w){zal='';if(f&&(f.faza!=='koniec'||(f.t+=dt)>1.2)){if(ja.lina)pusc();f.L.precz();f=null}return}
    const q=npc[w.id];if(!q)return;if(f&&f.w.id!==w.id){f.L.precz();f=null;ja.lina=0}
    if(!f){if(hypot(q.x-w.x,q.z-w.z)>1.6||q.iz||q.tr)return;const kl=w.id+':'+w.x+':'+w.z;if(zal===kl)return;zal=kl;
      if(w.r!=='pomoc'||!potrzebna(w)){const da=hypot(q.x-ja.x,q.z-ja.z)<7&&!G.otwarte();G.zrob('lina',{f:'darmo'});if(!da)return G.rzuca(w.id,T.darmo[0],'',true);if(w.r==='pomoc')return G.gadaj(w.id,T.pomoc[0]);return G.rzuca(w.id,T[w.r][0],'',true)}
      f={w,faza:'rzut',t:0,L:nowaLina(),B:X.V()};f.kon=koniecL(w);G.rzuca(w.id,jeden(T.rzut),'',true);G.zrob('lina',{f:'rzut'});G.DZ.zamach?.()}
    f.w=w;f.t+=f.faza==='ciagnie'?0:dt;const A=lapyNpc(q);
    if(f.faza==='rzut'){const t=min(1,f.t/1.05),L=A.distanceTo(f.kon);f.B.lerpVectors(A,f.kon,t);f.B.y+=sin(t*PI)*(.9+L*.10);f.L.ustaw(A,f.B,L*.05*t);f.L.w.rotation.set(t*9,0,0);if(t>=1){f.faza='czeka';f.t=0;G.DZ.krok('')}}
    else if(f.faza==='czeka'){if(hypot(ja.x-f.kon.x,ja.z-f.kon.z)>1.7)f.kon=koniecL(w);f.B.lerp(f.kon,1-Math.exp(-dt*5));f.B.x+=sin(czas.value*1.3)*.0015;f.L.w.rotation.set(0,q.k,0);f.L.ustaw(A,f.B,min(1.2,A.distanceTo(f.B)*.07));if(f.t>22){f.t=0;G.rzuca(w.id,T.rzut[1],'',true)}}
    else if(f.faza==='ciagnie'){const p=dlonie();f.L.ustaw(A,p[1],A.distanceTo(p[1])*.012);f.L.w.position.copy(p[0]);f.L.w.rotation.set(.4,q.k,0)}}
  /* gdzie na linie są moje łapy: przed piersią, jedna za drugą, w stronę tego, kto ciągnie */
  const _p=[X.V(),X.V()];function dlonie(){const q=npc[f.w.id],a=lapyNpc(q),x=a.x-ja.x,z=a.z-ja.z,l=hypot(x,z)||1,y=ja.y+ja.oczy-.42,n=max(-.5,min(1.4,(a.y-y)/l));for(const i of [0,1]){const d=.44+i*.20;_p[i].set(ja.x+x/l*d,y+n*d,ja.z+z/l*d)}return _p}
  const chwyt=()=>f?.faza==='ciagnie'?[[dlonie()[1],_p[0]],atan2(npc[f.w.id].x-ja.x,npc[f.w.id].z-ja.z)]:null;
  /* linę ciągniętą dla kogoś innego widzi też druga osoba grająca */
  function cudze(){const s=S().wol||{},nr=G.nr();for(const k in liny)if(!s[k]?.f||+k===nr){liny[k].precz();delete liny[k]}for(const k in s){const w=s[k],o=G.osoby[k],q=npc[w.id];if(+k===nr||!w.f||!o||!q)continue;const L=liny[k]??=nowaLina(),a=lapyNpc(q),x=a.x-o.x,z=a.z-o.z,l=hypot(x,z)||1,b=X.V(o.x+x/l*.42,o.y+(w.f==='trzyma'?.85:.3),o.z+z/l*.42);L.ustaw(a,b,a.distanceTo(b)*(w.f==='trzyma'?.012:.07))}}
  /* łapy tego, kto ciągnie: trzymają linę, a ciało odchyla się w rytm */
  function lapy(id,q){for(const k in S().wol||{}){const w=S().wol[k];if(w.id!==id||!w.f)continue;const C=q.b.chw;if(!C)return;const rz=f&&+k===G.nr()&&f.faza==='rzut'?max(0,1-f.t):0,pu=f&&+k===G.nr()&&f.pul||.4;for(const i of [0,1]){C[i].p.set((i?-1:1)*.06*q.h/q.s,(.42+rz*.16)*q.h/q.s,(.31-(i?.10:0)-pu*.03)*q.h/q.s);C[i].w=1}q.b.m.rotation.x=rz?.12:-.05-.10*pu;return}}
  function tyk(dt){moja(dt);cudze();if(!G.gosc())for(const k in S().wol||{}){if(!ile[k]||teraz()-ile[k].od>150&&S().wol[k].f!=='trzyma'){delete S().wol[k];G.rozglos()}}}
  return{biegnie,slysz,wolaj,regula,regulaL,wiesc,cel,idz,tyk,lapy,chwyt,chwyc,rodzaj,stan:()=>f&&{faza:f.faza,t:f.t,w:f.w},utknal(){if(P.intro<2)return false;const n=!ja.utk;ja.utk={x:ja.x,z:ja.z};if(n)G.doSiebie(T.utk[0]);return true},
    oferty(daje,patrzy,of){if(f?.faza==='czeka')daje(patrzy(f.B.x,f.B.y+.05,f.B.z,3.2,.75,[.35,.6,.5])+.35,()=>of('la cuerda','lina, sznur','Agárrate',chwyc))},
    krzyk:()=>ja.utk&&!f&&!S().wol?.[G.nr()],
    cele(){const l=[];for(const L of [f?.L,...Object.values(liny)])if(L)l.push({es:'la cuerda',pl:'lina, sznur',p:L.w.position.clone().add(X.V(0,.12,0)),r:.16,zyje:1,dal:18},{es:'el nudo',pl:'węzeł',p:L.w.position.clone(),r:.06,zyje:1,dal:5});return l}}}
