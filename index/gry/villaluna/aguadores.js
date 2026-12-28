/* Dom nosiwodów (los Aguadores): jedyny pusty dom na górze, do którego się wchodzi. Jest zamknięty na klucz, klucz ma Rosa (monte-recuerdos.js, m41).
   Zanim się go dostanie, przez dziurkę od klucza widać dzbany z namalowaną ośnieżoną górą. Drzwi są wspólne: S.rui.agu – 1 otwarte, 2 zamknięte,
   ale już nie na klucz. Klucz ma każda osoba grająca osobno. Fakty: dane-wyspy.md. */
import * as X from './silnik.js';import * as W from './swiat.js';
import {glaz} from './cuesta.js';import {wytnij} from './ruinas.js';import {przebij,skrzydloD} from './izby.js';
import {na,odc,stopien,fund} from './monte.js';import {MONTE} from './monte-recuerdos.js';
const {THREE,V,rng,w,tu,macierz,daj,grupa,klocek,decha,walec,toczony,scena,cele,przeszkody}=X,{sin,cos,PI,abs,min,max,hypot,exp}=Math;
const T=.26,SZ=5.8,GL=4.8,F=GL/2,A=SZ/2-T,B=F-T,DX=1.2,DRZ=1.18,HD=2.05,PR=.16,H1=2.9,WY=3,Y=4.52,OKT=1.45,D={kat:0};
const kul=(q,a=1,b=1,c=1,n=12)=>new THREE.SphereGeometry(q,n,max(6,n*.7|0)).scale(a,b,c);
/* ---------- dzban ---------- */
const PROF=[[0,0],[.070,0],[.082,.012],[.128,.100],[.140,.175],[.132,.235],[.098,.300],[.055,.345],[.050,.375],[.064,.405],[.056,.408],[.044,.375],[.046,.340]],
  promien=y=>{for(let i=2;i<PROF.length-1;i++){const [a,b]=PROF[i],[c,d]=PROF[i+1];if(y<=d)return a+(c-a)*max(0,(y-b)/(d-b))}return .05};
/* łata farby na brzuchu dzbana: gora(q) i dol(q) dla q od -1 do 1, sz: pół szerokości */
const farba=(sz,dol,gora,kol,gr=.0022,n=14)=>{const p=[],u=[],id=[],M=4;for(let i=0;i<=n;i++){const q=i/n*2-1,a=dol(q),b=max(a,gora(q));for(let j=0;j<=M;j++){const y=a+(b-a)*j/M,R=promien(y)+gr,k=q*sz/.14;p.push(sin(k)*R,y,cos(k)*R);u.push(q,y)}}
  for(let i=0;i<n;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;id.push(a,b,b+1,a,b+1,a+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(id);g.computeVertexNormals();daj('gladki',g.toNonIndexed(),0,0,0,0,0,0,kol)};
function dzban(r,s=1,rysa){const c=new THREE.Color(0xc08458).multiplyScalar(.90+r()*.18);w(macierz(0,0,0,0,0,0,s),()=>{daj('gladki',new THREE.LatheGeometry(PROF.map(([a,b])=>new THREE.Vector2(a,b)),24),0,0,0,0,0,0,c);
    for(const e of [-1,1])daj('gladki',new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(e*.054,.362,0),V(e*.112,.375,0),V(e*.150,.325,0),V(e*.128,.255,0)]),10,.0125,7),0,0,0,0,0,0,c);
    /* góra malowana z ręki: granatowy szczyt, niższy za nim i śnieg z postrzępionym brzegiem */const h=.225+r()*.02,p=(r()-.5)*.16,f=r()*6,B0=.088,sz=(q,g)=>B0+(g-B0)*(1-Math.pow(abs(q-p)/(1+abs(p)),1.15));
    farba(.092,()=>B0-.004,q=>min(.205,sz(q-.42,.205)),0x7f94a6,.0016);farba(.098,()=>B0-.006,q=>sz(q,h),0x48657e,.0026);farba(.098,q=>min(sz(q,h),h-.045-.016*sin(q*17+f)-.008*sin(q*31)),q=>sz(q,h),0xfbfaf4,.0036);
    if(rysa){let a=.05,y=.40;for(let i=0;i<9;i++){const b=a+(r()-.42)*.16*(i%2?1:-1),y2=y-.038,R=promien(min(y,.34))+.002,R2=promien(min(y2,.34))+.002,P=V(sin(PI+a)*R,y,cos(PI+a)*R),Q=V(sin(PI+b)*R2,y2,cos(PI+b)*R2);daj('gladki',new THREE.TubeGeometry(new THREE.LineCurve3(P,Q),1,.0032,5),0,0,0,0,0,0,0x2c1a10);a=b;y=y2}}})}
