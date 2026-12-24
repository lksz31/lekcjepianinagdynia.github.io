/* Rozmowa głosowa między osobami w pokoju. Dźwięk idzie prosto z urządzenia na urządzenie i nie jest nagrywany.
   Gospodarz rozsyła tylko listę osób z włączonym mikrofonem; z każdej pary dzwoni ta z niższym numerem. */
window.stworzGlos=function(api){
'use strict';
const {$,el}=api,telefon=matchMedia('(pointer:coarse)').matches;
let strum=null,wl=false,trwa=false,lista={},rozm=new Map(),czekaja=[],oddany=false,blad='',poprz='';
const moze=()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
const wez=()=>navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
const idMoje=()=>{const p=api.peer();return wl&&p&&p.open?p.id:null};
async function przelacz(){
  if(trwa)return;if(wl)return wylacz();
  if(!moze()){blad='Este navegador no tiene micrófono.';return api.zmiana()}
  trwa=true;blad='';api.zmiana();
  try{strum=await wez();if(api.online()){wl=true;oglos()}else puscMikrofon()}
  catch(e){blad=e.name==='NotFoundError'?'No encuentro el micrófono.':'El micrófono está bloqueado. Permítelo en los ajustes de la página.'}
  trwa=false;uzgodnij();api.zmiana();
}
function puscMikrofon(){if(strum)for(const t of strum.getTracks())t.stop();strum=null}
function wylacz(){wl=false;oddany=false;puscMikrofon();for(const nr of [...rozm.keys()])rozlacz(nr);czekaja=[];oglos();api.zmiana()}
function rozlacz(nr){const r=rozm.get(nr);if(!r)return;rozm.delete(nr);r.audio.srcObject=null;r.audio.remove();if(r.src)r.src.disconnect();try{r.c.close()}catch(e){}}
function podepnij(nr,c){
  rozlacz(nr);const audio=el('audio'),r={c,id:c.peer,audio,od:Date.now(),gra:false};audio.autoplay=true;audio.playsInline=true;audio.hidden=true;document.body.append(audio);rozm.set(nr,r);
  c.on('stream',s=>{if(rozm.get(nr)!==r||r.gra)return;r.gra=true;audio.srcObject=s;audio.play().catch(()=>{});
    const k=window.Glosnia&&window.Glosnia.ctx();if(k)try{r.src=k.createMediaStreamSource(s);r.an=k.createAnalyser();r.an.fftSize=256;r.src.connect(r.an)}catch(e){}
    api.zmiana()});
  const pa=()=>{if(rozm.get(nr)===r){rozlacz(nr);api.zmiana()}};c.on('close',pa);c.on('error',pa);
}
/* dopasuj trwające rozmowy do listy osób z włączonym głosem */
function uzgodnij(){
  const p=api.peer(),ja=api.ja();
  for(const [nr,r] of [...rozm]){const pc=r.c.peerConnection;if(!wl||lista[nr]!==r.id||pc&&pc.iceConnectionState==='failed'||!r.gra&&Date.now()-r.od>15000)rozlacz(nr)}
  if(!wl||!strum||!p||!p.open)return;
  czekaja=czekaja.filter(x=>{if(Date.now()-x.od>15000)return false;const nr=Object.keys(lista).find(n=>lista[n]===x.c.peer);if(nr===undefined)return true;podepnij(+nr,x.c);x.c.answer(strum);return false});
  for(const n in lista){const nr=+n;if(nr>ja&&!rozm.has(nr)){const c=p.call(lista[n],strum);if(c)podepnij(nr,c)}}
}
/* gość mówi gospodarzowi, gospodarz wszystkim */
function oglos(){if(api.host())przyjmij(0,idMoje());else if(api.online())api.wyslij({t:'glos',id:idMoje()})}
function przyjmij(nr,id){if(typeof id==='string'&&/^[\w-]{1,80}$/.test(id))lista[nr]=id;else delete lista[nr];rozeslij()}
function rozeslij(){for(const n in lista)if(+n&&!api.jestGracz(+n))delete lista[n];api.wyslij({t:'glosy',l:lista});nowaLista()}
function nowaLista(){uzgodnij();const k=JSON.stringify(lista);if(k!==poprz){poprz=k;api.zmiana()}}
/* rozpoznawanie słów i rozmowa nie mogą na telefonie używać mikrofonu naraz, więc rozmowa go na chwilę oddaje */
function oddaj(){for(const r of rozm.values())r.audio.volume=.12;if(telefon&&strum&&!oddany){oddany=true;for(const t of strum.getTracks())t.stop()}}
async function odzyskaj(){
  for(const r of rozm.values())r.audio.volume=1;if(!oddany)return;oddany=false;if(!wl)return;
  try{const s=await wez();if(!wl||oddany){for(const t of s.getTracks())t.stop();return}strum=s;for(const r of rozm.values())for(const x of r.c.peerConnection?r.c.peerConnection.getSenders():[])if(!x.track||x.track.kind==='audio')x.replaceTrack(s.getAudioTracks()[0]).catch(()=>{})}
  catch(e){wylacz();blad='La llamada se ha cortado porque el micrófono está ocupado. Llama otra vez.';api.zmiana()}
}
/* kto teraz mówi: obwódka wokół osoby na górze ekranu */
const probki=new Uint8Array(256);
setInterval(()=>{for(const [nr,r] of rozm){if(!r.an)continue;r.an.getByteTimeDomainData(probki);let m=0;for(let i=0;i<r.an.fftSize;i++)m=Math.max(m,Math.abs(probki[i]-128));const e=document.querySelector(`.gracz[data-g="${nr}"]`);if(e)e.classList.toggle('mowiTeraz',m>9)}},150);
return {przelacz,wlaczony:()=>wl,moze,trwa:()=>trwa,blad:()=>blad,przyjmij,oddaj,odzyskaj,
  lista(l){lista=l&&typeof l==='object'?l:{};nowaLista()},
  dzwonek(c){if(!wl)return c.close();czekaja.push({c,od:Date.now()});uzgodnij()},
  tyk(){if(!api.online())return;if(api.host()){const id=idMoje();if(id)lista[0]=id;else delete lista[0];if(Object.keys(lista).length||poprz!=='{}')rozeslij()}else oglos()},
  // slychac – rozmowa trwa, czeka – ta osoba ma włączony głos, a ja nie
  stan:nr=>rozm.has(nr)&&rozm.get(nr).gra?'slychac':lista[nr]?'czeka':'',
  stop(){if(wl)wylacz();lista={};poprz='';blad=''}};
};
