/* Kołowrót dźwigu: kto chwyci drążek, chodzi dookoła i nawija linę. Jedna osoba porusza platformą wolno, dwie wyraźnie szybciej.
   Kto pcha, jest zapisane w S.kor: { numer osoby albo 'f' (Marina): {b – drążek 0–3, s – strona, z której się pcha, k – 1 w górę, −1 w dół, 0 postój} }.
   W dzień pomaga Marina, która mieszka przy molo: na dzwonek przychodzi i pcha za pięć monet (S.wind: dokąd ma dojechać platforma). */
import {winda,OS,katKolowrotu,tykWindy,poprawWinde,naPlatformie,zadzwon} from './port.js';
import {DZW} from './klif.js';
import {strazMariny} from './faro.js';
const {sin,cos,asin,atan2,hypot,PI,abs,max,min,sign}=Math,PRZED=.50,CENA=5,OD=5,DO=20.6;
/* gdzie stoi ktoś, kto pcha drążek b ze strony s: za drążkiem, twarzą w kierunku marszu */
export const przyDrazku=(b,s,p=winda.p)=>{const f=katKolowrotu(p)+b*PI/2-s*asin(PRZED/OS.r);return{x:OS.x+sin(f)*OS.r,z:OS.z+cos(f)*OS.r,k:f+s*(PI/2+.10),f}};
const obr=(k,c,t)=>k+atan2(sin(c-k),cos(c-k))*t;
export const KRECI={
 jedzie:[['¡Agárrate, que empiezo!','Trzymaj się, zaczynam!'],['Voy. Despacio, como la marea.','Już. Powoli, jak przypływ.'],['¡Venga, a dar vueltas!','No to kręcimy!']],
 sube:[['¡Ya subo! Dame un momento.','Już wchodzę na górę! Daj mi chwilę.'],['¡Voy! Son muchos escalones.','Idę! Tu jest dużo stopni.']],
 koniec:[['Ocho vueltas. Siempre salen ocho.','Osiem obrotów. Zawsze wychodzi osiem.'],['Ya está. No te olvides de nada.','Gotowe. Niczego nie zapomnij.'],['Uf… Una red llena pesa menos.','Uff… Pełna sieć waży mniej.']],
 gratis:[['La primera vez no se paga.','Pierwszy raz jest za darmo.']],
 pobre:[['Son cinco monedas. Pero la barra es de todos.','To pięć monet. Ale drążek jest dla wszystkich.']],
  nie:[['No encuentro el camino. Toma, tus monedas.','Nie mogę znaleźć drogi. Proszę, twoje monety.']],
 razem:[['¡Eso! Entre dos se va más rápido.','O to chodzi! We dwoje idzie szybciej.']]};