/* ---------- dom ---------- */
export function aguadores(Bz){const [x,z,k]=MONTE.agua,r=rng(1886);w(macierz(0,0,0),()=>w(macierz(x,0,z,k),()=>wytnij(0,.4,3.3,3.4)));
  const n0=X.OKNA.length,m0=X.OKIENNICE.length,mur=(a,b,c,u,y0,v)=>daj('tynk',klocek(a,b,c),u,y0+b/2,v,0,0,0,0xf3ead6);
  X.dom(0,0,{...Bz,kwiaty:0,X:x,Y,Z:z,RY:k,sz:SZ,wy:WY,gl:GL,dx:DX,okna:[[-1.26,1.72]],kol:0xf3ead6,pas:0xd9cba9,okien:0x8a7a5e,drzwi:0x6b5138,pusty:1,szyba:'szyba_aguadores',
    /* prawdziwe ściany z otworami, tak jak w izby.js */izba:()=>{D.m=tu().clone();for(const [L,v,otw] of [[SZ,F-T/2,[[DX,DRZ,0,HD],[-1.26,.95,1.045,2.395]]],[SZ,-F+T/2,[-1,1].map(e=>[e*OKT,.95,1.175,2.525])]])przebij(L,0,H1,otw,(s,l,d,h)=>mur(l,h-d,T,s,d,v));for(const e of [-1,1])mur(T,H1,GL-2*T,e*(SZ/2-T/2),0,0);mur(SZ,WY-H1,GL,0,H1,0);
      for(const e of [-1,1]){daj('tynk',klocek(.06,.75,GL+.06),e*SZ/2,.375,0,0,0,0,0xd9cba9)}daj('tynk',klocek(SZ+.06,.75,.06),0,.375,-F,0,0,0,0xd9cba9);for(const [a,b] of [[-SZ/2-.03,DX-.6],[DX+.6,SZ/2+.03]])daj('tynk',klocek(b-a,.75,.06),(a+b)/2,.375,F,0,0,0,0xd9cba9);
      daj('tynk',klocek(DRZ,.05,T+.02),DX,PR-.03,F-T/2,0,0,0,0xd8c8a8);daj('tynk',klocek(2*A,.08,2*B),0,PR-.07,0,0,0,0,0x8a5a40);
      W.podloga(0,PR,0,2*A+.2,2*B+.2);W.podloga(DX,PR,F+.11,1.5,.94);const c=F-T/2,e=SZ/2-T/2,s=(...a)=>Object.assign(W.sciana(...a,.24),{yy:Y+1,yr:1.6});s(-e,-c,e,-c);s(-e,-c,-e,c);s(e,-c,e,c);s(-e,c,DX-.79,c);s(DX+.79,c,e,c);D.zam=Object.assign(W.sciana(DX-.79,c,DX+.79,c,.16),{yy:Y+.8,yr:1.4})}});
  /* okna rysuje ten plik, bo nikt ich tu nie otwiera */X.OKNA.length=n0;X.OKIENNICE.length=m0;
  X.WYCIETE.push({m:D.m.clone().invert().elements,a:SZ/2+.1,b:F+.1});
  D.skrz=skrzydloD(0x6b5138);const p=D.p=(u,y,v)=>V(u,y,v).applyMatrix4(D.m);D.skrz.position.copy(p(DX-.583,0,F-.05));D.skrz.rotation.y=k;
  /* blaszka z dziurką od klucza */D.skrz.add(grupa(()=>{daj('zelazo',klocek(.075,.20,.012),1.05,.90,.032);daj('kolor',walec(.012,.012,.004,14).rotateX(PI/2),1.05,.925,.040,0,0,0,0x080605);daj('kolor',klocek(.011,.040,.004),1.05,.900,.040,0,0,0,0x080605)}));scena.add(D.skrz);
  na(x,Y,z,k,()=>{na(0,0,.42,0,()=>fund({sz:SZ+.5,gl:GL+1.0},1.5));
    /* podest z płyt przed domem i trzy stopnie */for(let i=0;i<6;i++)for(let j=0;j<2;j++){const u=-2.55+i*1.02;daj('gladki',glaz(.99+r()*.03,.09,.43,.03),u,-.03,F+.20+j*.45,(r()-.5)*.03,0,0,odc(0xc9bda0,.14))}W.podloga(0,.01,F+.42,SZ+.4,.95);
    stopien(DX,F+1.16,-.20,1.7,.42);stopien(DX,F+1.54,-.40,1.8,.42);stopien(DX+.05,F+1.92,-.58,1.7,.40);
    /* zabite okno: dwie deski, każda pod innym kątem */for(const [q,o] of [[-.24,.16],[.20,-.10]])w(macierz(-1.26,1.72+q,F+.16,0,0,o),()=>{daj('drewno',decha(1.38,.030,.16),0,0,0,0,PI/2,0,0x9a8264);for(const e of [-1,1])daj('zelazo',kul(.013),e*.60,0,.020)});daj('drewno',klocek(.95,1.35,.03),-1.26,1.72,F-.06,0,0,0,0x6f6048);
    /* okna z tyłu */na(0,0,0,PI,()=>{for(const e of [-1,1])na(e*OKT,1.85,F,0,()=>{daj('szklo',new THREE.PlaneGeometry(.95,1.35),0,0,.0);for(const [u,a,q,b] of [[0,.05,0,1.35],[-.445,.05,0,1.35],[.445,.05,0,1.35],[0,.95,.23,.045],[0,.95,-.645,.05],[0,.95,.645,.05]])daj('drewno',klocek(a,b,.05),u,q,.01,0,0,0,0x7a6a50);
      for(const q of [-1,1])w(macierz(q*.645,0,.10,q*.12),()=>{daj('gladki',klocek(.515,1.39,.045,1.4),q*.2375,0,0,0,0,0,0x8a7a5e);for(let i=0;i<9;i++)daj('gladki',klocek(.40,.035,.03),q*.2375,-.515+i*.131,.03,0,.5,0,0x8a7a5e)})})});
    /* pęknięty dzban na progu, obrazkiem do ściany */na(.02,.02,F+.40,PI,()=>dzban(r,1.12,1));const q=V(.02,0,F+.40).applyMatrix4(tu());przeszkody.push({x:q.x,z:q.z,r:.17,y:Y})});
  const sl=(es,pl,u,y,v,g,o={})=>{const q=p(u,y,v);cele.push({es,pl,p:q,r:g,q:q.clone(),dal:14,...o})};sl('el cántaro','dzban na wodę',.02,.25,F+.40,.24);sl('la cerradura','zamek w drzwiach',DX+.467,.92,F,.10,{dal:5});
  W.wnetrza.push({id:'aguadores',x,z,m:D.m.clone().invert(),a:A+.12,b:B+.12,y0:Y+PR,y1:Y+H1,dach:true,okna:[[-OKT,-F,0,1],[OKT,-F,0,1]],yo:0});
  srodek(r,(...a)=>sl(...a.slice(0,6),{wn:'aguadores',dal:6}))}
