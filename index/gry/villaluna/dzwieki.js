/* Dźwięki czołówki, w zgodzie z tym, co widać: silnik i fale w łodzi, szelest listu, krople tuszu, deski pomostu, wieś w południe.
   Wszystko z nagrań (nagrania.js), tylko szklane tony, gdy słowa znikają, gra sama gra. Słyszy je tylko osoba, która ogląda film. */
import {graj,petla,mewaDo} from './nagrania.js';import {gdakaj,wczytajKury} from './glosy-kur.js';
export function stworzDzwieki(){
  let c=null,wyj=null,W={},i=-1,kol=[],kroki={};const {random:R,sin,PI,max,min}=Math;
  const zywy=()=>{const k=window.Glosnia?.ctx();return k&&(k.state==='running'||k.startRendering)?k:null};
  function przygotuj(k){c=k;wczytajKury(c);wyj=c.createGain();wyj.gain.value=0;const ko=c.createDynamicsCompressor();ko.threshold.value=-20;ko.ratio.value=3;wyj.connect(ko).connect(c.destination);const o={do_:wyj};
    W={fala:petla('morze',o),piana:petla('przyboj',o),wiatr:petla('wiatr',{...o,lp:1400}),silnik:petla('silnik',{...o,lp:1500}),cykady:petla('cykady',o)}}
  const wyjscie=(pan=0)=>{if(!pan||!c.createStereoPanner)return wyj;const p=c.createStereoPanner();p.pan.value=pan;p.connect(wyj);return p};
  function to(t,dl,g,f,o={}){const s=c.createOscillator(),v=c.createGain();s.frequency.value=f;const at=o.at??.004;v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+at);v.gain.exponentialRampToValueAtTime(.0003,t+dl);s.connect(v).connect(wyjscie(o.pan));s.start(t);s.stop(t+dl+.03)}
  const G=(n,t,g,o={})=>graj(n,g,{t,do_:wyj,...o}),bok=()=>(R()-.5)*.8;
  const D={
    papier(t,g=1,dl=.6){G('szelest',t,g*.11,{dl:max(.25,dl),v:1.05})},
    kartka(t,g=1){G('kartka',t,g*.20)},
    kropla(t,g=1){G('kropla',t,g*.10,{pan:bok()})},
    wsiaka(t,dl,g=1){G('szelest',t+.2,g*.025,{v:.5,lp:1600})},
    /* szklane tony, gdy słowa znikają: cicho, bez melodii */
    szklo(t,g=1){[[587,0],[880,.5],[659,1.35],[1175,2.0],[784,3.0]].forEach(([f,o])=>{to(t+o,2.6,g*.016,f,{at:.5});to(t+o,2.2,g*.007,f*2.005,{at:.7,pan:o%1-.4})})},
    chlup(t,g=1){G('chlup',t,g*.16,{pan:bok(),v:.85});if(R()<.5)G('kropla',t+.2+R()*.3,g*.05,{pan:bok()})},
    skrzyp(t,g=1,f=430){G('skrzyp',t,g*.14,{v:.75+f/1700,pan:bok()*.7})},
    stuk(t,g=1){G('stuk',t,g*.24,{v:.85})},
    deska(t,g=1){G('krokM',t,g*.22)},kamien(t,g=1){G('krokK',t,g*.15)},trawa(t,g=1){G('krokT',t,g*.16)},
    wach(t,g=1){G('wesz',t,g*.13,{nr:1});G('wesz',t+.7,g*.10,{nr:1,v:.9})},
    dzwoneczek(t,g=1){G('dzwonek',t,g*.13,{v:1.25})},
    wrobel(t,g=1){G('wrobel',t,g*.09,{pan:(R()-.5)*1.6})},
    kura(t,g=1){gdakaj(c,wyj,t,g*.30,.5,'jajko')},
    pies(t,g=1){G('pies',t,g*.09,{nr:0,pan:-.6,lp:3200});G('pies',t+.42,g*.09,{nr:1,pan:-.6,lp:3200})},
    zapalka(t,g=1){G('zapalka',t,g*.22)},
    garnek(t,g=1){G('naczynie',t,g*.10,{pan:.3});G('naczynie',t+.45,g*.07,{pan:.3})},
    drzwi(t,g=1){G('zawias',t,g*.15);G('zatrzask',t+1.5,g*.14)},
    mewa(t,g=1,d=.4){mewaDo(c,wyj,t,{dal:d,g:.15*g*(1-d*.72)})}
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
  const ustaw=(u,cz)=>{const t=c.currentTime,dy=.6+.4*(.42+.58*(.5+.5*sin(t*.95))**2);
    W.fala.ust(u.f*2.6*dy,.35);W.piana.ust(u.p*2.2*dy,.35);W.wiatr.ust(u.w*1.6*(.6+.4*sin(t*.6+1)),.35);W.cykady.ust((u.cy||0)*1.3*(.7+.3*sin(t*.8)),.8);
    let [g,o,b]=u.s||[0,.8,600];if(i===6){const k=max(0,min(1,(cz-2.6)/3.0));g*=1-k*k;o-=k*.42;b-=k*300}else if(i===2&&cz>5.4){g=.075;b=800}
    W.silnik.ust(g*2.2,i===2?.8:.3,{f:b*1.4,v:o+.02*sin(t*1.7)})};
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
