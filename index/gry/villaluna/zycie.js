/* Życie wsi: mieszkańcy spacerują, przystają przy graczu i sami zagadują. Plan dnia liczy się z godziny gry i numeru
   osoby, a godzina jest wspólna, więc wszyscy przy wspólnej grze widzą to samo. Nikt się nie przenosi. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {kaz,staj,krok,trasa,obok,rozsun} from './chodzenie.js';
import {praca} from './zajecia.js';
import {POWITANIE,oTejPorze} from './dane.js';
const los=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
const max0=i=>i<0?0:i;const obr=(k,c,t)=>k+Math.atan2(Math.sin(c-k),Math.cos(c-k))*t,CO=1.5;
/* na rynku stoi się parami, twarzą w twarz, albo przy fontannie */
const NA_RYNKU=[[5.6,3.0,0],[5.6,4.3,1],[-4.6,-5.2,2],[-3.4,-5.6,3],[4.9,-3.6,4],[-5.7,1.2,4],[3.2,6.4,4],[-1.6,-7.6,5],[-.4,-7.4,6],[7.4,-6.0,4]],PARA={0:1,1:0,2:3,3:2,7:8,8:7};
export function stworzZycie({npc,ja,LUDZIE,ZACZEPKI,czasGry,ludzie,zajety,mowi,wolno,rosaPrzy,wCioci,cel=()=>null,wola=()=>null,plac=()=>null,wraca=()=>undefined,straz=()=>null,prog=()=>null,slychac=()=>true,corro=null,charla=null,wskazuje=()=>null}){
  const id_=Object.keys(LUDZIE),naRynek=id_.filter(i=>i!=='rosa'&&W.DRZWI[i]&&Math.hypot(W.DRZWI[i].x,W.DRZWI[i].z)<30),wlasne={},ost={},witani={};let globalnie=6,zaj=-1;
  /* krótki spacer koło własnego domu, dla tych, którzy mieszkają daleko od rynku */
  function kolo(id,z){const d=W.DRZWI[id],k=id+z;if(k in wlasne)return wlasne[k];for(let i=0;i<7;i++){const a=los(id,z,i)*6.283,r=5+los(i,id,z)*8,x=d.x+Math.sin(a)*r,y=d.z+Math.cos(a)*r;if(Math.abs(W.ziemia(x,y)-W.ziemia(d.x,d.z))>2)continue;const t=trasa(d.x,d.z,x,y);if(t&&t.length<9&&Math.hypot(t.at(-1).x-x,t.at(-1).z-y)<1)return wlasne[k]={x,z:y,k:a}}return wlasne[k]=null}
  function plan(id,C=czasGry()){const {dz,h}=C,d=prog(id)||W.DRZWI[id],dom={x:d.x,z:d.z,k:d.k};/* latarnia nie czeka: wieczorem, nocą i o świcie Marina ma tam dyżur */const la=straz(id,C);if(la)return la;if(h>19.7&&h<22.5){/* kto skrada się do tablicy ze szmatką, wraca do domu później */const noca=plac(id,C);if(noca?.pilne)return noca}const wr=wraca(id,C);if(wr===undefined?h<7.5||h>20.8:wr)return wr>1?{...dom,v:2.7}:dom;const tb=plac(id,C);if(tb)return tb;const z=dz+':'+Math.floor(h/CO),n=naRynek.indexOf(id),swoje=()=>praca(id,los(id,z,'p'))||dom;
    // wyjścia są rozłożone w czasie, żeby nie wszyscy ruszali naraz
    if(h%CO<los(id,z,'w')*.5)return null;if(los(id,z)>(n<0?.30:.36))return swoje();if(n<0)return kolo(id,z)||swoje();
    const i=(n+Math.floor(los(z)*NA_RYNKU.length))%NA_RYNKU.length,m=NA_RYNKU[i],p=NA_RYNKU[PARA[i]];return{x:m[0],z:m[1],k:p?Math.atan2(p[0]-m[0],p[1]-m[1]):Math.atan2(-m[0],-m[1])}}
  /* wyjście z domu cioci: dookoła stołu, przez drzwi, do ogrodu */
  const zDomu=()=>[[1.55,-1.05],[1.75,.6],[1.2,1.9],[0,2.6],[0,4.3]].map(([a,b])=>{const [x,z]=wCioci(a,b);return{x,z}}),wDomu=q=>{const a=q.x-W.CIOCIA.x,b=q.z-W.CIOCIA.z,c=Math.cos(W.CIOCIA.ry),s=Math.sin(W.CIOCIA.ry);return Math.abs(a*c-b*s)<W.IZBA.sz/2-.05&&Math.abs(a*s+b*c)<W.IZBA.gl/2-.05};
  function zagadnij(id,q,co){const l=co||wola(id)||(()=>{const {dz,h}=czasGry(),po=dz+POWITANIE(h);/* pierwsze spotkanie o danej porze zaczyna się od powitania */if(witani[id]!==po&&id!=='duende'){witani[id]=po;if(los(id,po)<.62)return[POWITANIE(h)+'.',h<5.5||h>=20.5?'Dobry wieczór.':'Dzień dobry.']}const w=(ZACZEPKI[id]||[]).filter(l=>oTejPorze(l[2],h)),i=(ost[id]?.n??Math.floor(los(id,dz)*w.length));ost[id]={n:(i+1)%w.length};return w[i%w.length]})();if(!l)return;q.mowi=1.7;zaj=co?zaj:0;if(l)mowi(id,l[0],l[1])}
  const podl0=m=>m.podl??=W.grunt(m.x,m.z,m.z<-60&&m.x>50?X.MORZE+2:undefined);
  const przepros=q=>{if((q.przepr||0)>0||!wolno())return;q.przepr=9;zagadnij(q.id,q,ZACZEPKI.przepraszam[Math.floor(Math.random()*ZACZEPKI.przepraszam.length)])};
  /* miejsca pod dachem młyna mają stałą drogę od progu (wej); kto tam wszedł, tą samą drogą wychodzi */
  function idzDo(id,q,p,v){const c=p.wej,naj=(l,m=1.5)=>{let j=-1,d=m;l.forEach((a,i)=>{const e=Math.hypot(a.x-q.x,a.z-q.z);if(e<d){d=e;j=i}});return j};let i=q.wew?naj(q.wew):-1;if(q.wew&&i<0)q.wew=null;
    if(q.wew&&q.wew!==c){let n=0;while(c&&n<c.length&&c[n]===q.wew[n])n++;if(n){const s=i>=n-1?[...q.wew.slice(n-1,i+1).reverse(),...c.slice(n)]:c.slice(i);q.wew=c;return kaz(q,p.x,p.z,p.k,{v,gotowa:s})}const s=q.wew.slice(0,i+1).reverse();return kaz(q,p.x,p.z,p.k,{v,srodkiem:s})}
    /* wóz potrzebuje miejsca: wyjazd s i dojazd e prowadzą po wyznaczonych punktach */if(p.przez){const {s,e}=p.przez,ko=naj(e,2.6),od=ko>=0?-1:naj(s,2.2),A=od>=0?s.slice(od):[],a=A.at(-1)||q;return kaz(q,p.x,p.z,p.k,{v,gotowa:[...A,...(ko>=0?[]:trasa(a.x,a.z,e[0].x,e[0].z)||[]),...e.slice(max0(ko)),{x:p.x,z:p.z}]})}
    if(!c)return kaz(q,p.x,p.z,p.k,{v});if(q.wew)return kaz(q,p.x,p.z,p.k,{v,gotowa:c.slice(i)});q.wew=c;kaz(q,p.x,p.z,p.k,{v,gotowa:[...(trasa(q.x,q.z,c[0].x,c[0].z)||[]),...c]})}
  return{
    wDomu,
    /* przy wejściu do gry każdy jest już tam, gdzie wypada mu być o tej godzinie */
    plan:(id,h,dz)=>plan(id,{h,dz,proba:1}),
    ustaw(){for(const id of id_){let q=npc[id],p=q&&id!=='rosa'&&(plan(id)||W.DRZWI[id]);if(!p||q.dom)continue;staj(q);if(!p.zaj&&!p.dokl)p=obok(q,p,npc);Object.assign(q,{x:p.x,z:p.z,k:p.k??q.k??0,k0:p.k??q.k??0,zaj:p.zaj||null,wew:p.wej||null});q.mpr=p;q.y=podl0(p)+(p.y||0)}},
    stop(q){staj(q);q.zaj=null},
    /* jeden krok; zwraca, jak żywo ktoś idzie */
    tyk(id,q,dt){
      const o=Math.hypot(q.x-ja.x,q.z-ja.z),rozm=q.rozm=zajety(id),/* kto przystanął i patrzy: ta osoba albo inna grająca */kto=ludzie().find(p=>{const d=Math.hypot(q.x-p.x,q.z-p.z);return d<2.7&&Math.abs(q.y-p.y)<1.8&&Math.sin(p.k)*(q.x-p.x)+Math.cos(p.k)*(q.z-p.z)>d*.72}),patrzy=!!kto,uw=rozm&&corro?.uwaga(id)||null,nr_=kto?.nr??null,lubi=patrzy&&corro?corro.poziom(id,nr_??undefined):0,
        /* w którą stronę stoi ciało: do rozmówcy, a kogo nie lubi, do tego bokiem */doKogo=()=>{/* na sąsiada, który się wtrącił, zerka się samą głową */const p=uw&&!uw.bok?uw:uw?.do||kto||ja;return Math.atan2(p.x-q.x,p.z-q.z)+(corro?corro.bokiem(id,uw?(uw.bok?uw.do?.j:uw.j)??null:nr_):0)};q.przepr=Math.max(0,(q.przepr||0)-dt);
      const cq=cel(id);if(id==='rosa'){if(rosaPrzy(q)&&!cq){q.k=obr(q.k,q.k0,1-Math.exp(-dt*3));return 0}if(q.stol||q.wDomu&&!q.tr&&!cq){q.stol=false;const d=W.DRZWI.rosa,s=zDomu();kaz(q,d.x,d.z,d.k,{srodkiem:s})}q.wDomu=wDomu(q)}
      // ktoś chce porozmawiać: przystaje i patrzy na gracza, ale nie w nieskończoność
      q.stoi=patrzy?(q.stoi||0)+dt:Math.max(0,(q.stoi||0)-dt*2);
      // przy pracy nie przerywa się dlatego, że ktoś patrzy; dopiero rozmowa odrywa od roboty
      /* quest każe coś robić w danym miejscu: ta praca trwa także podczas rozmowy, bo to o niej się rozmawia */if(cq?.zaj&&!q.zaj&&!q.tr&&!q.wDomu&&Math.hypot(q.x-cq.x,q.z-cq.z)<.75){q.zaj=cq.zaj;q.mpr=cq}
      /* wskazuje na coś: stoi w miejscu całym ciałem w tamtą stronę, także w rozmowie */const ws=cq?.zaj||q.tr&&(!rozm||q.wDomu)?null:wskazuje(id);if(ws){if(q.zaj)q.przerwa=1;q.stoi=0;q.ide=X.mix(q.ide||0,0,1-Math.exp(-dt*9));const k=Math.atan2(ws.x-q.x,ws.z-q.z),u=Math.atan2(ja.x-q.x,ja.z-q.z)-k,a=Math.atan2(Math.sin(u),Math.cos(u)),/* rzecz za plecami: staje trochę bokiem, żeby było widać łapę, a na czas zerknięcia skręca się mocniej; łapa zostaje przy rzeczy */s=Math.sign(a)*(ws.zerka?Math.min(1.1,Math.max(0,Math.abs(a)-1.15)):Math.min(.55,Math.max(0,Math.abs(a)-2)));q.k=obr(q.k,k+s,1-Math.exp(-dt*6));return q.ide}
      if(q.zaj){const p=cq?cq.zaj?cq:null:plan(id);if(cq&&!cq.zaj||p&&p.zaj!==q.zaj)q.zaj=null;else{q.tr=null;q.dokad=null;q.mysl=.5;const m=p||q.mpr;q.mpr=m;/* w pogawędce z sąsiadem też odrywa się od roboty */const ch=rozm?null:charla?.patrz(id);const wQ=rozm&&!cq?.zaj;q.przerwa=wQ||ch?1:Math.max(0,(q.przerwa||0)-dt);const e=1-Math.exp(-dt*6);if(m){q.x=X.mix(q.x,m.x,e);q.z=X.mix(q.z,m.z,e);q.y=X.mix(q.y,podl0(m)+(m.y||0),e)}q.ide=X.mix(q.ide||0,0,1-Math.exp(-dt*9));q.k=obr(q.k,wQ?doKogo():ch?Math.atan2(ch.x-q.x,ch.z-q.z)+(ch.bok||0):m?m.k:q.k,1-Math.exp(-dt*5));return q.ide}}
      /* rozmawia z sąsiadem: stoi przodem do niego i nie zważa na to, kto patrzy */const ch=rozm||cq||q.tr||q.wDomu?null:charla?.patrz(id);if(ch){q.stoi=0;q.mk=null;q.ide=X.mix(q.ide||0,0,1-Math.exp(-dt*9));q.k=obr(q.k,Math.atan2(ch.x-q.x,ch.z-q.z)+(ch.bok||0),1-Math.exp(-dt*(ch.bok?2.6:4.5)));if((q.mysl=(q.mysl||0)-dt)<=0)q.mysl=.5;return q.ide}
      if(rozm||patrzy&&!cq?.za&&q.stoi<(cq?cq.smialo?-1:3:plac(id,czasGry())?.pilne?0:lubi<0?lubi<-1?0:2.5:lubi>0?24:14)&&!(q.wDomu&&q.tr)){const kr=rozm&&corro?corro.podejdz(id,q,uw,dt):0;q.ide=X.mix(q.ide||0,kr,1-Math.exp(-dt*9));q.k=obr(q.k,doKogo(),1-Math.exp(-dt*5));return q.ide}
      // quest: idzie za graczem albo tam, gdzie zaczyna się scena
      if(cq?.za){if(!q.za){staj(q);q.za=cq.za}return krok(q,dt,ludzie(),npc,przepros)}else if(q.za)staj(q);
      if(!q.wDomu&&(q.mysl=(q.mysl||0)-dt)<=0){q.mysl=cq?.8:1+los(id)*.8;let p=cq||plan(id);/* miejsce obok, gdy ktoś już tam jest; raz wybrane zostaje, dopóki plan się nie zmieni */if(p&&!p.zaj&&!p.dokl){const kl=p.x.toFixed(1)+','+p.z.toFixed(1),n=q.obok?.kl===kl&&obok(q,q.obok.p,npc)===q.obok.p?q.obok.p:obok(q,p,npc);q.obok={kl,p:n};p=n}if(p?.zaj&&!q.tr&&Math.hypot(q.x-p.x,q.z-p.z)<.75){q.zaj=p.zaj;q.mpr=p;return 0}if(p&&!(q.dokad&&Math.hypot(q.dokad.x-p.x,q.dokad.z-p.z)<.3)&&Math.hypot(q.x-p.x,q.z-p.z)>.4){idzDo(id,q,p,p.v||(cq?2.4:0));if(q.brak)q.mysl=20}else if(p)q.mk=p.k}
      if(q.tr)return krok(q,dt,ludzie(),npc,przepros);
      q.ide=X.mix(q.ide||0,0,1-Math.exp(-dt*8));const bl=corro?.osobaPrzy(q,8),ps=bl?corro.poziom(id,bl.j):0,doN=corro?bl&&ps>=0&&bl.d<(ps>0?8:4.5):o<4.5;q.k=obr(q.k,doN?Math.atan2((bl?.p||ja).x-q.x,(bl?.p||ja).z-q.z):q.mk??W.DRZWI[id]?.k??q.k0,1-Math.exp(-dt*3));return q.ide},
    rozsun:dt=>rozsun(npc,dt),
    /* mieszkaniec sam się odzywa, kiedy ktoś przechodzi obok */
    zaczepki(dt){zaj+=dt;for(const i in ost)ost[i].t=(ost[i].t??90)-dt;globalnie-=dt;if(globalnie>0||!wolno())return;globalnie=.6;
      for(const id of id_){const q=npc[id];if(!q||!q.jest||q.siad||q.drzem||q.cel||cel(id)||!slychac(q)||(ost[id]?.t??0)>0)continue;/* kogo nie lubi, tego nie zaczepia; kogo lubi, do tego woła z daleka */const ps=corro?corro.poziom(id):0;if(ps<0||corro?.wRozmowie(id))continue;const d=Math.hypot(q.x-ja.x,q.z-ja.z);if(d>(ps>0?8:5)||d<1||Math.abs(q.y-ja.y)>2||Math.sin(ja.k)*(q.x-ja.x)+Math.cos(ja.k)*(q.z-ja.z)<d*.5)continue;zagadnij(id,q);(ost[id]??={n:0}).t=95;globalnie=22;return}}
  }}
