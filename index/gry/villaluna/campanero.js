/* Kto i kiedy dzwoni (życzenia OP). Raz, krótko przed lekcją: pan Luis idzie pod wieżę i ciągnie za linę. Trzy razy, gdy przypływa barka:
   Marina schodzi na pomost i dzwoni dzwonem w porcie (campana-puerto.js). W południe bije sam zegar (campanario.js).
   Wspólny stan prowadzi gospodarz: S.campo = {id: kto idzie albo dzwoni, kl, n: ile razy, h: o której, do: potem już za późno,
   t: kiedy zaczął ciągnąć, z: co już było, o: {n, t} ostatnie dzwonienie (H: o której lekcja)}. Uderzenia każde urządzenie odlicza u siebie od t. */
import {GODZ,idzie} from './czas.js';
import {CUERDA} from './campanario.js';
import {PUERTO} from './campana-puerto.js';
import {MIEJSCE} from './obejscia.js';
const {hypot,sin,cos,max}=Math;
/* o której zaczynają się lekcje danego dnia; dzwonek jest PRZED godzin wcześniej (ok. 35 sekund: tyle, żeby dojść do szkoły) */
export const lekcje=dz=>[9];
const PRZED=.42;
/* dla liczby uderzeń: miejsce, odstęp, kiedy pierwsze, prędkość dojścia */
const JAK={1:{m:CUERDA,co:2.1,start:.7,v:1.9},3:{m:PUERTO,co:1.15,start:.55,v:1.6}},czas=n=>JAK[n].start+n*JAK[n].co+.6;
const WOLA={1:['¡A clase!','Na lekcję!']};
const MYSL={1:'Una campanada. ¿Por qué será?',3:'Tres campanadas. ¿Por qué será?'};
const ODP={1:['Un toque: empieza la clase.','Jedno uderzenie: zaczyna się lekcja.'],3:['Tres toques: ha llegado el barco.','Trzy uderzenia: przypłynęła łódź.'],12:['Doce toques: es mediodía. Yo ya tengo hambre.','Dwanaście uderzeń: jest południe. Mnie już chce się jeść.']};
export function stworzCampanero(G){
  const {npc,ja,P,LUDZIE,corro,statki}=G,S=()=>G.S(),teraz=()=>S().dz*24+S().h,B={1:G.campanario,3:G.puerto},Z={};
  const zdarzenia=()=>{const {dz}=S(),T=statki.przyplyw(),l=lekcje(dz).map((H,i)=>({kl:dz+'c'+i,n:1,id:'luis',h:dz*24+H-PRZED,do:dz*24+H+.1}));if(T!==null)l.push({kl:'b'+T.toFixed(1),n:3,id:'mar',h:T,do:T+.4});return l};
  /* kto jest jeszcze w domu, potrzebuje chwili, żeby wyjść */const droga=(q,n)=>n===3?0:idzie(q,JAK[n].m.stoi,1.5)*1.2/JAK[n].v+(q.iz?.13:.03);
  const lap=(q,m)=>{const a=m.x-q.x,b=m.z-q.z,c=cos(q.k),s=sin(q.k);return[a*c-b*s,m.y-q.y,a*s+b*c]};
  /* wieża: obie łapy na linie idą w dół, a ciało pochyla się i ugina; port: prawa łapa krótko szarpie sznurek */
  const tira=(id,n)=>Z[id]??={dzwon:1,v:n===3?['tocar la campana','dzwonić, bić w dzwon']:['tirar','ciągnąć'],zd:n===3?[`${LUDZIE[id].i} está tocando la campana.`,`${LUDZIE[id].i} dzwoni dzwonem.`]:[`${LUDZIE[id].i} está tirando de la cuerda.`,`${LUDZIE[id].i} ciągnie za linę.`],k:n===3?[-.2,.95,.1]:[0,.75,.3],rz:{},
    r(t,u){const m=JAK[n].m,d=B[n].glebia(),[x,y,z]=lap(npc[id],m);if(n===3){u.chwyt(2,x+m.skok*d,y-.01*d,z);return{p:-1.5,l:-.1,poch:.02,obr:-.10-.10*d,kol:.03*d}}
      const y1=y-m.skok*d;u.chwyt(1,x+.012,y1+.13,z-.01);u.chwyt(2,x-.012,y1,z-.01);return{l:-1.6+.5*d,p:-1.6+.5*d,poch:-.03+.20*d,kuca:.10*d,obr:.03*sin(t*.8)}}};
  function plan(id,C){const c=S()?.campo;if(C?.proba||!c)return null;if(c.id!==id){/* po dzwonku nauczyciel idzie prosto na lekcję */const m=MIEJSCE.luis1,T=teraz();return id==='luis'&&m&&c.o?.n===1&&T>=c.o.t&&T<c.o.H?{x:m.x,z:m.z,k:m.k,pilne:1,dokl:1,v:1.7}:null}return{...JAK[c.n].m.stoi,pilne:1,dokl:1,zaj:tira(id,c.n),v:JAK[c.n].v}}
  /* ---------- gospodarz ---------- */
  let cz=0;
  function host(dt){if((cz+=dt)<.15)return;cz=0;const s=S();if(!s)return;let c=s.campo;if(!c||!Array.isArray(c.z))c=s.campo={z:[]};const T=teraz(),koniec=()=>{for(const k of ['id','kl','n','h','do','t'])delete c[k];G.rozglos()},byl=()=>{c.z=[...c.z,c.kl].slice(-6)};
    if(!c.id){for(const e of zdarzenia()){const q=npc[e.id];if(!q||q.lodz||c.z.includes(e.kl)||T>e.do||T<e.h-.8||G.cel(e.id)||T<e.h-droga(q,e.n))continue;Object.assign(c,{id:e.id,kl:e.kl,n:e.n,h:e.h,do:e.do});G.rozglos();return}return}
    const q=npc[c.id],m=JAK[c.n]?.m.stoi;if(!m||!q)return byl(),koniec();if(c.t){if(T<c.t-.02||(T-c.t)*GODZ>czas(c.n)){byl();c.o={n:c.n,t:c.t,H:c.h+PRZED};koniec()}return}
    if(T>c.do||T<c.h-1){byl();return koniec()}if(G.cel(c.id))return koniec();
    if(T>=c.h&&q.zaj===tira(c.id,c.n)&&!q.tr&&(q.zajS??1)>.6&&hypot(q.x-m.x,q.z-m.z)<.4&&!corro.wRozmowie(c.id)){c.t=+T.toFixed(4);G.rozglos()}}
  /* ---------- każde urządzenie ---------- */
  let ost=null,gra=null;
  function tyk(dt){const c=S()?.campo;if(c?.t&&c.t!==ost){ost=c.t;const s=(teraz()-c.t)*GODZ;gra=s>-3&&s<JAK[c.n].start+.5?{s:max(0,s),n:c.n,id:c.id,i:0,w:0}:null}
    if(!gra)return;const {co,start}=JAK[gra.n],B_=B[gra.n];gra.s+=dt;while(gra.i<gra.n&&gra.s>=start+gra.i*co){gra.i++;B_.ciagnij()}
    const q=npc[gra.id],po=gra.s-start-(gra.n-1)*co,bl=q&&hypot(q.x-ja.x,q.z-ja.z)<16&&!ja.jask&&!G.wewn();
    if(!gra.w&&po>1.5){gra.w=1;if(bl){const l=WOLA[gra.n];if(l&&G.wolno()&&!corro.wRozmowie(gra.id))G.rzuca(gra.id,...l)}else if(!P.toques?.[gra.n]&&(B_.slychac()?.g||0)>.10&&G.wolno()){(P.toques??={})[gra.n]=1;G.zapisz();G.doSiebie(MYSL[gra.n])}}
    if(po>4)gra=null}
  /* przez jakiś czas po dzwonku można o niego zapytać każdego */
  function opcje(id){const o=S().campo?.o,h=S().h,n=o&&teraz()-o.t<1.2&&teraz()>=o.t?o.n:h>=12&&h<13?12:0;return n?[{es:'¿Por qué ha sonado la campana?',pl:'Dlaczego bił dzwon?',f:()=>G.mow(id,...ODP[n])}]:[]}
  /* czy ktoś trzyma teraz linę (n: 1 wieża, 3 port) */const dzwoni=n=>{const c=S()?.campo,q=c?.id&&c.n===n&&npc[c.id],m=JAK[n].m.stoi;return!!q&&hypot(q.x-m.x,q.z-m.z)<.7};
  return{plan,host,tyk,opcje,dzwoni,stan:()=>({c:S()?.campo,gra:gra&&{...gra}}),zdarzenia}}
