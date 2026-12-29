/* Mieszkańcy słyszą osobę grającą bez otwierania rozmowy: wystarczy na kogoś spojrzeć i się odezwać. Rozpoznawanie działa na urządzeniu
   (sluch/robotnik.js), nic nie jest wysyłane, a włącza się dopiero wtedy, gdy przeglądarka ma już zgodę na mikrofon.
   Do kogo się mówi: do osoby wymienionej z imienia, do tej, na którą się patrzy, a jeśli do nikogo takiego, to do najbliższej przed nami.
   Głośność liczy się względem zwykłego głosu tej osoby w tym mikrofonie, bo każdy mikrofon zbiera inaczej: szept słychać na 4 m, krzyk w całej wsi. */
import {brzmi,odl} from './rozumie.js';import {polecenie} from './punto.js';
const {hypot,atan2,sin,cos,abs,min,max,PI}=Math;
export const ZASIEG={szept:4,zwykle:9,glosno:16,krzyk:45};
const POWIT=/^(oye |oiga |perdon[ae]? |disculp[ea] )?(ola|buenos dias|buenas tardes|buenas noches|buenas|ei|oye|oiga|perdona|perdone|disculpa|disculpe)( ola| buenos dias| buenas| ke tal| komo estas?)*$/;
/* przy nich imię na końcu zdania jest zawołaniem, a nie tym, o co się pyta */
const PRZED_IMIENIEM=/^(ola|buen[oa]s|grasias|adios|asta|oye|oiga|perdon|disculp|abla|ke tal|komo estas?|si|no|bale|mira|benga|ben|espera|por fabor)/;
/* miara głosu: t – zwykły głos w decybelach, n – z ilu wypowiedzi */
export function stworzMiare(P,zapisz){
  return{ocen(db,szum,szczyt=0){const g=P.glosn;/* dopóki gra nie zna zwykłego głosu, za krzyk uznaje dopiero to, co prawie przesterowuje mikrofon */if(!g||g.n<3)return szczyt>.95||db>-13?'krzyk':db>-19?'glosno':'zwykle';const d=db-g.t;return d>12?'krzyk':d>6?'glosno':d<-10?'szept':'zwykle'},
    ucz(db){const g=P.glosn??={t:db,n:0};g.n=min(g.n+1,40);/* jeden krzyk nie zmienia miary, stała różnica po zmianie mikrofonu tak */g.t+=(db-g.t)*(abs(db-g.t)>12&&g.n>3?.04:max(.08,1/g.n));g.t=Math.round(g.t*10)/10;zapisz()},
    /* zwykła głośność tej osoby, gdy gra już ją zna */zwykle(){const g=P.glosn;return g?.n>2?g.t:undefined}}}
