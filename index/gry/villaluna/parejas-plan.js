/* Kiedy i gdzie spotykają się Remedios i Pedro, Inés i Paco oraz kto zagląda do domu numer 5 (wiersze do charla.js). Dni liczą się modulo 6, tak jak reszta spotkań.
   Kawa u Pedra jest w dni parzyste, bo w nieparzyste Pedro o 17 idzie na cmentarz. Ślubów nikt tu nie zapowiada. */
import {ROZMOWY} from './charla-dane.js';
import {deszczDnia} from './lluvia.js';
const {sin,cos,PI,atan2,floor}=Math,kat=(a,b)=>atan2(b.x-a.x,b.z-a.z);
/* stolik przed warsztatem Pedra. Remedios siedzi tyłem do morza, Pedro naprzeciwko, przodem do pomostu; krzesło Teresy stoi z boku i jest puste */
export const KAWA={x:23.0,z:24.2,h:16.3,rem:{x:23.0,z:23.42,k:0},pedro:{x:23.0,z:24.98,k:PI},teresa:{x:22.18,z:24.26,k:PI/2}};
/* skraj klifu, z którego Paco i Inés patrzą wieczorem na morze */
export const MIRADOR={x:12,z:-34.4,k:PI};
const siad=(m,bok,s)=>({x:m.x+cos(m.k)*bok,z:m.z-sin(m.k)*bok,k:m.k,siad:{x:m.x,z:m.z,k:m.k,s}});
export const kawaDnia=dz=>dz%2===0;
export const spacerDnia=dz=>((dz%6)+6)%6===2&&!deszczDnia(dz);
export function spotkaniaPar(dz,E,uDrzwi,naLawce){const d=((dz%6)+6)%6,n=floor(dz/2);
  if(kawaDnia(dz))E('pedro+remedios',KAWA.h,{pedro:siad(KAWA.pedro,-.72,.46),remedios:siad(KAWA.rem,-.72,.46)},{od:n*2});
  /* przed cmentarzem Pedro zagląda do numeru 5 */if(d===1)E('cuesta:pedro+remedios',12.7,uDrzwi('remedios','pedro',1.5,-.3),{w:ROZMOWY['cuesta:pedro+remedios'],ile:1});
  /* w dni nieparzyste Marina ma czas, zanim przypłynie barka */if(d===3||d===5)E('mar+remedios',10.7,uDrzwi('remedios','mar',1.5,-.3),{ile:1,od:floor(dz/3)});
  if(d===5)E('trini+remedios',17.1,uDrzwi('remedios','trini',1.35,.3),{ile:1,od:floor(dz/6)});
  if(d===0||d===3)E('ines+remedios',d?13.75:14.55,uDrzwi('remedios','ines',1.5,-.3),{ile:1,od:floor(dz/3)});
  if(d===1||d===2)E('salva+nuria',d===1?17.6:14.75,uDrzwi('nuria','salva',1.6,.35),{ile:1,od:floor(dz/3)});
  /* ławka po zachodzie: Paco zostaje, gdy María już poszła; w dniu 4 Inés schodzi z poczty trochę później */if(d===0||d===4)E('banco:paco+ines',d?20.4:20.25,naLawce(['ines','paco'],.95,8.2),{w:ROZMOWY['banco:paco+ines'],ile:1,od:floor(dz/3)});
  if(spacerDnia(dz)){E('sale:paco+ines',19.85,uDrzwi('paco','ines',1.35,-.3),{w:ROZMOWY['sale:paco+ines'],ile:1,od:floor(dz/6)});
    const c=cos(MIRADOR.k)*.46,s=sin(MIRADOR.k)*.46;E('paseo:paco+ines',20.55,{ines:{x:MIRADOR.x-c,z:MIRADOR.z+s,k:MIRADOR.k+.22,v:1.15},paco:{x:MIRADOR.x+c,z:MIRADOR.z-s,k:MIRADOR.k-.22,v:1.15}},{w:ROZMOWY['paseo:paco+ines'],ile:1,od:floor(dz/6)})}}
