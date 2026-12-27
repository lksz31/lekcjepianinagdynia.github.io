/* Dwie szkolne tablice jako płótna: kreda na łupku. Lewa: czasownik i jego formy, prawa: czas na osi dnia i zdania albo rysunki.
   Wszystko maluje się od nowa z jednego opisu (stan() z escuela-plan.js), więc nie ma czego gubić ani zsynchronizować. Płótno odświeża się
   tylko wtedy, gdy coś na nim powstaje albo się osypuje. */
import {kawalki,gole,OSOBY,poPolsku,szukane} from './escuela-plan.js';
export const PW=1040,PH=736,SZ=1.50,WY=SZ*PH/PW;
const REKA='Caveat,"Segoe Print","Bradley Hand",cursive',KOL={b:'#fbf8ee',c:'#ffa585',z:'#b2e29f'},BLADY='rgba(242,238,226,.84)',{min,max,sin,cos,PI,floor}=Math;
const plotno=(a,b)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return c},los=(a,b=0)=>{const x=sin(a*127.1+b*311.7)*43758.5453;return x-floor(x)};
/* łupek: ciemna zieleń, ślady po gąbce, resztki kredowego pyłu na dole */
function lupek(nr){const c=plotno(PW,PH),q=c.getContext('2d');q.fillStyle='#31503c';q.fillRect(0,0,PW,PH);
  for(let i=0;i<46;i++){const x=los(i,nr)*PW,y=los(i,nr+9)*PH,a=160+los(i,nr+3)*420,b=26+los(i,nr+5)*60;q.save();q.translate(x,y);q.rotate((los(i,nr+7)-.5)*.9);const g=q.createLinearGradient(-a/2,0,a/2,0),v=.018+los(i,nr+1)*.030;g.addColorStop(0,'rgba(226,232,220,0)');g.addColorStop(.5,`rgba(226,232,220,${v})`);g.addColorStop(1,'rgba(226,232,220,0)');q.fillStyle=g;q.fillRect(-a/2,-b/2,a,b);q.restore()}
  const g=q.createLinearGradient(0,PH-70,0,PH);g.addColorStop(0,'rgba(232,232,222,0)');g.addColorStop(1,'rgba(232,232,222,.13)');q.fillStyle=g;q.fillRect(0,PH-70,PW,70);
  for(let i=0;i<900;i++){q.fillStyle=los(i,nr+21)<.5?'rgba(16,30,25,.20)':'rgba(230,234,222,.07)';q.fillRect(los(i,nr+22)*PW,los(i,nr+23)*PH,1.6,1.6)}return c}
