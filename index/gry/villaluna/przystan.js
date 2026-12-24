/* Dźwięki przystani podczas tworzenia postaci: przypływające i odpływające fale oraz mewy, raz bliżej, raz dalej. */
const R=Math.random;
/* jedno zawołanie mewy: ostre wejście w górę, chwila na wysokości i długi zjazd, z lekką chrypką w gardle */
function krzyk(c,cel,t,f,dl,g){
  const o=c.createOscillator(),h=c.createOscillator(),hv=c.createGain(),v=c.createGain(),b1=c.createBiquadFilter(),b2=c.createBiquadFilter(),g2=c.createGain(),am=c.createGain(),lf=c.createOscillator(),lv=c.createGain();
  o.type='sawtooth';h.type='triangle';for(const [q,m] of [[o,1],[h,2.01]]){q.frequency.setValueAtTime(f*.62*m,t);q.frequency.exponentialRampToValueAtTime(f*m,t+dl*.16);q.frequency.linearRampToValueAtTime(f*.96*m,t+dl*.5);q.frequency.exponentialRampToValueAtTime(f*.60*m,t+dl);q.start(t);q.stop(t+dl+.05)}hv.gain.value=.5;
  b1.type='bandpass';b1.frequency.value=f*1.7;b1.Q.value=1.6;b2.type='bandpass';b2.frequency.value=f*3.1;b2.Q.value=2.4;g2.gain.value=.55;
  lf.frequency.value=38+R()*22;lv.gain.value=.20;am.gain.value=.8;lf.connect(lv).connect(am.gain);lf.start(t);lf.stop(t+dl+.05);
  v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+dl*.14);v.gain.setValueAtTime(g,t+dl*.45);v.gain.exponentialRampToValueAtTime(.0003,t+dl);
  o.connect(am);h.connect(hv).connect(am);am.connect(b1).connect(v);am.connect(b2).connect(g2).connect(v);v.connect(cel);
}
/* mewa: jedno długie zawołanie i kilka krótszych; dal 0–1 – jak daleko leci */
export function mewaDo(c,wyj,t,{dal=R(),g=.085*(1-dal*.72)}={}){
  const pan=c.createStereoPanner?c.createStereoPanner():c.createGain(),lp=c.createBiquadFilter(),d=c.createDelay(1),dv=c.createGain(),su=c.createGain();if(pan.pan)pan.pan.value=(R()-.5)*1.5;
  lp.type='lowpass';lp.frequency.value=4600-dal*2700;d.delayTime.value=.13+dal*.14;dv.gain.value=.16+dal*.26;su.connect(lp);lp.connect(pan);lp.connect(d);d.connect(dv).connect(pan);pan.connect(wyj);
  const f=980+R()*330,n=R()<.35?1:2+(R()*4|0);let s=t;
  for(let i=0;i<n;i++){const dl=i?(.20+R()*.08)*(1-i*.03):.40+R()*.22;krzyk(c,su,s,f*(1-i*.025)*(1+(R()-.5)*.03),dl,g*(i?.85-i*.07:1));s+=dl+.045+R()*.05}
  if(!c.startRendering)setTimeout(()=>{for(const x of [pan,lp,d,dv,su])x.disconnect()},(s-t+3)*1000);
}
export function stworzPrzystan({tu,woda}){
  let c=null,wyj=null,fale=null,nast=0,cicho=1;
  function przygotuj(){
    c=window.Glosnia.ctx();wyj=c.createGain();wyj.gain.value=0;wyj.connect(c.destination);
    const b=c.createBuffer(1,c.sampleRate*4,c.sampleRate),d=b.getChannelData(0);let a=0;for(let i=0;i<d.length;i++){a=a*.985+(R()*2-1)*.12;d[i]=a+(R()*2-1)*.06}for(let i=0;i<4000;i++)d[i]=d[i]*i/4000+d[d.length-4000+i]*(1-i/4000);
    fale=[[420,.9,.115],[1500,.5,.083]].map(([f,g,co])=>{const s=c.createBufferSource(),q=c.createBiquadFilter(),v=c.createGain();s.buffer=b;s.loop=true;s.loopEnd=4-4000/c.sampleRate;q.type=f<600?'lowpass':'bandpass';q.frequency.value=f;q.Q.value=.5;v.gain.value=0;s.connect(q).connect(v).connect(wyj);s.start(0,R()*3);return{v,g,co,f:R()*6}});
  }
  function krok(){
    const k=window.Glosnia.ctx();if(!k||k.state!=='running')return;const jest=tu();if(!jest&&cicho)return;if(!c)przygotuj();const t=c.currentTime;
    if(!jest){cicho=1;wyj.gain.setTargetAtTime(0,t,.7);return}
    if(cicho){cicho=0;nast=t+1.2}wyj.gain.setTargetAtTime(woda()?1:.0,t,.9);
    for(const x of fale)x.v.gain.setTargetAtTime(x.g*.10*(.32+.68*Math.pow(.5+.5*Math.sin(t*x.co*6.283+x.f),2)),t,.5);
    if(t>nast){mewaDo(c,wyj,t+.05);nast=t+(R()<.3?1.4:3.6+R()*6)}
  }
  setInterval(krok,250);
}
