/* Muzyka w tle, grana na żywo: ta sama rodzina co w Squishy Przygodzie (miękki pad, harfa, nylonowa gitara, C–a–F–G),
   a w każdym wyzwaniu trochę inna: instrumenty, rytm, melodia, ozdobniki, tempo i dynamika. Żadnych plików. */
/* jedno wyjście dźwięku dla muzyki i efektów; telefony pozwalają na dźwięk dopiero po dotknięciu strony */
window.Glosnia=(function(){
  let ctx=null,g=null,ile=1;const prosby=new Map();
  /* wszystko w grze gra do ctx.destination; pod tą nazwą stoi tu wspólny regulator, więc całą grę można ściszyć jednym ruchem */
  function nowy(){ctx=new (window.AudioContext||window.webkitAudioContext)();try{g=ctx.createGain();g.gain.value=ile;g.connect(ctx.destination);Object.defineProperty(ctx,'destination',{value:g,configurable:true})}catch(e){g=null}}
  return {obudz(){try{if(!ctx)nowy();if(ctx.state!=='running')ctx.resume().catch(()=>{})}catch(e){}return ctx},ctx:()=>ctx,
    /* kto prosi o ciszę i jak głęboką (1 – wcale); liczy się najcichsza prośba. Głos mieszkańców idzie osobno i zostaje, jaki był */
    scisz(kto,x=1,tau){if(x<1)prosby.set(kto,x);else if(!prosby.delete(kto))return;const n=Math.min(1,...prosby.values());if(n===ile)return;const w=n<ile;ile=n;if(g)g.gain.setTargetAtTime(n,ctx.currentTime,tau??(w?.07:.6))},ile:()=>ile};
})();
window.stworzMuzyke=function(api){
'use strict';
const {trwale,gram,styl,napiecie}=api;
const hz=m=>440*2**((m-69)/12),R=Math.random,los=a=>a[R()*a.length|0];
const AK={C:[0,4,7],Cadd9:[0,4,7,2],Am:[9,0,4],Am7:[9,0,4,7],F:[5,9,0],Fmaj7:[5,9,0,4],D:[2,6,9],G:[7,11,2],G7:[7,11,2,5],Dm:[2,5,9],Dm7:[2,5,9,0],Em:[4,7,11],E:[4,8,11],Fm:[5,8,0],Bb:[10,2,5]};

/* ---------- instrumenty ---------- */
const struny=new Map();
function strunaBuf(c,m){ // nylonowa struna: wygładzone szarpnięcie i ciemne tłumienie
  const k=m+':'+c.sampleRate;if(struny.has(k))return struny.get(k);
  const sr=c.sampleRate,N=Math.max(2,Math.round(sr/hz(m))),len=sr*2.2|0,b=c.createBuffer(1,len,sr),d=b.getChannelData(0),l=new Float32Array(N);
  for(let i=0;i<N;i++)l[i]=R()*2-1;for(let p=0;p<3;p++)for(let i=1;i<N;i++)l[i]=.5*(l[i]+l[i-1]);
  let sr0=0;for(const x of l)sr0+=x;sr0/=N;for(let i=0;i<N;i++)l[i]-=sr0;
  let p=0,prev=0,mx=0;const t=.9975-Math.max(0,m-60)*.0004;
  for(let i=0;i<len;i++){const cur=l[p];l[p]=t*(.42*cur+.58*prev);prev=cur;d[i]=cur;p=(p+1)%N;if(i<4000)mx=Math.max(mx,Math.abs(cur))}
  if(mx)for(let i=0;i<len;i++)d[i]/=mx;
  struny.set(k,b);return b;
}
let szum=null;
const szumBuf=c=>{if(!szum||szum.sampleRate!==c.sampleRate){szum=c.createBuffer(1,c.sampleRate/2|0,c.sampleRate);const d=szum.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}return szum};
function nuta(c,w,t,m,glos,atak,dlugo,fale,filtr){ // fale: [krotność, głośność, kształt]
  const g=c.createGain();let koniec=g;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(glos,t+atak);g.gain.exponentialRampToValueAtTime(.0003,t+dlugo);
  if(filtr){koniec=c.createBiquadFilter();koniec.type='lowpass';koniec.frequency.value=filtr;g.connect(koniec)}koniec.connect(w);
  for(const [k,a,f] of fale){const o=c.createOscillator(),v=c.createGain();o.type=f||'sine';o.frequency.value=hz(m)*k;v.gain.value=a;o.connect(v).connect(g);o.start(t);o.stop(t+dlugo+.03)}
}
const INSTR={
  harfa:(c,w,t,m,g)=>nuta(c,w,t,m,g,.012,2.1,[[1,1],[2,.15,'triangle'],[3,.03]]),
  dzwonek:(c,w,t,m,g)=>nuta(c,w,t,m,g*.7,.015,1.7,[[1,1],[2.001,.25,'triangle']]),
  marimba:(c,w,t,m,g)=>nuta(c,w,t,m,g*1.15,.004,.55,[[1,1],[3.93,.16]]),
  pizz:(c,w,t,m,g)=>nuta(c,w,t,m,g*1.1,.005,.34,[[1,1,'triangle'],[2,.2]],1900),
  flet:(c,w,t,m,g,d=.9)=>nuta(c,w,t,m,g*.75,.07,d+.35,[[1,1],[2,.1],[3,.04]]),
  gitara(c,w,t,m,g){const s=c.createBufferSource(),v=c.createGain(),f=c.createBiquadFilter();s.buffer=strunaBuf(c,m);v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(g*1.25,t+.007);f.type='lowpass';f.frequency.value=1800+(m-48)*20;s.connect(f).connect(v).connect(w);s.start(t);s.stop(t+2.2)}
};
function pad(c,w,t,m,g,dl,filtr){const o=c.createOscillator(),f=c.createBiquadFilter(),v=c.createGain(),a=Math.min(1.2,dl*.3);o.type='triangle';o.frequency.value=hz(m);f.type='lowpass';f.frequency.value=filtr;v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(g,t+a);v.gain.setValueAtTime(g,t+Math.max(a,dl-.6));v.gain.linearRampToValueAtTime(.0001,t+dl+.5);o.connect(f).connect(v).connect(w);o.start(t);o.stop(t+dl+.55)}
function perkusja(c,w,t,g,f0){const s=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain();s.buffer=szumBuf(c);f.type='bandpass';f.frequency.value=f0;f.Q.value=1.2;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0003,t+.07);s.connect(f).connect(v).connect(w);s.start(t,R()*.3);s.stop(t+.08)}

