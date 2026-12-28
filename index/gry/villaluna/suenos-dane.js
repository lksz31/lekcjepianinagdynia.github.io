/* Sny: co się śni i gdzie. Silnik: suenos.js, wycinanie rzeczy: suenos-rzeczy.js.
   Sen niczego nie zdradza i niczego nie obiecuje: żadnych szyldów, zegarów, latarni, listów ani mieszkańców. Tylko zwierzęta, pogoda i rzeczy, których słowa mają wrócić.
   Nowe miejsce to jeden wpis w SNY, nowe słowo to jeden wpis w RZECZY (najpierw obejrzeć wycinek). */

/* słowo:wielkość w metrach:co jeszcze jest dobrą nazwą. Są tu tylko rzeczy, które po wycięciu ze świata widać od razu; reszta słów wraca w rozmowach (vuelven.js).
   Nie ma też niczego ze środka placu: tam w zerze świata stoją rzeczy przygotowane na później i wycinek łapie je razem z fontanną.
   Wielkość jest sprawdzeniem: gdy wycinek ma inną, to znaczy, że rzeczy dziś tam nie ma albo coś ją przykryło. */
const LISTA='el naranjo:2.93|el queso:.18|el tronco:1.44:la madera;el palo|la geoda:1.52:el cristal|la pinza:.07|el banco:1.89|la farola:3.76:el farol|'+
 'la naranja:.11|la maceta:.57|la aldaba:.15:la argolla;el aro|la manilla:.17:el picaporte|el clavo:.04|el farol:.31:la farola;la lámpara|la teja:.65:el tejado|'+
 'las flores:2.38:la buganvilla;la enredadera|el buzón:1.3|el tomate:.54|el calabacín:.58|la berenjena:.43|el pimiento:.33|el melocotón:.54|la sandía:.57|el melón:.28|'+
 'la calabaza:.32|la patata:.5|el ajo:.34|la guindilla:.25:el pimiento|el huevo:.31:la cesta de huevos|la cesta:.5:el cesto;el canasto|la cereza:.26|'+
 'la uva:.23:el racimo|el higo:.24|la red:1.59|el café:.11:la taza|el cántaro:.38:la vasija;la tinaja|la olla:.34:la cazuela;la sopa|'+
 'la madera:2.31:los troncos;la leña;los palos|el hacha:.64:el martillo;el mazo|el pozo:2.2|la herradura:.17|el pan:.31:la barra;la barra de pan|'+
 'la lámpara:.42:el quinqué;la lámpara de aceite|la jarra:.29:el jarro|la fruta:.36:el frutero|la sopa:.4:la olla;la cazuela|la cuchara:.22|'+
 'la estantería:1.23:los libros;el estante|el libro:.29|la alfombra:2.3|el baúl:1.06|la mesilla:.85:la mesita|la lata:.1|el abanico:.2|el cuenco:.26:el bol;el tazón|'+
 'la botella de leche:.41:la leche;la botella|la bombona:.53:el gas|la bicicleta:1.21|el balón:.26:la pelota|la radio:.41|la moto:1.14|la rueda:.33:el volante|'+
 'el rosal:.67:la rosa|la nasa:.74:la jaula|el salvavidas:.57:el flotador|las botas de agua:.31:la bota|el tarro:.16:el bote|el olivo:4.15|el girasol:.51|la pluma:.19|'+
 'el botón:.03|la piña:.1|la bellota:.1|la estrella de mar:.17|la amatista:1.21:el cristal|la estalactita:1.28|la polea:.46:la rueda|'+
 'la manivela:.21|el helecho:1.82|el nenúfar:.41|el cuarzo:.58:el cristal|la malaquita:.71|el hito de piedras:.49:la piedra|el pato:.5:la pata|la pata:.47:el pato|'+
 'el patito:.24|la garza:.81|el jabón:.1|el cedazo:.44|la pala:.2:el recogedor|el trigo:.46:la espiga|el engranaje:.71:la rueda|el racimo de uvas:.29:la uva;el racimo|'+
 'la parra:1.17|la tetera:.28|el globo terráqueo:.36:el globo;el mundo|el sombrero:.39:el sombrero de paja|la cebolla:.46|'+
 'el caballete:1.61|el cepillo:.16|la cerilla:.12:la caja de cerillas;el fósforo|la cadena:.25|el lápiz:.16|el serrucho:.45:la sierra|'+
 'la sierra:.2:el serrucho|la brújula:.09|el molino de juguete:.24:el molino|la peonza:.14|el chorizo:.42|el carbón:.31|'+
 'la ropa sucia:.54:la ropa;la cesta|el cesto:.38:la cesta;el canasto|la paca de heno:.66:la paja;el heno;la paca|el maíz:.2|la tomatera:.55:el tomate|la regadera:.32|'+
 'el huerto:2.95:el tomate;la huerta|la horca:.39|la pizarra:1.55|la tiza:.19|el carrete:.09:el hilo|las tijeras:.14:la tijera|el alfiletero:.09|la chimenea:2.1|'+
 'el carro:1.47|el cuadro:.62:el mar;la pintura|el gancho:.12|la argolla:.17:el aro;la anilla';
export const RZECZY=Object.fromEntries(LISTA.split('|').map(q=>{const [es,s,t]=q.split(':');return[es,{s:+s,tez:t?t.split(';'):[]}]}));

/* gdzie: [x, z], k – dokąd się patrzy, g – jak wysoko, h – która godzina jest we śnie, co – co jest inaczej (NASTROJE w suenos.js),
   v – jak szybko płynie się naprzód (1 – trochę), sw – światło obok rzeczy, gdy we śnie jest noc,
   bez – słowa, które w tym śnie się nie pokazują, fin – spokojne zdarzenie na koniec (ZDARZENIA w suenos.js), zd – myśl, która mu towarzyszy */
export const SNY=[
 {id:'naranjas',gdzie:[-38,34],k:-2.6,g:.10,h:8,co:'naranjas',bez:['la naranja','el naranjo'],fin:'gato',zd:['Un gato dormido encima de una naranja. Y nadie se cae.','Kot śpi na pomarańczy. I nikt nie spada.']},
 {id:'burbujas',gdzie:[-3,-11],k:.3,g:.10,h:9.5,co:'burbujas',fin:'patos',zd:['Mira, una pata con sus patitos. Van andando por el aire, tan tranquilos.','Patrz, kaczka z kaczątkami. Idą sobie po powietrzu, zupełnie spokojnie.']},
 {id:'nieve',gdzie:[139.9,79.2],k:3.1,g:.10,h:10,co:'nieve',fin:'vaca',zd:['Nieva hacia arriba. Y esa vaca va en una nube.','Śnieg pada do góry. A ta krowa jedzie na chmurze.']},
 {id:'luces',gdzie:[32.5,93],k:-2.3,g:.08,h:20.6,v:.15,sw:6,co:'luces',fin:'luciernagas',zd:['Las luciérnagas han dibujado un pato. Un pato enorme.','Świetliki narysowały kaczkę. Ogromną kaczkę.']}];
/* pierwsza rzecz w pierwszym śnie i czasem później: osoba grająca pyta samą siebie */
export const QUE=[['¿Cómo se llamaba esto?','Jak to się nazywało?'],['¿Y esto? Lo tengo en la punta de la lengua.','A to? Mam to na końcu języka.'],['Esto lo conozco.','To znam.']];
/* druga osoba jeszcze śni */
export const SIGUE=[i=>`Todavía es de noche. ${i} sigue soñando.`,i=>`Jeszcze jest noc. ${i} dalej śni.`];
