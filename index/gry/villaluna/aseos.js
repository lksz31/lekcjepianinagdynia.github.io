/* Kto z mieszkańców chodzi do którego wychodka i kiedy. Każdy idzie sam ze swojego miejsca, otwiera drzwi, zamyka je za sobą, a potem myje łapy w miednicy obok.
   Gdy budka jest zajęta, czeka się obok i czasem popędza. Budki stawia zapasy.js (wychodek), a Zorro ma własną w retrete.js. Nowa osoba: jeden wiersz w KTO i nazwa budki w RETRETE (pytania.js). */
import * as W from './swiat.js';
import {Z} from './zapasy.js';
import {RETRETE} from './pytania.js';
const {sin,cos,atan2,exp,hypot,min,abs}=Math;
/* do której budki: RETRETE w pytania.js; p: godziny, o które się wychodzi (co dzień trochę inaczej); zaj: co mówi zza drzwi; kol: co mówi w kolejce */
export const KTO={
 rosa:{p:[8.1,13.4,18.9],zaj:['¡Un momento, corazón!','Chwileczkę, kochanie!'],kol:['Sin prisa, que yo espero.','Bez pośpiechu, poczekam.']},
 luis:{p:[8.9,15.8,20.1],zaj:['¡Ocupado! Estoy pensando.','Zajęte! Myślę.'],kol:['Espero. No tengo prisa.','Czekam. Nie spieszy mi się.']},
 kram:{p:[7.6,14.2,19.2],zaj:['¡Ya salgo!','Już wychodzę!'],kol:['¿Te falta mucho? He dejado el puesto solo.','Długo jeszcze? Zostawiłam stragan bez opieki.']},
 pedro:{p:[7.7,13.1,18.4],zaj:['¡Ocupado! Y la puerta la hice yo.','Zajęte! A drzwi sam robiłem.'],kol:['¿Te has dormido ahí dentro?','Śpisz tam w środku?']},
 paco:{p:[7.9,14.6,19.5],zaj:['¡Hay gente!','Zajęte!'],kol:['¿Te falta mucho? Tengo el pan en el horno.','Długo jeszcze? Mam chleb w piecu.']},
 maria:{p:[7.8,12.6,19.3],zaj:['¡Está ocupado!','Zajęte!'],kol:['Tranquilidad. Yo espero.','Spokojnie. Poczekam.']},
 ines:{p:[7.8,13.8,19.7],zaj:['Un momento, por favor.','Chwileczkę, proszę.'],kol:['¿Te falta mucho?','Długo jeszcze?']},
 luz:{p:[10.1,15.3,20.2],zaj:['Estoy dentro.','Jestem w środku.'],kol:['Hay cosas que no esperan. Esta, por ejemplo.','Są rzeczy, które nie czekają. Na przykład ta.']},
 duende:{p:[9.4,14.9,19.0],zaj:['¡Aquí no hay nadie!','Tu nikogo nie ma!'],kol:['¡Toc, toc, toc!','Puk, puk, puk!']},
 benito:{p:[7.3,12.4,18.6],zaj:['¡Hay gente!','Zajęte!'],kol:['¡Venga, que el viento no espera!','No dalej, wiatr nie czeka!']},
 carmen:{p:[8.4,16.2,18.9],zaj:['¡Ni aquí me dejáis tranquila!','Nawet tutaj nie dacie mi spokoju!'],kol:['¿Quién está dentro? ¿Nico?','Kto jest w środku? Nico?']},
 nico:{p:[8.0,13.4,17.6],zaj:['¡Estoy yo!','Ja tu jestem!'],kol:['¡Date prisa, por favor!','Pospiesz się, proszę!']},
 trini:{p:[8.15,13.5,17.8],zaj:['¡Estamos Pepa y yo!','Jesteśmy tu z Pepą!'],kol:['¡Tengo pis!','Siku mi się chce!']},
 salva:{p:[6.9,12.9,18.7],zaj:['¡Hay gente! Y sin teja.','Zajęte! I bez dachówek.'],kol:['Tranquilidad. Yo espero.','Spokojnie. Poczekam.']},
 nuria:{p:[7.5,13.6,19.3],zaj:['¡Un momento!','Chwileczkę!'],kol:['¿Eres tú, Quique?','To ty, Quique?']},
 remedios:{p:[8.9,13.3,19.15],zaj:['Hay gente. Y la gente tiene su edad.','Zajęte. A zajmujący ma swoje lata.'],kol:['Espero. He esperado cosas peores.','Czekam. Czekałam już na gorsze rzeczy.']},
 quique:{p:[7.7,13.3,19.2],zaj:['¡Ocupado! Voy por el setenta.','Zajęte! Jestem przy siedemdziesięciu.'],kol:['Espero. Cuento hasta cien.','Czekam. Liczę do stu.']},
 mar:{p:[8.6,12.2,16.7],zaj:['Ocupado. Ya acabo.','Zajęte. Już kończę.'],kol:['Espero. El mar también espera.','Czekam. Morze też czeka.']}};
