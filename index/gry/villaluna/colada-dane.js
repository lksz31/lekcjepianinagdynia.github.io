/* Pranie: gdzie są sznury (wpisują je era.js, zapasy.js i obejscia.js), co na nich wisi i kto pierze. */
export const SZNURY={}; // id → {a, b: końce sznura, zw: o ile się ugina}
const pasy=n=>(u,v)=>Math.floor((v+.001)*n)%3===1,krata=(u,v)=>Math.abs(u*4%1)<.26||Math.floor(v*12)%3===1,rabek=(u,v)=>v>.90;
/* x – środek na sznurze (metry od pierwszego słupa), w i h – rozmiar na płasko, nosi – czyje to ubranie;
   cz: co można zrobić (suche, mokre) i co się wtedy myśli */
const CZ={a:['Descuélgala','Tócala','Todavía está mojada.'],o:['Descuélgalo','Tócalo','Todavía está mojado.'],os:['Descuélgalos','Tócalos','Todavía están mojados.']};
export const RZECZY={
  mlyn:[
    {es:'el delantal',pl:'fartuch',kroj:'fartuch',x:.36,w:.46,h:.56,k:0xe9dcc0,pas:0x2f7f86,wzor:(u,v)=>v>.82&&v<.94,nosi:'carmen',cz:CZ.o},
    {es:'la camisa',pl:'koszula',kroj:'koszula',x:1.02,w:.68,h:.54,k:0xf2ede0,cz:CZ.a},
    {es:'la camiseta',pl:'koszulka',kroj:'rura',x:1.72,w:.52,h:.40,k:0x4f86b0,pas:0xf4efe2,wzor:pasy(12),nosi:'nico',cz:CZ.a},
    {es:'el vestido',pl:'sukienka',kroj:'sukienka',x:2.31,w:.50,h:.44,k:0xf2c85a,pas:0xf8f0dc,wzor:rabek,nosi:'trini',cz:CZ.o},
    {es:'la sábana',pl:'prześcieradło',kroj:'plachta',x:3.08,w:.86,h:.76,k:0xf6f2e8,cz:CZ.a},
    {es:'los calcetines',pl:'skarpetki',kroj:'skarpety',x:3.78,w:.26,h:.24,k:0xc8402e,cz:CZ.os}],
  pral:[
    {es:'el delantal',pl:'fartuch',kroj:'fartuch',x:.55,w:.50,h:.58,k:0x5f8fb5,pas:0xf4efe2,wzor:rabek,nosi:'maria',cz:CZ.o},
    {es:'el mantel',pl:'obrus',kroj:'plachta',x:1.42,w:.92,h:.66,k:0xf4efe2,pas:0xc8503c,wzor:krata,cz:CZ.o},
    {es:'la sábana',pl:'prześcieradło',kroj:'plachta',x:2.62,w:1.12,h:.78,k:0xf8f4ea,cz:CZ.a},
    {es:'la toalla',pl:'ręcznik',kroj:'plachta',x:3.62,w:.52,h:.70,k:0x9cc0d8,pas:0xf4f8fa,wzor:(u,v)=>v>.80&&v<.92,cz:CZ.a},
    {es:'la funda',pl:'poszewka',kroj:'plachta',x:4.26,w:.50,h:.44,k:0xf0d9b0,cz:CZ.a}],
  rosa:[
    {es:'la sábana',pl:'prześcieradło',kroj:'plachta',x:.63,w:.98,h:.80,k:0xf6f2e8,cz:CZ.a},
    {es:'la camisa',pl:'koszula',kroj:'koszula',x:1.51,w:.62,h:.52,k:0x4f86b8,cz:CZ.a},
    {es:'el mantel',pl:'obrus',kroj:'plachta',x:2.29,w:.80,h:.62,k:0xf4efe2,pas:0xc8503c,wzor:krata,cz:CZ.o},
    {es:'la toalla',pl:'ręcznik',kroj:'plachta',x:2.99,w:.46,h:.64,k:0xf0d070,pas:0xfaf4e2,wzor:(u,v)=>v>.80&&v<.92,cz:CZ.a}]};
/* kto, gdzie mieszka, które dni (od: 0 parzyste, 1 nieparzyste), o której wiesza i zdejmuje; bok i cof – gdzie przy drzwiach stoi kosz */
export const PRANIE={
  mlyn:{kto:'carmen',dom:'benito',od:1,rano:9.1,wiecz:17.4,bok:1.25,cof:1.35,mokre:['Ahora está mojada. Por la tarde, si quieres.','Teraz jest mokre. Po południu, jeśli chcesz.'],suche:['Sí. Descuélgala, dóblala y a la cesta.','Tak. Zdejmij je, złóż i do kosza.'],dzieki:['¿La has recogido tú? Mis hijos no saben ni dónde está la cuerda.','To twoja robota? Moje dzieci nawet nie wiedzą, gdzie jest sznur.']},
  pral:{kto:'maria',dom:'maria',od:0,rano:10.2,wiecz:17.1,bok:-1.55,cof:1.35,mokre:['No, que gotea. Vuelve esta tarde.','Nie, bo kapie. Przyjdź po południu.'],suche:['Vale. Todo a la cesta. La sábana es la más pesada.','Dobrze. Wszystko do kosza. Prześcieradło jest najcięższe.'],dzieki:['Qué bien. Hoy las vacas cenan antes.','Świetnie. Dziś krowy wcześniej dostaną kolację.']},
  rosa:{kto:'rosa',dom:'rosa',od:1,rano:9.75,wiecz:16.2,bok:.80,cof:-.30,mokre:['Todavía gotea, cariño. Esta tarde estará seca.','Jeszcze kapie, kochanie. Po południu będzie suche.'],suche:['Claro. Huele la sábana antes de doblarla: eso es el sol.','Jasne. Powąchaj prześcieradło, zanim je złożysz: tak pachnie słońce.'],dzieki:['Qué bien doblado. Hoy duermes en sábanas limpias.','Jak ładnie złożone. Dziś śpisz w czystej pościeli.']}};
