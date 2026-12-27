/* Rozkład dalekich statków i to, co mieszkańcy o nich wiedzą (barcos-lejos.js).
   n nazwa, m bryła, v metry na sekundę, od godzina, o której wyłania się z oddali, co(dzień) czy tego dnia płynie, p trasa [x, z]
   (północ +x, morze −z), stoj [część trasy, do której godziny]: kuter staje tam z lampą. Wyspa leży między portem na stałym lądzie (północ)
   a Afryką (południe); na zachodzie jest otwarte morze. */
export const TRASY=[
  {n:'ferryS',m:'ferry',es:'el ferry',pl:'prom',v:9,od:6.2,co:d=>d%2===0,p:[[3500,-1750],[1500,-1080],[0,-900],[-1600,-1120],[-3500,-1800]]},
  {n:'ferryN',m:'ferry',es:'el ferry',pl:'prom',v:9,od:15.4,co:d=>d%2===1,p:[[-3500,-1700],[-1600,-1020],[0,-820],[1500,-1000],[3500,-1650]]},
  {n:'carguero',m:'carguero',es:'el carguero',pl:'frachtowiec, statek towarowy',v:6.5,od:5.5,co:d=>d%3===1,p:[[-1700,-3400],[-700,-1900],[300,-1300],[1700,-1200],[3500,-1700]]},
  {n:'velero',m:'velero',es:'el velero',pl:'żaglówka, jacht żaglowy',v:4.6,od:4.5,co:d=>d%2===1,dal:1500,p:[[3100,-900],[1300,-560],[60,-400],[-1200,-600],[-3000,-1300]]},
  {n:'goleta',m:'goleta',es:'la goleta',pl:'szkuner, statek z dwoma masztami',v:5,od:7.4,co:d=>d%4!==3,dal:1900,p:[[-3200,-1100],[-1300,-700],[-40,-560],[900,-760],[1500,-1500],[1700,-3300]]},
  {n:'pesq1',m:'pesquero',es:'el pesquero',pl:'kuter rybacki',v:6.5,od:14.2,co:d=>d%4!==1,dal:1300,stoj:[.5,28.6],p:[[3200,-800],[1400,-560],[120,-520],[1500,-700],[3300,-1000]]},
  {n:'pesq2',m:'pesquero',es:'el pesquero',pl:'kuter rybacki',v:6.5,od:13.9,co:d=>d%4!==1,dal:1300,stoj:[.5,28.9],p:[[3250,-980],[1300,-760],[-190,-700],[1400,-880],[3300,-1200]]},
];
export const DOKAD=['¿Adónde va ese barco?','Dokąd płynie ten statek?'];
const f=(a,b)=>({ferryS:a,ferryN:b});
export const ADONDE={
  mar:{...f(['Es el ferry. Sale del puerto grande y va a África. Mañana vuelve.','To prom. Wypływa z dużego portu i płynie do Afryki. Jutro wraca.'],['Es el ferry, que vuelve de África. Esta noche duerme en el puerto grande.','To prom, wraca z Afryki. Tę noc prześpi w dużym porcie.']),
    carguero:['Es un carguero. Lleva madera al norte. Pesa más que toda la isla y nunca saluda.','To frachtowiec. Wiezie drewno na północ. Waży więcej niż cała wyspa i nigdy się nie kłania.'],
    velero:['Ese velero no va a ninguna parte. Va por gusto. Qué envidia.','Ta żaglówka nie płynie donikąd. Płynie dla przyjemności. Ale zazdroszczę.'],
    goleta:['Es la goleta de la sal. Dos mástiles, velas viejas y mucha prisa.','To szkuner z solą. Dwa maszty, stare żagle i duży pośpiech.'],
    pesq1:['Son pesqueros del norte. De noche encienden una lámpara y las sardinas suben a mirar.','To kutry z północy. W nocy zapalają lampę, a sardynki wypływają popatrzeć.']},
  ladron:{...f(['El ferry va a África. Yo una vez casi subo. Casi.','Prom płynie do Afryki. Raz prawie wsiadłem. Prawie.'],['El ferry vuelve a casa. Desde la torre cuento sus ventanas.','Prom wraca do domu. Z wieży liczę jego okna.']),
    carguero:['Un carguero. Si pasa despacio, va lleno. Este va lleno.','Frachtowiec. Jak płynie powoli, to jest pełny. Ten jest pełny.'],
    velero:['Un velero. Sin ruido y sin motor. Así se viaja.','Żaglówka. Bez hałasu i bez silnika. Tak się podróżuje.'],
    goleta:['Es la goleta de la sal. La reconozco por las velas rojas.','To szkuner z solą. Poznaję go po czerwonych żaglach.'],
    pesq1:['Esas luces son pesqueros. Parecen estrellas que han bajado a cenar.','Te światła to kutry. Wyglądają jak gwiazdy, które zeszły na kolację.']},
  luis:{...f(['Es el ferry de África. Va hacia el sur. El sur está a la izquierda.','To prom do Afryki. Płynie na południe. Południe jest po lewej.'],['Es el ferry, que vuelve del sur. Va hacia el norte, a la derecha.','To prom, wraca z południa. Płynie na północ, w prawo.']),
    carguero:['Es un carguero. Va del oeste al norte, cargado de madera.','To frachtowiec. Płynie z zachodu na północ, z ładunkiem drewna.'],
    velero:['Es un velero. Va hacia el sur con el viento de lado.','To żaglówka. Płynie na południe, z wiatrem z boku.'],
    goleta:['Una goleta. Se llama así porque tiene dos mástiles o más.','Szkuner. Tak się nazywa, bo ma dwa maszty albo więcej.'],
    pesq1:['Son pesqueros. Pescan de noche, con luz, y duermen de día.','To kutry. Łowią nocą, przy świetle, a śpią w dzień.']},
};
for(const k in ADONDE)ADONDE[k].pesq2=ADONDE[k].pesq1;
export const NIC={mar:['Ese no lo conozco.','Tego nie znam.'],ladron:['Ese no lo conozco.','Tego nie znam.'],luis:['Ese no lo conozco.','Tego nie znam.']};
export const SLOWA_BARCOS=()=>[['el ferry','prom'],['el carguero','frachtowiec'],['el velero','żaglówka'],['la goleta','szkuner'],['el pesquero','kuter rybacki'],['el horizonte','horyzont']];
