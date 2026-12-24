/* Dźwięki czołówki, w zgodzie z tym, co widać: silnik i fale w łodzi, szelest listu, krople tuszu, deski pomostu, wieś w południe.
   Wszystko powstaje na żywo z szumu i prostych tonów, bez plików. Słyszy je tylko osoba, która ogląda film. */
import {mewaDo} from './przystan.js';
export function stworzDzwieki(){
  let c=null,wyj=null,B={},W={},i=-1,kol=[],kroki={};const {random:R,sin,exp,PI,max,min}=Math;
  const zywy=()=>{const k=window.Glosnia?.ctx();return k&&(k.state==='running'||k.startRendering)?k:null};
  const bufor=(s,f)=>{const b=c.createBuffer(1,c.sampleRate*s|0,c.sampleRate);f(b.getChannelData(0),c.sampleRate);return b};
  /* pętla bez trzasku: koniec wmieszany w początek */
  const zszyj=(d,n)=>{for(let k=0;k<n;k++)d[k]=d[k]*k/n+d[d.length-n+k]*(1-k/n)};
  function przygotuj(k){
    c=k;wyj=c.createGain();wyj.gain.value=0;const ko=c.createDynamicsCompressor();ko.threshold.value=-20;ko.ratio.value=3;wyj.connect(ko).connect(c.destination);
    B.bialy=bufor(2,d=>{for(let q=0;q<d.length;q++)d[q]=R()*2-1});
    B.gleboki=bufor(5,d=>{let a=0,b=0;for(let q=0;q<d.length;q++){a=a*.985+(R()*2-1)*.12;b=b*.92+(R()*2-1)*.05;d[q]=a+b+(R()*2-1)*.05}zszyj(d,6000)});
    // mały silnik przy rufie: 22 suwy na dwie sekundy, co drugi trochę słabszy
    B.silnik=bufor(2,(d,sr)=>{for(let p=0;p<22;p++){const od=p/22*d.length|0,A=(p%2?.74:1)*(.88+R()*.24),dl=sr*.16|0;let l=0;for(let q=0;q<dl;q++){const t=q/sr,sz=R()*2-1;l+=(sz-l)*.16;d[(od+q)%d.length]+=A*(sin(2*PI*(58*t+.42*(1-exp(-t/.009))))*exp(-t/.034)*.8+l*exp(-t/.026)*1.1+sin(2*PI*213*t)*exp(-t/.012)*.22)}}});
    const petla=(b,typ,f,q,g0=0)=>{const s=c.createBufferSource(),fi=c.createBiquadFilter(),v=c.createGain();s.buffer=b;s.loop=true;if(b===B.gleboki)s.loopEnd=b.duration-6000/c.sampleRate;fi.type=typ;fi.frequency.value=f;fi.Q.value=q;v.gain.value=g0;s.connect(fi).connect(v).connect(wyj);s.start(0,b===B.silnik?0:R()*2);return{s,f:fi.frequency,g:v.gain,v}};
    W={fala:petla(B.gleboki,'lowpass',430,.5),piana:petla(B.gleboki,'bandpass',1700,.5),wiatr:petla(B.gleboki,'bandpass',520,.9),silnik:petla(B.silnik,'lowpass',1500,.4),cykady:petla(B.bialy,'bandpass',5100,5)};
    // cykady: drobne tarcie skrzydeł, które raz narasta, raz cichnie
    const o=c.createOscillator(),m=c.createGain(),am=c.createGain();o.type='square';o.frequency.value=47;m.gain.value=.5;am.gain.value=.5;W.cykady.v.disconnect();W.cykady.v.connect(am).connect(wyj);o.connect(m).connect(am.gain);o.start();
  }
  const wyjscie=(pan=0)=>{if(!pan||!c.createStereoPanner)return wyj;const p=c.createStereoPanner();p.pan.value=pan;p.connect(wyj);return p};
  function sz(t,dl,g,f,q=1,o={}){const s=c.createBufferSource(),b=c.createBiquadFilter(),v=c.createGain();s.buffer=o.b||B.bialy;b.type=o.typ||'bandpass';b.Q.value=q;const [a,z]=Array.isArray(f)?f:[f,f];b.frequency.setValueAtTime(a,t);if(z!==a)b.frequency.exponentialRampToValueAtTime(z,t+dl);const at=o.at??min(.006,dl*.2);v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+at);v.gain.exponentialRampToValueAtTime(.0003,t+dl);s.connect(b).connect(v).connect(o.do||wyjscie(o.pan));s.start(t,R()*1.4);s.stop(t+dl+.03)}
  function to(t,dl,g,f,o={}){const s=c.createOscillator(),v=c.createGain(),[a,z]=Array.isArray(f)?f:[f,f];s.type=o.typ||'sine';s.frequency.setValueAtTime(a,t);if(z!==a)s.frequency.exponentialRampToValueAtTime(z,t+dl*(o.zj||1));const at=o.at??.004;v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+at);v.gain.exponentialRampToValueAtTime(.0003,t+dl);let w=s;if(o.lp){const b=c.createBiquadFilter();b.type=o.bp?'bandpass':'lowpass';b.frequency.value=o.lp;b.Q.value=o.q||.7;s.connect(b);w=b}w.connect(v).connect(o.do||wyjscie(o.pan));s.start(t);s.stop(t+dl+.03)}
  const D={
    papier(t,g=1,dl=.6){const n=5+dl*22|0;for(let k=0;k<n;k++){const u=k/n;sz(t+dl*u+R()*.03,.02+R()*.05,g*(.012+R()*.05)*sin(PI*(u*.86+.1)),1900+R()*4200,.9+R())}sz(t,dl,g*.010,[2600,4200],.6,{at:dl*.35})},
    kartka(t,g=1){sz(t,.34,g*.09,[900,5200],.8,{at:.16});sz(t+.27,.09,g*.13,3000,.7);D.papier(t+.05,g,.3)},
    kropla(t,g=1,f=700+R()*900,pan=(R()-.5)*.9){to(t,.07,g*.030,[f,f*2.1],{pan,zj:.5});to(t+.045,.10,g*.013,[f*1.6,f*2.6],{pan,zj:.4});sz(t,.02,g*.012,3800,1,{pan})},
    wsiaka(t,dl,g=1){sz(t,dl,g*.030,[2400,420],.6,{at:dl*.45});sz(t,dl*.9,g*.022,[500,200],.8,{at:dl*.3,b:B.gleboki})},
    /* szklane tony, gdy słowa znikają: cicho, bez melodii */
    szklo(t,g=1){[[587,0],[880,.5],[659,1.35],[1175,2.0],[784,3.0]].forEach(([f,o])=>{to(t+o,2.6,g*.016,f,{at:.5});to(t+o,2.2,g*.007,f*2.005,{at:.7,pan:o%1-.4})})},
    chlup(t,g=1){const p=(R()-.5)*.8;sz(t,.30+R()*.2,g*.085,[950,260],.7,{at:.03,pan:p,b:B.gleboki});sz(t+.05,.34,g*.022,[2600,1100],.8,{at:.06,pan:p});for(let k=0;k<4;k++)D.kropla(t+.12+R()*.3,g*.22,500+R()*500,p)},
    skrzyp(t,g=1,f=430){const s=c.createOscillator(),v=c.createGain(),n=c.createGain();s.type='sawtooth';const dl=.42+R()*.25;s.frequency.setValueAtTime(24,t);s.frequency.linearRampToValueAtTime(58+R()*24,t+dl*.55);s.frequency.linearRampToValueAtTime(30,t+dl);v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g*.16,t+dl*.3);v.gain.exponentialRampToValueAtTime(.0004,t+dl);for(const [k,q,a] of [[1,9,1],[2.3,10,.7],[4.1,8,.35]]){const b=c.createBiquadFilter(),h=c.createGain();b.type='bandpass';b.frequency.value=f*k;b.Q.value=q;h.gain.value=a;s.connect(b).connect(h).connect(v)}v.connect(wyjscie((R()-.5)*.6));s.start(t);s.stop(t+dl+.03);n.disconnect()},
    stuk(t,g=1){to(t,.20,g*.20,[118,62],{zj:.4});sz(t,.09,g*.11,340,1.2);sz(t+.01,.05,g*.03,1500,2)},
    deska(t,g=1){const f=.9+R()*.22;to(t,.13,g*.11,[128*f,84*f],{zj:.4});to(t,.07,g*.030,310*f,{typ:'triangle'});sz(t,.055,g*.060,760*f,1.1);sz(t+.035,.05,g*.016,2300,1.5);if(R()<.22)D.skrzyp(t+.03,g*.22,520)},
    kamien(t,g=1){const f=.9+R()*.25;sz(t,.045,g*.085,1350*f,1);sz(t+.03,.07,g*.042,2900*f,.9);to(t,.05,g*.030,[150,96])},
    trawa(t,g=1){sz(t,.16,g*.055,[1700,3300],.7,{at:.05});sz(t+.06,.12,g*.040,[4200,2600],.9,{at:.03});to(t+.02,.06,g*.030,[96,70])},
    wach(t,g=1){for(const [o,dl,a] of [[0,.17,.8],[.25,.16,.9],[.50,.36,1]])sz(t+o,dl,g*a*.085,[1100,2700],1.3,{at:dl*.72})},
    dzwoneczek(t,g=1){for(const [o,a] of [[0,1],[.13,.6],[.29,.75],[.47,.35]])for(const [f,b,dl] of [[2093,1,.9],[3411,.55,.6],[5480,.3,.35],[2101,.6,.9]])to(t+o,dl,g*a*b*.036,f*(1+(R()-.5)*.002))},
    wrobel(t,g=1){const n=3+R()*5|0,f=3300+R()*900,p=(R()-.5)*1.6;let s=t;for(let k=0;k<n;k++){const d=.05+R()*.05;to(s,d,g*(.022+R()*.024),[f*(1.25+R()*.2),f*(.85+R()*.1)],{pan:p,at:.008});s+=d+.05+R()*.12}},
    kura(t,g=1){let s=t;const n=3+R()*3|0,p=.5;for(let k=0;k<n;k++){const u=k===n-1,d=u?.36:.09;to(s,d,g*.085,u?[430,690]:[520,360],{typ:'sawtooth',lp:1150,bp:1,q:2.2,at:.012,pan:p,zj:u?.5:1});sz(s,d*.7,g*.014,1500,2,{pan:p});s+=d+(u?0:.13+R()*.16)}},
    pies(t,g=1){for(const o of [0,.34]){to(t+o,.17,g*.060,[330,210],{typ:'sawtooth',lp:760,at:.015,pan:-.6});sz(t+o,.14,g*.03,620,1.2,{at:.012,pan:-.6})}},
    zapalka(t,g=1){sz(t,.10,g*.05,[3600,5200],1.2,{at:.07});sz(t+.10,.9,g*.060,[4600,1100],.6,{at:.05});for(let k=0;k<7;k++)sz(t+.4+R()*2.6,.012,g*(.01+R()*.025),2600+R()*2600,2)},
    garnek(t,g=1){for(const [o,a] of [[0,1],[.21,.7],[.55,.85]])for(const [f,b,dl] of [[1180,1,.30],[2790,.6,.22],[4630,.35,.14]])to(t+o,dl,g*a*b*.036,f*(1+(R()-.5)*.01),{pan:.3})},
    drzwi(t,g=1){D.skrzyp(t,g*.75,560);D.skrzyp(t+.42,g*.5,700);sz(t+.95,.05,g*.05,900,2);to(t+.95,.08,g*.06,[150,90])},
    mewa(t,g=1,d=.4){mewaDo(c,wyj,t,{dal:d,g:.085*g*(1-d*.72)})}
  };
  /* tło każdego ujęcia: fala, piana, wiatr, silnik [głośność, obroty, barwa], cykady – oraz to, co dzieje się w danej sekundzie */
  const TLO=[
    {f:.055,p:.050,w:.05,s:[.090,1,900],z:[[.25,'papier',.9,.7],[1.9,'chlup',.8],[3.1,'mewa',.8,.7],[4.3,'chlup',.7],[5.2,'papier',.8,.9],[6.6,'chlup',.9],[7.9,'mewa',.9,.5]]},
    {f:.062,p:.062,w:.08,s:[.098,1.1,1300],z:[[.5,'chlup',.9],[1.1,'mewa',1,.35],[1.9,'chlup',1],[3.4,'chlup',.8],[4.8,'chlup',1],[5.2,'mewa',1,.1],[6.3,'chlup',.9]]},
    {f:.028,p:.010,w:.02,s:[.034,1,260],z:[[.1,'papier',.5,.3],[.3,'szklo',1],[.7,'wsiaka',4.8,1],[6.3,'chlup',.7]]},
    {f:.012,p:0,w:.035,cy:.022,z:[[.12,'dzwoneczek',1],[.5,'wrobel',1],[.75,'skrzyp',.30],[2.4,'wach',.8],[2.6,'skrzyp',.26],[3.4,'wrobel',.8],[4.4,'skrzyp',.28],[4.7,'kura',.8],[5.9,'wrobel',1],[6.4,'pies',.6]]},
    {f:.010,p:0,w:.035,cy:.018,z:[[.25,'kartka',1],[1.6,'wrobel',.7],[3.7,'kartka',.9],[4.9,'wrobel',.8],[6.1,'kartka',.6]]},
    {f:.032,p:.016,w:.08,cy:.006,z:[[.35,'zapalka',.8],[2.0,'mewa',.8,.85],[4.6,'mewa',.7,.95]]},
    {f:.040,p:.045,w:.03,s:[.070,.92,900],z:[[.42,'wach',1],[2.4,'chlup',.7],[2.7,'mewa',.9,.4],[3.4,'papier',.9,.5],[3.95,'wach',1],[5.6,'chlup',.8],[6.2,'skrzyp',.7,380],[6.9,'stuk',.8]]},
    {f:0,p:0,w:.02,z:[[.15,'stuk',.6],[.8,'skrzyp',.6,360],[2.6,'chlup',.6],[4.0,'skrzyp',.45,340],[6.2,'chlup',.5]]},
    {f:.010,p:0,w:.035,cy:.024,z:[[.35,'drzwi',.7],[.9,'wrobel',.9],[1.9,'garnek',.8],[3.3,'wrobel',.8],[4.2,'kura',.7],[5.2,'garnek',.7]]}];
  const ustaw=(u,cz)=>{const t=c.currentTime,x=(p,v,tau=.35)=>p.setTargetAtTime(v,t,tau),oddech=.42+.58*Math.pow(.5+.5*sin(t*.95),2);
    x(W.fala.g,u.f*(.6+.4*oddech));x(W.piana.g,u.p*oddech);x(W.wiatr.g,u.w*(.6+.4*sin(t*.6+1)));x(W.wiatr.f,480+190*sin(t*.37),.6);x(W.cykady.g,(u.cy||0)*(.7+.3*sin(t*.8)),.8);
    let [g,o,b]=u.s||[0,.8,600];if(i===6){const k=max(0,min(1,(cz-2.6)/3.0));g*=1-k*k;o-=k*.42;b-=k*300}else if(i===2&&cz>5.4){g=.075;b=800}
    x(W.silnik.g,g,i===2?.8:.3);x(W.silnik.f,b,.5);x(W.silnik.s.playbackRate,o+.02*sin(t*1.7),.3)};
  const cicho=(tau=.35)=>{if(c&&wyj)wyj.gain.setTargetAtTime(0,c.currentTime,tau)};
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cicho(.05);i=-1}});
  return{D,
    /* n: numer ujęcia, cz: jego czas w sekundach, glos: czy ktoś właśnie mówi */
    tyk(n,cz,glos){const k=zywy();if(!k||document.hidden)return;if(c!==k)przygotuj(k);if(n!==i){i=n;kol=TLO[n].z.filter(z=>z[0]>=cz-.3);kroki={}}wyj.gain.setTargetAtTime(glos?.62:1,c.currentTime,.25);ustaw(TLO[n],cz);while(kol.length&&cz>=kol[0][0]){const [,co,...a]=kol.shift();if(co==='wsiaka')D.wsiaka(c.currentTime+.01,...a);else D[co](c.currentTime+.01,...a)}},
    /* stopa dotyka ziemi, gdy krok przechodzi przez zero: tak samo porusza się figura */
    krok(kto,faza,po,g=1){if(!c||i<0||!zywy())return;const n=Math.floor(faza*2.2/PI);if(kroki[kto]!==undefined&&n!==kroki[kto])D[po](c.currentTime+.005,g);kroki[kto]=n},
    kropla(){if(c&&zywy())D.kropla(c.currentTime+.005,.8)},
    koniec(){cicho();i=-1}};
}
