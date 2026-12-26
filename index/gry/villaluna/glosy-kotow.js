/* Prawdziwe głosy kotów (skąd są: dzwieki/LICENCJA.md), pocięte na odgłosy; mruczenie składa się na miejscu. Wczytują się dopiero przy kocie. */
const SPIS=[['miau',.1,.76],['miau',.98,.721],['miau',1.821,.71],['miau',2.65,.777],['miau',3.547,.999],['miau',4.667,.862],['miau',5.648,.848],['mrr',6.616,.301],['mrr',7.037,.616],['mrr',7.773,.38],['mia',8.273,.82],['mia',9.213,.53],['mia',9.863,.492],['fuk',10.474,.904],['fuk',11.498,.797]];
const RODZ={};for(const [r,a,b] of SPIS)(RODZ[r]??=[]).push([a,b]);
let buf=null,idzie=null,od=0;const {random:R,min,max,abs,sin,exp,PI}=Math;
export function wczytajKoty(c){if(buf||idzie||!c)return idzie;return idzie=fetch(new URL('dzwieki/koty.mp3',import.meta.url)).then(r=>r.arrayBuffer()).then(a=>new Promise((t,n)=>c.decodeAudioData(a,t,n))).then(b=>{const d=b.getChannelData(0),n=b.sampleRate*.4|0;let i=0;while(i<n&&abs(d[i])<.02)i++;od=i<n?max(-.06,min(.1,i/b.sampleRate-.108)):0;buf=b}).catch(()=>{idzie=null})}
const wyj=(c,pan)=>{const p=c.createStereoPanner?.();if(!p)return c.destination;p.pan.value=max(-1,min(1,pan));p.connect(c.destination);setTimeout(()=>p.disconnect(),9000);return p};
/* rodzaj: miau, mrr (krótkie powitanie), mia (kociak), fuk; g – głośność, v – wysokość głosu danego kota, k – który z nagranych */
export function koci(c,rodz,g,v=1,pan=0,k){if(!buf)return void wczytajKoty(c);const l=RODZ[rodz],[a,b]=l[k===undefined?R()*l.length|0:k%l.length],s=c.createBufferSource(),q=c.createGain(),t=c.currentTime+.02;s.buffer=buf;s.playbackRate.value=v*(.97+R()*.06);q.gain.setValueAtTime(g,t);s.connect(q).connect(wyj(c,pan));s.start(t,max(0,a+od-.008),b+.03)}
/* mruczenie: krtań kota drga ok. 25 razy na sekundę i każde drgnienie pobudza pierś, gardło i pysk (REZ: częstotliwość, zanikanie w sekundach, siła), a do tego przepuszcza trochę powietrza.
   Wydech jest głośniejszy i niższy, wdech bardziej szorstki; żadne dwa drgnienia nie są takie same. Zwraca 4 oddechy w pętli, bez nagłych przejść. */
const REZ=[[122,.015,.62],[240,.013,.78],[415,.011,.95],[700,.0085,.92],[1160,.0058,.72],[1950,.0034,.42],[2900,.0020,.20]];
/* jedno drgnienie; kilka gotowych na wdech i na wydech, potem składa się je z drobnymi różnicami */
const drgn=(sr,wd)=>{const L=.040*sr|0,b=new Float32Array(L),q=(wd?1.12:1)*(.985+R()*.03),fa=REZ.map(()=>R()*.8),h=(.46+R()*.06)/(wd?27.5:24.2);let z=0;
  for(let i=0;i<L;i++){const x=i/sr,x2=x-h,na=1-exp(-x*1600);let y=0;for(let j=0;j<REZ.length;j++){const [F,D,G]=REZ[j];y+=G*(wd&&j>2?1.3:1)*exp(-x/D)*sin(2*PI*F*q*x+fa[j]);/* drugie, słabsze zwarcie w połowie drgnienia */if(x2>0&&j>0)y+=.30*G*exp(-x2/D/.7)*sin(2*PI*F*q*x2)}
    z=z*.35+(R()*2-1)*.65;b[i]=(y*na+z*na*exp(-x/.007)*(wd?.95:.6))*min(1,(L-i)/(.004*sr))}return b};
export function mruk(sr){const od_=[];let T=0;for(let k=0;k<4;k++){od_.push([T,.60+R()*.10,1]);T+=od_.at(-1)[1]+.05;od_.push([T,.74+R()*.14,0]);T+=od_.at(-1)[1]+.09}
  const N=T*sr|0,d=new Float32Array(N),W=[0,1].map(wd=>[0,1,2,3,4].map(()=>drgn(sr,wd)));let s1=0;
  for(const [a,dl,wd] of od_){let t=0;const f=wd?27.5:24.2;while(t<dl){const u=t/dl,A=Math.pow(max(0,sin(PI*min(1,u*1.04))),.55)*(wd?.66:1)*(.80+R()*.40),b=W[wd][R()*5|0],i0=(a+t)*sr|0;for(let i=0;i<b.length&&i0+i<N;i++)d[i0+i]+=b[i]*A;t+=1/(f*(1+(R()-.5)*.07)*(1+.05*sin(PI*u)))}
    /* powietrze między drgnieniami */for(let i=a*sr|0,e=(a+dl)*sr|0;i<e&&i<N;i++){s1=s1*.6+(R()*2-1)*.4;d[i]+=s1*.16*max(0,sin(PI*(i/sr-a)/dl))*(wd?1.5:1)}}
  let m=0;for(const v of d)m=max(m,abs(v));for(let i=0;i<N;i++)d[i]=Math.tanh(d[i]/m*2.1)*.64;return d}
let mr=null;
export function mruczy(c,g,ile=4,v=1,pan=0){if(!mr){const d=mruk(c.sampleRate);mr=c.createBuffer(1,d.length,c.sampleRate);mr.getChannelData(0).set(d)}
  const s=c.createBufferSource(),q=c.createGain(),t=c.currentTime+.02;s.buffer=mr;s.loop=true;s.playbackRate.value=v;q.gain.setValueAtTime(.0001,t);q.gain.linearRampToValueAtTime(g,t+.35);q.gain.setValueAtTime(g,t+max(.6,ile-.7));q.gain.linearRampToValueAtTime(.0001,t+ile);s.connect(q).connect(wyj(c,pan));s.start(t,R()*mr.duration);s.stop(t+ile+.05)}
