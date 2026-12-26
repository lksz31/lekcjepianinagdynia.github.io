/* Nagrania gitary, bębenka i klaskania w dzwieki/musica.mp3 ([początek, długość] w sekundach; skąd są: dzwieki/LICENCJA.md) i melodia, którą
   gra się wieczorem na placu. Melodia jest własna: cztery akordy schodzące w dół, jak w wielu piosenkach z południa, na sześć ósemek w takcie. */
export const NAGR={g:[[0.31,2.2],[2.57,2.2],[4.83,2.2],[7.09,2.2],[9.35,2.2],[11.61,2.2],[13.87,2.2],[16.13,1.7],[17.89,1.7],[19.65,1.7],[21.41,1.7],[23.17,1.7]],bajo:[[24.93,0.55],[25.54,0.55]],alto:[[26.15,0.26],[26.47,0.26]],suave:[[26.79,0.22],[27.07,0.22]],palma:[[27.35,0.2],[27.61,0.2],[27.87,0.2],[28.13,0.2]]};
/* wspólne granie na placu: dni, godziny (od: wyjście po instrumenty, gra–do: muzyka, odloz: odkładanie) i kto bierze udział */
export const GRANIE={dzien:dz=>dz%3===0,od:17.62,gra:17.95,do:19.2,odloz:19.5,kto:['luis','duende','ladron','kram','luz','paco']};
export const zajetyGraniem=(id,dz,h0,h1)=>GRANIE.dzien(dz)&&GRANIE.kto.includes(id)&&h0<GRANIE.odloz&&h1>GRANIE.od;
/* wysokości nagranych strun (MIDI), w tej samej kolejności co NAGR.g */
export const STRUNY=[40,43,45,48,52,54,57,60,64,66,69,72];
const AK={Am:[45,52,57,60,64],G:[43,50,55,59,62],F:[41,48,53,57,60],E:[40,47,52,56,59],C:[48,55,60,64,67],Dm:[50,57,62,65,69]};
/* takt: akord, a po nim melodia [ósemka, dźwięk, …] */
const A1=[['Am'],['G'],['F'],['E'],['Am'],['G'],['F'],['E']],
  A2=[['Am',0,69,3,72,5,71],['G',0,71,3,67,5,69],['F',0,69,3,65,5,67],['E',0,68,3,64],['Am',0,69,2,71,3,72,5,71],['G',0,71,3,74,5,72],['F',0,72,2,69,3,65,5,69],['E',0,68,2,71,3,64]],
  B=[['C',0,67,3,64],['G',0,62,2,64,3,67],['F',0,69,2,67,3,65,5,64],['E',0,64,3,68],['Dm',0,69,2,65,3,62],['Am',0,64,3,60],['E',0,59,2,60,3,62,4,59],['Am',0,57,3,69]];
export const OSEMKA=.205,TAKT=OSEMKA*6;
/* całość: lista zdarzeń w czasie; kto: g – gitara, d – bębenek (1 lewa, 2 prawa dłoń), p – klaskanie (0 na raz, 1 między) */
export const UTWOR=(()=>{const l=[];let n=0;const bebny=(t,cicho)=>{for(const [o,s,w,r] of [[0,'bajo',1,2],[2,'suave',.6,1],[3,'alto',.8,2],[4,'suave',.45,1],[5,'alto',.45,1]])l.push({t:t+o*OSEMKA,co:'d',s,w:w*(cicho?.7:1),r})},
    klask=(t,m)=>{for(const o of [0,3])l.push({t:t+o*OSEMKA,co:'p',i:0,w:.8});if(m)for(const o of [2,5])l.push({t:t+o*OSEMKA,co:'p',i:1,w:.6})};
  const graj=(cz,z)=>{for(const [a,...m] of cz){const t=n*TAKT,q=AK[a],mel=new Set();for(let i=0;i<m.length;i+=2){l.push({t:t+m[i]*OSEMKA,co:'g',m:m[i+1],w:.95,a});mel.add(m[i])}
      [0,2,3,4,3,2].forEach((s,i)=>{if(i===0||!mel.has(i)||s<3)l.push({t:t+i*OSEMKA+(i?0:.004),co:'g',m:q[s],w:i?.42:.72,a})});bebny(t,!z);klask(t,z);n++}};
  graj(A1,0);graj(A2,1);graj(B,1);graj(B,1);for(let i=0;i<2;i++){bebny(n*TAKT);klask(n*TAKT,1);n++}return{l:l.sort((a,b)=>a.t-b.t),dl:n*TAKT}})();
