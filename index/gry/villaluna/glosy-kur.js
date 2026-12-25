/* Prawdziwe głosy kur i koguta, pocięte na pojedyncze odgłosy (skąd są: dzwieki/LICENCJA.md). Z nich składa się gdakanie w różnym
   rytmie i wysokości, żeby żadna kura nie powtarzała się co do joty. Plik wczytuje się dopiero, gdy ktoś podejdzie do kur. */
/* rodzaj, początek, długość w sekundach */
const SPIS=[['ko',.1,.165],['ko',.385,.15],['ko',.655,.16],['ko',.935,.145],['ko',1.2,.095],['ko',1.415,.1],['ko',1.635,.105],['ko',1.86,.07],['ko',2.05,.06],['ko',2.23,.06],['ci',2.41,.085],['ci',2.615,.08],['ci',2.815,.075],['ci',3.01,.07],['ci',3.2,.065],['koo',3.385,.71],['koo',4.215,.665],['koo',5,.57],['koo',5.69,.415],['koo',6.225,.58],['kikiriki',6.925,1.78],['kikiriki',8.825,2.05]];
const RODZ={};for(const [r,a,b] of SPIS)(RODZ[r]??=[]).push([a,b]);
let buf=null,idzie=null,od=0;const {random:R,min,max,abs}=Math;
export function wczytajKury(c){if(buf||idzie||!c)return idzie;return idzie=fetch(new URL('dzwieki/kury.mp3',import.meta.url)).then(r=>r.arrayBuffer()).then(a=>new Promise((t,n)=>c.decodeAudioData(a,t,n))).then(b=>{
  /* mp3 zaczyna się w każdej przeglądarce trochę później: pierwszy odgłos pokazuje, o ile */
  const d=b.getChannelData(0),n=b.sampleRate*.4|0;let i=0;while(i<n&&abs(d[i])<.02)i++;od=i<n?max(-.06,min(.1,i/b.sampleRate-.108)):0;buf=b}).catch(()=>{idzie=null})}
/* jeden odgłos: w chwili t, głośność g, v – wysokość */
function jeden(c,do_,t,r,g,v,k){const l=RODZ[r],[a,b]=l[k??(R()*l.length|0)],s=c.createBufferSource(),q=c.createGain();s.buffer=buf;s.playbackRate.value=v;q.gain.setValueAtTime(g,t);s.connect(q).connect(do_);s.start(t,max(0,a+od-.008),b+.035);return b/v}
const wyj=(c,do_,pan)=>{const p=c.createStereoPanner?.();if(!p)return do_;p.pan.value=max(-1,min(1,pan));p.connect(do_);setTimeout(()=>p.disconnect(),9000);return p};
/* jak: 'cicho' – kura grzebie i coś sobie mówi, 'jajko' – głośne ko-ko-ko-kooo, 'strach' – ktoś wszedł między kury */
export function gdakaj(c,do_,t,g,pan=0,jak='cicho'){if(!buf)return void wczytajKury(c);const p=wyj(c,do_,pan),v=.92+R()*.18,k=R()*RODZ.ko.length|0,ko=i=>RODZ.ko.length>1?(k+(i%3))%RODZ.ko.length:0;
  if(jak==='cicho'){const n=1+(R()*3.4|0);for(let i=0;i<n;i++){const r=R()<.6?'ci':'ko';t+=jeden(c,p,t,r,g*(r==='ci'?1:.42)*(.7+R()*.3),v*(.97+R()*.06))+.22+R()*.55}}
  else{const st=jak==='strach',n=st?4+(R()*3|0):3+(R()*4|0);for(let i=0;i<n;i++)t+=max(st?.13:.20+R()*.05,jeden(c,p,t,'ko',g*(.62+.06*i),v*(st?1.10:1)*(.98+R()*.04),ko(i))+.03);jeden(c,p,t+.01,'koo',g*.72,v*(st?1.08:1))}}
export function pieje(c,do_,t,g,pan=0){if(!buf)return void wczytajKury(c);jeden(c,wyj(c,do_,pan),t,'kikiriki',g,.96+R()*.08)}
export const kuryWczytane=()=>!!buf;
