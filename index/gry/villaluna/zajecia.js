/* Zajęcia mieszkańców: co kto robi, kiedy jest u siebie. Każde ma swoje miejsce, rzecz w łapach i ruch, więc da się je
   sfotografować. Kropka na odbitce zapisuje wtedy czasownik i zdanie o tym, co ta osoba właśnie robi. */
import * as X from './silnik.js';
import {MIEJSCE} from './obejscia.js';
const {THREE,V,w,macierz,daj,grupa,klocek,walec,toczony,cele,MORZE}=X,PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,max=Math.max,min=Math.min;
const kul=(q,a=1,b=1,c=1,n=12)=>new THREE.SphereGeometry(q,n,max(6,n*.7|0)).scale(a,b,c),pier=(R,g,n=22,l=PI*2)=>new THREE.TorusGeometry(R,g,6,n,l);
const kij=(x1,y1,z1,x2,y2,z2,g,k,m='drewno',g2=g)=>{const a=V(x1,y1,z1),b=V(x2,y2,z2),d=b.clone().sub(a),l=walec(g2,g,d.length(),7);l.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));daj(m,l,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,0,0,0,k)};
/* drąg: stoi dolnym końcem w b, a biegnie w stronę t */
const _b=V(),_t=V(),_g=V(0,1,0),drag=(q,b,t)=>{_b.set(...b);q.quaternion.setFromUnitVectors(_g,_t.set(...t).sub(_b).normalize());q.position.copy(_b)};
/* co chwilę: wolno w górę, szybko w dół (stempel, młotek) */
const raz=(t,o)=>{const f=t/o%1;return f<.62?Math.pow(f/.62,.7):f<.72?1-(f-.62)/.1:0};
/* v – czasownik; zd – zdanie do zdjęcia; m – miejsce; rz – rzeczy (nazwa → budowa); r(t,u) – ruch: łapy l i p, pochylenie, skok, obrót, przysiad.
   u: części rzeczy, u.h – wzrost, u.dlon(1 – lewa, 2 – prawa, kąt), czyli gdzie jest wtedy dłoń, i u.chwyt(1|2, x, y, z, rzecz):
   dłoń trzyma się tego punktu (w układzie rzeczy, jeśli podana), a łokieć zgina się sam. Kropka zdjęcia leży w punkcie k. */
/* pranie na pochyłym kamieniu: ręce suną tam i z powrotem po mokrej szmatce, w pianie */
const pranie=k=>({szmata(){daj('kolor',kul(.12,1.5,.34,1.05,16),0,0,0,0,.30,0,k);daj('kolor',kul(.07,1.6,.4,1.2,12),.08,.022,.05,.4,.30,0,k);for(let i=0;i<11;i++)daj('kolor',kul(.012+.008*(i%3),1,.8,1,8),sin(i*2.4)*.13,.035+.01*(i%2),cos(i*2.4)*.09,0,0,0,0xfafcfc)}});
const trze=(v,d=0)=>(t,u)=>{const s=sin(t*v),o=max(0,sin(t*.33)-.86)*4;u.szmata.position.set(.02*sin(t*.9),.705-d-.022*s+.12*o,.50+.075*s-.03*o);u.szmata.scale.set(1-.06*s,1,1+.10*s);u.chwyt(1,.085,.035,-.02,u.szmata);u.chwyt(2,-.085,.035,-.02,u.szmata);return{l:-1.0,p:-1.0,poch:.20+.05*s,obr:.05*sin(t*.5)}};
/* plewienie: przysiad, chwyt przy samej ziemi, szarpnięcie i chwast ląduje z boku */
const chwast=()=>({ziele(){for(let i=0;i<7;i++)kij(0,0,0,sin(i*.9)*.05,.10+.03*(i%3),cos(i*.9)*.05,.0045,i%2?0x6f9a3a:0x86a84a,'kolor',.002);for(let i=0;i<5;i++)kij(0,0,0,sin(i*1.3)*.025,-.06-.01*(i%2),cos(i*1.3)*.025,.0022,0xc8b48a,'kolor',.001);daj('kolor',kul(.018,1.1,.8,1,7),0,-.012,0,0,0,0,0x5a3c26)}});
const plewi=(t,u)=>{const c=t/3.1%1,a=c<.35?0:c<.46?(c-.35)/.11:1,b=c<.52?0:c<.72?(c-.52)/.20:1,d=c<.80?0:(c-.80)/.20,sz=.012*sin(t*21)*(c<.35?1:0),x=.03-.34*b*(1-d),y=.13+.30*a*(1-d)*(1-.55*b),z=.55-.07*a*(1-d)-.10*b*(1-d);u.ziele.position.set(x+sz,y-(c>.72?(c-.72)*1.2:0),z);u.ziele.visible=c<.84;u.ziele.rotation.z=.9*b;u.chwyt(2,x+sz,y+.045,z-.03);u.chwyt(1,.17,.24,.40);return{l:-1.2,p:-1.3,poch:.30-.10*a*(1-d),kuca:.20,obr:-.14*b*(1-d)}};
const motyka=()=>({azada(){kij(0,0,0,0,.98,0,.015,0xb98a5a);daj('zelazo',klocek(.13,.010,.14),0,.005,.06,0,.35,0)}});
const kopie=(t,u)=>{const f=t/1.5%1,h=f<.55?Math.sin(f/.55*1.57):f<.68?1-Math.pow((f-.55)/.13,2):0;drag(u.azada,[0,.03+.42*h,.62+.02*h-(f>.68?(f-.68)*.18:0)],[.05,.80+.24*h,.16]);u.chwyt(1,0,.50,0,u.azada);u.chwyt(2,0,.80,0,u.azada);return{l:-1.2,p:-1.2,poch:.20-.18*h}};
/* karmienie kur: miska pod lewym łokciem, prawa dłoń bierze garść i sypie łukiem przed siebie */
const karmi=k=>({miska(){daj('gladki',toczony([[0,0],[.075,0],[.135,.085],[.142,.085],[.140,.094],[.125,.088],[.070,.012],[0,.012]],22),0,0,0,0,0,0,k);daj('kolor',kul(.118,1,.22,1,14),0,.070,0,0,0,0,0xe4b444)},ziarna:null});
const sypie=(t,u)=>{const c=t/2.6%1,z=c<.40?c/.40:1,r=c<.40?0:c<.58?(c-.40)/.18:1-(c-.58)/.42,s=r*r*(3-2*r);u.miska.position.set(.13,.60,.34);u.miska.rotation.z=.08;u.chwyt(1,.02,-.012,.03,u.miska);u.chwyt(2,.10-.36*s,.70+.10*s+(c<.40?.03*sin(z*9):0),.36+.24*s);
  u.ziarna.children.forEach((q,i)=>{const f=(c-.47-i%6*.012)/.40;q.visible=f>0&&f<1;if(q.visible){const a=(i*7%18/18-.5)*1.1,n=sin(i*5.1);q.position.set(-.24+.02*n+sin(a)*f*.9,.80+.03*sin(i*3.7)+(.35+.16*n)*f-1.15*f*f,.62+.03*sin(i*2.3)+cos(a)*f*(.6+.4*(i%5)/5))}});return{l:-1.1,p:-1.2-.3*s,poch:.05+.06*s,obr:.22-.40*s}};
