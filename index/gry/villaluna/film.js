/* Czołówka: przypłynięcie do Villaluny. Dziwne zwyczaje widać tylko kątem oka, nikt niczego nie tłumaczy.
   W pojedynkę płynie jedna osoba, we dwoje obie. Napisy są po hiszpańsku, na dole, a słowa można sprawdzić dotknięciem. */
import {THREE,w,macierz,daj,grupa,klocek,walec,toczony,V} from './silnik.js';
import * as W from './swiat.js';
import {Pismo} from './pismo.js';
import {rekwizyt} from './rekwizyty.js';
import {PIEKARNIA,SZKOLA} from './questy-dane.js';
const gl=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,MOR=-26;
export function stworzFilm({kam,scena,el,$,figura,usunFigure,rusz,npc,Lektor,esT,imie,wCioci,karty,ogladane}){
  let gra=false,ujecie=0,cz=0,l=[],kon=null,fig=[],rzeczy=[],lodz=null,list=null,koniec=null,zas=null,mowi=0,tytul=null,kolej=[];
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
  const idzie=(q,a,b,s,t,dt,o=0)=>{const x=mix(a[0],b[0],s),z=mix(a[1],b[1],s),k=Math.atan2(b[0]-a[0],b[1]-a[1]);q.krok+=dt*3.4;Object.assign(q,{x:x+Math.cos(k)*o,z:z-Math.sin(k)*o,k,siad:0,jest:true});q.y=W.grunt(q.x,q.z,1e9);rusz(q,1,t)};
  const ile=()=>fig.length>1;
  /* ujęcia: ms – najkrótszy czas, start, tyk(s 0–1, t, dt), kwestie [kiedy, kto, tekst] */
  const UJECIA=[
   {ms:9.5,m:()=>[[.8,'rosa',ile()?'Queridos: venid a comer. Vivo en la última casa, encima del cañón.':'Hola: ven a comer. Vivo en la última casa, encima del cañón.'],[1,'rosa',ile()?'Traed hambre y muchas historias. Un beso, tía Rosa.':'Trae hambre y muchas historias. Un beso, tía Rosa.']],
    start(){npc.mar.tu=1},tyk(s,t){naLodzi(.02+s*.26,t);pasazer(npc.mar,0,-1.15,t);fig.forEach((q,i)=>{if(i){pasazer(q,-.62,.30,t,.12)}else{q.jest=false;rusz(q,0,t)}});
     list.visible=true;const p=zLodzi(.10,1.14,1.0),o=zLodzi(.06,1.66,.18);list.position.copy(p);list.quaternion.copy(lodz.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.78,Math.PI,0,'YXZ')));const h=gl(.55,1,s),c=zLodzi(mix(.1,.35,h),mix(.98,1.40,h),mix(1.0,4.6,h));patrz([o.x,o.y,o.z],[c.x,c.y,c.z])}},
   {ms:8.5,m:()=>[[2.6,'mar',ile()?'Agarraos, que ya se ve el muelle.':'Agárrate, que ya se ve el muelle.']],
    start(){tytul.hidden=false;tytulP.pisz('Villaluna',{kol:'#fdf6e4',reka:1,czas:1.6},()=>setTimeout(()=>gra&&tytulP.splyn(()=>tytul.hidden=true),1500))},
    tyk(s,t){naLodzi(.30+s*.42,t);pasazer(npc.mar,0,-1.15,t);fig.forEach((q,i)=>pasazer(q,ile()?(i?-.34:.34):0,.30,t));list.visible=false;const a=zLodzi(mix(-3.4,-2.2,s),mix(2.6,2.0,s),mix(-6.2,-4.6,s)),b=zLodzi(.4,mix(2.4,3.2,s),9);patrz([a.x,Math.max(a.y,MOR+1),a.z],[b.x,b.y,b.z])}},
   {ms:7,m:()=>[[4.2,'mar','Será la humedad.']],
    start(){listP.s={kol:'#24409a',reka:1,wolno:5.2};listP.splyn()},tyk(s,t){naLodzi(.72+s*.22,t);pasazer(npc.mar,.1,-1.15,t);fig.forEach((q,i)=>{if(i)pasazer(q,-.62,.30,t,.2);else{q.jest=false;rusz(q,0,t)}});list.visible=true;const p=zLodzi(.04,1.10,.98),o=zLodzi(.04,1.62,.30);list.position.copy(p);list.quaternion.copy(lodz.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.86,Math.PI,0,'YXZ')));const c=zLodzi(.04,1.02,1.0);patrz([o.x,o.y,o.z],[c.x,c.y,c.z])}},
   {ms:7.5,m:()=>[[1.2,'ines','Esta huele a pan. Es de Paco.'],[4.6,'ines','Y esta… a pescado. Marina.']],
    start(){naLodzi(1,0);list.visible=false;stan('ines',72.35,-75.2,.9,{y:MOR+1.14});this.k=dod('koperta',72.7,MOR+1.8,-74.9,.9);this.k.rotation.set(1.15,.9,0,'YXZ');dod('worek',72.05,MOR+1.14,-74.5,.3);for(let i=0;i<4;i++)dod('koperta',72.5+i*.16,MOR+1.15+i*.004,-74.25-(i%2)*.18,i*1.3)},
    tyk(s,t,dt){naLodzi(1,t);pasazer(npc.mar,0,-1.15,t);fig.forEach((q,i)=>{idzie(q,[73.25,-83.2],[73.35,-73.4],s,t,dt,i?.62:0);q.y=MOR+1.14;q.b.m.position.y=q.y+.01});const w0=Math.max(gl(.06,.14,s)*(1-gl(.40,.48,s)),gl(.54,.62,s)*(1-gl(.92,1,s)));npc.ines.k=.9-gl(.44,.52,s)*.25;this.k.position.set(72.35+Math.sin(npc.ines.k)*.44,MOR+mix(1.66,2.02,w0),-75.2+Math.cos(npc.ines.k)*.44);this.k.rotation.y=npc.ines.k;patrz([mix(74.2,73.9,s),MOR+mix(2.35,2.5,s),mix(-71.2,-72.4,s)],[72.5,MOR+1.95,-78])}},
   {ms:7.5,m:()=>[[.9,'maria','¿Qué toca hoy?'],[3.0,'paco','Huele y lo sabes.']],
    start(){const [x,z]=PIEKARNIA(.2,4.4),d=W.DRZWI.paco,p=W.szyldy.pan.p;stan('paco',d.x,d.z,d.k);const a=PIEKARNIA(1.15,5.35);stan('maria',a[0],a[1],Math.atan2(d.x-a[0],d.z-a[1]));const g=dod('chlebsznur',p.x,p.y-.30,p.z,d.k);g.userData.kolysz=1},
    tyk(s,t){const d=W.DRZWI.paco,p=W.szyldy.pan.p,n=[Math.sin(d.k),Math.cos(d.k)],b=[Math.cos(d.k),-Math.sin(d.k)],e=gl(.15,.75,s),o=mix(2.6,5.4,e),bo=mix(-.7,-2.6,e);patrz([p.x+n[0]*o+b[0]*bo,mix(p.y-.1,d.y0+1.75,e),p.z+n[1]*o+b[1]*bo],[mix(p.x,d.x+n[0]*.5,e),mix(p.y-.25,d.y0+1.05,e),mix(p.z,d.z+n[1]*.5,e)])}},
   {ms:7,m:()=>[[.8,'luis','Página doce. Había una vez… un barco.'],[4.4,'duende','Un barco…']],
    start(){const [x,z]=SZKOLA(1.5,4.6),[a,b]=SZKOLA(.2,5.7);const k=Math.atan2(a-x,b-z);stan('luis',x,z,k);stan('duende',a,b,k+Math.PI);this.p=[x,z,a,b,k];const y=W.grunt(x,z);dod('ksiazkapusta',x+Math.sin(k)*.52,y+.70,z+Math.cos(k)*.52,k+Math.PI)},
    tyk(s){const [x,z,a,b,k]=this.p,y=W.grunt(x,z),n=[Math.sin(k),Math.cos(k)],c=[Math.cos(k),-Math.sin(k)],q=-mix(1.75,1.35,s),o=mix(.35,.62,s);patrz([x+n[0]*o+c[0]*q,y+mix(1.95,1.85,s),z+n[1]*o+c[1]*q],[x+n[0]*.62,y+.66,z+n[1]*.62])}},
   {ms:6.5,m:()=>[],start(){stan('luz',.15,-30.75,Math.PI-.75);dod('swieczka',1.55,W.grunt(.9,-30.6)+.98,-31.5);stan('ladron',4,-29,2.6)},
    tyk(s,t,dt){const q=npc.ladron;idzie(q,[5.2,-29.6],[1.7,-25.4],s,t,dt);const y=W.grunt(0,-28);patrz([mix(-2.3,-1.7,s),y+1.65,mix(-27.0,-27.5,s)],[2.0,y+.85,-32.4])}},
   {ms:6.5,m:()=>[[1.4,'rosa',ile()?'¡Ya estáis aquí! Pasad, que la sopa no espera.':'¡Ya estás aquí! Pasa, que la sopa no espera.']],
    start(){const d=wCioci(0,4.0);stan('rosa',d[0],d[1],W.CIOCIA.ry)},tyk(s,t,dt){const a=wCioci(.9,10.5),b=wCioci(.5,5.6);fig.forEach((q,i)=>idzie(q,a,b,Math.min(1,s*1.05),t,dt,i?.95:0));const e=wCioci(mix(-3.6,-2.6,s),mix(12.6,10.6,s)),c=wCioci(.1,3.4),y=W.CIOCIA.y;patrz([e[0],W.grunt(...e)+mix(2.2,1.9,s),e[1]],[c[0],y+1.25,c[1]])}}];
  let tytulP=null,listP=null;
  function przygotuj(n){
    lodz=W.lodka(0x2f6a9a);lodz.add(grupa(()=>{ // walizka i radio na dziobie, silnik na rufie
      daj('kolor',klocek(.62,.40,.20,.4),.05,.52,1.32,.25,0,0,0x8a4a32);for(const q of [-.2,.2])daj('metal',klocek(.05,.42,.21),.05+q,.52,1.32+q*-.25,.25,0,0,0xc9a14a);daj('kolor',new THREE.TorusGeometry(.07,.016,7,14,Math.PI),.05,.73,1.32,.25,0,0,0x4a2c20);
      daj('metal',klocek(.26,.34,.30,.5),0,.86,-2.12,0,0,0,0x3a4048);daj('metal',walec(.05,.05,.8,10),0,.45,-2.20,0,0,0,0x50565e);daj('metal',walec(.02,.02,.6,8).rotateX(Math.PI/2),0,.95,-1.75,0,0,0,0x2a2d33)}));scena.add(lodz);
    const c=document.createElement('canvas');c.width=760;c.height=940;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    listP=new Pismo(c,t,(g,W,H)=>{g.fillStyle='#f6eed9';g.fillRect(0,0,W,H);g.fillStyle='#cdbb91';for(const y of [H/3,H*2/3])g.fillRect(0,y,W,2);g.strokeStyle='#e2d5b4';g.lineWidth=10;g.strokeRect(0,0,W,H)},{kol:'#24409a',mg:46,gr:.34});
    listP.ustaw((n>1?'Queridos:\nVenid a comer.\nVivo en la última casa,\nencima del cañón.\nTraed hambre\ny muchas historias.\nUn beso,\ntía Rosa':'Hola:\nVen a comer.\nVivo en la última casa,\nencima del cañón.\nTrae hambre\ny muchas historias.\nUn beso,\ntía Rosa'),{kol:'#24409a',reka:1,px:86});
    list=new THREE.Group();const m=new THREE.Mesh(new THREE.PlaneGeometry(.52,.643,6,6),new THREE.MeshStandardMaterial({map:t,roughness:.95,side:THREE.DoubleSide}));const u=m.geometry.attributes.position;for(let i=0;i<u.count;i++)u.setZ(i,-.05*(u.getX(i)/.26)**2+.02*Math.sin(u.getY(i)*9));m.geometry.computeVertexNormals();list.add(m);scena.add(list);
    tytul=$('tytul');const T=tytul;T.width=1400;T.height=420;tytulP=new Pismo(T,{},(g,W,H)=>g.clearRect(0,0,W,H),{kol:'#fdf6e4',px:250,gr:.55});
  }
  function wlacz(i){ujecie=i;cz=0;mowi=0;Lektor.stop();$('napis').hidden=true;for(const g of rzeczy)scena.remove(g);rzeczy=[];for(const id in npc)npc[id].tu=0;const u=UJECIA[i];kolej=u.m();u.start?.()}
  function przejdz(f){const c=$('czern');c.classList.add('ciemno');zas=setTimeout(()=>{zas=null;f();requestAnimationFrame(()=>c.classList.remove('ciemno'))},420)}
  function zakoncz(){if(!gra)return;gra=false;clearTimeout(zas);zas=null;Lektor.stop();for(const g of rzeczy)scena.remove(g);rzeczy=[];scena.remove(lodz,list);for(const q of fig)usunFigure(q);fig=[];for(const id in npc)Object.assign(npc[id],{tu:0,siad:0,krok:0});tytul.hidden=true;$('napis').hidden=true;$('pominFilm').hidden=true;document.body.classList.remove('film');const c=$('czern');koniec();setTimeout(()=>c.classList.remove('ciemno'),350)}
  const pomin=()=>{if(gra&&!zas){$('czern').classList.add('ciemno');zas=setTimeout(zakoncz,400)}};
  $('pominFilm').onclick=pomin;addEventListener('keydown',e=>{if(gra&&(e.key==='Escape'||e.key===' '||e.key==='Enter')){e.preventDefault();pomin()}});
  return{jest:()=>gra,pomin,ujecie:()=>ujecie,skocz:wlacz,
    /* osoby: [{zw,w}], pierwsza to osoba przy tym urządzeniu */
    start(osoby,f){koniec=f;gra=true;W.DRZWI.paco.y0=W.grunt(W.DRZWI.paco.x,W.DRZWI.paco.z);przygotuj(osoby.length);fig=osoby.slice(0,2).map(o=>figura(o.zw,1.35,o.w||{}));document.body.classList.add('film');$('pominFilm').hidden=false;wlacz(0)},
    tyk(t,dt){const s=t/1000,u=UJECIA[ujecie];if(!ogladane())cz+=dt;while(kolej.length&&!mowi&&cz>=kolej[0][0]){const [,k,es]=kolej.shift();napis(k,es)}
      const p=Math.min(1,cz/u.ms);u.tyk?.call(u,p,s,dt);for(const id in npc){const q=npc[id];q.mowi=Math.max(0,(q.mowi||0)-dt);if(id==='mar'&&ujecie<4)continue;if(id==='ladron'&&ujecie===6)continue;q.jest=!!q.tu;rusz(q,0,s)}for(const g of rzeczy)if(g.userData.kolysz)g.rotation.z=Math.sin(s*1.7)*.09;
      if(cz>=u.ms&&!mowi&&!kolej.length&&!zas){if(ujecie<UJECIA.length-1)przejdz(()=>wlacz(ujecie+1));else{$('czern').classList.add('ciemno');zas=setTimeout(zakoncz,420)}}}}}