function srodek(r,sl){D.gr=grupa(()=>w(D.m.clone().multiply(macierz(0,PR,0)),()=>{const Dr=0x7a5a3c;
  for(let i=0;i<15;i++)for(let j=0;j<12;j++)daj('gladki',klocek(2*A/15-.014,.03,2*B/12-.014),-A+(i+.5)*2*A/15,-.014-r()*.004,-B+(j+.5)*2*B/12,0,(r()-.5)*.012,(r()-.5)*.012,odc(0xb8734e,.22));
  for(let i=0;i<5;i++)daj('drewno',klocek(.14,.16,2*B),-A+.5+i*(2*A-1)/4,H1-PR-.08,0,0,0,0,0x7a5a3c);
  /* la cantarera: dwie półki z wyciętymi miejscami, po sześć dzbanów na każdej */
  na(-.12,0,-B+.24,0,()=>{for(const u of [-1.02,1.02])for(const v of [-.16,.16])daj('drewno',klocek(.07,1.42,.07),u,.71,v,0,0,0,Dr);for(const y of [.42,1.12]){for(const v of [-.165,.165])daj('drewno',decha(2.16,.045,.09),0,y,v,0,0,0,odc(Dr,.12));for(let i=0;i<7;i++)daj('drewno',klocek(.045,.045,.36),-1.02+i*.34,y-.012,0,0,0,0,odc(Dr,.12));daj('drewno',decha(2.10,.025,.30),0,y-.05,0,0,0,0,odc(0x6a4c32,.1));for(let i=0;i<6;i++)na(-.85+i*.34,y-.035,.005,(r()-.5)*.22,()=>dzban(r,1.02))}for(const u of [-.75,.75])przeszkodaW(u,0,.24);przeszkodaW(0,0,.24)});
  sl('el cántaro','dzban na wodę',.35,PR+.62,-B+.3,.42);sl('la montaña','góra',-.45,PR+1.30,-B+.42,.30);sl('la nieve','śnieg',.75,PR+1.36,-B+.42,.16);sl('la cantarera','stojak na dzbany',-.12,PR+.98,-B+.4,.18);
  /* las aguaderas: plecione kosze, które osioł nosił po bokach */
  na(-A+.44,0,.55,PI/2,()=>{const es=(u,v)=>na(u,0,v,0,()=>{for(let i=0;i<7;i++)daj('lina',new THREE.TorusGeometry(.152+.010*sin(i*.9),.021,6,20).rotateX(PI/2),0,.03+i*.050,0,i,0,0,odc(0xc2a268,.14))});for(const u of [-.56,.56])for(const v of [-.17,.17])es(u,v);
    for(const y of [.34])for(const v of [-.10,.10])daj('lina',new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-.42,y,v*2),V(-.20,y+.13,v),V(0,y+.17,v),V(.20,y+.13,v),V(.42,y,v*2)]),16,.034,7).scale(1,1,1),0,0,0,0,0,0,odc(0xb8965a,.1));przeszkodaW(-.5,0,.30);przeszkodaW(.5,0,.30)});sl('las aguaderas','kosze na dzbany, które nosił osioł',-A+.46,PR+.32,.55,.42);
  /* stołek, lejek i słomkowy kapelusz na kołkach */
  na(A-.42,0,-.95,.4,()=>{for(const [u,v] of [[-.13,-.13],[.13,-.13],[-.13,.13],[.13,.13]])daj('drewno',walec(.016,.020,.42,8),u,.21,v,0,v*.5,-u*.5,odc(Dr,.1));daj('drewno',walec(.20,.20,.035,20),0,.43,0,0,0,0,0x9a7850);przeszkodaW(0,0,.20)});sl('el taburete','stołek',A-.42,PR+.36,-.95,.24);
  na(A-.012,1.62,.25,-PI/2,()=>{daj('drewno',klocek(1.0,.10,.024),0,0,.012,0,0,0,Dr);for(const u of [-.32,0,.32])daj('drewno',walec(.013,.013,.10,8).rotateX(PI/2),u,0,.06,0,.2,0,0x5a4028);
    na(-.32,-.05,.075,0,()=>daj('metal',toczony([[.010,-.30],[.014,-.29],[.018,-.17],[.095,-.05],[.098,-.04],[.090,-.05]],18),0,0,0,0,0,0,0x8d9298));
    na(.32,-.10,.07,0,()=>{daj('lina',toczony([[0,.11],[.05,.105],[.082,.075],[.092,.010],[.205,-.012],[.208,-.004],[.094,.022]],24).rotateX(PI/2-.10),0,0,0,0,0,0,0xd9bd7c);daj('kolor',new THREE.TorusGeometry(.091,.009,6,22),0,0,.018,0,-.10,0,0x4a3a2c)})});sl('el embudo','lejek',A-.1,PR+1.40,-.07,.14);sl('el sombrero de paja','kapelusz słomkowy',A-.1,PR+1.52,.57,.20);
  sl('la viga','belka',0,H1-.12,.4,.2);sl('el suelo','podłoga',.2,PR,.3,.4)}));D.gr.visible=false;scena.add(D.gr)}
