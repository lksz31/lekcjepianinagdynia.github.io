/* Huśtawki, na których naprawdę da się rozbujać (życzenie OP): mała przy młynie i wielka, na konarze figowca nad portem (gigantes.js). Ta druga ma
   długie liny, więc buja się wolniej i dalej; dzieci przychodzą tylko do małej. Obie liczy ta sama funkcja (jedna).
   Siada się, a potem w rytm wahnięć: do przodu i do tyłu.
   Ruch jest liczony z zegara: kąt = A·sin(f), więc nie zależy od liczby klatek. Raz na pół wahnięcia ruch zgodny z kierunkiem dokłada rozmachu,
   zły moment niczego nie psuje, a samo trzymanie wystarcza na małe bujanie. Kto stoi za huśtawką, ten popycha.
   Kamera jedzie z deską w przód i w tył, w pionie trochę mniej niż deska (PION; na długich linach prawie tyle samo, inaczej deska podchodzi pod oczy), bez przechyłu, żeby nikomu nie zakręciło się w głowie.
   Pustą huśtawkę rusza wiatr. We dwoje widać bujanie drugiej osoby po tym, gdzie siedzi. Po południu buja się na zmianę Nico albo Trini,
   a gdy ktoś już siedzi, dziecko czeka obok na swoją kolej (każde urządzenie liczy to samo z zegara gry). */
import {V,czas} from './silnik.js';import * as W from './swiat.js';
import {deszcz} from './lluvia.js';import {HUSTAWKA} from './era.js';import {COLGADO} from './gigantes.js';import {MYSLI,DZIECI} from './columpio-dane.js';
const {sin,cos,hypot,abs,min,max,PI,exp,sign}=Math,ST=PI/180,SPOKOJ=15*ST,DUZO=30*ST,MAKS=45*ST,TRZYMA=14*ST,ZEJSCIE=9*ST,OD=15,DO=17.9;
/* L: długość lin, OM: jak szybko się waha, GLOWA i DLON: jak daleko od konara są oczy i łapy, R: pół rozstawu lin tam, gdzie się je trzyma */
const MALA={nr:1,H:HUSTAWKA,L:1.68,OM:2.05,GLOWA:1.30,DLON:1.17,PION:.5,R:.262,dzieci:1},DUZA={nr:2,H:COLGADO,L:COLGADO.L,OM:1.62,GLOWA:3.32,DLON:3.23,PION:.92,R:COLGADO.R};
export function stworzColumpio(G){const l=[jedna(G,MALA),jedna(G,DUZA)],[m,d]=l,ta=()=>d.jest()?d:m;return{oferty(...a){for(const q of l)q.oferty(...a)},idz:(...a)=>m.idz(...a)||d.idz(...a),krok(dt){for(const q of l)q.krok(dt)},rysuj(dt){for(const q of l)q.rysuj(dt)},
  dlonie:()=>ta().dlonie(),jest:()=>m.jest()||d.jest(),plan:m.plan,kid:m.kid,poz:()=>ta().poz(),skok:()=>ta().skok(),stan:()=>ta().stan(),siadaj:n=>l[n-1].siadaj()}}