export const ZAJECIA={
 rosa:[
  {m:'rosa1',v:['regar','podlewać'],zd:['Tía Rosa está regando las rosas.','Ciocia Rosa podlewa róże.'],k:[-.25,.62,.6],
   rz:{kon(){daj('gladki',toczony([[0,0],[.10,0],[.105,.17],[.085,.19],[0,.19]],20),0,-.19,0,0,0,0,0x3f7a5a);kij(0,-.15,.09,0,.05,.33,.014,0x3f7a5a,'gladki',.011);daj('metal',walec(.045,.018,.045,14).rotateX(.9),0,.066,.35);const t=pier(.085,.011,18,PI);daj('gladki',t,0,.0,0,PI/2,0,0,0x3f7a5a)},krople:null},
   r(t,u){const p=.30+.12*sin(t*1.1);u.kon.position.set(-.19,.56+.02*sin(t*1.1),.36);u.kon.rotation.x=p;u.chwyt(2,0,.082,-.012,u.kon);u.krople.position.copy(u.kon.position);u.krople.children.forEach((k,i)=>{const f=(t*1.7+i*.137)%1,b=(i%4-1.5)*.03;k.position.set(b*(1+f*2),.02+.03-f*f*.62,.36+f*.16+(i%3)*.02)});return{l:-.12,p:-1.2,poch:.05,obr:.10*sin(t*.5)}}},
  {m:'rosa2',v:['tender','rozwieszać (pranie)'],zd:['Tía Rosa está tendiendo la ropa.','Ciocia Rosa rozwiesza pranie.'],k:[0,.80,.49],
   rz:{plotno(){const g=new THREE.PlaneGeometry(.62,.52,10,8),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,sin(p.getX(i)*13)*.018*(1-(p.getY(i)+.26)/.52+.2));g.computeVertexNormals();const d=g.clone(),x=d.index.array;for(let i=0;i<x.length;i+=3){const e=x[i];x[i]=x[i+1];x[i+1]=e}d.computeVertexNormals();for(const q of [g,d])daj('kolor',q,0,-.26,0,0,0,0,0x7fb0d0)}},
   r(t,u){const a=-2.35;u.plotno.position.set(0,.92+.03*sin(t*1.6),.47);u.plotno.rotation.x=.06*sin(t*2.1);u.chwyt(1,.26,0,-.01,u.plotno);u.chwyt(2,-.26,0,-.01,u.plotno);return{l:a,p:a,poch:-.04}}},
  {m:'pral1',v:['frotar','trzeć, szorować'],zd:['Tía Rosa está frotando la ropa en el lavadero.','Ciocia Rosa szoruje ubrania w pralni.'],k:[0,.45,.50],rz:pranie(0x7fb0d0),r:trze(3.6,.25)},
  {m:'huerto_rosa',v:['arrancar','wyrywać'],zd:['Tía Rosa está arrancando las malas hierbas.','Ciocia Rosa wyrywa chwasty.'],k:[.04,.20,.52],rz:chwast(),r:plewi},
  {m:'kur_rosa',v:['alimentar','karmić'],zd:['Tía Rosa está alimentando a las gallinas.','Ciocia Rosa karmi kury.'],k:[.10,.66,.40],rz:karmi(0xf4f0e6),r:sypie}],
 paco:[
  {m:'paco',v:['amasar','ugniatać (ciasto)'],zd:['Paco está amasando el pan.','Paco ugniata ciasto na chleb.'],k:[0,.60,.44],
   rz:{ciasto(){daj('kolor',kul(.135,1.25,.52,1,18),0,.05,0,0,0,0,0xf2e2b8);daj('kolor',kul(.07,1.2,.5,1),.09,.075,.03,0,0,0,0xf5e8c6)}},
   r(t,u){const s=sin(t*3.4),q=sin(t*3.4+.6);u.ciasto.position.set(0,.545,.44+.02*s);u.ciasto.scale.set(1+.10*s,1-.20*s,1+.13*s);u.chwyt(1,.075,.655-.025*s,.42+.045*s);u.chwyt(2,-.075,.655-.025*q,.42+.045*q);return{l:-1,p:-1,poch:.05+.07*s}}},
  {m:'paco',v:['oler','wąchać'],zd:['Paco está oliendo el pan recién hecho.','Paco wącha świeżo upieczony chleb.'],k:[0,.62,.46],rz:{bulka(){daj('kolor',kul(.10,1.55,.72,.95),0,0,0,0,0,0,0xc98a3e);for(let i=-1;i<2;i++)daj('kolor',kul(.030,.25,.3,1.8,8),i*.062,.062,0,0,.35,0,0xf0d09a)}},
   r(t,u){const s=.5+.5*sin(t*1.1);u.bulka.position.set(0,.50+.13*s,.42-.02*s);u.bulka.rotation.x=-.35*s;u.chwyt(1,.145,-.02,0,u.bulka);u.chwyt(2,-.145,-.02,0,u.bulka);return{l:-1,p:-1,poch:.02+.12*s}}},
  {m:'huerto_paco',v:['arrancar','wyrywać'],zd:['Paco está arrancando cebollas en su huerto.','Paco wyrywa cebule w swoim ogródku.'],k:[.04,.20,.52],rz:chwast(),r:plewi}],
 maria:[
  {m:'maria1',v:['batir','ubijać'],zd:['María está batiendo la mantequilla.','María ubija masło.'],k:[0,.80,.44],
   rz:{ubijak(){daj('drewno',walec(.017,.017,.72,9),0,0,0,0,0,0,0xc9a26a);daj('drewno',kul(.030),0,.37,0,0,0,0,0xb98a5a)}},
   r(t,u){const s=sin(t*4.6);u.ubijak.position.set(0,.50+.06*s,.42);u.chwyt(1,.035,.30,-.02,u.ubijak);u.chwyt(2,-.035,.20,-.02,u.ubijak);return{l:-1.3,p:-1.3,poch:.05-.04*s}}},
  {m:'maria2',v:['barrer','zamiatać'],zd:['María está barriendo delante de la lechería.','María zamiata przed mleczarnią.'],k:[-.04,.20,.60],
   rz:{miotla(){kij(0,0,0,0,.86,0,.015,0xc9a26a);daj('kolor',toczony([[.03,.17],[.045,.14],[.11,-.12],[0,-.12]],14).scale(1.25,1,.55),0,-.02,0,0,0,0,0xd8b45a);for(const y of [.05,.10])daj('kolor',pier(.062,.006,18).rotateX(PI/2).scale(1.25,1,.6),0,y,0,0,0,0,0xb5483a)}},
   r(t,u){const s=sin(t*2.5);drag(u.miotla,[-.04+.27*s,.14,.60-.05*abs(s)],[.06-.05*s,.80,.33]);u.chwyt(1,0,.70,0,u.miotla);u.chwyt(2,0,.43,0,u.miotla);return{l:-1.05,p:-1.25,obr:.20*s,kol:-.02*s,poch:.07}}},
  {m:'pral2',v:['lavar','prać, myć'],zd:['María está lavando la ropa en el lavadero.','María pierze ubrania w pralni.'],k:[0,.70,.50],rz:pranie(0xe8dcc8),r:trze(3.1)},
  {m:'huerto_maria',v:['cavar','kopać, spulchniać ziemię'],zd:['María está cavando el huerto con la azada.','María spulchnia ogród motyką.'],k:[0,.45,.60],rz:motyka(),r:kopie},
  {m:'kur_maria',v:['alimentar','karmić'],zd:['María está alimentando a las gallinas.','María karmi kury.'],k:[.10,.66,.40],rz:karmi(0x5a86a8),r:sypie}],
 ines:[
  {m:'ines1',v:['sellar','stemplować'],zd:['Inés está sellando las cartas.','Inés stempluje listy.'],k:[-.05,.58,.46],
   rz:{stempel(){daj('drewno',walec(.026,.018,.09,12),0,.075,0,0,0,0,0x8a4a2a);daj('drewno',kul(.03),0,.13,0,0,0,0,0x8a4a2a);daj('metal',walec(.034,.034,.03,14),0,.018,0)}},
   r(t,u){const s=raz(t,1.35);u.stempel.position.set(-.05,.488+.22*s,.46-.05*s);u.stempel.rotation.x=-.5*s;u.chwyt(2,0,.125,-.01,u.stempel);u.chwyt(1,.13,.52,.38);return{l:-1.1,p:-1.2,poch:.08-.05*s}}},
  {m:'ines2',v:['echar','wrzucać'],zd:['Inés está echando una carta al buzón.','Inés wrzuca list do skrzynki.'],k:[-.12,.93,.55],
   rz:{list(){daj('kolor',klocek(.19,.004,.12),0,0,0,0,0,0,0xf3ead2);daj('kolor',klocek(.03,.006,.03),.07,0,-.03,0,0,0,0xb5483a)}},
   r(t,u){const s=.5+.5*sin(t*1.7);u.list.position.set(-.13,.93,.40+.10*s);u.list.rotation.y=PI/2;u.chwyt(2,.085,0,0,u.list);return{l:-.15,p:-2.0,poch:.04*s}}}],
 luis:[
  {m:'luis1',v:['dibujar','rysować'],zd:['Luis está dibujando un pez en la pizarra.','Luis rysuje na tablicy rybę.'],k:[-.22,.80,.34],
   rz:{kreda(){daj('kolor',walec(.009,.009,.07,8).rotateX(PI/2),0,0,0,0,0,0,0xfafafa)}},
   r(t,u){u.kreda.position.set(-.20+.07*sin(t*1.4),.80+.05*sin(t*2.2),.415);u.chwyt(2,0,0,-.03,u.kreda);return{l:-.15,p:-2,obr:.04*sin(t*1.4),poch:.03}}},
  {m:'luis2',v:['leer','czytać'],zd:['Luis está leyendo un libro sin letras.','Luis czyta książkę bez liter.'],k:[0,.56,.46],
   rz:{ksiazka(){for(const q of [-1,1]){daj('kolor',klocek(.17,.014,.24),q*.085,0,0,0,0,q*.22,0x8a3f34);daj('kolor',klocek(.16,.020,.225),q*.081,.014,0,0,0,q*.22,0xf8f1de)}},strona(){daj('kolor',klocek(.158,.003,.22),.079,0,0,0,0,0,0xfbf6e8)}},
   r(t,u){const f=min(1,max(0,(t%5-3.8)/1));for(const k of [u.ksiazka,u.strona]){k.position.set(0,.55,.40);k.rotation.set(-.95+PI/2*0+.0,0,0);k.rotation.x=.75}u.strona.position.y=.575;const a=.2+f*2.7;u.strona.rotation.z=a;u.strona.visible=f>0&&f<1;const g=sin(min(1,f*1.6)*PI);u.chwyt(1,.165-(.165-.15*cos(a))*g,.02+.16*sin(a)*g,.05*(1-g),u.ksiazka);u.chwyt(2,-.165,.02,.05,u.ksiazka);return{l:-1.25,p:-1.25,poch:.08+.02*sin(t*.9)}}}],
 pedro:[
  {m:'pedro1',v:['serrar','piłować'],zd:['Pedro está serrando una tabla.','Pedro piłuje deskę.'],k:[-.27,.80,.52],
   rz:{pila(){daj('metal',klocek(.006,.085,.42),0,0,.10,0,0,0,0xc8d0d6);for(let i=0;i<16;i++)daj('metal',new THREE.ConeGeometry(.010,.018,4),0,-.048,-.09+i*.025,0,PI,0,0xb0b8be);daj('drewno',klocek(.026,.12,.10,.9),0,.01,-.15,0,0,0,0xa0622f)}},
   r(t,u){const s=sin(t*5.2);u.pila.position.set(-.27,.735,.52+.11*s);u.pila.rotation.x=.12;u.chwyt(2,0,.02,-.165,u.pila);u.chwyt(1,.10,.765,.46);return{l:-1.35,p:-1.38,poch:.07+.05*s}}},
  {m:'pedro2',v:['clavar','wbijać (gwóźdź)'],zd:['Pedro está clavando un clavo en la silla.','Pedro wbija gwóźdź w krzesło.'],k:[-.22,.66,.55],
   rz:{mlotek(){daj('drewno',walec(.013,.015,.30,9).rotateX(PI/2),0,0,.10,0,0,0,0xc9a26a);daj('metal',klocek(.036,.10,.036,.9),0,-.005,.24,0,0,0,0x5a6066);daj('metal',walec(.022,.022,.03,12),0,-.065,.24)}},
   r(t,u){const s=raz(t,.95);u.mlotek.position.set(-.20,.61+.20*s,.41-.10*s);u.mlotek.rotation.x=.25-1.25*s;u.chwyt(2,0,0,-.01,u.mlotek);u.chwyt(1,.05,.60,.42);return{l:-1.0,p:-1.1,poch:.13-.05*s}}}],
 mar:[
  {m:'mar1',v:['pescar','łowić ryby'],zd:['Marina está pescando en el muelle.','Marina łowi ryby na pomoście.'],k:[-.10,.92,.9],
   rz:{wedka(){kij(0,-.06,-.10,0,.60,.62,.014,0x8a5a36,'drewno',.010);kij(0,.60,.62,.0,1.38,1.75,.009,0xb98a5a,'drewno',.004);daj('metal',walec(.032,.032,.035,14).rotateZ(PI/2),.02,.03,-.01);daj('kolor',walec(.0022,.0022,2.7,4),0,.03,1.76,0,0,0,0xf4f4f0);daj('gladki',kul(.045,1,1.25,1),0,-1.33,1.76,0,0,0,0xd8281a);daj('gladki',kul(.043,1,.7,1),0,-1.30,1.76,0,0,0,0xfafafa)}},
   r(t,u){const s=sin(t*.9),z=max(0,sin(t*.37)-.93)*9;u.wedka.position.set(-.02,.60+.05*z,.34);u.wedka.rotation.set(-.05*s-.22*z,.03*sin(t*.5),0);u.chwyt(2,-.01,-.025,-.055,u.wedka);u.chwyt(1,.01,.075,.06,u.wedka);return{l:-1.25,p:-1.15,poch:-.03-.05*z}}},
  {m:'mar2',v:['remendar','naprawiać, łatać'],zd:['Marina está remendando la red.','Marina naprawia sieć.'],k:[0,.40,.52],y:.36,
   rz:{siec(){const g=new THREE.PlaneGeometry(.75,.70,12,12),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i)+.35;p.setXYZ(i,a,.02-max(0,b-.28)*max(0,b-.28)*2.2+cos(a*9)*.018,.05+min(b,.36)+max(0,b-.36)*.25);u.setXY(i,u.getX(i)*3,u.getY(i)*3)}g.computeVertexNormals();daj('siatka',g,0,0,0,0,0,0,0x3f7a74)},igla(){daj('kolor',klocek(.018,.008,.13),0,0,0,0,0,0,0xe8b020);kij(0,0,-.06,.03,-.05,-.10,.002,0x3f7a74,'kolor')}},
   r(t,u){const s=sin(t*2.6);u.siec.position.set(0,.34,.22);u.igla.position.set(-.07+.09*s,.44+.04*cos(t*2.6),.38);u.igla.rotation.y=1.2+.5*s;u.chwyt(2,0,.01,-.04,u.igla);u.chwyt(1,.19,.42,.35);return{l:-1.05,p:-1.20,poch:.08,siedzi:1}}},
  {m:'mar3',v:['trenzar','splatać'],zd:['Marina está trenzando una cuerda.','Marina splata linę.'],k:[0,.52,.42],y:.40,
   rz:{lina(){for(let i=0;i<9;i++)for(const q of [0,1]){const a=i*1.3+q*PI;daj('lina',kul(.021,1,1,1.7,7),cos(a)*.013,-i*.042,sin(a)*.013,a,1.3,0,q?0xc9ab78:0xb99a68)}},pasmoL(){kij(0,0,0,.17,.05,.03,.012,0xc9ab78,'lina')},pasmoP(){kij(0,0,0,-.17,.05,.03,.012,0xb99a68,'lina')}},
   r(t,u){const s=sin(t*2.9),c=cos(t*2.9);u.lina.position.set(0,.52,.36);u.lina.rotation.y=t*.9;for(const [q,z] of [[u.pasmoL,1],[u.pasmoP,-1]]){q.position.set(0,.52,.36);q.rotation.set(.25*c*z,0,.30*s*z)}u.chwyt(1,.165,.05,.03,u.pasmoL);u.chwyt(2,-.165,.05,.03,u.pasmoP);return{l:-1.15,p:-1.15,poch:.07,siedzi:1}}}],
 duende:[
  {m:'duende1',v:['tocar','grać (na instrumencie)'],zd:['Duende está tocando el tambor.','Duende gra na bębenku.'],k:[0,.46,.44],rz:{},r(t){const a=max(0,sin(t*8)),b=max(0,sin(t*8+PI));return{l:-.45*a,p:-.45*b,skok:.02*abs(sin(t*8)),obr:.12*sin(t*2)}}},
  {m:'duende2',v:['bailar','tańczyć'],zd:['Duende está bailando solo.','Duende tańczy w pojedynkę.'],k:[.22,.55,.18],rz:{},r(t){return{l:-.9-.5*sin(t*4),p:-.9+.5*sin(t*4),n:.5*sin(t*4),skok:.09*abs(sin(t*4)),obr:1.1*sin(t*1.0),kol:.10*sin(t*4)}}}],
 luz:[
  {m:'luz1',v:['remover','mieszać'],zd:['Maga Luz está removiendo la cera.','Maga Luz miesza wosk.'],k:[.03,.74,.44],
   rz:{lyzka(){kij(0,0,0,0,.60,0,.016,0xc9a26a);daj('drewno',kul(.05,1,.35,1.4),0,-.01,.02,0,0,0,0xc9a26a)}},
   r(t,u){const a=t*2.2;drag(u.lyzka,[.11*sin(a),.40,.60+.09*cos(a)],[.05,.90,.33]);u.chwyt(1,.01,.50,0,u.lyzka);u.chwyt(2,-.01,.38,0,u.lyzka);return{l:-1.22,p:-1.30,obr:.06*sin(a),poch:.05+.03*cos(a)}}},
  {m:'luz2',v:['encender','zapalać'],zd:['Maga Luz está encendiendo las velas.','Maga Luz zapala świece.'],k:[-.10,.66,.50],
   rz:{zapalka(){kij(0,0,0,0,.02,.085,.0035,0xe8d0a0,'kolor');daj('lampa',kul(.013,1,1.9,1,8),0,.040,.092)}},
   r(t,u){const s=.5+.5*sin(t*.8);u.zapalka.position.set(-.20+.30*s,.66+.03*sin(t*1.6),.40);u.chwyt(2,0,-.01,-.005,u.zapalka);return{l:-.12,p:-1.3,obr:-.05+.1*s,poch:.10}}}],
 ladron:[
  {m:'zorro1',v:['buscar','szukać'],zd:['El Zorro está buscando huellas en el suelo.','El Zorro szuka śladów na ziemi.'],k:[-.12,.62,.62],
   rz:{lupa(){daj('metal',pier(.085,.012,26),0,.13,0,0,0,0,0xd0a040);daj('szklo',new THREE.CircleGeometry(.08,24),0,.13,0);daj('drewno',walec(.014,.017,.14,10),0,-.02,0,0,0,0,0x5a3420)}},
   r(t,u){const s=sin(t*.7);u.lupa.position.set(-.12,.60,.43);u.lupa.rotation.set(-.75,0,0);u.chwyt(2,0,-.03,0,u.lupa);return{l:.15,p:-1.15,poch:.34+.04*sin(t*1.6),obr:.55*s}}},
  {m:'zorro2',v:['esconderse','chować się'],zd:['El Zorro se está escondiendo detrás del barril.','El Zorro chowa się za beczką.'],k:[0,.95,.22],rz:{},r(t){const s=min(1,max(0,sin(t*.8)*1.6+.3));return{l:-1.1,p:-1.1,poch:.10,kuca:.30*(1-s),obr:.25*sin(t*.5)}}}],
 kram:[
  {m:'lola',v:['colocar','układać'],zd:['Lola está colocando la fruta.','Lola układa owoce.'],k:[0,.64,.33],
   rz:{owoc(){daj('kolor',kul(.047,1,.94,1),0,0,0,0,0,0,0xf0a860);daj('kolor',kul(.0455,1,.94,1),.006,.003,.006,0,0,0,0xe0604a)}},
   r(t,u){const s=sin(t*1.6);u.owoc.position.set(0,.63+.05*s,.31);u.chwyt(1,.052,-.005,0,u.owoc);u.chwyt(2,-.052,-.005,0,u.owoc);return{l:-1.45,p:-1.45,obr:.45*sin(t*.55),poch:.02+.05*s}}},
  {m:'lola',v:['ofrecer','proponować, częstować'],zd:['Lola está ofreciendo un tomate.','Lola częstuje pomidorem.'],k:[0,.68,.36],
   rz:{pomidor(){daj('gladki',kul(.055,1.1,.88,1.06),0,0,0,0,0,0,0xd8301c);for(let i=0;i<5;i++)daj('kolor',new THREE.ConeGeometry(.008,.036,4),sin(i*1.257)*.016,.046,cos(i*1.257)*.016,i*1.257,1.35,0,0x4f8a34)}},
   r(t,u){const s=abs(sin(t*2.4)),a=-1.95;u.pomidor.position.set(0,.66+.03*s,.33);u.chwyt(1,.055,-.03,-.01,u.pomidor);u.chwyt(2,-.055,-.03,-.01,u.pomidor);return{l:a,p:a,skok:.05*s,poch:-.06}}}]
};
const kr=new THREE.SphereGeometry(.011,6,5);let mKr=null,mZi=null;
function zbuduj(z){const g=new THREE.Group(),u={g};for(const n in z.rz){const f=z.rz[n];let q;if(f)q=grupa(f);else if(n==='ziarna'){q=new THREE.Group();mZi??=new THREE.MeshStandardMaterial({color:0xe8b440,roughness:.8});for(let i=0;i<18;i++)q.add(new THREE.Mesh(kr,mZi))}else{q=new THREE.Group();mKr??=new THREE.MeshStandardMaterial({color:0x8fd0f0,roughness:.15,emissive:0x2a6a90,emissiveIntensity:.5});for(let i=0;i<18;i++)q.add(new THREE.Mesh(kr,mKr))}g.add(q);u[n]=q}return u}
/* miejsce pracy danej osoby w tej części dnia */
ZAJECIA.mar.push(ZAJECIA.mar[2],ZAJECIA.mar[2]); // przy dźwigu bywa najczęściej
export const praca=(id,los)=>{const l=ZAJECIA[id];if(!l)return null;const z=l[Math.floor(los*l.length)%l.length],m=MIEJSCE[z.m];return m?{x:m.x,z:m.z,k:m.k,y:m.y+(z.y||0),zaj:z}:null};
const POZA={l:0,p:0,n:0,poch:0,skok:0,obr:0,kol:0,kuca:0};
/* układa postać przy pracy: zwraca false, gdy nic teraz nie robi. sila: 0 przerwa (rozmowa), 1 praca */
export function przyPracy(q,t,dt,sila){
  const z=q.zaj;if(q.zajRz&&q.zajRz.z!==z){q.b.m.remove(q.zajRz.u.g);q.zajRz=null}if(!z){q.zajS=0;odloz(q,dt);return null}
  const h=q.s,C=q.b.chw;if(!q.zajRz){const u=zbuduj(z);u.g.scale.setScalar(1/h);q.b.m.add(u.g);const p=V();u.h=h;u.dlon=(i,a)=>q.b.dlon(i,a,p).multiplyScalar(h);
    u.chwyt=(i,x,y,g,ob)=>{const c=C[i-1];c.p.set(x,y,g);if(ob){ob.updateMatrix();c.p.applyMatrix4(ob.matrix)}c.p.multiplyScalar(1/h);u.ma[i-1]=1};q.zajRz={z,u}}
  q.zajS=X.mix(q.zajS||0,sila,1-Math.exp(-dt*6));const s=q.zajS,u=q.zajRz.u;u.ma=[0,0];const r={...POZA,...z.r(t+q.f,u)};for(const k in r)r[k]*=s;for(const i of [0,1])C[i].w=u.ma[i]*s;return r}
