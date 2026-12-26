/* Malutki, lekko żółty znak zapytania w prawym górnym rogu (życzenie OP): jedyna podpowiedź w rozmowie. Na ekranie nie ma napisów
   o słuchaniu ani o słowach «punto» i «perdona»; kto nie wie, co zrobić, dotyka znaku i czyta krótką kartkę. Znak jest tylko wtedy,
   gdy ktoś z nami rozmawia albo gdy trzyma się zdjęcia przy tablicy czy patrzy na pusty szyld. Rozjaśnia się łagodnie, gdy powiedziane zdanie długo czeka na «punto» albo gdy mikrofon nie działa. */
import {THREE} from './silnik.js';import {Karta} from './papier.js';
const ZOLTY='#ffe9a8',H=.034;
/* stan mikrofonu (sluch.js) → co zrobić; [po hiszpańsku, tłumaczenie] */
const STAN={
  gotuje:p=>[`El oído se está preparando${p?`: ${p} %`:''}.`,`Słuch jeszcze się wczytuje${p?`: ${p}%`:''}.`],
  znak:(p,dot)=>dot?['Toca 🎤 y habla.','Dotknij 🎤 i mów.']:['Mantén la tecla T y habla.','Przytrzymaj klawisz T i mów.'],
  dotknij:(p,dot)=>dot?['Toca 🎤 y habla.','Dotknij 🎤 i mów.']:['Haz clic en 🎤 y habla.','Kliknij 🎤 i mów.'],
  blok:()=>['El micrófono está bloqueado. Dale permiso y toca 🎤.','Mikrofon jest zablokowany. Zezwól na niego w przeglądarce i dotknij 🎤.'],
  pisz:()=>['No tengo micrófono. Escribe o toca un tema.','Nie ma mikrofonu. Napisz coś albo dotknij tematu.'],
  reka:()=>['Toca un tema o escribe. Para hablar, toca 🎤.','Dotknij tematu albo napisz coś. Żeby mówić, dotknij 🎤.']};
/* przy tablicy ze słowami i pod pustym szyldem (talia.js, nombrar.js) */
const DESKA={
  tablon:dot=>[['Di en español qué hay en una de las fotos.','Powiedz po hiszpańsku, co jest na którymś zdjęciu.'],dot?['Toca la foto de arriba para una pista.','Dotknij zdjęcia na wierzchu, żeby dostać podpowiedź.']:['Sin micrófono: pulsa Enter y escribe.','Bez mikrofonu: naciśnij Enter i napisz.']],
  letrero:dot=>[['Di en español cómo se llama este sitio.','Powiedz po hiszpańsku, jak nazywa się to miejsce.'],['Los vecinos lo recuerdan. Pregúntales.','Sąsiedzi to pamiętają. Zapytaj ich.'],dot?['Toca el letrero y recordarás lo que dijeron.','Dotknij szyldu, a przypomni się, co mówili.']:['Sin micrófono: pulsa Enter y escribe.','Bez mikrofonu: naciśnij Enter i napisz.']]};
