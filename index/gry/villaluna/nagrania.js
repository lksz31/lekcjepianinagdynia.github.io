/* Prawdziwe dźwięki wsi: zwierzęta, narzędzia, drzwi, kroki (dzwieki/wies.mp3) oraz to, co brzmi ciągle: morze, rzeka, cykady, wiatr,
   młyn (dzwieki/petle.mp3). Skąd są nagrania: dzwieki/LICENCJA.md. Pliki dekodują się jeszcze na ekranie wczytywania, więc w grze
   czekają gotowe; w telefonie w mniejszej rozdzielczości, żeby nie zajmowały pamięci. */
import {SPIS,PETLE,ZNAK} from './nagrania-spis.js';
const {random:R,min,max,abs}=Math,SR=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches?22050:32000;
const B={wies:null,petle:null,lluvia:null},od={wies:0,petle:0,lluvia:0},idzie={};
const zywy=()=>{const c=window.Glosnia?.ctx?.();return c&&(c.state==='running'||c.startRendering)?c:null};
const dekoduj=a=>new Promise((t,n)=>{const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;let c;try{c=new O(1,1,SR)}catch{c=new O(1,1,44100)}c.decodeAudioData(a,t,n)});
/* mp3 zaczyna się w każdej przeglądarce trochę później: krótki znak na początku pokazuje, o ile */
export function wczytajNagrania(f){return idzie[f]??=fetch(new URL(`dzwieki/${f}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(dekoduj).then(b=>{const d=b.getChannelData(0),n=b.sampleRate*.25|0;let i=0;while(i<n&&abs(d[i])<.28)i++;od[f]=i<n?i/b.sampleRate-ZNAK:0;B[f]=b}).catch(()=>{setTimeout(()=>{idzie[f]=undefined},8000)})}
export const nagraniaGotowe=()=>!!(B.wies&&B.petle);
const ost={};
/* jeden odgłos: g głośność, v tempo i wysokość (sama z siebie trochę inna za każdym razem), pan strona, za – za ile sekund (albo t: chwila),
   rowno – zawsze ta sama wysokość (dzwon, zegar), nr – konkretne nagranie, dl – najwyżej tyle sekund, lp – z daleka albo zza ściany słychać ciemniej. Zwraca, ile potrwa. */
export function graj(n,g=.2,{v=1,pan=0,za=0,t,do_,nr,dl,lp,rowno}={}){const c=zywy();if(!c||!(g>.0004))return 0;const l=SPIS[n];if(!l)return 0;const F=l[0][2]||'wies';if(!B[F]){wczytajNagrania(F);return 0}
  let i=nr;if(i===undefined){i=R()*l.length|0;if(l.length>1&&i===ost[n])i=(i+1)%l.length;ost[n]=i}
  const [a,b]=l[i%l.length],q=v*(rowno?1:.96+R()*.08),ile=min(b,dl??b),T=t??c.currentTime+za,s=c.createBufferSource(),w=c.createGain();s.buffer=B[F];s.playbackRate.value=q;w.gain.setValueAtTime(g,T);
  if(ile<b){w.gain.setValueAtTime(g,T+max(0,ile-.05)/q);w.gain.linearRampToValueAtTime(0,T+ile/q)}
  let x=w;const wezly=[s,w];s.connect(w);if(lp){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;x.connect(f);x=f;wezly.push(f)}if(pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=max(-1,min(1,pan));x.connect(p);x=p;wezly.push(p)}
  x.connect(do_||c.destination);s.onended=()=>{for(const z of wezly)z.disconnect()};s.start(T,max(0,a+od[F]),ile);return ile/q}
/* dźwięk ciągły: ust(głośność, jak szybko, {v tempo, f barwa, pan}) wołane co chwilę; po dłuższej ciszy sam się wyłącza */
export function petla(n,{do_,lp,hp,bp,q=.7}={}){let s=null,w,f,p,cisza=0;return{ust(g,tau=.4,o={}){const c=zywy();if(!c)return;const t=c.currentTime;
  if(!s){if(!(g>0))return;const [a,d,F='petle']=PETLE[n];if(!B[F])return void wczytajNagrania(F);const a0=max(0,a+od[F]);s=c.createBufferSource();w=c.createGain();s.buffer=B[F];s.loop=true;s.loopStart=a0;s.loopEnd=a0+d;w.gain.value=0;let x=s;f=p=null;
    if(lp||hp||bp){f=c.createBiquadFilter();f.type=lp?'lowpass':hp?'highpass':'bandpass';f.frequency.value=lp||hp||bp;f.Q.value=q;x.connect(f);x=f}x.connect(w);if(c.createStereoPanner){p=c.createStereoPanner();w.connect(p);p.connect(do_||c.destination)}else w.connect(do_||c.destination);s.start(0,a0+R()*d)}
  w.gain.setTargetAtTime(g,t,tau);if(o.v)s.playbackRate.setTargetAtTime(o.v,t,tau);if(o.f&&f)f.frequency.setTargetAtTime(o.f,t,tau);if(o.pan!==undefined&&p)p.pan.setTargetAtTime(o.pan,t,tau);
  if(g>0)cisza=0;else if(!cisza)cisza=t;else if(t-cisza>6+tau*4){s.stop();for(const z of [s,w,f,p])z?.disconnect();s=null;cisza=0}},gra:()=>!!s}}
/* kawałek dźwięku ciągłego: przez „ile” sekund, z łagodnym wejściem i wyjściem */
export function pograj(n,g,{ile=4,v=1,pan=0}={}){const l=petla(n);l.ust(g,.15,{v,pan});setTimeout(()=>l.ust(0,.3),Math.max(300,ile*1000-700));setTimeout(()=>l.ust(0,.3),ile*1000+9000)}
/* mewa: czasem całe długie zawołanie, częściej kilka pojedynczych; dal 0–1 – jak daleko leci */
export function mewaDo(c,wyj,t,{dal=R(),g=.10*(1-dal*.72)}={}){const o={pan:(R()-.5)*1.5,lp:9000-dal*6200,do_:wyj,v:.95+R()*.12};if(R()<.28)return graj('mewaL',g,{...o,t});
  let s=t;const n=R()<.35?1:2+(R()*3|0);for(let i=0;i<n;i++){const d=graj('mewa',g*(1-i*.12),{...o,t:s});if(!d)return;s+=d+.06+R()*.3}}
wczytajNagrania('wies');wczytajNagrania('petle');
