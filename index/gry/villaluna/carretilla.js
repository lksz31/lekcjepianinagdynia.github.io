/* Wózki mieszkańców: mały, czterokołowy wózek z drążkiem i stopniem z tyłu. Pusty służy do szybkiej jazdy (rozbieg, wskoczenie
   na stopień i toczenie się), załadowany się pcha. Paco jeździ do Pedra po drewno do pieca, María na pastwisko po mleko,
   Inés do dźwigu po paczki; każde w swoje dni. Rzeczy przekłada się po jednej, w łapach.
   Wszystko liczy się z S.dz i S.h, bez nowych pól we wspólnym stanie; ruch każde urządzenie liczy samo.
   Gdzie stoją: dom i cel w WOZKI – (x, z) to miejsce wózka, k dokąd jest zwrócony; stos leży po prawej stronie, tam, gdzie staje się przy przekładaniu. */
import {graj} from './nagrania.js';
import * as X from './silnik.js';
import * as W from './swiat.js';
import {LEZA} from './chodzenie.js';
const {THREE,V,w,macierz,daj,grupa,klocek,walec,decha,toczony,scena,przeszkody,rng,mix,kl}=X,{sin,cos,atan2,hypot,abs,max,min,PI,floor}=Math;
const gl=t=>{t=kl(t);return t*t*(3-2*t)},kat=(a,b)=>atan2(sin(a-b),cos(a-b));
export const RK=.17,ZA=1.10/* tyle za wózkiem idzie ten, kto pcha */,STOPIEN=.88,PLAT=.335;
const STOI=-.80/* gdzie staje się przy przekładaniu */,STOS=-1.52,ILE=4,TAKT=5.2;
export const WOZKI={
  paco:{co:'lena',h:10.4,dni:d=>d%4===3,kol:0x7d5a3a,dom:{x:11.03,z:7.4,k:2.25},cel:{x:26.0,z:15.4,k:-1.98},
    v:['llevar leña','wozić drewno'],zd:[['Paco va a por leña con su carrito.','Paco jedzie wózkiem po drewno.'],['Paco lleva leña al horno.','Paco wiezie drewno do pieca.']],
    mowi:[['A por leña. El horno come más que yo.','Po drewno. Piec je więcej ode mnie.'],['Leña para el horno. Mañana será pan.','Drewno do pieca. Jutro to będzie chleb.']]},
  maria:{co:'mleko',h:8.3,dni:d=>d%6===1||d%6===5,kol:0x4f7f9a,dom:{x:11.95,z:1.8,k:2.95},cel:{x:8.1,z:37.9,k:0},
    v:['llevar leche','wozić mleko'],zd:[['María va al establo con su carrito.','María jedzie wózkiem do obory.'],['María trae la leche del establo.','María wiezie mleko z obory.']],
    mowi:[['Al establo, a por la leche. Vacío, el carrito corre más que yo.','Do obory, po mleko. Pusty wózek jest szybszy ode mnie.'],['Leche de esta mañana. Voy despacio: si corro, llego con mantequilla.','Mleko z dzisiejszego ranka. Idę powoli: gdybym biegła, dowiozłabym masło.']]},
  ines:{co:'paczka',h:15.2,dni:d=>d%4===2,kol:0x8a4a3a,dom:{x:12.57,z:-4.61,k:-2.79},cel:{x:55.6,z:-39.8,k:-.85},
    v:['llevar paquetes','wozić paczki'],zd:[['Inés va a por los paquetes con su carrito.','Inés jedzie wózkiem po paczki.'],['Inés trae los paquetes.','Inés wiezie paczki.']],
    mowi:[['Al montacargas, a por los paquetes. Con el carrito llego antes que las gaviotas.','Do dźwigu, po paczki. Z wózkiem jestem tam przed mewami.'],['Paquetes. Pesan mucho para no llevar nada escrito.','Paczki. Sporo ważą jak na coś, na czym nic nie jest napisane.']]}};