const STAN_DESKI={znak:dot=>dot?['Toca la foto o el letrero y habla.','Dotknij zdjęcia albo szyldu i mów.']:['Mantén la tecla T y habla.','Przytrzymaj klawisz T i mów.'],dotknij:dot=>dot?['Toca la foto o el letrero y habla.','Dotknij zdjęcia albo szyldu i mów.']:['Pulsa la tecla T y habla.','Naciśnij klawisz T i mów.'],blok:()=>['El micrófono está bloqueado. Dale permiso en el navegador.','Mikrofon jest zablokowany. Zezwól na niego w przeglądarce.'],gotuje:STAN.gotuje,pisz:()=>null,reka:()=>null};
export function stworzAyude({grupa,sekcja,el,dotyk,pion,Sluch,zdanko,mowa,esT,przyDesce=()=>null}){
  const c=document.createElement('canvas');c.width=c.height=128;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const maluj=()=>{const g=c.getContext('2d');g.clearRect(0,0,128,128);/* znak zajmuje połowę pola: jest malutki, a trafić palcem łatwo */g.font='700 80px Caveat,"Segoe Print","Bradley Hand",cursive';g.textAlign='center';g.textBaseline='middle';g.shadowColor='#1a100a70';g.shadowBlur=7;g.shadowOffsetY=2;g.fillStyle=ZOLTY;g.fillText('?',64,68);t.needsUpdate=true};maluj();document.fonts?.ready.then(maluj);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,fog:false}));m.renderOrder=61;m.frustumCulled=false;m.visible=false;grupa.add(m);
  const k=new Karta(sekcja,'papier',pion()?520:620,900,{mg:30,rzad:62,sk:1.12});grupa.add(k.m);k.m.visible=false;
  let nad=0,jasny=0,klucz='';
  const jest=()=>!mowa.hidden?!!mowa.querySelector('.odpowiedzi .rzad:not([hidden])'):!!przyDesce(),otwarta=()=>!sekcja.hidden;
  /* wiersze kartki: najpierw to, co trzeba zrobić z mikrofonem, potem dwa słowa, na końcu pisanie */
  function wiersze(){const s=Sluch.pomoc(),l=[];{const p=mowa.hidden&&przyDesce();if(p){const q=STAN_DESKI[s.k]?.(s.k==='gotuje'?s.x:dotyk);if(q)l.push(q);l.push(...DESKA[p](dotyk));return l}}const z=zdanko.czeka(),sam=!!mowa.querySelector('.dalej');if(STAN[s.k])l.push(STAN[s.k](s.x,dotyk));
    if(z&&s.k!=='pisz'&&s.k!=='reka'){l.push(sam?['Para seguir, di «punto».','Żeby iść dalej, powiedz „punto”.']:['Al final, di «punto».','Na końcu zdania powiedz „punto”.'],['Para borrar, di «perdona».','Żeby zacząć od nowa, powiedz „perdona”.']);
      l.push(dotyk?['O toca tu frase.','Albo dotknij swojego zdania.']:['O pulsa Enter o Retroceso.','Albo naciśnij Enter lub Backspace.'])}
    const di=s.k==='pisz'||s.k==='reka'?['Escribe','Napisz']:['Di','Powiedz'];l.push([`${di[0]} «más despacio» y lo repite.`,`${di[1]} „más despacio”, a powtórzy wolniej.`],[`${di[0]} «¿qué significa?» y verás la traducción.`,`${di[1]} „¿qué significa?”, a zobaczysz tłumaczenie.`]);
    if(sam&&(s.k==='pisz'||s.k==='reka'))l.push(dotyk?['Toca la pantalla para seguir.','Dotknij ekranu, żeby iść dalej.']:['Haz clic para seguir.','Kliknij, żeby iść dalej.']);
    return l}
  function rys(){const l=wiersze(),n=JSON.stringify(l);if(n===klucz&&sekcja.childElementCount)return;klucz=n;sekcja.replaceChildren(...l.flatMap(([es,pl],i)=>{const a=el('p','');a.lang='es';a.append(esT(es));const b=el('small','',pl);b.lang='pl';const o=el('div','odstep');o.dataset.h=12;return i?[o,a,b]:[a,b]}))}
  const zamknij=()=>{sekcja.hidden=true};
  return{zamknij,otwarta,jest,
    otworz(){if(!jest())return false;if(otwarta())zamknij();else{klucz='';rys();sekcja.hidden=false}return true},
    /* czyn: true – dotknięcie, false – sam wskaźnik nad znakiem */
    traf(prom){if(m.visible){const r=prom.intersectObject(m,false)[0];if(r)return{znak:1}}if(otwarta()){const r=k.traf(prom);if(r)return{karta:k,...r}}return null},
    nad(v,s){nad=v?1:0;k.nad(s||null)},
    uloz(vw,vh,dt,jas){const w=jest();m.visible=w;if(!w){if(otwarta())zamknij();k.odswiez();return}
      const p=vw<vh,h=p?.040:H,potrzebny=!otwarta()&&(!mowa.hidden&&zdanko.dlugo()||['blok','dotknij'].includes(Sluch.pomoc().k));jasny+=((potrzebny?1:0)-jasny)*(1-Math.exp(-dt*2.5));
      const x=vw/2-.012-h/2,y=vh/2-.012-h/2;m.position.set(x,y,-.6);m.scale.setScalar(h*1.7*(1+.10*nad));m.material.opacity=Math.min(1,.62+.38*Math.max(jasny,nad,otwarta()?1:0));m.material.color.setScalar(jas);
      if(otwarta())rys();if(!k.odswiez())return;const s=Math.min(p?vw*.74:.34,vh*.8/Math.max(.1,k.wys)),H1=s*k.wys;k.m.scale.set(s,H1,1);k.m.position.set(vw/2-.012-s/2,y-h/2-.010-H1/2,-.6);k.m.rotation.z=.006;k.m.material.color.setScalar(jas)},
    stan:()=>({jest:jest(),otwarta:otwarta(),jasny:+jasny.toFixed(2),wiersze:jest()?wiersze().map(q=>q[0]):[],p:m.position.toArray(),s:m.scale.x})}}
