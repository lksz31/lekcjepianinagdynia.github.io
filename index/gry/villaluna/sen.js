/* Spanie. Każda osoba ma swoje łóżko. Noc i sjesta mijają dopiero wtedy, gdy wszyscy naraz leżą:
   kto wstanie, ten zatrzymuje sen całego domu. Leżącą osobę widać: na plecach, pod kołdrą, z zamkniętymi oczami. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {catre} from './alcoba.js';
const {THREE,V,w,macierz,daj,klocek,walec,kl,mix}=X,{sin,cos,PI,abs,min,max}=Math;
export const poraSnu=h=>h>=21||h<7?'noc':h>=14&&h<17?'sjesta':'';
const GORA=.62,GORA_M=.53;
/* kołdra uniesiona nad kimś, kto śpi: tors, a na końcu stopy */
export function koldra(k){return X.grupa(()=>{const g=new THREE.SphereGeometry(1,26,14,0,PI*2,0,PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),st=Math.exp(-(((z-.72)/.16)**2))*.30*(1-x*x);p.setXYZ(i,Math.sign(x)*Math.pow(abs(x),.8)*.46,Math.pow(y,.62)*(.30-.05*z+st),z*.74)}g.computeVertexNormals();daj('kolor',g,0,0,.30,0,0,0,k);daj('kolor',klocek(.80,.05,.14),0,.265,-.36,0,-.35,0,0xf6efdf)})}

