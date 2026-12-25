/* Wysokość głosu zmieniona osobno od jego barwy. Dziecko nie jest przyspieszonym dorosłym: ma krótszą krtań i gardło, ale ton rośnie
   u niego bardziej niż barwa. Samo przyspieszenie podnosi jedno i drugie tak samo i robi z głosu piszczącą kreskówkę.
   Tu każdy okres drgań głosu wycina się osobno i układa gęściej: ton idzie w górę, barwa i długość zdania zostają.
   podnies(x, sr, f, zyw): f – ile razy wyżej, zyw – o ile szersze falowanie melodii (1 = bez zmian) */
const {min,max,abs,round,floor,cos,PI,sqrt}=Math;
export function podnies(x,sr,f,zyw=1){
  /* ton co 10 ms, liczony na rzadszym dźwięku */
  const r=max(1,round(sr/9000)),m=floor(x.length/r),y=new Float32Array(m);for(let i=0;i<m;i++){let s=0;for(let k=0;k<r;k++)s+=x[i*r+k];y[i]=s/r}
  const s=sr/r,lo=floor(s/480),hi=floor(s/72),okno=floor(s*.034),krok=s*.01,F=[],cor=new Float32Array(hi+2);
  for(let c=0;c*krok+okno+hi<m;c++){const a=floor(c*krok);let e0=0;for(let i=0;i<okno;i++)e0+=y[a+i]**2;let T=0;if(e0/okno>5e-5){let e=0,b=0;for(let i=0;i<okno;i++)e+=y[a+lo-1+i]**2;for(let k=lo-1;k<=hi;k++){let q=0;for(let i=0;i<okno;i++)q+=y[a+i]*y[a+k+i];cor[k]=q/sqrt(e0*e+1e-12);if(k>=lo&&cor[k]>b)b=cor[k];e+=y[a+k+okno]**2-y[a+k]**2}
      if(b>.55)for(let k=lo;k<hi;k++)if(cor[k]>.87*b&&cor[k]>=cor[k-1]&&cor[k]>=cor[k+1]){const d=cor[k-1]-2*cor[k]+cor[k+1];T=k+(d?.5*(cor[k-1]-cor[k+1])/d:0);break}}F.push(T*r)}
  /* pojedyncze pomyłki o oktawę wygładza środkowa z pięciu */
  const G=F.map((t,i)=>{if(!t)return 0;const l=[];for(let k=-2;k<=2;k++)if(F[i+k])l.push(F[i+k]);if(l.length<3)return 0;return l.sort((a,b)=>a-b)[l.length>>1]}),dz=G.filter(Boolean).sort((a,b)=>a-b);if(dz.length<6)return x;const sr0=dz[dz.length>>1],
    okres=p=>{const c=p/(sr*.01)-1.7,i=max(0,min(G.length-1,round(c)));return G[i]};
  /* znaczniki: w dźwięcznej części szczyt każdego okresu, w reszcie co 6 ms */
  const Z=[];let p=0;const spok=round(sr*.006);let zn=0;while(p<x.length){const T=okres(p);if(!T){Z.push([p,spok,0]);p+=spok;zn=0;continue}
    let a=p,b=min(x.length-1,p+round(T));if(zn){a=max(0,p-round(T*.18));b=min(x.length-1,p+round(T*.18))}else for(let i=p,v=0;i<b;i++){const q=abs(x[i]);if(q>v){v=q;zn=x[i]<0?-1:1}}let w=p,v=-1e9;for(let i=a;i<=b;i++){const q=x[i]*zn-(zn&&Z.length?abs(i-p)/T*.05:0);if(q>v){v=q;w=i}}
    if(Z.length&&w<=Z[Z.length-1][0]+T*.4)w=Z[Z.length-1][0]+round(T);Z.push([w,round(T),1]);p=w+round(T)}
  /* układanie na nowo: gęściej tam, gdzie głos drży, po staremu na szumie i ciszy */
  const o=new Float32Array(x.length),W=new Float32Array(x.length);let t=Z[0][0],j=0;while(t<x.length){while(j+1<Z.length&&abs(Z[j+1][0]-t)<=abs(Z[j][0]-t))j++;const [c,T,g]=Z[j],n=T,wsp=g?f*(sr0/T)**(zyw-1):1,d=max(8,T/wsp),h=g?min(n,round(d*1.25)):n,q=round(t);
    for(let i=-h;i<=h;i++){const a=c+i,b=q+i;if(a<0||b<0||a>=x.length||b>=x.length)continue;const k=.5+.5*cos(PI*i/h);o[b]+=x[a]*k;W[b]+=k}t+=d}
  for(let i=0;i<o.length;i++)o[i]/=max(.35,W[i]);return o}
