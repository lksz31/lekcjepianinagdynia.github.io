/* Rozwożenie po znajomych. María chodzi z kanką po trzech domach dziennie: pod drzwiami od rana czeka pusty dzbanek, a obok zapłata
   (chleb, jajka, zioła, moneta – każdy płaci tym, co ma). Pedro co kilka dni kroi w suszarni wędlinę i wiesza paczki przy drzwiach,
   a długi liczy węzłami na sznurze. Kto, kiedy i do kogo idzie, wynika z numeru dnia; ruch każde urządzenie liczy samo. */
import {graj} from './nagrania.js';
import * as X from './silnik.js';
import * as W from './swiat.js';
import {DOMY} from './izby.js';
import {bulto} from './bultos.js';
import {SECA} from './obora.js';
import {kapiel} from './bano-dane.js';
import {cenaDla} from './handel.js';
const {THREE,V,daj,grupa,klocek,walec,toczony,kl,scena,w,macierz,rng}=X,{sin,cos,PI,max,min,hypot,floor}=Math;
const gl=t=>{t=kl(t);return t*t*(3-2*t)};
/* po której stronie drzwi stoi dzbanek (metry w lewo od osi drzwi, patrząc od progu na zewnątrz) */
const BOK={paco:1.05,maria:-1.05,ines:-1.05,luz:1.05,luis:-1.05,duende:1.05,kram:1.05,pedro:1.05,rosa:-1.05};
const RZ_={
  paco:{z:'pan',mowi:[['Paco me paga con pan. Yo le pago con leche. Ya nadie sabe quién debe a quién.','Paco płaci mi chlebem, a ja jemu mlekiem. Nikt już nie wie, kto komu jest winien.'],['El pan de Paco todavía está caliente. Esta casa siempre la dejo para el final, y nunca aguanto.','Chleb Paca jest jeszcze ciepły. Ten dom zawsze zostawiam na koniec i nigdy nie wytrzymuję.']]},
  ines:{z:'monety',mowi:[['Inés deja el dinero justo. Siempre. Da un poco de miedo.','Inés zostawia dokładnie odliczone pieniądze. Zawsze. Trochę to straszne.']]},
  luz:{z:'ziola',mowi:[['Luz me deja hierbas para dormir. Se las doy a las vacas, y duermen mejor que yo.','Luz zostawia mi zioła na sen. Daję je krowom i śpią lepiej ode mnie.']]},
  luis:{z:'monety',mowi:[['Luis cuenta las monedas tres veces. Y siempre falta una.','Luis liczy monety trzy razy. I zawsze jednej brakuje.']]},
  duende:{z:'kwiat',mowi:[['Duende me deja una flor. Con flores no se compra pienso, pero bueno.','Duende zostawia mi kwiatek. Za kwiatki nie kupi się paszy, no ale cóż.']]},
  rosa:{z:'jajka',mowi:[['Rosa paga con huevos. Salimos ganando las dos.','Rosa płaci jajkami. Obie na tym zyskujemy.']]},
  kram:{z:'tomates',mowi:[['Lola paga con tomates. De los feos, que son los buenos.','Lola płaci pomidorami. Tymi brzydkimi, bo te są dobre.']]},
  pedro:{z:'',mowi:[['Pedro hoy no ha dejado nada. Mañana dejará el doble, ya verás.','Pedro nic dziś nie zostawił. Jutro zostawi dwa razy tyle, zobaczysz.']]}};
const TRASY=[['paco','ines','luz'],['luis','kram','duende'],['pedro','rosa','luis'],['ines','luz','kram'],['paco','pedro','duende'],['rosa','kram','luis']];
const MIESO=[['maria','ines','paco'],['luis','kram','rosa'],['paco','maria','luz']];
const PEDRO=[['Las deudas las cuento con nudos. Un nudo, una deuda. No falla nunca.','Długi liczę na węzły. Jeden węzeł, jeden dług. To nigdy nie zawodzi.'],['Lo cuelgo alto, que los gatos también tienen hambre.','Wieszam wysoko, bo koty też są głodne.'],['Quien ayuda en la matanza come jamón todo el año.','Kto pomaga przy świniobiciu, ten cały rok je szynkę.']];
/* rozkład dnia: null, gdy ktoś tego dnia robi co innego (wózek, kąpiel w jeziorze) */
export function runda(id,dz){if(id==='maria'){if(dz%6===1||dz%6===5)return null;return{t0:kapiel(dz).includes('maria')?10.7:8.45,l:TRASY[(dz+floor(dz/6))%TRASY.length]}}
  if(id==='pedro'){if(dz%5!==2)return null;return{t0:9.95,kroi:9.3,l:MIESO[floor(dz/5)%MIESO.length]}}return null}