function jedna({ja,P,kam,npc,osoby,spokojnie,DZ,poznaj,doSiebie,rzuca,zapisz,stop,wolno,S,gram,rozm,cel,usiadz,wstanie},{nr,H,L,OM,GLOWA,DLON,PION,R,dzieci}){
  /* A: rozmach teraz, C: rozmach, do którego dochodzi, f: gdzie w wahnięciu, w: kiedy ostatnio dołożono, rytm: ile dobrych ruchów z rzędu */
  let A=0,C=0,f=0,rytm=0,pol=0,dodal=0,puszcz=1,b0=0,cisza=0,kto=null,krzyk=0,skrz=0,przyA=0,kid=null,kidA=0,kidF=0,kidDz=-1,czeka=0;const p=V(),lk=[V(),V()];
  const c=()=>cos(H.k),s=()=>sin(H.k),lok=(x,z)=>{const a=x-H.x,b=z-H.z;return[a*c()-b*s(),a*s()+b*c()]},jest=()=>ja.law?.hus===nr;
  const obcy=()=>{for(const q of [...Object.values(osoby),...Object.values(npc)]){if(!q.siad&&!q.siadQ||q.jest===false)continue;const [u,v]=lok(q.x,q.z);if(abs(u)<.45&&abs(v)<L*.9)return q}return null};
  /* ktoś stoi za plecami osoby, która się buja */
  const pcha=()=>{const d=ja.law.d;for(const q of [...Object.values(osoby),...Object.values(npc)]){if(q.siad||q.siadQ||q.jest===false)continue;const [u,v]=lok(q.x,q.z);if(abs(u)<.9&&v*d<-.6&&v*d>-2.7)return true}return false};
  function oferty(daje,patrzy,of){if(!H.g||ja.law||hypot(ja.x-H.x,ja.z-H.z)>3.4||!wolno())return;if(obcy()||kid)return;
    daje(patrzy(H.x,H.y+.55,H.z,2.6,.45,[.35,.5,.35]),()=>of('el columpio','huśtawka','Súbete',siadaj))}
  function siadaj(){const kr=cos(ja.k-H.k)>=0?1:-1;ja.idzie=null;ja.law={hus:nr,/* m: miejsce na desce, b: własne ciało widziane z góry */m:{x:H.x,z:H.z,y:H.y,k:H.k+(kr>0?0:PI)},b:{x:H.x,z:H.z,y:H.y,k:0},x:H.x,z:H.z,y:H.y,k:H.k+(kr>0?0:PI),d:kr,t:0,k0:ja.k};A=max(A,0);C=A;rytm=pol=dodal=cisza=krzyk=0;kto=null;DZ.skrzyp(.22);poznaj('el columpio','huśtawka',null,true);if((P.hus||0)<2)setTimeout(()=>jest()&&doSiebie(MYSLI.jak),900)}
  function wstan(skok){const q=ja.law;if(!q)return;const d=q.d,v=skok?max(.95,1.0+A*(.6+.6*L)):.95;ja.law=null;stop();const x=H.x+s()*v*d,z=H.z+c()*v*d;if(skok){ja.skokH={nr,x,z,t:0,x0:ja.x,z0:ja.z};ja.vs=3.4;DZ.krok('')}else ja.skokH={nr,x,z,t:0,x0:ja.x,z0:ja.z};P.hus=min(9,(P.hus||0)+1);zapisz()}
  /* kroki osoby grającej: a – w bok, b – w przód; true, gdy huśtawka sama rządzi ruchem */
  function idz(dt,a,b){
    if(ja.skokH?.nr===nr){const q=ja.skokH;q.t+=dt;const u=min(1,q.t/.42),e=u*u*(3-2*u);ja.x=q.x0+(q.x-q.x0)*e;ja.z=q.z0+(q.z-q.z0)*e;ja.y+=(W.grunt(ja.x,ja.z,H.y+.3)-ja.y)*(1-exp(-dt*9));ja.oczy+=(1.45-ja.oczy)*(1-exp(-dt*8));ja.vx=ja.vz=0;if(u>=1)ja.skokH=null;return true}
    const q=ja.law;if(q?.hus!==nr)return false;q.t+=dt;if(ja.idzie){/* dotknięto czegoś dalej: najpierw trzeba wyhamować */ja.idzie=null;a=b=0;if(q.t>.5&&A<ZEJSCIE){wstan();return true}}
    if(abs(a)>.55&&abs(b)<.45&&q.t>.5&&A<ZEJSCIE){wstan();return true}
    const zw=cos(ja.k-q.k)<0?-1:1,r=abs(b)>.3?sign(b)*zw:0;/* dokąd odpycha się ciałem */if(!r||r!==b0)puszcz=1;b0=r;
    if(q.t<.45);else if(r&&A<.6*ST){/* pierwszy ruch: odepchnięcie od ziemi */A=.8*ST;C=5*ST;f=r>0?0:PI;pol=dodal=r;rytm=1;puszcz=0}
    else if(r){cisza=0;const ku=cos(f)>=0?1:-1;if(r===ku&&dodal!==pol){if(puszcz){puszcz=0;dodal=pol;rytm++;const g=spokojnie?SPOKOJ:rytm>7?MAKS:DUZO;C=max(C,min(g,C+(C>DUZO?2.2:4.2)*ST))}else if(C<TRZYMA){dodal=pol;C=min(spokojnie?SPOKOJ:TRZYMA,C+2.6*ST)}}}
    const na=cos(f)>=0?1:-1;if(na!==pol){/* koniec wahnięcia */if(pol&&dodal!==pol){rytm=0;C*=C<4*ST?.6:.80}if(na>0&&C>3*ST&&pcha())C=min(spokojnie?SPOKOJ:MAKS,C+4*ST);if(A>7*ST&&czas.value>skrz){skrz=czas.value+.5;DZ.skrzyp(.10+.30*A/MAKS)}pol=na;dodal=0;
      if(A>22*ST&&!krzyk){krzyk=1;for(const id of ['nico','trini']){const n=npc[id];if(n&&n.jest!==false&&!n.wDomu&&!n.siad&&hypot(n.x-ja.x,n.z-ja.z)<11){rzuca(id,...DZIECI[id],1);break}}if(nr===2?!P.husB:krzyk&&!P.husA){P[nr===2?'husB':'husA']=1;setTimeout(()=>jest()&&doSiebie(MYSLI[nr===2?'mar':'wysoko']),700)}}}
    if(!r)cisza+=dt;if(cisza>9&&A<4*ST&&(P.hus||0)<2){cisza=-60;doSiebie(MYSLI.zejsc)}
    /* na wąskim ekranie odchylenie jest większe, żeby widać było liny i łapy */const T0=min(.62,.262*1.18/(Math.tan(kam.fov*PI/360)*kam.aspect)),TYL=.32+max(0,T0-.32)*(1-max(0,min(1,sin(ka())/.7)));/* głowa jest wyżej niż deska, więc przebywa krótszą drogę; ciało odchyla się od lin na długość ramion */const kk=ka(),d=q.d*(GLOWA*sin(kk)-TYL),e=1-exp(-dt*(q.t<.6?7:60)),x=H.x+s()*d,z=H.z+c()*d,y=H.y+L*(1-cos(kk))*PION,m=q.m,dm=q.d*L*sin(kk);m.x=H.x+s()*dm;m.z=H.z+c()*dm;m.y=H.y+L*(1-cos(kk));const t=q.b;t.x=x+s()*q.d*.30;t.z=z+c()*q.d*.30;t.y=y;t.k=q.k;
    ja.x+=(x-ja.x)*e;ja.z+=(z-ja.z)*e;ja.y+=(y-ja.y)*e;ja.oczy+=(1.17-ja.oczy)*(1-exp(-dt*6));ja.vx=ja.vz=0;ja.sk=ja.vs=0;if(q.t<.9){const o=1-exp(-dt*6);ja.k+=Math.atan2(sin(q.k-ja.k),cos(q.k-ja.k))*o;ja.g+=(-.02-ja.g)*o}return true}
  /* kąt w stronę, w którą patrzy siedząca osoba */
  const ka=()=>A*sin(f);
  function krok(dt){if(!H.g)return;if(!jest()&&A>0)C*=exp(-dt*.55);A+=(C-A)*(1-exp(-dt*1.9));if(A<.0015&&C<.0015)A=C=0;f=(f+OM*(1-A*A/16)*dt)%(2*PI)}
  /* deska i liny: własny ruch, cudzy (z miejsca, w którym siedzi) albo wiatr */
  function rysuj(dt){if(!H.g)return;const t=czas.value;if(dziecko(dt))return;const o=jest()?null:obcy();let k;if(o){const v=max(-L*.8,min(L*.8,lok(o.x,o.z)[1]));k=-Math.asin(v/L);przyA+=(k-przyA)*(1-exp(-dt*14));k=przyA}else{k=-(ja.law?.d??kto??1)*ka()+(jest()?0:max(0,1-A/.12)*(.05*sin(t*1.9)+.03*sin(t*.63)));przyA=k}if(jest())kto=ja.law.d;H.g.rotation.x=k}
  /* ---------- Nico i Trini po południu ---------- */
  const sucho=()=>{const d=deszcz(S().dz,S().h);return!(d.pada>0||d.idzie!=null&&d.idzie<.4||d.po!=null&&d.po<1)},czyj=dz=>dz%2?'trini':'nico',obok={x:0,z:0,k:0,dokl:1};
  function plan(id,C){if(!H.g||!dzieci||id!=='nico'&&id!=='trini'||C.h<(id===czyj(C.dz)?OD:OD+1.2)||C.h>DO||!C.proba&&(kidDz===C.dz||!sucho()))return null;const u=-1.7,v=1.5;obok.x=H.x+u*c()+v*s();obok.z=H.z-u*s()+v*c();obok.k=H.k+2.3;return obok}
  function dziecko(dt){if(!dzieci)return false;const C=S();if(kid){const q=npc[kid];if(C.h>DO||C.h<OD||!sucho()||cel(kid)||!q.siadQ){kidA*=exp(-dt*1.1);if(kidA<3*ST||!q.siadQ){const k=kid;kid=null;przyA=0;if(q.siadQ)wstanie(k)}}
        else if(q.siad)kidA+=((rozm(kid)?3*ST:26*ST)-kidA)*(1-exp(-dt*(rozm(kid)?.9:.28)))}
    else if(gram()&&C.h>=OD&&C.h<DO-.35&&kidDz!==C.dz&&!window.BEZ_SPACERU&&!ja.jask)for(const id of ['nico','trini']){const q=npc[id];if(!kid&&q&&q.jest!==false&&!q.cel&&!q.siad&&!q.siadQ&&!q.iz&&!q.tr&&!q.zaj&&!rozm(id)&&!cel(id)&&plan(id,C)&&hypot(q.x-obok.x,q.z-obok.z)<.5){
        if(jest()||obcy()||hypot(ja.x-H.x,ja.z-H.z)<1){czeka+=dt;if(jest()&&czeka>6&&hypot(q.x-ja.x,q.z-ja.z)<6){czeka=-40;rzuca(id,...DZIECI.kolej,1)}}else{kid=id;kidDz=C.dz;kidA=czeka=kidF=0;usiadz(id,{x:H.x,z:H.z,k:H.k})}}}
    if(!kid)return false;const q=npc[kid];if(!q.siad)return false;if(q.wys==null||q.wysK!==kidDz){q.wys=q.cel?.y??q.y;q.wysK=kidDz}kidF=(kidF+OM*dt)%(2*PI);const k=kidA*sin(kidF);q.x=H.x+s()*L*sin(k);q.z=H.z+c()*L*sin(k);if(q.cel){q.cel.x=q.x;q.cel.z=q.z;q.cel.y=q.wys+L*(1-cos(k))}H.g.rotation.x=-k;return true}
  function dlonie(){if(!jest()||ja.law.t<.35)return null;const d=ja.law.d,k=-d*ka();for(const i of [0,1]){const u=(i?1:-1)*-d*R;lk[i].set(u,-DLON*cos(k),-DLON*sin(k));const {x,y,z}=lk[i];lk[i].set(H.x+x*c()+z*s(),H.y+.49+L+y,H.z-x*s()+z*c())}return{p:lk,k:ja.law.k,ch:{os:p.set(-sin(k)*s(),cos(k),-sin(k)*c()).normalize()}}}
  return{siadaj,oferty,idz,krok,rysuj,dlonie,jest,plan,kid:()=>kid,/* gdzie druga osoba widzi tę, która się buja: na desce */poz:()=>jest()?ja.law.m:null,skok(){if(ja.law.t>.6)wstan(1)},stan:()=>({A:A/ST,C:C/ST,f,rytm,kat:ka()/ST})}}