/* punkt z układu miejsca (x w lewo, z do przodu) na mapie */
const pt=(p,a,b)=>[p.x+a*cos(p.k)+b*sin(p.k),p.z-a*sin(p.k)+b*cos(p.k)];
/* ---------- modele ---------- */
export const kolko=r=>()=>{const n=daj;n('zelazo',new THREE.TorusGeometry(RK-.010,.012,6,26).rotateY(PI/2),0,0,0);n('drewno',walec(RK-.012,RK-.012,.034,22).rotateZ(PI/2),0,0,0,0,0,0,0x9a744a);for(const q of [-1,1])n('drewno',klocek(.012,.05,(RK-.03)*2),q*.022,0,0,0,q*.5,0,0x7a5836);n('zelazo',walec(.022,.022,.09,10).rotateZ(PI/2),0,0,0)};
export function pudlo(r,kol){const K=(a=.74)=>new THREE.Color(1,.88,.70).multiplyScalar(a+r()*.26);
  for(const z of [-.30,.30]){daj('zelazo',walec(.013,.013,.60,8).rotateZ(PI/2),0,RK,z);daj('drewno',klocek(.44,.07,.06),0,RK+.045,z,0,0,0,0x7a5836)}
  for(const q of [-1,1])daj('drewno',klocek(.05,.06,1.42),q*.19,RK+.105,-.25,0,0,0,0x84603c);
  for(let i=0;i<5;i++)daj('drewno',decha(.108,.024,.92),-.226+i*.113,PLAT-.012,0,(r()-.5)*.01,0,0,K());
  for(const q of [-1,1]){daj('gladki',decha(.92,.085,.018).rotateY(PI/2),q*.285,PLAT+.095,0,(r()-.5)*.008,0,0,kol);for(const z of [-.40,0,.40])daj('drewno',klocek(.026,.15,.034),q*.268,PLAT+.065,z,0,0,0,0x7a5836)}
  daj('gladki',decha(.55,.085,.018),0,PLAT+.095,.452,0,0,0,kol);
  /* stopień i drążek */daj('drewno',decha(.50,.026,.19),0,RK+.02,-.865,0,0,0,0xa07c50);for(const q of [-1,1])daj('drewno',klocek(.045,.075,.05),q*.19,RK+.07,-.865,0,0,0,0x7a5836);
  for(const q of [-1,1]){const l=walec(.016,.019,.50,9).rotateX(-.16);daj('drewno',l,q*.215,PLAT+.235,-.475,0,0,0,0x9a744a);daj('drewno',klocek(.03,.03,.30),q*.215,PLAT+.13,-.33,0,-.62,0,0x84603c)}
  daj('drewno',walec(.019,.019,.56,10).rotateZ(PI/2),0,PLAT+.475,-.515,0,0,0,0x6a4a2c)}
export const DR=[.17,PLAT+.482,-.515];
/* rzeczy, środek na dole: h – jak wysoko sięga, d – jak szeroko trzymają ją łapy */
const RZ={lena:{h:.12,d:.15,es:'la leña',pl:'drewno na opał',g(r){const L=[];for(const [x,y,s] of [[-.075,.055,1],[.075,.055,.96],[0,.155,.98],[.005,.06,.9]]){const g=new THREE.CylinderGeometry(.075*s,.078*s,.40,9,1,false,r()*6,PI*(1.0+r()*.35)).rotateX(PI/2);daj('kora',g,x,y,0,(r()-.5)*.08,0,r()*6,0xa08058);daj('drewno',klocek(.105*s,.095*s,.392),x,y,0,(r()-.5)*.06,0,r()*3,0xd8b27c)}
      for(const z of [-.10,.10])daj('lina',new THREE.TorusGeometry(.135,.008,6,20).scale(1.05,.86,1),0,.10,z,0,0,0,0xb99a68);return L}},
  mleko:{h:.30,d:.165,es:'la lechera',pl:'kanka na mleko',g(){daj('gladki',toczony([[0,0],[.13,0],[.145,.03],[.145,.32],[.09,.41],[.075,.45],[.095,.47],[.095,.50],[0,.51]],20),0,0,0,0,0,0,0xb8bec4);for(const e of [-1,1])daj('metal',new THREE.TorusGeometry(.042,.009,7,14),e*.14,.36,0,0,0,0,0x9aa2a8);daj('metal',new THREE.TorusGeometry(.028,.008,7,12),0,.53,0,0,0,0,0x9aa2a8)}},
  paczka:{h:.14,d:.165,es:'el paquete',pl:'paczka',g(r){const a=.28+r()*.05,b=.19+r()*.09,c=.24+r()*.05,k=new THREE.Color(0xc89a62).multiplyScalar(.9+r()*.2);daj('gladki',klocek(a,b,c,.96),0,b/2,0,0,0,0,k);daj('lina',klocek(a+.012,.012,.012),0,b+.002,0,0,0,0,0xe8dcc0);daj('lina',klocek(.012,.012,c+.012),0,b+.002,0,0,0,0,0xe8dcc0);for(const q of [-1,1]){daj('lina',klocek(.012,b,.012),q*(a/2+.002),b/2,0,0,0,0,0xe8dcc0);daj('lina',klocek(.012,b,.012),0,b/2,q*(c/2+.002),0,0,0,0xe8dcc0)}daj('lina',new THREE.TorusGeometry(.026,.007,6,12),.025,b+.012,0,0,PI/2,0,0xe8dcc0)}}};