export function stworzSen({ja,P,S,nr,imie,obecni,zrob,rozglos,powiedz,gosc,kartka,wizja,DZ,meb,osoby,wCioci,naRano,poSjescie,wewn,$,el,sny,doSiebie}){
  /* łóżko o danym kluczu: r0–r3 u cioci (r2 i r3 to łóżka polowe dla trzeciej i czwartej osoby), m+numer – mebel w czyimś domu */
  function gdzie(l){if(!l)return null;if(l[0]==='r'){const q=W.LOZKA[l[1]];if(!q)return null;const [x,z]=wCioci(q.x,q.z);return{l,x,z,y:W.CIOCIA.y+.22,k:q.k+W.CIOCIA.ry,g:q.m?GORA_M:GORA,kol:q.kol}}
    const m=meb[l.slice(1)];return m?{l,x:m.q.x,z:m.q.z,y:W.grunt(m.q.x,m.q.z,m.y??undefined),k:m.q.k,g:GORA,kol:0x2f6a9a}:null}
  /* łóżka polowe rozkłada się dopiero, gdy w domu jest więcej niż dwoje; rozłożone zajmują miejsce */
  const mat=[];function materace(){W.LOZKA.forEach((q,i)=>{if(!q.m)return;const jest=obecni().length>i;if(!mat[i]&&jest){const b=gdzie('r'+i),g=mat[i]=X.grupa(()=>catre(q.kol));g.position.set(b.x,b.y,b.z);g.rotation.y=b.k;X.scena.add(g);g.p=[-.62,0,.62].map(e=>({x:b.x+sin(b.k)*e,z:b.z+cos(b.k)*e,r:.36}));g.visible=false}const g=mat[i];if(g&&g.visible!==jest){g.visible=jest;for(const p of g.p){const n=X.przeszkody.indexOf(p);jest?n<0&&X.przeszkody.push(p):n>=0&&X.przeszkody.splice(n,1)}}})}
  const lozka=()=>[...W.LOZKA.map((q,i)=>!q.m||obecni().length>i?'r'+i:null).filter(Boolean),...Object.keys(meb).filter(i=>meb[i].q.n==='cama').map(i=>'m'+i)];
  const kto=l=>{const s=S().leza||{};for(const i in s)if(s[i]===l&&+i!==nr())return +i;for(const i in osoby)if(osoby[i].lezy===l)return +i;return -1};

  /* ---------- gospodarz ---------- */
  function regula(k,co,d){const s=S();s.leza??={};
    if(co==='spij'){const p=poraSnu(s.h);if(!p||s.sen)return powiedz(k,{wstan:1});const l=String(d.l||'');if(Object.entries(s.leza).some(([i,q])=>q===l&&+i!==k&&obecni().includes(+i)))return powiedz(k,{wstan:1,k:'Esta cama ya está ocupada.'});s.leza[k]=l;rozglos();return sprawdz(k)}
    if(co==='wstan'){if(!s.sen||s.sen.ok?.length){delete s.leza[k];rozglos()}return}
    if(co==='wyspany'&&s.sen){s.sen.ok=[...new Set([...s.sen.ok,k])];koniec()}}
  function sprawdz(k=-1){const s=S(),o=obecni(),lez=o.filter(i=>s.leza?.[i]);if(!lez.length||s.sen)return;
    if(lez.length===o.length){s.sen={t:poraSnu(s.h),kto:o,ok:[],od:0};rozglos();return powiedz('*',{sen:s.sen.t})}
    if(k<0)return;const brak=o.filter(i=>!s.leza[i]).map(imie).join(' y ');powiedz(k,{k:`Falta ${brak}. ${poraSnu(s.h)==='noc'?'La noche':'La siesta'} pasa cuando dormís a la vez.`});for(const i of o)if(!s.leza[i])powiedz(i,{k:`${imie(k)} ya está en la cama. Acuéstate tú también.`})}
  function koniec(){const s=S();if(!s.sen)return;if(!s.sen.kto.filter(i=>obecni().includes(i)).every(i=>s.sen.ok.includes(i)))return;const t=s.sen.t;s.sen=null;s.leza={};t==='noc'?naRano():poSjescie()}
  function wyszla(i){const s=S();if(s.leza)delete s.leza[i];if(s.sen)koniec();else sprawdz()}
  function pilnuj(dt){const s=S();if(s.sen){if((s.sen.od+=dt)>150){s.sen.ok=[...s.sen.kto];koniec()}return}if(s.leza&&Object.keys(s.leza).length&&!poraSnu(s.h)){s.leza={};rozglos()}}

  /* ---------- ta osoba ---------- */
  function poloz(l){const b=gdzie(l);if(!b||ja.lezy)return;if(!poraSnu(S().h))return kartka('No es hora de dormir. La siesta es de 14:00 a 17:00 y la noche empieza a las 21:00.',null,5200);if(kto(l)>=0)return kartka('Esta cama ya está ocupada.');
    ja.lezy={l,t:0,od:[ja.x,ja.z,ja.y,ja.oczy,ja.k,ja.g],b};ja.idzie=ja.praca=null;ja.vx=ja.vz=0;DZ.wez();zrob('spij',{l})}
  function wstan(cicho){const q=ja.lezy;/* krok we śnie budzi */if(q?.sen&&sny?.().trwa())return sny().ruch();if(!q||q.wst||q.sen)return;q.wst=1;q.t2=0;q.z=[ja.k,ja.g];if(!cicho)zrob('wstan',{})}
  /* gdzie stanąć po wstaniu: tam, skąd ta osoba się położyła, a jak się nie da, to w nogach łóżka */
  function koniecLezenia(){const q=ja.lezy;[ja.x,ja.z,ja.y]=q.od;ja.oczy=1.45;ja.lezy=null}
  const miek=t=>t*t*(3-2*t);
  /* oczy osoby leżącej: nad poduszką, wzrok w stronę nóg łóżka i sufitu */
  function kamera(kam,dt){const q=ja.lezy;if(!q)return false;if(q.sni&&sny?.().kamera(kam,dt))return true;const b=q.b,cx=b.x-sin(b.k)*.70,cz=b.z-cos(b.k)*.70,cy=b.y+b.g+.40;q.t=min(1,q.t+dt/1.5);
    if(q.wst){q.t2=min(1,q.t2+dt/1.1);if(q.t2>=1){koniecLezenia();return false}}
    const e=miek(q.t)*(q.wst?1-miek(q.t2):1),[x,z,y,o,k0]=q.od;if(!q.wst&&q.t<1){ja.k=k0+Math.atan2(sin(b.k-k0),cos(b.k-k0))*miek(q.t);ja.g=mix(q.od[5],.16,miek(q.t))}
    // ze stania najpierw się siada na brzegu, a potem opada na poduszkę
    const luk=sin(min(1,e*1.15)*PI)*.10;kam.position.set(mix(x,cx,e),mix(y+o,cy,Math.pow(e,1.25))+luk,mix(z,cz,e));kam.lookAt(kam.position.x+sin(ja.k)*cos(ja.g),kam.position.y+sin(ja.g),kam.position.z+cos(ja.k)*cos(ja.g));ja.x=mix(x,b.x,e);ja.z=mix(z,b.z,e);return true}
  /* powieki: dwie ciemne płaszczyzny schodzą się na środku */
  let pow=null;const powieki=u=>{if(!pow){pow=el('div');pow.id='powieki';pow.append(el('i'),el('i'));document.body.append(pow)}pow.hidden=u<=0;pow.style.setProperty('--u',u)};
  function tyk(dt){if(!gosc())pilnuj(dt);const s=S(),q=ja.lezy;materace();koldry(dt);
    if(q){if(s.leza?.[nr()]===q.l)q.pot=1;else if(q.pot&&!q.sen&&!q.wst)wstan(true)}
    if(!q?.sen){if(pow&&!pow.hidden){oczy=max(0,oczy-dt/1.3);powieki(miek(oczy))}return}
    /* sen (suenos.js) sam otwiera i zamyka powieki; kto obudzi się przed drugą osobą, leży i patrzy w sufit, aż ona też skończy śnić */if(q.sni&&sny?.().trwa()){sny().tyk(dt);oczy=sny().oczy();powieki(miek(oczy));return}
    if(q.wys&&(q.cz=(q.cz||0)+dt)>.9){oczy=max(0,oczy-dt/1.3);powieki(miek(oczy));if(!q.sam&&q.cz>2.4){q.sam=1;const i=(s.sen?.kto||[]).filter(i=>i!==nr()&&!s.sen.ok?.includes(i))[0];if(i!==undefined)doSiebie?.(sny().sigue(imie(i)))}return}
    // zamykanie oczu: raz mrugnąć, potem już zostają zamknięte
    if(q.t<1)return;q.ts+=dt;const u=q.ts<.5?sin(q.ts/.5*PI)*.55:q.ts<.9?0:kl((q.ts-.9)/1.5);oczy=u;powieki(miek(u));
    if(u>=1&&!q.sni){q.sni=1;const dalej=()=>{if(ja.lezy!==q||q.wys)return;q.wys=1;zrob('wyspany',{})};if(!sny?.().zacznij(q.sen,dalej))setTimeout(dalej,q.sen==='noc'?1500:900)}}
  let oczy=0;
  function zasnij(t){const q=ja.lezy;if(!q)return zrob('wyspany',{});q.sen=t;q.ts=0;q.sni=q.wys=q.cz=q.sam=0}
  /* rano wszyscy budzą się w swoich łóżkach i wstają sami */
  function obudz(){const q=ja.lezy;if(!q)return;if(sny?.().trwa())sny().przerwij();if(q.sen)oczy=1;q.sen=null;q.pot=0;q.t=1;setTimeout(()=>{if(ja.lezy===q&&!q.wst)wstan(true)},2600)}

  /* ---------- kołdry i leżące postacie ---------- */
  const kol={};let kolK='';
  function koldry(){const l={};const s=S().leza||{};for(const i in osoby)if(osoby[i].lezy&&osoby[i].jest)l[osoby[i].lezy]=osoby[i];if(ja.lezy)l[ja.lezy.l]=ja.lezy;for(const k in kol)if(!l[k])kol[k].visible=false;
    for(const k in l){const b=gdzie(k);if(!b)continue;if(!kol[k]){kol[k]=koldra(b.kol);X.scena.add(kol[k])}const g=kol[k];g.position.set(b.x,b.y+b.g-.02,b.z);g.rotation.y=b.k;const wst=l[k].wst?1-miek(l[k].t2||0):1,wej=l[k]===ja.lezy?kl((l[k].t-.55)/.45):kl(l[k].lt??1);g.visible=wst*wej>.02;const od=X.czas.value*1.35+(k.charCodeAt(1)*1.7);g.scale.set(1,max(.02,wst*wej*(l[k]===ja.lezy?.80:1)*(1+sin(od)*.025)),1)}}
  /* q – figura drugiej osoby; zwraca true, gdy leży */
  function postac(q,dt,t){const b=q.lezy&&gdzie(q.lezy);if(!b){if(q.lt){q.lt=0;q.b.spi?.(false);q.sl.visible=q.jest}return false}
    q.lt=min(1,(q.lt||0)+dt/1.1);const e=miek(q.lt),m=q.b.m,dl=q.h*(q.b.m.scale.y/q.s||1),gx=b.x-sin(b.k)*.98,gz=b.z-cos(b.k)*.98,cx=gx+sin(b.k)*q.h,cz=gz+cos(b.k)*q.h,cy=b.y+b.g+.20*q.h;
    q.x=mix(q.x,cx,e);q.z=mix(q.z,cz,e);q.y=mix(q.y,b.y,e);q.k=b.k;m.visible=q.jest;q.sl.visible=q.jest&&e<.4;m.position.set(q.x,mix(q.y,cy,e),q.z);m.rotation.set(-PI/2*e,b.k,0,'YXZ');const od=1+sin(X.czas.value*1.35+(b.l.charCodeAt(1)*1.7))*.012;m.scale.set(q.s,q.s,q.s*od);q.b.ruch.set(0,0,-.10,-.10);q.b.spi?.(e>.85&&!!(S().sen||q.lt>=1));return true}
  function oferty(daje,patrzy,of,wn,dop){for(const l of lozka()){if(l[0]==='r'?wn!=='rosa':wn!=='dom'+meb[l.slice(1)]?.nr)continue;if(l[0]==='m'&&ja.g<=-.62)continue;const b=gdzie(l),i=kto(l),p=poraSnu(S().h);const s=patrzy(b.x,b.y+b.g,b.z,2.8,.55,[.3,.3,.75]);patrzy.p=[b.x,b.y+b.g+.45,b.z];daje(s*1.01,()=>i>=0?of('la cama','łóżko',`Aquí duerme ${imie(i)}`,()=>kartka('Esta cama ya está ocupada.')):of('la cama','łóżko',(p==='noc'?'Duerme hasta mañana':p?'Echa la siesta hasta las 17:00':'Ahora no es hora de dormir')+(l[0]==='m'?dop:''),()=>poloz(l)))}}
  const oferta=of=>ja.lezy.sen||ja.lezy.wst||ja.lezy.t<1?null:of('la cama','łóżko','Levántate',()=>wstan());
  return{regula,wyszla,oferta,poloz,wstan,kamera,tyk,zasnij,obudz,postac,oferty,gdzie,lozka,kto,lezy:()=>!!ja.lezy}}
