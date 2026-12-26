/* Świece Luz: godziny pracy, ilości i zdania. Świece macza się jak dawniej: knoty na kiju, wosk w kotle, wiele cienkich warstw. */
export const ILE=6,ODSTEP=.070,RANO=9.95,KONIEC=17.2,ZANURZEN=14,NAJWIECEJ=14;
/* kiedy Luz stoi przy kotle z kijem; w przerwach miesza wosk, zapala świece, je, wychodzi */
export const PRACA_LUZ=[[9.95,11.6],[12.0,13.7],[14.3,15.75],[16.1,17.15]];
/* kto pali świece w domu i ile sztuk na wieczór; ile miał ich na początku gry */
export const PALI={duende:.65,luis:.65,mar:.65,ines:.6,paco:.6},NA_START={duende:.35,luis:1.5,ines:2.0,paco:2.7,mar:3.6},KUPUJA=4;
/* co dnia inny kupujący: dz%6 → [kto, godzina]; Marina prosto z kolejki do Loli, żeby nie chodzić dwa razy z portu */
export const KLIENCI_LUZ={0:['mar',12.15],1:['duende',17.8],3:['luis',16.9],4:['ines',17.8],5:['paco',10.4]};
export const DLA_CIEBIE=[['Toma. Arde igual para todos.','Masz. Dla wszystkich pali się tak samo.'],['Toma. No la dejes al viento.','Masz. Nie stawiaj jej na wietrze.'],['Esta me ha salido recta. Es para ti.','Ta wyszła mi prosta. Jest dla ciebie.']],
 BRAK=['No me queda ninguna. Las de hoy todavía están en el palo.','Nie mam już żadnej. Dzisiejsze wiszą jeszcze na kiju.'],
 BEZ_MONET=['Sin moneda no hay vela. Pero la luna es gratis.','Bez monety nie ma świecy. Ale księżyc jest za darmo.'];
export const PYTANIA_V=[
 {id:'jak',es:'¿Cómo haces las velas?',pl:'Jak robisz świece?',odp:['Mojo el hilo en la cera, espero y lo mojo otra vez. La prisa hace velas feas.','Zanurzam nić w wosku, czekam i zanurzam jeszcze raz. Z pośpiechu wychodzą brzydkie świece.']},
 {id:'kto',es:'¿Quién te compra velas?',pl:'Kto kupuje od ciebie świece?',odp:['Quien lee, quien baila y quien madruga.','Ten, kto czyta, ten, kto tańczy, i ten, kto wcześnie wstaje.']}];
export const SLOWA_SWIEC=()=>[['la vela','świeca'],['la mecha','knot'],['la cera','wosk'],['el palo','kij'],['mojar','moczyć, zanurzać'],['secar','suszyć'],['la llama','płomień'],['el candelero','świecznik'],['soplar','dmuchać'],['apagar','gasić'],['el cabo de vela','ogarek świecy'],['madrugar','wcześnie wstawać']];
