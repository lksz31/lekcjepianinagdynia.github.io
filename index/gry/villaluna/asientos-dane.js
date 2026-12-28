/* Co mówią mieszkańcy, gdy siedzi się obok nich, gdy pęka krzesło, gdy Pedro je naprawia i gdy ktoś wychodzi z wychodka z brudnymi łapami. */
/* kto i kiedy odpoczywa na ławce na placu: [godzina, kto]; co dzień inni (patrz dzis() w asientos.js) */
export const ODPOCZYNEK=[['ines',10.2],['luis',10.7],['carmen',11.3],['maria',11.9],['pedro',12.3],['luz',13.72],['duende',16.4],['kram',16.9],['paco',16.5],['maria',17.3],['ines',18.1],['nuria',16.1]];
export const CERCA={
 maria:['Aquí se está bien. Hay sombra y nadie tiene prisa.','Dobrze się tu siedzi. Jest cień i nikomu się nie spieszy.'],
 ines:['Cinco minutos. Solo cinco. Las cartas esperan.','Pięć minut. Tylko pięć. Listy czekają.'],
 luis:['Escucha la fuente. Dice siempre lo mismo y nunca cansa.','Posłuchaj fontanny. Mówi wciąż to samo i nigdy nie nudzi.'],
 carmen:['Siéntate, siéntate. Mis pies también necesitan un descanso.','Siadaj, siadaj. Moje stopy też potrzebują odpoczynku.'],
 pedro:['Este banco lo hice yo. Mira: no se mueve.','Tę ławkę zrobiłem ja. Popatrz: ani drgnie.'],
 luz:['El que se sienta ve más que el que corre.','Kto siedzi, widzi więcej niż ten, kto biega.'],
 duende:['¡Este banco es mi barco! Cuidado, no te mojes.','Ta ławka to mój statek! Uważaj, żeby się nie zmoczyć.'],
 kram:['Ay, qué gusto sentarse. Llevo de pie desde las siete.','Ach, jak miło usiąść. Stoję od siódmej.'],
 paco:['Un ratito aquí y luego, otra vez al horno.','Chwilka tutaj, a potem znów do pieca.']};
export const HAY_SITIO=['Siéntate aquí. Hay sitio para dos.','Siadaj tu. Jest miejsce dla dwojga.'];
/* pod kimś pękła noga */
export const PEKLO={ja:['¡Ay! La pata de la silla…','Au! Noga krzesła…'],
 rosa:['¡Cuidado, cielo! Esa silla es más vieja que yo. Llévasela a Pedro, él la arregla.','Uważaj, skarbie! To krzesło jest starsze ode mnie. Zanieś je Pedrowi, on je naprawi.'],
 dom:['¡Ay! ¿Te has hecho daño? Tranquilidad, Pedro la arregla en un rato.','Ojej! Nic ci nie jest? Spokojnie, Pedro zaraz to naprawi.']};
/* zepsute krzesło stoi przed drzwiami właściciela */
export const STOI={prosi:['Se ha roto una pata. Es para Pedro.','Złamała się noga. To dla Pedra.'],sam:['No, gracias. Ya la llevo yo.','Nie, dziękuję. Zaniosę je bez ciebie.']};
export const PEDRO={
 bierze:['A ver… Una pata rota. En un rato está lista.','Zobaczmy… Złamana noga. Za chwilę będzie gotowe.'],
 jeszcze:['Todavía no. La cola tiene que secarse.','Jeszcze nie. Klej musi wyschnąć.'],
 cena:n=>[`Sí, mira: pata nueva. Son ${n} monedas.`,`Tak, popatrz: nowa noga. To będzie ${n} monet.`],
 dzieki:['Gracias. Y ahora, a sentarse sin miedo.','Dziękuję. A teraz można siadać bez strachu.'],
 wezel:['No pasa nada. Hago un nudo en la cuerda y así no se me olvida.','Nic nie szkodzi. Zawiążę supeł na sznurku i wtedy nie zapomnę.'],
 nie:['Entonces la silla espera aquí. Yo también tengo que comer.','W takim razie krzesło tu poczeka. Ja też muszę jeść.'],
 wezelByl:['Mira la cuerda: el nudo sigue ahí.','Popatrz na sznurek: supeł wciąż tam jest.'],
 rozwiazuje:['Deshago el nudo. Ya está, no me debes nada.','Rozwiązuję supeł. Gotowe, jesteśmy kwita.'],
 malo:['No te llega. Vuelve cuando tengas más.','Nie wystarczy ci. Wróć, gdy będziesz mieć więcej.']};
export const LICZBY=['cero','una','dos','tres','cuatro','cinco','seis','siete','ocho','nueve'];
/* co mówi właściciel, gdy krzesło wraca; w: gdy wróciło dzięki nam */
export const WROCILO={w:['¡Mi silla! Como nueva. Muchas gracias.','Moje krzesło! Jak nowe. Bardzo dziękuję.'],rosa:['¡Como nueva! Este Pedro tiene manos de oro.','Jak nowe! Ten Pedro ma złote ręce.'],
 zapl:['He pagado yo a Pedro. No pasa nada, pero la próxima vez me avisas.','Pedrowi zapłacone z mojej kieszeni. Nic się nie stało, ale następnym razem daj mi znać.'],
 potem:['Pedro me ha dicho que le llevaste mi silla. ¡Gracias!','Pedro mówi, że to dzięki tobie ma już moje krzesło. Dziękuję!']};
/* łapy po wychodku; [zdanie, kiedy pyta] */
export const LAPY={ja:['Ahora, a lavarse las manos.','A teraz umyć ręce.'],drzwi:['Primero cierro la puerta.','Najpierw zamknę drzwi.'],
 pyta:['Un momento. ¿Te has lavado las manos?','Chwileczkę. Czy łapy umyte?'],
 tak:['Mmm… Huelen a todo menos a jabón.','Hmm… Pachną wszystkim, tylko nie mydłem.'],nie:['Gracias por decir la verdad. Hay agua y jabón al lado del retrete.','Dziękuję za prawdę. Woda i mydło są obok wychodka.']};
export const SLOWA_SIEDZEN=()=>[['la caja','skrzynka'],['la pata','łapa; noga (mebla)'],['el nudo','supeł, węzeł'],['la cuerda','sznurek, lina'],['la cola','ogon; kolejka; klej'],['la silla rota','zepsute krzesło'],['el sitio','miejsce'],['el ratito','chwilka']];
