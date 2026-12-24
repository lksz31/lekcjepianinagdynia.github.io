/* Lektor: mieszkańcy mówią na głos po hiszpańsku głosem z urządzenia. Każda postać ma swoją barwę i tempo, a napis na dole
   podświetla słowo w chwili, gdy ono pada. Zdania idą po kolei, bo długie wypowiedzi bywają ucinane przez przeglądarkę. */
const SS=window.speechSynthesis;
/* postać → [rodzaj głosu, wysokość, tempo] */
const GLOS={rosa:['f',.86,.86],paco:['m',1.35,.98],maria:['f',1.0,.92],ines:['f',1.22,1.02],luis:['m',.95,.90],pedro:['m',.72,.90],mar:['f',.92,.96],duende:['m',1.75,1.02],luz:['f',.74,.82],ladron:['m',.86,1.0],kram:['f',1.45,1.06],ja:['f',1.08,.94],nikt:['f',1,.9]};
const ZEN=/m[oó]nica|marisol|elvira|helena|laura|paulina|conchita|luc[ií]a|lupe|isabela|sabina|dalia|ximena|abril|irene|triana|estrella|vera|google|female|mujer|soledad|ang[eé]lica|francisca|jimena/i,MES=/jorge|[aá]lvaro|pablo|diego|juan|enrique|carlos|ra[uú]l|dar[ií]o|elias|el[ií]as|arnau|sa[uú]l|tomas|male|hombre|eddy|rocko|reed|grandpa/i,LADNY=/natural|neural|premium|enhanced|mejorad|siri|google|online/i,BRZYDKI=/espeak|compact|eloquence|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i;
let glosy=null;const lista=()=>{if(glosy?.length)return glosy;const l=SS?SS.getVoices().filter(v=>/^es/i.test(v.lang)):[];const oc=v=>(/^es.ES/i.test(v.lang)?3:0)+(LADNY.test(v.name)?4:0)-(BRZYDKI.test(v.name)?5:0);return glosy=l.sort((a,b)=>oc(b)-oc(a))};
if(SS){SS.getVoices();SS.addEventListener?.('voiceschanged',()=>{glosy=null})}
function glosDla(kto){const l=lista();if(!l.length)return null;const [r]=GLOS[kto]||GLOS.nikt,jest=l.filter(v=>r==='m'?MES.test(v.name)&&!/female/i.test(v.name):ZEN.test(v.name)||!MES.test(v.name)),z=jest.length?jest:l,naj=z.filter(v=>!BRZYDKI.test(v.name)).slice(0,3),k=Object.keys(GLOS).filter(i=>GLOS[i][0]===r).indexOf(kto);return{v:(naj.length?naj:z)[Math.max(0,k)%Math.max(1,(naj.length||z.length))],swoj:!!jest.length}}

export function stworzLektora(P){
  let nr=0,trwa=false,po=[],zeg=0,krok=0,pom=null;
  const moze=()=>!!SS&&!P.bezLektora&&lista().length>0;
  const koniec=()=>{trwa=false;clearTimeout(zeg);clearInterval(krok);const l=po;po=[];for(const f of l)f()};
  function stop(){nr++;if(SS&&(SS.speaking||SS.pending))SS.cancel();clearTimeout(zeg);clearInterval(krok);pom=null;trwa=false;po=[]}
  /* o: slowo(początek, koniec) – co jest właśnie czytane; koniec(); glosno 0–1; wolniej */
  function mow(t,kto='nikt',o={}){
    stop();if(!moze()||!t.trim()){o.koniec&&o.koniec();return false}
    const n=nr,[,wys,tem]=GLOS[kto]||GLOS.nikt,g=glosDla(kto),cz=[...t.matchAll(/[^.!?…]+[.!?…»”"]*\s*/g)].map(m=>[m[0],m.index]);if(o.koniec)po.push(o.koniec);trwa=true;let i=0;
    const dalej=()=>{if(n!==nr)return;clearTimeout(zeg);clearInterval(krok);if(i>=cz.length){pom=null;o.slowo&&o.slowo(-1,-1);return koniec()}
      const [z,od]=cz[i++],u=new SpeechSynthesisUtterance(z.replace(/[«»·]/g,' '));u.lang=g.v.lang||'es-ES';u.voice=g.v;u.pitch=Math.max(.1,Math.min(2,g.swoj?wys:wys*((GLOS[kto]||GLOS.nikt)[0]==='m'?.72:1)));u.rate=tem*(o.wolniej?.72:1);u.volume=o.glosno??1;
      const sl=[...z.matchAll(/[\p{L}\d]+/gu)],pok=m=>{if(n===nr&&o.slowo&&m)o.slowo(od+m.index,od+m.index+m[0].length)};let zd=false;
      /* część głosów nie zgłasza słów, wtedy liczy się z długości */
      u.onstart=()=>{if(n!==nr)return;let j=0,czas=0;const ms=62/u.rate;krok=setInterval(()=>{if(zd||n!==nr)return clearInterval(krok);if(czas<=0&&j<sl.length){pok(sl[j]);czas=(sl[j][0].length+1.6)*ms;j++}czas-=40},40)};
      u.onboundary=e=>{if(e.name&&e.name!=='word')return;zd=true;pok(sl.find(m=>e.charIndex<m.index+m[0].length))};
      let byl=false;const nast=()=>{if(byl)return;byl=true;dalej()};u.onend=nast;u.onerror=nast;zeg=setTimeout(()=>{if(n===nr&&!byl){SS.cancel();nast()}},2600+z.length*150/u.rate);SS.speak(u)};
    pom=()=>{const l=po;po=[];stop();o.slowo&&o.slowo(-1,-1);for(const f of l)f()};dalej();return true}
  return{mow,stop,moze,trwa:()=>trwa,potem(f){trwa?po.push(f):f()},pomin(){if(!pom)return false;const f=pom;pom=null;f();return true},
    /* pierwszy dźwięk na telefonie musi wyjść z dotknięcia */
    obudz(){if(!SS)return;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;SS.speak(u)}catch{}},glosy:lista}}