const STOL={x:SECA.x-.92,z:SECA.z+.28,k:0},ILE={maria:6.5,pedro:3.6};

export function stworzReparto(G){
  const {npc,ja,P,LUDZIE,zapisz,mow,rzuca,doSiebie,poznaj,DZ}=G,S=()=>G.S();let T=0,mod=null;const st={maria:null,pedro:null},_i=new THREE.Matrix4(),_a=V(),_b=V(),dal=(x,z)=>hypot(x-ja.x,z-ja.z);
  const slych=(n,g,q,o)=>{const d=dal(q.x,q.z);if(d<13)graj(n,g*(1-d/13)**1.3,o)};
  /* miejsce przy drzwiach: dzbanek pod ścianą i ten, kto przy nim staje */
  const GDZ={},gdzie=c=>GDZ[c]??=(()=>{const p=DOMY[c]?.prog||W.DRZWI[c],s=sin(p.k),o=cos(p.k),b=BOK[c],f=(a,q)=>({x:p.x-s*a+o*q,z:p.z-o*a-s*q}),j=f(1.70,b),y=W.grunt(j.x,j.z,W.ziemia(j.x,j.z)+.5);return{...j,y,k:p.k,st:{...f(1.05,b),k:p.k+PI},pk:f(1.87,b>0?.80:-.80)}})();
  /* ---------- modele ---------- */
  const zaplata={pan(){daj('gladki',new THREE.SphereGeometry(.10,18,12).scale(1.25,.62,.9),0,.062,0,.5,0,0,0xb87838);for(const e of [-.05,0,.05])daj('kolor',klocek(.012,.006,.11),e,.120-Math.abs(e)*.25,0,.5,0,0,0xe8cfa0)},
    monety(){for(let i=0;i<4;i++)daj('metal',walec(.016,.016,.0035,16),(i%2)*.034-.017+.004*i,.002+(i===3?.004:0),floor(i/2)*.032-.016,0,i===3?.12:0,0,0xc9a24a)},
    ziola(){for(let i=0;i<16;i++)daj('kolor',walec(.0016,.0022,.17+.02*(i%3),5),0,.012+(i%4)*.006,(i%4-1.5)*.007,0,0,PI/2+(i%5-2)*.05,0x6f8a4a);for(let i=0;i<22;i++)daj('kolor',new THREE.SphereGeometry(.008,6,5).scale(1.4,.8,1),-.07-(i%5)*.012,.014+(i%4)*.008,(i%7-3)*.007,i,0,0,i%3?0x8ea860:0x8a6fb0);daj('lina',new THREE.TorusGeometry(.016,.003,5,12).rotateY(PI/2),.03,.020,0,0,0,0,0xd8c8a0)},
    kwiat(){daj('kolor',walec(.0022,.0028,.20,6),0,.008,0,0,0,PI/2,0x5f8a3a);for(let i=0;i<7;i++){const a=i/7*6.283;daj('kolor',new THREE.SphereGeometry(.013,8,6).scale(.35,1.4,.9),-.108,.022+.022*cos(a),.022*sin(a),0,a,0,0xe86a8a)}daj('kolor',new THREE.SphereGeometry(.011,8,6),-.112,.022,0,0,0,0,0xf0c040)}};
  function zrobDzban(c){const g=new THREE.Group(),kol={paco:0xc8763c,ines:0xe8dcc4,luz:0x9a86b4,luis:0xd8cbb0,duende:0x7fa06a,rosa:0xe0a070,kram:0x5f92b0,pedro:0xb06a3c}[c];
    g.add(grupa(()=>{daj('gladki',toczony([[0,0],[.075,0],[.108,.05],[.118,.11],[.098,.175],[.068,.215],[.070,.245],[.084,.262],[.074,.262],[.060,.243],[.058,.215],[.02,.205],[0,.205]],30),0,0,0,0,0,0,kol);daj('gladki',new THREE.TorusGeometry(.062,.012,8,18,PI*1.1),.090,.165,0,0,0,-PI/2+.05,kol)}));
    const bi=grupa(()=>{daj('gladki',walec(.056,.056,.004,22),0,.222,0,0,0,0,0xfdfaf0)}),sz=grupa(()=>{const q=new THREE.CircleGeometry(.125,30,0,6.2832),p=(()=>{const z=new THREE.RingGeometry(.001,.128,30,8).rotateX(-PI/2),a=z.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getZ(i),r=hypot(x,y),k=Math.atan2(y,x);a.setY(i,.268-max(0,r-.080)*1.15+.006*sin(k*7)*max(0,r-.075)/.05)}z.computeVertexNormals();return z})();void q;daj('kolor',p,0,0,0,0,0,0,0xf4efe2);daj('lina',new THREE.TorusGeometry(.084,.0035,6,28).rotateX(PI/2),0,.246,0,0,0,0,0xb8503c)}),
      za=new THREE.Group();const z=RZ_[c].z;if(zaplata[z])za.add(grupa(zaplata[z]));else if(z==='jajka')za.add(bulto('huevo',4));else if(z==='tomates')za.add(bulto('tomate',3));za.position.set(.27*(BOK[c]>0?1:-1),0,.02);bi.visible=sz.visible=false;g.add(bi,sz,za);const q=gdzie(c);g.position.set(q.x,q.y,q.z);g.rotation.y=q.k;g.visible=false;scena.add(g);return{g,bi,sz,za}}
  const paczka=()=>{const p=new THREE.CylinderGeometry(.052,.062,.24,9,5).toNonIndexed(),r=rng(4),a=p.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),u=1+.06*sin(y*40+x*30);a.setXYZ(i,x*u,y,z*u*.8)}p.computeVertexNormals();void r;daj('kolor',p,0,-.20,0,0,0,0,0xd6bf94);daj('lina',new THREE.TorusGeometry(.060,.0035,6,20).rotateX(PI/2).scale(1,1,.82),0,-.17,0,0,0,0,0xe8dcc0);daj('lina',new THREE.TorusGeometry(.062,.0035,6,20).rotateX(PI/2).scale(1,1,.82),0,-.26,0,0,0,0,0xe8dcc0);daj('lina',walec(.0035,.0035,.09,5),0,-.045,0,0,0,0,0xe8dcc0)};
  function zrobPaczke(c){const q=gdzie(c),g=grupa(()=>{paczka();daj('zelazo',walec(.006,.006,.06,6).rotateX(PI/2),0,0,-.02,0,0,0,0x4a4640)});g.position.set(q.pk.x,q.y+1.50,q.pk.z);g.rotation.y=q.k;g.visible=false;scena.add(g);return{g}}
  function buduj(){mod={dz:{},pa:{}};mod.kan=grupa(()=>{daj('gladki',toczony([[0,0],[.088,0],[.100,.02],[.100,.20],[.066,.255],[.058,.285],[.070,.298],[.060,.298],[.050,.283],[0,.27]],28),0,0,0,0,0,0,0xb8bec4);daj('metal',new THREE.TorusGeometry(.092,.0055,7,26,PI),0,.262,0,0,0,0,0x8a9298);daj('drewno',walec(.013,.013,.075,10).rotateZ(PI/2),0,.354,0,0,0,0,0x9a6a40)});mod.kan.visible=false;scena.add(mod.kan);
    mod.str=new THREE.Mesh(new THREE.CylinderGeometry(.006,.010,1,8).translate(0,-.5,0),new THREE.MeshStandardMaterial({color:0xfdfaf2,roughness:.3}));mod.str.visible=false;scena.add(mod.str);
    mod.kosz=grupa(()=>{const r=rng(9);for(let j=0;j<7;j++){const y=.018+j*.026,a=.13+j*.006;daj('lina',new THREE.TorusGeometry(a,.013,6,26).rotateX(PI/2),0,y,0,0,0,0,j%2?0xb8904e:0xa57c40)}daj('kolor',walec(.13,.12,.014,24),0,.008,0,0,0,0,0x9a733c);daj('lina',new THREE.TorusGeometry(.165,.010,7,24,PI),0,.185,0,0,0,0,0x8f6a38);for(const e of [-1,0,1])w(macierz(e*.075,.30,(r()-.5)*.03,r()*3,0,1.25+e*.2),paczka)});mod.kosz.visible=false;scena.add(mod.kosz);
    /* sznur długów: węzły przy wejściu do suszarni */
    const n=5+S().dz%4;mod.sz=grupa(()=>{daj('lina',walec(.005,.005,.86,6),0,-.43,0,0,0,0,0xd8c8a0);for(let i=0;i<n;i++)daj('lina',new THREE.SphereGeometry(.0135,8,6).scale(1,.85,1),.001,-.12-i*.075,0,i,0,0,0xcdbb90);daj('zelazo',walec(.006,.006,.05,6).rotateX(PI/2),0,0,.01,0,0,0,0x4a4640)});mod.sz.position.set(SECA.x-.62,SECA.y+1.72,SECA.z-1.35-.085);scena.add(mod.sz)}
  /* ---------- zajęcia ---------- */
  const zP={cicho:1,v:['verter','nalewać, przelewać'],zd:['María está vertiendo la leche en la jarra.','María nalewa mleko do dzbanka.'],k:[0,.45,.50],rz:{},r:t=>({poch:.42+.01*sin(t*1.3),skok:-.02,obr:0,l:-1.0,p:-1.1})};
  const zK={cicho:1,v:['colgar','wieszać'],zd:['Pedro está colgando un paquete junto a la puerta.','Pedro wiesza paczkę przy drzwiach.'],k:[0,1.2,.40],rz:{},r:t=>({poch:.02,l:-.2,p:-2.2+.05*sin(t*5)})};
  const zC={cicho:1,v:['cortar','kroić'],zd:['Pedro está cortando la carne curada.','Pedro kroi suszone mięso.'],k:[0,.92,.46],rz:{noz(){daj('zelazo',klocek(.20,.030,.003).rotateX(PI/2),.10,0,0,0,0,0,0xc8d0d4);daj('drewno',klocek(.11,.022,.026),-.05,0,0,0,0,0,0x4a3422)},plastry(){for(let i=0;i<7;i++)daj('gladki',walec(.040,.040,.006,16),-.02+i*.012,.004+i*.004,.01*sin(i*2),0,0,.25,0xb8584a)}},
    r(t,u){const c=t*2.4,s=sin(c);u.noz.position.set(-.10,.955+.035*max(0,s),.50+.05*cos(c));u.noz.rotation.set(0,PI/2+.15,0);u.plastry.position.set(.02,.885,.62);u.chwyt(2,-.05,.01,0,u.noz);u.chwyt(1,.14,.98,.50);return{poch:.20+.02*s,l:-.9,p:-1.0}}};
  /* ---------- plan ---------- */
  function plan(id,C){if(C.proba||id!=='maria'&&id!=='pedro')return null;const s=st[id];if(!s||!s.r||s.kon)return null;const {t0,kroi,l}=s.r;if(id==='maria'&&G.pranie?.('maria'))return null;
    if(kroi&&C.h>=kroi&&C.h<t0)return{...STOL,pilne:1,dokl:1,zaj:zC};if(C.h<t0||C.h>t0+2.4)return null;const c=l[s.i];if(!c)return null;const g=gdzie(c).st;return{x:g.x,z:g.z,k:g.k,pilne:1,dokl:1,v:1.45,zaj:id==='maria'?zP:zK}}
  function dzien(id){const dz=S().dz,r=runda(id,dz),s=st[id]={dz,r,i:0,t:0,f:0,zr:{},kon:0};if(r&&S().h>r.t0+1.3){s.kon=1;for(const c of r.l)s.zr[c]=r.t0+.8}return s}
  function tyk(dt){T+=dt;if(!S())return;if(!mod)buduj();const h=S().h,dz=S().dz;
    for(const id of ['maria','pedro']){let s=st[id];if(!s||s.dz!==dz&&h>5)s=dzien(id);const q=npc[id];if(!s.r||!q)continue;const {t0,l}=s.r,Z=id==='maria'?zP:zK;s.robi=0;
      if(!s.kon&&h>=t0){const c=l[s.i],g=c&&gdzie(c);if(!c)s.kon=1;else{const tu_=q.zaj===Z&&hypot(q.x-g.st.x,q.z-g.st.z)<.3&&!(q.przerwa>0);
          if(tu_&&(!q.jest||(q.zajS||0)>.6)){s.robi=1;const p=s.t;s.t+=dt;const po=a=>p<a&&s.t>=a;
            if(id==='maria'){if(po(1.0))slych('leje',.13,q,{v:1.1,dl:2.6});if(po(4.0)){s.zr[c]=h;slych('wesz',.05,q,{v:1.2})}if(po(4.7)&&dal(q.x,q.z)<8&&!G.rozm(id)){const m=RZ_[c].mowi;rzuca('maria',...m[floor(dz/6)%m.length])}}
            else{if(po(1.3)){s.zr[c]=h;slych('szelest',.09,q,{v:.8})}if(po(2.0)&&dal(q.x,q.z)<8&&!G.rozm(id))rzuca('pedro',...PEDRO[s.i%PEDRO.length])}
            if(s.t>=ILE[id]){s.t=0;s.i++;q.zaj=null;q.mysl=.2;if(s.i>=l.length)s.kon=1}}
          /* ktoś zatrzymał ich na długo: resztę roznoszą, gdy nikt nie patrzy */
          if(h>t0+2.4){for(const e of l)if(s.zr[e]===undefined&&dal(gdzie(e).x,gdzie(e).z)>25)s.zr[e]=h;s.kon=1}}}
      for(const c of l){const g=gdzie(c),d=dal(g.x,g.z),z=s.zr[c],bl=d<46&&!ja.jask;
        if(id==='maria'){let M=mod.dz[c];if(!M&&bl)M=mod.dz[c]=zrobDzban(c);if(!M)continue;/* dzbanek stawia się rano, a pełny znika, gdy ktoś go weźmie do domu */if(z!==undefined&&!s['w'+c]&&(h>z+1.1&&(d>13||h>z+4)))s['w'+c]=1;const jest=h>6.1&&h<20&&!s['w'+c];M.g.visible=bl&&jest;const tu_=s.robi&&l[s.i]===c;M.bi.visible=z!==undefined||tu_&&s.t>1.2;M.bi.position.y=z!==undefined?0:-.15*(1-kl((s.t-1.1)/2.4));M.sz.visible=z!==undefined;M.za.visible=z===undefined||tu_&&s.t<4.4}
        else{let M=mod.pa[c];if(!M&&bl&&z!==undefined)M=mod.pa[c]=zrobPaczke(c);if(!M)continue;if(z!==undefined&&!s['w'+c]&&h>z+1.4&&(d>13||h>z+5))s['w'+c]=1;M.g.visible=bl&&z!==undefined&&!s['w'+c]}}}
    /* dzbanki i paczki z innych dni chowają się */
    for(const [m,id] of [[mod.dz,'maria'],[mod.pa,'pedro']])for(const c in m)if(!st[id]?.r?.l.includes(c))m[c].g.visible=false;
    mod.sz.visible=dal(SECA.x,SECA.z)<20}
  /* kanka i kosz w łapach (po ustawieniu postaci) */
  const reka=(q,j,p,s=1)=>{const C=q.b.chw[j];_b.copy(p).applyMatrix4(_i);if(C.w<.05)C.p.copy(_b);else C.p.lerp(_b,.55);C.w=max(C.w,s)};
  function lapy(){if(!mod)return;const h=S().h;for(const id of ['maria','pedro']){const s=st[id],q=npc[id],o=id==='maria'?mod.kan:mod.kosz,akt=s?.r&&!s.kon&&h>=s.r.t0&&q?.jest&&!q.iz&&!q.wDomu&&!G.pranie?.(id);o.visible=!!akt;if(id==='maria')mod.str.visible=false;if(!akt)continue;
      q.b.m.updateMatrixWorld();_i.copy(q.b.m.matrixWorld).invert();const k=q.k+(q.obrW||0),S_=sin(k),C_=cos(k),pt=(a,b,f,o_)=>o_.set(q.x+a*C_+f*S_,q.y+b,q.z-a*S_+f*C_),hh=(LUDZIE[id].h||1.6)/1.6;
      if(id==='maria'&&s.robi){const g=gdzie(s.r.l[s.i]),u=gl(s.t/.9)*(1-gl((s.t-3.7)/.6)),a=1.35*u;/* wylot kanki nad dzbankiem */_a.set(g.x+S_*-.10,g.y+.40+.10*(1-u),g.z+C_*-.10);const px=_a.x-S_*.27*sin(a)*1,pz=_a.z-C_*.27*sin(a),py=_a.y-.0-.27*cos(a)*1+.12*(1-u)*0;o.position.set(px,py,pz);o.rotation.set(0,k,0,'YXZ');o.rotation.x=a;
        const le=s.t>1.0&&s.t<3.7;mod.str.visible=le;if(le){mod.str.position.set(g.x,g.y+.385,g.z);mod.str.scale.set(1,.16,1)}for(const e of [0,1]){_a.set(0,e?.24:.06,0).applyEuler(o.rotation).add(o.position);_a.x+=(e?-1:1)*C_*.085;_a.z-=(e?-1:1)*S_*.085;reka(q,e,_a)}continue}
      const ch=sin(q.krok*2.2)*(q.ide||0),lew=id==='maria'?-1:1;pt(lew*.36*hh,(.60+.02*Math.abs(ch))*hh,.06+.05*ch,_a);if(id==='pedro'&&s.robi)pt(.36*hh,.62*hh,.08,_a);o.rotation.set(.10*ch,k,0,'YXZ');o.position.set(_a.x,_a.y-(id==='maria'?.36:.35),_a.z);reka(q,lew<0?1:0,_a);
      if(id==='pedro'&&s.robi&&s.t<2.2){const g=gdzie(s.r.l[s.i]);_a.set(g.pk.x+sin(g.k)*.06,g.y+1.44,g.pk.z+cos(g.k)*.06);reka(q,1,_a)}}}
  /* ---------- klikanie, rozmowy, zdjęcia ---------- */
  function oferty(daje,patrzy,of,wn){if(!mod||wn&&wn!=='establo'||ja.jask)return;const m=st.maria,p=st.pedro;
    if(m?.r)for(const c of m.r.l){const M=mod.dz[c];if(!M?.g.visible)continue;const g=gdzie(c),z=m.zr[c]!==undefined;daje(patrzy(g.x,g.y+.14,g.z,2.5,.2,[.13,.16,.13]),()=>of('la jarra','dzbanek','Mira',()=>{poznaj('la jarra','dzbanek',null,true);doSiebie(z?`Leche para ${LUDZIE[c].i}. Aquí nadie toca lo que no es suyo.`:c==='pedro'?'Una jarra vacía, y nada al lado.':'Una jarra vacía, y el pago al lado. Alguien espera leche.')}))}
    if(p?.r)for(const c of p.r.l){const M=mod.pa[c];if(!M?.g.visible)continue;const g=M.g.position;daje(patrzy(g.x,g.y-.2,g.z,2.5,.2,[.10,.16,.10]),()=>of('el paquete','paczka','Mira',()=>{poznaj('el paquete','paczka',null,true);doSiebie(`Huele a pimentón. Es para ${LUDZIE[c].i}.`)}))}
    if(dal(SECA.x,SECA.z)<5){const g=mod.sz.position;daje(patrzy(g.x,g.y-.4,g.z,2.6,.22,[.08,.45,.08])*.95,()=>of('el nudo','węzeł','Mira',()=>{poznaj('el nudo','węzeł',null,true);P.nudo=P.nudo||1;zapisz();doSiebie('Una cuerda llena de nudos. Alguien cuenta algo así.')}))}}
  const kup=(id,rz,c,tak,nie)=>[{es:'Me lo llevo.',pl:'Biorę.',f(){if(P.monety<c)return mow(id,...nie);P.monety-=c;G.zrob('handel',{s:id,za:c});P.plecak[rz]=(P.plecak[rz]||0)+1;(P.kup??={})[rz]=S().dz;zapisz();DZ.moneta();DZ.wez();mow(id,...tak)}},{es:'Hoy no, gracias.',pl:'Dziś nie, dziękuję.',f(){mow(id,'Como quieras.','Jak chcesz.')}}];
  const IL=n=>['','una moneda','dos monedas','tres monedas','cuatro monedas','cinco monedas','seis monedas','siete monedas','ocho monedas','nueve monedas','diez monedas','once monedas','doce monedas','trece monedas','catorce monedas','quince monedas','dieciséis monedas','diecisiete monedas'][n]||n+' monedas',ILP=n=>n===1?'jedna moneta':n%10>1&&n%10<5&&(n<10||n>20)?n+' monety':n+' monet';
  function opcje(id){const o=[],dz=S().dz;if(id==='maria')o.push({es:'¿Me vendes una jarra de leche?',pl:'Sprzedasz mi dzbanek mleka?',f(){if(P.kup?.leche===dz)return mow('maria','Por hoy no queda. Lo demás ya tiene dueño.','Na dziś już nie ma. Reszta jest zamówiona.');const c=cenaDla(G.rzecz('leche')[3],G.poziom('maria'));mow('maria',`Sí. Son ${IL(c)}, y me devuelves la jarra.`,`Tak. ${ILP(c)}, a dzbanek mi oddasz.`,kup('maria','leche',c,['Aquí tienes. Bébela hoy, que mañana ya es otra cosa.','Proszę. Wypij dzisiaj, bo jutro to już będzie co innego.'],['No te llega. Otro día.','Nie wystarczy ci. Innym razem.']))}});
    if(id==='pedro'){o.push({es:'¿Me vendes un poco de jamón?',pl:'Sprzedasz mi trochę szynki?',f(){if(P.kup?.jamon===dz)return mow('pedro','Ya te he cortado hoy. Un jamón tiene que durar hasta enero.','Już ci dziś kroiłem. Szynka musi wystarczyć do stycznia.');const c=cenaDla(G.rzecz('jamon')[3],G.poziom('pedro'));mow('pedro',`Un poco, sí. ${IL(c)[0].toUpperCase()+IL(c).slice(1)}. Fino, que así sabe más.`,`Trochę tak. ${ILP(c)}. Cienko, bo tak lepiej smakuje.`,kup('pedro','jamon',c,['Toma. Y no se lo enseñes a los gatos.','Masz. I nie pokazuj tego kotom.'],['Con eso no llega. Vuelve cuando tengas más.','To za mało. Wróć, jak będziesz mieć więcej.']))}},
      {es:'¿De dónde viene el jamón?',pl:'Skąd się bierze szynka?',f(){mow('pedro','De la matanza. En enero, con el frío, nos juntamos todos y dura un día entero. Luego vienen la sal, el aire y mucha paciencia.','Ze świniobicia. W styczniu, kiedy jest zimno, zbieramy się wszyscy i trwa to cały dzień. Potem jest sól, powietrze i dużo cierpliwości.')}});
      if(P.nudo)o.push({es:'¿Qué significan los nudos?',pl:'Co znaczą węzły?',f(){P.nudo=2;zapisz();poznaj('la deuda','dług',null,true);mow('pedro','Son las deudas. Cada vecino tiene su cuerda, y cuando paga, le deshago un nudo. Antes teníamos otra manera, pero esta no se borra.','To długi. Każdy sąsiad ma swój sznur, a kiedy płaci, rozwiązuję mu jeden węzeł. Kiedyś robiliśmy to inaczej, ale tego nic nie zmaże.')}})}
    return o}
  function cele(){if(!mod)return[];const l=[],e=(es,pl,x,y,z,r,o)=>{const p=V(x,y,z);l.push({es,pl,p,q:p,r,...o})};for(const c in mod.dz){const M=mod.dz[c];if(!M.g.visible)continue;const g=gdzie(c);if(dal(g.x,g.z)>16)continue;e('la jarra','dzbanek',g.x,g.y+.13,g.z,.13,{dal:14});if(M.za.visible){const z=RZ_[c].z,n={pan:['el pan','chleb'],monety:['la moneda','moneta'],ziola:['la hierba','zioło, trawa'],kwiat:['la flor','kwiat'],jajka:['el huevo','jajko'],tomates:['el tomate','pomidor']}[z];if(n){M.za.getWorldPosition(_a);e(...n,_a.x,_a.y+.04,_a.z,.07,{dal:7})}}}
    for(const c in mod.pa){const M=mod.pa[c];if(M.g.visible){const g=M.g.position;e('el paquete','paczka',g.x,g.y-.2,g.z,.12,{dal:14})}}if(mod.kan.visible){const g=mod.kan.position;e('la lechera','kanka na mleko',g.x,g.y+.15,g.z,.14,{dal:16,zyje:1})}if(mod.sz.visible)e('el nudo','węzeł',mod.sz.position.x,mod.sz.position.y-.35,mod.sz.position.z,.12,{dal:7});return l}
  return{tyk,lapy,plan,oferty,opcje,cele,stan:()=>st,gdzie}}
export const SLOWA_ROZNOSZENIA=()=>[['verter','nalewać, przelewać'],['colgar','wieszać'],['cortar','kroić'],['la jarra','dzbanek'],['el paquete','paczka'],['el nudo','węzeł'],['la deuda','dług'],['la lechera','kanka na mleko'],['el jamón','szynka dojrzewająca']];