/* ziarno: kreda nie dochodzi do dna rowków */
function ziarno(){const c=plotno(256,256),q=c.getContext('2d'),d=q.createImageData(256,256);for(let i=0;i<65536;i++){const v=los(i,3);d.data[i*4+3]=v<.16?150*los(i,4):v<.42?46*los(i,5):0}q.putImageData(d,0,0);return c}
/* ---------- rozmieszczenie: co gdzie stoi ---------- */
const mierz=plotno(4,4).getContext('2d'),szer=(t,px)=>{mierz.font=`700 ${px}px ${REKA}`;return mierz.measureText(t).width},zmiesc=(t,px,m)=>{while(px>34&&szer(t,px)>m)px-=2;return px};
/* napis: {t:[[kolor,litery]…], x (środek), y, px} */
const napis=(s,x,y,px,m,o={})=>{const t=Array.isArray(s)?s:kawalki(s),g=t.map(q=>q[1]).join('');px=zmiesc(g,px,m);const w=szer(g,px);return{t,g,x:o.lewo?x:x-w/2,y,px,w,...o}};
const SLOWA=/[\p{L}\d]+/gu;
/* każde zadanie jako lista kresek: napisy i linie, każda ma swój udział w czasie pisania */
function uklad(it){const u={},A=it.a,B=it.b,cz=B.cz;
  u.T=[napis(A.v,PW/2,70,96,PW-160,{es:gole(A.v),pl:poPolsku.tyt(A),razem:1})];u.T.push({kreska:[u.T[0].x-14,122,u.T[0].x+u.T[0].w+14,118],k:'c'});
  const kol=[268,776],wie=[236,412,588];
  if(A.r){u.p=(A.os||OSOBY).map((o,i)=>napis([['p',o]],kol[i/3|0],wie[i%3]-60,58,440,{es:o,pl:A.ospl?A.ospl[i]:poPolsku.osoba(i),razem:1}));u.p.push({kreska:[522,168,519,664],k:'p'});A.r.forEach((s,i)=>{u['a'+i]=[napis(s,kol[i/3|0],wie[i%3]+18,116,474,{es:gole(s),pl:poPolsku.naTab(it,i),razem:1})]})}
  else if(A.c){u.p=[];/* dwa przysłówki na zmianę: jeden po lewej, drugi po prawej */const na2=A.c.length%2===0,wys=A.c.length===4?[290,520]:wie;A.c.forEach(([k,s,pl,kpl],i)=>{const x=kol[na2?i%2:i/3|0],y=wys[na2?i>>1:i%3];u['a'+i]=[napis([['p',k]],x,y-60,58,440,{es:k,pl:kpl||poPolsku.kiedy(k),razem:1}),napis(s,x,y+18,112,474,{es:gole(s),pl:pl||poPolsku.para(k,s),razem:1})]})}
  else{/* kolumna ma jedną wielkość pisma */const px=[0,1].map(k=>min(100,...A.n.map(q=>zmiesc(gole(q[k]),100,k?450:430))));A.n.forEach(([a,b,pa,pb],i)=>{const y=232+i*176,o=(t,pl)=>pl?{es:gole(t),pl,razem:1,obcy:/\(po /.test(pl)}:{};u['a'+i]=[napis(a,250,y,px[0],430,o(a,pa)),{kreska:[490,y+6,556,y+6],k:'p',grot:1},napis(b,802,y,px[1],450,o(b,pb))]})}
  if(B.zd){/* zdania o czasie mają nad sobą oś dnia, inne stoją same */const wy=B.os?[430,596]:B.zd.length>2?[236,412,588]:[290,500];u.c=[napis([['p',cz]],PW/2,62,66,PW-120,{es:cz,pl:B.czpl||poPolsku.czas(cz),razem:1}),...(B.os?os(B.os):[])];B.zd.forEach((z,i)=>{u['b'+i]=[napis(z,PW/2,wy[i],104,PW-70,{zd:1})]})}
  else{u.c=[napis([['p',cz]],PW/2,42,50,PW-120,{es:cz,pl:poPolsku.czas(cz),razem:1})];B.rys.forEach(([r,s],i)=>{const x=i%2?784:256;u['r'+i]=[{rys:r,x:x-250,y:88,w:500,h:442},napis(s,x,620,96,490)]})}
  return u}
/* oś dnia: wczoraj, dziś, jutro i znak czasu, o którym mowa */
function os(o){const y=218,X={ayer:290,hoy:560,'mañana':830},l=[{kreska:[90,y,960,y-3],k:'p',grot:1}],co=o.split(' ');for(const k in X){l.push({kreska:[X[k],y-13,X[k]+1,y+13],k:'p'});l.push(napis([[co.includes(k)?'b':'p',k]],X[k],y+52,54,230,{es:k,pl:poPolsku.kiedy(k),razem:1}))}
  for(const k of co){if(k==='hoy')l.push({kolo:[X.hoy,y-46,15],k:'c',pel:1});if(k==='ayer')l.push({kolo:[X.ayer,y-46,15],k:'c',pel:1});if(k==='antes')for(let i=0;i<4;i++)l.push({kolo:[112+i*42,y-46+(i%2)*5,9],k:'z',pel:1});if(k==='mañana')l.push({kolo:[X['mañana'],y-46,16],k:'c'});if(k==='ya')l.push({luk:[X.hoy-150,y-34,X.hoy-12,y-34,-52],k:'z'},{kolo:[X.hoy-150,y-34,7],k:'z',pel:1})}return l}
const waga=q=>q.t?q.g.length*(q.t[0][0]==='p'?.7:1)+1:q.rys?26:q.kolo?1.6:q.luk?3:3;
export function stworzTablice(M=1){let kr=null;const OBR={},lup=[lupek(1),lupek(2)],zi=ziarno(),W=plotno(PW,PH),D=[0,1].map(()=>plotno(PW*M|0,PH*M|0)),pam=new Map(),uk=it=>{if(!pam.has(it))pam.set(it,uklad(it));return pam.get(it)};
  const obraz=n=>{let o=OBR[n];if(!o){o=OBR[n]={i:new Image()};o.i.onload=()=>{o.ok=1};o.i.src=new URL(`./escuela/${n}.webp`,import.meta.url).href}return o};
  /* jedna kreska z postępem p; zwraca, gdzie jest teraz kreda */
  function rysuj(q,p,jas){kr.globalAlpha=jas;if(q.t){kr.textAlign='left';kr.textBaseline='middle';kr.font=`700 ${q.px}px ${REKA}`;if(p<1){kr.save();kr.beginPath();kr.rect(q.x-20,q.y-q.px,q.w*p+20+q.px*.10,q.px*2);kr.clip()}let x=q.x;for(const [k,t] of q.t){kr.fillStyle=k==='p'?BLADY:KOL[k];kr.fillText(t,x,q.y);x+=kr.measureText(t).width}if(p<1)kr.restore();return[q.x+q.w*p,q.y+sin(p*q.g.length*5)*q.px*.20+q.px*.06]}
    kr.strokeStyle=kr.fillStyle=q.k==='p'?BLADY:KOL[q.k];kr.lineCap='round';kr.lineWidth=6;
    if(q.kreska){const [a,b,c,d]=q.kreska,x=a+(c-a)*p,y=b+(d-b)*p;kr.beginPath();kr.moveTo(a,b);kr.quadraticCurveTo((a+x)/2,(b+y)/2+3,x,y);kr.stroke();if(q.grot&&p>=1){kr.beginPath();kr.moveTo(c-20,d-13);kr.lineTo(c,d);kr.lineTo(c-20,d+13);kr.stroke()}return[x,y]}
    if(q.kolo){const [x,y,r]=q.kolo;kr.beginPath();kr.arc(x,y,r,-1.6,-1.6+PI*2.05*p);q.pel&&p>=1?kr.fill():kr.stroke();return[x+r*cos(-1.6+6.4*p),y+r*sin(-1.6+6.4*p)]}
    if(q.luk){const [a,b,c,d,h]=q.luk;kr.beginPath();let x=a,y=b;kr.moveTo(a,b);for(let i=1;i<=14*p;i++){const t=i/14;x=a+(c-a)*t;y=b+(d-b)*t+h*4*t*(1-t);kr.lineTo(x,y)}kr.stroke();return[x,y]}
    /* rysunek powstaje pod kredą prowadzoną skosami od lewej do prawej */
    const o=obraz(q.rys);if(p>=1){if(o.ok)kr.drawImage(o.i,q.x,q.y,q.w,q.h);return[q.x+q.w,q.y+q.h*.7]}
    const n=9,kon=p*n,pas=q.w/n;let ex=q.x,ey=q.y;kr.save();kr.beginPath();for(let i=0;i<kon;i++){const f=min(1,kon-i),w=i%2,x=q.x+i*pas,g=q.y+(w?q.h*(1-f):0),h=q.h*f;kr.rect(x-1,g,pas+2,h);ex=x+pas*.5;ey=w?g:g+h}kr.clip();if(o.ok)kr.drawImage(o.i,q.x,q.y,q.w,q.h);kr.restore();return[ex,ey]}
  kr=W.getContext('2d');
  /* gdzie jest kreda, gdy ktoś pisze zadanie z: to samo co w maluj(), tylko bez malowania */
  function pioro(it,z){const l=uk(it)[z.co+('abr'.includes(z.co)?z.i:'')]||[];if(z.co==='w')return[PW*(z.p||0),320+sin((z.p||0)*22)*190];if(!l.length)return null;const W_=l.reduce((s,q)=>s+waga(q),0);let g=(z.p||0)*W_,e=null;const st=kr;kr=mierz;for(const q of l){const w=waga(q),p=min(1,max(.001,g/w));e=rysuj(q,p,0);if(p<1)break;g-=w;if(g<=0)break}kr=st;return e}
  /* zdanie osoby z krzesła na prawej tablicy: duże, na środku, a pod rysunkami w wierszu podpisu */
  const zdPam=new Map(),zdanie=(zd,rys)=>{const k=zd+(rys?1:0);if(!zdPam.has(k)){if(zdPam.size>12)zdPam.clear();zdPam.set(k,napis([['b',zd]],PW/2,rys?620:PH/2,rys?92:108,PW-90,{zd:1}))}return zdPam.get(k)};
  /* lewa tablica przy pytaniu: co wraca (1 – wszystko oprócz szukanej formy, 2 – wszystko) */
  const wraca=(it,ile)=>{const u=uk(it),bez=ile===1?szukane(it):[],n=(it.a.r||it.a.c||it.a.n).length,l=[...u.T,...(u.p||[])];for(let i=0;i<n;i++)if(!bez.includes(i))l.push(...u['a'+i]);else if(it.a.c)l.push(u['a'+i][0]);return l};
  /* ziarno kredy i położenie warstwy na łupku; u: jak daleko zaszło osypywanie (przy powrocie liter idzie wstecz) */
  function zloz(q,n,u){kr.globalAlpha=1;kr.globalCompositeOperation='destination-out';kr.fillStyle=kr.createPattern(zi,'repeat');kr.fillRect(0,0,PW,PH);kr.globalCompositeOperation='source-over';
    if(!u)q.drawImage(W,0,0);else if(u<1){/* nikt już nie mówi, więc litery puszczają: pasek po pasku osuwają się w dół */const a=13,b=92;for(let i=0;i*a<PW;i++)for(let j=0;j*b<PH;j++){const d=los(i,j+n*31)*.42+.10*los(floor(i/9),j),t=max(0,u*1.42-d);if(t>=1)continue;q.globalAlpha=1-t*t;q.drawImage(W,i*a,j*b,a,b,i*a+sin(i+j)*t*9,j*b+t*t*PH*.62,a,b)}q.globalAlpha=1}}
  const czysc=()=>{kr.setTransform(1,0,0,1,0,0);kr.globalAlpha=1;kr.globalCompositeOperation='source-over';kr.clearRect(0,0,PW,PH)};
  /* jedna tablica: st – stan z planu, n – która, o.pyt – pytanie do osoby na krześle: {it, lewa: co wraca, w: jak dalece wróciło, zd: jej zdanie, p: ile go napisano, zn: jak dalece znowu spadło} */
  function maluj(n,st,o={}){const c=D[n],q=c.getContext('2d');q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.drawImage(lup[n],0,0,c.width,c.height);q.setTransform(c.width/PW,0,0,c.height/PH,0,0);
    if(st&&!(st.u>=1)){czysc();const u=uk(st.it),starte=st.el.find(z=>z.co==='w'),stoi=st.stoi&&st.u>0;for(const z of st.el){if(z.n!==n||z.co==='w')continue;const l=u[z.co+('abr'.includes(z.co)?z.i:'')]||[];if(z.co==='r'&&z.i<2&&starte){if(starte.p>=1)continue;kr.save();kr.beginPath();kr.rect(PW*starte.p,0,PW,PH);kr.clip();for(const q of l)rysuj(q,1,.9);kr.restore();continue}
        const jas=st.teraz===z?1:.86;if(z.p>=1){for(const q of l)if(q.rys?!stoi:!z.goly)rysuj(q,1,jas);continue}
        const W_=l.reduce((s,q)=>s+waga(q),0);let g=z.p*W_;for(const q of l){const w=waga(q),p=min(1,g/w);if(p<=0)break;rysuj(q,p,1);g-=w}}
      if(o.sciera!=null&&n===1){/* ktoś wyciera gąbką to, co zostało */kr.globalCompositeOperation='destination-out';kr.globalAlpha=.94;for(let i=0;i<7;i++){const f=min(1,max(0,o.sciera*7-i));if(f>0)kr.fillRect(i%2?PW*(1-f):0,i*PH/7-4,PW*f,PH/7+8)}}
      zloz(q,n,st.u)}
    /* rysunki z ostatniego ćwiczenia stoją dalej */
    if(st?.stoi&&st.u>0&&n===1){czysc();const u=uk(st.it);for(const z of st.el)if(z.co==='r'&&(z.i>1||!st.el.some(z=>z.co==='w')))for(const q of u['r'+z.i])if(q.rys)rysuj(q,1,.86);zloz(q,n,0)}
    const y=o.pyt;if(!y||y.zn>=1)return;
    if(!n&&y.lewa&&y.w>0){czysc();for(const q of wraca(y.it,y.lewa))rysuj(q,1,.9);zloz(q,n,max(1-y.w,y.zn))}
    if(n&&y.zd&&y.p>0){czysc();rysuj(zdanie(y.zd,st?.stoi),y.p,1);zloz(q,n,y.zn)}}
  /* gdzie jest kreda, gdy na prawej tablicy powstaje czyjeś zdanie */
  const pioroZd=(y,stoi)=>{const q=zdanie(y.zd,stoi);return[q.x+q.w*y.p,q.y+sin(y.p*q.g.length*5)*q.px*.20+q.px*.06]};
  /* napisy, które w tej chwili da się przeczytać */
  function widoczne(n,{st,pyt:y}){const l=[];if(st&&!st.u){const u=uk(st.it),starte=st.el.some(z=>z.co==='w'&&z.p>0);for(const z of st.el){if(z.n!==n||z.p<1||z.co==='w'||z.goly||z.co==='r'&&z.i<2&&starte)continue;l.push(...u[z.co+('abr'.includes(z.co)?z.i:'')]||[])}}
    if(y&&!y.zn){if(!n&&y.lewa&&y.w>=1)l.push(...wraca(y.it,y.lewa));if(n&&y.zd&&y.p>=1)l.push(zdanie(y.zd,st?.stoi))}return l}
  /* słowo pod wskazanym punktem tablicy: {es, pl?, x, y} */
  function slowo(n,o,px,py){let naj=null,d0=30;for(const q of widoczne(n,o)){if(!q.t||Math.abs(py-q.y)>q.px*.42)continue;
        const cz=[];if(q.razem)cz.push([q.es,q.x,q.x+q.w,q.pl,q.obcy]);else for(const m of q.g.matchAll(SLOWA)){const a=q.x+szer(q.g.slice(0,m.index),q.px);cz.push([m[0],a,a+szer(m[0],q.px)])}
        for(const [es,a,b,pl,obcy] of cz){const d=max(0,a-px,px-b);if(d<d0){d0=d;naj={es,pl,obcy,x:(a+b)/2,y:q.y-q.px*.40}}}}return naj}
  const obrazy=it=>it?.b.rys?.forEach(([r])=>obraz(r));
  return{D,maluj,pioro,pioroZd,slowo,obrazy,gotowe:it=>!it?.b.rys||it.b.rys.every(([r])=>obraz(r).ok),czcionka:()=>document.fonts?.load?.('700 44px Caveat').then(()=>{pam.clear();zdPam.clear()},()=>{})}}
