/* Własne zdjęcia na ścianie u cioci: dwa sznurki między zegarem a regałem i osiem klamerek. Każda osoba nosi przy sobie swoje ostatnie odbitki;
   to, co wisi, jest wspólne i trzyma je gospodarz (osobny klucz w pamięci, nie stan gry S, bo obrazki są za ciężkie na wysyłanie przy każdej zmianie). */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {kij} from './obejscia.js';
const {THREE,V,w,macierz,daj,grupa,klocek,scena,cele}=X,{PI,sin,cos,exp,hypot,min}=Math;
const ILE=8,KIESZEN=12,RZAD=4,LEWO=-.905,ODS=.325,WYS=[2.02,1.56],SC=-3.235,KW=.285,KH=.277,TW=384,TH=372;
const miejsce=i=>{const x=LEWO+(i%RZAD)*ODS,u=(i%RZAD+.5)/RZAD;return[x,WYS[i/RZAD|0]-.045*sin(PI*u)]};
export function stworzGalerie({P,ja,trwale,gosc,powiedz,zrob,el,gzik,esT,esB,$,karta,poznaj,DZ,imie,kartka,wewn,zamek}){
  const C=W.CIOCIA,M=macierz(C.x,C.y+.22,C.z,C.ry),sw=(x,y,z)=>V(x,y,z).applyMatrix4(M),gr=new THREE.Group();gr.applyMatrix4(M);scena.add(gr);
  let G=(!gosc()&&trwale('galeria'))||{},moje=trwale('odbitki')||[],ost=null,bylGosc=0;const kartki=[];
  // sznurki na gwoździach i klamerki; wiszą tam od początku
  const st=grupa(()=>w(M,()=>{for(let r=0;r<2;r++){const x0=LEWO-.185,x1=LEWO+3*ODS+.175,y0=WYS[r]+.012;let a=[x0,y0+.02,SC+.012];for(let i=1;i<=14;i++){const u=i/14,b=[x0+(x1-x0)*u,y0+.02-.055*sin(PI*u),SC+.012];kij(...a,...b,.0032,0xcdb488,'lina',.0032);a=b}for(const x of [x0,x1]){daj('zelazo',new THREE.CylinderGeometry(.005,.004,.05,7).rotateX(PI/2),x,y0+.02,SC);daj('zelazo',new THREE.CylinderGeometry(.011,.011,.004,10).rotateX(PI/2),x,y0+.02,SC+.026)}}
    for(let i=0;i<ILE;i++){const [x,y]=miejsce(i);for(const e of [-1,1])daj('drewno',klocek(.013,.072,.009),x,y-.008,SC+.012+e*.009,0,e*.09,0,0xe0c090);daj('zelazo',klocek(.017,.007,.022),x,y+.004,SC+.012)}}));gr.parent.add(st);
  const T0=new THREE.PlaneGeometry(KW,KH,6,8);{const p=T0.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/KW,v=.5-p.getY(i)/KH;p.setZ(i,.010*v*v+.012*u*u*v)}T0.translate(0,-KH/2+.022,0);T0.computeVertexNormals()}
  for(let i=0;i<ILE;i++){const c=document.createElement('canvas');c.width=TW;c.height=TH;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(T0,new THREE.MeshStandardMaterial({map:t,roughness:.55,side:THREE.DoubleSide})),[x,y]=miejsce(i);m.position.set(x,y-.012,SC+.016);m.castShadow=m.receiveShadow=true;m.visible=false;gr.add(m);kartki.push({c,t,m,b:9,k:(((i*37)%11)/11-.5)*.10})}
  const obraz=async f=>{const o=new Image();o.src=f.img;await o.decode();const c=document.createElement('canvas');c.width=o.naturalWidth;c.height=o.naturalHeight;c.getContext('2d').drawImage(o,0,0);return c};
  async function namaluj(i){const q=kartki[i],f=G[i];if(!f){q.m.visible=false;return}try{const o=await obraz(f);if(G[i]!==f)return;const g=q.c.getContext('2d'),m=22,a=TW-2*m;g.fillStyle='#f6f1e4';g.fillRect(0,0,TW,TH);g.drawImage(o,m,m,a,a*.72);g.strokeStyle='rgba(60,45,30,.22)';g.lineWidth=2;g.strokeRect(m,m,a,a*.72);q.t.needsUpdate=true;q.m.visible=true}catch{q.m.visible=false}}
  for(let i=0;i<ILE;i++)namaluj(i);
  const dobre=f=>f&&typeof f.img==='string'&&f.img.startsWith('data:image/jpeg;base64,')&&f.img.length<90000&&Array.isArray(f.es)?{id:String(f.id).slice(0,20),img:f.img,dz:+f.dz||0,es:f.es.slice(0,5).map(q=>[String(q[0]).slice(0,60),String(q[1]).slice(0,80)])}:null;
  const wloz=f=>{moje=[f,...moje.filter(q=>q.id!==f.id)].slice(0,KIESZEN);trwale('odbitki',moje)},wyjmij=id=>{const n=moje.length;moje=moje.filter(q=>q.id!==id);if(moje.length!==n)trwale('odbitki',moje)};
  /* odbitka w dłoni: duży obraz, słowa, które na niej są, i przyciski */
  async function pokaz(f,tekst,guziki){let c;try{c=await obraz(f)}catch{return}const b=el('div','foto'),k=el('div','kadr'),p=el('div','podpis'),r=el('div','rzad');k.append(c);if(tekst)p.append(el('p','',tekst));const l=el('p','es');f.es.forEach(([es],i)=>{if(i)l.append(' · ');l.append(esB(es))});if(f.es.length)p.append(l);for(const [t,fn,wa] of guziki)r.append(gzik(t,fn,wa?'wazny':''));b.append(k,p,r);$('polaroid').replaceChildren(b);$('polaroid').hidden=false;karta().od=0}
  const schowaj=()=>{$('polaroid').hidden=true};
  function wybierz(i,n=0){if(!moje.length)return;const f=moje[n=(n+moje.length)%moje.length];pokaz(f,moje.length>1?`Foto ${n+1} de ${moje.length}`:'',[['Cuélgala',()=>{schowaj();DZ.stuk?.();zrob('galeria',{i,f})},1],...(moje.length>1?[['Otra foto',()=>wybierz(i,n+1)]]:[]),['Ahora no',schowaj]])}
  const patrz=i=>{const f=G[i];if(f)pokaz(f,f.imie?`La foto de ${f.imie}`:'',[['Déjala aquí',schowaj,1],['Quítala',()=>{schowaj();zrob('galeria',{i,z:1})}]])};
  for(const [es,pl,x,y,r,g] of [['la pinza','klamerka do bielizny',LEWO+ODS,WYS[0],.10],['la cuerda','sznurek, lina',LEWO+1.5*ODS,WYS[1],.12],['la fotografía','zdjęcie',LEWO+1.5*ODS,WYS[0]-.2,.34,()=>Object.keys(G).length>0]])cele.push({es,pl,p:sw(x,y,SC),r,q:sw(x,y,SC+.2),wn:'rosa',...(g?{gdy:g}:{})});
  return{
    /* świeże zdjęcie z aparatu: zostaje do schowania */
    nowe(c,l){const m=document.createElement('canvas');m.width=440;m.height=317;m.getContext('2d').drawImage(c,0,0,440,317);ost={m,l}},
    /* odbitka trafia do notesu, pod spinacz */
    /* nowe: słowa dotknięte na tym zdjęciu, one są pod nim pierwsze */schowajNowe(dz,nowe=[]){if(!ost)return[];const {m,l}=ost,nr=q=>{const i=nowe.indexOf(q.c.es);return i<0?99:i},f={id:Date.now().toString(36),img:m.toDataURL('image/jpeg',.74),dz,es:l.filter(q=>P.slowa[q.c.es]).sort((a,b)=>nr(a)-nr(b)).slice(0,5).map(q=>[q.c.es,q.c.pl])};ost=null;wloz(f);if(!P.galT){P.galT=1;setTimeout(()=>kartka('En casa de Rosa, junto al reloj, hay una cuerda con pinzas para tus fotos.',null,7000),900)}return f.es},
    /* odbitki w notesie, od najnowszej */moje:()=>moje,
    /* gospodarz */
    regula(kto,d){if(d.daj){for(const i in G)powiedz(kto,{gal:{i:+i,f:G[i]}});return}const i=d.i|0;if(i<0||i>=ILE)return;
      if(d.z){const f=G[i];if(!f)return;delete G[i];trwale('galeria',G);powiedz(kto,{gal:{wez:f}});return powiedz('*',{gal:{i,f:null}})}
      const f=dobre(d.f);if(!f||G[i])return;f.imie=imie(kto);G[i]=f;trwale('galeria',G);powiedz('*',{gal:{i,f}})},
    wiesc(d){if(d.wez)return wloz(d.wez);const i=d.i|0;if(i<0||i>=ILE)return;if(d.f){G[i]=d.f;wyjmij(d.f.id);kartki[i].b=0}else delete G[i];namaluj(i)},
    oferty(daje,patrzy,of,wn){if(wn!=='rosa'||zamek())return;for(let i=0;i<ILE;i++){const [x,y]=miejsce(i),f=G[i],p=sw(x,y-(f?.14:.03),SC);if(f)daje(patrzy(p.x,p.y,p.z,3,.14),()=>of('la fotografía','zdjęcie','Mírala',()=>{poznaj('la fotografía','zdjęcie',null,true);patrz(i)}));else if(moje.length)daje(patrzy(p.x,p.y,p.z,2.7,.14),()=>of('la pinza','klamerka do bielizny','Cuelga una foto',()=>{poznaj('la pinza','klamerka do bielizny',null,true);wybierz(i)}))}},
    tyk(dt,t){const g=gosc()?1:0;if(g!==bylGosc){bylGosc=g;G=g?{}:trwale('galeria')||{};for(let i=0;i<ILE;i++)namaluj(i);if(g)zrob('galeria',{daj:1})}
      gr.visible=st.visible=!ja.jask&&hypot(ja.x-C.x,ja.z-C.z)<26;if(!gr.visible)return;for(const q of kartki){if(!q.m.visible)continue;q.b=min(9,q.b+dt);q.m.rotation.z=q.k+.32*exp(-q.b*1.5)*cos(q.b*6.2);q.m.rotation.x=-.02+.05*exp(-q.b*1.2)*sin(q.b*5)}},
    stan:()=>({G:Object.keys(G),moje:moje.length})}}