export function stworzUszy({P,zapisz,Sluch,Lektor,ja,npc,LUDZIE,wolno,slyszy,znane=()=>false,zaRogiem=()=>false,mow,wolanie,psu}){
  const ucho=Sluch.ucho,miara=stworzMiare(P,zapisz);/* db – głośność wypowiedzi, szum – tło, szczyt – najwyższa próbka */let akt=false,zgoda=false,zeg=0,ost=null;
  if(ucho){ucho.zwykle=miara.zwykle;ucho.gluche=()=>Lektor().trwa()}if(ucho&&navigator.permissions?.query)navigator.permissions.query({name:'microphone'}).then(p=>{const u=()=>{ucho.zgoda=zgoda=p.state==='granted'};u();p.onchange=u}).catch(()=>{});
  const imiona=()=>Object.keys(LUDZIE).flatMap(id=>npc[id]?[[id,brzmi(LUDZIE[id].i.replace(/^(El|La|Tía|Tío|Don|Doña) /i,'')).split(' ')[0]]]:[]);
  /* imię na początku albo na końcu zdania; zwraca osobę i zdanie bez imienia */
  function zImienia(t){const w=t.trim().split(/\s+/),b=w.map(x=>brzmi(x.replace(/[^\p{L}]+/gu,''))),im=imiona();
    /* rozpoznawanie potrafi przekręcić imię o jedną głoskę; słowo, które coś znaczy («bonito»), nie jest przekręconym Benito */b.forEach((x,k)=>{if(x.length<4||k>1&&k<b.length-1||im.some(q=>q[1]===x)||znane(w[k]))return;const l=im.filter(q=>q[1].length>3&&odl(x,q[1],1)<=1);if(l.length===1)b[k]=l[0][1]});
    for(const [id,i] of im){if(!i||i.length<3)continue;
      const p=b.findIndex((x,k)=>x===i&&k<2&&(k===0||/^(ola|oye|oiga|perdona|tia|tio|señor|señora|el|la|don|doña)$/.test(b[0])));if(p>=0&&!(p===1&&w.length===2&&/^(el|la)$/.test(b[0])&&0))return{id,t:w.filter((_,k)=>k!==p&&!(p===1&&k===0&&/^(tia|tio|el|la|don|doña)$/.test(b[0]))).join(' ')||'hola'};
      if(b.at(-1)===i&&PRZED_IMIENIEM.test(b.slice(0,-1).join(' ')))return{id,t:w.slice(0,-1).join(' ')}}return null}
  /* kąt między spojrzeniem a osobą; im bliżej stoi, tym więcej miejsca zajmuje */
  function wzrok(q){const x=q.x-ja.x,z=q.z-ja.z,d=hypot(x,z),k=atan2(x,z)-ja.k;return{d,a:abs(atan2(sin(k),cos(k))),s:.15+Math.atan2(.7,max(d,.4))}}
  function kto(t,zas){const l=Object.keys(LUDZIE).filter(id=>npc[id]&&slyszy(id)).map(id=>{const q={id,...wzrok(npc[id])};/* zza ściany głos dochodzi słabiej i nie widać, na kogo się patrzy */if(q.rog=q.d>1.5&&zaRogiem(npc[id]))q.d*=1.8;return q}),im=zImienia(t);
    if(im){const q=l.find(q=>q.id===im.id);if(q&&q.d<=zas*1.7)return{...im,d:q.d,jak:'imie'}}
    const s=l.filter(q=>q.d<=zas&&q.a<q.s&&!q.rog).sort((a,b)=>a.a/a.s-b.a/b.s+(a.d-b.d)*.15)[0];if(s)return{id:s.id,t,d:s.d,jak:'wzrok'};
    /* nie patrzy się prosto na nikogo: powitanie jest dla najbliższej osoby w pobliżu, inne zdanie dla kogoś, kto stoi przed nami albo tuż obok */
    const wit=POWIT.test(brzmi(t).trim()),b=l.filter(q=>!q.rog&&q.d<zas&&(q.d<3&&q.a<2.1||q.d<(wit?8:5.5)&&q.a<(wit?1.35:.95))).sort((a,b)=>a.d+a.a*1.6-b.d-b.a*1.6)[0];return b?{id:b.id,t,d:b.d,jak:'blisko'}:null}
  /* obce – jaka część słów nie jest po hiszpańsku: rozmowa z kimś w pokoju po polsku nie zaczepia mieszkańców */
  function uslysz(t,{glos='zwykle',obce=0}={}){t=(t||'').trim();const pn=polecenie(t),punto=pn.co==='punto'&&!!pn.t;if(punto)t=pn.t;if(!t||!wolno())return null;const w=t.split(/\s+/).length;if(wolanie?.(t,glos,()=>!!kto(t,min(ZASIEG[glos],5))))return ost={t,glos,wolanie:1};
    if(obce>.34||w===1&&obce>0||/^(si|no|e|a|i|o|u|y|el|la|de|ke|un|es)$/.test(brzmi(t)))return ost={t,glos,obce,nic:1};
    const k=kto(t,ZASIEG[glos]);if(!k)return ost={t,glos,nikt:1};ost={...k,glos};const z=k.t[0].toUpperCase()+k.t.slice(1);mow(k.id,z,{punto,powitanie:POWIT.test(brzmi(k.t).trim()),glos,d:k.d});return ost}
  /* ktoś stoi przy tablicy albo pod szyldem i mówi, ale nie do deski: woła sąsiada po imieniu albo się wita */
  function doKogos(t){const k=kto(t||'',ZASIEG.zwykle);if(!k||k.jak!=='imie'&&!POWIT.test(brzmi(t).trim()))return false;const r=uslysz(t);return !!r&&!r.nic&&!r.nikt}
  const mozna=()=>!!ucho&&!ucho.blad&&P.tlo!==0&&!P.reka&&Sluch.samMik()&&(zgoda||Sluch.mialMik())&&(ucho.gotowe||!navigator.connection?.saveData)&&!document.hidden&&!Sluch.ktoSlucha()&&wolno();
  function stop(od=12000){if(!akt)return;akt=false;ucho.stop(od)}
  /* zaczyna się rozmowa: własny słuch gry bierze ten sam, otwarty mikrofon; usłudze przeglądarki trzeba go oddać od razu */Sluch.naZajecie=()=>stop(Sluch.stan().wlasny?30000:0);
  function start(){akt=true;ucho.start((t,tekst,d)=>{if(!akt||t!=='kon')return;const g=d.db===undefined?'zwykle':miara.ocen(d.db,d.szum,d.szczyt);if(d.db!==undefined&&!(d.obce>.5))miara.ucz(d.db);uslysz(tekst,{glos:g,obce:d.obce||0})},{tlo:1,zwykle:miara.zwykle,gluche:()=>Lektor().trwa(),/* same obce słowa: mieszkańcy ich nie zauważają, a pies przekrzywia głowę */obce:()=>akt&&wolno()&&psu?.()}).then(ok=>{if(!ok)akt=false}).catch(()=>{akt=false;zeg=20})}
  return{tyk(dt){zeg-=dt;if(zeg>0)return;zeg=.35;const m=mozna();if(m&&!akt)start();else if(!m&&akt)stop()},uslysz,doKogos,zgoda:()=>zgoda||!!Sluch.mialMik(),kto,zImienia,miara,stan:()=>({akt,zgoda,mozna:mozna(),ost,glosn:P.glosn,db:ucho?.db,szum:ucho?.szum})}}
