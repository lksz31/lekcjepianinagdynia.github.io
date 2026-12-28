/* Co mówią mieszkańcy przed deszczem, w deszczu i zaraz po nim. Każdy poznaje go po czym innym. */
export const ANTES={
  benito:['El viento ha cambiado. Va a llover.','Wiatr się zmienił. Będzie padać.'],
  carmen:['¡La ropa, que viene lluvia!','Pranie! Idzie deszcz!'],
  nico:['¡Va a llover! ¡Hay que meter las sillas!','Będzie padać! Trzeba schować krzesła!'],
  trini:['Pepa ya se ha puesto el sombrero. Va a llover.','Pepa już włożyła kapelusz. Będzie padać.'],
  rosa:['Huele a tierra mojada, cariño. Hoy llueve.','Pachnie mokrą ziemią, kochanie. Dziś będzie padać.'],
  paco:['La masa está pegajosa. Eso es lluvia.','Ciasto się klei. To na deszcz.'],
  maria:['Las vacas se han tumbado. Va a llover.','Krowy się położyły. Będzie padać.'],
  ines:['Mira esas nubes. Hoy camino deprisa.','Popatrz na te chmury. Dziś chodzę szybko.'],
  luis:['Viene lluvia. Hay que tapar las pizarras.','Idzie deszcz. Trzeba zakryć tablice.'],
  pedro:['La puerta del taller no cierra. La madera ya nota la lluvia.','Drzwi warsztatu się nie domykają. Drewno już czuje deszcz.'],
  mar:['Las gaviotas han vuelto a tierra. Va a caer agua.','Mewy wróciły na ląd. Spadnie deszcz.'],
  duende:['Escucha. Todo se ha callado. Va a llover.','Posłuchaj. Wszystko ucichło. Będzie padać.'],
  luz:['El gato se lava detrás de las orejas. Lloverá.','Kot myje się za uszami. Będzie padać.'],
  ladron:['Yo no he tocado las nubes, ¿eh? Pero va a llover.','Ja tych chmur nie ruszałem. Ale będzie padać.'],
  kram:['¡Última hora! ¡Compra ahora, que llueve!','Ostatnia chwila! Kupuj teraz, bo zaraz pada!']};
export const LLUEVE=[['¡Corre, que te mojas!','Biegnij, bo zmokniesz!'],['Ponte debajo de un tejado.','Stań pod jakimś dachem.'],['Por fin llueve. El campo tenía sed.','Nareszcie pada. Pole było spragnione.'],['¡Cómo llueve! Me voy a casa.','Ale pada! Idę do domu.'],['Está lloviendo y yo sin sombrero.','Pada, a ja bez kapelusza.']];
export const DESPUES=[['Ya ha parado. Mira cómo brilla todo.','Już przestało. Zobacz, jak wszystko błyszczy.'],['Cuidado con los charcos.','Uważaj na kałuże.'],['Huele a tierra mojada.','Pachnie mokrą ziemią.'],['Ha llovido poco, pero ha llovido bien.','Popadało krótko, ale porządnie.']];
/* «¿Va a llover?» */
export const RESP={no:['No veo ni una nube.','Nie widzę ani jednej chmury.'],lejos:['Hoy sí. Antes de la noche, creo.','Dziś tak. Chyba przed nocą.'],pronto:['Sí, y pronto. Mete en casa lo que no quieras mojar.','Tak, i to niedługo. Schowaj do domu to, co ma nie zmoknąć.'],ya:['¿No lo oyes? Ya está lloviendo.','Nie słyszysz? Już pada.'],
  despues:['Ya ha llovido bastante por hoy.','Na dziś już dość popadało.']};
/* «¿Te ayudo con las sillas?» */
export const AYUDA={si:['Sí, por favor. Llévalas al cobertizo, debajo del tejado.','Tak, poproszę. Zanieś je do wiaty, pod dach.'],ya:['Ya están todas a cubierto. Gracias igual.','Wszystkie są już pod dachem. Dzięki i tak.']};
export const GRACIAS={luis:['Gracias. Sin ti se mojaban las sillas y las letras.','Dziękuję. Bez ciebie zmokłyby krzesła i litery.'],nico:['¡Lo hemos hecho antes que la lluvia!','Zdążyliśmy przed deszczem!'],trini:['¡Pepa dice que eres muy fuerte!','Pepa mówi, że masz dużo siły!'],pedro:['Bien hecho. Una silla mojada dura la mitad.','Dobra robota. Mokre krzesło wytrzyma o połowę krócej.']};
export const NAZWY={lona:['la lona','płachta, plandeka'],silla:['la silla','krzesło'],lluvia:['la lluvia','deszcz']};
export const ZDANIA_LLUVIA=()=>[...Object.values(ANTES),...LLUEVE,...DESPUES,...Object.values(RESP),...Object.values(AYUDA),...Object.values(GRACIAS)];
