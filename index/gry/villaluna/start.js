/* Ekran startowy: na płótnie jest szkic placu, a pędzel zamalowuje go od lewej do prawej razem z wczytywaniem gry.
   Gdy obraz jest gotowy, ciapkami farby powstaje tytuł. Po wejściu do gry tytuł się rozpływa, a pędzel odsłania dalszy ciąg.
   Zamalowywanie to sama zmiana położenia warstw, więc idzie płynnie także wtedy, gdy gra właśnie coś liczy. */
(()=>{
const Q=s=>document.querySelector(s),kor=Q('#start'),farba=Q('#start .farba'),obraz=farba.firstElementChild,plotno=Q('#start canvas'),napis=Q('#postep'),od=window.RECZNIE||matchMedia('(prefers-reduced-motion:reduce)').matches;
let cel=null,mam=false,faza='szkic',ciapki=[],petla=0,wys=1,rozplyw=null;
function przesun(v,ms,krzywa){const t=ms&&!od?`transform ${ms}ms ${krzywa||'cubic-bezier(.25,.35,.45,1)'}`:'none',K='(100vw + var(--F))';for(const [e,z] of [[farba,v-1],[obraz,1-v]]){e.style.transition=t;e.style.transform=`translate3d(calc(${K} * ${z.toFixed(4)}),0,0)`}}
const img=farba.querySelector('img'),wczytany=()=>{if(mam)return;mam=true;if(cel)requestAnimationFrame(()=>requestAnimationFrame(()=>przesun(...cel)))};
if(img.complete&&img.naturalWidth)wczytany();else{img.addEventListener('load',wczytany);img.addEventListener('error',wczytany)}
const spij=ms=>new Promise(r=>setTimeout(r,od?0:ms));
/* następna narysowana klatka; w ukrytej karcie przeglądarka klatek nie rysuje, więc jest też zegar */
const klatka=()=>new Promise(r=>{let b=0;const f=()=>{if(!b){b=1;r()}};requestAnimationFrame(()=>requestAnimationFrame(f));setTimeout(f,90)});

/* ---------- tytuł z ciapek ---------- */
const JASNE=['#fffaf0','#fff3cf','#ffe9a8','#ffdc7c','#f8c64f'],CIEMNE=['#10245a','#1a387f','#244f9f','#173070'];
function ulozCiapki(tekst){
  const W=innerWidth,H=innerHeight,pion=W<H,dpr=Math.min(1.75,devicePixelRatio||1);wys=dpr;plotno.width=W*dpr;plotno.height=H*dpr;
  const m=document.createElement('canvas'),g=m.getContext('2d',{willReadFrequently:true}),krój=n=>`700 ${n}px Caveat,"Segoe Print","Bradley Hand",cursive`;g.font=krój(100);
  const sz=g.measureText(tekst).width,fs=Math.min(W*(pion?.84:.56)/sz*100,H*(pion?.30:.33)),sr=pion?H*.205:H*.175,q=Math.min(1,520/(W*.9)),mw=Math.ceil(W*q),mh=Math.ceil(fs*1.5*q);
  m.width=mw;m.height=mh;g.font=krój(fs*q);g.textAlign='center';g.textBaseline='middle';g.lineJoin=g.lineCap='round';g.fillStyle=g.strokeStyle='#fff';g.lineWidth=fs*q*.022;g.fillText(tekst,mw/2,mh/2);g.strokeText(tekst,mw/2,mh/2);
  const d=g.getImageData(0,0,mw,mh).data;let l0=mw,p0=0;for(let i=3,n=0;i<d.length;i+=4,n++)if(d[i]>128){const x=n%mw;if(x<l0)l0=x;if(x>p0)p0=x}/* pismo jest pochyłe, więc środek liczymy z tego, co naprawdę widać */const dx=(mw-(l0+p0))/2/q,sze=(p0-l0)/q;
  const A=(x,y)=>x<0||y<0||x>=mw||y>=mh?0:d[(y*mw+x)*4+3]/255;
  /* kierunek pociągnięcia: wzdłuż litery, czyli w poprzek najsilniejszej zmiany jasności w okolicy */
  const R=Math.max(3,Math.round(fs*q*.05)),kat=(x,y)=>{x=Math.round(x);y=Math.round(y);let a=0,b=0,c=0;for(let j=-R;j<=R;j+=2)for(let i=-R;i<=R;i+=2){const u=A(x+i+1,y+j)-A(x+i-1,y+j),v=A(x+i,y+j+1)-A(x+i,y+j-1);a+=u*u;b+=v*v;c+=u*v}return .5*Math.atan2(2*c,a-b)+Math.PI/2};
  let z=7;const los=()=>(z=(z*16807)%2147483647)/2147483647,wyj=[],lewo=(W-sze)/2,siatka=(krok,f)=>{for(let y=0;y<mh;y+=krok*q)for(let x=0;x<mw;x+=krok*q){const i=Math.round(x+(los()-.5)*krok*q),j=Math.round(y+(los()-.5)*krok*q);if(A(i,j)>.5)f(i,j)}};
  const dod=(i,j,dl,gr,kol,przed)=>{const x=i/q+dx,y=j/q-mh/q/2+sr,u=Math.max(0,Math.min(1,(x-lewo)/sze));wyj.push({x,y,k:kat(i,j)+(los()-.5)*.5,a:dl*(.75+los()*.5),b:gr*(.75+los()*.5),kol,t:Math.max(0,u*1750+los()*150-przed),u,r:los()})};
  siatka(fs*.036,(i,j)=>dod(i+fs*q*.010,j+fs*q*.020,fs*.062,fs*.046,CIEMNE[los()*4|0],150));
  siatka(fs*.023,(i,j)=>dod(i,j,fs*.040,fs*.016,JASNE[Math.min(4,Math.max(0,Math.round((j/mh-.28)*5+(los()-.5)*2.6)))],0));
  return Object.assign(wyj,{fs})
}
const gl=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
/* t: czas od początku malowania; r: czas od początku rozpływania */
function rysujTytul(t,r){
  const g=plotno.getContext('2d'),fs=ciapki.fs;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,plotno.width,plotno.height);let zyje=false;
  for(const c of ciapki){const w=(t-c.t)/170;if(w<1)zyje=true;if(w<=0)continue;let s=w>=1?1:.35+.65*gl(w)+.18*Math.sin(Math.PI*Math.min(1,w)),x=c.x,y=c.y,k=c.k,a=c.a*s,b=c.b*s,al=1;
    if(r>=0){const e=Math.min(1,Math.max(0,(r-c.u*420-c.r*260)/900));if(e>=1)continue;zyje=true;const p=Math.sin(c.y*.011+1.2)*1.1+Math.cos(c.x*.007)*1.3-.35,d=e*e*fs*(.35+c.r*.75);x+=Math.cos(p)*d;y+=Math.sin(p)*d*.8+e*e*fs*.10;k+=(p-k)*e*.7;a*=1+1.5*e;b*=1-.45*e;al=1-Math.pow(e,1.6)}
    g.globalAlpha=al;const C=Math.cos(k)*wys,S=Math.sin(k)*wys;g.setTransform(C*a,S*a,-S*b,C*b,x*wys,y*wys);g.fillStyle=c.kol;g.beginPath();g.arc(0,0,1,0,6.2832);g.fill()}
  g.globalAlpha=1;return zyje
}
async function maluj(tekst){
  try{await Promise.race([document.fonts.load('700 200px Caveat',tekst),spij(1500)])}catch{}
  if(faza!=='obraz')return;faza='tytul';ciapki=ulozCiapki(tekst);if(od){rysujTytul(1e6,-1);return}
  await new Promise(koniec=>{const t0=performance.now();const f=t=>{if(faza!=='tytul')return koniec();if(rysujTytul(t-t0,-1))petla=requestAnimationFrame(f);else koniec()};petla=requestAnimationFrame(f)})
}
addEventListener('resize',()=>{if(faza==='tytul'&&ciapki.length&&!od){ciapki=ulozCiapki('Villaluna');rysujTytul(1e6,-1)}});

window.START={klatka,
  /* v: jaka część obrazu ma być zamalowana za ms milisekund */
  do(v,ms,t){if(t!==undefined&&napis)napis.textContent=t;if(faza!=='szkic')return;cel=[v,ms];if(mam)przesun(v,ms)},
  /* domalowuje resztę */
  async pelny(){if(!mam)await Promise.race([new Promise(r=>img.addEventListener('load',r)),spij(2500)]);await klatka();if(faza!=='szkic')return;przesun(1,900,'cubic-bezier(.3,.2,.3,1)');await spij(940);if(faza!=='szkic')return;faza='obraz';kor.classList.add('caly');if(napis)napis.textContent=''},
  tytul:maluj,
  /* gra jest cała za obrazem, więc nie trzeba jej rysować */
  kryje:()=>faza==='obraz'||faza==='tytul',jest:()=>faza!=='nic',faza:()=>faza,
  /* tytuł się rozpływa, obraz zostaje */
  async tytulZnika(){if(faza!=='tytul')return;if(!od){await spij(1300);if(faza!=='tytul')return;const t0=performance.now();await new Promise(k=>{const f=t=>{if(faza!=='tytul')return k();if(rysujTytul(1e6,Math.max(0,t-t0)))requestAnimationFrame(f);else k()};requestAnimationFrame(f)})}if(faza==='tytul'){ciapki=[];plotno.getContext('2d').clearRect(0,0,plotno.width,plotno.height)}},
  /* po kliknięciu: obraz zostaje, a widok powoli idzie w jego głąb, dopóki gra się nie rozrusza */
  czekaj(t){if(!this.kryje())return;if(napis&&t)napis.textContent=t;document.body.classList.add('czeka');if(!od){kor.style.transformOrigin='47% 60%';kor.style.transition='transform 9s cubic-bezier(.2,.45,.4,1)';kor.style.transform='scale(1.07)'}},
  precz(){document.body.classList.remove('czeka');/* karteczka leży poza obrazem startowym, więc sama by nie zniknęła (przy wyłączonych animacjach stała przez cały film) */if(napis)napis.textContent='';faza='nic';cancelAnimationFrame(petla);kor.hidden=true},
  /* tytuł się rozpływa, a potem pędzel odsłania to, co jest pod spodem */
  rozplyn(){if(rozplyw)return rozplyw;if(faza==='nic'||od){this.precz();return rozplyw=Promise.resolve()}
    document.body.classList.remove('czeka');if(napis)napis.textContent='';kor.classList.add('caly','znika');faza='znika';cancelAnimationFrame(petla);const t0=performance.now(),f=t=>{if(faza==='znika'&&rysujTytul(1e6,Math.max(0,t-t0)))requestAnimationFrame(f)};if(ciapki.length)requestAnimationFrame(f);
    return rozplyw=(async()=>{await spij(ciapki.length?950:0);przesun(1,0);farba.getBoundingClientRect();przesun(2,1500,'cubic-bezier(.45,.05,.55,1)');await spij(1050);setTimeout(()=>this.precz(),600)})()}};
if(od)przesun(1,0);else{przesun(0,0);START.do(.10,5000)}
})();