/* ---------- style ----------
   bpm; miary: ile uderzeń w takcie; naAkord: ile taktów trwa akord; tlo i ciemno: głośność i barwa padu;
   akomp: [uderzenie, który dźwięk akordu (−1 bas), głośność]; motyw: rytm melodii [uderzenie, długość];
   kontur: jak idzie melodia (stopnie skali względem dźwięku akordu); ozdoby i jak często; rubato: zwolnienie na końcu frazy;
   fala: o ile fraza rośnie i opada; ped: o ile przyspiesza, gdy czas się kończy */
const DUR=[0,2,4,7,9],MOL=[9,0,2,4,7],FRYG=[4,5,8,9,11,0,2],DUR7=[0,2,4,5,7,9,11];
const STYLE={
  przystan:{bpm:54,miary:3,naAkord:1,akordy:[['Cadd9','Fmaj7','Dm7','G'],['Am7','Fmaj7','C','G'],['Fmaj7','Em','Dm7','C']],tlo:.026,ciemno:680,akompI:'gitara',akomp:[[0,-1,.066],[.5,1,.028],[1,2,.033],[1.5,3,.030],[2,2,.029],[2.5,1,.024]],melI:'flet',okt:72,skala:DUR,motywy:[[[0,2],[2,1]],[[0,1.5],[1.5,.5],[2,1]],[[.5,2.5]],[[0,1],[1,2]]],kontury:[[0,1,2],[2,1,0],[1,2,1]],glos:.030,ozdoby:['przednutka'],czesto:.18,rubato:.07,fala:.32},
  swiat:{bpm:66,miary:4,naAkord:2,akordy:[['C','Am','F','G'],['C','Em','F','G'],['Am','F','C','G']],tlo:.04,ciemno:700,akompI:'harfa',akomp:[[0,-1,.07]],melI:'harfa',okt:72,skala:DUR,rzadko:.5,glos:.032,ozdoby:[],rubato:.03,fala:.15},
  noc:{bpm:56,miary:4,naAkord:2,akordy:[['Am','F','Dm','E'],['Am7','Fmaj7','Am','E']],tlo:.04,ciemno:1100,akompI:'harfa',akomp:[[0,-1,.06],[1,2,.03],[2,1,.034],[3,3,.03]],melI:'flet',okt:72,skala:MOL,rzadko:.42,glos:.04,ozdoby:['przednutka'],czesto:.2,rubato:.06,fala:.25},
  nauka:{bpm:60,miary:3,naAkord:2,akordy:[['Cadd9','Fmaj7','Am7','G']],tlo:.036,ciemno:750,akompI:'harfa',akomp:[[0,-1,.055],[1,1,.026],[2,2,.026]],melI:'dzwonek',okt:72,skala:DUR,rzadko:.25,glos:.03,ozdoby:[],rubato:.05,fala:.15},
  memory:{bpm:76,miary:4,naAkord:1,akordy:[['C','Em','F','G7'],['Am','Dm','G7','C']],tlo:.026,ciemno:650,akompI:'gitara',akomp:[[0,-1,.075],[.5,1,.036],[1,2,.04],[1.5,3,.036],[2,1,.044],[2.5,2,.036],[3,3,.04]],melI:'harfa',okt:72,skala:DUR,motywy:[[[0,1.5],[1.5,.5],[2,2]],[[0,1],[1,1],[2,1.5]],[[1,1],[2,1],[3,1]]],kontury:[[0,1,2],[2,1,0],[0,2,1]],glos:.034,ozdoby:['obiegnik','przednutka'],czesto:.3,rubato:.05,fala:.2},
  bieg:{bpm:94,miary:3,naAkord:1,akordy:[['F','C','Dm','Bb'],['F','Am','Bb','C']],tlo:.018,ciemno:800,akompI:'pizz',akomp:[[0,-1,.085],[.5,1,.036],[1,2,.044],[1.5,1,.044],[2,2,.036],[2.5,3,.044]],melI:'marimba',okt:72,skala:[5,7,9,0,2],motywy:[[[0,.5],[.5,.5],[1,.5],[1.5,1.5]],[[0,1],[1,.5],[1.5,.5],[2,1]]],kontury:[[0,1,2,3],[3,1,2,0],[0,2,1,3]],glos:.042,ozdoby:['przednutka'],czesto:.35,szmer:[[1.5,.012,5200]],rubato:0,fala:.25,ped:.16},
  quiz:{bpm:84,miary:4,naAkord:1,akordy:[['Dm7','G','Dm7','Am'],['Dm','F','G','Am']],tlo:.024,ciemno:600,akompI:'marimba',akomp:[[0,-1,.08],[.75,1,.04],[1.5,2,.044],[2.25,1,.036],[3,2,.044],[3.5,3,.03]],melI:'dzwonek',okt:74,skala:[2,4,5,9,0],motywy:[[[.5,.5],[1,.5],[2.5,1]],[[0,.75],[1.5,.75],[3,1]]],kontury:[[0,2,1],[1,0,2]],glos:.034,ozdoby:['mordent'],czesto:.3,szmer:[[1,.008,6800],[3,.008,6800]],rubato:0,fala:.12,ped:.2},
  mowa:{bpm:80,miary:4,naAkord:1,akordy:[['G','Em','C','D'],['Em','C','G','D']],tlo:.022,ciemno:620,akompI:'gitara',akomp:[[0,-1,.075],[1,1,.034],[1.5,2,.03],[2.5,3,.034],[3,1,.03]],melI:'marimba',okt:74,skala:[7,9,11,2,4],motywy:[[[0,.5],[.5,1],[2,1]],[[1,.5],[1.5,.5],[2,1.5]]],kontury:[[0,1,3],[2,1,0],[1,3,2]],glos:.034,ozdoby:['przednutka','obiegnik'],czesto:.3,rubato:.02,fala:.2},
  karty:{bpm:70,miary:3,naAkord:1,akordy:[['Am','G','F','E'],['Dm','Am','E','Am']],tlo:.024,ciemno:520,akompI:'gitara',brzdek:1,akomp:[[0,-1,.085],[1,9,.034],[2,9,.03],[2.5,9,.022]],melI:'gitara',okt:69,skala:FRYG,motywy:[[[0,1],[1,.5],[1.5,1.5]],[[0,.5],[.5,.5],[1,2]],[[1,.5],[1.5,.5],[2,1]]],kontury:[[2,1,0],[0,1,0],[3,2,1]],glos:.05,ozdoby:['mordent','tryl','przednutka'],czesto:.5,szmer:[[2.5,.009,2400],[2.75,.007,2400]],rubato:.08,fala:.35},
  sznurki:{bpm:72,miary:3,naAkord:1,akordy:[['C','G','Am','F'],['F','C','Dm','G']],tlo:.028,ciemno:650,akompI:'harfa',akomp:[[0,-1,.06],[.5,1,.026],[1,2,.03],[1.5,3,.034],[2,2,.028],[2.5,1,.024]],melI:'flet',okt:72,skala:DUR,motywy:[[[0,2],[2,1]],[[0,1],[1,2]]],kontury:[[0,1],[2,1],[1,2]],glos:.03,ozdoby:['obiegnik'],czesto:.25,rubato:.06,fala:.25},
  kopalnia:{bpm:68,miary:4,naAkord:2,akordy:[['Am','Dm','F','E'],['Dm','Am','F','Am']],tlo:.034,ciemno:900,akompI:'marimba',akomp:[[0,-1,.06],[1.5,2,.03],[2.5,1,.034]],melI:'dzwonek',okt:72,skala:MOL,rzadko:.4,glos:.034,ozdoby:['przednutka'],czesto:.25,szmer:[[3.5,.007,5200]],rubato:.04,fala:.25},
};

