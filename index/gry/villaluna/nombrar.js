/* Puste szyldy (życzenie OP): wystarczy podejść, spojrzeć na deskę i powiedzieć, jak nazywa się to miejsce. Nie ma okna ani przycisków.
   Dobra nazwa wyłania się spod wytartej farby (pismo.js, stan 'wraca'). To, co gra usłyszała, a co tu nie pasuje, widać na desce
   przez chwilę węglem. Bez mikrofonu: Enter albo dotknięcie szyldu i pisze się węglem prosto na desce.
   Dotknięty pusty szyld przypomina po kolei to, co opowiadał o tym miejscu ktoś z sąsiadów. */
import {THREE,scena} from './silnik.js';
import {szyldy} from './swiat.js';
import {REKA} from './pismo.js';
const {min,max,abs,hypot}=Math,kl=(x,a=0,b=1)=>min(b,max(a,x)),CW=760,CH=204,PROP=.27,PUSTA='La tabla está vacía. Quizás alguien de aquí sepa cómo se llamaba este sitio.';
export function stworzNombrar({P,S,HASLA,ja,kam,Sluch,sluchaj,mik,pasuje,prawie,doKogos,slyszal,zrob,poznaj,DZ,doSiebie,zapisz,wolno,nr,wewn,dotyk}){
  let A=null,patrzy=0,kand=-1,blok=-1,obok=9,moj=null,sz=null,pole=null,ost=0;const inv=new THREE.Matrix4(),o=new THREE.Vector3(),d=new THREE.Vector3();
  const pusty=i=>!S().fab.gotowe.includes(i),czeka=i=>(S().fab.mow[i]||[]).includes(nr());
  /* na który pusty szyld pada wzrok: wystarczy spojrzeć w jego stronę, im dalej, tym dokładniej */
  function naSzyldzie(dal=6.8){if(wewn())return -1;let n=-1,b=1e9;for(let i=0;i<HASLA.length;i++){const s=szyldy[HASLA[i].id];if(!s?.m||!pusty(i))continue;const r=hypot(s.p.x-ja.x,s.p.z-ja.z);if(r>dal)continue;inv.copy(s.m.matrix).invert();o.copy(kam.position).applyMatrix4(inv);kam.getWorldDirection(d).transformDirection(inv);if(o.z<.3||d.z>-.05)continue;const t=-o.z/d.z,x=max(0,abs(o.x+d.x*t)-s.sz/2),y=max(0,abs(o.y+d.y*t)-s.sz*PROP/2),l=hypot(x,y*.8);if(l<.22+r*.05&&l+r*.1<b){b=l+r*.1;n=i}}return n}
  /* ---------- węgiel na desce ---------- */
  function wegiel(){if(sz)return sz;const c=document.createElement('canvas');c.width=CW;c.height=CH;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(1,PROP),new THREE.MeshStandardMaterial({map:t,roughness:1,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.visible=false;scena.add(m);return sz={c,t,m,a:0,do_:0,trwa:0,txt:null}}
  function pokaz(i,txt,{pisze=false,trwa=2.2,skresl=false}={}){const w=wegiel(),s=szyldy[HASLA[i].id],k=txt+pisze+skresl;w.m.matrixAutoUpdate=true;s.m.matrix.decompose(w.m.position,w.m.quaternion,w.m.scale);w.m.scale.setScalar(s.sz);w.m.translateZ(.004);w.m.visible=true;w.do_=1;w.trwa=pisze?1e9:trwa;w.a=max(w.a,pisze?1:.2);if(w.txt===k)return;w.txt=k;
    const g=w.c.getContext('2d');g.clearRect(0,0,CW,CH);let px=112;do{px-=3;g.font=`700 ${px}px ${REKA}`}while(g.measureText(txt).width>CW*.86&&px>30);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#3b342e';for(const [x,y,a] of [[0,0,.72],[1.4,.8,.26],[-1.2,1.3,.20]]){g.globalAlpha=a;g.fillText(txt,CW/2+x,CH/2+4+y)}const l=g.measureText(txt).width/2;g.globalAlpha=.7;
    if(pisze)g.fillRect(CW/2+l+7,CH/2-px*.36,5,px*.76);if(skresl){g.strokeStyle='#3b342e';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(CW/2-l-6,CH/2+10);g.quadraticCurveTo(CW/2,CH/2-6,CW/2+l+6,CH/2+5);g.stroke()}
    /* węgiel łapie tylko wypukłości deski */g.globalAlpha=1;g.globalCompositeOperation='destination-out';for(let n=0;n<420;n++){const v=(n*7919%1000)/1000,u=(n*104729%997)/997;g.fillStyle=`rgba(0,0,0,${.25+v*.5})`;g.fillRect(u*CW,v*CH,6+u*34,1+v*1.4)}g.globalCompositeOperation='source-over';w.t.needsUpdate=true}
  function sciera(dt){if(!sz?.m.visible)return;sz.trwa-=dt;if(sz.trwa<0)sz.do_=0;sz.a+=(sz.do_-sz.a)*(1-Math.exp(-dt*(sz.do_?12:3.2)));sz.m.material.opacity=sz.a;if(!sz.do_&&sz.a<.02){sz.m.visible=false;sz.a=0;sz.txt=null}}
  /* ---------- słuchanie ---------- */
  const slucham=()=>moj&&Sluch.ktoSlucha()===moj,cele=i=>[[HASLA[i].es,HASLA[i].pl],...(HASLA[i].tez||[])];
  function zacznij(i){if(A)return;A={i,t:0,poza:0,pis:null};sluchaj((t,k)=>{slysz(t,k);return false},mik(),()=>A?cele(A.i).map(q=>q[0]):[]);moj=Sluch.ktoSlucha()}
  function zamknij(odszedl){if(!A)return;blok=odszedl===true?-1:A.i;obok=0;patrzy=0;A=null;if(slucham())Sluch.konczy(moj);moj=null;if(document.activeElement===pole)pole.blur()}
  function slysz(t,koniec,pis){if(!A)return false;const i=A.i,q=cele(i).find(q=>pasuje(t,q[0],pis));
    if(q){zamknij();if(sz)sz.do_=0;poznaj(q[0],q[1],null,true);DZ.slowo();ost=performance.now();zrob('slowo',{i,t:q[0]});return true}
    if(!koniec||!pis&&doKogos(t[0]))return false;pokaz(i,t[0],{skresl:!cele(i).some(q=>prawie(t,q[0]))});DZ.nie();return false}
  /* ---------- pisanie bez mikrofonu ---------- */
  function buduj(){if(pole)return;pole=document.createElement('input');Object.assign(pole,{lang:'es',autocomplete:'off',autocapitalize:'off',spellcheck:false,maxLength:40,enterKeyHint:'go'});pole.setAttribute('aria-label','El nombre de este sitio en español');pole.style.cssText='position:fixed;left:0;bottom:0;width:2px;height:2px;padding:0;border:0;opacity:0;font-size:16px;pointer-events:none';document.body.append(pole);
    const pisz=v=>{if(!A)return;A.pis=v;if(v===null){if(sz&&sz.trwa>1e6)sz.do_=0}else pokaz(A.i,v,{pisze:true})};pole.oninput=()=>pisz(pole.value);pole.onfocus=()=>pisz(pole.value);pole.onblur=()=>{pole.value='';pisz(null)};
    pole.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();const t=pole.value.trim();if(!t)return pole.blur();pole.value='';A.pis=slysz([t],true,1)?null:''}else if(e.key==='Escape'){e.preventDefault();pole.blur()}}}
  function pisanie(){if(!A)return;buduj();pole.focus({preventScroll:true})}
  /* dotknięty pusty szyld: myśl po myśli to, co mówił o tym miejscu sąsiad (P.opis: z kim się już o nim rozmawiało) */
  function mysl(i){if(czeka(i))return doSiebie('Ya he dicho la palabra. Falta la otra persona.');if(A&&A.i!==i)zamknij();zacznij(i);if(!Sluch.glosem())pisanie();else if(dotyk&&slucham()&&/^(znak|dotknij|blok)$/.test(Sluch.pomoc().k))Sluch.znowu(moj);const l=slyszal(i).map(q=>q[0]),b=HASLA[i].es.split(' ').at(-1),n=(P.opis??={})[i];
    if(n===undefined)return doSiebie(PUSTA);P.opis[i]=n+1;zapisz();const k=n%(l.length+1);doSiebie(k<l.length?l[k]:`Empezaba por «${b[0].toUpperCase()}»…`)}
  return{
    tyk(dt){sciera(dt);if(!A){if(P.intro<2||!wolno()){patrzy=0;return}const i=naSzyldzie();if(i!==blok&&(obok+=dt)>.8)blok=-1;if(i<0||i===blok||czeka(i)){patrzy=0;kand=-1;return}if(i!==kand){kand=i;patrzy=0}if((patrzy+=dt)>.4){zacznij(i);/* tylko przy pierwszym takim szyldzie w grze */if(!P.szyldM){P.szyldM=1;zapisz();doSiebie(PUSTA)}}return}
      if(!wolno()||!pusty(A.i)||czeka(A.i))return zamknij();A.t+=dt;const i=naSzyldzie(8);if(i===A.i||A.pis!=null)A.poza=0;else if((A.poza+=dt)>.9)zamknij(true)},
    jest:()=>!!A,zamknij,mysl,slysz,opisano(i){if((P.opis??={})[i]===undefined)P.opis[i]=0},
    /* napis właśnie wraca na deskę, na którą się patrzy: wspomnienie poczeka, aż będzie go widać */swiezo:()=>performance.now()-ost<1500,
    klawisz(e){if(!A)return false;if(e.key==='Enter'){e.preventDefault();if(!e.repeat)pisanie();return true}if(e.code==='KeyT'){e.preventDefault();if(!e.repeat&&!Sluch.naT()&&slucham())Sluch.znowu(moj);return true}return false},
    kroki:()=>[()=>wegiel(),()=>buduj()],stan:()=>({i:A?.i,patrzy:+patrzy.toFixed(2),na:naSzyldzie(),pis:A?.pis,blok,w:sz&&{a:+sz.a.toFixed(2),v:sz.m.visible,txt:sz.txt}})}}
