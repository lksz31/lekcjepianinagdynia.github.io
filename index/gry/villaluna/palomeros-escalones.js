/* Quique liczy stopnie uliczki (La Cuesta): codziennie schodzi po południu na plażę i wchodzi na górę stopień po stopniu, naprawdę po wszystkich.
   Stopni jest 132 (serie z cuesta-uklad.js). Wychodzi mu inaczej, bo na podeście czasem mówi tę samą liczbę drugi raz albo jedną zjada:
   kto idzie obok i słucha, może to usłyszeć. Gdy ktoś idzie z nim od samego dołu, liczy uważniej; kto go zagada, tego dnia odejmie mu jeden stopień.
   Nie ma głosu, więc widać sam napis. Teksty: LICZY w palomeros-dane.js. Podpina to palomeros.js. */
import * as W from './swiat.js';
import {GODZ} from './czas.js';
import {deszcz} from './lluvia.js';
import {clases} from './escuela.js';
import {WIEDZA} from './pytania.js';
import {DOL,GORA,PLACYK,STOPIEN,naCuescie} from './cuesta-uklad.js';
import {LICZY} from './palomeros-dane.js';
const {sin,cos,abs,min,max,hypot,atan2,exp,floor}=Math;
export const ZEJSCIE=15.95,START=16.9,KONIEC_L=18.9;
/* ---------- liczebniki ---------- */
const JED=['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte','veintiuno','veintidós','veintitrés','veinticuatro','veinticinco','veintiséis','veintisiete','veintiocho','veintinueve'],DZ_=['','','','treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa'];
export const liczebnik=n=>n<30?JED[n]:n<100?DZ_[floor(n/10)]+(n%10?' y '+JED[n%10]:''):n===100?'cien':'ciento '+liczebnik(n-100);
/* kilka liczb z rzędu; powyżej stu setkę mówi się tylko przy pierwszej, tak jak naprawdę liczą dzieci */
const ciag=(a,b)=>{const o=[];for(let n=a;n<=b;n++)o.push(n>101&&o.length?liczebnik(n-100):liczebnik(n));return o.join(', ')},cyfry=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i).join(', '),duza=t=>t[0].toUpperCase()+t.slice(1);
/* ---------- droga: dolna uliczka, placyk, górna ---------- */
const PRZEJ=(()=>{const a=DOL.w(DOL.L),b=GORA.w(0),p=[[a.x,a.z],[PLACYK.x+.5,PLACYK.z-.1],[b.x,b.z]],d=[0];for(let i=1;i<3;i++)d.push(d[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return{p,d,L:d[2]}})();
export const DLUGA=DOL.L+PRZEJ.L+GORA.L;
const naDrodze=v=>{if(v<=DOL.L)return DOL.w(v);const u=v-DOL.L;if(u>=PRZEJ.L)return GORA.w(u-PRZEJ.L);const i=u<PRZEJ.d[1]?0:1,t=(u-PRZEJ.d[i])/(PRZEJ.d[i+1]-PRZEJ.d[i]),A=PRZEJ.p[i],B=PRZEJ.p[i+1],l=hypot(B[0]-A[0],B[1]-A[1])||1;return{x:A[0]+(B[0]-A[0])*t,z:A[1]+(B[1]-A[1])*t,tx:(B[0]-A[0])/l,tz:(B[1]-A[1])/l}};
const SERIE=[...DOL.cz.filter(c=>c.st).map(c=>c.s),...GORA.cz.filter(c=>c.st).map(c=>c.s+DOL.L+PRZEJ.L)],Q=STOPIEN[2],GL=STOPIEN[1];
export const ILE=SERIE.length*Q;
/* ile stopni jest już pod stopami w miejscu v i w której to serii (−1: na podeście) */
const stopni=v=>{let n=0;for(let i=0;i<SERIE.length;i++){const u=v-SERIE[i];if(u<0)return{n,s:-1};if(u<Q*GL)return{n:n+floor(u/GL)+1,s:i,w:floor(u/GL)+1};n+=Q}return{n,s:-1}};
/* co dziś wyjdzie, gdy nikt nie przeszkadza: numery serii, przed którymi się myli (−1 liczba powtórzona, +1 zjedzona) */
const DNI=[[[4,-1]],[[2,-1],[8,-1]],[[6,-1]],[[9,-1]],[[1,-1],[5,-1],[10,-1]],[[3,-1]],[[7,1]],[[8,-1]],[[5,-1]],[[4,-1],[9,-1]],[[2,-1]],[[1,-1],[3,-1],[6,-1],[9,-1]]];
const bledy=dz=>DNI[((dz%DNI.length)+DNI.length)%DNI.length];
export const wynik=dz=>ILE+bledy(dz).reduce((a,[,b])=>a+b,0);
export function stworzEscalones(G){
  const {npc,ja,P}=G,S=()=>G.S(),blisko=(r=9)=>{const q=npc.quique;return hypot(q.x-ja.x,q.z-ja.z)<r&&abs(q.y-ja.y)<3};
  let st=null,cz=0,klik=0,spr=0,opis='';const DNO=naDrodze(.6);
  const pam=()=>(P.palomeros??={}),ile=dz=>{const e=pam().esc;return e?.[0]===dz?e[1]:e?.[2]===dz?e[3]:wynik(dz)};
  const mow=(l,n)=>{if(blisko()&&!G.otwarte()&&P.intro>1)G.rzuca('quique',...(n!=null?wypelnij(l,n):l))};
  const pogoda=()=>{const d=deszcz(S().dz,S().h);return d.pada<=.1&&!(d.idzie!=null&&d.idzie<.45)};
  /* czy tego dnia w ogóle pójdzie: w deszcz nie, a w klasie musi być już po wszystkim */
  const pora=()=>{const {h,dz}=S();return h>=ZEJSCIE&&h<KONIEC_L&&pam().esc?.[0]!==dz&&pogoda()&&h>clases(dz).at(-1).h1};
  /* dokąd idzie: na sam dół, tam chwilę czeka; potem prowadzi go krok() */
  function plan(C){const q=npc.quique;if(C.h<ZEJSCIE||C.h>=KONIEC_L)return null;if(C.proba)return null;if(st)return{x:q.x,z:q.z,k:q.k,pilne:1};if(!pora()||C.h>START+.55)return null;return{x:DNO.x,z:DNO.z,k:atan2(DNO.tx,DNO.tz),dokl:1,v:1.75,pilne:1}}
  const zacznij=()=>{st={v:.6,e:0,i:-1,po:'',bok:0,dz:S().dz,razem:blisko(7)?1:0,zle:0,stoi:0,gada:0,ost:-9,pauza:2.8};mow(st.razem?LICZY.razem:LICZY.start)};
  const zapisz=n=>{const p=pam(),dz=S().dz;p.esc=[dz,n,dz-1,ile(dz-1)];G.zapisz()};
  /* jeden krok w górę; zwraca szybkość dla nóg albo null, gdy Quique robi teraz co innego */
  function krok(q,dt){cz+=dt;const s=S();if(!st){if(s.h>=START&&s.h<START+.55&&pora()&&!q.iz&&!q.siad&&!G.rozm('quique')&&hypot(q.x-DNO.x,q.z-DNO.z)<.7)zacznij();else return null}
    if(s.dz!==st.dz||s.h>KONIEC_L+.6||s.h<ZEJSCIE||!pogoda()||q.iz||q.siad||hypot(q.x-(st.x??q.x),q.z-(st.z??q.z))>1.5){st=null;return null}
    if(G.rozm('quique')){st.gada=1;return null}G.stop(q);
    const p=naDrodze(st.v),l=stopni(st.v),naStopniach=l.s>=0;/* ktoś stoi na drodze: mija go bokiem i mówi, na którym stopniu */
    const dx=ja.x-p.x,dz=ja.z-p.z,wz=dx*p.tx+dz*p.tz,po=dx*-p.tz+dz*p.tx,przede=wz>-.3&&wz<1.9&&abs(ja.y-q.y)<1.6,cel=przede&&abs(po)<1.1?(po>0?po-.95:po+.95):0;st.bok+=(max(-.82,min(.82,cel))-st.bok)*(1-exp(-dt*3));
    if(przede&&wz>.2&&naStopniach&&abs(po)<.6&&cz-(st.mija??-99)>14){st.mija=cz;const na=min(ILE,stopni(st.v+wz).n);mow(LICZY.stoisz,na+st.e)}
    const stoi=przede&&wz>0&&hypot(dx-st.bok*-p.tz,dz-st.bok*p.tx)<.55;
    if(st.gada){st.gada=0;st.pauza=1.9;mow(LICZY.gdzie,max(1,l.n+st.e))}
    if((st.pauza=(st.pauza||0)-dt)>0)return pozycja(q,p,dt,0);
    const v=stoi?0:naStopniach?.60:1.02;st.v+=v*dt;const n=stopni(st.v);
    /* nowa seria: tu powstaje pomyłka */
    if(n.s>=0&&n.s!==st.i){st.i=n.s;const b=bledy(st.dz).find(([i])=>i===n.s);if(b&&!(st.razem&&blisko(11)))st.e+=b[1];if(st.zgub){st.zgub=0;st.e--}if(!blisko(16))st.razem=0;const a=n.s*Q+1+st.e;if(cz>st.ost)mow([duza(ciag(max(1,a),a+2))+'…',cyfry(max(1,a),a+2)+'…'])}
    else if(n.s>=0&&n.w>=Q-2&&st.po!==n.s){st.po=n.s;const b=(n.s+1)*Q+st.e;if(cz>st.ost)mow(['…'+ciag(b-2,b)+'.','…'+cyfry(b-2,b)+'.'])}
    if(st.v>=DLUGA-.4){const w=ILE+st.e-(st.zgub?1:0),r=st.razem;zapisz(w);if(blisko(12)){G.rzuca('quique',...wypelnij(r&&w===ILE?LICZY.wynik.razem:LICZY.wynik[w]||LICZY.wynik.x,w));if(r)G.lubGo('quique',.5)}q.gst={g:'licz',c:G.zeg?.()??0,s:2.2};st=null;q.mysl=2.5;return null}
    return pozycja(q,naDrodze(st.v),dt,v)}
  const wypelnij=(l,n)=>[l[0].replace('{n}',liczebnik(n)).replace('{N}',duza(liczebnik(n))),l[1].replace('{n}',n)];
  function pozycja(q,p,dt,v){const x=p.x-p.tz*st.bok,z=p.z+p.tx*st.bok,k=atan2(p.tx,p.tz);st.x=q.x=x;st.z=q.z=z;q.k+=atan2(sin(k-q.k),cos(k-q.k))*(1-exp(-dt*6));const y=naCuescie(x,z,1)??W.grunt(x,z,q.y+.4);q.y+=(y-q.y)*(1-exp(-dt*14));q.krok+=v*dt*2.7/q.h;q.ide=(q.ide||0)+(min(1,v/1.5)-(q.ide||0))*(1-exp(-dt*10));return q.ide}
  /* palec skacze ze stopnia na stopień */
  function lapy(){const q=npc.quique,C=q?.b?.chw;if(!st||!C||st.pauza>0)return;const h=q.h/q.s,f=st.v/GL%1,n=stopni(st.v).s>=0;C[1].p.set(-.13*h,(.50-(n?.045*sin(f*Math.PI):0))*h,.40*h);C[1].w=max(C[1].w,.9)}
  /* patrzy pod nogi, na stopnie przed sobą */
  const patrz=()=>{if(!st||st.pauza>0)return null;const p=naDrodze(min(DLUGA,st.v+1.5));return{x:p.x,z:p.z,y:naCuescie(p.x,p.z)??npc.quique.y,odrywa:1}};
  /* pierwsze zagadanie w trakcie liczenia tylko go myli, drugie zaczyna rozmowę */
  function przerywa(){if(!st)return false;const t=performance.now();if(klik&&t-klik<9000){klik=0;return false}klik=t;const n=max(1,stopni(st.v).n+st.e);if(!st.zle){st.zle=1;st.zgub=1;st.razem=0}st.pauza=1.6;st.ost=cz+3;G.rzuca('quique',...wypelnij(LICZY.nieMow,n));return true}
  /* co mówi o wyniku, gdy ktoś pyta; do WIEDZA trafia to raz na chwilę */
  function tyk(dt){if((spr-=dt)>0)return;spr=1;const {dz,h}=S(),byl=pam().esc?.[0]===dz||h>=KONIEC_L,w=liczebnik,t=byl?`Hoy, ${w(ile(dz))}. Ayer, ${w(ile(dz-1))}. Mañana te digo.`:`Ayer, ${w(ile(dz-1))}. Hoy todavía no los he contado.`;if(t!==opis)WIEDZA.quique.esc=opis=t}
  function opcje(uz,raz,rozmowa){const o=[],{dz,h}=S(),byl=pam().esc?.[0]===dz||h>=KONIEC_L;
    if(!byl&&!st&&raz('kiedy'))o.push({es:LICZY.p[0],pl:LICZY.p[1],f(){uz('kiedy');rozmowa(...(!pogoda()&&h>12?LICZY.deszcz:h>START+.55?LICZY.nie:LICZY.o))}});
    if(byl&&raz('ile')){const n=ile(dz);o.push({es:LICZY.ile[0],pl:LICZY.ile[1],f(){uz('ile');rozmowa(...wypelnij(LICZY.powie[n]||LICZY.powie.x,n),[{es:LICZY.mnie[0],pl:LICZY.mnie[1],f:()=>rozmowa(...LICZY.oNas)}])}})}return o}
  /* to samo zapytane własnymi słowami (pytania.js); t: małe litery bez akcentów, ze spacją na początku i na końcu */
  WIEDZA.quique.slyszy=t=>{const {dz,h}=S(),byl=pam().esc?.[0]===dz||h>=KONIEC_L,m=t.match(/ (?:me salen|me han salido|he contado|son|a mi) (?:solo )?(ciento (?:veinti\p{L}+|treinta(?: y \p{L}+)?)|\d{3}) /u);
    if(m)return(/^(ciento treinta y dos|132)$/.test(m[1])?LICZY.oNas:LICZY.inny)[0];
    if(/ (cuantos|cuantas) .*(salido|salen|contado) /.test(t)&&!/ (dias|anos|veces|palomas|ventanas) /.test(t))return byl?wypelnij(LICZY.powie[ile(dz)]||LICZY.powie.x,ile(dz))[0]:opis||null;
    if(/ (cuentas|contar|cuentes|cuento) .*escalones /.test(t)&&!/ cuantos /.test(t))return(byl?LICZY.juz:!pogoda()&&h>12?LICZY.deszcz:h>START+.55?LICZY.nie:LICZY.o)[0];return null};
  return{plan,krok,lapy,patrz,przerywa,tyk,opcje,trwa:()=>!!st,stan:()=>st&&{...st,...stopni(st.v)},ile,test:{naDrodze,stopni,SERIE,DNO,ustaw:v=>{st&&(st.v=v,st.x=null)}}}}
