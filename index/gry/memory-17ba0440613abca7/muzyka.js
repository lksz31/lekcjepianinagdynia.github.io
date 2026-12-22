/* Spokojna muzyka w tle, grana na żywo: miękka gitara, ciche tło i od czasu do czasu melodia. Żadnych plików.
   Nocą w świecie zwalnia i przechodzi w ciemniejsze akordy. */
window.stworzMuzyke=function(api){
'use strict';
const {trwale,gram,noc}=api;
// akordy: bas i cztery dźwięki, które się przebierają
const A={C:[48,60,64,67,71],Am:[45,57,60,64,67],F:[41,57,60,64,65],G:[43,55,59,62,67],Dm:[50,57,62,65,69],Em:[40,55,59,64,67],E:[40,56,59,64,68]};
const DZIEN=[['C','Am','F','G'],['F','G','Em','Am'],['C','Em','F','C'],['Dm','G','C','Am']],NOC=[['Am','F','Dm','E'],['Am','Em','F','Am']];
const WZOR=[0,2,1,3,2,1],MELODIA=[72,74,76,79,81,84];
let wl=trwale('muzyka')!==false,ctx=null,wyjscie=null,nast=0,nr=0,gra=false;
const hz=m=>440*2**((m-69)/12);
function ton(c,dokad,typ,midi,t,atak,dlugo,glos,filtr){
  const o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type=typ;o.frequency.value=hz(midi);f.type='lowpass';f.frequency.value=filtr;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(glos,t+atak);g.gain.exponentialRampToValueAtTime(.0004,t+dlugo);
  o.connect(f).connect(g).connect(dokad);o.start(t);o.stop(t+dlugo+.05);
}
/* jeden takt od chwili t; zwraca jego długość */
function takt(c,dokad,t,n,ciemno){
  const zw=(ciemno?NOC:DZIEN)[Math.floor(n/8)%(ciemno?2:4)],[bas,...ak]=A[zw[n%4]],osemka=ciemno?.56:.44,los=()=>(Math.random()-.5)*.018,dl=osemka*6;
  ton(c,dokad,'triangle',bas,t,.012,dl*1.1,.11,420);
  for(const m of ak.slice(0,3))ton(c,dokad,'sine',m,t,dl*.4,dl*1.45,.016,900);
  WZOR.forEach((i,k)=>{if(k&&Math.random()<.1)return;ton(c,dokad,'triangle',ak[i],t+k*osemka+.01+los()/2,.008,1.7,k%3?.045:.06,ciemno?1100:1700)});
  // melodia co drugi takt: dwa albo trzy długie dźwięki pasujące do akordu
  if(n%2&&Math.random()<.75){const p=MELODIA.filter(m=>ak.some(a=>(m-a)%12===0));if(p.length){let k=Math.random()*2|0;for(const m of [0,1,2].slice(0,2+(Math.random()*2|0)).map(()=>p[Math.random()*p.length|0])){ton(c,dokad,'sine',m-(ciemno?12:0),t+k*osemka+.02,.05,1.9,.042,2400);k+=2}}}
  return dl;
}
/* lekkie echo daje wrażenie przestrzeni */
function tor(c){const g=c.createGain(),d=c.createDelay(1),s=c.createGain(),w=c.createGain();d.delayTime.value=.33;s.gain.value=.28;w.gain.value=.3;g.connect(c.destination);g.connect(d);d.connect(s).connect(d);d.connect(w).connect(c.destination);return g}
function krok(){
  const chce=wl&&!document.hidden&&gram();
  if(!ctx||ctx.state!=='running')return;
  if(chce!==gra){gra=chce;const g=wyjscie.gain,t=ctx.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(chce?1.2:0,t+(chce?2.5:.5));if(chce&&nast<t)nast=t+.15}
  if(gra)while(nast<ctx.currentTime+1.6){if(nast<ctx.currentTime)nast=ctx.currentTime+.05;nast+=takt(ctx,wyjscie,nast,nr++,noc())}
}
// przeglądarka pozwala na dźwięk dopiero po dotknięciu strony
function obudz(){if(!wl)return;try{if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();wyjscie=tor(ctx);wyjscie.gain.value=0}if(ctx.state!=='running')ctx.resume()}catch(e){}}
for(const z of ['pointerdown','pointerup','keydown'])addEventListener(z,obudz,true);
document.addEventListener('visibilitychange',krok);setInterval(krok,400);
return {wlaczona:()=>wl,przelacz(){wl=!wl;trwale('muzyka',wl);obudz();krok();return wl},takt,tor,gra:()=>gra};
};