/* bez pracy dłonie puszczają to, co trzymały */
export const odloz=(q,dt)=>{for(const c of q.b.chw)if(c.w)c.w=c.w<.02?0:c.w*Math.exp(-dt*7)};

/* ---------- czasowniki widoczne w kadrze ---------- */
const PC=(v,zd,x,y,z,r,o)=>({es:v[0],pl:v[1],zd,p:V(x,y,z),r,zyje:1,czyn:1,...o});
const V_={ide:['caminar','iść, spacerować'],gada:['charlar','gawędzić'],czeka:['esperar','czekać'],mysli:['pensar','myśleć'],gra:['jugar','grać, bawić się'],pasie:['pastar','paść się'],odp:['descansar','odpoczywać'],foto:['fotografiar','fotografować'],stoi:['mirar','patrzeć'],mowi:['hablar','mówić'],zam:['cerrar','zamykać'],otw:['abrir','otwierać'],spi:['dormir','spać']};
export function czasowniki({kam,npc,osoby,LUDZIE,imie,h,jask,pole=[]}){
  const l=[],k=kam.position,blisko=(x,z,d)=>Math.hypot(x-k.x,z-k.z)<d;if(jask)return l;
  for(const id in npc){const q=npc[id];if(!q.jest||!blisko(q.x,q.z,17))continue;const s=sin(q.k+(q.obrW||0)),c=cos(q.k+(q.obrW||0)),w_=(a,b,f)=>[q.x+a*c+f*s,q.y+b,q.z-a*s+f*c],L=LUDZIE[id],n=L?.i;
    if(!L){l.push(id.startsWith('krowa')?PC(V_.pasie,['La vaca está pastando en el prado.','Krowa pasie się na łące.'],...w_(0,q.h*.60,-.15),.2):PC(V_.odp,['La oveja está descansando en la hierba.','Owca odpoczywa na trawie.'],...w_(0,q.h*.42,-.1),.2));continue}
    if(q.zaj&&q.zajS>.5){l.push(PC(q.zaj.v,q.zaj.zd,...w_(...q.zaj.k),.16,{alt:[[0,q.h*.45,.27],[0,q.h*.45,-.24],[.26,q.h*.45,0],[-.26,q.h*.45,0],[0,q.h*.80,.1]].map(a=>V(...w_(...a)))}));continue}
    if(q.iz?.s==='okna'&&q.iz.e){const z=q.iz.cel;l.push(PC(z?V_.zam:V_.otw,z?[`${n} está cerrando las contraventanas.`,`${n} zamyka okiennice.`]:[`${n} está abriendo las contraventanas.`,`${n} otwiera okiennice.`],...w_(0,q.h*.72,.34),.16,{alt:[[0,q.h*.45,-.24],[.26,q.h*.45,0],[-.26,q.h*.45,0]].map(a=>V(...w_(...a)))}));continue}
    if(q.iz?.s==='spi'){if((q.lt||0)>=1)l.push(PC(V_.spi,[`${n} está durmiendo.`,`${n} śpi.`],q.x,q.y+.75,q.z,.3));continue}
    if(q.siad){l.push(q.siega>0?PC(V_.gra,[`${n} está jugando a las letras.`,`${n} gra w litery.`],...w_(0,q.h*.45,.25),.15):PC(V_.mysli,[`${n} está pensando.`,`${n} myśli.`],...w_(0,q.h*.93,.05),.13));continue}
    if((q.ide||0)>.35){l.push(PC(V_.ide,[`${n} está caminando por el pueblo.`,`${n} idzie przez wieś.`],...w_(0,.16,.1),.18));continue}
    let kto=null;for(const j in npc)if(j!==id&&LUDZIE[j]&&!npc[j].zaj&&(npc[j].ide||0)<.2&&Math.hypot(npc[j].x-q.x,npc[j].z-q.z)<1.9)kto=j;
    if(kto){if(id<kto)l.push(PC(V_.gada,[`${n} y ${LUDZIE[kto].i} están charlando.`,`${n} i ${LUDZIE[kto].i} gawędzą.`],...w_(0,q.h*.60,.36),.14));continue}
    if(q.mowi>0)l.push(PC(V_.mowi,[`${n} está hablando.`,`${n} mówi.`],...w_(0,q.h*.64,.3),.12));else l.push(PC(V_.czeka,[`${n} está esperando a alguien.`,`${n} na kogoś czeka.`],...w_(.12,q.h*.42,.28),.14))}
  for(const i in osoby){const q=osoby[i];if(q.jest===false||!blisko(q.x,q.z,17))continue;const n=imie(i),y=q.y+(q.h||1.3)*.5,ide=(q.vv||0)>.5;l.push(q.ap?PC(V_.foto,[`${n} está fotografiando el pueblo.`,`${n} fotografuje wieś.`],q.x+sin(q.k)*.3,y+.12,q.z+cos(q.k)*.3,.16):ide?PC(V_.ide,[`${n} está caminando.`,`${n} idzie.`],q.x,q.y+.16,q.z,.18):PC(V_.stoi,[`${n} está mirando.`,`${n} patrzy.`],q.x+sin(q.k)*.25,y+.28,q.z+cos(q.k)*.25,.14))}
  // rzeczy też coś robią: świecą, latają, kołyszą się, kręcą
  const rz=(es,pl,a,b,x,y,z,r,o)=>l.push(PC([es,pl],[a,b],x,y,z,r,o)),cel=(es,dx,dy,dz,f)=>{const c=RZ[es]??=cele.find(c=>c.es===es);if(c)f(c.p.x+dx,c.p.y+dy,c.p.z+dz,c)};
  cel('la gaviota',.35,.1,0,(x,y,z)=>rz('volar','latać','La gaviota está volando sobre el mar.','Mewa leci nad morzem.',x,y,z,1.1,{dal:80}));
  if(blisko(0,0,22))rz('caer','spadać','El agua cae en la fuente.','Woda spada do fontanny.',.62,.98,.38,.22);
  if(blisko(75.6,-76,40))rz('flotar','unosić się na wodzie','El barco flota junto al muelle.','Łódka unosi się na wodzie przy pomoście.',75.6,MORZE+.38,-74.9,.5,{dal:45});
  if(blisko(140,66,170))cel('el molino',0,3.6,0,(x,y,z)=>rz('girar','kręcić się','Las aspas giran con el viento.','Skrzydła kręcą się na wietrze.',x+1.2,y,z-3,1.8,{dal:180}));
  cel('la sábana',.1,.12,.05,(x,y,z)=>blisko(x,z,14)&&rz('secarse','schnąć','La ropa se seca al sol.','Pranie schnie na słońcu.',x,y,z,.22));
  cel('el ajo',0,.22,.02,(x,y,z)=>blisko(x,z,10)&&rz('colgar','wisieć','Los ajos cuelgan del toldo.','Czosnek wisi pod markizą.',x,y,z,.12,{cienkie:1}));
  cel('la cera',-.1,.03,.08,(x,y,z,c)=>!c.wn&&blisko(x,z,10)&&rz('hervir','wrzeć, gotować się','La cera hierve en el caldero.','Wosk gotuje się w kotle.',x,y,z,.14));
  cel('el coche',-.1,.62,0,(x,y,z)=>blisko(x,z,16)&&rz('oxidarse','rdzewieć','El coche se oxida entre las flores.','Samochód rdzewieje wśród kwiatów.',x,y,z,.35));
  cel('la telaraña',0,0,.02,(x,y,z)=>blisko(x,z,5)&&rz('tejer','tkać, robić na drutach','La araña está tejiendo su tela.','Pająk tka swoją sieć.',x+.05,y-.08,z,.08,{drobne:1,cienkie:1}));
  if(blisko(62,-68,40))rz('romper','łamać; rozbijać się','Las olas rompen en la playa.','Fale rozbijają się na plaży.',58,MORZE+.12,-74,1.1,{dal:45});
  for(const [x,y,z] of pole)if(blisko(x,z,7))rz('crecer','rosnąć','La planta crece poco a poco.','Roślina powoli rośnie.',x,y,z,.18);
  return l}
const RZ={};
/* wszystkie czasowniki, do słownika */
export const CZASOWNIKI=()=>[...Object.values(ZAJECIA).flat().map(z=>z.v),...Object.values(V_),['volar','latać'],['caer','spadać'],['flotar','unosić się na wodzie'],['girar','kręcić się'],['secarse','schnąć'],['colgar','wisieć'],['hervir','wrzeć, gotować się'],['oxidarse','rdzewieć'],['tejer','tkać, robić na drutach'],['romper','łamać; rozbijać się'],['crecer','rosnąć']];
