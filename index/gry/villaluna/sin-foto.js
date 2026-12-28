/* Słowa bez fotografii (życzenie OP): mieszkaniec sam nazywa to, co przy nim widać: że worek jest ciężki, że wieża jest daleko, że chce mu się spać.
   Mówi to przechodzącej osobie zamiast zwykłej zaczepki (zycie.js: zaczepki → wola), najwyżej raz na kilka minut i tylko wtedy, gdy to prawda.
   Słowo trafia do dziennika jak każde inne (poznaj), a zdanie z tej chwili do P.zd. Potem wraca tak samo jak słowa ze zdjęć (vuelven.js pyta tu przez vuelve).
   Treść: sin-foto-dane.js. Nowe słowo to jeden wpis w SIN. */
import {SIN,forma} from './sin-foto-dane.js';
import {deszcz} from './lluvia.js';
const {hypot,atan2,sin,cos,abs}=Math,PAUZA=4*6e4,rodzajnik=/^(el|la) /,odm=(a,b)=>atan2(sin(a-b),cos(a-b)),duza=t=>t[0].toUpperCase()+t.slice(1);
export function stworzSinFoto(G){
  const {P,npc,ja}=G;
  /* co jest prawdą w tej chwili */
  function chwila(id){const q=npc[id],{dz,h}=G.S(),d=deszcz(dz,h),z=q.zaj&&q.zajS>.5?q.zaj:null;return{id,q,h,pada:d.pada,idzie:d.idzie,po:d.po,slonce:!d.pada&&!(d.idzie!=null&&d.idzie<1.5)&&!(d.po!=null&&d.po<1),a:z?.v?.[0]||null,/* przystanął w drodze: też może pokazać */wolny:!q.zaj&&!(q.tr&&(q.ide||0)>.2)&&!q.siad&&!q.wDomu}}
  /* rzecz, na którą można wskazać: osoba grająca ma ją w tej chwili przed oczami */
  function rzecz(c,w,widac){const q=c.q,l=[];for(const {c:o} of w.n?G.widok(new Set(w.n)):widac()){if(!rodzajnik.test(o.es)||o.niebo||o.czyn||o.zyje||G.tajne(o.es)||o.duzy&&G.zasloniety(o.p,o))continue;const d=hypot(o.p.x-q.x,o.p.z-q.z),b=odm(atan2(o.p.x-ja.x,o.p.z-ja.z),atan2(q.x-ja.x,q.z-ja.z));
      if(w.obok){if(d>o.r+1.7||o.r<.35||o.r>2.6)continue}else{if(!w.n&&o.r<1||d<w.d[0]||d>w.d[1])continue;/* dokładnie za sąsiadem nic nie widać */if(!w.bok&&abs(b)<.12&&o.r<2)continue}
      if(w.bok&&(b*w.bok<.2))continue;if(w.ziemia&&o.p.y-o.r>q.y+1.2)continue;l.push([o,d])}
    if(!l.length)return null;/* najlepiej to, co największe w kadrze */const [o]=l.sort((a,b)=>b[0].r/b[1]-a[0].r/a[1])[0];return{es:o.es,pl:o.pl,x:o.p.x,y:o.p.y,z:o.p.z,r:o.r}}
  /* czy słowo e pasuje do tej chwili; zwraca {c: rzecz} albo null */
  function pasuje(e,c,widac){if(!e.k.includes(c.id)||e.a&&!e.a.includes(c.a)||e.praca&&!c.a||e.idzie&&!(c.q.tr&&(c.q.ide||0)>.4)||e.lubi&&!(G.poziom(c.id)>0)||e.war&&!e.war(c))return null;if((e.g||e.cel)&&!c.wolny)return null;if(!e.cel)return{};const r=rzecz(c,e.cel,widac);return r&&{c:r}}
  const patrzy=()=>{let l=null;return()=>l??=G.widok(null)};
  const wstaw=(t,id,r)=>[forma(t[0].replace(/\{:(\w+)\|(\w+)\}/g,(q,a,b)=>r?.es.startsWith('la ')?b:a),id).replace(/\{n\}/g,r?.es).replace(/\{N\}/g,r&&duza(r.es)).replace(/ de el /g,' del ').replace(/ a el /g,' al '),forma(t[1],id).replace(/\{np\}/g,r?.pl.replace(/ \(.*\)$|[,;].*$/g,''))];
  const gest=(id,e,r)=>{if(e.g)G.zrob('pet',{id,co:'gest',g:e.g});else if(r&&!e.cel.obok)G.zrob('pet',{id,co:'reka',x:+r.x.toFixed(1),y:+r.y.toFixed(1),z:+r.z.toFixed(1),s:5})};
  /* ---------- pierwsze spotkanie ze słowem ---------- */
  function wola(id){if(!window.SIN_FOTO&&abs(Date.now()-(P.sinC||0))<PAUZA||!P.pocz?.[id]?.p||!G.wolno(id))return null;const c=chwila(id),widac=patrzy(),l=[];for(const e of SIN){if(P.slowa[e.es]&&P.zd?.[e.es])continue;const w=pasuje(e,c,widac);if(w)l.push([e,w.c])}
    if(!l.length)return null;/* robota i to, co ktoś ma w łapach, mówią najwięcej */const pr=l.filter(([e])=>e.a),[e,r]=(pr.length?pr:l)[Math.random()*(pr.length||l.length)|0],zd=wstaw(e.zd,id,r);
    P.sinC=Date.now();(P.zd??={})[e.es]=zd;G.poznaj(e.es,e.pl);gest(id,e,r);return zd}
  /* ---------- powrót: ta sama sytuacja, a sąsiadowi brakuje słowa (vuelven.js) ---------- */
  function vuelve(id,cz){const l=SIN.filter(e=>e.p&&cz.has(e.es)&&e.k.includes(id));if(!l.length)return null;const c=chwila(id),widac=patrzy();let n=null,m=1e9;const kol=[...cz];for(const e of l){const w=pasuje(e,c,widac);if(!w)continue;const i=kol.indexOf(e.es);if(i<m){m=i;n=[e,w.c]}}if(!n)return null;const [e,r]=n;
    return{es:e.es,t:[wstaw(e.p,id,r)],ok:e.ok,w:e.w,zd:P.zd?.[e.es],g:e.g,...(r&&!e.cel.obok?{p:{x:r.x,y:r.y,z:r.z},r:r.r}:{})}}
  return{wola,vuelve,stan:id=>{const c=chwila(id),w=patrzy();return SIN.filter(e=>pasuje(e,c,w)).map(e=>e.es)},SIN}}
