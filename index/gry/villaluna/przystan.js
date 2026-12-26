/* Dźwięki przystani podczas tworzenia postaci: przypływające i odpływające fale oraz mewy, raz bliżej, raz dalej. */
import {petla,mewaDo} from './nagrania.js';
const R=Math.random;
export function stworzPrzystan({tu,woda}){
  let c=null,wyj=null,fale=null,nast=0,cicho=1;
  function przygotuj(){
    c=window.Glosnia.ctx();wyj=c.createGain();wyj.gain.value=0;wyj.connect(c.destination);
    fale=petla('morze',{do_:wyj});
  }
  function krok(){
    const k=window.Glosnia.ctx();if(!k||k.state!=='running')return;const jest=tu();if(!jest&&cicho)return;if(!c)przygotuj();const t=c.currentTime;
    if(!jest){cicho=1;wyj.gain.setTargetAtTime(0,t,.7);return}
    if(cicho){cicho=0;nast=t+1.2}wyj.gain.setTargetAtTime(woda()?1:.0,t,.9);
    fale.ust(.13,.9);
    if(t>nast){mewaDo(c,wyj,t+.05);nast=t+(R()<.3?1.4:3.6+R()*6)}
  }
  setInterval(krok,250);
}