/* ---------- takt ---------- */
const doOktawy=(pc,od)=>{let m=od+((pc-od)%12+12)%12;return m};
function takt(c,w,t,n,nazwa='swiat',nap=0){
  const s=STYLE[nazwa],zw=s.akordy[Math.floor(n/(s.naAkord*4))%s.akordy.length],pcs=AK[zw[Math.floor(n/s.naAkord)%4]];
  // agogika: fraza ma 4 takty, na jej końcu lekkie zwolnienie; w wyścigu z czasem tempo rośnie
  const wFr=n%4,b=60/(s.bpm*(1+(s.ped||0)*nap)*(wFr===3?1-s.rubato:1));
  const dyn=(1+s.fala*Math.sin((n%8+.5)/8*Math.PI*2-.6))*(1+.18*nap),hum=()=>(R()-.5)*.012;
  const bas=doOktawy(pcs[0],nazwa==='noc'?33:40),gl=[bas+12];for(const pc of [...pcs.slice(1),pcs[0]])gl.push(doOktawy(pc,gl[gl.length-1]+1));
  if(n%s.naAkord===0)[bas,...gl.slice(1,4)].forEach((m,i)=>pad(c,w,t,m,s.tlo*(i?.7:1),b*s.miary*s.naAkord,s.ciemno));
  for(const [kiedy,co,g] of s.akomp){
    if(kiedy&&R()<.08)continue;const T=t+kiedy*b+Math.abs(hum());
    if(co===9)gl.slice(0,4).forEach((m,i)=>INSTR.gitara(c,w,T+i*.022,m,g*dyn)); // brzdąknięcie
    else INSTR[s.akompI](c,w,T,co<0?bas:gl[Math.min(co,gl.length-1)],g*dyn);
  }
  for(const [kiedy,g,f] of s.szmer||[])perkusja(c,w,t+kiedy*b,g*dyn,f);
  const gam=[];for(let m=s.okt-5;m<s.okt+17;m++)if(s.skala.includes(m%12)&&!pcs.slice(0,3).some(p=>[1,11].includes(((m-p)%12+12)%12)))gam.push(m);
  const graj=(T,m,g,d)=>INSTR[s.melI](c,w,T,m,g*dyn,d);
  if(s.rzadko)for(let k=0;k<s.miary;k++){if(R()<s.rzadko){const T=t+(k+(R()<.5?0:.5))*b,m=los(gam);if(s.ozdoby.length&&R()<s.czesto)graj(T-.09,gam[Math.max(0,gam.indexOf(m)-1)],s.glos*.5,.2);graj(Math.max(t,T),m,s.glos,b*1.4)}}
  else if(wFr!==3||R()<.4){ // motyw: takt 1 i 2 frazy ten sam pomysł, potem odpowiedź, na końcu oddech
    const x=Math.floor(n/4)*7+(wFr===2?1:0),ryt=s.motywy[x%s.motywy.length],kon=s.kontury[(x>>1)%s.kontury.length];
    let st=gam.findIndex(m=>m>=s.okt&&pcs.includes(m%12));if(st<0)st=2;
    ryt.forEach(([kiedy,dl],i)=>{
      const j=Math.max(0,Math.min(gam.length-1,st+kon[i%kon.length]+(wFr===1?1:0))),m=gam[j],T=t+kiedy*b+Math.abs(hum()),gora=gam[Math.min(gam.length-1,j+1)],dol=gam[Math.max(0,j-1)],g=s.glos*(i?1:1.15);
      const oz=i===ryt.length-1&&R()<s.czesto?los(s.ozdoby):'',k=.075;
      if(oz==='mordent'){graj(T,m,g*.8,.1);graj(T+k,gora,g*.65,.1);graj(T+2*k,m,g,dl*b)}
      else if(oz==='obiegnik'){[gora,m,dol].forEach((q,z)=>graj(T+z*k,q,g*.7,.1));graj(T+3*k,m,g,dl*b)}
      else if(oz==='tryl'){for(let z=0;z<5;z++)graj(T+z*k*.9,z%2?gora:m,g*(.5+z*.06),.1);graj(T+5*k*.9,m,g,dl*b)}
      else if(oz==='przednutka'){graj(T,dol,g*.55,.1);graj(T+.07,m,g,dl*b)}
      else graj(T,m,g,dl*b);
    });
  }
  return b*s.miary;
}