const NAW=[[.13,.22],[-.13,.21],[.13,-.21],[-.13,-.22]],NAZ=[[.15,.24],[.13,-.20],[-.17,.22],[-.16,-.21]];/* miejsca na wózku i w stosie */

export function stworzCarretillas({ja,npc,S,czasGry,zajety,DZ,mow}){
  const st={},_i=new THREE.Matrix4(),_v=V(),_q=V();let T=0,cz=0,dzien=null;const odl=o=>hypot(o.x-ja.x,o.z-ja.z);
  const r=rng(4417);
  function buduj(id){const D=WOZKI[id],o=st[id]={id,D,et:0,ma:0,x:D.dom.x,z:D.dom.z,k:D.dom.k,y:0,pod:0,ob:0,jz:0,n:0,wz:0,dm:0,t:0,rz:[],kola:[],szum:0,fz:0};
    o.g=new THREE.Group();o.g.rotation.order='YXZ';o.g.add(grupa(()=>pudlo(r,D.kol)));for(const x of [-.30,.30])for(const z of [-.30,.30]){const k=new THREE.Group();k.position.set(x,RK,z);k.add(grupa(kolko(r)));o.g.add(k);o.kola.push(k)}scena.add(o.g);
    for(let i=0;i<ILE;i++){const g=grupa(()=>RZ[D.co].g(r));g.rotation.order='YXZ';scena.add(g);o.rz.push(g)}
    przeszkody.push({zywy:1,get x(){return o.x},get z(){return o.z},get y(){return o.y},r:.36});o.lz={get x(){return o.x},get z(){return o.z},get y(){return o.y},get r(){return o.ma?0:.36}};LEZA.add(o.lz);
    for(const [es,pl,f] of [['el carrito','wózek',()=>[o.x,o.y+.35,o.z]],[RZ[D.co].es,RZ[D.co].pl,()=>{const g=o.rz.find(g=>g.visible);return g&&[g.position.x,g.position.y+.12,g.position.z]}]]){const p=V(0,-999,0);X.cele.push({es,pl,p,q:p,r:.3,dal:20,zyje:1});(o.cele??=[]).push([p,f])}
    return o}
  /* wejście do gry w środku dnia: kto już pojechał, ten albo jest na miejscu, albo zdążył wrócić */
  function odNowa(C){for(const id in WOZKI){const o=st[id]||buduj(id),D=o.D,jedzie=D.dni(C.dz),po=C.h-D.h;Object.assign(o,{ma:0,jz:0,n:0,wz:0,dm:0,t:0,et:!jedzie?0:po<0?0:5});const p=D.dom;Object.assign(o,{x:p.x,z:p.z,k:p.k});if(o.et===5)o.dm=ILE}}
  const gdzie=o=>o.et===2||o.et===1&&!o.ma?o.D.cel:o.D.dom,raczka=o=>({x:o.x-sin(o.k)*ZA,z:o.z-cos(o.k)*ZA,k:o.k});
  /* ---------- plan i kroki ---------- */
  const PRACA={};for(const id in WOZKI){const D=WOZKI[id];PRACA[id]=[0,1].map(i=>({m:'carrito_'+id+i,v:D.v,zd:i?[D.zd[1][0],D.zd[1][1]]:[D.zd[0][0],D.zd[0][1]],k:[0,.6,.4],r(){const o=st[id],e=ruch(o);return e?{obr:e.obr,poch:e.poch,l:-.9,p:-.9}:{}}}))}
  /* przekładanie jednej rzeczy: 0–1 schyla się i bierze, potem obrót, odkłada i wraca; na: 1 na wózek, 0 na stos */
  function ruch(o){if(o.et!==2&&o.et!==4)return null;const na=o.et===2,t=o.t,wz=1.25,st_=-1.25,a=na?st_:wz,b=na?wz:st_,e=gl((t-1.35)/1.35),wr=gl((t-3.9)/1.2),nis=na?[.62,.30]:[.30,.62],sch=t<1.35?sin(kl(t/1.35)*PI/2)*nis[0]:t<2.7?mix(nis[0],.10,gl((t-1.35)/.5))*(t<1.9?1:1)+gl((t-2.1)/.6)*(nis[1]-.10):nis[1]*(1-gl((t-3.3)/.7));return{na,e,obr:mix(mix(a,b,e),a,wr),poch:sch,trzyma:t>.75&&t<3.35}}
  const pora=o=>o.D.dni(czasGry().dz);
  function plan(id,C){const o=st[id];if(!o||C.proba||!pora(o))return null;if(!o.et&&C.h>=o.D.h&&C.h<o.D.h+1.5&&!zajety(id))o.et=1;if(!o.et||o.et===5||C.h>19.4)return null;
    if(o.ma){const c=raczka(o.et===1?o.D.cel:o.D.dom);return{...c,v:o.et===1?2.7:1.5,pilne:1,dokl:1}}
    if(o.et===2||o.et===4){const m=o.et===2?o.D.cel:o.D.dom,[x,z]=pt(m,STOI,0);return{x,z,k:m.k,pilne:1,dokl:1,v:1.3,zaj:PRACA[id][o.et===2?0:1]}}
    return{...raczka(o),pilne:1,dokl:1,v:1.6}}
  function tyk(dt){T+=dt;if(!S())return;const C=czasGry();if(dzien===null){odNowa(C);dzien=C.dz}else if(C.dz!==dzien&&C.h>5){let wolne=1;for(const id in st)if(odl(st[id].D.dom)<26||st[id].ma)wolne=0;if(wolne){odNowa(C);dzien=C.dz}}
    for(const id in st){const o=st[id],q=npc[id],D=o.D;if(!q)continue;
      if(o.et&&o.et<5&&!o.ma&&(o.et===1||o.et===3)&&!q.tr&&!q.iz&&!zajety(id)){const c=raczka(o);o.fz=hypot(q.x-c.x,q.z-c.z)<.42?o.fz+dt:0;if(o.fz>.5){o.ma=1;o.fz=0;o.droga=0;q.mysl=.2;q.dokad=null;o.pus=0}}
      if(o.ma&&(q.iz||q.wDomu||q.siad))o.ma=0;
      if(o.ma){const kc=q.k,zak=kat(kc,o.k);o.k+=zak*(1-Math.exp(-dt*(o.jz>.5?5:4)));const D0=mix(ZA,STOPIEN,gl(o.jz)),nx=q.x+sin(o.k)*D0,nz=q.z+cos(o.k)*D0,prz=(nx-o.x)*sin(o.k)+(nz-o.z)*cos(o.k);o.x=nx;o.z=nz;for(const k of o.kola)k.rotation.x+=prz/RK;o.droga+=abs(prz);o.szum+=abs(prz);o.wych=mix(o.wych||0,kl(-zak*.8,-.10,.10)*o.jz,1-Math.exp(-dt*5));
        if(o.szum>1.5){o.szum=0;const d=odl(q);if(d<15&&DZ)DZ.wozek((o.jz>.5?.42:.26)*(1-d/16))}
        /* rozbieg i jazda na stopniu: tylko pustym, na prostej, nie pod górę */const zost=q.tr?.length?hypot(q.tr.at(-1).x-q.x,q.tr.at(-1).z-q.z):0,skr=q.tr?.length?abs(kat(atan2(q.tr[0].x-q.x,q.tr[0].z-q.z),q.k)):0,gora=W.ziemia(q.x+sin(q.k)*1.6,q.z+cos(q.k)*1.6)-W.ziemia(q.x,q.z);let ch=0;if(o.et===1&&q.tr&&q.czeka<.1&&o.droga>2.2&&zost>3.2&&skr<.55&&gora<.10){o.pus+=dt;const f=o.pus%5.6;ch=f>1.5?1:0;q.v=ch?mix(3.2,2.3,kl((f-1.5)/4.1)):2.7}else{o.pus=min(o.pus,1);if(q.tr)q.v=o.et===1?2.3:1.5}
        o.jz+=(ch-o.jz)*(1-Math.exp(-dt*(ch?6:8)));
        const c=raczka(o.et===1?D.cel:D.dom);if(!q.tr&&hypot(q.x-c.x,q.z-c.z)<.55&&abs(kat(q.k,c.k))<.12&&abs(kat(o.k,c.k))<.14){o.ma=0;o.jz=0;o.et=o.et===1?2:4;o.t=0;o.n=0;q.mysl=.3}}
      else o.jz=0;
      if((o.et===2||o.et===4)&&q.zaj===PRACA[id][o.et===2?0:1]&&!(q.przerwa>0)){const p=o.t;o.t+=dt;if(p<2.75&&o.t>=2.75&&odl(q)<13)graj(o.D.co==='mleko'?'naczynie':'stuk',.12*(1-odl(q)/13),{v:o.D.co==='mleko'?.55:.9});if(o.t>=TAKT-.4){o.t=0;o.n++;if(o.et===2)o.wz++;else{o.wz--;o.dm++}if(o.n>=ILE){o.et=o.et===2?3:5;o.n=0;q.zaj=null;q.mysl=.2}}}
      rysuj(o,q)}
    if((cz+=dt)>.3){cz=0;for(const id in st)for(const [p,f] of st[id].cele){const a=st[id].g.visible&&f();a?p.set(...a):p.set(0,-999,0)}}}
  function rysuj(o,q){const wid=odl(o)<95&&!ja.jask;o.g.visible=wid;const s=sin(o.k),c=cos(o.k),a=W.grunt(o.x+s*.3,o.z+c*.3,o.y+.4),b=W.grunt(o.x-s*.3,o.z-c*.3,o.y+.4);o.y=(a+b)/2;o.pod=atan2(b-a,.6);o.g.position.set(o.x,o.y,o.z);o.g.rotation.set(o.pod,o.k,o.wych||0);if(wid)o.g.updateMatrix();
    const D=o.D,e=ruch(o),bier=e&&q.zaj?e:null,ust=(g,m,sl,i,y0)=>{const [x,z]=pt(m,sl[0]+(m===o?0:STOS),sl[1]);g.position.set(x,(m===o?0:W.grunt(x,z,W.ziemia(m.x,m.z)+.5))+y0,z);g.rotation.set(0,m.k+(i*1.3%1-.5)*.24,0)};
    /* które rzeczy gdzie: najpierw te na wózku, potem przełożone, reszta w stosie u celu */
    o.rz.forEach((g,i)=>{let gd;if(o.et<=1)gd='cel';else if(o.et===2)gd=i<o.wz?'woz':'cel';else if(o.et===3)gd='woz';else if(o.et===4)gd=i>=ILE-o.dm?'dom':'woz';else gd='dom';if(!pora(o)&&o.et===0)gd='';if(o.et===5&&!o.dm)gd='';
      const ten=bier&&(o.et===2?i===o.wz:i===ILE-1-o.dm);const m=gd==='dom'?D.dom:D.cel,sl=gd==='dom'?NAZ[ILE-1-i]:NAZ[i];g.visible=!!gd&&!ja.jask&&hypot((gd==='woz'?o.x:m.x)-ja.x,(gd==='woz'?o.z:m.z)-ja.z)<80;if(!g.visible)return;
      const naW=()=>{const [x,z]=NAW[i];_v.set(x,PLAT,z).applyMatrix4(o.g.matrix);g.position.copy(_v);g.rotation.set(o.pod,o.k+(i*1.7%1-.5)*.14,o.wych||0)};
      if(ten&&(o.t>.75)){const a_=V(),b_=V(),mm=o.et===2?D.cel:D.dom;ust(g,mm,NAZ[o.et===2?i:ILE-1-i],i,0);a_.copy(g.position);const ka=g.rotation.y;naW();b_.copy(g.position);const kb=g.rotation.y,[A,B,kA,kB]=o.et===2?[a_,b_,ka,kb]:[b_,a_,kb,ka];if(o.t>3.35){g.position.copy(B);g.rotation.y=kB}else{
          /* w łapach: blisko ciała, na wysokości brzucha */const h=q.s,R=.40*h+.06,k=q.k+e.obr,W_=_q.set(q.x+sin(k)*R,q.y+.47*h-RZ[D.co].h*.5,q.z+cos(k)*R),u=gl((o.t-.75)/.6),v=gl((o.t-2.35)/.55);g.position.copy(A).lerp(W_,u).lerp(B,v);g.position.y+=sin(v*PI)*.06;g.rotation.set(0,kA+kat(k,kA)*u*(1-v)+(kat(kB,kA))*v,0)}o.tr=o.t<3.35?g:null}
      else if(gd==='woz')naW();else ust(g,m,sl,i,0)});if(!bier||o.t<=.6)o.tr=bier&&o.t>.2?o.rz[o.et===2?o.wz:ILE-1-o.dm]:null}
  /* ---------- łapy i nogi ---------- */
  function chwyc(q,i,p,sila){const C=q.b.chw[i];_q.copy(p).applyMatrix4(_i);if(C.w<.05)C.p.copy(_q);else C.p.lerp(_q,.5+.5*sila);C.w=max(C.w,sila)}
  function lapy(dt){for(const id in st){const o=st[id],q=npc[id];if(!q?.b||!q.jest)continue;const m=q.b.m;
    if(o.ma){const j=gl(o.jz);m.position.y+=(RK+.033)*j;m.rotation.x+=.20-.13*j;m.rotation.z+=(o.wych||0)*.8;if(j>.5){const f=T*2.1;m.scale.y*=1-.02*(1+sin(f*2.3))}m.updateMatrixWorld();_i.copy(m.matrixWorld).invert();o.g.updateMatrixWorld();for(const i of [0,1])chwyc(q,i,_v.set((i?-1:1)*DR[0],DR[1],DR[2]).applyMatrix4(o.g.matrixWorld),1)}
    else if(o.tr&&q.zaj&&q.zajS>.5){m.updateMatrixWorld();_i.copy(m.matrixWorld).invert();const g=o.tr,R=RZ[o.D.co],w_=o.t<.75?gl((o.t-.2)/.5):o.t>3.1?1-gl((o.t-3.1)/.3):1,k=q.k+(q.obrW||0);if(w_>.02)for(const i of [0,1]){const e=i?-1:1;chwyc(q,i,_v.set(g.position.x+cos(k)*e*R.d,g.position.y+R.h*.62,g.position.z-sin(k)*e*R.d),w_)}}}}
  /* na stopniu nogi stoją: ile zostaje z chodu */
  const jazda=(id,q,v)=>{const o=st[id];return o?.ma?v*(1-gl(o.jz)):v};
  const opcje=id=>{const o=st[id];if(!o||!o.et||o.et===5)return[];const ład=o.et>2;return[{es:ład?'¿Qué llevas en el carrito?':'¿Adónde vas con el carrito?',pl:ład?'Co wieziesz w wózku?':'Dokąd jedziesz z wózkiem?',f:()=>mow(id,...o.D.mowi[ład?1:0])}]};
  return{plan,tyk,lapy,jazda,opcje,stan:()=>st,jedzie:id=>!!st[id]?.ma,odNowa:()=>{dzien=null}}}
export const SLOWA_CARRITO=()=>[['el carrito','wózek'],['la leña','drewno na opał'],['la lechera','kanka na mleko'],['el paquete','paczka'],...Object.values(WOZKI).map(w=>w.v)];
