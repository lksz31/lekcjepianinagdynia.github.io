/* Dźwięk ekranu startowego, zgodny z obrazem: wieczorny plac, fontanna, świerszcze, czasem dzwon z wieży i kot daleko w uliczce.
   Gitara gra osobno (muzyka, styl „przystan”). Przeglądarka puszcza dźwięk dopiero po pierwszym dotknięciu albo klawiszu. */
export function stworzDzwiekMenu({tu}){
  let c=null,wyj=null,W=null,nk=0,ns=[],nd=0,cicho=true;const {random:R,sin,PI,max,min,pow,exp}=Math;
  const kana=(pan,do_=wyj)=>{const p=c.createStereoPanner?.();if(!p)return do_;p.pan.value=pan;p.connect(do_);return p};
  function przygotuj(){wyj=c.createGain();wyj.gain.value=0;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=7600;wyj.connect(lp).connect(c.destination);
    const n=c.sampleRate*5|0,z=9000,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let a=0;for(let i=0;i<n;i++){const w=R()*2-1;a=a*.86+w*.14;d[i]=a*.45+w*.035}
    /* drobne pluski, z których składa się szmer fontanny */
    for(let k=0;k<760;k++){const s=R()*(n-2600)|0,f=520+pow(R(),1.7)*1900,g=.06+pow(R(),2)*.30,dl=c.sampleRate*(.010+R()*.026);let fa=0;for(let i=0;i<dl*2&&s+i<n;i++){fa+=2*PI*f*(1+i/dl*.35)/c.sampleRate;d[s+i]+=sin(fa)*g*min(1,i/40)*exp(-i/dl*2.6)}}
    for(let i=0;i<z;i++)d[i]=d[i]*i/z+d[n-z+i]*(1-i/z);
    const petla=(typ,f,q,g,pan)=>{const s=c.createBufferSource(),fi=c.createBiquadFilter(),v=c.createGain();s.buffer=b;s.loop=true;s.loopEnd=5-z/c.sampleRate;fi.type=typ;fi.frequency.value=f;fi.Q.value=q;v.gain.value=g;s.connect(fi).connect(v).connect(kana(pan));s.start(0,R()*4);return{v,fi}};
    W={woda:petla('bandpass',1250,.35,.10,-.05),dol:petla('lowpass',420,.4,.10,.06),wiatr:petla('bandpass',300,.7,.05,.3)};
    ns=[[-.75,4150,.0075],[.62,4480,.0062],[.15,3900,.0036]].map(([p,f,g])=>({w:kana(p),f,g,t:0}))}
  /* świerszcz: trzy krótkie potarcia, przerwa, znowu trzy */
  function swierszcz(q,t){const n=R()<.8?3:2;for(let i=0;i<n;i++){const o=c.createOscillator(),v=c.createGain(),s=t+i*.047;o.frequency.setValueAtTime(q.f*1.01,s);o.frequency.linearRampToValueAtTime(q.f*.985,s+.034);v.gain.setValueAtTime(.0001,s);v.gain.linearRampToValueAtTime(q.g*(.8+i*.12),s+.008);v.gain.linearRampToValueAtTime(.0001,s+.036);o.connect(v).connect(q.w);o.start(s);o.stop(s+.05)}}
  /* dzwon: składowe prawdziwego dzwonu, każda gaśnie w swoim tempie */
  function dzwon(t){for(const [m,g,dl] of [[.5,.30,7],[1,.55,5.2],[1.19,.34,4],[1.5,.22,3.2],[2,.40,3.6],[2.62,.14,1.8],[3.01,.12,1.5],[4.1,.07,.9]]){const o=c.createOscillator(),v=c.createGain();o.frequency.value=294*m*(1+(R()-.5)*.001);v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g*.045,t+.012);v.gain.exponentialRampToValueAtTime(.00005,t+dl);o.connect(v).connect(kana(-.28));o.start(t);o.stop(t+dl+.1)}}
  function krok(){const k=window.Glosnia?.ctx();if(!k||k.state!=='running'&&!k.startRendering)return;const jest=tu();if(!jest&&cicho)return;if(!c){c=k;przygotuj()}const t=c.currentTime;
    if(!jest){cicho=true;wyj.gain.cancelScheduledValues(t);wyj.gain.setTargetAtTime(0,t,.5);return}
    if(cicho){cicho=false;nd=t+2.6;nk=t+1;wyj.gain.cancelScheduledValues(t);wyj.gain.setTargetAtTime(1,t,.9)}
    W.woda.fi.frequency.setTargetAtTime(1150+260*sin(t*.7)+120*sin(t*1.9),t,.4);W.wiatr.v.gain.setTargetAtTime(.03+.035*max(0,sin(t*.31)),t,.8);
    for(const q of ns)if(t+.4>q.t){q.t=max(q.t,t+.02);swierszcz(q,q.t);q.t+=R()<.07?1.6+R()*3:.52+R()*.07}
    if(t+.3>nd){dzwon(nd);nd+=34+R()*22}}
  if(typeof setInterval==='function')setInterval(krok,220);return{krok}}