/* ---------- odtwarzanie: przy zmianie stylu stary cichnie, nowy wchodzi ---------- */
let wl=trwale('muzyka')!==false,teraz=null; // teraz: {styl,wyj,nast,nr}
/* głośność stylów wyrównana: niskie i rzadkie brzmienia potrzebują więcej, żeby było je słychać z telefonu */
const GLOSNOSC={przystan:1.5,swiat:1.75,noc:1.85,nauka:1.95,memory:1.9,bieg:2.4,quiz:2.1,mowa:2.1,karty:1.75,sznurki:2,kopalnia:1.9};
function tor(c){ // lekkie echo
  const g=c.createGain(),d=c.createDelay(1),s=c.createGain(),e=c.createGain();d.delayTime.value=.34;s.gain.value=.26;e.gain.value=.24;
  g.connect(c.destination);g.connect(d);d.connect(s).connect(d);d.connect(e).connect(c.destination);g.koniec=()=>{for(const x of [g,d,s,e])x.disconnect()};return g;
}
function ucisz(c,sek){const w=teraz.wyj,t=c.currentTime;teraz=null;w.gain.cancelScheduledValues(t);w.gain.setValueAtTime(w.gain.value,t);w.gain.linearRampToValueAtTime(0,t+sek);setTimeout(()=>w.koniec(),sek*1000+1500)}
function krok(){
  const c=window.Glosnia.ctx();if(!c||c.state!=='running')return;
  const s=wl&&!document.hidden&&gram()?styl():null;
  if(teraz&&teraz.styl!==s)ucisz(c,s?1.2:.5);
  if(!s)return;
  if(!teraz){const wyj=tor(c);wyj.gain.setValueAtTime(0,c.currentTime);wyj.gain.linearRampToValueAtTime(GLOSNOSC[s],c.currentTime+2.2);teraz={styl:s,wyj,nast:c.currentTime+.25,nr:0}}
  if(teraz.nast<c.currentTime)teraz.nast=c.currentTime+.05;
  while(teraz.nast<c.currentTime+.9)teraz.nast+=takt(c,teraz.wyj,teraz.nast,teraz.nr++,s,Math.max(0,Math.min(1,napiecie())));
}
document.addEventListener('visibilitychange',krok);setInterval(krok,200);
return {wlaczona:()=>wl,przelacz(){wl=!wl;trwale('muzyka',wl);if(wl)window.Glosnia.obudz();krok();return wl},takt,tor,glosnosc:GLOSNOSC,style:Object.keys(STYLE),gra:()=>teraz&&teraz.styl};
};
