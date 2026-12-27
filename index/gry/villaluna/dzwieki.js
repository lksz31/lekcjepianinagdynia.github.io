/* Dźwięki czołówki, w zgodzie z tym, co widać: silnik i fale w łodzi, szelest listu, krople tuszu, deski pomostu, wieś w południe.
   Wszystko z nagrań (nagrania.js), tylko szklane tony, gdy słowa znikają, gra sama gra. Słyszy je tylko osoba, która ogląda film. */
import {graj,petla,mewaDo} from './nagrania.js';import {gdakaj,wczytajKury} from './glosy-kur.js';import {struny,wczytajStruny} from './musica.js';
export function stworzDzwieki(){
  let c=null,wyj=null,W={},i=-1,kol=[],kroki={};const {random:R,sin,PI,max,min}=Math;
  const zywy=()=>{const k=window.Glosnia?.ctx();return k&&(k.state==='running'||k.startRendering)?k:null};
  function przygotuj(k){c=k;wczytajKury(c);wczytajStruny();wyj=c.createGain();wyj.gain.value=0;const ko=c.createDynamicsCompressor();ko.threshold.value=-20;ko.ratio.value=3;wyj.connect(ko).connect(c.destination);const o={do_:wyj};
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
    /* skrzydła tuż obok: kilka krótkich szelestów coraz ciszej */
    skrzydla(t,g=1){for(let n=0;n<4;n++)G('szelest',t+n*.115,g*.10*(1-n*.18),{dl:.16,v:.62+R()*.08,lp:2600})},
    mewa(t,g=1,d=.4){mewaDo(c,wyj,t,{dal:d,g:.15*g*(1-d*.72)})}
  };
  /* tło każdego ujęcia: fala, piana, wiatr, silnik [głośność, obroty, barwa], cykady – oraz to, co dzieje się w danej chwili:
     [sekunda, co, …] albo [[numer kwestii, ile sekund po niej], co, …] */
  const TLO=[
    /* list na łodzi */{f:.055,p:.050,w:.06,s:[.085,1,900],z:[[.25,'papier',.8,.6],[1.2,'papier',1,1.1],[2.6,'chlup',.8],[4.2,'mewa',1,.35],[5.45,'skrzydla',.9],[5.9,'papier',.9,.35],[6.9,'papier',1,.35],[7.4,'chlup',.7],[7.9,'papier',1,.35]]},
    /* lot */{f:.060,p:.055,w:.13,s:[.045,1.05,700],z:[[.6,'mewa',.9,.55],[2.6,'mewa',1,.25],[5.4,'mewa',.9,.4],[7.2,'wrobel',.8]]},
    /* piekarnia */{f:.010,p:0,w:.03,cy:.022,z:[[.3,'wrobel',.8],[2.35,'stuk',.45],[2.5,'skrzyp',.35],[3.4,'kura',.6],[4.4,'wrobel',.8],[[1,.05],'skrzydla',1.2],[[1,.35],'mewa',1.1,.15],[[2,-.9],'papier',.8,.3],[[2,-.4],'papier',.8,.3]]},
    /* lekcja */{f:.012,p:0,w:.035,cy:.020,z:[[.5,'kartka',.8],[2.2,'wrobel',.8],[4.0,'wrobel',.6],[[0,.05],'papier',1.1,.7],[[0,.35],'kartka',1.2],[[0,.75],'skrzyp',.5,520],[[0,.95],'stuk',.5]]},
    /* pogoń */{f:.030,p:.020,w:.09,cy:.014,k:[.27,.1,7.2,'kamien'],z:[[.8,'papier',.8,.5],[2.4,'papier',.9,.5],[3.4,'kura',.8],[4.4,'papier',.8,.5],[5.6,'pies',.6],[6.7,'papier',1,.8],[7.3,'mewa',.8,.6]]},
    /* list traci litery */{f:.045,p:.040,w:.03,s:[.060,.92,800],z:[[.95,'chlup',1.1],[1.35,'kropla',1],[1.7,'kropla',.9],[2.1,'kropla',.7],[3.3,'szklo',1],[3.6,'wsiaka',4.6,1],[7.0,'chlup',.6],[9.6,'mewa',.8,.5]]},
    /* pomost */{f:.040,p:.045,w:.03,s:[.050,.78,520],k:[.52,1.4,3.3,'deska'],z:[[.3,'stuk',.7],[.7,'skrzyp',.7,380],[1.3,'wach',1],[[0,.05],'papier',.8,.5],[[0,1.15],'wach',1],[[1,.3],'chlup',.6],[[2,1.0],'deska',.8],[[2,1.6],'deska',.7]]}];
  /* gitara: prawdziwe nagrane struny. Cztery akordy w dół, takie same jak na wieczornym graniu; tylko pod listem, z którego spływają słowa, jest cicho.
     [krok w sekundach, głośność, takty: każdy to lista [krok, dźwięk]] */
  const AK={Am:[45,52,57,60,64],G:[43,50,55,59,62],F:[41,48,53,57,60],E:[40,47,52,56,59],C:[48,55,60,64,67],Dm:[50,57,62,65,69]},
   t_=(a,...m)=>[[0,AK[a][0]],[2,AK[a][2]],[3,AK[a][3]],[4,AK[a][2]],[5,AK[a][3]],...m],p_=(a,...m)=>[[0,AK[a][0]],[3,AK[a][2]],...m];
  const GIT=[
    [.30,.10,[p_('Am',[4,64]),p_('G',[4,62]),p_('F',[4,60]),p_('E',[4,59]),p_('Am',[4,64]),p_('G',[4,67]),p_('F',[4,65]),p_('E',[4,64])]],
    [.215,.17,[t_('Am',[0,69],[3,72],[5,71]),t_('G',[0,71],[3,74],[5,72]),t_('F',[0,72],[2,69],[3,65],[5,69]),t_('C',[0,67],[2,72],[3,76]),t_('G',[0,74],[3,71],[5,67]),t_('F',[0,69],[2,67],[3,65],[5,64]),t_('E',[0,64],[3,68])]],
    [.27,.085,[p_('Am',[2,60],[4,64]),p_('Dm',[2,65],[4,62]),p_('Am',[2,60],[4,64]),p_('E',[2,59],[4,56])]],
    [.27,.075,[p_('C',[2,64]),p_('G',[2,62]),p_('Am',[2,60]),p_('E',[2,56])]],
    [.185,.17,[t_('Am',[0,69],[3,72]),t_('E',[0,71],[3,68]),t_('Am',[0,69],[2,71],[3,72],[5,76]),t_('G',[0,74],[3,71]),t_('F',[0,72],[2,69],[3,65]),t_('C',[0,67],[3,72]),t_('E',[0,71],[2,68],[3,64]),p_('E',[4,64]),p_('Am',[3,69])]],
    null,null];
  let takt=-1;
  function gitara(n,cz){const g=GIT[n];if(!g||!c)return;const [k,gl,l]=g,T=k*6,m=Math.floor((cz+.12)/T);if(m===takt||m<0)return;takt=m;const a=l[m%l.length],t0=c.currentTime+max(0,m*T-cz);if(m>=l.length&&(n===1||n===4))return;for(const [o,d] of a)struny(c,d,gl*(o?.72:1)*(d>=62?1.25:1)*(.94+R()*.12),t0+o*k+R()*.008,wyj)}
  const ustaw=(u,cz)=>{const t=c.currentTime,dy=.6+.4*(.42+.58*(.5+.5*sin(t*.95))**2);let {f,p,w}=u;
    /* w locie morze zostaje w dole, a nad klifem w pogoni wraca */if(i===1){const e=1-.8*min(1,cz/6);f*=e;p*=e;w*=.8+.5*sin(min(1,cz/8)*PI)}else if(i===4){const e=max(0,min(1,(cz-6)/2.5));f*=.4+1.4*e;p*=.2+2*e}
    W.fala.ust(f*2.6*dy,.35);W.piana.ust(p*2.2*dy,.35);W.wiatr.ust(w*1.6*(.6+.4*sin(t*.6+1)),.35);W.cykady.ust((u.cy||0)*1.3*(.7+.3*sin(t*.8)),.8);
    let [g,o,b]=u.s||[0,.8,600];if(i===6){const k=max(0,min(1,(cz-.2)/1.8));g*=1-k*k;o-=k*.42;b-=k*200}else if(i===1)g*=max(0,1-cz/3.2);else if(i===5)g*=.75+.25*max(0,1-cz/3);
    W.silnik.ust(g*2.2,.3,{f:b*1.4,v:o+.02*sin(t*1.7)})};
  const cicho=(tau=.35)=>{if(c&&wyj)wyj.gain.setTargetAtTime(0,c.currentTime,tau)};
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cicho(.05);i=-1}});
  return{D,
    /* n: numer ujęcia, cz: jego czas w sekundach, glos: czy ktoś właśnie mówi */
    tyk(n,cz,glos,{od,po}={}){const k=zywy();if(!k||document.hidden)return;if(c!==k)przygotuj(k);if(n!==i){i=n;takt=-1;kol=TLO[n].z.filter(z=>Array.isArray(z[0])||z[0]>=cz-.3);kroki={n:0}}wyj.gain.setTargetAtTime(glos?.62:1,c.currentTime,.25);const u=TLO[n];ustaw(u,cz);gitara(n,cz);
      kol=kol.filter(z=>{const t=z[0];if(Array.isArray(t)?!(po?.(t[0])>=max(0,t[1])):cz<t)return true;D[z[1]](c.currentTime+.01,...z.slice(2));return false});
      /* równe kroki: biegnące dzieci, deski pomostu */if(u.k){const [d,a,b,co]=u.k,m=Math.floor((cz-a)/d);if(cz>a&&cz<b&&m!==kroki.n){kroki.n=m;D[co](c.currentTime+.005,.55+R()*.3);if(n===4&&R()<.75)D[co](c.currentTime+.09+R()*.05,.4)}}},
    /* zasłona między ujęciami */zaslona(r){if(!c||!zywy())return;const t=c.currentTime+.01;if(r===1){D.skrzydla(t,1.8);D.mewa(t+.1,1,.1)}else if(r===2){D.skrzydla(t+.1,1)}else if(r===3){G('dmuch',t+.1,.16,{});G('szelest',t+.05,.05,{v:.5,lp:900})}else if(r===4){D.papier(t,1.6,.6);D.kartka(t+.1,1.1)}else{G('plusk',t+.02,.20,{});G('chlup',t+.25,.12,{});W.piana.ust(.25,.08)}},
    /* stopa dotyka ziemi, gdy krok przechodzi przez zero: tak samo porusza się figura */
    krok(kto,faza,po,g=1){if(!c||i<0||!zywy())return;const n=Math.floor(faza*2.2/PI);if(kroki[kto]!==undefined&&n!==kroki[kto])D[po](c.currentTime+.005,g);kroki[kto]=n},
    kropla(){if(c&&zywy())D.kropla(c.currentTime+.005,.8)},
    koniec(){cicho();i=-1}};
}
