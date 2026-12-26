/* Dźwięk ekranu startowego, zgodny z obrazem: wieczorny plac, fontanna, świerszcze, czasem dzwon z wieży i kot daleko w uliczce.
   Gitara gra osobno (muzyka, styl „przystan”). Przeglądarka puszcza dźwięk dopiero po pierwszym dotknięciu albo klawiszu. */
import {graj,petla} from './nagrania.js';
export function stworzDzwiekMenu({tu}){
  let c=null,wyj=null,W=null,nd=0,cicho=true;const {random:R,sin,max}=Math;
  function przygotuj(){wyj=c.createGain();wyj.gain.value=0;wyj.connect(c.destination);const o={do_:wyj};W={woda:petla('fontanna',o),wiatr:petla('wiatr',{...o,lp:700}),s1:petla('swierszcze',o),s2:petla('swierszcze',{...o,lp:7000})}}
  function krok(){const k=window.Glosnia?.ctx();if(!k||k.state!=='running'&&!k.startRendering)return;const jest=tu();if(!jest&&cicho)return;if(!c){c=k;przygotuj()}const t=c.currentTime;
    if(!jest){cicho=true;wyj.gain.cancelScheduledValues(t);wyj.gain.setTargetAtTime(0,t,.5);return}
    if(cicho){cicho=false;nd=t+2.6;wyj.gain.cancelScheduledValues(t);wyj.gain.setTargetAtTime(1,t,.9)}
    W.woda.ust(.10);W.wiatr.ust(.05+.05*max(0,sin(t*.31)),.8);W.s1.ust(.045,.8,{pan:-.7});W.s2.ust(.03,.8,{pan:.62,v:.93});
    if(t+.3>nd){graj('dzwon',.07,{t:nd,do_:wyj,pan:-.28,lp:3500,v:1});nd+=34+R()*22}}
  if(typeof setInterval==='function')setInterval(krok,220);return{krok}}