const OKNO=1.6,MYCIE=.20,W_SRODKU=9;
const los=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
const obr=(a,b,e)=>a+atan2(sin(b-a),cos(b-a))*e;
/* łapy trą się o siebie nad miednicą; niższa osoba trzyma je niżej */
const rece=(i,h)=>{const y=Math.max(.77,.655*h);return{v:['lavarse las manos','myć ręce'],zd:[`${i} se está lavando las manos.`,`${i} myje ręce.`],k:[0,.72,.58],rz:{},
  r(t,u){const s=sin(t*9),g=.5+.5*sin(t*1.5);for(const e of [1,-1])u.chwyt(e>0?1:2,e*.040+s*.018*e,y+e*s*.016+.03*g,.335);return{l:-1.1,p:-1.1,poch:.30+.03*sin(t*1.5)}}}};
export const budka=k=>Z.drz.find(o=>o.k===k);
export function stworzAseos({ja,osoby,npc,LUDZIE,S,DZ,rzuca,cel,rozm,wazne,zrob,gosc}){
  const st={},byl={},kolej={},mycie={};let zegar=0,dzien=-1;
  const ludzie=()=>[ja,...Object.values(osoby)],wBudce=(o,q)=>hypot(q.x-o.sr.x,q.z-o.sr.z)<.62&&abs(q.y-o.sr.y)<1,gracz=o=>ludzie().some(q=>wBudce(o,q)),blisko=o=>hypot(ja.x-o.p.x,ja.z-o.p.z);
  const okres=(id,{h,dz})=>KTO[id].p.findIndex((p,i)=>{const t=p+(los(id,dz,i,'wc')-.5)*.6;return h>=t&&h<t+OKNO}),klucz=(id,dz,i)=>id+dz+':'+i;
  const zajM={},zajMyje=id=>zajM[id]??=rece(LUDZIE[id].i,LUDZIE[id].h||1.2),myje=(o,id)=>Object.keys(npc).some(n=>n!==id&&npc[n]?.zaj&&npc[n].zaj===zajM[n]&&hypot(npc[n].x-o.umy.x,npc[n].z-o.umy.z)<.6);
  /* kto akurat pomaga przy remoncie domu nr 10, nie wraca do wsi, tylko korzysta z budki obok */
  const ktora=id=>{const q=npc[id],o=RETRETE[id]==='palomar'?null:budka('palomar');return o&&q&&hypot(q.x-o.p.x,q.z-o.p.z)<16?'palomar':RETRETE[id]};
  /* które miejsce w kolejce: 0 – pod drzwiami; kto przestał pytać, ten wypada */
  function miejsce(o,id){const l=(kolej[o.k]||[]).filter(e=>zegar-e.t<4||e.id===id);let e=l.find(e=>e.id===id);if(!e)l.push(e={id});e.t=zegar;kolej[o.k]=l;const n=l.indexOf(e),z=st[o.k]&&st[o.k].id!==id||gracz(o)?1:0;return n+z}
  function plan(id,C){const K=KTO[id];if(!K)return null;const i=okres(id,C);if(i<0)return null;const o=budka(ktora(id));if(!o)return null;const kl=klucz(id,C.dz,i),po=byl[kl];
    if(po===undefined){if(!C.proba&&!st[o.k]?.kl?.startsWith?.(id+C.dz)&&wazne(id,C))return null;const n=C.proba?0:miejsce(o,id),m=n?o.kol[min(n,o.kol.length)-1]:o.prz;return{x:m.x,z:m.z,k:atan2(o.p.x-m.x,o.p.z-m.z),pilne:1,dokl:1}}
    if(C.h>po+MYCIE)return null;/* przy miednicy stoi się po jednej osobie, a kto już umył ręce, ten nie wraca */if(myje(o,id))byl[kl]=C.h;
    const m=myje(o,id)?o.kol[0]:o.umy;return{x:m.x,z:m.z,k:atan2(o.mis.x-m.x,o.mis.z-m.z),pilne:1,dokl:1,...(m===o.umy?{zaj:zajMyje(id)}:{})}}
  const koniec=o=>{delete st[o.k];o.kto=null;if(!gosc()&&S().piw?.w?.[o.k])zrob('piw',{w:o.k,v:0})};
  /* ktoś stoi na drodze: czeka i prosi o przejście */
  const zagrodzone=(q,p)=>{const a=p.x-q.x,b=p.z-q.z,l=hypot(a,b)||1;return ludzie().some(g=>{const u=g.x-q.x,v=g.z-q.z,d=hypot(u,v);return d<.75&&abs(g.y-q.y)<1.4&&(u*a+v*b)/(l*(d||1))>.5})};
  const idz=(q,p,y,dt,s)=>{q.y+=(y-q.y)*(1-exp(-dt*7));if(zagrodzone(q,p)){s.stoi=(s.stoi||0)+dt;if(s.stoi>1.6&&!s.prosil){s.prosil=1;rzuca(q.id,'Con permiso.','Przepraszam, chcę przejść.')}return 0}s.stoi=0;const a=p.x-q.x,b=p.z-q.z,d=hypot(a,b),k=min(d,.75*dt);if(d>.001){q.x+=a/d*k;q.z+=b/d*k;q.k=obr(q.k,atan2(a,b),1-exp(-dt*9));q.krok+=k*2.1}return d<.03?2:1};
  const stoi=(q,k,dt)=>{q.k=obr(q.k,k,1-exp(-dt*6));return 0};
  return{plan,budka,
    /* podchodzi (to prowadzi zycie.js), otwiera, wchodzi, zamyka za sobą, wychodzi */
    tyk(id,q,dt){const K=KTO[id];if(!K)return null;const o=budka(ktora(id));if(!o)return null;let s=st[o.k];/* ktoś odpłynął łodzią albo odszedł daleko: budka jest wolna */if(s?.id===id&&hypot(q.x-o.p.x,q.z-o.p.z)>5){koniec(o);q.skryty=false;s=null}
      if(!s||s.id!==id){if(s||window.BEZ_SPACERU||q.iz||q.cel||q.tr||q.siad||cel(id)||rozm(id))return null;const C={h:S().h,dz:S().dz},i=okres(id,C);if(i<0)return null;const kl=klucz(id,C.dz,i);if(byl[kl]!==undefined)return null;
        if(hypot(q.x-o.prz.x,q.z-o.prz.z)>.35){/* w kolejce */const e=kolej[o.k]?.find(e=>e.id===id);if(e&&hypot(q.x-o.p.x,q.z-o.p.z)<4.5){e.c=(e.c||0)+dt;if(e.c>7&&!e.rz&&(st[o.k]||gracz(o))&&blisko(o)<14){e.rz=1;rzuca(id,K.kol[0],K.kol[1])}}return null}
        if(gracz(o)&&o.kat<.5)return null;if(miejsce(o,id))return null;q.zaj=null;s=st[o.k]={id,f:'otwiera',t:0,kl,ile:W_SRODKU+los(id,C.dz,i)*6};o.kto={id,v:1,puk:()=>rzuca(id,K.zaj[0],K.zaj[1])}}
      const d=o.p,na=atan2(d.x-q.x,d.z-q.z),po=f=>{s.f=f;s.t=0};s.t+=dt;q.zaj=null;q.dokad=null;q.mysl=.5;q.skryty=s.f==='srodek'&&o.kat<.25;o.kto.v=s.f==='srodek'||s.f==='koniec'?0:1;
      if(s.f==='otwiera'){if(cel(id)||gracz(o)){koniec(o);return{v:0}}if(o.kat>.97&&s.t>.4)po('wchodzi');return{v:stoi(q,na,dt)}}
      if(s.f==='wchodzi'){const r=idz(q,o.sw0,o.y1,dt,s);if(r===2)po('srodek');return{v:r?.5:0}}
      if(s.f==='srodek'){if(o.kat<.12)q.jest=false;const v=stoi(q,o.ry,dt);if(s.t>(cel(id)?2:s.ile))po('wychodzi');return{v}}
      if(s.f==='wychodzi'){if(o.kat<.97)return{v:stoi(q,o.ry,dt)};const r=idz(q,o.prz,W.grunt(o.prz.x,o.prz.z,q.y+.4),dt,s);if(r===2)po('koniec');return{v:r?.5:0}}
      if(o.kat>.02&&s.t<3)return{v:stoi(q,na,dt)};if(S().dz!==dzien){for(const k in byl)delete byl[k];dzien=S().dz}byl[s.kl]=S().h;koniec(o);q.skryty=false;q.y=W.grunt(q.x,q.z,q.y+.5);q.tr=null;q.dokad=null;q.mysl=0;return{v:0}},
    zegar(dt){zegar+=dt},stan:()=>Object.fromEntries(Object.entries(st).map(([k,s])=>[k,s.id+' '+s.f])),byl:()=>byl,kolej:()=>kolej}}
