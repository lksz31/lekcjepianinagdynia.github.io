/* Ile sekund trwa godzina gry. Jedna liczba dla całej gry: doba to 24 takie godziny (80 s → 32 minuty, noc od 21 do 5 → blisko 11 minut).
   Kto przelicza godziny na sekundy (rejs barki, lot ptaków, kury, jelenie), bierze ją stąd. */
export const GODZ=80;
/* ile godzin gry idzie się w linii prostej o długości d; z portu i do portu droga wije się po skarpie, więc jest ponad dwa razy dłuższa */
const wPorcie=q=>q.x>40&&q.z<-34;
/* podwórko domu numer 5 leży w połowie uliczki la Cuesta: ze wsi idzie się tam górą dookoła i schodami */const naSkarpie=q=>q.x>68&&q.z<-5&&q.z>=-34;
export const idzie=(q,m,k)=>Math.hypot(q.x-m.x,q.z-m.z)*(wPorcie(q)!==wPorcie(m)?2.05:naSkarpie(q)!==naSkarpie(m)?2.1:k)/(1.45*GODZ);