const przeszkodaW=(u,v,g)=>{const q=V(u,0,v).applyMatrix4(tu());przeszkody.push({x:q.x,z:q.z,r:g,y:Y+PR})};

/* ---------- co tu można zrobić ---------- */
export function stworzAguadores({ja,S,klucz,zrob,poznaj,mysl,DZ,wieza}){const st=()=>S().rui?.agu||0,blisko=()=>hypot(ja.x-MONTE.agua[0],ja.z-MONTE.agua[1]);let kd=0;
  const lok=()=>V(ja.x,0,ja.z).applyMatrix4(D.m.clone().invert());
  return{
    tyk(dt){if(!D.gr)return;const o=blisko(),c=st()===1?1:0;if(kd!==c){kd=c;if(o<14)DZ.skrzyp?.(.30)}if(D.kat!==c){const v=dt*(c?1.7:2.4);D.kat=abs(c-D.kat)<v?c:D.kat+Math.sign(c-D.kat)*v;D.skrz.rotation.y=MONTE.agua[2]+1.72*(1-(1-D.kat)**2);D.zam.yr=D.kat>.55?-1:1.4}D.gr.visible=!ja.jask&&(ja.lor===2||o<13||D.kat>.01&&o<34)},
    oferty(daje,patrzy,of){if(!D.gr||blisko()>7)return;const s=st(),q=lok(),wS=abs(q.x)<A+.1&&abs(q.z)<B+.1&&abs(ja.y-Y)<1,p=D.p;
      if(s===1){const e=p(DX-.45,1.15,F-.62);daje(patrzy(e.x,e.y,e.z,2.6,.42,[.3,.7,.5]),()=>of('la puerta','drzwi','Cierra la puerta',()=>{DZ.klamka?.();zrob('rui',{c:'agu',v:2})}))}
      else{const e=p(DX,1.25,F);daje(patrzy(e.x,e.y,e.z,2.6,.42,[.45,.7,.35]),()=>of('la puerta','drzwi',s===2||wS?'Abre la puerta':klucz()?'Abre con la llave':'Abre la puerta',()=>{if(s===2||wS){DZ.klamka?.();return zrob('rui',{c:'agu',v:1})}if(!klucz()){DZ.klamka?.();return mysl('cerrada')}DZ.klucz?.();mysl('abre');setTimeout(()=>zrob('rui',{c:'agu',v:1}),800)}));
        if(!wS){const z=p(DX+.467,.92,F);daje(patrzy(z.x,z.y,z.z,2.3,.34,[.10,.14,.12])*1.06,()=>of('el ojo de la cerradura','dziurka od klucza','Mira por el ojo de la cerradura',()=>{poznaj('el ojo de la cerradura','dziurka od klucza',null,true);const c=p(DX+.467,1.02,F-.16),d=p(-.05,1.0,-B+.3);wieza.dziurka({x:c.x,y:c.y,z:c.z,k:Math.atan2(d.x-c.x,d.z-c.z),g:-.02});mysl('ojo')}))}}
      if(!wS){const z=p(.02,.25,F+.40);daje(patrzy(z.x,z.y,z.z,2.4,.42,[.2,.28,.2])*1.02,()=>of('el cántaro','dzban na wodę','Mira el cántaro',()=>{poznaj('el cántaro','dzban na wodę',null,true);mysl('roto')}));return}
      for(const [es,pl,cz,co,u,y,v,r_] of [['el cántaro','dzban na wodę','Cuenta los cántaros','doce',-.12,1.05,-B+.3,[1.0,.55,.3]],['las aguaderas','kosze na dzbany, które nosił osioł','Mira las aguaderas','aguaderas',-A+.46,.45,.55,[.35,.3,.7]],['el embudo','lejek','Mira por el embudo','embudo',A-.1,1.56,-.07,[.18,.22,.18]],['el sombrero de paja','kapelusz słomkowy','Mira el sombrero','sombrero',A-.1,1.68,.57,[.2,.22,.22]]]){const z=p(u,y,v);daje(patrzy(z.x,z.y,z.z,2.7,.42,r_)*1.01,()=>of(es,pl,cz,()=>{poznaj(es,pl,null,true);mysl(co)}))}},
    regula(d){const v=+d.v;return v===1||v===2?v:0},stan:()=>({s:st(),kat:D.kat,wid:D.gr?.visible,D})}}
