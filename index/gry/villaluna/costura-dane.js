/* Szycie cioci Rosy: kto, co i po co przynosi, godziny i zdania. Maszyna należała do jej mamy.
   Zlecenie dnia dz to ZLECENIA[dz%6]: Rosa szyje je po południu, wieszają się gotowe na drążku, a następnego dnia właściciel je odbiera i płaci.
   Kolejność ma znaczenie: Luis w dni nieparzyste po zakupach gotuje u siebie i nie zdążyłby przyjść. */
export const PRACA_ROSY=[[9.75,10.8],[14.95,15.98]],WIESZA=[15.98,20.5],ILE_WIESZA=.20;/* od tej pory zawiesza gotową rzecz pod daszkiem, gdy tylko ma chwilę i nie pada; ile godzin gry to trwa */
/* kroj – kształt na drążku; k – barwa, lata – barwa łaty; m – ile monet; h – o której następnego dnia przychodzi właściciel */
export const ZLECENIA=[
 {kto:'maria',es:'la falda de María',pl:'spódnica Maríi',krotko:['la falda','spódnica'],kroj:'falda',k:0xb06a4a,lata:0xf0e2c4,m:4,h:14.6,
  czyje:['Es de María. Las gallinas le picotean el bajo.','To Maríi. Kury dziobią jej dół spódnicy.']},
 {kto:'luis',es:'la camisa de Luis',pl:'koszula Luisa',krotko:['la camisa','koszula'],kroj:'koszula',k:0xdfe3dc,lata:0xa8603c,m:4,h:14.6,
  czyje:['Es de Luis. Se le rompen los codos de tanto pensar.','To Luisa. Od myślenia przecierają mu się łokcie.']},
 {kto:'pedro',es:'el chaleco de Pedro',pl:'kamizelka Pedra',krotko:['el chaleco','kamizelka'],kroj:'kamizelka',k:0x8a5a3a,lata:0xe0c89a,m:4,h:11.3,
  czyje:['Es de Pedro. Lleva clavos en los bolsillos, y mira.','To Pedra. Nosi w kieszeniach gwoździe, i proszę.']},
 {kto:'kram',es:'el delantal de Lola',pl:'fartuch Loli',krotko:['el delantal','fartuch'],kroj:'fartuch',k:0xc8503c,lata:0xf4ead2,m:3,h:18.5,
  czyje:['Es de Lola. El bolsillo pesa más que ella.','To Loli. Kieszeń waży więcej od niej.']},
 {kto:'ladron',es:'la chaqueta de Zorro',pl:'kurtka Zorra',krotko:['la chaqueta','kurtka'],kroj:'koszula',k:0x5a564c,lata:0xb8573a,m:3,h:12.4,
  czyje:['Es de Zorro. Dice que se la rompió un gato. Un gato muy grande.','To Zorra. Mówi, że podarł ją kot. Bardzo duży kot.']},
 {kto:'ines',es:'la blusa de Inés',pl:'bluzka Inés',krotko:['la blusa','bluzka'],kroj:'koszula',k:0xe8c8a0,lata:0xa8402e,m:4,h:12.3,
  czyje:['Es de Inés. Corre tanto que pierde los botones.','To Inés. Tak biega, że gubi guziki.']}];
