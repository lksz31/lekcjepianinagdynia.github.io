/* Zamki w drzwiach domów: klucz, dziurka od klucza, wizjer i to, co się dzieje po zapukaniu (życzenie OP: „niech faktycznie postacie
   zamykaja drzwi na klucz”). Kto wychodzi albo kładzie się spać, staje przy drzwiach, wyjmuje klucz, przekręca go i chowa.
   Stan trzyma gospodarz w S.cer ({'luis':1}): 1 – zamknięte, klucz ma domownik; 2 – zamknięte od środka, klucz tkwi w zamku.
   Ruch każde urządzenie liczy u siebie. Od środka zawsze da się wyjść. Całość napędza goscina.js, tabele są w puertas-dane.js. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {DOMY,drogaWDomu} from './izby.js';
import {BEZ_ZAMKA,MIRILLA,W_DZIEN,NAPRAWIONY,WYJMUJE,VOY,COCINA,LAVADO,NIKOGO,OTRO,VEO,LLAVE,OJO,OJO_ODP,DENTRO,ABIERTA,PO_NAPRAWIE,MYSLI_P} from './puertas-dane.js';
const {THREE,V,mix,kl,daj,klocek,walec,grupa,scena}=X,{sin,cos,PI,abs,min,max,hypot,atan2,exp}=Math,obr=(k,c,t)=>k+atan2(sin(c-k),cos(c-k))*t,miek=t=>t*t*(3-2*t);
/* w układzie skrzydła: dziurka i wizjer */
export const DZIURKA={x:1.05,y:.84,zew:.038,wsr:-.064},OKO={x:.583,y:1.27};
const DX=.467,/* dziurka względem środka drzwi */CZASY=[0,.75,.22,.62,.70];
/* inne moduły mogą tu dopisać własny powód, dla którego dziurka jest zasłonięta: (id mieszkańca) => true, np. gdy ktoś się myje albo przebiera */
export const INTIMO=[];
/* klucz: oś z idzie od zamka do łapy, pióro przy z=0 */
const bryla=()=>grupa(()=>{daj('metal',walec(.0055,.0055,.085,8).rotateX(PI/2),0,0,.040,0,0,0,0x9a917c);daj('metal',klocek(.006,.026,.018),0,-.014,.006,0,0,0,0x9a917c);daj('metal',walec(.009,.009,.008,10).rotateX(PI/2),0,0,.080,0,0,0,0x9a917c);daj('metal',new THREE.TorusGeometry(.020,.0052,7,16).rotateY(PI/2),0,0,.106,0,0,0,0x9a917c)});
const _p=V(),_q=V(),_h=V(),_k=V(),los=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
const goly=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z ]+/g,' ').replace(/ +/g,' ').trim();
const PUKA=/\b(se puede|hay alguien|quien hay|toc toc|abre(me)?( la puerta)?$|abran?|puedo (pasar|entrar)|estas? en casa|ola de la casa|hola de la casa)\b/;
export function stworzPuertas(G,H){
  const {npc,ja,P,mow,rzuca,doSiebie,poznaj,zrob,DZ}=G,{dom,mieszk,uSiebie,naDworze,srodek,ustawDrzwi,ludzie,wsp,stan1,chce,wDomuO}=H,S=()=>G.S(),teraz=()=>X.czas.value,lok={},klucze={},tkwi={},szkla={};
  const dzien=()=>S().dz,maZamek=d=>!!DOMY[d]&&!BEZ_ZAMKA[d],dziala=d=>maZamek(d)&&dzien()>=(NAPRAWIONY[d]||0);
  /* ---------- stan zamka ---------- */
  const zapisane=d=>S().cer?.[d]||0,zam=d=>{const l=lok[d];if(l){if(l.do>teraz()&&l.v!==zapisane(d))return l.v;delete lok[d]}return zapisane(d)};
  function ustaw(d,v){if(zam(d)===v)return;if(G.gosc()){lok[d]={v,do:teraz()+6};return}const m=S().cer??={};if(v)m[d]=v;else delete m[d];G.rozglos()}
  const wDzien=(d,dz=dzien())=>dziala(d)&&S().inv?.[d]!==dz&&los(d,dz,'llave')<(W_DZIEN[d]||0),wNocy=d=>WYJMUJE[d]?1:2;
  /* przy wejściu do gry każde drzwi są takie, jak zostawiliby je domownicy */
  function naStart(){if(G.gosc())return;const m={};for(const d in DOMY){if(!dziala(d))continue;const l=mieszk(d).map(stan1);if(l.every(s=>s==='spi'))m[d]=wNocy(d);else if(l.every(s=>s==='poza')&&wDzien(d)&&(WYJMUJE[d]||!window.BEZ_SPACERU||window.Z_DOMEM))m[d]=1}S().cer=m}
  const glos=(d,g=1)=>{const c=srodek(DOMY[d]);return max(0,1-hypot(ja.x-c.x,ja.z-c.z)/11)*g};
  /* ---------- klucz w łapie mieszkańca ---------- */
  const klucz=k=>klucze[k]??=(m=>(m.visible=false,scena.add(m),m))(bryla());
  const dziurkaSw=(D,wsr,o)=>o.set(DX,DZIURKA.y,wsr?DZIURKA.wsr:DZIURKA.zew).add(_k.set(.583,0,0)).applyMatrix4((D.skrz.updateMatrixWorld(),D.skrz.matrixWorld));
  const strona=(D,o)=>V(o.x,0,o.z).applyMatrix4(D.wn.m).z<D.f-.05;/* true: w środku */
  /* v: 1 zamyka, 0 otwiera; e: 0 podchodzi (i dociąga skrzydło), 1 wyjmuje klucz i trafia nim w dziurkę, 2 wkłada, 3 przekręca, 4 chowa, 5 cofa się przed skrzydłem */
  const zacznij=(q,D,v)=>q.iz.zk={v,wsr:strona(D,q),mial:zam(D.id)===2,e:0,t:0,czek:0,szyb:G.cel(q.id)?1.7:1};
  function postaw(p,z,dt,v){const a=p.x-q_.x,b=p.z-q_.z,d=hypot(a,b),s=min(d,v*dt);if(d>.001){q_.x+=a/d*s;q_.z+=b/d*s}q_.krok+=s*2.73/q_.h;q_.y=mix(q_.y,W.grunt(q_.x,q_.z,q_.y+.1),1-exp(-dt*12));q_.k=obr(q_.k,z,1-exp(-dt*8));q_.ide=mix(q_.ide||0,d>.03?min(.7,v*.4):0,1-exp(-dt*8));return d<.05&&abs(atan2(sin(z-q_.k),cos(z-q_.k)))<.18}let q_=null;
  function przyZamku(id,q,D,dt){const z=q.iz.zk;q_=q;const d=D.id;if(z.v===0&&(D.cel&&z.e<4||!zam(d)&&z.e<3)){q.iz.zk=null;return null}
    const w=z.wsr,kat=w?D.ry:D.ry+PI,m=wsp(D,D.dx+.30,D.f+(w?-.68:.50));z.t+=dt*z.szyb;let v=0;
    if(z.e===0){if(z.v){const c=srodek(D),ktos=ludzie().some(o=>hypot(o.x-c.x,o.z-c.z)<.95);if(ktos)z.czek+=dt;else if(D.cel&&(!w||hypot(q.x-m.x,q.z-m.z)<.5||z.t>1.2))ustawDrzwi(D,0);if(z.czek>6||z.t>14){q.iz.zk=null;return null}
        /* z dworu nie zamyka, jeśli ktoś w międzyczasie tam wszedł */if(!w&&ludzie().some(o=>wDomuO(D,o))){q.iz.zk=null;return null}}
      if(postaw(m,kat,dt,1.15)&&D.kat<.02&&!D.cel){z.e=1;z.t=0}else if(z.t>5&&!z.v){q.x=m.x;q.z=m.z}}
    else if(z.e===5){if(postaw(wsp(D,D.dx+.12,D.f-1.32),kat,dt,1.1)||z.t>2.2)q.iz.zk=null}
    else{postaw(m,kat,dt,.8);if(z.v&&D.cel&&z.e<3){z.e=0;z.t=0}else if(z.t>CZASY[z.e]){z.t=0;z.e++;if(z.e===3)DZ.klucz(glos(d));if(z.e===4){ustaw(d,z.v?(w?wNocy(d):1):0);z.zost=w&&z.v&&wNocy(d)===2}if(z.e===5&&!(w&&!z.v)){q.iz.zk=null}}}
    return{v:q.ide,po:()=>lapa(q,D,z)}}
  /* łapa z kluczem: z kieszeni do dziurki, obrót i z powrotem */
  function lapa(q,D,z){const k=klucz('n'+q.id);if(!(z.e>0&&z.e<5)||!q.jest){k.visible=false;return}const w=z.wsr,i=w?0:1,t=min(1,z.t/CZASY[z.e]),s=q.s,c=cos(q.k),n=sin(q.k),bok=(i?-1:1)*.17*s;
    dziurkaSw(D,w,_h);const ry=w?D.ry+PI:D.ry,nx=sin(ry),nz=cos(ry);_p.set(q.x+c*bok+n*.12*s,q.y+.46*s,q.z-n*bok+c*.12*s);_q.copy(_h);_q.x+=nx*.05;_q.z+=nz*.05;
    let kr=0,jest=true,g=1;if(z.e===1){const u=miek(t);_k.lerpVectors(_p,_q,u);_k.y+=sin(PI*u)*.10;g=min(1,t*4)}else if(z.e===2)_k.lerpVectors(_q,_h,miek(t));else if(z.e===3){_k.copy(_h);kr=(z.v?1:-1)*miek(t)*PI}else{const u=miek(t);if(z.zost){_k.lerpVectors(_h,_p,u);jest=false}else if(t<.25)_k.lerpVectors(_h,_q,t*4);else _k.lerpVectors(_q,_p,miek((t-.25)/.75));g=min(1,(1-t)*4)}
    /* klucz, który tkwił w zamku od środka: łapa sięga po niego pusta */if(!z.v&&w&&z.mial&&z.e<=2)jest=false;
    k.visible=jest;k.position.copy(_k);k.rotation.set(0,ry,kr,'YXZ');const C=q.b.chw[i],a=_k.x+nx*.100-q.x,b=_k.z+nz*.100-q.z;C.p.set((a*c-b*n)/s,(_k.y-q.y)/s,(a*n+b*c)/s);C.w=g}
  /* ---------- kiedy domownik zamyka ---------- */
  function poWyjsciu(id,q,D){const d=D.id;if(!wDzien(d)||zam(d)||H.wezw[id]||/* w pośpiechu zamykają tylko ci, którzy zamykają zawsze */G.cel(id)&&!WYJMUJE[d])return false;if(!mieszk(d).every(i=>i===id||!npc[i]||naDworze(npc[i])))return false;if(ludzie().some(o=>wDomuO(D,o))){if(wDomuO(D,ja)&&!G.otwarte())rzuca(id,...DENTRO);return false}return true}
  const naNoc=(id,D)=>{const d=D.id;return dziala(d)&&!zam(d)&&npc[id].iz.ryg!==dzien()&&mieszk(d).every(i=>i===id||!npc[i]||!naDworze(npc[i])&&chce(i)==='spi')};
  /* ---------- po zapukaniu: domownik idzie do drzwi ---------- */
  const przyD=(D,zD=1.0)=>({...wsp(D,D.dx+.10,D.f-zD),y:D.y+.16}),kto=n=>n===G.nr()?ja:G.osoby[n],daleko=(D,o)=>!o||hypot(o.x-D.prog.x,o.z-D.prog.z)>5;
  function idzOtworzyc(id,n,oj){const q=npc[id],iz=q?.iz;if(iz?.s==='puerta'){iz.pu.n=n;return true}if(!iz||!['siedzi','idzie','rygluje'].includes(iz.s)||iz.drzwi||iz.zk||(q.lt||0)>0)return false;const D=uSiebie(id),p0={x:q.x,z:q.z,y:q.y};let tr=[];if(iz.s==='siedzi'){const m=H.dokad(D,'siedzi');tr=[{x:m.x,z:m.z}];Object.assign(p0,{x:m.x,z:m.z,y:m.y});q.siad=0;q.cel=null}q.zaj=null;Object.assign(iz,{s:'puerta',do:null,t:0,drzwi:0,tr:[...tr,...drogaWDomu(D,p0,przyD(D))],pu:{n,f:0,t:0,oj:oj?1:0}});if(n===G.nr()&&!oj)setTimeout(()=>iz.s==='puerta'&&iz.pu.f===0&&!G.otwarte()&&VOY[id]&&rzuca(id,...VOY[id]),500);return true}
  const wroc=q=>{const iz=q.iz;Object.assign(iz,{s:'idzie',do:null,tr:[],t:0,drzwi:0,pu:null});return{v:0}};
  function puerta(id,q,D,dt){const iz=q.iz,u=iz.pu,d=D.id,moje=u.n===G.nr(),g=kto(u.n);u.t+=dt;
    if(u.f===0){if(iz.tr.length&&u.t<16)return{v:H.idz(q,dt,1.75)};u.f=1;u.t=0}
    if(u.f===1){const p=przyD(D,.70);q_=q;const ok=postaw(p,D.ry,dt,1);D.mirZ=MIRILLA[d]&&ok?teraz()+.3:0;if(!(ok&&u.t>(MIRILLA[d]?1.7:.35))&&u.t<4)return{v:q.ide};
      if(!u.ot&&daleko(D,g)){if(hypot(ja.x-D.prog.x,ja.z-D.prog.z)<9&&!G.otwarte())rzuca(id,...NIKOGO);return wroc(q)}u.f=2;u.t=0;if(moje&&!u.ot)spytaj(id,!!u.oj)}
    if(u.f===2){if(u.ot===-1)return wroc(q);if(!u.ot){/* czeka na odpowiedź; gdy rozmowa się urwała, wraca do siebie */if(moje&&!G.otwarte()&&u.t>1&&(u.ci=(u.ci||0)+dt)>2.5||u.t>70)return moje&&zrob('dom',{pu:d,i:id,ot:-1}),wroc(q);if(moje&&G.otwarte())u.ci=0;return{v:H.stoi(q,D.ry,dt)}}
      if(zam(d)&&!D.cel){zacznij(q,D,0);return{v:0}}u.f=3;u.t=0;q_=q}
    if(u.f===3){q_=q;if(D.cel||postaw(przyD(D,1.36),D.ry,dt,1.1)||u.t>2){if(!D.cel)ustawDrzwi(D,1);D.gosp=0;D.pust=-4;iz.drzwi=2;u.f=4;u.t=0;iz.tr=drogaWDomu(D,q,{...wsp(D,D.dx+.78,D.f-1.45),y:D.y+.16});if(moje&&!G.otwarte())setTimeout(()=>q.iz?.pu===u&&!G.otwarte()&&rzuca(id,...H.kwestia(id,'pasa')),650)}return{v:q.ide}}
    /* odsunął się od wejścia i czeka, aż gość przejdzie */if(iz.tr.length)return{v:H.idz(q,dt,1.1)};if(g&&wDomuO(D,g)&&u.t>2.5||u.t>14||daleko(D,g))return wroc(q);return{v:H.stoi(q,atan2((g||D.prog).x-q.x,(g||D.prog).z-q.z),dt)}}
  /* rozmowa przez drzwi; odpowiada się głosem albo pismem */
  function spytaj(id,oj){if(G.otwarte())return;const D=uSiebie(id),d=D.id,o=H.kwestia,kon=v=>zrob('dom',{pu:d,i:id,ot:v}),l=()=>H.lub(id);
    const otworz=()=>{H.pozwol(id);kon(1)},wpusc=()=>{if(l()<=-4){kon(-1);return mow(id,...o(id,'contigo'))}if(l()<0||H.pozno()&&l()<2&&!H.dozw(id)){kon(-1);return mow(id,...o(id,'ahora'))}otworz()},nikt=()=>{kon(-1);mow(id,...H.WSPOLNE.nadie)},nic=()=>kon(-1);
    const probuj=(t,k)=>{if(!k)return false;for(const x of t){const z=goly(x);let w=z.match(/\b(?:soy|me llamo|mi nombre es) ([a-z]+)/)?.[1];if(!w&&P.imie&&z===goly(P.imie))w=z;if(w&&!/^(yo|un|una|el|la|de|tu)$/.test(w)){const obcy=Object.values(G.LUDZIE).some(q=>goly(q.i).split(' ').includes(w))&&w!==goly(P.imie||'');G.zamknij();if(obcy)mow(id,...OTRO,odp,{probuj,slowa});else{G.nazywa(id,x.match(/\p{L}+$/u)?.[0]||'',true);wpusc()}return true}
        if(/\b(soy yo|yo|abre|abreme|puedo (pasar|entrar)|vengo a|amigo|amiga|gente de paz)\b/.test(z)){G.zamknij();wpusc();return true}if(/\b(nadie|la luna|el viento|un fantasma)\b/.test(z)){G.zamknij();nikt();return true}if(/\b(perdon|perdona|me voy|adios|me he equivocado|nada)\b/.test(z)){G.zamknij();nic();return true}}return false},slowa=['soy yo','puedo pasar','abre','nadie','perdona',...(P.imie?['soy '+P.imie]:[])];
    const odp=[{es:'Soy yo. ¿Puedo pasar?',pl:'To ja. Mogę wejść?',f:wpusc},{es:'Nadie.',pl:'Nikt.',f:nikt},{es:'Perdona, ya me voy.',pl:'Przepraszam, już idę.',f:nic}];
    if(oj){const kon1=k=>()=>{mow(id,...OJO_ODP[k],[{es:'¿Puedo pasar?',pl:'Mogę wejść?',f:wpusc},{es:'Vale. Hasta luego.',pl:'Dobrze. Na razie.',f:nic}])};return mow(id,...OJO[id]||OTRO,[{es:OJO_ODP.perdona[0],pl:OJO_ODP.perdona[1],f:kon1('bien')},{es:OJO_ODP.casa[0],pl:OJO_ODP.casa[1],f:kon1('gracias')}])}
    if(H.dozw(id))return otworz();/* przez wizjer widać, kto stoi */if(MIRILLA[d]&&VEO[id]&&P.imZ?.[id]&&l()>=1&&!H.pozno()){rzuca(id,...VEO[id]);return otworz()}
    mow(id,...o(id,'quien'),odp,{probuj,slowa})}
  /* pukanie: co słychać w odpowiedzi, zależy od tego, co domownik właśnie robi; true: idzie do drzwi */
  const zaraz=(id,q)=>{const r=H.RYTM[id],h=S().h,m=(h-r.w+24)%24;return m<.4},gotuje=id=>H.gotuje(uSiebie(id))&&npc[id].iz?.do==='praca';
  function odpowiedz(id){if(zaslona(id)){mow(id,...LAVADO[los(id,dzien())<.5?0:1]);return false}if(gotuje(id)&&los(id,dzien(),'olla')<.6&&!H.dozw(id)){mow(id,...COCINA[los(id,dzien())<.5?0:1]);return false}return true}
  /* ---------- dziurka od klucza ---------- */
  /* zasłonięta, gdy ktoś się myje, przebiera albo kładzie: od snu do chwili po wstaniu */
  function zaslona(id){const q=npc[id];if(!q||naDworze(q))return false;return q.iz.s==='spi'||(q.lt||0)>0||chce(id)==='spi'||zaraz(id,q)||INTIMO.some(f=>f(id))}
  const zaslonieta=d=>zam(d)===2?'llaveD':mieszk(d).some(zaslona)?'trapo':null;let pod=null;
  function zajrzyj(d){const D=DOMY[d];poznaj('el ojo de la cerradura','dziurka od klucza',null,true);const z=zaslonieta(d);if(z)return doSiebie(MYSLI_P[z]);const p=D.na(D.dx+DX,D.f-.13,DZIURKA.y);G.wieza().dziurka({x:p.x,y:p.y,z:p.z,k:D.ry+PI,g:.06,D:d});pod={d,t:0,w:0,prog:2.6+Math.random()*3.5};if(mieszk(d).every(i=>naDworze(npc[i])))setTimeout(()=>ja.lor===2&&pod?.d===d&&doSiebie(MYSLI_P.nadie),1600)}
  function tykOka(dt){if(!pod)return;if(ja.lor!==2||ja.oko?.D!==pod.d){pod=null;return}const D=DOMY[pod.d];pod.t+=dt;if(D.cel||zaslonieta(pod.d)){const z=zaslonieta(pod.d);G.wieza().odloz();pod=null;return z&&!D.cel?doSiebie(MYSLI_P[z]):0}
    if(pod.kto){const q=npc[pod.kto];/* podszedł: zamiast izby widać już tylko jego */if(q?.iz?.s==='puerta'&&q.iz.pu.f>0||pod.t>16){pod=null;G.wieza().odloz()}return}
    const c=srodek(D);for(const i of mieszk(pod.d)){const q=npc[i];if(!q||naDworze(q)||!q.jest||q.y>D.y+1.2+(q.siad?.4:0))continue;const a=c.x-q.x,b=c.z-q.z,l=hypot(a,b);if(l<6.5&&(sin(q.k)*a+cos(q.k)*b)/(l+.001)>.45)pod.w+=dt*(l<2.5?1.6:1);if(pod.w>pod.prog&&!G.otwarte()){pod.kto=i;pod.t=0;zrob('dom',{pu:pod.d,i,oj:1});return}}}
  /* ---------- wizjer ---------- */
  function wizjer(d,wsr){const D=DOMY[d];poznaj('la mirilla','wizjer',null,true);if(!wsr)return doSiebie(D.mirZ>teraz()||Object.values(G.osoby).some(o=>o.jest&&wDomuO(D,o)&&hypot(o.x-srodek(D).x,o.z-srodek(D).z)<1)?MYSLI_P.ojoM:swieci(D)?MYSLI_P.fueraM:MYSLI_P.oscuraM);
    const p=D.na(D.dx,D.f+.05,OKO.y);G.wieza().dziurka({x:p.x,y:p.y,z:p.z,k:D.ry,g:-.02,zew:d,okr:1,f:1.28});if(![...Object.values(npc),...Object.values(G.osoby)].some(o=>o.jest!==false&&(!o.iz||naDworze(o))&&hypot(o.x-D.prog.x,o.z-D.prog.z)<7))setTimeout(()=>ja.lor===2&&ja.oko?.zew===d&&doSiebie(MYSLI_P.calle),1400)}
  const swieci=D=>(D.sv||0)>.2||S().h>7.5&&S().h<19.3;
  /* ---------- osoba grająca z kluczem ---------- */
  let rk=null;const maKlucz=d=>H.dozw(d)||!!WYJMUJE[d]&&!!P.wie?.[d];
  function przekrec(d,v,wsr){if(rk)return;const w2=zam(d)===2;poznaj('la llave','klucz',null,true);poznaj(v?'cerrar con llave':'abrir con llave',v?'zamknąć na klucz':'otworzyć kluczem',null,true);if(wsr&&zam(d)===1&&!maKlucz(d))doSiebie(MYSLI_P.clavo);rk={d,v,wsr,w2,t:0,x:ja.x,z:ja.z};ja.idzie=null}
  function dlonie(){if(!rk)return null;const D=DOMY[rk.d],t=rk.t,w=rk.wsr,ry=w?D.ry+PI:D.ry,nx=sin(ry),nz=cos(ry);dziurkaSw(D,w,_h);const od=t<.45?(1-miek(t/.45))*.16:t<1.15?0:miek(min(1,(t-1.15)/.3))*.16,kr=(rk.v?1:-1)*miek(kl((t-.5)/.55))*PI,k=klucz('ja');k.visible=true;k.position.set(_h.x+nx*od,_h.y-od*.3,_h.z+nz*od);k.rotation.set(0,ry,kr,'YXZ');
    const r=V(k.position.x+nx*.108,k.position.y,k.position.z+nz*.108),e=w?1:-1,l=D.skrz.localToWorld(V(.62,1.02,w?-.09:.06));return{p:[w?r:l,w?l:r].map(a=>a.clone()),k:ry+PI,ch:w?['x','bok']:['bok','x']}}
  function tykReki(dt){const k=klucze.ja;if(!rk){if(k)k.visible=false;return}const b=rk.t;rk.t+=dt;if(hypot(ja.x-rk.x,ja.z-rk.z)>1||DOMY[rk.d].cel){rk=null;return}if(b<.5&&rk.t>=.5)DZ.klucz();if(rk.t>1.5){const {d,v,wsr}=rk;rk=null;if(v){zrob('dom',{o:d,z:1});doSiebie(MYSLI_P.cerrada)}else zrob('dom',{o:d,v:1,k:wsr?2:1})}}
  /* ---------- rzeczy na skrzydle ---------- */
  let mr=0;function tyk(dt){tykOka(dt);tykReki(dt);if((mr-=dt)>0&&!Object.values(npc).some(q=>q.iz?.zk))return;mr=.25;for(const id in npc){const k=klucze['n'+id];if(k&&!npc[id].iz?.zk)k.visible=false}
    for(const d in DOMY){const D=DOMY[d];if(!D.skrz||BEZ_ZAMKA[d])continue;const blisko=hypot(D.prog.x-ja.x,D.prog.z-ja.z)<16,w=blisko&&zam(d)===2;if(w&&!tkwi[d]){const k=tkwi[d]=bryla();k.position.set(DZIURKA.x,DZIURKA.y,DZIURKA.wsr);k.rotation.set(0,PI,PI,'YXZ');D.skrz.add(k)}if(tkwi[d])tkwi[d].visible=w;
      if(MIRILLA[d]&&blisko){const m=szkla[d]??=(m=>(m.position.set(OKO.x,OKO.y,.0405),D.skrz.add(m),m))(new THREE.Mesh(new THREE.CircleGeometry(.0085,14),new THREE.MeshBasicMaterial({color:0x0a0908})));m.material.color.set(D.mirZ>teraz()||!swieci(D)?0x0a0908:S().h>19.3||S().h<7.5?0xf0b060:0x8f8a7c)}}}
  /* ---------- oferty przy drzwiach ---------- */
  function oferty(daje,patrzy,of,id,wsr){const D=DOMY[id];if(D.cel||rk||!maZamek(id))return;const p=D.na(D.dx+DX,D.f+(wsr?-.14:.02),DZIURKA.y-.04);
    if(!wsr){const m=maKlucz(id)&&!zam(id)&&dziala(id)&&stan(id)==='poza'&&H.dozw(id);daje(patrzy(p.x,p.y,p.z,2.4,.40,[.14,.13,.14])*1.05,()=>m?of('la cerradura','zamek','Cierra con llave',()=>przekrec(id,1,false)):of('el ojo de la cerradura','dziurka od klucza','Mira por el ojo de la cerradura',()=>zajrzyj(id)))}
    if(MIRILLA[id]){const o=D.na(D.dx,D.f+(wsr?-.12:.02),OKO.y);daje(patrzy(o.x,o.y,o.z,2.4,.40,[.12,.10,.12])*1.05,()=>of('la mirilla','wizjer','Mira por la mirilla',()=>wizjer(id,wsr)))}}
  const stan=H.stan;
  return{zam,ustaw,maZamek,dziala,naStart,poWyjsciu,naNoc,zacznij,przyZamku,puerta,idzOtworzyc,odpowiedz,maKlucz,przekrec,spytaj,dlonie,tyk,oferty,zajrzyj,wizjer,zaslonieta,zajety:()=>!!rk,PUKA:t=>PUKA.test(goly(t)),
    inaczej:(id,k)=>dziala(dom(id))&&PO_NAPRAWIE[id]?.[k],llave:id=>LLAVE[id],MYSLI_P,ABIERTA}}
