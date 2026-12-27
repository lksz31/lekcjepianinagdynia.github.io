/* Dziennik w łapie (życzenie OP): ten sam notes, który nosi się w ekwipunku (kieszen.js), a jego strona „Palabras” to lista zapisanych słów.
   Dotknięte słowo otwiera go, kartki się przerzucają, jakby się go szukało, a potem na prawej stronie widać całe wyrażenie, jego
   znaczenie i samo słowo. Każde sprawdzone słowo zostaje w dzienniku; na lewej stronie są wcześniejsze. Notes (zwykłe A5) trzyma
   prawa łapa po prawej stronie widoku, a kamera w rozmowie skręca w prawo, więc rozmówca stoi po lewej i nic go nie zasłania (cel).
   W rozmowie jest otwarty do końca rozmowy, w marszu zamyka się, gdy się odejdzie.
   Usta narysowane przy haśle każą naszej postaci je powiedzieć; samo dotykanie słów niczego nie czyta. Słowo dotknięte drugi raz zostaje
   oznaczone jako trudne (na czerwono). Wcześniejsze słowo otwiera się znowu, a dotknięty pusty papier zamyka dziennik. */
import {THREE,rng} from './silnik.js';import {Karta,STYLE} from './papier.js';import {stworzDlonie,chwytKartki} from './dlonie.js';import {bryla,CUADERNO} from './kieszen.js';
const {PI,sin,cos,min,max,abs,exp,hypot}=Math,kl=(x,a=0,b=1)=>min(b,max(a,x)),gl=x=>{x=kl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const REKA='Caveat,"Segoe Print","Bradley Hand",cursive',PX=600,N=12;
STYLE.libreta={tlo:null,txt:'#33313a',es:'#1c4f9c',h:'#a43a22',guz:'#0000',waz:'#0000',gt:'#a43a22',kr:'#b99a63',kroj:REKA,podkr:1};
const goleSl=t=>t.toLowerCase().replace(/^(el|la|los|las) /,'');
export function stworzLibrete({gUI,P,el,esT,DZ,Slownik,Wyr,mow,usta,zapisz,dzien,wyglad,pion,spokojnie,drobne,zdjecia=()=>[]}){
  /* W, H: strona; UCH: o ile strony odchylają się ku patrzącemu; ILE: ile wcześniejszych słów widać */
  const W=pion?.212:.250,H=W*210/148,UCH=.13,ILE=pion?3:9,PH=Math.round(PX*H/W),G=new THREE.Group(),PR=new THREE.Group(),LE=new THREE.Group();G.add(PR,LE);PR.rotation.y=-UCH;
  const sek=el('section','sr'),sekL=el('section','sr');sek.hidden=sekL.hidden=true;sek.setAttribute('aria-label','El cuaderno');sek.setAttribute('aria-live','polite');sekL.setAttribute('aria-label','Palabras de antes');document.body.append(sek,sekL);G.visible=false;gUI.add(G);
  const op={mg:46,minH:PH,rzad:3,sk:pion?1.62:1.70,es:pion?92:94},K=new Karta(sek,'libreta',PX,PH,op),KL=new Karta(sekL,'libreta',PX,PH,{...op,sk:1.62});PR.add(K.m);LE.add(KL.m);
  /* pismo pojawia się tak, jak się pisze: od góry, wiersz za wierszem */
  const od={value:1},odL={value:1};for(const [k,u] of [[K,od],[KL,odL]]){const M=k.m.material;M.depthTest=true;M.polygonOffset=true;M.polygonOffsetFactor=M.polygonOffsetUnits=-2;M.onBeforeCompile=s=>{s.uniforms.uOd=u;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uOd;').replace('#include <map_fragment>','#include <map_fragment>\nfloat wi=(1.-vMapUv.y)*9.+vMapUv.x*1.1;diffuseColor.a*=smoothstep(0.,.35,uOd*10.6-wi);')};M.customProgramCacheKey=()=>'libreta';k.m.scale.set(W,H,1)}
  K.m.position.set(W/2,0,.0070);KL.m.position.set(-W/2,0,.0070);
  let zbud=null,lapy=null,klucz='',okl=null;
  /* zdjęcie podpięte u góry strony: FW, FH – wielkość, FG – odstęp od górnego brzegu, DOLF – gdzie kończy się w pikselach strony */
  const FW=W*.84,FH=FW*.8655,FG=.0075,SK=PX/W,DOLF=(FG+FH)*SK,SPX=.84,obrazy=new Map();let wyjete='';
  function obraz(f){let o=obrazy.get(f.id);if(!o){o=new Image();o.src=f.img;obrazy.set(f.id,o);if(obrazy.size>24)obrazy.delete(obrazy.keys().next().value)}return o.complete&&o.naturalWidth?o:null}
  const wczytaj=()=>zdjecia().slice(0,4).forEach(obraz);
  /* spinacz z drutu; x, y: jego górny koniec */
  function spinacz(g,x,y,s=1){const p=new Path2D('M-9 28V96A12 12 0 0 0 15 96V8A15 15 0 0 0-15 8V30');g.save();g.translate(x,y+8);g.rotate(.035);g.scale(s,s);g.lineCap='round';for(const [k,w,dx,dy] of [['rgba(50,34,20,.22)',8,3,4],['#5d646b',6.4,0,0],['#aab2b8',4.4,0,0],['#eef2f3',1.5,-.9,-.5]]){g.save();g.translate(dx,dy);g.strokeStyle=k;g.lineWidth=w;g.stroke(p);g.restore()}g.restore()}
  /* zdjęcie na stronie, przytrzymane spinaczem; pod nim (slowa) wypisane, co na nim jest */
  function podpiete(g,f,slowa){if(f.id===wyjete)return spinacz(g,PX*SPX,-4);const o=obraz(f),w=FW*SK,h=FH*SK,m=w*.045,iw=w-2*m;g.save();g.translate(PX/2,(FG+FH/2)*SK);g.rotate((rng(f.id.length*31+f.id.charCodeAt(f.id.length-1))()-.5)*.03);g.shadowColor='rgba(60,40,20,.45)';g.shadowBlur=10;g.shadowOffsetY=4;g.fillStyle='#fbf8f0';g.fillRect(-w/2,-h/2,w,h);g.shadowColor='transparent';g.fillStyle='#cfd2c6';g.fillRect(-iw/2,-h/2+m,iw,iw*.72);if(o)g.drawImage(o,-iw/2,-h/2+m,iw,iw*.72);g.restore();spinacz(g,PX*SPX,-4);
    if(slowa){g.textBaseline='alphabetic';(f.es||[]).slice(0,5).forEach(([es,pl],i)=>{const y=DOLF+66+i*66;g.font=`700 52px ${REKA}`;g.fillStyle='#1c4f9c';g.fillText(es,48,y);const x=48+g.measureText(es).width;g.font=`500 46px ${REKA}`;g.fillStyle='#33313a';g.fillText(' – '+pl,x,y,Math.max(60,PX-24-x))})}return!!o}
  const canv=()=>{const c=document.createElement('canvas');c.width=PX;c.height=PH;return c},tx=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
  /* papier w linie z czerwonym marginesem, taki sam jak na dużych stronach notesu; brzegi zużyte od noszenia, przy grzbiecie cień. lewa: strona po lewej */
  function papier(c,nr,lewa){const g=c.getContext('2d'),r=rng(611+nr*7);g.fillStyle='#f7efdc';g.fillRect(0,0,PX,PH);g.fillStyle='#8fb0d040';for(let y=84;y<PH;y+=38)g.fillRect(0,y,PX,2);g.fillStyle='#c8504038';g.fillRect(lewa?PX-30:28,0,3,PH);
    for(let i=0;i<460;i++){g.fillStyle=`rgba(${r()<.5?'120,90,50':'255,250,235'},${r()*.08})`;g.fillRect(r()*PX,r()*PH,1+r()*8,1+r()*1.6)}
    for(const [x,y,q] of [[lewa?0:PX,PH,250],[lewa?0:PX,0,150],[lewa?0:PX,PH*.4,110]]){const o=g.createRadialGradient(x,y,4,x,y,q);o.addColorStop(0,'rgba(150,108,56,.22)');o.addColorStop(1,'rgba(150,108,56,0)');g.fillStyle=o;g.fillRect(0,0,PX,PH)}
    const s=lewa?PX:0,o=g.createLinearGradient(s,0,s+(lewa?-1:1)*PX*.15,0);o.addColorStop(0,'rgba(70,45,20,.40)');o.addColorStop(.35,'rgba(90,60,30,.12)');o.addColorStop(1,'rgba(90,60,30,0)');g.fillStyle=o;g.fillRect(0,0,PX,PH);return g}
  /* strona, którą się przerzuca: wcześniej zapisane słowa */
  function dawna(c,nr,lewa,f){const g=papier(c,nr,lewa);if(f&&obraz(f))return podpiete(g,f,1);const l=[...new Set([...Object.keys(P.trudne||{}),...Object.keys(P.slowa||{})])].filter(t=>t.length<20),r=rng(90+nr*31+l.length);g.textBaseline='alphabetic';for(let y=120;y<PH-50&&l.length;y+=76){if(r()<.16)continue;const [t]=l.splice(r()*l.length|0,1);g.save();g.translate((lewa?40:48)+r()*14,y);g.rotate((r()-.5)*.02);g.font=`700 ${54+r()*6|0}px ${REKA}`;g.fillStyle=r()<.72?'#1c4f9c':'#33313a';g.fillText(t,0,0,PX-100);g.restore()}}
  /* kartka przy grzbiecie: N odcinków; g 0 – leży po prawej, 1 – po lewej. Z tyłu druk nie jest odbity */
  function kartka(map){const g=new THREE.PlaneGeometry(1,H-.004,N,1),q=new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3);g.setAttribute('color',q);const M=new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide,forceSinglePass:true,vertexColors:true,fog:false});M.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','diffuseColor*=texture2D(map,gl_FrontFacing?vMapUv:vec2(1.-vMapUv.x,vMapUv.y));')};M.customProgramCacheKey=()=>'libretaK';const m=new THREE.Mesh(g,M);m.frustumCulled=false;m.visible=false;G.add(m);return m}
  function zegnij(m,g,z0){const p=m.geometry.attributes.position,c=m.geometry.attributes.color,L=(W-.003)/N,LAG=.55,Y=(H-.004)/2;let x=0,z=z0;for(let j=0;j<=N;j++){const u=j/N,f=mix(UCH,PI-UCH,gl(g*(1+LAG)-u*LAG));if(j){x+=cos(f)*L;z+=sin(f)*L*(.45+.55*Math.abs(cos(f)))}const s=.66+.34*Math.abs(cos(f));for(const i of [0,1]){const k=i*(N+1)+j;p.setXYZ(k,x,i?-Y:Y,z);c.setXYZ(k,s,s,s*.985)}}p.needsUpdate=c.needsUpdate=true}
  /* okładka: ta sama bryła co w kole, w tych samych proporcjach */
  function zbuduj(){if(zbud)return zbud;const st=(k,o={})=>new THREE.MeshStandardMaterial({color:k,roughness:.75,...o}),S=H/1.0,ok=st(CUADERNO.okl),d=(gr,q,x,y,z)=>{q.position.set(x,y,z);q.traverse(e=>{e.frustumCulled=false});gr.add(q);return q},deska=()=>{const q=bryla(W/S+.030,1.045,.05,.05,ok);q.scale.setScalar(S);return q};
    d(PR,deska(),W/2+.003,0,-.0125);d(LE,deska(),-W/2-.003,0,-.0125);/* grzbiet */const gz=bryla(.085,1.045,.05,.024,ok);gz.scale.setScalar(S);d(G,gz,0,0,-.0165);
    /* blok kartek: po prawej grubszy, po lewej to, co już zapisane */const kar=st(0xf2e6cb,{roughness:.95});d(PR,new THREE.Mesh(new THREE.BoxGeometry(W-.002,H,.0120),kar),W/2,0,.0002);d(LE,new THREE.Mesh(new THREE.BoxGeometry(W-.002,H,.0100),kar),-W/2,0,.0012);
    const c0=canv(),c1=canv();papier(c0,0);/* na telefonie z lewej strony widać tylko brzeg */if(pion)dawna(c1,1,true);else papier(c1,1,true);const strona=(c,x,gr)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:tx(c),fog:false}));return d(gr,m,x,0,.0066)},gora=strona(c0,W/2,PR),lewa=strona(c1,-W/2,LE);
    /* na okładce: naklejka i gumka; widać je, zanim notes się otworzy */const nk=bryla(.46,.28,.012,.02,st(CUADERNO.naklejka)),na=new THREE.Group();na.add(nk);for(const [y,w,x] of [[.06,.34,0],[0,.34,0],[-.06,.20,-.07]]){const k=bryla(w,.018,.006,.002,st(CUADERNO.tusz));k.position.set(x,y,.009);na.add(k)}na.scale.setScalar(S);na.rotation.y=PI;d(LE,na,-W/2,H*.20,-.0215);const gu=bryla(.045,1.06,.062,.01,st(CUADERNO.guma));gu.scale.setScalar(S);d(LE,gu,-W*.82,0,-.0125);
    /* żółty ołówek w szlufce przy brzegu */const o=new THREE.Group(),wa=(a,b,h,k,y)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,k===0xf0b030?6:10),st(k,{roughness:.6}));q.position.y=y;o.add(q)};wa(.024,.024,.80,0xf0b030,0);wa(.007,.024,.09,0xf1d9b0,.445);wa(.001,.0075,.028,0x222228,.503);wa(.025,.025,.06,0xe58a94,-.43);o.scale.setScalar(S);o.rotation.z=-.02;d(PR,o,W+.0165,-.004,-.004);
    const cs=[0,1,2].map(canv),ts=cs.map(tx),str=[0,1,2,3].map(i=>kartka(ts[min(2,i)]));
    /* cień kciuka na papierze */const cc=document.createElement('canvas');cc.width=cc.height=128;const q=cc.getContext('2d'),r=q.createRadialGradient(64,64,6,64,64,62);r.addColorStop(0,'rgba(52,34,20,.42)');r.addColorStop(.5,'rgba(52,34,20,.18)');r.addColorStop(1,'rgba(52,34,20,0)');q.fillStyle=r;q.fillRect(0,0,128,128);const cien=new THREE.Mesh(new THREE.PlaneGeometry(.070,.105),new THREE.MeshBasicMaterial({map:tx(cc),transparent:true,depthWrite:false,fog:false}));cien.renderOrder=2;d(PR,cien,KCIUK+.020,-H/2+.018,.0072);
    /* spinacz nad stroną, pod który wsuwa się świeże zdjęcie */const sc=document.createElement('canvas');sc.width=80;sc.height=160;spinacz(sc.getContext('2d'),40,14);const spi=new THREE.Mesh(new THREE.PlaneGeometry(80/SK,160/SK),new THREE.MeshBasicMaterial({map:tx(sc),transparent:true,depthWrite:false,fog:false}));spi.renderOrder=5;d(PR,spi,W*SPX,H/2+18/SK-80/SK,.0150);spi.visible=false;
    /* cień pod wsuwanym zdjęciem */const ck=document.createElement('canvas');ck.width=ck.height=128;const u=ck.getContext('2d');u.shadowColor='rgba(60,40,20,.75)';u.shadowBlur=9;u.shadowOffsetX=200;u.fillStyle='#000';u.fillRect(-190,10,108,108);const cz=new THREE.Mesh(new THREE.PlaneGeometry(FW*128/108,FH*128/108),new THREE.MeshBasicMaterial({map:tx(ck),transparent:true,depthWrite:false,fog:false,opacity:0}));cz.renderOrder=3;d(PR,cz,W/2+.0008,H/2-FG-FH/2-.0016,.0080);
    return zbud={gora,lewa,c0,cl:c1,cs,ts,str,spi,cz}}
  /* ---------- łapa ---------- */
  const KCIUK=.056,LEWA=new THREE.Group();
  function ubierz(){const w=wyglad(),k=JSON.stringify([w.zw,w.kol,w.wyg]);if(lapy&&k===klucz)return;const byly=lapy;klucz=k;const D=stworzDlonie({zw:w.zw,kol:w.kol,wyg:w.wyg||{}});LEWA.clear();lapy={D,l:chwytKartki(D,G,-1,[KCIUK,-H/2+.028,-.0125],[.20,-H/2-.42,.15],.16)};if(byly){G.remove(...byly.l);byly.D.zwolnij()}}
  /* druga łapa, dla zdjęcia (odbitka.js): te same materiały, kciuk w punkcie 0 */
  function lewaLapa(){ubierz();if(!LEWA.children.length)chwytKartki(lapy.D,LEWA,1,[0,0,-.0165],pion?[-.24,-.20,.12]:[-.15,-.44,.16],pion?.85:.35);return LEWA}
  /* ---------- hasło ---------- */
  /* t: dotknięte słowo; wyr: [całość, po polsku, słowo po słowie, , {baza, sl, nazwa}] */
  function haslo(t,wyr){const l=Slownik.znajdz(t),w=wyr?.[4],k=t.toLowerCase(),q={t,es:'',pl:'',sl:[],inne:[]};
    if(w){/* czasownik z wyrażenia, a nie inne słowo o takiej samej formie */const h=l.find(h=>w.sl.some(z=>z[0].endsWith(`(${h.l})`)))||l[0];Object.assign(q,{es:w.es,pl:w.pl,baza:!w.nazwa&&w.baza!==w.es?w.baza:'',id:w.baza,h,sl:w.sl.filter(z=>z[0].split(' ')[0]!==k),swoje:w.sl.find(z=>z[0].split(' ')[0]===k)?.[1]})}
    else if(wyr){const inne=goleSl(wyr[0])!==goleSl(l[0]?.l||t);Object.assign(q,{es:wyr[0],pl:wyr[1],uwaga:wyr[2]||'',id:wyr[0]});if(inne)q.h=l[0];else{q.h0=l[0];if(!wyr[2])q.sl=Wyr.rozbij(wyr[0])||[]}}
    else if(l.length){Object.assign(q,{es:l[0].l,pl:l[0].pl,h0:l[0],id:l[0].l,inne:l.slice(1,3)});if(l[0].l.includes(' '))q.sl=Wyr.rozbij(goleSl(l[0].l))||[]}
    else Object.assign(q,{es:t,brak:1});q.zd=P.zd?.[t]||P.zd?.[q.id];return q}
  /* zapis: wyrażenie zamiast samego słowa; drobne słowa (el, de, y) i imiona nie zaśmiecają listy */
  function zapamietaj(q,wazne){if(q.brak||!q.id||/^imię: /.test(q.pl)||!wazne&&q.id===q.h0?.l&&drobne.has(q.t.toLowerCase()))return;P.trudne??={};const t=wazne||P.trudne[q.id]?.t;delete P.trudne[q.id];P.trudne[q.id]={pl:q.pl,n:dzien(),...(t?{t:1}:{})};const k=Object.keys(P.trudne);if(k.length>400)delete P.trudne[k[0]];zapisz()}
  /* co jest na lewej stronie: podpięte zdjęcie albo same słowa. Zmienia się dopiero, gdy przykryje ją przerzucana kartka */
  /* foto: 1 – świeże zdjęcie w lewej łapie, 2 – przegląda się podpięte zdjęcia (alb), żeby któreś wyjąć */
  let foto=0,lewaF=null,lewaK='',prawaF=null,prawaK='',alb=null,poKartce=null;
  function lewaStrona(){if(pion)return;const f=lewaF&&obraz(lewaF)?lewaF:null,k=f?f.id+(f.id===wyjete):'';if(k===lewaK)return;lewaK=k;const g=papier(zbud.cl,1,true);if(f)podpiete(g,f);zbud.lewa.material.map.needsUpdate=true}
  function prawaStrona(){const f=foto===2&&prawaF&&obraz(prawaF)?prawaF:null,k=f?f.id+(f.id===wyjete):'';if(k===prawaK)return;prawaK=k;const g=papier(zbud.c0,0);if(f)podpiete(g,f);zbud.gora.material.map.needsUpdate=true}
  let q=null,tem=null,cel=null,czeka=0,pole=null,hist=[],otw=false,wid=0,fl=null,pisze=0,start=[0,0],byla=0,po=0,czas=0;
  const pol=(e,t,k='')=>{const p=el(e,k,t);p.lang='pl';return p},hisz=(e,t,k='')=>{const p=el(e,k,t);p.lang='es';return p},odst=h=>{const o=el('div','odstep');o.dataset.h=h;return o};
  function tresc(){if(!q){sek.replaceChildren();sek.hidden=false;if(!pion)lewa();return zmiesc(K,sek,0)}const d=[esT(q.es)];if(P.trudne?.[q.id]?.t)d[0].classList.add('trudne');/* usta stoją przy tym, co naprawdę da się powiedzieć: przy haśle, a gdy go nie nagrano, przy formie podstawowej albo przy samym słowie */let us=usta(q.es,q.h0?.l);if(us){d[0].append(' ',us);us=null}else us=1;const zUst=(e,t)=>{if(!us||!t)return;const u=usta(t);if(u){us=null;e.append(' ',u)}};if(q.brak)d.push(hisz('p','Esta palabra no está en el diccionario.'));else{const p=pol('p','','tlum');/* wyrażenie tak, jak stoi w słowniku */if(q.baza){p.append(hisz('em',q.baza),' – ')}p.append(q.pl);zUst(p,q.baza);d.push(p)}if(q.uwaga)d.push(pol('p',q.uwaga));
    const opis=(h,u)=>{const o=[h.inf,h.o].filter(Boolean).join(' · ');if(o){const p=pol('small',o);p.dataset.waga=u;d.push(p)}};if(q.h0)opis(q.h0,2);
    if(q.h){d.push(odst(14));const p=el('p',''),b=hisz('em',q.h.l);p.append(b,pol('span',' – '+(q.swoje&&!q.h.pl.includes(q.swoje)&&q.swoje!=='się'?q.swoje+'; ':'')+q.h.pl));zUst(p,q.h.l);d.push(p);opis(q.h,2)}
    q.sl.forEach(([es,pl],i)=>{const p=el('p','');p.append(hisz('span',es),pol('span',' – '+pl));p.dataset.waga=i>2?4:3;d.push(p)});
    q.inne.forEach(h=>{const p=el('p','');p.append(hisz('em',h.l),pol('span',' – '+h.pl));p.dataset.waga=4;d.push(p)});if(q.zd){const a=esT(q.zd[0]),b=pol('p',q.zd[1]);a.classList.add('mniej');a.dataset.waga=b.dataset.waga=3;d.push(a,b)}
    /* słowo z dymka: ratunek dla kogoś, kto nie wie, jak zacząć, i dla tych, którzy wolą nie mówić */
    if(tem?.b.isConnected){const r=el('div','rzad'),g=(t,f)=>{const b=el('button','',t);b.type='button';b.onclick=f;r.append(b)};r.dataset.tem=1;if(!tem.b.dataset.sam)g('Hablar de esto',()=>tem.b.click());if(tem.b.dataset.es&&tem.b.dataset.es!==tem.t)g('¿Cómo lo digo?',()=>r.replaceWith(esT(tem.b.dataset.es)));if(r.childElementCount)d.push(r)}
    /* słowo ze zdjęcia: pochwała po wymówieniu, tłok wokół kropki, mikrofon tam, gdzie sam się nie włącza */if(q.brawo)d.push(hisz('p','¡Muy bien dicho!'));if(q.tlok){const p=hisz('small','Aquí hay más cosas. Haz otra foto más cerca.');p.dataset.waga=4;d.push(p)}if(q.mik&&!q.brawo)d.push(q.mik);
    /* przy zdjęciu pod hasłem zostają słowa z tego samego zdjęcia */const h=foto&&!pion?[...hist].reverse().filter(x=>x.id!==q.id):dawne();
    if((pion||foto)&&h.length){const o=odst(16);o.dataset.waga=5;d.push(o);h.slice(0,ILE).forEach((x,i)=>{const p=stare(x,'small');p.dataset.waga=6+i;d.push(p)})}
    if(!pion&&!bezL)foto?lewa():stareSlowa(h);
    sek.replaceChildren(...d);sek.hidden=false;
    zmiesc(K,sek,PH*.15)}
  const stare=(x,k)=>{const p=el(k,'');p.dataset.id=x.id;p.append(hisz('em',x.es),pol('span',' – '+x.pl));return p};
  function lewa(){stareSlowa(foto&&lewaF?(lewaF.es||[]).map(([es,pl])=>({id:es,es,pl})):dawne(),foto&&lewaF?DOLF:0)}
  function stareSlowa(h,gora=0){const o=gora?[odst(gora-30)]:[];sekL.replaceChildren(...o,...h.map((x,i)=>{const p=stare(x,'p');p.dataset.waga=i;return p}));if(!gora)lewaF=null;sekL.hidden=false;zmiesc(KL,sekL,40)}
  /* strona nie przewija się: co najmniej ważne, to się nie mieści; zostaw: ile miejsca ma być na dole */
  function zmiesc(K,sek,zostaw){K.nowa=false;K.brudna=false;K.prz=0;K.rysuj();for(let i=0;i<14&&K.cal>K.H-zostaw;i++){const u=[...sek.querySelectorAll('[data-waga]')];if(!u.length)break;const m=max(...u.map(e=>+e.dataset.waga));u.filter(e=>+e.dataset.waga===m).at(-1).remove();K.rysuj()}}
  /* wcześniejsze słowa: najpierw z tej rozmowy, potem zapisane dawniej */
  function dawne(ile=ILE){const l=[...hist].reverse(),b=new Set([q?.id,...l.map(x=>x.id)]);for(const id of Object.keys(P.trudne||{}).reverse()){if(l.length>ile)break;const t=P.trudne[id];if(!b.has(id)&&t.pl){b.add(id);l.push({id,es:id,pl:t.pl})}}return l.filter(x=>x.id!==q?.id).slice(0,ile)}
  /* przewracanie kartek wstecz (życzenie OP): na wcześniejszych stronach stoją kolejne trudne słowa; cof: ile kartek od otwartego hasła.
     Kartka niesie ze sobą to, co na niej było, więc strona, na którą spada, zmienia się dopiero pod nią */
  const NA=pion?10:9,KROK=pion?NA:2*NA;let cof=0,bezL=false,wR=null;
  const starsze=()=>dawne(9999).slice(ILE),kartek=()=>Math.ceil(starsze().length/KROK),lista=(k,s,l)=>{s.replaceChildren(...l.map((x,i)=>{const p=stare(x,'p');p.dataset.waga=i;return p}));s.hidden=false;zmiesc(k,s,40)};
  function cofnij(k){const n=cof+k;if(!otw||foto||fl||!q||n<0||n>kartek())return false;const S=zbud,w=starsze(),g=S.cs[0].getContext('2d'),a=(n-1)*KROK;cof=n;
    const Pr=()=>{if(n)lista(K,sek,w.slice(a,a+NA));else{bezL=true;tresc();bezL=false}pisze=1.01},Le=()=>{if(pion)return;n?lista(KL,sekL,w.slice(a+NA,a+2*NA)):stareSlowa(dawne())};
    for(const m of S.str)m.visible=false;g.drawImage(k<0?S.c0:S.cl,0,0);if(k<0||!pion)g.drawImage((k<0?K:KL).c,0,0);S.ts[0].needsUpdate=true;DZ.kartkuj(1);if(spokojnie){Pr();Le();return true}kier=k<0?1:-1;fl={t:0,ile:1,nowy:false};if(k<0){Pr();poKartce=Le}else{Le();poKartce=Pr}return true}
  /* zagięty róg mówi, że w tę stronę jest jeszcze kartka */
  function rogi(g,k){if(foto||!q)return;const wcz=cof<kartek(),poz=cof>0,R=PX*.085,rog=l=>{const x=l?0:PX,e=l?1:-1;g.save();g.translate(x,PH);g.scale(e,1);g.fillStyle='rgba(70,45,20,.26)';g.beginPath();g.moveTo(0,-R*1.12);g.lineTo(R*1.12,0);g.lineTo(0,0);g.fill();g.fillStyle='#e9dcbe';g.strokeStyle='#a48f68';g.lineWidth=2;g.beginPath();g.moveTo(0,-R);g.lineTo(R,0);g.quadraticCurveTo(R*.86,-R*.62,R*.70,-R*.72);g.quadraticCurveTo(R*.4,-R*.86,0,-R);g.closePath();g.fill();g.stroke();g.restore()};if(wcz&&(pion?k===K:k===KL))rog(true);if(poz&&k===K)rog(false)}
  K.o.po=g=>rogi(g,K);KL.o.po=g=>rogi(g,KL);
  let kier=1,cover=0;
  function przerzuc(ile,nowy,wstecz){const z=zbuduj();for(const m of z.str)m.visible=false;kier=wstecz?-1:1;if(spokojnie){fl=null;pisze=.6;return}
    /* starsze strony mają podpięte zdjęcia; ostatnie z nich leży na lewej */const zd=zdjecia(),fz=i=>zd.length>i?zd[i]:null;
    fl={t:0,ile,nowy};/* pierwsza kartka zabiera ze sobą to, co było napisane */if(!nowy&&!wstecz&&q){const g=papier(z.cs[0],3);g.drawImage(K.c,0,0);if(foto)spinacz(g,PX*SPX,-4)}else dawna(z.cs[0],3,false,fz(3)||fz(1));if(ile>1){dawna(z.cs[1],4+hist.length,false,!foto||nowy?fz(2)||fz(0):null);dawna(z.cs[2],9+hist.length,false,!foto?fz(1):nowy?fz(1):null)}for(const t of z.ts)t.needsUpdate=true;pisze=0;DZ.kartkuj(.8);if(ile>1)setTimeout(()=>otw&&DZ.kartkuj(1.1),nowy?330:190)}
  function pokaz(n,te,wstecz){tem=te||null;cof=0;const nowa=!otw;if(q&&q.id!==n?.id){hist=hist.filter(x=>x.id!==q.id&&x.id!==n?.id).slice(-11);if(!q.brak)hist.push({id:q.id,es:q.baza||q.es,pl:q.pl,q})}przerzuc(nowa?4:foto?1:3,nowa,wstecz);q=n;tresc();if(nowa){otw=true;czas=0;cover=0;lewaStrona()}}
  const L={otwarta:()=>otw,widac:()=>G.visible,
    /* te: dymek, z którego jest słowo */
    szukaj(t,wyr,te,x=0,z=0){zbuduj();ubierz();const n=haslo(t,wyr);start=[x,z];po=0;foto=0;if(otw&&q&&q.id===n.id&&q.t.toLowerCase()===t.toLowerCase()&&!te)return cof?void cofnij(-cof):L.oznacz();zapamietaj(n);pokaz(n,te)},
    /* przy świeżym zdjęciu (odbitka.js) notes czeka otwarty na pustej stronie */
    otworz(x=0,z=0){zbuduj();ubierz();if(otw)return;start=[x,z];po=0;foto=1;wyjete='';hist=[];q=null;const l=zdjecia();lewaF=l[0]||null;wczytaj();pokaz(null)},
    /* strony z podpiętymi zdjęciami, od najnowszego; wybierz(f, lewa): dotknięto zdjęcia */
    album(o){zbuduj();ubierz();const l=zdjecia();if(otw||!l.length)return false;foto=2;wyjete='';alb={n:0,...o};hist=[];q=null;prawaF=l[0];lewaF=null;for(const f of l)obraz(f);pokaz(null);L.podpisz(prawaF.es||[]);return true},
    /* k: 1 – następna strona (starsze zdjęcie), −1 – poprzednia. Kartka niesie ze sobą to, co na niej było, więc strona, na którą spada, zmienia się dopiero pod nią */
    obroc(k){const l=zdjecia(),n=alb?.n+k,S=zbud;if(!alb||fl||n<0||n>=l.length)return false;const g=S.cs[0].getContext('2d'),P=()=>{prawaF=l[n];L.podpisz(prawaF.es||[]);pisze=1.01},Le=()=>{lewaF=l[n-1]||null;if(!pion)lewa()};for(const m of S.str)m.visible=false;g.drawImage(k>0?S.c0:S.cl,0,0);g.drawImage((k>0?K:KL).c,0,0);S.ts[0].needsUpdate=true;alb.n=n;DZ.kartkuj(1);
      if(spokojnie){P();Le();return true}kier=k>0?1:-1;fl={t:0,ile:1,nowy:false};if(k>0){P();poKartce=Le}else{Le();poKartce=P}return true},
    /* zdjęcie wyjęte spod spinacza: na stronie zostaje sam spinacz */
    wyjeto(f){wyjete=f.id},
    /* zdjęcie ląduje pod spinaczem, a pod nim zostają jego słowa; l: [[es, pl]…] */
    podpisz(l){if(!otw)return;q=null;tem=null;sek.replaceChildren(odst(DOLF-30),...l.map(([es,pl],i)=>{const p=stare({id:es,es,pl},'p');p.dataset.waga=i;return p}));zmiesc(K,sek,PH*.10);pisze=0;wczytaj()},
    /* słowo dotknięte na zdjęciu; o: {zd, tlok, mik}. Trafia do „Mis palabras”, więc nie do listy szukanych */
    wpisz(es,pl,o){zbuduj();ubierz();const n=Object.assign(haslo(goleSl(es),[es,pl]),o);if(otw&&q&&q.id===n.id)return L.powiedz();pokaz(n)},
    brawo(){if(q){q.brawo=1;tresc()}},
    powiedz(t){if(t||q)mow(t||q.es)},
    /* drugie dotknięcie: trudne słowo, na czerwono */oznacz(){if(!q||q.brak)return;const byl=P.trudne?.[q.id]?.t;zapamietaj(q,1);if(!byl){DZ.slowo();tresc();pisze=1}},
    /* zdj: do środka idzie zdjęcie, więc najpierw zamyka się okładka, a dopiero potem notes opada */
    zamknij(zdj){if(!otw)return;otw=false;byla=0;po=0;tem=null;czeka=zdj?1:0;DZ.kartkuj(.5)},
    /* rozm: trwa rozmowa; wolno: nic większego nie zasłania notesu; dol: górna krawędź napisu na dole */
    uloz(vw,vh,dt,jas,{rozm,wolno,dol,x,z}){if(otw){czas+=dt;if(!wolno)L.zamknij();else if(rozm){byla=1;po=0}else{po+=dt;if(byla){byla=0;po=0;start=[x,z]}if(hypot(x-start[0],z-start[1])>1.4||po>9&&czas>9)L.zamknij()}}
      if(tem&&!tem.b.isConnected){tem=null;sek.querySelector('[data-tem]')?.remove()}
      if(otw||cover<.03)czeka=0;wid+=((otw||czeka?1:0)-wid)*(1-exp(-dt*(otw?9:6)));/* okładka: otwiera się, gdy notes jest już w górze, a zamyka, zanim zniknie */cover=kl(cover+(otw?(wid>.55?dt*2.7:0):-dt*(czeka?2.6:3.4)));if(!otw&&wid<.02){wid=0;G.visible=false;for(const s of [sek,sekL])if(!s.hidden)s.hidden=true;K.m.visible=KL.m.visible=false;fl=null;foto=0;alb=null;poKartce=null;if(zbud)zbud.cz.material.opacity=0;return}
      G.visible=true;czasR+=dt;const maxH=vh/2-dol-.02,sk=min(pion?1:kl((vw/2-.105)/(2*W+.02),.76,1.06),maxH/(H+.02)),e=1-Math.pow(1-wid,2),w=W*sk,yy=max(dol+(pion?.006:.010),-vh/2+(pion?.10:.13));
      /* grzbiet: na szerokim ekranie mieszczą się obie strony, na wąskim lewa wychodzi poza brzeg */const gx=vw/2-w-(pion?.042:.066);
      /* gdzie ma być głowa rozmówcy: na szerokim ekranie w środku wolnego miejsca po lewej, na wąskim nad notesem */cel=otw&&rozm?pion?{x:-vw*.07,y:(yy+H*sk+vh/2)/2-.004}:{x:(gx-w-.015-vw/2)/2}:null;
      /* wolne miejsce obok notesu, dla zdjęcia */pole=pion?{x0:-vw/2,x1:vw/2,y0:yy+H*sk+.012,y1:vh/2}:{x0:-vw/2,x1:gx-w-.02,y0:-vh/2,y1:vh/2,nis:yy};
      G.scale.setScalar(sk);G.position.set(gx,yy+H*sk/2+sin(czasR*1.1)*.0011-(1-e)*.55,-.6);G.rotation.set(-.13+(1-e)*.5,.05,.020+sin(czasR*.8)*.004);
      const c=gl(cover);LE.rotation.y=mix(PI-UCH-.02,UCH,c);LE.position.z=mix(.024,0,c);const S=zbud;for(const m of [S.gora,S.lewa,...S.str])m.material.color.setScalar(jas);
      if(fl){if(cover>.5||!fl.nowy)fl.t+=dt;const T=.42;let trwa=false;S.str.forEach((m,i)=>{const p=i<fl.ile?kl((fl.t-i*.095)/T):1;m.visible=p<1&&(cover>.5||!fl.nowy);if(p<1){trwa=true;if(m.visible)kier>0?zegnij(m,p,.0098-i*.0008):zegnij(m,1-p,.0074+i*.0008)}});if(fl.t>(fl.ile-1)*.095+T*.55)pisze=min(1.01,pisze+dt*1.5);if(!trwa){fl=null;if(poKartce){poKartce();poKartce=null}}}
      /* spinacz leży na stronie, więc widać go dopiero, gdy ostatnia kartka się podniesie */S.spi.visible=foto===1&&(!fl||cover>.5&&kl((fl.t-(fl.ile-1)*.095)/.42)>.34);S.spi.material.color.setScalar(jas);if(foto&&!otw&&cover<.03)S.spi.visible=false;prawaStrona();if(foto===2||!fl||fl.nowy||fl.t>.40)lewaStrona();
      if(!fl&&cover>.6)pisze=min(1.01,pisze+dt*1.5);
      od.value=pisze;odL.value=hist.length?max(pisze,.0):pisze;for(const k of [K,KL])if(k.odswiez())k.m.material.color.setScalar(jas);if(cover<.05)K.m.visible=KL.m.visible=false},
    /* duże strony notesu (karta k) leżą w tej samej czerwonej okładce */
    oprawa(k,jas){if(!k.m.visible){if(okl)okl.visible=false;return}if(!okl){const c=document.createElement('canvas'),q=k.wys;c.width=q>1?720:1024;c.height=Math.round(c.width*q);const g=c.getContext('2d'),w=c.width,h=c.height,r=rng(17);g.fillStyle='#b5483a';g.beginPath();g.roundRect(2,2,w-4,h-4,w*.022);g.fill();g.globalCompositeOperation='source-atop';for(let i=0;i<2600;i++){g.fillStyle=`rgba(${r()<.55?'40,8,4':'255,214,190'},${r()*.10})`;g.fillRect(r()*w,r()*h,1+r()*7,1+r()*2)}g.lineWidth=w*.007;g.strokeStyle='rgba(70,16,10,.45)';g.beginPath();g.roundRect(2,2,w-4,h-4,w*.022);g.stroke();
      okl=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:tx(c),transparent:true,depthTest:false,depthWrite:false,fog:false}));okl.renderOrder=19;okl.frustumCulled=false;gUI.add(okl)}
      okl.visible=true;okl.position.copy(k.m.position);okl.rotation.copy(k.m.rotation);okl.scale.set(k.m.scale.x+.026,k.m.scale.y+.026,1);okl.material.color.setScalar(jas)},
    /* {s: słowo, b: przycisk} albo {pusto}; null: obok notesu */
    traf(prom){if(!otw||!G.visible)return null;
      if(foto===2){for(const [m,F,lw] of [[zbud.gora,prawaF,0],[zbud.lewa,pion?null:lewaF,1]]){const h=prom.intersectObject(m,false)[0];if(!h)continue;if(F&&F.id!==wyjete&&(1-h.uv.y)*PH<DOLF&&h.uv.x>.05&&h.uv.x<.95)return{foto:F,lewa:lw,b:1};const t=(lw?KL:K).traf(prom);return t?.s?t:{pusto:1,lewa:lw}}return null}
      const r=K.traf(prom),a=!r&&!pion?KL.traf(prom):null;if(r||a){const t=r||a;if(t.s||t.b)return t;const h=prom.intersectObject((r?K:KL).m,false)[0];return{pusto:1,l:!r,u:h?h.uv.x:.5}}return prom.intersectObjects([zbud.lewa],false).length?{pusto:1}:null},
    nad(s){K.nad(s&&!s.dl&&K.slowa.includes(s)?s:null);KL.nad(s&&KL.slowa.includes(s)?s:null)},
    tknij(r){if(foto===2)return r.foto?alb.wybierz(r.foto,r.lewa):r.s?L.powiedz(r.s.a?.e?.dataset?.id||r.s.t):void L.obroc(r.lewa?-1:1);if(r.b)return r.b.click();if(!r.s){/* brzeg strony przekłada kartkę */if(r.u!==undefined){if((r.l?r.u<.24:pion&&r.u<.16)&&cofnij(1))return;if(!r.l&&r.u>.80&&cofnij(-1))return}return L.zamknij()}/* wcześniejsze słowo otwiera się znowu */const e=r.s.a?.e,id=e?.dataset?.id;if(id){const h=hist.find(x=>x.id===id);return pokaz(h?h.q:haslo(id,[id,P.trudne[id]?.pl||'']),null,!cof)}
      /* dotknięte hasło zaznacza się jako trudne, a inne słowo z tej strony wyszukuje się tak samo jak słowo z rozmowy */if(!e||e===sek.firstElementChild)return L.oznacz();L.szukaj(r.s.t,null,null,...start)},
    /* miejsce zajęte na ekranie, dla dymków */
    cel:()=>otw?cel:null,pole:()=>pole,okladka:()=>cover,lewaLapa,obraz,otwieraSie:()=>!!fl||otw&&cover<.98,
    /* miejsce zdjęcia na prawej stronie, w układzie kart; wys: o ile niżej, z: jak wysoko nad papierem */
    strona(p,k,wys=0,z=.0095,lw=0){if(lw){G.updateMatrix();LE.updateMatrix();p.set(-W/2,H/2-FG-FH/2-wys,z).applyMatrix4(LE.matrix).applyMatrix4(G.matrix);k.copy(G.quaternion).multiply(LE.quaternion);return FW*G.scale.x}zbud.cz.position.y=H/2-FG-FH/2-.0016-wys;zbud.cz.material.opacity=kl((.0135-z)/.004);G.updateMatrix();PR.updateMatrix();p.set(W/2,H/2-FG-FH/2-wys,z).applyMatrix4(PR.matrix).applyMatrix4(G.matrix);k.copy(G.quaternion).multiply(PR.quaternion);return FW*G.scale.x},ramka:()=>otw?{x:G.position.x+.012,y:G.position.y,w:2*W*G.scale.x+.062,h:H*G.scale.y+.03}:null,
    /* punkt na stronie, do testów; v: 0 – górny brzeg */punkt(l,v){const m=l?zbud.lewa:zbud.gora;m.updateWorldMatrix(true,false);return new THREE.Vector3(0,H*(.5-v),0).applyMatrix4(m.matrixWorld).toArray()},
    /* kartka pod palcem: przeciągnięta w prawo pokazuje wcześniejsze słowa, w lewo wraca */cofnij,zlap(prom){wR=null;if(!otw||foto||!G.visible)return false;const h=prom.intersectObjects([zbud.lewa,zbud.gora,K.m,KL.m].filter(m=>m?.visible),false)[0];if(!h)return false;wR={x:h.point.x,sk:G.scale.x*W,o:0};return true},
    ciagnij(prom){if(!wR)return false;if(wR.o)return true;const h=prom.intersectObjects([zbud.lewa,zbud.gora].filter(m=>m?.visible),false)[0];if(h&&abs(h.point.x-wR.x)>wR.sk*.12){wR.o=1;cofnij(h.point.x>wR.x?1:-1)}return true},pusc(){const o=wR?.o;wR=null;return!!o},nadNim:prom=>otw&&!foto&&prom.intersectObjects([zbud.lewa,zbud.gora].filter(m=>m?.visible),false).length>0,
    /* zdjęcie pod spinaczem na stronie dużego notatnika (cuaderno-strony.js); k: skala */dolF:DOLF,podepnij(g,f,k,gotowe){g.save();g.scale(k,k);const ok=podpiete(g,f);g.restore();if(ok===false)obrazy.get(f.id)?.addEventListener('load',()=>gotowe?.(),{once:true})},
    kroki:[()=>{zbuduj();wczytaj()},()=>{ubierz()}],stan:()=>({cof,kartek:otw?kartek():0,otw,foto,n:alb?.n,prawa:foto===2?prawaF?.id:null,lewa:lewaF?.id||null,q:q&&{es:q.es,pl:q.pl,id:q.id,h:q.h?.l,sl:q.sl},hist:hist.map(x=>x.id),t:sek.innerText,tl:sekL.innerText,cal:K.cal,calL:KL.cal,cover:+cover.toFixed(2),H:K.H,pisze,wid:+wid.toFixed(2),fl:!!fl,p:G.position.toArray(),sk:G.scale.x,slowa:K.slowa.map(s=>[s.t,s.x,s.y,s.w,s.h]),slowaL:KL.slowa.map(s=>[s.t,s.x,s.y,s.w,s.h]),ekr(l,i){const k=l?KL:K,s=typeof i==='number'?k.slowa.at(i):{x:PX*.8,y:PH-50,w:4,h:4},v=new THREE.Vector3((s.x+s.w/2)/PX-.5,.5-(s.y+s.h/2)/PH,0);k.m.updateWorldMatrix(true,false);return v.applyMatrix4(k.m.matrixWorld).toArray()},W,Hn:H,PX})};let czasR=0;return L}