export const zlecenie=dz=>ZLECENIA[((dz%6)+6)%6];
/* odbiór: co się mówi przy furtce; ostatnie zdanie mówi Rosa */
export const ODBIOR={
 'rosa+luis':[{rz:'ropa1',daj:5,t:'la camisa',m:4,l:[['luis','¿Está lista mi camisa, Rosa?','Koszula gotowa, Rosa?','dlon'],['rosa','Lista. Y con los dos codos.','Gotowa. I ma oba łokcie.','tak'],['luis','Parece nueva.','Wygląda jak nowa.','obie'],['rosa','Parece. Cuatro monedas.','Wygląda. Cztery monety.','licz'],['luis','Aquí tiene.','Proszę.','paga'],['rosa','Y piensa sin apoyarte.','I myśl bez podpierania się.','daje']]}],
 'rosa+maria':[{rz:'ropa0',daj:5,t:'la falda',m:4,l:[['maria','¿Has terminado mi falda, Rosa?','Skończyłaś moją spódnicę, Rosa?','dlon'],['rosa','Sí. El bajo estaba comido. ¿Las gallinas?','Tak. Dół był wyjedzony. Kury?','biodra'],['maria','Las gallinas. Creen que todo es pan.','Kury. Myślą, że wszystko to chleb.','wzrusz'],['rosa','Ahora lleva doble costura. Cuatro monedas.','Teraz ma podwójny szew. Cztery monety.','licz'],['maria','Toma. Y seis huevos, de su parte.','Masz. I sześć jajek, od nich.','paga'],['rosa','Dales las gracias. Y la falda, lejos del corral.','Podziękuj im. A spódnicę trzymaj z dala od kurnika.','daje']]}],
 'rosa+pedro':[{rz:'ropa2',daj:5,t:'el chaleco',m:4,l:[['pedro','¿Y mi chaleco?','A moja kamizelka?','wzrusz'],['rosa','Aquí. Tenía siete clavos en el bolsillo.','Jest. W kieszeni było siedem gwoździ.','obie'],['pedro','¿Siete? Busco ocho.','Siedem? Szukam ośmiu.','licz'],['rosa','El octavo lo encontró la aguja.','Ósmy znalazła igła.','biodra'],['pedro','Toma, cuatro monedas. Y perdona a la aguja.','Masz, cztery monety. I przeproś igłę.','paga'],['rosa','Está perdonada.','Już się nie gniewa.','daje']]}],
 'rosa+kram':[{rz:'ropa3',daj:3,t:'el delantal',m:3,l:[['kram','Rosa, ¿cómo va mi bolsillo?','Rosa, jak tam moja kieszeń?','mach'],['rosa','Cosido dos veces. Ya no se escapan las monedas.','Zszyta dwa razy. Monety już nie uciekną.','tak'],['kram','Pues tres monedas se escapan ahora.','No to teraz uciekają trzy.','paga'],['rosa','Esas saben el camino.','Te znają drogę.','daje']]}],
 'rosa+ladron':[{rz:'ropa4',daj:5,t:'la chaqueta',m:3,l:[['ladron','¿Has arreglado mi chaqueta?','Naprawiłaś moją kurtkę?','dlon'],['rosa','Sí. ¿Cómo era ese gato?','Tak. Jaki był ten kot?','biodra'],['ladron','Grande. Y con forma de valla.','Duży. I w kształcie płotu.','wzrusz'],['rosa','Tres monedas, por la chaqueta. La historia es gratis.','Trzy monety za kurtkę. Historia gratis.','licz'],['ladron','Toma. Son mías, de verdad.','Masz. Są moje, naprawdę.','paga'],['rosa','Te creo. Casi.','Wierzę ci. Prawie.','daje']]}],
 'rosa+ines':[{rz:'ropa5',daj:5,t:'la blusa',m:4,l:[['ines','¡Buenos días, Rosa! ¿Y mi blusa?','Dzień dobry, Rosa! A moja bluzka?','mach'],['rosa','Con todos los botones. Los he contado.','Ze wszystkimi guzikami. Policzone.','licz'],['ines','Corro por el pueblo y ellos corren más.','Biegam po wsi, a one szybciej ode mnie.','smiech'],['rosa','Estos ya no corren. Cuatro monedas.','Te już nie pobiegną. Cztery monety.','tak'],['ines','Toma. Y una carta, de regalo.','Masz. I list w prezencie.','paga'],['rosa','El mejor pago.','Najlepsza zapłata.','daje']]}]};
export const PYTANIA_C=[
 {id:'kto',es:'¿Quién te enseñó a coser?',pl:'Kto nauczył cię szyć?',odp:['Mi madre. La máquina era suya. Pesa más que una vaca y come menos.','Moja mama. Maszyna była jej. Waży więcej niż krowa, a je mniej.']},
 {id:'placa',es:'¿Te pagan por coser?',pl:'Płacą ci za szycie?',odp:['Claro. Tres o cuatro monedas. Con eso compro harina, y todavía me queda para ti.','Jasne. Trzy, cztery monety. Za to kupuję mąkę i zostaje jeszcze dla ciebie.']},
 {id:'pedal',es:'¿Cómo funciona la máquina?',pl:'Jak działa ta maszyna?',odp:['El pie mueve el pedal, el pedal mueve la rueda y la rueda mueve la aguja. Yo solo miro.','Stopa rusza pedałem, pedał kołem, a koło igłą. Ja tylko patrzę.']}];
export const POMOC={es:'¿Te ayudo con la costura?',pl:'Pomóc ci przy szyciu?',
 prosi:['Sí, cariño. Enhebra la aguja, que sin gafas no veo el ojo.','Tak, kochanie. Nawlecz igłę, bo bez okularów nie widzę ucha.'],
 juz:['Ya está todo. Mañana, si quieres.','Już wszystko zrobione. Jutro, jeśli chcesz.'],
 dzieki:['¡A la primera! Toma, una moneda. El trabajo se paga.','Za pierwszym razem! Masz, jedna moneta. Za pracę się płaci.']};
export const SLOWA_SZYCIA=()=>[['la máquina de coser','maszyna do szycia'],['coser','szyć'],['la aguja','igła'],['el hilo','nitka'],['el carrete','szpulka'],['enhebrar','nawlekać'],['la tela','materiał, tkanina'],['las tijeras','nożyczki'],['el botón','guzik'],['el parche','łata'],['el pedal','pedał'],['la costura','szew; szycie'],['la percha','wieszak'],['el dobladillo','rąbek, podwinięcie'],['el alfiletero','poduszka na igły'],['el bolsillo','kieszeń'],['la manga','rękaw']];
