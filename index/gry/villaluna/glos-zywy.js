/* Głos na żywo: zdania, których nikt wcześniej nie nagrał (poprawione zdanie osoby grającej, odpowiedź ułożona przed chwilą), mówi
   ten sam model i ten sam głos postaci, co w nagraniach. Liczy to mowa/robotnik.js, na urządzeniu. Pobranie jest duże (ok. 160 MB),
   więc na komputerze zaczyna się samo chwilę po wejściu do gry, a na telefonie dopiero po włączeniu w notesie. Zanim model będzie
   gotowy, i na urządzeniu, które nie nadąża, zostają nagrania i napis. */
/* głosy modelu: 0–4 kobiece, 5–9 męskie. w: z czego zmieszany jest głos, p: wysokość, tempo: szybkość – te same przepisy, co w nagraniach.
   Dzieci mają tu tylko głos zastępczy: docelowo mają mówić prawdziwymi dziecięcymi głosami, nieprzerobionymi z dorosłych */
const G=(...w)=>w;
export const GLOSY={maria:{w:G([0,1]),tempo:.924},mar:{w:G([1,1]),p:.944,tempo:.876},nikt:{w:G([2,1]),tempo:.905},ines:{w:G([3,1]),tempo:.99},ja:{w:G([2,1]),tempo:.905},
  paco:{w:G([5,1]),tempo:.933},luis:{w:G([6,1]),tempo:.876},ladron:{w:G([7,1]),tempo:.914},duende:{w:G([8,1]),tempo:.971},pedro:{w:G([9,1]),tempo:.886},
  rosa:{w:G([0,.6],[5,.4]),p:1.059,tempo:.876},kram:{w:G([1,.6],[7,.4]),tempo:1.01},
  /* Luz ma nagrania z innego modelu; proporcje dobrane tak, żeby brzmiała możliwie tak samo. inny:1 – mimo to na żywo nie mówi, bo w jednej
     rozmowie słychać by było dwa głosy (lektor.js); czego nie nagrano, zostaje napisem */
  luz:{inny:1,w:G([2,-.2],[4,1.05],[6,-.2],[7,.45],[9,-.1]),p:1.08,tempo:.93},
  benito:{w:G([6,1.35],[5,-.35]),p:.944,tempo:.914},carmen:{w:G([4,.6],[5,.4]),tempo:.981},
  nico:{w:G([3,.6],[5,.4]),p:1.20},trini:{w:G([1,.35],[3,.65]),p:1.17,tempo:.95}};
/* Lola: przepis łączy głos kobiecy z męskim i co któreś zdanie wychodzi o oktawę za nisko; robotnik liczy je wtedy drugi raz. Środkowa wysokość z nagrań, w Hz */
const WYSOKOSC={kram:181};
export function stworzGlosZywy({P,dotyk,zapisz}){
  let r=null,wcz=null,stan='brak',postep=0,rtf=0,nr=0;const czeka=new Map(),mam=new Map();
  /* P.glosZ: 1 – chcę, 0 – nie chcę, brak – komputer tak, telefon nie */
  const chce=()=>P.glosZ===undefined?!dotyk&&!navigator.connection?.saveData:!!P.glosZ;
  const moze=()=>!!(window.Worker&&window.WebAssembly&&window.isSecureContext&&crypto.subtle);
  function wczytaj(){if(wcz||!moze())return wcz;stan='pobieram';return wcz=new Promise(ok=>{try{r=new Worker(new URL('./mowa/robotnik.js',import.meta.url),{type:'module'})}catch{stan='blad';return ok(false)}
    r.onerror=e=>{stan='blad';console.warn('głos na żywo:',e.message||e);for(const f of czeka.values())f(null);czeka.clear();ok(false)};
    r.onmessage=({data:d})=>{if(d.t==='postep')postep=d.p;else if(d.t==='gotowe'){rtf=d.rtf;/* wolniej niż mowa: czekałoby się dłużej, niż to warte */stan=rtf<1.15?'gotowy':'wolny';if(stan==='wolny'){r.terminate();r=null}ok(stan==='gotowy')}
      else if(d.t==='blad'){stan='blad';wcz=null;r?.terminate();r=null;console.warn('głos na żywo:',d.b);ok(false)}else if(d.t==='mowa'){const f=czeka.get(d.nr);czeka.delete(d.nr);f?.(d.a)}};r.postMessage({t:'wczytaj'})})}
  /* zdanie → adres dźwięku; to samo zdanie liczy się raz. im: imię w zdaniu, które czyta się po polsku; styl: zwykle, wola, smutno, wesolo */
  const kl=(t,kto,{im='',styl=''}={})=>[GLOSY[kto]?kto:'nikt',im,styl,t].join('|');
  function zdanie(t,kto,{im='',styl=''}={}){if(stan!=='gotowy')return Promise.resolve(null);const g=GLOSY[kto]||GLOSY.nikt,k=kl(t,kto,{im,styl});if(mam.has(k))return mam.get(k);const n=++nr,p=new Promise(ok=>{czeka.set(n,a=>{if(!a)mam.delete(k);p.jest=!!a;ok(a?URL.createObjectURL(new Blob([a],{type:'audio/wav'})):null)});r.postMessage({t:'mow',nr:n,tekst:t,g,im,styl,f0:WYSOKOSC[kto]})});
    mam.set(k,p);if(mam.size>80){const [k0,p0]=mam.entries().next().value;mam.delete(k0);p0.then(u=>u&&URL.revokeObjectURL(u))}return p}
  return{chce,moze,wczytaj,zdanie,/* czy to zdanie jest już policzone; ile sekund potrwałoby liczenie */jest:(t,kto,o)=>!!mam.get(kl(t,kto,o))?.jest,ile:t=>stan==='gotowy'?(.35+t.length/14)*rtf:9,gotowy:()=>stan==='gotowy',stan:()=>({stan,postep,rtf}),
    /* w tle, gdy gra już się toczy */
    przygotuj(){if(chce()&&moze()&&!wcz)setTimeout(()=>{if(chce())wczytaj()},25000)},
    wlacz(v){P.glosZ=v?1:0;zapisz();if(v)wczytaj()}}}
