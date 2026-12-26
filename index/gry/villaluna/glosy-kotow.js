/* Prawdziwe głosy kotów (skąd są: dzwieki/LICENCJA.md), pocięte na odgłosy. Wczytują się dopiero przy kocie. */
import {pograj} from './nagrania.js';
const SPIS=[['miau',.1,.76],['miau',.98,.721],['miau',1.821,.71],['miau',2.65,.777],['miau',3.547,.999],['miau',4.667,.862],['miau',5.648,.848],['mrr',6.616,.301],['mrr',7.037,.616],['mrr',7.773,.38],['mia',8.273,.82],['mia',9.213,.53],['mia',9.863,.492],['fuk',10.474,.904],['fuk',11.498,.797]];
const RODZ={};for(const [r,a,b] of SPIS)(RODZ[r]??=[]).push([a,b]);
let buf=null,idzie=null,od=0;const {random:R,min,max,abs}=Math;
export function wczytajKoty(c){if(buf||idzie||!c)return idzie;return idzie=fetch(new URL('dzwieki/koty.mp3',import.meta.url)).then(r=>r.arrayBuffer()).then(a=>new Promise((t,n)=>c.decodeAudioData(a,t,n))).then(b=>{const d=b.getChannelData(0),n=b.sampleRate*.4|0;let i=0;while(i<n&&abs(d[i])<.02)i++;od=i<n?max(-.06,min(.1,i/b.sampleRate-.108)):0;buf=b}).catch(()=>{idzie=null})}
const wyj=(c,pan)=>{const p=c.createStereoPanner?.();if(!p)return c.destination;p.pan.value=max(-1,min(1,pan));p.connect(c.destination);setTimeout(()=>p.disconnect(),9000);return p};
/* rodzaj: miau, mrr (krótkie powitanie), mia (kociak), fuk; g – głośność, v – wysokość głosu danego kota, k – który z nagranych */
export function koci(c,rodz,g,v=1,pan=0,k){if(!buf)return void wczytajKoty(c);const l=RODZ[rodz],[a,b]=l[k===undefined?R()*l.length|0:k%l.length],s=c.createBufferSource(),q=c.createGain(),t=c.currentTime+.02;s.buffer=buf;s.playbackRate.value=v*(.97+R()*.06);q.gain.setValueAtTime(g,t);s.connect(q).connect(wyj(c,pan));s.start(t,max(0,a+od-.008),b+.03)}
/* mruczenie: prawdziwy kot (nagranie w dzwieki/petle.mp3); v – tempo i wysokość danego kota, ile – sekund */
export const mruczy=(c,g,ile=4,v=1,pan=0)=>pograj('mruczenie',g*1.5,{ile,v,pan});
