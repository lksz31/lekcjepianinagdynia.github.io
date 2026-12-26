/* Kiedy ktoś mówi, a kiedy to tylko szum pokoju. Liczy się różnica ponad tło, a przy cichym głosie także to, czy w dźwięku jest ton:
   samogłoska ma go zawsze, wentylator i szelest prawie nigdy. Dzięki temu ciche mówienie wystarczy, a głośny pokój nie udaje mowy.
   Tu nie ma mikrofonu ani przeglądarki, same liczby, więc da się to sprawdzić na nagraniach (narzedzia/mikrofon.mjs). */
const {min,max,sqrt,log10,tanh,PI,sin,cos}=Math,CIEN=-80;
/* a: próbki z mikrofonu, zmieniane na miejscu */
export function stworzProg(){
  let sr=0,b=null,z=[0,0,0,0],szum,mowi=false,ogon=0,kand=0,klatek=0,poz=[],g=1,sz=-90;const przed=[];
  /* dudnienie biurka, wiatraka i ulicy leży niżej niż głos, więc wypada, zanim cokolwiek policzymy */
  function gora(a){if(!b){const w=2*PI*95/sr,al=sin(w)/1.414,c=cos(w),q=1+al;b=[(1+c)/2/q,-(1+c)/q,(1+c)/2/q,-2*c/q,(1-al)/q]}let [x1,x2,y1,y2]=z;for(let i=0;i<a.length;i++){const x=a[i],y=b[0]*x+b[1]*x1+b[2]*x2-b[3]*y1-b[4]*y2;x2=x1;x1=x;y2=y1;y1=y;a[i]=y}z=[x1,x2,y1,y2]}
  /* ton: jak bardzo dźwięk powtarza się co 2,5–12,5 ms (głos od 80 do 400 Hz); 0 – szum, 1 – czysty ton */
  function ton(a){const k=max(1,sr/8000|0),n=a.length/k|0,d=new Float32Array(n),f=sr/k;for(let i=0;i<n;i++){let s=0;for(let j=0;j<k;j++)s+=a[i*k+j];d[i]=s/k}let naj=0;const od=f/400|0,doo=min(f/80|0,n>>1),m=n-doo;let e0=1e-12;for(let i=0;i<m;i++)e0+=d[i]*d[i];
    for(let l=od;l<=doo;l++){let s=0,e=1e-12;for(let i=0;i<m;i++){s+=d[i]*d[i+l];e+=d[i+l]*d[i+l]}naj=max(naj,s/sqrt(e0*e))}return naj}
  /* wzmocnienie: zwykła mowa ma dojść do ok. −21 dB, ale szum pokoju nie może wyjść ponad −44 dB */
  const cel=t=>10**(min(40,max(0,min(-21-max(sz,min(t??-38,-24)-14),-44-szum)))/20);
  function wzmocnij(a,t){const h=cel(t),n=a.length;for(let i=0;i<n;i++)a[i]=tanh(a[i]*(g+(h-g)*i/n));g=h;return a}
  return{get szum(){return szum},get mowi(){return mowi},get wzmocnienie(){return g},
    zeruj(){mowi=false;ogon=kand=0;przed.length=0;poz=[];sz=-90},/* po zmianie ustawień mikrofonu tło trzeba poznać od nowa */odNowa(){this.zeruj();klatek=0;szum=undefined;b=null},
    /* rozmowa: idzie wszystko, tylko dość głośno. tu: zwykła głośność tej osoby, jeśli gra ją zna */
    rozmowa(a,s,tu){sr!==s&&(sr=s,b=null);gora(a);const db=this.db(a);tlo(db,false);sz=max(db>szum+6?db:-90,sz-.25);return wzmocnij(a,tu)},
    db(a){let s=0;for(let i=0;i<a.length;i++)s+=a[i]*a[i];return 20*log10(sqrt(s/a.length)+1e-6)},
    /* słuchanie w tle: zwraca {db, pocz, ida: kawałki do rozpoznania, kon: głośność całej wypowiedzi} */
    tlem(a,s,tu){sr!==s&&(sr=s,b=null);const dl=a.length/s;gora(a);const db=this.db(a);tlo(db,mowi);const o=db-szum,w={db,ida:[]};
      const t=o>3&&o<14?ton(a):o>=14?1:0;w.ton=t;kand=o>8?2:o>4.5&&t>.45?kand+1:max(0,kand-.5);
      if(!mowi){przed.push(a);if(przed.length>9)przed.shift();if(kand<2)return w;mowi=true;ogon=0;poz=[];sz=db;w.pocz=true;/* początek zdania bywa cichy: idzie też to, co było tuż przed progiem */w.ida=przed.splice(0).map(q=>wzmocnij(q,tu))}
      else{sz=max(sz-.15,db);w.ida=[wzmocnij(a,tu)]}
      poz.push(db);ogon=o<3.5||o<7&&t<.35?ogon+dl:0;
      if(ogon>.8||poz.length*dl>12){const l=poz.slice().sort((x,y)=>y-x),n=max(1,Math.ceil(l.length*.4)),dol=l[l.length*.9|0];w.kon=l.slice(0,n).reduce((x,y)=>x+y,0)/n;/* 12 sekund bez przerwy i prawie równo: to nie mowa, tylko nowy szum */if(ogon<=.8&&l[l.length*.1|0]-dol<9)szum=dol+1;mowi=false;kand=0;sz=-90;poz=[]}
      return w}};
  function tlo(db,m){const d=max(db,CIEN);if(++klatek<=8){szum=szum===undefined?min(d,-45):min(szum,d);return}szum=d<szum?szum+(d-szum)*.3:szum+min(m?.006:.05,(d-szum)*.02)}}
