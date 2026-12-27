/* Czołówka „La última casa”: siedem ujęć połączonych tak, że jedno wynika z drugiego (storyboard zatwierdzony przez OP, 27.12).
   list od cioci → skrzydło mewy → lot nad wyspą → cień mewy → piekarnia → mąka → lekcja → wyrwana kartka → pogoń → plusk → nasz list też znika → pomost.
   Dziwne zwyczaje widać tylko kątem oka, nikt niczego nie tłumaczy. Kończy się dokładnie w kadrze, w którym tworzy się postać; potem już sama gra: szukanie domu cioci (busca.js).
   Napisy są po hiszpańsku, na dole, a słowa można sprawdzić dotknięciem. Listu, który trzeba zapamiętać, jest też jedna linijka po polsku.
   Zasłony (skrzydło, cień, mąka, kartka, piana) rysuje malarstwo.js w ostatnim przebiegu: na chwilę zakrywają cały kadr, wtedy przestawia się kamera, więc nigdy nie rysuje się dwóch obrazów naraz. */
import {THREE,macierz,daj,grupa,klocek,walec,V} from './silnik.js';
import * as W from './swiat.js';
import {Pismo,wczytajLitery} from './pismo.js';
import {rekwizyt} from './rekwizyty.js';
import {chleb} from './pan.js';
import {jednaMewa} from './ptaki.js';
import {SILLAS} from './escuela.js';
import {stworzDzwieki} from './dzwieki.js';
const {sin,cos,PI,min,max,abs,atan2,hypot,exp}=Math,kl=(x,a=0,b=1)=>max(a,min(b,x)),gl=(a,b,x)=>{x=kl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,mix3=(a,b,t)=>[0,1,2].map(i=>mix(a[i],b[i],t)),MOR=-26,PY=MOR+1.14;
const luk=l=>{const c=new THREE.CatmullRomCurve3(l.map(p=>V(...p)),false,'centripetal'),v=V();return u=>c.getPointAt(kl(u),v).toArray()},wzdluz=l=>{const c=new THREE.CatmullRomCurve3(l.map(p=>V(...p)),false,'centripetal'),v=V();return u=>c.getPoint(kl(u),v).toArray()};
/* ---------- teksty ---------- */
const SOLO={list:'Hola, cariño:\nVen a comer.\nHay sopa.\nVivo en la última casa,\njunto a la laguna.\nUn beso,\ntía Rosa',a:['Hola, cariño: ven a comer. Hay sopa.','Cześć, kochanie! Przyjdź na obiad. Jest zupa.'],b:['Vivo en la última casa, junto a la laguna. Un beso, tía Rosa.','Mieszkam w ostatnim domu, przy lagunie. Buziaki, ciocia Rosa.'],muelle:'Agárrate, que ya se ve el muelle.',quien:'¿Y tú? ¿Quién eres?'},
 RAZEM={list:'Queridos:\nVenid a comer.\nHay sopa.\nVivo en la última casa,\njunto a la laguna.\nUn beso,\ntía Rosa',a:['Queridos: venid a comer. Hay sopa.','Kochani, przyjdźcie na obiad. Jest zupa.'],b:SOLO.b,muelle:'Agarraos, que ya se ve el muelle.',quien:'¿Y vosotros quiénes sois?'};
const TUSZ='#6b4423',TRE='la última casa';
export function stworzFilm({kam,scena,el,$,figura,usunFigure,rusz,wzrok,npc,Lektor,esT,imie,karty,ogladane}){
  const dz=stworzDzwieki();
  let gra=false,ujecie=0,cz=0,koniec=null,fig=[],rzeczy=[],lodz=null,list=null,listP=null,kartka=null,mewa=null,zas=null,za=null,kolej=[],kw=[],mowi=null,T=SOLO,czeka=false,tlem=0,kadr=null,fov0=62,grz=null,ost=null;
  /* ---------- kwestie: napis stoi, aż skończy się głos i da się go spokojnie przeczytać ---------- */
  const napis=(kto,es,pl)=>{const n=$('napis'),t=esT(es);t.dataset.czyta=1;n.replaceChildren(el('p','kto',imie(kto)),t,...(pl?[el('p','pl',pl)]:[]));n.hidden=false;const k={od:cz,do:null,min:1.35+es.length*.052,glos:0},q=npc[kto];kw.push(k);mowi=k;
    Lektor.mow(es,kto,{slowo:(a,b)=>{karty.napis.czytane(a,b);if(a>=0&&q)q.mowi=.5},koniec:()=>{k.glos=1}})};
  /* ile sekund temu zaczęła się albo skończyła kwestia numer n; -1: jeszcze nie */
  const od=n=>kw[n]?cz-kw[n].od:-1,po=n=>kw[n]&&kw[n].do!==null?cz-kw[n].do:-1;
  /* ---------- łódź, pasażerowie, list ---------- */
  const droga=s=>{const a=gl(0,1,s);return[mix(104,75.7,a),mix(-178,-86,s)]},ku=max=>max;
  function naWodzie(x,z,k,t){lodz.position.set(x,MOR+.12+sin(t*1.3)*.07,z);lodz.rotation.set(sin(t*1.1)*.025,k,sin(t*.9)*.04,'YXZ');lodz.updateMatrixWorld()}
  function naLodzi(s,t){const [x,z]=droga(s),[a,b]=droga(min(1,s+.01));naWodzie(x,z,s<.98?atan2(a-x,b-z):lodz.rotation.y,t)}
  const zLodzi=(x,y,z)=>V(x,y,z).applyMatrix4(lodz.matrixWorld);
  function pasazer(q,x,z,t,k=0){const p=zLodzi(x,.30,z);Object.assign(q,{x:p.x,y:p.y,z:p.z,k:lodz.rotation.y+k,siad:1,jest:true});rusz(q,0,t)}
  const naKolanach=(x,y,z,rx,s=1)=>{list.position.copy(zLodzi(x,y,z));list.quaternion.copy(lodz.quaternion).multiply(_q.setFromEuler(_e.set(rx,PI,0,'YXZ')));list.scale.setScalar(s);list.visible=true};
  const _q=new THREE.Quaternion(),_e=new THREE.Euler();
  /* kartka na wietrze: góra powiewa, a za róg ktoś może pociągnąć */
  const papier=(w,h,m)=>{const g=new THREE.Mesh(new THREE.PlaneGeometry(w,h,8,8),m);g.userData.b=[...g.geometry.attributes.position.array];g.userData.r=[w/2,h/2];g.frustumCulled=false;g.castShadow=true;return g};
  function faluj(m,t,moc=0,rog=0){const u=m.geometry.attributes.position,b=m.userData.b,[a2,b2]=m.userData.r;for(let i=0;i<u.count;i++){const x=b[i*3],y=b[i*3+1],a=x/a2,c=y/b2,wo=(c+1.15)*.5,g=rog*max(0,a*.62-c*.38)**2;u.setXYZ(i,x+g*.10,y+g*.03,-.05*a*a+.02*sin(y*9)+moc*wo*(.034*sin(t*10.5+a*2.4-c*3)+.018*sin(t*16.7+a*4.2))-g*.05)}u.needsUpdate=true;m.geometry.computeVertexNormals()}
  const lataj=(x,y,z,t,s=1)=>{kartka.visible=true;kartka.position.set(x,y,z);kartka.rotation.set(sin(t*4.1)*.9+t*1.7,t*2.3,sin(t*3.3)*.8);kartka.scale.setScalar(s);faluj(kartka,t,1.1)};
  /* ---------- kamera ---------- */
  const patrz=(a,b)=>{kam.position.set(...a);kam.lookAt(...b);ost=[a,b]},pole=f=>{if(abs(kam.fov-f)>.01){kam.fov=f;kam.updateProjectionMatrix()}},pion=()=>innerWidth<innerHeight;
  const oczy=(x,y,z,a,b,c)=>{const o=zLodzi(x,y,z),q=zLodzi(a,b,c);patrz([o.x,o.y,o.z],[q.x,q.y,q.z])};
  /* ---------- osoby ---------- */
  const stan=(id,x,z,k,o={})=>{const q=npc[id];Object.assign(q,{x,z,y:o.y??W.grunt(x,z),k,siad:o.siad?1:0,ide:0,tu:1})};
  const dod=(r,x,y,z,k=0,t='')=>{const g=typeof r==='string'?rekwizyt(r,x,y,z,k,t):r;if(typeof r!=='string'){g.position.set(x,y,z);g.rotation.y=k;scena.add(g)}rzeczy.push(g);return g};
  const twarz=q=>({get x(){return q.x},get y(){return q.y+q.h*.74},get z(){return q.z}}),naco=(id,q)=>{npc[id].naco=q&&twarz(q)};
  /* czynność z rzeczą w łapach działa tak samo jak przy zwykłej pracy (zajecia.js) */
  const robi=(id,rz,r)=>{npc[id].zaj={m:'film',film:1,v:['',''],zd:['',''],k:[0,1,.4],rz,r}};
  const wSwiat=(q,x,y,z)=>{const s=sin(q.k),c=cos(q.k);return[q.x+x*c+z*s,q.y+y,q.z-x*s+z*c]};
  const _g=V(0,1,0),_b=V(),kij=(g,a,b)=>{g.quaternion.setFromUnitVectors(_g,_b.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize());g.position.set(...a)};
  /* mewa: machanie z fazy, a w szybowaniu skrzydła lekko uniesione */
  const leci=(p,k,t,m=1,o={})=>mewa.ustaw(...p,k,{k1:.16+m*.62*sin(t*15),k2:-.30+m*.42*sin(t*15-1.1),sz:.62,s:1.35,...o});
  /* ---------- Inés: kartka z książki w jednej łapie, nasz list w drugiej ---------- */
  let maList=0;
  const kart=(k=0xf7f0dc)=>()=>daj('kolor',klocek(.17,.004,.225),0,0,0,0,0,0,k);
  function inesTu(){stan('ines',72.35,-75.2,atan2(.6,-2.1),{y:PY});dod('worek',71.75,PY,-74.6,.3);for(let i=0;i<3;i++)dod('koperta',72.0+i*.16,PY+.01+i*.004,-74.35-(i%2)*.18,i*1.3);
    robi('ines',{a:kart(0xf2ead6),b:kart()},(t,u)=>{const na=ina.a,nb=ina.b,ya=mix(.58,.86,na),za_=mix(.40,.37,na),yb=mix(.56,.87,nb),zb=mix(.42,.37,nb);u.a.position.set(mix(-.15,-.03,na),ya,za_);u.a.rotation.set(mix(.5,1.1,na)+.04*sin(t*2),.15,0);u.b.visible=!!maList;u.b.position.set(mix(.15,.03,nb),yb,zb);u.b.rotation.set(mix(.5,1.1,nb)+.04*sin(t*2.2),-.15,0);u.chwyt(2,mix(-.17,-.07,na),ya-.115,za_-.075);u.chwyt(1,mix(.17,.07,nb),yb-.115,zb-.075+ina.c*.16);return{l:-1,p:-1,poch:.03+.05*max(na,nb)+.10*ina.d,l_:0}})}
  const ina={a:0,b:0,c:0,d:0};
  /* ---------- ujęcia ----------
     ms: najkrótszy czas (s), po: zasłona po ujęciu [rodzaj, czas] albo nic (bez cięcia), m: kwestie [od której sekundy, kto, zdanie, po polsku], koniec: dodatkowy warunek */
  const LOT=wzdluz([[67.5,-15.5,-121],[60,-19.5,-106],[42,-19,-92],[22,-3,-82],[4,17,-68],[-9,23,-46],[-8,14.5,-25],[1.5,6.2,-8.5]]),CEL=wzdluz([[66.3,-26,-111],[48,-22,-86],[24,-14,-58],[14,0,-34],[16,-2,2],[8,-3,10],[4,-1,6],[10.2,1.6,9.6]]);
  const BIEG=luk([[-4.9,0,17],[-3.5,0,13.2],[-1.4,0,9.8],[2.6,0,5.4],[3.7,0,0],[2.6,0,-5.2],[1.0,0,-9.4],[.3,0,-17],[.2,0,-24],[.4,0,-30.4]]),SPAD=wzdluz([[.35,1.75,-26.6],[.55,3.0,-32.4],[1.2,1.2,-39.4],[2.0,-8.5,-46.5],[3.0,-18.5,-53.5]]);
  const kids=['nico','trini'];
  const UJECIA=[
   /* 1. własnymi oczami: list, wiatr i mewa, a za listem wyspa */
   {ms:8,po:[1,.95],m:()=>[[.7,'rosa',...T.a],[0,'rosa',...T.b],[0,'mar',T.muelle]],
    start(){listP.ustaw(T.list,{kol:TUSZ,reka:1,px:86});npc.mar.tu=1;fig.forEach(q=>q.jest=false)},
    tyk(t,dt){naLodzi(min(.40,.02+cz*.021),t);pasazer(npc.mar,0,-1.15,t);const o=po(1),h=o<0?0:gl(0,1.25,o),sk=gl(.9,1.1,cz)*gl(2.6,1.4,cz)*.9+gl(7.0,7.2,cz)*gl(8.6,7.8,cz)*.7,sz=cz>5.6&&h<1?max(0,sin((cz-5.6)*3.1))**2*(1-h):0;
      const pi=pion();naKolanach(mix(pi?0:.03,-.03,h)-sz*.015,mix(pi?1.20:1.24,.62,h),mix(pi?.99:.80,.84,h),mix(-.72,-1.25,h));faluj(list,t,.55+sk*1.6+(h>0&&h<1?1.2:0),sz*1.4);
      /* mewa siada na burcie i ciągnie za róg */const ucieka=za&&!za.ok?kl(za.t/(za.dl*.5)):0,g=zLodzi(-.66,.49,.84),k0=lodz.rotation.y+1.75;if(ucieka){const p=mix3([g.x,g.y,g.z],[kam.position.x,kam.position.y+.25,kam.position.z],gl(0,1,ucieka)*.72);p[1]+=sin(ucieka*PI)*.35;leci(p,k0+1.0,t,1.1,{px:-.35,bk:.3,s:1.45})}
      else{const a=gl(4.1,5.5,cz),q=zLodzi(-7,5.2,9),p=mix3([q.x,q.y,q.z],[g.x,g.y,g.z],a);p[1]+=sin(a*PI)*.6;const f=gl(5.45,5.85,cz);if(cz>3.9)leci(p,k0-(1-a)*.9,t,1-f,{k1:mix(.16+.62*sin(t*17),0,f),k2:mix(-.3+.42*sin(t*17-1.1),0,f),f,sz:mix(.62,f*(.25+1.0*sz),f),px:-.5*(1-f)*a,s:1.45})}
      const ko=zLodzi(.05,1.66,.16),c=mix3([pi?-.02:-.04,pi?1.06:1.19,pi?.99:.80],[-.45,1.72,8],h),q=zLodzi(...c);patrz([ko.x,ko.y,ko.z],[q.x,q.y,q.z])}},
   /* 2. za mewą: najpierw w dole nasza łódź, potem klif i cała wyspa, na końcu plac */
   {ms:8.6,po:[2,.8],m:()=>[],start(){list.visible=true;npc.mar.tu=1;this.k=null},
    tyk(t,dt){const s=min(1.03,cz/8.6),e=s<.10?s*.55:.055+(s-.10)*1.05;naWodzie(66.3+cz*.35,-112+cz*.9,.36,t);pasazer(npc.mar,0,-1.15,t);if(fig[0]&&cz<4)pasazer(fig[0],0,.30,t);naKolanach(0,.92,.92,-1.15,1);faluj(list,t,.8);
      const c=LOT(e),b=CEL(min(1,e*1.02)),p=LOT(min(1,e+.05)),v=[p[0]-c[0],p[1]-c[1],p[2]-c[2]],L=hypot(...v)||1;patrz(c,b);kam.updateMatrixWorld();const E=kam.matrixWorld.elements,bok=(pion()?.4:.95)*sin(cz*.9+.6),gor=-.42+.30*sin(cz*1.3),da=mix(3.4,2.7,s),m=c.map((x,i)=>x+E[i]*bok+E[4+i]*gor-E[8+i]*da);
      const k=atan2(v[0],v[2]);this.k=this.k===null?k:this.k+atan2(sin(k-this.k),cos(k-this.k))*(1-exp(-dt*4));const wz=v[1]/L;leci(m,this.k,t,wz>.25?1:.18+.30*gl(-.05,.2,wz),{px:-wz*.8,bk:kl((this.k-k)*2.2,-.7,.7),s:1.3})}},
   /* 3. z szyldu spływa ostatnia litera, a Paco, nie patrząc, wiesza w tym miejscu bochenek */
   {ms:7.6,po:[3,1.15],m:()=>[[3.0,'maria','¿Qué hay hoy?'],[0,'paco','Huele…'],[0,'paco','¡Eh! ¡Mi pan!']],
    start(){const d=W.DRZWI.paco,n=[sin(d.k),cos(d.k)],b=[cos(d.k),-sin(d.k)],p=W.szyldy.pan.p;this.n=n;this.b=b;stan('paco',d.x-n[0]*.72,d.z-n[1]*.72,d.k);const mx=d.x+n[0]*1.0-b[0]*.42,mz=d.z+n[1]*1.0-b[1]*.42;stan('maria',mx,mz,atan2(npc.paco.x-mx,npc.paco.z-mz));naco('maria',npc.paco);naco('paco',npc.maria);
      this.por=0;this.hak=[p.x+n[0]*.02+b[0]*.50,p.y-.27,p.z+n[1]*.02+b[1]*.50];this.bo=dod('chlebsznur',0,0,0,d.k);this.bu=dod(grupa(()=>chleb('pan',0,0,0,0,.62)),0,0,0,0);
      /* litera: własna cienka tafla tuż przed deską */const c=document.createElement('canvas');c.width=c.height=256;const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;const P=new Pismo(c,x,(g,w,h)=>g.clearRect(0,0,w,h),{kol:'#7a3b1c',kap:()=>dz.kropla()});P.ustaw('A',{kol:'#7a3b1c',reka:1,px:210,wolno:2.3});P.splyn();x.repeat.set(1.44/.5,.64);x.offset.set(.5-(.72+.50)/.5,.18);const m=new THREE.Mesh(new THREE.PlaneGeometry(1.44,.32),new THREE.MeshStandardMaterial({map:x,transparent:true,roughness:.8,polygonOffset:true,polygonOffsetFactor:-3}));dod(m,p.x+n[0]*.012,p.y-.01,p.z+n[1]*.012,d.k);
      /* w lewej łapie kij z hakiem, w prawej ściereczka, a na niej bułka */robi('paco',{palo(){daj('drewno',walec(.013,.016,2.1,8),0,1.05,0,0,0,0,0xa07c50);daj('zelazo',walec(.007,.007,.10,6),0,2.13,0)},pano(){daj('kolor',klocek(.25,.012,.17,3),0,0,0,0,0,0,0xf6f2ea);daj('kolor',klocek(.25,.20,.012,3),0,-.10,.085,0,0,0,0xf6f2ea);daj('kolor',klocek(.252,.012,.014,3),0,-.17,.086,0,0,0,0xb5563c)}},(t,u)=>{
        const q=npc.paco,g=gl(.7,2.3,cz),w=gl(3.1,4.0,cz),hy=this.hak[1]-q.y,re=[.24,mix(.46,.60,g)-.10*w,.18],cel=mix3([.55,1.75,.75],[.46,hy+.24,-.92],g);cel[0]-=.10*sin(cz*7)*g*gl(2.4,1.8,cz);const ko=mix3(cel,[.42,1.95,.42],w);kij(u.palo,re,ko);u.chwyt(1,...(w<1?mix3(re,ko,.17):re));
        /* bochenek na haku kija, potem pod szyldem */if(cz<2.35){const L=hypot(ko[0]-re[0],ko[1]-re[1],ko[2]-re[2]),k=2.12/L;this.bo.position.set(...wSwiat(q,re[0]+(ko[0]-re[0])*k,re[1]+(ko[1]-re[1])*k-.20,re[2]+(ko[2]-re[2])*k));this.bo.rotation.z=.12*sin(cz*5);this.gdzie=this.bo.position.toArray()}else{const f=gl(2.35,2.6,cz);this.bo.position.set(...mix3(this.gdzie||this.hak,this.hak,f));this.bo.rotation.z=.22*exp(-(cz-2.35)*.7)*sin((cz-2.35)*4.4)}
        const o=od(1),daje=o<0?0:gl(.0,.55,o),z=this.por?cz-this.por:-1,pn=z<0?0:gl(.45,.85,z),mach=pn*sin(z*13),bx=-.12+.16*mach,by=mix(mix(.46,.68,daje),1.02,pn),bz=mix(mix(.31,.50,daje),.34,pn);u.pano.position.set(bx,by,bz);u.pano.rotation.set(.9*pn+.3*pn*sin(z*13+1),0,.8*mach);u.chwyt(2,bx,by-.045,bz-.05);
        if(!this.por){this.bu.position.set(...wSwiat(q,bx,by+.045,bz));this.bu.rotation.set(0,q.k,0)}const st=z<0?0:gl(0,.4,z);return{l:-1,p:-1,poch:.02+.10*daje*(1-st)-.06*st,obr:.10*st*sin(z*9)}})},
    tyk(t,dt){const {n,b}=this,p=W.szyldy.pan.p,q=npc.paco,e=gl(1.0,3.3,cz),d=W.DRZWI.paco,wys=pion()?1.35:1;const da=pion()?2.7:1.75,a=[p.x+n[0]*da+b[0]*.22,p.y-.12,p.z+n[1]*da+b[1]*.22],z=[d.x+n[0]*2.2*wys+b[0]*.98,q.y+1.42,d.z+n[1]*2.2*wys+b[1]*.98],c0=[p.x+b[0]*.22,p.y-.12,p.z+b[1]*.22],c1=[q.x+n[0]*.45-b[0]*.12,q.y+1.12,q.z+n[1]*.45-b[1]*.12];patrz(mix3(a,z,e),mix3(c0,c1,e));
      /* mewa spada po bułkę i odlatuje w prawo */mewa.schowaj();const u=od(1)<0?-1:od(1)-(kw[1].min-.62);if(u>0){kam.updateMatrixWorld();const E=kam.matrixWorld.elements,B=wSwiat(q,-.12,.86,.50),r=(x,yy,w)=>[B[0]+E[0]*x+n[0]*w,B[1]+yy,B[2]+E[2]*x+n[1]*w];const s=u/.62,m=s<1?mix3(r(-3.4,2.0,.7),B,s*s*.3+s*.7):mix3(B,r(3.6,2.7,.4),(s-1)/1.5);const s2=(s-1)/1.5;if(s<3){leci(m,atan2(E[0],E[2])+(s<1?-.25:.1),t,s<.7?.25:1.15,{px:s<1?.35*(1-s):-.45,s:1.3});if(s>=1){this.por||=cz;this.bu.position.set(m[0]+E[0]*.32,m[1]+.36,m[2]+E[2]*.32);this.bu.rotation.set(0,t*2,.3)}}else this.bu.visible=false}}},
   /* 4. biel okazuje się pustą stroną; pan Luis czyta z niej, jakby nic się nie stało */
   {ms:6,po:[4,.72],m:()=>[[.9,'luis','Página nueve. Había una vez… un pez.'],[.0,'trini','¡Que se escapa!']],koniec:()=>po(0)>1.5,
    start(){const x=-10.7,z=28.5,k=-PI/2;stan('luis',x,z,k);SILLAS.slice(0,2).forEach((s,i)=>{const id=kids[i];stan(id,s.x+sin(s.k)*.03,s.z+cos(s.k)*.03,s.k,{siad:1});npc[id].y+=.39;naco(id,npc.luis)});naco('luis',npc.nico);
      robi('luis',{libro(){for(const q of [-1,1]){daj('kolor',klocek(.24,.018,.32),q*.12,0,0,0,0,q*.16,0x8a3f34);daj('kolor',klocek(.225,.022,.30),q*.115,.016,0,0,0,q*.16,0xf8f1de)}}},(t,u)=>{const o=po(0),s=o<0?0:gl(.1,.5,o)*gl(1.6,.6,o);u.libro.position.set(0,.60+.02*sin(t*1.2),.42);u.libro.rotation.set(-.62+.25*s,0,.05*sin(o*20)*s);u.chwyt(1,.235,-.035,.03,u.libro);u.chwyt(2,-.235,-.035,.03,u.libro);return{l:-1,p:-1,poch:.05-.10*s}})},
    tyk(t){const q=npc.luis,o=po(0),L=wSwiat(q,.115,.632,.405),nn=[0,cos(.62),-sin(.62)],e=gl(.15,2.5,cz),N=wSwiat({...q,x:0,y:0,z:0},...nn),a=L.map((v,i)=>v+N[i]*.105),za_=pion()?1.35:1;const z=[-12.0-1.35*za_,q.y+1.30+.2*za_,28.5+2.9*za_],m1=[-11.55,q.y+1.5,29.4],f=mix3(mix3(a,m1,min(1,e*1.6)),mix3(m1,z,kl(e*1.6-.6)),gl(.35,1,e));patrz(f,mix3([L[0]+.0001,L[1],L[2]],[-11.55,q.y+.80,28.3],gl(.12,.9,e)));pole(mix(33,fov0,gl(0,.55,e)));
      if(o>=0){/* wiatr wyrywa stronę: odgina ją, podnosi i niesie w stronę placu */const s=o,p=s<.35?mix3(L,[L[0]-.05,L[1]+.16,L[2]-.06],s/.35):mix3([L[0]-.05,L[1]+.16,L[2]-.06],[kam.position.x+.62,kam.position.y+.06,kam.position.z-.62],gl(.35,2.3,s));p[1]+=.42*sin(kl((s-.35)/1.8)*PI);lataj(...p,s*1.6+.4,1);
        kids.forEach((id,i)=>{const w=npc[id],u=gl(.25+i*.12,.7+i*.12,s);if(u>0){const S0=SILLAS[i];w.siad=0;w.y=W.grunt(S0.x,S0.z)+.39*(1-u)+.16*sin(u*PI);const g=max(0,s-.7-i*.12);w.x=S0.x+sin(S0.k)*(.03+u*.35)+g*(i?.62:.95);w.z=S0.z+cos(S0.k)*(.03+u*.35)-g*2.1;w.k=mix(S0.k,2.8,gl(.3,1,s));w.krok+=g>0?.16:0;w.idz=g>0?1:0;w.naco=kartka.position}})}else kartka.visible=false}},
   /* 5. pogoń za plecami dzieci: plac, fontanna, murek, a potem w dół razem z kartką */
   {ms:10.2,po:[5,.75],m:()=>[],start(){kids.forEach((id,i)=>{stan(id,-5,19,2.7);npc[id].idz=1})},
    tyk(t,dt){const B=6.5,e=kl(cz/B),ee=e*.92+.08*gl(0,1,e);kids.forEach((id,i)=>{const w=npc[id],o=i?-.022:.018,u=kl(ee+o+(i?.022*gl(.86,1,e):0)),p=BIEG(u),r=BIEG(u+.012),bk=i?-.42:.38,k=u<.985?atan2(r[0]-p[0],r[2]-p[2]):PI;const x=p[0]+cos(k)*bk,z=p[2]-sin(k)*bk,v=hypot(x-w.x,z-w.z);w.krok+=min(.42,v*1.15);Object.assign(w,{x,z,k,siad:0,idz:cz<B?1:0});w.y=W.grunt(x,z,1e9)+(cz>B?.10*abs(sin((cz-B)*7+i)):0);w.naco=kartka.position});
      const nad=cz>6.3,pk=nad?wzdluzK(kl((cz-6.3)/3.9)):(()=>{const p=BIEG(kl(ee+.058)),d=hypot(p[0],p[2]);return[p[0]+.45*sin(cz*2.1),1.62+.35*sin(cz*2.7)+1.0*gl(5.0,3.2,d),p[2]]})();const pkt=nad?mix3(this.pk||pk,pk,gl(0,.5,cz-6.3)):pk;if(!nad)this.pk=pk;lataj(...pkt,cz*1.5,1.65);
      naWodzie(5.4+(cz-10)*1.6,-62.5,1.35,t);if(cz>5){pasazer(npc.mar,0,-1.15,t);if(fig[0])pasazer(fig[0],0,.30,t);naKolanach(0,.92,.92,-1.15,1)}npc.mar.jest=cz>5;
      const od_=.084,c0=BIEG(max(0,ee-od_)),k0=[c0[0]+.15,1.36+.05*sin(cz*9),c0[2]+(ee<od_?(od_-ee)*49:0)*.94],s=kl((cz-6.9)/3.3),sp=SPAD(s*s*.6+s*.4),ka=mix3(k0,sp,gl(5.6,7.0,cz)),ce=mix3([mix(npc.nico.x,pkt[0],.4),1.15,mix(npc.nico.z,pkt[2],.4)],pkt,gl(6.3,7.4,cz)),dol=[5.6,-26,-61.5];patrz(ka,mix3(ce,dol,gl(8.4,10,cz)*.55))}},
   /* 6. Marina wyławia kartkę; nasz list jest suchy, a i tak spływa. Potem podnosimy wzrok na pomost */
   {ms:9.4,m:()=>[[2.9,'mar','Será la humedad.'],[7.0,'rosa','La última casa…']],koniec:()=>cz>10.6&&po(1)>.4,
    start(){listP.ustaw(T.list,{kol:TUSZ,reka:1,px:86,wolno:9.4,ostatnie:TRE});this.s=0;npc.mar.tu=1;
      robi('mar',{red(){daj('drewno',walec(.014,.017,1.7,8),0,.85,0,0,0,0,0xa07c50);daj('zelazo',new THREE.TorusGeometry(.19,.010,6,22).rotateX(PI/2-1.15).translate(0,1.86,.03),0,0,0);const s=new THREE.SphereGeometry(.185,14,6,0,6.283,PI/2,PI/2);daj('lina',s.rotateX(-1.15),0,1.86,.03,0,0,0,0xd8cfb4)},p:()=>daj('kolor',klocek(.20,.006,.26,3),0,0,0,0,0,0,0xf4eedd)},(t,u)=>{const g=gl(.3,1.0,cz),w=gl(1.0,2.2,cz),a=[.02,.60+.04*w,.24],b=mix3(mix3([.05,.75,1.6],[.10,-.52,1.42],g),[-.25,.60,1.62],w);kij(u.red,a,b);u.red.rotateY(0);const L=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),m=c=>a.map((v,i)=>v+(b[i]-v)*c/L);u.p.position.set(...(w>0?m(1.86):[.10,-.60,1.40]));u.p.position.y+=w>0?.022:.02*sin(t*3);u.p.rotation.set(.16*w,.4-.9*w,.1*sin(t*2)*(1-w)+.10*w);u.chwyt(2,...m(.12));u.chwyt(1,...m(.62));return{l:-1,p:-1,poch:.16*g*(1-w)+.02}})},
    tyk(t){naLodzi(.83+min(.155,cz*.0145),t);const q=npc.mar,kb=-1.05,m=zLodzi(.05,.20,-1.05);Object.assign(q,{x:m.x,y:m.y,z:m.z,k:lodz.rotation.y+kb,siad:0,jest:true});rusz(q,0,t);if(!this.s&&cz>3.1){this.s=1;listP.splyn()}
      const pa=gl(2.2,3.5,cz),wg=gl(9.9,11.6,cz),lp=[.03,mix(1.10,.56,wg),mix(.98,.84,wg)];naKolanach(...lp,mix(-.82,-1.3,wg));faluj(list,t,.28);
      const pi=pion(),o=zLodzi(mix(pi?.62:.34,.04,pa),mix(pi?2.25:1.98,1.63,pa),mix(pi?1.45:.36,.26,pa)),caly=max(.643*.56,.52*.56/kam.aspect),L=zLodzi(.03,1.10,.98),d=o.distanceTo(L),bl=2*Math.atan(caly/d*mix(1.12,.92,gl(3.2,7,cz)))*180/PI;pole(mix(mix(fov0,bl,pa),fov0,wg));this.b=pa>.5&&wg<.5;
      const A=zLodzi(pi?-.62:-1.0,pi?.5:.42,pi?-.75:-.52),I=npc.ines,C=mix3(mix3(A.toArray(),L.toArray(),pa),[72.5,PY+1.05,-75.4],wg);patrz([o.x,o.y,o.z],C);if(wg>0&&!I.tu)inesTu()}},
   /* 7. pomost: Inés poznaje pocztę po zapachu, a na końcu nas */
   {ms:7,m:()=>[[2.2,'ines','Esta huele a tiza. Es de Luis.'],[0,'ines','Y esta… huele a sopa. ¡Es de Rosa!'],[0,'ines',T.quien]],koniec:()=>od(2)>3.7,
    start(o){maList=0;Object.assign(ina,{a:0,b:0,c:0,d:0});if(!o)listP.ustaw('');if(!npc.ines.tu)inesTu();npc.mar.tu=1;npc.ines.naco=null;this.z=o?ost:null},
    tyk(t,dt){naLodzi(min(1,.985+cz*.004),t);const q=npc.ines,K=kadr(),o2=od(2);pasazer(npc.mar,0,-1.15,t);
      ina.a=gl(1.0,1.7,cz)*(po(0)<0?1:gl(.6,.1,po(0)));const od1=po(0);ina.c=od1<0?0:gl(.0,.5,od1)*gl(1.3,.9,od1);maList=od1>.85?1:0;ina.b=od1<0?0:gl(1.0,1.6,od1)*(po(1)<0?1:gl(.6,.1,po(1)));ina.d=o2<0?0:gl(0,.5,o2)*gl(1.6,.9,o2);
      q.naco=cz<1||od1>=0&&od1<.9||o2>=0?kam.position:null;
      const L=zLodzi(.04,1.63,.26),P1=[74.35,MOR+2.62,-84.1],P2=[73.15,MOR+2.24,-79.6],P3=[72.92,MOR+2.17,-77.35],s=gl(0,3.4,cz),dr=[[L.x,L.y,L.z],P1,P2,P3],oko=s>=1?P3:luk4(dr,s),I=[q.x+.05,PY+.90,q.z-.05];const e=o2<0?0:gl(.55,3.3,o2),pz=mix3(oko,K.p,e);/* mija postać bokiem, żeby weszła w kadr od brzegu */{const bx=cos(K.k),bz=-sin(K.k),zn=Math.sign((K.p[0]-K.ja[0])*bx+(K.p[2]-K.ja[1])*bz)||1,w=sin(PI*kl(e*1.12))*.95*zn;pz[0]+=bx*w;pz[2]+=bz*w}
      patrz(pz,mix3(I,K.c,gl(.25,.95,e)));pole(mix(fov0,K.f,e));
      /* list idzie z naszej łapy do łapy Inés */if(od1>=0&&od1<.9){const a=gl(0,.8,od1),A=[P3[0]+.12,P3[1]-.62,P3[2]+.45],B=wSwiat(q,.15,.56,.58),k=atan2(P3[0]-q.x,P3[2]-q.z);list.visible=true;list.position.set(...mix3(A,B,a));list.rotation.set(mix(-.9,-1.0,a),k,0,'YXZ');list.scale.setScalar(mix(.62,.34,a));faluj(list,t,.2)}else if(cz>.5)list.visible=false;else naKolanach(.03,.56-cz*.6,.84,-1.3);
      /* my: tyłem do kamery, potem obrót */fig.forEach((o,i)=>{const w=i?K.inni[i-1]:null;if(i&&!w)return;const tu=o2>.3;Object.assign(o,{x:i?w[0]:K.ja[0],z:i?w[1]:K.ja[1],y:K.y,siad:0,jest:tu,k:i?w[2]:mix(K.k-PI,K.k,gl(.62,.98,e))});if(!i){o.krok+=e>.6&&e<.98?dt*2.6:0;rusz(o,e>.6&&e<.98?.45:0,t);wzrok(o,e>.8?kam.position:null,dt)}else rusz(o,0,t)})}}];
  const wzdluzK=wzdluz([[1.0,2.5,-32.6],[1.5,2.2,-37.5],[2.3,-3.5,-44.5],[3.2,-14,-51.5],[4.2,-25.2,-59.5]]),luk4=(p,s)=>{const u=s*3,i=min(2,u|0),f=u-i,q=j=>p[max(0,min(3,j))],h=k=>{const a=q(i-1)[k],b=q(i)[k],c=q(i+1)[k],d=q(i+2)[k];return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))};return[h(0),h(1),h(2)]};
  const POMOST=UJECIA.length-1;
  function przygotuj(){
    lodz=W.lodka(0x2f6a9a);lodz.add(grupa(()=>{ // walizka i radio na dziobie, silnik na rufie
      daj('kolor',klocek(.62,.40,.20,.4),.05,.52,1.32,.25,0,0,0x8a4a32);for(const q of [-.2,.2])daj('metal',klocek(.05,.42,.21),.05+q,.52,1.32+q*-.25,.25,0,0,0xc9a14a);daj('kolor',new THREE.TorusGeometry(.07,.016,7,14,PI),.05,.73,1.32,.25,0,0,0x4a2c20);
      daj('metal',klocek(.26,.34,.30,.5),0,.86,-2.12,0,0,0,0x3a4048);daj('metal',walec(.05,.05,.8,10),0,.45,-2.20,0,0,0,0x50565e);daj('metal',walec(.02,.02,.6,8).rotateX(PI/2),0,.95,-1.75,0,0,0,0x2a2d33)}));scena.add(lodz);
    const c=document.createElement('canvas');c.width=760;c.height=940;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    listP=new Pismo(c,t,(g,W,H)=>{g.fillStyle='#f6eed9';g.fillRect(0,0,W,H);g.fillStyle='#cdbb91';for(const y of [H/3,H*2/3])g.fillRect(0,y,W,2);g.strokeStyle='#e2d5b4';g.lineWidth=10;g.strokeRect(0,0,W,H)},{kol:TUSZ,mg:46,kap:()=>dz.kropla()});wczytajLitery(T.list+'A');
    list=papier(.52,.643,new THREE.MeshStandardMaterial({map:t,roughness:.95,side:THREE.DoubleSide}));kartka=papier(.225,.30,new THREE.MeshStandardMaterial({color:0xf8f1de,roughness:.95,side:THREE.DoubleSide}));kartka.visible=list.visible=false;mewa=jednaMewa();mewa.schowaj();scena.add(list,kartka)}
  /* ciag: następne ujęcie zaczyna się tam, gdzie skończyło się poprzednie, więc osoby i rzeczy zostają */
  function zdejmij(){for(const g of rzeczy)scena.remove(g);rzeczy=[];for(const id in npc){const q=npc[id];q.tu=0;q.naco=null;q.idz=0;if(q.zaj?.film)q.zaj=null}mewa?.schowaj();if(kartka)kartka.visible=false;if(list)list.visible=false}
  function wlacz(i,ciag){ujecie=i;cz=0;mowi=null;kw=[];Lektor.stop();$('napis').hidden=true;if(!ciag){pole(fov0);zdejmij();for(const q of fig)q.jest=false,rusz(q,0,0)}const u=UJECIA[i];kolej=u.m();u.start(ciag)}
  const nastepne=()=>{if(ujecie===POMOST)return oddaj();const p=UJECIA[ujecie].po,n=ujecie+1;if(!p)return wlacz(n,1);za={r:p[0],dl:p[1],t:0,ok:0,stoi:0,f:()=>wlacz(n)};dz.zaslona(p[0])};
  function sprzatnij(){tlem=0;zdejmij();if(lodz)scena.remove(lodz,list,kartka);mewa?.precz();mewa=lodz=list=kartka=null;for(const q of fig)usunFigure(q);fig=[];for(const id in npc)Object.assign(npc[id],{siad:0,krok:0})}
  function cisza(){gra=false;za=null;dz.koniec();clearTimeout(zas);zas=null;Lektor.stop();$('napis').hidden=true;$('pominFilm').hidden=true;document.body.classList.remove('film')}
  /* postać stoi już w kadrze, więc przechodzimy do niej bez cięcia: pomost, łódź, Marina i Inés zostają w tle */
  function oddaj(){if(!gra)return;cisza();tlem=.001;const q=fig.shift();for(const o of fig)usunFigure(o);fig=[];koniec(q)}
  function doKonca(){if(ujecie!==POMOST)wlacz(POMOST);za=null;kw=[{od:0,do:1,min:1},{od:1,do:2,min:1},{od:2,do:3,min:1}];cz=99;kolej=[];mowi=null;UJECIA[POMOST].tyk(performance.now()/1000,.016)}
  const pomin=()=>{if(!gra||zas)return;$('czern').classList.add('ciemno');zas=setTimeout(()=>{doKonca();oddaj();setTimeout(()=>$('czern').classList.remove('ciemno'),120)},400)};
  $('pominFilm').onclick=pomin;addEventListener('keydown',e=>{if(gra&&(e.key==='Escape'||e.key===' '||e.key==='Enter')){e.preventDefault();pomin()}});
  function klatka(t,dt){const u=UJECIA[ujecie];u.tyk(t,dt);for(const id in npc){const q=npc[id];q.mowi=max(0,(q.mowi||0)-dt);if(q.naco||q.gw)wzrok(q,q.naco,dt);if(id==='mar'&&(ujecie!==2&&ujecie!==3))continue;q.jest=!!q.tu;if(q.zaj?.film)q.zajS=1;rusz(q,q.idz||0,t,dt)}}
  /* za obrazem wczytywania: po klatce z miejsc, które zaraz będzie widać, żeby karta graficzna miała je gotowe */
  const GRZEJ=[[1,.5],[1,2.6],[1,4.2],[1,5.6],[1,7],[1,8.4],[2,.4],[2,4],[3,3],[4,1.5],[4,4],[4,6.4],[4,8.6],[5,1.5],[6,3],[6,99]];
  return{jest:()=>gra,pomin,/* widać plażę, na której mieszkańcy grają w siatkówkę */plaza:()=>gra&&!czeka&&(ujecie>=5||ujecie===1&&cz<4),/* ostatnie ujęcie przed tworzeniem postaci */przystan:()=>gra&&ujecie===POMOST&&!czeka,ujecie:()=>ujecie,/* z bliska oglądamy pismo */list:()=>gra&&ujecie===5&&!!UJECIA[5].b,skocz:(i,c)=>{za=null;wlacz(i);if(c)cz=c},czas:()=>cz,
    grzeje:()=>gra&&czeka&&!!grz?.length,/* [rodzaj, 0…1] albo nic */zaslona(){if(!za)return null;let b=[0,0,.06];if(za.r===4||za.r===3){kam.updateMatrixWorld();const p=V();if(za.r===4)p.copy(kartka.position);else p.set(...za.ok?[0,0,0]:wSwiat(npc.paco,-.2,1.0,.4));if(za.r===4||!za.ok){const d=p.distanceTo(kam.position);p.project(kam);b=[kl(p.x,-1.2,1.2)*.5*kam.aspect,kl(p.y,-1.2,1.2)*.5,.30*kartka.scale.x/(2*d*Math.tan(kam.fov*PI/360))/1.06]}if(za.r===4)kartka.visible=false}return[za.r,za.t/za.dl,...b]},
    /* ja: {zw,w}, inni: osoby, które już stoją na pomoście, razem: gra we dwoje, kadr: ustawienie kamery przy tworzeniu postaci,
       zanim: obietnica, na którą film czeka z ruszeniem, odPomostu: kto dołącza później, zaczyna od pomostu, f: dostaje gotową figurę */
    start({ja,inni=[],razem:r,kadr:k,zanim,odPomostu},f){koniec=f;gra=true;T=r||inni.length?RAZEM:SOLO;kadr=k;fov0=pion()?72:62;pole(fov0);W.DRZWI.paco.y0=W.grunt(W.DRZWI.paco.x,W.DRZWI.paco.z);przygotuj();fig=[ja,...inni.slice(0,3)].map(o=>figura(o.zw,1.35,o.w||{}));for(const q of fig){q.jest=false;rusz(q,0,0)}
      document.body.classList.add('film');$('pominFilm').hidden=false;const p0=odPomostu?POMOST:0;wlacz(p0);czeka=false;if(zanim){czeka=true;grz=odPomostu?GRZEJ.slice(-2):GRZEJ.slice();const b=()=>{grz=null;czeka=false;wlacz(p0)};zanim.then(b,b)}},
    /* pomost żyje dalej za plecami tworzonej postaci: Marina wysiada, Inés wącha dalej */
    tlo(t,dt){if(!tlem)return;tlem+=dt;const s=t/1000,q=npc.ines,f=(tlem/8)%1,m=npc.mar;naLodzi(1,s);ina.c=ina.d=0;maList=1;ina.a=gl(.06,.14,f)*gl(.46,.38,f);ina.b=gl(.54,.62,f)*gl(.96,.88,f);q.naco=f>.47&&f<.53?kam.position:null;q.jest=true;q.mowi=m.mowi=0;q.zajS=1;rusz(q,0,s,dt);wzrok(q,q.naco,dt);
      const u=kl((tlem-1.2)/2.6);if(u<=0)pasazer(m,0,-1.15,s);else{const a=zLodzi(0,.30,-1.15),b=[74.05,PY,-84.75],w=gl(0,1,u);Object.assign(m,{x:mix(a.x,b[0],w),y:mix(a.y,b[1],gl(.15,.6,u))+.12*sin(PI*kl(u*1.5)),z:mix(a.z,b[2],w),siad:0,jest:true,k:u<1?atan2(b[0]-a.x,b[2]-a.z):m.k+atan2(sin(.35-m.k),cos(.35-m.k))*(1-exp(-dt*4))});m.krok+=u<1?dt*2.4:0;rusz(m,u<1?.7:0,s,dt)}},
    /* łódka czeka przy pomoście, dopóki ktoś jest blisko (busca.js) */
    lodka:()=>lodz,/* już w grze: znika sama łódka i kartki, mieszkańców nie rusza */bezLodki(){tlem=0;for(const g of rzeczy)scena.remove(g);rzeczy=[];if(lodz)scena.remove(lodz,list,kartka);mewa?.precz();mewa=lodz=list=kartka=null},sprzatnij(){if(tlem||lodz)sprzatnij()},
    /* gra przejmuje osoby, a łódka i worek z pocztą jeszcze stoją */oddajOsoby(){tlem=0;for(const id in npc){const q=npc[id];q.tu=0;q.naco=null;if(q.zaj?.film)q.zaj=null}},
    tyk(t,dt){const s=t/1000;if(czeka){if(grz?.length){const [i,c]=grz.shift();wlacz(i);if(c===99)doKonca();else{cz=c;klatka(s,.016)}return}klatka(s,.016);return}
      /* zasłona: w połowie zmienia się ujęcie; dwie klatki stoi pełna, bo pierwsza klatka nowego miejsca bywa dłuższa */if(za){if(!za.ok){za.t=min(za.dl*.5,za.t+dt);if(za.t>=za.dl*.5){za.ok=1;const z=za;z.f();za=z}}else if(za.stoi<2)za.stoi++;else{za.t+=min(dt,.034);if(za.t>=za.dl)za=null}}
      if(!ogladane())cz+=dt;if(mowi&&(mowi.glos&&cz-mowi.od>=mowi.min||cz-mowi.od>mowi.min+9)){mowi.do=cz;mowi=null;$('napis').hidden=true}
      if(!za||za.ok)while(kolej.length&&!mowi&&cz>=kolej[0][0]&&(!kw.length||cz-kw[kw.length-1].do>.22)){const [,k,es,pl]=kolej.shift();napis(k,es,pl)}
      klatka(s,dt);dz.tyk(ujecie,cz,!!mowi,{od,po});
      const u=UJECIA[ujecie];if(cz>=u.ms&&!mowi&&!kolej.length&&!za&&!zas&&/* napis zdąży się rozpłynąć, zanim zakryje go jasna zasłona */(!kw.length||cz-kw[kw.length-1].do>.42)&&(!u.koniec||u.koniec()))nastepne()}}}
