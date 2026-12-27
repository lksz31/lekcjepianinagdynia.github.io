/* Co mieszkańcy mówią w upał. */
/* zaczepka: jedna osoba, raz w upalny dzień */
export const CALOR={
  benito:['Hoy ni el molino quiere moverse.','Dziś nawet młyn nie chce się ruszać.'],
  carmen:['Bebe agua, que hoy el sol no perdona.','Pij wodę, bo dziś słońce nie zna litości.'],
  nico:['¡El suelo quema! ¡Hay que correr por la sombra!','Ziemia parzy! Trzeba biegać w cieniu!'],
  trini:['Pepa no quiere salir. Dice que se derrite.','Pepa nie chce wychodzić. Mówi, że się topi.'],
  rosa:['Ponte a la sombra, cariño, que hoy hace mucho calor.','Stań w cieniu, kochanie, bo dziś jest bardzo gorąco.'],
  paco:['Con este calor podría hacer el pan en la calle.','W taki upał chleb można by piec na ulicy.'],
  maria:['Las vacas buscan la sombra. Son más listas que nosotros.','Krowy szukają cienia. Są mądrzejsze od nas.'],
  ines:['Hoy reparto las cartas por la sombra.','Dziś roznoszę listy cieniem.'],
  luis:['Hace tanto calor que se me olvidan las palabras.','Jest tak gorąco, że zapominam słów.'],
  pedro:['He dejado el martillo al sol y ahora quema.','Młotek został na słońcu i teraz parzy.'],
  mar:['Ni una gota de viento. El mar parece de aceite.','Ani odrobiny wiatru. Morze wygląda jak z oliwy.'],
  duende:['Escucha las cigarras. Cantan porque tienen calor.','Posłuchaj cykad. Śpiewają, bo im gorąco.'],
  luz:['Hoy las velas se doblan solas.','Dziś świece same się wyginają.'],
  ladron:['Hoy no robo nada. Hace demasiado calor.','Dziś niczego nie kradnę. Jest za gorąco.'],
  kram:['¡Sandía, cielo! ¡Con este calor, sandía!','Arbuz, skarbie! W taki upał tylko arbuz!']};
/* przy zamykaniu okna w południe */
export const CIERRA={
  benito:['Cierro, que no entre el sol.','Zamykam, żeby nie weszło słońce.'],
  paco:['Cierro. Con un horno en casa ya tengo bastante.','Zamykam. Jeden piec w domu mi wystarczy.'],
  maria:['Cierro ahora y el queso me lo agradece.','Zamykam teraz, a ser mi podziękuje.'],
  ines:['Cierro. Dentro se queda el fresco de la mañana.','Zamykam. W środku zostanie poranny chłód.'],
  luis:['A oscuras se está más fresco.','Po ciemku jest chłodniej.'],
  luz:['Cierro, o mañana no tengo velas, tengo sopa.','Zamykam, bo jutro zamiast świec będzie zupa.'],
  pedro:['Cierro. El sol tuerce la madera.','Zamykam. Słońce wykrzywia drewno.'],
  kram:['¡Fuera, sol! Vuelve a las ocho.','Precz, słońce! Wróć o ósmej.'],
  duende:['Cierro. El fresco es muy tímido.','Zamykam. Chłód jest bardzo nieśmiały.']};
/* «¿Hace siempre tanto calor?» · «¿Por qué está todo cerrado?» */
export const SIEMPRE=[['Siempre no. Pero hoy es un horno.','Nie zawsze. Ale dziś jest jak w piecu.'],['Unos días sí y otros no. Mañana refresca.','Raz tak, raz nie. Jutro się ochłodzi.'],['En verano, muchas veces. Por eso dormimos la siesta.','Latem często. Dlatego robimy sobie sjestę.']];
export const CERRADO=[['Por el sol. Abrimos por la mañana y cerramos a mediodía.','Przez słońce. Rano otwieramy, a w południe zamykamy.'],['Es la hora de la siesta. Con este calor nadie trabaja.','To pora sjesty. W taki upał nikt nie pracuje.']];
export const ABANICAR={v:['abanicarse','wachlować się'],zd:i=>[`${i} se está abanicando a la sombra.`,`${i} wachluje się w cieniu.`]};
export const REFRESCAR={v:['refrescarse','chłodzić się, ochłodzić się'],zd:i=>[`${i} se está refrescando en la fuente.`,`${i} chłodzi się przy fontannie.`]};
export const SLOWA_UPALU=()=>[['el calor','upał, gorąco'],['la siesta','sjesta, drzemka po południu'],['la sombra','cień'],['el abanico','wachlarz'],['la cigarra','cykada'],['abanicarse','wachlować się'],['refrescarse','chłodzić się'],['derretirse','topić się'],['derrite','topi (się)'],['abanicando','wachlując'],['quemar','parzyć, palić'],['a mediodía','w południe'],['tanto calor','taki upał'],['doblarse','wyginać się'],['torcer','wykrzywiać'],['tímido','nieśmiały'],['agradecer','dziękować, być wdzięcznym'],['a oscuras','po ciemku']];
