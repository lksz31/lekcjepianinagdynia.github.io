/* Gołębie Salvadora: dwanaście, w gołębniku domu nr 10. Rano wychodzą na półki, w ciągu dnia robią trzy koła nad skarpą i wracają na dach gołębnika albo na murek,
   zlatują na podwórko, gdy ktoś sypie ziarno, a trzy z nich lubią sznur z praniem przed domem Remedios. Na noc i przed deszczem wchodzą do środka.
   Gdzie są, wynika z dnia i godziny oraz z tego, czy ktoś je karmi; spłoszyć je może ten, kto biegnie, i Bruno. Ptak i jego ruch: stadoPalom w palomas.js. */
import * as X from './silnik.js';
import {stadoPalom} from './palomas.js';
import {GOLEBNIK,DOM_P,naPodw} from './palomeros-dom.js';
import {PODW,DOMY as SKARPA} from './cuesta-uklad.js';
import {kij} from './obejscia.js';
import {deszcz} from './lluvia.js';
import {graj} from './nagrania.js';
import {WIEDZA} from './pytania.js';
import {zawczasu} from './zawczasu.js';
import {O_PALOMAS,oPalomas,MIRA_P} from './palomar-dane.js';
const {THREE,V,scena,grupa,daj,walec,klocek,kl,gl,mix}=X,{sin,cos,PI,abs,hypot,min,max,floor,atan2,random:L}=Math;
const los=(a,b=0)=>{const s=sin(a*127.1+b*311.7+7.3)*43758.5453;return s-floor(s)};
const ILE=12,PRACZKI=3,WSTAJA=6.95,SPIA=19.9,TURA=.7,KOLO=[75,-27];
/* pranie: od okapu domu nr 5 nad uliczką do żerdzi na murku */
const S5=()=>SKARPA.find(d=>d.n==='caly'),WISI=[9.6,17.3];
export function stworzPalomar({ja,S,P,npc,zapisz,poznaj,mow,ludzie,pies=()=>null,cicho=()=>false}){
  const BIEG={};let St=null,B=null,pranie=null,LN=null,ost=null,mok=0,T=0;const G=[{nr:0,n:ILE-PRACZKI},{nr:1,n:PRACZKI}],p=V();
  const g_=(u,h,z)=>V(u,h,z).applyMatrix4(GOLEBNIK.m),GK=()=>GOLEBNIK.k,morze=()=>[sin(DOM_P.k),cos(DOM_P.k)];
  /* ---------- pranie Remedios ---------- */
  function sznur(){const d=S5(),A=V(d.x+2.28,d.y+2.52,-19.95),C=V(80.22,-12.02,-20.45),n=16,l=[];for(let i=0;i<=n;i++){const t=i/n;l.push(A.clone().lerp(C,t).add(V(0,-.16*sin(PI*t),0)))}return l}
  const naLinie=t=>{const f=t*(LN.length-1),i=min(LN.length-2,floor(f));return LN[i].clone().lerp(LN[i+1],f-i)};
  function rozwies(){LN=sznur();const stale=grupa(()=>{for(let i=1;i<LN.length;i++)kij(LN[i-1].x,LN[i-1].y,LN[i-1].z,LN[i].x,LN[i].y,LN[i].z,.0065,0xd8c49a,'lina');const A=LN[0],C=LN.at(-1);kij(A.x-.10,A.y+.02,A.z,A.x+.03,A.y+.03,A.z,.016,0x3a3c40,'zelazo');kij(C.x,C.y-2.9,C.z,C.x+.01,C.y+.12,C.z,.030,0x8a6b48);kij(C.x,C.y-.05,C.z,C.x+.02,C.y-1.1,C.z+.5,.018,0x8a6b48)});scena.add(stale);
    const g=new THREE.Group(),k=atan2(LN.at(-1).x-LN[0].x,LN.at(-1).z-LN[0].z);const r=X.rng(5510);
    /* każda rzecz: od, do (ułamek sznura), długość, kolor, pasy */for(const [a,b,h,c,c2,w] of [[.13,.46,.92,0xf6f1e4,0xf6f1e4,0],[.52,.63,.55,0xe9dcc0,0xb5483a,1],[.66,.77,.55,0xe9dcc0,0x3f6f8c,1],[.81,.91,.62,0xd9a441,0xd9a441,0]]){const nx=max(6,Math.round((b-a)*60)),ny=9,P_=[],K=[],I=[],K1=new THREE.Color(c),K2=new THREE.Color(c2);for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny,q=naLinie(mix(a,b,u)),f=v*(.030*sin(u*14+a*9)+.022*sin(u*31+2));P_.push(q.x+sin(k+PI/2)*f,q.y-.004-v*h*(1+.02*sin(u*9)),q.z+cos(k+PI/2)*f);const m=(w&&(abs(v-.82)<.045||abs(v-.70)<.03)?K2:K1).clone().multiplyScalar(.93+.07*sin(u*14+a*9)+(r()-.5)*.02);K.push(m.r,m.g,m.b)}
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const o=j*(nx+1)+i;I.push(o,o+nx+1,o+1,o+1,o+nx+1,o+nx+2)}const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));ge.setAttribute('color',new THREE.Float32BufferAttribute(K,3));ge.setIndex(I);ge.computeVertexNormals();const m=new THREE.Mesh(ge,MAT??=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,side:THREE.DoubleSide}));m.castShadow=m.receiveShadow=true;g.add(m)}
    g.add(...grupa(()=>{for(const t of [.135,.24,.35,.455,.525,.625,.665,.765,.815,.905]){const q=naLinie(t);daj('drewno',klocek(.010,.055,.014),q.x,q.y-.012,q.z,k,0,0,0xc9a56c)}}).children);g.visible=false;scena.add(g);pranie=g}
  let MAT=null;
  /* ---------- miejsca ---------- */
  const wprost=(q,k)=>k+(los(q.i,5)-.5)*1.1;
  function miejsce(g,q,co){const i=q.i-(g.nr?ILE-PRACZKI:0),k=GK();
    if(co==='dom'||co==='polki'&&q.i<8){const n=q.i%8,o=g_(-.51+(n%4)*.34,1.98+(n>>2)*.48-.100,.540);return{x:o.x,y:o.y,z:o.z,k:wprost(q,k),luz:0,ku:k,otw:n}}
    /* na daszku; ósma półka jest ostatnia, reszta siada wyżej */if(co==='dach'||co==='polki'){const o=g_(co==='polki'?-.54+(q.i-8)*.36:-.70+(q.i+.5)/ILE*1.40,3.165,0);return{x:o.x,y:o.y,z:o.z,k:k+(los(q.i,6)<.5?0:PI)+(los(q.i,7)-.5)*.7,luz:.035,kx:k+PI/2}}
    if(co==='murek'){const m=naPodw(1.55+i*.21,5.93,0);return{x:m.x,y:PODW.y+.47,z:m.z,k:m.k+(los(q.i,8)<.6?0:PI)+(los(q.i,9)-.5)*.8,luz:.06,kx:DOM_P.k+PI/2}}
    if(co==='sznur'){const o=naLinie([.29,.575,.72][i%3]);return{x:o.x,y:o.y+.004,z:o.z,k:(i%2?0:PI)+atan2(LN.at(-1).x-LN[0].x,LN.at(-1).z-LN[0].z)+PI/2+(los(q.i,4)-.5)*.3,luz:0}}
    const c=naPodw(-.98,4.22,0);for(let j=0;j<9;j++){const a=(i+j*.37)*2.4,r=.20+.52*Math.sqrt((i+.5)/g.n),x=c.x+cos(a)*r,z=c.z+sin(a)*r;if(j<8&&X.przeszkody.some(o=>!o.zywy&&hypot(o.x-x,o.z-z)<(o.r||.3)*.8+.06))continue;return{x,y:PODW.y+.012,z,k:los(q.i,8)*6.28,luz:9,plac:{x:c.x,z:c.z,r:.62}}}}
  const karmi=()=>['salva','quique'].some(id=>{const q=npc[id];return q?.zaj?.m==='palomar_m'&&hypot(q.x-GOLEBNIK.x,q.z-GOLEBNIK.z)<2.6&&(q.v_??0)<.3});
  const mokro=t=>deszcz(floor(t/24),t%24).pada>.02||deszcz(floor((t+.45)/24),(t+.45)%24).pada>.02,susi=t=>{const h=t%24;return h>WISI[0]&&h<WISI[1]&&!mokro(t)};
  function gdzie(g,t){const h=((t%24)+24)%24,m=g.nr*.12;if(h<WSTAJA+m||h>SPIA-m||mok)return'dom';if(g.ucieka>T)return g.gdzie==='ziemia'||g.gdzie==='sznur'?'dach':g.gdzie;
    if(g.nr&&pranie?.visible&&(h>10.3&&h<12.4||h>15.5&&h<16.9))return'sznur';if(!g.nr&&karmi())return'ziemia';if(h<WSTAJA+.6)return'polki';const N=floor(t/TURA);return['dach','murek','polki','dach','polki'][(N*2+g.nr+floor(N/5))%5]}
  /* ---------- loty ---------- */
  function odlec(g,cel,nagle=0,tylko=null){const n0=floor(ost/TURA)+g.nr*3,sk=g.gdzie,bl=tylko||(cel==='ziemia'||sk==='ziemia'&&!nagle)&&sk!=='sznur';g.gdzie=cel;g.lot=1;const st=los(n0,1)<.5?-1:1,[mx,mz]=morze(),R0=9.5+los(n0,3)*2.5,wys=PODW.y+7.6+los(n0,2)*3,ob=nagle?1:3;
    for(const q of B)if(q.g===g&&(!tylko||tylko(q))){const d=miejsce(g,q,cel),A=V(q.x,q.y,q.z),E=V(d.x,d.y,d.z),o=los(q.i,21)-.5,l=[A];q.schow=0;q.w=0;
      if(bl){/* z gołębnika na ziemię i z powrotem: kilka uderzeń skrzydeł */const s=A.clone().lerp(E,.5);s.y=max(A.y,E.y)+.55+.3*o;const f=.35;l.push(V(mix(A.x,E.x,.15)+mx*f,A.y+.35,mix(A.z,E.z,.15)+mz*f),s,V(mix(A.x,E.x,.85)+mx*.2,E.y+.45,mix(A.z,E.z,.85)+mz*.2))}
      else{const a0=atan2(A.x-KOLO[0],A.z-KOLO[1]),v5=sk==='sznur',w5=cel==='sznur',h=wys+o*1.8,r=R0+o*3;
        if(v5)l.push(V(A.x+.9,A.y+.8,A.z-.8),V(84,-9.5,-24),V(87,-4,-31));else l.push(V(A.x+mx*.9,A.y+.8,A.z+mz*.9),V(A.x+mx*3.2,A.y+2.7,A.z+mz*3.2));
        /* na kole od kierunku, w którym się wzbiły, do kierunku celu; trzy okrążenia */const b0=v5?atan2(87-KOLO[0],-31-KOLO[1]):a0,b1=w5?atan2(12,-3):atan2(E.x+mx*4-KOLO[0],E.z+mz*4-KOLO[1]);let da=atan2(sin(b1-b0),cos(b1-b0))*st;if(da<.5)da+=2*PI;da+=2*PI*(ob-1);const N=Math.ceil(da/.8);for(let j=1;j<N;j++){const e=j/N,a=b0+st*da*e,y=min(1,j/2,(N-j)/1.5);l.push(V(KOLO[0]+sin(a)*r,mix(PODW.y+4.4,h,y)+sin(e*9+q.f)*.35,KOLO[1]+cos(a)*r))}
        if(w5)l.push(V(88,-2,-29),V(85,-8,-24),V(81.8,E.y+1.0,-21.8),V(E.x+.35,E.y+.35,E.z-.35));else l.push(V(E.x+mx*4,E.y+2.3,E.z+mz*4),V(E.x+mx*1.25,E.y+.65,E.z+mz*1.25),V(E.x+mx*.28,E.y+.18,E.z+mz*.28))}
      l.push(E);q.tor=new THREE.CatmullRomCurve3(l,false,'centripetal');q.tor.arcLengthDivisions=l.length*8;q.dl=q.tor.getLength();q.st='lot';q.t=-(nagle?.02+.2*los(q.i,31):.1+1.1*los(q.i,n0));q.dom=d;q.s=0;q.pred=0}
    if(!cicho()){const D=hypot(GOLEBNIK.x-X.kam.position.x,GOLEBNIK.z-X.kam.position.z);if(D<22&&sk!=='sznur'&&cel!=='dom')graj('golab',.09*(1-D/22),{v:1.1})}}
  function ustaw(){for(const g of G){g.gdzie=gdzie(g,ost);g.lot=0;g.ucieka=0;for(const q of B)if(q.g===g){const d=miejsce(g,q,g.gdzie),w=g.gdzie==='dom'?1:0;Object.assign(q,d,{dom:d,st:'stoi',zl:1,t:0,v:0,px:0,bk:0,tor:null,w,schow:w})}}}
  function buduj(){if(B||!GOLEBNIK.m)return;rozwies();St=stadoPalom(ILE,cicho);B=St.B;/* biały jest jeden: o jego pióro targują się Nico i Quique */const J=[0,5,2,1,4,3,0,4,2,0,1,0];for(const q of B){q.g=G[q.i<ILE-PRACZKI?0:1];q.masc=[[1,1,1],[.62,.64,.70],[1.18,.84,.70],[.80,.82,.88],[1.35,1.30,1.22],[1.95,1.92,1.84]][J[q.i]]}}
  zawczasu('palomar',()=>[()=>buduj()]);
  /* do środka i na zewnątrz: przez otwór w ściance, tyłem nikt nie wychodzi */
  function otwor(q,dt,do_){const d=q.dom;q.w=kl((q.w||0)+(do_?1:-1)*dt/1.1,0,1);const [a,b]=[GK()+(do_?PI:0),gl(0,1,q.w)*.26];q.x=d.x-sin(GK())*b;q.z=d.z-cos(GK())*b;q.y=d.y-.012*b/.26;q.k+=atan2(sin(a-q.k),cos(a-q.k))*(1-Math.exp(-dt*9));q.krok+=dt*.24;q.gl=mix(q.gl,.2,.2);q.gk=mix(q.gk,0,.2);q.schow=q.w>=1?1:0;q.px=0;q.bk=0;q.zl=1;q.m=0}
  const naKamere=()=>hypot(X.kam.position.x-GOLEBNIK.x,X.kam.position.z-GOLEBNIK.z);
  function tyk(dt,h,dz){const t=dz*24+h;if(!B){if(!GOLEBNIK.m||!DOM_P.k)return;ost=t;buduj();if(!B)return;pranie.visible=susi(t);mok=mokro(t);ustaw()}dt=min(.1,dt);T+=dt;St.T=T;const skok=abs(t-ost)>.7||t<ost;ost=t;mok=mokro(t)?1:0;
    /* pranie pojawia się i znika, gdy nikt nie patrzy z bliska */{const c=susi(t);if(c!==pranie.visible){const x=X.kam.position.x-78.4,z=X.kam.position.z+20.2,D=hypot(x,z),k=X.kam.matrixWorld.elements;/* k[8], k[10]: przeciwnie do kierunku patrzenia */if(skok||D>26||D>5&&(k[8]*x+k[10]*z)/D<.2)pranie.visible=c}}
    if(skok)ustaw();const w=naKamere()<120&&!ja.jask;for(const n in St.M)St.M[n].visible=w;if(!w){for(const g of G)if(g.lot||g.gdzie!==gdzie(g,t)){ustaw();break}return}
    /* kto z osób grających teraz biegnie */const bieg=[];for(const o of ludzie()){const b=BIEG[o.nr]??={x:o.x,z:o.z,v:0};if(dt>0)b.v=mix(b.v,min(12,hypot(o.x-b.x,o.z-b.z)/dt),1-Math.exp(-dt*6));b.x=o.x;b.z=o.z;if(b.v>2.9)bieg.push(o)}
    for(const g of G){const M_=B.filter(q=>q.g===g),leci=M_.some(q=>q.st==='lot');g.lot=leci;if(leci)continue;const cel=gdzie(g,t);
      if(cel!==g.gdzie){if(g.gdzie==='dom'){/* najpierw wszystkie wychodzą na półki */if(M_.some(q=>q.w>0)){g.wyj=1;for(const q of M_)if((g.op=(g.op||0)+dt)>los(q.i,51)*2.5)otwor(q,dt,0);continue}g.wyj=0;g.op=0}
        if(cel==='dom'&&g.gdzie==='polki'){/* kto siedzi na daszku, sfruwa na półkę */odlec(g,'dom',0,q=>q.i>7);for(const q of M_)if(q.i<8)q.dom=miejsce(g,q,'dom')}else odlec(g,cel);continue}
      /* płoszy je ten, kto biegnie, i Bruno, gdy się rozpędzi */if((g.gdzie==='ziemia'||g.gdzie==='sznur')&&!(g.ucieka>T)){const b=pies(),kto=bieg.some(o=>M_.some(q=>hypot(q.x-o.x,q.z-o.z)<1.7&&abs(q.y-(o.y||0))<2.6))||b&&b.v>1.5&&M_.some(q=>hypot(q.x-b.x,q.z-b.z)<1.1);if(kto){g.ucieka=T+16;odlec(g,'dach',1)}}}
    const os=ludzie(),b=pies();for(const q of B){if(q.st==='lot'){St.lec(q,dt);continue}if(q.g.gdzie==='dom'){if(!q.g.wyj){q.op=(q.op??(q.i>7?2.6:0)+los(q.i,52)*2.4)-dt;if(q.op<0||q.w>0)otwor(q,dt,1);else St.siedz(q,dt,false,null)}continue}q.op=undefined;
      let kto=null;if(q.dom.plac){for(const o of [...os,...['salva','quique','nuria'].map(i=>npc[i]),b])if(o&&hypot(o.x-q.x,o.z-q.z)<(o===b?.62:.42))kto=o}St.siedz(q,dt,false,kto)}
    St.rysuj()}
  /* ---------- rozmowy, zdjęcia ---------- */
  for(const id in WIEDZA){const W_=WIEDZA[id],s=W_.slyszy;W_.slyszy=t=>s?.(t)||oPalomas(id,t)||null}
  const widac=()=>B&&St.M.cialo.visible?B.filter(q=>!q.schow):[],kd=q=>hypot(q.x-X.kam.position.x,q.y-X.kam.position.y,q.z-X.kam.position.z);
  return{tyk,
    oferty(daje,patrzy,of,wn){if(wn)return;for(const q of widac()){if(q.st==='lot'||kd(q)>14)continue;const a=patrzy(q.x,q.y+.16,q.z,14,.20,[.15,.18,.15]);if(!a)continue;patrzy.p=[q.x,q.y-.2,q.z];daje(a*.9,()=>of('la paloma','gołąb','Mira la paloma',()=>{(P.palomar??={o:{}}).v=1;zapisz();const l=q.g.gdzie==='sznur'?MIRA_P.sznur:q.g.gdzie==='ziemia'?MIRA_P.ziemia:MIRA_P.dach;poznaj('la paloma','gołąb',l[floor(T)%l.length])}))}},
    opcje(id){const l=O_PALOMAS[id];if(!l||!B)return[];const m=P.palomar??={o:{}},o=m.o,i=l.findIndex(([w],j)=>!o[id+j]&&(w==='sznur'?!!pranie?.visible||m.v:1));if(i<0||o.kiedy===S().dz+id)return[];const [,es,pl,a,b]=l[i];return[{es,pl,f:()=>{o[id+i]=1;o.kiedy=S().dz+id;zapisz();mow(id,a,b)}}]},
    cele(){const l=[],L_=widac();if(pranie?.visible&&LN){const q=naLinie(.3);if(q.distanceTo(X.kam.position)<26){l.push({es:'la sábana',pl:'prześcieradło',p:V(q.x,q.y-.45,q.z),r:.4,dal:26});l.push({es:'la ropa tendida',pl:'rozwieszone pranie',p:V(...naLinie(.7).add(V(0,-.3,0)).toArray()),r:.45,dal:26})}}
      let n=null,m=26;for(const q of L_)if(q.st!=='lot'){const e=kd(q);if(e<m){m=e;n=q}}if(n)l.push({es:'la paloma',pl:'gołąb',p:V(n.x,n.y+.17,n.z),r:.14,zyje:1,cienkie:1,dal:26});const lot=L_.filter(q=>q.st==='lot'&&q.t>1);if(lot.length>5){const c=V();for(const q of lot)c.add(p.set(q.x,q.y,q.z));c.multiplyScalar(1/lot.length);l.push({es:'la bandada',pl:'stado (ptaków)',p:c,r:1.6,zyje:1,dal:70,zd:['La bandada da vueltas sobre la cuesta.','Stado krąży nad skarpą.']})}
      const c=n=>L_.find(b=>b.st===n&&kd(b)<18),g=c('gruch'),z=c('czysci'),d=c('dziob');if(g)l.push({es:'arrullar',pl:'gruchać',zd:['La paloma arrulla y se inclina.','Gołąb grucha i się kłania.'],p:V(g.x,g.y+.2,g.z),r:.1,zyje:1,czyn:1,dal:18});if(z)l.push({es:'limpiarse las plumas',pl:'czyścić sobie pióra',zd:['La paloma se limpia las plumas.','Gołąb czyści sobie pióra.'],p:V(z.x,z.y+.16,z.z),r:.1,zyje:1,czyn:1,dal:18});if(d)l.push({es:'picotear',pl:'dziobać',zd:['La paloma picotea el grano.','Gołąb dziobie ziarno.'],p:V(d.x,d.y+.1,d.z),r:.1,zyje:1,czyn:1,dal:18});return l},
    stan:()=>B&&{g:G.map(g=>[g.gdzie,!!g.lot,g.ucieka>T]),b:B.map(q=>[q.st,+q.x.toFixed(2),+q.y.toFixed(2),+q.z.toFixed(2),q.schow?1:0]),pranie:pranie.visible,mok,karmi:karmi()},test:{G,get B(){return B},odlec:(i,c)=>odlec(G[i],c),ustaw}}}
