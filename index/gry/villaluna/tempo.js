/* Płynność: gra sama dobiera gęstość obrazu do karty graficznej, w obie strony i bez skakania.
   Dawniej umiała tylko pogarszać obraz (dopiero poniżej 37 klatek na sekundę) i nigdy go nie przywracała, także po jednym gorszym momencie przy wczytywaniu.
   Teraz: – liczy się równy krok, więc pojedyncze zacięcia nie wpływają na ocenę;
          – gdy brakuje do 55 klatek, gęstość spada małymi krokami, ale tylko tyle, ile trudno zauważyć (`mile`); niżej (`dno`) schodzi dopiero poniżej 37 klatek;
          – z całego zejścia zostaje najgęstszy obraz, który był tak samo szybki jak najrzadszy; jeśli zejście nic nie dało, czeka się na procesor, a nie na kartę, i obraz wraca cały;
          – gdy długo jest równo, próbuje gęstszego; nieudana próba odsuwa następną. */
const N=48,KROK=.88,ROWNO=18.6;
export function stworzTempo({wez,ustaw,max,dno,mile,ostatnie,przywroc}){
  const l=new Float32Array(N);let i=0,gora=9e3,dol=6e4,od=0,proba=0,zejscie=null,spokoj=0,stop=0,ciecia=0;const T={sr:0,ile:0};
  const zmien=g=>{if(Math.abs(g-wez())<.004)return;ustaw(g);T.ile++;stop=3};
  /* ms: odstęp między klatkami, t: zegar */
  T.klatka=(ms,t)=>{if(ms>250){i=0;od=t;return}if(stop>0){stop--;return}/* klatka ze zmianą rozmiaru się nie liczy */l[i++]=ms;if(i<N)return;i=0;
    /* średnia bez najdłuższych: 85% najkrótszych klatek */const s=l.slice().sort(),n=N*.85|0;let sr=0;for(let k=0;k<n;k++)sr+=s[k];sr/=n;T.sr=sr;const g=wez();
    if(proba){const z=proba;proba=0;if(sr>ROWNO){gora=Math.min(6e5,gora*2.6);od=t;return zmien(z)}}
    if(zejscie){zejscie.push([g,sr]);if(sr<=ROWNO){zejscie=null;od=t;return}}
    if(sr>ROWNO&&t>spokoj){od=t;const pocz=zejscie?.[0][1]||sr,p=pocz>27?dno:mile;
      if(g>p+.01){zejscie??=[[g,sr]];return zmien(Math.max(p,g*(sr>40?.78:KROK)))}
      if(zejscie){const z=zejscie,b=z.find(q=>q[1]<=sr*1.05);zejscie=null;if(sr>pocz*.93){spokoj=t+dol;dol=Math.min(6e5,dol*3);return zmien(z[0][0])}/* karta za słaba nawet na rzadki obraz: jeszcze mniej trawy */if(sr>27)ostatnie(++ciecia);spokoj=t+(sr>27?4e3:6e4);return zmien(b[0])}
      if(sr>27&&g<=dno+.01){spokoj=t+4e3;return ostatnie(++ciecia)}return}
    if(sr>17.6){od=t;return}
    if(!od)od=t;if(t-od<gora)return;od=t;
    if(ciecia){ciecia=0;return przywroc()}
    if(g<max-.01){proba=g;zmien(Math.min(max,g/KROK))}};
  return T}
