/* Czołówka: przypłynięcie do Villaluny. Dziwne zwyczaje widać tylko kątem oka, nikt niczego nie tłumaczy.
   Rejs i pomost oglądamy oczami przypływającej osoby. Ostatnie ujęcie kończy się dokładnie w kadrze, w którym tworzy się postać:
   Marina pyta „a ty kto?”, postać odwraca się i dopiero wtedy wybiera się, kim jest. Potem krótkie powitanie u cioci, już z gotową postacią.
   Napisy są po hiszpańsku, na dole, a słowa można sprawdzić dotknięciem. */
import {THREE,w,macierz,daj,grupa,klocek,walec,toczony,V} from './silnik.js';
import * as W from './swiat.js';
import {Pismo} from './pismo.js';
import {rekwizyt} from './rekwizyty.js';
import {PIEKARNIA,SZKOLA} from './questy-dane.js';
const gl=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,MOR=-26;
import {stworzDzwieki} from './dzwieki.js';
export function stworzFilm({kam,scena,el,$,figura,usunFigure,rusz,wzrok,npc,Lektor,esT,imie,wCioci,karty,ogladane}){
  const dz=stworzDzwieki();
  let gra=false,ujecie=0,cz=0,l=[],kon=null,fig=[],rzeczy=[],lodz=null,list=null,koniec=null,zas=null,mowi=0,kolej=[],razem=false,czeka=false,tlem=false,kadr=null,fov0=62;
  const napis=(kto,es)=>{const n=$('napis'),t=esT(es);t.dataset.czyta=1;n.replaceChildren(el('p','kto',imie(kto)),t);n.hidden=false;mowi=1;const q=npc[kto],stary=ujecie;let gotow=false;const min=1600+es.length*62,od=performance.now(),dalej=()=>{const r=min-(performance.now()-od);setTimeout(()=>{if(gra&&stary===ujecie){n.hidden=true;mowi=0}},Math.max(260,Lektor.moze?.()?Math.min(r,300):r))};
    Lektor.mow(es,kto,{slowo:(a,b)=>{karty.napis.czytane(a,b);if(a>=0&&q)q.mowi=.5},koniec:()=>{if(!gotow){gotow=true;dalej()}}})};
  /* łódź płynie tą samą drogą przez trzy pierwsze ujęcia */
  const droga=s=>{const a=gl(0,1,s);return[mix(104,75.7,a),mix(-178,-86,s)]};
  function naLodzi(s,t){const [x,z]=droga(s),[a,b]=droga(Math.min(1,s+.01)),k=s<.98?Math.atan2(a-x,b-z):lodz.rotation.y;lodz.position.set(x,MOR+.12+Math.sin(t*1.3)*.07,z);lodz.rotation.set(Math.sin(t*1.1)*.025,k,Math.sin(t*.9)*.04,'YXZ');lodz.updateMatrixWorld()}
  const zLodzi=(x,y,z)=>V(x,y,z).applyMatrix4(lodz.matrixWorld);
  function pasazer(q,x,z,t,k=0){const p=zLodzi(x,.30,z);Object.assign(q,{x:p.x,y:p.y,z:p.z,k:lodz.rotation.y+k,siad:1,jest:true});rusz(q,0,t)}
  const patrz=(a,b)=>{kam.position.set(...a);kam.lookAt(...b)};
  const stan=(id,x,z,k,o={})=>{const q=npc[id];Object.assign(q,{x,z,y:o.y??W.grunt(x,z),k,siad:o.siad?1:0,ide:0,tu:1})};
  const dod=(r,x,y,z,k=0,t='')=>{const g=rekwizyt(r,x,y,z,k,t);rzeczy.push(g);return g};
  const idzie=(q,a,b,s,t,dt,o=0,po='kamien')=>{const x=mix(a[0],b[0],s),z=mix(a[1],b[1],s),k=Math.atan2(b[0]-a[0],b[1]-a[1]);q.krok+=dt*3.4;Object.assign(q,{x:x+Math.cos(k)*o,z:z-Math.sin(k)*o,k,siad:0,jest:true});q.y=W.grunt(q.x,q.z,1e9);rusz(q,1,t);dz.krok(o,q.krok,po,o?.7:1)};
  const ile=()=>razem;
  /* na kogo ktoś patrzy; bez tego wzrok błądzi na wprost */
  const twarz=q=>({get x(){return q.x},get y(){return q.y+q.h*.74},get z(){return q.z}}),naco=(id,q)=>{npc[id].naco=q&&twarz(q)};
  const oczy=(x,y,z,a,b,c)=>{const o=zLodzi(x,y,z),q=zLodzi(a,b,c);patrz([o.x,o.y,o.z],[q.x,q.y,q.z])},pole=f=>{if(Math.abs(kam.fov-f)>.01){kam.fov=f;kam.updateProjectionMatrix()}};
  /* Inés na pomoście rozpoznaje listy po zapachu; f: miejsce w kółku jej czynności, 0–1 */
  let koperta=null;
  function stanInes(){list.visible=false;naLodzi(1,0);stan('ines',72.35,-75.2,.9,{y:MOR+1.14});koperta=dod('koperta',72.7,MOR+1.8,-74.9,.9);koperta.rotation.set(1.15,.9,0,'YXZ');dod('worek',72.05,MOR+1.14,-74.5,.3);for(let i=0;i<4;i++)dod('koperta',72.5+i*.16,MOR+1.15+i*.004,-74.25-(i%2)*.18,i*1.3)}
  function wachaInes(f){const w0=Math.max(gl(.06,.14,f)*(1-gl(.40,.48,f)),gl(.54,.62,f)*(1-gl(.92,1,f))),q=npc.ines;q.k=.9-gl(.44,.52,f)*(1-gl(.93,1,f))*.25;koperta.position.set(72.35+Math.sin(q.k)*.44,MOR+mix(1.66,2.02,w0),-75.2+Math.cos(q.k)*.44);koperta.rotation.y=q.k}
  /* ujęcia: ms – najkrótszy czas, start, tyk(s 0–1, t, dt), kwestie [kiedy, kto, tekst] */
  const UJECIA=[
   {ms:9.5,m:()=>[[.8,'rosa',ile()?'Queridos: venid a comer. Vivo en la última casa, encima del cañón.':'Hola: ven a comer. Vivo en la última casa, encima del cañón.'],[1,'rosa',ile()?'Traed hambre y muchas historias. Un beso, tía Rosa.':'Trae hambre y muchas historias. Un beso, tía Rosa.']],
    start(){npc.mar.tu=1},tyk(s,t){naLodzi(.02+s*.26,t);pasazer(npc.mar,0,-1.15,t);
     list.visible=true;const p=zLodzi(.10,1.14,1.0),o=zLodzi(.06,1.66,.18);list.position.copy(p);list.quaternion.copy(lodz.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.78,Math.PI,0,'YXZ')));const h=gl(.55,1,s),c=zLodzi(mix(.1,.35,h),mix(.98,1.40,h),mix(1.0,4.6,h));patrz([o.x,o.y,o.z],[c.x,c.y,c.z])}},
   {ms:8,m:()=>[[2.4,'mar',ile()?'Agarraos, que ya se ve el muelle.':'Agárrate, que ya se ve el muelle.']],
    start(){},tyk(s,t){naLodzi(.30+s*.42,t);pasazer(npc.mar,0,-1.15,t);list.visible=false;const a=mix(-.95,.05,gl(0,.72,s));oczy(0,1.68,.15,Math.sin(a)*9,mix(1.9,2.5,s),.15+Math.cos(a)*9)}},
   {ms:7.8,m:()=>[[5.0,'mar','Será la humedad.']],
    start(){listP.s={kol:'#24409a',reka:1,wolno:6};listP.splyn()},tyk(s,t){naLodzi(.72+s*.22,t);pasazer(npc.mar,.1,-1.15,t);list.visible=true;const p=zLodzi(.04,1.10,.98),o=zLodzi(.04,1.62,.30);list.position.copy(p);list.quaternion.copy(lodz.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.86,Math.PI,0,'YXZ')));const c=zLodzi(.04,mix(1.09,1.12,s),.985),d=o.distanceTo(p),caly=Math.max(.643*.55,.52*.54/kam.aspect);/* list wypełnia kadr, żeby było widać, jak rozpływa się każda litera */pole(2*Math.atan(caly/d*mix(1.04,.80,gl(.02,.55,s)))*180/Math.PI);patrz([o.x,o.y,o.z],[c.x,c.y,c.z])}},
   {ms:7.5,m:()=>[[.9,'maria','¿Qué toca hoy?'],[3.0,'paco','Huele y lo sabes.']],
    start(){const [x,z]=PIEKARNIA(.2,4.4),d=W.DRZWI.paco,p=W.szyldy.pan.p;stan('paco',d.x,d.z,d.k);const a=PIEKARNIA(1.15,5.35);stan('maria',a[0],a[1],Math.atan2(d.x-a[0],d.z-a[1]));const g=dod('chlebsznur',p.x,p.y-.30,p.z,d.k);g.userData.kolysz=1;naco('maria',npc.paco);naco('paco',npc.maria)},
    tyk(s,t){const d=W.DRZWI.paco,p=W.szyldy.pan.p,n=[Math.sin(d.k),Math.cos(d.k)],b=[Math.cos(d.k),-Math.sin(d.k)],e=gl(.15,.75,s),o=mix(2.6,5.4,e),bo=mix(-.7,-2.6,e);patrz([p.x+n[0]*o+b[0]*bo,mix(p.y-.1,d.y0+1.75,e),p.z+n[1]*o+b[1]*bo],[mix(p.x,d.x+n[0]*.5,e),mix(p.y-.25,d.y0+1.05,e),mix(p.z,d.z+n[1]*.5,e)])}},
   {ms:7,m:()=>[[.8,'luis','Página doce. Había una vez… un barco.'],[4.4,'duende','Un barco…']],
    start(){const [x,z]=SZKOLA(1.5,4.6),[a,b]=SZKOLA(.2,5.7);const k=Math.atan2(a-x,b-z);stan('luis',x,z,k);stan('duende',a,b,k+Math.PI);naco('duende',npc.luis);naco('luis',npc.duende);this.p=[x,z,a,b,k];const y=W.grunt(x,z);dod('ksiazkapusta',x+Math.sin(k)*.52,y+.70,z+Math.cos(k)*.52,k+Math.PI)},
    tyk(s){const [x,z,a,b,k]=this.p,y=W.grunt(x,z),n=[Math.sin(k),Math.cos(k)],c=[Math.cos(k),-Math.sin(k)],q=-mix(1.75,1.35,s),o=mix(.35,.62,s);patrz([x+n[0]*o+c[0]*q,y+mix(1.95,1.85,s),z+n[1]*o+c[1]*q],[x+n[0]*.62,y+.66,z+n[1]*.62])}},
   {ms:6.5,m:()=>[],start(){stan('luz',.15,-30.75,Math.PI-.75);dod('swieczka',1.55,W.grunt(.9,-30.6)+.98,-31.5);stan('ladron',4,-29,2.6)},
    tyk(s,t,dt){const q=npc.ladron;idzie(q,[5.2,-29.6],[1.7,-25.4],s,t,dt);const y=W.grunt(0,-28);patrz([mix(-2.3,-1.7,s),y+1.65,mix(-27.0,-27.5,s)],[2.0,y+.85,-32.4])}},
   {ms:7.5,m:()=>[[1.2,'ines','Esta huele a pan. Es de Paco.'],[4.6,'ines','Y esta… a pescado. Marina.']],start(){stanInes()},
    tyk(s,t){naLodzi(.955+s*.045,t);pasazer(npc.mar,0,-1.15,t);if(fig[0])pasazer(fig[0],0,.30,t);wachaInes(s);patrz([mix(74.2,73.9,s),MOR+mix(2.35,2.5,s),mix(-71.2,-72.4,s)],[72.9,MOR+1.95,-78])}},
   /* jedno ujęcie: z łodzi na pomost, za plecy postaci, aż odwróci się do kamery */
   {ms:8,m:()=>[[4.4,'mar','Oye… ¿y tú quién eres?']],start(){stanInes();if(fig[0])naco('mar',fig[0])},
    tyk(s,t,dt){naLodzi(1,t);pasazer(npc.mar,0,-1.15,t);wachaInes(s*.94);const K=kadr(),q=fig[0],p0=[74.05,-84.5],w=1-Math.pow(1-Math.min(1,s/.56),1.35),kr=Math.atan2(K.ja[0]-p0[0],K.ja[1]-p0[1]),idz=s<.56;
     if(q){q.krok+=idz?dt*3.4*Math.min(1,(1-s/.56)*2.2):0;Object.assign(q,{x:mix(p0[0],K.ja[0],w),z:mix(p0[1],K.ja[1],w),y:K.y,siad:0,jest:true,k:mix(kr,K.k-Math.PI*2,gl(.68,.88,s))});rusz(q,idz?Math.min(1,(1-s/.56)*2.2):0,t);dz.krok('ja',q.krok,'deska');wzrok(q,s>.62?s<.8?twarz(npc.mar):kam.position:null,dt)}
     fig.forEach((o,i)=>{if(i&&K.inni[i-1]){const [x,z,k]=K.inni[i-1];Object.assign(o,{x,z,k,y:K.y,siad:0,jest:true});rusz(o,0,t)}});
     const e=gl(.10,.90,s),a=[75.55,MOR+1.95,-86.1],g=gl(.05,.45,s),c=[mix(73.2,q?q.x:73,g),mix(MOR+2.2,K.y+.95,g),mix(-76,q?q.z:-79,g)];pole(mix(fov0,K.f,e));patrz([0,1,2].map(i=>mix(a[i],K.p[i],e)),[0,1,2].map(i=>mix(c[i],K.c[i],gl(.35,.92,s))))}},
   {ms:6.5,m:()=>[[1.4,'rosa',fig.length>1?'¡Ya estáis aquí! Pasad, que la sopa no espera.':'¡Ya estás aquí! Pasa, que la sopa no espera.']],
    start(){pole(fov0);const d=wCioci(0,4.0);stan('rosa',d[0],d[1],W.CIOCIA.ry);if(fig[0])naco('rosa',fig[0])},tyk(s,t,dt){const a=wCioci(.9,10.5),b=wCioci(.5,5.6);fig.forEach((q,i)=>idzie(q,a,b,Math.min(1,s*1.05),t,dt,i?.95:0,'trawa'));const e=wCioci(mix(-3.6,-2.6,s),mix(12.6,10.6,s)),c=wCioci(.1,3.4),y=W.CIOCIA.y;patrz([e[0],W.grunt(...e)+mix(2.2,1.9,s),e[1]],[c[0],y+1.25,c[1]])}}];
  const POMOST=UJECIA.length-2,DOM=UJECIA.length-1;
  let listP=null;
  function przygotuj(n){
    lodz=W.lodka(0x2f6a9a);lodz.add(grupa(()=>{ // walizka i radio na dziobie, silnik na rufie
      daj('kolor',klocek(.62,.40,.20,.4),.05,.52,1.32,.25,0,0,0x8a4a32);for(const q of [-.2,.2])daj('metal',klocek(.05,.42,.21),.05+q,.52,1.32+q*-.25,.25,0,0,0xc9a14a);daj('kolor',new THREE.TorusGeometry(.07,.016,7,14,Math.PI),.05,.73,1.32,.25,0,0,0x4a2c20);
      daj('metal',klocek(.26,.34,.30,.5),0,.86,-2.12,0,0,0,0x3a4048);daj('metal',walec(.05,.05,.8,10),0,.45,-2.20,0,0,0,0x50565e);daj('metal',walec(.02,.02,.6,8).rotateX(Math.PI/2),0,.95,-1.75,0,0,0,0x2a2d33)}));scena.add(lodz);
    const c=document.createElement('canvas');c.width=760;c.height=940;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    listP=new Pismo(c,t,(g,W,H)=>{g.fillStyle='#f6eed9';g.fillRect(0,0,W,H);g.fillStyle='#cdbb91';for(const y of [H/3,H*2/3])g.fillRect(0,y,W,2);g.strokeStyle='#e2d5b4';g.lineWidth=10;g.strokeRect(0,0,W,H)},{kol:'#24409a',mg:46,kap:()=>dz.kropla()});
    listP.ustaw((n>1?'Queridos:\nVenid a comer.\nVivo en la última casa,\nencima del cañón.\nTraed hambre\ny muchas historias.\nUn beso,\ntía Rosa':'Hola:\nVen a comer.\nVivo en la última casa,\nencima del cañón.\nTrae hambre\ny muchas historias.\nUn beso,\ntía Rosa'),{kol:'#24409a',reka:1,px:86});
    list=new THREE.Group();const m=new THREE.Mesh(new THREE.PlaneGeometry(.52,.643,6,6),new THREE.MeshStandardMaterial({map:t,roughness:.95,side:THREE.DoubleSide}));const u=m.geometry.attributes.position;for(let i=0;i<u.count;i++)u.setZ(i,-.05*(u.getX(i)/.26)**2+.02*Math.sin(u.getY(i)*9));m.geometry.computeVertexNormals();list.add(m);scena.add(list);
  }
  function wlacz(i){pole(fov0);ujecie=i;cz=0;mowi=0;Lektor.stop();$('napis').hidden=true;for(const g of rzeczy)scena.remove(g);rzeczy=[];for(const id in npc){npc[id].tu=0;npc[id].naco=null}const u=UJECIA[i];kolej=u.m();u.start?.()}
  function przejdz(f){const c=$('czern');c.classList.add('ciemno');zas=setTimeout(()=>{zas=null;f();requestAnimationFrame(()=>c.classList.remove('ciemno'))},420)}
  /* zostają same osoby i rzeczy potrzebne dalej */
  function sprzatnij(){tlem=false;for(const g of rzeczy)scena.remove(g);rzeczy=[];if(lodz)scena.remove(lodz,list);lodz=list=null;for(const q of fig)usunFigure(q);fig=[];for(const id in npc)Object.assign(npc[id],{tu:0,siad:0,krok:0,naco:null})}
  function cisza(){gra=false;dz.koniec();clearTimeout(zas);zas=null;Lektor.stop();$('napis').hidden=true;$('pominFilm').hidden=true;document.body.classList.remove('film')}
  function zakoncz(){if(!gra)return;cisza();sprzatnij();const c=$('czern');koniec();setTimeout(()=>c.classList.remove('ciemno'),350)}
  /* postać stoi już w kadrze, więc przechodzimy do niej bez cięcia: pomost, łódź i Inés zostają w tle */
  function oddaj(){if(!gra)return;cisza();tlem=true;const q=fig.shift();for(const o of fig)usunFigure(o);fig=[];koniec(q)}
  const pomin=()=>{if(!gra||zas)return;$('czern').classList.add('ciemno');zas=setTimeout(()=>{if(ujecie===DOM)return zakoncz();if(ujecie!==POMOST)wlacz(POMOST);cz=UJECIA[POMOST].ms;kolej=[];UJECIA[POMOST].tyk(1,performance.now()/1000,0);oddaj();setTimeout(()=>$('czern').classList.remove('ciemno'),120)},400)};
  $('pominFilm').onclick=pomin;addEventListener('keydown',e=>{if(gra&&(e.key==='Escape'||e.key===' '||e.key==='Enter')){e.preventDefault();pomin()}});
  return{jest:()=>gra,pomin,/* widać plażę, na której mieszkańcy grają w siatkówkę */plaza:()=>gra&&!czeka&&(ujecie===POMOST||ujecie===POMOST-1),/* ostatnie ujęcie przed tworzeniem postaci */przystan:()=>gra&&ujecie===POMOST&&!czeka,ujecie:()=>ujecie,/* z bliska oglądamy pismo */list:()=>gra&&ujecie===2,skocz:wlacz,
    /* ja: {zw,w}, inni: osoby, które już stoją na pomoście, razem: gra we dwoje, kadr: ustawienie kamery przy tworzeniu postaci,
       zanim: obietnica, na którą film czeka z ruszeniem, f: dostaje gotową figurę */
    start({ja,inni=[],razem:r,kadr:k,zanim},f){koniec=f;gra=true;razem=!!r||inni.length>0;kadr=k;fov0=innerWidth<innerHeight?72:62;pole(fov0);W.DRZWI.paco.y0=W.grunt(W.DRZWI.paco.x,W.DRZWI.paco.z);przygotuj(razem?2:1);fig=[ja,...inni.slice(0,3)].map(o=>figura(o.zw,1.35,o.w||{}));for(const q of fig){q.jest=false;rusz(q,0,0)}
      document.body.classList.add('film');$('pominFilm').hidden=false;wlacz(0);czeka=false;if(zanim){czeka=true;const b=()=>czeka=false;zanim.then(b,b)}},
    /* powitanie w domu, już z gotowymi postaciami */
    powitanie(osoby,f){const c=$('czern');c.classList.add('ciemno');koniec=f;czeka=true;gra=true;ujecie=DOM;setTimeout(()=>{if(!gra)return;sprzatnij();fig=osoby.slice(0,2).map(o=>figura(o.zw,1.35,o.w||{}));document.body.classList.add('film');$('pominFilm').hidden=false;fov0=innerWidth<innerHeight?72:62;wlacz(DOM);czeka=false;requestAnimationFrame(()=>c.classList.remove('ciemno'))},420)},
    /* pomost żyje dalej za plecami tworzonej postaci */
    tlo(t,dt){if(!tlem)return;const s=t/1000;naLodzi(1,s);pasazer(npc.mar,0,-1.15,s);wachaInes((s/9)%1);rusz(npc.ines,0,s);npc.mar.mowi=npc.ines.mowi=0;wzrok(npc.mar,npc.mar.naco,dt)},sprzatnij(){if(tlem)sprzatnij()},
    tyk(t,dt){const s=t/1000,u=UJECIA[ujecie];if(!ogladane()&&!czeka)cz+=dt;if(ujecie===DOM&&czeka)return;while(kolej.length&&!mowi&&cz>=kolej[0][0]){const [,k,es]=kolej.shift();napis(k,es)}
      const p=Math.min(1,cz/u.ms);u.tyk?.call(u,p,s,dt);if(!czeka)dz.tyk(ujecie,cz,mowi);for(const id in npc){const q=npc[id];q.mowi=Math.max(0,(q.mowi||0)-dt);if(q.naco||q.gw)wzrok(q,q.naco,dt);if(id==='mar'&&(ujecie<3||ujecie>=POMOST-1&&ujecie<DOM))continue;if(id==='ladron'&&ujecie===5)continue;q.jest=!!q.tu;rusz(q,0,s)}for(const g of rzeczy)if(g.userData.kolysz)g.rotation.z=Math.sin(s*1.7)*.09;
      if(cz>=u.ms&&!mowi&&!kolej.length&&!zas){if(ujecie===POMOST)oddaj();else if(ujecie<DOM)przejdz(()=>wlacz(ujecie+1));else{$('czern').classList.add('ciemno');zas=setTimeout(zakoncz,420)}}}}}