const jedno=l=>l[Math.random()*l.length|0];
export function stworzKorbe({ja,P,S,nr,npc,gosc,zrob,rozglos,powiedz,poznaj,kartka,rzuca,DZ,zapisz,gram,wyslij,blokada,wMorzu=()=>false}){
  let mam=null,wyslane='',klik0=0,ruszal=0,ost=0;const godz=()=>S().h,wLatarni=()=>!!strazMariny(S().h,S().dz),czuwa=()=>godz()>=OD&&godz()<DO&&!wMorzu()&&!wLatarni();
  const pchaja=()=>S().kor||(S().kor={}),wolny=b=>!Object.values(pchaja()).some(q=>q.b===b);
  const kierunek=()=>mam?mam.dk:0;
  /* suma sił: własny ruch liczy się od razu, cudzy ze wspólnego stanu */
  const sila=()=>{let s=0;const K=pchaja();for(const i in K)if(!(mam&&+i===nr()))s+=K[i].k;return s+kierunek()};
  function chwyc(b){const K=pchaja();if(mam||!wolny(b))return kartka('Esa barra ya está ocupada.');
    // z której strony: na dole tylko w górę, na górze tylko w dół, w połowie drogi według tego, gdzie się patrzy
    const p=przyDrazku(b,1),s=winda.p>.985?-1:winda.p<.015?1:cos(ja.k-p.k)>=0?1:-1;mam={b,s,dk:0,t:0,x:ja.x,z:ja.z,k0:ja.k,rad:0,start:winda.p};ja.korba=mam;ja.idzie=null;poznaj('la barra','drążek',null,true);DZ.stuk?.();
    zrob('korba',{b,s,k:0});wyslane='0';if(!P.korba){P.korba=1;zapisz();setTimeout(()=>mam&&kartka('Camina hacia delante para dar vueltas.'),700)}}
  function pusc(){if(!mam)return;const m=mam;mam=null;ja.korba=null;zrob('korba',{});/* krok w tył od drążka, na zewnątrz koła */ja.vx=sin(m.f||0)*1.4;ja.vz=cos(m.f||0)*1.4}
  /* a – w bok, b – do przodu lub do tyłu; zwraca prędkość marszu */
  function idz(dt,a,b){
    const m=mam;m.t+=dt;let k=abs(b)>.25?sign(b)*m.s:0;if(m.t>.7&&(abs(a)>.6&&abs(b)<.3)){m.bok=(m.bok||0)+dt;if(m.bok>.22){pusc();return 0}}else m.bok=0;
    if(k>0&&winda.p>=1||k<0&&winda.p<=0){if(m.rad>1&&!m.kon){m.kon=1;m.rad=0;DZ.stuk?.();if(!pchaja().f)kartka(winda.p>=1?'La plataforma ya está arriba.':'La plataforma ya está abajo.')}k=0}else if(k)m.kon=0;
    m.dk=m.t>.35?k:0;if(wyslane!==''+m.dk){wyslane=''+m.dk;zrob('korba',{b:m.b,s:m.s,k:m.dk})}
    const c=przyDrazku(m.b,m.s),e=min(1,m.t/.35),w=e*e*(3-2*e),x0=ja.x,z0=ja.z;if(m.f===undefined){m.f=c.f;m.kc=c.k}const d=c.f-m.f;m.f=c.f;
    if(e<1){ja.x=m.x+(c.x-m.x)*w;ja.z=m.z+(c.z-m.z)*w;ja.k=obr(m.k0,c.k,w);ja.g+=(-.20-ja.g)*(1-Math.exp(-dt*6))}else{ja.x=c.x;ja.z=c.z;ja.k+=d;m.rad+=abs(d)}
    ja.vx=ja.vz=0;const v=hypot(ja.x-x0,ja.z-z0)/max(dt,.001);ja.krok+=v*dt*2.1*sign(m.dk*m.s||1);return e<1?0:v}
  /* ktoś inny przy drążku: figura idzie dokładnie za nim, z łapami na drewnie */
  function postac(q,w,dt){const c=przyDrazku(w.b,w.s),d=hypot(c.x-q.x,c.z-q.z),kr=max(3.4,abs(winda.v)*160)*dt,t=d<=kr?1:kr/d;q.x+=(c.x-q.x)*t;q.z+=(c.z-q.z)*t;q.y+=(1.42-q.y)*(1-Math.exp(-dt*12));q.k=obr(q.k,c.k,1-Math.exp(-dt*(t===1?14:6)));q.przyDr=t===1;return t<1?1:min(1.2,abs(winda.v)*42)}
  /* dłonie na drążku w układzie figury (po rusz) */
  function dlonie(q,w){const C=q.b.chw;if(!C||!q.przyDr)return;const h=q.s,y=(2.42-q.y)/h,z=PRZED/h-.02;for(const i of [0,1]){C[i].p.set((i?-1:1)*.155,y,z);C[i].w=1}q.b.m.rotation.x=.11}
  function zadzwonPo(q){
    poznaj('el cencerro','dzwonek pasterski (jak u krów)',null,true);zadzwon(q);DZ.cencerro();const F=npc.mar;if(!F)return;
    if(!czuwa())return setTimeout(()=>kartka(wMorzu()?'Marina está en el mar. Puedes empujar la barra o subir por la cuesta.':wLatarni()?'Marina está en el faro. Puedes empujar la barra o subir por la cuesta.':'Marina duerme a estas horas. Puedes empujar la barra o subir por la cuesta.'),900);
    if(S().wind)return setTimeout(()=>rzuca('mar','Ya voy, ya voy.','Idę już, idę.'),500);
    const c=winda.p>.5?0:1;if(P.winda1&&P.monety<CENA)return setTimeout(()=>rzuca('mar',...KRECI.pobre[0]),600);
    const l=P.winda1?jedno(abs(F.y-1.45)>4||hypot(F.x-OS.x,F.z-OS.z)>25?KRECI.sube:KRECI.jedzie):KRECI.gratis[0];if(P.winda1){P.monety-=CENA;setTimeout(()=>{DZ.moneta();kartka(`−${CENA} monedas`)},500)}P.winda1=(P.winda1||0)+1;zapisz();setTimeout(()=>rzuca('mar',...l),900);zrob('ayuda',{c})}
  const T={
    mam:()=>mam,pusc,idz,postac,dlonie,sila,chwyc,
    /* gdzie na drążku leżą łapy tego, kto pcha i patrzy własnymi oczami */
    drazek(){if(!mam||mam.t<.2)return null;const f=katKolowrotu()+mam.b*PI/2,q=r=>[OS.x+sin(f)*r,2.42+.045,OS.z+cos(f)*r],a=q(OS.r-.19*mam.s),b=q(OS.r+.19*mam.s);return{l:a,p:b,k:f+mam.s*PI/2}},
    /* co się da kliknąć przy dźwigu */
    oferty(daje,patrzy,of){
      if(mam)return;const doO=hypot(ja.x-OS.x,ja.z-OS.z);
      if(doO<30&&abs(ja.y-1.45)<2.5){let naj=null,nd=99;for(let b=0;b<4;b++){const f=katKolowrotu()+b*PI/2,x=OS.x+sin(f)*1.45,z=OS.z+cos(f)*1.45,d=hypot(x-ja.x,z-ja.z);if(d<nd&&wolny(b)){nd=d;naj=[b,x,z]}}
        if(naj)daje(patrzy(naj[1],1.5+.92,naj[2],2.6,.62,[.35,.35,.5]),()=>of('la barra','drążek','Agárrala',()=>chwyc(naj[0])))}
      for(const q of winda.dzwonki){if(abs(q.p.y-ja.y)>4)continue;if(q.co==='plat'&&!naPlatformie(ja.x,ja.z))continue;daje(patrzy(q.p.x,q.p.y-.15,q.p.z,2.9,.5,[.45,.25,.28])*1.03,()=>of('el cencerro','dzwonek pasterski (jak u krów)',S().wind?'Marina ya viene':P.winda1?'Llama a Marina: 5 monedas':'Llama a Marina',()=>zadzwonPo(q)))}},
    regula(kto,co,d){const s=S();s.kor??={};
      if(co==='korba'){if(d.b===undefined)delete s.kor[kto];else{const b=d.b&3;if(Object.entries(s.kor).some(([i,q])=>+i!==kto&&q.b===b))return powiedz(kto,{k:'Esa barra ya está ocupada.'});s.kor[kto]={b,s:d.s<0?-1:1,k:sign(d.k||0)};if(s.kor.f&&d.k===s.kor.f.k&&d.k&&!s.wind?.r){s.wind&&(s.wind.r=1);powiedz(kto,{mowF:'razem'})}}}
      else if(co==='ayuda'){if(!s.wind&&czuwa())s.wind={c:d.c?1:0,kto,t:0}}
      s.winda=+winda.p.toFixed(5)},
    /* ktoś wyszedł z gry: jego drążek się zwalnia */
    odeszla(i){const s=S();if(s.kor)delete s.kor[i]},
    ustaw(){const s=S();if(!gosc()){s.kor={};s.wind=null}tykWindy(0,0,s.winda===undefined?1:+s.winda);if(!gosc())s.winda=winda.p},
    /* dokąd ma iść Marina, gdy ktoś zadzwonił */
    cel(){const s=S();if(!s?.wind||s.kor?.f)return null;const w=miejsceF(s);return{x:w.x,z:w.z,k:w.k,v:3.3}},
    popraw(p){poprawWinde(p)},
    mowF(co){const l=KRECI[co];if(co==='nie'){if(P.winda1>1)P.monety+=CENA;P.winda1--;zapisz()}if(l&&npc.mar&&hypot(npc.mar.x-ja.x,npc.mar.z-ja.z)<60)rzuca('mar',...jedno(l))},
    tyk(dt){
      const s=S();if(!s)return 0;s.kor??={};const v0=winda.p,v=tykWindy(dt,blokada(s)?0:gram()?sila():Object.values(s.kor).reduce((a,q)=>a+q.k,0)),dp=winda.p-v0;
      // zapadka stuka przy każdym zębie
      klik0+=abs(dp)*24*8;if(klik0>1){klik0%=1;const d=hypot(ja.x-OS.x,ja.y-1.4,ja.z-OS.z);if(gram()&&d<22&&!ja.jask)DZ.trinquete(1-d/24)}
      if(gosc())return v;
      if(s.wind){s.wind.t+=dt;const F=npc.mar;if(!s.kor.f){const w=miejsceF(s),d=F?hypot(F.x-w.x,F.z-w.z):0;if(s.wind.t>150&&d>6){const kto=s.wind.kto;s.wind=null;rozglos();powiedz(kto,{mowF:'nie'})}else if(!F||d<.7||s.wind.t>90&&d<6){s.kor.f={b:w.b,s:w.s,k:s.wind.c?1:-1};s.winda=winda.p;rozglos()}}
        else if(s.wind.c?winda.p>=1:winda.p<=0){const kto=s.wind.kto;delete s.kor.f;s.wind=null;s.winda=winda.p;rozglos();powiedz(kto,{mowF:'koniec'})}}
      // położenie platformy: na bieżąco do innych, na postoju do zapisu
      if(abs(dp)>1e-7){ost+=dt;s.winda=winda.p;if(ost>.9){ost=0;wyslij(winda.p)}ruszal=1}else if(ruszal){ruszal=0;s.winda=winda.p;rozglos()}
      return v}};
  /* wolny drążek najbliżej Mariny, po stronie, z której trzeba pchać */
  function miejsceF(s){const F=npc.mar,z=s.wind.c?1:-1;let naj=null,nd=99;for(let b=0;b<4;b++){if(Object.values(s.kor||{}).some(q=>q.b===b))continue;const p=przyDrazku(b,z),d=F?hypot(p.x-F.x,p.z-F.z):0;if(d<nd){nd=d;naj={...p,b,s:z}}}return naj||{...przyDrazku(0,z),b:0,s:z}}
  return T}
